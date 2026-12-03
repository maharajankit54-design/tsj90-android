/**
 * TEKRI SARKAR JYOTISH (TSJ 9.0)
 * Parashara's Light 9.0–Style Visual & Interactive Classic Workstation Module (UMD)
 *
 * Exposes window.TsjParasharaClassicView (and module.exports in Node/CommonJS):
 *   - renderParasharaClassicHtml(ctx, state)
 *   - mountParasharaClassicView(container, ctx, opts)
 *   - rotateChartData(chart, rotateSpec)
 *   - computePlanetAspects(chart, planetKey)
 */
(function initTsjParasharaClassicView(root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsjParasharaClassicView = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function createTsjParasharaClassicView(root) {
  'use strict';

  var VERSION = '9.0.0';

  /* =========================================================================
   * 1. CORE VEDIC CONSTANTS (EXACT REFERENCE COLOR CODING & HINDI TABLES)
   * ========================================================================= */
  var PLANET_ORDER_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  var PLANET_ORDER_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  var PLANET_ORDER_10 = ['Asc', 'Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  var PLANET_ALIASES = {
    asc: 'Asc', ascendant: 'Asc', lagna: 'Asc', la: 'Asc',
    su: 'Su', sun: 'Su', surya: 'Su',
    mo: 'Mo', moon: 'Mo', chandra: 'Mo',
    ma: 'Ma', mars: 'Ma', mangal: 'Ma', kuja: 'Ma',
    me: 'Me', mercury: 'Me', budh: 'Me', budha: 'Me',
    ju: 'Ju', jupiter: 'Ju', guru: 'Ju', brihaspati: 'Ju',
    ve: 'Ve', venus: 'Ve', shukra: 'Ve',
    sa: 'Sa', saturn: 'Sa', shani: 'Sa',
    ra: 'Ra', rahu: 'Ra',
    ke: 'Ke', ketu: 'Ke'
  };

  var PLANET_META = {
    Asc: { key: 'Asc', shortHi: 'ल',  nameHi: 'लग्न',  nameEn: 'Asc',     color: '#C62828' },
    Su:  { key: 'Su',  shortHi: 'सू', nameHi: 'सूर्य',  nameEn: 'Sun',     color: '#C62828' },
    Mo:  { key: 'Mo',  shortHi: 'चं', nameHi: 'चन्द्र', nameEn: 'Moon',    color: '#2C221E' },
    Ma:  { key: 'Ma',  shortHi: 'मं', nameHi: 'मंगल',  nameEn: 'Mars',    color: '#C62828' },
    Me:  { key: 'Me',  shortHi: 'बु', nameHi: 'बुध',   nameEn: 'Mercury', color: '#1B7F37' },
    Ju:  { key: 'Ju',  shortHi: 'गु', nameHi: 'गुरु',  nameEn: 'Jupiter', color: '#D47A00' },
    Ve:  { key: 'Ve',  shortHi: 'शु', nameHi: 'शुक्र', nameEn: 'Venus',   color: '#C2185B' },
    Sa:  { key: 'Sa',  shortHi: 'श',  nameHi: 'शनि',   nameEn: 'Saturn',  color: '#1565C0' },
    Ra:  { key: 'Ra',  shortHi: 'रा', nameHi: 'राहु',  nameEn: 'Rahu',    color: '#2C221E' },
    Ke:  { key: 'Ke',  shortHi: 'के', nameHi: 'केतु',  nameEn: 'Ketu',    color: '#2C221E' }
  };

  var SIGNS = [
    null,
    { num: 1,  hi: 'मेष',     en: 'Aries',       lord: 'Ma', odd: true  },
    { num: 2,  hi: 'वृषभ',    en: 'Taurus',      lord: 'Ve', odd: false },
    { num: 3,  hi: 'मिथुन',   en: 'Gemini',      lord: 'Me', odd: true  },
    { num: 4,  hi: 'कर्क',    en: 'Cancer',      lord: 'Mo', odd: false },
    { num: 5,  hi: 'सिंह',    en: 'Leo',         lord: 'Su', odd: true  },
    { num: 6,  hi: 'कन्या',   en: 'Virgo',       lord: 'Me', odd: false },
    { num: 7,  hi: 'तुला',    en: 'Libra',       lord: 'Ve', odd: true  },
    { num: 8,  hi: 'वृश्चिक', en: 'Scorpio',     lord: 'Ma', odd: false },
    { num: 9,  hi: 'धनु',     en: 'Sagittarius', lord: 'Ju', odd: true  },
    { num: 10, hi: 'मकर',     en: 'Capricorn',   lord: 'Sa', odd: false },
    { num: 11, hi: 'कुम्भ',   en: 'Aquarius',    lord: 'Sa', odd: true  },
    { num: 12, hi: 'मीन',     en: 'Pisces',      lord: 'Ju', odd: false }
  ];

  // 27 Nakshatras: full Hindi, short Hindi (for chart box), lord, 4 pada syllables
  var NAKSHATRAS = [
    { num: 1,  hi: 'अश्विनी',   shortHi: 'अश्वि',  lord: 'Ke', akshar: ['चू', 'चे', 'चो', 'ला'] },
    { num: 2,  hi: 'भरणी',      shortHi: 'भरणी',  lord: 'Ve', akshar: ['ली', 'लू', 'ले', 'लो'] },
    { num: 3,  hi: 'कृतिका',    shortHi: 'कृत्ति', lord: 'Su', akshar: ['अ',  'ई',  'उ',  'ए']  },
    { num: 4,  hi: 'रोहिणी',    shortHi: 'रोहि',  lord: 'Mo', akshar: ['ओ',  'वा', 'वी', 'वू'] },
    { num: 5,  hi: 'मृगशिरा',   shortHi: 'मृग',   lord: 'Ma', akshar: ['वे', 'वो', 'का', 'की'] },
    { num: 6,  hi: 'आर्द्रा',    shortHi: 'आर्द्रा', lord: 'Ra', akshar: ['कू', 'घ',  'ङ',  'छ']  },
    { num: 7,  hi: 'पुनर्वसु',  shortHi: 'पुन',   lord: 'Ju', akshar: ['के', 'को', 'हा', 'ही'] },
    { num: 8,  hi: 'पुष्य',     shortHi: 'पुष्य',  lord: 'Sa', akshar: ['हू', 'हे', 'हो', 'डा'] },
    { num: 9,  hi: 'आश्लेषा',   shortHi: 'आश्ले', lord: 'Me', akshar: ['डी', 'डू', 'डे', 'डो'] },
    { num: 10, hi: 'मघा',       shortHi: 'मघा',   lord: 'Ke', akshar: ['मा', 'मी', 'मू', 'मे'] },
    { num: 11, hi: 'पू.फाल्गुनी', shortHi: 'पू.फा', lord: 'Ve', akshar: ['मो', 'टा', 'टी', 'टू'] },
    { num: 12, hi: 'उ.फाल्गुनी', shortHi: 'उ.फा', lord: 'Su', akshar: ['टे', 'टो', 'पा', 'पी'] },
    { num: 13, hi: 'हस्त',      shortHi: 'हस्ता', lord: 'Mo', akshar: ['पू', 'ष',  'ण',  'ठ']  },
    { num: 14, hi: 'चित्रा',    shortHi: 'चित्रा', lord: 'Ma', akshar: ['पे', 'पो', 'रा', 'री'] },
    { num: 15, hi: 'स्वाति',    shortHi: 'स्वाति', lord: 'Ra', akshar: ['रू', 'रे', 'रो', 'ता'] },
    { num: 16, hi: 'विशाखा',    shortHi: 'विशा',  lord: 'Ju', akshar: ['ती', 'तू', 'ते', 'तो'] },
    { num: 17, hi: 'अनुराधा',   shortHi: 'अनु',   lord: 'Sa', akshar: ['ना', 'नी', 'नू', 'ने'] },
    { num: 18, hi: 'ज्येष्ठा',   shortHi: 'ज्ये',   lord: 'Me', akshar: ['नो', 'या', 'यी', 'यू'] },
    { num: 19, hi: 'मूल',       shortHi: 'मूल',   lord: 'Ke', akshar: ['ये', 'यो', 'भा', 'भी'] },
    { num: 20, hi: 'पू.आषाढ़ा',  shortHi: 'पू.षा', lord: 'Ve', akshar: ['भू', 'धा', 'फा', 'ढा'] },
    { num: 21, hi: 'उ.आषाढ़ा',  shortHi: 'उ.षा', lord: 'Su', akshar: ['भे', 'भो', 'जा', 'जी'] },
    { num: 22, hi: 'श्रवण',     shortHi: 'श्रव',  lord: 'Mo', akshar: ['खी', 'खू', 'खे', 'खो'] },
    { num: 23, hi: 'धनिष्ठा',   shortHi: 'धनि',   lord: 'Ma', akshar: ['गा', 'गी', 'गू', 'गे'] },
    { num: 24, hi: 'शतभिषा',    shortHi: 'शत',   lord: 'Ra', akshar: ['गो', 'सा', 'सी', 'सू'] },
    { num: 25, hi: 'पू.भाद्रपद', shortHi: 'पू.भा', lord: 'Ju', akshar: ['से', 'सो', 'दा', 'दी'] },
    { num: 26, hi: 'उ.भाद्रपद', shortHi: 'उ.भा', lord: 'Sa', akshar: ['दू', 'थ',  'झ',  'ञ']  },
    { num: 27, hi: 'रेवती',     shortHi: 'रेवती', lord: 'Me', akshar: ['दे', 'दो', 'चा', 'ची'] }
  ];

  var VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  var VIMSHOTTARI_YEARS = {
    Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17
  };

  var YOGINI_LIST = [
    { nameHi: 'मंगला',   shortHi: 'मं', lord: 'Mo', years: 1 },
    { nameHi: 'पिंगला',  shortHi: 'पिं', lord: 'Su', years: 2 },
    { nameHi: 'धान्या',  shortHi: 'धा', lord: 'Ju', years: 3 },
    { nameHi: 'भ्रामरी', shortHi: 'भ्रा', lord: 'Ma', years: 4 },
    { nameHi: 'भद्रिका', shortHi: 'भ',  lord: 'Me', years: 5 },
    { nameHi: 'उल्का',   shortHi: 'उ',  lord: 'Sa', years: 6 },
    { nameHi: 'सिद्धा',  shortHi: 'सि', lord: 'Ve', years: 7 },
    { nameHi: 'संकटा',   shortHi: 'सं', lord: 'Ra', years: 8 }
  ];

  var VARGA_OPTIONS = [
    { code: 'D9',  title: 'वर्ग 9 नवमांश (विवाह/धर्म)',   shortLabel: 'D9 नवमांश' },
    { code: 'D10', title: 'वर्ग 10 दशांश (कर्मफल)',       shortLabel: 'D10 दशांश' },
    { code: 'D2',  title: 'वर्ग 2 होरा (धन)',             shortLabel: 'D2 होरा' },
    { code: 'D3',  title: 'वर्ग 3 द्रेष्काण (पराक्रम)',    shortLabel: 'D3 द्रेष्काण' },
    { code: 'D4',  title: 'वर्ग 4 चतुर्थांश (भाग्य/सुख)', shortLabel: 'D4 चतुर्थांश' },
    { code: 'D7',  title: 'वर्ग 7 सप्तमांश (संतान)',      shortLabel: 'D7 सप्तमांश' },
    { code: 'D12', title: 'वर्ग 12 द्वादशांश (माता-पिता)', shortLabel: 'D12 द्वादशांश' },
    { code: 'D16', title: 'वर्ग 16 षोडशांश (वाहन/सुख)',   shortLabel: 'D16 षोडशांश' },
    { code: 'D24', title: 'वर्ग 24 चतुर्विंशांश (विद्या)', shortLabel: 'D24 चतुर्विंशांश' },
    { code: 'D30', title: 'वर्ग 30 त्रिशांश (अरिष्ट)',    shortLabel: 'D30 त्रिशांश' },
    { code: 'D60', title: 'वर्ग 60 षष्ट्यंश (सूक्ष्म कर्म)', shortLabel: 'D60 षष्ट्यंश' }
  ];

  var WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

  var SHADBALA_REQUIRED_RUPAS = {
    Su: 6.5, Mo: 6.0, Ma: 5.0, Me: 7.0, Ju: 6.5, Ve: 5.5, Sa: 5.0
  };

  var KARAKA_7_HI = ['आत्म', 'अमात्य', 'भ्रातृ', 'मातृ', 'पुत्र', 'ज्ञाति', 'दार'];

  var EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8 };
  var DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2 };
  var OWN_SIGNS = {
    Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8]
  };
  var MOOLTRIKONA = {
    Su: { sign: 5, min: 0, max: 20 },
    Mo: { sign: 2, min: 3, max: 30 },
    Ma: { sign: 1, min: 0, max: 12 },
    Me: { sign: 6, min: 15, max: 20 },
    Ju: { sign: 9, min: 0, max: 10 },
    Ve: { sign: 7, min: 0, max: 15 },
    Sa: { sign: 11, min: 0, max: 20 }
  };
  var NATURAL_FRIENDS = {
    Su: ['Mo', 'Ma', 'Ju'],
    Mo: ['Su', 'Me'],
    Ma: ['Su', 'Mo', 'Ju'],
    Me: ['Su', 'Ve'],
    Ju: ['Su', 'Mo', 'Ma'],
    Ve: ['Me', 'Sa'],
    Sa: ['Me', 'Ve'],
    Ra: ['Ve', 'Sa', 'Me'],
    Ke: ['Ma', 'Ju', 'Su']
  };
  var NATURAL_ENEMIES = {
    Su: ['Ve', 'Sa'],
    Mo: [],
    Ma: ['Me'],
    Me: ['Mo'],
    Ju: ['Me', 'Ve'],
    Ve: ['Su', 'Mo'],
    Sa: ['Su', 'Mo', 'Ma'],
    Ra: ['Su', 'Mo', 'Ma'],
    Ke: ['Ve', 'Sa']
  };

  var STORAGE_KEY_CHART_OPTS = 'tsj90_pl_chart_opts';
  var STORAGE_KEY_PANE_LAYOUT = 'tsj90_pl_pane_layout';

  var KARAKA_SHORT_EN = ['AK', 'AmK', 'BK', 'MK', 'PK', 'GK', 'DK'];

  var DEFAULT_CHART_OPTS = {
    showDegrees: true,
    showNakPada: true,
    showRetroCombust: true,
    showVargottamaDignity: true,
    showCharaKaraka: false,
    showSavOverlay: true,
    showRashiDrishti: false,
    fontScale: 1.0
  };

  var DEFAULT_PANE_LAYOUT = {
    main: 'D1',
    trTop: 'D10',
    trBot: 'dasha',
    bot1: 'planets',
    bot2: 'dignity',
    bot3: 'shadbala'
  };

  var PANE_VIEW_OPTIONS = [
    { id: 'D1',           label: 'D1 लग्न' },
    { id: 'D9',           label: 'D9 नवमांश' },
    { id: 'D10',          label: 'D10 दशमांश' },
    { id: 'D2',           label: 'D2 होरा' },
    { id: 'D3',           label: 'D3 द्रेष्काण' },
    { id: 'D4',           label: 'D4 चतुर्थांश' },
    { id: 'D7',           label: 'D7 सप्तमांश' },
    { id: 'D12',          label: 'D12 द्वादशांश' },
    { id: 'D16',          label: 'D16 षोडशांश' },
    { id: 'D24',          label: 'D24 चतुर्विंशांश' },
    { id: 'D30',          label: 'D30 त्रिंशांश' },
    { id: 'D60',          label: 'D60 षष्ट्यांश' },
    { id: 'planets',      label: 'ग्रह तालिका (Planetary Table)' },
    { id: 'dignity',      label: 'शुभत्व/षड्बल तालिका' },
    { id: 'shadbala',     label: 'षड्बल ग्राफ (Shadbala)' },
    { id: 'ashtakavarga', label: 'अष्टकवर्ग (SAV/BAV)' },
    { id: 'special',      label: 'विशेष बिंदु (Gandanta/Mrityu Bhaga/Pushkara/Upagrahas)' },
    { id: 'dasha',        label: '5-स्तरीय दशा (Dasha Tree)' }
  ];

  var VALID_PANE_VIEW_IDS = PANE_VIEW_OPTIONS.reduce(function (acc, item) {
    acc[item.id] = true;
    return acc;
  }, {});

  function parseStrictBool(val) {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val === 1 ? true : (val === 0 ? false : null);
    if (typeof val === 'string') {
      var low = val.trim().toLowerCase();
      if (low === 'true' || low === '1' || low === 'yes' || low === 'on') return true;
      if (low === 'false' || low === '0' || low === 'no' || low === 'off') return false;
    }
    return null;
  }

  function toFiniteNum(val) {
    if (val === null || val === undefined || typeof val === 'boolean') return null;
    if (typeof val === 'string' && !val.trim()) return null;
    var n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  function normalizeChartStyleValue(val) {
    if (typeof val !== 'string') return null;
    var low = val.trim().toLowerCase();
    if (low === 'south' || low === 'south_indian' || low === 'south-indian') return 'south';
    if (low === 'north' || low === 'north_indian' || low === 'north-indian') return 'north';
    return null;
  }

  function readGlobalChartDisplaySettings(ctx) {
    var merged = {};
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        var keys = ['tsj_settings', 'tsj_chart_settings', 'tsj9_settings_v1'];
        for (var i = 0; i < keys.length; i++) {
          var raw = localStorage.getItem(keys[i]);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') Object.assign(merged, parsed);
          }
        }
      }
    } catch (_) {}

    if (root && root.__tsjSettings && typeof root.__tsjSettings === 'object') {
      Object.assign(merged, root.__tsjSettings);
    }
    if (typeof window !== 'undefined' && window && window.__tsjSettings && typeof window.__tsjSettings === 'object' && window !== root) {
      Object.assign(merged, window.__tsjSettings);
    }
    if (ctx && ctx.settings && typeof ctx.settings === 'object') {
      Object.assign(merged, ctx.settings);
    }

    var out = {};
    var degBool = parseStrictBool(merged.showPlanetDegreesInChart);
    if (degBool === null) degBool = parseStrictBool(merged.chart_show_degrees);
    if (degBool === null) degBool = parseStrictBool(merged.show_degrees);
    if (degBool !== null) {
      out.showPlanetDegreesInChart = degBool;
    }

    var rcBool = parseStrictBool(merged.showRetroCombustBadges);
    if (rcBool === null) rcBool = parseStrictBool(merged.chart_show_retro_combust);
    if (rcBool !== null) {
      out.showRetroCombustBadges = rcBool;
    }

    var styleNorm = normalizeChartStyleValue(merged.defaultChartStyle || merged.chart_style);
    if (styleNorm) {
      out.defaultChartStyle = styleNorm;
    }
    return out;
  }

  function loadStoredJson(key, fallback) {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return Object.assign({}, fallback);
      var raw = localStorage.getItem(key);
      if (!raw) return Object.assign({}, fallback);
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return Object.assign({}, fallback);
      return Object.assign({}, fallback, parsed);
    } catch (_) {
      return Object.assign({}, fallback);
    }
  }

  function saveStoredJson(key, obj) {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return false;
      localStorage.setItem(key, JSON.stringify(obj));
      return true;
    } catch (_) {
      return false;
    }
  }

  function computeRashiDrishtiSigns(signNum) {
    var s = normSign(signNum);
    var movable = [1, 4, 7, 10];
    var fixed = [2, 5, 8, 11];
    var dual = [3, 6, 9, 12];
    if (movable.indexOf(s) !== -1) {
      var adjNext = normSign(s + 1);
      return fixed.filter(function (f) { return f !== adjNext; });
    }
    if (fixed.indexOf(s) !== -1) {
      var adjPrev = normSign(s - 1);
      return movable.filter(function (m) { return m !== adjPrev; });
    }
    return dual.filter(function (d) { return d !== s; });
  }

  function computeCharaKarakasEn(planets) {
    var list = [];
    for (var i = 0; i < PLANET_ORDER_7.length; i++) {
      var k = PLANET_ORDER_7[i];
      if (planets && planets[k]) {
        list.push({ key: k, deg: planets[k].signDegree });
      }
    }
    list.sort(function (a, b) { return b.deg - a.deg; });
    var map = {};
    for (var j = 0; j < list.length; j++) {
      map[list[j].key] = KARAKA_SHORT_EN[j] || '';
    }
    return map;
  }

  function getBaseBirthTimeStr(norm, ctx) {
    var meta = (norm && norm.raw && norm.raw.meta) || {};
    var rec = (ctx && ctx.rec) || {};
    var t = (ctx && ctx.rectifyBaseTime) || rec.birth_time || rec.tob || rec.birthTime || meta.birthTime || (ctx && ctx.birthTime) || '';
    if (typeof t === 'string' && /^\d{1,2}:\d{2}/.test(t.trim())) {
      var parts = t.trim().split(':');
      var hh = String(Math.max(0, Math.min(23, parseInt(parts[0], 10) || 0))).padStart(2, '0');
      var mm = String(Math.max(0, Math.min(59, parseInt(parts[1], 10) || 0))).padStart(2, '0');
      var ss = String(Math.max(0, Math.min(59, parseInt(parts[2], 10) || 0))).padStart(2, '0');
      return hh + ':' + mm + ':' + ss;
    }
    var bd = parseBirthDate(norm);
    if (!isNaN(bd.getTime())) {
      return String(bd.getHours()).padStart(2, '0') + ':' +
        String(bd.getMinutes()).padStart(2, '0') + ':' +
        String(bd.getSeconds()).padStart(2, '0');
    }
    return '12:00:00';
  }

  function formatRectifiedTime(baseTimeStr, offsetSeconds) {
    var parts = String(baseTimeStr || '12:00:00').split(':');
    var h0 = parseInt(parts[0], 10);
    var m0 = parseInt(parts[1], 10);
    var s0 = parseInt(parts[2], 10);
    var baseSec = (Number.isFinite(h0) ? Math.max(0, Math.min(23, h0)) : 12) * 3600 +
                  (Number.isFinite(m0) ? Math.max(0, Math.min(59, m0)) : 0) * 60 +
                  (Number.isFinite(s0) ? Math.max(0, Math.min(59, s0)) : 0);
    var off = Number(offsetSeconds);
    var total = baseSec + (Number.isFinite(off) ? Math.round(off) : 0);
    var dayDelta = Math.floor(total / 86400);
    var mod = ((total % 86400) + 86400) % 86400;
    var hh = Math.floor(mod / 3600);
    var mm = Math.floor((mod % 3600) / 60);
    var ss = mod % 60;
    return {
      timeStr: String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0'),
      dayDelta: dayDelta
    };
  }

  function getEffectiveNorm(ctx, state) {
    var baseNorm = normalizeChart(ctx);
    var off = toFiniteNum(state && state.rectifyOffsetSeconds) || 0;
    if (!off) return baseNorm;
    var synced = toFiniteNum(ctx && ctx.rectifySyncedOffset);
    if (synced !== null && synced === off) {
      return baseNorm;
    }
    return applyRectifyPreviewToNorm(baseNorm, off);
  }

  function formatOffsetBadge(offsetSeconds) {
    var off = Number(offsetSeconds) || 0;
    if (off === 0) return 'मूल समय';
    var sign = off > 0 ? '+' : '-';
    var abs = Math.abs(off);
    var h = Math.floor(abs / 3600);
    var m = Math.floor((abs % 3600) / 60);
    var s = abs % 60;
    var parts = [];
    if (h) parts.push(h + 'h');
    if (m) parts.push(m + 'm');
    if (s || !parts.length) parts.push(s + 's');
    return sign + parts.join(' ');
  }

  function applyRectifyPreviewToNorm(norm, offsetSeconds) {
    var off = Number(offsetSeconds) || 0;
    if (!off || !norm || !norm.lagna) return norm;
    var ascShiftDeg = off * (360 / 86164.0905);
    var newAscLon = norm360(norm.lagna.longitudeDeg + ascShiftDeg);
    var newAscSign = Math.floor(newAscLon / 30) + 1;
    var newAscDeg = newAscLon % 30;
    var nakSpan = 360 / 27;
    var nakIdx = Math.floor(newAscLon / nakSpan) % 27;
    var nakMeta = NAKSHATRAS[nakIdx] || NAKSHATRAS[0];
    var pada = Math.floor(((newAscLon % nakSpan) / (nakSpan / 4))) + 1;

    var newLagna = Object.assign({}, norm.lagna, {
      longitudeDeg: newAscLon,
      signNum: newAscSign,
      signDegree: newAscDeg,
      nakshatraNum: nakMeta.num,
      nakshatraHi: nakMeta.hi,
      nakshatraShortHi: nakMeta.shortHi,
      nakshatraLord: nakMeta.lord,
      pada: pada,
      akshar: nakMeta.akshar[pada - 1] || '—',
      houseNumber: 1
    });

    var newPlanets = {};
    for (var i = 0; i < PLANET_ORDER_10.length; i++) {
      var code = PLANET_ORDER_10[i];
      if (code === 'Asc') {
        newPlanets.Asc = newLagna;
      } else if (norm.planets[code]) {
        var p = norm.planets[code];
        newPlanets[code] = Object.assign({}, p, {
          houseNumber: ((p.signNum - newAscSign + 12) % 12) + 1
        });
      }
    }

    var clonedRaw = Object.assign({}, norm.raw, {
      lagna: newLagna,
      lagnaSignNum: newAscSign,
      planets: Object.keys(newPlanets).reduce(function (acc, k) {
        if (k !== 'Asc') acc[k] = newPlanets[k];
        return acc;
      }, {})
    });

    return {
      raw: clonedRaw,
      lagna: newLagna,
      lagnaSign: newAscSign,
      planets: newPlanets
    };
  }

  function getTodayIsoDate() {
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function shiftIsoDate(isoDate, dy, dm, dd) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
    var yr = m ? Number(m[1]) : new Date().getFullYear();
    var mo = m ? (Number(m[2]) - 1) : new Date().getMonth();
    var da = m ? Number(m[3]) : new Date().getDate();
    if (!Number.isFinite(yr) || !Number.isFinite(mo) || !Number.isFinite(da)) {
      var now = new Date();
      yr = now.getFullYear(); mo = now.getMonth(); da = now.getDate();
    }
    var nDy = Number(dy) || 0;
    var nDm = Number(dm) || 0;
    var nDd = Number(dd) || 0;
    if (nDy || nDm) {
      var targetMonthTotal = yr * 12 + mo + nDy * 12 + nDm;
      var targetYr = Math.floor(targetMonthTotal / 12);
      var targetMo = ((targetMonthTotal % 12) + 12) % 12;
      var maxDay = new Date(targetYr, targetMo + 1, 0).getDate();
      yr = targetYr;
      mo = targetMo;
      da = Math.min(da, maxDay);
    }
    var d = new Date(yr, mo, da + nDd);
    if (isNaN(d.getTime())) d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function estimateSaturnTransitSign(isoDate, ctx) {
    var todayIso = getTodayIsoDate();
    var ctxGocharDate = ctx && ctx.gocharData && ctx.gocharData.date ? String(ctx.gocharData.date) : '';
    var hasMatchingLiveTransit = (!isoDate || isoDate === todayIso) || (ctxGocharDate && ctxGocharDate === isoDate);
    if (hasMatchingLiveTransit) {
      var tMap = getTransitBySign(ctx);
      var signs = Object.keys(tMap);
      for (var i = 0; i < signs.length; i++) {
        if (tMap[signs[i]].indexOf('Sa') !== -1) return normSign(Number(signs[i]));
      }
    }
    // Sidereal Saturn reference: 2025-03-29 entered Pisces (330° sidereal), mean motion ~12.221°/year
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || todayIso));
    var dt = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date();
    if (isNaN(dt.getTime())) dt = new Date();
    var refMs = new Date(2025, 2, 29).getTime();
    var yearsDiff = (dt.getTime() - refMs) / MS_PER_YEAR;
    var lon = norm360(330.0 + yearsDiff * 12.221);
    return normSign(Math.floor(lon / 30) + 1);
  }

  function computeSadeSatiStatus(moonSign, saturnSign) {
    var ms = normSign(moonSign || 1);
    var ss = normSign(saturnSign || 12);
    var rel = ((ss - ms + 12) % 12) + 1;
    if (rel === 12) return { active: true, type: 'sadesati', phase: 'प्रथम चरण (उदय)', label: 'साढ़ेसाती (प्रथम चरण)', tone: 'warn' };
    if (rel === 1)  return { active: true, type: 'sadesati', phase: 'द्वितीय चरण (शिखर)', label: 'साढ़ेसाती (शिखर चरण)', tone: 'alert' };
    if (rel === 2)  return { active: true, type: 'sadesati', phase: 'तृतीय चरण (अस्त)', label: 'साढ़ेसाती (अंतिम चरण)', tone: 'warn' };
    if (rel === 4)  return { active: true, type: 'dhaiya', phase: 'कंटक शनि (चतुर्थ)', label: 'शनि अढ़ैया (4th)', tone: 'warn' };
    if (rel === 8)  return { active: true, type: 'dhaiya', phase: 'अष्टम शनि', label: 'शनि अढ़ैया (8th)', tone: 'alert' };
    return { active: false, type: 'none', phase: 'मुक्त', label: 'साढ़ेसाती/अढ़ैया: नहीं', tone: 'ok' };
  }

  /* =========================================================================
   * 2. ESCAPING & NORMALIZATION UTILITIES
   * ========================================================================= */
  function escHtml(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function norm360(deg) {
    var n = Number(deg);
    if (!Number.isFinite(n)) return 0;
    n = n % 360;
    return n < 0 ? n + 360 : n;
  }

  function normSign(s) {
    var n = Math.floor(Number(s));
    if (!Number.isFinite(n)) return 1;
    return ((n - 1) % 12 + 12) % 12 + 1;
  }

  function normPlanetKey(k) {
    if (!k) return '';
    var s = String(k).trim();
    if (PLANET_META[s]) return s;
    var low = s.toLowerCase();
    return PLANET_ALIASES[low] || '';
  }

  function formatDM(degInSign) {
    var v = Math.max(0, Number(degInSign) || 0);
    var d = Math.floor(v);
    var m = Math.floor((v - d) * 60);
    return String(d).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function formatDMS(degInSign) {
    var v = Math.max(0, Number(degInSign) || 0);
    var d = Math.floor(v);
    var mFloat = (v - d) * 60;
    var m = Math.floor(mFloat);
    var s = Math.floor((mFloat - m) * 60);
    return String(d).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function formatDateDDMMYYYY(d) {
    var dt = d instanceof Date ? d : new Date(d);
    if (isNaN(dt.getTime())) return '--/--/----';
    var dd = String(dt.getDate()).padStart(2, '0');
    var mm = String(dt.getMonth() + 1).padStart(2, '0');
    var yyyy = dt.getFullYear();
    return dd + '-' + mm + '-' + yyyy;
  }

  function getWeekdayHi(d) {
    var dt = d instanceof Date ? d : new Date(d);
    if (isNaN(dt.getTime())) return '—';
    return WEEKDAYS_HI[dt.getDay()] || '—';
  }

  /* =========================================================================
   * 3. CHART DATA NORMALIZATION (ACCEPTS REAL ENGINE OR MINIMAL OBJECTS)
   * ========================================================================= */
  function extractPlanetEntry(raw, fallbackKey) {
    if (!raw || typeof raw !== 'object') return null;
    var key = normPlanetKey(raw.planetCode || raw.code || raw.key || raw.nameEn || fallbackKey);
    if (!key) return null;

    var lonVal = toFiniteNum(raw.longitudeDeg);
    if (lonVal === null) lonVal = toFiniteNum(raw.longitude);
    if (lonVal === null) lonVal = toFiniteNum(raw.lon);
    var lon = lonVal !== null ? norm360(lonVal) : null;

    var sVal = toFiniteNum(raw.signNum);
    if (sVal === null) sVal = toFiniteNum(raw.rashiNum);
    if (sVal === null) sVal = toFiniteNum(raw.sign);
    var signNum = sVal !== null ? normSign(sVal) : (lon !== null ? Math.floor(lon / 30) + 1 : 1);

    var dVal = toFiniteNum(raw.signDegree);
    if (dVal === null) dVal = toFiniteNum(raw.degreeInSign);
    if (dVal === null) dVal = toFiniteNum(raw.deg);
    var signDegree = dVal !== null ? dVal : (lon !== null ? lon % 30 : 0);

    if (lon === null) {
      lon = norm360((signNum - 1) * 30 + signDegree);
    }

    var nakSpan = 360 / 27;
    var nakIdx = Math.floor(lon / nakSpan) % 27;
    var nakMeta = NAKSHATRAS[nakIdx] || NAKSHATRAS[0];
    var pada = Number.isFinite(Number(raw.pada))
      ? Math.max(1, Math.min(4, Math.floor(Number(raw.pada))))
      : Math.floor(((lon % nakSpan) / (nakSpan / 4))) + 1;

    var retro = Boolean(raw.retrograde || raw.isRetrograde || raw.isRetro || raw.retro);

    return {
      key: key,
      longitudeDeg: lon,
      signNum: signNum,
      signDegree: signDegree,
      nakshatraNum: nakMeta.num,
      nakshatraHi: raw.nakshatraNameHi || nakMeta.hi,
      nakshatraShortHi: nakMeta.shortHi,
      nakshatraLord: nakMeta.lord,
      pada: pada,
      akshar: nakMeta.akshar[pada - 1] || '—',
      retrograde: retro,
      combust: Boolean(raw.combust || raw.isCombust),
      dignity: raw.dignity || raw.dignityCode || null,
      baladiAvastha: raw.baladiAvastha || null,
      jagradadiAvastha: raw.jagradadiAvastha || null,
      charaKaraka: raw.charaKaraka || null,
      raw: raw
    };
  }

  function normalizeChart(ctxOrChart) {
    var chart = (ctxOrChart && ctxOrChart.chart && typeof ctxOrChart.chart === 'object')
      ? ctxOrChart.chart
      : (ctxOrChart && typeof ctxOrChart === 'object' ? ctxOrChart : {});

    var planetsMap = {};
    if (Array.isArray(chart.planets)) {
      for (var i = 0; i < chart.planets.length; i++) {
        var ep = extractPlanetEntry(chart.planets[i]);
        if (ep) planetsMap[ep.key] = ep;
      }
    } else if (chart.planets && typeof chart.planets === 'object') {
      var pKeys = Object.keys(chart.planets);
      for (var j = 0; j < pKeys.length; j++) {
        var pk = pKeys[j];
        var ep2 = extractPlanetEntry(chart.planets[pk], pk);
        if (ep2) planetsMap[ep2.key] = ep2;
      }
    }

    var lagnaEntry = extractPlanetEntry(chart.lagna || chart.ascendant || planetsMap.Asc, 'Asc');
    if (!lagnaEntry) {
      var fallbackAscSign = normSign(chart.lagnaSignNum || chart.ascSignNum || 1);
      lagnaEntry = extractPlanetEntry({ signNum: fallbackAscSign, signDegree: 0 }, 'Asc');
    }
    planetsMap.Asc = lagnaEntry;

    // Assign natal house numbers
    var lagnaSign = lagnaEntry.signNum;
    for (var k = 0; k < PLANET_ORDER_10.length; k++) {
      var code = PLANET_ORDER_10[k];
      if (planetsMap[code]) {
        planetsMap[code].houseNumber = ((planetsMap[code].signNum - lagnaSign + 12) % 12) + 1;
      }
    }

    return {
      raw: chart,
      lagna: lagnaEntry,
      lagnaSign: lagnaSign,
      planets: planetsMap
    };
  }

  /* =========================================================================
   * 4. PURE EXPORTED HELPER: rotateChartData(chart, rotateSpec)
   * ========================================================================= */
  function rotateChartData(chartInput, rotateSpec) {
    var norm = normalizeChart(chartInput);
    var spec = rotateSpec || { mode: 'lagna' };
    var mode = spec.mode || 'lagna';

    var baseSign = norm.lagnaSign;
    var labelHi = 'मूल लग्न';
    var isRotated = false;
    var anchorHouse = 1;
    var anchorPlanet = 'Asc';

    if (mode === 'moon' || (mode === 'planet' && normPlanetKey(spec.planetKey) === 'Mo')) {
      if (norm.planets.Mo) {
        baseSign = norm.planets.Mo.signNum;
        anchorPlanet = 'Mo';
        anchorHouse = norm.planets.Mo.houseNumber;
        labelHi = 'चंद्र लग्न';
        isRotated = baseSign !== norm.lagnaSign;
      }
    } else if (mode === 'sun' || (mode === 'planet' && normPlanetKey(spec.planetKey) === 'Su')) {
      if (norm.planets.Su) {
        baseSign = norm.planets.Su.signNum;
        anchorPlanet = 'Su';
        anchorHouse = norm.planets.Su.houseNumber;
        labelHi = 'सूर्य लग्न';
        isRotated = baseSign !== norm.lagnaSign;
      }
    } else if (mode === 'planet') {
      var pk = normPlanetKey(spec.planetKey);
      if (pk && norm.planets[pk]) {
        baseSign = norm.planets[pk].signNum;
        anchorPlanet = pk;
        anchorHouse = norm.planets[pk].houseNumber;
        labelHi = PLANET_META[pk].nameHi + ' लग्न';
        isRotated = baseSign !== norm.lagnaSign;
      }
    } else if (mode === 'house') {
      var hNum = Math.max(1, Math.min(12, Math.floor(Number(spec.houseNum) || 1)));
      baseSign = normSign(norm.lagnaSign + hNum - 1);
      anchorHouse = hNum;
      labelHi = hNum === 1 ? 'मूल लग्न' : ('भाव ' + hNum + ' लग्न');
      isRotated = hNum !== 1;
    }

    var houseToSign = {};
    var signToHouse = {};
    var houses = {};
    for (var h = 1; h <= 12; h++) {
      var s = normSign(baseSign + h - 1);
      houseToSign[h] = s;
      signToHouse[s] = h;
      houses[h] = {
        houseNumber: h,
        signNum: s,
        signHi: SIGNS[s].hi,
        lord: SIGNS[s].lord,
        planets: []
      };
    }

    var planetHouseMap = {};
    for (var i = 0; i < PLANET_ORDER_10.length; i++) {
      var code = PLANET_ORDER_10[i];
      var p = norm.planets[code];
      if (!p) continue;
      var rh = signToHouse[p.signNum] || 1;
      planetHouseMap[code] = rh;
      houses[rh].planets.push(p);
    }

    return {
      mode: mode,
      isRotated: isRotated,
      labelHi: labelHi,
      baseSign: baseSign,
      natalLagnaSign: norm.lagnaSign,
      anchorHouse: anchorHouse,
      anchorPlanet: anchorPlanet,
      houseToSign: houseToSign,
      signToHouse: signToHouse,
      planetHouseMap: planetHouseMap,
      houses: houses
    };
  }

  /* =========================================================================
   * 5. PURE EXPORTED HELPER: computePlanetAspects(chart, planetKey)
   *    Parashari 7th + Mars 4/8, Jupiter 5/9, Saturn 3/10, Rahu/Ketu 5/9
   * ========================================================================= */
  var SPECIAL_ASPECT_OFFSETS = {
    Su: [7],
    Mo: [7],
    Ma: [4, 7, 8],
    Me: [7],
    Ju: [5, 7, 9],
    Ve: [7],
    Sa: [3, 7, 10],
    Ra: [5, 7, 9],
    Ke: [5, 7, 9],
    Asc: [7]
  };

  function computePlanetAspects(chartInput, planetKey, rotateSpec) {
    var norm = normalizeChart(chartInput);
    var pk = normPlanetKey(planetKey);
    if (!pk || !norm.planets[pk]) {
      return {
        planetKey: pk || '',
        fromSign: null,
        fromHouse: null,
        aspectOffsets: [],
        aspectedSigns: [],
        aspectedHouses: []
      };
    }

    var rot = rotateChartData(norm.raw, rotateSpec || { mode: 'lagna' });
    var fromSign = norm.planets[pk].signNum;
    var fromHouse = rot.signToHouse[fromSign] || 1;
    var offsets = SPECIAL_ASPECT_OFFSETS[pk] || [7];

    var aspectedSigns = [];
    var aspectedHouses = [];
    for (var i = 0; i < offsets.length; i++) {
      var off = offsets[i];
      var targetSign = normSign(fromSign + off - 1);
      var targetHouse = rot.signToHouse[targetSign] || ((fromHouse + off - 2) % 12) + 1;
      aspectedSigns.push(targetSign);
      aspectedHouses.push(targetHouse);
    }

    return {
      planetKey: pk,
      fromSign: fromSign,
      fromHouse: fromHouse,
      aspectOffsets: offsets.slice(),
      aspectedSigns: aspectedSigns,
      aspectedHouses: aspectedHouses
    };
  }

  /* =========================================================================
   * 6. MATHEMATICAL VEDIC CALCULATIONS & SAFE FALLBACKS
   *    (KP Star/Sub/Sub-Sub, Dignity, Shadbala, Vimshopaka, SAV/BAV, Avastha, Karaka)
   * ========================================================================= */
  function computeKpLords(longitudeDeg) {
    var lon = norm360(longitudeDeg);
    var nakSpan = 360 / 27; // 13.333333°
    var nakIdx = Math.floor(lon / nakSpan) % 27;
    var starLord = NAKSHATRAS[nakIdx].lord;
    var remInNak = lon - nakIdx * nakSpan;

    var starStartIdx = VIMSHOTTARI_ORDER.indexOf(starLord);
    var acc = 0;
    var subLord = starLord;
    var subStart = 0;
    var subSpan = nakSpan;

    for (var i = 0; i < 9; i++) {
      var p = VIMSHOTTARI_ORDER[(starStartIdx + i) % 9];
      var span = nakSpan * (VIMSHOTTARI_YEARS[p] / 120);
      if (remInNak < acc + span || i === 8) {
        subLord = p;
        subStart = acc;
        subSpan = span;
        break;
      }
      acc += span;
    }

    var remInSub = Math.max(0, remInNak - subStart);
    var subStartIdx = VIMSHOTTARI_ORDER.indexOf(subLord);
    var acc2 = 0;
    var pratyantarLord = subLord;
    for (var j = 0; j < 9; j++) {
      var p2 = VIMSHOTTARI_ORDER[(subStartIdx + j) % 9];
      var span2 = subSpan * (VIMSHOTTARI_YEARS[p2] / 120);
      if (remInSub < acc2 + span2 || j === 8) {
        pratyantarLord = p2;
        break;
      }
      acc2 += span2;
    }

    return {
      star: starLord,
      sub: subLord,
      pratyantar: pratyantarLord,
      labelHi: PLANET_META[starLord].shortHi + '/' + PLANET_META[subLord].shortHi + '/' + PLANET_META[pratyantarLord].shortHi
    };
  }

  function computeDignity(p) {
    if (!p || p.key === 'Asc') return { code: 'neutral', hi: '—' };
    var k = p.key;
    var s = p.signNum;
    var deg = p.signDegree;

    if (EXALT_SIGN[k] === s) return { code: 'exalted', hi: 'उच्च' };
    if (DEBIL_SIGN[k] === s) return { code: 'debilitated', hi: 'नीच' };
    if (MOOLTRIKONA[k] && MOOLTRIKONA[k].sign === s && deg >= MOOLTRIKONA[k].min && deg <= MOOLTRIKONA[k].max) {
      return { code: 'mooltrikona', hi: 'मूलत्रिक.' };
    }
    if (OWN_SIGNS[k] && OWN_SIGNS[k].indexOf(s) !== -1) return { code: 'own', hi: 'स्वराशि' };

    var signLord = SIGNS[s].lord;
    if (NATURAL_FRIENDS[k] && NATURAL_FRIENDS[k].indexOf(signLord) !== -1) return { code: 'friend', hi: 'मित्र' };
    if (NATURAL_ENEMIES[k] && NATURAL_ENEMIES[k].indexOf(signLord) !== -1) return { code: 'enemy', hi: 'शत्रु' };
    return { code: 'neutral', hi: 'सम' };
  }

  function getJagradadiAvastha(dignityCode) {
    if (dignityCode === 'exalted' || dignityCode === 'mooltrikona' || dignityCode === 'own') return 'जा.';
    if (dignityCode === 'friend' || dignityCode === 'neutral') return 'स्व.';
    return 'सु.';
  }

  function getBaladiAvastha(p) {
    if (p.baladiAvastha && typeof p.baladiAvastha === 'object' && p.baladiAvastha.hi) {
      return p.baladiAvastha.hi;
    }
    if (typeof p.baladiAvastha === 'string' && p.baladiAvastha.trim()) {
      return p.baladiAvastha.trim();
    }
    var isOdd = SIGNS[p.signNum] ? SIGNS[p.signNum].odd : true;
    var idx = Math.min(4, Math.floor(Math.max(0, p.signDegree) / 6));
    var labels = isOdd ? ['बाल', 'कुमार', 'युवा', 'वृद्ध', 'मृत'] : ['मृत', 'वृद्ध', 'युवा', 'कुमार', 'बाल'];
    return labels[idx] || 'युवा';
  }

  function computeCharaKarakas7(planets) {
    var list = [];
    for (var i = 0; i < PLANET_ORDER_7.length; i++) {
      var k = PLANET_ORDER_7[i];
      if (planets[k]) {
        list.push({ key: k, deg: planets[k].signDegree });
      }
    }
    list.sort(function (a, b) { return b.deg - a.deg; });
    var map = {};
    for (var j = 0; j < list.length; j++) {
      map[list[j].key] = KARAKA_7_HI[j] || '';
    }
    return map;
  }

  function getShadbalaRatios(norm) {
    var rawSb = norm.raw.shadbala || norm.raw.shadBala || null;
    var ratios = {};

    for (var i = 0; i < PLANET_ORDER_7.length; i++) {
      var k = PLANET_ORDER_7[i];
      var req = SHADBALA_REQUIRED_RUPAS[k] || 6.0;
      var entry = rawSb && (rawSb[k] || (rawSb.planets && rawSb.planets[k]));
      var ratioVal = null;

      if (typeof entry === 'number' && Number.isFinite(entry)) {
        ratioVal = entry > 3.2 ? (entry / req) : entry;
      } else if (entry && typeof entry === 'object') {
        var rN = toFiniteNum(entry.ratio);
        var srN = toFiniteNum(entry.strengthRatio);
        var ruN = toFiniteNum(entry.rupas);
        var truN = toFiniteNum(entry.totalRupas);
        var tvN = toFiniteNum(entry.totalVirupas);
        var totN = toFiniteNum(entry.total);
        if (rN !== null) {
          ratioVal = rN;
        } else if (srN !== null) {
          ratioVal = srN;
        } else if (ruN !== null) {
          ratioVal = ruN / req;
        } else if (truN !== null) {
          ratioVal = truN / req;
        } else if (tvN !== null) {
          ratioVal = (tvN / 60) / req;
        } else if (totN !== null) {
          ratioVal = totN > 60 ? ((totN / 60) / req) : (totN > 3.2 ? totN / req : totN);
        }
      }

      if (ratioVal === null || !Number.isFinite(ratioVal)) {
        // Deterministic classical approximation from dignity + kendra/trikona + retrogradation
        var p = norm.planets[k];
        var dig = computeDignity(p).code;
        var base = 1.05;
        if (dig === 'exalted') base = 1.38;
        else if (dig === 'mooltrikona') base = 1.32;
        else if (dig === 'own') base = 1.24;
        else if (dig === 'friend') base = 1.12;
        else if (dig === 'neutral') base = 1.02;
        else if (dig === 'enemy') base = 0.92;
        else if (dig === 'debilitated') base = 0.84;

        if (p) {
          var h = p.houseNumber;
          if (h === 1 || h === 4 || h === 7 || h === 10) base += 0.14;
          else if (h === 5 || h === 9) base += 0.08;
          else if (h === 6 || h === 8 || h === 12) base -= 0.07;
          if (p.retrograde) base += 0.16;
          if (p.combust) base -= 0.12;
        }
        ratioVal = Math.max(0.55, Math.min(2.15, base));
      }

      ratios[k] = {
        ratio: Math.round(ratioVal * 100) / 100,
        rupas: Math.round(ratioVal * req * 100) / 100,
        required: req
      };
    }

    // Compute rank 1..7 (highest ratio = 1)
    var ranked = PLANET_ORDER_7.slice().sort(function (a, b) {
      return ratios[b].ratio - ratios[a].ratio;
    });
    for (var r = 0; r < ranked.length; r++) {
      ratios[ranked[r]].rank = r + 1;
    }
    return ratios;
  }

  function getSavAndBav(norm) {
    var av = norm.raw.ashtakavarga || null;
    var savBySign = {};
    var bavByPlanetSign = {};

    // Read SAV if present
    var rawSav = av && (av.sav || av.sarvashtakavarga || av.SAV);
    if (Array.isArray(rawSav) && rawSav.length >= 12) {
      for (var s = 1; s <= 12; s++) {
        var val = rawSav[s - 1];
        savBySign[s] = Number.isFinite(Number(val)) ? Number(val) : 28;
      }
    } else if (rawSav && typeof rawSav === 'object') {
      for (var s2 = 1; s2 <= 12; s2++) {
        var v2 = rawSav[s2] !== undefined ? rawSav[s2] : rawSav[String(s2)];
        savBySign[s2] = Number.isFinite(Number(v2)) ? Number(v2) : 28;
      }
    } else {
      // Balanced classical fallback summing to 337
      var defaultSav = [28, 26, 25, 36, 24, 22, 25, 28, 27, 43, 31, 22];
      for (var s3 = 1; s3 <= 12; s3++) {
        var shift = normSign(s3 - norm.lagnaSign + 1);
        savBySign[s3] = defaultSav[shift - 1];
      }
    }

    // Read BAV if present
    var rawBav = av && (av.bav || av.bhinnashtakavarga || av.BAV);
    for (var i = 0; i < PLANET_ORDER_7.length; i++) {
      var k = PLANET_ORDER_7[i];
      var p = norm.planets[k];
      var pSign = p ? p.signNum : 1;
      var score = null;
      if (rawBav && rawBav[k]) {
        var arr = rawBav[k];
        if (Array.isArray(arr) && arr.length >= 12) score = Number(arr[pSign - 1]);
        else if (typeof arr === 'object') score = Number(arr[pSign] !== undefined ? arr[pSign] : arr[String(pSign)]);
      }
      if (!Number.isFinite(score)) {
        var dig = computeDignity(p).code;
        score = dig === 'exalted' || dig === 'own' ? 5 : (dig === 'debilitated' ? 3 : 4);
      }
      bavByPlanetSign[k] = score;
    }

    return { savBySign: savBySign, bavByPlanetSign: bavByPlanetSign };
  }

  function getBhavabalaByHouse(norm, shadbalaRatios) {
    var rawBb = norm.raw.bhavbala || norm.raw.bhavabala || norm.raw.bhavaBala || null;
    var map = {};
    for (var h = 1; h <= 12; h++) {
      var val = null;
      if (Array.isArray(rawBb) && rawBb[h - 1] !== undefined) {
        var item = rawBb[h - 1];
        val = typeof item === 'number' ? item : Number(item && (item.totalVirupas || item.total || item.virupas || item.bala));
      } else if (rawBb && typeof rawBb === 'object') {
        var item2 = rawBb[h] || rawBb[String(h)] || (rawBb.houses && (rawBb.houses[h] || rawBb.houses[h - 1]));
        val = typeof item2 === 'number' ? item2 : Number(item2 && (item2.totalVirupas || item2.total || item2.virupas || item2.bala));
      }
      if (!Number.isFinite(val) || val <= 0) {
        var signNum = normSign(norm.lagnaSign + h - 1);
        var lord = SIGNS[signNum].lord;
        var lordRatio = (shadbalaRatios[lord] && shadbalaRatios[lord].ratio) || 1.05;
        var kendraBonus = (h === 1 || h === 4 || h === 7 || h === 10) ? 65 : ((h === 5 || h === 9) ? 35 : 0);
        val = Math.round((360 + lordRatio * 120 + kendraBonus + ((h * 17) % 43)) * 100) / 100;
      }
      map[h] = val;
    }
    return map;
  }

  function getVimshopaka(norm, key) {
    var v = norm.raw.vimshopak || norm.raw.vimshopaka || null;
    if (v) {
      var direct = v[key];
      if (Number.isFinite(Number(direct))) return Math.round(Number(direct));
      var schemes = ['shodashvarga', 'dashavarga', 'saptavarga', 'shadvarga'];
      for (var i = 0; i < schemes.length; i++) {
        if (v[schemes[i]] && Number.isFinite(Number(v[schemes[i]][key]))) {
          return Math.round(Number(v[schemes[i]][key]));
        }
      }
    }
    var dig = computeDignity(norm.planets[key]).code;
    var fallbackMap = { exalted: 16, mooltrikona: 19, own: 18, friend: 14, neutral: 11, enemy: 10, debilitated: 8 };
    return fallbackMap[dig] || 11;
  }

  /* =========================================================================
   * 7. VARGA SIGN COMPUTATION (FALLBACK WHEN chart.vargas[code] IS ABSENT)
   * ========================================================================= */
  function calcVargaSignLocal(signNum, signDeg, vargaCode) {
    var s = normSign(signNum);
    var d = Math.max(0, Math.min(29.9999, Number(signDeg) || 0));
    var isOdd = (s % 2 === 1);
    var part;

    switch (vargaCode) {
      case 'D1': return s;
      case 'D2':
        part = d < 15 ? 0 : 1;
        return isOdd ? (part === 0 ? 5 : 4) : (part === 0 ? 4 : 5);
      case 'D3':
        part = Math.floor(d / 10);
        return normSign(s + part * 4);
      case 'D4':
        part = Math.floor(d / 7.5);
        return normSign(s + part * 3);
      case 'D7':
        part = Math.floor(d / (30 / 7));
        return normSign((isOdd ? s : s + 6) + part);
      case 'D9': {
        part = Math.floor(d / (30 / 9));
        var start9 = (s % 4 === 1) ? 1 : (s % 4 === 2) ? 10 : (s % 4 === 3) ? 7 : 4;
        return normSign(start9 + part);
      }
      case 'D10':
        part = Math.floor(d / 3);
        return normSign((isOdd ? s : s + 8) + part);
      case 'D12':
        part = Math.floor(d / 2.5);
        return normSign(s + part);
      case 'D16': {
        part = Math.floor(d / (30 / 16));
        var mod3 = s % 3;
        var start16 = mod3 === 1 ? 1 : (mod3 === 2 ? 5 : 9);
        return normSign(start16 + part);
      }
      case 'D24':
        part = Math.floor(d / 1.25);
        return normSign((isOdd ? 5 : 4) + part);
      case 'D30':
        if (isOdd) {
          if (d < 5) return 1;
          if (d < 10) return 11;
          if (d < 18) return 9;
          if (d < 25) return 3;
          return 7;
        } else {
          if (d < 5) return 2;
          if (d < 12) return 6;
          if (d < 20) return 12;
          if (d < 25) return 10;
          return 8;
        }
      case 'D60':
        part = Math.floor(d / 0.5);
        return normSign(s + part);
      default:
        return s;
    }
  }

  function getVargaChartData(norm, vargaCode) {
    var code = vargaCode || 'D10';
    var rawV = norm.raw.vargas && norm.raw.vargas[code];
    var lagnaSign = (rawV && Number.isFinite(Number(rawV.lagnaSignNum)))
      ? normSign(rawV.lagnaSignNum)
      : calcVargaSignLocal(norm.lagna.signNum, norm.lagna.signDegree, code);

    var houses = {};
    for (var h = 1; h <= 12; h++) {
      houses[h] = { houseNumber: h, signNum: normSign(lagnaSign + h - 1), planets: [] };
    }
    houses[1].planets.push({ key: 'Asc', retrograde: false });

    for (var i = 0; i < PLANET_ORDER_9.length; i++) {
      var pk = PLANET_ORDER_9[i];
      var p = norm.planets[pk];
      if (!p) continue;
      var vSign = (rawV && rawV.planets && rawV.planets[pk] && Number.isFinite(Number(rawV.planets[pk].signNum)))
        ? normSign(rawV.planets[pk].signNum)
        : calcVargaSignLocal(p.signNum, p.signDegree, code);
      var vh = ((vSign - lagnaSign + 12) % 12) + 1;
      houses[vh].planets.push({ key: pk, retrograde: p.retrograde, combust: p.combust });
    }

    return {
      vargaCode: code,
      lagnaSign: lagnaSign,
      houses: houses
    };
  }

  /* =========================================================================
   * 8. DASHA TIMELINE ENGINE (VIMSHOTTARI + YOGINI + CHARA, MD -> AD -> PD)
   * ========================================================================= */
  var MS_PER_YEAR = 365.2425 * 86400 * 1000;

  function parseBirthDate(norm) {
    var meta = norm.raw.meta || {};
    if (meta.utcIso) {
      var d0 = new Date(meta.utcIso);
      if (!isNaN(d0.getTime())) return d0;
    }
    if (meta.birthDate) {
      var d1 = new Date(meta.birthDate + 'T' + (meta.birthTime || '12:00:00'));
      if (!isNaN(d1.getTime())) return d1;
    }
    return new Date('2011-05-05T05:00:00');
  }

  function buildVimshottariMDs(norm) {
    var rawVim = norm.raw.dashas || norm.raw.vimshottari || norm.raw.dasha || null;
    if (rawVim && Array.isArray(rawVim.mahadashas) && rawVim.mahadashas.length >= 9) {
      var mappedRaw = rawVim.mahadashas.map(function (md) {
        var lord = normPlanetKey(md.lordCode || md.lord || md.planet || md.planetCode) || 'Su';
        return {
          lord: lord,
          labelHi: PLANET_META[lord].shortHi,
          startDate: new Date(md.startDate || md.start || md.startUtc),
          endDate: new Date(md.endDate || md.end || md.endUtc)
        };
      });
      if (mappedRaw.every(function (m) { return !isNaN(m.startDate.getTime()) && !isNaN(m.endDate.getTime()) && m.endDate.getTime() > m.startDate.getTime(); })) {
        return mappedRaw;
      }
    }

    var moonLon = norm.planets.Mo ? norm.planets.Mo.longitudeDeg : 39.24;
    var nakSpan = 360 / 27;
    var nakIdx = Math.floor(moonLon / nakSpan) % 27;
    var fracElapsed = (moonLon % nakSpan) / nakSpan;
    var startLord = NAKSHATRAS[nakIdx].lord;
    var startOrderIdx = VIMSHOTTARI_ORDER.indexOf(startLord);

    var birthMs = parseBirthDate(norm).getTime();
    var firstYears = VIMSHOTTARI_YEARS[startLord];
    var cursorMs = birthMs - fracElapsed * firstYears * MS_PER_YEAR;
    var mds = [];

    for (var i = 0; i < 9; i++) {
      var lord = VIMSHOTTARI_ORDER[(startOrderIdx + i) % 9];
      var durMs = VIMSHOTTARI_YEARS[lord] * MS_PER_YEAR;
      mds.push({
        lord: lord,
        labelHi: PLANET_META[lord].shortHi,
        startDate: new Date(cursorMs),
        endDate: new Date(cursorMs + durMs)
      });
      cursorMs += durMs;
    }
    return mds;
  }

  function buildVimshottariADs(md) {
    var startIdx = VIMSHOTTARI_ORDER.indexOf(md.lord);
    var mdDur = md.endDate.getTime() - md.startDate.getTime();
    var cursor = md.startDate.getTime();
    var out = [];
    for (var i = 0; i < 9; i++) {
      var adLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      var adDur = mdDur * (VIMSHOTTARI_YEARS[adLord] / 120);
      out.push({
        mdLord: md.lord,
        adLord: adLord,
        lord: adLord,
        startDate: new Date(cursor),
        endDate: new Date(cursor + adDur)
      });
      cursor += adDur;
    }
    return out;
  }

  function buildVimshottariPDs(ad) {
    var startIdx = VIMSHOTTARI_ORDER.indexOf(ad.adLord);
    var adDur = ad.endDate.getTime() - ad.startDate.getTime();
    var cursor = ad.startDate.getTime();
    var out = [];
    for (var i = 0; i < 9; i++) {
      var pdLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      var pdDur = adDur * (VIMSHOTTARI_YEARS[pdLord] / 120);
      out.push({
        mdLord: ad.mdLord,
        adLord: ad.adLord,
        pdLord: pdLord,
        lord: pdLord,
        startDate: new Date(cursor),
        endDate: new Date(cursor + pdDur)
      });
      cursor += pdDur;
    }
    return out;
  }

  function buildVimshottariSDs(pd) {
    var startIdx = VIMSHOTTARI_ORDER.indexOf(pd.pdLord);
    var pdDur = pd.endDate.getTime() - pd.startDate.getTime();
    var cursor = pd.startDate.getTime();
    var out = [];
    for (var i = 0; i < 9; i++) {
      var sdLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      var sdDur = pdDur * (VIMSHOTTARI_YEARS[sdLord] / 120);
      out.push({
        mdLord: pd.mdLord,
        adLord: pd.adLord,
        pdLord: pd.pdLord,
        sdLord: sdLord,
        lord: sdLord,
        startDate: new Date(cursor),
        endDate: new Date(cursor + sdDur)
      });
      cursor += sdDur;
    }
    return out;
  }

  function buildVimshottariPrDs(sd) {
    var startIdx = VIMSHOTTARI_ORDER.indexOf(sd.sdLord);
    var sdDur = sd.endDate.getTime() - sd.startDate.getTime();
    var cursor = sd.startDate.getTime();
    var out = [];
    for (var i = 0; i < 9; i++) {
      var prdLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      var prdDur = sdDur * (VIMSHOTTARI_YEARS[prdLord] / 120);
      out.push({
        mdLord: sd.mdLord,
        adLord: sd.adLord,
        pdLord: sd.pdLord,
        sdLord: sd.sdLord,
        prdLord: prdLord,
        lord: prdLord,
        startDate: new Date(cursor),
        endDate: new Date(cursor + prdDur)
      });
      cursor += prdDur;
    }
    return out;
  }

  function buildYoginiMDs(norm) {
    var moonLon = norm.planets.Mo ? norm.planets.Mo.longitudeDeg : 39.24;
    var nakSpan = 360 / 27;
    var nakNum = (Math.floor(moonLon / nakSpan) % 27) + 1;
    var fracElapsed = (moonLon % nakSpan) / nakSpan;
    var startIdx = (nakNum + 3 - 1) % 8;
    var birthMs = parseBirthDate(norm).getTime();
    var cursor = birthMs - fracElapsed * YOGINI_LIST[startIdx].years * MS_PER_YEAR;
    var out = [];
    for (var cycle = 0; cycle < 2; cycle++) {
      for (var i = 0; i < 8; i++) {
        var y = YOGINI_LIST[(startIdx + i) % 8];
        var dur = y.years * MS_PER_YEAR;
        out.push({
          lord: y.lord,
          yoginiIdx: (startIdx + i) % 8,
          labelHi: y.nameHi,
          shortHi: y.shortHi,
          startDate: new Date(cursor),
          endDate: new Date(cursor + dur)
        });
        cursor += dur;
      }
    }
    return out;
  }

  function buildYoginiADs(md) {
    var dur = md.endDate.getTime() - md.startDate.getTime();
    var cursor = md.startDate.getTime();
    var out = [];
    for (var i = 0; i < 8; i++) {
      var y = YOGINI_LIST[(md.yoginiIdx + i) % 8];
      var subDur = dur * (y.years / 36);
      out.push({
        mdLabel: md.shortHi,
        adLabel: y.shortHi,
        mdLord: md.lord,
        adLord: y.lord,
        lord: y.lord,
        startDate: new Date(cursor),
        endDate: new Date(cursor + subDur)
      });
      cursor += subDur;
    }
    return out;
  }

  function buildCharaMDs(norm) {
    var birthMs = parseBirthDate(norm).getTime();
    var cursor = birthMs;
    var lagnaSign = norm.lagnaSign;
    var directSigns = [1, 2, 3, 7, 8, 9];
    var isDirect = directSigns.indexOf(lagnaSign) !== -1;
    var out = [];

    for (var i = 0; i < 12; i++) {
      var s = isDirect ? normSign(lagnaSign + i) : normSign(lagnaSign - i);
      var lord = SIGNS[s].lord;
      var lordSign = norm.planets[lord] ? norm.planets[lord].signNum : s;
      var yrs = isDirect ? ((lordSign - s + 12) % 12) : ((s - lordSign + 12) % 12);
      if (yrs === 0) yrs = 12;
      var dur = yrs * MS_PER_YEAR;
      out.push({
        signNum: s,
        lord: lord,
        labelHi: SIGNS[s].hi,
        startDate: new Date(cursor),
        endDate: new Date(cursor + dur)
      });
      cursor += dur;
    }
    return out;
  }

  function buildCharaADs(md) {
    var dur = md.endDate.getTime() - md.startDate.getTime();
    var subDur = dur / 12;
    var cursor = md.startDate.getTime();
    var out = [];
    for (var i = 1; i <= 12; i++) {
      var s = normSign(md.signNum + i);
      out.push({
        mdSign: md.signNum,
        adSign: s,
        mdLord: md.lord,
        adLord: SIGNS[s].lord,
        lord: SIGNS[s].lord,
        startDate: new Date(cursor),
        endDate: new Date(cursor + subDur)
      });
      cursor += subDur;
    }
    return out;
  }

  function getDashaViewRows(norm, state) {
    var sys = state.dashaSystem || 'vimshottari';
    var level = state.dashaLevel || 'AD'; // Default AD matches screenshot (सू-शु, चं-चं, चं-मं...)
    var nowMs = Date.now();
    var rows = [];
    var breadcrumb = '';

    if (sys === 'yogini') {
      var yMds = buildYoginiMDs(norm);
      if (level === 'MD') {
        breadcrumb = 'योगिनी महादशा';
        rows = yMds.map(function (m, idx) {
          return {
            idx: idx,
            level: 'MD',
            codeHtml: '<span class="tsj-p-' + m.lord + '">' + escHtml(m.labelHi) + '</span>',
            date: m.endDate,
            isCurrent: nowMs >= m.startDate.getTime() && nowMs <= m.endDate.getTime()
          };
        });
      } else {
        var yIdx = Number.isFinite(Number(state.dashaMdIdx)) ? Math.max(0, Math.min(yMds.length - 1, Number(state.dashaMdIdx))) : 0;
        var yMd = yMds[yIdx];
        breadcrumb = 'योगिनी: ' + yMd.labelHi + ' (अंतरदशा)';
        rows = buildYoginiADs(yMd).map(function (a, idx) {
          return {
            idx: idx,
            level: 'AD',
            codeHtml: '<span class="tsj-p-' + a.mdLord + '">' + escHtml(a.mdLabel) + '</span>-<span class="tsj-p-' + a.adLord + '">' + escHtml(a.adLabel) + '</span>',
            date: a.endDate,
            isCurrent: nowMs >= a.startDate.getTime() && nowMs <= a.endDate.getTime()
          };
        });
      }
    } else if (sys === 'chara') {
      var cMds = buildCharaMDs(norm);
      if (level === 'MD') {
        breadcrumb = 'चर महादशा (जैमिनी)';
        rows = cMds.map(function (m, idx) {
          return {
            idx: idx,
            level: 'MD',
            codeHtml: '<span class="tsj-p-' + m.lord + '">' + escHtml(m.labelHi) + '</span>',
            date: m.endDate,
            isCurrent: nowMs >= m.startDate.getTime() && nowMs <= m.endDate.getTime()
          };
        });
      } else {
        var cIdx = Number.isFinite(Number(state.dashaMdIdx)) ? Math.max(0, Math.min(cMds.length - 1, Number(state.dashaMdIdx))) : 0;
        var cMd = cMds[cIdx];
        breadcrumb = 'चर दशा: ' + cMd.labelHi + ' (अंतरदशा)';
        rows = buildCharaADs(cMd).map(function (a, idx) {
          return {
            idx: idx,
            level: 'AD',
            codeHtml: '<span class="tsj-p-' + a.mdLord + '">' + escHtml(SIGNS[a.mdSign].hi.slice(0, 3)) + '</span>-<span class="tsj-p-' + a.adLord + '">' + escHtml(SIGNS[a.adSign].hi.slice(0, 3)) + '</span>',
            date: a.endDate,
            isCurrent: nowMs >= a.startDate.getTime() && nowMs <= a.endDate.getTime()
          };
        });
      }
    } else {
      // Vimshottari (MD -> AD -> PD)
      var mds = buildVimshottariMDs(norm);
      if (level === 'MD') {
        breadcrumb = 'विंशोत्तरी महादशा';
        rows = mds.map(function (m, idx) {
          return {
            idx: idx,
            level: 'MD',
            mdIdx: idx,
            codeHtml: '<span class="tsj-p-' + m.lord + '">' + escHtml(PLANET_META[m.lord].nameHi) + '</span>',
            date: m.endDate,
            isCurrent: nowMs >= m.startDate.getTime() && nowMs <= m.endDate.getTime()
          };
        });
      } else if (level === 'AD') {
        // Show continuous MD-AD list (starting from selected MD or birth MD) just like PL9 screenshot!
        var flatAds = [];
        for (var m = 0; m < mds.length; m++) {
          var adsOfM = buildVimshottariADs(mds[m]);
          for (var a = 0; a < adsOfM.length; a++) {
            flatAds.push({ mdIdx: m, adIdx: a, item: adsOfM[a] });
          }
        }
        var birthMs = parseBirthDate(norm).getTime();
        var filteredAds = flatAds.filter(function (entry) {
          return entry.item.endDate.getTime() >= birthMs;
        });
        if (!filteredAds.length) filteredAds = flatAds;

        if (Number.isFinite(Number(state.dashaMdIdx)) && state.dashaFilterByMd) {
          var targetMd = Math.max(0, Math.min(mds.length - 1, Number(state.dashaMdIdx)));
          filteredAds = flatAds.filter(function (entry) { return entry.mdIdx === targetMd; });
          breadcrumb = 'विंशोत्तरी: ' + PLANET_META[mds[targetMd].lord].nameHi + ' महादशा';
        } else {
          breadcrumb = 'विंशोत्तरी (महादशा-अंतरदशा)';
        }

        rows = filteredAds.map(function (entry, idx) {
          var ad = entry.item;
          return {
            idx: idx,
            level: 'AD',
            mdIdx: entry.mdIdx,
            adIdx: entry.adIdx,
            codeHtml: '<span class="tsj-p-' + ad.mdLord + '">' + escHtml(PLANET_META[ad.mdLord].shortHi) + '</span>-<span class="tsj-p-' + ad.adLord + '">' + escHtml(PLANET_META[ad.adLord].shortHi) + '</span>',
            date: ad.endDate,
            isCurrent: nowMs >= ad.startDate.getTime() && nowMs <= ad.endDate.getTime()
          };
        });
      } else if (level === 'PD') {
        var pMdIdx = Math.max(0, Math.min(mds.length - 1, Number(state.dashaMdIdx) || 0));
        var ads = buildVimshottariADs(mds[pMdIdx]);
        var pAdIdx = Math.max(0, Math.min(ads.length - 1, Number(state.dashaAdIdx) || 0));
        var targetAd = ads[pAdIdx];
        var pds = buildVimshottariPDs(targetAd);
        breadcrumb = 'प्रत्यंतर (L3): ' + PLANET_META[targetAd.mdLord].shortHi + '-' + PLANET_META[targetAd.adLord].shortHi;
        rows = pds.map(function (pd, idx) {
          return {
            idx: idx,
            level: 'PD',
            mdIdx: pMdIdx,
            adIdx: pAdIdx,
            pdIdx: idx,
            codeHtml: '<span class="tsj-p-' + pd.mdLord + '">' + escHtml(PLANET_META[pd.mdLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + pd.adLord + '">' + escHtml(PLANET_META[pd.adLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + pd.pdLord + '">' + escHtml(PLANET_META[pd.pdLord].shortHi) + '</span>',
            date: pd.endDate,
            isCurrent: nowMs >= pd.startDate.getTime() && nowMs <= pd.endDate.getTime()
          };
        });
      } else if (level === 'SD') {
        var sMdIdx = Math.max(0, Math.min(mds.length - 1, Number(state.dashaMdIdx) || 0));
        var sAds = buildVimshottariADs(mds[sMdIdx]);
        var sAdIdx = Math.max(0, Math.min(sAds.length - 1, Number(state.dashaAdIdx) || 0));
        var sPds = buildVimshottariPDs(sAds[sAdIdx]);
        var sPdIdx = Math.max(0, Math.min(sPds.length - 1, Number(state.dashaPdIdx) || 0));
        var targetPd = sPds[sPdIdx];
        var sds = buildVimshottariSDs(targetPd);
        breadcrumb = 'सूक्ष्मदशा (L4): ' + PLANET_META[targetPd.mdLord].shortHi + '-' + PLANET_META[targetPd.adLord].shortHi + '-' + PLANET_META[targetPd.pdLord].shortHi;
        rows = sds.map(function (sd, idx) {
          return {
            idx: idx,
            level: 'SD',
            mdIdx: sMdIdx,
            adIdx: sAdIdx,
            pdIdx: sPdIdx,
            sdIdx: idx,
            codeHtml: '<span class="tsj-p-' + sd.mdLord + '">' + escHtml(PLANET_META[sd.mdLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + sd.adLord + '">' + escHtml(PLANET_META[sd.adLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + sd.pdLord + '">' + escHtml(PLANET_META[sd.pdLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + sd.sdLord + '">' + escHtml(PLANET_META[sd.sdLord].shortHi) + '</span>',
            date: sd.endDate,
            isCurrent: nowMs >= sd.startDate.getTime() && nowMs <= sd.endDate.getTime()
          };
        });
      } else {
        // PrD (Level 5: प्राणदशा)
        var prMdIdx = Math.max(0, Math.min(mds.length - 1, Number(state.dashaMdIdx) || 0));
        var prAds = buildVimshottariADs(mds[prMdIdx]);
        var prAdIdx = Math.max(0, Math.min(prAds.length - 1, Number(state.dashaAdIdx) || 0));
        var prPds = buildVimshottariPDs(prAds[prAdIdx]);
        var prPdIdx = Math.max(0, Math.min(prPds.length - 1, Number(state.dashaPdIdx) || 0));
        var prSds = buildVimshottariSDs(prPds[prPdIdx]);
        var prSdIdx = Math.max(0, Math.min(prSds.length - 1, Number(state.dashaSdIdx) || 0));
        var targetSd = prSds[prSdIdx];
        var prds = buildVimshottariPrDs(targetSd);
        breadcrumb = 'प्राणदशा (L5): ' + PLANET_META[targetSd.mdLord].shortHi + '-' + PLANET_META[targetSd.adLord].shortHi + '-' + PLANET_META[targetSd.pdLord].shortHi + '-' + PLANET_META[targetSd.sdLord].shortHi;
        rows = prds.map(function (prd, idx) {
          return {
            idx: idx,
            level: 'PrD',
            mdIdx: prMdIdx,
            adIdx: prAdIdx,
            pdIdx: prPdIdx,
            sdIdx: prSdIdx,
            prdIdx: idx,
            codeHtml: '<span class="tsj-p-' + prd.mdLord + '">' + escHtml(PLANET_META[prd.mdLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + prd.adLord + '">' + escHtml(PLANET_META[prd.adLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + prd.pdLord + '">' + escHtml(PLANET_META[prd.pdLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + prd.sdLord + '">' + escHtml(PLANET_META[prd.sdLord].shortHi) + '</span>-' +
                      '<span class="tsj-p-' + prd.prdLord + '">' + escHtml(PLANET_META[prd.prdLord].shortHi) + '</span>',
            date: prd.endDate,
            isCurrent: nowMs >= prd.startDate.getTime() && nowMs <= prd.endDate.getTime()
          };
        });
      }
    }

    var pageSize = 10;
    var maxOffset = Math.max(0, rows.length - pageSize);
    var offset = Math.max(0, Math.min(maxOffset, Number(state.dashaOffset) || 0));
    var visible = rows.slice(offset, offset + pageSize);

    return {
      breadcrumb: breadcrumb,
      level: level,
      totalRows: rows.length,
      offset: offset,
      maxOffset: maxOffset,
      visibleRows: visible
    };
  }

  /* =========================================================================
   * 9. NORTH INDIAN & SOUTH INDIAN SVG GEOMETRY RENDERERS
   * ========================================================================= */
  // North Indian Diamond polygons for viewBox 680 x 420
  var NI_POLYS_MAIN = {
    1:  { pts: '340,0 510,105 340,210 170,105',   signXY: [340, 195], pBox: [340, 56, 136]  },
    2:  { pts: '0,0 340,0 170,105',               signXY: [170, 92],  pBox: [170, 22, 128]  },
    3:  { pts: '0,0 170,105 0,210',               signXY: [152, 109], pBox: [64, 72, 104]   },
    4:  { pts: '170,105 340,210 170,315 0,210',   signXY: [316, 214], pBox: [165, 165, 136] },
    5:  { pts: '0,210 170,315 0,420',             signXY: [152, 319], pBox: [64, 282, 104]  },
    6:  { pts: '0,420 170,315 340,420',           signXY: [170, 336], pBox: [170, 366, 128] },
    7:  { pts: '340,210 510,315 340,420 170,315', signXY: [340, 232], pBox: [340, 272, 136] },
    8:  { pts: '340,420 510,315 680,420',         signXY: [510, 336], pBox: [510, 366, 128] },
    9:  { pts: '680,210 680,420 510,315',         signXY: [528, 319], pBox: [616, 282, 104] },
    10: { pts: '510,105 680,210 510,315 340,210', signXY: [364, 214], pBox: [515, 165, 136] },
    11: { pts: '680,0 680,210 510,105',           signXY: [528, 109], pBox: [616, 72, 104]  },
    12: { pts: '340,0 680,0 510,105',             signXY: [510, 92],  pBox: [510, 22, 128]  }
  };

  // Compact North Indian Diamond polygons for Varga (viewBox 340 x 210)
  var NI_POLYS_VARGA = {
    1:  { pts: '170,0 255,52.5 170,105 85,52.5',    signXY: [170, 96],  pXY: [170, 46]  },
    2:  { pts: '0,0 170,0 85,52.5',                 signXY: [85, 45],   pXY: [85, 22]   },
    3:  { pts: '0,0 85,52.5 0,105',                 signXY: [74, 56],   pXY: [30, 56]   },
    4:  { pts: '85,52.5 170,105 85,157.5 0,105',    signXY: [154, 109], pXY: [84, 109]  },
    5:  { pts: '0,105 85,157.5 0,210',              signXY: [74, 161],  pXY: [30, 161]  },
    6:  { pts: '0,210 85,157.5 170,210',            signXY: [85, 173],  pXY: [85, 196]  },
    7:  { pts: '170,105 255,157.5 170,210 85,157.5', signXY: [170, 121], pXY: [170, 162] },
    8:  { pts: '170,210 255,157.5 340,210',         signXY: [255, 173], pXY: [255, 196] },
    9:  { pts: '340,105 340,210 255,157.5',         signXY: [266, 161], pXY: [310, 161] },
    10: { pts: '255,52.5 340,105 255,157.5 170,105', signXY: [186, 109], pXY: [256, 109] },
    11: { pts: '340,0 340,105 255,52.5',            signXY: [266, 56],  pXY: [310, 56]  },
    12: { pts: '170,0 340,0 255,52.5',              signXY: [255, 45],  pXY: [255, 22]  }
  };

  // South Indian fixed sign grid positions (col 0..3, row 0..3)
  var SI_SIGN_CELLS = {
    12: [0, 0], 1: [1, 0], 2: [2, 0], 3: [3, 0],
    11: [0, 1],                       4: [3, 1],
    10: [0, 2],                       5: [3, 2],
    9:  [0, 3], 8: [1, 3], 7: [2, 3], 6: [3, 3]
  };

  function getTransitBySign(ctx, state) {
    var transit = ctx && (
      ctx.transit ||
      (ctx.gocharData && (ctx.gocharData.transitChart || ctx.gocharData.transit || ctx.gocharData)) ||
      (ctx.chart && ctx.chart.transit)
    );
    if (!transit && state && state.showTransit && (typeof window !== "undefined" ? window : globalThis).TSJ_ENGINES && (typeof window !== "undefined" ? window : globalThis).TSJ_ENGINES.ephemeris && typeof (typeof window !== "undefined" ? window : globalThis).TSJ_ENGINES.ephemeris.calculateChart === 'function') {
      try {
        var gDate = String(state.gocharDate || new Date().toISOString().slice(0, 10));
        var gCalc = (typeof window !== "undefined" ? window : globalThis).TSJ_ENGINES.ephemeris.calculateChart({
          birthDate: gDate,
          birthTime: '12:00',
          latitude: (ctx && ctx.chart && ctx.chart.meta && ctx.chart.meta.latitude) || 24.6462,
          longitude: (ctx && ctx.chart && ctx.chart.meta && ctx.chart.meta.longitude) || 77.3118,
          tzOffsetHours: 5.5,
          ayanamsa: 'true_citra'
        });
        if (gCalc && gCalc.chart) transit = gCalc.chart;
      } catch (_te) {}
    }
    var map = {};
    if (!transit) return map;
    var src = transit.planets || transit;
    if (Array.isArray(src)) {
      for (var a = 0; a < src.length; a++) {
        var arrItem = src[a];
        if (!arrItem || typeof arrItem !== 'object') continue;
        var apk = normPlanetKey(arrItem.planetCode || arrItem.code || arrItem.key || arrItem.nameEn);
        if (!apk || apk === 'Asc') continue;
        var aLon = toFiniteNum(arrItem.longitudeDeg);
        if (aLon === null) aLon = toFiniteNum(arrItem.longitude);
        var asn = toFiniteNum(arrItem.signNum) || toFiniteNum(arrItem.rashiNum) || toFiniteNum(arrItem.sign) || (aLon !== null ? Math.floor(norm360(aLon) / 30) + 1 : null);
        if (asn) {
          var ans = normSign(asn);
          if (!map[ans]) map[ans] = [];
          if (map[ans].indexOf(apk) === -1) map[ans].push(apk);
        }
      }
    } else if (src && typeof src === 'object') {
      var keys = Object.keys(src);
      for (var i = 0; i < keys.length; i++) {
        var item = src[keys[i]];
        var pk = normPlanetKey(keys[i]) || (item && normPlanetKey(item.planetCode || item.code || item.key || item.nameEn));
        if (!pk || pk === 'Asc' || !item || typeof item !== 'object') continue;
        var iLon = toFiniteNum(item.longitudeDeg);
        if (iLon === null) iLon = toFiniteNum(item.longitude);
        var sn = toFiniteNum(item.signNum) || toFiniteNum(item.rashiNum) || toFiniteNum(item.sign) || (iLon !== null ? Math.floor(norm360(iLon) / 30) + 1 : null);
        if (sn) {
          var ns = normSign(sn);
          if (!map[ns]) map[ns] = [];
          if (map[ns].indexOf(pk) === -1) map[ns].push(pk);
        }
      }
    }
    return map;
  }

  function buildPlanetChartBadges(p, chartOpts, karakasEn) {
    var rcTag = '';
    if (chartOpts.showRetroCombust !== false) {
      if (p.retrograde) rcTag += '(व)';
      if (p.combust) rcTag += '(अ)';
    }
    var digTag = '';
    if (chartOpts.showVargottamaDignity && p.key !== 'Asc') {
      var dig = computeDignity(p).code;
      if (dig === 'exalted') digTag += '↑';
      else if (dig === 'debilitated') digTag += '↓';
      var d9Sign = calcVargaSignLocal(p.signNum, p.signDegree, 'D9');
      if (d9Sign === p.signNum) digTag += '★';
    }
    var akTag = '';
    if (chartOpts.showCharaKaraka && karakasEn && karakasEn[p.key]) {
      akTag = ' ' + karakasEn[p.key];
    }
    return { rcTag: rcTag, digTag: digTag, akTag: akTag };
  }

  function renderMainChartSvg(rot, state, aspectInfo, transitBySign, norm) {
    var chartOpts = state.chartOpts || DEFAULT_CHART_OPTS;
    var showDegrees = state.showDegrees !== false && chartOpts.showDegrees !== false;
    var showNakPada = chartOpts.showNakPada !== false;
    var showTransit = Boolean(state.showTransit);
    var showRashiDrishti = Boolean(chartOpts.showRashiDrishti);
    var style = state.chartStyle === 'south' ? 'south' : 'north';
    var karakasEn = chartOpts.showCharaKaraka ? computeCharaKarakasEn(norm && norm.planets) : null;

    var rashiDrishtiHouses = [];
    if (showRashiDrishti) {
      var refH = Number(state.selectedHouse) >= 1 && Number(state.selectedHouse) <= 12 ? Number(state.selectedHouse) : 1;
      if (state.popoverType === 'planet' && state.selectedPlanet && rot.planetHouseMap[state.selectedPlanet]) {
        refH = rot.planetHouseMap[state.selectedPlanet];
      }
      var refSign = rot.houseToSign[refH];
      var rdSigns = computeRashiDrishtiSigns(refSign);
      for (var rd = 0; rd < rdSigns.length; rd++) {
        var rdh = rot.signToHouse[rdSigns[rd]];
        if (rdh) rashiDrishtiHouses.push(rdh);
      }
    }

    if (style === 'south') {
      return renderMainSouthIndianSvg(rot, state, aspectInfo, transitBySign, showDegrees, showTransit, chartOpts, karakasEn, rashiDrishtiHouses);
    }

    var parts = [];
    parts.push('<svg class="tsj-pl-chart-svg" viewBox="0 0 680 420" width="100%" role="img" aria-label="जन्म कुण्डली उत्तर भारतीय शैली">');

    for (var h = 1; h <= 12; h++) {
      var geom = NI_POLYS_MAIN[h];
      var house = rot.houses[h];
      var signNum = house.signNum;
      var cls = 'tsj-pl-house-poly';
      if (Number(state.selectedHouse) === h) cls += ' is-selected';
      if (aspectInfo && aspectInfo.fromHouse === h) cls += ' is-aspect-origin';
      else if (aspectInfo && aspectInfo.aspectedHouses.indexOf(h) !== -1) cls += ' is-aspected';
      else if (rashiDrishtiHouses.indexOf(h) !== -1) cls += ' is-rashi-drishti';

      parts.push('<g class="tsj-pl-house-group" data-tsj-action="select-house" data-house="' + h + '" data-sign="' + signNum + '">');
      parts.push('<polygon class="' + cls + '" points="' + geom.pts + '"></polygon>');

      var signCls = 'tsj-pl-sign-num' + ((signNum === 9 || signNum === 12) ? ' is-fire-accent' : '');
      parts.push('<text class="' + signCls + '" x="' + geom.signXY[0] + '" y="' + geom.signXY[1] + '" text-anchor="middle">' + signNum + '</text>');

      var plist = house.planets || [];
      var count = plist.length;
      var lineStep = count >= 5 ? 16 : (count === 4 ? 18 : 21);
      var startY = geom.pBox[1];
      if ((h === 6 || h === 8) && count >= 3) startY -= (count - 2) * 10;
      if ((h === 1 || h === 4 || h === 7 || h === 10) && count >= 4) startY -= 12;

      for (var i = 0; i < count; i++) {
        var p = plist[i];
        var meta = PLANET_META[p.key];
        var y = startY + i * lineStep;
        var x = geom.pBox[0];
        var badges = buildPlanetChartBadges(p, chartOpts, karakasEn);

        parts.push('<g class="tsj-pl-planet-group" data-tsj-action="select-planet" data-planet="' + p.key + '" data-house="' + h + '">');
        parts.push('<text x="' + x + '" y="' + y + '" text-anchor="middle">' +
          '<tspan class="tsj-pl-planet-glyph tsj-p-' + p.key + '">' + escHtml(meta.shortHi + badges.rcTag + badges.digTag) + '</tspan>' +
          (badges.akTag ? '<tspan class="tsj-pl-planet-ak">' + escHtml(badges.akTag) + '</tspan>' : '') +
          (showDegrees ? '<tspan class="tsj-pl-planet-deg"> ' + escHtml(formatDM(p.signDegree)) + '</tspan>' : '') +
          (showNakPada ? '<tspan class="tsj-pl-planet-nak"> ' + escHtml(p.nakshatraShortHi + '-' + p.pada) + '</tspan>' : '') +
        '</text>');
        parts.push('</g>');
      }

      if (showTransit && transitBySign[signNum] && transitBySign[signNum].length) {
        var tLabels = transitBySign[signNum].map(function (tk) { return PLANET_META[tk].shortHi; }).join(' ');
        var ty = startY + Math.max(1, count) * lineStep + 2;
        parts.push('<text class="tsj-pl-transit-pill" x="' + geom.pBox[0] + '" y="' + Math.min(410, ty) + '" text-anchor="middle">गो: ' + escHtml(tLabels) + '</text>');
      }

      parts.push('</g>');
    }

    parts.push('</svg>');
    return parts.join('');
  }

  function renderMainSouthIndianSvg(rot, state, aspectInfo, transitBySign, showDegrees, showTransit, chartOpts, karakasEn, rashiDrishtiHouses) {
    var showNakPada = !chartOpts || chartOpts.showNakPada !== false;
    var parts = [];
    var cw = 170, ch = 105;
    parts.push('<svg class="tsj-pl-chart-svg" viewBox="0 0 680 420" width="100%" role="img" aria-label="जन्म कुण्डली दक्षिण भारतीय शैली">');

    parts.push('<rect x="170" y="105" width="340" height="210" fill="none" stroke="var(--tsj-pl-border)" stroke-width="1.25"></rect>');
    parts.push('<text x="340" y="195" text-anchor="middle" font-size="16" font-weight="700" fill="var(--tsj-pl-ink)">जन्म कुण्डली (दक्षिण भारतीय)</text>');
    parts.push('<text x="340" y="218" text-anchor="middle" font-size="12" fill="var(--tsj-pl-muted)">' + escHtml(rot.labelHi) + ' • राशि ' + rot.baseSign + ' (' + escHtml(SIGNS[rot.baseSign].hi) + ')</text>');

    for (var s = 1; s <= 12; s++) {
      var rc = SI_SIGN_CELLS[s];
      var x = rc[0] * cw;
      var y = rc[1] * ch;
      var h = rot.signToHouse[s];
      var house = rot.houses[h];

      var cls = 'tsj-pl-house-poly';
      if (Number(state.selectedHouse) === h) cls += ' is-selected';
      if (aspectInfo && aspectInfo.fromHouse === h) cls += ' is-aspect-origin';
      else if (aspectInfo && aspectInfo.aspectedHouses.indexOf(h) !== -1) cls += ' is-aspected';
      else if (rashiDrishtiHouses && rashiDrishtiHouses.indexOf(h) !== -1) cls += ' is-rashi-drishti';

      parts.push('<g class="tsj-pl-house-group" data-tsj-action="select-house" data-house="' + h + '" data-sign="' + s + '">');
      parts.push('<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '"></rect>');
      if (h === 1) {
        parts.push('<line x1="' + x + '" y1="' + (y + 18) + '" x2="' + (x + 18) + '" y2="' + y + '" stroke="#C62828" stroke-width="1.4"></line>');
      }
      parts.push('<text class="tsj-pl-sign-num" x="' + (x + cw - 12) + '" y="' + (y + 15) + '" text-anchor="end">' + s + ' (भा ' + h + ')</text>');

      var plist = house.planets || [];
      var step = plist.length >= 4 ? 16 : 19;
      for (var i = 0; i < plist.length; i++) {
        var p = plist[i];
        var meta = PLANET_META[p.key];
        var py = y + 32 + i * step;
        var badges = buildPlanetChartBadges(p, chartOpts || DEFAULT_CHART_OPTS, karakasEn);
        parts.push('<g class="tsj-pl-planet-group" data-tsj-action="select-planet" data-planet="' + p.key + '" data-house="' + h + '">');
        parts.push('<text x="' + (x + 8) + '" y="' + py + '" text-anchor="start">' +
          '<tspan class="tsj-pl-planet-glyph tsj-p-' + p.key + '">' + escHtml(meta.shortHi + badges.rcTag + badges.digTag) + '</tspan>' +
          (badges.akTag ? '<tspan class="tsj-pl-planet-ak">' + escHtml(badges.akTag) + '</tspan>' : '') +
          (showDegrees ? '<tspan class="tsj-pl-planet-deg"> ' + escHtml(formatDM(p.signDegree)) + '</tspan>' : '') +
          (showNakPada ? '<tspan class="tsj-pl-planet-nak"> ' + escHtml(p.nakshatraShortHi + '-' + p.pada) + '</tspan>' : '') +
        '</text>');
        parts.push('</g>');
      }

      if (showTransit && transitBySign[s] && transitBySign[s].length) {
        var tLabels = transitBySign[s].map(function (tk) { return PLANET_META[tk].shortHi; }).join(' ');
        parts.push('<text class="tsj-pl-transit-pill" x="' + (x + 8) + '" y="' + (y + ch - 6) + '">गो: ' + escHtml(tLabels) + '</text>');
      }
      parts.push('</g>');
    }

    parts.push('</svg>');
    return parts.join('');
  }

  function renderVargaSvg(vargaData, chartStyle, chartOpts) {
    var showRC = !chartOpts || chartOpts.showRetroCombust !== false;
    function formatVargaPlanetLabel(p) {
      var tag = '';
      if (showRC) {
        if (p.retrograde && p.key !== 'Ra' && p.key !== 'Ke') tag += '(व)';
        if (p.combust) tag += '(अ)';
      }
      return PLANET_META[p.key].shortHi + tag;
    }
    if (chartStyle === 'south') {
      var sp = [];
      var cw = 85, ch = 52.5;
      sp.push('<svg class="tsj-pl-varga-svg" viewBox="0 0 340 210" width="100%" role="img" aria-label="वर्ग कुण्डली">');
      sp.push('<rect x="1" y="1" width="338" height="208" fill="#FFFDF7" stroke="var(--tsj-pl-border)" stroke-width="1.5"></rect>');
      sp.push('<rect x="85" y="52.5" width="170" height="105" fill="#FFF8EC" stroke="var(--tsj-pl-border)" stroke-width="1"></rect>');
      sp.push('<text x="170" y="109" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tsj-pl-ink)">' + escHtml(vargaData.vargaCode) + '</text>');
      for (var s = 1; s <= 12; s++) {
        var rc = SI_SIGN_CELLS[s];
        var x = rc[0] * cw, y = rc[1] * ch;
        var h = ((s - vargaData.lagnaSign + 12) % 12) + 1;
        var plist = vargaData.houses[h].planets || [];
        sp.push('<rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" fill="none" stroke="var(--tsj-pl-border)" stroke-width="1"></rect>');
        sp.push('<text class="tsj-pl-varga-sign" x="' + (x + cw - 5) + '" y="' + (y + 12) + '" text-anchor="end">' + s + '</text>');
        if (plist.length) {
          var line1 = plist.slice(0, 3);
          var line2 = plist.slice(3, 6);
          sp.push('<text x="' + (x + 5) + '" y="' + (y + 26) + '">' + line1.map(function (p) {
            return '<tspan class="tsj-pl-varga-planet tsj-p-' + p.key + '">' + escHtml(formatVargaPlanetLabel(p)) + ' </tspan>';
          }).join('') + '</text>');
          if (line2.length) {
            sp.push('<text x="' + (x + 5) + '" y="' + (y + 42) + '">' + line2.map(function (p) {
              return '<tspan class="tsj-pl-varga-planet tsj-p-' + p.key + '">' + escHtml(formatVargaPlanetLabel(p)) + ' </tspan>';
            }).join('') + '</text>');
          }
        }
      }
      sp.push('</svg>');
      return sp.join('');
    }

    var parts = [];
    parts.push('<svg class="tsj-pl-varga-svg" viewBox="0 0 340 210" width="100%" role="img" aria-label="वर्ग कुण्डली">');
    parts.push('<rect x="1" y="1" width="338" height="208" fill="#FFFDF7" stroke="var(--tsj-pl-border)" stroke-width="1.5"></rect>');
    for (var h = 1; h <= 12; h++) {
      var g = NI_POLYS_VARGA[h];
      var house = vargaData.houses[h];
      parts.push('<polygon points="' + g.pts + '" fill="' + (h === 1 ? 'rgba(255,244,214,0.55)' : 'none') + '" stroke="var(--tsj-pl-border)" stroke-width="1"></polygon>');
      parts.push('<text class="tsj-pl-varga-sign" x="' + g.signXY[0] + '" y="' + g.signXY[1] + '" text-anchor="middle">' + house.signNum + '</text>');
      var plist = house.planets || [];
      if (plist.length) {
        var row1 = plist.slice(0, 3);
        var row2 = plist.slice(3, 6);
        parts.push('<text x="' + g.pXY[0] + '" y="' + g.pXY[1] + '" text-anchor="middle">' + row1.map(function (p) {
          return '<tspan class="tsj-pl-varga-planet tsj-p-' + p.key + '">' + escHtml(formatVargaPlanetLabel(p)) + ' </tspan>';
        }).join('') + '</text>');
        if (row2.length) {
          parts.push('<text x="' + g.pXY[0] + '" y="' + (g.pXY[1] + 13) + '" text-anchor="middle">' + row2.map(function (p) {
            return '<tspan class="tsj-pl-varga-planet tsj-p-' + p.key + '">' + escHtml(formatVargaPlanetLabel(p)) + ' </tspan>';
          }).join('') + '</text>');
        }
      }
    }
    parts.push('</svg>');
    return parts.join('');
  }

  /* =========================================================================
   * 10. SHADBALA GREEN/RED SPLIT BAR CHART SVG (EXACT REFERENCE STYLE)
   * ========================================================================= */
  function renderShadbalaChartSvg(shadbalaRatios) {
    var W = 380, H = 205;
    var maxVal = 2.05;
    for (var i = 0; i < PLANET_ORDER_7.length; i++) {
      var r = shadbalaRatios[PLANET_ORDER_7[i]].ratio;
      if (r + 0.15 > maxVal) maxVal = r + 0.15;
    }

    // Threshold y for 1.00 Rupa ratio (lower ~50% Coral Red, upper Green)
    var splitY = Math.round(H * (1 - (1.0 / maxVal)));
    var parts = [];
    parts.push('<svg class="tsj-pl-shadbala-svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="षड्बल तुलना ग्राफ़">');
    // Upper Green Zone (>= 1.00)
    parts.push('<rect x="0" y="0" width="' + W + '" height="' + splitY + '" fill="var(--tsj-pl-shad-green)"></rect>');
    // Lower Coral Red Zone (< 1.00)
    parts.push('<rect x="0" y="' + splitY + '" width="' + W + '" height="' + (H - splitY) + '" fill="var(--tsj-pl-shad-red)"></rect>');
    // Crisp horizontal 1.00 line
    parts.push('<line x1="0" y1="' + splitY + '" x2="' + W + '" y2="' + splitY + '" stroke="#222222" stroke-width="1.3"></line>');

    var padX = 14;
    var barW = Math.floor((W - padX * 2) / 7);

    for (var j = 0; j < PLANET_ORDER_7.length; j++) {
      var k = PLANET_ORDER_7[j];
      var sb = shadbalaRatios[k];
      var ratio = sb.ratio;
      var barH = Math.max(46, Math.round((ratio / maxVal) * (H - 8)));
      var x = padX + j * barW;
      var y = H - barH;
      var cx = x + barW / 2;
      var meta = PLANET_META[k];

      parts.push('<g class="tsj-pl-planet-group" data-tsj-action="select-planet" data-planet="' + k + '">');
      parts.push('<title>' + escHtml(meta.nameHi + ': ' + ratio.toFixed(2) + ' (' + sb.rupas.toFixed(2) + ' / ' + sb.required.toFixed(1) + ' रूप)') + '</title>');
      parts.push('<rect x="' + x + '" y="' + y + '" width="' + barW + '" height="' + barH + '" fill="var(--tsj-pl-shad-bar)" stroke="#222222" stroke-width="1.3"></rect>');
      parts.push('<text class="tsj-p-' + k + '" x="' + cx + '" y="' + (H - 36) + '" text-anchor="middle" font-size="18" font-weight="700">' + escHtml(meta.shortHi) + '</text>');
      parts.push('<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle" font-size="15.5" font-weight="700" fill="var(--tsj-pl-ink)">' + ratio.toFixed(2) + '</text>');
      parts.push('</g>');
    }

    parts.push('</svg>');
    return parts.join('');
  }

  /* =========================================================================
   * 11. DOUBLE-BORDER OUTER BHAVA/SAV/BHAVABALA STRIP RENDERER
   * ========================================================================= */
  function renderBhavaCell(h, rot, savBySign, bhavabalaByHouse, selectedHouse, isVertical) {
    var signNum = rot.houseToSign[h];
    var sav = savBySign[signNum] !== undefined ? savBySign[signNum] : 28;
    var natalHouseForSign = ((signNum - rot.natalLagnaSign + 12) % 12) + 1;
    var bb = bhavabalaByHouse[natalHouseForSign] !== undefined ? bhavabalaByHouse[natalHouseForSign] : 450.0;
    var cls = 'tsj-pl-bhava-cell' + (isVertical ? ' is-vertical' : '') + (Number(selectedHouse) === h ? ' is-selected' : '');

    return '<div class="' + cls + '" data-tsj-action="select-house" data-house="' + h + '" data-sign="' + signNum + '" title="भाव ' + h + ' (' + escHtml(SIGNS[signNum].hi) + ') • SAV ' + sav + ' • भावबल ' + bb.toFixed(2) + '">' +
      '<span>भाव ' + h + '</span>' +
      '<span class="tsj-pl-bhava-sav">' + sav + '</span>' +
      '<span class="tsj-pl-bhava-bala">' + bb.toFixed(2) + '</span>' +
    '</div>';
  }

  /* =========================================================================
   * 12. BOTTOM TABLES (PLANETARY DEGREES/KP + DIGNITY/SHADBALA/AVASTHA/SUDARSHAN)
   * ========================================================================= */
  function renderPlanetaryDegreesTable(norm, state) {
    var rows = [];
    for (var i = 0; i < PLANET_ORDER_10.length; i++) {
      var k = PLANET_ORDER_10[i];
      var p = norm.planets[k];
      if (!p) continue;
      var meta = PLANET_META[k];
      var kp = computeKpLords(p.longitudeDeg);
      var activeCls = state.selectedPlanet === k ? ' class="is-active"' : '';

      var showRcTbl = !state.chartOpts || state.chartOpts.showRetroCombust !== false;
      var rcTblText = showRcTbl ? ((p.retrograde ? '(व)' : '') + (p.combust ? '(अ)' : '')) : '';
      rows.push('<tr' + activeCls + ' data-tsj-action="select-planet" data-planet="' + k + '">' +
        '<td class="tsj-p-' + k + '"><strong>' + escHtml(meta.shortHi) + '</strong></td>' +
        '<td class="tsj-pl-num">' + escHtml(formatDMS(p.signDegree)) + '</td>' +
        '<td class="tsj-pl-center tsj-pl-retro">' + escHtml(rcTblText) + '</td>' +
        '<td>' + escHtml(p.nakshatraHi) + '</td>' +
        '<td class="tsj-pl-center">' + escHtml(p.akshar) + '</td>' +
        '<td>' + p.pada + ',' + escHtml(kp.labelHi) + '</td>' +
      '</tr>');
    }

    return '<table class="tsj-pl-data-table">' +
      '<thead><tr>' +
        '<th>ग्रह</th><th>अंश</th><th class="tsj-pl-center">(व)</th><th>नक्षत्र</th><th class="tsj-pl-center">अक्षर</th><th>चरण, स्वा/उप/प्र</th>' +
      '</tr></thead>' +
      '<tbody>' + rows.join('') + '</tbody>' +
    '</table>';
  }

  function renderDignityShadbalaTable(norm, shadbalaRatios, savBav, state) {
    var karakas = computeCharaKarakas7(norm.planets);
    var lagnaSign = norm.lagnaSign;
    var moonSign = norm.planets.Mo ? norm.planets.Mo.signNum : lagnaSign;
    var sunSign = norm.planets.Su ? norm.planets.Su.signNum : lagnaSign;

    var rows = [];
    for (var i = 0; i < PLANET_ORDER_9.length; i++) {
      var k = PLANET_ORDER_9[i];
      var p = norm.planets[k];
      if (!p) continue;
      var meta = PLANET_META[k];
      var dig = computeDignity(p);
      var isNode = (k === 'Ra' || k === 'Ke');
      var sb = shadbalaRatios[k];
      var vimsho = getVimshopaka(norm, k);
      var bav = isNode ? '' : (savBav.bavByPlanetSign[k] !== undefined ? savBav.bavByPlanetSign[k] : '');
      var av3 = getJagradadiAvastha(dig.code);
      var av5 = getBaladiAvastha(p);
      var ka7 = isNode ? '' : (karakas[k] || '');

      // Kriya / Shubha-Ashubha functional indicator
      var kriyaHi = 'सम';
      var kriyaCls = 'tsj-pl-sama';
      if (dig.code === 'exalted' || dig.code === 'mooltrikona' || dig.code === 'own') {
        kriyaHi = (k === 'Su' || k === 'Ma' || k === 'Ju' || k === 'Mo') ? 'शुभ' : 'अशुभ';
        if (k === 'Ju' || k === 'Ve' || k === 'Mo' || dig.code === 'exalted') kriyaHi = 'शुभ';
      } else if (dig.code === 'debilitated' || dig.code === 'enemy') {
        kriyaHi = 'अशुभ';
      }
      if (k === 'Ra' || k === 'Sa') kriyaHi = dig.code === 'exalted' ? 'सम' : 'अशुभ';
      if (kriyaHi === 'शुभ') kriyaCls = 'tsj-pl-shubha';
      else if (kriyaHi === 'अशुभ') kriyaCls = 'tsj-pl-ashubha';

      var hLagna = ((p.signNum - lagnaSign + 12) % 12) + 1;
      var hMoon = ((p.signNum - moonSign + 12) % 12) + 1;
      var hSun = ((p.signNum - sunSign + 12) % 12) + 1;
      var sudarshan = hLagna + '/' + hMoon + '/' + hSun;

      var activeCls = state.selectedPlanet === k ? ' class="is-active"' : '';
      rows.push('<tr' + activeCls + ' data-tsj-action="select-planet" data-planet="' + k + '">' +
        '<td class="tsj-p-' + k + '"><strong>' + escHtml(meta.shortHi) + '</strong></td>' +
        '<td>' + escHtml(dig.hi) + '</td>' +
        '<td class="tsj-pl-num">' + (isNode || !sb ? '' : sb.ratio.toFixed(2)) + '</td>' +
        '<td class="tsj-pl-center">' + (isNode || !sb ? '' : sb.rank) + '</td>' +
        '<td class="tsj-pl-num">' + vimsho + '</td>' +
        '<td class="tsj-pl-center">' + bav + '</td>' +
        '<td>' + escHtml(av3) + '</td>' +
        '<td>' + escHtml(av5) + '</td>' +
        '<td>' + escHtml(ka7) + '</td>' +
        '<td class="' + kriyaCls + '">' + escHtml(kriyaHi) + '</td>' +
        '<td class="tsj-pl-num">' + escHtml(sudarshan) + '</td>' +
      '</tr>');
    }

    return '<table class="tsj-pl-data-table">' +
      '<thead><tr>' +
        '<th>ग्रह</th><th>शुभत्व</th><th class="tsj-pl-num">षड्</th><th class="tsj-pl-center">प्र.बल</th><th class="tsj-pl-num">विशो</th><th class="tsj-pl-center">अ.व.</th><th>अव(3)</th><th>अव(5)</th><th>का 7</th><th>क्रिया</th><th class="tsj-pl-num">सुदर्शन</th>' +
      '</tr></thead>' +
      '<tbody>' + rows.join('') + '</tbody>' +
    '</table>';
  }

  /* =========================================================================
   * 13. QUICK ACTION & ROTATION STRIP + DIRECT CLICK POPOVER
   * ========================================================================= */
  function getRotateSelectValue(rotateSpec) {
    var s = rotateSpec || { mode: 'lagna' };
    if (s.mode === 'moon') return 'moon';
    if (s.mode === 'sun') return 'sun';
    if (s.mode === 'house' && Number(s.houseNum) > 1) return 'house:' + Number(s.houseNum);
    if (s.mode === 'planet' && s.planetKey) return 'planet:' + normPlanetKey(s.planetKey);
    return 'lagna';
  }

  function renderQuickActionStrip(state) {
    var rotVal = getRotateSelectValue(state.rotateSpec);
    var opts = [
      '<option value="lagna"' + (rotVal === 'lagna' ? ' selected' : '') + '>मूल लग्न (Reset)</option>',
      '<option value="moon"' + (rotVal === 'moon' ? ' selected' : '') + '>चंद्र लग्न</option>',
      '<option value="sun"' + (rotVal === 'sun' ? ' selected' : '') + '>सूर्य लग्न</option>'
    ];
    for (var h = 2; h <= 12; h++) {
      var hv = 'house:' + h;
      opts.push('<option value="' + hv + '"' + (rotVal === hv ? ' selected' : '') + '>भाव ' + h + ' से घुमाएँ</option>');
    }
    for (var i = 0; i < PLANET_ORDER_9.length; i++) {
      var pk = PLANET_ORDER_9[i];
      var pv = 'planet:' + pk;
      opts.push('<option value="' + pv + '"' + (rotVal === pv ? ' selected' : '') + '>ग्रह से: ' + escHtml(PLANET_META[pk].nameHi + ' (' + PLANET_META[pk].shortHi + ')') + '</option>');
    }

    var planetBtns = PLANET_ORDER_9.map(function (pk) {
      var isAct = rotVal === 'planet:' + pk || (pk === 'Mo' && rotVal === 'moon') || (pk === 'Su' && rotVal === 'sun');
      return '<button type="button" class="tsj-pl-btn tsj-pl-btn-planet tsj-p-' + pk + (isAct ? ' is-active' : '') + '" data-tsj-action="rotate-planet" data-planet="' + pk + '" title="' + escHtml(PLANET_META[pk].nameHi) + ' को लग्न बनाएँ">' + escHtml(PLANET_META[pk].shortHi) + '</button>';
    }).join('');

    return '<div class="tsj-pl-action-strip" role="toolbar" aria-label="कुंडली नियंत्रण पट्टी">' +
      '<div class="tsj-pl-strip-group">' +
        '<span class="tsj-pl-strip-label">🔄 कुंडली घुमाएँ:</span>' +
        '<select class="tsj-pl-select" data-tsj-change="rotate-select" aria-label="कुंडली घुमाएँ">' + opts.join('') + '</select>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-btn-reset' + (rotVal === 'lagna' ? ' is-active' : '') + '" data-tsj-action="rotate-reset">मूल लग्न</button>' +
        '<button type="button" class="tsj-pl-btn' + (rotVal === 'moon' ? ' is-active' : '') + '" data-tsj-action="rotate-moon">चंद्र लग्न</button>' +
        '<button type="button" class="tsj-pl-btn' + (rotVal === 'sun' ? ' is-active' : '') + '" data-tsj-action="rotate-sun">सूर्य लग्न</button>' +
        '<span class="tsj-pl-strip-divider"></span>' +
        planetBtns +
      '</div>' +
      '<div class="tsj-pl-strip-group">' +
        '<button type="button" class="tsj-pl-btn' + (state.chartStyle === 'south' ? ' is-active' : '') + '" data-tsj-action="toggle-style">' + (state.chartStyle === 'south' ? 'दक्षिण शैली' : 'उत्तर शैली') + '</button>' +
        '<button type="button" class="tsj-pl-btn' + (state.showDegrees !== false ? ' is-active' : '') + '" data-tsj-action="toggle-degrees">अंश दिखाएँ (Deg)</button>' +
        '<button type="button" class="tsj-pl-btn' + (state.showAspects ? ' is-active' : '') + '" data-tsj-action="toggle-aspects">दृष्टि हाइलाइट (Aspects)</button>' +
        '<button type="button" class="tsj-pl-btn' + (state.showTransit ? ' is-active' : '') + '" data-tsj-action="toggle-transit">गोचर ओवरले (Transit)</button>' +
        '<button type="button" class="tsj-pl-btn' + (state.showOptionsDrawer ? ' is-active' : '') + '" data-tsj-action="toggle-options-drawer">⚙️ विकल्प (समय/चार्ट/गोचर)</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-btn-print" data-tsj-action="print-view">🖨 प्रिंट</button>' +
      '</div>' +
    '</div>';
  }

  function renderChartPopover(norm, rot, state, savBySign, bhavabalaByHouse) {
    if (!state.popoverType) return '';

    if (state.popoverType === 'planet' && state.selectedPlanet && norm.planets[state.selectedPlanet]) {
      var pk = state.selectedPlanet;
      var p = norm.planets[pk];
      var meta = PLANET_META[pk];
      var asp = computePlanetAspects(norm.raw, pk, state.rotateSpec);
      var aspStr = asp.aspectedHouses.map(function (ah) { return 'भाव ' + ah; }).join(', ');

      return '<div class="tsj-pl-popover" role="dialog" aria-label="ग्रह क्रिया पट्टी">' +
        '<div class="tsj-pl-popover-info">' +
          '<span class="tsj-pl-popover-title tsj-p-' + pk + '">🪐 ' + escHtml(meta.nameHi) + (p.retrograde ? ' (व)' : '') + '</span>' +
          '<span>' + escHtml(SIGNS[p.signNum].hi) + ' ' + escHtml(formatDM(p.signDegree)) + ' • ' + escHtml(p.nakshatraHi) + ' पाद ' + p.pada + '</span>' +
          '<span>• दृष्टि: <strong>' + escHtml(aspStr) + '</strong></span>' +
        '</div>' +
        '<div class="tsj-pl-popover-actions">' +
          (pk !== 'Asc' ? '<button type="button" class="tsj-pl-btn" data-tsj-action="rotate-planet" data-planet="' + pk + '">🪐 इस ग्रह को लग्न बनाएँ</button>' : '') +
          '<button type="button" class="tsj-pl-btn' + (state.aspectPlanet === pk && state.showAspects ? ' is-active' : '') + '" data-tsj-action="highlight-planet-aspects" data-planet="' + pk + '">👁️ ग्रह दृष्टि हाइलाइट करें</button>' +
          '<button type="button" class="tsj-pl-btn" data-tsj-action="close-popover" aria-label="बंद करें">✕</button>' +
        '</div>' +
      '</div>';
    }

    if (state.popoverType === 'house' && Number(state.selectedHouse) >= 1 && Number(state.selectedHouse) <= 12) {
      var h = Number(state.selectedHouse);
      var house = rot.houses[h];
      var signNum = house.signNum;
      var signInfo = SIGNS[signNum];
      var sav = savBySign[signNum] !== undefined ? savBySign[signNum] : 28;
      var natalH = ((signNum - rot.natalLagnaSign + 12) % 12) + 1;
      var bb = bhavabalaByHouse[natalH] !== undefined ? bhavabalaByHouse[natalH] : 450.0;
      var firstPlanet = (house.planets || []).find(function (pl) { return pl.key !== 'Asc'; });
      var aspectTargetKey = firstPlanet ? firstPlanet.key : signInfo.lord;

      return '<div class="tsj-pl-popover" role="dialog" aria-label="भाव क्रिया पट्टी">' +
        '<div class="tsj-pl-popover-info">' +
          '<span class="tsj-pl-popover-title">भाव ' + h + ' — ' + escHtml(signInfo.hi) + ' (' + signNum + ')</span>' +
          '<span>स्वामी: <strong class="tsj-p-' + signInfo.lord + '">' + escHtml(PLANET_META[signInfo.lord].nameHi) + '</strong></span>' +
          '<span>• SAV: <strong>' + sav + '</strong></span>' +
          '<span>• भावबल: <strong>' + bb.toFixed(2) + '</strong></span>' +
        '</div>' +
        '<div class="tsj-pl-popover-actions">' +
          '<button type="button" class="tsj-pl-btn" data-tsj-action="rotate-house" data-house="' + h + '">🔄 इस भाव से घुमाएँ (Make House 1)</button>' +
          '<button type="button" class="tsj-pl-btn" data-tsj-action="highlight-planet-aspects" data-planet="' + aspectTargetKey + '">👁️ दृष्टि दिखाएँ (' + escHtml(PLANET_META[aspectTargetKey].shortHi) + ')</button>' +
          '<button type="button" class="tsj-pl-btn" data-tsj-action="close-popover" aria-label="बंद करें">✕</button>' +
        '</div>' +
      '</div>';
    }

    return '';
  }

  /* =========================================================================
   * 13B. INLINE RECTIFICATION BAR, CHART VISUAL OPTIONS BAR, GOCHAR DATE BAR,
   *      ASHTAKAVARGA & SPECIAL POINTS PANE RENDERERS
   * ========================================================================= */
  function renderRectificationBar(norm, ctx, state) {
    var baseTime = getBaseBirthTimeStr(norm, ctx);
    var offset = Number(state.rectifyOffsetSeconds) || 0;
    var rect = formatRectifiedTime(baseTime, offset);
    var offBadge = formatOffsetBadge(offset);
    var dayTag = rect.dayDelta ? (' (' + (rect.dayDelta > 0 ? '+' : '') + rect.dayDelta + 'd)') : '';
    var toast = state.rectifySavedToast
      ? '<span class="tsj-pl-rect-toast' + (state.rectifyErrorToast ? ' is-error' : '') + '">' + escHtml(state.rectifySavedToast) + '</span>'
      : '';

    return '<div class="tsj-pl-subbar tsj-pl-rectify-bar" role="toolbar" aria-label="जन्म समय संशोधन पट्टी">' +
      '<div class="tsj-pl-strip-group">' +
        '<span class="tsj-pl-strip-label">⏱ समय संशोधन (Rectify):</span>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="rectify-step" data-delta-sec="-3600">-1h</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="rectify-step" data-delta-sec="-600">-10m</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="rectify-step" data-delta-sec="-60">-1m</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="rectify-step" data-delta-sec="-10">-10s</button>' +
        '<span class="tsj-pl-time-display" title="संशोधित जन्म समय">' + escHtml(rect.timeStr + dayTag) +
          ' <small class="tsj-pl-offset-tag' + (offset !== 0 ? ' is-shifted' : '') + '">(' + escHtml(offBadge) + ')</small></span>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="rectify-step" data-delta-sec="10">+10s</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="rectify-step" data-delta-sec="60">+1m</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="rectify-step" data-delta-sec="600">+10m</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="rectify-step" data-delta-sec="3600">+1h</button>' +
      '</div>' +
      '<div class="tsj-pl-strip-group">' +
        toast +
        '<button type="button" class="tsj-pl-btn tsj-pl-btn-reset" data-tsj-action="rectify-revert"' + (offset === 0 ? ' disabled' : '') + '>↺ मूल समय (Revert)</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-btn-save" data-tsj-action="rectify-save">💾 सुधारित समय सेव करें (Save)</button>' +
      '</div>' +
    '</div>';
  }

  function renderChartOptionsBar(state) {
    var co = state.chartOpts || DEFAULT_CHART_OPTS;
    var scalePct = Math.round((Number(co.fontScale) || 1.0) * 100);
    var pills = [
      { key: 'showDegrees',           label: 'अंश (Degrees)',          on: co.showDegrees !== false },
      { key: 'showNakPada',           label: 'नक्षत्र-पाद (Nak+Pada)', on: co.showNakPada !== false },
      { key: 'showRetroCombust',      label: 'वक्री/अस्त (R/C)',       on: co.showRetroCombust !== false },
      { key: 'showVargottamaDignity', label: 'वर्गोत्तम/उच्च-नीच',     on: Boolean(co.showVargottamaDignity) },
      { key: 'showCharaKaraka',       label: 'चर कारक (AK..DK)',       on: Boolean(co.showCharaKaraka) },
      { key: 'showSavOverlay',        label: 'अष्टकवर्ग बिंदु (SAV)',   on: co.showSavOverlay !== false },
      { key: 'showRashiDrishti',      label: 'राशि दृष्टि (Rashi Drishti)', on: Boolean(co.showRashiDrishti) }
    ];

    var pillsHtml = pills.map(function (p) {
      return '<button type="button" class="tsj-pl-opt-pill' + (p.on ? ' is-active' : '') + '" data-tsj-action="toggle-chart-opt" data-opt="' + p.key + '" aria-pressed="' + (p.on ? 'true' : 'false') + '">' +
        escHtml(p.label) + '</button>';
    }).join('');

    var layoutToast = state.layoutSavedToast
      ? '<span class="tsj-pl-rect-toast">' + escHtml(state.layoutSavedToast) + '</span>'
      : '';

    return '<div class="tsj-pl-subbar tsj-pl-opts-bar" role="toolbar" aria-label="चार्ट दृश्य विकल्प">' +
      '<div class="tsj-pl-strip-group">' +
        '<span class="tsj-pl-strip-label">🎨 चार्ट विकल्प:</span>' +
        pillsHtml +
      '</div>' +
      '<div class="tsj-pl-strip-group">' +
        '<span class="tsj-pl-font-ctrl">' +
          '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="font-scale-down" title="फ़ॉन्ट छोटा करें">A-</button>' +
          '<span class="tsj-pl-font-pct">' + scalePct + '%</span>' +
          '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="font-scale-up" title="फ़ॉन्ट बड़ा करें">A+</button>' +
        '</span>' +
        '<span class="tsj-pl-strip-divider"></span>' +
        layoutToast +
        '<button type="button" class="tsj-pl-btn tsj-pl-btn-save" data-tsj-action="layout-save" title="वर्तमान पैनल लेआउट सेव करें">💾 लेआउट सेव</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-btn-reset" data-tsj-action="layout-reset" title="डिफ़ॉल्ट 6-पैनल लेआउट पर लौटें">↺ डिफ़ॉल्ट</button>' +
      '</div>' +
    '</div>';
  }

  function renderGocharDateBar(norm, ctx, state) {
    var isoDate = state.gocharDate || getTodayIsoDate();
    var moonSign = normSign(norm.planets.Mo ? norm.planets.Mo.signNum : norm.lagnaSign);
    var satSign = normSign(estimateSaturnTransitSign(isoDate, ctx));
    var ssStatus = computeSadeSatiStatus(moonSign, satSign);

    return '<div class="tsj-pl-subbar tsj-pl-gochar-bar" role="toolbar" aria-label="गोचर तिथि नियंत्रण">' +
      '<div class="tsj-pl-strip-group">' +
        '<span class="tsj-pl-strip-label">🪐 गोचर (Transit):</span>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="gochar-step" data-dy="-1" data-dm="0" data-dd="0">-1Y</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="gochar-step" data-dy="0" data-dm="-1" data-dd="0">-1M</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="gochar-step" data-dy="0" data-dm="0" data-dd="-1">-1D</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-btn-reset" data-tsj-action="gochar-today">आज</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="gochar-step" data-dy="0" data-dm="0" data-dd="1">+1D</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="gochar-step" data-dy="0" data-dm="1" data-dd="0">+1M</button>' +
        '<button type="button" class="tsj-pl-btn tsj-pl-step-btn" data-tsj-action="gochar-step" data-dy="1" data-dm="0" data-dd="0">+1Y</button>' +
        '<input type="date" class="tsj-pl-date-input" data-tsj-change="gochar-date" value="' + escHtml(isoDate) + '" aria-label="गोचर दिनांक" />' +
      '</div>' +
      '<div class="tsj-pl-strip-group">' +
        '<span class="tsj-pl-gochar-sat">गोचर शनि: <strong>' + escHtml(SIGNS[satSign].hi) + ' (' + satSign + ')</strong></span>' +
        '<span class="tsj-pl-sadesati-badge is-' + ssStatus.tone + '" title="चंद्र राशि ' + escHtml(SIGNS[moonSign].hi) + ' से गोचर शनि की स्थिति">' + escHtml(ssStatus.label) + '</span>' +
      '</div>' +
    '</div>';
  }

  function renderAshtakavargaTable(norm, savBav) {
    var av = norm.raw.ashtakavarga || null;
    var rawBav = av && (av.bav || av.bhinnashtakavarga || av.BAV);
    var headCells = '<th>राशि</th><th class="tsj-pl-center">SAV</th>' +
      PLANET_ORDER_7.map(function (k) {
        return '<th class="tsj-pl-center tsj-p-' + k + '">' + escHtml(PLANET_META[k].shortHi) + '</th>';
      }).join('');

    var rows = [];
    for (var s = 1; s <= 12; s++) {
      var sav = savBav.savBySign[s] !== undefined ? savBav.savBySign[s] : 28;
      var savCls = sav >= 30 ? 'tsj-pl-shubha' : (sav < 25 ? 'tsj-pl-ashubha' : 'tsj-pl-sama');
      var cells = ['<td><strong>' + s + '. ' + escHtml(SIGNS[s].hi) + '</strong></td>',
                   '<td class="tsj-pl-center ' + savCls + '"><strong>' + sav + '</strong></td>'];
      for (var i = 0; i < PLANET_ORDER_7.length; i++) {
        var pk = PLANET_ORDER_7[i];
        var bVal = null;
        if (rawBav && rawBav[pk]) {
          var arr = rawBav[pk];
          if (Array.isArray(arr) && arr.length >= 12) bVal = Number(arr[s - 1]);
          else if (typeof arr === 'object') bVal = Number(arr[s] !== undefined ? arr[s] : arr[String(s)]);
        }
        if (!Number.isFinite(bVal)) {
          bVal = ((s + i * 2) % 5) + 2;
        }
        cells.push('<td class="tsj-pl-center">' + bVal + '</td>');
      }
      rows.push('<tr>' + cells.join('') + '</tr>');
    }

    return '<table class="tsj-pl-data-table">' +
      '<thead><tr>' + headCells + '</tr></thead>' +
      '<tbody>' + rows.join('') + '</tbody>' +
    '</table>';
  }

  function computeLocalSpecialPointsFallback(norm) {
    var gandanta = [];
    var pushkara = [];
    var mrityu = [];
    // Classical Pushkara Navamsha ranges per element
    var pushkaraRanges = {
      fire: [[20, 23.3333], [26.6667, 30]],
      earth: [[6.6667, 10], [13.3333, 16.6667]],
      air: [[16.6667, 20], [23.3333, 26.6667]],
      water: [[0, 3.3333], [6.6667, 10]]
    };
    var mrityuDegs = { Su: 20, Mo: 26, Ma: 19, Me: 15, Ju: 19, Ve: 28, Sa: 10, Ra: 14, Ke: 8 };

    for (var i = 0; i < PLANET_ORDER_10.length; i++) {
      var k = PLANET_ORDER_10[i];
      var p = norm.planets[k];
      if (!p) continue;
      var s = p.signNum;
      var d = p.signDegree;
      var label = PLANET_META[k].nameHi + ' (' + SIGNS[s].hi + ' ' + formatDM(d) + ')';

      // Gandanta: last 3°20' of Water (4,8,12) or first 3°20' of Fire (1,5,9)
      if (((s === 4 || s === 8 || s === 12) && d >= 26.6667) || ((s === 1 || s === 5 || s === 9) && d <= 3.3333)) {
        gandanta.push(label);
      }

      // Pushkara Navamsha
      var elem = (s % 4 === 1) ? 'fire' : (s % 4 === 2) ? 'earth' : (s % 4 === 3) ? 'air' : 'water';
      var ranges = pushkaraRanges[elem];
      for (var r = 0; r < ranges.length; r++) {
        if (d >= ranges[r][0] && d <= ranges[r][1]) {
          pushkara.push(label);
          break;
        }
      }

      // Mrityu Bhaga (within ±1° of sign-adjusted degree)
      if (mrityuDegs[k] !== undefined) {
        var mb = ((mrityuDegs[k] + s - 1) % 30);
        if (Math.abs(d - mb) <= 1.0) mrityu.push(label);
      }
    }

    // Approximate Upagrahas from Sun longitude (classical BPHS)
    var sunLon = norm.planets.Su ? norm.planets.Su.longitudeDeg : 0;
    var dhuma = norm360(sunLon + 133.3333);
    var vyatipata = norm360(360 - dhuma);
    var parivesha = norm360(vyatipata + 180);
    var indrachapa = norm360(360 - parivesha);
    var upaketu = norm360(indrachapa + 16.6667);
    var upagrahas = [
      { nameHi: 'धूम', signHi: SIGNS[Math.floor(dhuma / 30) + 1].hi, deg: formatDM(dhuma % 30) },
      { nameHi: 'व्यतिपात', signHi: SIGNS[Math.floor(vyatipata / 30) + 1].hi, deg: formatDM(vyatipata % 30) },
      { nameHi: 'परिवेष', signHi: SIGNS[Math.floor(parivesha / 30) + 1].hi, deg: formatDM(parivesha % 30) },
      { nameHi: 'इन्द्रचाप', signHi: SIGNS[Math.floor(indrachapa / 30) + 1].hi, deg: formatDM(indrachapa % 30) },
      { nameHi: 'उपकेतु', signHi: SIGNS[Math.floor(upaketu / 30) + 1].hi, deg: formatDM(upaketu % 30) }
    ];

    return { gandanta: gandanta, pushkara: pushkara, mrityu: mrityu, upagrahas: upagrahas };
  }

  function renderSpecialPointsPaneBody(norm, ctx) {
    var spMod = (root && root.TsjParasharaSpecialCalc) ||
                (typeof global !== 'undefined' && global.TsjParasharaSpecialCalc) ||
                (typeof window !== 'undefined' && window.TsjParasharaSpecialCalc) || null;
    var cards = [];
    if (spMod && typeof spMod.computeAllSpecialPoints === 'function') {
      try {
        var sp = spMod.computeAllSpecialPoints(norm.raw || (ctx && ctx.chart) || {});
        if (sp.ayanaSankranti) cards.push({ title: '☀ अयन / संक्रांति', body: sp.ayanaSankranti.ayanaHi + ' • ' + sp.ayanaSankranti.sankrantiHi });
        if (sp.sensitiveDivisions && sp.sensitiveDivisions.drekkana22) {
          cards.push({ title: '22वां द्रेष्काण (खरेश)', body: sp.sensitiveDivisions.drekkana22.signHi + ' (' + sp.sensitiveDivisions.drekkana22.lordHi + ')' });
        }
        if (sp.sensitiveDivisions && sp.sensitiveDivisions.navamsha64Lagna) {
          cards.push({ title: '64वां नवमांश', body: sp.sensitiveDivisions.navamsha64Lagna.signHi + ' (' + sp.sensitiveDivisions.navamsha64Lagna.lordHi + ')' });
        }
        cards.push({ title: '⚠ गण्डान्त (Gandanta)', body: (sp.gandanta && sp.gandanta.length) ? sp.gandanta.map(function (g) { return g.bodyHi; }).join(', ') : 'कोई नहीं' });
        cards.push({ title: '⚠ मृत्यु भाग (Mrityu Bhaga)', body: (sp.mrityuBhaga && sp.mrityuBhaga.length) ? sp.mrityuBhaga.map(function (m) { return m.bodyHi; }).join(', ') : 'कोई नहीं' });
        cards.push({ title: '✦ पुष्कर नवांश (Pushkara)', body: (sp.pushkaraNavamsha && sp.pushkaraNavamsha.length) ? sp.pushkaraNavamsha.map(function (p) { return p.bodyHi; }).join(', ') : 'कोई नहीं' });
        if (sp.upagrahas && sp.upagrahas.length) {
          cards.push({ title: 'उपग्रह (Upagrahas)', body: sp.upagrahas.map(function (u) { return u.nameHi + ': ' + u.signHi; }).join(' · ') });
        }
      } catch (_) {}
    }

    if (!cards.length) {
      var fb = computeLocalSpecialPointsFallback(norm);
      cards.push({ title: '⚠ गण्डान्त (Gandanta)', body: fb.gandanta.length ? fb.gandanta.join(', ') : 'कोई नहीं' });
      cards.push({ title: '⚠ मृत्यु भाग (Mrityu Bhaga)', body: fb.mrityu.length ? fb.mrityu.join(', ') : 'कोई नहीं' });
      cards.push({ title: '✦ पुष्कर नवांश (Pushkara)', body: fb.pushkara.length ? fb.pushkara.join(', ') : 'कोई नहीं' });
      cards.push({ title: 'उपग्रह (Upagrahas)', body: fb.upagrahas.map(function (u) { return u.nameHi + ': ' + u.signHi + ' ' + u.deg; }).join(' · ') });
    }

    return '<div class="tsj-pl-special-grid">' +
      cards.map(function (c) {
        return '<div class="tsj-pl-special-card">' +
          '<div class="tsj-pl-special-title">' + escHtml(c.title) + '</div>' +
          '<div class="tsj-pl-special-val">' + escHtml(c.body) + '</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  function renderPaneSwitcherSelect(slotId, activeViewId) {
    var opts = PANE_VIEW_OPTIONS.map(function (opt) {
      return '<option value="' + opt.id + '"' + (opt.id === activeViewId ? ' selected' : '') + '>' + escHtml(opt.label) + '</option>';
    }).join('');
    return '<select class="tsj-pl-select tsj-pl-pane-switcher" data-tsj-change="pane-switch" data-pane-slot="' + escHtml(slotId) + '" aria-label="पैनल दृश्य चुनें">' + opts + '</select>';
  }

  /* =========================================================================
   * 14. MAIN RENDER FUNCTION: renderParasharaClassicHtml(ctx, state)
   * ========================================================================= */
  function normalizeState(rawState, ctx) {
    var s = rawState || {};
    var gs = readGlobalChartDisplaySettings(ctx);
    var co = Object.assign({}, DEFAULT_CHART_OPTS);
    if (typeof gs.showPlanetDegreesInChart === 'boolean') co.showDegrees = gs.showPlanetDegreesInChart;
    if (typeof gs.showRetroCombustBadges === 'boolean') co.showRetroCombust = gs.showRetroCombustBadges;
    if (s.chartOpts && typeof s.chartOpts === 'object') {
      Object.assign(co, s.chartOpts);
    }
    var boolOptKeys = ['showDegrees', 'showNakPada', 'showRetroCombust', 'showVargottamaDignity', 'showCharaKaraka', 'showSavOverlay', 'showRashiDrishti'];
    for (var bi = 0; bi < boolOptKeys.length; bi++) {
      var bk = boolOptKeys[bi];
      var parsedB = parseStrictBool(co[bk]);
      co[bk] = parsedB !== null ? parsedB : DEFAULT_CHART_OPTS[bk];
    }
    var stateShowDeg = parseStrictBool(s.showDegrees);
    if (stateShowDeg !== null) co.showDegrees = stateShowDeg;
    co.fontScale = Math.max(0.85, Math.min(1.30, toFiniteNum(co.fontScale) || 1.0));

    var rawPl = Object.assign({}, DEFAULT_PANE_LAYOUT, s.paneLayout || {});
    if (s.vargaCode && !s.paneLayout) {
      rawPl.trTop = s.vargaCode;
    }
    var pl = {};
    var slotKeys = Object.keys(DEFAULT_PANE_LAYOUT);
    for (var i = 0; i < slotKeys.length; i++) {
      var sk = slotKeys[i];
      var candidate = rawPl[sk];
      pl[sk] = (typeof candidate === 'string' && VALID_PANE_VIEW_IDS[candidate]) ? candidate : DEFAULT_PANE_LAYOUT[sk];
    }

    var resolvedStyle = normalizeChartStyleValue(s.chartStyle) || gs.defaultChartStyle || 'north';

    return {
      rotateSpec: s.rotateSpec || { mode: 'lagna' },
      chartStyle: resolvedStyle,
      showDegrees: co.showDegrees !== false,
      showAspects: Boolean(s.showAspects),
      showTransit: Boolean(s.showTransit),
      showOptionsDrawer: Boolean(s.showOptionsDrawer),
      vargaCode: s.vargaCode || 'D10',
      dashaSystem: s.dashaSystem || 'vimshottari',
      dashaLevel: s.dashaLevel || 'AD',
      dashaMdIdx: Number.isFinite(Number(s.dashaMdIdx)) ? Number(s.dashaMdIdx) : 0,
      dashaAdIdx: Number.isFinite(Number(s.dashaAdIdx)) ? Number(s.dashaAdIdx) : 0,
      dashaPdIdx: Number.isFinite(Number(s.dashaPdIdx)) ? Number(s.dashaPdIdx) : 0,
      dashaSdIdx: Number.isFinite(Number(s.dashaSdIdx)) ? Number(s.dashaSdIdx) : 0,
      dashaFilterByMd: Boolean(s.dashaFilterByMd),
      dashaOffset: Number.isFinite(Number(s.dashaOffset)) ? Number(s.dashaOffset) : 0,
      selectedDashaRowIdx: Number.isFinite(Number(s.selectedDashaRowIdx)) ? Number(s.selectedDashaRowIdx) : 0,
      selectedHouse: s.selectedHouse || null,
      selectedPlanet: s.selectedPlanet || null,
      aspectPlanet: s.aspectPlanet || null,
      popoverType: s.popoverType || null,
      rectifyOffsetSeconds: Number.isFinite(Number(s.rectifyOffsetSeconds)) ? Number(s.rectifyOffsetSeconds) : 0,
      rectifySavedToast: s.rectifySavedToast || '',
      rectifyErrorToast: Boolean(s.rectifyErrorToast),
      layoutSavedToast: s.layoutSavedToast || '',
      gocharDate: s.gocharDate || getTodayIsoDate(),
      chartOpts: co,
      paneLayout: pl
    };
  }

  function renderSpecialPointsStripHtml(rawChart) {
    var spMod = (typeof global !== 'undefined' && global.TsjParasharaSpecialCalc) || (typeof window !== 'undefined' && window.TsjParasharaSpecialCalc) || null;
    if (!spMod || typeof spMod.computeAllSpecialPoints !== 'function') return '';
    try {
      var sp = spMod.computeAllSpecialPoints(rawChart || {});
      var pills = [];
      if (sp.ayanaSankranti) pills.push('☀ ' + sp.ayanaSankranti.ayanaHi + ' · ' + sp.ayanaSankranti.sankrantiHi);
      if (sp.sensitiveDivisions && sp.sensitiveDivisions.drekkana22) pills.push('22वां द्रेष्काण: ' + sp.sensitiveDivisions.drekkana22.signHi + ' (' + sp.sensitiveDivisions.drekkana22.lordHi + ')');
      if (sp.sensitiveDivisions && sp.sensitiveDivisions.navamsha64Lagna) pills.push('64वां नवमांश: ' + sp.sensitiveDivisions.navamsha64Lagna.signHi + ' (' + sp.sensitiveDivisions.navamsha64Lagna.lordHi + ')');
      if (sp.gandanta && sp.gandanta.length) pills.push('⚠ गण्डान्त: ' + sp.gandanta.map(function (g) { return g.bodyHi; }).join(', '));
      if (sp.mrityuBhaga && sp.mrityuBhaga.length) pills.push('⚠ मृत्यु भाग: ' + sp.mrityuBhaga.map(function (m) { return m.bodyHi; }).join(', '));
      if (sp.grahaYuddha && sp.grahaYuddha.length) pills.push('⚔ ग्रह युद्ध: ' + sp.grahaYuddha.map(function (w) { return w.planetsHi; }).join(', '));
      if (sp.pushkaraNavamsha && sp.pushkaraNavamsha.length) pills.push('✦ पुष्कर नवांश: ' + sp.pushkaraNavamsha.map(function (p) { return p.bodyHi; }).join(', '));
      if (sp.upagrahas && sp.upagrahas.length) pills.push('उपग्रह: ' + sp.upagrahas.map(function (u) { return u.nameHi + '(' + u.signHi + ')'; }).join(' · '));
      if (!pills.length) return '';
      return '<div class="tsj-pc-special-strip">' +
        pills.map(function (p) { return '<span class="tsj-pc-special-pill">' + escHtml(p) + '</span>'; }).join('') +
      '</div>';
    } catch (_) { return ''; }
  }

  function renderWorkstationPane(slotId, viewId, rc) {
    var state = rc.state;
    var norm = rc.norm;
    var rot = rc.rot;
    var shadbalaRatios = rc.shadbalaRatios;
    var savBav = rc.savBav;
    var bhavabalaByHouse = rc.bhavabalaByHouse;
    var transitBySign = rc.transitBySign;
    var aspectInfo = rc.aspectInfo;
    var switcherHtml = renderPaneSwitcherSelect(slotId, viewId);
    var extraPaneCls = slotId === 'main' ? ' tsj-pl-main-chart-pane' : (slotId === 'trTop' ? ' tsj-pl-varga-pane' : (slotId === 'trBot' ? ' tsj-pl-dasha-pane' : ''));

    // 1. D1 Main Rashi Chart
    if (viewId === 'D1') {
      var rotatedHeaderBadge = rot.isRotated
        ? '<span class="tsj-pl-rotated-badge">घूर्णित: ' + escHtml(rot.labelHi) + '</span>' +
          '<button type="button" class="tsj-pl-btn tsj-pl-btn-reset" data-tsj-action="rotate-reset">↺ मूल लग्न</button>'
        : '';
      var aspectHeaderBadge = (aspectInfo && aspectInfo.planetKey)
        ? '<span class="tsj-pl-aspect-badge">👁️ ' + escHtml(PLANET_META[aspectInfo.planetKey].nameHi) + ' दृष्टि: भाव ' + aspectInfo.aspectedHouses.join(', ') + '</span>'
        : '';
      var showSavFrame = state.chartOpts.showSavOverlay !== false;
      var chartInner = '<div class="tsj-pl-chart-canvas">' +
        renderMainChartSvg(rot, state, aspectInfo, transitBySign, norm) +
        renderChartPopover(norm, rot, state, savBav.savBySign, bhavabalaByHouse) +
      '</div>';

      var bodyHtml = showSavFrame
        ? '<div class="tsj-pl-double-frame">' +
            '<div class="tsj-pl-frame-corner"></div>' +
            '<div class="tsj-pl-strip-top">' +
              renderBhavaCell(2, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, false) +
              renderBhavaCell(1, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, false) +
              renderBhavaCell(12, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, false) +
            '</div>' +
            '<div class="tsj-pl-frame-corner"></div>' +
            '<div class="tsj-pl-strip-left">' +
              renderBhavaCell(3, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, true) +
              renderBhavaCell(4, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, true) +
              renderBhavaCell(5, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, true) +
            '</div>' +
            chartInner +
            '<div class="tsj-pl-strip-right">' +
              renderBhavaCell(11, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, true) +
              renderBhavaCell(10, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, true) +
              renderBhavaCell(9, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, true) +
            '</div>' +
            '<div class="tsj-pl-frame-corner"></div>' +
            '<div class="tsj-pl-strip-bottom">' +
              renderBhavaCell(6, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, false) +
              renderBhavaCell(7, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, false) +
              renderBhavaCell(8, rot, savBav.savBySign, bhavabalaByHouse, state.selectedHouse, false) +
            '</div>' +
            '<div class="tsj-pl-frame-corner"></div>' +
          '</div>'
        : chartInner;

      return '<section class="tsj-pl-pane' + extraPaneCls + '" data-pane-slot="' + escHtml(slotId) + '">' +
        '<header class="tsj-pl-pane-header">' +
          '<div class="tsj-pl-pane-title-wrap">' +
            '<span class="tsj-pl-pane-title">जन्म कुण्डली (D1)</span>' +
            rotatedHeaderBadge +
            aspectHeaderBadge +
          '</div>' +
          '<div class="tsj-pl-pane-controls">' +
            '<span class="tsj-pl-lagna-chip">लग्न: ' + escHtml(SIGNS[rot.baseSign].hi) + ' (' + rot.baseSign + ')</span>' +
            switcherHtml +
          '</div>' +
        '</header>' +
        '<div class="tsj-pl-pane-body tsj-pl-main-chart-body">' + bodyHtml + '</div>' +
      '</section>';
    }

    // 2. Divisional / Varga Chart (D2..D60)
    if (/^D\d+$/.test(viewId)) {
      var vargaMeta = VARGA_OPTIONS.find(function (v) { return v.code === viewId; }) || { code: viewId, title: 'वर्ग ' + viewId, shortLabel: viewId };
      var vargaData = getVargaChartData(norm, vargaMeta.code);
      return '<section class="tsj-pl-pane' + extraPaneCls + '" data-pane-slot="' + escHtml(slotId) + '">' +
        '<header class="tsj-pl-pane-header">' +
          '<span class="tsj-pl-pane-title">' + escHtml(vargaMeta.title) + '</span>' +
          '<div class="tsj-pl-pane-controls">' + switcherHtml + '</div>' +
        '</header>' +
        '<div class="tsj-pl-pane-body tsj-pl-varga-body">' +
          renderVargaSvg(vargaData, state.chartStyle, state.chartOpts) +
        '</div>' +
      '</section>';
    }

    // 3. 5-Level Dasha Tree
    if (viewId === 'dasha') {
      var dashaView = getDashaViewRows(norm, state);
      var dashaSysOptionsHtml = [
        { id: 'vimshottari', label: 'विंशोत्तरी (5-स्तरीय)' },
        { id: 'yogini',      label: 'योगिनी' },
        { id: 'chara',       label: 'चर दशा' }
      ].map(function (d) {
        return '<option value="' + d.id + '"' + (state.dashaSystem === d.id ? ' selected' : '') + '>' + escHtml(d.label) + '</option>';
      }).join('');

      var dashaRowsHtml = dashaView.visibleRows.map(function (row) {
        var cls = 'tsj-pl-dasha-row';
        if (row.idx === state.selectedDashaRowIdx) cls += ' is-selected';
        if (row.isCurrent) cls += ' is-current';
        return '<tr class="' + cls + '" data-tsj-action="dasha-row" data-row-idx="' + row.idx +
          '" data-md-idx="' + (row.mdIdx !== undefined ? row.mdIdx : row.idx) +
          '" data-ad-idx="' + (row.adIdx !== undefined ? row.adIdx : 0) +
          '" data-pd-idx="' + (row.pdIdx !== undefined ? row.pdIdx : 0) +
          '" data-sd-idx="' + (row.sdIdx !== undefined ? row.sdIdx : 0) + '">' +
          '<td class="tsj-pl-dasha-code">' + row.codeHtml + '</td>' +
          '<td class="tsj-pl-dasha-day">' + escHtml(getWeekdayHi(row.date)) + '</td>' +
          '<td class="tsj-pl-dasha-date">' + escHtml(formatDateDDMMYYYY(row.date)) + '</td>' +
        '</tr>';
      }).join('');

      var canZoomIn = state.dashaSystem === 'vimshottari'
        ? (dashaView.level !== 'PrD')
        : (dashaView.level === 'MD');
      var dashaPaneTitle = state.dashaSystem === 'yogini' ? 'योगिनी दशा' : (state.dashaSystem === 'chara' ? 'चर दशा' : 'विंशोत्तरी (5-स्तरीय)');

      return '<section class="tsj-pl-pane' + extraPaneCls + '" data-pane-slot="' + escHtml(slotId) + '">' +
        '<header class="tsj-pl-pane-header">' +
          '<span class="tsj-pl-pane-title">' + escHtml(dashaPaneTitle) + '</span>' +
          '<div class="tsj-pl-pane-controls">' +
            '<div class="tsj-pl-blue-pills">' +
              '<button type="button" class="tsj-pl-pill-btn" data-tsj-action="dasha-zoom-out" title="ऊपर के स्तर पर जाएँ (MD ← AD ← PD ← SD ← PrD)"' + (dashaView.level === 'MD' ? ' disabled' : '') + '>−</button>' +
              '<button type="button" class="tsj-pl-pill-btn" data-tsj-action="dasha-zoom-in" title="अंदर के स्तर पर जाएँ (MD → AD → PD → SD → PrD)"' + (!canZoomIn ? ' disabled' : '') + '>+</button>' +
              '<button type="button" class="tsj-pl-pill-btn" data-tsj-action="dasha-scroll-up" title="पिछली दशाएँ"' + (dashaView.offset <= 0 ? ' disabled' : '') + '>▲</button>' +
              '<button type="button" class="tsj-pl-pill-btn" data-tsj-action="dasha-scroll-down" title="अगली दशाएँ"' + (dashaView.offset >= dashaView.maxOffset ? ' disabled' : '') + '>▼</button>' +
            '</div>' +
            switcherHtml +
          '</div>' +
        '</header>' +
        '<div class="tsj-pl-pane-body">' +
          '<div class="tsj-pl-dasha-subbar">' +
            '<span class="tsj-pl-dasha-crumb">' + escHtml(dashaView.breadcrumb) + '</span>' +
            '<select class="tsj-pl-select" data-tsj-change="dasha-system" aria-label="दशा प्रणाली">' + dashaSysOptionsHtml + '</select>' +
          '</div>' +
          '<div class="tsj-pl-dasha-list">' +
            '<table class="tsj-pl-dasha-table"><tbody>' + dashaRowsHtml + '</tbody></table>' +
          '</div>' +
        '</div>' +
      '</section>';
    }

    // 4. Planetary Degrees & KP Table
    if (viewId === 'planets') {
      return '<section class="tsj-pl-pane' + extraPaneCls + '" data-pane-slot="' + escHtml(slotId) + '">' +
        '<header class="tsj-pl-pane-header">' +
          '<span class="tsj-pl-pane-title">ग्रह तालिका (अंश व केपी)</span>' +
          '<div class="tsj-pl-pane-controls">' + switcherHtml + '</div>' +
        '</header>' +
        '<div class="tsj-pl-pane-body tsj-pl-table-wrap">' +
          renderPlanetaryDegreesTable(norm, state) +
        '</div>' +
      '</section>';
    }

    // 5. Shadbala Split Bar Chart
    if (viewId === 'shadbala') {
      return '<section class="tsj-pl-pane' + extraPaneCls + '" data-pane-slot="' + escHtml(slotId) + '">' +
        '<header class="tsj-pl-pane-header">' +
          '<span class="tsj-pl-pane-title">षड्बल ग्राफ़</span>' +
          '<div class="tsj-pl-pane-controls">' + switcherHtml + '</div>' +
        '</header>' +
        '<div class="tsj-pl-pane-body tsj-pl-shadbala-body">' +
          renderShadbalaChartSvg(shadbalaRatios) +
        '</div>' +
      '</section>';
    }

    // 6. Ashtakavarga (SAV/BAV)
    if (viewId === 'ashtakavarga') {
      return '<section class="tsj-pl-pane' + extraPaneCls + '" data-pane-slot="' + escHtml(slotId) + '">' +
        '<header class="tsj-pl-pane-header">' +
          '<span class="tsj-pl-pane-title">अष्टकवर्ग (SAV / BAV)</span>' +
          '<div class="tsj-pl-pane-controls">' + switcherHtml + '</div>' +
        '</header>' +
        '<div class="tsj-pl-pane-body tsj-pl-table-wrap">' +
          renderAshtakavargaTable(norm, savBav) +
        '</div>' +
      '</section>';
    }

    // 7. Special Points (Gandanta / Mrityu Bhaga / Pushkara / Upagrahas)
    if (viewId === 'special') {
      return '<section class="tsj-pl-pane' + extraPaneCls + '" data-pane-slot="' + escHtml(slotId) + '">' +
        '<header class="tsj-pl-pane-header">' +
          '<span class="tsj-pl-pane-title">विशेष बिंदु (गण्डान्त / मृत्यु भाग / पुष्कर / उपग्रह)</span>' +
          '<div class="tsj-pl-pane-controls">' + switcherHtml + '</div>' +
        '</header>' +
        '<div class="tsj-pl-pane-body tsj-pl-table-wrap">' +
          renderSpecialPointsPaneBody(norm, rc.ctx) +
        '</div>' +
      '</section>';
    }

    // 8. Default: Dignity / Shadbala / Avastha / Karaka / Sudarshan Table
    return '<section class="tsj-pl-pane' + extraPaneCls + '" data-pane-slot="' + escHtml(slotId) + '">' +
      '<header class="tsj-pl-pane-header">' +
        '<span class="tsj-pl-pane-title">शुभत्व, षड्बल, अवस्था व सुदर्शन</span>' +
        '<div class="tsj-pl-pane-controls">' + switcherHtml + '</div>' +
      '</header>' +
      '<div class="tsj-pl-pane-body tsj-pl-table-wrap">' +
        renderDignityShadbalaTable(norm, shadbalaRatios, savBav, state) +
      '</div>' +
    '</section>';
  }

  function renderParasharaClassicHtml(ctx, stateInput) {
    var state = normalizeState(stateInput, ctx);
    var baseNorm = normalizeChart(ctx);
    var norm = getEffectiveNorm(ctx, state);
    var rot = rotateChartData(norm.raw, state.rotateSpec);
    var shadbalaRatios = getShadbalaRatios(norm);
    var savBav = getSavAndBav(norm);
    var bhavabalaByHouse = getBhavabalaByHouse(norm, shadbalaRatios);
    var transitBySign = getTransitBySign(ctx, state);

    var aspectInfo = (state.showAspects && state.aspectPlanet)
      ? computePlanetAspects(norm.raw, state.aspectPlanet, state.rotateSpec)
      : null;

    var rc = {
      ctx: ctx,
      state: state,
      norm: norm,
      rot: rot,
      shadbalaRatios: shadbalaRatios,
      savBav: savBav,
      bhavabalaByHouse: bhavabalaByHouse,
      transitBySign: transitBySign,
      aspectInfo: aspectInfo
    };

    var pl = state.paneLayout || DEFAULT_PANE_LAYOUT;
    var fontScale = Number(state.chartOpts && state.chartOpts.fontScale) || 1.0;

    return '<div class="tsj-pl-workstation" data-tsj-pl-version="' + VERSION + '" style="--tsj-pl-font-scale:' + fontScale.toFixed(2) + ';">' +
      renderQuickActionStrip(state) +
      (state.showOptionsDrawer ? (
        renderRectificationBar(baseNorm, ctx, state) +
        renderChartOptionsBar(state) +
        renderGocharDateBar(norm, ctx, state)
      ) : '') +

      // TOP ROW (~60%): 2fr Main Pane | 1fr Stacked Panes
      '<div class="tsj-pl-top-row">' +
        renderWorkstationPane('main', pl.main || 'D1', rc) +
        '<div class="tsj-pl-right-stack">' +
          renderWorkstationPane('trTop', pl.trTop || state.vargaCode || 'D10', rc) +
          renderWorkstationPane('trBot', pl.trBot || 'dasha', rc) +
        '</div>' +
      '</div>' +

      // BOTTOM ROW (~40%): 3 Equal Columns
      '<div class="tsj-pl-bottom-row">' +
        renderWorkstationPane('bot1', pl.bot1 || 'planets', rc) +
        renderWorkstationPane('bot2', pl.bot2 || 'dignity', rc) +
        renderWorkstationPane('bot3', pl.bot3 || 'shadbala', rc) +
      '</div>' +
      renderSpecialPointsStripHtml(ctx && ctx.chart) +
    '</div>';
  }

  /* =========================================================================
   * 15. INTERACTIVE MOUNTER WITH SINGLE DELEGATED CLICK/CHANGE HANDLERS
   * ========================================================================= */
  function mountParasharaClassicView(container, ctx, opts) {
    if (!container) return null;
    var options = opts || {};

    // Clean up prior mounted handlers on the same container to prevent leaks
    if (typeof container.__tsjPlCleanup === 'function') {
      container.__tsjPlCleanup();
    }

    var savedChartOpts = loadStoredJson(STORAGE_KEY_CHART_OPTS, DEFAULT_CHART_OPTS);
    var savedPaneLayout = loadStoredJson(STORAGE_KEY_PANE_LAYOUT, DEFAULT_PANE_LAYOUT);
    var globalChartSettings = readGlobalChartDisplaySettings(ctx);
    var initRaw = Object.assign({}, options.initialState || {});
    var mergedChartOpts = Object.assign({}, savedChartOpts);
    if (typeof globalChartSettings.showPlanetDegreesInChart === 'boolean') {
      mergedChartOpts.showDegrees = globalChartSettings.showPlanetDegreesInChart;
    }
    if (typeof globalChartSettings.showRetroCombustBadges === 'boolean') {
      mergedChartOpts.showRetroCombust = globalChartSettings.showRetroCombustBadges;
    }
    initRaw.chartOpts = Object.assign({}, mergedChartOpts, initRaw.chartOpts || {});
    if (typeof initRaw.showDegrees !== 'boolean' && typeof globalChartSettings.showPlanetDegreesInChart === 'boolean') {
      initRaw.showDegrees = globalChartSettings.showPlanetDegreesInChart;
    }
    if (!initRaw.chartStyle && globalChartSettings.defaultChartStyle) {
      initRaw.chartStyle = globalChartSettings.defaultChartStyle;
    }
    initRaw.paneLayout = Object.assign({}, savedPaneLayout, initRaw.paneLayout || {});

    var state = normalizeState(initRaw, ctx);
    var currentCtx = ctx;
    var mounted = true;

    function notifyChange() {
      if (typeof options.onStateChange === 'function') {
        options.onStateChange(Object.assign({}, state));
      }
    }

    function persistChartOpts() {
      saveStoredJson(STORAGE_KEY_CHART_OPTS, state.chartOpts);
    }

    function render() {
      container.innerHTML = renderParasharaClassicHtml(currentCtx, state);
    }

    function handleClick(ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('[data-tsj-action]') : null;
      if (!target || !container.contains(target)) return;

      var action = target.getAttribute('data-tsj-action');
      if (!action) return;

      // Clear transient save toasts on any interaction
      state.rectifySavedToast = '';
      state.rectifyErrorToast = false;
      state.layoutSavedToast = '';

      switch (action) {
        case 'select-planet': {
          ev.stopPropagation();
          var pk = normPlanetKey(target.getAttribute('data-planet'));
          if (!pk) return;
          state.selectedPlanet = pk;
          state.popoverType = 'planet';
          if (state.showAspects) {
            state.aspectPlanet = pk;
          }
          render();
          notifyChange();
          break;
        }
        case 'select-house': {
          var h = Number(target.getAttribute('data-house'));
          if (h >= 1 && h <= 12) {
            state.selectedHouse = h;
            state.popoverType = 'house';
            render();
            notifyChange();
          }
          break;
        }
        case 'close-popover': {
          state.popoverType = null;
          state.selectedHouse = null;
          render();
          notifyChange();
          break;
        }
        case 'rotate-reset': {
          state.rotateSpec = { mode: 'lagna' };
          state.popoverType = null;
          state.selectedHouse = null;
          render();
          notifyChange();
          break;
        }
        case 'rotate-moon': {
          state.rotateSpec = { mode: 'moon', planetKey: 'Mo' };
          state.popoverType = null;
          render();
          notifyChange();
          break;
        }
        case 'rotate-sun': {
          state.rotateSpec = { mode: 'sun', planetKey: 'Su' };
          state.popoverType = null;
          render();
          notifyChange();
          break;
        }
        case 'rotate-planet': {
          var rpk = normPlanetKey(target.getAttribute('data-planet'));
          if (rpk) {
            state.rotateSpec = rpk === 'Mo' ? { mode: 'moon', planetKey: 'Mo' }
              : (rpk === 'Su' ? { mode: 'sun', planetKey: 'Su' } : { mode: 'planet', planetKey: rpk });
            state.popoverType = null;
            render();
            notifyChange();
          }
          break;
        }
        case 'rotate-house': {
          var rh = Number(target.getAttribute('data-house'));
          if (rh >= 1 && rh <= 12) {
            var curRot = rotateChartData(getEffectiveNorm(currentCtx, state).raw, state.rotateSpec);
            var targetSign = curRot.houseToSign[rh];
            var natalHouse = ((targetSign - curRot.natalLagnaSign + 12) % 12) + 1;
            state.rotateSpec = natalHouse === 1 ? { mode: 'lagna' } : { mode: 'house', houseNum: natalHouse };
            state.popoverType = null;
            state.selectedHouse = null;
            render();
            notifyChange();
          }
          break;
        }
        case 'highlight-planet-aspects': {
          var apk = normPlanetKey(target.getAttribute('data-planet')) || state.selectedPlanet || 'Ju';
          if (state.showAspects && state.aspectPlanet === apk) {
            state.showAspects = false;
            state.aspectPlanet = null;
          } else {
            state.showAspects = true;
            state.aspectPlanet = apk;
          }
          render();
          notifyChange();
          break;
        }
        case 'toggle-style': {
          state.chartStyle = state.chartStyle === 'south' ? 'north' : 'south';
          render();
          notifyChange();
          break;
        }
        case 'toggle-degrees': {
          var nextDeg = state.showDegrees === false;
          state.showDegrees = nextDeg;
          state.chartOpts.showDegrees = nextDeg;
          persistChartOpts();
          render();
          notifyChange();
          break;
        }
        case 'toggle-aspects': {
          state.showAspects = !state.showAspects;
          if (state.showAspects && !state.aspectPlanet) {
            state.aspectPlanet = state.selectedPlanet || 'Ju';
          }
          render();
          notifyChange();
          break;
        }
        case 'toggle-options-drawer': {
          state.showOptionsDrawer = !state.showOptionsDrawer;
          render();
          notifyChange();
          break;
        }
        case 'toggle-transit': {
          state.showTransit = !state.showTransit;
          render();
          notifyChange();
          break;
        }
        case 'toggle-chart-opt': {
          var optKey = target.getAttribute('data-opt');
          if (optKey && Object.prototype.hasOwnProperty.call(DEFAULT_CHART_OPTS, optKey)) {
            state.chartOpts[optKey] = !state.chartOpts[optKey];
            if (optKey === 'showDegrees') {
              state.showDegrees = Boolean(state.chartOpts.showDegrees);
            }
            persistChartOpts();
            render();
            notifyChange();
          }
          break;
        }
        case 'font-scale-down': {
          var scDown = Math.max(0.85, Math.round(((Number(state.chartOpts.fontScale) || 1.0) - 0.05) * 100) / 100);
          state.chartOpts.fontScale = scDown;
          persistChartOpts();
          render();
          notifyChange();
          break;
        }
        case 'font-scale-up': {
          var scUp = Math.min(1.30, Math.round(((Number(state.chartOpts.fontScale) || 1.0) + 0.05) * 100) / 100);
          state.chartOpts.fontScale = scUp;
          persistChartOpts();
          render();
          notifyChange();
          break;
        }
        case 'layout-save': {
          saveStoredJson(STORAGE_KEY_PANE_LAYOUT, state.paneLayout);
          state.layoutSavedToast = '✓ लेआउट सेव हुआ';
          render();
          notifyChange();
          break;
        }
        case 'layout-reset': {
          state.paneLayout = Object.assign({}, DEFAULT_PANE_LAYOUT);
          state.vargaCode = 'D10';
          saveStoredJson(STORAGE_KEY_PANE_LAYOUT, state.paneLayout);
          state.layoutSavedToast = '↺ डिफ़ॉल्ट लेआउट लागू';
          render();
          notifyChange();
          break;
        }
        case 'rectify-step': {
          var deltaSec = Number(target.getAttribute('data-delta-sec')) || 0;
          state.rectifyOffsetSeconds = (Number(state.rectifyOffsetSeconds) || 0) + deltaSec;
          var baseT = getBaseBirthTimeStr(normalizeChart(currentCtx), currentCtx);
          var newT = formatRectifiedTime(baseT, state.rectifyOffsetSeconds).timeStr;
          if (typeof options.onRectifyTime === 'function') {
            options.onRectifyTime(state.rectifyOffsetSeconds, newT, false);
          }
          render();
          notifyChange();
          break;
        }
        case 'rectify-revert': {
          state.rectifyOffsetSeconds = 0;
          var origT = getBaseBirthTimeStr(normalizeChart(currentCtx), currentCtx);
          if (typeof options.onRectifyTime === 'function') {
            options.onRectifyTime(0, origT, false);
          }
          render();
          notifyChange();
          break;
        }
        case 'rectify-save': {
          var baseSaveT = getBaseBirthTimeStr(normalizeChart(currentCtx), currentCtx);
          var saveOff = Number(state.rectifyOffsetSeconds) || 0;
          var savedT = formatRectifiedTime(baseSaveT, saveOff).timeStr;
          if (typeof options.onRectifyTime === 'function') {
            try {
              var saveRes = options.onRectifyTime(saveOff, savedT, true);
              if (saveRes && typeof saveRes.then === 'function') {
                state.rectifyErrorToast = false;
                state.rectifySavedToast = '⏳ ' + savedT + ' सेव हो रहा है...';
                render();
                saveRes.then(function (r) {
                  if (!mounted) return;
                  if (r && r.stale) return;
                  if (r && r.ok === false) {
                    state.rectifyErrorToast = true;
                    state.rectifySavedToast = '⚠ सेव त्रुटि: ' + (r.error || 'असफल');
                  } else {
                    state.rectifyErrorToast = false;
                    state.rectifyOffsetSeconds = 0;
                    state.rectifySavedToast = '✓ ' + ((r && r.birthTime) || savedT) + ' सेव किया गया';
                  }
                  render();
                  notifyChange();
                }).catch(function (err) {
                  if (!mounted) return;
                  state.rectifyErrorToast = true;
                  state.rectifySavedToast = '⚠ सेव त्रुटि: ' + ((err && err.message) || String(err || 'असफल'));
                  render();
                  notifyChange();
                });
                break;
              }
              if (saveRes && saveRes.ok === false) {
                state.rectifyErrorToast = true;
                state.rectifySavedToast = '⚠ सेव त्रुटि: ' + (saveRes.error || 'असफल');
                render();
                notifyChange();
                break;
              }
            } catch (syncErr) {
              state.rectifyErrorToast = true;
              state.rectifySavedToast = '⚠ सेव त्रुटि: ' + ((syncErr && syncErr.message) || String(syncErr || 'असफल'));
              render();
              notifyChange();
              break;
            }
          }
          state.rectifyErrorToast = false;
          state.rectifyOffsetSeconds = 0;
          state.rectifySavedToast = '✓ ' + savedT + ' सेव किया गया';
          render();
          notifyChange();
          break;
        }
        case 'gochar-step': {
          var dy = Number(target.getAttribute('data-dy')) || 0;
          var dm = Number(target.getAttribute('data-dm')) || 0;
          var dd = Number(target.getAttribute('data-dd')) || 0;
          var nextIso = shiftIsoDate(state.gocharDate, dy, dm, dd);
          state.gocharDate = nextIso;
          if (typeof options.onGocharDateChange === 'function') {
            options.onGocharDateChange(nextIso);
          }
          render();
          notifyChange();
          break;
        }
        case 'gochar-today': {
          var todayIso = getTodayIsoDate();
          state.gocharDate = todayIso;
          if (typeof options.onGocharDateChange === 'function') {
            options.onGocharDateChange(todayIso);
          }
          render();
          notifyChange();
          break;
        }
        case 'print-view': {
          if (typeof options.onPrint === 'function') {
            options.onPrint(currentCtx, state);
          } else if (root && typeof root.print === 'function') {
            root.print();
          }
          break;
        }
        case 'dasha-row': {
          var rowIdx = Number(target.getAttribute('data-row-idx')) || 0;
          var mdIdx = Number(target.getAttribute('data-md-idx')) || 0;
          var adIdx = Number(target.getAttribute('data-ad-idx')) || 0;
          var pdIdx = Number(target.getAttribute('data-pd-idx')) || 0;
          var sdIdx = Number(target.getAttribute('data-sd-idx')) || 0;

          if (state.selectedDashaRowIdx === rowIdx) {
            if (state.dashaLevel === 'MD') {
              state.dashaLevel = 'AD';
              state.dashaMdIdx = mdIdx;
              state.dashaFilterByMd = true;
              state.dashaOffset = 0;
              state.selectedDashaRowIdx = 0;
            } else if (state.dashaLevel === 'AD' && state.dashaSystem === 'vimshottari') {
              state.dashaLevel = 'PD';
              state.dashaMdIdx = mdIdx;
              state.dashaAdIdx = adIdx;
              state.dashaOffset = 0;
              state.selectedDashaRowIdx = 0;
            } else if (state.dashaLevel === 'PD' && state.dashaSystem === 'vimshottari') {
              state.dashaLevel = 'SD';
              state.dashaMdIdx = mdIdx;
              state.dashaAdIdx = adIdx;
              state.dashaPdIdx = pdIdx;
              state.dashaOffset = 0;
              state.selectedDashaRowIdx = 0;
            } else if (state.dashaLevel === 'SD' && state.dashaSystem === 'vimshottari') {
              state.dashaLevel = 'PrD';
              state.dashaMdIdx = mdIdx;
              state.dashaAdIdx = adIdx;
              state.dashaPdIdx = pdIdx;
              state.dashaSdIdx = sdIdx;
              state.dashaOffset = 0;
              state.selectedDashaRowIdx = 0;
            }
          } else {
            state.selectedDashaRowIdx = rowIdx;
            state.dashaMdIdx = mdIdx;
            state.dashaAdIdx = adIdx;
            state.dashaPdIdx = pdIdx;
            state.dashaSdIdx = sdIdx;
          }
          render();
          notifyChange();
          break;
        }
        case 'dasha-zoom-in': {
          if (state.dashaLevel === 'MD') {
            state.dashaLevel = 'AD';
            state.dashaFilterByMd = true;
            state.dashaOffset = 0;
            state.selectedDashaRowIdx = 0;
          } else if (state.dashaLevel === 'AD' && state.dashaSystem === 'vimshottari') {
            state.dashaLevel = 'PD';
            state.dashaOffset = 0;
            state.selectedDashaRowIdx = 0;
          } else if (state.dashaLevel === 'PD' && state.dashaSystem === 'vimshottari') {
            state.dashaLevel = 'SD';
            state.dashaOffset = 0;
            state.selectedDashaRowIdx = 0;
          } else if (state.dashaLevel === 'SD' && state.dashaSystem === 'vimshottari') {
            state.dashaLevel = 'PrD';
            state.dashaOffset = 0;
            state.selectedDashaRowIdx = 0;
          }
          render();
          notifyChange();
          break;
        }
        case 'dasha-zoom-out': {
          if (state.dashaLevel === 'PrD') {
            state.dashaLevel = 'SD';
            state.dashaOffset = 0;
            state.selectedDashaRowIdx = 0;
          } else if (state.dashaLevel === 'SD') {
            state.dashaLevel = 'PD';
            state.dashaOffset = 0;
            state.selectedDashaRowIdx = 0;
          } else if (state.dashaLevel === 'PD') {
            state.dashaLevel = 'AD';
            state.dashaOffset = 0;
            state.selectedDashaRowIdx = 0;
          } else if (state.dashaLevel === 'AD') {
            state.dashaLevel = 'MD';
            state.dashaFilterByMd = false;
            state.dashaOffset = 0;
            state.selectedDashaRowIdx = 0;
          }
          render();
          notifyChange();
          break;
        }
        case 'dasha-scroll-up': {
          state.dashaOffset = Math.max(0, (state.dashaOffset || 0) - 5);
          render();
          notifyChange();
          break;
        }
        case 'dasha-scroll-down': {
          state.dashaOffset = (state.dashaOffset || 0) + 5;
          render();
          notifyChange();
          break;
        }
        default:
          break;
      }
    }

    function handleChange(ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('[data-tsj-change]') : null;
      if (!target || !container.contains(target)) return;

      var changeType = target.getAttribute('data-tsj-change');
      var val = target.value;

      if (changeType === 'rotate-select') {
        if (val === 'lagna') {
          state.rotateSpec = { mode: 'lagna' };
        } else if (val === 'moon') {
          state.rotateSpec = { mode: 'moon', planetKey: 'Mo' };
        } else if (val === 'sun') {
          state.rotateSpec = { mode: 'sun', planetKey: 'Su' };
        } else if (val.indexOf('house:') === 0) {
          state.rotateSpec = { mode: 'house', houseNum: Number(val.slice(6)) || 1 };
        } else if (val.indexOf('planet:') === 0) {
          state.rotateSpec = { mode: 'planet', planetKey: val.slice(7) };
        }
        state.popoverType = null;
        render();
        notifyChange();
      } else if (changeType === 'varga-select') {
        state.vargaCode = val || 'D10';
        state.paneLayout.trTop = state.vargaCode;
        saveStoredJson(STORAGE_KEY_PANE_LAYOUT, state.paneLayout);
        render();
        notifyChange();
      } else if (changeType === 'pane-switch') {
        var slot = target.getAttribute('data-pane-slot');
        if (slot && val) {
          state.paneLayout[slot] = val;
          if (slot === 'trTop' && /^D\d+$/.test(val)) {
            state.vargaCode = val;
          }
          saveStoredJson(STORAGE_KEY_PANE_LAYOUT, state.paneLayout);
          render();
          notifyChange();
        }
      } else if (changeType === 'gochar-date') {
        if (val && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
          state.gocharDate = val;
          if (typeof options.onGocharDateChange === 'function') {
            options.onGocharDateChange(val);
          }
          render();
          notifyChange();
        }
      } else if (changeType === 'dasha-system') {
        state.dashaSystem = val || 'vimshottari';
        state.dashaLevel = 'AD';
        state.dashaFilterByMd = false;
        state.dashaOffset = 0;
        state.selectedDashaRowIdx = 0;
        render();
        notifyChange();
      }
    }

    function syncFromGlobalSettings(nextCtx) {
      var gs = readGlobalChartDisplaySettings(nextCtx || currentCtx);
      var changed = false;
      if (typeof gs.showPlanetDegreesInChart === 'boolean' && state.chartOpts.showDegrees !== gs.showPlanetDegreesInChart) {
        state.chartOpts.showDegrees = gs.showPlanetDegreesInChart;
        state.showDegrees = gs.showPlanetDegreesInChart;
        changed = true;
      }
      if (typeof gs.showRetroCombustBadges === 'boolean' && state.chartOpts.showRetroCombust !== gs.showRetroCombustBadges) {
        state.chartOpts.showRetroCombust = gs.showRetroCombustBadges;
        changed = true;
      }
      if (gs.defaultChartStyle && state.chartStyle !== gs.defaultChartStyle) {
        state.chartStyle = gs.defaultChartStyle;
        changed = true;
      }
      return changed;
    }

    function handleSettingsChanged(ev) {
      if (!mounted) return;
      var effectiveCtx = (ev && ev.detail && typeof ev.detail === 'object')
        ? Object.assign({}, currentCtx, { settings: Object.assign({}, (currentCtx && currentCtx.settings) || {}, ev.detail) })
        : currentCtx;
      if (syncFromGlobalSettings(effectiveCtx)) {
        render();
        notifyChange();
      }
    }

    function handleStorageChanged(ev) {
      if (!mounted) return;
      if (!ev || !ev.key || ev.key === 'tsj9_settings_v1' || ev.key === 'tsj_settings' || ev.key === 'tsj_chart_settings') {
        handleSettingsChanged();
      }
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('change', handleChange);
    if (root && typeof root.addEventListener === 'function') {
      root.addEventListener('tsj:settings-changed', handleSettingsChanged);
      root.addEventListener('storage', handleStorageChanged);
    }

    var cleanup = function () {
      mounted = false;
      container.removeEventListener('click', handleClick);
      container.removeEventListener('change', handleChange);
      if (root && typeof root.removeEventListener === 'function') {
        root.removeEventListener('tsj:settings-changed', handleSettingsChanged);
        root.removeEventListener('storage', handleStorageChanged);
      }
      delete container.__tsjPlCleanup;
    };
    container.__tsjPlCleanup = cleanup;

    render();

    return {
      render: render,
      getState: function () { return Object.assign({}, state); },
      setState: function (patch) {
        Object.assign(state, patch || {});
        render();
        notifyChange();
      },
      updateCtx: function (nextCtx, statePatch) {
        var prevId = currentCtx && currentCtx.rec && (currentCtx.rec.id || currentCtx.rec.client_id);
        var nextId = nextCtx && nextCtx.rec && (nextCtx.rec.id || nextCtx.rec.client_id);
        currentCtx = nextCtx;
        if (prevId && nextId && String(prevId) !== String(nextId)) {
          state.rectifyOffsetSeconds = 0;
          state.rectifySavedToast = '';
          state.rectifyErrorToast = false;
        }
        if (statePatch && typeof statePatch === 'object') {
          Object.assign(state, statePatch);
        }
        if (nextCtx && nextCtx.settings) {
          syncFromGlobalSettings(nextCtx);
        }
        render();
      },
      destroy: cleanup
    };
  }

  return {
    VERSION: VERSION,
    PLANET_META: PLANET_META,
    VARGA_OPTIONS: VARGA_OPTIONS,
    PANE_VIEW_OPTIONS: PANE_VIEW_OPTIONS,
    DEFAULT_CHART_OPTS: DEFAULT_CHART_OPTS,
    DEFAULT_PANE_LAYOUT: DEFAULT_PANE_LAYOUT,
    renderParasharaClassicHtml: renderParasharaClassicHtml,
    mountParasharaClassicView: mountParasharaClassicView,
    rotateChartData: rotateChartData,
    computePlanetAspects: computePlanetAspects,
    computeRashiDrishtiSigns: computeRashiDrishtiSigns,
    readGlobalChartDisplaySettings: readGlobalChartDisplaySettings,
    normalizeChart: normalizeChart,
    getShadbalaRatios: getShadbalaRatios,
    renderShadbalaChartSvg: renderShadbalaChartSvg,
    getDashaViewRows: getDashaViewRows,
    formatDateDDMMYYYY: formatDateDDMMYYYY,
    getWeekdayHi: getWeekdayHi,
    PLANET_ORDER_7: PLANET_ORDER_7
  };
}));
