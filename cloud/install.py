#!/usr/bin/env python3
"""Install the pinned Athlesio stack in a prepared Linux workspace. No service starts."""
import argparse
import concurrent.futures as cf
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time
import urllib.request
from urllib.parse import quote, urlparse

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "skills" / "athlesio-agency"
UI = "https://uizze.sh/.well-known/skills"
LIMIT = 16 * 1024 * 1024
SAFE = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]*")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def relative(s):
    require(s and "\\" not in s and ":" not in s and "\x00" not in s and
            all(p not in ("", ".", "..", ".git") for p in s.split("/")), "unsafe path")
    return PurePosixPath(s)


def validate(db):
    require(db["format"] == 1, "unsupported lock")
    for repo, item in [*db["repos"].items(), *((x["repo"], x) for x in db["skills"].values() if "repo" in x)]:
        require(len(repo.split("/")) == 2 and all(SAFE.fullmatch(x) for x in repo.split("/")), "bad repo")
        require(re.fullmatch("[a-f0-9]{40}", item["rev"]), "bad revision")
    for name, spec in db["skills"].items():
        require(SAFE.fullmatch(name) and "SKILL.md" in spec["files"], "bad skill")
        if "repo" in spec:
            relative(spec["path"])
        else:
            require(spec["site"] == UI, "unknown origin")
        for path, digest in spec["files"].items():
            relative(path)
            require(re.fullmatch("[a-f0-9]{40}" if "repo" in spec else "[a-f0-9]{64}", digest), "bad hash")


def validate_extensions(ext, db):
    require(ext["format"] == 1, "unsupported extension lock")
    packs = ext["packs"]
    require(len(packs) == 8 and len(ext["repos"]) == 8, "incomplete extensions")
    validate({"format": 1, "repos": ext["repos"], "skills": {}})
    names = {name.casefold() for name in db["skills"]}
    for repo, spec in [*db["repos"].items(), *ext["repos"].items()]:
        name = repo.split("/")[1].casefold()
        require(name not in names, "duplicate resource")
        names.add(name)
        if repo in ext["repos"]:
            require(spec["sparse"] and all(all(SAFE.fullmatch(part) for part in relative(p).parts)
                                           for p in spec["sparse"]), "unsafe source selection")
    count = 0
    ecc = {"skills": 0, "rules": 0, "commands": 0, "agents": 0, "contexts": 0}
    for name, spec in packs.items():
        require(SAFE.fullmatch(name) and name.casefold() not in names, "duplicate or invalid collection")
        names.add(name.casefold())
        validate({"format": 1, "repos": {spec["repo"]: spec}, "skills": {}})
        require("README.md" in spec["files"] and len(spec["files"]) > 1, "missing catalog")
        seen = set()
        for path, digest_id in spec["files"].items():
            parts = relative(path).parts
            is_doc = path == "README.md" or (len(parts) >= 3 and parts[-1] == "SKILL.md")
            if name == "research-efficiency":
                require(spec["repo"] == "affaan-m/ECC" and spec["rev"] == "40de59afeb0e345d880c9847ee7e4abaf77a918e", "unexpected ECC source")
                if path != "README.md":
                    kind = parts[0]
                    require(kind in ecc, "unknown ECC category")
                    is_doc = (len(parts) == 3 and parts[-1] == "SKILL.md") if kind == "skills" else (
                        len(parts) == (3 if kind == "rules" else 2) and parts[-1].endswith(".md"))
                    ecc[kind] += 1
            require(all(SAFE.fullmatch(part) for part in parts) and is_doc and
                    path.casefold() not in seen and re.fullmatch("[a-f0-9]{40}", digest_id),
                    "invalid document")
            seen.add(path.casefold())
            count += parts[-1] == "SKILL.md"
    require(ecc == {"skills":326,"rules":121,"commands":99,"agents":72,"contexts":3}, "incomplete ECC index")
    require(count == 1011, "incomplete guide collection")


