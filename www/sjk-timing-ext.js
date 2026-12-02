'use strict';
/**
 * Shreeji Jyotish Kendra — 100-Feature Connected Ultimate Release
 * Agent 5: Sookshma Dasha (Wave 9 F68) & Nakshatra Transit Tara Bala (Wave 10 F78)
 * Browser + Node UMD Module
 *
 * Exposes `window.SjkTimingExt` in browser and `module.exports` in CommonJS/Node.
 * Primary API:
 *   1. computeSookshmaDashas(pratyantardasha, targetDate = null)
 *   2. analyzeTransitNakshatras(chart, gocharData)
 *
 * Zero-dependency, pure Parashari Vimshottari & Tara Bala logic.
 * Strictly validates input dates and NEVER fabricates event dates.
 */
(function attachSjkTimingExt(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkTimingExt = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createSjkTimingExt() {

  const MS_PER_DAY = 86400000;
  const NAKSHATRA_SPAN_DEG = 360 / 27; // 13°20'

  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = {
    Ke: 7,
    Ve: 20,
    Su: 6,
    Mo: 10,
    Ma: 7,
    Ra: 18,
    Ju: 16,
    Sa: 19,
    Me: 17
  };

  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  const PLANET_META = {
    Su: { code: 'Su', nameEn: 'Sun',     nameHi: 'सूर्य', shortHi: 'सू' },
    Mo: { code: 'Mo', nameEn: 'Moon',    nameHi: 'चन्द्र', shortHi: 'चं' },
    Ma: { code: 'Ma', nameEn: 'Mars',    nameHi: 'मंगल', shortHi: 'मं' },
    Me: { code: 'Me', nameEn: 'Mercury', nameHi: 'बुध',  shortHi: 'बु' },
    Ju: { code: 'Ju', nameEn: 'Jupiter', nameHi: 'गुरु', shortHi: 'गु' },
    Ve: { code: 'Ve', nameEn: 'Venus',   nameHi: 'शुक्र', shortHi: 'शु' },
    Sa: { code: 'Sa', nameEn: 'Saturn',  nameHi: 'शनि',  shortHi: 'श' },
    Ra: { code: 'Ra', nameEn: 'Rahu',    nameHi: 'राहु', shortHi: 'रा' },
    Ke: { code: 'Ke', nameEn: 'Ketu',    nameHi: 'केतु', shortHi: 'के' }
  };

  const PLANET_ALIAS_MAP = {};
  for (const code of PLANET_CODES_9) {
    PLANET_ALIAS_MAP[code.toLowerCase()] = code;
    PLANET_ALIAS_MAP[PLANET_META[code].nameEn.toLowerCase()] = code;
    PLANET_ALIAS_MAP[PLANET_META[code].nameHi] = code;
  }
  PLANET_ALIAS_MAP['चंद्र'] = 'Mo';
  PLANET_ALIAS_MAP['चंद्रमा'] = 'Mo';
  PLANET_ALIAS_MAP['चन्द्रमा'] = 'Mo';
  PLANET_ALIAS_MAP['बृहस्पति'] = 'Ju';
  PLANET_ALIAS_MAP['surya'] = 'Su';
  PLANET_ALIAS_MAP['chandra'] = 'Mo';
  PLANET_ALIAS_MAP['mangal'] = 'Ma';
  PLANET_ALIAS_MAP['budh'] = 'Me';
  PLANET_ALIAS_MAP['budha'] = 'Me';
  PLANET_ALIAS_MAP['guru'] = 'Ju';
  PLANET_ALIAS_MAP['brihaspati'] = 'Ju';
  PLANET_ALIAS_MAP['shukra'] = 'Ve';
  PLANET_ALIAS_MAP['shani'] = 'Sa';
  PLANET_ALIAS_MAP['rahu'] = 'Ra';
  PLANET_ALIAS_MAP['ketu'] = 'Ke';

  const NAKSHATRAS = [
    { index: 1,  code: 'ASHWINI',           en: 'Ashwini',           hi: 'अश्विनी',       lord: 'Ke' },
    { index: 2,  code: 'BHARANI',           en: 'Bharani',           hi: 'भरणी',         lord: 'Ve' },
    { index: 3,  code: 'KRITTIKA',          en: 'Krittika',          hi: 'कृत्तिका',      lord: 'Su' },
    { index: 4,  code: 'ROHINI',            en: 'Rohini',            hi: 'रोहिणी',        lord: 'Mo' },
    { index: 5,  code: 'MRIGASHIRA',        en: 'Mrigashira',        hi: 'मृगशिरा',       lord: 'Ma' },
    { index: 6,  code: 'ARDRA',             en: 'Ardra',             hi: 'आर्द्रा',        lord: 'Ra' },
    { index: 7,  code: 'PUNARVASU',         en: 'Punarvasu',         hi: 'पुनर्वसु',       lord: 'Ju' },
    { index: 8,  code: 'PUSHYA',            en: 'Pushya',            hi: 'पुष्य',         lord: 'Sa' },
    { index: 9,  code: 'ASHLESHA',          en: 'Ashlesha',          hi: 'आश्लेषा',       lord: 'Me' },
    { index: 10, code: 'MAGHA',             en: 'Magha',             hi: 'मघा',          lord: 'Ke' },
    { index: 11, code: 'PURVA_PHALGUNI',    en: 'Purva Phalguni',    hi: 'पूर्वाफाल्गुनी',  lord: 'Ve' },
    { index: 12, code: 'UTTARA_PHALGUNI',   en: 'Uttara Phalguni',   hi: 'उत्तराफाल्गुनी', lord: 'Su' },
    { index: 13, code: 'HASTA',             en: 'Hasta',             hi: 'हस्त',         lord: 'Mo' },
    { index: 14, code: 'CHITRA',            en: 'Chitra',            hi: 'चित्रा',        lord: 'Ma' },
    { index: 15, code: 'SWATI',             en: 'Swati',             hi: 'स्वाती',        lord: 'Ra' },
    { index: 16, code: 'VISHAKHA',          en: 'Vishakha',          hi: 'विशाखा',        lord: 'Ju' },
    { index: 17, code: 'ANURADHA',          en: 'Anuradha',          hi: 'अनुराधा',       lord: 'Sa' },
    { index: 18, code: 'JYESHTHA',          en: 'Jyeshtha',          hi: 'ज्येष्ठा',       lord: 'Me' },
    { index: 19, code: 'MULA',              en: 'Mula',              hi: 'मूल',          lord: 'Ke' },
    { index: 20, code: 'PURVA_ASHADHA',     en: 'Purva Ashadha',     hi: 'पूर्वाषाढा',     lord: 'Ve' },
    { index: 21, code: 'UTTARA_ASHADHA',    en: 'Uttara Ashadha',    hi: 'उत्तराषाढा',    lord: 'Su' },
    { index: 22, code: 'SHRAVANA',          en: 'Shravana',          hi: 'श्रवण',         lord: 'Mo' },
    { index: 23, code: 'DHANISHTA',         en: 'Dhanishta',         hi: 'धनिष्ठा',       lord: 'Ma' },
    { index: 24, code: 'SHATABHISHA',       en: 'Shatabhisha',       hi: 'शतभिषा',       lord: 'Ra' },
    { index: 25, code: 'PURVA_BHADRAPADA',  en: 'Purva Bhadrapada',  hi: 'पूर्वभाद्रपद',   lord: 'Ju' },
    { index: 26, code: 'UTTARA_BHADRAPADA', en: 'Uttara Bhadrapada', hi: 'उत्तरभाद्रपद',  lord: 'Sa' },
    { index: 27, code: 'REVATI',            en: 'Revati',            hi: 'रेवती',        lord: 'Me' }
  ];

  // Build normalized lookup map for Nakshatra names/codes/variants
  const NAKSHATRA_LOOKUP = {};
  function normNakKey(str) {
    return String(str).trim().toLowerCase().replace(/[\s_-]+/g, '');
  }
  for (const n of NAKSHATRAS) {
    NAKSHATRA_LOOKUP[normNakKey(n.code)] = n.index;
    NAKSHATRA_LOOKUP[normNakKey(n.en)] = n.index;
    NAKSHATRA_LOOKUP[n.hi.trim()] = n.index;
  }
  const NAKSHATRA_ALIASES = {
    aswini: 1,
    kritika: 3,
    mrigashirsha: 5,
    mrigasira: 5,
    aardra: 6,
    aslesha: 9,
    purvaphalguni: 11,
    uttaraphalguni: 12,
    swathi: 15,
    visakha: 16,
    jyeshta: 18,
    moola: 19,
    purvashadha: 20,
    uttarashadha: 21,
    shravan: 22,
    sravana: 22,
    dhanishtha: 23,
    shatabhishak: 24,
    satabhisha: 24,
    purvabhadra: 25,
    uttarabhadra: 26,
    'पूर्वाभाद्रपद': 25,
    'उत्तराभाद्रपद': 26,
    'स्वाति': 15,
    'मूला': 19
  };
  for (const [alias, idx] of Object.entries(NAKSHATRA_ALIASES)) {
    NAKSHATRA_LOOKUP[alias] = idx;
  }

  // Classical 9-fold Tara Bala table (1..9)
  const TARA_BALA_TABLE = {
    1: {
      number: 1,
      nameEn: 'Janma',
      nameHi: 'जन्म तारा',
      classification: 'Janma/Neutral',
      classificationHi: 'जन्म / मध्यम-संवेदनशील (Janma/Neutral)',
      effectHi: 'आत्म-केंद्रित ऊर्जा, स्वास्थ्य व मानसिक संवेदनशीलता; नवीन बड़े जोखिम से बचकर संतुलित निर्णय लें।'
    },
    2: {
      number: 2,
      nameEn: 'Sampat',
      nameHi: 'संपत् तारा',
      classification: 'Supportive',
      classificationHi: 'सहायक / शुभ (Supportive)',
      effectHi: 'समृद्धि, आर्थिक प्रगति, संसाधन वृद्धि एवं कार्य-सिद्धि के लिए अनुकूल संचरण।'
    },
    3: {
      number: 3,
      nameEn: 'Vipat',
      nameHi: 'विपत् तारा',
      classification: 'Sensitive/Cautionary',
      classificationHi: 'संवेदनशील / सावधानी आवश्यक (Sensitive/Cautionary)',
      effectHi: 'अप्रत्याशित बाधा, विलंब या तनाव के संकेत; महत्वपूर्ण निर्णयों में धैर्य व सतर्कता रखें।'
    },
    4: {
      number: 4,
      nameEn: 'Kshema',
      nameHi: 'क्षेम तारा',
      classification: 'Supportive',
      classificationHi: 'सहायक / शुभ (Supportive)',
      effectHi: 'कुशलता, स्थिरता, संरक्षण, सुख एवं शांतिपूर्ण प्रगति के लिए शुभ फलदायी।'
    },
    5: {
      number: 5,
      nameEn: 'Pratyak',
      nameHi: 'प्रत्यक् (प्रत्यरि) तारा',
      classification: 'Sensitive/Cautionary',
      classificationHi: 'संवेदनशील / सावधानी आवश्यक (Sensitive/Cautionary)',
      effectHi: 'विरोध, अवरोध या प्रयासों में अतिरिक्त श्रम के संकेत; वाद-विवाद व जल्दबाजी से बचें।'
    },
    6: {
      number: 6,
      nameEn: 'Sadhana',
      nameHi: 'साधन तारा',
      classification: 'Supportive',
      classificationHi: 'सहायक / शुभ (Supportive)',
      effectHi: 'लक्ष्य-प्राप्ति, संकल्प सिद्धि, कर्मठता एवं योजनाओं के सफल क्रियान्वयन के लिए उत्तम।'
    },
    7: {
      number: 7,
      nameEn: 'Naidhana',
      nameHi: 'नैधन (वध) तारा',
      classification: 'Sensitive/Cautionary',
      classificationHi: 'संवेदनशील / सावधानी आवश्यक (Sensitive/Cautionary)',
      effectHi: 'तीव्र संवेदनशीलता, दबाव या परिवर्तनकारी बाधा का समय; स्वास्थ्य, यात्रा व बड़े जोखिम में विशेष सावधानी रखें।'
    },
    8: {
      number: 8,
      nameEn: 'Mitra',
      nameHi: 'मित्र तारा',
      classification: 'Supportive',
      classificationHi: 'सहायक / शुभ (Supportive)',
      effectHi: 'सहयोग, मित्रता, सकारात्मक समर्थन एवं संबंधों व कार्यों में सहज सफलता के लिए अनुकूल।'
    },
    9: {
      number: 9,
      nameEn: 'Param Mitra',
      nameHi: 'परम मित्र तारा',
      classification: 'Supportive',
      classificationHi: 'सहायक / शुभ (Supportive)',
      effectHi: 'अत्यंत सहायक, सौहार्दपूर्ण एवं उच्च सकारात्मक परिणाम देने वाला शुभ तारा बल।'
    }
  };

  // ---------------- Strict Validation & Helpers ----------------

  function norm360(deg) {
    return ((Number(deg) % 360) + 360) % 360;
  }

  function normalizePlanetCode(raw) {
    if (raw === null || raw === undefined) return null;
    const s = String(raw).trim();
    if (!s) return null;
    if (PLANET_META[s]) return s;
    return PLANET_ALIAS_MAP[s] || PLANET_ALIAS_MAP[s.toLowerCase()] || null;
  }

  /**
   * Strictly parses a date value into epoch milliseconds.
   * Rejects invalid calendar dates (e.g., '2026-02-30'), NaN, booleans, empty strings, and non-dates.
   */
  function parseStrictDateMs(value, fieldName) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
      throw new Error(`Invalid ${fieldName}: date value is required.`);
    }
    if (value instanceof Date) {
      const t = value.getTime();
      if (!Number.isFinite(t)) {
        throw new Error(`Invalid ${fieldName}: Date instance is NaN.`);
      }
      return t;
    }
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) {
        throw new Error(`Invalid ${fieldName}: numeric timestamp must be finite.`);
      }
      return value;
    }
    if (typeof value !== 'string') {
      throw new Error(`Invalid ${fieldName}: unsupported date type "${typeof value}".`);
    }

    const s = value.trim();
    if (!s) {
      throw new Error(`Invalid ${fieldName}: empty date string.`);
    }

    // Strict YYYY-MM-DD calendar validation
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (dateOnlyMatch) {
      const y = Number(dateOnlyMatch[1]);
      const m = Number(dateOnlyMatch[2]);
      const d = Number(dateOnlyMatch[3]);
      if (m < 1 || m > 12 || d < 1 || d > 31) {
        throw new Error(`Invalid ${fieldName}: out-of-range calendar date "${s}".`);
      }
      const ms = Date.UTC(y, m - 1, d, 0, 0, 0, 0);
      const check = new Date(ms);
      if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
        throw new Error(`Invalid ${fieldName}: non-existent calendar date "${s}".`);
      }
      return ms;
    }

    // Strict ISO-8601 datetime calendar check (YYYY-MM-DDTHH:mm...)
    const isoDatePrefix = /^(\d{4})-(\d{2})-(\d{2})[T\s]/.exec(s);
    if (isoDatePrefix) {
      const y = Number(isoDatePrefix[1]);
      const m = Number(isoDatePrefix[2]);
      const d = Number(isoDatePrefix[3]);
      const check = new Date(Date.UTC(y, m - 1, d));
      if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
        throw new Error(`Invalid ${fieldName}: non-existent calendar date in "${s}".`);
      }
    }

    const parsed = Date.parse(s);
    if (!Number.isFinite(parsed)) {
      throw new Error(`Invalid ${fieldName}: unparseable date "${s}".`);
    }
    return parsed;
  }

  function toIsoDate(ms) {
    return new Date(ms).toISOString().slice(0, 10);
  }

  function roundTo(val, decimals) {
    const factor = Math.pow(10, decimals);
    return Math.round(val * factor) / factor;
  }

  function resolveLongitudeDeg(planetObj) {
    if (!planetObj || typeof planetObj !== 'object') return null;
    if (planetObj.longitudeDeg !== null && planetObj.longitudeDeg !== undefined && planetObj.longitudeDeg !== '') {
      const lon = Number(planetObj.longitudeDeg);
      if (Number.isFinite(lon)) return norm360(lon);
    }
    if (planetObj.longitude !== null && planetObj.longitude !== undefined && planetObj.longitude !== '') {
      const lon = Number(planetObj.longitude);
      if (Number.isFinite(lon)) return norm360(lon);
    }
    const signNum = Number(planetObj.signNum);
    const degInSign = planetObj.signDegree ?? planetObj.degInSign;
    if (Number.isFinite(signNum) && signNum >= 1 && signNum <= 12 &&
        degInSign !== null && degInSign !== undefined && degInSign !== '' && Number.isFinite(Number(degInSign))) {
      return norm360((signNum - 1) * 30 + Number(degInSign));
    }
    return null;
  }

  function lookupNakshatraIndex(raw) {
    if (raw === null || raw === undefined || raw === '') return null;
    if (typeof raw === 'number') {
      const n = Math.trunc(raw);
      return (Number.isInteger(raw) && n >= 1 && n <= 27) ? n : null;
    }
    if (typeof raw === 'object') {
      const numCandidate = raw.index ?? raw.num ?? raw.nakshatraNum ?? raw.id;
      if (numCandidate !== undefined && numCandidate !== null) {
        const idx = lookupNakshatraIndex(numCandidate);
        if (idx) return idx;
      }
      const strCandidate = raw.code || raw.en || raw.nameEn || raw.name || raw.hi || raw.nameHi;
      if (strCandidate) return lookupNakshatraIndex(strCandidate);
      return null;
    }
    const s = String(raw).trim();
    if (!s) return null;
    if (/^\d+$/.test(s)) {
      const n = Number(s);
      return (n >= 1 && n <= 27) ? n : null;
    }
    return NAKSHATRA_LOOKUP[s] || NAKSHATRA_LOOKUP[normNakKey(s)] || null;
  }

  /**
   * Resolves Nakshatra (1..27) and Pada (1..4) from a planet object.
   * Prefers longitudeDeg when present for exact Nakshatra + Pada calculation;
   * falls back to explicit nakshatra/nakshatraNum/nakshatraEn/nakshatraHi fields.
   */
  function resolveNakshatraAndPada(planetObj) {
    if (!planetObj || typeof planetObj !== 'object') return null;

    const lon = resolveLongitudeDeg(planetObj);
    if (lon !== null) {
      const idx0 = Math.min(26, Math.floor(lon / NAKSHATRA_SPAN_DEG));
      const degInNak = lon - idx0 * NAKSHATRA_SPAN_DEG;
      const pada = Math.min(4, Math.floor(degInNak / (NAKSHATRA_SPAN_DEG / 4)) + 1);
      const nak = NAKSHATRAS[idx0];
      return {
        nakshatraIndex: nak.index,
        nakshatraCode: nak.code,
        nakshatraEn: nak.en,
        nakshatraHi: nak.hi,
        nakshatraLord: nak.lord,
        nakshatraLordHi: PLANET_META[nak.lord].nameHi,
        pada,
        longitudeDeg: roundTo(lon, 4)
      };
    }

    const nakIdx = lookupNakshatraIndex(
      planetObj.nakshatraNum ??
      planetObj.nakshatraIndex ??
      planetObj.nakshatra ??
      planetObj.nakshatraCode ??
      planetObj.nakshatraEn ??
      planetObj.nakshatraHi ??
      planetObj.nakshatraName
    );
    if (!nakIdx) return null;

    const nak = NAKSHATRAS[nakIdx - 1];
    let pada = null;
    const rawPada = planetObj.pada ?? planetObj.nakshatraPada ?? (typeof planetObj.nakshatra === 'object' ? planetObj.nakshatra?.pada : null);
    if (rawPada !== null && rawPada !== undefined && rawPada !== '') {
      const p = Number(rawPada);
      if (Number.isInteger(p) && p >= 1 && p <= 4) {
        pada = p;
      }
    }

    return {
      nakshatraIndex: nak.index,
      nakshatraCode: nak.code,
      nakshatraEn: nak.en,
      nakshatraHi: nak.hi,
      nakshatraLord: nak.lord,
      nakshatraLordHi: PLANET_META[nak.lord].nameHi,
      pada,
      longitudeDeg: null
    };
  }

  // =========================================================================
  // 1. computeSookshmaDashas(pratyantardasha, targetDate = null) — Wave 9 F68
  // =========================================================================
  function computeSookshmaDashas(pratyantardasha, targetDate = null) {
    if (!pratyantardasha || typeof pratyantardasha !== 'object') {
      throw new Error('computeSookshmaDashas: pratyantardasha object with lord/planet, start, and end is required.');
    }

    const rawLord = pratyantardasha.lord ??
      pratyantardasha.planet ??
      pratyantardasha.lordCode ??
      pratyantardasha.planetCode ??
      pratyantardasha.lordHi;
    const pdLord = normalizePlanetCode(rawLord);
    if (!pdLord || !VIMSHOTTARI_ORDER.includes(pdLord)) {
      throw new Error(`computeSookshmaDashas: invalid Pratyantardasha lord "${rawLord}".`);
    }

    const rawStart = pratyantardasha.start ?? pratyantardasha.startUtc ?? pratyantardasha.startDate ?? pratyantardasha.startMs;
    const rawEnd = pratyantardasha.end ?? pratyantardasha.endUtc ?? pratyantardasha.endDate ?? pratyantardasha.endMs;

    const startMs = parseStrictDateMs(rawStart, 'pratyantardasha.start');
    const endMs = parseStrictDateMs(rawEnd, 'pratyantardasha.end');

    if (endMs <= startMs) {
      throw new Error('computeSookshmaDashas: pratyantardasha.end must be strictly after pratyantardasha.start.');
    }

    let evalTargetMs = null;
    if (targetDate !== null && targetDate !== undefined) {
      evalTargetMs = parseStrictDateMs(targetDate, 'targetDate');
    }

    const pdDurationMs = endMs - startMs;
    const startIdx = VIMSHOTTARI_ORDER.indexOf(pdLord);

    const sookshmas = [];
    let activeSookshma = null;
    let cursorMs = startMs;

    for (let i = 0; i < 9; i++) {
      const lord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const years = VIMSHOTTARI_YEARS[lord];
      const durationMs = (pdDurationMs * years) / 120;
      const skStartMs = cursorMs;
      const skEndMs = (i === 8) ? endMs : (skStartMs + durationMs);
      const durationDays = roundTo((skEndMs - skStartMs) / MS_PER_DAY, 3);

      let isActive = false;
      if (evalTargetMs !== null) {
        isActive = (i === 8)
          ? (evalTargetMs >= skStartMs && evalTargetMs <= skEndMs)
          : (evalTargetMs >= skStartMs && evalTargetMs < skEndMs);
      }

      const item = {
        lord,
        lordEn: PLANET_META[lord].nameEn,
        lordHi: PLANET_META[lord].nameHi,
        lordShortHi: PLANET_META[lord].shortHi,
        vimshottariYears: years,
        start: new Date(skStartMs).toISOString(),
        end: new Date(skEndMs).toISOString(),
        startDate: toIsoDate(skStartMs),
        endDate: toIsoDate(skEndMs),
        durationDays,
        isActive
      };

      if (isActive && !activeSookshma) {
        activeSookshma = item;
      }

      sookshmas.push(item);
      cursorMs = skEndMs;
    }

    return {
      pdLord,
      pdLordEn: PLANET_META[pdLord].nameEn,
      pdLordHi: PLANET_META[pdLord].nameHi,
      start: new Date(startMs).toISOString(),
      end: new Date(endMs).toISOString(),
      startDate: toIsoDate(startMs),
      endDate: toIsoDate(endMs),
      durationDays: roundTo(pdDurationMs / MS_PER_DAY, 3),
      targetDate: evalTargetMs !== null ? new Date(evalTargetMs).toISOString() : null,
      sookshmas,
      activeSookshma,
      cautionNoteHi: 'सूक्ष्म दशा केवल सूक्ष्म समय-संवेदनशीलता का संकेत देती है; बिना प्रबल महादशा, अन्तर्दशा व गोचर पुष्टि के किसी निश्चित घटना की तिथि का अनुमान न लगाएँ।'
    };
  }

  // =========================================================================
  // 2. analyzeTransitNakshatras(chart, gocharData) — Wave 10 F78
  // =========================================================================
  function extractGocharPlanets(gocharData) {
    if (!gocharData || typeof gocharData !== 'object') return null;
    if (gocharData.planets && typeof gocharData.planets === 'object') {
      return gocharData.planets;
    }
    if (gocharData.transitChart && gocharData.transitChart.planets && typeof gocharData.transitChart.planets === 'object') {
      return gocharData.transitChart.planets;
    }
    return null;
  }

  function analyzeTransitNakshatras(chart, gocharData) {
    if (!chart || typeof chart !== 'object' || !chart.planets || !chart.planets.Mo) {
      throw new Error('analyzeTransitNakshatras: valid chart with chart.planets.Mo is required.');
    }

    const natalMoonInfo = resolveNakshatraAndPada(chart.planets.Mo);
    if (!natalMoonInfo) {
      throw new Error('analyzeTransitNakshatras: could not resolve Natal Moon Nakshatra from chart.planets.Mo (provide nakshatra or longitudeDeg).');
    }

    const rawTransitPlanets = extractGocharPlanets(gocharData);
    if (!rawTransitPlanets) {
      throw new Error('analyzeTransitNakshatras: valid gocharData.planets object is required.');
    }

    const transits = [];
    const byPlanet = {};
    const supportivePlanets = [];
    const sensitiveCautionaryPlanets = [];
    const janmaNeutralPlanets = [];

    for (const [rawKey, planetData] of Object.entries(rawTransitPlanets)) {
      const planetCode = normalizePlanetCode(planetData?.planetCode || planetData?.code || rawKey);
      if (!planetCode) continue; // Skip Asc or non-planet keys

      const transitNak = resolveNakshatraAndPada(planetData);
      if (!transitNak) continue;

      const countFromNatalMoon = ((transitNak.nakshatraIndex - natalMoonInfo.nakshatraIndex + 27) % 27) + 1;
      const taraNumber = ((countFromNatalMoon - 1) % 9) + 1;
      const paryaya = Math.floor((countFromNatalMoon - 1) / 9) + 1;
      const paryayaHi = paryaya === 1 ? 'प्रथम पर्याय (जन्म)' : (paryaya === 2 ? 'द्वितीय पर्याय (अनुजन्म)' : 'तृतीय पर्याय (त्रिजन्म)');
      const tara = TARA_BALA_TABLE[taraNumber];
      const pMeta = PLANET_META[planetCode];

      const padaTextHi = transitNak.pada !== null ? ` चरण ${transitNak.pada}` : '';
      const explanationHi = `गोचर ${pMeta.nameHi} वर्तमान में ${transitNak.nakshatraHi} नक्षत्र${padaTextHi} (स्वामी: ${transitNak.nakshatraLordHi}) में संचरण कर रहे हैं, जो जन्म नक्षत्र ${natalMoonInfo.nakshatraHi} से ${countFromNatalMoon}वाँ नक्षत्र है — ${tara.nameHi} (${tara.number}, ${paryayaHi})। श्रेणी: ${tara.classificationHi}। ${tara.effectHi}`;

      const entry = {
        planet: planetCode,
        planetEn: pMeta.nameEn,
        planetHi: pMeta.nameHi,
        retrograde: Boolean(planetData?.retrograde),
        longitudeDeg: transitNak.longitudeDeg,
        nakshatraIndex: transitNak.nakshatraIndex,
        nakshatraCode: transitNak.nakshatraCode,
        nakshatraEn: transitNak.nakshatraEn,
        nakshatraHi: transitNak.nakshatraHi,
        nakshatraLord: transitNak.nakshatraLord,
        nakshatraLordHi: transitNak.nakshatraLordHi,
        pada: transitNak.pada,
        countFromNatalMoon,
        paryaya,
        paryayaHi,
        taraNumber: tara.number,
        taraName: tara.nameEn,
        taraNameHi: tara.nameHi,
        classification: tara.classification,
        classificationHi: tara.classificationHi,
        explanationHi
      };

      transits.push(entry);
      byPlanet[planetCode] = entry;

      if (tara.classification === 'Supportive') {
        supportivePlanets.push(planetCode);
      } else if (tara.classification === 'Sensitive/Cautionary') {
        sensitiveCautionaryPlanets.push(planetCode);
      } else {
        janmaNeutralPlanets.push(planetCode);
      }
    }

    const summaryHi = transits.length > 0
      ? `जन्म नक्षत्र ${natalMoonInfo.nakshatraHi} से कुल ${transits.length} गोचर ग्रहों का तारा बल विश्लेषण: ${supportivePlanets.length} सहायक (Supportive), ${sensitiveCautionaryPlanets.length} संवेदनशील/सावधानी (Sensitive/Cautionary), और ${janmaNeutralPlanets.length} जन्म/मध्यम (Janma/Neutral)।`
      : 'गोचर ग्रहों का नक्षत्र डेटा उपलब्ध नहीं हो सका।';

    return {
      natalMoon: natalMoonInfo,
      date: gocharData?.date || gocharData?.asOfDate || null,
      transits,
      byPlanet,
      summary: {
        totalAnalyzed: transits.length,
        supportiveCount: supportivePlanets.length,
        sensitiveCautionaryCount: sensitiveCautionaryPlanets.length,
        janmaNeutralCount: janmaNeutralPlanets.length,
        supportivePlanets,
        sensitiveCautionaryPlanets,
        janmaNeutralPlanets,
        summaryHi
      }
    };
  }

  return {
    version: '1.0.0',
    VIMSHOTTARI_ORDER,
    VIMSHOTTARI_YEARS,
    NAKSHATRAS,
    TARA_BALA_TABLE,
    computeSookshmaDashas,
    analyzeTransitNakshatras
  };
});
