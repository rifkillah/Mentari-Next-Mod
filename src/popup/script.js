// Cross-browser API (Chrome/Edge/Brave/Opera: chrome, Firefox: browser/chrome)
const api = globalThis.browser ?? globalThis.chrome;

const runBtn = document.getElementById("runToken");
const statusEl = document.getElementById("status");

function setStatus(text) {
  if (statusEl) statusEl.textContent = text || "";
}

runBtn.addEventListener("click", async () => {
  setStatus("");
  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      setStatus("Tab aktif tidak ditemukan.");
      return;
    }

    await api.scripting.executeScript({
      target: { tabId: tab.id },
      // Tanpa `world: "MAIN"` agar didukung semua browser (Firefox < 128 juga).
      // Script ini berbagi isolated world dengan content script, jadi
      // window.toggleTokenPopup dan event selalu bisa dijangkau.
      func: () => {
        if (typeof window.toggleTokenPopup === "function") {
          window.toggleTokenPopup();
        } else {
          window.dispatchEvent(new CustomEvent("mentari-toggle-popup"));
          document.dispatchEvent(new CustomEvent("mentari-toggle-popup"));
        }
      },
    });
  } catch (err) {
    setStatus("Buka halaman MENTARI dulu.");
    console.warn("[Mentari] Gagal menjalankan token:", err);
  }
});
