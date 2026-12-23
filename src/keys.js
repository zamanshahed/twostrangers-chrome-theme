// Shared by content script and popup: defaults + turning a KeyboardEvent into a combo string like "Alt+N".
(function (root) {
  const DEFAULTS = {
    theme: "term-glitch", // Glitch Terminal (cyberpunk); "default" = the site's own look
    shortcutsEnabled: true,
    autoFocus: true,
    crt: true,
    font: "future",
    showPanel: true,
    panelOpen: true,
    bgFx: true,
    netPing: true,
    textScale: 100,
    pagerSize: "md",
    pagerW: 0, // custom width in px from dragging the pager resizer; 0 = use pagerSize preset
    showSwitcher: true,
    sideOpen: false, // the site's docked settings column (wide windows): hidden unless toggled from the chat header
    keys: { next: "Alt+N", focus: "Alt+I", focusAlt: "/", theme: "Alt+T" }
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
