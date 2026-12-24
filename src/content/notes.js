// Catatan Pribadi per Mata Kuliah (dari Mentari Enhancer)
(() => {
  if (window.location.href === "https://mentari.unpam.ac.id/login") return;

  const STYLE_ID = "catatan-mentari-styles";
  const CONTAINER_ID = "catatan-mentari-container";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const styleElement = document.createElement("style");
    styleElement.id = STYLE_ID;
    styleElement.textContent = `
      #catatan-mentari-container { background-color: #2a2a2a; border: 1px solid #444; border-radius: 8px; padding: 15px; margin-top: 20px; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.2); color: #f0f0f0; }
      #catatan-mentari-container h3 { margin-top: 0; color: #f0f0f0; border-bottom: 1px solid #444; padding-bottom: 10px; font-size: 16px; }
      #catatan-mentari-textarea { width: 100%; min-height: 120px; box-sizing: border-box; background-color: #1e1e1e; color: #f0f0f0; border: 1px solid #555; border-radius: 4px; padding: 10px; font-size: 14px; margin-bottom: 10px; }
      #catatan-mentari-simpan-btn { background-color: #FF6B00; color: white; border: none; padding: 10px 15px; border-radius: 8px; cursor: pointer; font-weight: bold; }
    `;
    (document.head || document.documentElement).appendChild(styleElement);
  }

  function ensureNotesUI() {
    const heading = document.querySelector("h6.MuiTypography-subtitle1");
    if (!heading || !heading.parentNode) return;

    const courseTitle = heading.textContent.trim();
    if (!courseTitle) return;

    let container = document.getElementById(CONTAINER_ID);
    if (!container) {
      injectStyles();
      container = document.createElement("div");
      container.id = CONTAINER_ID;
      container.innerHTML = `
        <h3>Catatan Pribadi untuk Mata Kuliah Ini</h3>
        <textarea id="catatan-mentari-textarea" placeholder="Tulis apapun di sini..."></textarea>
        <button id="catatan-mentari-simpan-btn" type="button">Simpan Catatan</button>
        <span id="simpan-status" style="margin-left: 10px; color: #2ecc71;"></span>
      `;
      heading.parentNode.insertBefore(container, heading.nextSibling);

      const textarea = container.querySelector("#catatan-mentari-textarea");
      const saveButton = container.querySelector("#catatan-mentari-simpan-btn");
      const saveStatus = container.querySelector("#simpan-status");

      saveButton.addEventListener("click", () => {
        const key = "catatan_mentari_" + (container.dataset.course || courseTitle);
        localStorage.setItem(key, textarea.value);
        saveStatus.textContent = "Tersimpan!";
        setTimeout(() => {
          saveStatus.textContent = "";
        }, 2000);
      });
    }

    // Ikuti perubahan mata kuliah (SPA) tanpa memuat ulang halaman.
    if (container.dataset.course !== courseTitle) {
      container.dataset.course = courseTitle;
      const textarea = container.querySelector("#catatan-mentari-textarea");
      const savedNote = localStorage.getItem("catatan_mentari_" + courseTitle);
      if (textarea) textarea.value = savedNote || "";
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensureNotesUI);
  } else {
    ensureNotesUI();
  }
  setInterval(ensureNotesUI, 1000);
})();
