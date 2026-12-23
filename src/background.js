// Opens, or refocuses, one dedicated popup window for the site - used by the switcher panel's
// "Open as separate window" button (shown only while a pager theme is active). A popup-type window has no
// tab strip, which is what makes it feel like its own little device rather than another browser tab.
// No extra manifest permission is needed: chrome.windows is available to any extension already.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== "crxOpenPagerWindow") return;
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
