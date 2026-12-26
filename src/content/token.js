(function () {
  const APP_VERSION = "1.8";
  console.log("Mentari Next (Mod) Token script loaded.");

  const FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-2.5-flash-lite",
  ];

  const PRESET_MODELS = [
    { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite (Rekomendasi)" },
    { id: "gemini-helium", label: "Gemini Helium (Baru Gen-4)" },
    { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen (Gen-4 Seimbang)" },
    { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (Flagship Gen-3)" },
    { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash (Seimbang)" },
    { id: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash Lite (Cepat)" },
    { id: "gemini-3-flash-preview", label: "Gemini 3 Flash Preview (Free Tier)" },
    { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash Lite (Cadangan)" },
  ];

  const THINKING_LEVELS = ["auto", "minimal", "low", "medium", "high", "xhigh"];

  const Config = {
    STORAGE_KEYS: {
      AUTH_TOKEN: "mentari_auth_token",
      USER_INFO: "mentari_user_info",
      COURSE_DATA: "mentari_course_data",
      LECTURER_NOTIFS: "mentari_lecturer_notifs",
      GEMINI_ENABLED: "gemini_enabled",
      AUTO_FINISH_QUIZ: "mentari_auto_finish_quiz",
      GEMINI_MODEL: "gemini_model",
      THINKING_LEVEL: "gemini_thinking_level",
      GEMINI_QUOTA: "gemini_quota",
      GEMINI_API_KEY: "geminiApiKey",
      GEMINI_MODEL_STATS: "gemini_model_stats",
      THEME_MODE: "mentari_panel_theme",
      DISMISSED_NOTIFS: "mentari_dismissed_notifs",
      NOTIF_SCOPE: "mentari_notif_scope",
      BROWSER_NOTIF: "mentari_browser_notif",
      BROWSER_NOTIF_SEEN: "mentari_browser_notif_seen",
      BROWSER_TASKS_SEEN: "mentari_browser_tasks_seen",
      TASK_NOTIFS: "mentari_task_notifs",
      OPENED_TASKS_SEEN: "mentari_opened_tasks_seen",
      DEADLINE_NOTIFS_SEEN: "mentari_deadline_notifs_seen",
      TASK_DETECT: "mentari_task_detect",
      RETRACTED_NOTIFS: "mentari_retracted_notifs",
      FORUM_SNAPSHOTS: "mentari_forum_snapshots",
    },
    API: {
      BASE_URL: "https://mentari.unpam.ac.id/api",
      GITHUB_API:
        "https://api.github.com/repos/rifkillah/Mentari-Next-Mod/releases/latest",
    },
  };

  function isBrowserNotifEnabled() {
    try {
      return Utils.get(Config.STORAGE_KEYS.BROWSER_NOTIF) === true;
    } catch (_) {
      return false;
    }
  }

  function showBrowserNotification(title, body, tag, url) {
    if (!isBrowserNotifEnabled()) return;
    try {
      if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
      let iconUrl;
      try {
        if (globalThis.chrome?.runtime?.getURL) {
          iconUrl = globalThis.chrome.runtime.getURL("src/assets/icon-128.png");
        }
      } catch (_) {}
      const notif = new Notification(title, {
        body: body || "",
        tag: tag || undefined,
        icon: iconUrl,
      });
      if (url) {
        notif.onclick = () => {
          try {
            window.open(url, "_blank", "noopener");
          } catch (_) {}
          window.focus?.();
          notif.close?.();
        };
      }
    } catch (_) {}
  }

  const State = {
    authToken: null,
    userInfo: null,
    courseDataList: [],
    lecturerNotifications: [],
    taskNotifications: [],
    retractedNotifications: [],
    realtimeTimer: null,
    isFetching: false,
    currentTab: "forum-tab",
    isGuideOpen: false,
    forumSearch: "",
    forumTypeFilter: "all",
    mhsCourseFilter: "all",
    mhsSearch: "",
  };

  const ico = (name, size = 16, extraClass = "") =>
    window.MentariPanelUI?.icon?.(name, size, extraClass) || "";

  const cleanCourseTitle = (rawName) => {
    const cleaned = String(rawName || "")
      .split("#")[0]
      .replace(/^\[\d+\]\s*/, "")
      .replace(/\([^)]+\)/g, "")
      .replace(/\[[^\]]+\]/g, "")
      .trim();
    return cleaned || String(rawName || "");
  };

  // Format waktu forum: DD/MM/YYYY | HH:mm:ss (WIB / UTC+7).
  const ForumTime = {
    parse(value) {
      if (value == null || value === "") return null;
      if (value instanceof Date)
        return isNaN(value.getTime()) ? null : value;
      if (typeof value === "number") {
        const ms = value < 1e12 ? value * 1000 : value;
        const d = new Date(ms);
        return isNaN(d.getTime()) ? null : d;
      }
      let str = String(value).trim();
      if (!str) return null;
      if (/^\d{10,13}$/.test(str)) {
        const num = Number(str);
        const d = new Date(str.length < 13 ? num * 1000 : num);
        return isNaN(d.getTime()) ? null : d;
      }
      const hasZone =
        /(?:Z|[+-]\d{2}:?\d{2})$/i.test(str) || /\b(?:GMT|UTC)\b/i.test(str);
      if (!hasZone) {
        const m = str.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)/);
        if (m) {
          const sec = m[2].length === 5 ? ":00" : "";
          str = `${m[1]}T${m[2]}${sec}+07:00`;
        } else if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
          str += "T00:00:00+07:00";
        } else {
          const dmy = str.match(
            /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})(?:[ |T,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/,
          );
          if (dmy) {
            const p = (n) => String(n).padStart(2, "0");
            const datePart = `${dmy[3]}-${p(dmy[2])}-${p(dmy[1])}`;
            const timePart =
              dmy[4] != null
                ? `${p(dmy[4])}:${dmy[5]}:${dmy[6] || "00"}`
                : "00:00:00";
            const d = new Date(`${datePart}T${timePart}+07:00`);
            return isNaN(d.getTime()) ? null : d;
          }
          const d = new Date(str);
          return isNaN(d.getTime()) ? null : d;
        }
      }
      const d = new Date(str);
      return isNaN(d.getTime()) ? null : d;
    },
    format(value) {
      const d = this.parse(value);
      if (!d) return "";
      const w = new Date(d.getTime() + 7 * 3600 * 1000);
      const p = (n) => String(n).padStart(2, "0");
      return `${p(w.getUTCDate())}/${p(w.getUTCMonth() + 1)}/${w.getUTCFullYear()} | ${p(w.getUTCHours())}:${p(w.getUTCMinutes())}:${p(w.getUTCSeconds())}`;
    },
    editInfo(item, fallback) {
      const src = item && typeof item === "object" ? item : {};
      const fb = fallback && typeof fallback === "object" ? fallback : {};
      const pick = (keys) => {
        for (const key of keys) {
          if (src[key] != null && src[key] !== "") return src[key];
        }
        for (const key of keys) {
          if (fb[key] != null && fb[key] !== "") return fb[key];
        }
        return null;
      };
      const flags = [
        "is_edit",
        "is_edited",
        "isEdit",
        "isEdited",
        "edited",
        "edit",
        "status_edit",
        "flag_edit",
        "is_update",
        "is_updated",
      ];
      const editedKeys = [
        "edited_at",
        "editedAt",
        "update_at",
        "updated_at",
        "updatedAt",
        "tanggal_edit",
        "waktu_edit",
        "edit_date",
      ];
      const createdRaw = pick([
        "created_at",
        "createdAt",
        "created",
        "tanggal",
        "date",
        "waktu",
        "timestamp",
      ]);
      const editedRaw = pick(editedKeys);
      const flagRaw = pick(flags);
      const created = this.parse(createdRaw);
      const editedAt = this.parse(editedRaw);
      let edited = false;
      if (flagRaw !== null) {
        const s = String(flagRaw).trim().toLowerCase();
        edited =
          flagRaw === true ||
          flagRaw === 1 ||
          s === "1" ||
          s === "true" ||
          s === "yes" ||
          s === "ya" ||
          s === "edited";
      }
      if (!edited && editedAt && created) {
        edited = Math.abs(editedAt.getTime() - created.getTime()) > 1500;
      }
      const known = flagRaw !== null || editedRaw !== null;
      return {
        created,
        createdText: this.format(createdRaw),
        editedAt: edited ? editedAt : null,
        editedText: edited && editedAt ? this.format(editedAt) : "",
        edited,
        known,
      };
    },
    metaHtml(item, fallback) {
      const info = this.editInfo(item, fallback);
      if (!info.createdText) return "";
      const badge = info.known
        ? info.edited
          ? `<span style="display:inline-flex;align-items:center;gap:3px;padding:1px 5px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-size:9.5px;font-weight:700;" title="${Utils.escapeHtml(info.editedText ? `Diedit: ${info.editedText}` : "Sudah diedit")}">Diedit${info.editedText ? ` • ${Utils.escapeHtml(info.editedText)}` : ""}</span>`
          : `<span style="padding:1px 5px;border-radius:999px;background:var(--bg-hover);color:var(--text-secondary);font-size:9.5px;font-weight:600;">Tidak diedit</span>`
        : "";
      return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0 2px;font-size:10px;color:var(--text-secondary);font-variant-numeric:tabular-nums;"><span style="display:inline-flex;align-items:center;gap:4px;">${ico("clock", 10)} ${Utils.escapeHtml(info.createdText)}</span>${badge}</div>`;
    },
    DEADLINE_KEYS: [
      "tanggal_selesai",
      "tgl_selesai",
      "selesai",
      "batas_waktu",
      "batas_waktu_selesai",
      "deadline",
      "deadline_at",
      "tanggal_deadline",
      "tgl_deadline",
      "due_date",
      "dueDate",
      "due",
      "end_date",
      "endDate",
      "end_at",
      "endAt",
      "end_time",
      "endTime",
      "waktu_selesai",
      "waktu_berakhir",
      "tanggal_berakhir",
      "tgl_berakhir",
      "tanggal_tutup",
      "close_date",
      "closed_at",
      "expired_at",
      "expiredAt",
      "kedaluwarsa",
      "batas",
      "tenggat",
      "tanggal_tenggat",
      "waktu_tutup",
      "jam_selesai",
    ],
    _pick(obj, keys, depth = 0) {
      if (!obj || typeof obj !== "object" || depth > 2) return null;
      for (const key of keys) {
        const val = obj[key];
        if (val != null && val !== "" && typeof val !== "object") return val;
      }
      for (const nest of [
        "setting_quiz",
        "setting",
        "pengaturan",
        "jadwal",
        "waktu",
        "deadline",
        "batas_waktu",
        "timer",
      ]) {
        const inner = obj[nest];
        if (inner && typeof inner === "object") {
          const found = this._pick(inner, keys, depth + 1);
          if (found != null && found !== "") return found;
        }
      }
      return null;
    },
    _parseTextDeadline(text) {
      const raw = String(text || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/\s+/g, " ")
        .trim();
      if (!raw) return null;
      const monthRe =
        "(januari|jan|februari|feb|maret|mar|april|apr|mei|juni|jun|juli|jul|agustus|agu|ags|september|sept|sep|oktober|okt|november|nov|desember|des)";
      const monthNum = {
        januari: 1, jan: 1, februari: 2, feb: 2, maret: 3, mar: 3,
        april: 4, apr: 4, mei: 5, juni: 6, jun: 6, juli: 7, jul: 7,
        agustus: 8, agu: 8, ags: 8, september: 9, sep: 9, sept: 9,
        oktober: 10, okt: 10, november: 11, nov: 11, desember: 12, des: 12,
      };
      const patterns = [
        {
          re: /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/g,
          build: (m) => ({
            day: +m[1],
            month: +m[2],
            year: +m[3],
          }),
        },
        {
          re: new RegExp(`(\\d{1,2})\\s+${monthRe}\\s+(\\d{4})`, "gi"),
          build: (m) => ({
            day: +m[1],
            month: monthNum[String(m[2] || "").toLowerCase()] || 0,
            year: +m[3],
          }),
        },
        {
          re: new RegExp(`${monthRe}\\s+(\\d{1,2})[ ,]+(\\d{4})`, "gi"),
          build: (m) => ({
            day: +m[2],
            month: monthNum[String(m[1] || "").toLowerCase()] || 0,
            year: +m[3],
          }),
        },
      ];
      const kwBefore = /sampai|batas|tenggat|deadline|paling lambat|hingga|selambat|ditutup|berakhir|sebelum|due/i;
      const nearKw = /sampai|batas|tenggat|deadline|paling lambat|hingga|selambat|ditutup|berakhir|sebelum|due|pukul|jam|wib/i;
      const candidates = [];
      for (const p of patterns) {
        p.re.lastIndex = 0;
        let m;
        while ((m = p.re.exec(raw))) {
          const ctx = raw.slice(
            Math.max(0, m.index - 70),
            Math.min(raw.length, m.index + m[0].length + 40),
          );
          if (!nearKw.test(ctx)) continue;
          const o = p.build(m);
          if (!o.year || !o.month || !o.day) continue;
          if (o.month < 1 || o.month > 12 || o.day < 1 || o.day > 31) continue;
          candidates.push({ ...o, index: m.index, end: m.index + m[0].length });
        }
      }
      if (!candidates.length) return null;
      const best =
        candidates.find((c) =>
          kwBefore.test(raw.slice(Math.max(0, c.index - 70), c.index)),
        ) || candidates[0];
      let hour = null;
      let min = 0;
      let sec = 0;
      const tail = raw.slice(best.end, best.end + 70);
      let tm = tail.match(/(?:pukul|jam)\s*[:.]?\s*(\d{1,2})[:.](\d{2})(?::(\d{2}))?/i);
      if (!tm) tm = tail.match(/^[\s,|(]+(\d{1,2})[:.](\d{2})(?::(\d{2}))?/);
      if (!tm) tm = tail.match(/(?:pukul|jam)\s*[:.]?\s*(\d{1,2})\b/i);
      if (tm) {
        hour = +tm[1];
        min = tm[2] != null ? +tm[2] : 0;
        sec = tm[3] != null ? +tm[3] : 0;
      }
      if (hour == null) {
        hour = 23;
        min = 59;
        sec = 59;
      }
      if (hour > 23 || min > 59 || sec > 59) return null;
      const p2 = (n) => String(n).padStart(2, "0");
      const d = new Date(
        `${best.year}-${p2(best.month)}-${p2(best.day)}T${p2(hour)}:${p2(min)}:${p2(sec)}+07:00`,
      );
      return isNaN(d.getTime()) ? null : d;
    },
    deadline(item, fallback) {
      const srcs = [item, fallback].filter(
        (x) => x && typeof x === "object",
      );
      const pick = (keys) => {
        for (const src of srcs) {
          const val = this._pick(src, keys);
          if (val != null && val !== "") return val;
        }
        return null;
      };
      const pickItem = (keys) => {
        const val = this._pick(item, keys);
        return val != null && val !== "" ? val : null;
      };
      const endRaw = pick(this.DEADLINE_KEYS);
      let at = this.parse(endRaw);
      if (
        !at &&
        endRaw &&
        /^\d{1,2}:\d{2}(?::\d{2})?$/.test(String(endRaw).trim())
      ) {
        const dateRaw = pick([
          "tanggal_selesai",
          "tgl_selesai",
          "tanggal",
          "date",
          "tanggal_mulai",
          "tgl_mulai",
          "created_at",
        ]);
        const d = dateRaw ? this.parse(dateRaw) : null;
        if (d) {
          const p = (n) => String(n).padStart(2, "0");
          const w = new Date(d.getTime() + 7 * 3600 * 1000);
          const parts = String(endRaw).trim().split(":").map(Number);
          const combined = new Date(
            `${w.getUTCFullYear()}-${p(w.getUTCMonth() + 1)}-${p(w.getUTCDate())}T${p(parts[0])}:${p(parts[1])}:${p(parts[2] || 0)}+07:00`,
          );
          if (!isNaN(combined.getTime())) at = combined;
        }
      }
      if (!at) {
        const contentRaw = pickItem([
          "konten",
          "deskripsi",
          "description",
          "content",
          "keterangan",
          "instruksi",
          "catatan",
          "materi",
        ]);
        if (contentRaw) at = this._parseTextDeadline(contentRaw);
      }
      const closedFlagRaw = pickItem(["is_closed", "isClosed", "closed", "ditutup"]);
      const openFlagRaw = pickItem(["is_open", "isOpen", "buka", "terbuka"]);
      const statusRaw = pickItem(["status", "status_tugas", "status_pengerjaan"]);
      let closedFlag = false;
      if (
        closedFlagRaw === true ||
        String(closedFlagRaw).trim().toLowerCase() === "true" ||
        String(closedFlagRaw).trim() === "1"
      )
        closedFlag = true;
      if (
        openFlagRaw === false ||
        String(openFlagRaw).trim().toLowerCase() === "false" ||
        String(openFlagRaw).trim() === "0"
      )
        closedFlag = true;
      if (
        statusRaw &&
        /^(closed|tutup|ditutup|expired|ended|berakhir|selesai)$/i.test(
          String(statusRaw).trim(),
        )
      )
        closedFlag = true;
      const warningRaw = pickItem(["warningAlert", "warning", "alert", "pesan"]);
      const warnClosed = Boolean(
        warningRaw &&
          /tutup|berakhir|lewat|kedaluwarsa|expired|closed|habis|tidak dapat (?:lagi|menambah|mengumpul|mengirim)|sudah tidak (?:bisa|dapat)/i.test(
            String(warningRaw),
          ),
      );
      const timeClosed = Boolean(at && Date.now() > at.getTime());
      return {
        at,
        text: at ? this.format(at) : "",
        closed: closedFlag || warnClosed || timeClosed,
        closedByFlag: closedFlag || warnClosed,
      };
    },
    isClosedNow(el) {
      if (!el || !el.dataset) return false;
      if (el.dataset.closedFlag === "true") return true;
      const ts = Number(el.dataset.deadlineTs || 0);
      return Boolean(ts && Date.now() > ts);
    },
  };

  const getEventActionTarget = (event, selector = "[data-action]") => {
    const raw = event?.target;
    const el = raw?.nodeType === 1 ? raw : raw?.parentElement;
    return el?.closest?.(selector) || null;
  };

  const getEventElement = (event) => {
    const raw = event?.target;
    return raw?.nodeType === 1 ? raw : raw?.parentElement || null;
  };

  const Utils = {
    save(key, data) {
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch (e) {}
    },
    get(key) {
      try {
        const d = localStorage.getItem(key);
        return d ? JSON.parse(d) : null;
      } catch (e) {
        return null;
      }
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {}
    },
    escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },
    safeUrl(url) {
      const val = String(url || "").trim();
      if (!val || val === "#") return "#";
      if (/^(https?:\/\/|\/(?!\/))/i.test(val)) return val;
      return "#";
    },
    extractJwt(raw) {
      if (!raw) return null;
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item && item.token && this.decodeToken(item.token))
              return item.token;
          }
        }
        if (typeof parsed === "object" && parsed !== null) {
          const val = parsed.token || parsed.access || parsed.jwt;
          if (val && this.decodeToken(val)) return val;
        }
        if (typeof parsed === "string") {
          const cleaned = parsed.replace(/^Bearer\s+/i, "");
          if (this.decodeToken(cleaned)) return cleaned;
        }
      } catch (_) {
        const cleaned = raw.replace(/^"|"$/g, "").replace(/^Bearer\s+/i, "");
        if (this.decodeToken(cleaned)) return cleaned;
      }
      return null;
    },
    findTokenFromStorage() {
      try {
        for (const key of ["access", "token"]) {
          const raw = localStorage.getItem(key);
          if (raw) {
            const jwt = this.extractJwt(raw);
            if (jwt) return jwt;
          }
        }
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k || k.startsWith("mentari_")) continue;
          const v = localStorage.getItem(k);
          if (
            v &&
            (k.toLowerCase().includes("token") ||
              k.toLowerCase().includes("access") ||
              v.includes("eyJ"))
          ) {
            const jwt = this.extractJwt(v);
            if (jwt) return jwt;
          }
        }
      } catch (e) {}
      return null;
    },
    decodeToken(token) {
      try {
        if (!token) return null;
        const parts = token.split(".");
        if (parts.length < 2) return null;
        const payload = JSON.parse(
          atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
        );
        return {
          token,
          payload,
          userId: payload.id || payload.username,
          username: payload.username || payload.name,
          fullname: payload.fullname || payload.name,
          role: payload.role || "Student",
          prodi: payload.prodi || payload.program_studi || "",
        };
      } catch (e) {
        return null;
      }
    },
    copy(text, msg) {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => this.toast(msg))
          .catch(() => {});
      }
    },
    toast(msg) {
      window.MentariPanelUI?.toast(msg, "info");
    },
    successToast(msg) {
      window.MentariPanelUI?.toast(msg, "success");
    },
    getThemeMode() {
      try {
        const raw = localStorage.getItem(Config.STORAGE_KEYS.THEME_MODE);
        const cleaned = raw ? raw.replace(/^["']+|["']+$/g, "").trim() : "auto";
        return cleaned === "dark" || cleaned === "light" ? cleaned : "auto";
      } catch (e) {
        return "auto";
      }
    },
    applyTheme() {
      const host = document.getElementById("token-runner-popup");
      if (!host) return;
      const mode = this.getThemeMode();
      window.MentariPanelUI?.applyTheme(host, mode);
    },
    getNotifScope() {
      try {
        const raw = localStorage.getItem(Config.STORAGE_KEYS.NOTIF_SCOPE);
        if (raw === "all" || raw === "retracted") return raw;
        return "mine";
      } catch (e) {
        return "mine";
      }
    },
    setNotifScope(scope) {
      try {
        localStorage.setItem(
          Config.STORAGE_KEYS.NOTIF_SCOPE,
          scope === "all" || scope === "retracted" ? scope : "mine",
        );
      } catch (e) {}
    },
    getDismissedNotifIds() {
      const raw = this.get(Config.STORAGE_KEYS.DISMISSED_NOTIFS);
      return new Set(Array.isArray(raw) ? raw.map(String) : []);
    },
    addDismissedNotifIds(ids) {
      const current = this.get(Config.STORAGE_KEYS.DISMISSED_NOTIFS);
      const merged = Array.isArray(current) ? current.map(String) : [];
      const seen = new Set(merged);
      (Array.isArray(ids) ? ids : [ids]).forEach((id) => {
        const s = String(id || "").trim();
        if (s && !seen.has(s)) {
          seen.add(s);
          merged.push(s);
        }
      });
      this.save(Config.STORAGE_KEYS.DISMISSED_NOTIFS, merged.slice(-500));
    },
    getNotifId(item) {
      const id = item?.id != null ? String(item.id).trim() : "";
      if (id) return id;
      return `${item?.url || ""}|${item?.date || ""}|${String(item?.content || "").slice(0, 40)}`;
    },
    updateQuota(headers) {
      try {
        const quota = {
          rpm: {
            remaining: parseInt(headers.get("x-ratelimit-remaining-requests")),
            limit: parseInt(headers.get("x-ratelimit-limit-requests")),
          },
          tpm: {
            remaining: parseInt(headers.get("x-ratelimit-remaining-tokens")),
            limit: parseInt(headers.get("x-ratelimit-limit-tokens")),
          },
          updated: Date.now(),
        };
        if (!isNaN(quota.rpm.limit)) {
          this.save(Config.STORAGE_KEYS.GEMINI_QUOTA, quota);
          window.dispatchEvent(
            new CustomEvent("gemini-quota-updated", { detail: quota }),
          );
        }
      } catch (e) {}
    },
    formatNumber(num) {
      if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
      if (num >= 1000) return (num / 1000).toFixed(1) + "K";
      return num;
    },
  };

  const DETECT_TYPES = [
    { key: "forum", label: "Forum Diskusi", desc: "Forum diskusi utama di pertemuan", default: true },
    { key: "forumBaru", label: "Forum Tambahan Baru", desc: "Forum tambahan dengan nama atau judul baru", default: true },
    { key: "tugas", label: "Penugasan Terstruktur", desc: "Tugas atau penugasan terstruktur", default: true },
    { key: "posttest", label: "Post-Test", desc: "Post-Test dan kuis di pertemuan", default: true },
    { key: "kuesioner", label: "Kuesioner", desc: "Kuesioner pertemuan", default: true },
    { key: "pretest", label: "Pre-Test", desc: "Pre-Test pertemuan", default: false },
    { key: "buku", label: "Buku ISBN", desc: "Materi buku ISBN", default: false },
    { key: "video", label: "Video Ajar", desc: "Materi video ajar", default: false },
    { key: "ppt", label: "Power Point", desc: "Materi Power Point", default: false },
    { key: "artikel", label: "Artikel Riset / Materi Lain", desc: "Artikel riset dan materi lainnya", default: false },
    { key: "vcon", label: "Link V-Con", desc: "Link video conference seperti Zoom atau Meet", default: false },
  ];

  const MATERIAL_CATEGORIES = ["buku", "video", "ppt", "artikel", "vcon"];
  const isMaterialCategory = (cat) => MATERIAL_CATEGORIES.includes(cat);

  const classifySubItem = (i) => {
    if (!i) return "other";
    const kt = String(i.kode_template || "").toUpperCase();
    const tipe = String(i.tipe || "").toUpperCase();
    const judul = String(i.judul || i.nama_sub_section || "").toLowerCase();
    const link = String(i.link || "").toLowerCase();
    const isForum =
      ["FORUM_DISKUSI", "FORUM"].includes(kt) ||
      ["FORUM", "FORUM_DISKUSI"].includes(tipe);
    if (isForum) {
      const isStandard =
        kt === "FORUM_DISKUSI" ||
        tipe === "FORUM_DISKUSI" ||
        judul.includes("forum diskusi");
      return isStandard ? "forum" : "forumBaru";
    }
    if (kt === "PRE_TEST" || tipe === "PRE_TEST") return "pretest";
    if (["POST_TEST", "QUIZ"].includes(kt) || ["POST_TEST", "QUIZ"].includes(tipe))
      return "posttest";
    if (
      ["PENUGASAN_TERSTRUKTUR", "ASSIGNMENT"].includes(kt) ||
      ["ASSIGNMENT", "PENUGASAN_TERSTRUKTUR"].includes(tipe)
    )
      return "tugas";
    if (["KUESIONER", "QUESIONER"].includes(kt) || ["KUESIONER", "QUESIONER"].includes(tipe))
      return "kuesioner";
    if (kt === "BUKU_ISBN" || tipe === "BUKU_ISBN") return "buku";
    if (kt === "VIDEO_AJAR" || tipe === "VIDEO_AJAR") return "video";
    if (kt === "POWER_POINT" || tipe === "POWER_POINT") return "ppt";
    if (kt === "ARTIKEL_RISET" || tipe === "ARTIKEL_RISET") return "artikel";
    if (
      /VCON|VIDEO_CONFERENCE|ZOOM|MEET|TEAMS|WEBEX/.test(`${kt}|${tipe}`) ||
      /(zoom\.|meet\.google|teams\.microsoft|webex|vcon)/.test(link) ||
      /\bv-?con\b|zoom meeting|google meet/.test(judul)
    )
      return "vcon";
    if (["MATERI_LAINNYA", "MATERIAL"].includes(kt) || ["MATERI_LAINNYA", "MATERIAL"].includes(tipe))
      return "artikel";
    return "other";
  };

  const TaskDetect = {
    defaults() {
      const out = {};
      DETECT_TYPES.forEach((t) => {
        out[t.key] = t.default;
      });
      return out;
    },
    getAll() {
      const saved = Utils.get(Config.STORAGE_KEYS.TASK_DETECT);
      return saved && typeof saved === "object" ? saved : {};
    },
    effective(scope = "all") {
      const saved = this.getAll();
      const pick = (raw, base) => {
        const out = { ...base };
        DETECT_TYPES.forEach((t) => {
          if (raw && typeof raw[t.key] === "boolean") out[t.key] = raw[t.key];
        });
        return out;
      };
      const global = pick(saved.all, this.defaults());
      if (!scope || scope === "all") return global;
      return pick(saved.courses?.[scope], global);
    },
    isEnabled(courseCode, category) {
      if (!category || category === "other") return false;
      return this.effective(courseCode || "all")[category] !== false;
    },
    set(scope, key, value) {
      const saved = this.getAll();
      const target = scope && scope !== "all" ? scope : "all";
      if (target === "all") {
        saved.all = { ...this.effective("all"), [key]: Boolean(value) };
      } else {
        saved.courses = saved.courses && typeof saved.courses === "object" ? saved.courses : {};
        saved.courses[target] = { ...this.effective(target), [key]: Boolean(value) };
      }
      Utils.save(Config.STORAGE_KEYS.TASK_DETECT, saved);
    },
    resetCourse(scope) {
      const saved = this.getAll();
      if (!scope || scope === "all") return;
      if (saved.courses && typeof saved.courses === "object") {
        delete saved.courses[scope];
        Utils.save(Config.STORAGE_KEYS.TASK_DETECT, saved);
      }
    },
  };

  const ProfilePhoto = {
    KEY: "mentari_profile_photo",
    cache: null,
    load() {
      try {
        const raw = localStorage.getItem(this.KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        this.cache =
          parsed && typeof parsed.dataUrl === "string" && parsed.dataUrl
            ? parsed
            : null;
      } catch (_) {
        this.cache = null;
      }
      return this.cache;
    },
    getFor(username) {
      const photo = this.cache || this.load();
      if (!photo || !photo.dataUrl) return "";
      if (photo.username && username && String(photo.username) !== String(username))
        return "";
      return photo.dataUrl;
    },
    refresh() {
      this.load();
      Renderers.updateProfileAvatar?.();
    },
  };

  const ApiService = {
    async fetch(url, options = {}) {
      if (!State.authToken) throw new Error("No token");
      const headers = {
        ...options.headers,
        Authorization: `Bearer ${State.authToken}`,
        "Content-Type": "application/json",
      };
      const res = await fetch(url, { ...options, headers });
      if (!res.ok) {
        let message = `HTTP ${res.status}`;
        try {
          const errorBody = await res.json();
          message = errorBody.message || errorBody.error || message;
        } catch (error) {}
        throw new Error(`${res.status}: ${message}`);
      }
      return res.json();
    },
    async fetchCourses() {
      return this.fetch(`${Config.API.BASE_URL}/user-course?page=1&limit=50`);
    },
    async fetchCourseDetails(code) {
      return this.fetch(`${Config.API.BASE_URL}/user-course/${code}`);
    },
    getGeminiApiKey() {
      const rawKey = localStorage.getItem(Config.STORAGE_KEYS.GEMINI_API_KEY);
      if (!rawKey) throw new Error("API Key Gemini belum diset");
      try {
        return atob(rawKey);
      } catch (error) {
        return rawKey;
      }
    },
    async fetchQuizParticipant(quizId) {
      return this.fetch(`${Config.API.BASE_URL}/quiz/peserta/${quizId}`, {
        method: "GET",
        cache: "no-store",
      });
    },
    async fetchForumTopics(id) {
      return this.fetch(`${Config.API.BASE_URL}/forum/topic/${id}`);
    },
    async fetchForumReplies(id) {
      return this.fetch(`${Config.API.BASE_URL}/forum/reply/${id}`);
    },
    async submitForumReply(payload) {
      return this.fetch(`${Config.API.BASE_URL}/forum/reply`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    async checkUpdate() {
      try {
        const r = await fetch(Config.API.GITHUB_API);
        return r.ok ? await r.json() : null;
      } catch (e) {
        return null;
      }
    },
    async fetchGeminiModels(apiKey) {
      try {
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
        );
        if (!r.ok) return null;
        return r.json();
      } catch (e) {
        return null;
      }
    },
  };

  const UIRenderer = {
    getHost() {
      return document.getElementById("token-runner-popup");
    },
    getRoot() {
      return this.getHost()?.shadowRoot || null;
    },
    byId(id) {
      return this.getRoot()?.getElementById(id) || null;
    },
    qs(sel) {
      return this.getRoot()?.querySelector(sel) || null;
    },
    qsa(sel) {
      return this.getRoot()?.querySelectorAll(sel) || [];
    },
    injectStyles() {
      this.createPopup();
    },
    renderGuideView() {
      const guideView = this.byId("panel-guide-view");
      if (
        guideView &&
        !guideView.dataset.rendered &&
        typeof window.MentariGuide?.render === "function"
      ) {
        window.MentariGuide.render(guideView, {
          version: APP_VERSION,
          onBack: () => this.setGuideOpen(false),
        });
        guideView.dataset.rendered = "true";
      }
    },
    setGuideOpen(open) {
      State.isGuideOpen = Boolean(open);
      const host = this.getHost();
      window.MentariPanelUI?.setGuideOpen(host, State.isGuideOpen);
      if (State.isGuideOpen) {
        this.renderGuideView();
      }
    },
    createPopup() {
      if (this.getHost()?.shadowRoot) return;
      if (!window.MentariPanelUI) return;

      window.MentariPanelUI.createHost({
        appVersion: APP_VERSION,
        onRefresh: () => App.refreshData(true),
        onClose: () => window.toggleTokenPopup?.(),
        onToggleGuide: () => this.setGuideOpen(!State.isGuideOpen),
        onTabChange: (tabId) => {
          State.isGuideOpen = false;
          State.currentTab = tabId;
          window.MentariModern?.onTabChange?.(tabId);
          if (tabId === "notif-tab") {
            const hasLegacyNotifs = State.lecturerNotifications.some(
              (n) => typeof n?.isReplyToMe !== "boolean",
            );
            App.syncLecturerNotifications(State.courseDataList, hasLegacyNotifs);
          }
        },
      });
      Utils.applyTheme();
      this.renderGuideView();
    },
    setLoading(active) {
      window.MentariPanelUI?.setLoading(this.getHost(), active);
    },
  };

  const ForumRenderer = {
    render(data) {
      const el = UIRenderer.byId("forum-tab-tab");
      if (!el) return;

      const list = Array.isArray(data) ? data : [];
      let coursesHtml = "";

      if (list.length) {
        const days = [
          "Minggu",
          "Senin",
          "Selasa",
          "Rabu",
          "Kamis",
          "Jumat",
          "Sabtu",
        ];
        const getDay = (name) => {
          const m = String(name || "").match(/\(([^)]+)\)/);
          const idx = m ? days.indexOf(m[1]) : -1;
          return idx === -1 ? 7 : idx;
        };
        const sortedData = [...list].sort(
          (a, b) =>
            getDay(a.coursename || a.nama_mata_kuliah) -
            getDay(b.coursename || b.nama_mata_kuliah),
        );
        coursesHtml = sortedData.map((course) => this.renderCourse(course)).join("");
      }

      const hasCourses = Boolean(coursesHtml.trim());

      let html = `
        <div class="summary-bar">
          <div class="summary-status">
            ${ico("tasks", 15)}
            <span id="forum-summary-text">${list.length ? "Memuat status..." : "Belum ada data mata kuliah"}</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:flex-end; gap:6px; flex-wrap:wrap; margin-left:auto; text-align:right;">
            <button type="button" id="forum-autopilot-btn" class="btn btn-sm" data-action="toggle-autopilot" title="Mulai atau hentikan Auto-Pilot kuis dan kuesioner yang belum selesai">
              ${ico("bolt", 13)}<span>${window.MentariModern?.isAutoPilotActive?.() ? "Stop Auto-Pilot" : "Auto-Pilot"}</span>
            </button>
            <button type="button" id="copy-schedule-btn" class="btn btn-sm" data-action="copy-schedule" title="Salin jadwal dan tugas yang belum selesai">
              ${ico("copy", 13)}<span>Salin Jadwal</span>
            </button>
            <a href="https://my.unpam.ac.id/presensi/" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-success">
              ${ico("presensi", 13)}<span>Presensi</span>${ico("external", 12)}
            </a>
            <a href="https://satu.sasmitagroup.org/" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary" title="Buka portal Satu Unpam">
              ${ico("external", 13)}<span>Satu Unpam</span>
            </a>
          </div>
        </div>
      `;

      if (!list.length) {
        html += `
          <div class="empty-state">
            <div class="empty-icon">${ico("refresh", 28)}</div>
            <div class="empty-title">Data Kosong</div>
            <div class="empty-desc">Pilih mata kuliah di Mentari agar data forum muncul di sini.</div>
          </div>
        `;
      } else {
        const filters = [
          { key: "all", label: "Semua" },
          { key: "tugas", label: "Tugas" },
          { key: "selesai", label: "Selesai" },
          { key: "ujian", label: "Ujian" },
          { key: "dokumen", label: "Dokumen" },
        ];
        html += `
          <div class="toolbar-stack">
            <div class="search-box">
              <span class="search-ico">${ico("search", 14)}</span>
              <input type="text" id="forum-search-input" class="search-input" placeholder="Cari matkul atau pertemuan..." value="${Utils.escapeHtml(State.forumSearch)}" autocomplete="off" />
              <button type="button" id="forum-search-clear" class="search-clear${State.forumSearch ? " visible" : ""}" data-action="clear-forum-search" aria-label="Hapus pencarian" title="Hapus pencarian">${ico("close", 13)}</button>
            </div>
            <div class="filter-chips" role="group" aria-label="Filter tipe tugas">
              ${filters
                .map((f) => {
                  const active = State.forumTypeFilter === f.key;
                  return `<button type="button" class="chip-btn${active ? " active" : ""}" data-action="filter-forum-type" data-filter="${f.key}" aria-pressed="${active ? "true" : "false"}">${f.label}</button>`;
                })
                .join("")}
            </div>
          </div>
          <div id="forum-extra-view" class="mn-wrap" hidden></div>
        `;
        if (!hasCourses) {
          html += `
            <div id="forum-empty-all" class="empty-state">
              <div class="empty-icon" style="color:var(--success-text);background:var(--success-soft);">${ico("check", 28)}</div>
              <div class="empty-title">Semua Beres!</div>
              <div class="empty-desc">Tidak ada tugas yang menunggu dikerjakan saat ini.</div>
            </div>
          `;
        } else {
          html += `
            ${coursesHtml}
            <div id="forum-empty-all" class="empty-state" hidden>
              <div class="empty-icon" style="color:var(--success-text);background:var(--success-soft);">${ico("check", 28)}</div>
              <div class="empty-title">Semua Beres!</div>
              <div class="empty-desc">Hore! Tidak ada tugas yang menunggu dikerjakan saat ini. Istirahatlah sejenak.</div>
            </div>
            <div id="forum-empty-filter" class="empty-state" hidden>
              <div class="empty-icon">${ico("search", 26)}</div>
              <div class="empty-title">Tidak Ada Hasil Cocok</div>
              <div class="empty-desc">Coba ubah kata kunci pencarian atau pilih filter lain.</div>
            </div>
          `;
        }
      }

      el.innerHTML = html;
      this.initInteractions(list);
      this.updateForumBadge();
      if (State.forumTypeFilter === "ujian" || State.forumTypeFilter === "dokumen") {
        this.showExtraView(State.forumTypeFilter);
      } else {
        this.applyFilters();
      }
      this.notifyNewTasks(el);
    },

    notifyNewTasks() {
      App.syncOpenedTaskNotifications?.();
    },

    buildScheduleText() {
      const labelMap = {
        PRE_TEST: "Pre-Test",
        POST_TEST: "Post-Test",
        FORUM_DISKUSI: "Forum",
        PENUGASAN_TERSTRUKTUR: "Tugas",
        KUESIONER: "Kuesioner",
        QUESIONER: "Kuesioner",
      };
      const lines = [];
      const now = new Date();
      const tanggal = now.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      lines.push("JADWAL & TUGAS MENTARI");
      lines.push(tanggal);
      lines.push("==============================");

      const courses = Array.isArray(State.courseDataList)
        ? State.courseDataList
        : [];
      let totalPending = 0;

      courses.forEach((c) => {
        const rawName = c.coursename || c.nama_mata_kuliah || c.kode_course || "";
        const title = cleanCourseTitle(rawName);
        if (!title) return;
        const sksMatch = rawName.match(/^\[(\d+)\]/);
        const hariMatch = rawName.match(/\(([^)]+)\)/);
        const kelasMatch = rawName.match(/#\s*([^\s(]+)/);
        const meta = [
          sksMatch ? `${sksMatch[1]} SKS` : "",
          hariMatch ? hariMatch[1] : "",
          kelasMatch ? `Kelas ${kelasMatch[1]}` : "",
        ]
          .filter(Boolean)
          .join(" | ");

        lines.push("");
        lines.push(`${title}${meta ? ` (${meta})` : ""}`);
        let coursePending = 0;
        (c.data || []).forEach((s) => {
          const items = (s.sub_section || []).filter((i) => {
            const type = i.kode_template || i.tipe || "";
            const tipe = String(i.tipe || "").toUpperCase();
            const isTask =
              ["PRE_TEST", "POST_TEST", "FORUM_DISKUSI", "PENUGASAN_TERSTRUKTUR"].includes(
                type,
              ) ||
              ["KUESIONER", "QUESIONER", "QUIZ", "FORUM", "ASSIGNMENT"].includes(
                type,
              ) ||
              ["QUIZ", "FORUM", "ASSIGNMENT"].includes(tipe);
            return (
              isTask &&
              i.completion !== true &&
              String(i.completion) !== "true" &&
              (i.judul || i.id) &&
              !ForumTime.deadline(i, s).closed
            );
          });
          if (!items.length) return;
          lines.push(`  ${s.nama_section || "Pertemuan"}`);
          items.forEach((i) => {
            const kt = String(i.kode_template || "").toUpperCase();
            const tipe = String(i.tipe || "").toUpperCase();
            const type = kt || tipe;
            const label =
              labelMap[type] ||
              (tipe === "ASSIGNMENT" ? "Tugas" : tipe === "FORUM" ? "Forum" : tipe === "QUIZ" ? "Kuis" : tipe === "QUESIONER" ? "Kuesioner" : type) ||
              "Tugas";
            let url = "";
            if ((kt === "PRE_TEST" || kt === "POST_TEST" || tipe === "QUIZ") && i.id) {
              url = `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/exam/${i.id}`;
            } else if ((kt === "FORUM_DISKUSI" || tipe === "FORUM") && i.id) {
              url = `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/forum/${i.id}`;
            } else if (kt === "KUESIONER" || tipe === "QUESIONER") {
              url = `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/kuesioner/${s.kode_section}`;
            } else if ((kt === "PENUGASAN_TERSTRUKTUR" || tipe === "ASSIGNMENT") && i.id) {
              url = `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/assignment/${i.id}`;
            }
            if (!url && Utils.safeUrl(i.link) !== "#") url = Utils.safeUrl(i.link);
            if (!url) {
              url = `https://mentari.unpam.ac.id/u-courses/${c.kode_course}?accord_pertemuan=${s.kode_section}`;
            }
            const dl = ForumTime.deadline(i, s);
            lines.push(
              `    - [${label}] ${i.judul || "(tanpa judul)"}${dl.at ? ` — Tenggat: ${dl.text}` : ""}`,
            );
            if (url) lines.push(`      ${url}`);
            coursePending++;
            totalPending++;
          });
        });
        if (!coursePending) lines.push("  (semua tugas selesai)");
      });

      if (!courses.length) lines.push("Belum ada data mata kuliah.");
      lines.push("");
      lines.push(`Total tugas belum selesai: ${totalPending}`);
      return lines.join("\n");
    },

    updateForumBadge() {
      const badge = UIRenderer.byId("forum-tab-badge");
      const forum = UIRenderer.byId("forum-tab-tab");
      const summaryText = UIRenderer.byId("forum-summary-text");
      if (!forum) return;

      const incompleteMeetings = Array.from(
        forum.querySelectorAll(".section-card"),
      ).filter((section) => section.querySelector(".status-todo"));

      const count = incompleteMeetings.length;
      if (badge) {
        badge.textContent = count ? String(count) : "";
        badge.style.display = count ? "inline-flex" : "none";
      }
      if (summaryText) {
        summaryText.textContent = !State.courseDataList.length
          ? "Belum ada data mata kuliah"
          : count > 0
            ? `${count} pertemuan menunggu`
            : "Semua tugas beres";
      }
    },

    renderCourse(c) {
      const allSections = c.data || [];
      let lastCompletedSort = 0;
      let maxSort = 0;

      allSections.forEach((s, idx) => {
        const sortVal = typeof s.sort === "number" ? s.sort : idx + 1;
        if (sortVal > maxSort) maxSort = sortVal;

        const hasCompletedKuisioner = (s.sub_section || []).some(
          (i) =>
            (i.kode_template === "KUESIONER" || i.tipe === "QUESIONER") &&
            i.completion === true,
        );
        if (hasCompletedKuisioner && sortVal > lastCompletedSort) {
          lastCompletedSort = sortVal;
        }
      });

      const totalSorts = maxSort || allSections.length || 0;
      const progressPercent =
        totalSorts > 0 ? Math.round((lastCompletedSort / totalSorts) * 100) : 0;

      const isTaskItem = (i) => {
        if (!i) return false;
        const category = classifySubItem(i);
        if (category === "other") return false;
        if (isMaterialCategory(category)) {
          return (
            TaskDetect.isEnabled(c.kode_course, category) &&
            Boolean(i.link || i.file)
          );
        }
        if (category === "kuesioner") return true;
        if (category === "forum" || category === "forumBaru") {
          return Boolean(
            i.id && !/belum tersedia/i.test(String(i.warningAlert || "")),
          );
        }
        return Boolean(i.id || i.link || i.file);
      };

      const sections = allSections.filter(
        (s) => Array.isArray(s.sub_section) && s.sub_section.some(isTaskItem),
      );

      const rawName = c.coursename || c.nama_mata_kuliah || c.kode_course || "";
      const sksMatch = rawName.match(/^\[(\d+)\]/);
      const sks = sksMatch ? sksMatch[1] : null;

      const hariMatch = rawName.match(/\(([^)]+)\)/);
      const hari = hariMatch ? hariMatch[1] : null;

      const kelasMatch = rawName.match(/#\s*([^\s(]+)/);
      const kelas = kelasMatch ? kelasMatch[1] : null;

      const courseTitle = cleanCourseTitle(rawName);

      const validSectionsHtml = sections
        .map((s, idx) => this.renderSection(s, c, idx))
        .filter((html) => html && html.trim() !== "")
        .join("");

      if (!validSectionsHtml.trim()) return "";

      const courseSearch = [
        courseTitle,
        c.coursename,
        c.nama_mata_kuliah,
        c.kode_course,
        kelas,
        hari,
      ]
        .filter(Boolean)
        .join(" ");

      return `
        <div class="course-card" data-search="${Utils.escapeHtml(courseSearch)}">
          <div class="course-card-header">
            <div class="course-header-top">
              <div style="flex:1; min-width:0;">
                <h2 class="course-title">${Utils.escapeHtml(courseTitle)}</h2>
                <div class="course-meta-chips">
                  ${sks ? `<span class="course-chip course-chip-sks">${ico("book", 11)} ${Utils.escapeHtml(sks)} SKS</span>` : ""}
                  ${hari ? `<span class="course-chip course-chip-day">${ico("presensi", 11)} ${Utils.escapeHtml(hari)}</span>` : ""}
                  ${kelas ? `<span class="course-chip course-chip-class">${ico("groups", 11)} Kelas ${Utils.escapeHtml(kelas)}</span>` : ""}
                </div>
                <span class="course-code">Kode Course: ${Utils.escapeHtml(c.kode_course)}</span>
              </div>
              <div class="course-progress-box">
                <span class="course-progress-value">${progressPercent}%</span>
                <span class="course-progress-label">Pertemuan ${lastCompletedSort} / ${totalSorts}</span>
              </div>
            </div>
            <div class="course-progress-track">
              <div class="course-progress-bar" style="width: ${progressPercent}%;"></div>
            </div>
          </div>
          <div class="course-card-body">
            ${validSectionsHtml}
          </div>
        </div>
      `;
    },

    renderSection(s, c, idx) {
      const rawSubs = Array.isArray(s.sub_section) ? s.sub_section : [];
      const isKuesionerSub = (i) =>
        i && (i.kode_template === "KUESIONER" || i.tipe === "QUESIONER");
      const existingKuesioner = rawSubs.find(isKuesionerSub);
      const nonKuesionerSubs = rawSubs.filter((i) => !isKuesionerSub(i));
      const orderedSubs = [...nonKuesionerSubs];
      if (existingKuesioner) {
        const postTestIdx = orderedSubs.findIndex(
          (i) => String(i.kode_template || "").toUpperCase() === "POST_TEST",
        );
        if (postTestIdx >= 0) {
          orderedSubs.splice(postTestIdx + 1, 0, existingKuesioner);
        } else {
          orderedSubs.push(existingKuesioner);
        }
      }

      const itemsHtml = orderedSubs
        .map((item) => this.renderItem(item, s, c))
        .filter((html) => html && html.trim() !== "")
        .join("");

      if (!itemsHtml.trim()) return "";

      const detectCfg = TaskDetect.effective(c.kode_course);
      const taskState = (i) => {
        if (!i)
          return {
            category: "other",
            openedTask: false,
            preTestAvailable: false,
            done: false,
          };
        const category = classifySubItem(i);
        const warning = Boolean(String(i.warningAlert || "").trim());
        const closed = ForumTime.deadline(i, s).closed;
        const hasContent = Boolean(i.id || i.link || i.file);
        let available = false;
        if (category === "forum" || category === "forumBaru")
          available = Boolean(i.id && !warning && !closed);
        else if (category === "pretest" || category === "posttest")
          available = Boolean(i.id && !warning && !closed);
        else if (category === "tugas") available = hasContent && !warning && !closed;
        else if (category === "kuesioner") available = !warning && !closed;
        else if (isMaterialCategory(category))
          available = Boolean((i.link || i.file) && !warning);
        const enabled = detectCfg[category] !== false;
        return {
          category,
          openedTask: category !== "other" && enabled && available,
          preTestAvailable:
            category === "pretest" && Boolean(i.id) && !warning && !closed,
          done: i.completion === true || String(i.completion) === "true",
        };
      };
      const states = rawSubs.map(taskState);
      const taskOpened = states.some((x) => x.openedTask);
      const completionStates = states.filter(
        (x) =>
          (x.openedTask && !isMaterialCategory(x.category)) ||
          x.preTestAvailable,
      );
      const taskComplete =
        taskOpened &&
        completionStates.length > 0 &&
        completionStates.every((x) => x.done);

      const sectionId = `sect-${c.kode_course}-${idx}`;
      const sectionUrl = `https://mentari.unpam.ac.id/u-courses/${c.kode_course}?accord_pertemuan=${s.kode_section}`;
      const sectionSearch = [s.nama_section, s.kode_section]
        .filter(Boolean)
        .join(" ");

      return `
        <div class="section-card" data-search="${Utils.escapeHtml(sectionSearch)}" data-task-open="${taskOpened ? "true" : "false"}" data-task-complete="${taskComplete ? "true" : "false"}">
          <button type="button" class="section-header" data-action="toggle-section" data-target="${Utils.escapeHtml(sectionId)}" aria-expanded="false">
            <div class="section-header-left">
              <span class="section-header-icon">${ico("book", 13)}</span>
              <span class="section-header-title">${Utils.escapeHtml(s.nama_section)}</span>
            </div>
            <span class="section-toggle">${ico("chevronDown", 14)}</span>
          </button>
          <div class="section-content" id="${Utils.escapeHtml(sectionId)}">
            <a href="${Utils.escapeHtml(sectionUrl)}" class="item-row">
              <div class="item-main">
                <div class="item-icon icon-forum">${ico("folder", 14)}</div>
                <div class="item-info">
                  <div class="item-title" style="color:var(--accent);">Buka Pertemuan</div>
                  <div class="item-meta"><span>Buka langsung di Mentari UNPAM</span></div>
                </div>
                <div class="item-actions" style="color:var(--accent);">${ico("chevronRight", 14)}</div>
              </div>
            </a>
            ${itemsHtml}
          </div>
        </div>
      `;
    },

    renderItem(i, s, c) {
      const kt = String(i.kode_template || "").toUpperCase();
      const tipe = String(i.tipe || "").toUpperCase();
      const isQuiz =
        ["PRE_TEST", "POST_TEST", "QUIZ"].includes(kt) ||
        ["QUIZ", "PRE_TEST", "POST_TEST"].includes(tipe);
      const isForum =
        ["FORUM_DISKUSI", "FORUM"].includes(kt) ||
        ["FORUM", "FORUM_DISKUSI"].includes(tipe);
      const isMaterial = [
        "BUKU_ISBN",
        "VIDEO_AJAR",
        "POWER_POINT",
        "ARTIKEL_RISET",
        "MATERI_LAINNYA",
      ].includes(kt);
      const isKuesioner = kt === "KUESIONER" || tipe === "QUESIONER";
      const isTugas =
        ["PENUGASAN_TERSTRUKTUR", "ASSIGNMENT"].includes(kt) ||
        ["ASSIGNMENT", "PENUGASAN_TERSTRUKTUR"].includes(tipe);

      if (isMaterial && !i.link && !i.file) return "";
      if (isTugas && !i.id && !i.link && !i.file) return "";
      if (!isQuiz && !isForum && !isMaterial && !isKuesioner && !isTugas)
        return "";

      const isPreTest = kt === "PRE_TEST" || tipe === "PRE_TEST";
      const itemWarning = Boolean(String(i.warningAlert || "").trim());
      const deadline = ForumTime.deadline(i, s);
      const closedApplies = isForum || isQuiz || isTugas || isKuesioner;
      const isClosed = closedApplies && deadline.closed;
      const hasContent = Boolean(i.id || i.link || i.file);
      const isOpened = isForum
        ? Boolean(i.id && !itemWarning && !isClosed)
        : isQuiz
          ? Boolean(i.id && !itemWarning && !isClosed)
          : isTugas
            ? hasContent && !itemWarning && !isClosed
            : isKuesioner
              ? !itemWarning && !isClosed
              : Boolean(i.link || i.file);
      const isFinished = i.completion === true || String(i.completion) === "true";
      const category = classifySubItem(i);
      const detectOn = TaskDetect.isEnabled(c.kode_course, category);
      const isTaskMenu = isOpened && detectOn && category !== "other";

      let cardUrl = "#";
      let actionUrl = "#";
      let iconClass = "icon-material";
      let iconName = "doc";
      let actionLabel = "Buka";
      let actionIcon = "external";

      if (isQuiz) {
        cardUrl = i.id
          ? `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/quiz/${i.id}`
          : "#";
        actionUrl = i.id
          ? `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/exam/${i.id}`
          : "#";
        iconClass = "icon-quiz";
        iconName = "quiz";
        actionLabel = "Mulai Quiz";
        actionIcon = "play";
      } else if (isForum) {
        cardUrl = i.id
          ? `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/forum/${i.id}`
          : "#";
        actionUrl = cardUrl;
        iconClass = "icon-forum";
        iconName = "forum";
        actionLabel = "Buka Forum";
        actionIcon = "external";
      } else if (isMaterial) {
        cardUrl = `https://mentari.unpam.ac.id/u-courses/${c.kode_course}`;
        if (i.link) {
          actionUrl = Utils.safeUrl(i.link);
          actionLabel = "Buka Link";
          actionIcon = "external";
        } else if (i.file) {
          actionUrl = `https://mentari.unpam.ac.id/api/file/${encodeURIComponent(i.file)}`;
          actionLabel = "Download";
          actionIcon = "download";
        }
        iconName = this.getMaterialIcon(kt);
      } else if (isKuesioner) {
        cardUrl =
          c.kode_course && s.kode_section
            ? `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/kuesioner/${s.kode_section}`
            : "#";
        actionUrl = cardUrl;
        iconClass = "icon-quiz";
        iconName = "kuesioner";
        actionLabel = "Mulai Kuesioner";
        actionIcon = "play";
      } else if (isTugas) {
        iconClass = "icon-material";
        iconName = "doc";
        actionLabel = "Lihat Tugas";
        if (i.id) {
          cardUrl = `https://mentari.unpam.ac.id/u-courses/${c.kode_course}/assignment/${i.id}`;
          actionUrl = cardUrl;
        } else if (i.link) {
          actionUrl = Utils.safeUrl(i.link);
        } else if (i.file) {
          actionUrl = `https://mentari.unpam.ac.id/api/file/${encodeURIComponent(i.file)}`;
        }
      }

      const itemType = isForum
        ? "forum"
        : isQuiz
          ? "quiz"
          : isKuesioner
            ? "kuesioner"
            : isTugas
              ? "tugas"
              : "material";

      if (isClosed && (isQuiz || isKuesioner)) {
        actionUrl = "#";
      }

      const statusClass = isFinished
        ? "status-done"
        : isClosed
          ? "status-closed"
          : "status-todo";
      const statusText = isFinished ? "Selesai" : isClosed ? "Ditutup" : "Belum";
      const statusIcon = isFinished ? "check" : isClosed ? "lock" : "clock";

      const btnIcon = actionIcon;
      const btnTitle = actionLabel;

      let rightActionHtml = "";
      if (actionUrl !== "#") {
        const variantClass =
          actionLabel === "Download" ? "btn-success" : "btn-primary";
        rightActionHtml = `<a href="${Utils.escapeHtml(actionUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-icon-sq ${variantClass}" title="${Utils.escapeHtml(btnTitle)}">${ico(btnIcon, 14)}</a>`;
      } else if (isClosed) {
        rightActionHtml = `<span class="btn btn-icon-sq" style="opacity:0.55;cursor:not-allowed;" title="Ditutup karena tenggat waktu lewat">${ico("lock", 14)}</span>`;
      }

      const forumKonten = isForum && i.konten ? i.konten.trim() : "";
      const forumKontenId = `fk-${i.id}`;
      const itemSearch = [i.judul, itemType].filter(Boolean).join(" ");

            return `
        <div class="item-row${isFinished ? " completed-item" : ""}${isClosed ? " closed-item" : ""}"
          data-item="true"
          data-type="${itemType}"
          data-tugas="${isTaskMenu ? "true" : "false"}"
          data-opened="${isOpened ? "true" : "false"}"
          data-closed="${isClosed ? "true" : "false"}"
          data-closed-flag="${deadline.closedByFlag ? "true" : "false"}"
          data-deadline-ts="${deadline.at ? deadline.at.getTime() : ""}"
          data-name="${Utils.escapeHtml(i.judul)}"
          data-search="${Utils.escapeHtml(itemSearch)}"
          ${cardUrl !== "#" ? `data-action="open-url" data-url="${Utils.escapeHtml(cardUrl)}"` : ""}>
          <div class="item-main">
            <div class="item-icon ${iconClass}">${ico(iconName, 15)}</div>
            <div class="item-info">
              <div class="item-title">${Utils.escapeHtml(i.judul)}</div>
              <div class="item-meta">
                <span class="item-status ${statusClass}">${ico(statusIcon, 10)} ${statusText}</span>
                ${deadline.at ? `<span class="deadline-tag${isClosed ? " closed" : ""}" title="Batas waktu pengerjaan">${ico("clock", 10)} Tenggat: ${Utils.escapeHtml(deadline.text)}${isClosed ? " • Ditutup" : ""}</span>` : ""}
                ${i.setting_quiz?.duration ? `<span>${ico("clock", 11)} ${Utils.escapeHtml(i.setting_quiz.duration)} min</span>` : ""}
                ${isQuiz ? `<span class="quiz-participant-status" data-quiz-id="${Utils.escapeHtml(i.id)}">Memuat hasil...</span>` : ""}
              </div>
            </div>
            <div class="item-actions">
              ${
                forumKonten
                  ? `<button type="button" class="btn btn-sm" title="Lihat Konten Forum" data-action="toggle-forum-content" data-target="${Utils.escapeHtml(forumKontenId)}">${ico("book", 13)}<span>Konten</span></button>`
                  : ""
              }
              ${
                isForum && i.id && !isClosed
                  ? `<button type="button" class="btn btn-sm btn-success forum-reply-btn" title="Balas Forum" data-action="open-forum-reply" data-forum-id="${Utils.escapeHtml(i.id)}">${ico("reply", 13)}<span>Balas</span></button>`
                  : ""
              }
              ${
                isForum && i.id && isClosed
                  ? `<button type="button" class="btn btn-sm" disabled title="Forum sudah ditutup karena tenggat waktu lewat" style="opacity:0.55;cursor:not-allowed;">${ico("lock", 13)}<span>Ditutup</span></button>`
                  : ""
              }
              ${rightActionHtml}
            </div>
          </div>
          ${
            forumKonten
              ? `<div id="${Utils.escapeHtml(forumKontenId)}" class="forum-html-preview" hidden>${this.sanitizeForumHtml(forumKonten)}</div>`
              : ""
          }
          ${
            isForum && i.id
              ? `
            <div style="display:flex; justify-content:flex-end; padding:0 10px 4px;">
              <span class="forum-reply-count" data-forum-id="${Utils.escapeHtml(i.id)}" style="font-size:10.5px; font-weight:600; color:var(--accent); display:inline-flex; align-items:center; gap:3px;">${ico("reply", 12)} Reply Kamu: -</span>
            </div>
            <div class="topics-container" data-forum-id="${Utils.escapeHtml(i.id)}" data-course-code="${Utils.escapeHtml(c.kode_course)}" data-closed-flag="${deadline.closedByFlag ? "true" : "false"}" data-deadline-ts="${deadline.at ? deadline.at.getTime() : ""}"></div>
              `
              : ""
          }
        </div>
      `;
    },

    getMaterialIcon(type) {
      const map = {
        BUKU_ISBN: "book",
        VIDEO_AJAR: "video",
        POWER_POINT: "doc",
        ARTIKEL_RISET: "doc",
        MATERI_LAINNYA: "folder",
      };
      return map[type] || "doc";
    },

    bindDelegatedEvents(el) {
      if (!el || el.dataset.delegated === "true") return;
      el.dataset.delegated = "true";

      el.addEventListener("input", (e) => {
        const target = getEventElement(e);
        if (target?.id === "forum-search-input") {
          State.forumSearch = target.value || "";
          UIRenderer.byId("forum-search-clear")?.classList.toggle(
            "visible",
            Boolean(State.forumSearch),
          );
          this.applyFilters();
        }
      });

      el.addEventListener("click", (e) => {
        const actionEl = getEventActionTarget(e, "[data-action]");
        if (!actionEl) return;
        const action = actionEl.dataset.action;

        if (action === "clear-forum-search") {
          e.stopPropagation();
          State.forumSearch = "";
          const input = UIRenderer.byId("forum-search-input");
          if (input) {
            input.value = "";
            input.focus?.();
          }
          UIRenderer.byId("forum-search-clear")?.classList.remove("visible");
          this.applyFilters();
          return;
        }

        if (action === "copy-schedule") {
          e.stopPropagation();
          Utils.copy(this.buildScheduleText(), "Jadwal dan tugas disalin");
          return;
        }

        if (action === "toggle-autopilot") {
          e.stopPropagation();
          const mm = window.MentariModern;
          if (mm?.isAutoPilotActive?.()) {
            mm.stopAutopilot?.();
            const label = actionEl.querySelector("span");
            if (label) label.textContent = "Auto-Pilot";
          } else {
            mm?.startAutopilotPending?.();
          }
          return;
        }

        if (action === "filter-forum-type") {
          e.stopPropagation();
          const filter = actionEl.dataset.filter || "all";
          State.forumTypeFilter = filter;
          el.querySelectorAll('[data-action="filter-forum-type"]').forEach(
            (chip) => {
              const isMatch = chip.dataset.filter === filter;
              chip.classList.toggle("active", isMatch);
              chip.setAttribute("aria-pressed", isMatch ? "true" : "false");
            },
          );
          if (filter === "ujian" || filter === "dokumen") {
            this.showExtraView(filter);
          } else {
            this.hideExtraView();
            this.applyFilters();
          }
          return;
        }

        if (action === "toggle-section") {
          e.stopPropagation();
          const target = UIRenderer.byId(actionEl.dataset.target);
          const toggle = actionEl.querySelector(".section-toggle");
          if (!target) return;
          const isVisible = target.classList.contains("active");
          if (isVisible) {
            target.classList.remove("active");
            toggle?.classList.remove("active");
            actionEl.setAttribute("aria-expanded", "false");
          } else {
            UIRenderer.qsa(".section-content.active").forEach((openSec) => {
              openSec.classList.remove("active");
              const card = openSec.closest(".section-card");
              card?.querySelector(".section-toggle")?.classList.remove("active");
              card
                ?.querySelector(".section-header")
                ?.setAttribute("aria-expanded", "false");
            });
            target.classList.add("active");
            toggle?.classList.add("active");
            actionEl.setAttribute("aria-expanded", "true");
            this.loadSectionData(target);
          }
          return;
        }

        if (action === "open-url") {
          const eventEl = getEventElement(e);
          if (
            eventEl?.closest?.(
              "a, button, input, select, textarea, form, .topics-container, .forum-html-preview",
            )
          )
            return;
          const url = actionEl.dataset.url;
          if (url && url !== "#") window.location.href = url;
          return;
        }

        if (action === "toggle-forum-content") {
          e.stopPropagation();
          const preview = UIRenderer.byId(actionEl.dataset.target);
          if (preview) preview.hidden = !preview.hidden;
          return;
        }

        if (action === "open-forum-reply") {
          e.stopPropagation();
          const forumId = actionEl.dataset.forumId;
          const container = Array.from(
            UIRenderer.qsa(".topics-container"),
          ).find((node) => node.dataset.forumId === forumId);
          if (container) this.toggleForumReplyForm(container);
        }
      });
    },

    showExtraView(section) {
      const view = UIRenderer.byId("forum-extra-view");
      if (!view) return;
      view.hidden = false;
      window.MentariModern?.renderEmbedded?.(section);
      const forumEl = UIRenderer.byId("forum-tab-tab");
      if (!forumEl) return;
      forumEl.querySelectorAll(".course-card, #forum-empty-filter, #forum-empty-all").forEach((node) => {
        node.hidden = true;
      });
    },

    hideExtraView() {
      const view = UIRenderer.byId("forum-extra-view");
      if (view) {
        view.hidden = true;
        view.innerHTML = "";
      }
    },

    setEmptyState(typeFilter = "all") {
      const emptyAll = UIRenderer.byId("forum-empty-all");
      if (!emptyAll) return;
      const descMap = {
        tugas:
          "Hore! Tidak ada tugas yang perlu dikerjakan saat ini. Istirahatlah sejenak.",
        selesai: "Belum ada tugas yang sudah selesai dikerjakan.",
        all: "Hore! Tidak ada tugas yang menunggu dikerjakan saat ini. Istirahatlah sejenak.",
      };
      const title = emptyAll.querySelector(".empty-title");
      const desc = emptyAll.querySelector(".empty-desc");
      if (title)
        title.textContent =
          typeFilter === "selesai" ? "Belum Ada yang Selesai" : "Semua Beres!";
      if (desc) desc.textContent = descMap[typeFilter] || descMap.all;
    },

    applyFilters() {
      const forumEl = UIRenderer.byId("forum-tab-tab");
      if (!forumEl) return;
      const q = (State.forumSearch || "").trim().toLowerCase();
      const rawFilter = State.forumTypeFilter || "all";
      // Filter lama (forum/kuis/kuesioner) digabung ke Tugas.
      const legacyMap = { forum: "tugas", quiz: "tugas", kuesioner: "tugas" };
      const typeFilter = legacyMap[rawFilter] || rawFilter;
      if (legacyMap[rawFilter]) State.forumTypeFilter = typeFilter;
      const emptyFilter = UIRenderer.byId("forum-empty-filter");
      const emptyAll = UIRenderer.byId("forum-empty-all");
      if (typeFilter === "ujian" || typeFilter === "dokumen") {
        forumEl.querySelectorAll(".course-card").forEach((courseEl) => {
          courseEl.hidden = true;
        });
        if (emptyFilter) emptyFilter.hidden = true;
        if (emptyAll) emptyAll.hidden = true;
        return;
      }
      let visibleCourses = 0;
      if (emptyAll) emptyAll.hidden = true;
      if (emptyFilter) emptyFilter.hidden = true;
      if (!forumEl.querySelector(".course-card")) {
        this.setEmptyState(typeFilter);
        if (emptyAll) emptyAll.hidden = false;
        return;
      }

      forumEl.querySelectorAll(".course-card").forEach((courseEl) => {
        const courseSearch = (courseEl.dataset.search || "").toLowerCase();
        const courseMatchesQuery = !q || courseSearch.includes(q);
        let visibleSections = 0;

        courseEl.querySelectorAll(".section-card").forEach((sectionEl) => {
          const sectionSearch = (sectionEl.dataset.search || "").toLowerCase();
          const sectionMatchesQuery =
            !q || courseMatchesQuery || sectionSearch.includes(q);
          const isTugasFilter = typeFilter === "tugas";
          const sectionTaskEligible =
            !isTugasFilter ||
            (sectionEl.dataset.taskOpen === "true" &&
              sectionEl.dataset.taskComplete !== "true");
          let visibleItems = 0;

          sectionEl
            .querySelectorAll('.item-row[data-item="true"]')
            .forEach((itemEl) => {
              const itemType = itemEl.dataset.type || "other";
              const itemSearch = (itemEl.dataset.search || "").toLowerCase();
              const isDone = itemEl.classList.contains("completed-item");
              const matchesType =
                typeFilter === "all"
                  ? true
                  : isTugasFilter
                    ? itemEl.dataset.tugas === "true" && !isDone
                    : typeFilter === "selesai"
                      ? isDone
                      : itemType === typeFilter;
              const matchesQuery =
                !q || sectionMatchesQuery || itemSearch.includes(q);
              const showItem =
                sectionTaskEligible && matchesType && matchesQuery;
              itemEl.hidden = !showItem;
              if (showItem) visibleItems++;
            });

          const showSection = visibleItems > 0;
          sectionEl.hidden = !showSection;
          if (showSection) visibleSections++;
        });

        const showCourse = visibleSections > 0;
        courseEl.hidden = !showCourse;
        if (showCourse) visibleCourses++;
      });

      if (visibleCourses > 0) return;
      if (q) {
        if (emptyFilter) emptyFilter.hidden = false;
        return;
      }
      this.setEmptyState(typeFilter);
      if (emptyAll) emptyAll.hidden = false;
    },

    initInteractions() {
      const forumEl = UIRenderer.byId("forum-tab-tab");
      this.bindDelegatedEvents(forumEl);

      UIRenderer.qsa(".section-content.active").forEach((section) => {
        this.loadSectionData(section);
      });
    },

    loadSectionData(scope = UIRenderer.getRoot(), force = false) {
      if (!scope) return;
      const root = UIRenderer.getRoot();
      if (
        !force &&
        scope !== root &&
        scope !== document &&
        scope.dataset?.loaded === "true"
      ) {
        return;
      }
      if (scope !== root && scope !== document && scope.dataset) {
        scope.dataset.loaded = "true";
      }
      this.loadQuizParticipants(scope, force);
      this.loadTopics(scope, force);
    },

    loadQuizParticipants(scope = UIRenderer.getRoot(), force = false) {
      if (!scope) return;
      scope
        .querySelectorAll(".quiz-participant-status[data-quiz-id]")
        .forEach(async (statusEl) => {
          if (!force && statusEl.dataset.loaded === "true") return;
          statusEl.dataset.loaded = "true";
          try {
            const result = await ApiService.fetchQuizParticipant(
              statusEl.dataset.quizId,
            );
            const quiz = result?.quiz;
            if (!quiz) {
              statusEl.textContent = "Belum dikerjakan";
              return;
            }

            const endInSecond = quiz.end_in_second ?? null;
            const grade = quiz.grade ?? "-";
            const timeDisplay =
              endInSecond !== null
                ? (() => {
                    const totalSec = Number(endInSecond);
                    const m = Math.floor(totalSec / 60);
                    const s = totalSec % 60;
                    return s > 0 ? `${m}m ${s}s` : `${m} menit`;
                  })()
                : "-";
            statusEl.innerHTML = `${ico("clock", 12)} ${Utils.escapeHtml(timeDisplay)} <span style="margin-left:4px;">Nilai: ${Utils.escapeHtml(grade)}</span>`;
          } catch (error) {
            delete statusEl.dataset.loaded;
            statusEl.textContent = "Status tidak tersedia";
          }
        });
    },

    filterTopicReplies(replies, topic, root) {
      if (!Array.isArray(replies) || !topic) return [];
      const allowed = new Set([topic.id, root?.id].filter(Boolean));
      let changed = true;
      let guard = 0;
      while (changed && guard < 50) {
        changed = false;
        guard += 1;
        replies.forEach((reply) => {
          if (
            reply &&
            reply.id != null &&
            !allowed.has(reply.id) &&
            reply.id_parent != null &&
            allowed.has(reply.id_parent)
          ) {
            allowed.add(reply.id);
            changed = true;
          }
        });
      }
      return replies.filter((reply) => reply && allowed.has(reply.id));
    },

    loadTopics(scope = UIRenderer.getRoot(), force = false) {
      if (!scope) return Promise.resolve();
      const tasks = Array.from(scope.querySelectorAll(".topics-container")).map(
        async (container) => {
          if (!force && container.dataset.loaded === "true") return;
          const id = container.dataset.forumId;
          if (!id || id === "null" || id === "undefined") return;
          container.dataset.loaded = "true";
          try {
            const res = await ApiService.fetchForumTopics(id);
            const topics =
              res.topics?.filter((t) => t.id_trx_course_sub_section === id) ||
              [];
            if (topics.length) {
              container.innerHTML = "";
              await this.loadForumReplies(container, topics);
            }
          } catch (e) {
            delete container.dataset.loaded;
          }
        },
      );
      return Promise.all(tasks);
    },

    async loadForumReplies(container, topics) {
      const currentNim = String(
        State.userInfo?.username || State.userInfo?.userId || "",
      ).trim();
      if (!currentNim) return;
      const courseCode = container.dataset.courseCode;
      const sectionId = container.dataset.forumId;

      const replyGroups = await Promise.all(
        topics.map(async (topic) => {
          try {
            const result = await ApiService.fetchForumReplies(topic.id);
            const root = result?.id === topic.id ? result : null;
            const allReplies =
              root?.data || result?.data || result?.replies || [];
            const replies = this.filterTopicReplies(allReplies, topic, root);
            const studentReplies = replies.filter((reply) => {
              const nim = String(
                reply.nim || reply.mahasiswa?.nim || "",
              ).trim();
              return (
                Number(reply.reply_level) > 0 &&
                reply.id_dosen == null &&
                Boolean(nim)
              );
            });
            const ownReplies = replies.filter(
              (reply) =>
                String(
                  reply.nim || reply.mahasiswa?.nim || reply.username || "",
                ).trim() === currentNim,
            );

            return {
              topic,
              root,
              studentReplyCount: studentReplies.length,
              ownReplies,
            };
          } catch (error) {
            return null;
          }
        }),
      );

      const visibleGroups = replyGroups.filter(Boolean);
      container._forumReplyTargets = visibleGroups.map(
        ({ topic, root, ownReplies }) => {
          const topicDeadline = ForumTime.deadline(topic, root);
          return {
            id: topic.id,
            topicId: topic.id,
            judul: `RE ${root?.judul || topic.judul || "Forum Diskusi"}`,
            label: `Topik: ${root?.judul || topic.judul || "Forum Diskusi"}`,
            own: false,
            closed: topicDeadline.closed,
            deadlineTs: topicDeadline.at ? topicDeadline.at.getTime() : null,
            replies: ownReplies.map((reply) => ({
              ...reply,
              topicId: topic.id,
            })),
          };
        },
      );
      const totalReplies = visibleGroups.reduce(
        (total, group) => total + group.ownReplies.length,
        0,
      );

      const countEl = Array.from(
        container.closest(".item-row")?.querySelectorAll(".forum-reply-count") ||
          [],
      ).find((node) => node.dataset.forumId === sectionId);
      if (countEl) {
        countEl.innerHTML = `${ico("reply", 12)} Reply Kamu: ${totalReplies}`;
      }

      visibleGroups.forEach(
        ({ topic, root, ownReplies, studentReplyCount }) => {
          const topicEl = document.createElement("div");
          topicEl.className = "topic-card";

          const title = document.createElement("a");
          title.href = `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(courseCode)}/forum/${encodeURIComponent(sectionId)}/topics/${encodeURIComponent(topic.id)}`;
          title.target = "_blank";
          title.rel = "noopener noreferrer";
          title.className = "topic-badge";
          title.innerHTML = `${ico("forum", 14)}<span style="flex:1; min-width:0;">${Utils.escapeHtml(topic.judul || "Forum Diskusi")}</span><span class="item-status status-done" style="flex-shrink:0;">${ico("reply", 10)} ${studentReplyCount}</span>`;
          topicEl.appendChild(title);

          const topicMetaHtml = ForumTime.metaHtml(topic, root);
          if (topicMetaHtml) {
            const metaWrap = document.createElement("div");
            metaWrap.innerHTML = topicMetaHtml;
            if (metaWrap.firstElementChild) topicEl.appendChild(metaWrap.firstElementChild);
          }
          const topicDl = ForumTime.deadline(topic, root);
          if (topicDl.at) {
            const dlEl = document.createElement("div");
            dlEl.style.cssText =
              "display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:2px 0;font-size:10px;color:var(--text-secondary);";
            dlEl.innerHTML = `<span class="deadline-tag${topicDl.closed ? " closed" : ""}">${ico("clock", 10)} Tenggat: ${Utils.escapeHtml(topicDl.text)}${topicDl.closed ? " • Ditutup" : ""}</span>`;
            topicEl.appendChild(dlEl);
          }

          const rootContent = document.createElement("div");
          rootContent.style.cssText =
            "margin-top:6px; padding:4px 0; color:var(--text-secondary);";
          rootContent.innerHTML = this.sanitizeForumHtml(
            root?.konten || topic.konten || "",
          );
          topicEl.appendChild(rootContent);
          this.appendForumFiles(topicEl, root?.files || topic.files);

          ownReplies.forEach((reply) => {
            const replyEl = document.createElement("div");
            replyEl.style.cssText =
              "margin-top:6px; padding:8px 10px; border-radius:6px; background:var(--accent-soft); border-left:3px solid var(--accent); font-size:11px; color:var(--text-primary);";
            const replyMetaHtml = ForumTime.metaHtml(reply, topic);
            replyEl.innerHTML = `${replyMetaHtml}${Number(reply.reply_level) === 2 ? "<span style='opacity:0.75; margin-right:4px;'>↳ Balasan:</span>" : ""}${this.sanitizeForumHtml(reply.konten || "")}`;
            this.appendForumFiles(replyEl, reply.files);
            topicEl.appendChild(replyEl);
          });

          container.appendChild(topicEl);
        },
      );
    },

    appendForumFiles(parent, files) {
      if (!Array.isArray(files) || !files.length) return;

      const filesEl = document.createElement("div");
      filesEl.style.cssText =
        "display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;";
      files.forEach((fileId) => {
        if (!fileId) return;
        const link = document.createElement("a");
        link.href = `https://mentari.unpam.ac.id/api/file/${encodeURIComponent(fileId)}`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "btn btn-sm btn-primary";
        link.title = "Download lampiran";
        link.innerHTML = `${ico("download", 13)} Lampiran`;
        filesEl.appendChild(link);
      });
      parent.appendChild(filesEl);
    },

    toggleForumReplyForm(container) {
      const existing = container.querySelector(".forum-reply-form");
      if (existing) {
        existing.remove();
        return;
      }

      if (ForumTime.isClosedNow(container)) {
        container.dataset.closed = "true";
        container.closest(".item-row")?.classList.add("closed-item");
        Utils.toast("Forum sudah ditutup karena tenggat waktu lewat");
        return;
      }

      const targets = (container._forumReplyTargets || []).filter((target) => {
        if (target.closed) return false;
        const ts = Number(target.deadlineTs || 0);
        return !(ts && Date.now() > ts);
      });
      if (!targets.length) {
        Utils.toast("Forum sudah ditutup karena tenggat waktu lewat");
        return;
      }
      const form = document.createElement("div");
      form.className = "forum-reply-form";
      form.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <div style="font-size:11.5px; font-weight:700; color:var(--accent); display:flex; align-items:center; gap:5px;">
            ${ico("reply", 14)}<span>Tulis Balasan Forum</span>
          </div>
          <button type="button" class="btn btn-icon-sq forum-reply-cancel" style="border:none;background:transparent;" title="Tutup">
            ${ico("close", 14)}
          </button>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px; max-width:100%; position:relative;">
          <label style="font-size:10.5px; color:var(--text-secondary); font-weight:600;">Sasaran Balasan:</label>
          <input type="hidden" class="forum-reply-parent-val" value="" />
          <button type="button" class="custom-reply-select-btn settings-select" style="text-align:left; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:6px; line-height:1.4;">
            <span class="custom-reply-select-label" style="flex:1; min-width:0; white-space:normal; word-break:break-word; overflow-wrap:anywhere;">Pilih sasaran balasan...</span>
            ${ico("chevronDown", 14)}
          </button>
          <div class="custom-reply-options-list" hidden style="position:absolute; top:100%; left:0; right:0; margin-top:4px; max-height:180px; overflow-y:auto; background:var(--bg-elevated); border:1px solid var(--border-strong); border-radius:6px; z-index:100; box-shadow:0 8px 20px rgba(0,0,0,0.35);">
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px;">
          <label style="font-size:10.5px; color:var(--text-secondary); font-weight:600;">Isi Pesan Balasan:</label>
          <textarea class="forum-reply-input" rows="3" placeholder="Tuliskan argumen / jawaban forum kamu secara lengkap..." style="resize:vertical; min-height:70px;"></textarea>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:2px;">
          <button type="button" class="btn btn-sm forum-reply-cancel-btn">Batal</button>
          <button type="button" class="btn btn-sm btn-primary forum-reply-send">
            ${ico("send", 13)}<span>Kirim Balasan</span>
          </button>
        </div>
      `;

      const hiddenInput = form.querySelector(".forum-reply-parent-val");
      const selectBtn = form.querySelector(".custom-reply-select-btn");
      const selectLabel = form.querySelector(".custom-reply-select-label");
      const optionsList = form.querySelector(".custom-reply-options-list");

      selectBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        optionsList.hidden = !optionsList.hidden;
      });

      const selectOption = (id, text) => {
        hiddenInput.value = id;
        selectLabel.textContent = text;
        optionsList.hidden = true;
      };

      let isFirst = true;

      targets.forEach((target) => {
        const item = document.createElement("div");
        item.style.cssText =
          "padding:8px 10px; border-bottom:1px solid var(--border-subtle); font-size:11px; line-height:1.4; white-space:normal; word-break:break-word; overflow-wrap:anywhere; cursor:pointer; color:var(--text-primary);";
        item.textContent = target.label;
        item.addEventListener("mouseenter", () => {
          item.style.background = "var(--accent-soft)";
        });
        item.addEventListener("mouseleave", () => {
          item.style.background = "transparent";
        });
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          selectOption(target.id, target.label);
        });
        optionsList.appendChild(item);

        if (isFirst) {
          selectOption(target.id, target.label);
          isFirst = false;
        }

        target.replies
          .filter((reply) => Number(reply.reply_level) === 1)
          .forEach((reply) => {
            const replyItem = document.createElement("div");
            replyItem.style.cssText =
              "padding:8px 10px 8px 20px; border-bottom:1px solid var(--border-subtle); font-size:11px; line-height:1.4; white-space:normal; word-break:break-word; overflow-wrap:anywhere; cursor:pointer; color:var(--text-secondary);";
            const cleanedText = this.cleanForumText(reply.konten);
            const fullText = `↳ Reply kamu: ${cleanedText}`;
            replyItem.textContent = fullText;
            replyItem.addEventListener("mouseenter", () => {
              replyItem.style.background = "var(--accent-soft)";
              replyItem.style.color = "var(--text-primary)";
            });
            replyItem.addEventListener("mouseleave", () => {
              replyItem.style.background = "transparent";
              replyItem.style.color = "var(--text-secondary)";
            });
            replyItem.addEventListener("click", (e) => {
              e.stopPropagation();
              selectOption(reply.id, fullText);
            });
            optionsList.appendChild(replyItem);
          });
      });

      const closeForm = () => form.remove();
      form
        .querySelector(".forum-reply-cancel")
        ?.addEventListener("click", closeForm);
      form
        .querySelector(".forum-reply-cancel-btn")
        ?.addEventListener("click", closeForm);

      form
        .querySelector(".forum-reply-send")
        ?.addEventListener("click", async () => {
          const sendButton = form.querySelector(".forum-reply-send");
          const content = form.querySelector(".forum-reply-input").value.trim();
          const parentId = hiddenInput.value;
          const parentTarget = targets
            .flatMap((target) => [
              {
                id: target.id,
                topicId: target.topicId,
                judul: target.judul,
                deadlineTs: target.deadlineTs,
              },
              ...target.replies.map((reply) => ({
                id: reply.id,
                topicId: reply.topicId,
                judul: target.judul,
                deadlineTs: target.deadlineTs,
              })),
            ])
            .find((target) => target.id === parentId);
          if (!content || !parentId || !parentTarget) {
            Utils.toast("Pilih parent dan isi jawaban terlebih dahulu");
            return;
          }
          if (
            ForumTime.isClosedNow(container) ||
            (parentTarget.deadlineTs &&
              Date.now() > Number(parentTarget.deadlineTs))
          ) {
            Utils.toast("Batas waktu sudah lewat. Forum sudah ditutup.");
            form.remove();
            return;
          }

          sendButton.disabled = true;
          sendButton.innerHTML = ico("refresh", 13, "mentari-spin");
          try {
            await ApiService.submitForumReply({
              id_topic: parentTarget.topicId,
              id_post: parentId,
              konten: content,
              judul: parentTarget.judul,
            });
            Utils.successToast("Reply forum berhasil dikirim");
            form.remove();
            await this.loadTopics(
              container.closest(".section-content") ||
                container.parentElement ||
                UIRenderer.getRoot(),
              true,
            );
          } catch (error) {
            Utils.toast(`Reply forum gagal: ${error.message}`);
            sendButton.disabled = false;
            sendButton.innerHTML = `${ico("send", 13)}<span>Kirim Balasan</span>`;
          }
        });

      container.prepend(form);
    },

    cleanForumText(value) {
      const div = document.createElement("div");
      div.innerHTML = value || "";
      return (div.textContent || "").replace(/\s+/g, " ").trim();
    },

    sanitizeForumHtml(value) {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = value || "";
      wrapper
        .querySelectorAll("script, style, iframe, object, embed")
        .forEach((element) => element.remove());
      wrapper.querySelectorAll("*").forEach((element) => {
        Array.from(element.attributes).forEach((attribute) => {
          const name = attribute.name.toLowerCase();
          if (name.startsWith("on")) {
            element.removeAttribute(attribute.name);
            return;
          }
          if (
            (name === "href" || name === "src") &&
            /^\s*javascript:/i.test(attribute.value || "")
          ) {
            element.removeAttribute(attribute.name);
          }
        });

        if (element.hasAttribute("style")) {
          const styles = document.createElement("span").style;
          styles.cssText = element.getAttribute("style");
          const keptStyles = [];
          for (let index = 0; index < styles.length; index += 1) {
            const property = styles[index];
            if (/^(color|background(?:-color|-image)?)$/i.test(property))
              continue;
            keptStyles.push(`${property}:${styles.getPropertyValue(property)}`);
          }
          if (keptStyles.length)
            element.setAttribute("style", keptStyles.join(";"));
          else element.removeAttribute("style");
        }

        element.removeAttribute("color");
        element.removeAttribute("bgcolor");

        if (element.tagName === "IMG") {
          element.removeAttribute("width");
          element.removeAttribute("height");
          element.style.width = "100%";
          element.style.height = "auto";
          element.style.maxWidth = "100%";
          element.style.boxSizing = "border-box";
        }

        if (element.tagName === "FIGURE") {
          element.style.maxWidth = "100%";
          element.style.boxSizing = "border-box";
        }
      });
      return wrapper.innerHTML;
    },
  };

  const Renderers = {
    forum(data) {
      ForumRenderer.render(data);
    },

    mhs(data) {
      const el = UIRenderer.byId("mhs-tab-tab");
      if (!el) return;

      const list = Array.isArray(data) ? data : [];
      const courseOptions = [];
      const map = new Map();

      list.forEach((c) => {
        const code = String(c.kode_course || "").trim();
        if (!code || code.toUpperCase().includes("PKKMB")) return;
        const participants = Array.isArray(c.peserta) ? c.peserta : [];

        const title = cleanCourseTitle(
          c.coursename || c.nama_mata_kuliah || code,
        );
        const courseNims = new Set();

        participants.forEach((p) => {
          if (!p?.nim) return;
          courseNims.add(p.nim);
          if (!map.has(p.nim)) {
            map.set(p.nim, { ...p, _courses: new Set([code]) });
          } else {
            map.get(p.nim)._courses.add(code);
          }
        });
        courseOptions.push({ code, title, count: courseNims.size });
      });

      const all = Array.from(map.values());
      if (!all.length && !courseOptions.length) {
        el.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">${ico("groups", 28)}</div>
            <div class="empty-title">Tidak Ada Data Mahasiswa</div>
            <div class="empty-desc">Data teman sekelas akan tampil setelah mata kuliah termuat.</div>
          </div>`;
        return;
      }

      if (
        State.mhsCourseFilter !== "all" &&
        !courseOptions.some((opt) => opt.code === State.mhsCourseFilter)
      ) {
        State.mhsCourseFilter = "all";
      }

      all.sort((a, b) =>
        String(a.nama_mahasiswa || "").localeCompare(
          String(b.nama_mahasiswa || ""),
        ),
      );

      const rows = all
        .map((p, i) => {
          const name = p.nama_mahasiswa || "-";
          const initial = (name || "?").charAt(0).toUpperCase();
          const email =
            p.alamat_email && p.alamat_email !== "-" ? p.alamat_email : null;
          const hp =
            p.no_hp_mahasiswa && p.no_hp_mahasiswa !== "-"
              ? p.no_hp_mahasiswa
              : null;
          const courses = Array.from(p._courses).join(",");
          const searchStr = [name, p.nim, email, hp].filter(Boolean).join(" ");

          return `
          <div class="student-row"
            data-courses="${Utils.escapeHtml(courses)}"
            data-search="${Utils.escapeHtml(searchStr)}"
            data-name="${Utils.escapeHtml(name)}"
            data-nim="${Utils.escapeHtml(p.nim)}">
            <div class="student-avatar">${Utils.escapeHtml(initial)}</div>
            <div class="student-info">
              <div class="student-name">${Utils.escapeHtml(name)}</div>
              <div class="student-meta">
                <button type="button" class="btn btn-sm" style="height:20px;padding:0 6px;font-size:10px;gap:4px;" data-action="copy-nim" data-nim="${Utils.escapeHtml(p.nim)}" title="Salin NIM">
                  <span class="student-nim">${Utils.escapeHtml(p.nim)}</span>
                  ${ico("copy", 10)}
                </button>
                ${email ? `<span style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:130px;" title="${Utils.escapeHtml(email)}">${Utils.escapeHtml(email)}</span>` : ""}
                ${hp ? `<span>${Utils.escapeHtml(hp)}</span>` : ""}
              </div>
            </div>
            <span class="student-rank" style="font-size:10px; color:var(--text-secondary); font-variant-numeric:tabular-nums; flex-shrink:0;">${i + 1}</span>
          </div>`;
        })
        .join("");

      el.innerHTML = `
        <div class="toolbar-stack">
          <div class="mhs-scope-list" role="group" aria-label="Pilih daftar mahasiswa">
            <button type="button" class="mhs-scope-chip${State.mhsCourseFilter === "all" ? " active" : ""}" data-action="set-mhs-course" data-course="all" aria-pressed="${State.mhsCourseFilter === "all" ? "true" : "false"}">
              ${ico("groups", 12)}<span>Semua Mahasiswa</span><span class="mhs-scope-count">${all.length}</span>
            </button>
            ${courseOptions
              .map(
                (opt) =>
                  `<button type="button" class="mhs-scope-chip${State.mhsCourseFilter === opt.code ? " active" : ""}" data-action="set-mhs-course" data-course="${Utils.escapeHtml(opt.code)}" aria-pressed="${State.mhsCourseFilter === opt.code ? "true" : "false"}" title="${Utils.escapeHtml(opt.title)}">
                    <span>${Utils.escapeHtml(opt.title)}</span><span class="mhs-scope-count">${opt.count}</span>
                  </button>`,
              )
              .join("")}
          </div>
          <div class="search-box">
            <span class="search-ico">${ico("search", 14)}</span>
            <input type="text" id="mhs-search-input" class="search-input" placeholder="Cari nama atau NIM..." value="${Utils.escapeHtml(State.mhsSearch)}" autocomplete="off" />
            <button type="button" id="mhs-search-clear" class="search-clear${State.mhsSearch ? " visible" : ""}" data-action="clear-mhs-search" aria-label="Hapus pencarian" title="Hapus pencarian">${ico("close", 13)}</button>
          </div>
        </div>
        <div class="student-list-card" id="group-maker-card">
          <div class="student-list-header">
            <div style="display:flex; align-items:center; gap:6px; min-width:0;">
              ${ico("groups", 15)}
              <span>Bagi Kelompok</span>
              <span id="group-scope-label" class="student-count"></span>
            </div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; padding:10px 12px; align-items:center;">
            <input type="number" id="group-count" class="settings-input" min="1" max="${all.length}" value="${Math.max(2, Math.min(6, all.length))}" style="width:76px; height:30px; padding:0 8px;" aria-label="Jumlah kelompok" />
            <select id="group-method" class="settings-select" style="width:auto; height:30px; padding:0 8px;" aria-label="Metode pengelompokan">
              <option value="random">Acak</option>
              <option value="sequential">Berurutan</option>
            </select>
            <button type="button" class="btn btn-sm btn-primary" data-action="create-groups">${ico("sparkle", 13)}<span>Buat Kelompok</span></button>
          </div>
          <div id="group-results" style="padding:0 12px 10px;"></div>
        </div>
        <div class="student-list-card">
          <div class="student-list-header">
            <div style="display:flex; align-items:center; gap:6px;">
              ${ico("groups", 15)}
              <span>Daftar Mahasiswa</span>
              <span id="mhs-visible-count" class="student-count">${all.length}</span>
            </div>
            <button type="button" id="copy-mhs" class="btn btn-sm btn-primary" data-action="copy-all-mhs">
              ${ico("copy", 13)}<span>Salin Semua</span>
            </button>
          </div>
          <div class="student-model-list">${rows}</div>
          <div id="mhs-empty-filter" class="empty-state" hidden>
            <div class="empty-icon">${ico("search", 26)}</div>
            <div class="empty-title">Mahasiswa Tidak Ditemukan</div>
            <div class="empty-desc">Coba pilih mata kuliah lain atau ubah kata kunci pencarian.</div>
          </div>
        </div>`;

      this.bindMhsEvents(el);
      this.applyMhsFilter();
    },

    bindMhsEvents(el) {
      if (!el || el.dataset.delegated === "true") return;
      el.dataset.delegated = "true";

      el.addEventListener("input", (e) => {
        const target = getEventElement(e);
        if (target?.id === "mhs-search-input") {
          State.mhsSearch = target.value || "";
          UIRenderer.byId("mhs-search-clear")?.classList.toggle(
            "visible",
            Boolean(State.mhsSearch),
          );
          this.applyMhsFilter();
        }
      });

      el.addEventListener("click", (e) => {
        const actionEl = getEventActionTarget(e, "[data-action]");
        if (!actionEl) return;
        const action = actionEl.dataset.action;

        if (action === "set-mhs-course") {
          e.stopPropagation();
          State.mhsCourseFilter = actionEl.dataset.course || "all";
          this.applyMhsFilter();
          return;
        }

        if (action === "clear-mhs-search") {
          e.stopPropagation();
          State.mhsSearch = "";
          const input = UIRenderer.byId("mhs-search-input");
          if (input) {
            input.value = "";
            input.focus?.();
          }
          UIRenderer.byId("mhs-search-clear")?.classList.remove("visible");
          this.applyMhsFilter();
          return;
        }

        if (action === "copy-nim") {
          e.stopPropagation();
          const nim = actionEl.dataset.nim || "";
          if (nim) Utils.copy(nim, `NIM disalin: ${nim}`);
          return;
        }

        if (action === "copy-all-mhs") {
          e.stopPropagation();
          const visibleRows = Array.from(el.querySelectorAll(".student-row")).filter(
            (row) => !row.hidden,
          );
          if (!visibleRows.length) {
            Utils.toast("Tidak ada mahasiswa untuk disalin");
            return;
          }
          const txt = visibleRows
            .map(
              (row, i) =>
                `${i + 1}. ${row.dataset.name || "-"} (${row.dataset.nim || "-"})`,
            )
            .join("\n");
          Utils.copy(txt, "Daftar mahasiswa disalin");
          return;
        }

        if (action === "create-groups") {
          e.stopPropagation();
          const count = parseInt(UIRenderer.byId("group-count")?.value || "0", 10);
          const method = UIRenderer.byId("group-method")?.value || "random";
          const students = Array.from(el.querySelectorAll(".student-row"))
            .filter((row) => !row.hidden)
            .map((row) => ({ nama_mahasiswa: row.dataset.name || "-", nim: row.dataset.nim || "-" }));
          if (!students.length) {
            Utils.toast("Tidak ada mahasiswa untuk dibagi");
            return;
          }
          if (isNaN(count) || count < 1 || count > students.length) {
            Utils.toast(`Jumlah kelompok harus antara 1 dan ${students.length}`);
            return;
          }
          const list = students.slice();
          if (method === "random") list.sort(() => Math.random() - 0.5);
          const groups = Array.from({ length: count }, () => []);
          list.forEach((student, idx) => groups[idx % count].push(student));
          this._saveGroups(this._currentScope(), groups);
          this._renderGroups(groups);
          Utils.toast(`${count} kelompok dibuat untuk ${this._scopeLabel()}`);
          return;
        }

        if (action === "copy-groups") {
          e.stopPropagation();
          const groups = this._loadGroups();
          if (!groups.length) return;
          const txt = groups
            .map((group, idx) => {
              const lines = group.map(
                (s, i) => `${i + 1}. ${s.nama_mahasiswa || "-"} (${s.nim || "-"})`,
              );
              return `KELOMPOK ${idx + 1} (${group.length} mahasiswa)\n${lines.join("\n")}`;
            })
            .join("\n\n");
          Utils.copy(
            `${this._scopeLabel()}\n\n${txt}`,
            "Data kelompok disalin",
          );
          return;
        }

        if (action === "delete-groups") {
          e.stopPropagation();
          this._saveGroups(this._currentScope(), []);
          this._renderGroups([]);
          Utils.toast("Data kelompok dihapus");
        }
      });
    },

    _currentScope() {
      return State.mhsCourseFilter || "all";
    },

    _scopeLabel() {
      const active = UIRenderer.byId("mhs-tab-tab")?.querySelector(
        ".mhs-scope-chip.active",
      );
      const label = active?.querySelector("span")?.textContent?.trim();
      return label || "Semua Mahasiswa";
    },

    _loadAllGroups() {
      try {
        const raw = JSON.parse(
          localStorage.getItem("mentari_groups_v1") || "null",
        );
        if (Array.isArray(raw)) return raw.length ? { all: raw } : {};
        return raw && typeof raw === "object" ? raw : {};
      } catch (_) {
        return {};
      }
    },

    _saveGroups(scope, groups) {
      const map = this._loadAllGroups();
      const key = scope || "all";
      if (Array.isArray(groups) && groups.length) map[key] = groups;
      else delete map[key];
      try {
        localStorage.setItem("mentari_groups_v1", JSON.stringify(map));
      } catch (_) {}
    },

    _loadGroups(scope = this._currentScope()) {
      const map = this._loadAllGroups();
      const groups = map[scope];
      return Array.isArray(groups) ? groups : [];
    },

    _renderGroups(groups) {
      const box = UIRenderer.byId("group-results");
      if (!box) return;
      if (!Array.isArray(groups) || !groups.length) {
        box.innerHTML = "";
        return;
      }
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <span style="font-size:11px; font-weight:700; color:var(--text-secondary);">Hasil (${groups.length} kelompok)</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-sm" data-action="copy-groups">${ico("copy", 12)}<span>Salin</span></button>
            <button type="button" class="btn btn-sm btn-danger" data-action="delete-groups">${ico("trash", 12)}<span>Hapus</span></button>
          </div>
        </div>
        ${groups
          .map(
            (group, idx) => `
          <div style="border:1px solid var(--border-color, rgba(128,128,128,.3)); border-radius:8px; padding:8px 10px; margin-bottom:6px;">
            <div style="font-size:11px; font-weight:700; margin-bottom:4px;">Kelompok ${idx + 1} (${group.length})</div>
            ${group
              .map(
                (s, i) =>
                  `<div style="font-size:11px; padding:1px 0;">${i + 1}. ${Utils.escapeHtml(s.nama_mahasiswa || "-")} <span style="opacity:.6;">(${Utils.escapeHtml(s.nim || "-")})</span></div>`,
              )
              .join("")}
          </div>`,
          )
          .join("")}
      `;
    },

    applyMhsFilter() {
      const mhsEl = UIRenderer.byId("mhs-tab-tab");
      if (!mhsEl) return;
      const courseCode = State.mhsCourseFilter || "all";
      const q = (State.mhsSearch || "").trim().toLowerCase();
      let visibleCount = 0;

      mhsEl.querySelectorAll(".student-row").forEach((row) => {
        const courses = (row.dataset.courses || "").split(",");
        const matchesCourse =
          courseCode === "all" || courses.includes(courseCode);
        const matchesQuery =
          !q || (row.dataset.search || "").toLowerCase().includes(q);
        const show = matchesCourse && matchesQuery;
        row.hidden = !show;
        if (show) visibleCount++;
      });

      const countEl = UIRenderer.byId("mhs-visible-count");
      if (countEl) countEl.textContent = String(visibleCount);
      const emptyEl = UIRenderer.byId("mhs-empty-filter");
      if (emptyEl) emptyEl.hidden = visibleCount > 0;

      mhsEl.querySelectorAll(".mhs-scope-chip").forEach((chip) => {
        const active = (chip.dataset.course || "all") === courseCode;
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-pressed", active ? "true" : "false");
      });

      const scopeLabel =
        courseCode === "all"
          ? "Semua Mahasiswa"
          : this._scopeLabel() || "Mata Kuliah";
      const groupScopeEl = UIRenderer.byId("group-scope-label");
      if (groupScopeEl) groupScopeEl.textContent = scopeLabel;

      const groupCount = UIRenderer.byId("group-count");
      if (groupCount) {
        const max = Math.max(1, visibleCount);
        groupCount.max = String(max);
        const current = parseInt(groupCount.value || "0", 10);
        if (isNaN(current) || current > max) {
          groupCount.value = String(Math.max(2, Math.min(6, max)));
        }
      }

      this._renderGroups(this._loadGroups(courseCode));
    },

    _filterNotifs(items = []) {
      const list = Array.isArray(items) ? items : [];
      const scope = Utils.getNotifScope();
      const dismissed = Utils.getDismissedNotifIds();
      const activeAll = list.filter(
        (item) => !dismissed.has(Utils.getNotifId(item)),
      );
      const activeMine = activeAll.filter(
        (item) =>
          item.isReplyToMe === true ||
          item.type === "task" ||
          item.type === "deadline",
      );
      const activeRetracted = activeAll.filter(
        (item) => item.type === "retracted",
      );
      const visibleList =
        scope === "all"
          ? activeAll
          : scope === "retracted"
            ? activeRetracted
            : activeMine;
      return { scope, activeAll, activeMine, activeRetracted, visibleList };
    },

    notif(items = []) {
      const el = UIRenderer.byId("notif-tab-tab");
      const { scope, activeAll, activeMine, activeRetracted, visibleList } =
        this._filterNotifs(App.getAllNotifications(items));

      const badge = UIRenderer.byId("notif-tab-badge");
      if (badge) {
        badge.textContent = visibleList.length ? String(visibleList.length) : "";
        badge.style.display = visibleList.length ? "inline-flex" : "none";
      }

      if (!el) return;

      const toolbarHtml = `
                  <div class="notif-toolbar">
          <div class="notif-toolbar-top">
            <span style="font-size:11.5px; font-weight:600; color:var(--text-secondary);">
              ${visibleList.length ? `${visibleList.length} notifikasi` : "Pemberitahuan MENTARI"}
            </span>
            <div class="notif-toolbar-actions">
              <button type="button" id="notif-refresh-btn" class="btn btn-sm" data-action="refresh-notifs">
                ${ico("refresh", 13)}<span>Periksa Sekarang</span>
              </button>
              <button type="button" id="notif-clear-all-btn" class="btn btn-sm btn-danger" data-action="clear-all-notifs" ${visibleList.length === 0 ? "disabled" : ""}>
                ${ico("trash", 12)}<span>Hapus Semua</span>
              </button>
            </div>
          </div>
          <div class="notif-scope-bar">
            <span style="font-size:11px; color:var(--text-secondary); font-weight:600;">Tampilkan</span>
            <div class="segmented" role="group" aria-label="Filter notifikasi">
              <button type="button" class="segmented-btn${scope === "mine" ? " active" : ""}" data-action="set-notif-scope" data-scope="mine" aria-pressed="${scope === "mine" ? "true" : "false"}">Ke Saya (${activeMine.length})</button>
              <button type="button" class="segmented-btn${scope === "retracted" ? " active" : ""}" data-action="set-notif-scope" data-scope="retracted" aria-pressed="${scope === "retracted" ? "true" : "false"}">Ditarik (${activeRetracted.length})</button>
              <button type="button" class="segmented-btn${scope === "all" ? " active" : ""}" data-action="set-notif-scope" data-scope="all" aria-pressed="${scope === "all" ? "true" : "false"}">Semua (${activeAll.length})</button>
            </div>
          </div>
        </div>
      `;

      if (!visibleList.length) {
        const emptyTitle =
          scope === "retracted"
            ? "Belum Ada Postingan Ditarik"
            : scope === "mine" && activeAll.length > 0
              ? "Belum Ada Balasan ke Kamu"
              : "Belum Ada Notifikasi";
        const emptyDesc =
          scope === "retracted"
            ? "Belum ada topik atau balasan yang hilang dari forum. Ekstensi menyimpan salinan forum setiap pemeriksaan, lalu menandai topik atau balasan yang tidak ada lagi."
            : scope === "mine" && activeAll.length > 0
              ? "Tidak ada balasan dosen pada reply kamu. Klik Semua untuk melihat balasan dosen lainnya."
              : "Belum ada tugas baru atau balasan terbaru dari dosen.";
        el.innerHTML = `
          ${toolbarHtml}
          <div class="empty-state">
            <div class="empty-icon">${ico("notif", 28)}</div>
            <div class="empty-title">${emptyTitle}</div>
            <div class="empty-desc">${emptyDesc}</div>
          </div>`;
        this.bindNotifEvents(el);
        return;
      }

      const cardsHtml = visibleList
        .map((item) => {
          const notifId = Utils.getNotifId(item);
          const dateLabel = ForumTime.format(item.date) || "-";
          const editedInfo = item.edited
            ? ForumTime.editInfo({
                edited: true,
                edited_at: item.editedAt || null,
                created_at: item.date || null,
              })
            : null;
          const editBadge = item.editKnown
            ? item.edited
              ? `<span style="display:inline-flex;align-items:center;padding:1px 5px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-size:9.5px;font-weight:700;" title="${Utils.escapeHtml(editedInfo?.editedText ? `Diedit: ${editedInfo.editedText}` : "Sudah diedit")}">Diedit${editedInfo?.editedText ? ` • ${Utils.escapeHtml(editedInfo.editedText)}` : ""}</span>`
              : `<span style="display:inline-flex;align-items:center;padding:1px 5px;border-radius:999px;background:var(--bg-hover);color:var(--text-secondary);font-size:9.5px;font-weight:600;">Tidak diedit</span>`
            : "";
          const itemUrl = Utils.safeUrl(item.url);
          const courseLabel = item.courseTitle
            ? `<div class="notif-card-course">${Utils.escapeHtml(item.courseTitle)}</div>`
            : "";
          return `
            <div class="notif-card">
              ${courseLabel}
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:6px;">
                <div style="font-weight:700; font-size:12.5px; color:var(--accent);">${Utils.escapeHtml(item.lecturerName || "Dosen")}</div>
                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:3px; flex-shrink:0;">
                  <div style="font-size:10.5px; color:var(--text-secondary); display:inline-flex; align-items:center; gap:4px; font-variant-numeric:tabular-nums;">
                    ${ico("clock", 11)} ${Utils.escapeHtml(dateLabel)}
                  </div>
                  ${editBadge}
                </div>
              </div>
              <div class="notif-content" style="font-size:12px; color:var(--text-primary); line-height:1.5; margin-bottom:10px;">${Utils.escapeHtml(item.content)}</div>
              <div class="notif-card-footer">
                <a href="${Utils.escapeHtml(itemUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm">
                  ${ico("external", 12)}<span>${Utils.escapeHtml(item.urlLabel || "Lihat Diskusi")}</span>
                </a>
                <button type="button" class="btn btn-icon-sq btn-danger" data-action="dismiss-notif" data-notif-id="${Utils.escapeHtml(notifId)}" title="Hapus notifikasi" aria-label="Hapus notifikasi">
                  ${ico("trash", 13)}
                </button>
              </div>
            </div>
          `;
        })
        .join("");

      el.innerHTML = toolbarHtml + cardsHtml;
      this.bindNotifEvents(el);
    },

    bindNotifEvents(el) {
      if (!el || el.dataset.delegated === "true") return;
      el.dataset.delegated = "true";

      el.addEventListener("click", async (e) => {
        const actionEl = getEventActionTarget(e, "[data-action]");
        if (!actionEl || actionEl.disabled) return;
        const action = actionEl.dataset.action;

        if (action === "set-notif-scope") {
          e.stopPropagation();
          const rawScope = actionEl.dataset.scope;
          const scope =
            rawScope === "all" || rawScope === "retracted"
              ? rawScope
              : "mine";
          Utils.setNotifScope(scope);
          this.notif(App.getAllNotifications());
          return;
        }

        if (action === "dismiss-notif") {
          e.stopPropagation();
          const id = actionEl.dataset.notifId;
          if (id) {
            Utils.addDismissedNotifIds([id]);
            this.notif(App.getAllNotifications());
            Utils.toast("Notifikasi dihapus");
          }
          return;
        }

        if (action === "clear-all-notifs") {
          e.stopPropagation();
          const { visibleList } = this._filterNotifs(
            App.getAllNotifications(),
          );
          const ids = visibleList.map((item) => Utils.getNotifId(item));
          if (ids.length) {
            Utils.addDismissedNotifIds(ids);
            this.notif(App.getAllNotifications());
            Utils.toast("Semua notifikasi dibersihkan");
          }
          return;
        }

        if (action !== "refresh-notifs") return;
        e.stopPropagation();

        if (!State.courseDataList.length) {
          Utils.toast("Data mata kuliah belum dimuat");
          return;
        }

        actionEl.disabled = true;
        actionEl.innerHTML = `${ico("refresh", 13, "mentari-spin")}<span>Memeriksa...</span>`;
        try {
          await App.syncLecturerNotifications(State.courseDataList, true);
        } finally {
          if (UIRenderer.byId("notif-refresh-btn") === actionEl) {
            actionEl.disabled = false;
            actionEl.innerHTML = `${ico("refresh", 13)}<span>Periksa Sekarang</span>`;
          }
        }
      });
    },

    updateProfileAvatar() {
      const root = UIRenderer.getRoot?.() || document;
      const avatar = root.querySelector(".settings-avatar");
      if (!avatar) return;
      const username = State.userInfo?.username || "";
      const name =
        State.userInfo?.fullname || State.userInfo?.username || "Mahasiswa UNPAM";
      const photo = ProfilePhoto.getFor(username);
      if (photo) {
        if (avatar.dataset.photo === photo) return;
        avatar.dataset.photo = photo;
        avatar.innerHTML = `<img src="${Utils.escapeHtml(photo)}" alt="Foto Profil" />`;
      } else if (avatar.dataset.photo) {
        delete avatar.dataset.photo;
        avatar.textContent = String(name).charAt(0).toUpperCase();
      }
    },

    settings(info) {
      const el = UIRenderer.byId("set-tab-tab");
      if (!el) return;
      const profile = info || {
        fullname: "Mahasiswa UNPAM",
        username: "-",
        role: "Student",
      };
      const fullname = profile.fullname || "Mahasiswa UNPAM";
      const username = profile.username || "-";
      const role = profile.role || "Student";

      const currentModel =
        (
          localStorage.getItem(Config.STORAGE_KEYS.GEMINI_MODEL) ||
          FALLBACK_MODELS[0]
        ).replace(/"/g, "") || FALLBACK_MODELS[0];
      const isCustom = !PRESET_MODELS.some((m) => m.id === currentModel);
      const currentThinking = (() => {
        try {
          const raw = localStorage.getItem(Config.STORAGE_KEYS.THINKING_LEVEL) || "auto";
          const val = raw.replace(/"/g, "").trim();
          return THINKING_LEVELS.includes(val) ? val : "auto";
        } catch (_) {
          return "auto";
        }
      })();
      const isGeminiEnabled =
        Utils.get(Config.STORAGE_KEYS.GEMINI_ENABLED) !== false;
      const isAutoFinishQuiz =
        Utils.get(Config.STORAGE_KEYS.AUTO_FINISH_QUIZ) !== false;
      const isBrowserNotif = Utils.get(Config.STORAGE_KEYS.BROWSER_NOTIF) === true;
      const themeMode = Utils.getThemeMode();
      const detectCourses = Array.isArray(State.courseDataList)
        ? State.courseDataList
        : [];
      const detectScope =
        el._detectScope &&
        (el._detectScope === "all" ||
          detectCourses.some((c) => c.kode_course === el._detectScope))
          ? el._detectScope
          : "all";
      el._detectScope = detectScope;
      const detectValues = TaskDetect.effective(detectScope);

      el._currentModel = currentModel;
      el._liveModelsLoaded = false;

      const profilePhoto = ProfilePhoto.getFor(username);

      el.innerHTML = `
        <div class="settings-profile">
          <a class="settings-avatar-link" href="https://my.unpam.ac.id/beranda" target="_blank" rel="noopener noreferrer" title="Buka profil di my.unpam" aria-label="Buka profil di my.unpam">
            <div class="settings-avatar"${profilePhoto ? ` data-photo="${Utils.escapeHtml(profilePhoto)}"` : ""}>${profilePhoto ? `<img src="${Utils.escapeHtml(profilePhoto)}" alt="Foto Profil" />` : Utils.escapeHtml(fullname.charAt(0))}</div>
          </a>
          <div style="min-width:0;">
            <div class="settings-label">${Utils.escapeHtml(fullname)}</div>
            <div class="settings-desc">${Utils.escapeHtml(username)} &bull; ${Utils.escapeHtml(role)}</div>
          </div>
        </div>

        <div class="settings-quick-links">
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" class="btn btn-sm">
            ${ico("key", 14)}<span>API Key</span>
          </a>
          <a href="https://aistudio.google.com/app/rate-limit" target="_blank" rel="noopener noreferrer" class="btn btn-sm">
            ${ico("bolt", 14)}<span>Rate Limit</span>
          </a>
          <a href="https://ai.google.dev/gemini-api/docs/models" target="_blank" rel="noopener noreferrer" class="btn btn-sm" style="grid-column: span 2;">
            ${ico("search", 14)}<span>Daftar Model Gemini</span>
          </a>
        </div>

        <div class="settings-section">
          <div class="settings-section-header">
            <span style="display:inline-flex;align-items:center;gap:6px;">${ico("settings", 14)}<span>Tampilan &amp; Fitur Bantuan</span></span>
          </div>
          <div class="settings-row">
            <div class="settings-row-main">
              <div class="settings-row-title">Tema Panel</div>
              <div class="settings-row-desc">Ikuti tampilan MENTARI atau pilih manual</div>
            </div>
            <div class="segmented" role="group" aria-label="Tema Panel">
              <button type="button" class="segmented-btn ${themeMode === "auto" ? "active" : ""}" data-action="set-theme" data-theme-mode="auto" aria-pressed="${themeMode === "auto" ? "true" : "false"}">Auto</button>
              <button type="button" class="segmented-btn ${themeMode === "dark" ? "active" : ""}" data-action="set-theme" data-theme-mode="dark" aria-pressed="${themeMode === "dark" ? "true" : "false"}">Gelap</button>
              <button type="button" class="segmented-btn ${themeMode === "light" ? "active" : ""}" data-action="set-theme" data-theme-mode="light" aria-pressed="${themeMode === "light" ? "true" : "false"}">Terang</button>
            </div>
          </div>
          <div class="settings-row">
            <div class="settings-row-main">
              <div class="settings-row-title">${ico("sparkle", 14)}<span>AI Chatbot (Gemini)</span></div>
              <div class="settings-row-desc">Tampilkan tombol bantuan AI di halaman forum</div>
            </div>
            <label class="switch"><input type="checkbox" id="set-gemini" ${isGeminiEnabled ? "checked" : ""}><span class="slider"></span></label>
          </div>
          <div class="settings-row">
            <div class="settings-row-main">
              <div class="settings-row-title">${ico("quiz", 14)}<span>Auto Finish Quiz</span></div>
              <div class="settings-row-desc">Selesaikan kuis otomatis setelah semua soal terjawab</div>
            </div>
            <label class="switch"><input type="checkbox" id="set-quiz" ${isAutoFinishQuiz ? "checked" : ""}><span class="slider"></span></label>
          </div>
          <div class="settings-row">
            <div class="settings-row-main">
              <div class="settings-row-title">${ico("notif", 14)}<span>Notifikasi Browser</span></div>
              <div class="settings-row-desc">Beri tahu saat ada balasan dosen atau tugas baru</div>
            </div>
            <label class="switch"><input type="checkbox" id="set-browser-notif" ${isBrowserNotif ? "checked" : ""}><span class="slider"></span></label>
          </div>
        </div>

        <div class="settings-section">
          <div class="settings-section-header">
            <span style="display:inline-flex;align-items:center;gap:6px;">${ico("tasks", 14)}<span>Deteksi Tugas</span></span>
          </div>
          <div style="padding:10px 12px;">
            <label for="set-detect-scope" style="display:block; font-size:11px; color:var(--text-secondary); margin-bottom:4px;">Berlaku untuk</label>
            <select id="set-detect-scope" class="settings-select" style="cursor:pointer;">
              <option value="all" ${detectScope === "all" ? "selected" : ""}>Semua Mata Kuliah</option>
              ${detectCourses
                .map((c) => {
                  const code = c.kode_course || "";
                  const title = cleanCourseTitle(
                    c.coursename || c.nama_mata_kuliah || code,
                  );
                  return `<option value="${Utils.escapeHtml(code)}" ${detectScope === code ? "selected" : ""}>${Utils.escapeHtml(title)}</option>`;
                })
                .join("")}
            </select>
            <div id="set-detect-rows" style="margin-top:6px;">
              ${DETECT_TYPES.map(
                (t) => `
                  <div class="settings-row" style="padding:8px 0;">
                    <div class="settings-row-main">
                      <div class="settings-row-title">${Utils.escapeHtml(t.label)}</div>
                      <div class="settings-row-desc">${Utils.escapeHtml(t.desc)}</div>
                    </div>
                    <label class="switch"><input type="checkbox" data-detect-type="${t.key}" ${detectValues[t.key] ? "checked" : ""}><span class="slider"></span></label>
                  </div>
                `,
              ).join("")}
            </div>
            <button type="button" id="set-detect-reset" class="btn btn-sm" data-action="reset-detect-course" style="margin-top:6px;" ${detectScope === "all" ? "hidden" : ""}>Pakai Pengaturan Semua</button>
          </div>
        </div>

        <div class="settings-section">
          <div class="settings-section-header">
            <span style="display:inline-flex;align-items:center;gap:6px;">${ico("sparkle", 14)}<span>Konfigurasi Model</span></span>
            <span id="set-model-status" style="font-size:10px; color:var(--text-secondary);">${isCustom ? "Custom" : "Preset"}</span>
          </div>
          <div style="padding:10px 12px;">
            <select id="set-gemini-model" class="settings-select" style="cursor:pointer;">
              ${PRESET_MODELS.map(
                (m) => `<option value="${m.id}" ${currentModel === m.id ? "selected" : ""}>${Utils.escapeHtml(m.label)}</option>`,
              ).join("")}
              <option value="custom" ${isCustom ? "selected" : ""}>Model Lainnya...</option>
            </select>
            <label for="set-thinking-level" style="display:block; margin-top:10px; font-size:11px; color:var(--text-secondary);">Thinking Level AI (Gemini Gen-4 / 3.6+):</label>
            <select id="set-thinking-level" class="settings-select" style="cursor:pointer; margin-top:4px;">
              ${THINKING_LEVELS.map(
                (lvl) => `<option value="${lvl}" ${currentThinking === lvl ? "selected" : ""}>${lvl === "auto" ? "Otomatis (default model)" : lvl.charAt(0).toUpperCase() + lvl.slice(1)}</option>`,
              ).join("")}
            </select>
            <div id="set-gemini-custom-wrap" style="display:${isCustom ? "block" : "none"}; margin-top:8px;">
              <input type="text" id="set-gemini-custom" class="settings-input" placeholder="Contoh: gemini-2.5-flash" value="${isCustom ? Utils.escapeHtml(currentModel) : ""}" />
              <div id="set-model-list" class="settings-model-list">
                <div style="text-align:center; padding:12px; color:var(--text-secondary); font-size:11px;">Memuat daftar model...</div>
              </div>
            </div>
          </div>
        </div>

        <button type="button" id="set-api-btn" class="btn btn-primary" data-action="update-api-key" style="width:100%; height:36px; margin-bottom:10px;">
          ${ico("key", 15)}<span>Update API Key</span>
        </button>

        <div class="settings-disclaimer">
          <div style="display:flex; align-items:center; gap:5px; margin-bottom:3px; color:var(--accent); font-size:10.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.4px;">
            ${ico("warning", 13)}<span>Catatan</span>
          </div>
          <p style="font-size:10.5px; line-height:1.5; margin:0; color:var(--text-secondary);">Periksa kembali jawaban sebelum dikirim. Jika muncul error kuota, coba ganti model Gemini lain di atas.</p>
        </div>

        <div class="settings-footer">
          <span>v${APP_VERSION} &bull; by <a href="https://github.com/rifkillah" style="color:var(--accent); text-decoration:none;" target="_blank" rel="noopener noreferrer">Rifkillah</a></span>
          <button type="button" id="set-update-btn" data-action="check-update" style="background:none; border:none; color:inherit; font-size:inherit; cursor:pointer; text-decoration:underline; padding:0;">Cek Update</button>
        </div>
      `;

      this.bindSettingsEvents(el);

      if (isCustom) {
        el._liveModelsLoaded = true;
        this._loadModelList(currentModel);
      }
    },

    updateDetectControls(el) {
      if (!el) return;
      const scope = el._detectScope || "all";
      const values = TaskDetect.effective(scope);
      el.querySelectorAll("input[data-detect-type]").forEach((input) => {
        input.checked = values[input.dataset.detectType] !== false;
      });
      const resetBtn = UIRenderer.byId("set-detect-reset");
      if (resetBtn) resetBtn.hidden = scope === "all";
    },

    refreshTaskViews() {
      if (Array.isArray(State.courseDataList) && State.courseDataList.length) {
        Renderers.forum(State.courseDataList);
      }
    },

    bindSettingsEvents(el) {
      if (!el || el.dataset.delegated === "true") return;
      el.dataset.delegated = "true";

      el.addEventListener("change", (e) => {
        const target = getEventElement(e);
        if (!target) return;

        if (target.id === "set-detect-scope") {
          el._detectScope = target.value || "all";
          this.updateDetectControls(el);
          return;
        }

        if (target.matches && target.matches("input[data-detect-type]")) {
          const key = target.dataset.detectType;
          const scope = el._detectScope || "all";
          TaskDetect.set(scope, key, target.checked);
          const meta = DETECT_TYPES.find((t) => t.key === key);
          Utils.toast(
            `${meta?.label || key} ${target.checked ? "diaktifkan" : "dinonaktifkan"}${scope === "all" ? "" : " untuk matkul ini"}`,
          );
          this.refreshTaskViews();
          return;
        }

        if (target.id === "set-gemini") {
          Utils.save(Config.STORAGE_KEYS.GEMINI_ENABLED, target.checked);
          Utils.toast(
            target.checked
              ? "AI Chatbot (Gemini) diaktifkan"
              : "AI Chatbot (Gemini) dinonaktifkan",
          );
          setTimeout(() => location.reload(), 600);
          return;
        }

        if (target.id === "set-quiz") {
          Utils.save(Config.STORAGE_KEYS.AUTO_FINISH_QUIZ, target.checked);
          Utils.toast(
            target.checked
              ? "Auto Finish Quiz diaktifkan"
              : "Auto Finish Quiz dinonaktifkan",
          );
          return;
        }

        if (target.id === "set-browser-notif") {
          const enable = target.checked;
          if (!enable) {
            Utils.save(Config.STORAGE_KEYS.BROWSER_NOTIF, false);
            Utils.toast("Notifikasi browser dinonaktifkan");
            return;
          }
          if (typeof Notification === "undefined") {
            target.checked = false;
            Utils.save(Config.STORAGE_KEYS.BROWSER_NOTIF, false);
            Utils.toast("Browser ini tidak mendukung notifikasi");
            return;
          }
          const applyPermission = (perm) => {
            if (perm === "granted") {
              Utils.save(Config.STORAGE_KEYS.BROWSER_NOTIF, true);
              Utils.toast("Notifikasi browser diaktifkan");
              showBrowserNotification(
                "Notifikasi browser aktif",
                "Kamu akan diberi tahu saat ada balasan dosen atau tugas baru.",
              );
            } else {
              target.checked = false;
              Utils.save(Config.STORAGE_KEYS.BROWSER_NOTIF, false);
              Utils.toast("Izin notifikasi tidak diberikan");
            }
          };
          if (Notification.permission === "granted") {
            applyPermission("granted");
          } else if (Notification.permission === "denied") {
            target.checked = false;
            Utils.save(Config.STORAGE_KEYS.BROWSER_NOTIF, false);
            Utils.toast("Izin notifikasi diblokir. Izinkan lewat pengaturan situs.");
          } else {
            try {
              Notification.requestPermission().then(applyPermission);
            } catch (_) {
              Notification.requestPermission(applyPermission);
            }
          }
          return;
        }

        if (target.id === "set-gemini-model") {
          const val = target.value;
          const customWrap = UIRenderer.byId("set-gemini-custom-wrap");
          const customInput = UIRenderer.byId("set-gemini-custom");
          if (val === "custom") {
            if (customWrap) customWrap.style.display = "block";
            customInput?.focus?.();
            if (!el._liveModelsLoaded) {
              el._liveModelsLoaded = true;
              this._loadModelList(el._currentModel || FALLBACK_MODELS[0]);
            }
          } else {
            if (customWrap) customWrap.style.display = "none";
            Utils.save(Config.STORAGE_KEYS.GEMINI_MODEL, val);
            Utils.toast("Model diperbarui: " + val);
            setTimeout(() => location.reload(), 600);
          }
          return;
        }

        if (target.id === "set-thinking-level") {
          const val = THINKING_LEVELS.includes(target.value) ? target.value : "auto";
          try {
            localStorage.setItem(Config.STORAGE_KEYS.THINKING_LEVEL, val);
          } catch (_) {}
          Utils.toast("Thinking Level AI: " + val);
          return;
        }

        if (target.id === "set-gemini-custom") {
          const val = (target.value || "").trim();
          if (val) {
            Utils.save(Config.STORAGE_KEYS.GEMINI_MODEL, val);
            Utils.toast("Model diperbarui: " + val);
            setTimeout(() => location.reload(), 600);
          }
        }
      });

      el.addEventListener("click", async (e) => {
        const modelItem = getEventActionTarget(e, ".mentari-model-item");
        if (modelItem) {
          e.stopPropagation();
          const val = modelItem.dataset.model;
          if (val) {
            Utils.save(Config.STORAGE_KEYS.GEMINI_MODEL, val);
            Utils.toast("Model diperbarui: " + val);
            setTimeout(() => location.reload(), 600);
          }
          return;
        }

        const actionEl = getEventActionTarget(e, "[data-action]");
        if (!actionEl) return;
        const action = actionEl.dataset.action;

        if (action === "reset-detect-course") {
          e.stopPropagation();
          TaskDetect.resetCourse(el._detectScope);
          this.updateDetectControls(el);
          this.refreshTaskViews();
          Utils.toast("Deteksi tugas memakai pengaturan semua mata kuliah");
          return;
        }

        if (action === "set-theme") {
          e.stopPropagation();
          const mode = actionEl.dataset.themeMode || "auto";
          try {
            localStorage.setItem(Config.STORAGE_KEYS.THEME_MODE, mode);
          } catch (_) {}
          el.querySelectorAll('[data-action="set-theme"]').forEach((btn) => {
            const active = btn.dataset.themeMode === mode;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-pressed", active ? "true" : "false");
          });
          Utils.applyTheme();
          Utils.toast(
            mode === "auto"
              ? "Tema Panel: Otomatis"
              : mode === "dark"
                ? "Tema Panel: Gelap"
                : "Tema Panel: Terang",
          );
          return;
        }

        if (action === "update-api-key") {
          e.stopPropagation();
          window.dispatchEvent(new CustomEvent("mentari-update-api-key"));
          return;
        }

        if (action === "check-update") {
          e.stopPropagation();
          if (actionEl.disabled) return;
          actionEl.disabled = true;
          actionEl.textContent = "Memeriksa...";
          try {
            const rel = await ApiService.checkUpdate();
            if (!rel || !rel.tag_name) {
              Utils.toast("Gagal memeriksa update. Coba lagi nanti.");
            } else {
              const parseVer = (v) =>
                String(v || "")
                  .replace(/^v/i, "")
                  .split(".")
                  .map((n) => parseInt(n, 10) || 0);
              const rn = parseVer(rel.tag_name);
              const cn = parseVer(APP_VERSION);
              let newer = false;
              for (let i = 0; i < Math.max(rn.length, cn.length); i++) {
                if ((rn[i] || 0) > (cn[i] || 0)) {
                  newer = true;
                  break;
                }
                if ((rn[i] || 0) < (cn[i] || 0)) break;
              }
              if (newer) {
                Utils.toast("Versi baru tersedia: " + rel.tag_name);
                if (rel.html_url) window.open(rel.html_url, "_blank");
              } else {
                Utils.toast("Sudah menggunakan versi terbaru.");
              }
            }
          } catch (_) {
            Utils.toast("Gagal memeriksa update. Coba lagi nanti.");
          } finally {
            actionEl.disabled = false;
            actionEl.textContent = "Cek Update";
          }
        }
      });
    },

    async _loadModelList(currentModel) {
      const listEl = UIRenderer.byId("set-model-list");
      const statusEl = UIRenderer.byId("set-model-status");
      if (!listEl) return;

      const rawKey = localStorage.getItem(Config.STORAGE_KEYS.GEMINI_API_KEY);
      const apiKey = rawKey
        ? (() => {
            try {
              return atob(rawKey);
            } catch (e) {
              return rawKey;
            }
          })()
        : null;

      if (!apiKey) {
        listEl.innerHTML = `<div style="text-align:center; padding:12px; color:var(--text-secondary); font-size:11px;">API Key belum diset. Kamu tetap bisa memilih model preset di atas.</div>`;
        if (statusEl) statusEl.textContent = "Preset";
        return;
      }

      const excluded = [
        "image",
        "tts",
        "transcribe",
        "embedding",
        "audio",
        "veo",
        "lyria",
        "robotics",
        "computer-use",
        "deep-research",
        "gemini-1.5",
        "gemini-2.0",
      ];

      const data = await ApiService.fetchGeminiModels(apiKey);
      if (!data || !data.models) {
        listEl.innerHTML = `<div style="text-align:center; padding:12px; color:var(--accent); font-size:11px;">Gagal memuat daftar model live. Gunakan preset di atas.</div>`;
        if (statusEl) statusEl.textContent = "Preset";
        return;
      }

      const models = data.models.filter((m) => {
        const name = String(m.name || "").toLowerCase();
        if (!name.includes("-flash")) return false;
        if (excluded.some((kw) => name.includes(kw))) return false;
        if (!m.supportedGenerationMethods?.includes("generateContent"))
          return false;
        return true;
      });

      if (statusEl) statusEl.textContent = `${models.length} model tersedia`;

      if (!models.length) {
        listEl.innerHTML = `<div style="text-align:center; padding:12px; color:var(--text-secondary); font-size:11px;">Tidak ada model flash lain yang tersedia.</div>`;
        return;
      }

      const stats = Utils.get(Config.STORAGE_KEYS.GEMINI_MODEL_STATS) || {};

      listEl.innerHTML = models
        .map((m) => {
          const modelId = m.name.replace("models/", "");
          const isActive = currentModel === modelId;
          const modelStats = stats[modelId] || {};
          const isLimited = modelStats.limited === true;

          return `
          <div class="mentari-model-item ${isActive ? "is-active" : ""} ${isLimited ? "is-limited" : ""}" data-model="${Utils.escapeHtml(modelId)}">
            <div style="width:8px; height:8px; border-radius:50%; flex-shrink:0; background:${isActive ? "var(--accent)" : isLimited ? "var(--accent)" : "var(--border-strong)"};"></div>
            <div style="flex:1; min-width:0;">
              <div style="font-size:12px; font-weight:${isActive ? "700" : "500"}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                ${Utils.escapeHtml(m.displayName || modelId)}
                ${isLimited ? `<span style="display:inline-flex;align-items:center;margin-left:6px;padding:1px 5px;border-radius:4px;background:var(--accent-soft);color:var(--accent);font-size:9px;font-weight:700;">LIMIT</span>` : ""}
              </div>
              <div style="font-size:10px; color:var(--text-secondary); margin-top:1px;">models/${Utils.escapeHtml(modelId)}</div>
            </div>
            ${isActive ? `<span style="color:var(--accent); flex-shrink:0;">${ico("check", 15)}</span>` : ""}
          </div>
        `;
        })
        .join("");

      const activeEl = Array.from(
        listEl.querySelectorAll(".mentari-model-item"),
      ).find((item) => item.dataset.model === currentModel);
      activeEl?.scrollIntoView?.({ block: "nearest" });
    },
  };

  const ForumWatch = {
    _author(item) {
      if (!item) return { name: "Tidak diketahui", role: "" };
      const mhs = item.mahasiswa || {};
      const dosen = item.dosen || {};
      const nim = String(
        item.nim || mhs.nim || item.username || mhs.username || "",
      ).trim();
      const isLecturer =
        item.role === "Lecturer" ||
        (item.id_dosen != null && !nim) ||
        (!nim && (item.nama_dosen || dosen.nama_dosen));
      const mhsName =
        mhs.nama ||
        mhs.nama_mahasiswa ||
        mhs.fullname ||
        mhs.name ||
        item.nama ||
        item.fullname ||
        nim;
      const dosenName =
        dosen.nama_dosen || dosen.nama || item.nama_dosen || item.fullname;
      if (isLecturer) {
        return { name: dosenName || "Dosen", role: "Dosen" };
      }
      return { name: mhsName || "Mahasiswa", role: "Mahasiswa" };
    },
    _snippet(item, max = 160) {
      const text = String(
        ForumRenderer.cleanForumText(item?.konten || item?.isi || "") || "",
      )
        .replace(/\s+/g, " ")
        .trim();
      if (!text) return "";
      return text.length > max ? `${text.slice(0, max - 1)}…` : text;
    },
    topicSnapshot(topic) {
      const author = this._author(topic);
      return {
        judul: String(topic?.judul || "Forum Diskusi").slice(0, 200),
        author: author.name,
        authorRole: author.role,
        date: topic?.createdAt || topic?.created_at || null,
        snippet: this._snippet(topic, 200),
        replies: null,
      };
    },
    replySnapshot(reply) {
      const author = this._author(reply);
      return {
        author: author.name,
        authorRole: author.role,
        date: reply?.createdAt || reply?.created_at || null,
        snippet: this._snippet(reply, 160),
      };
    },
    load() {
      const raw = Utils.get(Config.STORAGE_KEYS.FORUM_SNAPSHOTS);
      if (raw && typeof raw === "object" && raw.forums && typeof raw.forums === "object") {
        return raw;
      }
      return { version: 1, forums: {} };
    },
    apply(currentForums, now = Date.now()) {
      const snapshots = this.load();
      const retractions = [];
      const forums = Array.isArray(currentForums) ? currentForums : [];
      let order = 0;
      forums.forEach((forum) => {
        if (!forum || !forum.key || !forum.topics) return;
        const previous = snapshots.forums[forum.key];
        const hasBaseline = Boolean(previous && previous.topics);
        const nextTopics = {};
        const courseTitle = forum.courseTitle || "Mata Kuliah";
        const url = `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(forum.courseCode)}/forum/${encodeURIComponent(forum.forumSubId)}`;

        Object.keys(forum.topics).forEach((topicId) => {
          const entry = forum.topics[topicId];
          if (!entry) return;
          const prevTopic = previous?.topics?.[topicId] || null;
          const repliesKnown = entry.replies !== null && typeof entry.replies === "object";
          const replies = repliesKnown ? entry.replies : prevTopic?.replies || {};
          if (hasBaseline && prevTopic && repliesKnown) {
            Object.keys(prevTopic.replies || {}).forEach((replyId) => {
              if (Object.prototype.hasOwnProperty.call(replies, replyId)) return;
              const old = prevTopic.replies[replyId] || {};
              const author = old.author || "Tidak diketahui";
              const role = old.authorRole || "";
              const snippet = old.snippet ? ` Isi terakhir: "${old.snippet}"` : "";
              retractions.push({
                id: `retracted-reply-${forum.key}-${topicId}-${replyId}`,
                type: "retracted",
                retractedKind: "reply",
                isReplyToMe: false,
                courseTitle,
                lecturerName: "Balasan Ditarik",
                content: `Balasan oleh ${author}${role && author !== role ? ` (${role})` : ""} pada topik "${entry.judul || prevTopic.judul || "Forum Diskusi"}" sudah tidak ada di forum.${snippet}`,
                url,
                urlLabel: "Buka Forum",
                date: new Date(now - order).toISOString(),
                topicTitle: entry.judul || prevTopic.judul || "",
                authorName: author,
                authorRole: role,
                snippet: old.snippet || "",
              });
              order += 1;
            });
          }
          nextTopics[topicId] = {
            judul: entry.judul || prevTopic?.judul || "Forum Diskusi",
            author: entry.author || prevTopic?.author || "Tidak diketahui",
            authorRole: entry.authorRole || prevTopic?.authorRole || "",
            date: entry.date || prevTopic?.date || null,
            snippet: entry.snippet || prevTopic?.snippet || "",
            replies,
          };
        });

        snapshots.forums[forum.key] = {
          courseCode: forum.courseCode,
          courseTitle,
          forumSubId: forum.forumSubId,
          updatedAt: now,
          topics: nextTopics,
        };

        if (hasBaseline) {
          Object.keys(previous.topics || {}).forEach((topicId) => {
            if (Object.prototype.hasOwnProperty.call(nextTopics, topicId)) return;
            const old = previous.topics[topicId] || {};
            const author = old.author || "Tidak diketahui";
            const role = old.authorRole || "";
            const judul = old.judul || "Forum Diskusi";
            const snippet = old.snippet ? ` Isi terakhir: "${old.snippet}"` : "";
            const seenAt = ForumTime.format(old.date);
            retractions.push({
              id: `retracted-topic-${forum.key}-${topicId}`,
              type: "retracted",
              retractedKind: "topic",
              isReplyToMe: false,
              courseTitle,
              lecturerName: "Topik Ditarik",
              content: `Topik "${judul}" oleh ${author}${role && author !== role ? ` (${role})` : ""} sudah tidak ada di forum.${seenAt ? ` Terakhir terlihat: ${seenAt}.` : ""}${snippet}`,
              url,
              urlLabel: "Buka Forum",
              date: new Date(now - order).toISOString(),
              topicTitle: judul,
              authorName: author,
              authorRole: role,
              snippet: old.snippet || "",
            });
            order += 1;
          });
        }
      });

      const keys = Object.keys(snapshots.forums);
      if (keys.length > 400) {
        keys
          .sort(
            (a, b) =>
              (snapshots.forums[a].updatedAt || 0) -
              (snapshots.forums[b].updatedAt || 0),
          )
          .slice(0, keys.length - 400)
          .forEach((k) => delete snapshots.forums[k]);
      }
      snapshots.version = 1;
      snapshots.updatedAt = now;
      Utils.save(Config.STORAGE_KEYS.FORUM_SNAPSHOTS, snapshots);
      return { snapshots, retractions };
    },
  };

  const App = {
    async init() {
      if (localStorage.getItem(Config.STORAGE_KEYS.GEMINI_ENABLED) === null) {
        Utils.save(Config.STORAGE_KEYS.GEMINI_ENABLED, true);
      }
      UIRenderer.createPopup();
      ProfilePhoto.load();
      window.addEventListener("mentari-profile-photo", () =>
        ProfilePhoto.refresh(),
      );
      window.addEventListener("storage", (e) => {
        if (e.key === ProfilePhoto.KEY) ProfilePhoto.refresh();
      });
      window.MentariModern?.init?.({
        State,
        ApiService,
        Utils,
        Config,
        ForumRenderer,
        ForumTime,
        cleanCourseTitle,
        escapeHtml: Utils.escapeHtml,
        getCourses: () => State.courseDataList || [],
        getCurrentUser: () => State.userInfo || {},
      });
      this.intercept();

      const savedToken = Utils.get(Config.STORAGE_KEYS.AUTH_TOKEN);
      const liveToken = Utils.findTokenFromStorage();

      const savedInfo = savedToken ? Utils.decodeToken(savedToken) : null;
      const liveInfo = liveToken ? Utils.decodeToken(liveToken) : null;

      if (
        savedInfo &&
        liveInfo &&
        (savedInfo.userId !== liveInfo.userId ||
          savedInfo.username !== liveInfo.username)
      ) {
        Utils.remove(Config.STORAGE_KEYS.AUTH_TOKEN);
        Utils.remove(Config.STORAGE_KEYS.USER_INFO);
        Utils.remove(Config.STORAGE_KEYS.COURSE_DATA);
        Utils.remove(Config.STORAGE_KEYS.LECTURER_NOTIFS);
        Utils.remove(Config.STORAGE_KEYS.TASK_NOTIFS);
        Utils.remove(Config.STORAGE_KEYS.OPENED_TASKS_SEEN);
        Utils.remove(Config.STORAGE_KEYS.DEADLINE_NOTIFS_SEEN);
        Utils.remove(Config.STORAGE_KEYS.RETRACTED_NOTIFS);
        Utils.remove(Config.STORAGE_KEYS.FORUM_SNAPSHOTS);
      }

      const cachedUser = Utils.get(Config.STORAGE_KEYS.USER_INFO);
      if (cachedUser && typeof cachedUser === "object") {
        State.userInfo = cachedUser;
      }

      const cachedNotifs = Utils.get(Config.STORAGE_KEYS.LECTURER_NOTIFS);
      if (Array.isArray(cachedNotifs)) {
        State.lecturerNotifications = cachedNotifs;
      }
      const cachedTaskNotifs = Utils.get(Config.STORAGE_KEYS.TASK_NOTIFS);
      if (Array.isArray(cachedTaskNotifs)) {
        State.taskNotifications = cachedTaskNotifs;
      }
      const cachedRetracted = Utils.get(Config.STORAGE_KEYS.RETRACTED_NOTIFS);
      if (Array.isArray(cachedRetracted)) {
        State.retractedNotifications = cachedRetracted;
      }

      const t = liveToken || savedToken;
      if (t) this.handleToken(t);
      else this.render();

      window.addEventListener("mentari-toggle-popup", () =>
        window.toggleTokenPopup(),
      );

      let themeRaf = 0;
      const scheduleThemeSync = () => {
        if (
          !UIRenderer.getHost()?.classList.contains("active") ||
          Utils.getThemeMode() !== "auto"
        ) {
          return;
        }
        if (typeof requestAnimationFrame !== "function") {
          Utils.applyTheme();
          return;
        }
        if (themeRaf) return;
        themeRaf = requestAnimationFrame(() => {
          themeRaf = 0;
          Utils.applyTheme();
        });
      };

      if (document.body && typeof MutationObserver === "function") {
        new MutationObserver(scheduleThemeSync).observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class"],
        });
      }
      this.startRealtimeSync();
    },
    intercept() {
      const self = this;
      const origSetHeader = XMLHttpRequest.prototype.setRequestHeader;
      XMLHttpRequest.prototype.setRequestHeader = function (header, value) {
        if (!this._requestHeaders) this._requestHeaders = {};
        this._requestHeaders[header] = value;
        if (
          header.toLowerCase() === "authorization" &&
          String(value || "").includes("Bearer ")
        )
          self.handleToken(value);
        return origSetHeader.apply(this, arguments);
      };
      const origXHR = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function () {
        this.addEventListener("load", function () {
          const auth =
            this.getResponseHeader?.("Authorization") ||
            this._requestHeaders?.["Authorization"];
          if (auth) self.handleToken(auth);
        });
        return origXHR.apply(this, arguments);
      };
      const origFetch = window.fetch;
      window.fetch = async function () {
        const init = arguments[1];
        if (init?.headers) {
          const auth =
            typeof Headers === "function"
              ? new Headers(init.headers).get("Authorization")
              : init.headers.Authorization || init.headers.authorization;
          if (auth) self.handleToken(auth);
        }
        const res = await origFetch.apply(this, arguments);
        if (res?.headers?.get?.("Authorization"))
          self.handleToken(res.headers.get("Authorization"));
        return res;
      };
    },
    handleToken(token) {
      if (token.startsWith("Bearer ")) token = token.substring(7);
      const info = Utils.decodeToken(token);
      if (!info || State.authToken === token) return;
      const isNewUser =
        !State.userInfo ||
        State.userInfo.username !== info.username ||
        State.userInfo.userId !== info.userId;
      State.authToken = token;
      State.userInfo = info;
      if (info.prodi) {
        try {
          if (!localStorage.getItem("mentari_student_prodi")) {
            localStorage.setItem("mentari_student_prodi", info.prodi);
          }
        } catch (_) {}
      }
      Utils.save(Config.STORAGE_KEYS.AUTH_TOKEN, token);
      Utils.save(Config.STORAGE_KEYS.USER_INFO, info);
      if (isNewUser) {
        Utils.remove(Config.STORAGE_KEYS.COURSE_DATA);
        Utils.remove(Config.STORAGE_KEYS.LECTURER_NOTIFS);
        Utils.remove(Config.STORAGE_KEYS.TASK_NOTIFS);
        Utils.remove(Config.STORAGE_KEYS.OPENED_TASKS_SEEN);
        Utils.remove(Config.STORAGE_KEYS.DEADLINE_NOTIFS_SEEN);
        Utils.remove(Config.STORAGE_KEYS.DISMISSED_NOTIFS);
        State.courseDataList = [];
        State.lecturerNotifications = [];
        State.taskNotifications = [];
      }
      Renderers.settings(info);
      this.refreshData(isNewUser);
    },
    async refreshData(force = false, realtime = false) {
      if (State.isFetching || !State.authToken) return;
      const forumUiState =
        force || realtime ? this.captureForumUiState() : null;
      if (!force && !realtime) {
        const cached = Utils.get(Config.STORAGE_KEYS.COURSE_DATA);
        const cachedNotifs = Utils.get(Config.STORAGE_KEYS.LECTURER_NOTIFS);
        if (Array.isArray(cachedNotifs)) {
          State.lecturerNotifications = cachedNotifs;
        }
        if (cached) {
          State.courseDataList = cached;
          this.render();
          if (!Array.isArray(cachedNotifs)) {
            this.syncLecturerNotifications(State.courseDataList);
          }
        }
      }
      try {
        State.isFetching = true;
        UIRenderer.setLoading(true);
        const previousJson = JSON.stringify(State.courseDataList);
        const list = await ApiService.fetchCourses();
        State.courseDataList = [];

        const courseDetails = await Promise.all(
          (list.data || []).map(async (c) => {
            const det = await ApiService.fetchCourseDetails(c.kode_course);
            return det ? { course: c, det } : null;
          }),
        );

        for (const item of courseDetails) {
          if (!item) continue;
          if (!item.det.kode_course && item.course?.kode_course) {
            item.det.kode_course = item.course.kode_course;
          }
          State.courseDataList.push(item.det);
        }

        const dataChanged =
          previousJson !== JSON.stringify(State.courseDataList);
        Utils.save(Config.STORAGE_KEYS.COURSE_DATA, State.courseDataList);
        if (dataChanged || force) {
          this.render();
          this.restoreForumUiState(forumUiState);
        } else {
          this.syncOpenedTaskNotifications();
        }

        State.notifsSynced = false;
        this.syncLecturerNotifications(State.courseDataList, true);
      } catch (e) {
      } finally {
        State.isFetching = false;
        UIRenderer.setLoading(false);
      }
    },
    collectOpenedTasks(courseDataList = State.courseDataList) {
      const tasks = [];
      for (const course of Array.isArray(courseDataList) ? courseDataList : []) {
        const courseCode = course.kode_course || "";
        const courseTitle = cleanCourseTitle(
          course.coursename || course.nama_mata_kuliah || courseCode,
        );
        for (const section of course.data || []) {
          const sectionName =
            section.nama_section ||
            section.nama_pertemuan ||
            section.kode_section ||
            "Pertemuan";
          const sectionCode = section.kode_section || "";
          for (const item of section.sub_section || []) {
            if (!item) continue;
            const category = classifySubItem(item);
            if (category === "other") continue;
            if (!TaskDetect.isEnabled(courseCode, category)) continue;
            const kt = String(item.kode_template || "").toUpperCase();
            const tipe = String(item.tipe || "").toUpperCase();
            const hasContent = Boolean(item.id || item.link || item.file);
            const warning = Boolean(String(item.warningAlert || "").trim());
            const deadlineInfo = ForumTime.deadline(item, section);
            if (deadlineInfo.closed) continue;
            let kind = "";
            if (category === "forum" || category === "forumBaru") {
              if (!item.id || warning) continue;
              kind = "forum";
            } else if (category === "posttest" || category === "pretest") {
              if (!item.id || warning) continue;
              kind = "quiz";
            } else if (category === "tugas") {
              if (!hasContent || warning) continue;
              kind = "tugas";
            } else if (category === "kuesioner") {
              if (!sectionCode || warning) continue;
              kind = "kuesioner";
            } else if (isMaterialCategory(category)) {
              if (!(item.link || item.file) || warning) continue;
              kind = "material";
            } else {
              continue;
            }
            const labelMap = {
              forum: "Forum",
              forumBaru: "Forum Baru",
              tugas: "Tugas",
              posttest:
                kt === "POST_TEST" || tipe === "POST_TEST" ? "Post-Test" : "Kuis",
              pretest: "Pre-Test",
              kuesioner: "Kuesioner",
              buku: "Buku ISBN",
              video: "Video Ajar",
              ppt: "Power Point",
              artikel: "Artikel",
              vcon: "Link V-Con",
            };
            const label = labelMap[category] || "Tugas";
            const judul = String(
              item.judul || item.nama_sub_section || label,
            ).trim();
            const unique =
              item.id || item.link || item.file || `${kt}|${tipe}|${judul}`;
            const key = [courseCode, sectionCode, kind, unique].join("|");
            let url = "";
            if (kind === "quiz" && item.id) {
              url = `https://mentari.unpam.ac.id/u-courses/${courseCode}/exam/${item.id}`;
            } else if (kind === "forum" && item.id) {
              url = `https://mentari.unpam.ac.id/u-courses/${courseCode}/forum/${item.id}`;
            } else if (kind === "tugas" && item.id) {
              url = `https://mentari.unpam.ac.id/u-courses/${courseCode}/assignment/${item.id}`;
            } else if (kind === "kuesioner" && sectionCode) {
              url = `https://mentari.unpam.ac.id/u-courses/${courseCode}/kuesioner/${sectionCode}`;
            } else if (item.link) {
              url = Utils.safeUrl(item.link);
            } else if (item.file) {
              url = `https://mentari.unpam.ac.id/api/file/${encodeURIComponent(item.file)}`;
            }
            if (!url && sectionCode) {
              url = `https://mentari.unpam.ac.id/u-courses/${courseCode}?accord_pertemuan=${sectionCode}`;
            }
            tasks.push({
              key,
              courseCode,
              courseTitle,
              sectionName,
              sectionCode,
              kind,
              label,
              judul,
              url,
              id: item.id || null,
              deadlineText: deadlineInfo.text || "",
              deadlineAt: deadlineInfo.at ? deadlineInfo.at.getTime() : null,
              completion:
                item.completion === true || String(item.completion) === "true",
            });
          }
        }
      }
      return tasks;
    },
    getAllNotifications(extra = State.lecturerNotifications) {
      const list = [
        ...(Array.isArray(State.taskNotifications) ? State.taskNotifications : []),
        ...(Array.isArray(State.retractedNotifications) ? State.retractedNotifications : []),
        ...(Array.isArray(extra) ? extra : []),
      ];
      const map = new Map();
      list.forEach((item) => {
        if (!item) return;
        const id = Utils.getNotifId(item);
        if (!map.has(id)) map.set(id, item);
      });
      return Array.from(map.values()).sort(
        (a, b) => new Date(b.date || 0) - new Date(a.date || 0),
      );
    },
    _deadlineRemainingText(ms) {
      const totalMin = Math.max(1, Math.round(ms / 60000));
      const days = Math.floor(totalMin / 1440);
      const hours = Math.floor((totalMin % 1440) / 60);
      const mins = totalMin % 60;
      const parts = [];
      if (days) parts.push(`${days} hari`);
      if (hours) parts.push(`${hours} jam`);
      if (!days && mins) parts.push(`${mins} menit`);
      return parts.join(" ") || "kurang dari 1 menit";
    },
    _deadlineBucket(ms) {
      const hours = ms / 3600000;
      if (hours <= 0) return null;
      if (hours <= 3) return "3j";
      if (hours <= 24) return "24j";
      if (hours <= 72) return "72j";
      return null;
    },
    syncOpenedTaskNotifications() {
      try {
        const tasks = this.collectOpenedTasks();
        const existing = Array.isArray(State.taskNotifications)
          ? State.taskNotifications
          : [];
        const existingIds = new Set(existing.map((n) => String(n.id)));
        const now = Date.now();
        const created = [];

        if (tasks.length) {
          const keys = tasks.map((task) => task.key);
          const stored = Utils.get(Config.STORAGE_KEYS.OPENED_TASKS_SEEN);
          const hadSnapshot = Array.isArray(stored);
          const seen = new Set(hadSnapshot ? stored : []);
          let fresh = hadSnapshot
            ? tasks.filter((task) => !seen.has(task.key) && !task.completion)
            : [];
          if (hadSnapshot && !stored.some((k) => String(k).includes("|kuesioner|"))) {
            fresh = fresh.filter((task) => task.kind !== "kuesioner");
          }
          Utils.save(Config.STORAGE_KEYS.OPENED_TASKS_SEEN, keys);

          fresh
            .map((task, index) => ({
              id: `task-${task.key}`,
              type: "task",
              taskKey: task.key,
              isReplyToMe: false,
              courseTitle: task.courseTitle,
              lecturerName: `${task.label} Baru`,
              content: `${task.sectionName} • ${task.judul}${task.completion ? " (Selesai)" : ""}${task.deadlineText ? ` • Tenggat: ${task.deadlineText}` : ""}`,
              url: task.url,
              urlLabel:
                task.kind === "kuesioner"
                  ? "Buka Kuesioner"
                  : task.kind === "forum"
                    ? "Buka Forum"
                    : task.kind === "quiz"
                      ? "Buka Kuis"
                      : task.kind === "material"
                        ? "Buka Materi"
                        : "Buka Tugas",
              date: new Date(now - index).toISOString(),
            }))
            .filter((notif) => !existingIds.has(String(notif.id)))
            .forEach((notif) => created.push(notif));

          // Pengingat tenggat: H-3 hari, H-24 jam, dan H-3 jam (sekali per tahap).
          const seenReminders = Utils.get(Config.STORAGE_KEYS.DEADLINE_NOTIFS_SEEN);
          const reminded = new Set(
            Array.isArray(seenReminders) ? seenReminders.map(String) : [],
          );
          const reminders = [];
          tasks.forEach((task, index) => {
            if (task.completion || !task.deadlineAt) return;
            const ms = Number(task.deadlineAt) - now;
            const bucket = this._deadlineBucket(ms);
            if (!bucket) return;
            const rid = `deadline-${task.key}-${task.deadlineAt}-${bucket}`;
            if (reminded.has(rid) || existingIds.has(rid)) return;
            reminded.add(rid);
            reminders.push({
              id: rid,
              type: "deadline",
              taskKey: task.key,
              isReplyToMe: false,
              courseTitle: task.courseTitle,
              lecturerName: `Tenggat ${task.label}`,
              content: `${task.sectionName} • ${task.judul} — tenggat ${task.deadlineText}, sisa ${this._deadlineRemainingText(ms)}.`,
              url: task.url,
              urlLabel:
                task.kind === "kuesioner"
                  ? "Buka Kuesioner"
                  : task.kind === "forum"
                    ? "Buka Forum"
                    : task.kind === "quiz"
                      ? "Buka Kuis"
                      : task.kind === "material"
                        ? "Buka Materi"
                        : "Buka Tugas",
              date: new Date(now - index).toISOString(),
            });
          });
          if (reminders.length) {
            Utils.save(
              Config.STORAGE_KEYS.DEADLINE_NOTIFS_SEEN,
              Array.from(reminded).slice(-500),
            );
            reminders.forEach((notif) => created.push(notif));
          }
        }

        if (!created.length) return [];

        State.taskNotifications = [...created, ...existing]
          .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
          .slice(0, 80);
        Utils.save(Config.STORAGE_KEYS.TASK_NOTIFS, State.taskNotifications);
        created.slice(0, 3).forEach((notif) => {
          showBrowserNotification(
            notif.lecturerName,
            `${notif.courseTitle}: ${notif.content}`,
            notif.id,
            notif.url,
          );
        });
        Renderers.notif(State.lecturerNotifications);
        return created;
      } catch (_) {
        return [];
      }
    },
    startRealtimeSync() {
      if (State.realtimeTimer) return;
      const run = () => {
        if (!State.authToken) return;
        const host = UIRenderer.getHost();
        const activeInShadow =
          host?.classList.contains("active") && host?.shadowRoot?.activeElement;
        const tag = String(activeInShadow?.tagName || "").toUpperCase();
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          activeInShadow?.isContentEditable
        ) {
          return;
        }
        if (State.isFetching || State.isSyncingNotifs) return;
        this.refreshData(false, true);
      };
      State.realtimeTimer = setInterval(run, 60000);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) run();
      });
      window.addEventListener("online", run);
    },
    async syncLecturerNotifications(courseDataList, force = false) {
      if (!Array.isArray(courseDataList) || !courseDataList.length) return;
      if (State.isSyncingNotifs || (!force && State.notifsSynced)) return;
      State.isSyncingNotifs = true;
      try {
        const currentNim = String(
          State.userInfo?.username || State.userInfo?.userId || "",
        ).trim();
        const forumTargets = [];
        for (const course of courseDataList) {
          const courseTitle = cleanCourseTitle(
            course.coursename || course.nama_mata_kuliah || course.kode_course,
          );
          for (const section of course.data || []) {
            const forumSub = section.sub_section?.find(
              (sub) =>
                (sub.kode_template === "FORUM_DISKUSI" || sub.tipe === "FORUM") &&
                sub.id,
            );
            if (forumSub) {
              forumTargets.push({
                courseCode: course.kode_course,
                courseTitle,
                forumSubId: forumSub.id,
              });
            }
          }
        }

        const nested = await Promise.all(
          forumTargets.map(async ({ courseCode, courseTitle, forumSubId }) => {
            try {
              const topicRes = await ApiService.fetchForumTopics(forumSubId);
              if (!Array.isArray(topicRes?.topics)) {
                return { notifList: [], watch: null };
              }
              const topics = (topicRes?.topics || []).filter(
                (t) => t.id_trx_course_sub_section === forumSubId,
              );
              const perTopic = await Promise.all(
                topics.map(async (topic) => {
                  try {
                    const replyRes = await ApiService.fetchForumReplies(
                      topic.id,
                    );
                    const root = replyRes?.id === topic.id ? replyRes : null;
                    const allReplies = Array.isArray(replyRes?.data)
                      ? replyRes.data
                      : Array.isArray(replyRes?.replies)
                        ? replyRes.replies
                        : null;
                    if (!allReplies) {
                      throw new Error("Balasan forum tidak terbaca");
                    }
                    const replies = ForumRenderer.filterTopicReplies(
                      allReplies,
                      topic,
                      root,
                    );
                    const repliesSnap = {};
                    replies.forEach((reply) => {
                      if (!reply || reply.id == null) return;
                      if (String(reply.id) === String(topic.id)) return;
                      repliesSnap[String(reply.id)] =
                        ForumWatch.replySnapshot(reply);
                    });
                    const ownReplyIds = new Set(
                      replies
                        .filter(
                          (r) =>
                            currentNim &&
                            String(r.nim || r.mahasiswa?.nim || "").trim() ===
                              currentNim &&
                            r.id != null,
                        )
                        .map((r) => String(r.id)),
                    );
                    const lecturerNotifs = replies
                      .filter(
                        (r) =>
                          r.role === "Lecturer" ||
                          (r.id_dosen != null && !r.nim),
                      )
                      .map((r) => {
                        const plain = ForumRenderer.cleanForumText(
                          r.konten || "",
                        );
                        const trimmed =
                          plain.length > 120
                            ? plain.substring(0, 120) + "..."
                            : plain;
                        const parentId = r.id_parent ?? r.parent_id ?? null;
                        const isReplyToMe = Boolean(
                          currentNim &&
                            parentId != null &&
                            ownReplyIds.has(String(parentId)),
                        );
                        const notifId =
                          r.id != null
                            ? String(r.id)
                            : `${topic.id}:${r.createdAt || r.created_at || ""}:${trimmed.slice(0, 40)}`;
                        const editInfo = ForumTime.editInfo(r, topic);
                        return {
                          id: notifId,
                          isReplyToMe,
                          courseTitle,
                          lecturerName:
                            r.fullname ||
                            r.dosen?.nama_dosen ||
                            r.nama_dosen ||
                            "Dosen",
                          content: trimmed,
                          url: `https://mentari.unpam.ac.id/u-courses/${courseCode}/forum/${forumSubId}/topics/${topic.id}`,
                          date: r.createdAt || r.created_at || null,
                          edited: editInfo.edited,
                          editKnown: editInfo.known,
                          editedAt: editInfo.editedAt
                            ? editInfo.editedAt.toISOString()
                            : null,
                        };
                      });
                    return {
                      notifs: lecturerNotifs,
                      entry: {
                        ...ForumWatch.topicSnapshot(topic),
                        replies: repliesSnap,
                      },
                    };
                  } catch (_) {
                    return {
                      notifs: [],
                      entry: {
                        ...ForumWatch.topicSnapshot(topic),
                        replies: null,
                      },
                    };
                  }
                }),
              );
              const topicsSnap = {};
              topics.forEach((topic, index) => {
                if (!topic || topic.id == null) return;
                const result = perTopic[index];
                topicsSnap[String(topic.id)] = result?.entry || {
                  ...ForumWatch.topicSnapshot(topic),
                  replies: null,
                };
              });
              return {
                notifList: perTopic.flatMap((r) => r?.notifs || []),
                watch: {
                  key: `${courseCode}|${forumSubId}`,
                  courseCode,
                  courseTitle,
                  forumSubId,
                  topics: topicsSnap,
                },
              };
            } catch (_) {
              return { notifList: [], watch: null };
            }
          }),
        );

        const notifs = nested
          .flatMap((r) => r?.notifList || [])
          .sort((a, b) => new Date(b.date) - new Date(a.date));

        const detectedRetractions = ForumWatch.apply(
          nested.map((r) => r?.watch).filter(Boolean),
          Date.now(),
        ).retractions;
        if (detectedRetractions.length) {
          const existingRetracted = Array.isArray(State.retractedNotifications)
            ? State.retractedNotifications
            : [];
          const existingRetractedIds = new Set(
            existingRetracted.map((n) => String(n.id)),
          );
          const freshRetracted = detectedRetractions.filter(
            (n) => !existingRetractedIds.has(String(n.id)),
          );
          if (freshRetracted.length) {
            State.retractedNotifications = [
              ...freshRetracted,
              ...existingRetracted,
            ]
              .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
              .slice(0, 80);
            Utils.save(
              Config.STORAGE_KEYS.RETRACTED_NOTIFS,
              State.retractedNotifications,
            );
            freshRetracted.slice(0, 3).forEach((n) => {
              showBrowserNotification(
                n.lecturerName,
                `${n.courseTitle}: ${n.content}`,
                n.id,
                n.url,
              );
            });
          }
        }
        const prevSeen = new Set(
          Utils.get(Config.STORAGE_KEYS.BROWSER_NOTIF_SEEN) || [],
        );
        const isFirstSync = !State.notifsSynced;
        const newMine = notifs.filter(
          (n) => n.isReplyToMe && !prevSeen.has(String(n.id)),
        );
        if (!isFirstSync && newMine.length) {
          newMine.slice(0, 3).forEach((n) => {
            showBrowserNotification(
              `Balasan baru dari ${n.lecturerName || "Dosen"}`,
              `${n.courseTitle}: ${n.content}`,
              `mentari-reply-${n.id}`,
              n.url,
            );
          });
        }
        const allIds = new Set([...prevSeen, ...notifs.map((n) => String(n.id))]);
        Utils.save(
          Config.STORAGE_KEYS.BROWSER_NOTIF_SEEN,
          Array.from(allIds).slice(-500),
        );

        State.lecturerNotifications = notifs;
        Utils.save(Config.STORAGE_KEYS.LECTURER_NOTIFS, notifs);
        Renderers.notif(notifs);
        State.notifsSynced = true;
      } catch (_) {
      } finally {
        State.isSyncingNotifs = false;
      }
    },
    captureForumUiState() {
      const forum = UIRenderer.byId("forum-tab-tab");
      if (!forum) return null;

      const forumRect = forum.getBoundingClientRect();
      const anchor = Array.from(forum.querySelectorAll(".section-header"))
        .filter((header) => !header.closest("[hidden]"))
        .map((header) => ({
          header,
          rect: header.getBoundingClientRect(),
        }))
        .find(
          ({ rect }) =>
            rect.bottom > forumRect.top && rect.top < forumRect.bottom,
        );

      return {
        scrollTop: forum.scrollTop,
        anchor: anchor
          ? {
              id: anchor.header.dataset.target,
              offset: anchor.rect.top - forumRect.top,
            }
          : null,
        openSections: Array.from(
          forum.querySelectorAll(".section-content.active"),
        ).map((section) => ({
          id: section.id,
          scrollTop: section.scrollTop,
        })),
      };
    },
    restoreForumUiState(uiState) {
      if (!uiState) return;
      const forum = UIRenderer.byId("forum-tab-tab");
      if (!forum) return;

      uiState.openSections.forEach(({ id, scrollTop }) => {
        const section = UIRenderer.byId(id);
        if (!section) return;
        section.classList.add("active");
        const card = section.closest(".section-card");
        card?.querySelector(".section-toggle")?.classList.add("active");
        card
          ?.querySelector(".section-header")
          ?.setAttribute("aria-expanded", "true");
        section.scrollTop = scrollTop;
        ForumRenderer.loadSectionData(section);
      });

      const restoreScroll = () => {
        if (uiState.anchor?.id) {
          const section = UIRenderer.byId(uiState.anchor.id);
          const header = section
            ?.closest(".section-card")
            ?.querySelector(
              `.section-header[data-target="${uiState.anchor.id}"]`,
            );
          if (header) {
            const forumRect = forum.getBoundingClientRect();
            const headerRect = header.getBoundingClientRect();
            forum.scrollTop +=
              headerRect.top - forumRect.top - uiState.anchor.offset;
            return;
          }
        }
        forum.scrollTop = uiState.scrollTop;
      };

      requestAnimationFrame(() => requestAnimationFrame(restoreScroll));
    },
    render() {
      Renderers.forum(State.courseDataList);
      Renderers.mhs(State.courseDataList);
      Renderers.notif(State.lecturerNotifications);
      Renderers.settings(
        State.userInfo || {
          fullname: "Mahasiswa UNPAM",
          username: "-",
          role: "Student",
        },
      );
      window.MentariModern?.renderAll?.();
      if (State.forumTypeFilter === "ujian" || State.forumTypeFilter === "dokumen") {
        Renderers.forum.showExtraView(State.forumTypeFilter);
      }
    },
  };

  let activeOutsideClickHandler = null;
  let activeEscapeHandler = null;
  let outsideClickTimer = null;

  function closePopup(p) {
    if (!p) return;
    p.classList.remove("active");
    if (State.isGuideOpen) {
      UIRenderer.setGuideOpen(false);
    }
    if (outsideClickTimer) {
      clearTimeout(outsideClickTimer);
      outsideClickTimer = null;
    }
    if (activeOutsideClickHandler) {
      document.removeEventListener("mousedown", activeOutsideClickHandler);
      activeOutsideClickHandler = null;
    }
    if (activeEscapeHandler) {
      document.removeEventListener("keydown", activeEscapeHandler);
      activeEscapeHandler = null;
    }
  }

  window.toggleTokenPopup = () => {
    let p = document.getElementById("token-runner-popup");
    if (!p || !p.shadowRoot) {
      UIRenderer.createPopup();
      p = document.getElementById("token-runner-popup");
    }
    if (!p) return;

    if (!p.classList.contains("active")) {
      if (outsideClickTimer) {
        clearTimeout(outsideClickTimer);
        outsideClickTimer = null;
      }
      if (activeOutsideClickHandler) {
        document.removeEventListener("mousedown", activeOutsideClickHandler);
        activeOutsideClickHandler = null;
      }
      if (activeEscapeHandler) {
        document.removeEventListener("keydown", activeEscapeHandler);
        activeEscapeHandler = null;
      }

      document
        .getElementById("gemini-chat-container")
        ?.classList.remove("active");
      Utils.applyTheme();
      p.classList.add("active");

      activeOutsideClickHandler = (e) => {
        const path =
          typeof e?.composedPath === "function"
            ? e.composedPath()
            : [e?.target];
        const headerToggle = document.getElementById("mentari-header-toggle");
        const toastLayer = document.getElementById("mentari-toast-layer");
        const inPanel =
          path.includes(p) ||
          (e?.target && typeof p.contains === "function" && p.contains(e.target));
        const inHeader =
          headerToggle &&
          (path.includes(headerToggle) || headerToggle.contains?.(e?.target));
        const inToast =
          toastLayer &&
          (path.includes(toastLayer) || toastLayer.contains?.(e?.target));
        if (!inPanel && !inHeader && !inToast) {
          closePopup(p);
        }
      };

      activeEscapeHandler = (e) => {
        if (
          e.key === "Escape" &&
          !document.getElementById("gemini_apiKeyOverlay")
        ) {
          closePopup(p);
        }
      };

      document.addEventListener("keydown", activeEscapeHandler);
      outsideClickTimer = setTimeout(() => {
        outsideClickTimer = null;
        if (p.classList.contains("active") && activeOutsideClickHandler) {
          document.addEventListener("mousedown", activeOutsideClickHandler);
        }
      }, 50);
    } else {
      closePopup(p);
    }
  };

  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => App.init());
  else App.init();
})();
