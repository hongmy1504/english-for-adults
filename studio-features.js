/* =====================================================================
   EFA STUDIO FEATURES — Pocket Mobile App, SRS & Knowledge Studio
   1. Leitner SRS Engine (1, 3, 7, 14, 30 days)
   2. Quick 3-Minute 1-Hand Swipe Flashcards (touch + click)
   3. Hands-Free Bus & Bed Audio Player (auto-advance playlist)
   4. Interactive 44-Phoneme IPA Chart
   5. 12 English Tenses & 120 Irregular Verbs (+ quick V2/V3 quiz)
   6. Bilingual Short Stories Bedtime Reader
   ===================================================================== */
(function () {
  'use strict';

  const SRS_KEY = 'efa_srs_v1';
  const BOX_DAYS = [0, 1, 3, 7, 14, 30];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanTxt(str) {
    return String(str || '').replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '').trim();
  }

  function refData() {
    return window.ENGLISH_STUDIO_DATA || { ipa: [], tenses: [], irregulars: [], stories: [] };
  }

  function fundamentalsData() {
    return window.ENGLISH_FUNDAMENTALS_REF || { sheets: [] };
  }

  function visualPackData() {
    return window.ENGLISH_VISUAL_PACK || { quotes: [], memes: [], signs: [] };
  }

  function openImgLightbox(src, caption) {
    const old = document.getElementById('vpLightbox');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'vpLightbox';
    wrap.className = 'vp-lightbox';
    wrap.innerHTML = `
      <div class="vp-lightbox-inner" role="dialog" aria-modal="true">
        <button type="button" class="vp-lb-close" id="vpLbClose" aria-label="Đóng">✕</button>
        <img src="${esc(src)}" alt="${esc(caption || 'Coursebook image')}">
        ${caption ? `<div class="vp-lb-cap">${esc(caption)}</div>` : ''}
      </div>
    `;
    document.body.appendChild(wrap);
    const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (ev) => { if (ev.key === 'Escape') close(); };
    wrap.addEventListener('click', (ev) => { if (ev.target === wrap) close(); });
    wrap.querySelector('#vpLbClose').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
  }

  function renderVisualPackHtml(catKey, opts) {
    opts = opts || {};
    const pack = visualPackData();
    const allItems = pack[catKey] || [];
    const q = String(opts.query || '').trim().toLowerCase();
    const layout = opts.layout === 'list' ? 'list' : 'grid';
    const filtered = q
      ? allItems.filter((it) => `${it.title || ''} ${it.en || ''} ${it.vi || ''} ${it.note || ''}`.toLowerCase().includes(q))
      : allItems;
    const limit = opts.limit || (layout === 'list' ? 15 : 18);
    const shown = opts.showAll ? filtered : filtered.slice(0, limit);
    const remaining = Math.max(0, filtered.length - shown.length);

    if (!filtered.length) {
      return `<div class="card" style="text-align:center;padding:24px;color:var(--muted);">${tr('Không tìm thấy hình nào khớp từ khóa.', 'No matching cards found.')}</div>`;
    }

    return `
      <div class="vp-card-grid ${layout === 'list' ? 'list-mode' : ''}">
        ${shown.map((it) => {
          const cap = `#${it.num} · ${it.en || it.title || ''} — ${it.vi || ''}`;
          return `
          <article class="vp-item-card">
            <div class="vp-card-head">
              <span class="badge">#${it.num}</span>
              ${it.en ? `<button type="button" class="vp-note-speak" data-speak="${esc(it.en)}" title="Nghe tiếng Anh">🔊</button>` : ''}
            </div>
            <button type="button" class="vp-img-btn" data-zoom="${esc(it.img)}" data-zoom-cap="${esc(cap)}">
              <img src="${esc(it.img)}" alt="${esc(it.title || it.en || `${catKey} ${it.num}`)}" loading="lazy">
            </button>
            <div class="vp-card-body">
              <div class="vp-card-vi">${esc(it.vi || '')}</div>
              ${it.en ? `<div class="vp-card-en">${esc(it.en)}</div>` : ''}
              ${it.note ? `<div class="vp-card-note">💡 ${esc(it.note)}</div>` : ''}
            </div>
          </article>`;
        }).join('')}
      </div>
      ${remaining > 0 ? `
        <div class="vp-more-row">
          <button type="button" class="btn btn-primary" data-vp-more="1">${tr(`Xem thêm (${remaining} hình nữa)`, `Load more (${remaining} left)`)}</button>
          <button type="button" class="btn" data-vp-all="1">${tr(`Hiện tất cả (${filtered.length} hình)`, `Show all (${filtered.length})`)}</button>
        </div>` : ''}
    `;
  }

  function renderVisualPackView(panel, hooks, initialCat) {
    stopAutoPlayer();
    hooks.stopAudio();
    document.body.classList.add('home-mode');
    const pack = visualPackData();
    const countImgs = (k) => (pack[k] || []).length;
    let activeCat = (initialCat && pack[initialCat]) ? initialCat : 'signs';
    let query = '';
    let layout = 'grid';
    let limit = 18;
    let showAll = false;

    const meta = {
      signs:  { ico: '🚧', vi: `${countImgs('signs')} Biển báo`, en: `${countImgs('signs')} Signs`, descVi: '100 biển báo & biển hiệu công cộng nét căng — mỗi hình kèm nghĩa tiếng Việt ngay bên dưới!', descEn: '100 real-world public signs — tap any sign to zoom at full sharpness.' },
      memes:  { ico: '🎭', vi: `${countImgs('memes')} Memes`,    en: `${countImgs('memes')} Memes`, descVi: '99 meme hài hước — mỗi hình kèm dịch nghĩa tiếng Việt trọn câu bên dưới!', descEn: '99 humorous memes with full translations underneath each card.' },
      quotes: { ico: '💬', vi: `${countImgs('quotes')} Quotes`,  en: `${countImgs('quotes')} Quotes`, descVi: '108 câu trích dẫn truyền cảm hứng — mỗi hình kèm bản dịch tiếng Việt ngay dưới!', descEn: '108 inspiring quote cards with full translations underneath each card.' }
    };

    function draw() {
      const m = meta[activeCat] || meta.signs;
      panel.innerHTML = `
        <div class="studio-wrap">
          <div class="card card-blue">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div style="min-width:0;flex:1;">
                <h2 style="margin:0 0 4px;">${esc(m.ico)} ${tr('Thư viện Quotes · Memes · Biển báo (307 hình)', 'Visual Library: Quotes · Memes · Signs (307)')}</h2>
                <p style="margin:0;color:var(--muted);font-size:13.5px;">${esc(tr(m.descVi, m.descEn))}</p>
              </div>
              <button type="button" class="btn btn-sm" id="vpBackBtn">${bi('← Trang chủ', 'Home')}</button>
            </div>
            <div class="vp-tabs">
              ${['signs', 'memes', 'quotes'].map((k) => `
                <button type="button" class="vp-tab ${k === activeCat ? 'active' : ''}" data-vpcat="${k}">${meta[k].ico} ${esc(tr(meta[k].vi, meta[k].en))}</button>
              `).join('')}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;">
              <input type="search" id="vpSearchInp" class="vocab-search" style="flex:1;min-width:200px;" placeholder="${tr('Tìm trong nghĩa hoặc câu gốc (vd: smile, parking, grass, love)...', 'Search meaning or English text...')}" value="${esc(query)}">
              <div class="vp-view-toggle" style="margin-top:0;">
                <button type="button" class="btn btn-sm ${layout === 'grid' ? 'active' : ''}" data-vplayout="grid">⊞ ${tr('Ô cờ', 'Grid')}</button>
                <button type="button" class="btn btn-sm ${layout === 'list' ? 'active' : ''}" data-vplayout="list">☰ ${tr('Danh sách', 'List')}</button>
              </div>
            </div>
          </div>
          <div id="vpGalleryBody">${renderVisualPackHtml(activeCat, { query, layout, limit, showAll })}</div>
        </div>
      `;

      document.getElementById('vpBackBtn').addEventListener('click', hooks.onBack);
      panel.querySelectorAll('[data-vpcat]').forEach((b) => b.addEventListener('click', () => {
        activeCat = b.dataset.vpcat; query = ''; limit = layout === 'list' ? 15 : 18; showAll = false; draw();
      }));
      panel.querySelectorAll('[data-vplayout]').forEach((b) => b.addEventListener('click', () => {
        layout = b.dataset.vplayout; draw();
      }));
      const si = document.getElementById('vpSearchInp');
      if (si) si.addEventListener('input', () => {
        query = si.value; limit = layout === 'list' ? 15 : 18; showAll = false; draw();
        const nf = document.getElementById('vpSearchInp');
        if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
      });
      panel.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => openImgLightbox(b.dataset.zoom, b.dataset.zoomCap)));
      panel.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => hooks.speak(b.dataset.speak, b)));
      const mb = panel.querySelector('[data-vp-more]');
      if (mb) mb.addEventListener('click', () => { limit += 18; draw(); });
      const ab = panel.querySelector('[data-vp-all]');
      if (ab) ab.addEventListener('click', () => { showAll = true; draw(); });
    }

    draw();
  }

  function isEn() {
    return !!(window.EFA_LANG && window.EFA_LANG.isEn());
  }

  function tr(vi, en) {
    return isEn() ? en : vi;
  }

  function bi(vi, en) {
    return (window.EFA_LANG && window.EFA_LANG.bi) ? window.EFA_LANG.bi(vi, en) : (isEn() ? en : `${vi} / ${en}`);
  }

  function translateUrl(text) {
    if (window.EFA_LANG && window.EFA_LANG.translateUrl) return window.EFA_LANG.translateUrl(text);
    return 'https://translate.google.com/?sl=en&tl=auto&text=' + encodeURIComponent(text || '') + '&op=translate';
  }

  /* ---- Stoppable Auto-Player Timer ---- */
  let playerRunning = false;
  let playerTimer = null;
  let playerToken = 0;

  function stopAutoPlayer() {
    playerRunning = false;
    playerToken++;
    if (playerTimer) { clearTimeout(playerTimer); playerTimer = null; }
  }

  /* ---- 1. Leitner SRS Engine ---- */
  function loadSrs() {
    try { return JSON.parse(localStorage.getItem(SRS_KEY) || '{}'); } catch (_) { return {}; }
  }

  function saveSrs(map) {
    try { localStorage.setItem(SRS_KEY, JSON.stringify(map)); } catch (_) {}
  }

  function recordSrsReview(item, known) {
    if (!item || !item.key) return;
    const map = loadSrs();
    const now = Date.now();
    const prev = map[item.key] || { box: 0 };
    const nextBox = known ? Math.min(5, (prev.box || 0) + 1) : 1;
    const waitMs = known ? BOX_DAYS[nextBox] * 86400000 : 0;
    map[item.key] = {
      key: item.key,
      word: item.word || prev.word || '',
      meaning: item.meaning || prev.meaning || '',
      example: item.example || prev.example || '',
      sentenceEn: item.sentenceEn || prev.sentenceEn || '',
      stems: item.stems || prev.stems || '',
      unitId: item.unitId || prev.unitId || 1,
      box: nextBox,
      nextDue: now + waitMs,
      updatedAt: now
    };
    saveSrs(map);
    return map[item.key];
  }

  function getDueItems() {
    const map = loadSrs();
    const now = Date.now();
    return Object.keys(map)
      .map((k) => map[k])
      .filter((x) => x && x.word && (x.nextDue || 0) <= now)
      .sort((a, b) => (a.nextDue || 0) - (b.nextDue || 0));
  }

  function getSrsStats() {
    const map = loadSrs();
    const keys = Object.keys(map);
    const now = Date.now();
    let dueCount = 0;
    let masteredBox = 0;
    keys.forEach((k) => {
      const r = map[k];
      if (!r) return;
      if ((r.nextDue || 0) <= now) dueCount++;
      if ((r.box || 0) >= 4) masteredBox++;
    });
    return { totalTracked: keys.length, dueCount, masteredBox };
  }

  /* ---- Helper: load candidate deck items for Quick Swipe / Audio ---- */
  async function getWordsForUnit(unitId, hooks) {
    try {
      const units = await hooks.loadStageByUnit(unitId);
      const u = units.find((x) => x.id === Number(unitId));
      if (!u) return [];
      const core = (u.coreVocab || []).map((v) => ({
        key: `${u.id}:${v.n}`,
        word: cleanTxt(v.word),
        meaning: cleanTxt(v.meaning),
        example: cleanTxt(v.example),
        sentenceEn: cleanTxt(v.sentenceEn),
        stems: cleanTxt(v.stems),
        unitId: u.id
      }));
      const glos = (u.glossary || []).map((g) => ({
        key: `${u.id}:${g.n}`,
        word: cleanTxt(g.word),
        meaning: cleanTxt(g.meaning),
        example: '',
        sentenceEn: '',
        stems: cleanTxt(g.stems),
        unitId: u.id
      }));
      return core.concat(glos);
    } catch (_) {
      return [];
    }
  }

  /* ---- 2. Quick 3-Minute 1-Hand Swipe Flashcards ---- */
  async function renderQuickSwipeView(panel, hooks) {
    stopAutoPlayer();
    hooks.stopAudio();
    document.body.classList.add('home-mode');
    panel.innerHTML = `<div class="card" style="text-align:center;padding:36px;">${tr('Đang chuẩn bị 10 thẻ học nhanh&hellip;', 'Preparing 10 quick study cards&hellip;')}</div>`;

    let deck = getDueItems().slice(0, 10);
    if (deck.length < 10) {
      const srcUnit = hooks.getLastUnitId() || 1;
      const pool = await getWordsForUnit(srcUnit, hooks);
      const usedKeys = new Set(deck.map((d) => d.key));
      const extras = pool.filter((w) => !usedKeys.has(w.key));
      for (let i = extras.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = extras[i]; extras[i] = extras[j]; extras[j] = tmp;
      }
      deck = deck.concat(extras.slice(0, 10 - deck.length));
    }

    let idx = 0;
    let flipped = false;
    let knownCount = 0;
    let reviewCount = 0;

    function draw() {
      const stats = getSrsStats();
      if (!deck.length) {
        panel.innerHTML = `
          <div class="card" style="text-align:center;padding:36px;">
            <div style="font-size:44px;">🌤️</div>
            <h2>${tr('Chưa có thẻ từ nào', 'No flashcards yet')}</h2>
            <p style="color:var(--muted);">${tr('Mở thử Unit 1 để bắt đầu nhé!', 'Open Unit 1 to get started!')}</p>
            <button type="button" class="btn btn-primary" id="swBackBtn">${bi('← Trang chủ', 'Home')}</button>
          </div>`;
        document.getElementById('swBackBtn').addEventListener('click', hooks.onBack);
        return;
      }
      if (idx >= deck.length) {
        hooks.recordStudyActivity();
        hooks.playTone('done');
        panel.innerHTML = `
          <div class="studio-wrap">
            <div class="step-deck-card tone-green" style="text-align:center;padding:36px 22px;">
              <div style="font-size:52px;margin-bottom:8px;">🎉</div>
              <h2>${tr('Xong phiên 3 phút rồi! Quá đỉnh!', '3-Minute Session Complete! Awesome!')}</h2>
              <p style="color:var(--muted);margin:0 0 18px;">
                ${tr('Đã thuộc:', 'Mastered:')} <strong style="color:var(--green);">${knownCount} ${tr('từ', 'words')}</strong> ·
                ${tr('Cần ôn lại:', 'Review again:')} <strong style="color:var(--orange);">${reviewCount} ${tr('từ', 'words')}</strong> ·
                ${tr('Đang theo dõi SRS:', 'SRS tracked:')} <strong>${stats.totalTracked} ${tr('từ', 'words')}</strong>
              </p>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary" id="swAgainBtn">${bi('🔄 Quẹt thêm 10 thẻ', '10 More')}</button>
                <button type="button" class="btn" id="swBackBtn">${bi('← Trang chủ', 'Home')}</button>
              </div>
            </div>
          </div>`;
        document.getElementById('swAgainBtn').addEventListener('click', () => renderQuickSwipeView(panel, hooks));
        document.getElementById('swBackBtn').addEventListener('click', hooks.onBack);
        return;
      }

      const item = deck[idx];
      const pct = Math.round((idx / deck.length) * 100);
      const enMode = isEn();
      panel.innerHTML = `
        <div class="studio-wrap">
          <div class="step-deck-head">
            <div class="step-deck-label">
              <span class="step-deck-badge">${tr('Thẻ', 'Card')} ${idx + 1} / ${deck.length}</span>
              <span>🧠 ${tr('Cần ôn SRS:', 'SRS Due:')} <strong>${stats.dueCount}</strong></span>
            </div>
            <button type="button" class="btn btn-sm" id="swBackBtn">${bi('← Trang chủ', 'Home')}</button>
          </div>
          <div class="progress-bar" style="margin-bottom:16px;"><div class="progress-fill" style="width:${pct}%"></div></div>

          <div class="swipe-card ${flipped ? 'flipped' : ''}" id="swCard" role="button" tabindex="0">
            <div class="swipe-card-top">
              <span class="badge">Unit ${item.unitId}</span>
              <button type="button" class="sky-play-btn" id="swSpeakBtn" style="padding:6px 14px;font-size:13px;">${bi('🔊 Nghe', 'Listen')}</button>
            </div>
            <div class="swipe-word">${esc(item.word)}</div>
            ${item.stems ? `<div class="swipe-ipa">${esc(item.stems)}</div>` : ''}
            ${flipped ? `
              <div class="swipe-back">
                <div class="swipe-vi">${esc(item.meaning)}</div>
                ${enMode ? `<div class="en-def-box" id="swEnDefBox" style="margin:0 auto 10px;">Looking up definition…</div>` : ''}
                ${item.example ? `<div class="swipe-ex">${esc(item.example)}</div>` : ''}
                ${item.sentenceEn ? `<div class="swipe-ex-vi">🇻🇳 ${esc(item.sentenceEn)}</div>` : ''}
                ${enMode ? `<div style="margin-top:10px;display:flex;justify-content:center;"><a class="en-tool-btn" id="swTransLink" href="${esc(translateUrl(item.word + (item.example ? ' — ' + item.example : '')))}" target="_blank" rel="noopener">🌐 Translate</a></div>` : ''}
              </div>
            ` : `<div class="swipe-tap-hint">${tr('Chạm vào thẻ để xem nghĩa tiếng Việt · Hoặc quẹt trái/phải 👆', 'Tap card for English definition & example · Or swipe left/right 👆')}</div>`}
          </div>

          <div class="swipe-actions">
            <button type="button" class="btn swipe-btn-no" id="swNoBtn">${bi('👈 Ôn lại', 'Again')}</button>
            <button type="button" class="btn" id="swFlipBtn">${flipped ? bi('Ẩn nghĩa', 'Hide') : bi('👀 Xem nghĩa', 'Reveal')}</button>
            <button type="button" class="btn btn-green swipe-btn-yes" id="swYesBtn">${bi('Đã thuộc 👉', 'Got It 👉')}</button>
          </div>
        </div>
      `;

      document.getElementById('swBackBtn').addEventListener('click', hooks.onBack);
      const cardEl = document.getElementById('swCard');
      const spBtn = document.getElementById('swSpeakBtn');
      spBtn.addEventListener('click', (e) => { e.stopPropagation(); hooks.speak(item.word, spBtn); });
      const swTr = document.getElementById('swTransLink');
      if (swTr) swTr.addEventListener('click', (e) => e.stopPropagation());
      if (enMode && flipped && window.EFA_LANG && window.EFA_LANG.loadDefIntoBox) {
        const defBox = document.getElementById('swEnDefBox');
        if (defBox) window.EFA_LANG.loadDefIntoBox(item.word, defBox);
      }

      function answer(known) {
        recordSrsReview(item, known);
        if (known) { knownCount++; hooks.markMastered(item.key, true); hooks.playTone('ok'); }
        else { reviewCount++; hooks.playTone('err'); }
        idx++;
        flipped = false;
        draw();
      }

      document.getElementById('swNoBtn').addEventListener('click', () => answer(false));
      document.getElementById('swYesBtn').addEventListener('click', () => answer(true));
      document.getElementById('swFlipBtn').addEventListener('click', () => { flipped = !flipped; draw(); });
      cardEl.addEventListener('click', () => { flipped = !flipped; draw(); });

      // Touch swipe support for phone in bed / on bus
      let startX = 0;
      let deltaX = 0;
      cardEl.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches[0]) return;
        startX = e.touches[0].clientX;
        deltaX = 0;
      }, { passive: true });
      cardEl.addEventListener('touchmove', (e) => {
        if (!e.touches || !e.touches[0]) return;
        deltaX = e.touches[0].clientX - startX;
        cardEl.style.transform = `translateX(${Math.max(-90, Math.min(90, deltaX))}px) rotate(${deltaX * 0.04}deg)`;
      }, { passive: true });
      cardEl.addEventListener('touchend', () => {
        cardEl.style.transform = '';
        if (deltaX > 65) answer(true);
        else if (deltaX < -65) answer(false);
        deltaX = 0;
      });
    }

    draw();
  }

  /* ---- 3. Hands-Free Bus & Bed Audio Player ---- */
  function renderAudioPlayerView(panel, hooks, initialUnitId) {
    stopAutoPlayer();
    hooks.stopAudio();
    document.body.classList.add('home-mode');
    const catalog = window.ENGLISH_CATALOG;
    const isPro = window.EFA_PRO && window.EFA_PRO.isProUnlocked();
    const accessibleUnits = catalog.units.filter((u) => !window.EFA_PRO || window.EFA_PRO.isUnitFree(u.id));
    let selectedMode = 'unit';
    let selectedUnitId = Number(initialUnitId) || hooks.getLastUnitId() || 1;
    if (!isPro && !window.EFA_PRO.isUnitFree(selectedUnitId) && accessibleUnits.length) {
      selectedUnitId = accessibleUnits[0].id;
    }
    let selectedStoryId = (refData().stories[0] && refData().stories[0].id) || 's1';
    let gapMs = 1500;
    let includeEx = true;
    let repeatCount = 1;
    let tracks = [];
    let curIdx = 0;

    async function loadPlaylist() {
      stopAutoPlayer();
      hooks.stopAudio();
      curIdx = 0;
      if (selectedMode === 'srs') {
        tracks = getDueItems().map((x) => ({ en: x.word, ex: x.example || '', vi: x.meaning }));
      } else if (selectedMode === 'story') {
        const st = (refData().stories || []).find((s) => s.id === selectedStoryId) || refData().stories[0];
        tracks = st ? st.sentences.map((s) => ({ en: s.en, ex: '', vi: s.vi })) : [];
      } else {
        const list = await getWordsForUnit(selectedUnitId, hooks);
        tracks = list.map((x) => ({ en: x.word, ex: x.example || '', vi: x.meaning }));
      }
      draw();
    }

    function playCurrent(myToken, repLeft) {
      if (!playerRunning || myToken !== playerToken) return;
      if (!tracks.length || curIdx >= tracks.length) {
        stopAutoPlayer();
        draw();
        return;
      }
      const tr = tracks[curIdx];
      const speakText = (includeEx && tr.ex) ? `${tr.en}. ${tr.ex}` : tr.en;
      hooks.speakSeq(speakText, () => {
        if (!playerRunning || myToken !== playerToken) return;
        playerTimer = setTimeout(() => {
          if (!playerRunning || myToken !== playerToken) return;
          if (repLeft > 1) {
            playCurrent(myToken, repLeft - 1);
          } else if (curIdx < tracks.length - 1) {
            curIdx++;
            draw();
            playCurrent(myToken, repeatCount);
          } else {
            stopAutoPlayer();
            hooks.playTone('done');
            draw();
          }
        }, gapMs);
      });
    }

    function draw() {
      const curTrack = tracks[curIdx];
      const accessibleStories = (refData().stories || []).filter((s) => s.free || isPro);
      panel.innerHTML = `
        <div class="studio-wrap">
          <div class="card card-blue">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <h2 style="margin:0 0 4px;">${tr('🎧 Nghe rảnh tay (Xe buýt &amp; Nằm giường)', '🎧 Hands-Free Audio Player')}</h2>
                <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Bấm Phát 1 lần — máy tự đọc nối tiếp liên tục để bạn nghe không cần nhìn màn hình.', 'Tap Play once — continuous audio playback for commuting or bedtime.')}</p>
              </div>
              <button type="button" class="btn btn-sm" id="apBackBtn">${bi('← Trang chủ', 'Home')}</button>
            </div>
            <div class="audio-controls-grid">
              <label>
                <span>${tr('Nguồn phát', 'Source')}</span>
                <select id="apModeSel" class="btn btn-sm">
                  <option value="unit" ${selectedMode === 'unit' ? 'selected' : ''}>${tr('Từ vựng theo Unit', 'Unit Vocabulary')}</option>
                  <option value="srs" ${selectedMode === 'srs' ? 'selected' : ''}>${tr('Từ cần ôn SRS', 'SRS Due Words')} (${getDueItems().length})</option>
                  <option value="story" ${selectedMode === 'story' ? 'selected' : ''}>${tr('Truyện ngắn song ngữ', 'Short Stories')}</option>
                </select>
              </label>
              ${selectedMode === 'unit' ? `
                <label>
                  <span>${tr('Chọn bài', 'Unit')}</span>
                  <select id="apUnitSel" class="btn btn-sm" style="max-width:240px;">
                    ${accessibleUnits.map((u) => `<option value="${u.id}" ${u.id === selectedUnitId ? 'selected' : ''}>Unit ${u.id}: ${esc(isEn() ? u.fiTitle : u.enTitle)}</option>`).join('')}
                  </select>
                </label>
              ` : selectedMode === 'story' ? `
                <label>
                  <span>${tr('Chọn truyện', 'Story')}</span>
                  <select id="apStorySel" class="btn btn-sm" style="max-width:240px;">
                    ${accessibleStories.map((s) => `<option value="${s.id}" ${s.id === selectedStoryId ? 'selected' : ''}>${s.emoji} ${esc(isEn() ? s.titleEn : s.titleVi)} (${s.cefr})</option>`).join('')}
                  </select>
                </label>
              ` : ''}
              <label>
                <span>${tr('Nghỉ giữa câu', 'Pause Gap')}</span>
                <select id="apGapSel" class="btn btn-sm">
                  <option value="1000" ${gapMs === 1000 ? 'selected' : ''}>${tr('1 giây', '1 sec')}</option>
                  <option value="1500" ${gapMs === 1500 ? 'selected' : ''}>${tr('1.5 giây', '1.5 sec')}</option>
                  <option value="3000" ${gapMs === 3000 ? 'selected' : ''}>${tr('3 giây', '3 sec')}</option>
                </select>
              </label>
              <label>
                <span>${tr('Lặp lại', 'Repeat')}</span>
                <select id="apRepSel" class="btn btn-sm">
                  <option value="1" ${repeatCount === 1 ? 'selected' : ''}>${tr('1 lần', '1×')}</option>
                  <option value="2" ${repeatCount === 2 ? 'selected' : ''}>${tr('2 lần', '2×')}</option>
                </select>
              </label>
            </div>
            ${selectedMode !== 'story' ? `
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;margin-top:8px;cursor:pointer;">
                <input type="checkbox" id="apExChk" ${includeEx ? 'checked' : ''}>
                ${tr('Đọc kèm câu ví dụ tiếng Anh', 'Include English example sentence')}
              </label>
            ` : ''}
          </div>

          <div class="audio-now-card">
            ${curTrack ? `
              <div class="step-deck-badge" style="margin-bottom:14px;">${curIdx + 1} / ${tracks.length} ${playerRunning ? tr('· 🔊 Đang phát', '· 🔊 Playing') : ''}</div>
              <div class="audio-now-en">${esc(curTrack.en)}</div>
              ${includeEx && curTrack.ex ? `<div class="audio-now-ex">${esc(curTrack.ex)}</div>` : ''}
              <div class="audio-now-vi">🇻🇳 ${esc(curTrack.vi)}</div>
              <div class="audio-btns-row">
                <button type="button" class="step-nav-circle" id="apPrevBtn" ${curIdx === 0 ? 'disabled' : ''}>⏮</button>
                <button type="button" class="sky-play-btn audio-big-btn" id="apPlayToggleBtn">${playerRunning ? bi('⏸ Tạm dừng', 'Pause') : bi('▶ Phát rảnh tay', 'Play')}</button>
                <button type="button" class="step-nav-circle" id="apNextBtn" ${curIdx >= tracks.length - 1 ? 'disabled' : ''}>⏭</button>
              </div>
            ` : `<p style="color:var(--muted);margin:0;">${tr('Chưa có mục nào trong danh sách này. Hãy chuyển sang <strong>Từ vựng theo Unit</strong> hoặc <strong>Truyện ngắn song ngữ</strong> nhé!', 'No items in this playlist yet. Switch to <strong>Unit Vocabulary</strong> or <strong>Short Stories</strong>!')}</p>`}
          </div>
        </div>
      `;

      document.getElementById('apBackBtn').addEventListener('click', () => { stopAutoPlayer(); hooks.stopAudio(); hooks.onBack(); });
      document.getElementById('apModeSel').addEventListener('change', (e) => { selectedMode = e.target.value; loadPlaylist(); });
      const us = document.getElementById('apUnitSel');
      if (us) us.addEventListener('change', (e) => { selectedUnitId = Number(e.target.value); loadPlaylist(); });
      const ss = document.getElementById('apStorySel');
      if (ss) ss.addEventListener('change', (e) => { selectedStoryId = e.target.value; loadPlaylist(); });
      document.getElementById('apGapSel').addEventListener('change', (e) => { gapMs = Number(e.target.value); });
      document.getElementById('apRepSel').addEventListener('change', (e) => { repeatCount = Number(e.target.value); });
      const exC = document.getElementById('apExChk');
      if (exC) exC.addEventListener('change', (e) => { includeEx = e.target.checked; draw(); });

      const pt = document.getElementById('apPlayToggleBtn');
      if (pt) pt.addEventListener('click', () => {
        if (playerRunning) {
          stopAutoPlayer();
          hooks.stopAudio();
          draw();
        } else {
          playerRunning = true;
          const tk = ++playerToken;
          draw();
          playCurrent(tk, repeatCount);
        }
      });
      const pv = document.getElementById('apPrevBtn');
      if (pv) pv.addEventListener('click', () => {
        if (curIdx > 0) {
          const wasRun = playerRunning;
          stopAutoPlayer(); hooks.stopAudio();
          curIdx--;
          if (wasRun) { playerRunning = true; const tk = ++playerToken; draw(); playCurrent(tk, repeatCount); }
          else draw();
        }
      });
      const nx = document.getElementById('apNextBtn');
      if (nx) nx.addEventListener('click', () => {
        if (curIdx < tracks.length - 1) {
          const wasRun = playerRunning;
          stopAutoPlayer(); hooks.stopAudio();
          curIdx++;
          if (wasRun) { playerRunning = true; const tk = ++playerToken; draw(); playCurrent(tk, repeatCount); }
          else draw();
        }
      });
    }

    loadPlaylist();
  }

  /* ---- 4. Interactive 44-Phoneme IPA Chart ---- */
  function renderIpaView(panel, hooks) {
    stopAutoPlayer();
    hooks.stopAudio();
    document.body.classList.add('home-mode');
    const items = refData().ipa || [];
    if (!items.length) return;
    let activeSym = items[0].sym;

    function draw() {
      const sel = items.find((x) => x.sym === activeSym) || items[0];
      const mono = items.filter((x) => x.group === 'mono');
      const diph = items.filter((x) => x.group === 'diph');
      const cons = items.filter((x) => x.group === 'cons');

      panel.innerHTML = `
        <div class="studio-wrap">
          <div class="card card-blue">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <h2 style="margin:0 0 4px;">${tr('🗣️ Bảng 44 âm IPA tương tác', '🗣️ Interactive 44-Phoneme IPA Chart')}</h2>
                <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Chạm từng âm để xem khẩu hình chuẩn &amp; nghe 3 từ ví dụ US/UK — hợp cả trẻ em lẫn người lớn mất gốc!', 'Tap any sound to hear 3 clear US/UK example words.')}</p>
              </div>
              <button type="button" class="btn btn-sm" id="ipaBackBtn">${bi('← Trang chủ', 'Home')}</button>
            </div>
          </div>

          <div class="ipa-spotlight">
            <div class="ipa-spot-sym">/${esc(sel.sym)}/</div>
            <div class="ipa-spot-body">
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px;">
                <span class="badge">${sel.group === 'mono' ? tr('Nguyên âm đơn', 'Monophthong') : sel.group === 'diph' ? tr('Nguyên âm đôi', 'Diphthong') : tr('Phụ âm', 'Consonant')}</span>
                <span class="badge ${sel.voiced ? 'badge-green' : 'badge-orange'}">${sel.voiced ? tr('Hữu thanh (rung cổ)', 'Voiced') : tr('Vô thanh (bật hơi)', 'Unvoiced')}</span>
              </div>
              <p class="vi-only" style="margin:0 0 12px;font-size:14.5px;">${esc(sel.tip)}</p>
              ${isEn() ? `<p style="margin:0 0 12px;font-size:14px;color:var(--muted);">Tap any example word below to hear the <strong>/${esc(sel.sym)}/</strong> sound in natural US/UK English.</p>` : ''}
              <div class="ipa-word-row">
                ${(sel.words || []).map((wd) => `
                  <button type="button" class="ipa-word-chip" data-speak="${esc(wd.w)}">
                    <strong>${esc(wd.w)}</strong>
                    <span class="ipa-chip-ipa">${esc(wd.ipa)}</span>
                    <span class="ipa-chip-vi">${esc(wd.vi)}</span>
                    <span>🔊</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="card">
            <h3>${tr('🔤 Bảng Chữ Cái & Ngữ Âm A–Z (Chạm để nghe!)', '🔤 Interactive A–Z Alphabet Phonics')}</h3>
            ${renderAlphabetPhonicsHtml()}
          </div>

          <div class="card">
            <h3>${tr('12 Nguyên âm đơn (Monophthongs)', '12 Monophthongs')}</h3>
            <div class="ipa-grid">${mono.map((x) => `<button type="button" class="ipa-tile ${x.sym === activeSym ? 'active' : ''}" data-sym="${esc(x.sym)}"><span>/${esc(x.sym)}/</span><small>${esc(x.words[0].w)}</small></button>`).join('')}</div>
            <h3 style="margin-top:18px;">${tr('8 Nguyên âm đôi (Diphthongs)', '8 Diphthongs')}</h3>
            <div class="ipa-grid">${diph.map((x) => `<button type="button" class="ipa-tile diph ${x.sym === activeSym ? 'active' : ''}" data-sym="${esc(x.sym)}"><span>/${esc(x.sym)}/</span><small>${esc(x.words[0].w)}</small></button>`).join('')}</div>
            <h3 style="margin-top:18px;">${tr('24 Phụ âm (Consonants)', '24 Consonants')}</h3>
            <div class="ipa-grid">${cons.map((x) => `<button type="button" class="ipa-tile cons ${x.voiced ? 'voiced' : ''} ${x.sym === activeSym ? 'active' : ''}" data-sym="${esc(x.sym)}"><span>/${esc(x.sym)}/</span><small>${esc(x.words[0].w)}</small></button>`).join('')}</div>
          </div>
        </div>
      `;

      document.getElementById('ipaBackBtn').addEventListener('click', hooks.onBack);
      panel.querySelectorAll('[data-sym]').forEach((b) => b.addEventListener('click', () => {
        activeSym = b.dataset.sym;
        const found = items.find((x) => x.sym === activeSym);
        draw();
        if (found && found.words && found.words[0]) hooks.speak(found.words[0].w);
      }));
      panel.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => hooks.speak(b.dataset.speak, b)));
      bindAlphabetPhonics(panel, hooks.speak);
    }
    draw();
  }

  /* ---- 5. 12 Tenses & 120 Irregular Verbs ---- */
  function renderGrammarRefView(panel, hooks) {
    stopAutoPlayer();
    hooks.stopAudio();
    document.body.classList.add('home-mode');
    const data = refData();
    let mode = 'tenses';
    let tenseGroup = 'all';
    let verbQ = '';
    let quizMode = false;
    let quizItems = [];
    let quizIdx = 0;
    let quizScore = 0;

    function startVerbQuiz() {
      const pool = (data.irregulars || []).slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
      }
      quizItems = pool.slice(0, 10);
      quizIdx = 0;
      quizScore = 0;
      quizMode = true;
      draw();
    }

    function draw() {
      if (mode === 'tenses') {
        const list = (data.tenses || []).filter((t) => tenseGroup === 'all' || t.group === tenseGroup);
        panel.innerHTML = `
          <div class="studio-wrap">
            <div class="card card-blue">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <h2 style="margin:0 0 4px;">${tr('⚡ Bảng 12 Thì &amp; 120 Động từ Bất quy tắc', '⚡ 12 English Tenses &amp; 120 Irregular Verbs')}</h2>
                  <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Tra nhanh trong 1 màn hình — công thức, dấu hiệu, ví dụ có loa &amp; bẫy hay sai.', 'Quick reference — formulas, time signals, audio examples &amp; quick quiz.')}</p>
                </div>
                <button type="button" class="btn btn-sm" id="grBackBtn">${bi('← Trang chủ', 'Home')}</button>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                <button type="button" class="btn btn-sm btn-primary" data-grmode="tenses">${bi('⏱️ 12 Thì', '12 Tenses')}</button>
                <button type="button" class="btn btn-sm" data-grmode="verbs">${bi('🔤 120 Bất quy tắc', '120 Verbs')}</button>
              </div>
              <div class="cute-filter-row" style="margin-top:10px;">
                ${[['all', bi('Tất cả (12)', 'All')], ['present', bi('Hiện tại (4)', 'Present')], ['past', bi('Quá khứ (4)', 'Past')], ['future', bi('Tương lai (4)', 'Future')]].map(([k, l]) =>
                  `<button type="button" class="cute-filter-btn ${tenseGroup === k ? 'active' : ''}" data-tg="${k}">${l}</button>`
                ).join('')}
              </div>
            </div>

            <div class="tense-grid">
              ${list.map((t) => `
                <article class="tense-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                    <h3 style="margin:0;color:var(--blue-deep);">${esc(t.en)}</h3>
                    <span class="badge vi-only">${esc(t.vi)}</span>
                  </div>
                  <div class="tense-formulas">
                    <div><strong>+</strong> ${esc(t.pos)}</div>
                    <div><strong>−</strong> ${esc(t.neg)}</div>
                    <div><strong>?</strong> ${esc(t.q)}</div>
                  </div>
                  <p class="vi-only" style="margin:8px 0 6px;font-size:13.5px;"><strong>Dùng khi:</strong> ${esc(t.use)}</p>
                  <p style="margin:8px 0 8px;font-size:12.5px;color:var(--muted);"><strong>${tr('Dấu hiệu:', 'Time Signals:')}</strong> ${esc(t.signals)}</p>
                  <div class="tense-examples">
                    ${(t.examples || []).map((ex) => `
                      <div class="tense-ex-row">
                        <div><strong>${esc(ex.en)}</strong><div class="vi-only" style="font-size:12.5px;color:var(--muted);">🇻🇳 ${esc(ex.vi)}</div></div>
                        <button type="button" class="tts-btn" data-speak="${esc(ex.en)}">🔊</button>
                      </div>
                    `).join('')}
                  </div>
                  <div class="tense-trap">⚠️ ${esc(t.trap)}</div>
                </article>
              `).join('')}
            </div>
          </div>
        `;
      } else {
        const list = (data.irregulars || []).filter((v) => {
          if (!verbQ) return true;
          const q = verbQ.toLowerCase();
          return (v.v1 + ' ' + v.v2 + ' ' + v.v3 + ' ' + v.vi).toLowerCase().includes(q);
        });
        panel.innerHTML = `
          <div class="studio-wrap">
            <div class="card card-blue">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <h2 style="margin:0 0 4px;">${tr('⚡ Bảng 12 Thì &amp; 120 Động từ Bất quy tắc', '⚡ 12 English Tenses &amp; 120 Irregular Verbs')}</h2>
                  <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Tìm nhanh V1 – V2 – V3 hoặc bấm kiểm tra nhanh 10 câu để nhớ lâu.', 'Search V1–V2–V3 or test yourself with a quick 10-verb quiz.')}</p>
                </div>
                <button type="button" class="btn btn-sm" id="grBackBtn">${bi('← Trang chủ', 'Home')}</button>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                <button type="button" class="btn btn-sm" data-grmode="tenses">${bi('⏱️ 12 Thì', '12 Tenses')}</button>
                <button type="button" class="btn btn-sm btn-primary" data-grmode="verbs">${bi('🔤 120 Bất quy tắc', '120 Verbs')}</button>
                <button type="button" class="btn btn-sm btn-orange" id="startVerbQuizBtn">${bi('🎯 Test nhanh 10 từ', '10-Verb Quiz')}</button>
              </div>
              ${quizMode ? '' : `<input type="search" id="verbSearchInp" class="vocab-search" style="margin-top:10px;width:100%;max-width:420px;" placeholder="${tr('Tìm động từ (vd: go, viết, broke, ăn)...', 'Search verb (e.g. go, write, broke)...')}" value="${esc(verbQ)}">`}
            </div>

            ${quizMode ? renderVerbQuizHtml() : `
              <div class="card">
                <div class="table-scroll">
                  <table>
                    <thead><tr><th>${tr('V1 (Nguyên mẫu)', 'V1 (Base)')}</th><th>${tr('V2 (Quá khứ)', 'V2 (Past)')}</th><th>${tr('V3 (Phân từ II)', 'V3 (Past Participle)')}</th><th>${tr('Nghĩa &amp; Ví dụ', 'Example')}</th><th>${tr('Nghe', 'Audio')}</th></tr></thead>
                    <tbody>
                      ${list.map((v) => `
                        <tr>
                          <td data-label="${tr('V1 (Nguyên mẫu)', 'V1 (Base)')}"><strong>${esc(v.v1)}</strong> <span style="font-size:12px;color:var(--muted);">${esc(v.ipa)}</span></td>
                          <td data-label="${tr('V2 (Quá khứ)', 'V2 (Past)')}"><strong style="color:var(--blue-deep);">${esc(v.v2)}</strong></td>
                          <td data-label="${tr('V3 (Phân từ II)', 'V3 (Past Participle)')}"><strong style="color:var(--green);">${esc(v.v3)}</strong></td>
                          <td data-label="${tr('Nghĩa & Ví dụ', 'Meaning & Example')}"><strong class="vi-only">${esc(v.vi)}</strong><div style="font-size:12.5px;color:var(--muted);margin-top:2px;">${esc(v.ex)}</div></td>
                          <td data-label="${tr('Nghe', 'Audio')}"><button type="button" class="tts-btn" data-speak="${esc(v.v1 + ', ' + v.v2.split('/')[0] + ', ' + v.v3.split('/')[0])}">🔊</button></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            `}
          </div>
        `;
      }

      function renderVerbQuizHtml() {
        if (quizIdx >= quizItems.length) {
          return `
            <div class="card" style="text-align:center;padding:30px;">
              <div style="font-size:44px;">🎉</div>
              <h2>${tr('Kết quả:', 'Score:')} ${quizScore} / ${quizItems.length}</h2>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px;">
                <button type="button" class="btn btn-primary" id="vqAgainBtn">${bi('🔄 Lượt mới', 'Again')}</button>
                <button type="button" class="btn" id="vqExitBtn">${bi('← Bảng tra', 'Table')}</button>
              </div>
            </div>`;
        }
        const q = quizItems[quizIdx];
        return `
          <div class="step-deck-card tone-orange" style="text-align:center;">
            <span class="step-deck-badge">${tr('Câu', 'Q')} ${quizIdx + 1} / ${quizItems.length}</span>
            <h2 style="margin:14px 0 6px;font-size:30px;">${esc(q.v1)}</h2>
            <p style="color:var(--muted);margin:0 0 18px;">${isEn() ? 'Fill in V2 (Past) and V3 (Past Participle) for this verb:' : `Nghĩa: <strong>${esc(q.vi)}</strong> · Hãy điền V2 và V3:`}</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:14px;">
              <input type="text" id="vqV2" class="pro-code-input" style="max-width:180px;text-transform:none;" placeholder="${tr('V2 (Quá khứ)', 'V2 (Past)')}">
              <input type="text" id="vqV3" class="pro-code-input" style="max-width:180px;text-transform:none;" placeholder="${tr('V3 (Phân từ II)', 'V3 (Past Participle)')}">
            </div>
            <div id="vqFb" style="margin-bottom:12px;"></div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="vqCheckBtn">${bi('✅ Kiểm tra', 'Check')}</button>
              <button type="button" class="btn btn-green hidden" id="vqNextBtn">${bi('Câu tiếp theo →', 'Next →')}</button>
              <button type="button" class="btn" id="vqExitBtn">${bi('Đóng test', 'Exit')}</button>
            </div>
          </div>`;
      }

      document.getElementById('grBackBtn').addEventListener('click', hooks.onBack);
      panel.querySelectorAll('[data-grmode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.grmode; quizMode = false; draw(); }));
      panel.querySelectorAll('[data-tg]').forEach((b) => b.addEventListener('click', () => { tenseGroup = b.dataset.tg; draw(); }));
      panel.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => hooks.speak(b.dataset.speak, b)));
      const vs = document.getElementById('verbSearchInp');
      if (vs) vs.addEventListener('input', () => {
        verbQ = vs.value;
        draw();
        const nf = document.getElementById('verbSearchInp');
        if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
      });
      const svq = document.getElementById('startVerbQuizBtn');
      if (svq) svq.addEventListener('click', startVerbQuiz);
      const exB = document.getElementById('vqExitBtn');
      if (exB) exB.addEventListener('click', () => { quizMode = false; draw(); });
      const agB = document.getElementById('vqAgainBtn');
      if (agB) agB.addEventListener('click', startVerbQuiz);
      const chkB = document.getElementById('vqCheckBtn');
      const nxtB = document.getElementById('vqNextBtn');
      const runVqCheck = () => {
        if (!chkB || chkB.disabled) return;
        const q = quizItems[quizIdx];
        const u2 = (document.getElementById('vqV2').value || '').trim().toLowerCase();
        const u3 = (document.getElementById('vqV3').value || '').trim().toLowerCase();
        const ok2 = q.v2.toLowerCase().split(/\s*\/\s*/).includes(u2);
        const ok3 = q.v3.toLowerCase().split(/\s*\/\s*/).includes(u3);
        const fb = document.getElementById('vqFb');
        const exHtml = q.ex ? `
          <div class="vq-ex-box">
            <div class="vq-ex-text">
              <span class="vq-ex-lbl">${tr('Ví dụ:', 'Example:')}</span> <em>${esc(q.ex)}</em>
            </div>
            <button type="button" class="tts-btn" id="vqSpeakExBtn" data-speak="${esc(q.ex)}">🔊 ${tr('Nghe', 'Listen')}</button>
          </div>` : '';
        const formsHtml = `<strong>${esc(q.v1)} – ${esc(q.v2)} – ${esc(q.v3)}</strong> <span class="vi-only">(${esc(q.vi)})</span>`;
        if (ok2 && ok3) {
          quizScore++;
          hooks.playTone('ok');
          fb.innerHTML = `<div class="feedback-box ok">✅ ${tr('Chuẩn xác!', 'Correct!')} ${formsHtml}${exHtml}</div>`;
        } else {
          hooks.playTone('err');
          fb.innerHTML = `<div class="feedback-box err">💡 ${tr('Đáp án đúng:', 'Answer:')} ${formsHtml}${exHtml}</div>`;
        }
        const spEx = document.getElementById('vqSpeakExBtn');
        if (spEx) spEx.addEventListener('click', () => hooks.speak(q.ex, spEx));
        chkB.disabled = true;
        chkB.classList.add('hidden');
        if (nxtB) {
          nxtB.classList.remove('hidden');
          if (quizIdx >= quizItems.length - 1) nxtB.innerHTML = bi('🏁 Xem kết quả', 'Results');
          nxtB.focus();
        }
      };
      if (chkB) chkB.addEventListener('click', runVqCheck);
      if (nxtB) nxtB.addEventListener('click', () => { quizIdx++; draw(); });
      ['vqV2', 'vqV3'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            if (chkB && !chkB.disabled) runVqCheck();
            else if (nxtB && !nxtB.classList.contains('hidden')) { quizIdx++; draw(); }
          }
        });
      });
    }

    draw();
  }

  /* ---- 6. Bilingual Short Stories Bedtime Reader ---- */
  function renderStoriesView(panel, hooks) {
    stopAutoPlayer();
    hooks.stopAudio();
    document.body.classList.add('home-mode');
    const stories = refData().stories || [];
    let activeId = null;
    let focusMode = true;
    let sentIdx = 0;
    let showTrans = false;

    function playStoryAll(st, myToken) {
      if (!playerRunning || myToken !== playerToken) return;
      if (sentIdx >= st.sentences.length) {
        stopAutoPlayer();
        hooks.playTone('done');
        draw();
        return;
      }
      draw();
      hooks.speakSeq(st.sentences[sentIdx].en, () => {
        if (!playerRunning || myToken !== playerToken) return;
        playerTimer = setTimeout(() => {
          if (!playerRunning || myToken !== playerToken) return;
          if (sentIdx < st.sentences.length - 1) {
            sentIdx++;
            playStoryAll(st, myToken);
          } else {
            stopAutoPlayer();
            hooks.playTone('done');
            draw();
          }
        }, 900);
      });
    }

    function draw() {
      const isPro = window.EFA_PRO && window.EFA_PRO.isProUnlocked();
      if (!activeId) {
        panel.innerHTML = `
          <div class="studio-wrap">
            <div class="card card-blue">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <h2 style="margin:0 0 4px;">${tr('📖 Góc Truyện ngắn song ngữ (A1 → C1)', '📖 Short Stories Reader (A1 → C1)')}</h2>
                  <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Đọc nhẹ nhàng trước khi ngủ hoặc trên xe buýt — chạm câu nào nghe câu đó, bấm 1 nút hiện dịch tiếng Việt.', 'Relaxing bedtime or commute reading — tap any sentence to listen.')}</p>
                </div>
                <button type="button" class="btn btn-sm" id="stBackBtn">${bi('← Trang chủ', 'Home')}</button>
              </div>
            </div>
            <div class="cute-unit-grid">
              ${stories.map((s) => {
                return `
                  <div class="cute-unit-card" data-open-story="${s.id}" role="button" tabindex="0">
                    <div class="cute-card-top">
                      <span class="cute-tag ${s.free ? 'free' : (isPro ? 'open' : 'pro')}">${s.free ? 'FREE' : (isPro ? s.cefr : '🔒 PRO')}</span>
                      <span class="badge">${esc(s.cefr)}</span>
                    </div>
                    <div class="cute-art-bubble" style="background:${s.bg};">${s.emoji}</div>
                    <div class="cute-card-title">${esc(isEn() ? s.titleEn : s.titleVi)}</div>
                    <div class="cute-card-meta"><span>${isEn() ? `${s.sentences.length} sentences` : `${esc(s.titleEn)} · ${s.sentences.length} câu`}</span></div>
                  </div>`;
              }).join('')}
            </div>
          </div>
        `;
        document.getElementById('stBackBtn').addEventListener('click', hooks.onBack);
        panel.querySelectorAll('[data-open-story]').forEach((c) => c.addEventListener('click', () => {
          const st = stories.find((x) => x.id === c.dataset.openStory);
          if (!st) return;
          if (!st.free && !isPro) {
            window.EFA_PRO.openUpgradeModal(null, () => { hooks.onProChange(); draw(); });
            return;
          }
          activeId = st.id;
          sentIdx = 0;
          showTrans = false;
          draw();
        }));
        return;
      }

      const st = stories.find((x) => x.id === activeId) || stories[0];
      const cur = st.sentences[sentIdx] || st.sentences[0];
      const enMode = isEn();
      panel.innerHTML = `
        <div class="studio-wrap">
          <div class="step-deck-head">
            <button type="button" class="btn btn-sm" id="stListBtn">${bi('← Truyện khác', 'All Stories')}</button>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-sm ${playerRunning ? 'btn-orange' : 'btn-primary'}" id="stAutoBtn">${playerRunning ? bi('⏸ Dừng', 'Stop') : bi('🎧 Tự đọc', 'Auto-Read')}</button>
              <button type="button" class="btn btn-sm" id="stModeBtn">${focusMode ? bi('📄 Cả truyện', 'Full') : bi('🃏 Từng câu', 'Cards')}</button>
            </div>
          </div>

          <div class="card" style="text-align:center;">
            <div style="font-size:38px;margin-bottom:4px;">${st.emoji}</div>
            <h2 style="margin:0 0 4px;">${esc(st.titleEn)}</h2>
            <p style="margin:0 0 12px;color:var(--muted);font-size:14px;"><span class="vi-only">${esc(st.titleVi)} · </span><span class="badge">${esc(st.cefr)}</span></p>
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:14px;">
              ${(st.vocab || []).map((v) => `<button type="button" class="mini-stat-pill" style="cursor:pointer;" data-speak="${esc(v.w)}"><strong>${esc(v.w)}</strong><span class="vi-only">: ${esc(v.vi)}</span> 🔊</button>`).join('')}
            </div>

            ${focusMode ? `
              <div class="reading-focus-card">
                <div class="reading-focus-head">
                  <span class="step-deck-badge">${tr('Câu', 'Sentence')} ${sentIdx + 1} / ${st.sentences.length}</span>
                  <button type="button" class="sky-play-btn" id="stSpeakOneBtn">${bi('🔊 Nghe câu', 'Listen')}</button>
                </div>
                <div class="reading-focus-sent">${esc(cur.en)}</div>
                ${!enMode && showTrans ? `<div class="feedback-box ok" style="margin:0 auto 18px;max-width:660px;">🇻🇳 ${esc(cur.vi)}</div>` : ''}
                <div style="margin-bottom:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
                  ${enMode
                    ? `<a class="en-tool-btn" href="${esc(translateUrl(cur.en))}" target="_blank" rel="noopener">🌐 Translate Sentence</a>`
                    : `<button type="button" class="btn btn-sm btn-green" id="stTransBtn">${showTrans ? bi('Ẩn dịch', 'Hide') : bi('🇻🇳 Xem dịch', 'VI Trans')}</button>`
                  }
                </div>
                <div class="reading-focus-nav">
                  <button type="button" class="step-nav-circle" id="stPrevBtn" ${sentIdx === 0 ? 'disabled' : ''}>‹</button>
                  <div class="step-dots">
                    ${st.sentences.map((_, i) => `<button type="button" class="step-dot ${i === sentIdx ? 'active' : ''}" data-sdot="${i}"></button>`).join('')}
                  </div>
                  <button type="button" class="step-nav-circle" id="stNextBtn" ${sentIdx >= st.sentences.length - 1 ? 'disabled' : ''}>›</button>
                </div>
              </div>
            ` : `
              <div style="text-align:left;max-width:740px;margin:0 auto;display:grid;gap:10px;">
                ${st.sentences.map((s, i) => `
                  <div class="pt-q-card ${i === sentIdx && playerRunning ? 'selected' : ''}" style="margin:0;cursor:pointer;" data-read-s="${i}">
                    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;">
                      <strong style="font-size:15.5px;">${esc(s.en)}</strong>
                      <button type="button" class="tts-btn" data-speak="${esc(s.en)}">🔊</button>
                    </div>
                    ${!enMode && showTrans ? `<div style="font-size:13.5px;color:var(--muted);margin-top:4px;">🇻🇳 ${esc(s.vi)}</div>` : ''}
                  </div>
                `).join('')}
                <div style="text-align:center;margin-top:8px;">
                  ${enMode
                    ? `<a class="en-tool-btn" href="${esc(translateUrl(st.sentences.map(s => s.en).join(' ')))}" target="_blank" rel="noopener">🌐 Translate Full Story</a>`
                    : `<button type="button" class="btn btn-sm btn-green" id="stTransBtn">${showTrans ? bi('Ẩn dịch', 'Hide') : bi('🇻🇳 Xem dịch cả truyện', 'VI Trans')}</button>`
                  }
                </div>
              </div>
            `}
          </div>
        </div>
      `;

      document.getElementById('stListBtn').addEventListener('click', () => { stopAutoPlayer(); hooks.stopAudio(); activeId = null; draw(); });
      document.getElementById('stModeBtn').addEventListener('click', () => { focusMode = !focusMode; draw(); });
      const stTrBtn = document.getElementById('stTransBtn');
      if (stTrBtn) stTrBtn.addEventListener('click', () => { showTrans = !showTrans; draw(); });
      document.getElementById('stAutoBtn').addEventListener('click', () => {
        if (playerRunning) { stopAutoPlayer(); hooks.stopAudio(); draw(); }
        else { playerRunning = true; playStoryAll(st, ++playerToken); }
      });
      const sp1 = document.getElementById('stSpeakOneBtn');
      if (sp1) sp1.addEventListener('click', () => hooks.speak(cur.en, sp1));
      const pv = document.getElementById('stPrevBtn');
      if (pv) pv.addEventListener('click', () => { stopAutoPlayer(); hooks.stopAudio(); sentIdx--; showTrans = false; draw(); });
      const nx = document.getElementById('stNextBtn');
      if (nx) nx.addEventListener('click', () => { stopAutoPlayer(); hooks.stopAudio(); sentIdx++; showTrans = false; draw(); });
      panel.querySelectorAll('[data-sdot]').forEach((d) => d.addEventListener('click', () => {
        stopAutoPlayer(); hooks.stopAudio(); sentIdx = Number(d.dataset.sdot); showTrans = false; draw();
      }));
      panel.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        hooks.speak(b.dataset.speak, b);
      }));
    }

    draw();
  }

  /* ---- 7. English Fundamentals 4-Sheet Quick Reference ---- */
  function renderFundamentalsRefView(panel, hooks) {
    stopAutoPlayer();
    hooks.stopAudio();
    document.body.classList.add('home-mode');
    const sheets = (fundamentalsData().sheets || []);
    if (!sheets.length) {
      panel.innerHTML = `<div class="card card-orange"><h2>${tr('Chưa tải được Sổ tay Tra cứu', 'Quick Reference not loaded')}</h2><button type="button" class="btn btn-sm" id="fnBackEmpty">${bi('← Trang chủ', 'Home')}</button></div>`;
      const be = document.getElementById('fnBackEmpty');
      if (be) be.addEventListener('click', hooks.onBack);
      return;
    }
    let activeSheetId = sheets[0].id;
    let searchQ = '';

    function matchesQuery(q, parts) {
      if (!q) return true;
      const hay = parts.filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    }

    function renderSectionHtml(sec, q) {
      const rows = (sec.rows || []).filter((r) => matchesQuery(q, [r.label, r.en, r.vi, r.detailVi, r.detailEn]));
      const pairs = (sec.pairs || []).filter((p) => matchesQuery(q, [p.tag, p.wrong, p.right, p.noteVi, p.noteEn]));
      const badges = (sec.badges || []).filter((b) => matchesQuery(q, [b.groupVi, b.groupEn, (b.items || []).join(' ')]));
      const essay = sec.essayCompare && matchesQuery(q, [
        sec.titleVi, sec.titleEn,
        (sec.essayCompare.originalParas || []).join(' '),
        (sec.essayCompare.improvedParas || []).join(' '),
        (sec.essayCompare.breakdown || []).map((x) => `${x.weakVi} ${x.weakEn} ${x.strongVi} ${x.strongEn} ${x.example}`).join(' ')
      ]) ? sec.essayCompare : null;

      if (q && !rows.length && !pairs.length && !badges.length && !essay && !matchesQuery(q, [sec.titleVi, sec.titleEn, sec.summaryVi, sec.summaryEn])) {
        return '';
      }

      const rowsHtml = rows.length ? `
        <div class="table-scroll fn-table-wrap">
          <table class="fn-table">
            <thead><tr><th>${tr('Mục', 'Item')}</th><th>${tr('Mẫu & Ví dụ chuẩn', 'Pattern & Example')}</th><th>${tr('Ghi chú ngắn', 'Key Note')}</th></tr></thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td data-label="${tr('Mục', 'Item')}"><strong class="fn-lbl">${esc(r.label)}</strong></td>
                  <td data-label="${tr('Ví dụ', 'Example')}">
                    <div class="fn-row-en">
                      <span>${esc(r.en)}</span>
                      ${r.speak ? `<button type="button" class="tts-btn fn-speak" data-speak="${esc(r.speak)}" aria-label="Listen">🔊</button>` : ''}
                    </div>
                  </td>
                  <td data-label="${tr('Ghi chú', 'Note')}">
                    <div>${esc(tr(r.vi || r.detailVi || '', r.detailEn || r.vi || ''))}</div>
                    ${(!isEn() && r.detailVi && r.detailVi !== r.vi) ? `<div class="fn-detail-sub">${esc(r.detailVi)}</div>` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>` : '';

      const pairsHtml = pairs.length ? `
        <div class="fn-pair-list">
          ${pairs.map((p) => `
            <div class="fn-pair">
              ${p.tag ? `<div class="fn-pair-tag">${esc(p.tag)}</div>` : ''}
              <div class="fn-pair-grid">
                <div class="fn-wrong">
                  <span class="fn-mark">✕ ${tr('Tránh', 'Avoid')}</span>
                  <span>${esc(p.wrong)}</span>
                </div>
                <div class="fn-right">
                  <span class="fn-mark">✓ ${tr('Chuẩn', 'Better')}</span>
                  <div class="fn-row-en">
                    <span>${esc(p.right)}</span>
                    ${p.speak ? `<button type="button" class="tts-btn fn-speak" data-speak="${esc(p.speak)}" aria-label="Listen">🔊</button>` : ''}
                  </div>
                </div>
              </div>
              ${(p.noteVi || p.noteEn) ? `<div class="fn-pair-note">💡 ${esc(tr(p.noteVi || p.noteEn, p.noteEn || p.noteVi))}</div>` : ''}
            </div>
          `).join('')}
        </div>` : '';

      const badgesHtml = badges.length ? `
        <div class="fn-badge-groups">
          ${badges.map((b) => `
            <div class="fn-badge-group">
              <div class="fn-badge-title">${esc(isEn() ? b.groupEn : `${b.groupVi} · ${b.groupEn}`)}</div>
              <div class="fn-pills">${(b.items || []).map((it) => `<span class="fn-pill">${esc(it)}</span>`).join('')}</div>
            </div>
          `).join('')}
        </div>` : '';

      const essayHtml = essay ? `
        <div class="fn-essay-grid">
          <div class="fn-essay-box before">
            <h4>✕ ${esc(tr(essay.originalTitleVi, essay.originalTitleEn))}</h4>
            ${(essay.originalParas || []).map((pa) => `<p>${esc(pa)}</p>`).join('')}
          </div>
          <div class="fn-essay-box after">
            <h4>✓ ${esc(tr(essay.improvedTitleVi, essay.improvedTitleEn))}</h4>
            ${(essay.improvedParas || []).map((pa) => `<p>${esc(pa)}</p>`).join('')}
          </div>
        </div>
        ${(essay.breakdown || []).length ? `
          <div class="table-scroll fn-table-wrap" style="margin-top:12px;">
            <table class="fn-table">
              <thead><tr><th>${tr('Bản gốc', 'Before')}</th><th>${tr('Bản nâng cấp', 'After')}</th><th>${tr('Minh họa', 'Snippet')}</th></tr></thead>
              <tbody>
                ${essay.breakdown.map((b) => `
                  <tr>
                    <td data-label="${tr('Bản gốc', 'Before')}"><span class="pitfall-wrong">${esc(tr(b.weakVi, b.weakEn))}</span></td>
                    <td data-label="${tr('Nâng cấp', 'After')}"><span class="pitfall-right">${esc(tr(b.strongVi, b.strongEn))}</span></td>
                    <td data-label="${tr('Minh họa', 'Snippet')}"><em>${esc(b.example)}</em></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>` : ''}
      ` : '';

      return `
        <article class="card fn-section-card">
          <h3 class="fn-sec-title">${esc(isEn() ? sec.titleEn : `${sec.titleEn} — ${sec.titleVi}`)}</h3>
          ${(sec.summaryVi || sec.summaryEn) ? `<p class="fn-sec-sub">${esc(tr(sec.summaryVi, sec.summaryEn))}</p>` : ''}
          ${rowsHtml}${pairsHtml}${badgesHtml}${essayHtml}
        </article>`;
    }

    function draw() {
      const q = searchQ.trim().toLowerCase();
      const sheet = sheets.find((s) => s.id === activeSheetId) || sheets[0];
      const sourceSheets = q ? sheets : [sheet];
      let bodyHtml = '';
      sourceSheets.forEach((sh) => {
        const cards = (sh.sections || []).map((sec) => renderSectionHtml(sec, q)).filter(Boolean);
        if (!cards.length) return;
        if (q) {
          bodyHtml += `<div class="fn-search-sheet-head">${esc(sh.icon)} ${tr('Tờ', 'Sheet')} ${sh.num}: ${esc(isEn() ? sh.titleEn : sh.titleVi)}</div>`;
        }
        bodyHtml += `<div class="fn-grid">${cards.join('')}</div>`;
      });

      panel.innerHTML = `
        <div class="studio-wrap">
          <div class="card card-blue">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div style="min-width:0;flex:1;">
                <h2 style="margin:0 0 4px;">${tr('📋 Sổ tay Ngữ pháp & Viết Chuẩn Mỹ (4 Tờ Tra Cứu)', '📋 English Fundamentals Quick Reference (4 Sheets)')}</h2>
                <p style="margin:0;color:var(--muted);font-size:13.5px;">${esc(tr(sheet.subVi, sheet.subEn))}</p>
              </div>
              <button type="button" class="btn btn-sm" id="fnBackBtn">${bi('← Trang chủ', 'Home')}</button>
            </div>
            <div class="fn-tabs" role="tablist">
              ${sheets.map((s) => `
                <button type="button" class="fn-tab tone-${esc(s.color)} ${!q && s.id === activeSheetId ? 'active' : ''}" data-fnsheet="${esc(s.id)}">
                  <span>${esc(s.icon)}</span>
                  <span><strong>${s.num}.</strong> ${esc(tr(s.titleVi, s.titleEn))}</span>
                </button>
              `).join('')}
            </div>
            <input type="search" id="fnSearchInput" class="vocab-search fn-search" placeholder="${tr('Tìm nhanh trong cả 4 tờ (vd: affect, comma, irony, SOAPSTone, cliché)...', 'Search all 4 sheets (e.g. affect, comma, irony, SOAPSTone)...')}" value="${esc(searchQ)}">
          </div>
          ${bodyHtml || `<div class="card" style="text-align:center;padding:28px;color:var(--muted);">${tr('Không tìm thấy mục nào khớp từ khóa này.', 'No matching reference entries found.')}</div>`}
        </div>
      `;

      document.getElementById('fnBackBtn').addEventListener('click', hooks.onBack);
      panel.querySelectorAll('[data-fnsheet]').forEach((b) => b.addEventListener('click', () => {
        activeSheetId = b.dataset.fnsheet;
        searchQ = '';
        draw();
      }));
      const si = document.getElementById('fnSearchInput');
      if (si) si.addEventListener('input', () => {
        searchQ = si.value;
        draw();
        const nf = document.getElementById('fnSearchInput');
        if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
      });
      panel.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => hooks.speak(b.dataset.speak, b)));
      bindAlphabetPhonics(panel, hooks.speak);
    }

    draw();
  }

  /* ---- 7. Interactive A–Z Alphabet Phonics Card Grid ---- */
  const ALPHA_PHONICS = [
    ['A', '/æ/', '🍎', 'apple', 'quả táo'],
    ['B', '/b/', '🐻', 'bear', 'con gấu'],
    ['C', '/k/', '🐱', 'cat', 'con mèo'],
    ['D', '/d/', '🐶', 'dog', 'con chó'],
    ['E', '/e/', '🥚', 'egg', 'quả trứng'],
    ['F', '/f/', '🐟', 'fish', 'con cá'],
    ['G', '/ɡ/', '🐐', 'goat', 'con dê'],
    ['H', '/h/', '🎩', 'hat', 'cái mũ'],
    ['I', '/ɪ/', '🧊', 'igloo', 'lều tuyết'],
    ['J', '/dʒ/', '🧃', 'juice', 'nước ép'],
    ['K', '/k/', '🪁', 'kite', 'con diều'],
    ['L', '/l/', '🦁', 'lion', 'sư tử'],
    ['M', '/m/', '🌙', 'moon', 'mặt trăng'],
    ['N', '/n/', '🪺', 'nest', 'tổ chim'],
    ['O', '/ɑː/', '🐙', 'octopus', 'bạch tuộc'],
    ['P', '/p/', '🐧', 'penguin', 'chim cánh cụt'],
    ['Q', '/kw/', '👑', 'queen', 'nữ hoàng'],
    ['R', '/r/', '🌈', 'rainbow', 'cầu vồng'],
    ['S', '/s/', '☀️', 'sun', 'mặt trời'],
    ['T', '/t/', '🐢', 'turtle', 'con rùa'],
    ['U', '/ʌ/', '☂️', 'umbrella', 'cái ô'],
    ['V', '/v/', '🎻', 'violin', 'đàn vĩ cầm'],
    ['W', '/w/', '🐳', 'whale', 'cá voi'],
    ['X', '/ks/', '📦', 'box', 'cái hộp'],
    ['Y', '/j/', '💛', 'yellow', 'màu vàng'],
    ['Z', '/z/', '🦓', 'zebra', 'ngựa vằn']
  ];

  function renderAlphabetPhonicsHtml() {
    return `
      <div class="alpha-wrap">
        <p class="alpha-sub">${tr('Chạm từng thẻ để nghe phát âm chữ cái &amp; từ ví dụ!', 'Tap any card to hear the letter and example word!')}</p>
        <div class="alpha-grid">
          ${ALPHA_PHONICS.map(([ltr, ipa, ico, wd, vi]) => `
            <button type="button" class="alpha-card" data-alpha-say="${esc(`Letter ${ltr}, ${wd}`)}" aria-label="${esc(`${ltr} ${wd}`)}">
              <span class="alpha-letter">${esc(ltr)}</span>
              <span class="alpha-ipa">${esc(ipa)}</span>
              <span class="alpha-emoji" aria-hidden="true">${ico}</span>
              <span class="alpha-word">${esc(wd)}</span>
              <span class="alpha-vi vi-only">${esc(vi)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function bindAlphabetPhonics(root, speakFn) {
    if (!root || !speakFn) return;
    root.querySelectorAll('[data-alpha-say]').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('.alpha-card.playing').forEach((c) => c.classList.remove('playing'));
        btn.classList.add('playing');
        speakFn(btn.dataset.alphaSay, btn);
        setTimeout(() => btn.classList.remove('playing'), 900);
      });
    });
  }

  /* ---- 8. 60-Track Two-Speaker Listening Lab ---- */
  function renderListeningView(panel, hooks, initialTrackId) {
    stopAutoPlayer();
    hooks.stopAudio();
    document.body.classList.add('home-mode');
    const tracks = window.ENGLISH_LISTENING_PACK || [];
    let levelFilter = 'all';
    let query = '';
    let activeId = initialTrackId || null;
    let showTranscript = false;
    let checkedQuiz = false;
    let userAns = {};
    let playIdx = -1;
    let playStopped = true;

    function stopLines() {
      playStopped = true;
      playIdx = -1;
      hooks.stopAudio();
      panel.querySelectorAll('.listen-line.active-line').forEach((el) => el.classList.remove('active-line'));
    }

    function playTrack(track) {
      stopLines();
      playStopped = false;
      let i = 0;
      function nextLine() {
        if (playStopped || i >= (track.lines || []).length) {
          stopLines();
          return;
        }
        playIdx = i;
        panel.querySelectorAll('.listen-line').forEach((el) => el.classList.remove('active-line'));
        const curEl = panel.querySelector(`.listen-line[data-li="${i}"]`);
        if (curEl) curEl.classList.add('active-line');
        const ln = track.lines[i];
        i++;
        if (hooks.speakPromise) {
          hooks.speakPromise(ln.en, null, ln.role).then(() => { if (!playStopped) setTimeout(nextLine, 260); });
        } else {
          hooks.speak(ln.en);
          const ms = Math.max(1800, Math.min(8000, ln.en.length * 68));
          setTimeout(nextLine, ms);
        }
      }
      nextLine();
    }

    function draw() {
      if (activeId) {
        const track = tracks.find((t) => t.id === activeId);
        if (!track) { activeId = null; return draw(); }
        panel.innerHTML = `
          <div class="studio-wrap">
            <div class="card card-blue">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div style="min-width:0;flex:1;">
                  <span class="badge">${esc(track.level)}</span>
                  <h2 style="margin:6px 0 4px;">🎧 ${esc(track.title)}</h2>
                  <p style="margin:0;color:var(--muted);font-size:13.5px;">${esc(tr(track.contextVi || track.contextEn, track.contextEn))}</p>
                </div>
                <button type="button" class="btn btn-sm" id="ltBackListBtn">${bi('← Danh sách', 'All Tracks')}</button>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                <button type="button" class="btn btn-primary" id="ltPlayAllBtn">▶ ${bi('Nghe toàn bộ hội thoại', 'Play Full Dialogue')}</button>
                <button type="button" class="btn" id="ltStopBtn">⏹ ${bi('Dừng', 'Stop')}</button>
                <button type="button" class="btn ${showTranscript ? 'btn-orange' : ''}" id="ltToggleSubBtn">📝 ${showTranscript ? bi('Ẩn phụ đề', 'Hide Script') : bi('Hiện phụ đề song ngữ', 'Show Script')}</button>
              </div>
            </div>

            ${showTranscript ? `
              <div class="card">
                <h3 style="margin:0 0 10px;">${tr('Phụ đề hội thoại (Bấm từng câu để nghe lẻ)', 'Dialogue Script (Tap any line to listen)')}</h3>
                ${(track.lines || []).map((ln, li) => `
                  <div class="listen-line ${ln.role === 'male' ? 'male' : 'female'} ${playIdx === li ? 'active-line' : ''}" data-li="${li}">
                    <button type="button" class="vp-note-speak" data-speak="${esc(ln.en)}" title="Listen">🔊</button>
                    <div style="min-width:0;flex:1;">
                      <div><strong>${esc(ln.spk)}:</strong> ${esc(ln.en)}</div>
                      <div class="vi-only" style="font-size:13px;color:var(--muted);margin-top:2px;">${esc(ln.vi)}</div>
                    </div>
                  </div>
                `).join('')}
              </div>` : `<div class="card" style="text-align:center;color:var(--muted);font-size:13.5px;">${tr('🙈 Phụ đề đang ẩn để bạn luyện nghe thật! Bấm <strong>Hiện phụ đề song ngữ</strong> khi muốn kiểm tra.', '🙈 Script is hidden for real listening practice! Toggle <strong>Show Script</strong> anytime.')}</div>`}

            <div class="card">
              <h3 style="margin:0 0 10px;">${tr(`Câu hỏi nghe hiểu (${(track.questions || []).length} câu)`, `Listening Quiz (${(track.questions || []).length} Qs)`)}</h3>
              ${(track.questions || []).map((qq, qi) => {
                const uVal = userAns[qi] || '';
                const isOk = checkedQuiz && String(uVal).trim().toLowerCase() === String(qq.ans).trim().toLowerCase();
                return `
                  <div class="listen-q-card">
                    <div style="display:flex;gap:8px;align-items:flex-start;">
                      <span class="badge">${esc(qq.level || track.level)}</span>
                      <div style="font-weight:700;font-size:14.5px;flex:1;">${qi + 1}. ${esc(qq.q)}</div>
                    </div>
                    ${qq.kind === 'mcq' ? `
                      <div style="margin-top:6px;">
                        ${(qq.options || []).map((op) => {
                          const cls = checkedQuiz
                            ? (op.key === qq.ans ? 'correct' : (uVal === op.key ? 'wrong' : ''))
                            : '';
                          return `<label class="listen-opt ${cls}"><input type="radio" name="ltq_${qi}" value="${esc(op.key)}" ${uVal === op.key ? 'checked' : ''} data-qi="${qi}"> <span><strong>${esc(op.key)}.</strong> ${esc(op.text)}</span></label>`;
                        }).join('')}
                      </div>` : `
                      <div style="margin-top:8px;">
                        <input type="text" class="vocab-search" style="width:100%;max-width:340px;" data-gap-qi="${qi}" value="${esc(uVal)}" placeholder="${tr('Gõ đáp án của bạn...', 'Type your answer...')}">
                      </div>`}
                    ${checkedQuiz ? `<div style="margin-top:7px;font-size:13px;color:${isOk ? '#15803D' : '#B91C1C'};">${isOk ? '✅ Chính xác!' : `❌ Đáp án đúng: <strong>${esc(qq.ans)}</strong>`} — <span class="vi-only">${esc(qq.exp || '')}</span></div>` : ''}
                  </div>`;
              }).join('')}
              <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px;">
                <button type="button" class="btn btn-primary" id="ltCheckBtn">✅ ${bi('Chấm điểm', 'Check Answers')}</button>
                <button type="button" class="btn" id="ltResetBtn">🔄 ${bi('Làm lại', 'Reset')}</button>
                ${checkedQuiz ? (() => {
                  let score = 0;
                  (track.questions || []).forEach((qq, qi) => {
                    if (String(userAns[qi] || '').trim().toLowerCase() === String(qq.ans).trim().toLowerCase()) score++;
                  });
                  return `<span class="badge badge-green" style="font-size:14px;">${tr('Điểm:', 'Score:')} ${score} / ${(track.questions || []).length}</span>`;
                })() : ''}
              </div>
            </div>
          </div>
        `;
        document.getElementById('ltBackListBtn').addEventListener('click', () => { stopLines(); activeId = null; checkedQuiz = false; userAns = {}; showTranscript = false; draw(); });
        document.getElementById('ltPlayAllBtn').addEventListener('click', () => playTrack(track));
        document.getElementById('ltStopBtn').addEventListener('click', stopLines);
        document.getElementById('ltToggleSubBtn').addEventListener('click', () => { showTranscript = !showTranscript; draw(); });
        panel.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => hooks.speak(b.dataset.speak, b)));
        panel.querySelectorAll('[data-qi]').forEach((inp) => inp.addEventListener('change', () => { userAns[Number(inp.dataset.qi)] = inp.value; }));
        panel.querySelectorAll('[data-gap-qi]').forEach((inp) => inp.addEventListener('input', () => { userAns[Number(inp.dataset.gapQi)] = inp.value; }));
        document.getElementById('ltCheckBtn').addEventListener('click', () => { checkedQuiz = true; draw(); });
        document.getElementById('ltResetBtn').addEventListener('click', () => { checkedQuiz = false; userAns = {}; draw(); });
        return;
      }

      const levels = ['all', 'A1–A2', 'A2', 'B1', 'B2', 'C1–C2'];
      const q = query.trim().toLowerCase();
      const filtered = tracks.filter((t) => {
        if (levelFilter !== 'all' && t.level !== levelFilter && !(levelFilter === 'B1' && t.level === 'B1–B2')) return false;
        if (!q) return true;
        return `${t.title} ${t.topicKey} ${t.contextVi} ${t.contextEn}`.toLowerCase().includes(q);
      });

      panel.innerHTML = `
        <div class="studio-wrap">
          <div class="card card-blue">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div>
                <h2 style="margin:0 0 4px;">${tr(`🎧 Phòng Luyện Nghe Song Ngữ (${tracks.length} Bài)`, `🎧 Listening Lab (${tracks.length} Tracks)`)}</h2>
                <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Hội thoại 2 giọng đọc kèm 10 câu hỏi trắc nghiệm &amp; điền từ phân cấp (A1 → C2) · Phụ đề ẩn mặc định để luyện nghe thật!', 'Two-speaker dialogues with 10 graded comprehension questions per track.')}</p>
              </div>
              <button type="button" class="btn btn-sm" id="ltHomeBtn">${bi('← Trang chủ', 'Home')}</button>
            </div>
            <div class="vp-tabs" style="margin-top:10px;">
              ${levels.map((lv) => `<button type="button" class="vp-tab ${lv === levelFilter ? 'active' : ''}" data-ltlv="${esc(lv)}">${lv === 'all' ? tr('Tất cả', 'All') : esc(lv)}</button>`).join('')}
            </div>
            <input type="search" id="ltSearchInp" class="vocab-search" style="margin-top:10px;width:100%;" placeholder="${tr('Tìm bài nghe theo chủ đề (vd: present, passive, email, travel, idioms)...', 'Search listening topic...')}" value="${esc(query)}">
          </div>
          <div class="listen-grid">
            ${filtered.map((t) => `
              <button type="button" class="listen-card" data-open-track="${esc(t.id)}">
                <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                  <span class="badge">${esc(t.level)}</span>
                  <span style="font-size:12px;color:var(--muted);font-weight:700;">${(t.questions || []).length} ${tr('câu hỏi', 'Qs')}</span>
                </div>
                <strong style="font-size:15px;color:var(--text);">${esc(t.title)}</strong>
                <span style="font-size:13px;color:var(--muted);line-height:1.4;">${esc(tr(t.contextVi || t.contextEn, t.contextEn))}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
      document.getElementById('ltHomeBtn').addEventListener('click', () => { stopLines(); hooks.onBack(); });
      panel.querySelectorAll('[data-ltlv]').forEach((b) => b.addEventListener('click', () => { levelFilter = b.dataset.ltlv; draw(); }));
      const si = document.getElementById('ltSearchInp');
      if (si) si.addEventListener('input', () => {
        query = si.value; draw();
        const nf = document.getElementById('ltSearchInp');
        if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
      });
      panel.querySelectorAll('[data-open-track]').forEach((b) => b.addEventListener('click', () => {
        activeId = b.dataset.openTrack; showTranscript = false; checkedQuiz = false; userAns = {}; draw();
      }));
    }
    draw();
  }

  window.EFA_STUDIO = {
    recordSrsReview,
    getDueItems,
    getSrsStats,
    stopAutoPlayer,
    renderQuickSwipeView,
    renderAudioPlayerView,
    renderIpaView,
    renderGrammarRefView,
    renderStoriesView,
    renderFundamentalsRefView,
    renderVisualPackView,
    renderVisualPackHtml,
    renderAlphabetPhonicsHtml,
    bindAlphabetPhonics,
    renderListeningView,
    openImgLightbox
  };
})();
