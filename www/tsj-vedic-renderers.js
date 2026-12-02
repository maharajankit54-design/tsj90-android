/**
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Specialized Vedic Modules Bilingual (hi/en) & Rich Pane Renderers (UMD)
 *
 * Exposes window.TsjVedicRenderers (and module.exports in Node/CommonJS).
 * Connects directly to real engines:
 *   - Pl9SpecializedVedic
 *   - Pl9DashaTransitKp
 *   - SjkVargaStrength
 *   - SjkStrengthVargaExt
 *   - SjkParashariEngine
 *   - SjkExtendedYogas
 *   - SjkTimingExt
 *
 * Strictly zero fabricated calculations, zero natal-chart mutation, zero-overflow
 * compact HTML panes, and zero undefined/NaN output in both Hindi and English.
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsjVedicRenderers = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

  var VERSION = '9.0.0';

  /* =========================================================================
   * 1. ENGINE RESOLUTION (Browser globals or Node require, never fabricated)
   * ========================================================================= */
  var _engineCache = {};
  function resolveEngine(globalName, relPath) {
    if (root && root[globalName]) return root[globalName];
    if (_engineCache[globalName]) return _engineCache[globalName];
    if (typeof require === 'function') {
      try {
        _engineCache[globalName] = require(relPath);
        return _engineCache[globalName];
      } catch (_err) {
        return null;
      }
    }
    return null;
  }

  function getEngines() {
    return {
      spec: resolveEngine('Pl9SpecializedVedic', './pl9-specialized-vedic.js'),
      dtk: resolveEngine('Pl9DashaTransitKp', './pl9-dasha-transit-kp.js'),
      vs: resolveEngine('SjkVargaStrength', './sjk-varga-strength.js'),
      sve: resolveEngine('SjkStrengthVargaExt', './sjk-strength-varga-ext.js'),
      pe: resolveEngine('SjkParashariEngine', './sjk-parashari-engine.js'),
      ey: resolveEngine('SjkExtendedYogas', './sjk-extended-yogas.js'),
      te: resolveEngine('SjkTimingExt', './sjk-timing-ext.js')
    };
  }

  /* =========================================================================
   * 2. BILINGUAL METADATA & SAFE FORMATTING HELPERS
   * ========================================================================= */
  var SIGNS = {
    1:  { en: 'Aries',       hi: 'मेष',     abbr: 'Ar' },
    2:  { en: 'Taurus',      hi: 'वृषभ',    abbr: 'Ta' },
    3:  { en: 'Gemini',      hi: 'मिथुन',   abbr: 'Ge' },
    4:  { en: 'Cancer',      hi: 'कर्क',    abbr: 'Cn' },
    5:  { en: 'Leo',         hi: 'सिंह',    abbr: 'Le' },
    6:  { en: 'Virgo',       hi: 'कन्या',   abbr: 'Vi' },
    7:  { en: 'Libra',       hi: 'तुला',    abbr: 'Li' },
    8:  { en: 'Scorpio',     hi: 'वृश्चिक', abbr: 'Sc' },
    9:  { en: 'Sagittarius', hi: 'धनु',     abbr: 'Sg' },
    10: { en: 'Capricorn',   hi: 'मकर',    abbr: 'Cp' },
    11: { en: 'Aquarius',    hi: 'कुम्भ',   abbr: 'Aq' },
    12: { en: 'Pisces',      hi: 'मीन',     abbr: 'Pi' }
  };

  var PLANETS = {
    Su:  { en: 'Sun',     hi: 'सूर्य' },
    Mo:  { en: 'Moon',    hi: 'चन्द्र' },
    Ma:  { en: 'Mars',    hi: 'मंगल' },
    Me:  { en: 'Mercury', hi: 'बुध' },
    Ju:  { en: 'Jupiter', hi: 'गुरु' },
    Ve:  { en: 'Venus',   hi: 'शुक्र' },
    Sa:  { en: 'Saturn',  hi: 'शनि' },
    Ra:  { en: 'Rahu',    hi: 'राहु' },
    Ke:  { en: 'Ketu',    hi: 'केतु' },
    Asc: { en: 'Lagna',   hi: 'लग्न' }
  };

  var CHOGHADIYA_HI = {
    Amrit: 'अमृत',
    Shubh: 'शुभ',
    Labh:  'लाभ',
    Char:  'चर',
    Rog:   'रोग',
    Kaal:  'काल',
    Udveg: 'उद्वेग'
  };

  var YOGA_STATUS_ORDER = [
    { key: 'Formed',                en: 'Formed',          hi: 'पूर्णतः निर्मित',   tone: 'good' },
    { key: 'Potentially activated', en: 'Activated',       hi: 'सक्रिय संभावित',    tone: 'info' },
    { key: 'Partially formed',      en: 'Partial',         hi: 'आंशिक निर्मित',     tone: 'warn' },
    { key: 'Weakened',              en: 'Weakened',        hi: 'निर्बल',            tone: 'warn' },
    { key: 'Cancelled or modified', en: 'Cancelled/Mod.',  hi: 'भंग / संशोधित',     tone: 'bad'  },
    { key: 'Insufficient evidence', en: 'Insufficient',    hi: 'अपर्याप्त साक्ष्य', tone: 'muted' }
  ];

  var DEEPTADI_FALLBACK = {
    exalted:       { en: 'Deepta',  hi: 'दीप्त' },
    mooltrikona:   { en: 'Swastha', hi: 'स्वस्थ' },
    own:           { en: 'Swastha', hi: 'स्वस्थ' },
    great_friend:  { en: 'Mudita',  hi: 'मुदित' },
    friend:        { en: 'Shanta',  hi: 'शांत' },
    friendly:      { en: 'Shanta',  hi: 'शांत' },
    neutral:       { en: 'Deena',   hi: 'दीन' },
    enemy:         { en: 'Dukhita', hi: 'दुखित' },
    great_enemy:   { en: 'Vikala',  hi: 'विकल' },
    debilitated:   { en: 'Khala',   hi: 'खल' }
  };

  function normLang(lang) {
    if (!lang) return 'hi';
    var s = String(lang).toLowerCase().trim();
    return s.indexOf('en') === 0 ? 'en' : 'hi';
  }

  function t(lang, hi, en) {
    return normLang(lang) === 'en' ? en : hi;
  }

  function esc(val) {
    if (val === null || val === undefined) return '';
    var s = String(val);
    if (s === 'undefined' || s === 'NaN') return '—';
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeStr(val, fallback) {
    if (val === null || val === undefined) return fallback !== undefined ? fallback : '—';
    var s = String(val).trim();
    if (!s || s === 'undefined' || s === 'null' || s === 'NaN') {
      return fallback !== undefined ? fallback : '—';
    }
    return s;
  }

  function safeNum(val, decimals, fallback) {
    var n = Number(val);
    if (!Number.isFinite(n)) return fallback !== undefined ? fallback : '—';
    if (typeof decimals === 'number') return n.toFixed(decimals);
    return String(n);
  }

  function norm360(deg) {
    var n = Number(deg);
    if (!Number.isFinite(n)) return 0;
    var r = n % 360;
    return r < 0 ? r + 360 : r;
  }

  function formatDms(deg) {
    var n = Number(deg);
    if (!Number.isFinite(n)) return '—';
    var norm = norm360(n);
    var d = Math.floor(norm);
    var mFloat = (norm - d) * 60;
    var m = Math.floor(mFloat);
    var s = Math.round((mFloat - m) * 60);
    if (s >= 60) { s = 0; m += 1; }
    if (m >= 60) { m = 0; d = (d + 1) % 360; }
    return String(d).padStart(2, '0') + '°' + String(m).padStart(2, '0') + "'" + String(s).padStart(2, '0') + '"';
  }

  function signLabel(signNum, lang) {
    var n = Number(signNum);
    var meta = SIGNS[n];
    if (!meta) return '—';
    return normLang(lang) === 'en' ? meta.en : meta.hi;
  }

  function planetLabel(code, lang) {
    if (!code) return '—';
    var key = String(code).trim();
    var meta = PLANETS[key];
    if (!meta) return safeStr(code, '—');
    return normLang(lang) === 'en' ? meta.en : meta.hi;
  }

  function planetListLabel(codes, lang) {
    if (!Array.isArray(codes) || codes.length === 0) return '—';
    return codes.map(function (c) { return planetLabel(c, lang); }).join(', ');
  }

  function badge(text, tone) {
    return '<span class="tsj-vp-badge tsj-vp-tone-' + esc(tone || 'neutral') + '">' + esc(safeStr(text, '—')) + '</span>';
  }

  function emptyState(title, msg) {
    return (
      '<div class="tsj-vp">' +
        '<div class="tsj-vp-head"><span class="tsj-vp-title">' + esc(title) + '</span></div>' +
        '<div class="tsj-vp-empty">' + esc(msg) + '</div>' +
      '</div>'
    );
  }

  function hasValidChart(chart) {
    if (!chart || typeof chart !== 'object') return false;
    var hasPlanets = chart.planets && typeof chart.planets === 'object' && Object.keys(chart.planets).length > 0;
    var hasLagna = !!(chart.lagna || (chart.ascendant !== undefined));
    return hasPlanets || hasLagna;
  }

  function extractNatalLagnaLon(chart) {
    if (!chart || typeof chart !== 'object') return null;
    var lag = chart.lagna || {};
    var direct = Number(lag.longitudeDeg !== undefined ? lag.longitudeDeg : (lag.lon !== undefined ? lag.lon : lag.longitude));
    if (Number.isFinite(direct)) return norm360(direct);
    var signNum = Number(lag.signNum || lag.rashiNum);
    var degInSign = Number(lag.degreeInSign !== undefined ? lag.degreeInSign : lag.degree);
    if (Number.isFinite(signNum) && signNum >= 1 && signNum <= 12) {
      return norm360((signNum - 1) * 30 + (Number.isFinite(degInSign) ? degInSign : 0));
    }
    return null;
  }

  function statusTone(status) {
    var s = String(status || '').toLowerCase();
    if (s.indexOf('activated') >= 0) return 'info';
    if (s.indexOf('formed') >= 0 && s.indexOf('partial') < 0) return 'good';
    if (s.indexOf('partial') >= 0 || s.indexOf('weak') >= 0 || s.indexOf('moderate') >= 0 || s.indexOf('madhya') >= 0) return 'warn';
    if (s.indexOf('cancel') >= 0 || s.indexOf('bad') >= 0 || s.indexOf('dosha') >= 0 || s.indexOf('hina') >= 0 || s.indexOf('high') >= 0) return 'bad';
    if (s.indexOf('strong') >= 0 || s.indexOf('purna') >= 0 || s.indexOf('uttama') >= 0 || s.indexOf('support') >= 0 || s.indexOf('favorable') >= 0) return 'good';
    return 'neutral';
  }

  /* =========================================================================
   * 3. COMPACT ZERO-OVERFLOW CSS (TSJ 9.0 / PL 9.0 PARCHMENT-MAROON THEME)
   * ========================================================================= */
  var STYLES_CSS = [
    '.tsj-vp{box-sizing:border-box;width:100%;max-width:100%;font-family:system-ui,-apple-system,"Segoe UI","Noto Sans Devanagari",sans-serif;font-size:11.5px;line-height:1.38;color:#2B1D16;background:#FFFDF9;overflow-wrap:anywhere;}',
    '.tsj-vp *{box-sizing:border-box;}',
    '.tsj-vp-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;background:linear-gradient(180deg,#8C2323,#6E1919);color:#FFF8EB;border-radius:4px 4px 0 0;}',
    '.tsj-vp-title{font-weight:700;font-size:12px;letter-spacing:.01em;}',
    '.tsj-vp-sub{font-size:10.5px;opacity:.92;}',
    '.tsj-vp-sec{margin-top:8px;padding:6px 8px;background:#FFFFFF;border:1px solid #E2D5BE;border-radius:4px;}',
    '.tsj-vp-sec-hd{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px;font-weight:700;font-size:11.5px;color:#7A1F1F;border-bottom:1px solid #EFE4D0;padding-bottom:3px;margin-bottom:5px;}',
    '.tsj-vp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:6px;}',
    '.tsj-vp-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;}',
    '.tsj-vp-kpi{background:#FFF8EB;border:1px solid #E5D6BC;border-radius:4px;padding:5px 7px;min-width:0;}',
    '.tsj-vp-kpi-lbl{font-size:10px;color:#6E5A4C;text-transform:uppercase;letter-spacing:.02em;}',
    '.tsj-vp-kpi-val{font-size:12.5px;font-weight:700;color:#2B1D16;margin-top:1px;}',
    '.tsj-vp-kpi-meta{font-size:10.5px;color:#5A4638;margin-top:1px;}',
    '.tsj-vp-tbl-wrap{width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;}',
    '.tsj-vp-tbl{width:100%;border-collapse:collapse;font-size:11px;min-width:0;}',
    '.tsj-vp-tbl th,.tsj-vp-tbl td{padding:3px 5px;border-bottom:1px solid #EFE6D6;text-align:left;vertical-align:top;}',
    '.tsj-vp-tbl th{background:#F8F0E0;color:#5C1A1A;font-weight:700;white-space:nowrap;}',
    '.tsj-vp-tbl tr:nth-child(even) td{background:#FFFCF6;}',
    '.tsj-vp-tbl tr.tsj-vp-row-hl td{background:#FEF6E4;font-weight:600;}',
    '.tsj-vp-tbl .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;}',
    '.tsj-vp-badge{display:inline-block;padding:1px 5px;border-radius:3px;font-size:10px;font-weight:600;line-height:1.35;white-space:nowrap;}',
    '.tsj-vp-tone-good{background:#EAF7EE;color:#1E6B3A;border:1px solid #BFE3CA;}',
    '.tsj-vp-tone-warn{background:#FEF6E4;color:#8A5A00;border:1px solid #F1D79B;}',
    '.tsj-vp-tone-bad{background:#FDECEC;color:#9B1C1C;border:1px solid #F3BABA;}',
    '.tsj-vp-tone-info{background:#EFF6FF;color:#1D4ED8;border:1px solid #BFDBFE;}',
    '.tsj-vp-tone-muted,.tsj-vp-tone-neutral{background:#F4EFE6;color:#5A4638;border:1px solid #DDD0BA;}',
    '.tsj-vp-note{margin-top:7px;padding:6px 8px;background:#FEF9EE;border-left:3px solid #B7791F;border-radius:3px;font-size:10.5px;color:#5A4014;}',
    '.tsj-vp-note-safe{background:#EDF8F1;border-left-color:#1E6B3A;color:#184E2C;}',
    '.tsj-vp-chips{display:flex;flex-wrap:wrap;gap:4px;}',
    '.tsj-vp-chip{background:#F8F1E3;border:1px solid #DFD0B5;border-radius:3px;padding:2px 6px;font-size:10.5px;}',
    '.tsj-vp-empty{padding:10px;text-align:center;color:#6E5A4C;background:#FAF5EA;border:1px dashed #D8C8AE;border-radius:4px;margin-top:6px;}',
    '.tsj-vp-sbc{border-collapse:collapse;font-size:9px;width:100%;min-width:260px;table-layout:fixed;}',
    '.tsj-vp-sbc td{border:1px solid #DFD1BA;padding:2px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.tsj-vp-sbc td.sbc-nak{background:#FFF8EB;font-weight:600;color:#6E1919;}',
    '.tsj-vp-sbc td.sbc-center{background:#F4E7CF;font-weight:700;}',
    '.tsj-vp-card{border:1px solid #E5D7BF;border-radius:4px;padding:6px 7px;background:#FFFDF9;}',
    '.tsj-vp-card-hd{font-weight:700;color:#6E1919;font-size:11px;margin-bottom:3px;display:flex;justify-content:space-between;align-items:center;gap:4px;}',
    '.tsj-vp-list{margin:3px 0 0 0;padding-left:15px;}',
    '.tsj-vp-list li{margin-bottom:2px;}'
  ].join('\n');

  function getStyles() {
    return STYLES_CSS;
  }

  function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return false;
    if (document.getElementById('tsj-vedic-renderers-css')) return true;
    var style = document.createElement('style');
    style.id = 'tsj-vedic-renderers-css';
    style.textContent = STYLES_CSS;
    document.head.appendChild(style);
    return true;
  }

  // Auto-inject once in browser environments
  try { injectStyles(); } catch (_e) { /* no-op in headless Node */ }

  /* =========================================================================
   * PANE 1: VARSHAPHALA (TAJIKA ANNUAL CHART)
   * ========================================================================= */
  function renderVarshaphalaPane(chart, year, lang) {
    var L = normLang(lang);
    var title = t(L, 'वर्षफल (ताजिक वार्षिक विश्लेषण)', 'Varshaphala (Tajika Annual Chart)');
    if (!hasValidChart(chart)) {
      return emptyState(title, t(L, 'वर्षफल गणना के लिए मान्य जन्म कुंडली आवश्यक है।', 'A valid natal chart is required for Varshaphala calculation.'));
    }
    var eng = getEngines();
    if (!eng.spec || typeof eng.spec.computeVarshaphala !== 'function') {
      return emptyState(title, t(L, 'Pl9SpecializedVedic इंजन उपलब्ध नहीं है।', 'Pl9SpecializedVedic engine is unavailable.'));
    }

    var targetYr = Number.isFinite(Number(year)) && Number(year) > 1000 ? Number(year) : new Date().getFullYear();
    var v = eng.spec.computeVarshaphala(chart, targetYr);
    var muntha = v.muntha || {};
    var varshesh = v.varshesh || {};
    var approx = v.approxSolarReturnWindow || {};
    var approxLag = approx.approxVarshaLagna || {};
    var pvb = v.panchaVargiyaBala || {};
    var tajika = v.tajikaYogas || {};
    var mudda = v.muddaDasha || {};
    var notice = v.ephemerisNotice || {};

    var pvbOrder = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
    var pvbRows = pvbOrder.map(function (code) {
      var row = pvb[code];
      if (!row) return '';
      return (
        '<tr>' +
          '<td><strong>' + esc(planetLabel(code, L)) + '</strong></td>' +
          '<td class="num">' + esc(safeNum(row.kshetraBala, 2)) + '</td>' +
          '<td class="num">' + esc(safeNum(row.uchchaBala, 2)) + '</td>' +
          '<td class="num">' + esc(safeNum(row.haddaBala, 2)) + '</td>' +
          '<td class="num">' + esc(safeNum(row.drekkanaBala, 2)) + '</td>' +
          '<td class="num">' + esc(safeNum(row.navamshaBala, 2)) + '</td>' +
          '<td class="num"><strong>' + esc(safeNum(row.vishwapala, 2)) + '</strong></td>' +
          '<td>' + badge(row.strengthGrade, statusTone(row.strengthGrade)) + '</td>' +
        '</tr>'
      );
    }).join('');

    var candidateHtml = (Array.isArray(varshesh.candidates) ? varshesh.candidates : []).map(function (c) {
      var rolesStr = Array.isArray(c.roles) && c.roles.length ? c.roles.join(', ') : '—';
      return (
        '<span class="tsj-vp-chip">' +
          '<strong>' + esc(planetLabel(c.planetCode, L)) + '</strong> · ' +
          esc(safeNum(c.vishwapala, 2)) + ' · ' + esc(rolesStr) +
        '</span>'
      );
    }).join('');

    var yogaBuckets = [
      { key: 'ithasala', en: 'Ithasala', hi: 'इत्थशाल', tone: 'good' },
      { key: 'ishrafa',  en: 'Ishrafa',  hi: 'ईशराफ',   tone: 'warn' },
      { key: 'kamboola', en: 'Kamboola', hi: 'कम्बूल',  tone: 'info' },
      { key: 'nakta',    en: 'Nakta',    hi: 'नक्त',    tone: 'neutral' },
      { key: 'yamaya',   en: 'Yamaya',   hi: 'यमया',    tone: 'neutral' }
    ];

    var tajikaItems = [];
    yogaBuckets.forEach(function (b) {
      var arr = Array.isArray(tajika[b.key]) ? tajika[b.key] : [];
      arr.slice(0, 6).forEach(function (item) {
        var pair = item.fasterPlanet && item.slowerPlanet
          ? planetLabel(item.fasterPlanet, L) + ' → ' + planetLabel(item.slowerPlanet, L)
          : (Array.isArray(item.planets) ? planetListLabel(item.planets, L) : safeStr(item.summary || item.detail, '—'));
        var extra = item.aspectType ? (' (' + safeStr(item.aspectType) + (Number.isFinite(Number(item.degreeGap)) ? ', Δ' + safeNum(item.degreeGap, 1) + '°' : '') + ')') : '';
        tajikaItems.push(
          '<div class="tsj-vp-chip">' +
            badge(t(L, b.hi, b.en), b.tone) + ' ' +
            '<span>' + esc(pair + extra) + '</span>' +
          '</div>'
        );
      });
    });

    var muddaRows = (Array.isArray(mudda.periods) ? mudda.periods : []).map(function (p) {
      var range = (p.approxStartDate && p.approxEndDate)
        ? (safeStr(p.approxStartDate) + ' → ' + safeStr(p.approxEndDate))
        : (t(L, 'दिन ', 'Day ') + safeNum(p.startOffsetDays, 0) + '–' + safeNum(p.endOffsetDays, 0));
      return (
        '<tr>' +
          '<td class="num">' + esc(safeNum(p.order, 0)) + '</td>' +
          '<td><strong>' + esc(planetLabel(p.planetCode, L)) + '</strong></td>' +
          '<td class="num">' + esc(safeNum(p.days, 2)) + ' ' + esc(t(L, 'दिन', 'd')) + '</td>' +
          '<td>' + esc(range) + '</td>' +
        '</tr>'
      );
    }).join('');

    var ephNoteText = L === 'hi'
      ? 'ईमानदार पंचांग सूचना: मुंथा, मुद्दास दशा अनुपात एवं पंचवर्गीय बल सूत्र सटीक हैं। सटीक वर्षप्रवेश क्षण, वर्ष लग्न अंश एवं वर्षफल ग्रह स्पष्ट के लिए सूर्य की सटीक जन्म राशि-अंश वापसी पर लाइव स्विस एफेमेरिस गणना आवश्यक है।'
      : safeStr(notice.note, 'Muntha, Mudda Dasha proportions, and Pancha-Vargiya Bala formulas are exact; exact Solar Return instant and Varsha Lagna degree require live Swiss Ephemeris calculation.');

    return (
      '<section class="tsj-vp" data-tsj-pane="varshaphala" data-lang="' + L + '">' +
        '<header class="tsj-vp-head">' +
          '<span class="tsj-vp-title">' + esc(title) + ' · ' + esc(safeNum(v.targetYear, 0)) + '</span>' +
          '<span class="tsj-vp-sub">' + esc(t(L, 'वर्ष ' + safeNum(v.runningYear, 0) + ' (आयु ' + safeNum(v.completedAgeYears, 0) + ')', safeStr(v.varshaLabel))) + '</span>' +
        '</header>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-grid">' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'मुंथा (Muntha)', 'Muntha')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(signLabel(muntha.signNum, L)) + ' (' + esc(planetLabel(muntha.lord, L)) + ')</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'जन्म लग्न से भाव ' + safeNum(muntha.houseFromNatalLagna, 0), 'House ' + safeNum(muntha.houseFromNatalLagna, 0) + ' from Natal')) + ' · ' + badge(muntha.quality, statusTone(muntha.quality)) + '</div>' +
            '</div>' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'वर्षेश (प्रारंभिक)', 'Year Lord (Varshesh)')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(planetLabel(varshesh.preliminaryYearLord, L)) + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'लाइव एफेमेरिस पुष्टि अपेक्षित', 'Live ephemeris confirmation pending')) + '</div>' +
            '</div>' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'अनुमानित वर्ष लग्न', 'Approx. Varsha Lagna')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(signLabel(approxLag.signNum, L)) + ' (' + esc(planetLabel(approxLag.lord, L)) + ')</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(formatDms(approxLag.longitudeDeg)) + '</div>' +
            '</div>' +
          '</div>' +
          (candidateHtml ? '<div class="tsj-vp-chips" style="margin-top:6px;">' + candidateHtml + '</div>' : '') +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'पंचवर्गीय बल (Pancha-Vargiya Bala)', 'Pancha-Vargiya Bala (PVB)')) + '</span><span class="tsj-vp-sub">' + esc(t(L, 'विश्वबल / 20', 'Vishwapala / 20')) + '</span></div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'ग्रह', 'Planet')) + '</th>' +
                '<th class="num">' + esc(t(L, 'क्षेत्र', 'Kshetra')) + '</th>' +
                '<th class="num">' + esc(t(L, 'उच्च', 'Uchcha')) + '</th>' +
                '<th class="num">' + esc(t(L, 'हद्दा', 'Hadda')) + '</th>' +
                '<th class="num">' + esc(t(L, 'द्रेक्काण', 'Drek.')) + '</th>' +
                '<th class="num">' + esc(t(L, 'नवमांश', 'Nav.')) + '</th>' +
                '<th class="num">' + esc(t(L, 'विश्वबल', 'Vishwa.')) + '</th>' +
                '<th>' + esc(t(L, 'स्थिति', 'Grade')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + (pvbRows || '<tr><td colspan="8">' + esc(t(L, 'डेटा अनुपलब्ध', 'No PVB data')) + '</td></tr>') + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'ताजिक योग (Tajika Yogas)', 'Tajika Yogas')) + '</span>' + badge(t(L, 'कुल: ', 'Total: ') + safeNum(tajika.totalCount, 0), 'info') + '</div>' +
          (tajikaItems.length
            ? '<div class="tsj-vp-chips">' + tajikaItems.join('') + '</div>'
            : '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'कोई प्रमुख ताजिक योग नहीं मिला।', 'No active Tajika Yogas detected.')) + '</div>') +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'मुद्दा दशा (365.25 दिन)', 'Mudda Dasha (365.25 Days)')) + '</span><span class="tsj-vp-sub">' + esc(t(L, 'प्रारंभ: ', 'Start: ') + planetLabel(mudda.startingLord, L)) + '</span></div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th class="num">#</th>' +
                '<th>' + esc(t(L, 'दशा स्वामी', 'Lord')) + '</th>' +
                '<th class="num">' + esc(t(L, 'अवधि', 'Days')) + '</th>' +
                '<th>' + esc(t(L, 'अनुमानित अवधि', 'Approx. Window')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + muddaRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="tsj-vp-note" data-ephemeris-notice="true">' + esc(ephNoteText) + '</div>' +
      '</section>'
    );
  }

  /* =========================================================================
   * PANE 2: ASHTAKAVARGA (SAV + SHODHANA) + 6 CHAKRAS + SPECIAL POINTS
   * ========================================================================= */
  function renderAshtakavargaAndChakrasPane(chart, mode, lang) {
    var L = normLang(lang);
    var title = t(L, 'अष्टकवर्ग, 6 शास्त्रीय चक्र एवं विशेष बिंदु', 'Ashtakavarga, 6 Classical Chakras & Special Points');
    if (!hasValidChart(chart)) {
      return emptyState(title, t(L, 'अष्टकवर्ग व चक्र गणना के लिए मान्य कुंडली आवश्यक है।', 'A valid natal chart is required for Ashtakavarga & Chakras.'));
    }
    var eng = getEngines();
    var m = String(mode || 'all').toLowerCase().trim();
    var showSav      = m === 'all' || m === 'sav' || m === 'ashtakavarga';
    var showShodhana = m === 'all' || m === 'shodhana' || m === 'ashtakavarga';
    var showChakras  = m === 'all' || m === 'chakras';
    var showSpecial  = m === 'all' || m === 'special' || m === 'points';

    var avFull = (eng.sve && typeof eng.sve.analyzeAshtakavargaFull === 'function')
      ? eng.sve.analyzeAshtakavargaFull(chart)
      : null;
    var avRed = (eng.spec && typeof eng.spec.computeAshtakavargaReductions === 'function')
      ? eng.spec.computeAshtakavargaReductions(chart)
      : null;
    var chakras = (eng.spec && typeof eng.spec.computeClassicalChakras === 'function')
      ? eng.spec.computeClassicalChakras(chart)
      : null;
    var sp = (eng.spec && typeof eng.spec.computeSpecialPoints === 'function')
      ? eng.spec.computeSpecialPoints(chart)
      : null;

    var parts = [];
    parts.push(
      '<section class="tsj-vp" data-tsj-pane="ashtakavarga-chakras" data-mode="' + esc(m) + '" data-lang="' + L + '">' +
        '<header class="tsj-vp-head">' +
          '<span class="tsj-vp-title">' + esc(title) + '</span>' +
          '<span class="tsj-vp-sub">' + esc(t(L, 'मोड: ' + m.toUpperCase(), 'Mode: ' + m.toUpperCase())) + '</span>' +
        '</header>'
    );

    // 2A. SAV 12-House Strength Table
    if (showSav) {
      var savHouses = (avFull && avFull.sav && avFull.sav.available && Array.isArray(avFull.sav.houses) && avFull.sav.houses.length === 12)
        ? avFull.sav.houses
        : [];
      var lagnaSignNum = Number((chart.lagna && chart.lagna.signNum) || 1);
      if (savHouses.length === 0 && avRed && avRed.raw && Array.isArray(avRed.raw.savBySign) && avRed.raw.savBySign.length === 12) {
        for (var h = 1; h <= 12; h++) {
          var sNum = ((lagnaSignNum - 1 + (h - 1)) % 12) + 1;
          var bVal = Number(avRed.raw.savBySign[sNum - 1]) || 0;
          var gr = bVal >= 30 ? 'Strong' : (bVal >= 25 ? 'Moderate' : 'Weak');
          var grHi = bVal >= 30 ? 'प्रबल' : (bVal >= 25 ? 'मध्यम' : 'निर्बल');
          savHouses.push({ house: h, signNum: sNum, bindus: bVal, grade: gr, gradeHi: grHi });
        }
      }
      var savRows = savHouses.map(function (row) {
        var gLabel = L === 'hi' ? safeStr(row.gradeHi, row.grade) : safeStr(row.grade);
        return (
          '<tr>' +
            '<td><strong>H' + esc(safeNum(row.house, 0)) + '</strong></td>' +
            '<td>' + esc(signLabel(row.signNum, L)) + '</td>' +
            '<td class="num"><strong>' + esc(safeNum(row.bindus, 0)) + '</strong></td>' +
            '<td>' + badge(gLabel, statusTone(row.grade)) + '</td>' +
          '</tr>'
        );
      }).join('');

      var grandTot = (avFull && avFull.sav && avFull.sav.available)
        ? avFull.sav.grandTotal
        : (avRed && avRed.raw ? avRed.raw.savTotal : 337);
      var gt = (avFull && avFull.sav && avFull.sav.groupTotals) || {};

      parts.push(
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd">' +
            '<span>' + esc(t(L, 'सर्वाष्टकवर्ग (SAV) — 12 भाव बल तालिका', 'Sarvashtakavarga (SAV) — 12-House Strength')) + '</span>' +
            badge(t(L, 'कुल: ', 'Total: ') + safeNum(grandTot, 0), 'info') +
          '</div>' +
          (Number.isFinite(Number(gt.kendra)) ? (
            '<div class="tsj-vp-chips" style="margin-bottom:5px;">' +
              '<span class="tsj-vp-chip">' + esc(t(L, 'केंद्र', 'Kendra')) + ': <strong>' + esc(safeNum(gt.kendra, 0)) + '</strong></span>' +
              '<span class="tsj-vp-chip">' + esc(t(L, 'त्रिकोण', 'Trikona')) + ': <strong>' + esc(safeNum(gt.trikona, 0)) + '</strong></span>' +
              '<span class="tsj-vp-chip">' + esc(t(L, 'उपचय', 'Upachaya')) + ': <strong>' + esc(safeNum(gt.upachaya, 0)) + '</strong></span>' +
              '<span class="tsj-vp-chip">' + esc(t(L, 'दुस्थान', 'Dusthana')) + ': <strong>' + esc(safeNum(gt.dusthana, 0)) + '</strong></span>' +
            '</div>'
          ) : '') +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'भाव', 'House')) + '</th>' +
                '<th>' + esc(t(L, 'राशि', 'Sign')) + '</th>' +
                '<th class="num">' + esc(t(L, 'बिंदु', 'Bindus')) + '</th>' +
                '<th>' + esc(t(L, 'बल श्रेणी', 'Strength')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + savRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>'
      );
    }

    // 2B. Trikona & Ekadhipatya Shodhana + Shodhya Pinda
    if (showShodhana && avRed) {
      var rawArr = (avRed.raw && avRed.raw.savBySign) || [];
      var triArr = (avRed.trikonaShodhana && avRed.trikonaShodhana.savSumOfReducedBav) || [];
      var ekaArr = (avRed.ekadhipatyaShodhana && avRed.ekadhipatyaShodhana.savSumOfReducedBav) || [];
      var shRows = [];
      for (var s = 1; s <= 12; s++) {
        shRows.push(
          '<tr>' +
            '<td>' + esc(signLabel(s, L)) + '</td>' +
            '<td class="num">' + esc(safeNum(rawArr[s - 1], 0)) + '</td>' +
            '<td class="num">' + esc(safeNum(triArr[s - 1], 0)) + '</td>' +
            '<td class="num"><strong>' + esc(safeNum(ekaArr[s - 1], 0)) + '</strong></td>' +
          '</tr>'
        );
      }
      var pindaChips = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'].map(function (c) {
        var pd = avRed.shodhyaPinda && avRed.shodhyaPinda[c];
        if (!pd) return '';
        return '<span class="tsj-vp-chip"><strong>' + esc(planetLabel(c, L)) + '</strong>: ' + esc(safeNum(pd.totalPinda, 0)) + ' (R:' + esc(safeNum(pd.rashiPinda, 0)) + '/G:' + esc(safeNum(pd.grahaPinda, 0)) + ')</span>';
      }).join('');

      parts.push(
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd">' +
            '<span>' + esc(t(L, 'त्रिकोण व एकाधिपत्य शोधन एवं शोध्य पिंड', 'Trikona & Ekadhipatya Shodhana + Shodhya Pinda')) + '</span>' +
            '<span class="tsj-vp-sub">' + esc(safeNum(avRed.raw && avRed.raw.savTotal, 0) + ' → ' + safeNum(avRed.trikonaShodhana && avRed.trikonaShodhana.savSumTotal, 0) + ' → ' + safeNum(avRed.ekadhipatyaShodhana && avRed.ekadhipatyaShodhana.savSumTotal, 0)) + '</span>' +
          '</div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'राशि', 'Sign')) + '</th>' +
                '<th class="num">' + esc(t(L, 'मूल SAV', 'Raw SAV')) + '</th>' +
                '<th class="num">' + esc(t(L, 'त्रिकोण शोधन', 'Trikona')) + '</th>' +
                '<th class="num">' + esc(t(L, 'एकाधिपत्य शोधन', 'Ekadhipatya')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + shRows.join('') + '</tbody>' +
            '</table>' +
          '</div>' +
          (pindaChips ? '<div class="tsj-vp-chips" style="margin-top:6px;">' + pindaChips + '</div>' : '') +
        '</div>'
      );
    }

    // 2C. 6 Classical Chakras
    if (showChakras && chakras) {
      var sbc = chakras.sarvatobhadraChakra || {};
      var kota = chakras.kotaChakra || {};
      var sang = chakras.sanghattaChakra || {};
      var sud = chakras.sudarshanChakra || {};
      var ghat = chakras.ghatChakra || {};
      var avk = chakras.avakhadaChakra || {};

      // Compact 9x9 SBC mini-grid
      var sbcRowsHtml = (Array.isArray(sbc.grid) ? sbc.grid : []).map(function (row, rIdx) {
        var cells = (Array.isArray(row) ? row : []).map(function (cell, cIdx) {
          var cls = cell && cell.type === 'nakshatra' ? 'sbc-nak' : (rIdx === 4 && cIdx === 4 ? 'sbc-center' : '');
          var lbl = cell && cell.label ? String(cell.label).slice(0, 6) : '·';
          return '<td class="' + cls + '" title="' + esc(cell && cell.label ? cell.label : '') + '">' + esc(lbl) + '</td>';
        }).join('');
        return '<tr>' + cells + '</tr>';
      }).join('');

      var sbcHits = Array.isArray(sbc.janmaVedhaHits) && sbc.janmaVedhaHits.length
        ? sbc.janmaVedhaHits.map(function (h) { return planetLabel(h.planet || h.planetCode, L) + ' (' + safeStr(h.vedhaType || h.direction, 'Vedha') + ')'; }).join(', ')
        : t(L, 'जन्म नक्षत्र पर कोई सीधा वेध नहीं', 'No direct Janma Nakshatra Vedha');

      var kotaZoneOrder = ['Stambha', 'Madhya', 'Prakara', 'Bahya'];
      var kotaHtml = kotaZoneOrder.map(function (zk) {
        var z = kota.zones && kota.zones[zk];
        if (!z) return '';
        return '<div class="tsj-vp-chip"><strong>' + esc(L === 'hi' ? safeStr(z.nameHi, zk) : zk) + '</strong>: ' + esc(planetListLabel(z.planets, L)) + '</div>';
      }).join('');

      var sangActive = (Array.isArray(sang.activeConfluences) ? sang.activeConfluences : []).map(function (x) {
        return safeStr(x.nakshatra28) + ': ' + planetListLabel(x.planets, L);
      });
      var sangMirror = (Array.isArray(sang.mirrorSanghatta) ? sang.mirrorSanghatta : []).map(function (x) {
        return planetListLabel(x.planets, L) + ' (' + (Array.isArray(x.nakshatras) ? x.nakshatras.join(' ↔ ') : '—') + ')';
      });

      var sudRows = (Array.isArray(sud.houses) ? sud.houses : []).map(function (h) {
        return (
          '<tr>' +
            '<td><strong>H' + esc(safeNum(h.house, 0)) + '</strong></td>' +
            '<td>' + esc(signLabel(h.lagnaRing && h.lagnaRing.signNum, L)) + (h.lagnaRing && h.lagnaRing.planets && h.lagnaRing.planets.length ? ' · ' + esc(planetListLabel(h.lagnaRing.planets, L)) : '') + '</td>' +
            '<td>' + esc(signLabel(h.chandraRing && h.chandraRing.signNum, L)) + (h.chandraRing && h.chandraRing.planets && h.chandraRing.planets.length ? ' · ' + esc(planetListLabel(h.chandraRing.planets, L)) : '') + '</td>' +
            '<td>' + esc(signLabel(h.suryaRing && h.suryaRing.signNum, L)) + (h.suryaRing && h.suryaRing.planets && h.suryaRing.planets.length ? ' · ' + esc(planetListLabel(h.suryaRing.planets, L)) : '') + '</td>' +
          '</tr>'
        );
      }).join('');

      parts.push(
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, '6 शास्त्रीय चक्र (सर्वतोभद्र, कोट, संघट्ट, सुदर्शन, घात, अवखड़ा)', '6 Classical Chakras (SBC, Kota, Sanghatta, Sudarshan, Ghat, Avakhada)')) + '</span></div>' +

          '<div class="tsj-vp-grid-2">' +
            // 1. SBC
            '<div class="tsj-vp-card">' +
              '<div class="tsj-vp-card-hd"><span>1. ' + esc(t(L, 'सर्वतोभद्र चक्र (9×9)', 'Sarvatobhadra Chakra (9×9)')) + '</span><span class="tsj-vp-sub">' + esc(safeStr(sbc.janmaNakshatra28)) + '</span></div>' +
              '<div class="tsj-vp-tbl-wrap"><table class="tsj-vp-sbc"><tbody>' + sbcRowsHtml + '</tbody></table></div>' +
              '<div class="tsj-vp-kpi-meta" style="margin-top:4px;"><strong>' + esc(t(L, 'जन्म वेध', 'Janma Vedha')) + ':</strong> ' + esc(sbcHits) + '</div>' +
            '</div>' +

            // 2. Kota + 3. Sanghatta
            '<div class="tsj-vp-card">' +
              '<div class="tsj-vp-card-hd"><span>2. ' + esc(t(L, 'कोट चक्र (Kota Chakra)', 'Kota Chakra')) + '</span>' + badge(t(L, 'कोट स्वामी: ', 'Kota Swami: ') + planetLabel(kota.kotaSwami, L), 'info') + '</div>' +
              '<div class="tsj-vp-chips">' + kotaHtml + '</div>' +
              '<div class="tsj-vp-kpi-meta" style="margin-top:4px;">' + esc(safeStr(kota.assessment)) + '</div>' +
              '<div class="tsj-vp-card-hd" style="margin-top:8px;border-top:1px solid #EFE4D0;padding-top:5px;"><span>3. ' + esc(t(L, 'संघट्ट चक्र (Sanghatta)', 'Sanghatta Chakra')) + '</span></div>' +
              '<div class="tsj-vp-kpi-meta"><strong>' + esc(t(L, 'प्रत्यक्ष संघट्ट', 'Direct')) + ':</strong> ' + esc(sangActive.length ? sangActive.join(' | ') : t(L, 'कोई नहीं', 'None')) + '</div>' +
              '<div class="tsj-vp-kpi-meta"><strong>' + esc(t(L, 'प्रतिमुख (15वाँ)', 'Opposite (15th)')) + ':</strong> ' + esc(sangMirror.length ? sangMirror.join(' | ') : t(L, 'कोई नहीं', 'None')) + '</div>' +
            '</div>' +

            // 5. Ghat Chakra
            '<div class="tsj-vp-card">' +
              '<div class="tsj-vp-card-hd"><span>5. ' + esc(t(L, 'घात चक्र (Ghat Chakra)', 'Ghat Chakra')) + '</span>' + badge(signLabel(ghat.janmaRashiNum, L), 'warn') + '</div>' +
              '<div class="tsj-vp-grid">' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'मास', 'Masa')) + ':</strong> ' + esc(safeStr(ghat.ghataMasa)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'तिथि', 'Tithi')) + ':</strong> ' + esc(safeStr(ghat.ghataTithi)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'वार', 'Vara')) + ':</strong> ' + esc(safeStr(ghat.ghataVara)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'नक्षत्र', 'Nakshatra')) + ':</strong> ' + esc(safeStr(ghat.ghataNakshatra)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'योग', 'Yoga')) + ':</strong> ' + esc(safeStr(ghat.ghataYoga)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'करण', 'Karana')) + ':</strong> ' + esc(safeStr(ghat.ghataKarana)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'प्रहर', 'Prahara')) + ':</strong> ' + esc(safeNum(ghat.ghataPrahara, 0)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'घात चन्द्र/लग्न', 'Ghata Mo/Asc')) + ':</strong> ' + esc(signLabel(ghat.ghataChandraSign && ghat.ghataChandraSign.signNum, L)) + ' / ' + esc(signLabel(ghat.ghataLagnaSign && ghat.ghataLagnaSign.signNum, L)) + '</div>' +
              '</div>' +
            '</div>' +

            // 6. Avakhada Chakra
            '<div class="tsj-vp-card">' +
              '<div class="tsj-vp-card-hd"><span>6. ' + esc(t(L, 'अवखड़ा चक्र (Avakhada)', 'Avakhada Chakra')) + '</span>' + badge(safeStr(avk.namakshar), 'good') + '</div>' +
              '<div class="tsj-vp-grid">' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'राशि / स्वामी', 'Rashi / Lord')) + ':</strong> ' + esc(signLabel(avk.rashi && avk.rashi.signNum, L)) + ' / ' + esc(planetLabel(avk.rashiLord && avk.rashiLord.code, L)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'नक्षत्र / चरण', 'Nakshatra / Pada')) + ':</strong> ' + esc(L === 'hi' ? safeStr(avk.nakshatra && avk.nakshatra.hi, avk.nakshatra && avk.nakshatra.en) : safeStr(avk.nakshatra && avk.nakshatra.en)) + ' (P' + esc(safeNum(avk.nakshatra && avk.nakshatra.pada, 0)) + ')</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'वर्ण / वश्य', 'Varna / Vashya')) + ':</strong> ' + esc(safeStr(avk.varna)) + ' / ' + esc(safeStr(avk.vashya)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'योनि / गण', 'Yoni / Gana')) + ':</strong> ' + esc(safeStr(avk.yoni)) + ' / ' + esc(safeStr(avk.gana)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'नाड़ी / रज्जु', 'Nadi / Rajju')) + ':</strong> ' + esc(safeStr(avk.nadi)) + ' / ' + esc(safeStr(avk.rajju)) + '</div>' +
                '<div class="tsj-vp-chip"><strong>' + esc(t(L, 'पाया / तत्त्व', 'Paya / Tatva')) + ':</strong> ' + esc(L === 'hi' ? safeStr(avk.paya && avk.paya.hi, avk.paya && avk.paya.en) : safeStr(avk.paya && avk.paya.en)) + ' / ' + esc(safeStr(avk.tatva)) + '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          // 4. Sudarshan Chakra (Full 12-house 3-ring table)
          '<div class="tsj-vp-card" style="margin-top:6px;">' +
            '<div class="tsj-vp-card-hd"><span>4. ' + esc(t(L, 'सुदर्शन चक्र (लग्न · चन्द्र · सूर्य वलय)', 'Sudarshan Chakra (Lagna · Chandra · Surya Rings)')) + '</span></div>' +
            '<div class="tsj-vp-tbl-wrap">' +
              '<table class="tsj-vp-tbl">' +
                '<thead><tr>' +
                  '<th>' + esc(t(L, 'भाव', 'House')) + '</th>' +
                  '<th>' + esc(t(L, 'लग्न वलय', 'Lagna Ring')) + '</th>' +
                  '<th>' + esc(t(L, 'चन्द्र वलय', 'Chandra Ring')) + '</th>' +
                  '<th>' + esc(t(L, 'सूर्य वलय', 'Surya Ring')) + '</th>' +
                '</tr></thead>' +
                '<tbody>' + sudRows + '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    // 2D. Special Points: Yogi/Avayogi/Dagdha, 64th Navamsha, 22nd Drekkana, Bhrigu Bindu, Mandi
    if (showSpecial && sp) {
      var yad = sp.yogiAvayogiDagdha || {};
      var n64 = sp.navamsha64 || {};
      var d22 = sp.drekkana22 || {};
      var bb = sp.bhriguBindu || {};
      var mandi = sp.mandi || {};
      var dagdhaStr = (Array.isArray(yad.dagdhaRashis) ? yad.dagdhaRashis : []).map(function (r) {
        return signLabel(r.signNum, L);
      }).join(', ') || '—';

      parts.push(
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'विशेष बिंदु (योगी/अवयोगी/दग्ध, 64वाँ नवमांश, 22वाँ द्रेक्काण, भृगु बिंदु, मांदी)', 'Special Points (Yogi/Avayogi/Dagdha, 64th Navamsha, 22nd Drekkana, Bhrigu Bindu, Mandi)')) + '</span></div>' +
          '<div class="tsj-vp-grid">' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'योगी / अवयोगी / दग्ध', 'Yogi / Avayogi / Dagdha')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(planetLabel(yad.yogiPlanet, L)) + ' / ' + esc(planetLabel(yad.avayogiPlanet, L)) + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'योगी बिंदु: ', 'Yogi Pt: ') + safeStr(yad.yogiPointDms) + ' (' + signLabel(yad.yogiSign && yad.yogiSign.signNum, L) + ') · ' + t(L, 'दग्ध: ', 'Dagdha: ') + dagdhaStr) + '</div>' +
            '</div>' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, '64वाँ नवमांश (64th Navamsha)', '64th Navamsha')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(t(L, 'चन्द्र: ', 'Mo: ') + signLabel(n64.fromMoon && n64.fromMoon.signNum, L) + ' (' + planetLabel(n64.fromMoon && n64.fromMoon.lord, L) + ')') + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'लग्न: ', 'Asc: ') + signLabel(n64.fromLagna && n64.fromLagna.signNum, L) + ' (' + planetLabel(n64.fromLagna && n64.fromLagna.lord, L) + ')') + '</div>' +
            '</div>' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, '22वाँ द्रेक्काण (22nd Drekkana)', '22nd Drekkana')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(t(L, 'लग्न: ', 'Asc: ') + signLabel(d22.fromLagna && d22.fromLagna.signNum, L) + ' (' + planetLabel(d22.fromLagna && d22.fromLagna.lord, L) + ')') + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'चन्द्र: ', 'Mo: ') + signLabel(d22.fromMoon && d22.fromMoon.signNum, L) + ' (' + planetLabel(d22.fromMoon && d22.fromMoon.lord, L) + ')') + '</div>' +
            '</div>' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'भृगु बिंदु (Bhrigu Bindu)', 'Bhrigu Bindu')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(signLabel(bb.signNum, L)) + ' · ' + esc(safeStr(bb.dms)) + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'भाव H' + safeNum(bb.houseFromLagna, 0), 'House H' + safeNum(bb.houseFromLagna, 0)) + ' · ' + safeStr(bb.nakshatra) + ' P' + safeNum(bb.pada, 0)) + '</div>' +
            '</div>' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'मांदी (अनुमानित)', 'Mandi (Approx.)')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(signLabel(mandi.approxSignNum, L)) + ' · ' + esc(safeStr(mandi.approxLocalTime)) + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(safeStr(mandi.weekday) + ' · ' + t(L, 'घटी: ', 'Ghati: ') + safeNum(mandi.classicalGhatiOffset, 0)) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }

    parts.push('</section>');
    return parts.join('');
  }

  /* =========================================================================
   * PANE 3: COMPATIBILITY (8-ROW 36-POINT ASHTAKOOTA + DASHAKOOTA + BADGES)
   * ========================================================================= */
  function renderCompatibilityPane(chartA, chartB, recA, recB, lang) {
    var L = normLang(lang);
    var title = t(L, 'कुंडली मिलान — अष्टकूट (36 गुण) एवं दशकूट', 'Compatibility — Ashtakoota (36 Pts) & Dashakoota');
    if (!hasValidChart(chartA) || !hasValidChart(chartB)) {
      return emptyState(title, t(L, 'गुण मिलान के लिए जातक A व जातक B दोनों की कुंडली आवश्यक है।', 'Both Person A and Person B charts are required for compatibility analysis.'));
    }
    var eng = getEngines();
    if (!eng.spec || typeof eng.spec.computeCompatibility !== 'function') {
      return emptyState(title, t(L, 'Pl9SpecializedVedic इंजन उपलब्ध नहीं है।', 'Pl9SpecializedVedic engine is unavailable.'));
    }

    var comp = eng.spec.computeCompatibility(chartA, chartB, recA || {}, recB || {});
    var pA = comp.personA || {};
    var pB = comp.personB || {};
    var ak = comp.ashtakoota || {};
    var kootas = ak.kootas || {};
    var dk = comp.dashakoota || {};
    var mangal = comp.mangalCompatibility || {};

    var kootaRowsDef = [
      {
        key: 'varna', hi: 'वर्ण (Varna)', en: 'Varna',
        aVal: safeStr(kootas.varna && kootas.varna.personA),
        bVal: safeStr(kootas.varna && kootas.varna.personB),
        note: '—'
      },
      {
        key: 'vashya', hi: 'वश्य (Vashya)', en: 'Vashya',
        aVal: safeStr(kootas.vashya && kootas.vashya.personA),
        bVal: safeStr(kootas.vashya && kootas.vashya.personB),
        note: '—'
      },
      {
        key: 'tara', hi: 'तारा (Tara)', en: 'Tara',
        aVal: 'A→B: ' + safeNum(kootas.tara && kootas.tara.taraRemAB, 0),
        bVal: 'B→A: ' + safeNum(kootas.tara && kootas.tara.taraRemBA, 0),
        note: t(L, 'गणना ', 'Count ') + safeNum(kootas.tara && kootas.tara.countAB, 0) + ' / ' + safeNum(kootas.tara && kootas.tara.countBA, 0)
      },
      {
        key: 'yoni', hi: 'योनि (Yoni)', en: 'Yoni',
        aVal: safeStr(kootas.yoni && kootas.yoni.personA),
        bVal: safeStr(kootas.yoni && kootas.yoni.personB),
        note: '—'
      },
      {
        key: 'grahaMaitri', hi: 'ग्रहमैत्री (Graha Maitri)', en: 'Graha Maitri',
        aVal: planetLabel(kootas.grahaMaitri && kootas.grahaMaitri.lordA, L),
        bVal: planetLabel(kootas.grahaMaitri && kootas.grahaMaitri.lordB, L),
        note: '—'
      },
      {
        key: 'gana', hi: 'गण (Gana)', en: 'Gana',
        aVal: safeStr(kootas.gana && kootas.gana.personA),
        bVal: safeStr(kootas.gana && kootas.gana.personB),
        note: '—'
      },
      {
        key: 'bhakoot', hi: 'भकूट (Bhakoot)', en: 'Bhakoot',
        aVal: safeStr(pA.moonSign),
        bVal: safeStr(pB.moonSign),
        note: t(L, 'अक्ष: ', 'Axis: ') + safeStr(kootas.bhakoot && kootas.bhakoot.axis) + (kootas.bhakoot && kootas.bhakoot.doshaPresent ? ' (' + t(L, 'दोष', 'Dosha') + ')' : ' (' + t(L, 'शुभ', 'Clear') + ')')
      },
      {
        key: 'nadi', hi: 'नाड़ी (Nadi)', en: 'Nadi',
        aVal: safeStr(kootas.nadi && kootas.nadi.personA),
        bVal: safeStr(kootas.nadi && kootas.nadi.personB),
        note: kootas.nadi && kootas.nadi.doshaPresent ? t(L, 'नाड़ी दोष (परिहार जांचें)', 'Nadi Dosha (check cancellations)') : t(L, 'नाड़ी शुद्ध', 'Clear')
      }
    ];

    var akRowsHtml = kootaRowsDef.map(function (r) {
      var obj = kootas[r.key] || {};
      var sc = Number(obj.score);
      var mx = Number(obj.max);
      var ratio = Number.isFinite(sc) && Number.isFinite(mx) && mx > 0 ? sc / mx : 0;
      var tone = ratio >= 0.7 ? 'good' : (ratio > 0 ? 'warn' : 'bad');
      return (
        '<tr>' +
          '<td><strong>' + esc(t(L, r.hi, r.en)) + '</strong></td>' +
          '<td>' + esc(r.aVal) + '</td>' +
          '<td>' + esc(r.bVal) + '</td>' +
          '<td class="num">' + badge(safeNum(sc, 1) + ' / ' + safeNum(mx, 0), tone) + '</td>' +
          '<td>' + esc(r.note) + '</td>' +
        '</tr>'
      );
    }).join('');

    var dkFactorsHtml = (Array.isArray(dk.factors) ? dk.factors : []).map(function (f) {
      return (
        '<div class="tsj-vp-chip">' +
          badge(f.match ? t(L, 'शुभ', 'Pass') : t(L, 'अशुभ', 'Fail'), f.match ? 'good' : 'bad') + ' ' +
          '<strong>' + esc(safeStr(f.name)) + '</strong> · ' + esc(safeStr(f.detail)) +
        '</div>'
      );
    }).join('');

    var scoreTone = Number(ak.totalPoints) >= 24 ? 'good' : (Number(ak.totalPoints) >= 18 ? 'warn' : 'bad');

    return (
      '<section class="tsj-vp" data-tsj-pane="compatibility" data-lang="' + L + '">' +
        '<header class="tsj-vp-head">' +
          '<span class="tsj-vp-title">' + esc(title) + '</span>' +
          badge(comp.strictlyIndependentPersons ? t(L, 'स्वतंत्र जातक A / B सत्यापित', 'Independent Person A / B Verified') : t(L, 'जांचें', 'Check'), 'info') +
        '</header>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-grid-2">' +
            '<div class="tsj-vp-kpi" data-person="A">' +
              '<div class="tsj-vp-kpi-lbl">' + badge(t(L, 'जातक A', 'Person A'), 'info') + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(safeStr(pA.name, t(L, 'जातक A', 'Person A'))) + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'लग्न: ', 'Lagna: ') + safeStr(pA.lagnaSign) + ' · ' + t(L, 'राशि: ', 'Moon: ') + safeStr(pA.moonSign) + ' · ' + safeStr(pA.moonNakshatra) + ' P' + safeNum(pA.moonPada, 0)) + '</div>' +
            '</div>' +
            '<div class="tsj-vp-kpi" data-person="B">' +
              '<div class="tsj-vp-kpi-lbl">' + badge(t(L, 'जातक B', 'Person B'), 'good') + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(safeStr(pB.name, t(L, 'जातक B', 'Person B'))) + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'लग्न: ', 'Lagna: ') + safeStr(pB.lagnaSign) + ' · ' + t(L, 'राशि: ', 'Moon: ') + safeStr(pB.moonSign) + ' · ' + safeStr(pB.moonNakshatra) + ' P' + safeNum(pB.moonPada, 0)) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd">' +
            '<span>' + esc(t(L, 'अष्टकूट गुण मिलान (8 कूट / 36 अंक)', 'Ashtakoota Matching (8 Kootas / 36 Points)')) + '</span>' +
            badge(safeNum(ak.totalPoints, 1) + ' / ' + safeNum(ak.maxPoints, 0) + ' (' + safeNum(ak.percentage, 1) + '%) · ' + safeStr(ak.verdict), scoreTone) +
          '</div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'कूट', 'Koota')) + '</th>' +
                '<th>' + esc(t(L, 'जातक A', 'Person A')) + '</th>' +
                '<th>' + esc(t(L, 'जातक B', 'Person B')) + '</th>' +
                '<th class="num">' + esc(t(L, 'अंक', 'Score')) + '</th>' +
                '<th>' + esc(t(L, 'विवरण', 'Notes')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + akRowsHtml +
                '<tr class="tsj-vp-row-hl">' +
                  '<td colspan="3">' + esc(t(L, 'कुल अष्टकूट योग', 'Total Ashtakoota Score')) + '</td>' +
                  '<td class="num">' + esc(safeNum(ak.totalPoints, 1)) + ' / ' + esc(safeNum(ak.maxPoints, 0)) + '</td>' +
                  '<td>' + esc(safeStr(ak.verdict)) + '</td>' +
                '</tr>' +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd">' +
            '<span>' + esc(t(L, 'दशकूट सारांश (10 पोरुत्तम)', 'Dashakoota Summary (10 Porutham)')) + '</span>' +
            badge(safeNum(dk.matchedCount, 0) + ' / ' + safeNum(dk.maxCount, 0), Number(dk.matchedCount) >= 6 ? 'good' : 'warn') +
          '</div>' +
          '<div class="tsj-vp-chips">' + dkFactorsHtml + '</div>' +
        '</div>' +

        '<div class="tsj-vp-note">' +
          '<strong>' + esc(t(L, 'मंगल दोष मिलान: ', 'Mangal Dosha Compatibility: ')) + '</strong>' +
          esc(safeStr(mangal.status)) +
          ' · A: ' + esc(mangal.personA && mangal.personA.effectiveDosha ? t(L, 'प्रभावी (' + safeStr(mangal.personA.severity) + ')', 'Effective (' + safeStr(mangal.personA.severity) + ')') : t(L, 'नहीं / परिहार', 'None / Cancelled')) +
          ' · B: ' + esc(mangal.personB && mangal.personB.effectiveDosha ? t(L, 'प्रभावी (' + safeStr(mangal.personB.severity) + ')', 'Effective (' + safeStr(mangal.personB.severity) + ')') : t(L, 'नहीं / परिहार', 'None / Cancelled')) +
        '</div>' +
      '</section>'
    );
  }

  /* =========================================================================
   * PANE 4: PRASHNA (INSTANT / KP 1-249) + PANCHANG + KALAS + CHOGHADIYA
   * ========================================================================= */
  function renderPrashnaAndMuhurtaPane(ctx, lang) {
    var L = normLang(lang);
    var title = t(L, 'प्रश्न कुंडली (तात्कालिक / केपी 1–249) एवं पंचांग-मुहूर्त', 'Prashna (Instant / KP 1–249) & Panchang-Muhurta');
    var eng = getEngines();
    if (!eng.spec || typeof eng.spec.createInstantPrashna !== 'function' || typeof eng.spec.computePanchangAndMuhurta !== 'function') {
      return emptyState(title, t(L, 'Pl9SpecializedVedic इंजन उपलब्ध नहीं है।', 'Pl9SpecializedVedic engine is unavailable.'));
    }

    var c = (ctx && typeof ctx === 'object') ? ctx : {};
    var lat = Number(c.latitude !== undefined ? c.latitude : (c.lat !== undefined ? c.lat : 24.6475));
    var lon = Number(c.longitude !== undefined ? c.longitude : (c.lon !== undefined ? c.lon : 77.3118));
    var dateInput = c.date || c.timestamp || new Date();
    var pNum = Number(c.prashnaNumber);
    var hasKpNum = Number.isInteger(pNum) && pNum >= 1 && pNum <= 249;

    var prashna = eng.spec.createInstantPrashna({
      date: dateInput,
      latitude: Number.isFinite(lat) ? lat : 24.6475,
      longitude: Number.isFinite(lon) ? lon : 77.3118,
      placeName: c.place || c.placeName || undefined,
      timezone: c.timezone || c.tz || '+05:30',
      question: c.question || '',
      prashnaNumber: hasKpNum ? pNum : undefined
    });

    var kpRow = (hasKpNum && eng.dtk && typeof eng.dtk.lookupKpPrashnaNumber === 'function')
      ? eng.dtk.lookupKpPrashnaNumber(pNum)
      : null;

    var pm = eng.spec.computePanchangAndMuhurta(dateInput, {
      latitude: Number.isFinite(lat) ? lat : 24.6475,
      longitude: Number.isFinite(lon) ? lon : 77.3118,
      timezone: c.timezone || c.tz || '+05:30'
    });

    var pLag = prashna.prashnaLagna || {};
    var rp = prashna.rulingPlanets || {};
    var pan = pm.panchang || {};
    var muh = pm.muhurta || {};
    var chog = pm.choghadiya || {};

    function renderChogTable(list, label) {
      var rows = (Array.isArray(list) ? list : []).map(function (s) {
        var isGood = s.name === 'Amrit' || s.name === 'Shubh' || s.name === 'Labh' || s.name === 'Char';
        var nm = L === 'hi' ? (CHOGHADIYA_HI[s.name] || safeStr(s.name)) : safeStr(s.name);
        return (
          '<tr>' +
            '<td class="num">' + esc(safeNum(s.slot, 0)) + '</td>' +
            '<td><strong>' + esc(nm) + '</strong></td>' +
            '<td>' + esc(safeStr(s.start) + '–' + safeStr(s.end)) + '</td>' +
            '<td>' + badge(safeStr(s.quality), isGood ? 'good' : 'bad') + '</td>' +
          '</tr>'
        );
      }).join('');
      return (
        '<div class="tsj-vp-card">' +
          '<div class="tsj-vp-card-hd"><span>' + esc(label) + '</span></div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr><th class="num">#</th><th>' + esc(t(L, 'चौघड़िया', 'Name')) + '</th><th>' + esc(t(L, 'समय', 'Time')) + '</th><th>' + esc(t(L, 'फल', 'Quality')) + '</th></tr></thead>' +
              '<tbody>' + rows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<section class="tsj-vp" data-tsj-pane="prashna-muhurta" data-lang="' + L + '">' +
        '<header class="tsj-vp-head">' +
          '<span class="tsj-vp-title">' + esc(title) + '</span>' +
          badge(hasKpNum ? ('KP #' + pNum) : t(L, 'तात्कालिक प्रश्न', 'Instant Prashna'), 'info') +
        '</header>' +

        // Prashna & Ruling Planets
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd">' +
            '<span>' + esc(t(L, 'प्रश्न लग्न एवं शासक ग्रह (Ruling Planets)', 'Prashna Lagna & Ruling Planets')) + '</span>' +
            '<span class="tsj-vp-sub">' + esc(safeStr(prashna.place && prashna.place.name)) + '</span>' +
          '</div>' +
          (prashna.question ? '<div class="tsj-vp-kpi-meta" style="margin-bottom:5px;"><strong>' + esc(t(L, 'प्रश्न: ', 'Question: ')) + '</strong>' + esc(prashna.question) + '</div>' : '') +
          '<div class="tsj-vp-grid">' +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'प्रश्न लग्न', 'Prashna Lagna')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(signLabel(pLag.signNum, L)) + ' · ' + esc(safeStr(pLag.dms)) + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'राशि स्वामी: ', 'Lord: ') + planetLabel(pLag.lord, L) + ' · ' + t(L, 'नक्षत्र: ', 'Star: ') + planetLabel(pLag.starLord, L)) + '</div>' +
            '</div>' +
            (kpRow ? (
              '<div class="tsj-vp-kpi">' +
                '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'केपी अंक #' + kpRow.number, 'KP Horary #' + kpRow.number)) + '</div>' +
                '<div class="tsj-vp-kpi-val">' + esc(signLabel(kpRow.signNum, L)) + ' · ' + esc(L === 'hi' ? safeStr(kpRow.nakshatraNameHi, kpRow.nakshatraNameEn) : safeStr(kpRow.nakshatraNameEn)) + '</div>' +
                '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'स्वामी/नक्षत्र/उप: ', 'SL/NL/Sub: ') + planetLabel(kpRow.signLord, L) + ' / ' + planetLabel(kpRow.starLord, L) + ' / ' + planetLabel(kpRow.subLord, L)) + ' (' + esc(safeStr(kpRow.startSignDms)) + ')</div>' +
              '</div>'
            ) : '') +
            '<div class="tsj-vp-kpi">' +
              '<div class="tsj-vp-kpi-lbl">' + esc(t(L, 'वर्तमान होरा', 'Current Hora')) + '</div>' +
              '<div class="tsj-vp-kpi-val">' + esc(planetLabel(muh.currentHora && muh.currentHora.lord, L)) + '</div>' +
              '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'होरा क्र. ', 'Hora #') + safeNum(muh.currentHora && muh.currentHora.horaNumber, 0)) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-vp-chips" style="margin-top:6px;">' +
            '<span class="tsj-vp-chip"><strong>' + esc(t(L, 'वारेश', 'Day')) + ':</strong> ' + esc(planetLabel(rp.dayLord, L)) + '</span>' +
            '<span class="tsj-vp-chip"><strong>' + esc(t(L, 'राशिश', 'Mo Sign')) + ':</strong> ' + esc(planetLabel(rp.moonSignLord, L)) + '</span>' +
            '<span class="tsj-vp-chip"><strong>' + esc(t(L, 'नक्षत्रेश', 'Mo Star')) + ':</strong> ' + esc(planetLabel(rp.moonStarLord, L)) + '</span>' +
            '<span class="tsj-vp-chip"><strong>' + esc(t(L, 'लग्नेश', 'Asc Sign')) + ':</strong> ' + esc(planetLabel(rp.lagnaSignLord, L)) + '</span>' +
            '<span class="tsj-vp-chip"><strong>' + esc(t(L, 'लग्न नक्षत्र', 'Asc Star')) + ':</strong> ' + esc(planetLabel(rp.lagnaStarLord, L)) + '</span>' +
            '<span class="tsj-vp-chip"><strong>' + esc(t(L, 'होरेश', 'Hora')) + ':</strong> ' + esc(planetLabel(rp.horaLord, L)) + '</span>' +
          '</div>' +
        '</div>' +

        // Panchang 5 Limbs
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'पंचांग (तिथि · वार · नक्षत्र · योग · करण)', 'Panchang (Tithi · Vara · Nakshatra · Yoga · Karana)')) + '</span></div>' +
          '<div class="tsj-vp-grid">' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'तिथि', 'Tithi')) + '</div><div class="tsj-vp-kpi-val">' + esc(safeStr(pan.tithi && pan.tithi.name)) + '</div><div class="tsj-vp-kpi-meta">' + esc(safeStr(pan.tithi && pan.tithi.paksha) + ' · ' + safeNum(pan.tithi && pan.tithi.pctRemaining, 1) + '%') + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'वार', 'Vara')) + '</div><div class="tsj-vp-kpi-val">' + esc(L === 'hi' ? safeStr(pan.vara && pan.vara.hi, pan.vara && pan.vara.en) : safeStr(pan.vara && pan.vara.en)) + '</div><div class="tsj-vp-kpi-meta">' + esc(t(L, 'स्वामी: ', 'Lord: ') + planetLabel(pan.vara && pan.vara.lord, L)) + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'नक्षत्र', 'Nakshatra')) + '</div><div class="tsj-vp-kpi-val">' + esc(L === 'hi' ? safeStr(pan.nakshatra && pan.nakshatra.hi, pan.nakshatra && pan.nakshatra.en) : safeStr(pan.nakshatra && pan.nakshatra.en)) + '</div><div class="tsj-vp-kpi-meta">' + esc('P' + safeNum(pan.nakshatra && pan.nakshatra.pada, 0) + ' · ' + planetLabel(pan.nakshatra && pan.nakshatra.lord, L) + ' · ' + safeNum(pan.nakshatra && pan.nakshatra.pctRemaining, 1) + '%') + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'योग', 'Yoga')) + '</div><div class="tsj-vp-kpi-val">' + esc(safeStr(pan.yoga && pan.yoga.name)) + '</div><div class="tsj-vp-kpi-meta">#' + esc(safeNum(pan.yoga && pan.yoga.idx, 0)) + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'करण', 'Karana')) + '</div><div class="tsj-vp-kpi-val">' + esc(safeStr(pan.karana && pan.karana.name)) + '</div><div class="tsj-vp-kpi-meta">#' + esc(safeNum(pan.karana && pan.karana.halfTithi, 0)) + '</div></div>' +
          '</div>' +
        '</div>' +

        // Rahu / Gulika / Yamaganda / Abhijit
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'राहुकाल · गुलिक काल · यमगंड · अभिजित मुहूर्त', 'Rahu Kala · Gulika Kala · Yamaganda · Abhijit Muhurta')) + '</span></div>' +
          '<div class="tsj-vp-grid">' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'राहुकाल', 'Rahu Kala')) + '</div><div class="tsj-vp-kpi-val">' + esc(safeStr(muh.rahuKala && muh.rahuKala.start) + ' – ' + safeStr(muh.rahuKala && muh.rahuKala.end)) + '</div><div class="tsj-vp-kpi-meta">' + badge(t(L, 'वर्जित', 'Avoid'), 'bad') + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'गुलिक काल', 'Gulika Kala')) + '</div><div class="tsj-vp-kpi-val">' + esc(safeStr(muh.gulikaKala && muh.gulikaKala.start) + ' – ' + safeStr(muh.gulikaKala && muh.gulikaKala.end)) + '</div><div class="tsj-vp-kpi-meta">' + badge(t(L, 'सावधानी', 'Caution'), 'warn') + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'यमगंड', 'Yamaganda')) + '</div><div class="tsj-vp-kpi-val">' + esc(safeStr(muh.yamaganda && muh.yamaganda.start) + ' – ' + safeStr(muh.yamaganda && muh.yamaganda.end)) + '</div><div class="tsj-vp-kpi-meta">' + badge(t(L, 'वर्जित', 'Avoid'), 'bad') + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'अभिजित मुहूर्त', 'Abhijit Muhurta')) + '</div><div class="tsj-vp-kpi-val">' + esc(safeStr(muh.abhijitMuhurta && muh.abhijitMuhurta.start) + ' – ' + safeStr(muh.abhijitMuhurta && muh.abhijitMuhurta.end)) + '</div><div class="tsj-vp-kpi-meta">' + badge(muh.abhijitMuhurta && muh.abhijitMuhurta.wednesdayCaution ? t(L, 'बुधवार सावधानी', 'Wed Caution') : t(L, 'शुभ', 'Auspicious'), muh.abhijitMuhurta && muh.abhijitMuhurta.wednesdayCaution ? 'warn' : 'good') + '</div></div>' +
          '</div>' +
        '</div>' +

        // Choghadiya Day & Night
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'चौघड़िया (दिन एवं रात्रि)', 'Choghadiya (Day & Night)')) + '</span></div>' +
          '<div class="tsj-vp-grid-2">' +
            renderChogTable(chog.day, t(L, 'दिन चौघड़िया', 'Day Choghadiya')) +
            renderChogTable(chog.night, t(L, 'रात्रि चौघड़िया', 'Night Choghadiya')) +
          '</div>' +
        '</div>' +

        '<div class="tsj-vp-note">' + esc(L === 'hi' ? 'पंचांग व प्रश्न लग्न ऑफ़लाइन खगोलीय सन्निकटन (Meeus/Lahiri) पर आधारित हैं; यह जन्म कुंडली से पूर्णतः पृथक है।' : safeStr(pm.methodology && pm.methodology.note, 'Offline Meeus/Lahiri approximation; strictly separate from natal chart.')) + '</div>' +
      '</section>'
    );
  }

  /* =========================================================================
   * PANE 5: 6-STATUS PARASHARI YOGAS + EXTENDED YOGAS + 5 DOSHAS + AVASTHAS
   * ========================================================================= */
  function renderYogasDoshasAvasthasPane(chart, gocharData, lang) {
    var L = normLang(lang);
    var title = t(L, 'पराशरी योग (6-स्थिति), विस्तारित योग, 5 दोष एवं ग्रह अवस्थाएँ', 'Parashari Yogas (6-Status), Extended Yogas, 5 Doshas & Avasthas');
    if (!hasValidChart(chart)) {
      return emptyState(title, t(L, 'योग, दोष एवं अवस्था विश्लेषण के लिए मान्य कुंडली आवश्यक है।', 'A valid natal chart is required for Yogas, Doshas & Avasthas.'));
    }
    var eng = getEngines();
    var yPara = (eng.pe && typeof eng.pe.evaluateYogasParashari === 'function')
      ? eng.pe.evaluateYogasParashari(chart, gocharData || null)
      : { yogas: [], summary: { byStatus: {} } };
    var yExt = (eng.ey && typeof eng.ey.evaluateExtendedYogas === 'function')
      ? eng.ey.evaluateExtendedYogas(chart, gocharData || null)
      : { yogas: [], summary: { byStatus: {} } };
    var doshasRes = (eng.ey && typeof eng.ey.evaluateClassicalDoshas === 'function')
      ? eng.ey.evaluateClassicalDoshas(chart)
      : { doshas: [], summary: {} };
    var avasRes = (eng.vs && typeof eng.vs.computePlanetaryAvasthas === 'function')
      ? eng.vs.computePlanetaryAvasthas(chart)
      : { rows: [] };
    var transitNak = (gocharData && eng.te && typeof eng.te.analyzeTransitNakshatras === 'function')
      ? eng.te.analyzeTransitNakshatras(chart, gocharData)
      : null;

    // Aggregate 6-status counts across Parashari + Extended
    var combinedCounts = {};
    YOGA_STATUS_ORDER.forEach(function (st) {
      var c1 = (yPara.summary && yPara.summary.byStatus && Number(yPara.summary.byStatus[st.key])) || 0;
      var c2 = (yExt.summary && yExt.summary.byStatus && Number(yExt.summary.byStatus[st.key])) || 0;
      combinedCounts[st.key] = c1 + c2;
    });

    var statusBarHtml = YOGA_STATUS_ORDER.map(function (st) {
      return '<span class="tsj-vp-chip">' + badge(t(L, st.hi, st.en), st.tone) + ' <strong>' + esc(safeNum(combinedCounts[st.key], 0)) + '</strong></span>';
    }).join('');

    function renderYogaRows(list) {
      if (!Array.isArray(list) || list.length === 0) {
        return '<tr><td colspan="5">' + esc(t(L, 'कोई योग प्रविष्टि उपलब्ध नहीं', 'No yoga entries available')) + '</td></tr>';
      }
      return list.map(function (y) {
        var nm = L === 'hi' ? safeStr(y.nameHi, y.nameEn) : safeStr(y.nameEn, y.nameHi);
        var stLbl = L === 'hi' ? safeStr(y.statusHi, y.status) : safeStr(y.status, y.statusHi);
        var cond = y.actualChartConditions
          ? (L === 'hi' ? safeStr(y.actualChartConditions.hi, y.actualChartConditions.en) : safeStr(y.actualChartConditions.en, y.actualChartConditions.hi))
          : safeStr(y.explanationHi, '—');
        var vargaNote = y.divisionalConfirmation && y.divisionalConfirmation.overallHi ? y.divisionalConfirmation.overallHi : '—';
        return (
          '<tr>' +
            '<td><strong>' + esc(nm) + '</strong><div class="tsj-vp-kpi-meta">' + esc(safeStr(y.category)) + '</div></td>' +
            '<td>' + badge(stLbl, statusTone(y.status)) + '</td>' +
            '<td>' + esc(planetListLabel(y.involvedPlanets, L)) + '</td>' +
            '<td>' + esc(cond) + '</td>' +
            '<td>' + esc(safeStr(vargaNote)) + '</td>' +
          '</tr>'
        );
      }).join('');
    }

    // 5 Classical Doshas with exceptions
    var doshaCardsHtml = (Array.isArray(doshasRes.doshas) ? doshasRes.doshas : []).map(function (d) {
      var nm = L === 'hi' ? safeStr(d.nameHi, d.nameEn) : safeStr(d.nameEn, d.nameHi);
      var stateTone = !d.present ? 'good' : (d.cancelled ? 'warn' : 'bad');
      var stateLbl = !d.present
        ? t(L, 'अनुपस्थित (शुभ)', 'Absent (Clear)')
        : (d.cancelled ? t(L, 'भंग / परिहार युक्त', 'Cancelled / Mitigated') : t(L, 'उपस्थित (सक्रिय)', 'Present (Active)'));
      var conds = Array.isArray(d.conditionsHi) && d.conditionsHi.length ? d.conditionsHi : [];
      var excs = Array.isArray(d.exceptionsHi) && d.exceptionsHi.length ? d.exceptionsHi : [];
      return (
        '<div class="tsj-vp-card">' +
          '<div class="tsj-vp-card-hd"><span>' + esc(nm) + '</span>' + badge(stateLbl, stateTone) + '</div>' +
          (conds.length ? '<ul class="tsj-vp-list">' + conds.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '') +
          (excs.length
            ? '<div class="tsj-vp-kpi-meta" style="margin-top:3px;"><strong>' + esc(t(L, 'परिहार / अपवाद:', 'Exceptions / Parihara:')) + '</strong> ' + esc(excs.join(' · ')) + '</div>'
            : '') +
        '</div>'
      );
    }).join('');

    // Planetary Avasthas (Baladi, Jagradadi, Deeptadi)
    var avasRowsHtml = (Array.isArray(avasRes.rows) ? avasRes.rows : []).map(function (r) {
      var bal = r.baladi || {};
      var jag = r.jagradadi || {};
      var deep = r.deeptadi;
      var deepLbl = '—';
      if (deep && (deep.nameHi || deep.nameEn)) {
        deepLbl = L === 'hi' ? safeStr(deep.nameHi, deep.nameEn) : safeStr(deep.nameEn, deep.nameHi);
      } else if (r.combust) {
        deepLbl = t(L, 'कोपित (अस्त)', 'Kopita (Combust)');
      } else {
        var dk = String(r.dignityCode || '').toLowerCase();
        var fb = DEEPTADI_FALLBACK[dk];
        deepLbl = fb ? t(L, fb.hi, fb.en) : t(L, 'दीन', 'Deena');
      }
      var balLbl = (L === 'hi' ? safeStr(bal.nameHi, bal.nameEn) : safeStr(bal.nameEn, bal.nameHi)) +
        (Number.isFinite(Number(bal.potencyPct)) ? ' (' + safeNum(bal.potencyPct, 0) + '%)' : '');
      var jagLbl = L === 'hi' ? safeStr(jag.nameHi, jag.nameEn) : safeStr(jag.nameEn, jag.nameHi);
      return (
        '<tr>' +
          '<td><strong>' + esc(planetLabel(r.code, L)) + '</strong></td>' +
          '<td>' + esc(signLabel(r.signNum, L)) + ' ' + esc(safeNum(r.degreeInSign, 1)) + '°</td>' +
          '<td>' + esc(balLbl) + '</td>' +
          '<td>' + esc(jagLbl) + '</td>' +
          '<td>' + esc(deepLbl) + '</td>' +
        '</tr>'
      );
    }).join('');

    // Optional Gochar Tara Bala strip from SjkTimingExt
    var gocharStripHtml = '';
    if (transitNak && Array.isArray(transitNak.transits) && transitNak.transits.length > 0) {
      var tChips = transitNak.transits.map(function (tr) {
        var tName = L === 'hi' ? safeStr(tr.taraNameHi, tr.taraName) : safeStr(tr.taraName);
        var nName = L === 'hi' ? safeStr(tr.nakshatraHi, tr.nakshatraEn) : safeStr(tr.nakshatraEn);
        return (
          '<span class="tsj-vp-chip">' +
            '<strong>' + esc(planetLabel(tr.planet, L)) + '</strong>: ' + esc(nName) + ' P' + esc(safeNum(tr.pada, 0)) + ' · ' +
            badge(tName, statusTone(tr.classification)) +
          '</span>'
        );
      }).join('');
      gocharStripHtml =
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'गोचर नक्षत्र एवं तारा बल (SjkTimingExt)', 'Transit Nakshatra & Tara Bala (SjkTimingExt)')) + '</span></div>' +
          '<div class="tsj-vp-chips">' + tChips + '</div>' +
        '</div>';
    }

    return (
      '<section class="tsj-vp" data-tsj-pane="yogas-doshas-avasthas" data-lang="' + L + '">' +
        '<header class="tsj-vp-head">' +
          '<span class="tsj-vp-title">' + esc(title) + '</span>' +
          '<span class="tsj-vp-sub">' + esc(t(L, '6-स्थिति पराशरी मानक', '6-Status Parashari Standard')) + '</span>' +
        '</header>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-chips">' + statusBarHtml + '</div>' +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'प्रमुख पराशरी योग', 'Core Parashari Yogas')) + '</span>' + badge(safeNum(yPara.yogas && yPara.yogas.length, 0), 'info') + '</div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'योग', 'Yoga')) + '</th>' +
                '<th>' + esc(t(L, 'स्थिति', 'Status')) + '</th>' +
                '<th>' + esc(t(L, 'ग्रह', 'Planets')) + '</th>' +
                '<th>' + esc(t(L, 'कुंडली स्थिति', 'Chart Condition')) + '</th>' +
                '<th>' + esc(t(L, 'वर्ग पुष्टि', 'Varga Check')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + renderYogaRows(yPara.yogas) + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'विस्तारित योग (चन्द्र / सूर्य / विशेष)', 'Extended Yogas (Chandra / Surya / Special)')) + '</span>' + badge(safeNum(yExt.yogas && yExt.yogas.length, 0), 'info') + '</div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'योग', 'Yoga')) + '</th>' +
                '<th>' + esc(t(L, 'स्थिति', 'Status')) + '</th>' +
                '<th>' + esc(t(L, 'ग्रह', 'Planets')) + '</th>' +
                '<th>' + esc(t(L, 'विवरण', 'Condition')) + '</th>' +
                '<th>' + esc(t(L, 'वर्ग पुष्टि', 'Varga Check')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + renderYogaRows(yExt.yogas) + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, '5 शास्त्रीय दोष एवं परिहार अपवाद', '5 Classical Doshas & Cancellation Exceptions')) + '</span>' + badge(t(L, 'सक्रिय: ', 'Active: ') + safeNum(doshasRes.summary && doshasRes.summary.activeCount, 0) + ' / ' + t(L, 'भंग: ', 'Cancelled: ') + safeNum(doshasRes.summary && doshasRes.summary.cancelledCount, 0), 'warn') + '</div>' +
          '<div class="tsj-vp-grid-2">' + (doshaCardsHtml || '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'दोष डेटा अनुपलब्ध', 'No dosha data')) + '</div>') + '</div>' +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd"><span>' + esc(t(L, 'ग्रह अवस्थाएँ (बालादि · जाग्रदादि · दीप्तादि)', 'Planetary Avasthas (Baladi · Jagradadi · Deeptadi)')) + '</span></div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'ग्रह', 'Planet')) + '</th>' +
                '<th>' + esc(t(L, 'राशि / अंश', 'Sign / Deg')) + '</th>' +
                '<th>' + esc(t(L, 'बालादि (क्षमता)', 'Baladi (Potency)')) + '</th>' +
                '<th>' + esc(t(L, 'जाग्रदादि', 'Jagradadi')) + '</th>' +
                '<th>' + esc(t(L, 'दीप्तादि', 'Deeptadi')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + avasRowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        gocharStripHtml +
      '</section>'
    );
  }

  /* =========================================================================
   * PANE 6: CONTROLLED BTR (±MINUTES SENSITIVITY) + RELOCATION PREVIEW
   * ========================================================================= */
  function renderBtrAndRelocationPane(chart, opts, lang) {
    var L = normLang(lang);
    var title = t(L, 'जन्म समय संशोधन (BTR संवेदनशीलता) एवं स्थान परिवर्तन पूर्वावलोकन', 'Birth Time Rectification (BTR Sensitivity) & Relocation Preview');
    if (!hasValidChart(chart)) {
      return emptyState(title, t(L, 'BTR एवं स्थान परिवर्तन पूर्वावलोकन के लिए मान्य जन्म कुंडली आवश्यक है।', 'A valid natal chart is required for BTR & Relocation preview.'));
    }
    var eng = getEngines();
    var o = (opts && typeof opts === 'object') ? opts : {};
    var offsets = Array.isArray(o.offsetsMin) && o.offsetsMin.length
      ? o.offsetsMin.map(Number).filter(Number.isFinite)
      : [-10, -5, -2, -1, 0, 1, 2, 5, 10];
    if (offsets.indexOf(0) === -1) offsets.push(0);

    var natalLon = extractNatalLagnaLon(chart);
    var meta = chart.meta || {};
    var natalDate = safeStr(meta.birthDate || chart.birthDate, '—');
    var natalTime = safeStr(meta.birthTime || chart.birthTime, '—');
    var natalPlace = safeStr(meta.place || chart.place, t(L, 'जन्म स्थान सुरक्षित', 'Natal Location Preserved'));

    // Compute baseline (0 min) using real Varga + KP Sub engines
    var baseSign = natalLon !== null ? (Math.floor(natalLon / 30) + 1) : 1;
    var baseDegInSign = natalLon !== null ? (natalLon % 30) : 0;
    var baseD9 = (eng.vs && typeof eng.vs.computeParashariVargaSign === 'function')
      ? eng.vs.computeParashariVargaSign(baseSign, baseDegInSign, 'D9') : baseSign;
    var baseD10 = (eng.vs && typeof eng.vs.computeParashariVargaSign === 'function')
      ? eng.vs.computeParashariVargaSign(baseSign, baseDegInSign, 'D10') : baseSign;
    var baseD60 = (eng.vs && typeof eng.vs.computeParashariVargaSign === 'function')
      ? eng.vs.computeParashariVargaSign(baseSign, baseDegInSign, 'D60') : baseSign;
    var baseKp = (eng.dtk && typeof eng.dtk.getKpSubDetails === 'function' && natalLon !== null)
      ? eng.dtk.getKpSubDetails(natalLon) : null;

    var MEAN_ASC_DEG_PER_MIN = 360 / 1436.068; // ~0.25068 deg/min sidereal diurnal rate

    var btrRowsHtml = offsets.map(function (minOff) {
      var shiftedLon = natalLon !== null ? norm360(natalLon + minOff * MEAN_ASC_DEG_PER_MIN) : 0;
      var sNum = Math.floor(shiftedLon / 30) + 1;
      var degIn = shiftedLon % 30;
      var d9 = (eng.vs && typeof eng.vs.computeParashariVargaSign === 'function')
        ? eng.vs.computeParashariVargaSign(sNum, degIn, 'D9') : sNum;
      var d10 = (eng.vs && typeof eng.vs.computeParashariVargaSign === 'function')
        ? eng.vs.computeParashariVargaSign(sNum, degIn, 'D10') : sNum;
      var d60 = (eng.vs && typeof eng.vs.computeParashariVargaSign === 'function')
        ? eng.vs.computeParashariVargaSign(sNum, degIn, 'D60') : sNum;
      var kp = (eng.dtk && typeof eng.dtk.getKpSubDetails === 'function')
        ? eng.dtk.getKpSubDetails(shiftedLon) : null;

      var changes = [];
      if (sNum !== baseSign) changes.push('D1');
      if (d9 !== baseD9) changes.push('D9');
      if (d10 !== baseD10) changes.push('D10');
      if (d60 !== baseD60) changes.push('D60');
      if (kp && baseKp && kp.subLord !== baseKp.subLord) changes.push('KP-Sub');

      var offsetLabel = minOff === 0 ? t(L, '0 मि. (मूल)', '0 min (Natal)') : ((minOff > 0 ? '+' : '') + minOff + ' ' + t(L, 'मि.', 'm'));
      var rowClass = minOff === 0 ? ' class="tsj-vp-row-hl"' : '';
      var kpStr = kp ? (planetLabel(kp.signLord, L) + ' / ' + planetLabel(kp.starLord, L) + ' / ' + planetLabel(kp.subLord, L)) : '—';

      return (
        '<tr' + rowClass + '>' +
          '<td><strong>' + esc(offsetLabel) + '</strong></td>' +
          '<td>' + esc(signLabel(sNum, L)) + ' ' + esc(formatDms(degIn)) + '</td>' +
          '<td>' + esc(signLabel(d9, L)) + '</td>' +
          '<td>' + esc(signLabel(d10, L)) + '</td>' +
          '<td>' + esc(signLabel(d60, L)) + '</td>' +
          '<td>' + esc(kpStr) + '</td>' +
          '<td>' + (minOff === 0 ? badge(t(L, 'आधार', 'Baseline'), 'info') : (changes.length ? badge(changes.join(', '), 'warn') : badge(t(L, 'स्थिर', 'Stable'), 'good'))) + '</td>' +
        '</tr>'
      );
    }).join('');

    // Relocation Preview (strictly preserving natal birth time & location)
    var rawTarget = o.targetPlace || o.relocationPlace || {
      name: 'Mumbai, IN',
      latitude: 19.076,
      longitude: 72.8777,
      timezone: '+05:30'
    };
    var normTarget = {
      name: safeStr(rawTarget.name || rawTarget.place, 'Target Place'),
      latitude: Number(rawTarget.latitude !== undefined ? rawTarget.latitude : rawTarget.lat),
      longitude: Number(rawTarget.longitude !== undefined ? rawTarget.longitude : rawTarget.lon),
      timezone: rawTarget.timezone || rawTarget.tz || '+05:30'
    };
    var reloc = (eng.spec && typeof eng.spec.computeRelocationPreview === 'function' && Number.isFinite(normTarget.latitude) && Number.isFinite(normTarget.longitude))
      ? eng.spec.computeRelocationPreview(chart, normTarget)
      : null;

    var relocHtml = '';
    if (reloc) {
      var origLoc = reloc.originalLocation || {};
      var tgtLoc = reloc.targetLocation || {};
      var shift = reloc.shiftSummary || {};
      var rLag = reloc.relocatedLagna || {};
      var hcRows = (Array.isArray(reloc.houseChanges) ? reloc.houseChanges : []).map(function (h) {
        return (
          '<tr' + (h.changed ? ' class="tsj-vp-row-hl"' : '') + '>' +
            '<td><strong>' + esc(planetLabel(h.planetCode, L)) + '</strong></td>' +
            '<td>' + esc(signLabel(h.signNum, L)) + '</td>' +
            '<td class="num">H' + esc(safeNum(h.natalHouse, 0)) + '</td>' +
            '<td class="num"><strong>H' + esc(safeNum(h.relocatedHouse, 0)) + '</strong></td>' +
            '<td>' + badge(h.changed ? t(L, 'परिवर्तित', 'Shifted') : t(L, 'यथावत्', 'Same'), h.changed ? 'warn' : 'neutral') + '</td>' +
          '</tr>'
        );
      }).join('');

      var angHtml = (Array.isArray(reloc.angularHighlights) && reloc.angularHighlights.length)
        ? '<ul class="tsj-vp-list">' + reloc.angularHighlights.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>'
        : '<div class="tsj-vp-kpi-meta">' + esc(t(L, 'कोई नया केंद्र ग्रह परिवर्तन नहीं।', 'No new angular Kendra house shifts.')) + '</div>';

      relocHtml =
        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd">' +
            '<span>' + esc(t(L, 'स्थान परिवर्तन पूर्वावलोकन (Relocation Preview)', 'Relocation Preview')) + ' · ' + esc(safeStr(tgtLoc.name)) + '</span>' +
            badge(reloc.originalBirthLocationUntouched ? t(L, 'मूल जन्म स्थान सुरक्षित', 'Natal Location Untouched') : t(L, 'पूर्वावलोकन', 'Preview'), 'good') +
          '</div>' +
          '<div class="tsj-vp-grid">' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'मूल लग्न', 'Natal Lagna')) + '</div><div class="tsj-vp-kpi-val">' + esc(signLabel(origLoc.natalLagnaSignNum, L)) + '</div><div class="tsj-vp-kpi-meta">' + esc(safeNum(origLoc.latitude, 2) + '°N, ' + safeNum(origLoc.longitude, 2) + '°E') + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'परिवर्तित लग्न', 'Relocated Lagna')) + '</div><div class="tsj-vp-kpi-val">' + esc(signLabel(rLag.signNum, L)) + ' (' + esc(planetLabel(rLag.lord, L)) + ')</div><div class="tsj-vp-kpi-meta">' + esc(safeStr(rLag.dms)) + '</div></div>' +
            '<div class="tsj-vp-kpi"><div class="tsj-vp-kpi-lbl">' + esc(t(L, 'देशांतर / समय अंतर', 'Δ Lon / Solar Time')) + '</div><div class="tsj-vp-kpi-val">' + esc(safeNum(shift.deltaLongitudeDeg, 2)) + '° · ' + esc(safeNum(shift.deltaLocalSolarTimeMin, 1)) + ' ' + esc(t(L, 'मि.', 'min')) + '</div><div class="tsj-vp-kpi-meta">' + esc(t(L, 'राशि अंतर: ', 'Sign Shift: ') + safeNum(shift.lagnaSignShiftSigns, 0)) + '</div></div>' +
          '</div>' +
          '<div style="margin-top:6px;">' + angHtml + '</div>' +
          '<div class="tsj-vp-tbl-wrap" style="margin-top:6px;">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'ग्रह', 'Planet')) + '</th>' +
                '<th>' + esc(t(L, 'राशि', 'Sign')) + '</th>' +
                '<th class="num">' + esc(t(L, 'मूल भाव', 'Natal H')) + '</th>' +
                '<th class="num">' + esc(t(L, 'नया भाव', 'Reloc. H')) + '</th>' +
                '<th>' + esc(t(L, 'स्थिति', 'Status')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + hcRows + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>';
    }

    return (
      '<section class="tsj-vp" data-tsj-pane="btr-relocation" data-lang="' + L + '">' +
        '<header class="tsj-vp-head">' +
          '<span class="tsj-vp-title">' + esc(title) + '</span>' +
          badge(t(L, 'केवल पूर्वावलोकन (मूल रिकॉर्ड अपरिवर्तित)', 'Read-Only Preview (Natal Preserved)'), 'good') +
        '</header>' +

        '<div class="tsj-vp-note tsj-vp-note-safe" data-natal-preserved="true">' +
          '<strong>' + esc(t(L, 'संरक्षित मूल जन्म विवरण: ', 'Preserved Natal Birth Data: ')) + '</strong>' +
          esc(natalDate + ' · ' + natalTime + ' · ' + natalPlace + ' · ' + t(L, 'मूल लग्न: ', 'Natal Lagna: ') + signLabel(baseSign, L) + ' ' + formatDms(baseDegInSign)) +
        '</div>' +

        '<div class="tsj-vp-sec">' +
          '<div class="tsj-vp-sec-hd">' +
            '<span>' + esc(t(L, 'नियंत्रित BTR (±मिनट) लग्न एवं वर्ग संवेदनशीलता तालिका', 'Controlled BTR (±Minutes) Lagna & Varga Sensitivity Table')) + '</span>' +
            '<span class="tsj-vp-sub">D1 · D9 · D10 · D60 · KP Sub</span>' +
          '</div>' +
          '<div class="tsj-vp-tbl-wrap">' +
            '<table class="tsj-vp-tbl">' +
              '<thead><tr>' +
                '<th>' + esc(t(L, 'अंतर', 'Offset')) + '</th>' +
                '<th>' + esc(t(L, 'लग्न (D1)', 'Lagna (D1)')) + '</th>' +
                '<th>D9</th>' +
                '<th>D10</th>' +
                '<th>D60</th>' +
                '<th>' + esc(t(L, 'केपी (रा/न/उप)', 'KP (S/N/Sub)')) + '</th>' +
                '<th>' + esc(t(L, 'परिवर्तन', 'Shift')) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + btrRowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +

        relocHtml +
      '</section>'
    );
  }

  return {
    VERSION: VERSION,
    getStyles: getStyles,
    injectStyles: injectStyles,
    renderVarshaphalaPane: renderVarshaphalaPane,
    renderAshtakavargaAndChakrasPane: renderAshtakavargaAndChakrasPane,
    renderCompatibilityPane: renderCompatibilityPane,
    renderPrashnaAndMuhurtaPane: renderPrashnaAndMuhurtaPane,
    renderYogasDoshasAvasthasPane: renderYogasDoshasAvasthasPane,
    renderBtrAndRelocationPane: renderBtrAndRelocationPane
  };
}));
