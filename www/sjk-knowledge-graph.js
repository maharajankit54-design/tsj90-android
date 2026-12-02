'use strict';
/**
 * Shreeji Jyotish Kendra — Phase 2B.1 Subagent 5: Knowledge Graph Deep Navigation & Breadcrumbs
 * Connects Planets, Houses, Yogas, Sutras (4,684), and Guruji Lessons (566) with explicit Devanagari connectionReasonHi.
 */
(function attachSjkKnowledgeGraph(global) {
  const HOUSE_VARGAS = { 1: 'D1', 2: 'D2', 3: 'D3', 4: 'D4', 5: 'D7', 6: 'D6', 7: 'D9', 8: 'D30', 9: 'D9', 10: 'D10', 11: 'D11', 12: 'D12' };
  const PLANET_ALIASES = {
    Su: ['su', 'sun', 'सूर्य', 'रवि'], Mo: ['mo', 'moon', 'चन्द्र', 'चंद्र'], Ma: ['ma', 'mars', 'मंगल', 'भौम'],
    Me: ['me', 'mercury', 'बुध'], Ju: ['ju', 'jupiter', 'गुरु', 'बृहस्पति'], Ve: ['ve', 'venus', 'शुक्र'],
    Sa: ['sa', 'saturn', 'शनि'], Ra: ['ra', 'rahu', 'राहु'], Ke: ['ke', 'ketu', 'केतु']
  };
  const HOUSE_ALIASES = {
    1: ['लग्न', 'प्रथम', '1st', 'h1'], 2: ['द्वितीय', 'धन भाव', '2nd', 'h2'], 3: ['तृतीय', 'पराक्रम', '3rd', 'h3'],
    4: ['चतुर्थ', 'सुख भाव', '4th', 'h4'], 5: ['पंचम', 'संतान', 'पुत्र', '5th', 'h5'], 6: ['षष्ठ', 'रोग', 'शत्रु', '6th', 'h6'],
    7: ['सप्तम', 'विवाह', 'कलत्र', '7th', 'h7'], 8: ['अष्टम', 'आयु', '8th', 'h8'], 9: ['नवम', 'भाग्य', 'धर्म', '9th', 'h9'],
    10: ['दशम', 'कर्म', 'करियर', '10th', 'h10'], 11: ['एकादश', 'लाभ', 'आय', '11th', 'h11'], 12: ['द्वादश', 'व्यय', 'विदेश', 'मोक्ष', '12th', 'h12']
  };

  function normBook(sb) {
    const t = String(sb || '').toLowerCase();
    if (t.includes('bphs') || t.includes('parashara')) return 'bphs';
    if (t.includes('phaladeepika') || t.includes('फलदीपिका')) return 'phaladeepika';
    if (t.includes('premium') || t.includes('प्रीमियम')) return 'premium';
    return 'guruji';
  }

  function buildKnowledgeIndex(sutras = [], lessons = []) {
    const sourceRegistry = new Map();
    const byNode = new Map();
    const link = (k, id) => { if (!byNode.has(k)) byNode.set(k, new Set()); byNode.get(k).add(id); };

    for (const s of sutras) {
      const rawId = String(s.sutra_id || s.id || '');
      const sid = `sutra:${rawId}`;
      const book = normBook(s.source_book);
      sourceRegistry.set(sid, { kind: 'sutra', sourceId: sid, rawId, book, raw: s });
      (Array.isArray(s.required_planets) ? s.required_planets : []).forEach(p => link(`P:${p}`, sid));
      (Array.isArray(s.required_houses) ? s.required_houses : []).forEach(h => link(`H:${Number(h)}`, sid));
      if (s.required_varga) link(`V:${s.required_varga}`, sid);
      const blob = `${s.original_sutra || ''} ${s.simple_hi || ''} ${s.category || ''}`.toLowerCase();
      for (const [p, aliases] of Object.entries(PLANET_ALIASES)) if (aliases.some(a => blob.includes(a))) link(`P:${p}`, sid);
      for (const [h, aliases] of Object.entries(HOUSE_ALIASES)) if (aliases.some(a => blob.includes(a))) link(`H:${h}`, sid);
    }

    for (const l of lessons) {
      const lid = `lesson:${l.id}`;
      sourceRegistry.set(lid, { kind: 'lesson', sourceId: lid, rawId: String(l.id), book: 'guruji_lesson', raw: l });
      const blob = `${l.title_hi || ''} ${l.planet || ''} ${l.house || ''} ${l.summary_hi || ''}`.toLowerCase();
      for (const [p, aliases] of Object.entries(PLANET_ALIASES)) if (aliases.some(a => blob.includes(a))) link(`P:${p}`, lid);
      (String(l.house || '').match(/\d+/g) || []).forEach(n => { const hn = Number(n); if (hn >= 1 && hn <= 12) link(`H:${hn}`, lid); });
      for (const [h, aliases] of Object.entries(HOUSE_ALIASES)) if (aliases.some(a => blob.includes(a))) link(`H:${h}`, lid);
    }
    return { stats: { sutras: sutras.length, lessons: lessons.length, nodes: byNode.size }, sourceRegistry, byNode };
  }

  function queryNodes(index, signals, limitPerBook = 6, lessonLimit = 6) {
    const scores = new Map();
    for (const { key, weight, reason } of signals) {
      const ids = index?.byNode?.get(key);
      if (!ids) continue;
      for (const id of ids) {
        if (!scores.has(id)) scores.set(id, { score: 0, reasons: new Set() });
        const rec = scores.get(id);
        rec.score += weight;
        rec.reasons.add(reason);
      }
    }
    const sutrasByBook = { bphs: [], phaladeepika: [], guruji: [], premium: [] };
    const lessons = [];
    for (const [sourceId, meta] of [...scores.entries()].sort((a, b) => b[1].score - a[1].score)) {
      const entry = index.sourceRegistry.get(sourceId);
      if (!entry) continue;
      const r = entry.raw;
      const item = {
        sourceId, rawId: entry.rawId, score: meta.score,
        connectionReasonHi: [...meta.reasons].slice(0, 2).join(' · '),
        ref: entry.kind === 'lesson' ? `पाठ ${r.path_number || r.id}` : (r.adhyay_shloka || r.sutra_id || ''),
        title: entry.kind === 'lesson' ? (r.title_hi || '') : (r.original_sutra || r.simple_hi || ''),
        snippet: entry.kind === 'lesson' ? (r.summary_hi || '') : (r.simple_hi || r.detailed_meaning_hi || '')
      };
      if (entry.kind === 'lesson') { if (lessons.length < lessonLimit) lessons.push(item); }
      else if (sutrasByBook[entry.book] && sutrasByBook[entry.book].length < limitPerBook) sutrasByBook[entry.book].push(item);
    }
    return { sutrasByBook, lessons };
  }

  function inspectHouse(chart, houseNum, index, gocharData = null) {
    const h = Number(houseNum);
    const bhava = (global.SjkAstroAnalysis?.analyze12Bhavas?.(chart) || []).find(b => b.house === h) || { house: h, signHi: '—', lordCode: '—', lordHi: '—', occupants: [], aspects: [], karakas: [] };
    const vargaCode = HOUSE_VARGAS[h] || 'D9';
    const signals = [
      { key: `H:${h}`, weight: 35, reason: `प्रत्यक्ष भाव H${h}` },
      { key: `P:${bhava.lordCode}`, weight: 25, reason: `भावेश ${bhava.lordHi}` },
      ...(bhava.occupants || []).map(p => ({ key: `P:${p}`, weight: 20, reason: `स्थित ग्रह ${p}` })),
      ...(bhava.karakas || []).map(k => ({ key: `P:${k}`, weight: 15, reason: `कारक ${k}` })),
      { key: `V:${vargaCode}`, weight: 15, reason: `संबद्ध वर्ग ${vargaCode}` }
    ];
    const matched = queryNodes(index, signals);
    return { type: 'house', house: h, bhava, vargaCode, vargaAvailable: Boolean(chart?.vargas?.[vargaCode]?.lagnaSignNum), sutras: matched.sutrasByBook, lessons: matched.lessons };
  }

  function inspectPlanet(chart, planetCode, index) {
    const pRow = (global.SjkAstroAnalysis?.buildPlanetaryTable?.(chart) || []).find(r => r.code === planetCode) || null;
    const signals = [
      { key: `P:${planetCode}`, weight: 40, reason: `प्रत्यक्ष ग्रह ${planetCode}` },
      ...(pRow?.house ? [{ key: `H:${pRow.house}`, weight: 22, reason: `स्थित भाव H${pRow.house}` }] : []),
      ...(pRow?.lordship || []).map(lh => ({ key: `H:${lh}`, weight: 18, reason: `भावेश H${lh}` })),
      ...(pRow?.conjuncts || []).map(c => ({ key: `P:${c}`, weight: 14, reason: `युति ${c}` }))
    ];
    const matched = queryNodes(index, signals);
    return { type: 'planet', planetCode, planet: pRow, sutras: matched.sutrasByBook, lessons: matched.lessons };
  }

  function inspectYoga(chart, yogaName, index) {
    const q = String(yogaName || '').toLowerCase().trim();
    const sutrasByBook = { bphs: [], phaladeepika: [], guruji: [], premium: [] };
    const lessons = [];
    if (index?.sourceRegistry) {
      for (const entry of index.sourceRegistry.values()) {
        const r = entry.raw;
        const blob = entry.kind === 'lesson'
          ? `${r.title_hi || ''} ${r.summary_hi || ''}`.toLowerCase()
          : `${r.original_sutra || ''} ${r.simple_hi || ''} ${r.detailed_meaning_hi || ''}`.toLowerCase();
        if (q && blob.includes(q.split(/\s+/)[0])) {
          const item = {
            sourceId: entry.sourceId, rawId: entry.rawId,
            connectionReasonHi: `${yogaName} योग संदर्भ`,
            ref: entry.kind === 'lesson' ? `पाठ ${r.path_number || r.id}` : (r.adhyay_shloka || r.sutra_id || ''),
            title: entry.kind === 'lesson' ? (r.title_hi || '') : (r.original_sutra || ''),
            snippet: entry.kind === 'lesson' ? (r.summary_hi || '') : (r.simple_hi || r.detailed_meaning_hi || '')
          };
          if (entry.kind === 'lesson') { if (lessons.length < 6) lessons.push(item); }
          else if (sutrasByBook[entry.book] && sutrasByBook[entry.book].length < 6) sutrasByBook[entry.book].push(item);
        }
      }
    }
    return { type: 'yoga', yogaName, sutras: sutrasByBook, lessons };
  }

  function inspectSutra(sutraId, index) {
    const key = String(sutraId || '').startsWith('sutra:') ? String(sutraId) : `sutra:${sutraId}`;
    const entry = index?.sourceRegistry?.get(key);
    if (!entry) return null;
    const s = entry.raw;
    const signals = [
      ...(Array.isArray(s.required_planets) ? s.required_planets : []).map(p => ({ key: `P:${p}`, weight: 25, reason: `सूत्र ग्रह ${p}` })),
      ...(Array.isArray(s.required_houses) ? s.required_houses : []).map(h => ({ key: `H:${Number(h)}`, weight: 25, reason: `सूत्र भाव H${h}` }))
    ];
    const matched = queryNodes(index, signals, 4, 5);
    return {
      type: 'sutra',
      sourceId: entry.sourceId,
      sutra: {
        id: entry.rawId,
        book: s.source_book || entry.book,
        ref: s.adhyay_shloka || s.premium_class_ref || entry.rawId,
        original: s.original_sutra || '',
        simpleHi: s.simple_hi || '',
        detailedHi: s.detailed_meaning_hi || '',
        exceptions: s.exceptions || '',
        planets: s.required_planets || [],
        houses: s.required_houses || []
      },
      sutras: matched.sutrasByBook,
      lessons: matched.lessons
    };
  }

  function createGraphTrail(maxItems = 8) {
    let items = [];
    let cursor = -1;
    const snapshot = () => ({ items: items.map((it, i) => ({ ...it, index: i, isCurrent: i === cursor })), cursor, canBack: cursor > 0, canForward: cursor >= 0 && cursor < items.length - 1 });
    return {
      push(node) {
        const cur = items[cursor];
        if (cur && cur.type === node.type && String(cur.val) === String(node.val)) return snapshot();
        items = items.slice(0, cursor + 1).filter(x => !(x.type === node.type && String(x.val) === String(node.val)));
        items.push({ type: node.type, val: node.val, labelHi: node.labelHi || String(node.val) });
        if (items.length > maxItems) items = items.slice(items.length - maxItems);
        cursor = items.length - 1;
        return snapshot();
      },
      back() { if (cursor > 0) cursor--; return { current: items[cursor] || null, trail: snapshot() }; },
      forward() { if (cursor < items.length - 1) cursor++; return { current: items[cursor] || null, trail: snapshot() }; },
      jumpTo(idx) { if (idx >= 0 && idx < items.length) cursor = idx; return { current: items[cursor] || null, trail: snapshot() }; },
      snapshot
    };
  }

  function openSourceReference(sourceId, index) { return index?.sourceRegistry?.get(sourceId) || null; }

  global.SjkKnowledgeGraph = {
    buildKnowledgeIndex, inspectHouse, inspectPlanet, inspectYoga, inspectSutra, createGraphTrail, openSourceReference
  };
})(typeof window !== 'undefined' ? window : globalThis);
