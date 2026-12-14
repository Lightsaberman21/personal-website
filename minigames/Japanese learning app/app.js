/* Kana Dojo — Adaptive SRS, Lessons, Lookalikes, Real Words, Writing Pad & Quizzes */
(function () {
  'use strict';

  const KD = window.KANA_DATA;
  const {
    DATA, ALL, BY_CHAR, BASE_ROW_MAP, LOOKALIKES, CONFUSE_MAP, WORDS,
    VOWELS, VOWEL_COLORS, YOON_COLS, YOON_COLORS, NAMES,
    acceptedRomaji, matchesWordInput
  } = KD;

  const STORE_KEY = 'kana-dojo:v2';
  const LEGACY_KEY = 'kana-dojo:v1';
  const AUTH_COOKIE = 'kana_dojo_auth';
  const AUTH_FALLBACK_KEY = 'kana-dojo:auth';
  const AUTH_SALT = 'kd-salt-v1';
  const AUTH_HASH = 'd582211a843a621b03386f37d89aba90c27b35e52176a3a16b06fecc22f25959';

  // Compact SHA-256 (Web Crypto on HTTPS/localhost, pure-JS fallback on file://)
  function sha256Fallback(ascii) {
    const rightRotate = (v, amt) => (v >>> amt) | (v << (32 - amt));
    const maxWord = Math.pow(2, 32);
    let result = '';
    const words = [];
    const bytes = new TextEncoder().encode(ascii);
    const bitLen = bytes.length * 8;
    const hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const k = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    for (let i = 0; i < bytes.length; i++) words[i >> 2] |= bytes[i] << ((3 - (i % 4)) * 8);
    words[bytes.length >> 2] |= 0x80 << ((3 - (bytes.length % 4)) * 8);
    words[(((bytes.length + 8) >> 6) + 1) * 16 - 1] = bitLen;
    words[(((bytes.length + 8) >> 6) + 1) * 16 - 2] = Math.floor(bitLen / maxWord);
    for (let j = 0; j < words.length; j += 16) {
      const w = words.slice(j, j + 16);
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ ((~e) & hash[6]))
          + k[i]
          + (w[i] = (i < 16) ? (w[i] || 0) : (
            (w[i - 16] || 0)
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + (w[i - 7] || 0)
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
          + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  async function hashPassword(pw) {
    const payload = `${AUTH_SALT}:${pw}`;
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}
    return sha256Fallback(payload);
  }

  function getCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) { return ''; }
  }

  function setAuthCookie(token) {
    try {
      document.cookie = `${AUTH_COOKIE}=${encodeURIComponent(token)}; max-age=31536000; path=/; SameSite=Lax`;
    } catch (e) {}
    try { localStorage.setItem(AUTH_FALLBACK_KEY, token); } catch (e) {}
  }

  function clearAuthCookie() {
    try {
      document.cookie = `${AUTH_COOKIE}=; max-age=0; path=/; SameSite=Lax`;
    } catch (e) {}
    try { localStorage.removeItem(AUTH_FALLBACK_KEY); } catch (e) {}
  }

  function isAuthenticated() {
    if (getCookie(AUTH_COOKIE) === AUTH_HASH) return true;
    try {
      if (localStorage.getItem(AUTH_FALLBACK_KEY) === AUTH_HASH) return true;
    } catch (e) {}
    return false;
  }

  // SRS intervals in ms: Box 0..5 -> 0, 10m, 8h, 1d, 4d, 14d
  const SRS_INT = [
    0,
    10 * 60 * 1000,
    8 * 60 * 60 * 1000,
    24 * 60 * 60 * 1000,
    4 * 24 * 60 * 60 * 1000,
    14 * 24 * 60 * 60 * 1000
  ];

  const DEFAULT_PREFS = {
    theme: 'system',
    jpFont: 'klee',
    script: 'h',
    autoPlay: true,
    rate: 0.85,
    dailyGoal: 25,
    smartDistractors: true,
    heatmap: false
  };

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function daysBetween(d1, d2) {
    if (!d1 || !d2) return 999;
    const t1 = new Date(d1 + 'T00:00:00').getTime();
    const t2 = new Date(d2 + 'T00:00:00').getTime();
    return Math.round((t2 - t1) / 86400000);
  }

  function loadStore() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { raw = null; }
    if (raw && typeof raw === 'object') {
      return {
        prog: raw.prog && typeof raw.prog === 'object' ? raw.prog : {},
        prefs: Object.assign({}, DEFAULT_PREFS, raw.prefs || {}),
        stats: Object.assign({ today: todayStr(), todayCount: 0, streak: 0, lastActiveDate: null }, raw.stats || {})
      };
    }
    // Migrate from v1 if present
    const migrated = {};
    try {
      const old = JSON.parse(localStorage.getItem(LEGACY_KEY));
      if (old && typeof old === 'object') {
        Object.keys(old).forEach(k => {
          const v = old[k];
          if (v && typeof v.b === 'number') {
            migrated[k] = {
              b: Math.max(0, Math.min(5, v.b)),
              d: typeof v.d === 'number' ? v.d : Date.now(),
              ok: v.b > 0 ? v.b : 0,
              ng: 0,
              lapses: 0,
              seen: Date.now()
            };
          }
        });
      }
    } catch (e) {}
    return {
      prog: migrated,
      prefs: Object.assign({}, DEFAULT_PREFS),
      stats: { today: todayStr(), todayCount: 0, streak: 0, lastActiveDate: null }
    };
  }

  const store = loadStore();

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  function syncDailyStats() {
    const today = todayStr();
    if (store.stats.today !== today) {
      store.stats.today = today;
      store.stats.todayCount = 0;
    }
    if (store.stats.lastActiveDate) {
      const gap = daysBetween(store.stats.lastActiveDate, today);
      if (gap > 1) store.stats.streak = 0;
    }
  }
  syncDailyStats();

  function bumpDailyActivity() {
    syncDailyStats();
    const today = todayStr();
    store.stats.todayCount++;
    if (store.stats.lastActiveDate !== today) {
      const gap = daysBetween(store.stats.lastActiveDate, today);
      store.stats.streak = gap === 1 ? store.stats.streak + 1 : 1;
      store.stats.lastActiveDate = today;
    }
    saveStore();
  }

  // Application runtime state
  const S = {
    script: store.prefs.script === 'k' ? 'k' : 'h',
    tab: 'study',           // 'study' | 'words' | 'learn' | 'quiz'
    subView: null,          // null | 'lookalikes'
    study: null,            // { ri, i, showDraw, showGhost }
    quiz: null,             // active session object
    set: 'basic',           // table tab: 'basic' | 'voiced' | 'yoon'
    romaji: false,          // table romaji toggle
    pick: null,             // selected cell in Table
    tableDraw: false,       // writing pad open in Table
    tableGhost: true,       // ghost outline in Table pad
    qRows: new Set([0, 1]), // Quiz selected rows
    qMode: 'k2r',           // 'k2r' | 'r2k' | 'type' | 'listen' | 'draw' | 'cross'
    qCount: 10,             // 10 | 20 | 'all' | 'endless'
    wordFilter: 'learned',  // 'learned' | 'basic' | 'voiced' | 'combos' | 'all'
    wordMode: 'type',       // 'type' | 'mc' | 'browse'
    wordShowRomaji: false,  // browse flashcards toggle
    revealedWords: new Set(), // individual flipped word cards in browse mode
    modal: null             // null | 'settings'
  };

  const $ = sel => document.querySelector(sel);
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const ch = (c, sc) => c[sc || S.script];
  const otherScript = () => (S.script === 'h' ? 'k' : 'h');

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- Audio (Web Speech API) ----------
  const canSay = 'speechSynthesis' in window;
  let jaVoice = null;

  function pickJaVoice() {
    if (!canSay) return;
    try {
      const voices = speechSynthesis.getVoices() || [];
      jaVoice =
        voices.find(v => /^ja[-_]JP$/i.test(v.lang) && /google|kyoko|otoya|nanami|haruka/i.test(v.name)) ||
        voices.find(v => /^ja[-_]JP$/i.test(v.lang)) ||
        voices.find(v => /^ja/i.test(v.lang)) ||
        null;
    } catch (e) { jaVoice = null; }
  }
  if (canSay) {
    pickJaVoice();
    if (typeof speechSynthesis.addEventListener === 'function') {
      speechSynthesis.addEventListener('voiceschanged', pickJaVoice);
    }
  }

  function say(text, rateOverride) {
    if (!canSay || !text) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      if (jaVoice) u.voice = jaVoice;
      u.rate = rateOverride || store.prefs.rate || 0.85;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  // ---------- Theme & Font ----------
  function applyTheme() {
    const t = store.prefs.theme || 'system';
    const root = document.documentElement;
    if (t === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', t);
    root.setAttribute('data-jp-font', store.prefs.jpFont || 'klee');
    const isDark = t === 'dark' || (t === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const btn = $('#theme-btn');
    if (btn) {
      btn.textContent = isDark ? '☀' : '☾';
      btn.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
    }
  }

  // ---------- SRS Helpers ----------
  function kid(c, sc) {
    return `${sc || S.script}:${c.ri}.${c.ci}`;
  }

  function progOf(c, sc) {
    return store.prog[kid(c, sc)] || { b: 0, d: 0, ok: 0, ng: 0, lapses: 0, seen: 0 };
  }

  function boxOf(c, sc) {
    return progOf(c, sc).b;
  }

  function isWeak(c, sc) {
    const p = progOf(c, sc);
    const total = (p.ok || 0) + (p.ng || 0);
    if (!total || !p.ng) return false;
    return (p.ng / total >= 0.25) || (p.lapses >= 2);
  }

  function weaknessScore(c, sc) {
    const p = progOf(c, sc);
    const total = (p.ok || 0) + (p.ng || 0);
    if (!total) return 0;
    const errRate = (p.ng || 0) / total;
    return errRate * 10 + (p.lapses || 0) * 1.8 - p.b * 0.4;
  }

  function recordKana(c, ok, opts) {
    opts = opts || {};
    const k = kid(c);
    const p = Object.assign({ b: 0, d: 0, ok: 0, ng: 0, lapses: 0, seen: 0 }, store.prog[k] || {});
    const now = Date.now();
    p.seen = now;
    if (ok) {
      p.ok++;
      if (!opts.skipBoxAdvance) {
        if (opts.lessonCap) {
          // Brand new char starts at box 1 (10m review); already learned char advances by 1
          p.b = p.b === 0 ? 1 : Math.min(5, p.b + 1);
        } else {
          p.b = Math.min(5, p.b + 1);
        }
        p.d = now + SRS_INT[p.b];
      }
    } else {
      p.ng++;
      if (p.b > 0) p.lapses++;
      if (p.b >= 3) p.b = p.b - 2;
      else if (p.b >= 1) p.b = 1;
      else p.b = 0;
      p.d = now;
    }
    store.prog[k] = p;
    bumpDailyActivity();
  }

  function dueList() {
    const now = Date.now();
    return ALL.filter(c => {
      const p = store.prog[kid(c)];
      return p && p.b >= 1 && p.d <= now;
    }).sort((a, b) => progOf(a).d - progOf(b).d);
  }

  function weakList() {
    return ALL.filter(c => isWeak(c)).sort((a, b) => weaknessScore(b) - weaknessScore(a));
  }

  function learnedList() {
    return ALL.filter(c => boxOf(c) >= 1);
  }

  function nextDueLabel() {
    const now = Date.now();
    let earliest = Infinity;
    ALL.forEach(c => {
      const p = store.prog[kid(c)];
      if (p && p.b >= 1 && p.d > now && p.d < earliest) earliest = p.d;
    });
    if (!isFinite(earliest)) return '';
    const mins = Math.max(1, Math.round((earliest - now) / 60000));
    if (mins < 60) return `Next review in ${mins}m`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `Next review in ${hrs}h`;
    const days = Math.round(hrs / 24);
    return `Next review in ${days}d`;
  }

  function unlockedWords(sc) {
    const script = sc || S.script;
    return WORDS[script].filter(w => w.cells.every(c => boxOf(c, script) >= 1));
  }

  function wordsForLessonRow(ri) {
    const sc = S.script;
    const rowCells = new Set(DATA[ri].cells.filter(Boolean));
    // Words that use at least 1 character from row ri, and all other chars are either learned, in row ri, or in earlier basic rows
    const learnedOrRow = c => rowCells.has(c) || boxOf(c, sc) >= 1;
    let matches = WORDS[sc].filter(w =>
      w.cells.some(c => rowCells.has(c)) &&
      w.cells.every(learnedOrRow)
    );
    // Fallback if user jumped ahead to a later row without doing earlier ones: allow rows <= ri
    if (matches.length < 2) {
      matches = WORDS[sc].filter(w =>
        w.cells.some(c => rowCells.has(c)) &&
        w.cells.every(c => c.ri <= ri)
      );
    }
    return shuffle(matches).slice(0, 3);
  }

  // ---------- Smart Distractor Generator ----------
  function makeKanaOptions(cell, mode, pool) {
    const sc = S.script;
    const labelOf = mode === 'k2r'
      ? x => x.r
      : mode === 'cross'
        ? x => x[sc]
        : x => x[sc];

    const ans = labelOf(cell);
    const chosen = [ans];
    const usedLabels = new Set([ans]);
    const usedRomaji = new Set([cell.r]);

    const tryAdd = candidate => {
      if (chosen.length >= 4 || !candidate) return;
      if (candidate === cell) return;
      if (usedRomaji.has(candidate.r)) return;
      const lbl = labelOf(candidate);
      if (usedLabels.has(lbl)) return;
      usedLabels.add(lbl);
      usedRomaji.add(candidate.r);
      chosen.push(lbl);
    };

    if (store.prefs.smartDistractors) {
      // 1. Visual lookalikes in the active script
      const lookSet = CONFUSE_MAP[sc][cell[sc]];
      if (lookSet && lookSet.size) {
        const looks = shuffle([...lookSet]).map(chStr => BY_CHAR[sc][chStr]).filter(Boolean);
        // Prefer up to 2 lookalikes so options stay balanced
        looks.slice(0, 2).forEach(tryAdd);
      }
      // 2. Same-row siblings (crucial for learning a row!)
      const sameRow = shuffle(DATA[cell.ri].cells.filter(Boolean));
      sameRow.slice(0, 2).forEach(tryAdd);
    }

    // 3. Session pool
    if (pool && pool.length) {
      shuffle(pool).forEach(tryAdd);
    }

    // 4. Same group (basic / voiced / yoon)
    shuffle(ALL.filter(x => x.group === cell.group)).forEach(tryAdd);

    // 5. Global fallback
    shuffle(ALL).forEach(tryAdd);

    return shuffle(chosen);
  }

  function makeWordOptions(wordObj, pool) {
    const chosen = [wordObj.romaji];
    const used = new Set([wordObj.romaji]);
    const candidates = shuffle((pool && pool.length >= 4 ? pool : WORDS[S.script]).filter(w => w.word !== wordObj.word));
    // Prefer words of similar length for realistic choices
    candidates.sort((a, b) => Math.abs(a.romaji.length - wordObj.romaji.length) - Math.abs(b.romaji.length - wordObj.romaji.length));
    for (const w of candidates) {
      if (chosen.length >= 4) break;
      if (!used.has(w.romaji)) {
        used.add(w.romaji);
        chosen.push(w.romaji);
      }
    }
    return shuffle(chosen);
  }

  // ---------- Unified Session Engine (Lesson, Review, Quiz, Lookalikes, Words) ----------
  function startSession(items, config) {
    if (!items || !items.length) return;
    const pool = config.pool || items.filter(it => it.type === 'kana').map(it => it.cell);
    const quiz = {
      kind: config.kind || 'quiz', // 'lesson' | 'review' | 'lookalike' | 'weak' | 'quiz' | 'words'
      title: config.title || '',
      lessonRow: config.lessonRow !== undefined ? config.lessonRow : null,
      returnTab: config.returnTab || S.tab,
      returnSubView: config.returnSubView || null,
      items: items.map(it => Object.assign({ isRetry: false, retryCount: 0 }, it)),
      pool,
      wordPool: config.wordPool || WORDS[S.script],
      endless: !!config.endless,
      endlessSource: config.endlessSource || null,
      endlessMode: config.endlessMode || null,
      i: 0,
      firstTryTotal: items.length,
      firstTryCorrect: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      missedMap: new Map(), // key -> item
      graduated: new Set(), // kana ids already given SRS credit in this lesson
      answered: null,
      opts: null,
      done: false
    };
    S.quiz = quiz;
    S.study = null;
    prepareCurrentItem();
    render();
  }

  function currentItem() {
    return S.quiz ? S.quiz.items[S.quiz.i] : null;
  }

  function prepareCurrentItem() {
    const q = S.quiz;
    const it = currentItem();
    if (!q || !it) return;
    if (it.type === 'kana') {
      q.opts = it.mode === 'type' || it.mode === 'draw' ? null : makeKanaOptions(it.cell, it.mode, q.pool);
      if (it.mode === 'listen' || (store.prefs.autoPlay && (it.mode === 'k2r' || it.mode === 'type'))) {
        say(ch(it.cell));
      }
    } else if (it.type === 'word') {
      q.opts = it.mode === 'mc' ? makeWordOptions(it.word, q.wordPool) : null;
    }
  }

  function submitAnswer(rawVal, gaveUp) {
    const q = S.quiz;
    const it = currentItem();
    if (!q || !it || q.answered) return;

    let ok = false;
    let rightLabel = '';

    if (it.type === 'kana') {
      const c = it.cell;
      const m = it.mode;
      rightLabel = (m === 'r2k' || m === 'listen' || m === 'cross') ? ch(c) : c.r;
      if (!gaveUp) {
        if (m === 'type') {
          const clean = String(rawVal).trim().toLowerCase();
          ok = acceptedRomaji(c).includes(clean);
        } else if (m === 'draw') {
          ok = drawingMatchesKana(ch(c), c.group === 'yoon');
        } else {
          ok = rawVal === rightLabel;
        }
      }
      // Update SRS
      if (q.kind === 'lesson') {
        const k = kid(c);
        const alreadyCredit = q.graduated.has(k);
        if (ok) {
          recordKana(c, true, { lessonCap: true, skipBoxAdvance: alreadyCredit });
          q.graduated.add(k);
        } else {
          recordKana(c, false);
        }
      } else {
        recordKana(c, ok);
      }

      if (store.prefs.autoPlay) {
        say(ch(c));
      }
    } else if (it.type === 'word') {
      const w = it.word;
      rightLabel = w.romaji;
      if (!gaveUp) {
        ok = it.mode === 'mc' ? rawVal === w.romaji : matchesWordInput(w, rawVal);
      }
      bumpDailyActivity();
      if (store.prefs.autoPlay) {
        say(w.word);
      }
    }

    q.answered = { pick: gaveUp ? '' : rawVal, ok, gaveUp: !!gaveUp, right: rightLabel };
    q.totalAnswered++;
    if (ok) {
      q.totalCorrect++;
      if (!it.isRetry) q.firstTryCorrect++;
    } else {
      const missKey = it.type === 'kana' ? kid(it.cell) : ('w:' + it.word.word);
      if (!q.missedMap.has(missKey)) q.missedMap.set(missKey, it);
      // Re-queue missed item 2-3 cards ahead in lessons, reviews, lookalikes, and weak drills (max 2 retries so learners never get trapped)
      if (q.kind !== 'quiz' && !q.endless && (it.retryCount || 0) < 2) {
        const insertAt = Math.min(q.items.length, q.i + 3);
        const retryItem = Object.assign({}, it, { isRetry: true, retryCount: (it.retryCount || 0) + 1 });
        q.items.splice(insertAt, 0, retryItem);
      }
    }

    render();
  }

  function advanceQuestion() {
    const q = S.quiz;
    if (!q || !q.answered) return;
    q.answered = null;
    q.i++;

    if (q.endless && q.i >= q.items.length && q.endlessSource && q.endlessSource.length) {
      const nextBatch = shuffle(q.endlessSource).map(c => ({
        type: 'kana',
        cell: c,
        mode: q.endlessMode,
        phase: modeLabel(q.endlessMode)
      }));
      q.items.push(...nextBatch);
    }

    if (q.i >= q.items.length) {
      q.done = true;
    } else {
      prepareCurrentItem();
    }
    render();
  }

  function modeLabel(m) {
    return {
      k2r: 'Recognition',
      r2k: 'Recall',
      type: 'Typing',
      listen: 'Listening',
      cross: 'Cross-script',
      draw: 'Writing',
      mc: 'Word reading'
    }[m] || 'Practice';
  }

  // ---------- Launchers ----------
  function startLessonPractice(ri) {
    const cells = DATA[ri].cells.filter(Boolean);
    const items = [];
    // Phase 1: Recognition (Kana -> Romaji)
    shuffle(cells).forEach(c => items.push({ type: 'kana', cell: c, mode: 'k2r', phase: '1 · Recognition' }));
    // Phase 2: Recall (Romaji -> Kana, or Listen -> Kana on alternating cards if audio enabled)
    shuffle(cells).forEach((c, idx) => {
      const m = (canSay && idx % 2 === 1 && cells.length > 1) ? 'listen' : 'r2k';
      items.push({ type: 'kana', cell: c, mode: m, phase: m === 'listen' ? '2 · Listening' : '2 · Recall' });
    });
    // Phase 3: Active Recall (Type Romaji)
    shuffle(cells).forEach(c => items.push({ type: 'kana', cell: c, mode: 'type', phase: '3 · Type it' }));
    // Phase 4: Real Word Bonus!
    const bonusWords = wordsForLessonRow(ri);
    bonusWords.forEach(w => items.push({ type: 'word', word: w, mode: 'type', phase: 'Bonus · Real word' }));

    startSession(items, {
      kind: 'lesson',
      title: DATA[ri].name,
      lessonRow: ri,
      pool: cells.concat(learnedList()),
      returnTab: 'study'
    });
  }

  function startReviewSession() {
    let list = dueList();
    let title = 'Due Review';
    if (!list.length) {
      list = learnedList().sort((a, b) => {
        const wa = weaknessScore(a), wb = weaknessScore(b);
        if (Math.abs(wb - wa) > 0.5) return wb - wa;
        return boxOf(a) - boxOf(b);
      });
      title = 'Weakest Review';
    }
    const batch = list.slice(0, 15);
    if (!batch.length) return;
    const items = batch.map((c, idx) => {
      const b = boxOf(c);
      let m = 'k2r';
      if (b >= 3) m = 'type';
      else if (b === 2) m = (canSay && idx % 3 === 0) ? 'listen' : 'r2k';
      else if (b === 1) m = idx % 2 === 0 ? 'k2r' : 'r2k';
      return { type: 'kana', cell: c, mode: m, phase: modeLabel(m) };
    });
    startSession(items, {
      kind: 'review',
      title,
      pool: learnedList(),
      returnTab: 'study'
    });
  }

  function startWeakDrill() {
    const list = weakList().slice(0, 8);
    if (!list.length) return;
    const items = [];
    shuffle(list).forEach(c => items.push({ type: 'kana', cell: c, mode: 'k2r', phase: 'Weak spot' }));
    shuffle(list).forEach(c => items.push({ type: 'kana', cell: c, mode: 'type', phase: 'Type weak spot' }));
    startSession(items, {
      kind: 'weak',
      title: 'Weak Spots Drill',
      pool: list.concat(learnedList()),
      returnTab: 'study'
    });
  }

  function startLookalikeDrill(groupId) {
    const groups = LOOKALIKES[S.script];
    let cells = [];
    let title = 'Tricky Lookalikes';
    if (groupId) {
      const g = groups.find(x => x.id === groupId);
      if (!g) return;
      title = g.title;
      cells = g.chars.map(s => BY_CHAR[S.script][s]).filter(Boolean);
    } else {
      const seen = new Set();
      groups.forEach(g => g.chars.forEach(s => {
        const c = BY_CHAR[S.script][s];
        if (c && !seen.has(c)) { seen.add(c); cells.push(c); }
      }));
      cells = shuffle(cells).slice(0, 10);
    }
    const items = [];
    shuffle(cells).forEach(c => items.push({ type: 'kana', cell: c, mode: 'k2r', phase: 'Spot the difference' }));
    shuffle(cells).forEach(c => items.push({ type: 'kana', cell: c, mode: 'r2k', phase: 'Pick the twin' }));
    if (cells.length <= 5) {
      shuffle(cells).forEach(c => items.push({ type: 'kana', cell: c, mode: 'type', phase: 'Type from memory' }));
    }
    startSession(items, {
      kind: 'lookalike',
      title,
      pool: cells,
      returnTab: 'study',
      returnSubView: 'lookalikes'
    });
  }

  function quizPool() {
    return DATA.flatMap((r, ri) => (S.qRows.has(ri) ? r.cells.filter(Boolean) : []));
  }

  function startCustomQuiz() {
    const pool = quizPool();
    if (!pool.length) return;
    const endless = S.qCount === 'endless';
    const picked = endless
      ? shuffle(pool)
      : shuffle(pool).slice(0, S.qCount === 'all' ? pool.length : S.qCount);
    const items = picked.map(c => ({
      type: 'kana',
      cell: c,
      mode: S.qMode,
      phase: modeLabel(S.qMode)
    }));
    startSession(items, {
      kind: 'quiz',
      title: 'Custom Quiz',
      pool,
      endless,
      endlessSource: endless ? pool : null,
      endlessMode: S.qMode,
      returnTab: 'quiz'
    });
  }

  function filteredWords() {
    const all = WORDS[S.script];
    switch (S.wordFilter) {
      case 'learned': return unlockedWords();
      case 'basic': return all.filter(w => w.tier === 'basic');
      case 'voiced': return all.filter(w => w.tier === 'voiced');
      case 'combos': return all.filter(w => w.tier === 'combos' || w.hasLong);
      default: return all;
    }
  }

  function startWordSession() {
    const list = filteredWords();
    if (!list.length) return;
    const picked = shuffle(list).slice(0, Math.min(12, list.length));
    const items = picked.map(w => ({
      type: 'word',
      word: w,
      mode: S.wordMode === 'mc' ? 'mc' : 'type',
      phase: S.wordMode === 'mc' ? 'Pick reading' : 'Type reading'
    }));
    startSession(items, {
      kind: 'words',
      title: 'Word Reading',
      wordPool: list.length >= 4 ? list : WORDS[S.script],
      returnTab: 'words'
    });
  }

  // ---------- Interactive Writing Canvas ----------
  const canvasState = {
    strokes: [],
    activeStroke: null,
    canvas: null,
    ctx: null
  };

  function getInkColor() {
    const t = store.prefs.theme;
    const dark = t === 'dark' || (t === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    return dark ? '#f3efe6' : '#2b2a28';
  }

  function redrawCanvas() {
    const { canvas, ctx, strokes } = canvasState;
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.strokeStyle = getInkColor();
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    strokes.forEach(pts => {
      if (!pts.length) return;
      ctx.beginPath();
      if (pts.length === 1) {
        ctx.arc(pts[0].x, pts[0].y, 4, 0, Math.PI * 2);
        ctx.fillStyle = getInkColor();
        ctx.fill();
        return;
      }
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    });
    ctx.restore();
  }

  function mountDrawingPad(preserveStrokes) {
    const canvas = $('#draw-canvas');
    if (!canvas) {
      canvasState.canvas = null;
      canvasState.ctx = null;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const size = Math.max(180, Math.round(rect.width || 220));
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvasState.canvas = canvas;
    canvasState.ctx = canvas.getContext('2d');
    if (!preserveStrokes) canvasState.strokes = [];
    canvasState.activeStroke = null;
    redrawCanvas();

    const pointOf = ev => {
      const r = canvas.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top };
    };

    canvas.onpointerdown = ev => {
      ev.preventDefault();
      canvas.setPointerCapture(ev.pointerId);
      const pt = pointOf(ev);
      canvasState.activeStroke = [pt];
      canvasState.strokes.push(canvasState.activeStroke);
      redrawCanvas();
    };

    canvas.onpointermove = ev => {
      if (!canvasState.activeStroke) return;
      ev.preventDefault();
      const pt = pointOf(ev);
      const last = canvasState.activeStroke[canvasState.activeStroke.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 2.2) {
        canvasState.activeStroke.push(pt);
        redrawCanvas();
      }
    };

    const endStroke = () => { canvasState.activeStroke = null; };
    canvas.onpointerup = endStroke;
    canvas.onpointercancel = endStroke;
  }

  function drawingPadHTML(kanaText, isYoon, showGhost) {
    return `
      <div class="draw-box">
        <div class="small-mute">Trace with mouse, finger, or stylus — then hide the guide to draw from memory.</div>
        <div class="canvas-wrap">
          <div class="canvas-grid" aria-hidden="true"></div>
          <div class="canvas-ghost${isYoon ? ' yoon' : ''}${showGhost ? '' : ' hide'}" aria-hidden="true">${esc(kanaText)}</div>
          <canvas id="draw-canvas" class="draw-canvas" aria-label="Writing practice canvas for ${esc(kanaText)}"></canvas>
        </div>
        <div class="draw-tools">
          <button class="btn sm" data-act="draw-undo">Undo</button>
          <button class="btn sm" data-act="draw-clear">Clear</button>
          <button class="btn sm soft" data-act="draw-ghost">${showGhost ? 'Hide guide' : 'Show guide'}</button>
        </div>
      </div>`;
  }

  function quizDrawingHTML() {
    return `
      <div class="draw-box quiz-draw-box">
        <div class="small-mute">Draw the kana below. A local shape comparison checks your drawing; handwriting styles may vary.</div>
        <div class="canvas-wrap">
          <div class="canvas-grid" aria-hidden="true"></div>
          <canvas id="draw-canvas" class="draw-canvas" aria-label="Kana drawing quiz canvas"></canvas>
        </div>
        <div class="draw-tools">
          <button class="btn sm" data-act="draw-undo">Undo</button>
          <button class="btn sm" data-act="draw-clear">Clear</button>
          <button class="btn pri sm" data-act="draw-check">Check drawing</button>
        </div>
        <p id="draw-status" class="small-mute" role="status"></p>
      </div>`;
  }

  function drawingMatchesKana(kanaText, isYoon) {
    if (!canvasState.strokes.length) return false;

    const size = 96;
    const padding = 12;
    const maxGlyphSize = size - padding * 2;
    const toMask = source => {
      const sourceCtx = source.getContext('2d');
      const { data } = sourceCtx.getImageData(0, 0, source.width, source.height);
      let minX = source.width;
      let minY = source.height;
      let maxX = -1;
      let maxY = -1;
      const points = [];
      for (let y = 0; y < source.height; y++) {
        for (let x = 0; x < source.width; x++) {
          if (data[(y * source.width + x) * 4 + 3] < 32) continue;
          points.push([x, y]);
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
      if (!points.length) return [];

      const scale = maxGlyphSize / Math.max(maxX - minX + 1, maxY - minY + 1);
      const offsetX = (size - (maxX - minX + 1) * scale) / 2;
      const offsetY = (size - (maxY - minY + 1) * scale) / 2;
      const mask = new Uint8Array(size * size);
      points.forEach(([x, y]) => {
        const nx = Math.min(size - 1, Math.floor(offsetX + (x - minX) * scale));
        const ny = Math.min(size - 1, Math.floor(offsetY + (y - minY) * scale));
        mask[ny * size + nx] = 1;
      });
      return mask;
    };

    const drawing = document.createElement('canvas');
    drawing.width = size;
    drawing.height = size;
    const drawingCtx = drawing.getContext('2d');
    const strokePoints = canvasState.strokes.flat();
    const minX = Math.min(...strokePoints.map(point => point.x));
    const minY = Math.min(...strokePoints.map(point => point.y));
    const maxX = Math.max(...strokePoints.map(point => point.x));
    const maxY = Math.max(...strokePoints.map(point => point.y));
    const scale = maxGlyphSize / Math.max(maxX - minX || 1, maxY - minY || 1);
    drawingCtx.strokeStyle = '#000';
    drawingCtx.lineWidth = Math.max(2, 8 * scale);
    drawingCtx.lineCap = 'round';
    drawingCtx.lineJoin = 'round';
    canvasState.strokes.forEach(stroke => {
      if (!stroke.length) return;
      drawingCtx.beginPath();
      drawingCtx.moveTo(padding + (stroke[0].x - minX) * scale, padding + (stroke[0].y - minY) * scale);
      stroke.slice(1).forEach(point => {
        drawingCtx.lineTo(padding + (point.x - minX) * scale, padding + (point.y - minY) * scale);
      });
      drawingCtx.stroke();
    });

    const reference = document.createElement('canvas');
    reference.width = size;
    reference.height = size;
    const referenceCtx = reference.getContext('2d');
    const jpFont = getComputedStyle(document.documentElement).getPropertyValue('--jp-font').trim();
    referenceCtx.fillStyle = '#000';
    referenceCtx.font = `${isYoon ? 64 : 88}px ${jpFont}`;
    referenceCtx.textAlign = 'center';
    referenceCtx.textBaseline = 'middle';
    referenceCtx.fillText(kanaText, size / 2, size / 2);

    const userMask = toMask(drawing);
    const referenceMask = toMask(reference);
    const coverage = (source, target) => {
      let count = 0;
      let matched = 0;
      const tolerance = 9;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (!source[y * size + x]) continue;
          count++;
          let found = false;
          for (let dy = -tolerance; dy <= tolerance && !found; dy++) {
            for (let dx = -tolerance; dx <= tolerance; dx++) {
              if (dx * dx + dy * dy > tolerance * tolerance) continue;
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < size && ny >= 0 && ny < size && target[ny * size + nx]) {
                found = true;
                break;
              }
            }
          }
          if (found) matched++;
        }
      }
      return count ? matched / count : 0;
    };
    const similarity = (coverage(userMask, referenceMask) + coverage(referenceMask, userMask)) / 2;
    return similarity >= 0.56;
  }

  // ---------- Shared UI Helpers ----------
  function segHTML(act, opts, cur) {
    return `<div class="seg">${opts.map(([v, l]) =>
      `<button data-act="${act}" data-v="${v}" class="${String(v) === String(cur) ? 'on' : ''}">${l}</button>`
    ).join('')}</div>`;
  }

  function lookalikeNoteFor(cell, inMeet) {
    const sc = S.script;
    const set = CONFUSE_MAP[sc][cell[sc]];
    if (!set || !set.size) return '';
    const twins = [...set].map(chStr => BY_CHAR[sc][chStr]).filter(Boolean);
    const group = LOOKALIKES[sc].find(g => g.chars.includes(cell[sc]));
    return `
      <div class="callout warn">
        <span class="callout-label">Watch out · lookalike${twins.length > 1 ? 's' : ''}</span>
        ${group ? `<div>${esc(group.tip)}</div>` : ''}
        <div class="twins">
          ${twins.map(t => inMeet
            ? `<button class="twin-chip" data-act="say-raw" data-v="${esc(t[sc])}" title="Tap to hear ${esc(t.r)}">🔊 ${esc(t[sc])} (${esc(t.r)})</button>`
            : `<button class="twin-chip" data-act="jump-char" data-c="${t.ri}.${t.ci}">${esc(t[sc])} (${esc(t.r)})</button>`
          ).join('')}
        </div>
      </div>`;
  }

  function wordBreakdownHTML(wordObj) {
    return `
      <div class="tile-breakdown">
        ${wordObj.tokens.map(tk => {
          if (tk.type === 'kana') {
            return `<button class="wtile" data-act="say-raw" data-v="${esc(tk.text)}" title="Tap to hear ${tk.cell.r}"><b>${esc(tk.text)}</b><span>${esc(tk.cell.r)}</span></button>`;
          }
          if (tk.type === 'sokuon') {
            return `<div class="wtile special" title="Small tsu doubles the following consonant"><b>${esc(tk.text)}</b><span>double</span></div>`;
          }
          if (tk.type === 'long') {
            return `<div class="wtile special" title="Extends the previous vowel sound"><b>ー</b><span>long</span></div>`;
          }
          return '';
        }).join('')}
      </div>`;
  }

  // ---------- Views: Study ----------
  function studyHomeHTML() {
    const learned = learnedList().length;
    const mastered = ALL.filter(c => boxOf(c) >= 4).length;
    const due = dueList().length;
    const weaks = weakList();
    const wordsReady = unlockedWords().length;
    const nextIdx = DATA.findIndex(r => r.cells.filter(Boolean).some(c => boxOf(c) < 1));
    const forecast = nextDueLabel();

    const reviewBtnLabel = due
      ? `Review ${due} due now`
      : learned
        ? `Practise weakest (${forecast || 'all caught up'})`
        : 'Finish your first lesson to unlock reviews';

    const renderGroup = (groupKey, title, subtitle) => {
      const rows = DATA.map((r, ri) => ({ r, ri })).filter(x => x.r.group === groupKey);
      const doneCount = rows.filter(x => x.r.cells.filter(Boolean).every(c => boxOf(c) >= 1)).length;
      return `
        <div class="section-head">
          <h3>${title} <span class="small-mute">(${doneCount}/${rows.length} rows)</span></h3>
          <span class="small-mute">${subtitle}</span>
        </div>
        <div class="lessons">
          ${rows.map(({ r, ri }) => {
            const cs = r.cells.filter(Boolean);
            const allDone = cs.every(c => boxOf(c) >= 1);
            const allMastered = cs.every(c => boxOf(c) >= 4);
            const isNext = ri === nextIdx;
            const statusText = isNext ? 'Start' : allMastered ? 'Mastered' : allDone ? 'Review' : 'Open';
            return `
              <button class="les${isNext ? ' next' : ''}" data-act="lesson" data-v="${ri}">
                <span class="lk${r.yoon ? ' yoon' : ''}">${cs.map(c => ch(c)).join(' ')}</span>
                <span class="ln">
                  <span class="ln-top"><b>${r.name}</b></span>
                  <span class="dots">${cs.map(c => `<i class="dot b${Math.min(boxOf(c), 5)}" title="${ch(c)} (${c.r}) — level ${boxOf(c)}/5"></i>`).join('')}</span>
                </span>
                <span class="go${allMastered ? ' done' : ''}">${statusText}</span>
              </button>`;
          }).join('')}
        </div>`;
    };

    return `
      <div class="card fade-in">
        <h2>${NAMES[S.script]} Journey</h2>
        <p class="mute">Learn a row with mnemonics &amp; tracing, read real words right away, and review just before you forget.</p>
        <div class="stats-grid">
          <div class="stat-box accent"><b>${learned}<span class="small-mute"> / ${ALL.length}</span></b><span>Learned</span></div>
          <div class="stat-box good"><b>${mastered}</b><span>Mastered</span></div>
          <div class="stat-box"><b>${due}</b><span>Due now</span></div>
        </div>
        <div class="prog"><i style="width:${(learned / ALL.length * 100).toFixed(1)}%"></i></div>
        <button class="btn pri start" data-act="review" ${learned ? '' : 'disabled'}>${reviewBtnLabel}</button>

        <div class="quick-actions">
          <button class="qcard" data-act="open-lookalikes">
            <b>Tricky Lookalikes <span class="badge">${LOOKALIKES[S.script].length} sets</span></b>
            <span>Compare &amp; drill twins like ${S.script === 'h' ? 'ぬ/め, れ/ね/わ' : 'シ/ツ, ン/ソ'}</span>
          </button>
          <button class="qcard" data-act="weak-drill" ${weaks.length ? '' : 'disabled'}>
            <b>Weak Spots <span class="badge ${weaks.length ? 'bad' : 'neutral'}">${weaks.length ? weaks.length + ' flagged' : 'None yet'}</span></b>
            <span>${weaks.length ? 'Target your most-missed characters' : 'Appears automatically if you miss kana'}</span>
          </button>
          <button class="qcard" data-act="go-words">
            <b>Real Words <span class="badge ok">${wordsReady} ready</span></b>
            <span>${wordsReady ? 'Read vocabulary using kana you know' : 'Browse &amp; practice beginner Japanese words'}</span>
          </button>
        </div>
      </div>

      <div class="card">
        <h2>Lessons</h2>
        ${renderGroup('basic', 'Basic Kana', '46 core characters')}
        ${renderGroup('voiced', 'Dakuten ゛ &amp; Handakuten ゜', '25 voiced sounds')}
        ${renderGroup('yoon', 'Combinations ゃ ゅ ょ', '33 blended glides')}
      </div>`;
  }

  function meetHTML() {
    const st = S.study;
    const row = DATA[st.ri];
    const cs = row.cells.filter(Boolean);
    const c = cs[st.i];
    const last = st.i === cs.length - 1;
    const o = otherScript();
    const baseRow = row.base ? BASE_ROW_MAP[row.base] : null;
    const baseCell = row.voiced && baseRow ? baseRow.cells[c.ci] : null;
    const ex = c.ex[S.script];
    const mn = c.mn[S.script];

    return `
      <div class="card center fade-in">
        <div class="qhead">
          <button class="link" data-act="back-home">← Lessons</button>
          <div class="prog"><i style="width:${(st.i + 1) / cs.length * 100}%"></i></div>
          <span>${st.i + 1} / ${cs.length}</span>
          <button class="link" data-act="practise" title="Jump straight to practice">Skip intro</button>
        </div>

        <div class="q${row.yoon ? ' yoon-q' : ''}">${ch(c)}</div>
        <div class="rom">${c.r}</div>
        ${c.a ? `<div class="small-mute">Also typed as <b>${c.a}</b></div>` : ''}
        ${baseCell ? `<div class="small-mute" style="margin-top:4px">${ch(baseCell)} (${baseCell.r}) + <b>${row.mark}</b></div>` : ''}
        <div class="small-mute" style="margin-top:4px">${NAMES[o]}: <b>${c[o]}</b></div>

        <div class="acts" style="margin-top:12px">
          ${canSay ? '<button class="btn sm" data-act="saym">🔊 Listen</button>' : ''}
          <button class="btn sm soft" data-act="toggle-meet-draw">${st.showDraw ? 'Hide writing pad' : '✎ Practise writing'}</button>
        </div>

        ${st.showDraw ? drawingPadHTML(ch(c), row.yoon, st.showGhost) : ''}

        <div class="info-stack">
          ${mn ? `<div class="callout"><span class="callout-label">Memory hook</span>${esc(mn)}</div>` : ''}
          ${c.pron ? `<div class="callout"><span class="callout-label">Pronunciation</span>${esc(c.pron)}</div>` : ''}
          ${ex ? `
            <div class="callout">
              <span class="callout-label">Example word</span>
              <div class="ex-row">
                <div><span class="ex-word">${esc(ex[0])}</span> <b>${esc(ex[1])}</b> — <span class="small-mute">${esc(ex[2])}</span></div>
                ${canSay ? `<button class="btn sm" data-act="say-raw" data-v="${esc(ex[0])}">🔊</button>` : ''}
              </div>
            </div>` : ''}
          ${lookalikeNoteFor(c, true)}
        </div>

        <div class="acts">
          ${st.i ? '<button class="btn" data-act="mprev">← Previous</button>' : ''}
          <button class="btn pri" data-act="${last ? 'practise' : 'mnext'}">${last ? 'Practise this row →' : 'Next →'}</button>
        </div>
      </div>`;
  }

  function lookalikesHTML() {
    const groups = LOOKALIKES[S.script];
    return `
      <div class="card fade-in">
        <div class="qhead" style="margin-bottom:10px">
          <button class="link" data-act="back-home">← Study</button>
          <span style="flex:1"></span>
          <button class="btn pri sm" data-act="drill-look" data-v="">Drill all lookalikes</button>
        </div>
        <h2>${NAMES[S.script]} Tricky Lookalikes</h2>
        <p class="mute">Tap any tile to hear it, spot the visual cue, then drill the pair until it's effortless.</p>
        <div class="look-grid">
          ${groups.map(g => `
            <div class="look-card">
              <div class="look-chars">
                ${g.chars.map(chStr => {
                  const c = BY_CHAR[S.script][chStr];
                  return `<button class="look-tile" data-act="say-raw" data-v="${esc(chStr)}"><b>${esc(chStr)}</b><span>${c ? esc(c.r) : ''}</span></button>`;
                }).join('')}
              </div>
              <div class="small-mute" style="color:var(--ink)">${esc(g.tip)}</div>
              <div class="look-foot">
                <span class="small-mute">${g.title}</span>
                <button class="btn sm soft" data-act="drill-look" data-v="${g.id}">Drill this set</button>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  // ---------- Views: Active Session (Quiz / Lesson / Review / Words) ----------
  function activeSessionHTML() {
    const q = S.quiz;
    if (q.done) return resultsHTML();

    const it = currentItem();
    const a = q.answered;
    const progPct = q.endless ? 100 : ((q.i + (a ? 1 : 0)) / q.items.length * 100);
    const counterText = q.endless ? `#${q.i + 1}` : `${q.i + 1} / ${q.items.length}`;

    let promptHTML = '';
    let inputHTML = '';
    let feedbackHTML = '';

    if (it.type === 'kana') {
      const c = it.cell;
      const m = it.mode;
      const isYoon = c.group === 'yoon';
      const right = (m === 'r2k' || m === 'listen' || m === 'cross') ? ch(c) : c.r;

      if (m === 'listen') {
        promptHTML = `
          <div class="listen-prompt">
            <button class="listen-big" data-act="sayq" aria-label="Play character sound">🔊</button>
            <div class="small-mute">Tap to listen (or press R) · pick the matching ${NAMES[S.script]}</div>
          </div>`;
      } else if (m === 'r2k') {
        promptHTML = `<div class="q rq">${esc(c.r)}${c.a ? `<small>typed ${esc(c.a)}</small>` : ''}</div>`;
      } else if (m === 'cross') {
        const src = otherScript();
        promptHTML = `
          <div class="small-mute center">Match this ${NAMES[src]} to ${NAMES[S.script]}</div>
          <div class="q${isYoon ? ' yoon-q' : ''}">${esc(c[src])}</div>`;
      } else if (m === 'draw') {
        promptHTML = `<div class="q rq">${esc(c.r)}</div>`;
      } else {
        promptHTML = `
          ${canSay ? '<div class="audio-center"><button class="icon" data-act="sayq" aria-label="Listen" title="Listen (R)">🔊</button></div>' : ''}
          <div class="q${isYoon ? ' yoon-q' : ''}">${esc(ch(c))}</div>`;
      }

      if (m === 'draw') {
        inputHTML = quizDrawingHTML();
      } else if (m === 'type') {
        inputHTML = `
          <div class="typ">
            <input id="ans" class="inp" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Type romaji (e.g. ka)" ${a ? `disabled value="${esc(a.pick)}"` : ''}>
            ${a ? '' : '<button class="btn pri" data-act="check">Check</button>'}
          </div>
          ${a ? '' : '<div class="typ-aux"><span>Press Enter to check</span><button class="link" data-act="reveal">I don’t know</button></div>'}`;
      } else {
        inputHTML = `
          <div class="opts">
            ${q.opts.map((o, idx) => {
              let cls = m === 'k2r' ? 'opt' : 'opt jp-opt';
              if (a && o === right) cls += ' ok';
              else if (a && !a.ok && o === a.pick) cls += ' bad';
              return `<button class="${cls}" data-act="opt" data-v="${esc(o)}" ${a ? 'disabled' : ''}><span class="kbd">${idx + 1}</span>${esc(o)}</button>`;
            }).join('')}
          </div>`;
      }

      if (a) {
        const mn = c.mn[S.script];
        const ex = c.ex[S.script];
        const twinGroup = LOOKALIKES[S.script].find(g => g.chars.includes(ch(c)));
        feedbackHTML = `
          <div class="fb-panel ${a.ok ? 'good anim-pop' : 'miss anim-shake'}">
            <div class="fb-title">
              <span>${a.ok ? 'Correct!' : a.gaveUp ? `It’s ${esc(ch(c))} (${esc(c.r)})` : `Not quite — ${esc(ch(c))} is ${esc(c.r)}`}</span>
              ${canSay ? '<button class="btn sm" data-act="sayq">🔊 Hear</button>' : ''}
            </div>
            ${(!a.ok && mn) ? `<div class="fb-note"><b>Memory hook:</b> ${esc(mn)}</div>` : ''}
            ${(!a.ok && twinGroup) ? `<div class="fb-note"><b>Tip:</b> ${esc(twinGroup.tip)}</div>` : ''}
            ${ex ? `<div class="fb-note small-mute">Example: <b>${esc(ex[0])}</b> (${esc(ex[1])}) — ${esc(ex[2])}</div>` : ''}
            <div class="fb-actions">
              <button class="btn pri" data-act="next">${!q.endless && q.i + 1 >= q.items.length ? 'See results' : 'Next →'}</button>
              <span class="small-mute">Enter</span>
            </div>
          </div>`;
      }
    } else if (it.type === 'word') {
      const w = it.word;
      promptHTML = `
        <div class="audio-center">
          ${canSay ? `<button class="icon" data-act="say-raw" data-v="${esc(w.word)}" aria-label="Listen to word" title="Listen (R)">🔊</button>` : ''}
        </div>
        <div class="q wq">${esc(w.word)}</div>
        <div class="small-mute center" style="margin-bottom:12px">Read this real Japanese word</div>`;

      if (it.mode === 'mc') {
        inputHTML = `
          <div class="opts">
            ${q.opts.map((o, idx) => {
              let cls = 'opt word-opt';
              if (a && o === w.romaji) cls += ' ok';
              else if (a && !a.ok && o === a.pick) cls += ' bad';
              return `<button class="${cls}" data-act="opt" data-v="${esc(o)}" ${a ? 'disabled' : ''}><span class="kbd">${idx + 1}</span>${esc(o)}</button>`;
            }).join('')}
          </div>`;
      } else {
        inputHTML = `
          <div class="typ">
            <input id="ans" class="inp" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Type reading (e.g. neko)" ${a ? `disabled value="${esc(a.pick)}"` : ''}>
            ${a ? '' : '<button class="btn pri" data-act="check">Check</button>'}
          </div>
          ${a ? '' : '<div class="typ-aux"><span>Press Enter to check</span><button class="link" data-act="reveal">Show reading</button></div>'}`;
      }

      if (a) {
        feedbackHTML = `
          <div class="fb-panel ${a.ok ? 'good anim-pop' : 'miss anim-shake'}">
            <div class="fb-title">
              <span>${a.ok ? `Correct! “${esc(w.meaning)}”` : `${esc(w.romaji)} — “${esc(w.meaning)}”`}</span>
              ${canSay ? `<button class="btn sm" data-act="say-raw" data-v="${esc(w.word)}">🔊 Hear</button>` : ''}
            </div>
            ${wordBreakdownHTML(w)}
            <div class="fb-actions">
              <button class="btn pri" data-act="next">${!q.endless && q.i + 1 >= q.items.length ? 'See results' : 'Next →'}</button>
              <span class="small-mute">Enter</span>
            </div>
          </div>`;
      }
    }

    return `
      <div class="card">
        <div class="qhead">
          <span>${counterText}</span>
          <div class="prog"><i style="width:${progPct.toFixed(1)}%"></i></div>
          <span class="phase-tag">${esc(it.isRetry ? 'Retry' : (it.phase || 'Practice'))}</span>
          <button class="link" data-act="${q.endless ? 'finish-endless' : 'quit'}">${q.endless ? 'Finish' : 'Quit'}</button>
        </div>
        ${promptHTML}
        ${inputHTML}
        ${feedbackHTML}
      </div>`;
  }

  function resultsHTML() {
    const q = S.quiz;
    const denom = q.endless ? q.totalAnswered : q.firstTryTotal;
    const score = q.endless ? q.totalCorrect : q.firstTryCorrect;
    const pct = denom ? Math.round(score / denom * 100) : 100;
    const missed = [...q.missedMap.values()];

    let msg = pct === 100
      ? 'Flawless first-try accuracy!'
      : pct >= 85
        ? 'Great recall — these are locking in nicely.'
        : pct >= 60
          ? 'Solid progress. Review the tricky ones below and they’ll stick.'
          : 'Great practice run. Every retrieval strengthens memory.';

    if (q.kind === 'lesson') {
      msg = `Lesson complete! ${q.title} characters are now scheduled in your spaced reviews.`;
    }

    const missedHTML = missed.length ? `
      <h3 style="text-align:left">Review these (${missed.length})</h3>
      <div class="miss-list">
        ${missed.map(it => {
          if (it.type === 'kana') {
            const c = it.cell;
            const mn = c.mn[S.script] || '';
            return `
              <div class="miss-row">
                <div class="miss-kana">${esc(ch(c))}</div>
                <div class="miss-info">
                  <div><b>${esc(c.r)}</b>${c.a ? `<span class="small-mute">(${esc(c.a)})</span>` : ''}</div>
                  ${mn ? `<div class="small-mute">${esc(mn)}</div>` : ''}
                </div>
                ${canSay ? `<button class="btn sm" data-act="say-raw" data-v="${esc(ch(c))}">🔊</button>` : ''}
              </div>`;
          }
          const w = it.word;
          return `
            <div class="miss-row">
              <div class="miss-kana" style="font-size:1.35rem;min-width:68px">${esc(w.word)}</div>
              <div class="miss-info">
                <div><b>${esc(w.romaji)}</b> — ${esc(w.meaning)}</div>
              </div>
              ${canSay ? `<button class="btn sm" data-act="say-raw" data-v="${esc(w.word)}">🔊</button>` : ''}
            </div>`;
        }).join('')}
      </div>` : '';

    const nextLessonIdx = (q.kind === 'lesson' && q.lessonRow !== null && q.lessonRow + 1 < DATA.length) ? q.lessonRow + 1 : null;
    const nextLessonName = nextLessonIdx !== null ? DATA[nextLessonIdx].name : '';

    return `
      <div class="card center fade-in">
        <div class="small-mute" style="margin-bottom:4px">${esc(q.title || 'Session complete')} · First-try score</div>
        <div class="score">${score}<small> / ${denom}</small></div>
        <p>${msg}</p>
        ${missedHTML}
        <div class="acts">
          ${missed.length ? '<button class="btn pri" data-act="retry-missed">Drill missed items</button>' : ''}
          ${nextLessonIdx !== null ? `<button class="btn${missed.length ? '' : ' pri'}" data-act="lesson" data-v="${nextLessonIdx}">Next lesson: ${esc(nextLessonName)} →</button>` : ''}
          ${q.kind === 'quiz' ? '<button class="btn" data-act="again-quiz">Same rows again</button>' : ''}
          ${q.kind === 'words' ? '<button class="btn" data-act="start-words">Another word round</button>' : ''}
          <button class="btn${(!missed.length && nextLessonIdx === null) ? ' pri' : ''}" data-act="quit">Done</button>
        </div>
      </div>`;
  }

  // ---------- Views: Words Tab ----------
  function wordsHTML() {
    if (S.quiz) return activeSessionHTML();

    const learnedCount = unlockedWords().length;
    const list = filteredWords();

    const browseCards = S.wordMode === 'browse' ? `
      <div class="rowbtns" style="justify-content:space-between;margin-top:12px">
        <label class="sw"><input type="checkbox" data-act="word-romaji" ${S.wordShowRomaji ? 'checked' : ''}> Reveal all romaji &amp; meanings</label>
        <span class="small-mute">${list.length} words · tap a card to flip &amp; hear</span>
      </div>
      <div class="word-list">
        ${list.map(w => {
          const open = S.wordShowRomaji || S.revealedWords.has(w.word);
          return `
            <button class="wcard" data-act="flip-word" data-v="${esc(w.word)}">
              <div class="wcard-jp">${esc(w.word)}</div>
              ${open ? `<div class="wcard-rom">${esc(w.romaji)}</div><div class="wcard-en">${esc(w.meaning)}</div>` : '<div class="small-mute">Tap to flip &amp; listen 🔊</div>'}
            </button>`;
        }).join('')}
      </div>` : `
      <button class="btn pri start" data-act="start-words" ${list.length ? '' : 'disabled'}>
        ${list.length ? `Start word practice (${Math.min(12, list.length)} words)` : 'Complete a lesson first (or switch filter above)'}
      </button>`;

    return `
      <div class="card fade-in">
        <h2>Read Real ${NAMES[S.script]} Words</h2>
        <p class="mute">Bridge the gap from isolated characters to real reading. Words unlock automatically as you learn lessons.</p>

        <h3>Word pool</h3>
        ${segHTML('word-filter', [
          ['learned', `Learned (${learnedCount})`],
          ['basic', 'Basic'],
          ['voiced', 'Dakuten'],
          ['combos', 'Combos & っ'],
          ['all', `All (${WORDS[S.script].length})`]
        ], S.wordFilter)}

        <h3>Activity</h3>
        ${segHTML('word-mode', [
          ['type', 'Type reading'],
          ['mc', 'Multiple choice'],
          ['browse', 'Browse cards']
        ], S.wordMode)}

        ${browseCards}

        <details class="guide">
          <summary>Quick reading rules (っ, ー, ゃゅょ)</summary>
          <ul>
            <li><b>Small っ / ッ (sokuon):</b> Adds a tiny beat and doubles the next consonant — e.g. <b>きって</b> → <i>kitte</i>, <b>カット</b> → <i>katto</i>.</li>
            <li><b>Dash ー (chōonpu):</b> Extends the previous vowel sound in Katakana — e.g. <b>ラーメン</b> → <i>raamen</i>, <b>コーヒー</b> → <i>koohii</i>.</li>
            <li><b>Small ゃ ゅ ょ / ャ ュ ョ (yōon):</b> Blends with an <i>-i</i> kana into one smooth syllable — e.g. <b>きょう</b> → <i>kyou</i>, <b>ジュース</b> → <i>juusu</i>.</li>
          </ul>
        </details>
      </div>`;
  }

  // ---------- Views: Table Tab ----------
  function tableDetailHTML() {
    const c = S.pick;
    if (!c) {
      return '<div class="detail hint">Tap any character to inspect its mnemonic, example word, audio, and writing pad.</div>';
    }
    const o = otherScript();
    const row = DATA[c.ri];
    const baseRow = row.base ? BASE_ROW_MAP[row.base] : null;
    const baseCell = row.voiced && baseRow ? baseRow.cells[c.ci] : null;
    const p = progOf(c);
    const ex = c.ex[S.script];
    const mn = c.mn[S.script];
    const acc = (p.ok + p.ng) ? Math.round(p.ok / (p.ok + p.ng) * 100) + '% accuracy' : 'Not practiced yet';

    return `
      <div class="detail">
        <div class="detail-left">
          <div class="big${row.yoon ? ' yoon' : ''}">${esc(ch(c))}</div>
          <div class="acts" style="margin-top:4px;gap:6px">
            ${canSay ? '<button class="btn sm" data-act="say">🔊</button>' : ''}
            <button class="btn sm soft" data-act="toggle-table-draw">${S.tableDraw ? 'Hide pad' : '✎ Write'}</button>
          </div>
        </div>
        <div class="detail-body">
          <div class="detail-top">
            <span class="rom">${esc(c.r)}</span>
            <span class="badge ${p.b >= 4 ? 'ok' : p.b >= 1 ? '' : 'neutral'}">Level ${p.b}/5 · ${acc}</span>
          </div>
          ${baseCell ? `<div class="alt">${esc(ch(baseCell))} (${baseCell.r}) + <span>${row.mark}</span></div>` : ''}
          ${c.a ? `<div class="alt">Also typed as <span>${esc(c.a)}</span></div>` : ''}
          <div class="alt">${NAMES[o]}: <span>${esc(c[o])}</span></div>
          ${mn ? `<div class="small-mute" style="color:var(--ink);margin-top:6px"><b>Hook:</b> ${esc(mn)}</div>` : ''}
          ${c.pron ? `<div class="small-mute" style="margin-top:4px"><b>Sound:</b> ${esc(c.pron)}</div>` : ''}
          ${ex ? `<div class="small-mute" style="margin-top:4px"><b>Word:</b> <button class="link" style="font-size:inherit" data-act="say-raw" data-v="${esc(ex[0])}">${esc(ex[0])} 🔊</button> (${esc(ex[1])}) — ${esc(ex[2])}</div>` : ''}
          ${lookalikeNoteFor(c, false)}
        </div>
      </div>
      ${S.tableDraw ? drawingPadHTML(ch(c), row.yoon, S.tableGhost) : ''}`;
  }

  function tableGridHTML() {
    const isYoon = S.set === 'yoon';
    const cols = isYoon ? YOON_COLS : VOWELS;
    const colors = isYoon ? YOON_COLORS : VOWEL_COLORS;

    let h = `<div class="tbl${isYoon ? ' yoon-grid' : ''}"><div class="corner"><i style="top:4px;right:7px">${isYoon ? 'y' : 'v'}</i><i style="bottom:4px;left:7px">c</i></div>`;
    h += cols.map((v, i) => `<div class="vh" style="background:${colors[i]}">${v}</div>`).join('');

    DATA.forEach((row, ri) => {
      if (row.group !== S.set) return;
      h += `<div class="rl">${row.id}</div>`;
      row.cells.forEach((c, ci) => {
        if (!c) { h += '<div class="c empty"></div>'; return; }
        const b = boxOf(c);
        const hmCls = store.prefs.heatmap && b > 0 ? ` hm-${Math.min(b, 5)}` : '';
        const weakCls = store.prefs.heatmap && isWeak(c) ? ' weak-mark' : '';
        const onCls = S.pick === c ? ' on' : '';
        const nnCls = row.id === 'N' && !hmCls ? ' nn' : '';
        h += `<button class="c${nnCls}${hmCls}${weakCls}${onCls}" data-c="${ri}.${ci}" aria-label="${c.r}">${esc(ch(c))}${S.romaji ? `<small>${esc(c.r)}</small>` : ''}</button>`;
      });
    });
    return h + '</div>';
  }

  function learnHTML() {
    const legend = store.prefs.heatmap ? `
      <div class="legend">
        <span><i style="background:var(--cell)"></i>Unseen</span>
        <span><i style="background:var(--b1)"></i>Learning</span>
        <span><i style="background:var(--b3)"></i>Practising</span>
        <span><i style="background:var(--b5)"></i>Mastered</span>
        <span><i style="background:var(--bad)"></i>Needs work</span>
      </div>` : '';

    const footnote = S.set === 'voiced'
      ? '<p class="mute center" style="margin:14px 0 0">゛ dakuten: k→g, s→z, t→d, h→b · ゜ handakuten: h→p.</p>'
      : S.set === 'yoon'
        ? '<p class="mute center" style="margin:14px 0 0">Yōon combines an -i row character with a small ゃ / ゅ / ょ (ャ / ュ / ョ) into a single syllable.</p>'
        : '';

    return `
      <div class="card fade-in">
        ${tableDetailHTML()}
        <div class="table-toolbar">
          ${segHTML('set', [['basic', 'Basic'], ['voiced', 'Dakuten ゛゜'], ['yoon', 'Combos ゃゅょ']], S.set)}
        </div>
        <div class="toggles">
          <label class="sw"><input type="checkbox" data-act="romaji" ${S.romaji ? 'checked' : ''}> Show romaji</label>
          <label class="sw"><input type="checkbox" data-act="heatmap" ${store.prefs.heatmap ? 'checked' : ''}> Mastery heatmap</label>
        </div>
        ${tableGridHTML()}
        ${legend}
        ${footnote}
      </div>`;
  }

  // ---------- Views: Quiz Tab ----------
  function quizSetupHTML() {
    const pool = quizPool();
    const grp = (groupKey, title) => {
      const ids = DATA.map((r, i) => (r.group === groupKey ? i : -1)).filter(i => i >= 0);
      const allOn = ids.every(i => S.qRows.has(i));
      return `
        <div class="ghead">
          <h3>${title}</h3>
          <button class="link" data-act="grp" data-v="${groupKey}">${allOn ? 'Clear group' : 'Select group'}</button>
        </div>
        <div class="chips">
          ${ids.map(ri => {
            const r = DATA[ri];
            const on = S.qRows.has(ri);
            return `<button class="chip${on ? ' on' : ''}" data-act="row" data-v="${ri}" aria-pressed="${on}"><b>${r.name}</b><span>${r.cells.filter(Boolean).map(c => ch(c)).join(' ')}</span></button>`;
          }).join('')}
        </div>`;
    };

    const modeOpts = [
      ['k2r', 'Pick romaji'],
      ['r2k', 'Pick kana'],
      ['type', 'Type romaji'],
      ['draw', 'Draw kana'],
      ['cross', `${NAMES[otherScript()]} → ${NAMES[S.script]}`]
    ];
    if (canSay) modeOpts.splice(3, 0, ['listen', 'Listen → kana']);

    return `
      <div class="card fade-in">
        <h2>Custom Quiz</h2>
        <p class="mute">Mix any rows, drill by ear, or match across Hiragana &amp; Katakana.</p>

        <div class="rowbtns" style="margin:0 0 8px">
          <button class="btn sm soft" data-act="preset-learned">Learned rows</button>
          <button class="btn sm" data-act="grp" data-v="basic">All basic</button>
          <button class="link" data-act="all">All 104</button>
          <button class="link" data-act="none">Clear</button>
          <span class="small-mute">${pool.length} selected</span>
        </div>

        ${grp('basic', 'Basic')}
        ${grp('voiced', 'Dakuten ゛ &amp; Handakuten ゜')}
        ${grp('yoon', 'Combinations ゃ ゅ ょ')}

        <h3>Quiz type</h3>
        ${segHTML('qmode', modeOpts, S.qMode)}

        <h3>Questions</h3>
        ${segHTML('qcount', [[10, '10'], [20, '20'], ['all', 'All'], ['endless', 'Endless']], S.qCount)}

        <div class="toggles" style="margin:14px 0 0">
          <label class="sw"><input type="checkbox" data-act="smart-dist" ${store.prefs.smartDistractors ? 'checked' : ''}> Smart distractors (prefer same row &amp; lookalikes)</label>
        </div>

        <button class="btn pri start" data-act="start-quiz" ${pool.length ? '' : 'disabled'}>
          ${pool.length ? `Start quiz (${pool.length} kana in pool)` : 'Select at least one row'}
        </button>
      </div>`;
  }

  function quizTabHTML() {
    return S.quiz ? activeSessionHTML() : quizSetupHTML();
  }

  // ---------- Settings Modal ----------
  function renderModal() {
    const root = $('#modal-root');
    if (!S.modal) {
      root.hidden = true;
      root.innerHTML = '';
      return;
    }
    root.hidden = false;
    root.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-label="Settings">
        <div class="modal-head">
          <h2>Settings &amp; Study Data</h2>
          <button class="icon-btn" data-act="close-modal" aria-label="Close">✕</button>
        </div>

        <div class="setting-row">
          <div class="setting-info"><b>Theme</b><span>Light, dark, or match device</span></div>
          ${segHTML('pref-theme', [['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], store.prefs.theme)}
        </div>

        <div class="setting-row" style="display:block">
          <div class="setting-info" style="margin-bottom:8px"><b>Japanese character font</b><span>Switch styles to train real-world reading (き, さ, ふ, り)</span></div>
          ${segHTML('pref-font', [['klee', 'Textbook'], ['mincho', 'Mincho'], ['gothic', 'Gothic'], ['maru', 'Rounded'], ['brush', 'Brush']], store.prefs.jpFont || 'klee')}
          <div class="font-preview">${S.script === 'h' ? 'あ き さ ふ り ぬ' : 'ア キ サ フ シ ツ'}</div>
        </div>

        <div class="setting-row">
          <div class="setting-info"><b>Auto-play audio</b><span>Speak characters automatically on cards &amp; answers</span></div>
          <label class="sw"><input type="checkbox" data-act="pref-autoplay" ${store.prefs.autoPlay ? 'checked' : ''}> On</label>
        </div>

        <div class="setting-row">
          <div class="setting-info"><b>Speech speed</b><span>Slower helps hear subtle sounds</span></div>
          ${segHTML('pref-rate', [[0.65, 'Slow'], [0.85, 'Normal'], [1.05, 'Brisk']], store.prefs.rate)}
        </div>

        <div class="setting-row">
          <div class="setting-info"><b>Daily review goal</b><span>Target answers per day</span></div>
          ${segHTML('pref-goal', [[15, '15'], [25, '25'], [50, '50']], store.prefs.dailyGoal)}
        </div>

        <div class="setting-row">
          <div class="setting-info"><b>Backup progress</b><span>Save or restore your SRS data as JSON</span></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn sm" data-act="export-data">Export</button>
            <label class="btn sm" style="cursor:pointer">Import<input type="file" id="import-file" accept="application/json,.json" hidden></label>
          </div>
        </div>

        <div class="setting-row">
          <div class="setting-info"><b>Reset ${NAMES[S.script]} progress</b><span>Clears SRS memory for ${NAMES[S.script]} only</span></div>
          <button class="btn sm danger" data-act="reset-script">Reset ${NAMES[S.script]}</button>
        </div>

        <div class="setting-row">
          <div class="setting-info"><b>Lock site</b><span>Sign out and require password again</span></div>
          <button class="btn sm" data-act="lock-site">Lock</button>
        </div>
      </div>`;
  }

  // ---------- Main Render ----------
  function renderTodayPill() {
    syncDailyStats();
    const goal = store.prefs.dailyGoal || 25;
    const done = store.stats.todayCount || 0;
    const hit = done >= goal;
    const streak = store.stats.streak || 0;
    $('#today-pill').innerHTML = `
      <span class="${hit ? 'done-goal' : ''}">Today <b>${done}/${goal}</b>${hit ? ' ✓' : ''}</span>
      ${streak ? `<span class="streak" title="Study streak">🔥 ${streak}d</span>` : ''}`;
  }

  function render() {
    applyTheme();
    $('#brand-kana').textContent = S.script === 'h' ? 'あ' : 'ア';
    document.querySelectorAll('[data-act="script"]').forEach(b => b.classList.toggle('on', b.dataset.v === S.script));
    document.querySelectorAll('[data-act="tab"]').forEach(b => b.classList.toggle('on', b.dataset.v === S.tab));
    renderTodayPill();

    let html = '';
    if (S.tab === 'learn') html = learnHTML();
    else if (S.tab === 'quiz') html = quizTabHTML();
    else if (S.tab === 'words') html = wordsHTML();
    else {
      html = S.quiz ? activeSessionHTML() : S.study ? meetHTML() : S.subView === 'lookalikes' ? lookalikesHTML() : studyHomeHTML();
    }
    $('#app').innerHTML = html;

    // Mount drawing canvas if open
    const drawQuiz = S.quiz && !S.quiz.done && !S.quiz.answered && currentItem() && currentItem().type === 'kana' && currentItem().mode === 'draw';
    if (drawQuiz || (S.tab === 'study' && S.study && S.study.showDraw) || (S.tab === 'learn' && S.pick && S.tableDraw)) {
      mountDrawingPad(false);
    }

    // Focus typing input automatically when awaiting answer
    const q = S.quiz;
    const it = currentItem();
    if (q && !q.done && !q.answered && it && ((it.type === 'kana' && it.mode === 'type') || (it.type === 'word' && it.mode === 'type'))) {
      const inp = $('#ans');
      if (inp) inp.focus();
    }

    renderModal();
  }

  // ---------- Export / Import ----------
  function exportProgress() {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kana-dojo-backup-${todayStr()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !parsed.prog || typeof parsed.prog !== 'object') {
          alert('That file does not look like a Kana Dojo backup.');
          return;
        }
        store.prog = parsed.prog;
        if (parsed.prefs) store.prefs = Object.assign({}, DEFAULT_PREFS, parsed.prefs);
        if (parsed.stats) store.stats = Object.assign(store.stats, parsed.stats);
        saveStore();
        S.modal = null;
        render();
      } catch (e) {
        alert('Could not read that JSON file.');
      }
    };
    reader.readAsText(file);
  }

  // ---------- Event Listeners ----------
  document.addEventListener('change', e => {
    if (e.target && e.target.id === 'import-file') {
      handleImportFile(e.target.files[0]);
      return;
    }
    const t = e.target.closest('[data-act]');
    if (!t) return;
    switch (t.dataset.act) {
      case 'romaji': S.romaji = t.checked; render(); break;
      case 'heatmap': store.prefs.heatmap = t.checked; saveStore(); render(); break;
      case 'smart-dist': store.prefs.smartDistractors = t.checked; saveStore(); break;
      case 'word-romaji': S.wordShowRomaji = t.checked; render(); break;
      case 'pref-autoplay': store.prefs.autoPlay = t.checked; saveStore(); break;
    }
  });

  document.addEventListener('click', e => {
    // Backdrop click closes modal
    if (e.target && e.target.id === 'modal-root') {
      S.modal = null;
      renderModal();
      return;
    }

    // Table character cell click
    const cellEl = e.target.closest('[data-c]:not([data-act])');
    if (cellEl) {
      const [ri, ci] = cellEl.dataset.c.split('.').map(Number);
      S.pick = DATA[ri].cells[ci];
      say(ch(S.pick));
      render();
      return;
    }

    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    const v = t.dataset.v;

    // Checkboxes handled on 'change'
    if (t.tagName === 'INPUT' && t.type === 'checkbox') return;

    switch (act) {
      case 'script':
        S.script = v;
        store.prefs.script = v;
        saveStore();
        S.quiz = null;
        S.study = null;
        S.subView = null;
        break;
      case 'tab':
        if (v !== S.tab) {
          S.quiz = null;
          S.study = null;
          S.subView = null;
        }
        S.tab = v;
        break;
      case 'theme-quick': {
        const cur = store.prefs.theme;
        const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const currentlyDark = cur === 'dark' || (cur === 'system' && sysDark);
        store.prefs.theme = currentlyDark ? 'light' : 'dark';
        saveStore();
        applyTheme();
        redrawCanvas();
        return;
      }
      case 'open-settings':
        S.modal = 'settings';
        renderModal();
        return;
      case 'close-modal':
        S.modal = null;
        renderModal();
        return;
      case 'pref-theme':
        store.prefs.theme = v;
        saveStore();
        applyTheme();
        redrawCanvas();
        renderModal();
        return;
      case 'pref-font':
        store.prefs.jpFont = v;
        saveStore();
        applyTheme();
        renderModal();
        return;
      case 'pref-rate':
        store.prefs.rate = parseFloat(v);
        saveStore();
        say(S.script === 'h' ? 'あいうえお' : 'アイウエオ');
        renderModal();
        return;
      case 'pref-goal':
        store.prefs.dailyGoal = parseInt(v, 10);
        saveStore();
        renderTodayPill();
        renderModal();
        return;
      case 'export-data':
        exportProgress();
        return;
      case 'reset-script':
        if (confirm(`Reset all ${NAMES[S.script]} progress? This cannot be undone.`)) {
          Object.keys(store.prog).forEach(k => {
            if (k.startsWith(S.script + ':')) delete store.prog[k];
          });
          saveStore();
          S.modal = null;
          S.quiz = null;
          S.study = null;
          render();
        }
        return;
      case 'lock-site':
        clearAuthCookie();
        S.modal = null;
        S.quiz = null;
        S.study = null;
        renderModal();
        showGate();
        return;

      // Study & Lessons
      case 'lesson':
        S.quiz = null;
        S.tab = 'study';
        S.study = { ri: +v, i: 0, showDraw: false, showGhost: true };
        S.subView = null;
        if (store.prefs.autoPlay) {
          const first = DATA[+v].cells.filter(Boolean)[0];
          if (first) say(ch(first));
        }
        break;
      case 'mnext': {
        S.study.i++;
        const cs = DATA[S.study.ri].cells.filter(Boolean);
        if (store.prefs.autoPlay && cs[S.study.i]) say(ch(cs[S.study.i]));
        break;
      }
      case 'mprev': {
        S.study.i = Math.max(0, S.study.i - 1);
        const cs = DATA[S.study.ri].cells.filter(Boolean);
        if (store.prefs.autoPlay && cs[S.study.i]) say(ch(cs[S.study.i]));
        break;
      }
      case 'saym': {
        const cs = DATA[S.study.ri].cells.filter(Boolean);
        if (cs[S.study.i]) say(ch(cs[S.study.i]));
        return;
      }
      case 'toggle-meet-draw':
        S.study.showDraw = !S.study.showDraw;
        break;
      case 'practise':
        startLessonPractice(S.study.ri);
        return;
      case 'review':
        startReviewSession();
        return;
      case 'weak-drill':
        startWeakDrill();
        return;
      case 'open-lookalikes':
        S.subView = 'lookalikes';
        break;
      case 'drill-look':
        startLookalikeDrill(v || null);
        return;
      case 'go-words':
        S.tab = 'words';
        S.subView = null;
        S.wordFilter = unlockedWords().length ? 'learned' : 'basic';
        break;
      case 'back-home':
        S.study = null;
        S.subView = null;
        S.quiz = null;
        break;

      // Drawing Pad controls
      case 'draw-undo':
        canvasState.strokes.pop();
        redrawCanvas();
        return;
      case 'draw-clear':
        canvasState.strokes = [];
        redrawCanvas();
        return;
      case 'draw-check':
        if (!canvasState.strokes.length) {
          const status = $('#draw-status');
          if (status) status.textContent = 'Draw the kana before checking.';
          return;
        }
        submitAnswer('drawing', false);
        return;
      case 'draw-ghost': {
        if (S.tab === 'study' && S.study) S.study.showGhost = !S.study.showGhost;
        else S.tableGhost = !S.tableGhost;
        const gEl = $('.canvas-ghost');
        const showNow = (S.tab === 'study' && S.study) ? S.study.showGhost : S.tableGhost;
        if (gEl) gEl.classList.toggle('hide', !showNow);
        t.textContent = showNow ? 'Hide guide' : 'Show guide';
        return;
      }

      // Table controls
      case 'set':
        S.set = v;
        break;
      case 'say':
        if (S.pick) say(ch(S.pick));
        return;
      case 'say-raw':
        say(v);
        return;
      case 'toggle-table-draw':
        S.tableDraw = !S.tableDraw;
        break;
      case 'jump-char': {
        const [ri, ci] = t.dataset.c.split('.').map(Number);
        const targetCell = DATA[ri].cells[ci];
        if (!targetCell) return;
        S.tab = 'learn';
        S.study = null;
        S.quiz = null;
        S.set = DATA[ri].group;
        S.pick = targetCell;
        say(ch(targetCell));
        break;
      }

      // Words tab controls
      case 'word-filter':
        S.wordFilter = v;
        S.revealedWords.clear();
        break;
      case 'word-mode':
        S.wordMode = v;
        break;
      case 'flip-word':
        say(v);
        if (!S.wordShowRomaji) {
          if (S.revealedWords.has(v)) S.revealedWords.delete(v);
          else S.revealedWords.add(v);
          render();
        }
        return;
      case 'start-words':
        startWordSession();
        return;

      // Quiz setup controls
      case 'row': {
        const idx = +v;
        if (S.qRows.has(idx)) S.qRows.delete(idx);
        else S.qRows.add(idx);
        break;
      }
      case 'grp': {
        const ids = DATA.map((r, i) => (r.group === v ? i : -1)).filter(i => i >= 0);
        const allOn = ids.every(i => S.qRows.has(i));
        ids.forEach(i => (allOn ? S.qRows.delete(i) : S.qRows.add(i)));
        break;
      }
      case 'preset-learned': {
        const learnedRows = DATA.map((r, i) => (r.cells.filter(Boolean).some(c => boxOf(c) >= 1) ? i : -1)).filter(i => i >= 0);
        S.qRows = new Set(learnedRows.length ? learnedRows : [0, 1]);
        break;
      }
      case 'all':
        S.qRows = new Set(DATA.map((_, i) => i));
        break;
      case 'none':
        S.qRows = new Set();
        break;
      case 'qmode':
        S.qMode = v;
        break;
      case 'qcount':
        S.qCount = (v === 'all' || v === 'endless') ? v : +v;
        break;
      case 'start-quiz':
      case 'again-quiz':
        startCustomQuiz();
        return;

      // Active Session actions
      case 'opt':
        submitAnswer(v, false);
        return;
      case 'check': {
        const inp = $('#ans');
        if (inp && inp.value.trim()) submitAnswer(inp.value, false);
        return;
      }
      case 'reveal':
        submitAnswer('', true);
        return;
      case 'next':
        advanceQuestion();
        return;
      case 'sayq': {
        const it = currentItem();
        if (it && it.type === 'kana') say(ch(it.cell));
        else if (it && it.type === 'word') say(it.word.word);
        return;
      }
      case 'finish-endless':
        if (S.quiz) {
          if (S.quiz.totalAnswered === 0) S.quiz = null;
          else S.quiz.done = true;
          render();
        }
        return;
      case 'retry-missed': {
        const q = S.quiz;
        if (!q) return;
        const missedItems = shuffle([...q.missedMap.values()]).map(it => Object.assign({}, it, { isRetry: false }));
        startSession(missedItems, {
          kind: q.kind,
          title: 'Missed Items Drill',
          pool: q.pool,
          wordPool: q.wordPool,
          returnTab: q.returnTab,
          returnSubView: q.returnSubView
        });
        return;
      }
      case 'quit': {
        const backTab = S.quiz ? S.quiz.returnTab : S.tab;
        const backSub = S.quiz ? S.quiz.returnSubView : null;
        S.quiz = null;
        S.study = null;
        S.tab = backTab;
        S.subView = backSub;
        break;
      }
    }

    render();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    const gate = $('#gate');
    if (gate && !gate.hidden) return;
    if (S.modal) {
      if (e.key === 'Escape') { S.modal = null; renderModal(); }
      return;
    }

    // Meet card navigation
    if (S.tab === 'study' && S.study && !S.quiz) {
      const cs = DATA[S.study.ri].cells.filter(Boolean);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (S.study.i < cs.length - 1) {
          S.study.i++;
          if (store.prefs.autoPlay) say(ch(cs[S.study.i]));
          render();
        } else {
          startLessonPractice(S.study.ri);
        }
      } else if (e.key === 'ArrowLeft' && S.study.i > 0) {
        e.preventDefault();
        S.study.i--;
        if (store.prefs.autoPlay) say(ch(cs[S.study.i]));
        render();
      } else if (e.key.toLowerCase() === 'r') {
        say(ch(cs[S.study.i]));
      }
      return;
    }

    // Active quiz / review / word session
    const q = S.quiz;
    const it = currentItem();
    if (!q || q.done || !it) return;

    const isInputFocused = document.activeElement && document.activeElement.id === 'ans';

    if (e.key === 'Enter') {
      if (q.answered) {
        e.preventDefault();
        advanceQuestion();
      } else if ((it.type === 'kana' && it.mode === 'type') || (it.type === 'word' && it.mode === 'type')) {
        e.preventDefault();
        const inp = $('#ans');
        if (inp && inp.value.trim()) submitAnswer(inp.value, false);
      }
      return;
    }

    if (!isInputFocused && e.key.toLowerCase() === 'r') {
      if (it.type === 'kana') say(ch(it.cell));
      else if (it.type === 'word') say(it.word.word);
      return;
    }

    if (!q.answered && q.opts && /^[1-4]$/.test(e.key)) {
      const choice = q.opts[Number(e.key) - 1];
      if (choice !== undefined) {
        e.preventDefault();
        submitAnswer(choice, false);
      }
    }
  });

  // ---------- Gate Bootstrapping ----------
  function showGate() {
    const gate = $('#gate');
    const shell = $('#app-shell');
    const err = $('#gate-err');
    const inp = $('#gate-pass');
    if (shell) shell.hidden = true;
    if (gate) gate.hidden = false;
    if (err) err.textContent = '';
    if (inp) { inp.value = ''; inp.focus(); }
  }

  function unlockSite() {
    const gate = $('#gate');
    const shell = $('#app-shell');
    if (gate) gate.hidden = true;
    if (shell) shell.hidden = false;
    render();
  }

  const gateForm = $('#gate-form');
  if (gateForm) {
    gateForm.addEventListener('submit', async e => {
      e.preventDefault();
      const inp = $('#gate-pass');
      const err = $('#gate-err');
      const val = inp ? inp.value : '';
      const digest = await hashPassword(val);
      if (digest === AUTH_HASH) {
        setAuthCookie(AUTH_HASH);
        if (err) err.textContent = '';
        if (inp) inp.value = '';
        unlockSite();
      } else {
        if (err) err.textContent = 'Incorrect password';
        if (inp) { inp.value = ''; inp.focus(); }
      }
    });
  }

  // Initial render
  applyTheme();
  if (isAuthenticated()) {
    unlockSite();
  } else {
    showGate();
  }
})();
