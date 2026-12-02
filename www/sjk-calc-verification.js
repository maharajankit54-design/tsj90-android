'use strict';

/**
 * Shreeji Jyotish Kendra — Calculation Verification, BTR Explorer & Parashara Light 9.0 Comparator
 * Zero-dependency UMD module (Browser window.SjkCalcVerification + Node CommonJS module.exports).
 * Strictly read-only: NEVER mutates input chart or birth record objects.
 */
(function attachSjkCalcVerification(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkCalcVerification = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createSjkCalcVerification() {
  const MODULE_VERSION = '1.0.0';
  const SIDEREAL_DEG_PER_MIN = 360 / 1436.0681755; // ~0.2506844773 deg/min (Earth sidereal rotation)

  const RASHIS = [
    { num: 1,  code: 'ARIES',       en: 'Aries',       hi: 'मेष',     abbr: 'Ar', lord: 'Ma' },
    { num: 2,  code: 'TAURUS',      en: 'Taurus',      hi: 'वृषभ',    abbr: 'Ta', lord: 'Ve' },
    { num: 3,  code: 'GEMINI',      en: 'Gemini',      hi: 'मिथुन',   abbr: 'Ge', lord: 'Me' },
    { num: 4,  code: 'CANCER',      en: 'Cancer',      hi: 'कर्क',    abbr: 'Cn', lord: 'Mo' },
    { num: 5,  code: 'LEO',         en: 'Leo',         hi: 'सिंह',    abbr: 'Le', lord: 'Su' },
    { num: 6,  code: 'VIRGO',       en: 'Virgo',       hi: 'कन्या',   abbr: 'Vi', lord: 'Me' },
    { num: 7,  code: 'LIBRA',       en: 'Libra',       hi: 'तुला',    abbr: 'Li', lord: 'Ve' },
    { num: 8,  code: 'SCORPIO',     en: 'Scorpio',     hi: 'वृश्चिक', abbr: 'Sc', lord: 'Ma' },
    { num: 9,  code: 'SAGITTARIUS', en: 'Sagittarius', hi: 'धनु',     abbr: 'Sg', lord: 'Ju' },
    { num: 10, code: 'CAPRICORN',   en: 'Capricorn',   hi: 'मकर',     abbr: 'Cp', lord: 'Sa' },
    { num: 11, code: 'AQUARIUS',    en: 'Aquarius',    hi: 'कुम्भ',   abbr: 'Aq', lord: 'Sa' },
    { num: 12, code: 'PISCES',      en: 'Pisces',      hi: 'मीन',     abbr: 'Pi', lord: 'Ju' }
  ];

  const NAKSHATRAS = [
    { num: 1,  code: 'ASHWINI',          en: 'Ashwini',          hi: 'अश्विनी',       lord: 'Ke' },
    { num: 2,  code: 'BHARANI',          en: 'Bharani',          hi: 'भरणी',          lord: 'Ve' },
    { num: 3,  code: 'KRITTIKA',         en: 'Krittika',         hi: 'कृत्तिका',      lord: 'Su' },
    { num: 4,  code: 'ROHINI',           en: 'Rohini',           hi: 'रोहिणी',        lord: 'Mo' },
    { num: 5,  code: 'MRIGASHIRA',       en: 'Mrigashira',       hi: 'मृगशिरा',       lord: 'Ma' },
    { num: 6,  code: 'ARDRA',            en: 'Ardra',            hi: 'आर्द्रा',       lord: 'Ra' },
    { num: 7,  code: 'PUNARVASU',        en: 'Punarvasu',        hi: 'पुनर्वसु',      lord: 'Ju' },
    { num: 8,  code: 'PUSHYA',           en: 'Pushya',           hi: 'पुष्य',         lord: 'Sa' },
    { num: 9,  code: 'ASHLESHA',         en: 'Ashlesha',         hi: 'आश्लेषा',       lord: 'Me' },
    { num: 10, code: 'MAGHA',            en: 'Magha',            hi: 'मघा',           lord: 'Ke' },
    { num: 11, code: 'PURVA_PHALGUNI',   en: 'Purva Phalguni',   hi: 'पूर्वाफाल्गुनी', lord: 'Ve' },
    { num: 12, code: 'UTTARA_PHALGUNI',  en: 'Uttara Phalguni',  hi: 'उत्तराफाल्गुनी', lord: 'Su' },
    { num: 13, code: 'HASTA',            en: 'Hasta',            hi: 'हस्त',          lord: 'Mo' },
    { num: 14, code: 'CHITRA',           en: 'Chitra',           hi: 'चित्रा',        lord: 'Ma' },
    { num: 15, code: 'SWATI',            en: 'Swati',            hi: 'स्वाती',        lord: 'Ra' },
    { num: 16, code: 'VISHAKHA',         en: 'Vishakha',         hi: 'विशाखा',        lord: 'Ju' },
    { num: 17, code: 'ANURADHA',         en: 'Anuradha',         hi: 'अनुराधा',       lord: 'Sa' },
    { num: 18, code: 'JYESHTHA',         en: 'Jyeshtha',         hi: 'ज्येष्ठा',      lord: 'Me' },
    { num: 19, code: 'MULA',             en: 'Mula',             hi: 'मूल',           lord: 'Ke' },
    { num: 20, code: 'PURVA_ASHADHA',    en: 'Purva Ashadha',    hi: 'पूर्वाषाढा',    lord: 'Ve' },
    { num: 21, code: 'UTTARA_ASHADHA',   en: 'Uttara Ashadha',   hi: 'उत्तराषाढा',    lord: 'Su' },
    { num: 22, code: 'SHRAVANA',         en: 'Shravana',         hi: 'श्रवण',         lord: 'Mo' },
    { num: 23, code: 'DHANISHTA',        en: 'Dhanishta',        hi: 'धनिष्ठा',       lord: 'Ma' },
    { num: 24, code: 'SHATABHISHA',      en: 'Shatabhisha',      hi: 'शतभिषा',        lord: 'Ra' },
    { num: 25, code: 'PURVA_BHADRAPADA', en: 'Purva Bhadrapada', hi: 'पूर्वभाद्रपद',  lord: 'Ju' },
    { num: 26, code: 'UTTARA_BHADRAPADA',en: 'Uttara Bhadrapada',hi: 'उत्तरभाद्रपद',  lord: 'Sa' },
    { num: 27, code: 'REVATI',           en: 'Revati',           hi: 'रेवती',         lord: 'Me' }
  ];

  const PLANET_META = {
    Asc: { code: 'Asc', en: 'Ascendant', hi: 'लग्न' },
    Su:  { code: 'Su',  en: 'Sun',       hi: 'सूर्य' },
    Mo:  { code: 'Mo',  en: 'Moon',      hi: 'चन्द्र' },
    Ma:  { code: 'Ma',  en: 'Mars',      hi: 'मंगल' },
    Me:  { code: 'Me',  en: 'Mercury',   hi: 'बुध' },
    Ju:  { code: 'Ju',  en: 'Jupiter',   hi: 'गुरु' },
    Ve:  { code: 'Ve',  en: 'Venus',     hi: 'शुक्र' },
    Sa:  { code: 'Sa',  en: 'Saturn',    hi: 'शनि' },
    Ra:  { code: 'Ra',  en: 'Rahu',      hi: 'राहु' },
    Ke:  { code: 'Ke',  en: 'Ketu',      hi: 'केतु' }
  };

  const PLANET_ORDER_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_ORDER_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const BTR_VARGAS = ['D1', 'D9', 'D10', 'D7', 'D12', 'D60'];

  const VARGA_META = {
    D1:  { code: 'D1',  en: 'Rashi (Lagna)',   hi: 'लग्न (D1)',      divisions: 1,  spanDeg: 30 },
    D7:  { code: 'D7',  en: 'Saptamsha',       hi: 'सप्तांश (D7)',   divisions: 7,  spanDeg: 30 / 7 },
    D9:  { code: 'D9',  en: 'Navamsha',        hi: 'नवांश (D9)',     divisions: 9,  spanDeg: 30 / 9 },
    D10: { code: 'D10', en: 'Dashamsha',       hi: 'दशमांश (D10)',   divisions: 10, spanDeg: 3 },
    D12: { code: 'D12', en: 'Dwadashamsha',    hi: 'द्वादशांश (D12)',divisions: 12, spanDeg: 2.5 },
    D60: { code: 'D60', en: 'Shashtiamsha',    hi: 'षष्ट्यंश (D60)', divisions: 60, spanDeg: 0.5 }
  };

  const AYANAMSHA_LABELS = {
    true_citra:    { en: 'True Chitrapaksha (PL 9.0 Default)', hi: 'शुद्ध चित्रपक्षीय (True Citra)' },
    lahiri:        { en: 'Lahiri (Chitrapaksha)',              hi: 'लहरी (Lahiri)' },
    raman:         { en: 'B.V. Raman',                         hi: 'बी.वी. रमन (Raman)' },
    kp:            { en: 'Krishnamurti (KP)',                  hi: 'कृष्णमूर्ति (KP)' },
    yukteshwar:    { en: 'Sri Yukteshwar',                     hi: 'श्री युक्तेश्वर' },
    fagan_bradley: { en: 'Fagan-Bradley',                      hi: 'फैगन-ब्रैडली' }
  };

  const HOUSE_SYSTEM_LABELS = {
    whole_sign: { en: 'Whole Sign (Parashari)', hi: 'पूर्ण राशि (Whole Sign)' },
    equal:      { en: 'Equal House',            hi: 'सम भाव (Equal)' },
    placidus:   { en: 'Placidus',               hi: 'प्लैसिडस (Placidus)' },
    koch:       { en: 'Koch',                   hi: 'कोच (Koch)' },
    sripati:    { en: 'Sripati Bhava',          hi: 'श्रीपति भाव' }
  };

  const ACCURACY_LABELS = {
    exact:           { en: 'Exact / Recorded to Second', hi: 'सटीक (सेकंड सहित)', defaultUncertainty: 0 },
    hospital_record: { en: 'Hospital Birth Record',      hi: 'अस्पताल रिकॉर्ड',   defaultUncertainty: 2 },
    supplied:        { en: 'Supplied Birth Time',        hi: 'प्रदत्त जन्म समय',   defaultUncertainty: 5 },
    approximate:     { en: 'Approximate / Family Memory',hi: 'अनुमानित समय',      defaultUncertainty: 15 },
    rectified:       { en: 'Rectified (BTR)',            hi: 'संशोधित समय (BTR)', defaultUncertainty: 1 },
    unknown:         { en: 'Unknown / Uncertain',        hi: 'अज्ञात / अनिश्चित', defaultUncertainty: 60 }
  };

  const DEFAULT_TOLERANCES = {
    longitudeDeg: 0.0167,    // ~1 arcminute (0°01'00")
    lagnaDeg: 0.05,          // ~3 arcminutes (sensitive to seconds/ayanamsa)
    dashaDays: 2,            // 365.2425 vs 365.25 solar year tolerance
    shadbalaRupas: 0.25,     // ~15 virupas (Hora/Yuddha/Ahargana differences)
    shadbalaVirupas: 15,
    bhavaBalaRupas: 0.35,    // ~21 virupas
    bhavaBalaVirupas: 21,
    savBindus: 0             // Exact integer match for classical BPHS SAV
  };

  // ---------------- Core Math & Formatting Utilities ----------------

  function norm360(deg) {
    const n = Number(deg);
    if (!Number.isFinite(n)) return 0;
    return ((n % 360) + 360) % 360;
  }

  function angularDiffDeg(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    if (d > 180) d = 360 - d;
    return d;
  }

  function signedAngularDiffDeg(target, base) {
    let d = norm360(target) - norm360(base);
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }

  function roundTo(val, decimals) {
    if (!Number.isFinite(val)) return null;
    const f = Math.pow(10, decimals);
    return Math.round(val * f) / f;
  }

  function formatDMS(degVal) {
    if (!Number.isFinite(degVal)) return '';
    const sign = degVal < 0 ? '-' : '';
    const d = Math.abs(degVal);
    let D = Math.floor(d);
    let rem = (d - D) * 60;
    let M = Math.floor(rem);
    let S = Math.round((rem - M) * 60);
    if (S === 60) { S = 0; M += 1; }
    if (M === 60) { M = 0; D += 1; }
    return `${sign}${String(D).padStart(2, '0')}°${String(M).padStart(2, '0')}'${String(S).padStart(2, '0')}"`;
  }

  function formatArcminDiff(degDiff) {
    if (!Number.isFinite(degDiff)) return '';
    const totalArcSec = Math.round(Math.abs(degDiff) * 3600);
    const deg = Math.floor(totalArcSec / 3600);
    const min = Math.floor((totalArcSec % 3600) / 60);
    const sec = totalArcSec % 60;
    return `${String(deg).padStart(2, '0')}°${String(min).padStart(2, '0')}'${String(sec).padStart(2, '0')}"`;
  }

  function getRashiByNum(signNum) {
    const idx = ((Math.floor(Number(signNum)) - 1) % 12 + 12) % 12;
    return RASHIS[idx];
  }

  /**
   * Deterministic 64-bit dual FNV-1a hash (zero dependencies, browser+Node identical)
   */
  function deterministicHash64(str) {
    let h1 = 0x811c9dc5 >>> 0;
    let h2 = 0x9e3779b9 >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (ch + (i & 0xff));
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  /**
   * Exact Parashari Shodashvarga sign calculator (matches vedic-engine.js calcVargaSign)
   */
  function calcVargaSign(signNum, degInSign, vargaCode) {
    const s0 = ((Math.floor(signNum) - 1) % 12 + 12) % 12;
    const s1 = s0 + 1;
    const isOdd = (s1 % 2 === 1);
    const d = Math.max(0, Math.min(29.999999999, Number(degInSign) || 0));

    switch (vargaCode) {
      case 'D1': return s1;
      case 'D2': {
        const firstHalf = d < 15;
        return isOdd ? (firstHalf ? 5 : 4) : (firstHalf ? 4 : 5);
      }
      case 'D3': return ((s0 + Math.floor(d / 10) * 4) % 12) + 1;
      case 'D4': return ((s0 + Math.floor(d / 7.5) * 3) % 12) + 1;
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
      case 'D12': return ((s0 + Math.floor(d / 2.5)) % 12) + 1;
      case 'D60': return ((s0 + Math.floor(d / 0.5)) % 12) + 1;
      default: return s1;
    }
  }

  function getVargaSignFromLon(longitudeDeg, vargaCode) {
    const lon = norm360(longitudeDeg);
    const signNum = Math.floor(lon / 30) + 1;
    const degInSign = lon - (signNum - 1) * 30;
    return calcVargaSign(signNum, degInSign, vargaCode);
  }

  // ---------------- 1. Active Calculation Settings ----------------

  function getActiveCalculationSettings(rec, chart) {
    const r = rec && typeof rec === 'object' ? rec : {};
    const c = chart && typeof chart === 'object' ? chart : {};
    const meta = c.meta && typeof c.meta === 'object' ? c.meta : {};

    const ayanCode = String(meta.ayanamsaCode || r.ayanamsaCode || r.ayanamsa || r.default_ayanamsa || 'true_citra').toLowerCase();
    const ayanInfo = AYANAMSHA_LABELS[ayanCode] || { en: ayanCode, hi: ayanCode };
    const ayanVal = Number.isFinite(Number(meta.ayanamsaValue)) ? Number(meta.ayanamsaValue) : null;

    const houseCode = String(meta.houseSystem || r.houseSystem || r.house_system || 'whole_sign').toLowerCase();
    const houseInfo = HOUSE_SYSTEM_LABELS[houseCode] || { en: houseCode, hi: houseCode };

    const nodeCode = String(meta.nodeMode || r.nodeMode || r.nodeType || r.node_mode || 'true').toLowerCase() === 'mean' ? 'mean' : 'true';
    const zodiacCode = String(meta.zodiacMode || r.zodiacMode || r.zodiac_mode || 'sidereal').toLowerCase() === 'tropical' ? 'tropical' : 'sidereal';

    const rawStyle = String(r.chartStyle || r.chart_style || meta.chartStyle || 'north').toLowerCase();
    const chartStyle = (rawStyle === 'south' || rawStyle === 'east') ? rawStyle : 'north';

    const latRaw = meta.latitude ?? r.latitude ?? r.lat;
    const lonRaw = meta.longitude ?? r.longitude ?? r.lon ?? r.lng;
    const lat = Number.isFinite(Number(latRaw)) ? Number(latRaw) : null;
    const lon = Number.isFinite(Number(lonRaw)) ? Number(lonRaw) : null;
    const tz = String(meta.timezone || r.timezone || r.tz || 'Asia/Kolkata');

    const birthDate = String(meta.birthDate || r.birthDate || r.birth_date || r.dob || '');
    const birthTime = String(meta.birthTime || r.birthTime || r.birth_time || r.tob || '');
    const utcIso = meta.utcIso || r.utcIso || null;
    const julianDayUt = Number.isFinite(Number(meta.julianDayUt)) ? Number(meta.julianDayUt) : null;

    const accCodeRaw = String(r.birthTimeAccuracy || r.birth_time_accuracy || r.timeAccuracy || meta.birthTimeAccuracy || 'supplied').toLowerCase();
    const accInfo = ACCURACY_LABELS[accCodeRaw] || ACCURACY_LABELS.supplied;
    const explicitUnc = r.uncertaintyMinutes ?? r.uncertainty_minutes ?? r.birthTimeUncertaintyMinutes ?? meta.uncertaintyMinutes;
    const uncertaintyMinutes = Number.isFinite(Number(explicitUnc)) && Number(explicitUnc) >= 0
      ? Number(explicitUnc)
      : accInfo.defaultUncertainty;

    const engineName = meta.engineName || 'astro-ankit-swisseph-wasm';
    const engineVersion = meta.engineVersion || '4.0.0';

    const canonicalPayload = [
      engineName,
      engineVersion,
      birthDate,
      birthTime,
      tz,
      lat !== null ? lat.toFixed(6) : 'null',
      lon !== null ? lon.toFixed(6) : 'null',
      zodiacCode,
      ayanCode,
      nodeCode,
      houseCode
    ].join('|');

    const reproducibilityHash = `sjk-${deterministicHash64(canonicalPayload)}`;

    return {
      ayanamsha: {
        code: ayanCode,
        labelEn: ayanInfo.en,
        labelHi: ayanInfo.hi,
        valueDeg: ayanVal !== null ? roundTo(ayanVal, 6) : null,
        dms: meta.ayanamsaDms || (ayanVal !== null ? formatDMS(ayanVal) : '')
      },
      houseSystem: {
        code: houseCode,
        labelEn: houseInfo.en,
        labelHi: houseInfo.hi
      },
      nodeType: {
        code: nodeCode,
        labelEn: nodeCode === 'mean' ? 'Mean Node' : 'True Node',
        labelHi: nodeCode === 'mean' ? 'मध्यम राहु-केतु (Mean)' : 'स्पष्ट राहु-केतु (True)'
      },
      zodiacMode: {
        code: zodiacCode,
        labelEn: zodiacCode === 'tropical' ? 'Tropical' : 'Sidereal (Nirayana)',
        labelHi: zodiacCode === 'tropical' ? 'सायन (Tropical)' : 'निरयन (Sidereal)'
      },
      chartStyle,
      lat,
      lon,
      tz,
      latitude: lat,
      longitude: lon,
      timezone: tz,
      birthDate,
      birthTime,
      place: r.place || r.birthPlace || r.birth_place || meta.place || '',
      utcIso,
      julianDayUt,
      birthTimeAccuracy: accCodeRaw in ACCURACY_LABELS ? accCodeRaw : 'supplied',
      birthTimeAccuracyEn: accInfo.en,
      birthTimeAccuracyHi: accInfo.hi,
      uncertaintyMinutes,
      engine: {
        name: engineName,
        version: engineVersion
      },
      reproducibilityHash
    };
  }

  // ---------------- 2. Controlled Birth Time Rectification (BTR) Explorer ----------------

  /**
   * Spherical astronomy tropical Ascendant (degrees 0..360) for accurate latitude-dependent
   * ascension speed (signs of short vs long ascension).
   */
  function sphericalTropAsc(jdUt, latDeg, lonDeg) {
    const d = jdUt - 2451545.0;
    const T = d / 36525.0;
    const gmst = norm360(280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - (T * T * T) / 38710000);
    const lst = norm360(gmst + lonDeg);
    const epsRad = (23.4392911 - 0.0130042 * T) * (Math.PI / 180);
    const r = lst * (Math.PI / 180);
    const clampedLat = Math.max(-65, Math.min(65, latDeg));
    const phi = clampedLat * (Math.PI / 180);
    const ascRad = Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(epsRad) + Math.tan(phi) * Math.sin(epsRad)));
    return norm360(ascRad * (180 / Math.PI));
  }

  function shiftLocalDateTime(birthDate, birthTime, offsetMinutes) {
    const dateParts = String(birthDate || '2000-01-01').split('-').map(Number);
    const timeParts = String(birthTime || '12:00:00').split(':').map(Number);
    const y = dateParts[0] || 2000;
    const m = dateParts[1] || 1;
    const d = dateParts[2] || 1;
    const hh = timeParts[0] || 0;
    const mm = timeParts[1] || 0;
    const ss = timeParts[2] || 0;

    const baseMs = Date.UTC(y, m - 1, d, hh, mm, ss);
    const shifted = new Date(baseMs + Math.round(offsetMinutes * 60000));
    const pY = shifted.getUTCFullYear();
    const pM = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const pD = String(shifted.getUTCDate()).padStart(2, '0');
    const pH = String(shifted.getUTCHours()).padStart(2, '0');
    const pMin = String(shifted.getUTCMinutes()).padStart(2, '0');
    const pSec = String(shifted.getUTCSeconds()).padStart(2, '0');
    return {
      date: `${pY}-${pM}-${pD}`,
      time: `${pH}:${pMin}:${pSec}`
    };
  }

  function exploreBirthTimeRectification(chart, options) {
    if (!chart || !chart.lagna || !Number.isFinite(Number(chart.lagna.longitudeDeg))) {
      throw new Error('exploreBirthTimeRectification: valid chart with lagna.longitudeDeg is required.');
    }

    const opts = options && typeof options === 'object' ? options : {};
    const stepMinutes = Math.max(0.25, Math.min(30, Number(opts.stepMinutes) || 2));
    const rangeMinutes = Math.max(stepMinutes, Math.min(120, Number(opts.rangeMinutes) || 12));

    const meta = chart.meta || {};
    const baseAscLon = norm360(chart.lagna.longitudeDeg);
    const jdUt = Number.isFinite(Number(meta.julianDayUt)) ? Number(meta.julianDayUt) : null;
    const lat = Number.isFinite(Number(meta.latitude)) ? Number(meta.latitude) : null;
    const lon = Number.isFinite(Number(meta.longitude)) ? Number(meta.longitude) : null;
    const hasSpherical = (jdUt !== null && lat !== null && lon !== null);
    const baseSphAsc = hasSpherical ? sphericalTropAsc(jdUt, lat, lon) : null;

    // Differential Ascendant model: exact 0.0000° error at offset = 0, latitude-accurate rate elsewhere
    const ascAtOffset = (offsetMin) => {
      if (offsetMin === 0) return baseAscLon;
      if (hasSpherical) {
        const sph = sphericalTropAsc(jdUt + offsetMin / 1440, lat, lon);
        const delta = signedAngularDiffDeg(sph, baseSphAsc);
        return norm360(baseAscLon + delta);
      }
      return norm360(baseAscLon + offsetMin * SIDEREAL_DEG_PER_MIN);
    };

    // Instantaneous ascension rate (deg/min) around supplied birth time
    const localRateDegPerMin = Math.abs(signedAngularDiffDeg(ascAtOffset(0.5), ascAtOffset(-0.5)));

    const suppliedSign = getRashiByNum(Math.floor(baseAscLon / 30) + 1);
    const suppliedDegInSign = baseAscLon - (suppliedSign.num - 1) * 30;
    const suppliedVargas = {};
    for (const vCode of BTR_VARGAS) {
      const sNum = getVargaSignFromLon(baseAscLon, vCode);
      const r = getRashiByNum(sNum);
      suppliedVargas[vCode] = { signNum: r.num, signCode: r.code, signEn: r.en, signHi: r.hi };
    }

    // Bisect exact minute offset where a given varga sign changes within [tA, tB]
    const bisectTransition = (vCode, tA, tB, signA) => {
      let lo = tA;
      let hi = tB;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        if (getVargaSignFromLon(ascAtOffset(mid), vCode) === signA) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return (lo + hi) / 2;
    };

    // Build cusp proximity analysis for each target varga
    const vargaProximity = {};
    const signChangeWindows = [];

    for (const vCode of BTR_VARGAS) {
      const vm = VARGA_META[vCode];
      const span = vm.spanDeg;
      const partIdx = Math.floor(suppliedDegInSign / span);
      const distToPrevCuspDeg = suppliedDegInSign - partIdx * span;
      const distToNextCuspDeg = (partIdx + 1) * span - suppliedDegInSign;
      const nearestCuspDeg = Math.min(distToPrevCuspDeg, distToNextCuspDeg);
      const estMinutesToPrev = localRateDegPerMin > 0 ? distToPrevCuspDeg / localRateDegPerMin : null;
      const estMinutesToNext = localRateDegPerMin > 0 ? distToNextCuspDeg / localRateDegPerMin : null;
      const nearestMinutes = Math.min(estMinutesToPrev ?? Infinity, estMinutesToNext ?? Infinity);

      // Scan finely across [-rangeMinutes, +rangeMinutes] to find all exact sign changes
      const scanStep = Math.min(0.5, stepMinutes / 2);
      const vChanges = [];
      let prevT = -rangeMinutes;
      let prevSign = getVargaSignFromLon(ascAtOffset(prevT), vCode);

      for (let t = -rangeMinutes + scanStep; t <= rangeMinutes + 1e-9; t += scanStep) {
        const curT = Math.min(t, rangeMinutes);
        const curSign = getVargaSignFromLon(ascAtOffset(curT), vCode);
        if (curSign !== prevSign) {
          const exactT = bisectTransition(vCode, prevT, curT, prevSign);
          const exactLon = ascAtOffset(exactT);
          const exactDegInSign = exactLon % 30;
          const shiftedDT = shiftLocalDateTime(meta.birthDate, meta.birthTime, exactT);
          const fromR = getRashiByNum(prevSign);
          const toR = getRashiByNum(curSign);
          const win = {
            varga: vCode,
            vargaHi: vm.hi,
            offsetMinutes: roundTo(exactT, 2),
            proposedBirthDate: shiftedDT.date,
            proposedBirthTime: shiftedDT.time,
            fromSignNum: fromR.num,
            fromSignEn: fromR.en,
            fromSignHi: fromR.hi,
            toSignNum: toR.num,
            toSignEn: toR.en,
            toSignHi: toR.hi,
            lagnaLongitudeDeg: roundTo(exactLon, 4),
            lagnaDms: formatDMS(exactDegInSign)
          };
          vChanges.push(win);
          signChangeWindows.push(win);
        }
        prevT = curT;
        prevSign = curSign;
      }

      const cuspThresholdMin = vCode === 'D60' ? 1.5 : 4.0;
      vargaProximity[vCode] = {
        varga: vCode,
        labelEn: vm.en,
        labelHi: vm.hi,
        spanDeg: roundTo(span, 4),
        suppliedSign: suppliedVargas[vCode],
        distToPrevCuspDeg: roundTo(distToPrevCuspDeg, 4),
        distToNextCuspDeg: roundTo(distToNextCuspDeg, 4),
        nearestCuspDeg: roundTo(nearestCuspDeg, 4),
        nearestCuspDms: formatDMS(nearestCuspDeg),
        estMinutesToPrevChange: roundTo(estMinutesToPrev, 2),
        estMinutesToNextChange: roundTo(estMinutesToNext, 2),
        nearestChangeMinutes: roundTo(nearestMinutes, 2),
        isNearCusp: nearestMinutes <= cuspThresholdMin,
        changesWithinRange: vChanges.length,
        changeWindows: vChanges
      };
    }

    // Sort all sign-change windows chronologically by offsetMinutes
    signChangeWindows.sort((a, b) => a.offsetMinutes - b.offsetMinutes || BTR_VARGAS.indexOf(a.varga) - BTR_VARGAS.indexOf(b.varga));

    // Build controlled grid steps from -rangeMinutes .. +rangeMinutes (guaranteed to include 0)
    const offsets = [];
    const halfCount = Math.round(rangeMinutes / stepMinutes);
    for (let k = -halfCount; k <= halfCount; k++) {
      offsets.push(roundTo(k * stepMinutes, 4));
    }
    if (!offsets.includes(0)) {
      offsets.push(0);
      offsets.sort((a, b) => a - b);
    }

    const steps = offsets.map((offsetMin) => {
      const isSupplied = offsetMin === 0;
      const newLon = ascAtOffset(offsetMin);
      const rashi = getRashiByNum(Math.floor(newLon / 30) + 1);
      const degInSign = newLon - (rashi.num - 1) * 30;
      const shiftedDT = shiftLocalDateTime(meta.birthDate, meta.birthTime, offsetMin);

      const vMap = {};
      const changedVargas = [];
      for (const vCode of BTR_VARGAS) {
        const sNum = getVargaSignFromLon(newLon, vCode);
        const vr = getRashiByNum(sNum);
        const changed = sNum !== suppliedVargas[vCode].signNum;
        if (changed) changedVargas.push(vCode);
        vMap[vCode] = {
          signNum: vr.num,
          signCode: vr.code,
          signEn: vr.en,
          signHi: vr.hi,
          changedFromSupplied: changed
        };
      }

      return {
        offsetMinutes: offsetMin,
        isSuppliedTime: isSupplied,
        timeRole: isSupplied ? 'supplied' : 'proposed_rectified',
        label: isSupplied ? 'Supplied (0 min)' : `${offsetMin > 0 ? '+' : ''}${offsetMin} min`,
        proposedBirthDate: shiftedDT.date,
        proposedBirthTime: shiftedDT.time,
        lagnaLongitudeDeg: roundTo(newLon, 4),
        lagnaSignNum: rashi.num,
        lagnaSignEn: rashi.en,
        lagnaSignHi: rashi.hi,
        lagnaDegInSign: roundTo(degInSign, 4),
        lagnaDms: formatDMS(degInSign),
        vargas: vMap,
        changedVargas
      };
    });

    const cuspWarningsHi = [];
    for (const vCode of BTR_VARGAS) {
      const vp = vargaProximity[vCode];
      if (vp.isNearCusp) {
        cuspWarningsHi.push(
          `${vp.labelHi} संधि के अत्यंत निकट है (निकटतम सीमा ${vp.nearestCuspDms}, लगभग ±${vp.nearestChangeMinutes} मिनट में राशि परिवर्तन संभव)।`
        );
      }
    }

    return {
      supplied: {
        birthDate: meta.birthDate || '',
        birthTime: meta.birthTime || '',
        timezone: meta.timezone || 'Asia/Kolkata',
        lagnaLongitudeDeg: roundTo(baseAscLon, 4),
        lagnaSignNum: suppliedSign.num,
        lagnaSignEn: suppliedSign.en,
        lagnaSignHi: suppliedSign.hi,
        lagnaDms: formatDMS(suppliedDegInSign),
        vargas: suppliedVargas
      },
      config: {
        stepMinutes,
        rangeMinutes,
        vargasAnalyzed: [...BTR_VARGAS],
        model: hasSpherical ? 'spherical_differential' : 'mean_sidereal_rate',
        localAscensionRateDegPerMin: roundTo(localRateDegPerMin, 5)
      },
      vargaProximity,
      signChangeWindows,
      steps,
      cuspWarningsHi,
      immutabilityGuarantee: 'Original supplied birth data and chart object were not modified; all non-zero offsets are exploratory rectification candidates only.'
    };
  }

  // ---------------- 3. Text / JSON Parser for Parashara Light 9.0 Reference Data ----------------

  const SIGN_TOKEN_MAP = (() => {
    const map = {};
    const aliases = [
      [1,  ['1', 'ar', 'ari', 'aries', 'mesh', 'mesha', 'मेष']],
      [2,  ['2', 'ta', 'tau', 'taurus', 'vrish', 'vrishabh', 'vrishabha', 'वृष', 'वृषभ']],
      [3,  ['3', 'ge', 'gem', 'gemini', 'mithun', 'mithuna', 'मिथुन']],
      [4,  ['4', 'cn', 'can', 'cancer', 'kark', 'karka', 'कर्क']],
      [5,  ['5', 'le', 'leo', 'simha', 'sinh', 'singh', 'सिंह']],
      [6,  ['6', 'vi', 'vir', 'virgo', 'kanya', 'कन्या']],
      [7,  ['7', 'li', 'lib', 'libra', 'tula', 'तुला']],
      [8,  ['8', 'sc', 'sco', 'scorpio', 'vrishchik', 'vrishchika', 'वृश्चिक']],
      [9,  ['9', 'sg', 'sag', 'sagittarius', 'dhanu', 'dhanus', 'धनु']],
      [10, ['10', 'cp', 'cap', 'capricorn', 'makar', 'makara', 'मकर']],
      [11, ['11', 'aq', 'aqu', 'aquarius', 'kumbh', 'kumbha', 'कुंभ', 'कुम्भ']],
      [12, ['12', 'pi', 'pis', 'pisces', 'meen', 'meena', 'मीन']]
    ];
    for (const [num, list] of aliases) {
      for (const a of list) map[a.toLowerCase()] = num;
    }
    return map;
  })();

  const PLANET_TOKEN_MAP = {
    asc: 'Asc', as: 'Asc', lg: 'Asc', lagna: 'Asc', ascendant: 'Asc', 'लग्न': 'Asc',
    su: 'Su', sun: 'Su', surya: 'Su', 'सूर्य': 'Su', 'सू': 'Su',
    mo: 'Mo', moon: 'Mo', chandra: 'Mo', 'चन्द्र': 'Mo', 'चंद्र': 'Mo', 'चं': 'Mo',
    ma: 'Ma', mars: 'Ma', mangal: 'Ma', mangala: 'Ma', kuja: 'Ma', 'मंगल': 'Ma', 'मं': 'Ma',
    me: 'Me', mer: 'Me', mercury: 'Me', budh: 'Me', budha: 'Me', 'बुध': 'Me', 'बु': 'Me',
    ju: 'Ju', jup: 'Ju', jupiter: 'Ju', guru: 'Ju', brihaspati: 'Ju', 'गुरु': 'Ju', 'बृहस्पति': 'Ju', 'गु': 'Ju',
    ve: 'Ve', ven: 'Ve', venus: 'Ve', shukra: 'Ve', 'शुक्र': 'Ve', 'शु': 'Ve',
    sa: 'Sa', sat: 'Sa', saturn: 'Sa', shani: 'Sa', 'शनि': 'Sa', 'श': 'Sa',
    ra: 'Ra', rah: 'Ra', rahu: 'Ra', 'राहु': 'Ra', 'रा': 'Ra',
    ke: 'Ke', ket: 'Ke', ketu: 'Ke', 'केतु': 'Ke', 'के': 'Ke'
  };

  const NAK_TOKEN_MAP = (() => {
    const map = {};
    for (const n of NAKSHATRAS) {
      map[n.code.toLowerCase()] = n.num;
      map[n.en.toLowerCase()] = n.num;
      map[n.en.toLowerCase().replace(/\s+/g, '')] = n.num;
      map[n.hi] = n.num;
      map[String(n.num)] = n.num;
    }
    // Common spelling variants in PL9 / Indian software
    const extras = {
      aswini: 1, krithika: 3, mrigasira: 5, mrigashirsha: 5, aridra: 6,
      aslesha: 9, pphalguni: 11, uphalguni: 12, 'p.phalguni': 11, 'u.phalguni': 12,
      swathi: 15, visakha: 16, moola: 19, pashadha: 20, uashadha: 21,
      'p.ashadha': 20, 'u.ashadha': 21, sravana: 22, dhanista: 23,
      satabhisha: 24, shatabhishek: 24, pbhadra: 25, ubhadra: 26,
      'p.bhadra': 25, 'u.bhadra': 26
    };
    for (const [k, v] of Object.entries(extras)) map[k] = v;
    return map;
  })();

  function normalizeSign(val) {
    if (val === null || val === undefined || val === '') return null;
    if (typeof val === 'number' && Number.isFinite(val)) {
      const n = Math.floor(val);
      return (n >= 1 && n <= 12) ? n : null;
    }
    const clean = String(val).trim().toLowerCase().replace(/[.,;:()]/g, '');
    return SIGN_TOKEN_MAP[clean] || null;
  }

  function normalizePlanet(val) {
    if (!val) return null;
    const clean = String(val).trim().toLowerCase().replace(/[.:()]/g, '');
    return PLANET_TOKEN_MAP[clean] || null;
  }

  function normalizeNakshatra(val) {
    if (val === null || val === undefined || val === '') return null;
    if (typeof val === 'number' && Number.isFinite(val)) {
      const n = Math.floor(val);
      return (n >= 1 && n <= 27) ? n : null;
    }
    const clean = String(val).trim().toLowerCase().replace(/\s+/g, ' ');
    return NAK_TOKEN_MAP[clean] || NAK_TOKEN_MAP[clean.replace(/\s+/g, '')] || null;
  }

  /**
   * Parse DMS or decimal degree string:
   *  - "14°25'12\"" or "14:25:12" or "14 25 12" -> 14.42
   *  - "14 Le 25'12\"" -> { signNum: 5, degInSign: 14.42, longitudeDeg: 134.42 }
   *  - "04-14-25-12" (PL9 signIdx 0..11 or signNum 1..12? Handled via explicit sign or decimal)
   */
  function parseDegreeExpression(text) {
    const s = String(text || '').trim();
    if (!s) return null;

    // Pattern A: PL9 style "14 Le 25'12\"" or "14 Leo 25 12" or "05 Cn 18'40\""
    const plStyle = /(\d{1,2})\s+([A-Za-z\u0900-\u097F]{2,15})\s+(\d{1,2})(?:['’:](\d{1,2}(?:\.\d+)?))?/;
    const mPl = plStyle.exec(s);
    if (mPl) {
      const signNum = normalizeSign(mPl[2]);
      if (signNum) {
        const d = Number(mPl[1]);
        const m = Number(mPl[3]);
        const sec = mPl[4] !== undefined ? Number(mPl[4]) : 0;
        const degInSign = d + m / 60 + sec / 3600;
        return { signNum, degInSign, longitudeDeg: norm360((signNum - 1) * 30 + degInSign) };
      }
    }

    // Pattern B: DMS "14°25'12\"" or "14:25:12"
    const dmsRe = /(\d{1,3})\s*[°d:]\s*(\d{1,2})\s*(?:['’m:]\s*(\d{1,2}(?:\.\d+)?)\s*["”s]?)?/;
    const mDms = dmsRe.exec(s);
    if (mDms) {
      const d = Number(mDms[1]);
      const m = Number(mDms[2]);
      const sec = mDms[3] !== undefined ? Number(mDms[3]) : 0;
      const deg = d + m / 60 + sec / 3600;
      return { signNum: null, degInSign: deg < 30 ? deg : (deg % 30), longitudeDeg: deg };
    }

    // Pattern C: Plain decimal number (e.g. 134.42 or 14.42)
    const decRe = /(?:^|[\s=:])(\d{1,3}(?:\.\d+)?)(?:°|\s|$|,)/;
    const mDec = decRe.exec(s);
    if (mDec) {
      const deg = Number(mDec[1]);
      return { signNum: null, degInSign: deg < 30 ? deg : (deg % 30), longitudeDeg: deg };
    }

    return null;
  }

  function parseParasharaLightText(rawText) {
    const result = {
      lagna: null,
      planets: {},
      d9: {},
      dashas: [],
      shadbala: {},
      bhavaBala: {},
      ashtakavargaSav: null,
      _meta: { format: 'text', parsedLines: 0, warnings: [] }
    };

    if (rawText === null || rawText === undefined) return result;
    if (typeof rawText === 'object') {
      return Object.assign(result, rawText, {
        _meta: { format: 'object', parsedLines: 1, warnings: [] }
      });
    }

    const trimmed = String(rawText).trim();
    if (!trimmed) return result;

    // Attempt JSON parse first
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return Object.assign(result, parsed, {
            _meta: { format: 'json', parsedLines: 1, warnings: [] }
          });
        }
      } catch (err) {
        result._meta.warnings.push(`JSON parse failed, falling back to text parser: ${err.message}`);
      }
    }

    const lines = trimmed.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    for (const line of lines) {
      // Skip comments or header separator lines
      if (/^(#|\/\/|---+|=+)/.test(line)) continue;

      // 1. SAV line: "SAV: 28, 31, 25, ..." or "Ashtakavarga SAV: ..."
      const savMatch = /^(?:ashtakavarga\s*)?sav\s*[:=]\s*(.+)$/i.exec(line);
      if (savMatch) {
        const nums = savMatch[1].match(/\d+/g)?.map(Number) || [];
        if (nums.length >= 12) {
          result.ashtakavargaSav = nums.slice(0, 12);
          result._meta.parsedLines++;
        } else {
          result._meta.warnings.push(`SAV line needs 12 integers, found ${nums.length}: "${line}"`);
        }
        continue;
      }

      // 2. Shadbala line: "Shadbala: Su=7.25, Mo=6.80" or "Shadbala Su 435.2"
      const sbMatch = /^shadbala\s*[:=]?\s*(.+)$/i.exec(line);
      if (sbMatch) {
        const pairs = sbMatch[1].split(/[,;]+/);
        let foundAny = false;
        for (const pair of pairs) {
          const m = /([A-Za-z\u0900-\u097F]+)\s*[:=\s]\s*(\d+(?:\.\d+)?)/.exec(pair.trim());
          if (m) {
            const pCode = normalizePlanet(m[1]);
            if (pCode && pCode !== 'Asc') {
              result.shadbala[pCode] = Number(m[2]);
              foundAny = true;
            }
          }
        }
        if (foundAny) result._meta.parsedLines++;
        continue;
      }

      // 3. Bhava Bala line: "BhavaBala: H1=8.12, H2=6.95" or "Bhava Bala 1: 480"
      const bbMatch = /^bhava\s*bala\s*[:=]?\s*(.+)$/i.exec(line);
      if (bbMatch) {
        const pairs = bbMatch[1].split(/[,;]+/);
        let foundAny = false;
        for (const pair of pairs) {
          const m = /H?(\d{1,2})\s*[:=\s]\s*(\d+(?:\.\d+)?)/i.exec(pair.trim());
          if (m) {
            const hNum = Number(m[1]);
            if (hNum >= 1 && hNum <= 12) {
              result.bhavaBala[hNum] = Number(m[2]);
              foundAny = true;
            }
          }
        }
        if (foundAny) result._meta.parsedLines++;
        continue;
      }

      // 4. D9 line: "D9: Asc=Aries, Su=Libra, Mo=Cancer" or "D9 Sun: Libra"
      const d9Match = /^(?:d9|navamsha|navamsa)\s*[:=]?\s*(.+)$/i.exec(line);
      if (d9Match) {
        const pairs = d9Match[1].split(/[,;]+/);
        let foundAny = false;
        for (const pair of pairs) {
          const m = /([A-Za-z\u0900-\u097F]+)\s*[:=\s]\s*([A-Za-z0-9\u0900-\u097F]+)/.exec(pair.trim());
          if (m) {
            const pCode = normalizePlanet(m[1]);
            const sNum = normalizeSign(m[2]);
            if (pCode && sNum) {
              result.d9[pCode] = sNum;
              foundAny = true;
            }
          }
        }
        if (foundAny) result._meta.parsedLines++;
        continue;
      }

      // 5. Dasha line: "Dasha: Ju 2024-03-15, Sa 2040-03-15" or "MD Ju: 2024-03-15" or "AD Ju-Sa: 2026-05-01"
      const dashaMatch = /^(?:dasha|md|mahadasha|ad|antardasha)\s*[:=]?\s*(.+)$/i.exec(line);
      if (dashaMatch) {
        const entries = dashaMatch[1].split(/[,;]+/);
        let foundAny = false;
        for (const entry of entries) {
          const m = /([A-Za-z\u0900-\u097F]+)(?:\s*[-/]\s*([A-Za-z\u0900-\u097F]+))?\s*[:=\s]\s*(\d{4}-\d{2}-\d{2}|\d{2}[-/]\d{2}[-/]\d{4})/.exec(entry.trim());
          if (m) {
            const mdLord = normalizePlanet(m[1]);
            const adLord = m[2] ? normalizePlanet(m[2]) : null;
            let isoDate = m[3];
            // Convert DD-MM-YYYY or DD/MM/YYYY to YYYY-MM-DD
            const dmy = /^(\d{2})[-/](\d{2})[-/](\d{4})$/.exec(isoDate);
            if (dmy) isoDate = `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
            if (mdLord) {
              result.dashas.push({
                level: adLord ? 'AD' : 'MD',
                lordCode: mdLord,
                adLordCode: adLord || undefined,
                startDate: isoDate
              });
              foundAny = true;
            }
          }
        }
        if (foundAny) result._meta.parsedLines++;
        continue;
      }

      // 6. Planet / Lagna degree row:
      //    e.g. "Asc: 14°25'12\" Leo H1 Magha-4 D9:Cancer"
      //    e.g. "Sun 22 Ar 10'05\" Bharani-3 H9"
      //    e.g. "Mo 125.432"
      const firstTokenMatch = /^([A-Za-z\u0900-\u097F]+)(?:\s*\([Rr]\)|\s+[Rr])?\s*[:=\s]\s*(.+)$/.exec(line);
      if (firstTokenMatch) {
        const pCode = normalizePlanet(firstTokenMatch[1]);
        if (pCode) {
          const rest = firstTokenMatch[2];
          const entry = {};

          // Extract inline D9:<Sign> before scanning signs
          let cleanedRest = rest;
          const inlineD9 = /\bD9\s*[:=]\s*([A-Za-z0-9\u0900-\u097F]+)/i.exec(cleanedRest);
          if (inlineD9) {
            const d9s = normalizeSign(inlineD9[1]);
            if (d9s) {
              entry.d9SignNum = d9s;
              result.d9[pCode] = d9s;
            }
            cleanedRest = cleanedRest.replace(inlineD9[0], ' ');
          }

          // Extract inline House: H4 or House 4
          const inlineHouse = /\b(?:H|House)\s*[:=]?\s*(\d{1,2})\b/i.exec(cleanedRest);
          if (inlineHouse) {
            const hNum = Number(inlineHouse[1]);
            if (hNum >= 1 && hNum <= 12) entry.houseNumber = hNum;
            cleanedRest = cleanedRest.replace(inlineHouse[0], ' ');
          }

          // Extract degree expression
          const degInfo = parseDegreeExpression(cleanedRest);
          if (degInfo) {
            if (degInfo.signNum) entry.signNum = degInfo.signNum;
            entry.longitudeDeg = degInfo.longitudeDeg;
            entry.degInSign = degInfo.degInSign;
          }

          // Scan remaining word tokens for Sign, Nakshatra, and Pada
          const tokens = cleanedRest.split(/[\s,|]+/).filter(Boolean);
          for (let i = 0; i < tokens.length; i++) {
            const tok = tokens[i];
            // Check Nakshatra-Pada like "Pushya-2" or "Rohini/3"
            const npMatch = /^([A-Za-z.\u0900-\u097F]+)[-/](\d)$/.exec(tok);
            if (npMatch) {
              const nakN = normalizeNakshatra(npMatch[1]);
              const padaN = Number(npMatch[2]);
              if (nakN) {
                entry.nakshatraNum = nakN;
                if (padaN >= 1 && padaN <= 4) entry.pada = padaN;
                continue;
              }
            }
            // Two-word Nakshatra like "Purva Phalguni"
            if (i + 1 < tokens.length) {
              const twoWordNak = normalizeNakshatra(`${tok} ${tokens[i + 1]}`);
              if (twoWordNak) {
                entry.nakshatraNum = twoWordNak;
                i++;
                continue;
              }
            }
            // Single-word Nakshatra
            const nakN = normalizeNakshatra(tok);
            if (nakN && !/^\d+$/.test(tok)) {
              entry.nakshatraNum = nakN;
              continue;
            }
            // Explicit Pada token: "Pada" followed by 1..4 or "P2"
            if (/^pada$/i.test(tok) && i + 1 < tokens.length && /^[1-4]$/.test(tokens[i + 1])) {
              entry.pada = Number(tokens[i + 1]);
              i++;
              continue;
            }
            if (/^p([1-4])$/i.test(tok)) {
              entry.pada = Number(tok[1]);
              continue;
            }
            // Sign token (skip pure numbers so we don't confuse degrees/padas with sign numbers)
            if (!entry.signNum && !/^\d+$/.test(tok)) {
              const sNum = normalizeSign(tok);
              if (sNum) entry.signNum = sNum;
            }
          }

          // Reconcile signNum + degInSign -> absolute 0..360 longitudeDeg
          if (entry.signNum && Number.isFinite(entry.degInSign) && entry.longitudeDeg < 30) {
            entry.longitudeDeg = norm360((entry.signNum - 1) * 30 + entry.degInSign);
          } else if (!entry.signNum && Number.isFinite(entry.longitudeDeg)) {
            const lon = norm360(entry.longitudeDeg);
            entry.longitudeDeg = lon;
            entry.signNum = Math.floor(lon / 30) + 1;
            entry.degInSign = lon - (entry.signNum - 1) * 30;
          }

          if (pCode === 'Asc') {
            result.lagna = entry;
          } else {
            result.planets[pCode] = entry;
          }
          result._meta.parsedLines++;
          continue;
        }
      }

      result._meta.warnings.push(`Unrecognized line skipped: "${line}"`);
    }

    return result;
  }

  // ---------------- 4. Parashara Light 9.0 Comparator ----------------

  function inferLikelyReasonHi(category, key, diffNum, context) {
    const absDiff = Number.isFinite(diffNum) ? Math.abs(diffNum) : null;
    switch (category) {
      case 'lagna':
      case 'longitude': {
        if (key === 'Ra' || key === 'Ke') {
          if (absDiff !== null && absDiff > 0.15 && absDiff < 2.5) {
            return 'संभावित कारण: स्पष्ट (True Node) बनाम मध्यम (Mean Node) राहु-केतु सेटिंग का अंतर।';
          }
        }
        if (key === 'Asc') {
          return 'संभावित कारण: जन्म समय के सेकंड, अक्षांश-देशांतर (Coordinates), या अयनांश (True Citra बनाम Lahiri) का अंतर।';
        }
        if (absDiff !== null && absDiff <= 0.1) {
          return 'संभावित कारण: अयनांश अंतर (True Citra बनाम Lahiri ~0°01\'–0°02\') या समय-क्षेत्र/सेकंड का सूक्ष्म अंतर।';
        }
        return 'संभावित कारण: अयनांश चुनाव, टाइम ज़ोन / DST ऑफ़सेट, या जन्म समय इनपुट का अंतर।';
      }
      case 'sign':
        return 'संभावित कारण: ग्रह या लग्न राशि-संधि (0°/30°) के निकट है, जिससे अयनांश या समय अंतर से राशि बदल गई।';
      case 'house':
        return 'संभावित कारण: भाव पद्धति अंतर — हमारा इंजन D1 ग्रह भाव में पूर्ण राशि (Whole Sign) उपयोग करता है, जबकि PL 9.0 में श्रीपति/समान भाव सक्रिय हो सकता है।';
      case 'nakshatra':
      case 'pada':
        return 'संभावित कारण: अंश नक्षत्र/चरण संधि के अत्यंत निकट है — अयनांश या समय के कुछ सेकंड का अंतर नक्षत्र/चरण बदल देता है।';
      case 'd9':
        return 'संभावित कारण: ग्रह/लग्न नवांश संधि (3°20\' सीमा) के निकट है — अयनांश या जन्म समय के कुछ सेकंड का अंतर D9 राशि बदल देता है।';
      case 'dasha': {
        if (absDiff !== null && absDiff <= 5) {
          return 'संभावित कारण: वर्ष लंबाई अंतर (हमारा 365.2425 दिन बनाम PL 9.0 का 365.25 दिन) अथवा चन्द्र अंश में सूक्ष्म अंतर।';
        }
        return 'संभावित कारण: 360-दिन सावन वर्ष बनाम सौर वर्ष (365.25/365.2425) सेटिंग, या चन्द्र नक्षत्र/अयनांश का अंतर।';
      }
      case 'shadbala':
        return 'संभावित कारण: होरा गणना (समान 60-मिनट बनाम असमान सूर्योदय होरा), ग्रह-युद्ध बल (Yuddha Bala), केंद्रादि भाव पद्धति, या अहर्गण परंपरा का अंतर।';
      case 'bhavaBala':
        return 'संभावित कारण: भावाधिपति षड्बल अंतर या बुध की नैसर्गिक शुभता/दृष्टि व श्रीपति मध्य-बिंदु परंपरा का अंतर।';
      case 'ashtakavargaSav':
        return 'संभावित कारण: लग्न या किसी ग्रह के राशि-संधि पर होने से राशि परिवर्तन, या PL 9.0 में वराहमिहिर बनाम पराशर अष्टकवर्ग विकल्प।';
      default:
        return context || 'गणना परंपरा या इनपुट सेटिंग का अंतर।';
    }
  }

  function compareWithParasharaLight(ourChart, refDataInput, tolerancesInput) {
    const tol = Object.assign({}, DEFAULT_TOLERANCES, tolerancesInput || {});
    const refData = (typeof refDataInput === 'string') ? parseParasharaLightText(refDataInput) : (refDataInput || {});
    const chart = ourChart && typeof ourChart === 'object' ? ourChart : {};
    const items = [];

    const pushItem = (category, key, itemLabel, reference, ours, diff, tolerance, status, likelyReasonHi) => {
      items.push({
        category,
        key,
        item: itemLabel,
        reference,
        ours,
        diff,
        tolerance,
        status,
        likelyReasonHi: status === 'PASS' ? '' : (likelyReasonHi || '')
      });
    };

    // Helper for comparing a single body (Asc or planet)
    const compareBody = (code, ourBody, refBody) => {
      if (!refBody || typeof refBody !== 'object') return;
      const meta = PLANET_META[code] || { en: code, hi: code };
      const isAsc = code === 'Asc';

      // 1. Longitude
      if (Number.isFinite(Number(refBody.longitudeDeg))) {
        const refLon = norm360(refBody.longitudeDeg);
        const tolDeg = isAsc ? tol.lagnaDeg : tol.longitudeDeg;
        if (ourBody && Number.isFinite(Number(ourBody.longitudeDeg))) {
          const ourLon = norm360(ourBody.longitudeDeg);
          const diff = angularDiffDeg(ourLon, refLon);
          const pass = diff <= tolDeg;
          pushItem(
            isAsc ? 'lagna' : 'longitude',
            code,
            `${meta.en} (${meta.hi}) Longitude`,
            `${roundTo(refLon, 4)}° (${formatDMS(refLon % 30)})`,
            `${roundTo(ourLon, 4)}° (${formatDMS(ourLon % 30)})`,
            `${roundTo(diff, 4)}° (${formatArcminDiff(diff)})`,
            `±${roundTo(tolDeg, 4)}° (${formatArcminDiff(tolDeg)})`,
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi(isAsc ? 'lagna' : 'longitude', code, diff)
          );
        } else {
          pushItem(isAsc ? 'lagna' : 'longitude', code, `${meta.en} (${meta.hi}) Longitude`, roundTo(refLon, 4), null, null, `±${tolDeg}°`, 'UNAVAILABLE', 'हमारे चार्ट में इस ग्रह का अंश उपलब्ध नहीं है।');
        }
      }

      // 2. D1 Sign
      const refSign = normalizeSign(refBody.signNum ?? refBody.sign ?? refBody.signCode ?? refBody.signEn);
      if (refSign) {
        const refR = getRashiByNum(refSign);
        if (ourBody && Number.isFinite(Number(ourBody.signNum))) {
          const ourR = getRashiByNum(ourBody.signNum);
          const pass = ourR.num === refR.num;
          pushItem(
            'sign',
            code,
            `${meta.en} (${meta.hi}) Sign`,
            `${refR.en} (${refR.hi})`,
            `${ourR.en} (${ourR.hi})`,
            pass ? '0 signs' : `${Math.min(Math.abs(ourR.num - refR.num), 12 - Math.abs(ourR.num - refR.num))} sign(s)`,
            'Exact',
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('sign', code, 1)
          );
        } else {
          pushItem('sign', code, `${meta.en} (${meta.hi}) Sign`, `${refR.en} (${refR.hi})`, null, null, 'Exact', 'UNAVAILABLE', 'हमारे चार्ट में राशि उपलब्ध नहीं है।');
        }
      }

      // 3. House
      const refHouse = Number.isFinite(Number(refBody.houseNumber ?? refBody.house)) ? Number(refBody.houseNumber ?? refBody.house) : null;
      if (refHouse !== null && refHouse >= 1 && refHouse <= 12) {
        if (ourBody && Number.isFinite(Number(ourBody.houseNumber))) {
          const ourH = Number(ourBody.houseNumber);
          const pass = ourH === refHouse;
          pushItem(
            'house',
            code,
            `${meta.en} (${meta.hi}) House`,
            `H${refHouse}`,
            `H${ourH}`,
            pass ? '0' : `${ourH - refHouse}`,
            'Exact',
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('house', code, ourH - refHouse)
          );
        } else {
          pushItem('house', code, `${meta.en} (${meta.hi}) House`, `H${refHouse}`, null, null, 'Exact', 'UNAVAILABLE', 'हमारे चार्ट में भाव संख्या उपलब्ध नहीं है।');
        }
      }

      // 4. Nakshatra
      const refNak = normalizeNakshatra(refBody.nakshatraNum ?? refBody.nakshatra ?? refBody.nakshatraEn ?? refBody.nakshatraHi);
      if (refNak) {
        const refN = NAKSHATRAS[refNak - 1];
        if (ourBody && Number.isFinite(Number(ourBody.nakshatraNum))) {
          const ourN = NAKSHATRAS[ourBody.nakshatraNum - 1];
          const pass = ourN && ourN.num === refN.num;
          pushItem(
            'nakshatra',
            code,
            `${meta.en} (${meta.hi}) Nakshatra`,
            `${refN.en} (${refN.hi})`,
            ourN ? `${ourN.en} (${ourN.hi})` : String(ourBody.nakshatraNum),
            pass ? 'Match' : 'Mismatch',
            'Exact',
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('nakshatra', code, 1)
          );
        } else {
          pushItem('nakshatra', code, `${meta.en} (${meta.hi}) Nakshatra`, `${refN.en} (${refN.hi})`, null, null, 'Exact', 'UNAVAILABLE', 'हमारे चार्ट में नक्षत्र उपलब्ध नहीं है।');
        }
      }

      // 5. Pada
      const refPada = Number.isFinite(Number(refBody.pada)) ? Number(refBody.pada) : null;
      if (refPada !== null && refPada >= 1 && refPada <= 4) {
        if (ourBody && Number.isFinite(Number(ourBody.pada))) {
          const ourP = Number(ourBody.pada);
          const pass = ourP === refPada;
          pushItem(
            'pada',
            code,
            `${meta.en} (${meta.hi}) Pada`,
            `Pada ${refPada}`,
            `Pada ${ourP}`,
            pass ? '0' : `${ourP - refPada}`,
            'Exact',
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('pada', code, ourP - refPada)
          );
        } else {
          pushItem('pada', code, `${meta.en} (${meta.hi}) Pada`, `Pada ${refPada}`, null, null, 'Exact', 'UNAVAILABLE', 'हमारे चार्ट में नक्षत्र चरण उपलब्ध नहीं है।');
        }
      }
    };

    // Lagna + 9 Planets
    if (refData.lagna) {
      compareBody('Asc', chart.lagna, refData.lagna);
    }
    if (refData.planets && typeof refData.planets === 'object') {
      for (const code of PLANET_ORDER_9) {
        if (refData.planets[code]) {
          compareBody(code, chart.planets?.[code], refData.planets[code]);
        }
      }
    }

    // 6. D9 (Navamsha) Signs
    if (refData.d9 && typeof refData.d9 === 'object') {
      const ourD9 = chart.vargas?.D9;
      for (const code of ['Asc', ...PLANET_ORDER_9]) {
        if (refData.d9[code] === undefined || refData.d9[code] === null) continue;
        const refSign = normalizeSign(refData.d9[code]);
        if (!refSign) continue;
        const refR = getRashiByNum(refSign);
        const meta = PLANET_META[code];
        const ourSignNum = code === 'Asc'
          ? (ourD9?.lagnaSignNum ?? (chart.lagna ? getVargaSignFromLon(chart.lagna.longitudeDeg, 'D9') : null))
          : (ourD9?.planets?.[code]?.signNum ?? (chart.planets?.[code] ? getVargaSignFromLon(chart.planets[code].longitudeDeg, 'D9') : null));

        if (ourSignNum) {
          const ourR = getRashiByNum(ourSignNum);
          const pass = ourR.num === refR.num;
          pushItem(
            'd9',
            code,
            `D9 ${meta.en} (${meta.hi})`,
            `${refR.en} (${refR.hi})`,
            `${ourR.en} (${ourR.hi})`,
            pass ? 'Match' : 'Mismatch',
            'Exact',
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('d9', code, 1)
          );
        } else {
          pushItem('d9', code, `D9 ${meta.en} (${meta.hi})`, `${refR.en} (${refR.hi})`, null, null, 'Exact', 'UNAVAILABLE', 'हमारे चार्ट में D9 नवांश डेटा उपलब्ध नहीं है।');
        }
      }
    }

    // 7. Vimshottari Dasha Dates
    if (Array.isArray(refData.dashas) && refData.dashas.length > 0) {
      const mds = chart.vimshottari?.mahadashas || [];
      for (const refD of refData.dashas) {
        const mdLord = normalizePlanet(refD.lordCode || refD.lord || refD.mdLord);
        const adLord = refD.adLordCode || refD.adLord ? normalizePlanet(refD.adLordCode || refD.adLord) : null;
        const refDateStr = refD.startDate || refD.endDate || refD.date;
        const isEnd = Boolean(!refD.startDate && refD.endDate);
        const refMs = Date.parse(refDateStr);
        if (!mdLord || !Number.isFinite(refMs)) continue;

        const label = adLord
          ? `Dasha ${mdLord}-${adLord} (${isEnd ? 'End' : 'Start'})`
          : `Mahadasha ${mdLord} (${isEnd ? 'End' : 'Start'})`;

        const mdObj = mds.find(m => m.lordCode === mdLord);
        let ourIso = null;
        if (mdObj) {
          if (adLord) {
            const adObj = (mdObj.antardashas || []).find(a => a.lordCode === adLord);
            ourIso = adObj ? (isEnd ? adObj.endUtc : adObj.startUtc) : null;
          } else {
            ourIso = isEnd ? mdObj.endUtc : mdObj.startUtc;
          }
        }

        if (ourIso && Number.isFinite(Date.parse(ourIso))) {
          const ourDateStr = String(ourIso).slice(0, 10);
          const diffDays = (Date.parse(ourDateStr) - Date.parse(String(refDateStr).slice(0, 10))) / 86400000;
          const pass = Math.abs(diffDays) <= tol.dashaDays;
          pushItem(
            'dasha',
            adLord ? `${mdLord}-${adLord}` : mdLord,
            label,
            String(refDateStr).slice(0, 10),
            ourDateStr,
            `${diffDays >= 0 ? '+' : ''}${roundTo(diffDays, 1)} days`,
            `±${tol.dashaDays} days`,
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('dasha', mdLord, diffDays)
          );
        } else {
          pushItem('dasha', adLord ? `${mdLord}-${adLord}` : mdLord, label, String(refDateStr).slice(0, 10), null, null, `±${tol.dashaDays} days`, 'UNAVAILABLE', 'हमारे चार्ट में यह दशा अवधि उपलब्ध नहीं है।');
        }
      }
    }

    // 8. Shadbala (auto-detects Rupas <= 25 vs Virupas > 25)
    if (refData.shadbala && typeof refData.shadbala === 'object') {
      for (const code of PLANET_ORDER_7) {
        const rawRef = refData.shadbala[code];
        if (rawRef === undefined || rawRef === null) continue;
        const refVal = typeof rawRef === 'object' ? Number(rawRef.totalRupas ?? rawRef.rupas ?? rawRef.totalVirupas ?? rawRef.virupas) : Number(rawRef);
        if (!Number.isFinite(refVal)) continue;

        const isVirupas = (typeof rawRef === 'object' && (rawRef.totalVirupas !== undefined || rawRef.virupas !== undefined)) || refVal > 25;
        const unit = isVirupas ? 'Virupas' : 'Rupas';
        const toleranceVal = isVirupas ? tol.shadbalaVirupas : tol.shadbalaRupas;
        const ourSb = chart.shadbala?.[code];
        const ourVal = ourSb ? Number(isVirupas ? ourSb.totalVirupas : ourSb.totalRupas) : NaN;
        const meta = PLANET_META[code];

        if (Number.isFinite(ourVal)) {
          const diff = ourVal - refVal;
          const pass = Math.abs(diff) <= toleranceVal;
          pushItem(
            'shadbala',
            code,
            `Shadbala ${meta.en} (${meta.hi})`,
            `${roundTo(refVal, 2)} ${unit}`,
            `${roundTo(ourVal, 2)} ${unit}`,
            `${diff >= 0 ? '+' : ''}${roundTo(diff, 2)} ${unit}`,
            `±${toleranceVal} ${unit}`,
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('shadbala', code, diff)
          );
        } else {
          pushItem('shadbala', code, `Shadbala ${meta.en} (${meta.hi})`, `${roundTo(refVal, 2)} ${unit}`, null, null, `±${toleranceVal} ${unit}`, 'UNAVAILABLE', 'हमारे चार्ट में षड्बल डेटा उपलब्ध नहीं है।');
        }
      }
    }

    // 9. Bhava Bala (Houses 1..12, auto-detects Rupas <= 25 vs Virupas > 25)
    if (refData.bhavaBala && typeof refData.bhavaBala === 'object') {
      const ourByHouse = chart.bhavbala?.byHouse || {};
      for (let h = 1; h <= 12; h++) {
        const rawRef = refData.bhavaBala[h] ?? refData.bhavaBala[`H${h}`];
        if (rawRef === undefined || rawRef === null) continue;
        const refVal = typeof rawRef === 'object' ? Number(rawRef.rupas ?? rawRef.virupas) : Number(rawRef);
        if (!Number.isFinite(refVal)) continue;

        const isVirupas = (typeof rawRef === 'object' && rawRef.virupas !== undefined && rawRef.rupas === undefined) || refVal > 25;
        const unit = isVirupas ? 'Virupas' : 'Rupas';
        const toleranceVal = isVirupas ? tol.bhavaBalaVirupas : tol.bhavaBalaRupas;
        const ourH = ourByHouse[h] || chart.bhavbala?.houses?.[h - 1];
        const ourVal = ourH ? Number(isVirupas ? ourH.virupas : ourH.rupas) : NaN;

        if (Number.isFinite(ourVal)) {
          const diff = ourVal - refVal;
          const pass = Math.abs(diff) <= toleranceVal;
          pushItem(
            'bhavaBala',
            `H${h}`,
            `Bhava Bala House ${h}`,
            `${roundTo(refVal, 2)} ${unit}`,
            `${roundTo(ourVal, 2)} ${unit}`,
            `${diff >= 0 ? '+' : ''}${roundTo(diff, 2)} ${unit}`,
            `±${toleranceVal} ${unit}`,
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('bhavaBala', `H${h}`, diff)
          );
        } else {
          pushItem('bhavaBala', `H${h}`, `Bhava Bala House ${h}`, `${roundTo(refVal, 2)} ${unit}`, null, null, `±${toleranceVal} ${unit}`, 'UNAVAILABLE', 'हमारे चार्ट में भाव बल उपलब्ध नहीं है।');
        }
      }
    }

    // 10. Ashtakavarga SAV (12 signs Aries..Pisces or object keyed by signNum 1..12)
    if (refData.ashtakavargaSav) {
      const ourSav = chart.ashtakavarga?.savBySign;
      const isArr = Array.isArray(refData.ashtakavargaSav);
      for (let idx = 0; idx < 12; idx++) {
        const signNum = idx + 1;
        const rawRef = isArr ? refData.ashtakavargaSav[idx] : (refData.ashtakavargaSav[signNum] ?? refData.ashtakavargaSav[RASHIS[idx].en]);
        if (rawRef === undefined || rawRef === null) continue;
        const refVal = Number(rawRef);
        if (!Number.isFinite(refVal)) continue;

        const r = RASHIS[idx];
        const ourVal = Array.isArray(ourSav) && Number.isFinite(Number(ourSav[idx])) ? Number(ourSav[idx]) : NaN;
        if (Number.isFinite(ourVal)) {
          const diff = ourVal - refVal;
          const pass = Math.abs(diff) <= tol.savBindus;
          pushItem(
            'ashtakavargaSav',
            `S${signNum}`,
            `SAV ${r.en} (${r.hi})`,
            `${refVal} bindus`,
            `${ourVal} bindus`,
            `${diff >= 0 ? '+' : ''}${diff}`,
            `±${tol.savBindus}`,
            pass ? 'PASS' : 'FAIL',
            pass ? '' : inferLikelyReasonHi('ashtakavargaSav', `S${signNum}`, diff)
          );
        } else {
          pushItem('ashtakavargaSav', `S${signNum}`, `SAV ${r.en} (${r.hi})`, `${refVal} bindus`, null, null, `±${tol.savBindus}`, 'UNAVAILABLE', 'हमारे चार्ट में सर्वाष्टकवर्ग (SAV) उपलब्ध नहीं है।');
        }
      }
    }

    // Aggregate summary & per-category breakdown
    let passed = 0;
    let failed = 0;
    let unavailable = 0;
    const byCategory = {};

    for (const it of items) {
      if (it.status === 'PASS') passed++;
      else if (it.status === 'FAIL') failed++;
      else unavailable++;

      if (!byCategory[it.category]) {
        byCategory[it.category] = { total: 0, passed: 0, failed: 0, unavailable: 0, items: [] };
      }
      byCategory[it.category].total++;
      if (it.status === 'PASS') byCategory[it.category].passed++;
      else if (it.status === 'FAIL') byCategory[it.category].failed++;
      else byCategory[it.category].unavailable++;
      byCategory[it.category].items.push(it);
    }

    const evaluated = passed + failed;
    const passRatePct = evaluated > 0 ? roundTo((passed / evaluated) * 100, 1) : null;
    const overallStatus = evaluated === 0
      ? 'UNAVAILABLE'
      : (failed === 0 ? 'PASS' : (passed > 0 ? 'FAIL' : 'FAIL'));

    return {
      summary: {
        total: items.length,
        evaluated,
        passed,
        failed,
        unavailable,
        passRatePct,
        overallStatus
      },
      tolerancesUsed: tol,
      byCategory,
      items
    };
  }

  return {
    MODULE_VERSION,
    DEFAULT_TOLERANCES,
    BTR_VARGAS,
    RASHIS,
    NAKSHATRAS,
    formatDMS,
    calcVargaSign,
    getActiveCalculationSettings,
    exploreBirthTimeRectification,
    compareWithParasharaLight,
    parseParasharaLightText
  };
});
