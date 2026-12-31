/* English for Adults — Interactive Course App (Zero-dependency ES6) */
(function () {
  'use strict';

  const STORAGE_KEY = 'english_adults_v1';
  const CATALOG = window.ENGLISH_CATALOG;
  const STAGE_CACHE = window.ENGLISH_STAGES = window.ENGLISH_STAGES || {};
  const PHOTO_CACHE = (() => {
    try { return JSON.parse(sessionStorage.getItem('efa_photo_cache_v1') || '{}'); } catch (_) { return {}; }
  })();
  function savePhotoCache() {
    try { sessionStorage.setItem('efa_photo_cache_v1', JSON.stringify(PHOTO_CACHE)); } catch (_) {}
  }

  const DEFAULT_STATE = {
    lastUnitId: 1,
    completedUnits: {},
    favoriteUnits: {},
    masteredWords: {},
    checkedObjectives: {},
    shadowChecks: {},
    exerciseDrafts: {},
    ttsRate: 1,
    ttsEngine: 'online-us',
    sfxEnabled: true,
    darkMode: false,
    langMode: 'vi',
    streak: 0,
    lastStudyDate: '',
    dismissedVoiceBanner: false
  };

  let state = loadState();
  let activeStageFilter = 1;
  let homeFilter = 'all';
  let currentUnit = null;
  let activeViewFn = null;
  let currentTab = 'learn';
  let currentGame = 'flashcards';
  let vocabCatFilter = 'all';
  let vocabQuery = '';
  let vocabCompactMode = false;
  let vocabMapOpen = true;
  let homeToolsOpen = false;
  let showDiagVi = false;
  let blindListenMode = false;
  let showReadVi = false;
  let learnDeckMode = true;
  let learnCardIdx = 0;
  let readingFocusMode = true;
  let readingSentIdx = 0;
  let activeExPart = 0;
  let exShowAll = false;
  let lastFocusedInput = null;
  let dialoguePlaying = false;
  let dialogueStopFlag = false;
  let speakingBtn = null;

  // Game states
  let fcState = { deck: 'core', dir: 'fi-en', autoAudio: false, queue: [], idx: 0, flipped: false };
  let quizState = { pool: [], idx: 0, score: 0, streak: 0, answered: false, total: 10, finished: false, mode: 'listen' };
  let builderState = { items: [], idx: 0, picked: [], checked: false, ok: false };
  let clozeState = { items: [], idx: 0, checked: false, ok: false, reveal: false };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      return Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), JSON.parse(raw));
    } catch (_) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    updateOverallPill();
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2000);
  }

  /* ================= International / Bilingual Mode & Free EN Dictionary ================= */
  function isEn() { return state.langMode === 'en'; }
  function tr(vi, en) { return isEn() ? en : vi; }
  function bi(vi, en) {
    return isEn() ? en : `${vi} <span class="bi-en">/ ${en}</span>`;
  }
  function biTxt(vi, en) {
    return isEn() ? en : `${vi} / ${en}`;
  }
  function biTab(vi, en) {
    return isEn() ? en : `<span class="bi-vi">${vi}</span><span class="bi-tab-en">${en}</span>`;
  }

  const EN_DEF_CACHE = (() => {
    try { return JSON.parse(sessionStorage.getItem('efa_endef_cache_v1') || '{}'); } catch (_) { return {}; }
  })();
  function saveEnDefCache() {
    try { sessionStorage.setItem('efa_endef_cache_v1', JSON.stringify(EN_DEF_CACHE)); } catch (_) {}
  }

  function cleanDictWord(raw) {
    return String(raw || '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/\/[^/]*\//g, '')
      .replace(/\([^)]*\)/g, '')
      .split(/[\/,;–—]/)[0]
      .replace(/^(to|a|an|the)\s+/i, '')
      .replace(/[?!.:'"]/g, '')
      .trim()
      .toLowerCase();
  }

  function translateUrl(text) {
    const clean = cleanForSpeech(text || '').slice(0, 600);
    return 'https://translate.google.com/?sl=en&tl=auto&text=' + encodeURIComponent(clean) + '&op=translate';
  }

  function translateViToEnUrl(mdText) {
    const clean = String(mdText || '')
      .replace(/\|[-:\s|]+\|/g, ' ')
      .replace(/[|`#*>_]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1400);
    return 'https://translate.google.com/?sl=vi&tl=en&text=' + encodeURIComponent(clean) + '&op=translate';
  }

  async function lookupEnglishDef(rawWord) {
    const key = cleanDictWord(rawWord);
    if (!key) return null;
    if (Object.prototype.hasOwnProperty.call(EN_DEF_CACHE, key)) {
      return EN_DEF_CACHE[key] === 'none' ? null : EN_DEF_CACHE[key];
    }
    try {
      const res = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(key));
      if (!res.ok) {
        EN_DEF_CACHE[key] = 'none';
        saveEnDefCache();
        return null;
      }
      const data = await res.json();
      const entry = Array.isArray(data) ? data[0] : null;
      const meaning = entry && Array.isArray(entry.meanings) ? entry.meanings[0] : null;
      const defObj = meaning && Array.isArray(meaning.definitions) ? meaning.definitions[0] : null;
      if (!defObj || !defObj.definition) {
        EN_DEF_CACHE[key] = 'none';
        saveEnDefCache();
        return null;
      }
      const phonetic = (entry && entry.phonetic) || ((entry && entry.phonetics || []).find(p => p && p.text) || {}).text || '';
      const out = { pos: (meaning && meaning.partOfSpeech) || '', def: defObj.definition, phonetic };
      EN_DEF_CACHE[key] = out;
      saveEnDefCache();
      return out;
    } catch (_) {
      return null;
    }
  }

  async function loadDefIntoBox(word, boxEl, btnEl) {
    if (!boxEl) return;
    boxEl.classList.remove('hidden');
    boxEl.innerHTML = `<span style="color:var(--muted);">Looking up English definition&hellip;</span>`;
    if (btnEl) btnEl.disabled = true;
    const res = await lookupEnglishDef(word);
    if (btnEl) btnEl.disabled = false;
    if (!document.body.contains(boxEl)) return;
    if (res && res.def) {
      boxEl.innerHTML = `${res.pos ? `<span class="en-def-pos">(${esc(res.pos)})</span>` : ''}${esc(res.def)}`;
    } else {
      boxEl.innerHTML = `<span style="color:var(--muted);">Phrase/expression — read the example sentence or tap <strong>🌐 Translate</strong>.</span>`;
    }
  }

  window.EFA_LANG = { isEn, tr, bi, biTxt, biTab, lookupEnglishDef, loadDefIntoBox, translateUrl, translateViToEnUrl };

  function stripMd(str) {
    return String(str || '').replace(/\*\*/g, '').replace(/\*/g, '').trim();
  }

  function cleanForSpeech(str) {
    return String(str || '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/\[([^\]]+)\]/g, '$1')
      .replace(/\s*\([^)]*VT\d[^)]*\)/gi, '')
      .replace(/\s*\(puhek\.\)/gi, '')
      .replace(/\s*\(adv\.\)/gi, '')
      .replace(/\s*\/\s*/g, ', ')
      .replace(/[☐✓→↔·]/g, ' ')
      .replace(/_{3,}/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* ================= Gender-Matched English TTS Engine ================= */
  let fiVoice = null;
  let voiceBank = { usMale: null, usFemale: null, ukMale: null, ukFemale: null, anyMale: null, anyFemale: null, fallback: null };
  let activeAudio = null;
  let activeUtterance = null;
  let speakSeqId = 0;

  const MALE_VOICE_RX = /\b(guy|christopher|andrew|brian|eric|ryan|thomas|davis|roger|steffan|tony|jason|brandon|jacob|david|mark|daniel|alex|aaron|george|oliver|fred|alfie|arthur|elliot|gordon|liam|nathan|male)\b/i;
  const FEMALE_VOICE_RX = /\b(aria|jenny|ana|ava|emma|michelle|nancy|sara|cora|elizabeth|jane|libby|sonia|maisie|zira|samantha|karen|hazel|susan|moira|victoria|kate|serena|tessa|fiona|veena|female)\b/i;
  const MALE_SPEAKER_RX = /\b(daniel|kevin|thomas|henry|liam|david|ben|luke|paul|owen|alex|mark|ryan|connor|nathan|harry|tyler|ethan|victor|marcus|john|james|michael|robert|peter|jack|sam|tom|mr\.?|sir|dad|father|brother|uncle|grandpa|grandfather|waiter|husband|boy|man|he|him|his)\b/i;
  const FEMALE_SPEAKER_RX = /\b(emma|claire|olivia|maya|tessa|chloe|sophie|natalie|rachel|grace|hannah|helen|tina|nina|anna|sarah|alice|mary|julia|lisa|kate|amy|laura|ms\.?|mrs\.?|miss|mom|mother|sister|aunt|grandma|grandmother|waitress|wife|girl|woman|she|her|hers)\b/i;

  function inferGender(speaker, text) {
    const sp = String(speaker || '').trim();
    if (sp) {
      if (FEMALE_SPEAKER_RX.test(sp) && !MALE_SPEAKER_RX.test(sp)) return 'female';
      if (MALE_SPEAKER_RX.test(sp) && !FEMALE_SPEAKER_RX.test(sp)) return 'male';
      const firstSp = sp.split(/[\s(]/)[0];
      if (FEMALE_SPEAKER_RX.test(firstSp)) return 'female';
      if (MALE_SPEAKER_RX.test(firstSp)) return 'male';
    }
    const tx = String(text || '');
    const lead = tx.slice(0, 60);
    if (/^\s*(?:mr\.|sir|dad|father|daniel|kevin|thomas|henry|liam|david|ben|luke|paul|owen|mark|ryan|connor|nathan|harry|tyler|ethan|victor|marcus|john|james|peter|tom)\b/i.test(lead)) return 'male';
    if (/^\s*(?:ms\.|mrs\.|miss|mom|mother|emma|claire|olivia|maya|tessa|chloe|sophie|natalie|rachel|grace|hannah|helen|tina|nina|anna|sarah|alice|mary|julia|lisa|kate|amy|laura)\b/i.test(lead)) return 'female';
    const mPron = (tx.match(/\b(he|him|his)\b/gi) || []).length;
    const fPron = (tx.match(/\b(she|her|hers)\b/gi) || []).length;
    if (mPron > fPron && mPron > 0) return 'male';
    if (fPron > mPron && fPron > 0) return 'female';
    return 'female';
  }

  function pickVoice(list, rx) {
    return list.find(v => /natural|neural|online/i.test(v.name) && rx.test(v.name)) ||
           list.find(v => rx.test(v.name)) || null;
  }

  function detectVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length === 0) return;
    const enAll = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith('en'));
    const enUs = enAll.filter(v => v.lang.toLowerCase() === 'en-us');
    const enGb = enAll.filter(v => v.lang.toLowerCase() === 'en-gb');
    voiceBank = {
      usMale: pickVoice(enUs, MALE_VOICE_RX),
      usFemale: pickVoice(enUs, FEMALE_VOICE_RX),
      ukMale: pickVoice(enGb, MALE_VOICE_RX),
      ukFemale: pickVoice(enGb, FEMALE_VOICE_RX),
      anyMale: pickVoice(enAll, MALE_VOICE_RX),
      anyFemale: pickVoice(enAll, FEMALE_VOICE_RX),
      fallback: enUs.find(v => /natural|neural|online/i.test(v.name)) || enUs[0] || enAll[0] || null
    };
    fiVoice = voiceBank.usFemale || voiceBank.fallback;
  }

  function chooseBestDeviceVoice(gender) {
    const isUk = state.ttsEngine === 'online-uk';
    if (gender === 'male') {
      const v = isUk
        ? (voiceBank.ukMale || voiceBank.usMale || voiceBank.anyMale)
        : (voiceBank.usMale || voiceBank.ukMale || voiceBank.anyMale);
      return { voice: v || voiceBank.fallback, needsPitchDrop: !v };
    }
    const v = isUk
      ? (voiceBank.ukFemale || voiceBank.usFemale || voiceBank.anyFemale)
      : (voiceBank.usFemale || voiceBank.ukFemale || voiceBank.anyFemale);
    return { voice: v || voiceBank.fallback, needsPitchDrop: false };
  }

  if ('speechSynthesis' in window) {
    detectVoices();
    window.speechSynthesis.onvoiceschanged = detectVoices;
  }

  function showVoiceBannerIfNeeded() {
    const banner = document.getElementById('voiceBanner');
    if (!banner) return;
    if (!fiVoice && !state.dismissedVoiceBanner) banner.classList.remove('hidden');
  }

  function splitIntoChunks(text, maxLen) {
    maxLen = maxLen || 170;
    const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];
    if (cleaned.length <= maxLen) return [cleaned];

    const sentences = cleaned.match(/[^.!?;]+[.!?;]*/g) || [cleaned];
    const chunks = [];
    let current = '';

    for (let i = 0; i < sentences.length; i++) {
      const part = sentences[i].trim();
      if (!part) continue;
      if ((current ? current + ' ' + part : part).length <= maxLen) {
        current = current ? current + ' ' + part : part;
        continue;
      }
      if (current) {
        chunks.push(current);
        current = '';
      }
      if (part.length <= maxLen) {
        current = part;
      } else {
        // Split very long sentence at commas or spaces
        const subParts = part.split(/([,–—]\s+)/);
        let subBuf = '';
        for (let j = 0; j < subParts.length; j++) {
          const piece = subParts[j];
          if ((subBuf + piece).length <= maxLen) {
            subBuf += piece;
          } else {
            if (subBuf.trim()) chunks.push(subBuf.trim());
            if (piece.length <= maxLen) {
              subBuf = piece;
            } else {
              const words = piece.split(/\s+/);
              subBuf = '';
              for (let k = 0; k < words.length; k++) {
                const w = words[k];
                if (!w) continue;
                if ((subBuf ? subBuf + ' ' + w : w).length <= maxLen) {
                  subBuf = subBuf ? subBuf + ' ' + w : w;
                } else {
                  if (subBuf) chunks.push(subBuf);
                  subBuf = w;
                }
              }
            }
          }
        }
        if (subBuf.trim()) current = subBuf.trim();
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  function clearSpeakingUi(btn) {
    if (btn) btn.classList.remove('speaking');
    if (speakingBtn && (!btn || speakingBtn === btn)) {
      speakingBtn.classList.remove('speaking');
      speakingBtn = null;
    }
  }

  function stopSpeaking() {
    speakSeqId++;
    dialogueStopFlag = true;
    dialoguePlaying = false;
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
        activeAudio.src = '';
      } catch (_) {}
      activeAudio = null;
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    activeUtterance = null;
    if (speakingBtn) {
      speakingBtn.classList.remove('speaking');
      speakingBtn = null;
    }
    document.querySelectorAll('.bubble.speaking').forEach(b => b.classList.remove('speaking'));
    const playBtn = document.getElementById('playFullDialogueBtn');
    const stopBtn = document.getElementById('stopDialogueBtn');
    if (playBtn) playBtn.classList.remove('hidden');
    if (stopBtn) stopBtn.classList.add('hidden');
  }

  function speakWithDeviceVoice(chunks, btn, seqId, onEnd, gender) {
    if (!('speechSynthesis' in window)) {
      clearSpeakingUi(btn);
      showVoiceBannerIfNeeded();
      showToast('Speech synthesis is not supported in this browser.');
      if (onEnd) onEnd();
      return;
    }
    if (!fiVoice) detectVoices();
    const chosen = chooseBestDeviceVoice(gender || 'female');
    if (!chosen.voice) {
      showVoiceBannerIfNeeded();
      showToast('No English device voice found — try Online US/UK.');
    }

    let idx = 0;
    function finish() {
      if (seqId !== speakSeqId) return;
      activeUtterance = null;
      clearSpeakingUi(btn);
      if (onEnd) onEnd();
    }

    function playNext() {
      if (seqId !== speakSeqId) return;
      if (idx >= chunks.length) {
        finish();
        return;
      }
      const chunk = chunks[idx++];
      const utter = new SpeechSynthesisUtterance(chunk);
      utter.lang = (state.ttsEngine === 'online-uk') ? 'en-GB' : 'en-US';
      utter.rate = parseFloat(state.ttsRate) || 1;
      utter.pitch = chosen.needsPitchDrop ? 0.86 : 1;
      if (chosen.voice) utter.voice = chosen.voice;
      activeUtterance = utter;

      utter.onend = () => {
        if (seqId !== speakSeqId) return;
        playNext();
      };
      utter.onerror = () => {
        if (seqId !== speakSeqId) return;
        finish();
      };
      try {
        window.speechSynthesis.resume();
        window.speechSynthesis.speak(utter);
      } catch (_) {
        finish();
      }
    }

    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        setTimeout(() => {
          if (seqId === speakSeqId) playNext();
        }, 30);
        return;
      }
    } catch (_) {}
    playNext();
  }

  function speakWithOnlineAudio(chunks, btn, seqId, onEnd) {
    let idx = 0;

    function finish() {
      if (seqId !== speakSeqId) return;
      activeAudio = null;
      clearSpeakingUi(btn);
      if (onEnd) onEnd();
    }

    function playNext() {
      if (seqId !== speakSeqId) return;
      if (idx >= chunks.length) {
        finish();
        return;
      }
      const chunk = chunks[idx++];
      const tl = (state.ttsEngine === 'online-uk') ? 'en-GB' : 'en';
      const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=' + tl + '&q=' + encodeURIComponent(chunk);
      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = url;
      try {
        audio.playbackRate = parseFloat(state.ttsRate) || 1;
      } catch (_) {}
      activeAudio = audio;

      audio.onended = () => {
        if (seqId !== speakSeqId) return;
        playNext();
      };
      audio.onerror = () => {
        if (seqId !== speakSeqId) return;
        activeAudio = null;
        // Fall back to device voice automatically if online audio fails (e.g. offline)
        const remaining = chunks.slice(Math.max(0, idx - 1));
        if (!fiVoice) showVoiceBannerIfNeeded();
        speakWithDeviceVoice(remaining, btn, seqId, onEnd);
      };

      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          if (seqId !== speakSeqId) return;
          // Autoplay block or decode failure -> fallback to device voice
          if (err && err.name === 'AbortError') return;
          activeAudio = null;
          const remaining = chunks.slice(Math.max(0, idx - 1));
          if (!fiVoice) showVoiceBannerIfNeeded();
          speakWithDeviceVoice(remaining, btn, seqId, onEnd);
        });
      }
    }

    playNext();
  }

  function speakFi(text, btn, onEnd, keepDialogueState, genderHint) {
    const clean = cleanForSpeech(text);
    if (!clean) { if (onEnd) onEnd(); return; }
    const chunks = splitIntoChunks(clean, 170);
    if (!chunks.length) { if (onEnd) onEnd(); return; }

    // Cancel prior audio cleanly
    const prevSeq = ++speakSeqId;
    if (!keepDialogueState) {
      dialogueStopFlag = true;
      dialoguePlaying = false;
      document.querySelectorAll('.bubble.speaking').forEach(b => b.classList.remove('speaking'));
      const playBtn = document.getElementById('playFullDialogueBtn');
      const stopBtn = document.getElementById('stopDialogueBtn');
      if (playBtn) playBtn.classList.remove('hidden');
      if (stopBtn) stopBtn.classList.add('hidden');
    }
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
        activeAudio.src = '';
      } catch (_) {}
      activeAudio = null;
    }
    if (speakingBtn) speakingBtn.classList.remove('speaking');
    if (btn) {
      speakingBtn = btn;
      btn.classList.add('speaking');
    }

    if (!fiVoice) detectVoices();
    const gender = genderHint || inferGender('', clean);
    const mode = state.ttsEngine || 'online-us';
    const hasMaleVoice = !!(voiceBank.usMale || voiceBank.ukMale || voiceBank.anyMale);
    // Use real device male voice whenever the speaker/subject is male (Online Google TTS is female-only)
    if (mode === 'device' || (gender === 'male' && hasMaleVoice)) {
      speakWithDeviceVoice(chunks, btn, prevSeq, onEnd, gender);
    } else {
      speakWithOnlineAudio(chunks, btn, prevSeq, onEnd);
    }
  }

  /* ================= Gentle Web Audio SFX & Daily Streak ================= */
  let sfxCtx = null;
  function playTone(kind) {
    if (state.sfxEnabled === false) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!sfxCtx) sfxCtx = new AC();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const now = sfxCtx.currentTime;
      const play = (freq, start, dur, vol, type) => {
        const osc = sfxCtx.createOscillator();
        const gain = sfxCtx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(vol, now + start);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(sfxCtx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur);
      };
      if (kind === 'ok') { play(523.25, 0, 0.14, 0.08); play(659.25, 0.07, 0.2, 0.08); }
      else if (kind === 'err') { play(220, 0, 0.16, 0.06, 'triangle'); }
      else if (kind === 'done') { play(523.25, 0, 0.15, 0.08); play(659.25, 0.1, 0.15, 0.08); play(783.99, 0.2, 0.28, 0.09); }
    } catch (_) {}
  }

  function recordStudyActivity() {
    const d = new Date();
    const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (state.lastStudyDate === today) return;
    const y = new Date(d.getTime() - 86400000);
    const yesterday = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    state.streak = (state.lastStudyDate === yesterday) ? ((state.streak || 0) + 1) : 1;
    state.lastStudyDate = today;
    saveState();
  }

  function splitSentencesForReading(paragraph) {
    const txt = String(paragraph || '').trim();
    if (!txt) return [];
    const safe = txt.replace(/\b(Mr|Mrs|Ms|Dr|St|vs|e\.g|i\.e|a\.m|p\.m|U\.S|U\.K)\./gi, '$1\u0000');
    const parts = safe.match(/[^.!?]+[.!?]+["'”’)]*|[^.!?]+$/g) || [safe];
    return parts.map(p => p.replace(/\u0000/g, '.').trim()).filter(Boolean);
  }

  let activeRec = null;
  let activeRecUrl = '';
  let activeRecStream = null;
  function stopRecording() {
    if (activeRec && activeRec.state !== 'inactive') {
      try { activeRec.stop(); } catch (_) {}
    }
    if (activeRecStream) {
      activeRecStream.getTracks().forEach(tr => tr.stop());
      activeRecStream = null;
    }
    activeRec = null;
  }

  function playDialogueSequence(turns, roleSpeaker) {
    if (!turns || !turns.length) return;
    stopSpeaking();
    dialogueStopFlag = false;
    dialoguePlaying = true;
    const playBtn = document.getElementById('playFullDialogueBtn');
    const stopBtn = document.getElementById('stopDialogueBtn');
    if (playBtn) playBtn.classList.remove('hidden');
    if (stopBtn) stopBtn.classList.remove('hidden');

    let i = 0;
    function clearTurnUi() {
      document.querySelectorAll('.bubble.speaking').forEach(b => b.classList.remove('speaking'));
      document.querySelectorAll('.role-continue-bar').forEach(el => el.remove());
    }
    function next() {
      if (dialogueStopFlag || i >= turns.length) {
        dialoguePlaying = false;
        clearTurnUi();
        if (playBtn) playBtn.classList.remove('hidden');
        if (stopBtn) stopBtn.classList.add('hidden');
        return;
      }
      clearTurnUi();
      const turn = turns[i];
      const bubble = document.querySelector(`.bubble[data-turn="${i}"]`);
      if (bubble) {
        bubble.classList.add('speaking');
        bubble.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      const isUserTurn = roleSpeaker && roleSpeaker !== 'all' && turn.speaker === roleSpeaker;
      i++;
      if (isUserTurn && bubble) {
        const bar = document.createElement('div');
        bar.className = 'role-continue-bar';
        bar.innerHTML = '<span>🎤 <strong>Lượt của bạn!</strong> Hãy đọc to câu này rồi bấm</span><button type="button" class="btn btn-sm btn-primary">Tiếp tục →</button>';
        bar.querySelector('button').addEventListener('click', () => {
          bar.remove();
          if (!dialogueStopFlag) next();
        });
        bubble.appendChild(bar);
        playTone('ok');
        return;
      }
      speakFi(turn.text, null, () => {
        if (!dialogueStopFlag) setTimeout(next, 240);
      }, true, inferGender(turn.speaker, turn.text));
    }
    next();
  }

  function playReadingHighlighted(spans, btn) {
    if (!spans || !spans.length) return;
    stopSpeaking();
    dialogueStopFlag = false;
    let idx = 0;
    function finish() {
      spans.forEach(s => s.classList.remove('speaking'));
      clearSpeakingUi(btn);
    }
    function next() {
      if (dialogueStopFlag || idx >= spans.length) { finish(); return; }
      spans.forEach(s => s.classList.remove('speaking'));
      const sp = spans[idx++];
      sp.classList.add('speaking');
      sp.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      speakFi(sp.dataset.sent || sp.textContent, btn, () => {
        if (!dialogueStopFlag) setTimeout(next, 220);
      }, true);
    }
    next();
  }

  /* ================= Zero-Credit Semantic Picture Mapper ================= */
  const VISUAL_RULES = [
    // Greetings & people
    [/\b(morning|sunrise|dawn)\b/i, '🌅', '#FEF3C7'],
    [/\b(good night|sleep|bed|pillow|dream)\b/i, '🌙', '#E0E7FF'],
    [/\b(evening|sunset|dusk)\b/i, '🌆', '#FFEDD5'],
    [/\b(hello|hi|bye|greeting|greet|welcome|goodbye|farewell)\b/i, '👋', '#DBEAFE'],
    [/\b(thank|thanks|grateful|gratitude|appreciat)\b/i, '💐', '#DCFCE7'],
    [/\b(sorry|excuse|apolog)\b/i, '🕊️', '#FEF9C3'],
    [/\b(nice to meet|introduce|handshake|agree|deal|contract|negotiate|partner)\b/i, '🤝', '#DBEAFE'],
    [/\b(yes|correct|right|true|approve|accept|confirm|check|ready)\b/i, '✅', '#DCFCE7'],
    [/\b(no|not|wrong|false|deny|refuse|forbid|ban|avoid|cancel)\b/i, '⛔', '#FEE2E2'],
    [/\b(i am|me|myself|person|individual|self)\b/i, '🌟', '#EFF6FF'],
    [/\b(you|your)\b/i, '👉', '#EFF6FF'],
    [/\b(family|parents|household)\b/i, '👨‍👩‍👧‍👦', '#FCE7F3'],
    [/\b(mother|mom|mama)\b/i, '👩', '#FCE7F3'],
    [/\b(father|dad|papa)\b/i, '👨', '#DBEAFE'],
    [/\b(baby|infant|child|kid|son|daughter)\b/i, '🧒', '#FEF3C7'],
    [/\b(grandma|grandmother|grandpa|grandfather|elderly|senior|pension)\b/i, '🧓', '#F3E8FF'],
    [/\b(woman|lady|female|she|sister|wife)\b/i, '👩', '#FCE7F3'],
    [/\b(man|gentleman|male|brother|husband)\b/i, '👨', '#DBEAFE'],
    [/\b(married|wedding|bride|spouse|love|romantic|couple)\b/i, '💍', '#FCE7F3'],
    [/\b(single|alone|independent)\b/i, '🧑', '#F1F5F9'],
    [/\b(friend|buddy|pal|colleague|coworker|neighbor|team|group|they|people|crowd)\b/i, '👥', '#E0F2FE'],
    [/\b(teacher|professor|tutor|lecture|educat|course|lesson|class)\b/i, '🧑‍🏫', '#DBEAFE'],
    [/\b(student|learner|pupil|intern|trainee|graduate)\b/i, '🧑‍🎓', '#E0E7FF'],
    [/\b(doctor|physician|surgeon|clinic|patient)\b/i, '🧑‍⚕️', '#DCFCE7'],
    [/\b(nurse|caregiver|healthcare|hospital|health|medicine|pharmacy|pill|vaccine)\b/i, '🏥', '#DCFCE7'],
    [/\b(engineer|architect|mechanic|technician|construct|build|repair|tool)\b/i, '👷', '#FFEDD5'],
    [/\b(chef|cook|baker|kitchen|recipe)\b/i, '🧑‍🍳', '#FEF3C7'],
    [/\b(police|officer|security|law|court|judge|legal|crime|prison|rights)\b/i, '⚖️', '#E0E7FF'],
    [/\b(manager|boss|director|leader|supervisor|executive|ceo|president|minister)\b/i, '🧑‍💼', '#DBEAFE'],
    [/\b(artist|painter|draw|design|art|museum|gallery|exhibit)\b/i, '🎨', '#FCE7F3'],
    [/\b(music|song|sing|concert|instrument|guitar|piano|radio)\b/i, '🎵', '#F3E8FF'],
    [/\b(movie|film|cinema|actor|theater|drama|show|stage)\b/i, '🎬', '#FCE7F3'],
    [/\b(sport|run|jog|swim|ski|hockey|football|soccer|gym|exercise|fitness|match|game)\b/i, '🏃', '#DCFCE7'],
    [/\b(bath|shower|spa|relax|wellness|towel|soap)\b/i, '🛁', '#FFEDD5'],
    // Food & drink
    [/\b(coffee|espresso|latte|cafe|café|break)\b/i, '☕', '#FFEDD5'],
    [/\b(tea|cup|mug|hot drink)\b/i, '🍵', '#DCFCE7'],
    [/\b(water|drink|glass|bottle|hydrate|thirst)\b/i, '💧', '#E0F2FE'],
    [/\b(milk|dairy|cheese|yogurt|butter|cream)\b/i, '🥛', '#F8FAFC'],
    [/\b(bread|loaf|rye|bun|pastry|bake|bakery|toast|sandwich)\b/i, '🍞', '#FEF3C7'],
    [/\b(soup|stew|bowl|porridge|oatmeal|meal|lunch|dinner|breakfast|food|eat|dish|menu|restaurant)\b/i, '🍲', '#FFEDD5'],
    [/\b(fish|salmon|herring|seafood)\b/i, '🐟', '#E0F2FE'],
    [/\b(meat|chicken|beef|pork|sausage|steak)\b/i, '🍗', '#FEE2E2'],
    [/\b(apple|fruit|berry|blueberry|lingonberry|strawberry|orange|banana)\b/i, '🫐', '#EDE9FE'],
    [/\b(vegetable|salad|carrot|potato|tomato|cucumber|onion|plant|vegan|organic)\b/i, '🥗', '#DCFCE7'],
    [/\b(cake|sweet|sugar|chocolate|dessert|ice cream|cookie|candy)\b/i, '🍰', '#FCE7F3'],
    [/\b(beer|wine|alcohol|bar|pub|party|celebrat)\b/i, '🥂', '#FEF3C7'],
    // Places, housing & objects
    [/\b(home|house|apartment|flat|housing|roof|building|residence|room|floor)\b/i, '🏠', '#DBEAFE'],
    [/\b(office|workplace|desk|company|firm|business|industry|factory|corporate)\b/i, '🏢', '#E0E7FF'],
    [/\b(city|town|urban|district|neighborhood|street|road|avenue|downtown)\b/i, '🏙️', '#E0F2FE'],
    [/\b(shop|store|market|supermarket|buy|sell|shopping|price|pay|receipt|cashier|customer|client|giá|mua)\b/i, '🛒', '#FEF3C7'],
    [/\b(money|dollar|cent|coin|bill|salary|wage|tax|bank|loan|debt|budget|cost|expense|economy|finance|invest|profit|fund|tiền|ngân hàng)\b/i, '💵', '#DCFCE7'],
    [/\b(hotel|cabin|cottage|stay|rent|lease|key|door|window|lock|thuê|chìa khóa)\b/i, '🔑', '#FEF9C3'],
    [/\b(furniture|chair|table|sofa|couch|lamp|mirror|kitchen|bathroom|balcony)\b/i, '🛋️', '#FFEDD5'],
    [/\b(clothes|shirt|coat|jacket|dress|shoe|boot|hat|scarf|glove|wear|fashion|laundry)\b/i, '🧥', '#FCE7F3'],
    [/\b(book|novel|dictionary|read|library|page|story|literature|author|chapter|text)\b/i, '📚', '#DBEAFE'],
    [/\b(pen|pencil|write|essay|paper|note|notebook|letter|diary|draft|edit)\b/i, '✍️', '#E0E7FF'],
    [/\b(email|mail|message|chat|inbox|address|envelope|post|stamp|package)\b/i, '✉️', '#E0F2FE'],
    [/\b(phone|call|mobile|smartphone|app|screen|signal|contact)\b/i, '📱', '#DBEAFE'],
    [/\b(computer|laptop|internet|web|online|digital|software|data|code|tech|cyber|ai|algorithm)\b/i, '💻', '#E0E7FF'],
    // Transport & travel
    [/\b(bus|stop|commute|shuttle)\b/i, '🚌', '#FEF3C7'],
    [/\b(train|tram|metro|subway|rail|station|platform)\b/i, '🚆', '#DCFCE7'],
    [/\b(car|drive|driver|parking|taxi|traffic|fuel|license|garage)\b/i, '🚗', '#FEE2E2'],
    [/\b(bike|bicycle|cycle)\b/i, '🚲', '#DCFCE7'],
    [/\b(plane|flight|airport|fly|travel|trip|journey|tour|luggage|passport|customs|border)\b/i, '✈️', '#E0F2FE'],
    [/\b(ship|boat|ferry|harbor|port|sail)\b/i, '⛴️', '#DBEAFE'],
    [/\b(map|direction|north|south|east|west|location|place|here|there|abroad|country|border|origin|world|global|international)\b/i, '🗺️', '#DCFCE7'],
    // Nature & weather
    [/\b(forest|tree|wood|pine|birch|nature|park|garden|green)\b/i, '🌲', '#DCFCE7'],
    [/\b(flower|rose|bloom|plant|leaf)\b/i, '🌸', '#FCE7F3'],
    [/\b(lake|river|sea|ocean|water|beach|shore|island|bridge)\b/i, '🌊', '#E0F2FE'],
    [/\b(snow|winter|ice|cold|freeze|frost|ski)\b/i, '❄️', '#E0F2FE'],
    [/\b(rain|storm|cloud|umbrella|wet|weather|climate|wind|breeze)\b/i, '🌧️', '#DBEAFE'],
    [/\b(sun|summer|warm|hot|bright|light|spring|autumn|fall|season)\b/i, '☀️', '#FEF3C7'],
    [/\b(fire|flame|burn|heat|warmth|energy|power|electric)\b/i, '🔥', '#FFEDD5'],
    [/\b(animal|dog|cat|bird|bear|wolf|reindeer|elk|moose|pet|wildlife)\b/i, '🦌', '#FFEDD5'],
    [/\b(recycle|waste|plastic|emission|carbon|pollution|sustain|ecology|environment|green)\b/i, '♻️', '#DCFCE7'],
    // Time & numbers
    [/\b(time|clock|hour|minute|second|o'clock|late|early|schedule|deadline|duration)\b/i, '⏰', '#FEF3C7'],
    [/\b(day|today|tomorrow|yesterday|week|month|year|date|calendar|monday|tuesday|wednesday|thursday|friday|saturday|sunday|holiday|annual)\b/i, '📅', '#DBEAFE'],
    [/\b(number|count|zero|one|two|three|four|five|ten|hundred|thousand|percent|statistic|average|data|chart|graph|measure|figure)\b/i, '📊', '#E0E7FF'],
    // Communication, thought, emotions
    [/\b(speak|talk|say|tell|ask|answer|reply|question|dialogue|discuss|debate|chat|voice|speech|pronounc|vowel|consonant|syllable|letter|word|language|english|bilingual|multilingual|translate|register|dialect|nói|hỏi)\b/i, '💬', '#DBEAFE'],
    [/\b(listen|hear|audio|ear|sound|noise|quiet|silence|calm)\b/i, '👂', '#E0F2FE'],
    [/\b(eye|see|look|watch|view|visible|observe|notice|focus|attention|perspective|vision)\b/i, '👁️', '#F3E8FF'],
    [/\b(happy|glad|joy|cheerful|smile|fun|enjoy|pleasant|nice|wonderful|great|good|fantastic|proud|celebrat)\b/i, '🌈', '#DCFCE7'],
    [/\b(sad|cry|grief|sorry|lonely|disappoint|regret|worry|anxious|fear|afraid|stress|tired|exhaust|burnout|sick|pain|hurt|ill|fever|headache)\b/i, '🌧️', '#FEE2E2'],
    [/\b(angry|mad|upset|frustrat|conflict|argue|problem|crisis|risk|danger|error|mistake|fail|trap)\b/i, '⚠️', '#FFEDD5'],
    [/\b(busy|hurry|fast|quick|rush|urgent|active|hardworking|effort|work)\b/i, '⚡', '#FEF3C7'],
    [/\b(idea|think|thought|mind|brain|know|understand|learn|study|memory|insight|wisdom|logic|reason|reflect|concept|theory|hypothesis|research|science|academic)\b/i, '💡', '#FEF9C3'],
    [/\b(goal|target|plan|strategy|project|step|progress|achieve|success|mastery|trophy|award|certificate|capstone|portfolio|exam|test|score|grade)\b/i, '🎯', '#DBEAFE'],
    [/\b(government|parliament|policy|election|vote|democracy|citizen|society|public|state|nation|reform|municipality|council|welfare|union|tax)\b/i, '🏛️', '#E0E7FF'],
    [/\b(news|media|newspaper|journal|press|article|report|publish|source|cite|reference|archive|review)\b/i, '📰', '#F1F5F9'],
    [/\b(culture|tradition|history|heritage|myth|festival|flag|custom|văn hóa|truyền thống)\b/i, '🌍', '#DBEAFE'],
    [/\b(law|legal|contract|clause|liability|statute|tuân thủ|pháp lý|hợp đồng)\b/i, '⚖️', '#E0E7FF'],
    [/\b(clothes|shirt|pants|jacket|shoes|hat|mặc áo|mặc đồ|trang phục|áo|quần)\b/i, '👕', '#FCE7F3'],
    [/\b(travel|passport|luggage|airport|hộ chiếu|hành lý)\b/i, '🧳', '#E0F2FE'],
    [/\b(health|fever|medicine|thuốc|bệnh|sức khỏe)\b/i, '🩺', '#DCFCE7'],
    [/\b(although|even though|though|despite|in spite|however|nevertheless|nonetheless|whereas|yet|tuy nhiên|bất chấp)\b/i, '🔀', '#F3E8FF'],
    [/\b(because|since|due to|owing to|therefore|consequently|as a result|thus|nguyên nhân|kết quả|vì vậy)\b/i, '🔗', '#DBEAFE'],
    [/\b(moreover|furthermore|besides|in addition|additionally|apart from|also|bổ sung|ngoài ra)\b/i, '➕', '#DCFCE7'],
    [/\b(unless|provided|as long as|so that|in order to|in case|otherwise|điều kiện|mục đích|trừ khi)\b/i, '🧭', '#FEF9C3'],
    [/\b(corner|intersection|crossroad|góc đường|ngã tư)\b/i, '📍', '#FFE4E6'],
    [/\b(shelf|rack|cabinet|drawer|cái kệ|ngăn kéo)\b/i, '🗄️', '#FEF3C7'],
    [/\b(clock|wait|stay|continue|forever|always|still|already|again|repeat|daily|routine)\b/i, '🔄', '#E0F2FE'],
    [/\b(big|large|huge|tall|long|broad|wide|grow|increase|expand|rise|strong|power)\b/i, '📈', '#DCFCE7'],
    [/\b(small|tiny|little|short|narrow|drop|decrease|reduce|weak|limit|rare|few)\b/i, '📉', '#FEE2E2'],
    [/\b(new|fresh|modern|innovat|start|begin|create|open)\b/i, '✨', '#FEF3C7'],
    [/\b(old|ancient|past|classic|close|end|finish|final|complete|conclusion)\b/i, '🏁', '#F1F5F9'],
    [/\b(compare|contrast|balance|equal|differ|same|both|either|synthesis|connect|link|relation|between|dialogue)\b/i, '🔀', '#F3E8FF']
  ];

  const FALLBACK_BG = ['#EFF6FF', '#F0FDF4', '#FFF7ED', '#F5F3FF', '#ECFEFF', '#FEF9C3', '#FFE4E6', '#E0E7FF'];
  const CUTE_FALLBACK_ICONS = [
    '✨', '🔖', '💎', '🧭', '📌', '🌿', '🔮', '📎', '🪶', '🏷️', '🧩', '🎈',
    '⭐', '🎀', '🍀', '🔔', '🪴', '🧸', '🎨', '📘', '🪁', '🌙', '🌸', '💡',
    '🪄', '🎯', '🪐', '🔑', '📚', '🏆', '🌈', '🍃', '🐚', '🦋', '🕊️', '🌻',
    '🎵', '🕯️', '☕', '🍵', '🧁', '🍊', '🍓', '🥑', '🚲', '⛵', '🏰', '🌋',
    '⛰️', '🌲', '🌵', '🍁', '❄️', '⚡', '🔥', '💧', '🔭', '🔬', '🧪', '⚙️',
    '🛠️', '📏', '📐', '✏️', '🖊️', '📒', '📂', '🗂️', '🧭', '🗺️', '🕰️', '⏳'
  ];

  function renderPublicSignSvg(word) {
    const k = String(word || '').toLowerCase().trim();
    const s = (bg, inner) => `<svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label="${esc(word)}" style="display:block;border-radius:10px;background:${bg};">${inner}</svg>`;
    if (k.includes('authorized personnel')) return s('#FEE2E2', '<circle cx="32" cy="32" r="24" fill="#DC2626"/><rect x="14" y="27" width="36" height="10" rx="3" fill="#FFF"/>');
    if (k.includes('out of order')) return s('#FEF3C7', '<polygon points="32,8 58,54 6,54" fill="#FBBF24" stroke="#92400E" stroke-width="3" stroke-linejoin="round"/><rect x="29" y="23" width="6" height="16" rx="3" fill="#1F2937"/><circle cx="32" cy="46" r="3.5" fill="#1F2937"/>');
    if (k.includes('keep clear')) return s('#FEE2E2', '<rect x="8" y="18" width="48" height="28" rx="6" fill="#DC2626"/><rect x="12" y="22" width="40" height="20" rx="4" fill="#FFF"/><text x="32" y="36" text-anchor="middle" font-size="10.5" font-weight="900" fill="#DC2626">CLEAR</text>');
    if (k.includes('mind the gap')) return s('#FEF9C3', '<polygon points="32,9 57,53 7,53" fill="#FACC15" stroke="#1F2937" stroke-width="3" stroke-linejoin="round"/><rect x="14" y="42" width="14" height="5" fill="#1F2937"/><rect x="36" y="42" width="14" height="5" fill="#1F2937"/><path d="M29 22l4 10-5 7" stroke="#1F2937" stroke-width="3" fill="none" stroke-linecap="round"/>');
    if (k.includes('do not disturb')) return s('#DBEAFE', '<path d="M26 10h12c3 0 5 2 5 5v4H21v-4c0-3 2-5 5-5z" fill="#1D4ED8"/><rect x="18" y="19" width="28" height="35" rx="7" fill="#2563EB"/><circle cx="32" cy="36" r="9" fill="#FFF"/><rect x="26" y="34" width="12" height="4" rx="2" fill="#DC2626"/>');
    if (k.includes('emergency exit')) return s('#DCFCE7', '<rect x="8" y="12" width="48" height="40" rx="7" fill="#15803D"/><rect x="22" y="18" width="20" height="28" rx="2" fill="#FFF"/><path d="M35 32h11m-4-4l4 4-4 4" stroke="#15803D" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="26" r="3" fill="#15803D"/><path d="M28 30v9l-4 4m4-4l4 4" stroke="#15803D" stroke-width="2.5" stroke-linecap="round"/>');
    if (k.includes('wet floor')) return s('#FEF9C3', '<polygon points="32,8 56,54 8,54" fill="#FACC15" stroke="#854D0E" stroke-width="3" stroke-linejoin="round"/><circle cx="29" cy="23" r="3.5" fill="#1F2937"/><path d="M29 27l-5 9 9 2-3 8" stroke="#1F2937" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M18 47c4-3 8-3 12 0s8 3 12 0" stroke="#0284C7" stroke-width="2.5" fill="none"/>');
    if (k.includes('no tailgating')) return s('#FEE2E2', '<circle cx="32" cy="32" r="24" fill="#FFF" stroke="#DC2626" stroke-width="6"/><rect x="16" y="29" width="14" height="9" rx="2" fill="#1F2937"/><rect x="34" y="29" width="14" height="9" rx="2" fill="#1F2937"/><line x1="16" y1="48" x2="48" y2="16" stroke="#DC2626" stroke-width="5"/>');
    if (k.includes('fasten seatbelt')) return s('#E0F2FE', '<rect x="10" y="10" width="44" height="44" rx="10" fill="#0369A1"/><path d="M18 46L46 18" stroke="#FFF" stroke-width="7" stroke-linecap="round"/><rect x="24" y="24" width="16" height="16" rx="3" fill="#38BDF8" stroke="#FFF" stroke-width="2.5"/>');
    if (k.includes('customs declaration')) return s('#E0E7FF', '<rect x="12" y="12" width="40" height="40" rx="8" fill="#1E3A8A"/><rect x="20" y="20" width="24" height="26" rx="3" fill="#FFF"/><line x1="25" y1="28" x2="39" y2="28" stroke="#1E3A8A" stroke-width="2.5"/><line x1="25" y1="34" x2="39" y2="34" stroke="#1E3A8A" stroke-width="2.5"/><path d="M25 40l4 3 8-5" stroke="#16A34A" stroke-width="2.5" fill="none"/>');
    if (k.includes('fragile')) return s('#FEE2E2', '<rect x="12" y="10" width="40" height="44" rx="8" fill="#FFF" stroke="#DC2626" stroke-width="3"/><path d="M22 18h20l-2 13c-1 5-4 8-8 8s-7-3-8-8l-2-13z" fill="#DC2626"/><path d="M32 18l-4 7 5 3-3 6" stroke="#FFF" stroke-width="2" fill="none"/><line x1="32" y1="39" x2="32" y2="47" stroke="#DC2626" stroke-width="3"/><line x1="24" y1="47" x2="40" y2="47" stroke="#DC2626" stroke-width="3"/>');
    if (k.includes('queue here')) return s('#DBEAFE', '<rect x="8" y="12" width="48" height="40" rx="8" fill="#1D4ED8"/><circle cx="22" cy="26" r="4" fill="#FFF"/><circle cx="32" cy="26" r="4" fill="#FFF"/><circle cx="42" cy="26" r="4" fill="#FFF"/><rect x="19" y="32" width="6" height="12" rx="2" fill="#FFF"/><rect x="29" y="32" width="6" height="12" rx="2" fill="#FFF"/><rect x="39" y="32" width="6" height="12" rx="2" fill="#FFF"/>');
    if (k.includes('check-in counter')) return s('#E0F2FE', '<rect x="8" y="12" width="48" height="40" rx="8" fill="#0284C7"/><path d="M18 30h28v12H18z" fill="#FFF"/><circle cx="32" cy="22" r="5" fill="#FFF"/><path d="M24 36h16" stroke="#0284C7" stroke-width="2.5"/>');
    if (k.includes('baggage claim')) return s('#E0E7FF', '<rect x="8" y="12" width="48" height="40" rx="8" fill="#4338CA"/><rect x="20" y="25" width="24" height="18" rx="3" fill="#FFF"/><path d="M27 25v-4a3 3 0 013-3h4a3 3 0 013 3v4" stroke="#FFF" stroke-width="2.5" fill="none"/><line x1="14" y1="47" x2="50" y2="47" stroke="#A5B4FC" stroke-width="3" stroke-linecap="round"/>');
    if (k.includes('pedestrian crossing')) return s('#DBEAFE', '<polygon points="32,8 57,54 7,54" fill="#2563EB" stroke="#1E3A8A" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="24" r="3.5" fill="#FFF"/><path d="M32 29l-4 10m4-10l5 10" stroke="#FFF" stroke-width="3" stroke-linecap="round"/><rect x="16" y="45" width="6" height="4" fill="#FFF"/><rect x="29" y="45" width="6" height="4" fill="#FFF"/><rect x="42" y="45" width="6" height="4" fill="#FFF"/>');
    return '';
  }

  function getVisualForWord(meaning, fiWord) {
    const hay = `${meaning || ''} ${fiWord || ''}`;
    for (let i = 0; i < VISUAL_RULES.length; i++) {
      const [rx, icon, bg] = VISUAL_RULES[i];
      if (rx.test(hay)) return { icon, bg };
    }
    let hash = 0;
    for (let i = 0; i < hay.length; i++) hash = (hash * 31 + hay.charCodeAt(i)) | 0;
    const idx = Math.abs(hash);
    return { icon: CUTE_FALLBACK_ICONS[idx % CUTE_FALLBACK_ICONS.length], bg: FALLBACK_BG[idx % FALLBACK_BG.length] };
  }

  function renderPicTile(item, lg) {
    const signSvg = renderPublicSignSvg(item && item.word);
    const cls = lg ? 'pic-tile lg' : 'pic-tile';
    if (signSvg) {
      return `<div class="${cls} sign-tile">${signSvg}</div>`;
    }
    const v = getVisualForWord(item.meaning, item.word);
    return `<div class="${cls}" style="background:${v.bg};">${esc(v.icon)}</div>`;
  }

  function scheduleAutoPhotos() {}

  /* ================= Markdown Renderer ================= */
  function inlineMd(text) {
    let s = esc(text);
    // allow safe line breaks inside markdown table cells
    s = s.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
    // blank lines wrapped in backticks -> clean underline
    s = s.replace(/`_{3,}`/g, '<span class="blank-line">&nbsp;</span>');
    // backtick inline code/IPA -> clean Segoe UI pill (no raw ` characters)
    s = s.replace(/`([^`\n]+)`/g, '<span class="inline-hl">$1</span>');
    // bold then italic
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+?)\*/g, '$1<em>$2</em>');
    // remove any stray unmatched backtick
    s = s.replace(/`/g, '');
    return s;
  }

  function formatGrammarTitle(h) {
    let t = String(h || 'Ngữ pháp trọng tâm').trim();
    t = t.replace(/^Ngữ pháp trọng tâm\s*\(Core Grammar:\s*(.+)\)$/i, 'Ngữ pháp trọng tâm: $1');
    t = t.replace(/^Ngữ pháp trọng tâm\s*\(Core Grammar\)$/i, 'Ngữ pháp trọng tâm');
    return t;
  }

  const UNIT_ICONS = {
    1: '🗣️', 2: '👋', 3: '🎒', 4: '🧺', 5: '👨‍👩‍👧‍👦', 6: '🌍', 7: '👕', 8: '💳', 9: '⏰', 10: '🏡',
    11: '🩺', 12: '🌼', 13: '🎚️', 14: '☀️', 15: '🎨', 16: '🏨', 17: '🌤️', 18: '💌', 19: '🍽️', 20: '🏅',
    21: '🏃', 22: '🛠️', 23: '🧭', 24: '🔄', 25: '📏', 26: '🍎', 27: '⚖️', 28: '🪞', 29: '🔀', 30: '👯',
    31: '🕰️', 32: '📆', 33: '🔑', 34: '🗝️', 35: '📖', 36: '✈️', 37: '🗺️', 38: '⏳', 39: '📊', 40: '💊',
    41: '🎩', 42: '🧩', 43: '🌲', 44: '🏦', 45: '🥈',
    46: '⏱️', 47: '⏪', 48: '🔮', 49: '🧱', 50: '🏗️', 51: '🏛️', 52: '🛎️', 53: '⚙️', 54: '📡', 55: '☕',
    56: '🚦', 57: '🌠', 58: '🌀', 59: '🔗', 60: '✂️', 61: '📈', 62: '🚫', 63: '🌱', 64: '📦', 65: '🏷️',
    66: '🪶', 67: '💬', 68: '📢', 69: '🧲', 70: '📍', 71: '⚡', 72: '💻', 73: '🌉', 74: '🔢', 75: '🥉',
    76: '💼', 77: '🎯', 78: '🏢', 79: '📹', 80: '🧳', 81: '💹', 82: '📣', 83: '🎧', 84: '🤝', 85: '✉️',
    86: '📩', 87: '🚨', 88: '📝', 89: '✍️', 90: '🎭', 91: '👀', 92: '🔍', 93: '📌', 94: '🗽', 95: '✨',
    96: '🦉', 97: '🎉', 98: '🫧', 99: '🖥️', 100: '🏆',
    101: '🎡', 102: '⌛', 103: '🔦', 104: '🕵️', 105: '🧵', 106: '🔬', 107: '✒️', 108: '🎙️', 109: '🔥', 110: '📻',
    111: '🎵', 112: '🎸', 113: '🎪', 114: '💭', 115: '📚', 116: '🧾', 117: '📜', 118: '🛡️', 119: '🧑‍⚖️', 120: '🥇',
    121: '🌊', 122: '💫', 123: '🚀', 124: '🕊️', 125: '💎', 126: '🌐', 127: '🤖', 128: '🧠', 129: '♻️', 130: '🧬',
    131: '👔', 132: '♟️', 133: '🧯', 134: '🎤', 135: '🌏', 136: '📰', 137: '🦊', 138: '🚩', 139: '🏮', 140: '👑',
    141: '🪐', 142: '🧩', 143: '🧭', 144: '🏺', 145: '🔭', 146: '🎹', 147: '🦄', 148: '⚡', 149: '🗝️', 150: '🏅'
  };

  function getUnitVisual(u) {
    const bgs = ['#FFF1E6', '#FEF9C3', '#E0F2FE', '#DCFCE7', '#F3E8FF', '#FFE4E6', '#ECFEFF', '#FEF3C7', '#E0E7FF', '#F0FDF4'];
    const fallbacks = ['🧩', '📐', '✏️', '🔖', '💡', '📚', '⭐', '🎲'];
    const emoji = UNIT_ICONS[u.id] || fallbacks[(u.id - 1) % fallbacks.length];
    return { emoji, bg: bgs[(u.id - 1) % bgs.length] };
  }

  function splitGrammarSections(md) {
    const raw = String(md || '').replace(/\r\n/g, '\n').trim();
    if (!raw) return [];
    const lines = raw.split('\n');
    const chunks = [];
    let curTitle = '';
    let curLines = [];

    function flush() {
      const body = curLines.join('\n').trim();
      if (body || curTitle) {
        chunks.push({ title: curTitle, md: body });
      }
      curTitle = '';
      curLines = [];
    }

    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].trim().match(/^###\s+(.+)$/);
      if (m) {
        flush();
        curTitle = m[1].trim();
      } else {
        curLines.push(lines[i]);
      }
    }
    flush();
    return chunks.length ? chunks : [{ title: '', md: raw }];
  }

  function mdToHtml(md, opts) {
    opts = opts || {};
    if (!md) return '';
    const lines = String(md).replace(/\r\n/g, '\n').split('\n');
    let html = '';
    let i = 0;
    let blankCounter = 0;

    function processBlanks(str) {
      if (!opts.interactiveBlanks) return str;
      return str.replace(/_{4,}/g, (match) => {
        const idx = blankCounter++;
        const key = `${opts.draftPrefix || 'u'}:${idx}`;
        const saved = esc(state.exerciseDrafts[key] || '');
        const wide = match.length >= 20 ? ' wide' : '';
        return `<input type="text" class="blank-input${wide}" data-draft="${esc(key)}" value="${saved}" placeholder="type here">`;
      });
    }

    function isSepRow(l) {
      const t = l.trim();
      return /^\|?[\s:\-\|]+\|?$/.test(t) && t.includes('-') && t.includes('|');
    }
    function splitRow(l) {
      let t = l.trim();
      if (t.startsWith('|')) t = t.slice(1);
      if (t.endsWith('|')) t = t.slice(0, -1);
      return t.split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
    }

    while (i < lines.length) {
      const line = lines[i];
      const tr = line.trim();
      if (!tr) { i++; continue; }

      // Heading
      const hm = tr.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        const lvl = Math.min(4, hm[1].length + 1);
        html += `<h${lvl}>${inlineMd(hm[2])}</h${lvl}>`;
        i++; continue;
      }

      // Blockquote
      if (tr.startsWith('>')) {
        const bq = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          bq.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        html += `<blockquote>${bq.map(l => inlineMd(l)).join('<br>')}</blockquote>`;
        continue;
      }

      // Table
      if (tr.startsWith('|') && i + 1 < lines.length && isSepRow(lines[i + 1])) {
        const headers = splitRow(tr);
        const plainHeaders = headers.map(h => h.replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '').trim());
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        html += '<div class="table-scroll"><table><thead><tr>';
        headers.forEach(h => { html += `<th>${inlineMd(h)}</th>`; });
        html += '</tr></thead><tbody>';
        rows.forEach(r => {
          html += '<tr>';
          r.forEach((c, ci) => { html += `<td data-label="${esc(plainHeaders[ci] || '')}">${processBlanks(inlineMd(c))}</td>`; });
          html += '</tr>';
        });
        html += '</tbody></table></div>';
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(tr)) {
        html += '<ul>';
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          const item = lines[i].trim().replace(/^[-*]\s+/, '');
          html += `<li>${processBlanks(inlineMd(item))}</li>`;
          i++;
        }
        html += '</ul>';
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(tr)) {
        const startNum = parseInt(tr.match(/^(\d+)\./)[1], 10) || 1;
        html += startNum > 1 ? `<ol start="${startNum}">` : '<ol>';
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          const item = lines[i].trim().replace(/^\d+\.\s+/, '');
          html += `<li>${processBlanks(inlineMd(item))}</li>`;
          i++;
        }
        html += '</ol>';
        continue;
      }

      // Paragraph
      const pLines = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        if (!cur || cur.startsWith('#') || cur.startsWith('>') || cur.startsWith('|') || /^[-*]\s+/.test(cur) || /^\d+\.\s+/.test(cur)) break;
        pLines.push(cur);
        i++;
      }
      html += `<p>${processBlanks(pLines.map(l => inlineMd(l)).join('<br>'))}</p>`;
    }

    return html;
  }

  /* ================= Lazy Stage Loader ================= */
  function loadStage(stageNum) {
    if (STAGE_CACHE[stageNum]) return Promise.resolve(STAGE_CACHE[stageNum]);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `data/stage_${stageNum}.js`;
      s.onload = () => {
        if (STAGE_CACHE[stageNum]) resolve(STAGE_CACHE[stageNum]);
        else reject(new Error(`Stage ${stageNum} bundle did not register data.`));
      };
      s.onerror = () => reject(new Error(`Failed to load data/stage_${stageNum}.js`));
      document.head.appendChild(s);
    });
  }

  /* ================= Helpers ================= */
  function getMasteredCountForUnit(unitId, totalWords) {
    let count = 0;
    const prefix = `${unitId}:`;
    for (const k in state.masteredWords) {
      if (state.masteredWords[k] && k.startsWith(prefix)) count++;
    }
    return Math.min(count, totalWords || 90);
  }

  function getTotalMasteredWords() {
    let c = 0;
    for (const k in state.masteredWords) if (state.masteredWords[k]) c++;
    return c;
  }

  function getCompletedUnitsCount() {
    let c = 0;
    for (const k in state.completedUnits) if (state.completedUnits[k]) c++;
    return c;
  }

  function updateOverallPill() {
    const pill = document.getElementById('overallPill');
    if (pill) pill.textContent = `${getCompletedUnitsCount()} / ${CATALOG.totalUnits}`;
  }

  function getAllUnitVocab(unit) {
    return (unit.coreVocab || []).concat(
      (unit.glossary || []).map(g => ({
        n: g.n,
        cat: 'glossary',
        word: g.word,
        stems: g.stems,
        example: g.example || '',
        meaning: g.meaning,
        sentenceEn: g.sentenceEn || ''
      }))
    );
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ================= Sidebar & Search ================= */
  function renderStageTabs() {
    const wrap = document.getElementById('stageFilterTabs');
    if (!wrap) return;
    wrap.innerHTML = CATALOG.stages.map(s => `
      <button type="button" class="stage-tab ${activeStageFilter === s.num ? 'active' : ''}" data-stage="${s.num}" title="${esc(s.title)}">
        ${esc(s.cefr)}
      </button>
    `).join('');
    wrap.querySelectorAll('.stage-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeStageFilter = parseInt(btn.dataset.stage, 10);
        renderStageTabs();
        renderUnitList();
      });
    });
  }

  function syncProBtn() {
    const b = document.getElementById('proStatusBtn');
    if (!b || !window.EFA_PRO) return;
    if (window.EFA_PRO.isProUnlocked()) {
      b.textContent = '👑 PRO';
      b.classList.remove('btn-orange');
      b.classList.add('btn-green');
    } else {
      b.innerHTML = bi('👑 Nâng cấp PRO', 'Upgrade');
      b.classList.remove('btn-green');
      b.classList.add('btn-orange');
    }
  }

  function applyLangUi() {
    const en = isEn();
    document.body.classList.toggle('en-only', en);
    document.documentElement.lang = en ? 'en' : 'vi';
    const lt = document.getElementById('langToggle');
    if (lt) {
      lt.textContent = en ? '🇬🇧 EN' : '🇻🇳 VI/EN';
      lt.title = en
        ? 'English-Only Mode ON — click to show Vietnamese'
        : 'Bật/tắt song ngữ Việt (VI/EN / English Only)';
    }
    const gs = document.getElementById('globalSearch');
    if (gs) {
      gs.placeholder = tr(
        'Tìm trong 150 bài hoặc 10.222 từ (vd: phrasal, passive, riddles, partitives)...',
        'Search 150 units or 10,222 words (e.g. phrasal, passive, riddles, partitives)...'
      );
    }
    const brandSmall = document.querySelector('.brand-text small');
    if (brandSmall) {
      brandSmall.textContent = tr('150 Units · A1–C2 · 10,222 Từ', '150 Units · A1–C2 · 10,222 Words');
    }
    const pwaB = document.getElementById('pwaInstallBtn');
    if (pwaB) pwaB.innerHTML = bi('📲 Cài App', 'Install');
    syncProBtn();
  }

  function renderUnitList() {
    const meta = document.getElementById('sidebarMeta');
    const list = document.getElementById('unitList');
    const st = CATALOG.stages.find(s => s.num === activeStageFilter);
    const units = CATALOG.units.filter(u => u.stage === activeStageFilter);
    const doneInStage = units.filter(u => state.completedUnits[u.id]).length;
    if (meta && st) {
      meta.innerHTML = `<span><strong>${esc(st.title)}</strong></span><span>${doneInStage}/${units.length}</span>`;
    }
    if (!list) return;
    const scores = window.EFA_PRO ? window.EFA_PRO.getUnitScores() : {};
    list.innerHTML = units.map(u => {
      const done = !!state.completedUnits[u.id];
      const active = currentUnit && currentUnit.id === u.id;
      const totalU = u.coreCount + u.glosCount;
      const mastered = getMasteredCountForUnit(u.id, totalU);
      const free = !window.EFA_PRO || window.EFA_PRO.isUnitFree(u.id);
      const sc = scores[u.id];
      return `
        <button type="button" class="unit-nav-item ${active ? 'active' : ''} ${done ? 'done' : ''} ${free ? '' : 'locked'}" data-unit="${u.id}">
          <span class="unit-num-badge">${done ? '✓' : (free ? u.id : '🔒')}</span>
          <span class="unit-nav-text">
            <span class="unit-nav-fi">${esc(u.fiTitle)}</span>
            <span class="unit-nav-en">${esc(u.enTitle)}</span>
          </span>
          ${sc ? `<span class="unit-nav-dot">${sc.got}/${sc.total}đ</span>` : (mastered > 0 ? `<span class="unit-nav-dot">${mastered}/${totalU}</span>` : '')}
        </button>
      `;
    }).join('');

    list.querySelectorAll('.unit-nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        openUnit(parseInt(btn.dataset.unit, 10));
        closeMobileSidebar();
      });
    });
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.add('hidden');
  }

  function setupSearch() {
    const input = document.getElementById('globalSearch');
    const box = document.getElementById('searchResults');
    if (!input || !box) return;

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }
      const hits = [];
      for (let i = 0; i < CATALOG.units.length && hits.length < 24; i++) {
        const u = CATALOG.units[i];
        const titleHit =
          String(u.id) === q ||
          u.fiTitle.toLowerCase().includes(q) ||
          u.enTitle.toLowerCase().includes(q) ||
          (u.grammar || '').toLowerCase().includes(q);
        let wordHit = '';
        if (!titleHit) {
          for (let j = 0; j < u.words.length; j++) {
            const w = u.words[j] || '';
            const m = u.meanings[j] || '';
            if (w.toLowerCase().includes(q) || m.toLowerCase().includes(q)) {
              wordHit = `${w} — ${m}`;
              break;
            }
          }
        }
        if (titleHit || wordHit) {
          hits.push({ u, wordHit });
        }
      }
      if (!hits.length) {
        box.innerHTML = `<div class="search-item"><small>No matches for "${esc(input.value)}"</small></div>`;
      } else {
        box.innerHTML = hits.map(h => `
          <button type="button" class="search-item" data-unit="${h.u.id}" data-word="${esc(h.wordHit ? q : '')}">
            <strong>Unit ${h.u.id}: ${esc(h.u.fiTitle)} <span class="badge">${esc(h.u.cefr)}</span></strong>
            <small>${esc(h.u.enTitle)}${h.wordHit ? `<span class="search-match-pill">${esc(h.wordHit.slice(0, 48))}</span>` : ''}</small>
          </button>
        `).join('');
        box.querySelectorAll('.search-item[data-unit]').forEach(btn => {
          btn.addEventListener('click', () => {
            const uid = parseInt(btn.dataset.unit, 10);
            const hasWord = btn.dataset.word;
            box.classList.add('hidden');
            input.value = '';
            if (hasWord) {
              vocabQuery = hasWord;
              vocabCatFilter = 'all';
              openUnit(uid, 'vocab');
            } else {
              vocabQuery = '';
              openUnit(uid, 'learn');
            }
          });
        });
      }
      box.classList.remove('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrap')) box.classList.add('hidden');
    });
  }

  /* ================= Dashboard View (Cozy Card Gallery) ================= */
  function renderDashboard() {
    stopSpeaking();
    stopRecording();
    currentUnit = null;
    activeViewFn = null;
    document.body.classList.add('home-mode');
    renderUnitList();
    const main = document.getElementById('mainContent');
    const lastU = CATALOG.units.find(u => u.id === state.lastUnitId) || CATALOG.units[0];
    const doneCount = getCompletedUnitsCount();
    const masteredCount = getTotalMasteredWords();
    const pct = Math.round((doneCount / CATALOG.totalUnits) * 100);
    const activeStage = CATALOG.stages.find(s => s.num === activeStageFilter) || CATALOG.stages[0];
    const stageUnits = CATALOG.units.filter(u => u.stage === activeStage.num);
    const stageDone = stageUnits.filter(u => state.completedUnits[u.id]).length;
    const isPro = window.EFA_PRO && window.EFA_PRO.isProUnlocked();
    const scores = window.EFA_PRO ? window.EFA_PRO.getUnitScores() : {};

    const filteredUnits = stageUnits.filter(u => {
      const free = !window.EFA_PRO || window.EFA_PRO.isUnitFree(u.id);
      if (homeFilter === 'free') return free;
      if (homeFilter === 'fav') return !!(state.favoriteUnits && state.favoriteUnits[u.id]);
      if (homeFilter === 'done') return !!state.completedUnits[u.id];
      return true;
    });

    const starLabels = ['', '⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐', '👑'];

    main.innerHTML = `
      <section class="cozy-hero cozy-hero-slim">
        <div class="cozy-title-row">
          <h1>📚 English for Adults</h1>
          <span class="cozy-cefr-pill">A1 → C2</span>
          ${state.streak > 0 ? `<span class="streak-pill">🔥 ${state.streak} ${tr('ngày', 'd')}</span>` : ''}
        </div>
        <p class="cozy-slim-meta">${tr('Đã xong', 'Done')} <strong>${doneCount}/${CATALOG.totalUnits}</strong> ${tr('bài', 'units')} (${pct}%) · ${tr('Thuộc', 'Mastered')} <strong>${masteredCount.toLocaleString()}</strong> / ${CATALOG.totalWords.toLocaleString()} ${tr('từ', 'words')}</p>
        <div class="cozy-tools-row cozy-primary-row">
          <button class="btn btn-primary" id="resumeBtn">▶ ${bi(doneCount > 0 ? 'Tiếp tục' : 'Bắt đầu', doneCount > 0 ? 'Resume' : 'Start')} Unit ${lastU.id}</button>
          <button class="btn ${homeToolsOpen ? 'btn-orange' : ''}" id="toggleToolsDrawerBtn" type="button" aria-expanded="${homeToolsOpen ? 'true' : 'false'}">🧰 ${bi('Tiện ích học tập', 'Study Tools')} <span class="drawer-caret">${homeToolsOpen ? '▴' : '▾'}</span></button>
        </div>
        <div id="homeToolsDrawer" class="home-tools-drawer ${homeToolsOpen ? '' : 'hidden'}">
          <button class="home-tool-tile" id="openSwipeBtn" type="button"><span>👆</span><strong>${bi('Quẹt 3 phút', '3-Min Swipe')}</strong>${(window.EFA_STUDIO && window.EFA_STUDIO.getSrsStats().dueCount > 0) ? `<small class="tool-due">${window.EFA_STUDIO.getSrsStats().dueCount}</small>` : ''}</button>
          <button class="home-tool-tile" id="openAudioBtn" type="button"><span>📻</span><strong>${bi('Nghe rảnh tay', 'Audio Player')}</strong></button>
          <button class="home-tool-tile" id="openListeningBtn" type="button"><span>🎧</span><strong>${bi('Phòng luyện nghe (60)', 'Listening Lab (60)')}</strong></button>
          <button class="home-tool-tile" id="openPlacementBtn" type="button"><span>🎯</span><strong>${bi('Test trình độ', 'Placement Test')}</strong></button>
          <button class="home-tool-tile" id="openFundamentalsBtn" type="button"><span>📋</span><strong>${bi('Sổ tay 4 tờ', 'Quick Ref')}</strong></button>
          <button class="home-tool-tile" id="openVisualPackBtn" type="button"><span>🖼️</span><strong>${bi('307 Quotes · Memes · Signs', '307 Visuals')}</strong></button>
          <button class="home-tool-tile" id="openIpaBtn" type="button"><span>🗣️</span><strong>${bi('Bảng chữ cái & 44 IPA', 'A–Z & 44 IPA')}</strong></button>
          <button class="home-tool-tile" id="openGrammarRefBtn" type="button"><span>⚡</span><strong>${bi('12 Thì & Bất quy tắc', 'Tenses & Verbs')}</strong></button>
          <button class="home-tool-tile" id="openStoriesBtn" type="button"><span>📖</span><strong>${bi('Truyện song ngữ (20)', '20 Stories')}</strong></button>
          <button class="home-tool-tile" id="openCheatsheetBtn" type="button"><span>🗂️</span><strong>${bi('Tủ công sở 3s (174)', 'Phrasebook (174)')}</strong></button>
          <button class="home-tool-tile" id="openPitfallBtn" type="button"><span>🩺</span><strong>${bi('695 lỗi Vietlish', 'Common Traps')}</strong></button>
          <button class="home-tool-tile" id="openCertBtn" type="button"><span>🏆</span><strong>${bi('Chứng nhận', 'Certificates')}</strong></button>
        </div>
        ${(window.EFA_PRO && !isPro && window.EFA_CONFIG) ? `
          <div class="cozy-sale-pill">
            <span>${isEn()
              ? `🎁 <strong>${(window.EFA_CONFIG.FREE_UNITS || []).length} free units</strong> · Unlock all 150 from <strong>${Number(window.EFA_CONFIG.PRICE_VND || 300000).toLocaleString('vi-VN')}đ/yr</strong>`
              : `🎁 <strong>${(window.EFA_CONFIG.FREE_UNITS || []).length} bài miễn phí</strong> · Mở 150 bài chỉ từ <strong>${Number(window.EFA_CONFIG.PRICE_VND || 300000).toLocaleString('vi-VN')}đ/năm</strong>`
            }</span>
            <button type="button" class="btn btn-sm btn-orange" id="heroUpgradeBtn">👑 ${bi('Mở PRO', 'PRO')}</button>
          </div>
        ` : (window.EFA_CONFIG && window.EFA_CONFIG.PDF_BUNDLE_URL ? `
          <div class="cozy-sale-pill">
            <span>${tr('👑 <strong>PRO đang bật!</strong> Đã mở trọn bộ 150 bài &amp; 12 PDF.', '👑 <strong>PRO Active!</strong> All 150 units &amp; 12 PDFs unlocked.')}</span>
            <a href="${esc(window.EFA_CONFIG.PDF_BUNDLE_URL)}" target="_blank" rel="noopener" class="btn btn-sm btn-green">📥 ${bi('12 PDF', 'PDFs')}</a>
          </div>
        ` : '')}
      </section>

      <nav class="level-pills-row" aria-label="Select level">
        ${CATALOG.stages.map(s => `
          <button type="button" class="level-pill ${s.num === activeStage.num ? 'active' : ''}" data-pick-stage="${s.num}">
            <span class="stars">${starLabels[s.num] || '⭐'}</span>
            <span>${esc(s.cefr)}</span>
          </button>
        `).join('')}
      </nav>

      <div class="level-meta-bar">
        <div>
          <div class="level-meta-title">${esc(activeStage.title)} <span class="badge">${esc(activeStage.cefr)}</span></div>
          <div class="level-meta-sub">Units ${activeStage.firstUnit}–${activeStage.lastUnit} · ${stageDone}/${stageUnits.length} ${tr('đã hoàn thành', 'completed')} · ${esc(tr(activeStage.desc, activeStage.title))}</div>
        </div>
        <div class="cute-filter-row">
          ${[
            ['all', bi('Tất cả', 'All')],
            ['free', bi('🎁 Miễn phí', 'Free')],
            ['fav', bi('❤️ Yêu thích', 'Favs')],
            ['done', bi('✓ Đã xong', 'Done')]
          ].map(([k, lbl]) => `<button type="button" class="cute-filter-btn ${homeFilter === k ? 'active' : ''}" data-hfilter="${k}">${lbl}</button>`).join('')}
        </div>
      </div>

      ${filteredUnits.length === 0 ? `
        <div class="card" style="text-align:center;padding:36px 20px;">
          <div style="font-size:38px;margin-bottom:8px;">🌤️</div>
          <p style="margin:0;color:var(--muted);">${tr(`Chưa có bài học nào trong mục lọc này. Bấm <strong>Tất cả</strong> để xem đủ ${stageUnits.length} thẻ bài của chặng ${esc(activeStage.cefr)} nhé!`, `No units match this filter yet. Click <strong>All</strong> to view all ${stageUnits.length} units in ${esc(activeStage.cefr)}.`)}</p>
        </div>
      ` : `
        <section class="cute-unit-grid">
          ${filteredUnits.map(u => {
            const done = !!state.completedUnits[u.id];
            const free = !window.EFA_PRO || window.EFA_PRO.isUnitFree(u.id);
            const fav = !!(state.favoriteUnits && state.favoriteUnits[u.id]);
            const vis = getUnitVisual(u);
            const totalU = u.coreCount + u.glosCount;
            const sc = scores[u.id];
            const tagHtml = done
              ? `<span class="cute-tag done">${tr('✓ XONG', '✓ DONE')}</span>`
              : (free && !isPro)
                ? '<span class="cute-tag free">FREE</span>'
                : (!free)
                  ? '<span class="cute-tag pro">🔒 PRO</span>'
                  : `<span class="cute-tag open">#${u.id}</span>`;
            return `
              <div class="cute-unit-card ${done ? 'done' : (free && !isPro ? 'is-free' : '')}" data-open-unit="${u.id}" role="button" tabindex="0">
                <div class="cute-card-top">
                  ${tagHtml}
                  <button type="button" class="cute-heart-btn" data-fav="${u.id}" aria-label="${tr('Lưu yêu thích', 'Save favorite')}" title="${tr('Lưu yêu thích', 'Save favorite')}">${fav ? '❤️' : '🤍'}</button>
                </div>
                <div class="cute-art-bubble" style="background:${vis.bg};">${vis.emoji}</div>
                <div class="cute-card-title">${esc(u.fiTitle)}</div>
                <div class="cute-card-sub">${esc(u.enTitle)}</div>
                <div class="cute-card-meta">
                  <span>Unit ${u.id} · ${totalU} ${tr('từ', 'words')}</span>
                  ${sc ? `<span class="cute-card-score">${sc.got}/${sc.total}${tr('đ', 'pt')}</span>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </section>
      `}
    `;

    function makeStudioHooks() {
      return {
        onBack: renderDashboard,
        stopAudio: () => { stopSpeaking(); stopRecording(); if (window.EFA_STUDIO) window.EFA_STUDIO.stopAutoPlayer(); },
        speak: (t, b) => speakFi(t, b),
        speakSeq: (t, cb) => speakFi(t, null, cb, true),
        getLastUnitId: () => state.lastUnitId || 1,
        loadStageByUnit: async (uid) => {
          const meta = CATALOG.units.find(x => x.id === Number(uid)) || CATALOG.units[0];
          return loadStage(meta.stage);
        },
        markMastered: (key, val) => {
          state.masteredWords[key] = !!val;
          saveState();
          renderUnitList();
        },
        recordStudyActivity,
        playTone,
        onProChange: () => { syncProBtn(); renderUnitList(); }
      };
    }

    document.getElementById('resumeBtn').addEventListener('click', () => openUnit(lastU.id));
    const toolsToggle = document.getElementById('toggleToolsDrawerBtn');
    const toolsDrawer = document.getElementById('homeToolsDrawer');
    if (toolsToggle && toolsDrawer) toolsToggle.addEventListener('click', () => {
      homeToolsOpen = !homeToolsOpen;
      toolsDrawer.classList.toggle('hidden', !homeToolsOpen);
      toolsToggle.classList.toggle('btn-orange', homeToolsOpen);
      toolsToggle.setAttribute('aria-expanded', homeToolsOpen ? 'true' : 'false');
      const caret = toolsToggle.querySelector('.drawer-caret');
      if (caret) caret.textContent = homeToolsOpen ? '▴' : '▾';
    });
    const fnBtn = document.getElementById('openFundamentalsBtn');
    if (fnBtn && window.EFA_STUDIO && window.EFA_STUDIO.renderFundamentalsRefView) fnBtn.addEventListener('click', () => {
      activeViewFn = () => window.EFA_STUDIO.renderFundamentalsRefView(document.getElementById('mainContent'), makeStudioHooks());
      activeViewFn();
    });
    const vpBtn = document.getElementById('openVisualPackBtn');
    if (vpBtn && window.EFA_STUDIO && window.EFA_STUDIO.renderVisualPackView) vpBtn.addEventListener('click', () => {
      activeViewFn = () => window.EFA_STUDIO.renderVisualPackView(document.getElementById('mainContent'), makeStudioHooks(), 'signs');
      activeViewFn();
    });
    const ltBtn = document.getElementById('openListeningBtn');
    if (ltBtn && window.EFA_STUDIO && window.EFA_STUDIO.renderListeningView) ltBtn.addEventListener('click', () => {
      const h = makeStudioHooks();
      h.speakPromise = (text, btn, role) => new Promise((resolve) => {
        speakFi(text, btn);
        const ms = Math.max(1700, Math.min(7500, String(text || '').length * 64));
        setTimeout(resolve, ms);
      });
      activeViewFn = () => window.EFA_STUDIO.renderListeningView(document.getElementById('mainContent'), h);
      activeViewFn();
    });
    document.getElementById('openPlacementBtn').addEventListener('click', () => {
      activeViewFn = () => renderPlacementTestView();
      activeViewFn();
    });
    document.getElementById('openPitfallBtn').addEventListener('click', () => {
      activeViewFn = () => renderPitfallClinicView('all');
      activeViewFn();
    });
    const swBtn = document.getElementById('openSwipeBtn');
    if (swBtn && window.EFA_STUDIO) swBtn.addEventListener('click', () => {
      activeViewFn = () => window.EFA_STUDIO.renderQuickSwipeView(document.getElementById('mainContent'), makeStudioHooks());
      activeViewFn();
    });
    const auBtn = document.getElementById('openAudioBtn');
    if (auBtn && window.EFA_STUDIO) auBtn.addEventListener('click', () => {
      activeViewFn = () => window.EFA_STUDIO.renderAudioPlayerView(document.getElementById('mainContent'), makeStudioHooks());
      activeViewFn();
    });
    const ipaBtn = document.getElementById('openIpaBtn');
    if (ipaBtn && window.EFA_STUDIO) ipaBtn.addEventListener('click', () => {
      activeViewFn = () => window.EFA_STUDIO.renderIpaView(document.getElementById('mainContent'), makeStudioHooks());
      activeViewFn();
    });
    const grBtn = document.getElementById('openGrammarRefBtn');
    if (grBtn && window.EFA_STUDIO) grBtn.addEventListener('click', () => {
      activeViewFn = () => window.EFA_STUDIO.renderGrammarRefView(document.getElementById('mainContent'), makeStudioHooks());
      activeViewFn();
    });
    const stBtn = document.getElementById('openStoriesBtn');
    if (stBtn && window.EFA_STUDIO) stBtn.addEventListener('click', () => {
      activeViewFn = () => window.EFA_STUDIO.renderStoriesView(document.getElementById('mainContent'), makeStudioHooks());
      activeViewFn();
    });
    document.getElementById('openCheatsheetBtn').addEventListener('click', () => {
      if (!window.EFA_PRO) return;
      stopSpeaking(); stopRecording();
      document.body.classList.add('home-mode');
      activeViewFn = () => window.EFA_PRO.renderCheatsheetView(document.getElementById('mainContent'), {
        onBack: renderDashboard,
        onSpeak: (t, b) => speakFi(t, b),
        onProChange: () => { syncProBtn(); renderUnitList(); }
      });
      activeViewFn();
    });
    document.getElementById('openCertBtn').addEventListener('click', () => {
      if (!window.EFA_PRO) return;
      stopSpeaking(); stopRecording();
      document.body.classList.add('home-mode');
      activeViewFn = () => window.EFA_PRO.renderCertificateView(document.getElementById('mainContent'), {
        onBack: renderDashboard,
        getCompletedUnits: () => state.completedUnits,
        getMasteredWords: () => getTotalMasteredWords(),
        onProChange: () => { syncProBtn(); renderUnitList(); renderDashboard(); }
      });
      activeViewFn();
    });
    const hub = document.getElementById('heroUpgradeBtn');
    if (hub) hub.addEventListener('click', () => window.EFA_PRO.openUpgradeModal(null, () => { syncProBtn(); renderUnitList(); renderDashboard(); }));

    main.querySelectorAll('[data-pick-stage]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeStageFilter = parseInt(btn.dataset.pickStage, 10);
        homeFilter = 'all';
        renderStageTabs();
        renderDashboard();
      });
    });
    main.querySelectorAll('[data-hfilter]').forEach(btn => {
      btn.addEventListener('click', () => {
        homeFilter = btn.dataset.hfilter;
        renderDashboard();
      });
    });
    main.querySelectorAll('[data-fav]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const uid = btn.dataset.fav;
        if (!state.favoriteUnits) state.favoriteUnits = {};
        state.favoriteUnits[uid] = !state.favoriteUnits[uid];
        saveState();
        btn.textContent = state.favoriteUnits[uid] ? '❤️' : '🤍';
        showToast(state.favoriteUnits[uid] ? tr('Đã lưu vào Yêu thích ❤️', 'Added to Favorites ❤️') : tr('Đã bỏ khỏi Yêu thích.', 'Removed from Favorites.'));
      });
    });
    main.querySelectorAll('[data-open-unit]').forEach(card => {
      card.addEventListener('click', () => openUnit(parseInt(card.dataset.openUnit, 10)));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openUnit(parseInt(card.dataset.openUnit, 10));
        }
      });
    });
  }

  /* ================= Interactive Placement Test (A1-C2) ================= */
  function renderPlacementTestView(mode) {
    stopSpeaking();
    stopRecording();
    document.body.classList.add('home-mode');
    const main = document.getElementById('mainContent');
    const pt = window.ENGLISH_PLACEMENT;
    if (!pt || !pt.questions || !pt.questions.length) {
      main.innerHTML = `<div class="card card-orange"><h2>Chưa có dữ liệu Placement Test</h2><p>Chạy lại <code>Build-WebData.ps1</code> để tạo <code>data/placement.js</code>.</p></div>`;
      return;
    }
    const activeMode = mode || 'standard';
    function pickBalanced(stageNum, nG, nV, nS) {
      const qs = pt.questions.filter(q => q.stage === stageNum);
      return qs.filter(q => (q.skill || 'grammar') === 'grammar').slice(0, nG)
        .concat(qs.filter(q => q.skill === 'vocab').slice(0, nV))
        .concat(qs.filter(q => q.skill === 'spoken').slice(0, nS));
    }
    const picked = activeMode === 'full'
      ? pt.questions.slice()
      : activeMode === 'deep'
        ? [1, 2, 3, 4, 5, 6].flatMap(s => pickBalanced(s, 4, 3, 3))
        : [1, 2, 3, 4, 5, 6].flatMap(s => pickBalanced(s, 2, 2, 2));
    const userAns = {};
    const skillMeta = {
      grammar: { lbl: tr('Ngữ pháp', 'Grammar'), ico: '📐', cls: 'sk-grammar', color: '#2563EB' },
      vocab:   { lbl: tr('Từ vựng', 'Vocabulary'), ico: '🗂️', cls: 'sk-vocab',   color: '#16A34A' },
      spoken:  { lbl: tr('Giao tiếp', 'Everyday Spoken'), ico: '💬', cls: 'sk-spoken',  color: '#EA580C' }
    };

    main.innerHTML = `
      <div class="card card-blue">
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;">
          <div>
            <h2 style="margin:0 0 4px;">${tr('🎯 Kiểm tra trình độ toàn diện (A1 → C2 · 120 câu)', '🎯 Comprehensive Placement Test (A1 → C2 · 120 Qs)')}</h2>
            <p style="margin:0;color:var(--muted);font-size:13.5px;">${tr('Đánh giá cân bằng cả <strong>3 trụ cột</strong>: <strong>Ngữ pháp · Từ vựng · Tiếng Anh giao tiếp thông dụng</strong> (có loa nghe câu hội thoại).', 'Balanced assessment across <strong>3 pillars</strong>: <strong>Grammar · Vocabulary · Everyday Spoken English</strong> (with audio prompts).')}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${activeMode === 'standard' ? 'btn-primary' : ''}" id="ptStdBtn">${bi('Test Chuẩn (36)', 'Standard (36)')}</button>
            <button type="button" class="btn btn-sm ${activeMode === 'deep' ? 'btn-primary' : ''}" id="ptDeepBtn">${bi('Chuyên sâu (60)', 'Deep (60)')}</button>
            <button type="button" class="btn btn-sm ${activeMode === 'full' ? 'btn-primary' : ''}" id="ptFullBtn">${bi('Toàn diện (120)', 'Full (120)')}</button>
            <button type="button" class="btn btn-sm" id="ptBackBtn">${bi('← Trang chủ', 'Home')}</button>
          </div>
        </div>
      </div>
      <div id="ptResultBox"></div>
      <div id="ptList">
        ${picked.map((q, idx) => {
          const sm = skillMeta[q.skill] || skillMeta.grammar;
          return `
          <div class="pt-q-card" data-qid="${q.id}">
            <div class="pt-q-head">
              <strong>${tr('Câu', 'Q')} ${idx + 1}. ${inlineMd(q.q)}</strong>
              <div style="display:flex;gap:6px;align-items:center;flex-shrink:0;flex-wrap:wrap;">
                ${q.skill === 'spoken' ? `<button type="button" class="tts-btn" data-pt-speak="${esc(q.q)}" title="${tr('Nghe câu giao tiếp', 'Listen to prompt')}">🔊</button>` : ''}
                <span class="pt-skill-badge ${sm.cls}">${sm.ico} ${sm.lbl}</span>
                <span class="badge">${esc(q.cefr)}</span>
              </div>
            </div>
            <div class="pt-opts">
              ${['A', 'B', 'C', 'D'].map(k => `<button type="button" class="pt-opt-btn" data-qid="${q.id}" data-opt="${k}"><strong>${k}.</strong> ${inlineMd(q.options[k] || '')}</button>`).join('')}
            </div>
            <div class="pt-fb" id="ptFb_${q.id}"></div>
          </div>
        `;
        }).join('')}
      </div>
      <div class="card" style="text-align:center;">
        <div id="ptCountLbl" style="font-size:13.5px;color:var(--muted);margin-bottom:10px;font-weight:600;">${tr('Đã chọn:', 'Answered:')} 0 / ${picked.length} ${tr('câu', 'Qs')}</div>
        <button type="button" class="btn btn-green" id="ptSubmitBtn">${bi('✅ Nộp bài &amp; Xem kết quả', 'Submit &amp; Results')}</button>
      </div>
    `;

    document.getElementById('ptStdBtn').addEventListener('click', () => { activeViewFn = () => renderPlacementTestView('standard'); activeViewFn(); });
    document.getElementById('ptDeepBtn').addEventListener('click', () => { activeViewFn = () => renderPlacementTestView('deep'); activeViewFn(); });
    document.getElementById('ptFullBtn').addEventListener('click', () => { activeViewFn = () => renderPlacementTestView('full'); activeViewFn(); });
    document.getElementById('ptBackBtn').addEventListener('click', renderDashboard);
    main.querySelectorAll('[data-pt-speak]').forEach(btn => {
      btn.addEventListener('click', () => speakFi(btn.dataset.ptSpeak, btn));
    });

    const countLbl = document.getElementById('ptCountLbl');
    main.querySelectorAll('.pt-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = parseInt(btn.dataset.qid, 10);
        userAns[qid] = btn.dataset.opt;
        main.querySelectorAll(`.pt-opt-btn[data-qid="${qid}"]`).forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        if (countLbl) countLbl.textContent = `${tr('Đã chọn:', 'Answered:')} ${Object.keys(userAns).length} / ${picked.length} ${tr('câu', 'Qs')}`;
      });
    });

    document.getElementById('ptSubmitBtn').addEventListener('click', () => {
      let totalCorrect = 0;
      const stageStats = { 1: [0, 0], 2: [0, 0], 3: [0, 0], 4: [0, 0], 5: [0, 0], 6: [0, 0] };
      const skillStats = { grammar: [0, 0], vocab: [0, 0], spoken: [0, 0] };
      picked.forEach(q => {
        const sk = q.skill || 'grammar';
        stageStats[q.stage][1]++;
        if (skillStats[sk]) skillStats[sk][1]++;
        const pick = userAns[q.id];
        const ok = pick === q.answer;
        if (ok) {
          totalCorrect++;
          stageStats[q.stage][0]++;
          if (skillStats[sk]) skillStats[sk][0]++;
        }
        main.querySelectorAll(`.pt-opt-btn[data-qid="${q.id}"]`).forEach(b => {
          b.disabled = true;
          b.classList.remove('selected');
          if (b.dataset.opt === q.answer) b.classList.add('correct');
          else if (b.dataset.opt === pick && !ok) b.classList.add('wrong');
        });
        const fb = document.getElementById(`ptFb_${q.id}`);
        if (fb) {
          fb.innerHTML = `<div class="feedback-box ${ok ? 'ok' : 'err'}" style="margin-top:8px;">${ok ? tr('Chính xác!', 'Correct!') : `${tr('Đáp án đúng:', 'Correct answer:')} <strong>${esc(q.answer)}</strong>.`} ${isEn() ? '' : inlineMd(q.reason || '')}</div>`;
        }
      });

      const pct = totalCorrect / picked.length;
      const rec = pct < 0.25 ? { lbl: 'A1 Foundation', u: 1 }
        : pct < 0.45 ? { lbl: 'A2 Everyday', u: 21 }
        : pct < 0.62 ? { lbl: 'B1 Work & Core', u: 46 }
        : pct < 0.77 ? { lbl: 'B2 Business & Natural', u: 76 }
        : pct < 0.9 ? { lbl: 'C1 Mastery & Legal', u: 101 }
        : { lbl: 'C2 Native Fluency', u: 121 };
      const colors = { 1: '#2563EB', 2: '#0284C7', 3: '#16A34A', 4: '#EA580C', 5: '#1E40AF', 6: '#7C3AED' };
      const cefrs = { 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2', 5: 'C1', 6: 'C2' };

      // Find weakest skill for actionable tip
      const skillEntries = ['grammar', 'vocab', 'spoken'].map(k => {
        const [c, t] = skillStats[k];
        return { k, c, t, r: t ? c / t : 1 };
      }).sort((a, b) => a.r - b.r);
      const weak = skillEntries[0];
      const weakTip = weak.k === 'grammar'
        ? tr('Gợi ý: Ưu tiên đọc thẻ Ngữ pháp & làm Bài tập A–D (hoặc tra bảng 12 Thì) trước.', 'Tip: Focus on Grammar lessons, Exercises A–D & the 12 Tenses chart first.')
        : weak.k === 'vocab'
          ? tr('Gợi ý: Ưu tiên quẹt thẻ 3 phút mỗi ngày & học mục Từ vựng cốt lõi trước.', 'Tip: Practice 3-Min Swipe flashcards daily & review Core Vocabulary first.')
          : tr('Gợi ý: Ưu tiên luyện Hội thoại đóng vai, Nghe rảnh tay & Tủ công sở 3 giây!', 'Tip: Focus on Role-play Dialogues, Hands-Free Audio & the 3s Phrasebook!');

      recordStudyActivity();
      playTone('done');
      const resBox = document.getElementById('ptResultBox');
      resBox.innerHTML = `
        <section class="card card-green">
          <h2 style="margin:0 0 6px;">${tr('Kết quả:', 'Score:')} ${totalCorrect} / ${picked.length} (${Math.round(pct * 100)}%) — ${tr('Gợi ý:', 'Recommended:')} ${rec.lbl}</h2>
          <p style="margin:0 0 12px;font-size:13.5px;color:var(--muted);">${tr('Bản đồ <strong>3 kỹ năng</strong> &amp; <strong>6 cấp độ CEFR</strong> (cuộn xuống xem giải thích chi tiết từng câu):', 'Your <strong>3-Skill Breakdown</strong> &amp; <strong>6 CEFR Levels</strong> (scroll down to review every question):')}</p>
          <div class="pt-skills-grid">
            ${['grammar', 'vocab', 'spoken'].map(k => {
              const sm = skillMeta[k];
              const [c, t] = skillStats[k];
              const p = t ? Math.round((c / t) * 100) : 0;
              return `
                <div class="pt-skill-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:13.5px;margin-bottom:6px;">
                    <span>${sm.ico} ${sm.lbl}</span>
                    <span style="color:${sm.color};">${c}/${t} (${p}%)</span>
                  </div>
                  <div class="cefr-bar-track"><div class="cefr-bar-fill" style="width:${p}%;background:${sm.color};"></div></div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="feedback-box ok" style="margin:10px 0 14px;">💡 <strong>${tr('Trọng tâm nên ưu tiên:', 'Priority Focus:')} ${skillMeta[weak.k].lbl}.</strong> ${weakTip}</div>
          <div class="cefr-bars">
            ${[1, 2, 3, 4, 5, 6].map(s => {
              const [c, t] = stageStats[s];
              const p = t ? Math.round((c / t) * 100) : 0;
              return `<div class="cefr-bar-row"><strong>Stage ${s} (${cefrs[s]})</strong><div class="cefr-bar-track"><div class="cefr-bar-fill" style="width:${p}%;background:${colors[s]};"></div></div><span>${c}/${t}</span></div>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-primary" id="ptStartRecBtn">▶ ${bi('Bắt đầu', 'Start')} Unit ${rec.u}</button>
            <input type="text" id="ptNameInp" class="vocab-search" style="max-width:210px;padding:7px 10px;" placeholder="${tr('Tên bạn (in lên thẻ)...', 'Your name for card...')}" value="${esc(localStorage.getItem('efa_learner_name') || '')}">
            <button type="button" class="btn btn-green" id="ptDlCardBtn">📸 ${bi('Tải thẻ kết quả (PNG)', 'Result Card PNG')}</button>
            ${(window.EFA_PRO && !window.EFA_PRO.isProUnlocked()) ? `<button type="button" class="btn btn-orange" id="ptProBtn">👑 ${bi('Mở khóa 150 bài', 'Unlock All')}</button>` : ''}
          </div>
        </section>
      `;
      document.getElementById('ptStartRecBtn').addEventListener('click', () => openUnit(rec.u));
      const ptDl = document.getElementById('ptDlCardBtn');
      if (ptDl && window.EFA_PRO) ptDl.addEventListener('click', () => {
        const nm = document.getElementById('ptNameInp').value.trim();
        try { localStorage.setItem('efa_learner_name', nm); } catch (_) {}
        window.EFA_PRO.downloadPlacementCardPng(nm, totalCorrect, picked.length, rec.lbl, stageStats);
      });
      const ptPro = document.getElementById('ptProBtn');
      if (ptPro && window.EFA_PRO) ptPro.addEventListener('click', () => window.EFA_PRO.openUpgradeModal(null, () => { syncProBtn(); renderUnitList(); }));
      document.getElementById('ptSubmitBtn').disabled = true;
      resBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ================= Vietnamese Pitfall Clinic (700 Traps A1-C2) ================= */
  function renderPitfallClinicView(stageFilter) {
    stopSpeaking();
    stopRecording();
    document.body.classList.add('home-mode');
    const main = document.getElementById('mainContent');
    const allPf = window.ENGLISH_PITFALLS || [];
    if (!allPf.length) {
      main.innerHTML = `<div class="card card-orange"><h2>Chưa có ngân hàng lỗi sai</h2><p>Chạy lại <code>Build-WebData.ps1</code>.</p></div>`;
      return;
    }
    const pool = stageFilter === 'all' ? allPf : allPf.filter(x => x.stage === Number(stageFilter));
    const session = shuffle(pool.slice()).slice(0, 10).map(item => ({
      item,
      swap: Math.random() < 0.5,
      answered: false
    }));
    let score = 0;
    let answeredCount = 0;

    main.innerHTML = `
      <div class="card card-orange">
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;">
          <div>
            <h2 style="margin:0 0 4px;">🩺 Sửa lỗi người Việt hay mắc (${allPf.length} bẫy A1–C2)</h2>
            <p style="margin:0;color:var(--muted);font-size:13.5px;">Mỗi lượt luyện 10 cặp <strong>Câu sai ↔ Câu đúng</strong> rút trực tiếp từ giáo trình — nhanh, thực tế, không lan man.</p>
          </div>
          <button type="button" class="btn btn-sm" id="pfBackBtn">${bi('← Trang chủ', 'Home')}</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;">
          ${[['all', bi('Tất cả', 'All')], ['1', 'A1'], ['2', 'A2'], ['3', 'B1'], ['4', 'B2'], ['5', 'C1'], ['6', 'C2']].map(([k, lbl]) =>
            `<button type="button" class="pill-btn ${String(stageFilter) === k ? 'active' : ''}" data-pfs="${k}">${lbl}</button>`
          ).join('')}
        </div>
      </div>
      <div id="pfScoreBar" class="card" style="padding:10px 16px;font-weight:600;color:var(--blue-deep);">Điểm lượt này: 0 / ${session.length}</div>
      <div>
        ${session.map((s, idx) => {
          const optA = s.swap ? s.item.right : s.item.wrong;
          const optB = s.swap ? s.item.wrong : s.item.right;
          return `
            <div class="pt-q-card" data-pidx="${idx}">
              <div class="pt-q-head">
                <strong>#${idx + 1}. Chọn câu tiếng Anh đúng &amp; tự nhiên (${esc(stripMd(s.item.trap))})</strong>
                <span class="badge">${esc(s.item.cefr)} · Unit ${s.item.unitId}</span>
              </div>
              <div class="pt-opts">
                <button type="button" class="pt-opt-btn" data-pidx="${idx}" data-side="A"><strong>A.</strong> ${inlineMd(optA)}</button>
                <button type="button" class="pt-opt-btn" data-pidx="${idx}" data-side="B"><strong>B.</strong> ${inlineMd(optB)}</button>
              </div>
              <div id="pfFb_${idx}"></div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="card" style="text-align:center;">
        <button type="button" class="btn btn-primary" id="pfNextSetBtn">${bi('🔄 Lượt mới (10 bẫy khác)', 'Next 10 Traps')}</button>
      </div>
    `;

    document.getElementById('pfBackBtn').addEventListener('click', renderDashboard);
    document.getElementById('pfNextSetBtn').addEventListener('click', () => renderPitfallClinicView(stageFilter));
    main.querySelectorAll('[data-pfs]').forEach(btn => {
      btn.addEventListener('click', () => renderPitfallClinicView(btn.dataset.pfs));
    });
    main.querySelectorAll('.pt-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.pidx, 10);
        const s = session[idx];
        if (s.answered) return;
        s.answered = true;
        answeredCount++;
        const rightSide = s.swap ? 'A' : 'B';
        const isOk = btn.dataset.side === rightSide;
        if (isOk) score++;
        playTone(isOk ? 'ok' : 'err');
        main.querySelectorAll(`.pt-opt-btn[data-pidx="${idx}"]`).forEach(b => {
          b.disabled = true;
          if (b.dataset.side === rightSide) b.classList.add('correct');
          else if (b.dataset.side === btn.dataset.side && !isOk) b.classList.add('wrong');
        });
        document.getElementById('pfScoreBar').textContent = `Điểm lượt này: ${score} / ${session.length} (đã trả lời ${answeredCount}/${session.length})`;
        const fb = document.getElementById(`pfFb_${idx}`);
        fb.innerHTML = `<div class="feedback-box ${isOk ? 'ok' : 'err'}" style="margin-top:8px;">
          ${isOk ? 'Chuẩn xác!' : 'Chưa đúng — xem câu chuẩn màu xanh nhé.'} ${inlineMd(s.item.reason)}
          <div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="tts-btn" data-speak="${esc(s.item.right)}">🔊 ${bi('Nghe câu chuẩn', 'Listen')}</button>
            <button type="button" class="btn btn-sm" data-goto="${s.item.unitId}">→ ${bi('Học lại', 'Review')} Unit ${s.item.unitId}</button>
          </div>
        </div>`;
        fb.querySelector('[data-speak]').addEventListener('click', (e) => speakFi(e.currentTarget.dataset.speak, e.currentTarget));
        fb.querySelector('[data-goto]').addEventListener('click', () => openUnit(s.item.unitId));
        if (answeredCount === session.length) { recordStudyActivity(); playTone('done'); }
      });
    });
  }

  /* ================= Open Unit ================= */
  async function openUnit(unitId, tab) {
    stopSpeaking();
    const meta = CATALOG.units.find(u => u.id === unitId);
    if (!meta) return;

    if (window.EFA_PRO && !window.EFA_PRO.isUnitFree(unitId)) {
      window.EFA_PRO.openUpgradeModal(unitId, () => {
        syncProBtn();
        renderUnitList();
        openUnit(unitId, tab);
      });
      return;
    }

    state.lastUnitId = unitId;
    saveState();
    activeViewFn = null;
    activeStageFilter = meta.stage;
    learnCardIdx = 0;
    readingSentIdx = 0;
    activeExPart = 0;
    exShowAll = false;
    document.body.classList.remove('home-mode');
    renderStageTabs();

    const main = document.getElementById('mainContent');
    if (!STAGE_CACHE[meta.stage]) {
      main.innerHTML = `<div class="loading-state">Loading Stage ${meta.stage} (${esc(meta.cefr)}) units&hellip;</div>`;
    }

    try {
      const units = await loadStage(meta.stage);
      const found = units.find(u => u.id === unitId);
      if (!found) throw new Error('Unit not found in stage bundle.');
      currentUnit = found;
      currentTab = tab || 'learn';
      initGamesForUnit(found);
      renderUnitList();
      renderUnitWorkspace();
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch (err) {
      main.innerHTML = `<div class="card card-orange"><h2>Could not load unit</h2><p>${esc(err.message)}</p></div>`;
    }
  }

  function initGamesForUnit(unit) {
    fcState.idx = 0;
    fcState.flipped = false;
    rebuildFlashcardQueue(unit);

    quizState.finished = false;
    quizState.score = 0;
    quizState.streak = 0;
    quizState.idx = 0;
    quizState.answered = false;
    quizState.pool = buildQuizPool(unit);

    builderState.items = buildSentenceItems(unit);
    builderState.idx = 0;
    builderState.picked = [];
    builderState.checked = false;

    clozeState.items = buildClozeItems(unit);
    clozeState.idx = 0;
    clozeState.checked = false;
    clozeState.reveal = false;
  }

  function rebuildFlashcardQueue(unit) {
    const all = getAllUnitVocab(unit);
    let items;
    if (fcState.deck === 'core') items = unit.coreVocab || [];
    else if (fcState.deck === 'glossary') items = all.filter(w => w.cat === 'glossary');
    else if (fcState.deck === 'unmastered') items = all.filter(w => !state.masteredWords[`${unit.id}:${w.n}`]);
    else items = all;
    if (items.length === 0) items = all;
    fcState.queue = shuffle(items);
    fcState.idx = 0;
    fcState.flipped = false;
  }

  function buildQuizPool(unit) {
    const core = unit.coreVocab || [];
    const src = core.length >= 4 ? core : getAllUnitVocab(unit);
    return shuffle(src).slice(0, Math.min(10, src.length));
  }

  function buildSentenceItems(unit) {
    const list = [];
    (unit.patterns || []).forEach(p => {
      const cleanFi = cleanForSpeech(p.kirjakieli);
      const words = cleanFi.replace(/[.!?,;:—–]/g, ' ').split(/\s+/).filter(Boolean);
      if (words.length >= 3 && words.length <= 14) {
        list.push({ fi: stripMd(p.kirjakieli).replace(/\[|\]/g, ''), en: stripMd(p.english), tag: p.tag || 'Pattern' });
      }
    });
    (unit.coreVocab || []).forEach(v => {
      const words = cleanForSpeech(v.example).replace(/[.!?,;:—–]/g, ' ').split(/\s+/).filter(Boolean);
      if (words.length >= 3 && words.length <= 12 && v.sentenceEn) {
        list.push({ fi: stripMd(v.example), en: stripMd(v.sentenceEn), tag: `Word #${v.n}` });
      }
    });
    return shuffle(list).slice(0, 12);
  }

  function buildClozeItems(unit) {
    const list = [];
    (unit.coreVocab || []).forEach(v => {
      const target = v.word.split(/[\/,]/)[0].trim();
      if (!target || target.length < 3 || target.includes(' ')) return;
      const rx = new RegExp(`(^|[^a-zA-ZåäöÅÄÖ])(${target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=[^a-zA-ZåäöÅÄÖ]|$)`, 'i');
      if (rx.test(v.example)) {
        list.push({
          n: v.n,
          target,
          masked: v.example.replace(rx, '$1______'),
          full: v.example,
          meaning: v.meaning,
          sentenceEn: v.sentenceEn,
          stems: v.stems
        });
      }
    });
    return shuffle(list).slice(0, 15);
  }

  /* ================= Render Unit Workspace ================= */
  function renderUnitWorkspace() {
    const u = currentUnit;
    if (!u) return;
    const main = document.getElementById('mainContent');
    const done = !!state.completedUnits[u.id];
    const totalW = (u.coreVocab.length + u.glossary.length) || 90;
    const mastered = getMasteredCountForUnit(u.id, totalW);
    const pct = Math.round((mastered / totalW) * 100);

    main.innerHTML = `
      <header class="unit-header">
        <div class="unit-header-top">
          <div class="unit-badges">
            <span class="badge">Stage ${u.stage}</span>
            <span class="badge badge-orange">${esc(u.cefr)}</span>
            <span class="badge badge-green">${totalW} ${tr('từ vựng', 'words')}</span>
          </div>
          <div class="unit-nav-btns">
            <button type="button" class="btn btn-sm" id="unitHomeBtn" title="${tr('Quay về Trang chủ', 'Back to Home')}">${bi('← Trang chủ', 'Home')}</button>
            <button type="button" class="btn btn-sm" id="unitAudioBtn" title="${tr('Nghe rảnh tay toàn bộ từ vựng bài này', 'Hands-free audio for this unit')}">${bi('🎧 Nghe', 'Audio')}</button>
            <button type="button" class="btn btn-sm" id="prevUnitBtn" ${u.id <= 1 ? 'disabled' : ''}>${bi('← Bài trước', 'Prev')}</button>
            <button type="button" class="btn btn-sm" id="nextUnitBtn" ${u.id >= CATALOG.totalUnits ? 'disabled' : ''}>${bi('Bài sau →', 'Next →')}</button>
            <button type="button" class="btn btn-sm ${done ? 'btn-green' : 'btn-primary'}" id="toggleCompleteBtn">
              ${done ? bi('✓ Đã xong', 'Completed') : bi('Đánh dấu xong', 'Mark Complete')}
            </button>
          </div>
        </div>
        <h1>Unit ${u.id}: ${esc(u.fiTitle)} <button type="button" class="tts-btn" id="speakTitleBtn" title="${tr('Nghe tên bài', 'Listen to title')}">🔊</button></h1>
        <div class="en-sub">${esc(u.enTitle)}</div>
        <div class="unit-progress-wrap">
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span>${tr('Đã thuộc', 'Mastered')} <strong>${mastered}/${totalW}</strong> ${tr('từ', 'words')} (${pct}%)</span>
        </div>
      </header>

      <nav class="unit-tabs" role="tablist">
        <button type="button" class="unit-tab ${currentTab === 'learn' ? 'active' : ''}" data-tab="learn"><span class="tab-ico">📖</span><span class="tab-lbl">${biTab('Học bài', 'Learn')}</span></button>
        <button type="button" class="unit-tab ${currentTab === 'vocab' ? 'active' : ''}" data-tab="vocab"><span class="tab-ico">🗂️</span><span class="tab-lbl">${biTab(`Từ vựng (${totalW})`, `Vocab (${totalW})`)}</span></button>
        <button type="button" class="unit-tab ${currentTab === 'games' ? 'active' : ''}" data-tab="games"><span class="tab-ico">⚡</span><span class="tab-lbl">${biTab('Ôn tập', 'Practice')}</span></button>
        <button type="button" class="unit-tab ${currentTab === 'dialogue' ? 'active' : ''}" data-tab="dialogue"><span class="tab-ico">🎧</span><span class="tab-lbl">${biTab('Nghe &amp; Đọc', 'Listen &amp; Read')}</span></button>
        <button type="button" class="unit-tab ${currentTab === 'exercises' ? 'active' : ''}" data-tab="exercises"><span class="tab-ico">✍️</span><span class="tab-lbl">${biTab('Bài tập', 'Exercises')}</span></button>
      </nav>

      <div id="tabPanel"></div>
    `;

    document.getElementById('unitHomeBtn').addEventListener('click', renderDashboard);
    document.getElementById('prevUnitBtn').addEventListener('click', () => openUnit(u.id - 1, currentTab));
    document.getElementById('nextUnitBtn').addEventListener('click', () => openUnit(u.id + 1, currentTab));
    const uAudioBtn = document.getElementById('unitAudioBtn');
    if (uAudioBtn && window.EFA_STUDIO) {
      uAudioBtn.addEventListener('click', () => {
        window.EFA_STUDIO.renderAudioPlayerView(document.getElementById('mainContent'), {
          onBack: () => openUnit(u.id, currentTab),
          stopAudio: () => { stopSpeaking(); stopRecording(); window.EFA_STUDIO.stopAutoPlayer(); },
          speak: (t, b) => speakFi(t, b),
          speakSeq: (t, cb) => speakFi(t, null, cb, true),
          getLastUnitId: () => u.id,
          loadStageByUnit: async (uid) => {
            const meta = CATALOG.units.find(x => x.id === Number(uid)) || CATALOG.units[0];
            return loadStage(meta.stage);
          },
          markMastered: (k, val) => { state.masteredWords[k] = !!val; saveState(); },
          recordStudyActivity,
          playTone,
          onProChange: () => { syncProBtn(); renderUnitList(); }
        }, u.id);
      });
    }
    document.getElementById('speakTitleBtn').addEventListener('click', (e) => speakFi(u.fiTitle, e.currentTarget));
    document.getElementById('toggleCompleteBtn').addEventListener('click', () => {
      state.completedUnits[u.id] = !state.completedUnits[u.id];
      saveState();
      renderUnitList();
      renderUnitWorkspace();
      showToast(state.completedUnits[u.id] ? `Unit ${u.id} marked complete!` : `Unit ${u.id} unmarked.`);
    });

    main.querySelectorAll('.unit-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        stopSpeaking();
        currentTab = btn.dataset.tab;
        main.querySelectorAll('.unit-tab').forEach(b => b.classList.toggle('active', b === btn));
        renderActiveTab();
        window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      });
    });

    renderActiveTab();
  }

  function renderActiveTab() {
    const panel = document.getElementById('tabPanel');
    if (!panel || !currentUnit) return;
    if (currentTab === 'learn') renderLearnTab(panel, currentUnit);
    else if (currentTab === 'vocab') renderVocabTab(panel, currentUnit);
    else if (currentTab === 'games') renderGamesTab(panel, currentUnit);
    else if (currentTab === 'dialogue') renderDialogueTab(panel, currentUnit);
    else if (currentTab === 'exercises') renderExercisesTab(panel, currentUnit);
  }

  /* ================= TAB 1: Learn & Grammar (Bite-Sized Deck) ================= */
  function renderLearnTab(panel, u) {
    const warmupAns = u.answers && u.answers.warmupAnswerMd;
    const objHtml = (u.objectives || []).map((o, idx) => {
      const k = `${u.id}:obj:${idx}`;
      return `<li><label><input type="checkbox" data-obj="${k}" ${state.checkedObjectives[k] ? 'checked' : ''}><span>${inlineMd(o)}</span></label></li>`;
    }).join('');

    const warmupHtml = (u.warmup || []).map(w => `<li>${inlineMd(w)}</li>`).join('');

    const pitfallsHtml = (u.grammarPitfalls && u.grammarPitfalls.length)
      ? `<div class="table-scroll"><table>
          <thead><tr><th>#</th><th>Lỗi hay mắc</th><th>Câu sai</th><th>Câu đúng</th><th>Lý do ngắn gọn</th></tr></thead>
          <tbody>${u.grammarPitfalls.map(p => `
            <tr>
              <td data-label="#"><strong>${esc(p.num)}</strong></td>
              <td data-label="${tr('Lỗi hay mắc', 'Trap')}"><strong>${inlineMd(p.trap)}</strong></td>
              <td data-label="${tr('Câu sai', 'Wrong')}" class="pitfall-wrong">${inlineMd(p.wrong)}</td>
              <td data-label="${tr('Câu đúng', 'Right')}" class="pitfall-right">${inlineMd(p.right)}</td>
              <td data-label="${tr('Lý do', 'Why')}">${inlineMd(p.reason)}</td>
            </tr>
          `).join('')}</tbody>
        </table></div>`
      : mdToHtml(u.grammarPitfallsMd);

    const patternsHtml = (u.patterns || []).map((p) => `
      <div class="pattern-card">
        ${p.tag ? `<div class="pattern-tag">${esc(p.tag)}</div>` : ''}
        <div class="pattern-row">
          <span class="pattern-fi"><strong>${tr('Chuẩn:', 'Standard:')}</strong> ${inlineMd(p.kirjakieli)}</span>
          <button type="button" class="tts-btn" data-speak="${esc(p.kirjakieli)}">${bi('🔊 Nghe', 'Listen')}</button>
        </div>
        <div class="pattern-row">
          <span class="pattern-puhe"><strong>${tr('Tự nhiên:', 'Natural:')}</strong> ${inlineMd(p.puhekieli)}</span>
          <button type="button" class="tts-btn" data-speak="${esc(p.puhekieli)}">${bi('🔊 Tự nhiên', 'Natural')}</button>
        </div>
        <div class="pattern-en">🇻🇳 ${inlineMd(p.english)}</div>
      </div>
    `).join('');

    const grammarChunks = splitGrammarSections(u.grammarMd);
    const objRawText = [
      (u.objectives || []).join('\n'),
      (u.warmup || []).join('\n')
    ].filter(Boolean).join('\n');
    const pitfallsRawText = (u.grammarPitfalls && u.grammarPitfalls.length)
      ? u.grammarPitfalls.map(p => `${p.num}. ${p.trap} | Wrong: ${p.wrong} | Right: ${p.right} | ${p.reason}`).join('\n')
      : (u.grammarPitfallsMd || '');

    const slides = [];
    slides.push({
      shortTitle: 'Mục tiêu & Khởi động',
      tone: 'tone-blue',
      rawText: objRawText,
      html: `
        <h2>🎯 Mục tiêu bài học</h2>
        <ul class="checklist" style="margin-bottom:16px;">${objHtml}</ul>
        ${warmupHtml ? `
          <h3>⚡ Khởi động nhanh 5 phút</h3>
          <div class="md-body"><ol>${warmupHtml}</ol></div>
          ${warmupAns ? `
            <button type="button" class="btn btn-sm btn-green" id="toggleWarmupAnsBtn">Xem đáp án Khởi động</button>
            <div id="warmupAnsBox" class="answer-drawer hidden md-body">${mdToHtml(warmupAns)}</div>
          ` : ''}
        ` : ''}
      `
    });
    function cleanShortTitle(raw, fallback) {
      let s = String(raw || '').replace(/^\d+\.\d*\s*/, '').replace(/\*\*/g, '').replace(/`/g, '').trim();
      if (!s) return fallback;
      const noPar = s.replace(/\s*\([^)]*$/, '').trim();
      if (noPar.length >= 12 && noPar.length <= 36) s = noPar;
      if (s.length <= 36) return s;
      const cut = s.slice(0, 35).replace(/\s+\S*$/, '').replace(/[\s(&/–—:-]+$/, '');
      return (cut || s.slice(0, 34)) + '…';
    }
    grammarChunks.forEach((ch, ci) => {
      const hTitle = ch.title || formatGrammarTitle(u.grammarHeading || 'Ngữ pháp trọng tâm');
      slides.push({
        shortTitle: cleanShortTitle(ch.title, `Ngữ pháp ${ci + 1}`),
        tone: ci % 2 === 0 ? 'tone-purple' : 'tone-blue',
        rawText: (ch.title ? ch.title + '\n' : '') + (ch.md || ''),
        html: `
          <h2>💡 ${inlineMd(hTitle)}</h2>
          <div class="md-body">${mdToHtml(ch.md)}</div>
        `
      });
    });
    slides.push({
      shortTitle: 'Mẫu câu Chuẩn ↔ Tự nhiên',
      tone: 'tone-green',
      rawText: '',
      html: `
        <h2>💬 Mẫu câu giao tiếp cốt lõi (Chuẩn ↔ Tự nhiên)</h2>
        <div class="pattern-grid">${patternsHtml}</div>
      `
    });
    if (pitfallsHtml) {
      slides.push({
        shortTitle: 'Lỗi người Việt hay mắc',
        tone: 'tone-orange',
        rawText: pitfallsRawText,
        html: `
          <h2>⚠️ Lỗi ngữ pháp thường gặp</h2>
          <div class="md-body">${pitfallsHtml}</div>
        `
      });
    }

    const vpCatInfo = {
      signs:  { key: 'signs',  title: '🚧 100 Biển báo Công cộng', btn: '🖼️ Xem trọn bộ 100 Biển báo & Nghĩa', heading: '🚧 100 Biển báo, Biển hiệu Nơi Công cộng' },
      memes:  { key: 'memes',  title: '🎭 99 Memes Hài hước',      btn: '🖼️ Xem trọn bộ 99 Memes & Dịch nghĩa', heading: '🎭 99 Câu Chế Hài Hước & Chơi chữ' },
      quotes: { key: 'quotes', title: '💬 108 Quotes Truyền cảm hứng', btn: '🖼️ Xem trọn bộ 108 Quotes & Dịch nghĩa', heading: '💬 108 Câu Trích Dẫn Truyền Cảm Hứng' }
    };
    const origPack = (u.visualPackCat && vpCatInfo[u.visualPackCat]) ? vpCatInfo[u.visualPackCat] : null;
    if (origPack && window.EFA_STUDIO && window.EFA_STUDIO.renderVisualPackHtml) {
      slides.unshift({
        shortTitle: origPack.title,
        tone: 'tone-orange',
        rawText: '',
        html: `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;">${esc(origPack.heading)}</h2>
            <button type="button" class="btn btn-sm btn-primary" data-open-full-vp="${origPack.key}">${bi('🔍 Mở toàn màn hình', 'Full Gallery')}</button>
          </div>
          <p style="font-size:13px;color:var(--muted);margin:0 0 12px;">${tr('Bấm vào từng hình để phóng to nét căng · Dịch nghĩa tiếng Việt nằm ngay dưới mỗi hình!', 'Tap any card to zoom at full sharpness · Full translation underneath every card!')}</p>
          <div id="unitVpInline">${window.EFA_STUDIO.renderVisualPackHtml(origPack.key, { limit: 12, showAll: false })}</div>
        `
      });
    }

    const hasRiddles = Array.isArray(u.riddles) && u.riddles.length > 0;
    const riddlesHtml = hasRiddles ? `
      <section class="card card-orange" id="riddlesCard">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <h2 style="margin:0;">🧩 ${tr(`Thử thách ${u.riddles.length} Câu đố Tiếng Anh (Ẩn đáp án!)`, `${u.riddles.length} English Riddles (Hidden Answers!)`)}</h2>
          <button type="button" class="btn btn-sm" id="toggleAllRiddlesBtn">${bi('👁️ Mở / Ẩn tất cả', 'Reveal / Hide All')}</button>
        </div>
        <p style="font-size:13.5px;color:var(--muted);margin:0 0 10px;">${tr('Đọc kỹ <strong>gợi ý từ mới</strong> rồi tự đoán trước khi bấm xem đáp án nhé!', 'Read the <strong>vocabulary hints</strong> and try guessing before revealing!')}</p>
        <div class="riddle-grid">
          ${u.riddles.map((r, ri) => `
            <article class="riddle-card" data-riddle-idx="${ri}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span class="badge">#${r.num}</span>
                <button type="button" class="vp-note-speak" data-speak="${esc(r.q)}" title="Nghe câu đố">🔊</button>
              </div>
              <p class="riddle-q">${esc(r.q)}</p>
              ${r.qVi ? `<p class="riddle-q-vi vi-only">${esc(r.qVi)}</p>` : ''}
              <div class="riddle-hints">
                ${(r.hints || []).map(h => `<span class="riddle-hint-chip"><strong>${esc(h.word)}</strong>: ${esc(h.vi)}</span>`).join('')}
              </div>
              <button type="button" class="btn btn-sm btn-primary" data-reveal-riddle="${ri}">🔍 ${bi('Xem đáp án & Giải thích', 'Reveal Answer')}</button>
              <div class="riddle-answer">
                <div><strong>${esc(r.ansEn)}</strong></div>
                <div class="vi-only" style="margin-top:3px;color:var(--muted);">${esc(r.ansVi)}</div>
              </div>
            </article>
          `).join('')}
        </div>
      </section>
    ` : '';

    const alphaPhonicsInline = (u.id === 1 && window.EFA_STUDIO && window.EFA_STUDIO.renderAlphabetPhonicsHtml) ? `
      <section class="card card-blue" id="alphaPhonicsCard">
        <h2 style="margin:0 0 6px;">🔤 ${tr('Bảng Chữ Cái & Ngữ Âm A–Z (Chạm để nghe!)', 'Interactive A–Z Alphabet Phonics')}</h2>
        ${window.EFA_STUDIO.renderAlphabetPhonicsHtml()}
      </section>
    ` : '';

    if (u.visualPackCat === 'signs') {
      const signWords = (u.coreVocab || []).filter(v => !!renderPublicSignSvg(v.word));
      if (signWords.length) {
        slides.push({
          shortTitle: '15 Biển báo Công cộng',
          tone: 'tone-green',
          rawText: signWords.map(s => `${s.word}: ${s.meaning}`).join('\n'),
          html: `
            <h2>🚧 Bộ 15 Biển báo Nơi Công cộng (Public Signs)</h2>
            <p style="font-size:13.5px;color:var(--muted);margin:0 0 12px;">${tr('Bấm vào từng biển báo để nghe phát âm tiếng Anh chuẩn!', 'Tap any sign to hear its English pronunciation!')}</p>
            <div class="sign-gallery">
              ${signWords.map(sw => `
                <button type="button" class="sign-card" data-speak="${esc(sw.word)}">
                  <div class="sign-card-svg">${renderPublicSignSvg(sw.word)}</div>
                  <strong>${esc(sw.word)}</strong>
                  <span class="vi-only">${inlineMd(sw.meaning)}</span>
                </button>
              `).join('')}
            </div>
          `
        });
      }
    }

    if (learnCardIdx >= slides.length) learnCardIdx = 0;
    if (learnCardIdx < 0) learnCardIdx = 0;

    const totalUnitWords = (u.coreVocab ? u.coreVocab.length : 0) + (u.glossary ? u.glossary.length : 0);
    const lessonMapHtml = `
      <div class="lesson-map-card">
        <div class="lesson-map-head">
          <strong>🗺️ ${tr('Tổng quan bài học hôm nay:', "Today's Lesson Map:")}</strong>
          <button type="button" class="btn btn-sm btn-green" id="jumpVocabMapBtn">🗂️ ${tr(`${totalUnitWords} từ vựng →`, `${totalUnitWords} words →`)}</button>
        </div>
        <div class="lesson-map-pills">
          ${slides.map((sl, si) => `<button type="button" class="lesson-pill-btn ${learnDeckMode && si === learnCardIdx ? 'active' : ''}" data-jump-slide="${si}">${si + 1}. ${esc(sl.shortTitle)}</button>`).join('')}
        </div>
      </div>
    `;

    const noteRaw = learnDeckMode
      ? (slides[learnCardIdx].rawText || '')
      : (u.grammarMd || '');
    const enNoteHtml = `
      <div class="en-only-block en-grammar-note">
        <div class="en-grammar-note-inner">
          <span>🌍 <strong>English-Only Mode:</strong> Vietnamese translations are hidden across Vocab, Practice, Audio, IPA &amp; Stories. Detailed grammar notes below are written in Vietnamese — tap <strong>🌐 Translate</strong> for instant English!</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            ${noteRaw ? `<a class="en-tool-btn" href="${esc(translateViToEnUrl(noteRaw))}" target="_blank" rel="noopener">🌐 Translate This Slide</a>` : ''}
            <button type="button" class="en-tool-btn" id="enSwitchBackViBtn">🇻🇳 Show VI</button>
          </div>
        </div>
      </div>
    `;

    if (learnDeckMode) {
      const s = slides[learnCardIdx];
      const isLast = learnCardIdx === slides.length - 1;
      panel.innerHTML = `
        ${enNoteHtml}
        ${lessonMapHtml}
        <div class="step-deck-wrap">
          <div class="step-deck-head">
            <div class="step-deck-label">
              <span class="step-deck-badge">${tr('Bước', 'Step')} ${learnCardIdx + 1} / ${slides.length}</span>
              <span>${esc(s.shortTitle)}</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              ${s.rawText ? `<a class="en-tool-btn en-only-el" href="${esc(translateViToEnUrl(s.rawText))}" target="_blank" rel="noopener">🌐 Translate Slide</a>` : ''}
              <button type="button" class="btn btn-sm" id="toggleLearnModeBtn">${bi('📄 Xem cả trang', 'Full Page')}</button>
            </div>
          </div>
          <section class="step-deck-card ${s.tone}">
            ${s.html}
          </section>
          <div class="step-deck-nav">
            <button type="button" class="step-nav-circle" id="learnPrevBtn" ${learnCardIdx === 0 ? 'disabled' : ''} aria-label="${tr('Bước trước', 'Previous step')}">‹</button>
            <div class="step-dots">
              ${slides.map((_, i) => `<button type="button" class="step-dot ${i === learnCardIdx ? 'active' : ''}" data-ldot="${i}" title="${tr('Bước', 'Step')} ${i + 1}"></button>`).join('')}
            </div>
            ${isLast
              ? `<button type="button" class="btn btn-primary" id="goVocabTabBtn">${bi('🗂️ Học Từ vựng →', 'Vocab →')}</button>`
              : `<button type="button" class="btn btn-primary" id="learnNextBtn">${bi('Tiếp theo ›', 'Next ›')}</button>`
            }
          </div>
        </div>
      `;
    } else {
      const accGroupsHtml = grammarChunks.map((ch, ci) => {
        const hTitle = ch.title || formatGrammarTitle(u.grammarHeading || 'Ngữ pháp trọng tâm');
        return `
          <details class="grammar-acc" id="gacc_${ci}" ${ci === 0 ? 'open' : ''}>
            <summary><span>💡 ${inlineMd(hTitle)}</span><span class="acc-caret">▾</span></summary>
            <div class="grammar-acc-body md-body">${mdToHtml(ch.md)}</div>
          </details>
        `;
      }).join('');
      const signGalleryFull = u.visualPackCat === 'signs' ? (() => {
        const signWords = (u.coreVocab || []).filter(v => !!renderPublicSignSvg(v.word));
        if (!signWords.length) return '';
        return `
          <section class="card card-green" id="signGalleryCard">
            <h2 style="margin:0 0 8px;">🚧 Bộ 15 Biển báo Nơi Công cộng (Public Signs)</h2>
            <div class="sign-gallery">
              ${signWords.map(sw => `
                <button type="button" class="sign-card" data-speak="${esc(sw.word)}">
                  <div class="sign-card-svg">${renderPublicSignSvg(sw.word)}</div>
                  <strong>${esc(sw.word)}</strong>
                  <span class="vi-only">${inlineMd(sw.meaning)}</span>
                </button>
              `).join('')}
            </div>
          </section>`;
      })() : '';
      panel.innerHTML = `
        ${enNoteHtml}
        ${lessonMapHtml}
        <div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
          <button type="button" class="btn btn-sm btn-primary" id="toggleLearnModeBtn">${bi('🃏 Học từng thẻ', 'Step Cards')}</button>
        </div>
        ${alphaPhonicsInline}
        ${riddlesHtml}
        ${origPack && window.EFA_STUDIO && window.EFA_STUDIO.renderVisualPackHtml ? `
        <section class="card card-orange">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;">${esc(origPack.heading)}</h2>
            <button type="button" class="btn btn-sm btn-primary" data-open-full-vp="${origPack.key}">${bi('🔍 Mở toàn màn hình', 'Full Gallery')}</button>
          </div>
          <div id="unitVpInline">${window.EFA_STUDIO.renderVisualPackHtml(origPack.key, { limit: 12, showAll: false })}</div>
        </section>` : ''}
        <section class="card card-blue" id="learnSecObj">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <h2 style="margin:0;">1. Mục tiêu &amp; Khởi động ôn bài</h2>
            ${objRawText ? `<a class="en-tool-btn en-only-el" href="${esc(translateViToEnUrl(objRawText))}" target="_blank" rel="noopener">🌐 Translate</a>` : ''}
          </div>
          <ul class="checklist" style="margin-bottom:16px;">${objHtml}</ul>
          ${warmupHtml ? `
            <h3>Ôn nhanh 5 phút</h3>
            <div class="md-body"><ol>${warmupHtml}</ol></div>
            ${warmupAns ? `
              <button type="button" class="btn btn-sm btn-green" id="toggleWarmupAnsBtn">Xem đáp án Khởi động</button>
              <div id="warmupAnsBox" class="answer-drawer hidden md-body">${mdToHtml(warmupAns)}</div>
            ` : ''}
          ` : ''}
        </section>

        <section class="card" id="learnSecGram">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h2 style="margin:0;">2. ${inlineMd(formatGrammarTitle(u.grammarHeading || 'Ngữ pháp trọng tâm'))}</h2>
            ${u.grammarMd ? `<a class="en-tool-btn en-only-el" href="${esc(translateViToEnUrl(u.grammarMd))}" target="_blank" rel="noopener">🌐 Translate</a>` : ''}
          </div>
          <div class="grammar-acc-list">${accGroupsHtml}</div>
        </section>

        ${signGalleryFull}

        ${pitfallsHtml ? `
        <section class="card card-orange" id="learnSecPitfalls">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <h2 style="margin:0;">⚠️ Lỗi ngữ pháp thường gặp</h2>
            ${pitfallsRawText ? `<a class="en-tool-btn en-only-el" href="${esc(translateViToEnUrl(pitfallsRawText))}" target="_blank" rel="noopener">🌐 Translate</a>` : ''}
          </div>
          <div class="md-body">${pitfallsHtml}</div>
        </section>` : ''}

        <section class="card card-green" id="learnSecPatterns">
          <h2>3. Mẫu câu giao tiếp cốt lõi (Chuẩn ↔ Tự nhiên)</h2>
          <div class="pattern-grid">${patternsHtml}</div>
        </section>
      `;
    }

    const jvBtn = document.getElementById('jumpVocabMapBtn');
    if (jvBtn) jvBtn.addEventListener('click', () => {
      currentTab = 'vocab';
      document.querySelectorAll('.unit-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'vocab'));
      renderActiveTab();
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
    panel.querySelectorAll('[data-jump-slide]').forEach(btn => btn.addEventListener('click', () => {
      const si = parseInt(btn.dataset.jumpSlide, 10);
      if (learnDeckMode) {
        learnCardIdx = si;
        renderLearnTab(panel, u);
      } else {
        const gStart = origPack ? 2 : 1;
        const gEnd = gStart + grammarChunks.length - 1;
        let targetEl = null;
        if (origPack && si === 0) targetEl = document.getElementById('unitVpInline');
        else if (si === (origPack ? 1 : 0)) targetEl = document.getElementById('learnSecObj');
        else if (si >= gStart && si <= gEnd) {
          targetEl = document.getElementById(`gacc_${si - gStart}`);
          if (targetEl) targetEl.open = true;
        } else if (si === gEnd + 1) targetEl = document.getElementById('learnSecPatterns');
        else if (u.visualPackCat === 'signs' && slides[si] && slides[si].shortTitle.includes('Biển báo')) targetEl = document.getElementById('signGalleryCard');
        else targetEl = document.getElementById('learnSecPitfalls');
        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }));
    const bindInlineVp = (root, catKey) => {
      let curLim = 12;
      const rebind = () => {
        root.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => {
          if (window.EFA_STUDIO && window.EFA_STUDIO.openImgLightbox) window.EFA_STUDIO.openImgLightbox(b.dataset.zoom, b.dataset.zoomCap);
        }));
        root.querySelectorAll('[data-speak]').forEach(b => b.addEventListener('click', () => speakFi(b.dataset.speak, b)));
        const mb = root.querySelector('[data-vp-more]');
        if (mb) mb.addEventListener('click', () => {
          curLim += 18;
          root.innerHTML = window.EFA_STUDIO.renderVisualPackHtml(catKey, { limit: curLim, showAll: false });
          rebind();
        });
        const ab = root.querySelector('[data-vp-all]');
        if (ab) ab.addEventListener('click', () => {
          root.innerHTML = window.EFA_STUDIO.renderVisualPackHtml(catKey, { showAll: true });
          rebind();
        });
      };
      rebind();
    };
    const inlineVpEl = document.getElementById('unitVpInline');
    if (inlineVpEl && origPack) bindInlineVp(inlineVpEl, origPack.key);
    const alphaEl = document.getElementById('alphaPhonicsCard');
    if (alphaEl && window.EFA_STUDIO && window.EFA_STUDIO.bindAlphabetPhonics) {
      window.EFA_STUDIO.bindAlphabetPhonics(alphaEl, (t, btn) => speakFi(t, btn));
    }
    panel.querySelectorAll('[data-reveal-riddle]').forEach(btn => btn.addEventListener('click', () => {
      const card = btn.closest('.riddle-card');
      if (!card) return;
      const open = card.classList.toggle('revealed');
      btn.textContent = open ? tr('🙈 Ẩn đáp án', '🙈 Hide Answer') : tr('🔍 Xem đáp án & Giải thích', '🔍 Reveal Answer');
    }));
    const togAllRid = document.getElementById('toggleAllRiddlesBtn');
    if (togAllRid) {
      let allOpen = false;
      togAllRid.addEventListener('click', () => {
        allOpen = !allOpen;
        panel.querySelectorAll('.riddle-card').forEach(c => c.classList.toggle('revealed', allOpen));
        panel.querySelectorAll('[data-reveal-riddle]').forEach(b => {
          b.textContent = allOpen ? tr('🙈 Ẩn đáp án', '🙈 Hide Answer') : tr('🔍 Xem đáp án & Giải thích', '🔍 Reveal Answer');
        });
      });
    }
    panel.querySelectorAll('#riddlesCard [data-speak]').forEach(b => b.addEventListener('click', () => speakFi(b.dataset.speak, b)));
    panel.querySelectorAll('[data-open-full-vp]').forEach(b => b.addEventListener('click', () => {
      if (window.EFA_STUDIO && window.EFA_STUDIO.renderVisualPackView) {
        activeViewFn = () => window.EFA_STUDIO.renderVisualPackView(document.getElementById('mainContent'), {
          onBack: () => openUnit(u.id, 'learn'),
          stopAudio: () => { stopSpeaking(); stopRecording(); },
          speak: (t, btn) => speakFi(t, btn),
          playTone
        }, b.dataset.openFullVp);
        activeViewFn();
      }
    }));

    const modeBtn = document.getElementById('toggleLearnModeBtn');
    if (modeBtn) modeBtn.addEventListener('click', () => { learnDeckMode = !learnDeckMode; renderLearnTab(panel, u); });
    const backViBtn = document.getElementById('enSwitchBackViBtn');
    if (backViBtn) backViBtn.addEventListener('click', () => {
      const lt = document.getElementById('langToggle');
      if (lt) lt.click();
    });
    const prevBtn = document.getElementById('learnPrevBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => { learnCardIdx--; renderLearnTab(panel, u); });
    const nextBtn = document.getElementById('learnNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => { learnCardIdx++; renderLearnTab(panel, u); });
    panel.querySelectorAll('[data-ldot]').forEach(d => d.addEventListener('click', () => {
      learnCardIdx = parseInt(d.dataset.ldot, 10);
      renderLearnTab(panel, u);
    }));
    const gvBtn = document.getElementById('goVocabTabBtn');
    if (gvBtn) gvBtn.addEventListener('click', () => {
      const vt = document.querySelector('.unit-tab[data-tab="vocab"]');
      if (vt) vt.click();
    });

    panel.querySelectorAll('[data-obj]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.checkedObjectives[cb.dataset.obj] = cb.checked;
        saveState();
      });
    });

    const wBtn = document.getElementById('toggleWarmupAnsBtn');
    const wBox = document.getElementById('warmupAnsBox');
    if (wBtn && wBox) {
      wBtn.innerHTML = bi('Xem đáp án', 'Show Key');
      wBtn.addEventListener('click', () => {
        const hidden = wBox.classList.toggle('hidden');
        wBtn.innerHTML = hidden ? bi('Xem đáp án', 'Show Key') : bi('Ẩn đáp án', 'Hide Key');
      });
    }

    panel.querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', () => speakFi(btn.dataset.speak, btn));
    });
  }

  /* ================= TAB 2: Vocabulary & Pictures ================= */
  function renderVocabTab(panel, u) {
    const all = getAllUnitVocab(u);
    const filtered = all.filter(item => {
      if (vocabCatFilter === 'unmastered' && state.masteredWords[`${u.id}:${item.n}`]) return false;
      if (vocabCatFilter !== 'all' && vocabCatFilter !== 'unmastered' && item.cat !== vocabCatFilter) return false;
      if (vocabQuery) {
        const q = vocabQuery.toLowerCase();
        const hay = `${item.word} ${item.meaning} ${item.example} ${item.sentenceEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const vpHtml = (u.vocabPitfalls && u.vocabPitfalls.length)
      ? `<div class="table-scroll"><table>
          <thead><tr><th>#</th><th>Cặp từ dễ nhầm</th><th>Điểm khác biệt</th><th>Ví dụ phân biệt</th></tr></thead>
          <tbody>${u.vocabPitfalls.map(p => `
            <tr>
              <td data-label="#"><strong>${esc(p.num)}</strong></td>
              <td data-label="${tr('Cặp từ dễ nhầm', 'Pair')}"><strong>${inlineMd(p.words)}</strong></td>
              <td data-label="${tr('Khác biệt', 'Difference')}">${inlineMd(p.distinction)}</td>
              <td data-label="${tr('Ví dụ', 'Example')}">${inlineMd(p.example)}</td>
            </tr>
          `).join('')}</tbody>
        </table></div>`
      : mdToHtml(u.vocabPitfallsMd);

    const vocabMapHtml = filtered.length ? `
      <div class="vocab-map-card">
        <div class="lesson-map-head">
          <strong>🗺️ ${tr(`Tổng quan ${filtered.length} từ vựng (bấm để nghe &amp; nhảy tới thẻ):`, `Quick Word Map (${filtered.length} words — tap to jump):`)}</strong>
          <button type="button" class="btn btn-sm" id="toggleVocabMapBtn">${vocabMapOpen ? bi('Thu gọn', 'Hide') : bi('Mở bảng từ', 'Show')}</button>
        </div>
        <div class="vocab-map-chips ${vocabMapOpen ? '' : 'hidden'}" id="vocabMapChips">
          ${filtered.map(it => {
            const done = !!state.masteredWords[`${u.id}:${it.n}`];
            return `<button type="button" class="vocab-chip ${done ? 'done' : ''}" data-jump-vn="${it.n}" data-chip-word="${esc(it.word)}">${done ? '✓ ' : ''}<span>#${it.n}</span> ${esc(it.word)}</button>`;
          }).join('')}
        </div>
      </div>
    ` : '';

    const vpTabMap = {
      signs:  { key: 'signs',  label: '🖼️ Xem trọn bộ 100 Biển báo & Nghĩa' },
      memes:  { key: 'memes',  label: '🖼️ Xem trọn bộ 99 Memes & Dịch nghĩa' },
      quotes: { key: 'quotes', label: '🖼️ Xem trọn bộ 108 Quotes & Dịch nghĩa' }
    };
    const vpBanner = (u.visualPackCat && vpTabMap[u.visualPackCat]) ? `
      <div class="vp-vocab-banner">
        <span>${tr('Bài này có trọn bộ <strong>hình nét kèm dịch nghĩa tiếng Việt từng tấm</strong>!', 'This unit includes the <strong>full HD visual card pack with translations</strong>!')}</span>
        <button type="button" class="btn btn-sm btn-orange" id="openUnitVpFromVocab">${vpTabMap[u.visualPackCat].label}</button>
      </div>` : '';

    panel.innerHTML = `
      ${vpBanner}
      <div class="vocab-toolbar">
        <div class="filter-pills">
          ${[
            ['all', `${bi('Tất cả', 'All')} (${all.length})`],
            ['core', `${bi('Cốt lõi', 'Core')} (${(u.coreVocab || []).filter(x => x.cat === 'core').length})`],
            ['collocation', `${bi('Cụm từ', 'Phrases')} (${(u.coreVocab || []).filter(x => x.cat === 'collocation').length})`],
            ['puhekieli', `${bi('Tự nhiên', 'Natural')} (${(u.coreVocab || []).filter(x => x.cat === 'puhekieli').length})`],
            ['glossary', `${bi('Mở rộng', 'Glossary')} (${(u.glossary || []).length})`],
            ['unmastered', bi('Chưa thuộc', 'To Learn')]
          ].map(([k, lbl]) => `<button type="button" class="pill-btn ${vocabCatFilter === k ? 'active' : ''}" data-cat="${k}">${lbl}</button>`).join('')}
        </div>
        <input type="search" class="vocab-search" id="vocabSearchInput" placeholder="${tr('Lọc từ trong bài này...', 'Filter words in this unit...')}" value="${esc(vocabQuery)}">
        <button type="button" class="btn btn-sm" id="toggleVocabCompactBtn">${vocabCompactMode ? bi('💬 Hiện ví dụ', 'Show Examples') : bi('✨ Thu gọn', 'Compact')}</button>
      </div>

      ${vocabMapHtml}

      ${filtered.length === 0
        ? `<div class="card"><p style="margin:0;color:var(--muted);">${tr('Không có từ nào khớp bộ lọc. Hãy chọn <strong>Tất cả</strong> hoặc xóa từ khóa tìm kiếm.', 'No words match your filter. Select <strong>All</strong> or clear the search.')}</p></div>`
        : `<div class="vocab-grid" id="vocabGrid">
            ${filtered.map(item => {
              const mk = `${u.id}:${item.n}`;
              const mastered = !!state.masteredWords[mk];
              const catBadge = item.cat === 'puhekieli' ? tr('Tự nhiên', 'Natural') : item.cat === 'collocation' ? tr('Cụm từ', 'Phrase') : item.cat === 'glossary' ? tr('Mở rộng', 'Glossary') : tr('Cốt lõi', 'Core');
              return `
                <article class="vocab-card ${mastered ? 'mastered' : ''}" data-vn="${item.n}">
                  <div class="vocab-top">
                    ${renderPicTile(item, false)}
                    <div class="vocab-head">
                      <div class="vocab-num-row">
                        <span class="vocab-num">#${item.n}</span>
                        <span class="badge ${item.cat === 'puhekieli' ? 'badge-orange' : item.cat === 'glossary' ? 'badge-green' : ''}">${catBadge}</span>
                      </div>
                      <div class="vocab-word">${esc(item.word)}</div>
                      ${item.stems ? `<div class="vocab-stems">${inlineMd(item.stems)}</div>` : ''}
                      <div class="vocab-meaning">${inlineMd(item.meaning)}</div>
                    </div>
                  </div>
                  <div class="en-tools-row">
                    <button type="button" class="en-tool-btn" data-endef="${esc(item.word)}" data-defbox="edef_${item.n}">📖 Definition</button>
                    <a class="en-tool-btn" href="${esc(translateUrl(item.word + (item.example ? ' — ' + item.example : '')))}" target="_blank" rel="noopener">🌐 Translate</a>
                  </div>
                  <div class="en-def-box hidden" id="edef_${item.n}"></div>
                  ${item.example ? `
                    ${vocabCompactMode ? `<button type="button" class="vocab-example-toggle" data-ex-toggle="${item.n}">${bi('💬 Xem ví dụ', 'Example')}</button>` : ''}
                    <div class="vocab-example-box ${vocabCompactMode ? 'collapsed' : ''}" id="vex_${item.n}">
                      <div class="vocab-ex-fi">${inlineMd(item.example)}</div>
                      ${item.sentenceEn ? `<div class="vocab-ex-en">${inlineMd(item.sentenceEn)}</div>` : ''}
                    </div>
                  ` : ''}
                  <div class="vocab-actions">
                    <div class="vocab-btns">
                      <button type="button" class="tts-btn" data-speak="${esc(item.word)}">${bi('🔊 Từ', 'Word')}</button>
                      ${item.example ? `<button type="button" class="tts-btn" data-speak="${esc(item.example)}">${bi('🔊 Câu', 'Sentence')}</button>` : ''}
                    </div>
                    <label class="master-check">
                      <input type="checkbox" data-master="${mk}" ${mastered ? 'checked' : ''}>
                      <span>${mastered ? bi('Đã thuộc', 'Mastered') : bi('Chưa thuộc', 'Learn')}</span>
                    </label>
                  </div>
                </article>
              `;
            }).join('')}
          </div>`
      }

      ${vpHtml ? `
      <section class="card card-orange">
        <h2>${tr('⚠️ Từ dễ nhầm lẫn', '⚠️ Commonly Confused Words')}</h2>
        <div class="md-body">${vpHtml}</div>
      </section>` : ''}
    `;

    panel.querySelectorAll('.pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        vocabCatFilter = btn.dataset.cat;
        renderVocabTab(panel, u);
      });
    });

    const vSearch = document.getElementById('vocabSearchInput');
    if (vSearch) {
      vSearch.addEventListener('input', () => {
        vocabQuery = vSearch.value;
        renderVocabTab(panel, u);
        const nf = document.getElementById('vocabSearchInput');
        if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
      });
    }

    const vcBtn = document.getElementById('toggleVocabCompactBtn');
    if (vcBtn) vcBtn.addEventListener('click', () => { vocabCompactMode = !vocabCompactMode; renderVocabTab(panel, u); });
    const uvpb = document.getElementById('openUnitVpFromVocab');
    if (uvpb && u.visualPackCat && vpTabMap[u.visualPackCat] && window.EFA_STUDIO && window.EFA_STUDIO.renderVisualPackView) {
      uvpb.addEventListener('click', () => {
        activeViewFn = () => window.EFA_STUDIO.renderVisualPackView(document.getElementById('mainContent'), {
          onBack: () => openUnit(u.id, 'vocab'),
          stopAudio: () => { stopSpeaking(); stopRecording(); },
          speak: (t, btn) => speakFi(t, btn),
          playTone
        }, vpTabMap[u.visualPackCat].key);
        activeViewFn();
      });
    }
    const vmBtn = document.getElementById('toggleVocabMapBtn');
    const vmBox = document.getElementById('vocabMapChips');
    if (vmBtn && vmBox) vmBtn.addEventListener('click', () => {
      vocabMapOpen = !vocabMapOpen;
      vmBox.classList.toggle('hidden', !vocabMapOpen);
      vmBtn.innerHTML = vocabMapOpen ? bi('Thu gọn', 'Hide') : bi('Mở bảng từ', 'Show');
    });
    panel.querySelectorAll('[data-jump-vn]').forEach(ch => ch.addEventListener('click', () => {
      const vn = ch.dataset.jumpVn;
      const w = ch.dataset.chipWord;
      if (w) speakFi(w);
      const card = panel.querySelector(`.vocab-card[data-vn="${vn}"]`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.remove('flash-hi');
        void card.offsetWidth;
        card.classList.add('flash-hi');
        setTimeout(() => card.classList.remove('flash-hi'), 1400);
      }
    }));
    panel.querySelectorAll('[data-ex-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const box = document.getElementById(`vex_${btn.dataset.exToggle}`);
        if (!box) return;
        const hidden = box.classList.toggle('collapsed');
        btn.innerHTML = hidden ? bi('💬 Xem ví dụ', 'Example') : bi('Ẩn ví dụ', 'Hide');
      });
    });

    panel.querySelectorAll('[data-endef]').forEach(btn => {
      btn.addEventListener('click', () => {
        const box = document.getElementById(btn.dataset.defbox);
        if (!box) return;
        if (!box.classList.contains('hidden') && box.dataset.loaded === '1') {
          box.classList.add('hidden');
          return;
        }
        box.dataset.loaded = '1';
        loadDefIntoBox(btn.dataset.endef, box, btn);
      });
    });

    panel.querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', () => speakFi(btn.dataset.speak, btn));
    });

    // Automatically fetch real Wikipedia photos as cards scroll into view (no clicking!)
    scheduleAutoPhotos(panel, filtered);

    panel.querySelectorAll('[data-master]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.masteredWords[cb.dataset.master] = cb.checked;
        if (window.EFA_STUDIO) {
          const vn = parseInt(cb.dataset.master.split(':')[1], 10);
          const it = all.find(x => x.n === vn);
          if (it) window.EFA_STUDIO.recordSrsReview({ key: cb.dataset.master, word: it.word, meaning: it.meaning, example: it.example, sentenceEn: it.sentenceEn, stems: it.stems, unitId: u.id }, cb.checked);
        }
        saveState();
        const card = cb.closest('.vocab-card');
        if (card) card.classList.toggle('mastered', cb.checked);
        cb.nextElementSibling.innerHTML = cb.checked ? bi('Đã thuộc', 'Mastered') : bi('Chưa thuộc', 'Learn');
        // Update header bar & sidebar silently
        const totalW = (u.coreVocab.length + u.glossary.length) || 90;
        const m = getMasteredCountForUnit(u.id, totalW);
        const p = Math.round((m / totalW) * 100);
        const fill = document.querySelector('.unit-header .progress-fill');
        const txt = document.querySelector('.unit-progress-wrap span');
        if (fill) fill.style.width = `${p}%`;
        if (txt) txt.innerHTML = `${tr('Đã thuộc', 'Mastered')} <strong>${m}/${totalW}</strong> ${tr('từ', 'words')} (${p}%)`;
        renderUnitList();
      });
    });
  }

  /* ================= TAB 3: Practice Games ================= */
  function renderGamesTab(panel, u) {
    panel.innerHTML = `
      <div class="game-modes">
        <button type="button" class="game-mode-btn ${currentGame === 'flashcards' ? 'active' : ''}" data-game="flashcards">${bi('🃏 Thẻ từ', 'Flashcards')}</button>
        <button type="button" class="game-mode-btn ${currentGame === 'quiz' ? 'active' : ''}" data-game="quiz">${bi('🎧 Trắc nghiệm', 'Quiz')}</button>
        <button type="button" class="game-mode-btn ${currentGame === 'builder' ? 'active' : ''}" data-game="builder">${bi('🧩 Ghép câu', 'Builder')}</button>
        <button type="button" class="game-mode-btn ${currentGame === 'cloze' ? 'active' : ''}" data-game="cloze">${bi('⌨️ Điền từ', 'Fill-in')}</button>
      </div>
      <div id="gameStage" class="card"></div>
    `;
    panel.querySelectorAll('.game-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        stopSpeaking();
        currentGame = btn.dataset.game;
        renderGamesTab(panel, u);
      });
    });

    const stage = document.getElementById('gameStage');
    if (currentGame === 'flashcards') renderFlashcards(stage, u);
    else if (currentGame === 'quiz') renderQuiz(stage, u);
    else if (currentGame === 'builder') renderSentenceBuilder(stage, u);
    else if (currentGame === 'cloze') renderCloze(stage, u);
  }

  function renderFlashcards(stage, u) {
    if (!fcState.queue.length) rebuildFlashcardQueue(u);
    const card = fcState.queue[fcState.idx];
    const enMode = isEn();
    const showFiFirst = enMode || fcState.dir === 'fi-en';

    stage.innerHTML = `
      <div class="flashcard-stage">
        <div class="flashcard-controls">
          <select id="fcDeck" class="btn btn-sm">
            <option value="core" ${fcState.deck === 'core' ? 'selected' : ''}>Core (${(u.coreVocab || []).length})</option>
            <option value="glossary" ${fcState.deck === 'glossary' ? 'selected' : ''}>Glossary (${(u.glossary || []).length})</option>
            <option value="all" ${fcState.deck === 'all' ? 'selected' : ''}>All (${(u.coreVocab || []).length + (u.glossary || []).length})</option>
            <option value="unmastered" ${fcState.deck === 'unmastered' ? 'selected' : ''}>Unmastered Only</option>
          </select>
          ${enMode ? '' : `
          <select id="fcDir" class="btn btn-sm">
            <option value="fi-en" ${fcState.dir === 'fi-en' ? 'selected' : ''}>EN → VI</option>
            <option value="en-fi" ${fcState.dir === 'en-fi' ? 'selected' : ''}>VI → EN</option>
          </select>`}
          <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
            <input type="checkbox" id="fcAutoAudio" ${fcState.autoAudio ? 'checked' : ''}> Auto-play audio
          </label>
          <span class="badge">${fcState.idx + 1} / ${fcState.queue.length}</span>
        </div>

        <div class="flashcard ${fcState.flipped ? 'flipped' : ''}" id="fcBox">
          ${renderPicTile(card, true)}
          ${!fcState.flipped
            ? (showFiFirst
                ? `<div class="fc-word">${esc(card.word)}</div>
                   ${card.stems ? `<div class="fc-stems">${esc(card.stems)}</div>` : ''}
                   <button type="button" class="tts-btn" id="fcSpeakFront">${bi('🔊 Nghe', 'Listen')}</button>
                   <div class="fc-hint">${enMode ? 'Click card for English definition &amp; example' : 'Click card to reveal meaning &amp; example'}</div>`
                : `<div class="fc-meaning">${esc(card.meaning)}</div>
                   ${card.sentenceEn ? `<div class="fc-example-en">${inlineMd(card.sentenceEn)}</div>` : ''}
                   <div class="fc-hint">Nói bằng tiếng Anh, rồi bấm lật thẻ!</div>`)
            : `<div class="fc-word">${esc(card.word)}</div>
               ${card.stems ? `<div class="fc-stems">(${esc(card.stems)})</div>` : ''}
               ${enMode
                 ? `<div class="en-def-box" id="fcEnDefBox" style="max-width:460px;margin:8px auto;">Looking up English definition&hellip;</div>`
                 : `<div class="fc-meaning">${esc(card.meaning)}</div>`}
               ${card.example ? `<div class="fc-example">${inlineMd(card.example)}</div>` : ''}
               ${(!enMode && card.sentenceEn) ? `<div class="fc-example-en">${inlineMd(card.sentenceEn)}</div>` : ''}
               <div style="margin-top:10px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
                 <button type="button" class="tts-btn" id="fcSpeakWord">${bi('🔊 Từ', 'Word')}</button>
                 ${card.example ? `<button type="button" class="tts-btn" id="fcSpeakSent">${bi('🔊 Câu', 'Sentence')}</button>` : ''}
                 ${enMode ? `<a class="en-tool-btn" id="fcTransLink" href="${esc(translateUrl(card.word + (card.example ? ' — ' + card.example : '')))}" target="_blank" rel="noopener">🌐 Translate</a>` : ''}
               </div>`
          }
        </div>

        <div class="fc-actions">
          <button type="button" class="btn btn-orange" id="fcAgainBtn">${bi('🔁 Ôn lại', 'Again')}</button>
          <button type="button" class="btn" id="fcFlipBtn">${fcState.flipped ? bi('Mặt trước', 'Front') : bi('Lật thẻ', 'Flip')}</button>
          <button type="button" class="btn btn-green" id="fcGotItBtn">${bi('✓ Đã thuộc', 'Got It')}</button>
        </div>
      </div>
    `;

    const speakFront = document.getElementById('fcSpeakFront');
    if (speakFront) speakFront.addEventListener('click', (e) => { e.stopPropagation(); speakFi(card.word, speakFront); });
    const speakW = document.getElementById('fcSpeakWord');
    if (speakW) speakW.addEventListener('click', (e) => { e.stopPropagation(); speakFi(card.word, speakW); });
    const speakS = document.getElementById('fcSpeakSent');
    if (speakS) speakS.addEventListener('click', (e) => { e.stopPropagation(); speakFi(card.example, speakS); });
    const fcTr = document.getElementById('fcTransLink');
    if (fcTr) fcTr.addEventListener('click', (e) => e.stopPropagation());
    if (enMode && fcState.flipped) {
      loadDefIntoBox(card.word, document.getElementById('fcEnDefBox'));
    }
    scheduleAutoPhotos(stage, [card]);

    const flip = () => {
      fcState.flipped = !fcState.flipped;
      renderFlashcards(stage, u);
      if (fcState.flipped && fcState.autoAudio) speakFi(card.word);
    };
    document.getElementById('fcBox').addEventListener('click', flip);
    document.getElementById('fcFlipBtn').addEventListener('click', flip);

    document.getElementById('fcDeck').addEventListener('change', (e) => {
      fcState.deck = e.target.value;
      rebuildFlashcardQueue(u);
      renderFlashcards(stage, u);
    });
    const fcDirSel = document.getElementById('fcDir');
    if (fcDirSel) fcDirSel.addEventListener('change', (e) => {
      fcState.dir = e.target.value;
      fcState.flipped = false;
      renderFlashcards(stage, u);
    });
    document.getElementById('fcAutoAudio').addEventListener('change', (e) => {
      fcState.autoAudio = e.target.checked;
    });

    document.getElementById('fcAgainBtn').addEventListener('click', () => {
      if (window.EFA_STUDIO) {
        window.EFA_STUDIO.recordSrsReview({ key: `${u.id}:${card.n}`, word: card.word, meaning: card.meaning, example: card.example, sentenceEn: card.sentenceEn, stems: card.stems, unitId: u.id }, false);
      }
      // Re-insert 3 cards later
      const current = fcState.queue.splice(fcState.idx, 1)[0];
      const insertAt = Math.min(fcState.queue.length, fcState.idx + 3);
      fcState.queue.splice(insertAt, 0, current);
      if (fcState.idx >= fcState.queue.length) fcState.idx = 0;
      fcState.flipped = false;
      renderFlashcards(stage, u);
      if (fcState.autoAudio && showFiFirst) speakFi(fcState.queue[fcState.idx].word);
    });

    document.getElementById('fcGotItBtn').addEventListener('click', () => {
      state.masteredWords[`${u.id}:${card.n}`] = true;
      if (window.EFA_STUDIO) {
        window.EFA_STUDIO.recordSrsReview({ key: `${u.id}:${card.n}`, word: card.word, meaning: card.meaning, example: card.example, sentenceEn: card.sentenceEn, stems: card.stems, unitId: u.id }, true);
      }
      saveState();
      renderUnitList();
      fcState.idx = (fcState.idx + 1) % fcState.queue.length;
      fcState.flipped = false;
      renderFlashcards(stage, u);
      showToast(`Marked "${card.word}" as mastered!`);
      if (fcState.autoAudio && showFiFirst) speakFi(fcState.queue[fcState.idx].word);
    });
  }

  function renderQuiz(stage, u) {
    if (quizState.finished) {
      stage.innerHTML = `
        <div class="quiz-box" style="text-align:center;padding:20px 0;">
          <div style="font-size:48px;margin-bottom:8px;">🎉</div>
          <h2 style="margin:0 0 8px;color:var(--blue-deep);">Quiz Complete!</h2>
          <p style="font-size:18px;margin:0 0 18px;">Score: <strong style="color:var(--green);">${quizState.score} / ${quizState.pool.length}</strong></p>
          <button type="button" class="btn btn-primary" id="quizRestartBtn">${bi('Chơi lại', 'Play Again')}</button>
        </div>
      `;
      document.getElementById('quizRestartBtn').addEventListener('click', () => {
        quizState.pool = buildQuizPool(u);
        quizState.idx = 0; quizState.score = 0; quizState.streak = 0; quizState.finished = false; quizState.answered = false;
        renderQuiz(stage, u);
      });
      return;
    }

    const item = quizState.pool[quizState.idx];
    const allChoices = (u.coreVocab && u.coreVocab.length >= 4) ? u.coreVocab : getAllUnitVocab(u);
    if (!item._opts) {
      const distractors = shuffle(allChoices.filter(x => x.n !== item.n)).slice(0, 3);
      item._opts = shuffle([item].concat(distractors));
    }
    const enMode = isEn();

    stage.innerHTML = `
      <div class="quiz-box">
        <div class="quiz-score-bar">
          <span>Question ${quizState.idx + 1} / ${quizState.pool.length}</span>
          <span>Score: <strong>${quizState.score}</strong> &middot; Streak: <strong>${quizState.streak}🔥</strong></span>
          ${enMode ? `<span class="badge">Audio → English Word</span>` : `
          <select id="quizModeSel" class="btn btn-sm">
            <option value="listen" ${quizState.mode === 'listen' ? 'selected' : ''}>Audio → Meaning</option>
            <option value="picture" ${quizState.mode === 'picture' ? 'selected' : ''}>Meaning → EN</option>
          </select>`}
        </div>

        <div class="quiz-prompt">
          ${renderPicTile(item, true)}
          ${enMode
            ? `<div style="font-size:15px;font-weight:700;color:var(--blue-deep);margin:8px 0;">Listen and choose the matching English word!</div>
               <button type="button" class="tts-btn" id="quizPlayBtn">${bi('🔊 Nghe phát âm', 'Play Audio')}</button>`
            : (quizState.mode === 'listen'
                ? `<div style="font-size:24px;font-weight:700;color:var(--blue-deep);margin:6px 0;">${esc(item.word)}</div>
                   ${item.stems ? `<div style="font-size:13px;color:var(--muted);margin-bottom:8px;">${esc(item.stems)}</div>` : ''}
                   <button type="button" class="tts-btn" id="quizPlayBtn">${bi('🔊 Nghe phát âm', 'Play Audio')}</button>`
                : `<div style="font-size:21px;font-weight:700;color:var(--green);margin:6px 0;">${esc(item.meaning)}</div>
                   <div style="font-size:13px;color:var(--muted);">Choose the matching English word</div>`)
          }
        </div>

        <div class="quiz-options">
          ${item._opts.map(opt => `
            <button type="button" class="quiz-opt" data-opt="${opt.n}">
              ${(!enMode && quizState.mode === 'listen') ? esc(opt.meaning) : esc(opt.word)}
            </button>
          `).join('')}
        </div>

        <div id="quizFeedback"></div>
        <div style="text-align:right;">
          <button type="button" class="btn btn-primary hidden" id="quizNextBtn">Next Question →</button>
        </div>
      </div>
    `;

    const playBtn = document.getElementById('quizPlayBtn');
    if (playBtn) playBtn.addEventListener('click', () => speakFi(item.word, playBtn));

    const qmSel = document.getElementById('quizModeSel');
    if (qmSel) qmSel.addEventListener('change', (e) => {
      quizState.mode = e.target.value;
      quizState.pool = buildQuizPool(u);
      quizState.idx = 0; quizState.score = 0; quizState.streak = 0;
      renderQuiz(stage, u);
    });

    stage.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        if (quizState.answered) return;
        quizState.answered = true;
        const picked = parseInt(btn.dataset.opt, 10);
        const correct = picked === item.n;
        stage.querySelectorAll('.quiz-opt').forEach(b => {
          b.disabled = true;
          const bn = parseInt(b.dataset.opt, 10);
          if (bn === item.n) b.classList.add('correct');
          else if (bn === picked) b.classList.add('wrong');
        });
        const fb = document.getElementById('quizFeedback');
        if (correct) {
          quizState.score++;
          quizState.streak++;
          fb.innerHTML = enMode
            ? `<div class="feedback-box ok">✓ Correct! <strong>${esc(item.word)}</strong>${item.example ? `<br><small>${inlineMd(item.example)}</small>` : ''}</div>`
            : `<div class="feedback-box ok">✓ Correct! <strong>${esc(item.word)}</strong> = ${esc(item.meaning)}${item.example ? `<br><small>${inlineMd(item.example)}</small>` : ''}</div>`;
        } else {
          quizState.streak = 0;
          fb.innerHTML = enMode
            ? `<div class="feedback-box err">✗ Not quite. Correct answer: <strong>${esc(item.word)}</strong></div>`
            : `<div class="feedback-box err">✗ Not quite. Correct answer: <strong>${esc(item.word)}</strong> = ${esc(item.meaning)}</div>`;
        }
        speakFi(item.word);
        const nb = document.getElementById('quizNextBtn');
        nb.classList.remove('hidden');
        nb.innerHTML = quizState.idx + 1 >= quizState.pool.length ? bi('Xem điểm →', 'Score →') : bi('Câu tiếp →', 'Next →');
      });
    });

    document.getElementById('quizNextBtn').addEventListener('click', () => {
      quizState.answered = false;
      if (quizState.idx + 1 >= quizState.pool.length) quizState.finished = true;
      else quizState.idx++;
      renderQuiz(stage, u);
    });
  }

  function renderSentenceBuilder(stage, u) {
    if (!builderState.items.length) {
      stage.innerHTML = `<p style="color:var(--muted);">No short sentences available in this unit for scrambling.</p>`;
      return;
    }
    const item = builderState.items[builderState.idx];
    if (!item._tokens) {
      item._targetWords = item.fi.replace(/\s+/g, ' ').trim().split(' ');
      item._tokens = shuffle(item._targetWords.map((w, i) => ({ w, id: i })));
    }
    const pickedIds = new Set(builderState.picked.map(t => t.id));

    stage.innerHTML = `
      <div class="quiz-box">
        <div class="quiz-score-bar">
          <span>Sentence ${builderState.idx + 1} / ${builderState.items.length}</span>
          <span class="badge">${esc(item.tag)}</span>
        </div>
        <div class="quiz-prompt" style="text-align:left;">
          <div style="font-size:12px;font-weight:700;color:var(--blue);text-transform:uppercase;">${isEn() ? 'Listen to the audio hint and arrange the English words in order:' : 'Build this sentence in English:'}</div>
          ${isEn() ? '' : `<div style="font-size:18px;font-weight:700;color:var(--ink);margin:6px 0;">${esc(item.en)}</div>`}
          <button type="button" class="tts-btn" id="builderHintAudio" style="margin-top:6px;">${bi('🔊 Nghe gợi ý', 'Audio Hint')}</button>
        </div>

        <div class="builder-zone" id="builderZone">
          ${builderState.picked.length === 0
            ? '<span style="color:var(--muted);font-size:13.5px;">Click words below in order&hellip;</span>'
            : builderState.picked.map((t, pos) => `<button type="button" class="word-chip in-answer" data-rm="${pos}">${esc(t.w)}</button>`).join('')}
        </div>

        <div class="builder-bank">
          ${item._tokens.map(t => `<button type="button" class="word-chip ${pickedIds.has(t.id) ? 'used' : ''}" data-add="${t.id}">${esc(t.w)}</button>`).join('')}
        </div>

        <div id="builderFeedback"></div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" id="builderCheckBtn">${bi('Kiểm tra', 'Check')}</button>
          <button type="button" class="btn" id="builderClearBtn">${bi('Xóa', 'Clear')}</button>
          <button type="button" class="btn btn-orange" id="builderRevealBtn">${bi('Xem đáp án', 'Reveal')}</button>
          <button type="button" class="btn btn-green" id="builderNextBtn" style="margin-left:auto;">${bi('Câu tiếp →', 'Next →')}</button>
        </div>
      </div>
    `;

    document.getElementById('builderHintAudio').addEventListener('click', (e) => speakFi(item.fi, e.currentTarget));
    stage.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.add, 10);
        const tok = item._tokens.find(t => t.id === id);
        if (tok) { builderState.picked.push(tok); renderSentenceBuilder(stage, u); }
      });
    });
    stage.querySelectorAll('[data-rm]').forEach(btn => {
      btn.addEventListener('click', () => {
        builderState.picked.splice(parseInt(btn.dataset.rm, 10), 1);
        renderSentenceBuilder(stage, u);
      });
    });
    document.getElementById('builderClearBtn').addEventListener('click', () => {
      builderState.picked = [];
      renderSentenceBuilder(stage, u);
    });
    document.getElementById('builderCheckBtn').addEventListener('click', () => {
      const attempt = builderState.picked.map(t => t.w).join(' ');
      const norm = s => s.toLowerCase().replace(/[.!?,;:—–]/g, '').replace(/\s+/g, ' ').trim();
      const fb = document.getElementById('builderFeedback');
      if (norm(attempt) === norm(item.fi)) {
        fb.innerHTML = `<div class="feedback-box ok">✓ Spot on! <strong>${esc(item.fi)}</strong></div>`;
        speakFi(item.fi);
      } else {
        fb.innerHTML = `<div class="feedback-box err">Not quite the same order yet. Try adjusting the word chips or click <strong>Reveal</strong>.</div>`;
      }
    });
    document.getElementById('builderRevealBtn').addEventListener('click', () => {
      const fb = document.getElementById('builderFeedback');
      fb.innerHTML = `<div class="feedback-box ok">Model sentence: <strong>${esc(item.fi)}</strong></div>`;
      speakFi(item.fi);
    });
    document.getElementById('builderNextBtn').addEventListener('click', () => {
      builderState.idx = (builderState.idx + 1) % builderState.items.length;
      builderState.picked = [];
      renderSentenceBuilder(stage, u);
    });
  }

  function renderCloze(stage, u) {
    if (!clozeState.items.length) {
      stage.innerHTML = `<p style="color:var(--muted);">No cloze items generated for this unit.</p>`;
      return;
    }
    const item = clozeState.items[clozeState.idx];
    stage.innerHTML = `
      <div class="quiz-box" style="text-align:center;">
        <div class="quiz-score-bar">
          <span>Fill-in ${clozeState.idx + 1} / ${clozeState.items.length}</span>
          <span class="badge">Core #${item.n}</span>
        </div>
        <div class="quiz-prompt">
          <div style="font-size:19px;font-weight:700;color:var(--ink);margin-bottom:8px;">${esc(item.masked)}</div>
          ${isEn()
            ? `<div style="font-size:13.5px;color:var(--muted);">Fill in the missing English word (<strong>${item.target.length} letters</strong>, starts with <strong>'${esc(item.target.slice(0, 1))}…'</strong>)</div>`
            : `<div style="font-size:14.5px;color:var(--green);font-weight:600;">Meaning: ${esc(item.meaning)}</div>
               ${item.sentenceEn ? `<div style="font-size:13px;color:var(--muted);margin-top:4px;">${inlineMd(item.sentenceEn)}</div>` : ''}`
          }
          <div style="margin-top:10px;">
            <button type="button" class="tts-btn" id="clozeAudioBtn">${bi('🔊 Nghe câu', 'Listen')}</button>
          </div>
        </div>

        <input type="text" id="clozeInput" class="cloze-input" placeholder="${tr('Gõ từ tiếng Anh còn thiếu...', 'Type the missing English word...')}" autocomplete="off">
        <div id="clozeFeedback"></div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="btn btn-primary" id="clozeCheckBtn">${bi('Kiểm tra', 'Check')}</button>
          <button type="button" class="btn btn-orange" id="clozeRevealBtn">${bi('Xem đáp án', 'Reveal')}</button>
          <button type="button" class="btn btn-green" id="clozeNextBtn">${bi('Tiếp →', 'Next →')}</button>
        </div>
      </div>
    `;

    const inp = document.getElementById('clozeInput');
    inp.focus();
    stage.querySelectorAll('[data-ins]').forEach(btn => {
      btn.addEventListener('click', () => {
        inp.value += btn.dataset.ins;
        inp.focus();
      });
    });
    document.getElementById('clozeAudioBtn').addEventListener('click', (e) => speakFi(item.full, e.currentTarget));
    const check = () => {
      const val = inp.value.trim().toLowerCase();
      const fb = document.getElementById('clozeFeedback');
      if (val === item.target.toLowerCase()) {
        fb.innerHTML = `<div class="feedback-box ok">✓ Correct! <strong>${esc(item.full)}</strong></div>`;
        speakFi(item.full);
      } else {
        fb.innerHTML = `<div class="feedback-box err">Try again! Hint: starts with <strong>${esc(item.target.slice(0, 2))}…</strong> (${item.target.length} letters)</div>`;
      }
    };
    document.getElementById('clozeCheckBtn').addEventListener('click', check);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    document.getElementById('clozeRevealBtn').addEventListener('click', () => {
      document.getElementById('clozeFeedback').innerHTML = `<div class="feedback-box ok">Answer: <strong>${esc(item.target)}</strong> — ${esc(item.full)}</div>`;
      speakFi(item.full);
    });
    document.getElementById('clozeNextBtn').addEventListener('click', () => {
      clozeState.idx = (clozeState.idx + 1) % clozeState.items.length;
      renderCloze(stage, u);
    });
  }

  /* ================= TAB 4: Dialogue & Reading ================= */
  function renderDialogueTab(panel, u) {
    const speakers = [];
    (u.dialogue || []).forEach(t => { if (!speakers.includes(t.speaker)) speakers.push(t.speaker); });

    const dShadowKey = `${u.id}:shadow:d`;
    const rShadowKey = `${u.id}:shadow:r`;
    const dChecks = state.shadowChecks[dShadowKey] || [false, false, false];
    const rChecks = state.shadowChecks[rShadowKey] || [false, false, false];

    const dEn = (u.answers && u.answers.dialogueEn) || '';
    const rEn = (u.answers && u.answers.readingEn) || '';

    function parseDialogueViTurns(rawVi, expectedCount) {
      if (!rawVi) return [];
      const cleaned = String(rawVi).replace(/^[^*]*\*\*[^*]+\*\*\s*(?=\*\*)/, '').trim();
      const parts = cleaned.split(/(?=\*\*[^*\n]{1,42}:\*\*)/).map(x => x.trim()).filter(Boolean);
      const turns = parts.map(p => p.replace(/^\*\*[^*\n]{1,42}:\*\*\s*/, '').trim()).filter(Boolean);
      if (turns.length === expectedCount) return turns;
      // Fallback: sometimes a brief title precedes the first turn inside the same bold marker
      if (turns.length > expectedCount) return turns.slice(turns.length - expectedCount);
      return [];
    }
    const diagViTurns = parseDialogueViTurns(dEn, (u.dialogue || []).length);
    const hasLineByLineDiag = diagViTurns.length === (u.dialogue || []).length && diagViTurns.length > 0;
    const allReadEn = (u.readingParagraphs || []).flatMap(p => splitSentencesForReading(p));
    const allReadVi = rEn ? splitSentencesForReading(String(rEn).replace(/\r?\n+/g, ' ')) : [];
    const hasLineByLineRead = allReadEn.length > 0 && allReadVi.length === allReadEn.length;

    panel.innerHTML = `
      <section class="card card-blue">
        <div class="dialogue-toolbar">
          <div>
            <h2 style="margin:0;">${tr('5.1 Hội thoại:', '5.1 Dialogue:')} ${esc(u.dialogueTitle || tr('Hội thoại', 'Dialogue'))}</h2>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <select id="rolePlaySel" class="btn btn-sm" title="${tr('Chế độ đóng vai 2 chiều', 'Role-play mode')}">
              <option value="all">${tr('🎭 Nghe cả 2 vai', '🎭 Listen to Both')}</option>
              ${speakers.map(sp => `<option value="${esc(sp)}">${tr('🎭 Tôi đóng vai', '🎭 I play')} ${esc(sp)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-sm ${blindListenMode ? 'btn-orange' : ''}" id="toggleBlindListenBtn">${blindListenMode ? bi('👁️ Hiện chữ đối chiếu', 'Show Text') : bi('🙈 Ẩn chữ luyện nghe', 'Hide Text')}</button>
            <button type="button" class="btn btn-sm btn-primary" id="playFullDialogueBtn">${bi('▶ Nghe hội thoại', 'Play')}</button>
            <button type="button" class="btn btn-sm btn-orange hidden" id="stopDialogueBtn">${bi('⏹ Dừng', 'Stop')}</button>
            <span class="shadow-checks">${tr('Đọc đuổi:', 'Shadow:')}
              ${[0, 1, 2].map(i => `<label><input type="checkbox" data-shadow="${dShadowKey}" data-si="${i}" ${dChecks[i] ? 'checked' : ''}>×${i + 1}</label>`).join('')}
            </span>
          </div>
        </div>

        <div class="rec-bar">
          <button type="button" class="btn btn-sm" id="recStartBtn">${bi('🎙️ Ghi âm', 'Record')}</button>
          <button type="button" class="btn btn-sm btn-orange hidden" id="recStopBtn"><span class="rec-dot"></span> ${bi('Dừng ghi', 'Stop')}</button>
          <audio id="recAudioEl" controls class="hidden" style="height:30px;max-width:240px;"></audio>
          <span style="font-size:12px;color:var(--muted);">${tr('Lưu ngay trên máy, 0 phí API.', 'Saved locally in your browser.')}</span>
        </div>

        <div class="dialogue-bubbles ${blindListenMode ? 'blind-listen-on' : ''}">
          ${(u.dialogue || []).map((t, i) => {
            const spIdx = speakers.indexOf(t.speaker);
            const cls = spIdx === 1 ? 'alt' : spIdx >= 2 ? 'third' : '';
            const viLine = hasLineByLineDiag ? diagViTurns[i] : '';
            return `
              <div class="bubble ${cls}" data-turn="${i}" data-speaker="${esc(t.speaker)}">
                <div class="bubble-head">
                  <span class="bubble-speaker">${esc(t.speaker)}</span>
                  <button type="button" class="tts-btn" data-speak="${esc(t.text)}" data-speaker="${esc(t.speaker)}">🔊</button>
                </div>
                <div class="bubble-text">${inlineMd(t.text)}</div>
                ${viLine ? `<div class="bubble-vi vi-only ${showDiagVi ? '' : 'hidden'}">🇻🇳 ${inlineMd(viLine)}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>

        <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          ${dEn ? `<button type="button" class="btn btn-sm btn-green" id="toggleDiagTransBtn">${showDiagVi ? bi('Ẩn bản dịch', 'Hide') : bi(hasLineByLineDiag ? '🇻🇳 Dịch từng câu' : 'Xem bản dịch', 'VI Trans')}</button>` : ''}
          <a class="en-tool-btn en-only-el" href="${esc(translateUrl((u.dialogue || []).map(t => t.speaker + ': ' + t.text).join(' ')))}" target="_blank" rel="noopener">🌐 Translate Dialogue</a>
        </div>
        ${(dEn && !hasLineByLineDiag) ? `<div id="diagTransBox" class="translation-drawer ${showDiagVi ? '' : 'hidden'}">${inlineMd(dEn)}</div>` : ''}
      </section>

      <section class="card card-green">
        <div class="dialogue-toolbar">
          <h2 style="margin:0;">${tr('5.2 Bài đọc:', '5.2 Reading:')} ${esc(u.readingTitle || tr('Bài đọc', 'Reading'))}</h2>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button type="button" class="btn btn-sm" id="toggleReadModeBtn">${readingFocusMode ? bi('📄 Xem cả bài', 'Full') : bi('🃏 Từng câu', 'Cards')}</button>
            ${readingFocusMode ? '' : `<button type="button" class="btn btn-sm btn-primary" id="playReadingBtn">${bi('🔊 Nghe cả bài', 'Play All')}</button>`}
            <span class="shadow-checks">${tr('Đọc to:', 'Read aloud:')}
              ${[0, 1, 2].map(i => `<label><input type="checkbox" data-shadow="${rShadowKey}" data-si="${i}" ${rChecks[i] ? 'checked' : ''}>×${i + 1}</label>`).join('')}
            </span>
          </div>
        </div>
        ${u.readingNote ? `<blockquote class="vi-only" style="margin:0 0 12px;padding:10px 14px;background:var(--blue-soft);border-left:3px solid var(--blue);border-radius:10px;font-size:13.5px;">${inlineMd(u.readingNote)}</blockquote>` : ''}
        <div class="reading-wrap ${blindListenMode ? 'blind-listen-on' : ''}">
        ${(() => {
          const allSents = allReadEn;
          if (!allSents.length) return '';
          if (readingSentIdx >= allSents.length) readingSentIdx = 0;
          if (readingSentIdx < 0) readingSentIdx = 0;
          if (readingFocusMode) {
            const curS = allSents[readingSentIdx];
            const curVi = hasLineByLineRead ? allReadVi[readingSentIdx] : '';
            return `
              <div class="reading-focus-card">
                <div class="reading-focus-head">
                  <span class="step-deck-badge">${tr('Câu', 'Sentence')} ${readingSentIdx + 1} / ${allSents.length}</span>
                  <button type="button" class="sky-play-btn" id="playFocusSentBtn" data-sent="${esc(curS)}">${bi('🔊 Nghe câu này', 'Listen')}</button>
                </div>
                <div class="reading-focus-sent">${inlineMd(curS)}</div>
                ${curVi ? `<div class="reading-focus-vi vi-only ${showReadVi ? '' : 'hidden'}">🇻🇳 ${inlineMd(curVi)}</div>` : ''}
                <div class="reading-focus-nav">
                  <button type="button" class="step-nav-circle" id="rfPrevBtn" ${readingSentIdx === 0 ? 'disabled' : ''} aria-label="${tr('Câu trước', 'Previous sentence')}">‹</button>
                  <div class="step-dots">
                    ${allSents.map((_, i) => `<button type="button" class="step-dot ${i === readingSentIdx ? 'active' : ''}" data-rdot="${i}" title="${tr('Câu', 'Sentence')} ${i + 1}"></button>`).join('')}
                  </div>
                  <button type="button" class="step-nav-circle" id="rfNextBtn" ${readingSentIdx >= allSents.length - 1 ? 'disabled' : ''} aria-label="${tr('Câu tiếp', 'Next sentence')}">›</button>
                </div>
              </div>
            `;
          }
          if (hasLineByLineRead && showReadVi) {
            return `
              <p style="font-size:12.5px;color:var(--muted);margin:0 0 8px;">${tr('Mẹo: Bấm vào <strong>bất kỳ câu tiếng Anh nào</strong> bên dưới để nghe riêng câu đó!', 'Tip: Tap <strong>any English sentence</strong> below to hear it read aloud!')}</p>
              <div class="reading-bi-list" id="readingTextBox">
                ${allSents.map((s, si) => `
                  <div class="reading-bi-row">
                    <div class="reading-sent" data-sent="${esc(s)}">${inlineMd(s)}</div>
                    <div class="reading-bi-vi vi-only">🇻🇳 ${inlineMd(allReadVi[si])}</div>
                  </div>
                `).join('')}
              </div>
            `;
          }
          return `
            <p style="font-size:12.5px;color:var(--muted);margin:0 0 8px;">${tr('Mẹo: Bấm vào <strong>bất kỳ câu nào</strong> bên dưới để nghe riêng câu đó!', 'Tip: Tap <strong>any sentence</strong> below to hear it read aloud!')}</p>
            <div class="reading-text" id="readingTextBox">
              ${(u.readingParagraphs || []).map(p => `<p>${splitSentencesForReading(p).map(s => `<span class="reading-sent" data-sent="${esc(s)}">${inlineMd(s)}</span>`).join(' ')}</p>`).join('')}
            </div>
          `;
        })()}
        </div>

        <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          ${rEn ? `<button type="button" class="btn btn-sm btn-green" id="toggleReadTransBtn">${showReadVi ? bi('Ẩn bản dịch', 'Hide') : bi(hasLineByLineRead ? '🇻🇳 Dịch từng câu' : 'Xem bản dịch', 'VI Trans')}</button>` : ''}
          <a class="en-tool-btn en-only-el" href="${esc(translateUrl((u.readingParagraphs || []).join(' ')))}" target="_blank" rel="noopener">🌐 Translate Passage</a>
        </div>
        ${(rEn && !(hasLineByLineRead)) ? `<div id="readTransBox" class="translation-drawer ${showReadVi ? '' : 'hidden'}">${inlineMd(rEn)}</div>` : ''}
      </section>
    `;

    const roleSel = document.getElementById('rolePlaySel');
    roleSel.addEventListener('change', () => {
      const picked = roleSel.value;
      panel.querySelectorAll('.bubble').forEach(b => {
        b.classList.toggle('role-turn-me', picked !== 'all' && b.dataset.speaker === picked);
      });
    });

    document.getElementById('playFullDialogueBtn').addEventListener('click', () => playDialogueSequence(u.dialogue, roleSel.value));
    document.getElementById('stopDialogueBtn').addEventListener('click', stopSpeaking);

    const recStartBtn = document.getElementById('recStartBtn');
    const recStopBtn = document.getElementById('recStopBtn');
    const recAudioEl = document.getElementById('recAudioEl');
    if (activeRecUrl) { recAudioEl.src = activeRecUrl; recAudioEl.classList.remove('hidden'); }
    recStartBtn.addEventListener('click', async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('Trình duyệt không hỗ trợ ghi âm (hãy dùng Chrome/Edge).');
        return;
      }
      try {
        stopSpeaking();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        activeRecStream = stream;
        const chunks = [];
        const mr = new MediaRecorder(stream);
        activeRec = mr;
        mr.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        mr.onstop = () => {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          if (activeRecUrl) try { URL.revokeObjectURL(activeRecUrl); } catch (_) {}
          activeRecUrl = URL.createObjectURL(blob);
          recAudioEl.src = activeRecUrl;
          recAudioEl.classList.remove('hidden');
          recStartBtn.classList.remove('hidden');
          recStopBtn.classList.add('hidden');
          stream.getTracks().forEach(tr => tr.stop());
          activeRecStream = null;
          showToast('Đã lưu bản ghi âm — bấm ▶ để nghe lại!');
        };
        mr.start();
        recStartBtn.classList.add('hidden');
        recStopBtn.classList.remove('hidden');
      } catch (_) {
        showToast('Không mở được micro — kiểm tra quyền micro trên trình duyệt.');
      }
    });
    recStopBtn.addEventListener('click', stopRecording);

    const blBtn = document.getElementById('toggleBlindListenBtn');
    if (blBtn) blBtn.addEventListener('click', () => { blindListenMode = !blindListenMode; renderDialogueTab(panel, u); });
    if (blindListenMode) {
      panel.querySelectorAll('.bubble-text, .bubble-vi, .reading-sent, .reading-bi-vi, .reading-focus-sent, .reading-focus-vi').forEach(el => {
        el.addEventListener('click', () => el.classList.toggle('peeked'));
      });
    }
    const rmBtn = document.getElementById('toggleReadModeBtn');
    if (rmBtn) rmBtn.addEventListener('click', () => { stopSpeaking(); readingFocusMode = !readingFocusMode; renderDialogueTab(panel, u); });
    const pfBtn = document.getElementById('playFocusSentBtn');
    if (pfBtn) pfBtn.addEventListener('click', () => speakFi(pfBtn.dataset.sent || '', pfBtn));
    const rfPrev = document.getElementById('rfPrevBtn');
    if (rfPrev) rfPrev.addEventListener('click', () => { stopSpeaking(); readingSentIdx--; renderDialogueTab(panel, u); });
    const rfNext = document.getElementById('rfNextBtn');
    if (rfNext) rfNext.addEventListener('click', () => { stopSpeaking(); readingSentIdx++; renderDialogueTab(panel, u); });
    panel.querySelectorAll('[data-rdot]').forEach(d => d.addEventListener('click', () => {
      stopSpeaking();
      readingSentIdx = parseInt(d.dataset.rdot, 10);
      renderDialogueTab(panel, u);
    }));

    const sentSpans = Array.from(panel.querySelectorAll('.reading-sent'));
    sentSpans.forEach(sp => {
      sp.addEventListener('click', () => {
        sentSpans.forEach(x => x.classList.remove('speaking'));
        sp.classList.add('speaking');
        speakFi(sp.dataset.sent || sp.textContent, null, () => sp.classList.remove('speaking'));
      });
    });
    const prBtn = document.getElementById('playReadingBtn');
    if (prBtn) prBtn.addEventListener('click', (e) => {
      playReadingHighlighted(sentSpans, e.currentTarget);
    });
    panel.querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', () => speakFi(btn.dataset.speak, btn, null, false, btn.dataset.speaker ? inferGender(btn.dataset.speaker, btn.dataset.speak) : ''));
    });

    panel.querySelectorAll('[data-shadow]').forEach(cb => {
      cb.addEventListener('change', () => {
        const key = cb.dataset.shadow;
        const si = parseInt(cb.dataset.si, 10);
        if (!state.shadowChecks[key]) state.shadowChecks[key] = [false, false, false];
        state.shadowChecks[key][si] = cb.checked;
        saveState();
      });
    });

    const dtb = document.getElementById('toggleDiagTransBtn');
    if (dtb) {
      dtb.addEventListener('click', () => {
        showDiagVi = !showDiagVi;
        renderDialogueTab(panel, u);
      });
    }
    const rtb = document.getElementById('toggleReadTransBtn');
    if (rtb) {
      rtb.addEventListener('click', () => {
        showReadVi = !showReadVi;
        renderDialogueTab(panel, u);
      });
    }
  }

  /* ================= TAB 5: Exercises & Answer Key ================= */
  function renderExercisesTab(panel, u) {
    const ansList = (u.answers && u.answers.practiceAnswers) || [];
    const fallbackAns = (u.answers && u.answers.practiceAnswerMd) || '';

    const exList = u.exercises || [];
    if (activeExPart >= exList.length) activeExPart = 0;

    const exCards = exList.map((ex, idx) => {
      const letterMatch = ex.title.match(/^([A-F])\./);
      const letter = letterMatch ? letterMatch[1] : '';
      let matchedAns = null;
      if (letter) {
        matchedAns = ansList.find(a => a.title.trim().startsWith(`${letter}.`));
      }
      const ansMd = matchedAns ? matchedAns.bodyMd : '';
      const nextEx = exList[idx + 1];
      const nextLetterMatch = nextEx && nextEx.title.match(/^([A-F])\./);
      const nextLabel = nextLetterMatch ? bi(`Phần ${nextLetterMatch[1]}`, `Part ${nextLetterMatch[1]}`) : bi('Phần tiếp', 'Next');
      const hideCard = !exShowAll && idx !== activeExPart;
      return `
        <section class="card ${hideCard ? 'hidden' : ''}" data-ex-idx="${idx}">
          <div class="exercise-card-head">
            <h3>${inlineMd(ex.title)} <span class="grade-sec-pill"></span></h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <a class="en-tool-btn en-only-el" href="${esc(translateViToEnUrl(ex.title + ' ' + (ex.bodyMd || '').slice(0, 500)))}" target="_blank" rel="noopener">🌐 Translate</a>
              ${(matchedAns && matchedAns.itemKeys && matchedAns.itemKeys.length) ? `<button type="button" class="btn btn-sm btn-primary" data-grade-sec="${idx}">${bi('✅ Chấm phần này', 'Grade')}</button>` : ''}
              ${ansMd ? `<button type="button" class="btn btn-sm btn-green" data-toggle-ans="${idx}">${bi('Xem đáp án', 'Key')}</button>` : ''}
            </div>
          </div>
          <div class="md-body">${mdToHtml(ex.bodyMd, { interactiveBlanks: true, draftPrefix: `${u.id}:ex${idx}` })}</div>
          ${ansMd ? `<div class="answer-drawer hidden md-body" id="ansBox_${idx}">${mdToHtml(ansMd)}</div>` : ''}
          ${(!exShowAll && idx < exList.length - 1) ? `
            <div class="ex-next-footer">
              <button type="button" class="btn btn-primary" data-go-ex="${idx + 1}">→ ${nextLabel}</button>
            </div>
          ` : ''}
        </section>
      `;
    }).join('');

    const partPillsHtml = exList.map((ex, idx) => {
      const letterMatch = ex.title.match(/^([A-F])\./);
      const lbl = letterMatch ? bi(`Phần ${letterMatch[1]}`, `Part ${letterMatch[1]}`) : bi(`Phần ${idx + 1}`, `Part ${idx + 1}`);
      return `<button type="button" class="ex-part-pill ${!exShowAll && idx === activeExPart ? 'active' : ''}" data-pick-ex="${idx}">${lbl}</button>`;
    }).join('');

    const selfCheckHtml = (u.selfCheck || []).map((s, idx) => {
      const k = `${u.id}:self:${idx}`;
      return `<li><label><input type="checkbox" data-obj="${k}" ${state.checkedObjectives[k] ? 'checked' : ''}><span>${inlineMd(s)}</span></label></li>`;
    }).join('');

    const savedUnitSc = window.EFA_PRO ? window.EFA_PRO.getUnitScores()[u.id] : null;
    panel.innerHTML = `
      <div class="grade-summary-bar">
        <div>
          <strong>${tr('✅ Chấm điểm tự động:', '✅ Auto-Grading:')}</strong> ${tr('Chọn từng phần 10 câu cho đỡ rối mắt, điền xong bấm chấm ngay!', 'Pick a 10-question part, fill in the blanks, then click Grade!')}
          ${savedUnitSc ? `<span class="badge badge-green" style="margin-left:8px;">${tr('Kỷ lục:', 'Best:')} ${savedUnitSc.got}/${savedUnitSc.total}</span>` : ''}
        </div>
        <button type="button" class="btn btn-sm btn-primary" id="gradeAllUnitBtn">${bi('✅ Chấm toàn bài', 'Grade All')}</button>
      </div>
      <div class="ex-part-pills">
        ${partPillsHtml}
        <button type="button" class="btn btn-sm" id="toggleExAllBtn">${exShowAll ? bi('🃏 Từng phần', '1 Part') : bi('📋 Cả 6 phần', 'All 6')}</button>
      </div>

      ${exCards}

      ${(!ansList.length && fallbackAns) ? `
        <section class="card card-green">
          <div class="exercise-card-head">
            <h3>${tr('Đáp án đầy đủ', 'Full Answer Key')}</h3>
            <button type="button" class="btn btn-sm btn-green" id="toggleFullAnsBtn">${bi('Xem đáp án', 'Key')}</button>
          </div>
          <div class="answer-drawer hidden md-body" id="fullAnsBox">${mdToHtml(fallbackAns)}</div>
        </section>
      ` : ''}

      <section class="card card-blue">
        <h2>${tr('7. Tự đánh giá &amp; Lịch ôn tập', '7. Self-Check &amp; Review')}</h2>
        <ul class="checklist" style="margin-bottom:14px;">${selfCheckHtml}</ul>
        ${u.scoreLine ? `<p style="font-size:13.5px;color:var(--muted);margin:0 0 12px;">${inlineMd(u.scoreLine)}</p>` : ''}
        <button type="button" class="btn ${state.completedUnits[u.id] ? 'btn-green' : 'btn-primary'}" id="bottomCompleteBtn">
          ${state.completedUnits[u.id] ? bi('✓ Hoàn thành bài', 'Completed') : bi('✓ Đánh dấu xong', 'Mark Complete')}
        </button>
      </section>
    `;

    function showExPart(idx) {
      activeExPart = idx;
      exShowAll = false;
      panel.querySelectorAll('section[data-ex-idx]').forEach(sec => {
        sec.classList.toggle('hidden', parseInt(sec.dataset.exIdx, 10) !== idx);
      });
      panel.querySelectorAll('[data-pick-ex]').forEach(b => {
        b.classList.toggle('active', parseInt(b.dataset.pickEx, 10) === idx);
      });
      const tg = document.getElementById('toggleExAllBtn');
      if (tg) tg.innerHTML = bi('📋 Cả 6 phần', 'All 6');
      const targetSec = panel.querySelector(`section[data-ex-idx="${idx}"]`);
      if (targetSec) targetSec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    panel.querySelectorAll('[data-pick-ex]').forEach(btn => {
      btn.addEventListener('click', () => showExPart(parseInt(btn.dataset.pickEx, 10)));
    });
    panel.querySelectorAll('[data-go-ex]').forEach(btn => {
      btn.addEventListener('click', () => showExPart(parseInt(btn.dataset.goEx, 10)));
    });
    const tExAll = document.getElementById('toggleExAllBtn');
    if (tExAll) tExAll.addEventListener('click', () => {
      exShowAll = !exShowAll;
      panel.querySelectorAll('section[data-ex-idx]').forEach(sec => {
        sec.classList.toggle('hidden', !exShowAll && parseInt(sec.dataset.exIdx, 10) !== activeExPart);
      });
      panel.querySelectorAll('[data-pick-ex]').forEach(b => {
        b.classList.toggle('active', !exShowAll && parseInt(b.dataset.pickEx, 10) === activeExPart);
      });
      panel.querySelectorAll('.ex-next-footer').forEach(f => f.classList.toggle('hidden', exShowAll));
      tExAll.innerHTML = exShowAll ? bi('🃏 Từng phần', '1 Part') : bi('📋 Cả 6 phần', 'All 6');
    });

    // Track focus for special character insertion
    panel.querySelectorAll('.blank-input').forEach(inp => {
      inp.addEventListener('focus', () => { lastFocusedInput = inp; });
      inp.addEventListener('input', () => {
        state.exerciseDrafts[inp.dataset.draft] = inp.value;
        saveState();
      });
    });

    panel.querySelectorAll('[data-char]').forEach(btn => {
      btn.addEventListener('click', () => {
        const ch = btn.dataset.char;
        if (lastFocusedInput && document.body.contains(lastFocusedInput)) {
          const s = lastFocusedInput.selectionStart || 0;
          const e = lastFocusedInput.selectionEnd || 0;
          const v = lastFocusedInput.value;
          lastFocusedInput.value = v.slice(0, s) + ch + v.slice(e);
          lastFocusedInput.focus();
          lastFocusedInput.setSelectionRange(s + 1, s + 1);
          state.exerciseDrafts[lastFocusedInput.dataset.draft] = lastFocusedInput.value;
          saveState();
        } else {
          if (navigator.clipboard) navigator.clipboard.writeText(ch).catch(() => {});
          showToast(`Click an answer box first, or paste "${ch}".`);
        }
      });
    });

    panel.querySelectorAll('[data-toggle-ans]').forEach(btn => {
      btn.addEventListener('click', () => {
        const box = document.getElementById(`ansBox_${btn.dataset.toggleAns}`);
        if (!box) return;
        const hidden = box.classList.toggle('hidden');
        btn.innerHTML = hidden ? bi('Xem đáp án', 'Key') : bi('Ẩn đáp án', 'Hide');
      });
    });

    panel.querySelectorAll('[data-grade-sec]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!window.EFA_PRO) return;
        const idx = parseInt(btn.dataset.gradeSec, 10);
        const ex = (u.exercises || [])[idx];
        const letter = ex && (ex.title.match(/^([A-F])\./) || [])[1];
        const matched = letter ? ansList.find(a => a.title.trim().startsWith(`${letter}.`)) : null;
        if (!matched || !matched.itemKeys) return;
        const secEl = panel.querySelector(`section[data-ex-idx="${idx}"]`);
        const res = window.EFA_PRO.gradeSectionDom(secEl, matched.itemKeys);
        playTone(res.got === res.total && res.total > 0 ? 'done' : 'ok');
        showToast(tr(`Chấm xong: ${res.got}/${res.total} câu đúng!`, `Graded: ${res.got}/${res.total} correct!`));
      });
    });

    const gAllBtn = document.getElementById('gradeAllUnitBtn');
    if (gAllBtn && window.EFA_PRO) {
      gAllBtn.addEventListener('click', () => {
        let gGot = 0, gTot = 0;
        (u.exercises || []).forEach((ex, idx) => {
          const letter = (ex.title.match(/^([A-F])\./) || [])[1];
          const matched = letter ? ansList.find(a => a.title.trim().startsWith(`${letter}.`)) : null;
          if (!matched || !matched.itemKeys || !matched.itemKeys.length) return;
          const secEl = panel.querySelector(`section[data-ex-idx="${idx}"]`);
          const res = window.EFA_PRO.gradeSectionDom(secEl, matched.itemKeys);
          gGot += res.got; gTot += res.total;
        });
        if (gTot > 0) {
          window.EFA_PRO.saveUnitScore(u.id, gGot, gTot);
          recordStudyActivity();
          playTone('done');
          renderUnitList();
          showToast(tr(`Tổng điểm tự chấm: ${gGot}/${gTot} câu đúng!`, `Total score: ${gGot}/${gTot} correct!`));
        } else {
          showToast(tr('Hãy điền câu trả lời vào các ô trống trước khi chấm!', 'Fill in the blanks before grading!'));
        }
      });
    }

    const fBtn = document.getElementById('toggleFullAnsBtn');
    const fBox = document.getElementById('fullAnsBox');
    if (fBtn && fBox) {
      fBtn.addEventListener('click', () => {
        const h = fBox.classList.toggle('hidden');
        fBtn.innerHTML = h ? bi('Xem đáp án', 'Key') : bi('Ẩn đáp án', 'Hide');
      });
    }

    panel.querySelectorAll('[data-obj]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.checkedObjectives[cb.dataset.obj] = cb.checked;
        saveState();
      });
    });

    document.getElementById('bottomCompleteBtn').addEventListener('click', () => {
      state.completedUnits[u.id] = !state.completedUnits[u.id];
      saveState();
      renderUnitList();
      renderUnitWorkspace();
      if (state.completedUnits[u.id]) { recordStudyActivity(); playTone('done'); }
      showToast(state.completedUnits[u.id] ? `Unit ${u.id} completed! Great job!` : `Unit ${u.id} unmarked.`);
    });
  }

  /* ================= Boot ================= */
  function boot() {
    if (!CATALOG) {
      document.getElementById('mainContent').innerHTML =
        `<div class="card card-orange"><h2>Missing data/catalog.js</h2><p>Run <code>Build-WebData.ps1</code> to generate the course data files.</p></div>`;
      return;
    }

    const engineSel = document.getElementById('ttsEngine');
    if (engineSel) {
      engineSel.value = state.ttsEngine || 'online-us';
      engineSel.addEventListener('change', () => {
        state.ttsEngine = engineSel.value;
        saveState();
        const label = engineSel.options[engineSel.selectedIndex].text;
        showToast(`Audio engine: ${label}`);
      });
    }

    const langBtn = document.getElementById('langToggle');
    applyLangUi();
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        state.langMode = isEn() ? 'vi' : 'en';
        saveState();
        applyLangUi();
        if (currentUnit) {
          renderUnitList();
          renderUnitWorkspace();
        } else if (typeof activeViewFn === 'function') {
          renderUnitList();
          activeViewFn();
        } else {
          renderDashboard();
        }
        showToast(isEn()
          ? '🇬🇧 English-Only Mode ON (Vietnamese hidden · Free EN Dictionary enabled)'
          : '🇻🇳 Đã bật chế độ Song ngữ Anh – Việt');
      });
    }

    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
      const applyTheme = () => {
        document.body.classList.toggle('dark-mode', !!state.darkMode);
        themeBtn.textContent = state.darkMode ? '☀️' : '🌙';
      };
      applyTheme();
      themeBtn.addEventListener('click', () => {
        state.darkMode = !state.darkMode;
        saveState();
        applyTheme();
        showToast(state.darkMode ? 'Đã bật chế độ tối dịu mắt 🌙' : 'Đã bật chế độ sáng ấm ☀️');
      });
    }

    // PWA Install Prompt & 2-Line iPhone/Android Guide
    let deferredInstallPrompt = null;
    const pwaBtn = document.getElementById('pwaInstallBtn');
    function openPwaGuide() {
      const old = document.getElementById('pwaGuideModal');
      if (old) old.remove();
      const wrap = document.createElement('div');
      wrap.id = 'pwaGuideModal';
      wrap.className = 'pro-modal-backdrop';
      wrap.innerHTML = `
        <div class="pro-modal pwa-guide-modal">
          <button type="button" class="pro-close" id="pwaGuideClose" aria-label="Đóng">✕</button>
          <div style="font-size:40px;margin-bottom:6px;">📲</div>
          <h2>Cài như App trên điện thoại</h2>
          <p style="color:var(--muted);font-size:13.5px;margin:0;">Học offline mọi lúc — trên xe buýt, nằm giường hay giờ nghỉ!</p>
          <div class="pwa-guide-steps">
            <div><strong>🍎 iPhone (Safari):</strong> Bấm nút <strong>Chia sẻ (⬆️)</strong> ở dưới → chọn <strong>Thêm vào MH chính</strong>.</div>
            <div><strong>🤖 Android (Chrome):</strong> Bấm dấu <strong>⋮</strong> góc trên phải → chọn <strong>Cài đặt ứng dụng</strong>.</div>
          </div>
          <button type="button" class="btn btn-primary" id="pwaGuideOk" style="width:100%;justify-content:center;">Đã hiểu!</button>
        </div>`;
      document.body.appendChild(wrap);
      const closeG = () => wrap.remove();
      wrap.addEventListener('click', (e) => { if (e.target === wrap) closeG(); });
      document.getElementById('pwaGuideClose').addEventListener('click', closeG);
      document.getElementById('pwaGuideOk').addEventListener('click', closeG);
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });
    if (pwaBtn) {
      pwaBtn.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          try { await deferredInstallPrompt.userChoice; } catch (_) {}
          deferredInstallPrompt = null;
        } else {
          openPwaGuide();
        }
      });
    }
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const sfxBtn = document.getElementById('sfxToggle');
    if (sfxBtn) {
      sfxBtn.textContent = state.sfxEnabled === false ? '🔕' : '🔔';
      sfxBtn.addEventListener('click', () => {
        state.sfxEnabled = !(state.sfxEnabled !== false);
        sfxBtn.textContent = state.sfxEnabled ? '🔔' : '🔕';
        saveState();
        if (state.sfxEnabled) playTone('ok');
        showToast(state.sfxEnabled ? 'Đã bật âm thanh phản hồi nhẹ.' : 'Đã tắt âm thanh phản hồi.');
      });
    }

    const rateSel = document.getElementById('ttsRate');
    if (rateSel) {
      rateSel.value = String(state.ttsRate || 1);
      rateSel.addEventListener('change', () => {
        state.ttsRate = parseFloat(rateSel.value) || 1;
        saveState();
        showToast(`Speech speed: ${rateSel.value}×`);
      });
    }

    const proBtn = document.getElementById('proStatusBtn');
    if (proBtn && window.EFA_PRO) {
      syncProBtn();
      proBtn.addEventListener('click', () => window.EFA_PRO.openUpgradeModal(null, () => { syncProBtn(); renderUnitList(); renderDashboard(); }));
    }

    document.getElementById('brandBtn').addEventListener('click', renderDashboard);
    document.getElementById('dismissVoiceBanner').addEventListener('click', () => {
      state.dismissedVoiceBanner = true;
      saveState();
      document.getElementById('voiceBanner').classList.add('hidden');
    });

    document.getElementById('sidebarToggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebarBackdrop').classList.toggle('hidden');
    });
    document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

    updateOverallPill();
    setupSearch();
    renderStageTabs();
    renderUnitList();
    renderDashboard();
  }

  boot();
})();
