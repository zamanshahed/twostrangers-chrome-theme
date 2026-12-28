// Shared by content script and popup: defaults + turning a KeyboardEvent into a combo string like "Alt+N".
(function (root) {
  const DEFAULTS = {
    theme: "term-glitch", // Glitch Terminal (cyberpunk); "default" = the site's own look
    shortcutsEnabled: true,
    autoFocus: true,
    autoCap: true,
    typeIncoming: true,
    crt: true,
    font: "future",
    showPanel: true,
    showQuick: true,
    panelOpen: true,
    quickOpen: true,
    bgFx: true,
    netPing: true,
    textScale: 100,
    pagerSize: "md",
    pagerW: 0, // custom width in px from dragging the pager resizer; 0 = use pagerSize preset
    vscodeTemplate: "react", // "react" (React.js component) | "html" (HTML file)
    vscodeSidebar: true,
    vscodeTimeline: true,
    showSwitcher: true,
    quickReplies: [],
    keys: { next: "Alt+N", focus: "Alt+I", focusAlt: "/", theme: "Alt+T", report: "Alt+R" }
  };
  const MODS = ["Control", "Alt", "Shift", "Meta"];
  function combo(e) {
    if (MODS.includes(e.key)) return "";
    const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    return [e.altKey && "Alt", e.shiftKey && key.length > 1 && "Shift", key].filter(Boolean).join("+");
  }
  root.CRX_DEFAULTS = DEFAULTS;
  root.crxCombo = combo;
})(typeof self !== "undefined" ? self : window);
