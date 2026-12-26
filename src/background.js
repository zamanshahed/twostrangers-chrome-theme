// Background service worker:
// 1. Opens/refocuses a dedicated popup window for pager themes ("Open as separate window").
// 2. Checks GitHub README.md (falling back to src/manifest.json) at most once every 12 hours
//    to notify the user gracefully when a newer version is published.
const RAW_BASE = "https://raw.githubusercontent.com/zamanshahed/twostrangers-chrome-theme/main";
const REPO_UPDATE_URL = "https://github.com/zamanshahed/twostrangers-chrome-theme#updating";
const CHECK_EVERY_MS = 12 * 60 * 60 * 1000;

function parseSemver(v) {
  const m = String(v || "").match(/(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
function isNewer(remote, local) {
  const r = parseSemver(remote), l = parseSemver(local);
  if (!r || !l) return false;
  for (let i = 0; i < 3; i++) {
    if (r[i] !== l[i]) return r[i] > l[i];
  }
  return false;
}

async function fetchRemoteVersion() {
  try {
    const res = await fetch(`${RAW_BASE}/README.md`, { cache: "no-store" });
    if (res.ok) {
      const txt = await res.text();
      const m = txt.match(/crx-version:\s*(\d+\.\d+\.\d+)/i) || txt.match(/Latest version[^0-9]*(\d+\.\d+\.\d+)/i);
      if (m) return m[1];
    }
  } catch (e) {}
  try {
    const res = await fetch(`${RAW_BASE}/src/manifest.json`, { cache: "no-store" });
    if (res.ok) {
      const j = await res.json();
      if (j && j.version) return String(j.version);
    }
  } catch (e) {}
  return null;
}

async function checkForUpdate(force) {
  const current = chrome.runtime.getManifest().version;
  const { crxUpdate } = await chrome.storage.local.get({ crxUpdate: {} });
  const prev = crxUpdate || {};
  const now = Date.now();
  let latest = prev.latest || current;
  let checkedAt = prev.checkedAt || 0;

  if (force || !checkedAt || now - checkedAt >= CHECK_EVERY_MS) {
    const fetched = await fetchRemoteVersion();
    checkedAt = now;
    if (fetched) latest = fetched;
  }

  const next = {
    checkedAt,
    latest,
    current,
    available: isNewer(latest, current),
    dismissed: prev.dismissed || "",
    url: REPO_UPDATE_URL
  };
  await chrome.storage.local.set({ crxUpdate: next });
  return next;
}

chrome.runtime.onInstalled.addListener(() => { checkForUpdate(true); });
chrome.runtime.onStartup.addListener(() => { checkForUpdate(false); });

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return;
  if (msg.type === "crxCheckUpdate") {
    checkForUpdate(!!msg.force).then((info) => sendResponse(info)).catch(() => sendResponse(null));
    return true;
  }
  if (msg.type !== "crxOpenPagerWindow") return;
  (async () => {
    const { pagerWindowId } = await chrome.storage.session.get("pagerWindowId");
    if (pagerWindowId) {
      try {
        await chrome.windows.update(pagerWindowId, { focused: true });
        sendResponse({ ok: true, reused: true });
        return;
      } catch (e) { /* that window is gone: fall through and open a new one */ }
    }
    const win = await chrome.windows.create({
      url: "https://twostrangers.bd/",
      type: "popup",
      width: Math.max(360, Math.min(1200, msg.width || 460)),
      height: Math.max(500, Math.min(1400, msg.height || 820))
    });
    await chrome.storage.session.set({ pagerWindowId: win.id });
    sendResponse({ ok: true, reused: false });
  })();
  return true; // keep the message channel open for the async sendResponse above
});

chrome.windows.onRemoved.addListener(async (id) => {
  const { pagerWindowId } = await chrome.storage.session.get("pagerWindowId");
  if (id === pagerWindowId) chrome.storage.session.remove("pagerWindowId");
});
