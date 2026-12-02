/* ==========================================================================
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * AstroSage-Style Simplified Kundli & Falit View (Mobile-First UMD)
 * File: www/tsj-simple-kundli-view.js
 *
 * Exposes window.TsjSimpleKundliView (and module.exports in Node/CommonJS):
 *   - mountSimpleKundliView(container, ctx, opts)
 *   - renderSimpleKundliHtml(state, ctx)
 *   - getSimpleKundliStyles()
 *   - SIMPLE_TABS
 * ========================================================================== */

(function initTsjSimpleKundliView(root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsjSimpleKundliView = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function createTsjSimpleKundliView(root) {
  'use strict';

  var VERSION = '9.0.0';
  var STYLE_ID = 'tsj-simple-kundli-styles';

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

  function safeStr(val, fallback) {
    if (val === null || val === undefined) return fallback || '—';
    var s = String(val).trim();
    if (!s || s === 'undefined' || s === 'NaN' || s === 'null') return fallback || '—';
    return s;
  }

  var SIMPLE_TABS = Object.freeze([
    { id: 'charts',   icon: '🔯', hi: 'लग्न & नवांश' },
    { id: 'planets',  icon: '🪐', hi: 'ग्रह स्थिति' },
    { id: 'dasha',    icon: '⏳', hi: 'दशा' },
    { id: 'gochar',   icon: '🌐', hi: 'गोचर' },
    { id: 'yogas',    icon: '⚖️', hi: 'योग एवं दोष' },
    { id: 'faladesh', icon: '📖', hi: 'सरल फलादेश' },
    { id: 'remedies', icon: '💎', hi: 'उपाय, रत्न व रुद्राक्ष' },
    { id: 'advanced', icon: '⚙️', hi: 'एडवांस्ड' }
  ]);

  var PLANET_ORDER = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  var SIGN_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'
  ];

  var SIGN_LORDS = [
    '', 'Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'
  ];

  var PLANET_INFO = {
    Su: { hi: 'सूर्य',  short: 'सू', color: '#ea580c', gem: 'माणिक्य (Ruby)',          rudraksha: '1 या 12 मुखी रुद्राक्ष', mantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः', daan: 'रविवार: गेहूँ, गुड़ व तांबा', yantra: 'सूर्य यंत्र' },
    Mo: { hi: 'चंद्र',  short: 'चं', color: '#0284c7', gem: 'मोती (Pearl)',             rudraksha: '2 मुखी रुद्राक्ष',      mantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः', daan: 'सोमवार: चावल, दूध व सफेद वस्त्र', yantra: 'चंद्र यंत्र' },
    Ma: { hi: 'मंगल',  short: 'मं', color: '#dc2626', gem: 'मूंगा (Red Coral)',        rudraksha: '3 मुखी रुद्राक्ष',      mantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः',   daan: 'मंगलवार: मसूर दाल व लाल वस्त्र', yantra: 'मंगल यंत्र' },
    Me: { hi: 'बुध',   short: 'बु', color: '#16a34a', gem: 'पन्ना (Emerald)',          rudraksha: '4 मुखी रुद्राक्ष',      mantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः',   daan: 'बुधवार: हरी मूंग व हरा वस्त्र', yantra: 'बुध यंत्र' },
    Ju: { hi: 'गुरु',  short: 'गु', color: '#ca8a04', gem: 'पुखराज (Yellow Sapphire)', rudraksha: '5 मुखी रुद्राक्ष',      mantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः',   daan: 'गुरुवार: चना दाल, हल्दी व पीला वस्त्र', yantra: 'गुरु यंत्र' },
    Ve: { hi: 'शुक्र', short: 'शु', color: '#db2777', gem: 'हीरा / ओपल (Opal)',       rudraksha: '6 मुखी रुद्राक्ष',      mantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः', daan: 'शुक्रवार: घी, दही व सफेद मिठाई', yantra: 'श्री यंत्र' },
    Sa: { hi: 'शनि',   short: 'श', color: '#334155', gem: 'नीलम / नीली (Blue Sapphire)', rudraksha: '7 मुखी रुद्राक्ष', mantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः', daan: 'शनिवार: काले तिल, सरसों तेल व लोहा', yantra: 'शनि यंत्र' },
    Ra: { hi: 'राहु',  short: 'रा', color: '#6b21a8', gem: 'गोमेद (Hessonite)',         rudraksha: '8 मुखी रुद्राक्ष',      mantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः',    daan: 'शनिवार: सप्तधान्य व नीला वस्त्र', yantra: 'राहु यंत्र' },
    Ke: { hi: 'केतु',  short: 'के', color: '#78350f', gem: 'लहसुनिया (Cat’s Eye)',     rudraksha: '9 मुखी रुद्राक्ष',      mantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः',   daan: 'मंगलवार/शनिवार: कंबल व तिल', yantra: 'केतु यंत्र' }
  };

  function getEngines() {
    return (root && (root.TsjBrowserEngines || root.TSJ_ENGINES)) || {};
  }

  function normalizePlanetsMap(planets) {
    if (!planets) return {};
    if (Array.isArray(planets)) {
      var map = {};
      planets.forEach(function (p) {
        if (!p) return;
        var code = p.planetCode || p.code || p.id;
        if (code) map[code] = p;
      });
      return map;
    }
    return planets;
  }

  function extractChart(ctx) {
    if (!ctx) return null;
    var rec = ctx.activeChartRecord || ctx.rec;
    if (rec) {
      if (rec.chart && rec.chart.planets) return rec.chart;
      if (rec.chart_json && rec.chart_json.planets) return rec.chart_json;
      if (rec.planets && rec.lagna) return rec;
    }
    if (ctx.chart && ctx.chart.planets) return ctx.chart;
    if (ctx.chart_json && ctx.chart_json.planets) return ctx.chart_json;
    if (ctx.planets && ctx.lagna) return ctx;
    return null;
  }

  function extractRecordMeta(ctx) {
    var rec = (ctx && (ctx.activeChartRecord || ctx.rec)) || (ctx && ctx.chart) || {};
    var chart = extractChart(ctx) || {};
    var m = chart.meta || {};
    return {
      name: safeStr(rec.display_name || rec.name || m.name, 'जातक कुंडली'),
      birthDate: safeStr(rec.birth_date || rec.birthDate || m.birthDate, ''),
      birthTime: safeStr(rec.birth_time || rec.birthTime || m.birthTime, ''),
      place: safeStr(rec.birth_place || rec.place || m.birthPlace || m.place, '')
    };
  }

  function formatDateHi(isoStr) {
    if (!isoStr) return '—';
    var d = new Date(isoStr);
    if (!Number.isFinite(d.getTime())) return String(isoStr).slice(0, 10);
    var months = ['जन', 'फर', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function shiftDateIso(isoDate, deltaDays, deltaMonths) {
    var base = /^\d{4}-\d{2}-\d{2}$/.test(String(isoDate || ''))
      ? new Date(isoDate + 'T12:00:00Z')
      : new Date();
    if (!Number.isFinite(base.getTime())) base = new Date();
    if (deltaMonths) base.setUTCMonth(base.getUTCMonth() + deltaMonths);
    if (deltaDays) base.setUTCDate(base.getUTCDate() + deltaDays);
    return base.toISOString().slice(0, 10);
  }

  /* ------------------------------------------------------------------------
   * 1. Crisp North & South Indian SVG Chart Renderers
   * ------------------------------------------------------------------------ */
  var NORTH_CENTERS = {
    1:  { x: 150, y: 74,  sx: 150, sy: 120 },
    2:  { x: 75,  y: 34,  sx: 75,  sy: 58 },
    3:  { x: 34,  y: 75,  sx: 58,  sy: 75 },
    4:  { x: 74,  y: 150, sx: 120, sy: 150 },
    5:  { x: 34,  y: 225, sx: 58,  sy: 225 },
    6:  { x: 75,  y: 266, sx: 75,  sy: 242 },
    7:  { x: 150, y: 226, sx: 150, sy: 180 },
    8:  { x: 225, y: 266, sx: 225, sy: 242 },
    9:  { x: 266, y: 225, sx: 242, sy: 225 },
    10: { x: 226, y: 150, sx: 180, sy: 150 },
    11: { x: 266, y: 75,  sx: 242, sy: 75 },
    12: { x: 225, y: 34,  sx: 225, sy: 58 }
  };

  var SOUTH_SIGN_BOXES = {
    12: { col: 0, row: 0 }, 1: { col: 1, row: 0 }, 2: { col: 2, row: 0 }, 3: { col: 3, row: 0 },
    11: { col: 0, row: 1 },                                              4: { col: 3, row: 1 },
    10: { col: 0, row: 2 },                                              5: { col: 3, row: 2 },
    9:  { col: 0, row: 3 }, 8: { col: 1, row: 3 }, 7: { col: 2, row: 3 }, 6: { col: 3, row: 3 }
  };

  function resolveRotatedLagnaSign(chart, baseSign, isD9, state) {
    if (isD9 || !state || !state.rotateBy || state.rotateBy === 'lagna') return baseSign;
    var r = String(state.rotateBy);
    if (r.indexOf('house:') === 0) {
      var hNum = parseInt(r.slice(6), 10);
      if (hNum >= 1 && hNum <= 12) return ((baseSign + hNum - 2) % 12) + 1;
    }
    var pKey = r.indexOf('planet:') === 0 ? r.slice(7) : (r === 'moon' ? 'Mo' : (r === 'sun' ? 'Su' : r));
    var planets = normalizePlanetsMap(chart && chart.planets);
    if (planets[pKey] && planets[pKey].signNum) {
      var ps = Number(planets[pKey].signNum);
      if (ps >= 1 && ps <= 12) return ps;
    }
    return baseSign;
  }

  function formatDegShort(p) {
    if (!p) return '';
    var d = p.signDegree != null ? Number(p.signDegree) : (p.degreeInSign != null ? Number(p.degreeInSign) : null);
    if (d !== null && Number.isFinite(d)) {
      var deg = Math.floor(d);
      var min = Math.floor((d - deg) * 60);
      return deg + '°' + String(min).padStart(2, '0') + "'";
    }
    if (p.dms) return String(p.dms).slice(0, 6);
    return '';
  }

  function buildChartHouseBuckets(chart, isD9, state) {
    var planets = normalizePlanetsMap(chart && chart.planets);
    var lagnaSign = 1;
    if (isD9) {
      var d9v = chart && chart.vargas && chart.vargas.D9;
      if (d9v && (d9v.lagnaSign || d9v.lagnaSignNum || (d9v.Asc && d9v.Asc.signNum))) {
        lagnaSign = Number(d9v.lagnaSign || d9v.lagnaSignNum || d9v.Asc.signNum) || 1;
      } else if (chart && chart.lagna && chart.lagna.navamshaSignNum) {
        lagnaSign = Number(chart.lagna.navamshaSignNum) || 1;
      }
    } else {
      lagnaSign = Number((chart && chart.lagna && chart.lagna.signNum) || (planets.Asc && planets.Asc.signNum) || 1);
    }
    if (!Number.isFinite(lagnaSign) || lagnaSign < 1 || lagnaSign > 12) lagnaSign = 1;
    lagnaSign = resolveRotatedLagnaSign(chart, lagnaSign, isD9, state);

    var byHouse = {};
    var bySign = {};
    for (var i = 1; i <= 12; i++) {
      byHouse[i] = [];
      bySign[i] = [];
    }

    var lagDegVal = (!isD9 && chart && chart.lagna && chart.lagna.signDegree != null) ? (Math.floor(Number(chart.lagna.signDegree)) + '°') : '';
    var lagItem = { code: 'Asc', short: 'लग्न', deg: lagDegVal, label: 'लग्न' + (lagDegVal ? ' ' + lagDegVal : ''), color: '#7A1E1E' };
    byHouse[1].push(lagItem);
    bySign[lagnaSign].push(lagItem);

    PLANET_ORDER.forEach(function (code) {
      var p = planets[code];
      if (!p) return;
      var sNum = isD9
        ? Number((p.navamshaSignNum || (chart.vargas && chart.vargas.D9 && chart.vargas.D9.planets && chart.vargas.D9.planets[code] && chart.vargas.D9.planets[code].signNum) || (chart.vargas && chart.vargas.D9 && chart.vargas.D9[code] && chart.vargas.D9[code].signNum)) || p.signNum)
        : Number(p.signNum);
      if (!Number.isFinite(sNum) || sNum < 1 || sNum > 12) sNum = 1;
      var houseNum = ((sNum - lagnaSign + 12) % 12) + 1;
      var meta = PLANET_INFO[code] || { short: code, color: '#333' };
      var degInt = (!isD9 && p.signDegree != null && Number.isFinite(Number(p.signDegree))) ? (Math.floor(Number(p.signDegree)) + '°') : '';
      var tag = (p.retrograde && code !== 'Ra' && code !== 'Ke' ? 'व' : '') + (p.combust ? 'अ' : '');
      var shortTxt = meta.short + (tag ? '(' + tag + ')' : '');
      var item = {
        code: code,
        short: shortTxt,
        deg: degInt,
        label: shortTxt + (degInt ? ' ' + degInt : ''),
        color: meta.color
      };
      byHouse[houseNum].push(item);
      bySign[sNum].push(item);
    });

    return { lagnaSign: lagnaSign, byHouse: byHouse, bySign: bySign };
  }

  function renderNorthSvg(chart, title, isD9, state) {
    var b = buildChartHouseBuckets(chart, isD9, state);
    var signCoords = {
      1: [230, 158],  2: [118, 74],   3: [94, 94],    4: [204, 180],
      5: [94, 266],   6: [118, 286],  7: [230, 202],  8: [342, 286],
      9: [366, 266], 10: [256, 180], 11: [366, 94],  12: [342, 74]
    };
    var planetCenters = {
      1: [230, 82],   2: [118, 34],   3: [44, 94],    4: [114, 180],
      5: [44, 266],   6: [118, 326],  7: [230, 278],  8: [342, 326],
      9: [416, 266], 10: [346, 180], 11: [416, 94],  12: [342, 34]
    };

    var housesHtml = '';
    for (var h = 1; h <= 12; h++) {
      var signNum = ((b.lagnaSign + h - 2) % 12) + 1;
      var sc = signCoords[h];
      var pc = planetCenters[h];
      var items = b.byHouse[h] || [];
      housesHtml += '<text x="' + sc[0] + '" y="' + sc[1] + '" text-anchor="middle" dominant-baseline="middle" font-size="12" font-weight="800" fill="#7A1E1E">' + esc(signNum) + '</text>';

      if (!items.length) continue;
      var isTopBot = (h === 2 || h === 6 || h === 8 || h === 12);
      var isSide = (h === 3 || h === 5 || h === 9 || h === 11);

      if (isTopBot && items.length >= 2) {
        var cols = 2;
        var rows = Math.ceil(items.length / cols);
        var colGap = 58;
        var rowGap = rows > 2 ? 14 : 16;
        var sy = pc[1] - ((rows - 1) * rowGap) / 2;
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          var r = Math.floor(i / cols), c = i % cols;
          var rCount = Math.min(cols, items.length - r * cols);
          var x = rCount === 1 ? pc[0] : pc[0] + (c === 0 ? -colGap / 2 : colGap / 2);
          var y = sy + r * rowGap;
          housesHtml += '<text x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="700" fill="' + esc(it.color) + '">' + esc(it.short) + (it.deg ? '<tspan font-size="9" fill="#5a4332"> ' + esc(it.deg) + '</tspan>' : '') + '</text>';
        }
      } else if (!isSide && items.length >= 4) {
        var cols2 = 2;
        var rows2 = Math.ceil(items.length / cols2);
        var colGap2 = 62;
        var rowGap2 = 17;
        var sy2 = pc[1] - ((rows2 - 1) * rowGap2) / 2;
        for (var j = 0; j < items.length; j++) {
          var it2 = items[j];
          var r2 = Math.floor(j / cols2), c2 = j % cols2;
          var rCount2 = Math.min(cols2, items.length - r2 * cols2);
          var x2 = rCount2 === 1 ? pc[0] : pc[0] + (c2 === 0 ? -colGap2 / 2 : colGap2 / 2);
          var y2 = sy2 + r2 * rowGap2;
          housesHtml += '<text x="' + x2 + '" y="' + y2 + '" text-anchor="middle" dominant-baseline="middle" font-size="11.2" font-weight="700" fill="' + esc(it2.color) + '">' + esc(it2.short) + (it2.deg ? '<tspan font-size="9" fill="#5a4332"> ' + esc(it2.deg) + '</tspan>' : '') + '</text>';
        }
      } else {
        var lineH = items.length >= 4 ? 14.5 : (isSide ? 16 : 18);
        var sy3 = pc[1] - ((items.length - 1) * lineH) / 2;
        var fSz = isSide ? '10.5' : '12';
        for (var k = 0; k < items.length; k++) {
          var it3 = items[k];
          var y3 = sy3 + k * lineH;
          housesHtml += '<text x="' + pc[0] + '" y="' + y3 + '" text-anchor="middle" dominant-baseline="middle" font-size="' + fSz + '" font-weight="700" fill="' + esc(it3.color) + '">' + esc(it3.short) + (it3.deg ? '<tspan font-size="8.8" fill="#5a4332"> ' + esc(it3.deg) + '</tspan>' : '') + '</text>';
        }
      }
    }

    return (
      '<div class="tsj-sk-chart-box" style="background:#FFFDF7;border:2px solid #7C2D12;border-radius:10px;padding:8px;">' +
        '<div class="tsj-sk-chart-title" style="color:#7A1E1E;font-weight:800;margin-bottom:4px;">' + esc(title) + ' (पराशर शैली)</div>' +
        '<svg viewBox="0 0 460 360" class="tsj-sk-svg" style="width:100%;height:auto;display:block;" role="img" aria-label="' + esc(title) + '">' +
          '<rect x="4" y="4" width="452" height="352" fill="#FFFDF7" stroke="#7C2D12" stroke-width="2.2"></rect>' +
          '<rect x="9" y="9" width="442" height="342" fill="none" stroke="#C89B3C" stroke-width="0.9"></rect>' +
          '<line x1="9" y1="9" x2="451" y2="351" stroke="#9A3412" stroke-width="1.3"></line>' +
          '<line x1="451" y1="9" x2="9" y2="351" stroke="#9A3412" stroke-width="1.3"></line>' +
          '<polygon points="230,9 451,180 230,351 9,180" fill="none" stroke="#9A3412" stroke-width="1.5"></polygon>' +
          housesHtml +
        '</svg>' +
      '</div>'
    );
  }

  function renderSouthSvg(chart, title, isD9, state) {
    var b = buildChartHouseBuckets(chart, isD9, state);
    var cellW = 72;
    var cellH = 72;
    var boxesHtml = '';
    for (var s = 1; s <= 12; s++) {
      var pos = SOUTH_SIGN_BOXES[s];
      var x = 6 + pos.col * cellW;
      var y = 6 + pos.row * cellH;
      var items = b.bySign[s] || [];
      var isLagna = s === b.lagnaSign;
      var textLines = items.slice(0, 4).map(function (it, idx) {
        return '<tspan x="' + (x + cellW / 2) + '" dy="' + (idx === 0 ? 0 : 12.5) + '" fill="' + esc(it.color) + '" font-weight="700">' + esc(it.label) + '</tspan>';
      }).join('');
      boxesHtml +=
        '<rect x="' + x + '" y="' + y + '" width="' + cellW + '" height="' + cellH + '" fill="' + (isLagna ? 'rgba(180,83,9,0.10)' : '#FFFDF7') + '" stroke="#9A3412" stroke-width="1.2"></rect>' +
        '<text x="' + (x + 5) + '" y="' + (y + 13) + '" font-size="9.5" fill="#7A1E1E" font-weight="800">' + esc(SIGN_HI[s].slice(0, 3)) + '</text>' +
        (items.length ? '<text x="' + (x + cellW / 2) + '" y="' + (y + 27) + '" text-anchor="middle" font-size="9.8">' + textLines + '</text>' : '');
    }

    return (
      '<div class="tsj-sk-chart-box" style="background:#FFFDF7;border:2px solid #7C2D12;border-radius:10px;padding:8px;">' +
        '<div class="tsj-sk-chart-title" style="color:#7A1E1E;font-weight:800;margin-bottom:4px;">' + esc(title) + ' (दक्षिण पराशर)</div>' +
        '<svg viewBox="0 0 300 300" class="tsj-sk-svg" role="img" aria-label="' + esc(title) + '">' +
          '<rect x="2" y="2" width="296" height="296" fill="#FFFDF7" stroke="#7C2D12" stroke-width="2.2"></rect>' +
          boxesHtml +
          '<text x="150" y="145" text-anchor="middle" font-size="13" font-weight="800" fill="#7A1E1E">' + esc(isD9 ? 'नवांश (D9)' : 'लग्न (D1)') + '</text>' +
          '<text x="150" y="164" text-anchor="middle" font-size="10.5" fill="#6b5c4d">लग्न: ' + esc(SIGN_HI[b.lagnaSign]) + '</text>' +
        '</svg>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 2. Top 4 Parashara Pillars ONLY: D1 + D9 + Dasha + Shadbala (No Avakahada)
   * ------------------------------------------------------------------------ */
  function renderCompactShadbalaCard(chart) {
    var sb = (chart && chart.shadbala && (chart.shadbala.planets || chart.shadbala)) || {};
    var REQ_MIN = { Su: 6.5, Mo: 6.0, Ma: 5.0, Me: 7.0, Ju: 6.5, Ve: 5.5, Sa: 5.0 };
    var codes = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
    var bars = codes.map(function (c) {
      var row = sb[c] || {};
      var reqR = Number(row.requiredRupas) || REQ_MIN[c] || 6.0;
      var totR = Number(row.totalRupas != null ? row.totalRupas : (row.rupas != null ? row.rupas : (row.totalVirupas != null ? Number(row.totalVirupas) / 60 : NaN)));
      var ratio = Number(row.ratio != null ? row.ratio : (Number.isFinite(totR) ? (totR / reqR) : NaN));
      var hasVal = Number.isFinite(totR) && Number.isFinite(ratio);
      var pctBar = hasVal ? Math.min(100, Math.round((ratio / 1.5) * 100)) : 0;
      var ok = hasVal && ratio >= 1.0;
      var meta = PLANET_INFO[c] || { hi: c };
      var valLabel = hasVal ? (totR.toFixed(2) + '/' + reqR.toFixed(1) + ' रू (' + Math.round(ratio * 100) + '%)') : '—';
      return '<div style="display:flex;align-items:center;gap:6px;margin:5px 0;font-size:12px;">' +
        '<span style="width:42px;font-weight:700;color:#2b190c;">' + esc(meta.hi) + '</span>' +
        '<div style="flex:1;height:11px;background:#f3e8d6;border-radius:6px;overflow:hidden;">' +
          '<div style="width:' + pctBar + '%;height:100%;background:' + (ok ? '#15803d' : '#b91c1c') + ';"></div>' +
        '</div>' +
        '<span style="min-width:105px;text-align:right;font-weight:700;font-size:11.5px;color:' + (ok ? '#15803d' : '#b91c1c') + ';">' + esc(valLabel) + '</span>' +
      '</div>';
    }).join('');
    return '<section class="tsj-sk-card">' +
      '<h3 class="tsj-sk-h3">📊 षड्बल (Shadbala — रूप व न्यूनतम बल)</h3>' +
      bars +
    '</section>';
  }

  function renderCompactDashaCard(chart) {
    var mds = (chart && chart.vimshottari && Array.isArray(chart.vimshottari.mahadashas)) ? chart.vimshottari.mahadashas : [];
    var now = Date.now();
    function getLordHi(item) {
      if (!item) return '—';
      if (item.lordHi) return item.lordHi;
      var code = item.lordCode || item.lord || item.planet || '';
      return (PLANET_INFO[code] && PLANET_INFO[code].hi) || code || '—';
    }
    var md = mds.find(function (m) { return now >= Date.parse(m.startUtc) && now <= Date.parse(m.endUtc); }) || mds[0];
    var ads = (md && Array.isArray(md.antardashas)) ? md.antardashas : [];
    var ad = ads.find(function (a) { return now >= Date.parse(a.startUtc) && now <= Date.parse(a.endUtc); }) || ads[0];
    var pds = (ad && Array.isArray(ad.pratyantardashas)) ? ad.pratyantardashas : [];
    var pd = pds.find(function (p) { return now >= Date.parse(p.startUtc) && now <= Date.parse(p.endUtc); }) || pds[0];

    var mdHi = getLordHi(md);
    var adHi = getLordHi(ad);
    var pdHi = pd ? getLordHi(pd) : '';

    var nextAds = ads.map(function (a) {
      var isAct = ad && a === ad;
      return '<span style="padding:3px 8px;border-radius:999px;background:' + (isAct ? '#7A1E1E' : '#fff7e2') + ';color:' + (isAct ? '#fff' : '#2b190c') + ';border:1px solid #d49a3a;font-size:11.5px;font-weight:' + (isAct ? '700' : '500') + ';">' + esc(getLordHi(a) + ': ' + String(a.startUtc || '').slice(0, 7)) + '</span>';
    }).join(' ');

    return '<section class="tsj-sk-card">' +
      '<h3 class="tsj-sk-h3">⏳ सक्रिय विंशोत्तरी दशा</h3>' +
      '<div style="font-size:14px;font-weight:800;color:#7A1E1E;margin-bottom:4px;">महादशा: ' + esc(mdHi) + ' · अंतर्दशा: ' + esc(adHi) + (pdHi ? (' · प्रत्यंतर: ' + esc(pdHi)) : '') + '</div>' +
      (md ? '<div style="font-size:12px;color:#5a4332;margin-bottom:4px;"><strong>महादशा अवधि:</strong> ' + esc(String(md.startUtc || '').slice(0, 10)) + ' से ' + esc(String(md.endUtc || '').slice(0, 10)) + '</div>' : '') +
      (ad ? '<div style="font-size:12px;color:#5a4332;margin-bottom:8px;"><strong>अंतर्दशा अवधि:</strong> ' + esc(String(ad.startUtc || '').slice(0, 10)) + ' से ' + esc(String(ad.endUtc || '').slice(0, 10)) + '</div>' : '') +
      '<div style="display:flex;flex-wrap:wrap;gap:5px;">' + nextAds + '</div>' +
    '</section>';
  }

  function renderTabCharts(chart, state) {
    var isSouth = state.chartStyle === 'south';
    var d1Svg = isSouth ? renderSouthSvg(chart, 'लग्न कुंडली (D1)', false, state) : renderNorthSvg(chart, 'लग्न कुंडली (D1)', false, state);
    var d9Svg = isSouth ? renderSouthSvg(chart, 'नवांश कुंडली (D9)', true, state) : renderNorthSvg(chart, 'नवांश कुंडली (D9)', true, state);
    var rotVal = String(state.rotateBy || 'lagna');
    var rotOpts = [
      { v: 'lagna', l: 'मूल लग्न' },
      { v: 'moon', l: 'चन्द्र लग्न' },
      { v: 'sun', l: 'सूर्य लग्न' }
    ];
    for (var h = 2; h <= 12; h++) rotOpts.push({ v: 'house:' + h, l: 'भाव ' + h + ' से घुमाएँ' });
    ['Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'].forEach(function (pk) {
      rotOpts.push({ v: 'planet:' + pk, l: (PLANET_INFO[pk] ? PLANET_INFO[pk].hi : pk) + ' से घुमाएँ' });
    });
    var rotSelectHtml = rotOpts.map(function (o) {
      return '<option value="' + esc(o.v) + '"' + (rotVal === o.v ? ' selected' : '') + '>' + esc(o.l) + '</option>';
    }).join('');

    return (
      '<div class="tsj-sk-toolbar" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;">' +
        '<div class="tsj-sk-seg">' +
          '<button type="button" class="tsj-sk-seg-btn' + (!isSouth ? ' is-active' : '') + '" data-sk-action="set-style" data-style="north">उत्तर भारतीय</button>' +
          '<button type="button" class="tsj-sk-seg-btn' + (isSouth ? ' is-active' : '') + '" data-sk-action="set-style" data-style="south">दक्षिण भारतीय</button>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px;">' +
          '<span style="font-size:12px;font-weight:700;color:#7A1E1E;">🔄 भाव घुमाएँ:</span>' +
          '<select class="tsj-sk-select" data-sk-input="rotate-by" style="padding:5px 8px;border-radius:8px;border:1px solid #c28e52;background:#fffaf2;font-size:12px;">' + rotSelectHtml + '</select>' +
        '</div>' +
      '</div>' +
      '<div class="tsj-sk-charts-grid">' + d1Svg + d9Svg + '</div>' +
      '<div class="tsj-sk-yoga-grid" style="margin-top:12px;">' +
        renderCompactDashaCard(chart) +
        renderCompactShadbalaCard(chart) +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 3. Tab 2: ग्रह स्थिति (Mobile Cards + Compact Table)
   * ------------------------------------------------------------------------ */
  function renderTabPlanets(chart) {
    var planets = normalizePlanetsMap(chart.planets);
    var lagna = chart.lagna || {};
    var rows = [];

    if (lagna.signHi) {
      rows.push({
        name: 'लग्न',
        color: '#9a3412',
        sign: safeStr(lagna.signHi),
        deg: safeStr(lagna.dms),
        nak: safeStr(lagna.nakshatraHi) + ' / ' + safeStr(lagna.pada, '1'),
        house: '1',
        flags: '—',
        avastha: 'उदय',
        karaka: 'लग्न'
      });
    }

    PLANET_ORDER.forEach(function (code) {
      var p = planets[code];
      if (!p) return;
      var meta = PLANET_INFO[code] || { hi: code, color: '#333' };
      var badges = [];
      if (p.retrograde) badges.push('(व) वक्री');
      if (p.combust) badges.push('(अ) अस्त');
      rows.push({
        name: safeStr(p.nameHi, meta.hi),
        color: meta.color,
        sign: safeStr(p.signHi),
        deg: safeStr(p.dms),
        nak: safeStr(p.nakshatraHi) + ' / ' + safeStr(p.pada, '1'),
        house: safeStr(p.houseNumber),
        flags: badges.length ? badges.join(' · ') : 'मार्गी',
        avastha: safeStr(p.baladiAvastha) + ((p.dignity && p.dignity.hi) ? ' (' + p.dignity.hi + ')' : ''),
        karaka: safeStr((p.charaKaraka && p.charaKaraka.code) || (p.charaKaraka && p.charaKaraka.hi), '—')
      });
    });

    var cardsHtml = rows.map(function (r) {
      return (
        '<div class="tsj-sk-planet-card">' +
          '<div class="tsj-sk-planet-hd">' +
            '<span class="tsj-sk-pdot" style="background:' + esc(r.color) + ';"></span>' +
            '<strong>' + esc(r.name) + '</strong>' +
            '<span class="tsj-sk-badge">' + esc(r.sign) + ' · ' + esc(r.deg) + '</span>' +
          '</div>' +
          '<div class="tsj-sk-planet-meta">' +
            '<span><strong>भाव:</strong> ' + esc(r.house) + '</span>' +
            '<span><strong>नक्षत्र/पाद:</strong> ' + esc(r.nak) + '</span>' +
            '<span><strong>स्थिति:</strong> ' + esc(r.flags) + '</span>' +
            '<span><strong>अवस्था:</strong> ' + esc(r.avastha) + '</span>' +
            '<span><strong>कारक:</strong> ' + esc(r.karaka) + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var trHtml = rows.map(function (r) {
      return '<tr><td><span class="tsj-sk-pdot" style="background:' + esc(r.color) + ';"></span> <strong>' + esc(r.name) + '</strong></td>' +
        '<td>' + esc(r.sign) + '</td><td>' + esc(r.deg) + '</td><td>' + esc(r.nak) + '</td>' +
        '<td>' + esc(r.house) + '</td><td>' + esc(r.flags) + '</td><td>' + esc(r.avastha) + '</td><td>' + esc(r.karaka) + '</td></tr>';
    }).join('');

    return (
      '<section class="tsj-sk-card">' +
        '<h3 class="tsj-sk-h3">ग्रह स्थिति एवं बलाबल तालिका</h3>' +
        '<div class="tsj-sk-planet-cards">' + cardsHtml + '</div>' +
        '<div class="tsj-sk-table-wrap">' +
          '<table class="tsj-sk-table"><thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>नक्षत्र/पाद</th><th>भाव</th><th>वक्री/अस्त</th><th>अवस्था</th><th>कारक</th></tr></thead><tbody>' + trHtml + '</tbody></table>' +
        '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
   * 4. Tab 3: विंशोत्तरी दशा (MD -> AD -> PD Drill-Down)
   * ------------------------------------------------------------------------ */
  function findActiveIndex(list, nowMs) {
    if (!Array.isArray(list) || !list.length) return 0;
    for (var i = 0; i < list.length; i++) {
      var s = Date.parse(list[i].startUtc || '');
      var e = Date.parse(list[i].endUtc || '');
      if (Number.isFinite(s) && Number.isFinite(e) && nowMs >= s && nowMs <= e) return i;
    }
    return 0;
  }

  function renderTabDasha(chart, state) {
    var vim = chart.vimshottari || {};
    var mds = Array.isArray(vim.mahadashas) ? vim.mahadashas : [];
    if (!mds.length) {
      return '<section class="tsj-sk-card"><p>दशा विवरण उपलब्ध नहीं है।</p></section>';
    }

    var nowMs = Date.now();
    var curMdIdx = findActiveIndex(mds, nowMs);
    var curMd = mds[curMdIdx];
    var curAds = (curMd && Array.isArray(curMd.antardashas)) ? curMd.antardashas : [];
    var curAdIdx = findActiveIndex(curAds, nowMs);
    var curAd = curAds[curAdIdx];
    var curPds = (curAd && Array.isArray(curAd.pratyantardashas)) ? curAd.pratyantardashas : [];
    var curPdIdx = findActiveIndex(curPds, nowMs);
    var curPd = curPds[curPdIdx];

    var selMdIdx = state.selectedMdIdx != null ? Math.min(mds.length - 1, Math.max(0, state.selectedMdIdx)) : curMdIdx;
    var selMd = mds[selMdIdx] || curMd;
    var selAds = Array.isArray(selMd.antardashas) ? selMd.antardashas : [];
    var selAdIdx = state.selectedAdIdx != null ? Math.min(Math.max(0, selAds.length - 1), Math.max(0, state.selectedAdIdx)) : (selMdIdx === curMdIdx ? curAdIdx : 0);
    var selAd = selAds[selAdIdx];
    var selPds = (selAd && Array.isArray(selAd.pratyantardashas)) ? selAd.pratyantardashas : [];

    var mdButtons = mds.map(function (md, idx) {
      var isCurrent = idx === curMdIdx;
      var isSelected = idx === selMdIdx;
      return (
        '<button type="button" class="tsj-sk-dasha-row' + (isSelected ? ' is-selected' : '') + (isCurrent ? ' is-current' : '') + '" data-sk-action="select-md" data-idx="' + idx + '">' +
          '<strong>' + esc(safeStr(md.lordHi, md.lordCode)) + (isCurrent ? ' ★' : '') + '</strong>' +
          '<span>' + esc(formatDateHi(md.startUtc)) + ' – ' + esc(formatDateHi(md.endUtc)) + '</span>' +
        '</button>'
      );
    }).join('');

    var adButtons = selAds.map(function (ad, idx) {
      var isCurrent = (selMdIdx === curMdIdx && idx === curAdIdx);
      var isSelected = idx === selAdIdx;
      return (
        '<button type="button" class="tsj-sk-dasha-row' + (isSelected ? ' is-selected' : '') + (isCurrent ? ' is-current' : '') + '" data-sk-action="select-ad" data-idx="' + idx + '">' +
          '<strong>' + esc(safeStr(selMd.lordHi) + ' / ' + safeStr(ad.lordHi, ad.lordCode)) + (isCurrent ? ' ★' : '') + '</strong>' +
          '<span>' + esc(formatDateHi(ad.startUtc)) + ' – ' + esc(formatDateHi(ad.endUtc)) + '</span>' +
        '</button>'
      );
    }).join('');

    var pdRows = selPds.map(function (pd, idx) {
      var isCurrent = (selMdIdx === curMdIdx && selAdIdx === curAdIdx && idx === curPdIdx);
      return (
        '<div class="tsj-sk-dasha-row is-static' + (isCurrent ? ' is-current' : '') + '">' +
          '<strong>' + esc(safeStr(selMd.lordShortHi || selMd.lordHi) + '-' + safeStr(selAd && (selAd.lordShortHi || selAd.lordHi)) + '-' + safeStr(pd.lordHi, pd.lordCode)) + (isCurrent ? ' ★' : '') + '</strong>' +
          '<span>' + esc(formatDateHi(pd.startUtc)) + ' – ' + esc(formatDateHi(pd.endUtc)) + '</span>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="tsj-sk-card tsj-sk-current-dasha">' +
        '<div class="tsj-sk-cd-label">✨ वर्तमान दशा (Current Running Dasha)</div>' +
        '<div class="tsj-sk-cd-val">' +
          esc(safeStr(curMd && curMd.lordHi)) + ' महादशा → ' +
          esc(safeStr(curAd && curAd.lordHi)) + ' अंतरदशा → ' +
          esc(safeStr(curPd && curPd.lordHi)) + ' प्रत्यंतरदशा' +
        '</div>' +
        '<div class="tsj-sk-cd-sub">' +
          'प्रत्यंतर अवधि: ' + esc(formatDateHi(curPd && curPd.startUtc)) + ' से ' + esc(formatDateHi(curPd && curPd.endUtc)) +
        '</div>' +
      '</section>' +
      '<div class="tsj-sk-dasha-grid">' +
        '<section class="tsj-sk-card"><h3 class="tsj-sk-h3">1. महादशा (चुनें)</h3><div class="tsj-sk-dasha-list">' + mdButtons + '</div></section>' +
        '<section class="tsj-sk-card"><h3 class="tsj-sk-h3">2. अंतरदशा (' + esc(safeStr(selMd.lordHi)) + ')</h3><div class="tsj-sk-dasha-list">' + adButtons + '</div></section>' +
        '<section class="tsj-sk-card"><h3 class="tsj-sk-h3">3. प्रत्यंतरदशा (' + esc(safeStr(selAd && selAd.lordHi)) + ')</h3><div class="tsj-sk-dasha-list">' + pdRows + '</div></section>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 5. Tab 4: गोचर (Live Date Stepper + Natal Moon Comparison)
   * ------------------------------------------------------------------------ */
  var GOCHAR_FAVORABLE = {
    Su: [3, 6, 10, 11],
    Mo: [1, 3, 6, 7, 10, 11],
    Ma: [3, 6, 11],
    Me: [2, 4, 6, 8, 10, 11],
    Ju: [2, 5, 7, 9, 11],
    Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Sa: [3, 6, 11],
    Ra: [3, 6, 11],
    Ke: [3, 6, 11]
  };

  function clampSignNum(n) {
    var x = Number(n);
    if (!Number.isFinite(x)) return 1;
    x = Math.floor(x);
    if (x < 1 || x > 12) {
      x = (((x - 1) % 12) + 12) % 12 + 1;
    }
    return x;
  }

  function normDeg360(deg) {
    var d = Number(deg) % 360;
    return d < 0 ? d + 360 : d;
  }

  function estimateSiderealSign(code, dateObj) {
    var d = dateObj instanceof Date && Number.isFinite(dateObj.getTime()) ? dateObj : new Date();
    var days = (d.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000;
    var ayanamsa = 23.85 + 0.01397 * (days / 365.25);
    var tropLon = 0;
    if (code === 'Mo') {
      var mMoon = (134.963 + 13.064993 * days) * Math.PI / 180;
      tropLon = 218.3164477 + 13.17639648 * days + 6.289 * Math.sin(mMoon);
    } else if (code === 'Ju') {
      var mJup = (20.02 + 0.083085 * days) * Math.PI / 180;
      tropLon = 34.3515 + 0.08309121 * days + 5.55 * Math.sin(mJup);
    } else if (code === 'Sa') {
      var mSat = (317.02 + 0.033444 * days) * Math.PI / 180;
      tropLon = 50.0774 + 0.03345965 * days + 6.40 * Math.sin(mSat);
    }
    var sidLon = normDeg360(tropLon - ayanamsa);
    return clampSignNum(Math.floor(sidLon / 30) + 1);
  }

  var VARA_DAILY_META = [
    { dayHi: 'रविवार',  color: 'सुनहरा / लाल',   dir: 'पूर्व',   num: '1', caution: 'क्रोध व अहंकार से बचें; सूर्य को जल अर्पित करें।' },
    { dayHi: 'सोमवार',  color: 'सफेद / मोती',    dir: 'उत्तर',  num: '2', caution: 'भावुकता में जल्दबाजी न करें; शिवजी को जल चढ़ाएं।' },
    { dayHi: 'मंगलवार', color: 'लाल / केसरिया',  dir: 'दक्षिण', num: '9', caution: 'वाहन व वाद-विवाद में संयम रखें; हनुमान चालीसा पढ़ें।' },
    { dayHi: 'बुधवार',  color: 'हरा / पिस्ता',    dir: 'उत्तर',  num: '5', caution: 'दस्तावेज व लेन-देन जांचकर करें; गणेश जी का स्मरण करें।' },
    { dayHi: 'गुरुवार', color: 'पीला / केसरिया', dir: 'ईशान',  num: '3', caution: 'बड़ों की सलाह का सम्मान करें; हल्दी या चने का दान करें।' },
    { dayHi: 'शुक्रवार', color: 'सफेद / गुलाबी',  dir: 'पश्चिम', num: '6', caution: 'अनावश्यक खर्च पर नियंत्रण रखें; लक्ष्मी मंत्र जपें।' },
    { dayHi: 'शनिवार',  color: 'नीला / स्लेटी',   dir: 'पश्चिम', num: '8', caution: 'आलस्य व जोखिम से बचें; तिल या सरसों तेल का दीप जलाएं।' }
  ];

  function computePersonalDailyGochar(chart, state) {
    var natalPlanets = normalizePlanetsMap(chart && chart.planets);
    var natalMoon = natalPlanets.Mo || {};
    var av = (chart && chart.avakahada) || {};
    var natalMoonSign = clampSignNum(natalMoon.signNum || 1);
    var natalMoonSignHi = safeStr(natalMoon.signHi || av.rashi, SIGN_HI[natalMoonSign]);

    var now = new Date();
    var todayIso = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    var transitSrc = (state && state.todayGocharChart) || ((state && state.gocharDate === todayIso) ? state.gocharChart : null);
    var tPlanets = normalizePlanetsMap(transitSrc && transitSrc.planets);

    var panchang = null;
    var pEngine = root && root.TsjPanchangMuhurtaEngine;
    if (pEngine && typeof pEngine.calculateDailyPanchang === 'function') {
      try {
        var cMeta = (chart && chart.meta) || {};
        panchang = pEngine.calculateDailyPanchang({
          dateStr: todayIso,
          latitude: Number.isFinite(Number(cMeta.latitude)) ? Number(cMeta.latitude) : 24.6468,
          longitude: Number.isFinite(Number(cMeta.longitude)) ? Number(cMeta.longitude) : 77.3112,
          timezoneOffset: Number.isFinite(Number(cMeta.timezoneOffset)) ? Number(cMeta.timezoneOffset) : 5.5,
          clientMoonSignNum: natalMoonSign
        });
      } catch (_e) {
        panchang = null;
      }
    }

    var moSign = (tPlanets.Mo && tPlanets.Mo.signNum)
      ? clampSignNum(tPlanets.Mo.signNum)
      : ((panchang && panchang.moonSign && panchang.moonSign.num) ? clampSignNum(panchang.moonSign.num) : estimateSiderealSign('Mo', now));
    var juSign = (tPlanets.Ju && tPlanets.Ju.signNum)
      ? clampSignNum(tPlanets.Ju.signNum)
      : estimateSiderealSign('Ju', now);
    var saSign = (tPlanets.Sa && tPlanets.Sa.signNum)
      ? clampSignNum(tPlanets.Sa.signNum)
      : estimateSiderealSign('Sa', now);

    function transitInfo(code, tSign) {
      var fromMoon = ((tSign - natalMoonSign + 12) % 12) + 1;
      var fav = (GOCHAR_FAVORABLE[code] || []).indexOf(fromMoon) !== -1;
      var bad = !fav && [4, 6, 8, 12].indexOf(fromMoon) !== -1;
      return {
        code: code,
        signNum: tSign,
        signHi: SIGN_HI[tSign] || 'मेष',
        fromMoon: fromMoon,
        tone: fav ? 'good' : (bad ? 'bad' : 'mid'),
        label: fav ? 'शुभ' : (bad ? 'सावधानी' : 'मध्यम')
      };
    }

    var moInfo = transitInfo('Mo', moSign);
    var juInfo = transitInfo('Ju', juSign);
    var saInfo = transitInfo('Sa', saSign);

    var overallTone = 'mid';
    var dinfal = '';
    if (moInfo.fromMoon === 8) {
      overallTone = 'bad';
      dinfal = 'चंद्राष्टम (' + moInfo.signHi + ' में चंद्र, 8वां भाव) — आज नए बड़े निर्णय टालें, दिनचर्या सहज रखें।';
    } else if (moInfo.fromMoon === 4 || moInfo.fromMoon === 12) {
      overallTone = 'bad';
      dinfal = 'चंद्र ' + moInfo.fromMoon + 'वें भाव में है — मन शांत रखें, व्यय और अनावश्यक यात्रा से बचें।';
    } else if (moInfo.tone === 'good' && juInfo.tone === 'good') {
      overallTone = 'good';
      dinfal = 'चंद्र (' + moInfo.fromMoon + 'वां) व गुरु (' + juInfo.fromMoon + 'वां) दोनों अनुकूल — कार्य सिद्धि, लाभ व शुभ संवाद के प्रबल योग।';
    } else if (moInfo.tone === 'good') {
      overallTone = 'good';
      dinfal = 'गोचर चंद्र ' + moInfo.fromMoon + 'वें भाव में शुभ — आत्मविश्वास बढ़ेगा और रुके काम गति पकड़ेंगे।';
    } else {
      overallTone = 'mid';
      dinfal = 'चंद्र ' + moInfo.fromMoon + 'वें, गुरु ' + juInfo.fromMoon + 'वें व शनि ' + saInfo.fromMoon + 'वें भाव में — धैर्य व नियमित प्रयास से संतुलित परिणाम।';
    }

    var varaMeta = VARA_DAILY_META[now.getDay()] || VARA_DAILY_META[0];
    var rahukaalWin = (panchang && panchang.rahukaal && panchang.rahukaal.window) ? safeStr(panchang.rahukaal.window, '') : '';
    var dishaShool = (panchang && panchang.dishaShool && panchang.dishaShool.directionHi) ? safeStr(panchang.dishaShool.directionHi, '') : '';

    var cautionParts = [];
    if (moInfo.fromMoon === 8 || moInfo.fromMoon === 4 || moInfo.fromMoon === 12) {
      cautionParts.push('चंद्र बल कमजोर (' + moInfo.fromMoon + 'वां भाव)');
    }
    if (saInfo.fromMoon === 1 || saInfo.fromMoon === 2 || saInfo.fromMoon === 12 || saInfo.fromMoon === 4 || saInfo.fromMoon === 8) {
      cautionParts.push('शनि ' + saInfo.fromMoon + 'वें भाव में (धैर्य रखें)');
    }
    if (rahukaalWin && rahukaalWin !== '—') {
      cautionParts.push('राहुकाल: ' + rahukaalWin);
    }
    if (dishaShool && dishaShool !== '—') {
      cautionParts.push('दिशाशूल: ' + dishaShool);
    }
    var cautionLine = (cautionParts.length ? cautionParts.join(' · ') + ' — ' : '') + varaMeta.caution;

    return {
      todayLabel: formatDateHi(todayIso),
      natalMoonSignHi: natalMoonSignHi,
      mo: moInfo,
      ju: juInfo,
      sa: saInfo,
      overallTone: overallTone,
      dinfal: dinfal,
      color: varaMeta.color,
      direction: varaMeta.dir,
      luckyNum: varaMeta.num,
      caution: cautionLine
    };
  }

  function renderPersonalDailyGocharCard(chart, state) {
    if (!chart) return '';
    var dg = computePersonalDailyGochar(chart, state);
    var statusLabel = dg.overallTone === 'good' ? 'उत्तम दिन' : (dg.overallTone === 'bad' ? 'सावधानी' : 'संतुलित');
    return (
      '<section class="tsj-sk-card tsj-sk-daily-gochar is-' + esc(dg.overallTone) + '" aria-label="आज का व्यक्तिगत गोचर">' +
        '<div class="tsj-sk-dg-head">' +
          '<strong>🌟 आज का गोचर व सावधानी (' + esc(dg.todayLabel) + ' · चंद्र राशि: ' + esc(dg.natalMoonSignHi) + ')</strong>' +
          '<span class="tsj-sk-pill is-' + esc(dg.overallTone) + '">' + esc(statusLabel) + '</span>' +
        '</div>' +
        '<div class="tsj-sk-dg-lines">' +
          '<div class="tsj-sk-dg-line"><strong>1. लाइव गोचर:</strong> चंद्र ' + esc(dg.mo.signHi) + ' (' + esc(dg.mo.fromMoon) + 'वां) · गुरु ' + esc(dg.ju.signHi) + ' (' + esc(dg.ju.fromMoon) + 'वां) · शनि ' + esc(dg.sa.signHi) + ' (' + esc(dg.sa.fromMoon) + 'वां)</div>' +
          '<div class="tsj-sk-dg-line"><strong>2. आज का व्यक्तिगत दिनफल:</strong> ' + esc(dg.dinfal) + '</div>' +
          '<div class="tsj-sk-dg-line"><strong>3. शुभ रंग / दिशा / अंक:</strong> ' + esc(dg.color) + ' · दिशा: ' + esc(dg.direction) + ' · अंक: ' + esc(dg.luckyNum) + '</div>' +
          '<div class="tsj-sk-dg-line"><strong>4. सावधानी व उपाय:</strong> ' + esc(dg.caution) + '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderTabGochar(chart, state) {
    var natalPlanets = normalizePlanetsMap(chart.planets);
    var moon = natalPlanets.Mo || {};
    var moonSign = Number(moon.signNum || 1);
    if (!Number.isFinite(moonSign) || moonSign < 1 || moonSign > 12) moonSign = 1;
    var transit = state.gocharChart;
    var tPlanets = normalizePlanetsMap(transit && transit.planets);

    var rowsHtml = state.gocharLoading
      ? '<div class="tsj-sk-gochar-row"><span>गोचर गणना हो रही है...</span></div>'
      : PLANET_ORDER.map(function (code) {
      var tp = tPlanets[code];
      var meta = PLANET_INFO[code] || { hi: code, color: '#333' };
      if (!tp) {
        return '<div class="tsj-sk-gochar-row"><strong>' + esc(meta.hi) + '</strong><span>गणना उपलब्ध नहीं</span></div>';
      }
      var tSign = Number(tp.signNum || 1);
      var fromMoon = ((tSign - moonSign + 12) % 12) + 1;
      var fav = (GOCHAR_FAVORABLE[code] || []).indexOf(fromMoon) !== -1;
      var tone = fav ? 'good' : ([6, 8, 12].indexOf(fromMoon) !== -1 ? 'bad' : 'mid');
      var statusHi = fav ? 'शुभ गोचर' : (tone === 'bad' ? 'सावधानी' : 'मध्यम');

      return (
        '<div class="tsj-sk-gochar-row is-' + tone + '">' +
          '<div class="tsj-sk-gochar-left"><span class="tsj-sk-pdot" style="background:' + esc(meta.color) + ';"></span><strong>' + esc(meta.hi) + '</strong></div>' +
          '<div>' + esc(safeStr(tp.signHi)) + ' · ' + esc(safeStr(tp.dms)) + (tp.retrograde ? ' (व)' : '') + '</div>' +
          '<div>चंद्र से <strong>' + esc(fromMoon) + 'वां भाव</strong></div>' +
          '<span class="tsj-sk-pill is-' + tone + '">' + esc(statusHi) + '</span>' +
        '</div>'
      );
    }).join('');

    return (
      renderPersonalDailyGocharCard(chart, state) +
      '<section class="tsj-sk-card">' +
        '<h3 class="tsj-sk-h3">🌐 लाइव गोचर तिथि (जन्म चंद्र: ' + esc(safeStr(moon.signHi)) + ')</h3>' +
        '<div class="tsj-sk-gochar-controls">' +
          '<button type="button" class="tsj-sk-btn-sm" data-sk-action="gochar-step" data-dm="-1" data-dd="0">-1M</button>' +
          '<button type="button" class="tsj-sk-btn-sm" data-sk-action="gochar-step" data-dm="0" data-dd="-1">-1D</button>' +
          '<button type="button" class="tsj-sk-btn-sm is-accent" data-sk-action="gochar-today">आज</button>' +
          '<button type="button" class="tsj-sk-btn-sm" data-sk-action="gochar-step" data-dm="0" data-dd="1">+1D</button>' +
          '<button type="button" class="tsj-sk-btn-sm" data-sk-action="gochar-step" data-dm="1" data-dd="0">+1M</button>' +
          '<input type="date" class="tsj-sk-date-input" data-sk-input="gochar-date" value="' + esc(state.gocharDate) + '">' +
        '</div>' +
        '<div class="tsj-sk-gochar-list">' + rowsHtml + '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
   * 6. Tab 5: योग एवं दोष
   * ------------------------------------------------------------------------ */
  function renderTabYogas(chart) {
    var E = getEngines();
    var cr = E.classicReport || {};
    var mks = cr.computeMangalAndKaalSarp ? cr.computeMangalAndKaalSarp(chart) : {};
    var mangal = mks.mangalDosha || {};
    var ks = mks.kaalSarpDosha || {};

    var curYear = new Date().getFullYear();
    var ss = cr.computeSadeSatiTimeline ? cr.computeSadeSatiTimeline(chart, curYear - 1, 5) : {};
    var periods = Array.isArray(ss.periods) ? ss.periods : [];
    var todayIso = new Date().toISOString().slice(0, 10);
    var activeSs = periods.find(function (p) { return p.startDate <= todayIso && p.endDate >= todayIso; });

    var planets = normalizePlanetsMap(chart.planets);
    var lagnaSign = Number((chart.lagna && chart.lagna.signNum) || (planets.Asc && planets.Asc.signNum) || 1);
    function hOf(pk) {
      var p = planets[pk];
      if (!p || !p.signNum) return 0;
      return ((Number(p.signNum) - lagnaSign + 12) % 12) + 1;
    }
    function sOf(pk) { return planets[pk] ? Number(planets[pk].signNum || 0) : 0; }

    // Detect additional major Doshas with concrete Hindi remedies
    var detectedDoshas = [
      {
        title: '🔥 मांगलिक दोष',
        tone: mangal.present ? (mangal.isCancelled ? 'mid' : 'bad') : 'good',
        badge: safeStr(mangal.severityHi, mangal.present ? 'मांगलिक दोष उपस्थित' : 'दोष मुक्त'),
        desc: safeStr(mangal.summaryHi, 'मंगल की स्थिति सामान्य है।'),
        remedy: mangal.present ? 'उपाय: मंगलवार को सुंदरकांड पाठ, हनुमान जी को चमेली तेल-सिंदूर अर्पण व मसूर दाल दान करें।' : 'कोई विशेष दोष नहीं; मंगल बल हेतु हनुमान चालीसा पाठ शुभ है।'
      },
      {
        title: '🐍 कालसर्प योग',
        tone: ks.present ? 'bad' : 'good',
        badge: ks.present ? safeStr(ks.typeHi, 'कालसर्प योग उपस्थित') : 'कालसर्प मुक्त',
        desc: safeStr(ks.explanationHi, 'राहु-केतु अक्ष के दोनों ओर ग्रह संतुलित हैं।'),
        remedy: ks.present ? 'उपाय: सोमवार को शिवलिंग पर चांदी का नाग-नागिन जोड़ा अर्पित करें व महामृत्युंजय मंत्र 108 जप करें।' : 'राहु-केतु संतुलित हैं।'
      },
      {
        title: '🪐 शनि साढ़ेसाती / ढैय्या',
        tone: activeSs ? 'mid' : 'good',
        badge: activeSs ? (safeStr(activeSs.typeHi) + ' · ' + safeStr(activeSs.phase)) : 'वर्तमान में सक्रिय नहीं',
        desc: activeSs ? ('शनि ' + safeStr(activeSs.saturnSignHi) + ' में (' + safeStr(activeSs.startDate) + ' से ' + safeStr(activeSs.endDate) + ')।') : 'चंद्र राशि पर शनि की साढ़ेसाती या ढैय्या नहीं है।',
        remedy: activeSs ? 'उपाय: शनिवार को पीपल के नीचे सरसों तेल का दीपक जलाएँ, काले तिल-उड़द दान करें।' : 'शनिवार को कर्मनिष्ठा व हनुमान चालीसा लाभप्रद है।'
      }
    ];

    if (sOf('Su') && (sOf('Su') === sOf('Ra') || sOf('Su') === sOf('Ke'))) {
      detectedDoshas.push({ title: '🌒 सूर्य ग्रहण दोष', tone: 'bad', badge: 'सूर्य-राहु/केतु युति', desc: 'आत्मविश्वास, पिता सुख व मान-सम्मान में उतार-चढ़ाव संभव।', remedy: 'उपाय: प्रातः तांबे के लोटे से सूर्य अर्घ्य, आदित्य हृदय स्तोत्र व रविवार को गुड़-गेहूँ दान करें।' });
    }
    if (sOf('Mo') && (sOf('Mo') === sOf('Ra') || sOf('Mo') === sOf('Ke'))) {
      detectedDoshas.push({ title: '🌘 चंद्र ग्रहण दोष', tone: 'bad', badge: 'चंद्र-राहु/केतु युति', desc: 'मानसिक अस्थिरता, तनाव व माता से संबंधित चिंता संभव।', remedy: 'उपाय: सोमवार को शिवलिंग पर कच्चा दूध-जल अभिषेक व चांदी के गिलास में जल पिएँ।' });
    }
    if (sOf('Ju') && sOf('Ju') === sOf('Ra')) {
      detectedDoshas.push({ title: '⚠️ गुरु चांडाल योग', tone: 'bad', badge: 'गुरु-राहु युति', desc: 'गलत निर्णय, शिक्षा/धन में रुकावट व गुरुजनों से मतभेद संभव।', remedy: 'उपाय: गुरुवार को केसर/हल्दी तिलक, गायत्री मंत्र व चना दाल-हल्दी दान करें।' });
    }
    if (sOf('Ma') && sOf('Ma') === sOf('Ra')) {
      detectedDoshas.push({ title: '💥 अंगारक योग', tone: 'bad', badge: 'मंगल-राहु युति', desc: 'अत्यधिक क्रोध, जल्दबाजी व वाहन/चोट का जोखिम।', remedy: 'उपाय: मंगलवार को मीठी रोटी गाय/कुत्ते को खिलाएँ व बजरंग बाण पाठ करें।' });
    }
    if (sOf('Sa') && sOf('Sa') === sOf('Mo')) {
      detectedDoshas.push({ title: '🌧️ विष योग', tone: 'mid', badge: 'शनि-चंद्र युति', desc: 'भावुकता, निराशा या निर्णय लेने में देरी।', remedy: 'उपाय: महामृत्युंजय मंत्र 108 जप व शनिवार-सोमवार को दूध-तिल दान करें।' });
    }
    if (sOf('Sa') && sOf('Sa') === sOf('Ra')) {
      detectedDoshas.push({ title: '⛓️ शापित / पितृ कर्म दोष', tone: 'bad', badge: 'शनि-राहु युति', desc: 'परिश्रम के बाद भी काम अंतिम समय पर अटकना।', remedy: 'उपाय: अमावस्या को पितृ तर्पण, पीपल जल अर्पण व असहाय वृद्धों की सेवा करें।' });
    }
    if (hOf('Su') === 9 || sOf('Su') === sOf('Ra') || sOf('Sa') === sOf('Ra')) {
      detectedDoshas.push({ title: '🪔 पितृ दोष संकेत', tone: 'mid', badge: 'नवम/सूर्य/राहु प्रभाव', desc: 'वंश, भाग्य व पारिवारिक सुख में रुकावट आ सकती है।', remedy: 'उपाय: प्रतिदिन गीता 7वाँ अध्याय या गायत्री मंत्र व अमावस्या को सीधा (आटा-दाल) दान करें।' });
    }

    var yogasList = (chart.yogas && Array.isArray(chart.yogas.yogas)) ? chart.yogas.yogas : [];
    var rajDhan = yogasList.filter(function (y) {
      return y && (y.type === 'shubh' || /राज|धन|गज|बुधादित्य|लक्ष्मी|पंचमहापुरुष/.test(String(y.nameHi || '')));
    });

    // Auto-detect extra classical yogas if absent
    if (sOf('Su') && sOf('Su') === sOf('Me') && !rajDhan.some(function (y) { return /बुधादित्य/.test(y.nameHi || ''); })) {
      rajDhan.push({ nameHi: 'बुधादित्य योग', descriptionHi: 'सूर्य-बुध युति से बुद्धि, वाणी व प्रशासनिक सफलता।', remedyHi: 'उपाय: बुधवार को गणेश वंदना व प्रातः सूर्य अर्घ्य से यह योग पूर्ण फल देता है।' });
    }
    var jh = hOf('Ju'), mh = hOf('Mo');
    if (jh && mh && [1, 4, 7, 10].indexOf(((jh - mh + 12) % 12) + 1) !== -1 && !rajDhan.some(function (y) { return /गजकेसरी/.test(y.nameHi || ''); })) {
      rajDhan.push({ nameHi: 'गजकेसरी योग', descriptionHi: 'चंद्र से केंद्र में गुरु होने से यश, ज्ञान व राजसी सम्मान।', remedyHi: 'उपाय: गुरुवार को हल्दी तिलक व विष्णु सहस्रनाम पाठ से योग बलवान होता है।' });
    }

    var doshaCardsHtml = detectedDoshas.map(function (d) {
      return '<section class="tsj-sk-card tsj-sk-status-' + d.tone + '">' +
        '<h3 class="tsj-sk-h3">' + esc(d.title) + '</h3>' +
        '<div class="tsj-sk-pill is-' + d.tone + '">' + esc(d.badge) + '</div>' +
        '<p>' + esc(d.desc) + '</p>' +
        '<p style="font-size:12px;color:#7A1E1E;background:#fff8ec;padding:6px 8px;border-radius:6px;margin-top:6px;"><strong>✅ ' + esc(d.remedy) + '</strong></p>' +
      '</section>';
    }).join('');

    var rajHtml = rajDhan.length
      ? rajDhan.slice(0, 12).map(function (y) {
          var rem = y.remedyHi || 'उपाय: योगकारक ग्रह के वार को इष्ट पूजा व सात्विक दान से फल दोगुना होता है।';
          return '<div class="tsj-sk-yoga-item" style="margin-bottom:8px;padding-bottom:6px;border-bottom:1px dashed #e6d3b3;"><strong>✨ ' + esc(y.nameHi) + '</strong><p>' + esc(y.descriptionHi) + '</p><small style="color:#15803d;"><strong>' + esc(rem) + '</strong></small></div>';
        }).join('')
      : '<p>कुंडली में लग्न व केंद्र-त्रिकोण स्वामियों के सामान्य शुभ संबंध सक्रिय हैं। उपाय: नित्य गायत्री मंत्र व सूर्य अर्घ्य शुभफल बढ़ाता है।</p>';

    return (
      '<div class="tsj-sk-yoga-grid">' +
        doshaCardsHtml +
        '<section class="tsj-sk-card tsj-sk-status-good" style="grid-column:1/-1;">' +
          '<h3 class="tsj-sk-h3">👑 प्रमुख राजयोग, धनयोग एवं उनके उपाय (' + rajDhan.length + ')</h3>' +
          rajHtml +
        '</section>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 7. Tab 6: सरल फलादेश (Bhava Siddhi v2 + Edit + WhatsApp + PDF)
   * ------------------------------------------------------------------------ */
  var LIFE_DOMAINS = [
    { id: 'nature',    icon: '🌿', hi: 'स्वभाव व स्वास्थ्य', houses: [1, 6] },
    { id: 'career',    icon: '💼', hi: 'करियर व व्यापार',   houses: [10, 11] },
    { id: 'wealth',    icon: '💰', hi: 'धन व संपत्ति',     houses: [2, 4] },
    { id: 'marriage',  icon: '💍', hi: 'विवाह व परिवार',    houses: [7, 2] },
    { id: 'education', icon: '🎓', hi: 'शिक्षा व संतान',    houses: [5, 9] }
  ];

  function buildDomainSummaries(chart, state) {
    var bhavaEngine = (root && root.BhavaSiddhiV2Engine) || getEngines().bhavaSiddhi;
    var allHouses = [];
    if (bhavaEngine && typeof bhavaEngine.evaluateAll12Houses === 'function') {
      var res = bhavaEngine.evaluateAll12Houses(chart);
      allHouses = (res && Array.isArray(res.houses)) ? res.houses : [];
    }
    var byNum = {};
    allHouses.forEach(function (h) { byNum[h.houseNum] = h; });

    var lagnaHi = safeStr(chart.lagna && chart.lagna.signHi, 'लग्न');
    var mds = (chart.vimshottari && chart.vimshottari.mahadashas) || [];
    var curMd = mds[findActiveIndex(mds, Date.now())] || mds[0];
    var dashaLine = curMd ? (' वर्तमान ' + safeStr(curMd.lordHi) + ' महादशा का प्रभाव सक्रिय है।') : '';

    return LIFE_DOMAINS.map(function (dom) {
      var h1 = byNum[dom.houses[0]] || {};
      var h2 = byNum[dom.houses[1]] || {};
      var defaultText = '';
      if (h1.bhavaSummary || h1.bhaveshSummary) {
        defaultText = [h1.bhavaSummary, h1.bhaveshSummary, h2.karakaSummary].filter(Boolean).join(' ') + dashaLine;
      } else {
        defaultText = lagnaHi + ' लग्न के अनुसार भाव ' + dom.houses[0] + ' व ' + dom.houses[1] + ' का संतुलन जीवन में निरंतर प्रगति देता है।' + dashaLine;
      }
      var custom = state.faladeshEdits && state.faladeshEdits[dom.id];
      return {
        id: dom.id,
        icon: dom.icon,
        hi: dom.hi,
        score: h1.score != null ? h1.score : 65,
        gradeHi: safeStr(h1.gradeHi, 'संतुलित'),
        text: custom !== undefined ? custom : defaultText
      };
    });
  }

  function renderTabFaladesh(chart, state) {
    var domains = buildDomainSummaries(chart, state);
    var cards = domains.map(function (d) {
      var editing = state.editingDomain === d.id;
      return (
        '<section class="tsj-sk-card">' +
          '<div class="tsj-sk-dom-hd">' +
            '<strong>' + esc(d.icon + ' ' + d.hi) + '</strong>' +
            '<div class="tsj-sk-dom-actions">' +
              '<span class="tsj-sk-pill is-good">' + esc(d.score) + '/100 · ' + esc(d.gradeHi) + '</span>' +
              '<button type="button" class="tsj-sk-btn-sm" data-sk-action="toggle-edit" data-domain="' + esc(d.id) + '">' + (editing ? 'सेव करें' : '✏️ संपादित') + '</button>' +
            '</div>' +
          '</div>' +
          (editing
            ? '<textarea class="tsj-sk-textarea" rows="4" data-sk-input="domain-text" data-domain="' + esc(d.id) + '">' + esc(d.text) + '</textarea>'
            : '<p class="tsj-sk-dom-p">' + esc(d.text) + '</p>') +
        '</section>'
      );
    }).join('');

    return (
      '<div class="tsj-sk-action-bar">' +
        '<button type="button" class="tsj-sk-btn-outline" data-sk-action="copy-faladesh">📋 कॉपी करें</button>' +
        '<button type="button" class="tsj-sk-btn-outline" data-sk-action="whatsapp-faladesh">💬 WhatsApp शेयर</button>' +
        '<button type="button" class="tsj-sk-btn-primary" data-sk-action="pdf-faladesh">📄 PDF सेव करें</button> <button type="button" class="tsj-sk-btn-outline" data-sk-action="ai-kundli-qa">✨ Gemini AI प्रश्नोत्तर</button>' +
      '</div>' +
      cards
    );
  }

  /* ------------------------------------------------------------------------
   * 8. Tab 7: उपाय, रत्न व रुद्राक्ष
   * ------------------------------------------------------------------------ */
  function renderTabRemedies(chart) {
    var lagnaSign = Number((chart.lagna && chart.lagna.signNum) || 1);
    if (!Number.isFinite(lagnaSign) || lagnaSign < 1 || lagnaSign > 12) lagnaSign = 1;
    var lagnaLordCode = SIGN_LORDS[lagnaSign] || 'Su';
    var fortuneSign = ((lagnaSign + 7) % 12) + 1;
    var fortuneLordCode = SIGN_LORDS[fortuneSign] || 'Ju';

    var lagnaMeta = PLANET_INFO[lagnaLordCode];
    var fortuneMeta = PLANET_INFO[fortuneLordCode];

    var planets = normalizePlanetsMap(chart.planets);
    var weakCode = lagnaLordCode;
    PLANET_ORDER.forEach(function (c) {
      var p = planets[c];
      if (p && p.dignity && (p.dignity.code === 'debilitated' || p.dignity.code === 'enemy')) {
        weakCode = c;
      }
    });
    var weakMeta = PLANET_INFO[weakCode] || lagnaMeta;

    return (
      '<div class="tsj-sk-yoga-grid">' +
        '<section class="tsj-sk-card">' +
          '<h3 class="tsj-sk-h3">💎 जीवन रत्न व भाग्य रत्न</h3>' +
          '<p><strong>लग्नेश (' + esc(lagnaMeta.hi) + ') जीवन रत्न:</strong> ' + esc(lagnaMeta.gem) + '</p>' +
          '<p><strong>भाग्येश (' + esc(fortuneMeta.hi) + ') भाग्य रत्न:</strong> ' + esc(fortuneMeta.gem) + '</p>' +
          '<small>नोट: रत्न धारण से पहले लग्न शुद्धि व दशा का मिलान अवश्य करें।</small>' +
        '</section>' +
        '<section class="tsj-sk-card">' +
          '<h3 class="tsj-sk-h3">📿 रुद्राक्ष सुझाव</h3>' +
          '<p><strong>लग्न हेतु:</strong> ' + esc(lagnaMeta.rudraksha) + '</p>' +
          '<p><strong>कमजोर/प्रमुख ग्रह (' + esc(weakMeta.hi) + ') हेतु:</strong> ' + esc(weakMeta.rudraksha) + '</p>' +
        '</section>' +
        '<section class="tsj-sk-card">' +
          '<h3 class="tsj-sk-h3">🕉️ वैदिक मंत्र व जाप</h3>' +
          '<p><strong>' + esc(lagnaMeta.hi) + ' मंत्र:</strong> ' + esc(lagnaMeta.mantra) + '</p>' +
          '<p><strong>' + esc(weakMeta.hi) + ' शांति मंत्र:</strong> ' + esc(weakMeta.mantra) + '</p>' +
        '</section>' +
        '<section class="tsj-sk-card">' +
          '<h3 class="tsj-sk-h3">🎁 दान एवं यंत्र</h3>' +
          '<p><strong>दान (' + esc(weakMeta.hi) + '):</strong> ' + esc(weakMeta.daan) + '</p>' +
          '<p><strong>पूजन यंत्र:</strong> ' + esc(lagnaMeta.yantra) + ' एवं ' + esc(weakMeta.yantra) + '</p>' +
        '</section>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 9. Tab 8: एडवांस्ड (Switch to Parashara Classic Multi-Pane)
   * ------------------------------------------------------------------------ */
  function renderTabAdvanced() {
    return (
      '<section class="tsj-sk-card tsj-sk-adv-card">' +
        '<h3 class="tsj-sk-h3">⚙️ पराशर क्लासिक वर्कस्टेशन (Advanced Mode)</h3>' +
        '<p>पूर्ण वर्ग कुंडली (D1–D60), जन्म समय शोधन (BTR), षड्बल, अष्टकवर्ग (SAV/BAV), 5-स्तरीय दशा वृक्ष एवं VF3 3-पेज PDF के लिए एडवांस्ड व्यू खोलें।</p>' +
        '<button type="button" class="tsj-sk-btn-primary" data-sk-action="switch-advanced">एडवांस्ड पराशर व्यू खोलें →</button>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
   * 10. Main Renderer & Styles
   * ------------------------------------------------------------------------ */
  function renderSimpleKundliHtml(state, ctx) {
    var st = state || { activeTab: 'charts', chartStyle: 'north', gocharDate: new Date().toISOString().slice(0, 10), faladeshEdits: {} };
    var chart = extractChart(ctx);
    var meta = extractRecordMeta(ctx);

    var tabsHtml = SIMPLE_TABS.map(function (t) {
      var active = st.activeTab === t.id ? ' is-active' : '';
      return '<button type="button" class="tsj-sk-tab' + active + '" data-sk-action="switch-tab" data-tab="' + esc(t.id) + '">' + esc(t.icon + ' ' + t.hi) + '</button>';
    }).join('');

    var bodyHtml = '';
    if (!chart) {
      bodyHtml = '<section class="tsj-sk-card"><h3>कुंडली लोड नहीं है</h3><p>सरल कुंडली व्यू देखने के लिए पहले कोई कुंडली चुनें या नई जन्म कुंडली गणना करें।</p></section>';
    } else if (st.activeTab === 'planets') {
      bodyHtml = renderTabPlanets(chart);
    } else if (st.activeTab === 'dasha') {
      bodyHtml = renderTabDasha(chart, st);
    } else if (st.activeTab === 'gochar') {
      bodyHtml = renderTabGochar(chart, st);
    } else if (st.activeTab === 'yogas') {
      bodyHtml = renderTabYogas(chart);
    } else if (st.activeTab === 'faladesh') {
      bodyHtml = renderTabFaladesh(chart, st);
    } else if (st.activeTab === 'remedies') {
      bodyHtml = renderTabRemedies(chart);
    } else if (st.activeTab === 'advanced') {
      bodyHtml = renderTabAdvanced();
    } else {
      bodyHtml = renderTabCharts(chart, st);
    }

    var toastHtml = st.toast ? '<div class="tsj-sk-toast" role="status">' + esc(st.toast) + '</div>' : '';
    var subLine = [meta.birthDate, meta.birthTime, meta.place].filter(Boolean).join(' · ');
    var dailyCardHtml = (chart && st.activeTab !== 'gochar') ? renderPersonalDailyGocharCard(chart, st) : '';
    var quickActionsHtml =
      '<div class="tsj-sk-header-actions">' +
        '<button type="button" class="tsj-sk-btn-quick" data-sk-action="open-whatsapp-card">📲 WhatsApp कार्ड</button>' +
        '<button type="button" class="tsj-sk-btn-quick" data-sk-action="open-upay">🧘 21-दिन उपाय</button>' +
        '<button type="button" class="tsj-sk-btn-quick" data-sk-action="open-lalkitab">📕 लाल किताब</button>' +
        '<button type="button" class="tsj-sk-btn-outline" data-sk-action="switch-advanced">⚙️ एडवांस्ड</button>' +
      '</div>';

    return (
      '<div class="tsj-sk-root">' +
        '<header class="tsj-sk-header">' +
          '<div><h2>🔯 ' + esc(meta.name) + '</h2>' + (subLine ? '<p>' + esc(subLine) + '</p>' : '') + '</div>' +
          quickActionsHtml +
        '</header>' +
        '<nav class="tsj-sk-tabs" aria-label="Kundli Sections">' + tabsHtml + '</nav>' +
        toastHtml +
        '<main class="tsj-sk-main">' + dailyCardHtml + bodyHtml + '</main>' +
      '</div>'
    );
  }

  function getSimpleKundliStyles() {
    return [
      '.tsj-sk-root{font-family:inherit;color:var(--text,#2c1e10);max-width:1100px;margin:0 auto;padding:10px;box-sizing:border-box;}',
      '.tsj-sk-root *{box-sizing:border-box;}',
      '.tsj-sk-header{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;}',
      '.tsj-sk-header h2{margin:0;font-size:1.15rem;}',
      '.tsj-sk-header p{margin:2px 0 0;font-size:0.82rem;color:var(--muted,#6b5c4d);}',
      '.tsj-sk-tabs{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:4px 0 10px;}',
      '.tsj-sk-tabs::-webkit-scrollbar{display:none;}',
      '.tsj-sk-tab{min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid var(--border,#d8ccb8);background:var(--surface,#fffdf8);color:var(--text,#2c1e10);font-weight:600;font-size:0.86rem;white-space:nowrap;cursor:pointer;flex-shrink:0;}',
      '.tsj-sk-tab.is-active{background:var(--accent,#9a3412);color:#fff;border-color:var(--accent,#9a3412);}',
      '.tsj-sk-card{background:var(--surface,#fffdf8);border:1px solid var(--border,#d8ccb8);border-radius:14px;padding:14px;margin-bottom:12px;}',
      '.tsj-sk-h3{margin:0 0 10px;font-size:1rem;color:var(--accent,#9a3412);}',
      '.tsj-sk-toolbar{display:flex;justify-content:flex-end;margin-bottom:10px;}',
      '.tsj-sk-seg{display:inline-flex;border:1px solid var(--border,#d8ccb8);border-radius:10px;overflow:hidden;}',
      '.tsj-sk-seg-btn{min-height:40px;padding:6px 12px;border:none;background:var(--surface,#fffdf8);color:var(--text,#2c1e10);font-weight:600;cursor:pointer;}',
      '.tsj-sk-seg-btn.is-active{background:var(--accent,#9a3412);color:#fff;}',
      '.tsj-sk-charts-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:12px;}',
      '.tsj-sk-chart-box{background:var(--surface,#fffdf8);border:1px solid var(--border,#d8ccb8);border-radius:14px;padding:10px;text-align:center;}',
      '.tsj-sk-chart-title{font-weight:700;font-size:0.9rem;margin-bottom:6px;}',
      '.tsj-sk-svg{width:100%;max-width:300px;height:auto;display:block;margin:0 auto;}',
      '.tsj-sk-strip-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;}',
      '.tsj-sk-strip-item{padding:8px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);display:flex;flex-direction:column;gap:2px;font-size:0.84rem;}',
      '.tsj-sk-strip-item span{font-size:0.74rem;color:var(--muted,#6b5c4d);}',
      '.tsj-sk-planet-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;margin-bottom:10px;}',
      '.tsj-sk-planet-card{padding:10px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);font-size:0.83rem;}',
      '.tsj-sk-planet-hd{display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;}',
      '.tsj-sk-badge{margin-left:auto;font-size:0.76rem;padding:2px 7px;border-radius:999px;background:rgba(180,83,9,0.12);}',
      '.tsj-sk-planet-meta{display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:0.78rem;}',
      '.tsj-sk-pdot{width:10px;height:10px;border-radius:50%;display:inline-block;flex-shrink:0;}',
      '.tsj-sk-table-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;}',
      '.tsj-sk-table{width:100%;border-collapse:collapse;font-size:0.82rem;min-width:600px;}',
      '.tsj-sk-table th,.tsj-sk-table td{border-bottom:1px solid var(--border,#d8ccb8);padding:7px 6px;text-align:left;}',
      '.tsj-sk-table th{font-size:0.76rem;color:var(--muted,#6b5c4d);}',
      '.tsj-sk-current-dasha{border-left:5px solid var(--accent,#9a3412);}',
      '.tsj-sk-cd-label{font-size:0.78rem;font-weight:700;color:var(--accent,#9a3412);}',
      '.tsj-sk-cd-val{font-size:1rem;font-weight:800;margin:4px 0;}',
      '.tsj-sk-cd-sub{font-size:0.82rem;color:var(--muted,#6b5c4d);}',
      '.tsj-sk-dasha-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;}',
      '.tsj-sk-dasha-list{display:flex;flex-direction:column;gap:6px;max-height:340px;overflow-y:auto;}',
      '.tsj-sk-dasha-row{min-height:44px;padding:8px 10px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);color:var(--text,#2c1e10);display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:0.82rem;cursor:pointer;text-align:left;}',
      '.tsj-sk-dasha-row.is-selected{border-color:var(--accent,#9a3412);background:rgba(154,52,18,0.1);}',
      '.tsj-sk-dasha-row.is-current{border-left:4px solid #16a34a;}',
      '.tsj-sk-dasha-row.is-static{cursor:default;}',
      '.tsj-sk-gochar-controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px;}',
      '.tsj-sk-btn-sm{min-height:40px;padding:6px 10px;border-radius:8px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);color:var(--text,#2c1e10);font-weight:700;cursor:pointer;}',
      '.tsj-sk-btn-sm.is-accent{background:var(--accent,#9a3412);color:#fff;border-color:var(--accent,#9a3412);}',
      '.tsj-sk-date-input{min-height:40px;padding:6px 10px;border-radius:8px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#fff);color:var(--text,#2c1e10);}',
      '.tsj-sk-gochar-list{display:flex;flex-direction:column;gap:6px;}',
      '.tsj-sk-gochar-row{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);font-size:0.83rem;}',
      '.tsj-sk-gochar-left{display:flex;align-items:center;gap:6px;min-width:80px;}',
      '.tsj-sk-pill{display:inline-block;padding:3px 9px;border-radius:999px;font-size:0.76rem;font-weight:700;}',
      '.tsj-sk-pill.is-good{background:rgba(22,163,74,0.14);color:#15803d;}',
      '.tsj-sk-pill.is-mid{background:rgba(217,119,6,0.14);color:#b45309;}',
      '.tsj-sk-pill.is-bad{background:rgba(220,38,38,0.14);color:#b91c1c;}',
      '.tsj-sk-yoga-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;}',
      '.tsj-sk-yoga-item{padding:8px 0;border-bottom:1px solid var(--border,#d8ccb8);}',
      '.tsj-sk-yoga-item:last-child{border-bottom:none;}',
      '.tsj-sk-yoga-item p{margin:4px 0 0;font-size:0.83rem;}',
      '.tsj-sk-action-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;}',
      '.tsj-sk-dom-hd{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;}',
      '.tsj-sk-dom-actions{display:flex;align-items:center;gap:6px;}',
      '.tsj-sk-dom-p{margin:0;font-size:0.88rem;line-height:1.55;}',
      '.tsj-sk-textarea{width:100%;padding:8px;border-radius:10px;border:1px solid var(--border,#d8ccb8);font-family:inherit;font-size:0.88rem;}',
      '.tsj-sk-btn-primary,.tsj-sk-btn-outline{min-height:44px;padding:8px 14px;border-radius:10px;font-weight:700;font-size:0.86rem;cursor:pointer;}',
      '.tsj-sk-btn-primary{background:var(--accent,#9a3412);color:#fff;border:none;}',
      '.tsj-sk-btn-outline{background:var(--surface,#fffdf8);color:var(--text,#2c1e10);border:1px solid var(--border,#d8ccb8);}',
      '.tsj-sk-toast{padding:8px 12px;border-radius:10px;background:rgba(22,163,74,0.14);border:1px solid rgba(22,163,74,0.4);font-size:0.84rem;font-weight:600;margin-bottom:10px;}',
      '.tsj-sk-header-actions{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}',
      '.tsj-sk-btn-quick{min-height:40px;padding:6px 11px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);color:var(--text,#2c1e10);font-weight:700;font-size:0.82rem;cursor:pointer;white-space:nowrap;}',
      '.tsj-sk-btn-quick:active{transform:scale(0.98);}',
      '.tsj-sk-daily-gochar{border-left:5px solid var(--accent,#9a3412);padding:12px 14px;}',
      '.tsj-sk-daily-gochar.is-good{border-left-color:#16a34a;}',
      '.tsj-sk-daily-gochar.is-mid{border-left-color:#d97706;}',
      '.tsj-sk-daily-gochar.is-bad{border-left-color:#dc2626;}',
      '.tsj-sk-dg-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;font-size:0.92rem;}',
      '.tsj-sk-dg-lines{display:flex;flex-direction:column;gap:4px;font-size:0.83rem;line-height:1.45;}',
      '.tsj-sk-dg-line strong{color:var(--accent,#9a3412);}',
      '@media (max-width:640px){.tsj-sk-table-wrap{display:none;}}'
    ].join('\n');
  }

  function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = getSimpleKundliStyles();
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------------
   * 11. Interactive Mounter (Zero Inline Handlers + Clean Cleanup)
   * ------------------------------------------------------------------------ */
  function mountSimpleKundliView(container, ctx, opts) {
    if (!container) return null;
    if (typeof container.__tsjSimpleKundliCleanup === 'function') {
      container.__tsjSimpleKundliCleanup();
    }
    injectStyles();

    var options = opts || {};
    var currentCtx = ctx || {};
    var mounted = true;
    var todayIso = new Date().toISOString().slice(0, 10);

    var state = Object.assign({
      activeTab: 'charts',
      chartStyle: 'north',
      selectedMdIdx: null,
      selectedAdIdx: null,
      gocharDate: todayIso,
      gocharChart: null,
      todayGocharChart: null,
      gocharLoading: false,
      editingDomain: null,
      faladeshEdits: {},
      toast: ''
    }, options.initialState || {});

    function render() {
      if (!mounted) return;
      container.innerHTML = renderSimpleKundliHtml(state, currentCtx);
    }

    async function refreshTodayGochar() {
      var E = getEngines();
      var chart = extractChart(currentCtx);
      if (!chart) return;
      var meta = (chart && chart.meta) || {};
      var lat = Number(meta.latitude);
      var lon = Number(meta.longitude);
      var tz = Number(meta.timezoneOffset);
      var params = {
        date: todayIso,
        birthDate: todayIso,
        birthTime: '12:00:00',
        latitude: Number.isFinite(lat) ? lat : 24.6468,
        longitude: Number.isFinite(lon) ? lon : 77.3112,
        timezoneOffset: Number.isFinite(tz) ? tz : 5.5,
        ayanamsa: meta.ayanamsa || meta.ayanamsaCode || 'true_citra'
      };
      var api = (currentCtx && currentCtx.api) || (root && root.astroAPI);
      try {
        if (api && typeof api.getGochar === 'function') {
          var gRes = await api.getGochar(params);
          state.todayGocharChart = (gRes && (gRes.transit || gRes.gocharData)) || gRes;
        } else if (E.vedic && typeof E.vedic.calculateChart === 'function') {
          state.todayGocharChart = await E.vedic.calculateChart(params);
        }
        if (mounted && state.todayGocharChart) {
          render();
        }
      } catch (_err) {
        // Offline fallback already active in computePersonalDailyGochar
      }
    }

    async function refreshGochar() {
      var E = getEngines();
      var chart = extractChart(currentCtx);
      var meta = (chart && chart.meta) || {};
      var lat = Number(meta.latitude);
      var lon = Number(meta.longitude);
      var tz = Number(meta.timezoneOffset);
      var params = {
        date: state.gocharDate,
        birthDate: state.gocharDate,
        birthTime: '12:00:00',
        latitude: Number.isFinite(lat) ? lat : 24.6468,
        longitude: Number.isFinite(lon) ? lon : 77.3112,
        timezoneOffset: Number.isFinite(tz) ? tz : 5.5,
        ayanamsa: meta.ayanamsa || meta.ayanamsaCode || 'true_citra'
      };
      var api = (currentCtx && currentCtx.api) || (root && root.astroAPI);
      state.gocharLoading = true;
      render();
      try {
        if (api && typeof api.getGochar === 'function') {
          var gRes = await api.getGochar(params);
          state.gocharChart = (gRes && (gRes.transit || gRes.gocharData)) || gRes;
        } else if (E.vedic && typeof E.vedic.calculateChart === 'function') {
          state.gocharChart = await E.vedic.calculateChart(params);
        }
      } catch (_err) {
        state.gocharChart = null;
      } finally {
        state.gocharLoading = false;
      }
      render();
    }

    function buildFaladeshPlainText() {
      var chart = extractChart(currentCtx);
      var meta = extractRecordMeta(currentCtx);
      var domains = chart ? buildDomainSummaries(chart, state) : [];
      var lines = ['🔯 ' + meta.name + ' — सरल फलादेश (TSJ 9.0)', ''];
      domains.forEach(function (d) {
        lines.push(d.icon + ' ' + d.hi + ' (' + d.score + '/100):');
        lines.push(d.text);
        lines.push('');
      });
      return lines.join('\n');
    }

    async function handlePdfFaladesh() {
      var chart = extractChart(currentCtx);
      var meta = extractRecordMeta(currentCtx);
      var domains = chart ? buildDomainSummaries(chart, state) : [];
      var rows = domains.map(function (d) {
        return '<div class="box"><h3>' + esc(d.icon + ' ' + d.hi) + ' (' + esc(d.score) + '/100)</h3><p>' + esc(d.text) + '</p></div>';
      }).join('');
      var html = '<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>सरल फलादेश — ' + esc(meta.name) + '</title>' +
        '<style>body{font-family:"Noto Sans Devanagari",sans-serif;padding:20px;color:#2c1e10;}h1,h3{color:#7c2d12;}.box{border:1px solid #d6c5ae;border-radius:8px;padding:12px;margin:10px 0;background:#fffaf2;}</style>' +
        '</head><body><h1>🔯 ' + esc(meta.name) + ' — सरल फलादेश रिपोर्ट</h1>' + rows + '</body></html>';
      var fileName = 'TSJ90_Faladesh_' + state.gocharDate + '.pdf';
      var api = (currentCtx && currentCtx.api) || (root && root.astroAPI);
      try {
        if (root && root.TsjPdfSaver && typeof root.TsjPdfSaver.saveHtmlAsPdf === 'function') {
          var saveRes = await root.TsjPdfSaver.saveHtmlAsPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          state.toast = (saveRes && saveRes.ok === false) ? 'PDF सेव करने में त्रुटि आई।' : 'सरल फलादेश PDF सेव हो गई।';
        } else if (api && typeof api.generateReportPdf === 'function') {
          var apiRes = await api.generateReportPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          state.toast = (apiRes && apiRes.ok === false) ? 'PDF सेव करने में त्रुटि आई।' : 'सरल फलादेश PDF/Print के लिए तैयार है।';
        } else {
          state.toast = 'PDF रिपोर्ट तैयार है।';
        }
      } catch (_err) {
        state.toast = 'PDF सेव करने में त्रुटि आई।';
      }
      render();
    }

    function handleClick(ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-sk-action]') : null;
      if (!btn || !container.contains(btn)) return;
      var action = btn.getAttribute('data-sk-action');
      state.toast = '';

      if (action === 'switch-tab') {
        state.activeTab = btn.getAttribute('data-tab') || 'charts';
        if (state.activeTab === 'gochar' && !state.gocharChart) {
          refreshGochar();
        } else {
          render();
        }
      } else if (action === 'set-style') {
        state.chartStyle = btn.getAttribute('data-style') === 'south' ? 'south' : 'north';
        render();
      } else if (action === 'select-md') {
        state.selectedMdIdx = Number(btn.getAttribute('data-idx') || 0);
        state.selectedAdIdx = 0;
        render();
      } else if (action === 'select-ad') {
        state.selectedAdIdx = Number(btn.getAttribute('data-idx') || 0);
        render();
      } else if (action === 'gochar-step') {
        var dm = Number(btn.getAttribute('data-dm') || 0);
        var dd = Number(btn.getAttribute('data-dd') || 0);
        state.gocharDate = shiftDateIso(state.gocharDate, dd, dm);
        refreshGochar();
      } else if (action === 'gochar-today') {
        state.gocharDate = new Date().toISOString().slice(0, 10);
        refreshGochar();
      } else if (action === 'toggle-edit') {
        var domId = btn.getAttribute('data-domain');
        state.editingDomain = (state.editingDomain === domId) ? null : domId;
        render();
      } else if (action === 'copy-faladesh') {
        var txt = buildFaladeshPlainText();
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).catch(function () {});
        }
        state.toast = 'सरल फलादेश क्लिपबोर्ड पर कॉपी हो गया।';
        render();
      } else if (action === 'whatsapp-faladesh') {
        var waTxt = buildFaladeshPlainText();
        var url = 'https://wa.me/?text=' + encodeURIComponent(waTxt);
        if (root && typeof root.open === 'function') {
          try { root.open(url, '_blank'); } catch (_e) {}
        }
        state.toast = 'WhatsApp शेयर लिंक तैयार है।';
        render();
      } else if (action === 'ai-kundli-qa') {
        if (root && root.TsjGeminiAi && typeof root.TsjGeminiAi.openAiAssistantModal === 'function') {
          root.TsjGeminiAi.openAiAssistantModal({
            mode: 'kundli_qa',
            chart: currentCtx && (currentCtx.record || currentCtx.chart),
            defaultPrompt: 'इस कुंडली में करियर, विवाह और आगामी 1 वर्ष के मुख्य योग व उपाय बताएँ।'
          });
        }
        return;
      }
      if (action === 'pdf-faladesh') {
        handlePdfFaladesh();
      } else if (action === 'open-whatsapp-card') {
        var waMod = root && root.TsjWhatsappCard;
        if (waMod && typeof waMod.openFaladeshCardModal === 'function') {
          waMod.openFaladeshCardModal({
            rec: (currentCtx && (currentCtx.activeChartRecord || currentCtx.rec)) || null,
            chart: extractChart(currentCtx),
            api: (currentCtx && currentCtx.api) || (root && root.astroAPI) || null,
            toast: (currentCtx && typeof currentCtx.toast === 'function')
              ? currentCtx.toast
              : function (msg) { state.toast = safeStr(msg, ''); render(); }
          });
        } else {
          state.toast = 'WhatsApp कार्ड मॉड्यूल उपलब्ध नहीं है।';
          render();
        }
      } else if (action === 'open-upay') {
        var upayFn = (currentCtx && currentCtx.onOpenUpay) || options.onOpenUpay;
        if (typeof upayFn === 'function') {
          upayFn(currentCtx);
        } else {
          state.toast = '21-दिन उपाय व्यू उपलब्ध नहीं है।';
          render();
        }
      } else if (action === 'open-lalkitab') {
        var lkFn = (currentCtx && currentCtx.onOpenLalKitab) || options.onOpenLalKitab;
        if (typeof lkFn === 'function') {
          lkFn(currentCtx);
        } else {
          state.toast = 'लाल किताब व्यू उपलब्ध नहीं है।';
          render();
        }
      } else if (action === 'switch-advanced') {
        var fn = (currentCtx && currentCtx.onSwitchToAdvanced) || options.onSwitchToAdvanced;
        if (typeof fn === 'function') {
          fn(currentCtx);
        } else {
          state.toast = 'एडवांस्ड पराशर व्यू स्विच कॉलबैक उपलब्ध नहीं है।';
          render();
        }
      }
    }

    function handleChange(ev) {
      var inp = ev.target && ev.target.closest ? ev.target.closest('[data-sk-input]') : null;
      if (!inp || !container.contains(inp)) return;
      var kind = inp.getAttribute('data-sk-input');
      if (kind === 'gochar-date' && inp.value) {
        state.gocharDate = inp.value;
        refreshGochar();
      }
    }

    function handleInput(ev) {
      var inp = ev.target && ev.target.closest ? ev.target.closest('[data-sk-input]') : null;
      if (!inp || !container.contains(inp)) return;
      var kind = inp.getAttribute('data-sk-input');
      if (kind === 'domain-text') {
        var domId = inp.getAttribute('data-domain');
        if (domId) state.faladeshEdits[domId] = inp.value;
      }
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('change', handleChange);
    container.addEventListener('input', handleInput);

    function destroy() {
      mounted = false;
      container.removeEventListener('click', handleClick);
      container.removeEventListener('change', handleChange);
      container.removeEventListener('input', handleInput);
      if (container.__tsjSimpleKundliCleanup === destroy) {
        delete container.__tsjSimpleKundliCleanup;
      }
    }
    container.__tsjSimpleKundliCleanup = destroy;

    render();
    refreshTodayGochar();
    if (state.activeTab === 'gochar' && !state.gocharChart) {
      refreshGochar();
    }
    return {
      destroy: destroy,
      getState: function () { return Object.assign({}, state); },
      updateContext: function (nextCtx) {
        currentCtx = nextCtx || {};
        state.gocharChart = null;
        state.selectedMdIdx = null;
        state.selectedAdIdx = null;
        state.editingDomain = null;
        state.faladeshEdits = {};
        state.toast = '';
        refreshTodayGochar();
        if (state.activeTab === 'gochar') {
          refreshGochar();
        } else {
          render();
        }
      }
    };
  }

  return {
    VERSION: VERSION,
    SIMPLE_TABS: SIMPLE_TABS,
    getSimpleKundliStyles: getSimpleKundliStyles,
    renderSimpleKundliHtml: renderSimpleKundliHtml,
    mountSimpleKundliView: mountSimpleKundliView
  };
}));
