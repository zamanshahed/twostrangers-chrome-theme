# Two Strangers Themes: Chrome Extension Plan

Target: https://twostrangers.bd/ (random text chat, no signup). Manifest V3 extension that re-themes the site and adds keyboard shortcuts.

## What we learned about the site

| Fact | Consequence |
|---|---|
| Colours are CSS custom properties on `:root` (`--bg --card --ink --muted --line --green --green-2 --green-dark --on-green --red ...`), and `[data-theme="dark"]` overrides them. | A theme = a set of variable overrides. No need to restyle individual elements. |
| `theme-init.js` sets `<html data-theme>` from `localStorage.ts_theme` before paint. | Don't fight it. We add our own attribute `data-crx-theme` with higher specificity `html[data-crx-theme="x"]` (0,1,1 vs 0,1,0). |
| Stable IDs: `#btn-next` (Next stranger, starts `disabled`), `#msg-input` (textarea, starts `disabled`), `#send-btn`, `#screen-chat`, `#screen-home`, `#start-btn`. Screens toggle via the `hidden` attribute. | Shortcuts target these IDs; must check `disabled`/visibility. |
| Site already has "Esc twice" = next. | Our shortcut is additive; don't hijack Esc. |
| CSP is `style-src 'self'`: injected `<style>` tags are blocked. | Inject CSS via `adoptedStyleSheets` (constructable stylesheet), verified on the live site. |
| Site is a SPA that swaps screens; `app.js?v=107` changes often. | Keep selectors in one place; observe DOM rather than assume load order. |

## Step 1: Foundation and theme engine (starter template, done)

- MV3 manifest, content script at `document_start` (no flash of wrong theme), popup, `chrome.storage.sync`.
- `themes.js` registry + `crxBuildCss()` generating variable overrides.
- Themes shipped in the starter: Site default, Midnight, Sunset, plus retro terminal: **Terminal Green (dark)**, **Terminal Amber (dark)**, **Terminal Paper (light)**.
- Retro layer: monospace font on everything, zero border-radius, no shadows, phosphor text-glow, scanline overlay on dark variants.
- Popup lists themes by group and saves the choice; content script applies it live via `storage.onChanged`.
- Done when: loading the unpacked extension and picking a theme re-themes home, gate, and chat screens without reload.

## Step 2: Polish themes and cover every screen (in progress)