def collections(packs, target, install):
    # No package managers, hooks, nested installs, auth or agent discovery.
    missing = {}
    for name, spec in packs.items():
        dest = target / name
        if dest.exists() or dest.is_symlink() or not install:
            verify(dest, spec)
        else:
            missing[name] = spec
    if not missing:
        return
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as stage:
        with cf.ThreadPoolExecutor(3) as pool:
            jobs = []
            for name, spec in missing.items():
                entries = [(p, (Path(stage)/name/relative(p), sha)) for p, sha in spec["files"].items()]
                jobs.append(pool.submit(git_group, (spec["repo"], spec["rev"]), entries))
            for job in jobs:
                job.result()
        for name, spec in missing.items():
            verify(Path(stage)/name, spec)
        target.mkdir(exist_ok=True)
        for name in missing:
            (Path(stage)/name).rename(target/name)


def digest(data, git):
    if git:
        return hashlib.sha1(b"blob %d\0" % len(data) + data, usedforsecurity=False).hexdigest()
    return hashlib.sha256(data).hexdigest()


def verify(folder, spec):
    require(folder.is_dir() and not folder.is_symlink(), "invalid module directory")
    actual = set()
    for path in folder.rglob("*"):
        require(not path.is_symlink(), "unexpected link")
        if path.is_file():
            key = path.relative_to(folder).as_posix()
            require(path.stat().st_size <= LIMIT and key in spec["files"], "untracked module file")
            require(digest(path.read_bytes(), "repo" in spec) == spec["files"][key], "module mismatch")
            actual.add(key)
    require(actual == set(spec["files"]), "incomplete module")


def get(url):
    response = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent":"Athlesio-setup/3"}), timeout=45)
    parts = urlparse(response.url)
    if parts.scheme != "https" or parts.hostname not in ("codeload.github.com", "raw.githubusercontent.com", "uizze.sh", "uizze.com", "www.uizze.com"):
        response.close()
        raise ValueError("unexpected source")
    return response


def write_checked(data, target, expected, git):
    require(len(data) <= LIMIT and digest(data, git) == expected, "source mismatch")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)


def one_file(entry):
    url, target, expected, git = entry
    for attempt in range(3):
        try:
            with get(url) as stream:
                data = stream.read(LIMIT+1)
            break
        except OSError:
            if attempt == 2:
                raise
            time.sleep(1+attempt)
    write_checked(data, target, expected, git)


def git_group(key, entries):
    repo, rev = key
    pending = dict(entries)
    # Stream one archive per repository. Never extract paths from the archive itself.
    if len(pending) >= 5:
        try:
            with get(f"https://codeload.github.com/{repo}/tar.gz/{rev}") as r, tarfile.open(fileobj=r, mode="r|gz") as archive:
                for member in archive:
                    rel = member.name.partition("/")[2]
                    if rel not in pending or not member.isfile() or member.size > LIMIT:
                        continue
                    target, expected = pending[rel]
                    data = archive.extractfile(member).read(LIMIT+1)
                    if digest(data, True) == expected:
                        write_checked(data, target, expected, True)
                        del pending[rel]
                    if not pending:
                        break
        except (tarfile.TarError, OSError, EOFError):
            pass
    for rel, (target, expected) in pending.items():
        one_file((f"https://raw.githubusercontent.com/{repo}/{rev}/{quote(rel)}",target,expected,True))


def modules(db, target):
    groups, direct = {}, []
    for name, spec in db["skills"].items():
        for path, expected in spec["files"].items():
            dest = target / name / relative(path)
            if "repo" in spec:
                groups.setdefault((spec["repo"], spec["rev"]), {})[spec["path"]+"/"+path] = (dest, expected)
            else:
                direct.append((f"{UI}/{name}/{quote(path)}",dest,expected,False))
    with cf.ThreadPoolExecutor(5) as pool:
        futures = {pool.submit(git_group, k, v): k[0] for k,v in groups.items()}
        futures.update({pool.submit(one_file, e): e[1].name for e in direct})
        failed = []
        for f in cf.as_completed(futures):
            if f.exception():
                failed.append(futures[f]+": "+type(f.exception()).__name__)
        require(not failed, "failed: "+", ".join(sorted(set(failed))))
    for name, spec in db["skills"].items():
        verify(target/name, spec)


