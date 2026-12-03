/**
 * Tekri Sarkar Jyotish (TSJ 9.0) — Offline Panchang & Modern+Traditional Muhurta Engine
 * -------------------------------------------------------------------------------------
 * 100% Pure JavaScript (CommonJS + UMD export: TsjPanchangMuhurtaEngine)
 * ZERO external npm dependencies | 100% Windows/Linux/Electron/Browser portable
 *
 * Capabilities:
 * - Built-in high-precision Meeus Solar & Lunar ecliptic longitude engine + Lahiri Ayanamsa
 *   (optional swisseph longitude hook supported for sub-arcsecond integration)
 * - Accurate local Sunrise & Sunset calculation for any latitude, longitude, and timezone
 * - Complete Bilingual (Hindi + English) Daily Panchang:
 *   Vara, Paksha, Tithi (+ ending time), Nakshatra (+ Pada, Lord, ending time),
 *   27 Nitya Yogas, Karana, Chandra/Surya Rashi, Rahukaal, Yamaganda, Gulika,
 *   Disha Shool + Parihar, Bhadra (with Swarga/Patala/Prithvi Vaas), Panchak,
 *   Abhijit Muhurta, Amrit Kaal, Special Yogas (Sarvartha Siddhi, Amrit Siddhi,
 *   Ravi Pushya, Guru Pushya, Tripushkar, Dwipushkar), Day/Night Choghadiya,
 *   24 Planetary Horas, and Personal Chandra Bala & Tara Bala.
 * - 12 Complete Modern + Traditional Muhurta Categories (Muhurta Chintamani rules +
 *   direct integration with vivah-muhurat-2083-2084.json when available).
 * - 32 Preset Indian & World Cities (default: Guna, MP: 24.6465, 77.3113, +5.5).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else {
    root.TsjPanchangMuhurtaEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  // =========================================================================
  // 1. OPTIONAL VIVAH MUHURAT 2083-2084 DATASET LOADER (SAFE OFFLINE FALLBACK)
  // =========================================================================
  let VIVAH_DATASET = null;
  try {
    if (typeof require === 'function') {
      VIVAH_DATASET = require('./vivah-muhurat-2083-2084.json');
    }
  } catch (_err) {
    VIVAH_DATASET = null;
  }

  // =========================================================================
  // 2. PRESET CITIES (32 MAJOR INDIAN & WORLD CITIES — DEFAULT: GUNA, MP)
  // =========================================================================
  const DEFAULT_LOCATION = {
    id: 'guna_mp',
    nameHi: 'गुना (म.प्र.)',
    nameEn: 'Guna, MP',
    state: 'Madhya Pradesh',
    country: 'India',
    lat: 24.6465,
    lon: 77.3113,
    tzOffset: 5.5
  };

  const PRESET_CITIES = [
    DEFAULT_LOCATION,
    { id: 'bhopal', nameHi: 'भोपाल (म.प्र.)', nameEn: 'Bhopal, MP', state: 'Madhya Pradesh', country: 'India', lat: 23.2599, lon: 77.4126, tzOffset: 5.5 },
    { id: 'indore', nameHi: 'इंदौर (म.प्र.)', nameEn: 'Indore, MP', state: 'Madhya Pradesh', country: 'India', lat: 22.7196, lon: 75.8577, tzOffset: 5.5 },
    { id: 'ujjain', nameHi: 'उज्जैन (म.प्र.)', nameEn: 'Ujjain, MP', state: 'Madhya Pradesh', country: 'India', lat: 23.1765, lon: 75.7885, tzOffset: 5.5 },
    { id: 'gwalior', nameHi: 'ग्वालियर (म.प्र.)', nameEn: 'Gwalior, MP', state: 'Madhya Pradesh', country: 'India', lat: 26.2183, lon: 78.1828, tzOffset: 5.5 },
    { id: 'jabalpur', nameHi: 'जबलपुर (म.प्र.)', nameEn: 'Jabalpur, MP', state: 'Madhya Pradesh', country: 'India', lat: 23.1815, lon: 79.9864, tzOffset: 5.5 },
    { id: 'delhi', nameHi: 'नई दिल्ली', nameEn: 'New Delhi', state: 'Delhi', country: 'India', lat: 28.6139, lon: 77.2090, tzOffset: 5.5 },
    { id: 'mumbai', nameHi: 'मुंबई (महाराष्ट्र)', nameEn: 'Mumbai, MH', state: 'Maharashtra', country: 'India', lat: 19.0760, lon: 72.8777, tzOffset: 5.5 },
    { id: 'varanasi', nameHi: 'वाराणसी / काशी (उ.प्र.)', nameEn: 'Varanasi, UP', state: 'Uttar Pradesh', country: 'India', lat: 25.3176, lon: 82.9739, tzOffset: 5.5 },
    { id: 'jaipur', nameHi: 'जयपुर (राजस्थान)', nameEn: 'Jaipur, RJ', state: 'Rajasthan', country: 'India', lat: 26.9124, lon: 75.7873, tzOffset: 5.5 },
    { id: 'pune', nameHi: 'पुणे (महाराष्ट्र)', nameEn: 'Pune, MH', state: 'Maharashtra', country: 'India', lat: 18.5204, lon: 73.8567, tzOffset: 5.5 },
    { id: 'bengaluru', nameHi: 'बेंगलुरु (कर्नाटक)', nameEn: 'Bengaluru, KA', state: 'Karnataka', country: 'India', lat: 12.9716, lon: 77.5946, tzOffset: 5.5 },
    { id: 'kolkata', nameHi: 'कोलकाता (प. बंगाल)', nameEn: 'Kolkata, WB', state: 'West Bengal', country: 'India', lat: 22.5726, lon: 88.3639, tzOffset: 5.5 },
    { id: 'chennai', nameHi: 'चेन्नई (तमिलनाडु)', nameEn: 'Chennai, TN', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lon: 80.2707, tzOffset: 5.5 },
    { id: 'hyderabad', nameHi: 'हैदराबाद (तेलंगाना)', nameEn: 'Hyderabad, TS', state: 'Telangana', country: 'India', lat: 17.3850, lon: 78.4867, tzOffset: 5.5 },
    { id: 'ahmedabad', nameHi: 'अहमदाबाद (गुजरात)', nameEn: 'Ahmedabad, GJ', state: 'Gujarat', country: 'India', lat: 23.0225, lon: 72.5714, tzOffset: 5.5 },
    { id: 'surat', nameHi: 'सूरत (गुजरात)', nameEn: 'Surat, GJ', state: 'Gujarat', country: 'India', lat: 21.1702, lon: 72.8311, tzOffset: 5.5 },
    { id: 'lucknow', nameHi: 'लखनऊ (उ.प्र.)', nameEn: 'Lucknow, UP', state: 'Uttar Pradesh', country: 'India', lat: 26.8467, lon: 80.9462, tzOffset: 5.5 },
    { id: 'prayagraj', nameHi: 'प्रयागराज (उ.प्र.)', nameEn: 'Prayagraj, UP', state: 'Uttar Pradesh', country: 'India', lat: 25.4358, lon: 81.8463, tzOffset: 5.5 },
    { id: 'ayodhya', nameHi: 'अयोध्या (उ.प्र.)', nameEn: 'Ayodhya, UP', state: 'Uttar Pradesh', country: 'India', lat: 26.7922, lon: 82.1998, tzOffset: 5.5 },
    { id: 'mathura', nameHi: 'मथुरा (उ.प्र.)', nameEn: 'Mathura, UP', state: 'Uttar Pradesh', country: 'India', lat: 27.4924, lon: 77.6737, tzOffset: 5.5 },
    { id: 'haridwar', nameHi: 'हरिद्वार (उत्तराखंड)', nameEn: 'Haridwar, UK', state: 'Uttarakhand', country: 'India', lat: 29.9457, lon: 78.1642, tzOffset: 5.5 },
    { id: 'patna', nameHi: 'पटना (बिहार)', nameEn: 'Patna, BR', state: 'Bihar', country: 'India', lat: 25.5941, lon: 85.1376, tzOffset: 5.5 },
    { id: 'nagpur', nameHi: 'नागपुर (महाराष्ट्र)', nameEn: 'Nagpur, MH', state: 'Maharashtra', country: 'India', lat: 21.1458, lon: 79.0882, tzOffset: 5.5 },
    { id: 'chandigarh', nameHi: 'चंडीगढ़', nameEn: 'Chandigarh', state: 'Chandigarh', country: 'India', lat: 30.7333, lon: 76.7794, tzOffset: 5.5 },
    { id: 'kochi', nameHi: 'कोच्चि (केरल)', nameEn: 'Kochi, KL', state: 'Kerala', country: 'India', lat: 9.9312, lon: 76.2673, tzOffset: 5.5 },
    { id: 'guwahati', nameHi: 'गुवाहाटी (असम)', nameEn: 'Guwahati, AS', state: 'Assam', country: 'India', lat: 26.1445, lon: 91.7362, tzOffset: 5.5 },
    { id: 'dubai', nameHi: 'दुबई (यूएई)', nameEn: 'Dubai, UAE', state: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, tzOffset: 4.0 },
    { id: 'london', nameHi: 'लंदन (यूके)', nameEn: 'London, UK', state: 'England', country: 'UK', lat: 51.5074, lon: -0.1278, tzOffset: 0.0 },
    { id: 'new_york', nameHi: 'न्यूयॉर्क (यूएसए)', nameEn: 'New York, USA', state: 'New York', country: 'USA', lat: 40.7128, lon: -74.0060, tzOffset: -5.0 },
    { id: 'singapore', nameHi: 'सिंगापुर', nameEn: 'Singapore', state: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, tzOffset: 8.0 },
    { id: 'sydney', nameHi: 'सिडनी (ऑस्ट्रेलिया)', nameEn: 'Sydney, Australia', state: 'NSW', country: 'Australia', lat: -33.8688, lon: 151.2093, tzOffset: 10.0 }
  ];

  const IANA_TZ_OFFSETS = {
    'asia/kolkata': 5.5,
    'asia/calcutta': 5.5,
    'ist': 5.5,
    'asia/kathmandu': 5.75,
    'asia/katmandu': 5.75,
    'asia/colombo': 5.5,
    'asia/dhaka': 6.0,
    'asia/karachi': 5.0,
    'asia/dubai': 4.0,
    'asia/singapore': 8.0,
    'asia/tokyo': 9.0,
    'asia/hong_kong': 8.0,
    'asia/bangkok': 7.0,
    'europe/london': 0.0,
    'utc': 0.0,
    'gmt': 0.0,
    'europe/paris': 1.0,
    'europe/berlin': 1.0,
    'america/new_york': -5.0,
    'america/toronto': -5.0,
    'america/chicago': -6.0,
    'america/denver': -7.0,
    'america/los_angeles': -8.0,
    'america/vancouver': -8.0,
    'australia/sydney': 10.0,
    'australia/melbourne': 10.0,
    'pacific/auckland': 12.0
  };

  function parseTzOffset(tzVal, fallbackOffset) {
    if (tzVal !== undefined && tzVal !== null && tzVal !== '') {
      if (typeof tzVal === 'number' && Number.isFinite(tzVal)) {
        return tzVal;
      }
      const s = String(tzVal).trim();
      if (/^[+-]?\d+(?:\.\d+)?$/.test(s)) {
        const n = Number(s);
        if (Number.isFinite(n)) return n;
      }
      const hm = /^(?:UTC|GMT)?\s*([+-])(\d{1,2}):(\d{2})$/i.exec(s);
      if (hm) {
        const sign = hm[1] === '-' ? -1 : 1;
        return sign * (parseInt(hm[2], 10) + parseInt(hm[3], 10) / 60.0);
      }
      const key = s.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(IANA_TZ_OFFSETS, key)) {
        return IANA_TZ_OFFSETS[key];
      }
    }
    return typeof fallbackOffset === 'number' && Number.isFinite(fallbackOffset)
      ? fallbackOffset
      : DEFAULT_LOCATION.tzOffset;
  }

  function getAllIndiaCityDb() {
    if (typeof globalThis !== 'undefined' && globalThis.TSJ_ENGINES && globalThis.TSJ_ENGINES.cities) {
      return globalThis.TSJ_ENGINES.cities;
    }
    if (typeof window !== 'undefined' && window.TSJ_ENGINES && window.TSJ_ENGINES.cities) {
      return window.TSJ_ENGINES.cities;
    }
    return null;
  }

  function normalizeDbCity(c) {
    if (!c) return null;
    return {
      id: c.id || c.name,
      nameHi: c.nameHi || c.hi || c.name,
      nameEn: c.nameEn || c.name,
      state: c.state || '',
      country: c.cc === 'IN' ? 'India' : (c.cc || 'India'),
      lat: Number(c.lat),
      lon: Number(c.lon),
      tzOffset: Number.isFinite(Number(c.tzOffset)) ? Number(c.tzOffset) : parseTzOffset(c.tz, 5.5),
      tz: c.tz || '+05:30'
    };
  }

  function searchAllCities(query) {
    const db = getAllIndiaCityDb();
    if (db && typeof db.searchCities === 'function') {
      const hits = db.searchCities(query || '');
      if (Array.isArray(hits) && hits.length) {
        return hits.map(normalizeDbCity);
      }
    }
    const q = String(query || '').trim().toLowerCase();
    if (!q) return PRESET_CITIES.slice(0, 25);
    return PRESET_CITIES.filter(c =>
      c.nameEn.toLowerCase().includes(q) ||
      c.nameHi.toLowerCase().includes(q) ||
      (c.state || '').toLowerCase().includes(q)
    ).slice(0, 25);
  }

  function findPresetCity(cityInput) {
    if (!cityInput) return null;
    if (typeof cityInput === 'object' && Number.isFinite(Number(cityInput.lat)) && Number.isFinite(Number(cityInput.lon))) {
      return normalizeDbCity(cityInput);
    }
    const raw = String(cityInput).trim();
    if (!raw) return null;
    const q = raw.toLowerCase();
    const qNorm = q.replace(/[,().\-_]+/g, ' ').replace(/\s+/g, ' ').trim();

    for (let i = 0; i < PRESET_CITIES.length; i++) {
      const c = PRESET_CITIES[i];
      if (c.id === q || c.nameEn.toLowerCase() === q || c.nameHi === raw) {
        return c;
      }
    }
    for (let i = 0; i < PRESET_CITIES.length; i++) {
      const c = PRESET_CITIES[i];
      const idNorm = c.id.replace(/_/g, ' ');
      const enNorm = c.nameEn.toLowerCase().replace(/[,().\-_]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (
        enNorm === qNorm ||
        enNorm.indexOf(qNorm) !== -1 ||
        qNorm.indexOf(idNorm) !== -1 ||
        c.nameHi.indexOf(raw) !== -1 ||
        raw.indexOf(c.nameHi.split(' ')[0]) !== -1
      ) {
        return c;
      }
    }
    // Fallback to 500+ All-India Cities DB
    const db = getAllIndiaCityDb();
    if (db && typeof db.searchCities === 'function') {
      const shortQ = raw.split(',')[0].trim();
      const hits = db.searchCities(raw);
      if (hits && hits.length) return normalizeDbCity(hits[0]);
      if (shortQ && shortQ !== raw) {
        const shortHits = db.searchCities(shortQ);
        if (shortHits && shortHits.length) return normalizeDbCity(shortHits[0]);
      }
    }
    return null;
  }

  function resolveLocationParams(opts) {
    const o = opts || {};
    const cityObj = (o.city && typeof o.city === 'object') ? o.city : null;
    const cityRaw = o.cityName || (cityObj ? (cityObj.nameHi || cityObj.hi || cityObj.name || cityObj.nameEn) : o.city) || o.cityHi || '';
    const matchedCity = cityObj ? normalizeDbCity(cityObj) : findPresetCity(cityRaw);

    const hasExplicitLat = o.lat !== undefined && o.lat !== null && o.lat !== '' && Number.isFinite(Number(o.lat));
    const hasExplicitLon = o.lon !== undefined && o.lon !== null && o.lon !== '' && Number.isFinite(Number(o.lon));

    const lat = hasExplicitLat
      ? Number(o.lat)
      : (matchedCity ? matchedCity.lat : DEFAULT_LOCATION.lat);
    const lon = hasExplicitLon
      ? Number(o.lon)
      : (matchedCity ? matchedCity.lon : DEFAULT_LOCATION.lon);

    const cityFallbackTz = matchedCity ? matchedCity.tzOffset : DEFAULT_LOCATION.tzOffset;
    const tzOffset = (o.tzOffset !== undefined && o.tzOffset !== null && o.tzOffset !== '' && Number.isFinite(Number(o.tzOffset)))
      ? Number(o.tzOffset)
      : (o.tz !== undefined && o.tz !== null && o.tz !== '' ? parseTzOffset(o.tz, cityFallbackTz) : cityFallbackTz);

    const cityName = cityRaw ? String(cityRaw).trim() : 'Guna';
    return { lat, lon, tzOffset, cityName };
  }

  function extractClientMoonParams(opts) {
    const o = opts || {};
    let signNum = o.clientMoonSignNum !== undefined ? o.clientMoonSignNum : o.moonSignNum;
    let nakNum = o.clientMoonNakNum !== undefined ? o.clientMoonNakNum : o.moonNakNum;

    const c = o.client;
    if (c && typeof c === 'object') {
      const moObj =
        (c.chart && c.chart.planets && (c.chart.planets.Mo || c.chart.planets.Moon || c.chart.planets.moon)) ||
        (c.planets && (c.planets.Mo || c.planets.Moon || c.planets.moon)) ||
        c.moon ||
        null;

      if (signNum === undefined || signNum === null || signNum === '') {
        signNum =
          c.moonSignNum ??
          c.clientMoonSignNum ??
          c.rashiNum ??
          c.moonRashiNum ??
          (moObj && (moObj.signNum ?? moObj.rashiNum ?? moObj.sign));
        if ((signNum === undefined || signNum === null || signNum === '') && moObj) {
          const mLon = moObj.siderealLon ?? moObj.lon ?? moObj.longitude;
          if (typeof mLon === 'number' && Number.isFinite(mLon)) {
            signNum = Math.floor(norm360(mLon) / 30.0) + 1;
          }
        }
      }

      if (nakNum === undefined || nakNum === null || nakNum === '') {
        nakNum =
          c.moonNakNum ??
          c.clientMoonNakNum ??
          c.nakshatraNum ??
          c.nakNum ??
          (moObj && (moObj.nakshatraNum ?? moObj.nakNum ?? moObj.nakshatraIndex));
        if ((nakNum === undefined || nakNum === null || nakNum === '') && moObj) {
          const mLon = moObj.siderealLon ?? moObj.lon ?? moObj.longitude;
          if (typeof mLon === 'number' && Number.isFinite(mLon)) {
            nakNum = Math.floor(norm360(mLon) / (360.0 / 27.0)) + 1;
          }
        }
      }
    }

    const parsedSign = Number(signNum);
    const parsedNak = Number(nakNum);
    return {
      clientMoonSignNum: Number.isInteger(parsedSign) && parsedSign >= 1 && parsedSign <= 12 ? parsedSign : undefined,
      clientMoonNakNum: Number.isInteger(parsedNak) && parsedNak >= 1 && parsedNak <= 27 ? parsedNak : undefined
    };
  }

  // =========================================================================
  // 3. CLASSICAL JYOTISH TABLES (BILINGUAL HINDI + ENGLISH)
  // =========================================================================
  const VARAS = [
    { num: 0, nameHi: 'रविवार', nameEn: 'Sunday', shortHi: 'रवि', lordHi: 'सूर्य', lordEn: 'Sun' },
    { num: 1, nameHi: 'सोमवार', nameEn: 'Monday', shortHi: 'सोम', lordHi: 'चंद्र', lordEn: 'Moon' },
    { num: 2, nameHi: 'मंगलवार', nameEn: 'Tuesday', shortHi: 'मंगल', lordHi: 'मंगल', lordEn: 'Mars' },
    { num: 3, nameHi: 'बुधवार', nameEn: 'Wednesday', shortHi: 'बुध', lordHi: 'बुध', lordEn: 'Mercury' },
    { num: 4, nameHi: 'गुरुवार', nameEn: 'Thursday', shortHi: 'गुरु', lordHi: 'बृहस्पति', lordEn: 'Jupiter' },
    { num: 5, nameHi: 'शुक्रवार', nameEn: 'Friday', shortHi: 'शुक्र', lordHi: 'शुक्र', lordEn: 'Venus' },
    { num: 6, nameHi: 'शनिवार', nameEn: 'Saturday', shortHi: 'शनि', lordHi: 'शनि', lordEn: 'Saturn' }
  ];

  const RASHIS = [
    null,
    { num: 1, nameHi: 'मेष', nameEn: 'Aries', lordHi: 'मंगल', lordEn: 'Mars' },
    { num: 2, nameHi: 'वृषभ', nameEn: 'Taurus', lordHi: 'शुक्र', lordEn: 'Venus' },
    { num: 3, nameHi: 'मिथुन', nameEn: 'Gemini', lordHi: 'बुध', lordEn: 'Mercury' },
    { num: 4, nameHi: 'कर्क', nameEn: 'Cancer', lordHi: 'चंद्र', lordEn: 'Moon' },
    { num: 5, nameHi: 'सिंह', nameEn: 'Leo', lordHi: 'सूर्य', lordEn: 'Sun' },
    { num: 6, nameHi: 'कन्या', nameEn: 'Virgo', lordHi: 'बुध', lordEn: 'Mercury' },
    { num: 7, nameHi: 'तुला', nameEn: 'Libra', lordHi: 'शुक्र', lordEn: 'Venus' },
    { num: 8, nameHi: 'वृश्चिक', nameEn: 'Scorpio', lordHi: 'मंगल', lordEn: 'Mars' },
    { num: 9, nameHi: 'धनु', nameEn: 'Sagittarius', lordHi: 'बृहस्पति', lordEn: 'Jupiter' },
    { num: 10, nameHi: 'मकर', nameEn: 'Capricorn', lordHi: 'शनि', lordEn: 'Saturn' },
    { num: 11, nameHi: 'कुम्भ', nameEn: 'Aquarius', lordHi: 'शनि', lordEn: 'Saturn' },
    { num: 12, nameHi: 'मीन', nameEn: 'Pisces', lordHi: 'बृहस्पति', lordEn: 'Jupiter' }
  ];

  const TITHI_NAMES_15 = [
    null,
    { hi: 'प्रतिपदा', en: 'Pratipada', group: 'नंदा' },
    { hi: 'द्वितीया', en: 'Dwitiya', group: 'भद्रा' },
    { hi: 'तृतीया', en: 'Tritiya', group: 'जया' },
    { hi: 'चतुर्थी', en: 'Chaturthi', group: 'रिक्ता' },
    { hi: 'पंचमी', en: 'Panchami', group: 'पूर्णा' },
    { hi: 'षष्ठी', en: 'Shashthi', group: 'नंदा' },
    { hi: 'सप्तमी', en: 'Saptami', group: 'भद्रा' },
    { hi: 'अष्टमी', en: 'Ashtami', group: 'जया' },
    { hi: 'नवमी', en: 'Navami', group: 'रिक्ता' },
    { hi: 'दशमी', en: 'Dashami', group: 'पूर्णा' },
    { hi: 'एकादशी', en: 'Ekadashi', group: 'नंदा' },
    { hi: 'द्वादशी', en: 'Dwadashi', group: 'भद्रा' },
    { hi: 'त्रयोदशी', en: 'Trayodashi', group: 'जया' },
    { hi: 'चतुर्दशी', en: 'Chaturdashi', group: 'रिक्ता' },
    { hi: 'पूर्णिमा', en: 'Purnima', group: 'पूर्णा' }
  ];

  // 27 Nakshatras (1-indexed) with Lord, Nature (Sangya), and Amrit Kaal offset (ghatis out of 60)
  const NAKSHATRAS = [
    null,
    { num: 1, nameHi: 'अश्विनी', nameEn: 'Ashwini', lordHi: 'केतु', lordEn: 'Ketu', natureHi: 'क्षिप्र', amritStartGhati: 42 },
    { num: 2, nameHi: 'भरणी', nameEn: 'Bharani', lordHi: 'शुक्र', lordEn: 'Venus', natureHi: 'उग्र', amritStartGhati: 48 },
    { num: 3, nameHi: 'कृत्तिका', nameEn: 'Krittika', lordHi: 'सूर्य', lordEn: 'Sun', natureHi: 'मिश्र', amritStartGhati: 54 },
    { num: 4, nameHi: 'रोहिणी', nameEn: 'Rohini', lordHi: 'चंद्र', lordEn: 'Moon', natureHi: 'स्थिर', amritStartGhati: 52 },
    { num: 5, nameHi: 'मृगशिरा', nameEn: 'Mrigashira', lordHi: 'मंगल', lordEn: 'Mars', natureHi: 'मृदु', amritStartGhati: 38 },
    { num: 6, nameHi: 'आर्द्रा', nameEn: 'Ardra', lordHi: 'राहु', lordEn: 'Rahu', natureHi: 'तीक्ष्ण', amritStartGhati: 35 },
    { num: 7, nameHi: 'पुनर्वसु', nameEn: 'Punarvasu', lordHi: 'बृहस्पति', lordEn: 'Jupiter', natureHi: 'चर', amritStartGhati: 54 },
    { num: 8, nameHi: 'पुष्य', nameEn: 'Pushya', lordHi: 'शनि', lordEn: 'Saturn', natureHi: 'क्षिप्र', amritStartGhati: 44 },
    { num: 9, nameHi: 'अश्लेषा', nameEn: 'Ashlesha', lordHi: 'बुध', lordEn: 'Mercury', natureHi: 'तीक्ष्ण', amritStartGhati: 56 },
    { num: 10, nameHi: 'मघा', nameEn: 'Magha', lordHi: 'केतु', lordEn: 'Ketu', natureHi: 'उग्र', amritStartGhati: 54 },
    { num: 11, nameHi: 'पूर्वाफाल्गुनी', nameEn: 'Purva Phalguni', lordHi: 'शुक्र', lordEn: 'Venus', natureHi: 'उग्र', amritStartGhati: 44 },
    { num: 12, nameHi: 'उत्तराफाल्गुनी', nameEn: 'Uttara Phalguni', lordHi: 'सूर्य', lordEn: 'Sun', natureHi: 'स्थिर', amritStartGhati: 42 },
    { num: 13, nameHi: 'हस्त', nameEn: 'Hasta', lordHi: 'चंद्र', lordEn: 'Moon', natureHi: 'क्षिप्र', amritStartGhati: 45 },
    { num: 14, nameHi: 'चित्रा', nameEn: 'Chitra', lordHi: 'मंगल', lordEn: 'Mars', natureHi: 'मृदु', amritStartGhati: 44 },
    { num: 15, nameHi: 'स्वाति', nameEn: 'Swati', lordHi: 'राहु', lordEn: 'Rahu', natureHi: 'चर', amritStartGhati: 38 },
    { num: 16, nameHi: 'विशाखा', nameEn: 'Vishakha', lordHi: 'बृहस्पति', lordEn: 'Jupiter', natureHi: 'मिश्र', amritStartGhati: 38 },
    { num: 17, nameHi: 'अनुराधा', nameEn: 'Anuradha', lordHi: 'शनि', lordEn: 'Saturn', natureHi: 'मृदु', amritStartGhati: 34 },
    { num: 18, nameHi: 'ज्येष्ठा', nameEn: 'Jyeshtha', lordHi: 'बुध', lordEn: 'Mercury', natureHi: 'तीक्ष्ण', amritStartGhati: 38 },
    { num: 19, nameHi: 'मूल', nameEn: 'Mula', lordHi: 'केतु', lordEn: 'Ketu', natureHi: 'तीक्ष्ण', amritStartGhati: 44 },
    { num: 20, nameHi: 'पूर्वाषाढ़ा', nameEn: 'Purva Ashadha', lordHi: 'शुक्र', lordEn: 'Venus', natureHi: 'उग्र', amritStartGhati: 48 },
    { num: 21, nameHi: 'उत्तराषाढ़ा', nameEn: 'Uttara Ashadha', lordHi: 'सूर्य', lordEn: 'Sun', natureHi: 'स्थिर', amritStartGhati: 44 },
    { num: 22, nameHi: 'श्रवण', nameEn: 'Shravana', lordHi: 'चंद्र', lordEn: 'Moon', natureHi: 'चर', amritStartGhati: 34 },
    { num: 23, nameHi: 'धनिष्ठा', nameEn: 'Dhanishta', lordHi: 'मंगल', lordEn: 'Mars', natureHi: 'चर', amritStartGhati: 34 },
    { num: 24, nameHi: 'शतभिषा', nameEn: 'Shatabhisha', lordHi: 'राहु', lordEn: 'Rahu', natureHi: 'चर', amritStartGhati: 42 },
    { num: 25, nameHi: 'पूर्वाभाद्रपद', nameEn: 'Purva Bhadrapada', lordHi: 'बृहस्पति', lordEn: 'Jupiter', natureHi: 'उग्र', amritStartGhati: 40 },
    { num: 26, nameHi: 'उत्तराभाद्रपद', nameEn: 'Uttara Bhadrapada', lordHi: 'शनि', lordEn: 'Saturn', natureHi: 'स्थिर', amritStartGhati: 48 },
    { num: 27, nameHi: 'रेवती', nameEn: 'Revati', lordHi: 'बुध', lordEn: 'Mercury', natureHi: 'मृदु', amritStartGhati: 54 }
  ];

  // 27 Nitya Yogas (1-indexed)
  const NITYA_YOGAS = [
    null,
    { num: 1, nameHi: 'विष्कुम्भ', nameEn: 'Vishkumbha', quality: 'अशुभ' },
    { num: 2, nameHi: 'प्रीति', nameEn: 'Priti', quality: 'शुभ' },
    { num: 3, nameHi: 'आयुष्मान', nameEn: 'Ayushman', quality: 'शुभ' },
    { num: 4, nameHi: 'सौभाग्य', nameEn: 'Saubhagya', quality: 'शुभ' },
    { num: 5, nameHi: 'शोभन', nameEn: 'Shobhana', quality: 'शुभ' },
    { num: 6, nameHi: 'अतिगण्ड', nameEn: 'Atiganda', quality: 'अशुभ' },
    { num: 7, nameHi: 'सुकर्मा', nameEn: 'Sukarma', quality: 'शुभ' },
    { num: 8, nameHi: 'धृति', nameEn: 'Dhriti', quality: 'शुभ' },
    { num: 9, nameHi: 'शूल', nameEn: 'Shoola', quality: 'अशुभ' },
    { num: 10, nameHi: 'गण्ड', nameEn: 'Ganda', quality: 'अशुभ' },
    { num: 11, nameHi: 'वृद्धि', nameEn: 'Vriddhi', quality: 'शुभ' },
    { num: 12, nameHi: 'ध्रुव', nameEn: 'Dhruva', quality: 'शुभ' },
    { num: 13, nameHi: 'व्याघात', nameEn: 'Vyaghata', quality: 'अशुभ' },
    { num: 14, nameHi: 'हर्षण', nameEn: 'Harshana', quality: 'शुभ' },
    { num: 15, nameHi: 'वज्र', nameEn: 'Vajra', quality: 'अशुभ' },
    { num: 16, nameHi: 'सिद्धि', nameEn: 'Siddhi', quality: 'शुभ' },
    { num: 17, nameHi: 'व्यतीपात', nameEn: 'Vyatipata', quality: 'अशुभ' },
    { num: 18, nameHi: 'वरीयान', nameEn: 'Variyan', quality: 'शुभ' },
    { num: 19, nameHi: 'परिघ', nameEn: 'Parigha', quality: 'अशुभ' },
    { num: 20, nameHi: 'शिव', nameEn: 'Shiva', quality: 'शुभ' },
    { num: 21, nameHi: 'सिद्ध', nameEn: 'Siddha', quality: 'शुभ' },
    { num: 22, nameHi: 'साध्य', nameEn: 'Sadhya', quality: 'शुभ' },
    { num: 23, nameHi: 'शुभ', nameEn: 'Shubha', quality: 'शुभ' },
    { num: 24, nameHi: 'शुक्ल', nameEn: 'Shukla', quality: 'शुभ' },
    { num: 25, nameHi: 'ब्रह्म', nameEn: 'Brahma', quality: 'शुभ' },
    { num: 26, nameHi: 'ऐन्द्र', nameEn: 'Indra', quality: 'शुभ' },
    { num: 27, nameHi: 'वैधृति', nameEn: 'Vaidhriti', quality: 'अशुभ' }
  ];

  // 11 Karanas: 7 Movable (Char) + 4 Fixed (Sthir)
  const CHAR_KARANAS = [
    { typeNum: 1, nameHi: 'बव', nameEn: 'Bava', isVishti: false, isFixed: false },
    { typeNum: 2, nameHi: 'बालव', nameEn: 'Balava', isVishti: false, isFixed: false },
    { typeNum: 3, nameHi: 'कौलव', nameEn: 'Kaulava', isVishti: false, isFixed: false },
    { typeNum: 4, nameHi: 'तैतिल', nameEn: 'Taitila', isVishti: false, isFixed: false },
    { typeNum: 5, nameHi: 'गर', nameEn: 'Gara', isVishti: false, isFixed: false },
    { typeNum: 6, nameHi: 'वणिज', nameEn: 'Vanija', isVishti: false, isFixed: false },
    { typeNum: 7, nameHi: 'विष्टि (भद्रा)', nameEn: 'Vishti (Bhadra)', isVishti: true, isFixed: false }
  ];

  const FIXED_KARANAS = {
    1: { typeNum: 11, nameHi: 'किंस्तुघ्न', nameEn: 'Kimstughna', isVishti: false, isFixed: true },
    58: { typeNum: 8, nameHi: 'शकुनि', nameEn: 'Shakuni', isVishti: false, isFixed: true },
    59: { typeNum: 9, nameHi: 'चतुष्पाद', nameEn: 'Chatushpada', isVishti: false, isFixed: true },
    60: { typeNum: 10, nameHi: 'नाग', nameEn: 'Naga', isVishti: false, isFixed: true }
  };

  // Disha Shool by weekday (0=Sun..6=Sat)
  const DISHA_SHOOL = {
    0: { directionHi: 'पश्चिम', directionEn: 'West', pariharHi: 'पान या घी खाकर प्रस्थान करें', noteHi: 'रविवार को पश्चिम दिशा में दिशाशूल रहता है।' },
    1: { directionHi: 'पूर्व', directionEn: 'East', pariharHi: 'दर्पण देखकर या दूध पीकर प्रस्थान करें', noteHi: 'सोमवार को पूर्व दिशा में दिशाशूल रहता है।' },
    2: { directionHi: 'उत्तर', directionEn: 'North', pariharHi: 'गुड़ खाकर प्रस्थान करें', noteHi: 'मंगलवार को उत्तर दिशा में दिशाशूल रहता है।' },
    3: { directionHi: 'उत्तर', directionEn: 'North', pariharHi: 'तिल या धनिया खाकर प्रस्थान करें', noteHi: 'बुधवार को उत्तर दिशा में दिशाशूल रहता है।' },
    4: { directionHi: 'दक्षिण', directionEn: 'South', pariharHi: 'दही या जीरा खाकर प्रस्थान करें', noteHi: 'गुरुवार को दक्षिण दिशा में दिशाशूल रहता है।' },
    5: { directionHi: 'पश्चिम', directionEn: 'West', pariharHi: 'जौ या राई खाकर प्रस्थान करें', noteHi: 'शुक्रवार को पश्चिम दिशा में दिशाशूल रहता है।' },
    6: { directionHi: 'पूर्व', directionEn: 'East', pariharHi: 'अदरक या उड़द खाकर प्रस्थान करें', noteHi: 'शनिवार को पूर्व दिशा में दिशाशूल रहता है।' }
  };

  // Rahukaal, Yamaganda, Gulika 1-based slot (out of 8 equal day segments) by weekday (0=Sun..6=Sat)
  const RAHUKAAL_SLOT = [8, 2, 7, 5, 6, 4, 3];
  const YAMAGANDA_SLOT = [5, 4, 3, 2, 1, 7, 6];
  const GULIKA_SLOT = [7, 6, 5, 4, 3, 2, 1];

  // Choghadiya definitions
  const CHOGHADIYA_META = {
    udveg: { nameHi: 'उद्वेग', nameEn: 'Udveg', quality: 'अशुभ', rulerHi: 'सूर्य' },
    char: { nameHi: 'चर', nameEn: 'Char', quality: 'मध्यम', rulerHi: 'शुक्र' },
    labh: { nameHi: 'लाभ', nameEn: 'Labh', quality: 'शुभ', rulerHi: 'बुध' },
    amrit: { nameHi: 'अमृत', nameEn: 'Amrit', quality: 'शुभ', rulerHi: 'चंद्र' },
    kaal: { nameHi: 'काल', nameEn: 'Kaal', quality: 'अशुभ', rulerHi: 'शनि' },
    shubh: { nameHi: 'शुभ', nameEn: 'Shubh', quality: 'शुभ', rulerHi: 'बृहस्पति' },
    rog: { nameHi: 'रोग', nameEn: 'Rog', quality: 'अशुभ', rulerHi: 'मंगल' }
  };

  const CHOGHADIYA_DAY_CYCLE = ['udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh', 'rog'];
  const CHOGHADIYA_DAY_START = [0, 3, 6, 2, 5, 1, 4]; // Sun:Udveg, Mon:Amrit, Tue:Rog, Wed:Labh, Thu:Shubh, Fri:Char, Sat:Kaal
  const CHOGHADIYA_NIGHT_CYCLE = ['shubh', 'amrit', 'char', 'rog', 'kaal', 'labh', 'udveg'];
  const CHOGHADIYA_NIGHT_START = [0, 2, 4, 6, 1, 3, 5]; // Sun:Shubh, Mon:Char, Tue:Kaal, Wed:Udveg, Thu:Amrit, Fri:Rog, Sat:Labh

  // Chaldean Hora sequence: Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars
  const HORA_PLANETS = [
    { key: 'sun', planetHi: 'सूर्य', planetEn: 'Sun', quality: 'मध्यम', suitabilityHi: 'सरकारी कार्य, पदभार ग्रहण, अधिकार व प्रशासनिक कार्य' },
    { key: 'venus', planetHi: 'शुक्र', planetEn: 'Venus', quality: 'शुभ', suitabilityHi: 'विवाह, वाहन, वस्त्र, आभूषण, कला व भोग-विलास क्रय' },
    { key: 'mercury', planetHi: 'बुध', planetEn: 'Mercury', quality: 'शुभ', suitabilityHi: 'व्यापार, लेखा-जोखा, शिक्षा, अनुबंध, संवाद व निवेश' },
    { key: 'moon', planetHi: 'चंद्र', planetEn: 'Moon', quality: 'शुभ', suitabilityHi: 'गृह कार्य, यात्रा, जल/द्रव्य व्यापार, जनसंपर्क व रचनात्मक कार्य' },
    { key: 'saturn', planetHi: 'शनि', planetEn: 'Saturn', quality: 'अशुभ', suitabilityHi: 'भूमि, लोहा, मशीनरी, श्रम व दीर्घकालिक अनुशासन कार्य (मांगलिक कार्य वर्जित)' },
    { key: 'jupiter', planetHi: 'बृहस्पति', planetEn: 'Jupiter', quality: 'शुभ', suitabilityHi: 'सभी मांगलिक कार्य, संस्कार, विद्यारंभ, गृह प्रवेश, स्वर्ण व विवाह' },
    { key: 'mars', planetHi: 'मंगल', planetEn: 'Mars', quality: 'अशुभ', suitabilityHi: 'साहसिक कार्य, भूमि/निर्माण, शल्य क्रिया व तकनीकी कार्य (सौम्य कार्य वर्जित)' }
  ];
  // Weekday (0=Sun..6=Sat) starting index in HORA_PLANETS
  const HORA_WEEKDAY_START = [0, 3, 6, 2, 5, 1, 4];

  // Sarvartha Siddhi Yoga: weekday -> favorable Nakshatra numbers (1..27)
  const SARVARTHA_SIDDHI_MAP = {
    0: [1, 8, 12, 13, 19, 21, 26], // Sun: Ashwini, Pushya, U.Phalguni, Hasta, Mula, U.Ashadha, U.Bhadrapada
    1: [4, 5, 8, 17, 22],          // Mon: Rohini, Mrigashira, Pushya, Anuradha, Shravana
    2: [1, 3, 12, 9],              // Tue: Ashwini, Krittika, U.Phalguni, Ashlesha
    3: [3, 4, 5, 13, 17],          // Wed: Krittika, Rohini, Mrigashira, Hasta, Anuradha
    4: [1, 7, 8, 17, 27],          // Thu: Ashwini, Punarvasu, Pushya, Anuradha, Revati
    5: [1, 7, 17, 22, 27],         // Fri: Ashwini, Punarvasu, Anuradha, Shravana, Revati
    6: [4, 15, 22]                 // Sat: Rohini, Swati, Shravana
  };

  // Amrit Siddhi Yoga: weekday -> exact Nakshatra number
  const AMRIT_SIDDHI_MAP = {
    0: 13, // Sun + Hasta
    1: 5,  // Mon + Mrigashira
    2: 1,  // Tue + Ashwini
    3: 17, // Wed + Anuradha
    4: 8,  // Thu + Pushya
    5: 27, // Fri + Revati
    6: 4   // Sat + Rohini
  };

  // Tripushkar & Dwipushkar Nakshatras
  const TRIPUSHKAR_NAKS = [3, 7, 12, 16, 21, 25];
  const DWIPUSHKAR_NAKS = [5, 14, 23];

  // Tara Bala (1..9)
  const TARA_TABLE = {
    1: { taraNum: 1, nameHi: 'जन्म', nameEn: 'Janma', isShubh: true, status: 'मध्यम', scoreDelta: 2, noteHi: 'जन्म तारा — मध्यम शुभ, सामान्य कार्यों हेतु अनुकूल।' },
    2: { taraNum: 2, nameHi: 'संपत्', nameEn: 'Sampat', isShubh: true, status: 'शुभ', scoreDelta: 10, noteHi: 'संपत् तारा — अति शुभ, धन-समृद्धि व सफलतादायक।' },
    3: { taraNum: 3, nameHi: 'विपत्', nameEn: 'Vipat', isShubh: false, status: 'अशुभ', scoreDelta: -16, noteHi: 'विपत् तारा — अशुभ, बाधा व संकट की आशंका (त्याज्य)।' },
    4: { taraNum: 4, nameHi: 'क्षेम', nameEn: 'Kshema', isShubh: true, status: 'शुभ', scoreDelta: 8, noteHi: 'क्षेम तारा — शुभ, कल्याणकारी व सुरक्षित।' },
    5: { taraNum: 5, nameHi: 'प्रत्यरि', nameEn: 'Pratyari', isShubh: false, status: 'अशुभ', scoreDelta: -14, noteHi: 'प्रत्यरि तारा — अशुभ, विरोध व विलंबकारक (त्याज्य)।' },
    6: { taraNum: 6, nameHi: 'साधक', nameEn: 'Sadhaka', isShubh: true, status: 'शुभ', scoreDelta: 10, noteHi: 'साधक तारा — अति शुभ, कार्य सिद्धि देने वाला।' },
    7: { taraNum: 7, nameHi: 'वध', nameEn: 'Vadha', isShubh: false, status: 'अशुभ', scoreDelta: -20, noteHi: 'वध तारा — अत्यंत अशुभ, सर्वथा वर्जित।' },
    8: { taraNum: 8, nameHi: 'मित्र', nameEn: 'Mitra', isShubh: true, status: 'शुभ', scoreDelta: 8, noteHi: 'मित्र तारा — शुभ, सहयोग व अनुकूलता प्रदाता।' },
    9: { taraNum: 9, nameHi: 'अतिमित्र', nameEn: 'Atimitra', isShubh: true, status: 'शुभ', scoreDelta: 10, noteHi: 'अतिमित्र तारा — परम शुभ, सर्वोत्तम फलदायक।' }
  };

  const LUNAR_MONTHS_HI = [
    null,
    'चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद',
    'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'
  ];

  const GREGORIAN_MONTHS_HI = [
    null,
    'जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
  ];

  const GREGORIAN_MONTHS_EN = [
    null,
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Classical 28 Anandadi Yogas (Vara + 28-Nakshatra cycle with Abhijit at #22)
  const ANANDADI_YOGAS = [
    { nameHi: 'आनंद', nameEn: 'Ananda', quality: 'शुभ' },
    { nameHi: 'कालदण्ड', nameEn: 'Kaladanda', quality: 'अशुभ' },
    { nameHi: 'धूम्र', nameEn: 'Dhumra', quality: 'अशुभ' },
    { nameHi: 'धाता', nameEn: 'Dhata', quality: 'शुभ' },
    { nameHi: 'सौम्य', nameEn: 'Saumya', quality: 'शुभ' },
    { nameHi: 'ध्वांक्ष', nameEn: 'Dhwanksha', quality: 'अशुभ' },
    { nameHi: 'ध्वज', nameEn: 'Dhwaja', quality: 'शुभ' },
    { nameHi: 'श्रीवत्स', nameEn: 'Srivatsa', quality: 'शुभ' },
    { nameHi: 'वज्र', nameEn: 'Vajra', quality: 'अशुभ' },
    { nameHi: 'मुद्गर', nameEn: 'Mudgara', quality: 'अशुभ' },
    { nameHi: 'छत्र', nameEn: 'Chhatra', quality: 'शुभ' },
    { nameHi: 'मित्र', nameEn: 'Mitra', quality: 'शुभ' },
    { nameHi: 'मानस', nameEn: 'Manasa', quality: 'शुभ' },
    { nameHi: 'पद्म', nameEn: 'Padma', quality: 'शुभ' },
    { nameHi: 'लुम्बक', nameEn: 'Lumbaka', quality: 'अशुभ' },
    { nameHi: 'उत्पात', nameEn: 'Utpata', quality: 'अशुभ' },
    { nameHi: 'मृत्यु', nameEn: 'Mrityu', quality: 'अशुभ' },
    { nameHi: 'काण', nameEn: 'Kana', quality: 'अशुभ' },
    { nameHi: 'सिद्धि', nameEn: 'Siddhi', quality: 'शुभ' },
    { nameHi: 'शुभ', nameEn: 'Shubha', quality: 'शुभ' },
    { nameHi: 'अमृत', nameEn: 'Amrita', quality: 'शुभ' },
    { nameHi: 'मुसल', nameEn: 'Musala', quality: 'अशुभ' },
    { nameHi: 'गद', nameEn: 'Gada', quality: 'अशुभ' },
    { nameHi: 'मातंग', nameEn: 'Matanga', quality: 'शुभ' },
    { nameHi: 'राक्षस', nameEn: 'Rakshasa', quality: 'अशुभ' },
    { nameHi: 'चर', nameEn: 'Chara', quality: 'मध्यम' },
    { nameHi: 'स्थिर', nameEn: 'Sthira', quality: 'शुभ' },
    { nameHi: 'प्रवर्ध', nameEn: 'Pravardha', quality: 'शुभ' }
  ];

  // Exact Drik Panchang Dur Muhurtam 1-based slots out of 15 daytime Muhurtas by weekday (0=Sun..6=Sat)
  const DUR_MUHURTAM_SLOTS = {
    0: [14],      // Sun: 14th Muhurta
    1: [9, 12],   // Mon: 9th & 12th Muhurta
    2: [4],       // Tue: 4th Muhurta
    3: [8],       // Wed: 8th Muhurta (Abhijit slot)
    4: [6, 12],   // Thu: 6th & 12th Muhurta
    5: [4, 9],    // Fri: 4th & 9th Muhurta
    6: [1, 2]     // Sat: 1st & 2nd Muhurta
  };

  // =========================================================================
  // 4. ASTRONOMICAL MATH ENGINE (MEEUS SOLAR & LUNAR + LAHIRI AYANAMSA)
  // =========================================================================
  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;

  function norm360(deg) {
    let x = deg % 360;
    if (x < 0) x += 360;
    return x;
  }

  function sinD(d) { return Math.sin(d * DEG2RAD); }
  function cosD(d) { return Math.cos(d * DEG2RAD); }
  function tanD(d) { return Math.tan(d * DEG2RAD); }

  function parseDateStr(dateStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || '').trim());
    if (!m) {
      throw new Error('Invalid dateStr format (expected YYYY-MM-DD): ' + dateStr);
    }
    return { year: parseInt(m[1], 10), month: parseInt(m[2], 10), day: parseInt(m[3], 10) };
  }

  function formatDateStr(year, month, day) {
    const dt = new Date(Date.UTC(year, month - 1, day));
    const y = dt.getUTCFullYear();
    const mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const da = String(dt.getUTCDate()).padStart(2, '0');
    return y + '-' + mo + '-' + da;
  }

  function addDays(dateStr, deltaDays) {
    const { year, month, day } = parseDateStr(dateStr);
    const dt = new Date(Date.UTC(year, month - 1, day + deltaDays));
    return formatDateStr(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }

  function getWeekdayFromDateStr(dateStr) {
    const { year, month, day } = parseDateStr(dateStr);
    return new Date(Date.UTC(year, month - 1, day)).getUTCDay(); // 0=Sun..6=Sat
  }

  /**
   * Julian Day (UT) from Gregorian date + fractional UT hour.
   */
  function gregorianToJD(year, month, day, utHour) {
    let y = year;
    let m = month;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + (utHour / 24) + B - 1524.5;
    return jd;
  }

  /**
   * Lahiri (Chitrapaksha) Ayanamsa in degrees for given JD (UT).
   * Accurate to ~0.003 deg across 1900–2100.
   */
  function getLahiriAyanamsa(jdUT) {
    const T = (jdUT - 2451545.0) / 36525.0;
    // Standard IAU/Lahiri mean ayanamsa at J2000.0 = 23° 51' 11.76" = 23.853267°
    const meanAyan = 23.853267 + 1.396971278 * T + 0.0003086 * T * T;
    // Nutation in longitude (main terms) for true Chitrapaksha Lahiri
    const omega = norm360(125.04452 - 1934.136261 * T);
    const L = norm360(280.4665 + 36000.7698 * T);
    const Lp = norm360(218.3165 + 481267.8813 * T);
    const deltaPsiArcsec = -17.20 * sinD(omega) - 1.32 * sinD(2 * L) - 0.23 * sinD(2 * Lp) + 0.21 * sinD(2 * omega);
    return meanAyan + (deltaPsiArcsec / 3600.0);
  }

  /**
   * Meeus Ch. 25 Apparent Tropical Solar Ecliptic Longitude (degrees, accuracy < 0.01°).
   */
  function getSolarTropicalLongitude(jdUT) {
    const T = (jdUT - 2451545.0) / 36525.0;
    const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
    const C =
      (1.914602 - 0.004817 * T - 0.000014 * T * T) * sinD(M) +
      (0.019993 - 0.000101 * T) * sinD(2 * M) +
      0.000289 * sinD(3 * M);
    const trueLon = L0 + C;
    const omega = 125.04 - 1934.136 * T;
    const apparentLon = trueLon - 0.00569 - 0.00478 * sinD(omega);
    return norm360(apparentLon);
  }

  /**
   * Meeus Ch. 47 Apparent Tropical Lunar Ecliptic Longitude (degrees, accuracy ~0.01°).
   * Uses the 30 largest ELP-2000/82 periodic terms + additive perturbation terms + nutation.
   */
  const LUNAR_LON_TERMS = [
    // [D, M, Mp, F, coeff_1e-6_deg]
    [0, 0, 1, 0, 6288774],
    [2, 0, -1, 0, 1274027],
    [2, 0, 0, 0, 658314],
    [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116],
    [0, 0, 0, 2, -114332],
    [2, 0, -2, 0, 58793],
    [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322],
    [2, -1, 0, 0, 45758],
    [0, 1, -1, 0, -40923],
    [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383],
    [2, 0, 0, -2, 15327],
    [0, 0, 1, 2, -12528],
    [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675],
    [0, 0, 3, 0, 10034],
    [4, 0, -2, 0, 8548],
    [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766],
    [1, 0, -1, 0, -5163],
    [1, 1, 0, 0, 4987],
    [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994],
    [4, 0, 0, 0, 3861],
    [2, 0, -3, 0, 3665],
    [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602],
    [2, -1, -2, 0, 2390],
    [1, 0, 1, 0, -2348],
    [2, -2, 0, 0, 2236],
    [0, 1, 2, 0, -2120],
    [0, 2, 0, 0, -2069],
    [2, -2, -1, 0, 2048],
    [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595],
    [4, -1, -1, 0, 1215],
    [0, 0, 2, 2, -1110],
    [3, 0, -1, 0, -892]
  ];

  function getLunarTropicalLongitude(jdUT) {
    // Convert UT to approximate TT (DeltaT ~ 69s in 2020s)
    const jdTT = jdUT + 69.2 / 86400.0;
    const T = (jdTT - 2451545.0) / 36525.0;
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;

    const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
    const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
    const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
    const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
    const F = norm360(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

    const A1 = norm360(119.75 + 131.849 * T);
    const A2 = norm360(53.09 + 479264.290 * T);
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const E2 = E * E;

    let sumL = 0;
    for (let i = 0; i < LUNAR_LON_TERMS.length; i++) {
      const term = LUNAR_LON_TERMS[i];
      const dC = term[0], mC = term[1], mpC = term[2], fC = term[3], amp = term[4];
      const arg = dC * D + mC * M + mpC * Mp + fC * F;
      let val = amp * sinD(arg);
      if (Math.abs(mC) === 1) val *= E;
      else if (Math.abs(mC) === 2) val *= E2;
      sumL += val;
    }

    // Additive terms (Venus, Jupiter, Earth flattening)
    sumL += 3958 * sinD(A1) + 1962 * sinD(Lp - F) + 318 * sinD(A2);

    // Nutation in longitude (main terms)
    const omega = norm360(125.04452 - 1934.136261 * T);
    const Lsun = norm360(280.4665 + 36000.7698 * T);
    const deltaPsiDeg = (-17.20 * sinD(omega) - 1.32 * sinD(2 * Lsun) - 0.23 * sinD(2 * Lp)) / 3600.0;

    return norm360(Lp + sumL / 1000000.0 + deltaPsiDeg);
  }

  /**
   * Computes Sidereal Sun & Moon longitudes (Lahiri) for a given JD (UT).
   * Supports optional swisseph provider or direct override longitudes.
   */
  function getSiderealSunMoon(jdUT, swissephOpts) {
    const ayanamsa = getLahiriAyanamsa(jdUT);

    // Optional callback provider: swissephOpts.getLongitudes(jdUT) -> { sunLon, moonLon, isSidereal }
    if (swissephOpts && typeof swissephOpts.getLongitudes === 'function') {
      const res = swissephOpts.getLongitudes(jdUT);
      if (res && typeof res.sunLon === 'number' && typeof res.moonLon === 'number') {
        const isSid = res.isSidereal !== false;
        return {
          sunLon: isSid ? norm360(res.sunLon) : norm360(res.sunLon - ayanamsa),
          moonLon: isSid ? norm360(res.moonLon) : norm360(res.moonLon - ayanamsa),
          ayanamsa,
          source: 'swisseph'
        };
      }
    }

    // Optional direct override (only at exact reference JD if provided as static numbers)
    if (swissephOpts && typeof swissephOpts.sunLon === 'number' && typeof swissephOpts.moonLon === 'number' && swissephOpts._useStatic) {
      const isSid = swissephOpts.isSidereal !== false;
      return {
        sunLon: isSid ? norm360(swissephOpts.sunLon) : norm360(swissephOpts.sunLon - ayanamsa),
        moonLon: isSid ? norm360(swissephOpts.moonLon) : norm360(swissephOpts.moonLon - ayanamsa),
        ayanamsa,
        source: 'swisseph_override'
      };
    }

    const sunTrop = getSolarTropicalLongitude(jdUT);
    const moonTrop = getLunarTropicalLongitude(jdUT);
    return {
      sunLon: norm360(sunTrop - ayanamsa),
      moonLon: norm360(moonTrop - ayanamsa),
      ayanamsa,
      source: 'meeus_lahiri'
    };
  }

  /**
   * NOAA / Meeus Sunrise & Sunset calculation for dateStr, lat, lon, tzOffset.
   * Returns local minutes from midnight (sunriseMin, sunsetMin) and Julian Days (UT).
   */
  function calculateSunriseSunset(dateStr, lat, lon, tzOffset) {
    const { year, month, day } = parseDateStr(dateStr);
    // Approximate local noon in UT
    const jdNoonUT = gregorianToJD(year, month, day, 12.0 - tzOffset);

    function solarParams(jd) {
      const T = (jd - 2451545.0) / 36525.0;
      const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
      const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
      const e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
      const obliq0 = 23.0 + (26.0 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60.0) / 60.0;
      const omega = 125.04 - 1934.136 * T;
      const obliq = obliq0 + 0.00256 * cosD(omega);

      const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sinD(M) +
                (0.019993 - 0.000101 * T) * sinD(2 * M) +
                0.000289 * sinD(3 * M);
      const sunAppLon = norm360(L0 + C - 0.00569 - 0.00478 * sinD(omega));
      const decl = Math.asin(sinD(obliq) * sinD(sunAppLon)) * RAD2DEG;

      const y = Math.pow(tanD(obliq / 2), 2);
      const eqTimeMin = 4.0 * RAD2DEG * (
        y * sinD(2 * L0) -
        2 * e * sinD(M) +
        4 * e * y * sinD(M) * cosD(2 * L0) -
        0.5 * y * y * sinD(4 * L0) -
        1.25 * e * e * sinD(2 * M)
      );
      return { decl, eqTimeMin };
    }

    function solveEvent(isRise) {
      let jdEst = jdNoonUT + (isRise ? -0.25 : 0.25);
      let eventMin = isRise ? 360 : 1080;
      for (let iter = 0; iter < 3; iter++) {
        const { decl, eqTimeMin } = solarParams(jdEst);
        const zenith = 90.833;
        let cosHA = (cosD(zenith) / (cosD(lat) * cosD(decl))) - tanD(lat) * tanD(decl);
        cosHA = Math.max(-1, Math.min(1, cosHA));
        const haDeg = Math.acos(cosHA) * RAD2DEG;
        const solarNoonMin = 720 - 4 * lon - eqTimeMin + tzOffset * 60;
        eventMin = isRise ? (solarNoonMin - 4 * haDeg) : (solarNoonMin + 4 * haDeg);
        jdEst = gregorianToJD(year, month, day, (eventMin / 60.0) - tzOffset);
      }
      return { localMin: eventMin, jdUT: jdEst };
    }

    const rise = solveEvent(true);
    const set = solveEvent(false);

    return {
      sunriseMin: rise.localMin,
      sunsetMin: set.localMin,
      jdSunrise: rise.jdUT,
      jdSunset: set.jdUT,
      dayDurationMin: set.localMin - rise.localMin,
      nightDurationMin: 1440 - (set.localMin - rise.localMin)
    };
  }

  /**
   * Formats local minutes from midnight (can be > 1440 for next day) to readable strings.
   */
  function formatLocalMin(mins, showNextDayTag) {
    let nextDay = false;
    let m = Math.round(mins);
    while (m < 0) m += 1440;
    if (m >= 1440) {
      nextDay = true;
      m = m % 1440;
    }
    const hh24 = Math.floor(m / 60);
    const mm = m % 60;
    const ampm = hh24 >= 12 ? 'PM' : 'AM';
    let hh12 = hh24 % 12;
    if (hh12 === 0) hh12 = 12;
    const str12 = String(hh12).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ' ' + ampm + (showNextDayTag && nextDay ? ' (+1)' : '');
    const str24 = String(hh24).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
    return { str12, str24, nextDay };
  }

  function formatWindow(startMin, endMin, showNextDayTag) {
    return formatLocalMin(startMin, showNextDayTag).str12 + ' – ' + formatLocalMin(endMin, showNextDayTag).str12;
  }

  /**
   * Finds the exact JD (UT) when a monotonically increasing Panchang angle crosses targetDeg
   * starting from jdStart, searching up to maxDays (default 1.5 days).
   */
  function findCrossingJD(jdStart, angleFn, stepDeg, swissephOpts) {
    const startVal = angleFn(jdStart, swissephOpts);
    const currentIndex = Math.floor(startVal / stepDeg);
    const targetDeg = ((currentIndex + 1) * stepDeg) % 360;

    function signedDiff(val, target) {
      let d = val - target;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      return d;
    }

    // Coarse step (2 hours) until sign flips from negative to >= 0
    let jdLow = jdStart;
    let jdHigh = jdStart;
    const stepDays = 2.0 / 24.0;
    let found = false;
    for (let i = 1; i <= 24; i++) {
      const jdTest = jdStart + i * stepDays;
      const diff = signedDiff(angleFn(jdTest, swissephOpts), targetDeg);
      if (diff >= 0) {
        jdHigh = jdTest;
        jdLow = jdTest - stepDays;
        found = true;
        break;
      }
    }
    if (!found) return jdStart + 1.0;

    // Bisection to ~30 seconds precision
    for (let iter = 0; iter < 14; iter++) {
      const jdMid = 0.5 * (jdLow + jdHigh);
      if (signedDiff(angleFn(jdMid, swissephOpts), targetDeg) >= 0) {
        jdHigh = jdMid;
      } else {
        jdLow = jdMid;
      }
    }
    return 0.5 * (jdLow + jdHigh);
  }

  function jdToLocalMinRelativeToDate(jdUT, dateStr, tzOffset) {
    const { year, month, day } = parseDateStr(dateStr);
    const jdMidnightLocalUT = gregorianToJD(year, month, day, -tzOffset);
    return (jdUT - jdMidnightLocalUT) * 1440.0;
  }

  // Angle helpers for Tithi, Nakshatra, Yoga, Karana
  function tithiAngle(jd, sw) {
    const { sunLon, moonLon } = getSiderealSunMoon(jd, sw);
    return norm360(moonLon - sunLon);
  }
  function nakshatraAngle(jd, sw) {
    return getSiderealSunMoon(jd, sw).moonLon;
  }
  function yogaAngle(jd, sw) {
    const { sunLon, moonLon } = getSiderealSunMoon(jd, sw);
    return norm360(sunLon + moonLon);
  }

  function getKaranaInfo(karanaNum) {
    if (FIXED_KARANAS[karanaNum]) {
      return Object.assign({ num: karanaNum }, FIXED_KARANAS[karanaNum]);
    }
    // Karana 2..57 cycle through 7 Char Karanas (Bava..Vishti)
    const idx = (karanaNum - 2) % 7;
    return Object.assign({ num: karanaNum }, CHAR_KARANAS[idx]);
  }

  // =========================================================================
  // 5. PERSONAL CHANDRA BALA & TARA BALA CALCULATOR
  // =========================================================================
  function calculatePersonalBala({ clientMoonSignNum, clientMoonNakNum, transitMoonSignNum, transitMoonNakNum }) {
    const hasSign = Number.isInteger(clientMoonSignNum) && clientMoonSignNum >= 1 && clientMoonSignNum <= 12;
    const hasNak = Number.isInteger(clientMoonNakNum) && clientMoonNakNum >= 1 && clientMoonNakNum <= 27;
    if (!hasSign && !hasNak) return null;

    let chandraBala = null;
    if (hasSign) {
      const house = ((transitMoonSignNum - clientMoonSignNum + 12) % 12) + 1;
      const shubhHouses = [1, 3, 6, 7, 10, 11];
      const ashubhHouses = [4, 8, 12];
      let status, isShubh, scoreDelta, noteHi;
      if (shubhHouses.includes(house)) {
        status = 'शुभ';
        isShubh = true;
        scoreDelta = 12;
        noteHi = 'गोचर चंद्रमा जन्म राशि से ' + house + 'वें भाव में है — चंद्र बल उत्तम/शुभ है।';
      } else if (ashubhHouses.includes(house)) {
        status = 'अशुभ';
        isShubh = false;
        scoreDelta = house === 8 ? -22 : -15;
        noteHi = 'गोचर चंद्रमा जन्म राशि से ' + house + 'वें भाव (' + (house === 8 ? 'चंद्राष्टम' : house === 4 ? 'चतुर्थ चंद्र' : 'द्वादश चंद्र') + ') में है — चंद्र बल अशुभ है।';
      } else {
        status = 'मध्यम';
        isShubh = true;
        scoreDelta = 3;
        noteHi = 'गोचर चंद्रमा जन्म राशि से ' + house + 'वें भाव में है — चंद्र बल मध्यम (सामान्य शुभ) है।';
      }
      chandraBala = {
        transitHouse: house,
        clientMoonSignNum,
        clientMoonSignHi: RASHIS[clientMoonSignNum].nameHi,
        transitMoonSignNum,
        transitMoonSignHi: RASHIS[transitMoonSignNum].nameHi,
        status,
        isShubh,
        scoreDelta,
        noteHi
      };
    }

    let taraBala = null;
    if (hasNak) {
      const count = ((transitMoonNakNum - clientMoonNakNum + 27) % 27) + 1;
      const taraNum = ((count - 1) % 9) + 1;
      const meta = TARA_TABLE[taraNum];
      taraBala = {
        count,
        taraNum,
        clientMoonNakNum,
        clientMoonNakHi: NAKSHATRAS[clientMoonNakNum].nameHi,
        transitMoonNakNum,
        transitMoonNakHi: NAKSHATRAS[transitMoonNakNum].nameHi,
        nameHi: meta.nameHi,
        nameEn: meta.nameEn,
        isShubh: meta.isShubh,
        status: meta.status,
        scoreDelta: meta.scoreDelta,
        noteHi: meta.noteHi
      };
    }

    let overallStatus = 'शुभ';
    const cbBad = chandraBala && chandraBala.status === 'अशुभ';
    const tbBad = taraBala && taraBala.status === 'अशुभ';
    if (cbBad && tbBad) overallStatus = 'वर्जित';
    else if (cbBad || tbBad) overallStatus = 'मध्यम';
    else if ((!chandraBala || chandraBala.status === 'शुभ') && (!taraBala || taraBala.status === 'शुभ')) overallStatus = 'उत्तम';

    const parts = [];
    if (chandraBala) parts.push('चंद्र बल: ' + chandraBala.status + ' (' + chandraBala.transitHouse + 'वां भाव)');
    if (taraBala) parts.push('तारा बल: ' + taraBala.nameHi + ' (' + taraBala.status + ')');

    return {
      chandraBala,
      taraBala,
      overallStatus,
      summaryHi: parts.join(' | ')
    };
  }

  // =========================================================================
  // 6. CORE DAILY PANCHANG CALCULATOR
  // =========================================================================
  function calculateDailyPanchang(options) {
    const opts = options || {};
    const todayIso = formatDateStr(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
    const dateStr = opts.dateStr || opts.date || opts.startDateStr || todayIso;
    const loc = resolveLocationParams(opts);
    const lat = loc.lat;
    const lon = loc.lon;
    const tzOffset = loc.tzOffset;
    const cityName = loc.cityName;
    const clientMoon = extractClientMoonParams(opts);

    const swOpts = opts.swisseph || (typeof opts.sunLon === 'number' && typeof opts.moonLon === 'number'
      ? { sunLon: opts.sunLon, moonLon: opts.moonLon, isSidereal: opts.isSidereal !== false }
      : null);

    const sunTimes = calculateSunriseSunset(dateStr, lat, lon, tzOffset);
    const jdSunrise = sunTimes.jdSunrise;
    const weekday = getWeekdayFromDateStr(dateStr);
    const vara = VARAS[weekday];

    // Primary longitudes at local Sunrise (Udaya Tithi / Udaya Nakshatra)
    const risePos = getSiderealSunMoon(jdSunrise, swOpts ? Object.assign({}, swOpts, { _useStatic: true }) : null);
    const sunLon = risePos.sunLon;
    const moonLon = risePos.moonLon;

    // 1. Tithi (1..30)
    const tithiDiff = norm360(moonLon - sunLon);
    const tithiNum = Math.floor(tithiDiff / 12.0) + 1; // 1..30
    const isShukla = tithiNum <= 15;
    const pakshaNum = isShukla ? tithiNum : tithiNum - 15; // 1..15
    const paksha = isShukla
      ? { code: 'shukla', nameHi: 'शुक्ल पक्ष', nameEn: 'Shukla Paksha' }
      : { code: 'krishna', nameHi: 'कृष्ण पक्ष', nameEn: 'Krishna Paksha' };

    let tithiNameHi, tithiNameEn, tithiGroup;
    if (tithiNum === 30) {
      tithiNameHi = 'अमावस्या';
      tithiNameEn = 'Amavasya';
      tithiGroup = 'पूर्णा';
    } else {
      tithiNameHi = TITHI_NAMES_15[pakshaNum].hi;
      tithiNameEn = TITHI_NAMES_15[pakshaNum].en;
      tithiGroup = TITHI_NAMES_15[pakshaNum].group;
    }

    const tithiEndJD = findCrossingJD(jdSunrise, tithiAngle, 12.0, swOpts);
    const tithiEndMin = jdToLocalMinRelativeToDate(tithiEndJD, dateStr, tzOffset);
    const nextTithiNum = (tithiNum % 30) + 1;
    const nextTithiHi = nextTithiNum === 30 ? 'अमावस्या' : TITHI_NAMES_15[nextTithiNum <= 15 ? nextTithiNum : nextTithiNum - 15].hi;

    const tithi = {
      num: tithiNum,
      pakshaNum,
      nameHi: tithiNameHi,
      nameEn: tithiNameEn,
      fullNameHi: paksha.nameHi + ' ' + tithiNameHi,
      fullNameEn: paksha.nameEn + ' ' + tithiNameEn,
      group: tithiGroup,
      isRikta: pakshaNum === 4 || pakshaNum === 9 || pakshaNum === 14,
      isAmavasya: tithiNum === 30,
      isPurnima: tithiNum === 15,
      progressPct: Math.round(((tithiDiff % 12.0) / 12.0) * 100),
      endsAt: formatLocalMin(tithiEndMin, true).str12,
      endsAt24: formatLocalMin(tithiEndMin, true).str24,
      nextTithiHi
    };

    // 2. Nakshatra (1..27) + Pada (1..4)
    const nakStep = 360.0 / 27.0; // 13.333333...
    const nakNum = Math.floor(moonLon / nakStep) + 1;
    const nakOffsetDeg = moonLon - (nakNum - 1) * nakStep;
    const pada = Math.floor(nakOffsetDeg / (nakStep / 4.0)) + 1;
    const nakMeta = NAKSHATRAS[nakNum];
    const nakEndJD = findCrossingJD(jdSunrise, nakshatraAngle, nakStep, swOpts);
    const nakEndMin = jdToLocalMinRelativeToDate(nakEndJD, dateStr, tzOffset);
    const nextNakNum = (nakNum % 27) + 1;

    const nakshatra = {
      num: nakNum,
      nameHi: nakMeta.nameHi,
      nameEn: nakMeta.nameEn,
      pada,
      lordHi: nakMeta.lordHi,
      lordEn: nakMeta.lordEn,
      natureHi: nakMeta.natureHi,
      endsAt: formatLocalMin(nakEndMin, true).str12,
      endsAt24: formatLocalMin(nakEndMin, true).str24,
      nextNakshatraHi: NAKSHATRAS[nextNakNum].nameHi
    };

    // 3. Yoga (27 Nitya Yogas)
    const yogaDeg = norm360(sunLon + moonLon);
    const yogaNum = Math.floor(yogaDeg / nakStep) + 1;
    const yogaMeta = NITYA_YOGAS[yogaNum];
    const yogaEndJD = findCrossingJD(jdSunrise, yogaAngle, nakStep, swOpts);
    const yogaEndMin = jdToLocalMinRelativeToDate(yogaEndJD, dateStr, tzOffset);

    const yoga = {
      num: yogaNum,
      nameHi: yogaMeta.nameHi,
      nameEn: yogaMeta.nameEn,
      quality: yogaMeta.quality,
      endsAt: formatLocalMin(yogaEndMin, true).str12,
      endsAt24: formatLocalMin(yogaEndMin, true).str24
    };

    // 4. Karana (1..60)
    const karanaNum = Math.floor(tithiDiff / 6.0) + 1;
    const karanaMeta = getKaranaInfo(karanaNum);
    const karanaEndJD = findCrossingJD(jdSunrise, tithiAngle, 6.0, swOpts);
    const karanaEndMin = jdToLocalMinRelativeToDate(karanaEndJD, dateStr, tzOffset);

    const karana = {
      num: karanaNum,
      typeNum: karanaMeta.typeNum,
      nameHi: karanaMeta.nameHi,
      nameEn: karanaMeta.nameEn,
      isVishti: karanaMeta.isVishti,
      isFixed: karanaMeta.isFixed,
      endsAt: formatLocalMin(karanaEndMin, true).str12,
      endsAt24: formatLocalMin(karanaEndMin, true).str24
    };

    const nextKaranaNum = (karanaNum % 60) + 1;
    const nextKaranaMeta = getKaranaInfo(nextKaranaNum);
    const secondKaranaEndJD = findCrossingJD(karanaEndJD + 0.001, tithiAngle, 6.0, swOpts);
    const secondKaranaEndMin = jdToLocalMinRelativeToDate(secondKaranaEndJD, dateStr, tzOffset);
    const secondKarana = {
      num: nextKaranaNum,
      typeNum: nextKaranaMeta.typeNum,
      nameHi: nextKaranaMeta.nameHi,
      nameEn: nextKaranaMeta.nameEn,
      isVishti: nextKaranaMeta.isVishti,
      isFixed: nextKaranaMeta.isFixed,
      endsAt: formatLocalMin(secondKaranaEndMin, true).str12,
      endsAt24: formatLocalMin(secondKaranaEndMin, true).str24
    };

    // 5. Moon Sign & Sun Sign
    const moonSignNum = Math.floor(moonLon / 30.0) + 1;
    const sunSignNum = Math.floor(sunLon / 30.0) + 1;
    const moonSign = {
      num: moonSignNum,
      nameHi: RASHIS[moonSignNum].nameHi,
      nameEn: RASHIS[moonSignNum].nameEn,
      lordHi: RASHIS[moonSignNum].lordHi,
      degInSign: Number((moonLon % 30.0).toFixed(2)),
      siderealLon: Number(moonLon.toFixed(4))
    };
    const sunSign = {
      num: sunSignNum,
      nameHi: RASHIS[sunSignNum].nameHi,
      nameEn: RASHIS[sunSignNum].nameEn,
      lordHi: RASHIS[sunSignNum].lordHi,
      degInSign: Number((sunLon % 30.0).toFixed(2)),
      siderealLon: Number(sunLon.toFixed(4))
    };

    // 6. Sunrise & Sunset
    const sunriseFmt = formatLocalMin(sunTimes.sunriseMin, false);
    const sunsetFmt = formatLocalMin(sunTimes.sunsetMin, false);
    const sunrise = sunriseFmt.str12;
    const sunset = sunsetFmt.str12;

    // 6b. Sun Nakshatra (Surya Nakshatra)
    const sunNakNum = Math.floor(sunLon / nakStep) + 1;
    const sunNakOffsetDeg = sunLon - (sunNakNum - 1) * nakStep;
    const sunNakPada = Math.floor(sunNakOffsetDeg / (nakStep / 4.0)) + 1;
    const sunNakMeta = NAKSHATRAS[sunNakNum];
    const sunNakshatra = {
      num: sunNakNum,
      nameHi: sunNakMeta.nameHi,
      nameEn: sunNakMeta.nameEn,
      pada: sunNakPada,
      lordHi: sunNakMeta.lordHi,
      lordEn: sunNakMeta.lordEn
    };

    // 6c. Samvat, Lunar Month (Amanta & Purnimanta), Ritu & Ayana
    const parsedDt = parseDateStr(dateStr);
    const jdPrevAmaEst = jdSunrise - (tithiDiff / 360.0) * 29.530588;
    const jdNextAmaEst = jdSunrise + ((360.0 - tithiDiff) / 360.0) * 29.530588;
    const sunSignAtPrevAma = Math.floor(getSiderealSunMoon(jdPrevAmaEst, swOpts).sunLon / 30.0) + 1;
    const sunSignAtNextAma = Math.floor(getSiderealSunMoon(jdNextAmaEst, swOpts).sunLon / 30.0) + 1;
    const isAdhikaMasa = sunSignAtPrevAma === sunSignAtNextAma;
    const amantaMonthNum = (sunSignAtPrevAma % 12) + 1;
    const purnimantaMonthNum = (isShukla || isAdhikaMasa) ? amantaMonthNum : ((amantaMonthNum % 12) + 1);
    const amantaMonthHi = (isAdhikaMasa ? 'अधिक ' : '') + LUNAR_MONTHS_HI[amantaMonthNum];
    const purnimantaMonthHi = (isAdhikaMasa ? 'अधिक ' : '') + LUNAR_MONTHS_HI[purnimantaMonthNum];

    let vikramSamvat;
    if (parsedDt.month <= 2) {
      vikramSamvat = parsedDt.year + 56;
    } else if (parsedDt.month >= 5) {
      vikramSamvat = parsedDt.year + 57;
    } else {
      // March–April transition on Chaitra Shukla Pratipada
      vikramSamvat = (amantaMonthNum === 12 || (purnimantaMonthNum === 1 && !isShukla))
        ? (parsedDt.year + 56)
        : (parsedDt.year + 57);
    }
    const shakaSamvat = vikramSamvat - 135;

    let rituHi;
    if (sunSignNum === 12 || sunSignNum === 1) rituHi = 'वसंत';
    else if (sunSignNum === 2 || sunSignNum === 3) rituHi = 'ग्रीष्म';
    else if (sunSignNum === 4 || sunSignNum === 5) rituHi = 'वर्षा';
    else if (sunSignNum === 6 || sunSignNum === 7) rituHi = 'शरद';
    else if (sunSignNum === 8 || sunSignNum === 9) rituHi = 'हेमंत';
    else rituHi = 'शिशिर';

    const ayanaHi = (sunSignNum >= 10 || sunSignNum <= 3) ? 'उत्तरायण' : 'दक्षिणायन';
    const samvat = {
      vikramSamvat,
      shakaSamvat,
      purnimantaMonthHi,
      amantaMonthHi,
      rituHi,
      ayanaHi
    };

    // 6d. Moonrise & Moonset (accurate estimate from sunrise/sunset + Sun-Moon elongation)
    const estMoonriseMin0 = (sunTimes.sunriseMin + (tithiDiff / 360.0) * 1440.0) % 1440;
    const jdEstMoonrise = gregorianToJD(parsedDt.year, parsedDt.month, parsedDt.day, (estMoonriseMin0 / 60.0) - tzOffset);
    const elongAtMoonrise = tithiAngle(jdEstMoonrise, swOpts);
    const moonriseMin = (sunTimes.sunriseMin + (elongAtMoonrise / 360.0) * 1440.0) % 1440;

    const estMoonsetMin0 = (sunTimes.sunsetMin + (tithiDiff / 360.0) * 1440.0) % 1440;
    const jdEstMoonset = gregorianToJD(parsedDt.year, parsedDt.month, parsedDt.day, (estMoonsetMin0 / 60.0) - tzOffset);
    const elongAtMoonset = tithiAngle(jdEstMoonset, swOpts);
    const moonsetMin = (sunTimes.sunsetMin + (elongAtMoonset / 360.0) * 1440.0) % 1440;

    const moonrise = formatLocalMin(moonriseMin, false).str12;
    const moonset = formatLocalMin(moonsetMin, false).str12;

    // 6e. Classical 28-Anandadi Yoga (Vara + 28-Nakshatra cycle)
    let nak28 = nakNum <= 21 ? nakNum : (nakNum + 1);
    if (moonLon >= 276.6666667 && moonLon < 280.8888889) {
      nak28 = 22; // Abhijit Nakshatra span
    }
    const anandadiStartNak = weekday * 4 + 1;
    const anandadiIdx = (((nak28 - anandadiStartNak) % 28) + 28) % 28;
    const anandadiMeta = ANANDADI_YOGAS[anandadiIdx];
    const anandadiYoga = {
      nameHi: anandadiMeta.nameHi,
      nameEn: anandadiMeta.nameEn,
      quality: anandadiMeta.quality
    };

    // 7. Inauspicious Windows (Rahukaal, Yamaganda, Gulika)
    const segDay = sunTimes.dayDurationMin / 8.0;
    function daySlotWindow(slot1Based, labelHi) {
      const sMin = sunTimes.sunriseMin + (slot1Based - 1) * segDay;
      const eMin = sMin + segDay;
      return {
        start: formatLocalMin(sMin, false).str12,
        end: formatLocalMin(eMin, false).str12,
        startMin: Math.round(sMin),
        endMin: Math.round(eMin),
        window: formatWindow(sMin, eMin, false),
        labelHi
      };
    }

    const rahukaal = daySlotWindow(RAHUKAAL_SLOT[weekday], 'राहुकाल');
    const yamaganda = daySlotWindow(YAMAGANDA_SLOT[weekday], 'यमगण्ड');
    const gulika = daySlotWindow(GULIKA_SLOT[weekday], 'गुलिक काल');
    const dishaShool = DISHA_SHOOL[weekday];

    // 8. Bhadra (Vishti Karana) detection across the 24-hour Panchang day
    let bhadraActive = false;
    let bhadraStartMin = null;
    let bhadraEndMin = null;
    if (karana.isVishti) {
      bhadraActive = true;
      bhadraStartMin = sunTimes.sunriseMin;
      bhadraEndMin = karanaEndMin;
    } else if (nextKaranaMeta.isVishti && karanaEndMin < sunTimes.sunriseMin + 1440) {
      bhadraActive = true;
      bhadraStartMin = karanaEndMin;
      bhadraEndMin = secondKaranaEndMin;
    }

    // Classical Bhadra Vaas based on Moon Rashi
    let bhadraVaasHi = 'नहीं';
    let bhadraVaasEn = 'None';
    let bhadraSeverity = 'none';
    let bhadraNoteHi = 'आज भद्रा नहीं है।';
    if (bhadraActive) {
      if ([4, 5, 11, 12].includes(moonSignNum)) {
        bhadraVaasHi = 'पृथ्वी लोक (मृत्युलोक)';
        bhadraVaasEn = 'Earth (Prithvi Loka)';
        bhadraSeverity = 'high';
        bhadraNoteHi = 'पृथ्वी लोक की भद्रा (अशुभ) — इस अवधि में शुभ व मांगलिक कार्य वर्जित हैं।';
      } else if ([1, 2, 3, 8].includes(moonSignNum)) {
        bhadraVaasHi = 'स्वर्ग लोक';
        bhadraVaasEn = 'Heaven (Swarga Loka)';
        bhadraSeverity = 'low';
        bhadraNoteHi = 'स्वर्ग लोक की भद्रा — पृथ्वी पर दोष न्यून, सामान्य कार्यों में विशेष बाधा नहीं।';
      } else {
        bhadraVaasHi = 'पाताल लोक';
        bhadraVaasEn = 'Netherworld (Patala Loka)';
        bhadraSeverity = 'low';
        bhadraNoteHi = 'पाताल लोक की भद्रा — धन-लाभदायक व पृथ्वी पर अशुभ प्रभाव न्यून।';
      }
    }

    const bhadra = {
      active: bhadraActive,
      start: bhadraActive ? formatLocalMin(bhadraStartMin, true).str12 : null,
      end: bhadraActive ? formatLocalMin(bhadraEndMin, true).str12 : null,
      window: bhadraActive ? formatWindow(bhadraStartMin, bhadraEndMin, true) : 'नहीं',
      vaasHi: bhadraVaasHi,
      vaasEn: bhadraVaasEn,
      severity: bhadraSeverity,
      noteHi: bhadraNoteHi
    };

    // 9. Panchak (धनिष्ठा उत्तरार्ध [Pada 3-4, Moon >= 300°] से रेवती अंत [360°] तक)
    const panchakActive = moonLon >= 300.0 && moonLon < 360.0;
    const panchakWeekdayTypes = {
      0: 'रोग पंचक',
      1: 'राज पंचक',
      2: 'अग्नि पंचक',
      3: 'दोषरहित/सामान्य पंचक',
      4: 'दोषरहित/सामान्य पंचक',
      5: 'चोर पंचक',
      6: 'मृत्यु पंचक'
    };
    const panchak = {
      active: panchakActive,
      typeHi: panchakActive ? panchakWeekdayTypes[weekday] : 'नहीं',
      noteHi: panchakActive
        ? 'पंचक सक्रिय (' + panchakWeekdayTypes[weekday] + ') — दक्षिण दिशा यात्रा, छत डालना, चारपाई बनवाना व काष्ठ संचय वर्जित।'
        : 'आज पंचक नहीं है।'
    };

    // 10. Auspicious Windows: Abhijit Muhurta, Brahma Muhurta, Amrit Kaal
    const muhurtaLen = sunTimes.dayDurationMin / 15.0; // 1 Muhurta = 1/15 of day (~48 min)
    const abhijitStartMin = sunTimes.sunriseMin + 7 * muhurtaLen;
    const abhijitEndMin = sunTimes.sunriseMin + 8 * muhurtaLen;
    const abhijitMuhurta = {
      start: formatLocalMin(abhijitStartMin, false).str12,
      end: formatLocalMin(abhijitEndMin, false).str12,
      startMin: Math.round(abhijitStartMin),
      endMin: Math.round(abhijitEndMin),
      window: formatWindow(abhijitStartMin, abhijitEndMin, false),
      available: weekday !== 3,
      noteHi: weekday === 3
        ? 'बुधवार को अभिजीत मुहूर्त सामान्यतः त्याज्य माना जाता है (अत्यावश्यक स्थिति में ही प्रयुक्त)।'
        : 'दिन का सर्वोत्तम अभिजीत मुहूर्त (अधिकांश शुभ कार्यों हेतु श्रेष्ठ)।'
    };

    // Amrit Kaal (Nakshatra-based 4-ghati / ~96 min window relative to Nakshatra span)
    const nakStartOffsetFrac = (nakOffsetDeg / nakStep);
    const approxNakTotalMin = (nakEndMin - sunTimes.sunriseMin) / Math.max(0.05, 1 - nakStartOffsetFrac);
    const nakStartMinEst = nakEndMin - approxNakTotalMin;
    const amritOffsetFrac = nakMeta.amritStartGhati / 60.0;
    let amritStartMin = nakStartMinEst + amritOffsetFrac * approxNakTotalMin;
    let amritEndMin = amritStartMin + (4.0 / 60.0) * approxNakTotalMin;
    // Clamp gracefully within the Panchang day if shifted far before sunrise
    if (amritEndMin < sunTimes.sunriseMin) {
      amritStartMin += approxNakTotalMin;
      amritEndMin += approxNakTotalMin;
    }
    const amritKaal = {
      start: formatLocalMin(amritStartMin, true).str12,
      end: formatLocalMin(amritEndMin, true).str12,
      window: formatWindow(amritStartMin, amritEndMin, true),
      noteHi: nakMeta.nameHi + ' नक्षत्र आधारित अमृत काल।'
    };

    const brahmaMuhurta = {
      start: formatLocalMin(sunTimes.sunriseMin - 96, false).str12,
      end: formatLocalMin(sunTimes.sunriseMin - 48, false).str12,
      window: formatWindow(sunTimes.sunriseMin - 96, sunTimes.sunriseMin - 48, false)
    };

    // Additional Iconic Drik Panchang Auspicious Muhurtas
    const vijayaStartMin = sunTimes.sunriseMin + 10 * muhurtaLen;
    const vijayaEndMin = sunTimes.sunriseMin + 11 * muhurtaLen;
    const vijayaMuhurta = {
      start: formatLocalMin(vijayaStartMin, false).str12,
      end: formatLocalMin(vijayaEndMin, false).str12,
      startMin: Math.round(vijayaStartMin),
      endMin: Math.round(vijayaEndMin),
      window: formatWindow(vijayaStartMin, vijayaEndMin, false)
    };

    const godhuliStartMin = sunTimes.sunsetMin - 12;
    const godhuliEndMin = sunTimes.sunsetMin + 12;
    const godhuliMuhurta = {
      start: formatLocalMin(godhuliStartMin, false).str12,
      end: formatLocalMin(godhuliEndMin, false).str12,
      startMin: Math.round(godhuliStartMin),
      endMin: Math.round(godhuliEndMin),
      window: formatWindow(godhuliStartMin, godhuliEndMin, false)
    };

    const sayahnaStartMin = sunTimes.sunsetMin;
    const sayahnaEndMin = sunTimes.sunsetMin + 72;
    const sayahnaSandhya = {
      start: formatLocalMin(sayahnaStartMin, false).str12,
      end: formatLocalMin(sayahnaEndMin, false).str12,
      startMin: Math.round(sayahnaStartMin),
      endMin: Math.round(sayahnaEndMin),
      window: formatWindow(sayahnaStartMin, sayahnaEndMin, false)
    };

    const nightMuhurtaLen = sunTimes.nightDurationMin / 15.0;
    const nishitaStartMin = sunTimes.sunsetMin + 7 * nightMuhurtaLen;
    const nishitaEndMin = sunTimes.sunsetMin + 8 * nightMuhurtaLen;
    const nishitaMuhurta = {
      start: formatLocalMin(nishitaStartMin, true).str12,
      end: formatLocalMin(nishitaEndMin, true).str12,
      startMin: Math.round(nishitaStartMin),
      endMin: Math.round(nishitaEndMin),
      window: formatWindow(nishitaStartMin, nishitaEndMin, true)
    };

    // Dur Muhurtam (1–2 daily slots out of 15 daytime Muhurtas, exact Drik Panchang formula)
    const durMuhurtam = (DUR_MUHURTAM_SLOTS[weekday] || []).map((slotNum) => {
      const sMin = sunTimes.sunriseMin + (slotNum - 1) * muhurtaLen;
      const eMin = sMin + muhurtaLen;
      return {
        muhurtaNum: slotNum,
        start: formatLocalMin(sMin, false).str12,
        end: formatLocalMin(eMin, false).str12,
        startMin: Math.round(sMin),
        endMin: Math.round(eMin),
        window: formatWindow(sMin, eMin, false)
      };
    });

    // 11. Special Yogas
    const specialYogas = [];
    if ((SARVARTHA_SIDDHI_MAP[weekday] || []).includes(nakNum)) {
      specialYogas.push({
        code: 'sarvartha_siddhi',
        nameHi: 'सर्वार्थ सिद्धि योग',
        nameEn: 'Sarvartha Siddhi Yoga',
        descriptionHi: vara.nameHi + ' एवं ' + nakMeta.nameHi + ' नक्षत्र के संयोग से सर्वकार्य सिद्धि योग।'
      });
    }
    if (AMRIT_SIDDHI_MAP[weekday] === nakNum) {
      specialYogas.push({
        code: 'amrit_siddhi',
        nameHi: 'अमृत सिद्धि योग',
        nameEn: 'Amrit Siddhi Yoga',
        descriptionHi: vara.nameHi + ' एवं ' + nakMeta.nameHi + ' नक्षत्र से परम शुभ अमृत सिद्धि योग।'
      });
    }
    if (weekday === 0 && nakNum === 8) {
      specialYogas.push({
        code: 'ravi_pushya',
        nameHi: 'रवि पुष्य योग',
        nameEn: 'Ravi Pushya Yoga',
        descriptionHi: 'रविवार को पुष्य नक्षत्र — स्वर्ण, वाहन, व्यापार, औषधि व निवेश हेतु अत्यंत शुभ।'
      });
    }
    if (weekday === 4 && nakNum === 8) {
      specialYogas.push({
        code: 'guru_pushya',
        nameHi: 'गुरु पुष्य योग',
        nameEn: 'Guru Pushya Yoga',
        descriptionHi: 'गुरुवार को पुष्य नक्षत्र — स्वर्ण, संपत्ति, व्यापार, शिक्षा व मांगलिक क्रय हेतु महायोग।'
      });
    }
    const isBhadraTithi = pakshaNum === 2 || pakshaNum === 7 || pakshaNum === 12;
    if ([0, 2, 6].includes(weekday) && isBhadraTithi && TRIPUSHKAR_NAKS.includes(nakNum)) {
      specialYogas.push({
        code: 'tripushkar',
        nameHi: 'त्रिपुष्कर योग',
        nameEn: 'Tripushkar Yoga',
        descriptionHi: 'शुभ कर्म, निवेश व क्रय का तिगुना फल देने वाला योग (अशुभ/हानि कार्य से बचें)।'
      });
    }
    if ([0, 2, 6].includes(weekday) && isBhadraTithi && DWIPUSHKAR_NAKS.includes(nakNum)) {
      specialYogas.push({
        code: 'dwipushkar',
        nameHi: 'द्विपुष्कर योग',
        nameEn: 'Dwipushkar Yoga',
        descriptionHi: 'शुभ कर्म, संपत्ति व व्यापारिक लाभ का दोगुना फल देने वाला योग।'
      });
    }

    // 12. Choghadiya (8 Day + 8 Night)
    const dayChoghadiya = [];
    const dayStartIdx = CHOGHADIYA_DAY_START[weekday];
    for (let i = 0; i < 8; i++) {
      const key = CHOGHADIYA_DAY_CYCLE[(dayStartIdx + i) % 7];
      const meta = CHOGHADIYA_META[key];
      const sMin = sunTimes.sunriseMin + i * segDay;
      const eMin = sMin + segDay;
      dayChoghadiya.push({
        slot: i + 1,
        key,
        nameHi: meta.nameHi,
        nameEn: meta.nameEn,
        quality: meta.quality,
        rulerHi: meta.rulerHi,
        start: formatLocalMin(sMin, false).str12,
        end: formatLocalMin(eMin, false).str12,
        startMin: Math.round(sMin),
        endMin: Math.round(eMin)
      });
    }

    const nightChoghadiya = [];
    const segNight = sunTimes.nightDurationMin / 8.0;
    const nightStartIdx = CHOGHADIYA_NIGHT_START[weekday];
    for (let i = 0; i < 8; i++) {
      const key = CHOGHADIYA_NIGHT_CYCLE[(nightStartIdx + i) % 7];
      const meta = CHOGHADIYA_META[key];
      const sMin = sunTimes.sunsetMin + i * segNight;
      const eMin = sMin + segNight;
      nightChoghadiya.push({
        slot: i + 1,
        key,
        nameHi: meta.nameHi,
        nameEn: meta.nameEn,
        quality: meta.quality,
        rulerHi: meta.rulerHi,
        start: formatLocalMin(sMin, true).str12,
        end: formatLocalMin(eMin, true).str12,
        startMin: Math.round(sMin),
        endMin: Math.round(eMin)
      });
    }

    // 13. Planetary Hora (12 Day + 12 Night)
    const horaDay = [];
    const horaNight = [];
    const dayHoraLen = sunTimes.dayDurationMin / 12.0;
    const nightHoraLen = sunTimes.nightDurationMin / 12.0;
    const horaStartIdx = HORA_WEEKDAY_START[weekday];

    for (let i = 0; i < 12; i++) {
      const p = HORA_PLANETS[(horaStartIdx + i) % 7];
      const sMin = sunTimes.sunriseMin + i * dayHoraLen;
      const eMin = sMin + dayHoraLen;
      horaDay.push({
        hourIndex: i + 1,
        period: 'day',
        planetHi: p.planetHi,
        planetEn: p.planetEn,
        quality: p.quality,
        suitabilityHi: p.suitabilityHi,
        start: formatLocalMin(sMin, false).str12,
        end: formatLocalMin(eMin, false).str12
      });
    }
    for (let i = 0; i < 12; i++) {
      const p = HORA_PLANETS[(horaStartIdx + 12 + i) % 7];
      const sMin = sunTimes.sunsetMin + i * nightHoraLen;
      const eMin = sMin + nightHoraLen;
      horaNight.push({
        hourIndex: i + 13,
        period: 'night',
        planetHi: p.planetHi,
        planetEn: p.planetEn,
        quality: p.quality,
        suitabilityHi: p.suitabilityHi,
        start: formatLocalMin(sMin, true).str12,
        end: formatLocalMin(eMin, true).str12
      });
    }

    // 14. Personal Chandra Bala & Tara Bala (optional)
    const personalBala = calculatePersonalBala({
      clientMoonSignNum: clientMoon.clientMoonSignNum,
      clientMoonNakNum: clientMoon.clientMoonNakNum,
      transitMoonSignNum: moonSignNum,
      transitMoonNakNum: nakNum
    });

    return {
      dateStr,
      location: { cityName, lat, lon, tzOffset },
      astroSource: risePos.source,
      ayanamsa: Number(risePos.ayanamsa.toFixed(4)),
      samvat,
      vara,
      paksha,
      tithi,
      nakshatra,
      sunNakshatra,
      yoga,
      karana,
      secondKarana,
      anandadiYoga,
      moonSign,
      sunSign,
      sunrise,
      sunset,
      moonrise,
      moonset,
      sunrise24: sunriseFmt.str24,
      sunset24: sunsetFmt.str24,
      dayDurationMin: Math.round(sunTimes.dayDurationMin),
      inauspicious: {
        rahukaal,
        yamaganda,
        gulika,
        durMuhurtam,
        dishaShool,
        bhadra,
        panchak
      },
      auspicious: {
        brahmaMuhurta,
        abhijitMuhurta,
        vijayaMuhurta,
        godhuliMuhurta,
        sayahnaSandhya,
        nishitaMuhurta,
        amritKaal,
        specialYogas
      },
      choghadiya: {
        day: dayChoghadiya,
        night: nightChoghadiya
      },
      hora: {
        day: horaDay,
        night: horaNight
      },
      personalBala
    };
  }

  // =========================================================================
  // 7. 12 COMPLETE MODERN + TRADITIONAL MUHURTA CATEGORIES (MUHURTA CHINTAMANI)
  // =========================================================================
  const MUHURTA_CATEGORIES = {
    vivah: {
      id: 'vivah',
      nameHi: 'विवाह मुहूर्त',
      nameEn: 'Marriage (Vivah)',
      group: 'sanskar',
      descriptionHi: 'निर्णय सागर पंचांग (संवत् 2083-84) एवं मुहूर्त चिंतामणि के अनुसार विवाह हेतु शुभ तिथियां (खरमास/भद्रा/पंचक वर्जित)।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [4, 5, 10, 12, 13, 15, 17, 19, 21, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: false,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: true,
      sourceRef: 'मुहूर्त चिंतामणि / निर्णय सागर पंचांग'
    },
    sagai_roka: {
      id: 'sagai_roka',
      nameHi: 'सगाई / रोका / वाग्दान',
      nameEn: 'Engagement / Ring Ceremony (Vagdan)',
      group: 'sanskar',
      descriptionHi: 'सगाई, रोका व टीका हेतु सौम्य वार, मृदु-क्षिप्र नक्षत्र एवं भद्रा-रिक्ता वर्जित मुहूर्त।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [4, 5, 7, 8, 12, 13, 15, 17, 21, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: true,
      sourceRef: 'धर्मसिंधु / मुहूर्त चिंतामणि'
    },
    griha_pravesh: {
      id: 'griha_pravesh',
      nameHi: 'गृह प्रवेश मुहूर्त',
      nameEn: 'Housewarming (Griha Pravesh)',
      group: 'griha_bhumi',
      descriptionHi: 'नूतन गृह प्रवेश हेतु स्थिर व मृदु नक्षत्र, शुक्ल पक्ष प्राथमिकता व भद्रा-पंचक-खरमास वर्जन।',
      goodVaras: [1, 3, 4, 5, 6],
      goodNakshatras: [4, 5, 12, 14, 17, 21, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: true,
      sourceRef: 'मुहूर्त चिंतामणि (वास्तु प्रकरण)'
    },
    property: {
      id: 'property',
      nameHi: 'भूमि पूजन / नींव पूजन',
      nameEn: 'Bhoomi Pujan / Foundation Laying',
      group: 'griha_bhumi',
      descriptionHi: 'भूमि पूजन व नींव रखने हेतु स्थिर नक्षत्र, शुभ वार एवं भद्रा-पंचक वर्जित मुहूर्त।',
      goodVaras: [1, 3, 4, 5, 6],
      goodNakshatras: [4, 5, 8, 12, 13, 14, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13, 15],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि / विश्वकर्मा प्रकाश'
    },
    griha_arambh: {
      id: 'griha_arambh',
      nameHi: 'गृह निर्माण आरंभ / स्लैब',
      nameEn: 'House Construction Start / Roof Slab',
      group: 'griha_bhumi',
      descriptionHi: 'मकान निर्माण आरंभ, पिलर या छत ढलाई (स्लैब) हेतु स्थिर संज्ञक नक्षत्र व पंचक-खरमास वर्जित मुहूर्त।',
      goodVaras: [1, 3, 4, 5, 6],
      goodNakshatras: [4, 5, 8, 12, 13, 14, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: true,
      sourceRef: 'मुहूर्त मार्तण्ड / समरांगण सूत्रधार'
    },
    sampatti_kray: {
      id: 'sampatti_kray',
      nameHi: 'संपत्ति क्रय / रजिस्ट्री (फ्लैट/प्लॉट)',
      nameEn: 'Property Purchase / Registry',
      group: 'griha_bhumi',
      descriptionHi: 'मकान, फ्लैट, दुकान या जमीन की रजिस्ट्री व बयाना हेतु स्थिर-सौम्य नक्षत्र एवं गुरुवार/शुक्रवार प्रमुखता।',
      goodVaras: [1, 3, 4, 5, 6],
      goodNakshatras: [4, 5, 8, 12, 13, 15, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 6, 7, 10, 11, 12, 13, 15],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि'
    },
    vahan: {
      id: 'vahan',
      nameHi: 'वाहन क्रय मुहूर्त',
      nameEn: 'Vehicle Purchase (Car / Bike / Commercial)',
      group: 'vyapar_yatra',
      descriptionHi: 'कार, बाइक, ट्रैक्टर एवं कॉमर्शियल वाहन क्रय व डिलीवरी हेतु चर एवं क्षिप्र नक्षत्र युक्त शुभ मुहूर्त।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 13, 14, 15, 22, 23, 24, 27],
      goodTithis: [1, 2, 3, 5, 6, 8, 10, 11, 12, 13, 15],
      preferShukla: false,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि'
    },
    business: {
      id: 'business',
      nameHi: 'व्यापार / दुकान / ऑफिस आरंभ',
      nameEn: 'Business / Shop / Office / Startup Launch',
      group: 'vyapar_yatra',
      descriptionHi: 'नई दुकान, ऑफिस, कंपनी रजिस्ट्रेशन, शोरूम व स्टार्टअप शुभारंभ हेतु व्यापार-वर्धक मुहूर्त।',
      goodVaras: [0, 1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 14, 15, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13, 15],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि (व्यवहाराध्याय)'
    },
    udghatan_factory: {
      id: 'udghatan_factory',
      nameHi: 'कारखाना / मशीनरी / क्लिनिक स्थापना',
      nameEn: 'Factory / Machinery / Clinic Opening',
      group: 'vyapar_yatra',
      descriptionHi: 'फैक्ट्री, मिल, भारी मशीनरी, अस्पताल या क्लिनिक उद्घाटन हेतु बलवान नक्षत्र व स्थिर वार मुहूर्त।',
      goodVaras: [0, 1, 3, 4, 5, 6],
      goodNakshatras: [1, 4, 8, 12, 13, 14, 15, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 6, 7, 10, 11, 12, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि'
    },
    job_career: {
      id: 'job_career',
      nameHi: 'नई नौकरी जॉइनिंग / पदभार ग्रहण',
      nameEn: 'New Job Joining / Taking Charge',
      group: 'vyapar_yatra',
      descriptionHi: 'नई नौकरी जॉइन करने, प्रमोशन पदभार ग्रहण व महत्वपूर्ण इंटरव्यू/अनुबंध हेतु शुभ मुहूर्त।',
      goodVaras: [0, 1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 15, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 6, 7, 10, 11, 12, 13],
      preferShukla: false,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि'
    },
    namkaran: {
      id: 'namkaran',
      nameHi: 'नामकरण संस्कार',
      nameEn: 'Naming Ceremony (Namkaran)',
      group: 'sanskar',
      descriptionHi: 'शिशु के नामकरण संस्कार हेतु सौम्य, स्थिर व क्षिप्र नक्षत्र युक्त पावन मुहूर्त।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 15, 17, 21, 22, 23, 24, 26, 27],
      goodTithis: [1, 2, 3, 5, 6, 7, 10, 11, 12, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि (संस्कार प्रकरण)'
    },
    annaprashan: {
      id: 'annaprashan',
      nameHi: 'अन्नप्राशन संस्कार',
      nameEn: 'First Solid Food (Annaprashan)',
      group: 'sanskar',
      descriptionHi: 'शिशु के प्रथम अन्नप्राशन संस्कार हेतु स्वास्थ्य व आयुष्य वर्धक शुभ मुहूर्त।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 14, 15, 17, 21, 22, 23, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि (संस्कार प्रकरण)'
    },
    mundan: {
      id: 'mundan',
      nameHi: 'मुंडन / चूड़ाकर्म संस्कार',
      nameEn: 'Head Shaving Ceremony (Mundan / Chudakarma)',
      group: 'sanskar',
      descriptionHi: 'मुंडन (चूड़ाकर्म) संस्कार हेतु क्षिप्र व चर नक्षत्र एवं शुभ वार (रिक्ता, पंचक व खरमास वर्जित)।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [1, 5, 7, 8, 13, 14, 15, 22, 23, 24, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: true,
      sourceRef: 'मुहूर्त चिंतामणि (संस्कार प्रकरण)'
    },
    karnavedha: {
      id: 'karnavedha',
      nameHi: 'कर्णवेध संस्कार',
      nameEn: 'Ear Piercing Ceremony (Karnavedha)',
      group: 'sanskar',
      descriptionHi: 'शिशु के कर्णवेध संस्कार हेतु मृदु व क्षिप्र नक्षत्र एवं बुध/गुरु/शुक्र वार शुभ मुहूर्त।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [1, 5, 7, 8, 13, 14, 15, 17, 22, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त मार्तण्ड'
    },
    upanayan: {
      id: 'upanayan',
      nameHi: 'उपनयन / यज्ञोपवीत (जनेऊ)',
      nameEn: 'Sacred Thread (Upanayan / Janeu)',
      group: 'sanskar',
      descriptionHi: 'यज्ञोपवीत संस्कार हेतु शुक्ल पक्ष, गुरु/बुध/शुक्र वार एवं खरमास-पंचक रहित पावन मुहूर्त।',
      goodVaras: [0, 1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 15, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: true,
      sourceRef: 'निर्णयसिंधु / धर्मसिंधु'
    },
    vidyarambh: {
      id: 'vidyarambh',
      nameHi: 'विद्यारंभ / शिक्षा व कोर्स आरंभ',
      nameEn: 'Education / Vidyarambh / Course Start',
      group: 'sanskar',
      descriptionHi: 'विद्यारंभ, विद्यालय/कॉलेज प्रवेश, प्रतियोगी परीक्षा तैयारी व नया कौशल कोर्स आरंभ हेतु मुहूर्त।',
      goodVaras: [0, 1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 14, 15, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: false,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि'
    },
    yatra: {
      id: 'yatra',
      nameHi: 'शुभ यात्रा / विदेश प्रस्थान',
      nameEn: 'Auspicious Travel / Foreign Journey',
      group: 'vyapar_yatra',
      descriptionHi: 'लंबी यात्रा, तीर्थ यात्रा व विदेश प्रस्थान हेतु चर व क्षिप्र नक्षत्र एवं दिशाशूल विवरण सहित शुभ समय।',
      goodVaras: [0, 1, 3, 4, 5],
      goodNakshatras: [1, 5, 7, 8, 13, 15, 17, 22, 23, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: false,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि (यात्रा प्रकरण)'
    },
    gold_electronics: {
      id: 'gold_electronics',
      nameHi: 'स्वर्ण-आभूषण / शेयर-निवेश / मोबाइल-लैपटॉप',
      nameEn: 'Gold, Jewellery, Investment & Electronics Purchase',
      group: 'vyapar_yatra',
      descriptionHi: 'सोना-चांदी, आभूषण, म्यूचुअल फंड/शेयर निवेश, मोबाइल व लैपटॉप क्रय हेतु समृद्धिदायक मुहूर्त।',
      goodVaras: [0, 1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 14, 15, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13, 15],
      preferShukla: false,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त चिंतामणि'
    },
    karz_mukti: {
      id: 'karz_mukti',
      nameHi: 'ऋण मोचन / कर्ज चुकाने की शुरुआत',
      nameEn: 'Debt Repayment Start (Rin Mochan)',
      group: 'vyapar_yatra',
      descriptionHi: 'कर्ज की पहली किश्त चुकाने या ऋण मुक्ति संकल्प हेतु (मंगलवार को नया कर्ज वर्जित, बुध/सोम/चर नक्षत्र उत्तम)।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [1, 7, 8, 13, 15, 22, 23, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12],
      preferShukla: false,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'मुहूर्त मार्तण्ड / ऋण मोचन नियम'
    },
    deva_pratishtha: {
      id: 'deva_pratishtha',
      nameHi: 'देव प्रतिष्ठा / मंदिर-मूर्ति स्थापना',
      nameEn: 'Deity Consecration / Home Temple Setup',
      group: 'adhyatm',
      descriptionHi: 'घर के मंदिर या देवालय में मूर्ति स्थापना व प्राण-प्रतिष्ठा हेतु उत्तरायण/शुक्ल पक्ष एवं स्थिर नक्षत्र मुहूर्त।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [4, 7, 8, 12, 13, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13, 15],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: true,
      avoidKharmas: true,
      sourceRef: 'निर्णयसिंधु / प्रतिष्ठा मयूख'
    },
    mantra_diksha: {
      id: 'mantra_diksha',
      nameHi: 'मंत्र दीक्षा / गुरु दीक्षा / अनुष्ठान',
      nameEn: 'Mantra Diksha / Sadhana Anushthan Start',
      group: 'adhyatm',
      descriptionHi: 'गुरु मंत्र दीक्षा, जप-अनुष्ठान, श्रीमद्भागवत कथा व महामृत्युंजय संकल्प हेतु सात्विक शुभ मुहूर्त।',
      goodVaras: [0, 1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 15, 17, 21, 22, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13, 15],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'नारद पुराण / मंत्र महोदधि'
    },
    krishi_bija: {
      id: 'krishi_bija',
      nameHi: 'कृषि कर्म / बीज वपन / बोरिंग-नलकूप',
      nameEn: 'Farming / Sowing / Borewell Drilling',
      group: 'adhyatm',
      descriptionHi: 'बीज बोने, हल चलाने, बगीचा लगाने व जल-बोरिंग/ट्यूबवेल खनन हेतु जलीय व स्थिर नक्षत्र मुहूर्त।',
      goodVaras: [1, 3, 4, 5],
      goodNakshatras: [4, 5, 8, 13, 14, 15, 17, 20, 22, 24, 26, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: true,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'कृषि पाराशर / मुहूर्त चिंतामणि'
    },
    aushadhi_sevan: {
      id: 'aushadhi_sevan',
      nameHi: 'शल्य क्रिया / जटिल चिकित्सा आरंभ',
      nameEn: 'Surgery / Major Medical Treatment Start',
      group: 'adhyatm',
      descriptionHi: 'नियोजित शल्य क्रिया (ऑपरेशन) या दीर्घकालीन औषधि आरंभ हेतु अश्विनी/मृगशिरा/पुष्य व रिक्ता-रहित शुभ समय।',
      goodVaras: [0, 1, 3, 4, 5],
      goodNakshatras: [1, 4, 5, 7, 8, 13, 14, 15, 17, 22, 27],
      goodTithis: [2, 3, 5, 7, 10, 11, 12, 13],
      preferShukla: false,
      avoidBhadra: true,
      avoidPanchak: false,
      avoidKharmas: false,
      sourceRef: 'सुश्रुत संहिता / मुहूर्त चिंतामणि'
    },
    sarvartha_amrit: {
      id: 'sarvartha_amrit',
      nameHi: 'सर्वार्थ सिद्धि / अमृत सिद्धि / गुरु-रवि पुष्य',
      nameEn: 'Sarvartha Siddhi / Amrit Siddhi / Pushya Yogas',
      group: 'adhyatm',
      descriptionHi: 'सभी कार्यों में सिद्धि देने वाले सर्वार्थ सिद्धि, अमृत सिद्धि, गुरु पुष्य, रवि पुष्य व त्रिपुष्कर महायोग।',
      goodVaras: [0, 1, 2, 3, 4, 5, 6],
      goodNakshatras: [1, 4, 5, 7, 8, 12, 13, 15, 17, 21, 22, 26, 27],
      goodTithis: [1, 2, 3, 5, 6, 7, 10, 11, 12, 13, 15],
      preferShukla: false,
      avoidBhadra: false,
      avoidPanchak: false,
      avoidKharmas: false,
      requireSpecialYoga: true,
      sourceRef: 'मुहूर्त चिंतामणि (मिश्र प्रकरण)'
    }
  };

  // =========================================================================
  // 8. BEST WINDOW PICKER (CHOOSES SHUBH CHOGHADIYA / ABHIJIT AVOIDING RAHUKAAL)
  // =========================================================================
  function pickBestAuspiciousWindow(panchang) {
    const rahuStart = panchang.inauspicious.rahukaal.startMin;
    const rahuEnd = panchang.inauspicious.rahukaal.endMin;

    function overlapsRahu(sMin, eMin) {
      return Math.max(sMin, rahuStart) < Math.min(eMin, rahuEnd);
    }

    // Priority 1: Abhijit Muhurta if available and does not overlap Rahukaal
    const abhi = panchang.auspicious.abhijitMuhurta;
    if (abhi.available && !overlapsRahu(abhi.startMin, abhi.endMin)) {
      // Also find a clean Amrit/Shubh/Labh day Choghadiya for wider window info
      const goodChog = panchang.choghadiya.day.find(
        (c) => (c.key === 'amrit' || c.key === 'shubh' || c.key === 'labh') && !overlapsRahu(c.startMin, c.endMin)
      );
      if (goodChog) {
        return goodChog.start + ' – ' + goodChog.end + ' (' + goodChog.nameHi + ' चौघड़िया) | अभिजीत: ' + abhi.window;
      }
      return abhi.window + ' (अभिजीत मुहूर्त)';
    }

    // Priority 2: Best non-Rahukaal Shubh/Amrit/Labh/Char Choghadiya
    const priorityOrder = ['amrit', 'shubh', 'labh', 'char'];
    for (let i = 0; i < priorityOrder.length; i++) {
      const k = priorityOrder[i];
      const match = panchang.choghadiya.day.find((c) => c.key === k && !overlapsRahu(c.startMin, c.endMin));
      if (match) {
        return match.start + ' – ' + match.end + ' (' + match.nameHi + ' चौघड़िया)';
      }
    }

    return abhi.window + ' (अभिजीत मुहूर्त)';
  }

  // =========================================================================
  // 9. VIVAH DATASET INDEXER (FOR SAMVAT 2083-2084 INTEGRATION)
  // =========================================================================
  function buildVivahIndex(dataset) {
    if (!dataset || !Array.isArray(dataset.muhurats)) return null;
    const byDate = new Map();
    for (let i = 0; i < dataset.muhurats.length; i++) {
      const item = dataset.muhurats[i];
      if (item && item.date_iso) {
        byDate.set(item.date_iso, item);
      }
    }
    const amanySet = new Set();
    if (Array.isArray(dataset.amany_doshyukt_muhurats_2083)) {
      for (let i = 0; i < dataset.amany_doshyukt_muhurats_2083.length; i++) {
        if (dataset.amany_doshyukt_muhurats_2083[i] && dataset.amany_doshyukt_muhurats_2083[i].date_iso) {
          amanySet.add(dataset.amany_doshyukt_muhurats_2083[i].date_iso);
        }
      }
    }
    const varjitRanges = Array.isArray(dataset.varjit_kalansh_2083) ? dataset.varjit_kalansh_2083 : [];
    return {
      byDate,
      amanySet,
      varjitRanges,
      minDate: '2026-04-20',
      maxDate: '2027-07-12'
    };
  }

  const VIVAH_INDEX = buildVivahIndex(VIVAH_DATASET);

  function isInVarjitKalansh(dateStr, index) {
    if (!index) return false;
    for (let i = 0; i < index.varjitRanges.length; i++) {
      const r = index.varjitRanges[i];
      if (r.start_iso && r.end_iso && dateStr >= r.start_iso && dateStr <= r.end_iso) {
        return true;
      }
    }
    return false;
  }

  // =========================================================================
  // 10. UPCOMING MUHURTA FINDER (12 CATEGORIES, 1..120 DAYS)
  // =========================================================================
  function findUpcomingMuhurtas(options) {
    const opts = options || {};
    const category = String(opts.category || 'business').trim().toLowerCase();
    const categoryMeta = MUHURTA_CATEGORIES[category];
    if (!categoryMeta) {
      throw new Error('Unknown muhurta category: ' + category + '. Valid categories: ' + Object.keys(MUHURTA_CATEGORIES).join(', '));
    }

    const todayIso = formatDateStr(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
    const startDateStr = opts.startDateStr || opts.dateStr || opts.date || todayIso;
    const daysAhead = Math.max(1, Math.min(120, Number(opts.daysAhead || opts.days || 45) || 45));
    const maxResults = Math.max(1, Math.min(60, parseInt(opts.maxResults, 10) || 15));
    const loc = resolveLocationParams(opts);
    const lat = loc.lat;
    const lon = loc.lon;
    const tzOffset = loc.tzOffset;
    const cityName = loc.cityName;
    const clientMoon = extractClientMoonParams(opts);

    const vivahIdx = opts.vivahData ? buildVivahIndex(opts.vivahData) : VIVAH_INDEX;
    const candidates = [];

    for (let offset = 0; offset < daysAhead; offset++) {
      const curDate = addDays(startDateStr, offset);
      const p = calculateDailyPanchang({
        dateStr: curDate,
        lat,
        lon,
        tzOffset,
        cityName,
        clientMoonSignNum: clientMoon.clientMoonSignNum,
        clientMoonNakNum: clientMoon.clientMoonNakNum,
        swisseph: opts.swisseph
      });

      // --- SPECIAL INTEGRATION FOR VIVAH WHEN DATE IS WITHIN 2083-2084 DATASET ---
      if (category === 'vivah' && vivahIdx && curDate >= vivahIdx.minDate && curDate <= vivahIdx.maxDate) {
        const vEntry = vivahIdx.byDate.get(curDate);
        if (!vEntry) continue; // Only verified Vivah dates from Nirnay Sagar Panchang in this range
        if (vivahIdx.amanySet.has(curDate) || isInVarjitKalansh(curDate, vivahIdx)) continue;

        let score = 78 + Math.min(12, (vEntry.rekha || 8));
        const reasons = [
          'निर्णय सागर पंचांग (संवत् ' + (vEntry.samvat || '2083') + ') प्रमाणित विवाह मुहूर्त',
          'रेखा बल: ' + (vEntry.rekha || '-') + ' रेखा',
          vEntry.nakshatra_hi ? (vEntry.nakshatra_hi + ' नक्षत्र') : (p.nakshatra.nameHi + ' नक्षत्र')
        ];

        if (p.auspicious.specialYogas.length > 0) {
          score += 6;
          reasons.push(p.auspicious.specialYogas.map((y) => y.nameHi).join(', '));
        }

        if (p.personalBala) {
          if (p.personalBala.chandraBala) score += p.personalBala.chandraBala.scoreDelta;
          if (p.personalBala.taraBala) score += p.personalBala.taraBala.scoreDelta;
          if (p.personalBala.overallStatus === 'वर्जित') continue;
          reasons.push(p.personalBala.summaryHi);
        }

        score = Math.max(40, Math.min(100, Math.round(score)));
        const grade = score >= 82 ? 'उत्तम' : (score >= 68 ? 'शुभ' : 'मध्यम');

        candidates.push({
          dateStr: curDate,
          varaHi: p.vara.nameHi,
          varaEn: p.vara.nameEn,
          tithiHi: vEntry.masa_paksha_tithi_hi || p.tithi.fullNameHi,
          tithiEn: p.tithi.fullNameEn,
          nakshatraHi: vEntry.nakshatra_hi || p.nakshatra.nameHi,
          nakshatraEn: vEntry.nakshatra_en || p.nakshatra.nameEn,
          yogaHi: p.yoga.nameHi,
          moonSignHi: p.moonSign.nameHi,
          rekha: vEntry.rekha || null,
          score,
          grade,
          bestWindow: pickBestAuspiciousWindow(p),
          avoidWindow: p.inauspicious.rahukaal.window + ' (राहुकाल)',
          specialYogas: p.auspicious.specialYogas.map((y) => y.nameHi),
          personalBala: p.personalBala,
          shastraReasonHi: reasons.join(' • ') + '।',
          sourceRef: 'मुहूर्त चिंतामणि'
        });
        continue;
      }

      // --- CLASSICAL MUHURTA CHINTAMANI EVALUATION (ALL 24 CATEGORIES + VIVAH FALLBACK) ---
      // Hard Exclusions: Amavasya, Rikta Tithis (4, 9, 14)
      if (p.tithi.isAmavasya || p.tithi.isRikta) continue;

      // Hard Exclusion: Kharmas (Sun in Dhanu=9 or Meena=12) for Vivah/Griha/Upanayan/Deva Pratishtha
      const isKharmas = p.sunSign && (p.sunSign.num === 9 || p.sunSign.num === 12);
      if (categoryMeta.avoidKharmas && isKharmas) continue;

      // Special Siddhi Yoga filter (sarvartha_amrit requires at least 1 special yoga)
      if (categoryMeta.requireSpecialYoga && (!p.auspicious.specialYogas || p.auspicious.specialYogas.length === 0)) {
        continue;
      }

      // Hard Exclusion: High-severity Prithvi-loka Bhadra when forbidden
      if (categoryMeta.avoidBhadra && p.inauspicious.bhadra.active && p.inauspicious.bhadra.severity === 'high') {
        continue;
      }

      // Hard Exclusion: Panchak where strictly forbidden
      if (categoryMeta.avoidPanchak && p.inauspicious.panchak.active) {
        continue;
      }

      // Hard Exclusion: Personal Bala completely forbidden (both Chandra & Tara अशुभ)
      if (p.personalBala && p.personalBala.overallStatus === 'वर्जित') {
        continue;
      }

      // Evaluate core classical alignment
      const isGoodVara = categoryMeta.goodVaras.includes(p.vara.num);
      const isGoodNak = categoryMeta.goodNakshatras.includes(p.nakshatra.num);
      const isGoodTithi = categoryMeta.goodTithis.includes(p.tithi.pakshaNum);
      const hasSpecialYoga = p.auspicious.specialYogas.length > 0;

      // Must have at least favorable Nakshatra OR (Special Yoga + favorable Tithi)
      if (!isGoodNak && !(hasSpecialYoga && isGoodTithi)) continue;
      if (!isGoodTithi && !hasSpecialYoga) continue;

      let score = 50;
      const reasons = [];

      if (isGoodNak) {
        score += 18;
        reasons.push(p.nakshatra.nameHi + ' नक्षत्र (' + p.nakshatra.natureHi + ') अनुकूल');
      }
      if (isGoodTithi) {
        score += 12;
        reasons.push(p.tithi.fullNameHi + ' (' + p.tithi.group + ' तिथि) शुभ');
      }
      if (isGoodVara) {
        score += 10;
        reasons.push(p.vara.nameHi + ' अनुकूल वार');
      } else {
        score -= 6;
      }

      if (categoryMeta.preferShukla && p.paksha.code === 'shukla') {
        score += 5;
        reasons.push('शुक्ल पक्ष वृद्धिदायक');
      }

      // Yoga quality
      if (p.yoga.quality === 'शुभ') {
        score += 6;
        reasons.push(p.yoga.nameHi + ' शुभ योग');
      } else {
        score -= 7;
      }

      // Low-severity Swarga/Patala Bhadra mild penalty
      if (p.inauspicious.bhadra.active && p.inauspicious.bhadra.severity === 'low') {
        score -= 4;
      }

      // Special Yogas boost
      if (hasSpecialYoga) {
        const yogaNames = p.auspicious.specialYogas.map((y) => y.nameHi);
        score += Math.min(14, p.auspicious.specialYogas.length * 8);
        reasons.push('विशेष योग: ' + yogaNames.join(', '));
      }

      // Category-specific Pushya bonus (except Vivah where Pushya is excluded)
      if (category !== 'vivah' && p.nakshatra.num === 8) {
        score += 6;
        reasons.push('पुष्य नक्षत्र (नक्षत्रराज) विशेष फलदायी');
      }

      // Personal Chandra Bala & Tara Bala scoring
      if (p.personalBala) {
        if (p.personalBala.chandraBala) score += p.personalBala.chandraBala.scoreDelta;
        if (p.personalBala.taraBala) score += p.personalBala.taraBala.scoreDelta;
        reasons.push(p.personalBala.summaryHi);
      }

      // Minimum quality threshold
      if (score < 62) continue;
      score = Math.max(50, Math.min(100, Math.round(score)));
      const grade = score >= 82 ? 'उत्तम' : (score >= 70 ? 'शुभ' : 'मध्यम');

      if (category === 'yatra' && p.inauspicious.dishaShool) {
        reasons.push('दिशाशूल: ' + (p.inauspicious.dishaShool.directionHi || '') + ' (' + (p.inauspicious.dishaShool.remedyHi || 'दही/पान खाकर प्रस्थान') + ')');
      }
      if (p.inauspicious.panchak && p.inauspicious.panchak.active) {
        reasons.push('पंचक: ' + (p.inauspicious.panchak.typeHi || 'सक्रिय'));
      }
      candidates.push({
        dateStr: curDate,
        varaHi: p.vara.nameHi,
        varaEn: p.vara.nameEn,
        tithiHi: p.tithi.fullNameHi,
        tithiEn: p.tithi.fullNameEn,
        nakshatraHi: p.nakshatra.nameHi,
        nakshatraEn: p.nakshatra.nameEn,
        dishaShoolHi: p.inauspicious.dishaShool ? p.inauspicious.dishaShool.directionHi : '',
        yogaHi: p.yoga.nameHi,
        moonSignHi: p.moonSign.nameHi,
        score,
        grade,
        bestWindow: pickBestAuspiciousWindow(p),
        avoidWindow: p.inauspicious.rahukaal.window + ' (राहुकाल)',
        specialYogas: p.auspicious.specialYogas.map((y) => y.nameHi),
        personalBala: p.personalBala,
        shastraReasonHi: reasons.join(' • ') + '।',
        sourceRef: 'मुहूर्त चिंतामणि'
      });
    }

    // Sort by date ascending (chronological) after picking top maxResults if needed
    // First keep chronological order up to maxResults, or if > maxResults prefer highest-scoring then re-sort chronologically
    let finalResults = candidates;
    if (candidates.length > maxResults) {
      finalResults = candidates
        .slice()
        .sort((a, b) => b.score - a.score || a.dateStr.localeCompare(b.dateStr))
        .slice(0, maxResults)
        .sort((a, b) => a.dateStr.localeCompare(b.dateStr));
    }

    return {
      category,
      categoryMeta,
      startDateStr,
      scannedDays: daysAhead,
      location: { cityName, lat, lon, tzOffset },
      totalMatches: candidates.length,
      results: finalResults
    };
  }

  // =========================================================================
  // 10b. MONTHLY PANCHANG CALENDAR GENERATOR (28..31 DAYS)
  // =========================================================================
  function calculateMonthlyPanchang(options) {
    const opts = options || {};
    const now = new Date();
    const year = Number(opts.year) || now.getFullYear();
    const month = Math.max(1, Math.min(12, Number(opts.month) || (now.getMonth() + 1)));
    const loc = resolveLocationParams(opts);
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const days = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const curDate = formatDateStr(year, month, d);
      const p = calculateDailyPanchang({
        dateStr: curDate,
        lat: loc.lat,
        lon: loc.lon,
        tzOffset: loc.tzOffset,
        cityName: loc.cityName,
        swisseph: opts.swisseph
      });

      let vratBadgeHi = '';
      if (p.tithi.isPurnima) vratBadgeHi = 'पूर्णिमा';
      else if (p.tithi.isAmavasya) vratBadgeHi = 'अमावस्या';
      else if (p.tithi.pakshaNum === 11) vratBadgeHi = 'एकादशी';
      else if (p.tithi.pakshaNum === 13) vratBadgeHi = 'प्रदोष';
      else if (p.tithi.pakshaNum === 4) vratBadgeHi = 'चतुर्थी';

      days.push({
        dateStr: curDate,
        dayNum: d,
        weekdayNum: p.vara.num,
        varaShortHi: p.vara.shortHi,
        pakshaCode: p.paksha.code,
        pakshaShortHi: p.paksha.code === 'shukla' ? 'शु.' : 'कृ.',
        tithiNum: p.tithi.num,
        tithiNameHi: p.tithi.nameHi,
        nakshatraNameHi: p.nakshatra.nameHi,
        vratBadgeHi,
        hasSpecialYoga: p.auspicious.specialYogas.length > 0
      });
    }

    return {
      year,
      month,
      monthNameHi: GREGORIAN_MONTHS_HI[month],
      monthNameEn: GREGORIAN_MONTHS_EN[month],
      location: { cityName: loc.cityName, lat: loc.lat, lon: loc.lon, tzOffset: loc.tzOffset },
      days
    };
  }


  // =========================================================================
  // 10c. ACTIVITY-BASED AUSPICIOUS MUHURAT FINDER (30 / 60 / 90 DAYS OFFLINE)
  // =========================================================================
  const ACTIVITY_CATEGORY_ALIAS = {
    'विवाह': 'vivah', 'vivah': 'vivah', 'marriage': 'vivah',
    'सगाई': 'sagai_roka', 'रोका': 'sagai_roka', 'sagai_roka': 'sagai_roka',
    'गृह-प्रवेश': 'griha_pravesh', 'गृह प्रवेश': 'griha_pravesh', 'griha_pravesh': 'griha_pravesh', 'griha pravesh': 'griha_pravesh',
    'गृह निर्माण': 'griha_arambh', 'स्लैब': 'griha_arambh', 'griha_arambh': 'griha_arambh',
    'संपत्ति क्रय': 'sampatti_kray', 'रजिस्ट्री': 'sampatti_kray', 'sampatti_kray': 'sampatti_kray',
    'वाहन खरीद': 'vahan', 'वाहन / गाड़ी': 'vahan', 'vahan': 'vahan', 'vehicle': 'vahan',
    'नया व्यापार/दुकान': 'business', 'व्यापार / ऑफिस': 'business', 'व्यापार': 'business', 'business': 'business',
    'कारखाना': 'udghatan_factory', 'मशीनरी': 'udghatan_factory', 'udghatan_factory': 'udghatan_factory',
    'भूमि पूजन': 'property', 'प्रॉपर्टी / भूमि': 'property', 'property': 'property', 'bhumi': 'property',
    'नामकरण': 'namkaran', 'namkaran': 'namkaran', 'namakaran': 'namkaran',
    'मुंडन': 'mundan', 'mundan': 'mundan',
    'कर्णवेध': 'karnavedha', 'karnavedha': 'karnavedha',
    'उपनयन': 'upanayan', 'जनेऊ': 'upanayan', 'upanayan': 'upanayan',
    'यात्रा': 'yatra', 'yatra': 'yatra', 'travel': 'yatra',
    'नौकरी': 'job_career', 'job_career': 'job_career',
    'अन्नप्राशन': 'annaprashan', 'annaprashan': 'annaprashan',
    'विद्यारंभ': 'vidyarambh', 'vidyarambh': 'vidyarambh',
    'सोना-निवेश': 'gold_electronics', 'gold_electronics': 'gold_electronics',
    'ऋण मोचन': 'karz_mukti', 'karz_mukti': 'karz_mukti',
    'देव प्रतिष्ठा': 'deva_pratishtha', 'deva_pratishtha': 'deva_pratishtha',
    'मंत्र दीक्षा': 'mantra_diksha', 'mantra_diksha': 'mantra_diksha',
    'कृषि कर्म': 'krishi_bija', 'krishi_bija': 'krishi_bija',
    'शल्य क्रिया': 'aushadhi_sevan', 'चिकित्सा': 'aushadhi_sevan', 'aushadhi_sevan': 'aushadhi_sevan',
    'सर्वार्थ सिद्धि': 'sarvartha_amrit', 'अमृत सिद्धि': 'sarvartha_amrit', 'sarvartha_amrit': 'sarvartha_amrit'
  };

  function resolveActivityCategory(activity) {
    const raw = String(activity || 'vivah').trim();
    const key = raw.toLowerCase();
    if (ACTIVITY_CATEGORY_ALIAS[raw]) return ACTIVITY_CATEGORY_ALIAS[raw];
    if (ACTIVITY_CATEGORY_ALIAS[key]) return ACTIVITY_CATEGORY_ALIAS[key];
    if (MUHURTA_CATEGORIES[key]) return key;
    if (key.indexOf('विवाह') !== -1 || key.indexOf('vivah') !== -1) return 'vivah';
    if (key.indexOf('सगाई') !== -1 || key.indexOf('रोका') !== -1) return 'sagai_roka';
    if (key.indexOf('गृह प्रवेश') !== -1 || key.indexOf('गृह-प्रवेश') !== -1 || key.indexOf('griha_pravesh') !== -1) return 'griha_pravesh';
    if (key.indexOf('निर्माण') !== -1 || key.indexOf('स्लैब') !== -1) return 'griha_arambh';
    if (key.indexOf('रजिस्ट्री') !== -1 || key.indexOf('संपत्ति') !== -1) return 'sampatti_kray';
    if (key.indexOf('वाहन') !== -1 || key.indexOf('vahan') !== -1) return 'vahan';
    if (key.indexOf('कारखाना') !== -1 || key.indexOf('मशीन') !== -1) return 'udghatan_factory';
    if (key.indexOf('व्यापार') !== -1 || key.indexOf('दुकान') !== -1 || key.indexOf('business') !== -1) return 'business';
    if (key.indexOf('भूमि') !== -1 || key.indexOf('property') !== -1) return 'property';
    if (key.indexOf('नामकरण') !== -1 || key.indexOf('namkaran') !== -1) return 'namkaran';
    if (key.indexOf('मुंडन') !== -1 || key.indexOf('mundan') !== -1) return 'mundan';
    if (key.indexOf('कर्णवेध') !== -1) return 'karnavedha';
    if (key.indexOf('उपनयन') !== -1 || key.indexOf('जनेऊ') !== -1) return 'upanayan';
    if (key.indexOf('यात्रा') !== -1 || key.indexOf('yatra') !== -1) return 'yatra';
    if (key.indexOf('ऋण') !== -1 || key.indexOf('कर्ज') !== -1) return 'karz_mukti';
    if (key.indexOf('प्रतिष्ठा') !== -1 || key.indexOf('मूर्ति') !== -1) return 'deva_pratishtha';
    if (key.indexOf('मंत्र') !== -1 || key.indexOf('दीक्षा') !== -1) return 'mantra_diksha';
    if (key.indexOf('कृषि') !== -1 || key.indexOf('बोरिंग') !== -1) return 'krishi_bija';
    if (key.indexOf('शल्य') !== -1 || key.indexOf('चिकित्सा') !== -1) return 'aushadhi_sevan';
    if (key.indexOf('सर्वार्थ') !== -1 || key.indexOf('अमृत') !== -1 || key.indexOf('पुष्य') !== -1) return 'sarvartha_amrit';
    return 'business';
  }

  function findAuspiciousMuhurats(options) {
    const opts = options || {};
    const activity = opts.activity || opts.category || 'विवाह';
    const category = resolveActivityCategory(activity);
    const days = [30, 60, 90].includes(Number(opts.days)) ? Number(opts.days) : (Math.max(1, Math.min(120, Number(opts.days || opts.daysAhead || 60) || 60)));
    const startDate = opts.startDate || opts.startDateStr || opts.dateStr || opts.date || formatDateStr(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());

    const res = findUpcomingMuhurtas({
      category,
      startDateStr: startDate,
      daysAhead: days,
      maxResults: opts.maxResults || 25,
      lat: opts.lat,
      lon: opts.lon,
      tz: opts.tz,
      tzOffset: opts.tzOffset,
      cityName: opts.cityName,
      city: opts.city,
      client: opts.client,
      clientMoonSignNum: opts.clientMoonSignNum,
      clientMoonNakNum: opts.clientMoonNakNum,
      swisseph: opts.swisseph,
      vivahData: opts.vivahData
    });

    const ranked = (res.results || [])
      .slice()
      .sort((a, b) => b.score - a.score || a.dateStr.localeCompare(b.dateStr))
      .map((item, idx) => Object.assign({}, item, {
        rank: idx + 1,
        vaar: item.varaHi,
        tithi: item.tithiHi,
        nakshatra: item.nakshatraHi,
        window: item.bestWindow,
        scoreBadge: item.score + '/100 · ' + item.grade
      }));

    return {
      activity: String(activity),
      category: res.category,
      categoryMeta: res.categoryMeta,
      startDate: res.startDateStr,
      days: res.scannedDays,
      location: res.location,
      totalMatches: res.totalMatches,
      results: ranked
    };
  }

  // =========================================================================
  // 11. PUBLIC API EXPORT (CommonJS + UMD)
  // =========================================================================
  return {
    version: '2.0.0',
    engineName: 'Tekri Sarkar Jyotish Panchang & Muhurta Engine (TSJ 9.0)',
    DEFAULT_LOCATION,
    PRESET_CITIES,
    searchAllCities,
    findPresetCity,
    MUHURTA_CATEGORIES,
    calculateDailyPanchang,
    calculateMonthlyPanchang,
    findUpcomingMuhurtas,
    findAuspiciousMuhurats,
    calculatePersonalBala,
    // Low-level astronomy helpers exposed for diagnostics or swisseph cross-checks
    _astro: {
      gregorianToJD,
      getLahiriAyanamsa,
      getSolarTropicalLongitude,
      getLunarTropicalLongitude,
      getSiderealSunMoon,
      calculateSunriseSunset
    }
  };
});
