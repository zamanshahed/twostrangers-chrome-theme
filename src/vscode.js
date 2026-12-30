// VS Code IDE Chrome & Multi-File View: renders an authentic Visual Studio Code Dark+ shell
// (title bar, activity bar, explorer sidebar, multi-file tab bar, breadcrumbs, decoy syntax-highlighted code tabs,
// and live status bar) around the real page when html[data-crx-theme="vscode"] is active.
// 100% CSP-compliant: shadow DOM + constructable CSSStyleSheet, zero inline styles.
(() => {
  const CSS = `
    :host{all:initial}
    :host([hidden]){display:none}
    *{box-sizing:border-box;font-family:"Segoe UI",system-ui,-apple-system,sans-serif}
    .shell{position:fixed;inset:0;z-index:2147483635;pointer-events:none;color:#cccccc;font-size:13px;user-select:none}
    .shell[hidden]{display:none}
    .shell button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
    .shell button:focus-visible{outline:1px solid #007fd4;outline-offset:-1px}

    /* ---- Title Bar (35px) ---- */
    .titlebar{position:fixed;top:0;left:0;right:0;height:35px;background:#323233;border-bottom:1px solid #252526;
      display:flex;align-items:center;justify-content:space-between;padding:0 0 0 10px;pointer-events:auto;font-size:12px;color:#cccccc}
    .tb-left{display:flex;align-items:center;gap:2px;min-width:0}
    .tb-logo{width:18px;height:18px;margin-right:8px;flex:none;display:grid;place-items:center}
    .tb-logo svg{width:16px;height:16px;display:block}
    .tb-menu{padding:4px 7px;border-radius:4px;color:#cccccc;white-space:nowrap}
    .tb-menu:hover{background:#ffffff14}
    .tb-center{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:7px;
      background:#3c3c3c;border:1px solid #4d4d4d;border-radius:6px;height:22px;padding:0 12px;min-width:260px;max-width:46vw;
      justify-content:center;color:#cccccc;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .tb-center svg{width:13px;height:13px;opacity:.75;flex:none}
    .tb-dot{width:7px;height:7px;border-radius:50%;background:#858585;flex:none}
    .tb-dot[hidden]{display:none}
    .tb-dot.on{background:#4ec9b0;box-shadow:0 0 0 2px rgba(78,201,176,.22)}
    .tb-dot.wait{background:#cca700}
    .tb-meta{color:#9a9a9a;font-size:11.5px;overflow:hidden;text-overflow:ellipsis}
    .tb-meta[hidden]{display:none}
    .tb-right{display:flex;align-items:center;height:100%}
    .tb-act{width:28px;height:24px;margin-right:2px;border-radius:4px;display:grid;place-items:center;color:#cccccc}
    .tb-act[hidden]{display:none}
    .tb-act:hover{background:#ffffff18;color:#ffffff}
    .tb-act.danger:hover{background:rgba(244,135,113,.16);color:#f48771}
    .tb-act svg{width:14px;height:14px}
    .tb-win{width:46px;height:35px;display:grid;place-items:center;color:#cccccc}
    .tb-win:hover{background:#ffffff16}
    .tb-win.close:hover{background:#e81123;color:#fff}
    .tb-win svg{width:11px;height:11px}

    /* ---- Activity Bar (48px) ---- */
    .actbar{position:fixed;top:35px;left:0;bottom:22px;width:48px;background:#333333;border-right:1px solid #252526;
      display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:4px 0;pointer-events:auto}
    .act-top,.act-bot{display:flex;flex-direction:column;align-items:center;width:100%}
    .act-btn{position:relative;width:48px;height:48px;display:grid;place-items:center;color:#858585;border-left:2px solid transparent}
    .act-btn[hidden]{display:none}
    .act-btn:hover{color:#ffffff}
    .act-btn.active{color:#ffffff;border-left-color:#ffffff}
    .act-btn svg{width:22px;height:22px}
    .act-badge{position:absolute;right:7px;bottom:8px;min-width:16px;height:16px;padding:0 4px;border-radius:10px;
      background:#007acc;color:#fff;font-size:10px;font-weight:600;line-height:16px;text-align:center}
    .act-badge[hidden]{display:none}

    /* ---- Sidebar Explorer (220px) ---- */
    .sidebar{position:fixed;top:35px;left:48px;bottom:22px;width:220px;background:#252526;border-right:1px solid #1e1e1e;
      display:flex;flex-direction:column;pointer-events:auto;overflow:hidden}
    .shell.noside .sidebar,.shell.dm-mode .sidebar{display:none}
    .sb-head{height:35px;padding:0 12px 0 18px;display:flex;align-items:center;justify-content:space-between;
      font-size:11px;letter-spacing:.05em;color:#bbbbbb;flex:none}
    .sb-sec-hd{height:22px;padding:0 8px;display:flex;align-items:center;gap:4px;font-size:11px;font-weight:700;
      letter-spacing:.03em;color:#cccccc;background:#252526;border-top:1px solid #2e2e2f;flex:none;text-align:left;width:100%}
    .sb-sec-hd:hover{background:#2a2d2e}
    .sb-tree{flex:1 1 auto;overflow-y:auto;padding:2px 0;scrollbar-width:thin;scrollbar-color:#424242 transparent}
    .sb-item{display:flex;align-items:center;gap:6px;width:100%;height:22px;padding:0 10px 0 16px;font-size:13px;color:#cccccc;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .sb-item.d1{padding-left:26px}
    .sb-item.d2{padding-left:38px}
    .sb-item:hover{background:#2a2d2e}
    .sb-item.active{background:#37373d;color:#ffffff}
    .sb-item.folder{color:#cccccc;cursor:default}
    .sb-foot{flex:none;border-top:1px solid #2e2e2f;display:flex;flex-direction:column;max-height:68%;min-height:0}
    .sb-foot .sb-sec-hd{border-top:0;border-bottom:1px solid #2e2e2f}
    /* ---- Timeline live chat stats (VS Code theme only) ---- */
    .tl-body{flex:none;padding:6px 10px 8px;background:#252526;border-bottom:1px solid #2e2e2f;font-size:11.5px}
    .tl-body[hidden]{display:none}
    .tl-dl{margin:0;display:grid;grid-template-columns:1fr auto;gap:3px 8px;align-items:center}
    .tl-dl dt{color:#9a9a9a;display:flex;align-items:center;gap:6px;white-space:nowrap}
    .tl-dl dt::before{content:"";width:5px;height:5px;border-radius:50%;background:#3794ff;opacity:.75;flex:none}
    .tl-dl dd{margin:0;color:#cccccc;font-family:Consolas,"Cascadia Code",monospace;font-variant-numeric:tabular-nums;text-align:right}
    /* ---- Outline docked Quick Replies (VS Code theme only) ---- */
    .ol-body{display:flex;flex-direction:column;min-height:0;flex:1 1 auto;padding:4px 6px 6px;background:#252526;border-bottom:1px solid #2e2e2f;overflow:hidden}
    .ol-body[hidden]{display:none}
    .ol-list{display:flex;flex-direction:column;gap:1px;flex:1 1 auto;min-height:0;overflow-y:auto;margin-bottom:5px;scrollbar-width:thin;scrollbar-color:#424242 transparent}
    .ol-list:empty{display:none}
    .ol-empty{color:#858585;font-size:11.5px;padding:3px 4px 6px;line-height:1.35}
    .ol-empty[hidden]{display:none}
    .ol-row{display:flex;align-items:center;gap:4px;padding:2px 3px;border-radius:2px;border:1px solid transparent}
    .ol-row:hover{background:#2a2d2e}
    .ol-row.dragging{opacity:.42;border-style:dashed;border-color:#007acc}
    .ol-row.drop-before{box-shadow:inset 0 2px 0 0 #007acc}
    .ol-row.drop-after{box-shadow:inset 0 -2px 0 0 #007acc}
    .ol-row.typing{border-color:#007acc;border-style:dashed;background:#09477166}
    .ol-row.sent{background:#094771}
    .ol-row.err{border-color:#f48771}
    .ol-sym{flex:none;width:15px;text-align:center;color:#75beff;font-family:Consolas,"Cascadia Code",monospace;font-size:11px;cursor:grab;user-select:none}
    .ol-row.dragging .ol-sym{cursor:grabbing}
    .ol-send{flex:1;min-width:0;text-align:left;font-size:12px;line-height:1.35;color:#cccccc;padding:1px 2px;overflow:hidden;
      display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
    .ol-send:hover,.ol-send:focus-visible{color:#ffffff;outline:none}
    .ol-del{flex:none;width:18px;height:18px;display:grid;place-items:center;color:#858585;font-size:13px;line-height:1;border-radius:2px;opacity:0}
    .ol-row:hover .ol-del,.ol-del:focus-visible{opacity:1}
    .ol-del:hover,.ol-del:focus-visible{color:#f48771;background:#ffffff12;outline:none}
    .ol-form{display:flex;gap:4px;flex:none}
    .ol-in{flex:1;min-width:0;height:24px;padding:2px 6px;background:#3c3c3c;color:#cccccc;border:1px solid #3c3c3c;border-radius:2px;
      font:12px/1.3 "Segoe UI",system-ui,sans-serif;user-select:text}
    .ol-in::placeholder{color:#858585}
    .ol-in:focus{outline:none;border-color:#007acc}
    .ol-add{flex:none;width:24px;height:24px;display:grid;place-items:center;background:#0e639c;color:#ffffff;border-radius:2px;font-size:15px;font-weight:600;line-height:1}
    .ol-add:hover,.ol-add:focus-visible{background:#1177bb;outline:none}
    .ol-msg{margin-top:4px;font-size:11px;color:#858585;flex:none}
    .ol-msg.warn{color:#f48771}
    .ol-msg[hidden]{display:none}

    /* ---- File Icons ---- */
    .ico{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;flex:none;font-size:10px;font-weight:700;font-family:Consolas,"Cascadia Code",monospace}
    .ico.jsx{color:#61dafb}
    .ico.html{color:#e34c26}
    .ico.css{color:#519aba}
    .ico.js{color:#f1e05a}
    .ico.json{color:#cbcb41}
    .ico.md{color:#519aba}
    .ico.dir{color:#c09553;font-size:11px}

    /* ---- Editor Header: Tabs (35px) + Breadcrumbs (22px) ---- */
    .ed-head{position:fixed;top:35px;left:268px;right:0;height:57px;background:#252526;pointer-events:auto;display:flex;flex-direction:column}
    .shell.noside .ed-head{left:48px}
    :host-context(html[data-crx-vsc-rside="1"]) .ed-head,:host-context(html[data-crx-vsc-rside="1"]) .decoy{right:248px}
    @media (max-width:760px){:host-context(html[data-crx-vsc-rside="1"]) .ed-head,:host-context(html[data-crx-vsc-rside="1"]) .decoy{right:0}}
    .tabs-row{height:35px;display:flex;align-items:stretch;background:#252526;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
    .tabs-row::-webkit-scrollbar{display:none}
    .tab{position:relative;display:flex;align-items:center;gap:6px;padding:0 12px;height:35px;background:#2d2d2d;color:#969696;
      border-right:1px solid #252526;border-top:1px solid transparent;white-space:nowrap;font-size:13px;flex:none}
    .tab:hover{background:#2a2d2e;color:#cccccc}
    .tab.active{background:#1e1e1e;color:#ffffff;border-top:1px solid #007acc}
    .tab-dot{width:7px;height:7px;border-radius:50%;background:#3794ff;flex:none}
    .tab-dot[hidden]{display:none}
    .tab-x{font-size:14px;line-height:1;opacity:.55;margin-left:4px;padding:1px 3px;border-radius:3px}
    .tab:hover .tab-x,.tab.active .tab-x{opacity:.85}
    .tab-x:hover{background:#ffffff1a;opacity:1}
    .tabs-spacer{flex:1 1 auto;min-width:12px}
    .tpl-switch{display:flex;align-items:center;gap:4px;padding:0 10px;background:#252526;flex:none;border-left:1px solid #1e1e1e}
    .tpl-btn{padding:3px 8px;border-radius:3px;font-size:11px;font-family:Consolas,"Cascadia Code",monospace;color:#9a9a9a;border:1px solid transparent}
    .tpl-btn:hover{color:#ffffff;background:#ffffff10}
    .tpl-btn.active{color:#ffffff;background:#007acc;border-color:#1f8ad2}

    .crumbs{height:22px;background:#1e1e1e;border-bottom:1px solid #2b2b2b;padding:0 10px 0 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;
      font-size:12px;color:#9a9a9a;overflow:hidden;white-space:nowrap}
    .crumbs-path{display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden}
    .crumbs .sep{opacity:.5}
    .crumbs .sym{color:#dcdcaa;font-family:Consolas,"Cascadia Code",monospace;font-size:11.5px}
    .crumbs-back{display:inline-flex;align-items:center;gap:5px;height:18px;padding:0 8px;border-radius:2px;
      background:#0e639c;color:#ffffff;font-size:11px;font-weight:600;flex:none}
    .crumbs-back:hover{background:#1177bb}
    .crumbs-back[hidden]{display:none}

    /* ---- Decoy Code Viewer Overlay (shown when viewing non-chat coding tabs) ---- */
    .decoy{position:fixed;top:92px;left:268px;right:0;bottom:22px;background:#1e1e1e;pointer-events:auto;overflow:auto;
      padding:12px 0 32px;font-family:Consolas,"Cascadia Code","Courier New",monospace;font-size:13.5px;line-height:1.65;
      color:#d4d4d4;scrollbar-width:thin;scrollbar-color:#424242 #1e1e1e}
    .shell.noside .decoy{left:48px}
    .decoy[hidden]{display:none}
    .code-line{display:flex;padding:0 20px 0 0;white-space:pre}
    .code-line:hover{background:#ffffff06}
    .code-ln{width:56px;padding-right:18px;text-align:right;color:#858585;flex:none;user-select:none}
    .code-txt{flex:1;min-width:0}
    .tk-kw{color:#569cd6}
    .tk-ctrl{color:#c586c0}
    .tk-fn{color:#dcdcaa}
    .tk-ty{color:#4ec9b0}
    .tk-str{color:#ce9178}
    .tk-num{color:#b5cea8}
    .tk-cm{color:#6a9955;font-style:italic}
    .tk-var{color:#9cdcfe}
    .tk-tag{color:#569cd6}
    .tk-punc{color:#808080}
    .decoy-bar{position:sticky;bottom:10px;float:right;margin-right:18px;background:#252526;border:1px solid #3c3c3c;
      color:#cccccc;padding:5px 10px;font-size:11.5px;display:flex;align-items:center;gap:8px;box-shadow:0 4px 16px #0008}
    .decoy-bar button{color:#3794ff;font-weight:600}
    .decoy-bar button:hover{text-decoration:underline}

    /* ---- Status Bar (22px) ---- */
    .statusbar{position:fixed;left:0;right:0;bottom:0;height:22px;background:#007acc;color:#ffffff;font-size:12px;
      display:flex;align-items:center;justify-content:space-between;padding:0 10px 0 0;pointer-events:auto}
    .statusbar.idle{background:#68217a}
    .sb-left,.sb-right{display:flex;align-items:center;height:100%}
    .st-remote{background:#16825d;height:100%;padding:0 10px;display:flex;align-items:center;font-weight:700;font-family:Consolas,monospace;margin-right:4px}
    .st-item{height:100%;padding:0 7px;display:flex;align-items:center;gap:4px;white-space:nowrap}
    .st-item.btn:hover{background:#ffffff22}
    .st-copilot{font-weight:500}
    .st-copilot.typing{background:#ffffff22}
    .st-seen{font-weight:500;opacity:.92}
    .st-seen[hidden]{display:none}
    .st-seen.is-seen{color:#c8f0ff;font-weight:600;opacity:1}
    .st-mid{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;height:100%;font-size:11.5px;color:#ffffffcc;white-space:nowrap}
    .st-mid a{color:#ffffff;text-decoration:none;padding:0 5px;height:100%;display:inline-flex;align-items:center;border-radius:2px}
    .st-mid a:hover{background:#ffffff22;text-decoration:underline}
    @media (max-width:860px){.st-mid{display:none}}

    @media (max-width:960px){
      .tb-menu,.tb-center{display:none}
      .sidebar{display:none !important}
      .ed-head,.decoy{left:48px !important}
    }
    @media (max-width:640px){
      .actbar{display:none}
      .ed-head,.decoy{left:0 !important}
      .st-hide-sm{display:none}
    }
  `;

  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);

  // Pools of realistic React.js components & HTML5 pages — randomized automatically on every new conversation.
  const REACT_PRESETS = [
    { file: "DashboardView.jsx", comp: "DashboardView", prop: "workspaceId", state: "ready", lib: "./ui/Layout", rootTag: "Container", dir: "components", ws: "WORKSPACE-UI", wsTitle: "workspace-ui" },
    { file: "MetricsPanel.jsx", comp: "MetricsPanel", prop: "projectId", state: "synced", lib: "./ui/Surface", rootTag: "Section", dir: "analytics", ws: "ANALYTICS-WEB", wsTitle: "analytics-web" },
    { file: "OrderSummary.jsx", comp: "OrderSummary", prop: "checkoutId", state: "valid", lib: "../common/Card", rootTag: "Panel", dir: "checkout", ws: "STOREFRONT-APP", wsTitle: "storefront-app" },
    { file: "ProfileEditor.jsx", comp: "ProfileEditor", prop: "accountId", state: "loaded", lib: "./ui/FormBox", rootTag: "Wrapper", dir: "settings", ws: "PORTAL-CLIENT", wsTitle: "portal-client" },
    { file: "InvoiceTable.jsx", comp: "InvoiceTable", prop: "billingId", state: "active", lib: "./ui/Grid", rootTag: "Sheet", dir: "billing", ws: "FINANCE-DASH", wsTitle: "finance-dash" },
    { file: "TaskBoard.jsx", comp: "TaskBoard", prop: "sprintId", state: "open", lib: "./ui/Board", rootTag: "Column", dir: "boards", ws: "PLANNER-UI", wsTitle: "planner-ui" },
    { file: "SearchResults.jsx", comp: "SearchResults", prop: "queryId", state: "indexed", lib: "./ui/Feed", rootTag: "ResultList", dir: "search", ws: "CATALOG-APP", wsTitle: "catalog-app" },
    { file: "ReleaseNotes.jsx", comp: "ReleaseNotes", prop: "buildId", state: "stable", lib: "./ui/Article", rootTag: "Content", dir: "docs", ws: "DEV-HUB", wsTitle: "dev-hub" },
    { file: "AuditTimeline.jsx", comp: "AuditTimeline", prop: "tenantId", state: "verified", lib: "./ui/LogView", rootTag: "Stream", dir: "security", ws: "ADMIN-CONSOLE", wsTitle: "admin-console" },
    { file: "InventoryCard.jsx", comp: "InventoryCard", prop: "skuCode", state: "inStock", lib: "./ui/Tile", rootTag: "Box", dir: "warehouse", ws: "OPS-PORTAL", wsTitle: "ops-portal" }
  ];
  const HTML_PRESETS = [
    { file: "index.html", title: "Workspace Module", mainId: "app", dataVal: "active", dir: "public", ws: "WEB-PORTAL", wsTitle: "web-portal" },
    { file: "dashboard.html", title: "Operations Dashboard", mainId: "metrics", dataVal: "live", dir: "views", ws: "OPS-SITE", wsTitle: "ops-site" },
    { file: "catalog.html", title: "Product Catalog", mainId: "catalog", dataVal: "grid", dir: "pages", ws: "SHOP-STATIC", wsTitle: "shop-static" },
    { file: "pricing.html", title: "Plans & Pricing", mainId: "plans", dataVal: "annual", dir: "public", ws: "MARKETING-WEB", wsTitle: "marketing-web" },
    { file: "reports.html", title: "Quarterly Reports", mainId: "report-view", dataVal: "ready", dir: "templates", ws: "FINANCE-PORTAL", wsTitle: "finance-portal" },
    { file: "settings.html", title: "Account Preferences", mainId: "prefs", dataVal: "saved", dir: "views", ws: "CLIENT-PORTAL", wsTitle: "client-portal" },
    { file: "docs.html", title: "API Reference", mainId: "docs-root", dataVal: "v2", dir: "docs", ws: "DEVELOPER-DOCS", wsTitle: "developer-docs" },
    { file: "onboarding.html", title: "Getting Started", mainId: "wizard", dataVal: "step-1", dir: "pages", ws: "APP-LANDING", wsTitle: "app-landing" },
    { file: "status.html", title: "System Status", mainId: "health", dataVal: "nominal", dir: "public", ws: "STATUS-PAGE", wsTitle: "status-page" },
    { file: "releases.html", title: "Changelog", mainId: "changelog", dataVal: "latest", dir: "static", ws: "RELEASE-SITE", wsTitle: "release-site" }
  ];

  function pickOther(arr, prevIdx) {
    if (arr.length <= 1) return 0;
    let i = Math.floor(Math.random() * arr.length);
    if (i === prevIdx) i = (i + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length;
    return i;
  }

  let reactIdx = pickOther(REACT_PRESETS, -1);
  let htmlIdx = pickOther(HTML_PRESETS, -1);
  let convSig = "", wasConnected = false;

  // Authentic Dark+ syntax-highlighted decoy code files for both templates.
  // Each line is an array of [tokenClass, text] pairs so we build safe DOM nodes with zero innerHTML/inline styles.
  const STATIC_FILES = {
    "usePeerSocket.js": {
      ico: "js", icoTxt: "JS", crumbs: ["src", "hooks", "usePeerSocket.js"], sym: "ƒ usePeerSocket", lang: "JavaScript",
      lines: [
        [["tk-ctrl", "import"], ["", " { "], ["tk-var", "useEffect"], ["", ", "], ["tk-var", "useRef"], ["", ", "], ["tk-var", "useState"], ["", " } "], ["tk-ctrl", "from"], ["", " "], ["tk-str", "'react'"], ["", ";"]],
        [],
        [["tk-cm", "// Manages low-latency WebSocket stream & automatic heartbeat recovery"]],
        [["tk-ctrl", "export"], ["", " "], ["tk-kw", "function"], ["", " "], ["tk-fn", "usePeerSocket"], ["", "("], ["tk-var", "endpoint"], ["", " = "], ["tk-str", "'/ws/stream'"], ["", ") {"]],
        [["", "  "], ["tk-kw", "const"], ["", " ["], ["tk-var", "status"], ["", ", "], ["tk-fn", "setStatus"], ["", "] = "], ["tk-fn", "useState"], ["", "("], ["tk-str", "'connecting'"], ["", ");"]],
        [["", "  "], ["tk-kw", "const"], ["", " ["], ["tk-var", "packets"], ["", ", "], ["tk-fn", "setPackets"], ["", "] = "], ["tk-fn", "useState"], ["", "([]);"]],
        [["", "  "], ["tk-kw", "const"], ["", " "], ["tk-var", "socketRef"], ["", " = "], ["tk-fn", "useRef"], ["", "("], ["tk-kw", "null"], ["", ");"]],
        [],
        [["", "  "], ["tk-fn", "useEffect"], ["", "(() => {"]],
        [["", "    "], ["tk-kw", "const"], ["", " "], ["tk-var", "ws"], ["", " = "], ["tk-kw", "new"], ["", " "], ["tk-ty", "WebSocket"], ["", "("], ["tk-var", "endpoint"], ["", ");"]],
        [["", "    "], ["tk-var", "socketRef"], ["", "."], ["tk-var", "current"], ["", " = "], ["tk-var", "ws"], ["", ";"]],
        [["", "    "], ["tk-var", "ws"], ["", "."], ["tk-fn", "onopen"], ["", " = () => "], ["tk-fn", "setStatus"], ["", "("], ["tk-str", "'connected'"], ["", ");"]],
        [["", "    "], ["tk-var", "ws"], ["", "."], ["tk-fn", "onmessage"], ["", " = ("], ["tk-var", "evt"], ["", ") => {"]],
        [["", "      "], ["tk-kw", "const"], ["", " "], ["tk-var", "payload"], ["", " = "], ["tk-ty", "JSON"], ["", "."], ["tk-fn", "parse"], ["", "("], ["tk-var", "evt"], ["", "."], ["tk-var", "data"], ["", ");"]],
        [["", "      "], ["tk-fn", "setPackets"], ["", "(("], ["tk-var", "prev"], ["", ") => [..."], ["tk-var", "prev"], ["", ", "], ["tk-var", "payload"], ["", "]);"]],
        [["", "    };"]],
        [["", "    "], ["tk-ctrl", "return"], ["", " () => "], ["tk-var", "ws"], ["", "."], ["tk-fn", "close"], ["", "("], ["tk-num", "1000"], ["", ");"]],
        [["", "  }, ["], ["tk-var", "endpoint"], ["", "]);"]],
        [],
        [["", "  "], ["tk-ctrl", "return"], ["", " { "], ["tk-var", "status"], ["", ", "], ["tk-var", "packets"], ["", ", "], ["tk-var", "socketRef"], ["", " };"]],
        [["", "}"]]
      ]
    },
    "App.jsx": {
      ico: "jsx", icoTxt: "⚛", crumbs: ["src", "components", "App.jsx"], sym: "ƒ App", lang: "JavaScript JSX",
      lines: [
        [["tk-ctrl", "import"], ["", " "], ["tk-var", "React"], ["", " "], ["tk-ctrl", "from"], ["", " "], ["tk-str", "'react'"], ["", ";"]],
        [["tk-ctrl", "import"], ["", " { "], ["tk-ty", "ChatSession"], ["", " } "], ["tk-ctrl", "from"], ["", " "], ["tk-str", "'./ChatSession'"], ["", ";"]],
        [["tk-ctrl", "import"], ["", " "], ["tk-str", "'../styles/editor.css'"], ["", ";"]],
        [],
        [["tk-ctrl", "export default"], ["", " "], ["tk-kw", "function"], ["", " "], ["tk-fn", "App"], ["", "() {"]],
        [["", "  "], ["tk-ctrl", "return"], ["", " ("]],
        [["", "    "], ["tk-punc", "<"], ["tk-tag", "main"], ["", " "], ["tk-var", "className"], ["", "="], ["tk-str", "\"workspace-shell\""], ["tk-punc", ">"]],
        [["", "      "], ["tk-punc", "<"], ["tk-ty", "ChatSession"], ["", " "], ["tk-var", "roomId"], ["", "="], ["tk-str", "\"default-channel\""], ["", " "], ["tk-var", "autoReconnect"], ["", " "], ["tk-punc", "/>"]],
        [["", "    "], ["tk-punc", "</"], ["tk-tag", "main"], ["tk-punc", ">"]],
        [["", "  );"]],
        [["", "}"]]
      ]
    },
    "styles.css": {
      ico: "css", icoTxt: "#", crumbs: ["public", "styles.css"], sym: ":root", lang: "CSS",
      lines: [
        [["tk-cm", "/* Design tokens for responsive layout container */"]],
        [["tk-tag", ":root"], ["", " {"]],
        [["", "  "], ["tk-var", "--surface-0"], ["", ": "], ["tk-str", "#1e1e1e"], ["", ";"]],
        [["", "  "], ["tk-var", "--surface-1"], ["", ": "], ["tk-str", "#252526"], ["", ";"]],
        [["", "  "], ["tk-var", "--accent"], ["", ": "], ["tk-str", "#007acc"], ["", ";"]],
        [["", "  "], ["tk-var", "--ink-primary"], ["", ": "], ["tk-str", "#d4d4d4"], ["", ";"]],
        [["", "}"]],
        [],
        [["tk-tag", ".stream-grid"], ["", " {"]],
        [["", "  "], ["tk-var", "display"], ["", ": "], ["tk-kw", "grid"], ["", ";"]],
        [["", "  "], ["tk-var", "grid-template-rows"], ["", ": "], ["tk-kw", "auto 1fr auto"], ["", ";"]],
        [["", "  "], ["tk-var", "min-height"], ["", ": "], ["tk-num", "100vh"], ["", ";"]],
        [["", "  "], ["tk-var", "background"], ["", ": "], ["tk-fn", "var"], ["", "("], ["tk-var", "--surface-0"], ["", ");"]],
        [["", "}"]]
      ]
    },
    "app.js": {
      ico: "js", icoTxt: "JS", crumbs: ["public", "app.js"], sym: "ƒ initWorkspace", lang: "JavaScript",
      lines: [
        [["tk-cm", "// Entry controller for static HTML workspace view"]],
        [["tk-kw", "const"], ["", " "], ["tk-var", "CONFIG"], ["", " = { "], ["tk-var", "retryMs"], ["", ": "], ["tk-num", "2500"], ["", ", "], ["tk-var", "maxBuffer"], ["", ": "], ["tk-num", "128"], ["", " };"]],
        [],
        [["tk-kw", "async function"], ["", " "], ["tk-fn", "initWorkspace"], ["", "() {"]],
        [["", "  "], ["tk-kw", "const"], ["", " "], ["tk-var", "root"], ["", " = "], ["tk-var", "document"], ["", "."], ["tk-fn", "getElementById"], ["", "("], ["tk-str", "'stream'"], ["", ");"]],
        [["", "  "], ["tk-ctrl", "if"], ["", " (!"], ["tk-var", "root"], ["", ") "], ["tk-ctrl", "return"], ["", ";"]],
        [["", "  "], ["tk-var", "root"], ["", "."], ["tk-var", "dataset"], ["", "."], ["tk-var", "ready"], ["", " = "], ["tk-str", "'true'"], ["", ";"]],
        [["", "}"]],
        [],
        [["tk-var", "document"], ["", "."], ["tk-fn", "addEventListener"], ["", "("], ["tk-str", "'DOMContentLoaded'"], ["", ", "], ["tk-fn", "initWorkspace"], ["", ");"]]
      ]
    },
    "package.json": {
      ico: "json", icoTxt: "{}", crumbs: ["package.json"], sym: "dependencies", lang: "JSON",
      lines: [
        [["", "{"]],
        [["", "  "], ["tk-var", "\"name\""], ["", ": "], ["tk-str", "\"stranger-ui\""], ["", ","]],
        [["", "  "], ["tk-var", "\"version\""], ["", ": "], ["tk-str", "\"2.4.0\""], ["", ","]],
        [["", "  "], ["tk-var", "\"private\""], ["", ": "], ["tk-kw", "true"], ["", ","]],
        [["", "  "], ["tk-var", "\"scripts\""], ["", ": {"]],
        [["", "    "], ["tk-var", "\"dev\""], ["", ": "], ["tk-str", "\"vite --port 5173\""], ["", ","]],
        [["", "    "], ["tk-var", "\"build\""], ["", ": "], ["tk-str", "\"vite build\""], ["", ","]],
        [["", "    "], ["tk-var", "\"lint\""], ["", ": "], ["tk-str", "\"eslint src/\""]],
        [["", "  },"]],
        [["", "  "], ["tk-var", "\"dependencies\""], ["", ": {"]],
        [["", "    "], ["tk-var", "\"react\""], ["", ": "], ["tk-str", "\"^19.0.0\""], ["", ","]],
        [["", "    "], ["tk-var", "\"react-dom\""], ["", ": "], ["tk-str", "\"^19.0.0\""]],
        [["", "  }"]],
        [["", "}"]]
      ]
    }
  };

  function getFileMeta(name) {
    const rp = REACT_PRESETS[reactIdx];
    const hp = HTML_PRESETS[htmlIdx];
    if (name === rp.file) return { live: true, ico: "jsx", icoTxt: "\u269B", crumbs: ["src", rp.dir, rp.file], sym: `\u0192 ${rp.comp}`, lang: "JavaScript JSX" };
    if (name === hp.file) return { live: true, ico: "html", icoTxt: "<>", crumbs: [hp.dir, hp.file], sym: `main#${hp.mainId}`, lang: "HTML" };
    return STATIC_FILES[name] || null;
  }

  function currentTpl() {
    if ((settings.vscodeTemplate || "react") === "html") {
      const p = HTML_PRESETS[htmlIdx];
      return {
        workspace: p.ws,
        title: `${p.wsTitle} — Visual Studio Code`,
        liveFile: p.file,
        tabs: [p.file, "styles.css", "app.js", "package.json"],
        tree: [
          { type: "dir", name: p.dir, depth: 0 },
          { type: "file", name: p.file, depth: 1 },
          { type: "file", name: "styles.css", depth: 1 },
          { type: "file", name: "app.js", depth: 1 },
          { type: "file", name: "package.json", depth: 0 }
        ]
      };
    }
    const p = REACT_PRESETS[reactIdx];
    return {
      workspace: p.ws,
      title: `${p.wsTitle} — Visual Studio Code`,
      liveFile: p.file,
      tabs: [p.file, "usePeerSocket.js", "App.jsx", "package.json"],
      tree: [
        { type: "dir", name: "src", depth: 0 },
        { type: "dir", name: p.dir, depth: 1 },
        { type: "file", name: p.file, depth: 2 },
        { type: "file", name: "App.jsx", depth: 2 },
        { type: "dir", name: "hooks", depth: 1 },
        { type: "file", name: "usePeerSocket.js", depth: 2 },
        { type: "file", name: "package.json", depth: 0 }
      ]
    };
  }

  function randomizePresets() {
    const prevLive = getFileMeta(activeFile)?.live;
    reactIdx = pickOther(REACT_PRESETS, reactIdx);
    htmlIdx = pickOther(HTML_PRESETS, htmlIdx);
    if (prevLive) activeFile = currentTpl().liveFile;
    lastScaffoldKey = "";
    lastDmScaffoldKey = "";
    renderChrome();
  }

  const svgNS = "http://www.w3.org/2000/svg";
  function makeSvg(viewBox, shapes, fill) {
    const s = document.createElementNS(svgNS, "svg");
    s.setAttribute("viewBox", viewBox);
    s.setAttribute("aria-hidden", "true");
    const list = Array.isArray(shapes) ? shapes : [{ tag: "path", d: shapes }];
    list.forEach((item) => {
      const el = document.createElementNS(svgNS, item.tag || "path");
      Object.entries(item).forEach(([k, v]) => { if (k !== "tag") el.setAttribute(k, String(v)); });
      if (fill) { el.setAttribute("fill", fill); }
      else {
        el.setAttribute("fill", "none");
        el.setAttribute("stroke", "currentColor");
        el.setAttribute("stroke-width", item.sw || "1.7");
        el.setAttribute("stroke-linecap", "round");
        el.setAttribute("stroke-linejoin", "round");
      }
      s.appendChild(el);
    });
    return s;
  }

  // Prettier-formatted Dark+ syntax-highlighted header & footer lines around #rc-msgs (with bracket pair colors)
  function buildLiveScaffold(tplId) {
    if (tplId === "html") {
      const p = HTML_PRESETS[htmlIdx];
      return {
        top: [
          [["vsc-punc", "<!"], ["vsc-kw", "DOCTYPE"], ["", " "], ["vsc-var", "html"], ["vsc-punc", ">"]],
          [["vsc-punc", "<"], ["vsc-kw", "html"], ["", " "], ["vsc-var", "lang"], ["vsc-punc", "="], ["vsc-str", "\"en\""], ["vsc-punc", ">"]],
          [["vsc-punc", "<"], ["vsc-kw", "head"], ["vsc-punc", ">"]],
          [["", "  "], ["vsc-punc", "<"], ["vsc-kw", "meta"], ["", " "], ["vsc-var", "charset"], ["vsc-punc", "="], ["vsc-str", "\"UTF-8\""], ["", " "], ["vsc-punc", "/>"]],
          [["", "  "], ["vsc-punc", "<"], ["vsc-kw", "meta"], ["", " "], ["vsc-var", "name"], ["vsc-punc", "="], ["vsc-str", "\"viewport\""], ["", " "], ["vsc-var", "content"], ["vsc-punc", "="], ["vsc-str", "\"width=device-width, initial-scale=1.0\""], ["", " "], ["vsc-punc", "/>"]],
          [["", "  "], ["vsc-punc", "<"], ["vsc-kw", "title"], ["vsc-punc", ">"], ["", p.title], ["vsc-punc", "</"], ["vsc-kw", "title"], ["vsc-punc", ">"]],
          [["vsc-punc", "</"], ["vsc-kw", "head"], ["vsc-punc", ">"]],
          [["vsc-punc", "<"], ["vsc-kw", "body"], ["vsc-punc", ">"]],
          [["", "  "], ["vsc-punc", "<"], ["vsc-kw", "main"], ["", " "], ["vsc-var", "id"], ["vsc-punc", "="], ["vsc-str", `"${p.mainId}"`], ["", " "], ["vsc-var", "data-view"], ["vsc-punc", "="], ["vsc-str", `"${p.dataVal}"`], ["vsc-punc", ">"]]
        ],
        bot: [
          [["", "  "], ["vsc-punc", "</"], ["vsc-kw", "main"], ["vsc-punc", ">"]],
          [["vsc-punc", "</"], ["vsc-kw", "body"], ["vsc-punc", ">"]],
          [["vsc-punc", "</"], ["vsc-kw", "html"], ["vsc-punc", ">"]]
        ]
      };
    }
    const p = REACT_PRESETS[reactIdx];
    return {
      top: [
        [["vsc-ctrl", "import"], ["", " "], ["vsc-var", "React"], ["vsc-punc", ", "], ["vsc-b1", "{"], ["", " "], ["vsc-var", "useState"], ["", " "], ["vsc-b1", "}"], ["", " "], ["vsc-ctrl", "from"], ["", " "], ["vsc-str", "'react'"], ["vsc-punc", ";"]],
        [["vsc-ctrl", "import"], ["", " "], ["vsc-b1", "{"], ["", " "], ["vsc-ty", p.rootTag], ["vsc-punc", ", "], ["vsc-fn", "Roulet"], ["vsc-punc", ", "], ["vsc-ty", "Copilot"], ["", " "], ["vsc-b1", "}"], ["", " "], ["vsc-ctrl", "from"], ["", " "], ["vsc-str", `'${p.lib}'`], ["vsc-punc", ";"]],
        [],
        [["vsc-ctrl", "export default"], ["", " "], ["vsc-kw", "function"], ["", " "], ["vsc-fn", p.comp], ["vsc-b1", "("], ["vsc-b2", "{"], ["", " "], ["vsc-var", p.prop], ["", " "], ["vsc-b2", "}"], ["vsc-b1", ")"], ["", " "], ["vsc-b1", "{"]],
        [["", "  "], ["vsc-kw", "const"], ["", " "], ["vsc-b2", "["], ["vsc-var", p.state], ["vsc-b2", "]"], ["", " = "], ["vsc-fn", "useState"], ["vsc-b2", "("], ["vsc-kw", "true"], ["vsc-b2", ")"], ["vsc-punc", ";"]],
        [],
        [["", "  "], ["vsc-ctrl", "return"], ["", " "], ["vsc-b2", "("]],
        [["", "    "], ["vsc-punc", "<"], ["vsc-ty", p.rootTag], ["", " "], ["vsc-var", "id"], ["vsc-punc", "="], ["vsc-b3", "{"], ["vsc-var", p.prop], ["vsc-b3", "}"], ["", " "], ["vsc-var", "active"], ["vsc-punc", "="], ["vsc-b3", "{"], ["vsc-var", p.state], ["vsc-b3", "}"], ["vsc-punc", ">"]]
      ],
      bot: [
        [["", "    "], ["vsc-punc", "</"], ["vsc-ty", p.rootTag], ["vsc-punc", ">"]],
        [["", "  "], ["vsc-b2", ")"], ["vsc-punc", ";"]],
        [["vsc-b1", "}"]]
      ]
    };
  }

  let lastScaffoldKey = "", lastDmScaffoldKey = "";
  function renderCodeBlock(el, lines, startLine) {
    el.textContent = "";
    lines.forEach((tokens, i) => {
      const row = document.createElement("div"); row.className = "vsc-ln-row";
      const num = document.createElement("span"); num.className = "vsc-ln-num"; num.textContent = String(startLine + i);
      const code = document.createElement("span"); code.className = "vsc-ln-code";
      tokens.forEach(([cls, str]) => {
        if (!cls) code.appendChild(document.createTextNode(str));
        else { const sp = document.createElement("span"); sp.className = cls; sp.textContent = str; code.appendChild(sp); }
      });
      row.append(num, code);
      el.appendChild(row);
    });
  }
  function syncLiveScaffold(isVsc, rcOpen, msgCount) {
    const msgs = document.getElementById("rc-msgs");
    if (msgs) {
      let topEl = document.getElementById("crx-vsc-top");
      let botEl = document.getElementById("crx-vsc-bot");
      if (!isVsc) {
        if (topEl) topEl.hidden = true;
        if (botEl) botEl.hidden = true;
      } else {
        if (!topEl) {
          topEl = document.createElement("div");
          topEl.id = "crx-vsc-top";
          topEl.className = "crx-vsc-code";
          topEl.setAttribute("aria-hidden", "true");
          msgs.insertAdjacentElement("beforebegin", topEl);
        }
        if (!botEl) {
          botEl = document.createElement("div");
          botEl.id = "crx-vsc-bot";
          botEl.className = "crx-vsc-code";
          botEl.setAttribute("aria-hidden", "true");
          msgs.insertAdjacentElement("afterend", botEl);
        }
        const waitEl = document.getElementById("rc-wait");
        const show = rcOpen && (!waitEl || waitEl.hidden);
        topEl.hidden = !show;
        botEl.hidden = !show;
        if (show) {
          const tplId = (settings.vscodeTemplate || "react") === "html" ? "html" : "react";
          const key = tplId + ":" + reactIdx + ":" + htmlIdx + ":" + msgCount;
          if (key !== lastScaffoldKey) {
            lastScaffoldKey = key;
            const sc = buildLiveScaffold(tplId);
            renderCodeBlock(topEl, sc.top, 1);
            renderCodeBlock(botEl, sc.bot, sc.top.length + msgCount + 1);
          }
        }
      }
    }
    // Mirror the exact same Prettier React/HTML scaffold around #dm-msgs when a DM thread is open
    const dmMsgs = document.getElementById("dm-msgs");
    if (dmMsgs) {
      let dmTop = document.getElementById("crx-vsc-dm-top");
      let dmBot = document.getElementById("crx-vsc-dm-bot");
      if (!isVsc) {
        if (dmTop) dmTop.hidden = true;
        if (dmBot) dmBot.hidden = true;
        return;
      }
      if (!dmTop) {
        dmTop = document.createElement("div");
        dmTop.id = "crx-vsc-dm-top";
        dmTop.className = "crx-vsc-code";
        dmTop.setAttribute("aria-hidden", "true");
        dmMsgs.insertAdjacentElement("beforebegin", dmTop);
      }
      if (!dmBot) {
        dmBot = document.createElement("div");
        dmBot.id = "crx-vsc-dm-bot";
        dmBot.className = "crx-vsc-code";
        dmBot.setAttribute("aria-hidden", "true");
        dmMsgs.insertAdjacentElement("afterend", dmBot);
      }
      const dmChat = document.getElementById("dm-chat");
      const dmLoad = document.getElementById("dm-chat-loading");
      const dmCount = dmMsgs.querySelectorAll(":scope > li").length;
      const showDm = !!dmChat && !dmChat.hidden && (!dmLoad || dmLoad.hidden) && dmCount > 0;
      dmTop.hidden = !showDm;
      dmBot.hidden = !showDm;
      if (showDm) {
        const tplId = (settings.vscodeTemplate || "react") === "html" ? "html" : "react";
        const key = tplId + ":" + reactIdx + ":" + htmlIdx + ":" + dmCount;
        if (key !== lastDmScaffoldKey) {
          lastDmScaffoldKey = key;
          const sc = buildLiveScaffold(tplId);
          renderCodeBlock(dmTop, sc.top, 1);
          renderCodeBlock(dmBot, sc.bot, sc.top.length + dmCount + 1);
        }
      }
    }
  }

  // Replace visible chat/social UI terms with VS Code IDE terminology ONLY while VS Code theme is active.
  // Original text nodes and placeholders are tracked and cleanly restored when switching to any other theme.
  // Never touches user-written message bodies (.dm-msgs .bub .txt/.bub-t, .dm-row-text, #dm-reply-text, etc.).
  const vscOrigText = new Map();
  const VSC_EXACT_COPY = new Map([
    ["Messages", "Threads"],
    ["Only friends write to you here, never strangers.", "Workspace collaborator threads only \u2014 Copilot sessions stay isolated."],
    ["From Two Strangers", "Workspace Announcements"],
    ["Pick a chat, or start a new one with a friend.", "Select a thread, or start a new one with a collaborator."],
    ["No messages yet", "No active threads"],
    ["Messages with your friends show up here. They are kept only on this device, not by us.", "Collaborator threads appear here and stay stored locally in this workspace."],
    ["See your friends", "View collaborators"],
    ["Say hello. This chat is kept only on your devices, not by us.", "Start a thread. History is stored locally on your machine."],
    ["This chat is not available.", "This thread is unavailable."],
    ["You are no longer friends, so you cannot send messages here. Your old messages stay.", "Collaborator access removed \u2014 thread is read-only."],
    ["Your friend chats live on this device", "Local thread storage"],
    ["Get an alert when a friend writes", "Enable thread notifications"],
    ["Online now", "Active"],
    ["typing...", "editing..."],
    ["typing\u2026", "editing\u2026"],
    ["View profile", "Inspect collaborator"],
    ["Share my phone number", "Share contact endpoint"],
    ["Remove friend", "Remove collaborator"],
    ["Report profile", "Flag collaborator"],
    ["Friends", "Collaborators"],
    ["Friends:", "Collaborators:"],
    ["Add friend", "Add collaborator"],
    ["Your friends", "Collaborators"],
    ["From your chats", "From recent sessions"],
    ["Requests to you", "Incoming invites"],
    ["Requests you sent", "Pending invites"],
    ["People you met today", "Recent session peers"],
    ["Removed friends", "Removed collaborators"],
    ["No friends yet", "No collaborators yet"],
    ["Get my invite link", "Copy workspace invite"],
    ["Can't find a friend?", "Can't find a collaborator?"],
    ["Strangers and friends", "Copilot vs Collaborators"],
    ["Strangers", "Copilot"],
    ["Strangers:", "Copilot:"],
    ["Me", "Account"],
    ["Your chats on this device", "Local workspace storage"],
    ["Saved messages", "Starred notes"],
    ["Delete my chats on this device", "Clear local thread cache"],
    ["Invite a friend", "Invite collaborator"],
    ["See my profile as a friend", "Preview collaborator profile"],
    ["Message alerts", "Thread notifications"]
  ]);
  const VSC_COPY_SELS = [
    "#rc-msgs > .msg-system",
    "#rc-msgs .rq-cap",
    "#rc-end-h",
    "#t-chat .th-h",
    "#t-chat .th-anon",
    "#t-chat #th-two p",
    "#t-chat #th-hi",
    "#t-chat .th-fr-h .sec-h",
    "#t-messages .dm-side .tab-h",
    "#t-messages p.dm-who",
    "#t-messages .of-old span",
    "#t-messages .dm-none p",
    "#t-messages #dm-empty h2",
    "#t-messages #dm-empty p",
    "#t-messages #dm-empty a",
    "#t-messages .dm-first",
    "#t-messages .dm-cant p",
    "#t-messages .dm-status",
    "#t-messages #dm-menu-list .mi-label",
    "#t-messages .push-card b",
    "#t-messages .push-card span",
    "#t-friends .tab-h",
    "#t-friends .sec-h",
    "#t-friends .tab-top button",
    "#t-friends #fr-empty h2",
    "#t-friends #fr-empty p",
    "#t-friends #fr-empty button",
    "#t-friends #fr-miss button",
    "#t-friends summary b",
    "#t-friends .fr-how li b",
    "#t-me .tab-h",
    "#t-me .sec-h",
    "#t-me .set-h",
    "#t-me .set-l",
    "#t-me .sw-t b",
    "#t-me .mp-bt button"
  ].join(", ");

  function toCopilotText(str) {
    if (!str) return str;
    return str
      .replace(/\b(?:a|the)\s+stranger\b/gi, "Copilot")
      .replace(/\bstrangers?\b/gi, "Copilot");
  }
  function toVscCopy(str) {
    if (!str) return str;
    const trimmed = str.trim();
    if (!trimmed) return str;
    const exact = VSC_EXACT_COPY.get(trimmed);
    if (exact) return str.replace(trimmed, exact);
    let out = toCopilotText(str);
    out = out
      .replace(/\bTwo Strangers\b/g, "Workspace")
      .replace(/\bfriend chats\b/gi, "collaborator threads")
      .replace(/\byour friends\b/gi, "collaborators")
      .replace(/\bFriends\b/g, "Collaborators")
      .replace(/\bfriends\b/g, "collaborators")
      .replace(/\bFriend\b/g, "Collaborator")
      .replace(/\bfriend\b/g, "collaborator")
      .replace(/\bMessages\b/g, "Threads");
    return out;
  }
  function restoreVscCopy() {
    for (const [node, rec] of vscOrigText.entries()) {
      if (node.isConnected && node.nodeValue === rec.mapped) node.nodeValue = rec.orig;
    }
    vscOrigText.clear();
    const dmText = document.getElementById("dm-text");
    if (dmText && dmText.dataset.crxOrigPh != null) {
      dmText.placeholder = dmText.dataset.crxOrigPh;
      delete dmText.dataset.crxOrigPh;
    }
  }
  function maskStrangerDom() {
    if (document.documentElement.getAttribute("data-crx-theme") !== "vscode") return;
    document.querySelectorAll(VSC_COPY_SELS).forEach((el) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const cur = n.nodeValue;
        const prev = vscOrigText.get(n);
        if (prev && cur === prev.mapped) continue;
        const next = toVscCopy(cur);
        if (next !== cur) {
          vscOrigText.set(n, { orig: cur, mapped: next });
          n.nodeValue = next;
        }
      }
    });
    const dmText = document.getElementById("dm-text");
    if (dmText && dmText.placeholder !== "Add comment or note...") {
      if (dmText.dataset.crxOrigPh == null) dmText.dataset.crxOrigPh = dmText.placeholder || "Message";
      dmText.placeholder = "Add comment or note...";
    }
  }

  // Wrap emojis in incoming messages (.msg-them .txt) with .crx-vsc-emo so CSS renders them as subtle
  // single-color code-toned glyphs instead of bright color emojis (VS Code theme only).
  const EMO_RE = /(\p{Extended_Pictographic}(?:\uFE0F|\uFE0E|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*|\p{Regional_Indicator}{2})/gu;
  function toneMsgTxt(txt, lock) {
    if (!txt || document.documentElement.getAttribute("data-crx-theme") !== "vscode") return;
    const isTyping = !!(txt.closest && txt.closest(".crx-typing"));
    if (txt.dataset.crxEmo === "1" && !isTyping) return;
    if (lock !== false && !isTyping) txt.dataset.crxEmo = "1";
    const walker = document.createTreeWalker(txt, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      if (n.parentElement && n.parentElement.classList.contains("crx-vsc-emo")) continue;
      EMO_RE.lastIndex = 0;
      if (EMO_RE.test(n.nodeValue)) nodes.push(n);
    }
    nodes.forEach((tn) => {
      const str = tn.nodeValue;
      EMO_RE.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0, m;
      while ((m = EMO_RE.exec(str))) {
        if (m.index > last) frag.appendChild(document.createTextNode(str.slice(last, m.index)));
        const sp = document.createElement("span");
        sp.className = "crx-vsc-emo";
        sp.textContent = m[0].replace(/\uFE0F/g, "\uFE0E");
        frag.appendChild(sp);
        last = m.index + m[0].length;
      }
      if (last < str.length) frag.appendChild(document.createTextNode(str.slice(last)));
      tn.parentNode.replaceChild(frag, tn);
    });
  }
  window.crxToneMsgTxt = toneMsgTxt;
  function toneIncomingEmojis(list) {
    if (!list || document.documentElement.getAttribute("data-crx-theme") !== "vscode") return;
    list.querySelectorAll(":scope > .msg-them .txt").forEach((txt) => toneMsgTxt(txt));
  }
  let emoObs = null;
  function watchIncomingEmojis(list) {
    if (!list) return;
    if (!emoObs) {
      emoObs = new MutationObserver(() => { toneIncomingEmojis(list); maskStrangerDom(); });
      emoObs.observe(list, { childList: true });
    }
    toneIncomingEmojis(list);
  }

  let host, shell, titleCenter, tbDot, tbTitleTxt, tbMetaTxt, tbFrBtn, tbRepBtn, tbSetBtn, tbMenuBtn, tbMaxBtn;
  let sideWorkspace, sideTree, tabsRow, crumbsPathEl, crumbsBackBtn, decoyEl, statusBar;
  let stCopilot, stSeen, stLn, stLang, scmBadge, actExplorerBtn;
  let navBtns = {}, navBadges = {}, decActBtns = [];
  let olHead, olBody, olList, olEmpty, olIn, olMsg, olDrag = null, olMsgT = 0, lastOlJson = "";
  let tlHead, tlBody, tlV = {}, tlChatsToday = 0, chatStartedAt = 0, chatEndedAt = 0;
  const tlDay = () => new Date().toISOString().slice(0, 10);
  const tlMmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  let settings = { ...CRX_DEFAULTS };
  let activeFile = REACT_PRESETS[reactIdx].file;
  let lastSeenRecv = 0, hasUnread = false;
  let backAction = null;

  const quickList = () => Array.isArray(settings.quickReplies) ? settings.quickReplies.filter((s) => typeof s === "string" && s.trim()) : [];
  function saveQuick(next) {
    const clean = next.map((s) => s.trim()).filter(Boolean);
    settings.quickReplies = clean;
    chrome.storage.sync.set({ quickReplies: clean });
    renderOutlineQuick();
  }
  function showOlMsg(text, warn) {
    if (!olMsg) return;
    clearTimeout(olMsgT);
    olMsg.textContent = text;
    olMsg.classList.toggle("warn", !!warn);
    olMsg.hidden = !text;
    if (text) olMsgT = setTimeout(() => { olMsg.hidden = true; }, 2000);
  }
  function findChatInput() {
    for (const id of ["rc-text", "dm-text"]) {
      const el = document.getElementById(id);
      if (el && !el.disabled && el.offsetParent !== null) return el;
    }
    return null;
  }
  function sendQuickReply(text, rowEl) {
    if (!getFileMeta(activeFile)?.live) selectFile(currentTpl().liveFile);
    const el = findChatInput();
    if (!el) {
      rowEl.classList.add("err");
      setTimeout(() => rowEl.classList.remove("err"), 500);
      showOlMsg("Connect to Copilot first.", true);
      return;
    }
    if (typeof window.crxTypeQuickReply !== "function") return;
    const state = window.crxTypeQuickReply(el, text, {
      rowEl,
      onStart: () => rowEl.classList.add("typing"),
      onCancel: () => rowEl.classList.remove("typing"),
      onDone: () => {
        rowEl.classList.remove("typing");
        rowEl.classList.add("sent");
        setTimeout(() => rowEl.classList.remove("sent"), 420);
      }
    });
    if (state === "aborted") {
      rowEl.classList.add("err");
      setTimeout(() => rowEl.classList.remove("err"), 500);
    }
  }
  function clearOlDropMarks() {
    if (!olList) return;
    olList.querySelectorAll(".ol-row").forEach((r) => r.classList.remove("drop-before", "drop-after"));
  }
  function renderOutlineQuick() {
    if (!olHead || !olBody || !olList) return;
    const enabled = settings.showQuick !== false;
    const expanded = enabled && settings.quickOpen !== false;
    olHead.textContent = (expanded ? "\u25BE " : "\u25B8 ") + "OUTLINE";
    olHead.setAttribute("aria-expanded", String(expanded));
    olBody.hidden = !expanded;
    if (!enabled) return;

    const items = quickList();
    const json = JSON.stringify(items);
    if (json === lastOlJson) return;
    lastOlJson = json;
    olList.textContent = "";
    olEmpty.hidden = items.length > 0;
    items.forEach((text, i) => {
      const r = document.createElement("div");
      r.className = "ol-row";
      r.draggable = true;

      const sym = document.createElement("span");
      sym.className = "ol-sym";
      sym.textContent = "\u0192";
      sym.title = "Drag to reorder";
      sym.setAttribute("aria-hidden", "true");

      const send = document.createElement("button");
      send.type = "button";
      send.className = "ol-send";
      send.textContent = text;
      send.title = `${text}\n(Click to type · Drag to reorder)`;
      send.addEventListener("click", () => sendQuickReply(text, r));

      const del = document.createElement("button");
      del.type = "button";
      del.className = "ol-del";
      del.textContent = "\u00D7";
      del.title = del.ariaLabel = "Delete";
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        const next = [...items];
        next.splice(i, 1);
        saveQuick(next);
      });

      r.addEventListener("dragstart", (e) => {
        if (e.target.closest(".ol-del")) { e.preventDefault(); return; }
        olDrag = i;
        r.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(i));
      });
      r.addEventListener("dragover", (e) => {
        if (olDrag == null || olDrag === i) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const rect = r.getBoundingClientRect();
        const after = e.clientY >= rect.top + rect.height / 2;
        clearOlDropMarks();
        r.classList.add(after ? "drop-after" : "drop-before");
      });
      r.addEventListener("dragleave", (e) => {
        if (!r.contains(e.relatedTarget)) r.classList.remove("drop-before", "drop-after");
      });
      r.addEventListener("drop", (e) => {
        if (olDrag == null || olDrag === i) return;
        e.preventDefault();
        const rect = r.getBoundingClientRect();
        const after = e.clientY >= rect.top + rect.height / 2;
        const next = [...items];
        const [moved] = next.splice(olDrag, 1);
        let to = after ? i + 1 : i;
        if (olDrag < to) to--;
        next.splice(to, 0, moved);
        olDrag = null;
        clearOlDropMarks();
        saveQuick(next);
      });
      r.addEventListener("dragend", () => {
        olDrag = null;
        r.classList.remove("dragging");
        clearOlDropMarks();
      });

      r.append(sym, send, del);
      olList.appendChild(r);
    });
  }

  function setTemplate(tpl) {
    if (tpl !== "react" && tpl !== "html") return;
    settings.vscodeTemplate = tpl;
    activeFile = currentTpl().liveFile;
    hasUnread = false;
    chrome.storage.sync.set({ vscodeTemplate: tpl });
  }

  function selectFile(name) {
    const f = getFileMeta(name);
    if (!f) return;
    activeFile = name;
    if (f.live) hasUnread = false;
    renderChrome();
  }

  function renderDecoy(name) {
    const f = getFileMeta(name);
    decoyEl.textContent = "";
    if (!f || f.live) { decoyEl.hidden = true; return; }
    decoyEl.hidden = false;
    (f.lines || []).forEach((tokens, idx) => {
      const row = document.createElement("div"); row.className = "code-line";
      const ln = document.createElement("span"); ln.className = "code-ln"; ln.textContent = String(idx + 1);
      const txt = document.createElement("span"); txt.className = "code-txt";
      tokens.forEach(([cls, str]) => {
        if (!cls) txt.appendChild(document.createTextNode(str));
        else { const sp = document.createElement("span"); sp.className = cls; sp.textContent = str; txt.appendChild(sp); }
      });
      row.append(ln, txt);
      decoyEl.appendChild(row);
    });
    const bar = document.createElement("div"); bar.className = "decoy-bar";
    const tpl = currentTpl();
    bar.append(document.createTextNode("Previewing read-only file · "));
    const back = document.createElement("button"); back.type = "button";
    back.textContent = `Return to ${tpl.liveFile} (Esc)`;
    back.addEventListener("click", () => selectFile(tpl.liveFile));
    bar.appendChild(back);
    decoyEl.appendChild(bar);
  }

  function renderChrome() {
    if (!shell) return;
    const isVsc = document.documentElement.getAttribute("data-crx-theme") === "vscode";
    host.hidden = !isVsc;
    shell.hidden = !isVsc;
    if (!isVsc) {
      document.documentElement.removeAttribute("data-crx-vsc-side");
      document.documentElement.removeAttribute("data-crx-vsc-dm");
      shell.classList.remove("dm-mode");
      syncLiveScaffold(false, false, 0);
      restoreVscCopy();
      return;
    }

    const tpl = currentTpl();
    if (!tpl.tabs.includes(activeFile)) activeFile = tpl.liveFile;

    const sideOn = settings.vscodeSidebar !== false;
    shell.classList.toggle("noside", !sideOn);
    document.documentElement.setAttribute("data-crx-vsc-side", sideOn ? "1" : "0");
    actExplorerBtn.classList.toggle("active", sideOn);

    // Title bar center (fallback when not in chat; updateTelemetry populates live chat header data)
    if (!tbTitleTxt.dataset.live) tbTitleTxt.textContent = tpl.title;

    // Sidebar Explorer
    sideWorkspace.textContent = "\u25BE " + tpl.workspace;
    sideTree.textContent = "";
    tpl.tree.forEach((node) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sb-item" + (node.depth === 1 ? " d1" : node.depth === 2 ? " d2" : "") +
        (node.type === "dir" ? " folder" : "") + (node.name === activeFile ? " active" : "");
      const ico = document.createElement("span");
      if (node.type === "dir") {
        ico.className = "ico dir"; ico.textContent = "\u25BE";
      } else {
        const f = getFileMeta(node.name) || { ico: "js", icoTxt: "JS" };
        ico.className = "ico " + f.ico; ico.textContent = f.icoTxt;
        btn.addEventListener("click", () => selectFile(node.name));
      }
      btn.append(ico, document.createTextNode(node.name));
      sideTree.appendChild(btn);
    });

    // Editor Tabs
    tabsRow.textContent = "";
    tpl.tabs.forEach((name) => {
      const f = getFileMeta(name);
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "tab" + (name === activeFile ? " active" : "");
      const ico = document.createElement("span"); ico.className = "ico " + f.ico; ico.textContent = f.icoTxt;
      const lbl = document.createElement("span"); lbl.textContent = name;
      const dot = document.createElement("span"); dot.className = "tab-dot";
      dot.hidden = !(f.live && hasUnread && name !== activeFile);
      const x = document.createElement("span"); x.className = "tab-x"; x.textContent = "\u00D7";
      x.setAttribute("aria-hidden", "true");
      tab.append(ico, lbl, dot, x);
      tab.addEventListener("click", () => selectFile(name));
      tabsRow.appendChild(tab);
    });

    const spacer = document.createElement("div"); spacer.className = "tabs-spacer";
    const sw = document.createElement("div"); sw.className = "tpl-switch";
    [["react", "React JSX"], ["html", "HTML"]].forEach(([id, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tpl-btn" + ((settings.vscodeTemplate || "react") === id ? " active" : "");
      b.textContent = label;
      b.title = `Switch coding layout to ${label}`;
      b.addEventListener("click", () => setTemplate(id));
      sw.appendChild(b);
    });
    tabsRow.append(spacer, sw);

    // Breadcrumbs (show "Welcome › Get Started" on the starting page when chat isn't open yet)
    const rcEl = document.getElementById("rc");
    const tChat = document.getElementById("t-chat");
    const onWelcome = (!rcEl || rcEl.hidden) && !!tChat && !tChat.hidden && !!getFileMeta(activeFile)?.live;
    const af = getFileMeta(activeFile) || getFileMeta(tpl.liveFile);
    crumbsPathEl.textContent = "";
    if (onWelcome) {
      crumbsPathEl.append(document.createTextNode("Welcome"));
      const s = document.createElement("span"); s.className = "sep"; s.textContent = "\u203A";
      const sym = document.createElement("span"); sym.className = "sym"; sym.textContent = "Get Started";
      crumbsPathEl.append(s, sym);
    } else {
      af.crumbs.forEach((seg, i) => {
        if (i > 0) { const s = document.createElement("span"); s.className = "sep"; s.textContent = "\u203A"; crumbsPathEl.appendChild(s); }
        crumbsPathEl.appendChild(document.createTextNode(seg));
      });
      if (af.sym) {
        const s = document.createElement("span"); s.className = "sep"; s.textContent = "\u203A";
        const sym = document.createElement("span"); sym.className = "sym"; sym.textContent = af.sym;
        crumbsPathEl.append(s, sym);
      }
    }

    // Decoy code overlay
    renderDecoy(activeFile);

    // Language indicator
    stLang.textContent = af.lang || "JavaScript JSX";

    // Outline docked Quick Replies & Timeline accordion state
    renderOutlineQuick();
    if (tlHead && tlBody) {
      const tlOpen = settings.vscodeTimeline !== false;
      tlHead.textContent = (tlOpen ? "\u25BE " : "\u25B8 ") + "TIMELINE";
      tlHead.setAttribute("aria-expanded", String(tlOpen));
      tlBody.hidden = !tlOpen;
    }
    updateBackButton();
    syncDmMode();
  }

  function syncDmMode() {
    if (!shell) return;
    const isVsc = document.documentElement.getAttribute("data-crx-theme") === "vscode";
    const rcEl = document.getElementById("rc");
    const rcVisible = !!rcEl && !rcEl.hidden && !document.body.classList.contains("rc-parked");
    const dmTab = document.getElementById("t-messages");
    const inDm = isVsc && !!dmTab && !dmTab.hidden && !rcVisible && (!decoyEl || decoyEl.hidden);
    document.documentElement.toggleAttribute("data-crx-vsc-dm", inDm);
    shell.classList.toggle("dm-mode", inDm);
  }

  function activeSiteTab() {
    for (const id of ["friends", "messages", "me"]) {
      const sec = document.getElementById("t-" + id);
      if (sec && !sec.hidden) return id;
    }
    return "chat";
  }

  function goBackToChat() {
    const chatLink = document.querySelector('#v-in .nav-i[data-tab="chat"]');
    if (chatLink) chatLink.click();
    else if (location.hash && location.hash !== "#chat") location.hash = "#chat";
    setTimeout(updateTelemetry, 60);
  }

  function updateBackButton() {
    if (!crumbsBackBtn) return;
    const siteTab = activeSiteTab();
    const dockedSet = document.body.classList.contains("set-docked") && !!document.querySelector("#rc-side > *");
    if (decoyEl && !decoyEl.hidden) {
      const tpl = currentTpl();
      crumbsBackBtn.textContent = `\u2190 Back to ${tpl.liveFile}  \u00D7`;
      crumbsBackBtn.hidden = false;
      backAction = () => selectFile(tpl.liveFile);
    } else if (siteTab !== "chat") {
      crumbsBackBtn.textContent = "\u2190 Back to Copilot  \u00D7";
      crumbsBackBtn.hidden = false;
      backAction = goBackToChat;
    } else if (dockedSet) {
      crumbsBackBtn.textContent = "\u00D7 Close Settings";
      crumbsBackBtn.hidden = false;
      backAction = () => { document.getElementById("rc-set")?.click(); setTimeout(updateTelemetry, 60); };
    } else {
      crumbsBackBtn.hidden = true;
      backAction = null;
    }
  }

  function updateTelemetry() {
    if (!shell || shell.hidden) return;
    const rc = document.getElementById("rc");
    const rcOpen = !!rc && !rc.hidden;
    const input = document.getElementById("rc-text");
    const connected = !!input && !input.disabled && rcOpen;
    const typingEl = document.getElementById("rc-typing");
    const isTyping = !!typingEl && !typingEl.hidden;

    statusBar.classList.toggle("idle", !connected);
    stCopilot.classList.toggle("typing", isTyping);
    stCopilot.textContent = isTyping ? "\u2728 Copilot: Generating\u2026" : connected ? "\u2728 Copilot: Ready" : "\u2728 Copilot: Standby";

    // Sync hidden .chat-head data (status, online count, country, menu/settings/friend buttons) into VS Code top title bar
    const tpl = currentTpl();
    if (rcOpen) {
      const rawStatus = (document.getElementById("rc-status")?.textContent || "").trim();
      const statusTxt = toCopilotText(rawStatus);
      const ccEl = document.getElementById("rc-cc");
      const ccTxt = ccEl && !ccEl.hidden ? ccEl.textContent.trim() : "";
      const onEl = document.getElementById("rc-online");
      const onNum = document.getElementById("rc-online-n")?.textContent?.trim() || "";
      const onTxt = onEl && !onEl.hidden && onNum ? `${onNum} online` : "";
      tbDot.hidden = false;
      tbDot.className = "tb-dot" + (connected ? " on" : /finding|wait|search/i.test(rawStatus) ? " wait" : "");
      tbTitleTxt.textContent = statusTxt || tpl.title;
      tbTitleTxt.dataset.live = "1";
      const meta = [ccTxt, onTxt].filter(Boolean).join(" \u00B7 ");
      tbMetaTxt.textContent = meta ? "\u00B7 " + meta : "";
      tbMetaTxt.hidden = !meta;

      const frEl = document.getElementById("fr-ring");
      tbFrBtn.hidden = !(frEl && !frEl.hidden);
      const repEl = document.getElementById("rcmenu-rep");
      tbRepBtn.hidden = !(repEl && !repEl.disabled);
      tbRepBtn.title = `Report chat (${(settings.keys && settings.keys.report) || "Alt+R"})`;
      const setEl = document.getElementById("rc-set");
      tbSetBtn.hidden = !(setEl && !setEl.hidden);
      tbMenuBtn.hidden = !document.getElementById("rc-menu");
    } else {
      tbDot.hidden = true;
      delete tbTitleTxt.dataset.live;
      tbTitleTxt.textContent = tpl.title;
      tbMetaTxt.hidden = true;
      tbFrBtn.hidden = true;
      tbRepBtn.hidden = true;
      tbSetBtn.hidden = true;
      tbMenuBtn.hidden = true;
    }

    const list = document.getElementById("rc-msgs");
    const total = list ? list.querySelectorAll(":scope > .msg").length : 0;
    const sent = list ? list.querySelectorAll(":scope > .msg-me:not(.is-failed):not(.is-stopped)").length : 0;
    const recv = list ? list.querySelectorAll(":scope > .msg-them").length : 0;
    const chatMsgs = sent + recv;

    // Detect a brand-new conversation (new match or new chat ID) and randomize the component/page template
    const firstSys = list ? (list.querySelector(":scope > .msg-system")?.textContent || "").trim() : "";
    const sigMatch = firstSys.match(/Chat\s+([A-Z0-9-]+)/i);
    const nextSig = sigMatch ? sigMatch[1] : "";
    if (connected && !wasConnected) {
      chatStartedAt = Date.now();
      chatEndedAt = 0;
    } else if (!connected && wasConnected) {
      chatEndedAt = Date.now();
    }
    if ((connected && !wasConnected) || (nextSig && nextSig !== convSig)) {
      if (convSig || wasConnected) randomizePresets();
      if (nextSig) convSig = nextSig;
    }
    wasConnected = connected;

    // Update TIMELINE stats (Total, Sent, Received, Today's chats, Time in chat)
    if (tlV.total) {
      tlV.total.textContent = String(chatMsgs);
      tlV.sent.textContent = String(sent);
      tlV.recv.textContent = String(recv);
      tlV.today.textContent = String(tlChatsToday);
      const elapsed = connected && chatStartedAt ? Date.now() - chatStartedAt : chatEndedAt && chatStartedAt ? chatEndedAt - chatStartedAt : 0;
      tlV.time.textContent = chatStartedAt ? tlMmss(elapsed) + (connected ? "" : " (ended)") : "-";
    }

    const startOff = (settings.vscodeTemplate || "react") === "html" ? 9 : 8;
    stLn.textContent = `Ln ${startOff + total + 1}, Col 1`;
    syncLiveScaffold(true, rcOpen, total);
    if (list && rcOpen) watchIncomingEmojis(list);
    const dmList = document.getElementById("dm-msgs");
    if (dmList) dmList.querySelectorAll(":scope > .m-them .bub-t").forEach((txt) => toneMsgTxt(txt));
    maskStrangerDom();

    // Tag the last sent message (.crx-last-me) and reflect Seen/Sent in the Status Bar
    if (list && rcOpen) {
      const sentMsgs = list.querySelectorAll(":scope > .msg-me:not(.is-failed):not(.is-stopped)");
      list.querySelectorAll(":scope > .msg-me.crx-last-me").forEach((m) => m.classList.remove("crx-last-me"));
      const lastMe = sentMsgs.length ? sentMsgs[sentMsgs.length - 1] : null;
      if (lastMe) {
        lastMe.classList.add("crx-last-me");
        const isSeen = !!lastMe.querySelector(".tick.seen");
        stSeen.hidden = false;
        stSeen.classList.toggle("is-seen", isSeen);
        stSeen.textContent = isSeen ? "\u2713\u2713 Seen" : "\u2713 Sent";
      } else {
        stSeen.hidden = true;
      }
    } else {
      stSeen.hidden = true;
    }

    if (recv > lastSeenRecv && !getFileMeta(activeFile)?.live) {
      hasUnread = true;
      renderChrome();
    }
    if (recv === 0) hasUnread = false;
    lastSeenRecv = recv;

    scmBadge.textContent = String(chatMsgs);
    scmBadge.hidden = chatMsgs === 0;

    // Sync logged-in site navigation rail (#v-in > .nav) into the VS Code Activity Bar as monochrome gray icons
    const vIn = document.getElementById("v-in");
    const loggedIn = !!vIn && !vIn.hidden && !!vIn.querySelector(".nav-i");
    const siteTab = loggedIn ? activeSiteTab() : "chat";
    decActBtns.forEach((b) => { b.hidden = loggedIn; });
    ["chat", "friends", "messages", "me"].forEach((tabId) => {
      const btn = navBtns[tabId];
      if (!btn) return;
      btn.hidden = !loggedIn;
      if (!loggedIn) return;
      const real = vIn.querySelector(`.nav-i[data-tab="${tabId}"]`);
      const isActive = siteTab === tabId;
      btn.classList.toggle("active", isActive);
      const badge = navBadges[tabId];
      if (badge && real) {
        const bEl = real.querySelector(".badge, .nav-badge, .cnt, b, em");
        const txt = bEl && !bEl.hidden ? bEl.textContent.trim() : "";
        const n = tabId === "chat" ? (chatMsgs > 0 ? String(chatMsgs) : "") : txt;
        badge.textContent = n;
        badge.hidden = !n || n === "0";
      }
    });
    updateBackButton();
    syncDmMode();
  }

  function build() {
    host = document.createElement("div");
    host.id = "crx-vscode";
    host.hidden = true;
    const root = host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet];

    shell = document.createElement("div");
    shell.className = "shell";
    shell.hidden = true;

    // Title Bar
    const tb = document.createElement("div"); tb.className = "titlebar";
    const tbL = document.createElement("div"); tbL.className = "tb-left";
    const logo = document.createElement("span"); logo.className = "tb-logo";
    logo.appendChild(makeSvg("0 0 24 24", "M17.5 2L7.5 11.2 3.4 8 1.5 9.2v5.6L3.4 16l4.1-3.2L17.5 22l4.5-2.2V4.2L17.5 2zm0 4.6v10.8l-6.6-5.4 6.6-5.4z", "#007acc"));
    tbL.appendChild(logo);
    ["File", "Edit", "Selection", "View", "Go", "Run", "Terminal", "Help"].forEach((m) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "tb-menu"; b.textContent = m;
      if (m === "View") b.addEventListener("click", () => chrome.storage.sync.set({ vscodeSidebar: settings.vscodeSidebar === false }));
      tbL.appendChild(b);
    });

    titleCenter = document.createElement("div"); titleCenter.className = "tb-center";
    tbDot = document.createElement("span"); tbDot.className = "tb-dot"; tbDot.hidden = true;
    tbTitleTxt = document.createElement("span"); tbTitleTxt.textContent = "stranger-ui — Visual Studio Code";
    tbMetaTxt = document.createElement("span"); tbMetaTxt.className = "tb-meta"; tbMetaTxt.hidden = true;
    titleCenter.append(tbDot, tbTitleTxt, tbMetaTxt);

    const tbR = document.createElement("div"); tbR.className = "tb-right";
    tbFrBtn = document.createElement("button"); tbFrBtn.type = "button"; tbFrBtn.className = "tb-act"; tbFrBtn.hidden = true;
    tbFrBtn.title = tbFrBtn.ariaLabel = "Add collaborator";
    tbFrBtn.appendChild(makeSvg("0 0 24 24", [
      { tag: "circle", cx: 9, cy: 8, r: 3.5 },
      { tag: "path", d: "M2.5 20a6.5 6.5 0 0 1 13 0" },
      { tag: "path", d: "M19 8v6M16 11h6" }
    ], null));
    tbFrBtn.addEventListener("click", () => document.getElementById("fr-ring")?.click());

    tbRepBtn = document.createElement("button"); tbRepBtn.type = "button"; tbRepBtn.className = "tb-act danger"; tbRepBtn.hidden = true;
    tbRepBtn.title = tbRepBtn.ariaLabel = "Report chat (Alt+R)";
    tbRepBtn.appendChild(makeSvg("0 0 24 24", [
      { tag: "path", d: "M5 21V4" },
      { tag: "path", d: "M5 4h11l-2 4 2 4H5" }
    ], null));
    tbRepBtn.addEventListener("click", () => {
      const rep = document.getElementById("rcmenu-rep");
      if (rep && !rep.disabled) rep.click();
    });

    tbSetBtn = document.createElement("button"); tbSetBtn.type = "button"; tbSetBtn.className = "tb-act"; tbSetBtn.hidden = true;
    tbSetBtn.title = tbSetBtn.ariaLabel = "Chat settings";
    tbSetBtn.appendChild(makeSvg("0 0 24 24", [
      { tag: "path", d: "M4 7h10M18 7h2M4 17h2M10 17h10" },
      { tag: "circle", cx: 16, cy: 7, r: 2 },
      { tag: "circle", cx: 8, cy: 17, r: 2 }
    ], null));
    tbSetBtn.addEventListener("click", () => document.getElementById("rc-set")?.click());

    tbMenuBtn = document.createElement("button"); tbMenuBtn.type = "button"; tbMenuBtn.className = "tb-act"; tbMenuBtn.hidden = true;
    tbMenuBtn.title = tbMenuBtn.ariaLabel = "Chat options";
    tbMenuBtn.appendChild(makeSvg("0 0 24 24", [
      { tag: "circle", cx: 6, cy: 12, r: 1.5 },
      { tag: "circle", cx: 12, cy: 12, r: 1.5 },
      { tag: "circle", cx: 18, cy: 12, r: 1.5 }
    ], "currentColor"));
    tbMenuBtn.addEventListener("click", () => document.getElementById("rc-menu")?.click());
    tbR.append(tbFrBtn, tbRepBtn, tbSetBtn, tbMenuBtn);

    const MAX_PATH = "M5 5h14v14H5z";
    const RESTORE_PATH = "M4 8h11v11H4z M8 8V5h11v11h-3";
    function paintMaxBtn() {
      if (!tbMaxBtn) return;
      const fs = !!document.fullscreenElement;
      tbMaxBtn.textContent = "";
      tbMaxBtn.appendChild(makeSvg("0 0 24 24", fs ? RESTORE_PATH : MAX_PATH, null));
      tbMaxBtn.title = tbMaxBtn.ariaLabel = fs ? "Exit Fullscreen" : "Fullscreen";
    }
    [
      ["Minimize", "M4 12h16"],
      ["Fullscreen", MAX_PATH],
      ["Close", "M6 6l12 12M18 6L6 18"]
    ].forEach(([lbl, path], idx) => {
      const b = document.createElement("button"); b.type = "button";
      b.className = "tb-win" + (idx === 2 ? " close" : "");
      b.title = b.ariaLabel = lbl;
      b.appendChild(makeSvg("0 0 24 24", path, null));
      if (idx === 1) {
        tbMaxBtn = b;
        b.addEventListener("click", () => {
          if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
          else document.documentElement.requestFullscreen?.().catch(() => {});
        });
      }
      tbR.appendChild(b);
    });
    document.addEventListener("fullscreenchange", paintMaxBtn);
    tb.append(tbL, titleCenter, tbR);

    // Activity Bar
    const act = document.createElement("div"); act.className = "actbar";
    const actTop = document.createElement("div"); actTop.className = "act-top";
    const actBot = document.createElement("div"); actBot.className = "act-bot";

    actExplorerBtn = document.createElement("button"); actExplorerBtn.type = "button"; actExplorerBtn.className = "act-btn active";
    actExplorerBtn.title = "Explorer (toggle sidebar)";
    actExplorerBtn.appendChild(makeSvg("0 0 24 24", "M4 4h7l2 2h7v14H4z", null));
    actExplorerBtn.addEventListener("click", () => chrome.storage.sync.set({ vscodeSidebar: settings.vscodeSidebar === false }));

    const actSearch = document.createElement("button"); actSearch.type = "button"; actSearch.className = "act-btn";
    actSearch.title = "Search";
    actSearch.appendChild(makeSvg("0 0 24 24", "M10.5 4a6.5 6.5 0 1 0 4.6 11.1L20 20", null));

    const actScm = document.createElement("button"); actScm.type = "button"; actScm.className = "act-btn";
    actScm.title = "Source Control";
    actScm.appendChild(makeSvg("0 0 24 24", "M6 4v16M18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm-12 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm12-12c0 6-6 6-12 8", null));
    scmBadge = document.createElement("span"); scmBadge.className = "act-badge"; scmBadge.hidden = true;
    actScm.appendChild(scmBadge);

    const actDebug = document.createElement("button"); actDebug.type = "button"; actDebug.className = "act-btn";
    actDebug.title = "Run and Debug";
    actDebug.appendChild(makeSvg("0 0 24 24", "M7 5l11 7-11 7V5z", null));

    const actExt = document.createElement("button"); actExt.type = "button"; actExt.className = "act-btn";
    actExt.title = "Extensions";
    actExt.appendChild(makeSvg("0 0 24 24", "M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm10 1h6v6h-6z", null));
    decActBtns = [actSearch, actScm, actDebug, actExt];

    // Logged-in site navigation icons in VS Code monochrome gray (matching the site's exact icon shapes)
    const NAV_DEFS = [
      {
        id: "chat", label: "Copilot", pos: "top",
        shapes: [
          { tag: "path", d: "M6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 3.8V16A2.5 2.5 0 0 1 4 13.5v-7A2.5 2.5 0 0 1 6.5 4Z" },
          { tag: "path", d: "M8.5 10h.01M12 10h.01M15.5 10h.01", sw: "2.2" }
        ]
      },
      {
        id: "friends", label: "Collaborators", pos: "top",
        shapes: [
          { tag: "circle", cx: 9, cy: 8, r: 3.5 },
          { tag: "path", d: "M2.5 20a6.5 6.5 0 0 1 13 0" },
          { tag: "circle", cx: 17, cy: 9, r: 2.6 },
          { tag: "path", d: "M16.5 14.2A5 5 0 0 1 21.5 19" }
        ]
      },
      {
        id: "messages", label: "Threads", pos: "top",
        shapes: [
          { tag: "rect", x: 3, y: 5, width: 18, height: 14, rx: 2.5 },
          { tag: "path", d: "m3.8 6.5 8.2 6.2 8.2-6.2" }
        ]
      },
      {
        id: "me", label: "Account", pos: "bot",
        shapes: [
          { tag: "circle", cx: 12, cy: 12, r: 9 },
          { tag: "circle", cx: 12, cy: 9.5, r: 3 },
          { tag: "path", d: "M6.8 18.2a6 6 0 0 1 10.4 0" }
        ]
      }
    ];
    const navTopEls = [], navBotEls = [];
    NAV_DEFS.forEach((def) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "act-btn";
      b.title = b.ariaLabel = def.label;
      b.hidden = true;
      b.appendChild(makeSvg("0 0 24 24", def.shapes, null));
      const badge = document.createElement("span");
      badge.className = "act-badge";
      badge.hidden = true;
      b.appendChild(badge);
      b.addEventListener("click", () => {
        if (!getFileMeta(activeFile)?.live) selectFile(currentTpl().liveFile);
        // Clicking an already-open side panel (Friends/Messages/Me) toggles back to Strangers
        if (def.id !== "chat" && activeSiteTab() === def.id) {
          goBackToChat();
          return;
        }
        const real = document.querySelector(`#v-in .nav-i[data-tab="${def.id}"]`);
        if (real) real.click();
        setTimeout(updateTelemetry, 60);
      });
      navBtns[def.id] = b;
      navBadges[def.id] = badge;
      (def.pos === "bot" ? navBotEls : navTopEls).push(b);
    });

    actTop.append(actExplorerBtn, ...navTopEls, actSearch, actScm, actDebug, actExt);

    const actSettings = document.createElement("button"); actSettings.type = "button"; actSettings.className = "act-btn";
    actSettings.title = "Manage / Settings";
    actSettings.appendChild(makeSvg("0 0 24 24", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 4l-2.1-.7a7.2 7.2 0 0 0-.7-1.7l1-2-2.8-2.8-2 1a7.2 7.2 0 0 0-1.7-.7L12 3h-0l-.7 2.1a7.2 7.2 0 0 0-1.7.7l-2-1L4.8 7.6l1 2a7.2 7.2 0 0 0-.7 1.7L3 12l2.1.7c.2.6.4 1.2.7 1.7l-1 2 2.8 2.8 2-1c.5.3 1.1.5 1.7.7L12 21l.7-2.1c.6-.2 1.2-.4 1.7-.7l2 1 2.8-2.8-1-2c.3-.5.5-1.1.7-1.7L21 12z", null));
    actSettings.addEventListener("click", () => {
      const rc = document.getElementById("rc");
      const btn = (rc && !rc.hidden && document.getElementById("rc-set")) || document.getElementById("nav-set");
      btn?.click();
    });
    actBot.append(...navBotEls, actSettings);
    act.append(actTop, actBot);

    // Sidebar Explorer
    const sb = document.createElement("aside"); sb.className = "sidebar";
    const sbHd = document.createElement("div"); sbHd.className = "sb-head";
    sbHd.append(document.createTextNode("EXPLORER"), document.createTextNode("\u2026"));
    sideWorkspace = document.createElement("button"); sideWorkspace.type = "button"; sideWorkspace.className = "sb-sec-hd";
    sideTree = document.createElement("div"); sideTree.className = "sb-tree";
    const sbFoot = document.createElement("div"); sbFoot.className = "sb-foot";
    olHead = document.createElement("button"); olHead.type = "button"; olHead.className = "sb-sec-hd";
    olHead.textContent = "\u25BE OUTLINE";
    olHead.title = "Quick replies (click to expand/collapse)";
    olHead.addEventListener("click", () => {
      if (settings.showQuick === false) chrome.storage.sync.set({ showQuick: true, quickOpen: true });
      else chrome.storage.sync.set({ quickOpen: settings.quickOpen === false });
    });

    olBody = document.createElement("div"); olBody.className = "ol-body";
    olList = document.createElement("div"); olList.className = "ol-list";
    olEmpty = document.createElement("div"); olEmpty.className = "ol-empty";
    olEmpty.textContent = "No quick replies yet. Add one below; click any item to send.";
    const olForm = document.createElement("form"); olForm.className = "ol-form";
    olIn = document.createElement("input"); olIn.className = "ol-in"; olIn.type = "text";
    olIn.placeholder = "Add quick reply\u2026"; olIn.maxLength = 500;
    olIn.setAttribute("aria-label", "New quick reply");
    const olAdd = document.createElement("button"); olAdd.className = "ol-add"; olAdd.type = "submit";
    olAdd.textContent = "+"; olAdd.title = olAdd.ariaLabel = "Add quick reply";
    olForm.append(olIn, olAdd);
    olMsg = document.createElement("div"); olMsg.className = "ol-msg"; olMsg.hidden = true;
    olForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = olIn.value.trim();
      if (!text) return;
      saveQuick([...quickList(), text]);
      olIn.value = "";
      olIn.focus();
    });
    olIn.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { olIn.blur(); e.preventDefault(); e.stopPropagation(); }
    });
    olBody.append(olList, olEmpty, olForm, olMsg);

    tlHead = document.createElement("button"); tlHead.type = "button"; tlHead.className = "sb-sec-hd";
    tlHead.textContent = "\u25BE TIMELINE";
    tlHead.title = "Session stats (click to expand/collapse)";
    tlHead.addEventListener("click", () => chrome.storage.sync.set({ vscodeTimeline: settings.vscodeTimeline === false }));
    tlBody = document.createElement("div"); tlBody.className = "tl-body";
    const tlDl = document.createElement("dl"); tlDl.className = "tl-dl";
    [
      ["Total messages", "total"],
      ["Sent", "sent"],
      ["Received", "recv"],
      ["Today's chats", "today"],
      ["Time in chat", "time"]
    ].forEach(([lbl, key]) => {
      const dt = document.createElement("dt"); dt.textContent = lbl;
      const dd = document.createElement("dd"); dd.textContent = key === "time" ? "-" : "0";
      tlDl.append(dt, dd);
      tlV[key] = dd;
    });
    tlBody.appendChild(tlDl);
    sbFoot.append(olHead, olBody, tlHead, tlBody);
    sb.append(sbHd, sideWorkspace, sideTree, sbFoot);

    // Editor Header (Tabs + Breadcrumbs with Back/Close button for side panels)
    const edHead = document.createElement("div"); edHead.className = "ed-head";
    tabsRow = document.createElement("div"); tabsRow.className = "tabs-row";
    const crumbs = document.createElement("div"); crumbs.className = "crumbs";
    crumbsPathEl = document.createElement("div"); crumbsPathEl.className = "crumbs-path";
    crumbsBackBtn = document.createElement("button"); crumbsBackBtn.type = "button"; crumbsBackBtn.className = "crumbs-back";
    crumbsBackBtn.hidden = true;
    crumbsBackBtn.addEventListener("click", () => { if (backAction) backAction(); });
    crumbs.append(crumbsPathEl, crumbsBackBtn);
    edHead.append(tabsRow, crumbs);

    // Decoy code overlay
    decoyEl = document.createElement("div"); decoyEl.className = "decoy"; decoyEl.hidden = true;

    // Status Bar
    statusBar = document.createElement("div"); statusBar.className = "statusbar idle";
    const stL = document.createElement("div"); stL.className = "sb-left";
    const stRem = document.createElement("span"); stRem.className = "st-remote"; stRem.textContent = "><";
    const stGit = document.createElement("span"); stGit.className = "st-item"; stGit.textContent = "\u2387 main*";
    const stErr = document.createElement("span"); stErr.className = "st-item st-hide-sm"; stErr.textContent = "\u2297 0  \u26A0 0";
    stCopilot = document.createElement("span"); stCopilot.className = "st-item st-copilot"; stCopilot.textContent = "\u2728 Copilot: Standby";
    stSeen = document.createElement("span"); stSeen.className = "st-item st-seen"; stSeen.hidden = true;
    stL.append(stRem, stGit, stErr, stCopilot, stSeen);

    const stR = document.createElement("div"); stR.className = "sb-right";
    stLn = document.createElement("span"); stLn.className = "st-item st-hide-sm"; stLn.textContent = "Ln 12, Col 1";
    const stSp = document.createElement("span"); stSp.className = "st-item st-hide-sm"; stSp.textContent = "Spaces: 2";
    const stEnc = document.createElement("span"); stEnc.className = "st-item st-hide-sm"; stEnc.textContent = "UTF-8";
    const stEol = document.createElement("span"); stEol.className = "st-item st-hide-sm"; stEol.textContent = "LF";
    stLang = document.createElement("button"); stLang.type = "button"; stLang.className = "st-item btn";
    stLang.title = "Click to switch between React JSX and HTML template";
    stLang.addEventListener("click", () => setTemplate((settings.vscodeTemplate || "react") === "react" ? "html" : "react"));
    const stPret = document.createElement("span"); stPret.className = "st-item st-hide-sm"; stPret.textContent = "\u2713 Prettier";
    stR.append(stLn, stSp, stEnc, stEol, stLang, stPret);
    const stMid = document.createElement("div"); stMid.className = "st-mid";
    const stBy = document.createElement("span"); stBy.textContent = "by";
    const stAuthor = document.createElement("a");
    stAuthor.href = "https://github.com/zamanshahed"; stAuthor.target = "_blank"; stAuthor.rel = "noopener noreferrer";
    stAuthor.textContent = "zamanshahed";
    const stSep = document.createElement("span"); stSep.textContent = "\u00B7";
    const stRepo = document.createElement("a");
    stRepo.href = "https://github.com/zamanshahed/twostrangers-chrome-theme"; stRepo.target = "_blank"; stRepo.rel = "noopener noreferrer";
    stRepo.textContent = "\u2605 Star repo";
    stMid.append(stBy, stAuthor, stSep, stRepo);

    statusBar.append(stL, stMid, stR);

    shell.append(tb, act, sb, edHead, decoyEl, statusBar);
    root.appendChild(shell);
    document.documentElement.appendChild(host);

    // Esc closes any open VS Code side panel (Friends/Messages/Me/Settings) or decoy code tab
    // without triggering the site's Esc=Next (unless a <dialog> is open or user is typing in a field).
    window.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || shell.hidden || !backAction) return;
      if (document.querySelector("dialog[open]")) return;
      const t = (e.composedPath && e.composedPath()[0]) || e.target;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      backAction();
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }

  function sync(s) {
    settings = { ...CRX_DEFAULTS, ...s };
    renderChrome();
    updateTelemetry();
  }

  function readTodayStats() {
    chrome.storage.local.get({ crxStats: { day: "", chats: 0, secs: 0 } }, (r) => {
      const s = r && r.crxStats;
      tlChatsToday = s && s.day === tlDay() ? (s.chats || 0) : 0;
    });
  }

  function start() {
    build();
    readTodayStats();
    new MutationObserver(renderChrome).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-crx-theme", "data-crx-vscode-tpl"]
    });
    chrome.storage.sync.get(CRX_DEFAULTS, sync);
    chrome.storage.onChanged.addListener((ch, area) => {
      if (area === "local" && ch.crxStats) readTodayStats();
      else chrome.storage.sync.get(CRX_DEFAULTS, sync);
    });
    window.addEventListener("hashchange", () => { syncDmMode(); updateTelemetry(); });
    new MutationObserver(() => { syncDmMode(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    const dmTabEl = document.getElementById("t-messages");
    if (dmTabEl) new MutationObserver(() => { syncDmMode(); }).observe(dmTabEl, { attributes: true, attributeFilter: ["hidden"] });
    setInterval(updateTelemetry, 800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
