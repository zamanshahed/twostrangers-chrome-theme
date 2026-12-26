# Project Agent Rules

## Mandatory: Always Ask Before Changing the Version

- **NEVER change or bump the extension version** without explicitly asking the user first and getting confirmation on the exact version number.
- This applies to:
  - `src/manifest.json` (`"version"`)
  - `README.md` (`<!-- crx-version: ... -->`, `**Latest version:**`, and `What's new` version headings)
  - Any release zip / tag / commit version labels
- Because the extension's update checker compares the version in `README.md` / `src/manifest.json` on GitHub against installed users' versions, an unapproved version bump can prematurely trigger update prompts for users. Always ask first.
- When the user approves a version bump, keep `src/manifest.json` (`version`) and `README.md` (`crx-version` + `Latest version`) in sync.

## Other Project Guardrails

- **CSP (`style-src 'self'`):** Never inject `<style>` tags or set inline styles (`element.style.*` / `style="..."`) in content scripts. Use constructable `CSSStyleSheet` (`adoptedStyleSheets`) and Shadow DOM.
- **No live-chat automation:** Never test on live `twostrangers.bd` chats with scripts or agents, and never add auto-send, auto-next, or auto-start behavior.
