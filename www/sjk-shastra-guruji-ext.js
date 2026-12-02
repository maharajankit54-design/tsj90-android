'use strict';
/**
 * Shreeji Jyotish Kendra — Agent 6: Extended Classical Shastra Retrieval & Guruji Study Progress/Quiz
 * Implements Wave 11 (F83 Jataka Parijata, F84 Sarvartha Chintamani & Other Classical Sources)
 * and Section 13 (Guruji Chapter/Lesson Progress Tracking & Verbatim-Grounded Self-Study Quiz).
 *
 * STRICT INTEGRITY RULES:
 * - Strictly READ-ONLY over src/engine/unified-sutras.json (4,684 sutras) and
 *   src/engine/guruji-lessons.json (566 lessons). Never modifies protected files.
 * - NEVER fabricates Sanskrit shlokas, verses, or classical references.
 * - Explicitly notes coverage limits when standalone Grantha JSON files are not yet loaded.
 * - Clearly labels all generated self-study quiz questions with `aiStudyAid: true` and
 *   `sourceLessonId` so AI study aids are never misattributed as Guruji's verbatim words.
 *
 * UMD Export: window.SjkShastraGurujiExt (browser) & module.exports (Node.js)
 */
(function attachSjkShastraGurujiExt(global) {
  const PROGRESS_STORAGE_KEY = 'sjk.guruji.progress.v1';
  const PROGRESS_SCHEMA_VERSION = 1;

  // ---------------------------------------------------------------------------
  // 1. Wave 11 (F83 & F84) — Extended Classical Sources Retrieval
  // ---------------------------------------------------------------------------
  const JATAKA_PARIJATA_RE = /parijat|पारिजात/i;
  const JATAKA_PARIJATA_BOOK_RE = /jataka\s*parijat|जातक\s*पारिजात/i;

  const SARVARTHA_RE = /sarvartha|सर्वार्थ/i;
  const SARVARTHA_BOOK_RE = /sarvartha\s*chintamani|सर्वार्थ\s*चिंतामणि|सर्वार्थ\s*चिन्तामणि/i;

  const CORE_BOOK_SET = new Set(['bphs', 'phaladeepika']);
  const NON_CLASSICAL_BOOK_SET = new Set(['premium class', 'guruji rules', 'guruji lessons', '']);

  const OTHER_CLASSICAL_PATTERNS = [
    { key: 'uttara_kalamrita', label: 'Uttara Kalamrita', labelHi: 'उत्तर कालामृत', re: /uttara\s*kalamrit|उत्तर\s*कालामृत|कालामृत/i },
    { key: 'laghu_parashari', label: 'Laghu Parashari', labelHi: 'लघु पाराशरी', re: /laghu\s*parashar|लघु\s*पाराशरी|लघुपाराशरी|ududaya\s*pradeep/i },
    { key: 'brihat_jataka', label: 'Brihat Jataka (Varahamihira)', labelHi: 'बृहज्जातक (वराहमिहिर)', re: /brihat\s*jatak|बृहत्\s*जातक|बृहज्जातक|varahamihira|वराहमिहिर/i },
    { key: 'saravali', label: 'Saravali (Kalyana Varma)', labelHi: 'सारावली (कल्याण वर्मा)', re: /saravali|सारावली|kalyana\s*varma|कल्याण\s*वर्मा/i },
    { key: 'bhavartha_ratnakara', label: 'Bhavartha Ratnakara', labelHi: 'भावार्थ रत्नाकर', re: /bhavartha\s*ratnakar|भावार्थ\s*रत्नाकर|ramanujacharya/i },
    { key: 'jaimini_sutras', label: 'Jaimini Sutras', labelHi: 'जैमिनी सूत्र', re: /jaimini|जैमिनी|जैमिनि/i },
    { key: 'mansagari', label: 'Mansagari', labelHi: 'मानसागरी', re: /mansagari|मानसागरी/i },
    { key: 'hora_sara', label: 'Hora Sara', labelHi: 'होरा सार', re: /hora\s*sara|होरा\s*सार/i },
    { key: 'chamatkara_chintamani', label: 'Chamatkara Chintamani', labelHi: 'चमत्कार चिंतामणि', re: /chamatkar\s*chintamani|चमत्कार\s*चिंतामणि|चमत्कार\s*चिन्तामणि|chamatkar/i },
    { key: 'muhurta_chintamani', label: 'Muhurta Chintamani', labelHi: 'मुहूर्त चिंतामणि', re: /muhurta\s*chintamani|मुहूर्त\s*चिंतामणि|मुहूर्त\s*चिन्तामणि/i },
    { key: 'bhrigu_sutra', label: 'Bhrigu Sutra / Samhita', labelHi: 'भृगु सूत्र / संहिता', re: /bhrigu\s*sutra|भृगु\s*सूत्र|भृगु\s*संहिता|bhrigu\s*samhita/i },
    { key: 'tajika_nilakanthi', label: 'Tajika Nilakanthi', labelHi: 'ताजिक नीलकंठी', re: /tajik|ताजिक|नीलकंठी|nilakanthi/i },
    { key: 'sanketa_nidhi', label: 'Sanketa Nidhi', labelHi: 'संकेत निधि', re: /sanketa\s*nidhi|संकेत\s*निधि/i },
    { key: 'garga_hora', label: 'Garga Hora', labelHi: 'गर्ग होरा', re: /garga\s*hora|गर्ग\s*होरा/i },
    { key: 'prashna_marga', label: 'Prashna Marga', labelHi: 'प्रश्न मार्ग', re: /prashna\s*marga|प्रश्न\s*मार्ग/i },
    { key: 'jataka_alankar', label: 'Jataka Alankara', labelHi: 'जातक अलंकार', re: /jataka\s*alankar|जातक\s*अलंकार/i },
    { key: 'jataka_tattva', label: 'Jataka Tattva', labelHi: 'जातक तत्व', re: /jataka\s*tattva|जातक\s*तत्व/i },
    { key: 'lal_kitab', label: 'Lal Kitab', labelHi: 'लाल किताब', re: /lal\s*kitab|लाल\s*किताब/i }
  ];

  const TOPIC_SYNONYMS = {
    marriage: ['marriage', 'vivah', 'spouse', 'विवाह', 'शादी', 'दांपत्य', 'पति', 'पत्नी', 'सप्तम'],
    career: ['career', 'job', 'business', 'profession', 'करियर', 'नौकरी', 'व्यापार', 'आजीविका', 'दशम'],
    wealth: ['wealth', 'dhana', 'income', 'finance', 'धन', 'आय', 'संपत्ति', 'लाभ', 'द्वितीय', 'एकादश'],
    children: ['children', 'progeny', 'santan', 'संतान', 'पुत्र', 'पुत्री', 'पंचम'],
    health: ['health', 'disease', 'rog', 'स्वास्थ्य', 'रोग', 'आयु', 'षष्ठ', 'अष्टम'],
    education: ['education', 'vidya', 'study', 'शिक्षा', 'विद्या', 'बुध'],
    muhurat: ['muhurat', 'muhurta', 'मुहूर्त', 'पंचांग', 'तिथि', 'वार', 'नक्षत्र'],
    remedy: ['remedy', 'upay', 'mantra', 'उपाय', 'दान', 'मंत्र', 'रत्न', 'पूजा'],
    dasha: ['dasha', 'mahadasha', 'antardasha', 'gochar', 'दशा', 'महादशा', 'अंतर्दशा', 'गोचर'],
    yoga: ['yoga', 'rajyoga', 'dosha', 'योग', 'राजयोग', 'धनयोग', 'दोष']
  };

  function normalizeSutraList(allSutras) {
    if (Array.isArray(allSutras)) return allSutras;
    if (allSutras && Array.isArray(allSutras.sutras)) return allSutras.sutras;
    return [];
  }

  function buildSutraSearchText(sutra) {
    if (!sutra || typeof sutra !== 'object') return '';
    return [
      sutra.sutra_id,
      sutra.source_book,
      sutra.adhyay_shloka,
      sutra.original_sutra,
      sutra.simple_hi,
      sutra.detailed_meaning_hi,
      sutra.category,
      sutra.subtopic,
      sutra.personal_notes,
      sutra.premium_class_ref,
      sutra.video_script
    ].filter(Boolean).join(' ');
  }

  function matchesQueryAndTopic(sutra, searchText, query, topic) {
    const hay = searchText.toLowerCase();
    const q = String(query || '').trim().toLowerCase();
    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      for (const tok of tokens) {
        if (!hay.includes(tok)) return false;
      }
    }
    const t = String(topic || '').trim().toLowerCase();
    if (t) {
      const cat = String(sutra.category || '').toLowerCase();
      const sub = String(sutra.subtopic || '').toLowerCase();
      if (cat.includes(t) || sub.includes(t) || hay.includes(t)) {
        return true;
      }
      const synonyms = TOPIC_SYNONYMS[t] || [];
      if (synonyms.length > 0) {
        return synonyms.some(syn => hay.includes(syn.toLowerCase()));
      }
      return false;
    }
    return true;
  }

  function formatClassicalItem(sutra, matchMeta) {
    return {
      sutra_id: sutra.sutra_id || '',
      source_book: sutra.source_book || '',
      adhyay_shloka: sutra.adhyay_shloka || '',
      original_sutra: sutra.original_sutra || '',
      simple_hi: sutra.simple_hi || '',
      detailed_meaning_hi: sutra.detailed_meaning_hi || '',
      category: sutra.category || '',
      subtopic: sutra.subtopic || '',
      matchedSource: matchMeta.matchedSource,
      matchedSourceHi: matchMeta.matchedSourceHi,
      matchedKeyword: matchMeta.matchedKeyword,
      isStandaloneGrantha: Boolean(matchMeta.isStandaloneGrantha),
      provenance: 'ORIGINAL_CORPUS_REFERENCE'
    };
  }

  /**
   * F83 (Jataka Parijata) + F84 (Sarvartha Chintamani & Other Classical Sources).
   * Scans the real `allSutras` array without fabricating any Sanskrit shloka or reference.
   */
  function retrieveExtendedClassicalSources(allSutras, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const query = String(opts.query || '').trim();
    const topic = String(opts.topic || '').trim();
    const sutras = normalizeSutraList(allSutras);
    const totalScanned = sutras.length;

    let jpStandaloneLoaded = false;
    let scStandaloneLoaded = false;

    const jpItems = [];
    const scItems = [];
    const otherItems = [];
    const otherCountsBySource = {};

    for (let i = 0; i < sutras.length; i++) {
      const s = sutras[i];
      if (!s || typeof s !== 'object') continue;

      const sourceBook = String(s.source_book || '').trim();
      const sourceBookLower = sourceBook.toLowerCase();
      const searchText = buildSutraSearchText(s);

      if (JATAKA_PARIJATA_BOOK_RE.test(sourceBook)) jpStandaloneLoaded = true;
      if (SARVARTHA_BOOK_RE.test(sourceBook)) scStandaloneLoaded = true;

      if (!matchesQueryAndTopic(s, searchText, query, topic)) continue;

      // F83: Jataka Parijata / Parijata mentions
      const jpMatch = searchText.match(JATAKA_PARIJATA_RE);
      if (jpMatch) {
        jpItems.push(formatClassicalItem(s, {
          matchedSource: 'Jataka Parijata / Parijata Reference',
          matchedSourceHi: 'जातक पारिजात / पारिजात संदर्भ',
          matchedKeyword: jpMatch[0],
          isStandaloneGrantha: JATAKA_PARIJATA_BOOK_RE.test(sourceBook)
        }));
      }

      // F84a: Sarvartha Chintamani / Sarvartha mentions
      const scMatch = searchText.match(SARVARTHA_RE);
      if (scMatch) {
        scItems.push(formatClassicalItem(s, {
          matchedSource: 'Sarvartha Chintamani / Sarvartha Reference',
          matchedSourceHi: 'सर्वार्थ चिंतामणि / सर्वार्थ संदर्भ',
          matchedKeyword: scMatch[0],
          isStandaloneGrantha: SARVARTHA_BOOK_RE.test(sourceBook)
        }));
      }

      // F84b: Other non-BPHS / non-Phaladeepika classical sources
      if (!CORE_BOOK_SET.has(sourceBookLower) &&
          !JATAKA_PARIJATA_BOOK_RE.test(sourceBook) &&
          !SARVARTHA_BOOK_RE.test(sourceBook)) {
        let matchedPattern = null;
        let matchedToken = '';
        for (let p = 0; p < OTHER_CLASSICAL_PATTERNS.length; p++) {
          const pat = OTHER_CLASSICAL_PATTERNS[p];
          const m = searchText.match(pat.re);
          if (m) {
            matchedPattern = pat;
            matchedToken = m[0];
            break;
          }
        }

        if (matchedPattern) {
          otherItems.push(formatClassicalItem(s, {
            matchedSource: matchedPattern.label,
            matchedSourceHi: matchedPattern.labelHi,
            matchedKeyword: matchedToken,
            isStandaloneGrantha: !NON_CLASSICAL_BOOK_SET.has(sourceBookLower)
          }));
          otherCountsBySource[matchedPattern.label] = (otherCountsBySource[matchedPattern.label] || 0) + 1;
        } else if (!NON_CLASSICAL_BOOK_SET.has(sourceBookLower)) {
          // Any additional classical source_book loaded in future outside BPHS/Phaladeepika/Guruji/Premium
          otherItems.push(formatClassicalItem(s, {
            matchedSource: sourceBook,
            matchedSourceHi: sourceBook,
            matchedKeyword: sourceBook,
            isStandaloneGrantha: true
          }));
          otherCountsBySource[sourceBook] = (otherCountsBySource[sourceBook] || 0) + 1;
        }
      }
    }

    const filterSuffixHi = (query || topic)
      ? ` (फ़िल्टर लागू: ${[query ? `खोज="${query}"` : '', topic ? `विषय="${topic}"` : ''].filter(Boolean).join(', ')})`
      : '';

    const jpCoverageNoteHi = jpStandaloneLoaded
      ? `जातक पारिजात का स्वतंत्र ग्रंथ डेटा लोड है; कुल ${jpItems.length} प्रामाणिक सूत्र प्राप्त हुए${filterSuffixHi}।`
      : `कवरेज सीमा: पूर्ण स्वतंत्र 'जातक पारिजात' (Jataka Parijata) ग्रंथ JSON अभी unified-sutras.json में लोड नहीं है। वर्तमान लोडेड कोष (${totalScanned} सूत्र) में पारिजात/parijat से संबंधित केवल ${jpItems.length} वास्तविक संदर्भ मिले हैं${filterSuffixHi}। कोई भी संस्कृत श्लोक या संदर्भ काल्पनिक रूप से नहीं बनाया गया है।`;

    const scCoverageNoteHi = scStandaloneLoaded
      ? `सर्वार्थ चिंतामणि का स्वतंत्र ग्रंथ डेटा लोड है; कुल ${scItems.length} प्रामाणिक सूत्र प्राप्त हुए${filterSuffixHi}।`
      : `कवरेज सीमा: पूर्ण स्वतंत्र 'सर्वार्थ चिंतामणि' (Sarvartha Chintamani) ग्रंथ JSON अभी unified-sutras.json में लोड नहीं है। वर्तमान लोडेड कोष (${totalScanned} सूत्र) में सर्वार्थ/sarvartha से संबंधित केवल ${scItems.length} वास्तविक प्रविष्टियाँ मिली हैं${filterSuffixHi}। कोई भी संस्कृत श्लोक या संदर्भ काल्पनिक रूप से नहीं बनाया गया है।`;

    const otherCoverageNoteHi = `BPHS एवं फलदीपिका के अतिरिक्त अन्य शास्त्रीय ग्रंथों (जैसे उत्तर कालामृत, लघु पाराशरी, बृहज्जातक, सारावली, भावार्थ रत्नाकर, मानसागरी, भृगु सूत्र आदि) के कुल ${otherItems.length} वास्तविक संदर्भ लोडेड कोष में प्राप्त हुए${filterSuffixHi}।`;

    return {
      jatakaParijata: {
        count: jpItems.length,
        items: jpItems,
        standaloneLoaded: jpStandaloneLoaded,
        coverageNoteHi: jpCoverageNoteHi
      },
      sarvarthaChintamani: {
        count: scItems.length,
        items: scItems,
        standaloneLoaded: scStandaloneLoaded,
        coverageNoteHi: scCoverageNoteHi
      },
      otherClassical: {
        count: otherItems.length,
        items: otherItems,
        sourcesBreakdown: otherCountsBySource,
        coverageNoteHi: otherCoverageNoteHi
      },
      totalScanned,
      filters: { query, topic }
    };
  }

  // ---------------------------------------------------------------------------
  // 2. Section 13 — GurujiStudyProgressStore (localStorage: sjk.guruji.progress.v1)
  // ---------------------------------------------------------------------------
  const GurujiStudyProgressStore = (function createGurujiStudyProgressStore() {
    const memoryFallback = new Map();
    let customStorage = null;

    function resolveStorage() {
      if (customStorage) return customStorage;
      try {
        if (typeof localStorage !== 'undefined' && localStorage !== null) {
          return localStorage;
        }
      } catch (_) {
        // Ignore restricted storage access errors
      }
      return {
        getItem: (k) => (memoryFallback.has(k) ? memoryFallback.get(k) : null),
        setItem: (k, v) => { memoryFallback.set(k, String(v)); },
        removeItem: (k) => { memoryFallback.delete(k); }
      };
    }

    function createEmptyState() {
      return {
        version: PROGRESS_SCHEMA_VERSION,
        completedLessonIds: [],
        completedAtById: {},
        lastReadLessonId: null,
        lastReadAt: null,
        updatedAt: null
      };
    }

    function loadState() {
      try {
        const raw = resolveStorage().getItem(PROGRESS_STORAGE_KEY);
        if (!raw) return createEmptyState();
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return createEmptyState();
        const ids = Array.isArray(parsed.completedLessonIds)
          ? [...new Set(parsed.completedLessonIds.map(id => String(id).trim()).filter(Boolean))]
          : [];
        const completedAtById = (parsed.completedAtById && typeof parsed.completedAtById === 'object')
          ? { ...parsed.completedAtById }
          : {};
        return {
          version: PROGRESS_SCHEMA_VERSION,
          completedLessonIds: ids,
          completedAtById,
          lastReadLessonId: parsed.lastReadLessonId ? String(parsed.lastReadLessonId) : null,
          lastReadAt: parsed.lastReadAt || null,
          updatedAt: parsed.updatedAt || null
        };
      } catch (_) {
        return createEmptyState();
      }
    }

    function saveState(state) {
      const next = {
        version: PROGRESS_SCHEMA_VERSION,
        completedLessonIds: [...new Set((state.completedLessonIds || []).map(String).filter(Boolean))],
        completedAtById: state.completedAtById && typeof state.completedAtById === 'object' ? state.completedAtById : {},
        lastReadLessonId: state.lastReadLessonId ? String(state.lastReadLessonId) : null,
        lastReadAt: state.lastReadAt || null,
        updatedAt: new Date().toISOString()
      };
      try {
        resolveStorage().setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch (_) {
        // Fallback silently if quota exceeded
      }
      return next;
    }

    function setStorage(storageAdapter) {
      customStorage = storageAdapter || null;
    }

    function markLessonRead(lessonId) {
      const id = String(lessonId || '').trim();
      if (!id) {
        return { ok: false, lessonId: '', read: false, completedCount: loadState().completedLessonIds.length };
      }
      const state = loadState();
      const now = new Date().toISOString();
      if (!state.completedLessonIds.includes(id)) {
        state.completedLessonIds.push(id);
      }
      state.completedAtById[id] = now;
      state.lastReadLessonId = id;
      state.lastReadAt = now;
      const saved = saveState(state);
      return {
        ok: true,
        lessonId: id,
        read: true,
        completedCount: saved.completedLessonIds.length,
        lastReadLessonId: saved.lastReadLessonId,
        lastReadAt: saved.lastReadAt,
        updatedAt: saved.updatedAt
      };
    }

    function unmarkLessonRead(lessonId) {
      const id = String(lessonId || '').trim();
      const state = loadState();
      state.completedLessonIds = state.completedLessonIds.filter(x => x !== id);
      if (state.completedAtById && Object.prototype.hasOwnProperty.call(state.completedAtById, id)) {
        delete state.completedAtById[id];
      }
      if (state.lastReadLessonId === id) {
        const remaining = state.completedLessonIds;
        state.lastReadLessonId = remaining.length ? remaining[remaining.length - 1] : null;
        state.lastReadAt = state.lastReadLessonId ? (state.completedAtById[state.lastReadLessonId] || null) : null;
      }
      const saved = saveState(state);
      return {
        ok: true,
        lessonId: id,
        read: false,
        completedCount: saved.completedLessonIds.length,
        lastReadLessonId: saved.lastReadLessonId,
        lastReadAt: saved.lastReadAt,
        updatedAt: saved.updatedAt
      };
    }

    function isLessonRead(lessonId) {
      const id = String(lessonId || '').trim();
      if (!id) return false;
      const state = loadState();
      return state.completedLessonIds.includes(id);
    }

    function getLastReadLesson() {
      const state = loadState();
      return {
        lessonId: state.lastReadLessonId,
        readAt: state.lastReadAt
      };
    }

    function getState() {
      return loadState();
    }

    function resetProgress() {
      const empty = createEmptyState();
      try {
        resolveStorage().removeItem(PROGRESS_STORAGE_KEY);
      } catch (_) {}
      return empty;
    }

    function resolveChaptersFromBook(book) {
      if (!book) return [];
      if (Array.isArray(book.chapters)) {
        return book.chapters;
      }
      // Graceful fallback if raw lessons array is passed directly
      if (Array.isArray(book)) {
        if (global && global.SjkGurujiBook && typeof global.SjkGurujiBook.buildBook === 'function') {
          const built = global.SjkGurujiBook.buildBook(book, []);
          return Array.isArray(built.chapters) ? built.chapters : [];
        }
        return [{
          id: 'all_lessons',
          order: 1,
          titleHi: 'सभी पाठ',
          entries: book.map(l => ({ lessonId: l.id || l.lessonId }))
        }];
      }
      return [];
    }

    function roundPct(done, total) {
      if (!total || total <= 0) return 0;
      return Math.round((done / total) * 1000) / 10;
    }

    function getChapterProgress(book) {
      const state = loadState();
      const completedSet = new Set(state.completedLessonIds);
      const chapters = resolveChaptersFromBook(book);

      return chapters.map((ch, idx) => {
        const entries = Array.isArray(ch.entries) ? ch.entries : [];
        const chapterLessonIds = entries
          .map(e => String(e && (e.lessonId || e.id) || '').trim())
          .filter(Boolean);
        const completedInChapter = chapterLessonIds.filter(id => completedSet.has(id));
        const total = chapterLessonIds.length;
        const completed = completedInChapter.length;

        return {
          chapterId: ch.id || `chapter_${idx + 1}`,
          order: typeof ch.order === 'number' ? ch.order : idx + 1,
          titleHi: ch.titleHi || ch.title || `अध्याय ${idx + 1}`,
          totalLessons: total,
          completedLessons: completed,
          remainingLessons: Math.max(0, total - completed),
          completionPct: roundPct(completed, total),
          isComplete: total > 0 && completed === total,
          completedLessonIds: completedInChapter
        };
      });
    }

    function getOverallProgress(book) {
      const state = loadState();
      const chapters = getChapterProgress(book);
      const totalLessons = chapters.reduce((acc, ch) => acc + ch.totalLessons, 0);
      const completedLessons = chapters.reduce((acc, ch) => acc + ch.completedLessons, 0);
      const completedChapters = chapters.filter(ch => ch.isComplete).length;

      return {
        storageKey: PROGRESS_STORAGE_KEY,
        totalChapters: chapters.length,
        completedChapters,
        totalLessons,
        completedLessons,
        remainingLessons: Math.max(0, totalLessons - completedLessons),
        completionPct: roundPct(completedLessons, totalLessons),
        lastReadLessonId: state.lastReadLessonId,
        lastReadAt: state.lastReadAt,
        updatedAt: state.updatedAt,
        chapters
      };
    }

    return {
      STORAGE_KEY: PROGRESS_STORAGE_KEY,
      markLessonRead,
      unmarkLessonRead,
      isLessonRead,
      getLastReadLesson,
      getState,
      getChapterProgress,
      getOverallProgress,
      resetProgress,
      setStorage
    };
  })();

  // ---------------------------------------------------------------------------
  // 3. Section 13 — Verbatim-Grounded Self-Study Quiz Generator
  // ---------------------------------------------------------------------------
  const QUIZ_DISCLAIMER_HI =
    'स्व-अध्ययन सहायता सूचना (AI Study Aid): ये प्रश्न केवल अभ्यास व पुनरावृत्ति हेतु सॉफ्टवेयर द्वारा पाठ के वास्तविक क्षेत्रों से बनाए गए हैं — इन्हें गुरुजी के मूल शब्द न मानें।';

  function extractCleanExcerpt(cleanText, maxLen) {
    const raw = String(cleanText || '').replace(/\s+/g, ' ').trim();
    if (!raw) return '';
    if (raw.length <= maxLen) return raw;
    const slice = raw.slice(0, maxLen);
    const lastSpace = slice.lastIndexOf(' ');
    return (lastSpace > Math.floor(maxLen * 0.6) ? slice.slice(0, lastSpace) : slice).trim();
  }

  function normalizeLessonForQuiz(lesson) {
    if (!lesson || typeof lesson !== 'object') {
      return {
        sourceLessonId: '',
        title: '',
        topic: '',
        pathNumber: '',
        lagna: '',
        planet: '',
        house: '',
        sutrasHi: [],
        cleanText: '',
        summaryHi: ''
      };
    }

    // Support both raw guruji-lessons.json entries and SjkGurujiBook 13-part entries
    const parts = lesson.parts && typeof lesson.parts === 'object' ? lesson.parts : null;
    const sourceLessonId = String(lesson.id || lesson.lessonId || '').trim();
    const title = String(lesson.title || lesson.title_hi || (parts && parts[1] && parts[1].title) || '').trim();
    const topic = String(lesson.topic || lesson.category || lesson.chapterId || (parts && parts[1] && parts[1].badge) || '').trim();
    const pathNumber = String(lesson.path_number || lesson.pathNumber || (parts && parts[1] && parts[1].pathNumber) || '').trim();
    const lagna = String(lesson.lagna || (parts && parts[8] && parts[8].lagna) || '').trim();
    const planet = String(lesson.planet || (parts && parts[8] && parts[8].planet) || '').trim();
    const house = String(lesson.house || (parts && parts[8] && parts[8].house) || '').trim();

    const rawSutras = Array.isArray(lesson.sutras_hi)
      ? lesson.sutras_hi
      : (parts && Array.isArray(parts[6]) ? parts[6] : []);
    const sutrasHi = rawSutras.map(s => String(s || '').trim()).filter(Boolean);

    const cleanText = String(lesson.clean_text || (parts && parts[13] && parts[13].rawText) || '').trim();
    const summaryHi = String(lesson.summary_hi || (parts && parts[5] && parts[5].text) || '').trim();

    return {
      sourceLessonId,
      title,
      topic,
      pathNumber,
      lagna,
      planet,
      house,
      sutrasHi,
      cleanText,
      summaryHi
    };
  }

  /**
   * Generates exactly 3 structured self-study review questions derived STRICTLY from
   * the lesson's actual fields (`title`/`title_hi`, `topic`/`category`, `sutras_hi`,
   * `clean_text` excerpt). Always labeled `aiStudyAid: true` and `sourceLessonId`.
   */
  function generateLessonQuiz(lesson) {
    const norm = normalizeLessonForQuiz(lesson);
    const sourceLessonId = norm.sourceLessonId || 'unknown_lesson';
    const titleDisplay = norm.title || `पाठ (${sourceLessonId})`;
    const topicDisplay = norm.topic || 'सामान्य ज्योतिष विषय';
    const primarySutra = norm.sutrasHi[0] || '';
    const secondarySutras = norm.sutrasHi.slice(1, 3);
    const cleanExcerpt = extractCleanExcerpt(norm.cleanText, 240);

    const contextTags = [
      norm.pathNumber ? `पाठ संख्या: ${norm.pathNumber}` : '',
      norm.topic ? `विषय/श्रेणी: ${norm.topic}` : '',
      norm.lagna ? `लग्न संदर्भ: ${norm.lagna}` : '',
      norm.planet ? `ग्रह: ${norm.planet}` : '',
      norm.house ? `भाव: ${norm.house}` : ''
    ].filter(Boolean);

    // Question 1: Lesson Title & Topic Scope Review
    const q1 = {
      id: `${sourceLessonId}_q1`,
      questionNumber: 1,
      questionType: 'topic_scope_review',
      aiStudyAid: true,
      isGurujiVerbatim: false,
      sourceLessonId,
      sourceFields: ['title', 'topic'].concat(
        norm.planet ? ['planet'] : [],
        norm.house ? ['house'] : []
      ),
      questionHi: `स्व-अध्ययन प्रश्न 1 (विषय पहचान): पाठ "${titleDisplay}" का मुख्य विषय/श्रेणी क्या है और इसमें किन प्रमुख ज्योतिषीय तत्वों (लग्न/ग्रह/भाव) पर चर्चा की गई है?`,
      expectedAnswerHi: contextTags.length
        ? `मूल पाठ विवरण के अनुसार — शीर्षक: ${titleDisplay} | ${contextTags.join(' · ')}।`
        : `मूल पाठ विवरण के अनुसार — शीर्षक: ${titleDisplay} | विषय: ${topicDisplay}।`,
      verbatimEvidence: {
        title: norm.title,
        topic: norm.topic,
        pathNumber: norm.pathNumber,
        lagna: norm.lagna,
        planet: norm.planet,
        house: norm.house
      },
      attributionNoticeHi: QUIZ_DISCLAIMER_HI
    };

    // Question 2: Core Sutra Recall (strictly from sutras_hi)
    const q2HasSutra = Boolean(primarySutra);
    const q2 = {
      id: `${sourceLessonId}_q2`,
      questionNumber: 2,
      questionType: 'sutra_recall',
      aiStudyAid: true,
      isGurujiVerbatim: false,
      sourceLessonId,
      sourceFields: q2HasSutra ? ['sutras_hi'] : ['summary_hi', 'clean_text'],
      questionHi: q2HasSutra
        ? `स्व-अध्ययन प्रश्न 2 (मुख्य सूत्र स्मरण): पाठ "${titleDisplay}" में दर्ज ${norm.sutrasHi.length} प्रमुख सूत्र(ों) में से मुख्य नियम को स्पष्ट करें और जांचें कि किन शर्तों पर यह लागू होता है।`
        : `स्व-अध्ययन प्रश्न 2 (मुख्य बिंदु स्मरण): इस पाठ में पृथक sutras_hi सूची उपलब्ध नहीं है; पाठ "${titleDisplay}" के मुख्य सार बिंदु को मूल विवरण के आधार पर लिखें।`,
      expectedAnswerHi: q2HasSutra
        ? `मूल पाठ सूत्र (sutras_hi[0]): ${primarySutra}${secondarySutras.length ? ` | अतिरिक्त सूत्र: ${secondarySutras.join(' ; ')}` : ''}`
        : (norm.summaryHi
          ? `मूल सारांश (summary_hi): ${norm.summaryHi}`
          : (cleanExcerpt ? `मूल प्रतिलिपि अंश (clean_text): ${cleanExcerpt}` : 'इस पाठ के लिए सूत्र क्षेत्र रिक्त है।')),
      verbatimEvidence: {
        sutraCount: norm.sutrasHi.length,
        primarySutra,
        additionalSutras: secondarySutras
      },
      attributionNoticeHi: QUIZ_DISCLAIMER_HI
    };

    // Question 3: Transcript Excerpt Comprehension (strictly from clean_text)
    const q3HasText = Boolean(cleanExcerpt);
    const q3 = {
      id: `${sourceLessonId}_q3`,
      questionNumber: 3,
      questionType: 'transcript_excerpt_review',
      aiStudyAid: true,
      isGurujiVerbatim: false,
      sourceLessonId,
      sourceFields: q3HasText ? ['clean_text'] : ['title', 'topic'],
      questionHi: q3HasText
        ? `स्व-अध्ययन प्रश्न 3 (मूल प्रतिलिपि विश्लेषण): नीचे दिए गए मूल पाठ अंश (clean_text excerpt) को पढ़कर बताएं कि यह पाठ "${titleDisplay}" (${topicDisplay}) के मुख्य सिद्धांत को कैसे स्पष्ट करता है:\n"${cleanExcerpt}"`
        : `स्व-अध्ययन प्रश्न 3 (मूल प्रतिलिपि जांच): इस पाठ में clean_text उपलब्ध नहीं है; पाठ "${titleDisplay}" के विषय "${topicDisplay}" की पुष्टि मूल वीडियो/रिकॉर्ड से करें।`,
      expectedAnswerHi: q3HasText
        ? `मूल प्रतिलिपि अंश (clean_text) के अनुसार: "${cleanExcerpt}"${norm.summaryHi ? ` — पाठ सारांश संदर्भ: ${norm.summaryHi}` : ''}`
        : `मूल पाठ प्रतिलिपि उपलब्ध नहीं है (शीर्षक संदर्भ: ${titleDisplay})।`,
      verbatimEvidence: {
        cleanTextExcerpt: cleanExcerpt,
        cleanTextCharLength: norm.cleanText.length
      },
      attributionNoticeHi: QUIZ_DISCLAIMER_HI
    };

    return {
      aiStudyAid: true,
      isGurujiVerbatim: false,
      sourceLessonId,
      lessonTitle: titleDisplay,
      lessonTopic: topicDisplay,
      pathNumber: norm.pathNumber,
      disclaimerHi: QUIZ_DISCLAIMER_HI,
      questionCount: 3,
      questions: [q1, q2, q3],
      generatedAt: new Date().toISOString()
    };
  }

  // ---------------------------------------------------------------------------
  // Public UMD Export
  // ---------------------------------------------------------------------------
  const SjkShastraGurujiExt = {
    VERSION: '1.0.0',
    PROGRESS_STORAGE_KEY,
    OTHER_CLASSICAL_PATTERNS: OTHER_CLASSICAL_PATTERNS.map(p => ({
      key: p.key,
      label: p.label,
      labelHi: p.labelHi
    })),
    retrieveExtendedClassicalSources,
    GurujiStudyProgressStore,
    generateLessonQuiz
  };

  if (global) {
    global.SjkShastraGurujiExt = SjkShastraGurujiExt;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SjkShastraGurujiExt;
  }
})(typeof window !== 'undefined' ? window : globalThis);
