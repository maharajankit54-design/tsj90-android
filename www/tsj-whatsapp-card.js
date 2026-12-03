/**
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * 1-Tap WhatsApp Faladesh Card & 9:16 Daily Panchang Status / Story Card
 * UMD Module: window.TsjWhatsappCard & module.exports
 * 100% CSP-safe: ZERO inline onclick=/onchange=/oninput= handlers.
 */
(function (root, factory) {
  'use strict';
  var exported = factory(root);
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = exported;
  }
  if (root && typeof root === 'object') {
    root.TsjWhatsappCard = exported;
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (global) {
  'use strict';

  var STYLE_ID = 'tsj-whatsapp-card-styles';
  var MODAL_ID = 'tsj-whatsapp-card-modal';
  var LOGO_PATH = './assets/tekri-sarkar-logo.png';
  var BRANDING_KEY_PRIMARY = 'tsj90_branding_v1';
  var BRANDING_KEY_FALLBACK = 'tsj90_report_branding_v1';

  var _cachedLogoImg = null;
  var _logoLoadPromise = null;

  var THEMES = {
    saffron: {
      id: 'saffron',
      label: 'टेकरी सरकार भगवा',
      bgTop: '#4a1406',
      bgMid: '#8a2be2',
      bgGradient: ['#5c1707', '#9a3412', '#c2410c'],
      cardBg: '#fff8ee',
      cardBorder: '#d97706',
      headerBg: '#7c2d12',
      headerText: '#fef3c7',
      accent: '#ea580c',
      accentSoft: '#ffedd5',
      titleColor: '#7c2d12',
      textColor: '#291709',
      mutedColor: '#6b4423',
      chartStroke: '#b45309',
      chartFill: '#fffdf7',
      footerBg: '#431407',
      footerText: '#fde68a',
      badgeBg: '#fef3c7',
      badgeText: '#9a3412'
    },
    gold: {
      id: 'gold',
      label: 'रॉयल गोल्ड',
      bgGradient: ['#0f172a', '#1e1b4b', '#312e81'],
      cardBg: '#111827',
      cardBorder: '#eab308',
      headerBg: '#1e1b4b',
      headerText: '#fde047',
      accent: '#facc15',
      accentSoft: '#1f2937',
      titleColor: '#fde047',
      textColor: '#f8fafc',
      mutedColor: '#cbd5e1',
      chartStroke: '#eab308',
      chartFill: '#0f172a',
      footerBg: '#090d16',
      footerText: '#fde047',
      badgeBg: '#312e81',
      badgeText: '#fef08a'
    },
    classic: {
      id: 'classic',
      label: 'क्लासिक सफेद',
      bgGradient: ['#f8fafc', '#f1f5f9', '#e2e8f0'],
      cardBg: '#ffffff',
      cardBorder: '#b45309',
      headerBg: '#9a3412',
      headerText: '#ffffff',
      accent: '#b45309',
      accentSoft: '#fef3c7',
      titleColor: '#7c2d12',
      textColor: '#1e293b',
      mutedColor: '#475569',
      chartStroke: '#9a3412',
      chartFill: '#fffdf9',
      footerBg: '#f8fafc',
      footerText: '#7c2d12',
      badgeBg: '#ffedd5',
      badgeText: '#9a3412'
    }
  };

  var SIGN_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'
  ];

  var PLANET_SHORT = {
    Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के'
  };

  var PLANET_COLORS = {
    Su: '#c2410c', Mo: '#1d4ed8', Ma: '#dc2626', Me: '#15803d',
    Ju: '#b45309', Ve: '#7e22ce', Sa: '#334155', Ra: '#475569', Ke: '#78350f'
  };

  var PLANET_ORDER = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  var DEFAULT_CITIES = [
    { name: 'गुना (Guna)', lat: 24.647, lon: 77.311, tz: 5.5 },
    { name: 'उज्जैन (Ujjain)', lat: 23.1765, lon: 75.7885, tz: 5.5 },
    { name: 'भोपाल (Bhopal)', lat: 23.2599, lon: 77.4126, tz: 5.5 },
    { name: 'इंदौर (Indore)', lat: 22.7196, lon: 75.8577, tz: 5.5 },
    { name: 'नई दिल्ली (New Delhi)', lat: 28.6139, lon: 77.209, tz: 5.5 },
    { name: 'वाराणसी (Varanasi)', lat: 25.3176, lon: 82.9739, tz: 5.5 },
    { name: 'मुंबई (Mumbai)', lat: 19.076, lon: 72.8777, tz: 5.5 },
    { name: 'जयपुर (Jaipur)', lat: 26.9124, lon: 75.7873, tz: 5.5 }
  ];

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeStr(v, fallback) {
    if (v === undefined || v === null) return fallback || '';
    var s = String(v).trim();
    if (!s || s === 'undefined' || s === 'null' || s === 'NaN') return fallback || '';
    return s;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatDateYmd(d) {
    var dt = d instanceof Date && !isNaN(d.getTime()) ? d : new Date();
    return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }

  function formatDateHi(isoStr) {
    if (!isoStr) return '—';
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr).slice(0, 12);
    var months = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function showToast(msg) {
    if (typeof document === 'undefined') return;
    var existing = document.getElementById('tsj-wc-toast');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    var el = document.createElement('div');
    el.id = 'tsj-wc-toast';
    el.textContent = msg;
    el.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#1e1b4b;color:#fef3c7;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:700;z-index:100002;box-shadow:0 8px 24px rgba(0,0,0,0.28);border:1px solid #f59e0b;max-width:90vw;text-align:center;';
    document.body.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2800);
  }

  function loadBranding() {
    var raw = null;
    try {
      if (typeof localStorage !== 'undefined') {
        raw = localStorage.getItem(BRANDING_KEY_PRIMARY) || localStorage.getItem(BRANDING_KEY_FALLBACK);
      }
    } catch (_e) {}
    var parsed = {};
    if (raw) {
      try { parsed = JSON.parse(raw) || {}; } catch (_e2) { parsed = {}; }
    }
    return {
      title: safeStr(parsed.brandTitle || parsed.studioName || parsed.centerName || parsed.brandName || parsed.firmName || parsed.title, 'टेकरी सरकार ज्योतिष'),
      sub: safeStr(parsed.brandSub || parsed.astrologerName || parsed.panditName || parsed.tagline || parsed.subtitle, 'पं. अंकित शर्मा · वैदिक ज्योतिष एवं वास्तु'),
      phone: safeStr(parsed.brandPhone || parsed.phone || parsed.mobile || parsed.whatsapp, '+91 98260 00000'),
      address: safeStr(parsed.brandAddress || parsed.address || parsed.city || parsed.location, 'गुना (म.प्र.)'),
      note: safeStr(parsed.customNote || parsed.footerNote || parsed.note, 'शुभम् भवतु · सटीक वैदिक परामर्श')
    };
  }

  function loadLogoImage() {
    if (_cachedLogoImg && _cachedLogoImg.complete && _cachedLogoImg.naturalWidth > 0) {
      return Promise.resolve(_cachedLogoImg);
    }
    if (typeof Image === 'undefined') return Promise.resolve(null);
    if (_logoLoadPromise) return _logoLoadPromise;
    _logoLoadPromise = new Promise(function (resolve) {
      try {
        var img = new Image();
        img.onload = function () {
          _cachedLogoImg = img;
          resolve(img);
        };
        img.onerror = function () {
          resolve(null);
        };
        img.src = LOGO_PATH;
      } catch (_e) {
        resolve(null);
      }
    });
    return _logoLoadPromise;
  }

  if (typeof global !== 'undefined' && typeof Image !== 'undefined') {
    loadLogoImage();
  }

  /* ------------------------------------------------------------------------
   * Data Extraction Helpers (Faladesh Card & Panchang Status)
   * ------------------------------------------------------------------------ */
  var PLANET_ALIASES = {
    su: 'Su', sun: 'Su', surya: 'Su',
    mo: 'Mo', moon: 'Mo', chandra: 'Mo',
    ma: 'Ma', mars: 'Ma', mangal: 'Ma',
    me: 'Me', mercury: 'Me', budh: 'Me', budha: 'Me',
    ju: 'Ju', jup: 'Ju', jupiter: 'Ju', guru: 'Ju', brihaspati: 'Ju',
    ve: 'Ve', venus: 'Ve', shukra: 'Ve',
    sa: 'Sa', sat: 'Sa', saturn: 'Sa', shani: 'Sa',
    ra: 'Ra', rahu: 'Ra',
    ke: 'Ke', ketu: 'Ke'
  };

  function canonicalPlanetCode(raw) {
    if (!raw) return '';
    var key = String(raw).trim().toLowerCase();
    return PLANET_ALIASES[key] || '';
  }

  function normalizePlanetsMap(planets) {
    if (!planets) return {};
    var map = {};
    if (Array.isArray(planets)) {
      planets.forEach(function (p) {
        if (!p || typeof p !== 'object') return;
        var code = canonicalPlanetCode(p.code || p.id || p.key || p.planet || p.name);
        if (code) map[code] = p;
      });
      return map;
    }
    if (typeof planets === 'object') {
      Object.keys(planets).forEach(function (k) {
        var val = planets[k];
        if (!val || typeof val !== 'object') return;
        var code = canonicalPlanetCode(k) || canonicalPlanetCode(val.code || val.id || val.planet || val.name);
        if (code) map[code] = val;
      });
    }
    return map;
  }

  function buildHouseBuckets(chart) {
    var c = chart || {};
    var lagnaSign = Number((c.lagna && (c.lagna.signNum || c.lagna.rashiNum)) || c.lagnaSignNum || 1);
    if (!isFinite(lagnaSign) || lagnaSign < 1 || lagnaSign > 12) lagnaSign = 1;
    var planetsMap = normalizePlanetsMap(c.planets);
    var byHouse = {};
    for (var h = 1; h <= 12; h++) byHouse[h] = [];

    PLANET_ORDER.forEach(function (code) {
      var p = planetsMap[code];
      if (!p) return;
      var sNum = Number(p.signNum || p.rashiNum || p.sign || 0);
      if ((!isFinite(sNum) || sNum < 1 || sNum > 12) && isFinite(Number(p.longitude))) {
        sNum = Math.floor((((Number(p.longitude) % 360) + 360) % 360) / 30) + 1;
      }
      if (!isFinite(sNum) || sNum < 1 || sNum > 12) sNum = 1;
      var hNum = Number(p.houseNumber || p.house || (((sNum - lagnaSign + 12) % 12) + 1));
      if (!isFinite(hNum) || hNum < 1 || hNum > 12) hNum = 1;
      var isRetro = !!(p.retrograde || p.isRetrograde || p.retro);
      var label = (PLANET_SHORT[code] || code) + (isRetro ? '(व)' : '');
      byHouse[hNum].push({
        code: code,
        label: label,
        color: PLANET_COLORS[code] || '#1e293b'
      });
    });

    return { lagnaSign: lagnaSign, byHouse: byHouse };
  }

  function extractFaladeshSpec(ctx) {
    var c = ctx || {};
    var rec = c.rec || c.activeChartRecord || (global.TSJ_STATE && global.TSJ_STATE.activeChartRecord) || {};
    var chart = c.chart || rec.chart || rec.chart_json || {};
    var meta = chart.meta || {};
    var av = chart.avakhada || {};
    var planets = normalizePlanetsMap(chart.planets);
    var moon = planets.Mo || {};
    var lagna = chart.lagna || {};

    var name = safeStr(c.clientName || rec.display_name || rec.name || meta.name, 'जातक कुंडली');
    var dob = safeStr(c.dob || rec.birth_date || rec.birthDate || meta.birthDate, formatDateYmd(new Date()));
    var time = safeStr(c.time || rec.birth_time || rec.birthTime || meta.birthTime, '06:30');
    var place = safeStr(c.place || rec.birth_place || rec.place || meta.birthPlace || meta.place, 'गुना, म.प्र.');

    var lagnaLabel = safeStr(lagna.signHi || lagna.nameHi || SIGN_HI[lagna.signNum || lagna.rashiNum], 'मेष');
    var avRashiRaw = (av.rashi && typeof av.rashi === 'object')
      ? (av.rashi.signHi || av.rashi.nameHi || SIGN_HI[av.rashi.signNum] || av.rashi.name)
      : av.rashi;
    var rashiLabel = safeStr(avRashiRaw || moon.signHi || SIGN_HI[moon.signNum || moon.rashiNum], 'वृषभ');
    var avNakRaw = (av.nakshatra && typeof av.nakshatra === 'object')
      ? (av.nakshatra.nameHi || av.nakshatra.nakshatraHi || av.nakshatra.name)
      : av.nakshatra;
    var nakLabel = safeStr(
      moon.nakshatraHi ? (moon.nakshatraHi + (moon.pada ? ' (' + moon.pada + ')' : '')) : avNakRaw,
      'रोहिणी'
    );

    // Dasha extraction
    var dashaStr = safeStr(c.dasha, '');
    if (!dashaStr) {
      var vd = chart.vimshottari || chart.dasha || {};
      var curMd = vd.currentMahadasha || vd.mahadasha || (vd.current && vd.current.md);
      var curAd = vd.currentAntardasha || vd.antardasha || (vd.current && vd.current.ad);
      if (curMd || curAd) {
        var mdName = typeof curMd === 'object' ? (curMd.planetHi || curMd.lordHi || curMd.planet || curMd.name) : curMd;
        var adName = typeof curAd === 'object' ? (curAd.planetHi || curAd.lordHi || curAd.planet || curAd.name) : curAd;
        dashaStr = safeStr(mdName, 'गुरु') + ' महादशा / ' + safeStr(adName, 'शनि') + ' अंतर्दशा';
      } else {
        dashaStr = 'गुरु महादशा / शनि अंतर्दशा';
      }
    }

    // Yogas / Doshas
    var yogas = Array.isArray(c.yogas) ? c.yogas.slice(0, 3) : [];
    if (!yogas.length && Array.isArray(chart.yogas)) {
      yogas = chart.yogas.slice(0, 3).map(function (y) {
        return typeof y === 'string' ? y : safeStr(y.nameHi || y.name || y.title, '');
      }).filter(Boolean);
    }
    if (!yogas.length) {
      yogas = ['गजकेसरी योग (सकारात्मक)', 'बुधादित्य योग (बुद्धि एवं वाणी)', 'मंगल / शनि दृष्टि विचारणीय'];
    }

    // Remedies
    var remedies = Array.isArray(c.remedies) ? c.remedies.slice(0, 3) : [];
    if (!remedies.length && Array.isArray(chart.remedies)) {
      remedies = chart.remedies.slice(0, 3).map(function (r) {
        return typeof r === 'string' ? r : safeStr(r.titleHi || r.title || r.text, '');
      }).filter(Boolean);
    }
    if (!remedies.length) {
      remedies = [
        'गुरुवार को पीले वस्त्र व चने की दाल का दान करें',
        'नित्य प्रातः सूर्य को तांबे के लोटे से अर्घ्य दें',
        'शनिवार को पीपल के नीचे सरसों के तेल का दीपक जलाएँ'
      ];
    }

    return {
      theme: c.theme || 'saffron',
      name: name,
      dob: dob,
      time: time,
      place: place,
      lagna: lagnaLabel,
      rashi: rashiLabel,
      nakshatra: nakLabel,
      dasha: dashaStr,
      yogas: yogas.slice(0, 3),
      remedies: remedies.slice(0, 3),
      chart: chart,
      branding: c.branding || loadBranding()
    };
  }

  function extractPanchangSpec(ctx, cityObj) {
    var c = ctx || {};
    var city = cityObj || c.city || DEFAULT_CITIES[0];
    var dateStr = c.date || formatDateYmd(new Date());
    var p = c.panchang || null;

    if (!p && global.TSJ_ENGINES && typeof global.TSJ_ENGINES.calculatePanchang === 'function') {
      try {
        p = global.TSJ_ENGINES.calculatePanchang({
          date: dateStr,
          lat: city.lat,
          lon: city.lon,
          tz: city.tz || 5.5
        });
      } catch (_e) { p = null; }
    }

    var aus = (p && p.auspicious) || {};
    var inaus = (p && p.inauspicious) || {};
    var fmtRange = function (r, fb) {
      if (!r) return fb;
      if (typeof r === 'string') return r;
      if (r.start && r.end) return r.start + ' – ' + r.end;
      if (r.from && r.to) return r.from + ' – ' + r.to;
      return fb;
    };

    var dt = new Date(dateStr + 'T12:00:00');
    var vaarList = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
    var fallbackVaar = isNaN(dt.getTime()) ? 'मंगलवार' : vaarList[dt.getDay()];

    return {
      theme: c.theme || 'saffron',
      cityName: safeStr(city.name, 'गुना (Guna)'),
      dateIso: dateStr,
      dateDisplay: formatDateHi(dateStr),
      samvat: safeStr(p && (p.samvatHi || p.vikramSamvat || p.samvat), 'विक्रम संवत् 2083 · मार्गशीर्ष मास'),
      tithi: safeStr(p && (p.tithiHi || (p.tithi && (p.tithi.nameHi || p.tithi.name)) || p.tithi), 'शुक्ल पक्ष द्वितीया'),
      vaar: safeStr(p && (p.vaarHi || p.weekdayHi || p.vaar), fallbackVaar),
      nakshatra: safeStr(p && (p.nakshatraHi || (p.nakshatra && (p.nakshatra.nameHi || p.nakshatra.name)) || p.nakshatra), 'मूल नक्षत्र'),
      abhijit: fmtRange(aus.abhijitMuhurta || (p && p.abhijitMuhurat), '11:48 AM – 12:32 PM'),
      rahuKaal: fmtRange(inaus.rahuKaal || (p && p.rahuKaal), '03:00 PM – 04:22 PM'),
      sunrise: safeStr(p && p.sunrise, '06:46 AM'),
      sunset: safeStr(p && p.sunset, '05:38 PM'),
      branding: c.branding || loadBranding()
    };
  }

  /* ------------------------------------------------------------------------
   * North-Indian Lagna Chart: SVG Preview & Canvas Drawer
   * ------------------------------------------------------------------------ */
  var NORTH_CENTERS = {
    1:  { x: 150, y: 74,  sx: 150, sy: 122 },
    2:  { x: 75,  y: 34,  sx: 75,  sy: 58 },
    3:  { x: 34,  y: 75,  sx: 58,  sy: 75 },
    4:  { x: 74,  y: 150, sx: 122, sy: 150 },
    5:  { x: 34,  y: 225, sx: 58,  sy: 225 },
    6:  { x: 75,  y: 266, sx: 75,  sy: 242 },
    7:  { x: 150, y: 226, sx: 150, sy: 178 },
    8:  { x: 225, y: 266, sx: 225, sy: 242 },
    9:  { x: 266, y: 225, sx: 242, sy: 225 },
    10: { x: 226, y: 150, sx: 178, sy: 150 },
    11: { x: 266, y: 75,  sx: 242, sy: 75 },
    12: { x: 225, y: 34,  sx: 225, sy: 58 }
  };

  function buildNorthChartSvg(chart, themeObj) {
    var th = themeObj || THEMES.saffron;
    var b = buildHouseBuckets(chart);
    var housesHtml = '';
    for (var h = 1; h <= 12; h++) {
      var signNum = ((b.lagnaSign + h - 2) % 12) + 1;
      var c = NORTH_CENTERS[h];
      var items = b.byHouse[h] || [];
      var lines = items.slice(0, 4).map(function (it, idx) {
        var dy = (idx - (Math.min(items.length, 4) - 1) / 2) * 13;
        return '<tspan x="' + c.x + '" dy="' + (idx === 0 ? dy : 13) + '" fill="' + esc(th.id === 'gold' ? '#fde047' : it.color) + '" font-weight="700">' + esc(it.label) + '</tspan>';
      }).join('');
      housesHtml +=
        '<text x="' + c.sx + '" y="' + c.sy + '" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="700" fill="' + esc(th.accent) + '">' + signNum + '</text>' +
        (items.length ? '<text x="' + c.x + '" y="' + c.y + '" text-anchor="middle" dominant-baseline="central" font-size="11.5">' + lines + '</text>' : '');
    }
    return (
      '<svg viewBox="0 0 300 300" style="width:100%;max-width:210px;height:auto;display:block;border-radius:8px;" role="img" aria-label="लग्न कुंडली">' +
        '<rect x="2" y="2" width="296" height="296" fill="' + esc(th.chartFill) + '" stroke="' + esc(th.chartStroke) + '" stroke-width="2.5"></rect>' +
        '<line x1="2" y1="2" x2="298" y2="298" stroke="' + esc(th.chartStroke) + '" stroke-width="1.4"></line>' +
        '<line x1="298" y1="2" x2="2" y2="298" stroke="' + esc(th.chartStroke) + '" stroke-width="1.4"></line>' +
        '<polygon points="150,2 298,150 150,298 2,150" fill="none" stroke="' + esc(th.chartStroke) + '" stroke-width="1.6"></polygon>' +
        housesHtml +
      '</svg>'
    );
  }

  function drawNorthChartOnCanvas(ctx2d, chart, x, y, size, th) {
    var b = buildHouseBuckets(chart);
    var scale = size / 300;

    ctx2d.save();
    ctx2d.translate(x, y);

    // Background & outer box
    ctx2d.fillStyle = th.chartFill;
    ctx2d.strokeStyle = th.chartStroke;
    ctx2d.lineWidth = 2.4;
    ctx2d.fillRect(0, 0, size, size);
    ctx2d.strokeRect(1, 1, size - 2, size - 2);

    // Diagonals
    ctx2d.lineWidth = 1.4;
    ctx2d.beginPath();
    ctx2d.moveTo(0, 0);
    ctx2d.lineTo(size, size);
    ctx2d.moveTo(size, 0);
    ctx2d.lineTo(0, size);
    ctx2d.stroke();

    // Inner diamond
    ctx2d.beginPath();
    ctx2d.moveTo(size / 2, 0);
    ctx2d.lineTo(size, size / 2);
    ctx2d.lineTo(size / 2, size);
    ctx2d.lineTo(0, size / 2);
    ctx2d.closePath();
    ctx2d.stroke();

    ctx2d.textAlign = 'center';
    ctx2d.textBaseline = 'middle';

    for (var h = 1; h <= 12; h++) {
      var signNum = ((b.lagnaSign + h - 2) % 12) + 1;
      var c = NORTH_CENTERS[h];
      ctx2d.font = 'bold ' + Math.round(11 * scale) + 'px sans-serif';
      ctx2d.fillStyle = th.accent;
      ctx2d.fillText(String(signNum), c.sx * scale, c.sy * scale);

      var items = b.byHouse[h] || [];
      if (items.length) {
        var maxItems = Math.min(items.length, 4);
        var lineH = 13 * scale;
        var startY = c.y * scale - ((maxItems - 1) * lineH) / 2;
        ctx2d.font = 'bold ' + Math.round(11.5 * scale) + 'px sans-serif';
        for (var i = 0; i < maxItems; i++) {
          ctx2d.fillStyle = th.id === 'gold' ? '#fde047' : items[i].color;
          ctx2d.fillText(items[i].label, c.x * scale, startY + i * lineH);
        }
      }
    }
    ctx2d.restore();
  }

  /* ------------------------------------------------------------------------
   * Canvas Helpers: Rounded Rect & Word-Wrap
   * ------------------------------------------------------------------------ */
  function roundRect(ctx2d, x, y, w, h, r) {
    var rad = Math.min(r || 12, w / 2, h / 2);
    ctx2d.beginPath();
    ctx2d.moveTo(x + rad, y);
    ctx2d.lineTo(x + w - rad, y);
    ctx2d.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx2d.lineTo(x + w, y + h - rad);
    ctx2d.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx2d.lineTo(x + rad, y + h);
    ctx2d.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx2d.lineTo(x, y + rad);
    ctx2d.quadraticCurveTo(x, y, x + rad, y);
    ctx2d.closePath();
  }

  function wrapTextLines(ctx2d, text, maxWidth, maxLines) {
    var words = String(text || '').split(/\s+/);
    var lines = [];
    var current = '';
    for (var i = 0; i < words.length; i++) {
      var test = current ? current + ' ' + words[i] : words[i];
      if (ctx2d.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
        if (maxLines && lines.length >= maxLines) break;
      } else {
        current = test;
      }
    }
    if (current && (!maxLines || lines.length < maxLines)) {
      lines.push(current);
    }
    return lines;
  }

  function drawLogoOrOm(ctx2d, x, y, size, th) {
    ctx2d.save();
    roundRect(ctx2d, x, y, size, size, size / 2);
    ctx2d.fillStyle = '#ffffff';
    ctx2d.fill();
    ctx2d.lineWidth = 2.5;
    ctx2d.strokeStyle = th.cardBorder;
    ctx2d.stroke();

    if (_cachedLogoImg && _cachedLogoImg.complete && _cachedLogoImg.naturalWidth > 0) {
      ctx2d.beginPath();
      ctx2d.arc(x + size / 2, y + size / 2, size / 2 - 3, 0, Math.PI * 2);
      ctx2d.clip();
      ctx2d.drawImage(_cachedLogoImg, x + 3, y + 3, size - 6, size - 6);
    } else {
      ctx2d.fillStyle = '#c2410c';
      ctx2d.font = 'bold ' + Math.round(size * 0.52) + 'px serif';
      ctx2d.textAlign = 'center';
      ctx2d.textBaseline = 'middle';
      ctx2d.fillText('ॐ', x + size / 2, y + size / 2 + 2);
    }
    ctx2d.restore();
  }

  /* ------------------------------------------------------------------------
   * Public Canvas Renderer 1: renderFaladeshCardCanvas(spec)
   * ------------------------------------------------------------------------ */
  function renderFaladeshCardCanvas(specInput) {
    var spec = extractFaladeshSpec(specInput || {});
    var th = THEMES[spec.theme] || THEMES.saffron;
    var W = (specInput && specInput.width) || 900;
    var H = (specInput && specInput.height) || 1060;

    if (typeof document === 'undefined') {
      return { width: W, height: H, spec: spec, theme: th };
    }

    var canvas = (specInput && specInput.canvas) || document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx2d = canvas.getContext('2d');

    function paint() {
      // Outer gradient backdrop
      var grad = ctx2d.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, th.bgGradient[0]);
      grad.addColorStop(0.5, th.bgGradient[1]);
      grad.addColorStop(1, th.bgGradient[2]);
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(0, 0, W, H);

      // Inner card container
      var pad = 26;
      roundRect(ctx2d, pad, pad, W - pad * 2, H - pad * 2, 24);
      ctx2d.fillStyle = th.cardBg;
      ctx2d.fill();
      ctx2d.lineWidth = 3;
      ctx2d.strokeStyle = th.cardBorder;
      ctx2d.stroke();

      // Header Banner
      var hH = 114;
      ctx2d.save();
      roundRect(ctx2d, pad + 2, pad + 2, W - pad * 2 - 4, hH, 20);
      ctx2d.fillStyle = th.headerBg;
      ctx2d.fill();
      ctx2d.restore();

      drawLogoOrOm(ctx2d, pad + 24, pad + 20, 74, th);

      ctx2d.textAlign = 'left';
      ctx2d.fillStyle = th.headerText;
      ctx2d.font = 'bold 29px sans-serif';
      ctx2d.fillText('टेकरी सरकार ज्योतिष · फलादेश कार्ड', pad + 116, pad + 52);

      ctx2d.font = '600 17px sans-serif';
      ctx2d.fillStyle = th.headerText;
      ctx2d.fillText(spec.branding.sub, pad + 116, pad + 84);

      // Client Strip
      var yCur = pad + hH + 22;
      roundRect(ctx2d, pad + 20, yCur, W - pad * 2 - 40, 108, 16);
      ctx2d.fillStyle = th.accentSoft;
      ctx2d.fill();
      ctx2d.lineWidth = 1.5;
      ctx2d.strokeStyle = th.cardBorder;
      ctx2d.stroke();

      ctx2d.fillStyle = th.titleColor;
      ctx2d.font = 'bold 26px sans-serif';
      ctx2d.fillText('🙏 ' + spec.name, pad + 38, yCur + 38);

      ctx2d.fillStyle = th.textColor;
      ctx2d.font = '600 17px sans-serif';
      ctx2d.fillText(
        'जन्म: ' + spec.dob + '  |  समय: ' + spec.time + '  |  स्थान: ' + spec.place,
        pad + 38,
        yCur + 72
      );

      ctx2d.fillStyle = th.accent;
      ctx2d.font = 'bold 17px sans-serif';
      ctx2d.fillText(
        'लग्न: ' + spec.lagna + '   •   राशि: ' + spec.rashi + '   •   नक्षत्र: ' + spec.nakshatra,
        pad + 38,
        yCur + 97
      );

      // Middle 2-column area: Left North-Indian Chart, Right Dasha + Yogas
      yCur += 128;
      var chartSize = 270;
      var chartX = pad + 22;
      drawNorthChartOnCanvas(ctx2d, spec.chart, chartX, yCur, chartSize, th);

      ctx2d.fillStyle = th.mutedColor;
      ctx2d.font = 'bold 14px sans-serif';
      ctx2d.textAlign = 'center';
      ctx2d.fillText('उत्तर भारतीय लग्न कुंडली', chartX + chartSize / 2, yCur + chartSize + 20);

      // Right Column: Dasha + Top 3 Yoga/Dosha
      var rx = chartX + chartSize + 24;
      var rw = W - pad - 22 - rx;

      // Dasha Box
      roundRect(ctx2d, rx, yCur, rw, 78, 14);
      ctx2d.fillStyle = th.badgeBg;
      ctx2d.fill();
      ctx2d.strokeStyle = th.cardBorder;
      ctx2d.lineWidth = 1.2;
      ctx2d.stroke();

      ctx2d.textAlign = 'left';
      ctx2d.fillStyle = th.badgeText;
      ctx2d.font = 'bold 15px sans-serif';
      ctx2d.fillText('⏳ वर्तमान दशा (महादशा / अंतर्दशा)', rx + 14, yCur + 26);

      ctx2d.fillStyle = th.textColor;
      ctx2d.font = 'bold 19px sans-serif';
      var dashaLines = wrapTextLines(ctx2d, spec.dasha, rw - 28, 2);
      dashaLines.forEach(function (ln, idx) {
        ctx2d.fillText(ln, rx + 14, yCur + 52 + idx * 22);
      });

      // Top 3 Yoga / Dosha Box
      var yY = yCur + 94;
      roundRect(ctx2d, rx, yY, rw, 196, 14);
      ctx2d.fillStyle = th.accentSoft;
      ctx2d.fill();
      ctx2d.strokeStyle = th.cardBorder;
      ctx2d.stroke();

      ctx2d.fillStyle = th.titleColor;
      ctx2d.font = 'bold 17px sans-serif';
      ctx2d.fillText('✨ प्रमुख योग एवं दोष (Top 3)', rx + 14, yY + 28);

      ctx2d.fillStyle = th.textColor;
      ctx2d.font = '600 16px sans-serif';
      var yyPos = yY + 56;
      spec.yogas.forEach(function (yg, i) {
        var yLines = wrapTextLines(ctx2d, (i + 1) + '. ' + yg, rw - 28, 2);
        yLines.forEach(function (ln) {
          ctx2d.fillText(ln, rx + 14, yyPos);
          yyPos += 21;
        });
        yyPos += 6;
      });

      // Remedies Box (Full Width)
      yCur += chartSize + 40;
      roundRect(ctx2d, pad + 20, yCur, W - pad * 2 - 40, 210, 16);
      ctx2d.fillStyle = th.accentSoft;
      ctx2d.fill();
      ctx2d.strokeStyle = th.cardBorder;
      ctx2d.lineWidth = 1.5;
      ctx2d.stroke();

      ctx2d.fillStyle = th.titleColor;
      ctx2d.font = 'bold 20px sans-serif';
      ctx2d.fillText('🪔 विशेष वैदिक उपाय (Top 3 Remedies)', pad + 38, yCur + 34);

      ctx2d.fillStyle = th.textColor;
      ctx2d.font = '600 17px sans-serif';
      var rY = yCur + 68;
      spec.remedies.forEach(function (rem, idx) {
        var rLines = wrapTextLines(ctx2d, '• ' + rem, W - pad * 2 - 76, 2);
        rLines.forEach(function (ln) {
          ctx2d.fillText(ln, pad + 38, rY);
          rY += 23;
        });
        if (idx < 2) rY += 8;
      });

      // Custom Branding Footer
      var fH = 88;
      var fY = H - pad - fH - 2;
      roundRect(ctx2d, pad + 2, fY, W - pad * 2 - 4, fH, 18);
      ctx2d.fillStyle = th.footerBg;
      ctx2d.fill();

      ctx2d.fillStyle = th.footerText;
      ctx2d.textAlign = 'left';
      ctx2d.font = 'bold 19px sans-serif';
      ctx2d.fillText(spec.branding.title + '  |  📞 ' + spec.branding.phone, pad + 24, fY + 34);

      ctx2d.font = '500 15px sans-serif';
      ctx2d.fillText('📍 ' + spec.branding.address + '   ·   ' + spec.branding.note, pad + 24, fY + 64);
    }

    paint();
    if (!_cachedLogoImg && typeof Image !== 'undefined') {
      loadLogoImage().then(function (img) {
        if (img) {
          paint();
          if (specInput && typeof specInput.onRedraw === 'function') {
            specInput.onRedraw(canvas);
          }
        }
      });
    }
    return canvas;
  }

  /* ------------------------------------------------------------------------
   * Public Canvas Renderer 2: renderPanchangStatusCanvas(spec) (9:16 720x1280)
   * ------------------------------------------------------------------------ */
  function renderPanchangStatusCanvas(specInput) {
    var spec = extractPanchangSpec(specInput || {});
    var th = THEMES[spec.theme] || THEMES.saffron;
    var W = (specInput && specInput.width) || 720;
    var H = (specInput && specInput.height) || 1280;

    if (typeof document === 'undefined') {
      return { width: W, height: H, spec: spec, theme: th };
    }

    var canvas = (specInput && specInput.canvas) || document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx2d = canvas.getContext('2d');

    function paint() {
      var grad = ctx2d.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, th.bgGradient[0]);
      grad.addColorStop(0.5, th.bgGradient[1]);
      grad.addColorStop(1, th.bgGradient[2]);
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(0, 0, W, H);

      var pad = 28;
      roundRect(ctx2d, pad, pad, W - pad * 2, H - pad * 2, 28);
      ctx2d.fillStyle = th.cardBg;
      ctx2d.fill();
      ctx2d.lineWidth = 3.5;
      ctx2d.strokeStyle = th.cardBorder;
      ctx2d.stroke();

      // Top Header
      roundRect(ctx2d, pad + 2, pad + 2, W - pad * 2 - 4, 178, 24);
      ctx2d.fillStyle = th.headerBg;
      ctx2d.fill();

      drawLogoOrOm(ctx2d, W / 2 - 42, pad + 18, 84, th);

      ctx2d.textAlign = 'center';
      ctx2d.fillStyle = th.headerText;
      ctx2d.font = 'bold 28px sans-serif';
      ctx2d.fillText('दैनिक पंचांग एवं मुहूर्त', W / 2, pad + 132);

      ctx2d.font = '600 17px sans-serif';
      ctx2d.fillText('टेकरी सरकार ज्योतिष · ' + spec.cityName, W / 2, pad + 162);

      // Date & Samvat Pill
      var yCur = pad + 202;
      roundRect(ctx2d, pad + 24, yCur, W - pad * 2 - 48, 108, 18);
      ctx2d.fillStyle = th.accentSoft;
      ctx2d.fill();
      ctx2d.strokeStyle = th.cardBorder;
      ctx2d.lineWidth = 1.6;
      ctx2d.stroke();

      ctx2d.fillStyle = th.titleColor;
      ctx2d.font = 'bold 28px sans-serif';
      ctx2d.fillText('📅 ' + spec.dateDisplay + ' (' + spec.vaar + ')', W / 2, yCur + 44);

      ctx2d.fillStyle = th.accent;
      ctx2d.font = 'bold 18px sans-serif';
      ctx2d.fillText(spec.samvat, W / 2, yCur + 82);

      // Panchang Rows
      yCur += 132;
      var rows = [
        { icon: '🌙', label: 'तिथि (Tithi)', val: spec.tithi },
        { icon: '⭐', label: 'नक्षत्र (Nakshatra)', val: spec.nakshatra },
        { icon: '✨', label: 'अभिजित मुहूर्त (शुभ)', val: spec.abhijit },
        { icon: '⚠️', label: 'राहुकाल (त्याज्य)', val: spec.rahuKaal },
        { icon: '🌅', label: 'सूर्योदय / सूर्यास्त', val: spec.sunrise + '  |  ' + spec.sunset }
      ];

      rows.forEach(function (row) {
        roundRect(ctx2d, pad + 24, yCur, W - pad * 2 - 48, 114, 16);
        ctx2d.fillStyle = th.badgeBg;
        ctx2d.fill();
        ctx2d.strokeStyle = th.cardBorder;
        ctx2d.lineWidth = 1.3;
        ctx2d.stroke();

        ctx2d.textAlign = 'left';
        ctx2d.fillStyle = th.mutedColor;
        ctx2d.font = 'bold 17px sans-serif';
        ctx2d.fillText(row.icon + '  ' + row.label, pad + 46, yCur + 38);

        ctx2d.fillStyle = th.textColor;
        ctx2d.font = 'bold 24px sans-serif';
        var lines = wrapTextLines(ctx2d, row.val, W - pad * 2 - 92, 1);
        ctx2d.fillText(lines[0] || row.val, pad + 46, yCur + 82);

        yCur += 132;
      });

      // Inspirational / Branding Note
      yCur += 10;
      ctx2d.textAlign = 'center';
      ctx2d.fillStyle = th.accent;
      ctx2d.font = 'bold 18px sans-serif';
      ctx2d.fillText('🙏 ' + spec.branding.note, W / 2, yCur + 24);

      // Footer
      var fH = 112;
      var fY = H - pad - fH - 2;
      roundRect(ctx2d, pad + 2, fY, W - pad * 2 - 4, fH, 22);
      ctx2d.fillStyle = th.footerBg;
      ctx2d.fill();

      ctx2d.fillStyle = th.footerText;
      ctx2d.font = 'bold 22px sans-serif';
      ctx2d.fillText(spec.branding.title, W / 2, fY + 38);

      ctx2d.font = '600 18px sans-serif';
      ctx2d.fillText('📞 ' + spec.branding.phone + '  ·  📍 ' + spec.branding.address, W / 2, fY + 78);
    }

    paint();
    if (!_cachedLogoImg && typeof Image !== 'undefined') {
      loadLogoImage().then(function (img) {
        if (img) {
          paint();
          if (specInput && typeof specInput.onRedraw === 'function') {
            specInput.onRedraw(canvas);
          }
        }
      });
    }
    return canvas;
  }

  /* ------------------------------------------------------------------------
   * Save / Share PNG & WhatsApp Text Helpers
   * ------------------------------------------------------------------------ */
  function canvasToPngBlob(canvas) {
    return new Promise(function (resolve) {
      if (!canvas || typeof canvas.toBlob !== 'function') return resolve(null);
      canvas.toBlob(function (blob) { resolve(blob); }, 'image/png', 1.0);
    });
  }

  function arrayBufferToBase64(buf) {
    var bytes = new Uint8Array(buf);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  async function saveOrShareCanvasPng(canvas, fileName, title) {
    if (!canvas) return { ok: false, error: 'Canvas unavailable' };
    var blob = await canvasToPngBlob(canvas);
    if (!blob) return { ok: false, error: 'PNG conversion failed' };

    // 1. Capacitor Native Android Filesystem + Share
    var cap = global.Capacitor;
    var plugins = cap && cap.Plugins;
    if (plugins && plugins.Filesystem && typeof plugins.Filesystem.writeFile === 'function') {
      try {
        var ab = await blob.arrayBuffer();
        var b64 = arrayBufferToBase64(ab);
        var dirDocs = (plugins.Filesystem.Directory && plugins.Filesystem.Directory.Documents) || 'DOCUMENTS';
        var dirCache = (plugins.Filesystem.Directory && plugins.Filesystem.Directory.Cache) || 'CACHE';
        var writeRes = null;
        try {
          writeRes = await plugins.Filesystem.writeFile({
            path: fileName,
            data: b64,
            directory: dirDocs,
            recursive: true
          });
        } catch (_docsErr) {
          writeRes = await plugins.Filesystem.writeFile({
            path: fileName,
            data: b64,
            directory: dirCache,
            recursive: true
          });
        }
        if (plugins.Share && typeof plugins.Share.share === 'function') {
          try {
            await plugins.Share.share({
              title: title || fileName,
              text: title || fileName,
              files: writeRes && writeRes.uri ? [writeRes.uri] : undefined,
              dialogTitle: 'PNG कार्ड सेव या शेयर करें'
            });
          } catch (_sErr) {}
        }
        showToast('✅ PNG सेव हो गई: ' + fileName);
        return { ok: true, method: 'capacitor', fileName: fileName, uri: writeRes && writeRes.uri };
      } catch (_capErr) {}
    }

    // 2. Web Share API with File (mobile browsers)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof File === 'function') {
      try {
        var fileObj = new File([blob], fileName, { type: 'image/png' });
        if (!navigator.canShare || navigator.canShare({ files: [fileObj] })) {
          await navigator.share({ title: title || fileName, files: [fileObj] });
          showToast('✅ PNG शेयर की गई');
          return { ok: true, method: 'web-share', fileName: fileName };
        }
      } catch (_wsErr) {}
    }

    // 3. Browser Blob Download
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 300);
      showToast('✅ PNG डाउनलोड हो गई: ' + fileName);
      return { ok: true, method: 'blob-download', fileName: fileName };
    } catch (err) {
      showToast('❌ PNG सेव नहीं हो सकी');
      return { ok: false, error: err && err.message };
    }
  }

  function buildWhatsappFaladeshText(spec) {
    return [
      '🙏 *' + spec.branding.title + '*',
      '_' + spec.branding.sub + '_',
      '',
      '👤 *जातक:* ' + spec.name,
      '📅 *जन्म:* ' + spec.dob + ' | ⏰ ' + spec.time,
      '📍 *स्थान:* ' + spec.place,
      '🌟 *लग्न:* ' + spec.lagna + ' | *राशि:* ' + spec.rashi + ' | *नक्षत्र:* ' + spec.nakshatra,
      '',
      '⏳ *वर्तमान दशा:* ' + spec.dasha,
      '',
      '✨ *प्रमुख योग एवं दोष:*',
      spec.yogas.map(function (y, i) { return (i + 1) + '. ' + y; }).join('\n'),
      '',
      '🪔 *विशेष वैदिक उपाय:*',
      spec.remedies.map(function (r) { return '• ' + r; }).join('\n'),
      '',
      '📞 *परामर्श:* ' + spec.branding.phone + ' (' + spec.branding.address + ')'
    ].join('\n');
  }

  async function copyTextToClipboard(text) {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast('📋 WhatsApp टेक्स्ट कॉपी हो गया!');
        return true;
      }
    } catch (_e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('📋 WhatsApp टेक्स्ट कॉपी हो गया!');
      return true;
    } catch (_e2) {
      showToast('❌ कॉपी करने में त्रुटि');
      return false;
    }
  }

  async function sendViaWhatsapp(text, title) {
    var waUrl = 'https://wa.me/?text=' + encodeURIComponent(text);
    var cap = global.Capacitor;
    var plugins = cap && cap.Plugins;
    if (plugins && plugins.Share && typeof plugins.Share.share === 'function') {
      try {
        await plugins.Share.share({
          title: title || 'फलादेश कार्ड',
          text: text,
          dialogTitle: 'WhatsApp पर भेजें'
        });
        return true;
      } catch (_e) {}
    }
    if (typeof window !== 'undefined' && typeof window.open === 'function') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------------
   * Stylesheet Injector (Zero Inline Styles Pollution)
   * ------------------------------------------------------------------------ */
  function ensureStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '.tsj-wc-wrap{padding:16px;max-width:1120px;margin:0 auto;font-family:inherit;color:var(--ink,#231810)}',
      '.tsj-wc-tabs{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}',
      '.tsj-wc-tab{padding:10px 18px;border-radius:12px;border:1.5px solid #d97706;background:#fff7ed;color:#9a3412;font-weight:700;cursor:pointer;font-size:14px}',
      '.tsj-wc-tab.is-active{background:linear-gradient(135deg,#c2410c,#ea580c);color:#fff;border-color:#c2410c}',
      '.tsj-wc-grid{display:grid;grid-template-columns:1fr 1.15fr;gap:18px;align-items:start}',
      '@media(max-width:860px){.tsj-wc-grid{grid-template-columns:1fr}}',
      '.tsj-wc-panel{background:var(--surface,#fffdf8);border:1px solid var(--line,#ead8c5);border-radius:16px;padding:16px;box-shadow:0 4px 16px rgba(0,0,0,0.05)}',
      '.tsj-wc-theme-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 14px}',
      '.tsj-wc-theme-btn{padding:8px 14px;border-radius:999px;border:1.5px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:700;font-size:13px}',
      '.tsj-wc-theme-btn.is-active{border-color:#ea580c;background:#ffedd5;color:#9a3412}',
      '.tsj-wc-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}',
      '.tsj-wc-btn{padding:10px 16px;border-radius:10px;border:1px solid #d97706;background:#fff;color:#9a3412;font-weight:700;cursor:pointer;font-size:13.5px}',
      '.tsj-wc-btn-primary{background:linear-gradient(135deg,#ea580c,#c2410c);color:#fff;border-color:#c2410c}',
      '.tsj-wc-btn-wa{background:#16a34a;color:#fff;border-color:#15803d}',
      '.tsj-wc-field{margin-bottom:10px}',
      '.tsj-wc-field label{display:block;font-size:12px;font-weight:700;margin-bottom:4px;color:var(--ink-muted,#6b4f3b)}',
      '.tsj-wc-field input,.tsj-wc-field select,.tsj-wc-field textarea{width:100%;padding:8px 10px;border-radius:8px;border:1px solid #d6c5b3;font-size:13.5px;box-sizing:border-box;background:#fff}',
      '.tsj-wc-canvas-preview{width:100%;height:auto;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,0.14);display:block}',
      '.tsj-wc-modal-overlay{position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:100000;display:flex;align-items:center;justify-content:center;padding:14px}',
      '.tsj-wc-modal-box{background:#fffdf8;border-radius:18px;max-width:980px;width:100%;max-height:92vh;overflow-y:auto;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,0.35)}',
      '.tsj-wc-modal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid #ead8c5;padding-bottom:10px}',
      '.tsj-wc-screenshot-overlay{position:fixed;inset:0;background:#090d16;z-index:100005;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px}',
      '.tsj-wc-screenshot-overlay canvas{max-height:92vh;max-width:96vw;width:auto;height:auto;border-radius:16px}',
      '.tsj-wc-screenshot-close{position:fixed;top:12px;right:14px;background:rgba(255,255,255,0.18);color:#fff;border:1px solid rgba(255,255,255,0.4);border-radius:999px;padding:6px 14px;font-weight:700;cursor:pointer}'
    ].join('');
    document.head.appendChild(st);
  }

  /* ------------------------------------------------------------------------
   * Interactive UI Builders (Faladesh Card & Panchang Status)
   * ------------------------------------------------------------------------ */
  function renderFaladeshWorkbench(host, ctx) {
    ensureStyles();
    var spec = extractFaladeshSpec(ctx);
    var currentTheme = spec.theme || 'saffron';

    host.innerHTML =
      '<div class="tsj-wc-grid">' +
        '<div class="tsj-wc-panel">' +
          '<h3 style="margin:0 0 8px;font-size:17px;">🎨 थीम एवं विवरण (Faladesh Card)</h3>' +
          '<div class="tsj-wc-theme-row" data-role="theme-bar">' +
            Object.keys(THEMES).map(function (k) {
              var t = THEMES[k];
              return '<button type="button" class="tsj-wc-theme-btn' + (k === currentTheme ? ' is-active' : '') + '" data-theme="' + k + '">' + esc(t.label) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="tsj-wc-field"><label>जातक का नाम</label><input type="text" data-f="name" value="' + esc(spec.name) + '"></div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
            '<div class="tsj-wc-field"><label>जन्म तिथि</label><input type="text" data-f="dob" value="' + esc(spec.dob) + '"></div>' +
            '<div class="tsj-wc-field"><label>जन्म समय</label><input type="text" data-f="time" value="' + esc(spec.time) + '"></div>' +
          '</div>' +
          '<div class="tsj-wc-field"><label>जन्म स्थान</label><input type="text" data-f="place" value="' + esc(spec.place) + '"></div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">' +
            '<div class="tsj-wc-field"><label>लग्न</label><input type="text" data-f="lagna" value="' + esc(spec.lagna) + '"></div>' +
            '<div class="tsj-wc-field"><label>राशि</label><input type="text" data-f="rashi" value="' + esc(spec.rashi) + '"></div>' +
            '<div class="tsj-wc-field"><label>नक्षत्र</label><input type="text" data-f="nakshatra" value="' + esc(spec.nakshatra) + '"></div>' +
          '</div>' +
          '<div class="tsj-wc-field"><label>वर्तमान दशा</label><input type="text" data-f="dasha" value="' + esc(spec.dasha) + '"></div>' +
          '<div class="tsj-wc-field"><label>प्रमुख योग / दोष (3 पंक्तियाँ)</label><textarea rows="3" data-f="yogas">' + esc(spec.yogas.join('\n')) + '</textarea></div>' +
          '<div class="tsj-wc-field"><label>विशेष उपाय (3 पंक्तियाँ)</label><textarea rows="3" data-f="remedies">' + esc(spec.remedies.join('\n')) + '</textarea></div>' +
          '<div class="tsj-wc-panel" style="margin-top:10px;padding:10px;background:#fffaf3">' +
            '<div style="font-size:12px;font-weight:700;margin-bottom:6px;color:#9a3412">कुंडली SVG पूर्वावलोकन (North-Indian Lagna)</div>' +
            '<div data-role="svg-preview" style="display:flex;justify-content:center">' + buildNorthChartSvg(spec.chart, THEMES[currentTheme]) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="tsj-wc-panel">' +
          '<h3 style="margin:0 0 10px;font-size:17px;">📱 लाइव WhatsApp कार्ड पूर्वावलोकन</h3>' +
          '<canvas data-role="faladesh-canvas" class="tsj-wc-canvas-preview"></canvas>' +
          '<div class="tsj-wc-actions">' +
            '<button type="button" class="tsj-wc-btn tsj-wc-btn-primary" data-act="save-png">🖼️ PNG कार्ड सेव/शेयर</button>' +
            '<button type="button" class="tsj-wc-btn" data-act="copy-wa">📋 WhatsApp टेक्स्ट कॉपी</button>' +
            '<button type="button" class="tsj-wc-btn tsj-wc-btn-wa" data-act="send-wa">📤 WhatsApp भेजें</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var canvasEl = host.querySelector('[data-role="faladesh-canvas"]');
    var svgBox = host.querySelector('[data-role="svg-preview"]');

    function readFormSpec() {
      var val = function (f) {
        var el = host.querySelector('[data-f="' + f + '"]');
        return el ? el.value : '';
      };
      var splitLines = function (s) {
        return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 3);
      };
      return {
        theme: currentTheme,
        name: safeStr(val('name'), 'जातक कुंडली'),
        dob: safeStr(val('dob'), '—'),
        time: safeStr(val('time'), '—'),
        place: safeStr(val('place'), '—'),
        lagna: safeStr(val('lagna'), 'मेष'),
        rashi: safeStr(val('rashi'), 'वृषभ'),
        nakshatra: safeStr(val('nakshatra'), 'रोहिणी'),
        dasha: safeStr(val('dasha'), 'गुरु / शनि'),
        yogas: splitLines(val('yogas')),
        remedies: splitLines(val('remedies')),
        chart: spec.chart,
        branding: spec.branding,
        canvas: canvasEl
      };
    }

    function refreshPreview() {
      var cur = readFormSpec();
      renderFaladeshCardCanvas(cur);
      if (svgBox) svgBox.innerHTML = buildNorthChartSvg(cur.chart, THEMES[currentTheme]);
    }

    // Bind theme buttons
    host.querySelectorAll('[data-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentTheme = btn.getAttribute('data-theme') || 'saffron';
        host.querySelectorAll('[data-theme]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        refreshPreview();
      });
    });

    // Bind input fields
    host.querySelectorAll('[data-f]').forEach(function (inp) {
      inp.addEventListener('input', refreshPreview);
    });

    // Bind action buttons
    var btnSave = host.querySelector('[data-act="save-png"]');
    if (btnSave) {
      btnSave.addEventListener('click', function () {
        var cur = readFormSpec();
        var fname = 'TSJ90_Faladesh_' + cur.name.replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, '_') + '_' + formatDateYmd(new Date()) + '.png';
        saveOrShareCanvasPng(canvasEl, fname, 'फलादेश कार्ड - ' + cur.name);
      });
    }

    var btnCopy = host.querySelector('[data-act="copy-wa"]');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        copyTextToClipboard(buildWhatsappFaladeshText(readFormSpec()));
      });
    }

    var btnSend = host.querySelector('[data-act="send-wa"]');
    if (btnSend) {
      btnSend.addEventListener('click', function () {
        var cur = readFormSpec();
        sendViaWhatsapp(buildWhatsappFaladeshText(cur), 'फलादेश कार्ड - ' + cur.name);
      });
    }

    refreshPreview();
  }

  function renderPanchangWorkbench(host, ctx) {
    ensureStyles();
    var selectedCity = DEFAULT_CITIES[0];
    var currentTheme = (ctx && ctx.theme) || 'saffron';
    var dateStr = (ctx && ctx.date) || formatDateYmd(new Date());

    host.innerHTML =
      '<div class="tsj-wc-grid">' +
        '<div class="tsj-wc-panel">' +
          '<h3 style="margin:0 0 8px;font-size:17px;">🌅 9:16 दैनिक पंचांग स्टेटस सेटिंग्स</h3>' +
          '<div class="tsj-wc-theme-row">' +
            Object.keys(THEMES).map(function (k) {
              return '<button type="button" class="tsj-wc-theme-btn' + (k === currentTheme ? ' is-active' : '') + '" data-ptheme="' + k + '">' + esc(THEMES[k].label) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="tsj-wc-field"><label>शहर चुनें (City)</label>' +
            '<select data-pf="city">' +
              DEFAULT_CITIES.map(function (c, i) {
                return '<option value="' + i + '">' + esc(c.name) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div class="tsj-wc-field"><label>दिनांक (Date)</label><div style="display:flex;gap:6px;align-items:center;"><input type="date" data-pf="date" value="' + esc(dateStr) + '" style="flex:1;"><button type="button" class="tsj-wc-btn" data-pact="apply-date" style="padding:8px 12px;background:#7A1E1E;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">✅ OK</button></div></div>' +
          '<div class="tsj-wc-actions">' +
            '<button type="button" class="tsj-wc-btn tsj-wc-btn-primary" data-pact="save-status">🖼️ PNG स्टेटस सेव करें</button>' +
            '<button type="button" class="tsj-wc-btn" data-pact="screenshot-mode">📸 स्क्रीनशॉट मोड</button>' +
          '</div>' +
        '</div>' +
        '<div class="tsj-wc-panel" style="display:flex;flex-direction:column;align-items:center">' +
          '<h3 style="margin:0 0 10px;font-size:17px;align-self:flex-start">📲 9:16 WhatsApp Status पूर्वावलोकन</h3>' +
          '<canvas data-role="panchang-canvas" class="tsj-wc-canvas-preview" style="max-width:340px"></canvas>' +
        '</div>' +
      '</div>';

    var canvasEl = host.querySelector('[data-role="panchang-canvas"]');

    function refreshStatus() {
      var citySel = host.querySelector('[data-pf="city"]');
      var dateInp = host.querySelector('[data-pf="date"]');
      var idx = citySel ? Number(citySel.value) : 0;
      selectedCity = DEFAULT_CITIES[idx] || DEFAULT_CITIES[0];
      dateStr = (dateInp && dateInp.value) || formatDateYmd(new Date());
      renderPanchangStatusCanvas({
        theme: currentTheme,
        city: selectedCity,
        date: dateStr,
        branding: ctx && ctx.branding,
        canvas: canvasEl
      });
    }

    host.querySelectorAll('[data-ptheme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentTheme = btn.getAttribute('data-ptheme') || 'saffron';
        host.querySelectorAll('[data-ptheme]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        refreshStatus();
      });
    });

    host.querySelectorAll('[data-pf]').forEach(function (el) {
      el.addEventListener('change', refreshStatus);
    });

    var btnApplyDate = host.querySelector('[data-pact="apply-date"]');
    if (btnApplyDate) {
      btnApplyDate.addEventListener('click', function () {
        var inpD = host.querySelector('[data-pf="date"]');
        if (inpD && inpD.value) {
          inpD.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
    }
    var btnSave = host.querySelector('[data-pact="save-status"]');
    if (btnSave) {
      btnSave.addEventListener('click', function () {
        saveOrShareCanvasPng(canvasEl, 'TSJ90_Panchang_Status_' + dateStr + '.png', 'दैनिक पंचांग - ' + dateStr);
      });
    }

    var btnShot = host.querySelector('[data-pact="screenshot-mode"]');
    if (btnShot) {
      btnShot.addEventListener('click', function () {
        var overlay = document.createElement('div');
        overlay.className = 'tsj-wc-screenshot-overlay';
        var cloneCanvas = document.createElement('canvas');
        renderPanchangStatusCanvas({
          theme: currentTheme,
          city: selectedCity,
          date: dateStr,
          branding: ctx && ctx.branding,
          canvas: cloneCanvas
        });
        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'tsj-wc-screenshot-close';
        closeBtn.textContent = '✕ बाहर निकलें';
        var closeOverlay = function () {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        };
        closeBtn.addEventListener('click', closeOverlay);
        overlay.addEventListener('click', function (ev) {
          if (ev.target === overlay) closeOverlay();
        });
        overlay.appendChild(cloneCanvas);
        overlay.appendChild(closeBtn);
        document.body.appendChild(overlay);
      });
    }

    refreshStatus();
  }

  /* ------------------------------------------------------------------------
   * Public Page & Modal APIs
   * ------------------------------------------------------------------------ */
  function mountWhatsappCardPage(container, ctx) {
    if (!container) throw new Error('mountWhatsappCardPage requires a valid DOM container.');
    ensureStyles();
    var activeTab = (ctx && ctx.tab === 'panchang') ? 'panchang' : 'faladesh';

    container.innerHTML =
      '<div class="tsj-wc-wrap">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">' +
          '<div>' +
            '<h2 style="margin:0;font-size:22px;color:#7c2d12">📲 1-टैप WhatsApp कार्ड एवं स्टेटस स्टूडियो</h2>' +
            '<p style="margin:4px 0 0;font-size:13px;color:#6b4f3b">टेकरी सरकार ज्योतिष · फलादेश कार्ड और 9:16 दैनिक पंचांग स्टेटस</p>' +
          '</div>' +
          (ctx && typeof ctx.onBack === 'function'
            ? '<button type="button" class="tsj-wc-btn" data-act="back">← वापस</button>'
            : '') +
        '</div>' +
        '<div class="tsj-wc-tabs">' +
          '<button type="button" class="tsj-wc-tab' + (activeTab === 'faladesh' ? ' is-active' : '') + '" data-tab="faladesh">🕉️ 1-टैप फलादेश कार्ड</button>' +
          '<button type="button" class="tsj-wc-tab' + (activeTab === 'panchang' ? ' is-active' : '') + '" data-tab="panchang">🌅 9:16 दैनिक पंचांग स्टेटस</button>' +
        '</div>' +
        '<div data-role="tab-body"></div>' +
      '</div>';

    var body = container.querySelector('[data-role="tab-body"]');
    var backBtn = container.querySelector('[data-act="back"]');
    if (backBtn && ctx && typeof ctx.onBack === 'function') {
      backBtn.addEventListener('click', ctx.onBack);
    }

    function renderTab() {
      if (activeTab === 'panchang') {
        renderPanchangWorkbench(body, ctx);
      } else {
        renderFaladeshWorkbench(body, ctx);
      }
    }

    container.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-tab') || 'faladesh';
        container.querySelectorAll('[data-tab]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderTab();
      });
    });

    renderTab();
    return container;
  }

  function openCardModal(title, renderFn) {
    if (typeof document === 'undefined') return null;
    ensureStyles();
    var existing = document.getElementById(MODAL_ID);
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var overlay = document.createElement('div');
    overlay.id = MODAL_ID;
    overlay.className = 'tsj-wc-modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    overlay.innerHTML =
      '<div class="tsj-wc-modal-box">' +
        '<div class="tsj-wc-modal-head">' +
          '<strong style="font-size:17px;color:#7c2d12">' + esc(title) + '</strong>' +
          '<button type="button" class="tsj-wc-btn" data-close="1">✕ बंद करें</button>' +
        '</div>' +
        '<div data-role="modal-body"></div>' +
      '</div>';

    var closeBtn = overlay.querySelector('[data-close="1"]');
    var closeFn = function () {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    };
    if (closeBtn) closeBtn.addEventListener('click', closeFn);
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) closeFn();
    });

    document.body.appendChild(overlay);
    renderFn(overlay.querySelector('[data-role="modal-body"]'));
    return overlay;
  }

  function openFaladeshCardModal(ctx) {
    return openCardModal('🕉️ 1-टैप WhatsApp फलादेश कार्ड', function (body) {
      renderFaladeshWorkbench(body, ctx);
    });
  }

  function openPanchangStatusModal(ctx) {
    return openCardModal('🌅 9:16 दैनिक पंचांग स्टेटस कार्ड', function (body) {
      renderPanchangWorkbench(body, ctx);
    });
  }

  return Object.freeze({
    THEMES: THEMES,
    mountWhatsappCardPage: mountWhatsappCardPage,
    openFaladeshCardModal: openFaladeshCardModal,
    openPanchangStatusModal: openPanchangStatusModal,
    renderFaladeshCardCanvas: renderFaladeshCardCanvas,
    renderPanchangStatusCanvas: renderPanchangStatusCanvas
  });
}));