def git(folder, *args):
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GIT_LFS_SKIP_SMUDGE="1")
    return subprocess.run(["git","-c","core.hooksPath=/dev/null","-c","submodule.recurse=false",
                           "-c","protocol.file.allow=never",*args],cwd=folder,env=env,check=True,
                          timeout=300,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True).stdout.strip()


def checkout(parent, repo, spec, install):
    dest = parent / repo.split("/")[1]
    require(not dest.is_symlink(), "unexpected repo link")
    if not dest.exists() and install:
        parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=parent) as work:
            folder = Path(work)/"tree"
            folder.mkdir()
            git(folder, "init", "-q")
            selected = spec.get("sparse", [])
            git(folder, "remote", "add", "origin", "https://github.com/"+repo+".git")
            if selected:
                git(folder, "sparse-checkout", "set", "--cone", "--", *selected)
                git(folder, "config", "remote.origin.promisor", "true")
                git(folder, "config", "remote.origin.partialclonefilter", "blob:none")
            options = ["--filter=blob:none"] if selected else []
            git(folder, "fetch", "--no-tags", "--depth=1", *options, "origin", spec["rev"])
            git(folder, "checkout", "-q", "--detach", spec["rev"])
            require((folder/"README.md").is_file(), "missing repository documentation")
            folder.rename(dest)
    require(dest.is_dir() and (dest/".git").is_dir() and (dest/"README.md").is_file(), "missing source")
    require(not (dest/".git").is_symlink() and not (dest/"README.md").is_symlink(), "linked source")
    for path in spec.get("sparse", []):
        selection = dest / relative(path)
        require(selection.resolve() == selection and selection.is_dir(), "missing source selection")
    require(git(dest,"rev-parse","HEAD") == spec["rev"], "repo revision mismatch")
    require(not git(dest,"status","--porcelain","--untracked-files=no"),"source changed")


def same_tree(left, right):
    def manifest(root):
        items = {}
        for file in root.rglob("*"):
            require(not file.is_symlink(), "link in core")
            if file.is_file():
                items[file.relative_to(root)] = digest(file.read_bytes(),False)
        return items
    return manifest(left) == manifest(right)


# Inert source texts. Only the separate private runner can opt into the
# one reviewed Python file, subject to its independently compiled SHA-256 pin.
LAB_OWNERS = {
    "diff": "KnowifyLab/Understand-Anything",
    "explain": "KnowifyLab/Understand-Anything",
    "onboard": "KnowifyLab/Understand-Anything",
    "film": "Leonxlnx/cinetic",
    "studio": "Leonxlnx/cinetic",
    "remotion": "heygen-com/hyperframes",
    "slides": "heygen-com/hyperframes",
    "tokens": "nextlevelbuilder/ui-ux-pro-max-skill",
    "brand": "nextlevelbuilder/ui-ux-pro-max-skill",
    "react": "vercel-labs/agent-skills",
    "compose": "vercel-labs/agent-skills",
    "colors": "nextlevelbuilder/ui-ux-pro-max-skill",
    "lint": "heygen-com/hyperframes"
}


def lab_entries():
    table = json.loads((ROOT/"cloud/lab.lock.json").read_text())
    require(set(table) == set(LAB_OWNERS), "unexpected lab catalog")
    for key, spec in table.items():
        require(spec["repo"] == LAB_OWNERS[key] and re.fullmatch("[a-f0-9]{40}", spec["rev"])
                and re.fullmatch("[a-f0-9]{40}", spec["blob"]), "unexpected lab origin")
        parts = relative(spec["path"]).parts
        require(all(SAFE.fullmatch(v) or (i == 0 and v == ".claude") for i, v in enumerate(parts)),
                "unexpected lab path")
        require(parts[-1] == {"lint":"lint_source.py", "colors":"colors.csv"}.get(key, "SKILL.md"),
                "unexpected lab file")
    return table


