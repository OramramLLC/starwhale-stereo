"""Build and package Starwhale Stereo for itch.io HTML5 web upload.

Usage:
    python package_itch.py

Outputs:
    starwhale-stereo-itch.zip (with index.html directly at archive root)
"""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import zipfile

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
OUT_ZIP = ROOT / "starwhale-stereo-itch.zip"

ASSET_REF_RE = re.compile(
    r"""(?:href|src|start_url|scope)\s*[:=]\s*["']([^"']+)["']"""
    r"""|url\(\s*["']?([^)"']+)["']?\s*\)"""
    r"""|register\(\s*["']([^"']+)["']"""
    r"""|fetch\(\s*["']([^"']+)["']"""
)


def audit_relative_paths() -> None:
    bad: list[tuple[str, str]] = []
    for name in ("index.html", "manifest.webmanifest", "sw.js"):
        text = (DIST / name).read_text(encoding="utf-8")
        for m in ASSET_REF_RE.finditer(text):
            val = m.group(1) or m.group(2) or m.group(3) or m.group(4) or ""
            if val.startswith("/") and not val.startswith("//"):
                bad.append((name, val))
    if bad:
        raise RuntimeError(f"Root-relative asset paths found in dist/: {bad}")


def main() -> int:
    if not (ROOT / "LICENSES.txt").exists():
        raise FileNotFoundError("Missing LICENSES.txt at project root")

    print("1/3 Building dist/ bundle via node source/build.cjs...")
    subprocess.run(["node", "source/build.cjs"], cwd=ROOT, check=True)

    print("2/3 Auditing dist/ for zero root-relative (/) paths...")
    audit_relative_paths()

    print(f"3/3 Writing {OUT_ZIP.name}...")
    if OUT_ZIP.exists():
        OUT_ZIP.unlink()

    dist_files = sorted(p for p in DIST.rglob("*") if p.is_file())
    with zipfile.ZipFile(OUT_ZIP, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for path in dist_files:
            arcname = path.relative_to(DIST).as_posix()
            zf.write(path, arcname)

    # Verify archive structure
    with zipfile.ZipFile(OUT_ZIP, "r") as zf:
        names = zf.namelist()
        if "index.html" not in names:
            raise RuntimeError("index.html missing from root of starwhale-stereo-itch.zip")
        if names.count("LICENSES.txt") != 1 or zf.read("LICENSES.txt") != (ROOT / "LICENSES.txt").read_bytes():
            raise RuntimeError("Expected one current LICENSES.txt at archive root")
        forbidden = [n for n in names if n.startswith(("dist/", ".git/", "node_modules/", "source/", "android/", "ios/")) or n == "BACKLOG.md"]
        if forbidden:
            raise RuntimeError(f"Unexpected nested or dev entries in zip: {forbidden}")

    size_mb = OUT_ZIP.stat().st_size / (1024 * 1024)
    print(f"Packaged {OUT_ZIP.name} ({size_mb:.2f} MB, {len(names)} files):")
    for n in names:
        print(f"  - {n}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
