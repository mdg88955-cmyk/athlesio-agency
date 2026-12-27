"""Cloud only. Accept one bounded UTF-8 source on stdin. Emit counts and fixed rule IDs."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile

PIN = "6043611ad04ce16d2ef5596822eb2887e865ed9759c8e528471b994dff7d88b1"


def run(data, folder):
    if not 0 < len(data) <= 65536 or b"\0" in data:
        raise ValueError("expected one small text file")
    data.decode("utf-8")
    src = folder / "lint.txt"
    if src.is_symlink() or src.resolve() != src or not src.is_file() or src.stat().st_size > 32768:
        raise ValueError("invalid runner")
    raw = src.read_bytes()
    if hashlib.sha256(raw).hexdigest() != PIN:
        raise ValueError("unapproved runner")
    with tempfile.TemporaryDirectory() as work:
        root = Path(work)
        (root / "runner.py").write_bytes(raw)
        (root / "sample.tsx").write_bytes(data)
        result = subprocess.run([sys.executable, "-I", "-B", "-S", "runner.py", "sample.tsx", "--json"],
                                input=b"", stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                timeout=4, cwd=root, env={})
    if result.returncode not in (0, 1) or len(result.stdout) > 4000000:
        raise ValueError("runner failed")
    out = json.loads(result.stdout)
    if (out["blockers"] > 0) != (result.returncode == 1) or out["files_scanned"] != 1:
        raise ValueError("inconsistent result")
    return {"blockers": out["blockers"], "warnings": out["warnings"], "infos": out["infos"],
            "rules": sorted({x["rule"] for x in out["findings"]})}


if __name__ == "__main__":
    try:
        folder = Path.home().resolve()/".local/share/athlesio/3.0.0/lab-3.3"
        source = sys.stdin.buffer.read(65537)
        print(json.dumps(run(source, folder)))
    except Exception:
        sys.exit("Check unavailable. Verify cloud install, input size and runtime.")
