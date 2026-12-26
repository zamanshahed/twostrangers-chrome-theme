---
trigger: always_on
description: Require explicit user approval before changing the extension version anywhere in the repo.
---

# Version Change Approval Rule

- **ALWAYS ask the user before changing or bumping the extension version** in `src/manifest.json`, `README.md` (`<!-- crx-version: ... -->`, `Latest version`, or `What's new`), or any release metadata.
- Do not assume a feature or bug fix requires a version bump — wait for the user to confirm the exact target version number first.
- Once approved, keep `src/manifest.json` (`version`) and `README.md` (`crx-version` + `Latest version`) in sync so the GitHub update checker stays accurate.
