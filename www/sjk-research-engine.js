'use strict';
/**
 * Shreeji Jyotish Kendra — Phase 2B.1 Subagent 3: Structured Question Research Intelligence
 * Adds Confidence %, Evidence Coverage, explicit Hindi whyAppliesHi/whyNotAppliesHi,
 * Missing Evidence detector, and BPHS vs Phaladeepika vs Guruji Classical Comparison Matrix.
 * Strictly READ-ONLY over all 4,684 Unified Sutras & 566 Guruji Lessons.
 */
(function attachSjkResearchEngine(global) {
  const DOMAIN_CONFIG = {
    PUTRA_SANTAN: {
      id: 'PUTRA_SANTAN', labelHi: 'संतान / पुत्र सुख',
      anchors: { houses: [5, 9, 2, 11], primaryHouses: [5], karakas: ['Ju'], vargas: ['D7', 'D9'] },
      synonyms: ['संतान', 'पुत्र', 'पुत्री', 'गर्भ', 'बच्चा', 'बच्चे', 'औलाद', 'santan', 'santaan', 'putra', 'child', 'children', 'progeny', 'son', 'pregnancy', 'pancham', 'saptamsha']
    },
    VIVAH_MARRIAGE: {
      id: 'VIVAH_MARRIAGE', labelHi: 'विवाह एवं दांपत्य',
      anchors: { houses: [7, 2, 11, 8, 12], primaryHouses: [7], karakas: ['Ve', 'Ju'], vargas: ['D9'] },
      synonyms: ['विवाह', 'शादी', 'दांपत्य', 'जीवनसाथी', 'पति', 'पत्नी', 'तलाक', 'मांगलिक', 'vivah', 'shaadi', 'shadi', 'marriage', 'spouse', 'husband', 'wife', 'divorce', 'kalatra', 'navamsha']
    },
    CAREER_JOB: {
      id: 'CAREER_JOB', labelHi: 'करियर एवं नौकरी',
      anchors: { houses: [10, 6, 2, 11], primaryHouses: [10, 6], karakas: ['Su', 'Sa', 'Me'], vargas: ['D10', 'D9'] },
      synonyms: ['नौकरी', 'करियर', 'सरकारी', 'पदोन्नति', 'रोजगार', 'कर्म', 'आजीविका', 'naukri', 'career', 'job', 'employment', 'promotion', 'service', 'dashama', 'dashamsha']
    },
    BUSINESS: {
      id: 'BUSINESS', labelHi: 'व्यापार एवं व्यवसाय',
      anchors: { houses: [7, 10, 11, 2, 3], primaryHouses: [7, 10], karakas: ['Me', 'Ve', 'Ju'], vargas: ['D10'] },
      synonyms: ['व्यापार', 'व्यवसाय', 'बिजनेस', 'साझेदारी', 'दुकान', 'उद्योग', 'vyapar', 'business', 'trade', 'partnership', 'startup', 'vanijya']
    },
    WEALTH_DHAN: {
      id: 'WEALTH_DHAN', labelHi: 'धन, आय एवं समृद्धि',
      anchors: { houses: [2, 11, 5, 9], primaryHouses: [2, 11], karakas: ['Ju', 'Ve'], vargas: ['D2', 'D9'] },
      synonyms: ['धन', 'पैसा', 'आय', 'कर्ज', 'दरिद्र', 'बचत', 'आर्थिक', 'लक्ष्मी', 'dhan', 'paisa', 'wealth', 'money', 'finance', 'income', 'debt', 'hora']
    },
    PROPERTY_VEHICLE: {
      id: 'PROPERTY_VEHICLE', labelHi: 'मकान, भूमि एवं वाहन',
      anchors: { houses: [4, 2, 11], primaryHouses: [4], karakas: ['Ma', 'Ve', 'Mo'], vargas: ['D4', 'D16'] },
      synonyms: ['मकान', 'भूमि', 'जमीन', 'घर', 'वाहन', 'गाड़ी', 'प्रॉपर्टी', 'संपत्ति', 'makan', 'bhumi', 'property', 'house', 'land', 'vehicle', 'car', 'chaturtha']
    },
    HEALTH: {
      id: 'HEALTH', labelHi: 'स्वास्थ्य एवं रोग',
      anchors: { houses: [6, 1, 8, 12], primaryHouses: [6, 1], karakas: ['Su', 'Mo', 'Sa'], vargas: ['D30'] },
      synonyms: ['स्वास्थ्य', 'रोग', 'बीमारी', 'इलाज', 'शल्यक्रिया', 'दुर्घटना', 'तनाव', 'swasthya', 'rog', 'bimari', 'health', 'disease', 'illness', 'medical', 'surgery']
    },
    FOREIGN_TRAVEL: {
      id: 'FOREIGN_TRAVEL', labelHi: 'विदेश यात्रा व प्रवास',
      anchors: { houses: [12, 9, 7, 3, 4], primaryHouses: [12, 9], karakas: ['Ra', 'Sa', 'Mo'], vargas: ['D9'] },
      synonyms: ['विदेश', 'प्रवास', 'वीजा', 'परदेश', 'videsh', 'visa', 'foreign', 'abroad', 'overseas', 'settlement', 'travel', 'immigration']
    },
    EDUCATION: {
      id: 'EDUCATION', labelHi: 'शिक्षा एवं विद्या',
      anchors: { houses: [4, 5, 9, 2], primaryHouses: [4, 5], karakas: ['Me', 'Ju'], vargas: ['D24'] },
      synonyms: ['शिक्षा', 'पढ़ाई', 'विद्या', 'परीक्षा', 'डिग्री', 'shiksha', 'padhai', 'vidya', 'education', 'study', 'exam', 'degree']
    },
    SPIRITUALITY: {
      id: 'SPIRITUALITY', labelHi: 'अध्यात्म एवं मोक्ष',
      anchors: { houses: [12, 9, 5, 8], primaryHouses: [12, 9], karakas: ['Ke', 'Ju', 'Sa'], vargas: ['D20'] },
      synonyms: ['अध्यात्म', 'मोक्ष', 'साधना', 'भक्ति', 'संन्यास', 'धर्म', 'ध्यान', 'मंत्र', 'adhyatma', 'moksha', 'spirituality', 'meditation', 'devotion']
    },
    LONGEVITY: {
      id: 'LONGEVITY', labelHi: 'आयु एवं मारक विचार',
      anchors: { houses: [8, 1, 3, 2, 7], primaryHouses: [8, 1], karakas: ['Sa'], vargas: ['D30'] },
      synonyms: ['आयु', 'दीर्घायु', 'अल्पायु', 'मृत्यु', 'मारक', 'अरिष्ट', 'aayu', 'ayu', 'longevity', 'lifespan', 'maraka', 'arishta']
    },
    LEGAL_LITIGATION: {
      id: 'LEGAL_LITIGATION', labelHi: 'मुकदमा, शत्रु एवं विवाद',
      anchors: { houses: [6, 8, 12, 7], primaryHouses: [6, 8], karakas: ['Ma', 'Sa', 'Ra'], vargas: ['D30'] },
      synonyms: ['मुकदमा', 'कोर्ट', 'कचहरी', 'कानूनी', 'शत्रु', 'विवाद', 'जेल', 'mukadma', 'court', 'legal', 'litigation', 'lawsuit', 'enemy', 'dispute']
    }
  };

  const STOPWORDS = new Set([
    'is', 'mein', 'me', 'ka', 'ki', 'ke', 'kaisa', 'kaisi', 'hai', 'hoga', 'hogi', 'kab', 'kya', 'aur', 'se', 'ko', 'par',
    'kundli', 'chart', 'planet', 'house', 'yoga', 'the', 'for', 'and', 'with', 'in', 'of', 'my', 'will',
    'कुंडली', 'में', 'का', 'की', 'के', 'कैसा', 'कैसी', 'है', 'होगा', 'होगी', 'कब', 'क्या', 'और', 'से', 'को', 'पर', 'ग्रह', 'भाव'
  ]);
  const POSITIVE_RE = /(शुभ|लाभ|उन्नति|सुख|वृद्धि|योग|सिद्धि|सफलता|प्राप्ति|धनी|राजयोग|बलवान|उच्च|भंग|परिहार|good|gain|success|prosper|auspicious)/i;
  const NEGATIVE_RE = /(बाधा|कष्ट|विलंब|देरी|हानि|नाश|पीड़ित|नीच|दोष|अभाव|कमी|संघर्ष|रोग|अशुभ|विच्छेद|delay|denial|loss|afflict|weak|debilitated|obstacle)/i;

  function norm(s) { return String(s || '').normalize('NFC').replace(/[\u200B-\u200D\uFEFF]/g, '').toLowerCase().trim(); }
  function tokenize(s) { return norm(s).split(/[\s,.;:!?/()[\]{}"'—–\-|।]+/).filter(t => t.length >= 2 && !STOPWORDS.has(t)); }
  function classifyBucket(sb) {
    const t = norm(sb);
    if (t.includes('bphs') || t.includes('parashara')) return 'bphs';
    if (t.includes('phaladeepika') || t.includes('फलदीपिका')) return 'phaladeepika';
    if (t.includes('premium') || t.includes('प्रीमियम')) return 'premium';
    return 'guruji';
  }
  function detectPolarity(text) {
    const pos = POSITIVE_RE.test(text);
    const neg = NEGATIVE_RE.test(text);
    if (pos && neg) return 'MIXED';
    if (pos) return 'PROMISE';
    if (neg) return 'AFFLICTION';
    return 'NEUTRAL';
  }
  function detectDomains(rawQuery) {
    const qNorm = norm(rawQuery);
    const matched = [];
    for (const [id, cfg] of Object.entries(DOMAIN_CONFIG)) {
      let hits = 0;
      for (const syn of cfg.synonyms) if (qNorm.includes(norm(syn))) hits++;
      if (hits > 0) matched.push({ id, hits });
    }
    matched.sort((a, b) => b.hits - a.hits);
    return matched.map(m => m.id);
  }

  function detectMissingEvidence(domainIds, chart) {
    const missing = [];
    const reqVargas = new Set();
    for (const dId of domainIds) (DOMAIN_CONFIG[dId]?.anchors?.vargas || []).forEach(v => reqVargas.add(v));
    if (!reqVargas.size) reqVargas.add('D9');
    for (const v of reqVargas) {
      if (!chart?.vargas?.[v]?.lagnaSignNum) {
        missing.push(`${v} वर्ग चार्ट अनुपलब्ध है — इस विषय का सूक्ष्म परीक्षण सीमित रहेगा।`);
      }
    }
    if (!chart?.shadbala) missing.push('षड्बल (Shadbala) डेटा अनुपलब्ध है — ग्रह बल का सटीक मापन सीमित है।');
    if (!chart?.vimshottari?.mahadashas?.length) missing.push('विंशोत्तरी दशा डेटा अनुपलब्ध है — फलित का समय निर्धारण सीमित है।');
    return missing;
  }

  function getActiveChartSignals(chart, domainIds) {
    const houses = new Set();
    const planets = new Set();
    const vargas = new Set();
    for (const dId of domainIds) {
      const a = DOMAIN_CONFIG[dId]?.anchors;
      if (!a) continue;
      a.primaryHouses.forEach(h => houses.add(h));
      a.karakas.forEach(p => planets.add(p));
      a.vargas.forEach(v => vargas.add(v));
    }
    const signLords = { 1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me', 7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju' };
    const asc = Number(chart?.lagna?.signNum);
    if (Number.isFinite(asc) && chart?.planets) {
      for (const h of houses) {
        const lord = signLords[((asc - 1 + (h - 1)) % 12) + 1];
        if (lord) planets.add(lord);
      }
    }
    return { houses, planets, vargas };
  }

  function evaluateSutraAgainstChart(sutra, signals, chart, missingPenalty = 0) {
    const reqP = Array.isArray(sutra.required_planets) ? sutra.required_planets : [];
    const reqH = Array.isArray(sutra.required_houses) ? sutra.required_houses.map(Number) : [];
    const checks = [];

    if (reqH.length) {
      const hitH = reqH.filter(h => signals.houses.has(h));
      checks.push({ labelHi: `भाव H${reqH.join(', H')}`, passed: hitH.length > 0, detailHi: hitH.length ? `भाव H${hitH.join(', H')} सक्रिय` : `अपेक्षित भाव H${reqH.join(', H')} विषय से मेल नहीं` });
    }
    if (reqP.length) {
      const hitP = reqP.filter(p => signals.planets.has(p));
      checks.push({ labelHi: `ग्रह ${reqP.join(', ')}`, passed: hitP.length > 0, detailHi: hitP.length ? `ग्रह ${hitP.join(', ')} संबंधित` : `अपेक्षित ग्रह ${reqP.join(', ')} अनुपस्थित` });
    }
    if (sutra.required_varga) {
      const okV = Boolean(chart?.vargas?.[sutra.required_varga]?.lagnaSignNum);
      checks.push({ labelHi: `वर्ग ${sutra.required_varga}`, passed: okV, detailHi: okV ? `${sutra.required_varga} वर्ग उपलब्ध` : `${sutra.required_varga} डेटा अनुपलब्ध` });
    }

    const total = checks.length;
    const matchedChecks = checks.filter(c => c.passed);
    const failedChecks = checks.filter(c => !c.passed);
    const ratio = total > 0 ? matchedChecks.length / total : 0.6;
    const curMd = chart?.vimshottari?.mahadashas?.find(m => Date.now() >= Date.parse(m.startUtc) && Date.now() <= Date.parse(m.endUtc));
    const dashaActive = Boolean(curMd && reqP.includes(curMd.lordCode));

    const score = Math.max(0, Math.min(100, Math.round(ratio * 75 + (dashaActive ? 15 : 0) + 10 - missingPenalty)));
    let status = 'NON_APPLICABLE';
    if (total === 0) status = 'PARTIAL_MATCH';
    else if (matchedChecks.length === total) status = 'FULL_MATCH';
    else if (matchedChecks.length > 0) status = 'PARTIAL_MATCH';

    const whyAppliesHi = status !== 'NON_APPLICABLE'
      ? `यह सूत्र लागू होता है क्योंकि ${matchedChecks.length ? matchedChecks.map(c => c.detailHi).join('; ') : 'शास्त्रीय सामान्य नियम विषय से मेल खाता है'}${dashaActive ? ` और वर्तमान ${curMd.lordHi || curMd.lordCode} दशा इसे सक्रिय कर रही है` : ''}।`
      : '';
    const whyNotAppliesHi = status === 'NON_APPLICABLE'
      ? `यह सूत्र लागू नहीं होता क्योंकि ${failedChecks.map(c => c.detailHi).join('; ') || 'आवश्यक ग्रह-भाव संयोजन नहीं मिला'}।`
      : '';

    return {
      status,
      score,
      confidencePct: status === 'NON_APPLICABLE' ? Math.min(35, score) : score,
      evidenceCoverage: { matched: matchedChecks.length, total, ratio: Number(ratio.toFixed(2)) },
      matched: matchedChecks.map(c => c.detailHi),
      missing: failedChecks.map(c => c.detailHi),
      whyAppliesHi,
      whyNotAppliesHi
    };
  }

  function buildClassicalComparison(buckets) {
    const keys = ['bphs', 'phaladeepika', 'guruji'];
    const labels = { bphs: 'BPHS', phaladeepika: 'फलदीपिका', guruji: 'गुरुजी परंपरा' };
    const summary = {};
    const activeStances = [];
    for (const k of keys) {
      const list = buckets[k]?.applicable || [];
      const pos = list.filter(x => x.polarity === 'PROMISE').length;
      const neg = list.filter(x => x.polarity === 'AFFLICTION').length;
      const stance = !list.length ? 'कोई लागू सूत्र नहीं' : (pos > neg ? 'अनुकूल प्रमुख' : (neg > pos ? 'सावधानी/बाधक' : 'मिश्रित'));
      if (list.length) activeStances.push(`${labels[k]}: ${stance} (${list.length})`);
      summary[k] = { label: labels[k], count: list.length, pos, neg, stance };
    }
    return {
      summaryHi: activeStances.length ? activeStances.join(' | ') : 'प्रमुख शास्त्रीय वर्गों में प्रत्यक्ष लागू सूत्र नहीं मिला।',
      byBook: summary
    };
  }

  function researchQuestion(rawQuery, chart, sutras = [], lessons = [], opts = {}) {
    const query = String(rawQuery || '').trim();
    if (!query) return { query: '', detectedDomains: [], buckets: {}, lessons: [], conflicting: [], missingEvidenceHi: [], classicalComparison: null, summary: null };

    const detectedDomains = detectDomains(query);
    const missingEvidenceHi = detectMissingEvidence(detectedDomains, chart);
    const missingPenalty = Math.min(18, missingEvidenceHi.length * 6);
    const qTokens = tokenize(query);
    const expandedTerms = new Set(qTokens);
    for (const dId of detectedDomains) DOMAIN_CONFIG[dId].synonyms.forEach(s => expandedTerms.add(norm(s)));

    const signals = getActiveChartSignals(chart, detectedDomains);
    const limitPerBucket = opts.limitPerBucket || 10;

    const buckets = {
      bphs:         { label: 'बृहत् पाराशर होरा शास्त्र (BPHS)', applicable: [], nonApplicable: [] },
      phaladeepika: { label: 'फलदीपिका (Phaladeepika)',           applicable: [], nonApplicable: [] },
      guruji:       { label: 'गुरुजी सूत्र एवं शिक्षा',            applicable: [], nonApplicable: [] },
      premium:      { label: 'प्रीमियम वैदिक सूत्र',               applicable: [], nonApplicable: [] }
    };
    const allApplicable = [];

    for (const s of sutras) {
      const hay = norm(`${s.original_sutra || ''} ${s.simple_hi || ''} ${s.detailed_meaning_hi || ''} ${s.category || ''} ${s.subtopic || ''}`);
      let rel = 0;
      for (const term of expandedTerms) if (term.length >= 2 && hay.includes(term)) rel += term.length >= 4 ? 15 : 8;
      if (rel < 15) continue;

      const bucketKey = classifyBucket(s.source_book);
      const evalRes = evaluateSutraAgainstChart(s, signals, chart, missingPenalty);
      const polarity = detectPolarity(`${s.simple_hi || ''} ${s.detailed_meaning_hi || ''}`);
      const item = {
        id: s.sutra_id || s.id,
        sourceBook: s.source_book || bucketKey,
        ref: s.adhyay_shloka || s.premium_class_ref || s.sutra_id || '',
        original: s.original_sutra || '',
        meaningHi: s.simple_hi || s.detailed_meaning_hi || '',
        detailedHi: s.detailed_meaning_hi || '',
        exceptions: s.exceptions || '',
        polarity,
        relevance: rel,
        confidencePct: evalRes.confidencePct,
        whyAppliesHi: evalRes.whyAppliesHi,
        whyNotAppliesHi: evalRes.whyNotAppliesHi,
        match: evalRes
      };

      if (evalRes.status === 'FULL_MATCH' || evalRes.status === 'PARTIAL_MATCH') {
        buckets[bucketKey].applicable.push(item);
        allApplicable.push(item);
      } else {
        buckets[bucketKey].nonApplicable.push(item);
      }
    }

    for (const b of Object.values(buckets)) {
      b.applicable.sort((a, b2) => (b2.confidencePct + b2.relevance) - (a.confidencePct + a.relevance));
      b.nonApplicable.sort((a, b2) => b2.relevance - a.relevance);
      b.applicable = b.applicable.slice(0, limitPerBucket);
      b.nonApplicable = b.nonApplicable.slice(0, 5);
    }

    const matchedLessons = [];
    for (const l of lessons) {
      const hay = norm(`${l.title_hi || ''} ${l.summary_hi || ''} ${(l.sutras_hi || []).join(' ')} ${l.planet || ''} ${l.house || ''}`);
      let rel = 0;
      for (const term of expandedTerms) if (term.length >= 2 && hay.includes(term)) rel += 12;
      if (rel >= 12) {
        matchedLessons.push({
          id: l.id, pathNumber: l.path_number || '', titleHi: l.title_hi || '',
          category: l.category || 'class', summaryHi: l.summary_hi || '',
          sutrasCount: Array.isArray(l.sutras_hi) ? l.sutras_hi.length : 0, ruleIds: l.rule_ids || [], relevance: rel
        });
      }
    }
    matchedLessons.sort((a, b) => b.relevance - a.relevance);

    const strongPos = allApplicable.filter(x => x.polarity === 'PROMISE' && x.confidencePct >= 40);
    const strongNeg = allApplicable.filter(x => x.polarity === 'AFFLICTION' && x.confidencePct >= 40);
    const hasConflict = strongPos.length > 0 && strongNeg.length > 0;
    const avgConf = allApplicable.length ? Math.round(allApplicable.reduce((s, x) => s + x.confidencePct, 0) / allApplicable.length) : 0;

    return {
      query,
      detectedDomains: detectedDomains.map(id => ({ id, labelHi: DOMAIN_CONFIG[id].labelHi })),
      chartSignals: signals,
      buckets,
      lessons: matchedLessons.slice(0, 8),
      conflicting: hasConflict ? [...strongPos.slice(0, 3), ...strongNeg.slice(0, 3)] : [],
      missingEvidenceHi,
      classicalComparison: buildClassicalComparison(buckets),
      summary: {
        totalApplicable: allApplicable.length,
        avgConfidencePct: avgConf,
        hasConflict,
        verdictHi: hasConflict
          ? `मिश्रित / विरोधाभासी संकेत (${strongPos.length} शुभ व ${strongNeg.length} बाधक सूत्र · औसत विश्वास ${avgConf}%)`
          : (strongPos.length > strongNeg.length ? `अनुकूल संकेत प्रमुख (${strongPos.length} शुभ सूत्र · औसत विश्वास ${avgConf}%)`
            : (strongNeg.length > 0 ? `सावधानी / बाधक संकेत (${strongNeg.length} नियम · औसत विश्वास ${avgConf}%)` : `सामान्य शास्त्रीय संदर्भ (${allApplicable.length} सूत्र)`))
      }
    };
  }

  global.SjkResearchEngine = { DOMAIN_CONFIG, detectDomains, detectMissingEvidence, researchQuestion };
})(typeof window !== 'undefined' ? window : globalThis);
