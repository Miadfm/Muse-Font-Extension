#!/usr/bin/env python3
"""بررسی سلامت پروژه قبل از ساخت ریلیز."""
import json
import pathlib
import re
import struct
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
errors = []


def check(cond, msg):
    if not cond:
        errors.append(msg)


manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
version = manifest["version"]

refs = list(manifest["icons"].values()) + list(manifest["action"]["default_icon"].values())
refs.append(manifest["action"]["default_popup"])
for cs in manifest["content_scripts"]:
    refs += cs["js"]
for war in manifest["web_accessible_resources"]:
    refs += war["resources"]
for ref in sorted(set(refs)):
    check((ROOT / ref).is_file(), f"فایل معرفی‌شده در manifest وجود ندارد: {ref}")

check(manifest["permissions"] == ["storage"], "مجوزها باید فقط storage باشند")
matches = [m for cs in manifest["content_scripts"] for m in cs["matches"]]
check(matches == ["https://muse.ai/*"], f"دامنه اجرا باید فقط muse.ai باشد: {matches}")

for size, ref in manifest["icons"].items():
    data = (ROOT / ref).read_bytes()
    check(data[:8] == b"\x89PNG\r\n\x1a\n", f"آیکون PNG نیست: {ref}")
    w, h = struct.unpack(">II", data[16:24])
    check((w, h) == (int(size), int(size)), f"اندازه آیکون {ref} برابر {w}x{h} است، نه {size}")

for name in ("README.md", "GUIDE.html", "CHANGELOG.md"):
    text = (ROOT / name).read_text(encoding="utf-8")
    check(version in text, f"نسخه {version} در {name} نیامده است")

for name in ("content.js", "popup.js"):
    text = (ROOT / name).read_text(encoding="utf-8")
    for bad in ("fetch(", "XMLHttpRequest", "WebSocket", "sendBeacon",
                "innerHTML", "eval(", "storage.sync.set"):
        check(bad not in text, f"در {name} نباید باشد: {bad}")

check((ROOT / "FONT-LICENSE.txt").is_file(), "متن مجوز فونت (FONT-LICENSE.txt) وجود ندارد")
check(not (ROOT / "fonts/IRANYekan.woff2").exists(),
      "فونت IRANYekan نباید داخل پروژه توزیع شود")

if errors:
    print("❌ بررسی ناموفق:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"✅ همه بررسی‌ها سالم‌اند (نسخه {version})")
