// Ambient cyberpunk background: a faint drifting grid + glowing orbs, behind all page content.
// Only on the dark retro themes flagged `cyberBg` (not pager: the device bezel already frames those).
// Pure CSS animation (transform + opacity only, nothing that forces a repaint) inside a fixed, z-index:-1
// shadow host, so it never intercepts clicks and never sits above the chat. Toggle: popup / switcher panel.
(() => {
  const CSS = `
    :host{all:initial}
    .wrap{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;contain:strict;opacity:0;
      transition:opacity .5s ease}
    .wrap.on{opacity:1}
    .wrap[hidden]{display:none}
    .grid{position:absolute;inset:-64px -64px 0 -64px;will-change:transform;
      background-image:
        repeating-linear-gradient(0deg, color-mix(in srgb, var(--green,#3f3) 55%, transparent) 0 1px, transparent 1px 64px),
        repeating-linear-gradient(90deg, color-mix(in srgb, var(--green,#3f3) 55%, transparent) 0 1px, transparent 1px 64px);
      opacity:.16;animation:crxbg-grid 14s linear infinite;
      -webkit-mask-image:radial-gradient(ellipse 75% 65% at 50% 40%, #000 0%, transparent 72%);
      mask-image:radial-gradient(ellipse 75% 65% at 50% 40%, #000 0%, transparent 72%)}
    @keyframes crxbg-grid{from{transform:translate(0,0)}to{transform:translate(64px,64px)}}
    .orb{position:absolute;width:48vmax;height:48vmax;border-radius:50%;will-change:transform,opacity;
      mix-blend-mode:screen;filter:blur(2px)}
    .orb.a{left:-14vmax;top:-10vmax;background:radial-gradient(circle,var(--green,#3f3) 0%,transparent 68%);
      opacity:.16;animation:crxbg-a 22s ease-in-out infinite}
    .orb.b{right:-16vmax;bottom:-14vmax;background:radial-gradient(circle,var(--green-2,#6f6) 0%,transparent 68%);
      opacity:.13;animation:crxbg-b 27s ease-in-out infinite}
    .orb.c{left:38%;top:55%;width:36vmax;height:36vmax;background:radial-gradient(circle,var(--red,#f0f) 0%,transparent 70%);
      opacity:.09;animation:crxbg-c 19s ease-in-out infinite}
    @keyframes crxbg-a{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(6vmax,4vmax) scale(1.08)}}
    @keyframes crxbg-b{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-5vmax,-6vmax) scale(1.1)}}
    @keyframes crxbg-c{0%,100%{transform:translate(-4vmax,0) scale(1)}50%{transform:translate(4vmax,-3vmax) scale(1.12)}}
    .sweep{position:absolute;inset:-20% -40%;will-change:transform;opacity:.05;
      background:linear-gradient(100deg,transparent 42%,var(--green-2,#6f6) 50%,transparent 58%);
      animation:crxbg-sweep 9s ease-in-out infinite}
    @keyframes crxbg-sweep{0%,20%{transform:translateX(-35%)}80%,100%{transform:translateX(35%)}}
    @media (prefers-reduced-motion:reduce){.wrap{transition:none}.grid,.orb,.sweep{animation:none !important}}
  `;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);

  let host, wrap, settings = { ...CRX_DEFAULTS };

  function build() {
    host = document.createElement("div");
    host.id = "crx-bgfx";
    const root = host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet];
    wrap = document.createElement("div");
    wrap.className = "wrap";
    wrap.hidden = true;
    const grid = document.createElement("div"); grid.className = "grid";
    const a = document.createElement("div"); a.className = "orb a";
    const b = document.createElement("div"); b.className = "orb b";
    const c = document.createElement("div"); c.className = "orb c";
    const sweep = document.createElement("div"); sweep.className = "sweep";
    wrap.append(grid, a, b, c, sweep);
    root.append(wrap);
    document.documentElement.prepend(host); // first child of <html>: paints behind <body> at the root stacking context
  }

  function render() {
    const id = document.documentElement.getAttribute("data-crx-theme");
    const t = id && CRX_THEMES[id];
    const show = !!(settings.bgFx && t && t.cyberBg);
    wrap.hidden = !show;
    if (show) requestAnimationFrame(() => wrap.classList.add("on"));
    else wrap.classList.remove("on");
  }

  function load(s) { settings = { ...CRX_DEFAULTS, ...s }; if (wrap) render(); }

  function start() {
    build();
    // theme attribute changes outside storage events too (content.js sets it synchronously on load)
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["data-crx-theme"] });
    chrome.storage.sync.get(CRX_DEFAULTS, load);
    chrome.storage.onChanged.addListener(() => chrome.storage.sync.get(CRX_DEFAULTS, load));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