def lab_install(dest, install):
    table = lab_entries()
    manifest = {"repo": "verified", "files": {k+".txt": s["blob"] for k, s in table.items()}}
    if install and not dest.exists() and not dest.is_symlink():
        with tempfile.TemporaryDirectory(dir=dest.parent) as stage:
            build = Path(stage)/"sources"
            entries = [
                (f"https://raw.githubusercontent.com/{s['repo']}/{s['rev']}/{s['path']}",
                 build/(k+".txt"), s["blob"], True)
                for k, s in table.items()
            ]
            with cf.ThreadPoolExecutor(4) as pool:
                list(pool.map(one_file, entries))
            verify(build, manifest)
            build.rename(dest)
    verify(dest, manifest)
    require(hashlib.sha256((dest/"lint.txt").read_bytes()).hexdigest() ==
            "6043611ad04ce16d2ef5596822eb2887e865ed9759c8e528471b994dff7d88b1", "incorrect lint source")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("install","check"))
    parser.add_argument("--home",type=Path,default=Path.home(),help="prepared cloud home or isolated test home")
    parser.add_argument("--skills-only",action="store_true",help="omit source checkouts, keep guide collections")
    parser.add_argument("--without-uizze",action="store_true",help="explicitly prepare the GitHub subset in restricted networks")
    args = parser.parse_args()
    require(sys.platform.startswith("linux"), "use a Linux cloud workspace")
    install = args.action == "install"
    root = args.home.resolve()
    data = root/".local/share/athlesio/3.0.0"
    core = root/".agents/skills/athlesio-agency"
    library = data/"skills"
    db = json.loads((ROOT/"cloud/sources.lock.json").read_text())
    validate(db)
    ext = json.loads((ROOT/"cloud/extensions.lock.json").read_text())
    validate_extensions(ext, db)
    require(len(db["skills"])==26 and len(db["repos"])==6, "incomplete lock")
    for folder in (data,core,library,data/"repos",data/"packs"):
        require(folder.resolve()==folder, "storage link refused")
    active = {name:spec for name,spec in db["skills"].items() if "repo" in spec or not args.without_uizze}
    missing = {}
    for name,spec in active.items():
        dest = library/name
        if dest.exists() or dest.is_symlink():
            verify(dest,spec)
        else:
            missing[name]=spec
    if install and missing:
        data.mkdir(parents=True,exist_ok=True)
        with tempfile.TemporaryDirectory(dir=data) as stage:
            build = Path(stage)/"skills"
            modules({"skills":missing},build)
            if not library.exists():
                build.rename(library)
            else:
                for name in missing:
                    (build/name).rename(library/name)
    for name,spec in active.items():
        verify(library/name,spec)
    print("verified",len(active),"modules",flush=True)
    if not args.skills_only:
        lab_install(data/"lab-3.3", install)
        print("verified 11 lab guides, 1 palette table and 1 pinned utility", flush=True)
    collections(ext["packs"], data/"packs", install)
    print("verified 8 collections (1011 skill guides plus 295 ECC role, command, rule and context references)", flush=True)
    if not args.skills_only:
        for repo, spec in {**db["repos"], **ext["repos"]}.items():
            try:
                checkout(data/"repos",repo,spec,install)
            except Exception as exc:
                raise ValueError(repo+" source check failed: "+type(exc).__name__) from None
            print("verified",repo,spec["rev"][:8],flush=True)
    if install and not core.exists():
        core.parent.mkdir(parents=True,exist_ok=True)
        with tempfile.TemporaryDirectory(dir=core.parent) as stage:
            build = Path(stage)/"athlesio-agency"
            shutil.copytree(SKILL,build,symlinks=True)
            require(same_tree(SKILL,build),"invalid core")
            build.rename(core)
    require(core.is_dir() and same_tree(SKILL,core), "core missing or changed; existing files preserved")
    print("verified athlesio-agency 3.3.0; no provider activated")


if __name__ == "__main__":
    try:
        main()
    except Exception as err:
        print(str(err) if isinstance(err, ValueError) else type(err).__name__,file=sys.stderr)
        sys.exit(1)
