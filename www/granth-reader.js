'use strict';

/**
 * Astro Ankit Jyotish — 3-Level Digital Granth E-Book Reader
 * Level 1 (Shelf): BPHS, Phaladeepika, Guruji Class (GURUJI_CLASS), Guruji Upay (GURUJI_UPAY), Guruji YouTube (GURUJI_YOUTUBE) + Debounced Global Search
 * Level 2 (Chapter / Lesson List): Chapter metadata + Lagna/Topic filter pills for each Guruji shelf
 * Level 3 (Reader View): Back, A-/A+ font toggle, Prev/Next nav, Distraction-free study layout for Guruji lessons
 */
(function attachGranthReader(global) {
  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  const KITABI_BOOK_IDS = [
    'KITABI_01_PATH', 'KITABI_02_DASHA', 'KITABI_03_ASHTAKAVARGA', 'KITABI_04_PITRI',
    'KITABI_05_BHAVARTHA', 'KITABI_06_PRACTICE', 'KITABI_07_MEENU', 'KITABI_08_OTHER'
  ];

  function normBookId(raw) {
    const s = String(raw || '').toUpperCase();
    if (s.includes('PHALA') || s.includes('फलदीपिका')) return 'PHALADEEPIKA';
    if (KITABI_BOOK_IDS.includes(s)) return s;
    if (s === 'GURUJI_CLASS' || s === 'GURUJI_UPAY' || s === 'GURUJI_YOUTUBE') return s;
    if (s.includes('GURUJI') || s.includes('अंकित') || s.includes('KITABI')) return 'KITABI_01_PATH';
    return 'BPHS';
  }

  function isGurujiBook(bookId) {
    return KITABI_BOOK_IDS.includes(bookId) || bookId === 'GURUJI_CLASS' || bookId === 'GURUJI_UPAY' || bookId === 'GURUJI_YOUTUBE' || bookId === 'GURUJI';
  }

  function getLessonCategory(lesson) {
    const explicit = String(lesson?.category || '').trim().toLowerCase();
    if (explicit.startsWith('kitabi_0')) return explicit;
    if (explicit === 'class' || explicit === 'upay' || explicit === 'youtube') return explicit;
    return 'kitabi_08_other';
  }

  function categoryToBookId(category) {
    const map = {
      kitabi_01_path: 'KITABI_01_PATH',
      kitabi_02_dasha: 'KITABI_02_DASHA',
      kitabi_03_ashtakavarga: 'KITABI_03_ASHTAKAVARGA',
      kitabi_04_pitri: 'KITABI_04_PITRI',
      kitabi_05_bhavartha: 'KITABI_05_BHAVARTHA',
      kitabi_06_practice: 'KITABI_06_PRACTICE',
      kitabi_07_meenu: 'KITABI_07_MEENU',
      kitabi_08_other: 'KITABI_08_OTHER',
      upay: 'GURUJI_UPAY',
      youtube: 'GURUJI_YOUTUBE',
      class: 'GURUJI_CLASS'
    };
    return map[category] || 'KITABI_01_PATH';
  }

  function bookIdToCategory(bookId) {
    const map = {
      KITABI_01_PATH: 'kitabi_01_path',
      KITABI_02_DASHA: 'kitabi_02_dasha',
      KITABI_03_ASHTAKAVARGA: 'kitabi_03_ashtakavarga',
      KITABI_04_PITRI: 'kitabi_04_pitri',
      KITABI_05_BHAVARTHA: 'kitabi_05_bhavartha',
      KITABI_06_PRACTICE: 'kitabi_06_practice',
      KITABI_07_MEENU: 'kitabi_07_meenu',
      KITABI_08_OTHER: 'kitabi_08_other',
      GURUJI_UPAY: 'upay',
      GURUJI_YOUTUBE: 'youtube',
      GURUJI_CLASS: 'class'
    };
    return map[bookId] || null;
  }

  const GURUJI_SHELF_META = {
    KITABI_01_PATH: {
      bookId: 'KITABI_01_PATH', category: 'kitabi_01_path', icon: '📚',
      eyebrow: '01 · FALIT JYOTISH PATH SERIES (KITABI EDITION)', badge: '01 · फलित पाठ श्रृंखला',
      title: '01. फलित ज्योतिष पाठ संख्या', shortLabel: 'फलित पाठ',
      desc: 'गुरुजी के लग्न, भाव एवं ग्रह फलित के पूर्ण किताबी हिंदी पाठ और विश्लेषित ज्योतिषीय सूत्र।'
    },
    KITABI_02_DASHA: {
      bookId: 'KITABI_02_DASHA', category: 'kitabi_02_dasha', icon: '⏳',
      eyebrow: '02 · VIMSHOTTARI DASHA PHAL (KITABI EDITION)', badge: '02 · विंशोत्तरी दशा',
      title: '02. विंशोत्तरी दशा फल', shortLabel: 'विंशोत्तरी दशा',
      desc: 'महादशा एवं अन्तर्दशा के शुभाशुभ फल, भावेश स्थिति और दशा-गोचर समन्वय का किताबी संग्रह।'
    },
    KITABI_03_ASHTAKAVARGA: {
      bookId: 'KITABI_03_ASHTAKAVARGA', category: 'kitabi_03_ashtakavarga', icon: '🔢',
      eyebrow: '03 · ASHTAKAVARGA (KITABI EDITION)', badge: '03 · अष्टकवर्ग',
      title: '03. अष्टकवर्ग एवं कक्ष्या विश्लेषण', shortLabel: 'अष्टकवर्ग',
      desc: 'भिन्नाष्टकवर्ग, सर्वाष्टकवर्ग, 8 कक्ष्या स्वामी एवं सूक्ष्म गोचर फलकथन के किताबी पाठ।'
    },
    KITABI_04_PITRI: {
      bookId: 'KITABI_04_PITRI', category: 'kitabi_04_pitri', icon: '🪔',
      eyebrow: '04 · PITRI DOSHA (KITABI EDITION)', badge: '04 · पितृ दोष',
      title: '04. पितृ दोष एवं संतान विचार', shortLabel: 'पितृ दोष',
      desc: 'पितृ दोष के वास्तविक शास्त्रीय लक्षण, पंचम भाव विश्लेषण, अपवाद और समाधान।'
    },
    KITABI_05_BHAVARTHA: {
      bookId: 'KITABI_05_BHAVARTHA', category: 'kitabi_05_bhavartha', icon: '📜',
      eyebrow: '05 · BHAVARTHA RATNAKAR SHLOK (KITABI EDITION)', badge: '05 · भावार्थ रत्नाकर (गुरुजी किताबी पाठ)',
      title: '05. भावार्थ रत्नाकर एवं श्लोक व्याख्या', shortLabel: 'भावार्थ रत्नाकर',
      desc: 'श्री रामानुजाचार्य कृत भावार्थ रत्नाकर के लग्न-विशेष अपवाद, संस्कृत श्लोक एवं किताबी व्याख्या।'
    },
    KITABI_06_PRACTICE: {
      bookId: 'KITABI_06_PRACTICE', category: 'kitabi_06_practice', icon: '🧭',
      eyebrow: '06 · ASTROLOGY PRACTICE (KITABI EDITION)', badge: '06 · कुंडली अभ्यास',
      title: '06. ज्योतिष अभ्यास एवं कुंडली विश्लेषण', shortLabel: 'कुंडली अभ्यास',
      desc: 'व्यावहारिक कुंडली विश्लेषण, केस स्टडी और फलित अभ्यास के किताबी पाठ।'
    },
    KITABI_07_MEENU: {
      bookId: 'KITABI_07_MEENU', category: 'kitabi_07_meenu', icon: '🌟',
      eyebrow: '07 · TRUTHS OF ASTRO — MEENU JI (SEPARATED SOURCE)', badge: '07 · मीनू जी (पृथक स्रोत)',
      title: '07. ट्रुथ्स ऑफ़ एस्ट्रो — मीनू जी', shortLabel: 'मीनू जी पाठ',
      desc: 'Truths of Astro (मीनू जी) के व्याख्यानों का पृथक श्रेय सहित किताबी हिंदी संकलन।'
    },
    KITABI_08_OTHER: {
      bookId: 'KITABI_08_OTHER', category: 'kitabi_08_other', icon: '🎥',
      eyebrow: '08 · OTHER JYOTISH, MUHURAT & MISC (KITABI EDITION)', badge: '08 · विविध ज्योतिष पाठ',
      title: '08. अन्य ज्योतिष, मुहूर्त एवं विविध पाठ', shortLabel: 'विविध पाठ',
      desc: 'मुहूर्त, चिकित्सा ज्योतिष, योग-दोष, वास्तु एवं विविध फलित विषयों का संपूर्ण किताबी संग्रह।'
    },
    GURUJI_CLASS: {
      bookId: 'GURUJI_CLASS', category: 'class', icon: '📚',
      eyebrow: 'GURUJI CLASS LESSONS', badge: 'क्लास पाठ संग्रह',
      title: '📚 अंकित जी क्लास पाठ संग्रह', shortLabel: 'क्लास पाठ',
      desc: 'लग्न, भाव एवं ग्रह फलित के व्यवस्थित कक्षा पाठ।'
    },
    GURUJI_UPAY: {
      bookId: 'GURUJI_UPAY', category: 'upay', icon: '🪔',
      eyebrow: 'GURUJI UPAY & REMEDIES', badge: 'उपाय एवं समाधान',
      title: '🪔 गुरुजी उपाय एवं समाधान', shortLabel: 'उपाय एवं समाधान',
      desc: 'दोष निवारण एवं शास्त्रीय उपाय।'
    },
    GURUJI_YOUTUBE: {
      bookId: 'GURUJI_YOUTUBE', category: 'youtube', icon: '🎥',
      eyebrow: 'GURUJI YOUTUBE LESSONS & SUTRAS', badge: 'YouTube पाठ व सूत्र',
      title: '🎥 गुरुजी YouTube पाठ व सूत्र', shortLabel: 'YouTube पाठ',
      desc: 'YouTube व्याख्यानों से संकलित फलित सूत्र।'
    }
  };

  function getGurujiMeta(bookId) {
    return GURUJI_SHELF_META[bookId] || GURUJI_SHELF_META.GURUJI_CLASS;
  }

  function getField(obj, camel, snake, fallback = '') {
    if (!obj) return fallback;
    if (obj[camel] !== undefined && obj[camel] !== null && obj[camel] !== '') return obj[camel];
    if (obj[snake] !== undefined && obj[snake] !== null && obj[snake] !== '') return obj[snake];
    return fallback;
  }

  function normalizeCatalog(bphsCatalog, gurujiLessonsData) {
    const chapters = Array.isArray(bphsCatalog?.chapters) ? bphsCatalog.chapters : [];
    const rules = Array.isArray(bphsCatalog?.rules) ? bphsCatalog.rules : [];

    const bphsChapters = chapters
      .filter(ch => normBookId(ch.book_id || ch.bookId || 'BPHS') === 'BPHS')
      .sort((a, b) => Number(a.adhyay || 0) - Number(b.adhyay || 0));

    const phalaChapters = chapters
      .filter(ch => normBookId(ch.book_id || ch.bookId) === 'PHALADEEPIKA')
      .sort((a, b) => Number(a.adhyay || 0) - Number(b.adhyay || 0));

    const bphsRulesByChapter = new Map();
    const phalaRulesByChapter = new Map();
    const ruleById = new Map();

    for (const r of rules) {
      if (r.id) ruleById.set(r.id, r);
      const bId = normBookId(r.bookId || r.book_id);
      const adhyay = Number(r.adhyay || r.adhyay_number || 0);
      if (bId === 'BPHS') {
        if (!bphsRulesByChapter.has(adhyay)) bphsRulesByChapter.set(adhyay, []);
        bphsRulesByChapter.get(adhyay).push(r);
      } else if (bId === 'PHALADEEPIKA') {
        if (!phalaRulesByChapter.has(adhyay)) phalaRulesByChapter.set(adhyay, []);
        phalaRulesByChapter.get(adhyay).push(r);
      }
    }

    const rawLessons = Array.isArray(gurujiLessonsData?.lessons)
      ? gurujiLessonsData.lessons
      : (Array.isArray(gurujiLessonsData) ? gurujiLessonsData : []);

    const lessons = rawLessons.map(l => ({
      ...l,
      _resolvedCategory: getLessonCategory(l)
    }));

    const lessonsByCategory = {
      kitabi_01_path: lessons.filter(l => l._resolvedCategory === 'kitabi_01_path'),
      kitabi_02_dasha: lessons.filter(l => l._resolvedCategory === 'kitabi_02_dasha'),
      kitabi_03_ashtakavarga: lessons.filter(l => l._resolvedCategory === 'kitabi_03_ashtakavarga'),
      kitabi_04_pitri: lessons.filter(l => l._resolvedCategory === 'kitabi_04_pitri'),
      kitabi_05_bhavartha: lessons.filter(l => l._resolvedCategory === 'kitabi_05_bhavartha'),
      kitabi_06_practice: lessons.filter(l => l._resolvedCategory === 'kitabi_06_practice'),
      kitabi_07_meenu: lessons.filter(l => l._resolvedCategory === 'kitabi_07_meenu'),
      kitabi_08_other: lessons.filter(l => l._resolvedCategory === 'kitabi_08_other'),
      class: lessons.filter(l => l._resolvedCategory === 'class'),
      upay: lessons.filter(l => l._resolvedCategory === 'upay'),
      youtube: lessons.filter(l => l._resolvedCategory === 'youtube')
    };

    const classical12Books = Array.isArray(bphsCatalog?.classical12Books) ? bphsCatalog.classical12Books : [];
    const muhurtaBooks = Array.isArray(bphsCatalog?.muhurtaBooks) ? bphsCatalog.muhurtaBooks : [];
    const modernVedicBooks = Array.isArray(bphsCatalog?.modernVedicBooks) ? bphsCatalog.modernVedicBooks : [];
    const dedupeBooks = (list) => {
      const seenId = new Set();
      const seenUrl = new Set();
      return (list || []).filter(bk => {
        if (!bk) return false;
        const bid = String(bk.book_id || '').trim().toLowerCase();
        const url = String(bk.archive_url || '').trim().toLowerCase();
        if (bid && seenId.has(bid)) return false;
        if (url && seenUrl.has(url)) return false;
        if (bid) seenId.add(bid);
        if (url) seenUrl.add(url);
        return true;
      });
    };
    const seenUrlsGlobal = new Set();
    const cleanClassical12 = dedupeBooks(classical12Books);
    cleanClassical12.forEach(b => { if (b.archive_url) seenUrlsGlobal.add(String(b.archive_url).trim().toLowerCase()); });
    const cleanMuhurta = dedupeBooks(muhurtaBooks).filter(b => !b.archive_url || !seenUrlsGlobal.has(String(b.archive_url).trim().toLowerCase()));
    cleanMuhurta.forEach(b => { if (b.archive_url) seenUrlsGlobal.add(String(b.archive_url).trim().toLowerCase()); });
    const cleanModern = dedupeBooks(modernVedicBooks).filter(b => !b.archive_url || !seenUrlsGlobal.has(String(b.archive_url).trim().toLowerCase()));
    const allArchiveBooks = [...cleanClassical12, ...cleanMuhurta, ...cleanModern];
    return {
      classical12Books: cleanClassical12,
      muhurtaBooks: cleanMuhurta,
      modernVedicBooks: cleanModern,
      allArchiveBooks,
      bphsChapters,
      phalaChapters,
      bphsRulesByChapter,
      phalaRulesByChapter,
      rules,
      ruleById,
      lessons,
      lessonsByCategory
    };
  }

  function getShelfLessons(bookId, data) {
    const cat = bookIdToCategory(bookId);
    if (!cat) return data.lessons;
    return data.lessonsByCategory[cat] || [];
  }

  const LAGNA_FILTER_PILLS = [
    { key: 'ALL', label: 'सभी पाठ' },
    { key: 'मेष', label: 'मेष' },
    { key: 'वृष', label: 'वृषभ' },
    { key: 'मिथुन', label: 'मिथुन' },
    { key: 'कर्क', label: 'कर्क' },
    { key: 'सिंह', label: 'सिंह' },
    { key: 'कन्या', label: 'कन्या' },
    { key: 'तुला', label: 'तुला' },
    { key: 'वृश्चिक', label: 'वृश्चिक' },
    { key: 'धनु', label: 'धनु' },
    { key: 'मकर', label: 'मकर' },
    { key: 'कुंभ', label: 'कुंभ' },
    { key: 'मीन', label: 'मीन' },
    { key: 'OTHER', label: 'सामान्य / विविध' }
  ];

  function matchesLagnaPill(lesson, pillKey) {
    if (!pillKey || pillKey === 'ALL') return true;
    const lagna = String(lesson.lagna || '').trim();
    const title = String(lesson.title_hi || '').trim();
    if (pillKey === 'OTHER') {
      const specific = ['मेष', 'वृष', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'कुम्भ', 'मीन'];
      return !specific.some(s => lagna.includes(s));
    }
    if (pillKey === 'वृष') {
      return lagna.includes('वृष') || title.includes('वृष') || title.toLowerCase().includes('taurus');
    }
    if (pillKey === 'कुंभ') {
      return lagna.includes('कुंभ') || lagna.includes('कुम्भ') || title.includes('कुंभ') || title.includes('कुम्भ');
    }
    return lagna.includes(pillKey) || title.includes(pillKey);
  }

  var CUSTOM_PDF_DB = 'TSJ90_CustomGranthPDFs';
  var CUSTOM_PDF_STORE = 'pdfs';

  function openCustomPdfDb() {
    return new Promise(function (resolve) {
      if (typeof indexedDB === 'undefined') return resolve(null);
      try {
        var req = indexedDB.open(CUSTOM_PDF_DB, 1);
        req.onupgradeneeded = function (ev) {
          var db = ev.target.result;
          if (!db.objectStoreNames.contains(CUSTOM_PDF_STORE)) {
            db.createObjectStore(CUSTOM_PDF_STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = function (ev) { resolve(ev.target.result); };
        req.onerror = function () { resolve(null); };
      } catch (_e) { resolve(null); }
    });
  }

  async function listCustomGranthPdfs() {
    var db = await openCustomPdfDb();
    if (!db) return [];
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(CUSTOM_PDF_STORE, 'readonly');
        var req = tx.objectStore(CUSTOM_PDF_STORE).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { resolve([]); };
      } catch (_e) { resolve([]); }
    });
  }

  async function saveCustomGranthPdf(rec) {
    var db = await openCustomPdfDb();
    if (!db) return false;
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(CUSTOM_PDF_STORE, 'readwrite');
        tx.objectStore(CUSTOM_PDF_STORE).put(rec);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      } catch (_e) { resolve(false); }
    });
  }

  async function deleteCustomGranthPdf(id) {
    var db = await openCustomPdfDb();
    if (!db) return false;
    return new Promise(function (resolve) {
      try {
        var tx = db.transaction(CUSTOM_PDF_STORE, 'readwrite');
        tx.objectStore(CUSTOM_PDF_STORE).delete(id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      } catch (_e) { resolve(false); }
    });
  }

  function renderCustomPdfLibraryCard() {
    return '<div id="tsjCustomGranthPdfSection" style="margin:14px 0;padding:14px;background:#fffaf2;border:1px solid #d49a3a;border-radius:12px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
        '<strong style="color:#7A1E1E;font-size:15px;">📚 मेरी अपलोड की गई ग्रंथ PDF लाइब्रेरी (ऑफलाइन सुरक्षित)</strong>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="button small button-primary" id="tsjUploadGranthPdfBtn">📄 अपनी ग्रंथ PDF जोड़ें (Upload PDF)</button>' +
          '<button type="button" class="button small" id="tsjAiGranthSummaryBtn">✨ Gemini AI ग्रंथ सारांश</button>' +
          '<input type="file" id="tsjUploadGranthPdfInput" accept="application/pdf,.pdf" style="display:none" />' +
        '</div>' +
      '</div>' +
      '<div id="tsjCustomGranthPdfList" style="font-size:13px;color:#5a4332;">कोई कस्टम PDF अभी नहीं जोड़ी गई है — ऊपर बटन से किसी भी ग्रंथ की PDF जोड़ें।</div>' +
    '</div>';
  }

  function renderShelfHtml(data) {
    const bphsChCount = data.bphsChapters.length || 98;
    const phalaChCount = data.phalaChapters.length || 28;
    const hasKitabi534 = KITABI_BOOK_IDS.some(id => (data.lessonsByCategory[bookIdToCategory(id)] || []).length > 0);
    const shelfBookIds = hasKitabi534 ? KITABI_BOOK_IDS : ['GURUJI_CLASS', 'GURUJI_UPAY', 'GURUJI_YOUTUBE'];

    const gurujiCards = shelfBookIds.map(bid => {
      const meta = GURUJI_SHELF_META[bid];
      const list = data.lessonsByCategory[meta.category] || [];
      const count = list.length;
      const sutraSum = list.reduce((acc, item) => acc + (Array.isArray(item.sutras_hi) ? item.sutras_hi.length : 0), 0);
      return renderCustomPdfLibraryCard() + `
      <button type="button" class="surface-card granth-book-card" data-open-book="${esc(meta.bookId)}"
        style="text-align:left;padding:22px;display:flex;flex-direction:column;gap:10px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);transition:border-color .16s">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="pill-soon">${esc(meta.badge)}</span>
          <span style="font-size:22px;color:var(--kesari, #C48B28)">${meta.icon}</span>
        </div>
        <h2 style="margin:4px 0 0;font-size:17px;color:var(--kumkum, #7A1E1E)">${esc(meta.title)} — ${count} पाठ</h2>
        <div style="font-size:11px;color:var(--kesari, #C48B28);font-weight:700">${sutraSum} विश्लेषित सूत्र · किताबी हिंदी संस्करण</div>
        <p style="margin:0;font-size:11.5px;color:var(--ink-muted, #6E5B4B);line-height:1.55">${esc(meta.desc)}</p>
        <div style="margin-top:auto;padding-top:8px;font-size:11px;color:var(--kesari, #C48B28);font-weight:700">किताबी पाठ संग्रह खोलें →</div>
      </button>`;
    }).join('');

    return `
      <div class="page-heading">
        <div>
          <div class="eyebrow">DIGITAL GRANTH E-BOOK READER</div>
          <h1>डिजिटल ग्रंथालय</h1>
          <p>शास्त्रीय ग्रंथों एवं अंकित जी के फलित पाठों का अध्याय-वार व विषय-वार ई-बुक अध्ययन।</p>
        </div>
      </div>

      <div class="surface-card" style="padding:14px 16px;margin-bottom:18px">
        <div class="search-box" style="max-width:none">
          <span class="search-symbol">⌕</span>
          <input id="granthGlobalSearch" type="search" autocomplete="off"
            placeholder="सभी ग्रंथों में खोजें: जैसे राजयोग, सप्तम भाव, कन्या लग्न, शनि उपाय, श्लोक…">
        </div>
        <div id="granthSearchResults" style="margin-top:12px"></div>
      </div>

      <div class="granth-shelf-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:16px">
        <button type="button" class="surface-card granth-book-card" data-open-book="BPHS"
          style="text-align:left;padding:22px;display:flex;flex-direction:column;gap:10px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);transition:border-color .16s">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="pill-soon">शास्त्रीय मूल ग्रंथ</span>
            <span style="font-size:22px;color:var(--kesari, #C48B28)">📜</span>
          </div>
          <h2 style="margin:4px 0 0;font-size:17px;color:var(--kumkum, #7A1E1E)">बृहत् पाराशर होरा शास्त्र (BPHS) — ${bphsChCount} अध्याय</h2>
          <p style="margin:0;font-size:11.5px;color:var(--ink-muted, #6E5B4B);line-height:1.55">महर्षि पाराशर प्रणीत वैदिक ज्योतिष का आधारभूत महाग्रंथ — संस्कृत श्लोक, हिंदी व्याख्या, योग एवं परिहार सहित।</p>
          <div style="margin-top:auto;padding-top:8px;font-size:11px;color:var(--kesari, #C48B28);font-weight:700">अध्याय सूची खोलें →</div>
        </button>

        <button type="button" class="surface-card granth-book-card" data-open-book="PHALADEEPIKA"
          style="text-align:left;padding:22px;display:flex;flex-direction:column;gap:10px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);transition:border-color .16s">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="pill-soon">फलित सिद्धांत ग्रंथ</span>
            <span style="font-size:22px;color:var(--kesari, #C48B28)">📖</span>
          </div>
          <h2 style="margin:4px 0 0;font-size:17px;color:var(--kumkum, #7A1E1E)">फलदीपिका (Phaladeepika) — ${phalaChCount} अध्याय</h2>
          <p style="margin:0;font-size:11.5px;color:var(--ink-muted, #6E5B4B);line-height:1.55">मन्त्रेश्वर विरचित फलित ग्रंथ — भाव फल, महादशा-अन्तर्दशा, गोचर, अष्टकवर्ग और राजयोग सूत्र।</p>
          <div style="margin-top:auto;padding-top:8px;font-size:11px;color:var(--kesari, #C48B28);font-weight:700">अध्याय सूची खोलें →</div>
        </button>

        ${gurujiCards}
      </div>

        ${(data.classical12Books && data.classical12Books.length) ? `
        <div style="margin-top:24px;padding-top:18px;border-top:1px solid var(--border-sandal, #E2D2B5)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px">
            <div>
              <h2 style="margin:0;font-size:18px;color:var(--kumkum, #7A1E1E)">📚 प्राचीन शास्त्रीय ग्रंथ संग्रह — ${data.classical12Books.length} प्रामाणिक ग्रंथ</h2>
              <div style="font-size:11.5px;color:var(--ink-muted, #6E5B4B);margin-top:3px">Internet Archive (archive.org) पब्लिक-डोमेन संस्करणों से सत्यापित अध्याय-सूची एवं फलित सूत्र</div>
            </div>
            <span class="pill-soon">${data.classical12Books.reduce((a, b) => a + (b.sutras || []).length, 0)} फलित सूत्र · ${data.classical12Books.reduce((a, b) => a + (b.chapters || []).length, 0)} अध्याय</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">
            ${data.classical12Books.map(bk => `
              <button type="button" class="surface-card granth-book-card" data-open-classical12="${esc(bk.book_id)}"
                style="text-align:left;padding:18px;display:flex;flex-direction:column;gap:8px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);cursor:pointer">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="pill-soon">${esc(bk.author_hi || bk.author_en || 'प्राचीन आचार्य')}</span>
                  <span style="font-size:18px;color:var(--kesari, #C48B28)">📜</span>
                </div>
                <h3 style="margin:2px 0 0;font-size:16px;color:var(--kumkum, #7A1E1E)">${esc(bk.title_hi)}</h3>
                <div style="font-size:11px;color:var(--kesari, #C48B28);font-weight:700">${(bk.chapters || []).length} अध्याय · ${(bk.sutras || []).length} फलित सूत्र</div>
                <p style="margin:0;font-size:11.5px;color:var(--ink-muted, #6E5B4B);line-height:1.5">${esc(String(bk.summary_hi || '').slice(0, 125))}${String(bk.summary_hi || '').length > 125 ? '…' : ''}</p>
              </button>
            `).join('')}
          </div>
        </div>` : ''}
        ${(data.muhurtaBooks && data.muhurtaBooks.length) ? `
        <div style="margin-top:24px;padding-top:18px;border-top:1px solid var(--border-sandal, #E2D2B5)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px">
            <div>
              <h2 style="margin:0;font-size:18px;color:var(--kumkum, #7A1E1E)">🕉️ मुहूर्त शास्त्र ग्रंथ — ${data.muhurtaBooks.length} प्रामाणिक ग्रंथ (अध्ययन हेतु)</h2>
              <div style="font-size:11.5px;color:var(--ink-muted, #6E5B4B);margin-top:3px">मुहूर्त चिंतामणि, मुहूर्त मार्तण्ड एवं मुहूर्त गणपति — Internet Archive सत्यापित प्रकरण व नियम</div>
            </div>
            <span class="pill-soon">${data.muhurtaBooks.reduce((a, b) => a + (b.sutras || []).length, 0)} मुहूर्त नियम · ${data.muhurtaBooks.reduce((a, b) => a + (b.chapters || []).length, 0)} प्रकरण</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">
            ${data.muhurtaBooks.map(bk => `
              <button type="button" class="surface-card granth-book-card" data-open-classical12="${esc(bk.book_id)}"
                style="text-align:left;padding:18px;display:flex;flex-direction:column;gap:8px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);cursor:pointer">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="pill-soon">${esc(bk.author_hi || bk.author_en || 'मुहूर्त आचार्य')}</span>
                  <span style="font-size:18px;color:var(--kesari, #C48B28)">☸</span>
                </div>
                <h3 style="margin:2px 0 0;font-size:16px;color:var(--kumkum, #7A1E1E)">${esc(bk.title_hi)}</h3>
                <div style="font-size:11px;color:var(--kesari, #C48B28);font-weight:700">${(bk.chapters || []).length} प्रकरण · ${(bk.sutras || []).length} मुहूर्त नियम</div>
                <p style="margin:0;font-size:11.5px;color:var(--ink-muted, #6E5B4B);line-height:1.5">${esc(String(bk.summary_hi || '').slice(0, 125))}${String(bk.summary_hi || '').length > 125 ? '…' : ''}</p>
              </button>
            `).join('')}
          </div>
        </div>` : ''}
        ${(data.modernVedicBooks && data.modernVedicBooks.length) ? `
        <div style="margin-top:24px;padding-top:18px;border-top:1px solid var(--border-sandal, #E2D2B5)">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px">
            <div>
              <h2 style="margin:0;font-size:18px;color:var(--kumkum, #7A1E1E)">✨ आधुनिक प्रामाणिक वैदिक फलादेश ग्रंथ — ${data.modernVedicBooks.length} संदर्भ ग्रंथ</h2>
              <div style="font-size:11.5px;color:var(--ink-muted, #6E5B4B);margin-top:3px">आधुनिक करियर (IT/सरकारी/व्यापार), विदेश योग, प्रॉपर्टी-वाहन व आधुनिक फलादेश संदर्भ</div>
            </div>
            <span class="pill-soon">${data.modernVedicBooks.reduce((a, b) => a + (b.sutras || []).length, 0)} आधुनिक सूत्र · ${data.modernVedicBooks.reduce((a, b) => a + (b.chapters || []).length, 0)} अध्याय</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">
            ${data.modernVedicBooks.map(bk => `
              <button type="button" class="surface-card granth-book-card" data-open-classical12="${esc(bk.book_id)}"
                style="text-align:left;padding:18px;display:flex;flex-direction:column;gap:8px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);cursor:pointer">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <span class="pill-soon">${esc(bk.author_hi || bk.author_en || 'आधुनिक वैदिक आचार्य')}</span>
                  <span style="font-size:18px;color:var(--kesari, #C48B28)">✦</span>
                </div>
                <h3 style="margin:2px 0 0;font-size:16px;color:var(--kumkum, #7A1E1E)">${esc(bk.title_hi)}</h3>
                <div style="font-size:11px;color:var(--kesari, #C48B28);font-weight:700">${(bk.chapters || []).length} अध्याय · ${(bk.sutras || []).length} आधुनिक फलित सूत्र</div>
                <p style="margin:0;font-size:11.5px;color:var(--ink-muted, #6E5B4B);line-height:1.5">${esc(String(bk.summary_hi || '').slice(0, 125))}${String(bk.summary_hi || '').length > 125 ? '…' : ''}</p>
              </button>
            `).join('')}
          </div>
        </div>` : ''}
    `;
  }

  function toSearchText(val) {
    if (!val) return '';
    if (Array.isArray(val)) return val.map(toSearchText).join(' ');
    if (typeof val === 'object') return Object.values(val).map(toSearchText).join(' ');
    return String(val);
  }

  function renderSearchResultsHtml(query, data) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return '';

    const ruleMatches = [];
    for (const r of data.rules) {
      const hay = [
        r.titleHi || r.title_hi,
        r.sanskritRef || r.sanskrit_ref,
        r.predictionHi || r.prediction_hi,
        r.conditionLogic || r.condition_logic,
        r.source,
        r.lagna,
        r.planet
      ].filter(Boolean).join(' ').toLowerCase();
      if (hay.includes(q)) {
        ruleMatches.push(r);
        if (ruleMatches.length >= 25) break;
      }
    }

    const lessonMatches = [];
    for (const l of data.lessons) {
      const hay = [
        l.title_hi,
        l.lagna,
        l.planet,
        l.path_number,
        toSearchText(l.summary_hi),
        toSearchText(l.examples_hi),
        toSearchText(l.sutras_hi),
        l.clean_text
      ].filter(Boolean).join(' ').toLowerCase();
      if (hay.includes(q)) {
        lessonMatches.push(l);
        if (lessonMatches.length >= 20) break;
      }
    }

    const archiveMatches = [];
    for (const bk of (data.allArchiveBooks || [])) {
      const bkHay = [bk.title_hi, bk.title_en, bk.author_hi, bk.author_en, bk.summary_hi].filter(Boolean).join(' ').toLowerCase();
      if (bkHay.includes(q)) {
        archiveMatches.push({ book_id: bk.book_id, badge: bk.title_hi, title: `${bk.title_hi} (${bk.author_hi || ''})`, snippet: bk.summary_hi || '' });
      }
      for (const s of (bk.sutras || [])) {
        const sHay = [s.title_hi, s.rule_hi, s.rule_en, s.chapter, s.topic, s.conditions_hi, s.modern_application_hi].filter(Boolean).join(' ').toLowerCase();
        if (sHay.includes(q)) {
          archiveMatches.push({ book_id: bk.book_id, badge: `${bk.title_hi} · ${s.chapter || ''}`, title: s.title_hi || s.sutra_id, snippet: s.rule_hi || '' });
          if (archiveMatches.length >= 25) break;
        }
      }
      if (archiveMatches.length >= 25) break;
    }

    if (!ruleMatches.length && !lessonMatches.length && !archiveMatches.length) {
      return '<div class="empty-state" style="padding:18px">इस खोज शब्द के लिए कोई अध्याय या सूत्र नहीं मिला।</div>';
    }

    const archiveHtml = archiveMatches.map(m => `
      <button type="button" class="surface-card" data-open-classical12="${esc(m.book_id)}"
        style="text-align:left;padding:12px;display:flex;flex-direction:column;gap:4px;border:1px solid var(--border-sandal, #E2D2B5);cursor:pointer">
        <span class="pill-soon" style="align-self:flex-start">${esc(m.badge)}</span>
        <strong style="font-size:13px;color:var(--kumkum, #7A1E1E)">${esc(m.title)}</strong>
        <span style="font-size:11px;color:var(--ink-muted, #6E5B4B)">${esc(String(m.snippet).slice(0, 140))}…</span>
      </button>`);
    const itemsHtml = [
      ...archiveHtml,
      ...lessonMatches.map(l => {
        const shelfId = categoryToBookId(l._resolvedCategory);
        const meta = getGurujiMeta(shelfId);
        const preview = toSearchText(l.summary_hi || l.clean_text || '').trim().slice(0, 140);
        return `
          <button type="button" class="surface-card" data-search-lesson="${esc(l.id)}" data-search-lesson-book="${esc(shelfId)}"
            style="text-align:left;padding:12px 14px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);display:flex;flex-direction:column;gap:4px">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
              <span class="pill-soon">${meta.icon} ${esc(meta.shortLabel)}${l.path_number ? ' · #' + esc(l.path_number) : ''}</span>
              <small style="color:var(--ink-muted, #6E5B4B)">${esc(l.lagna || '')}</small>
            </div>
            <strong style="font-size:12.5px;color:var(--kumkum, #7A1E1E)">${esc(l.title_hi)}</strong>
            <span style="font-size:11px;color:var(--ink-muted, #6E5B4B)">${esc(preview)}…</span>
          </button>`;
      }),
      ...ruleMatches.map(r => {
        const bId = normBookId(r.bookId || r.book_id);
        const adhyay = Number(r.adhyay || r.adhyay_number || 0);
        const badge = bId === 'PHALADEEPIKA' ? 'फलदीपिका' : (bId === 'GURUJI' ? 'गुरुजी सूत्र' : 'पाराशर');
        return `
          <button type="button" class="surface-card" data-search-rule-book="${esc(bId)}" data-search-rule-adhyay="${adhyay}" data-search-rule-id="${esc(r.id)}"
            style="text-align:left;padding:12px 14px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);display:flex;flex-direction:column;gap:4px">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
              <span class="pill-soon">${badge}${adhyay ? ' · अध्याय ' + adhyay : ''}</span>
              <small style="color:var(--ink-muted, #6E5B4B)">${esc(r.source || '')}</small>
            </div>
            <strong style="font-size:12.5px;color:var(--kumkum, #7A1E1E)">${esc(getField(r, 'titleHi', 'title_hi'))}</strong>
            <span style="font-size:11px;color:var(--ink-muted, #6E5B4B)">${esc(String(getField(r, 'predictionHi', 'prediction_hi')).slice(0, 140))}…</span>
          </button>`;
      })
    ].join('');

    return `
      <div style="font-size:11px;color:var(--ink-muted, #6E5B4B);margin-bottom:8px">खोज परिणाम (${archiveMatches.length + lessonMatches.length + ruleMatches.length}):</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;max-height:380px;overflow:auto">${itemsHtml}</div>
    `;
  }

  
  function renderClassical12BookHtml(bookId, data) {
    const bk = (data.allArchiveBooks || data.classical12Books || []).find(b => b.book_id === bookId);
    if (!bk) return '<div class="surface-card" style="padding:20px">ग्रंथ नहीं मिला।</div>';
    const chapters = Array.isArray(bk.chapters) ? bk.chapters : [];
    const sutras = Array.isArray(bk.sutras) ? bk.sutras : [];
    return `
      <div class="surface-card" style="padding:22px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
          <button type="button" class="button small" data-granth-back="shelf">← ग्रंथालय पर वापस जाएं</button>
          <span class="pill-soon">स्रोत: Internet Archive (${esc(bk.archive_url || '')})</span>
        </div>
        <h2 style="margin:4px 0;color:var(--kumkum, #7A1E1E)">${esc(bk.title_hi)} (${esc(bk.title_en || '')})</h2>
        <div style="font-size:12px;color:var(--kesari, #C48B28);font-weight:700;margin-bottom:10px">${esc(bk.author_hi || '')} · ${chapters.length} अध्याय · ${sutras.length} सत्यापित फलित सूत्र</div>
        <p style="margin:0 0 18px;font-size:13px;line-height:1.6;color:var(--ink-muted, #6E5B4B)">${esc(bk.summary_hi || '')}</p>

        <h3 style="margin:14px 0 10px;font-size:15px;color:var(--kumkum, #7A1E1E)">✦ प्रमुख सत्यापित फलित सूत्र एवं योग (${sutras.length})</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:22px">
          ${sutras.map(s => `
            <div class="surface-card" style="padding:14px;border:1px solid var(--border-sandal, #E2D2B5);display:flex;flex-direction:column;gap:6px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
                <strong style="font-size:13.5px;color:var(--kumkum, #7A1E1E)">${esc(s.title_hi || s.sutra_id)}</strong>
                <span class="pill-soon">${esc(s.topic || 'general')}</span>
              </div>
              <div style="font-size:11px;color:var(--kesari, #C48B28);font-weight:600">${esc(s.chapter || '')}</div>
              <div style="font-size:13px;line-height:1.55">${esc(s.rule_hi || '')}</div>
              ${s.conditions_hi ? `<div style="font-size:11.5px;color:var(--ink-muted, #6E5B4B)"><strong>स्थिति:</strong> ${esc(s.conditions_hi)}</div>` : ''}
              ${s.exceptions_hi ? `<div style="font-size:11.5px;color:var(--ink-muted, #6E5B4B)"><strong>अपवाद/संशोधन:</strong> ${esc(s.exceptions_hi)}</div>` : ''}
            </div>
          `).join('')}
        </div>

        <h3 style="margin:14px 0 10px;font-size:15px;color:var(--kumkum, #7A1E1E)">▤ अध्याय सूची (${chapters.length} अध्याय)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px">
          ${chapters.map(ch => `
            <div style="padding:10px 12px;border:1px solid var(--border-sandal, #E2D2B5);border-radius:8px;font-size:12px">
              <strong style="color:var(--kumkum, #7A1E1E)">अध्याय ${esc(ch.chapter_num)}: ${esc(ch.title_hi || ch.title_en || '')}</strong>
              ${ch.key_topics_hi ? `<div style="font-size:11px;color:var(--ink-muted, #6E5B4B);margin-top:3px">${esc(ch.key_topics_hi)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderChapterListHtml(bookId, state, data) {
    if (isGurujiBook(bookId)) {
      const shelfLessons = getShelfLessons(bookId, data);
      const filteredLessons = shelfLessons.filter(l => matchesLagnaPill(l, state.lagnaFilter));
      const meta = getGurujiMeta(bookId);

      const pillsHtml = LAGNA_FILTER_PILLS.map(p => `
        <button type="button" class="studio-tab ${state.lagnaFilter === p.key ? 'active' : ''}" data-lagna-pill="${esc(p.key)}"
          style="padding:6px 11px;font-size:11px;border-radius:20px">${esc(p.label)}</button>
      `).join('');

      const cardsHtml = filteredLessons.length ? filteredLessons.map(l => {
        const sutraCount = (Array.isArray(l.sutras_hi) ? l.sutras_hi.length : (l.sutras_hi ? 1 : 0)) + (l.rule_ids?.length || 0);
        const hasExamples = Boolean(
          Array.isArray(l.examples_hi) ? l.examples_hi.length : String(l.examples_hi || '').trim()
        );
        return `
          <button type="button" class="surface-card" data-open-lesson="${esc(l.id)}"
            style="text-align:left;padding:14px 16px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);display:flex;flex-direction:column;gap:6px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <span class="pill-soon">${l.path_number ? 'पाठ ' + esc(l.path_number) : esc(meta.shortLabel)}</span>
              <span style="font-size:10.5px;color:var(--kesari, #C48B28)">${sutraCount ? sutraCount + ' सूत्र' : 'व्याख्यान पाठ'}</span>
            </div>
            <strong style="font-size:13px;color:var(--ink-primary, #2C1E16);line-height:1.45">${esc(l.title_hi)}</strong>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:auto;padding-top:4px">
              ${l.lagna ? `<span class="tag">${esc(l.lagna)}</span>` : ''}
              ${l.planet ? `<span class="tag">${esc(l.planet)}</span>` : ''}
              ${l.house ? `<span class="tag">भाव ${esc(l.house)}</span>` : ''}
              ${hasExamples ? `<span class="tag">उदाहरण सहित</span>` : ''}
            </div>
          </button>
        `;
      }).join('') : '<div class="empty-state">इस लग्न / विषय के अंतर्गत कोई पाठ नहीं मिला।</div>';

      return `
        <div class="toolbar" style="margin-bottom:14px">
          <button type="button" class="button button-quiet" data-back-shelf>← ग्रंथालय (शेल्फ)</button>
          <span style="font-size:11.5px;color:var(--ink-muted, #6E5B4B)">दिखाए जा रहे पाठ: <strong style="color:var(--kumkum, #7A1E1E)">${filteredLessons.length}</strong> / ${shelfLessons.length}</span>
        </div>
        <div class="page-heading" style="margin-bottom:16px">
          <div>
            <div class="eyebrow">${esc(meta.eyebrow)}</div>
            <h1>${esc(meta.title)} — ${shelfLessons.length} पाठ</h1>
            <p>${esc(meta.desc)}</p>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px">${pillsHtml}</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px">${cardsHtml}</div>
      `;
    }

    const isPhala = bookId === 'PHALADEEPIKA';
    const chapters = isPhala ? data.phalaChapters : data.bphsChapters;
    const rulesMap = isPhala ? data.phalaRulesByChapter : data.bphsRulesByChapter;
    const bookTitle = isPhala ? `फलदीपिका — ${chapters.length} अध्याय` : `बृहत्पाराशरहोराशास्त्रम् — ${chapters.length} अध्याय`;
    const bookSub = isPhala ? 'मन्त्रेश्वर विरचित फलित ग्रंथ के 28 अध्यायों की सूची' : 'महर्षि पाराशर विरचित 98 अध्यायों की सूची';

    const rowsHtml = chapters.map(ch => {
      const num = Number(ch.adhyay || 0);
      const count = (rulesMap.get(num) || []).length;
      const countBadge = count > 0
        ? `<span class="pill-soon" style="color:#1B5E20;border-color:var(--border-sandal, #C48B28);background:var(--shubh-bg, #EAF7EE)">${count} सूत्र</span>`
        : `<span class="pill-soon" style="color:var(--ink-muted, #6E5B4B);border-color:var(--border-sandal, #E2D2B5);background:transparent">परिचयात्मक अध्याय</span>`;

      return `
        <button type="button" class="surface-card" data-open-chapter="${num}"
          style="text-align:left;padding:14px 16px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9);display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span style="font-size:11px;font-weight:800;color:var(--kesari, #C48B28)">अध्याय ${num}</span>
            ${countBadge}
          </div>
          <strong style="font-size:13.5px;color:var(--ink-primary, #2C1E16)">${esc(ch.name_hi || `अध्याय ${num}`)}</strong>
          ${ch.name_sa ? `<div style="font-size:11.5px;color:var(--ink-muted, #6E5B4B)">${esc(ch.name_sa)}</div>` : ''}
          <div style="font-size:10.5px;color:var(--ink-muted, #6E5B4B);margin-top:auto;padding-top:4px">
            कुल श्लोक: <strong>${esc(ch.total_shlokas ?? '—')}</strong>
          </div>
        </button>
      `;
    }).join('');

    return `
      <div class="toolbar" style="margin-bottom:14px">
        <button type="button" class="button button-quiet" data-back-shelf>← ग्रंथालय (शेल्फ)</button>
      </div>
      <div class="page-heading" style="margin-bottom:16px">
        <div>
          <div class="eyebrow">${isPhala ? 'PHALADEEPIKA' : 'BRIHAT PARASHARA HORA SHASTRA'}</div>
          <h1>${esc(bookTitle)}</h1>
          <p>${esc(bookSub)}</p>
        </div>
      </div>
      ${chapters.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px">${rowsHtml}</div>` : '<div class="empty-state">इस ग्रंथ के अध्याय उपलब्ध नहीं हैं।</div>'}
    `;
  }

  function renderClassicalReaderHtml(bookId, adhyayNum, state, data) {
    const isPhala = bookId === 'PHALADEEPIKA';
    const chapters = isPhala ? data.phalaChapters : data.bphsChapters;
    const rulesMap = isPhala ? data.phalaRulesByChapter : data.bphsRulesByChapter;

    const idx = chapters.findIndex(c => Number(c.adhyay) === Number(adhyayNum));
    const chapter = idx >= 0 ? chapters[idx] : { adhyay: adhyayNum, name_hi: `अध्याय ${adhyayNum}`, name_sa: '', total_shlokas: '—' };
    const prevCh = idx > 0 ? chapters[idx - 1] : null;
    const nextCh = idx >= 0 && idx < chapters.length - 1 ? chapters[idx + 1] : null;
    const rules = rulesMap.get(Number(adhyayNum)) || [];
    const fs = state.fontSize;

    const rulesHtml = rules.length ? rules.map((r, i) => {
      const sanskrit = getField(r, 'sanskritRef', 'sanskrit_ref');
      const meaning = getField(r, 'classicalMeaningHi', 'classical_meaning_hi');
      const cond = getField(r, 'conditionLogic', 'condition_logic');
      const pred = getField(r, 'predictionHi', 'prediction_hi');
      const cancel = getField(r, 'cancellations', 'cancellations');
      const remedy = getField(r, 'remedyHi', 'remedy_hi');
      const title = getField(r, 'titleHi', 'title_hi', `सूत्र ${i + 1}`);
      const source = getField(r, 'source', 'source');

      return `
        <article class="surface-card" style="padding:18px 20px;margin-bottom:14px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9)">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap">
            <span class="pill-soon">सूत्र ${i + 1}</span>
            ${source ? `<small style="color:var(--ink-muted, #6E5B4B)">${esc(source)}</small>` : ''}
          </div>
          <h3 style="margin:0 0 10px;font-size:${fs + 2}px;color:var(--kumkum, #7A1E1E)">${esc(title)}</h3>
          ${sanskrit ? `
            <div style="padding:12px 14px;margin-bottom:12px;border-left:3px solid var(--kesari, #C48B28);background:var(--bg-card, #FFFDF9);border-radius:0 8px 8px 0;font-size:${fs + 1}px;line-height:1.7;color:var(--ink-primary, #2C1E16)">
              ${esc(sanskrit)}
            </div>` : ''}
          <div style="display:flex;flex-direction:column;gap:8px;font-size:${fs}px;line-height:1.7">
            ${meaning ? `<div><strong style="color:var(--kesari, #C48B28)">शास्त्रीय अर्थ:</strong> ${esc(meaning)}</div>` : ''}
            ${cond ? `<div><strong style="color:var(--kumkum, #7A1E1E)">योग / शर्त:</strong> <span style="color:var(--ink-muted, #6E5B4B)">${esc(cond)}</span></div>` : ''}
            ${pred ? `<div><strong style="color:var(--ink-primary, #2C1E16)">फलित कथन:</strong> ${esc(pred)}</div>` : ''}
            ${cancel ? `<div style="padding:8px 10px;border-radius:8px;background:var(--varjit-bg, #FCEAEA);border:1px solid var(--border-sandal, #E2D2B5)"><strong style="color:var(--kumkum, #7A1E1E)">भंग / परिहार:</strong> ${esc(cancel)}</div>` : ''}
            ${remedy ? `<div style="padding:8px 10px;border-radius:8px;background:var(--shubh-bg, #EAF7EE);border:1px solid var(--border-sandal, #E2D2B5)"><strong style="color:#1B5E20">उपाय:</strong> ${esc(remedy)}</div>` : ''}
          </div>
        </article>
      `;
    }).join('') : `
      <div class="surface-card" style="padding:24px;text-align:center">
        <div class="pill-soon" style="margin-bottom:10px">परिचयात्मक अध्याय</div>
        <p style="margin:0;color:var(--ink-muted, #6E5B4B);font-size:${fs}px;line-height:1.65">
          इस अध्याय में संज्ञा, परिभाषा अथवा भूमिका का वर्णन है; इसमें प्रत्यक्ष फलित सूत्र नहीं हैं।
        </p>
      </div>
    `;

    return `
      <div class="toolbar" style="margin-bottom:14px;gap:8px">
        <button type="button" class="button button-quiet" data-back-list>← अध्याय सूची</button>
        <div style="display:flex;align-items:center;gap:6px;margin-left:auto;flex-wrap:wrap">
          <button type="button" class="button button-quiet small" data-font-dec title="फ़ॉन्ट छोटा करें">A-</button>
          <span style="font-size:11px;color:var(--ink-muted, #6E5B4B);min-width:36px;text-align:center">${fs}px</span>
          <button type="button" class="button button-quiet small" data-font-inc title="फ़ॉन्ट बड़ा करें">A+</button>
          <button type="button" class="button small" data-nav-chapter="${prevCh ? prevCh.adhyay : ''}" ${prevCh ? '' : 'disabled'}>← पिछला</button>
          <button type="button" class="button small" data-nav-chapter="${nextCh ? nextCh.adhyay : ''}" ${nextCh ? '' : 'disabled'}>अगला →</button>
        </div>
      </div>

      <div class="surface-card" style="padding:18px 20px;margin-bottom:16px">
        <div class="eyebrow">${isPhala ? 'फलदीपिका' : 'बृहत्पाराशरहोराशास्त्रम्'} · अध्याय ${esc(chapter.adhyay)}</div>
        <h1 style="margin:6px 0 4px;font-size:22px;color:var(--kumkum, #7A1E1E)">${esc(chapter.name_hi)}</h1>
        ${chapter.name_sa ? `<div style="font-size:13px;color:var(--ink-muted, #6E5B4B);margin-bottom:6px">${esc(chapter.name_sa)}</div>` : ''}
        <div style="font-size:11px;color:var(--ink-muted, #6E5B4B)">कुल श्लोक: ${esc(chapter.total_shlokas ?? '—')} · ${rules.length > 0 ? rules.length + ' सूत्र' : 'परिचयात्मक अध्याय'}</div>
      </div>

      ${rulesHtml}
    `;
  }

  function splitParagraphs(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) {
      return raw.map(item => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') {
          return String(item.text || item.summary || item.description || item.title || '').trim();
        }
        return '';
      }).filter(Boolean);
    }
    return String(raw)
      .split(/\n{2,}/)
      .map(p => p.trim())
      .filter(Boolean);
  }

  function normalizeExamples(examplesRaw) {
    if (!examplesRaw) return [];
    if (Array.isArray(examplesRaw)) {
      return examplesRaw.map(item => {
        if (typeof item === 'string') return { title: '', body: item.trim() };
        if (item && typeof item === 'object') {
          return {
            title: String(item.title || item.case || item.heading || '').trim(),
            body: String(item.text || item.description || item.details || item.example || '').trim()
          };
        }
        return null;
      }).filter(x => x && (x.title || x.body));
    }
    return splitParagraphs(examplesRaw).map(p => ({ title: '', body: p }));
  }

  function normalizeSutrasHi(sutrasRaw) {
    if (!sutrasRaw) return [];
    if (Array.isArray(sutrasRaw)) {
      return sutrasRaw.map((item, idx) => {
        if (typeof item === 'string') return { title: `सूत्र ${idx + 1}`, body: item.trim(), note: '' };
        if (item && typeof item === 'object') {
          return {
            title: String(item.title || item.title_hi || item.heading || `सूत्र ${idx + 1}`).trim(),
            body: String(item.sutra || item.text || item.prediction_hi || item.description || '').trim(),
            note: String(item.condition || item.note || item.remedy_hi || '').trim()
          };
        }
        return null;
      }).filter(x => x && (x.body || x.note));
    }
    return splitParagraphs(sutrasRaw).map((p, idx) => ({ title: `सूत्र ${idx + 1}`, body: p, note: '' }));
  }

  function renderGurujiReaderHtml(lessonId, state, data) {
    const shelfLessons = getShelfLessons(state.bookId, data);
    const filteredList = shelfLessons.filter(l => matchesLagnaPill(l, state.lagnaFilter));
    const listToNav = filteredList.some(l => l.id === lessonId)
      ? filteredList
      : (shelfLessons.some(l => l.id === lessonId) ? shelfLessons : data.lessons);

    const idx = listToNav.findIndex(l => l.id === lessonId);
    const lesson = idx >= 0 ? listToNav[idx] : (listToNav[0] || data.lessons[0]);
    if (!lesson) return '<div class="empty-state">पाठ उपलब्ध नहीं है।</div>';

    const meta = getGurujiMeta(isGurujiBook(state.bookId) && state.bookId !== 'GURUJI'
      ? state.bookId
      : categoryToBookId(lesson._resolvedCategory));

    const prevLesson = idx > 0 ? listToNav[idx - 1] : null;
    const nextLesson = idx >= 0 && idx < listToNav.length - 1 ? listToNav[idx + 1] : null;
    const fs = state.fontSize;

    // 1. Core Teaching / Summary (summary_hi || clean_text)
    const hasSummaryHi = Boolean(
      Array.isArray(lesson.summary_hi) ? lesson.summary_hi.length : String(lesson.summary_hi || '').trim()
    );
    const coreParagraphs = splitParagraphs(hasSummaryHi ? lesson.summary_hi : lesson.clean_text);
    const cleanParagraphs = hasSummaryHi ? splitParagraphs(lesson.clean_text) : [];

    function formatInlineMd(txt) {
      return esc(txt)
        .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:var(--kumkum, #7A1E1E)">$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    }

    const hasKitabiSections = Array.isArray(lesson.kitabi_sections) && lesson.kitabi_sections.length > 0;
    const kitabiBodyHtml = hasKitabiSections
      ? lesson.kitabi_sections.map(sec => `
          <div style="margin-bottom:16px">
            ${sec.heading ? `<h3 style="margin:0 0 8px;font-size:${fs + 1.5}px;color:var(--kumkum, #7A1E1E);border-bottom:1px dashed var(--border-sandal, #E2D2B5);padding-bottom:4px">${esc(sec.heading)}</h3>` : ''}
            ${(sec.blocks || []).map(b => {
              if (b.type === 'quote') {
                return `<blockquote style="margin:10px 0;padding:10px 14px;border-left:4px solid var(--kesari, #C48B28);background:#FAF3E4;font-style:italic;color:#5A2D0C;border-radius:6px">${formatInlineMd(b.text)}</blockquote>`;
              }
              if (b.type === 'bullet') {
                return `<div style="margin:0 0 8px 12px;padding-left:10px;border-left:2px solid var(--border-sandal, #E2D2B5)">${formatInlineMd(b.text)}</div>`;
              }
              return `<p style="margin:0 0 12px">${formatInlineMd(b.text)}</p>`;
            }).join('')}
          </div>
        `).join('')
      : (coreParagraphs.length
          ? coreParagraphs.map(p => `<p style="margin:0 0 13px">${esc(p)}</p>`).join('')
          : '<p style="margin:0;color:var(--ink-muted, #6E5B4B)">व्याख्यान पाठ उपलब्ध नहीं है।</p>');

    const teacherBadge = lesson.attributed_teacher ? `<span class="tag">${esc(lesson.attributed_teacher)}</span>` : '';
    const ytLinkHtml = lesson.youtube_url ? `<a href="${esc(lesson.youtube_url)}" target="_blank" rel="noopener" style="font-size:11px;color:var(--kesari, #C48B28);font-weight:700;text-decoration:none">▶ YouTube मूल स्रोत</a>` : '';

    const coreTeachingHtml = `
      ${hasKitabiSections && lesson.summary_hi ? `
        <section class="surface-card" style="padding:14px 20px;margin-bottom:14px;border:1px solid var(--border-sandal, #E2D2B5);border-left:4px solid var(--kesari, #C48B28);background:#FAF3E4">
          <div style="font-weight:700;font-size:${fs}px;color:var(--kumkum, #7A1E1E);margin-bottom:4px">🎯 मुख्य विषय (पाठ परिचय)</div>
          <div style="font-size:${fs - 0.5}px;line-height:1.7;color:var(--ink-primary, #2C1E16)">${formatInlineMd(lesson.summary_hi)}</div>
          <div style="margin-top:8px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">${teacherBadge}${ytLinkHtml}</div>
        </section>
      ` : ''}
      <section class="surface-card" style="padding:22px 24px;margin-bottom:16px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9)">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px;flex-wrap:wrap">
          <h2 style="margin:0;font-size:${fs + 2}px;color:var(--kumkum, #7A1E1E)">📖 किताबी मूल व्याख्यान (Kitabi Edition)</h2>
          <span class="pill-soon">${hasKitabiSections ? 'शुद्ध किताबी रूपान्तरण' : 'पूर्ण व्याख्यान'}</span>
        </div>
        <div style="line-height:1.85;font-size:${fs}px;color:var(--ink-primary, #2C1E16)">
          ${kitabiBodyHtml}
        </div>
      </section>
    `;

    // 2. Examples & Case Studies (examples_hi in a clean callout box when present)
    const examples = normalizeExamples(lesson.examples_hi);
    const examplesHtml = examples.length ? `
      <section class="surface-card" style="padding:18px 22px;margin-bottom:16px;border:1px solid var(--border-sandal, #E2D2B5);border-left:4px solid var(--kesari, #C48B28);background:#FAF3E4">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">
          <h2 style="margin:0;font-size:${fs + 1.5}px;color:var(--kumkum, #7A1E1E)">💡 उदाहरण व केस स्टडी (Examples)</h2>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:${fs}px;line-height:1.75;color:var(--ink-primary, #2C1E16)">
          ${examples.map((ex, i) => `
            <div style="padding:10px 12px;border-radius:8px;background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E2D2B5)">
              ${ex.title
                ? `<div style="font-weight:700;color:var(--kumkum, #7A1E1E);margin-bottom:4px">${esc(ex.title)}</div>`
                : (examples.length > 1 ? `<div style="font-weight:700;color:var(--kesari, #C48B28);margin-bottom:4px">उदाहरण ${i + 1}</div>` : '')}
              ${ex.body ? `<div>${esc(ex.body)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </section>
    ` : '';

    // 3. Extracted Sutras (sutras_hi / rule_ids clickable & readable)
    const sutrasHi = normalizeSutrasHi(lesson.sutras_hi);
    const matchedRules = (lesson.rule_ids || [])
      .map(rid => data.ruleById.get(rid))
      .filter(Boolean);
    const totalSutras = sutrasHi.length + matchedRules.length;

    const sutrasHiHtml = sutrasHi.map((s, i) => `
      <article class="surface-card" style="padding:14px 16px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap">
          <span class="pill-soon">${esc(s.title || `सूत्र ${i + 1}`)}</span>
        </div>
        <div style="font-size:${fs}px;line-height:1.75;color:var(--ink-primary, #2C1E16)">${esc(s.body)}</div>
        ${s.note ? `<div style="margin-top:6px;font-size:${fs - 1}px;color:var(--ink-muted, #6E5B4B)">${esc(s.note)}</div>` : ''}
      </article>
    `).join('');

    const ruleCardsHtml = matchedRules.map((r, i) => {
      const title = getField(r, 'titleHi', 'title_hi', `सूत्र ${sutrasHi.length + i + 1}`);
      const cond = getField(r, 'conditionLogic', 'condition_logic');
      const pred = getField(r, 'predictionHi', 'prediction_hi');
      const remedy = getField(r, 'remedyHi', 'remedy_hi');
      const isExpanded = state.expandedSutras.includes(r.id);
      const rBook = normBookId(r.bookId || r.book_id);
      const rAdh = Number(r.adhyay || r.adhyay_number || 0);
      const canJumpClassical = (rBook === 'BPHS' || rBook === 'PHALADEEPIKA') && rAdh > 0;

      return `
        <article class="surface-card" style="padding:14px 16px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9)">
          <button type="button" data-toggle-sutra="${esc(r.id)}"
            style="width:100%;text-align:left;background:transparent;border:none;padding:0;cursor:pointer;display:flex;flex-direction:column;gap:6px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;flex-wrap:wrap">
              <span class="pill-soon">सूत्र ${sutrasHi.length + i + 1} · ${esc(r.id || '')}</span>
              <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
                ${r.lagna ? `<span class="tag">${esc(r.lagna)}</span>` : ''}
                ${r.planet ? `<span class="tag">${esc(r.planet)}</span>` : ''}
                ${r.house ? `<span class="tag">भाव ${esc(r.house)}</span>` : ''}
                <span style="font-size:11px;color:var(--kesari, #C48B28);font-weight:700">${isExpanded ? '▾ बंद करें' : '▸ विस्तार पढ़ें'}</span>
              </div>
            </div>
            <h3 style="margin:2px 0 0;font-size:${fs + 1}px;color:var(--kumkum, #7A1E1E);line-height:1.45">${esc(title)}</h3>
          </button>
          ${isExpanded ? `
            <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border-sandal, #E2D2B5);display:flex;flex-direction:column;gap:7px;font-size:${fs}px;line-height:1.7">
              ${cond ? `<div><strong style="color:var(--kumkum, #7A1E1E)">स्थिति:</strong> <span style="color:var(--ink-muted, #6E5B4B)">${esc(cond)}</span></div>` : ''}
              ${pred ? `<div><strong style="color:var(--ink-primary, #2C1E16)">फलित:</strong> ${esc(pred)}</div>` : ''}
              ${remedy ? `<div style="padding:7px 10px;border-radius:8px;background:var(--shubh-bg, #EAF7EE);border:1px solid var(--border-sandal, #E2D2B5)"><strong style="color:#1B5E20">उपाय:</strong> ${esc(remedy)}</div>` : ''}
              ${canJumpClassical ? `
                <div style="margin-top:4px">
                  <button type="button" class="button button-quiet small" data-open-rule-source-book="${esc(rBook)}" data-open-rule-source-adhyay="${rAdh}">
                    मूल ग्रंथ अध्याय ${rAdh} में देखें →
                  </button>
                </div>` : ''}
            </div>
          ` : ''}
        </article>
      `;
    }).join('');

    const sutrasSectionHtml = `
      <section style="margin-bottom:16px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap">
          <h2 style="margin:0;font-size:${fs + 2}px;color:var(--kumkum, #7A1E1E)">📌 संबंधित सूत्र (Extracted Sutras — ${totalSutras})</h2>
          ${matchedRules.length ? `<span style="font-size:11px;color:var(--ink-muted, #6E5B4B)">विस्तार पढ़ने के लिए सूत्र कार्ड पर क्लिक करें</span>` : ''}
        </div>
        ${totalSutras > 0
          ? `<div style="display:flex;flex-direction:column;gap:10px">${sutrasHiHtml}${ruleCardsHtml}</div>`
          : `<div class="surface-card" style="padding:16px;color:var(--ink-muted, #6E5B4B);font-size:${fs - 1}px">इस पाठ से पृथक सूत्र संलग्न नहीं हैं।</div>`}
      </section>
    `;

    const fullTranscriptHtml = (!hasKitabiSections && hasSummaryHi && cleanParagraphs.length) ? `
      <details class="surface-card" style="padding:16px 20px;margin-bottom:16px;border:1px solid var(--border-sandal, #E2D2B5);background:var(--bg-card, #FFFDF9)">
        <summary style="cursor:pointer;font-weight:700;font-size:${fs}px;color:var(--kumkum, #7A1E1E)">
          📜 मूल पूर्ण व्याख्यान पाठ पढ़ें (Full Transcript)
        </summary>
        <div style="margin-top:14px;line-height:1.85;font-size:${fs}px;color:var(--ink-primary, #2C1E16)">
          ${cleanParagraphs.map(p => `<p style="margin:0 0 13px">${esc(p)}</p>`).join('')}
        </div>
      </details>
    ` : '';

    return `
      <div class="toolbar" style="margin-bottom:14px;gap:8px">
        <button type="button" class="button button-quiet" data-back-list>← पाठ सूची</button>
        <div style="display:flex;align-items:center;gap:6px;margin-left:auto;flex-wrap:wrap">
          <button type="button" class="button button-quiet small" data-font-dec title="फ़ॉन्ट छोटा करें">A-</button>
          <span style="font-size:11px;color:var(--ink-muted, #6E5B4B);min-width:36px;text-align:center">${fs}px</span>
          <button type="button" class="button button-quiet small" data-font-inc title="फ़ॉन्ट बड़ा करें">A+</button>
          <button type="button" class="button small" data-nav-lesson="${prevLesson ? esc(prevLesson.id) : ''}" ${prevLesson ? '' : 'disabled'}>← पिछला</button>
          <button type="button" class="button small" data-nav-lesson="${nextLesson ? esc(nextLesson.id) : ''}" ${nextLesson ? '' : 'disabled'}>अगला →</button>
        </div>
      </div>

      <div style="max-width:860px;margin:0 auto">
        <div class="surface-card" style="padding:18px 22px;margin-bottom:16px">
          <div class="eyebrow">${esc(meta.title)} ${lesson.path_number ? '· पाठ ' + esc(lesson.path_number) : ''}</div>
          <h1 style="margin:6px 0 8px;font-size:21px;color:var(--kumkum, #7A1E1E);line-height:1.4">${esc(lesson.title_hi)}</h1>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${lesson.lagna ? `<span class="tag">${esc(lesson.lagna)}</span>` : ''}
            ${lesson.planet ? `<span class="tag">${esc(lesson.planet)}</span>` : ''}
            ${lesson.house ? `<span class="tag">भाव ${esc(lesson.house)}</span>` : ''}
            <span class="tag">${totalSutras} सूत्र</span>
          </div>
        </div>

        ${coreTeachingHtml}
        ${examplesHtml}
        ${sutrasSectionHtml}
        ${fullTranscriptHtml}
      </div>
    `;
  }

  function renderGranthReader(containerOrOpts, maybeOpts) {
    let container = null;
    let opts = {};
    if (containerOrOpts && typeof containerOrOpts === 'object' && containerOrOpts.nodeType === 1) {
      container = containerOrOpts;
      opts = maybeOpts || {};
    } else if (containerOrOpts && typeof containerOrOpts === 'object') {
      opts = containerOrOpts;
      container = opts.container || null;
    }

    const data = normalizeCatalog(opts.bphsCatalog || global.bphsCatalog, opts.gurujiLessons || global.gurujiLessons);
    const state = Object.assign({
      level: 1,
      bookId: null,
      adhyay: null,
      lessonId: null,
      searchQuery: '',
      lagnaFilter: 'ALL',
      expandedSutras: [],
      fontSize: 15
    }, opts.initialState || {});

    let searchTimer = null;

    function paint() {
      if (!container) return;
      if (state.level === 1) {
        container.innerHTML = renderShelfHtml(data);
        (async function wireCustomPdfShelf() {
          var listEl = container.querySelector('#tsjCustomGranthPdfList');
          var upBtn = container.querySelector('#tsjUploadGranthPdfBtn');
          var upInp = container.querySelector('#tsjUploadGranthPdfInput');
          var aiBtn = container.querySelector('#tsjAiGranthSummaryBtn');
          async function refreshPdfList() {
            if (!listEl) return;
            var pdfs = await listCustomGranthPdfs();
            if (!pdfs.length) {
              listEl.innerHTML = 'कोई कस्टम PDF अभी नहीं जोड़ी गई है — ऊपर बटन से किसी भी ग्रंथ की PDF जोड़ें।';
              return;
            }
            listEl.innerHTML = pdfs.map(function (item) {
              var kb = Math.max(1, Math.round((item.sizeBytes || 0) / 1024));
              return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:#fff;border:1px solid #e6d3b3;border-radius:8px;margin-top:6px;flex-wrap:wrap;">' +
                '<div><strong>📕 ' + esc(item.title) + '</strong> <small style="color:#6E5A47;">(' + kb + ' KB · ' + esc(item.addedAt || '') + ')</small></div>' +
                '<div style="display:flex;gap:6px;">' +
                  '<button type="button" class="button small" data-open-custom-pdf="' + esc(item.id) + '">📖 खोलें</button>' +
                  '<button type="button" class="button small" data-del-custom-pdf="' + esc(item.id) + '">🗑️</button>' +
                '</div>' +
              '</div>';
            }).join('');
            listEl.querySelectorAll('[data-open-custom-pdf]').forEach(function (b) {
              b.onclick = async function () {
                var id = b.getAttribute('data-open-custom-pdf');
                var found = pdfs.find(function (x) { return x.id === id; });
                if (!found || !found.dataUrl) return;
                var fileName = String(found.title || 'granth.pdf').replace(/[^\w\u0900-\u097F.-]+/g, '_');
                if (!/\.pdf$/i.test(fileName)) fileName += '.pdf';
                var cap = (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : null;
                if (cap && cap.Filesystem && typeof cap.Filesystem.writeFile === 'function') {
                  try {
                    var b64 = String(found.dataUrl).replace(/^data:[^;]+;base64,/, '').trim();
                    var dirDocs = (cap.Filesystem.Directory && cap.Filesystem.Directory.Documents) || 'DOCUMENTS';
                    var dirCache = (cap.Filesystem.Directory && cap.Filesystem.Directory.Cache) || 'CACHE';
                    var wr = null;
                    try {
                      wr = await cap.Filesystem.writeFile({ path: 'TSJ90_PDF/' + fileName, data: b64, directory: dirDocs, recursive: true });
                    } catch (_dErr) {
                      wr = await cap.Filesystem.writeFile({ path: fileName, data: b64, directory: dirCache, recursive: true });
                    }
                    if (cap.Share && typeof cap.Share.share === 'function' && wr && wr.uri) {
                      await cap.Share.share({ title: found.title || 'ग्रंथ PDF', files: [wr.uri], dialogTitle: 'ग्रंथ PDF खोलें' });
                      return;
                    }
                  } catch (_capErr) {}
                }
                try {
                  var win = window.open(found.dataUrl, '_blank');
                  if (!win) {
                    var a = document.createElement('a');
                    a.href = found.dataUrl;
                    a.download = fileName;
                    a.click();
                  }
                } catch (_e) {}
              };
            });
            listEl.querySelectorAll('[data-del-custom-pdf]').forEach(function (b) {
              b.onclick = async function () {
                await deleteCustomGranthPdf(b.getAttribute('data-del-custom-pdf'));
                refreshPdfList();
              };
            });
          }
          if (upBtn && upInp) {
            upBtn.onclick = function () { upInp.click(); };
            upInp.onchange = function () {
              var f = upInp.files && upInp.files[0];
              if (!f) return;
              var reader = new FileReader();
              reader.onload = async function () {
                await saveCustomGranthPdf({
                  id: 'gpdf_' + Date.now(),
                  title: f.name,
                  sizeBytes: f.size || 0,
                  addedAt: new Date().toISOString().slice(0, 10),
                  dataUrl: String(reader.result || '')
                });
                refreshPdfList();
              };
              reader.readAsDataURL(f);
            };
          }
          if (aiBtn) {
            aiBtn.onclick = function () {
              if (typeof window !== 'undefined' && window.TsjGeminiAi && typeof window.TsjGeminiAi.openAiAssistantModal === 'function') {
                window.TsjGeminiAi.openAiAssistantModal({
                  mode: 'granth_summary',
                  granthTitle: 'डिजिटल ग्रंथालय / कस्टम ग्रंथ',
                  granthText: '',
                  defaultPrompt: 'बृहत् पाराशर होरा शास्त्र या किसी राजयोग सूत्र का सरल हिंदी सारांश व परामर्श उदाहरण दें।'
                });
              }
            };
          }
          refreshPdfList();
        })();
        const input = container.querySelector('#granthGlobalSearch');
        const resultsBox = container.querySelector('#granthSearchResults');
        if (input) {
          input.value = state.searchQuery;
          if (state.searchQuery.trim() && resultsBox) {
            resultsBox.innerHTML = renderSearchResultsHtml(state.searchQuery, data);
          }
          input.addEventListener('input', e => {
            state.searchQuery = e.target.value;
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
              const box = container.querySelector('#granthSearchResults');
              if (box) box.innerHTML = renderSearchResultsHtml(state.searchQuery, data);
            }, 220);
          });
        }
      } else if (state.level === 2) {
        container.innerHTML = state.classical12BookId ? renderClassical12BookHtml(state.classical12BookId, data) : renderChapterListHtml(state.bookId, state, data);
      } else if (state.level === 3) {
        if (isGurujiBook(state.bookId)) {
          container.innerHTML = renderGurujiReaderHtml(state.lessonId, state, data);
        } else {
          container.innerHTML = renderClassicalReaderHtml(state.bookId, state.adhyay, state, data);
        }
      }
    }

    if (container) {
      // Single delegated click handler to avoid re-binding leaks
      if (container._granthClickHandler) {
        container.removeEventListener('click', container._granthClickHandler);
      }
      container._granthClickHandler = e => {
        const openC12Btn = e.target && e.target.closest ? e.target.closest('[data-open-classical12]') : null;
        if (openC12Btn) {
          state.classical12BookId = openC12Btn.getAttribute('data-open-classical12');
          state.level = 2;
          paint();
          return;
        }
        const backShelfBtn = e.target && e.target.closest ? e.target.closest('[data-granth-back="shelf"]') : null;
        if (backShelfBtn) {
          state.classical12BookId = null;
          state.level = 1;
          paint();
          return;
        }
        const target = e.target && typeof e.target.closest === 'function' ? e.target.closest('button') : null;
        if (!target || !container.contains(target) || target.disabled) return;

        if (target.hasAttribute('data-open-book')) {
          state.bookId = target.getAttribute('data-open-book');
          state.lagnaFilter = 'ALL';
          state.level = 2;
          paint();
        } else if (target.hasAttribute('data-back-shelf')) {
          state.level = 1;
          state.bookId = null;
          paint();
        } else if (target.hasAttribute('data-back-list')) {
          state.level = 2;
          paint();
        } else if (target.hasAttribute('data-lagna-pill')) {
          state.lagnaFilter = target.getAttribute('data-lagna-pill');
          paint();
        } else if (target.hasAttribute('data-open-chapter')) {
          state.adhyay = Number(target.getAttribute('data-open-chapter'));
          state.level = 3;
          paint();
        } else if (target.hasAttribute('data-nav-chapter')) {
          const nextAdh = Number(target.getAttribute('data-nav-chapter'));
          if (nextAdh) {
            state.adhyay = nextAdh;
            paint();
          }
        } else if (target.hasAttribute('data-open-lesson')) {
          state.lessonId = target.getAttribute('data-open-lesson');
          state.expandedSutras = [];
          state.level = 3;
          paint();
        } else if (target.hasAttribute('data-nav-lesson')) {
          const nextId = target.getAttribute('data-nav-lesson');
          if (nextId) {
            state.lessonId = nextId;
            state.expandedSutras = [];
            paint();
          }
        } else if (target.hasAttribute('data-toggle-sutra')) {
          const rid = target.getAttribute('data-toggle-sutra');
          if (rid) {
            if (state.expandedSutras.includes(rid)) {
              state.expandedSutras = state.expandedSutras.filter(x => x !== rid);
            } else {
              state.expandedSutras = [...state.expandedSutras, rid];
            }
            paint();
          }
        } else if (target.hasAttribute('data-open-rule-source-book')) {
          const bId = target.getAttribute('data-open-rule-source-book');
          const adh = Number(target.getAttribute('data-open-rule-source-adhyay') || 1);
          state.bookId = bId;
          state.adhyay = adh;
          state.level = 3;
          paint();
        } else if (target.hasAttribute('data-font-inc')) {
          state.fontSize = Math.min(22, state.fontSize + 1);
          paint();
        } else if (target.hasAttribute('data-font-dec')) {
          state.fontSize = Math.max(12, state.fontSize - 1);
          paint();
        } else if (target.hasAttribute('data-search-lesson')) {
          state.bookId = target.getAttribute('data-search-lesson-book') || 'GURUJI_CLASS';
          state.lessonId = target.getAttribute('data-search-lesson');
          state.lagnaFilter = 'ALL';
          state.expandedSutras = [];
          state.level = 3;
          paint();
        } else if (target.hasAttribute('data-search-rule-book')) {
          const bId = target.getAttribute('data-search-rule-book');
          const adh = Number(target.getAttribute('data-search-rule-adhyay') || 0);
          if (bId === 'GURUJI') {
            const rId = target.getAttribute('data-search-rule-id');
            const found = data.lessons.find(l => (l.rule_ids || []).includes(rId));
            state.bookId = found ? categoryToBookId(found._resolvedCategory) : 'GURUJI_CLASS';
            state.lessonId = found ? found.id : (data.lessons[0]?.id || null);
            state.lagnaFilter = 'ALL';
            state.expandedSutras = rId ? [rId] : [];
            state.level = 3;
          } else {
            state.bookId = bId;
            state.adhyay = adh || 1;
            state.level = 3;
          }
          paint();
        }
      };
      container.addEventListener('click', container._granthClickHandler);
      paint();
      return { state, paint };
    }

    // Fallback string return if called without a DOM container
    if (state.level === 2) return renderChapterListHtml(state.bookId, state, data);
    if (state.level === 3) {
      return isGurujiBook(state.bookId)
        ? renderGurujiReaderHtml(state.lessonId, state, data)
        : renderClassicalReaderHtml(state.bookId, state.adhyay, state, data);
    }
    return renderShelfHtml(data);
  }

  global.GranthReader = { renderGranthReader };
})(window);
