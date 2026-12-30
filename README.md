# Two Strangers Themes
<!-- crx-version: 0.11.2 -->

**Latest version:** `0.11.2`

A free browser extension that gives **[twostrangers.bd](https://twostrangers.bd/)** a new look and a few handy keyboard shortcuts: a cyberpunk look by default, eleven themes (including retro terminals, a pager skin, and a **VS Code (Dark+) [Beta]** IDE stealth theme), draggable connection boxes, quick replies, bigger emoji, adjustable text, and more.

> **Unofficial.** This is a fan-made extension. It is not made by, affiliated with, or endorsed by Two Strangers. It only changes how the page *looks* on your own computer; it never sends messages for you.

> **Read this before using it.** The website's [Terms of Use](https://twostrangers.bd/terms) (25 December 2026) do not allow AI agents, scripts or "browser extensions that act for you" in the chat. This extension only acts when **you** press a key or click, but the site decides how to read its rules, so use it at your own risk.

![The default Glitch (cyberpunk) theme in a chat](docs/images/chat-glitch.png)

## Contents

- [What you get](#what-you-get)
- [Install (beginner guide)](#install-beginner-guide)
- [Using it](#using-it)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [The settings column](#the-settings-column)
- [Themes](#themes)
- [Look settings](#look-settings)
- [Updating](#updating)
- [What's new](#whats-new)
- [Troubleshooting](#troubleshooting)
- [Privacy](#privacy)
- [For developers](#for-developers)

## What you get

- **11 themes** (plus "Site default" for the original look), including the new **VS Code (Dark+) [Beta]** IDE theme. **Glitch (cyberpunk)** is the default. See [Themes](#themes).
- **VS Code (Dark+) [Beta] IDE theme:** turns the entire interface into Visual Studio Code Dark+ with React.js functional component and HTML5 file templates, Prettier syntax highlighting & rainbow brackets, randomized component/page names per new conversation, multi-file decoy tabs with unread dot, `<Copilot>` / `<Roulet>` code-tagged messages, single-color muted incoming emojis, docked `OUTLINE` quick replies, docked `INSPECTOR` right panel, Activity Bar navigation, fullscreen maximize toggle, and a VS Code Welcome starting page.
- **Connection boxes:** separate boxes for the stranger's country, this chat (timer, messages sent / received / total), your network quality, and daily stats. Each box can be **minimized** and **dragged anywhere** (or docked in the VS Code `INSPECTOR` right sidebar).
- **Quick replies:** save commonly typed lines in their own separate, draggable, resizable panel (with its own toggle button, independent of the `i` connection boxes; or docked inside `OUTLINE` in the VS Code theme) — easy to add, delete, drag-and-drop to sort, grows up to viewport height, and types your saved text naturally into the message box so you can press `Enter` to send.
- **Auto-capitalize replies:** automatically capitalizes the first letter of your replies as you type (skips URLs and IME typing like Bangla).
- **Keyboard shortcuts:** jump to the next stranger, focus the message box, report a chat (`Alt+R`), switch theme, all without touching the mouse.
- **Smart auto-focus:** keeps the main message box focused whenever you're not typing in another input or dialog.
- **Bigger emoji:** emoji-only messages show with no bubble, a bit larger.
- **Look settings:** font style, text size, CRT screen effect, animated background, pager window size.
- **Settings column closed by default:** the site's wide-screen settings column starts closed; its own settings button opens it.
- **Smooth chat:** only the newest message animates, so the chat doesn't flash on every update.

![A chat in the Terminal Green theme, with the connection boxes on both sides of the chat](docs/images/chat-green.png)

*(Screenshots use sample chat messages.)*

## Install (beginner guide)

You need **Google Chrome**, **Microsoft Edge**, **Brave** or another Chromium-based browser on a computer (not a phone). No account and no coding needed. It takes about two minutes.

> The extension is not in the Chrome Web Store, so you load it by hand ("unpacked"). That is normal and safe for an extension whose code you can read right here.

The pictures below are simple **illustrations** of each screen; your browser may look slightly different.

### Step 1: Download the files

On this GitHub page click the green **Code** button, then **Download ZIP**. Then **extract** the ZIP (right-click it → *Extract All...* on Windows) to a folder you will keep, for example `Documents\two-strangers-themes`.

> Do not delete or move this folder afterwards: the browser reads the extension from it every time it starts.

![Step 1: Code button, then Download ZIP](docs/images/step-1-download.svg)

### Step 2: Open the extensions page and turn on Developer mode

Type `chrome://extensions` in the address bar and press Enter. (On Edge use `edge://extensions`, on Brave `brave://extensions`.) Switch **Developer mode** on, at the top right.

![Step 2: turn on Developer mode](docs/images/step-2-extensions.svg)

### Step 3: Click "Load unpacked"

A new row of buttons appears. Click **Load unpacked**.

![Step 3: Load unpacked](docs/images/step-3-load-unpacked.svg)

### Step 4: Choose the `src` folder

In the window that opens, go into the extracted folder and select the folder named **`src`**, the one that has a file called `manifest.json` inside it. Then click **Select Folder**.

![Step 4: pick the src folder](docs/images/step-4-pick-folder.svg)

If it worked, **Two Strangers Themes** now appears in your extensions list.

### Step 5: Pin it (recommended)

Click the puzzle-piece icon in your browser's toolbar and click the pin next to **Two Strangers Themes**, so its button is always visible.

![Step 5: pin the extension](docs/images/step-5-pin.svg)

### Step 6: Try it

Open **[twostrangers.bd](https://twostrangers.bd/)**. The **Glitch (cyberpunk)** theme is applied by default. Click the extension's button in the toolbar to pick a different one (or **Site default** for the original look). The page changes instantly, no reload needed.

![The toolbar popup, where you pick themes and options](docs/images/popup.png)

## Using it

- **Pick a theme or change options:** click the extension's toolbar button (the popup above). Changes apply live and are remembered.
- **Quick theme switching on the page:** click the small **`>_`** button at the bottom-left of the page. It opens the theme list and a few options.
- **Connection & quick reply boxes:** during a chat, draggable boxes sit on either side of the chat (**Stranger**, **This chat**, and **Quick replies** on the left; **Your network** and **Today** on the right).
  - **Quick replies:** a separate, resizable panel with its own lightning toggle button next to **`i`** (so hiding connection details with **`i`** never hides Quick replies). Type a line at the bottom and press `Enter` (or click `+`) to save it. Click any saved line to send it immediately, drag lines to reorder them (or use `Alt` + `↑`/`↓`), click `×` to delete, or drag the bottom-right corner to resize (double-click the corner to reset).
  - **Minimize** a box with the **–** button in its corner (it becomes **+** to expand again). The boxes below it move up.
  - **Move** a box by dragging its title bar anywhere on the screen. With the keyboard, focus a title bar and use the arrow keys (hold `Shift` for bigger steps).
  - **Put it back** by double-clicking its title bar.
  - Your layout is remembered. The **`i`** button at the top-right hides or shows the connection boxes, and the lightning button next to it hides or shows Quick replies independently.
  - On narrow windows (under about 1250 px) there is no room beside the chat, so the boxes open stacked from a small edge tab instead (they can still be minimized, but not dragged).

  ![Boxes rearranged: one dragged into the chat area, two minimized](docs/images/chat-boxes-custom.png)

- **Turn things off:** every feature has a checkbox in the popup. Choose **Site default** to see the original look.

## Keyboard shortcuts

All of these can be changed in the popup: click a key box, then press the combination you want (`Esc` cancels, `Del` clears).

| Action | Default key |
|---|---|
| Next stranger (press twice: the site first asks "Sure?"), or start a chat from the home page | `Alt` + `N` |
| Focus the message box | `Alt` + `I`, or `/` |
| Next theme | `Alt` + `T` |
| Previous theme | `Shift` + `Alt` + `T` |
| Report current chat (opens the Report popup) | `Alt` + `R` |

Keys without `Alt` (like `/`) only work when you are not typing in a text box. Shortcuts are ignored while you use an input method (IME), such as when typing Bangla.

## The settings column

On wide windows (1240 px or wider) the site can show its **Settings** as a column next to the chat. This extension makes that column **start closed**, to give the chat more room.

- Use the site's own **settings button** in the chat header (or the VS Code Title Bar / Activity Bar settings icon) to open or close it. The site remembers your choice.
- In the Pager themes the column covers the device screen, so it gets an **X** button to close it.
- In **VS Code (Dark+) [Beta]**, opening Settings (or `Messages`, `Friends`, `Me`, or a decoy tab) shows a **`← Back` / `× Close`** button in the breadcrumbs bar, and `Esc` closes it without triggering "Next".
- On narrower windows use the `⋮` menu → **Settings** as usual.

## Themes

Pick one in the toolbar popup, or cycle with `Alt` + `T`. **Glitch (cyberpunk) is the default.**

| Theme | Look | Light / dark | Extras |
|---|---|---|---|
| **Site default** | The website's own colours | follows the site | none |
| **Midnight** | Deep blue, clean and modern | dark | soft message animation |
| **Sunset** | Warm orange, clean and modern | light | soft message animation |
| **Terminal Green** | Classic green phosphor terminal | dark | CRT effect, animated background |
| **Terminal Amber** | Amber monochrome terminal | dark | CRT effect, animated background |
| **80s (C64 blue)** | Commodore-style blue and lilac | dark | CRT effect, animated background |
| **90s (DOS blue)** | DOS blue with yellow text | dark | CRT effect, animated background |
| **Glitch (cyberpunk)** | Neon teal and magenta with a glitchy RGB split | dark | CRT effect, animated background, glitch text |
| **Terminal Paper** | Terminal style on warm paper | light | easy on the eyes in daylight |
| **Pager LCD (classic)** | The page becomes a small grey-green LCD pager | light | resizable device screen |
| **Pager Backlight (teal)** | The same pager with a teal backlight | dark | resizable device screen |
| **VS Code (Dark+) [Beta]** | Full Visual Studio Code Dark+ IDE stealth layout | dark | React.js & HTML5 templates, Prettier syntax, multi-file decoy tabs, docked `OUTLINE` quick replies & `INSPECTOR` sidebar |

### VS Code (Dark+) [Beta] details

The **VS Code (Dark+) [Beta]** theme transforms twostrangers.bd into a realistic Visual Studio Code workspace while keeping every extension feature working:

- **Two coding layouts:** switch anytime between **React.js functional component** (`<Copilot>` incoming, `<Roulet>` outgoing) and **HTML5 file** (`<copilot>` incoming, `<roulet>` outgoing) via the tab bar, status bar, popup, or `>_` menu.
- **Randomized per conversation:** each new chat automatically picks a fresh realistic component/page name, folder, workspace title, props, and imports with Prettier Dark+ syntax highlighting and rainbow bracket pairs.
- **Multi-file decoy tabs:** click companion tabs (`usePeerSocket.js`, `App.jsx`, `styles.css`, `app.js`, `package.json`) to view read-only syntax-highlighted code; a blue dot marks unread replies and `Esc` returns immediately.
- **Stealth chat UX:** incoming emojis are toned to single-color monochrome glyphs; hovering any message reveals an inline VS Code reply button; replied quotes render as `// ↳` code-comment references; the reaction bar uses compact gray outlined VS Code buttons in a single horizontal row (for both sent and received messages); starter prompts and the end-of-chat card use compact VS Code notification styling; and the last sent message shows `sent` / `seen` inline and in the Status Bar.
- **Native IDE panels:** Quick replies dock into the left Explorer's collapsible **`OUTLINE`** section; live session stats (Total, Sent, Received, Today's chats, Time in chat) live in the collapsible **`TIMELINE`** section; the **`i`** button toggles a docked right **`INSPECTOR`** sidebar with collapsible accordion sections; logged-in navigation (`Copilot`, `Collaborators`, `Threads`, `Account`) moves into the Activity Bar as monochrome gray icons with a live message-count badge and breadcrumbs **Back / Close** button; opening **Threads** (`#messages`) docks the thread list directly into the `220px` left sidebar as VS Code Explorer file items (`<> Name.html` / `⚛ Name.jsx`) and renders friend threads in the same line-numbered Prettier React/HTML coding template; Title Bar shows live status/online count, 1-click **Report** flag, and **Maximize** (`□` / `❐`) fullscreen toggle; visible chat/social UI labels (`Strangers`, `Friends`, `Messages`, `Me`) are masked with reversible VS Code IDE terminology (automatically restored if you switch themes); and modal dialogs (*Who do you want to meet?*, Interests, Report, Settings) use native VS Code modal styling.
- **VS Code Welcome page:** the logged-in starting screen is styled as VS Code's Get Started / Welcome page (adapted to the site's latest `.th-card` / `.th-me` / `.plc` layout) with all buttons and friends list intact.

![VS Code (Dark+) [Beta] React.js component layout with docked OUTLINE quick replies and INSPECTOR sidebar](docs/images/chat-vscode-react.png)

| | |
|---|---|
| ![VS Code HTML5 layout](docs/images/chat-vscode-html.png)<br>**VS Code (Dark+) [Beta] — HTML5 layout** | ![VS Code Welcome page](docs/images/home-vscode.png)<br>**VS Code (Dark+) [Beta] — Welcome page** |

The terminal and pager themes show messages like a command line (`>` for the stranger, `$` for you) and use a blinking block cursor in the message box. Emoji-only messages never get a prefix or a bubble.

| | |
|---|---|
| ![Glitch](docs/images/home-term-glitch.png)<br>**Glitch (cyberpunk), default** | ![Terminal Green](docs/images/home-term-green.png)<br>**Terminal Green** |
| ![Terminal Amber](docs/images/home-term-amber.png)<br>**Terminal Amber** | ![80s](docs/images/home-term-80s.png)<br>**80s (C64 blue)** |
| ![90s](docs/images/home-term-90s.png)<br>**90s (DOS blue)** | ![Terminal Paper](docs/images/home-term-paper.png)<br>**Terminal Paper (light)** |
| ![Midnight](docs/images/home-midnight.png)<br>**Midnight** | ![Sunset](docs/images/home-sunset.png)<br>**Sunset** |
| ![Pager LCD](docs/images/home-pager-lcd.png)<br>**Pager LCD (classic)** | ![Pager Backlight](docs/images/home-pager-night.png)<br>**Pager Backlight (teal)** |
| ![Site default](docs/images/home-default.png)<br>**Site default** | ![VS Code (Dark+) [Beta]](docs/images/home-vscode.png)<br>**VS Code (Dark+) [Beta]** |

The Pager themes turn the page into a small device screen. Drag the handle on its right edge to resize it, or pick a size in the popup. The connection boxes sit on either side of the device. The `>_` menu also has **Open as separate window**, which shows the pager in its own small browser window without tabs. In the pager, a chat looks like this:

![A chat in the Pager LCD theme](docs/images/chat-pager-lcd.png)

And a light theme chat:

![A chat in Terminal Paper](docs/images/chat-paper.png)

## Look settings

All of these are in the toolbar popup (and most in the on-page `>_` menu). They apply to every theme, including Site default, unless noted.

| Setting | Choices |
|---|---|
| **Font style** | Futuristic (default), Pixel (LCD), System mono, Serif, Rounded, Site font |
| **Text size** | Small (90%), Normal, Large (110%), Larger (125%), Largest (150%) |
| **CRT screen effect** | On/off. Scanlines, vignette and a TV bezel on the dark retro themes (Green, Amber, 80s, 90s, Glitch) |
| **Cyberpunk background** | On/off. A faint animated grid and glow behind the page on the same five themes |
| **Pager window size** | Compact, Small, Normal, Large, Huge (pager themes only), or drag the handle |
| **VS Code (Beta) layout** | React.js component or HTML file (VS Code theme only) |
| **Show connection boxes** | On/off |
| **Show quick replies box** | On/off (saved one-click lines, independent of connection boxes) |
| **Auto-capitalize replies** | On/off. Capitalizes the first letter of replies in `#rc-text` / `#dm-text` |
| **Network ping graph** | On/off. Measures a request to twostrangers.bd itself, nothing else |
| **Show theme button on the page** | On/off for the little `>_` button |

## Updating

When a new version is published here:

1. Download the new ZIP and extract it, **replacing** the old folder's contents (keep the same folder location).
2. Go to `chrome://extensions` and click the circular **reload** arrow on *Two Strangers Themes*.
3. Refresh twostrangers.bd (`F5`).

Your settings are kept (they are stored in your browser profile, not in the folder).

## What's new

- **0.11.2:** major **VS Code (Dark+) [Beta]** friend-threads (`#messages`) upgrade and fix — fixed the missing DM reply composer caused by the site's `height: 100vh` split view overflowing the fixed VS Code editor viewport (and `rc-parked` scroll locking when a random chat is running in the background, also fixed for Pager themes); docked the **`THREADS`** list directly into the `220px` left sidebar slot while viewing Messages (no extra column) and styled each thread as a compact VS Code Explorer file tree item (`<> Name.html` / `⚛ Name.jsx`); rendered DM conversations in the same line-numbered Prettier **React JSX / HTML** coding template (`<Copilot>` / `<Roulet>` tags, `//` timestamp comments, muted incoming emojis); unified Friends, Account, and context menus to flat VS Code Dark+ styling; and replaced chat/social UI labels (`Messages`, `Friends`, `Strangers`, `Me`, etc.) with reversible VS Code IDE terminology (`Threads`, `Collaborators`, `Copilot`, `Account`) strictly while the VS Code theme is active.
- **0.11.1:** quick replies now type saved lines character-by-character into the message box at a natural random human pace (preserving exact casing and emojis by bypassing auto-capitalization) and leave the box focused so you press `Enter` to send — works in both the standard Quick Replies box and the VS Code `OUTLINE` sidebar, with instant cancel on re-click, manual typing, `Esc`, or disconnect.
- **0.11.0:** automatic GitHub update checker (checks `README.md` / `manifest.json` every 12h with dismissible popup banner and on-page toast); collapsible **`TIMELINE`** live session stats (Total, Sent, Received, Today's chats, Time in chat) in VS Code; accurate Activity Bar chat message badge; all visible `"Stranger"` labels masked as `"Copilot"` in VS Code; VS Code modal dialog styling (*Who do you want to meet?*, Report, Settings, Interests); updated Welcome page styling across all themes for the site's new `.th-card` / `.plc` layout; graceful on-page author & star footer across all themes; and VS Code theme preview screenshots in the README.
- **0.10.0:** new **VS Code (Dark+) [Beta]** IDE stealth theme with React.js & HTML5 Prettier-highlighted templates (randomized component/page names per conversation), multi-file decoy tabs, `<Copilot>` / `<Roulet>` tagged messages, single-color incoming emojis, inline VS Code reply & grayed reaction toolbar, compact starter prompts & end-of-chat notification panel, docked `OUTLINE` quick replies, docked `INSPECTOR` right sidebar, Activity Bar navigation with Back/Close, live Title Bar status & fullscreen maximize toggle, VS Code Welcome starting page, smart auto-focus keeping `#rc-text` ready, `Alt+R` / 1-click Report chat shortcut across all themes, graceful one-time GitHub star prompt after 5 minutes, and clickable author/repo footer links.
- **0.9.0:** auto-capitalizes the first letter of replies as you type (skips URLs and IME input); new separate, resizable **Quick replies** panel (with its own toggle button independent of `i`, auto-growing up to viewport height) to save commonly typed lines with add, delete, drag-and-drop sorting, and one-click send.
- **0.8.3:** messages the site blocks look blocked again; the site's own settings button works (our extra gear is gone); `Esc` on our menus no longer reaches the site's "Next"; correct "Sent" count and interests; `Alt` + `N` also starts a chat from the logged-in home page; Pager themes no longer cover the chat on touch screens.
- **0.8.2:** works with the website's new Bangladesh home page: in the Pager themes the scenery no longer covers the text, and the retro themes keep the drawings' round shapes.
- **0.8.x:** emoji-only messages have no bubble and are larger; the popup says "connection boxes".
- **0.7.9:** the details panel became four separate boxes, each minimizable and draggable, placed on both sides of the chat.
- **0.7.8:** sent / received / total message counters for the current chat.
- **0.7.7:** an unknown or same country now shows Bangladesh.
- **0.7.6:** Glitch (cyberpunk) is the default theme.
- **0.7.2 to 0.7.5:** the site's settings column is hidden by default, with a gear toggle and an X; the chat no longer re-animates on every message.
- **0.7.1:** adapted to the website's December 2026 redesign (shortcuts, auto-focus and the panel work again).

A fuller log with the technical details is in [`docs/PLAN.md`](docs/PLAN.md).

## Troubleshooting

| Problem | What to try |
|---|---|
| **"Manifest file is missing or unreadable"** when loading | You picked the wrong folder. Select the **`src`** folder, the one that directly contains `manifest.json`. |
| I don't see **Load unpacked** | Turn **Developer mode** on (top right of the extensions page). |
| Nothing changes on the site | Reload the page (`F5`). Make sure the extension is **enabled** (toggle on) and you are on `https://twostrangers.bd/`. |
| Extension disappeared after moving a folder | The browser remembers the *location*. Put the folder back, or remove the extension and load it again from the new place. |
| Chrome shows "Disable developer mode extensions" at startup | Normal for unpacked extensions: choose *Keep* / dismiss. It is a reminder, not an error. |
| `Alt` + `N` only shows "Sure?" | That is the website's own check. Press `Alt` + `N` again to move to the next stranger. |
| Shortcuts don't work | Check **Shortcuts enabled** in the popup. `Alt`-keys work even while typing; plain keys like `/` only work outside text boxes. |
| The site changed and something broke | The site is updated often and its page structure can change. Please [open an issue](../../issues) saying what looks wrong. |
| Theme looks wrong or too busy | Turn off **CRT screen effect** and **Cyberpunk background** in the popup, or pick **Midnight**. |

## Privacy

- The extension only runs on `https://twostrangers.bd/*`.
- It **collects nothing**. No analytics, no accounts, no servers of its own. The only two requests it makes are:
  1. The optional network ping graph to `twostrangers.bd` itself (every 4 seconds while a chat is open; turn **Network ping graph** off in the popup to stop it).
  2. A read-only version check (`GET` to this public GitHub repository's `README.md` / `src/manifest.json` on `raw.githubusercontent.com`, at most once every 12 hours) to let you know when a newer version is available. No user data or identifiers are sent.
- Your choices (theme, shortcuts, saved quick replies, ...) are saved with the browser's own extension storage (`storage` permission). Chat stats ("chats today", average length) stay on your computer. It also sets the website's own "settings column open" preference to closed, if you have never chosen one.
- The network graph sends a small request to twostrangers.bd itself every 4 seconds while a chat is open. Turn **Network ping graph** off in the popup to stop it. **No IP addresses are shown or collected.** The stranger's IP/ISP is never available.
- To show the message counts and shared interests, it looks at the chat **on your screen**. It does not store or send your messages.
- It never sends messages or clicks "Next" on its own; shortcuts only press the buttons you could press yourself.

## For developers

```
src/           the extension (load this folder unpacked)
  manifest.json   Manifest V3
  content.js      applies the theme, shortcuts, auto-capitalize, settings column default, new-message tagging
  themes.js       theme registry + CSS builder
  panel.js        connection boxes and quick replies box (draggable, minimizable)
  switcher.js     the on-page ">_" theme button, one-time 5-min GitHub star prompt, and author/repo footer
  bgfx.js         animated background
  resizer.js      pager drag-to-resize handle
  vscode.js       VS Code (Dark+) [Beta] IDE chrome, multi-file decoy tabs, OUTLINE quick replies, randomized templates
  background.js   opens the pager in its own window
  keys.js         default settings and key combinations
  popup/          the toolbar popup
  fonts/          bundled fonts (licences in NOTICE.txt)
tools/         build.ps1 (builds output/ and a zip), contrast.js (accessibility check)
docs/PLAN.md   design notes and a log of every change (incl. how the site was reverse-engineered)
docs/images/   README images
```

- **Build a zip:** `powershell tools/build.ps1` creates `output/` and `dist/two-strangers-themes-<version>.zip` (both git-ignored).
- **Contrast check:** `node tools/contrast.js src`
- **Testing:** do not test with an AI agent or script on the live chat (the site's Terms forbid it). `docs/PLAN.md` describes a local test page with a simulated chat.
- **Before publishing to a store:** the Terms also forbid copying the site's design or code, and using a name that looks like theirs. Ask the site for written permission first.
- **If the site changes:** all selectors the extension relies on are in one block at the top of the shortcuts section in `src/content.js` (and the `$()` ids in `src/panel.js`). `docs/PLAN.md` lists which site ids/classes it uses and what changed in the December 2026 redesign.
- Site CSS is overridden through CSS variables, and injected with constructable stylesheets because the site's CSP blocks `<style>` tags.

### Credits and licences

Bundled fonts (Orbitron, Share Tech Mono, VT323, Anek Bangla: SIL OFL; Twemoji country flags: CC-BY 4.0) are listed in [`src/NOTICE.txt`](src/NOTICE.txt). *Add a `LICENSE` file for your own code before publishing, if you want others to be able to reuse it.*

---

Made by **[zamanshahed](https://github.com/zamanshahed)** · Source & stars: **[twostrangers-chrome-theme](https://github.com/zamanshahed/twostrangers-chrome-theme)**
