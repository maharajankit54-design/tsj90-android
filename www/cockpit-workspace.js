'use strict';

/**
 * Astro Ankit Jyotish — Workspace 1: Consultation Cockpit
 * 3-Zone Parashara Grid (30% | 28% | 42%)
 *
 * Exports (window.ConsultationCockpit & module.exports):
 *  - renderConsultationCockpit(rec, chart, cockpitState, helpers)
 *  - bindConsultationCockpitEvents(container, opts)
 */
(function attachConsultationCockpit(global) {
  const STYLE_ID = 'pl9-cockpit-workspace-styles';
  const MAX_TOP_RULES = 25;

  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_10 = ['Asc', 'Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  const PLANET_META = {
    Asc: { code: 'Asc', nameHi: 'लग्न',  shortHi: 'ल',  nameEn: 'Asc', color: '#7A1E1E' },
    Su:  { code: 'Su',  nameHi: 'सूर्य',  shortHi: 'सू', nameEn: 'Sun', color: '#C2410C' },
    Mo:  { code: 'Mo',  nameHi: 'चन्द्र', shortHi: 'चं', nameEn: 'Mon', color: '#1D4ED8' },
    Ma:  { code: 'Ma',  nameHi: 'मंगल',  shortHi: 'मं', nameEn: 'Mar', color: '#B91C1C' },
    Me:  { code: 'Me',  nameHi: 'बुध',   shortHi: 'बु', nameEn: 'Mer', color: '#15803D' },
    Ju:  { code: 'Ju',  nameHi: 'गुरु',  shortHi: 'गु', nameEn: 'Jup', color: '#B45309' },
    Ve:  { code: 'Ve',  nameHi: 'शुक्र',  shortHi: 'शु', nameEn: 'Ven', color: '#86198F' },
    Sa:  { code: 'Sa',  nameHi: 'शनि',   shortHi: 'श',  nameEn: 'Sat', color: '#334155' },
    Ra:  { code: 'Ra',  nameHi: 'राहु',  shortHi: 'रा', nameEn: 'Rah', color: '#5B21B6' },
    Ke:  { code: 'Ke',  nameHi: 'केतु',  shortHi: 'के', nameEn: 'Ket', color: '#78350F' }
  };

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

  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = {
    Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17
  };

  const CHARA_KARAKA_DEFS = [
    { code: 'AK',  hi: 'आत्मकारक' },
    { code: 'AmK', hi: 'अमात्यकारक' },
    { code: 'BK',  hi: 'भ्रातृकारक' },
    { code: 'MK',  hi: 'मातृकारक' },
    { code: 'PK',  hi: 'पितृकारक' },
    { code: 'GK',  hi: 'ज्ञातिकारक' },
    { code: 'DK',  hi: 'दारकारक' }
  ];

  const DOMAIN_FILTERS = [
    { id: 'All',       label: 'All',       labelHi: 'सभी',    houses: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], karakas: [] },
    { id: 'Marriage',  label: 'Marriage',  labelHi: 'विवाह',   houses: [7, 2, 11, 4], karakas: ['Ve', 'Ju'] },
    { id: 'Wealth',    label: 'Wealth',    labelHi: 'धन',     houses: [2, 11, 5, 9], karakas: ['Ju', 'Ve', 'Me'] },
    { id: 'Career',    label: 'Career',    labelHi: 'करियर',  houses: [10, 6, 9, 1], karakas: ['Su', 'Sa', 'Me', 'Ju'] },
    { id: 'Children',  label: 'Children',  labelHi: 'संतान',  houses: [5, 9, 11, 2], karakas: ['Ju'] },
    { id: 'Health',    label: 'Health',    labelHi: 'स्वास्थ्य', houses: [1, 6, 8, 12], karakas: ['Su', 'Mo', 'Sa'] },
    { id: 'Education', label: 'Education', labelHi: 'शिक्षा',  houses: [4, 5, 9, 2],  karakas: ['Me', 'Ju'] },
    { id: 'Legal',     label: 'Legal',     labelHi: 'कानूनी', houses: [6, 8, 12, 7], karakas: ['Sa', 'Ma', 'Ra'] }
  ];

  const DOMAIN_KEYWORDS = {
    Marriage:  ['marriage', 'spouse', 'wife', 'husband', 'vivah', 'vivaha', 'dara', 'kalatra', '7th', 'seventh', 'विवाह', 'दाम्पत्य', 'जीवनसाथी', 'पति', 'पत्नी', 'सप्तम'],
    Wealth:    ['wealth', 'dhana', 'money', 'finance', 'rich', 'income', 'prosperity', '2nd', '11th', 'लक्ष्मी', 'धन', 'आय', 'संपत्ति', 'आर्थिक', 'लाभ'],
    Career:    ['career', 'profession', 'job', 'work', 'business', 'karma', 'status', 'fame', 'rajayoga', '10th', 'करियर', 'कर्म', 'व्यवसाय', 'नौकरी', 'पद', 'प्रतिष्ठा', 'दशम'],
    Children:  ['children', 'child', 'progeny', 'son', 'daughter', 'putra', 'santan', '5th', 'संतान', 'पुत्र', 'पंचम'],
    Health:    ['health', 'disease', 'illness', 'roga', 'arishta', 'longevity', 'ayur', 'medical', '6th', '8th', 'स्वास्थ्य', 'रोग', 'आयु', 'पीड़ा', 'अरिष्ट'],
    Education: ['education', 'study', 'learning', 'knowledge', 'vidya', 'wisdom', 'degree', '4th', '5th', 'शिक्षा', 'विद्या', 'अध्ययन', 'बुद्धि'],
    Legal:     ['legal', 'court', 'litigation', 'lawsuit', 'enemy', 'dispute', 'prison', 'debt', '6th', '12th', 'कानूनी', 'मुकदमा', 'विवाद', 'शत्रु', 'न्यायालय', 'ऋण']
  };

  const DIGNITY_MAP = {
    exalted:      { labelHi: 'उच्च',      labelEn: 'Exalted',     cls: 'exalted' },
    mooltrikona:  { labelHi: 'मूलत्रिकोण', labelEn: 'Mooltrikona', cls: 'own' },
    own:          { labelHi: 'स्वगृही',   labelEn: 'Own Sign',    cls: 'own' },
    great_friend: { labelHi: 'अतिमित्र',   labelEn: 'Great Friend', cls: 'friendly' },
    friend:       { labelHi: 'मित्र',     labelEn: 'Friendly',    cls: 'friendly' },
    neutral:      { labelHi: 'सम',       labelEn: 'Neutral',     cls: 'neutral' },
    enemy:        { labelHi: 'शत्रु',     labelEn: 'Enemy',       cls: 'enemy' },
    great_enemy:  { labelHi: 'अतिशत्रु',  labelEn: 'Great Enemy', cls: 'enemy' },
    debilitated:  { labelHi: 'नीच',      labelEn: 'Debilitated', cls: 'debilitated' }
  };

  const containerCtxMap = new WeakMap();
  const boundContainerMap = new WeakMap();

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function norm360(deg) {
    const x = Number(deg) % 360;
    return x < 0 ? x + 360 : x;
  }

  function getPlanetLon(p) {
    if (!p || typeof p !== 'object') return null;
    if (Number.isFinite(Number(p.lon))) return norm360(Number(p.lon));
    if (Number.isFinite(Number(p.longitudeDeg))) return norm360(Number(p.longitudeDeg));
    if (Number.isFinite(Number(p.longitude))) return norm360(Number(p.longitude));
    if (Number.isFinite(Number(p.signNum))) {
      const degInSign = Number(p.signDegree ?? p.degInSign ?? 0);
      return norm360((Number(p.signNum) - 1) * 30 + degInSign);
    }
    return null;
  }

  function getDegInSign(p) {
    if (!p || typeof p !== 'object') return 0;
    if (Number.isFinite(Number(p.signDegree))) return ((Number(p.signDegree) % 30) + 30) % 30;
    if (Number.isFinite(Number(p.degInSign))) return ((Number(p.degInSign) % 30) + 30) % 30;
    const lon = getPlanetLon(p);
    return lon !== null ? lon % 30 : 0;
  }

  function formatDms(p) {
    if (p?.dms && String(p.dms).trim()) return String(p.dms).trim();
    const degVal = getDegInSign(p);
    const d = Math.floor(degVal);
    const mFloat = (degVal - d) * 60;
    const m = Math.floor(mFloat);
    const s = Math.round((mFloat - m) * 60);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d)}°${pad(m)}'${pad(s >= 60 ? 59 : s)}"`;
  }

  function shortDeg(p) {
    const dms = formatDms(p);
    return dms.slice(0, 5).replace('°', ':');
  }

  function fmtDateShort(isoStr) {
    if (!isoStr) return '—';
    try {
      const dt = new Date(isoStr);
      if (Number.isNaN(dt.getTime())) return String(isoStr).slice(0, 10);
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(dt);
    } catch (_) {
      return String(isoStr).slice(0, 10);
    }
  }

  function normalizeState(rawState) {
    const st = (rawState && typeof rawState === 'object') ? rawState : {};
    if (!st.bottomChartMode) st.bottomChartMode = 'D9'; // 'D9' | 'BHAVA'
    if (!st.selectedDomain) st.selectedDomain = 'All';
    if (!Array.isArray(st.selectedDashaLords)) st.selectedDashaLords = [];
    if (!st.selectedPlanet) st.selectedPlanet = null;
    if (!(st.pinnedIds instanceof Set)) {
      st.pinnedIds = new Set(Array.isArray(st.pinnedIds) ? st.pinnedIds.map(String) : []);
    }
    if (!(st.expandedRuleIds instanceof Set)) {
      st.expandedRuleIds = new Set(Array.isArray(st.expandedRuleIds) ? st.expandedRuleIds.map(String) : []);
    }
    if (typeof st.showBhavaSiddhi !== 'boolean') {
      st.showBhavaSiddhi = Boolean(st.bhavaSiddhi);
    }
    if (st.expandedMdIdx === undefined) st.expandedMdIdx = null;
    if (st.expandedAdKey === undefined) st.expandedAdKey = null;
    return st;
  }

  function resolvePlanetCode(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    if (PLANET_META[s]) return s;
    const low = s.toLowerCase();
    const map = {
      sun: 'Su', su: 'Su', surya: 'Su', 'सूर्य': 'Su', 'सू': 'Su',
      moon: 'Mo', mo: 'Mo', chandra: 'Mo', 'चन्द्र': 'Mo', 'चंद्र': 'Mo', 'चं': 'Mo',
      mars: 'Ma', ma: 'Ma', mangal: 'Ma', kuja: 'Ma', 'मंगल': 'Ma', 'मं': 'Ma',
      mercury: 'Me', me: 'Me', budh: 'Me', budha: 'Me', 'बुध': 'Me', 'बु': 'Me',
      jupiter: 'Ju', ju: 'Ju', jup: 'Ju', guru: 'Ju', brihaspati: 'Ju', 'गुरु': 'Ju', 'बृहस्पति': 'Ju', 'गु': 'Ju',
      venus: 'Ve', ve: 'Ve', shukra: 'Ve', 'शुक्र': 'Ve', 'शु': 'Ve',
      saturn: 'Sa', sa: 'Sa', shani: 'Sa', 'शनि': 'Sa', 'श': 'Sa',
      rahu: 'Ra', ra: 'Ra', 'राहु': 'Ra', 'रा': 'Ra',
      ketu: 'Ke', ke: 'Ke', 'केतु': 'Ke', 'के': 'Ke',
      asc: 'Asc', lagna: 'Asc', 'लग्न': 'Asc'
    };
    return map[low] || null;
  }

  function computeCharaKarakas(chart) {
    const out = {};
    const raw = chart?.jaimini?.charaKarakas || chart?.charaKarakas;
    if (Array.isArray(raw) && raw.length) {
      raw.forEach((item, idx) => {
        const pCode = resolvePlanetCode(item?.planetCode || item?.planet || item?.code);
        const kCode = item?.code || item?.karakaCode || CHARA_KARAKA_DEFS[idx]?.code;
        if (pCode && kCode && !out[pCode]) out[pCode] = kCode;
      });
      if (Object.keys(out).length >= 7) return out;
    } else if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      for (const [k, v] of Object.entries(raw)) {
        const pCode = resolvePlanetCode(k);
        if (pCode && typeof v === 'string') out[pCode] = v;
        else {
          const vp = resolvePlanetCode(v);
          if (vp && CHARA_KARAKA_DEFS.some(d => d.code === k)) out[vp] = k;
        }
      }
      if (Object.keys(out).length >= 7) return out;
    }

    const planets = chart?.planets || {};
    const sortable = PLANET_CODES_7
      .filter((c) => planets[c])
      .map((c) => ({ code: c, deg: getDegInSign(planets[c]) }))
      .sort((a, b) => b.deg - a.deg);

    sortable.forEach((entry, idx) => {
      if (CHARA_KARAKA_DEFS[idx]) {
        out[entry.code] = CHARA_KARAKA_DEFS[idx].code;
      }
    });
    return out;
  }

  function buildD1HousesWithKarakas(chart, charaMap) {
    const ascSign = chart?.lagna?.signNum || 1;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    houses[0].items.push({
      code: 'Asc',
      label: 'Asc',
      deg: shortDeg(chart?.lagna),
      retro: false,
      combust: false
    });
    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      if (!p) continue;
      const signNum = p.signNum || (getPlanetLon(p) !== null ? Math.floor(getPlanetLon(p) / 30) + 1 : 1);
      const hIdx = (signNum - ascSign + 12) % 12;
      const karaka = charaMap[code] ? `·${charaMap[code]}` : '';
      const flags = `${p.retrograde && code !== 'Ra' && code !== 'Ke' ? '(R)' : ''}${p.combust ? '(C)' : ''}`;
      houses[hIdx].items.push({
        code,
        label: `${code}${flags}${karaka}`,
        deg: shortDeg(p),
        retro: false,
        combust: false
      });
    }
    return houses;
  }

  function computeD9SignNum(p) {
    const signNum = p?.signNum || (getPlanetLon(p) !== null ? Math.floor(getPlanetLon(p) / 30) + 1 : 1);
    const degInSign = getDegInSign(p);
    const part = Math.floor(Math.max(0, Math.min(29.999999, degInSign)) / (30 / 9));
    return (([0, 9, 6, 3][(signNum - 1) % 4] + part) % 12) + 1;
  }

  function buildD9Houses(chart) {
    const d9 = chart?.vargas?.D9;
    const lagnaSign = d9?.lagnaSignNum || (chart?.lagna ? computeD9SignNum(chart.lagna) : 1);
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    houses[0].items.push({ code: 'Asc', label: 'Asc', deg: '', retro: false, combust: false });
    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      const vp = d9?.planets?.[code];
      if (!p && !vp) continue;
      const sNum = vp?.signNum || computeD9SignNum(p);
      const hIdx = (sNum - lagnaSign + 12) % 12;
      const flags = `${p?.retrograde && code !== 'Ra' && code !== 'Ke' ? '(R)' : ''}${p?.combust ? '(C)' : ''}`;
      houses[hIdx].items.push({
        code,
        label: `${code}${flags}`,
        deg: '',
        retro: false,
        combust: false
      });
    }
    return houses;
  }

  function buildBhavaChalitHouses(chart) {
    const ascLon = getPlanetLon(chart?.lagna) ?? ((Number(chart?.lagna?.signNum || 1) - 1) * 30);
    const ascSign = chart?.lagna?.signNum || (Math.floor(ascLon / 30) + 1);
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    houses[0].items.push({
      code: 'Asc',
      label: 'Asc',
      deg: shortDeg(chart?.lagna),
      retro: false,
      combust: false
    });

    const bc = chart?.bhavaChalit;
    const bcPlanets = bc?.planets || bc?.planetHouses || null;

    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      if (!p) continue;
      let houseNum = null;
      if (bcPlanets && bcPlanets[code]) {
        const entry = bcPlanets[code];
        houseNum = Number(typeof entry === 'object' ? (entry.house || entry.houseNumber || entry.bhava) : entry);
      } else if (Array.isArray(bc?.houses)) {
        const found = bc.houses.find(hh => Array.isArray(hh.planets) && hh.planets.includes(code));
        if (found) houseNum = Number(found.house || found.houseNumber || found.bhava);
      }
      if (!Number.isFinite(houseNum) || houseNum < 1 || houseNum > 12) {
        const pLon = getPlanetLon(p) ?? 0;
        houseNum = Math.floor(((pLon - ascLon + 360 + 15) % 360) / 30) + 1;
      }
      const flags = `${p.retrograde && code !== 'Ra' && code !== 'Ke' ? '(R)' : ''}${p.combust ? '(C)' : ''}`;
      houses[houseNum - 1].items.push({
        code,
        label: `${code}${flags}`,
        deg: shortDeg(p),
        retro: false,
        combust: false
      });
    }
    return houses;
  }

  function renderNorthIndianSvgFallback(houseData, showDegrees = true) {
    const signCoords = {
      1: [230, 158],  2: [118, 74],   3: [95, 94],    4: [204, 180],
      5: [95, 266],   6: [118, 286],  7: [230, 202],  8: [342, 286],
      9: [365, 266], 10: [256, 180], 11: [365, 94],  12: [342, 74]
    };
    const planetCenters = {
      1: [230, 82],   2: [118, 36],   3: [48, 94],    4: [114, 180],
      5: [48, 266],   6: [118, 322],  7: [230, 276],  8: [342, 322],
      9: [412, 266], 10: [346, 180], 11: [412, 94],  12: [342, 36]
    };
    let signSvg = '';
    let planetSvg = '';
    for (const h of houseData) {
      const [sx, sy] = signCoords[h.house];
      signSvg += `<text x="${sx}" y="${sy}" fill="#8B5E34" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="middle">${h.signNum}</text>`;
      const items = h.items || [];
      if (!items.length) continue;
      const [cx, cy] = planetCenters[h.house];
      const lineH = items.length >= 4 ? 14 : 16;
      const startY = cy - ((items.length - 1) * lineH) / 2;
      items.forEach((it, idx) => {
        const y = startY + idx * lineH;
        const color = PLANET_META[it.code]?.color || '#2C1E16';
        const degText = showDegrees && it.deg ? ` ${esc(it.deg)}` : '';
        planetSvg += `<text x="${cx}" y="${y}" fill="${color}" font-size="11.5" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${degText}</text>`;
      });
    }
    return `
      <svg viewBox="0 0 460 360" class="pl9-ni-svg" role="img" aria-label="North Indian Kundli">
        <rect x="8" y="8" width="444" height="344" fill="#FFFDF8" stroke="#8B4513" stroke-width="2"/>
        <line x1="8" y1="8" x2="452" y2="352" stroke="#8B4513" stroke-width="1.3"/>
        <line x1="452" y1="8" x2="8" y2="352" stroke="#8B4513" stroke-width="1.3"/>
        <polygon points="230,8 452,180 230,352 8,180" fill="none" stroke="#8B4513" stroke-width="1.4"/>
        ${signSvg}
        ${planetSvg}
      </svg>
    `;
  }

  function renderChartSvg(houseData, showDegrees, helpers) {
    if (typeof helpers?.renderNorthIndianSvg === 'function') {
      return helpers.renderNorthIndianSvg(houseData, showDegrees);
    }
    if (typeof global.renderNorthIndianSvg === 'function') {
      return global.renderNorthIndianSvg(houseData, showDegrees);
    }
    return renderNorthIndianSvgFallback(houseData, showDegrees);
  }

  function resolveDashaTree(rec, chart) {
    const rawMds = chart?.dasha?.mahadashas || chart?.vimshottari?.mahadashas || chart?.dashas?.mahadashas || chart?.mahadashas;
    const birthUtc = chart?.birthUtc || rec?.birthDate || new Date().toISOString();

    if (Array.isArray(rawMds) && rawMds.length) {
      const mds = rawMds.map((md) => {
        const lordCode = resolvePlanetCode(md.lordCode || md.lord || md.planet) || 'Su';
        const meta = PLANET_META[lordCode] || { nameHi: lordCode, shortHi: lordCode };
        const ads = Array.isArray(md.antardashas) ? md.antardashas.map((ad) => {
          const adCode = resolvePlanetCode(ad.lordCode || ad.lord || ad.planet) || 'Su';
          const adMeta = PLANET_META[adCode] || { nameHi: adCode, shortHi: adCode };
          return {
            lordCode: adCode,
            lordHi: ad.lordHi || adMeta.nameHi,
            lordShortHi: ad.lordShortHi || adMeta.shortHi,
            startUtc: ad.startUtc || ad.start || ad.from,
            rawStartUtc: ad.rawStartUtc || ad.startUtc || ad.start,
            endUtc: ad.endUtc || ad.end || ad.to,
            pratyantardashas: Array.isArray(ad.pratyantardashas) ? ad.pratyantardashas : null
          };
        }) : [];
        return {
          lordCode,
          lordHi: md.lordHi || meta.nameHi,
          lordShortHi: md.lordShortHi || meta.shortHi,
          startUtc: md.startUtc || md.start || md.from,
          rawStartUtc: md.rawStartUtc || md.startUtc || md.start,
          endUtc: md.endUtc || md.end || md.to,
          antardashas: ads
        };
      });
      return { mds, birthUtc };
    }

    // Mathematical Vimshottari fallback from Moon longitude
    const moonLon = getPlanetLon(chart?.planets?.Mo);
    if (moonLon === null) return { mds: [], birthUtc };

    const nakLen = 360 / 27;
    const nakIdx = Math.floor(moonLon / nakLen);
    const startLord = VIMSHOTTARI_ORDER[nakIdx % 9];
    const startIdx = VIMSHOTTARI_ORDER.indexOf(startLord);
    const fracRem = 1 - ((moonLon % nakLen) / nakLen);
    const birthMs = Date.parse(birthUtc) || Date.now();
    const MS_PER_YEAR = 365.2425 * 86400 * 1000;

    const mds = [];
    let cursorMs = birthMs - (1 - fracRem) * VIMSHOTTARI_YEARS[startLord] * MS_PER_YEAR;
    for (let i = 0; i < 9; i++) {
      const code = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const yrs = VIMSHOTTARI_YEARS[code];
      const durMs = yrs * MS_PER_YEAR;
      const mdRawStart = cursorMs;
      const mdStart = i === 0 ? birthMs : cursorMs;
      const mdEnd = cursorMs + durMs;
      const meta = PLANET_META[code];

      const ads = [];
      let adCursor = mdRawStart;
      const adStartIdx = VIMSHOTTARI_ORDER.indexOf(code);
      for (let j = 0; j < 9; j++) {
        const adCode = VIMSHOTTARI_ORDER[(adStartIdx + j) % 9];
        const adDur = durMs * (VIMSHOTTARI_YEARS[adCode] / 120);
        const adRawStart = adCursor;
        const adEnd = adCursor + adDur;
        if (adEnd > birthMs) {
          const adMeta = PLANET_META[adCode];
          ads.push({
            lordCode: adCode,
            lordHi: adMeta.nameHi,
            lordShortHi: adMeta.shortHi,
            startUtc: new Date(Math.max(adRawStart, birthMs)).toISOString(),
            rawStartUtc: new Date(adRawStart).toISOString(),
            endUtc: new Date(adEnd).toISOString(),
            pratyantardashas: null
          });
        }
        adCursor = adEnd;
      }

      mds.push({
        lordCode: code,
        lordHi: meta.nameHi,
        lordShortHi: meta.shortHi,
        startUtc: new Date(mdStart).toISOString(),
        rawStartUtc: new Date(mdRawStart).toISOString(),
        endUtc: new Date(mdEnd).toISOString(),
        antardashas: ads
      });
      cursorMs = mdEnd;
    }
    return { mds, birthUtc };
  }

  function calcPratyantardashas(ad, birthUtc) {
    if (Array.isArray(ad.pratyantardashas) && ad.pratyantardashas.length) {
      return ad.pratyantardashas.map((pd) => {
        const code = resolvePlanetCode(pd.lordCode || pd.lord || pd.planet) || 'Su';
        const meta = PLANET_META[code] || { nameHi: code, shortHi: code };
        return {
          lordCode: code,
          lordHi: pd.lordHi || meta.nameHi,
          lordShortHi: pd.lordShortHi || meta.shortHi,
          startUtc: pd.startUtc || pd.start,
          endUtc: pd.endUtc || pd.end
        };
      });
    }
    const rawStartMs = Date.parse(ad.rawStartUtc || ad.startUtc);
    const endMs = Date.parse(ad.endUtc);
    const birthMs = Date.parse(birthUtc) || 0;
    if (!Number.isFinite(rawStartMs) || !Number.isFinite(endMs) || endMs <= rawStartMs) return [];

    const totalMs = endMs - rawStartMs;
    const sIdx = VIMSHOTTARI_ORDER.indexOf(ad.lordCode);
    const pds = [];
    let cursor = rawStartMs;
    for (let i = 0; i < 9; i++) {
      const code = VIMSHOTTARI_ORDER[(sIdx + i) % 9];
      const dur = totalMs * (VIMSHOTTARI_YEARS[code] / 120);
      const pdEnd = cursor + dur;
      if (pdEnd > birthMs) {
        const meta = PLANET_META[code];
        pds.push({
          lordCode: code,
          lordHi: meta.nameHi,
          lordShortHi: meta.shortHi,
          startUtc: new Date(Math.max(cursor, birthMs)).toISOString(),
          endUtc: new Date(pdEnd).toISOString()
        });
      }
      cursor = pdEnd;
    }
    return pds;
  }

  function findActiveDashaLords(mds, nowMs, birthUtc) {
    for (const md of mds) {
      const ms = Date.parse(md.startUtc);
      const me = Date.parse(md.endUtc);
      if (nowMs >= ms && nowMs <= me) {
        const lords = [md.lordCode];
        for (const ad of (md.antardashas || [])) {
          const as = Date.parse(ad.startUtc);
          const ae = Date.parse(ad.endUtc);
          if (nowMs >= as && nowMs <= ae) {
            lords.push(ad.lordCode);
            const pds = calcPratyantardashas(ad, birthUtc);
            const curPd = pds.find(pd => nowMs >= Date.parse(pd.startUtc) && nowMs <= Date.parse(pd.endUtc));
            if (curPd) lords.push(curPd.lordCode);
            break;
          }
        }
        return lords;
      }
    }
    return mds.length ? [mds[0].lordCode] : [];
  }

  function getHouseLordsForDomain(chart, domainId) {
    const ascSign = chart?.lagna?.signNum || 1;
    const def = DOMAIN_FILTERS.find(d => d.id === domainId) || DOMAIN_FILTERS[0];
    const lords = new Set(def.karakas || []);
    for (const h of def.houses) {
      const signNum = ((ascSign - 1 + (h - 1)) % 12) + 1;
      if (SIGN_LORDS[signNum]) lords.add(SIGN_LORDS[signNum]);
    }
    return lords;
  }

  function normalizeSourceTag(raw) {
    const s = String(raw || '').toLowerCase();
    if (s.includes('bphs') || s.includes('parashar')) return 'BPHS';
    if (s.includes('phala') || s.includes('mantres')) return 'Phaladeepika';
    if (!s || s === 'custom' || s.includes('guruji') || s.includes('premium') || s.includes('अनुभव')) return 'Custom';
    return String(raw).slice(0, 18);
  }

  function normalizeRule(raw, idx, originType) {
    const id = String(raw.id || raw.sutra_id || raw.rule_id || `${originType}_${idx}`);
    const headline = raw.headline || raw.title_hi || raw.title_en || raw.nameHi || raw.name || raw.simple_hi || raw.prediction_hi || 'ज्योतिषीय सूत्र';
    const shloka = raw.sanskrit_text || raw.shloka || raw.sanskrit || '';
    const meaningHi = raw.simple_hi || raw.prediction_hi || raw.detailed_meaning_hi || raw.meaning_hi || raw.descriptionHi || '';
    const meaningEn = raw.meaning_en || raw.prediction_en || raw.english_meaning || raw.descriptionEn || raw.description || '';

    let exceptions = [];
    const rawExc = raw.cancellations || raw.exceptions || raw.bhanga || raw.bhanga_yogas;
    if (Array.isArray(rawExc)) {
      exceptions = rawExc.map(x => (typeof x === 'string' ? x : (x.text || x.desc || x.title_hi || JSON.stringify(x)))).filter(Boolean);
    } else if (typeof rawExc === 'string' && rawExc.trim()) {
      try {
        const parsed = JSON.parse(rawExc);
        exceptions = Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [rawExc.trim()];
      } catch (_) {
        exceptions = [rawExc.trim()];
      }
    }

    const planets = new Set();
    [raw.planet, raw.planets, raw.lord, raw.lords, raw.karaka, raw.tags].forEach((field) => {
      if (Array.isArray(field)) {
        field.forEach(item => {
          const c = resolvePlanetCode(item);
          if (c && c !== 'Asc') planets.add(c);
        });
      } else if (typeof field === 'string') {
        field.split(/[\s,;|/]+/).forEach(tok => {
          const c = resolvePlanetCode(tok);
          if (c && c !== 'Asc') planets.add(c);
        });
      }
    });

    const houses = new Set();
    [raw.house, raw.houses, raw.bhava, raw.bhavas].forEach((field) => {
      if (Array.isArray(field)) {
        field.forEach(n => { const h = Number(n); if (h >= 1 && h <= 12) houses.add(h); });
      } else if (Number.isFinite(Number(field))) {
        const h = Number(field);
        if (h >= 1 && h <= 12) houses.add(h);
      } else if (typeof field === 'string') {
        field.split(/[\s,;|/]+/).forEach(tok => {
          const h = Number(tok.replace(/\D/g, ''));
          if (h >= 1 && h <= 12) houses.add(h);
        });
      }
    });

    const domainText = [
      raw.domain, raw.domains, raw.category, raw.topic, raw.tags,
      headline, meaningHi, meaningEn
    ].flat().filter(Boolean).join(' ').toLowerCase();

    return {
      id,
      raw,
      headline: String(headline),
      sourceTag: normalizeSourceTag(raw.source_book || raw.source || raw.book || (originType === 'yoga' ? 'BPHS' : 'Custom')),
      shloka: String(shloka || '').trim(),
      meaningHi: String(meaningHi || '').trim(),
      meaningEn: String(meaningEn || '').trim(),
      exceptions,
      planets,
      houses,
      domainText,
      isChartYoga: originType === 'yoga' || Boolean(raw.matched || raw.isActive),
      isVerified: raw.verify_status === 'verified' || raw.exec_status === 'C_EXECUTABLE'
    };
  }

  function ruleMatchesDomain(rule, domainId) {
    if (!domainId || domainId === 'All') return true;
    const kws = DOMAIN_KEYWORDS[domainId] || [];
    if (kws.some(kw => rule.domainText.includes(kw))) return true;
    const def = DOMAIN_FILTERS.find(d => d.id === domainId);
    if (def && def.houses.some(h => rule.houses.has(h))) return true;
    return false;
  }

  function rankRules(chart, cockpitState, activeDashaLords) {
    const rawSutras = Array.isArray(cockpitState.sutras) ? cockpitState.sutras : [];
    const rawYogas = Array.isArray(chart?.yogas) ? chart.yogas : [];
    const rawSiddhiRules = Array.isArray(cockpitState.bhavaSiddhi?.rules) ? cockpitState.bhavaSiddhi.rules : [];

    const allRules = [];
    const seenIds = new Set();
    const pushNormalized = (item, idx, type) => {
      if (!item || typeof item !== 'object') return;
      const nr = normalizeRule(item, idx, type);
      if (seenIds.has(nr.id)) return;
      seenIds.add(nr.id);
      allRules.push(nr);
    };

    rawYogas.forEach((y, i) => pushNormalized(y, i, 'yoga'));
    rawSiddhiRules.forEach((r, i) => pushNormalized(r, i, 'siddhi'));
    rawSutras.forEach((s, i) => pushNormalized(s, i, 'sutra'));

    const domainId = cockpitState.selectedDomain || 'All';
    const domainDef = DOMAIN_FILTERS.find(d => d.id === domainId) || DOMAIN_FILTERS[0];
    const domainHouses = new Set(domainDef.houses);
    const involvedHouseLords = getHouseLordsForDomain(chart, domainId);

    const hasUserDashaFilter = Array.isArray(cockpitState.selectedDashaLords) && cockpitState.selectedDashaLords.length > 0;
    const dashaLords = new Set(hasUserDashaFilter ? cockpitState.selectedDashaLords : activeDashaLords);
    const selectedPlanet = cockpitState.selectedPlanet || null;

    // Determine houses ruled by dashaLords in this chart
    const ascSign = chart?.lagna?.signNum || 1;
    const dashaRuledHouses = new Set();
    for (let h = 1; h <= 12; h++) {
      const sNum = ((ascSign - 1 + (h - 1)) % 12) + 1;
      const lord = SIGN_LORDS[sNum];
      if (dashaLords.has(lord)) dashaRuledHouses.add(h);
      const pData = chart?.planets?.[lord];
      if (pData && dashaLords.has(lord) && pData.houseNumber) {
        dashaRuledHouses.add(Number(pData.houseNumber));
      }
    }

    const scored = [];
    for (const rule of allRules) {
      const domainMatch = ruleMatchesDomain(rule, domainId);
      if (domainId !== 'All' && !domainMatch) continue;

      if (selectedPlanet && !rule.planets.has(selectedPlanet)) {
        const pHouse = chart?.planets?.[selectedPlanet]?.houseNumber;
        if (!pHouse || !rule.houses.has(Number(pHouse))) continue;
      }

      let dashaHits = 0;
      dashaLords.forEach((l) => { if (rule.planets.has(l)) dashaHits++; });

      let houseLordHits = 0;
      involvedHouseLords.forEach((l) => { if (rule.planets.has(l)) houseLordHits++; });
      domainHouses.forEach((h) => { if (rule.houses.has(h)) houseLordHits++; });

      let dashaHouseHits = 0;
      dashaRuledHouses.forEach((h) => { if (rule.houses.has(h)) dashaHouseHits++; });

      // Enforce (Selected Domain) AND (Active Dasha Lords OR Involved House Lords)
      if (hasUserDashaFilter && dashaHits === 0 && dashaHouseHits === 0) continue;
      if (!hasUserDashaFilter && dashaLords.size > 0 && dashaHits === 0 && houseLordHits === 0 && !rule.isChartYoga) continue;

      let score = 20;
      if (domainMatch && domainId !== 'All') score += 22;
      if (dashaHits > 0) score += Math.min(40, dashaHits * 25);
      if (dashaHouseHits > 0) score += Math.min(15, dashaHouseHits * 8);
      if (houseLordHits > 0) score += Math.min(20, houseLordHits * 10);
      if (selectedPlanet && rule.planets.has(selectedPlanet)) score += 20;
      if (rule.isChartYoga) score += 12;
      if (rule.isVerified) score += 5;
      if (rule.shloka) score += 3;

      scored.push({ ...rule, matchScore: Math.min(99, score) });
    }

    scored.sort((a, b) => b.matchScore - a.matchScore);
    return scored.slice(0, MAX_TOP_RULES);
  }

  function extractBhavaSiddhiWindows(cockpitState, domainId) {
    const byDomain = cockpitState.bhavaSiddhiByDomain;
    const source = (byDomain && byDomain[domainId]) || cockpitState.bhavaSiddhi;
    if (!source) return [];
    const rawList = Array.isArray(source)
      ? source
      : (source.windows || source.upcomingWindows || source.periods || source.items || []);
    if (!Array.isArray(rawList)) return [];

    return rawList.slice(0, 4).map((w) => {
      const startIso = w.startIso || w.startDate || w.start || w.from || '';
      const endIso = w.endIso || w.endDate || w.end || w.to || '';
      const scoreVal = w.scorePct ?? w.score ?? w.maxScore ?? w.strengthPct ?? w.probability ?? null;
      const scoreNum = scoreVal != null && Number.isFinite(Number(scoreVal)) ? Math.round(Number(scoreVal)) : null;
      const dashaPart = w.dashaHi ? (w.gradeHi ? `${w.gradeHi} · ${w.dashaHi}` : w.dashaHi) : '';
      const label = w.dashaSupport || w.dashaLabel || dashaPart || w.summaryHi || w.titleHi || '';
      return {
        startIso,
        endIso,
        rangeStr: `${startIso ? fmtDateShort(startIso) : '—'} – ${endIso ? fmtDateShort(endIso) : '—'}`,
        scoreNum,
        label: String(label || '')
      };
    });
  }

  function extractBhavaSiddhiDetails(cockpitState, domainId) {
    const byDomain = cockpitState.bhavaSiddhiByDomain;
    const source = (byDomain && byDomain[domainId]) || cockpitState.bhavaSiddhi;
    if (!source || typeof source !== 'object') {
      return { proofSummaryHi: '', ruleBadges: [] };
    }

    const curEval = source.currentEval || null;
    let proofSummaryHi = String(
      source.proofSummaryHi
      || curEval?.proofSummaryHi
      || source.summaryHi
      || ''
    ).trim();

    if (!proofSummaryHi && curEval) {
      const parts = [];
      if (curEval.gradeHi) parts.push(curEval.gradeHi);
      if (Number.isFinite(Number(curEval.score))) parts.push(`स्कोर ${Math.round(Number(curEval.score))}/100`);
      if (Number.isFinite(Number(curEval.activeCount))) parts.push(`सक्रिय नियम: ${curEval.activeCount}`);
      if (curEval.dashaSupport?.mdHi) {
        const dStr = curEval.dashaSupport.adHi
          ? `${curEval.dashaSupport.mdHi}-${curEval.dashaSupport.adHi}`
          : curEval.dashaSupport.mdHi;
        parts.push(`दशा: ${dStr}`);
      }
      proofSummaryHi = parts.join(' · ');
    }

    const rawActiveRules = Array.isArray(source.activeRules)
      ? source.activeRules
      : (Array.isArray(curEval?.activeRules) ? curEval.activeRules : []);
    const badgeSet = new Set();
    const ruleTextJoined = rawActiveRules.map(r => `${r?.titleHi || r?.title || r?.name || ''} ${r?.detailHi || r?.id || ''}`).join(' ');

    if (source.anshaSiddhi || curEval?.anshaSiddhi || source.degreeSiddhi || ruleTextJoined.includes('अंश')) {
      badgeSet.add('अंश सिद्धि');
    }
    if (source.chandraLagna || curEval?.chandraLagna || ruleTextJoined.includes('चंद्र लग्न') || ruleTextJoined.includes('चन्द्र')) {
      badgeSet.add('चंद्र लग्न');
    }
    if (source.dashaSupport?.active || curEval?.dashaSupport?.active || ruleTextJoined.includes('दशा सक्रिय')) {
      badgeSet.add('दशा सक्रिय');
    }

    if (Array.isArray(source.ruleBadges)) {
      source.ruleBadges.forEach(b => { if (b) badgeSet.add(String(b)); });
    }
    rawActiveRules.forEach((r) => {
      const label = typeof r === 'string' ? r : (r?.badgeHi || r?.shortTitleHi || r?.titleHi || r?.title || '');
      if (label) badgeSet.add(String(label).trim());
    });

    return {
      proofSummaryHi,
      ruleBadges: Array.from(badgeSet).slice(0, 6)
    };
  }

  function getStylesHtml() {
    return `
      <style id="${STYLE_ID}">
        .pl9-cockpit-grid {
          display: grid;
          grid-template-columns: minmax(0, 30fr) minmax(0, 28fr) minmax(0, 42fr);
          gap: 8px;
          align-items: stretch;
          width: 100%;
          height: 100%;
          min-height: 0;
          min-width: 0;
          overflow: hidden;
          padding: 6px;
          color: #2C1E16;
          font-family: system-ui, -apple-system, 'Noto Sans Devanagari', sans-serif;
        }
        @media (max-width: 1120px) {
          .pl9-cockpit-grid { grid-template-columns: 1fr; overflow-y: auto; }
        }
        .pl9-pane {
          display: flex;
          flex-direction: column;
          gap: 6px;
          height: 100%;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
        }
        .pl9-left-stack {
          display: grid;
          grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
          gap: 6px;
          flex: 1;
          min-height: 0;
          min-width: 0;
          padding: 6px;
          overflow: hidden;
        }
        .pl9-mid-stack {
          display: grid;
          grid-template-rows: auto minmax(0, 1fr);
          gap: 6px;
          flex: 1;
          min-height: 0;
          min-width: 0;
          padding: 6px;
          overflow: hidden;
        }
        .pl9-svg-fit {
          flex: 1;
          min-height: 0;
          min-width: 0;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 2px;
        }
        .pl9-svg-fit svg {
          max-width: 100%;
          max-height: 100%;
          width: auto !important;
          height: auto !important;
          display: block;
        }
        .pl9-card {
          background: #FFFDF8;
          border: 1px solid #DFCFAF;
          border-radius: 10px;
          box-shadow: 0 1px 3px rgba(90, 56, 28, 0.06);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          min-height: 0;
        }
        .pl9-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding: 5px 9px;
          flex-shrink: 0;
          background: linear-gradient(180deg, #FBF4E4 0%, #F4E7CC 100%);
          border-bottom: 1px solid #DFCFAF;
          font-size: 12px;
          font-weight: 700;
          color: #6B1D1D;
        }
        .pl9-card-body {
          padding: 6px 8px;
          flex: 1;
          min-height: 0;
          overflow-y: auto;
        }
        .pl9-karaka-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          margin-top: 6px;
          padding-top: 6px;
          border-top: 1px dashed #E5D6B8;
        }
        .pl9-karaka-pill {
          font-size: 10.5px;
          padding: 1px 6px;
          border-radius: 999px;
          background: #FAF2E0;
          border: 1px solid #DFCFAF;
          color: #4A2E1B;
          font-weight: 600;
        }
        .pl9-toggle-group {
          display: inline-flex;
          background: #EADBC0;
          border-radius: 6px;
          padding: 2px;
          gap: 2px;
        }
        .pl9-toggle-btn {
          border: none;
          background: transparent;
          color: #5A3E28;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 5px;
          cursor: pointer;
        }
        .pl9-toggle-btn.is-active {
          background: #7A1E1E;
          color: #FFFDF8;
        }
        .pl9-planet-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 10.5px;
        }
        .pl9-planet-table th {
          text-align: left;
          padding: 2px 4px;
          border-bottom: 1px solid #DFCFAF;
          color: #6E4F3A;
          font-size: 10px;
          font-weight: 700;
        }
        .pl9-planet-table td {
          padding: 2px 4px;
          border-bottom: 1px solid #F3E9D6;
          vertical-align: middle;
        }
        .pl9-planet-row {
          cursor: pointer;
          transition: background 0.12s ease;
        }
        .pl9-planet-row:hover { background: #FAF2E0; }
        .pl9-planet-row.is-selected {
          background: #FDE8D7;
          outline: 1px solid #C2410C;
        }
        .pl9-deg-mono {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-variant-numeric: tabular-nums;
          font-size: 11px;
          color: #3D2B1F;
          white-space: nowrap;
        }
        .pl9-dig-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 1px 6px;
          border-radius: 999px;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }
        .pl9-dig-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          display: inline-block;
        }
        .pl9-dig-exalted { background: #DCFCE7; color: #166534; }
        .pl9-dig-exalted .pl9-dig-dot { background: #16A34A; }
        .pl9-dig-own { background: #E0F2FE; color: #075985; }
        .pl9-dig-own .pl9-dig-dot { background: #0284C7; }
        .pl9-dig-friendly { background: #ECFDF5; color: #065F46; }
        .pl9-dig-friendly .pl9-dig-dot { background: #10B981; }
        .pl9-dig-neutral { background: #F5F5F4; color: #57534E; }
        .pl9-dig-neutral .pl9-dig-dot { background: #A8A29E; }
        .pl9-dig-enemy { background: #FFEDD5; color: #9A3412; }
        .pl9-dig-enemy .pl9-dig-dot { background: #EA580C; }
        .pl9-dig-debilitated { background: #FEE2E2; color: #991B1B; }
        .pl9-dig-debilitated .pl9-dig-dot { background: #DC2626; }

        .pl9-dasha-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .pl9-dasha-md {
          border: 1px solid #E5D6B8;
          border-radius: 7px;
          overflow: hidden;
          background: #FFFDF8;
        }
        .pl9-dasha-md-row, .pl9-dasha-ad-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding: 5px 8px;
          font-size: 11.5px;
          cursor: pointer;
        }
        .pl9-dasha-md-row:hover, .pl9-dasha-ad-row:hover { background: #FAF2E0; }
        .pl9-dasha-md-row.is-current { background: #FEF3C7; font-weight: 700; }
        .pl9-dasha-md-row.is-selected, .pl9-dasha-ad-row.is-selected {
          background: #FDE8D7;
          border-left: 3px solid #9A3412;
        }
        .pl9-dasha-ad-wrap {
          border-top: 1px dashed #E5D6B8;
          background: #FCF8EE;
          padding-left: 10px;
        }
        .pl9-dasha-ad-row {
          font-size: 11px;
          border-bottom: 1px solid #F3E9D6;
        }
        .pl9-dasha-ad-row.is-current { background: #FEF9C3; font-weight: 700; }
        .pl9-dasha-pd-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          padding: 5px 8px 6px 14px;
          background: #F9F3E3;
          border-bottom: 1px solid #E5D6B8;
        }
        .pl9-dasha-pd-chip {
          border: 1px solid #D9C6A3;
          background: #FFFDF8;
          border-radius: 5px;
          padding: 2px 6px;
          font-size: 10px;
          cursor: pointer;
          color: #3D2B1F;
        }
        .pl9-dasha-pd-chip.is-current {
          border-color: #D97706;
          background: #FEF3C7;
          font-weight: 700;
        }
        .pl9-dasha-pd-chip.is-selected {
          border-color: #9A3412;
          background: #FDE8D7;
          font-weight: 700;
        }

        .pl9-domain-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 5px;
          padding-bottom: 8px;
          border-bottom: 1px solid #E5D6B8;
          margin-bottom: 8px;
        }
        .pl9-domain-pill {
          border: 1px solid #D9C6A3;
          background: #FAF2E0;
          color: #4A2E1B;
          font-size: 11px;
          font-weight: 600;
          padding: 4px 9px;
          border-radius: 999px;
          cursor: pointer;
        }
        .pl9-domain-pill.is-active {
          background: #7A1E1E;
          border-color: #7A1E1E;
          color: #FFFDF8;
        }
        .pl9-siddhi-btn {
          margin-left: auto;
          border: 1px solid #B45309;
          background: linear-gradient(180deg, #FEF3C7 0%, #FDE68A 100%);
          color: #78350F;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 999px;
          cursor: pointer;
        }
        .pl9-siddhi-btn:hover { filter: brightness(0.96); }

        .pl9-active-filters {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
          margin-bottom: 8px;
        }
        .pl9-filter-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #7A1E1E;
          color: #FFFDF8;
          font-size: 11px;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 999px;
          border: none;
          cursor: pointer;
        }
        .pl9-siddhi-strip {
          background: #FFFBEB;
          border: 1px solid #F59E0B;
          border-radius: 8px;
          padding: 7px 9px;
          margin-bottom: 8px;
          font-size: 11px;
        }
        .pl9-siddhi-strip-title {
          font-weight: 700;
          color: #92400E;
          margin-bottom: 4px;
        }
        .pl9-siddhi-windows {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .pl9-siddhi-proof {
          color: #5A3E28;
          font-size: 11px;
          line-height: 1.4;
          margin-bottom: 5px;
        }
        .pl9-siddhi-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          margin-bottom: 5px;
        }
        .pl9-siddhi-badge {
          display: inline-flex;
          align-items: center;
          padding: 1px 6px;
          border-radius: 999px;
          background: #FEF3C7;
          border: 1px solid #F59E0B;
          color: #92400E;
          font-size: 10px;
          font-weight: 700;
        }
        .pl9-siddhi-win {
          background: #FFFDF8;
          border: 1px solid #FCD34D;
          border-radius: 6px;
          padding: 3px 7px;
          color: #78350F;
          font-variant-numeric: tabular-nums;
        }

        .pl9-rule-list {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .pl9-rule-card {
          border: 1px solid #DFCFAF;
          border-radius: 8px;
          background: #FFFDF8;
          overflow: hidden;
        }
        .pl9-rule-card.is-pinned {
          border-color: #B45309;
          box-shadow: 0 0 0 1px rgba(180, 83, 9, 0.2);
        }
        .pl9-rule-head {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 9px;
          cursor: pointer;
          background: #FCF7EC;
        }
        .pl9-rule-head:hover { background: #F7ECD6; }
        .pl9-rule-title {
          flex: 1;
          min-width: 0;
          font-size: 12px;
          font-weight: 700;
          color: #2C1E16;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .pl9-source-tag {
          font-size: 10px;
          font-weight: 700;
          padding: 1px 6px;
          border-radius: 4px;
          background: #EADBC0;
          color: #5A3E28;
          white-space: nowrap;
        }
        .pl9-score-tag {
          font-size: 10px;
          font-weight: 700;
          color: #166534;
          background: #DCFCE7;
          padding: 1px 5px;
          border-radius: 4px;
          font-variant-numeric: tabular-nums;
        }
        .pl9-pin-btn {
          border: 1px solid #D9C6A3;
          background: #FFFDF8;
          color: #5A3E28;
          font-size: 10.5px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 5px;
          cursor: pointer;
          white-space: nowrap;
        }
        .pl9-pin-btn.is-pinned {
          background: #B45309;
          border-color: #B45309;
          color: #FFFDF8;
        }
        .pl9-rule-body {
          padding: 9px 10px;
          border-top: 1px solid #EADBC0;
          font-size: 12px;
          line-height: 1.5;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .pl9-shloka-box {
          background: #FAF2E0;
          border-left: 3px solid #9A3412;
          padding: 6px 9px;
          font-size: 12px;
          color: #5A1E1E;
          border-radius: 0 6px 6px 0;
          white-space: pre-wrap;
        }
        .pl9-meaning-hi { color: #2C1E16; }
        .pl9-meaning-en { color: #57534E; font-size: 11.5px; }
        .pl9-bhanga-box {
          background: #FEF2F2;
          border: 1px solid #FCA5A5;
          border-left: 3px solid #DC2626;
          color: #991B1B;
          border-radius: 6px;
          padding: 6px 9px;
          font-size: 11.5px;
        }
        .pl9-empty-msg {
          padding: 18px 12px;
          text-align: center;
          color: #78716C;
          font-size: 12px;
        }
      </style>
    `;
  }

  function renderLeftPane(chart, st, helpers) {
    const charaMap = computeCharaKarakas(chart);
    const d1Houses = buildD1HousesWithKarakas(chart, charaMap);
    const d1Svg = renderChartSvg(d1Houses, true, helpers);

    const karakaLegend = CHARA_KARAKA_DEFS.map((def) => {
      const pCode = Object.keys(charaMap).find(k => charaMap[k] === def.code);
      if (!pCode) return '';
      const pHi = PLANET_META[pCode]?.nameHi || pCode;
      return `<span class="pl9-karaka-pill" title="${esc(def.hi)}">${esc(def.code)}: ${esc(pHi)}</span>`;
    }).filter(Boolean).join('');

    const isBhava = st.bottomChartMode === 'BHAVA';
    const bottomHouses = isBhava ? buildBhavaChalitHouses(chart) : buildD9Houses(chart);
    const bottomSvg = renderChartSvg(bottomHouses, isBhava, helpers);
    const lagnaSignNum = chart?.lagna?.signNum || 1;

    return `
      <div class="pl9-pane" data-cc-pane="left">
        <div class="pl9-left-stack">
          <section class="pl9-card">
            <header class="pl9-card-head">
              <span>लग्न कुंडली (D1) · ${esc(SIGN_NAMES_HI[lagnaSignNum] || '')}</span>
              <span style="font-size:10px;color:#78350F">अंश · (R)/(C) · चर कारक</span>
            </header>
            <div class="pl9-card-body" style="display:flex;flex-direction:column;min-height:0;overflow:hidden;padding:4px 6px;">
              <div class="pl9-svg-fit">${d1Svg}</div>
              ${karakaLegend ? `<div class="pl9-karaka-strip" style="flex-shrink:0;margin-top:3px;padding-top:3px;">${karakaLegend}</div>` : ''}
            </div>
          </section>

          <section class="pl9-card">
            <header class="pl9-card-head">
              <span>${isBhava ? 'भाव चलित (Bhava Chalit)' : 'नवमांश कुंडली (D9)'}</span>
              <div class="pl9-toggle-group" role="tablist" aria-label="D9 or Bhava Chalit">
                <button type="button" class="pl9-toggle-btn ${!isBhava ? 'is-active' : ''}" data-cc-action="toggle-bottom-chart" data-mode="D9">D9 (नवमांश)</button>
                <button type="button" class="pl9-toggle-btn ${isBhava ? 'is-active' : ''}" data-cc-action="toggle-bottom-chart" data-mode="BHAVA">Bhava Chalit (भाव चलित)</button>
              </div>
            </header>
            <div class="pl9-card-body" style="display:flex;flex-direction:column;min-height:0;overflow:hidden;padding:4px 6px;">
              <div class="pl9-svg-fit">${bottomSvg}</div>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  function renderMiddlePane(rec, chart, st) {
    const charaMap = computeCharaKarakas(chart);
    const planetRows = PLANET_CODES_10.map((code) => {
      const isAsc = code === 'Asc';
      const p = isAsc ? chart?.lagna : chart?.planets?.[code];
      if (!p) return '';
      const meta = PLANET_META[code];
      const signNum = p.signNum || 1;
      const signLabel = SIGN_NAMES_HI[signNum] || SIGN_NAMES_EN[signNum] || '—';
      const degStr = formatDms(p);
      const nakStr = p.nakshatraHi
        ? `${p.nakshatraHi}-${p.pada || 1}`
        : (p.nakshatra ? `${p.nakshatra}-${p.pada || 1}` : '—');
      const digKey = String(p.dignity || 'neutral').toLowerCase();
      const digInfo = DIGNITY_MAP[digKey] || DIGNITY_MAP.neutral;
      const flags = `${!isAsc && p.retrograde && code !== 'Ra' && code !== 'Ke' ? ' (R)' : ''}${!isAsc && p.combust ? ' (C)' : ''}`;
      const karakaBadge = !isAsc && charaMap[code] ? ` <span style="font-size:9.5px;color:#78350F;font-weight:700">[${esc(charaMap[code])}]</span>` : '';
      const isSelected = !isAsc && st.selectedPlanet === code;

      return `
        <tr class="pl9-planet-row ${isSelected ? 'is-selected' : ''}" ${!isAsc ? `data-cc-action="select-planet" data-planet="${esc(code)}"` : ''}>
          <td><strong style="color:${meta.color}">${esc(meta.nameHi)}</strong><span style="font-size:10px;color:#991B1B">${esc(flags)}</span>${karakaBadge}</td>
          <td>${esc(signLabel)}</td>
          <td class="pl9-deg-mono">${esc(degStr)}</td>
          <td>${esc(nakStr)}</td>
          <td>${isAsc ? '<span class="pl9-dig-badge pl9-dig-own"><span class="pl9-dig-dot"></span>लग्न</span>' : `<span class="pl9-dig-badge pl9-dig-${digInfo.cls}"><span class="pl9-dig-dot"></span>${esc(digInfo.labelHi)}</span>`}</td>
        </tr>
      `;
    }).join('');

    const nowMs = Date.now();
    const { mds, birthUtc } = resolveDashaTree(rec, chart);
    let curMdIdx = mds.findIndex(md => nowMs >= Date.parse(md.startUtc) && nowMs <= Date.parse(md.endUtc));
    if (curMdIdx < 0) curMdIdx = 0;
    const expandedMdIdx = st.expandedMdIdx !== null ? st.expandedMdIdx : curMdIdx;

    const dashaHtml = mds.length ? mds.map((md, mIdx) => {
      const isCurMd = mIdx === curMdIdx;
      const isExpMd = mIdx === expandedMdIdx;
      const isSelMd = st.selectedDashaLords.length === 1 && st.selectedDashaLords[0] === md.lordCode;
      const mdColor = PLANET_META[md.lordCode]?.color || '#2C1E16';

      let adHtml = '';
      if (isExpMd && Array.isArray(md.antardashas)) {
        adHtml = md.antardashas.map((ad, aIdx) => {
          const adKey = `${mIdx}:${aIdx}`;
          const isCurAd = nowMs >= Date.parse(ad.startUtc) && nowMs <= Date.parse(ad.endUtc);
          const isExpAd = st.expandedAdKey === adKey || (st.expandedAdKey === null && isCurAd);
          const isSelAd = st.selectedDashaLords.length === 2
            && st.selectedDashaLords[0] === md.lordCode
            && st.selectedDashaLords[1] === ad.lordCode;

          let pdHtml = '';
          if (isExpAd) {
            const pds = calcPratyantardashas(ad, birthUtc);
            pdHtml = `
              <div class="pl9-dasha-pd-wrap">
                ${pds.map((pd) => {
                  const isCurPd = nowMs >= Date.parse(pd.startUtc) && nowMs <= Date.parse(pd.endUtc);
                  const isSelPd = st.selectedDashaLords.length === 3
                    && st.selectedDashaLords[0] === md.lordCode
                    && st.selectedDashaLords[1] === ad.lordCode
                    && st.selectedDashaLords[2] === pd.lordCode;
                  return `
                    <button type="button"
                      class="pl9-dasha-pd-chip ${isCurPd ? 'is-current' : ''} ${isSelPd ? 'is-selected' : ''}"
                      data-cc-action="dasha-pd"
                      data-lords="${esc(`${md.lordCode},${ad.lordCode},${pd.lordCode}`)}">
                      ${esc(md.lordShortHi)}-${esc(ad.lordShortHi)}-<strong>${esc(pd.lordShortHi)}</strong>
                      <span style="opacity:0.75">(${esc(fmtDateShort(pd.endUtc))})</span>
                    </button>
                  `;
                }).join('')}
              </div>
            `;
          }

          return `
            <div class="pl9-dasha-ad-row ${isCurAd ? 'is-current' : ''} ${isSelAd ? 'is-selected' : ''}"
                 data-cc-action="dasha-ad"
                 data-ad-key="${esc(adKey)}"
                 data-lords="${esc(`${md.lordCode},${ad.lordCode}`)}">
              <span>${isExpAd ? '▾' : '▸'} <strong>${esc(md.lordShortHi)}–${esc(ad.lordHi)}</strong></span>
              <span class="pl9-deg-mono" style="font-size:10px">${esc(fmtDateShort(ad.startUtc))} → ${esc(fmtDateShort(ad.endUtc))}</span>
            </div>
            ${pdHtml}
          `;
        }).join('');
        adHtml = `<div class="pl9-dasha-ad-wrap">${adHtml}</div>`;
      }

      return `
        <div class="pl9-dasha-md">
          <div class="pl9-dasha-md-row ${isCurMd ? 'is-current' : ''} ${isSelMd ? 'is-selected' : ''}"
               data-cc-action="dasha-md"
               data-md-idx="${mIdx}"
               data-lord="${esc(md.lordCode)}">
            <span style="color:${mdColor}">${isExpMd ? '▾' : '▸'} <strong>${esc(md.lordHi)} महादशा</strong></span>
            <span class="pl9-deg-mono" style="font-size:10px">${esc(fmtDateShort(md.startUtc))} → ${esc(fmtDateShort(md.endUtc))}</span>
          </div>
          ${adHtml}
        </div>
      `;
    }).join('') : '<div class="pl9-empty-msg">विंशोत्तरी दशा डेटा उपलब्ध नहीं है।</div>';

    return `
      <div class="pl9-pane" data-cc-pane="middle">
        <div class="pl9-mid-stack">
          <section class="pl9-card" style="min-height:0;overflow:visible;">
            <header class="pl9-card-head">
              <span>ग्रह स्पष्ट एवं बल (Planetary Matrix)</span>
              <span style="font-size:10px;color:#78350F">फ़िल्टर हेतु ग्रह पर क्लिक करें</span>
            </header>
            <div class="pl9-card-body" style="padding:2px 4px;overflow:visible;flex:0 0 auto;">
              <table class="pl9-planet-table">
                <thead>
                  <tr>
                    <th>Planet</th>
                    <th>Sign</th>
                    <th>Degree</th>
                    <th>Nakshatra-Pada</th>
                    <th>Dignity</th>
                  </tr>
                </thead>
                <tbody>${planetRows}</tbody>
              </table>
            </div>
          </section>

          <section class="pl9-card" style="min-height:0;display:flex;flex-direction:column;">
            <header class="pl9-card-head">
              <span>विंशोत्तरी दशा (MD &gt; AD &gt; PD)</span>
              <span style="font-size:10px;color:#78350F">दशा क्लिक = सूत्र फ़िल्टर</span>
            </header>
            <div class="pl9-card-body" style="flex:1;min-height:0;overflow-y:auto;">
              <div class="pl9-dasha-list">${dashaHtml}</div>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  function renderRightPane(rec, chart, st) {
    const { mds, birthUtc } = resolveDashaTree(rec, chart);
    const activeDashaLords = findActiveDashaLords(mds, Date.now(), birthUtc);
    const rankedRules = rankRules(chart, st, activeDashaLords);

    const domainBarHtml = DOMAIN_FILTERS.map((d) => {
      const isAct = st.selectedDomain === d.id;
      return `<button type="button" class="pl9-domain-pill ${isAct ? 'is-active' : ''}" data-cc-action="select-domain" data-domain="${esc(d.id)}">${esc(d.label)}</button>`;
    }).join('') + `<button type="button" class="pl9-siddhi-btn" data-cc-action="run-bhava-siddhi" data-domain="${esc(st.selectedDomain)}">⚡ भाव सिद्धि काल</button>`;

    const filterChips = [];
    if (st.selectedDashaLords.length) {
      const lordsHi = st.selectedDashaLords.map(c => PLANET_META[c]?.nameHi || c).join('–');
      filterChips.push(`<button type="button" class="pl9-filter-chip" data-cc-action="clear-dasha-filter">फ़िल्टर सक्रिय: ${esc(lordsHi)} ×</button>`);
    }
    if (st.selectedPlanet) {
      const pHi = PLANET_META[st.selectedPlanet]?.nameHi || st.selectedPlanet;
      filterChips.push(`<button type="button" class="pl9-filter-chip" data-cc-action="clear-planet-filter">ग्रह फ़िल्टर: ${esc(pHi)} ×</button>`);
    }

    let siddhiStripHtml = '';
    if (st.showBhavaSiddhi) {
      const windows = extractBhavaSiddhiWindows(st, st.selectedDomain);
      const { proofSummaryHi, ruleBadges } = extractBhavaSiddhiDetails(st, st.selectedDomain);
      const badgesHtml = ruleBadges.length
        ? `<div class="pl9-siddhi-badges">${ruleBadges.map(b => `<span class="pl9-siddhi-badge">${esc(b)}</span>`).join('')}</div>`
        : '';
      const proofHtml = proofSummaryHi
        ? `<div class="pl9-siddhi-proof">${esc(proofSummaryHi)}</div>`
        : '';
      const winHtml = windows.length
        ? windows.map(w => `
            <div class="pl9-siddhi-win">
              <strong>${esc(w.rangeStr)}</strong>
              ${w.scoreNum !== null ? `<span> (${w.scoreNum}%)</span>` : ''}
              ${w.label ? `<span style="color:#57534E"> · ${esc(w.label)}</span>` : ''}
            </div>
          `).join('')
        : '<span style="color:#78716C">इस भाव/क्षेत्र के लिए आगामी शुभ गोचर-दशा खिड़कियां स्कैन की जा रही हैं...</span>';
      siddhiStripHtml = `
        <div class="pl9-siddhi-strip">
          <div class="pl9-siddhi-strip-title">⚡ भाव सिद्धि काल (${esc(st.selectedDomain)})</div>
          ${proofHtml}
          ${badgesHtml}
          <div class="pl9-siddhi-windows">${winHtml}</div>
        </div>
      `;
    }

    const rulesHtml = rankedRules.length ? rankedRules.map((rule) => {
      const isExpanded = st.expandedRuleIds.has(rule.id);
      const isPinned = st.pinnedIds.has(rule.id);
      const bhangaHtml = rule.exceptions.length
        ? `<div class="pl9-bhanga-box"><strong>भंग / अपवाद (Exceptions):</strong> ${rule.exceptions.map(e => esc(e)).join(' • ')}</div>`
        : '';
      const bodyHtml = isExpanded ? `
        <div class="pl9-rule-body">
          ${rule.shloka ? `<div class="pl9-shloka-box">${esc(rule.shloka)}</div>` : ''}
          ${rule.meaningHi ? `<div class="pl9-meaning-hi"><strong>व्यावहारिक फलित (हिन्दी):</strong> ${esc(rule.meaningHi)}</div>` : ''}
          ${rule.meaningEn ? `<div class="pl9-meaning-en"><strong>Meaning (English):</strong> ${esc(rule.meaningEn)}</div>` : ''}
          ${bhangaHtml}
        </div>
      ` : '';

      return `
        <article class="pl9-rule-card ${isPinned ? 'is-pinned' : ''}" data-rule-id="${esc(rule.id)}">
          <div class="pl9-rule-head" data-cc-action="toggle-rule" data-rule-id="${esc(rule.id)}">
            <span>${isExpanded ? '▾' : '▸'}</span>
            <div class="pl9-rule-title" title="${esc(rule.headline)}">${esc(rule.headline)}</div>
            <span class="pl9-source-tag">${esc(rule.sourceTag)}</span>
            <span class="pl9-score-tag">${rule.matchScore}%</span>
            <button type="button" class="pl9-pin-btn ${isPinned ? 'is-pinned' : ''}" data-cc-action="toggle-pin" data-rule-id="${esc(rule.id)}" aria-pressed="${isPinned ? 'true' : 'false'}">📌 ${isPinned ? 'Pinned' : 'Pin'}</button>
          </div>
          ${bodyHtml}
        </article>
      `;
    }).join('') : '<div class="pl9-empty-msg">चयनित फ़िल्टर के अनुसार कोई सूत्र नहीं मिला। फ़िल्टर रीसेट करें या "All" चुनें।</div>';

    return `
      <div class="pl9-pane" data-cc-pane="right">
        <section class="pl9-card" style="flex:1;">
          <header class="pl9-card-head">
            <span>स्मार्ट सूत्र एवं फलित इंजन (Top ${rankedRules.length})</span>
            <span style="font-size:10.5px;color:#78350F">Pinned: ${st.pinnedIds.size}</span>
          </header>
          <div class="pl9-card-body">
            <div class="pl9-domain-bar">${domainBarHtml}</div>
            ${filterChips.length ? `<div class="pl9-active-filters">${filterChips.join('')}</div>` : ''}
            ${siddhiStripHtml}
            <div class="pl9-rule-list">${rulesHtml}</div>
          </div>
        </section>
      </div>
    `;
  }

  function renderConsultationCockpit(rec, chart, cockpitState, helpers) {
    const st = normalizeState(cockpitState);
    const safeChart = chart || rec?.chart || {};
    const safeHelpers = helpers || {};

    const html = `
      ${getStylesHtml()}
      <div class="pl9-cockpit-grid" data-cc-root="1">
        ${renderLeftPane(safeChart, st, safeHelpers)}
        ${renderMiddlePane(rec, safeChart, st)}
        ${renderRightPane(rec, safeChart, st)}
      </div>
    `;

    renderConsultationCockpit._lastCtx = { rec, chart: safeChart, cockpitState: st, helpers: safeHelpers };
    return html;
  }

  function bindConsultationCockpitEvents(container, opts = {}) {
    if (!container) return;

    const ctx = opts.rec || opts.chart || opts.cockpitState
      ? {
          rec: opts.rec || renderConsultationCockpit._lastCtx?.rec,
          chart: opts.chart || opts.rec?.chart || renderConsultationCockpit._lastCtx?.chart || {},
          cockpitState: normalizeState(opts.cockpitState || renderConsultationCockpit._lastCtx?.cockpitState),
          helpers: opts.helpers || renderConsultationCockpit._lastCtx?.helpers || {}
        }
      : (renderConsultationCockpit._lastCtx || { rec: null, chart: {}, cockpitState: normalizeState({}), helpers: {} });

    containerCtxMap.set(container, { ctx, opts });

    if (boundContainerMap.has(container)) return;
    boundContainerMap.set(container, true);

    const rerender = () => {
      const current = containerCtxMap.get(container);
      if (!current) return;
      if (typeof current.opts.rerender === 'function') {
        current.opts.rerender(current.ctx.cockpitState);
        return;
      }
      container.innerHTML = renderConsultationCockpit(
        current.ctx.rec,
        current.ctx.chart,
        current.ctx.cockpitState,
        current.ctx.helpers
      );
    };

    container.addEventListener('click', (ev) => {
      const target = ev.target && ev.target.closest ? ev.target.closest('[data-cc-action]') : null;
      if (!target || !container.contains(target)) return;

      const current = containerCtxMap.get(container);
      if (!current) return;
      const { ctx: c, opts: o } = current;
      const st = c.cockpitState;
      const action = target.getAttribute('data-cc-action');

      if (action === 'toggle-bottom-chart') {
        const mode = target.getAttribute('data-mode');
        if (mode === 'D9' || mode === 'BHAVA') {
          st.bottomChartMode = mode;
          if (typeof o.onStateChange === 'function') o.onStateChange(st);
          rerender();
        }
        return;
      }

      if (action === 'select-planet') {
        const pCode = target.getAttribute('data-planet');
        st.selectedPlanet = st.selectedPlanet === pCode ? null : pCode;
        if (typeof o.onSelectPlanet === 'function') o.onSelectPlanet(st.selectedPlanet, st);
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'clear-planet-filter') {
        st.selectedPlanet = null;
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'dasha-md') {
        const mIdx = Number(target.getAttribute('data-md-idx'));
        const lord = target.getAttribute('data-lord');
        st.expandedMdIdx = st.expandedMdIdx === mIdx ? -1 : mIdx;
        st.expandedAdKey = null;
        if (lord) st.selectedDashaLords = [lord];
        if (typeof o.onSelectDasha === 'function') o.onSelectDasha(st.selectedDashaLords, st);
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'dasha-ad') {
        const adKey = target.getAttribute('data-ad-key');
        const lords = String(target.getAttribute('data-lords') || '').split(',').filter(Boolean);
        st.expandedAdKey = st.expandedAdKey === adKey ? '' : adKey;
        if (lords.length) st.selectedDashaLords = lords;
        if (typeof o.onSelectDasha === 'function') o.onSelectDasha(st.selectedDashaLords, st);
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'dasha-pd') {
        const lords = String(target.getAttribute('data-lords') || '').split(',').filter(Boolean);
        if (lords.length) st.selectedDashaLords = lords;
        if (typeof o.onSelectDasha === 'function') o.onSelectDasha(st.selectedDashaLords, st);
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'clear-dasha-filter') {
        st.selectedDashaLords = [];
        if (typeof o.onSelectDasha === 'function') o.onSelectDasha(st.selectedDashaLords, st);
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'select-domain') {
        const dom = target.getAttribute('data-domain') || 'All';
        st.selectedDomain = dom;
        if (typeof o.onSelectDomain === 'function') o.onSelectDomain(dom, st);
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'run-bhava-siddhi') {
        const dom = target.getAttribute('data-domain') || st.selectedDomain || 'All';
        st.showBhavaSiddhi = true;
        if (typeof o.onRunBhavaSiddhi === 'function') o.onRunBhavaSiddhi(dom, st);
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'toggle-pin') {
        ev.stopPropagation();
        const ruleId = target.getAttribute('data-rule-id');
        if (!ruleId) return;
        const willPin = !st.pinnedIds.has(ruleId);
        if (willPin) st.pinnedIds.add(ruleId);
        else st.pinnedIds.delete(ruleId);

        const allRaw = [
          ...(Array.isArray(c.chart?.yogas) ? c.chart.yogas : []),
          ...(Array.isArray(st.sutras) ? st.sutras : [])
        ];
        const matchedRule = allRaw.find((r, i) => String(r?.id || r?.sutra_id || r?.rule_id || `sutra_${i}`) === ruleId)
          || { id: ruleId };
        if (typeof o.onTogglePin === 'function') o.onTogglePin(matchedRule, willPin, st);
        if (typeof o.onStateChange === 'function') o.onStateChange(st);
        rerender();
        return;
      }

      if (action === 'toggle-rule') {
        const ruleId = target.getAttribute('data-rule-id');
        if (!ruleId) return;
        if (st.expandedRuleIds.has(ruleId)) st.expandedRuleIds.delete(ruleId);
        else st.expandedRuleIds.add(ruleId);
        rerender();
      }
    });
  }

  const api = {
    renderConsultationCockpit,
    bindConsultationCockpitEvents
  };

  global.ConsultationCockpit = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
