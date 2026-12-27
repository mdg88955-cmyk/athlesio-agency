import unittest
from unittest.mock import patch
from pathlib import Path
import tempfile
import json
import install as i


class Tests(unittest.TestCase):
    def test_inventory(self):
        db = json.loads((i.ROOT/"cloud/sources.lock.json").read_text())
        i.validate(db)
        self.assertEqual(len(db["skills"]),26)
        self.assertEqual(len(db["repos"]),6)
        self.assertEqual(sum(len(s["files"]) for s in db["skills"].values()),619)
        for key in ["../other","/absolute","x/../../file",r"bad\link",".git/config"]:
            with self.assertRaises(ValueError):
                i.relative(key)
        db["skills"]["ui-taste"]["site"]="https://example.invalid"
        with self.assertRaises(ValueError):
            i.validate(db)

    def test_extension_inventory(self):
        db = json.loads((i.ROOT/"cloud/sources.lock.json").read_text())
        ext = json.loads((i.ROOT/"cloud/extensions.lock.json").read_text())
        i.validate_extensions(ext, db)
        for key in ["../bad/SKILL.md", "other/unsafe/install.py", ".git/x/SKILL.md", "x/y/SKILL.md"]:
            with self.subTest(key=key), self.assertRaises(ValueError):
                spec = json.loads(json.dumps(ext))
                files = spec["packs"]["apple-ui"]["files"]
                files[key] = files.pop(next(p for p in files if p != "README.md")) if key != "x/y/SKILL.md" else "0"*39
                i.validate_extensions(spec, db)
        for bad in [["--help"], [".."], [], ["src/../other"]]:
            with self.assertRaises(ValueError):
                ext["repos"]["google/GNM"]["sparse"] = bad
                i.validate_extensions(ext, db)

    def test_ecc_scope(self):
        db = json.loads((i.ROOT/"cloud/sources.lock.json").read_text())
        for bad in ["scripts/install.md","hooks/test.md","commands/tool.js","agents/x/y.md",
                    "rules/x/../test.md","rules/common/other.md","skills/configure-ecc/install.sh"]:
            ext = json.loads((i.ROOT/"cloud/extensions.lock.json").read_text())
            pack = ext["packs"]["research-efficiency"]
            files = pack["files"]
            files[bad] = files.pop("skills/context-budget/SKILL.md")
            with self.subTest(path=bad), self.assertRaises(ValueError):
                i.validate_extensions(ext, db)
        ext = json.loads((i.ROOT/"cloud/extensions.lock.json").read_text())
        ext["packs"]["research-efficiency"]["rev"]="a"*40
        with self.assertRaises(ValueError):
            i.validate_extensions(ext, db)

    def test_collections_are_inert_and_idempotent(self):
        content = b"example"
        spec = {"repo":"test/docs", "rev":"a"*40, "files":{"skills/demo/SKILL.md":i.digest(content, True)}}
        packs = {"demo":spec}
        def fetch(key, entries):
            for _, (target, sha) in entries:
                i.write_checked(content, target, sha, True)
        with tempfile.TemporaryDirectory() as parent:
            target = Path(parent)/"packs"
            with patch.object(i, "git_group", side_effect=ValueError("offline")), self.assertRaises(ValueError):
                i.collections(packs, target, True)
            self.assertFalse(target.exists())
            with patch.object(i, "git_group", side_effect=fetch) as download:
                for install in (True, False, True):
                    i.collections(packs, target, install)
                self.assertEqual(download.call_count, 1)
                (target/"demo"/"extra.py").write_text("extra")
                with self.assertRaises(ValueError):
                    i.collections(packs, target, True)
                self.assertEqual(download.call_count, 1)

    def test_tamper(self):
        with tempfile.TemporaryDirectory() as parent:
            root=Path(parent)
            spec={"files":{"SKILL.md":i.digest(b"original",False)}}
            with self.assertRaises(ValueError):
                i.verify(root,spec)
            p=root/"SKILL.md"
            i.write_checked(b"original",p,spec["files"]["SKILL.md"],False)
            i.verify(root,spec)
            with self.assertRaises(ValueError):
                i.write_checked(b"modified",p,spec["files"]["SKILL.md"],False)
            self.assertEqual(p.read_bytes(),b"original")
            p.write_bytes(b"modified")
            with self.assertRaises(ValueError):
                i.verify(root,spec)
            p.unlink()
            p.symlink_to(root/"missing")
            with self.assertRaises(ValueError):
                i.verify(root,spec)

    def test_restricted_then_complete(self):
        def synthetic(db,folder):
            requests.append(len(db["skills"]))
            for name in db["skills"]:
                (folder/name).mkdir(parents=True)
        with tempfile.TemporaryDirectory() as parent:
            requests=[]
            command=["install","install","--home",parent,"--skills-only"]
            with patch.object(i,"modules",side_effect=synthetic), patch.object(i,"verify"), patch.object(i,"collections"):
                for options in (["--without-uizze"], [], []):
                    with patch("sys.argv",command+options):
                        i.main()
            self.assertEqual(requests,[24,2])

    def test_download_errors_stay_in_staging(self):
        with tempfile.TemporaryDirectory() as parent:
            root=Path(parent)
            with patch.object(i,"get",side_effect=ValueError("test")), patch("sys.argv",["install","install","--home",str(root),"--skills-only"]):
                with self.assertRaises(ValueError):
                    i.main()
            self.assertFalse((root/".agents/skills/athlesio-agency").exists())
            self.assertFalse((root/".local/share/athlesio/3.0.0/skills").exists())


    def test_lab_allowlist(self):
        for bad in [{"repo":"unknown/example"}, {"rev":"main"}, {"blob":"broken"},
                    {"path":"../guide/SKILL.md"}, {"path":"tool.sh"}]:
            table = i.lab_entries()
            table["diff"].update(bad)
            with patch.object(i.json,"loads",return_value=table), self.assertRaises(ValueError):
                i.lab_entries()

    def test_lab_rejects_modified_runner(self):
        import runpy
        check = runpy.run_path(str(i.SKILL/"scripts/check_remotion.py"))["run"]
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work).resolve()
            (folder/"lint.txt").write_text("wrong")
            with patch.object(i.subprocess,"run") as spawn:
                for data in [b" ",b"",b"z"*65537]:
                    with self.assertRaises(ValueError):
                        check(data, folder)
                spawn.assert_not_called()

    @unittest.skipUnless(i.os.environ.get("GITHUB_ACTIONS")=="true", "isolated cloud test")
    def test_approved_runner(self):
        import csv
        import runpy
        check = runpy.run_path(str(i.SKILL/"scripts/check_remotion.py"))["run"]
        with tempfile.TemporaryDirectory() as work:
            root = Path(work).resolve()
            folder = root/"lab"
            i.lab_install(folder, True)
            i.lab_install(folder, False)
            rows = list(csv.reader((folder/"colors.txt").read_text(encoding="utf-8").splitlines()))
            raw = (i.SKILL/"scripts/lab.mjs").read_text(encoding="utf-8")
            table = json.JSONDecoder().raw_decode(raw.split("const palettes = ",1)[1])[0]
            for key, index in {"saas":1,"ecommerce":3,"websites":11,"games":12,"apps":16}.items():
                row = next(item for item in rows if item[0]==str(index))
                self.assertEqual(table[key], [row[i].removeprefix("#") for i in [2,3,6,7,8,9]])
            blocked = check(b"const [n,setN]=useState(0)",folder)
            self.assertEqual(blocked["rules"], ["r2hf/use-state"])
            self.assertEqual(blocked["blockers"],1)
            self.assertEqual(check(b"const x=useCurrentFrame()",folder)["blockers"],0)
            self.assertEqual(check(b"const step=useMemo(()=>3,[])",folder)["warnings"],1)
            (folder/"film.txt").write_bytes(b"wrong")
            with self.assertRaises(ValueError):
                i.lab_install(folder, True)

if __name__=="__main__":
    unittest.main()
