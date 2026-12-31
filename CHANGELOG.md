# Changelog

## v1.1.1

- 🔤 Bundled font changed to Vazirmatn (SIL Open Font License 1.1, license included as `FONT-LICENSE.txt`); a locally installed IRANYekan is still used when available.
- 🔒 Settings are now stored only on this device; settings saved by older versions in synced storage are migrated once and removed from there.
- ⚡ Changing the font toggle or size slider no longer rescans every message on the page.
- ➡️ RTL detection now also covers table cells and blockquotes in more containers, and broad class-name matches that could force unrelated elements left-to-right were removed.
- 🎛️ Popup fixes: the size slider is disabled while the font is off, the preview shows the real font, keyboard focus is visible, labels are clickable and save errors are shown.
- 📖 The guide no longer embeds a duplicate copy of the font, and update steps now say to clear the old folder first.
- 🧪 Added `scripts/check.py` and a reproducible `scripts/build.py` so the release zip always matches the tagged source.

## v1.1

- Persian font, RTL layout for Persian messages and a 14–22 font-size slider, only on muse.ai.
