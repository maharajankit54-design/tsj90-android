'use strict';
/**
 * Shreeji Jyotish Kendra — Extended Life Domains & 20-Section Faladesh Standardizer
 * Production-ready Browser + Node UMD module exposing `window.SjkLifeDomainsExt` and `module.exports`.
 *
 * Implements:
 * - F55: `analyzeCareerChange(chart, gocharData)` — 10th/8th/12th links, 10L in Chara Rashi,
 *        active Dasha lord connection to 8th/10th/12th, Saturn/Rahu transit over 10th/10L.
 * - F63: `analyzeFamilyAndParents(chart)` — Father (9H/9L/Sun), Mother (4H/4L/Moon),
 *        Younger Siblings (3H/3L/Mars), Elder Siblings (11H/11L/Jupiter),
 *        Kutumba/Family (2H/2L), and D12 Dwadasamsa (provided or computed).
 * - F64: `analyzeSpirituality(chart)` — Dharma (9H), Moksha (12H), Purva Punya/Mantra (5H),
 *        Sadhana/Occult (8H), Jupiter & Ketu placements, and D20 Vimsamsa (provided or computed).
 * - Section 7: `formatTo20SectionFaladesh(faladeshResult, personalOverlay = null)` —
 *        Explicit 20-section structured consultation standard (`sections[1..20]`) with
 *        `isPersonallyEdited` boolean and `provenanceLabelHi` layer separation so manually
 *        edited conclusions are NEVER presented as untouched engine output.
 *
 * Design Guarantees:
 * - Zero mutation of input chart, gocharData, faladeshResult, or personalOverlay.
 * - Pure, zero-dependency UMD module compatible with Browser and Node.js.
 * - Never substitutes D1 when D12/D20 cannot be obtained or computed from degree data.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkLifeDomainsExt = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {

  // =========================================================================
  // 1. CANONICAL PARASHARI CONSTANTS
  // =========================================================================

  const MODULE_VERSION = '1.0.0';

  const SIGN_NAMES_HI = ['', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];
  const SIGN_NAMES_EN = ['', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const SIGN_LORDS = { 1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me', 7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju' };

  const MOVABLE_SIGNS = new Set([1, 4, 7, 10]); // Chara Rashi
  const FIXED_SIGNS = new Set([2, 5, 8, 11]);   // Sthira Rashi
  const DUAL_SIGNS = new Set([3, 6, 9, 12]);    // Dwiswabhava Rashi

  const PLANET_META = {
    Su: { code: 'Su', shortHi: 'सू', nameHi: 'सूर्य', nameEn: 'Sun', nature: 'cruel' },
    Mo: { code: 'Mo', shortHi: 'चं', nameHi: 'चन्द्र', nameEn: 'Moon', nature: 'benefic' },
    Ma: { code: 'Ma', shortHi: 'मं', nameHi: 'मंगल', nameEn: 'Mars', nature: 'malefic' },
    Me: { code: 'Me', shortHi: 'बु', nameHi: 'बुध', nameEn: 'Mercury', nature: 'benefic' },
    Ju: { code: 'Ju', shortHi: 'गु', nameHi: 'गुरु', nameEn: 'Jupiter', nature: 'benefic' },
    Ve: { code: 'Ve', shortHi: 'शु', nameHi: 'शुक्र', nameEn: 'Venus', nature: 'benefic' },
    Sa: { code: 'Sa', shortHi: 'श', nameHi: 'शनि', nameEn: 'Saturn', nature: 'malefic' },
    Ra: { code: 'Ra', shortHi: 'रा', nameHi: 'राहु', nameEn: 'Rahu', nature: 'malefic' },
    Ke: { code: 'Ke', shortHi: 'के', nameHi: 'केतु', nameEn: 'Ketu', nature: 'malefic' }
  };

  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const NATURAL_BENEFICS = new Set(['Ju', 'Ve', 'Me', 'Mo']);
  const NATURAL_MALEFICS = new Set(['Sa', 'Ma', 'Ra', 'Ke', 'Su']);

  const DRISHTI_OFFSETS = {
    Su: [7], Mo: [7], Me: [7], Ve: [7],
    Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10], Ra: [5, 7, 9], Ke: [5, 7, 9]
  };

  const EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8 };
  const DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2 };
  const OWN_SIGNS = { Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8] };
  const MOOLTRIKONA_SIGN = { Su: 5, Mo: 2, Ma: 1, Me: 6, Ju: 9, Ve: 7, Sa: 11 };

  const NATURAL_FRIENDS = {
    Su: ['Mo', 'Ma', 'Ju'],
    Mo: ['Su', 'Me'],
    Ma: ['Su', 'Mo', 'Ju'],
    Me: ['Su', 'Ve'],
    Ju: ['Su', 'Mo', 'Ma'],
    Ve: ['Me', 'Sa'],
    Sa: ['Me', 'Ve'],
    Ra: ['Me', 'Ve', 'Sa'],
    Ke: ['Ma', 'Ju', 'Ve']
  };
  const NATURAL_ENEMIES = {
    Su: ['Ve', 'Sa'],
    Mo: [],
    Ma: ['Me'],
    Me: ['Mo'],
    Ju: ['Me', 'Ve'],
    Ve: ['Su', 'Mo'],
    Sa: ['Su', 'Mo', 'Ma'],
    Ra: ['Su', 'Mo', 'Ma'],
    Ke: ['Su', 'Mo']
  };

  const DIGNITY_HI = {
    exalted: 'उच्च',
    mooltrikona: 'मूलत्रिकोण',
    own: 'स्वगृही',
    great_friend: 'अधिमित्र',
    friend: 'मित्र',
    neutral: 'सम',
    enemy: 'शत्रु',
    great_enemy: 'अधिशत्रु',
    debilitated: 'नीच'
  };

  const DIGNITY_SCORE = {
    exalted: 2,
    mooltrikona: 1.75,
    own: 1.5,
    great_friend: 1,
    friend: 0.75,
    neutral: 0,
    enemy: -0.75,
    great_enemy: -1.25,
    debilitated: -2
  };

  const KENDRAS = new Set([1, 4, 7, 10]);
  const TRIKONAS = new Set([1, 5, 9]);
  const DUSTHANAS = new Set([6, 8, 12]);
  const MOKSHA_HOUSES = new Set([4, 8, 12]);

  const EVIDENCE_LABELS = Object.freeze({
    STRONG: 'Strong supporting evidence',
    MODERATE: 'Moderate supporting evidence',
    WEAK: 'Weak supporting evidence',
    CONTRADICTORY: 'Contradictory evidence',
    INSUFFICIENT: 'Insufficient evidence'
  });

  const EVIDENCE_LABEL_HI = Object.freeze({
    'Strong supporting evidence': 'सबल सहायक प्रमाण (Strong supporting evidence)',
    'Moderate supporting evidence': 'मध्यम सहायक प्रमाण (Moderate supporting evidence)',
    'Weak supporting evidence': 'सीमित / दुर्बल सहायक प्रमाण (Weak supporting evidence)',
    'Contradictory evidence': 'मिश्रित / विरोधाभासी प्रमाण (Contradictory evidence)',
    'Insufficient evidence': 'अपर्याप्त डेटा / प्रमाण (Insufficient evidence)'
  });

  const PROVENANCE_LABELS = Object.freeze({
    ENGINE_UNTOUCHED: {
      code: 'software_interpretation',
      labelHi: 'सॉफ्टवेयर-जनित मूल फलादेश (Untouched Engine Output — कोई व्यक्तिगत संपादन नहीं)'
    },
    PERSONALLY_EDITED: {
      code: 'user_modified_interpretation',
      labelHi: 'व्यक्तिगत रूप से संपादित फलादेश (Manually Edited by Astrologer — मूल इंजन आउटपुट से पृथक)'
    }
  });

  const SECTION_20_SCHEMA = Object.freeze([
    { number: 1, key: 'questionInterpretation', titleEn: 'Question interpretation', titleHi: '1. प्रश्न का अभिप्राय एवं विषय निर्धारण' },
    { number: 2, key: 'relevantHouses', titleEn: 'Relevant houses', titleHi: '2. संबंधित भाव विश्लेषण' },
    { number: 3, key: 'relevantHouseLords', titleEn: 'Relevant house lords', titleHi: '3. संबंधित भावेश स्थिति एवं बल' },
    { number: 4, key: 'relevantKarakas', titleEn: 'Relevant karakas', titleHi: '4. संबंधित नैसर्गिक कारक' },
    { number: 5, key: 'relevantPlanetaryPlacements', titleEn: 'Relevant planetary placements', titleHi: '5. संबंधित ग्रह स्थिति एवं युति-दृष्टि' },
    { number: 6, key: 'd1Analysis', titleEn: 'D1 analysis', titleHi: '6. जन्म लग्न कुंडली (D1) विश्लेषण' },
    { number: 7, key: 'primaryVargaAnalysis', titleEn: 'Primary Varga/D9 analysis', titleHi: '7. प्रमुख वर्ग कुंडली / नवमांश (D9) विश्लेषण' },
    { number: 8, key: 'planetaryStrength', titleEn: 'Planetary strength', titleHi: '8. ग्रह बल एवं अवस्था (Shadbala / Dignity)' },
    { number: 9, key: 'relevantYogas', titleEn: 'Relevant yogas', titleHi: '9. संबंधित योग एवं विशिष्ट ग्रह विन्यास' },
    { number: 10, key: 'relevantClassicalRules', titleEn: 'Relevant classical rules', titleHi: '10. संबंधित शास्त्रीय सूत्र एवं संदर्भ' },
    { number: 11, key: 'applicableConditions', titleEn: 'Applicable conditions', titleHi: '11. लागू होने की शर्तें (Applicable Conditions)' },
    { number: 12, key: 'exceptions', titleEn: 'Exceptions', titleHi: '12. अपवाद, अस्वीकृत सूत्र एवं दोष-परिहार' },
    { number: 13, key: 'supportingIndications', titleEn: 'Supporting indications', titleHi: '13. सहायक / अनुकूल संकेत' },
    { number: 14, key: 'opposingIndications', titleEn: 'Opposing indications', titleHi: '14. बाधक / सावधानी संकेत' },
    { number: 15, key: 'dashaAnalysis', titleEn: 'Dasha analysis', titleHi: '15. विंशोत्तरी दशा विश्लेषण' },
    { number: 16, key: 'gocharAnalysis', titleEn: 'Gochar analysis', titleHi: '16. गोचर (Transit) विश्लेषण' },
    { number: 17, key: 'possibleTimePeriods', titleEn: 'Possible time periods', titleHi: '17. संभावित समयावधि (Possible Time Periods)' },
    { number: 18, key: 'evidenceLevel', titleEn: 'Evidence level', titleHi: '18. प्रमाण स्तर एवं पारदर्शी भार' },
    { number: 19, key: 'detailedReasoning', titleEn: 'Detailed reasoning', titleHi: '19. विस्तृत ज्योतिषीय तर्क एवं विरोधाभास विवेचन' },
    { number: 20, key: 'finalEditableFaladesh', titleEn: 'Final editable Faladesh', titleHi: '20. अंतिम संपादन योग्य फलादेश' }
  ]);

  // =========================================================================
  // 2. INTERNAL ASTROLOGICAL HELPERS (PURE & NON-MUTATING)
  // =========================================================================

  function houseFrom(baseSign, targetSign) {
    const b = Number(baseSign);
    const t = Number(targetSign);
    if (!Number.isFinite(b) || !Number.isFinite(t) || b < 1 || b > 12 || t < 1 || t > 12) return null;
    return ((t - b + 12) % 12) + 1;
  }

  function signForHouse(ascSign, houseNum) {
    const a = Number(ascSign);
    const h = Number(houseNum);
    if (!Number.isFinite(a) || !Number.isFinite(h)) return null;
    return ((a - 1 + (h - 1)) % 12) + 1;
  }

  function getRuledHouses(ascSign, planetCode) {
    const a = Number(ascSign);
    if (!Number.isFinite(a) || a < 1 || a > 12) return [];
    const owned = [];
    for (let h = 1; h <= 12; h++) {
      if (SIGN_LORDS[signForHouse(a, h)] === planetCode) owned.push(h);
    }
    return owned;
  }

  function getAspectsCast(houseNum, planetCode) {
    const h = Number(houseNum);
    if (!Number.isFinite(h) || h < 1 || h > 12) return [];
    return (DRISHTI_OFFSETS[planetCode] || [7]).map(off => ((h - 1 + (off - 1)) % 12) + 1);
  }

  function getSignModality(signNum) {
    const s = Number(signNum);
    if (MOVABLE_SIGNS.has(s)) return { code: 'movable', nameHi: 'चर राशि (Chara Rashi)', nameEn: 'Movable' };
    if (FIXED_SIGNS.has(s)) return { code: 'fixed', nameHi: 'स्थिर राशि (Sthira Rashi)', nameEn: 'Fixed' };
    if (DUAL_SIGNS.has(s)) return { code: 'dual', nameHi: 'द्विस्वभाव राशि (Dwiswabhava Rashi)', nameEn: 'Dual' };
    return { code: 'unknown', nameHi: 'अज्ञात', nameEn: 'Unknown' };
  }

  function resolveDignity(planetCode, signNum, rawDignity) {
    if (rawDignity && typeof rawDignity === 'object' && rawDignity.code && DIGNITY_HI[rawDignity.code]) {
      return {
        code: rawDignity.code,
        labelHi: rawDignity.labelHi || DIGNITY_HI[rawDignity.code],
        score: DIGNITY_SCORE[rawDignity.code] ?? 0
      };
    }
    if (typeof rawDignity === 'string' && DIGNITY_HI[rawDignity]) {
      return { code: rawDignity, labelHi: DIGNITY_HI[rawDignity], score: DIGNITY_SCORE[rawDignity] ?? 0 };
    }
    const s = Number(signNum);
    if (!Number.isFinite(s) || !PLANET_META[planetCode]) {
      return { code: 'neutral', labelHi: 'सम', score: 0 };
    }
    if (EXALT_SIGN[planetCode] === s) return { code: 'exalted', labelHi: 'उच्च', score: DIGNITY_SCORE.exalted };
    if (DEBIL_SIGN[planetCode] === s) return { code: 'debilitated', labelHi: 'नीच', score: DIGNITY_SCORE.debilitated };
    if (MOOLTRIKONA_SIGN[planetCode] === s) return { code: 'mooltrikona', labelHi: 'मूलत्रिकोण', score: DIGNITY_SCORE.mooltrikona };
    if ((OWN_SIGNS[planetCode] || []).includes(s)) return { code: 'own', labelHi: 'स्वगृही', score: DIGNITY_SCORE.own };
    const signLord = SIGN_LORDS[s];
    if ((NATURAL_FRIENDS[planetCode] || []).includes(signLord)) return { code: 'friend', labelHi: 'मित्र', score: DIGNITY_SCORE.friend };
    if ((NATURAL_ENEMIES[planetCode] || []).includes(signLord)) return { code: 'enemy', labelHi: 'शत्रु', score: DIGNITY_SCORE.enemy };
    return { code: 'neutral', labelHi: 'सम', score: 0 };
  }

  function extractDegreeInSign(obj) {
    if (!obj || typeof obj !== 'object') return null;
    const direct = obj.signDegree ?? obj.degreeInSign ?? obj.degInSign ?? obj.deg;
    if (direct !== undefined && direct !== null && Number.isFinite(Number(direct))) {
      const val = Number(direct);
      if (val >= 0 && val < 30) return val;
      if (val >= 0 && val <= 360) return ((val % 30) + 30) % 30;
    }
    const lon = obj.longitude ?? obj.lon ?? obj.siderealLongitude;
    if (lon !== undefined && lon !== null && Number.isFinite(Number(lon))) {
      return ((Number(lon) % 30) + 30) % 30;
    }
    return null;
  }

  function extractSignNum(obj) {
    if (!obj || typeof obj !== 'object') return null;
    if (Number.isFinite(Number(obj.signNum)) && Number(obj.signNum) >= 1 && Number(obj.signNum) <= 12) {
      return Number(obj.signNum);
    }
    const lon = obj.longitude ?? obj.lon ?? obj.siderealLongitude;
    if (lon !== undefined && lon !== null && Number.isFinite(Number(lon))) {
      const norm = ((Number(lon) % 360) + 360) % 360;
      return Math.floor(norm / 30) + 1;
    }
    return null;
  }

  /**
   * Exact Parashara D12 (Dwadasamsa) & D20 (Vimsamsa) sign computation,
   * matching `src/engine/vedic-engine.js` and `src/ui/sjk-varga-strength.js`.
   */
  function calcVargaSign(signNum, degInSign, vargaCode) {
    const s = Number(signNum);
    const d = Number(degInSign);
    if (!Number.isFinite(s) || s < 1 || s > 12 || !Number.isFinite(d)) return null;
    const clamped = Math.max(0, Math.min(29.999999, d));
    const s0 = s - 1;
    if (vargaCode === 'D12') {
      const part = Math.floor(clamped / 2.5); // 0..11
      return ((s0 + part) % 12) + 1;
    }
    if (vargaCode === 'D20') {
      const part = Math.floor(clamped / 1.5); // 0..19
      const start = [0, 8, 4][s0 % 3]; // Movable->Aries(0), Fixed->Sagittarius(8), Dual->Leo(4)
      return ((start + part) % 12) + 1;
    }
    return null;
  }

  function extractChartSnapshot(chart) {
    if (!chart || !chart.lagna || !chart.planets) return null;
    const ascSign = extractSignNum(chart.lagna);
    if (!ascSign) return null;
    const ascDeg = extractDegreeInSign(chart.lagna);

    const planets = {};
    const houseOccupants = {};
    for (let h = 1; h <= 12; h++) houseOccupants[h] = [];

    for (const code of PLANET_CODES_9) {
      const raw = chart.planets[code];
      if (!raw) continue;
      const signNum = extractSignNum(raw);
      if (!signNum) continue;
      const house = Number(raw.houseNumber) || houseFrom(ascSign, signNum);
      const degInSign = extractDegreeInSign(raw);
      houseOccupants[house].push(code);

      planets[code] = {
        code,
        nameHi: PLANET_META[code].nameHi,
        nameEn: PLANET_META[code].nameEn,
        signNum,
        signHi: raw.signHi || SIGN_NAMES_HI[signNum],
        signEn: SIGN_NAMES_EN[signNum],
        degInSign,
        house,
        lordship: getRuledHouses(ascSign, code),
        dignity: resolveDignity(code, signNum, raw.dignity),
        retrograde: Boolean(raw.retrograde),
        combust: Boolean(raw.combust),
        aspects: getAspectsCast(house, code),
        isNaturalBenefic: NATURAL_BENEFICS.has(code),
        isNaturalMalefic: NATURAL_MALEFICS.has(code),
        modality: getSignModality(signNum)
      };
    }

    for (const code of Object.keys(planets)) {
      const p = planets[code];
      p.conjuncts = (houseOccupants[p.house] || []).filter(c => c !== code);
    }

    const houses = {};
    for (let h = 1; h <= 12; h++) {
      const sNum = signForHouse(ascSign, h);
      const lordCode = SIGN_LORDS[sNum];
      const occupants = houseOccupants[h] || [];
      const aspectedBy = Object.values(planets).filter(p => p.aspects.includes(h)).map(p => p.code);
      houses[h] = {
        house: h,
        signNum: sNum,
        signHi: SIGN_NAMES_HI[sNum],
        signEn: SIGN_NAMES_EN[sNum],
        modality: getSignModality(sNum),
        lordCode,
        lordHi: PLANET_META[lordCode]?.nameHi || lordCode,
        occupants,
        aspectedBy
      };
    }

    return {
      ascSign,
      ascSignHi: chart.lagna.signHi || SIGN_NAMES_HI[ascSign],
      ascDeg,
      moonSign: planets.Mo ? planets.Mo.signNum : null,
      planets,
      houses
    };
  }

  /**
   * Extract or compute a divisional chart (D12 or D20).
   * Never substitutes D1 if degree data is absent.
   */
  function getOrComputeVarga(chart, snap, vargaCode) {
    const existing = chart?.vargas?.[vargaCode] || chart?.divisionalCharts?.[vargaCode] || null;
    if (existing && existing.planets) {
      const vAscSign = extractSignNum(existing.lagna) || Number(existing.lagnaSignNum) || null;
      const vPlanets = {};
      for (const code of PLANET_CODES_9) {
        const p = existing.planets[code];
        const sNum = extractSignNum(p);
        if (!sNum) continue;
        vPlanets[code] = {
          code,
          nameHi: PLANET_META[code].nameHi,
          signNum: sNum,
          signHi: SIGN_NAMES_HI[sNum],
          house: vAscSign ? houseFrom(vAscSign, sNum) : (Number(p.houseNumber) || null),
          dignity: resolveDignity(code, sNum)
        };
      }
      if (Object.keys(vPlanets).length > 0) {
        return {
          available: true,
          source: 'provided',
          vargaCode,
          lagnaSignNum: vAscSign,
          lagnaSignHi: vAscSign ? SIGN_NAMES_HI[vAscSign] : 'अज्ञात',
          planets: vPlanets
        };
      }
    }

    // Attempt exact Parashara computation from degree-in-sign or longitude
    const vAscSign = (snap.ascDeg !== null) ? calcVargaSign(snap.ascSign, snap.ascDeg, vargaCode) : null;
    const vPlanets = {};
    let computedCount = 0;
    for (const code of PLANET_CODES_9) {
      const p = snap.planets[code];
      if (!p || p.degInSign === null) continue;
      const vSign = calcVargaSign(p.signNum, p.degInSign, vargaCode);
      if (!vSign) continue;
      computedCount++;
      vPlanets[code] = {
        code,
        nameHi: p.nameHi,
        signNum: vSign,
        signHi: SIGN_NAMES_HI[vSign],
        house: vAscSign ? houseFrom(vAscSign, vSign) : null,
        dignity: resolveDignity(code, vSign)
      };
    }

    if (computedCount > 0) {
      return {
        available: true,
        source: 'computed',
        vargaCode,
        lagnaSignNum: vAscSign,
        lagnaSignHi: vAscSign ? SIGN_NAMES_HI[vAscSign] : 'अज्ञात (लग्न अंश अनुपलब्ध)',
        planets: vPlanets
      };
    }

    return {
      available: false,
      source: 'unavailable',
      vargaCode,
      lagnaSignNum: null,
      lagnaSignHi: null,
      planets: {}
    };
  }

  function classifyEvidence(supportingWeight, opposingWeight, hasCoreData) {
    if (!hasCoreData) {
      return {
        evidenceLabel: EVIDENCE_LABELS.INSUFFICIENT,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.INSUFFICIENT]
      };
    }
    const sup = Math.max(0, supportingWeight);
    const opp = Math.max(0, opposingWeight);
    const total = sup + opp;
    if (total === 0) {
      return {
        evidenceLabel: EVIDENCE_LABELS.WEAK,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.WEAK]
      };
    }
    if (sup >= 2.0 && opp >= 2.0 && Math.abs(sup - opp) <= 1.2) {
      return {
        evidenceLabel: EVIDENCE_LABELS.CONTRADICTORY,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.CONTRADICTORY]
      };
    }
    if (sup >= 4.0 && sup > opp * 1.45) {
      return {
        evidenceLabel: EVIDENCE_LABELS.STRONG,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.STRONG]
      };
    }
    if (sup >= 2.0 && sup >= opp) {
      return {
        evidenceLabel: EVIDENCE_LABELS.MODERATE,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.MODERATE]
      };
    }
    if (opp > sup && sup >= 1.5) {
      return {
        evidenceLabel: EVIDENCE_LABELS.CONTRADICTORY,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.CONTRADICTORY]
      };
    }
    return {
      evidenceLabel: EVIDENCE_LABELS.WEAK,
      evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.WEAK]
    };
  }

  function evaluateHouseBasic(houseNum, snap) {
    const h = snap.houses[houseNum];
    if (!h) return null;
    const lord = snap.planets[h.lordCode] || null;
    const beneficOcc = h.occupants.filter(c => NATURAL_BENEFICS.has(c));
    const maleficOcc = h.occupants.filter(c => NATURAL_MALEFICS.has(c));
    const beneficAsp = h.aspectedBy.filter(c => NATURAL_BENEFICS.has(c));
    const maleficAsp = h.aspectedBy.filter(c => NATURAL_MALEFICS.has(c));

    let score = 0;
    const notesHi = [];

    if (beneficOcc.length) {
      score += 0.9 * beneficOcc.length;
      notesHi.push(`भाव H${houseNum} (${h.signHi}) में शुभ ग्रह ${beneficOcc.map(c => PLANET_META[c].nameHi).join(', ')} स्थित`);
    }
    if (maleficOcc.length) {
      score -= 0.7 * maleficOcc.length;
      notesHi.push(`भाव H${houseNum} में क्रूर/पाप ग्रह ${maleficOcc.map(c => PLANET_META[c].nameHi).join(', ')} की उपस्थिति`);
    }
    if (beneficAsp.length) {
      score += 0.55 * beneficAsp.length;
      notesHi.push(`शुभ दृष्टि: ${beneficAsp.map(c => PLANET_META[c].nameHi).join(', ')}`);
    }
    if (maleficAsp.length) {
      score -= 0.45 * maleficAsp.length;
      notesHi.push(`पाप/क्रूर दृष्टि: ${maleficAsp.map(c => PLANET_META[c].nameHi).join(', ')}`);
    }
    if (!h.occupants.length && !h.aspectedBy.length) {
      notesHi.push(`भाव H${houseNum} (${h.signHi}) रिक्त व अप्रभावित है — फल मुख्यतः भावेश ${h.lordHi} पर निर्भर`);
    }

    let lordScore = 0;
    const lordNotesHi = [];
    if (lord) {
      lordScore += lord.dignity.score * 0.6;
      lordNotesHi.push(`भावेश ${lord.nameHi} भाव H${lord.house} (${lord.signHi}, ${lord.dignity.labelHi}) में स्थित`);
      if (KENDRAS.has(lord.house) || TRIKONAS.has(lord.house)) {
        lordScore += 0.9;
        lordNotesHi.push(`केंद्र/त्रिकोण (H${lord.house}) में शुभ स्थिति`);
      } else if (DUSTHANAS.has(lord.house) && lord.house !== houseNum) {
        lordScore -= 0.9;
        lordNotesHi.push(`दुस्थान (H${lord.house}) में स्थिति से संघर्ष/विलंब संकेत`);
      }
      if (lord.combust) {
        lordScore -= 0.6;
        lordNotesHi.push('सूर्य से अस्त होने के कारण बल में कमी');
      }
      if (lord.retrograde) {
        lordNotesHi.push('वक्री अवस्था (चेष्टा बल वृद्धि, किंतु फल में पुनरावृत्ति)');
      }
    }

    const combined = Number((score + lordScore).toFixed(2));
    const signal = combined >= 0.6 ? 'supporting' : (combined <= -0.6 ? 'opposing' : 'mixed');
    return {
      house: houseNum,
      signNum: h.signNum,
      signHi: h.signHi,
      lordCode: h.lordCode,
      lordHi: h.lordHi,
      lordHouse: lord ? lord.house : null,
      lordSignHi: lord ? lord.signHi : null,
      lordDignityHi: lord ? lord.dignity.labelHi : null,
      occupants: h.occupants.slice(),
      aspectedBy: h.aspectedBy.slice(),
      score: combined,
      signal,
      notesHi,
      lordNotesHi
    };
  }

  function evaluateKarakaBasic(karakaCode, labelHi, snap) {
    const p = snap.planets[karakaCode];
    if (!p) {
      return {
        code: karakaCode,
        nameHi: PLANET_META[karakaCode]?.nameHi || karakaCode,
        available: false,
        signal: 'missing',
        score: 0,
        notesHi: [`कारक ${PLANET_META[karakaCode]?.nameHi || karakaCode} की स्थिति उपलब्ध नहीं।`]
      };
    }
    let score = p.dignity.score * 0.65;
    const notesHi = [`${labelHi} ${p.nameHi} भाव H${p.house} (${p.signHi}, ${p.dignity.labelHi}) में स्थित`];
    if (KENDRAS.has(p.house) || TRIKONAS.has(p.house)) {
      score += 0.7;
      notesHi.push(`केंद्र/त्रिकोण (H${p.house}) में बलवान स्थिति`);
    } else if (DUSTHANAS.has(p.house)) {
      score -= 0.65;
      notesHi.push(`दुस्थान H${p.house} में स्थिति — सावधानी/संघर्ष संकेत`);
    }
    if (p.combust) {
      score -= 0.6;
      notesHi.push('अस्त (Combust) अवस्था');
    }
    const beneficsConj = p.conjuncts.filter(c => NATURAL_BENEFICS.has(c));
    const maleficsConj = p.conjuncts.filter(c => NATURAL_MALEFICS.has(c));
    if (beneficsConj.length) {
      score += 0.45;
      notesHi.push(`शुभ युति: ${beneficsConj.map(c => PLANET_META[c].nameHi).join(', ')}`);
    }
    if (maleficsConj.length) {
      score -= 0.45;
      notesHi.push(`पाप/क्रूर युति: ${maleficsConj.map(c => PLANET_META[c].nameHi).join(', ')}`);
    }
    const finalScore = Number(score.toFixed(2));
    const signal = finalScore >= 0.5 ? 'supporting' : (finalScore <= -0.5 ? 'opposing' : 'mixed');
    return {
      code: karakaCode,
      nameHi: p.nameHi,
      available: true,
      house: p.house,
      signNum: p.signNum,
      signHi: p.signHi,
      dignity: p.dignity,
      retrograde: p.retrograde,
      combust: p.combust,
      conjuncts: p.conjuncts.slice(),
      score: finalScore,
      signal,
      notesHi
    };
  }

  function extractActiveDasha(chart, referenceDate) {
    const nowMs = referenceDate ? Date.parse(referenceDate) : Date.now();
    // 1. Standard vimshottari.mahadashas or dasha.mahadashas
    const mds = chart?.vimshottari?.mahadashas || chart?.dasha?.mahadashas || null;
    if (Array.isArray(mds) && mds.length) {
      const curMd = mds.find(m => nowMs >= Date.parse(m.startUtc) && nowMs <= Date.parse(m.endUtc)) || null;
      if (curMd) {
        const curAd = Array.isArray(curMd.antardashas)
          ? curMd.antardashas.find(a => nowMs >= Date.parse(a.startUtc) && nowMs <= Date.parse(a.endUtc)) || null
          : null;
        const curPd = Array.isArray(curAd?.pratyantardashas)
          ? curAd.pratyantardashas.find(p => nowMs >= Date.parse(p.startUtc) && nowMs <= Date.parse(p.endUtc)) || null
          : null;
        return {
          available: true,
          md: { lordCode: curMd.lordCode, startUtc: curMd.startUtc || null, endUtc: curMd.endUtc || null },
          ad: curAd ? { lordCode: curAd.lordCode, startUtc: curAd.startUtc || null, endUtc: curAd.endUtc || null } : null,
          pd: curPd ? { lordCode: curPd.lordCode, startUtc: curPd.startUtc || null, endUtc: curPd.endUtc || null } : null
        };
      }
    }
    // 2. Direct currentDasha / dasha.current shortcut object
    const direct = chart?.currentDasha || chart?.dasha?.current || chart?.vimshottari?.current || null;
    if (direct && (direct.md || direct.mahadasha)) {
      const mdCode = typeof direct.md === 'string' ? direct.md : (direct.md?.lordCode || direct.mahadasha?.lordCode || direct.mahadasha);
      const adCode = typeof direct.ad === 'string' ? direct.ad : (direct.ad?.lordCode || direct.antardasha?.lordCode || direct.antardasha || null);
      const pdCode = typeof direct.pd === 'string' ? direct.pd : (direct.pd?.lordCode || direct.pratyantardasha?.lordCode || direct.pratyantardasha || null);
      if (mdCode && PLANET_META[mdCode]) {
        return {
          available: true,
          md: { lordCode: mdCode, startUtc: direct.md?.startUtc || null, endUtc: direct.md?.endUtc || null },
          ad: adCode && PLANET_META[adCode] ? { lordCode: adCode, startUtc: direct.ad?.startUtc || null, endUtc: direct.ad?.endUtc || null } : null,
          pd: pdCode && PLANET_META[pdCode] ? { lordCode: pdCode, startUtc: direct.pd?.startUtc || null, endUtc: direct.pd?.endUtc || null } : null
        };
      }
    }
    return { available: false, md: null, ad: null, pd: null };
  }

  // =========================================================================
  // 3. F55 — CAREER CHANGE INDICATORS: analyzeCareerChange(chart, gocharData)
  // =========================================================================

  function analyzeCareerChange(chart, gocharData = null, options = {}) {
    const snap = extractChartSnapshot(chart);
    if (!snap) {
      return {
        ok: false,
        featureId: 'F55',
        titleHi: 'करियर परिवर्तन एवं स्थानांतरण संकेत (Career Change Indicators)',
        titleEn: 'Career Change Indicators',
        supportingFactors: [],
        opposingFactors: [],
        evidenceLabel: EVIDENCE_LABELS.INSUFFICIENT,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.INSUFFICIENT],
        changeInclinationHi: 'अनिर्णीत (अपर्याप्त कुंडली डेटा)',
        reasoningHi: 'वैध जन्म कुंडली (लग्न एवं ग्रह स्थिति) डेटा अनुपलब्ध होने के कारण करियर परिवर्तन का विश्लेषण संभव नहीं है।',
        missingDataHi: ['वैध जन्म कुंडली डेटा अनुपलब्ध है।']
      };
    }

    const h10 = snap.houses[10];
    const h8 = snap.houses[8];
    const h12 = snap.houses[12];
    const lord10 = snap.planets[h10.lordCode] || null;
    const lord8 = snap.planets[h8.lordCode] || null;
    const lord12 = snap.planets[h12.lordCode] || null;

    const supportingFactors = [];
    const opposingFactors = [];
    const missingDataHi = [];
    let supWeight = 0;
    let oppWeight = 0;

    function addSupport(code, category, weight, textHi) {
      supWeight += weight;
      supportingFactors.push({ code, category, weight, textHi });
    }
    function addOppose(code, category, weight, textHi) {
      oppWeight += weight;
      opposingFactors.push({ code, category, weight, textHi });
    }

    // --- Pillar A: 10th / 8th / 12th House & Lord Links ---
    const linksDetected = [];
    if (lord10) {
      if (lord10.house === 8) {
        linksDetected.push('10L_in_8H');
        addSupport('10L_IN_8H', 'house_lord_link', 1.8,
          `दशमेश ${lord10.nameHi} अष्टम भाव (H8 — आकस्मिक परिवर्तन/रूपांतरण) में स्थित है, जो करियर में अचानक बदलाव या क्षेत्र परिवर्तन का प्रमुख संकेत है।`);
      } else if (lord10.house === 12) {
        linksDetected.push('10L_in_12H');
        addSupport('10L_IN_12H', 'house_lord_link', 1.6,
          `दशमेश ${lord10.nameHi} द्वादश भाव (H12 — स्थानांतरण/विदेश/वर्तमान पद त्याग) में स्थित है, जो कार्यस्थल परिवर्तन या दूरस्थ स्थानांतरण को दर्शाता है।`);
      } else if (lord10.house === 3) {
        linksDetected.push('10L_in_3H');
        addSupport('10L_IN_3H', 'house_lord_link', 1.0,
          `दशमेश ${lord10.nameHi} तृतीय भाव (H3 — यात्रा/लघु स्थानांतरण/नई पहल) में स्थित है, जो भूमिका परिवर्तन में सहायक है।`);
      } else if (lord10.house === 10 && ['own', 'mooltrikona', 'exalted'].includes(lord10.dignity.code)) {
        addOppose('10L_STRONG_IN_10H', 'house_lord_link', 1.6,
          `दशमेश ${lord10.nameHi} दशम भाव में ही ${lord10.dignity.labelHi} है — यह वर्तमान करियर में दृढ़ स्थिरता और निरंतरता का प्रबल संकेत है।`);
      } else if (KENDRAS.has(lord10.house) || TRIKONAS.has(lord10.house)) {
        addOppose('10L_IN_KENDRA_TRIKONA', 'house_lord_link', 0.9,
          `दशमेश ${lord10.nameHi} केंद्र/त्रिकोण (H${lord10.house}) में स्थित होकर कार्यक्षेत्र को आधारभूत स्थिरता प्रदान करता है।`);
      }

      if (lord8 && lord8.code !== lord10.code) {
        if (lord8.house === 10) {
          linksDetected.push('8L_in_10H');
          addSupport('8L_IN_10H', 'house_lord_link', 1.5,
            `अष्टमेश ${lord8.nameHi} दशम भाव (H10) में स्थित है — कार्यक्षेत्र में आकस्मिक उतार-चढ़ाव व परिवर्तन की प्रबल संभावना।`);
        }
        if (lord10.house === lord8.house) {
          linksDetected.push('10L_8L_conjunct');
          addSupport('10L_8L_CONJUNCT', 'house_lord_link', 1.4,
            `दशमेश ${lord10.nameHi} और अष्टमेश ${lord8.nameHi} की भाव H${lord10.house} में युति करियर में निर्णायक मोड़ लाती है।`);
        } else if (lord10.aspects.includes(lord8.house) && lord8.aspects.includes(lord10.house)) {
          linksDetected.push('10L_8L_mutual_aspect');
          addSupport('10L_8L_MUTUAL_ASPECT', 'house_lord_link', 1.1,
            `दशमेश ${lord10.nameHi} व अष्टमेश ${lord8.nameHi} का परस्पर दृष्टि संबंध कार्य परिवर्तन को प्रेरित करता है।`);
        }
        if (lord10.house === 8 && lord8.house === 10) {
          linksDetected.push('10L_8L_parivartana');
          addSupport('10L_8L_PARIVARTANA', 'house_lord_link', 1.6,
            `दशमेश ${lord10.nameHi} और अष्टमेश ${lord8.nameHi} के बीच राशि परिवर्तन योग करियर में बड़े रूपांतरण का सूचक है।`);
        }
      }

      if (lord12 && lord12.code !== lord10.code) {
        if (lord12.house === 10) {
          linksDetected.push('12L_in_10H');
          addSupport('12L_IN_10H', 'house_lord_link', 1.4,
            `द्वादशेश ${lord12.nameHi} दशम भाव (H10) में स्थित है — स्थान परिवर्तन, बहुराष्ट्रीय संस्था या नई कार्य-दिशा के संकेत।`);
        }
        if (lord10.house === lord12.house) {
          linksDetected.push('10L_12L_conjunct');
          addSupport('10L_12L_CONJUNCT', 'house_lord_link', 1.3,
            `दशमेश ${lord10.nameHi} और द्वादशेश ${lord12.nameHi} की युति (H${lord10.house}) नौकरी बदलने या स्थानांतरण का स्पष्ट योग बनाती है।`);
        } else if (lord10.aspects.includes(lord12.house) && lord12.aspects.includes(lord10.house)) {
          linksDetected.push('10L_12L_mutual_aspect');
          addSupport('10L_12L_MUTUAL_ASPECT', 'house_lord_link', 1.0,
            `दशमेश ${lord10.nameHi} व द्वादशेश ${lord12.nameHi} का परस्पर दृष्टि संबंध कार्यक्षेत्र बदलाव का सहायक संकेत है।`);
        }
        if (lord10.house === 12 && lord12.house === 10) {
          linksDetected.push('10L_12L_parivartana');
          addSupport('10L_12L_PARIVARTANA', 'house_lord_link', 1.5,
            `दशमेश ${lord10.nameHi} व द्वादशेश ${lord12.nameHi} का परिवर्तन योग स्थानांतरण व करियर दिशा परिवर्तन दर्शाता है।`);
        }
      }
    }

    // Rahu/Ketu in 10th vs Jupiter stabilizing 10th
    if (h10.occupants.includes('Ra') || h10.occupants.includes('Ke')) {
      const nodeNames = h10.occupants.filter(c => c === 'Ra' || c === 'Ke').map(c => PLANET_META[c].nameHi).join('/');
      linksDetected.push('node_in_10H');
      addSupport('NODE_IN_10H', 'house_lord_link', 1.2,
        `दशम भाव में ${nodeNames} की स्थिति अपरंपरागत कार्यक्षेत्र अथवा आकस्मिक करियर परिवर्तन की प्रवृत्ति बढ़ाती है।`);
    }
    if (snap.planets.Ju && (snap.planets.Ju.house === 10 || snap.planets.Ju.aspects.includes(10))) {
      addOppose('JU_STABILIZES_10H', 'house_lord_link', 0.9,
        `गुरु का दशम भाव पर ${snap.planets.Ju.house === 10 ? 'अधिष्ठान' : 'शुभ दृष्टि'} अस्थिर बदलाव से रक्षा कर संतुलित प्रगति देता है।`);
    }

    // --- Pillar B: 10th Lord in Movable Signs (Chara Rashi) ---
    const tenthLordSignModality = lord10 ? {
      lordCode: lord10.code,
      lordHi: lord10.nameHi,
      signNum: lord10.signNum,
      signHi: lord10.signHi,
      modality: lord10.modality.code,
      modalityHi: lord10.modality.nameHi,
      isMovable: lord10.modality.code === 'movable',
      tenthHouseSignModality: h10.modality.code,
      tenthHouseSignModalityHi: h10.modality.nameHi
    } : null;

    if (lord10) {
      if (lord10.modality.code === 'movable') {
        addSupport('10L_CHARA_RASHI', 'sign_modality', 1.4,
          `दशमेश ${lord10.nameHi} चर राशि (${lord10.signHi}) में स्थित है — चर राशि गतिशीलता, नौकरी बदलने और नए अवसरों की ओर अग्रसर होने की स्वाभाविक प्रवृत्ति देती है।`);
      } else if (lord10.modality.code === 'fixed') {
        addOppose('10L_STHIRA_RASHI', 'sign_modality', 1.3,
          `दशमेश ${lord10.nameHi} स्थिर राशि (${lord10.signHi}) में स्थित है — यह एक ही संगठन या कार्यप्रणाली में दीर्घकालिक स्थायित्व को बढ़ावा देता है।`);
      } else if (lord10.modality.code === 'dual') {
        addSupport('10L_DWISWABHAVA_RASHI', 'sign_modality', 0.7,
          `दशमेश ${lord10.nameHi} द्विस्वभाव राशि (${lord10.signHi}) में है — समय-समय पर भूमिका विस्तार या समानांतर कार्य परिवर्तन के संकेत।`);
      }
    }

    // --- Pillar C: Active Dasha Lord Connection to 8th / 10th / 12th ---
    const activeDasha = extractActiveDasha(chart, options.referenceDate || null);
    const dashaLinks = [];
    const targetHouses = [8, 10, 12];
    const targetLords = new Set([h8.lordCode, h10.lordCode, h12.lordCode]);

    function inspectDashaTier(tierObj, tierNameHi, weightFactor) {
      if (!tierObj || !tierObj.lordCode) return null;
      const p = snap.planets[tierObj.lordCode];
      if (!p) return null;
      const ownedTargets = p.lordship.filter(h => targetHouses.includes(h));
      const placedTarget = targetHouses.includes(p.house) ? p.house : null;
      const aspectedTargets = p.aspects.filter(h => targetHouses.includes(h));
      const conjunctTargetLords = p.conjuncts.filter(c => targetLords.has(c));

      const connects10 = ownedTargets.includes(10) || placedTarget === 10 || aspectedTargets.includes(10) || conjunctTargetLords.includes(h10.lordCode);
      const connects8or12 = ownedTargets.some(h => h === 8 || h === 12) || placedTarget === 8 || placedTarget === 12 ||
        aspectedTargets.some(h => h === 8 || h === 12) || conjunctTargetLords.some(c => c === h8.lordCode || c === h12.lordCode);

      const detailsHi = [];
      if (ownedTargets.length) detailsHi.push(`भाव H${ownedTargets.join('/')} का स्वामी`);
      if (placedTarget) detailsHi.push(`भाव H${placedTarget} में स्थित`);
      if (aspectedTargets.length) detailsHi.push(`भाव H${aspectedTargets.join('/')} पर दृष्टि`);
      if (conjunctTargetLords.length) detailsHi.push(`${conjunctTargetLords.map(c => PLANET_META[c].nameHi).join(', ')} से युति`);

      const entry = {
        tierHi: tierNameHi,
        lordCode: p.code,
        lordHi: p.nameHi,
        startUtc: tierObj.startUtc,
        endUtc: tierObj.endUtc,
        connects10,
        connects8or12,
        connected: connects10 || connects8or12,
        detailsHi
      };
      dashaLinks.push(entry);

      if (connects10 && connects8or12) {
        addSupport(`DASHA_${tierNameHi}_10_8_12`, 'dasha_activation', Number((1.8 * weightFactor).toFixed(2)),
          `सक्रिय ${tierNameHi} स्वामी ${p.nameHi} दशम व अष्टम/द्वादश दोनों से जुड़ा है (${detailsHi.join(', ')}) — करियर परिवर्तन का प्रत्यक्ष दशा योग।`);
      } else if (connects8or12) {
        addSupport(`DASHA_${tierNameHi}_8_12`, 'dasha_activation', Number((1.1 * weightFactor).toFixed(2)),
          `सक्रिय ${tierNameHi} स्वामी ${p.nameHi} अष्टम/द्वादश भाव से संबद्ध है (${detailsHi.join(', ')}) — परिवर्तन व स्थान/भूमिका बदलाव की पृष्ठभूमि।`);
      } else if (connects10) {
        addSupport(`DASHA_${tierNameHi}_10`, 'dasha_activation', Number((0.8 * weightFactor).toFixed(2)),
          `सक्रिय ${tierNameHi} स्वामी ${p.nameHi} दशम भाव को सक्रिय कर रहा है (${detailsHi.join(', ')})।`);
      } else {
        addOppose(`DASHA_${tierNameHi}_UNLINKED`, 'dasha_activation', Number((0.7 * weightFactor).toFixed(2)),
          `सक्रिय ${tierNameHi} स्वामी ${p.nameHi} का H8/H10/H12 से सीधा संबंध नहीं है — तात्कालिक करियर परिवर्तन में दशा समर्थन सीमित।`);
      }
      return entry;
    }

    if (activeDasha.available) {
      inspectDashaTier(activeDasha.md, 'महादशा', 1.0);
      inspectDashaTier(activeDasha.ad, 'अंतर्दशा', 0.85);
      inspectDashaTier(activeDasha.pd, 'प्रत्यंतर दशा', 0.4);
    } else {
      missingDataHi.push('विंशोत्तरी दशा डेटा अनुपलब्ध है — सक्रिय दशा स्वामी का H8/H10/H12 संबंध परीक्षण शेष है।');
    }

    // --- Pillar D: Saturn / Rahu Transit over 10th House or 10th Lord ---
    const tPlanets = gocharData?.transitChart?.planets || gocharData?.planets || null;
    const transitTrigger = {
      available: Boolean(tPlanets),
      saturn: null,
      rahu: null,
      jupiter: null,
      triggersHi: []
    };

    if (tPlanets) {
      const saSign = extractSignNum(tPlanets.Sa);
      if (saSign) {
        const saHouseFromLagna = houseFrom(snap.ascSign, saSign);
        const saAspects = getAspectsCast(saHouseFromLagna, 'Sa');
        const over10H = saSign === h10.signNum;
        const over10L = Boolean(lord10 && saSign === lord10.signNum);
        const aspects10H = saAspects.includes(10);
        const aspects10L = Boolean(lord10 && saAspects.includes(lord10.house));
        transitTrigger.saturn = { signNum: saSign, signHi: SIGN_NAMES_HI[saSign], houseFromLagna: saHouseFromLagna, over10H, over10L, aspects10H, aspects10L };

        if (over10H || over10L) {
          const msg = `गोचर शनि (${SIGN_NAMES_HI[saSign]}, लग्न से H${saHouseFromLagna}) ${over10H && over10L ? 'दशम भाव एवं दशमेश दोनों' : (over10H ? 'दशम भाव (H10)' : `दशमेश ${lord10.nameHi}`)} पर संचार कर रहा है — कार्यभार पुनर्गठन या नौकरी परिवर्तन का प्रबल गोचर ट्रिगर।`;
          transitTrigger.triggersHi.push(msg);
          addSupport('GOCHAR_SA_OVER_10', 'gochar_transit', 1.6, msg);
        } else if (aspects10H || aspects10L) {
          const msg = `गोचर शनि (${SIGN_NAMES_HI[saSign]}, H${saHouseFromLagna}) की दृष्टि ${aspects10H ? 'दशम भाव' : ''}${aspects10H && aspects10L ? ' व ' : ''}${aspects10L ? `दशमेश ${lord10.nameHi}` : ''} पर है — क्रमिक कार्य परिवर्तन व जिम्मेदारी बदलाव का संकेत।`;
          transitTrigger.triggersHi.push(msg);
          addSupport('GOCHAR_SA_ASPECT_10', 'gochar_transit', 1.0, msg);
        } else {
          addOppose('GOCHAR_SA_NEUTRAL', 'gochar_transit', 0.5,
            `गोचर शनि (${SIGN_NAMES_HI[saSign]}, H${saHouseFromLagna}) दशम भाव या दशमेश को सीधे प्रभावित नहीं कर रहा।`);
        }
      }

      const raSign = extractSignNum(tPlanets.Ra);
      if (raSign) {
        const raHouseFromLagna = houseFrom(snap.ascSign, raSign);
        const raAspects = getAspectsCast(raHouseFromLagna, 'Ra');
        const over10H = raSign === h10.signNum;
        const over10L = Boolean(lord10 && raSign === lord10.signNum);
        const aspects10H = raAspects.includes(10);
        const aspects10L = Boolean(lord10 && raAspects.includes(lord10.house));
        transitTrigger.rahu = { signNum: raSign, signHi: SIGN_NAMES_HI[raSign], houseFromLagna: raHouseFromLagna, over10H, over10L, aspects10H, aspects10L };

        if (over10H || over10L) {
          const msg = `गोचर राहु (${SIGN_NAMES_HI[raSign]}, लग्न से H${raHouseFromLagna}) ${over10H && over10L ? 'दशम भाव एवं दशमेश दोनों' : (over10H ? 'दशम भाव (H10)' : `दशमेश ${lord10.nameHi}`)} पर गोचररत है — अचानक करियर बदलाव, नया डोमेन या स्थान परिवर्तन का प्रबल संकेत।`;
          transitTrigger.triggersHi.push(msg);
          addSupport('GOCHAR_RA_OVER_10', 'gochar_transit', 1.6, msg);
        } else if (aspects10H || aspects10L) {
          const msg = `गोचर राहु (${SIGN_NAMES_HI[raSign]}, H${raHouseFromLagna}) दशम भाव/दशमेश पर दृष्टि डालकर परिवर्तन की आकांक्षा बढ़ा रहा है।`;
          transitTrigger.triggersHi.push(msg);
          addSupport('GOCHAR_RA_ASPECT_10', 'gochar_transit', 0.9, msg);
        }
      }

      const juSign = extractSignNum(tPlanets.Ju);
      if (juSign) {
        const juHouseFromLagna = houseFrom(snap.ascSign, juSign);
        const juAspects = getAspectsCast(juHouseFromLagna, 'Ju');
        const hits10 = juSign === h10.signNum || juAspects.includes(10) || Boolean(lord10 && (juSign === lord10.signNum || juAspects.includes(lord10.house)));
        transitTrigger.jupiter = { signNum: juSign, signHi: SIGN_NAMES_HI[juSign], houseFromLagna: juHouseFromLagna, hits10 };
        if (hits10) {
          const msg = `गोचर गुरु (${SIGN_NAMES_HI[juSign]}, H${juHouseFromLagna}) दशम भाव/दशमेश को शुभ समर्थन दे रहा है — परिवर्तन होने पर उन्नति व सम्मान की संभावना।`;
          transitTrigger.triggersHi.push(msg);
          addSupport('GOCHAR_JU_SUPPORT_10', 'gochar_transit', 0.7, msg);
        }
      }
    } else {
      missingDataHi.push('वर्तमान गोचर (Gochar) डेटा अनुपलब्ध है — शनि व राहु के दशम/दशमेश गोचर का परीक्षण नहीं हो सका।');
    }

    const ev = classifyEvidence(supWeight, oppWeight, true);
    let changeInclinationHi = 'मिश्रित / क्रमिक करियर परिवर्तन संकेत';
    if (ev.evidenceLabel === EVIDENCE_LABELS.STRONG) {
      changeInclinationHi = 'सक्रिय एवं प्रबल करियर परिवर्तन संकेत (Active Career Transition Indicated)';
    } else if (ev.evidenceLabel === EVIDENCE_LABELS.MODERATE) {
      changeInclinationHi = 'मध्यम करियर परिवर्तन / भूमिका विस्तार संकेत (Moderate Career Shift)';
    } else if (ev.evidenceLabel === EVIDENCE_LABELS.WEAK && oppWeight > supWeight) {
      changeInclinationHi = 'करियर स्थिरता प्रधान (Career Stability Favored Over Change)';
    } else if (ev.evidenceLabel === EVIDENCE_LABELS.CONTRADICTORY) {
      changeInclinationHi = 'द्विविधापूर्ण / संतुलित स्थिति — स्थिरता व परिवर्तन दोनों के संकेत';
    }

    const reasoningParts = [
      `लग्न ${snap.ascSignHi} में दशम भाव (${h10.signHi}) के स्वामी ${h10.lordHi}${lord10 ? ` भाव H${lord10.house} (${lord10.signHi}, ${lord10.modality.nameHi}, ${lord10.dignity.labelHi})` : ''} में स्थित हैं।`,
      linksDetected.length
        ? `दशम–अष्टम–द्वादश संबंध चिह्नित हुए (${linksDetected.length} लिंक), जो कार्यक्षेत्र में रूपांतरण या स्थानांतरण की पृष्ठभूमि बनाते हैं।`
        : 'मूल कुंडली में दशम भाव का अष्टम या द्वादश से प्रत्यक्ष परिवर्तनकारी संबंध सीमित है।',
      activeDasha.available
        ? `सक्रिय दशा: ${PLANET_META[activeDasha.md.lordCode]?.nameHi || activeDasha.md.lordCode} महादशा${activeDasha.ad ? ` / ${PLANET_META[activeDasha.ad.lordCode]?.nameHi || activeDasha.ad.lordCode} अंतर्दशा` : ''} का H8/H10/H12 से परीक्षण किया गया।`
        : 'दशा डेटा अनुपलब्ध होने से समय-सक्रियता का सत्यापन शेष है।',
      transitTrigger.available
        ? (transitTrigger.triggersHi.length ? `गोचर प्रभाव: ${transitTrigger.triggersHi.join(' ')}` : 'वर्तमान गोचर में शनि/राहु का दशम भाव/दशमेश पर प्रत्यक्ष दबाव नहीं है।')
        : 'गोचर डेटा अनुपलब्ध होने से तात्कालिक शनि/राहु ट्रिगर शामिल नहीं किए जा सके।',
      `समग्र आकलन: ${changeInclinationHi} (${ev.evidenceLabelHi}; सहायक संकेत: ${supportingFactors.length}, बाधक/स्थिरता संकेत: ${opposingFactors.length})।`
    ];

    return {
      ok: true,
      featureId: 'F55',
      titleHi: 'करियर परिवर्तन एवं स्थानांतरण संकेत (Career Change Indicators)',
      titleEn: 'Career Change Indicators',
      tenthHouse: { house: 10, signNum: h10.signNum, signHi: h10.signHi, lordCode: h10.lordCode, lordHi: h10.lordHi, occupants: h10.occupants.slice() },
      tenthLord: lord10 ? { code: lord10.code, nameHi: lord10.nameHi, house: lord10.house, signNum: lord10.signNum, signHi: lord10.signHi, dignity: lord10.dignity, modality: lord10.modality } : null,
      eighthLord: lord8 ? { code: lord8.code, nameHi: lord8.nameHi, house: lord8.house, signHi: lord8.signHi } : null,
      twelfthLord: lord12 ? { code: lord12.code, nameHi: lord12.nameHi, house: lord12.house, signHi: lord12.signHi } : null,
      houseAndLordLinks: {
        detected: linksDetected,
        has8thLink: linksDetected.some(x => x.includes('8')),
        has12thLink: linksDetected.some(x => x.includes('12'))
      },
      tenthLordSignModality,
      dashaConnection: {
        available: activeDasha.available,
        tiers: dashaLinks,
        anyConnectedTo8_10_12: dashaLinks.some(t => t.connected)
      },
      transitTrigger,
      supportingFactors,
      opposingFactors,
      scores: { supportingWeight: Number(supWeight.toFixed(2)), opposingWeight: Number(oppWeight.toFixed(2)) },
      evidenceLabel: ev.evidenceLabel,
      evidenceLabelHi: ev.evidenceLabelHi,
      changeInclinationHi,
      reasoningHi: reasoningParts.join(' '),
      missingDataHi
    };
  }

  // =========================================================================
  // 4. F63 — PARENTS, SIBLINGS & FAMILY: analyzeFamilyAndParents(chart)
  // =========================================================================

  function analyzeFamilyAndParents(chart) {
    const snap = extractChartSnapshot(chart);
    if (!snap) {
      return {
        ok: false,
        featureId: 'F63',
        titleHi: 'माता-पिता, भाई-बहन एवं कुटुंब विश्लेषण (Family & Parents)',
        titleEn: 'Parents, Siblings & Family Analysis',
        evidenceLabel: EVIDENCE_LABELS.INSUFFICIENT,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.INSUFFICIENT],
        subReports: {},
        overallSummaryHi: 'वैध जन्म कुंडली डेटा अनुपलब्ध होने के कारण पारिवारिक विश्लेषण संभव नहीं है।'
      };
    }

    const d12 = getOrComputeVarga(chart, snap, 'D12');

    function buildSubReport(key, titleHi, titleEn, houseNum, karakaCode, karakaLabelHi, d12FocusNoteFn) {
      const houseEval = evaluateHouseBasic(houseNum, snap);
      const karakaEval = karakaCode ? evaluateKarakaBasic(karakaCode, karakaLabelHi, snap) : null;
      const d12Extra = d12FocusNoteFn ? d12FocusNoteFn(d12, houseEval, karakaEval) : null;

      const sup = [];
      const opp = [];
      if (houseEval.signal === 'supporting') sup.push(`भाव H${houseNum} (${houseEval.signHi}) व भावेश ${houseEval.lordHi} अनुकूल।`);
      else if (houseEval.signal === 'opposing') opp.push(`भाव H${houseNum} या भावेश ${houseEval.lordHi} में संघर्ष/पीड़ा संकेत।`);

      if (karakaEval && karakaEval.available) {
        if (karakaEval.signal === 'supporting') sup.push(`कारक ${karakaEval.nameHi} (H${karakaEval.house}, ${karakaEval.dignity.labelHi}) शुभ बल में।`);
        else if (karakaEval.signal === 'opposing') opp.push(`कारक ${karakaEval.nameHi} (H${karakaEval.house}, ${karakaEval.dignity.labelHi}) कमजोर या पीड़ित।`);
      }
      if (d12Extra && d12Extra.signal === 'supporting') sup.push(d12Extra.noteHi);
      else if (d12Extra && d12Extra.signal === 'opposing') opp.push(d12Extra.noteHi);

      const totalScore = Number((houseEval.score + (karakaEval ? karakaEval.score : 0) + (d12Extra ? d12Extra.score : 0)).toFixed(2));
      const signal = totalScore >= 0.7 ? 'supporting' : (totalScore <= -0.7 ? 'opposing' : 'mixed');

      const summaryParts = [
        `${titleHi}: भाव H${houseNum} (${houseEval.signHi}) के स्वामी ${houseEval.lordHi}${houseEval.lordHouse ? ` भाव H${houseEval.lordHouse} (${houseEval.lordSignHi}, ${houseEval.lordDignityHi})` : ''} में हैं।`,
        ...houseEval.notesHi.slice(0, 2).map(n => `${n}।`),
        karakaEval && karakaEval.available ? `${karakaEval.notesHi.join('; ')}।` : '',
        d12Extra && d12Extra.noteHi ? d12Extra.noteHi : ''
      ].filter(Boolean);

      return {
        key,
        titleHi,
        titleEn,
        house: houseEval,
        karaka: karakaEval,
        d12Confirmation: d12Extra,
        supportingFactorsHi: sup,
        opposingFactorsHi: opp,
        score: totalScore,
        signal,
        summaryHi: summaryParts.join(' ')
      };
    }

    // 1. Father (9H, 9L, Sun) + D12 Sun & 9L
    const father = buildSubReport('father', 'पिता विचार (Father)', 'Father Analysis', 9, 'Su', 'पितृ कारक सूर्य', (v, hEval) => {
      if (!v.available) return { available: false, signal: 'missing', score: 0, noteHi: 'D12 द्वादशांश अनुपलब्ध होने से सूक्ष्म पितृ-पुष्टि शेष।' };
      const su12 = v.planets.Su;
      const l9_12 = v.planets[hEval.lordCode];
      const parts = [];
      let sc = 0;
      if (su12) {
        sc += su12.dignity.score * 0.4;
        parts.push(`D12 में सूर्य ${su12.signHi}${su12.house ? ` (H${su12.house})` : ''} में ${su12.dignity.labelHi}`);
      }
      if (l9_12) {
        sc += l9_12.dignity.score * 0.3;
        parts.push(`नवमेश ${l9_12.nameHi} D12 में ${l9_12.signHi} (${l9_12.dignity.labelHi})`);
      }
      return {
        available: true,
        source: v.source,
        signal: sc >= 0.4 ? 'supporting' : (sc <= -0.4 ? 'opposing' : 'mixed'),
        score: Number(sc.toFixed(2)),
        noteHi: parts.length ? `D12 पुष्टि: ${parts.join('; ')}।` : 'D12 डेटा आंशिक।'
      };
    });

    // 2. Mother (4H, 4L, Moon) + D12 Moon & 4L
    const mother = buildSubReport('mother', 'माता विचार (Mother)', 'Mother Analysis', 4, 'Mo', 'मातृ कारक चन्द्र', (v, hEval) => {
      if (!v.available) return { available: false, signal: 'missing', score: 0, noteHi: 'D12 द्वादशांश अनुपलब्ध होने से सूक्ष्म मातृ-पुष्टि शेष।' };
      const mo12 = v.planets.Mo;
      const l4_12 = v.planets[hEval.lordCode];
      const parts = [];
      let sc = 0;
      if (mo12) {
        sc += mo12.dignity.score * 0.4;
        parts.push(`D12 में चन्द्र ${mo12.signHi}${mo12.house ? ` (H${mo12.house})` : ''} में ${mo12.dignity.labelHi}`);
      }
      if (l4_12) {
        sc += l4_12.dignity.score * 0.3;
        parts.push(`चतुर्थेश ${l4_12.nameHi} D12 में ${l4_12.signHi} (${l4_12.dignity.labelHi})`);
      }
      return {
        available: true,
        source: v.source,
        signal: sc >= 0.4 ? 'supporting' : (sc <= -0.4 ? 'opposing' : 'mixed'),
        score: Number(sc.toFixed(2)),
        noteHi: parts.length ? `D12 पुष्टि: ${parts.join('; ')}।` : 'D12 डेटा आंशिक।'
      };
    });

    // 3. Younger Siblings (3H, 3L, Mars)
    const youngerSiblings = buildSubReport('youngerSiblings', 'छोटे भाई-बहन विचार (Younger Siblings)', 'Younger Siblings Analysis', 3, 'Ma', 'भ्रातृ कारक मंगल', null);

    // 4. Elder Siblings (11H, 11L, Jupiter)
    const elderSiblings = buildSubReport('elderSiblings', 'बड़े भाई-बहन विचार (Elder Siblings)', 'Elder Siblings Analysis', 11, 'Ju', 'ज्येष्ठ भ्रातृ कारक गुरु', null);

    // 5. Kutumba / Family (2H, 2L, Jupiter)
    const kutumbaFamily = buildSubReport('kutumbaFamily', 'कुटुंब एवं पारिवारिक सामंजस्य (Kutumba / Family)', 'Kutumba & Family Harmony', 2, 'Ju', 'कुटुंब कारक गुरु', null);

    // 6. D12 Dwadasamsa dedicated sub-report
    const d12Report = {
      key: 'd12Dwadasamsa',
      titleHi: 'द्वादशांश कुंडली (D12 Dwadasamsa — माता-पिता व वंश)',
      titleEn: 'D12 Dwadasamsa Analysis',
      available: d12.available,
      source: d12.source,
      lagnaSignNum: d12.lagnaSignNum,
      lagnaSignHi: d12.lagnaSignHi,
      sunInD12: d12.planets.Su || null,
      moonInD12: d12.planets.Mo || null,
      planets: d12.planets,
      summaryHi: d12.available
        ? `द्वादशांश (D12, ${d12.source === 'computed' ? 'अंशों से परिकलित' : 'कुंडली से प्राप्त'}) लग्न ${d12.lagnaSignHi} है। ${d12.planets.Su ? `सूर्य ${d12.planets.Su.signHi} (${d12.planets.Su.dignity.labelHi})` : ''}${d12.planets.Su && d12.planets.Mo ? ' तथा ' : ''}${d12.planets.Mo ? `चन्द्र ${d12.planets.Mo.signHi} (${d12.planets.Mo.dignity.labelHi})` : ''} माता-पिता व पैतृक परंपरा के सूक्ष्म स्तर को दर्शाते हैं।`
        : 'द्वादशांश (D12) डेटा एवं ग्रह अंश अनुपलब्ध हैं — D12 के स्थान पर D1 का प्रतिस्थापन नहीं किया गया है।'
    };

    const allSubs = [father, mother, youngerSiblings, elderSiblings, kutumbaFamily];
    const supCount = allSubs.filter(s => s.signal === 'supporting').length;
    const oppCount = allSubs.filter(s => s.signal === 'opposing').length;
    const ev = classifyEvidence(supCount * 1.4, oppCount * 1.4, true);

    const overallSummaryHi = [
      `माता-पिता, भाई-बहन एवं कुटुंब के 5 प्रमुख पारिवारिक स्तंभों (H9, H4, H3, H11, H2) तथा ${d12.available ? 'D12 द्वादशांश' : 'मूल कुंडली'} का विश्लेषण पूर्ण हुआ।`,
      `अनुकूल स्तंभ: ${supCount}/5, सावधानी/संघर्ष स्तंभ: ${oppCount}/5।`,
      `पिता (H9): ${father.signal === 'supporting' ? 'अनुकूल' : (father.signal === 'opposing' ? 'सावधानी अपेक्षित' : 'मध्यम')} | माता (H4): ${mother.signal === 'supporting' ? 'अनुकूल' : (mother.signal === 'opposing' ? 'सावधानी अपेक्षित' : 'मध्यम')} | कुटुंब (H2): ${kutumbaFamily.signal === 'supporting' ? 'सौहार्दपूर्ण' : (kutumbaFamily.signal === 'opposing' ? 'संवाद/सामंजस्य अपेक्षित' : 'सामान्य')}।`
    ].join(' ');

    return {
      ok: true,
      featureId: 'F63',
      titleHi: 'माता-पिता, भाई-बहन एवं कुटुंब विश्लेषण (Family & Parents)',
      titleEn: 'Parents, Siblings & Family Analysis',
      subReports: {
        father,
        mother,
        youngerSiblings,
        elderSiblings,
        kutumbaFamily,
        d12Dwadasamsa: d12Report
      },
      evidenceLabel: ev.evidenceLabel,
      evidenceLabelHi: ev.evidenceLabelHi,
      overallSummaryHi
    };
  }

  // =========================================================================
  // 5. F64 — SPIRITUALITY & RELIGIOUS INCLINATION: analyzeSpirituality(chart)
  // =========================================================================

  function analyzeSpirituality(chart) {
    const snap = extractChartSnapshot(chart);
    if (!snap) {
      return {
        ok: false,
        featureId: 'F64',
        titleHi: 'आध्यात्मिकता, धर्म एवं मोक्ष प्रवृत्ति विश्लेषण (Spirituality)',
        titleEn: 'Spirituality & Religious Inclination Analysis',
        evidenceLabel: EVIDENCE_LABELS.INSUFFICIENT,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.INSUFFICIENT],
        summaryHi: 'वैध जन्म कुंडली डेटा अनुपलब्ध होने के कारण आध्यात्मिक विश्लेषण संभव नहीं है।'
      };
    }

    const d20 = getOrComputeVarga(chart, snap, 'D20');

    const dharma = evaluateHouseBasic(9, snap);
    const moksha = evaluateHouseBasic(12, snap);
    const purvaPunyaMantra = evaluateHouseBasic(5, snap);
    const sadhanaOccult = evaluateHouseBasic(8, snap);

    const juEval = evaluateKarakaBasic('Ju', 'धर्म एवं ज्ञान कारक गुरु', snap);
    const keEval = evaluateKarakaBasic('Ke', 'मोक्ष एवं वैराग्य कारक केतु', snap);

    const supportingFactors = [];
    const opposingFactors = [];
    const spiritualYogas = [];
    let supWeight = 0;
    let oppWeight = 0;

    function addSupport(code, weight, textHi) {
      supWeight += weight;
      supportingFactors.push({ code, weight, textHi });
    }
    function addOppose(code, weight, textHi) {
      oppWeight += weight;
      opposingFactors.push({ code, weight, textHi });
    }

    // House evaluations
    if (dharma.signal === 'supporting') {
      addSupport('DHARMA_9H_STRONG', 1.4, `धर्म भाव (H9, ${dharma.signHi}) व नवमेश ${dharma.lordHi} बलवान हैं — धर्म, गुरु-भक्ति और नैतिक निष्ठा में प्रबल रुचि।`);
    } else if (dharma.signal === 'opposing') {
      addOppose('DHARMA_9H_AFFLICTED', 1.0, `नवम भाव (H9) या नवमेश ${dharma.lordHi} में पीड़ा से पारंपरिक धार्मिकता में संशय या अनियमितता।`);
    }

    if (purvaPunyaMantra.signal === 'supporting') {
      addSupport('PURVA_PUNYA_5H_STRONG', 1.3, `पंचम भाव (H5 — पूर्व पुण्य एवं मंत्र सिद्धि) व पंचमेश ${purvaPunyaMantra.lordHi} अनुकूल हैं — मंत्र जप, इष्ट उपासना व सात्त्विक बुद्धि में सफलता।`);
    } else if (purvaPunyaMantra.signal === 'opposing') {
      addOppose('PURVA_PUNYA_5H_WEAK', 0.8, `पंचम भाव/पंचमेश में संघर्ष से ध्यान एकाग्रता में प्रारंभिक बाधाएँ संभव।`);
    }

    if (moksha.occupants.includes('Ke') || moksha.occupants.includes('Ju') || moksha.signal === 'supporting') {
      addSupport('MOKSHA_12H_ACTIVATED', 1.4, `द्वादश भाव (H12 — मोक्ष/ध्यान) शुभ या आध्यात्मिक ग्रहों से सक्रिय है — एकांत साधना, ध्यान एवं वैराग्य प्रवृत्ति।`);
    } else if (moksha.occupants.includes('Ra') || moksha.signal === 'opposing') {
      addOppose('MOKSHA_12H_MATERIAL', 0.8, `द्वादश भाव में भौतिक/पाप प्रभाव से सांसारिक व्यय व बहिर्मुखता अधिक रह सकती है।`);
    }

    if (sadhanaOccult.occupants.some(c => ['Ke', 'Ju', 'Sa', 'Mo'].includes(c)) || sadhanaOccult.signal === 'supporting') {
      addSupport('SADHANA_8H_DEPTH', 1.1, `अष्टम भाव (H8 — गूढ़ साधना/ज्योतिष/तंत्र) सक्रिय है — रहस्यविद्या, योग व अंतर्मुखी शोध में गहन रुचि।`);
    }

    // Jupiter & Ketu specific spiritual placements
    const ju = snap.planets.Ju;
    const ke = snap.planets.Ke;

    if (ju) {
      if (['exalted', 'mooltrikona', 'own'].includes(ju.dignity.code) || TRIKONAS.has(ju.house) || ju.house === 12) {
        addSupport('JU_SPIRITUAL_STRENGTH', 1.5, `गुरु भाव H${ju.house} (${ju.signHi}, ${ju.dignity.labelHi}) में स्थित होकर उच्च आध्यात्मिक विवेक व सद्गुरु कृपा प्रदान करता है।`);
      } else if (ju.dignity.code === 'debilitated' || ju.combust) {
        addOppose('JU_WEAK', 1.0, `गुरु (${ju.dignity.labelHi}${ju.combust ? ', अस्त' : ''}) कमजोर होने से आध्यात्मिक मार्गदर्शन में अधिक प्रयास अपेक्षित।`);
      }
    }

    if (ke) {
      if ([1, 5, 8, 9, 12].includes(ke.house)) {
        const label = ke.house === 12 ? 'मोक्ष कारक केतु द्वादश भाव में (अत्यंत उच्च आध्यात्मिक/वैराग्य योग)' : `मोक्ष कारक केतु भाव H${ke.house} (${ke.signHi}) में`;
        spiritualYogas.push({ code: `KETU_H${ke.house}`, titleHi: `केतु आध्यात्मिक स्थिति (H${ke.house})`, detailHi: `${label} — साधना, अंतर्ज्ञान एवं अनासक्ति को बल देता है।` });
        addSupport('KETU_SPIRITUAL_HOUSE', ke.house === 12 ? 1.8 : 1.3, `${label} आध्यात्मिक अंतर्ज्ञान व साधना को प्रबल बनाता है।`);
      }
    }

    // Guru-Ketu Yoga (conjunction or mutual aspect)
    if (ju && ke && (ju.house === ke.house || ju.aspects.includes(ke.house) || ke.aspects.includes(ju.house))) {
      spiritualYogas.push({
        code: 'GURU_KETU_YOGA',
        titleHi: 'गुरु–केतु आध्यात्मिक योग (Ganesh / Moksha Yoga)',
        detailHi: `गुरु (H${ju.house}) और केतु (H${ke.house}) का युति/दृष्टि संबंध उच्च आध्यात्मिक ज्ञान, शास्त्र-अध्ययन व मंत्र-निष्ठा का प्रबल सूचक है।`
      });
      addSupport('GURU_KETU_YOGA', 1.6, `गुरु (H${ju.house}) व केतु (H${ke.house}) का संबंध उच्च कोटि का आध्यात्मिक व ज्ञान योग बनाता है।`);
    }

    // 5L-9L or 9L-12L connection
    const l5 = snap.planets[purvaPunyaMantra.lordCode];
    const l9 = snap.planets[dharma.lordCode];
    const l12 = snap.planets[moksha.lordCode];
    if (l5 && l9 && l5.code !== l9.code && (l5.house === l9.house || l5.house === 9 || l9.house === 5)) {
      spiritualYogas.push({
        code: 'DHARMA_PURVA_PUNYA_LINK',
        titleHi: 'पंचम–नवम धर्म-पुण्य संबंध',
        detailHi: `पंचमेश ${l5.nameHi} व नवमेश ${l9.nameHi} का संबंध पूर्व जन्म के पुण्य, भक्ति एवं मंत्र सिद्धि का सूचक है।`
      });
      addSupport('L5_L9_LINK', 1.2, `पंचमेश ${l5.nameHi} और नवमेश ${l9.nameHi} का संबंध धर्म व उपासना को पुष्ट करता है।`);
    }
    if (l9 && l12 && l9.code !== l12.code && (l9.house === l12.house || l9.house === 12 || l12.house === 9)) {
      spiritualYogas.push({
        code: 'DHARMA_MOKSHA_LINK',
        titleHi: 'नवम–द्वादश धर्म-मोक्ष संबंध',
        detailHi: `नवमेश ${l9.nameHi} व द्वादशेश ${l12.nameHi} का संबंध तीर्थयात्रा, ध्यान व मोक्षोन्मुख जीवन-दृष्टि देता है।`
      });
      addSupport('L9_L12_LINK', 1.1, `नवमेश ${l9.nameHi} और द्वादशेश ${l12.nameHi} का संबंध आध्यात्मिक यात्रा व वैराग्य बढ़ाता है।`);
    }

    // Moksha Trikona (4-8-12) occupancy count
    const mokshaPlanets = Object.values(snap.planets).filter(p => MOKSHA_HOUSES.has(p.house));
    if (mokshaPlanets.length >= 3) {
      spiritualYogas.push({
        code: 'MOKSHA_TRIKONA_ACTIVE',
        titleHi: 'मोक्ष त्रिकोण (4-8-12) सक्रियता',
        detailHi: `मोक्ष त्रिकोण (H4, H8, H12) में ${mokshaPlanets.length} ग्रह (${mokshaPlanets.map(p => p.nameHi).join(', ')}) स्थित हैं — अंतर्मुखी साधना व आत्मचिंतन प्रबल।`
      });
      addSupport('MOKSHA_TRIKONA', 1.0, `मोक्ष त्रिकोण (H4/H8/H12) में ${mokshaPlanets.length} ग्रहों की उपस्थिति आत्मचिंतन बढ़ाती है।`);
    }

    // D20 Vimsamsa confirmation
    const d20Summary = {
      available: d20.available,
      source: d20.source,
      lagnaSignNum: d20.lagnaSignNum,
      lagnaSignHi: d20.lagnaSignHi,
      jupiterInD20: d20.planets.Ju || null,
      ketuInD20: d20.planets.Ke || null,
      planets: d20.planets,
      signal: 'missing',
      summaryHi: ''
    };
    if (d20.available) {
      let d20Score = 0;
      const d20Notes = [`विंशांश (D20, ${d20.source === 'computed' ? 'अंशों से परिकलित' : 'कुंडली से प्राप्त'}) लग्न ${d20.lagnaSignHi} है।`];
      if (d20.planets.Ju) {
        d20Score += d20.planets.Ju.dignity.score * 0.5 + ([1, 5, 9, 12].includes(d20.planets.Ju.house) ? 0.7 : 0);
        d20Notes.push(`D20 में गुरु ${d20.planets.Ju.signHi}${d20.planets.Ju.house ? ` (H${d20.planets.Ju.house})` : ''} में ${d20.planets.Ju.dignity.labelHi} है।`);
      }
      if (d20.planets.Ke) {
        d20Score += ([1, 5, 8, 9, 12].includes(d20.planets.Ke.house) ? 0.8 : 0.2);
        d20Notes.push(`D20 में केतु ${d20.planets.Ke.signHi}${d20.planets.Ke.house ? ` (H${d20.planets.Ke.house})` : ''} में स्थित है।`);
      }
      d20Summary.signal = d20Score >= 0.6 ? 'supporting' : (d20Score <= -0.5 ? 'opposing' : 'mixed');
      d20Summary.summaryHi = d20Notes.join(' ');
      if (d20Summary.signal === 'supporting') {
        addSupport('D20_SUPPORT', 1.3, `D20 विंशांश कुंडली से उपासना व आध्यात्मिक प्रगति को स्पष्ट समर्थन (${d20Summary.summaryHi})`);
      } else if (d20Summary.signal === 'opposing') {
        addOppose('D20_WEAK', 0.8, `D20 विंशांश में आध्यात्मिक कारकों का बल सामान्य/दुर्बल है।`);
      }
    } else {
      d20Summary.summaryHi = 'विंशांश (D20) डेटा एवं ग्रह अंश अनुपलब्ध हैं — D20 के स्थान पर D1 का प्रतिस्थापन नहीं किया गया है।';
    }

    const ev = classifyEvidence(supWeight, oppWeight, true);
    let spiritualInclinationHi = 'संतुलित धर्म-कर्म एवं गृहस्थ-साधना प्रवृत्ति';
    if (ev.evidenceLabel === EVIDENCE_LABELS.STRONG) {
      spiritualInclinationHi = 'उच्च आध्यात्मिक, उपासना एवं मोक्षोन्मुख प्रवृत्ति (High Spiritual Inclination)';
    } else if (ev.evidenceLabel === EVIDENCE_LABELS.MODERATE) {
      spiritualInclinationHi = 'सकारात्मक धार्मिक आस्था एवं नियमित साधना प्रवृत्ति (Moderate Spiritual Inclination)';
    } else if (ev.evidenceLabel === EVIDENCE_LABELS.WEAK && oppWeight > supWeight) {
      spiritualInclinationHi = 'व्यावहारिक / सांसारिक कर्म प्रधान प्रवृत्ति (Practical / Material Focus)';
    }

    const summaryHi = [
      `आध्यात्मिक विश्लेषण (${snap.ascSignHi} लग्न): धर्म भाव H9 (${dharma.signHi}, स्वामी ${dharma.lordHi}), पूर्व पुण्य/मंत्र भाव H5 (${purvaPunyaMantra.signHi}), साधना भाव H8 (${sadhanaOccult.signHi}) एवं मोक्ष भाव H12 (${moksha.signHi}) का परीक्षण पूर्ण।`,
      ju ? `गुरु H${ju.house} (${ju.signHi}, ${ju.dignity.labelHi})` : '',
      ke ? `तथा केतु H${ke.house} (${ke.signHi})` : '',
      spiritualYogas.length ? `| प्रमुख आध्यात्मिक योग: ${spiritualYogas.map(y => y.titleHi).join(', ')}।` : '।',
      `${d20Summary.summaryHi} समग्र प्रवृत्ति: ${spiritualInclinationHi} (${ev.evidenceLabelHi})।`
    ].filter(Boolean).join(' ');

    return {
      ok: true,
      featureId: 'F64',
      titleHi: 'आध्यात्मिकता, धर्म एवं मोक्ष प्रवृत्ति विश्लेषण (Spirituality)',
      titleEn: 'Spirituality & Religious Inclination Analysis',
      houses: {
        dharma,
        moksha,
        purvaPunyaMantra,
        sadhanaOccult
      },
      karakas: {
        jupiter: juEval,
        ketu: keEval
      },
      d20Vimsamsa: d20Summary,
      spiritualYogas,
      supportingFactors,
      opposingFactors,
      scores: { supportingWeight: Number(supWeight.toFixed(2)), opposingWeight: Number(oppWeight.toFixed(2)) },
      evidenceLabel: ev.evidenceLabel,
      evidenceLabelHi: ev.evidenceLabelHi,
      spiritualInclinationHi,
      summaryHi
    };
  }

  // =========================================================================
  // 6. SECTION 7 — 20-SECTION FALADESH STANDARDIZER
  //    formatTo20SectionFaladesh(faladeshResult, personalOverlay = null)
  // =========================================================================

  function findStep(steps, key) {
    if (!Array.isArray(steps)) return null;
    return steps.find(s => s && s.key === key) || null;
  }

  function detectPersonalOverlay(personalOverlay, engineConclusionHi) {
    if (!personalOverlay || typeof personalOverlay !== 'object') {
      return {
        isPersonallyEdited: false,
        provenance: PROVENANCE_LABELS.ENGINE_UNTOUCHED.code,
        provenanceLabelHi: PROVENANCE_LABELS.ENGINE_UNTOUCHED.labelHi,
        personalConclusionHi: null,
        personalObservationsHi: null,
        markedConditions: [],
        addedReferences: [],
        addedExceptions: [],
        editedAt: null,
        editorName: null,
        overlayVersion: null
      };
    }

    const rawFinal = String(personalOverlay.finalConclusion ?? personalOverlay.finalConclusionHi ?? '').trim();
    const rawEdited = String(personalOverlay.editedInterpretation ?? personalOverlay.editedText ?? personalOverlay.conclusionHi ?? '').trim();
    const rawObs = String(personalOverlay.personalObservations ?? personalOverlay.personalNotes ?? personalOverlay.notes ?? '').trim();
    const markedConditions = Array.isArray(personalOverlay.markedConditions) ? personalOverlay.markedConditions.slice() : [];
    const addedReferences = Array.isArray(personalOverlay.addedReferences) ? personalOverlay.addedReferences.slice() : [];
    const addedExceptions = Array.isArray(personalOverlay.addedExceptions) ? personalOverlay.addedExceptions.slice() : [];

    const chosenPersonalText = rawFinal || rawEdited || '';
    const engineTrim = String(engineConclusionHi || '').trim();
    const textChanged = Boolean(chosenPersonalText && chosenPersonalText !== engineTrim);

    const hasAnyPersonalEdit = Boolean(
      personalOverlay.isPersonallyEdited === true ||
      textChanged ||
      rawFinal.length > 0 ||
      rawObs.length > 0 ||
      markedConditions.length > 0 ||
      addedReferences.length > 0 ||
      addedExceptions.length > 0
    );

    const prov = hasAnyPersonalEdit ? PROVENANCE_LABELS.PERSONALLY_EDITED : PROVENANCE_LABELS.ENGINE_UNTOUCHED;

    return {
      isPersonallyEdited: hasAnyPersonalEdit,
      provenance: prov.code,
      provenanceLabelHi: prov.labelHi,
      personalConclusionHi: chosenPersonalText || null,
      personalObservationsHi: rawObs || null,
      markedConditions,
      addedReferences,
      addedExceptions,
      editedAt: personalOverlay.editedAt || personalOverlay.updatedAt || personalOverlay.finalizedAt || null,
      editorName: personalOverlay.editorName || personalOverlay.astrologerName || null,
      overlayVersion: personalOverlay.version ?? null
    };
  }

  function formatTo20SectionFaladesh(faladeshResult, personalOverlay = null) {
    const res = faladeshResult && typeof faladeshResult === 'object' ? faladeshResult : {};
    const steps = Array.isArray(res.steps) ? res.steps : [];

    const stHouses = findStep(steps, 'relevantHouses');
    const stLords = findStep(steps, 'houseLords');
    const stKarakas = findStep(steps, 'karakas');
    const stNatal = findStep(steps, 'natalPlacements');
    const stVarga = findStep(steps, 'divisionalChart');
    const stStrength = findStep(steps, 'planetaryStrength');
    const stRules = findStep(steps, 'applicableRules');
    const stExceptions = findStep(steps, 'rejectedAndExceptions');
    const stSupport = findStep(steps, 'supportingFactors');
    const stOppose = findStep(steps, 'opposingFactors');
    const stDasha = findStep(steps, 'dashaActivation');
    const stGochar = findStep(steps, 'gocharEvaluation');
    const stConclusion = findStep(steps, 'contradictionAndConclusion');
    const stEvidence = findStep(steps, 'evidenceAndSources');

    const topic = res.topic || { id: 'general', titleHi: 'सामान्य परामर्श', titleEn: 'General Consultation', primaryHouses: [], secondaryHouses: [], karakas: [], primaryVarga: 'D9' };
    const questionText = String(res.questionText || '').trim();
    const engineConclusionHi = String(res.conclusionHi || stConclusion?.data?.conclusionHi || '').trim()
      || 'पर्याप्त डेटा उपलब्ध होने पर फलादेश निष्कर्ष यहाँ प्रदर्शित होगा।';

    const overlay = detectPersonalOverlay(personalOverlay, engineConclusionHi);

    // Extract planetary placements summary from lords + karakas + house assessments
    const houseAssessments = stHouses?.data?.assessments || [];
    const lordAssessments = stLords?.data?.lords || [];
    const karakaAssessments = stKarakas?.data?.karakas || [];

    const placementMap = new Map();
    for (const l of lordAssessments) {
      if (l && l.code && !placementMap.has(l.code)) {
        placementMap.set(l.code, {
          code: l.code,
          nameHi: l.nameHi || PLANET_META[l.code]?.nameHi || l.code,
          roleHi: l.roleLabelHi || `H${l.ownedHouse} स्वामी`,
          house: l.placedHouse ?? l.house ?? null,
          signHi: l.signHi || '—',
          dignityHi: l.dignity?.labelHi || '—'
        });
      }
    }
    for (const k of karakaAssessments) {
      if (k && k.code && !placementMap.has(k.code)) {
        placementMap.set(k.code, {
          code: k.code,
          nameHi: k.nameHi || PLANET_META[k.code]?.nameHi || k.code,
          roleHi: 'नैसर्गिक कारक',
          house: k.house ?? null,
          signHi: k.signHi || '—',
          dignityHi: k.dignity?.labelHi || '—'
        });
      }
    }
    const planetaryPlacements = Array.from(placementMap.values());

    // Applicable conditions from matched classical rules + user markedConditions
    const applicableRules = stRules?.data?.rules || [];
    const extractedConditions = [];
    for (const r of applicableRules.slice(0, 10)) {
      const condText = r.matchedConditionsHi || r.conditionHi || r.reasonHi || `${r.titleHi || r.id} (${r.sourceBook || 'शास्त्रीय स्रोत'}) कुंडली के वर्तमान ग्रह-भाव विन्यास पर लागू।`;
      extractedConditions.push({
        ruleId: r.id || null,
        sourceBook: r.sourceBook || null,
        textHi: Array.isArray(condText) ? condText.join('; ') : String(condText),
        provenance: 'classical_engine'
      });
    }
    for (const mc of overlay.markedConditions) {
      extractedConditions.push({
        ruleId: null,
        sourceBook: 'व्यक्तिगत चिह्नित शर्त',
        textHi: typeof mc === 'string' ? mc : (mc.textHi || mc.label || JSON.stringify(mc)),
        provenance: 'user_modified_interpretation'
      });
    }

    // Exceptions & cancellations + user addedExceptions
    const chartCancellations = stExceptions?.data?.chartCancellations || [];
    const sutraExceptions = stExceptions?.data?.sutraExceptions || [];
    const rejectedRules = stExceptions?.data?.rejectedRules || [];
    const allExceptions = [
      ...chartCancellations.map(c => ({ type: c.type || 'cancellation', titleHi: c.titleHi || '', detailHi: c.detailHi || '', provenance: 'classical_engine' })),
      ...sutraExceptions.map(e => ({ type: 'sutra_exception', titleHi: e.titleHi || e.ref || '', detailHi: e.detailHi || e.textHi || '', provenance: 'classical_engine' })),
      ...overlay.addedExceptions.map(ae => ({ type: 'user_exception', titleHi: 'ज्योतिषी द्वारा जोड़ा गया अपवाद', detailHi: typeof ae === 'string' ? ae : (ae.textHi || ae.detailHi || JSON.stringify(ae)), provenance: 'user_modified_interpretation' }))
    ];

    // Possible time periods (Section 17): only if dasha or gochar provides grounded windows; never fabricate dates
    const dashaData = stDasha?.data || {};
    const gocharDataEval = stGochar?.data || {};
    const timeWindows = [];
    if (dashaData.available && dashaData.current) {
      if (dashaData.current.md) {
        timeWindows.push({
          tier: 'MD',
          labelHi: `${dashaData.current.md.lordHi || dashaData.current.md.lordCode} महादशा`,
          startUtc: dashaData.current.md.startUtc || null,
          endUtc: dashaData.current.md.endUtc || null,
          relevanceHi: (dashaData.current.md.eval?.reasonsHi || []).join('; ') || 'सक्रिय महादशा अवधि'
        });
      }
      if (dashaData.current.ad) {
        timeWindows.push({
          tier: 'AD',
          labelHi: `${dashaData.current.ad.lordHi || dashaData.current.ad.lordCode} अंतर्दशा`,
          startUtc: dashaData.current.ad.startUtc || null,
          endUtc: dashaData.current.ad.endUtc || null,
          relevanceHi: (dashaData.current.ad.eval?.reasonsHi || []).join('; ') || 'सक्रिय अंतर्दशा अवधि'
        });
      }
      if (dashaData.current.pd) {
        timeWindows.push({
          tier: 'PD',
          labelHi: `${dashaData.current.pd.lordHi || dashaData.current.pd.lordCode} प्रत्यंतर दशा`,
          startUtc: dashaData.current.pd.startUtc || null,
          endUtc: dashaData.current.pd.endUtc || null,
          relevanceHi: (dashaData.current.pd.eval?.reasonsHi || []).join('; ') || 'सक्रिय प्रत्यंतर अवधि'
        });
      }
    }
    const timePeriodsSupported = timeWindows.length > 0 && (dashaData.signal === 'supporting' || gocharDataEval.doubleTransitActive || gocharDataEval.signal === 'supporting');
    const timePeriodsSummaryHi = timeWindows.length > 0
      ? `दशा-गोचर आधार पर चिह्नित अवधि: ${timeWindows.map(w => `${w.labelHi}${w.startUtc && w.endUtc ? ` (${String(w.startUtc).slice(0, 10)} से ${String(w.endUtc).slice(0, 10)})` : ''}`).join(' → ')}। ${gocharDataEval.doubleTransitActive ? 'दोहरा गोचर (Double Transit) सक्रिय है।' : ''}`
      : 'पर्याप्त दशा/गोचर प्रमाण के अभाव में निश्चित समयावधि घोषित नहीं की गई है (शास्त्रीय अनुशासन अनुसार काल्पनिक तिथि निषिद्ध)।';

    const supportingItems = res.supportingFactors || stSupport?.data?.items || [];
    const opposingItems = res.opposingFactors || stOppose?.data?.items || [];
    const contradictionNotesHi = stConclusion?.data?.contradictionNotesHi || [];
    const missingInfo = res.missingInformationAndUncertainty || stEvidence?.data?.missingInformationAndUncertainty || [];
    const evidenceLabel = res.evidenceLabel || stEvidence?.data?.evidenceLabel || EVIDENCE_LABELS.INSUFFICIENT;
    const evidenceLabelHi = res.evidenceLabelHi || stEvidence?.data?.evidenceLabelHi || EVIDENCE_LABEL_HI[evidenceLabel] || evidenceLabel;

    const finalTextHi = overlay.isPersonallyEdited && overlay.personalConclusionHi
      ? overlay.personalConclusionHi
      : engineConclusionHi;

    // Build explicit 1..20 sections
    const rawSections = {
      1: {
        number: 1,
        key: SECTION_20_SCHEMA[0].key,
        titleEn: SECTION_20_SCHEMA[0].titleEn,
        titleHi: SECTION_20_SCHEMA[0].titleHi,
        status: res.ok === false ? 'insufficient' : 'evaluated',
        summaryHi: `प्रश्न: "${questionText || topic.titleHi}" → चिह्नित विषय: ${topic.titleHi} (${topic.titleEn || topic.id})।`,
        data: {
          questionText,
          topicId: topic.id,
          topicTitleHi: topic.titleHi,
          topicTitleEn: topic.titleEn || '',
          subtitleHi: topic.subtitleHi || ''
        }
      },
      2: {
        number: 2,
        key: SECTION_20_SCHEMA[1].key,
        titleEn: SECTION_20_SCHEMA[1].titleEn,
        titleHi: SECTION_20_SCHEMA[1].titleHi,
        status: stHouses?.status || 'evaluated',
        summaryHi: stHouses?.summaryHi || `मुख्य भाव H${(topic.primaryHouses || []).join(', H')} एवं सहायक भाव H${(topic.secondaryHouses || []).join(', H')}।`,
        data: {
          primaryHouses: topic.primaryHouses || [],
          secondaryHouses: topic.secondaryHouses || [],
          cautionHouses: topic.cautionHouses || [],
          assessments: houseAssessments
        }
      },
      3: {
        number: 3,
        key: SECTION_20_SCHEMA[2].key,
        titleEn: SECTION_20_SCHEMA[2].titleEn,
        titleHi: SECTION_20_SCHEMA[2].titleHi,
        status: stLords?.status || 'evaluated',
        summaryHi: stLords?.summaryHi || 'संबंधित भावेशों का मूल्यांकन।',
        data: { lords: lordAssessments }
      },
      4: {
        number: 4,
        key: SECTION_20_SCHEMA[3].key,
        titleEn: SECTION_20_SCHEMA[3].titleEn,
        titleHi: SECTION_20_SCHEMA[3].titleHi,
        status: stKarakas?.status || 'evaluated',
        summaryHi: stKarakas?.summaryHi || 'नैसर्गिक कारकों का परीक्षण।',
        data: { karakas: karakaAssessments }
      },
      5: {
        number: 5,
        key: SECTION_20_SCHEMA[4].key,
        titleEn: SECTION_20_SCHEMA[4].titleEn,
        titleHi: SECTION_20_SCHEMA[4].titleHi,
        status: planetaryPlacements.length ? 'evaluated' : 'missing',
        summaryHi: planetaryPlacements.length
          ? planetaryPlacements.map(p => `${p.nameHi} (${p.roleHi}) → H${p.house ?? '?'} ${p.signHi} [${p.dignityHi}]`).join(' | ')
          : 'संबंधित ग्रह स्थिति डेटा अनुपलब्ध।',
        data: { placements: planetaryPlacements }
      },
      6: {
        number: 6,
        key: SECTION_20_SCHEMA[5].key,
        titleEn: SECTION_20_SCHEMA[5].titleEn,
        titleHi: SECTION_20_SCHEMA[5].titleHi,
        status: stHouses?.status || 'evaluated',
        summaryHi: `D1 जन्म कुंडली में मुख्य भाव (${stHouses?.status || 'evaluated'}), भावेश (${stLords?.status || 'evaluated'}) एवं कारक (${stKarakas?.status || 'evaluated'}) का संयुक्त परीक्षण।`,
        data: {
          houseSignal: stHouses?.status || null,
          lordSignal: stLords?.status || null,
          karakaSignal: stKarakas?.status || null,
          specializedSummary: stNatal?.data?.meta || null
        }
      },
      7: {
        number: 7,
        key: SECTION_20_SCHEMA[6].key,
        titleEn: SECTION_20_SCHEMA[6].titleEn,
        titleHi: SECTION_20_SCHEMA[6].titleHi,
        status: stVarga?.status || 'missing',
        summaryHi: stVarga?.summaryHi || `प्रमुख वर्ग कुंडली (${topic.primaryVarga || 'D9'}) परीक्षण।`,
        data: stVarga?.data || { primaryVarga: topic.primaryVarga || 'D9', vargaReports: [], missingVargas: [topic.primaryVarga || 'D9'] }
      },
      8: {
        number: 8,
        key: SECTION_20_SCHEMA[7].key,
        titleEn: SECTION_20_SCHEMA[7].titleEn,
        titleHi: SECTION_20_SCHEMA[7].titleHi,
        status: stStrength?.status || 'missing',
        summaryHi: stStrength?.summaryHi || 'ग्रह बल एवं अवस्था का मूल्यांकन।',
        data: stStrength?.data || { rows: [], hasShadbala: false }
      },
      9: {
        number: 9,
        key: SECTION_20_SCHEMA[8].key,
        titleEn: SECTION_20_SCHEMA[8].titleEn,
        titleHi: SECTION_20_SCHEMA[8].titleHi,
        status: stNatal?.status || 'neutral',
        summaryHi: stNatal?.summaryHi || 'कोई विशेष योग चिह्नित नहीं।',
        data: {
          patterns: stNatal?.data?.patterns || [],
          specializedMeta: stNatal?.data?.meta || {}
        }
      },
      10: {
        number: 10,
        key: SECTION_20_SCHEMA[9].key,
        titleEn: SECTION_20_SCHEMA[9].titleEn,
        titleHi: SECTION_20_SCHEMA[9].titleHi,
        status: stRules?.status || 'neutral',
        summaryHi: stRules?.summaryHi || `${applicableRules.length} शास्त्रीय सूत्र संदर्भ।`,
        data: {
          rules: applicableRules,
          sourceReferences: res.sourceReferences || [],
          relevantGurujiLessons: res.relevantGurujiLessons || [],
          userAddedReferences: overlay.addedReferences
        }
      },
      11: {
        number: 11,
        key: SECTION_20_SCHEMA[10].key,
        titleEn: SECTION_20_SCHEMA[10].titleEn,
        titleHi: SECTION_20_SCHEMA[10].titleHi,
        status: extractedConditions.length ? 'evaluated' : 'none',
        summaryHi: extractedConditions.length
          ? `${extractedConditions.length} लागू होने की शर्तें चिह्नित (${overlay.markedConditions.length} व्यक्तिगत चिह्नित सहित)।`
          : 'कुंडली पर कोई विशिष्ट अतिरिक्त शर्त चिह्नित नहीं हुई।',
        data: { conditions: extractedConditions }
      },
      12: {
        number: 12,
        key: SECTION_20_SCHEMA[11].key,
        titleEn: SECTION_20_SCHEMA[11].titleEn,
        titleHi: SECTION_20_SCHEMA[11].titleHi,
        status: allExceptions.length ? 'exceptions_found' : 'evaluated',
        summaryHi: stExceptions?.summaryHi || `${allExceptions.length} अपवाद/परिहार एवं ${rejectedRules.length} अस्वीकृत सूत्र।`,
        data: {
          exceptions: allExceptions,
          rejectedRules,
          chartCancellations,
          sutraExceptions
        }
      },
      13: {
        number: 13,
        key: SECTION_20_SCHEMA[12].key,
        titleEn: SECTION_20_SCHEMA[12].titleEn,
        titleHi: SECTION_20_SCHEMA[12].titleHi,
        status: supportingItems.length ? 'supporting' : 'none',
        summaryHi: `${supportingItems.length} सहायक / अनुकूल ज्योतिषीय संकेत।`,
        data: { count: supportingItems.length, items: supportingItems }
      },
      14: {
        number: 14,
        key: SECTION_20_SCHEMA[13].key,
        titleEn: SECTION_20_SCHEMA[13].titleEn,
        titleHi: SECTION_20_SCHEMA[13].titleHi,
        status: opposingItems.length ? 'opposing' : 'none',
        summaryHi: `${opposingItems.length} बाधक / सावधानी संकेत।`,
        data: { count: opposingItems.length, items: opposingItems }
      },
      15: {
        number: 15,
        key: SECTION_20_SCHEMA[14].key,
        titleEn: SECTION_20_SCHEMA[14].titleEn,
        titleHi: SECTION_20_SCHEMA[14].titleHi,
        status: stDasha?.status || 'missing',
        summaryHi: stDasha?.summaryHi || 'विंशोत्तरी दशा डेटा अनुपलब्ध।',
        data: dashaData
      },
      16: {
        number: 16,
        key: SECTION_20_SCHEMA[15].key,
        titleEn: SECTION_20_SCHEMA[15].titleEn,
        titleHi: SECTION_20_SCHEMA[15].titleHi,
        status: stGochar?.status || 'missing',
        summaryHi: stGochar?.summaryHi || 'गोचर (Gochar) डेटा अनुपलब्ध।',
        data: gocharDataEval
      },
      17: {
        number: 17,
        key: SECTION_20_SCHEMA[16].key,
        titleEn: SECTION_20_SCHEMA[16].titleEn,
        titleHi: SECTION_20_SCHEMA[16].titleHi,
        status: timePeriodsSupported ? 'supported' : (timeWindows.length ? 'partial' : 'insufficient'),
        summaryHi: timePeriodsSummaryHi,
        data: {
          sufficientlySupported: timePeriodsSupported,
          windows: timeWindows,
          doubleTransitActive: Boolean(gocharDataEval.doubleTransitActive)
        }
      },
      18: {
        number: 18,
        key: SECTION_20_SCHEMA[17].key,
        titleEn: SECTION_20_SCHEMA[17].titleEn,
        titleHi: SECTION_20_SCHEMA[17].titleHi,
        status: evidenceLabel,
        summaryHi: `${evidenceLabelHi}। ${missingInfo.length ? `अनिश्चित/अनुपलब्ध बिंदु: ${missingInfo.length}।` : 'सभी प्रमुख घटक उपलब्ध।'}`,
        data: {
          evidenceLabel,
          evidenceLabelHi,
          evidenceAssessment: res.evidenceAssessment || stEvidence?.data?.evidenceAssessment || null,
          weightsUsed: res.weightsUsed || stEvidence?.data?.weightsUsed || null,
          methodologyDisclosure: res.methodologyDisclosure || null,
          missingInformationAndUncertainty: missingInfo
        }
      },
      19: {
        number: 19,
        key: SECTION_20_SCHEMA[18].key,
        titleEn: SECTION_20_SCHEMA[18].titleEn,
        titleHi: SECTION_20_SCHEMA[18].titleHi,
        status: contradictionNotesHi.length ? 'mixed' : 'evaluated',
        summaryHi: [
          ...contradictionNotesHi,
          `सहायक संकेत (${supportingItems.length}) बनाम बाधक संकेत (${opposingItems.length}) के संतुलित मूल्यांकन के आधार पर निष्कर्ष निर्मित।`,
          overlay.personalObservationsHi ? `ज्योतिषी की व्यक्तिगत टिप्पणी: ${overlay.personalObservationsHi}` : ''
        ].filter(Boolean).join(' '),
        data: {
          hasContradiction: Boolean(stConclusion?.data?.hasContradiction || (supportingItems.length > 0 && opposingItems.length > 0)),
          contradictionNotesHi,
          engineReasoningSummaryHi: engineConclusionHi,
          personalObservationsHi: overlay.personalObservationsHi,
          disclaimerHi: res.disclaimerHi || topic.disclaimerHi || null
        }
      },
      20: {
        number: 20,
        key: SECTION_20_SCHEMA[19].key,
        titleEn: SECTION_20_SCHEMA[19].titleEn,
        titleHi: SECTION_20_SCHEMA[19].titleHi,
        status: overlay.isPersonallyEdited ? 'personally_edited' : 'engine_generated',
        isPersonallyEdited: overlay.isPersonallyEdited,
        provenance: overlay.provenance,
        provenanceLabelHi: overlay.provenanceLabelHi,
        summaryHi: finalTextHi,
        data: {
          finalConclusionHi: finalTextHi,
          engineConclusionHi,
          personalConclusionHi: overlay.personalConclusionHi,
          personalObservationsHi: overlay.personalObservationsHi,
          isPersonallyEdited: overlay.isPersonallyEdited,
          provenance: overlay.provenance,
          provenanceLabelHi: overlay.provenanceLabelHi,
          editedAt: overlay.editedAt,
          editorName: overlay.editorName,
          overlayVersion: overlay.overlayVersion,
          disclaimerHi: res.disclaimerHi || topic.disclaimerHi || null
        }
      }
    };

    const sectionsList = [];
    for (let i = 1; i <= 20; i++) {
      sectionsList.push(rawSections[i]);
    }

    return {
      ok: res.ok !== false,
      standardVersion: 'section7-20sec-1.0.0',
      moduleVersion: MODULE_VERSION,
      engineVersion: res.engineVersion || null,
      topicId: topic.id,
      topicTitleHi: topic.titleHi,
      questionText,
      evidenceLabel,
      evidenceLabelHi,
      isPersonallyEdited: overlay.isPersonallyEdited,
      provenance: overlay.provenance,
      provenanceLabelHi: overlay.provenanceLabelHi,
      engineConclusionHi,
      finalConclusionHi: finalTextHi,
      sectionCount: 20,
      sections: rawSections,
      sectionsList
    };
  }

  // =========================================================================
  // 7. PUBLIC UMD EXPORTS
  // =========================================================================

  return {
    MODULE_VERSION,
    EVIDENCE_LABELS,
    PROVENANCE_LABELS,
    SECTION_20_SCHEMA,
    calcVargaSign,
    analyzeCareerChange,
    analyzeFamilyAndParents,
    analyzeSpirituality,
    formatTo20SectionFaladesh
  };
});
