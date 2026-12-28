// In-page theme switcher: a small floating button (bottom-left) that opens a theme list.
// Lives in a shadow root and is styled with a constructable stylesheet (the site's CSP blocks inline styles).
// It talks to the rest of the extension only through chrome.storage; content.js applies the theme.
(() => {
  // Per-theme swatch colors as real stylesheet rules (data-id selector), not inline style: the site's CSP
  // (style-src 'self') blocks element.style / style="" the same as a <style> tag, but a constructable
  // stylesheet (replaceSync/insertRule) is exempt, so the color has to live here instead of on the element.
  const SWATCH_CSS = Object.entries(CRX_THEMES)
    .map(([id, t]) => `.sw[data-id="${id}"]{background:${t.vars ? `linear-gradient(135deg,${t.vars.bg} 50%,${t.vars.green} 50%)` : "#eef5f1"}}`)
    .join("");
  const CSS = `
    :host{all:initial}
    :host([hidden]){display:none}
    *{box-sizing:border-box;font:13px ui-monospace,"Cascadia Mono",Consolas,monospace}
    .btn{position:fixed;z-index:2147483647;left:14px;bottom:14px;width:38px;height:38px;border-radius:50%;border:1px solid #5558;
      background:#0d1210;color:#33ff66;cursor:pointer;display:grid;place-items:center;font-weight:700;
      box-shadow:0 2px 10px #0008;padding:0}
    .btn{transition:transform .15s ease,box-shadow .2s ease}
    .btn:hover{box-shadow:0 0 14px #33ff6688}
    .btn:active{transform:scale(.92)}
    .btn:hover,.btn:focus-visible{outline:2px solid #33ff66;outline-offset:2px}
    .panel{position:fixed;z-index:2147483647;left:14px;bottom:60px;width:260px;max-height:70vh;overflow:auto;background:#0d1210;color:#e8f2ec;
      border:1px solid #444;border-radius:10px;padding:8px;box-shadow:0 8px 30px #000a}
    .panel[hidden]{display:none}
    .panel{animation:crxSw-in .16s cubic-bezier(.2,.9,.3,1) both}
    @keyframes crxSw-in{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}
    @media (prefers-reduced-motion:reduce){.panel{animation:none}.btn{transition:none}}
    h3{margin:8px 6px 4px;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#8fa69a;font-weight:600}
    .it{display:flex;align-items:center;gap:8px;width:100%;padding:6px;border:0;border-radius:6px;background:none;color:inherit;text-align:left;cursor:pointer}
    .it{transition:background .12s ease}
    .it:hover,.it:focus-visible{background:#ffffff14;outline:none}
    .it[aria-checked="true"]{background:#33ff6622}
    .it[aria-checked="true"]::after{content:"\\2713";margin-left:auto;color:#33ff66}
    .sw{width:14px;height:14px;border:1px solid #fff4;flex:none}
    ${SWATCH_CSS}
    @media (max-width:999px){
      /* narrow: edge tab at mid-height so it never covers the Next button, composer or header */
      .btn{left:0;bottom:auto;top:46%;width:30px;height:40px;border-left:0;border-radius:0 8px 8px 0;opacity:.9}
      .panel{left:8px;bottom:auto;top:74px;max-height:calc(100vh - 160px);max-height:calc(100dvh - 160px)}
    }
    hr{border:0;border-top:1px solid #333;margin:6px 0}
    .hint{margin:6px;color:#8fa69a;font-size:11px}
    .foot{margin:6px 6px 2px;padding-top:6px;border-top:1px solid #333;color:#8fa69a;font-size:11px;display:flex;align-items:center;justify-content:space-between;gap:6px}
    .foot a{color:#33ff66;text-decoration:none}
    .foot a:hover{text-decoration:underline}
    /* Graceful on-page credit footer (shown across all non-VS Code themes; VS Code embeds it in its Status Bar) */
    .page-foot{position:fixed;z-index:2147483645;right:14px;bottom:8px;display:inline-flex;align-items:center;gap:6px;
      padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--card,#0d1210) 84%,transparent);
      border:1px solid color-mix(in srgb,var(--line,#3c4a43) 75%,transparent);color:var(--muted,#8fa69a);
      font:11px/1.3 "Segoe UI",system-ui,sans-serif;opacity:.72;transition:opacity .18s ease,border-color .18s ease;
      backdrop-filter:blur(4px)}
    .page-foot:hover{opacity:1;border-color:color-mix(in srgb,var(--green,#33ff66) 55%,transparent)}
    .page-foot a{color:var(--ink,#e8f2ec);text-decoration:none;font-weight:600}
    .page-foot a:hover{color:var(--green,#33ff66);text-decoration:underline}
    .page-foot .pf-star{color:var(--green,#33ff66)}
    :host-context(html[data-crx-theme="vscode"]) .page-foot{display:none}
    @media (max-width:700px){.page-foot{display:none}}
    /* Graceful one-time GitHub star prompt (shown once after 5 min of active usage) */
    .star-toast{position:fixed;z-index:2147483647;right:18px;bottom:34px;width:300px;max-width:calc(100vw - 28px);
      background:#181c1a;color:#e8f2ec;border:1px solid #3c4a43;border-left:3px solid #33ff66;border-radius:6px;
      padding:12px 14px;box-shadow:0 10px 30px #000a;animation:crxSw-in .2s ease both;font:12.5px/1.45 "Segoe UI",system-ui,sans-serif}
    .star-toast[hidden]{display:none}
    .star-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;font-weight:700;font-size:13px}
    .star-x{border:0;background:none;color:#8fa69a;cursor:pointer;font-size:16px;line-height:1;padding:2px 4px;border-radius:3px}
    .star-x:hover{color:#fff;background:#ffffff18}
    .star-p{margin:0 0 10px;color:#b8c7bf;font-size:12px}
    .star-act{display:flex;align-items:center;gap:8px}
    .star-go{display:inline-flex;align-items:center;gap:5px;padding:5px 11px;border-radius:4px;background:#33ff66;color:#08160c;
      text-decoration:none;font-weight:700;font-size:12px}
    .star-go:hover{filter:brightness(1.08)}
    .star-later{border:1px solid #3c4a43;background:transparent;color:#b8c7bf;padding:5px 10px;border-radius:4px;cursor:pointer;font:inherit;font-size:12px}
    .star-later:hover{color:#fff;border-color:#6a7d73}
    :host-context(html[data-crx-theme="vscode"]) .foot a{color:#3794ff}
    :host-context(html[data-crx-theme="vscode"]) .star-toast{background:#252526;color:#cccccc;border-color:#454545;border-left-color:#007acc;border-radius:3px}
    :host-context(html[data-crx-theme="vscode"]) .star-p{color:#9a9a9a}
    :host-context(html[data-crx-theme="vscode"]) .star-go{background:#0e639c;color:#ffffff;border-radius:2px}
    :host-context(html[data-crx-theme="vscode"]) .star-later{border-color:#3c3c3c;color:#cccccc;border-radius:2px}
    :host-context(html[data-crx-theme="vscode"]) .btn{left:7px;bottom:126px;width:34px;height:34px;border-radius:4px;background:#252526;color:#3794ff;border-color:#3c3c3c;box-shadow:none}
    :host-context(html[data-crx-theme="vscode"]) .btn:hover{box-shadow:none;background:#37373d;color:#ffffff;outline:1px solid #007acc}
    :host-context(html[data-crx-theme="vscode"]) .panel{left:54px;bottom:30px;background:#252526;color:#cccccc;border-color:#3c3c3c;border-radius:4px}
    :host-context(html[data-crx-theme="vscode"]) .it[aria-checked="true"]{background:#094771}
    :host-context(html[data-crx-theme="vscode"]) .it[aria-checked="true"]::after{color:#3794ff}
  `;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);

  const REPO_URL = "https://github.com/zamanshahed/twostrangers-chrome-theme";
  const AUTHOR_URL = "https://github.com/zamanshahed";
  let host, root, btn, panel, starToast, updToast, updBody, updLink, updLaterBtn, updCloseBtn, state = { ...CRX_DEFAULTS };

  function build() {
    host = document.createElement("div");
    host.id = "crx-switcher";
    root = host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet];

    btn = document.createElement("button");
    btn.className = "btn";
    btn.textContent = ">_";
    btn.title = "Change theme";
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-label", "Change theme");
    panel = document.createElement("div");
    panel.className = "panel";
    panel.hidden = true;
    panel.setAttribute("role", "radiogroup");
    panel.setAttribute("aria-label", "Themes");
    root.append(btn, panel);

    // Graceful one-time GitHub star prompt (shown once after 5 minutes of active usage)
    starToast = document.createElement("aside");
    starToast.className = "star-toast";
    starToast.hidden = true;
    starToast.setAttribute("role", "status");
    const stHd = document.createElement("div"); stHd.className = "star-hd";
    const stTitle = document.createElement("span"); stTitle.textContent = "Enjoying Two Strangers Themes?";
    const stX = document.createElement("button"); stX.type = "button"; stX.className = "star-x";
    stX.textContent = "\u00D7"; stX.title = stX.ariaLabel = "Dismiss";
    stHd.append(stTitle, stX);
    const stP = document.createElement("p"); stP.className = "star-p";
    stP.textContent = "If this extension made your experience nicer, a quick star on GitHub really helps this free open-source project grow. Thank you!";
    const stAct = document.createElement("div"); stAct.className = "star-act";
    const stGo = document.createElement("a"); stGo.className = "star-go";
    stGo.href = REPO_URL; stGo.target = "_blank"; stGo.rel = "noopener noreferrer";
    stGo.textContent = "\u2605 Star on GitHub";
    const stLater = document.createElement("button"); stLater.type = "button"; stLater.className = "star-later";
    stLater.textContent = "Maybe later";
    const dismissStar = () => { starToast.hidden = true; };
    stX.addEventListener("click", dismissStar);
    stLater.addEventListener("click", dismissStar);
    stGo.addEventListener("click", dismissStar);
    stAct.append(stGo, stLater);
    starToast.append(stHd, stP, stAct);
    root.appendChild(starToast);

    // Graceful update-available toast (shown once per new GitHub version when remote > current)
    updToast = document.createElement("aside");
    updToast.className = "star-toast";
    updToast.hidden = true;
    updToast.setAttribute("role", "status");
    const uHd = document.createElement("div"); uHd.className = "star-hd";
    const uTitle = document.createElement("span"); uTitle.textContent = "Update available";
    updCloseBtn = document.createElement("button"); updCloseBtn.type = "button"; updCloseBtn.className = "star-x";
    updCloseBtn.textContent = "\u00D7"; updCloseBtn.title = updCloseBtn.ariaLabel = "Dismiss";
    uHd.append(uTitle, updCloseBtn);
    updBody = document.createElement("p"); updBody.className = "star-p";
    const uAct = document.createElement("div"); uAct.className = "star-act";
    updLink = document.createElement("a"); updLink.className = "star-go";
    updLink.href = REPO_URL + "#updating"; updLink.target = "_blank"; updLink.rel = "noopener noreferrer";
    updLink.textContent = "Get update";
    updLaterBtn = document.createElement("button"); updLaterBtn.type = "button"; updLaterBtn.className = "star-later";
    updLaterBtn.textContent = "Later";
    uAct.append(updLink, updLaterBtn);
    updToast.append(uHd, updBody, uAct);
    root.appendChild(updToast);

    // Graceful on-page footer pill (visible across all non-VS Code themes; VS Code shows it in its Status Bar)
    const pageFoot = document.createElement("footer");
    pageFoot.className = "page-foot";
    pageFoot.setAttribute("aria-label", "Extension credit");
    const pfAuthor = document.createElement("a");
    pfAuthor.href = AUTHOR_URL; pfAuthor.target = "_blank"; pfAuthor.rel = "noopener noreferrer";
    pfAuthor.textContent = "zamanshahed";
    const pfStar = document.createElement("a");
    pfStar.className = "pf-star";
    pfStar.href = REPO_URL; pfStar.target = "_blank"; pfStar.rel = "noopener noreferrer";
    pfStar.textContent = "\u2605 Star on GitHub";
    pageFoot.append(document.createTextNode("Theme by "), pfAuthor, document.createTextNode(" \u00B7 "), pfStar);
    root.appendChild(pageFoot);

    btn.addEventListener("click", () => { panel.hidden = !panel.hidden; if (!panel.hidden) { render(); (panel.querySelector('[aria-checked="true"]') || panel.firstElementChild).focus?.(); } });
    document.addEventListener("click", (e) => { if (!e.composedPath().includes(host)) panel.hidden = true; }, true);
    // on window, so it runs before the site's own Esc handler on document (Esc there means "Next stranger")
    window.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { panel.hidden = true; btn.focus(); e.preventDefault(); e.stopPropagation(); } }, true);
    // Positioning and z-index (above the CRT overlays) live in the shadow stylesheet: the site's CSP blocks inline styles.
    document.documentElement.appendChild(host); // not <body>: pager themes make body a containing block for fixed children
  }

  function render() {
    panel.textContent = "";
    const groups = {};
    for (const [id, t] of Object.entries(CRX_THEMES)) (groups[t.group] ||= []).push([id, t]);
    for (const [g, items] of Object.entries(groups)) {
      const h = document.createElement("h3"); h.textContent = g; panel.appendChild(h);
      for (const [id, t] of items) {
        const b = document.createElement("button");
        b.className = "it"; b.setAttribute("role", "radio");
        b.setAttribute("aria-checked", String(id === state.theme));
        const sw = document.createElement("span"); sw.className = "sw"; sw.dataset.id = id;
        b.append(sw, document.createTextNode(t.label));
        b.addEventListener("click", () => chrome.storage.sync.set({ theme: id }));
        panel.appendChild(b);
      }
    }
    panel.appendChild(document.createElement("hr"));
    const c = document.createElement("button");
    c.className = "it"; c.setAttribute("role", "switch"); c.setAttribute("aria-checked", String(!!state.crt));
    c.textContent = "CRT screen effect";
    c.addEventListener("click", () => chrome.storage.sync.set({ crt: !state.crt }));
    panel.appendChild(c);
    const bg = document.createElement("button");
    bg.className = "it"; bg.setAttribute("role", "switch"); bg.setAttribute("aria-checked", String(!!state.bgFx));
    bg.textContent = "Cyberpunk background";
    bg.addEventListener("click", () => chrome.storage.sync.set({ bgFx: !state.bgFx }));
    panel.appendChild(bg);
    const pn = document.createElement("button");
    pn.className = "it"; pn.setAttribute("role", "switch"); pn.setAttribute("aria-checked", String(!!state.showPanel));
    pn.textContent = "Connection boxes";
    pn.addEventListener("click", () => chrome.storage.sync.set({ showPanel: !state.showPanel }));
    panel.appendChild(pn);
    const qr = document.createElement("button");
    qr.className = "it"; qr.setAttribute("role", "switch"); qr.setAttribute("aria-checked", String(!!state.showQuick));
    qr.textContent = "Quick replies box";
    qr.addEventListener("click", () => chrome.storage.sync.set({ showQuick: !state.showQuick }));
    panel.appendChild(qr);
    const ac = document.createElement("button");
    ac.className = "it"; ac.setAttribute("role", "switch"); ac.setAttribute("aria-checked", String(!!state.autoCap));
    ac.textContent = "Auto-capitalize replies";
    ac.addEventListener("click", () => chrome.storage.sync.set({ autoCap: !state.autoCap }));
    panel.appendChild(ac);
    const ti = document.createElement("button");
    ti.className = "it"; ti.setAttribute("role", "switch"); ti.setAttribute("aria-checked", String(state.typeIncoming !== false));
    ti.textContent = "Incoming typing animation";
    ti.addEventListener("click", () => chrome.storage.sync.set({ typeIncoming: state.typeIncoming === false }));
    panel.appendChild(ti);
    const np = document.createElement("button");
    np.className = "it"; np.setAttribute("role", "switch"); np.setAttribute("aria-checked", String(!!state.netPing));
    np.textContent = "Network ping graph";
    np.addEventListener("click", () => chrome.storage.sync.set({ netPing: !state.netPing }));
    panel.appendChild(np);
    const FONTS = { future: "Futuristic", pixel: "Pixel (LCD)", mono: "System mono", serif: "Serif", rounded: "Rounded", site: "Site font" };
    const f = document.createElement("button");
    f.className = "it"; f.textContent = `Font: ${FONTS[state.font] || FONTS.future} (click to change)`;
    f.addEventListener("click", () => { const o = Object.keys(FONTS); chrome.storage.sync.set({ font: o[(o.indexOf(state.font) + 1) % o.length] }); });
    panel.appendChild(f);
    const SCALES = { 90: "Small", 100: "Normal", 110: "Large", 125: "Larger", 150: "Largest" };
    const sc = document.createElement("button");
    sc.className = "it"; sc.textContent = `Text size: ${SCALES[state.textScale] || SCALES[100]} (click to change)`;
    sc.addEventListener("click", () => { const o = Object.keys(SCALES).map(Number); chrome.storage.sync.set({ textScale: o[(o.indexOf(state.textScale) + 1) % o.length] }); });
    panel.appendChild(sc);
    if (CRX_THEMES[state.theme] && CRX_THEMES[state.theme].pager) {
      const PSIZES = { xs: "Compact", sm: "Small", md: "Normal", lg: "Large", xl: "Huge" };
      const ps = document.createElement("button");
      ps.className = "it"; ps.textContent = state.pagerW ? `Pager size: Custom (${state.pagerW}px, drag the handle) · click for presets` : `Pager size: ${PSIZES[state.pagerSize] || PSIZES.md} (click to change)`;
      ps.addEventListener("click", () => { const o = Object.keys(PSIZES); chrome.storage.sync.set({ pagerSize: o[(o.indexOf(state.pagerSize) + 1) % o.length], pagerW: 0 }); });
      panel.appendChild(ps);
      const openWin = document.createElement("button");
      openWin.className = "it"; openWin.textContent = "Open as separate window";
      openWin.title = "Opens this pager in its own small Chrome window (no tabs), reusing one if already open";
      openWin.addEventListener("click", () => {
        const w = Math.round(document.body.getBoundingClientRect().width) + 60;
        const h = Math.max(700, Math.min(window.innerHeight, 1000));
        chrome.runtime.sendMessage({ type: "crxOpenPagerWindow", width: w, height: h });
        panel.hidden = true;
      });
      panel.appendChild(openWin);
    }
    if (CRX_THEMES[state.theme] && CRX_THEMES[state.theme].vscode) {
      const TPLS = { react: "React.js component", html: "HTML file" };
      const vt = document.createElement("button");
      vt.className = "it";
      vt.textContent = `VS Code (Beta) layout: ${TPLS[state.vscodeTemplate] || TPLS.react} (click to switch)`;
      vt.addEventListener("click", () => chrome.storage.sync.set({ vscodeTemplate: (state.vscodeTemplate || "react") === "react" ? "html" : "react" }));
      panel.appendChild(vt);
      const vs = document.createElement("button");
      vs.className = "it"; vs.setAttribute("role", "switch"); vs.setAttribute("aria-checked", String(state.vscodeSidebar !== false));
      vs.textContent = "VS Code (Beta) Explorer sidebar";
      vs.addEventListener("click", () => chrome.storage.sync.set({ vscodeSidebar: state.vscodeSidebar === false }));
      panel.appendChild(vs);
    }
    const hint = document.createElement("div");
    hint.className = "hint";
    hint.textContent = `${state.keys.theme || "Alt+T"} next theme · Shift = previous`;
    panel.appendChild(hint);
    const foot = document.createElement("div");
    foot.className = "foot";
    const bySpan = document.createElement("span");
    bySpan.append(document.createTextNode("By "));
    const authorA = document.createElement("a");
    authorA.href = AUTHOR_URL; authorA.target = "_blank"; authorA.rel = "noopener noreferrer";
    authorA.textContent = "zamanshahed";
    bySpan.appendChild(authorA);
    const repoA = document.createElement("a");
    repoA.href = REPO_URL; repoA.target = "_blank"; repoA.rel = "noopener noreferrer";
    repoA.textContent = "\u2605 GitHub";
    foot.append(bySpan, repoA);
    panel.appendChild(foot);
  }

  // Track active foreground usage in chrome.storage.local; show the star prompt once at 5 minutes (300s).
  function startStarTimer() {
    const GOAL = 300, STEP = 10;
    chrome.storage.local.get({ crxStarPrompt: { secs: 0, shown: false } }, (r) => {
      const st = r.crxStarPrompt || { secs: 0, shown: false };
      if (st.shown) return;
      const timer = setInterval(() => {
        if (document.hidden) return;
        chrome.storage.local.get({ crxStarPrompt: { secs: 0, shown: false } }, (cur) => {
          const d = cur.crxStarPrompt || { secs: 0, shown: false };
          if (d.shown) { clearInterval(timer); return; }
          d.secs = (d.secs || 0) + STEP;
          if (d.secs >= GOAL) {
            d.shown = true;
            clearInterval(timer);
            chrome.storage.local.set({ crxStarPrompt: d });
            if (starToast) starToast.hidden = false;
          } else {
            chrome.storage.local.set({ crxStarPrompt: d });
          }
        });
      }, STEP * 1000);
    });
  }

  function sync(s) {
    state = { ...CRX_DEFAULTS, ...s, keys: { ...CRX_DEFAULTS.keys, ...(s.keys || {}) } };
    if (host) host.hidden = !state.showSwitcher;
    if (panel && !panel.hidden) render();
  }

  function checkUpdateToast() {
    if (!chrome.runtime || !chrome.runtime.sendMessage) return;
    chrome.runtime.sendMessage({ type: "crxCheckUpdate" }, (info) => {
      if (chrome.runtime.lastError || !info || !info.available || info.dismissed === info.latest) return;
      if (!updToast || !updBody) return;
      updBody.textContent = `Version ${info.latest} is now available on GitHub (you're on v${info.current}). Update to get the latest themes and fixes.`;
      if (info.url) updLink.href = info.url;
      const dismiss = () => {
        updToast.hidden = true;
        chrome.storage.local.set({ crxUpdate: { ...info, dismissed: info.latest } });
      };
      updCloseBtn.onclick = dismiss;
      updLaterBtn.onclick = dismiss;
      updLink.onclick = dismiss;
      updToast.hidden = false;
    });
  }

  function start() {
    build();
    startStarTimer();
    checkUpdateToast();
    chrome.storage.sync.get(CRX_DEFAULTS, sync);
    chrome.storage.onChanged.addListener(() => chrome.storage.sync.get(CRX_DEFAULTS, sync));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
