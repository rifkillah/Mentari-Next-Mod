// MyUNPAM KHS Auto-Kuesioner (dari userscript Mentari Antigravity Copilot)
(() => {
  if (!/(^|\.)my\.unpam\.ac\.id$/i.test(window.location.hostname)) return;
(function () {
    if (window.__AG_MYUNPAM_KHS_INIT__) {
        if (typeof window.agMyUnpamRefreshUI === 'function') {
            window.agMyUnpamRefreshUI();
        }
        return 'MY_UNPAM_KHS_ALREADY_ACTIVE';
    }
    window.__AG_MYUNPAM_KHS_INIT__ = true;

    var KHS_URL = 'https://my.unpam.ac.id/data-akademik/khs';
    var STORAGE_PRESET_KEY = 'ag_khs_preset_v1';
    var STORAGE_COMMENT_KEY = 'ag_khs_comment_v1';

    var state = {
        running: false,
        cancelRequested: false,
        panelOpen: false,
        preset: localStorage.getItem(STORAGE_PRESET_KEY) || 'star5',
        comment: localStorage.getItem(STORAGE_COMMENT_KEY) || 'Terima kasih atas materi dan bimbingan perkuliahan yang sangat bermanfaat.',
        done: 0,
        total: 0,
        currentCourse: '',
        lastUrl: window.location.href,
        lastTriggerCount: -1,
        lastSurveyOpen: false,
        lastToastMsg: '',
        toastTimer: null
    };

    var PRESETS = [
        { id: 'star5', label: '⭐ 5 Sangat Baik', desc: 'Mayoritas Sangat Setuju / 4', color: '#10b981' },
        { id: 'star4', label: '⭐ 4 Baik', desc: 'Mayoritas Setuju / 3–4', color: '#22c55e' },
        { id: 'sangat_setuju', label: '💯 Sangat Setuju', desc: 'Seluruh butir opsi tertinggi', color: '#0ea5e9' },
        { id: 'setuju', label: '👍 Semua Setuju', desc: 'Seluruh butir opsi Setuju', color: '#3b82f6' },
        { id: 'random_safe', label: '🎲 Random Aman', desc: 'Acak positif (Setuju / SS)', color: '#8b5cf6' },
        { id: 'star3', label: '⭐ 3 Cukup', desc: 'Campuran Cukup & Setuju', color: '#f59e0b' },
        { id: 'star2', label: '⭐ 2 Kurang', desc: 'Campuran STS & TS', color: '#f97316', mini: true },
        { id: 'star1', label: '⭐ 1 S. Kurang', desc: 'Mayoritas STS', color: '#ef4444', mini: true },
        { id: 'random_all', label: '🔀 Acak Total', desc: 'Semua opsi merata', color: '#64748b', mini: true }
    ];

    function notifyBridge(eventName, payload) {
        try {
            if (window.SiMentariBridge && typeof window.SiMentariBridge.postMessage === 'function') {
                var msg = Object.assign({ event: eventName, type: eventName }, payload || {});
                window.SiMentariBridge.postMessage(JSON.stringify(msg));
            }
        } catch (e) {}
    }

    function sleep(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }

    function isInsideOwnUI(el) {
        return Boolean(el && el.closest && el.closest('#ag-khs-root'));
    }

    function isElementVisible(el) {
        if (!el || isInsideOwnUI(el)) return false;
        try {
            var style = window.getComputedStyle(el);
            if (!style || style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
                return false;
            }
            var rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
        } catch (e) {
            return false;
        }
    }

    function isButtonDisabled(btn) {
        if (!btn) return true;
        if (btn.disabled) return true;
        if (btn.getAttribute('aria-disabled') === 'true') return true;
        if (btn.classList && (btn.classList.contains('disabled') || btn.classList.contains('q-btn--disabled'))) {
            return true;
        }
        return false;
    }

    function getButtonText(btn) {
        if (!btn) return '';
        var block = btn.querySelector ? btn.querySelector('.block') : null;
        var raw = (block && block.textContent) ? block.textContent : (btn.innerText || btn.textContent || '');
        return raw.replace(/\s+/g, ' ').trim().toUpperCase();
    }

    function isLoginPage() {
        return (window.location.pathname || '').toLowerCase().indexOf('/login') !== -1;
    }

    function isKhsPage() {
        var p = (window.location.pathname || '').toLowerCase();
        return p.indexOf('/data-akademik/khs') !== -1 || p.indexOf('/khs') !== -1 || p.indexOf('/kuesioner') !== -1;
    }

    function getKhsSurveyTriggerButtons() {
        var candidates = Array.prototype.slice.call(document.querySelectorAll('button, a, [role="button"]'));
        return candidates.filter(function (btn) {
            if (isInsideOwnUI(btn) || isButtonDisabled(btn) || !isElementVisible(btn)) return false;
            if (btn.closest && btn.closest('.q-dialog, [role="dialog"]')) return false;
            var txt = getButtonText(btn);
            if (!txt) return false;
            return txt.indexOf('ISI KUESIONER') !== -1 ||
                txt.indexOf('ISI KUISIONER') !== -1 ||
                txt === 'KUESIONER' ||
                txt === 'KUISIONER';
        });
    }

    function getCourseLabelFromButton(btn, fallbackIdx) {
        try {
            var tr = btn && btn.closest ? btn.closest('tr') : null;
            if (tr) {
                var cells = Array.prototype.slice.call(tr.querySelectorAll('td'));
                var parts = [];
                for (var i = 0; i < Math.min(cells.length, 3); i++) {
                    var t = (cells[i].innerText || cells[i].textContent || '').replace(/\s+/g, ' ').trim();
                    if (t && t.length <= 80 && !/^\d+$/.test(t) && t.toUpperCase().indexOf('ISI KUES') === -1) {
                        parts.push(t);
                    }
                }
                if (parts.length > 0) return parts.join(' - ');
            }
        } catch (e) {}
        return 'Mata Kuliah #' + String(fallbackIdx + 1);
    }

    function getVisibleDialogs() {
        var dialogs = Array.prototype.slice.call(document.querySelectorAll('.q-dialog, [role="dialog"]'));
        return dialogs.filter(function (dlg) {
            if (isInsideOwnUI(dlg)) return false;
            var inner = dlg.querySelector('.q-dialog__inner, .q-card') || dlg;
            return isElementVisible(inner);
        });
    }

    function getActiveSurveyScope() {
        var dialogs = getVisibleDialogs();
        for (var i = dialogs.length - 1; i >= 0; i--) {
            var dlg = dialogs[i];
            if (dlg.querySelector('[role="radiogroup"], input[type="radio"], textarea')) {
                return dlg;
            }
        }
        return document;
    }

    function getQuestionGroups(scope) {
        var root = scope || document;
        var radioGroups = Array.prototype.slice.call(root.querySelectorAll('[role="radiogroup"]')).filter(function (g) {
            if (isInsideOwnUI(g) || !isElementVisible(g)) return false;
            var opts = g.querySelectorAll('[role="radio"], input[type="radio"]');
            return opts && opts.length >= 2;
        });
        if (radioGroups.length > 0) {
            return radioGroups.map(function (g) {
                var roleOpts = Array.prototype.slice.call(g.querySelectorAll('[role="radio"]')).filter(function (o) {
                    return !isInsideOwnUI(o);
                });
                var opts = roleOpts.length >= 2
                    ? roleOpts
                    : Array.prototype.slice.call(g.querySelectorAll('input[type="radio"]')).filter(function (o) {
                        return !isInsideOwnUI(o);
                    });
                return { container: g, options: opts };
            });
        }

        var rawInputs = Array.prototype.slice.call(root.querySelectorAll('input[type="radio"]')).filter(function (r) {
            return !isInsideOwnUI(r) && !r.disabled;
        });
        var buckets = {};
        var order = [];
        rawInputs.forEach(function (r, idx) {
            var key = r.name || '';
            if (!key) {
                var row = r.closest ? (r.closest('tr') || r.closest('.q-item') || r.closest('.q-field') || r.parentElement) : null;
                key = row ? ('__row_' + String(order.indexOf(row) !== -1 ? order.indexOf(row) : order.length)) : ('__idx_' + idx);
                if (row && !buckets[key]) {
                    order.push(row);
                }
            }
            if (!buckets[key]) {
                buckets[key] = [];
            }
            buckets[key].push(r);
        });
        var groups = [];
        Object.keys(buckets).forEach(function (k) {
            if (buckets[k].length >= 2) {
                groups.push({ container: buckets[k][0].parentElement || root, options: buckets[k] });
            }
        });
        return groups;
    }

    function getOptionLabelText(opt) {
        if (!opt) return '';
        var lbl = (opt.getAttribute && opt.getAttribute('aria-label')) || '';
        if (!lbl && opt.closest) {
            var wrapper = opt.closest('label, .q-radio');
            if (wrapper) lbl = wrapper.innerText || wrapper.textContent || '';
        }
        if (!lbl) lbl = opt.innerText || opt.textContent || '';
        return lbl.replace(/\s+/g, ' ').trim().toLowerCase();
    }

    function pickWeightedIndex(weights, count) {
        var r = Math.random();
        var acc = 0;
        for (var i = 0; i < weights.length; i++) {
            acc += weights[i];
            if (r < acc && weights[i] > 0) {
                return Math.min(count - 1, Math.max(0, i));
            }
        }
        return Math.max(0, count - 1);
    }

    function chooseOptionIndex(options, mode) {
        var n = options.length;
        if (n <= 1) return 0;

        if (n === 2) {
            var yesIdx = -1;
            for (var y = 0; y < n; y++) {
                var txt = getOptionLabelText(options[y]);
                if (txt.indexOf('ya') !== -1 || txt.indexOf('setuju') !== -1 || txt.indexOf('baik') !== -1) {
                    yesIdx = y;
                    break;
                }
            }
            if (mode === 'star1' || mode === 'star2') return yesIdx === 0 ? 1 : 0;
            if (mode === 'random_all') return Math.floor(Math.random() * 2);
            return yesIdx !== -1 ? yesIdx : n - 1;
        }

        if (mode === 'sangat_setuju') return n - 1;
        if (mode === 'setuju') return Math.min(n - 1, Math.max(0, n >= 4 ? 2 : 1));
        if (mode === 'random_all') return Math.floor(Math.random() * n);
        if (mode === 'random_safe') {
            var safePool = n === 4 ? [1, 2, 2, 3, 3] : [n - 3, n - 2, n - 2, n - 1, n - 1];
            var pick = safePool[Math.floor(Math.random() * safePool.length)];
            return Math.min(n - 1, Math.max(0, pick));
        }

        var w4;
        if (mode === 'star5') {
            w4 = [0, 0, 0.3, 0.7];
        } else if (mode === 'star4') {
            w4 = [0, 0, 0.7, 0.3];
        } else if (mode === 'star3') {
            w4 = [0, 0.4, 0.6, 0];
        } else if (mode === 'star2') {
            w4 = [0.3, 0.7, 0, 0];
        } else if (mode === 'star1') {
            w4 = [0.7, 0.3, 0, 0];
        } else {
            w4 = [0, 0, 0.3, 0.7];
        }

        if (n === 4) return pickWeightedIndex(w4, n);

        if (n > 4) {
            var wN = [];
            for (var k = 0; k < n; k++) wN.push(0);
            if (mode === 'star5') { wN[n - 2] = 0.3; wN[n - 1] = 0.7; }
            else if (mode === 'star4') { wN[n - 2] = 0.7; wN[n - 1] = 0.3; }
            else if (mode === 'star3') { wN[Math.floor(n / 2)] = 0.6; wN[Math.max(0, Math.floor(n / 2) - 1)] = 0.4; }
            else if (mode === 'star2') { wN[0] = 0.3; wN[1] = 0.7; }
            else if (mode === 'star1') { wN[0] = 0.7; wN[1] = 0.3; }
            else { wN[n - 2] = 0.3; wN[n - 1] = 0.7; }
            return pickWeightedIndex(wN, n);
        }

        return Math.min(n - 1, Math.max(0, pickWeightedIndex([0, 0.3, 0.7], n)));
    }

    function clickOption(opt) {
        if (!opt) return;
        try {
            if (opt.tagName && opt.tagName.toUpperCase() === 'INPUT' && opt.type === 'radio') {
                opt.checked = true;
                opt.click();
                opt.dispatchEvent(new Event('input', { bubbles: true }));
                opt.dispatchEvent(new Event('change', { bubbles: true }));
            } else {
                opt.click();
            }
        } catch (e) {}
    }

    function fillVisibleTextareas(scope, commentText) {
        var text = String(commentText || '').trim();
        if (!text) return 0;
        var root = scope || document;
        var areas = Array.prototype.slice.call(root.querySelectorAll('textarea'));
        var filled = 0;
        var setter = null;
        try {
            var desc = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
            setter = desc ? desc.set : null;
        } catch (e) {}

        areas.forEach(function (ta) {
            if (isInsideOwnUI(ta) || ta.disabled || ta.readOnly || !isElementVisible(ta)) return;
            if ((ta.value || '').trim().length > 0) return;
            try {
                if (setter) {
                    setter.call(ta, text);
                } else {
                    ta.value = text;
                }
                ta.dispatchEvent(new Event('input', { bubbles: true }));
                ta.dispatchEvent(new Event('change', { bubbles: true }));
                filled++;
            } catch (e) {}
        });
        return filled;
    }

    function findActionButton(labels, scope) {
        var root = scope || document;
        var btns = Array.prototype.slice.call(root.querySelectorAll('button.q-btn, button, [role="button"]')).filter(function (b) {
            return !isInsideOwnUI(b) && !isButtonDisabled(b) && isElementVisible(b);
        });
        var matches = [];
        btns.forEach(function (b) {
            var txt = getButtonText(b);
            if (!txt) return;
            for (var i = 0; i < labels.length; i++) {
                if (txt === labels[i] || txt.indexOf(labels[i]) !== -1) {
                    var score = txt === labels[i] ? 10 : 5;
                    var cls = (b.className || '').toString();
                    if (cls.indexOf('bg-blue-6') !== -1 || cls.indexOf('bg-primary') !== -1 || cls.indexOf('bg-positive') !== -1) {
                        score += 5;
                    }
                    matches.push({ btn: b, score: score });
                    break;
                }
            }
        });
        if (matches.length === 0) return null;
        matches.sort(function (a, b) { return b.score - a.score; });
        return matches[0].btn;
    }

    function getStepFingerprint(scope) {
        var root = scope || document;
        var txt = (root.innerText || root.textContent || '').replace(/\s+/g, ' ').trim();
        return txt.slice(0, 320);
    }

    function isSurveyOpen() {
        return getQuestionGroups(getActiveSurveyScope()).length > 0;
    }

    function showToast(msg, tone) {
        state.lastToastMsg = msg;
        var toast = document.getElementById('ag-khs-toast');
        if (!toast) {
            var root = document.getElementById('ag-khs-root');
            if (!root) return;
            toast = document.createElement('div');
            toast.id = 'ag-khs-toast';
            root.appendChild(toast);
        }
        var bg = '#0f172a';
        var border = 'rgba(56, 189, 248, 0.5)';
        if (tone === 'success') { bg = '#064e3b'; border = 'rgba(52, 211, 153, 0.65)'; }
        else if (tone === 'warn') { bg = '#78350f'; border = 'rgba(251, 191, 36, 0.65)'; }
        else if (tone === 'error') { bg = '#7f1d1d'; border = 'rgba(248, 113, 113, 0.65)'; }
        toast.style.background = bg;
        toast.style.borderColor = border;
        toast.textContent = msg;
        toast.classList.add('show');
        if (state.toastTimer) clearTimeout(state.toastTimer);
        state.toastTimer = setTimeout(function () {
            toast.classList.remove('show');
        }, 3200);
    }

    function fillGroupsNow(scope, mode, commentText) {
        var groups = getQuestionGroups(scope);
        var answered = 0;
        groups.forEach(function (g) {
            var idx = chooseOptionIndex(g.options, mode);
            if (g.options[idx]) {
                clickOption(g.options[idx]);
                answered++;
            }
        });
        var taCount = fillVisibleTextareas(scope, commentText);
        return { answered: answered, textareas: taCount };
    }

    async function waitForSurveyOpen(timeoutMs) {
        var deadline = Date.now() + (timeoutMs || 8000);
        while (Date.now() < deadline) {
            if (state.cancelRequested) return false;
            var scope = getActiveSurveyScope();
            if (getQuestionGroups(scope).length > 0 || scope.querySelectorAll('textarea').length > 0) {
                return true;
            }
            await sleep(220);
        }
        return false;
    }

    async function waitForSurveyClose(timeoutMs) {
        var deadline = Date.now() + (timeoutMs || 8000);
        while (Date.now() < deadline) {
            if (state.cancelRequested) return true;
            if (!isSurveyOpen()) return true;
            await sleep(250);
        }
        return !isSurveyOpen();
    }

    async function fillCurrentSurveyInternal(mode, customComment) {
        var activeMode = mode || state.preset || 'star5';
        var commentText = (customComment !== undefined) ? customComment : state.comment;
        var nextLabels = ['SELANJUTNYA', 'LANJUT', 'NEXT'];
        var saveLabels = ['SIMPAN', 'SUBMIT', 'KIRIM', 'SELESAI'];
        var confirmLabels = ['YA', 'OK', 'KONFIRMASI', 'SETUJU', 'LANJUTKAN', 'SIMPAN'];
        var maxSteps = 25;
        var emptyRetries = 0;

        for (var step = 0; step < maxSteps; step++) {
            if (state.cancelRequested) return false;

            var scope = getActiveSurveyScope();
            var fpBefore = getStepFingerprint(scope);
            var prevDialogs = getVisibleDialogs().length;
            var groups = getQuestionGroups(scope);

            if (groups.length > 0) {
                emptyRetries = 0;
                fillGroupsNow(scope, activeMode, commentText);
            } else {
                var taFilled = fillVisibleTextareas(scope, commentText);
                if (taFilled === 0) {
                    var maybeSave = findActionButton(saveLabels, scope);
                    var maybeNext = findActionButton(nextLabels, scope);
                    if (!maybeSave && !maybeNext) {
                        emptyRetries++;
                        if (emptyRetries >= 2) {
                            return false;
                        }
                        await sleep(600);
                        continue;
                    }
                }
            }

            await sleep(450);
            if (state.cancelRequested) return false;

            scope = getActiveSurveyScope();
            var nextBtn = findActionButton(nextLabels, scope);
            if (nextBtn) {
                try { nextBtn.click(); } catch (e) {}
                var changeDeadline = Date.now() + 1200;
                await sleep(550);
                while (Date.now() < changeDeadline) {
                    if (getStepFingerprint(getActiveSurveyScope()) !== fpBefore) break;
                    await sleep(150);
                }
                continue;
            }

            var saveBtn = findActionButton(saveLabels, scope);
            if (saveBtn) {
                try { saveBtn.click(); } catch (e) {}
                await sleep(600);
                var afterDialogs = getVisibleDialogs();
                if (afterDialogs.length > prevDialogs && afterDialogs.length > 0) {
                    var topDialog = afterDialogs[afterDialogs.length - 1];
                    var confirmBtn = findActionButton(confirmLabels, topDialog);
                    if (confirmBtn) {
                        try { confirmBtn.click(); } catch (e) {}
                    }
                }
                var closed = await waitForSurveyClose(8000);
                return closed;
            }

            await sleep(600);
            scope = getActiveSurveyScope();
            var retryNext = findActionButton(nextLabels, scope);
            var retrySave = findActionButton(saveLabels, scope);
            if (retryNext) {
                try { retryNext.click(); } catch (e) {}
                await sleep(600);
                continue;
            }
            if (retrySave) {
                try { retrySave.click(); } catch (e) {}
                await sleep(600);
                var retryDialogs = getVisibleDialogs();
                if (retryDialogs.length > prevDialogs && retryDialogs.length > 0) {
                    var cBtn = findActionButton(confirmLabels, retryDialogs[retryDialogs.length - 1]);
                    if (cBtn) {
                        try { cBtn.click(); } catch (e) {}
                    }
                }
                return await waitForSurveyClose(8000);
            }

            showToast('⚠️ Tombol SELANJUTNYA/SIMPAN tidak ditemukan.', 'warn');
            return false;
        }
        return false;
    }

    function savePreferences(mode, customComment) {
        if (mode) {
            state.preset = mode;
            try { localStorage.setItem(STORAGE_PRESET_KEY, mode); } catch (e) {}
        }
        if (customComment !== undefined) {
            state.comment = String(customComment);
            try { localStorage.setItem(STORAGE_COMMENT_KEY, state.comment); } catch (e) {}
        }
    }

    window.agMyUnpamFillCurrent = async function (mode, customComment) {
        savePreferences(mode, customComment);
        if (state.running) {
            showToast('⏳ Proses auto-kuesioner sedang berjalan...', 'warn');
            return false;
        }
        if (!isSurveyOpen() && getActiveSurveyScope().querySelectorAll('textarea').length === 0) {
            showToast('ℹ️ Buka salah satu form kuesioner dulu.', 'warn');
            return false;
        }
        state.running = true;
        state.cancelRequested = false;
        state.panelOpen = false;
        state.done = 0;
        state.total = 1;
        state.currentCourse = 'Form Aktif';
        window.agMyUnpamRefreshUI();
        showToast('⚡ Mengisi form kuesioner aktif...', 'info');
        notifyBridge('khs_survey_progress', { done: 0, total: 1, course: state.currentCourse });

        var ok = false;
        try {
            ok = await fillCurrentSurveyInternal(state.preset, state.comment);
            if (ok) {
                state.done = 1;
                showToast('✅ Form kuesioner selesai disimpan!', 'success');
                notifyBridge('khs_survey_done', { done: 1, total: 1 });
            } else if (state.cancelRequested) {
                showToast('🛑 Pengisian dihentikan.', 'warn');
                notifyBridge('khs_survey_stopped', { done: 0, total: 1 });
            } else {
                showToast('⚠️ Form belum tertutup otomatis, silakan cek layar.', 'warn');
            }
        } catch (err) {
            showToast('❌ Gagal mengisi form kuesioner.', 'error');
        } finally {
            state.running = false;
            state.cancelRequested = false;
            state.currentCourse = '';
            window.agMyUnpamRefreshUI();
        }
        return ok;
    };

    window.agMyUnpamStartBatch = async function (mode, customComment, maxCount) {
        savePreferences(mode, customComment);
        if (state.running) {
            showToast('⏳ Auto-kuesioner sedang berjalan. Tekan STOP untuk batal.', 'warn');
            return;
        }

        var limit = (typeof maxCount === 'number' && maxCount > 0) ? maxCount : 99;
        var initialTriggers = getKhsSurveyTriggerButtons();
        var openNow = isSurveyOpen();

        if (!openNow && initialTriggers.length === 0) {
            showToast('ℹ️ Tidak ada tombol ISI KUESIONER. Pilih Semester dulu!', 'warn');
            return;
        }

        state.running = true;
        state.cancelRequested = false;
        state.panelOpen = false;
        state.done = 0;
        state.total = Math.min(limit, (openNow ? 1 : 0) + initialTriggers.length);
        state.currentCourse = '';
        window.agMyUnpamRefreshUI();

        var attemptedKeys = new Set();

        try {
            if (openNow && !state.cancelRequested) {
                state.currentCourse = 'Form Terbuka';
                notifyBridge('khs_survey_progress', { done: state.done, total: state.total, course: state.currentCourse });
                window.agMyUnpamRefreshUI();
                var openOk = await fillCurrentSurveyInternal(state.preset, state.comment);
                if (openOk) {
                    state.done++;
                    showToast('✅ Form aktif tersimpan (' + state.done + '/' + state.total + ')', 'success');
                }
                await sleep(1300);
            }

            while (!state.cancelRequested && state.done < limit) {
                var triggers = getKhsSurveyTriggerButtons();
                var picked = null;
                var pickedLabel = '';
                for (var i = 0; i < triggers.length; i++) {
                    var lbl = getCourseLabelFromButton(triggers[i], i);
                    if (!attemptedKeys.has(lbl)) {
                        picked = triggers[i];
                        pickedLabel = lbl;
                        break;
                    }
                }
                if (!picked) break;

                attemptedKeys.add(pickedLabel);
                state.currentCourse = pickedLabel;
                notifyBridge('khs_survey_progress', { done: state.done, total: state.total, course: pickedLabel });
                showToast('⚡ [' + (state.done + 1) + '/' + state.total + '] Membuka ' + pickedLabel + '...', 'info');
                window.agMyUnpamRefreshUI();

                try {
                    picked.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
                } catch (e) {}
                await sleep(320);
                try { picked.click(); } catch (e) {}

                var opened = await waitForSurveyOpen(8000);
                if (state.cancelRequested) break;
                if (!opened) {
                    showToast('⚠️ Form ' + pickedLabel + ' tidak terbuka, lewati.', 'warn');
                    await sleep(600);
                    continue;
                }

                await sleep(350);
                var ok = await fillCurrentSurveyInternal(state.preset, state.comment);
                if (state.cancelRequested) break;

                if (ok) {
                    state.done++;
                    showToast('✅ Selesai: ' + pickedLabel + ' (' + state.done + '/' + state.total + ')', 'success');
                    notifyBridge('khs_survey_progress', { done: state.done, total: state.total, course: pickedLabel });
                } else {
                    showToast('⚠️ Gagal simpan otomatis: ' + pickedLabel, 'warn');
                }
                await sleep(1300);
            }

            if (state.cancelRequested) {
                showToast('🛑 Dihentikan (' + state.done + '/' + state.total + ' tersimpan).', 'warn');
                notifyBridge('khs_survey_stopped', { done: state.done, total: state.total });
            } else {
                showToast('🎉 Selesai! ' + state.done + ' kuesioner berhasil diisi.', 'success');
                notifyBridge('khs_survey_done', { done: state.done, total: state.total });
            }
        } catch (err) {
            showToast('❌ Terjadi kesalahan saat batch auto-kuesioner.', 'error');
        } finally {
            state.running = false;
            state.cancelRequested = false;
            state.currentCourse = '';
            window.agMyUnpamRefreshUI();
        }
    };

    window.agMyUnpamStopBatch = function () {
        if (!state.running) return;
        state.cancelRequested = true;
        showToast('🛑 Menghentikan proses setelah langkah ini...', 'warn');
        window.agMyUnpamRefreshUI();
    };

    window.agMyUnpamTogglePanel = function () {
        state.panelOpen = !state.panelOpen;
        window.agMyUnpamRefreshUI();
    };

    window.agMyUnpamOpenPanel = function () {
        state.panelOpen = true;
        window.agMyUnpamRefreshUI();
    };

    window.agMyUnpamGetStatus = function () {
        return {
            isKhsPage: isKhsPage(),
            isLoginPage: isLoginPage(),
            remainingCount: getKhsSurveyTriggerButtons().length,
            isSurveyOpen: isSurveyOpen(),
            running: state.running,
            done: state.done,
            total: state.total,
            currentCourse: state.currentCourse,
            preset: state.preset
        };
    };

    function injectStyles() {
        if (document.getElementById('ag-khs-styles')) return;
        var st = document.createElement('style');
        st.id = 'ag-khs-styles';
        st.textContent = [
            '#ag-khs-root{position:fixed;right:14px;bottom:18px;z-index:2147483640;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;pointer-events:none;}',
            '#ag-khs-root *{box-sizing:border-box;text-decoration:none;}',
            '#ag-khs-fab{pointer-events:auto;border:1px solid rgba(56,189,248,0.6);border-radius:999px;padding:10px 15px;font-size:12.5px;font-weight:800;color:#fff;background:linear-gradient(135deg,#0284c7,#059669);box-shadow:0 8px 24px rgba(2,132,199,0.42);cursor:pointer;display:flex;align-items:center;gap:6px;white-space:nowrap;touch-action:manipulation;}',
            '#ag-khs-fab.running{background:linear-gradient(135deg,#b91c1c,#d97706);border-color:rgba(251,191,36,0.75);}',
            '#ag-khs-fab.subtle{background:linear-gradient(135deg,#0f172a,#1e3a8a);border-color:rgba(96,165,250,0.55);font-size:11.5px;padding:8px 13px;}',
            '#ag-khs-backdrop{pointer-events:auto;position:fixed;inset:0;background:rgba(2,6,23,0.62);backdrop-filter:blur(4px);z-index:2147483641;display:flex;align-items:flex-end;justify-content:center;padding:10px;}',
            '#ag-khs-sheet{width:calc(100vw - 20px);max-width:440px;max-height:82vh;overflow-y:auto;background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:20px;padding:14px 16px 18px;box-shadow:0 20px 50px rgba(0,0,0,0.6);}',
            '.ag-khs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;}',
            '.ag-khs-title{font-size:15px;font-weight:800;color:#fff;display:flex;align-items:center;gap:6px;}',
            '.ag-khs-close{background:#1e293b;border:1px solid #334155;color:#cbd5e1;width:32px;height:32px;border-radius:999px;font-size:16px;font-weight:700;cursor:pointer;}',
            '.ag-khs-status{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:9px 11px;font-size:12px;line-height:1.4;color:#cbd5e1;margin-bottom:11px;}',
            '.ag-khs-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:8px;}',
            '.ag-khs-grid-mini{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px;}',
            '.ag-khs-preset{border:1px solid #334155;background:#1e293b;color:#e2e8f0;border-radius:11px;padding:9px 8px;text-align:left;cursor:pointer;touch-action:manipulation;}',
            '.ag-khs-preset.active{background:rgba(14,165,233,0.22);border-color:#38bdf8;color:#fff;box-shadow:0 0 0 1px rgba(56,189,248,0.4);}',
            '.ag-khs-preset b{display:block;font-size:12px;margin-bottom:2px;}',
            '.ag-khs-preset small{display:block;font-size:10px;color:#94a3b8;line-height:1.2;}',
            '.ag-khs-mini{border:1px solid #334155;background:#172033;color:#cbd5e1;border-radius:9px;padding:7px 4px;font-size:10.5px;font-weight:700;text-align:center;cursor:pointer;}',
            '.ag-khs-mini.active{border-color:#38bdf8;color:#fff;background:rgba(56,189,248,0.2);}',
            '.ag-khs-lbl{font-size:10.5px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:5px;}',
            '#ag-khs-comment{width:100%;background:#1e293b;border:1px solid #334155;border-radius:10px;color:#fff;padding:9px 10px;font-size:12px;margin-bottom:11px;outline:none;}',
            '.ag-khs-cta{width:100%;border:none;border-radius:12px;padding:12px;font-size:13px;font-weight:800;color:#fff;background:linear-gradient(135deg,#0284c7,#10b981);cursor:pointer;margin-bottom:7px;touch-action:manipulation;}',
            '.ag-khs-cta-sec{width:100%;border:1px solid #334155;border-radius:11px;padding:10px;font-size:12px;font-weight:700;color:#7dd3fc;background:#1e293b;cursor:pointer;touch-action:manipulation;}',
            '.ag-khs-cta-stop{width:100%;border:none;border-radius:12px;padding:12px;font-size:13px;font-weight:800;color:#fff;background:#dc2626;cursor:pointer;}',
            '.ag-khs-foot{margin-top:8px;text-align:center;font-size:10px;color:#64748b;}',
            '#ag-khs-toast{pointer-events:none;position:fixed;left:50%;bottom:74px;transform:translateX(-50%) translateY(10px);max-width:calc(100vw - 28px);padding:9px 14px;border-radius:12px;border:1px solid rgba(56,189,248,0.5);background:#0f172a;color:#fff;font-size:12px;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,0.45);opacity:0;transition:opacity 0.2s ease,transform 0.2s ease;z-index:2147483645;text-align:center;}',
            '#ag-khs-toast.show{opacity:1;transform:translateX(-50%) translateY(0);}'
        ].join('\n');
        (document.head || document.documentElement).appendChild(st);
    }

    function escapeHtml(str) {
        return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function ensureRoot() {
        var root = document.getElementById('ag-khs-root');
        if (!root && document.body) {
            root = document.createElement('div');
            root.id = 'ag-khs-root';
            document.body.appendChild(root);
        }
        return root;
    }

    window.agMyUnpamRefreshUI = function () {
        if (!document.body) return;
        injectStyles();
        var root = ensureRoot();
        if (!root) return;

        var existingToast = document.getElementById('ag-khs-toast');
        if (isLoginPage()) {
            root.innerHTML = '';
            if (existingToast) root.appendChild(existingToast);
            return;
        }

        var onKhs = isKhsPage();
        var triggers = onKhs ? getKhsSurveyTriggerButtons() : [];
        var remaining = triggers.length;
        var surveyOpen = onKhs ? isSurveyOpen() : false;

        if (!onKhs) {
            root.innerHTML = '<button type="button" id="ag-khs-fab" class="subtle">📋 Buka KHS Kuesioner</button>';
            if (existingToast) root.appendChild(existingToast);
            var goBtn = document.getElementById('ag-khs-fab');
            if (goBtn) {
                goBtn.onclick = function (e) {
                    e.stopPropagation();
                    window.location.href = KHS_URL;
                };
            }
            return;
        }

        var fabLabel = '';
        var fabClass = '';
        if (state.running) {
            fabLabel = '⏳ ' + state.done + '/' + state.total + ' • STOP';
            fabClass = 'running';
        } else if (surveyOpen) {
            fabLabel = '⚡ Isi Form Ini';
        } else {
            fabLabel = remaining > 0 ? ('⚡ Auto Kuesioner (' + remaining + ')') : '⚡ Auto Kuesioner';
        }

        var html = '<button type="button" id="ag-khs-fab" class="' + fabClass + '">' + escapeHtml(fabLabel) + '</button>';

        if (state.panelOpen) {
            var mainPresets = PRESETS.filter(function (p) { return !p.mini; });
            var miniPresets = PRESETS.filter(function (p) { return p.mini; });
            var statusMsg = '';
            if (state.running) {
                statusMsg = '⏳ Sedang memproses <b>' + state.done + '/' + state.total + '</b>' + (state.currentCourse ? (' — ' + escapeHtml(state.currentCourse)) : '') + '.';
            } else if (surveyOpen) {
                statusMsg = '✅ Form kuesioner sedang terbuka! Pilih preset lalu tekan tombol di bawah untuk langsung isi & simpan.';
            } else if (remaining > 0) {
                statusMsg = '📋 Ditemukan <b>' + remaining + ' mata kuliah</b> yang belum diisi kuesionernya pada tabel KHS.';
            } else {
                statusMsg = 'ℹ️ Belum ada tombol <b>ISI KUESIONER</b> terlihat. Silakan pilih <b>Semester</b> terlebih dahulu.';
            }

            html += '<div id="ag-khs-backdrop"><div id="ag-khs-sheet">';
            html += '<div class="ag-khs-head">';
            html += '<div class="ag-khs-title">⚡ Auto Kuesioner KHS</div>';
            html += '<button type="button" class="ag-khs-close" id="ag-khs-close">×</button>';
            html += '</div>';
            html += '<div class="ag-khs-status">' + statusMsg + '</div>';
            html += '<div class="ag-khs-lbl">Pilih Preset Penilaian</div>';
            html += '<div class="ag-khs-grid">';
            mainPresets.forEach(function (p) {
                var act = state.preset === p.id ? ' active' : '';
                html += '<button type="button" class="ag-khs-preset' + act + '" data-preset="' + p.id + '"><b>' + escapeHtml(p.label) + '</b><small>' + escapeHtml(p.desc) + '</small></button>';
            });
            html += '</div>';
            html += '<div class="ag-khs-grid-mini">';
            miniPresets.forEach(function (p) {
                var actM = state.preset === p.id ? ' active' : '';
                html += '<button type="button" class="ag-khs-mini' + actM + '" data-preset="' + p.id + '">' + escapeHtml(p.label) + '</button>';
            });
            html += '</div>';
            html += '<div class="ag-khs-lbl">Saran / Komentar Otomatis (Opsional)</div>';
            html += '<input type="text" id="ag-khs-comment" value="' + escapeHtml(state.comment) + '" placeholder="Isi otomatis bila ada kolom kritik/saran...">';

            if (state.running) {
                html += '<button type="button" class="ag-khs-cta-stop" id="ag-khs-btn-stop">🛑 HENTIKAN PROSES</button>';
            } else if (surveyOpen) {
                html += '<button type="button" class="ag-khs-cta" id="ag-khs-btn-fill-one">⚡ AUTO-ISI FORM INI SEKARANG</button>';
            } else {
                html += '<button type="button" class="ag-khs-cta" id="ag-khs-btn-batch"' + (remaining === 0 ? ' disabled style="opacity:0.55;"' : '') + '>🚀 AUTO-ISI SEMUA MATKUL (' + remaining + ')</button>';
                if (remaining > 0) {
                    html += '<button type="button" class="ag-khs-cta-sec" id="ag-khs-btn-test-one">📝 Uji Isi 1 Matkul Saja</button>';
                }
            }
            html += '<div class="ag-khs-foot">SiMentari 05 • MyUNPAM KHS Auto-Kuesioner v1.7.0</div>';
            html += '</div></div>';
        }

        root.innerHTML = html;
        if (existingToast) root.appendChild(existingToast);

        var fab = document.getElementById('ag-khs-fab');
        if (fab) {
            fab.onclick = function (e) {
                e.stopPropagation();
                if (state.running) {
                    window.agMyUnpamStopBatch();
                } else {
                    window.agMyUnpamTogglePanel();
                }
            };
        }

        if (!state.panelOpen) return;

        var backdrop = document.getElementById('ag-khs-backdrop');
        if (backdrop) {
            backdrop.onclick = function (e) {
                if (e.target === backdrop) {
                    state.panelOpen = false;
                    window.agMyUnpamRefreshUI();
                }
            };
        }
        var closeBtn = document.getElementById('ag-khs-close');
        if (closeBtn) {
            closeBtn.onclick = function () {
                state.panelOpen = false;
                window.agMyUnpamRefreshUI();
            };
        }

        var commentEl = document.getElementById('ag-khs-comment');
        if (commentEl) {
            commentEl.oninput = function () {
                savePreferences(state.preset, commentEl.value);
            };
        }

        var presetBtns = Array.prototype.slice.call(root.querySelectorAll('[data-preset]'));
        presetBtns.forEach(function (pb) {
            pb.onclick = function () {
                savePreferences(pb.getAttribute('data-preset'), commentEl ? commentEl.value : state.comment);
                window.agMyUnpamRefreshUI();
            };
        });

        var stopBtn = document.getElementById('ag-khs-btn-stop');
        if (stopBtn) stopBtn.onclick = function () { window.agMyUnpamStopBatch(); };

        var fillOneBtn = document.getElementById('ag-khs-btn-fill-one');
        if (fillOneBtn) {
            fillOneBtn.onclick = function () {
                var c = commentEl ? commentEl.value : state.comment;
                window.agMyUnpamFillCurrent(state.preset, c);
            };
        }

        var batchBtn = document.getElementById('ag-khs-btn-batch');
        if (batchBtn) {
            batchBtn.onclick = function () {
                var c = commentEl ? commentEl.value : state.comment;
                window.agMyUnpamStartBatch(state.preset, c, 99);
            };
        }

        var testOneBtn = document.getElementById('ag-khs-btn-test-one');
        if (testOneBtn) {
            testOneBtn.onclick = function () {
                var c = commentEl ? commentEl.value : state.comment;
                window.agMyUnpamStartBatch(state.preset, c, 1);
            };
        }
    };

    function handleRouteCheck() {
        var nowUrl = window.location.href;
        var urlChanged = nowUrl !== state.lastUrl;
        if (urlChanged) {
            state.lastUrl = nowUrl;
            notifyBridge('url_changed', { url: nowUrl });
        }
        var nowCount = isKhsPage() ? getKhsSurveyTriggerButtons().length : 0;
        var nowSurvey = isKhsPage() ? isSurveyOpen() : false;
        if (urlChanged || nowCount !== state.lastTriggerCount || nowSurvey !== state.lastSurveyOpen) {
            state.lastTriggerCount = nowCount;
            state.lastSurveyOpen = nowSurvey;
            if (!state.panelOpen) {
                window.agMyUnpamRefreshUI();
            } else if (urlChanged) {
                window.agMyUnpamRefreshUI();
            }
        }
    }

    try {
        var origPush = history.pushState;
        history.pushState = function () {
            var res = origPush.apply(this, arguments);
            setTimeout(handleRouteCheck, 60);
            return res;
        };
        var origReplace = history.replaceState;
        history.replaceState = function () {
            var res = origReplace.apply(this, arguments);
            setTimeout(handleRouteCheck, 60);
            return res;
        };
        window.addEventListener('popstate', function () {
            setTimeout(handleRouteCheck, 60);
        });
    } catch (e) {}

    setInterval(handleRouteCheck, 900);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            notifyBridge('url_changed', { url: window.location.href });
            window.agMyUnpamRefreshUI();
        });
    } else {
        notifyBridge('url_changed', { url: window.location.href });
        window.agMyUnpamRefreshUI();
    }

    return 'MY_UNPAM_KHS_KUESIONER_ACTIVE';
})();
})();
