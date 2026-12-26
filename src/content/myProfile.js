// Ambil foto profil mahasiswa dari halaman my.unpam.ac.id (beranda)
// lalu simpan sebagai data URL di chrome.storage.local agar bisa
// dipakai panel Mentari Next (Mod) di mentari.unpam.ac.id.
(() => {
  if (location.hostname !== "my.unpam.ac.id") return;
  if (location.pathname.startsWith("/login")) return;
  if (window.__mentariProfilePhotoInit) return;
  window.__mentariProfilePhotoInit = true;

  const STORAGE_KEY = "mentari_profile_photo";
  const MAX_DIM = 160;
  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  let lastAttemptSrc = "";
  let lastAttemptAt = 0;
  let saving = false;

  function decodeJwtPayload(token) {
    try {
      const part = String(token).split(".")[1];
      if (!part) return null;
      const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(
        escape(atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4))),
      );
      return JSON.parse(json);
    } catch (_) {
      return null;
    }
  }

  function findNim() {
    const tokens = [];
    const push = (value) => {
      if (!value || typeof value !== "string") return;
      const m = value.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/);
      if (m) tokens.push(m[0]);
    };
    try {
      for (const key of Object.keys(localStorage)) push(localStorage.getItem(key));
    } catch (_) {}
    try {
      for (const key of Object.keys(sessionStorage)) push(sessionStorage.getItem(key));
    } catch (_) {}
    try {
      for (const cookie of document.cookie.split(";")) {
        const raw = cookie.split("=").slice(1).join("=");
        try {
          push(decodeURIComponent(raw));
        } catch (_) {
          push(raw);
        }
      }
    } catch (_) {}
    for (const token of tokens) {
      const payload = decodeJwtPayload(token);
      if (!payload) continue;
      const nim =
        payload.username ||
        payload.nim ||
        payload.nim_mahasiswa ||
        payload.nik ||
        payload.user?.username;
      if (nim && /^[0-9]{6,}$/.test(String(nim))) return String(nim);
    }
    return "";
  }

  function isLikelyLogo(src, sig) {
    return /logo|icon|flag|banner|background|placeholder|default|sprite|qrcode|qr-|brand|favicon|turnstile/.test(
      `${src} ${sig}`,
    );
  }

  function scoreImage(img) {
    if (!img || !img.isConnected) return 0;
    const rect = img.getBoundingClientRect();
    const w = rect.width || img.naturalWidth || 0;
    const h = rect.height || img.naturalHeight || 0;
    if (w < 20 || h < 20 || w > 260 || h > 260) return 0;
    const ratio = w / h;
    if (ratio < 0.6 || ratio > 1.7) return 0;
    const src = String(img.currentSrc || img.src || "");
    if (!/^(https?:|data:image|blob:)/i.test(src)) return 0;
    const sig = [
      img.className,
      img.id,
      img.alt,
      img.title,
      img.getAttribute("data-testid"),
      img.getAttribute("aria-label"),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (isLikelyLogo(src.toLowerCase(), sig)) return 0;
    let score = 0;
    if (/avatar|profile|profil|foto|photo|user|mahasiswa|akun|account/.test(sig))
      score += 5;
    const parent = img.parentElement;
    const parentSig = [
      parent?.className,
      parent?.id,
      parent?.getAttribute?.("aria-label"),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (/avatar|profile|profil|foto|photo|user|mahasiswa|akun|account/.test(parentSig))
      score += 4;
    if (
      img.closest(
        "header, nav, aside, .q-header, .q-drawer, [class*=header], [class*=navbar], [class*=sidebar], [class*=profile], [class*=user], [class*=profil]",
      )
    )
      score += 3;
    if (w >= 28 && w <= 96 && ratio > 0.75 && ratio < 1.33) score += 2;
    return score;
  }

  function findAvatarImage() {
    let best = null;
    let bestScore = 0;
    for (const img of Array.from(document.images || [])) {
      const score = scoreImage(img);
      if (score > bestScore) {
        bestScore = score;
        best = img;
      }
    }
    return bestScore >= 6 ? best : null;
  }

  function findAvatarBackground() {
    const nodes = document.querySelectorAll(
      '[class*=avatar], [class*=profile], [class*=profil], [class*=foto], [class*=user]',
    );
    for (const node of nodes) {
      if (node.querySelector?.("img")) continue;
      const bg = getComputedStyle(node).backgroundImage || "";
      const m = bg.match(/url\(["']?([^"')]+)["']?\)/i);
      if (m && m[1] && /^(https?:|data:image)/i.test(m[1])) {
        const cls = `${node.className || ""}`.toLowerCase();
        if (isLikelyLogo(m[1].toLowerCase(), cls)) continue;
        const rect = node.getBoundingClientRect();
        if (rect.width >= 20 && rect.width <= 260 && rect.height >= 20 && rect.height <= 260) {
          return m[1];
        }
      }
    }
    return "";
  }

  function extractPhotoUrls(data, out = [], depth = 0) {
    if (!data || depth > 6 || out.length >= 4) return out;
    if (typeof data === "string") return out;
    if (Array.isArray(data)) {
      for (const item of data) extractPhotoUrls(item, out, depth + 1);
      return out;
    }
    if (typeof data !== "object") return out;
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === "string") {
        const isPhotoKey =
          /(^|_)(foto|photo|avatar|profile_image|foto_profil|foto_mahasiswa|pass_foto|file_foto|gambar)(_|$)/i.test(
            key,
          );
        const looksLikeImage =
          /^data:image\//i.test(value) ||
          /\.(jpe?g|png|webp)(\?|#|$)/i.test(value) ||
          /\/(storage|uploads?|files?|foto)\//i.test(value);
        if (isPhotoKey && looksLikeImage) {
          if (/^data:image\//i.test(value)) out.push(value);
          else {
            try {
              out.push(new URL(value, location.origin).href);
            } catch (_) {}
          }
        }
      } else if (value && typeof value === "object") {
        extractPhotoUrls(value, out, depth + 1);
      }
    }
    return out;
  }

  async function blobToDataUrl(blob) {
    if (!blob || !blob.size || blob.size > MAX_FILE_SIZE) return "";
    const type = blob.type || "image/jpeg";
    if (type.startsWith("image/svg")) return "";
    const objectUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = objectUrl;
      });
      const scale = Math.min(1, MAX_DIM / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const w = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
      const h = Math.max(1, Math.round((img.naturalHeight || 1) * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("no canvas");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL("image/jpeg", 0.86);
    } catch (_) {
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => resolve("");
        reader.readAsDataURL(blob);
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function fetchAsDataUrl(src) {
    if (!src) return "";
    if (/^data:image\//i.test(src)) return src;
    const sameOrigin = src.startsWith(location.origin);
    const attempts = sameOrigin
      ? [{ credentials: "include" }]
      : [{ credentials: "omit" }, { credentials: "include" }];
    for (const options of attempts) {
      try {
        const res = await fetch(src, options);
        if (!res.ok) continue;
        const blob = await res.blob();
        if (!blob || !blob.size) continue;
        const dataUrl = await blobToDataUrl(blob);
        if (dataUrl) return dataUrl;
      } catch (_) {}
    }
    return "";
  }

  async function savePhoto(src) {
    if (!src || saving) return;
    if (src === lastAttemptSrc && Date.now() - lastAttemptAt < 15000) return;
    lastAttemptSrc = src;
    lastAttemptAt = Date.now();
    saving = true;
    try {
      const dataUrl = await fetchAsDataUrl(src);
      if (!dataUrl || dataUrl.length > 900000) return;
      const payload = {
        dataUrl,
        username: findNim(),
        source: src.startsWith("data:") ? "" : src,
        updatedAt: Date.now(),
      };
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        await chrome.storage.local.set({ [STORAGE_KEY]: payload });
      }
    } catch (_) {
    } finally {
      saving = false;
    }
  }

  function scanAndSave() {
    try {
      const img = findAvatarImage();
      if (img) {
        const src = img.currentSrc || img.src;
        if (src) {
          savePhoto(src);
          return;
        }
      }
      const bg = findAvatarBackground();
      if (bg) savePhoto(bg);
    } catch (_) {}
  }

  // Tangkap juga foto dari respons API (mis. biodata mahasiswa).
  try {
    const originalFetch = window.fetch;
    window.fetch = async function (...args) {
      const res = await originalFetch.apply(this, args);
      try {
        const url = String(args[0]?.url || args[0] || "");
        if (/my\.unpam\.ac\.id|unpam\.ac\.id/i.test(url) && /\/api\//i.test(url)) {
          const clone = res.clone();
          const type = clone.headers?.get?.("content-type") || "";
          if (type.includes("json")) {
            clone
              .json()
              .then((data) => {
                const urls = extractPhotoUrls(data);
                if (urls.length) savePhoto(urls[0]);
              })
              .catch(() => {});
          }
        }
      } catch (_) {}
      return res;
    };
  } catch (_) {}

  try {
    const originalOpen = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (...args) {
      try {
        this.addEventListener("load", () => {
          try {
            const url = String(args[1] || "");
            if (/\/api\//i.test(url) && url.includes("unpam.ac.id")) {
              let data = this.responseText;
              if (typeof data === "string" && data.trim().startsWith("{")) {
                data = JSON.parse(data);
                const urls = extractPhotoUrls(data);
                if (urls.length) savePhoto(urls[0]);
              }
            }
          } catch (_) {}
        });
      } catch (_) {}
      return originalOpen.apply(this, args);
    };
  } catch (_) {}

  let scanTimer = null;
  const scheduleScan = (delay = 500) => {
    if (scanTimer) clearTimeout(scanTimer);
    scanTimer = setTimeout(() => {
      scanTimer = null;
      scanAndSave();
    }, delay);
  };

  const startObserver = () => {
    scheduleScan(400);
    try {
      new MutationObserver(() => scheduleScan(700)).observe(document.body, {
        childList: true,
        subtree: true,
      });
    } catch (_) {}
    // SPA: cek ulang saat pindah halaman.
    const origPush = history.pushState;
    history.pushState = function (...args) {
      const r = origPush.apply(this, args);
      scheduleScan(800);
      return r;
    };
    window.addEventListener("popstate", () => scheduleScan(800));
    window.addEventListener("load", () => scheduleScan(300));
    [1500, 3000, 6000, 10000].forEach((t) => setTimeout(scanAndSave, t));
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startObserver);
  } else {
    startObserver();
  }
})();
