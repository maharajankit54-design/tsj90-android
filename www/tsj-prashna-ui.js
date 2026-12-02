/* ==========================================================================
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Dedicated Prashna (Horary) Astrology Module (100% Offline, Mobile-First UMD)
 * File: www/tsj-prashna-ui.js
 *
 * Exposes window.TsjPrashnaUi (and module.exports in Node/CommonJS):
 *   - mountPrashnaPage(container, ctx, opts)
 *   - evaluatePrashna(input)
 *   - mapPrashnaNumber(num, mode)
 *   - buildPrashnaReportHtml(state, result, ctx)
 *   - getPrashnaStyles()
 * ========================================================================== */

(function initTsjPrashnaUi(root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsjPrashnaUi = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function createTsjPrashnaUi(root) {
  'use strict';

  var VERSION = '9.0.0';
  var STYLE_ID = 'tsj-prashna-ui-styles';

  function esc(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/`/g, '&#96;');
  }

  /* ------------------------------------------------------------------------
   * 1. Core Prashna Catalogs & Astronomical Reference Tables
   * ------------------------------------------------------------------------ */
  var RASHIS = Object.freeze([
    { num: 1,  hi: 'मेष',      en: 'Aries',       lord: 'Ma', lordHi: 'मंगल',  modality: 'चर',       element: 'अग्नि' },
    { num: 2,  hi: 'वृषभ',     en: 'Taurus',      lord: 'Ve', lordHi: 'शुक्र',  modality: 'स्थिर',     element: 'पृथ्वी' },
    { num: 3,  hi: 'मिथुन',    en: 'Gemini',      lord: 'Me', lordHi: 'बुध',    modality: 'द्विस्वभाव', element: 'वायु' },
    { num: 4,  hi: 'कर्क',     en: 'Cancer',      lord: 'Mo', lordHi: 'चन्द्र', modality: 'चर',       element: 'जल' },
    { num: 5,  hi: 'सिंह',     en: 'Leo',         lord: 'Su', lordHi: 'सूर्य',  modality: 'स्थिर',     element: 'अग्नि' },
    { num: 6,  hi: 'कन्या',    en: 'Virgo',       lord: 'Me', lordHi: 'बुध',    modality: 'द्विस्वभाव', element: 'पृथ्वी' },
    { num: 7,  hi: 'तुला',     en: 'Libra',       lord: 'Ve', lordHi: 'शुक्र',  modality: 'चर',       element: 'वायु' },
    { num: 8,  hi: 'वृश्चिक',  en: 'Scorpio',     lord: 'Ma', lordHi: 'मंगल',  modality: 'स्थिर',     element: 'जल' },
    { num: 9,  hi: 'धनु',      en: 'Sagittarius', lord: 'Ju', lordHi: 'गुरु',   modality: 'द्विस्वभाव', element: 'अग्नि' },
    { num: 10, hi: 'मकर',     en: 'Capricorn',   lord: 'Sa', lordHi: 'शनि',    modality: 'चर',       element: 'पृथ्वी' },
    { num: 11, hi: 'कुंभ',     en: 'Aquarius',    lord: 'Sa', lordHi: 'शनि',    modality: 'स्थिर',     element: 'वायु' },
    { num: 12, hi: 'मीन',      en: 'Pisces',      lord: 'Ju', lordHi: 'गुरु',   modality: 'द्विस्वभाव', element: 'जल' }
  ]);

  var PLANET_INFO = Object.freeze({
    Su: { hi: 'सूर्य',  nature: 'क्रूर',  exalt: 1,  deb: 7,  own: [5],    friends: ['Mo','Ma','Ju'], enemies: ['Ve','Sa'], mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः', daan: 'गेहूँ, गुड़, तांबा (रविवार)', gem: 'माणिक्य' },
    Mo: { hi: 'चन्द्र', nature: 'सौम्य', exalt: 2,  deb: 8,  own: [4],    friends: ['Su','Me'],      enemies: [],          mantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः', daan: 'चावल, दूध, सफेद वस्त्र (सोमवार)', gem: 'मोती' },
    Ma: { hi: 'मंगल',  nature: 'क्रूर',  exalt: 10, deb: 4,  own: [1,8],  friends: ['Su','Mo','Ju'], enemies: ['Me'],      mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः', daan: 'मसूर की दाल, गुड़ (मंगलवार)', gem: 'मूंगा' },
    Me: { hi: 'बुध',   nature: 'सौम्य', exalt: 6,  deb: 12, own: [3,6],  friends: ['Su','Ve'],      enemies: ['Mo'],      mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः', daan: 'हरी मूंग, हरा वस्त्र (बुधवार)', gem: 'पन्ना' },
    Ju: { hi: 'गुरु',  nature: 'सौम्य', exalt: 4,  deb: 10, own: [9,12], friends: ['Su','Mo','Ma'], enemies: ['Me','Ve'], mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः', daan: 'चने की दाल, हल्दी, पीला वस्त्र (गुरुवार)', gem: 'पुखराज' },
    Ve: { hi: 'शुक्र', nature: 'सौम्य', exalt: 12, deb: 6,  own: [2,7],  friends: ['Me','Sa'],      enemies: ['Su','Mo'], mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः', daan: 'चीनी, दही, सफेद मिठाई (शुक्रवार)', gem: 'हीरा / ओपल' },
    Sa: { hi: 'शनि',   nature: 'क्रूर',  exalt: 7,  deb: 1,  own: [10,11],friends: ['Me','Ve'],      enemies: ['Su','Mo','Ma'], mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः', daan: 'काले तिल, सरसों तेल (शनिवार)', gem: 'नीलम / नीली' },
    Ra: { hi: 'राहु',  nature: 'क्रूर',  exalt: 2,  deb: 8,  own: [11],   friends: ['Me','Ve','Sa'], enemies: ['Su','Mo','Ma'], mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः', daan: 'सप्तधान्य, नारियल (शनिवार)', gem: 'गोमेद' },
    Ke: { hi: 'केतु',  nature: 'क्रूर',  exalt: 8,  deb: 2,  own: [8],    friends: ['Ma','Ju'],      enemies: ['Su','Mo'], mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः', daan: 'कंबल, तिल (मंगलवार)', gem: 'लहसुनिया' }
  });

  var NAKSHATRAS_27 = Object.freeze([
    { num: 1,  hi: 'अश्विनी',        lord: 'Ke' },
    { num: 2,  hi: 'भरणी',           lord: 'Ve' },
    { num: 3,  hi: 'कृत्तिका',        lord: 'Su' },
    { num: 4,  hi: 'रोहिणी',          lord: 'Mo' },
    { num: 5,  hi: 'मृगशिरा',        lord: 'Ma' },
    { num: 6,  hi: 'आर्द्रा',         lord: 'Ra' },
    { num: 7,  hi: 'पुनर्वसु',        lord: 'Ju' },
    { num: 8,  hi: 'पुष्य',           lord: 'Sa' },
    { num: 9,  hi: 'आश्लेषा',        lord: 'Me' },
    { num: 10, hi: 'मघा',            lord: 'Ke' },
    { num: 11, hi: 'पूर्वाफाल्गुनी',  lord: 'Ve' },
    { num: 12, hi: 'उत्तराफाल्गुनी', lord: 'Su' },
    { num: 13, hi: 'हस्त',           lord: 'Mo' },
    { num: 14, hi: 'चित्रा',          lord: 'Ma' },
    { num: 15, hi: 'स्वाति',          lord: 'Ra' },
    { num: 16, hi: 'विशाखा',         lord: 'Ju' },
    { num: 17, hi: 'अनुराधा',        lord: 'Sa' },
    { num: 18, hi: 'ज्येष्ठा',        lord: 'Me' },
    { num: 19, hi: 'मूल',            lord: 'Ke' },
    { num: 20, hi: 'पूर्वाषाढ़ा',     lord: 'Ve' },
    { num: 21, hi: 'उत्तराषाढ़ा',    lord: 'Su' },
    { num: 22, hi: 'श्रवण',          lord: 'Mo' },
    { num: 23, hi: 'धनिष्ठा',        lord: 'Ma' },
    { num: 24, hi: 'शतभिषा',         lord: 'Ra' },
    { num: 25, hi: 'पूर्वाभाद्रपद',  lord: 'Ju' },
    { num: 26, hi: 'उत्तराभाद्रपद', lord: 'Sa' },
    { num: 27, hi: 'रेवती',          lord: 'Me' }
  ]);

  var VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  var VIMSHOTTARI_YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };

  var PRASHNA_CATEGORIES = Object.freeze([
    { id: 'vivah',    label: 'विवाह',        icon: '💍', house: 7,  auxHouse: 11, karaka: 'Ve', karakaHi: 'शुक्र/गुरु', defaultQ: 'क्या विवाह का योग शीघ्र बनेगा और संबंध सुखद रहेगा?' },
    { id: 'naukri',   label: 'नौकरी',        icon: '💼', house: 10, auxHouse: 6,  karaka: 'Su', karakaHi: 'सूर्य/शनि',  defaultQ: 'क्या नई नौकरी या पदोन्नति प्राप्त होगी?' },
    { id: 'vyapar',   label: 'व्यापार',      icon: '📈', house: 7,  auxHouse: 11, karaka: 'Me', karakaHi: 'बुध/गुरु',   defaultQ: 'क्या व्यापार/नए कार्य में लाभ और सफलता मिलेगी?' },
    { id: 'yatra',    label: 'यात्रा',       icon: '✈️', house: 9,  auxHouse: 3,  karaka: 'Mo', karakaHi: 'चन्द्र/राहु', defaultQ: 'क्या प्रस्तावित यात्रा सफल एवं सुरक्षित रहेगी?' },
    { id: 'khoyi',    label: 'खोई वस्तु',   icon: '🔍', house: 2,  auxHouse: 11, karaka: 'Mo', karakaHi: 'चन्द्र/बुध', defaultQ: 'क्या खोई हुई वस्तु या रुका हुआ धन वापस मिलेगा?' },
    { id: 'swasthya', label: 'स्वास्थ्य',    icon: '🩺', house: 1,  auxHouse: 6,  karaka: 'Su', karakaHi: 'सूर्य/चन्द्र', defaultQ: 'क्या स्वास्थ्य में शीघ्र सुधार और रोग से मुक्ति मिलेगी?' },
    { id: 'court',    label: 'कोर्ट-कचहरी', icon: '⚖️', house: 6,  auxHouse: 11, karaka: 'Ma', karakaHi: 'मंगल/गुरु',  defaultQ: 'क्या कानूनी विवाद या मुकदमे में विजय प्राप्त होगी?' }
  ]);

  var FALLBACK_CITIES = [
    { name: 'Guna, Madhya Pradesh', hi: 'गुना, मध्य प्रदेश', lat: 24.6467, lon: 77.3114, tz: '+05:30' },
    { name: 'Bhopal, Madhya Pradesh', hi: 'भोपाल, मध्य प्रदेश', lat: 23.2599, lon: 77.4126, tz: '+05:30' },
    { name: 'Indore, Madhya Pradesh', hi: 'इंदौर, मध्य प्रदेश', lat: 22.7196, lon: 75.8577, tz: '+05:30' },
    { name: 'Ujjain, Madhya Pradesh', hi: 'उज्जैन, मध्य प्रदेश', lat: 23.1765, lon: 75.7885, tz: '+05:30' },
    { name: 'New Delhi, Delhi', hi: 'नई दिल्ली, दिल्ली', lat: 28.6139, lon: 77.2090, tz: '+05:30' },
    { name: 'Mumbai, Maharashtra', hi: 'मुंबई, महाराष्ट्र', lat: 19.0760, lon: 72.8777, tz: '+05:30' },
    { name: 'Varanasi, Uttar Pradesh', hi: 'वाराणसी, उत्तर प्रदेश', lat: 25.3176, lon: 82.9739, tz: '+05:30' },
    { name: 'Jaipur, Rajasthan', hi: 'जयपुर, राजस्थान', lat: 26.9124, lon: 75.7873, tz: '+05:30' }
  ];

  /* ------------------------------------------------------------------------
   * 2. KP 249-Sub & 108-Navamsha Prashna Number Mapping
   * ------------------------------------------------------------------------ */
  var KP_249_TABLE = null;

  function buildKp249Table() {
    if (KP_249_TABLE) return KP_249_TABLE;
    var rows = [];
    var nakSpan = 360 / 27; // 13.333333...
    for (var n = 0; n < 27; n++) {
      var nak = NAKSHATRAS_27[n];
      var nakStart = n * nakSpan;
      var startLordIdx = VIMSHOTTARI_ORDER.indexOf(nak.lord);
      var curDeg = nakStart;
      for (var s = 0; s < 9; s++) {
        var subLord = VIMSHOTTARI_ORDER[(startLordIdx + s) % 9];
        var subSpan = (nakSpan * VIMSHOTTARI_YEARS[subLord]) / 120;
        var nextDeg = curDeg + subSpan;
        var sign1 = Math.floor(curDeg / 30) % 12;
        var sign2 = Math.floor((nextDeg - 1e-9) / 30) % 12;
        if (sign1 === sign2) {
          rows.push({
            startDeg: curDeg,
            endDeg: nextDeg,
            signNum: sign1 + 1,
            nakNum: nak.num,
            nakHi: nak.hi,
            starLord: nak.lord,
            subLord: subLord
          });
        } else {
          var boundary = (sign1 + 1) * 30;
          rows.push({
            startDeg: curDeg,
            endDeg: boundary,
            signNum: sign1 + 1,
            nakNum: nak.num,
            nakHi: nak.hi,
            starLord: nak.lord,
            subLord: subLord
          });
          rows.push({
            startDeg: boundary,
            endDeg: nextDeg,
            signNum: sign2 + 1,
            nakNum: nak.num,
            nakHi: nak.hi,
            starLord: nak.lord,
            subLord: subLord
          });
        }
        curDeg = nextDeg;
      }
    }
    KP_249_TABLE = rows;
    return rows;
  }

  function mapPrashnaNumber(num, mode) {
    var m = mode === '249' ? '249' : '108';
    var n = parseInt(num, 10);
    if (!Number.isFinite(n) || n < 1) return null;

    if (m === '249') {
      if (n > 249) n = ((n - 1) % 249) + 1;
      var tbl = buildKp249Table();
      var entry = tbl[n - 1] || tbl[0];
      var rashi = RASHIS[entry.signNum - 1];
      var degInSign = entry.startDeg - (entry.signNum - 1) * 30;
      var starInfo = PLANET_INFO[entry.starLord] || {};
      var subInfo = PLANET_INFO[entry.subLord] || {};
      return {
        mode: '249',
        number: n,
        signNum: entry.signNum,
        signHi: rashi.hi,
        signLord: rashi.lord,
        signLordHi: rashi.lordHi,
        modality: rashi.modality,
        longitudeDeg: entry.startDeg,
        degInSign: degInSign,
        nakNum: entry.nakNum,
        nakHi: entry.nakHi,
        starLord: entry.starLord,
        starLordHi: starInfo.hi || entry.starLord,
        subLord: entry.subLord,
        subLordHi: subInfo.hi || entry.subLord
      };
    }

    // 1–108 Navamsha Prashna
    if (n > 108) n = ((n - 1) % 108) + 1;
    var signIdx = Math.floor((n - 1) / 9); // 0..11
    var padaIdx = (n - 1) % 9; // 0..8
    var rashi108 = RASHIS[signIdx];
    var degInSign108 = padaIdx * (30 / 9) + 1.6667;
    var lon108 = signIdx * 30 + degInSign108;
    var nakIdx = Math.floor(lon108 / (360 / 27)) % 27;
    var nak108 = NAKSHATRAS_27[nakIdx];
    var starInfo108 = PLANET_INFO[nak108.lord] || {};
    var navamshaSignNum = ((n - 1) % 12) + 1;
    var navamshaRashi = RASHIS[navamshaSignNum - 1];
    return {
      mode: '108',
      number: n,
      signNum: rashi108.num,
      signHi: rashi108.hi,
      signLord: rashi108.lord,
      signLordHi: rashi108.lordHi,
      modality: rashi108.modality,
      longitudeDeg: lon108,
      degInSign: degInSign108,
      nakNum: nak108.num,
      nakHi: nak108.hi,
      starLord: nak108.lord,
      starLordHi: starInfo108.hi || nak108.lord,
      subLord: navamshaRashi.lord,
      subLordHi: navamshaRashi.lordHi + ' (नवमांश: ' + navamshaRashi.hi + ')',
      navamshaHi: navamshaRashi.hi
    };
  }

  /* ------------------------------------------------------------------------
   * 3. Helpers: Date/Time, City Lookup & Chart Calculation
   * ------------------------------------------------------------------------ */
  function getCurrentLocalDateStr() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getCurrentLocalTimeStr() {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function normalizeCityList(list) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, 12).map(function (c) {
      if (!c || typeof c !== 'object') return null;
      var lat = Number(c.lat !== undefined ? c.lat : c.latitude);
      var lon = Number(c.lon !== undefined ? c.lon : c.longitude);
      return {
        name: c.name || c.city || c.hi || 'Guna, Madhya Pradesh',
        hi: c.hi || c.name || c.city || 'गुना, मध्य प्रदेश',
        lat: Number.isFinite(lat) ? lat : 24.6467,
        lon: Number.isFinite(lon) ? lon : 77.3114,
        tz: c.tz || c.timezone || '+05:30'
      };
    }).filter(Boolean);
  }

  function searchCitiesSyncOrAsync(query, ctx) {
    var q = String(query || '').trim();
    if (!q) return Promise.resolve(FALLBACK_CITIES.slice(0, 8));

    if (root && root.TsjBrowserEngines && typeof root.TsjBrowserEngines.searchCities === 'function') {
      try {
        var r1 = root.TsjBrowserEngines.searchCities(q, 12);
        if (r1 && typeof r1.then === 'function') return r1.then(normalizeCityList);
        if (Array.isArray(r1) && r1.length) return Promise.resolve(normalizeCityList(r1));
      } catch (_e1) {}
    }

    if (root && root.TSJ_ENGINES && root.TSJ_ENGINES.cities && typeof root.TSJ_ENGINES.cities.searchCities === 'function') {
      try {
        var r2 = root.TSJ_ENGINES.cities.searchCities(q);
        if (Array.isArray(r2) && r2.length) return Promise.resolve(normalizeCityList(r2));
      } catch (_e2) {}
    }

    var api = (ctx && ctx.api) || (root && root.astroAPI);
    if (api && typeof api.searchCities === 'function') {
      try {
        return Promise.resolve(api.searchCities(q)).then(function (res) {
          return Array.isArray(res) && res.length ? normalizeCityList(res) : [];
        });
      } catch (_e3) {}
    }

    var ql = q.toLowerCase();
    var hits = FALLBACK_CITIES.filter(function (c) {
      return c.name.toLowerCase().indexOf(ql) !== -1 || (c.hi && c.hi.indexOf(q) !== -1);
    });
    return Promise.resolve(hits);
  }

  function normLon(deg) {
    var x = Number(deg) % 360;
    return x < 0 ? x + 360 : x;
  }

  function angDiff(a, b) {
    var d = Math.abs(normLon(a) - normLon(b));
    return d > 180 ? 360 - d : d;
  }

  function fallbackApproxChart(birthDate, birthTime, lat, lon, tz) {
    // Pure-JS Sidereal Approximation when SwissEph is unavailable (e.g. unit tests)
    var parts = String(birthDate || '2026-01-01').split('-');
    var tparts = String(birthTime || '12:00').split(':');
    var y = parseInt(parts[0], 10) || 2026;
    var mo = parseInt(parts[1], 10) || 1;
    var da = parseInt(parts[2], 10) || 1;
    var hh = parseInt(tparts[0], 10) || 12;
    var mm = parseInt(tparts[1], 10) || 0;
    var tzOff = 5.5;
    if (tz && /^[+-]\d{2}:\d{2}$/.test(String(tz))) {
      var sgn = String(tz)[0] === '-' ? -1 : 1;
      tzOff = sgn * (parseInt(String(tz).slice(1, 3), 10) + parseInt(String(tz).slice(4, 6), 10) / 60);
    }
    var utcMs = Date.UTC(y, mo - 1, da, hh, mm) - tzOff * 3600000;
    var daysSinceJ2000 = (utcMs - Date.UTC(2000, 0, 1, 12, 0)) / 86400000;
    var ayanamsa = 23.85 + (daysSinceJ2000 / 365.25) * 0.01396;
    var sunLon = normLon(280.46 + 0.9856474 * daysSinceJ2000 - ayanamsa);
    var moonLon = normLon(218.32 + 13.176396 * daysSinceJ2000 - ayanamsa);
    var maLon = normLon(355.43 + 0.5240207 * daysSinceJ2000 - ayanamsa);
    var meLon = normLon(sunLon + 12 * Math.sin(daysSinceJ2000 * 0.054));
    var juLon = normLon(34.35 + 0.083091 * daysSinceJ2000 - ayanamsa);
    var veLon = normLon(sunLon + 24 * Math.cos(daysSinceJ2000 * 0.028));
    var saLon = normLon(50.08 + 0.033459 * daysSinceJ2000 - ayanamsa);
    var raLon = normLon(125.04 - 0.0529537 * daysSinceJ2000 - ayanamsa);
    var keLon = normLon(raLon + 180);
    var lst = normLon(100.46 + 360.985647 * daysSinceJ2000 + Number(lon || 77.31));
    var lagnaLon = normLon(lst - ayanamsa);

    function mkP(code, lDeg, speed) {
      var sNum = Math.floor(lDeg / 30) + 1;
      var r = RASHIS[sNum - 1];
      var nakIdx = Math.floor(lDeg / (360 / 27)) % 27;
      var nak = NAKSHATRAS_27[nakIdx];
      return {
        planetCode: code,
        longitudeDeg: lDeg,
        signNum: sNum,
        signHi: r.hi,
        signLord: r.lord,
        signDegree: lDeg % 30,
        nakshatraNum: nak.num,
        nakshatraHi: nak.hi,
        nakshatraLord: nak.lord,
        speedDegPerDay: speed,
        retrograde: speed < 0,
        combust: false
      };
    }
    var lSign = Math.floor(lagnaLon / 30) + 1;
    var lr = RASHIS[lSign - 1];
    var lNak = NAKSHATRAS_27[Math.floor(lagnaLon / (360 / 27)) % 27];
    var weekdays = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
    var dObj = new Date(utcMs + tzOff * 3600000);
    return {
      lagna: {
        signNum: lSign,
        signHi: lr.hi,
        signLord: lr.lord,
        signDegree: lagnaLon % 30,
        longitudeDeg: lagnaLon,
        nakshatraHi: lNak.hi,
        nakshatraLord: lNak.lord
      },
      planets: {
        Su: mkP('Su', sunLon, 0.99),
        Mo: mkP('Mo', moonLon, 13.2),
        Ma: mkP('Ma', maLon, 0.52),
        Me: mkP('Me', meLon, 1.1),
        Ju: mkP('Ju', juLon, 0.08),
        Ve: mkP('Ve', veLon, 1.0),
        Sa: mkP('Sa', saLon, 0.03),
        Ra: mkP('Ra', raLon, -0.05),
        Ke: mkP('Ke', keLon, -0.05)
      },
      panchang: {
        varaHi: weekdays[dObj.getUTCDay()],
        pakshaHi: normLon(moonLon - sunLon) < 180 ? 'शुक्ल' : 'कृष्ण',
        tithiHi: (normLon(moonLon - sunLon) < 180 ? 'शुक्ल ' : 'कृष्ण ') + (Math.floor(normLon(moonLon - sunLon) / 12) + 1),
        nakshatraHi: NAKSHATRAS_27[Math.floor(moonLon / (360 / 27)) % 27].hi
      },
      _isFallback: true
    };
  }

  async function computeChartForPrashna(input) {
    var birthDate = input.date || getCurrentLocalDateStr();
    var birthTime = input.time || getCurrentLocalTimeStr();
    var lat = Number(input.lat);
    var lon = Number(input.lon);
    if (!Number.isFinite(lat)) lat = 24.6467;
    if (!Number.isFinite(lon)) lon = 77.3114;
    var tz = input.tz || '+05:30';

    if (root && root.TSJ_ENGINES && root.TSJ_ENGINES.vedic && typeof root.TSJ_ENGINES.vedic.calculateChart === 'function') {
      try {
        return await root.TSJ_ENGINES.vedic.calculateChart({
          birthDate: birthDate,
          birthTime: birthTime,
          timezone: tz,
          latitude: lat,
          longitude: lon,
          ayanamsaCode: 'lahiri'
        });
      } catch (_err) {}
    }
    return fallbackApproxChart(birthDate, birthTime, lat, lon, tz);
  }

  /* ------------------------------------------------------------------------
   * 4. Prashna Evaluation Engine (Chandra Bal, Tajika Itthasala, Verdict, Upay)
   * ------------------------------------------------------------------------ */
  function getPlanetDignity(code, signNum) {
    var meta = PLANET_INFO[code];
    if (!meta) return { label: 'सम', score: 0 };
    if (meta.exalt === signNum) return { label: 'उच्च (Exalted)', score: 15 };
    if (meta.deb === signNum) return { label: 'नीच (Debilitated)', score: -15 };
    if (meta.own.indexOf(signNum) !== -1) return { label: 'स्वराशि (Own)', score: 12 };
    var signLord = RASHIS[signNum - 1] ? RASHIS[signNum - 1].lord : '';
    if (meta.friends.indexOf(signLord) !== -1) return { label: 'मित्र राशि', score: 6 };
    if (meta.enemies.indexOf(signLord) !== -1) return { label: 'शत्रु राशि', score: -6 };
    return { label: 'सम राशि', score: 0 };
  }

  function clampSignNum(val, fallback) {
    var n = Math.floor(Number(val));
    if (!Number.isFinite(n) || n < 1 || n > 12) return fallback || 1;
    return n;
  }

  function normalizePrashnaPlanets(rawPlanets) {
    var out = {};
    if (!rawPlanets) return out;
    var list = Array.isArray(rawPlanets) ? rawPlanets : Object.keys(rawPlanets).map(function (k) {
      var item = rawPlanets[k];
      return item && typeof item === 'object' ? Object.assign({ _key: k }, item) : null;
    });
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (!p || typeof p !== 'object') continue;
      var code = p.planetCode || p.code || p._key;
      if (!code || !PLANET_INFO[code]) continue;
      var lonRaw = p.longitudeDeg !== undefined ? p.longitudeDeg : (p.siderealLon !== undefined ? p.siderealLon : (p.lon !== undefined ? p.lon : p.longitude));
      var lon = Number.isFinite(Number(lonRaw)) ? normLon(lonRaw) : null;
      var signNum = clampSignNum(p.signNum || p.rashiNum || p.sign || (lon !== null ? Math.floor(lon / 30) + 1 : 1), 1);
      if (lon === null) lon = (signNum - 1) * 30 + (Number.isFinite(Number(p.signDegree)) ? Number(p.signDegree) : 15);
      var degRaw = p.signDegree !== undefined ? p.signDegree : (p.degInSign !== undefined ? p.degInSign : (lon % 30));
      var signDeg = Number.isFinite(Number(degRaw)) ? Number(degRaw) : 15;
      var nakIdx = Math.floor(lon / (360 / 27)) % 27;
      out[code] = {
        planetCode: code,
        longitudeDeg: lon,
        signNum: signNum,
        signHi: p.signHi || RASHIS[signNum - 1].hi,
        signLord: p.signLord || RASHIS[signNum - 1].lord,
        signDegree: signDeg,
        nakshatraHi: p.nakshatraHi || (NAKSHATRAS_27[nakIdx] ? NAKSHATRAS_27[nakIdx].hi : '—'),
        speedDegPerDay: Number.isFinite(Number(p.speedDegPerDay)) ? Number(p.speedDegPerDay) : 0,
        retrograde: Boolean(p.retrograde)
      };
    }
    return out;
  }

  function houseFrom(signNum, lagnaSignNum) {
    var s = clampSignNum(signNum, 1);
    var l = clampSignNum(lagnaSignNum, 1);
    return ((s - l + 12) % 12) + 1;
  }

  function checkTajikaItthasala(p1, p2) {
    if (!p1 || !p2) return null;
    if (!Number.isFinite(Number(p1.longitudeDeg)) || !Number.isFinite(Number(p2.longitudeDeg))) return null;
    var diff = angDiff(p1.longitudeDeg, p2.longitudeDeg);
    if (!Number.isFinite(diff)) return null;
    // Tajika orb ~ 12 degrees for planetary aspect/conjunction
    if (diff > 15 && Math.abs(diff - 60) > 10 && Math.abs(diff - 90) > 10 && Math.abs(diff - 120) > 10 && Math.abs(diff - 180) > 10) {
      return null;
    }
    var sp1 = Number(p1.speedDegPerDay || 0);
    var sp2 = Number(p2.speedDegPerDay || 0);
    var faster = Math.abs(sp1) >= Math.abs(sp2) ? p1 : p2;
    var slower = faster === p1 ? p2 : p1;
    var degF = Number.isFinite(Number(faster.signDegree)) ? Number(faster.signDegree) : (normLon(faster.longitudeDeg) % 30);
    var degS = Number.isFinite(Number(slower.signDegree)) ? Number(slower.signDegree) : (normLon(slower.longitudeDeg) % 30);
    if (!Number.isFinite(degF) || !Number.isFinite(degS)) return null;

    var aspectType = diff <= 15 ? 'युति' : (Math.abs(diff - 120) <= 10 ? 'त्रिकोण (120°)' : (Math.abs(diff - 60) <= 10 ? 'षडाष्टक-रहित मित्र (60°)' : (Math.abs(diff - 180) <= 10 ? 'समसप्तक (180°)' : 'केन्द्र (90°)')));
    if (degF < degS && !faster.retrograde) {
      return {
        type: 'itthasala',
        hi: 'ताजिक इत्थसाल / मुत्थशिल योग (' + aspectType + ')',
        positive: Math.abs(diff - 90) > 10,
        detail: (PLANET_INFO[faster.planetCode] ? PLANET_INFO[faster.planetCode].hi : faster.planetCode) + ' (' + degF.toFixed(1) + '°) शीघ्र गति से ' + (PLANET_INFO[slower.planetCode] ? PLANET_INFO[slower.planetCode].hi : slower.planetCode) + ' (' + degS.toFixed(1) + '°) से मिल रहा है — कार्य सिद्धि का प्रबल संकेत।'
      };
    }
    return {
      type: 'isarapha',
      hi: 'ईसराफ / मुसरिफ स्थिति (' + aspectType + ')',
      positive: false,
      detail: 'दोनों ग्रहों की अंश दूरी आगे बढ़ चुकी है — कार्य में अतिरिक्त प्रयास या विलंब संभव।'
    };
  }

  function evaluatePrashna(input, chart) {
    var safeInput = input || {};
    var safeChart = (chart && typeof chart === 'object') ? chart : fallbackApproxChart(
      safeInput.date || getCurrentLocalDateStr(),
      safeInput.time || getCurrentLocalTimeStr(),
      Number.isFinite(Number(safeInput.lat)) ? Number(safeInput.lat) : 24.6467,
      Number.isFinite(Number(safeInput.lon)) ? Number(safeInput.lon) : 77.3114,
      safeInput.tz || '+05:30'
    );
    var catObj = PRASHNA_CATEGORIES.find(function (c) { return c.id === safeInput.category; }) || PRASHNA_CATEGORIES[0];
    var useNumber = String(safeInput.prashnaNumber || '').trim() !== '';
    var mappedNum = useNumber ? mapPrashnaNumber(safeInput.prashnaNumber, safeInput.numberMode || '108') : null;

    var rawLagna = safeChart.lagna && typeof safeChart.lagna === 'object' ? safeChart.lagna : {};
    var lLon = Number(rawLagna.longitudeDeg !== undefined ? rawLagna.longitudeDeg : (rawLagna.siderealLon !== undefined ? rawLagna.siderealLon : rawLagna.lon));
    var lSignNum = clampSignNum(rawLagna.signNum || rawLagna.rashiNum || rawLagna.sign || (Number.isFinite(lLon) ? Math.floor(normLon(lLon) / 30) + 1 : 1), 1);
    var lRashi = RASHIS[lSignNum - 1];
    var timeLagna = {
      signNum: lSignNum,
      signHi: rawLagna.signHi || lRashi.hi,
      signLord: rawLagna.signLord || lRashi.lord,
      signDegree: Number.isFinite(Number(rawLagna.signDegree)) ? Number(rawLagna.signDegree) : 15,
      nakshatraHi: rawLagna.nakshatraHi || '',
      nakshatraLord: rawLagna.nakshatraLord || '',
      kp: rawLagna.kp || null
    };
    var prashnaLagna = mappedNum ? {
      signNum: mappedNum.signNum,
      signHi: mappedNum.signHi,
      signLord: mappedNum.signLord,
      signLordHi: mappedNum.signLordHi,
      modality: mappedNum.modality,
      signDegree: mappedNum.degInSign,
      nakshatraHi: mappedNum.nakHi,
      starLordHi: mappedNum.starLordHi,
      subLord: mappedNum.subLord,
      subLordHi: mappedNum.subLordHi,
      sourceLabel: mappedNum.mode === '249' ? ('KP प्रश्न अंक ' + mappedNum.number + '/249') : ('नवमांश प्रश्न अंक ' + mappedNum.number + '/108')
    } : {
      signNum: timeLagna.signNum,
      signHi: lRashi.hi,
      signLord: timeLagna.signLord || lRashi.lord,
      signLordHi: lRashi.lordHi,
      modality: lRashi.modality,
      signDegree: timeLagna.signDegree || 15,
      nakshatraHi: timeLagna.nakshatraHi || '',
      starLordHi: timeLagna.nakshatraLord ? (PLANET_INFO[timeLagna.nakshatraLord] ? PLANET_INFO[timeLagna.nakshatraLord].hi : timeLagna.nakshatraLord) : '',
      subLord: timeLagna.kp ? timeLagna.kp.subLord : '',
      subLordHi: timeLagna.kp ? (PLANET_INFO[timeLagna.kp.subLord] ? PLANET_INFO[timeLagna.kp.subLord].hi : timeLagna.kp.subLord) : '',
      sourceLabel: 'वर्तमान उदय लग्न'
    };

    var planets = normalizePrashnaPlanets(safeChart.planets);
    var lagneshCode = PLANET_INFO[prashnaLagna.signLord] ? prashnaLagna.signLord : lRashi.lord;
    var lagnesh = planets[lagneshCode];

    var karyaSignNum = ((prashnaLagna.signNum + catObj.house - 2) % 12) + 1;
    var karyaRashi = RASHIS[karyaSignNum - 1];
    var karyeshCode = karyaRashi.lord;
    var karyesh = planets[karyeshCode];

    var auxSignNum = ((prashnaLagna.signNum + catObj.auxHouse - 2) % 12) + 1;
    var auxRashi = RASHIS[auxSignNum - 1];
    var moon = planets.Mo;
    var jupiter = planets.Ju;
    var venus = planets.Ve;
    var sun = planets.Su;

    // 1. Moon Strength (Chandra Bal)
    var moonHouse = moon ? houseFrom(moon.signNum, prashnaLagna.signNum) : 1;
    var moonDig = moon ? getPlanetDignity('Mo', moon.signNum) : { label: 'सम', score: 0 };
    var isShukla = (safeChart.panchang && safeChart.panchang.pakshaHi === 'शुक्ल') || (moon && sun && normLon(moon.longitudeDeg - sun.longitudeDeg) < 180);
    var chandraScore = 50 + moonDig.score + (isShukla ? 12 : -4);
    if ([1, 2, 4, 5, 7, 9, 10, 11].indexOf(moonHouse) !== -1) chandraScore += 14;
    if ([6, 8, 12].indexOf(moonHouse) !== -1) chandraScore -= 18;
    if (jupiter && moon && (houseFrom(jupiter.signNum, moon.signNum) === 1 || houseFrom(jupiter.signNum, moon.signNum) === 5 || houseFrom(jupiter.signNum, moon.signNum) === 7 || houseFrom(jupiter.signNum, moon.signNum) === 9)) {
      chandraScore += 14;
    }
    chandraScore = Math.max(10, Math.min(98, chandraScore));
    var chandraStatus = chandraScore >= 65 ? 'उत्तम (प्रबल)' : (chandraScore >= 45 ? 'मध्यम' : 'निर्बल (सावधानी)');

    // 2. Karya-Siddhi Yogas & Itthasala
    var yogas = [];
    var score = Math.round(chandraScore * 0.35);

    var lagneshDig = lagnesh ? getPlanetDignity(lagneshCode, lagnesh.signNum) : { label: 'सम', score: 0 };
    var lagneshHouse = lagnesh ? houseFrom(lagnesh.signNum, prashnaLagna.signNum) : 1;
    var karyeshDig = karyesh ? getPlanetDignity(karyeshCode, karyesh.signNum) : { label: 'सम', score: 0 };
    var karyeshHouse = karyesh ? houseFrom(karyesh.signNum, prashnaLagna.signNum) : catObj.house;

    if ([1, 4, 5, 7, 9, 10, 11].indexOf(lagneshHouse) !== -1) {
      score += 18;
      yogas.push({ positive: true, title: 'लग्नेश केन्द्र/त्रिकोण/लाभ (' + lagneshHouse + 'वें भाव) में', detail: PLANET_INFO[lagneshCode].hi + ' लग्न से शुभ भाव में स्थित है (' + lagneshDig.label + ')।' });
    } else if ([6, 8, 12].indexOf(lagneshHouse) !== -1) {
      score -= 8;
      yogas.push({ positive: false, title: 'लग्नेश त्रिक भाव (' + lagneshHouse + 'वें) में', detail: PLANET_INFO[lagneshCode].hi + ' के त्रिक भाव में होने से प्रारंभिक अड़चनें आ सकती हैं।' });
    } else {
      score += 8;
    }

    if (lagneshCode === karyeshCode) {
      score += 18;
      yogas.push({ positive: true, title: 'लग्नेश एवं कार्येश एक ही ग्रह (' + PLANET_INFO[lagneshCode].hi + ')', detail: 'स्वयं प्रश्नकर्ता और कार्य भाव का स्वामी एक होने से स्वाभाविक कार्य-सिद्धि योग।' });
    } else {
      var itth = checkTajikaItthasala(lagnesh, karyesh);
      if (itth) {
        score += itth.positive ? 20 : 4;
        yogas.push({ positive: itth.positive, title: itth.hi, detail: itth.detail });
      }
      var moonItth = checkTajikaItthasala(moon, karyesh);
      if (moonItth && moonItth.positive) {
        score += 10;
        yogas.push({ positive: true, title: 'चन्द्र-कार्येश इत्थसाल योग', detail: 'चन्द्रमा कार्येश से जुड़ रहा है — मन की इच्छा पूर्ण होने का संकेत।' });
      }
    }

    if ([1, 4, 5, 7, 9, 10, 11].indexOf(karyeshHouse) !== -1) {
      score += 14 + Math.round(karyeshDig.score * 0.5);
      yogas.push({ positive: true, title: 'कार्येश (' + PLANET_INFO[karyeshCode].hi + ') शुभ भाव में', detail: catObj.house + 'वें भाव का स्वामी ' + karyeshHouse + 'वें भाव में (' + karyeshDig.label + ') स्थित है।' });
    } else if ([6, 8, 12].indexOf(karyeshHouse) !== -1) {
      score -= 10;
      yogas.push({ positive: false, title: 'कार्येश (' + PLANET_INFO[karyeshCode].hi + ') त्रिक भाव में', detail: 'कार्य की पूर्णता के लिए धैर्य और उपाय आवश्यक होंगे।' });
    }

    // Benefic Jupiter/Venus aspect on Lagna or Karya Bhava
    if (jupiter) {
      var juH = houseFrom(jupiter.signNum, prashnaLagna.signNum);
      if ([1, 5, 7, 9].indexOf(juH) !== -1) {
        score += 12;
        yogas.push({ positive: true, title: 'बृहस्पति की अमृतमयी दृष्टि/स्थिति', detail: 'गुरु ' + juH + 'वें भाव में स्थित होकर लग्न व भाग्य को बल दे रहे हैं।' });
      }
    }
    if (venus) {
      var veH = houseFrom(venus.signNum, prashnaLagna.signNum);
      if ([1, 4, 7, 10, 11].indexOf(veH) !== -1) {
        score += 6;
      }
    }

    // Sub-lord check in KP 249 mode
    if (mappedNum && mappedNum.mode === '249' && mappedNum.subLord) {
      var slInfo = PLANET_INFO[mappedNum.subLord];
      var isBeneficSub = ['Ju', 'Ve', 'Me', 'Mo'].indexOf(mappedNum.subLord) !== -1;
      if (isBeneficSub) {
        score += 8;
        yogas.push({ positive: true, title: 'KP उप-नक्षत्र स्वामी शुभ (' + (slInfo ? slInfo.hi : mappedNum.subLord) + ')', detail: 'प्रश्न अंक का सब-लॉर्ड सौम्य ग्रह होने से सकारात्मक परिणाम की पुष्टि।' });
      }
    }

    score = Math.max(12, Math.min(96, score));

    // 3. Verdict
    var verdict, verdictClass, verdictNote;
    if (score >= 65) {
      verdict = 'हाँ — कार्य सिद्धि';
      verdictClass = 'success';
      verdictNote = 'प्रबल चन्द्र बल एवं शुभ कार्येश स्थिति के कारण आपका कार्य सफल होने के प्रबल योग हैं।';
    } else if (score >= 42) {
      verdict = 'विलंब से सफलता';
      verdictClass = 'delay';
      verdictNote = 'कार्य सिद्ध होगा, परंतु कुछ विलंब और अतिरिक्त प्रयास के बाद सफलता मिलेगी।';
    } else {
      verdict = 'अभी प्रतीक्षा / बाधा';
      verdictClass = 'wait';
      verdictNote = 'वर्तमान गोचर व प्रश्न लग्न में अवरोध प्रबल हैं; जल्दबाजी से बचें और उपाय के बाद आगे बढ़ें।';
    }

    // 4. Timeframe estimation
    var timeframe;
    if (prashnaLagna.modality === 'चर') {
      timeframe = score >= 65 ? 'शीघ्र (7 से 21 दिन / 1 माह के भीतर)' : 'लगभग 1 से 2 माह (परिवर्तनशील अवधि)';
    } else if (prashnaLagna.modality === 'द्विस्वभाव') {
      timeframe = score >= 65 ? 'मध्यम अवधि (3 सप्ताह से 2 माह)' : '2 से 4 माह (दो चरणों में प्रगति)';
    } else {
      timeframe = score >= 65 ? 'स्थिर प्रगति (1 से 3 माह)' : 'दीर्घ अवधि (3 से 6 माह, धैर्य आवश्यक)';
    }

    // 5. Prashna Upay (Remedies)
    var weakPlanetCode = chandraScore < 50 ? 'Mo' : (karyeshDig.score < 0 || [6, 8, 12].indexOf(karyeshHouse) !== -1 ? karyeshCode : lagneshCode);
    var weakPlanet = PLANET_INFO[weakPlanetCode] || PLANET_INFO.Mo;
    var upayList = [
      'प्रमुख ग्रह मंत्र (' + weakPlanet.hi + '): "' + weakPlanet.mantra + '" का 108 बार जाप करें।',
      'दान एवं सेवा: ' + weakPlanet.daan + ' का यथाशक्ति दान करें।',
      'कार्य प्रारंभ करने से पूर्व इष्टदेव या श्री गणेश जी को दूर्वा व गुड़ अर्पित कर संकल्प लें।'
    ];
    if (catObj.id === 'vivah') {
      upayList.push('गुरुवार को केले के वृक्ष पर जल चढ़ाएं और "ॐ नमो भगवते वासुदेवाय" का स्मरण करें।');
    } else if (catObj.id === 'court') {
      upayList.push('मंगलवार को हनुमान चालीसा का पाठ करें और चमेली के तेल का दीपक जलाएं।');
    } else if (catObj.id === 'khoyi') {
      upayList.push('कार्तवीर्यार्जुन स्मरण ("ॐ कार्तवीर्यार्जुनो नाम राजा बाहुसहस्रवान्") 11 बार बोलें।');
    }

    return {
      category: catObj,
      prashnaLagna: prashnaLagna,
      timeLagna: timeLagna,
      karyaBhava: { house: catObj.house, signHi: karyaRashi.hi, lordCode: karyeshCode, lordHi: karyaRashi.lordHi, auxHouse: catObj.auxHouse, auxSignHi: auxRashi.hi },
      moon: {
        signHi: moon ? (RASHIS[moon.signNum - 1] ? RASHIS[moon.signNum - 1].hi : moon.signHi) : '—',
        nakshatraHi: moon ? moon.nakshatraHi : '—',
        house: moonHouse,
        pakshaHi: isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष',
        dignityHi: moonDig.label,
        score: chandraScore,
        status: chandraStatus
      },
      panchang: safeChart.panchang || {},
      yogas: yogas,
      score: score,
      verdict: verdict,
      verdictClass: verdictClass,
      verdictNote: verdictNote,
      timeframe: timeframe,
      upayList: upayList,
      mappedNum: mappedNum
    };
  }

  /* ------------------------------------------------------------------------
   * 5. PDF HTML & WhatsApp Plain Text Builders
   * ------------------------------------------------------------------------ */
  function buildPrashnaReportHtml(state, res, ctx) {
    var brand = (ctx && ctx.branding && ctx.branding.firmName) || 'टेकरी सरकार ज्योतिष (TSJ 9.0)';
    var yogasHtml = (res.yogas || []).map(function (y) {
      return '<li><strong>' + esc(y.title) + ':</strong> ' + esc(y.detail) + '</li>';
    }).join('');
    var upayHtml = (res.upayList || []).map(function (u) {
      return '<li>' + esc(u) + '</li>';
    }).join('');

    return '<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>प्रश्न कुंडली रिपोर्ट</title></head><body style="font-family:sans-serif;padding:20px;color:#1e293b;">' +
      '<h1 style="color:#9a3412;border-bottom:2px solid #f59e0b;padding-bottom:8px;">' + esc(brand) + ' — प्रश्न ज्योतिष विश्लेषण</h1>' +
      '<p><strong>प्रश्न श्रेणी:</strong> ' + esc(res.category.label) + ' | <strong>दिनांक/समय:</strong> ' + esc(state.date) + ' ' + esc(state.time) + ' | <strong>स्थान:</strong> ' + esc(state.city.hi || state.city.name) + '</p>' +
      '<p><strong>प्रश्न:</strong> ' + esc(state.question || res.category.defaultQ) + '</p>' +
      (state.aiAnswer ? '<div style="margin:12px 0;padding:12px;border:1px solid #d49a3a;border-radius:10px;background:#fffaf2;"><h3 style="margin:0 0 6px;color:#7A1E1E;">✨ शास्त्रीय प्रश्न उत्तर (प्रश्न मार्ग / प्रश्न तंत्र / ताजिक सूत्र)</h3><div style="white-space:pre-wrap;line-height:1.6;">' + esc(state.aiAnswer) + '</div></div>' : '') +
      '<div style="background:#fff7ed;border:1px solid #fdba74;padding:12px;border-radius:8px;margin:12px 0;">' +
      '<h2 style="margin:0 0 6px;color:#9a3412;">निर्णय: ' + esc(res.verdict) + ' (अंक: ' + res.score + '/100)</h2>' +
      '<p style="margin:0;">' + esc(res.verdictNote) + '</p>' +
      '<p style="margin:6px 0 0;"><strong>संभावित समय:</strong> ' + esc(res.timeframe) + '</p>' +
      '</div>' +
      '<h3>लग्न एवं चन्द्र बल विवरण</h3>' +
      '<ul>' +
      '<li><strong>प्रश्न लग्न:</strong> ' + esc(res.prashnaLagna.signHi) + ' (स्वामी: ' + esc(res.prashnaLagna.signLordHi) + ', स्वभाव: ' + esc(res.prashnaLagna.modality) + ') — ' + esc(res.prashnaLagna.sourceLabel) + '</li>' +
      '<li><strong>कार्य भाव (' + res.karyaBhava.house + 'वाँ भाव):</strong> ' + esc(res.karyaBhava.signHi) + ' (कार्येश: ' + esc(res.karyaBhava.lordHi) + ')</li>' +
      '<li><strong>चन्द्र बल:</strong> ' + esc(res.moon.status) + ' (' + res.moon.score + '/100) — ' + esc(res.moon.signHi) + ' राशि, ' + esc(res.moon.nakshatraHi) + ', ' + res.moon.house + 'वाँ भाव (' + esc(res.moon.pakshaHi) + ')</li>' +
      '</ul>' +
      '<h3>कार्य-सिद्धि एवं ताजिक योग</h3><ul>' + yogasHtml + '</ul>' +
      '<h3>विशेष प्रश्न उपाय</h3><ul>' + upayHtml + '</ul>' +
      '</body></html>';
  }

  function buildPrashnaWhatsAppText(state, res) {
    var lines = [
      '🔮 *प्रश्न ज्योतिष फल (TSJ 9.0)*',
      '📌 *श्रेणी:* ' + res.category.label,
      '❓ *प्रश्न:* ' + (state.question || res.category.defaultQ),
      '📅 *समय/स्थान:* ' + state.date + ' ' + state.time + ' (' + (state.city.hi || state.city.name) + ')',
      '🔢 *लग्न:* ' + res.prashnaLagna.signHi + ' (' + res.prashnaLagna.sourceLabel + ')',
      '🌙 *चन्द्र बल:* ' + res.moon.status + ' (' + res.moon.score + '/100)',
      '✅ *निर्णय:* *' + res.verdict + '* (' + res.score + '/100)',
      '⏳ *संभावित समय:* ' + res.timeframe,
      '🙏 *प्रमुख उपाय:* ' + (res.upayList[0] || '')
    ];
    return lines.join('\n');
  }

  /* ------------------------------------------------------------------------
   * 6. Scoped Styles
   * ------------------------------------------------------------------------ */
  function getPrashnaStyles() {
    return [
      '.tsj-pr-wrap{max-width:980px;margin:0 auto;padding:12px;font-family:inherit;color:#1e293b;}',
      '.tsj-pr-hero{background:linear-gradient(135deg,#7c2d12 0%,#b45309 55%,#d97706 100%);color:#fff;border-radius:14px;padding:16px 18px;margin-bottom:14px;box-shadow:0 6px 18px rgba(124,45,18,.18);}',
      '.tsj-pr-hero h2{margin:0 0 4px;font-size:1.22rem;font-weight:700;}',
      '.tsj-pr-hero p{margin:0;font-size:.86rem;opacity:.92;}',
      '.tsj-pr-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:12px;box-shadow:0 2px 8px rgba(15,23,42,.04);}',
      '.tsj-pr-label{display:block;font-size:.82rem;font-weight:700;color:#475569;margin-bottom:5px;}',
      '.tsj-pr-input,.tsj-pr-textarea{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #cbd5e1;border-radius:9px;font-size:.92rem;background:#f8fafc;color:#0f172a;}',
      '.tsj-pr-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;}',
      '.tsj-pr-chip{border:1px solid #fed7aa;background:#fff7ed;color:#9a3412;padding:6px 11px;border-radius:999px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .15s;}',
      '.tsj-pr-chip.is-active{background:#c2410c;color:#fff;border-color:#c2410c;}',
      '.tsj-pr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:10px;}',
      '.tsj-pr-mode-row{display:flex;gap:6px;margin-bottom:6px;}',
      '.tsj-pr-mode-btn{flex:1;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;font-size:.8rem;font-weight:600;cursor:pointer;}',
      '.tsj-pr-mode-btn.is-active{background:#0f172a;color:#fff;border-color:#0f172a;}',
      '.tsj-pr-btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;}',
      '.tsj-pr-btn{padding:10px 15px;border-radius:10px;border:none;font-size:.9rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;}',
      '.tsj-pr-btn-primary{background:linear-gradient(135deg,#c2410c,#ea580c);color:#fff;}',
      '.tsj-pr-btn-secondary{background:#f1f5f9;color:#1e293b;border:1px solid #cbd5e1;}',
      '.tsj-pr-btn-wa{background:#16a34a;color:#fff;}',
      '.tsj-pr-city-wrap{position:relative;}',
      '.tsj-pr-city-dd{position:absolute;left:0;right:0;top:100%;z-index:40;background:#fff;border:1px solid #cbd5e1;border-radius:10px;max-height:210px;overflow-y:auto;box-shadow:0 10px 25px rgba(15,23,42,.15);margin-top:4px;}',
      '.tsj-pr-city-opt{display:block;width:100%;text-align:left;padding:8px 11px;border:none;border-bottom:1px solid #f1f5f9;background:#fff;font-size:.85rem;cursor:pointer;color:#0f172a;}',
      '.tsj-pr-city-opt:hover{background:#fff7ed;}',
      '.tsj-pr-verdict{border-radius:12px;padding:14px 16px;margin-bottom:12px;border:1px solid;}',
      '.tsj-pr-verdict.success{background:#f0fdf4;border-color:#86efac;color:#166534;}',
      '.tsj-pr-verdict.delay{background:#fffbeb;border-color:#fcd34d;color:#92400e;}',
      '.tsj-pr-verdict.wait{background:#fef2f2;border-color:#fca5a5;color:#991b1b;}',
      '.tsj-pr-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:12px;}',
      '.tsj-pr-kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;}',
      '.tsj-pr-kpi-lbl{font-size:.74rem;color:#64748b;font-weight:700;text-transform:uppercase;}',
      '.tsj-pr-kpi-val{font-size:1rem;font-weight:700;color:#0f172a;margin-top:2px;}',
      '.tsj-pr-kpi-sub{font-size:.78rem;color:#475569;margin-top:2px;}',
      '.tsj-pr-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px;}',
      '.tsj-pr-list li{padding:9px 11px;border-radius:9px;background:#f8fafc;border-left:4px solid #cbd5e1;font-size:.88rem;}',
      '.tsj-pr-list li.pos{border-left-color:#16a34a;background:#f0fdf4;}',
      '.tsj-pr-list li.neg{border-left-color:#dc2626;background:#fef2f2;}',
      '.tsj-pr-toast{margin-top:10px;padding:9px 12px;border-radius:8px;background:#0f172a;color:#fff;font-size:.85rem;}'
    ].join('\n');
  }

  function ensureStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = getPrashnaStyles();
    document.head.appendChild(st);
  }

  /* ------------------------------------------------------------------------
   * 7. Main Mount Function: mountPrashnaPage(container, ctx, opts)
   * ------------------------------------------------------------------------ */
  function mountPrashnaPage(container, ctx, opts) {
    if (!container) return null;
    if (typeof container.__tsjPrashnaCleanup === 'function') {
      try { container.__tsjPrashnaCleanup(); } catch (_e) {}
    }
    ensureStyles();

    var currentCtx = ctx || {};
    var rec = currentCtx.activeChartRecord || currentCtx.rec || currentCtx.chart || {};
    var defaultCity = {
      name: rec.place_name || 'Guna, Madhya Pradesh',
      hi: rec.place_name || 'गुना, मध्य प्रदेश',
      lat: Number.isFinite(Number(rec.latitude)) ? Number(rec.latitude) : 24.6467,
      lon: Number.isFinite(Number(rec.longitude)) ? Number(rec.longitude) : 77.3114,
      tz: rec.timezone || '+05:30'
    };

    var state = {
      category: 'vyapar',
      question: '',
      aiAnswer: '',
      aiLoading: false,
      numberMode: '108',
      prashnaNumber: '27',
      date: getCurrentLocalDateStr(),
      time: getCurrentLocalTimeStr(),
      cityQuery: defaultCity.hi || defaultCity.name,
      city: defaultCity,
      cityResults: [],
      showCityDropdown: false,
      result: null,
      loading: false,
      toast: ''
    };

    var mounted = true;
    var citySearchTimer = null;

    function renderResultHtml(res) {
      if (!res) return '';
      var yogasHtml = (res.yogas || []).map(function (y) {
        return '<li class="' + (y.positive ? 'pos' : 'neg') + '"><strong>' + esc(y.title) + ':</strong> ' + esc(y.detail) + '</li>';
      }).join('');
      var upayHtml = (res.upayList || []).map(function (u) {
        return '<li>' + esc(u) + '</li>';
      }).join('');

      return '<div class="tsj-pr-verdict ' + esc(res.verdictClass) + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">' +
        '<strong style="font-size:1.12rem;">🔮 निर्णय: ' + esc(res.verdict) + '</strong>' +
        '<span style="font-weight:700;font-size:.92rem;">सिद्धि अंक: ' + res.score + '/100</span>' +
        '</div>' +
        '<p style="margin:6px 0 4px;font-size:.9rem;">' + esc(res.verdictNote) + '</p>' +
        '<div style="font-size:.86rem;"><strong>⏳ संभावित समय:</strong> ' + esc(res.timeframe) + '</div>' +
        '</div>' +
        '<div class="tsj-pr-kpis">' +
        '<div class="tsj-pr-kpi"><div class="tsj-pr-kpi-lbl">प्रश्न लग्न</div><div class="tsj-pr-kpi-val">' + esc(res.prashnaLagna.signHi) + ' (' + esc(res.prashnaLagna.signLordHi) + ')</div><div class="tsj-pr-kpi-sub">' + esc(res.prashnaLagna.sourceLabel) + ' • ' + esc(res.prashnaLagna.modality) + '</div></div>' +
        '<div class="tsj-pr-kpi"><div class="tsj-pr-kpi-lbl">कार्य भाव (' + res.karyaBhava.house + 'वाँ)</div><div class="tsj-pr-kpi-val">' + esc(res.karyaBhava.signHi) + ' (' + esc(res.karyaBhava.lordHi) + ')</div><div class="tsj-pr-kpi-sub">विषय: ' + esc(res.category.label) + '</div></div>' +
        '<div class="tsj-pr-kpi"><div class="tsj-pr-kpi-lbl">चन्द्र बल</div><div class="tsj-pr-kpi-val">' + esc(res.moon.status) + '</div><div class="tsj-pr-kpi-sub">' + res.moon.score + '/100 • ' + esc(res.moon.signHi) + ' (' + res.moon.house + 'वाँ भाव)</div></div>' +
        '<div class="tsj-pr-kpi"><div class="tsj-pr-kpi-lbl">तात्कालिक पंचांग</div><div class="tsj-pr-kpi-val">' + esc(res.panchang.varaHi || '—') + '</div><div class="tsj-pr-kpi-sub">' + esc(res.panchang.tithiHi || '') + ' • ' + esc(res.moon.nakshatraHi) + '</div></div>' +
        '</div>' +
        '<div class="tsj-pr-card"><h3 style="margin:0 0 8px;font-size:1rem;">⚖️ कार्य-सिद्धि एवं ताजिक इत्थसाल योग</h3><ul class="tsj-pr-list">' + (yogasHtml || '<li>सामान्य गोचर स्थिति।</li>') + '</ul></div>' +
        '<div class="tsj-pr-card"><h3 style="margin:0 0 8px;font-size:1rem;">🙏 प्रश्न उपाय व मार्गदर्शन</h3><ul class="tsj-pr-list">' + upayHtml + '</ul>' +
        '<div class="tsj-pr-btn-row">' +
        '<button type="button" class="tsj-pr-btn tsj-pr-btn-primary" data-pr-action="ask-ai-prashna">' + (state.aiLoading ? '⏳ शास्त्रीय AI उत्तर तैयार हो रहा है...' : '✨ AI शास्त्रीय प्रश्न उत्तर (प्रश्न मार्ग / तंत्र)') + '</button>' +
        '<button type="button" class="tsj-pr-btn tsj-pr-btn-primary" data-pr-action="export-pdf">📄 प्रश्न PDF सेव करें</button>' +
        '<button type="button" class="tsj-pr-btn tsj-pr-btn-wa" data-pr-action="whatsapp">📲 WhatsApp शेयर</button>' +
        '</div></div>' +
        (state.aiAnswer
          ? '<div class="tsj-pr-card" style="background:#fffaf2;border:1.5px solid #d49a3a;"><h3 style="margin:0 0 8px;font-size:1.02rem;color:#7A1E1E;">📜 AI शास्त्रीय प्रश्न फलित (प्रश्न मार्ग · प्रश्न तंत्र · ताजिक नीलकंठी)</h3><div style="white-space:pre-wrap;font-size:.92rem;line-height:1.65;color:#2b190c;">' + esc(state.aiAnswer) + '</div></div>'
          : '');
    }

    function render() {
      if (!mounted) return;
      var chipsHtml = PRASHNA_CATEGORIES.map(function (c) {
        var active = state.category === c.id ? ' is-active' : '';
        return '<button type="button" class="tsj-pr-chip' + active + '" data-pr-action="select-cat" data-cat="' + esc(c.id) + '">' + esc(c.icon + ' ' + c.label) + '</button>';
      }).join('');

      var ddHtml = '';
      if (state.showCityDropdown && state.cityResults.length) {
        ddHtml = '<div class="tsj-pr-city-dd">' + state.cityResults.map(function (c, idx) {
          return '<button type="button" class="tsj-pr-city-opt" data-pr-action="pick-city" data-idx="' + idx + '">' + esc(c.hi || c.name) + ' <span style="color:#64748b;font-size:.76rem;">(' + Number(c.lat).toFixed(2) + ', ' + Number(c.lon).toFixed(2) + ')</span></button>';
        }).join('') + '</div>';
      }

      var maxNum = state.numberMode === '249' ? 249 : 108;

      container.innerHTML = '<div class="tsj-pr-wrap">' +
        '<div class="tsj-pr-hero"><h2>🔮 तात्कालिक प्रश्न कुंडली (Horary / Prashna)</h2><p>ताजिक इत्थसाल, चन्द्र बल, 108/249 प्रश्न अंक एवं वर्तमान लग्न आधारित सटीक उत्तर</p></div>' +
        '<div class="tsj-pr-card">' +
        '<span class="tsj-pr-label">प्रश्न श्रेणी चुनें</span>' +
        '<div class="tsj-pr-chips">' + chipsHtml + '</div>' +
        '<label class="tsj-pr-label" for="tsj-pr-q">आपका प्रश्न</label>' +
        '<textarea id="tsj-pr-q" class="tsj-pr-textarea" rows="2" data-pr-input="question" placeholder="अपना स्पष्ट प्रश्न लिखें (जैसे: क्या यह नया व्यापार लाभदायक रहेगा?)">' + esc(state.question) + '</textarea>' +
        '<div class="tsj-pr-grid" style="margin-top:10px;">' +
        '<div><span class="tsj-pr-label">प्रश्न अंक पद्धति (1–' + maxNum + ')</span>' +
        '<div class="tsj-pr-mode-row">' +
        '<button type="button" class="tsj-pr-mode-btn' + (state.numberMode === '108' ? ' is-active' : '') + '" data-pr-action="set-mode" data-mode="108">1–108 (नवमांश)</button>' +
        '<button type="button" class="tsj-pr-mode-btn' + (state.numberMode === '249' ? ' is-active' : '') + '" data-pr-action="set-mode" data-mode="249">1–249 (KP हॉरेरी)</button>' +
        '</div>' +
        '<div style="display:flex;gap:6px;">' +
        '<input type="number" min="1" max="' + maxNum + '" class="tsj-pr-input" data-pr-input="prashnaNumber" value="' + esc(state.prashnaNumber) + '" placeholder="अंक 1-' + maxNum + ' (या खाली रखें)">' +
        '<button type="button" class="tsj-pr-btn tsj-pr-btn-secondary" data-pr-action="random-num" title="रैंडम प्रश्न अंक">🎲</button>' +
        '</div></div>' +
        '<div><span class="tsj-pr-label">दिनांक व समय</span>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
        '<input type="date" class="tsj-pr-input" data-pr-input="date" value="' + esc(state.date) + '">' +
        '<input type="time" class="tsj-pr-input" data-pr-input="time" value="' + esc(state.time) + '">' +
        '</div>' +
        '<button type="button" class="tsj-pr-btn tsj-pr-btn-secondary" style="width:100%;justify-content:center;padding:6px 10px;font-size:.8rem;" data-pr-action="now-time">🕒 अभी का समय सेट करें</button>' +
        '</div>' +
        '<div class="tsj-pr-city-wrap"><span class="tsj-pr-label">स्थान (891-शहर डेटाबेस)</span>' +
        '<input type="text" class="tsj-pr-input" data-pr-input="cityQuery" value="' + esc(state.cityQuery) + '" placeholder="शहर खोजें (जैसे: Guna, Bhopal, Delhi)...">' +
        ddHtml +
        '<div style="font-size:.75rem;color:#64748b;margin-top:4px;">चयनित: ' + esc(state.city.hi || state.city.name) + ' (' + Number(state.city.lat).toFixed(2) + ', ' + Number(state.city.lon).toFixed(2) + ')</div>' +
        '</div>' +
        '</div>' +
        '<div class="tsj-pr-btn-row">' +
        '<button type="button" class="tsj-pr-btn tsj-pr-btn-primary" data-pr-action="calculate">' + (state.loading ? '⏳ गणना हो रही है...' : '🔮 प्रश्न फल देखें') + '</button>' +
        '<button type="button" class="tsj-pr-btn tsj-pr-btn-wa" data-pr-action="ask-ai-prashna">' + (state.aiLoading ? '⏳ AI उत्तर निकाल रहा है...' : '✨ AI से शास्त्रीय उत्तर पाएँ') + '</button>' +
        '</div>' +
        (state.toast ? '<div class="tsj-pr-toast">' + esc(state.toast) + '</div>' : '') +
        '</div>' +
        renderResultHtml(state.result) +
        '</div>';
    }

    function syncQuestionFromDom() {
      var qEl = container.querySelector('#tsj-pr-q');
      if (qEl && typeof qEl.value === 'string') {
        state.question = qEl.value;
      }
    }

    async function runAiPrashnaAnswer() {
      syncQuestionFromDom();
      var qText = String(state.question || '').trim();
      if (!state.result) {
        await runCalculation();
      }
      var res = state.result;
      if (!qText && res && res.category) {
        qText = res.category.defaultQ || res.category.label;
        state.question = qText;
      }
      var win = typeof window !== 'undefined' ? window : root;
      var gem = win && win.TsjGeminiAi;
      if (!gem || typeof gem.callGeminiApi !== 'function') {
        state.toast = '⚠️ Gemini AI मॉड्यूल उपलब्ध नहीं है।';
        render();
        return;
      }
      state.aiLoading = true;
      state.toast = '⏳ प्रश्न मार्ग व प्रश्न तंत्र के सूत्रों से AI उत्तर तैयार हो रहा है...';
      render();

      var yogasTxt = (res && Array.isArray(res.yogas))
        ? res.yogas.map(function (y) { return (y.name || '') + ': ' + (y.detail || y.desc || ''); }).join('; ')
        : '';

      var prompt = [
        'आप प्राचीन वैदिक होरारी / प्रश्न शास्त्र (प्रश्न मार्ग — आचार्य हरिहर, प्रश्न तंत्र — आचार्य नीलकंठ, ताजिक नीलकंठी, षट्पंचाशिका और KP हॉरेरी 1–249) के प्रकांड विद्वान ज्योतिषी हैं।',
        'नीचे ऑफलाइन तात्कालिक प्रश्न कुंडली की सटीक गणना दी गई है (इन ग्रह/लग्न मानों को बिल्कुल न बदलें):',
        '- जातक का प्रश्न: "' + qText + '"',
        '- प्रश्न श्रेणी: ' + ((res && res.category && res.category.label) || state.category),
        '- प्रश्न अंक पद्धति: 1-' + state.numberMode + (state.prashnaNumber ? (' | चुना गया अंक: ' + state.prashnaNumber) : ''),
        '- समय व स्थान: ' + state.date + ' ' + state.time + ' | ' + ((state.city && (state.city.hi || state.city.name)) || ''),
        '- प्रश्न लग्न: ' + ((res && res.prashnaLagna && res.prashnaLagna.signHi) || '') + ' (लग्नेश: ' + ((res && res.prashnaLagna && res.prashnaLagna.signLordHi) || '') + ', ' + ((res && res.prashnaLagna && res.prashnaLagna.modality) || '') + ')',
        '- कार्य भाव: ' + ((res && res.karyaBhava && res.karyaBhava.house) || '') + 'वाँ भाव — ' + ((res && res.karyaBhava && res.karyaBhava.signHi) || '') + ' (कार्येश: ' + ((res && res.karyaBhava && res.karyaBhava.lordHi) || '') + ')',
        '- चन्द्र स्थिति: ' + ((res && res.moon && res.moon.signHi) || '') + ' (' + ((res && res.moon && res.moon.house) || '') + 'वाँ भाव, नक्षत्र: ' + ((res && res.moon && res.moon.nakshatraHi) || '') + ', बल: ' + ((res && res.moon && res.moon.status) || '') + ')',
        '- पंचांग: ' + ((res && res.panchang && res.panchang.varaHi) || '') + ', ' + ((res && res.panchang && res.panchang.tithiHi) || ''),
        '- ताजिक/इत्थसाल योग: ' + (yogasTxt || 'सामान्य योग'),
        '',
        'निर्देश — शुद्ध हिंदी में 4 स्पष्ट भागों में उत्तर दें:',
        '1) **स्पष्ट निष्कर्ष (हाँ / ना / शर्तों के साथ + संभावित समय)**',
        '2) **शास्त्रीय ग्रंथ सूत्र प्रमाण:** प्रश्न मार्ग, प्रश्न तंत्र (नीलकंठ) या ताजिक नीलकंठी के किस नियम (लग्नेश-कार्येश इत्थशाल/ईसराफ, चन्द्र बल, चर/स्थिर/द्विस्वभाव लग्न) से यह उत्तर निकला।',
        '3) **व्यावहारिक सावधानी व संकेत**',
        '4) **2–3 सरल सात्विक प्रश्न उपाय**'
      ].join('\n');

      var aiRes = await gem.callGeminiApi([{ text: prompt }]);
      state.aiLoading = false;
      if (aiRes && aiRes.ok) {
        state.aiAnswer = aiRes.text;
        state.toast = '✅ शास्त्रीय AI प्रश्न उत्तर तैयार है (PDF में भी सेव कर सकते हैं)।';
      } else {
        state.toast = (aiRes && aiRes.messageHi) || '⚠️ AI उत्तर प्राप्त नहीं हो सका — Settings में Gemini API Key जांचें।';
      }
      render();
    }

    async function runCalculation() {
      syncQuestionFromDom();
      state.loading = true;
      state.toast = '';
      render();
      try {
        var chart = await computeChartForPrashna({
          date: state.date,
          time: state.time,
          lat: state.city.lat,
          lon: state.city.lon,
          tz: state.city.tz
        });
        state.result = evaluatePrashna(state, chart);
      } catch (_err) {
        state.toast = 'गणना में समस्या आई, कृपया दिनांक/स्थान जांचें।';
      }
      state.loading = false;
      render();
    }

    async function handlePdfExport() {
      if (!state.result) return;
      var html = buildPrashnaReportHtml(state, state.result, currentCtx);
      var fileName = 'TSJ90_Prashna_' + state.date + '.pdf';
      var api = (currentCtx && currentCtx.api) || (root && root.astroAPI);
      try {
        if (root && root.TsjPdfSaver && typeof root.TsjPdfSaver.saveHtmlAsPdf === 'function') {
          var pdfRes = await root.TsjPdfSaver.saveHtmlAsPdf({ html: html, fileName: fileName, defaultFileName: fileName, title: 'प्रश्न कुंडली रिपोर्ट' });
          state.toast = (pdfRes && pdfRes.ok === false) ? 'PDF सेव करने में त्रुटि आई।' : '✅ प्रश्न रिपोर्ट PDF तैयार है।';
        } else if (api && typeof api.generateReportPdf === 'function') {
          var apiRes = await api.generateReportPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          state.toast = (apiRes && apiRes.ok === false) ? '⚠️ PDF सेव नहीं हो सकी — "प्रिंट / Save as PDF" चुनें।' : '✅ प्रश्न रिपोर्ट PDF तैयार है।';
        } else {
          state.toast = 'PDF सेवा उपलब्ध नहीं है।';
        }
      } catch (_err) {
        state.toast = 'PDF सेव करने में त्रुटि आई।';
      }
      render();
    }

    function handleDocumentClick(ev) {
      if (!mounted || !state.showCityDropdown) return;
      var target = ev && ev.target;
      var cityWrap = container.querySelector('.tsj-pr-city-wrap');
      if (cityWrap && target && cityWrap.contains(target)) return;
      state.showCityDropdown = false;
      render();
    }

    function handleClick(ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-pr-action]') : null;
      if (!btn || !container.contains(btn)) {
        var cityWrap = container.querySelector('.tsj-pr-city-wrap');
        if (state.showCityDropdown && (!cityWrap || !ev.target || !cityWrap.contains(ev.target))) {
          state.showCityDropdown = false;
          render();
        }
        return;
      }
      syncQuestionFromDom();
      var action = btn.getAttribute('data-pr-action');
      state.toast = '';

      if (action === 'select-cat') {
        state.category = btn.getAttribute('data-cat') || 'vyapar';
        render();
      } else if (action === 'set-mode') {
        state.numberMode = btn.getAttribute('data-mode') === '249' ? '249' : '108';
        var maxN = state.numberMode === '249' ? 249 : 108;
        var curN = parseInt(state.prashnaNumber, 10);
        if (Number.isFinite(curN) && curN > maxN) state.prashnaNumber = String(((curN - 1) % maxN) + 1);
        render();
      } else if (action === 'random-num') {
        var maxR = state.numberMode === '249' ? 249 : 108;
        state.prashnaNumber = String(Math.floor(Math.random() * maxR) + 1);
        render();
      } else if (action === 'now-time') {
        state.date = getCurrentLocalDateStr();
        state.time = getCurrentLocalTimeStr();
        render();
      } else if (action === 'pick-city') {
        var idx = parseInt(btn.getAttribute('data-idx'), 10);
        var chosen = state.cityResults[idx];
        if (chosen) {
          state.city = chosen;
          state.cityQuery = chosen.hi || chosen.name;
          state.showCityDropdown = false;
        }
        render();
      } else if (action === 'calculate') {
        runCalculation();
      } else if (action === 'ask-ai-prashna') {
        runAiPrashnaAnswer();
      } else if (action === 'export-pdf') {
        handlePdfExport();
      } else if (action === 'whatsapp') {
        if (!state.result) return;
        var txt = buildPrashnaWhatsAppText(state, state.result);
        var url = 'https://wa.me/?text=' + encodeURIComponent(txt);
        if (root && typeof root.open === 'function') {
          try { root.open(url, '_blank'); } catch (_e) {}
        }
        state.toast = '📲 WhatsApp शेयर लिंक तैयार है।';
        render();
      }
    }

    function handleInput(ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-pr-input]') : null;
      if (!el || !container.contains(el)) return;
      var field = el.getAttribute('data-pr-input');
      if (field === 'question') {
        state.question = el.value;
      } else if (field === 'prashnaNumber') {
        state.prashnaNumber = el.value;
      } else if (field === 'date') {
        state.date = el.value;
      } else if (field === 'time') {
        state.time = el.value;
      } else if (field === 'cityQuery') {
        state.cityQuery = el.value;
        if (citySearchTimer) clearTimeout(citySearchTimer);
        citySearchTimer = setTimeout(function () {
          searchCitiesSyncOrAsync(state.cityQuery, currentCtx).then(function (hits) {
            if (!mounted) return;
            state.cityResults = hits || [];
            state.showCityDropdown = state.cityResults.length > 0;
            var activeEl = typeof document !== 'undefined' ? document.activeElement : null;
            var wasFocused = activeEl && activeEl.getAttribute && activeEl.getAttribute('data-pr-input') === 'cityQuery' && container.contains(activeEl);
            var selPos = wasFocused && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;
            render();
            if (wasFocused) {
              var nextCityInput = container.querySelector('[data-pr-input="cityQuery"]');
              if (nextCityInput && typeof nextCityInput.focus === 'function') {
                nextCityInput.focus();
                if (selPos !== null && typeof nextCityInput.setSelectionRange === 'function') {
                  try { nextCityInput.setSelectionRange(selPos, selPos); } catch (_eSel) {}
                }
              }
            }
          });
        }, 120);
      }
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('input', handleInput);
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('click', handleDocumentClick);
    }

    function destroy() {
      mounted = false;
      if (citySearchTimer) clearTimeout(citySearchTimer);
      container.removeEventListener('click', handleClick);
      container.removeEventListener('input', handleInput);
      if (typeof document !== 'undefined' && document.removeEventListener) {
        document.removeEventListener('click', handleDocumentClick);
      }
      if (container.__tsjPrashnaCleanup === destroy) {
        delete container.__tsjPrashnaCleanup;
      }
    }
    container.__tsjPrashnaCleanup = destroy;

    render();
    runCalculation();

    return {
      destroy: destroy,
      getState: function () { return Object.assign({}, state); },
      updateContext: function (nextCtx) {
        currentCtx = nextCtx || {};
        render();
      }
    };
  }

  return {
    VERSION: VERSION,
    PRASHNA_CATEGORIES: PRASHNA_CATEGORIES,
    RASHIS: RASHIS,
    mapPrashnaNumber: mapPrashnaNumber,
    evaluatePrashna: evaluatePrashna,
    buildPrashnaReportHtml: buildPrashnaReportHtml,
    getPrashnaStyles: getPrashnaStyles,
    mountPrashnaPage: mountPrashnaPage
  };
}));
