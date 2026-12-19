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
            with patch.object(i,"modules",side_effect=synthetic),patch.object(i,"verify"):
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
