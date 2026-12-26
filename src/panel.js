// "Connection details": four boxes (Stranger, This chat, Your network, Today) beside the chat, each minimizable and draggable.
// Shown while the chat screen is open.
// Everything here is read from what the page already shows (country pill, status, typing), measured
// locally (chat timer), or a same-origin HEAD ping to twostrangers.bd itself (no other host, ever).
// The site never exposes the other person's IP / ISP, so none is shown, and the network section below
// measures only *your* link to the site's own server, never anyone's IP address.
(() => {
  const CSS = `
    :host{all:initial}
    *{box-sizing:border-box}
    .layer{position:fixed;inset:0;z-index:2147483647;pointer-events:none;font:13px/1.35 var(--font,ui-monospace,Consolas,monospace);color:var(--ink,#eee)}
    .layer[hidden]{display:none}
    .sheet{display:contents}
    .sheet[hidden]{display:none !important}
    .qsheet{display:contents}
    .qsheet[hidden]{display:none !important}
    .tab{position:fixed;right:14px;top:14px;pointer-events:auto;width:34px;height:34px;border:1px solid var(--line,#555);background:var(--card,#111);color:var(--green,#3f3);
      cursor:pointer;font:700 15px var(--font,monospace);border-radius:var(--radius,8px);padding:0;display:grid;place-items:center;transition:transform .15s ease,box-shadow .2s ease}
    .tab[hidden]{display:none}
    .tab.qrtab{right:54px}
    .tab.qrtab svg{width:17px;height:17px;display:block}
    .tab:hover{box-shadow:0 0 14px color-mix(in srgb,var(--green,#3f3) 60%,transparent)}
    .tab:active{transform:scale(.9)}
    .tab:hover,.tab:focus-visible{outline:2px solid var(--green,#3f3);outline-offset:2px}
    /* ---- boxes: one per topic, each minimizable and draggable. Positions come from a generated stylesheet (posSheet). ---- */
    .box{position:fixed;width:232px;pointer-events:auto;background:var(--card,#111);border:1px solid var(--line,#444);
      border-radius:var(--radius,10px);box-shadow:var(--shadow-big,0 8px 30px #0008);animation:crxP-in .18s cubic-bezier(.2,.9,.3,1) both}
    .box[hidden]{display:none}
    @keyframes crxP-in{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}
    .box.drag{box-shadow:0 12px 34px #000a,0 0 0 1px var(--green,#3f3);animation:none}
    .hd{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 6px 6px 12px;cursor:grab;user-select:none;touch-action:none;
      border-bottom:1px dashed var(--line,#444)}
    .box.drag .hd{cursor:grabbing}
    .box.min .hd{border-bottom:0}
    .hd:focus-visible{outline:2px solid var(--green,#3f3);outline-offset:-2px}
    .mb{width:22px;height:22px;padding:0;border:1px solid var(--line,#555);background:transparent;color:var(--muted,#999);cursor:pointer;border-radius:var(--radius,6px);font:700 14px/1 var(--font,monospace)}
    .mb:hover,.mb:focus-visible{color:var(--green,#3f3);border-color:var(--green,#3f3);outline:none}
    .bd{padding:10px 12px 12px;max-height:calc(100vh - 90px);overflow:auto}
    .box.min .bd{display:none}
    .box[data-id="quick"]{display:flex;flex-direction:column}
    .box[data-id="quick"] .bd{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;max-height:none;overflow:hidden;position:relative;padding-bottom:14px}
    .box[data-id="quick"].min .bd{display:none}
    .qr-rz{position:absolute;right:2px;bottom:2px;width:14px;height:14px;cursor:nwse-resize;touch-action:none;opacity:.55;
      background:linear-gradient(135deg,transparent 42%,var(--muted,#999) 42%,var(--muted,#999) 54%,transparent 54%,transparent 70%,var(--muted,#999) 70%,var(--muted,#999) 82%,transparent 82%)}
    .qr-rz:hover,.box.resizing .qr-rz{opacity:1;
      background:linear-gradient(135deg,transparent 42%,var(--green,#3f3) 42%,var(--green,#3f3) 54%,transparent 54%,transparent 70%,var(--green,#3f3) 70%,var(--green,#3f3) 82%,transparent 82%)}
    .box.resizing{box-shadow:0 12px 34px #000a,0 0 0 1px var(--green,#3f3);animation:none;user-select:none}
    .box.min .qr-rz,.layer.narrow .qr-rz{display:none}
    .dot.on{animation:crxP-pulse 1.6s ease-in-out infinite}
    @keyframes crxP-pulse{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--green-2,#3f3) 55%,transparent)}50%{box-shadow:0 0 0 4px color-mix(in srgb,var(--green-2,#3f3) 0%,transparent)}}
    @media (prefers-reduced-motion:reduce){.box{animation:none}.tab{transition:none}.dot.on{animation:none}}
    h2{margin:0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#999);font-weight:700}
    .country{display:flex;align-items:center;gap:10px}
    .flag{font:34px/1 "CRX Flags","Segoe UI Emoji","Apple Color Emoji",sans-serif}
    .cname{font-weight:700;font-size:15px;color:var(--green-2,var(--green,#3f3))}
    .csub{color:var(--muted,#999);font-size:11px}
    dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:3px 10px}
    dt{color:var(--muted,#999)}
    dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
    .dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:var(--muted,#888)}
    .dot.on{background:var(--green-2,#3f3)}
    .note{margin-top:8px;color:var(--muted,#999);font-size:11px}
    /* ---- network: signal bars + sparkline, built from a same-origin HEAD ping only ---- */
    .sigrow{display:flex;align-items:center;gap:7px;margin-bottom:4px}
    .sig{display:inline-flex;align-items:flex-end;gap:2px;height:13px}
    .sig i{width:4px;border-radius:1px;display:block;background:var(--line,#555)}
    .sig i:nth-child(1){height:35%} .sig i:nth-child(2){height:58%} .sig i:nth-child(3){height:80%} .sig i:nth-child(4){height:100%}
    .sig.l1 i:nth-child(1),.sig.l2 i:nth-child(-n+2),.sig.l3 i:nth-child(-n+3),.sig.l4 i{background:var(--green-2,#3f3)}
    .sig.l1 i:nth-child(1){background:var(--red,#e55)}
    .sig.l0 i{background:var(--red,#e55);opacity:.4}
    .netlabel{font-weight:700;font-size:12px}
    svg.spark{display:block;width:100%;height:36px;margin:2px 0 6px;overflow:visible}
    .spark .area{fill:color-mix(in srgb,var(--green-2,#3f3) 16%,transparent);stroke:none}
    .spark .line{fill:none;stroke:var(--green-2,#3f3);stroke-width:1.5;vector-effect:non-scaling-stroke}
    .spark .fail{stroke:var(--red,#e55);stroke-width:1.5;vector-effect:non-scaling-stroke}
    .netnote{color:var(--muted,#999);font-size:10.5px;margin-top:4px}
    /* ---- quick replies: saved one-click lines with drag-and-drop sort ---- */
    .qr-list{display:flex;flex-direction:column;gap:4px;flex:1 1 auto;min-height:0;overflow-y:auto;margin-bottom:8px;scrollbar-width:thin;scrollbar-color:var(--line,#555) transparent}
    .qr-list:empty{display:none}
    .qr-empty{color:var(--muted,#999);font-size:11px;margin-bottom:8px;flex:none}
    .qr-empty[hidden]{display:none}
    .qr-row{display:flex;align-items:center;gap:4px;border:1px solid var(--line,#444);border-radius:var(--radius,6px);
      background:color-mix(in srgb,var(--ink,#eee) 4%,transparent);transition:border-color .14s ease,background .14s ease,opacity .14s ease}
    .qr-row:hover{border-color:color-mix(in srgb,var(--green,#3f3) 65%,transparent)}
    .qr-row.dragging{opacity:.42;border-style:dashed}
    .qr-row.drop-before{box-shadow:inset 0 2px 0 0 var(--green,#3f3)}
    .qr-row.drop-after{box-shadow:inset 0 -2px 0 0 var(--green,#3f3)}
    .qr-row.sent{border-color:var(--green,#3f3);background:color-mix(in srgb,var(--green,#3f3) 18%,transparent)}
    .qr-row.err{border-color:var(--red,#e55)}
    .qr-grip{flex:none;padding:5px 2px 5px 6px;color:var(--muted,#999);cursor:grab;user-select:none;font-size:12px;line-height:1}
    .qr-row.dragging .qr-grip{cursor:grabbing}
    .qr-send{flex:1;min-width:0;border:0;background:transparent;color:var(--ink,#eee);font:12px/1.3 var(--font,ui-monospace,Consolas,monospace);
      text-align:left;padding:5px 2px;cursor:pointer;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
    .qr-send:hover,.qr-send:focus-visible{color:var(--green-2,var(--green,#3f3));outline:none}
    .qr-del{flex:none;width:22px;height:22px;margin-right:3px;padding:0;border:0;border-radius:var(--radius,4px);background:transparent;
      color:var(--muted,#999);cursor:pointer;font:700 14px/1 var(--font,monospace);display:grid;place-items:center}
    .qr-del:hover,.qr-del:focus-visible{color:var(--red,#e55);background:color-mix(in srgb,var(--red,#e55) 14%,transparent);outline:none}
    .qr-form{display:flex;gap:4px;flex:none}
    .qr-in{flex:1;min-width:0;padding:5px 7px;border:1px solid var(--line,#555);border-radius:var(--radius,6px);
      background:var(--soft,var(--bg,#0a0a0a));color:var(--ink,#eee);font:12px/1.3 var(--font,ui-monospace,Consolas,monospace)}
    .qr-in:focus{outline:none;border-color:var(--green,#3f3)}
    .qr-add{flex:none;width:28px;padding:0;border:1px solid var(--line,#555);border-radius:var(--radius,6px);background:transparent;
      color:var(--green,#3f3);cursor:pointer;font:700 16px/1 var(--font,monospace)}
    .qr-add:hover,.qr-add:focus-visible{border-color:var(--green,#3f3);background:color-mix(in srgb,var(--green,#3f3) 14%,transparent);outline:none}
    .qr-msg{margin-top:5px;font-size:10.5px;color:var(--muted,#999);flex:none}
    .qr-msg.warn{color:var(--red,#e55)}
    .qr-msg[hidden]{display:none}
    /* Not enough room beside the chat: no floating boxes. Small edge tabs open each panel as a sheet. */
    .layer.narrow .tab{right:0;top:46%;width:30px;height:40px;border-right:0;border-radius:8px 0 0 8px;opacity:.9}
    .layer.narrow .tab.qrtab{right:0;top:calc(46% + 46px)}
    .layer.narrow.side .tab{right:336px}
    .layer.narrow .sheet,.layer.narrow .qsheet{display:flex;flex-direction:column;gap:8px;position:fixed;left:8px;right:8px;top:74px;max-width:440px;margin:0 auto;
      max-height:calc(100vh - 160px);max-height:calc(100dvh - 160px);overflow:auto;pointer-events:auto}
    .layer.narrow.side .sheet,.layer.narrow.side .qsheet{right:344px}
    .layer.narrow .box{position:static;width:auto;flex:none}
    .layer.narrow .box[data-id="quick"]{max-height:calc(100vh - 160px);max-height:calc(100dvh - 160px)}
    .layer.narrow .hd{cursor:default}
    :host-context(html[data-crx-theme^="pager"]) .box{border-radius:10px;border-width:3px;box-shadow:0 0 0 4px #17191d,0 0 0 6px #3b3e46,0 10px 30px #0008}
    /* ---- VS Code theme only: docked Right Secondary Side Bar with OUTLINE/TIMELINE-style accordions ---- */
    .vsc-rhd{display:none}
    .layer.vsc-dock .sheet{position:fixed;top:35px;right:0;bottom:22px;width:248px;background:#252526;border-left:1px solid #1e1e1e;
      display:flex;flex-direction:column;pointer-events:auto;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:#424242 transparent;
      font-family:"Segoe UI",system-ui,-apple-system,sans-serif;color:#cccccc}
    .layer.vsc-dock .sheet[hidden]{display:none !important}
    .layer.vsc-dock .vsc-rhd{display:flex;align-items:center;justify-content:space-between;height:35px;padding:0 8px 0 14px;flex:none;
      font-size:11px;letter-spacing:.05em;color:#bbbbbb;border-bottom:1px solid #2e2e2f;user-select:none}
    .layer.vsc-dock .vsc-rx{width:22px;height:22px;border:0;border-radius:3px;background:transparent;color:#9a9a9a;cursor:pointer;
      font-size:15px;line-height:1;display:grid;place-items:center;padding:0}
    .layer.vsc-dock .vsc-rx:hover{background:#ffffff14;color:#ffffff}
    .layer.vsc-dock .box{position:static !important;width:100% !important;flex:none;background:#252526 !important;border:0 !important;
      border-radius:0 !important;box-shadow:none !important;animation:none !important}
    .layer.vsc-dock .hd{height:22px;padding:0 8px;border:0;border-bottom:1px solid #2e2e2f;cursor:pointer;justify-content:flex-start;gap:4px;
      background:#252526}
    .layer.vsc-dock .hd:hover{background:#2a2d2e}
    .layer.vsc-dock .hd h2{font-size:11px;font-weight:700;letter-spacing:.03em;color:#cccccc;order:2}
    .layer.vsc-dock .mb{order:1;width:14px;height:18px;border:0;background:transparent;color:#cccccc;font-size:0;position:relative;padding:0;flex:none}
    .layer.vsc-dock .mb::before{content:"\u25BE";font-size:11px;line-height:18px;display:block;text-align:center}
    .layer.vsc-dock .box.min .mb::before{content:"\u25B8"}
    .layer.vsc-dock .bd{padding:8px 12px 10px;max-height:none;overflow:visible;border-bottom:1px solid #2e2e2f;font-size:12px}
    .layer.vsc-dock .flag{font-size:24px}
    .layer.vsc-dock .cname{font-size:13px;color:#3794ff}
    .layer.vsc-dock .csub,.layer.vsc-dock .note,.layer.vsc-dock .netnote{font-size:11px;color:#858585}
    .layer.vsc-dock dt{color:#9a9a9a;font-size:11.5px}
    .layer.vsc-dock dd{color:#cccccc;font-size:11.5px}
    .layer.vsc-dock .tab{top:98px;right:12px;width:28px;height:26px;border-radius:2px;background:#252526;border:1px solid #3c3c3c;color:#9a9a9a;
      font:600 13px "Segoe UI",system-ui,sans-serif;box-shadow:none}
    .layer.vsc-dock .tab:hover{background:#37373d;color:#ffffff;border-color:#007acc;box-shadow:none;outline:none}
    .layer.vsc-dock.rside-open .tab{right:258px;background:#094771;border-color:#007acc;color:#ffffff}
    @media (max-width:760px){.layer.vsc-dock .sheet{width:min(248px,85vw)}.layer.vsc-dock.rside-open .tab{right:min(258px,calc(85vw + 10px))}}
  `;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);

  // Per-box positions (generated from the layout state; a constructable sheet because the page CSP blocks inline styles).
  const posSheet = new CSSStyleSheet();

  const st = {
    connected: false, connectedAt: 0, endedAt: 0,
    stats: { day: "", chats: 0, secs: 0 }
  };

  // ---------- network ping: a same-origin HEAD request to twostrangers.bd itself, nothing else ----------
  // No IP address is involved or shown anywhere here: this only times a round trip to the site's own server,
  // exactly like every normal page load already does, just repeated at a slow, steady pace while a chat is open.
  const PING_MAX = 24, PING_EVERY = 4000, PING_TIMEOUT = 3000;
  const net = { samples: [], timer: 0, running: false };
  const svgNS = "http://www.w3.org/2000/svg";

  function connType() {
    const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!c) return null;
    return { type: c.effectiveType || "", downlink: c.downlink, saveData: !!c.saveData };
  }

  async function pingOnce() {
    if (document.hidden) return; // tab in the background: skip this tick, don't spend battery/data
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), PING_TIMEOUT);
    const t0 = performance.now();
    let ms = null;
    try {
      await fetch(location.pathname + "?crxping=" + Math.round(t0), { method: "HEAD", cache: "no-store", signal: ac.signal });
      ms = performance.now() - t0;
    } catch (e) { ms = null; } // timeout, offline, or blocked: recorded as a dropped ping, never surfaced as an error
    clearTimeout(to);
    net.samples.push({ ms });
    if (net.samples.length > PING_MAX) net.samples.shift();
  }
  function startPing(settings) {
    if (net.running || !settings.netPing) return;
    net.running = true;
    const loop = async () => { if (!net.running) return; await pingOnce(); if (net.running) net.timer = setTimeout(loop, PING_EVERY); };
    loop();
  }
  function stopPing() { net.running = false; clearTimeout(net.timer); net.samples = []; }

  function pingStats() {
    const ok = net.samples.filter((s) => s.ms != null);
    const total = net.samples.length;
    const last = total ? net.samples[total - 1].ms : null;
    const avg = ok.length ? ok.reduce((a, b) => a + b.ms, 0) / ok.length : null;
    const jitter = ok.length > 1 ? Math.max(...ok.map((s) => s.ms)) - Math.min(...ok.map((s) => s.ms)) : null;
    const loss = total ? Math.round((1 - ok.length / total) * 100) : 0;
    return { last, avg, jitter, loss, total };
  }
  const LEVEL_LABEL = ["Offline", "Poor", "Fair", "Good", "Excellent"];
  function signalLevel(stat) {
    if (!navigator.onLine) return 0;
    if (!stat.total) return -1; // no sample yet: "measuring"
    if (stat.loss >= 60) return 0;
    if (stat.loss >= 20 || stat.last == null) return 1;
    if (stat.last < 90) return 4;
    if (stat.last < 180) return 3;
    if (stat.last < 350) return 2;
    return 1;
  }

  let settings = { ...CRX_DEFAULTS };
  let host, layer, sheetEl, qrSheetEl, tab, qrTab, V = {};
  let narrowOpen = false, narrowQrOpen = false; // sheet states on narrow windows (not saved: start closed every time)

  // ---------- boxes: layout state ----------
  // Default homes: Stranger + This chat + Quick replies stack in the gutter LEFT of the chat, Network + Today in the gutter RIGHT.
  // A dragged box gets an explicit pos [x,y] (px, viewport); double-click its header to send it home.
  const BOXES = [
    { id: "stranger", title: "Stranger", side: "l", group: "panel" },
    { id: "chat", title: "This chat", side: "l", group: "panel" },
    { id: "quick", title: "Quick replies", side: "l", group: "quick" },
    { id: "net", title: "Your network", side: "r", group: "panel" },
    { id: "today", title: "Today", side: "r", group: "panel" }
  ];
  const BOXW = 232, GAP = 12, QR_MIN_W = 200, QR_MAX_W = 560, QR_MIN_H = 140;
  const lay = {}; BOXES.forEach((b) => { lay[b.id] = { min: false, pos: null, size: null, z: 1 }; });
  const BOX = {};
  let zTop = 1, drag = null, rz = null, lastPos = "", isNarrow = false;
  let saveT = 0;
  function saveLay() { clearTimeout(saveT); saveT = setTimeout(() => chrome.storage.local.set({ crxBoxes: lay }), 150); }

  const $ = (id) => document.getElementById(id);
  const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const day = () => new Date().toISOString().slice(0, 10);

  // ---------- data ----------
  function country() {
    const pill = $("rc-cc");
    if (!pill || pill.hidden) return null;
    const flag = pill.querySelector(".flag");
    return { flag: flag ? flag.textContent : "", name: pill.textContent.replace(flag ? flag.textContent : "", "").replace(/^From\s+/i, "").trim() };
  }

  function interests() {
    // only the note's <b>: the same item also holds the site's "Try: ..." starter button
    for (const el of document.querySelectorAll("#rc-msgs .msg-it b")) {
      const m = el.textContent.match(/like[:\s]+(.+?)(?:\.|$)/i);
      if (m) return m[1].trim().slice(0, 80);
    }
    return "";
  }

  function saveStats() { chrome.storage.local.set({ crxStats: st.stats }); }
  function tickState() {
    const input = $("rc-text");
    const now = Date.now();
    const on = !!input && !input.disabled && !($("rc") || {}).hidden;
    if (on && !st.connected) { // new chat started
      st.connected = true; st.connectedAt = now; st.endedAt = 0;
      if (st.stats.day !== day()) st.stats = { day: day(), chats: 0, secs: 0 };
      st.stats.chats++; saveStats();
      startPing(settings);
    } else if (!on && st.connected) { // chat ended
      st.connected = false; st.endedAt = now;
      st.stats.secs += Math.round((now - st.connectedAt) / 1000); saveStats();
      stopPing();
    }
  }

  // ---------- UI ----------
  function row(dl, label, key) {
    const dt = document.createElement("dt"); dt.textContent = label;
    const dd = document.createElement("dd"); dd.textContent = "-";
    dl.append(dt, dd); V[key] = dd;
  }

  function drawSpark() {
    const w = 220, h = 36, pad = 2;
    const n = net.samples.length;
    if (!n) { V.sparkLine.setAttribute("d", ""); V.sparkArea.setAttribute("d", ""); V.sparkFails.textContent = ""; return; }
    const ok = net.samples.map((s) => s.ms).filter((v) => v != null);
    const max = Math.max(150, ...(ok.length ? ok : [0]));
    const stepX = (w - pad * 2) / Math.max(1, PING_MAX - 1);
    const pts = [];
    net.samples.forEach((s, i) => {
      if (s.ms == null) return;
      const x = pad + i * stepX, y = h - pad - (s.ms / max) * (h - pad * 2);
      pts.push([x, y]);
    });
    V.sparkLine.setAttribute("d", pts.length ? pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ") : "");
    V.sparkArea.setAttribute("d", pts.length
      ? `M${pts[0][0].toFixed(1)},${h - pad} L${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L")} L${pts[pts.length - 1][0].toFixed(1)},${h - pad} Z`
      : "");
    V.sparkFails.textContent = "";
    net.samples.forEach((s, i) => {
      if (s.ms != null) return;
      const x = pad + i * stepX;
      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", x); line.setAttribute("x2", x); line.setAttribute("y1", pad); line.setAttribute("y2", h - pad);
      line.setAttribute("class", "fail");
      V.sparkFails.appendChild(line);
    });
  }

  // One box = header (title, minimize button; drag handle) + body. Returns the body to fill.
  function makeBox(def) {
    const id = def.id;
    const el = document.createElement("section"); el.className = "box"; el.setAttribute("data-id", id);
    const hd = document.createElement("div"); hd.className = "hd"; hd.tabIndex = 0;
    hd.title = "Drag to move. Double-click to put back. Arrow keys also move it.";
    const h = document.createElement("h2"); h.textContent = def.title;
    const mb = document.createElement("button"); mb.type = "button"; mb.className = "mb";
    const body = document.createElement("div"); body.className = "bd";
    hd.append(h, mb); el.append(hd, body);
    BOX[id] = { el, hd, mb, body };

    mb.addEventListener("click", (e) => { e.stopPropagation(); lay[id].min = !lay[id].min; paintBox(id); layout(); saveLay(); });

    hd.addEventListener("click", (e) => {
      if (!isVscode() || e.target.closest("button")) return;
      lay[id].min = !lay[id].min; paintBox(id); saveLay();
    });

    hd.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || isNarrow || isVscode() || e.target.closest("button")) return;
      const r = el.getBoundingClientRect();
      drag = { id, dx: e.clientX - r.left, dy: e.clientY - r.top };
      lay[id].z = ++zTop;
      hd.setPointerCapture(e.pointerId); el.classList.add("drag"); e.preventDefault();
    });
    hd.addEventListener("pointermove", (e) => {
      if (!drag || drag.id !== id) return;
      lay[id].pos = [e.clientX - drag.dx, e.clientY - drag.dy];
      layout();
    });
    const end = () => { if (!drag || drag.id !== id) return; drag = null; el.classList.remove("drag"); saveLay(); };
    hd.addEventListener("pointerup", end);
    hd.addEventListener("pointercancel", end);
    hd.addEventListener("dblclick", (e) => {
      if (isNarrow || e.target.closest("button")) return;
      lay[id].pos = null; layout(); saveLay();
    });
    hd.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d || isNarrow || e.altKey || e.ctrlKey || e.metaKey) return;
      const r = el.getBoundingClientRect(), n = e.shiftKey ? 40 : 10;
      lay[id].pos = [r.left + d[0] * n, r.top + d[1] * n]; lay[id].z = ++zTop;
      e.preventDefault(); e.stopPropagation(); layout(); saveLay();
    });
    paintBox(id);
    return body;
  }
  function paintBox(id) {
    const b = BOX[id], min = lay[id].min;
    b.el.classList.toggle("min", min);
    b.mb.textContent = min ? "+" : "\u2013";
    b.mb.title = b.mb.ariaLabel = min ? "Expand" : "Minimize";
    b.mb.setAttribute("aria-expanded", String(!min));
  }

  function build() {
    host = document.createElement("div");
    host.id = "crx-panel";
    const root = host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet, posSheet];
    layer = document.createElement("div"); layer.className = "layer"; layer.hidden = true;
    layer.setAttribute("role", "complementary"); layer.setAttribute("aria-label", "Connection details");
    tab = document.createElement("button"); tab.className = "tab"; tab.textContent = "i"; tab.title = "Connection details";
    qrTab = document.createElement("button"); qrTab.className = "tab qrtab"; qrTab.title = qrTab.ariaLabel = "Quick replies";
    const qrSvg = document.createElementNS(svgNS, "svg");
    qrSvg.setAttribute("viewBox", "0 0 24 24"); qrSvg.setAttribute("aria-hidden", "true");
    const qrPath = document.createElementNS(svgNS, "path");
    qrPath.setAttribute("d", "M13 2L4 14h7l-1 8 9-12h-7l1-8z");
    qrPath.setAttribute("fill", "none"); qrPath.setAttribute("stroke", "currentColor");
    qrPath.setAttribute("stroke-width", "2.1"); qrPath.setAttribute("stroke-linejoin", "round");
    qrSvg.appendChild(qrPath); qrTab.appendChild(qrSvg);
    sheetEl = document.createElement("div"); sheetEl.className = "sheet";
    const vscRhd = document.createElement("div"); vscRhd.className = "vsc-rhd";
    const vscRtitle = document.createElement("span"); vscRtitle.textContent = "INSPECTOR";
    const vscRx = document.createElement("button"); vscRx.type = "button"; vscRx.className = "vsc-rx";
    vscRx.textContent = "\u00D7"; vscRx.title = vscRx.ariaLabel = "Close panel";
    vscRx.addEventListener("click", () => chrome.storage.sync.set({ panelOpen: false }));
    vscRhd.append(vscRtitle, vscRx);
    sheetEl.appendChild(vscRhd);
    qrSheetEl = document.createElement("div"); qrSheetEl.className = "qsheet";

    // box: Stranger (shown as "Copilot" in VS Code Inspector)
    let body = makeBox(BOXES[0]);
    V.strangerTitle = BOX.stranger.hd.querySelector("h2");
    const c = document.createElement("div"); c.className = "country";
    V.flag = document.createElement("span"); V.flag.className = "flag";
    const ct = document.createElement("div");
    V.cname = document.createElement("div"); V.cname.className = "cname";
    V.csub = document.createElement("div"); V.csub.className = "csub";
    ct.append(V.cname, V.csub); c.append(V.flag, ct);
    body.append(c);

    // box: This chat (status, timer, interests and this chat's message counts)
    body = makeBox(BOXES[1]);
    const dl1 = document.createElement("dl");
    row(dl1, "Status", "status"); row(dl1, "Typing", "typing"); row(dl1, "Chat time", "time"); row(dl1, "Interests", "int");
    row(dl1, "Sent", "sent"); row(dl1, "Received", "recv"); row(dl1, "Total messages", "total");
    body.append(dl1);

    // box: Quick replies (saved lines, drag-and-drop sort, one-click send)
    body = makeBox(BOXES[2]);
    V.qrList = document.createElement("div"); V.qrList.className = "qr-list";
    V.qrEmpty = document.createElement("div"); V.qrEmpty.className = "qr-empty";
    V.qrEmpty.textContent = "Save lines you type often. Click any line to send it immediately, or drag to reorder.";
    const qrForm = document.createElement("form"); qrForm.className = "qr-form";
    V.qrIn = document.createElement("input"); V.qrIn.className = "qr-in"; V.qrIn.type = "text";
    V.qrIn.placeholder = "Add a quick reply\u2026"; V.qrIn.maxLength = 500;
    V.qrIn.setAttribute("aria-label", "New quick reply");
    const qrAdd = document.createElement("button"); qrAdd.className = "qr-add"; qrAdd.type = "submit";
    qrAdd.textContent = "+"; qrAdd.title = qrAdd.ariaLabel = "Add quick reply";
    qrForm.append(V.qrIn, qrAdd);
    V.qrMsg = document.createElement("div"); V.qrMsg.className = "qr-msg"; V.qrMsg.hidden = true;
    qrForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = V.qrIn.value.trim();
      if (!text) return;
      saveQuick([...quickList(), text]);
      V.qrIn.value = "";
      V.qrIn.focus();
    });
    V.qrIn.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { V.qrIn.blur(); e.preventDefault(); e.stopPropagation(); }
    });
    const qrRz = document.createElement("div");
    qrRz.className = "qr-rz";
    qrRz.title = "Drag to resize \u00b7 Double-click to reset size";
    qrRz.setAttribute("aria-hidden", "true");
    qrRz.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || isNarrow) return;
      const boxEl = BOX.quick.el;
      const r = boxEl.getBoundingClientRect();
      rz = { sx: e.clientX, sy: e.clientY, w: r.width, h: r.height, left: r.left, top: r.top };
      lay.quick.z = ++zTop;
      qrRz.setPointerCapture(e.pointerId);
      boxEl.classList.add("resizing");
      e.preventDefault(); e.stopPropagation();
    });
    qrRz.addEventListener("pointermove", (e) => {
      if (!rz) return;
      const maxW = Math.min(QR_MAX_W, Math.max(QR_MIN_W, innerWidth - rz.left - 8));
      const maxH = Math.max(QR_MIN_H, innerHeight - rz.top - 10);
      const nw = Math.round(Math.max(QR_MIN_W, Math.min(maxW, rz.w + (e.clientX - rz.sx))));
      const nh = Math.round(Math.max(QR_MIN_H, Math.min(maxH, rz.h + (e.clientY - rz.sy))));
      lay.quick.size = [nw, nh];
      layout();
    });
    const endRz = () => {
      if (!rz) return;
      rz = null;
      BOX.quick.el.classList.remove("resizing");
      saveLay();
    };
    qrRz.addEventListener("pointerup", endRz);
    qrRz.addEventListener("pointercancel", endRz);
    qrRz.addEventListener("dblclick", (e) => {
      if (isNarrow) return;
      lay.quick.size = null;
      layout(); saveLay();
      e.stopPropagation();
    });
    body.append(V.qrList, V.qrEmpty, qrForm, V.qrMsg, qrRz);

    // box: Your network (signal bars, sparkline = live ping graph, and the numbers behind it)
    body = makeBox(BOXES[3]);
    const sigrow = document.createElement("div"); sigrow.className = "sigrow";
    V.sig = document.createElement("span"); V.sig.className = "sig l0";
    for (let i = 0; i < 4; i++) V.sig.appendChild(document.createElement("i"));
    V.sigLabel = document.createElement("span"); V.sigLabel.className = "netlabel";
    sigrow.append(V.sig, V.sigLabel);
    V.spark = document.createElementNS(svgNS, "svg");
    V.spark.setAttribute("class", "spark"); V.spark.setAttribute("viewBox", "0 0 220 36"); V.spark.setAttribute("preserveAspectRatio", "none");
    V.sparkArea = document.createElementNS(svgNS, "path"); V.sparkArea.setAttribute("class", "area");
    V.sparkLine = document.createElementNS(svgNS, "path"); V.sparkLine.setAttribute("class", "line");
    V.sparkFails = document.createElementNS(svgNS, "g");
    V.spark.append(V.sparkArea, V.sparkLine, V.sparkFails);
    const dlN = document.createElement("dl");
    row(dlN, "Ping", "ping"); row(dlN, "Avg ping", "pavg"); row(dlN, "Jitter", "jitter");
    row(dlN, "Packet loss", "loss"); row(dlN, "Network", "ntype"); row(dlN, "Online", "online");
    const netNote = document.createElement("div"); netNote.className = "netnote";
    netNote.textContent = "Ping is a same-origin request to twostrangers.bd itself - no other host, no IP shown.";
    body.append(sigrow, V.spark, dlN, netNote);

    // box: Today
    body = makeBox(BOXES[4]);
    const dl3 = document.createElement("dl");
    row(dl3, "Chats today", "today"); row(dl3, "Avg chat", "avgchat");
    const note = document.createElement("div"); note.className = "note";
    note.textContent = "Their IP and ISP are not available: the site never shares them.";
    body.append(dl3, note);

    BOXES.forEach((b) => (b.group === "quick" ? qrSheetEl : sheetEl).append(BOX[b.id].el));
    layer.append(sheetEl, qrSheetEl, tab, qrTab);
    root.append(layer);

    tab.addEventListener("click", () => {
      if (isVscode()) { chrome.storage.sync.set({ panelOpen: !settings.panelOpen }); return; }
      if (isNarrow) { narrowOpen = !narrowOpen; if (narrowOpen) narrowQrOpen = false; render(); }
      else chrome.storage.sync.set({ panelOpen: !settings.panelOpen });
    });
    qrTab.addEventListener("click", () => {
      if (isNarrow) { narrowQrOpen = !narrowQrOpen; if (narrowQrOpen) narrowOpen = false; render(); }
      else chrome.storage.sync.set({ quickOpen: !settings.quickOpen });
    });
    // Esc, or a tap outside, closes the narrow sheet
    // on window + stopPropagation: the site's own Esc (on document) means "Next stranger"
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && (narrowOpen || narrowQrOpen)) { narrowOpen = false; narrowQrOpen = false; render(); e.preventDefault(); e.stopPropagation(); }
    }, true);
    document.addEventListener("pointerdown", (e) => {
      if ((narrowOpen || narrowQrOpen) && !e.composedPath().includes(host)) { narrowOpen = false; narrowQrOpen = false; render(); }
    }, true);
    addEventListener("resize", () => render());
    addEventListener("online", render);
    addEventListener("offline", render);
    document.documentElement.appendChild(host); // not <body>: pager themes make body a containing block
  }

  // Is there room for floating boxes on BOTH sides of the chat column? (measured from the site's own chat box, so it also
  // fits the pager skin and the site's docked settings column.)
  // In VS Code the editor intentionally fills to the right edge, so keep boxes floating/draggable on desktop widths.
  function isVscode() { return document.documentElement.getAttribute("data-crx-theme") === "vscode"; }
  function chatRect() {
    const el = document.querySelector("#rc .rc-box");
    const r = el && el.getBoundingClientRect();
    return r && r.width > 0 ? r : null;
  }
  function roomOk(r) {
    if (!r) return false;
    if (isVscode()) return innerWidth >= 760;
    const need = BOXW + GAP + 8;
    return r.left >= need && innerWidth - r.right >= need;
  }

  // ---------- quick replies: storage, drag-and-drop reorder, one-click send ----------
  let qrDrag = null, qrMsgT = 0, lastQrJson = "";
  const quickList = () => Array.isArray(settings.quickReplies) ? settings.quickReplies.filter((s) => typeof s === "string" && s.trim()) : [];

  function saveQuick(next) {
    const clean = next.map((s) => s.trim()).filter(Boolean);
    settings.quickReplies = clean;
    chrome.storage.sync.set({ quickReplies: clean });
    renderQuick();
    layout();
  }

  function showQrMsg(text, warn) {
    if (!V.qrMsg) return;
    clearTimeout(qrMsgT);
    V.qrMsg.textContent = text;
    V.qrMsg.classList.toggle("warn", !!warn);
    V.qrMsg.hidden = !text;
    if (text) qrMsgT = setTimeout(() => { V.qrMsg.hidden = true; layout(); }, 2000);
    layout();
  }

  function findChatInput() {
    for (const id of ["rc-text", "dm-text"]) {
      const el = $(id);
      if (el && !el.disabled && el.offsetParent !== null) return el;
    }
    return null;
  }

  function sendQuickReply(text, rowEl) {
    const el = findChatInput();
    if (!el) {
      rowEl.classList.add("err");
      setTimeout(() => rowEl.classList.remove("err"), 500);
      showQrMsg("Connect to a stranger to send.", true);
      return;
    }
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (setter) setter.call(el, text); else el.value = text;
    el.dispatchEvent(new Event("input", { bubbles: true }));

    const form = el.form || el.closest("form");
    const sendBtn = (form && form.querySelector('button[type="submit"], .send, #rc-send, #dm-send'))
      || document.querySelector("#rc-send, #rc .send");
    if (sendBtn && !sendBtn.disabled) sendBtn.click();
    else if (form) {
      if (form.requestSubmit) form.requestSubmit();
      else form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    } else {
      el.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    }
    rowEl.classList.add("sent");
    setTimeout(() => rowEl.classList.remove("sent"), 450);
    if (isNarrow && narrowQrOpen) { narrowQrOpen = false; render(); }
    if (!el.disabled) el.focus({ preventScroll: true });
  }

  function clearDropMarks() {
    if (!V.qrList) return;
    V.qrList.querySelectorAll(".qr-row").forEach((r) => r.classList.remove("drop-before", "drop-after"));
  }

  function renderQuick() {
    if (!V.qrList) return;
    const items = quickList();
    const json = JSON.stringify(items);
    if (json === lastQrJson) return;
    lastQrJson = json;
    V.qrList.textContent = "";
    V.qrEmpty.hidden = items.length > 0;
    items.forEach((text, i) => {
      const r = document.createElement("div");
      r.className = "qr-row";
      r.draggable = true;
      r.dataset.idx = String(i);

      const grip = document.createElement("span");
      grip.className = "qr-grip";
      grip.textContent = "\u283F";
      grip.title = "Drag to reorder";
      grip.setAttribute("aria-hidden", "true");

      const send = document.createElement("button");
      send.type = "button";
      send.className = "qr-send";
      send.textContent = text;
      send.title = `${text}\n(Click to send · Drag to reorder)`;
      send.addEventListener("click", () => sendQuickReply(text, r));
      send.addEventListener("keydown", (e) => {
        if (!e.altKey || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
        const j = i + (e.key === "ArrowUp" ? -1 : 1);
        if (j < 0 || j >= items.length) return;
        e.preventDefault(); e.stopPropagation();
        const next = [...items];
        [next[i], next[j]] = [next[j], next[i]];
        saveQuick(next);
        V.qrList.querySelectorAll(".qr-send")[j]?.focus();
      });

      const del = document.createElement("button");
      del.type = "button";
      del.className = "qr-del";
      del.textContent = "\u00D7";
      del.title = del.ariaLabel = "Delete";
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        const next = [...items];
        next.splice(i, 1);
        saveQuick(next);
      });

      r.addEventListener("dragstart", (e) => {
        if (e.target.closest(".qr-del")) { e.preventDefault(); return; }
        qrDrag = i;
        r.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(i));
      });
      r.addEventListener("dragover", (e) => {
        if (qrDrag == null || qrDrag === i) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const rect = r.getBoundingClientRect();
        const after = e.clientY >= rect.top + rect.height / 2;
        clearDropMarks();
        r.classList.add(after ? "drop-after" : "drop-before");
      });
      r.addEventListener("dragleave", (e) => {
        if (!r.contains(e.relatedTarget)) r.classList.remove("drop-before", "drop-after");
      });
      r.addEventListener("drop", (e) => {
        if (qrDrag == null || qrDrag === i) return;
        e.preventDefault();
        const rect = r.getBoundingClientRect();
        const after = e.clientY >= rect.top + rect.height / 2;
        const next = [...items];
        const [moved] = next.splice(qrDrag, 1);
        let to = after ? i + 1 : i;
        if (qrDrag < to) to--;
        next.splice(to, 0, moved);
        qrDrag = null;
        clearDropMarks();
        saveQuick(next);
      });
      r.addEventListener("dragend", () => {
        qrDrag = null;
        r.classList.remove("dragging");
        clearDropMarks();
      });

      r.append(grip, send, del);
      V.qrList.append(r);
    });
  }

  // Place every box: default ones stack in their gutter (reflowing when one is minimized or moved), dragged ones sit at pos.
  function layout() {
    if (isVscode()) {
      if (lastPos) { lastPos = ""; posSheet.replaceSync(""); }
      return;
    }
    const r = chatRect();
    let css = "";
    if (!isNarrow && r) {
      const y = { l: 14, r: 58 }; // right column starts below the "i" tab
      const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
      BOXES.forEach((d) => {
        const el = BOX[d.id].el;
        const wrap = d.group === "quick" ? qrSheetEl : sheetEl;
        if (el.hidden || wrap.hidden) return;
        const L = lay[d.id];
        const isQ = d.id === "quick";
        const w = (isQ && L.size) ? clamp(L.size[0], QR_MIN_W, Math.min(QR_MAX_W, innerWidth - 16)) : BOXW;
        let x, yy;
        if (L.pos) { x = clamp(L.pos[0], 0, Math.max(0, innerWidth - w)); yy = clamp(L.pos[1], 0, innerHeight - 34); }
        else {
          x = d.side === "l" ? Math.max(8, r.left - GAP - w) : Math.min(innerWidth - w, r.right + GAP);
          yy = y[d.side]; y[d.side] += el.offsetHeight + 10;
        }
        let extra = "";
        if (isQ) {
          const maxH = Math.max(QR_MIN_H, Math.round(innerHeight - yy - 12));
          extra = `;width:${Math.round(w)}px;max-height:${maxH}px`;
          if (!L.min && L.size) extra += `;height:${Math.round(clamp(L.size[1], QR_MIN_H, maxH))}px`;
        }
        css += `.box[data-id="${d.id}"]{left:${Math.round(x)}px;top:${Math.round(yy)}px;z-index:${L.z || 1}${extra}}`;
      });
    }
    if (css !== lastPos) { lastPos = css; posSheet.replaceSync(css); }
  }

  function render() {
    tickState();
    const chat = $("rc");
    const vsc = isVscode();
    const wantPanel = !!settings.showPanel;
    // In VS Code theme, Quick Replies are docked inside the Explorer sidebar's OUTLINE accordion (vscode.js).
    const wantQuick = !!settings.showQuick && !vsc;
    layer.hidden = !((wantPanel || wantQuick) && chat && !chat.hidden);
    if (layer.hidden) {
      document.documentElement.removeAttribute("data-crx-vsc-rside");
      return;
    }
    tab.hidden = !wantPanel;
    qrTab.hidden = !wantQuick;
    BOXES.forEach((d) => { BOX[d.id].el.hidden = d.group === "quick" ? !wantQuick : !wantPanel; });
    const pager = (document.documentElement.getAttribute("data-crx-theme") || "").startsWith("pager");
    // With the site's settings column showing (non-pager), the right edge is taken: put the compact tab left of it.
    const sideOn = !pager && document.body.classList.contains("set-docked");
    isNarrow = !vsc && !roomOk(chatRect());
    layer.classList.toggle("vsc-dock", vsc);
    layer.classList.toggle("narrow", isNarrow);
    layer.classList.toggle("side", isNarrow && sideOn);
    sheetEl.hidden = !wantPanel || (vsc ? !settings.panelOpen : (isNarrow ? !narrowOpen : !settings.panelOpen));
    qrSheetEl.hidden = !wantQuick || (isNarrow ? !narrowQrOpen : !settings.quickOpen);
    const rsideOpen = vsc && !sheetEl.hidden;
    layer.classList.toggle("rside-open", rsideOpen);
    if (rsideOpen) document.documentElement.setAttribute("data-crx-vsc-rside", "1");
    else document.documentElement.removeAttribute("data-crx-vsc-rside");
    if (sheetEl.hidden) { if (!qrSheetEl.hidden) layout(); return; }
    const now = Date.now();
    const cc = country();
    if (V.strangerTitle) V.strangerTitle.textContent = vsc ? "Copilot" : "Stranger";
    // The site only shows a country when it differs from yours; otherwise (same or unknown) fall back to Bangladesh.
    V.flag.textContent = cc ? cc.flag : "\u{1F1E7}\u{1F1E9}";
    V.cname.textContent = cc ? cc.name : "Bangladesh";
    V.csub.textContent = cc ? (vsc ? "Copilot's country" : "Stranger's country") : "Default: same as yours, or unknown";
    const status = $("rc-status");
    V.status.textContent = "";
    const dot = document.createElement("span"); dot.className = "dot" + (st.connected ? " on" : "");
    let statusTxt = status ? status.textContent.replace(/\.+$/, "") : "-";
    if (vsc) statusTxt = statusTxt.replace(/\b(?:a|the)\s+stranger\b/gi, "Copilot").replace(/\bstrangers?\b/gi, "Copilot");
    V.status.append(dot, document.createTextNode(statusTxt));
    V.typing.textContent = $("rc-typing") && !$("rc-typing").hidden ? "yes" : "no";
    const t = st.connected ? now - st.connectedAt : st.endedAt ? st.endedAt - st.connectedAt : 0;
    V.time.textContent = st.connectedAt ? mmss(t) + (st.connected ? "" : " (ended)") : "-";
    V.int.textContent = interests() || "-";
    // This chat's message counts, read from the list the site draws (it holds only the current chat; failed and blocked sends excluded).
    const list = $("rc-msgs");
    const sent = list ? list.querySelectorAll(":scope > .msg-me:not(.is-failed):not(.is-stopped)").length : 0;
    const recv = list ? list.querySelectorAll(":scope > .msg-them").length : 0;
    V.sent.textContent = sent; V.recv.textContent = recv; V.total.textContent = sent + recv;

    const stat = pingStats();
    const lvl = signalLevel(stat);
    V.sig.className = "sig l" + Math.max(lvl, 0);
    V.sigLabel.textContent = lvl === -1 ? "Measuring\u2026" : LEVEL_LABEL[lvl];
    V.ping.textContent = stat.last != null ? Math.round(stat.last) + " ms" : stat.total ? "timeout" : "-";
    V.pavg.textContent = stat.avg != null ? Math.round(stat.avg) + " ms" : "-";
    V.jitter.textContent = stat.avg != null && stat.jitter != null ? "\u00b1" + Math.round(stat.jitter) + " ms" : "-";
    V.loss.textContent = stat.total ? stat.loss + "%" : "-";
    const ctype = connType();
    V.ntype.textContent = ctype ? [ctype.type && ctype.type.toUpperCase(), ctype.downlink != null ? ctype.downlink + " Mbps" : null].filter(Boolean).join(", ") || "-" : "-";
    V.online.textContent = navigator.onLine ? "yes" : "no";
    drawSpark();

    V.today.textContent = st.stats.chats;
    V.avgchat.textContent = st.stats.chats ? mmss((st.stats.secs / st.stats.chats) * 1000) : "-";
    layout(); // after the values are in: box heights decide how the default stacks flow
  }

  function load(s) {
    settings = { ...CRX_DEFAULTS, ...s };
    if (st.connected) { if (settings.netPing) startPing(settings); else stopPing(); }
    if (V.qrList) renderQuick();
    if (layer) render();
  }

  function start() {
    build();
    chrome.storage.sync.get(CRX_DEFAULTS, load);
    chrome.storage.local.get({ crxStats: st.stats, crxBoxes: {} }, (r) => {
      st.stats = r.crxStats; if (st.stats.day !== day()) st.stats = { day: day(), chats: 0, secs: 0 };
      BOXES.forEach((d) => {
        const v = r.crxBoxes && r.crxBoxes[d.id]; if (!v) return;
        lay[d.id].min = !!v.min;
        lay[d.id].pos = Array.isArray(v.pos) && v.pos.length === 2 && v.pos.every(Number.isFinite) ? v.pos : null;
        lay[d.id].size = Array.isArray(v.size) && v.size.length === 2 && v.size.every(Number.isFinite) ? v.size : null;
        lay[d.id].z = Number.isFinite(v.z) ? v.z : 1; zTop = Math.max(zTop, lay[d.id].z);
        paintBox(d.id);
      });
      render();
    });
    chrome.storage.onChanged.addListener(() => chrome.storage.sync.get(CRX_DEFAULTS, load));
    setInterval(render, 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
