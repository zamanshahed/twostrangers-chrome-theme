// Drag handle to resize the pager LCD screen's width by hand, instead of only stepping through presets.
// Shown only while a pager theme is active. Drags live via an !important override stylesheet (wins over
// themes.js's own --pg-w rule regardless of adoptedStyleSheets order); the final width is saved as
// settings.pagerW on release, which content.js/themes.js then treat as beating the pagerSize preset.
(() => {
  const CSS = `
    :host{all:initial}
    :host([hidden]){display:none}
    .h{appearance:none;-webkit-appearance:none;position:fixed;z-index:2147483646;top:50%;width:16px;height:60px;margin-top:-30px;cursor:ew-resize;
      background:linear-gradient(90deg,#3b3e46,#60656f 50%,#3b3e46);border-radius:8px;border:1px solid #16181b;
      box-shadow:0 2px 8px #0008;display:grid;place-items:center;touch-action:none;padding:0;box-sizing:border-box}
    .h::after{content:"";width:4px;height:26px;background:repeating-linear-gradient(0deg,#9aa0ab 0 2px,rgba(0,0,0,0) 2px 5px);pointer-events:none}
    .h:hover,.h.drag{background:linear-gradient(90deg,#4a4e58,#747a86 50%,#4a4e58)}
    .h:focus-visible{outline:2px solid #8fe3ff;outline-offset:2px}
    @media (max-width:999px){.h{display:none}}
    @media (prefers-reduced-motion:reduce){.h{transition:none}}
  `;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);
  // Lives on the main document (not the shadow root): it has to reach html[data-crx-theme], outside this shadow tree.
  const live = new CSSStyleSheet();

  let host, root, handle, settings = { ...CRX_DEFAULTS };
  let dragging = false, startX = 0, startW = 0, liveW = 0;

  function clamp(w) { return Math.round(Math.min(window.innerWidth - 28, Math.max(280, w))); }

  function place() {
    const r = document.body.getBoundingClientRect();
    handle.style.left = Math.round(r.right - 8) + "px";
  }

  function build() {
    host = document.createElement("div");
    host.id = "crx-resizer";
    root = host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet];
    if (!document.adoptedStyleSheets.includes(live)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, live];
    handle = document.createElement("button");
    handle.className = "h";
    handle.type = "button";
    handle.title = "Drag to resize the pager screen";
    handle.setAttribute("aria-label", "Resize pager screen width");
    root.appendChild(handle);
    document.documentElement.appendChild(host);

    handle.addEventListener("pointerdown", (e) => {
      dragging = true;
      handle.classList.add("drag");
      startX = e.clientX;
      startW = document.body.getBoundingClientRect().width;
      handle.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    handle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      liveW = clamp(startW + (e.clientX - startX));
      live.replaceSync(`html[data-crx-theme]{--pg-w:${liveW}px !important;}`);
      place();
    });
    const release = (e) => {
      if (!dragging) return;
      dragging = false;
      handle.classList.remove("drag");
      live.replaceSync("");
      try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
      chrome.storage.sync.set({ pagerW: liveW });
    };
    handle.addEventListener("pointerup", release);
    handle.addEventListener("pointercancel", release);
    // keyboard: arrow keys nudge the width by 10px a step, same as dragging
    handle.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const cur = settings.pagerW || PAGER_WIDTH();
      const w = clamp(cur + (e.key === "ArrowRight" ? 10 : -10));
      chrome.storage.sync.set({ pagerW: w });
    });
    new ResizeObserver(place).observe(document.body);
    window.addEventListener("resize", place);
  }

  function PAGER_WIDTH() {
    const t = CRX_THEMES[settings.theme];
    return t && t.pager ? parseInt(getComputedStyle(document.documentElement).getPropertyValue("--pg-w")) || 460 : 460;
  }

  function sync(s) {
    settings = { ...CRX_DEFAULTS, ...s };
    const t = CRX_THEMES[settings.theme];
    host.hidden = !(t && t.pager);
    if (!host.hidden) requestAnimationFrame(place);
  }

  function start() {
    build();
    chrome.storage.sync.get(CRX_DEFAULTS, sync);
    chrome.storage.onChanged.addListener(() => chrome.storage.sync.get(CRX_DEFAULTS, sync));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
