(() => {
  // Fitur tambahan: Riwayat Forum, Ujian, Rekap (.doc), Lembar Jawaban,
  // dan Auto-Pilot antrean (tombol di tab Tugas).
  if (window.MentariModern) return;

  const AP_KEY = "mentari_autopilot_queue_v1";

  let ctx = null;
  let riwayatLoaded = false;
  let riwayatLoading = false;
  let riwayatError = "";
  let riwayatGroups = [];
  let modernSection = "ujian";
  let stylesInjected = false;
  let apAdvancing = false;

  const esc = (v) =>
    String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const ico = (name, size = 14) =>
    window.MentariPanelUI?.icon?.(name, size) || "";

  const getCourses = () => {
    const list = ctx?.State?.courseDataList;
    return Array.isArray(list) ? list : [];
  };

  const courseTitle = (c) =>
    ctx?.cleanCourseTitle?.(c?.coursename || c?.nama_mata_kuliah || c?.kode_course) ||
    c?.coursename ||
    c?.kode_course ||
    "Mata Kuliah";

  const currentNim = () =>
    String(
      ctx?.State?.userInfo?.username || ctx?.State?.userInfo?.userId || "",
    ).trim();

  const currentName = () =>
    String(
      ctx?.State?.userInfo?.fullname ||
        ctx?.State?.userInfo?.username ||
        "",
    ).trim();

  const filterTopicReplies = (replies, topic, root) => {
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
  };

  const listCoursesWithSubs = () => {
    const rows = [];
    getCourses().forEach((c) => {
      const title = courseTitle(c);
      const code = c.kode_course || "";
      (c.data || []).forEach((s) => {
        (s.sub_section || []).forEach((sub) => {
          const kt = String(
            sub.kode_template || sub.tipe || "",
          ).trim().toUpperCase();
          rows.push({
            course: c,
            courseTitle: title,
            courseCode: code,
            section: s,
            sectionName: s.nama_section || "Pertemuan",
            sectionCode: s.kode_section || "",
            sub,
            kt,
            title: sub.judul || sub.nama_sub_section || kt || "Item",
            done:
              sub.completion === true || String(sub.completion) === "true",
          });
        });
      });
    });
    return rows;
  };

  const getDeadline = (sub, section) =>
    ctx?.ForumTime?.deadline?.(sub, section) || {
      at: null,
      text: "",
      closed: false,
    };
  const deadlineChip = (dl) =>
    dl && dl.at
      ? `<span class="mn-chip${dl.closed ? " closed" : ""}">${ico("clock", 10)} Tenggat: ${esc(dl.text)}${dl.closed ? " • Ditutup" : ""}</span>`
      : "";

  const isQuizType = (kt) =>
    kt === "PRE_TEST" || kt === "POST_TEST" || kt === "QUIZ";
  const isKuesionerType = (kt) => kt === "KUESIONER" || kt === "QUESIONER";
  const isForumType = (kt) => kt === "FORUM_DISKUSI" || kt === "FORUM";
  const isAssignmentType = (kt) =>
    kt === "PENUGASAN_TERSTRUKTUR" || kt === "ASSIGNMENT";

  const itemUrl = (row) => {
    const { course, section, sub, kt } = row;
    const code = course.kode_course || "";
    if (isQuizType(kt) && sub.id)
      return `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(code)}/exam/${encodeURIComponent(sub.id)}`;
    if (isKuesionerType(kt) && code && section.kode_section)
      return `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(code)}/kuesioner/${encodeURIComponent(section.kode_section)}`;
    if (isForumType(kt) && sub.id)
      return `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(code)}/forum/${encodeURIComponent(sub.id)}`;
    if (isAssignmentType(kt) && sub.id)
      return `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(code)}/assignment/${encodeURIComponent(sub.id)}`;
    if (sub.link && ctx?.Utils?.safeUrl) {
      const safe = ctx.Utils.safeUrl(sub.link);
      if (safe && safe !== "#") return safe;
    }
    if (sub.link) return sub.link;
    if (sub.file)
      return `https://mentari.unpam.ac.id/api/file/${encodeURIComponent(sub.file)}`;
    if (code && section.kode_section)
      return `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(code)}?accord_pertemuan=${encodeURIComponent(section.kode_section)}`;
    return "";
  };

  function injectStyles() {
    if (stylesInjected) return;
    const sr = document.getElementById("token-runner-popup")?.shadowRoot;
    if (!sr) return;
    if (sr.getElementById("modern-feature-styles")) {
      stylesInjected = true;
      return;
    }
    const style = document.createElement("style");
    style.id = "modern-feature-styles";
    style.textContent = `
      .mn-wrap { display:flex; flex-direction:column; gap:10px; }
      .mn-head { display:flex; align-items:center; justify-content:space-between; gap:8px; }
      .mn-hint { font-size:11px; color:var(--text-secondary); line-height:1.5; margin:0; }
      .mn-card { border:1px solid var(--border-subtle); background:var(--bg-elevated); border-radius:10px; padding:10px; }
      .mn-card-title { font-size:12px; font-weight:700; color:var(--text-primary); margin-bottom:4px; display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
      .mn-card-meta { font-size:10.5px; color:var(--text-secondary); margin-bottom:6px; line-height:1.45; }
      .mn-row { display:flex; align-items:flex-start; justify-content:space-between; gap:8px; padding:8px 10px; border:1px solid var(--border-subtle); border-radius:8px; background:var(--bg-surface); margin-top:6px; }
      .mn-row-main { min-width:0; flex:1; }
      .mn-row-title { font-size:11.5px; font-weight:600; color:var(--text-primary); word-break:break-word; }
      .mn-row-meta { font-size:10px; color:var(--text-secondary); margin-top:2px; line-height:1.45; }
      .mn-chip { display:inline-flex; align-items:center; gap:3px; padding:1px 6px; border-radius:999px; font-size:9.5px; font-weight:700; background:var(--accent-soft); color:var(--accent); }
      .mn-chip.done { background:var(--success-soft); color:var(--success-text); }
      .mn-chip.todo { background:var(--danger-soft); color:var(--danger-text); }
      .mn-chip.closed { background:var(--danger-soft); color:var(--danger-text); }
      .mn-pills { display:flex; flex-wrap:wrap; gap:6px; }
      .mn-pill { border:1px solid var(--border-subtle); background:var(--bg-elevated); color:var(--text-secondary); border-radius:999px; padding:5px 10px; font-size:10.5px; font-weight:600; cursor:pointer; }
      .mn-pill.active { background:var(--accent-soft); color:var(--accent); border-color:var(--accent); }
      .mn-reply { margin-top:6px; padding:7px 9px; border-radius:6px; background:var(--accent-soft); border-left:3px solid var(--accent); font-size:10.5px; color:var(--text-primary); word-break:break-word; }
      .mn-time-row { display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:4px; font-size:9.5px; color:var(--text-secondary); font-variant-numeric:tabular-nums; }
      .mn-time-tag { display:inline-flex; align-items:center; gap:3px; }
      .mn-edit-tag { padding:1px 5px; border-radius:999px; background:var(--bg-hover); font-weight:600; }
      .mn-edit-tag.edited { background:var(--accent-soft); color:var(--accent); font-weight:700; }
      .mn-topic-content { margin-top:4px; padding:6px 8px; border-radius:6px; background:var(--bg-surface); font-size:10.5px; color:var(--text-secondary); word-break:break-word; white-space:pre-wrap; max-height:120px; overflow:auto; }
      .mn-empty { padding:18px 8px; text-align:center; font-size:11px; color:var(--text-secondary); }
      .mn-error { padding:8px 10px; border-radius:8px; background:var(--danger-soft); color:var(--danger-text); font-size:10.5px; }
      .mn-link-btn { display:inline-flex; align-items:center; justify-content:center; gap:4px; padding:4px 8px; border-radius:6px; border:1px solid var(--border-strong); background:var(--bg-surface); color:var(--text-primary); font-size:10px; font-weight:600; text-decoration:none; cursor:pointer; white-space:nowrap; }
      .mn-link-btn.primary { background:var(--accent); border-color:var(--accent); color:#fff; }
      .mn-link-btn:disabled { opacity:0.5; cursor:not-allowed; }
      .mn-tool-grid { display:flex; flex-direction:column; gap:8px; }
      .mn-search { width:100%; box-sizing:border-box; height:32px; border-radius:8px; border:1px solid var(--border-subtle); background:var(--bg-surface); color:var(--text-primary); padding:0 10px; font-size:11px; transition:border-color 0.18s ease, box-shadow 0.18s ease; }
      .mn-search:focus { outline:none; border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-soft); }
      @keyframes mnFadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
      @keyframes mnPop { 0% { opacity:0; transform:scale(0.85); } 100% { opacity:1; transform:scale(1); } }
      .mn-card { animation:mnFadeUp 0.28s cubic-bezier(0.2,0.8,0.2,1) backwards; transition:border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease; }
      .mn-card:hover { border-color:var(--border-strong); transform:translateY(-1px); box-shadow:0 6px 16px rgba(0,0,0,0.14); }
      .mn-card:nth-child(2) { animation-delay:0.05s; }
      .mn-card:nth-child(3) { animation-delay:0.1s; }
      .mn-card:nth-child(n+4) { animation-delay:0.15s; }
      .mn-row { transition:border-color 0.18s ease, background 0.18s ease, transform 0.18s ease; }
      .mn-row:hover { border-color:var(--border-strong); background:var(--bg-elevated); transform:translateX(2px); }
      .mn-chip { animation:mnPop 0.24s ease both; }
      .mn-pill { transition:background 0.18s, color 0.18s, border-color 0.18s, transform 0.15s ease; }
      .mn-pill:hover { transform:translateY(-1px); color:var(--text-primary); }
      .mn-pill.active { animation:mnPop 0.24s ease backwards; }
      .mn-link-btn { transition:background 0.18s, border-color 0.18s, color 0.18s, transform 0.15s ease, box-shadow 0.18s ease; }
      .mn-link-btn:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 4px 12px rgba(0,0,0,0.16); }
      .mn-link-btn:active:not(:disabled) { transform:scale(0.96); }
      @media (max-width: 640px) {
        .mn-row { flex-direction:column; }
      }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration:0.001ms !important; animation-iteration-count:1 !important; transition-duration:0.001ms !important; }
      }
    `;
    sr.appendChild(style);
    stylesInjected = true;
  }

  // ===== Riwayat =====
  async function loadRiwayat(force = false) {
    if (riwayatLoading) return;
    if (riwayatLoaded && !force) {
      renderRiwayat();
      return;
    }
    riwayatLoading = true;
    riwayatError = "";
    renderRiwayat();
    try {
      if (!ctx?.State?.authToken) {
        throw new Error("Token login belum ditemukan. Buka Mentari lalu muat ulang halaman.");
      }
      const nim = currentNim();
      if (!nim) throw new Error("NIM tidak ditemukan di sesi login.");

      const targets = [];
      getCourses().forEach((c) => {
        const title = courseTitle(c);
        const code = c.kode_course || "";
        (c.data || []).forEach((s) => {
          (s.sub_section || []).forEach((sub) => {
            if ((sub.kode_template === "FORUM_DISKUSI" || sub.tipe === "FORUM") && sub.id) {
              targets.push({
                course: c,
                courseTitle: title,
                courseCode: code,
                sectionName: s.nama_section || "Pertemuan",
                forumId: sub.id,
                forumTitle: sub.judul || "Forum Diskusi",
                deadline: getDeadline(sub, s),
              });
            }
          });
        });
      });

      const loadTarget = async (t) => {
        try {
          const topicRes = await ctx.ApiService.fetchForumTopics(t.forumId);
          const topics = (topicRes?.topics || []).filter(
            (topic) => !topic.id_trx_course_sub_section || topic.id_trx_course_sub_section === t.forumId,
          );
          const results = [];
          for (const topic of topics) {
            try {
              const replyRes = await ctx.ApiService.fetchForumReplies(topic.id);
              const root = replyRes?.id === topic.id ? replyRes : null;
              const allReplies = Array.isArray(replyRes?.data)
                ? replyRes.data
                : Array.isArray(replyRes?.replies)
                  ? replyRes.replies
                  : Array.isArray(root?.data)
                    ? root.data
                    : [];
              const replies = filterTopicReplies(allReplies, topic, root);
              const ownReplies = replies.filter((r) => {
                const rNim = String(r.nim || r.mahasiswa?.nim || r.username || "").trim();
                return rNim && rNim === nim;
              });
              const topicNim = String(
                topic.nim || topic.mahasiswa?.nim || topic.username || "",
              ).trim();
              if (ownReplies.length || (topicNim && topicNim === nim)) {
                const latest = ownReplies.length
                  ? ownReplies
                      .map((r) => new Date(r.created_at || r.createdAt || 0).getTime() || 0)
                      .sort((a, b) => b - a)[0]
                  : new Date(topic.created_at || topic.createdAt || 0).getTime() || 0;
                results.push({
                  topic,
                  root,
                  ownReplies,
                  latest,
                  url: `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(t.courseCode)}/forum/${encodeURIComponent(t.forumId)}/topics/${encodeURIComponent(topic.id)}`,
                  courseTitle: t.courseTitle,
                  courseCode: t.courseCode,
                  sectionName: t.sectionName,
                  forumTitle: t.forumTitle,
                  deadline: t.deadline,
                });
              }
            } catch (_) {}
          }
          return results;
        } catch (_) {
          return [];
        }
      };

      // Batasi permintaan paralel agar server tidak kewalahan.
      const all = [];
      const batchSize = 4;
      for (let i = 0; i < targets.length; i += batchSize) {
        const batch = targets.slice(i, i + batchSize);
        const chunk = await Promise.all(batch.map(loadTarget));
        chunk.forEach((rows) => all.push(...rows));
      }

      const grouped = new Map();
      all.forEach((row) => {
        const key = row.courseCode || row.courseTitle;
        if (!grouped.has(key)) {
          grouped.set(key, {
            courseCode: row.courseCode,
            courseTitle: row.courseTitle,
            items: [],
          });
        }
        grouped.get(key).items.push(row);
      });
      riwayatGroups = Array.from(grouped.values()).map((g) => ({
        ...g,
        items: g.items.sort((a, b) => b.latest - a.latest),
      }));
      riwayatLoaded = true;
    } catch (e) {
      riwayatError = e?.message || "Gagal memuat riwayat.";
    } finally {
      riwayatLoading = false;
      renderRiwayat();
    }
  }

  const forumTimeRow = (item, fallback) => {
    const ft = ctx?.ForumTime;
    if (!ft?.editInfo) return "";
    const info = ft.editInfo(item, fallback);
    if (!info.createdText) return "";
    const editTag = info.known
      ? info.edited
        ? `<span class="mn-edit-tag edited" title="${esc(info.editedText ? `Diedit: ${info.editedText}` : "Sudah diedit")}">Diedit${info.editedText ? ` • ${esc(info.editedText)}` : ""}</span>`
        : `<span class="mn-edit-tag">Tidak diedit</span>`
      : "";
    return `<div class="mn-time-row"><span class="mn-time-tag">${ico("clock", 10)} ${esc(info.createdText)}</span>${editTag}</div>`;
  };

  function renderRiwayat() {
    const sr = document.getElementById("token-runner-popup")?.shadowRoot;
    const el = sr?.getElementById("riwayat-tab-tab");
    if (!el) return;
    injectStyles();

    const total = riwayatGroups.reduce((n, g) => n + g.items.length, 0);
    let html = `
      <div class="mn-wrap">
        <div class="mn-head">
          <div>
            <div style="font-size:12px;font-weight:700;">Riwayat Forum</div>
            <p class="mn-hint">Topik dan balasan forum yang kamu kirim, per mata kuliah.</p>
          </div>
          <button type="button" class="mn-link-btn" data-mn-action="refresh-riwayat">${ico("refresh", 12)} Muat Ulang</button>
        </div>
    `;
    if (riwayatError) {
      html += `<div class="mn-error">${esc(riwayatError)}</div>`;
    }
    if (riwayatLoading) {
      html += `<div class="mn-empty">Memuat riwayat...</div>`;
    } else if (!riwayatLoaded) {
      html += `<div class="mn-empty">Buka tab ini untuk memuat riwayat forum.</div>`;
    } else if (!total) {
      html += `<div class="mn-empty">Belum ada topik atau balasan forum yang kamu kirim.</div>`;
    } else {
      html += `<div class="mn-hint">${total} topik dengan aktivitasmu.</div>`;
      riwayatGroups.forEach((g) => {
        html += `<div class="mn-card"><div class="mn-card-title">${ico("book", 13)} ${esc(g.courseTitle)} <span class="mn-chip">${g.items.length} topik</span></div>`;
        g.items.forEach((item) => {
          const cleanReply = (r) =>
            ctx?.ForumRenderer?.cleanForumText?.(r?.konten || "") ||
            String(r?.konten || "")
              .replace(/<[^>]*>/g, " ")
              .replace(/\s+/g, " ")
              .trim();
          const replyItems = (item.ownReplies || []).filter((r) => cleanReply(r));
          const rootText = ctx?.ForumRenderer?.cleanForumText?.(item.root?.konten || item.topic?.konten || "") || "";
          const topicTime = forumTimeRow(item.topic || item.root, item.root || item.topic);
          html += `
            <div class="mn-row">
              <div class="mn-row-main">
                <div class="mn-row-title">${esc(item.topic?.judul || item.root?.judul || "Forum Diskusi")}</div>
                <div class="mn-row-meta">${esc(item.sectionName)} • ${esc(item.forumTitle)} ${deadlineChip(item.deadline)}</div>
                ${topicTime}
                ${rootText ? `<div class="mn-topic-content">${esc(rootText)}</div>` : ""}
                ${replyItems
                  .map(
                    (r) =>
                      `<div class="mn-reply"><div>↳ Reply kamu: ${esc(cleanReply(r))}</div>${forumTimeRow(r, item.topic || item.root)}</div>`,
                  )
                  .join("")}
              </div>
              <a class="mn-link-btn primary" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">Buka ${ico("external", 11)}</a>
            </div>
          `;
        });
        html += `</div>`;
      });
    }
    html += `</div>`;
    el.innerHTML = html;
  }

  // ===== Ujian =====
  function collectUjian() {
    const rows = [];
    getCourses().forEach((c) => {
      const title = courseTitle(c);
      const code = c.kode_course || "";
      (c.data || []).forEach((s) => {
        const sname = String(s.nama_section || "");
        const isExamSec = /\b(UTS|UAS|UJIAN|EXAM)\b/i.test(sname);
        const quizSubs = (s.sub_section || []).filter((sub) => {
          const kt = String(sub.kode_template || sub.tipe || "").trim().toUpperCase();
          return Boolean(sub.id) && (isQuizType(kt) || /\b(UTS|UAS|UJIAN|EXAM)\b/i.test(sname));
        });
        if (!quizSubs.length && !isExamSec) return;
        const hasPre = quizSubs.some(
          (sub) => String(sub.kode_template || "").toUpperCase() === "PRE_TEST",
        );
        const hasPost = quizSubs.some(
          (sub) => String(sub.kode_template || "").toUpperCase() === "POST_TEST",
        );
        const period = /\bUAS\b/i.test(sname)
          ? "UAS"
          : /\bUTS\b/i.test(sname)
            ? "UTS"
            : hasPre && hasPost
              ? "Pre-Test & Post-Test"
              : hasPost
                ? "Post-Test"
                : hasPre
                  ? "Pre-Test"
                  : "Kuis";
        const items = quizSubs.map((sub) => {
          const kt = String(sub.kode_template || sub.tipe || "").trim().toUpperCase();
          const row = {
            course: c,
            courseTitle: title,
            courseCode: code,
            section: s,
            sectionName: sname || "Ujian",
            sectionCode: s.kode_section || "",
            sub,
            kt,
            kind: kt === "PRE_TEST" ? "Pre-Test" : kt === "POST_TEST" ? "Post-Test" : "Kuis",
            title: sub.judul || sub.nama_sub_section || kt || "Ujian",
            done:
              sub.completion === true || String(sub.completion) === "true",
            deadline: getDeadline(sub, s),
          };
          return { ...row, url: itemUrl(row) };
        });
        rows.push({
          courseTitle: title,
          courseCode: code,
          sectionName: sname || "Ujian",
          period,
          items,
          url: code
            ? `https://mentari.unpam.ac.id/u-courses/${encodeURIComponent(code)}?accord_pertemuan=${encodeURIComponent(s.kode_section || "")}`
            : "",
        });
      });
    });
    return rows;
  }

    // ===== Dokumen: rekap & lembar jawaban =====
  function downloadDoc(filename, bodyHtml) {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(filename)}</title>
      <style>
        body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#111;margin:24px;line-height:1.45;}
        h1,h2,h3{margin:0 0 8px;} h1{font-size:16pt;text-align:center;} h2{font-size:13pt;margin-top:18px;}
        table{width:100%;border-collapse:collapse;margin-top:8px;} th,td{border:1px solid #333;padding:6px;vertical-align:top;font-size:10pt;text-align:left;}
        th{background:#eee;} .muted{color:#555;font-size:9.5pt;} .box{border:1px solid #333;padding:8px;margin-top:8px;}
        .kop{text-align:center;border-bottom:3px double #111;padding-bottom:8px;margin-bottom:12px;}
        .kop .y{font-weight:700;font-size:13pt;} .kop .u{font-weight:700;font-size:17pt;}
        .lined{background-image:repeating-linear-gradient(to bottom, transparent 0, transparent 27px, #999 27px, #999 28px);height:280px;}
        @media print{body{margin:12mm;}}
      </style></head><body>${bodyHtml}</body></html>`;
    const blob = new Blob(["\ufeff", html], {
      type: "application/msword;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function buildForumRekapDoc() {
    const rows = listCoursesWithSubs().filter((r) => isForumType(r.kt) && r.sub.id);
    const coursesMap = new Map();
    for (const row of rows) {
      if (!coursesMap.has(row.courseCode)) {
        coursesMap.set(row.courseCode, {
          title: row.courseTitle,
          code: row.courseCode,
          forums: [],
        });
      }
      let topics = [];
      try {
        const res = await ctx.ApiService.fetchForumTopics(row.sub.id);
        topics = (res?.topics || []).filter(
          (t) => !t.id_trx_course_sub_section || t.id_trx_course_sub_section === row.sub.id,
        );
      } catch (_) {}
      coursesMap.get(row.courseCode).forums.push({
        ...row,
        url: itemUrl(row),
        deadline: getDeadline(row.sub, row.section),
        topics,
      });
    }
    let body = `<div class="kop"><div class="y">YAYASAN SASMITA JAYA</div><div class="u">UNIVERSITAS PAMULANG</div><div>Rekap Tugas Forum Diskusi</div></div>
      <p class="muted">Nama: ${esc(currentName() || "-")} &nbsp;|&nbsp; NIM: ${esc(currentNim() || "-")} &nbsp;|&nbsp; Dicetak: ${esc(new Date().toLocaleString("id-ID"))}</p>`;
    if (!coursesMap.size) {
      body += `<p>Belum ada data forum diskusi.</p>`;
    }
    coursesMap.forEach((c) => {
      body += `<h2>${esc(c.title)} <span class="muted">(${esc(c.code)})</span></h2>`;
      c.forums.forEach((f) => {
        body += `<div class="box"><b>${esc(f.sectionName)} — ${esc(f.title)}</b> <span class="muted">(${f.done ? "Selesai" : f.deadline?.closed ? "Ditutup" : "Belum"}${f.deadline?.at ? ` • Tenggat: ${esc(f.deadline.text)}` : ""})</span><br><span class="muted">${esc(f.url)}</span>`;
        if (f.topics.length) {
          f.topics.forEach((t) => {
            const plain = ctx?.ForumRenderer?.cleanForumText?.(t.konten || "") || String(t.konten || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
            body += `<div style="margin-top:6px"><b>${esc(t.judul || "Topik")}</b>${plain ? `<div>${esc(plain.slice(0, 2000))}</div>` : ""}</div>`;
          });
        } else {
          body += `<div class="muted" style="margin-top:4px">Topik belum tersedia atau belum bisa dimuat.</div>`;
        }
        body += `</div>`;
      });
    });
    downloadDoc(`Rekap-Tugas-Forum-${new Date().toISOString().slice(0, 10)}.doc`, body);
  }

  function buildKuisRekapDoc() {
    const rows = listCoursesWithSubs().filter(
      (r) => isQuizType(r.kt) || isKuesionerType(r.kt),
    );
    const groups = new Map();
    rows.forEach((r) => {
      if (!groups.has(r.courseCode)) {
        groups.set(r.courseCode, {
          title: r.courseTitle,
          code: r.courseCode,
          items: [],
        });
      }
      const kind = isQuizType(r.kt)
        ? r.kt === "PRE_TEST"
          ? "Pre-Test"
          : r.kt === "POST_TEST"
            ? "Post-Test"
            : "Kuis"
        : "Kuesioner";
      groups.get(r.courseCode).items.push({ ...r, kind });
    });
    let body = `<div class="kop"><div class="y">YAYASAN SASMITA JAYA</div><div class="u">UNIVERSITAS PAMULANG</div><div>Rekap Kuis & Evaluasi</div></div>
      <p class="muted">Nama: ${esc(currentName() || "-")} &nbsp;|&nbsp; NIM: ${esc(currentNim() || "-")} &nbsp;|&nbsp; Dicetak: ${esc(new Date().toLocaleString("id-ID"))}</p>`;
    if (!groups.size) {
      body += `<p>Belum ada data kuis atau evaluasi.</p>`;
    }
    groups.forEach((g) => {
      body += `<h2>${esc(g.title)} <span class="muted">(${esc(g.code)})</span></h2>`;
      body += `<table><thead><tr><th>Pertemuan</th><th>Jenis</th><th>Judul</th><th>Status</th></tr></thead><tbody>`;
      g.items.forEach((item) => {
        body += `<tr><td>${esc(item.sectionName)}</td><td>${esc(item.kind)}</td><td>${esc(item.title)}</td><td>${item.done ? "Selesai" : "Belum"}</td></tr>`;
      });
      body += `</tbody></table>`;
    });
    downloadDoc(`Rekap-Kuis-Evaluasi-${new Date().toISOString().slice(0, 10)}.doc`, body);
  }

  function openAnswerSheet(variant) {
    const lined = variant === "lined";
    const courses = getCourses().map((c) => courseTitle(c));
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Lembar Jawaban UNPAM</title>
      <style>
        body{font-family:'Times New Roman',Times,serif;color:#111;margin:16mm;background:#fff;}
        .kop{text-align:center;border-bottom:3px double #111;padding-bottom:8px;margin-bottom:12px;}
        .kop .y{font-family:'Trebuchet MS',Arial,sans-serif;font-weight:700;font-size:14pt;letter-spacing:1px;}
        .kop .u{font-family:'Trebuchet MS',Arial,sans-serif;font-weight:700;font-size:20pt;letter-spacing:1px;}
        .sheet-title{text-align:center;font-family:Arial,sans-serif;font-weight:700;font-size:14pt;margin:12px 0;}
        table{width:100%;border-collapse:collapse;margin:8px 0 14px;font-family:Calibri,Arial,sans-serif;font-size:11pt;}
        td{padding:5px 6px;} .lbl{width:32%;} .sep{width:3%;} .val{font-weight:700;border-bottom:1px solid #555;}
        .lines{${lined ? "background-image:repeating-linear-gradient(to bottom, transparent 0, transparent 27px, #999 27px, #999 28px);height:260px;" : "height:260px;"}}
        .plain-box{border:1px solid #111;padding:10px;margin-top:10px;min-height:220px;}
        .muted{color:#555;font-size:9.5pt;font-family:Arial,sans-serif;}
        @media print{body{margin:12mm;} .no-print{display:none;}}
        .no-print{text-align:center;margin-bottom:12px;}
        button{font:600 12px Arial,sans-serif;padding:8px 16px;border-radius:6px;border:1px solid #333;background:#f97316;color:#fff;cursor:pointer;}
      </style></head><body>
      <div class="no-print"><button onclick="window.print()">Cetak / Simpan PDF</button></div>
      <div class="kop"><div class="y">YAYASAN SASMITA JAYA</div><div class="u">UNIVERSITAS PAMULANG</div></div>
      <div class="sheet-title">LEMBAR JAWABAN</div>
      <table>
        <tr><td class="lbl">Nama Mahasiswa</td><td class="sep">:</td><td class="val">${esc(currentName() || "")}</td></tr>
        <tr><td class="lbl">Nomor Induk Mahasiswa</td><td class="sep">:</td><td class="val">${esc(currentNim() || "")}</td></tr>
        <tr><td class="lbl">Program Studi</td><td class="sep">:</td><td class="val">${esc(localStorage.getItem("mentari_student_prodi") || ctx?.State?.userInfo?.prodi || "")}</td></tr>
        <tr><td class="lbl">Mata Kuliah</td><td class="sep">:</td><td class="val">&nbsp;</td></tr>
      </table>
      <div class="muted">Daftar mata kuliah: ${esc(courses.join(", ") || "-")}</div>
      <div class="${lined ? "lines" : "plain-box"}"></div>
      </body></html>`;
    const win = window.open("", "_blank");
    if (!win) {
      if (ctx?.Utils?.toast) ctx.Utils.toast("Popup diblokir browser. Izinkan popup untuk membuka lembar jawaban.");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  // ===== Auto-Pilot =====
  function getAp() {
    try {
      const raw = localStorage.getItem(AP_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.items) || !data.items.length) return null;
      return data;
    } catch (_) {
      return null;
    }
  }

  function saveAp(data) {
    try {
      if (!data) localStorage.removeItem(AP_KEY);
      else localStorage.setItem(AP_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function startAutopilot(items) {
    const clean = items.filter((i) => i && i.url);
    if (!clean.length) {
      ctx?.Utils?.toast?.("Tidak ada item Auto-Pilot yang bisa dijalankan.");
      return;
    }
    saveAp({ items: clean, index: 0, active: true });
    window.location.href = clean[0].url;
  }

  function advanceAutopilot() {
    const data = getAp();
    if (!data || !data.active) return;
    data.index = (data.index || 0) + 1;
    if (data.index >= data.items.length) {
      saveAp(null);
      if (ctx?.Utils?.toast) ctx.Utils.toast("Auto-Pilot selesai 100%!");
      else showToast("Auto-Pilot selesai 100%!");
      renderHud();
      return;
    }
    saveAp(data);
    window.location.href = data.items[data.index].url;
  }

  function stopAutopilot() {
    saveAp(null);
    if (ctx?.Utils?.toast) ctx.Utils.toast("Auto-Pilot dihentikan.");
    else showToast("Auto-Pilot dihentikan.");
    renderHud();
  }

  function scheduleAdvance(delay = 4000) {
    if (apAdvancing) return;
    const data = getAp();
    if (!data || !data.active) return;
    const current = data.items[data.index || 0];
    if (!current) return;
    apAdvancing = true;
    const pathAtClick = window.location.pathname;
    setTimeout(() => {
      if (window.location.pathname !== pathAtClick) {
        apAdvancing = false;
        return;
      }
      const still = getAp();
      if (!still || !still.active) {
        apAdvancing = false;
        return;
      }
      apAdvancing = false;
      advanceAutopilot();
    }, delay);
  }

  function isQuizOrKuesionerPage() {
    return /\/u-courses\/.*\/(exam|quiz|kuesioner|kuisioner)\//i.test(
      window.location.pathname,
    );
  }

  function showToast(msg) {
    const el = document.createElement("div");
    el.textContent = msg;
    el.style.cssText =
      "position:fixed;bottom:24px;right:24px;background:#1e1e1e;border:1px solid #4CAF50;color:#fff;padding:10px 14px;border-radius:8px;z-index:2147483647;font:600 12px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4);";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function renderHud() {
    if (!document.body) return;
    const data = getAp();
    let host = document.getElementById("mentari-autopilot-hud");
    const shouldShow = Boolean(data && data.active && isQuizOrKuesionerPage());
    if (!shouldShow) {
      if (host) host.remove();
      return;
    }
    const current = data.items[data.index || 0];
    if (!host) {
      host = document.createElement("div");
      host.id = "mentari-autopilot-hud";
      host.style.cssText =
        "position:fixed;left:14px;bottom:14px;z-index:2147483646;background:#161920;color:#f3f4f6;border:1px solid #f97316;border-radius:12px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:12px system-ui,sans-serif;max-width:300px;display:flex;flex-direction:column;gap:8px;";
      document.body.appendChild(host);
    }
    const total = data.items.length;
    const idx = data.index || 0;
    host.innerHTML = `
      <div style="font-weight:700;color:#fb923c;">Auto-Pilot ${idx + 1} / ${total}</div>
      <div style="font-size:11px;line-height:1.4;word-break:break-word;">${esc(current?.title || "Kuis")}<div style="color:#9ca3af;font-size:10px;margin-top:2px;">${esc(current?.courseTitle || "")} • ${esc(current?.kind || "")}</div></div>
      <div style="display:flex;gap:6px;">
        <button type="button" data-ap-action="next" style="flex:1;border:none;border-radius:7px;background:#f97316;color:#fff;padding:6px 8px;font:600 11px system-ui;cursor:pointer;">Lanjut Berikutnya</button>
        <button type="button" data-ap-action="stop" style="border:1px solid #4b5563;border-radius:7px;background:transparent;color:#e5e7eb;padding:6px 8px;font:600 11px system-ui;cursor:pointer;">Stop</button>
      </div>
      <div style="font-size:9.5px;color:#9ca3af;line-height:1.35;">Setelah menekan Selesai/Submit, antrean lanjut otomatis.</div>
    `;
    host.querySelector('[data-ap-action="next"]')?.addEventListener("click", () => advanceAutopilot());
    host.querySelector('[data-ap-action="stop"]')?.addEventListener("click", () => stopAutopilot());
  }

  function bindAutoPilot() {
    if (window.__mentariModernApBound) return;
    window.__mentariModernApBound = true;
    document.addEventListener(
      "click",
      (e) => {
        const btn = e.target?.closest?.("button, a, [role='button']");
        if (!btn || !getAp()?.active || !isQuizOrKuesionerPage()) return;
        const txt = String(btn.textContent || "").trim().toLowerCase();
        if (/(selesai|submit|kirim|simpan|finish|kumpulkan)/.test(txt)) {
          scheduleAdvance(4500);
        }
      },
      true,
    );
    // Halaman kuis/kuesioner bisa berpindah tanpa reload (SPA).
    setInterval(() => {
      if (getAp()?.active && isQuizOrKuesionerPage()) renderHud();
    }, 2500);
  }

  // ===== Render tab Modern =====
  function renderUjianSection() {
    const exams = collectUjian();
    if (!exams.length) {
      return `<div class="mn-empty">Belum ada kuis atau ujian pada mata kuliah aktif.</div>`;
    }
    const allItems = exams.flatMap((ex) => ex.items || []);
    const doneCount = allItems.filter((i) => i.done).length;
    let html = `<div class="mn-card"><div class="mn-card-title">${ico("doc", 13)} Ujian & Kuis <span class="mn-chip">${exams.length} section</span> <span class="mn-chip">${doneCount}/${allItems.length} selesai</span></div><p class="mn-hint">Daftar diambil dari Pre-Test, Post-Test, dan section ujian di data mata kuliah. Lembar Jawaban tersedia di menu Dokumen.</p></div>`;
    exams.forEach((ex) => {
      html += `<div class="mn-card"><div class="mn-card-title">${esc(ex.courseTitle)} <span class="mn-chip">${esc(ex.period)}</span></div><div class="mn-card-meta">${esc(ex.sectionName)}</div>`;
      if (!ex.items.length) {
        html += `<div class="mn-row"><div class="mn-row-main"><div class="mn-row-title">Section ${esc(ex.sectionName)}</div><div class="mn-row-meta">Tidak ada sub-item yang bisa ditampilkan.</div></div>${ex.url ? `<a class="mn-link-btn" href="${esc(ex.url)}" target="_blank" rel="noopener noreferrer">Buka Kelas ${ico("external", 11)}</a>` : ""}</div>`;
      }
      ex.items.forEach((item) => {
        html += `
          <div class="mn-row">
            <div class="mn-row-main">
              <div class="mn-row-title">${esc(item.title)}</div>
              <div class="mn-row-meta">${esc(item.kind || item.kt || "Ujian")}</div>
              <div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px;"><span class="mn-chip ${item.done ? "done" : "todo"}">${item.done ? "Selesai" : item.deadline?.closed ? "Ditutup" : "Belum"}</span>${deadlineChip(item.deadline)}</div>
            </div>
            ${item.url && !item.deadline?.closed ? `<a class="mn-link-btn primary" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">Buka ${ico("external", 11)}</a>` : item.deadline?.closed ? `<span class="mn-link-btn" style="opacity:0.55;cursor:not-allowed;">${ico("lock", 11)} Ditutup</span>` : ""}
          </div>
        `;
      });
            html += `</div>`;
    });
    return html;
  }

  function renderDokumenSection() {
    return `
      <div class="mn-card">
        <div class="mn-card-title">${ico("doc", 13)} Rekap Tugas Forum</div>
        <p class="mn-hint">Mengunduh rekap forum diskusi semua mata kuliah (judul, pertemuan, topik, tautan) sebagai file Word (.doc).</p>
        <button type="button" class="mn-link-btn primary" data-mn-action="download-rekap" style="margin-top:8px;">${ico("download", 11)} Unduh Rekap Forum (.doc)</button>
      </div>
      <div class="mn-card">
        <div class="mn-card-title">${ico("doc", 13)} Rekap Kuis & Evaluasi</div>
        <p class="mn-hint">Mengunduh status Pre-Test, Post-Test, dan Kuesioner semua mata kuliah sebagai file Word (.doc).</p>
        <button type="button" class="mn-link-btn" data-mn-action="download-rekap-kuis" style="margin-top:8px;">${ico("download", 11)} Unduh Rekap Kuis (.doc)</button>
      </div>
      <div class="mn-card">
        <div class="mn-card-title">${ico("doc", 13)} Lembar Jawaban UNPAM</div>
        <p class="mn-hint">Membuka lembar jawaban siap cetak dengan kop Yayasan Sasmita Jaya / Universitas Pamulang.</p>
        <label for="mn-prodi" style="display:block;margin-top:8px;font-size:10.5px;color:var(--text-secondary);">Program Studi (untuk kop lembar jawaban):</label>
        <input type="text" id="mn-prodi" class="mn-search" style="margin-top:4px;" placeholder="Contoh: Teknik Informatika" value="${esc(localStorage.getItem("mentari_student_prodi") || ctx?.State?.userInfo?.prodi || "")}" />
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
          <button type="button" class="mn-link-btn primary" data-mn-action="sheet-lined">${ico("doc", 11)} Kop Bergaris</button>
          <button type="button" class="mn-link-btn" data-mn-action="sheet-plain">${ico("doc", 11)} Kop Polos</button>
        </div>
      </div>
    `;
  }

  function renderEmbedded(section) {
    const sr = document.getElementById("token-runner-popup")?.shadowRoot;
    const el = sr?.getElementById("forum-extra-view");
    if (!el) return;
    injectStyles();
    const active = section === "dokumen" ? "dokumen" : "ujian";
    modernSection = active;
    el.innerHTML = `
      <div class="mn-wrap">
        ${active === "dokumen" ? renderDokumenSection() : renderUjianSection()}
      </div>
    `;
  }

  function bindPanelEvents() {
    const host = document.getElementById("token-runner-popup");
    if (!host || host.dataset.mnEvents === "true") return;
    host.dataset.mnEvents = "true";
    host.addEventListener("click", (e) => {
      const path = typeof e.composedPath === "function" ? e.composedPath() : [];
      const target = (path[0] && path[0].closest ? path[0] : e.target)?.closest?.(
        "[data-mn-action],[data-mn-section]",
      );
      if (!target) return;
      e.stopPropagation();
      const action = target.getAttribute("data-mn-action");
      if (action === "refresh-riwayat") {
        riwayatLoaded = false;
        loadRiwayat(true);
        return;
      }
      if (action === "download-rekap") {
        ctx?.Utils?.toast?.("Menyiapkan rekap tugas forum...");
        buildForumRekapDoc().catch(() => ctx?.Utils?.toast?.("Gagal membuat rekap."));
        return;
      }
      if (action === "download-rekap-kuis") {
        ctx?.Utils?.toast?.("Menyiapkan rekap kuis & evaluasi...");
        try {
          buildKuisRekapDoc();
        } catch (_) {
          ctx?.Utils?.toast?.("Gagal membuat rekap kuis.");
        }
        return;
      }
      if (action === "sheet-lined" || action === "sheet-plain") {
        openAnswerSheet(action === "sheet-lined" ? "lined" : "plain");
        return;
      }
      const section = target.getAttribute("data-mn-section");
      if (section) {
        renderEmbedded(section);
      }
    });
    host.addEventListener("input", (e) => {
      const path = typeof e.composedPath === "function" ? e.composedPath() : [];
      const target = (path[0] && path[0].closest ? path[0] : e.target)?.closest?.("#mn-prodi");
      if (!target) return;
      try {
        localStorage.setItem("mentari_student_prodi", target.value.trim());
      } catch (_) {}
    });
  }

  function renderAll() {
    bindPanelEvents();
    const sr = document.getElementById("token-runner-popup")?.shadowRoot;
    if (!sr) return;
    const activeTab = sr.querySelector(".token-tab[aria-selected='true']")?.dataset?.tab;
    if (activeTab === "riwayat-tab") {
      if (!riwayatLoaded && !riwayatLoading) loadRiwayat();
      else renderRiwayat();
    } else {
      renderRiwayat();
    }
    if (activeTab === "forum-tab") {
      const filter = ctx?.State?.forumTypeFilter;
      if (filter === "ujian" || filter === "dokumen") renderEmbedded(filter);
    }
  }

  function onTabChange(tabId) {
    bindPanelEvents();
    if (tabId === "riwayat-tab") {
      if (!riwayatLoaded && !riwayatLoading) loadRiwayat();
      else renderRiwayat();
    } else if (tabId === "forum-tab") {
      const filter = ctx?.State?.forumTypeFilter;
      if (filter === "ujian" || filter === "dokumen") renderEmbedded(filter);
    }
  }

  function startAutopilotPending() {
    const pending = listCoursesWithSubs()
      .filter(
        (r) =>
          (isQuizType(r.kt) || isKuesionerType(r.kt)) &&
          !r.done &&
          !getDeadline(r.sub, r.section).closed,
      )
      .map((r) => ({
        title: r.title,
        courseTitle: r.courseTitle,
        kind: isQuizType(r.kt)
          ? r.kt === "PRE_TEST"
            ? "Pre-Test"
            : r.kt === "POST_TEST"
              ? "Post-Test"
              : "Kuis"
          : "Kuesioner",
        url: itemUrl(r),
        type: isKuesionerType(r.kt) ? "kuesioner" : "quiz",
      }))
      .filter((i) => i.url);
    if (!pending.length) {
      ctx?.Utils?.toast?.("Tidak ada kuis atau kuesioner yang belum selesai.");
      return;
    }
    startAutopilot(pending);
  }

  window.MentariModern = {
    init(context) {
      ctx = context;
      bindAutoPilot();
      renderHud();
    },
    renderAll,
    renderEmbedded,
    onTabChange,
    renderHud,
    loadRiwayat,
    startAutopilotPending,
    stopAutopilot,
    isAutoPilotActive: () => Boolean(getAp()?.active),
    getAutoPilotState: getAp,
  };
})();
