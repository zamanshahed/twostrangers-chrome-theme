// Right-hand "connection details" panel, shown while the chat screen is open.
// Everything here is read from what the page already shows (country pill, status, typing), measured
// locally (chat timer), or a same-origin HEAD ping to twostrangers.bd itself (no other host, ever).
// The site never exposes the other person's IP / ISP, so none is shown, and the network section below
// measures only *your* link to the site's own server, never anyone's IP address.
(() => {
  const CSS = `
    :host{all:initial}
    *{box-sizing:border-box}
    .wrap{position:fixed;right:14px;top:14px;z-index:2147483647;font:13px/1.35 var(--font,ui-monospace,Consolas,monospace);color:var(--ink,#eee)}
    .wrap[hidden]{display:none}
    .tab{position:absolute;right:0;top:0;width:34px;height:34px;border:1px solid var(--line,#555);background:var(--card,#111);color:var(--green,#3f3);
      cursor:pointer;font:700 15px var(--font,monospace);border-radius:var(--radius,8px);padding:0}
    .tab{transition:transform .15s ease,box-shadow .2s ease}
    .tab:hover{box-shadow:0 0 14px color-mix(in srgb,var(--green,#3f3) 60%,transparent)}
    .tab:active{transform:scale(.9)}
    .tab:hover,.tab:focus-visible{outline:2px solid var(--green,#3f3);outline-offset:2px}
    .panel{width:244px;max-height:calc(100vh - 28px);overflow:auto;margin-right:42px;background:var(--card,#111);border:1px solid var(--line,#444);
      border-radius:var(--radius,10px);box-shadow:var(--shadow-big,0 8px 30px #0008);padding:10px 12px 12px}
    .panel[hidden]{display:none}
    .panel{animation:crxP-in .18s cubic-bezier(.2,.9,.3,1) both}
    @keyframes crxP-in{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}
    .dot.on{animation:crxP-pulse 1.6s ease-in-out infinite}
    @keyframes crxP-pulse{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--green-2,#3f3) 55%,transparent)}50%{box-shadow:0 0 0 4px color-mix(in srgb,var(--green-2,#3f3) 0%,transparent)}}
    @media (prefers-reduced-motion:reduce){.panel{animation:none}.tab{transition:none}.dot.on{animation:none}}
    h2{margin:0 0 8px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#999);font-weight:700}
    h3{margin:0 0 6px;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#999);font-weight:700}
    .country{display:flex;align-items:center;gap:10px;padding:8px;margin-bottom:8px;border:1px solid var(--line,#444);background:var(--soft,#0003)}
    .flag{font:34px/1 "CRX Flags","Segoe UI Emoji","Apple Color Emoji",sans-serif}
    .cname{font-weight:700;font-size:15px;color:var(--green-2,var(--green,#3f3))}
    .csub{color:var(--muted,#999);font-size:11px}
    dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:3px 10px}
    dt{color:var(--muted,#999)}
    dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
    hr{border:0;border-top:1px dashed var(--line,#444);margin:8px 0}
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
    /* Narrow windows: no side column. A small edge tab opens the details as a sheet between the header and the composer. */
    .wrap.narrow{right:0;top:0}
    .wrap.narrow .tab{position:fixed;right:0;top:46%;width:30px;height:40px;border-right:0;border-radius:8px 0 0 8px;opacity:.9}
    .wrap.narrow.side .tab{right:336px}
    .wrap.narrow.side .panel{right:344px}
    .wrap.narrow .panel{position:fixed;left:8px;right:8px;top:74px;width:auto;max-width:440px;margin:0 auto;max-height:calc(100vh - 160px);max-height:calc(100dvh - 160px)}
    :host-context(html[data-crx-theme^="pager"]) .panel{border-radius:10px;border-width:3px;box-shadow:0 0 0 4px #17191d,0 0 0 6px #3b3e46,0 10px 30px #0008}
  `;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(CSS);

  // While the panel is open on a wide window, move the chat column left so the panel never covers messages.
  const pageSheet = new CSSStyleSheet();
  pageSheet.replaceSync('html[data-crx-panel]:not([data-crx-theme^="pager"]) #rc{left:56px !important;right:304px !important;}');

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
  let host, wrap, tab, panel, V = {};
  let narrowOpen = false; // sheet state on narrow windows (not saved: it starts closed every time)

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
    const el = document.querySelector("#rc-msgs .msg-it");
    if (!el) return "";
    const m = el.textContent.match(/like[:\s]+(.+?)(?:\.|$)/i);
    return m ? m[1].trim().slice(0, 80) : "";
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

  function build() {
    host = document.createElement("div");
    host.id = "crx-panel";
    const root = host.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet];
    wrap = document.createElement("div"); wrap.className = "wrap"; wrap.hidden = true;
    wrap.setAttribute("role", "complementary"); wrap.setAttribute("aria-label", "Connection details");
    tab = document.createElement("button"); tab.className = "tab"; tab.textContent = "i"; tab.title = "Connection details";
    panel = document.createElement("div"); panel.className = "panel";

    const h = document.createElement("h2"); h.textContent = "Connection details";
    const c = document.createElement("div"); c.className = "country";
    V.flag = document.createElement("span"); V.flag.className = "flag";
    const ct = document.createElement("div");
    V.cname = document.createElement("div"); V.cname.className = "cname";
    V.csub = document.createElement("div"); V.csub.className = "csub";
    ct.append(V.cname, V.csub); c.append(V.flag, ct);

    const dl1 = document.createElement("dl");
    row(dl1, "Status", "status"); row(dl1, "Typing", "typing"); row(dl1, "Chat time", "time"); row(dl1, "Interests", "int");

    // network section: signal bars, sparkline (live ping graph), and the numbers behind it
    const netSec = document.createElement("div");
    const h3 = document.createElement("h3"); h3.textContent = "Your network";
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
    netSec.append(h3, sigrow, V.spark, dlN, netNote);

    const dl3 = document.createElement("dl");
    row(dl3, "Chats today", "today"); row(dl3, "Avg chat", "avgchat");
    const note = document.createElement("div"); note.className = "note";
    note.textContent = "Their IP and ISP are not available: the site never shares them.";
    panel.append(h, c, dl1, document.createElement("hr"), netSec, document.createElement("hr"), dl3, note);
    wrap.append(panel, tab);
    root.append(wrap);

    tab.addEventListener("click", () => {
      if (wrap.classList.contains("narrow")) { narrowOpen = !narrowOpen; render(); }
      else chrome.storage.sync.set({ panelOpen: !settings.panelOpen });
    });
    // Esc, or a tap outside, closes the narrow sheet
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && narrowOpen) { narrowOpen = false; render(); } }, true);
    document.addEventListener("pointerdown", (e) => { if (narrowOpen && !e.composedPath().includes(host)) { narrowOpen = false; render(); } }, true);
    addEventListener("resize", () => render());
    addEventListener("online", render);
    addEventListener("offline", render);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, pageSheet];
    document.documentElement.appendChild(host); // not <body>: pager themes make body a containing block
  }

  function render() {
    tickState();
    const chat = $("rc");
    wrap.hidden = !(settings.showPanel && chat && !chat.hidden);
    // Side column only when there is room: the pager skin is 460px wide in the middle, so it needs more space.
    const pager = (document.documentElement.getAttribute("data-crx-theme") || "").startsWith("pager");
    // With the site's settings column showing (non-pager), the right edge is taken: use the compact tab/sheet, left of it.
    const sideOn = !pager && !!settings.sideOpen && document.body.classList.contains("set-docked");
    const narrow = sideOn || innerWidth < (pager ? 1100 : 1000);
    wrap.classList.toggle("narrow", narrow);
    wrap.classList.toggle("side", sideOn);
    panel.hidden = narrow ? !narrowOpen : !settings.panelOpen;
    const shift = !narrow && !wrap.hidden && !panel.hidden;
    document.documentElement.toggleAttribute("data-crx-panel", shift);
    if (wrap.hidden || panel.hidden) return;
    const now = Date.now();
    const cc = country();
    // The site only shows a country when it differs from yours; otherwise (same or unknown) fall back to Bangladesh.
    V.flag.textContent = cc ? cc.flag : "\u{1F1E7}\u{1F1E9}";
    V.cname.textContent = cc ? cc.name : "Bangladesh";
    V.csub.textContent = cc ? "Stranger's country" : "Default: same as yours, or unknown";
    const status = $("rc-status");
    V.status.textContent = "";
    const dot = document.createElement("span"); dot.className = "dot" + (st.connected ? " on" : "");
    V.status.append(dot, document.createTextNode(status ? status.textContent.replace(/\.+$/, "") : "-"));
    V.typing.textContent = $("rc-typing") && !$("rc-typing").hidden ? "yes" : "no";
    const t = st.connected ? now - st.connectedAt : st.endedAt ? st.endedAt - st.connectedAt : 0;
    V.time.textContent = st.connectedAt ? mmss(t) + (st.connected ? "" : " (ended)") : "-";
    V.int.textContent = interests() || "-";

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
  }

  function load(s) {
    settings = { ...CRX_DEFAULTS, ...s };
    if (st.connected) { if (settings.netPing) startPing(settings); else stopPing(); }
    if (wrap) render();
  }

  function start() {
    build();
    chrome.storage.sync.get(CRX_DEFAULTS, load);
    chrome.storage.local.get({ crxStats: st.stats }, (r) => { st.stats = r.crxStats; if (st.stats.day !== day()) st.stats = { day: day(), chats: 0, secs: 0 }; });
    chrome.storage.onChanged.addListener(() => chrome.storage.sync.get(CRX_DEFAULTS, load));
    setInterval(render, 1000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
