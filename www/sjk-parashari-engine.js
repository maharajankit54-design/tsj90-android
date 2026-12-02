'use strict';
/**
 * Shreeji Jyotish Kendra — Ultimate Release (Subagent 2)
 * Classical Parashari Reasoning Engine (Browser + Node UMD)
 *
 * Pure, zero-dependency Brihat Parashara Hora Shastra (BPHS) & Jaimini structural
 * analysis and rigorous Yoga evaluation engine.
 *
 * Strict invariants:
 * - Never mutates input chart or gochar objects.
 * - Never fabricates missing divisional charts (D9/D10) by falling back to D1.
 * - Assigns strictly one of the 6 canonical yoga statuses.
 */
(function initSjkParashariEngine(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkParashariEngine = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function buildSjkParashariEngine(global) {

  /* =========================================================================
   * 1. CLASSICAL CONSTANTS & METADATA
   * ========================================================================= */

  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const SIGN_NAMES_EN = [
    '', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];

  const SIGN_LORDS = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };

  const SIGN_MODALITY = {
    1: 'Chara', 4: 'Chara', 7: 'Chara', 10: 'Chara',
    2: 'Sthira', 5: 'Sthira', 8: 'Sthira', 11: 'Sthira',
    3: 'Dwiswabhava', 6: 'Dwiswabhava', 9: 'Dwiswabhava', 12: 'Dwiswabhava'
  };

  const MODALITY_HI = {
    Chara: 'चर',
    Sthira: 'स्थिर',
    Dwiswabhava: 'द्विस्वभाव'
  };

  const PLANET_META = {
    Su: { code: 'Su', nameEn: 'Sun', nameHi: 'सूर्य', shortHi: 'सू' },
    Mo: { code: 'Mo', nameEn: 'Moon', nameHi: 'चन्द्र', shortHi: 'चं' },
    Ma: { code: 'Ma', nameEn: 'Mars', nameHi: 'मंगल', shortHi: 'मं' },
    Me: { code: 'Me', nameEn: 'Mercury', nameHi: 'बुध', shortHi: 'बु' },
    Ju: { code: 'Ju', nameEn: 'Jupiter', nameHi: 'गुरु', shortHi: 'गु' },
    Ve: { code: 'Ve', nameEn: 'Venus', nameHi: 'शुक्र', shortHi: 'शु' },
    Sa: { code: 'Sa', nameEn: 'Saturn', nameHi: 'शनि', shortHi: 'श' },
    Ra: { code: 'Ra', nameEn: 'Rahu', nameHi: 'राहु', shortHi: 'रा' },
    Ke: { code: 'Ke', nameEn: 'Ketu', nameHi: 'केतु', shortHi: 'के' }
  };

  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const GRAHA_YUDDHA_PLANETS = new Set(['Ma', 'Me', 'Ju', 'Ve', 'Sa']);

  const DRISHTI_OFFSETS = {
    Su: [7],
    Mo: [7],
    Me: [7],
    Ve: [7],
    Ma: [4, 7, 8],
    Ju: [5, 7, 9],
    Sa: [3, 7, 10],
    Ra: [5, 7, 9],
    Ke: [5, 7, 9]
  };

  const EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8 };
  const DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2 };
  const MOOLTRIKONA_SIGN = { Su: 5, Mo: 2, Ma: 1, Me: 6, Ju: 9, Ve: 7, Sa: 11 };
  const OWN_SIGNS = {
    Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6],
    Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8]
  };

  const SHADBALA_MIN_RUPAS = {
    Su: 6.5, Mo: 6.0, Ma: 5.0, Me: 7.0, Ju: 6.5, Ve: 5.5, Sa: 5.0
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

  const NATURE_LABELS_HI = {
    'Yogakaraka': 'योगकारक',
    'Functional Benefic': 'कारक (शुभ)',
    'Functional Malefic': 'अकारक (पाप)',
    'Neutral': 'सम (तटस्थ)',
    'Maraka': 'मारक',
    'Badhaka': 'बाधक'
  };

  const YOGA_STATUSES = Object.freeze({
    FORMED: 'Formed',
    PARTIALLY_FORMED: 'Partially formed',
    WEAKENED: 'Weakened',
    CANCELLED_OR_MODIFIED: 'Cancelled or modified',
    POTENTIALLY_ACTIVATED: 'Potentially activated',
    INSUFFICIENT_EVIDENCE: 'Insufficient evidence'
  });

  const YOGA_STATUS_HI = Object.freeze({
    'Formed': 'पूर्णतः निर्मित',
    'Partially formed': 'आंशिक रूप से निर्मित',
    'Weakened': 'दुर्बल / क्षीण',
    'Cancelled or modified': 'भंग अथवा परिवर्तित',
    'Potentially activated': 'दशा/गोचर द्वारा सक्रिय संभावित',
    'Insufficient evidence': 'अपर्याप्त प्रमाण'
  });

  const KENDRA_HOUSES = new Set([1, 4, 7, 10]);
  const TRIKONA_HOUSES = new Set([1, 5, 9]);
  const DUSTHANA_HOUSES = new Set([6, 8, 12]);
  const UPACHAYA_HOUSES = new Set([3, 6, 10, 11]);
  const MARAKA_HOUSES = new Set([2, 7]);
  const MANGAL_DOSHA_HOUSES = new Set([1, 2, 4, 7, 8, 12]);

  const BADHAKA_HOUSE_BY_MODALITY = {
    Chara: 11,
    Sthira: 9,
    Dwiswabhava: 7
  };

  /* =========================================================================
   * 2. COMPLETE 12-LAGNA FUNCTIONAL NATURE TABLE (BPHS Ch. 34)
   * ========================================================================= */

  function makeFnEntry(nature, houses, opts = {}) {
    const isYogakaraka = Boolean(opts.isYogakaraka || nature === 'Yogakaraka');
    const isMaraka = Boolean(opts.isMaraka || nature === 'Maraka');
    const isBadhaka = Boolean(opts.isBadhaka || nature === 'Badhaka');
    const roles = [nature];
    if (isYogakaraka && !roles.includes('Yogakaraka')) roles.push('Yogakaraka');
    if (isMaraka && !roles.includes('Maraka')) roles.push('Maraka');
    if (isBadhaka && !roles.includes('Badhaka')) roles.push('Badhaka');
    const rolesHi = roles.map(r => NATURE_LABELS_HI[r] || r);
    return Object.freeze({
      nature,
      labelHi: NATURE_LABELS_HI[nature] || nature,
      houses: Object.freeze(houses.slice()),
      isYogakaraka,
      isMaraka,
      isBadhaka,
      roles: Object.freeze(roles),
      rolesHi: Object.freeze(rolesHi),
      noteHi: opts.noteHi || ''
    });
  }

  const NODE_DEFAULT_RA = makeFnEntry('Neutral', [], {
    noteHi: 'छायाग्रह — राशीश, भावेश व युति/दृष्टि के अनुसार शुभाशुभ फल।'
  });
  const NODE_DEFAULT_KE = makeFnEntry('Neutral', [], {
    noteHi: 'छायाग्रह — राशीश, भावेश व युति/दृष्टि के अनुसार शुभाशुभ फल।'
  });

  /**
   * Complete 12-Lagna Parashari functional nature map (keys 1..12).
   * Each Lagna maps Su, Mo, Ma, Me, Ju, Ve, Sa, Ra, Ke to its classical
   * functional nature (Yogakaraka / Functional Benefic / Functional Malefic /
   * Neutral / Maraka / Badhaka) with Hindi labels and secondary roles.
   */
  const FUNCTIONAL_NATURE_BY_LAGNA = Object.freeze({
    // 1. Mesha (Aries) — Chara Lagna, Badhaka = 11 (Sa)
    1: Object.freeze({
      Su: makeFnEntry('Functional Benefic', [5], { noteHi: 'पंचमेश (त्रिकोण स्वामी) — परम शुभ।' }),
      Mo: makeFnEntry('Functional Benefic', [4], { noteHi: 'चतुर्थेश (केंद्र स्वामी) — शुभ फलदायी।' }),
      Ma: makeFnEntry('Functional Benefic', [1, 8], { noteHi: 'लग्नेश होने से अष्टमेश दोष मुक्त — शुभ।' }),
      Me: makeFnEntry('Functional Malefic', [3, 6], { noteHi: 'तृतीयेश व षष्ठेश — अकारक पाप ग्रह।' }),
      Ju: makeFnEntry('Functional Benefic', [9, 12], { noteHi: 'नवमेश (भाग्येश) — प्रमुख शुभ कारक।' }),
      Ve: makeFnEntry('Maraka', [2, 7], { isMaraka: true, noteHi: 'द्वितीयेश व सप्तमेश — प्रबल मारक व अकारक।' }),
      Sa: makeFnEntry('Badhaka', [10, 11], { isBadhaka: true, noteHi: 'एकादशेश होने से बाधकेश व अकारक।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 2. Vrishabha (Taurus) — Sthira Lagna, Badhaka = 9 (Sa)
    2: Object.freeze({
      Su: makeFnEntry('Functional Benefic', [4], { noteHi: 'चतुर्थेश (केंद्र स्वामी) — शुभ।' }),
      Mo: makeFnEntry('Functional Malefic', [3], { noteHi: 'तृतीयेश — अकारक।' }),
      Ma: makeFnEntry('Maraka', [7, 12], { isMaraka: true, noteHi: 'सप्तमेश (मारक) व द्वादशेश — अकारक।' }),
      Me: makeFnEntry('Functional Benefic', [2, 5], { isMaraka: true, noteHi: 'पंचमेश (त्रिकोण) व द्वितीयेश — शुभ कारक।' }),
      Ju: makeFnEntry('Functional Malefic', [8, 11], { noteHi: 'अष्टमेश व एकादशेश — प्रबल अकारक।' }),
      Ve: makeFnEntry('Functional Benefic', [1, 6], { noteHi: 'लग्नेश होने से शुभ कारक।' }),
      Sa: makeFnEntry('Yogakaraka', [9, 10], { isYogakaraka: true, isBadhaka: true, noteHi: 'नवमेश व दशमेश — परम योगकारक (स्थिर लग्न में नवमेश बाधक भी)।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 3. Mithuna (Gemini) — Dwiswabhava Lagna, Badhaka = 7 (Ju)
    3: Object.freeze({
      Su: makeFnEntry('Functional Malefic', [3], { noteHi: 'तृतीयेश — अकारक।' }),
      Mo: makeFnEntry('Maraka', [2], { isMaraka: true, noteHi: 'द्वितीयेश (मारक भाव स्वामी, किंतु चन्द्र स्वतः मारक नहीं)।' }),
      Ma: makeFnEntry('Functional Malefic', [6, 11], { noteHi: 'षष्ठेश व एकादशेश — प्रबल अकारक।' }),
      Me: makeFnEntry('Functional Benefic', [1, 4], { noteHi: 'लग्नेश व चतुर्थेश — शुभ कारक।' }),
      Ju: makeFnEntry('Badhaka', [7, 10], { isBadhaka: true, isMaraka: true, noteHi: 'सप्तमेश (बाधक व मारक) तथा केंद्राधिपति दोष युक्त।' }),
      Ve: makeFnEntry('Functional Benefic', [5, 12], { noteHi: 'पंचमेश (त्रिकोण) — मिथुन लग्न का प्रमुख शुभ ग्रह।' }),
      Sa: makeFnEntry('Functional Benefic', [8, 9], { noteHi: 'नवमेश (भाग्येश) होने से शुभ, अष्टमेश होने से मिश्रित।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 4. Karka (Cancer) — Chara Lagna, Badhaka = 11 (Ve)
    4: Object.freeze({
      Su: makeFnEntry('Maraka', [2], { isMaraka: true, noteHi: 'द्वितीयेश (मारक स्थान स्वामी, सूर्य स्वतः मारक दोष से मुक्त)।' }),
      Mo: makeFnEntry('Functional Benefic', [1], { noteHi: 'लग्नेश — प्रमुख शुभ।' }),
      Ma: makeFnEntry('Yogakaraka', [5, 10], { isYogakaraka: true, noteHi: 'पंचमेश व दशमेश — परम योगकारक।' }),
      Me: makeFnEntry('Functional Malefic', [3, 12], { noteHi: 'तृतीयेश व द्वादशेश — अकारक।' }),
      Ju: makeFnEntry('Functional Benefic', [6, 9], { noteHi: 'नवमेश (भाग्येश) — शुभ कारक।' }),
      Ve: makeFnEntry('Badhaka', [4, 11], { isBadhaka: true, noteHi: 'एकादशेश होने से बाधकेश व अकारक।' }),
      Sa: makeFnEntry('Maraka', [7, 8], { isMaraka: true, noteHi: 'सप्तमेश (मारक) व अष्टमेश — प्रबल अकारक व मारक।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 5. Simha (Leo) — Sthira Lagna, Badhaka = 9 (Ma)
    5: Object.freeze({
      Su: makeFnEntry('Functional Benefic', [1], { noteHi: 'लग्नेश — प्रमुख शुभ।' }),
      Mo: makeFnEntry('Neutral', [12], { noteHi: 'द्वादशेश — सम (संगति के अनुसार फल)।' }),
      Ma: makeFnEntry('Yogakaraka', [4, 9], { isYogakaraka: true, isBadhaka: true, noteHi: 'चतुर्थेश व नवमेश — परम योगकारक (स्थिर लग्न में नवमेश बाधक भी)।' }),
      Me: makeFnEntry('Maraka', [2, 11], { isMaraka: true, noteHi: 'द्वितीयेश (मारक) व एकादशेश — धनदायी पर मारक/अकारक।' }),
      Ju: makeFnEntry('Functional Benefic', [5, 8], { noteHi: 'पंचमेश (त्रिकोण) — शुभ कारक।' }),
      Ve: makeFnEntry('Functional Malefic', [3, 10], { noteHi: 'तृतीयेश व दशमेश — अकारक।' }),
      Sa: makeFnEntry('Maraka', [6, 7], { isMaraka: true, noteHi: 'षष्ठेश व सप्तमेश — प्रबल मारक व अकारक।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 6. Kanya (Virgo) — Dwiswabhava Lagna, Badhaka = 7 (Ju)
    6: Object.freeze({
      Su: makeFnEntry('Neutral', [12], { noteHi: 'द्वादशेश — सम (संगति के अनुसार फल)।' }),
      Mo: makeFnEntry('Functional Malefic', [11], { noteHi: 'एकादशेश — अकारक।' }),
      Ma: makeFnEntry('Functional Malefic', [3, 8], { noteHi: 'तृतीयेश व अष्टमेश — प्रबल अकारक।' }),
      Me: makeFnEntry('Functional Benefic', [1, 10], { noteHi: 'लग्नेश व दशमेश — प्रमुख शुभ।' }),
      Ju: makeFnEntry('Badhaka', [4, 7], { isBadhaka: true, isMaraka: true, noteHi: 'सप्तमेश (बाधक व मारक) तथा केंद्राधिपति दोष युक्त।' }),
      Ve: makeFnEntry('Functional Benefic', [2, 9], { isMaraka: true, noteHi: 'नवमेश (भाग्येश) व द्वितीयेश — कन्या लग्न का प्रमुख शुभ ग्रह।' }),
      Sa: makeFnEntry('Neutral', [5, 6], { noteHi: 'पंचमेश (शुभ) व षष्ठेश (अशुभ) — मिश्रित / सम।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 7. Tula (Libra) — Chara Lagna, Badhaka = 11 (Su)
    7: Object.freeze({
      Su: makeFnEntry('Badhaka', [11], { isBadhaka: true, noteHi: 'एकादशेश — चर लग्न के लिए बाधकेश व अकारक।' }),
      Mo: makeFnEntry('Functional Benefic', [10], { noteHi: 'दशमेश (केंद्र स्वामी) — शुभ।' }),
      Ma: makeFnEntry('Maraka', [2, 7], { isMaraka: true, noteHi: 'द्वितीयेश व सप्तमेश — प्रबल मारक व अकारक।' }),
      Me: makeFnEntry('Functional Benefic', [9, 12], { noteHi: 'नवमेश (भाग्येश) — शुभ कारक।' }),
      Ju: makeFnEntry('Functional Malefic', [3, 6], { noteHi: 'तृतीयेश व षष्ठेश — अकारक।' }),
      Ve: makeFnEntry('Functional Benefic', [1, 8], { noteHi: 'लग्नेश होने से अष्टमेश दोष मुक्त — शुभ।' }),
      Sa: makeFnEntry('Yogakaraka', [4, 5], { isYogakaraka: true, noteHi: 'चतुर्थेश व पंचमेश — परम योगकारक।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 8. Vrishchika (Scorpio) — Sthira Lagna, Badhaka = 9 (Mo)
    8: Object.freeze({
      Su: makeFnEntry('Functional Benefic', [10], { noteHi: 'दशमेश — प्रमुख शुभ कारक।' }),
      Mo: makeFnEntry('Functional Benefic', [9], { isBadhaka: true, noteHi: 'नवमेश (भाग्येश) — शुभ कारक (स्थिर लग्न में नवमेश बाधक भी)।' }),
      Ma: makeFnEntry('Functional Benefic', [1, 6], { noteHi: 'लग्नेश — शुभ कारक।' }),
      Me: makeFnEntry('Functional Malefic', [8, 11], { noteHi: 'अष्टमेश व एकादशेश — प्रबल अकारक।' }),
      Ju: makeFnEntry('Functional Benefic', [2, 5], { isMaraka: true, noteHi: 'पंचमेश (त्रिकोण) व द्वितीयेश — शुभ कारक।' }),
      Ve: makeFnEntry('Maraka', [7, 12], { isMaraka: true, noteHi: 'सप्तमेश (मारक) व द्वादशेश — अकारक।' }),
      Sa: makeFnEntry('Neutral', [3, 4], { noteHi: 'तृतीयेश व चतुर्थेश — सम / मिश्रित।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 9. Dhanu (Sagittarius) — Dwiswabhava Lagna, Badhaka = 7 (Me)
    9: Object.freeze({
      Su: makeFnEntry('Functional Benefic', [9], { noteHi: 'नवमेश (भाग्येश) — परम शुभ कारक।' }),
      Mo: makeFnEntry('Neutral', [8], { noteHi: 'अष्टमेश (चन्द्र को अष्टमेश दोष कम लगता है — सम)।' }),
      Ma: makeFnEntry('Functional Benefic', [5, 12], { noteHi: 'पंचमेश (त्रिकोण) — शुभ कारक।' }),
      Me: makeFnEntry('Badhaka', [7, 10], { isBadhaka: true, isMaraka: true, noteHi: 'सप्तमेश (बाधक व मारक) व दशमेश — बाधक/मारक प्रभाव।' }),
      Ju: makeFnEntry('Functional Benefic', [1, 4], { noteHi: 'लग्नेश व चतुर्थेश — प्रमुख शुभ।' }),
      Ve: makeFnEntry('Functional Malefic', [6, 11], { noteHi: 'षष्ठेश व एकादशेश — प्रबल अकारक।' }),
      Sa: makeFnEntry('Maraka', [2, 3], { isMaraka: true, noteHi: 'द्वितीयेश (मारक) व तृतीयेश — मारक व अकारक।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 10. Makara (Capricorn) — Chara Lagna, Badhaka = 11 (Ma)
    10: Object.freeze({
      Su: makeFnEntry('Functional Malefic', [8], { noteHi: 'अष्टमेश — अकारक (सूर्य को अष्टमेश दोष अल्प, फिर भी अकारक)।' }),
      Mo: makeFnEntry('Maraka', [7], { isMaraka: true, noteHi: 'सप्तमेश — मारक व अकारक।' }),
      Ma: makeFnEntry('Badhaka', [4, 11], { isBadhaka: true, noteHi: 'एकादशेश होने से चर लग्न का बाधकेश व अकारक।' }),
      Me: makeFnEntry('Functional Benefic', [6, 9], { noteHi: 'नवमेश (भाग्येश) — शुभ कारक।' }),
      Ju: makeFnEntry('Functional Malefic', [3, 12], { noteHi: 'तृतीयेश व द्वादशेश — अकारक।' }),
      Ve: makeFnEntry('Yogakaraka', [5, 10], { isYogakaraka: true, noteHi: 'पंचमेश व दशमेश — परम योगकारक।' }),
      Sa: makeFnEntry('Functional Benefic', [1, 2], { isMaraka: true, noteHi: 'लग्नेश होने से प्रमुख शुभ (द्वितीयेश भी)।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 11. Kumbha (Aquarius) — Sthira Lagna, Badhaka = 9 (Ve)
    11: Object.freeze({
      Su: makeFnEntry('Maraka', [7], { isMaraka: true, noteHi: 'सप्तमेश — मारक व अकारक।' }),
      Mo: makeFnEntry('Functional Malefic', [6], { noteHi: 'षष्ठेश — अकारक।' }),
      Ma: makeFnEntry('Functional Malefic', [3, 10], { noteHi: 'तृतीयेश व दशमेश — मिश्रित / अकारक।' }),
      Me: makeFnEntry('Neutral', [5, 8], { noteHi: 'पंचमेश (शुभ) व अष्टमेश (अशुभ) — मिश्रित / सम।' }),
      Ju: makeFnEntry('Maraka', [2, 11], { isMaraka: true, noteHi: 'द्वितीयेश (मारक) व एकादशेश — धनदायी पर मारक/अकारक।' }),
      Ve: makeFnEntry('Yogakaraka', [4, 9], { isYogakaraka: true, isBadhaka: true, noteHi: 'चतुर्थेश व नवमेश — परम योगकारक (स्थिर लग्न में नवमेश बाधक भी)।' }),
      Sa: makeFnEntry('Functional Benefic', [1, 12], { noteHi: 'लग्नेश — प्रमुख शुभ।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    }),

    // 12. Meena (Pisces) — Dwiswabhava Lagna, Badhaka = 7 (Me)
    12: Object.freeze({
      Su: makeFnEntry('Functional Malefic', [6], { noteHi: 'षष्ठेश — अकारक।' }),
      Mo: makeFnEntry('Functional Benefic', [5], { noteHi: 'पंचमेश (त्रिकोण) — परम शुभ।' }),
      Ma: makeFnEntry('Functional Benefic', [2, 9], { isMaraka: true, noteHi: 'नवमेश (भाग्येश) व द्वितीयेश — प्रमुख शुभ कारक।' }),
      Me: makeFnEntry('Badhaka', [4, 7], { isBadhaka: true, isMaraka: true, noteHi: 'सप्तमेश (बाधक व मारक) तथा केंद्राधिपति दोष युक्त।' }),
      Ju: makeFnEntry('Functional Benefic', [1, 10], { noteHi: 'लग्नेश व दशमेश — प्रमुख शुभ।' }),
      Ve: makeFnEntry('Functional Malefic', [3, 8], { noteHi: 'तृतीयेश व अष्टमेश — प्रबल अकारक।' }),
      Sa: makeFnEntry('Functional Malefic', [11, 12], { noteHi: 'एकादशेश व द्वादशेश — अकारक।' }),
      Ra: NODE_DEFAULT_RA,
      Ke: NODE_DEFAULT_KE
    })
  });

  /* =========================================================================
   * 3. CORE HELPER FUNCTIONS
   * ========================================================================= */

  function normSign(s) {
    const n = Number(s);
    if (!Number.isFinite(n) || n < 1 || n > 12) return null;
    return Math.trunc(n);
  }

  function houseFrom(baseSign, targetSign) {
    const b = normSign(baseSign);
    const t = normSign(targetSign);
    if (!b || !t) return null;
    return ((t - b + 12) % 12) + 1;
  }

  function signFromHouse(lagnaSign, houseNum) {
    const l = normSign(lagnaSign);
    const h = Number(houseNum);
    if (!l || !Number.isFinite(h)) return null;
    return ((l - 1 + (((Math.trunc(h) - 1) % 12) + 12)) % 12) + 1;
  }

  function angularDistance(degA, degB) {
    if (!Number.isFinite(Number(degA)) || !Number.isFinite(Number(degB))) return null;
    const diff = Math.abs((((Number(degA) - Number(degB)) % 360) + 360) % 360);
    return diff > 180 ? 360 - diff : diff;
  }

  function resolveDignity(planetCode, p) {
    if (p && p.dignity && typeof p.dignity === 'object' && p.dignity.labelHi) {
      return { code: p.dignity.code || 'neutral', labelHi: p.dignity.labelHi };
    }
    if (typeof p?.dignity === 'string' && DIGNITY_HI[p.dignity]) {
      return { code: p.dignity, labelHi: DIGNITY_HI[p.dignity] };
    }
    const s = normSign(p?.signNum);
    if (!s) return { code: 'neutral', labelHi: 'सम' };
    if (EXALT_SIGN[planetCode] === s) return { code: 'exalted', labelHi: 'उच्च' };
    if (DEBIL_SIGN[planetCode] === s) return { code: 'debilitated', labelHi: 'नीच' };
    if (MOOLTRIKONA_SIGN[planetCode] === s) return { code: 'mooltrikona', labelHi: 'मूलत्रिकोण' };
    if ((OWN_SIGNS[planetCode] || []).includes(s)) return { code: 'own', labelHi: 'स्वगृही' };
    return { code: 'neutral', labelHi: 'सम' };
  }

  function getGrahaDrishtiHouses(fromHouse, planetCode) {
    const h = Number(fromHouse);
    if (!Number.isFinite(h) || h < 1 || h > 12) return [];
    const offsets = DRISHTI_OFFSETS[planetCode] || [7];
    return offsets.map(off => ((h - 1 + (off - 1)) % 12) + 1);
  }

  /**
   * Jaimini Rashi Drishti (Sign Aspect):
   * - Chara (1,4,7,10) aspects all Sthira (2,5,8,11) except adjacent (+1).
   * - Sthira (2,5,8,11) aspects all Chara (1,4,7,10) except adjacent (-1).
   * - Dwiswabhava (3,6,9,12) aspects all other Dwiswabhava signs.
   */
  function getJaiminiRashiDrishtiSigns(signNum) {
    const s = normSign(signNum);
    if (!s) return [];
    const mod = SIGN_MODALITY[s];
    if (mod === 'Chara') {
      const adjacent = (s % 12) + 1;
      return [2, 5, 8, 11].filter(target => target !== adjacent);
    }
    if (mod === 'Sthira') {
      const adjacent = ((s + 10) % 12) + 1;
      return [1, 4, 7, 10].filter(target => target !== adjacent);
    }
    return [3, 6, 9, 12].filter(target => target !== s);
  }

  function getShadbalaInfo(chart, code) {
    const sb = chart?.shadbala?.[code];
    if (!sb || typeof sb !== 'object') {
      return { available: false, totalRupas: null, requiredRupas: SHADBALA_MIN_RUPAS[code] ?? null, ratio: null, isStrong: null, labelHi: 'अनुपलब्ध' };
    }
    const total = Number(sb.totalRupas ?? sb.rupas ?? sb.total ?? NaN);
    if (!Number.isFinite(total)) {
      return { available: false, totalRupas: null, requiredRupas: SHADBALA_MIN_RUPAS[code] ?? null, ratio: null, isStrong: null, labelHi: 'अनुपलब्ध' };
    }
    const req = Number(sb.requiredRupas ?? SHADBALA_MIN_RUPAS[code] ?? 6.0);
    const ratio = req > 0 ? Number((total / req).toFixed(2)) : null;
    const isStrong = ratio !== null ? ratio >= 1.0 : null;
    const labelHi = ratio === null ? '—' : (ratio >= 1.15 ? 'अतिबली' : (ratio >= 1.0 ? 'बली' : (ratio >= 0.85 ? 'मध्यम' : 'निर्बल')));
    return { available: true, totalRupas: Number(total.toFixed(2)), requiredRupas: req, ratio, isStrong, labelHi };
  }

  function getSavBindus(chart, signNum, houseNum) {
    const sav = chart?.ashtakavarga?.sav || chart?.ashtakavarga?.sarvashtakavarga || null;
    if (!sav) return null;
    let val = null;
    if (Array.isArray(sav)) {
      val = sav[signNum - 1] ?? sav[houseNum - 1] ?? null;
    } else if (typeof sav === 'object') {
      val = sav[signNum] ?? sav[`sign_${signNum}`] ?? sav[String(signNum)] ?? null;
    }
    return Number.isFinite(Number(val)) ? Number(val) : null;
  }

  function resolveCurrentDashaSafe(chart, nowMs = Date.now()) {
    if (!chart) return { available: false, md: null, ad: null, pd: null, summaryHi: 'दशा डेटा अनुपलब्ध' };

    // Prefer existing ParasharaWorkstation resolver if present in browser
    if (global && global.ParasharaWorkstation && typeof global.ParasharaWorkstation.resolveCurrentDasha === 'function') {
      try {
        const res = global.ParasharaWorkstation.resolveCurrentDasha(chart, nowMs);
        if (res && (res.md || res.ad)) {
          const mdCode = res.md?.lordCode || null;
          const adCode = res.ad?.lordCode || null;
          const pdCode = res.pd?.lordCode || null;
          return {
            available: true,
            md: res.md ? { lordCode: mdCode, lordHi: res.md.lordHi || PLANET_META[mdCode]?.nameHi || mdCode, startUtc: res.md.startUtc, endUtc: res.md.endUtc } : null,
            ad: res.ad ? { lordCode: adCode, lordHi: res.ad.lordHi || PLANET_META[adCode]?.nameHi || adCode, startUtc: res.ad.startUtc, endUtc: res.ad.endUtc } : null,
            pd: res.pd ? { lordCode: pdCode, lordHi: res.pd.lordHi || PLANET_META[pdCode]?.nameHi || pdCode, startUtc: res.pd.startUtc, endUtc: res.pd.endUtc } : null,
            summaryHi: [mdCode && PLANET_META[mdCode]?.nameHi, adCode && PLANET_META[adCode]?.nameHi, pdCode && PLANET_META[pdCode]?.nameHi].filter(Boolean).join(' – ')
          };
        }
      } catch (_e) {
        // Fall through to local resolver
      }
    }

    // Local resolver supporting both chart.vimshottari and chart.dasha schemas
    const dashaRoot = chart.vimshottari || chart.dasha || null;
    if (!dashaRoot) return { available: false, md: null, ad: null, pd: null, summaryHi: 'दशा डेटा अनुपलब्ध' };

    // Direct current object format (e.g. chart.dasha.current = { md, ad, pd })
    if (dashaRoot.current && (dashaRoot.current.md || dashaRoot.current.mahadasha)) {
      const c = dashaRoot.current;
      const mdCode = typeof c.md === 'string' ? c.md : (c.md?.lordCode || c.mahadasha?.lordCode || null);
      const adCode = typeof c.ad === 'string' ? c.ad : (c.ad?.lordCode || c.antardasha?.lordCode || null);
      const pdCode = typeof c.pd === 'string' ? c.pd : (c.pd?.lordCode || c.pratyantardasha?.lordCode || null);
      return {
        available: Boolean(mdCode),
        md: mdCode ? { lordCode: mdCode, lordHi: PLANET_META[mdCode]?.nameHi || mdCode } : null,
        ad: adCode ? { lordCode: adCode, lordHi: PLANET_META[adCode]?.nameHi || adCode } : null,
        pd: pdCode ? { lordCode: pdCode, lordHi: PLANET_META[pdCode]?.nameHi || pdCode } : null,
        summaryHi: [mdCode && PLANET_META[mdCode]?.nameHi, adCode && PLANET_META[adCode]?.nameHi, pdCode && PLANET_META[pdCode]?.nameHi].filter(Boolean).join(' – ') || 'दशा डेटा अनुपलब्ध'
      };
    }

    const mds = Array.isArray(dashaRoot.mahadashas) ? dashaRoot.mahadashas : (Array.isArray(dashaRoot) ? dashaRoot : []);
    if (!mds.length) return { available: false, md: null, ad: null, pd: null, summaryHi: 'दशा डेटा अनुपलब्ध' };

    let md = mds.find(m => nowMs >= Date.parse(m.startUtc || m.start) && nowMs <= Date.parse(m.endUtc || m.end)) || mds[0];
    const ads = Array.isArray(md?.antardashas) ? md.antardashas : [];
    const ad = ads.find(a => nowMs >= Date.parse(a.startUtc || a.start) && nowMs <= Date.parse(a.endUtc || a.end)) || ads[0] || null;
    const pds = Array.isArray(ad?.pratyantardashas) ? ad.pratyantardashas : [];
    const pd = pds.find(p => nowMs >= Date.parse(p.startUtc || p.start) && nowMs <= Date.parse(p.endUtc || p.end)) || pds[0] || null;

    const mdCode = md?.lordCode || md?.lord || null;
    const adCode = ad?.lordCode || ad?.lord || null;
    const pdCode = pd?.lordCode || pd?.lord || null;

    return {
      available: Boolean(mdCode),
      md: mdCode ? { lordCode: mdCode, lordHi: md.lordHi || PLANET_META[mdCode]?.nameHi || mdCode, startUtc: md.startUtc || md.start || null, endUtc: md.endUtc || md.end || null } : null,
      ad: adCode ? { lordCode: adCode, lordHi: ad.lordHi || PLANET_META[adCode]?.nameHi || adCode, startUtc: ad.startUtc || ad.start || null, endUtc: ad.endUtc || ad.end || null } : null,
      pd: pdCode ? { lordCode: pdCode, lordHi: pd.lordHi || PLANET_META[pdCode]?.nameHi || pdCode, startUtc: pd.startUtc || pd.start || null, endUtc: pd.endUtc || pd.end || null } : null,
      summaryHi: [mdCode && PLANET_META[mdCode]?.nameHi, adCode && PLANET_META[adCode]?.nameHi, pdCode && PLANET_META[pdCode]?.nameHi].filter(Boolean).join(' – ') || 'दशा डेटा अनुपलब्ध'
    };
  }

  function extractNormalizedPlanets(chart) {
    const ascSign = normSign(chart?.lagna?.signNum);
    if (!ascSign || !chart?.planets) return null;

    const fnMap = FUNCTIONAL_NATURE_BY_LAGNA[ascSign] || {};
    const planets = {};
    const houseMap = {};
    for (let h = 1; h <= 12; h++) houseMap[h] = [];

    for (const code of PLANET_CODES_9) {
      const raw = chart.planets[code];
      if (!raw || !normSign(raw.signNum)) continue;
      const signNum = normSign(raw.signNum);
      const house = normSign(raw.houseNumber) || houseFrom(ascSign, signNum);
      const lon = Number.isFinite(Number(raw.longitudeDeg)) ? Number(raw.longitudeDeg) : null;
      const dignity = resolveDignity(code, raw);
      const shadbala = getShadbalaInfo(chart, code);
      const fn = fnMap[code] || NODE_DEFAULT_RA;
      const d9Sign = normSign(chart.vargas?.D9?.planets?.[code]?.signNum);
      const d10Sign = normSign(chart.vargas?.D10?.planets?.[code]?.signNum);

      planets[code] = {
        code,
        nameEn: PLANET_META[code].nameEn,
        nameHi: PLANET_META[code].nameHi,
        shortHi: raw.shortHi || PLANET_META[code].shortHi,
        signNum,
        signHi: raw.signHi || SIGN_NAMES_HI[signNum],
        house,
        longitudeDeg: lon,
        dignity,
        retrograde: Boolean(raw.retrograde),
        combust: Boolean(raw.combust),
        vargottama: Boolean(d9Sign && d9Sign === signNum),
        d9SignNum: d9Sign,
        d10SignNum: d10Sign,
        shadbala,
        functional: fn,
        aspectsHouses: getGrahaDrishtiHouses(house, code),
        rashiAspectsSigns: getJaiminiRashiDrishtiSigns(signNum)
      };
      houseMap[house].push(code);
    }

    // Determine natural benefic/malefic status (handling Moon Paksha & Mercury association)
    const suLon = planets.Su?.longitudeDeg;
    const moLon = planets.Mo?.longitudeDeg;
    let moonWaxing = null;
    if (suLon !== null && moLon !== null) {
      const elong = (((moLon - suLon) % 360) + 360) % 360;
      moonWaxing = elong > 0 && elong < 180;
    }

    const baseMalefics = new Set(['Su', 'Ma', 'Sa', 'Ra', 'Ke']);
    if (moonWaxing === false) baseMalefics.add('Mo');

    for (const code of Object.keys(planets)) {
      const p = planets[code];
      let naturalNature = 'Malefic';
      let naturalNatureHi = 'नैसर्गिक पाप';
      if (code === 'Ju' || code === 'Ve') {
        naturalNature = 'Benefic';
        naturalNatureHi = 'नैसर्गिक शुभ';
      } else if (code === 'Mo') {
        if (moonWaxing === true) {
          naturalNature = 'Benefic';
          naturalNatureHi = 'नैसर्गिक शुभ (शुक्ल पक्ष)';
        } else if (moonWaxing === false) {
          naturalNature = 'Malefic';
          naturalNatureHi = 'नैसर्गिक पाप (कृष्ण पक्ष)';
        } else {
          naturalNature = 'Benefic';
          naturalNatureHi = 'नैसर्गिक शुभ (पक्ष अनिर्णीत)';
        }
      } else if (code === 'Me') {
        const conjMalefic = (houseMap[p.house] || []).some(c => c !== 'Me' && baseMalefics.has(c));
        if (conjMalefic) {
          naturalNature = 'Malefic';
          naturalNatureHi = 'पाप-युक्त बुध (नैसर्गिक पापवत्)';
        } else {
          naturalNature = 'Benefic';
          naturalNatureHi = 'नैसर्गिक शुभ (अपीड़ित बुध)';
        }
      }
      p.naturalNature = naturalNature;
      p.naturalNatureHi = naturalNatureHi;
    }

    return { ascSign, planets, houseMap };
  }

  /* =========================================================================
   * 4. analyzeParashariStructure(chart)
   * ========================================================================= */

  function analyzeParashariStructure(chart) {
    const ctx = extractNormalizedPlanets(chart);
    if (!ctx) {
      return {
        valid: false,
        errorHi: 'कुंडली लग्न अथवा ग्रह डेटा अपर्याप्त है।',
        lagna: null,
        houses: [],
        planets: {},
        grahaDrishti: { byPlanet: {}, onHouse: {}, mutualAspects: [] },
        jaiminiRashiDrishti: { bySign: {}, byPlanet: {}, onHouse: {} },
        conjunctions: [],
        parivartanaYogas: [],
        argala: []
      };
    }

    const { ascSign, planets, houseMap } = ctx;
    const lagnaModality = SIGN_MODALITY[ascSign];
    const badhakaHouse = BADHAKA_HOUSE_BY_MODALITY[lagnaModality];
    const badhakaSign = signFromHouse(ascSign, badhakaHouse);
    const badhakaLord = SIGN_LORDS[badhakaSign];

    // 4.1 Graha Drishti (House-level and Planet-to-Planet)
    const grahaDrishtiOnHouse = {};
    for (let h = 1; h <= 12; h++) grahaDrishtiOnHouse[h] = [];
    const grahaDrishtiByPlanet = {};

    for (const code of Object.keys(planets)) {
      const p = planets[code];
      const aspectedPlanets = [];
      for (const targetH of p.aspectsHouses) {
        grahaDrishtiOnHouse[targetH].push(code);
        for (const occ of (houseMap[targetH] || [])) {
          if (occ !== code) aspectedPlanets.push(occ);
        }
      }
      grahaDrishtiByPlanet[code] = {
        fromHouse: p.house,
        aspectedHouses: p.aspectsHouses.slice(),
        aspectedPlanets
      };
    }

    // Mutual Graha Drishti (Paraspara Drishti)
    const mutualAspects = [];
    const presentCodes = Object.keys(planets);
    for (let i = 0; i < presentCodes.length; i++) {
      for (let j = i + 1; j < presentCodes.length; j++) {
        const a = presentCodes[i];
        const b = presentCodes[j];
        if (
          grahaDrishtiByPlanet[a].aspectedPlanets.includes(b) &&
          grahaDrishtiByPlanet[b].aspectedPlanets.includes(a)
        ) {
          mutualAspects.push({
            planets: [a, b],
            houses: [planets[a].house, planets[b].house],
            labelHi: `${planets[a].nameHi} (H${planets[a].house}) ↔ ${planets[b].nameHi} (H${planets[b].house}) परस्पर दृष्टि`
          });
        }
      }
    }

    // 4.2 Jaimini Rashi Drishti
    const rashiBySign = {};
    const rashiOnHouse = {};
    const rashiByPlanet = {};

    for (let s = 1; s <= 12; s++) {
      rashiBySign[s] = {
        signNum: s,
        signHi: SIGN_NAMES_HI[s],
        modality: SIGN_MODALITY[s],
        modalityHi: MODALITY_HI[SIGN_MODALITY[s]],
        aspectsSigns: getJaiminiRashiDrishtiSigns(s)
      };
    }

    for (let h = 1; h <= 12; h++) {
      const hSign = signFromHouse(ascSign, h);
      const aspectingSigns = getJaiminiRashiDrishtiSigns(hSign); // Rashi drishti is symmetric
      const aspectingPlanets = [];
      for (const aSign of aspectingSigns) {
        const aHouse = houseFrom(ascSign, aSign);
        for (const c of (houseMap[aHouse] || [])) {
          aspectingPlanets.push(c);
        }
      }
      rashiOnHouse[h] = {
        house: h,
        signNum: hSign,
        aspectingSigns,
        aspectingPlanets
      };
    }

    for (const code of presentCodes) {
      const p = planets[code];
      const targetSigns = p.rashiAspectsSigns;
      const targetHouses = targetSigns.map(s => houseFrom(ascSign, s));
      const targetPlanets = [];
      for (const th of targetHouses) {
        for (const occ of (houseMap[th] || [])) {
          if (occ !== code) targetPlanets.push(occ);
        }
      }
      rashiByPlanet[code] = {
        fromSign: p.signNum,
        aspectedSigns: targetSigns,
        aspectedHouses: targetHouses,
        aspectedPlanets: targetPlanets
      };
    }

    // 4.3 12-House Structural Table
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      const signNum = signFromHouse(ascSign, h);
      const lordCode = SIGN_LORDS[signNum];
      const lordObj = planets[lordCode] || null;
      const isKendra = KENDRA_HOUSES.has(h);
      const isTrikona = TRIKONA_HOUSES.has(h);
      const isDusthana = DUSTHANA_HOUSES.has(h);
      const isUpachaya = UPACHAYA_HOUSES.has(h);
      const isMaraka = MARAKA_HOUSES.has(h);
      const isBadhaka = h === badhakaHouse;

      const categories = [];
      const categoriesHi = [];
      if (isKendra) { categories.push('Kendra'); categoriesHi.push('केंद्र'); }
      if (isTrikona) { categories.push('Trikona'); categoriesHi.push('त्रिकोण'); }
      if (isDusthana) { categories.push('Dusthana'); categoriesHi.push('दुस्थान'); }
      if (isUpachaya) { categories.push('Upachaya'); categoriesHi.push('उपचय'); }
      if (isMaraka) { categories.push('Maraka'); categoriesHi.push('मारक'); }
      if (isBadhaka) { categories.push('Badhaka'); categoriesHi.push('बाधक'); }

      houses.push({
        house: h,
        signNum,
        signEn: SIGN_NAMES_EN[signNum],
        signHi: SIGN_NAMES_HI[signNum],
        modality: SIGN_MODALITY[signNum],
        modalityHi: MODALITY_HI[SIGN_MODALITY[signNum]],
        isKendra,
        isTrikona,
        isDusthana,
        isUpachaya,
        isMaraka,
        isBadhaka,
        categories,
        categoriesHi,
        lordCode,
        lordHi: PLANET_META[lordCode].nameHi,
        lordHouse: lordObj ? lordObj.house : null,
        lordSignNum: lordObj ? lordObj.signNum : null,
        lordDignity: lordObj ? lordObj.dignity : null,
        lordNaturalNature: lordObj ? lordObj.naturalNature : null,
        lordFunctionalNature: lordObj ? lordObj.functional.nature : null,
        lordFunctionalLabelHi: lordObj ? lordObj.functional.labelHi : null,
        lordShadbala: lordObj ? lordObj.shadbala : null,
        occupants: (houseMap[h] || []).map(c => ({
          code: c,
          nameHi: planets[c].nameHi,
          dignity: planets[c].dignity,
          naturalNature: planets[c].naturalNature,
          functionalNature: planets[c].functional.nature,
          functionalLabelHi: planets[c].functional.labelHi
        })),
        grahaDrishtiFrom: grahaDrishtiOnHouse[h].slice(),
        rashiDrishtiFrom: rashiOnHouse[h].aspectingPlanets.slice(),
        savBindus: getSavBindus(chart, signNum, h)
      });
    }

    // 4.4 Conjunctions (Yuti) & Planetary War (Graha Yuddha)
    const conjunctions = [];
    for (let h = 1; h <= 12; h++) {
      const occ = houseMap[h] || [];
      if (occ.length < 2) continue;
      const pairs = [];
      for (let i = 0; i < occ.length; i++) {
        for (let j = i + 1; j < occ.length; j++) {
          const pA = planets[occ[i]];
          const pB = planets[occ[j]];
          const orb = angularDistance(pA.longitudeDeg, pB.longitudeDeg);
          const isGrahaYuddha = Boolean(
            orb !== null && orb <= 1.0 &&
            GRAHA_YUDDHA_PLANETS.has(pA.code) && GRAHA_YUDDHA_PLANETS.has(pB.code)
          );
          pairs.push({
            planets: [pA.code, pB.code],
            orbDeg: orb !== null ? Number(orb.toFixed(2)) : null,
            closeConjunction: orb !== null ? orb <= 8.0 : null,
            grahaYuddha: isGrahaYuddha
          });
        }
      }
      conjunctions.push({
        house: h,
        signNum: signFromHouse(ascSign, h),
        signHi: SIGN_NAMES_HI[signFromHouse(ascSign, h)],
        planets: occ.slice(),
        planetsHi: occ.map(c => planets[c].nameHi),
        pairs,
        labelHi: `भाव H${h} (${SIGN_NAMES_HI[signFromHouse(ascSign, h)]}) में युति: ${occ.map(c => planets[c].nameHi).join(' + ')}`
      });
    }

    // 4.5 Parivartana Yogas (Maha, Kahala, Dainya)
    const parivartanaYogas = [];
    const seenPairs = new Set();
    for (const codeA of PLANET_CODES_7) {
      const pA = planets[codeA];
      if (!pA) continue;
      const dispA = SIGN_LORDS[pA.signNum];
      if (!dispA || dispA === codeA || !planets[dispA]) continue;
      const pB = planets[dispA];
      const dispB = SIGN_LORDS[pB.signNum];
      if (dispB !== codeA) continue;

      const pairKey = [codeA, dispA].sort().join('-');
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);

      const hA = pA.house;
      const hB = pB.house;
      let type = 'Maha';
      let typeHi = 'महा परिवर्तन योग';
      if (DUSTHANA_HOUSES.has(hA) || DUSTHANA_HOUSES.has(hB)) {
        type = 'Dainya';
        typeHi = 'दैन्य परिवर्तन योग';
      } else if (hA === 3 || hB === 3) {
        type = 'Kahala';
        typeHi = 'कहल परिवर्तन योग';
      }

      parivartanaYogas.push({
        type,
        typeHi,
        planets: [codeA, dispA],
        houses: [hA, hB],
        signs: [pA.signNum, pB.signNum],
        labelHi: `${typeHi}: ${pA.nameHi} (H${hA}, ${pA.signHi}) ↔ ${pB.nameHi} (H${hB}, ${pB.signHi})`
      });
    }

    // 4.6 Argala & Virodhargala (2/4/11 vs 12/10/3, plus 5 vs 9)
    const argalaPairs = [
      { type: 'Dhana Argala', typeHi: 'धन अर्गला', argalaOffset: 2, virodhaOffset: 12 },
      { type: 'Sukha Argala', typeHi: 'सुख अर्गला', argalaOffset: 4, virodhaOffset: 10 },
      { type: 'Labha Argala', typeHi: 'लाभ अर्गला', argalaOffset: 11, virodhaOffset: 3 },
      { type: 'Putra Argala (Secondary)', typeHi: 'पुत्र अर्गला (गौण)', argalaOffset: 5, virodhaOffset: 9 }
    ];

    const argala = [];
    for (let h = 1; h <= 12; h++) {
      const houseArgalas = argalaPairs.map(def => {
        const aHouse = ((h - 1 + (def.argalaOffset - 1)) % 12) + 1;
        const vHouse = ((h - 1 + (def.virodhaOffset - 1)) % 12) + 1;
        const aPlanets = (houseMap[aHouse] || []).slice();
        const vPlanets = (houseMap[vHouse] || []).slice();

        const aBenefics = aPlanets.filter(c => planets[c].naturalNature === 'Benefic').length;
        const aMalefics = aPlanets.length - aBenefics;

        let status = 'None';
        let statusHi = 'कोई अर्गला नहीं';
        if (aPlanets.length > 0) {
          if (vPlanets.length === 0 || aPlanets.length > vPlanets.length) {
            status = 'Unobstructed';
            statusHi = aBenefics >= aMalefics ? 'अबाधित शुभ अर्गला' : 'अबाधित पाप अर्गला';
          } else if (vPlanets.length > aPlanets.length) {
            status = 'Obstructed';
            statusHi = 'विरोधार्गला द्वारा बाधित';
          } else {
            status = 'Balanced';
            statusHi = 'संतुलित (समान ग्रह संख्या)';
          }
        }

        return {
          type: def.type,
          typeHi: def.typeHi,
          argalaHouse: aHouse,
          virodhargalaHouse: vHouse,
          argalaPlanets: aPlanets,
          virodhargalaPlanets: vPlanets,
          nature: aPlanets.length ? (aBenefics >= aMalefics ? 'Shubha' : 'Papa') : 'None',
          status,
          statusHi
        };
      });

      // Vipareeta Argala check: 3+ malefics in 3rd from H
      const h3 = ((h - 1 + 2) % 12) + 1;
      const h3Malefics = (houseMap[h3] || []).filter(c => planets[c].naturalNature === 'Malefic');
      const vipareetaArgala = h3Malefics.length >= 3;

      argala.push({
        house: h,
        signHi: SIGN_NAMES_HI[signFromHouse(ascSign, h)],
        entries: houseArgalas,
        vipareetaArgala,
        vipareetaArgalaPlanets: vipareetaArgala ? h3Malefics : []
      });
    }

    return {
      valid: true,
      lagna: {
        signNum: ascSign,
        signEn: SIGN_NAMES_EN[ascSign],
        signHi: SIGN_NAMES_HI[ascSign],
        modality: lagnaModality,
        modalityHi: MODALITY_HI[lagnaModality],
        lordCode: SIGN_LORDS[ascSign],
        lordHi: PLANET_META[SIGN_LORDS[ascSign]].nameHi,
        badhakaHouse,
        badhakaSignNum: badhakaSign,
        badhakaLordCode: badhakaLord,
        badhakaLordHi: PLANET_META[badhakaLord].nameHi
      },
      houses,
      planets,
      grahaDrishti: {
        byPlanet: grahaDrishtiByPlanet,
        onHouse: grahaDrishtiOnHouse,
        mutualAspects
      },
      jaiminiRashiDrishti: {
        bySign: rashiBySign,
        byPlanet: rashiByPlanet,
        onHouse: rashiOnHouse
      },
      conjunctions,
      parivartanaYogas,
      argala
    };
  }

  /* =========================================================================
   * 5. YOGA EVALUATION HELPERS
   * ========================================================================= */

  function checkDivisionalConfirmation(chart, planetCodes) {
    const hasD9 = Boolean(chart?.vargas?.D9 && normSign(chart.vargas.D9.lagnaSignNum));
    const hasD10 = Boolean(chart?.vargas?.D10 && normSign(chart.vargas.D10.lagnaSignNum));

    function evalVarga(vargaCode, vargaObj) {
      if (!vargaObj || !normSign(vargaObj.lagnaSignNum)) {
        return { available: false, confirmed: null, summaryHi: `${vargaCode} डेटा अनुपलब्ध (D1 fallback बंद)` };
      }
      const vLagna = normSign(vargaObj.lagnaSignNum);
      const notes = [];
      let strongCount = 0;
      let weakCount = 0;
      for (const c of planetCodes) {
        const vp = vargaObj.planets?.[c];
        const vs = normSign(vp?.signNum);
        if (!vs) continue;
        const vh = houseFrom(vLagna, vs);
        const dig = resolveDignity(c, { signNum: vs, dignity: vp?.dignity });
        if (dig.code === 'exalted' || dig.code === 'mooltrikona' || dig.code === 'own' || KENDRA_HOUSES.has(vh) || TRIKONA_HOUSES.has(vh)) {
          strongCount++;
          notes.push(`${PLANET_META[c].nameHi} ${SIGN_NAMES_HI[vs]} (H${vh}, ${dig.labelHi})`);
        } else if (dig.code === 'debilitated' || DUSTHANA_HOUSES.has(vh)) {
          weakCount++;
          notes.push(`${PLANET_META[c].nameHi} निर्बल ${SIGN_NAMES_HI[vs]} (H${vh}, ${dig.labelHi})`);
        } else {
          notes.push(`${PLANET_META[c].nameHi} ${SIGN_NAMES_HI[vs]} (H${vh})`);
        }
      }
      const confirmed = strongCount > 0 && weakCount === 0;
      return {
        available: true,
        confirmed,
        summaryHi: notes.length ? `${vargaCode}: ${notes.join(', ')}` : `${vargaCode} में संबंधित ग्रह अनुपलब्ध`
      };
    }

    const d9 = hasD9 ? evalVarga('D9', chart.vargas.D9) : { available: false, confirmed: null, summaryHi: 'D9 नवमांश अनुपलब्ध (D1 fallback बंद)' };
    const d10 = hasD10 ? evalVarga('D10', chart.vargas.D10) : { available: false, confirmed: null, summaryHi: 'D10 दशमांश अनुपलब्ध (D1 fallback बंद)' };

    let overallHi = 'वर्ग पुष्टि हेतु D9/D10 उपलब्ध नहीं';
    if (d9.available && d10.available) {
      overallHi = (d9.confirmed && d10.confirmed)
        ? 'D9 नवमांश व D10 दशमांश दोनों से प्रबल पुष्टि'
        : (d9.confirmed ? 'D9 नवमांश से पुष्टि' : (d10.confirmed ? 'D10 दशमांश से पुष्टि' : 'D9/D10 में मध्यम या सीमित पुष्टि'));
    } else if (d9.available) {
      overallHi = d9.confirmed ? 'D9 नवमांश से पुष्टि' : 'D9 नवमांश में मध्यम/सीमित बल';
    } else if (d10.available) {
      overallHi = d10.confirmed ? 'D10 दशमांश से पुष्टि' : 'D10 दशमांश में मध्यम/सीमित बल';
    }

    return { d9, d10, overallHi };
  }

  function checkDashaAndGocharActivation(dashaInfo, gocharData, planetCodes, moonSign) {
    const mdCode = dashaInfo?.md?.lordCode || null;
    const adCode = dashaInfo?.ad?.lordCode || null;
    const pdCode = dashaInfo?.pd?.lordCode || null;

    const mdMatch = Boolean(mdCode && planetCodes.includes(mdCode));
    const adMatch = Boolean(adCode && planetCodes.includes(adCode));
    const pdMatch = Boolean(pdCode && planetCodes.includes(pdCode));

    let gocharSupport = false;
    const gocharNotes = [];
    const transitPlanets = gocharData?.transitChart?.planets || gocharData?.planets || null;
    if (transitPlanets && moonSign) {
      if (transitPlanets.Ju && normSign(transitPlanets.Ju.signNum)) {
        const juH = houseFrom(moonSign, transitPlanets.Ju.signNum);
        if ([2, 5, 7, 9, 11].includes(juH)) {
          gocharSupport = true;
          gocharNotes.push(`गोचर गुरु चन्द्र से शुभ H${juH} में`);
        }
      }
      for (const c of planetCodes) {
        const tp = transitPlanets[c];
        if (tp && normSign(tp.signNum)) {
          const tDig = resolveDignity(c, tp);
          if (tDig.code === 'exalted' || tDig.code === 'own') {
            gocharSupport = true;
            gocharNotes.push(`गोचर ${PLANET_META[c].nameHi} ${tDig.labelHi}`);
          }
        }
      }
    }

    const activeNow = mdMatch || adMatch;
    let summaryHi = 'दशा डेटा अनुपलब्ध';
    if (dashaInfo?.available) {
      if (mdMatch && adMatch) {
        summaryHi = `वर्तमान महादशा (${dashaInfo.md.lordHi}) व अंतर्दशा (${dashaInfo.ad.lordHi}) दोनों से प्रत्यक्ष सक्रिय।`;
      } else if (mdMatch) {
        summaryHi = `वर्तमान महादशा (${dashaInfo.md.lordHi}) द्वारा सक्रिय।`;
      } else if (adMatch) {
        summaryHi = `वर्तमान अंतर्दशा (${dashaInfo.ad.lordHi}) द्वारा सक्रिय।`;
      } else if (pdMatch) {
        summaryHi = `प्रत्यंतर्दशा (${dashaInfo.pd.lordHi}) में अल्पकालिक सक्रियता।`;
      } else {
        summaryHi = `वर्तमान दशा (${dashaInfo.summaryHi}) में प्रत्यक्ष सक्रिय नहीं — संबंधित ग्रह दशा में फलित होगा।`;
      }
      if (gocharNotes.length) {
        summaryHi += ` गोचर सहयोग: ${gocharNotes.join(', ')}।`;
      }
    } else if (gocharNotes.length) {
      summaryHi = `दशा अनुपलब्ध; गोचर: ${gocharNotes.join(', ')}।`;
    }

    return {
      activeNow,
      mdMatch,
      adMatch,
      pdMatch,
      currentDashaHi: dashaInfo?.summaryHi || 'अनुपलब्ध',
      gocharSupport,
      summaryHi
    };
  }

  function evaluateStrengthForPlanets(planetsMap, codes) {
    const details = [];
    let weakFactors = 0;
    let strongFactors = 0;

    for (const c of codes) {
      const p = planetsMap[c];
      if (!p) continue;
      const flags = [];
      if (p.dignity.code === 'exalted' || p.dignity.code === 'mooltrikona' || p.dignity.code === 'own') {
        strongFactors++;
        flags.push(p.dignity.labelHi);
      } else if (p.dignity.code === 'debilitated') {
        weakFactors += 2;
        flags.push('नीचस्थ');
      } else if (p.dignity.code === 'enemy' || p.dignity.code === 'great_enemy') {
        weakFactors++;
        flags.push(p.dignity.labelHi);
      }

      if (p.combust) {
        weakFactors += 2;
        flags.push('अस्त (सूर्य से दग्ध)');
      }
      if (p.vargottama) {
        strongFactors++;
        flags.push('वर्गोत्तम');
      }
      if (p.shadbala.available) {
        if (p.shadbala.ratio >= 1.0) {
          strongFactors++;
          flags.push(`षड्बल ${p.shadbala.totalRupas} (${p.shadbala.labelHi})`);
        } else if (p.shadbala.ratio < 0.85) {
          weakFactors++;
          flags.push(`षड्बल क्षीण ${p.shadbala.totalRupas}`);
        }
      }
      details.push({
        planet: c,
        nameHi: p.nameHi,
        house: p.house,
        dignityHi: p.dignity.labelHi,
        combust: p.combust,
        retrograde: p.retrograde,
        shadbalaRatio: p.shadbala.ratio,
        summaryHi: `${p.nameHi} (H${p.house}, ${p.signHi}): ${flags.length ? flags.join(', ') : p.dignity.labelHi}`
      });
    }

    const isWeakened = weakFactors >= 2 && strongFactors === 0;
    const summaryEn = isWeakened ? 'Weakened by dignity/combustion/Shadbala' : (strongFactors > 0 ? 'Strong dignity/strength support' : 'Moderate planetary strength');
    const summaryHi = details.map(d => d.summaryHi).join(' | ');
    return { isWeakened, weakFactors, strongFactors, summaryEn, summaryHi, details };
  }

  function finalizeYogaStatus({ formed, partial, weakened, cancelled, insufficient, dashaActivation }) {
    if (insufficient) return YOGA_STATUSES.INSUFFICIENT_EVIDENCE;
    if (cancelled) return YOGA_STATUSES.CANCELLED_OR_MODIFIED;
    if (!formed && partial) return YOGA_STATUSES.PARTIALLY_FORMED;
    if (weakened) return YOGA_STATUSES.WEAKENED;
    if (formed && dashaActivation && dashaActivation.activeNow) return YOGA_STATUSES.POTENTIALLY_ACTIVATED;
    if (formed) return YOGA_STATUSES.FORMED;
    return YOGA_STATUSES.INSUFFICIENT_EVIDENCE;
  }

  function buildYogaRecord({
    id, nameEn, nameHi, category, involvedPlanets, involvedHouses,
    formationConditions, actualChartConditions, dignityAndStrengthCheck,
    cancellationOrModificationFactors, divisionalConfirmation, dashaActivation, status
  }) {
    return {
      id,
      nameEn,
      nameHi,
      category,
      status,
      statusHi: YOGA_STATUS_HI[status] || status,
      involvedPlanets: involvedPlanets.slice(),
      involvedHouses: involvedHouses.slice(),
      formationConditions,
      actualChartConditions,
      dignityAndStrengthCheck,
      cancellationOrModificationFactors,
      divisionalConfirmation,
      dashaActivation
    };
  }

  /* =========================================================================
   * 6. evaluateYogasParashari(chart, gocharData = null)
   * ========================================================================= */

  function evaluateYogasParashari(chart, gocharData = null) {
    const structure = analyzeParashariStructure(chart);
    const dashaInfo = resolveCurrentDashaSafe(chart);

    if (!structure.valid) {
      return {
        meta: {
          lagnaSignNum: null,
          lagnaSignHi: null,
          evaluatedAtIso: new Date().toISOString(),
          hasD9: false,
          hasD10: false,
          hasShadbala: false,
          hasDasha: false,
          hasGochar: Boolean(gocharData)
        },
        currentDasha: dashaInfo,
        yogas: [
          buildYogaRecord({
            id: 'insufficient-chart',
            nameEn: 'Parashari Yoga Evaluation',
            nameHi: 'पाराशरी योग मूल्यांकन',
            category: 'System',
            involvedPlanets: [],
            involvedHouses: [],
            formationConditions: { en: 'Requires valid Lagna and planetary positions.', hi: 'वैध लग्न एवं ग्रह स्थिति आवश्यक है।' },
            actualChartConditions: { en: 'Chart Lagna or planets missing.', hi: 'कुंडली का लग्न अथवा ग्रह डेटा अनुपलब्ध है।' },
            dignityAndStrengthCheck: { summaryEn: 'Unavailable', summaryHi: 'अनुपलब्ध', details: [] },
            cancellationOrModificationFactors: [],
            divisionalConfirmation: { d9: { available: false, confirmed: null, summaryHi: 'अनुपलब्ध' }, d10: { available: false, confirmed: null, summaryHi: 'अनुपलब्ध' }, overallHi: 'अनुपलब्ध' },
            dashaActivation: { activeNow: false, mdMatch: false, adMatch: false, pdMatch: false, currentDashaHi: 'अनुपलब्ध', gocharSupport: false, summaryHi: 'अनुपलब्ध' },
            status: YOGA_STATUSES.INSUFFICIENT_EVIDENCE
          })
        ],
        summary: {
          totalEvaluated: 1,
          byStatus: {
            'Formed': 0, 'Partially formed': 0, 'Weakened': 0,
            'Cancelled or modified': 0, 'Potentially activated': 0, 'Insufficient evidence': 1
          },
          formedCount: 0,
          activatedCount: 0,
          cancelledCount: 0,
          weakenedCount: 0
        }
      };
    }

    const { planets, houses, grahaDrishti, parivartanaYogas } = structure;
    const ascSign = structure.lagna.signNum;
    const moonSign = planets.Mo?.signNum || null;
    const yogas = [];

    // Helper: check Sambandha between two planets A and B
    function getSambandha(codeA, codeB) {
      if (codeA === codeB) return { type: 'SamePlanet', strength: 'strong', labelHi: 'एक ही ग्रह (योगकारक)' };
      const pA = planets[codeA];
      const pB = planets[codeB];
      if (!pA || !pB) return null;
      if (pA.house === pB.house) {
        return { type: 'Conjunction', strength: 'strong', labelHi: `युति (भाव H${pA.house})` };
      }
      const isExchange = parivartanaYogas.some(py => py.planets.includes(codeA) && py.planets.includes(codeB));
      if (isExchange) {
        return { type: 'Parivartana', strength: 'strong', labelHi: `राशि परिवर्तन (H${pA.house} ↔ H${pB.house})` };
      }
      const aSeesB = grahaDrishti.byPlanet[codeA]?.aspectedPlanets.includes(codeB);
      const bSeesA = grahaDrishti.byPlanet[codeB]?.aspectedPlanets.includes(codeA);
      if (aSeesB && bSeesA) {
        return { type: 'MutualAspect', strength: 'strong', labelHi: `परस्पर दृष्टि (H${pA.house} ↔ H${pB.house})` };
      }
      if (aSeesB || bSeesA) {
        const viewer = aSeesB ? pA.nameHi : pB.nameHi;
        const viewed = aSeesB ? pB.nameHi : pA.nameHi;
        return { type: 'OneWayAspect', strength: 'partial', labelHi: `एकतरफा दृष्टि (${viewer} → ${viewed})` };
      }
      return null;
    }

    // -----------------------------------------------------------------------
    // 6.1 RAJAYOGA (Kendra-Trikona Sambandha & Yogakaraka)
    // -----------------------------------------------------------------------
    const kendraLords = [1, 4, 7, 10].map(h => ({ house: h, lord: houses[h - 1].lordCode }));
    const trikonaLords = [1, 5, 9].map(h => ({ house: h, lord: houses[h - 1].lordCode }));
    const seenRajayogaPairs = new Set();

    for (const k of kendraLords) {
      for (const t of trikonaLords) {
        if (k.house === 1 && t.house === 1) continue;
        const pairKey = [k.lord, t.lord].sort().join('_');
        if (seenRajayogaPairs.has(pairKey)) continue;

        const sambandha = getSambandha(k.lord, t.lord);
        if (!sambandha) continue;
        seenRajayogaPairs.add(pairKey);

        const pCodes = k.lord === t.lord ? [k.lord] : [k.lord, t.lord];
        const pHouses = [...new Set(pCodes.map(c => planets[c]?.house).filter(Boolean))];
        const strength = evaluateStrengthForPlanets(planets, pCodes);
        const modFactors = [];

        // Check if both are placed in Dusthana (6/8/12)
        const inDusthana = pCodes.every(c => DUSTHANA_HOUSES.has(planets[c]?.house));
        if (inDusthana) {
          modFactors.push({ en: 'Formed in Dusthana (6/8/12), reducing outward Rajayoga manifestation.', hi: 'दुस्थान (6/8/12) में निर्मित होने से फल में बाधा व संघर्ष।' });
        }
        // Check if either planet also owns 6/8/12 (Dusthana blemish)
        for (const c of pCodes) {
          const ruled = planets[c]?.functional?.houses || [];
          if (ruled.some(h => DUSTHANA_HOUSES.has(h)) && !ruled.includes(1)) {
            modFactors.push({ en: `${PLANET_META[c].nameEn} also rules a Dusthana (H${ruled.filter(h => DUSTHANA_HOUSES.has(h)).join('/')}).`, hi: `${PLANET_META[c].nameHi} दुस्थान (H${ruled.filter(h => DUSTHANA_HOUSES.has(h)).join('/')}) का स्वामी भी है।` });
          }
        }

        const divConf = checkDivisionalConfirmation(chart, pCodes);
        const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, pCodes, moonSign);

        const isPartial = sambandha.strength === 'partial';
        const isWeakened = strength.isWeakened || inDusthana;
        const status = finalizeYogaStatus({
          formed: !isPartial,
          partial: isPartial,
          weakened: isWeakened,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildYogaRecord({
          id: `rajayoga_${pairKey}`,
          nameEn: k.lord === t.lord ? `Yogakaraka Rajayoga (${PLANET_META[k.lord].nameEn})` : `Rajayoga (${PLANET_META[k.lord].nameEn}–${PLANET_META[t.lord].nameEn})`,
          nameHi: k.lord === t.lord ? `योगकारक राजयोग (${PLANET_META[k.lord].nameHi})` : `केंद्र-त्रिकोण राजयोग (${PLANET_META[k.lord].nameHi}–${PLANET_META[t.lord].nameHi})`,
          category: 'Rajayoga',
          involvedPlanets: pCodes,
          involvedHouses: pHouses,
          formationConditions: {
            en: 'Kendra lord (1/4/7/10) and Trikona lord (1/5/9) connected by conjunction, exchange, or mutual aspect (or single Yogakaraka planet).',
            hi: 'केंद्रेश (1/4/7/10) व त्रिकोणेश (1/5/9) का युति, परिवर्तन या परस्पर दृष्टि संबंध (अथवा एक ही ग्रह का योगकारकत्व)।'
          },
          actualChartConditions: {
            en: `H${k.house} lord ${PLANET_META[k.lord].nameEn} and H${t.house} lord ${PLANET_META[t.lord].nameEn}: ${sambandha.type} in H${pHouses.join('/H')}.`,
            hi: `H${k.house} स्वामी ${PLANET_META[k.lord].nameHi} व H${t.house} स्वामी ${PLANET_META[t.lord].nameHi} के बीच ${sambandha.labelHi}।`
          },
          dignityAndStrengthCheck: strength,
          cancellationOrModificationFactors: modFactors,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 6.2 DHANA YOGA (Lords of 2, 5, 9, 11 and 1)
    // -----------------------------------------------------------------------
    const dhanaHouses = [2, 5, 9, 11];
    const seenDhanaPairs = new Set();
    for (let i = 0; i < dhanaHouses.length; i++) {
      for (let j = i + 1; j < dhanaHouses.length; j++) {
        const h1 = dhanaHouses[i];
        const h2 = dhanaHouses[j];
        const l1 = houses[h1 - 1].lordCode;
        const l2 = houses[h2 - 1].lordCode;
        if (l1 === l2) continue;
        const pairKey = [l1, l2].sort().join('_');
        if (seenDhanaPairs.has(pairKey)) continue;

        const sambandha = getSambandha(l1, l2);
        if (!sambandha) continue;
        seenDhanaPairs.add(pairKey);

        const pCodes = [l1, l2];
        const pHouses = [...new Set(pCodes.map(c => planets[c]?.house).filter(Boolean))];
        const strength = evaluateStrengthForPlanets(planets, pCodes);
        const modFactors = [];
        const inDusthana = pCodes.every(c => DUSTHANA_HOUSES.has(planets[c]?.house));
        if (inDusthana) {
          modFactors.push({ en: 'Dhana Yoga forms in Dusthana (6/8/12).', hi: 'दुस्थान (6/8/12) में धन योग बनने से संचय में अस्थिरता।' });
        }

        const divConf = checkDivisionalConfirmation(chart, pCodes);
        const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, pCodes, moonSign);
        const isPartial = sambandha.strength === 'partial';
        const status = finalizeYogaStatus({
          formed: !isPartial,
          partial: isPartial,
          weakened: strength.isWeakened || inDusthana,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildYogaRecord({
          id: `dhana_${pairKey}`,
          nameEn: `Dhana Yoga (H${h1}–H${h2}: ${PLANET_META[l1].nameEn}–${PLANET_META[l2].nameEn})`,
          nameHi: `धन योग (H${h1}–H${h2}: ${PLANET_META[l1].nameHi}–${PLANET_META[l2].nameHi})`,
          category: 'Dhana',
          involvedPlanets: pCodes,
          involvedHouses: pHouses,
          formationConditions: {
            en: 'Wealth house lords (2nd, 5th, 9th, 11th) linked by conjunction, exchange, or aspect.',
            hi: 'धन भाव स्वामियों (2, 5, 9, 11) के मध्य युति, परिवर्तन या दृष्टि संबंध।'
          },
          actualChartConditions: {
            en: `H${h1} lord ${PLANET_META[l1].nameEn} & H${h2} lord ${PLANET_META[l2].nameEn}: ${sambandha.type}.`,
            hi: `H${h1} स्वामी ${PLANET_META[l1].nameHi} व H${h2} स्वामी ${PLANET_META[l2].nameHi} का ${sambandha.labelHi}।`
          },
          dignityAndStrengthCheck: strength,
          cancellationOrModificationFactors: modFactors,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 6.3 PANCH MAHAPURUSHA YOGAS (Ma, Me, Ju, Ve, Sa)
    // -----------------------------------------------------------------------
    const pmDefs = [
      { code: 'Ma', id: 'ruchaka', nameEn: 'Ruchaka Mahapurusha Yoga', nameHi: 'रुचक महापुरुष योग' },
      { code: 'Me', id: 'bhadra', nameEn: 'Bhadra Mahapurusha Yoga', nameHi: 'भद्र महापुरुष योग' },
      { code: 'Ju', id: 'hamsa', nameEn: 'Hamsa Mahapurusha Yoga', nameHi: 'हंस महापुरुष योग' },
      { code: 'Ve', id: 'malavya', nameEn: 'Malavya Mahapurusha Yoga', nameHi: 'मालव्य महापुरुष योग' },
      { code: 'Sa', id: 'shasha', nameEn: 'Shasha Mahapurusha Yoga', nameHi: 'शश महापुरुष योग' }
    ];

    for (const def of pmDefs) {
      const p = planets[def.code];
      if (!p) continue;
      const inKendra = KENDRA_HOUSES.has(p.house);
      const strongDig = p.dignity.code === 'exalted' || p.dignity.code === 'mooltrikona' || p.dignity.code === 'own';
      if (!inKendra || !strongDig) continue;

      const strength = evaluateStrengthForPlanets(planets, [def.code]);
      const modFactors = [];
      let cancelled = false;
      if (p.combust) {
        modFactors.push({ en: `${p.nameEn} is combust, weakening Mahapurusha yoga.`, hi: `${p.nameHi} सूर्य से अस्त होने के कारण योग क्षीण।` });
      }
      if (planets.Su && planets.Su.house === p.house && def.code !== 'Me') {
        modFactors.push({ en: `Conjunct Sun in H${p.house} (classical modification).`, hi: `भाव H${p.house} में सूर्य की युति (शास्त्रीय रूप से फल में परिवर्तन)।` });
      }
      if (planets.Ra?.house === p.house || planets.Ke?.house === p.house) {
        modFactors.push({ en: `Conjunct Rahu/Ketu nodal axis in H${p.house}.`, hi: `भाव H${p.house} में राहु/केतु युति से योग में संशोधन।` });
      }
      if (p.d9SignNum && p.d9SignNum === DEBIL_SIGN[def.code]) {
        modFactors.push({ en: `Debilitated in D9 Navamsha.`, hi: `नवमांश (D9) में नीचस्थ होने से बल में कमी।` });
        if (p.combust) cancelled = true;
      }

      const divConf = checkDivisionalConfirmation(chart, [def.code]);
      const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, [def.code], moonSign);
      const status = finalizeYogaStatus({
        formed: true,
        partial: false,
        weakened: strength.isWeakened || p.combust,
        cancelled,
        insufficient: false,
        dashaActivation: dashaAct
      });

      yogas.push(buildYogaRecord({
        id: `mahapurusha_${def.id}`,
        nameEn: def.nameEn,
        nameHi: def.nameHi,
        category: 'Mahapurusha',
        involvedPlanets: [def.code],
        involvedHouses: [p.house],
        formationConditions: {
          en: `${p.nameEn} placed in a Kendra (1/4/7/10) from Lagna in its own, Mooltrikona, or exaltation sign.`,
          hi: `${p.nameHi} लग्न से केंद्र (1/4/7/10) में स्वराशि, मूलत्रिकोण अथवा उच्च राशि में स्थित हो।`
        },
        actualChartConditions: {
          en: `${p.nameEn} is in H${p.house} (${SIGN_NAMES_EN[p.signNum]}, ${p.dignity.code}).`,
          hi: `${p.nameHi} केंद्र भाव H${p.house} में ${p.signHi} राशि (${p.dignity.labelHi}) में स्थित है।`
        },
        dignityAndStrengthCheck: strength,
        cancellationOrModificationFactors: modFactors,
        divisionalConfirmation: divConf,
        dashaActivation: dashaAct,
        status
      }));
    }

    // -----------------------------------------------------------------------
    // 6.4 GAJAKESARI YOGA
    // -----------------------------------------------------------------------
    if (planets.Ju && planets.Mo) {
      const dist = houseFrom(planets.Mo.signNum, planets.Ju.signNum);
      if (KENDRA_HOUSES.has(dist)) {
        const pCodes = ['Ju', 'Mo'];
        const strength = evaluateStrengthForPlanets(planets, pCodes);
        const modFactors = [];
        let weakened = strength.isWeakened;
        if (planets.Ju.dignity.code === 'debilitated' || planets.Mo.dignity.code === 'debilitated') {
          weakened = true;
          modFactors.push({ en: 'Jupiter or Moon is debilitated.', hi: 'गुरु अथवा चन्द्रमा नीचस्थ होने से योग दुर्बल।' });
        }
        if (planets.Ju.combust) {
          weakened = true;
          modFactors.push({ en: 'Jupiter is combust.', hi: 'गुरु अस्त होने से गजकेसरी फल क्षीण।' });
        }
        if (DUSTHANA_HOUSES.has(planets.Ju.house) && DUSTHANA_HOUSES.has(planets.Mo.house)) {
          weakened = true;
          modFactors.push({ en: 'Both Jupiter and Moon occupy Dusthana houses.', hi: 'गुरु व चन्द्र दोनों दुस्थान में स्थित।' });
        }

        const divConf = checkDivisionalConfirmation(chart, pCodes);
        const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, pCodes, moonSign);
        const status = finalizeYogaStatus({
          formed: true,
          partial: false,
          weakened,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildYogaRecord({
          id: 'gajakesari',
          nameEn: 'Gajakesari Yoga',
          nameHi: 'गजकेसरी योग',
          category: 'Chandra',
          involvedPlanets: pCodes,
          involvedHouses: [...new Set([planets.Ju.house, planets.Mo.house])],
          formationConditions: {
            en: 'Jupiter in a Kendra (1/4/7/10) from Moon, unafflicted and not combust/debilitated.',
            hi: 'गुरु चन्द्रमा से केंद्र (1/4/7/10) में स्थित हो तथा अस्त/नीच/पापपीड़ित न हो।'
          },
          actualChartConditions: {
            en: `Jupiter (H${planets.Ju.house}, ${SIGN_NAMES_EN[planets.Ju.signNum]}) is in Kendra H${dist} from Moon (H${planets.Mo.house}, ${SIGN_NAMES_EN[planets.Mo.signNum]}).`,
            hi: `गुरु (${planets.Ju.signHi}, H${planets.Ju.house}) चन्द्रमा (${planets.Mo.signHi}, H${planets.Mo.house}) से केंद्र (H${dist}) में स्थित है।`
          },
          dignityAndStrengthCheck: strength,
          cancellationOrModificationFactors: modFactors,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 6.5 BUDHADITYA YOGA
    // -----------------------------------------------------------------------
    if (planets.Su && planets.Me && planets.Su.signNum === planets.Me.signNum) {
      const pCodes = ['Su', 'Me'];
      const strength = evaluateStrengthForPlanets(planets, pCodes);
      const orb = angularDistance(planets.Su.longitudeDeg, planets.Me.longitudeDeg);
      const modFactors = [];
      let weakened = strength.isWeakened;
      let partial = false;

      if (planets.Me.combust || (orb !== null && orb <= 3.0)) {
        weakened = true;
        modFactors.push({
          en: `Mercury is combust / very close to Sun${orb !== null ? ` (${orb.toFixed(2)}°)` : ''}.`,
          hi: `बुध सूर्य के अत्यंत निकट/अस्त है${orb !== null ? ` (${orb.toFixed(2)}°)` : ''}।`
        });
      }
      if (DUSTHANA_HOUSES.has(planets.Su.house)) {
        partial = true;
        modFactors.push({
          en: `Formed in Dusthana H${planets.Su.house}, limiting auspicious intellectual prominence.`,
          hi: `दुस्थान भाव H${planets.Su.house} में बनने से योग का प्रभाव सीमित।`
        });
      }

      const divConf = checkDivisionalConfirmation(chart, pCodes);
      const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, pCodes, moonSign);
      const status = finalizeYogaStatus({
        formed: !partial,
        partial,
        weakened,
        cancelled: false,
        insufficient: false,
        dashaActivation: dashaAct
      });

      yogas.push(buildYogaRecord({
        id: 'budhaditya',
        nameEn: 'Budhaditya Yoga',
        nameHi: 'बुधादित्य योग',
        category: 'Solar',
        involvedPlanets: pCodes,
        involvedHouses: [planets.Su.house],
        formationConditions: {
          en: 'Sun and Mercury conjunct in the same sign, ideally unafflicted and not deeply combust.',
          hi: 'सूर्य व बुध एक ही राशि/भाव में युत हों तथा बुध अत्यधिक अस्त न हो।'
        },
        actualChartConditions: {
          en: `Sun and Mercury conjunct in H${planets.Su.house} (${SIGN_NAMES_EN[planets.Su.signNum]})${orb !== null ? `, orb ${orb.toFixed(2)}°` : ''}.`,
          hi: `सूर्य व बुध भाव H${planets.Su.house} (${planets.Su.signHi}) में युत हैं${orb !== null ? `, अंश अंतर ${orb.toFixed(2)}°` : ''}।`
        },
        dignityAndStrengthCheck: strength,
        cancellationOrModificationFactors: modFactors,
        divisionalConfirmation: divConf,
        dashaActivation: dashaAct,
        status
      }));
    }

    // -----------------------------------------------------------------------
    // 6.6 VIPAREETA RAJAYOGA (Harsha - 6L, Sarala - 8L, Vimala - 12L)
    // -----------------------------------------------------------------------
    const vipDefs = [
      { house: 6, id: 'harsha', nameEn: 'Harsha Vipareeta Rajayoga', nameHi: 'हर्ष विपरीत राजयोग' },
      { house: 8, id: 'sarala', nameEn: 'Sarala Vipareeta Rajayoga', nameHi: 'सरल विपरीत राजयोग' },
      { house: 12, id: 'vimala', nameEn: 'Vimala Vipareeta Rajayoga', nameHi: 'विमल विपरीत राजयोग' }
    ];
    const lagnaLordCode = structure.lagna.lordCode;
    const lagnaLord = planets[lagnaLordCode];

    for (const def of vipDefs) {
      const lordCode = houses[def.house - 1].lordCode;
      const p = planets[lordCode];
      if (!p || !DUSTHANA_HOUSES.has(p.house)) continue;

      const strength = evaluateStrengthForPlanets(planets, [lordCode]);
      const modFactors = [];
      let weakened = false;
      if (lagnaLord && (DUSTHANA_HOUSES.has(lagnaLord.house) || lagnaLord.dignity.code === 'debilitated')) {
        weakened = true;
        modFactors.push({
          en: `Lagna lord ${lagnaLord.nameEn} is weak/in Dusthana (H${lagnaLord.house}); strong Lagna lord is needed to sustain Vipareeta Rajayoga.`,
          hi: `लग्नेश ${lagnaLord.nameHi} निर्बल/दुस्थान (H${lagnaLord.house}) में है; विपरीत राजयोग के पूर्ण फल हेतु बली लग्नेश आवश्यक।`
        });
      }
      if (p.combust) {
        weakened = true;
        modFactors.push({ en: `${p.nameEn} is combust.`, hi: `${p.nameHi} अस्त है।` });
      }

      const divConf = checkDivisionalConfirmation(chart, [lordCode]);
      const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, [lordCode], moonSign);
      const status = finalizeYogaStatus({
        formed: true,
        partial: false,
        weakened,
        cancelled: false,
        insufficient: false,
        dashaActivation: dashaAct
      });

      yogas.push(buildYogaRecord({
        id: `vipareeta_${def.id}`,
        nameEn: def.nameEn,
        nameHi: def.nameHi,
        category: 'Vipareeta',
        involvedPlanets: [lordCode],
        involvedHouses: [def.house, p.house],
        formationConditions: {
          en: `H${def.house} lord placed in a Dusthana (6, 8, or 12) with a reasonably strong Lagna lord.`,
          hi: `भाव H${def.house} का स्वामी दुस्थान (6, 8 या 12) में स्थित हो।`
        },
        actualChartConditions: {
          en: `H${def.house} lord ${p.nameEn} is placed in H${p.house} (${SIGN_NAMES_EN[p.signNum]}).`,
          hi: `H${def.house} स्वामी ${p.nameHi} दुस्थान भाव H${p.house} (${p.signHi}) में स्थित है।`
        },
        dignityAndStrengthCheck: strength,
        cancellationOrModificationFactors: modFactors,
        divisionalConfirmation: divConf,
        dashaActivation: dashaAct,
        status
      }));
    }

    // -----------------------------------------------------------------------
    // 6.7 KEMADRUMA YOGA + CANCELLATION (Kemadruma Bhanga)
    // -----------------------------------------------------------------------
    if (planets.Mo) {
      const mo = planets.Mo;
      const nonNodeNonSun = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'];
      const h2FromMo = ((mo.house) % 12) + 1;
      const h12FromMo = ((mo.house + 10) % 12) + 1;

      const flank2 = nonNodeNonSun.filter(c => planets[c]?.house === h2FromMo);
      const flank12 = nonNodeNonSun.filter(c => planets[c]?.house === h12FromMo);
      const conjMo = nonNodeNonSun.filter(c => planets[c]?.house === mo.house);

      if (flank2.length === 0 && flank12.length === 0 && conjMo.length === 0) {
        const bhangaReasons = [];
        // Cancellation 1: Any planet (excluding Su/Ra/Ke) in Kendra from Lagna
        const kendraLagnaPlanets = nonNodeNonSun.filter(c => planets[c] && KENDRA_HOUSES.has(planets[c].house));
        if (kendraLagnaPlanets.length > 0) {
          bhangaReasons.push({
            en: `Planets in Kendra from Lagna (${kendraLagnaPlanets.join(', ')}).`,
            hi: `लग्न से केंद्र में ग्रह स्थित (${kendraLagnaPlanets.map(c => planets[c].nameHi).join(', ')})।`
          });
        }
        // Cancellation 2: Any planet (excluding Su/Ra/Ke) in Kendra from Moon
        const kendraMoonPlanets = nonNodeNonSun.filter(c => {
          if (!planets[c]) return false;
          const d = houseFrom(mo.signNum, planets[c].signNum);
          return d !== 1 && KENDRA_HOUSES.has(d);
        });
        if (kendraMoonPlanets.length > 0) {
          bhangaReasons.push({
            en: `Planets in Kendra from Moon (${kendraMoonPlanets.join(', ')}).`,
            hi: `चन्द्रमा से केंद्र में ग्रह स्थित (${kendraMoonPlanets.map(c => planets[c].nameHi).join(', ')})।`
          });
        }
        // Cancellation 3: Jupiter aspects Moon
        if (grahaDrishti.byPlanet.Ju?.aspectedPlanets.includes('Mo')) {
          bhangaReasons.push({
            en: 'Moon is aspected by Jupiter.',
            hi: 'चन्द्रमा पर गुरु की शुभ दृष्टि।'
          });
        }
        // Cancellation 4: Moon in own or exalted sign
        if (mo.dignity.code === 'own' || mo.dignity.code === 'exalted') {
          bhangaReasons.push({
            en: `Moon is ${mo.dignity.code}.`,
            hi: `चन्द्रमा ${mo.dignity.labelHi} राशि में बलवान।`
          });
        }

        const strength = evaluateStrengthForPlanets(planets, ['Mo']);
        const divConf = checkDivisionalConfirmation(chart, ['Mo']);
        const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, ['Mo'], moonSign);
        const cancelled = bhangaReasons.length > 0;
        const status = finalizeYogaStatus({
          formed: !cancelled,
          partial: false,
          weakened: false,
          cancelled,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildYogaRecord({
          id: 'kemadruma',
          nameEn: cancelled ? 'Kemadruma Yoga (Cancelled / Bhanga)' : 'Kemadruma Yoga',
          nameHi: cancelled ? 'केमद्रुम योग (भंग / परिहार)' : 'केमद्रुम योग',
          category: 'Dosha',
          involvedPlanets: ['Mo'],
          involvedHouses: [mo.house],
          formationConditions: {
            en: 'No planets (Ma/Me/Ju/Ve/Sa) in the 2nd or 12th from Moon, nor conjunct Moon.',
            hi: 'चन्द्रमा से द्वितीय व द्वादश भाव तथा चन्द्रमा के साथ कोई ग्रह (सूर्य/राहु/केतु अतिरिक्त) न हो।'
          },
          actualChartConditions: {
            en: `Moon in H${mo.house} (${SIGN_NAMES_EN[mo.signNum]}) has empty H${h2FromMo} and H${h12FromMo} (excluding Su/Ra/Ke).`,
            hi: `चन्द्रमा भाव H${mo.house} (${mo.signHi}) में एकाकी है तथा H${h2FromMo} व H${h12FromMo} में कोई ताराग्रह नहीं है।`
          },
          dignityAndStrengthCheck: strength,
          cancellationOrModificationFactors: bhangaReasons,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 6.8 NEECHABHANGA RAJAYOGA (for every debilitated classical planet)
    // -----------------------------------------------------------------------
    for (const c of PLANET_CODES_7) {
      const p = planets[c];
      if (!p || p.dignity.code !== 'debilitated') continue;

      const debilLordCode = SIGN_LORDS[p.signNum];
      const debilLord = planets[debilLordCode];
      const exaltSignLordCode = SIGN_LORDS[EXALT_SIGN[c]];
      const exaltSignLord = planets[exaltSignLordCode];
      // Planet that gets exalted in p.signNum
      const exaltedInThisSignCode = PLANET_CODES_7.find(k => EXALT_SIGN[k] === p.signNum);
      const exaltedInThisSign = exaltedInThisSignCode ? planets[exaltedInThisSignCode] : null;

      const conditionsMet = [];
      if (debilLord && (KENDRA_HOUSES.has(debilLord.house) || (moonSign && KENDRA_HOUSES.has(houseFrom(moonSign, debilLord.signNum))))) {
        conditionsMet.push({
          en: `Debilitation sign lord ${debilLord.nameEn} is in Kendra from Lagna/Moon.`,
          hi: `नीच राशि स्वामी ${debilLord.nameHi} लग्न या चन्द्र से केंद्र में है।`
        });
      }
      if (exaltSignLord && (KENDRA_HOUSES.has(exaltSignLord.house) || (moonSign && KENDRA_HOUSES.has(houseFrom(moonSign, exaltSignLord.signNum))))) {
        conditionsMet.push({
          en: `Exaltation sign lord ${exaltSignLord.nameEn} is in Kendra from Lagna/Moon.`,
          hi: `उच्च राशि स्वामी ${exaltSignLord.nameHi} लग्न या चन्द्र से केंद्र में है।`
        });
      }
      if (exaltedInThisSign && (KENDRA_HOUSES.has(exaltedInThisSign.house) || (moonSign && KENDRA_HOUSES.has(houseFrom(moonSign, exaltedInThisSign.signNum))))) {
        conditionsMet.push({
          en: `Planet exalted in ${SIGN_NAMES_EN[p.signNum]} (${exaltedInThisSign.nameEn}) is in Kendra from Lagna/Moon.`,
          hi: `${p.signHi} राशि में उच्च होने वाला ग्रह ${exaltedInThisSign.nameHi} लग्न या चन्द्र से केंद्र में है।`
        });
      }
      if (debilLord && grahaDrishti.byPlanet[debilLordCode]?.aspectedPlanets.includes(c)) {
        conditionsMet.push({
          en: `Debilitated ${p.nameEn} is aspected by its sign lord ${debilLord.nameEn}.`,
          hi: `नीचस्थ ${p.nameHi} पर उसके राशि स्वामी ${debilLord.nameHi} की दृष्टि है।`
        });
      }
      if (p.d9SignNum && p.d9SignNum === EXALT_SIGN[c]) {
        conditionsMet.push({
          en: `${p.nameEn} is exalted in D9 Navamsha.`,
          hi: `${p.nameHi} नवमांश (D9) में उच्चस्थ है।`
        });
      }
      if (p.retrograde) {
        conditionsMet.push({
          en: `${p.nameEn} is retrograde (Vakri), modifying debilitation.`,
          hi: `${p.nameHi} वक्री होने से नीचत्व में संशोधन।`
        });
      }

      if (conditionsMet.length > 0) {
        const involved = [...new Set([c, debilLordCode].filter(Boolean))];
        const strength = evaluateStrengthForPlanets(planets, involved);
        const divConf = checkDivisionalConfirmation(chart, [c]);
        const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, involved, moonSign);

        const isStrongNBRY = conditionsMet.length >= 2 || (conditionsMet.length === 1 && !p.retrograde);
        const status = finalizeYogaStatus({
          formed: isStrongNBRY,
          partial: !isStrongNBRY,
          weakened: p.combust,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildYogaRecord({
          id: `neechabhanga_${c}`,
          nameEn: `Neechabhanga Rajayoga (${p.nameEn})`,
          nameHi: `नीचभंग राजयोग (${p.nameHi})`,
          category: 'Neechabhanga',
          involvedPlanets: involved,
          involvedHouses: [p.house],
          formationConditions: {
            en: 'Debilitated planet gains cancellation via dispositor/exaltation lord in Kendra, dispositor aspect, or D9 exaltation.',
            hi: 'नीचस्थ ग्रह के राशीश/उच्चेश का केंद्र में होना, राशीश की दृष्टि अथवा नवमांश में उच्च होना।'
          },
          actualChartConditions: {
            en: `${p.nameEn} debilitated in H${p.house} (${SIGN_NAMES_EN[p.signNum]}) with ${conditionsMet.length} cancellation factor(s).`,
            hi: `${p.nameHi} भाव H${p.house} (${p.signHi}) में नीचस्थ है तथा ${conditionsMet.length} नीचभंग शर्तें पूर्ण होती हैं।`
          },
          dignityAndStrengthCheck: strength,
          cancellationOrModificationFactors: conditionsMet,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 6.9 MANGAL DOSHA (Kuja Dosha) + BHANGA / PARIHARA
    // -----------------------------------------------------------------------
    if (planets.Ma) {
      const ma = planets.Ma;
      const fromLagna = MANGAL_DOSHA_HOUSES.has(ma.house);
      const fromMoonHouse = moonSign ? houseFrom(moonSign, ma.signNum) : null;
      const fromMoon = Boolean(fromMoonHouse && MANGAL_DOSHA_HOUSES.has(fromMoonHouse));

      if (fromLagna || fromMoon) {
        const bhangaFactors = [];
        // 1. Mars in own sign or exalted
        if (ma.dignity.code === 'own' || ma.dignity.code === 'mooltrikona' || ma.dignity.code === 'exalted') {
          bhangaFactors.push({
            en: `Mars is in ${ma.dignity.code} sign (${SIGN_NAMES_EN[ma.signNum]}).`,
            hi: `मंगल ${ma.dignity.labelHi} (${ma.signHi}) राशि में है।`
          });
        }
        // 2. Mars is Yogakaraka (Cancer or Leo Lagna)
        if (ma.functional.isYogakaraka) {
          bhangaFactors.push({
            en: `Mars is Yogakaraka for ${SIGN_NAMES_EN[ascSign]} Lagna.`,
            hi: `${SIGN_NAMES_HI[ascSign]} लग्न के लिए मंगल योगकारक है।`
          });
        }
        // 3. Jupiter conjunct or aspecting Mars
        if (planets.Ju && (planets.Ju.house === ma.house || grahaDrishti.byPlanet.Ju?.aspectedPlanets.includes('Ma'))) {
          bhangaFactors.push({
            en: `Jupiter (H${planets.Ju.house}) conjuncts or aspects Mars.`,
            hi: `गुरु (H${planets.Ju.house}) की मंगल पर युति अथवा शुभ दृष्टि है।`
          });
        }
        // 4. Classical house-sign exceptions (Aries in H1, Scorpio in H4, Capricorn in H7, Cancer in H8, Sagittarius/Pisces in H12)
        if (
          (ma.house === 1 && ma.signNum === 1) ||
          (ma.house === 4 && ma.signNum === 8) ||
          (ma.house === 7 && ma.signNum === 10) ||
          (ma.house === 8 && ma.signNum === 4) ||
          (ma.house === 12 && (ma.signNum === 9 || ma.signNum === 12))
        ) {
          bhangaFactors.push({
            en: `Classical sign-house exception: Mars in ${SIGN_NAMES_EN[ma.signNum]} in H${ma.house}.`,
            hi: `शास्त्रीय राशि-भाव अपवाद: H${ma.house} में ${ma.signHi} राशिस्थ मंगल।`
          });
        }
        // 5. Mars conjunct Venus or Moon (mild modification)
        if (planets.Mo && planets.Mo.house === ma.house) {
          bhangaFactors.push({
            en: 'Mars conjunct Moon (Chandra-Mangal yoga mitigates Dosha).',
            hi: 'चन्द्र-मंगल युति से मंगल दोष में परिहार।'
          });
        }

        const strength = evaluateStrengthForPlanets(planets, ['Ma']);
        const divConf = checkDivisionalConfirmation(chart, ['Ma']);
        const dashaAct = checkDashaAndGocharActivation(dashaInfo, gocharData, ['Ma'], moonSign);
        const cancelled = bhangaFactors.length > 0;
        const partial = !fromLagna && fromMoon; // Only from Moon, not from Lagna

        const status = finalizeYogaStatus({
          formed: fromLagna && !cancelled,
          partial: partial && !cancelled,
          weakened: ma.combust && !cancelled,
          cancelled,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildYogaRecord({
          id: 'mangal_dosha',
          nameEn: cancelled ? 'Mangal Dosha (Cancelled / Parihara)' : 'Mangal Dosha (Kuja Dosha)',
          nameHi: cancelled ? 'मंगल दोष (दोष-भंग / परिहार)' : 'मंगल दोष (कुज दोष)',
          category: 'Dosha',
          involvedPlanets: ['Ma'],
          involvedHouses: [ma.house],
          formationConditions: {
            en: 'Mars placed in houses 1, 2, 4, 7, 8, or 12 from Lagna (or Moon).',
            hi: 'मंगल लग्न (अथवा चन्द्र) से भाव 1, 2, 4, 7, 8 या 12 में स्थित हो।'
          },
          actualChartConditions: {
            en: `Mars in H${ma.house} from Lagna (${SIGN_NAMES_EN[ma.signNum]})${fromMoonHouse ? `, H${fromMoonHouse} from Moon` : ''}.`,
            hi: `मंगल लग्न से H${ma.house} (${ma.signHi})${fromMoonHouse ? ` एवं चन्द्र से H${fromMoonHouse}` : ''} में स्थित है।`
          },
          dignityAndStrengthCheck: strength,
          cancellationOrModificationFactors: bhangaFactors,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status
        }));
      }
    }

    // Build summary counts across all 6 canonical statuses
    const byStatus = {
      'Formed': 0,
      'Partially formed': 0,
      'Weakened': 0,
      'Cancelled or modified': 0,
      'Potentially activated': 0,
      'Insufficient evidence': 0
    };
    for (const y of yogas) {
      if (Object.prototype.hasOwnProperty.call(byStatus, y.status)) {
        byStatus[y.status]++;
      }
    }

    return {
      meta: {
        lagnaSignNum: ascSign,
        lagnaSignHi: SIGN_NAMES_HI[ascSign],
        evaluatedAtIso: new Date().toISOString(),
        hasD9: Boolean(chart?.vargas?.D9 && normSign(chart.vargas.D9.lagnaSignNum)),
        hasD10: Boolean(chart?.vargas?.D10 && normSign(chart.vargas.D10.lagnaSignNum)),
        hasShadbala: Boolean(chart?.shadbala && Object.keys(chart.shadbala).length > 0),
        hasDasha: dashaInfo.available,
        hasGochar: Boolean(gocharData)
      },
      currentDasha: dashaInfo,
      yogas,
      summary: {
        totalEvaluated: yogas.length,
        byStatus,
        formedCount: byStatus['Formed'],
        activatedCount: byStatus['Potentially activated'],
        cancelledCount: byStatus['Cancelled or modified'],
        weakenedCount: byStatus['Weakened']
      }
    };
  }

  /* =========================================================================
   * 7. PUBLIC API EXPORT
   * ========================================================================= */

  return {
    VERSION: '1.0.0',
    SIGN_NAMES_HI,
    SIGN_NAMES_EN,
    SIGN_LORDS,
    SIGN_MODALITY,
    MODALITY_HI,
    PLANET_META,
    YOGA_STATUSES,
    YOGA_STATUS_HI,
    FUNCTIONAL_NATURE_BY_LAGNA,
    getJaiminiRashiDrishtiSigns,
    analyzeParashariStructure,
    evaluateYogasParashari
  };
});
