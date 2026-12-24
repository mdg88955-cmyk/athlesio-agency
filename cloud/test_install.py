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


if __name__=="__main__":
    unittest.main()
