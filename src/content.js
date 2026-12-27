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
    const themeCss = theme && theme.vars ? crxBuildCss(id, { crt: settings.crt, pagerSize: settings.pagerSize, pagerW: settings.pagerW, vscodeTemplate: settings.vscodeTemplate }) : "";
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
    if (theme && theme.vscode) root.setAttribute("data-crx-vscode-tpl", settings.vscodeTemplate || "react");
    else root.removeAttribute("data-crx-vscode-tpl");
    if (settings.font && settings.font !== "site") root.setAttribute("data-crx-font", settings.font);
    else root.removeAttribute("data-crx-font");
    if (settings.textScale && settings.textScale !== 100) root.setAttribute("data-crx-scale", settings.textScale);
    else root.removeAttribute("data-crx-scale");
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }

  let settings = { ...DEFAULTS }; // declared before anything that reads it

  // ---------- Settings column ----------
  // On wide windows (>= 1240px) the site docks its Settings sheet as a column next to the chat, with its own header
  // button (#rc-set) that remembers the choice in localStorage.ts2_side. We only make "closed" the default.
  try { if (localStorage.getItem("ts2_side") === null) localStorage.setItem("ts2_side", "0"); } catch (e) {}
  // In the pager the column covers the whole screen, header button included, so it needs a close button there.
  // It lives in #rc, NOT #rc-side (the site treats a non-empty #rc-side as "docked").
  const sideSheet = new CSSStyleSheet();
  sideSheet.replaceSync(
    ".crx-side-x{display:none;}" +
    'html[data-crx-theme^="pager"] body.set-docked .crx-side-x{display:inline-flex;align-items:center;justify-content:center;position:absolute;' +
      "top:18px;right:22px;width:40px;height:40px;padding:0;z-index:40;cursor:pointer;border:1px solid var(--line);" +
      "background:var(--card);color:var(--ink);}" +
    'html[data-crx-theme^="pager"] body.set-docked .crx-side-x:hover{color:var(--green);border-color:var(--green);}' +
    ".crx-side-x svg{width:20px;height:20px;}"
  );
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sideSheet];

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
    b.addEventListener("click", () => document.getElementById("rc-set")?.click());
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

  // Wire the close button and message watcher as soon as their elements exist (the page is still parsing at
  // document_start), then stop observing the whole document: it would otherwise fire on every message rebuild.
  const wireWatch = new MutationObserver(() => {
    mountSideX(); watchMsgs();
    if (document.getElementById("crx-side-x") && msgWatch) wireWatch.disconnect();
  });
  wireWatch.observe(root, { childList: true, subtree: true });
  mountSideX(); watchMsgs();

  const load = (s) => { settings = { ...DEFAULTS, ...s, keys: { ...DEFAULTS.keys, ...(s.keys || {}) } }; };
  const WATCHED = (s) => [s.theme, s.crt, s.font, s.textScale, s.pagerSize, s.pagerW, s.vscodeTemplate].join();
  chrome.storage.sync.get(DEFAULTS, (s) => { load(s); applyTheme(settings.theme); });
  chrome.storage.onChanged.addListener((ch) => {
    const prev = WATCHED(settings);
    chrome.storage.sync.get(DEFAULTS, (s) => { load(s); if (WATCHED(settings) !== prev) applyTheme(settings.theme); });
  });

  // ---------- Shortcuts & auto-focus ----------
  // All site selectors live here, so a site redeploy means editing one block.
  // (Site redesign, Dec 2026: chat moved into #rc with rc-* ids; the logged-out home is #v-out.)
  const SEL = { next: "#rc-next", input: "#rc-text", start: "#start-btn, #th-go", report: "#rcmenu-rep" }; // logged-out and logged-in home

  const usable = (el) => !!el && !el.disabled && el.offsetParent !== null;
  const typing = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  const eventTarget = (e) => (e.composedPath && e.composedPath()[0]) || e.target;
  const dialogOpen = () => !!document.querySelector("dialog[open]");
  function deepActive() {
    let a = document.activeElement;
    while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
    return a;
  }
  function overlayOpen() {
    if (dialogOpen()) return true;
    const menu = document.getElementById("rc-menu-list");
    if (menu && !menu.hidden && menu.offsetParent !== null) return true;
    const emo = document.getElementById("rc-emo-panel");
    if (emo && !emo.hidden && emo.offsetParent !== null) return true;
    const vscDecoy = document.getElementById("crx-vscode")?.shadowRoot?.querySelector(".decoy:not([hidden])");
    if (vscDecoy) return true;
    return false;
  }
  function keepMainFocus() {
    if (!settings.autoFocus || overlayOpen()) return;
    const el = document.querySelector(SEL.input);
    if (!usable(el)) return;
    const act = deepActive();
    if (act === el || typing(act)) return;
    const sel = window.getSelection && window.getSelection();
    if (sel && !sel.isCollapsed) return;
    el.focus({ preventScroll: true });
  }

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
    const start = [...document.querySelectorAll(SEL.start)].find(usable);
    if (start && !dialogOpen()) { start.click(); return true; }
    return false;
  }

  function reportChat() {
    const rc = document.getElementById("rc");
    const btn = document.querySelector(SEL.report);
    if (!rc || rc.hidden || !btn || btn.disabled || dialogOpen()) return false;
    btn.click();
    return true;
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
    // Plain-key bindings (no Alt) only fire when you're not typing in a field (including shadow-DOM inputs).
    const plainOk = !typing(eventTarget(e));
    if (c === k.next && (e.altKey || plainOk)) handled = next();
    else if (c === k.focus && (e.altKey || plainOk)) handled = focusInput();
    else if (c === k.focusAlt && (e.altKey || plainOk)) handled = focusInput();
    else if (c === k.theme && (e.altKey || plainOk)) handled = cycleTheme(e.shiftKey ? -1 : 1);
    else if (c === k.report && (e.altKey || plainOk)) handled = reportChat();
    if (handled) { e.preventDefault(); e.stopPropagation(); return; }
    // Keep main chat input focused when typing a printable character while not in any other input/overlay
    if (settings.autoFocus && plainOk && !e.altKey && e.key.length === 1 && !overlayOpen()) {
      const el = document.querySelector(SEL.input);
      if (usable(el) && deepActive() !== el && !typing(deepActive())) el.focus({ preventScroll: true });
    }
  }, true);

  // Return focus to #rc-text after clicking non-input areas (without disturbing shadow inputs, dialogs, menus, or text selection)
  document.addEventListener("click", (e) => {
    if (!settings.autoFocus) return;
    const path = e.composedPath ? e.composedPath() : [e.target];
    if (path.some((n) => n && n.nodeType === 1 && (typing(n) || n.id === "crx-switcher" || n.tagName === "DIALOG"))) return;
    setTimeout(keepMainFocus, 0);
  }, false);
  window.addEventListener("focus", () => setTimeout(keepMainFocus, 0));

  // Auto-focus: #rc-text is disabled until a stranger is matched, then enabled again after every Next.
  // Watch its `disabled` flip and focus it, unless a dialog is open or you're typing elsewhere.
  const INPUT_ID = SEL.input.slice(1);
  const ready = new MutationObserver((muts) => {
    if (!settings.autoFocus) return;
    for (const m of muts) {
      const t = m.target;
      if (t.id !== INPUT_ID || t.disabled) continue;
      if (overlayOpen() || (typing(deepActive()) && deepActive() !== t)) continue;
      t.focus({ preventScroll: true });
    }
  });
  const watch = () => ready.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["disabled"] });
  if (document.documentElement) watch(); else document.addEventListener("DOMContentLoaded", watch);

  // ---------- Quick-reply human-like typing ----------
  // Types a quick reply character-by-character into #rc-text / #dm-text with natural random
  // keystroke timing, preserves exact casing/text (bypassing autoCap), and leaves the input
  // focused so the user can press Enter to send. Clicking the active reply again, typing manually,
  // pressing Escape, or disconnecting cancels immediately.
  let quickTyping = false;
  let activeQuickJob = null;

  function splitGraphemes(str) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      return Array.from(seg.segment(str), (s) => s.segment);
    }
    return Array.from(str);
  }

  function triRand(min, max) {
    return min + (max - min) * ((Math.random() + Math.random()) / 2);
  }

  function keystrokeDelay(ch, prev, pace) {
    let ms;
    if (ch === prev) {
      ms = triRand(65, 130);
    } else if (ch === " ") {
      if (prev && /[.!?]/.test(prev)) ms = triRand(240, 460);
      else ms = triRand(115, 230) + (Math.random() < 0.18 ? triRand(130, 300) : 0);
    } else if (/[.,!?;:'"()\-/@#$%^&*+=]/.test(ch)) {
      ms = triRand(150, 300);
    } else if (/[0-9]/.test(ch)) {
      ms = triRand(145, 290);
    } else if (ch.length > 1 || /[^\x00-\x7F]/.test(ch)) {
      ms = triRand(175, 340);
    } else if (ch !== ch.toLowerCase() && ch === ch.toUpperCase()) {
      ms = triRand(135, 265);
    } else {
      ms = triRand(80, 195);
      if (prev && /[a-z]/.test(prev) && Math.random() < 0.16) ms *= 0.78;
    }
    return Math.max(45, Math.round(ms * pace));
  }

  function setNativeValue(el, val) {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (setter) setter.call(el, val); else el.value = val;
  }

  window.crxTypeQuickReply = function crxTypeQuickReply(el, text, opts = {}) {
    const sameRow = activeQuickJob && opts.rowEl && activeQuickJob.rowEl === opts.rowEl;
    if (activeQuickJob) activeQuickJob.cancel();
    if (sameRow) return "cancelled";

    const chars = splitGraphemes(text);
    if (!chars.length || !usable(el)) return "aborted";

    const pace = 0.88 + Math.random() * 0.28;
    let idx = 0, built = "", timer = 0, done = false;

    const cleanup = () => {
      clearTimeout(timer);
      el.removeEventListener("keydown", onUserAct, true);
      el.removeEventListener("beforeinput", onUserAct, true);
      window.removeEventListener("keydown", onEsc, true);
      if (activeQuickJob === job) activeQuickJob = null;
      quickTyping = false;
    };
    const cancel = () => {
      if (done) return;
      done = true;
      cleanup();
      if (opts.onCancel) opts.onCancel();
    };
    const onUserAct = (e) => { if (e.isTrusted) cancel(); };
    const onEsc = (e) => { if (e.isTrusted && e.key === "Escape") cancel(); };

    const job = { rowEl: opts.rowEl || null, cancel };
    activeQuickJob = job;
    quickTyping = true;
    el.addEventListener("keydown", onUserAct, true);
    el.addEventListener("beforeinput", onUserAct, true);
    window.addEventListener("keydown", onEsc, true);
    if (opts.onStart) opts.onStart();

    el.focus({ preventScroll: true });
    if (el.value !== "") {
      setNativeValue(el, "");
      el.dispatchEvent(new InputEvent("input", { data: null, inputType: "deleteContentBackward", bubbles: true }));
    }

    const typeNext = () => {
      if (done) return;
      if (!el.isConnected || !usable(el) || el.value !== built) { cancel(); return; }

      const ch = chars[idx++];
      const isNL = ch === "\n";
      const key = isNL ? "Enter" : ch;
      const inputType = isNL ? "insertLineBreak" : "insertText";

      el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
      el.dispatchEvent(new InputEvent("beforeinput", { data: isNL ? null : ch, inputType, bubbles: true, cancelable: true }));
      built += ch;
      setNativeValue(el, built);
      try { el.setSelectionRange(built.length, built.length); } catch (err) {}
      el.dispatchEvent(new InputEvent("input", { data: isNL ? null : ch, inputType, bubbles: true }));
      el.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true }));

      if (idx >= chars.length) {
        done = true;
        cleanup();
        if (opts.onDone) opts.onDone();
        if (!el.disabled) {
          el.focus({ preventScroll: true });
          try { el.setSelectionRange(built.length, built.length); } catch (err) {}
        }
        return;
      }

      timer = setTimeout(typeNext, keystrokeDelay(chars[idx], ch, pace));
    };

    timer = setTimeout(typeNext, Math.round(triRand(70, 160)));
    return "started";
  };

  // ---------- Auto-capitalize first letter of replies ----------
  // Capitalizes the first letter typed or pasted into #rc-text / #dm-text, skipping URLs, IME composition, and deletions.
  const REPLY_IDS = new Set(["rc-text", "dm-text"]);
  function capFirst(str) {
    if (!str || /^\s*(https?:\/\/|www\.)/i.test(str)) return str;
    return str.replace(/^(\s*)(\p{Ll})/u, (_, ws, ch) => ws + ch.toUpperCase());
  }
  document.addEventListener("input", (e) => {
    if (!settings.autoCap || e.isComposing || quickTyping) return;
    if (e.inputType && e.inputType.startsWith("delete")) return;
    const t = e.target;
    if (!t || !REPLY_IDS.has(t.id) || typeof t.value !== "string") return;
    const next = capFirst(t.value);
    if (next === t.value) return;
    const s = t.selectionStart, end = t.selectionEnd;
    t.value = next;
    if (s != null && end != null) {
      try { t.setSelectionRange(s, end); } catch (err) {}
    }
  }, true);
})();
