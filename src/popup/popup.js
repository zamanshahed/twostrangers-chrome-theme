const list = document.getElementById("list");
const verEl = document.getElementById("ver");
const updBox = document.getElementById("upd");
const updV = document.getElementById("upd-v");
const updGo = document.getElementById("upd-go");
const updX = document.getElementById("upd-x");
if (verEl && chrome.runtime && chrome.runtime.getManifest) {
  verEl.textContent = "v" + chrome.runtime.getManifest().version;
}
if (chrome.runtime && chrome.runtime.sendMessage) {
  chrome.runtime.sendMessage({ type: "crxCheckUpdate" }, (info) => {
    if (!info || !info.available || info.dismissed === info.latest) return;
    updV.textContent = "v" + info.latest;
    if (info.url) updGo.href = info.url;
    updBox.hidden = false;
    updX.addEventListener("click", () => {
      updBox.hidden = true;
      chrome.storage.local.set({ crxUpdate: { ...info, dismissed: info.latest } });
    });
  });
}
const sc = document.getElementById("sc");
const af = document.getElementById("af");
const ac = document.getElementById("ac");
const ti = document.getElementById("ti");
const crt = document.getElementById("crt");
const bg = document.getElementById("bg");
const sw = document.getElementById("sw");
const pn = document.getElementById("pn");
const qr = document.getElementById("qr");
const np = document.getElementById("np");
const fontSel = document.getElementById("font");
const scaleSel = document.getElementById("scale");
const pagerSizeSel = document.getElementById("pagerSize");
const vscodeTplSel = document.getElementById("vscodeTpl");
const binds = document.querySelectorAll(".bind button");
let keys = { ...CRX_DEFAULTS.keys };

chrome.storage.sync.get(CRX_DEFAULTS, (s) => {
  keys = { ...CRX_DEFAULTS.keys, ...(s.keys || {}) };
  const groups = {};
  for (const [id, t] of Object.entries(CRX_THEMES)) (groups[t.group] ||= []).push([id, t]);
  for (const [g, items] of Object.entries(groups)) {
    list.insertAdjacentHTML("beforeend", `<h2>${g}</h2>`);
    for (const [id, t] of items) {
      const row = document.createElement("label");
      row.className = "row";
      const v = t.vars;
      const sw = v ? `<span class="sw" style="background:linear-gradient(135deg,${v.bg} 50%,${v.green} 50%)"></span>` : `<span class="sw" style="background:#eef5f1"></span>`;
      row.innerHTML = `<input type="radio" name="theme" value="${id}"${id === s.theme ? " checked" : ""}> ${sw} ${t.label}`;
      list.appendChild(row);
    }
  }
  sc.checked = s.shortcutsEnabled;
  af.checked = s.autoFocus;
  ac.checked = s.autoCap;
  ti.checked = s.typeIncoming !== false;
  crt.checked = s.crt;
  bg.checked = s.bgFx;
  sw.checked = s.showSwitcher;
  pn.checked = s.showPanel;
  qr.checked = s.showQuick;
  np.checked = s.netPing;
  fontSel.value = s.font;
  scaleSel.value = String(s.textScale);
  pagerSizeSel.value = s.pagerSize;
  vscodeTplSel.value = s.vscodeTemplate || "react";
  paint();
});

function paint() { binds.forEach((b) => { b.textContent = keys[b.dataset.k] || "(none)"; b.classList.remove("rec"); }); }
const save = () => chrome.storage.sync.set({ keys });

list.addEventListener("change", (e) => chrome.storage.sync.set({ theme: e.target.value }));
sc.addEventListener("change", () => chrome.storage.sync.set({ shortcutsEnabled: sc.checked }));
af.addEventListener("change", () => chrome.storage.sync.set({ autoFocus: af.checked }));
ac.addEventListener("change", () => chrome.storage.sync.set({ autoCap: ac.checked }));
ti.addEventListener("change", () => chrome.storage.sync.set({ typeIncoming: ti.checked }));
crt.addEventListener("change", () => chrome.storage.sync.set({ crt: crt.checked }));
bg.addEventListener("change", () => chrome.storage.sync.set({ bgFx: bg.checked }));
fontSel.addEventListener("change", () => chrome.storage.sync.set({ font: fontSel.value }));
scaleSel.addEventListener("change", () => chrome.storage.sync.set({ textScale: Number(scaleSel.value) }));
pagerSizeSel.addEventListener("change", () => chrome.storage.sync.set({ pagerSize: pagerSizeSel.value, pagerW: 0 }));
vscodeTplSel.addEventListener("change", () => chrome.storage.sync.set({ vscodeTemplate: vscodeTplSel.value }));
pn.addEventListener("change", () => chrome.storage.sync.set({ showPanel: pn.checked }));
qr.addEventListener("change", () => chrome.storage.sync.set({ showQuick: qr.checked }));
np.addEventListener("change", () => chrome.storage.sync.set({ netPing: np.checked }));
sw.addEventListener("change", () => chrome.storage.sync.set({ showSwitcher: sw.checked }));

binds.forEach((b) => b.addEventListener("click", () => {
  paint();
  b.classList.add("rec");
  b.textContent = "press keys…";
  const onKey = (e) => {
    e.preventDefault();
    if (e.key === "Escape") { done(); return; }
    if (e.key === "Delete" || e.key === "Backspace") { keys[b.dataset.k] = ""; save(); done(); return; }
    const c = crxCombo(e);
    if (!c) return; // lone modifier: keep waiting
    keys[b.dataset.k] = c;
    save();
    done();
  };
  const done = () => { document.removeEventListener("keydown", onKey, true); paint(); };
  document.addEventListener("keydown", onKey, true);
}));
