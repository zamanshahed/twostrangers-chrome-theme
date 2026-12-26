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
  `;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);

  let host, root, btn, panel, state = { ...CRX_DEFAULTS };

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
    const hint = document.createElement("div");
    hint.className = "hint";
    hint.textContent = `${state.keys.theme || "Alt+T"} next theme · Shift = previous`;
    panel.appendChild(hint);
  }

  function sync(s) {
    state = { ...CRX_DEFAULTS, ...s, keys: { ...CRX_DEFAULTS.keys, ...(s.keys || {}) } };
    if (host) host.hidden = !state.showSwitcher;
    if (panel && !panel.hidden) render();
  }

  function start() {
    build();
    chrome.storage.sync.get(CRX_DEFAULTS, sync);
    chrome.storage.onChanged.addListener(() => chrome.storage.sync.get(CRX_DEFAULTS, sync));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
