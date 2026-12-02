'use strict';
/**
 * Shreeji Jyotish Kendra — Ultimate Release (Subagent 4)
 * Divisional Charts (16-Varga Shodashvarga), Planetary Avasthas, Shadbala, Bhava Bala,
 * Ishta/Kashta Phala & Ashtakavarga Normalization Module.
 *
 * Pure, zero-dependency browser + Node UMD module exposing `window.SjkVargaStrength`
 * and `module.exports` (CommonJS).
 *
 * Strict integrity rules:
 *  - Never mutates input `chart`.
 *  - Never substitutes D1 for missing Vargas.
 *  - Computes Ishta/Kashta Phala ONLY when raw Uchcha Bala & Cheshta Bala sub-components exist;
 *    otherwise explicitly marks `unavailable / approximate — raw sub-balas missing`.
 */
(function attachSjkVargaStrength(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkVargaStrength = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createSjkVargaStrength() {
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
  const PLANET_META = {
    Asc: { code: 'Asc', nameEn: 'Ascendant', nameHi: 'लग्न', shortHi: 'ल' },
    Su:  { code: 'Su',  nameEn: 'Sun',       nameHi: 'सूर्य', shortHi: 'सू' },
    Mo:  { code: 'Mo',  nameEn: 'Moon',      nameHi: 'चन्द्र', shortHi: 'चं' },
    Ma:  { code: 'Ma',  nameEn: 'Mars',      nameHi: 'मंगल', shortHi: 'मं' },
    Me:  { code: 'Me',  nameEn: 'Mercury',   nameHi: 'बुध',  shortHi: 'बु' },
    Ju:  { code: 'Ju',  nameEn: 'Jupiter',   nameHi: 'गुरु', shortHi: 'गु' },
    Ve:  { code: 'Ve',  nameEn: 'Venus',     nameHi: 'शुक्र', shortHi: 'शु' },
    Sa:  { code: 'Sa',  nameEn: 'Saturn',    nameHi: 'शनि',  shortHi: 'श' },
    Ra:  { code: 'Ra',  nameEn: 'Rahu',      nameHi: 'राहु', shortHi: 'रा' },
    Ke:  { code: 'Ke',  nameEn: 'Ketu',      nameHi: 'केतु', shortHi: 'के' }
  };
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const SHODASHVARGA_ORDER = [
    'D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12',
    'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'
  ];

  // Classical BPHS Shodashvarga metadata (16 Parashari Vargas)
  const SHODASHVARGA_DEFS = {
    D1: {
      code: 'D1', divisor: 1, nameEn: 'Rashi', nameHi: 'राशि (लग्न)',
      domain: 'शारीरिक संरचना, सामान्य जीवन व संपूर्ण भाग्य',
      domainEn: 'Physical body, general life & overall destiny',
      parashariRule: '1 part of 30°; planet occupies its natal sidereal sign (1..12).',
      vimshopakWeight: 3.5
    },
    D2: {
      code: 'D2', divisor: 2, nameEn: 'Hora', nameHi: 'होरा',
      domain: 'धन, संचित संपत्ति व आर्थिक समृद्धि',
      domainEn: 'Wealth, family resources & financial prosperity',
      parashariRule: '2 parts of 15°; Odd signs: 0–15° Leo (5), 15–30° Cancer (4); Even signs: 0–15° Cancer (4), 15–30° Leo (5).',
      vimshopakWeight: 1.0
    },
    D3: {
      code: 'D3', divisor: 3, nameEn: 'Drekkana', nameHi: 'द्रेष्काण',
      domain: 'सहोदर (भाई-बहन), पराक्रम, साहस व उद्यम',
      domainEn: 'Siblings, courage, initiative & vitality',
      parashariRule: '3 parts of 10°; 1st part same sign, 2nd part 5th from sign, 3rd part 9th from sign.',
      vimshopakWeight: 1.0
    },
    D4: {
      code: 'D4', divisor: 4, nameEn: 'Chaturthamsha', nameHi: 'चतुर्थांश',
      domain: 'भाग्य, अचल संपत्ति, भूमि-भवन व गृह-सुख',
      domainEn: 'Fortune, fixed assets, property & domestic happiness',
      parashariRule: '4 parts of 7.5°; 1st same sign, 2nd 4th, 3rd 7th, 4th 10th from sign.',
      vimshopakWeight: 0.5
    },
    D7: {
      code: 'D7', divisor: 7, nameEn: 'Saptamsha', nameHi: 'सप्तांश',
      domain: 'संतान, वंश-वृद्धि व रचनात्मक क्षमता',
      domainEn: 'Progeny (children), grandchildren & creative lineage',
      parashariRule: '7 parts of 4°17′8.57″ (30°/7); Odd signs count from same sign, Even signs count from 7th sign.',
      vimshopakWeight: 0.5
    },
    D9: {
      code: 'D9', divisor: 9, nameEn: 'Navamsha', nameHi: 'नवमांश',
      domain: 'विवाह, जीवनसाथी, धर्म, भाग्य व ग्रहों का सूक्ष्म बल',
      domainEn: 'Marriage, spouse, dharma, fortune & inner planetary strength',
      parashariRule: '9 parts of 3°20′ (30°/9); Fire (1,5,9) start Aries, Earth (2,6,10) start Capricorn, Air (3,7,11) start Libra, Water (4,8,12) start Cancer.',
      vimshopakWeight: 3.0
    },
    D10: {
      code: 'D10', divisor: 10, nameEn: 'Dashamsha', nameHi: 'दशमांश',
      domain: 'कर्म, व्यवसाय, पद-प्रतिष्ठा व सामाजिक यश',
      domainEn: 'Career, profession, authority & worldly achievements',
      parashariRule: '10 parts of 3°; Odd signs count from same sign, Even signs count from 9th sign.',
      vimshopakWeight: 0.5
    },
    D12: {
      code: 'D12', divisor: 12, nameEn: 'Dwadashamsha', nameHi: 'द्वादशांश',
      domain: 'माता-पिता, पूर्वज व वंश परंपरा',
      domainEn: 'Parents, ancestry & hereditary karmas',
      parashariRule: '12 parts of 2.5°; all signs count sequentially from the same sign.',
      vimshopakWeight: 0.5
    },
    D16: {
      code: 'D16', divisor: 16, nameEn: 'Shodashamsha', nameHi: 'षोडशांश',
      domain: 'वाहन, सुख-सुविधाएं व भौतिक ऐश्वर्य',
      domainEn: 'Vehicles, luxuries, comforts & material pleasures',
      parashariRule: '16 parts of 1°52′30″ (30°/16); Movable (1,4,7,10) start Aries, Fixed (2,5,8,11) start Leo, Dual (3,6,9,12) start Sagittarius.',
      vimshopakWeight: 2.0
    },
    D20: {
      code: 'D20', divisor: 20, nameEn: 'Vimshamsha', nameHi: 'विंशांश',
      domain: 'आध्यात्मिक उन्नति, उपासना व भक्ति',
      domainEn: 'Spiritual progress, devotion & upasana',
      parashariRule: '20 parts of 1.5°; Movable start Aries, Fixed start Sagittarius, Dual start Leo.',
      vimshopakWeight: 0.5
    },
    D24: {
      code: 'D24', divisor: 24, nameEn: 'Chaturvimshamsha', nameHi: 'चतुर्विंशांश (सिद्धांश)',
      domain: 'शिक्षा, उच्च विद्या, विद्वत्ता व ज्ञानार्जन',
      domainEn: 'Education, higher learning & academic attainments',
      parashariRule: '24 parts of 1.25°; Odd signs count from Leo (5), Even signs count from Cancer (4).',
      vimshopakWeight: 0.5
    },
    D27: {
      code: 'D27', divisor: 27, nameEn: 'Saptavimshamsha', nameHi: 'सप्तविंशांश (भांश)',
      domain: 'शारीरिक-मानसिक बल, सहनशक्ति व जीवन-शक्ति',
      domainEn: 'Physical & mental strength, stamina & vitality',
      parashariRule: '27 parts of 1°06′40″ (30°/27); Fire start Aries, Earth start Cancer, Air start Libra, Water start Capricorn.',
      vimshopakWeight: 0.5
    },
    D30: {
      code: 'D30', divisor: 30, nameEn: 'Trimshamsha', nameHi: 'त्रिंशांश',
      domain: 'अरिष्ट, रोग, कष्ट व गुप्त बाधाएं',
      domainEn: 'Misfortunes, ailments, hidden flaws & karmic challenges',
      parashariRule: 'Parashari unequal slabs — Odd: 0–5° Aries, 5–10° Aquarius, 10–18° Sagittarius, 18–25° Gemini, 25–30° Libra; Even: 0–5° Taurus, 5–12° Virgo, 12–20° Pisces, 20–25° Capricorn, 25–30° Scorpio.',
      vimshopakWeight: 1.0
    },
    D40: {
      code: 'D40', divisor: 40, nameEn: 'Khavedamsha', nameHi: 'खवेदांश',
      domain: 'शुभाशुभ फल व मातृपक्ष के संस्कार',
      domainEn: 'Auspicious/inauspicious results & maternal lineage karmas',
      parashariRule: '40 parts of 0.75° (45′); Odd signs count from Aries (1), Even signs count from Libra (7).',
      vimshopakWeight: 0.5
    },
    D45: {
      code: 'D45', divisor: 45, nameEn: 'Akshavedamsha', nameHi: 'अक्षवेदांश',
      domain: 'चरित्र, नैतिक आचरण व पितृपक्ष के संस्कार',
      domainEn: 'Character, moral conduct & paternal lineage karmas',
      parashariRule: '45 parts of 40′ (30°/45); Movable start Aries, Fixed start Leo, Dual start Sagittarius.',
      vimshopakWeight: 0.5
    },
    D60: {
      code: 'D60', divisor: 60, nameEn: 'Shashtiamsha', nameHi: 'षष्ट्यांश',
      domain: 'पूर्वजन्म कर्म, सूक्ष्मतम भाग्य व परम बल',
      domainEn: 'Past-life karmas, deepest destiny & supreme fine-grained strength',
      parashariRule: '60 parts of 0.5° (30′); all signs count sequentially from the same sign.',
      vimshopakWeight: 4.0
    }
  };

  // Classical BPHS dignity rules (matches src/engine/shastra-calc.js)
  const DIGNITY_RULES = {
    Su: { ex: 1, exDeg: 10, deb: 7, debDeg: 10, mt: [5, 0, 20], own: [5] },
    Mo: { ex: 2, exDeg: 3,  deb: 8, debDeg: 3,  mt: [2, 3, 30], own: [4] },
    Ma: { ex: 10, exDeg: 28, deb: 4, debDeg: 28, mt: [1, 0, 12], own: [1, 8] },
    Me: { ex: 6, exDeg: 15, deb: 12, debDeg: 15, mt: [6, 15, 20], own: [3, 6] },
    Ju: { ex: 4, exDeg: 5,  deb: 10, debDeg: 5, mt: [9, 0, 10], own: [9, 12] },
    Ve: { ex: 12, exDeg: 27, deb: 6, debDeg: 27, mt: [7, 0, 15], own: [2, 7] },
    Sa: { ex: 7, exDeg: 20, deb: 1, debDeg: 20, mt: [11, 0, 20], own: [10, 11] },
    Ra: { ex: 2, exDeg: 20, deb: 8, debDeg: 20, mt: [6, 0, 30], own: [11] },
    Ke: { ex: 8, exDeg: 20, deb: 2, debDeg: 20, mt: [12, 0, 30], own: [8] }
  };

  const NAT_FRIENDS = {
    Su: { F: ['Mo', 'Ma', 'Ju'], E: ['Ve', 'Sa'], N: ['Me'] },
    Mo: { F: ['Su', 'Me'], E: [], N: ['Ma', 'Ju', 'Ve', 'Sa'] },
    Ma: { F: ['Su', 'Mo', 'Ju'], E: ['Me'], N: ['Ve', 'Sa'] },
    Me: { F: ['Su', 'Ve'], E: ['Mo'], N: ['Ma', 'Ju', 'Sa'] },
    Ju: { F: ['Su', 'Mo', 'Ma'], E: ['Me', 'Ve'], N: ['Sa'] },
    Ve: { F: ['Me', 'Sa'], E: ['Su', 'Mo'], N: ['Ma', 'Ju'] },
    Sa: { F: ['Me', 'Ve'], E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
    Ra: { F: ['Ve', 'Sa', 'Me'], E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
    Ke: { F: ['Ma', 'Ve', 'Sa'], E: ['Su', 'Mo'], N: ['Me', 'Ju'] }
  };

  const SHADBALA_REQUIRED_RUPAS = { Su: 6.5, Mo: 6.0, Ma: 5.0, Me: 7.0, Ju: 6.5, Ve: 5.5, Sa: 5.0 };

  const VAISHESHIKAMSA_TITLES = [
    { min: 16, nameEn: 'Shridhamamsha (16/16)', nameHi: 'श्रीधामांश (16/16)' },
    { min: 13, nameEn: 'Vaisheshikamsa', nameHi: 'वैशेषिकांश' },
    { min: 10, nameEn: 'Shridhamamsha', nameHi: 'श्रीधामांश' },
    { min: 9,  nameEn: 'Airavatamsha', nameHi: 'ऐरावतांश' },
    { min: 8,  nameEn: 'Brahmalokamsha', nameHi: 'ब्रह्मलोकांश' },
    { min: 7,  nameEn: 'Devalokamsha', nameHi: 'देवलोकांश' },
    { min: 6,  nameEn: 'Paravatamsha', nameHi: 'पारावतांश' },
    { min: 5,  nameEn: 'Simhasanamsha', nameHi: 'सिंहासनांश' },
    { min: 4,  nameEn: 'Gopuramsha', nameHi: 'गोपुरांश' },
    { min: 3,  nameEn: 'Uttamamsha', nameHi: 'उत्तमांश' },
    { min: 2,  nameEn: 'Parijatamsha', nameHi: 'पारिजातांश' },
    { min: 1,  nameEn: 'Single Strong Varga', nameHi: 'एकल बली वर्ग' },
    { min: 0,  nameEn: 'None', nameHi: 'शून्य' }
  ];

  function norm360(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function isValidSign(n) {
    const v = Number(n);
    return Number.isInteger(v) && v >= 1 && v <= 12;
  }

  function houseFrom(baseSign, targetSign) {
    return ((Number(targetSign) - Number(baseSign) + 12) % 12) + 1;
  }

  function extractSignAndDegree(body) {
    if (!body || typeof body !== 'object') return { signNum: null, degreeInSign: null };
    let signNum = isValidSign(body.signNum) ? Number(body.signNum) : null;
    let degreeInSign = null;

    const rawDeg = body.signDegree ?? body.degreeInSign ?? body.degInSign;
    if (rawDeg !== undefined && rawDeg !== null && Number.isFinite(Number(rawDeg))) {
      const d = Number(rawDeg);
      if (d >= 0 && d <= 30) degreeInSign = d;
    }

    if (Number.isFinite(Number(body.longitudeDeg))) {
      const lon = norm360(Number(body.longitudeDeg));
      if (signNum === null) signNum = Math.floor(lon / 30) + 1;
      if (degreeInSign === null) degreeInSign = lon - Math.floor(lon / 30) * 30;
    }

    return { signNum, degreeInSign };
  }

  /**
   * Mathematically exact Parashari divisional sign calculation for all 16 vargas (D1..D60).
   * @param {number} signNum - Sidereal sign number 1..12 (Aries=1 .. Pisces=12)
   * @param {number} degreeInSign - Degree within sign 0..30
   * @param {string} vargaCode - 'D1' | 'D2' | ... | 'D60'
   * @returns {number|null} Resulting sign number 1..12, or null if inputs/vargaCode invalid
   */
  function computeParashariVargaSign(signNum, degreeInSign, vargaCode) {
    const code = String(vargaCode || '').toUpperCase();
    if (!SHODASHVARGA_DEFS[code]) return null;
    if (!isValidSign(signNum)) return null;
    const s = Number(signNum);
    if (code === 'D1') return s;

    if (degreeInSign === undefined || degreeInSign === null || !Number.isFinite(Number(degreeInSign))) {
      return null;
    }
    const rawD = Number(degreeInSign);
    if (rawD < 0 || rawD > 30) return null;

    const s0 = s - 1; // 0..11
    const isOdd = (s % 2 === 1);
    const d = Math.max(0, Math.min(29.999999999, rawD));

    switch (code) {
      case 'D2': {
        const firstHalf = d < 15;
        return isOdd ? (firstHalf ? 5 : 4) : (firstHalf ? 4 : 5);
      }
      case 'D3': {
        const part = Math.floor(d / 10);
        return ((s0 + part * 4) % 12) + 1;
      }
      case 'D4': {
        const part = Math.floor(d / 7.5);
        return ((s0 + part * 3) % 12) + 1;
      }
      case 'D7': {
        const part = Math.floor(d / (30 / 7));
        const start = isOdd ? s0 : (s0 + 6) % 12;
        return ((start + part) % 12) + 1;
      }
      case 'D9': {
        const part = Math.floor(d / (30 / 9));
        const start = [0, 9, 6, 3][s0 % 4];
        return ((start + part) % 12) + 1;
      }
      case 'D10': {
        const part = Math.floor(d / 3);
        const start = isOdd ? s0 : (s0 + 8) % 12;
        return ((start + part) % 12) + 1;
      }
      case 'D12': {
        const part = Math.floor(d / 2.5);
        return ((s0 + part) % 12) + 1;
      }
      case 'D16': {
        const part = Math.floor(d / (30 / 16));
        const start = [0, 4, 8][s0 % 3];
        return ((start + part) % 12) + 1;
      }
      case 'D20': {
        const part = Math.floor(d / 1.5);
        const start = [0, 8, 4][s0 % 3];
        return ((start + part) % 12) + 1;
      }
      case 'D24': {
        const part = Math.floor(d / 1.25);
        const start = isOdd ? 4 : 3;
        return ((start + part) % 12) + 1;
      }
      case 'D27': {
        const part = Math.floor(d / (30 / 27));
        const start = [0, 3, 6, 9][s0 % 4];
        return ((start + part) % 12) + 1;
      }
      case 'D30': {
        if (isOdd) {
          if (d < 5) return 1;
          if (d < 10) return 11;
          if (d < 18) return 9;
          if (d < 25) return 3;
          return 7;
        }
        if (d < 5) return 2;
        if (d < 12) return 6;
        if (d < 20) return 12;
        if (d < 25) return 10;
        return 8;
      }
      case 'D40': {
        const part = Math.floor(d / 0.75);
        const start = isOdd ? 0 : 6;
        return ((start + part) % 12) + 1;
      }
      case 'D45': {
        const part = Math.floor(d / (30 / 45));
        const start = [0, 4, 8][s0 % 3];
        return ((start + part) % 12) + 1;
      }
      case 'D60': {
        const part = Math.floor(d / 0.5);
        return ((s0 + part) % 12) + 1;
      }
      default:
        return null;
    }
  }

  function getNatRelation(pCode, otherCode) {
    if (pCode === otherCode) return 1;
    const cfg = NAT_FRIENDS[pCode];
    if (!cfg) return 0;
    if (cfg.F.includes(otherCode)) return 1;
    if (cfg.E.includes(otherCode)) return -1;
    return 0;
  }

  function getTempRelation(p1Sign, p2Sign) {
    const diff = houseFrom(p1Sign, p2Sign);
    return [2, 3, 4, 10, 11, 12].includes(diff) ? 1 : -1;
  }

  function evaluatePlanetDignity(planetCode, signNum, degreeInSign, d1Signs) {
    const rule = DIGNITY_RULES[planetCode];
    if (!rule || !isValidSign(signNum)) {
      return { code: 'neutral', labelEn: 'Neutral', labelHi: 'सम', vScore: 10, isStrong: false };
    }
    if (signNum === rule.ex) {
      if (planetCode === 'Mo' && degreeInSign !== null && degreeInSign >= 3) {
        return { code: 'mooltrikona', labelEn: 'Moolatrikona', labelHi: 'मूलत्रिकोण', vScore: 18, isStrong: true };
      }
      if (planetCode === 'Me' && degreeInSign !== null) {
        if (degreeInSign >= 15 && degreeInSign < 20) {
          return { code: 'mooltrikona', labelEn: 'Moolatrikona', labelHi: 'मूलत्रिकोण', vScore: 18, isStrong: true };
        }
        if (degreeInSign >= 20) {
          return { code: 'own', labelEn: 'Own Sign', labelHi: 'स्वराशि', vScore: 20, isStrong: true };
        }
      }
      return { code: 'exalted', labelEn: 'Exalted', labelHi: 'उच्च', vScore: 20, isStrong: true };
    }
    if (signNum === rule.deb) {
      return { code: 'debilitated', labelEn: 'Debilitated', labelHi: 'नीच', vScore: 5, isStrong: false };
    }
    if (degreeInSign !== null && rule.mt && signNum === rule.mt[0] && degreeInSign >= rule.mt[1] && degreeInSign < rule.mt[2]) {
      return { code: 'mooltrikona', labelEn: 'Moolatrikona', labelHi: 'मूलत्रिकोण', vScore: 18, isStrong: true };
    }
    if (rule.own.includes(signNum)) {
      return { code: 'own', labelEn: 'Own Sign', labelHi: 'स्वराशि', vScore: 20, isStrong: true };
    }

    const dispositor = SIGN_LORDS[signNum];
    const nat = getNatRelation(planetCode, dispositor);
    const temp = (d1Signs && isValidSign(d1Signs[planetCode]) && isValidSign(d1Signs[dispositor]))
      ? getTempRelation(d1Signs[planetCode], d1Signs[dispositor])
      : 0;
    const total = nat + temp;

    if (total >= 2)  return { code: 'great_friend', labelEn: 'Great Friend', labelHi: 'अधिमित्र', vScore: 18, isStrong: false };
    if (total === 1) return { code: 'friend', labelEn: 'Friend', labelHi: 'मित्र', vScore: 15, isStrong: false };
    if (total === 0) return { code: 'neutral', labelEn: 'Neutral', labelHi: 'सम', vScore: 10, isStrong: false };
    if (total === -1) return { code: 'enemy', labelEn: 'Enemy', labelHi: 'शत्रु', vScore: 7, isStrong: false };
    return { code: 'great_enemy', labelEn: 'Great Enemy', labelHi: 'अधिशत्रु', vScore: 5, isStrong: false };
  }

  function resolveVaisheshikamsaTitle(strongCount) {
    for (const item of VAISHESHIKAMSA_TITLES) {
      if (strongCount >= item.min) return { nameEn: item.nameEn, nameHi: item.nameHi };
    }
    return { nameEn: 'None', nameHi: 'शून्य' };
  }

  /**
   * Build all 16 Parashari Shodashvarga charts with Vargottama, Vargesh, and Shodashvarga dignity score.
   * Prefers engine-provided chart.vargas[code] (`source: 'engine'`), otherwise computes mathematically
   * (`source: 'parashari_computed'`), or strictly marks `unavailable` if longitude/degree is missing.
   */
  function buildCompleteShodashvarga(chart) {
    const emptyResult = {
      order: SHODASHVARGA_ORDER.slice(),
      vargas: {},
      availableCount: 0,
      unavailableVargas: SHODASHVARGA_ORDER.slice(),
      sourcesSummary: { engine: [], parashari_computed: [], unavailable: SHODASHVARGA_ORDER.slice() },
      vargeshByVarga: {},
      vargottama: { Asc: null, planets: {}, list: [] },
      dignityScores: {},
      matrix: []
    };
    if (!chart || typeof chart !== 'object') return emptyResult;

    const lagnaPos = extractSignAndDegree(chart.lagna);
    const planetPos = {};
    const d1Signs = {};
    for (const pCode of PLANET_CODES_9) {
      planetPos[pCode] = extractSignAndDegree(chart.planets?.[pCode]);
      if (planetPos[pCode].signNum !== null) d1Signs[pCode] = planetPos[pCode].signNum;
    }

    const vargas = {};
    const sourcesSummary = { engine: [], parashari_computed: [], unavailable: [] };
    const vargeshByVarga = {};

    for (const vCode of SHODASHVARGA_ORDER) {
      const def = SHODASHVARGA_DEFS[vCode];
      const engVarga = chart.vargas?.[vCode];
      const hasEngineLagna = Boolean(engVarga && isValidSign(engVarga.lagnaSignNum));

      let lagnaSignNum = null;
      let vargaSource = 'unavailable';

      if (vCode === 'D1') {
        if (hasEngineLagna) {
          lagnaSignNum = Number(engVarga.lagnaSignNum);
          vargaSource = 'engine';
        } else if (lagnaPos.signNum !== null) {
          lagnaSignNum = lagnaPos.signNum;
          vargaSource = 'engine';
        }
      } else if (hasEngineLagna) {
        lagnaSignNum = Number(engVarga.lagnaSignNum);
        vargaSource = 'engine';
      } else if (lagnaPos.signNum !== null && lagnaPos.degreeInSign !== null) {
        lagnaSignNum = computeParashariVargaSign(lagnaPos.signNum, lagnaPos.degreeInSign, vCode);
        vargaSource = lagnaSignNum !== null ? 'parashari_computed' : 'unavailable';
      }

      const planetsOut = {};
      let anyPlanetAvailable = false;

      for (const pCode of PLANET_CODES_9) {
        const engPSign = engVarga?.planets?.[pCode]?.signNum;
        let pSignNum = null;
        let pSource = 'unavailable';

        if (vCode === 'D1') {
          if (isValidSign(engPSign)) {
            pSignNum = Number(engPSign);
            pSource = 'engine';
          } else if (planetPos[pCode].signNum !== null) {
            pSignNum = planetPos[pCode].signNum;
            pSource = 'engine';
          }
        } else if (isValidSign(engPSign)) {
          pSignNum = Number(engPSign);
          pSource = 'engine';
        } else if (planetPos[pCode].signNum !== null && planetPos[pCode].degreeInSign !== null) {
          pSignNum = computeParashariVargaSign(planetPos[pCode].signNum, planetPos[pCode].degreeInSign, vCode);
          pSource = pSignNum !== null ? 'parashari_computed' : 'unavailable';
        }

        if (pSignNum !== null) {
          anyPlanetAvailable = true;
          const vargeshCode = SIGN_LORDS[pSignNum];
          const degForMt = vCode === 'D1' ? planetPos[pCode].degreeInSign : null;
          const dignity = evaluatePlanetDignity(pCode, pSignNum, degForMt, d1Signs);
          planetsOut[pCode] = {
            code: pCode,
            nameHi: PLANET_META[pCode].nameHi,
            signNum: pSignNum,
            signEn: SIGN_NAMES_EN[pSignNum],
            signHi: SIGN_NAMES_HI[pSignNum],
            houseNumber: lagnaSignNum !== null ? houseFrom(lagnaSignNum, pSignNum) : null,
            vargesh: vargeshCode,
            vargeshHi: PLANET_META[vargeshCode]?.nameHi || vargeshCode,
            dignity,
            source: pSource
          };
        } else {
          planetsOut[pCode] = {
            code: pCode,
            nameHi: PLANET_META[pCode].nameHi,
            signNum: null,
            signEn: null,
            signHi: 'अनुपलब्ध',
            houseNumber: null,
            vargesh: null,
            vargeshHi: '—',
            dignity: null,
            source: 'unavailable'
          };
        }
      }

      if (vargaSource === 'unavailable' && anyPlanetAvailable) {
        vargaSource = hasEngineLagna ? 'engine' : 'parashari_computed';
      }

      const available = lagnaSignNum !== null || anyPlanetAvailable;
      const lagnaLord = lagnaSignNum !== null ? SIGN_LORDS[lagnaSignNum] : null;
      sourcesSummary[vargaSource].push(vCode);

      vargas[vCode] = {
        code: vCode,
        meta: def,
        available,
        source: vargaSource,
        lagnaSignNum,
        lagnaSignEn: lagnaSignNum !== null ? SIGN_NAMES_EN[lagnaSignNum] : null,
        lagnaSignHi: lagnaSignNum !== null ? SIGN_NAMES_HI[lagnaSignNum] : 'अनुपलब्ध',
        vargesh: lagnaLord,
        vargeshHi: lagnaLord ? PLANET_META[lagnaLord].nameHi : '—',
        planets: planetsOut
      };

      vargeshByVarga[vCode] = {
        vargaCode: vCode,
        vargaNameHi: def.nameHi,
        lagnaSignNum,
        lagnaSignHi: vargas[vCode].lagnaSignHi,
        vargesh: lagnaLord,
        vargeshHi: vargas[vCode].vargeshHi,
        source: vargaSource
      };
    }

    // Vargottama (D1 sign === D9 sign)
    const d1V = vargas.D1;
    const d9V = vargas.D9;
    const vargottamaAsc = (d1V?.lagnaSignNum !== null && d9V?.lagnaSignNum !== null)
      ? d1V.lagnaSignNum === d9V.lagnaSignNum
      : null;
    const vargottamaPlanets = {};
    const vargottamaList = [];
    if (vargottamaAsc === true) vargottamaList.push('Asc');

    for (const pCode of PLANET_CODES_9) {
      const s1 = d1V?.planets?.[pCode]?.signNum ?? null;
      const s9 = d9V?.planets?.[pCode]?.signNum ?? null;
      if (s1 !== null && s9 !== null) {
        const isV = s1 === s9;
        vargottamaPlanets[pCode] = isV;
        if (isV) vargottamaList.push(pCode);
      } else {
        vargottamaPlanets[pCode] = null;
      }
    }

    // Shodashvarga Dignity Score (count of own / exalted / moolatrikona vargas out of 16)
    const dignityScores = {};
    for (const pCode of PLANET_CODES_9) {
      let strongCount = 0;
      let evaluatedCount = 0;
      let vimshopakWeightedSum = 0;
      let vimshopakWeightTotal = 0;
      const strongVargas = [];
      const breakdown = {
        exalted: 0, mooltrikona: 0, own: 0,
        great_friend: 0, friend: 0, neutral: 0,
        enemy: 0, great_enemy: 0, debilitated: 0
      };

      for (const vCode of SHODASHVARGA_ORDER) {
        const pData = vargas[vCode]?.planets?.[pCode];
        if (!pData || !pData.dignity) continue;
        evaluatedCount += 1;
        const dCode = pData.dignity.code;
        if (breakdown[dCode] !== undefined) breakdown[dCode] += 1;
        if (dCode === 'exalted' || dCode === 'mooltrikona' || dCode === 'own') {
          strongCount += 1;
          strongVargas.push(vCode);
        }
        const w = SHODASHVARGA_DEFS[vCode].vimshopakWeight;
        vimshopakWeightedSum += ((pData.dignity.vScore || 10) / 20) * w;
        vimshopakWeightTotal += w;
      }

      const engineVimshopak = chart.vimshopak?.shodashvarga?.[pCode];
      const vimshopakScore = Number.isFinite(Number(engineVimshopak))
        ? Number(engineVimshopak)
        : (vimshopakWeightTotal === 20 ? Math.round(vimshopakWeightedSum * 10) / 10 : null);

      const title = resolveVaisheshikamsaTitle(strongCount);
      dignityScores[pCode] = {
        code: pCode,
        nameHi: PLANET_META[pCode].nameHi,
        strongCount,
        evaluatedVargas: evaluatedCount,
        outOf: 16,
        strongVargas,
        breakdown,
        vaisheshikamsaEn: title.nameEn,
        vaisheshikamsaHi: title.nameHi,
        vargottama: vargottamaPlanets[pCode],
        vimshopakShodashvarga: vimshopakScore
      };
    }

    // Compact matrix for UI rendering (Asc + 9 planets across all 16 vargas)
    const matrix = ['Asc', ...PLANET_CODES_9].map(code => {
      const cells = {};
      for (const vCode of SHODASHVARGA_ORDER) {
        const v = vargas[vCode];
        if (code === 'Asc') {
          cells[vCode] = {
            signNum: v.lagnaSignNum,
            signHi: v.lagnaSignHi,
            vargesh: v.vargesh,
            source: v.source
          };
        } else {
          const pd = v.planets[code];
          cells[vCode] = {
            signNum: pd.signNum,
            signHi: pd.signHi,
            houseNumber: pd.houseNumber,
            vargesh: pd.vargesh,
            dignityCode: pd.dignity?.code || null,
            dignityHi: pd.dignity?.labelHi || '—',
            source: pd.source
          };
        }
      }
      return {
        code,
        nameHi: PLANET_META[code].nameHi,
        vargottama: code === 'Asc' ? vargottamaAsc : vargottamaPlanets[code],
        strongCount: code === 'Asc' ? null : dignityScores[code].strongCount,
        cells
      };
    });

    return {
      order: SHODASHVARGA_ORDER.slice(),
      vargas,
      availableCount: 16 - sourcesSummary.unavailable.length,
      unavailableVargas: sourcesSummary.unavailable.slice(),
      sourcesSummary,
      vargeshByVarga,
      vargottama: {
        Asc: vargottamaAsc,
        planets: vargottamaPlanets,
        list: vargottamaList
      },
      dignityScores,
      matrix
    };
  }

  /**
   * Compute Classical Planetary Avasthas (Baladi, Jagradadi, Deeptadi) for all 9 planets.
   */
  const BALADI_META = {
    bala:    { code: 'bala',    nameEn: 'Bala',    nameHi: 'बाल',  potencyPct: 50,  effectHi: 'अर्ध फल (शिशु अवस्था)' },
    kumara:  { code: 'kumara',  nameEn: 'Kumara',  nameHi: 'कुमार', potencyPct: 75,  effectHi: 'उत्तम फल (किशोर अवस्था)' },
    yuva:    { code: 'yuva',    nameEn: 'Yuva',    nameHi: 'युवा',  potencyPct: 100, effectHi: 'पूर्ण फल (युवावस्था)' },
    vriddha: { code: 'vriddha', nameEn: 'Vriddha', nameHi: 'वृद्ध', potencyPct: 25,  effectHi: 'न्यून फल (वृद्धावस्था)' },
    mrita:   { code: 'mrita',   nameEn: 'Mrita',   nameHi: 'मृत',   potencyPct: 0,   effectHi: 'निष्फल प्राय (मृत अवस्था)' }
  };
  const BALADI_ODD_SEQ = ['bala', 'kumara', 'yuva', 'vriddha', 'mrita'];

  const JAGRADADI_META = {
    jagrat:   { code: 'jagrat',   nameEn: 'Jagrat',   nameHi: 'जाग्रत',  effectHi: 'पूर्ण फलप्रद (उच्च/मूलत्रिकोण/स्वराशि)' },
    swapna:   { code: 'swapna',   nameEn: 'Swapna',   nameHi: 'स्वप्न',  effectHi: 'मध्यम फलप्रद (मित्र/सम राशि)' },
    sushupti: { code: 'sushupti', nameEn: 'Sushupti', nameHi: 'सुषुप्ति', effectHi: 'न्यून फलप्रद (शत्रु/नीच राशि)' }
  };

  const DEEPTADI_META = {
    deepta:  { code: 'deepta',  nameEn: 'Deepta',  nameHi: 'दीप्त',  effectHi: 'उच्चस्थ — तेजस्वी व अत्यंत शुभ फल' },
    swastha: { code: 'swastha', nameEn: 'Swastha', nameHi: 'स्वस्थ', effectHi: 'स्वराशि/मूलत्रिकोण — स्थिर व समर्थ फल' },
    mudita:  { code: 'mudita',  nameEn: 'Mudita',  nameHi: 'मुदित',  effectHi: 'अधिमित्र राशि — प्रसन्न व सुखद फल' },
    shanta:  { code: 'shanta',  nameEn: 'Shanta',  nameHi: 'शान्त',  effectHi: 'मित्र राशि — सौम्य व सहायक फल' },
    dina:    { code: 'dina',    nameEn: 'Dina',    nameHi: 'दीन',    effectHi: 'सम राशि — साधारण/मिश्रित फल' },
    dukhita: { code: 'dukhita', nameEn: 'Dukhita', nameHi: 'दुःखित', effectHi: 'शत्रु राशि — संघर्षपूर्ण फल' },
    khala:   { code: 'khala',   nameEn: 'Khala',   nameHi: 'खल',    effectHi: 'अधिशत्रु राशि — अवरोधक फल' },
    vikala:  { code: 'vikala',  nameEn: 'Vikala',  nameHi: 'विकल',   effectHi: 'नीचस्थ — दुर्बल व बाधित फल' },
    kopita:  { code: 'kopita',  nameEn: 'Kopita',  nameHi: 'कोपित',  effectHi: 'सूर्य से अस्त — दग्ध व क्षीण फल' }
  };

  function computeBaladiForPosition(signNum, degreeInSign) {
    if (!isValidSign(signNum) || degreeInSign === null || !Number.isFinite(Number(degreeInSign))) {
      return null;
    }
    const d = Math.max(0, Math.min(29.999999999, Number(degreeInSign)));
    const slab = Math.min(4, Math.floor(d / 6)); // 0..4
    const isOdd = Number(signNum) % 2 === 1;
    const key = isOdd ? BALADI_ODD_SEQ[slab] : BALADI_ODD_SEQ[4 - slab];
    return { ...BALADI_META[key], slabIndex: slab, isOddSign: isOdd };
  }

  function computeJagradadiFromDignity(dignityCode) {
    if (!dignityCode) return null;
    if (dignityCode === 'exalted' || dignityCode === 'mooltrikona' || dignityCode === 'own') {
      return { ...JAGRADADI_META.jagrat };
    }
    if (dignityCode === 'great_friend' || dignityCode === 'friend' || dignityCode === 'neutral') {
      return { ...JAGRADADI_META.swapna };
    }
    return { ...JAGRADADI_META.sushupti };
  }

  function computeDeeptadiFromState(dignityCode, isCombust) {
    if (isCombust) return { ...DEEPTADI_META.kopita };
    switch (dignityCode) {
      case 'exalted':      return { ...DEEPTADI_META.deepta };
      case 'mooltrikona':
      case 'own':          return { ...DEEPTADI_META.swastha };
      case 'great_friend': return { ...DEEPTADI_META.mudita };
      case 'friend':       return { ...DEEPTADI_META.shanta };
      case 'neutral':      return { ...DEEPTADI_META.dina };
      case 'enemy':        return { ...DEEPTADI_META.dukhita };
      case 'great_enemy':  return { ...DEEPTADI_META.khala };
      case 'debilitated':  return { ...DEEPTADI_META.vikala };
      default:             return null;
    }
  }

  function computePlanetaryAvasthas(chart) {
    const planets = {};
    const rows = [];
    if (!chart || !chart.planets) return { planets, rows };

    const d1Signs = {};
    for (const c of PLANET_CODES_9) {
      const pos = extractSignAndDegree(chart.planets[c]);
      if (pos.signNum !== null) d1Signs[c] = pos.signNum;
    }

    for (const c of PLANET_CODES_9) {
      const p = chart.planets[c];
      const pos = extractSignAndDegree(p);
      const isCombust = Boolean(p?.combust);

      // Prefer engine dignity code if valid, else compute via Panchadha Maitri
      let dignityCode = null;
      let dignityHi = '—';
      if (p?.dignity && typeof p.dignity === 'object' && typeof p.dignity.code === 'string') {
        dignityCode = p.dignity.code;
        dignityHi = p.dignity.labelHi || p.dignity.hi || dignityCode;
      } else if (typeof p?.dignity === 'string') {
        dignityCode = p.dignity;
        dignityHi = p.dignity;
      } else if (pos.signNum !== null) {
        const evalDig = evaluatePlanetDignity(c, pos.signNum, pos.degreeInSign, d1Signs);
        dignityCode = evalDig.code;
        dignityHi = evalDig.labelHi;
      }

      const baladi = computeBaladiForPosition(pos.signNum, pos.degreeInSign);
      const jagradadi = computeJagradadiFromDignity(dignityCode);
      const deeptadi = computeDeeptadiFromState(dignityCode, isCombust);
      const baseDeeptadi = isCombust ? computeDeeptadiFromState(dignityCode, false) : deeptadi;

      const entry = {
        code: c,
        nameEn: PLANET_META[c].nameEn,
        nameHi: PLANET_META[c].nameHi,
        signNum: pos.signNum,
        signHi: pos.signNum !== null ? SIGN_NAMES_HI[pos.signNum] : '—',
        degreeInSign: pos.degreeInSign !== null ? Math.round(pos.degreeInSign * 100) / 100 : null,
        dignityCode,
        dignityHi,
        combust: isCombust,
        baladi,
        jagradadi,
        deeptadi,
        baseDeeptadi
      };
      planets[c] = entry;
      rows.push(entry);
    }

    return { planets, rows };
  }

  /**
   * Normalize Shadbala, Bhava Bala, Ishta/Kashta Phala (strictly gated on raw Uchcha & Cheshta sub-balas),
   * and Ashtakavarga / Sarvashtakavarga.
   */
  function summarizeStrengthAndAshtakavarga(chart) {
    const unavailableNote = 'unavailable / approximate — raw sub-balas missing';
    if (!chart || typeof chart !== 'object') {
      return {
        shadbala: { available: false, planets: [], byPlanet: {}, strongest: null, weakest: null },
        bhavaBala: { available: false, houses: [], byHouse: {}, strongestHouse: null, weakestHouse: null },
        ishtaKashta: { available: false, status: 'unavailable', note: unavailableNote, planets: {} },
        ashtakavarga: { available: false, grandTotal: null, savBySign: [], savByHouse: [], bavBySign: {}, bavByHouse: {}, planetTotals: {}, strongestHouse: null, weakestHouse: null, highBinduHouses: [], lowBinduHouses: [] },
        vimshopak: null
      };
    }

    // 1. Shadbala
    const rawSb = chart.shadbala || null;
    const sbRows = [];
    const sbByPlanet = {};
    if (rawSb && typeof rawSb === 'object') {
      for (const c of PLANET_CODES_7) {
        const entry = rawSb[c];
        if (!entry || typeof entry !== 'object') continue;
        const totalVirupas = Number.isFinite(Number(entry.totalVirupas)) ? Number(entry.totalVirupas) : null;
        const totalRupas = Number.isFinite(Number(entry.totalRupas))
          ? Number(entry.totalRupas)
          : (totalVirupas !== null ? Math.round((totalVirupas / 60) * 100) / 100 : null);
        const requiredRupas = Number.isFinite(Number(entry.requiredRupas))
          ? Number(entry.requiredRupas)
          : SHADBALA_REQUIRED_RUPAS[c];
        const ratio = Number.isFinite(Number(entry.ratio))
          ? Number(entry.ratio)
          : (totalRupas !== null && requiredRupas ? Math.round((totalRupas / requiredRupas) * 100) / 100 : null);

        const norm = {
          code: c,
          nameEn: PLANET_META[c].nameEn,
          nameHi: PLANET_META[c].nameHi,
          sthana: Number.isFinite(Number(entry.sthana)) ? Number(entry.sthana) : null,
          dig: Number.isFinite(Number(entry.dig)) ? Number(entry.dig) : null,
          kala: Number.isFinite(Number(entry.kala)) ? Number(entry.kala) : null,
          cheshta: Number.isFinite(Number(entry.cheshta ?? entry.chesta)) ? Number(entry.cheshta ?? entry.chesta) : null,
          naisargika: Number.isFinite(Number(entry.naisargika)) ? Number(entry.naisargika) : null,
          drik: Number.isFinite(Number(entry.drik)) ? Number(entry.drik) : null,
          totalVirupas,
          totalRupas,
          requiredRupas,
          ratio,
          meetsRequirement: ratio !== null ? ratio >= 1.0 : null,
          statusHi: ratio === null ? '—' : (ratio >= 1.3 ? 'अति बली' : (ratio >= 1.0 ? 'बली' : 'दुर्बल')),
          rank: null
        };
        sbRows.push(norm);
        sbByPlanet[c] = norm;
      }
      const rankedSb = [...sbRows].filter(r => r.ratio !== null).sort((a, b) => b.ratio - a.ratio);
      rankedSb.forEach((r, idx) => { r.rank = idx + 1; });
    }
    const rankedSbFinal = [...sbRows].filter(r => r.rank !== null).sort((a, b) => a.rank - b.rank);
    const shadbala = {
      available: sbRows.length > 0,
      planets: sbRows,
      byPlanet: sbByPlanet,
      strongest: rankedSbFinal[0] || null,
      weakest: rankedSbFinal.length ? rankedSbFinal[rankedSbFinal.length - 1] : null
    };

    // 2. Bhava Bala (supports chart.bhavbala from shastra-calc.js AND chart.bhavabala)
    const rawBb = chart.bhavbala || chart.bhavabala || null;
    const bbHouses = [];
    const bbByHouse = {};
    if (rawBb) {
      let sourceList = [];
      if (Array.isArray(rawBb)) sourceList = rawBb;
      else if (Array.isArray(rawBb.houses)) sourceList = rawBb.houses;
      else if (rawBb.byHouse && typeof rawBb.byHouse === 'object') {
        for (let h = 1; h <= 12; h++) if (rawBb.byHouse[h]) sourceList.push(rawBb.byHouse[h]);
      } else if (typeof rawBb === 'object') {
        for (let h = 1; h <= 12; h++) if (rawBb[h]) sourceList.push({ house: h, ...rawBb[h] });
      }

      for (const item of sourceList) {
        const hNum = Number(item.house ?? item.houseNumber);
        if (!Number.isInteger(hNum) || hNum < 1 || hNum > 12) continue;
        const virupas = Number.isFinite(Number(item.virupas ?? item.totalVirupas)) ? Number(item.virupas ?? item.totalVirupas) : null;
        const rupas = Number.isFinite(Number(item.rupas ?? item.totalRupas))
          ? Number(item.rupas ?? item.totalRupas)
          : (virupas !== null ? Math.round((virupas / 60) * 100) / 100 : null);
        const sNum = isValidSign(item.signNum) ? Number(item.signNum) : null;
        const lordCode = item.lordCode || (sNum ? SIGN_LORDS[sNum] : null);

        const normH = {
          house: hNum,
          signNum: sNum,
          signHi: sNum ? SIGN_NAMES_HI[sNum] : '—',
          lordCode,
          lordHi: item.lordHi || (lordCode ? PLANET_META[lordCode]?.nameHi : '—'),
          bhavadhipatiBala: Number.isFinite(Number(item.bhavadhipatiBala)) ? Number(item.bhavadhipatiBala) : null,
          bhavaDigBala: Number.isFinite(Number(item.bhavaDigBala)) ? Number(item.bhavaDigBala) : null,
          bhavaDrishtiBala: Number.isFinite(Number(item.bhavaDrishtiBala)) ? Number(item.bhavaDrishtiBala) : null,
          virupas,
          rupas,
          rank: Number.isFinite(Number(item.rank)) ? Number(item.rank) : null,
          strengthLabel: item.strengthLabel || (rupas === null ? 'Unavailable' : (rupas >= 8 ? 'Very Strong' : (rupas >= 7 ? 'Strong' : (rupas >= 6 ? 'Moderate' : 'Weak')))),
          strengthLabelHi: item.strengthLabelHi || (rupas === null ? '—' : (rupas >= 8 ? 'अति बली' : (rupas >= 7 ? 'बली' : (rupas >= 6 ? 'मध्यम' : 'दुर्बल'))))
        };
        bbHouses.push(normH);
        bbByHouse[hNum] = normH;
      }

      bbHouses.sort((a, b) => a.house - b.house);
      if (bbHouses.length && bbHouses.every(h => h.rank === null || h.rank === 0)) {
        const sorted = [...bbHouses].filter(h => h.rupas !== null).sort((a, b) => b.rupas - a.rupas);
        sorted.forEach((h, idx) => { h.rank = idx + 1; });
      }
    }
    const rankedBb = [...bbHouses].filter(h => h.rank !== null && h.rank > 0).sort((a, b) => a.rank - b.rank);
    const bhavaBala = {
      available: bbHouses.length > 0,
      houses: bbHouses,
      byHouse: bbByHouse,
      strongestHouse: rankedBb[0] || null,
      weakestHouse: rankedBb.length ? rankedBb[rankedBb.length - 1] : null
    };

    // 3. Ishta / Kashta Phala — strictly computed ONLY when raw Uchcha AND Cheshta sub-balas exist
    const ikPlanets = {};
    let ikComputedCount = 0;
    for (const c of PLANET_CODES_7) {
      const sbEntry = rawSb?.[c] || null;
      const rawUchcha = sbEntry?.uchcha ?? sbEntry?.uchchaBala ?? sbEntry?.sthanaBreakdown?.uchcha ?? sbEntry?.subBalas?.uchcha ?? null;
      const rawCheshta = sbEntry?.cheshta ?? sbEntry?.chesta ?? sbEntry?.cheshtaBala ?? sbEntry?.chestaBala ?? sbEntry?.subBalas?.cheshta ?? null;

      if (rawUchcha !== null && rawCheshta !== null && Number.isFinite(Number(rawUchcha)) && Number.isFinite(Number(rawCheshta))) {
        const u = Math.max(0, Math.min(60, Number(rawUchcha)));
        const ch = Math.max(0, Math.min(60, Number(rawCheshta)));
        const ishtaPhala = Math.round(Math.sqrt(u * ch) * 100) / 100;
        const kashtaPhala = Math.round(Math.sqrt((60 - u) * (60 - ch)) * 100) / 100;
        const netPhala = Math.round((ishtaPhala - kashtaPhala) * 100) / 100;
        ikComputedCount += 1;
        ikPlanets[c] = {
          code: c,
          nameHi: PLANET_META[c].nameHi,
          available: true,
          status: 'computed',
          uchchaBala: Math.round(u * 100) / 100,
          cheshtaBala: Math.round(ch * 100) / 100,
          ishtaPhala,
          kashtaPhala,
          netPhala,
          tendencyHi: netPhala >= 0 ? 'इष्ट प्रधान (शुभ)' : 'कष्ट प्रधान (संघर्ष)'
        };
      } else {
        ikPlanets[c] = {
          code: c,
          nameHi: PLANET_META[c].nameHi,
          available: false,
          status: 'unavailable',
          uchchaBala: rawUchcha !== null && Number.isFinite(Number(rawUchcha)) ? Number(rawUchcha) : null,
          cheshtaBala: rawCheshta !== null && Number.isFinite(Number(rawCheshta)) ? Number(rawCheshta) : null,
          ishtaPhala: null,
          kashtaPhala: null,
          netPhala: null,
          note: unavailableNote,
          noteHi: 'अनुपलब्ध — उच्च बल व चेष्टा बल उप-घटक उपलब्ध नहीं'
        };
      }
    }
    const ishtaKashta = {
      available: ikComputedCount > 0,
      status: ikComputedCount === PLANET_CODES_7.length ? 'computed' : (ikComputedCount > 0 ? 'partial' : 'unavailable'),
      note: ikComputedCount === PLANET_CODES_7.length ? 'Computed from raw Uchcha Bala & Cheshta Bala (BPHS).' : unavailableNote,
      planets: ikPlanets
    };

    // 4. Ashtakavarga / Sarvashtakavarga
    const rawAv = chart.ashtakavarga || null;
    const lagnaSignNum = isValidSign(chart.lagna?.signNum) ? Number(chart.lagna.signNum) : null;
    let savBySign = [];
    let savByHouse = [];
    let bavBySign = {};
    let bavByHouse = {};
    let planetTotals = {};
    let grandTotal = null;

    if (rawAv && typeof rawAv === 'object') {
      if (Array.isArray(rawAv.savBySign) && rawAv.savBySign.length === 12) {
        savBySign = rawAv.savBySign.map(Number);
      } else if (Array.isArray(rawAv.sav) && rawAv.sav.length === 12) {
        savBySign = rawAv.sav.map(Number);
      } else if (Array.isArray(rawAv.sarvashtakavarga) && rawAv.sarvashtakavarga.length === 12) {
        savBySign = rawAv.sarvashtakavarga.map(Number);
      }

      if (Array.isArray(rawAv.savByHouse) && rawAv.savByHouse.length === 12) {
        savByHouse = rawAv.savByHouse.map((h, idx) => {
          const bindus = Number(h.bindus ?? h);
          const sNum = isValidSign(h.signNum) ? Number(h.signNum) : (lagnaSignNum ? ((lagnaSignNum - 1 + idx) % 12) + 1 : null);
          return {
            house: Number(h.house ?? (idx + 1)),
            signNum: sNum,
            signHi: h.signHi || (sNum ? SIGN_NAMES_HI[sNum] : '—'),
            bindus,
            strengthHi: bindus >= 30 ? 'अति शुभ (बली)' : (bindus >= 28 ? 'शुभ' : (bindus >= 25 ? 'मध्यम' : 'न्यून'))
          };
        });
      } else if (savBySign.length === 12 && lagnaSignNum !== null) {
        for (let h = 0; h < 12; h++) {
          const sIdx = (lagnaSignNum - 1 + h) % 12;
          const bindus = savBySign[sIdx];
          savByHouse.push({
            house: h + 1,
            signNum: sIdx + 1,
            signHi: SIGN_NAMES_HI[sIdx + 1],
            bindus,
            strengthHi: bindus >= 30 ? 'अति शुभ (बली)' : (bindus >= 28 ? 'शुभ' : (bindus >= 25 ? 'मध्यम' : 'न्यून'))
          });
        }
      }

      bavBySign = rawAv.bavBySign || rawAv.bav || {};
      bavByHouse = rawAv.bavByHouse || {};
      planetTotals = rawAv.planetTotals || {};
      if (!Object.keys(planetTotals).length && Object.keys(bavBySign).length) {
        for (const c of PLANET_CODES_7) {
          if (Array.isArray(bavBySign[c])) {
            planetTotals[c] = bavBySign[c].reduce((acc, v) => acc + Number(v || 0), 0);
          }
        }
      }

      grandTotal = Number.isFinite(Number(rawAv.grandTotal))
        ? Number(rawAv.grandTotal)
        : (savBySign.length === 12 ? savBySign.reduce((a, b) => a + b, 0) : null);
    }

    const sortedSavHouses = [...savByHouse].sort((a, b) => b.bindus - a.bindus);
    const ashtakavarga = {
      available: savByHouse.length === 12 || savBySign.length === 12,
      grandTotal,
      savBySign,
      savByHouse,
      bavBySign,
      bavByHouse,
      planetTotals,
      strongestHouse: sortedSavHouses[0] || null,
      weakestHouse: sortedSavHouses.length ? sortedSavHouses[sortedSavHouses.length - 1] : null,
      highBinduHouses: savByHouse.filter(h => h.bindus >= 30).map(h => h.house),
      lowBinduHouses: savByHouse.filter(h => h.bindus < 25).map(h => h.house)
    };

    const vimshopak = chart.vimshopak && typeof chart.vimshopak === 'object' ? chart.vimshopak : null;

    return {
      shadbala,
      bhavaBala,
      ishtaKashta,
      ashtakavarga,
      vimshopak
    };
  }

  return {
    SIGN_NAMES_HI,
    SIGN_NAMES_EN,
    SIGN_LORDS,
    PLANET_META,
    PLANET_CODES_7,
    PLANET_CODES_9,
    SHODASHVARGA_ORDER,
    SHODASHVARGA_DEFS,
    computeParashariVargaSign,
    buildCompleteShodashvarga,
    computePlanetaryAvasthas,
    summarizeStrengthAndAshtakavarga
  };
});
