/**
 * Bhava Siddhi v2 Engine — Tekri Sarkar Jyotish (TSJ 9.0)
 * 100% Classically Accurate 7-Pillar Parashari Bhava Evaluation & Simple Question Search
 *
 * Pure JS UMD/CommonJS (`window.BhavaSiddhiV2Engine` + `module.exports`).
 * ZERO external npm dependencies, 100% offline & Windows/Linux portable.
 * Fixes ALL 15 defects audited in `01_legacy_defect_audit.json` without touching
 * the protected legacy `src/engine/bhava-siddhi-engine.js`.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.BhavaSiddhiV2Engine = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  const ENGINE_VERSION = '2.0.0';
  const ENGINE_NAME = 'BhavaSiddhiV2Engine';

  // ---------------------------------------------------------------------------
  // 1. Classical Reference Tables (BPHS, Phaladeepika, Saravali, Uttara Kalamrita)
  // ---------------------------------------------------------------------------
  const PLANET_CODES = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  const PLANET_INFO = {
    Su: { code: 'Su', en: 'Sun',     hi: 'सूर्य',   exalt: 1,  debil: 7,  mt: 5,    own: [5],     digbala: 10, combust: null, combustRetro: null, drishti: [7] },
    Mo: { code: 'Mo', en: 'Moon',    hi: 'चंद्रमा', exalt: 2,  debil: 8,  mt: 2,    own: [4],     digbala: 4,  combust: 12,   combustRetro: null, drishti: [7] },
    Ma: { code: 'Ma', en: 'Mars',    hi: 'मंगल',   exalt: 10, debil: 4,  mt: 1,    own: [1, 8],  digbala: 10, combust: 17,   combustRetro: 17,   drishti: [4, 7, 8] },
    Me: { code: 'Me', en: 'Mercury', hi: 'बुध',    exalt: 6,  debil: 12, mt: 6,    own: [3, 6],  digbala: 1,  combust: 14,   combustRetro: 12,   drishti: [7] },
    Ju: { code: 'Ju', en: 'Jupiter', hi: 'गुरु',   exalt: 4,  debil: 10, mt: 9,    own: [9, 12], digbala: 1,  combust: 11,   combustRetro: 11,   drishti: [5, 7, 9] },
    Ve: { code: 'Ve', en: 'Venus',   hi: 'शुक्र',  exalt: 12, debil: 6,  mt: 7,    own: [2, 7],  digbala: 4,  combust: 10,   combustRetro: 8,    drishti: [7] },
    Sa: { code: 'Sa', en: 'Saturn',  hi: 'शनि',    exalt: 7,  debil: 1,  mt: 11,   own: [10, 11],digbala: 7,  combust: 15,   combustRetro: 15,   drishti: [3, 7, 10] },
    Ra: { code: 'Ra', en: 'Rahu',    hi: 'राहु',   exalt: 2,  debil: 8,  mt: null, own: [11],    digbala: null, combust: null, combustRetro: null, drishti: [5, 7, 9] },
    Ke: { code: 'Ke', en: 'Ketu',    hi: 'केतु',   exalt: 8,  debil: 2,  mt: null, own: [8],     digbala: null, combust: null, combustRetro: null, drishti: [5, 7, 9] }
  };

  // Sign (1..12) -> Lord code & Hindi/English names
  const SIGN_LORDS = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };

  const SIGN_NAMES_HI = {
    1: 'मेष', 2: 'वृषभ', 3: 'मिथुन', 4: 'कर्क', 5: 'सिंह', 6: 'कन्या',
    7: 'तुला', 8: 'वृश्चिक', 9: 'धनु', 10: 'मकर', 11: 'कुंभ', 12: 'मीन'
  };

  const EXALTATION_PLANET_BY_SIGN = {
    1: 'Su', 2: 'Mo', 4: 'Ju', 6: 'Me', 7: 'Sa', 10: 'Ma', 12: 'Ve'
  };

  // Naisargika Maitri (Natural Friendship) per BPHS
  const NATURAL_FRIENDS = {
    Su: { friends: ['Mo', 'Ma', 'Ju'], neutral: ['Me'], enemies: ['Ve', 'Sa', 'Ra', 'Ke'] },
    Mo: { friends: ['Su', 'Me'], neutral: ['Ma', 'Ju', 'Ve', 'Sa'], enemies: ['Ra', 'Ke'] },
    Ma: { friends: ['Su', 'Mo', 'Ju'], neutral: ['Ve', 'Sa'], enemies: ['Me', 'Ra', 'Ke'] },
    Me: { friends: ['Su', 'Ve'], neutral: ['Ma', 'Ju', 'Sa'], enemies: ['Mo', 'Ra', 'Ke'] },
    Ju: { friends: ['Su', 'Mo', 'Ma'], neutral: ['Sa'], enemies: ['Me', 'Ve', 'Ra', 'Ke'] },
    Ve: { friends: ['Me', 'Sa', 'Ra'], neutral: ['Ma', 'Ju'], enemies: ['Su', 'Mo', 'Ke'] },
    Sa: { friends: ['Me', 'Ve', 'Ra'], neutral: ['Ju'], enemies: ['Su', 'Mo', 'Ma', 'Ke'] },
    Ra: { friends: ['Ve', 'Sa', 'Me'], neutral: ['Ju'], enemies: ['Su', 'Mo', 'Ma', 'Ke'] },
    Ke: { friends: ['Ma', 'Ju', 'Ve'], neutral: ['Me', 'Sa'], enemies: ['Su', 'Mo', 'Ra'] }
  };

  const DIGNITY_HI = {
    exalted: 'उच्च',
    mooltrikona: 'मूलत्रिकोण',
    own: 'स्वराशि',
    great_friend: 'अधिमित्र',
    friend: 'मित्र',
    neutral: 'सम',
    enemy: 'शत्रु',
    great_enemy: 'अधिशत्रु',
    debilitated: 'नीच'
  };

  // House-specific canonical Varga mapping (DEF-07)
  const HOUSE_PRIMARY_VARGA = {
    1: 'D9', 2: 'D2', 3: 'D3', 4: 'D4', 5: 'D7', 6: 'D30',
    7: 'D9', 8: 'D30', 9: 'D9', 10: 'D10', 11: 'D2', 12: 'D12'
  };

  // Vimshottari sequence & years for on-demand Pratyantardasha fallback (DEF-11)
  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };

  const KENDRAS = [1, 4, 7, 10];
  const TRIKONAS = [1, 5, 9];
  const KENDRA_TRIKONAS = [1, 4, 5, 7, 9, 10];
  const UPACHAYAS = [3, 6, 10, 11];
  const UPACHAYA_DHANA = [2, 3, 11];
  const DUSTHANAS = [6, 8, 12];

  // ---------------------------------------------------------------------------
  // 2. Knowledge Dataset Loader (Node fs auto-load + Browser injection support)
  // ---------------------------------------------------------------------------
  let _knowledgeCache = null;

  function loadKnowledgeFromFs() {
    if (typeof require === 'function') {
      try {
        const fs = require('fs');
        const path = require('path');
        const candidates = [
          path.join(__dirname, '..', '..', 'knowledge', 'bhava_siddhi_v2_knowledge.json'),
          path.join(process.cwd(), 'knowledge', 'bhava_siddhi_v2_knowledge.json')
        ];
        for (let i = 0; i < candidates.length; i++) {
          if (fs.existsSync(candidates[i])) {
            return JSON.parse(fs.readFileSync(candidates[i], 'utf8'));
          }
        }
      } catch (_e) {
        // Browser or sandbox without fs — fall back gracefully
      }
    }
    return null;
  }

  function getKnowledge() {
    if (!_knowledgeCache) {
      _knowledgeCache = loadKnowledgeFromFs() || buildMinimalFallbackKnowledge();
    }
    return _knowledgeCache;
  }

  function setKnowledgeData(data) {
    if (data && typeof data === 'object' && data.houses) {
      _knowledgeCache = data;
    }
  }

  function buildMinimalFallbackKnowledge() {
    const names = {
      1: ['प्रथम भाव (लग्न / तनु भाव)', '1st House (Self & Vitality)', 'Su', [], false],
      2: ['द्वितीय भाव (धन / कुटुम्ब भाव)', '2nd House (Wealth & Family)', 'Ju', ['Me'], true],
      3: ['तृतीय भाव (सहज / पराक्रम भाव)', '3rd House (Courage & Siblings)', 'Ma', ['Me'], true],
      4: ['चतुर्थ भाव (सुख / मातृ भाव)', '4th House (Mother, Home & Vehicles)', 'Mo', ['Me', 'Ve', 'Ma'], true],
      5: ['पंचम भाव (पुत्र / विद्या भाव)', '5th House (Children & Education)', 'Ju', ['Me'], true],
      6: ['षष्ठ भाव (रिपु / रोग / ऋण भाव)', '6th House (Health, Debt & Service)', 'Ma', ['Sa'], false],
      7: ['सप्तम भाव (कलत्र / दांपत्य भाव)', '7th House (Marriage & Business)', 'Ve', ['Ju'], true],
      8: ['अष्टम भाव (आयु / रंध्र भाव)', '8th House (Longevity & Transformation)', 'Sa', [], false],
      9: ['नवम भाव (भाग्य / धर्म भाव)', '9th House (Fortune & Father)', 'Ju', ['Su'], true],
      10: ['दशम भाव (कर्म / राज्य भाव)', '10th House (Career & Status)', 'Su', ['Me', 'Ju', 'Sa'], false],
      11: ['एकादश भाव (लाभ / आय भाव)', '11th House (Income & Gains)', 'Ju', [], false],
      12: ['द्वादश भाव (व्यय / विदेश / मोक्ष भाव)', '12th House (Foreign & Expenses)', 'Sa', ['Ke', 'Ra'], false]
    };
    const houses = {};
    for (let h = 1; h <= 12; h++) {
      const n = names[h];
      houses[String(h)] = {
        houseNum: h, nameHi: n[0], nameEn: n[1], shortNameHi: n[0],
        primaryKaraka: n[2], secondaryKarakas: n[3], karakas: [n[2]].concat(n[3]),
        kbnApplies: n[4], kbnNoteHi: '', bhaveshInHouses: {},
        speakingPoints: { strong: [], mixed: [], weak: [] },
        timingTriggerHi: '', searchKeywords: []
      };
    }
    return {
      houses,
      quickTopicChips: DEFAULT_QUICK_TOPIC_CHIPS,
      keywordMappings: [],
      searchConfig: { timingTriggers: ['कब', 'kab', 'when'], stopwords: [] },
      verdictTiers: DEFAULT_VERDICT_TIERS
    };
  }

  const DEFAULT_VERDICT_TIERS = [
    { tierId: 'ati_siddha', minScore: 80, maxScore: 100, labelHi: 'अति सिद्ध', labelEn: 'Highly Fruitful', badgeColorHex: '#15803D', remedyTrigger: false },
    { tierId: 'siddha', minScore: 65, maxScore: 79, labelHi: 'सिद्ध', labelEn: 'Strong / Fruitful', badgeColorHex: '#0F766E', remedyTrigger: false },
    { tierId: 'madhyam_mishrit', minScore: 48, maxScore: 64, labelHi: 'मध्यम / मिश्रित', labelEn: 'Moderate / Mixed', badgeColorHex: '#B45309', remedyTrigger: false },
    { tierId: 'sangharsh_purna', minScore: 32, maxScore: 47, labelHi: 'संघर्षपूर्ण', labelEn: 'Challenging', badgeColorHex: '#C2410C', remedyTrigger: true },
    { tierId: 'badhit_upaya_apekshit', minScore: 0, maxScore: 31, labelHi: 'बाधित / उपाय अपेक्षित', labelEn: 'Afflicted / Remedies Recommended', badgeColorHex: '#B91C1C', remedyTrigger: true }
  ];

  const DEFAULT_QUICK_TOPIC_CHIPS = [
    { chipId: 'chip_vivah_7', labelHi: 'विवाह (7)', labelEn: 'Marriage (7)', primaryHouse: 7, secondaryHouses: [2, 11, 5], karakaPlanets: ['Ve', 'Ju'], defaultQuery: 'विवाह', colorToken: 'rose' },
    { chipId: 'chip_career_10', labelHi: 'करियर/नौकरी (10)', labelEn: 'Career / Job (10)', primaryHouse: 10, secondaryHouses: [6, 2, 11], karakaPlanets: ['Sa', 'Su', 'Me', 'Ju'], defaultQuery: 'नौकरी', colorToken: 'indigo' },
    { chipId: 'chip_dhan_2_11', labelHi: 'धन/आय (2/11)', labelEn: 'Wealth / Income (2/11)', primaryHouse: 2, secondaryHouses: [11, 9, 5], karakaPlanets: ['Ju', 'Ve'], defaultQuery: 'पैसा', colorToken: 'amber' },
    { chipId: 'chip_makan_gadi_4', labelHi: 'मकान/गाड़ी (4)', labelEn: 'Home / Vehicle (4)', primaryHouse: 4, secondaryHouses: [11, 2], karakaPlanets: ['Mo', 'Ma', 'Ve'], defaultQuery: 'मकान', colorToken: 'emerald' },
    { chipId: 'chip_santan_shiksha_5', labelHi: 'संतान/शिक्षा (5)', labelEn: 'Children / Education (5)', primaryHouse: 5, secondaryHouses: [9, 2, 4], karakaPlanets: ['Ju', 'Me'], defaultQuery: 'संतान', colorToken: 'violet' },
    { chipId: 'chip_swasthya_karz_6', labelHi: 'स्वास्थ्य/कर्ज (6)', labelEn: 'Health / Debt (6)', primaryHouse: 6, secondaryHouses: [1, 8, 12], karakaPlanets: ['Ma', 'Sa'], defaultQuery: 'बीमारी', colorToken: 'red' },
    { chipId: 'chip_bhagya_pita_9', labelHi: 'भाग्य/पिता (9)', labelEn: 'Luck / Father (9)', primaryHouse: 9, secondaryHouses: [10, 1], karakaPlanets: ['Su', 'Ju'], defaultQuery: 'पिता', colorToken: 'orange' },
    { chipId: 'chip_videsh_12', labelHi: 'विदेश (12)', labelEn: 'Foreign (12)', primaryHouse: 12, secondaryHouses: [9, 7, 4], karakaPlanets: ['Ra', 'Sa', 'Mo'], defaultQuery: 'विदेश', colorToken: 'sky' }
  ];

  // ---------------------------------------------------------------------------
  // 3. Utility & Normalization Helpers (Fixes DEF-10 & DEF-11)
  // ---------------------------------------------------------------------------
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function mod12(n) {
    return ((n - 1) % 12 + 12) % 12 + 1;
  }

  function houseDiff(fromSign, toSign) {
    return ((toSign - fromSign + 12) % 12) + 1;
  }

  function normalizeDeg(d) {
    if (typeof d !== 'number' || !isFinite(d)) return null;
    return ((d % 360) + 360) % 360;
  }

  // Continuous ecliptic angular separation (fixes DEF-10 sign-boundary bug)
  function angularSeparation(degA, degB) {
    const a = normalizeDeg(degA);
    const b = normalizeDeg(degB);
    if (a === null || b === null) return null;
    let diff = Math.abs(a - b);
    if (diff > 180) diff = 360 - diff;
    return diff;
  }

  function normalizePlanetCode(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    if (PLANET_INFO[s]) return s;
    const lower = s.toLowerCase();
    const map = {
      sun: 'Su', su: 'Su', surya: 'Su', 'सूर्य': 'Su',
      moon: 'Mo', mo: 'Mo', chandra: 'Mo', 'चंद्र': 'Mo', 'चन्द्र': 'Mo', 'चंद्रमा': 'Mo', 'चन्द्रमा': 'Mo',
      mars: 'Ma', ma: 'Ma', mangal: 'Ma', kuja: 'Ma', 'मंगल': 'Ma',
      mercury: 'Me', me: 'Me', budh: 'Me', budha: 'Me', 'बुध': 'Me',
      jupiter: 'Ju', ju: 'Ju', guru: 'Ju', brihaspati: 'Ju', 'गुरु': 'Ju', 'बृहस्पति': 'Ju',
      venus: 'Ve', ve: 'Ve', shukra: 'Ve', 'शुक्र': 'Ve',
      saturn: 'Sa', sa: 'Sa', shani: 'Sa', 'शनि': 'Sa',
      rahu: 'Ra', ra: 'Ra', 'राहु': 'Ra',
      ketu: 'Ke', ke: 'Ke', 'केतु': 'Ke'
    };
    if (map[lower]) return map[lower];
    for (const key of Object.keys(map)) {
      if (lower.indexOf(key) === 0 && key.length >= 3) return map[key];
    }
    return null;
  }

  function normalizeDignityString(raw) {
    if (!raw) return null;
    const s = String(raw).trim().toLowerCase().replace(/[\s-]+/g, '_');
    const aliases = {
      exalted: 'exalted', uchcha: 'exalted', 'उच्च': 'exalted',
      mooltrikona: 'mooltrikona', moolatrikona: 'mooltrikona', 'मूलत्रिकोण': 'mooltrikona',
      own: 'own', own_sign: 'own', swakshetra: 'own', swarashi: 'own', 'स्वराशि': 'own',
      great_friend: 'great_friend', adhimitra: 'great_friend', ati_mitra: 'great_friend',
      friend: 'friend', mitra: 'friend', 'मित्र': 'friend',
      neutral: 'neutral', sama: 'neutral', 'सम': 'neutral',
      enemy: 'enemy', shatru: 'enemy', 'शत्रु': 'enemy',
      great_enemy: 'great_enemy', adhishatru: 'great_enemy', ati_shatru: 'great_enemy',
      debilitated: 'debilitated', neecha: 'debilitated', 'नीच': 'debilitated'
    };
    return aliases[s] || null;
  }

  // Standard Parashari Navamsha (D9) sign from sidereal longitude (0..360)
  function computeD9SignFromLongitude(lonDeg) {
    const d = normalizeDeg(lonDeg);
    if (d === null) return null;
    const sign = Math.floor(d / 30) + 1; // 1..12
    const degInSign = d % 30;
    const pada = Math.floor(degInSign / (30 / 9)); // 0..8
    // Fire (1,5,9)->1, Earth (2,6,10)->10, Air (3,7,11)->7, Water (4,8,12)->4
    const startByMod4 = { 1: 1, 2: 10, 3: 7, 0: 4 };
    const start = startByMod4[sign % 4];
    return mod12(start + pada);
  }

  function computeDignityForSign(code, sign, degreeInSign, allPlanets) {
    const info = PLANET_INFO[code];
    if (!info || !sign) return 'neutral';
    if (sign === info.exalt) return 'exalted';
    if (sign === info.debil) return 'debilitated';
    if (info.mt && sign === info.mt) {
      // Classical Mooltrikona degree ranges (when degreeInSign is known)
      if (typeof degreeInSign === 'number' && isFinite(degreeInSign)) {
        if (code === 'Su' && degreeInSign <= 20) return 'mooltrikona';
        if (code === 'Mo' && degreeInSign >= 3 && degreeInSign <= 30) return 'mooltrikona';
        if (code === 'Ma' && degreeInSign <= 12) return 'mooltrikona';
        if (code === 'Me' && degreeInSign >= 15 && degreeInSign <= 20) return 'mooltrikona';
        if (code === 'Ju' && degreeInSign <= 10) return 'mooltrikona';
        if (code === 'Ve' && degreeInSign <= 15) return 'mooltrikona';
        if (code === 'Sa' && degreeInSign <= 20) return 'mooltrikona';
      } else {
        return 'mooltrikona';
      }
    }
    if (info.own.indexOf(sign) !== -1) return 'own';

    const lord = SIGN_LORDS[sign];
    if (!lord || lord === code) return 'own';
    const nf = NATURAL_FRIENDS[code];
    let natRel = 0; // +1 friend, 0 neutral, -1 enemy
    if (nf.friends.indexOf(lord) !== -1) natRel = 1;
    else if (nf.enemies.indexOf(lord) !== -1) natRel = -1;

    // Tatkalika Maitri (Temporal Friendship) if lord position is known
    let tempRel = 0;
    if (allPlanets && allPlanets[lord] && allPlanets[lord].sign) {
      const dist = houseDiff(sign, allPlanets[lord].sign);
      tempRel = [2, 3, 4, 10, 11, 12].indexOf(dist) !== -1 ? 1 : -1;
      const total = natRel + tempRel;
      if (total >= 2) return 'great_friend';
      if (total === 1) return 'friend';
      if (total === 0) return 'neutral';
      if (total === -1) return 'enemy';
      return 'great_enemy';
    }
    if (natRel === 1) return 'friend';
    if (natRel === -1) return 'enemy';
    return 'neutral';
  }

  // Lagna-specific functional nature (BPHS Parashari principles)
  function computeFunctionalNature(code, lagnaSign) {
    if (code === 'Ra' || code === 'Ke') return 'malefic';
    const ownedHouses = [];
    for (let h = 1; h <= 12; h++) {
      const s = mod12(lagnaSign + h - 1);
      if (SIGN_LORDS[s] === code) ownedHouses.push(h);
    }
    const ownsKendra = ownedHouses.some(h => h === 4 || h === 7 || h === 10);
    const ownsTrikona = ownedHouses.some(h => h === 5 || h === 9);
    const ownsLagna = ownedHouses.indexOf(1) !== -1;
    const ownsDusthana = ownedHouses.some(h => h === 6 || h === 8 || h === 12);
    const owns3611 = ownedHouses.some(h => h === 3 || h === 6 || h === 11);

    if (ownsKendra && ownsTrikona) return 'yogakaraka';
    if (ownsLagna) return 'benefic';
    if (ownsTrikona) return 'benefic';
    if (ownsDusthana && !ownsTrikona && !ownsLagna) return 'malefic';
    if (owns3611 && !ownsKendra) return 'malefic';
    if (ownsKendra) return 'neutral';
    return 'neutral';
  }

  // Dynamic Natural Nature (Moon Paksha Bala & Mercury association — DEF-05 & DEF-06)
  function computeNaturalNature(code, planets) {
    if (code === 'Ju' || code === 'Ve') return 'benefic';
    if (code === 'Su' || code === 'Ma' || code === 'Sa' || code === 'Ra' || code === 'Ke') return 'malefic';
    if (code === 'Mo') {
      const mo = planets.Mo;
      const su = planets.Su;
      if (mo && su && mo.longitudeDeg !== null && su.longitudeDeg !== null) {
        const elong = ((mo.longitudeDeg - su.longitudeDeg) + 360) % 360;
        // Shukla Ashtami (~72 deg) to Krishna Ashtami (~288 deg) -> strong/waxing benefic
        return (elong >= 72 && elong <= 288) ? 'benefic' : 'malefic';
      }
      if (mo && su && mo.sign && su.sign) {
        const diff = houseDiff(su.sign, mo.sign);
        return (diff >= 4 && diff <= 10) ? 'benefic' : 'malefic';
      }
      return 'benefic';
    }
    if (code === 'Me') {
      const me = planets.Me;
      if (!me) return 'benefic';
      let withBenefic = false;
      let withMalefic = false;
      for (const otherCode of PLANET_CODES) {
        if (otherCode === 'Me') continue;
        const op = planets[otherCode];
        if (!op || op.house !== me.house) continue;
        if (otherCode === 'Ju' || otherCode === 'Ve') withBenefic = true;
        else if (otherCode === 'Su' || otherCode === 'Ma' || otherCode === 'Sa' || otherCode === 'Ra' || otherCode === 'Ke') withMalefic = true;
      }
      if (withMalefic && !withBenefic) return 'malefic';
      return 'benefic';
    }
    return 'neutral';
  }

  // ---------------------------------------------------------------------------
  // 4. Schema Adapter: normalizeChartInput (Fixes DEF-04, DEF-11, DEF-15)
  // ---------------------------------------------------------------------------
  function extractSign(obj) {
    if (typeof obj === 'number' && obj >= 1 && obj <= 12) return Math.floor(obj);
    if (!obj || typeof obj !== 'object') return null;
    const cand = obj.signNum || obj.sign || obj.rashiNum || obj.rashi || obj.rasi;
    if (typeof cand === 'number' && cand >= 1 && cand <= 12) return Math.floor(cand);
    const lon = typeof obj.longitudeDeg === 'number' ? obj.longitudeDeg
      : (typeof obj.longitude === 'number' ? obj.longitude : null);
    if (lon !== null && isFinite(lon)) return Math.floor(normalizeDeg(lon) / 30) + 1;
    return null;
  }

  function normalizeChartInput(rawChart, opts) {
    const chart = rawChart || {};
    const options = opts || {};

    // 1) Lagna sign (supports chart.lagna, chart.ascendant, chart.lagnaSign, houses[0])
    let lagnaSign = extractSign(chart.lagna)
      || extractSign(chart.ascendant)
      || (typeof chart.lagnaSign === 'number' ? chart.lagnaSign : null)
      || (Array.isArray(chart.houses) && chart.houses[0] ? extractSign(chart.houses[0]) : null)
      || 1;
    lagnaSign = mod12(lagnaSign);

    // 2) Normalize planets from Object (keyed by Su..Ke or Sun..Ketu) OR Array
    const rawPlanets = chart.planets || {};
    const planets = {};

    const ingestPlanet = (rawP, keyHint) => {
      if (!rawP || typeof rawP !== 'object') return;
      const code = normalizePlanetCode(rawP.code || rawP.planet || rawP.name || keyHint);
      if (!code || !PLANET_INFO[code]) return;

      const lon = typeof rawP.longitudeDeg === 'number' ? normalizeDeg(rawP.longitudeDeg)
        : (typeof rawP.longitude === 'number' ? normalizeDeg(rawP.longitude)
          : (typeof rawP.lon === 'number' ? normalizeDeg(rawP.lon) : null));

      let sign = extractSign(rawP);
      if (!sign && lon !== null) sign = Math.floor(lon / 30) + 1;
      if (!sign && typeof rawP.house === 'number') sign = mod12(lagnaSign + rawP.house - 1);
      if (!sign && typeof rawP.houseNumber === 'number') sign = mod12(lagnaSign + rawP.houseNumber - 1);
      if (!sign) sign = 1;

      const degInSign = typeof rawP.degreeInSign === 'number' ? rawP.degreeInSign
        : (typeof rawP.signDegree === 'number' ? rawP.signDegree
          : (typeof rawP.degree === 'number' ? (rawP.degree % 30)
            : (lon !== null ? (lon % 30) : 15)));

      const fullLon = lon !== null ? lon : ((sign - 1) * 30 + degInSign);

      // Respect Sripati / explicit houseNumber if present, else whole-sign from Lagna
      let house = null;
      if (chart.sripati && chart.sripati.planetHouses && chart.sripati.planetHouses[code] && chart.meta && chart.meta.houseSystem && chart.meta.houseSystem !== 'whole_sign') {
        house = Number(chart.sripati.planetHouses[code]);
      }
      if (!house && typeof rawP.houseNumber === 'number' && rawP.houseNumber >= 1 && rawP.houseNumber <= 12) {
        house = Math.floor(rawP.houseNumber);
      } else if (!house && typeof rawP.house === 'number' && rawP.house >= 1 && rawP.house <= 12) {
        house = Math.floor(rawP.house);
      } else {
        house = houseDiff(lagnaSign, sign);
      }

      // D9 sign from chart.vargas.D9 or rawP.d9Sign or computed from longitude
      let d9Sign = null;
      if (typeof rawP.d9Sign === 'number' && rawP.d9Sign >= 1 && rawP.d9Sign <= 12) {
        d9Sign = Math.floor(rawP.d9Sign);
      } else if (chart.vargas && chart.vargas.D9) {
        const d9Container = chart.vargas.D9.planets || chart.vargas.D9;
        const d9Entry = d9Container[code] || d9Container[PLANET_INFO[code].en];
        d9Sign = extractSign(d9Entry);
      }
      if (!d9Sign) {
        d9Sign = computeD9SignFromLongitude(fullLon);
      }

      const isRetrograde = Boolean(rawP.isRetrograde || rawP.retrograde || rawP.isRetro || (typeof rawP.speedDegPerDay === 'number' && rawP.speedDegPerDay < 0));
      const isCombustExplicit = (typeof rawP.isCombust === 'boolean') ? rawP.isCombust
        : (typeof rawP.combust === 'boolean' ? rawP.combust : null);

      planets[code] = {
        code,
        en: PLANET_INFO[code].en,
        hi: PLANET_INFO[code].hi,
        sign,
        house,
        degreeInSign: degInSign,
        longitudeDeg: fullLon,
        isRetrograde,
        isCombustExplicit,
        isCombust: Boolean(isCombustExplicit),
        combustOrbDeg: typeof rawP.combustOrbDeg === 'number' ? rawP.combustOrbDeg : null,
        dignityExplicit: normalizeDignityString(rawP.dignity),
        dignity: normalizeDignityString(rawP.dignity),
        d9Sign,
        d9DignityExplicit: normalizeDignityString(rawP.d9Dignity),
        d9Dignity: normalizeDignityString(rawP.d9Dignity),
        baladiAvastha: rawP.baladiAvastha || null,
        functionalNatureExplicit: rawP.functionalNature || null,
        naturalNatureExplicit: rawP.naturalNature || null,
        hasDigbalaExplicit: typeof rawP.hasDigbala === 'boolean' ? rawP.hasDigbala : null,
        hasDigbala: PLANET_INFO[code].digbala !== null && house === PLANET_INFO[code].digbala,
        shadbalaRatio: null
      };
    };

    if (Array.isArray(rawPlanets)) {
      rawPlanets.forEach(p => ingestPlanet(p, null));
    } else if (rawPlanets && typeof rawPlanets === 'object') {
      Object.keys(rawPlanets).forEach(k => ingestPlanet(rawPlanets[k], k));
    }

    // Second pass: compute derived dignity, combustion, D9 dignity, Shadbala, functional & natural nature, Graha Yuddha
    const sunLon = planets.Su ? planets.Su.longitudeDeg : null;
    for (const code of PLANET_CODES) {
      const p = planets[code];
      if (!p) continue;
      if (!p.dignity) {
        p.dignity = computeDignityForSign(code, p.sign, p.degreeInSign, planets);
      }
      if (!p.d9Dignity && p.d9Sign) {
        p.d9Dignity = computeDignityForSign(code, p.d9Sign, null, null);
      }
      if (p.hasDigbalaExplicit !== null) {
        p.hasDigbala = p.hasDigbalaExplicit;
      }
      // Combustion orb calculation if Sun longitude exists
      const cOrbLimit = p.isRetrograde && PLANET_INFO[code].combustRetro ? PLANET_INFO[code].combustRetro : PLANET_INFO[code].combust;
      if (code !== 'Su' && code !== 'Ra' && code !== 'Ke' && sunLon !== null) {
        const sep = angularSeparation(p.longitudeDeg, sunLon);
        if (p.combustOrbDeg === null && sep !== null) p.combustOrbDeg = Number(sep.toFixed(2));
        if (p.isCombustExplicit === null && cOrbLimit !== null && sep !== null) {
          p.isCombust = sep <= cOrbLimit;
        }
      }
      p.functionalNature = p.functionalNatureExplicit || computeFunctionalNature(code, lagnaSign);
      p.naturalNature = p.naturalNatureExplicit || computeNaturalNature(code, planets);

      // Shadbala ratio from chart.shadbala (DEF-04)
      if (chart.shadbala) {
        const sb = chart.shadbala[code] || chart.shadbala[p.en];
        if (sb && typeof sb.ratio === 'number' && isFinite(sb.ratio)) {
          p.shadbalaRatio = sb.ratio;
        } else if (sb && typeof sb.totalRupas === 'number' && typeof sb.requiredRupas === 'number' && sb.requiredRupas > 0) {
          p.shadbalaRatio = sb.totalRupas / sb.requiredRupas;
        }
      }
    }

    // Graha Yuddha (Planetary War) detection among Tara Grahas (Ma, Me, Ju, Ve, Sa) within 1°
    const taraGrahas = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'];
    for (let i = 0; i < taraGrahas.length; i++) {
      const a = planets[taraGrahas[i]];
      if (!a) continue;
      for (let j = i + 1; j < taraGrahas.length; j++) {
        const b = planets[taraGrahas[j]];
        if (!b) continue;
        const sep = angularSeparation(a.longitudeDeg, b.longitudeDeg);
        if (sep !== null && sep <= 1.0) {
          // Classical rule: planet with smaller longitude is generally considered victorious (or brighter)
          if (a.longitudeDeg > b.longitudeDeg) a.inGrahaYuddhaLoser = true;
          else b.inGrahaYuddhaLoser = true;
        }
      }
    }

    const moonSign = planets.Mo ? planets.Mo.sign : (typeof chart.moonSign === 'number' ? mod12(chart.moonSign) : lagnaSign);

    // 3) SAV & BAV (DEF-04)
    const savByHouse = {};
    const savBySign = {};
    const av = chart.ashtakavarga || {};
    const rawSavHouse = av.savByHouse || options.savByHouse;
    const rawSavSign = av.savBySign || av.sav || options.savBySign || chart.savBySign;

    if (Array.isArray(rawSavHouse) && rawSavHouse.length >= 12) {
      for (let h = 1; h <= 12; h++) savByHouse[h] = Number(rawSavHouse[h - 1]);
    } else if (rawSavHouse && typeof rawSavHouse === 'object') {
      for (let h = 1; h <= 12; h++) {
        if (rawSavHouse[h] !== undefined) savByHouse[h] = Number(rawSavHouse[h]);
        else if (rawSavHouse[String(h)] !== undefined) savByHouse[h] = Number(rawSavHouse[String(h)]);
      }
    }

    if (Array.isArray(rawSavSign) && rawSavSign.length >= 12) {
      for (let s = 1; s <= 12; s++) savBySign[s] = Number(rawSavSign[s - 1]);
    } else if (rawSavSign && typeof rawSavSign === 'object') {
      for (let s = 1; s <= 12; s++) {
        if (rawSavSign[s] !== undefined) savBySign[s] = Number(rawSavSign[s]);
        else if (rawSavSign[String(s)] !== undefined) savBySign[s] = Number(rawSavSign[String(s)]);
      }
    }

    for (let h = 1; h <= 12; h++) {
      const signOfHouse = mod12(lagnaSign + h - 1);
      if (savByHouse[h] === undefined && savBySign[signOfHouse] !== undefined) {
        savByHouse[h] = savBySign[signOfHouse];
      }
    }

    // 4) Active Dasha (supports opts.activeDasha, chart.dashas, chart.vimshottari, chart.dasha — DEF-11)
    const activeDasha = resolveActiveDasha(chart, options);

    // 5) Transits (supports opts.transits, opts.transitChart, chart.transits)
    const transits = resolveTransits(chart, options);

    // 6) Yogas list for Neechabhanga cross-check
    const yogas = Array.isArray(chart.yogas) ? chart.yogas : [];

    return {
      lagnaSign,
      moonSign,
      planets,
      savByHouse,
      savBySign,
      bavBySign: av.bavBySign || null,
      bhavbala: chart.bhavbala || null,
      vargas: chart.vargas || {},
      yogas,
      activeDasha,
      transits
    };
  }

  function computeOnDemandPratyantardasha(adLordCode, adStartMs, adEndMs, targetMs) {
    const startIdx = VIMSHOTTARI_ORDER.indexOf(adLordCode);
    if (startIdx === -1 || !isFinite(adStartMs) || !isFinite(adEndMs) || adEndMs <= adStartMs) return null;
    const totalMs = adEndMs - adStartMs;
    let cursor = adStartMs;
    for (let i = 0; i < 9; i++) {
      const pdCode = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const span = totalMs * (VIMSHOTTARI_YEARS[pdCode] / 120);
      if (targetMs >= cursor && targetMs < cursor + span) {
        return pdCode;
      }
      cursor += span;
    }
    return VIMSHOTTARI_ORDER[startIdx];
  }

  function resolveActiveDasha(chart, opts) {
    const out = { md: null, ad: null, pd: null };
    const direct = (opts && opts.activeDasha) || chart.activeDasha || null;
    if (direct && (direct.mdLord || direct.md || direct.mahadasha)) {
      out.md = normalizePlanetCode(direct.mdLord || direct.md || direct.mahadasha);
      out.ad = normalizePlanetCode(direct.adLord || direct.ad || direct.antardasha);
      out.pd = normalizePlanetCode(direct.pdLord || direct.pd || direct.pratyantardasha);
      return out;
    }

    const dashaObj = chart.vimshottari || chart.dashas || chart.dasha || null;
    if (!dashaObj) return out;

    // Case A: simple { current: { md, ad, pd } } or { md, ad, pd }
    const cur = dashaObj.current || dashaObj;
    if (cur.md || cur.mdLord || cur.mahadasha) {
      const mVal = typeof cur.mahadasha === 'object' ? (cur.mahadasha.lordCode || cur.mahadasha.lord) : (cur.mdLord || cur.md || cur.mahadasha);
      const aVal = typeof cur.antardasha === 'object' ? (cur.antardasha.lordCode || cur.antardasha.lord) : (cur.adLord || cur.ad || cur.antardasha);
      const pVal = typeof cur.pratyantardasha === 'object' ? (cur.pratyantardasha.lordCode || cur.pratyantardasha.lord) : (cur.pdLord || cur.pd || cur.pratyantardasha);
      out.md = normalizePlanetCode(mVal);
      out.ad = normalizePlanetCode(aVal);
      out.pd = normalizePlanetCode(pVal);
      if (out.md) return out;
    }

    // Case B: TSJ 9.0 vimshottari.mahadashas[] array with startUtc/endUtc
    const mds = Array.isArray(dashaObj.mahadashas) ? dashaObj.mahadashas : (Array.isArray(dashaObj) ? dashaObj : null);
    if (!mds) return out;

    const refDate = opts && opts.date ? new Date(opts.date) : new Date();
    const targetMs = refDate.getTime();
    if (!isFinite(targetMs)) return out;

    for (let i = 0; i < mds.length; i++) {
      const md = mds[i];
      const msStart = Date.parse(md.startUtc || md.start || md.rawStartUtc);
      const msEnd = Date.parse(md.endUtc || md.end);
      if (isFinite(msStart) && isFinite(msEnd) && targetMs >= msStart && targetMs < msEnd) {
        out.md = normalizePlanetCode(md.lordCode || md.lord || md.planet);
        const ads = Array.isArray(md.antardashas) ? md.antardashas : [];
        for (let j = 0; j < ads.length; j++) {
          const ad = ads[j];
          const adStart = Date.parse(ad.startUtc || ad.start || ad.rawStartUtc);
          const adEnd = Date.parse(ad.endUtc || ad.end);
          if (isFinite(adStart) && isFinite(adEnd) && targetMs >= adStart && targetMs < adEnd) {
            out.ad = normalizePlanetCode(ad.lordCode || ad.lord || ad.planet);
            const pds = Array.isArray(ad.pratyantardashas) ? ad.pratyantardashas : [];
            for (let k = 0; k < pds.length; k++) {
              const pd = pds[k];
              const pdStart = Date.parse(pd.startUtc || pd.start);
              const pdEnd = Date.parse(pd.endUtc || pd.end);
              if (isFinite(pdStart) && isFinite(pdEnd) && targetMs >= pdStart && targetMs < pdEnd) {
                out.pd = normalizePlanetCode(pd.lordCode || pd.lord || pd.planet);
                break;
              }
            }
            if (!out.pd && out.ad) {
              out.pd = computeOnDemandPratyantardasha(out.ad, adStart, adEnd, targetMs);
            }
            break;
          }
        }
        break;
      }
    }
    return out;
  }

  function resolveTransits(chart, opts) {
    const out = { Ju: null, Sa: null, Ra: null, Ke: null };
    const src = (opts && opts.transits) || (opts && opts.transitChart && opts.transitChart.planets) || chart.transits || null;
    if (!src || typeof src !== 'object') return out;

    if (typeof src.jupiterSign === 'number') out.Ju = mod12(src.jupiterSign);
    if (typeof src.saturnSign === 'number') out.Sa = mod12(src.saturnSign);
    if (typeof src.rahuSign === 'number') out.Ra = mod12(src.rahuSign);
    if (typeof src.ketuSign === 'number') out.Ke = mod12(src.ketuSign);

    for (const code of ['Ju', 'Sa', 'Ra', 'Ke']) {
      if (!out[code]) {
        const entry = src[code] || src[PLANET_INFO[code].en];
        const s = extractSign(entry);
        if (s) out[code] = s;
      }
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // 5. Classical Parashari Helpers (Drishti, Neechabhanga, Kartari)
  // ---------------------------------------------------------------------------
  function getPlanetAspectedHouses(planet, includeRahuKetuTrine) {
    if (!planet || !planet.house) return [];
    const info = PLANET_INFO[planet.code];
    if (!info) return [];
    let offsets = info.drishti;
    if ((planet.code === 'Ra' || planet.code === 'Ke') && includeRahuKetuTrine === false) {
      offsets = [7];
    }
    return offsets.map(off => ({
      house: mod12(planet.house + off - 1),
      drishtiNum: off
    }));
  }

  function getAspectsOnHouse(norm, targetHouse, excludeCode, includeRahuKetuTrine) {
    const list = [];
    for (const code of PLANET_CODES) {
      if (excludeCode && code === excludeCode) continue;
      const p = norm.planets[code];
      if (!p) continue;
      const asp = getPlanetAspectedHouses(p, includeRahuKetuTrine);
      for (let i = 0; i < asp.length; i++) {
        if (asp[i].house === targetHouse) {
          list.push({ planet: p, drishtiNum: asp[i].drishtiNum });
        }
      }
    }
    return list;
  }

  function planetAspectsHouse(planet, targetHouse, includeRahuKetuTrine) {
    if (!planet) return false;
    const asp = getPlanetAspectedHouses(planet, includeRahuKetuTrine);
    return asp.some(a => a.house === targetHouse);
  }

  function evaluateNeechabhanga(norm, planet, includeRahuKetuTrine) {
    const reasons = [];
    if (!planet || planet.dignity !== 'debilitated') return { count: 0, reasons };

    const debilSign = planet.sign;
    const dispositorCode = SIGN_LORDS[debilSign];
    const dispositor = dispositorCode ? norm.planets[dispositorCode] : null;
    const isKendraFromLagnaOrMoon = (p) => {
      if (!p) return false;
      return KENDRAS.indexOf(p.house) !== -1 || KENDRAS.indexOf(houseDiff(norm.moonSign, p.sign)) !== -1;
    };

    // NB_1: Dispositor of debilitated planet in Kendra from Lagna or Moon
    if (dispositor && isKendraFromLagnaOrMoon(dispositor)) {
      reasons.push(`नीच राशि स्वामी ${dispositor.hi} लग्न/चंद्र से केंद्र में`);
    }

    // NB_2: Planet that gets exalted in this debilitation sign is in Kendra from Lagna or Moon
    const exaltInSignCode = EXALTATION_PLANET_BY_SIGN[debilSign];
    const exaltInSignPlanet = exaltInSignCode ? norm.planets[exaltInSignCode] : null;
    if (exaltInSignPlanet && isKendraFromLagnaOrMoon(exaltInSignPlanet)) {
      reasons.push(`इस राशि में उच्च होने वाले ${exaltInSignPlanet.hi} केंद्र में`);
    }

    // NB_3: Debilitated planet aspected by its dispositor
    if (dispositor && dispositor.code !== planet.code && planetAspectsHouse(dispositor, planet.house, includeRahuKetuTrine)) {
      reasons.push(`राशि स्वामी ${dispositor.hi} की पूर्ण दृष्टि`);
    }

    // NB_4: Lord of the sign where this planet gets exalted is in Kendra from Lagna or Moon
    const exaltSign = PLANET_INFO[planet.code].exalt;
    const exaltSignLordCode = exaltSign ? SIGN_LORDS[exaltSign] : null;
    const exaltSignLord = exaltSignLordCode ? norm.planets[exaltSignLordCode] : null;
    if (exaltSignLord && isKendraFromLagnaOrMoon(exaltSignLord)) {
      reasons.push(`उच्च राशि स्वामी ${exaltSignLord.hi} केंद्र में`);
    }

    // NB_5: Parivartana with dispositor OR conjunct an exalted planet
    const parivartana = dispositor && PLANET_INFO[planet.code].own.indexOf(dispositor.sign) !== -1;
    const conjunctExalted = PLANET_CODES.some(c => {
      const op = norm.planets[c];
      return op && op.code !== planet.code && op.house === planet.house && op.dignity === 'exalted';
    });
    if (parivartana || conjunctExalted) {
      reasons.push(parivartana ? 'राशि परिवर्तन योग' : 'उच्च ग्रह के साथ युति');
    }

    return { count: reasons.length, reasons };
  }

  // ---------------------------------------------------------------------------
  // 6. Core 7-Pillar Evaluator: evaluateHouseBhavaSiddhi(chart, houseNum, opts)
  // ---------------------------------------------------------------------------
  function evaluateHouseBhavaSiddhi(chart, houseNum, opts) {
    const h = clamp(Math.floor(Number(houseNum) || 1), 1, 12);
    const options = opts || {};
    const includeRahuKetuTrine = options.includeRahuKetuTrineDrishti !== false;
    const knowledge = getKnowledge();
    const hRule = (knowledge.houses && knowledge.houses[String(h)]) || buildMinimalFallbackKnowledge().houses[String(h)];
    const norm = normalizeChartInput(chart, options);

    const houseSign = mod12(norm.lagnaSign + h - 1);
    const bhaveshCode = SIGN_LORDS[houseSign];
    const bhavesh = norm.planets[bhaveshCode] || {
      code: bhaveshCode, en: PLANET_INFO[bhaveshCode].en, hi: PLANET_INFO[bhaveshCode].hi,
      sign: houseSign, house: h, degreeInSign: 15, longitudeDeg: (houseSign - 1) * 30 + 15,
      isRetrograde: false, isCombust: false, combustOrbDeg: null,
      dignity: 'neutral', d9Sign: houseSign, d9Dignity: 'neutral',
      functionalNature: 'neutral', naturalNature: 'benefic', hasDigbala: false, shadbalaRatio: null
    };

    const primaryKarakaCode = hRule.primaryKaraka || 'Su';
    const secondaryKarakaCodes = Array.isArray(hRule.secondaryKarakas) ? hRule.secondaryKarakas : [];
    const primaryKaraka = norm.planets[primaryKarakaCode] || null;

    // Precompute Neechabhanga for Bhavesh and all occupants/karakas
    const bhaveshNB = evaluateNeechabhanga(norm, bhavesh, includeRahuKetuTrine);
    const karakaNB = primaryKaraka ? evaluateNeechabhanga(norm, primaryKaraka, includeRahuKetuTrine) : { count: 0, reasons: [] };

    const occupants = PLANET_CODES.map(c => norm.planets[c]).filter(p => p && p.house === h);
    const bhavaAspects = getAspectsOnHouse(norm, h, null, includeRahuKetuTrine);
    const bhaveshAspects = getAspectsOnHouse(norm, bhavesh.house, bhavesh.code, includeRahuKetuTrine);

    // =========================================================================
    // PILLAR 1: Bhavesh Placement & Dignity (Max 25)
    // =========================================================================
    let p1 = 0;
    const p1Reasons = [];

    // 1A: House Placement (max 11)
    if (bhavesh.house === h) {
      p1 += 11;
      p1Reasons.push(`भावेश ${bhavesh.hi} अपने ही ${h}वें भाव (स्वभाव) में स्थित (+11)`);
    } else if (KENDRA_TRIKONAS.indexOf(bhavesh.house) !== -1) {
      p1 += 10;
      p1Reasons.push(`भावेश ${bhavesh.hi} शुभ केंद्र/त्रिकोण (${bhavesh.house}वें भाव) में (+10)`);
    } else if (UPACHAYA_DHANA.indexOf(bhavesh.house) !== -1) {
      p1 += 7;
      p1Reasons.push(`भावेश ${bhavesh.hi} धन/उपचय (${bhavesh.house}वें भाव) में (+7)`);
    } else if (DUSTHANAS.indexOf(h) !== -1 && DUSTHANAS.indexOf(bhavesh.house) !== -1) {
      p1 += 6;
      p1Reasons.push(`त्रिक भावेश ${bhavesh.hi} त्रिक (${bhavesh.house}वें भाव) में — विपरीत राजयोग (+6)`);
    } else if (bhavesh.house === 6 || bhavesh.house === 12) {
      p1 += 2;
      p1Reasons.push(`भावेश ${bhavesh.hi} त्रिक (${bhavesh.house}वें भाव) में (+2)`);
    } else {
      p1 += 1;
      p1Reasons.push(`भावेश ${bhavesh.hi} अष्टम (रंध्र) भाव में (+1)`);
    }

    // 1B: Sign Dignity (max 11)
    const digPtsMap = {
      exalted: 11, mooltrikona: 10, own: 9, great_friend: 8,
      friend: 7, neutral: 5, enemy: 3, great_enemy: 2, debilitated: 0
    };
    const digPts = digPtsMap[bhavesh.dignity] !== undefined ? digPtsMap[bhavesh.dignity] : 5;
    p1 += digPts;
    p1Reasons.push(`${SIGN_NAMES_HI[bhavesh.sign]} राशि में ${DIGNITY_HI[bhavesh.dignity] || 'सम'} अवस्था (+${digPts})`);

    // 1C: Neechabhanga recovery
    if (bhavesh.dignity === 'debilitated' && bhaveshNB.count > 0) {
      const nbPts = bhaveshNB.count >= 2 ? 7 : 5;
      p1 += nbPts;
      p1Reasons.push(`${bhaveshNB.count >= 2 ? 'पूर्ण' : 'आंशिक'} नीचभंग राजयोग (${bhaveshNB.reasons[0]}) (+${nbPts})`);
    }

    // 1D: Modifiers (Combustion, Retrograde, Digbala, Sandhi, Shadbala, Graha Yuddha)
    if (bhavesh.isCombust) {
      if (bhavesh.code === 'Me') {
        p1 -= 1;
        p1Reasons.push('बुध अस्त (अल्प दोष, -1)');
      } else if (bhavesh.combustOrbDeg !== null && bhavesh.combustOrbDeg <= 3) {
        p1 -= 5;
        p1Reasons.push(`सूर्य से अत्यंत अस्त (${bhavesh.combustOrbDeg}°, -5)`);
      } else {
        p1 -= 3;
        p1Reasons.push('सूर्य से अस्त (-3)');
      }
    }
    if (bhavesh.isRetrograde && bhavesh.code !== 'Ra' && bhavesh.code !== 'Ke') {
      if (bhavesh.dignity === 'debilitated') {
        p1 += 3;
        p1Reasons.push('नीचस्थ वक्री चेष्टा बल (+3)');
      } else {
        p1 += 2;
        p1Reasons.push('वक्री चेष्टा बल (+2)');
      }
    }
    if (bhavesh.hasDigbala) {
      p1 += 2;
      p1Reasons.push('दिग्बल प्राप्त (+2)');
    }
    if (bhavesh.degreeInSign < 1.0 || bhavesh.degreeInSign > 29.0) {
      p1 -= 2;
      p1Reasons.push(`राशि संधि (${bhavesh.degreeInSign.toFixed(1)}°, -2)`);
    }
    if (bhavesh.inGrahaYuddhaLoser) {
      p1 -= 1;
      p1Reasons.push('ग्रह युद्ध में पराजित (-1)');
    }
    if (bhavesh.shadbalaRatio !== null) {
      if (bhavesh.shadbalaRatio >= 1.25) {
        p1 += 1;
        p1Reasons.push(`उत्तम षड्बल अनुपात (${bhavesh.shadbalaRatio.toFixed(2)}, +1)`);
      } else if (bhavesh.shadbalaRatio < 0.75) {
        p1 -= 1;
        p1Reasons.push(`दुर्बल षड्बल अनुपात (${bhavesh.shadbalaRatio.toFixed(2)}, -1)`);
      }
    }
    const p1Earned = clamp(Math.round(p1), 0, 25);

    // =========================================================================
    // PILLAR 2: Occupants in Bhava (Max 18, Baseline 9)
    // =========================================================================
    let p2 = 9;
    const p2Reasons = [];
    if (occupants.length === 0) {
      p2Reasons.push(`${h}वाँ भाव रिक्त है — शास्त्रीय रूप से तटस्थ (9/18)`);
    } else {
      let beneficOccCount = 0;
      let maleficNonUpaCount = 0;
      for (let i = 0; i < occupants.length; i++) {
        const occ = occupants[i];
        const isUpachayaCrura = ['Ma', 'Sa', 'Su', 'Ra'].indexOf(occ.code) !== -1 && UPACHAYAS.indexOf(h) !== -1;

        if (occ.functionalNature === 'yogakaraka') {
          p2 += 6;
          p2Reasons.push(`योगकारक ${occ.hi} स्थित (+6)`);
        } else if (occ.dignity === 'own') {
          p2 += 5;
          p2Reasons.push(`स्वराशिस्थ ${occ.hi} (+5)`);
        } else if (occ.functionalNature === 'benefic') {
          const strongDig = ['exalted', 'mooltrikona', 'great_friend', 'friend'].indexOf(occ.dignity) !== -1;
          const pts = strongDig ? 5 : 3;
          p2 += pts;
          p2Reasons.push(`लग्न-शुभ ${occ.hi} (${DIGNITY_HI[occ.dignity] || 'सम'}, +${pts})`);
        } else if (occ.functionalNature === 'neutral' && occ.naturalNature === 'benefic') {
          p2 += 2;
          p2Reasons.push(`नैसर्गिक शुभ ${occ.hi} (+2)`);
        } else if (isUpachayaCrura) {
          p2 += 2;
          p2Reasons.push(`उपचय भाव में क्रूर ग्रह ${occ.hi} शुभद (+2)`);
        } else if (occ.functionalNature === 'malefic' && occ.code !== 'Ra' && occ.code !== 'Ke') {
          p2 -= 4;
          p2Reasons.push(`अकारक/पाप ग्रह ${occ.hi} स्थित (-4)`);
        }

        if ((occ.code === 'Ra' || occ.code === 'Ke') && !isUpachayaCrura && !(occ.code === 'Ke' && h === 12)) {
          p2 -= 3;
          p2Reasons.push(`छाया ग्रह ${occ.hi} का प्रभाव (-3)`);
        }

        if (occ.dignity === 'debilitated') {
          const occNB = evaluateNeechabhanga(norm, occ, includeRahuKetuTrine);
          if (occNB.count === 0) {
            p2 -= 3;
            p2Reasons.push(`नीचस्थ ${occ.hi} (-3)`);
          }
        }
        if (occ.isCombust && occ.code !== 'Me') {
          p2 -= 1;
          p2Reasons.push(`अस्त ${occ.hi} (-1)`);
        }

        if (occ.naturalNature === 'benefic' || occ.functionalNature === 'yogakaraka') beneficOccCount++;
        if (occ.naturalNature === 'malefic' && UPACHAYAS.indexOf(h) === -1) maleficNonUpaCount++;
      }
      if (beneficOccCount >= 2) {
        p2 += 2;
        p2Reasons.push('एकाधिक शुभ ग्रहों का समागम (+2)');
      }
      if (maleficNonUpaCount >= 2) {
        p2 -= 2;
        p2Reasons.push('एकाधिक पाप ग्रहों की युति (-2)');
      }
    }
    const p2Earned = clamp(Math.round(p2), 0, 18);

    // =========================================================================
    // PILLAR 3: Full Polarity-Aware Parashari Aspects (Max 15, Baseline 7)
    // =========================================================================
    let p3 = 7;
    const p3Reasons = [];
    let hasJupAsp = false;
    let hasMalAsp = false;

    if (bhavaAspects.length === 0 && bhaveshAspects.length === 0) {
      p3Reasons.push('भाव व भावेश पर कोई सीधी पाराशरी दृष्टि नहीं (तटस्थ 7/15)');
    } else {
      for (let i = 0; i < bhavaAspects.length; i++) {
        const { planet: ap, drishtiNum } = bhavaAspects[i];
        if (ap.code === 'Ju') {
          p3 += 4;
          hasJupAsp = true;
          p3Reasons.push(`भाव पर गुरु की ${drishtiNum}वीं अमृत दृष्टि (+4)`);
        } else if (ap.code === bhavesh.code) {
          p3 += 4;
          p3Reasons.push(`भावेश ${ap.hi} की अपने भाव पर ${drishtiNum}वीं दृष्टि (+4)`);
        } else if (ap.naturalNature === 'benefic' || ap.functionalNature === 'yogakaraka') {
          p3 += 3;
          p3Reasons.push(`भाव पर शुभ ${ap.hi} की ${drishtiNum}वीं दृष्टि (+3)`);
        } else if (ap.naturalNature === 'malefic' && (ap.functionalNature === 'benefic' || ap.functionalNature === 'yogakaraka')) {
          p3 -= 1;
          hasMalAsp = true;
          p3Reasons.push(`भाव पर लग्न-शुभ क्रूर ${ap.hi} की ${drishtiNum}वीं दृष्टि (-1)`);
        } else {
          p3 -= 3;
          hasMalAsp = true;
          p3Reasons.push(`भाव पर पाप ग्रह ${ap.hi} की ${drishtiNum}वीं दृष्टि (-3)`);
        }
      }

      for (let i = 0; i < bhaveshAspects.length; i++) {
        const { planet: ap, drishtiNum } = bhaveshAspects[i];
        if (ap.code === 'Ju') {
          p3 += 3;
          hasJupAsp = true;
          p3Reasons.push(`भावेश पर गुरु की ${drishtiNum}वीं शुभ दृष्टि (+3)`);
        } else if (ap.naturalNature === 'benefic' || ap.functionalNature === 'yogakaraka') {
          p3 += 2;
          p3Reasons.push(`भावेश पर शुभ ${ap.hi} की ${drishtiNum}वीं दृष्टि (+2)`);
        } else if (ap.naturalNature === 'malefic' && ap.functionalNature !== 'benefic' && ap.functionalNature !== 'yogakaraka') {
          p3 -= 2;
          hasMalAsp = true;
          p3Reasons.push(`भावेश पर क्रूर ${ap.hi} की ${drishtiNum}वीं दृष्टि (-2)`);
        }
      }

      if (hasJupAsp && hasMalAsp) {
        p3 += 1;
        p3Reasons.push('पाप दृष्टि के बीच गुरु का सुरक्षा कवच (+1)');
      }
    }
    const p3Earned = clamp(Math.round(p3), 0, 15);

    // =========================================================================
    // PILLAR 4: Natural Karaka Strength & Karako Bhava Nashaya (Max 15)
    // =========================================================================
    let p4 = 0;
    const p4Reasons = [];
    let hasKBN = false;
    let kbnExceptionApplied = false;

    if (!primaryKaraka) {
      p4 = 7;
      p4Reasons.push('नैसर्गिक कारक डेटा उपलब्ध न होने से संतुलित मानक (7/15)');
    } else {
      // 4A: Primary Karaka Dignity (max 7)
      const kDigPtsMap = {
        exalted: 7, mooltrikona: 7, own: 6, great_friend: 5,
        friend: 5, neutral: 4, enemy: 2, great_enemy: 2, debilitated: 0
      };
      const kDigPts = kDigPtsMap[primaryKaraka.dignity] !== undefined ? kDigPtsMap[primaryKaraka.dignity] : 4;
      p4 += kDigPts;
      p4Reasons.push(`मुख्य कारक ${primaryKaraka.hi} ${SIGN_NAMES_HI[primaryKaraka.sign]} में ${DIGNITY_HI[primaryKaraka.dignity] || 'सम'} (+${kDigPts})`);

      // 4B: Primary Karaka Placement (max 6)
      if (primaryKaraka.code === 'Sa' && (h === 8 || h === 12) && primaryKaraka.house === h) {
        p4 += 5;
        p4Reasons.push(`आयु/व्यय कारक शनि ${h}वें भाव में शुभद (+5)`);
      } else if (KENDRA_TRIKONAS.indexOf(primaryKaraka.house) !== -1) {
        p4 += 6;
        p4Reasons.push(`कारक ${primaryKaraka.hi} केंद्र/त्रिकोण (${primaryKaraka.house}वें भाव) में (+6)`);
      } else if (UPACHAYA_DHANA.indexOf(primaryKaraka.house) !== -1) {
        p4 += 4;
        p4Reasons.push(`कारक ${primaryKaraka.hi} धन/उपचय (${primaryKaraka.house}वें भाव) में (+4)`);
      } else {
        p4 += 1;
        p4Reasons.push(`कारक ${primaryKaraka.hi} त्रिक (${primaryKaraka.house}वें भाव) में (+1)`);
      }

      // 4C: Modifiers + Secondary Karakas + Karako Bhava Nashaya
      if (primaryKaraka.dignity === 'debilitated' && karakaNB.count > 0) {
        p4 += 4;
        p4Reasons.push(`कारक ${primaryKaraka.hi} का नीचभंग (+4)`);
      }
      if (primaryKaraka.isCombust && primaryKaraka.code !== 'Me') {
        p4 -= 2;
        p4Reasons.push(`कारक ${primaryKaraka.hi} अस्त (-2)`);
      }

      const karakaAspects = getAspectsOnHouse(norm, primaryKaraka.house, primaryKaraka.code, includeRahuKetuTrine);
      const karakaHasBeneficAspect = karakaAspects.some(a => a.planet.naturalNature === 'benefic' || a.planet.functionalNature === 'yogakaraka');

      // Secondary Karaka evaluation (DEF-02)
      let secondaryStrong = false;
      const secStrongNames = [];
      for (let i = 0; i < secondaryKarakaCodes.length; i++) {
        const sk = norm.planets[secondaryKarakaCodes[i]];
        if (!sk) continue;
        const goodDig = ['exalted', 'mooltrikona', 'own', 'great_friend', 'friend'].indexOf(sk.dignity) !== -1;
        const goodHouse = DUSTHANAS.indexOf(sk.house) === -1;
        if (goodDig && goodHouse && !sk.isCombust) {
          secondaryStrong = true;
          secStrongNames.push(sk.hi);
        }
      }

      if (karakaHasBeneficAspect || primaryKaraka.hasDigbala || secondaryStrong) {
        p4 += 2;
        const supSrc = secondaryStrong ? `सह-कारक (${secStrongNames.join(', ')})`
          : (primaryKaraka.hasDigbala ? 'दिग्बल' : 'शुभ दृष्टि');
        p4Reasons.push(`कारक को ${supSrc} का समर्थन (+2)`);
      }

      // Karako Bhava Nashaya check with Own/Exalted/MT + Benefic aspect exception
      if (hRule.kbnApplies && primaryKaraka.house === h) {
        const inOwnOrExalt = ['own', 'exalted', 'mooltrikona'].indexOf(primaryKaraka.dignity) !== -1;
        if (inOwnOrExalt && karakaHasBeneficAspect) {
          kbnExceptionApplied = true;
          p4Reasons.push(`'कारको भाव नाशाय' का पूर्ण अपवाद: ${primaryKaraka.hi} स्व/उच्च राशि व शुभ दृष्ट होने से दोष भंग (0)`);
        } else if (inOwnOrExalt || karakaHasBeneficAspect) {
          kbnExceptionApplied = true;
          p4 -= 1;
          const excWhy = inOwnOrExalt ? 'स्व/उच्च राशि' : 'शुभ दृष्टि';
          p4Reasons.push(`'कारको भाव नाशाय' अपवाद लागू (${excWhy}, केवल -1)`);
        } else {
          hasKBN = true;
          p4 -= 5;
          p4Reasons.push(`शास्त्रीय दोष 'कारको भाव नाशाय': कारक ${primaryKaraka.hi} स्वयं ${h}वें भाव में (-5)`);
        }
      }
    }
    const p4Earned = clamp(Math.round(p4), 0, 15);

    // =========================================================================
    // PILLAR 5: Shubha Kartari / Papa Kartari Yoga (Max 8, Baseline 4) — DEF-05
    // =========================================================================
    const prevHouse = ((h + 10) % 12) + 1;
    const nextHouse = (h % 12) + 1;
    const prevPlanets = PLANET_CODES.map(c => norm.planets[c]).filter(p => p && p.house === prevHouse);
    const nextPlanets = PLANET_CODES.map(c => norm.planets[c]).filter(p => p && p.house === nextHouse);

    const prevHasBen = prevPlanets.some(p => p.naturalNature === 'benefic');
    const prevHasMal = prevPlanets.some(p => p.naturalNature === 'malefic');
    const nextHasBen = nextPlanets.some(p => p.naturalNature === 'benefic');
    const nextHasMal = nextPlanets.some(p => p.naturalNature === 'malefic');

    let p5 = 4;
    let kartariType = 'neutral';
    let kartariHi = `इस भाव के पार्श्व (${prevHouse}वें व ${nextHouse}वें भाव) में कोई स्पष्ट शुभ या पाप कर्तरी योग नहीं है (संतुलित 4/8)।`;

    const fmtNames = (arr) => arr.map(x => x.hi).join(', ');
    if (prevHasBen && !prevHasMal && nextHasBen && !nextHasMal) {
      p5 = 8;
      kartariType = 'shubha_kartari_full';
      kartariHi = `श्रेष्ठ 'शुभ कर्तरी योग': दोनों ओर (${prevHouse}वें में ${fmtNames(prevPlanets)} व ${nextHouse}वें में ${fmtNames(nextPlanets)}) शुभ ग्रहों का सुरक्षा कवच (+4, कुल 8/8)।`;
    } else if ((prevHasBen && !prevHasMal && !nextHasBen && !nextHasMal) || (nextHasBen && !nextHasMal && !prevHasBen && !prevHasMal)) {
      p5 = 6;
      kartariType = 'shubha_kartari_partial';
      const side = prevHasBen ? `${prevHouse}वें में ${fmtNames(prevPlanets)}` : `${nextHouse}वें में ${fmtNames(nextPlanets)}`;
      kartariHi = `आंशिक शुभ कर्तरी प्रभाव: ${side} से भाव को सकारात्मक आधार (+2, कुल 6/8)।`;
    } else if (prevHasMal && !prevHasBen && nextHasMal && !nextHasBen) {
      const mitigated = prevPlanets.concat(nextPlanets).some(p => p.functionalNature === 'yogakaraka' || p.dignity === 'own' || p.dignity === 'exalted');
      if (mitigated) {
        p5 = 1;
        kartariType = 'papa_kartari_mitigated';
        kartariHi = `नियंत्रित पाप कर्तरी योग: दोनों ओर (${fmtNames(prevPlanets)} व ${fmtNames(nextPlanets)}) क्रूर ग्रह हैं, पर स्व/उच्च/योगकारक बल से कष्ट कुछ कम (-3, कुल 1/8)।`;
      } else {
        p5 = 0;
        kartariType = 'papa_kartari_full';
        kartariHi = `गंभीर 'पाप कर्तरी योग': दोनों ओर (${prevHouse}वें में ${fmtNames(prevPlanets)} व ${nextHouse}वें में ${fmtNames(nextPlanets)}) क्रूर ग्रहों का घेरा (-4, कुल 0/8)।`;
      }
    } else if ((prevHasMal && !prevHasBen && !nextHasBen && !nextHasMal) || (nextHasMal && !nextHasBen && !prevHasBen && !prevHasMal)) {
      p5 = 2;
      kartariType = 'papa_kartari_partial';
      const side = prevHasMal ? `${prevHouse}वें में ${fmtNames(prevPlanets)}` : `${nextHouse}वें में ${fmtNames(nextPlanets)}`;
      kartariHi = `आंशिक पाप कर्तरी दबाव: ${side} से हल्का अवरोध (-2, कुल 2/8)।`;
    }
    const p5Earned = clamp(Math.round(p5), 0, 8);

    // =========================================================================
    // PILLAR 6: Ashtakavarga SAV Bindu + D9 Navamsha Confirmation (Max 10)
    // =========================================================================
    const p6Reasons = [];
    const savBindu = (norm.savByHouse[h] !== undefined && isFinite(norm.savByHouse[h])) ? Math.round(norm.savByHouse[h]) : null;
    let p6Sav = 3;
    if (savBindu === null) {
      p6Sav = 3;
      p6Reasons.push('SAV बिंदु डेटा उपलब्ध नहीं (संतुलित मानक +3)');
    } else if (savBindu >= 34) {
      p6Sav = 5;
      p6Reasons.push(`सर्वाष्टकवर्ग में ${savBindu} बिंदु (अति प्रबल, +5)`);
    } else if (savBindu >= 30) {
      p6Sav = 5;
      p6Reasons.push(`सर्वाष्टकवर्ग में ${savBindu} बिंदु (बलवान, +5)`);
    } else if (savBindu >= 25) {
      p6Sav = 3;
      p6Reasons.push(`सर्वाष्टकवर्ग में ${savBindu} बिंदु (संतुलित, +3)`);
    } else if (savBindu >= 20) {
      p6Sav = 1;
      p6Reasons.push(`सर्वाष्टकवर्ग में ${savBindu} बिंदु (दुर्बल, +1)`);
    } else {
      p6Sav = 0;
      p6Reasons.push(`सर्वाष्टकवर्ग में ${savBindu} बिंदु (अत्यंत न्यून, 0)`);
    }

    const d9DigPtsMap = {
      exalted: 4, mooltrikona: 4, own: 3, great_friend: 2,
      friend: 2, neutral: 2, enemy: 1, great_enemy: 1, debilitated: 0
    };
    let p6D9 = d9DigPtsMap[bhavesh.d9Dignity] !== undefined ? d9DigPtsMap[bhavesh.d9Dignity] : 2;
    const isVargottama = Boolean(bhavesh.d9Sign && bhavesh.sign === bhavesh.d9Sign);
    let d9NoteHi = `नवमांश (D9) में भावेश ${bhavesh.hi} ${SIGN_NAMES_HI[bhavesh.d9Sign] || ''} राशि (${DIGNITY_HI[bhavesh.d9Dignity] || 'सम'}) में हैं`;
    if (isVargottama) {
      p6D9 += 2;
      d9NoteHi += ' — विशेष वर्गोत्तम बोनस प्राप्त!';
    }
    p6D9 = clamp(p6D9, 0, 5);
    p6Reasons.push(`${d9NoteHi} (+${p6D9})`);

    // House-specific Varga note if present (DEF-07)
    const primaryVargaKey = HOUSE_PRIMARY_VARGA[h];
    if (primaryVargaKey && primaryVargaKey !== 'D9' && norm.vargas[primaryVargaKey]) {
      const vContainer = norm.vargas[primaryVargaKey].planets || norm.vargas[primaryVargaKey];
      const vSign = extractSign(vContainer && (vContainer[bhavesh.code] || vContainer[bhavesh.en]));
      if (vSign) {
        const vDig = computeDignityForSign(bhavesh.code, vSign, null, null);
        d9NoteHi += ` | ${primaryVargaKey} में ${SIGN_NAMES_HI[vSign]} (${DIGNITY_HI[vDig] || 'सम'})`;
      }
    }
    const p6Earned = clamp(Math.round(p6Sav + p6D9), 0, 10);

    // =========================================================================
    // PILLAR 7: Active Dasha-Gochar Timing Connection (Max 9) — DEF-03, DEF-09
    // =========================================================================
    const p7Reasons = [];
    const isConnectedToHouse = (lordCode) => {
      if (!lordCode) return false;
      if (lordCode === bhavesh.code) return true;
      if (primaryKaraka && lordCode === primaryKaraka.code) return true;
      const lp = norm.planets[lordCode];
      if (!lp) return false;
      if (lp.house === h || lp.house === bhavesh.house) return true;
      if (planetAspectsHouse(lp, h, includeRahuKetuTrine)) return true;
      return false;
    };
    const isPositiveLord = (lordCode) => {
      const lp = norm.planets[lordCode];
      if (!lp) return false;
      return lp.functionalNature !== 'malefic' && lp.dignity !== 'debilitated' && DUSTHANAS.indexOf(lp.house) === -1;
    };

    let p7Dasha = 0;
    const { md, ad, pd } = norm.activeDasha;
    if (!md && !ad) {
      p7Dasha = 2;
      p7Reasons.push('दशा विवरण उपलब्ध नहीं (संतुलित मानक +2)');
    } else {
      if (md) {
        const mdHi = PLANET_INFO[md] ? PLANET_INFO[md].hi : md;
        if (isConnectedToHouse(md)) {
          if (isPositiveLord(md)) {
            p7Dasha += 3;
            p7Reasons.push(`महादशानाथ ${mdHi} इस भाव से शुभ सक्रिय (+3)`);
          } else {
            p7Dasha += 1;
            p7Reasons.push(`महादशानाथ ${mdHi} संघर्षपूर्ण सक्रिय (+1)`);
          }
        } else {
          p7Reasons.push(`महादशानाथ ${mdHi} तटस्थ (0)`);
        }
      }
      if (ad) {
        const adHi = PLANET_INFO[ad] ? PLANET_INFO[ad].hi : ad;
        if (isConnectedToHouse(ad)) {
          if (isPositiveLord(ad)) {
            p7Dasha += 2;
            p7Reasons.push(`अंतर्दशानाथ ${adHi} शुभ सक्रिय (+2)`);
          } else {
            p7Dasha += 1;
            p7Reasons.push(`अंतर्दशानाथ ${adHi} सक्रिय (+1)`);
          }
        }
      }
      if (pd && isConnectedToHouse(pd) && p7Dasha < 5) {
        const pdHi = PLANET_INFO[pd] ? PLANET_INFO[pd].hi : pd;
        if (md && ad && isConnectedToHouse(md) && isConnectedToHouse(ad)) {
          p7Dasha = Math.min(5, p7Dasha + 1);
          p7Reasons.push(`प्रत्यंतरदशानाथ ${pdHi} त्रि-दशा संयोग (+1)`);
        }
      }
    }
    p7Dasha = clamp(p7Dasha, 0, 5);

    // 7B: Gochar Support (Jupiter & Saturn, with Double Transit check)
    let p7Gochar = 0;
    let jupInfluencesHouse = false;
    let satInfluencesHouse = false;
    const trJu = norm.transits.Ju;
    const trSa = norm.transits.Sa;

    if (!trJu && !trSa) {
      p7Gochar = 1;
      p7Reasons.push('गोचर डेटा उपलब्ध नहीं (तटस्थ मानक +1)');
    } else {
      if (trJu) {
        const trJuHouse = houseDiff(norm.lagnaSign, trJu);
        const trJuAspects = [5, 7, 9].map(o => mod12(trJuHouse + o - 1));
        jupInfluencesHouse = (trJuHouse === h || trJuAspects.indexOf(h) !== -1 || trJu === bhavesh.sign);
        const juFromMoon = houseDiff(norm.moonSign, trJu);
        if (jupInfluencesHouse) {
          p7Gochar += 2;
          p7Reasons.push(`गुरु गोचर (${SIGN_NAMES_HI[trJu]}) से भाव/भावेश पर सीधा शुभ प्रभाव (+2)`);
        } else if ([2, 5, 7, 9, 11].indexOf(juFromMoon) !== -1) {
          p7Gochar += 1;
          p7Reasons.push(`चंद्र से गुरु का शुभ गोचर (${juFromMoon}वाँ, +1)`);
        }
      }
      if (trSa) {
        const trSaHouse = houseDiff(norm.lagnaSign, trSa);
        const trSaAspects = [3, 7, 10].map(o => mod12(trSaHouse + o - 1));
        satInfluencesHouse = (trSaHouse === h || trSaAspects.indexOf(h) !== -1 || trSa === bhavesh.sign);
        const saFromMoon = houseDiff(norm.moonSign, trSa);
        const saFunc = computeFunctionalNature('Sa', norm.lagnaSign);
        const saIsBen = saFunc === 'benefic' || saFunc === 'yogakaraka';
        if ([3, 6, 11].indexOf(saFromMoon) !== -1 || (saIsBen && satInfluencesHouse)) {
          p7Gochar += 2;
          p7Reasons.push(`शनि गोचर (${SIGN_NAMES_HI[trSa]}) से कर्म-समर्थन व स्थायित्व (+2)`);
        } else if (!satInfluencesHouse) {
          p7Gochar += 1;
          p7Reasons.push(`शनि गोचर (${SIGN_NAMES_HI[trSa]}) बाधारहित (+1)`);
        } else {
          p7Reasons.push(`शनि गोचर (${SIGN_NAMES_HI[trSa]}) का भाव/भावेश पर दबाव व परीक्षा (0)`);
        }
      }
    }
    p7Gochar = clamp(p7Gochar, 0, 4);
    const doubleTransit = Boolean(jupInfluencesHouse && satInfluencesHouse);
    if (doubleTransit) {
      p7Reasons.push('गुरु-शनि दोहरा गोचर (Double Transit) सक्रिय!');
    }
    const p7Earned = clamp(Math.round(p7Dasha + p7Gochar), 0, 9);

    // =========================================================================
    // Total Score, Grade Band, Verdict Tier, & Summaries
    // =========================================================================
    const totalScore = clamp(p1Earned + p2Earned + p3Earned + p4Earned + p5Earned + p6Earned + p7Earned, 0, 100);
    const gradeBand = totalScore >= 65 ? 'strong' : (totalScore >= 45 ? 'mixed' : 'weak');

    const tiers = (knowledge.verdictTiers && knowledge.verdictTiers.length) ? knowledge.verdictTiers : DEFAULT_VERDICT_TIERS;
    const verdict = tiers.find(t => totalScore >= t.minScore && totalScore <= t.maxScore) || tiers[tiers.length - 1];

    const pillars = [
      { id: 'pillar_1_bhavesh_strength', nameHi: 'भावेश बल व स्थिति', earned: p1Earned, max: 25, reasonHi: p1Reasons.join(' | ') },
      { id: 'pillar_2_occupants', nameHi: 'भाव में स्थित ग्रह', earned: p2Earned, max: 18, reasonHi: p2Reasons.join(' | ') },
      { id: 'pillar_3_parashari_aspects', nameHi: 'भाव व भावेश पर दृष्टि', earned: p3Earned, max: 15, reasonHi: p3Reasons.join(' | ') },
      { id: 'pillar_4_natural_karaka', nameHi: 'नैसर्गिक कारक बल', earned: p4Earned, max: 15, reasonHi: p4Reasons.join(' | ') },
      { id: 'pillar_5_kartari_yoga', nameHi: 'कर्तरी योग (शुभ/पाप)', earned: p5Earned, max: 8, reasonHi: kartariHi },
      { id: 'pillar_6_ashtakavarga_navamsha', nameHi: 'अष्टकवर्ग व नवमांश पुष्टि', earned: p6Earned, max: 10, reasonHi: p6Reasons.join(' | ') },
      { id: 'pillar_7_dasha_gochara_timing', nameHi: 'वर्तमान दशा-गोचर सक्रियता', earned: p7Earned, max: 9, reasonHi: p7Reasons.join(' | ') }
    ];

    const occNamesHi = occupants.length ? occupants.map(o => o.hi).join(', ') : 'कोई ग्रह नहीं (रिक्त भाव)';
    const aspNamesHi = bhavaAspects.length ? bhavaAspects.map(a => `${a.planet.hi} (${a.drishtiNum}वीं)`).join(', ') : 'कोई सीधी दृष्टि नहीं';

    const bhavaSummary = `${h}वें भाव में ${SIGN_NAMES_HI[houseSign]} राशि है; स्थित ग्रह: ${occNamesHi}; दृष्टि: ${aspNamesHi}${savBindu !== null ? `; SAV बिंदु: ${savBindu}` : ''}।`;
    const bhaveshSummary = `भावेश ${bhavesh.hi} ${bhavesh.house}वें भाव (${SIGN_NAMES_HI[bhavesh.sign]}, ${DIGNITY_HI[bhavesh.dignity] || 'सम'}) में${bhavesh.isRetrograde ? ', वक्री' : ''}${bhavesh.isCombust ? ', अस्त' : ''}${isVargottama ? ', वर्गोत्तम' : ''} स्थित हैं।`;

    const secKarakaSummaryParts = secondaryKarakaCodes.map(c => {
      const sk = norm.planets[c];
      return sk ? `${sk.hi} (${sk.house}वें, ${DIGNITY_HI[sk.dignity] || 'सम'})` : null;
    }).filter(Boolean);
    const karakaSummary = primaryKaraka
      ? `मुख्य कारक ${primaryKaraka.hi} ${primaryKaraka.house}वें भाव (${SIGN_NAMES_HI[primaryKaraka.sign]}, ${DIGNITY_HI[primaryKaraka.dignity] || 'सम'}) में हैं${secKarakaSummaryParts.length ? `; सह-कारक: ${secKarakaSummaryParts.join(', ')}` : ''}${hasKBN ? ' — कारको भाव नाशाय प्रभाव।' : '।'}`
      : 'कारक ग्रह विवरण उपलब्ध नहीं।';

    const bhaveshInHouseRuleHi = (hRule.bhaveshInHouses && hRule.bhaveshInHouses[String(bhavesh.house)])
      || `${h}वें भाव के स्वामी ${bhavesh.house}वें भाव में स्थित होकर इस भाव के फल देते हैं।`;

    const modernSpeakingPoints = (hRule.speakingPoints && Array.isArray(hRule.speakingPoints[gradeBand]))
      ? hRule.speakingPoints[gradeBand].slice()
      : [];

    let timingTriggerHi = hRule.timingTriggerHi || '';
    if (doubleTransit) {
      timingTriggerHi = `वर्तमान में गुरु-शनि का दोहरा गोचर (Double Transit) इस भाव को सक्रिय कर रहा है। ${timingTriggerHi}`;
    } else if (md && isConnectedToHouse(md)) {
      timingTriggerHi = `वर्तमान ${PLANET_INFO[md].hi} महादशा इस भाव को सक्रिय कर रही है। ${timingTriggerHi}`;
    }

    // Transparent sub-scores (DEF-14)
    const natalRaw = p1Earned + p2Earned + p3Earned + p4Earned + p5Earned + p6Earned; // max 91
    const natalPromiseScore = clamp(Math.round((natalRaw / 91) * 100), 0, 100);
    const dashaActivationScore = clamp(Math.round((p7Dasha / 5) * 100), 0, 100);
    const gocharTriggerScore = clamp(Math.round((p7Gochar / 4) * 100), 0, 100);

    return {
      houseNum: h,
      houseNameHi: hRule.nameHi,
      houseNameEn: hRule.nameEn,
      score: totalScore,
      gradeHi: verdict.labelHi,
      gradeBand,
      pillars,
      bhavaSummary,
      bhaveshSummary,
      karakaSummary,
      modernSpeakingPoints,
      timingTriggerHi,
      bhaveshInHouseRuleHi,
      kartariHi,
      savBindu,
      d9NoteHi,
      // Additional structured diagnostics for UI & backward compatibility
      verdict: {
        tierId: verdict.tierId,
        labelHi: verdict.labelHi,
        labelEn: verdict.labelEn,
        badgeColorHex: verdict.badgeColorHex,
        remedyTrigger: Boolean(verdict.remedyTrigger)
      },
      subScores: {
        natalPromiseScore,
        dashaActivationScore,
        gocharTriggerScore,
        compositeSiddhiScore: totalScore
      },
      flags: {
        hasNeechabhanga: bhaveshNB.count > 0,
        hasKarakoBhavaNashaya: hasKBN,
        kbnExceptionApplied,
        hasVargottamaBhavesh: isVargottama,
        kartariType,
        doubleTransit
      },
      bhaveshCode,
      bhaveshNameHi: bhavesh.hi,
      bhaveshHouse: bhavesh.house,
      primaryKarakaCode,
      secondaryKarakaCodes
    };
  }

  // ---------------------------------------------------------------------------
  // 7. All-12-Houses Batch Evaluator: evaluateAll12Houses(chart, opts) (DEF-01 & DEF-15)
  // ---------------------------------------------------------------------------
  function evaluateAll12Houses(chart, opts) {
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push(evaluateHouseBhavaSiddhi(chart, h, opts));
    }

    const sorted = houses.slice().sort((a, b) => b.score - a.score || a.houseNum - b.houseNum);
    const strongestHouses = sorted.slice(0, 3).map(x => ({
      houseNum: x.houseNum,
      houseNameHi: x.houseNameHi,
      score: x.score,
      gradeHi: x.gradeHi
    }));
    const weakestHouses = sorted.slice(-3).reverse().map(x => ({
      houseNum: x.houseNum,
      houseNameHi: x.houseNameHi,
      score: x.score,
      gradeHi: x.gradeHi
    }));

    const avgScore = Math.round(houses.reduce((acc, x) => acc + x.score, 0) / 12);
    const topStr = strongestHouses.map(x => `${x.houseNum}वाँ (${x.score})`).join(', ');
    const lowStr = weakestHouses.map(x => `${x.houseNum}वाँ (${x.score})`).join(', ');
    const overallSummaryHi = `कुंडली का औसत भाव सिद्धि स्कोर ${avgScore}/100 है। सबसे सबल भाव: ${topStr}। विशेष ध्यान व उपाय योग्य भाव: ${lowStr}।`;

    return {
      houses,
      strongestHouses,
      weakestHouses,
      averageScore: avgScore,
      overallSummaryHi
    };
  }

  // ---------------------------------------------------------------------------
  // 8. Simple Search Engine: searchHouseByQuestion(query) (Fixes DEF-13)
  // ---------------------------------------------------------------------------
  function normalizeQueryText(raw) {
    if (!raw) return '';
    let s = String(raw).normalize('NFC').toLowerCase();
    // Normalize Devanagari nukta variants
    s = s.replace(/ज़/g, 'ज').replace(/फ़/g, 'फ').replace(/क़/g, 'क')
      .replace(/ख़/g, 'ख').replace(/ग़/g, 'ग').replace(/ड़/g, 'ड').replace(/ढ़/g, 'ढ');
    // Strip punctuation (preserve Devanagari \u0900-\u097F, ASCII alnum, spaces)
    s = s.replace(/[^\u0900-\u097Fa-z0-9\s]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function isAsciiWord(str) {
    return /^[a-z0-9\s]+$/.test(str);
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function levenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    if (Math.abs(m - n) > 2) return 99;
    const dp = new Array(n + 1);
    for (let j = 0; j <= n; j++) dp[j] = j;
    for (let i = 1; i <= m; i++) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= n; j++) {
        const temp = dp[j];
        dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
        prev = temp;
      }
    }
    return dp[n];
  }

  
  const DEFAULT_BROWSER_KEYWORD_GROUPS = [
    { primaryHouse: 1, secondaryHouses: [6], labelHi: 'लग्न / व्यक्तित्व एवं स्वास्थ्य (भाव 1)', terms: ['लग्न','व्यक्तित्व','स्वास्थ्य','शरीर','चेहरा','आत्मविश्वास','health','personality','lagna','self','swasthya'] },
    { primaryHouse: 2, secondaryHouses: [11], labelHi: 'धन, परिवार एवं वाणी (भाव 2)', terms: ['धन','पैसा','बचत','परिवार','कुटुंब','वाणी','बैंक','बैलेंस','wealth','money','family','savings','paisa','dhan'] },
    { primaryHouse: 3, secondaryHouses: [10], labelHi: 'पराक्रम, भाई-बहन एवं संचार (भाव 3)', terms: ['पराक्रम','साहस','छोटा भाई','भाई','बहन','मीडिया','यूट्यूब','लेखन','यात्रा','media','youtube','sibling','courage','communication'] },
    { primaryHouse: 4, secondaryHouses: [2], labelHi: 'माता, मकान, प्रॉपर्टी एवं वाहन (भाव 4)', terms: ['मकान','घर','प्रॉपर्टी','जमीन','फ्लैट','गाड़ी','कार','बाइक','वाहन','माता','माँ','सुख','property','house','home','car','bike','vehicle','vahan','makan','gadi','mother'] },
    { primaryHouse: 5, secondaryHouses: [9], labelHi: 'संतान, शिक्षा, प्रेम एवं निवेश (भाव 5)', terms: ['संतान','बच्चे','पुत्र','पुत्री','गर्भ','शिक्षा','पढ़ाई','प्रेम','लव','शेयर','बाजार','निवेश','बुद्धि','children','child','baby','education','study','love','stock','share','santan','padhai'] },
    { primaryHouse: 6, secondaryHouses: [10], labelHi: 'रोग, ऋण, शत्रु, नौकरी एवं कोर्ट (भाव 6)', terms: ['रोग','बीमारी','कर्ज','लोन','ऋण','शत्रु','कोर्ट','केस','मुकदमा','प्रतियोगी','परीक्षा','इंटरव्यू','सेवा','disease','loan','debt','court','case','enemy','exam','karz','bimari','rog'] },
    { primaryHouse: 7, secondaryHouses: [2, 11], labelHi: 'विवाह, जीवनसाथी एवं साझेदारी (भाव 7)', terms: ['विवाह','शादी','पत्नी','पति','जीवनसाथी','पार्टनर','पार्टनरशिप','तलाक','लव मैरिज','दांपत्य','व्यापार साझेदारी','marriage','vivah','shadi','shaadi','wife','husband','spouse','partner','divorce','love marriage'] },
    { primaryHouse: 8, secondaryHouses: [12], labelHi: 'आयु, अचानक लाभ, रिसर्च एवं ससुराल (भाव 8)', terms: ['आयु','अचानक','विरासत','ससुराल','रिसर्च','ज्योतिष','तंत्र','गुप्त','इंश्योरेंस','longevity','sudden','inheritance','research','occult','inlaws','sasural','ayu'] },
    { primaryHouse: 9, secondaryHouses: [10], labelHi: 'भाग्य, पिता, धर्म एवं उच्च शिक्षा (भाव 9)', terms: ['भाग्य','किस्मत','पिता','धर्म','गुरु','तीर्थ','उच्च शिक्षा','लंबी यात्रा','luck','fortune','father','dharma','higher education','bhagya','pita'] },
    { primaryHouse: 10, secondaryHouses: [6, 11], labelHi: 'कर्म, करियर, नौकरी एवं व्यापार (भाव 10)', terms: ['नौकरी','करियर','जॉब','सरकारी','प्रमोशन','पद','प्रतिष्ठा','व्यापार','बिजनेस','स्टार्टअप','ऑफिस','कर्म','काम','career','job','govt','government','business','startup','promotion','naukri','vyapar','karm'] },
    { primaryHouse: 11, secondaryHouses: [2], labelHi: 'आय, लाभ, सैलरी एवं इच्छा पूर्ति (भाव 11)', terms: ['आय','लाभ','इनकम','सैलरी','कमाई','मुनाफा','नेटवर्क','दोस्त','बड़े भाई','इच्छा','income','profit','salary','gains','aay','labh','kamai'] },
    { primaryHouse: 12, secondaryHouses: [9], labelHi: 'विदेश, व्यय, अस्पताल एवं मोक्ष (भाव 12)', terms: ['विदेश','वीजा','पीआर','विदेश यात्रा','खर्च','व्यय','अस्पताल','नींद','मोक्ष','आध्यात्म','foreign','abroad','visa','pr','settlement','expense','hospital','sleep','videsh','kharch'] }
  ];
  const DEFAULT_BROWSER_KEYWORD_MAPPINGS = DEFAULT_BROWSER_KEYWORD_GROUPS.flatMap(function (g) {
    return g.terms.map(function (t) {
      return { keyword: t, term: t, query: t, synonyms: [t], primaryHouse: g.primaryHouse, primary_house: g.primaryHouse, secondaryHouses: g.secondaryHouses, secondary_houses: g.secondaryHouses, labelHi: g.labelHi, label_hi: g.labelHi, priority: 10 };
    });
  });

  function searchHouseByQuestion(query) {
    const knowledge = getKnowledge();
    const quickChips = (knowledge.quickTopicChips && knowledge.quickTopicChips.length)
      ? knowledge.quickTopicChips
      : DEFAULT_QUICK_TOPIC_CHIPS;
    const mappings = (Array.isArray(knowledge.keywordMappings) && knowledge.keywordMappings.length) ? knowledge.keywordMappings : DEFAULT_BROWSER_KEYWORD_MAPPINGS;
    const cfg = knowledge.searchConfig || {};
    const stopwords = new Set((cfg.stopwords || []).map(normalizeQueryText));
    const timingTriggers = (cfg.timingTriggers || []).map(normalizeQueryText);

    const normQ = normalizeQueryText(query);
    if (!normQ) {
      return {
        primaryHouse: null,
        secondaryHouse: null,
        secondaryHouses: [],
        matchedKeyword: null,
        labelHi: 'कोई भी विषय या सवाल लिखें (जैसे: शादी, नौकरी, गाड़ी, विदेश)',
        isTimingQuestion: false,
        quickChips
      };
    }

    const isTimingQuestion = timingTriggers.some(t => t && normQ.indexOf(t) !== -1);
    const rawTokens = normQ.split(' ').filter(Boolean);
    const contentTokens = rawTokens.filter(t => !stopwords.has(t));
    const cleanedSentence = contentTokens.join(' ') || normQ;

    let best = null;

    const consider = (mapping, term, tierScore, tierName) => {
      // Longer phrase tie-breaker prevents short substrings from winning over specific phrases
      const effectiveScore = tierScore * 100 + Math.min(term.length, 40);
      if (!best || effectiveScore > best.effectiveScore) {
        best = { mapping, matchedKeyword: term, tierScore, tierName, effectiveScore };
      }
    };

    for (let i = 0; i < mappings.length; i++) {
      const m = mappings[i];
      const primaryTerm = normalizeQueryText(m.keyword);
      const aliasTerms = (m.aliases || []).map(normalizeQueryText).filter(Boolean);
      const allTerms = [{ term: primaryTerm, isPrimary: true }].concat(aliasTerms.map(t => ({ term: t, isPrimary: false })));

      for (let j = 0; j < allTerms.length; j++) {
        const { term, isPrimary } = allTerms[j];
        if (!term) continue;

        // Tier 1 & 2: Exact match against full query or cleaned sentence
        if (normQ === term || cleanedSentence === term) {
          consider(m, term, isPrimary ? 100 : 95, isPrimary ? 'exact_keyword' : 'exact_alias');
          continue;
        }

        // Tier 3: Prefix match (only when query >= 2 chars)
        if (cleanedSentence.length >= 2 && term.indexOf(cleanedSentence) === 0) {
          consider(m, term, 85, 'prefix_match');
          continue;
        }

        // Tier 4: Word-boundary / token match inside sentence (FIXES DEF-13: 'healthcare' != 'car', 'person' != 'son')
        if (isAsciiWord(term)) {
          const rx = new RegExp('\\b' + escapeRegex(term) + '\\b');
          if (rx.test(cleanedSentence) || rx.test(normQ)) {
            consider(m, term, 82, 'word_boundary_match');
            continue;
          }
        } else {
          // Devanagari exact token match or multi-word phrase match
          if (contentTokens.indexOf(term) !== -1 || rawTokens.indexOf(term) !== -1) {
            consider(m, term, 84, 'token_match');
            continue;
          }
          if (term.indexOf(' ') !== -1 && (cleanedSentence.indexOf(term) !== -1 || normQ.indexOf(term) !== -1)) {
            consider(m, term, 82, 'phrase_match');
            continue;
          }
        }

        // Tier 5: Safe Devanagari substring match (only for non-ASCII terms >= 3 chars)
        if (!isAsciiWord(term) && term.length >= 3 && cleanedSentence.indexOf(term) !== -1) {
          consider(m, term, 70, 'substring_match');
          continue;
        }

        // Tier 6: Fuzzy Levenshtein <= 2 on individual content tokens (length >= 4)
        for (let k = 0; k < contentTokens.length; k++) {
          const tok = contentTokens[k];
          if (tok.length >= 4 && term.length >= 4) {
            const dist = levenshtein(tok, term);
            if (dist <= (tok.length >= 6 ? 2 : 1)) {
              consider(m, term, 60 - dist * 5, 'fuzzy_match');
            }
          }
        }
      }
    }

    // Fallback: check house-level searchKeywords if no keyword_mapping matched
    if (!best && knowledge.houses) {
      for (let h = 1; h <= 12; h++) {
        const ho = knowledge.houses[String(h)];
        const kws = (ho && ho.searchKeywords) || [];
        for (let i = 0; i < kws.length; i++) {
          const term = normalizeQueryText(kws[i]);
          if (!term) continue;
          if (isAsciiWord(term)) {
            const rx = new RegExp('\\b' + escapeRegex(term) + '\\b');
            if (rx.test(cleanedSentence)) {
              consider({ primaryHouse: h, secondaryHouse: null, secondaryHouses: [], labelHi: ho.nameHi }, term, 75, 'house_keyword_fallback');
            }
          } else if (cleanedSentence.indexOf(term) !== -1) {
            consider({ primaryHouse: h, secondaryHouse: null, secondaryHouses: [], labelHi: ho.nameHi }, term, 75, 'house_keyword_fallback');
          }
        }
      }
    }

    if (!best) {
      return {
        primaryHouse: null,
        secondaryHouse: null,
        secondaryHouses: [],
        matchedKeyword: null,
        labelHi: 'सीधा शब्द नहीं मिला — नीचे से मुख्य विषय या भाव चुनें',
        isTimingQuestion,
        quickChips
      };
    }

    const m = best.mapping;
    return {
      primaryHouse: m.primaryHouse,
      secondaryHouse: m.secondaryHouse || (Array.isArray(m.secondaryHouses) && m.secondaryHouses.length ? m.secondaryHouses[0] : null),
      secondaryHouses: Array.isArray(m.secondaryHouses) ? m.secondaryHouses : [],
      matchedKeyword: best.matchedKeyword,
      labelHi: m.labelHi || m.keyword,
      labelEn: m.labelEn || m.keyword,
      matchTier: best.tierName,
      isTimingQuestion,
      quickChips
    };
  }

  const QUICK_TOPIC_CHIPS = getKnowledge().quickTopicChips || DEFAULT_QUICK_TOPIC_CHIPS;

  return {
    ENGINE_NAME,
    ENGINE_VERSION,
    QUICK_TOPIC_CHIPS,
    evaluateHouseBhavaSiddhi,
    evaluateAll12Houses,
    evaluateAll12Bhavas: evaluateAll12Houses, // alias from audit blueprint
    searchHouseByQuestion,
    resolveBhavaFromTopicOrQuestion: searchHouseByQuestion, // backward-compatible alias
    setKnowledgeData,
    getKnowledge,
    normalizeChartInput
  };
}));
