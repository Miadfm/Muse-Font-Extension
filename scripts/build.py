#!/usr/bin/env python3
"""ساخت زیپ ریلیز به‌صورت قابل بازتولید: فایل‌های ثابت، ترتیب ثابت، زمان ثابت."""
import hashlib
import pathlib
import subprocess
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = [
    "manifest.json",
    "content.js",
    "popup.html",
    "popup.js",
    "README.md",
    "CHANGELOG.md",
    "LICENSE",
    "FONT-LICENSE.txt",
    "GUIDE.html",
    "fonts/Vazirmatn-Medium.woff2",
    "icons/icon16.png",
    "icons/icon32.png",
    "icons/icon48.png",
    "icons/icon128.png",
]
FIXED_DATE = (2026, 12, 31, 0, 0, 0)

subprocess.run([sys.executable, str(ROOT / "scripts/check.py")], check=True)

dist = ROOT / "dist"
dist.mkdir(exist_ok=True)
out = dist / "muse-font-extension.zip"
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for name in FILES:
        info = zipfile.ZipInfo(name, date_time=FIXED_DATE)
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        z.writestr(info, (ROOT / name).read_bytes())

digest = hashlib.sha256(out.read_bytes()).hexdigest()
(dist / "muse-font-extension.zip.sha256").write_text(
    f"{digest}  muse-font-extension.zip\n", encoding="utf-8")
print(f"📦 {out} ({out.stat().st_size} بایت)")
print(f"🔐 SHA-256: {digest}")