**Done:** audit of `style.css` hard-codes (green `rgba(0,106,78,.x)` tints, `#fff` on green, `#8fe0bf` dark-mode mint, `#1fa77a` badges) re-pointed to theme variables via `extraCss()` in `themes.js`; extension now keeps the site's `data-theme` equal to the theme's scheme so its dark/light-only rules match (the site's own light/dark toggle is overridden while a theme is active); retro one-hue rule for blue/purple/amber tags and tips; block caret, `$ ` / `> ` message prompts, reduced-motion; Bengali webfont in the monospace stack; Sunset darkened to pass AA. Contrast (ink/card, muted/card, on-green/green, green/bg) is >= 4.5 for every theme (`node tools/contrast.js src`). Visually checked on `/updates` and the gate screen (Terminal Green, Terminal Paper).

**Verified on a live chat (21 Dec 2026):** all 5 non-default themes render the chat screen, end-of-chat card and chat menu correctly; `> ` message prompt works; the shortcut logic works: Alt+N clicks Next (new match started), Alt+I focuses `#msg-input` when enabled and is a no-op when it is disabled (after the stranger leaves). Note `#msg-input` stays disabled until matched, which is why step 3 needs auto-focus via observer.

**Left:** settings/report/friends dialogs, light-theme check of the home screen, follow-system mode, icons, popup swatches.

- Walk all screens and overlays: home, gate, chat, chat menu, settings, report, friends, saved chats, banned/chance, info pages (`/help`, `/terms`, ...), Bangla pages. Fix any hard-coded colours (grep `style.css` for `#` literals and `rgba(` outside variables) with per-theme extra rules.
- Retro polish: blinking block caret in `#msg-input`, `> ` prompt styling on messages, optional CRT-curve toggle, `prefers-reduced-motion` respected (no flicker/scanline animation).
- Contrast check for every theme (WCAG AA for body text, especially amber and paper). Make sure Bengali text still renders (monospace font stack falls back to the site's "TS Bengali").
- Add: "follow system light/dark" mode that maps to a chosen light and dark theme; optional per-theme accent.
- Icons (16/48/128) and popup preview swatches.
- Done when: no screen shows a mismatched white/green panel in any theme; contrast table recorded here.

## Step 3: Keyboard shortcuts, settings, release (implemented, needs real-Chrome QA)

**Done:** `keys.js` (defaults + combo parsing); `content.js` rewritten: selectors in one `SEL` block; Next (`Alt+N`, also starts a chat from the home screen), Focus (`Alt+I`, `/`); all rebindable from the popup (click a key box, press combo; Esc cancels, Del clears); ignored with Ctrl/Meta, key-repeat and IME composition (`isComposing` / keyCode 229); plain-key bindings only fire when not typing; **auto-focus** via a `MutationObserver` on `#msg-input`'s `disabled` flag, suppressed while a `<dialog>` is open or you're typing elsewhere; popup has theme swatches, shortcut and auto-focus toggles; icons 16/48/128; `tools/pack.ps1` builds `dist/two-strangers-themes-<version>.zip`.
**Verified on the live site (logic pasted into the page):** auto-focus fires when the input becomes enabled, does not fire with a dialog open; Alt+N reaches Next. **Not verified:** the packed extension in Chrome (popup rebinding UI, `chrome.storage` sync), Edge, Bangla IME typing.

Original scope notes:

- **Next**: `Alt+N` clicks `#btn-next` when enabled (starter implements). Also: from home, start chat (`#start-btn`); optional confirm-less double-tap mode.
- **Focus input**: `Alt+I` or `/` (when not typing) focuses `#msg-input` (starter implements).
- **Auto-focus**: when `#screen-chat` becomes visible and `#msg-input` becomes enabled (stranger matched), focus it automatically; refocus after Next. Use a `MutationObserver` on `hidden`/`disabled`; never steal focus from an open dialog (settings/report/friends).
- Make shortcuts rebindable in the popup (store `{next, focus}` in `storage.sync`); also register `chrome.commands` for a global "toggle theme" if wanted.
- Safety: ignore when `Ctrl/Meta` held, during IME composition (`e.isComposing`, important for Bangla input), and inside other text fields.
- QA matrix: Chrome/Edge, desktop only; Bangla + English typing; match lost / skipped states; site redeploys (selectors resilient, fail silently).
- Package: zip `src/`, Chrome Web Store listing (privacy: no data collected, host permission only for twostrangers.bd).
- Done when: full chat session works keyboard-only (Alt+N, auto-focus, type, Enter) in all themes.

## Risks

- Site updates rename IDs/variables: isolate selectors at the top of `content.js`, add a console warning when missing.
- Site is possibly sensitive to automation: we only toggle CSS and click the user's own buttons on key press (no auto-skipping, no message sending).
- Moderation/ban screens must stay untouched in behaviour; theme only.

## Layout

```
src/
  manifest.json
  themes.js        theme registry + CSS builder
  content.js       apply theme, shortcuts
  popup/           popup.html/.css/.js
docs/PLAN.md
```

## Addendum (21 Dec 2026): switcher, 80s/90s/Glitch, output folder

- In-page theme button (`src/switcher.js`): shadow DOM + constructable stylesheet (CSP-safe), bottom-left `>_`; lists themes, CRT toggle; `Alt+T` / `Shift+Alt+T` cycle. Popup can hide it.
- New retro dark themes: 80s (C64 blue), 90s (DOS blue + yellow), Glitch (cyberpunk, animated RGB-split text). CRT overlay = scanlines + vignette (`html::before`) and a rounded black TV bezel (`html::after`), flicker animation; applies to all retro dark themes, toggle `crt`.
- Verified in the browser pane against a local mirror of the site with the real extension scripts and a `chrome.storage` shim (switcher open/select, all three new themes, Alt+T). Not verified: real Chrome load, popup UI.
- `tools/build.ps1` -> `output/` (load unpacked) + `dist/` zip.

## Addendum 2 (21 Dec 2026): futuristic fonts + pager skin (v0.2.0)

- **Fonts** (SIL OFL, bundled in `src/fonts/`, source: github.com/google/fonts): Orbitron (headings/buttons), Share Tech Mono (body), VT323 (pager). Loaded through `fonts.css` listed in the manifest (`content_scripts.css` + `web_accessible_resources`) because the site's CSP is `font-src 'self'`. Option `font`: Futuristic (default) / System mono / Site font (popup + switcher). Applies to retro and pager themes only.
- **Pager themes**: Pager LCD (classic, grey-green) and Pager Backlight (teal). `body` becomes a fixed, scrollable LCD box (`contain: layout` so the site's fixed elements stay inside); `html` is the plastic shell; `html::before` = label, 3 buttons, speaker grille; `html::after` = LCD glass (recess, glare, pixel grid). The site's desktop 2-column home is forced to single column. Buttons are decorative.
- Verified in the browser pane on a local mirror (real scripts, storage shim, fonts served locally): fonts load, pager home/gate/chat layouts, short window. **Not verified:** that Chrome lets the page load the extension fonts under the site's CSP (fallback stack is used if not); modal dialogs (settings/report) render above the pager (top layer).

## Addendum 3 (21 Dec 2026): details panel, Bangla font, flags (v0.3.0)

- **Connection details panel** (`src/panel.js`, right side, shadow DOM, themed via the page's CSS variables; pager themes get a bezelled look). Shows: stranger's country flag + name (from `#peer-cc`; "Country not shown" when the site hides it), status, typing, chat timer, shared interests, you/they sent, their word count, seen ticks, last/avg reply time, API latency (from the browser's own resource timings, no extra requests), chats today and average chat length (`chrome.storage.local`). Collapsible (`i` tab), toggle in popup/switcher; moves the chat column left on windows >= 1000px (pager skin: 1100px) so it never covers messages; narrower windows get an edge tab that opens the details as a sheet. **No IP / ISP**: the site never sends them.
- **Bangla font**: Anek Bangla (variable width/weight, OFL) as `CRX Bangla` in every retro/pager stack before the site's `TS Bengali`; width tuned per theme (pager 78% condensed LCD feel, glitch 108%, others 92%).
- **Flags**: Windows has no flag emoji, so `CRX Flags` (Twemoji country flags, CC-BY 4.0, `NOTICE.txt`) is applied to `.flag` everywhere.
- Verified in the browser pane on a local mirror (fake chat DOM): panel values, flag rendering, Bangla text, default + pager themes. Not verified: real Chrome (font loading under CSP), a real chat's DOM timing (first-reply timing can be skipped if you send within 1s of connecting).

**v0.3.1 responsive fix:** panel and switcher no longer overlap on small windows. < 1000px (pager < 1100px): details become an edge tab that opens a sheet between header and composer (Esc / tap outside closes); the >_ button becomes a left edge tab at mid-height; >= 1000px: side column, chat column offset (left 56px, right 304px). Checked by geometry at 360, 375, 768, 999, 1000, 1024, 1100, 1280, 1440 px (no overlap with header/composer/chat).

## Addendum 4 (21 Dec 2026): motion pass (v0.3.2)

- Message entrance (slide+fade, mirrored me/them), a bar-equalizer typing indicator replacing the site's dots, button/input hover-glow and press-dip, all themed via CSS vars. Standard themes (Midnight/Sunset) get a light 0.28s version; retro/pager themes add a 0.6s neon glow flash on arrival; Glitch additionally does a vertical scan-reveal. Switcher and details-panel popovers get a matching open animation and button press feedback. All of it folds into the existing per-theme prefers-reduced-motion block (verified: media query present and scoped to the active theme).
- Found + fixed in testing: the site's own .typing bottom padding was eating 6px off the bar height (border-box); pinned padding-bottom:0 on our override so bars render their full intended height.
- Verified on the local mirror: animation-name/duration set correctly per theme (term-green glow, sunset plain, glitch scan+slide), equalizer bars mid-pulse via computed transform, reduced-motion block present.

## Addendum 5 (21 Dec 2026): cyberpunk ambient background (v0.4.0)

- src/bgfx.js: a fixed, z-index:-1, pointer-events:none shadow-DOM layer (prepended as <html>'s first child so it paints behind <body> in the root stacking context) with a faint drifting grid, three blurred glow orbs (green / green-2 / red, so Glitch gets its magenta third orb for free from the theme's own --red), and a slow diagonal light sweep. Every animated property is transform/opacity only (no background-position, no animated filter) so it is compositor-only: confirmed no change in paint behaviour, just transform matrices updating across frames.
- Gated by a new per-theme cyberBg flag (term-green, term-amber, term-80s, term-90s, term-glitch only - not Midnight/Sunset/pager, confirmed by querying the live wrap element across themes). Toggle: popup and switcher panel (gFx, default on). Folds into prefers-reduced-motion (animations off, no fade transition).
- Verified on the local mirror: visible behind UI (screenshot), transform animates over time, shown only on the 5 intended themes and hidden elsewhere.

## Addendum 6 (21 Dec 2026): network strength under the overview (v0.4.1)

- panel.js: new "Your network" section under the message stats - a 4-bar signal indicator + label (Excellent/Good/Fair/Poor/Offline/Measuring), a live SVG sparkline of the last 24 samples (red ticks mark drops), and rows for Ping, Avg ping, Jitter, Packet loss, Network type (navigator.connection: effectiveType + downlink, when the browser exposes it), Online. The ping itself is a same-origin HEAD request to the current page path with a cache-busting query, every 4s, only while a chat is open, paused while the tab is hidden; a timeout/offline/blocked attempt counts as a dropped ping (shown as "timeout" + a red tick), never as a JS error. No IP address anywhere - this only times a round trip to twostrangers.bd's own server, same as any normal page load.
- New `netPing` setting (default on), toggle in popup and the switcher panel; pinging stops immediately when the chat ends or the setting is turned off.
- **Bug found and fixed while building this**: the switcher panel's theme-colour swatches were set via `element.style.background` (inline style), which the site's real CSP (`style-src 'self'`) blocks - it only looked fine in local testing because the throwaway test server sends no CSP header at all. Rebuilt the swatch colours as rules in the existing constructable stylesheet (`.sw[data-id=...]`), which is CSP-exempt, confirmed working. Reminder: the local mirror does not enforce the site's CSP, so a style-src-sensitive change needs this kind of check, not just a visual pass.
- Verified live: ping succeeds and draws correctly when the tab stays actively driven; when the test server was killed mid-session, Ping/loss/signal/sparkline all correctly reflected the outage (Poor, red ticks, rising loss%, "timeout"), and recovered once the server came back. Separately observed: pings issued by the background setTimeout loop sometimes report ERR_ABORTED when long real-world gaps pass between tool calls in this sandboxed browser pane, while the identical fetch+AbortController pattern never failed when exercised continuously - this looks like the automation harness backgrounding/throttling the tab between commands, not a bug in the code (the dropped-ping path handles it correctly either way). Not verified: a real installed extension in a normal, continuously-open Chrome tab.

## Addendum 7 (21 Dec 2026): text size, font style, pager window size (v0.5.0)

- **Text size**: a new setting (Small/Normal/Large/Larger/Largest, i.e. 90-150%), in the popup and the switcher panel. Scales the whole page's root font size, so it works like a page zoom for text - everything using rem units grows with it. Applies on every theme, including "Site default".
- **Font style**: the old 3-choice picker is now 6 (Futuristic, Pixel (LCD), System mono, Serif, Rounded, Site font) and, importantly, now applies to EVERY theme - previously it only had any effect on the retro/pager themes, so picking a font while on Midnight, Sunset or Site default silently did nothing. Fixed by moving font handling out of the retro-only code path into a new theme-independent layer (`crxGlobalCss`), keyed off its own `html[data-crx-font]` attribute rather than the colour-theme attribute.
  - Side effect worth knowing: pager themes no longer force the pixel font automatically - they now follow whatever Font style is set (default "Futuristic"), with "Pixel (LCD)" there to deliberately bring back the old look.
- **Pager window size**: a new setting (Compact/Small/Normal/Large/Huge, 340-640px wide), in the popup and - only while a pager theme is selected - in the switcher panel. Still clamped to the viewport width so it never overflows a small window.
- All three verified live: text size and font style confirmed changing computed font-size/font-family on the plain "Site default" theme (the gap above); pager size confirmed changing the actual rendered width of the device's screen at several settings, including that it's clamped on a narrow window; the popup's three new controls confirmed loading the stored value correctly and saving a changed value back to storage.
- Not verified: real Chrome, and how "Serif"/"Rounded" actually look against the retro CRT/neon styling (untested combination, user's call whether they like it).

## Addendum 8 (21 Dec 2026): removed the pager label/buttons, added a drag resizer (v0.6.0)

- Removed the pager skin's decorative `::before` layer entirely: the "TS-PAGER 7000" label strip and the three fake buttons + speaker grille at the bottom are gone (the user pointed these out directly). The device bezel (the dark frame + LCD glass recess/glare/pixel grid) stays, just slimmer now (20px top/bottom instead of 68px/150px, since there's no label/buttons to make room for).
- Added `resizer.js`: a small drag handle on the right edge of the pager screen (desktop widths only, like the pager size setting it extends), shown only while a pager theme is active. Dragging it live-resizes the screen width via an `!important` override on a second adopted stylesheet (so it reliably wins over themes.js's own `--pg-w` rule); releasing it saves the width in pixels as a new `pagerW` setting, which now takes priority over the `pagerSize` preset. Picking a preset (popup or switcher) clears `pagerW` back to 0 so the preset takes over again. Arrow-key nudging (10px/step) works too when the handle has focus, for keyboard users.
- Verified live: screenshot confirms the label/buttons are gone and the bezel still reads as a device frame; dispatching real PointerEvents at the handle (the click-drag tool's synthetic drag didn't register pointer events in this sandboxed browser, but manually dispatching PointerEvent worked end to end) confirmed the full chain - live resize during the drag, `pagerW` saved on release, the body width actually rendering at the dragged size (600px), and picking a preset afterward correctly clearing it back to that preset's width (400px). Confirmed the handle stays hidden on non-pager themes.
- Not verified: an actual mouse/touch drag in real Chrome (only synthetic PointerEvents were exercised here).

## Addendum 9 (21 Dec 2026): pop the pager out into its own Chrome window (v0.7.0)

- A new "Open as separate window" button in the switcher panel, shown only while a pager theme is active (next to the Pager size control). Opens twostrangers.bd in its own `type: "popup"` Chrome window - no tab strip, so it reads as a small dedicated device rather than another browser tab - sized to roughly match the current pager width (plus margin for the window frame) and a sensible height.
- Clicking the button again (or from another tab) refocuses that same window instead of opening a second one; this is tracked in `chrome.storage.session` (cleared automatically when the window is closed, via `chrome.windows.onRemoved`).
- New `background.js` service worker (declared in manifest.json) handles the actual `chrome.windows.create`/`chrome.windows.update` calls, since a content script can't call those directly - it only sends a message (`chrome.runtime.sendMessage`) asking the background script to open/focus the window. No new permission was needed beyond the existing "storage": `chrome.windows` doesn't require a manifest permission, and session storage falls under the same "storage" entry already there.
- Because the popped-out window loads the same URL with the same shared `chrome.storage.sync` settings, it shows the exact same pager (theme, size, etc.) as the tab it was opened from - not a separate/isolated instance. That matches "pop THIS pager", but also means changing the theme or size later from either window changes both, since there's only one shared setting, not a per-window one.
- Verified live (local mirror, chrome.runtime stubbed for the test): clicking the button fires the expected message (`{type:"crxOpenPagerWindow", width, height}` with sane values) and closes the switcher panel. Not verified: the actual `chrome.windows.create` call and the resulting window's look, since that needs the real extension loaded in Chrome - the local mirror has no window manager to open into.

## Addendum 10 (23 Dec 2026): site redesign fix (v0.7.1)

twostrangers.bd was redeployed with a new shell (`/a/*.js`, `shell.css`); several hooks the extension relied on were renamed, which broke shortcuts, auto-focus and the details panel (themes mostly kept working because the CSS variables are unchanged).

| Old | New |
|---|---|
| `#btn-next` | `#rc-next` |
| `#msg-input` | `#rc-text` (DMs: `#dm-text`) |
| `#screen-chat` | `#rc` (fixed full-viewport wrapper; `.screen-chat.rc-box` inside) |
| `#screen-home` | `#v-out` (logged-out home); `#start-btn` unchanged |
| `#peer-cc` | `#rc-cc` ("From <country>") |
| `#status` / `#typing` / `#messages` | `#rc-status` / `#rc-typing` / `#rc-msgs` |

Changes: `content.js` SEL block + start-from-home check (visibility only, not open dialog); `panel.js` all ids, and the chat-column offset now targets `#rc`; `themes.js` caret/focus ring on `#rc-text`/`#dm-text`, pager skin pins `.rc` to the pager screen (`height:100%`, no transform). Unchanged and still valid: `ts_theme` / `data-theme` logic, CSS variables, `.msg-me/.msg-them/.msg-system/.msg-it`, `.typing`, `.flag`, `.next-btn`.
Verified on the live site: every new selector resolves; with the chat view simulated in the DOM, the input is detected as usable. Not verified: real matched chat, logged-in app shell (`#v-in`, rail/tabs) under the pager skin, the packed extension in Chrome.

## Addendum 11 (23 Dec 2026): settings column toggle, pager scrollbars, prompt prefixes (v0.7.2)

- The new site docks its Settings sheet as a 336px column (`#rc-side`, body class `set-docked`) at viewport >= 1240px. Now hidden by default; a gear button (`#crx-side-btn`, injected into `#rc .chat-head` before the menu) shows/hides it, stored as `sideOpen` (default false). Button only appears while the site is in docked mode. Pager themes show the column as an overlay inside the pager screen instead of a squeezed grid column. The details panel switches to its compact tab/sheet (placed left of the column) while the column is open.
- Pager extra scrollbars/clipped header: the site sets `.rc-box`/`.rc-side` to `height:100vh` (taller than the pager screen). Pinned to 100%, body no scroll while the chat is open, thin themed scrollbars for the message list.
- Retro `$ ` / `> ` prefixes moved from `.msg::before` (clashed with the site's swipe-reply arrow, broke big-emoji/sticker messages and sat on its own line) to `.txt::before`, skipped for `.is-emoji` / `.is-gone`.
- Verified live at 1440px with the chat view simulated: column collapses to one full-width grid column when hidden and returns when `data-crx-side` is set; header button appears only in docked mode. Not verified: real chat under pager, real Chrome.

## Addendum 12 (23 Dec 2026): v0.7.3 hotfix, content.js crash

v0.7.2's content.js read `settings` (via syncSide) before its `let settings` line ran whenever the page was no longer in the "loading" state, throwing a TDZ ReferenceError that aborted the rest of the script (no settings column hiding, no toggle button, no saved theme). `let settings` now sits at the top; the gear button is mounted by a MutationObserver (retries until the chat header exists, re-mounts if removed). Lesson: this time the REAL content.js code was run on the live page (stubbed `chrome`), not just the CSS: error-free, gear visible at 1440px, click toggles hide/show both ways.

## Addendum 13 (23 Dec 2026): whole chat re-animating on every message (v0.7.4)

Root cause: the site's `render()` (rc.js) does `#rc-msgs.textContent = ""` and rebuilds every message `<li>` on ANY change (new message, typing, receipt, reply...; 36 call sites). Our entrance animations (`motionCss`) were on every `.msg`, so each rebuild replayed slide/glow/scan for the whole conversation, which looked like the whole page re-rendering. Fix: animations now only apply to `.msg.crx-new`; `content.js` tags only messages past the already-seen count (messages only append, so list position is the identity) via a MutationObserver on `#rc-msgs` (reset when the list is emptied). The all-document observer used to mount the gear button now disconnects as soon as both hooks are wired, so it no longer fires on each rebuild. Verified on the live page by simulating the site's rebuild-all render: old rule animated 1,2,3,4 messages (and 4 on a rebuild with no new message); new rule animates exactly 1, and 0 on a rebuild-only. DM lists (#dm-msgs) now get no entrance animation (same rebuild pattern, plus history prepends make position unreliable). Not verified: a real chat in Chrome.

## Addendum 14 (23 Dec 2026): close (X) button for the settings column (v0.7.5)

In the pager the settings column is an overlay over the whole screen (and the header gear is hidden beneath it), and the site hides its own close button while docked, so there was no way out. `content.js` now adds `#crx-side-x` (top-right, 40px, themed with the site variables) as a child of `#rc`, shown only while `html[data-crx-side]` and `body.set-docked`; click sets `sideOpen:false`. Deliberately NOT a child of `#rc-side`: the site's `docked()` test is `#rc-side.firstElementChild !== null`. Verified on the live page at 1440px (real CSS + mount code, stubbed chrome.storage): hidden when closed, appears at top-right above the overlay (elementFromPoint hits it), click closes, sheet stays the first child of #rc-side. Not verified: visually under the pager skin in real Chrome.

## Addendum 15 (23 Dec 2026): cyberpunk is the default (v0.7.6)

`CRX_DEFAULTS.theme` is now `term-glitch` (Glitch Terminal, cyberpunk) instead of `default` (the site's own look). Applies to fresh installs and anyone who has never picked a theme; a theme already saved in `chrome.storage.sync` is kept. Pick "Site default" in the popup for the original look.

## Addendum 16 (23 Dec 2026): unknown country falls back to Bangladesh (v0.7.7)

The details panel used a globe + "Country not shown" when the site's `#rc-cc` pill is hidden (the site only shows "From <country>" when it differs from yours, or when unknown). It now shows the Bangladesh flag and "Bangladesh" (sub-line "Default: same as yours, or unknown"). The flag uses the bundled Twemoji flag font (`.flag`).

## Addendum 17 (23 Dec 2026): per-chat message counters (v0.7.8)

Details panel gets Sent / Received / Total messages for the current chat, counted live from `#rc-msgs > .msg-me` (excluding `.is-failed`) and `> .msg-them`; system notes and receipts are not counted. The site rebuilds that list per chat, so the counts reset on a new chat and stay visible after the chat ends.

## Addendum 18 (23 Dec 2026): separate, minimizable, draggable boxes (v0.7.9)

`panel.js` UI rewritten: the single panel is now four boxes: Stranger (country), This chat (status, typing, time, interests, sent/received/total), Your network (signal, ping graph, numbers), Today (chats today, average, privacy note). Each has a header (drag handle) with a minimize button (`min` state). Default homes: Stranger + This chat stack in the gutter left of the site's chat box (`#rc .rc-box` rect), Network + Today on the right (starting below the `i` tab); stacks reflow when a box is minimized or moved. Dragging sets an explicit `pos` (clamped to the viewport); double-click the header to send it home; arrow keys (Shift = bigger) move a focused header. Layout `{min,pos,z}` per box is saved in `chrome.storage.local` (`crxBoxes`). Positions are applied through a generated constructable stylesheet (`posSheet`, rules `.box[data-id=...]`), never inline styles (page CSP). If either gutter is narrower than a box (232px + gaps) the boxes fall back to a stacked sheet behind the edge tab (no drag). The old "shift the chat column left" hack (`data-crx-panel`) is gone.
Verified in the browser pane on the local mirror (real scripts): default placement both sides at 1440px, real mouse drag to the middle, minimize reflow, double-click reset, saved state, narrow fallback at 1000px, pager skin at 1280px. Not verified: real Chrome / touch dragging.

## Addendum 19 (23 Dec 2026): emoji-only messages without a box, bigger (v0.8.0)

The site already styles `.msg.is-emoji` (no background, 2.6rem), but the theme layers re-added a fill (`.msg-me` green, extraCss), a retro border, the neon arrival glow (box-shadow animation) and text-glow. New `emojiCss()` (last in every theme, `!important`): no background/border/shadow/text-shadow, 3.4rem. Applies to every message the site marks big-emoji, not only a single emoji (CSS can't count them).

## Addendum 20 (23 Dec 2026): README/images refresh (v0.8.1)

README rewritten for the current state (Glitch default, boxes, emoji, themes table with light/dark + extras, look-settings table, changelog); all screenshots regenerated from the real scripts on the local mirror (10 home themes + site default, chats with sample emoji, custom box layout, popup). Popup/switcher label renamed "connection boxes".

## Addendum 21 (25 Dec 2026): new Bangladesh home page (v0.8.2)

Checked the site's 24 Dec release (home scenery, account pages, apps) against the public HTML/CSS/JS. Every id and class the extension hooks still exists, and the new scenery is coloured from the theme variables. Two fixes in `themes.js`: the pager reserves room for `.home-inner>.bd-art` (it covered the footer text, because the site sizes it for the window, not the narrow screen), and retro themes keep the sun and sand bank curved despite `border-radius:0`. Verified on a local script-free render of the home page. Not verified: chat, logged-in shell, real Chrome.

**Site Terms (updated 25 Dec 2026), https://twostrangers.bd/terms:**
- Section 2: no AI agents, automation or "browser extensions that act for you" in the chat, **including for testing**. Do not test on the live chat with an agent or script. The extension must only act on a user's own key press; never add auto-next, auto-send or auto-start.
- Section 6: no copying their design/code into another website or app, and no name or look that suggests the extension is theirs. Ask them for written permission before publishing to the Web Store.

## Addendum 22 (25 Dec 2026): fixes from the in-depth test (v0.8.3)

- The site now ships its own header settings button (`#rc-set`, `localStorage.ts2_side`). Our gear, `sideOpen` setting and hide rules were removed (they made that button look dead); we only default `ts2_side` to "0". The pager keeps an X that clicks `#rc-set`.
- `.msg-me.is-stopped` (blocked by the filter) keeps the site's look and is not counted as sent.
- `Esc` handlers of the theme menu and box sheet listen on `window` and stop the event: the site treats `Esc` on `document` as Next.
- Interests come from `.msg-it b` only. Start button selector covers `#th-go` (logged-in home).
- Pager `.rc-side` overlay applies only under `body.set-docked`. `desk.css` loads only for mouse devices, so on touch screens the empty column is displayed and used to cover the chat.
- The site asks "Sure?" on Next, so `Alt+N` needs two presses. Kept as is: a single press would be acting for the user.
- Testing recipe (no live chat): public HTML/CSS with scripts stripped, served locally with the site's CSP, a `chrome.*` stub and simulated chat DOM.
