// Runs on twostrangers.bd at document_start: applies the saved theme and wires keyboard shortcuts.
(() => {
  const DEFAULTS = CRX_DEFAULTS;

  // ---------- Theme ----------
  // The site's CSP is `style-src 'self'`, which blocks injected <style> tags.
  // Constructable stylesheets (adoptedStyleSheets) are not blocked, so use those.
  const sheet = new CSSStyleSheet();
  const root = document.documentElement;

  // The site has dark-only / light-only rules (e.g. mint text for dark mode). Keep the site's own data-theme in
  // step with the theme's scheme so those rules match, and re-assert it if the site's JS flips it.
  let wantScheme = null;
  const mo = new MutationObserver(() => {
    if (wantScheme && root.getAttribute("data-theme") !== wantScheme) root.setAttribute("data-theme", wantScheme);
  });
  mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  function siteScheme() { // same logic as the site's theme-init.js
    let t = null;
    try { t = localStorage.getItem("ts_theme"); } catch (e) {}
    if (t !== "dark" && t !== "light") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    return t;
  }

  function applyTheme(id) {
    const theme = CRX_THEMES[id];
    const themeCss = theme && theme.vars ? crxBuildCss(id, { crt: settings.crt, pagerSize: settings.pagerSize, pagerW: settings.pagerW }) : "";
    // Font style and text size apply regardless of colour theme (so they also work on "Site default"),
    // via their own html[data-crx-font]/html[data-crx-scale] attributes.
    sheet.replaceSync(themeCss + crxGlobalCss({ font: settings.font, textScale: settings.textScale }));
    if (themeCss) {
      root.setAttribute("data-crx-theme", id);
      wantScheme = theme.scheme;
      root.setAttribute("data-theme", wantScheme);
    } else {
      root.removeAttribute("data-crx-theme");
      wantScheme = null;
      root.setAttribute("data-theme", siteScheme());
    }
    if (settings.font && settings.font !== "site") root.setAttribute("data-crx-font", settings.font);
    else root.removeAttribute("data-crx-font");
    if (settings.textScale && settings.textScale !== 100) root.setAttribute("data-crx-scale", settings.textScale);
    else root.removeAttribute("data-crx-scale");
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }

  let settings = { ...DEFAULTS }; // declared before anything that reads it

  // ---------- Settings column toggle ----------
  // On wide windows (>= 1240px) the site docks its Settings sheet as a 336px column next to the chat. Hide it by
  // default and add a gear button to the chat header to show/hide it (setting `sideOpen`).
  const sideSheet = new CSSStyleSheet();
  sideSheet.replaceSync(
    "html:not([data-crx-side]) body.set-docked .rc{grid-template-columns:minmax(0,1fr) !important;}" +
    "html:not([data-crx-side]) body.set-docked .rc-side{display:none !important;}" +
    ".crx-side-btn{display:none;}" +
    "body.set-docked .crx-side-btn{display:inline-flex;align-items:center;justify-content:center;}" +
    "html[data-crx-side] .crx-side-btn{color:var(--green);}" +
    // close (X) button for the settings column / pager overlay; lives in #rc, NOT #rc-side (the site treats a
    // non-empty #rc-side as "docked")
    ".crx-side-x{display:none;}" +
    "html[data-crx-side] body.set-docked .crx-side-x{display:inline-flex;align-items:center;justify-content:center;position:absolute;" +
      "top:18px;right:22px;width:40px;height:40px;padding:0;z-index:40;cursor:pointer;border:1px solid var(--line);border-radius:10px;" +
      "background:var(--card);color:var(--ink);}" +
    "html[data-crx-side] body.set-docked .crx-side-x:hover{color:var(--green);border-color:var(--green);}" +
    "html[data-crx-side] body.set-docked .crx-side-x svg{width:20px;height:20px;}"
  );
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sideSheet];

  function syncSide() {
    const on = !!settings.sideOpen;
    root.toggleAttribute("data-crx-side", on);
    const b = document.getElementById("crx-side-btn");
    if (b) {
      b.setAttribute("aria-pressed", String(on));
      b.title = b.ariaLabel = on ? "Hide settings" : "Show settings";
    }
  }
  function mountSideBtn() {
    if (document.getElementById("crx-side-btn")) return;
    const menu = document.querySelector("#rc .chat-head .menu-wrap");
    if (!menu) return;
    const b = document.createElement("button");
    b.type = "button"; b.id = "crx-side-btn"; b.className = "icon-btn crx-side-btn";
    const ic = document.querySelector("#rcmenu-set svg");
    if (ic) b.appendChild(ic.cloneNode(true)); else b.textContent = "\u2699";
    b.addEventListener("click", () => chrome.storage.sync.set({ sideOpen: !settings.sideOpen }));
    menu.parentNode.insertBefore(b, menu);
    syncSide();
  }
  function mountSideX() {
    if (document.getElementById("crx-side-x")) return;
    const rc = document.getElementById("rc");
    if (!rc) return;
    const b = document.createElement("button");
    b.type = "button"; b.id = "crx-side-x"; b.className = "crx-side-x";
    b.title = b.ariaLabel = "Hide settings";
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", "M6 6l12 12M18 6L6 18");
    path.setAttribute("fill", "none"); path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2.4"); path.setAttribute("stroke-linecap", "round");
    svg.appendChild(path); b.appendChild(svg);
    b.addEventListener("click", () => chrome.storage.sync.set({ sideOpen: false }));
    rc.appendChild(b);
  }

  // ---------- Animate only NEW messages ----------
  // The site's render() empties #rc-msgs and rebuilds every message on any change (new message, typing, receipt...),
  // so a CSS animation on every .msg replays for the whole conversation each time. Messages only ever append, so
  // position identifies them: tag only the ones past what we've already seen with .crx-new (the themes animate that).
  let seenMsgs = 0;
  function tagNewMsgs(ol) {
    const items = ol.querySelectorAll(":scope > .msg");
    if (items.length === 0) { seenMsgs = 0; return; }       // chat cleared: next chat starts fresh
    for (let i = seenMsgs; i < items.length; i++) items[i].classList.add("crx-new");
    seenMsgs = items.length;                                  // (also follows a shrink, e.g. a failed message removed)
  }
  let msgWatch = null;
  function watchMsgs() {
    if (msgWatch) return;
    const ol = document.getElementById("rc-msgs");
    if (!ol) return;
    msgWatch = new MutationObserver(() => tagNewMsgs(ol));
    msgWatch.observe(ol, { childList: true });
    tagNewMsgs(ol);
  }

  // Wire the header button and message watcher as soon as their elements exist (the page is still parsing at
  // document_start), then stop observing the whole document: it would otherwise fire on every message rebuild.
  const wireWatch = new MutationObserver(() => {
    mountSideBtn(); mountSideX(); watchMsgs();
    if (document.getElementById("crx-side-btn") && document.getElementById("crx-side-x") && msgWatch) wireWatch.disconnect();
  });
  wireWatch.observe(root, { childList: true, subtree: true });
  mountSideBtn(); mountSideX(); watchMsgs();

  const load = (s) => { settings = { ...DEFAULTS, ...s, keys: { ...DEFAULTS.keys, ...(s.keys || {}) } }; syncSide(); };
  const WATCHED = (s) => [s.theme, s.crt, s.font, s.textScale, s.pagerSize, s.pagerW].join();
  chrome.storage.sync.get(DEFAULTS, (s) => { load(s); applyTheme(settings.theme); });
  chrome.storage.onChanged.addListener((ch) => {
    const prev = WATCHED(settings);
    chrome.storage.sync.get(DEFAULTS, (s) => { load(s); if (WATCHED(settings) !== prev) applyTheme(settings.theme); });
  });

  // ---------- Shortcuts & auto-focus ----------
  // All site selectors live here, so a site redeploy means editing one block.
  // (Site redesign, Dec 2026: chat moved into #rc with rc-* ids; the logged-out home is #v-out.)
  const SEL = { next: "#rc-next", input: "#rc-text", start: "#start-btn" };

  const usable = (el) => !!el && !el.disabled && el.offsetParent !== null;
  const typing = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  const dialogOpen = () => !!document.querySelector("dialog[open]");

  function focusInput() {
    const el = document.querySelector(SEL.input);
    if (!usable(el)) return false;
    el.focus();
    return true;
  }
  function next() {
    const nextBtn = document.querySelector(SEL.next);
    if (usable(nextBtn)) { nextBtn.click(); return true; }
    // On the home screen the same key starts a chat (opens the rules screen).
    // usable() already requires it to be visible (offsetParent), so no separate "is the home screen showing" check.
    const start = document.querySelector(SEL.start);
    if (usable(start) && !dialogOpen()) { start.click(); return true; }
    return false;
  }

  function cycleTheme(dir) {
    const ids = Object.keys(CRX_THEMES);
    const i = ids.indexOf(settings.theme);
    chrome.storage.sync.set({ theme: ids[(i + dir + ids.length) % ids.length] });
    return true;
  }

  window.addEventListener("keydown", (e) => {
    if (!settings.shortcutsEnabled || e.ctrlKey || e.metaKey || e.repeat || e.isComposing || e.keyCode === 229) return;
    const c = crxCombo(e);
    if (!c) return;
    const k = settings.keys;
    let handled = false;
    // Plain-key bindings (no Alt) only fire when you're not typing in a field.
    const plainOk = !typing(e.target);
    if (c === k.next && (e.altKey || plainOk)) handled = next();
    else if (c === k.focus && (e.altKey || plainOk)) handled = focusInput();
    else if (c === k.focusAlt && (e.altKey || plainOk)) handled = focusInput();
    else if (c === k.theme && (e.altKey || plainOk)) handled = cycleTheme(e.shiftKey ? -1 : 1);
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  // Auto-focus: #rc-text is disabled until a stranger is matched, then enabled again after every Next.
  // Watch its `disabled` flip and focus it, unless a dialog is open or you're typing elsewhere.
  const INPUT_ID = SEL.input.slice(1);
  const ready = new MutationObserver((muts) => {
    if (!settings.autoFocus) return;
    for (const m of muts) {
      const t = m.target;
      if (t.id !== INPUT_ID || t.disabled) continue;
      if (dialogOpen() || typing(document.activeElement) && document.activeElement !== t) continue;
      t.focus({ preventScroll: true });
    }
  });
  const watch = () => ready.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["disabled"] });
  if (document.documentElement) watch(); else document.addEventListener("DOMContentLoaded", watch);
})();
