#!/usr/bin/env python3
import argparse
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
ORDER = ["seed.js","core-legacy.js","cloud-account-club.js","content-services.js","adaptive-engine.js","lesson-planning.js","vocabulary-packs.js","dashboard-layout.js","context-practice.js","club-admin.js","progress.js","auth-recovery.js","answer-grading.js","cross-device-sync.js","bootstrap.js"]
def read(p):
    return p.read_bytes().decode("utf-8")
def build():
    template = read(ROOT / "src/index.template.html")
    css = read(ROOT / "src/css/library.css")
    js = "".join(read(ROOT / "src/js" / name) for name in ORDER)
    for marker, value in (("@@LIBRARY_CSS@@\n", css), ("@@LIBRARY_JS@@\n", js)):
        if template.count(marker) != 1:
            raise ValueError("Missing or repeated marker: " + marker)
        template = template.replace(marker, value, 1)
    return template.encode("utf-8")
if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    target = ROOT / "index.html"
    output = build()
    if args.check:
        if target.read_bytes() != output:
            raise SystemExit("Generated index.html differs; run python3 scripts/build.py")
        print("OK: generated index.html is byte-for-byte identical")
    else:
        target.write_bytes(output)
