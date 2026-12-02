'use strict';
/**
 * Shreeji Jyotish Kendra — Phase 2B.1 Subagent 4: Guruji Transcript-to-Book Library + PKM (Bookmarks & Study Notes)
 * Strictly READ-ONLY over src/engine/guruji-lessons.json (566 lessons).
 * Bookmarks & Personal Study Notes persist in localStorage only.
 */
(function attachSjkGurujiBook(global) {
  const BOOKMARKS_KEY = 'sjk.book.bookmarks.v1';
  const NOTE_PREFIX = 'sjk.book.notes.v1:';

  const BOOK_CHAPTERS = [
    { id: 'lagna_houses',      order: 1, titleHi: 'लग्न एवं भाव विचार',      keywords: ['लग्न', 'भाव', 'दृष्टि', 'भावेश', 'त्रिकोण', 'केंद्र', 'lagna', 'ascendant', 'house', 'bhava'] },
    { id: 'planets',           order: 2, titleHi: 'ग्रह विचार',              keywords: ['सूर्य', 'चंद्र', 'चन्द्र', 'मंगल', 'बुध', 'गुरु', 'बृहस्पति', 'शुक्र', 'शनि', 'राहु', 'केतु', 'jupiter', 'saturn', 'mars', 'venus', 'mercury', 'sun', 'moon', 'rahu', 'ketu'] },
    { id: 'yogas',             order: 3, titleHi: 'योग एवं दोष',             keywords: ['योग', 'राजयोग', 'धनयोग', 'दोष', 'मांगलिक', 'कालसर्प', 'नीचभंग', 'yoga', 'dosha'] },
    { id: 'dasha_gochar',      order: 4, titleHi: 'दशा एवं गोचर',            keywords: ['दशा', 'महादशा', 'अंतर्दशा', 'गोचर', 'साढ़ेसाती', 'ढैय्या', 'dasha', 'transit', 'gochar'] },
    { id: 'marriage',          order: 5, titleHi: 'विवाह एवं दांपत्य',       keywords: ['विवाह', 'शादी', 'पति', 'पत्नी', 'सप्तम', 'दांपत्य', 'तलाक', 'marriage', 'spouse'] },
    { id: 'career_wealth',     order: 6, titleHi: 'करियर, व्यवसाय एवं धन',  keywords: ['करियर', 'नौकरी', 'व्यापार', 'धन', 'आय', 'दशम', 'लाभ', 'संपत्ति', 'career', 'wealth', 'job', 'business'] },
    { id: 'santan',            order: 7, titleHi: 'संतान विचार',             keywords: ['संतान', 'पुत्र', 'पुत्री', 'पंचम', 'गर्भ', 'बच्चे', 'santan', 'children', 'fifth'] },
    { id: 'remedies_upay',     order: 8, titleHi: 'उपाय एवं समाधान',         keywords: ['उपाय', 'मंत्र', 'रत्न', 'दान', 'पूजा', 'टोटका', 'remedy', 'upay', 'mantra'] },
    { id: 'special_principles',order: 9, titleHi: 'विशेष सूत्र एवं सिद्धांत', keywords: [] }
  ];

  const EXCEPTION_RE = /(अपवाद|लेकिन|परंतु|किंतु|मगर|सिवाय|छोड़कर|भंग|नहीं\s+होगा|except|however|unless|caveat)/i;

  function esc(v) { return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function loadBookmarks() {
    try {
      if (typeof localStorage === 'undefined') return new Set();
      const raw = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw.map(String) : []);
    } catch (_) { return new Set(); }
  }
  function toggleBookmark(lessonId) {
    const id = String(lessonId || '');
    const set = loadBookmarks();
    const active = !set.has(id);
    active ? set.add(id) : set.delete(id);
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(BOOKMARKS_KEY, JSON.stringify([...set])); } catch (_) {}
    return { active, count: set.size };
  }
  function isBookmarked(lessonId) { return loadBookmarks().has(String(lessonId || '')); }

  function getLessonNote(lessonId) {
    try {
      if (typeof localStorage === 'undefined') return '';
      return localStorage.getItem(NOTE_PREFIX + String(lessonId)) || '';
    } catch (_) { return ''; }
  }
  function saveLessonNote(lessonId, text) {
    try {
      if (typeof localStorage === 'undefined') return false;
      const k = NOTE_PREFIX + String(lessonId);
      if (!String(text || '').trim()) localStorage.removeItem(k);
      else localStorage.setItem(k, String(text));
      return true;
    } catch (_) { return false; }
  }

  function classifyLesson(lesson) {
    const title = String(lesson.title_hi || '').toLowerCase();
    const sutras = Array.isArray(lesson.sutras_hi) ? lesson.sutras_hi.join(' ').toLowerCase() : '';
    const summary = String(lesson.summary_hi || '').toLowerCase();
    const isRemedy = String(lesson.category || '').toLowerCase() === 'remedy';
    let bestId = 'special_principles';
    let bestScore = 0;
    const related = [];
    for (const ch of BOOK_CHAPTERS) {
      if (!ch.keywords.length) continue;
      let sc = (ch.id === 'remedies_upay' && isRemedy) ? 10 : 0;
      for (const kw of ch.keywords) {
        const k = kw.toLowerCase();
        if (title.includes(k)) sc += 3;
        if (sutras.includes(k)) sc += 2;
        if (summary.includes(k)) sc += 1;
      }
      if (sc > 0) related.push({ id: ch.id, sc });
      if (sc > bestScore) { bestScore = sc; bestId = ch.id; }
    }
    const relatedTopics = related.filter(r => r.id !== bestId && r.sc >= Math.max(2, bestScore * 0.45)).sort((a, b) => b.sc - a.sc).slice(0, 3).map(r => r.id);
    return { chapterId: bestId, relatedTopics };
  }

  function extractExceptions(lesson) {
    const sentences = [];
    const seen = new Set();
    const sources = [...(Array.isArray(lesson.sutras_hi) ? lesson.sutras_hi : []), ...String(lesson.summary_hi || '').split(/[।.!?\n]+/)];
    for (const raw of sources) {
      const s = String(raw || '').trim();
      if (s.length < 12) continue;
      if (EXCEPTION_RE.test(s)) {
        const key = s.slice(0, 80);
        if (!seen.has(key)) { seen.add(key); sentences.push(s); }
      }
    }
    return sentences;
  }

  function transformLessonTo13Parts(lesson, classicalMap = new Map()) {
    const { chapterId, relatedTopics } = classifyLesson(lesson);
    const chMeta = BOOK_CHAPTERS.find(c => c.id === chapterId) || BOOK_CHAPTERS[8];
    const sutras = Array.isArray(lesson.sutras_hi) ? lesson.sutras_hi.filter(Boolean) : [];
    const ruleIds = Array.isArray(lesson.rule_ids) ? lesson.rule_ids : [];
    const classicalBasis = ruleIds.map(rid => classicalMap.get(rid)).filter(Boolean);
    const exceptions = extractExceptions(lesson);

    return {
      lessonId: lesson.id,
      pathNumber: lesson.path_number || '',
      chapterId,
      category: lesson.category || 'class',
      hasExceptions: exceptions.length > 0,
      parts: {
        1:  { title: lesson.title_hi || `पाठ ${lesson.path_number || lesson.id}`, badge: lesson.category || 'class', pathNumber: lesson.path_number || '' },
        2:  { text: `अध्याय: ${chMeta.titleHi} · लग्न संदर्भ: ${lesson.lagna || 'सामान्य'} · ग्रह: ${lesson.planet || '—'} · भाव: ${lesson.house || '—'}`, isDerived: true },
        3:  { text: sutras[0] || lesson.summary_hi || 'मूल सारांश उपलब्ध नहीं', sourceField: sutras[0] ? 'sutras_hi[0]' : 'summary_hi' },
        4:  classicalBasis,
        5:  { text: lesson.summary_hi || 'सारांश उपलब्ध नहीं' },
        6:  sutras,
        7:  exceptions,
        8:  { lagna: lesson.lagna || 'सामान्य', planet: lesson.planet || '—', house: lesson.house || '—' },
        9:  { text: lesson.examples_hi || '' },
        10: { text: `कुंडली में ${lesson.planet || 'संबंधित ग्रह'} एवं भाव ${lesson.house || 'संबंधित भाव'} की स्थिति, बल और दशा-गोचर के साथ इन ${sutras.length} नियमों का मिलान करें।`, isDerived: true },
        11: relatedTopics.map(id => BOOK_CHAPTERS.find(c => c.id === id)?.titleHi || id),
        12: { ruleIds, sourceVideoId: lesson.source_video_id || '' },
        13: { rawText: lesson.clean_text || '', wordCount: String(lesson.clean_text || '').split(/\s+/).filter(Boolean).length }
      }
    };
  }

  function buildBook(lessons = [], sutras = []) {
    const classicalMap = new Map();
    for (const s of sutras) {
      if (s.sutra_id) classicalMap.set(s.sutra_id, s);
      if (s.id) classicalMap.set(s.id, s);
    }
    const chapterMap = new Map();
    for (const ch of BOOK_CHAPTERS) chapterMap.set(ch.id, { ...ch, entries: [] });
    const byId = new Map();
    for (const l of lessons) {
      const entry = transformLessonTo13Parts(l, classicalMap);
      chapterMap.get(entry.chapterId).entries.push(entry);
      byId.set(entry.lessonId, entry);
    }
    return { totalLessons: lessons.length, chapters: BOOK_CHAPTERS.map(ch => chapterMap.get(ch.id)), byId };
  }

  function searchBook(book, { query = '', chapterId = 'all', category = 'all', bookmarkedOnly = false, hasExceptionsOnly = false, includeTranscript = false } = {}) {
    if (!book) return [];
    const q = String(query || '').toLowerCase().trim();
    const bmSet = bookmarkedOnly ? loadBookmarks() : null;
    const hits = [];
    for (const ch of book.chapters) {
      if (chapterId !== 'all' && ch.id !== chapterId) continue;
      for (const e of ch.entries) {
        if (category !== 'all' && e.category !== category) continue;
        if (bookmarkedOnly && !bmSet.has(String(e.lessonId))) continue;
        if (hasExceptionsOnly && !e.hasExceptions) continue;
        if (!q) { hits.push(e); continue; }
        const hay = `${e.parts[1].title} ${e.parts[5].text} ${e.parts[6].join(' ')} ${e.parts[8].planet} ${e.parts[8].house} ${e.parts[9].text} ${includeTranscript ? e.parts[13].rawText : ''}`.toLowerCase();
        if (hay.includes(q)) hits.push(e);
      }
    }
    return hits;
  }

  function getBookmarkedEntries(book) {
    if (!book) return [];
    const set = loadBookmarks();
    return [...set].map(id => book.byId.get(id)).filter(Boolean);
  }

  function renderChapterPrintHtml(entry, includeTranscript = false) {
    if (!entry) return '';
    const p = entry.parts;
    const myNote = getLessonNote(entry.lessonId);
    return `<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>${esc(p[1].title)}</title>
      <style>
        body{font-family:"Noto Serif Devanagari",Georgia,serif;color:#231c18;background:#fffdf9;max-width:740px;margin:24px auto;padding:0 18px;line-height:1.6}
        h1{color:#7A1E1E;border-bottom:2px solid #C48B28;padding-bottom:8px;font-size:20px}
        h2{color:#7A1E1E;font-size:15px;margin-top:16px}
        .derived{background:#FAF6EE;border-left:3px solid #C48B28;padding:8px 12px;font-size:13px}
        .transcript{white-space:pre-wrap;background:#f7f3eb;padding:12px;border:1px dashed #c48b28;font-size:12.5px}
        @media print{body{margin:0;max-width:none}}
      </style></head><body>
      <h1>${esc(p[1].title)}</h1>
      <div class="derived"><strong>[व्युत्पन्न परिचय]</strong> ${esc(p[2].text)}</div>
      <h2>मुख्य सिद्धांत (मूल कथन)</h2><p>${esc(p[3].text)}</p>
      <h2>गुरुजी की व्याख्या</h2><p>${esc(p[5].text)}</p>
      <h2>प्रमुख नियम व सूत्र (${p[6].length})</h2><ul>${p[6].map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      ${p[7].length ? `<h2>अपवाद व विशेष शर्तें</h2><ul>${p[7].map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      ${p[9].text ? `<h2>मूल उदाहरण</h2><p>${esc(p[9].text)}</p>` : ''}
      <div class="derived"><strong>[व्युत्पन्न व्यावहारिक प्रयोग — गुरुजी के मूल शब्द नहीं]</strong> ${esc(p[10].text)}</div>
      ${myNote ? `<h2>मेरे व्यक्तिगत अध्ययन नोट्स</h2><p>${esc(myNote)}</p>` : ''}
      ${includeTranscript ? `<h2>मूल Transcript (अपरिवर्तित — Lesson ${esc(entry.lessonId)})</h2><div class="transcript">${esc(p[13].rawText)}</div>` : ''}
      </body></html>`;
  }

  global.SjkGurujiBook = {
    BOOK_CHAPTERS,
    buildBook,
    searchBook,
    transformLessonTo13Parts,
    renderChapterPrintHtml,
    loadBookmarks,
    toggleBookmark,
    isBookmarked,
    getLessonNote,
    saveLessonNote,
    getBookmarkedEntries
  };
})(typeof window !== 'undefined' ? window : globalThis);
