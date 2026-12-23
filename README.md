# Two Strangers Themes

A free browser extension that gives **[twostrangers.bd](https://twostrangers.bd/)** a new look and a few handy keyboard shortcuts: retro terminal themes, a pager skin, a live "connection details" panel, bigger/smaller text, and more.

> **Unofficial.** This is a fan-made extension. It is not made by, affiliated with, or endorsed by Two Strangers. It only changes how the page *looks* on your own computer; it never sends messages for you.

![Terminal Green theme on the home page](docs/images/home-term-green.png)

## Contents

- [What you get](#what-you-get)
- [Install (beginner guide)](#install-beginner-guide)
- [Using it](#using-it)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [The settings button (gear)](#the-settings-button-gear)
- [Themes gallery](#themes-gallery)
- [Updating](#updating)
- [Troubleshooting](#troubleshooting)
- [Privacy](#privacy)
- [For developers](#for-developers)

## What you get

- **10 themes:** Midnight, Sunset, Terminal Green, Terminal Amber, 80s (C64 blue), 90s (DOS blue), Glitch (cyberpunk), Terminal Paper (light), and two **Pager** skins that turn the page into a little LCD device.
- **Keyboard shortcuts:** jump to the next stranger, focus the message box, switch theme, all without touching the mouse.
- **Auto-focus:** the message box is focused for you the moment a stranger connects.
- **Connection details panel:** the stranger's country, chat timer, your network ping/quality graph, and daily chat stats.
- **Look settings:** font style, text size, CRT screen effect, animated background, pager window size.
- **Settings column toggle:** the site's wide-screen settings column is hidden by default, with a gear button to show it.

![A chat in the Terminal Green theme, with the connection details panel on the right](docs/images/chat-green.png)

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
- **Connection details:** during a chat, the **`i`** tab at the top-right opens the details panel (country, chat time, network quality). On narrow windows it becomes a small edge tab.
- **Turn things off:** every feature has a checkbox in the popup. Choose **Site default** to see the original look.

## Keyboard shortcuts

All of these can be changed in the popup: click a key box, then press the combination you want (`Esc` cancels, `Del` clears).

| Action | Default key |
|---|---|
| Next stranger (or start a chat from the home page) | `Alt` + `N` |
| Focus the message box | `Alt` + `I`, or `/` |
| Next theme | `Alt` + `T` |
| Previous theme | `Shift` + `Alt` + `T` |

Keys without `Alt` (like `/`) only work when you are not typing in a text box. Shortcuts are ignored while you use an input method (IME), such as when typing Bangla.

## The settings button (gear)

On wide windows (1240 px or wider) the site shows its **Settings** as a column next to the chat. This extension **hides that column by default** to give the chat more room.

- Click the **gear** in the chat header (next to the `⋮` menu) to show it.
- Click the **X** in its corner, or the gear again, to hide it.
- On narrower windows the gear does not appear. Use the `⋮` menu → **Settings** as usual.

## Themes gallery

| | |
|---|---|
| ![Terminal Green](docs/images/home-term-green.png)<br>**Terminal Green** | ![Terminal Amber](docs/images/home-term-amber.png)<br>**Terminal Amber** |
| ![80s](docs/images/home-term-80s.png)<br>**80s (C64 blue)** | ![90s](docs/images/home-term-90s.png)<br>**90s (DOS blue)** |
| ![Glitch](docs/images/home-term-glitch.png)<br>**Glitch (cyberpunk)** | ![Terminal Paper](docs/images/home-term-paper.png)<br>**Terminal Paper (light)** |
| ![Midnight](docs/images/home-midnight.png)<br>**Midnight** | ![Sunset](docs/images/home-sunset.png)<br>**Sunset** |
| ![Pager LCD](docs/images/home-pager-lcd.png)<br>**Pager LCD (classic)** | ![Pager Backlight](docs/images/home-pager-night.png)<br>**Pager Backlight (teal)** |

The Pager themes turn the page into a small device screen. You can drag the handle on its right edge to resize it, or pick a size in the popup. In the pager, a chat looks like this:

![A chat in the Pager LCD theme](docs/images/chat-pager-lcd.png)

And a light theme chat:

![A chat in Terminal Paper](docs/images/chat-paper.png)

## Updating

When a new version is published here:

1. Download the new ZIP and extract it, **replacing** the old folder's contents (keep the same folder location).
2. Go to `chrome://extensions` and click the circular **reload** arrow on *Two Strangers Themes*.
3. Refresh twostrangers.bd (`F5`).

Your settings are kept (they are stored in your browser profile, not in the folder).

## Troubleshooting

| Problem | What to try |
|---|---|
| **"Manifest file is missing or unreadable"** when loading | You picked the wrong folder. Select the **`src`** folder, the one that directly contains `manifest.json`. |
| I don't see **Load unpacked** | Turn **Developer mode** on (top right of the extensions page). |
| Nothing changes on the site | Reload the page (`F5`). Make sure the extension is **enabled** (toggle on) and you are on `https://twostrangers.bd/`. |
| Extension disappeared after moving a folder | The browser remembers the *location*. Put the folder back, or remove the extension and load it again from the new place. |
| Chrome shows "Disable developer mode extensions" at startup | Normal for unpacked extensions: choose *Keep* / dismiss. It is a reminder, not an error. |
| Shortcuts don't work | Check **Shortcuts enabled** in the popup. `Alt`-keys work even while typing; plain keys like `/` only work outside text boxes. |
| The site changed and something broke | The site is updated often and its page structure can change. Please [open an issue](../../issues) saying what looks wrong. |
| Theme looks wrong or too busy | Turn off **CRT screen effect** and **Cyberpunk background** in the popup, or pick **Midnight**. |

## Privacy

- The extension only runs on `https://twostrangers.bd/*`.
- It **collects nothing** and sends nothing anywhere. No analytics, no accounts, no servers of its own.
- Your choices (theme, shortcuts, ...) are saved with the browser's own extension storage (`storage` permission). Chat stats ("chats today", average length) stay on your computer.
- The network graph measures a request back to twostrangers.bd itself, the same kind of request your browser makes when loading the page. **No IP addresses are shown or collected.** The stranger's IP/ISP is never available.
- It does not read, store or send your messages, and it never sends messages or clicks "Next" for you; shortcuts only press the buttons you could press yourself.

## For developers

```
src/           the extension (load this folder unpacked)
  manifest.json   Manifest V3
  content.js      applies the theme, shortcuts, settings-column toggle, new-message tagging
  themes.js       theme registry + CSS builder
  panel.js        connection details panel
  switcher.js     the on-page ">_" theme button
  bgfx.js         animated background
  resizer.js      pager drag-to-resize handle
  popup/          the toolbar popup
  fonts/          bundled fonts (licences in NOTICE.txt)
tools/         build.ps1 (zip for the Web Store), contrast.js (accessibility check)
docs/PLAN.md   design notes and a log of every change (incl. how the site was reverse-engineered)
docs/images/   README images
```

- **Build a zip:** `powershell tools/build.ps1` creates `output/` and `dist/two-strangers-themes-<version>.zip` (both git-ignored).
- **Contrast check:** `node tools/contrast.js src`
- **If the site changes:** all selectors the extension relies on are in one block at the top of the shortcuts section in `src/content.js` (and the `$()` ids in `src/panel.js`). `docs/PLAN.md` lists which site ids/classes it uses and what changed in the December 2026 redesign.
- Site CSS is overridden through CSS variables, and injected with constructable stylesheets because the site's CSP blocks `<style>` tags.

### Credits and licences

Bundled fonts (Orbitron, Share Tech Mono, VT323, Anek Bangla: SIL OFL; Twemoji country flags: CC-BY 4.0) are listed in [`src/NOTICE.txt`](src/NOTICE.txt). *Add a `LICENSE` file for your own code before publishing, if you want others to be able to reuse it.*
