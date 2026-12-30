/* =====================================================================
   EFA PRO FEATURES — English for Adults (A1–C2)
   1. Freemium + VietQR Upgrade Modal + License Code Unlock (Offline/KV)
   2. Auto-Grading Engine for Unit Exercises (A–F, 60 pts)
   3. 3-Second Workplace Phrasebook (6 practical tabs)
   4. Shareable PNG Placement Card & Completion Certificates (Canvas)
   ===================================================================== */
(function () {
  'use strict';

  const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const PRO_KEY = 'efa_pro_license_v1';
  const SCORE_KEY = 'efa_unit_scores_v1';

  function cfg() { return window.EFA_CONFIG || {}; }
  function isEn() { return !!(window.EFA_LANG && window.EFA_LANG.isEn()); }
  function tr(vi, en) { return isEn() ? en : vi; }
  function bi(vi, en) { return (window.EFA_LANG && window.EFA_LANG.bi) ? window.EFA_LANG.bi(vi, en) : (isEn() ? en : `${vi} / ${en}`); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function inlineMd(text) {
    return esc(text)
      .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
      .replace(/`_{3,}`/g, '<span class="blank-line">&nbsp;</span>')
      .replace(/`([^`\n]+)`/g, '<span class="inline-hl">$1</span>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*\n]+?)\*/g, '$1<em>$2</em>')
      .replace(/`/g, '');
  }

  /* ---- 1. License & Freemium ---- */
  function fnv1a32(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function checksum4(body, salt) {
    let h = fnv1a32(body + '|' + salt);
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += ALPHABET[h % ALPHABET.length];
      h = Math.floor(h / ALPHABET.length);
    }
    return out;
  }

  function isLifetimeCode(raw) {
    return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').startsWith('EFL');
  }

  function verifyCodeLocal(raw) {
    const clean = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const is1Y = clean.startsWith('EFA');
    const isLT = clean.startsWith('EFL');
    if ((!is1Y && !isLT) || clean.length !== 15) return false;
    const salt = cfg().LICENSE_SALT || 'HONGMY-EFA2026-PRO-9482';
    return checksum4(clean.slice(0, 11), salt) === clean.slice(11, 15);
  }

  function getSubDays() {
    return Number(cfg().SUBSCRIPTION_DAYS) || 365;
  }

  function getExpiryMs(lic) {
    if (!lic) return 0;
    if (lic.lifetime || isLifetimeCode(lic.code)) return 0; // never expires
    if (lic.expiresAt) {
      const parsed = Date.parse(lic.expiresAt);
      if (!isNaN(parsed)) return parsed;
    }
    if (lic.unlockedAt) {
      const base = Date.parse(lic.unlockedAt);
      if (!isNaN(base)) return base + getSubDays() * 86400000;
    }
    return 0;
  }

  function formatExpiryVi(lic) {
    if (lic && (lic.lifetime || isLifetimeCode(lic.code))) return 'Trọn đời (Vĩnh viễn) ♾️';
    const expMs = getExpiryMs(lic);
    return expMs ? new Date(expMs).toLocaleDateString('vi-VN') : '';
  }

  async function verifyAndActivate(raw) {
    const clean = String(raw || '').trim().toUpperCase();
    const endpoint = cfg().VERIFY_ENDPOINT;
    let serverExpiresAt = '';
    let serverLifetime = isLifetimeCode(clean);
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: clean })
        });
        const data = await res.json();
        if (!data || !data.ok) return { ok: false, error: (data && data.error) || 'Mã kích hoạt không hợp lệ.' };
        if (data.lifetime) serverLifetime = true;
        if (data.expiresAt) serverExpiresAt = String(data.expiresAt);
      } catch (_) {
        if (!verifyCodeLocal(clean)) return { ok: false, error: 'Không kết nối được máy chủ xác thực và mã không hợp lệ.' };
      }
    } else {
      if (!verifyCodeLocal(clean)) return { ok: false, error: 'Mã kích hoạt chưa đúng. Dạng hợp lệ: EFA-... (1 năm) hoặc EFL-... (Trọn đời).' };
    }
    const nowMs = Date.now();
    const expiresAt = serverLifetime ? null : (serverExpiresAt || new Date(nowMs + getSubDays() * 86400000).toISOString());
    try {
      localStorage.setItem(PRO_KEY, JSON.stringify({
        code: clean,
        lifetime: serverLifetime,
        unlockedAt: new Date(nowMs).toISOString(),
        expiresAt: expiresAt
      }));
    } catch (_) {}
    return { ok: true, code: clean, lifetime: serverLifetime, expiresAt: expiresAt };
  }

  function getSavedLicense() {
    try { return JSON.parse(localStorage.getItem(PRO_KEY) || 'null'); } catch (_) { return null; }
  }

  function isProUnlocked() {
    if (!cfg().FREEMIUM_ENABLED) return true;
    const lic = getSavedLicense();
    if (!lic || !lic.code || !verifyCodeLocal(lic.code)) return false;
    if (lic.lifetime || isLifetimeCode(lic.code)) return true;
    const expMs = getExpiryMs(lic);
    if (expMs && Date.now() > expMs) return false;
    return true;
  }

  function isUnitFree(unitId) {
    if (isProUnlocked()) return true;
    const freeList = cfg().FREE_UNITS || [1, 2];
    return freeList.indexOf(Number(unitId)) >= 0;
  }

  function fmtVnd(n) {
    return Number(n || 0).toLocaleString('vi-VN') + 'đ';
  }

  function buildVietQrUrl(memo, amount) {
    const c = cfg();
    if (!c.BANK_ID || !c.ACCOUNT_NO) return '';
    return 'https://img.vietqr.io/image/' + encodeURIComponent(c.BANK_ID) + '-' + encodeURIComponent(c.ACCOUNT_NO) +
      '-compact2.png?amount=' + encodeURIComponent(amount || c.PRICE_VND || 300000) +
      '&addInfo=' + encodeURIComponent(memo) +
      '&accountName=' + encodeURIComponent(c.ACCOUNT_NAME || '');
  }

  function closeModal() {
    const m = document.getElementById('efaProModal');
    if (m) m.remove();
  }

  function openUpgradeModal(lockedUnitId, onUnlocked) {
    closeModal();
    const c = cfg();
    const unlocked = isProUnlocked();
    const savedLic = getSavedLicense();
    const expiryLabel = formatExpiryVi(savedLic);
    const bankDisplay = c.BANK_ID === 'VCB' ? 'Vietcombank (VCB)' : c.BANK_ID;
    const randDigits = Math.floor(1000 + Math.random() * 8999);
    let selectedPlan = 'lifetime'; // Default best-value tier

    function planMeta(p) {
      if (p === '1y') {
        return {
          price: c.PRICE_VND || 300000,
          orig: c.ORIGINAL_PRICE_VND || 699000,
          label: c.PLAN_LABEL || '1 năm',
          memo: (c.TRANSFER_PREFIX || 'EFA') + '1Y ' + randDigits,
          sub: '365 ngày · ~820đ/ngày'
        };
      }
      return {
        price: c.LIFETIME_PRICE_VND || 499000,
        orig: c.LIFETIME_ORIGINAL_PRICE_VND || 1299000,
        label: c.LIFETIME_LABEL || 'Trọn đời',
        memo: 'EFALT ' + randDigits,
        sub: 'Mua 1 lần · Học cả đời ♾️'
      };
    }

    const pm0 = planMeta(selectedPlan);
    const wrap = document.createElement('div');
    wrap.id = 'efaProModal';
    wrap.className = 'pro-modal-backdrop';
    wrap.innerHTML = unlocked ? `
      <div class="pro-modal">
        <button type="button" class="pro-close" id="proCloseBtn" aria-label="${tr('Đóng', 'Close')}">✕</button>
        <div class="pro-badge-top">${tr('👑 TÀI KHOẢN PRO ĐÃ KÍCH HOẠT', '👑 PRO ACCOUNT ACTIVE')}</div>
        <h2>${tr('Bạn đã mở khóa trọn bộ 150 Units (A1–C2)!', 'All 150 Units (A1–C2) Unlocked!')}</h2>
        <p style="color:var(--muted);margin:0 0 14px;">${tr('Toàn bộ 150 bài học, 10.222 từ vựng, Bảng chữ cái A–Z, 44 âm IPA, 12 thì, 120 động từ bất quy tắc, 20 truyện ngắn song ngữ, 60 bài nghe, 307 hình nét gốc, câu đố ẩn đáp án và Chứng nhận PNG đều đang mở sẵn cho bạn.', 'All 150 units, 10,222 words, A–Z Phonics, 44 IPA sounds, 12 tenses, 120 irregular verbs, 20 short stories, 60 listening tracks, 307 HD visuals, riddles & PNG certificates are unlocked.')}</p>
        ${c.PDF_BUNDLE_URL ? `<a href="${esc(c.PDF_BUNDLE_URL)}" target="_blank" rel="noopener" class="btn btn-green" style="width:100%;justify-content:center;margin-bottom:10px;">${bi('📥 Tải 12 Sách PDF', 'Download 12 PDFs')}</a>` : ''}
        <div class="feedback-box ok" style="margin-bottom:10px;">${tr('Mã kích hoạt đang dùng:', 'Active license code:')} <strong>${esc((savedLic || {}).code || 'PRO')}</strong>${expiryLabel ? `<br>${tr('Thời hạn:', 'Expires:')} <strong>${esc(expiryLabel)}</strong>` : ''}</div>
        <button type="button" class="btn btn-primary" id="proOkDoneBtn" style="width:100%;justify-content:center;">${bi('Tiếp tục học', 'Continue')}</button>
      </div>
    ` : `
      <div class="pro-modal">
        <button type="button" class="pro-close" id="proCloseBtn" aria-label="${tr('Đóng', 'Close')}">✕</button>
        <div class="pro-badge-top">${tr('👑 MỞ KHÓA FULL · TIẾT KIỆM TỚI', '👑 FULL ACCESS · SAVE UP TO')} ${Math.round((1 - (pm0.price / pm0.orig)) * 100)}%</div>
        <h2>${lockedUnitId ? tr(`Unit ${lockedUnitId} nằm trong gói PRO`, `Unit ${lockedUnitId} is part of PRO`) : tr('Chọn gói English for Adults PRO', 'Choose English for Adults PRO')}</h2>
        <ul class="pro-perks">
          <li>${tr('✅ Mở trọn bộ <strong>150 Units (A1 → C2)</strong> · <strong>10.222 từ vựng</strong> US/UK', '✅ Full <strong>150 Units (A1 → C2)</strong> · <strong>10,222 words</strong> with US/UK audio')}</li>
          <li>${tr('✅ <strong>20 Truyện ngắn song ngữ</strong> + <strong>60 Bài nghe</strong> + <strong>Tủ công sở 3s (174 câu)</strong>', '✅ <strong>20 Short Stories</strong> + <strong>60 Listening Tracks</strong> + <strong>3s Phrasebook (174 lines)</strong>')}</li>
          <li>${tr('✅ <strong>12 Sách PDF chất lượng in (1.618 trang)</strong> + Chứng nhận PNG có tên bạn', '✅ <strong>12 Print-ready PDFs (1,618 pages)</strong> + Personalized PNG Certificates')}</li>
          <li>${tr('✅ Học mọi lúc trên điện thoại (PWA, Offline, Nghe rảnh tay, Dark Mode)', '✅ Study anywhere (PWA, Offline, Hands-Free Audio, Dark Mode)')}</li>
        </ul>

        <div class="pro-plan-grid">
          <button type="button" class="pro-plan-card" data-plan="1y">
            <div class="pro-plan-title">${tr('Gói 1 năm', '1-Year Plan')}</div>
            <div class="pro-plan-price">${fmtVnd(c.PRICE_VND || 300000)}</div>
            <div class="pro-plan-old">${fmtVnd(c.ORIGINAL_PRICE_VND || 699000)}</div>
            <div class="pro-plan-sub">${tr('365 ngày · ~820đ/ngày', '365 days access')}</div>
          </button>
          <button type="button" class="pro-plan-card active" data-plan="lifetime">
            <span class="pro-plan-ribbon">${tr('🔥 PHỔ BIẾN NHẤT', '🔥 BEST VALUE')}</span>
            <div class="pro-plan-title">${tr('Gói Trọn đời', 'Lifetime Plan')}</div>
            <div class="pro-plan-price">${fmtVnd(c.LIFETIME_PRICE_VND || 499000)}</div>
            <div class="pro-plan-old">${fmtVnd(c.LIFETIME_ORIGINAL_PRICE_VND || 1299000)}</div>
            <div class="pro-plan-sub">${tr('Mua 1 lần · Học cả đời ♾️', 'One-time · Forever ♾️')}</div>
          </button>
        </div>

        <div class="pro-pay-grid">
          <div class="pro-qr-box">
            <img id="proQrImg" src="${esc(buildVietQrUrl(pm0.memo, pm0.price))}" alt="VietQR chuyển khoản" class="pro-qr-img">
            <div class="pro-bank-meta">
              <div><strong>${tr('Ngân hàng:', 'Bank:')}</strong> ${esc(bankDisplay)}</div>
              <div><strong>${tr('STK:', 'Account:')}</strong> <code>${esc(c.ACCOUNT_NO)}</code> <button type="button" class="btn btn-sm" id="proCopyStk">Copy</button></div>
              <div><strong>${tr('Chủ TK:', 'Name:')}</strong> ${esc(c.ACCOUNT_NAME)}</div>
              <div><strong>${tr('Số tiền:', 'Amount:')}</strong> <strong id="proAmtText" style="color:var(--green);">${fmtVnd(pm0.price)}</strong></div>
              <div><strong>${tr('Nội dung CK:', 'Memo:')}</strong> <code id="proMemoText">${esc(pm0.memo)}</code> <button type="button" class="btn btn-sm" id="proCopyMemo">Copy</button></div>
            </div>
          </div>
          <div class="pro-activate-box">
            <p style="margin:0 0 8px;font-size:13px;color:var(--muted);">${esc(c.CONTACT_NOTE)}</p>
            ${c.CONTACT_ZALO ? `<a href="${esc(c.CONTACT_ZALO)}" target="_blank" rel="noopener" class="btn btn-sm btn-green" style="width:100%;justify-content:center;margin-bottom:12px;">💬 ${esc(c.CONTACT_LABEL || 'Nhắn Zalo nhận mã')}</a>` : ''}
            <label style="font-size:12.5px;font-weight:700;display:block;margin-bottom:4px;">${tr('Đã có mã kích hoạt? Nhập tại đây:', 'Already have a license code? Enter it here:')}</label>
            <input type="text" id="proCodeInput" class="pro-code-input" placeholder="${tr('EFA-... hoặc EFL-...', 'EFA-... or EFL-...')}" autocomplete="off">
            <button type="button" class="btn btn-primary" id="proUnlockBtn" style="width:100%;justify-content:center;margin-top:8px;">${bi('🔓 Kích hoạt mở khóa', 'Activate')}</button>
            <div id="proCodeMsg" style="margin-top:8px;"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    wrap.addEventListener('click', (e) => { if (e.target === wrap) closeModal(); });
    document.getElementById('proCloseBtn').addEventListener('click', closeModal);
    const okDone = document.getElementById('proOkDoneBtn');
    if (okDone) okDone.addEventListener('click', closeModal);

    wrap.querySelectorAll('[data-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPlan = btn.dataset.plan;
        wrap.querySelectorAll('[data-plan]').forEach((b) => b.classList.toggle('active', b === btn));
        const pm = planMeta(selectedPlan);
        const qr = document.getElementById('proQrImg');
        if (qr) qr.src = buildVietQrUrl(pm.memo, pm.price);
        const amtEl = document.getElementById('proAmtText');
        if (amtEl) amtEl.textContent = fmtVnd(pm.price);
        const memoEl = document.getElementById('proMemoText');
        if (memoEl) memoEl.textContent = pm.memo;
      });
    });

    const copyStk = document.getElementById('proCopyStk');
    if (copyStk) copyStk.addEventListener('click', () => {
      if (navigator.clipboard) navigator.clipboard.writeText(c.ACCOUNT_NO).catch(() => {});
      copyStk.textContent = 'Đã copy!';
    });
    const copyMemo = document.getElementById('proCopyMemo');
    if (copyMemo) copyMemo.addEventListener('click', () => {
      const pm = planMeta(selectedPlan);
      if (navigator.clipboard) navigator.clipboard.writeText(pm.memo).catch(() => {});
      copyMemo.textContent = 'Đã copy!';
    });

    const unlockBtn = document.getElementById('proUnlockBtn');
    if (unlockBtn) {
      unlockBtn.addEventListener('click', async () => {
        const inp = document.getElementById('proCodeInput');
        const msg = document.getElementById('proCodeMsg');
        unlockBtn.disabled = true;
        unlockBtn.textContent = 'Đang kiểm tra...';
        const res = await verifyAndActivate(inp.value);
        if (res.ok) {
          const msgPlan = res.lifetime ? 'Trọn đời (Vĩnh viễn) ♾️' : '1 năm (365 ngày)';
          msg.innerHTML = `<div class="feedback-box ok">🎉 Mở khóa PRO ${msgPlan} thành công! Toàn bộ 150 Units đã sẵn sàng.</div>`;
          setTimeout(() => {
            closeModal();
            if (typeof onUnlocked === 'function') onUnlocked();
            else location.reload();
          }, 700);
        } else {
          unlockBtn.disabled = false;
          unlockBtn.textContent = '🔓 Kích hoạt mở khóa';
          msg.innerHTML = `<div class="feedback-box err">${esc(res.error)}</div>`;
        }
      });
    }
  }

  /* ---- 2. Auto-Grading Engine ---- */
  const CONTRACTIONS = [
    ["isn't", 'is not'], ["aren't", 'are not'], ["wasn't", 'was not'], ["weren't", 'were not'],
    ["don't", 'do not'], ["doesn't", 'does not'], ["didn't", 'did not'], ["won't", 'will not'],
    ["can't", 'cannot'], ["couldn't", 'could not'], ["shouldn't", 'should not'], ["wouldn't", 'would not'],
    ["haven't", 'have not'], ["hasn't", 'has not'], ["hadn't", 'had not'], ["mustn't", 'must not'],
    ["i'm", 'i am'], ["you're", 'you are'], ["we're", 'we are'], ["they're", 'they are'],
    ["he's", 'he is'], ["she's", 'she is'], ["it's", 'it is'], ["that's", 'that is'],
    ["i've", 'i have'], ["you've", 'you have'], ["we've", 'we have'], ["they've", 'they have'],
    ["i'll", 'i will'], ["you'll", 'you will'], ["he'll", 'he will'], ["she'll", 'she will'],
    ["i'd", 'i would'], ["you'd", 'you would'], ["let's", 'let us']
  ];

  function normAns(s) {
    let t = String(s || '').toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D"]/g, '')
      .replace(/[.!?,;:]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    for (let i = 0; i < CONTRACTIONS.length; i++) {
      const [sh, lo] = CONTRACTIONS[i];
      t = t.replace(new RegExp('\\b' + sh.replace("'", "\\'") + '\\b', 'g'), lo);
    }
    return t.replace(/\s+/g, ' ').trim();
  }

  function isMatch(userVal, expectedRaw) {
    const u = normAns(userVal);
    if (!u) return false;
    // Allow alternatives separated by "/" or "or" or ";"
    const alts = String(expectedRaw || '').split(/\s*(?:\/|\bor\b|;)\s*/i).map(normAns).filter(Boolean);
    const full = normAns(expectedRaw);
    if (u === full) return true;
    for (let i = 0; i < alts.length; i++) {
      if (u === alts[i]) return true;
    }
    return false;
  }

  function getUnitScores() {
    try { return JSON.parse(localStorage.getItem(SCORE_KEY) || '{}'); } catch (_) { return {}; }
  }

  function saveUnitScore(unitId, got, total) {
    const all = getUnitScores();
    const prev = all[unitId];
    if (!prev || got >= prev.got) {
      all[unitId] = { got, total, at: new Date().toISOString() };
      try { localStorage.setItem(SCORE_KEY, JSON.stringify(all)); } catch (_) {}
    }
    return all[unitId];
  }

  function gradeSectionDom(sectionEl, itemKeys) {
    if (!sectionEl || !itemKeys || !itemKeys.length) return { got: 0, total: 0 };
    const inputs = Array.from(sectionEl.querySelectorAll('.blank-input'));
    if (!inputs.length) return { got: 0, total: 0 };

    // Clear old hints inside this section
    sectionEl.querySelectorAll('.grade-hint').forEach(el => el.remove());

    let got = 0;
    const total = Math.min(inputs.length, itemKeys.length);
    for (let i = 0; i < total; i++) {
      const inp = inputs[i];
      const expected = itemKeys[i].ans || '';
      const ok = isMatch(inp.value, expected);
      inp.classList.remove('grade-ok', 'grade-err');
      inp.classList.add(ok ? 'grade-ok' : 'grade-err');
      if (ok) {
        got++;
      } else {
        const hint = document.createElement('span');
        hint.className = 'grade-hint';
        hint.textContent = tr('Đáp án: ', 'Answer: ') + expected;
        inp.insertAdjacentElement('afterend', hint);
      }
    }
    const badge = sectionEl.querySelector('.grade-sec-pill');
    if (badge) {
      badge.textContent = got + '/' + total + tr(' đúng', ' correct');
      badge.className = 'grade-sec-pill badge ' + (got === total ? 'badge-green' : got >= total * 0.6 ? '' : 'badge-orange');
    }
    return { got, total };
  }

  /* ---- 3. 3-Second Workplace Phrasebook ---- */
  function renderCheatsheetView(panel, hooks) {
    const cats = window.ENGLISH_CHEATSHEET || [];
    if (!cats.length) {
      panel.innerHTML = '<div class="card card-orange"><h2>Chưa có dữ liệu Tủ cứu nguy</h2><p>Hãy chạy lại <code>Build-WebData.ps1</code>.</p></div>';
      return;
    }
    let activeCatId = cats[0].id;
    let query = '';

    function draw() {
      const cat = cats.find(c => c.id === activeCatId) || cats[0];
      const catIdx = cats.indexOf(cat);
      const locked = !(cat.free || catIdx < 3) && !isProUnlocked();
      const items = (cat.items || []).filter(it => {
        if (!query) return true;
        const q = query.toLowerCase();
        return (it.standard + ' ' + it.spoken + ' ' + it.vi).toLowerCase().includes(q);
      });

      panel.innerHTML = `
        <div class="card card-blue">
          <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;">
            <div>
              <h2 style="margin:0 0 4px;">${tr('⚡ Tủ cứu nguy công sở 3 giây', '⚡ 3-Second Workplace Phrasebook')}</h2>
              <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Mở nhanh trước giờ họp Zoom, phỏng vấn STAR, đàm phán hoặc viết email — bấm nghe hoặc copy dùng ngay!', 'Ready-to-use lines for Zoom meetings, STAR interviews, negotiation &amp; emails.')}</p>
            </div>
            <button type="button" class="btn btn-sm" id="csBackBtn">${bi('← Trang chủ', 'Home')}</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;">
            ${cats.map((c, idx) => `<button type="button" class="pill-btn ${c.id === activeCatId ? 'active' : ''}" data-cs-cat="${c.id}">${!(c.free || idx < 3) && !isProUnlocked() ? '🔒 ' : ''}${esc(c.label)}</button>`).join('')}
          </div>
          <input type="search" id="csSearchInp" class="vocab-search" style="margin-top:10px;width:100%;max-width:420px;" placeholder="${tr('Tìm nhanh mẫu câu (vd: budget, mute, sorry, honest)...', 'Search phrases (e.g. budget, mute, sorry, honest)...')}" value="${esc(query)}">
        </div>

        <div class="card">
          <h3 style="margin:0 0 4px;">${esc(cat.label)}</h3>
          <p class="vi-only" style="margin:0 0 12px;color:var(--muted);font-size:13.5px;">${esc(cat.desc)}</p>
          ${locked ? `
            <div class="pro-lock-inline">
              <div style="font-size:28px;">🔒</div>
              <h3 style="margin:6px 0;">${tr('Chuyên mục này dành cho gói PRO', 'This category is included in PRO')}</h3>
              <p style="color:var(--muted);margin:0 0 12px;">${tr('Mở khóa để dùng toàn bộ 6 tủ tình huống công sở + 150 Units (A1–C2) + 12 cuốn PDF.', 'Unlock all 6 workplace phrasebook tabs + 150 Units (A1–C2) + 12 PDFs.')}</p>
              <button type="button" class="btn btn-orange" id="csUnlockBtn">${bi('👑 Mở khóa PRO', 'Unlock PRO')}</button>
            </div>
          ` : `
            <div class="pattern-grid">
              ${items.map(it => `
                <div class="pattern-card">
                  <div class="pattern-tag">${esc(it.cefr)} · Unit ${it.unitId}</div>
                  <div class="pattern-row">
                    <span class="pattern-fi"><strong>${tr('Chuẩn:', 'Standard:')}</strong> ${inlineMd(it.standard)}</span>
                    <div style="display:flex;gap:4px;">
                      <button type="button" class="tts-btn" data-speak="${esc(it.standard)}">🔊</button>
                      <button type="button" class="btn btn-sm" data-copy="${esc(String(it.standard).replace(/\*\*|\*/g,''))}">Copy</button>
                    </div>
                  </div>
                  <div class="pattern-row">
                    <span class="pattern-puhe"><strong>${tr('Tự nhiên:', 'Natural:')}</strong> ${inlineMd(it.spoken)}</span>
                    <div style="display:flex;gap:4px;">
                      <button type="button" class="tts-btn" data-speak="${esc(it.spoken)}">🔊</button>
                      <button type="button" class="btn btn-sm" data-copy="${esc(String(it.spoken).replace(/\*\*|\*/g,''))}">Copy</button>
                    </div>
                  </div>
                  <div class="pattern-en">🇻🇳 ${inlineMd(it.vi)}</div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;

      document.getElementById('csBackBtn').addEventListener('click', hooks.onBack);
      panel.querySelectorAll('[data-cs-cat]').forEach(b => b.addEventListener('click', () => { activeCatId = b.dataset.csCat; draw(); }));
      const si = document.getElementById('csSearchInp');
      si.addEventListener('input', () => {
        query = si.value;
        draw();
        const nf = document.getElementById('csSearchInp');
        if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
      });
      const ub = document.getElementById('csUnlockBtn');
      if (ub) ub.addEventListener('click', () => openUpgradeModal(null, () => { hooks.onProChange(); draw(); }));
      panel.querySelectorAll('[data-speak]').forEach(b => b.addEventListener('click', () => hooks.onSpeak(b.dataset.speak, b)));
      panel.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).catch(() => {});
        const orig = b.textContent;
        b.textContent = '✓';
        setTimeout(() => { b.textContent = orig; }, 900);
      }));
    }
    draw();
  }

  /* ---- 4. PNG Certificate & Placement Result Card ---- */
  function downloadCanvasPng(canvas, filename) {
    const a = document.createElement('a');
    a.download = filename;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  function downloadPlacementCardPng(learnerName, score, total, levelLabel, stageStats) {
    const name = (learnerName || 'Học viên English for Adults').trim();
    const cv = document.createElement('canvas');
    cv.width = 1200; cv.height = 630;
    const ctx = cv.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1200, 630);
    grad.addColorStop(0, '#1E3A8A');
    grad.addColorStop(1, '#2563EB');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 630);

    ctx.fillStyle = '#FFFFFF';
    ctx.roundRect ? (ctx.beginPath(), ctx.roundRect(42, 42, 1116, 546, 22), ctx.fill()) : ctx.fillRect(42, 42, 1116, 546);

    ctx.fillStyle = '#EA580C';
    ctx.fillRect(42, 42, 1116, 12);

    ctx.fillStyle = '#64748B';
    ctx.font = '700 20px Segoe UI, sans-serif';
    ctx.fillText('ENGLISH FOR ADULTS · PLACEMENT TEST (A1 → C2)', 86, 108);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 44px Segoe UI, sans-serif';
    ctx.fillText(name, 86, 174);

    ctx.fillStyle = '#1E40AF';
    ctx.font = '700 30px Segoe UI, sans-serif';
    ctx.fillText(`Trình độ gợi ý: ${levelLabel}`, 86, 228);

    ctx.fillStyle = '#16A34A';
    ctx.font = '800 58px Segoe UI, sans-serif';
    ctx.fillText(`${score}/${total}`, 890, 190);
    ctx.fillStyle = '#64748B';
    ctx.font = '600 20px Segoe UI, sans-serif';
    ctx.fillText(`${Math.round((score / total) * 100)}% chính xác`, 890, 224);

    // 6-stage bars
    const labels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const colors = ['#2563EB', '#0284C7', '#16A34A', '#EA580C', '#1E40AF', '#7C3AED'];
    let y = 278;
    for (let s = 1; s <= 6; s++) {
      const [c, t] = (stageStats && stageStats[s]) || [0, 1];
      const p = t ? c / t : 0;
      ctx.fillStyle = '#334155';
      ctx.font = '700 18px Segoe UI, sans-serif';
      ctx.fillText(labels[s - 1], 86, y + 18);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(140, y, 860, 22);
      ctx.fillStyle = colors[s - 1];
      ctx.fillRect(140, y, Math.max(8, 860 * p), 22);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 17px Segoe UI, sans-serif';
      ctx.fillText(`${c}/${t}`, 1020, y + 18);
      y += 40;
    }

    ctx.fillStyle = '#64748B';
    ctx.font = '500 16px Segoe UI, sans-serif';
    ctx.fillText(`Ngày cấp: ${new Date().toLocaleDateString('vi-VN')}  ·  ${cfg().SITE_URL || ''}`, 86, 556);

    downloadCanvasPng(cv, `EFA_Placement_${levelLabel.replace(/\s+/g, '_')}.png`);
  }

  function downloadDiplomaPng(learnerName, titleText, subtitleText) {
    const name = (learnerName || 'Học viên English for Adults').trim();
    const cv = document.createElement('canvas');
    cv.width = 1400; cv.height = 990;
    const ctx = cv.getContext('2d');

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, 1400, 990);
    ctx.strokeStyle = '#1E40AF';
    ctx.lineWidth = 22;
    ctx.strokeRect(30, 30, 1340, 930);
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 58, 1284, 874);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#EA580C';
    ctx.font = '700 24px Segoe UI, sans-serif';
    ctx.fillText('ENGLISH FOR ADULTS · CERTIFICATE OF COMPLETION', 700, 165);

    ctx.fillStyle = '#1E40AF';
    ctx.font = '800 58px Segoe UI, sans-serif';
    ctx.fillText('CHỨNG NHẬN HOÀN THÀNH', 700, 250);

    ctx.fillStyle = '#475569';
    ctx.font = '500 26px Segoe UI, sans-serif';
    ctx.fillText('Chứng nhận học viên', 700, 345);

    ctx.fillStyle = '#0F172A';
    ctx.font = '800 66px Segoe UI, sans-serif';
    ctx.fillText(name, 700, 445);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(320, 475); ctx.lineTo(1080, 475); ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '600 32px Segoe UI, sans-serif';
    ctx.fillText(titleText, 700, 555);

    ctx.fillStyle = '#64748B';
    ctx.font = '500 23px Segoe UI, sans-serif';
    ctx.fillText(subtitleText, 700, 610);

    ctx.fillStyle = '#16A34A';
    ctx.font = '700 26px Segoe UI, sans-serif';
    ctx.fillText('✓ 150 Units Standard · 10,222 Contextualized Words · A1 → C2', 700, 725);

    ctx.fillStyle = '#64748B';
    ctx.font = '500 20px Segoe UI, sans-serif';
    ctx.fillText(`Ngày cấp: ${new Date().toLocaleDateString('vi-VN')}  ·  ${cfg().SITE_URL || ''}`, 700, 860);

    downloadCanvasPng(cv, 'EFA_Certificate.png');
  }

  function renderCertificateView(panel, hooks) {
    const catalog = window.ENGLISH_CATALOG;
    const completed = hooks.getCompletedUnits();
    const masteredWords = hooks.getMasteredWords();
    const savedName = localStorage.getItem('efa_learner_name') || '';

    panel.innerHTML = `
      <div class="card card-blue">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <h2 style="margin:0 0 4px;">${tr('🏆 Chứng nhận hoàn thành &amp; Bảng thành tích', '🏆 Certificates &amp; Progress')}</h2>
            <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Nhập tên của bạn để tải ảnh chứng nhận PNG đẹp mắt chia sẻ lên Facebook / Threads / LinkedIn.', 'Enter your name to download shareable PNG completion certificates.')}</p>
          </div>
          <button type="button" class="btn btn-sm" id="certBackBtn">${bi('← Trang chủ', 'Home')}</button>
        </div>
        <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <input type="text" id="certNameInp" class="vocab-search" style="max-width:340px;" placeholder="${tr('Nhập họ tên của bạn...', 'Enter your full name...')}" value="${esc(savedName)}">
          <span class="badge badge-green">${tr('Đã thuộc', 'Mastered')} ${masteredWords.toLocaleString()} ${tr('từ', 'words')}</span>
        </div>
      </div>

      <div class="stages-grid">
        ${catalog.stages.map(s => {
          const stUnits = catalog.units.filter(u => u.stage === s.num);
          const done = stUnits.filter(u => completed[u.id]).length;
          const pct = Math.round((done / s.unitCount) * 100);
          return `
            <div class="stage-card s${s.num}">
              <div class="stage-badge-row">
                <span class="badge">${esc(s.cefr)}</span>
                <span style="font-size:12px;color:var(--muted);font-weight:600;">${done}/${s.unitCount} ${tr('bài', 'units')} (${pct}%)</span>
              </div>
              <h3>${esc(s.title)}</h3>
              <div class="progress-bar" style="margin:8px 0 12px;"><div class="progress-fill" style="width:${pct}%"></div></div>
              <button type="button" class="btn btn-sm ${pct >= 80 ? 'btn-green' : 'btn-primary'}" data-dl-stage="${s.num}">${bi('📸 Tải chứng nhận', 'Download')} ${esc(s.cefr)} (PNG)</button>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card card-orange" style="text-align:center;">
        <h3 style="margin:0 0 6px;">${tr('🌟 Chứng nhận Toàn khóa English for Adults (A1 → C2)', '🌟 Full Course Certificate (A1 → C2)')}</h3>
        <p style="margin:0 0 12px;color:var(--muted);font-size:13.5px;">${tr('Ghi nhận hành trình chinh phục trọn bộ 150 Units &amp; 10.222 từ vựng.', 'Celebrating completion of all 150 Units &amp; 10,222 words.')}</p>
        <button type="button" class="btn btn-orange" id="dlFullCertBtn">${bi('🏆 Tải chứng nhận Toàn khóa (PNG)', 'Full Certificate PNG')}</button>
      </div>
    `;

    document.getElementById('certBackBtn').addEventListener('click', hooks.onBack);
    const nameInp = document.getElementById('certNameInp');
    nameInp.addEventListener('input', () => { try { localStorage.setItem('efa_learner_name', nameInp.value); } catch (_) {} });

    panel.querySelectorAll('[data-dl-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sNum = Number(btn.dataset.dlStage);
        const st = catalog.stages.find(x => x.num === sNum);
        const nm = nameInp.value.trim() || 'Học viên English for Adults';
        if (!isProUnlocked() && sNum > 1) { openUpgradeModal(null, () => hooks.onProChange()); return; }
        downloadDiplomaPng(nm, `Đã hoàn thành ${st.title} (${st.cefr})`, `Units ${st.firstUnit}–${st.lastUnit} · Chương trình tiếng Anh thực tế cho người lớn`);
      });
    });
    document.getElementById('dlFullCertBtn').addEventListener('click', () => {
      if (!isProUnlocked()) { openUpgradeModal(null, () => hooks.onProChange()); return; }
      const nm = nameInp.value.trim() || 'Học viên English for Adults';
      downloadDiplomaPng(nm, 'Đã hoàn thành trọn bộ English for Adults (A1 → C2)', `Đã học ${Object.keys(completed).filter(k => completed[k]).length}/150 bài · ${masteredWords.toLocaleString()} từ vựng đã thuộc`);
    });
  }

  window.EFA_PRO = {
    isProUnlocked,
    isUnitFree,
    verifyCodeLocal,
    openUpgradeModal,
    closeModal,
    gradeSectionDom,
    getUnitScores,
    saveUnitScore,
    renderCheatsheetView,
    renderCertificateView,
    downloadPlacementCardPng
  };
})();
