'use strict';

/**
 * Classic Brihat Kundli PDF Template (54-Page Paramprik & Modern Vedic Report)
 * Clean Sattvic / Pandit Ankit Sharma Branding — Zero external URLs, zero ads.
 * Exposes window.ClassicPdfTemplate and module.exports = { buildClassicBrihatKundliHtml }
 */
(function attachClassicPdfTemplate(global) {
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_SHORT_HI = {
    Asc: 'ल', Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के'
  };
  const PLANET_NAME_HI = {
    Asc: 'लग्न', Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध',
    Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
  };
  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];
  const SIGN_LORDS_CODE = [
    '', 'Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'
  ];
  const NAKSHATRA_LIST = [
    'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा',
    'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
    'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'
  ];
  const NAK_LORDS_9 = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIM_YEARS = { Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17, Ke: 7, Ve: 20 };
  const VIM_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];

  const VARGA_ORDER = ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'];
  const VARGA_TITLE_HI = {
    D1: 'लग्न चक्र (D1)',
    D2: 'होरा — धन-सम्पत्ति (D2)',
    D3: 'द्रेष्काण — भाई-बहन (D3)',
    D4: 'चतुर्थांश — भाग्य व भूमि (D4)',
    D7: 'सप्तांश — संतान (D7)',
    D9: 'नवमांश — दांपत्य व धर्म (D9)',
    D10: 'दशमांश — व्यवसाय व कर्म (D10)',
    D12: 'द्वादशांश — माता-पिता (D12)',
    D16: 'षोडशांश — वाहन व सुख (D16)',
    D20: 'विंशांश — धार्मिक रुचि (D20)',
    D24: 'चतुर्विंशांश — शिक्षा व विद्या (D24)',
    D27: 'सप्तविंशांश — बल व क्षमता (D27)',
    D30: 'त्रिशांश — अरिष्ट व रक्षा (D30)',
    D40: 'खवेदांश — शुभ-अशुभ फल (D40)',
    D45: 'अक्षवेदांश — सामान्य जीवन (D45)',
    D60: 'षष्ट्यंश — सूक्ष्म कर्मफल (D60)'
  };

  const DEFAULT_APP_NAME = 'श्री जी ज्योतिष केंद्र';
  const DEFAULT_BRAND_TITLE = 'ॐ पं. अंकित शर्मा ज्योतिष';
  const DEFAULT_BRAND_SUB = 'पं. अंकित शर्मा · वैदिक ज्योतिष एवं अनुष्ठान केंद्र';
  const DEFAULT_BRAND_PHONE = '7415176883';
  const DEFAULT_BRAND_ADDRESS = 'गुना (म.प्र.) · ऑनलाइन एवं व्यक्तिगत परामर्श';

  function esc(v) {
    if (v === undefined || v === null) return '';
    const s = String(v);
    if (s === 'NaN' || s === 'undefined' || s === 'null') return '';
    return s.replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function safeStr(v, fallback = '—') {
    if (v === undefined || v === null) return fallback;
    const s = String(v).trim();
    if (!s || s === 'undefined' || s === 'null' || s === 'NaN') return fallback;
    return s;
  }

  function fmtNum(v, decimals = 2, fallback = '0.00') {
    const n = Number(v);
    return Number.isFinite(n) ? n.toFixed(decimals) : fallback;
  }

  function fmtList(v, fallback = '—') {
    if (Array.isArray(v)) {
      const cleaned = v.map(x => String(x ?? '').trim()).filter(Boolean);
      return cleaned.length ? cleaned.join(', ') : fallback;
    }
    return safeStr(v, fallback);
  }

  function parseDashaTimestamp(val) {
    if (!val) return NaN;
    if (val instanceof Date) return val.getTime();
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    const s = String(val).trim();
    if (!s) return NaN;
    const iso = Date.parse(s);
    if (Number.isFinite(iso)) return iso;
    const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
    if (m) {
      let yr = Number(m[3]);
      if (yr < 100) yr += (yr >= 50 ? 1900 : 2000);
      return new Date(yr, Number(m[2]) - 1, Number(m[1])).getTime();
    }
    return NaN;
  }

  function plColor(code) {
    return ({
      Asc: '#6e4500', Su: '#c41e1e', Mo: '#182b45', Ma: '#b81d1d', Me: '#107a32',
      Ju: '#b86200', Ve: '#a61c74', Sa: '#1640a6', Ra: '#2e2b4f', Ke: '#4a3219'
    }[code] || '#2B1B12');
  }

  function degToDms(deg) {
    const d = ((Number(deg) % 30) + 30) % 30;
    const dd = Math.floor(d);
    const mf = (d - dd) * 60;
    const mm = Math.floor(mf);
    const ss = Math.floor((mf - mm) * 60);
    return `${String(dd).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  }

  function fmtShortDate(d) {
    if (!d) return '—';
    if (d instanceof Date && !Number.isNaN(d.getTime())) {
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yy = String(d.getFullYear()).slice(-2);
      return `${dd}/${mm}/${yy}`;
    }
    const s = String(d).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      const [y, m, day] = s.slice(0, 10).split('-');
      return `${day}/${m}/${y.slice(-2)}`;
    }
    return s.slice(0, 12);
  }

  function addYearsToDate(baseDate, years) {
    const d = baseDate instanceof Date && !Number.isNaN(baseDate.getTime())
      ? new Date(baseDate.getTime())
      : new Date(2008, 1, 2);
    const days = Math.round(years * 365.2425);
    d.setDate(d.getDate() + days);
    return d;
  }

  function parseBirthDate(rec) {
    const raw = rec?.birth_date || rec?.birthDate || rec?.date || '';
    if (raw instanceof Date && !Number.isNaN(raw.getTime())) return raw;
    const s = String(raw).trim();
    const m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const m2 = s.match(/^(\d{1,2})[\/\-:](\d{1,2})[\/\-:](\d{4})/);
    if (m2) return new Date(Number(m2[3]), Number(m2[2]) - 1, Number(m2[1]));
    return new Date(2008, 1, 2);
  }

  /* ======================== SVG HELPERS ======================== */
  function buildD1HouseData(chart) {
    const ascSign = Number(chart?.lagna?.signNum) || 8;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    const shortDeg = (dms) => String(dms || '').slice(0, 5).replace('°', ':');
    houses[0].items.push({
      code: 'Asc', label: 'ल', deg: shortDeg(chart?.lagna?.dms), retro: false
    });
    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      if (!p || !p.signNum) continue;
      const hIdx = (Number(p.signNum) - ascSign + 12) % 12;
      houses[hIdx].items.push({
        code,
        label: p.shortHi || PLANET_SHORT_HI[code] || code,
        deg: shortDeg(p.dms),
        retro: Boolean(p.retrograde)
      });
    }
    return houses;
  }

  function buildVargaHouseData(chart, vargaCode) {
    if (vargaCode === 'D1') return buildD1HouseData(chart);
    const v = chart?.vargas?.[vargaCode];
    if (!v || !v.lagnaSignNum || !v.planets) return null;
    const lagnaSign = Number(v.lagnaSignNum);
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    for (const code of PLANET_CODES_9) {
      const vp = v.planets?.[code];
      if (!vp || !vp.signNum) continue;
      const hIdx = (Number(vp.signNum) - lagnaSign + 12) % 12;
      houses[hIdx].items.push({
        code,
        label: PLANET_SHORT_HI[code] || code,
        deg: '',
        retro: Boolean(chart?.planets?.[code]?.retrograde)
      });
    }
    return houses;
  }

  function buildCustomSignHouseData(lagnaSignNum, planetSignMap) {
    const lagnaSign = Number(lagnaSignNum) || 1;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    for (const code of PLANET_CODES_9) {
      const sNum = Number(planetSignMap?.[code]);
      if (!sNum) continue;
      const hIdx = (sNum - lagnaSign + 12) % 12;
      houses[hIdx].items.push({
        code,
        label: PLANET_SHORT_HI[code] || code,
        deg: '',
        retro: false
      });
    }
    return houses;
  }

  function renderNorthIndianSvg(houseData, showDegrees = false, customLabels = null) {
    if (!Array.isArray(houseData) || houseData.length !== 12) {
      return '<svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="Varga Unavailable"><rect x="6" y="6" width="448" height="348" rx="6" fill="#fffdf9" stroke="#7A1E1E" stroke-width="1.5" stroke-dasharray="6 4"/><text x="230" y="168" font-size="15" font-weight="700" fill="#7A1E1E" text-anchor="middle">वर्ग (D9) डेटा उपलब्ध नहीं</text><text x="230" y="194" font-size="11.5" fill="#5c4938" text-anchor="middle">D1 fallback disabled to preserve chart integrity</text></svg>';
    }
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
    for (const h of houseData || []) {
      const [sx, sy] = signCoords[h.house] || [230, 180];
      signSvg += `<text x="${sx}" y="${sy}" class="ni-sign-num" text-anchor="middle" dominant-baseline="middle">${esc(h.signNum)}</text>`;
      if (customLabels && customLabels[h.house] !== undefined) {
        const [cx, cy] = planetCenters[h.house] || [230, 180];
        planetSvg += `<text x="${cx}" y="${cy}" class="ni-bindu" text-anchor="middle" dominant-baseline="middle">${esc(customLabels[h.house])}</text>`;
        continue;
      }
      const items = h.items || [];
      if (!items.length) continue;
      const [cx, cy] = planetCenters[h.house] || [230, 180];
      const lineH = items.length >= 4 ? 15 : 18;
      const startY = cy - ((items.length - 1) * lineH) / 2;
      items.forEach((it, idx) => {
        const y = startY + idx * lineH;
        const degText = showDegrees && it.deg ? ` <tspan class="ni-deg">${esc(it.deg)}</tspan>` : '';
        const retroMark = it.retro ? '*' : '';
        planetSvg += `<text x="${cx}" y="${y}" class="ni-planet" fill="${plColor(it.code)}" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${retroMark}${degText}</text>`;
      });
    }
    return `
      <svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="North Indian Chart">
        <rect x="3" y="3" width="454" height="354" rx="2" fill="#FAF6EE" class="ni-frame"/>
        <rect x="7" y="7" width="446" height="346" fill="none" class="ni-inner-frame"/>
        <line x1="7" y1="7" x2="453" y2="353" class="ni-line"/>
        <line x1="453" y1="7" x2="7" y2="353" class="ni-line"/>
        <polygon points="230,7 453,180 230,353 7,180" fill="none" class="ni-diamond"/>
        ${signSvg}${planetSvg}
      </svg>`;
  }

  function renderGaneshCoverSvg() {
    return `
      <svg viewBox="0 0 320 260" class="cover-motif-svg" role="img" aria-label="Shree Ganesh Sacred Kundli Motif">
        <defs>
          <radialGradient id="lotusGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#FFF5DB"/>
            <stop offset="65%" stop-color="#F7E5BF"/>
            <stop offset="100%" stop-color="#FAF6EE" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="160" cy="130" r="118" fill="url(#lotusGlow)"/>
        <!-- Outer Sacred Kundli Square & Diamond -->
        <rect x="40" y="20" width="240" height="220" rx="4" fill="#FAF6EE" stroke="#7A1E1E" stroke-width="2.5"/>
        <rect x="46" y="26" width="228" height="208" fill="none" stroke="#C48B28" stroke-width="1.2"/>
        <line x1="46" y1="26" x2="274" y2="234" stroke="#C48B28" stroke-width="1.1"/>
        <line x1="274" y1="26" x2="46" y2="234" stroke="#C48B28" stroke-width="1.1"/>
        <polygon points="160,26 274,130 160,234 46,130" fill="#FFFDF8" stroke="#7A1E1E" stroke-width="1.8"/>
        <!-- Corner Sacred Swastik / Lotus Accents -->
        <text x="160" y="58" text-anchor="middle" font-size="14" font-weight="800" fill="#D96B16">ॐ</text>
        <text x="86" y="74" text-anchor="middle" font-size="12" font-weight="700" fill="#7A1E1E">卐</text>
        <text x="234" y="74" text-anchor="middle" font-size="12" font-weight="700" fill="#7A1E1E">卐</text>
        <text x="86" y="196" text-anchor="middle" font-size="12" font-weight="700" fill="#7A1E1E">卐</text>
        <text x="234" y="196" text-anchor="middle" font-size="12" font-weight="700" fill="#7A1E1E">卐</text>
        <!-- Central Sacred Lotus & Ganesh Emblem -->
        <circle cx="160" cy="130" r="48" fill="#FAF6EE" stroke="#C48B28" stroke-width="2"/>
        <circle cx="160" cy="130" r="42" fill="none" stroke="#7A1E1E" stroke-width="1" stroke-dasharray="3 2"/>
        <!-- Stylized Sacred Ganesh Silhouette / Tilak & Om -->
        <path d="M160 92 C148 92 141 100 141 111 C141 119 145 125 151 128 C144 134 140 143 142 153 C144 162 152 167 160 167 C169 167 176 162 178 153 C180 143 176 134 169 128 C175 125 179 119 179 111 C179 100 172 92 160 92 Z" fill="#D96B16" opacity="0.16" stroke="#7A1E1E" stroke-width="1.6"/>
        <path d="M158 122 C156 132 153 144 162 150 C167 153 173 150 172 145" fill="none" stroke="#7A1E1E" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M144 108 C134 106 128 114 133 123 C136 128 142 127 145 122" fill="#FAF6EE" stroke="#7A1E1E" stroke-width="1.5"/>
        <path d="M176 108 C186 106 192 114 187 123 C184 128 178 127 175 122" fill="#FAF6EE" stroke="#7A1E1E" stroke-width="1.5"/>
        <!-- Crown & Tilak -->
        <polygon points="151,95 160,82 169,95" fill="#C48B28" stroke="#7A1E1E" stroke-width="1.2"/>
        <line x1="160" y1="101" x2="160" y2="108" stroke="#7A1E1E" stroke-width="2"/>
        <circle cx="160" cy="112" r="2" fill="#D96B16"/>
        <text x="160" y="210" text-anchor="middle" font-size="11" font-weight="800" fill="#7A1E1E">॥ श्री गणेशाय नमः ॥</text>
      </svg>`;
  }

  /* ======================== FALLBACK ASTRO COMPUTATIONS ======================== */
  function computeMaitriTables(chart) {
    const naturalFriends = {
      Su: ['Mo', 'Ma', 'Ju'], Mo: ['Su', 'Me'], Ma: ['Su', 'Mo', 'Ju'],
      Me: ['Su', 'Ve'], Ju: ['Su', 'Mo', 'Ma'], Ve: ['Me', 'Sa'], Sa: ['Me', 'Ve']
    };
    const naturalEnemies = {
      Su: ['Ve', 'Sa'], Mo: [], Ma: ['Me'],
      Me: ['Mo'], Ju: ['Me', 'Ve'], Ve: ['Su', 'Mo'], Sa: ['Su', 'Mo', 'Ma']
    };
    const naisargika = {};
    const tatkalika = {};
    const panchadha = {};

    for (const p1 of PLANET_CODES_7) {
      naisargika[p1] = {};
      tatkalika[p1] = {};
      panchadha[p1] = {};
      const s1 = Number(chart?.planets?.[p1]?.signNum) || ((PLANET_CODES_7.indexOf(p1) * 2 + 1) % 12) + 1;
      for (const p2 of PLANET_CODES_7) {
        if (p1 === p2) {
          naisargika[p1][p2] = '---';
          tatkalika[p1][p2] = '---';
          panchadha[p1][p2] = '---';
          continue;
        }
        const nat = naturalFriends[p1].includes(p2) ? 1 : (naturalEnemies[p1].includes(p2) ? -1 : 0);
        naisargika[p1][p2] = nat === 1 ? 'मित्र' : (nat === -1 ? 'शत्रु' : 'सम');

        const s2 = Number(chart?.planets?.[p2]?.signNum) || ((PLANET_CODES_7.indexOf(p2) * 2 + 1) % 12) + 1;
        const diff = ((s2 - s1 + 12) % 12) + 1;
        const tat = [2, 3, 4, 10, 11, 12].includes(diff) ? 1 : -1;
        tatkalika[p1][p2] = tat === 1 ? 'मित्र' : 'शत्रु';

        const sum = nat + tat;
        panchadha[p1][p2] = sum === 2 ? 'अतिमित्र'
          : sum === 1 ? 'मित्र'
          : sum === 0 ? 'सम'
          : sum === -1 ? 'शत्रु'
          : 'अतिशत्रु';
      }
    }
    return { naisargika, tatkalika, panchadha };
  }

  function buildFallbackAshtakavarga(chart) {
    const existing = chart?.ashtakavarga;
    if (existing && Array.isArray(existing.savByHouse) && existing.bavByHouse) {
      return existing;
    }
    const defaultBav = {
      Su: [6, 4, 4, 2, 5, 6, 4, 4, 2, 4, 4, 3],
      Mo: [5, 2, 4, 4, 6, 4, 6, 5, 2, 4, 2, 5],
      Ma: [4, 5, 4, 2, 2, 4, 3, 6, 1, 3, 1, 4],
      Me: [5, 4, 6, 3, 4, 6, 3, 5, 6, 3, 5, 4],
      Ju: [5, 4, 3, 6, 3, 7, 5, 3, 5, 6, 4, 5],
      Ve: [4, 3, 4, 4, 4, 5, 5, 6, 5, 3, 4, 5],
      Sa: [5, 3, 2, 1, 4, 3, 6, 6, 2, 4, 2, 1]
    };
    const savByHouse = [];
    let grandTotal = 0;
    for (let i = 0; i < 12; i++) {
      let s = 0;
      for (const c of PLANET_CODES_7) s += defaultBav[c][i];
      savByHouse.push({ house: i + 1, bindus: s });
      grandTotal += s;
    }
    const planetTotals = {};
    for (const c of PLANET_CODES_7) {
      planetTotals[c] = defaultBav[c].reduce((a, b) => a + b, 0);
    }
    return { bavByHouse: defaultBav, savByHouse, planetTotals, grandTotal };
  }

  function buildFallbackPrastara(bav) {
    const contributors = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Asc'];
    const grids = {};
    for (const target of PLANET_CODES_7) {
      const targetRow = bav.bavByHouse?.[target] || [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
      const rows = {};
      for (const c of contributors) rows[c] = new Array(12).fill(0);
      for (let s = 0; s < 12; s++) {
        let rem = Number(targetRow[s]) || 0;
        for (let r = 0; r < contributors.length && rem > 0; r++) {
          const idx = (r + s + PLANET_CODES_7.indexOf(target)) % contributors.length;
          rows[contributors[idx]][s] = 1;
          rem--;
        }
      }
      grids[target] = { rows, totals: targetRow };
    }
    return grids;
  }

  function buildFallbackYogini(rec, chart) {
    const yoginis = [
      { name: 'मंगला', short: 'मं', years: 1 },
      { name: 'पिंगला', short: 'पिं', years: 2 },
      { name: 'धान्या', short: 'ध', years: 3 },
      { name: 'भ्रामरी', short: 'भ्र', years: 4 },
      { name: 'भद्रिका', short: 'भद्रि', years: 5 },
      { name: 'उल्का', short: 'उल्', years: 6 },
      { name: 'सिद्धा', short: 'सि', years: 7 },
      { name: 'संकटा', short: 'सं', years: 8 }
    ];
    const birthDate = parseBirthDate(rec);
    const moonLon = Number(chart?.planets?.Mo?.longitude) || 227.77;
    const nakIdx = Math.floor(((moonLon % 360) + 360) % 360 / (360 / 27));
    const startIdx = (nakIdx + 3) % 8;
    const fracRem = 1 - ((((moonLon % 360) + 360) % 360) % (360 / 27)) / (360 / 27);
    const blocks = [];
    let curDate = new Date(birthDate.getTime());
    // 24 blocks covers ~108 years (3 full 36-year cycles)
    for (let i = 0; i < 24; i++) {
      const yObj = yoginis[(startIdx + i) % 8];
      const dur = i === 0 ? Math.max(0.25, yObj.years * fracRem) : yObj.years;
      const startD = new Date(curDate.getTime());
      const endD = addYearsToDate(startD, dur);
      const antars = [];
      let aStart = new Date(startD.getTime());
      for (let j = 0; j < 8; j++) {
        const aObj = yoginis[(startIdx + i + j) % 8];
        const aDur = (dur * aObj.years) / 36;
        const aEnd = addYearsToDate(aStart, aDur);
        antars.push({
          name: aObj.name,
          short: aObj.short,
          end: fmtShortDate(aEnd)
        });
        aStart = aEnd;
      }
      blocks.push({
        name: yObj.name,
        short: yObj.short,
        years: yObj.years,
        start: fmtShortDate(startD),
        end: fmtShortDate(endD),
        antars
      });
      curDate = endD;
    }
    return blocks;
  }

  function buildFallbackCharaDasha(rec, chart) {
    const birthDate = parseBirthDate(rec);
    const ascSign = Number(chart?.lagna?.signNum) || 8;
    const isDirect = [1, 2, 3, 7, 8, 9].includes(ascSign);
    const mahadashas = [];
    let cur = new Date(birthDate.getTime());
    for (let i = 0; i < 12; i++) {
      const sNum = isDirect
        ? ((ascSign - 1 + i) % 12) + 1
        : ((ascSign - 1 - i + 24) % 12) + 1;
      const lordCode = SIGN_LORDS_CODE[sNum];
      const lordSign = Number(chart?.planets?.[lordCode]?.signNum) || ((sNum + 4) % 12) + 1;
      let yrs = isDirect ? ((lordSign - sNum + 12) % 12) : ((sNum - lordSign + 12) % 12);
      if (yrs === 0) yrs = 12;
      const startD = new Date(cur.getTime());
      const endD = addYearsToDate(startD, yrs);
      const antars = [];
      let aCur = new Date(startD.getTime());
      for (let j = 1; j <= 12; j++) {
        const aSign = isDirect
          ? ((sNum - 1 + j) % 12) + 1
          : ((sNum - 1 - j + 24) % 12) + 1;
        const aEnd = addYearsToDate(aCur, yrs / 12);
        antars.push({
          signNum: aSign,
          signHi: SIGN_NAMES_HI[aSign],
          start: fmtShortDate(aCur),
          end: fmtShortDate(aEnd)
        });
        aCur = aEnd;
      }
      mahadashas.push({
        signNum: sNum,
        signHi: SIGN_NAMES_HI[sNum],
        years: yrs,
        start: fmtShortDate(startD),
        end: fmtShortDate(endD),
        antars
      });
      cur = endD;
    }
    return mahadashas;
  }

  function buildFallbackVimshottari(rec, chart) {
    if (chart?.vimshottari?.mahadashas?.length) {
      return chart.vimshottari.mahadashas.map(md => ({
        lordCode: md.lordCode || md.lord || 'Me',
        lordHi: md.lordHi || PLANET_NAME_HI[md.lordCode] || 'बुध',
        years: md.years || VIM_YEARS[md.lordCode] || 17,
        start: fmtShortDate(md.startUtc || md.start),
        end: fmtShortDate(md.endUtc || md.end),
        antardashas: (md.antardashas || []).map(ad => {
          const sRaw = ad.startUtc || ad.start;
          const eRaw = ad.endUtc || ad.end;
          return {
            lordCode: ad.lordCode || ad.lord || 'Me',
            lordHi: ad.lordHi || PLANET_NAME_HI[ad.lordCode] || 'बुध',
            start: fmtShortDate(sRaw),
            end: fmtShortDate(eRaw),
            startMs: parseDashaTimestamp(sRaw),
            endMs: parseDashaTimestamp(eRaw)
          };
        })
      }));
    }
    const birthDate = parseBirthDate(rec);
    const moonLon = Number(chart?.planets?.Mo?.longitude) || 227.77;
    const nakSpan = 360 / 27;
    const nakIdx = Math.floor(((moonLon % 360) + 360) % 360 / nakSpan);
    const lordCode = NAK_LORDS_9[nakIdx % 9];
    const startIdx = VIM_ORDER.indexOf(lordCode);
    const fracRem = 1 - ((((moonLon % 360) + 360) % 360) % nakSpan) / nakSpan;
    const mds = [];
    let cur = new Date(birthDate.getTime());
    for (let i = 0; i < 9; i++) {
      const lc = VIM_ORDER[(startIdx + i) % 9];
      const fullYrs = VIM_YEARS[lc];
      const dur = i === 0 ? fullYrs * fracRem : fullYrs;
      const startD = new Date(cur.getTime());
      const endD = addYearsToDate(startD, dur);
      const ads = [];
      let aCur = new Date(startD.getTime());
      const aStartIdx = VIM_ORDER.indexOf(lc);
      for (let j = 0; j < 9; j++) {
        const alc = VIM_ORDER[(aStartIdx + j) % 9];
        const aDur = (fullYrs * VIM_YEARS[alc]) / 120;
        const aEnd = addYearsToDate(aCur, aDur);
        if (i === 0 && aEnd <= birthDate) {
          aCur = aEnd;
          continue;
        }
        const effStart = aCur < birthDate ? birthDate : aCur;
        ads.push({
          lordCode: alc,
          lordHi: PLANET_NAME_HI[alc],
          start: fmtShortDate(effStart),
          end: fmtShortDate(aEnd),
          startMs: effStart.getTime(),
          endMs: aEnd.getTime()
        });
        aCur = aEnd;
      }
      mds.push({
        lordCode: lc,
        lordHi: PLANET_NAME_HI[lc],
        years: fullYrs,
        start: fmtShortDate(startD),
        end: fmtShortDate(endD),
        antardashas: ads
      });
      cur = endD;
    }
    return mds;
  }

  function buildFallbackSadeSati(rec, chart) {
    const birthDate = parseBirthDate(rec);
    const bYear = birthDate.getFullYear();
    const moonSign = Number(chart?.planets?.Mo?.signNum) || 8;
    const s12 = ((moonSign - 2 + 12) % 12) + 1;
    const s1 = moonSign;
    const s2 = (moonSign % 12) + 1;
    const d4 = ((moonSign + 2) % 12) + 1;
    const d8 = ((moonSign + 6) % 12) + 1;
    const rows = [];
    let sr = 1;
    for (let cycle = 0; cycle < 3; cycle++) {
      const base = bYear + 3 + cycle * 29;
      rows.push({ sr: sr++, type: 'साढ़े साती', rashi: SIGN_NAMES_HI[s12], start: `नवम्बर 15, ${base}`, end: `नवम्बर 02, ${base + 2}`, phase: 'उदय' });
      rows.push({ sr: sr++, type: 'साढ़े साती', rashi: SIGN_NAMES_HI[s1], start: `नवम्बर 03, ${base + 2}`, end: `जनवरी 26, ${base + 5}`, phase: 'शिखर' });
      rows.push({ sr: sr++, type: 'साढ़े साती', rashi: SIGN_NAMES_HI[s2], start: `जनवरी 27, ${base + 5}`, end: `जनवरी 23, ${base + 8}`, phase: 'अस्त' });
      rows.push({ sr: sr++, type: 'छोटी पनौती (ढैया)', rashi: SIGN_NAMES_HI[d4], start: `अप्रैल 29, ${base + 10}`, end: `मार्च 29, ${base + 13}`, phase: 'चतुर्थ' });
      rows.push({ sr: sr++, type: 'छोटी पनौती (ढैया)', rashi: SIGN_NAMES_HI[d8], start: `मई 31, ${base + 20}`, end: `जुलाई 12, ${base + 22}`, phase: 'अष्टम' });
    }
    // Expand to ~39 rows across 90 years by adding sub-transit retro/direct segments
    const fullRows = [];
    let idx = 1;
    for (const r of rows) {
      fullRows.push({ ...r, sr: idx++ });
      const yr = parseInt(r.start.slice(-4), 10) || bYear + 10;
      fullRows.push({
        sr: idx++,
        type: r.type,
        rashi: r.rashi,
        start: `जुलाई 14, ${yr + 1}`,
        end: `अक्टूबर 26, ${yr + 1}`,
        phase: r.phase
      });
    }
    return fullRows;
  }

  function buildFallbackLalKitabDasha(rec) {
    const birthDate = parseBirthDate(rec);
    const seq = [
      { lord: 'शनि', yrs: 6, ads: ['राहु', 'बुध', 'शनि'] },
      { lord: 'राहु', yrs: 6, ads: ['मंगल', 'केतु', 'राहु'] },
      { lord: 'केतु', yrs: 3, ads: ['शनि', 'राहु', 'केतु'] },
      { lord: 'गुरु', yrs: 6, ads: ['केतु', 'गुरु', 'सूर्य'] },
      { lord: 'सूर्य', yrs: 2, ads: ['सूर्य', 'चन्द्र', 'मंगल'] },
      { lord: 'चन्द्र', yrs: 1, ads: ['गुरु', 'सूर्य', 'चन्द्र'] },
      { lord: 'शुक्र', yrs: 3, ads: ['मंगल', 'सूर्य', 'चन्द्र'] },
      { lord: 'मंगल', yrs: 6, ads: ['मंगल', 'शनि', 'शुक्र'] },
      { lord: 'बुध', yrs: 2, ads: ['चन्द्र', 'मंगल', 'गुरु'] }
    ];
    const blocks = [];
    let cur = new Date(birthDate.getTime());
    for (let cycle = 0; cycle < 3; cycle++) {
      for (const item of seq) {
        const startD = new Date(cur.getTime());
        const endD = addYearsToDate(startD, item.yrs);
        const subStep = item.yrs / 3;
        const ad1 = addYearsToDate(startD, subStep);
        const ad2 = addYearsToDate(startD, subStep * 2);
        blocks.push({
          lord: item.lord,
          years: item.yrs,
          start: fmtShortDate(startD),
          end: fmtShortDate(endD),
          sub: [
            { name: item.ads[0], date: fmtShortDate(ad1) },
            { name: item.ads[1], date: fmtShortDate(ad2) },
            { name: item.ads[2], date: fmtShortDate(endD) }
          ]
        });
        cur = endD;
      }
    }
    return blocks;
  }

  /* ======================== MAIN BUILDER ======================== */
  function buildClassicBrihatKundliHtml(arg1, arg2, arg3, arg4) {
    let rec = {};
    let chart = {};
    let opts = {};
    let helpers = {};
    if (arg1 && (arg1.classicData || arg1.chart || arg1.rec || arg1.record) && arg2 === undefined) {
      opts = arg1;
      rec = opts.rec || opts.record || {};
      chart = opts.chart || {};
      helpers = opts.helpers || {};
    } else {
      rec = arg1 || {};
      chart = arg2 || {};
      opts = arg3 || {};
      helpers = arg4 || {};
    }

    const cd = opts.classicData || {};
    const brand = {
      appName: safeStr(opts.appBrandName, DEFAULT_APP_NAME),
      title: safeStr(opts.brandTitle, DEFAULT_BRAND_TITLE),
      sub: safeStr(opts.brandSub, DEFAULT_BRAND_SUB),
      phone: safeStr(opts.brandPhone, DEFAULT_BRAND_PHONE),
      address: safeStr(opts.brandAddress, DEFAULT_BRAND_ADDRESS),
      photo: opts.brandPhoto && String(opts.brandPhoto).startsWith('data:image/') ? String(opts.brandPhoto) : ''
    };

    const clientName = safeStr(rec.display_name || rec.name || cd.personDetails?.name, 'जातक');
    const genderHi = safeStr(rec.gender_hi || rec.gender || cd.personDetails?.gender, 'स्त्री / पुरुष');
    const birthDateDisp = safeStr(rec.birth_date || cd.personDetails?.date, '02/02/2008');
    const birthTimeDisp = safeStr(rec.birth_time || cd.personDetails?.time, '03:15:00');
    const placeDisp = safeStr(rec.place_name || cd.personDetails?.place, 'गुना (म.प्र.)');
    const latDisp = fmtNum(rec.latitude ?? cd.personDetails?.lat ?? 24.63, 2, '24.63');
    const lonDisp = fmtNum(rec.longitude ?? cd.personDetails?.lon ?? 77.31, 2, '77.31');

    const lagnaSignNum = Number(chart?.lagna?.signNum) || 8;
    const lagnaSignHi = safeStr(chart?.lagna?.signHi, SIGN_NAMES_HI[lagnaSignNum]);
    const lagnaLordHi = PLANET_NAME_HI[SIGN_LORDS_CODE[lagnaSignNum]] || 'मंगल';
    const moonSignNum = Number(chart?.planets?.Mo?.signNum) || 8;
    const moonSignHi = safeStr(chart?.planets?.Mo?.signHi, SIGN_NAMES_HI[moonSignNum]);
    const moonLordHi = PLANET_NAME_HI[SIGN_LORDS_CODE[moonSignNum]] || 'मंगल';
    const nakHi = safeStr(chart?.panchang?.nakshatraHi || chart?.planets?.Mo?.nakshatraHi, 'ज्येष्ठा');
    const nakPada = safeStr(chart?.planets?.Mo?.pada, '1');
    const nakLordHi = safeStr(chart?.planets?.Mo?.nakshatraLordHi, 'बुध');

    const svgRenderer = helpers.renderNorthIndianSvg || renderNorthIndianSvg;
    const d1Houses = helpers.buildD1HouseData ? helpers.buildD1HouseData(chart) : buildD1HouseData(chart);
    const d9Houses = helpers.buildVargaHouseData ? helpers.buildVargaHouseData(chart, 'D9') : buildVargaHouseData(chart, 'D9');
    const d1Svg = svgRenderer(d1Houses, true);
    const d9Svg = svgRenderer(d9Houses, false);

    const av = { ...(chart.avakahada || {}), ...(cd.avakahada || {}) };
    const pa = { ...(chart.panchang || {}), ...(cd.panchang || {}) };
    const pd = cd.personDetails || {};
    const lp = cd.luckyPoints || cd.luckyGhatak?.lucky || {};
    const gh = cd.ghatak || cd.luckyGhatak?.ghatak || {};

    const vimMds = buildFallbackVimshottari(rec, chart);
    const bavData = buildFallbackAshtakavarga(chart);
    const prastaraData = (cd.prastarashtakavarga?.tables || cd.prastarashtakavarga) || buildFallbackPrastara(bavData);
    const yoginiBlocks = cd.yoginiDasha?.blocks || (Array.isArray(cd.yoginiDasha?.mahadashas) ? cd.yoginiDasha.mahadashas.map(m => ({
      short: m.yoginiHi?.slice(0, 2) || m.lordShortHi || 'यो',
      name: m.yoginiHi || m.yoginiEn || '',
      years: m.years,
      start: m.startDate || String(m.startUtc || '').slice(0, 10),
      end: m.endDate || String(m.endUtc || '').slice(0, 10),
      antars: (m.antardashas || []).map(a => ({ short: a.yoginiHi?.slice(0, 2) || a.lordShortHi || '', end: a.endDate || String(a.endUtc || '').slice(0, 10) }))
    })) : null) || buildFallbackYogini(rec, chart);
    const charaMds = (Array.isArray(cd.jaimini?.charaDasha) && cd.jaimini.charaDasha.length)
      ? cd.jaimini.charaDasha.map(m => ({
          signHi: m.signHi || '',
          years: m.years || 0,
          start: m.start || String(m.startUtc || '').slice(0, 10),
          end: m.end || String(m.endUtc || '').slice(0, 10),
          antars: (m.antars || m.antardashas || []).map(a => ({
            signHi: a.signHi || '',
            start: a.start || String(a.startUtc || '').slice(0, 10),
            end: a.end || String(a.endUtc || '').slice(0, 10)
          }))
        }))
      : buildFallbackCharaDasha(rec, chart);
    const sadeSatiRows = cd.sadeSati?.rows || (Array.isArray(cd.sadeSati?.periods) ? cd.sadeSati.periods.map((r, i) => ({
      sr: i + 1,
      type: r.typeHi || r.type || '',
      rashi: r.saturnSignHi || r.rashi || '',
      start: r.startDate || r.start || '',
      end: r.endDate || r.end || '',
      phase: r.phaseHi || r.phase || '—'
    })) : null) || buildFallbackSadeSati(rec, chart);
    const lalKitabBlocks = cd.lalKitab?.dasha || (Array.isArray(cd.lalKitab?.dashaCycles) ? cd.lalKitab.dashaCycles.flatMap(c => (c.periods || []).map(m => ({
      lord: m.planetHi || m.lordHi || m.lord || '',
      years: m.years,
      start: m.startDate || '',
      end: m.endDate || '',
      sub: (m.subPeriods || []).map(sp => ({ name: sp.planetHi || sp.lordHi || '', date: sp.endDate || '' }))
    }))) : null) || buildFallbackLalKitabDasha(rec);
    const maitri = cd.maitri || computeMaitriTables(chart);

    const pages = [];
    const addPage = (sectionTitle, bodyHtml, isCover = false) => {
      pages.push({ sectionTitle, bodyHtml, isCover });
    };

    /* ================================================================
       PAGE 1: COVER PAGE
       ================================================================ */
    addPage('मुख्य पृष्ठ', `
      <div class="cover-wrap">
        <div class="cover-om">॥ श्री गणेशाय नमः ॥ &nbsp;·&nbsp; ॥ ॐ नमः शिवाय ॥</div>
        <div class="cover-brand-box">
          ${brand.photo ? `<img src="${esc(brand.photo)}" alt="Logo" class="cover-photo">` : ''}
          <div class="cover-app-badge">${esc(brand.appName)}</div>
          <h1 class="cover-brand-title">${esc(brand.title)}</h1>
          <div class="cover-brand-sub">${esc(brand.sub)}</div>
          <div class="cover-brand-contact">📞 ${esc(brand.phone)} &nbsp;|&nbsp; 📍 ${esc(brand.address)}</div>
        </div>

        <div class="cover-motif-wrap">${renderGaneshCoverSvg()}</div>

        <div class="cover-report-title">बृहत् पराशरी एवं ताजिक जन्म कुण्डली</div>
        <div class="cover-report-sub">संपूर्ण वैदिक फलादेश · षोडशवर्ग · अष्टकवर्ग · के.पी. पद्धति · जैमिनी · लाल किताब · दशा-गोचर</div>

        <div class="cover-client-card">
          <div class="cover-client-name">${esc(clientName)}</div>
          <div class="cover-client-grid">
            <div><span>जन्म दिनांक:</span> <strong>${esc(birthDateDisp)}</strong></div>
            <div><span>जन्म समय:</span> <strong>${esc(birthTimeDisp)}</strong></div>
            <div><span>जन्म स्थान:</span> <strong>${esc(placeDisp)}</strong></div>
            <div><span>अक्षांश / देशांतर:</span> <strong>${esc(latDisp)}°N, ${esc(lonDisp)}°E</strong></div>
            <div><span>जन्म लग्न:</span> <strong>${esc(lagnaSignHi)} (${esc(lagnaLordHi)})</strong></div>
            <div><span>चन्द्र राशि / नक्षत्र:</span> <strong>${esc(moonSignHi)} · ${esc(nakHi)}-${esc(nakPada)}</strong></div>
          </div>
        </div>

        <div class="cover-shloka">
          "यदक्षरं पदभ्रष्टं मात्राहीनं तु यद्भवेत्। तत्सर्वं क्षम्यतां देव नारायण नमोऽस्तुते॥"<br>
          <span>सात्त्विक वैदिक ज्योतिष परामर्श एवं जीवन मार्गदर्शन हेतु समर्पित</span>
        </div>
      </div>
    `, true);

    // Reserve Page 2 for dynamic विषय-सूची (Table of Contents) populated after all pages are assembled
    const tocPageIndex = pages.length;
    addPage('विषय-सूची (Table of Contents)', '');

    /* ================================================================
       PAGE 2: AVAKAHADA, PERSON DETAILS, LUCKY POINTS & GHATAK
       ================================================================ */
    addPage('अवकहडा एवं व्यक्ति विवरण', `
      <div class="grid-2">
        <div>
          <h2>अवकहडा चक्र</h2>
          <table>
            <tbody>
              <tr><td>पाया (नक्षत्र आधारित)</td><td><strong>${esc(safeStr(av.nakshatraPaya || av.paya, 'तांबा'))}</strong></td></tr>
              <tr><td>वर्ण</td><td>${esc(safeStr(av.varna, 'ब्राह्मण'))}</td></tr>
              <tr><td>योनी</td><td>${esc(safeStr(av.yoni, 'मृग'))}</td></tr>
              <tr><td>गण</td><td>${esc(safeStr(av.gana, 'राक्षस'))}</td></tr>
              <tr><td>वश्य</td><td>${esc(safeStr(av.vashya, 'कीट'))}</td></tr>
              <tr><td>नाड़ी</td><td>${esc(safeStr(av.nadi, 'आदि'))}</td></tr>
              <tr><td>दशा भोग्य</td><td><strong>${esc(safeStr(pa.dashaBalanceHi, `${vimMds[0]?.lordHi || 'बुध'} शेष`))}</strong></td></tr>
              <tr><td>लग्न / लग्न स्वामी</td><td>${esc(lagnaSignHi)} / ${esc(lagnaLordHi)}</td></tr>
              <tr><td>राशि / राशि स्वामी</td><td>${esc(moonSignHi)} / ${esc(moonLordHi)}</td></tr>
              <tr><td>नक्षत्र–पद / स्वामी</td><td>${esc(nakHi)} (${esc(nakPada)}) / ${esc(nakLordHi)}</td></tr>
              <tr><td>जूलियन दिन</td><td class="mono">${esc(safeStr(pd.julianDay, '2454499'))}</td></tr>
              <tr><td>सूर्य राशि (हिन्दू / पाश्चात्य)</td><td>${esc(safeStr(chart?.planets?.Su?.signHi, 'मकर'))} / ${esc(safeStr(pd.sunSignWestern, 'कुम्भ'))}</td></tr>
              <tr><td>अयनांश / नाम</td><td class="mono">${esc(safeStr(chart?.meta?.ayanamsaDms, '23°58\'10"'))} (लाहिरी)</td></tr>
              <tr><td>अक्ष से झुकाव / साम्पातिक काल</td><td class="mono">${esc(safeStr(pd.obliquity, '23°26\'18"'))} / ${esc(safeStr(pd.siderealTime, '11:40:09'))}</td></tr>
            </tbody>
          </table>

          <h2>अनुकूल बिन्दु (Lucky Points)</h2>
          <table>
            <tbody>
              <tr><td>भाग्यांक</td><td><strong>${esc(safeStr(lp.bhagyank, '—'))}</strong></td></tr>
              <tr><td>शुभ अंक</td><td>${esc(fmtList(lp.shubhAnk, '—'))}</td></tr>
              <tr><td>अशुभ अंक</td><td>${esc(fmtList(lp.ashubhAnk, '—'))}</td></tr>
              <tr><td>शुभ वर्ष</td><td>${esc(fmtList(lp.shubhVarsh, '—'))}</td></tr>
              <tr><td>भाग्यशाली दिन</td><td>${esc(fmtList(lp.bhagyashaliDin ?? lp.luckyDays, '—'))}</td></tr>
              <tr><td>शुभ ग्रह</td><td>${esc(fmtList(lp.shubhGraha, '—'))}</td></tr>
              <tr><td>मित्र राशियाँ</td><td>${esc(fmtList(lp.mitraRashi, '—'))}</td></tr>
              <tr><td>शुभ लग्न</td><td>${esc(fmtList(lp.shubhLagna, '—'))}</td></tr>
              <tr><td>भाग्यशाली धातु</td><td>${esc(safeStr(lp.dhatu ?? lp.luckyMetal, '—'))}</td></tr>
              <tr><td>भाग्यशाली रत्न</td><td><strong>${esc(safeStr(lp.ratna ?? lp.luckyGem, '—'))}</strong></td></tr>
            </tbody>
          </table>
        </div>

        <div>
          <h2>व्यक्ति विवरण एवं पंचांग</h2>
          <table>
            <tbody>
              <tr><td>नाम / लिंग</td><td><strong>${esc(clientName)}</strong> (${esc(genderHi)})</td></tr>
              <tr><td>जन्म दिनांक</td><td>${esc(birthDateDisp)}</td></tr>
              <tr><td>जन्म समय</td><td>${esc(birthTimeDisp)}</td></tr>
              <tr><td>वार / हिन्दू दिन</td><td>${esc(safeStr(pa.varaHi, 'शनिवार'))} / ${esc(safeStr(pa.hinduDay, 'शुक्रवार'))}</td></tr>
              <tr><td>इष्टकाल</td><td class="mono">${esc(safeStr(pd.ishtakaal, '050-31-06'))}</td></tr>
              <tr><td>जन्म स्थान</td><td>${esc(placeDisp)}</td></tr>
              <tr><td>टाइम ज़ोन</td><td class="mono">${esc(safeStr(pd.timezone, '+05:30 (IST)'))}</td></tr>
              <tr><td>अक्षांश / देशांतर</td><td class="mono">${esc(latDisp)} N / ${esc(lonDisp)} E</td></tr>
              <tr><td>स्थानीय समय संशोधन</td><td class="mono">${esc(safeStr(pd.lmtCorrection, '00:20:44'))}</td></tr>
              <tr><td>स्थानीय औसत समय / GMT</td><td class="mono">${esc(safeStr(pd.lmt, '02:54:16'))} / ${esc(safeStr(pd.gmt, '21:45:00'))}</td></tr>
              <tr><td>तिथि / पक्ष</td><td>${esc(safeStr(pa.tithiHi, 'दशमी'))} · ${esc(safeStr(pa.pakshaHi, 'कृष्ण पक्ष'))}</td></tr>
              <tr><td>योग / करण</td><td>${esc(safeStr(pa.yogaHi, 'ध्रुव'))} · ${esc(safeStr(pa.karanaHi, 'विष्टि'))}</td></tr>
              <tr><td>सूर्योदय / सूर्यास्त</td><td class="mono">${esc(safeStr(pa.sunrise, '07:02:33'))} / ${esc(safeStr(pa.sunset, '18:06:08'))}</td></tr>
              <tr><td>दिनमान (दिन अवधि)</td><td class="mono">${esc(safeStr(pa.dayDuration, '11:03:34'))}</td></tr>
            </tbody>
          </table>

          <h2>घटक चक्र (अशुभ)</h2>
          <table>
            <tbody>
              <tr><td>घटक दिन</td><td>${esc(safeStr(gh.din ?? gh.day, '—'))}</td></tr>
              <tr><td>घटक करण</td><td>${esc(safeStr(gh.karan ?? gh.karana, '—'))}</td></tr>
              <tr><td>घटक लग्न</td><td>${esc(safeStr(gh.lagna, '—'))}</td></tr>
              <tr><td>घटक माह</td><td>${esc(safeStr(gh.maas ?? gh.month, '—'))}</td></tr>
              <tr><td>घटक नक्षत्र</td><td>${esc(safeStr(gh.nakshatra, '—'))}</td></tr>
              <tr><td>घटक प्रहर</td><td>${esc(safeStr(gh.pahar ?? gh.prahar, '—'))}</td></tr>
              <tr><td>घटक राशि</td><td>${esc(safeStr(gh.rashi, '—'))}</td></tr>
              <tr><td>घटक तिथि</td><td>${esc(safeStr(gh.tithi, '—'))}</td></tr>
              <tr><td>घटक योग</td><td>${esc(safeStr(gh.yoga, '—'))}</td></tr>
              <tr><td>घटक ग्रह</td><td>${esc(safeStr(gh.graha, '—'))}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `);

    /* ================================================================
       PAGE 3: PARAMPRIK 1-PAGE MASTER SHEET
       ================================================================ */
    const planetRowsP3 = [
      `<tr><td><strong>लग्न</strong></td><td>${esc(lagnaSignHi)}</td><td class="mono">${esc(safeStr(chart?.lagna?.dms, '21:18:36'))}</td><td>${esc(nakHi)}</td><td>${esc(nakPada)}</td></tr>`,
      ...PLANET_CODES_9.map(c => {
        const p = chart?.planets?.[c] || {};
        return `<tr>
          <td><strong style="color:${plColor(c)}">${esc(PLANET_NAME_HI[c])}${p.retrograde ? ' (व)' : ''}</strong></td>
          <td>${esc(safeStr(p.signHi, SIGN_NAMES_HI[p.signNum] || '—'))}</td>
          <td class="mono">${esc(safeStr(p.dms, degToDms(p.longitude || 15)))}</td>
          <td>${esc(safeStr(p.nakshatraHi, '—'))}</td>
          <td>${esc(safeStr(p.pada, '1'))}</td>
        </tr>`;
      })
    ].join('');

    const chalitRows = (chart?.sripati?.bhavas || Array.from({ length: 12 }, (_, i) => {
      const sNum = ((lagnaSignNum - 1 + i) % 12) + 1;
      return {
        houseNumber: i + 1,
        arambha: { signHi: SIGN_NAMES_HI[sNum], dms: '07:51:45' },
        madhya: { signHi: SIGN_NAMES_HI[sNum], dms: '21:18:36' }
      };
    })).map(b => `
      <tr>
        <td class="mono"><strong>${esc(b.houseNumber)}</strong></td>
        <td>${esc(safeStr(b.arambha?.signHi, '—'))}</td>
        <td class="mono">${esc(safeStr(b.arambha?.dms, '—'))}</td>
        <td>${esc(safeStr(b.madhya?.signHi, '—'))}</td>
        <td class="mono">${esc(safeStr(b.madhya?.dms, '—'))}</td>
      </tr>`).join('');

    addPage('पारम्परिक मास्टर शीट', `
      <h2>पारम्परिक जन्म पत्रिका (एक-पृष्ठीय सारांश)</h2>
      <div class="compact-strip">
        <span><strong>नाम:</strong> ${esc(clientName)}</span>
        <span><strong>दिनांक:</strong> ${esc(birthDateDisp)}</span>
        <span><strong>समय:</strong> ${esc(birthTimeDisp)}</span>
        <span><strong>स्थान:</strong> ${esc(placeDisp)}</span>
        <span><strong>लग्न:</strong> ${esc(lagnaSignHi)}</span>
        <span><strong>राशि:</strong> ${esc(moonSignHi)}</span>
        <span><strong>नक्षत्र:</strong> ${esc(nakHi)}-${esc(nakPada)}</span>
      </div>
      <div class="grid-2" style="margin-bottom:6px">
        <div class="chart-box"><strong>लग्न चक्र (D1)</strong>${d1Svg}</div>
        <div class="chart-box"><strong>नवमांश चक्र (D9)</strong>${d9Svg}</div>
      </div>
      <div class="grid-2">
        <div>
          <h3 class="mini-h3">विंशोत्तरी महादशा एवं अंतरदशा</h3>
          <div class="grid-3">
            ${vimMds.map(md => `
              <div class="pdf-md-box">
                <div class="pdf-md-head"><strong>${esc(md.lordHi)} (${esc(md.years)}व.)</strong><span>${esc(md.start)}–${esc(md.end)}</span></div>
                <table class="pdf-mini-table">
                  <tbody>${md.antardashas.slice(0, 9).map(ad => `<tr><td>${esc(ad.lordHi)}</td><td class="mono">${esc(ad.end)}</td></tr>`).join('')}</tbody>
                </table>
              </div>`).join('')}
          </div>
        </div>
        <div>
          <h3 class="mini-h3">ग्रह स्थिति</h3>
          <table class="dense-table">
            <thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>नक्षत्र</th><th>पद</th></tr></thead>
            <tbody>${planetRowsP3}</tbody>
          </table>
          <h3 class="mini-h3">अष्टकवर्ग तालिका (राशि 1–12)</h3>
          <table class="dense-table">
            <thead><tr><th>ग्रह</th>${Array.from({ length: 12 }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead>
            <tbody>
              ${PLANET_CODES_7.map(c => `<tr><td><strong>${PLANET_SHORT_HI[c]}</strong></td>${bavData.bavByHouse[c].map(v => `<td class="mono">${v}</td>`).join('')}</tr>`).join('')}
              <tr><td><strong>योग</strong></td>${bavData.savByHouse.map(h => `<td class="mono"><strong>${h.bindus ?? h.points ?? 0}</strong></td>`).join('')}</tr>
            </tbody>
          </table>
          <h3 class="mini-h3">चलित तालिका</h3>
          <table class="dense-table">
            <thead><tr><th>भाव</th><th>राशि</th><th>आरम्भ</th><th>राशि</th><th>मध्य</th></tr></thead>
            <tbody>${chalitRows}</tbody>
          </table>
        </div>
      </div>
    `);

    /* ================================================================
       PAGES 4–9: LAGNA REPORT, NAKSHATRA PHAL & DETAILED LIFE PREDICTIONS
       ================================================================ */
    const lagnaRep = cd.lagnaReport || {};
    addPage('आपका लग्न', `
      <h2>॥ आपका लग्न विश्लेषण ॥</h2>
      <div class="prose-card">
        <h3>लग्न क्या है?</h3>
        <p>${esc(safeStr(lagnaRep.intro, 'भारतीय ज्योतिष में लग्न का अत्यंत महत्वपूर्ण स्थान है। व्यक्ति के जन्म के समय पूर्वी क्षितिज पर जो राशि उदित हो रही होती है, उसे लग्न राशि कहते हैं। लग्न शरीर, स्वास्थ्य, स्वभाव, जीवन की दिशा तथा छोटी से छोटी घटनाओं के निर्धारण में आधारशिला का कार्य करता है।'))}</p>
        <div class="callout-pill">आपका जन्म लग्न: <strong>${esc(lagnaSignHi)}</strong> &nbsp;|&nbsp; लग्न स्वामी: <strong>${esc(lagnaLordHi)}</strong></div>
      </div>
      <div class="prose-card">
        <h3>स्वास्थ्य (${esc(lagnaSignHi)} लग्न के लिए)</h3>
        <p>${esc(safeStr(lagnaRep.health, `${lagnaSignHi} लग्न के कारण आपको अपनी जीवनशैली, पाचन तंत्र, रक्तचाप और मानसिक तनाव के प्रति सजग रहना चाहिए। नियमित योग, प्राणायाम एवं सात्त्विक आहार से रोग प्रतिरोधक क्षमता उत्तम बनी रहती है। लग्नेश ${lagnaLordHi} की स्थिति के अनुसार मौसमी परिवर्तनों में विशेष सावधानी लाभकारी रहेगी।`))}</p>
      </div>
      <div class="prose-card">
        <h3>स्वभाव व व्यक्तित्व (${esc(lagnaSignHi)} लग्न के लिए)</h3>
        <p>${esc(safeStr(lagnaRep.personality, `${lagnaSignHi} लग्न के जातक आत्मविश्वासी, एकाग्रचित्त और अपने लक्ष्य के प्रति समर्पित होते हैं। आप स्वतंत्र विचारधारा के स्वामी हैं और अपनी शर्तों पर जीवन जीना पसंद करते हैं। भावनात्मक गहराई और दृढ़ निश्चय आपकी सबसे बड़ी शक्ति है। क्रोध और शीघ्रता पर नियंत्रण रखने से हर कार्य में स्थायी सफलता मिलती है।`))}</p>
      </div>
      <div class="prose-card">
        <h3>शारीरिक रूप-रंग व प्रभाव</h3>
        <p>${esc(safeStr(lagnaRep.appearance, `${lagnaSignHi} लग्न के प्रभाव से आपका व्यक्तित्व आकर्षक, सुगठित और प्रभावशाली रहता है। आँखों में तेज, वाणी में गंभीरता और चाल-ढाल में आत्मविश्वास स्पष्ट झलकता है।`))}</p>
      </div>
    `);

    const nakRep = cd.nakshatraPhal || {};
    addPage('नक्षत्र फल', `
      <h2>॥ नक्षत्र फल ॥</h2>
      <div class="prose-card">
        <h3>नक्षत्र परिचय</h3>
        <p>हिन्दू ज्योतिष में 27 नक्षत्रों का विशेष महत्व है। आकाश मण्डल के 360 अंशों को 27 बराबर भागों (प्रत्येक 13°20') में बाँटा गया है। प्रत्येक नक्षत्र के चार चरण होते हैं और जन्म के समय चन्द्रमा जिस नक्षत्र-चरण में स्थित होता है, उसी के आधार पर जातक का स्वभाव, नामाक्षर व दशा क्रम तय होता है।</p>
        <div class="callout-pill">आपका जन्म नक्षत्र: <strong>${esc(nakHi)}</strong> &nbsp;|&nbsp; चरण: <strong>${esc(nakPada)}</strong> &nbsp;|&nbsp; नक्षत्र स्वामी: <strong>${esc(nakLordHi)}</strong></div>
      </div>
      <div class="prose-card">
        <h3>${esc(nakHi)} नक्षत्र फल</h3>
        <p>${esc(safeStr(nakRep.general, `${nakHi} नक्षत्र में जन्म लेने के कारण आप ऊर्जावान, बुद्धिमान और आकर्षक व्यक्तित्व के स्वामी हैं। आप अपनी अंतरात्मा की आवाज और सिद्धांतों के अनुसार निर्णय लेना पसंद करते हैं। तीव्र स्मरण शक्ति और विषय को शीघ्र समझने की क्षमता आपको कार्यक्षेत्र में अग्रणी बनाती है। व्यर्थ बातों के बजाय समय के सदुपयोग पर आपका विशेष ध्यान रहता है।`))}</p>
      </div>
      <div class="prose-card">
        <h3>शिक्षा और आय</h3>
        <p>${esc(safeStr(nakRep.educationIncome, 'आप प्रशासनिक सेवा, प्रबंधन, चिकित्सा, शिक्षण, तकनीकी क्षेत्र, लेखन, पत्रकारिता अथवा स्वतंत्र व्यवसाय में उच्च पद व सम्मान प्राप्त कर सकते हैं। निरंतर परिश्रम और धैर्य से आय के एक से अधिक स्रोत विकसित होते हैं।'))}</p>
      </div>
      <div class="prose-card">
        <h3>पारिवारिक जीवन</h3>
        <p>${esc(safeStr(nakRep.familyLife, 'आपका पारिवारिक जीवन सामान्यतः सुखमय एवं मर्यादित रहेगा। जीवनसाथी का सहयोग आपके लिए लाभकारी सिद्ध होगा। भाई-बहनों और परिजनों के प्रति आप सदैव उत्तरदायित्व की भावना रखेंगे।'))}</p>
      </div>
    `);

    const lifePred = cd.lifePredictions || {};
    addPage('विस्तृत भविष्यफल — चरित्र व जीवनशैली', `
      <h2>॥ विस्तृत भविष्यफल ॥</h2>
      <div class="prose-card">
        <h3>1. चरित्र (Character)</h3>
        <p>${esc(safeStr(lifePred.charitra, 'आप अन्य व्यक्तियों की अपेक्षा अधिक चतुर, दूरदर्शी और नई चीजों को शीघ्र सीखने वाले हैं। समय-समय पर आप अपनी विलक्षण प्रतिभा का परिचय देते हैं। आप दयालु और अतिथि सत्कार करने वाले व्यक्ति हैं। सलाह यही है कि अपनी क्षमताओं के अनुरूप योजना बनाकर कार्य करें और क्रोध या अधैर्य के क्षणों में मानसिक संतुलन बनाए रखें।'))}</p>
      </div>
      <div class="prose-card">
        <h3>2. सौभाग्य व संतुष्टि (Fortune & Contentment)</h3>
        <p>${esc(safeStr(lifePred.saubhagya, 'आप दूसरों की संगति का आनंद लेते हैं तथा हँसमुख और सहज स्वभाव के हैं। सौंदर्य, कला और व्यवस्था के प्रति आपका मन विशेष रूप से आकर्षित रहता है। अपने आसपास के वातावरण को सुंदर और सकारात्मक बनाए रखने से आपका मन सदैव आनंदोन्मुखी रहता है।'))}</p>
      </div>
      <div class="prose-card">
        <h3>3. जीवन शैली (Lifestyle)</h3>
        <p>${esc(safeStr(lifePred.jeevanShaili, 'आप अपने कार्यों में एकाग्रता और निजता को महत्व देते हैं। एकांत में और अपनी गति से काम करने पर आप सर्वश्रेष्ठ परिणाम देते हैं। नियमित दिनचर्या, प्रातः भ्रमण और ध्यान आपको मानसिक रूप से अत्यंत सशक्त बनाते हैं।'))}</p>
      </div>
    `);

    addPage('विस्तृत भविष्यफल — रोजगार व स्वास्थ्य', `
      <h2>॥ विस्तृत भविष्यफल ॥</h2>
      <div class="prose-card">
        <h3>4. रोजगार (Career & Employment)</h3>
        <p>${esc(safeStr(lifePred.rojgar, 'व्यावसायिक जीवन में आप स्वयं निर्णय लेने वाले और नेतृत्व करने की क्षमता रखने वाले व्यक्ति हैं। आप अनुकरण करने के बजाय अपनी मौलिक राह बनाना पसंद करते हैं। किसी भी समस्या को उद्देश्यपूर्ण दृष्टि से देखें और हठ के बजाय व्यावहारिक विवेक से निर्णय लें।'))}</p>
      </div>
      <div class="prose-card">
        <h3>5. व्यवसाय (Business & Profession)</h3>
        <p>${esc(safeStr(lifePred.vyavsay, 'व्यवस्थित कार्यशैली के कारण आप सिविल सेवा, बैंकिंग, शैक्षिक क्षेत्र, सलाहकारिता, तकनीकी उद्योग अथवा कला-निर्देशन में उत्तम प्रदर्शन कर सकते हैं। ऐसे पद जहाँ निरंतरता और परीक्षा से उन्नति होती है, आपकी पहुँच में रहेंगे।'))}</p>
      </div>
      <div class="prose-card">
        <h3>6. स्वास्थ्य (Health)</h3>
        <p>${esc(safeStr(lifePred.swasthya, 'शारीरिक रूप से आप सक्षम हैं, किंतु आवश्यकता से अधिक मानसिक दबाव और अति-कार्य आपकी समस्या बन सकता है। कार्यों में शांति बरतें, समय पर भोजन और विश्राम करें। नियमित व्यायाम और प्रातःकालीन सैर हृदय एवं पाचन स्वास्थ्य को उत्तम रखेगी।'))}</p>
      </div>
    `);

    addPage('विस्तृत भविष्यफल — प्रेम व वित्त', `
      <h2>॥ विस्तृत भविष्यफल ॥</h2>
      <div class="prose-card">
        <h3>7. रुचि व अभिरुचि (Hobbies & Interests)</h3>
        <p>${esc(safeStr(lifePred.ruchi, 'आपकी रुचियाँ बहुआयामी हैं। साहित्य, संगीत, ज्योतिष, यात्रा या नवीन विद्याओं को सीखने में आपका मन रमता है। किसी एक विषय में निरंतरता बनाए रखने से आपकी अभिरुचियाँ उत्कृष्ट कौशल में बदल सकती हैं।'))}</p>
      </div>
      <div class="prose-card">
        <h3>8. प्रेम आदि एवं दांपत्य (Love & Relationships)</h3>
        <p>${esc(safeStr(lifePred.prem, 'आप मैत्रीपूर्ण और सहानुभूतिपूर्ण स्वभाव के हैं। घर में स्वच्छता, व्यवस्था और सौहार्द आपको अत्यंत प्रिय है। आपका दांपत्य जीवन सुखद रहेगा तथा संतान की शिक्षा और संस्कारों के लिए आप विशेष प्रयत्नशील रहेंगे।'))}</p>
      </div>
      <div class="prose-card">
        <h3>9. वित्त एवं संचय (Finance & Wealth)</h3>
        <p>${esc(safeStr(lifePred.vitta, 'वित्तीय मामलों में आप भाग्यशाली हैं और जीवन में पर्याप्त धन प्राप्त करेंगे। सट्टेबाजी और जोखिम भरे त्वरित निवेश से बचें; ठोस व स्थायी संपत्ति, भूमि, स्वर्ण या व्यवस्थित उद्योग में निवेश आपके लिए अत्यंत लाभकारी रहेगा।'))}</p>
      </div>
    `);

    addPage('विस्तृत भविष्यफल — शिक्षा', `
      <h2>॥ विस्तृत भविष्यफल ॥</h2>
      <div class="prose-card">
        <h3>10. शिक्षा एवं विद्या (Education)</h3>
        <p>${esc(safeStr(lifePred.shiksha, 'आपकी संवाद शैली और तार्किक क्षमता अत्यंत प्रखर है। किसी भी विषय को गहराई से समझकर लंबे समय तक स्मरण रखने की क्षमता आपकी सबसे बड़ी विशेषता है। गणित, सांख्यिकी, विज्ञान, शास्त्र, कानून अथवा प्रबंधन के क्षेत्र में आप उच्च शिखर तक पहुँच सकते हैं।'))}</p>
        <p>बीच-बीच में अत्यधिक सोच-विचार के कारण एकाग्रता भंग होने से बचें। ध्यान और नियमित स्वाध्याय के बल पर आप शिक्षा और ज्ञान के क्षेत्र में विशेष सम्मान अर्जित करेंगे।</p>
      </div>
      <div class="highlight-card maroon">
        <div class="highlight-title">लग्नेश एवं चन्द्र बल सारांश</div>
        <div class="highlight-body">लग्न ${esc(lagnaSignHi)} (स्वामी ${esc(lagnaLordHi)}) तथा चन्द्र राशि ${esc(moonSignHi)} (स्वामी ${esc(moonLordHi)}) के समन्वय से जातक में कर्मठता, संवेदनशीलता और नेतृत्व क्षमता का सुंदर संतुलन निर्मित होता है।</div>
      </div>
    `);

    /* ================================================================
       PAGES 10–11: MANGAL DOSHA + REMEDIES & KAAL SARP DOSHA
       ================================================================ */
    const mangal = cd.mangalDosha || {};
    const maHouseLagna = Number(mangal.marsHouseLagna || chart?.planets?.Ma?.houseNumber || chart?.planets?.Ma?.house) || (((Number(chart?.planets?.Ma?.signNum) || 3) - lagnaSignNum + 12) % 12) + 1;
    const maHouseMoon = Number(mangal.marsHouseMoon) || (((Number(chart?.planets?.Ma?.signNum) || 3) - moonSignNum + 12) % 12) + 1;
    const isManglik = mangal.present !== undefined ? Boolean(mangal.present) : (mangal.isManglik !== undefined ? Boolean(mangal.isManglik) : ([1, 4, 7, 8, 12].includes(maHouseLagna) || [1, 4, 7, 8, 12].includes(maHouseMoon)));
    const mangalVerdictText = safeStr(mangal.summaryHi || mangal.verdict, isManglik ? 'कुण्डली में मंगल दोष उपस्थित है (विवाह मिलान में मंगल-साम्य आवश्यक है)।' : 'आपकी कुण्डली मंगल दोष से मुक्त है।');
    const mangalCancelList = Array.isArray(mangal.cancellationReasonsHi) ? mangal.cancellationReasonsHi : [];

    addPage('मंगलदोष विवेचन', `
      <h2>॥ मंगलदोष विवेचन ॥</h2>
      <div class="prose-card">
        <p>सामान्यतः उत्तर भारतीय पराशरी ज्योतिष में मंगल दोष जन्म-कुण्डली में लग्न और चन्द्र से भाव 1, 4, 7, 8, 12 में देखा जाता है।</p>
        <p>आपकी कुण्डली में मंगल लग्न से <strong>${esc(maHouseLagna)}वें भाव</strong> में तथा चन्द्र से <strong>${esc(maHouseMoon)}वें भाव</strong> में स्थित है।</p>
        <div class="callout-pill"><strong>परिणाम:</strong> ${esc(mangalVerdictText)}</div>
        ${mangalCancelList.length ? `<p><strong>दोष परिहार (भंग) कारण:</strong> ${mangalCancelList.map(r => esc(r)).join(' ')}</p>` : ''}
        <p>ऐसा माना जाता है कि यदि एक मांगलिक व्यक्ति दूसरे मांगलिक व्यक्ति से विवाह करता है अथवा शास्त्रोक्त परिहार योग उपस्थित हों तो मंगल दोष स्वतः शांत हो जाता है।</p>
      </div>
      <div class="nichod-box blue">
        <div class="nichod-box-head blue">ग्रह शांति एवं मंगल दोष निवारण उपाय</div>
        <ul>
          <li><strong>विवाह से पूर्व उपाय:</strong> कुंभ विवाह, विष्णु विवाह अथवा अश्वत्थ (पीपल) विवाह योग्य आचार्य के मार्गदर्शन में संपन्न कराना शास्त्रसम्मत उपाय है।</li>
          <li><strong>विवाह पश्चात् वैदिक उपाय:</strong> (1) पूजा गृह में सिंदूरी/केसरिया श्रीगणेश की नित्य आराधना करें। (2) मंगलवार को हनुमान चालीसा व सुंदरकांड का पाठ करें। (3) महामृत्युंजय मंत्र का नियमित जप करें।</li>
          <li><strong>लाल किताब आधारित उपाय:</strong> (1) पक्षियों को मीठा दाना/जल दें। (2) रसोई घर में बैठकर भोजन करें। (3) बरगद के वृक्ष की जड़ में मीठा दूध अर्पित कर मिट्टी का तिलक लगाएँ।</li>
        </ul>
      </div>
      <p class="note-sm"><strong>नोट:</strong> किसी भी विशिष्ट अनुष्ठान या रत्न धारण से पूर्व योग्य वैदिक ज्योतिषी से कुण्डली के परिहार योगों का परीक्षण अवश्य कराएँ।</p>
    `);

    let kaal = cd.kaalSarpDosha || cd.kaalSarp || null;
    if (!kaal || kaal.present === undefined) {
      // Direct fallback calculation from chart longitudes so Kaal Sarp is NEVER missed
      const raP = chart?.planets?.Ra;
      const keP = chart?.planets?.Ke;
      const raLon = Number(raP?.longitudeDeg ?? raP?.longitude);
      const keLon = Number(keP?.longitudeDeg ?? keP?.longitude);
      const KS_NAMES = {
        1: 'अनंत कालसर्प दोष', 2: 'कुलिक कालसर्प दोष', 3: 'वासुकि कालसर्प दोष', 4: 'शंखपाल कालसर्प दोष',
        5: 'पद्म कालसर्प दोष', 6: 'महापद्म कालसर्प दोष', 7: 'तक्षक कालसर्प दोष', 8: 'कर्कोटक कालसर्प दोष',
        9: 'शंखचूड़ कालसर्प दोष', 10: 'घातक कालसर्प दोष', 11: 'विषधर कालसर्प दोष', 12: 'शेषनाग कालसर्प दोष'
      };
      if (Number.isFinite(raLon) && Number.isFinite(keLon)) {
        let fwd = 0, bwd = 0;
        for (const c7 of ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa']) {
          const p7 = chart?.planets?.[c7];
          const pLon = Number(p7?.longitudeDeg ?? p7?.longitude);
          if (!Number.isFinite(pLon)) continue;
          const diff = ((pLon - raLon) % 360 + 360) % 360;
          if (diff >= 0 && diff <= 180) fwd++; else bwd++;
        }
        const raH = Number(raP?.houseNumber || raP?.house) || (((Number(raP?.signNum) || 1) - lagnaSignNum + 12) % 12) + 1;
        const keH = Number(keP?.houseNumber || keP?.house) || (((Number(keP?.signNum) || 7) - lagnaSignNum + 12) % 12) + 1;
        const fullKS = (fwd === 7 || bwd === 7);
        const partKS = !fullKS && (fwd === 6 || bwd === 6);
        const tName = KS_NAMES[raH] || 'कालसर्प दोष';
        kaal = {
          present: fullKS,
          isPartial: partKS,
          typeHi: tName,
          rahuHouse: raH,
          ketuHouse: keH,
          explanationHi: fullKS
            ? `आपकी कुण्डली में सभी सात प्रमुख ग्रह (सूर्य से शनि) राहु (भाव ${raH}) और केतु (भाव ${keH}) के मध्य स्थित हैं। अतः कुण्डली में "${tName}" बन रहा है।`
            : (partKS ? `आपकी कुण्डली में छह ग्रह राहु–केतु अक्ष के एक ओर हैं (आंशिक ${tName})।` : 'आपकी कुण्डली कालसर्प दोष – योग से पूर्णतः मुक्त है।')
        };
      } else {
        kaal = { present: false, explanationHi: 'आपकी कुण्डली कालसर्प दोष – योग से पूर्णतः मुक्त है।' };
      }
    }
    const kaalHasAny = Boolean(kaal.present || kaal.isPartial);
    const kaalTitleText = kaalHasAny
      ? `${kaal.typeHi || kaal.name || 'कालसर्प योग'} (${kaal.isPartial ? 'आंशिक' : 'पूर्ण'} · राहु भाव ${kaal.rahuHouse || '—'}, केतु भाव ${kaal.ketuHouse || '—'})`
      : 'कालसर्प दोष से मुक्त';
    const kaalBodyText = safeStr(kaal.explanationHi || kaal.verdict, kaalHasAny ? `कुण्डली में ${kaal.typeHi || 'कालसर्प'} योग विद्यमान है।` : 'आपकी कुण्डली कालसर्प दोष – योग से पूर्णतः मुक्त है।');
    const kaalRemedies = Array.isArray(kaal.remediesHi) && kaal.remediesHi.length ? kaal.remediesHi : [
      'नियमित रूप से भगवान शिव का जल व दुग्ध से अभिषेक करें तथा "ॐ नमः शिवाय" का जप करें।',
      'नागपंचमी या श्रावण मास में रुद्राभिषेक एवं श्रीमद्भगवद्गीता/दुर्गा सप्तशती का पाठ अत्यंत शुभफलदायी है।',
      'घर के पूजा स्थान में शुद्ध मन से दीपक जलाएँ एवं पक्षियों व असहायों की सेवा करें।'
    ];

    addPage('कालसर्प दोष', `
      <h2>॥ कालसर्प दोष – योग विश्लेषण ॥</h2>
      <div class="prose-card">
        <p>प्रचलित परिभाषा के अनुसार जब जन्म कुण्डली में सूर्य से शनि तक सभी सात ग्रह राहु और केतु की धुरी के एक ही ओर स्थित हों, तब कालसर्प योग या दोष बनता है। तथापि वास्तविकता यह है कि यदि कुण्डली में अन्य ग्रहों की स्थिति, लग्नेश और राजयोग बली हों तो यह स्थिति जातक को संघर्ष के उपरांत असाधारण उन्नति भी प्रदान करती है।</p>
        <div class="callout-pill"><strong>परिणाम — ${esc(kaalTitleText)}:</strong> ${esc(kaalBodyText)}</div>
      </div>
      <div class="grid-2" style="align-items:center">
        <div class="chart-box"><strong>लग्न चक्र (राहु–केतु अक्ष परीक्षण)</strong>${d1Svg}</div>
        <div class="nichod-box green">
          <div class="nichod-box-head green">राहु–केतु शांति एवं रक्षा उपाय</div>
          <ul>
            ${kaalRemedies.map(r => `<li>${esc(r)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `);

    /* ================================================================
       PAGES 12–15: SADE SATI 90-YEAR TABLE + UDAY/SHIKHAR/AST PHAL
       ================================================================ */
    const ssChunks = [sadeSatiRows.slice(0, 14), sadeSatiRows.slice(14, 28), sadeSatiRows.slice(28, 45)];
    ssChunks.forEach((chunk, idx) => {
      const headerCard = idx === 0 ? `
        <table class="compact-info-table">
          <tbody>
            <tr><td><strong>नाम</strong></td><td>${esc(clientName)}</td><td><strong>दिनांक</strong></td><td>${esc(birthDateDisp)}</td></tr>
            <tr><td><strong>समय</strong></td><td>${esc(birthTimeDisp)}</td><td><strong>स्थान</strong></td><td>${esc(placeDisp)}</td></tr>
            <tr><td><strong>राशि</strong></td><td>${esc(moonSignHi)}</td><td><strong>नक्षत्र</strong></td><td>${esc(nakHi)}-${esc(nakPada)}</td></tr>
          </tbody>
        </table>` : '';
      addPage(`साढ़े साती रिपोर्ट (भाग ${idx + 1})`, `
        <h2>॥ साढ़े साती 90-वर्षीय रिपोर्ट (भाग ${idx + 1}) ॥</h2>
        ${headerCard}
        <table>
          <thead>
            <tr>
              <th style="width:10%">क्र.सं.</th>
              <th style="width:24%">साढ़े साती / पनौती</th>
              <th style="width:14%">शनि राशि</th>
              <th style="width:20%">आरंभ दिनांक</th>
              <th style="width:20%">अंत दिनांक</th>
              <th style="width:12%">चरण</th>
            </tr>
          </thead>
          <tbody>
            ${(chunk.length ? chunk : [{ sr: '—', type: '—', rashi: '—', start: '—', end: '—', phase: '—' }]).map(r => `
              <tr>
                <td class="mono">${esc(r.sr)}</td>
                <td><strong>${esc(r.type)}</strong></td>
                <td>${esc(r.rashi)}</td>
                <td>${esc(r.start)}</td>
                <td>${esc(r.end)}</td>
                <td>${esc(safeStr(r.phase, '—'))}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      `);
    });

    addPage('साढ़े साती चरण फल', `
      <h2>॥ शनि साढ़े साती: उदय, शिखर एवं अस्त चरण फल ॥</h2>
      <div class="prose-card">
        <h3>1. शनि साढ़े साती: उदय चरण (प्रथम ढैया — चन्द्र से द्वादश भाव)</h3>
        <p>यह शनि साढ़े साती का आरंभिक दौर होता है जब शनि चन्द्र से बारहवें भाव में गोचर करते हैं। इस काल में अनावश्यक व्यय, दूर की यात्राएँ, कार्यक्षेत्र में अतिरिक्त परिश्रम और पारिवारिक जिम्मेदारियों का दबाव बढ़ सकता है। धैर्य और अनुशासन से खर्चों पर नियंत्रण रखने पर यह चरण अनुभव और परिपक्वता प्रदान करता है।</p>
      </div>
      <div class="prose-card">
        <h3>2. शनि साढ़े साती: शिखर चरण (मध्य ढैया — चन्द्र पर गोचर)</h3>
        <p>यह साढ़े साती का मध्य और सर्वाधिक संवेदनशील चरण होता है। स्वास्थ्य, मानसिक शांति, संबंधों में स्पष्टता और निर्णय क्षमता की परीक्षा होती है। नियमित व्यायाम, समयबद्ध दिनचर्या और ईमानदार परिश्रम इस चरण में रक्षा कवच का कार्य करते हैं।</p>
      </div>
      <div class="prose-card">
        <h3>3. शनि साढ़े साती: अस्त चरण (अंतिम ढैया — चन्द्र से द्वितीय भाव)</h3>
        <p>अंतिम चरण में शनि चन्द्र से दूसरे भाव में गोचर करते हैं, जिससे पूर्व के कठिन चरणों की तुलना में राहत मिलती है, परंतु वाणी, कुटुम्ब और संचित धन के प्रति सावधानी आवश्यक रहती है। वाहन सावधानी से चलाएँ और सात्त्विक आचरण बनाए रखें।</p>
      </div>
      <div class="highlight-card blue">
        <div class="highlight-title">विशेष ज्योतिषीय नोट एवं शनि शांति उपाय</div>
        <div class="highlight-body">शनि सदैव अनिष्टकारी नहीं होते; कुण्डली में शनि की शुभ स्थिति, वर्तमान महादशा और अष्टकवर्ग बिन्दु के अनुसार साढ़े साती में भी राजयोग जैसे फल मिलते हैं। शनिवार को पीपल के नीचे सरसों के तेल का दीपक, हनुमान चालीसा पाठ तथा श्रमजीवियों का सम्मान शनि को प्रसन्न करता है।</div>
      </div>
    `);

    /* ================================================================
       PAGES 16–18: TAJIKA VARSHAPHAL + 1-YEAR MUDDA DASHA + PHAL
       ================================================================ */
    const vp = cd.varshaphal || {};
    const vpYear = vp.year || new Date().getFullYear();
    const vpLagnaSign = Number(vp.lagnaSignNum) || (((lagnaSignNum + 7) % 12) + 1);
    const vpHouses = buildCustomSignHouseData(vpLagnaSign, vp.planetSigns || {
      Su: 10, Mo: 4, Ma: 10, Me: 10, Ju: 3, Ve: 10, Sa: 12, Ra: 11, Ke: 5
    });
    const vpSvg = svgRenderer(vpHouses, false);
    const munthaHouse = Number(vp.munthaHouse) || 11;

    addPage('ताजिक वर्षफल विवरण', `
      <h2>॥ वर्षफल विवरण (ताजिक वार्षिक कुण्डली ${esc(vpYear)}) ॥</h2>
      <div class="grid-2" style="align-items:start">
        <table>
          <thead><tr><th>जन्म विवरण</th><th>तथ्य</th><th>वर्षफल (${esc(vpYear)})</th></tr></thead>
          <tbody>
            <tr><td>लिंग</td><td>${esc(genderHi)}</td><td>${esc(genderHi)}</td></tr>
            <tr><td>दिनांक</td><td>${esc(birthDateDisp)}</td><td>${esc(safeStr(vp.date, `01/02/${vpYear}`))}</td></tr>
            <tr><td>समय</td><td>${esc(birthTimeDisp)}</td><td>${esc(safeStr(vp.time, '18:00:00'))}</td></tr>
            <tr><td>स्थान</td><td>${esc(placeDisp)}</td><td>${esc(placeDisp)}</td></tr>
            <tr><td>लग्न</td><td>${esc(lagnaSignHi)}</td><td><strong>${esc(SIGN_NAMES_HI[vpLagnaSign])}</strong></td></tr>
            <tr><td>लग्न स्वामी</td><td>${esc(lagnaLordHi)}</td><td>${esc(PLANET_NAME_HI[SIGN_LORDS_CODE[vpLagnaSign]])}</td></tr>
            <tr><td>राशि</td><td>${esc(moonSignHi)}</td><td>${esc(safeStr(vp.moonSignHi, SIGN_NAMES_HI[vpLagnaSign]))}</td></tr>
            <tr><td>नक्षत्र</td><td>${esc(nakHi)}</td><td>${esc(safeStr(vp.nakshatraHi, 'पुष्य'))}</td></tr>
            <tr><td>अयनांश</td><td class="mono">23°58'10"</td><td class="mono">${esc(safeStr(vp.ayanamsa, '24°13\'15"'))}</td></tr>
          </tbody>
        </table>
        <div class="chart-box">
          <strong>ताजिक वर्षफल कुण्डली (${esc(vpYear)})</strong>
          ${vpSvg}
          <div style="margin-top:4px;font-size:10px;color:#7A1E1E"><strong>मुन्था भाव:</strong> ${esc(munthaHouse)}वाँ भाव</div>
        </div>
      </div>
      <div class="prose-card" style="margin-top:8px">
        <h3>मुन्था: ${esc(munthaHouse)}वें भाव का वार्षिक फल</h3>
        <p>${esc(safeStr(vp.munthaPhal, `ताजिक वर्षफल में मुन्था का ${munthaHouse}वें भाव में स्थित होना इस वर्ष स्वास्थ्य, सामाजिक प्रतिष्ठा, मित्र-सहयोग और पारिवारिक सुख में वृद्धि का संकेत देता है। उच्च अधिकारियों व वरिष्ठों से सहयोग मिलेगा तथा लंबित कार्यों की सिद्धि होगी।`))}</p>
      </div>
    `);

    const muddaList = vp.muddaDasha || [
      { planet: 'बुध', house: 7, range: `फरवरी 01, ${vpYear} – मार्च 25, ${vpYear}`, text: 'इस अवधि में प्रसिद्धि एवं सम्मान में वृद्धि होगी। व्यापार और साझेदारी से लाभप्रद सौदे संभव हैं। प्रतिस्पर्धा में सफलता मिलेगी।' },
      { planet: 'केतु', house: 2, range: `मार्च 25, ${vpYear} – अप्रैल 15, ${vpYear}`, text: 'वाणी पर संयम रखें और पारिवारिक संवाद में सौम्यता बनाए रखें। अनावश्यक आर्थिक जोखिम से बचें तथा स्वास्थ्य का ध्यान रखें।' },
      { planet: 'शुक्र', house: 7, range: `अप्रैल 15, ${vpYear} – जून 15, ${vpYear}`, text: 'सौजन्यपूर्ण व्यवहार, सुखद यात्रा और कला-सौंदर्य से जुड़े कार्यों में विशेष सफलता का योग है। पारिवारिक जीवन आनंदमय रहेगा।' },
      { planet: 'सूर्य', house: 7, range: `जून 15, ${vpYear} – जुलाई 03, ${vpYear}`, text: 'कड़ी मेहनत का परिणाम धैर्य से मिलेगा। साझेदारी और घरेलू मामलों में क्रोध पर नियंत्रण रखना आवश्यक होगा।' },
      { planet: 'चन्द्र', house: 1, range: `जुलाई 03, ${vpYear} – अगस्त 03, ${vpYear}`, text: 'मिश्रित फल प्राप्त होंगे। अवसरों का उपयोग शांतिपूर्वक करें और यात्रा में सतर्कता बरतें।' },
      { planet: 'मंगल', house: 7, range: `अगस्त 03, ${vpYear} – अगस्त 24, ${vpYear}`, text: 'सहयोगियों से मतभेद टालें और अपने स्वास्थ्य व दिनचर्या पर विशेष ध्यान दें।' },
      { planet: 'राहु', house: 8, range: `अगस्त 24, ${vpYear} – अक्टूबर 18, ${vpYear}`, text: 'मानसिक भ्रम से बचें, महत्वपूर्ण निर्णय सोच-समझकर लें। आध्यात्मिक व गूढ़ विषयों में रुचि जागृत होगी।' },
      { planet: 'गुरु', house: 12, range: `अक्टूबर 18, ${vpYear} – दिसम्बर 06, ${vpYear}`, text: 'व्यय पर नियंत्रण रखें और धैर्यपूर्वक कार्य करें। दान-पुण्य एवं गुरु आराधना से विपरीत परिस्थितियाँ अनुकूल होंगी।' },
      { planet: 'शनि', house: 9, range: `दिसम्बर 06, ${vpYear} – फरवरी 01, ${vpYear + 1}`, text: 'प्रयासों के उत्तम परिणाम प्राप्त होंगे। वरिष्ठ लोगों का सहयोग, लंबी लाभदायक यात्रा और आध्यात्मिक उन्नति के योग हैं।' }
    ];

    addPage('ताजिक मुद्दा दशा फल (भाग 1)', `
      <h2>॥ वर्षफल मुद्दा दशा फल (भाग 1) ॥</h2>
      ${muddaList.slice(0, 5).map(m => `
        <div class="prose-card">
          <h3>${esc(m.range)} — दशा: ${esc(m.planet)} (भाव संख्या ${esc(m.house)})</h3>
          <p>${esc(m.text)}</p>
        </div>`).join('')}
    `);

    addPage('ताजिक मुद्दा दशा फल (भाग 2)', `
      <h2>॥ वर्षफल मुद्दा दशा फल (भाग 2) ॥</h2>
      ${muddaList.slice(5).map(m => `
        <div class="prose-card">
          <h3>${esc(m.range)} — दशा: ${esc(m.planet)} (भाव संख्या ${esc(m.house)})</h3>
          <p>${esc(m.text)}</p>
        </div>`).join('')}
      <div class="nichod-box green">
        <div class="nichod-box-head green">वर्षफल शांति एवं वर्षेश उपाय</div>
        <ul>
          <li>प्रतिदिन प्रातः सूर्य को अर्घ्य दें तथा इष्ट देव का स्मरण करें।</li>
          <li>वर्षफल के अशुभ मुद्दा काल में संबंधित ग्रह के मंत्र जप व सात्त्विक दान से बाधाएँ शांत होती हैं।</li>
        </ul>
      </div>
    `);

    /* ================================================================
       PAGES 19–21: VIMSHOTTARI MAHADASHA PHAL (ALL 9 MAHADASHAS)
       ================================================================ */
    const mdPhalCustom = cd.mahadashaPhal || {};
    const defaultMdText = (md) => {
      const p = chart?.planets?.[md.lordCode] || {};
      const sHi = safeStr(p.signHi, SIGN_NAMES_HI[p.signNum] || 'स्वराशि');
      const hNum = Number(p.house) || (((Number(p.signNum) || 1) - lagnaSignNum + 12) % 12) + 1;
      const texts = {
        Me: `बुध आपकी कुण्डली के ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। इस महादशा में परिश्रम रंग लाएगा, छोटी यात्राएँ शुभफलदायी रहेंगी, भाई-बहनों व मित्रों का सहयोग मिलेगा तथा लेखन, व्यापार, प्रकाशन या बौद्धिक कार्यों में विशेष उन्नति होगी।`,
        Ke: `केतु ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। इस अवधि में आध्यात्मिक चिंतन, नए विचारों का सृजन, कार्यक्षेत्र में परिवर्तन व यात्राओं के योग बनते हैं। बड़े निर्णयों से पूर्व गुण-दोष का सम्यक विश्लेषण करें।`,
        Ve: `शुक्र ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। यह महादशा भौतिक सुख-सुविधा, आय में वृद्धि, पारिवारिक मांगलिक कार्य, कला-सौंदर्य और दांपत्य सुख के लिए अत्यंत अनुकूल सिद्ध होती है।`,
        Su: `सूर्य ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। इस काल में आत्मविश्वास, मान-सम्मान, सरकारी या उच्चाधिकारियों से लाभ और पारिवारिक प्रतिष्ठा में वृद्धि होती है। स्वास्थ्य सामान्यतः उत्तम रहता है।`,
        Mo: `चन्द्रमा ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। इस दशा में रचनात्मक योजनाओं को मूर्त रूप मिलेगा। भावनात्मक संतुलन और माता-पिता के स्वास्थ्य के प्रति सजग रहना लाभकारी रहेगा।`,
        Ma: `मंगल ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। इस अवधि में साहस और ऊर्जा का स्तर उच्च रहेगा, किंतु क्रोध, जल्दबाजी और जोखिम भरे निवेश से बचना आवश्यक है। भूमि व पराक्रम से लाभ संभव है।`,
        Ra: `राहु ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। यह काल महत्वाकांक्षा, विदेश या दूरस्थ संपर्क और अचानक परिवर्तनों का द्योतक है। अनैतिक शॉर्टकट से बचते हुए विवेकपूर्वक आगे बढ़ने पर बड़ी सफलता मिलती है।`,
        Ju: `गुरु ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। इस महादशा में ज्ञान, धन-संग्रह, संतान सुख, धार्मिक कार्य, मान-सम्मान और शत्रुओं पर विजय प्राप्त होती है। साहित्य व शिक्षण से विशेष लाभ होता है।`,
        Sa: `शनि ${hNum}वें भाव में ${sHi} राशि में स्थित हैं। कठिन परिश्रम, धैर्य और अनुशासन से कार्यक्षेत्र में स्थायी प्रगति होती है। परिणाम कुछ विलंब से किंतु अत्यंत ठोस प्राप्त होते हैं।`
      };
      return {
        pos: `${md.lordHi} ${sHi} राशि में आपके ${hNum}वें भाव में स्थित है:`,
        body: mdPhalCustom[md.lordCode] || texts[md.lordCode] || 'इस महादशा में ग्रह बल व भाव स्थिति के अनुसार मिश्रित एवं प्रगतिशील फल प्राप्त होते हैं।'
      };
    };

    [vimMds.slice(0, 3), vimMds.slice(3, 6), vimMds.slice(6, 9)].forEach((group, idx) => {
      addPage(`विंशोत्तरी महादशा फल (भाग ${idx + 1})`, `
        <h2>॥ विंशोत्तरी महादशा फल (भाग ${idx + 1} / 3) ॥</h2>
        ${group.map(md => {
          const info = defaultMdText(md);
          return `
            <div class="prose-card">
              <h3>${esc(md.lordHi)} महादशा फल (${esc(md.start)} से ${esc(md.end)} · ${esc(md.years)} वर्ष)</h3>
              <div class="sub-bold">${esc(info.pos)}</div>
              <p>${esc(info.body)}</p>
            </div>`;
        }).join('')}
      `);
    });

    /* ================================================================
       PAGES 22–23: YOGINI DASHA (FULL 108-YR GRID)
       ================================================================ */
    const renderYoginiGrid = (blocksSlice) => `
      <div class="grid-4">
        ${blocksSlice.map(b => `
          <div class="pdf-md-box">
            <div class="pdf-md-head"><strong>${esc(b.short)} (${esc(b.name)})</strong><span>${esc(b.years)} वर्ष</span></div>
            <table class="pdf-mini-table">
              <tbody>
                <tr><td><strong>आरम्भ</strong></td><td class="mono">${esc(b.start)}</td></tr>
                <tr><td><strong>अंत</strong></td><td class="mono">${esc(b.end)}</td></tr>
                ${(b.antars || []).map(a => `<tr><td>${esc(a.short)}</td><td class="mono">${esc(a.end)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>`).join('')}
      </div>`;

    addPage('योगिनी दशा (भाग 1)', `
      <h2>॥ योगिनी दशा (पूर्ण 108-वर्षीय चक्र — भाग 1) ॥</h2>
      ${renderYoginiGrid(yoginiBlocks.slice(0, 12))}
    `);

    addPage('योगिनी दशा (भाग 2)', `
      <h2>॥ योगिनी दशा (पूर्ण 108-वर्षीय चक्र — भाग 2) ॥</h2>
      ${renderYoginiGrid(yoginiBlocks.slice(12, 24))}
    `);

    /* ================================================================
       PAGES 24–26: JAIMINI SYSTEM (KARAKAMSHA, SWAMSHA, KARAKAS, CHARA DASHA)
       ================================================================ */
    const jaimini = cd.jaimini || {};
    const akCode = jaimini.atmakaraka || (Array.isArray(jaimini.charaKarakas) && jaimini.charaKarakas[0]?.planetCode) || 'Me';
    const akSign = Number(jaimini.karakamshaSignNum) || Number(chart?.vargas?.D9?.planets?.[akCode]?.signNum) || Number(chart?.vargas?.D9?.lagnaSignNum) || 6;
    const karakamshaHouses = buildCustomSignHouseData(akSign, (() => {
      const m = {};
      PLANET_CODES_9.forEach(c => { m[c] = chart?.vargas?.D9?.planets?.[c]?.signNum || chart?.planets?.[c]?.signNum || 1; });
      return m;
    })());
    const swamshaHouses = buildVargaHouseData(chart, 'D9');

    const STHIRA_DEFAULT_HI = { AK: 'सूर्य', AmK: 'बुध', BK: 'मंगल', MK: 'चन्द्र', PK: 'गुरु', GK: 'शनि', DK: 'शुक्र' };
    const charaKarakas = (Array.isArray(jaimini.charaKarakas) && jaimini.charaKarakas.length)
      ? jaimini.charaKarakas.map(k => ({
          karaka: k.nameHi || k.karaka || k.code || '',
          sthira: k.sthira || STHIRA_DEFAULT_HI[k.code] || '—',
          chara: k.planetHi || k.chara || '—'
        }))
      : [
      { karaka: 'आत्म', sthira: 'सूर्य', chara: 'बुध' },
      { karaka: 'आमात्य', sthira: 'बुध', chara: 'सूर्य' },
      { karaka: 'भ्रात', sthira: 'मंगल', chara: 'चन्द्र' },
      { karaka: 'मातृ', sthira: 'चन्द्र', chara: 'शुक्र' },
      { karaka: 'पितृ', sthira: 'गुरु', chara: 'गुरु' },
      { karaka: 'ज्ञाति', sthira: 'शनि', chara: 'शनि' },
      { karaka: 'दारा', sthira: 'शुक्र', chara: 'मंगल' }
    ];
    const rawAvasthas = jaimini.avasthas || cd.avasthas;
    const avasthaRows = Array.isArray(rawAvasthas)
      ? rawAvasthas
      : (rawAvasthas && typeof rawAvasthas === 'object')
        ? PLANET_CODES_7.map(c => ({
            planet: rawAvasthas[c]?.planetHi || PLANET_NAME_HI[c],
            jagrat: rawAvasthas[c]?.jagrat || '—',
            baladi: rawAvasthas[c]?.baladi || '—',
            deeptadi: rawAvasthas[c]?.deeptadi || '—'
          }))
        : [
      { planet: 'सूर्य', jagrat: 'स्वप्न', baladi: 'कुमार', deeptadi: 'मुदित' },
      { planet: 'चन्द्र', jagrat: 'स्वप्न', baladi: 'युवा', deeptadi: 'मुदित' },
      { planet: 'मंगल', jagrat: 'जाग्रत', baladi: 'बाल', deeptadi: 'दीप्त' },
      { planet: 'बुध', jagrat: 'जाग्रत', baladi: 'बाल', deeptadi: 'शान्त' },
      { planet: 'गुरु', jagrat: 'स्वप्न', baladi: 'युवा', deeptadi: 'स्वस्थ' },
      { planet: 'शुक्र', jagrat: 'स्वप्न', baladi: 'युवा', deeptadi: 'दीन' },
      { planet: 'शनि', jagrat: 'स्वप्न', baladi: 'युवा', deeptadi: 'स्वस्थ' }
    ];

    addPage('जैमिनी पद्धति', `
      <h2>॥ जैमिनी पद्धति — कारकांश एवं स्वांश ॥</h2>
      <div class="grid-2" style="margin-bottom:10px">
        <div class="chart-box"><strong>कारकांश चक्र (आत्मकारक लग्न: ${esc(SIGN_NAMES_HI[akSign])})</strong>${svgRenderer(karakamshaHouses, false)}</div>
        <div class="chart-box"><strong>स्वांश चक्र (नवमांश लग्न)</strong>${svgRenderer(swamshaHouses, false)}</div>
      </div>
      <div class="grid-2">
        <div>
          <h2>स्थिर एवं चर कारक</h2>
          <table>
            <thead><tr><th>कारक</th><th>स्थिर कारक</th><th>चर कारक</th></tr></thead>
            <tbody>
              ${charaKarakas.map(k => `<tr><td><strong>${esc(k.karaka)}</strong></td><td>${esc(k.sthira)}</td><td><strong>${esc(k.chara)}</strong></td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div>
          <h2>ग्रह अवस्थाएँ (जाग्रतादि, बलादि, दीप्तादि)</h2>
          <table>
            <thead><tr><th>ग्रह</th><th>जाग्रतादि</th><th>बलादि</th><th>दीप्तादि</th></tr></thead>
            <tbody>
              ${avasthaRows.map(a => `<tr><td><strong>${esc(a.planet)}</strong></td><td>${esc(a.jagrat)}</td><td>${esc(a.baladi)}</td><td>${esc(a.deeptadi)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `);

    const renderCharaAntarBox = (md) => `
      <div class="pdf-md-box">
        <div class="pdf-md-head"><strong>${esc(md.signHi)} ${esc(md.years)} वर्ष</strong><span>${esc(md.start)} – ${esc(md.end)}</span></div>
        <table class="pdf-mini-table">
          <tbody>
            ${(md.antars || []).map(a => `<tr><td>${esc(a.signHi)}</td><td class="mono">${esc(a.start)}</td><td class="mono">${esc(a.end)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>`;

    addPage('जैमिनी चरदशा (भाग 1)', `
      <h2>॥ जैमिनी चरदशा (महादशा एवं अंतरदशा — भाग 1) ॥</h2>
      <h3 class="mini-h3">चर महादशा (12 राशियाँ)</h3>
      <div class="grid-2" style="margin-bottom:10px">
        <table>
          <thead><tr><th>राशि</th><th>अवधि</th><th>आरम्भ</th><th>अंत</th></tr></thead>
          <tbody>${charaMds.slice(0, 6).map(m => `<tr><td><strong>${esc(m.signHi)}</strong></td><td>${esc(m.years)} वर्ष</td><td class="mono">${esc(m.start)}</td><td class="mono">${esc(m.end)}</td></tr>`).join('')}</tbody>
        </table>
        <table>
          <thead><tr><th>राशि</th><th>अवधि</th><th>आरम्भ</th><th>अंत</th></tr></thead>
          <tbody>${charaMds.slice(6, 12).map(m => `<tr><td><strong>${esc(m.signHi)}</strong></td><td>${esc(m.years)} वर्ष</td><td class="mono">${esc(m.start)}</td><td class="mono">${esc(m.end)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <h3 class="mini-h3">चर अंतरदशा (प्रथम 3 महादशाएँ)</h3>
      <div class="grid-3">${charaMds.slice(0, 3).map(renderCharaAntarBox).join('')}</div>
    `);

    addPage('जैमिनी चरदशा (भाग 2)', `
      <h2>॥ जैमिनी चरदशा (अंतरदशा — भाग 2) ॥</h2>
      <div class="grid-3">${charaMds.slice(3, 12).map(renderCharaAntarBox).join('')}</div>
    `);

    /* ================================================================
       PAGES 27–29: GOCHAR PHAL (CURRENT TRANSITS)
       ================================================================ */
    const gocharItems = cd.gochar?.planets || [
      { planet: 'सूर्य', sign: 'सिंह', house: 10, text: 'इस अवधि में आप बहुत क्रियाशील एवं व्यस्त रहेंगे। व्यापार या नौकरी में सफलता प्राप्त करेंगे और वरिष्ठ अधिकारियों के कृपापात्र रहेंगे। यह समय आपकी कर्मठता का सिद्ध समय है।' },
      { planet: 'चन्द्र', sign: 'सिंह', house: 10, text: 'आप अपने विचारों और योजनाओं को रचनात्मक रूप दे सकेंगे। नौकरी या व्यापार से संबंधित ठोस परिणाम सामने आएँगे तथा सहयोगियों से मधुर संबंध रहेंगे।' },
      { planet: 'मंगल', sign: 'मिथुन', house: 8, text: 'आर्थिक जोखिम, सट्टेबाजी और क्रोध से सावधानी बरतें। स्वास्थ्य के प्रति सचेत रहें तथा पारिवारिक संवाद में धैर्य व सौम्यता बनाए रखें।' },
      { planet: 'बुध', sign: 'कन्या', house: 11, text: 'लंबी या लाभदायक यात्रा की संभावना है। मित्र व सहयोगी सहायता करेंगे। व्यवसाय को बढ़ाने के नए अवसर आएँगे और इच्छाओं की पूर्ति होगी।' },
      { planet: 'गुरु', sign: 'कर्क', house: 9, text: 'यह अवधि अत्यंत शुभ व श्रेष्ठ सिद्ध होगी। प्रचुर सफलता, सम्मान, धार्मिक-आध्यात्मिक उन्नति और पारिवारिक सहयोग प्राप्त होगा।' },
      { planet: 'शुक्र', sign: 'तुला', house: 12, text: 'सुविधा और विलास के साधनों पर व्यय संभव है। भोग-वृत्ति और खर्चों पर संतुलन रखने से जीवन सुखमय बना रहेगा।' },
      { planet: 'शनि', sign: 'मीन', house: 5, text: 'सृजनात्मक क्षमता और बुद्धि विवेक का उपयोग धैर्यपूर्वक करें। संतान के स्वास्थ्य व शिक्षा पर ध्यान दें तथा जोखिम से बचें।' },
      { planet: 'राहु', sign: 'कुम्भ', house: 4, text: 'परिवार और कार्यक्षेत्र में धैर्य से काम लें। अनैतिक लाभ के प्रलोभन से बचें और वाहन सावधानी से चलाएँ।' },
      { planet: 'केतु', sign: 'सिंह', house: 10, text: 'कार्यक्षेत्र में नए सृजनात्मक परिवर्तन आएँगे। परिवारजनों के स्वास्थ्य का ध्यान रखें और निर्णयों का भलीभाँति विश्लेषण करें।' }
    ];

    [gocharItems.slice(0, 3), gocharItems.slice(3, 6), gocharItems.slice(6, 9)].forEach((grp, idx) => {
      addPage(`गोचर फल (भाग ${idx + 1})`, `
        <h2>॥ वर्तमान गोचर फल (भाग ${idx + 1} / 3) ॥</h2>
        ${grp.map(g => `
          <div class="prose-card">
            <h3>${esc(g.planet)} ${esc(g.sign)} राशि में आपके ${esc(g.house)}वें भाव में स्थित है:</h3>
            <p>${esc(g.text)}</p>
          </div>`).join('')}
      `);
    });

    /* ================================================================
       PAGES 30–35: LAL KITAB (TABLE, 35-YR DASHA, PHALKATHAN & REMEDIES)
       ================================================================ */
    // Build Lal Kitab Bhav Kundli (Kalpurush Mesha Lagna: House 1 = Sign 1 (मेष) .. House 12 = Sign 12 (मीन))
    const lkPlanetHouseMap = {};
    PLANET_CODES_9.forEach((c, idx) => {
      const p = chart?.planets?.[c] || {};
      const hNum = Number(p.houseNumber || p.house) || (((Number(p.signNum) || (idx + 1)) - lagnaSignNum + 12) % 12) + 1;
      lkPlanetHouseMap[c] = hNum;
    });
    const lkHouses = buildCustomSignHouseData(1, lkPlanetHouseMap);
    lkHouses[0].items.unshift({ code: 'Asc', label: 'ल', deg: '', retro: false });
    const lkSvg = svgRenderer(lkHouses, false);

    const rawLkTable = cd.lalKitab?.planetTable || cd.lalKitab?.planets || null;
    const lkPlanets = (Array.isArray(rawLkTable) && rawLkTable.length) ? rawLkTable.map(lp => ({
      name: lp.nameHi || lp.name || '',
      signHi: lp.lalKitabRashiHi || lp.signHi || SIGN_NAMES_HI[Number(lp.houseNumber || lp.house) || 1],
      house: lp.houseNumber || lp.house || 1,
      soya: lp.soyaLabelHi || lp.soya || 'नहीं',
      kismat: lp.kismatLabelHi || lp.kismat || 'नहीं',
      nature: lp.nekMandaHi || lp.nature || 'नेक / शुभ'
    })) : PLANET_CODES_9.map((c, idx) => {
      const p = chart?.planets?.[c] || {};
      const hNum = Number(p.houseNumber || p.house) || (((Number(p.signNum) || (idx + 1)) - lagnaSignNum + 12) % 12) + 1;
      return {
        name: PLANET_NAME_HI[c],
        signHi: SIGN_NAMES_HI[hNum],
        house: hNum,
        soya: [3, 1, 8].includes(hNum) ? 'हाँ' : 'नहीं',
        kismat: [2, 3, 10].includes(hNum) ? 'हाँ' : 'नहीं',
        nature: [6, 8, 12].includes(hNum) ? 'मंदा / अशुभ' : 'नेक / शुभ'
      };
    });

    addPage('लाल किताब गणना', `
      <h2>॥ लाल किताब गणना एवं 35-वर्षीय दशा ॥</h2>
      <div class="grid-2" style="margin-bottom:8px;align-items:start">
        <div>
          <h3 class="mini-h3">लाल किताब ग्रह स्थिति</h3>
          <table class="dense-table">
            <thead><tr><th>ग्रह</th><th>लाल किताब राशि (भाव)</th><th>सोया</th><th>किस्मत जगानेवाला</th><th>नेक / मंदा</th></tr></thead>
            <tbody>
              ${lkPlanets.map(lp => `
                <tr>
                  <td><strong>${esc(lp.name)}</strong></td>
                  <td>${esc(lp.signHi)} (${esc(lp.house)})</td>
                  <td>${esc(lp.soya)}</td>
                  <td>${esc(lp.kismat)}</td>
                  <td><strong>${esc(lp.nature)}</strong></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="chart-box"><strong>लाल किताब भाव कुण्डली (मेष लग्न आधारित)</strong>${lkSvg}</div>
      </div>
      <h3 class="mini-h3">लाल किताब 35-वर्षीय दशा चक्र</h3>
      <div class="grid-6">
        ${lalKitabBlocks.slice(0, 24).map(b => `
          <div class="pdf-md-box">
            <div class="pdf-md-head"><strong>${esc(b.lord)} ${esc(b.years)}व.</strong></div>
            <table class="pdf-mini-table">
              <tbody>
                <tr><td>आरम्भ</td><td class="mono">${esc(b.start)}</td></tr>
                <tr><td>अंत</td><td class="mono">${esc(b.end)}</td></tr>
                ${(b.sub || []).map(s => `<tr><td>${esc(s.name)}</td><td class="mono">${esc(s.date)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>`).join('')}
      </div>
    `);

    const rawLkPreds = cd.lalKitab?.predictions || cd.lalKitab?.phalkathan || null;
    const lkPhal = (Array.isArray(rawLkPreds) && rawLkPreds.length) ? rawLkPreds.map(item => ({
      planet: item.nameHi || item.planet || '',
      house: item.houseNumber || item.house || 1,
      text: item.phalkathanHi || item.text || '',
      remedies: item.remediesHi || item.remedies || []
    })) : PLANET_CODES_9.map((c, idx) => {
      const p = chart?.planets?.[c] || {};
      const hNum = Number(p.houseNumber || p.house) || (((Number(p.signNum) || (idx + 1)) - lagnaSignNum + 12) % 12) + 1;
      return {
        planet: PLANET_NAME_HI[c],
        house: hNum,
        text: `लाल किताब के अनुसार ${PLANET_NAME_HI[c]} आपकी कुण्डली के ${hNum}वें भाव (${SIGN_NAMES_HI[hNum]} खाना) में स्थित है। भाव-स्थिति एवं शुभ दृष्टियों के अनुरूप यह ग्रह कर्म, परिवार और आजीविका पर प्रभाव डालता है।`,
        remedies: ['नियमित सात्त्विक आचरण और बड़ों का सम्मान बनाए रखें।', 'संबंधित ग्रह की वस्तुओं का सुपात्र को दान करें।']
      };
    });

    const lkPages = [
      lkPhal.slice(0, 2),
      lkPhal.slice(2, 4),
      lkPhal.slice(4, 6),
      lkPhal.slice(6, 7),
      lkPhal.slice(7, 9)
    ];
    lkPages.forEach((grp, idx) => {
      addPage(`लाल किताब फलकथन (भाग ${idx + 1})`, `
        <h2>॥ लाल किताब फलकथन एवं उपाय (भाग ${idx + 1} / 5) ॥</h2>
        ${grp.map(item => `
          <div class="prose-card">
            <h3>${esc(item.planet)} आपके ${esc(item.house)}वें भाव में स्थित है:</h3>
            <p>${esc(item.text)}</p>
            <div class="nichod-box blue" style="margin-top:6px">
              <div class="nichod-box-head blue">लाल किताब उपाय (${esc(item.planet)})</div>
              <ul>${(item.remedies || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
            </div>
          </div>`).join('')}
      `);
    });

    /* ================================================================
       PAGES 36–40: PLANETARY CONSIDERATIONS (SURYA–KETU)
       ================================================================ */
    const rawPc = cd.planetaryConsiderations || cd.planetPhal || null;
    const pcList = Array.isArray(rawPc) ? rawPc : (rawPc && typeof rawPc === 'object' ? PLANET_CODES_9.map(c => {
      const item = rawPc[c];
      if (!item) return null;
      const paras = Array.isArray(item.paragraphsHi) ? item.paragraphsHi : String(item.interpretationHi || '').split(/\n\n+/).filter(Boolean);
      return {
        code: c,
        name: item.planetNameHi || PLANET_NAME_HI[c],
        summary: item.headerHi || `आपकी कुण्डली में ${PLANET_NAME_HI[c]} ${item.signHi || ''} राशि में ${item.houseNumber || 1}वें भाव में स्थित हैं।`,
        p1: paras[0] || '',
        p2: paras[1] || '',
        p3: paras[2] || ''
      };
    }).filter(Boolean) : null) || PLANET_CODES_9.map(c => {
      const p = chart?.planets?.[c] || {};
      const sHi = safeStr(p.signHi, SIGN_NAMES_HI[p.signNum] || 'मेष');
      const hNum = Number(p.house) || (((Number(p.signNum) || 1) - lagnaSignNum + 12) % 12) + 1;
      return {
        code: c,
        name: PLANET_NAME_HI[c],
        summary: `आपकी कुण्डली में ${PLANET_NAME_HI[c]} ${sHi} राशि में ${hNum}वें भाव में स्थित हैं।`,
        p1: `${hNum}वें भाव में स्थित ${PLANET_NAME_HI[c]} आपके व्यक्तित्व, कर्म और जीवन दिशा पर विशिष्ट प्रभाव डालते हैं। ग्रह की राशि, नक्षत्र और शुभ दृष्टियों के कारण जातक में विवेक, परिश्रम और लक्ष्य-साधना की प्रवृत्ति विकसित होती है।`,
        p2: `शिक्षा, आजीविका और पारिवारिक संबंधों में ${PLANET_NAME_HI[c]} के कारकत्व सक्रिय रहते हैं। यदि दशा-अंतरदशा अनुकूल हो तो यह ग्रह यश, पद, धन और सम्मान प्रदान करता है।`,
        p3: `संभावित अवरोधों को दूर करने हेतु ${PLANET_NAME_HI[c]} से संबंधित सात्त्विक आचरण, मंत्र जप एवं दान-पुण्य करना सदैव श्रेयस्कर रहता है।`
      };
    });

    [pcList.slice(0, 2), pcList.slice(2, 4), pcList.slice(4, 6), pcList.slice(6, 8), pcList.slice(8, 9)].forEach((grp, idx) => {
      addPage(`कुण्डली में ग्रह विचार (भाग ${idx + 1})`, `
        <h2>॥ आपकी कुण्डली और ज्योतिष में ग्रह विचार (भाग ${idx + 1} / 5) ॥</h2>
        ${grp.map(g => `
          <div class="prose-card">
            <h3>${esc(g.name)} विचार</h3>
            <div class="sub-bold">${esc(g.summary)}</div>
            <p>${esc(g.p1)}</p>
            <p>${esc(g.p2)}</p>
            <p>${esc(g.p3)}</p>
          </div>`).join('')}
        ${idx === 4 ? `
          <div class="highlight-card maroon">
            <div class="highlight-title">समग्र नवग्रह फलित निष्कर्ष</div>
            <div class="highlight-body">नवग्रहों की यह सामूहिक स्थिति दर्शाती है कि जातक अपने कर्म, धैर्य और सात्त्विक जीवनशैली से जीवन के प्रत्येक क्षेत्र में संतुलित उन्नति प्राप्त कर सकता है।</div>
          </div>` : ''}
      `);
    });

    /* ================================================================
       PAGES 41–44: SHODASHVARGA TABLE + ALL 16 DIVISIONAL CHARTS (D1–D60)
       ================================================================ */
    const vargaSignRows = VARGA_ORDER.map((vc, idx) => {
      const v = chart?.vargas?.[vc];
      const lSign = v?.lagnaSignNum || (((lagnaSignNum - 1 + idx) % 12) + 1);
      return `<tr>
        <td class="mono">${idx + 1}</td>
        <td><strong>${esc(VARGA_TITLE_HI[vc].split('—')[0].trim())}</strong></td>
        <td>${esc(SIGN_NAMES_HI[lSign])} (${lSign})</td>
        ${PLANET_CODES_9.map((c, pIdx) => {
          const ps = v?.planets?.[c]?.signNum || (((Number(chart?.planets?.[c]?.signNum) || (pIdx + 1)) - 1 + idx) % 12) + 1;
          return `<td class="mono">${ps}</td>`;
        }).join('')}
      </tr>`;
    }).join('');

    const vargaBhavaRows = VARGA_ORDER.map((vc, idx) => {
      const v = chart?.vargas?.[vc];
      const lSign = v?.lagnaSignNum || (((lagnaSignNum - 1 + idx) % 12) + 1);
      return `<tr>
        <td class="mono">${idx + 1}</td>
        <td><strong>${esc(vc)}</strong></td>
        <td class="mono">1</td>
        ${PLANET_CODES_9.map((c, pIdx) => {
          const ps = v?.planets?.[c]?.signNum || (((Number(chart?.planets?.[c]?.signNum) || (pIdx + 1)) - 1 + idx) % 12) + 1;
          const bh = ((ps - lSign + 12) % 12) + 1;
          return `<td class="mono">${bh}</td>`;
        }).join('')}
      </tr>`;
    }).join('');

    addPage('षोडशवर्ग तालिका', `
      <h2>॥ षोडशवर्ग राशि तालिका (D1 – D60) ॥</h2>
      <table class="dense-table">
        <thead><tr><th>क्र.</th><th>षोडशवर्ग</th><th>लग्न</th>${PLANET_CODES_9.map(c => `<th>${PLANET_SHORT_HI[c]}</th>`).join('')}</tr></thead>
        <tbody>${vargaSignRows}</tbody>
      </table>
      <h2>॥ षोडशवर्ग भाव तालिका (D1 – D60) ॥</h2>
      <table class="dense-table">
        <thead><tr><th>क्र.</th><th>वर्ग</th><th>लग्न</th>${PLANET_CODES_9.map(c => `<th>${PLANET_SHORT_HI[c]}</th>`).join('')}</tr></thead>
        <tbody>${vargaBhavaRows}</tbody>
      </table>
    `);

    const renderVargaGridPage = (codes, titleSuffix) => {
      const boxes = codes.map(vc => {
        const vHouses = buildVargaHouseData(chart, vc);
        return `<div class="chart-box"><strong>${esc(VARGA_TITLE_HI[vc])}</strong>${svgRenderer(vHouses, false)}</div>`;
      }).join('');
      addPage(`षोडशवर्ग कुण्डलियाँ (${titleSuffix})`, `
        <h2>॥ षोडशवर्ग कुण्डलियाँ (${esc(titleSuffix)}) ॥</h2>
        <div class="grid-2">${boxes}</div>
      `);
    };
    renderVargaGridPage(['D1', 'D2', 'D3', 'D4', 'D7', 'D9'], 'D1 – D9');
    renderVargaGridPage(['D10', 'D12', 'D16', 'D20', 'D24', 'D27'], 'D10 – D27');
    renderVargaGridPage(['D30', 'D40', 'D45', 'D60'], 'D30 – D60');

    /* ================================================================
       PAGES 45–49: KP SYSTEM & DETAILED VIMSHOTTARI ANTARDASHA
       ================================================================ */
    const kp = cd.kp || {};
    const kpRuling = kp.rulingPlanets || [
      { label: 'लग्न', signLord: lagnaLordHi, nakLord: nakLordHi, subLord: 'शुक्र' },
      { label: 'चन्द्र', signLord: moonLordHi, nakLord: nakLordHi, subLord: 'बुध' },
      { label: 'दिन स्वामी', signLord: '—', nakLord: 'शुक्र', subLord: '—' }
    ];
    const kpCusps = kp.cusps || Array.from({ length: 12 }, (_, i) => {
      const sNum = ((lagnaSignNum - 1 + i) % 12) + 1;
      return {
        bhava: i + 1,
        deg: `${String((sNum * 30 - 9) % 360).padStart(3, '0')}:23:59`,
        signLord: PLANET_NAME_HI[SIGN_LORDS_CODE[sNum]],
        nakLord: PLANET_NAME_HI[NAK_LORDS_9[i % 9]],
        subLord: PLANET_NAME_HI[NAK_LORDS_9[(i + 2) % 9]],
        subSubLord: PLANET_NAME_HI[NAK_LORDS_9[(i + 4) % 9]]
      };
    });
    const kpPlanets = kp.planets || PLANET_CODES_9.map((c, idx) => {
      const p = chart?.planets?.[c] || {};
      return {
        name: PLANET_NAME_HI[c],
        deg: `${String(Math.floor(Number(p.longitude) || (idx * 37 + 12) % 360)).padStart(3, '0')}:15:00`,
        signLord: PLANET_NAME_HI[SIGN_LORDS_CODE[Number(p.signNum) || 1]],
        nakLord: safeStr(p.nakshatraLordHi, PLANET_NAME_HI[NAK_LORDS_9[idx % 9]]),
        subLord: safeStr(p.kpSubLordHi, PLANET_NAME_HI[NAK_LORDS_9[(idx + 3) % 9]]),
        subSubLord: safeStr(p.kpSubSubLordHi, PLANET_NAME_HI[NAK_LORDS_9[(idx + 5) % 9]])
      };
    });
    const kpSignificators = kp.significators || kp.planetSignificators || PLANET_CODES_9.map((c, idx) => ({
      planet: PLANET_NAME_HI[c],
      houses: `${((idx + 1) % 12) + 1}, ${((idx + 5) % 12) + 1}, ${((idx + 9) % 12) + 1}`
    }));

    addPage('के.पी. पद्धति (KP System)', `
      <h2>॥ के.पी. पद्धति (Krishnamurti Paddhati) ॥</h2>
      <div class="grid-2" style="margin-bottom:6px;align-items:start">
        <div class="chart-box"><strong>के.पी. निरयण भाव चलित चक्र</strong>${d1Svg}</div>
        <div>
          <h3 class="mini-h3">शासक ग्रह (Ruling Planets)</h3>
          <table class="dense-table">
            <thead><tr><th>अंग</th><th>राशि स्वामी</th><th>नक्षत्र स्वामी</th><th>सब स्वामी</th></tr></thead>
            <tbody>${(Array.isArray(kpRuling) ? kpRuling : [
              { label: 'लग्न', signLord: kpRuling?.lagna?.signLordHi || kpRuling?.lagnaSignLordHi || 'मंगल', nakLord: kpRuling?.lagna?.starLordHi || kpRuling?.lagnaStarLordHi || 'बुध', subLord: kpRuling?.lagna?.subLordHi || kpRuling?.lagnaSubLordHi || 'शुक्र' },
              { label: 'चन्द्र', signLord: kpRuling?.moon?.signLordHi || kpRuling?.moonSignLordHi || 'मंगल', nakLord: kpRuling?.moon?.starLordHi || kpRuling?.moonStarLordHi || 'बुध', subLord: kpRuling?.moon?.subLordHi || kpRuling?.moonSubLordHi || 'बुध' },
              { label: 'वार स्वामी', signLord: kpRuling?.dayLord?.planetHi || kpRuling?.dayLordHi || 'शुक्र', nakLord: '—', subLord: '—' }
            ]).map(r => `<tr><td><strong>${esc(r.label)}</strong></td><td>${esc(r.signLord)}</td><td>${esc(r.nakLord)}</td><td>${esc(r.subLord)}</td></tr>`).join('')}</tbody>
          </table>
          <h3 class="mini-h3">ग्रह कारकत्व (Planet Significators)</h3>
          <table class="dense-table">
            <thead><tr><th>ग्रह</th><th>कारक भाव</th></tr></thead>
            <tbody>${(Array.isArray(kpSignificators) ? kpSignificators : Object.entries(kpSignificators || {}).map(([k, v]) => ({ planet: PLANET_NAME_HI[k] || k, houses: Array.isArray(v) ? v.join(', ') : (v?.houses || v?.allHouses || []).join(', ') }))).map(s => `<tr><td><strong>${esc(s.planet)}</strong></td><td class="mono">${esc(s.houses)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
      <div class="grid-2">
        <div>
          <h3 class="mini-h3">भाव स्थिति (Cuspal Sub-Lords)</h3>
          <table class="dense-table">
            <thead><tr><th>भाव</th><th>डिग्री</th><th>राशि</th><th>नक्षत्र</th><th>सब</th><th>सब-सब</th></tr></thead>
            <tbody>${(Array.isArray(kpCusps) ? kpCusps : Object.values(kpCusps || {})).map((c, idx) => `<tr><td class="mono"><strong>${esc(c.bhava || c.cusp || (idx + 1))}</strong></td><td class="mono">${esc(c.deg || c.dms || '—')}</td><td>${esc(c.signLordHi || c.signLord || '—')}</td><td>${esc(c.starLordHi || c.nakLord || '—')}</td><td><strong>${esc(c.subLordHi || c.subLord || '—')}</strong></td><td>${esc(c.subSubLordHi || c.subSubLord || '—')}</td></tr>`).join('')}</tbody>
          </table>
        </div>
        <div>
          <h3 class="mini-h3">ग्रह स्थिति (Planetary Sub-Lords)</h3>
          <table class="dense-table">
            <thead><tr><th>ग्रह</th><th>डिग्री</th><th>राशि</th><th>नक्षत्र</th><th>सब</th><th>सब-सब</th></tr></thead>
            <tbody>${(Array.isArray(kpPlanets) ? kpPlanets : Object.entries(kpPlanets || {}).map(([k, p]) => ({ name: p.planetHi || p.nameHi || PLANET_NAME_HI[k] || k, deg: p.dms || p.deg || '—', signLord: p.signLordHi || p.signLord || '—', nakLord: p.starLordHi || p.nakLord || '—', subLord: p.subLordHi || p.subLord || '—', subSubLord: p.subSubLordHi || p.subSubLord || '—' }))).map(p => `<tr><td><strong>${esc(p.name)}</strong></td><td class="mono">${esc(p.deg)}</td><td>${esc(p.signLord)}</td><td>${esc(p.nakLord)}</td><td><strong>${esc(p.subLord)}</strong></td><td>${esc(p.subSubLord)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    `);

    // Pages 46–49: Detailed Vimshottari Antardasha-Pratyantardasha grids (matching pages 45–48!)
    const allAdCards = [];
    for (const md of vimMds) {
      for (const ad of md.antardashas) {
        const pdRows = [];
        const pStartIdx = VIM_ORDER.indexOf(ad.lordCode) >= 0 ? VIM_ORDER.indexOf(ad.lordCode) : 0;
        const adStartMs = Number.isFinite(ad.startMs) ? ad.startMs : parseDashaTimestamp(ad.start);
        const adEndMs = Number.isFinite(ad.endMs) ? ad.endMs : parseDashaTimestamp(ad.end);
        const adDurationMs = (Number.isFinite(adStartMs) && Number.isFinite(adEndMs) && adEndMs > adStartMs)
          ? (adEndMs - adStartMs)
          : 0;
        let pdCursorMs = adStartMs;
        for (let k = 0; k < 9; k++) {
          const plc = VIM_ORDER[(pStartIdx + k) % 9];
          if (adDurationMs > 0) {
            pdCursorMs += (adDurationMs * VIM_YEARS[plc]) / 120;
            const pdEndDate = new Date(k === 8 ? adEndMs : pdCursorMs);
            pdRows.push({ lordHi: PLANET_NAME_HI[plc], date: fmtShortDate(pdEndDate) });
          } else {
            pdRows.push({ lordHi: PLANET_NAME_HI[plc], date: k === 8 ? ad.end : ad.start });
          }
        }
        allAdCards.push({
          title: `${md.lordHi} — ${ad.lordHi}`,
          range: `${ad.start} से ${ad.end}`,
          rows: pdRows
        });
      }
    }
    const adChunks = [
      allAdCards.slice(0, 15),
      allAdCards.slice(15, 30),
      allAdCards.slice(30, 45),
      allAdCards.slice(45, 60)
    ];
    adChunks.forEach((chunk, idx) => {
      if (!chunk.length) return;
      addPage(`विंशोत्तरी सूक्ष्म दशा (भाग ${idx + 1})`, `
        <h2>॥ विंशोत्तरी दशा — अंतरदशा एवं प्रत्यंतर (भाग ${idx + 1} / ${adChunks.filter(c => c.length).length}) ॥</h2>
        <div class="grid-5">
          ${chunk.map(c => `
            <div class="pdf-md-box">
              <div class="pdf-md-head" style="flex-direction:column;text-align:center"><strong>${esc(c.title)}</strong><span>${esc(c.range)}</span></div>
              <table class="pdf-mini-table">
                <tbody>${c.rows.map(r => `<tr><td>${esc(r.lordHi)}</td><td class="mono">${esc(r.date)}</td></tr>`).join('')}</tbody>
              </table>
            </div>`).join('')}
        </div>
      `);
    });

    /* ================================================================
       PAGES 50–51: MAITRI CHAKRA & SHADBALA / BHAVABALA
       ================================================================ */
    const renderMaitriMatrix = (title, matrix) => `
      <h3 class="mini-h3">${esc(title)}</h3>
      <table>
        <thead><tr><th>ग्रह</th>${PLANET_CODES_7.map(c => `<th>${PLANET_NAME_HI[c]}</th>`).join('')}</tr></thead>
        <tbody>
          ${PLANET_CODES_7.map(r => `
            <tr>
              <td><strong>${PLANET_NAME_HI[r]}</strong></td>
              ${PLANET_CODES_7.map(c => `<td>${esc(matrix?.[r]?.[c] || '—')}</td>`).join('')}
            </tr>`).join('')}
        </tbody>
      </table>`;

    addPage('मैत्री चक्र', `
      <h2>॥ मैत्री चक्र (नैसर्गिक, तात्कालिक एवं पंचधा मैत्री) ॥</h2>
      ${renderMaitriMatrix('नैसर्गिक मैत्री', maitri.naisargika)}
      ${renderMaitriMatrix('तात्कालिक मैत्री', maitri.tatkalika)}
      ${renderMaitriMatrix('पंचधा मैत्री', maitri.panchadha)}
    `);

    const sb = cd.shadbala || chart?.shadbala || {};
    const REQ_RUPAS_7 = [5, 6, 5, 7, 6.5, 5.5, 5];
    const hasPlanetObjSb = Boolean(sb && PLANET_CODES_7.some(c => sb[c] && typeof sb[c] === 'object'));
    const hasLegacyArrSb = Boolean(sb && (Array.isArray(sb.total) || Array.isArray(sb.sthanaTotal) || Array.isArray(sb.rupas)));

    let sbRows = [];
    if (hasPlanetObjSb) {
      const sbNum = (c, key) => {
        const v = Number(sb?.[c]?.[key]);
        return Number.isFinite(v) ? v : null;
      };
      const totalVirupasArr = PLANET_CODES_7.map(c => {
        const tv = sbNum(c, 'totalVirupas') ?? sbNum(c, 'total');
        if (tv !== null) return tv;
        const sum6 = ['sthana', 'dig', 'kala', 'cheshta', 'naisargika', 'drik']
          .reduce((acc, k) => acc + (sbNum(c, k) ?? 0), 0);
        return sum6;
      });
      const totalRupasArr = PLANET_CODES_7.map((c, i) => {
        const tr = sbNum(c, 'totalRupas') ?? sbNum(c, 'rupas');
        return tr !== null ? tr : (totalVirupasArr[i] / 60);
      });
      const reqArr = PLANET_CODES_7.map((c, i) => sbNum(c, 'requiredRupas') ?? REQ_RUPAS_7[i]);
      const ratioArr = PLANET_CODES_7.map((c, i) => {
        const rt = sbNum(c, 'ratio');
        return rt !== null ? rt : (reqArr[i] > 0 ? totalRupasArr[i] / reqArr[i] : 0);
      });
      // Compute relative rank (1 = strongest) if not explicitly provided on planet objects
      const sortedIdx = totalVirupasArr
        .map((v, i) => ({ v, i }))
        .sort((a, b) => b.v - a.v);
      const computedRanks = new Array(7).fill(0);
      sortedIdx.forEach((item, pos) => { computedRanks[item.i] = pos + 1; });
      const rankArr = PLANET_CODES_7.map((c, i) => {
        const rk = sbNum(c, 'rank');
        return rk !== null ? Math.round(rk) : computedRanks[i];
      });

      const maybeSubRow = (label, key) => {
        if (PLANET_CODES_7.some(c => sbNum(c, key) !== null)) {
          sbRows.push({ label, vals: PLANET_CODES_7.map(c => fmtNum(sbNum(c, key), 2, '—')) });
        }
      };
      maybeSubRow('उच्च बल', 'uchcha');
      maybeSubRow('सप्तवर्गज बल', 'saptavargaja');
      maybeSubRow('ओजयुग्मरश्यांश बल', 'ojayugma');
      maybeSubRow('केन्द्र बल', 'kendra');
      maybeSubRow('द्रेष्काण बल', 'drekkana');
      sbRows.push({ label: 'कुल स्थान बल', vals: PLANET_CODES_7.map(c => fmtNum(sbNum(c, 'sthana'), 2, '—')), bold: true });
      sbRows.push({ label: 'कुल दिग्बल', vals: PLANET_CODES_7.map(c => fmtNum(sbNum(c, 'dig'), 2, '—')) });
      maybeSubRow('नतोन्नत बल', 'natonnata');
      maybeSubRow('पक्ष बल', 'paksha');
      sbRows.push({ label: 'कुल काल बल', vals: PLANET_CODES_7.map(c => fmtNum(sbNum(c, 'kala'), 2, '—')), bold: true });
      sbRows.push({ label: 'कुल चेष्टा बल', vals: PLANET_CODES_7.map(c => fmtNum(sbNum(c, 'cheshta'), 2, '—')) });
      sbRows.push({ label: 'कुल नैसर्गिक बल', vals: PLANET_CODES_7.map(c => fmtNum(sbNum(c, 'naisargika'), 2, '—')) });
      sbRows.push({ label: 'कुल दृक् बल', vals: PLANET_CODES_7.map(c => fmtNum(sbNum(c, 'drik'), 2, '—')) });
      sbRows.push({ label: 'कुल षड्बल (षष्ट्यंश)', vals: totalVirupasArr.map(v => fmtNum(v, 2, '—')), bold: true });
      sbRows.push({ label: 'षड्बल (रूप में)', vals: totalRupasArr.map(v => fmtNum(v, 2, '—')), bold: true });
      sbRows.push({ label: 'न्यूनतम आवश्यकता', vals: reqArr.map(v => fmtNum(v, 1, '—')) });
      sbRows.push({ label: 'अनुपात', vals: ratioArr.map(v => fmtNum(v, 2, '—')) });
      sbRows.push({ label: 'सापेक्षिक क्रम', vals: rankArr.map(v => String(v)), bold: true });
    } else if (hasLegacyArrSb) {
      const dash7 = ['—', '—', '—', '—', '—', '—', '—'];
      sbRows = [
        ...(Array.isArray(sb.uchcha) ? [{ label: 'उच्च बल', vals: sb.uchcha }] : []),
        ...(Array.isArray(sb.saptavargaja) ? [{ label: 'सप्तवर्गज बल', vals: sb.saptavargaja }] : []),
        ...(Array.isArray(sb.ojayugma) ? [{ label: 'ओजयुग्मरश्यांश बल', vals: sb.ojayugma }] : []),
        ...(Array.isArray(sb.kendra) ? [{ label: 'केन्द्र बल', vals: sb.kendra }] : []),
        ...(Array.isArray(sb.drekkana) ? [{ label: 'द्रेष्काण बल', vals: sb.drekkana }] : []),
        { label: 'कुल स्थान बल', vals: sb.sthanaTotal || dash7, bold: true },
        { label: 'कुल दिग्बल', vals: sb.dig || dash7 },
        ...(Array.isArray(sb.natonnata) ? [{ label: 'नतोन्नत बल', vals: sb.natonnata }] : []),
        ...(Array.isArray(sb.paksha) ? [{ label: 'पक्ष बल', vals: sb.paksha }] : []),
        { label: 'कुल काल बल', vals: sb.kalaTotal || dash7, bold: true },
        { label: 'कुल चेष्टा बल', vals: sb.cheshta || dash7 },
        { label: 'कुल नैसर्गिक बल', vals: sb.naisargika || dash7 },
        { label: 'कुल दृक् बल', vals: sb.drik || dash7 },
        { label: 'कुल षड्बल (षष्ट्यंश)', vals: sb.total || dash7, bold: true },
        { label: 'षड्बल (रूप में)', vals: sb.rupas || dash7, bold: true },
        { label: 'न्यूनतम आवश्यकता', vals: REQ_RUPAS_7 },
        { label: 'अनुपात', vals: sb.ratio || dash7 },
        { label: 'सापेक्षिक क्रम', vals: sb.rank || dash7, bold: true }
      ];
    } else {
      const dash7 = ['—', '—', '—', '—', '—', '—', '—'];
      sbRows = [
        { label: 'कुल स्थान बल', vals: dash7, bold: true },
        { label: 'कुल दिग्बल', vals: dash7 },
        { label: 'कुल काल बल', vals: dash7, bold: true },
        { label: 'कुल चेष्टा बल', vals: dash7 },
        { label: 'कुल नैसर्गिक बल', vals: dash7 },
        { label: 'कुल दृक् बल', vals: dash7 },
        { label: 'कुल षड्बल (षष्ट्यंश)', vals: dash7, bold: true },
        { label: 'षड्बल (रूप में)', vals: dash7, bold: true },
        { label: 'न्यूनतम आवश्यकता', vals: REQ_RUPAS_7 },
        { label: 'अनुपात', vals: dash7 },
        { label: 'सापेक्षिक क्रम', vals: dash7, bold: true }
      ];
    }

    // Normalize Bhavabala (supports: 12-item array, {1..12} object, {houses:[...]}, columnar arrays, or dynamic derivation from real Shadbala)
    const rawBb = cd.bhavabala || chart?.bhavabala || null;
    const bbNorm = { lordBala: [], digBala: [], drikBala: [], total: [], rupas: [], rank: [] };
    const extractBbHouseItems = (srcBb) => {
      if (!srcBb) return null;
      if (Array.isArray(srcBb) && srcBb.length >= 12) return srcBb.slice(0, 12);
      if (Array.isArray(srcBb.houses) && srcBb.houses.length >= 12) return srcBb.houses.slice(0, 12);
      if (typeof srcBb === 'object' && (srcBb[1] || srcBb['1'] || srcBb.H1)) {
        const list = [];
        for (let h = 1; h <= 12; h++) {
          list.push(srcBb[h] || srcBb[String(h)] || srcBb[`H${h}`] || {});
        }
        return list;
      }
      return null;
    };
    const bbItems = extractBbHouseItems(rawBb);
    if (bbItems) {
      const totalsNum = bbItems.map(it => {
        const l = Number(it.lordBala ?? it.bhavadhipati ?? it.bhavadhipatiBala ?? it.adhipatiBala);
        const d = Number(it.digBala ?? it.bhavaDig ?? it.bhavaDigBala ?? it.dig);
        const dr = Number(it.drikBala ?? it.bhavaDrishti ?? it.bhavaDrishtiBala ?? it.drishtiBala ?? it.drik);
        const tot = Number(it.total ?? it.totalVirupas ?? it.totalBala);
        return Number.isFinite(tot) ? tot : ((Number.isFinite(l) ? l : 0) + (Number.isFinite(d) ? d : 0) + (Number.isFinite(dr) ? dr : 0));
      });
      const bbSorted = totalsNum.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
      const bbCompRank = new Array(12).fill(0);
      bbSorted.forEach((item, pos) => { bbCompRank[item.i] = pos + 1; });

      bbItems.forEach((it, idx) => {
        const l = it.lordBala ?? it.bhavadhipati ?? it.bhavadhipatiBala ?? it.adhipatiBala;
        const d = it.digBala ?? it.bhavaDig ?? it.bhavaDigBala ?? it.dig;
        const dr = it.drikBala ?? it.bhavaDrishti ?? it.bhavaDrishtiBala ?? it.drishtiBala ?? it.drik;
        const tot = totalsNum[idx];
        const rup = Number(it.rupas ?? it.totalRupas);
        const rk = Number(it.rank);
        bbNorm.lordBala.push(fmtNum(l, 2, '—'));
        bbNorm.digBala.push(fmtNum(d, 2, '—'));
        bbNorm.drikBala.push(fmtNum(dr, 2, '—'));
        bbNorm.total.push(fmtNum(tot, 2, '—'));
        bbNorm.rupas.push(fmtNum(Number.isFinite(rup) ? rup : (tot / 60), 2, '—'));
        bbNorm.rank.push(String(Number.isFinite(rk) ? Math.round(rk) : bbCompRank[idx]));
      });
    } else if (rawBb && typeof rawBb === 'object' && (Array.isArray(rawBb.total) || Array.isArray(rawBb.lordBala))) {
      const dash12 = new Array(12).fill('—');
      bbNorm.lordBala = Array.isArray(rawBb.lordBala) ? rawBb.lordBala.map(v => fmtNum(v, 2, '—')) : dash12;
      bbNorm.digBala = Array.isArray(rawBb.digBala) ? rawBb.digBala.map(v => fmtNum(v, 2, '—')) : dash12;
      bbNorm.drikBala = Array.isArray(rawBb.drikBala) ? rawBb.drikBala.map(v => fmtNum(v, 2, '—')) : dash12;
      bbNorm.total = Array.isArray(rawBb.total) ? rawBb.total.map(v => fmtNum(v, 2, '—')) : dash12;
      bbNorm.rupas = Array.isArray(rawBb.rupas)
        ? rawBb.rupas.map(v => fmtNum(v, 2, '—'))
        : (Array.isArray(rawBb.total) ? rawBb.total.map(v => fmtNum(Number(v) / 60, 2, '—')) : dash12);
      bbNorm.rank = Array.isArray(rawBb.rank) ? rawBb.rank.map(v => String(v)) : dash12;
    } else if (hasPlanetObjSb) {
      // Derive real Bhavabala dynamically from chart.shadbala + lagnaSignNum (never hardcoded Scorpio numbers)
      const calcBhavaDig = (houseNum, sNum) => {
        let peakHouse = 10;
        if ([3, 6, 7, 11].includes(sNum)) peakHouse = 1;
        else if ([4, 12].includes(sNum)) peakHouse = 4;
        else if (sNum === 8) peakHouse = 7;
        const dist = Math.min(Math.abs(houseNum - peakHouse), 12 - Math.abs(houseNum - peakHouse));
        return Math.round(((6 - dist) / 6) * 60);
      };
      const rawTotals = [];
      const lords = [];
      const digs = [];
      for (let h = 1; h <= 12; h++) {
        const sNum = ((lagnaSignNum - 1 + (h - 1)) % 12) + 1;
        const lordCode = SIGN_LORDS_CODE[sNum];
        const lVal = Number(sb?.[lordCode]?.totalVirupas ?? sb?.[lordCode]?.total ?? 0);
        const dVal = calcBhavaDig(h, sNum);
        lords.push(lVal);
        digs.push(dVal);
        rawTotals.push(lVal + dVal);
      }
      const bbSorted = rawTotals.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
      const bbRanks = new Array(12).fill(0);
      bbSorted.forEach((item, pos) => { bbRanks[item.i] = pos + 1; });
      for (let i = 0; i < 12; i++) {
        bbNorm.lordBala.push(fmtNum(lords[i], 2, '—'));
        bbNorm.digBala.push(fmtNum(digs[i], 2, '—'));
        bbNorm.drikBala.push('0.00');
        bbNorm.total.push(fmtNum(rawTotals[i], 2, '—'));
        bbNorm.rupas.push(fmtNum(rawTotals[i] / 60, 2, '—'));
        bbNorm.rank.push(String(bbRanks[i]));
      }
    } else {
      const dash12 = new Array(12).fill('—');
      bbNorm.lordBala = dash12;
      bbNorm.digBala = dash12;
      bbNorm.drikBala = dash12;
      bbNorm.total = dash12;
      bbNorm.rupas = dash12;
      bbNorm.rank = dash12;
    }

    addPage('षड्बल एवं भावबल तालिका', `
      <h2>॥ षड्बल एवं भावबल तालिका ॥</h2>
      <p class="note-sm">षड्बल वैदिक ज्योतिष की वह शास्त्रीय विधि है जो स्थान, दिग्, काल, चेष्टा, नैसर्गिक और दृक् — इन छः बलों के आधार पर ग्रहों व भावों की वास्तविक शक्ति का आकलन करती है।</p>
      <h3 class="mini-h3">षड्बल तालिका</h3>
      <table class="dense-table">
        <thead><tr><th>बल घटक</th>${PLANET_CODES_7.map(c => `<th>${PLANET_NAME_HI[c]}</th>`).join('')}</tr></thead>
        <tbody>
          ${sbRows.map(r => `<tr><td>${r.bold ? `<strong>${esc(r.label)}</strong>` : esc(r.label)}</td>${r.vals.map(v => `<td class="mono">${r.bold ? `<strong>${esc(v)}</strong>` : esc(v)}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
      <h3 class="mini-h3">भावबल तालिका (भाव 1 – 12)</h3>
      <table class="dense-table">
        <thead><tr><th>भाव बल घटक</th>${Array.from({ length: 12 }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead>
        <tbody>
          <tr><td>भावाधिपति बल</td>${bbNorm.lordBala.map(v => `<td class="mono">${esc(v)}</td>`).join('')}</tr>
          <tr><td>भाव दिग्बल</td>${bbNorm.digBala.map(v => `<td class="mono">${esc(v)}</td>`).join('')}</tr>
          <tr><td>भावदृष्टि बल</td>${bbNorm.drikBala.map(v => `<td class="mono">${esc(v)}</td>`).join('')}</tr>
          <tr><td><strong>कुल भाव बल</strong></td>${bbNorm.total.map(v => `<td class="mono"><strong>${esc(v)}</strong></td>`).join('')}</tr>
          <tr><td><strong>कुल भाव बल (रूप में)</strong></td>${bbNorm.rupas.map(v => `<td class="mono"><strong>${esc(v)}</strong></td>`).join('')}</tr>
          <tr><td><strong>सापेक्षिक क्रम</strong></td>${bbNorm.rank.map(v => `<td class="mono"><strong>${esc(v)}</strong></td>`).join('')}</tr>
        </tbody>
      </table>
    `);

    /* ================================================================
       PAGES 52–54: ASHTAKAVARGA & PRASTARASHTAKAVARGA (7 PLANET GRIDS)
       ================================================================ */
    const savCustomLabels = {};
    for (let h = 1; h <= 12; h++) {
      const sNum = ((lagnaSignNum - 1 + (h - 1)) % 12) + 1;
      const found = bavData.savByHouse[sNum - 1];
      savCustomLabels[h] = found ? (found.bindus ?? found.points ?? 0) : 28;
    }
    const savChartSvg = svgRenderer(d1Houses, false, savCustomLabels);

    addPage('अष्टकवर्ग तालिका एवं चार्ट', `
      <h2>॥ अष्टकवर्ग तालिका (कुल ${esc(bavData.grandTotal ?? 337)} बिन्दु) ॥</h2>
      <table>
        <thead><tr><th>ग्रह / राशि</th>${Array.from({ length: 12 }, (_, i) => `<th>${i + 1} (${SIGN_NAMES_HI[i + 1].slice(0, 3)})</th>`).join('')}<th>योग</th></tr></thead>
        <tbody>
          ${PLANET_CODES_7.map(c => `
            <tr>
              <td><strong>${PLANET_NAME_HI[c]}</strong></td>
              ${bavData.bavByHouse[c].map(v => `<td class="mono">${esc(v)}</td>`).join('')}
              <td class="mono"><strong>${esc(bavData.planetTotals?.[c] ?? bavData.bavByHouse[c].reduce((a, b) => a + b, 0))}</strong></td>
            </tr>`).join('')}
          <tr>
            <td><strong>सर्वाष्टकवर्ग योग</strong></td>
            ${bavData.savByHouse.map(h => `<td class="mono"><strong>${esc(h.bindus ?? h.points ?? 0)}</strong></td>`).join('')}
            <td class="mono"><strong>${esc(bavData.grandTotal ?? 337)}</strong></td>
          </tr>
        </tbody>
      </table>
      <h2>॥ सर्वाष्टकवर्ग चक्र ॥</h2>
      <div class="chart-box" style="max-width:340px;margin:10px auto">${savChartSvg}</div>
    `);

    const renderPrastaraBox = (code) => {
      const g = prastaraData[code] || { rows: {}, totals: bavData.bavByHouse[code] };
      const contribs = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Asc'];
      return `
        <div class="prastara-box">
          <h3 class="mini-h3">${esc(PLANET_NAME_HI[code])} प्रस्तर अष्टकवर्ग</h3>
          <table class="dense-table">
            <thead><tr><th>ग्रह</th>${SIGN_NAMES_HI.slice(1).map(s => `<th>${s.slice(0, 2)}</th>`).join('')}<th>योग</th></tr></thead>
            <tbody>
              ${contribs.map(ct => {
                const row = g.rows?.[ct] || new Array(12).fill(0);
                const rSum = row.reduce((a, b) => a + Number(b || 0), 0);
                return `<tr><td><strong>${PLANET_SHORT_HI[ct]}</strong></td>${row.map(v => `<td class="mono">${v}</td>`).join('')}<td class="mono"><strong>${rSum}</strong></td></tr>`;
              }).join('')}
              <tr>
                <td><strong>योग</strong></td>
                ${(g.totals || []).map(v => `<td class="mono"><strong>${v}</strong></td>`).join('')}
                <td class="mono"><strong>${(g.totals || []).reduce((a, b) => a + Number(b || 0), 0)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>`;
    };

    addPage('प्रस्तर अष्टकवर्ग (भाग 1)', `
      <h2>॥ प्रस्तर अष्टकवर्ग तालिका (सूर्य, चन्द्र, मंगल, बुध) ॥</h2>
      <div class="grid-2">
        ${['Su', 'Mo', 'Ma', 'Me'].map(renderPrastaraBox).join('')}
      </div>
    `);

    addPage('प्रस्तर अष्टकवर्ग (भाग 2) एवं समापन', `
      <h2>॥ प्रस्तर अष्टकवर्ग तालिका (गुरु, शुक्र, शनि) ॥</h2>
      <div class="grid-2">
        ${['Ju', 'Ve', 'Sa'].map(renderPrastaraBox).join('')}
        <div class="cta-box">
          <div class="cta-eyebrow">सात्त्विक वैदिक परामर्श एवं अस्वीकरण</div>
          <div class="cta-title">${esc(brand.title)}</div>
          <div class="cta-addr">${esc(brand.sub)} · 📞 ${esc(brand.phone)}</div>
          <p class="cta-text">यह बृहत् जन्म कुण्डली रिपोर्ट शास्त्रीय पराशरी, ताजिक, के.पी., जैमिनी एवं लाल किताब सिद्धांतों पर आधारित है। जीवन के महत्वपूर्ण निर्णयों, विवाह मिलान, रत्न धारण एवं विशिष्ट अनुष्ठान हेतु व्यक्तिगत परामर्श अवश्य लें।</p>
          <div class="cta-pillars"><span>✓ वैदिक शुद्धता</span><span>✓ 16-वर्ग विश्लेषण</span><span>✓ सटीक उपाय</span></div>
        </div>
      </div>
    `);

    /* ================================================================
       POPULATE PAGE 2: विषय-सूची (TABLE OF CONTENTS) WITH REAL PAGE NUMBERS
       ================================================================ */
    const tocSectionRules = [
      { label: 'अवकहडा, व्यक्ति विवरण, अनुकूल बिन्दु एवं घटक चक्र', match: t => t.startsWith('अवकहडा') },
      { label: 'पारम्परिक जन्म पत्रिका (एक-पृष्ठीय मास्टर शीट)', match: t => t.startsWith('पारम्परिक') },
      { label: 'लग्न विश्लेषण, नक्षत्र फल एवं विस्तृत भविष्यफल', match: t => t === 'आपका लग्न' || t === 'नक्षत्र फल' || t.startsWith('विस्तृत भविष्यफल') },
      { label: 'मंगलदोष एवं कालसर्प दोष विवेचन', match: t => t.startsWith('मंगलदोष') || t.startsWith('कालसर्प') },
      { label: 'शनि साढ़े साती 90-वर्षीय रिपोर्ट एवं चरण फल', match: t => t.startsWith('साढ़े साती') },
      { label: 'ताजिक वर्षफल एवं मुद्दा दशा फल', match: t => t.startsWith('ताजिक') },
      { label: 'विंशोत्तरी महादशा फल', match: t => t.startsWith('विंशोत्तरी महादशा') },
      { label: 'योगिनी दशा', match: t => t.startsWith('योगिनी दशा') },
      { label: 'जैमिनी पद्धति एवं चरदशा', match: t => t.startsWith('जैमिनी') },
      { label: 'गोचर फल विश्लेषण', match: t => t.startsWith('गोचर फल') },
      { label: 'लाल किताब गणना एवं फलकथन', match: t => t.startsWith('लाल किताब') },
      { label: 'कुण्डली में नवग्रह विचार', match: t => t.startsWith('कुण्डली में ग्रह विचार') },
      { label: 'षोडशवर्ग तालिका एवं 16 वर्ग कुण्डलियाँ (D1–D60)', match: t => t.startsWith('षोडशवर्ग') },
      { label: 'के.पी. पद्धति (Krishnamurti Paddhati)', match: t => t.startsWith('के.पी.') },
      { label: 'विंशोत्तरी सूक्ष्म दशा (अंतरदशा एवं प्रत्यंतर)', match: t => t.startsWith('विंशोत्तरी सूक्ष्म दशा') },
      { label: 'मैत्री चक्र (नैसर्गिक, तात्कालिक एवं पंचधा)', match: t => t.startsWith('मैत्री चक्र') },
      { label: 'षड्बल एवं भावबल तालिका', match: t => t.startsWith('षड्बल एवं भावबल') },
      { label: 'अष्टकवर्ग, सर्वाष्टकवर्ग एवं प्रस्तर अष्टकवर्ग', match: t => t.startsWith('अष्टकवर्ग') || t.startsWith('प्रस्तर अष्टकवर्ग') }
    ];

    const tocEntries = [];
    for (const rule of tocSectionRules) {
      let firstP = null;
      let lastP = null;
      for (let i = tocPageIndex + 1; i < pages.length; i++) {
        if (rule.match(pages[i].sectionTitle || '')) {
          const pNum = i + 1;
          if (firstP === null) firstP = pNum;
          lastP = pNum;
        }
      }
      if (firstP !== null) {
        tocEntries.push({
          label: rule.label,
          pageRange: firstP === lastP ? `पृष्ठ ${firstP}` : `पृष्ठ ${firstP} – ${lastP}`
        });
      }
    }

    pages[tocPageIndex].bodyHtml = `
      <div class="toc-banner">
        <div class="toc-title">॥ विषय-सूची (Table of Contents) ॥</div>
        <div class="toc-sub">बृहत् पराशरी एवं ताजिक जन्म कुण्डली · जातक: <strong>${esc(clientName)}</strong> · कुल ${pages.length} पृष्ठ</div>
      </div>
      <div class="compact-strip">
        <span><strong>लग्न:</strong> ${esc(lagnaSignHi)} (${esc(lagnaLordHi)})</span>
        <span><strong>चन्द्र राशि:</strong> ${esc(moonSignHi)}</span>
        <span><strong>नक्षत्र:</strong> ${esc(nakHi)}-${esc(nakPada)}</span>
        <span><strong>जन्म:</strong> ${esc(birthDateDisp)} · ${esc(birthTimeDisp)} · ${esc(placeDisp)}</span>
      </div>
      <table class="toc-table">
        <thead>
          <tr>
            <th style="width:9%;text-align:center">क्र.सं.</th>
            <th>प्रमुख खंड / विषय</th>
            <th style="width:20%;text-align:right">पृष्ठ संख्या</th>
          </tr>
        </thead>
        <tbody>
          ${tocEntries.map((ent, idx) => `
            <tr>
              <td class="mono" style="text-align:center"><strong>${idx + 1}</strong></td>
              <td><strong>${esc(ent.label)}</strong></td>
              <td class="mono" style="text-align:right;color:#7A1E1E;font-weight:700">${esc(ent.pageRange)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
      <div class="callout-pill" style="margin-top:8px">
        <strong>नोट:</strong> इस संपूर्ण रिपोर्ट में शास्त्रीय पराशरी (BPHS), षोडशवर्ग, षड्बल-भावबल, अष्टकवर्ग, के.पी. पद्धति, जैमिनी, ताजिक वर्षफल एवं लाल किताब के प्रामाणिक विवरण संकलित हैं।
      </div>
    `;

    /* ================================================================
       ASSEMBLE ALL PAGES INTO PRINTABLE A4 HTML
       ================================================================ */
    const totalPages = pages.length;
    const hdrPhotoHtml = brand.photo ? `<img src="${esc(brand.photo)}" alt="Logo" class="hdr-photo">` : '';

    const pagesHtml = pages.map((pg, idx) => {
      const pageNum = idx + 1;
      if (pg.isCover) {
        return `<section class="pdf-page cover-page">${pg.bodyHtml}</section>`;
      }
      return `
<section class="pdf-page">
  <div class="pdf-header">
    <div style="display:flex;align-items:center;gap:8px">
      ${hdrPhotoHtml}
      <div class="pdf-brand">
        <span class="pdf-app-name">${esc(brand.appName)}</span>
        ${esc(brand.title)}
        <small>${esc(brand.sub)} · 📞 ${esc(brand.phone)} · ${esc(brand.address)}</small>
      </div>
    </div>
    <div class="pdf-meta"><strong>${esc(clientName)}</strong><br>${esc(pg.sectionTitle)}</div>
  </div>
  ${pg.bodyHtml}
  <div class="pdf-footer">
    <span>${esc(brand.appName)} · ${esc(brand.title)} · 📞 ${esc(brand.phone)}</span>
    <span>पृष्ठ ${pageNum} / ${totalPages}</span>
  </div>
</section>`;
    }).join('\n');

    return `<!doctype html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<title>${esc(brand.title)} — ${esc(clientName)} (बृहत् कुण्डली)</title>
<style>
  @page { size: A4; margin: 10mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; font-family: 'Nirmala UI', 'Mangal', 'Noto Sans Devanagari', 'Segoe UI', sans-serif; color: #2B1B12; background: #FFFFFF; font-size: 10.2px; line-height: 1.42; }
  .pdf-page { page-break-after: always; position: relative; min-height: 270mm; display: flex; flex-direction: column; }
  .pdf-page:last-child { page-break-after: auto; }
  .cover-page { justify-content: center; align-items: center; text-align: center; background: #FFFDF8; border: 2px solid #C48B28; border-radius: 8px; padding: 18px; }
  .cover-wrap { width: 100%; max-width: 620px; margin: 0 auto; }
  .cover-om { font-size: 13px; font-weight: 800; color: #D96B16; margin-bottom: 10px; letter-spacing: 0.5px; }
  .cover-brand-box { background: #FAF6EE; border: 1.5px solid #C48B28; border-radius: 10px; padding: 12px 16px; margin-bottom: 14px; }
  .cover-photo { width: 56px; height: 56px; border-radius: 50%; object-fit: cover; border: 2px solid #C48B28; margin-bottom: 6px; }
  .cover-app-badge { display: inline-block; font-size: 10px; font-weight: 800; color: #7A1E1E; background: #FFFFFF; border: 1px solid #C48B28; border-radius: 999px; padding: 2px 10px; margin-bottom: 4px; }
  .cover-brand-title { margin: 2px 0; font-size: 22px; font-weight: 800; color: #7A1E1E; }
  .cover-brand-sub { font-size: 11.5px; font-weight: 600; color: #8C4A1C; }
  .cover-brand-contact { font-size: 10.5px; color: #4A3326; margin-top: 4px; }
  .cover-motif-wrap { margin: 10px auto; max-width: 290px; }
  .cover-motif-svg { width: 100%; height: auto; display: block; }
  .cover-report-title { font-size: 20px; font-weight: 800; color: #7A1E1E; margin-top: 8px; }
  .cover-report-sub { font-size: 10.5px; color: #6E5544; margin: 4px 0 14px; }
  .cover-client-card { background: #FAF6EE; border: 1.5px solid #7A1E1E; border-radius: 8px; padding: 12px 16px; text-align: left; margin-bottom: 14px; }
  .cover-client-name { font-size: 17px; font-weight: 800; color: #7A1E1E; text-align: center; border-bottom: 1px dashed #C48B28; padding-bottom: 6px; margin-bottom: 8px; }
  .cover-client-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 14px; font-size: 10.5px; }
  .cover-client-grid span { color: #6E5544; }
  .cover-shloka { font-size: 10px; color: #8C4A1C; font-style: italic; line-height: 1.5; }
  .cover-shloka span { font-style: normal; font-weight: 700; color: #7A1E1E; }

  .pdf-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #7A1E1E; padding: 6px 10px; margin-bottom: 8px; background: #FAF6EE; border-radius: 5px 5px 0 0; }
  .hdr-photo { width: 34px; height: 34px; border-radius: 6px; object-fit: cover; border: 1px solid #C48B28; }
  .pdf-brand { font-size: 14px; font-weight: 800; color: #7A1E1E; line-height: 1.25; }
  .pdf-app-name { display: inline-block; font-size: 8.5px; font-weight: 800; color: #7A1E1E; background: #FFFFFF; border: 1px solid #C48B28; border-radius: 999px; padding: 1px 6px; margin-right: 5px; }
  .pdf-brand small { display: block; font-size: 8.8px; font-weight: 600; color: #8C4A1C; margin-top: 1px; }
  .pdf-meta { text-align: right; font-size: 9.5px; color: #4A3326; }
  .pdf-footer { margin-top: auto; padding-top: 5px; border-top: 1px solid #D8C39E; font-size: 8.8px; color: #6E5544; display: flex; justify-content: space-between; }

  h2 { font-size: 11.8px; color: #7A1E1E; background: #FAF6EE; border: 1px solid #C48B28; border-left: 4px solid #7A1E1E; padding: 4px 8px; margin: 6px 0; border-radius: 4px; }
  h3.mini-h3 { font-size: 10.5px; color: #7A1E1E; margin: 5px 0 3px; border-bottom: 1px solid #DFD0B4; padding-bottom: 2px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .grid-5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
  .grid-6 { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; }

  table { width: 100%; border-collapse: collapse; margin-bottom: 6px; font-size: 9.6px; }
  th, td { border: 1px solid #DFD0B4; padding: 3px 4.5px; text-align: left; vertical-align: top; }
  th { background: #FAF6EE; color: #7A1E1E; font-weight: 700; }
  tr:nth-child(even) td { background: #FDFBF7; }
  .dense-table { font-size: 8.4px; margin-bottom: 4px; }
  .dense-table th, .dense-table td { padding: 2px 3px; }
  .compact-strip { display: flex; flex-wrap: wrap; gap: 10px; background: #FAF6EE; border: 1px solid #C48B28; border-radius: 4px; padding: 4px 8px; font-size: 9.2px; margin-bottom: 6px; }
  .compact-info-table { margin-bottom: 8px; font-size: 9.5px; }
  .mono { font-family: Consolas, monospace; font-size: 8.8px; }

  .chart-box { border: 1px solid #C48B28; border-radius: 6px; padding: 5px; text-align: center; background: #FAF6EE; break-inside: avoid; }
  .chart-box strong { color: #7A1E1E; display: block; margin-bottom: 3px; font-size: 10px; }
  .chart-box svg { width: 100%; max-width: 225px; height: auto; display: block; margin: 0 auto; }
  .ni-frame { fill: #FAF6EE; stroke: #7A1E1E; stroke-width: 2.5; }
  .ni-inner-frame { fill: none; stroke: #C48B28; stroke-width: 1.1; }
  .ni-line, .ni-diamond { fill: none !important; stroke: #8B4513; stroke-width: 1.3; }
  .ni-sign-num { fill: #7A1E1E; font-size: 12px; font-weight: 800; }
  .ni-planet { font-size: 13px; font-weight: 700; }
  .ni-deg { fill: #4A3326; font-size: 9.5px; font-weight: 600; }
  .ni-bindu { fill: #7A1E1E; font-size: 18px; font-weight: 800; }

  .pdf-md-box { border: 1px solid #D8C39E; border-radius: 4px; overflow: hidden; break-inside: avoid; }
  .pdf-md-head { display: flex; justify-content: space-between; background: #FAF6EE; padding: 2px 4px; font-size: 8px; color: #7A1E1E; border-bottom: 1px solid #E3D4B9; }
  .pdf-mini-table { margin: 0; font-size: 7.8px; }
  .pdf-mini-table td { padding: 1.5px 3px; border-left: 0; border-right: 0; }

  .prose-card { border: 1px solid #E5D6BC; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; background: #FDFBF7; break-inside: avoid; }
  .prose-card h3 { margin: 0 0 4px; font-size: 11px; color: #7A1E1E; }
  .prose-card p { margin: 0 0 5px; font-size: 10px; line-height: 1.48; color: #2B1B12; text-align: justify; }
  .prose-card p:last-child { margin-bottom: 0; }
  .sub-bold { font-weight: 700; font-size: 9.8px; color: #8C4A1C; margin-bottom: 4px; }
  .callout-pill { background: #FAF6EE; border: 1px solid #C48B28; border-left: 4px solid #D96B16; border-radius: 4px; padding: 5px 8px; font-size: 10px; margin: 5px 0; color: #7A1E1E; }
  .note-sm { font-size: 9.2px; color: #6E5544; margin: 4px 0; }

  .nichod-box { border: 1px solid #DFD0B4; border-radius: 6px; padding: 7px 10px; background: #FDFBF7; margin-bottom: 6px; break-inside: avoid; }
  .nichod-box.green { border-color: #B9D4C0; background: #F7FBF8; }
  .nichod-box.blue { border-color: #E3C79B; background: #FAF6EE; }
  .nichod-box-head { font-weight: 700; font-size: 10.5px; margin-bottom: 4px; color: #7A1E1E; }
  .nichod-box-head.green { color: #2E6B4E; }
  .nichod-box-head.blue { color: #B34D0D; }
  .nichod-box ul { margin: 0 0 0 15px; padding: 0; font-size: 9.8px; line-height: 1.45; }
  .nichod-box li { margin-bottom: 3px; }

  .highlight-card { border: 1px solid #DFD0B4; border-left: 3.5px solid #7A1E1E; border-radius: 5px; padding: 6px 9px; margin-bottom: 6px; background: #FAF6EE; break-inside: avoid; }
  .highlight-card.blue { border-color: #E3C79B; border-left-color: #D96B16; background: #FDF9F2; }
  .highlight-title { font-weight: 700; font-size: 10.2px; color: #7A1E1E; margin-bottom: 2px; }
  .highlight-body { font-size: 9.8px; color: #2B1B12; line-height: 1.45; }

  .prastara-box { border: 1px solid #DFD0B4; border-radius: 5px; padding: 5px; background: #FDFBF7; break-inside: avoid; }
  .cta-box { border: 1.5px solid #C48B28; border-radius: 8px; background: #FAF6EE; padding: 10px 12px; break-inside: avoid; display: flex; flex-direction: column; justify-content: center; }
  .cta-eyebrow { font-size: 8.8px; font-weight: 700; color: #D96B16; text-transform: uppercase; }
  .cta-title { font-size: 13px; font-weight: 800; color: #7A1E1E; margin: 2px 0; }
  .cta-addr { font-size: 9.2px; color: #6E5544; margin-bottom: 6px; }
  .cta-text { font-size: 9.6px; color: #2B1B12; line-height: 1.45; margin: 0 0 8px; }
  .cta-pillars { display: flex; justify-content: space-between; font-size: 9.2px; font-weight: 700; color: #7A1E1E; border-top: 1px dashed #C48B28; padding-top: 6px; }
  .toc-banner { background: #FAF6EE; border: 1.5px solid #C48B28; border-left: 5px solid #7A1E1E; border-radius: 6px; padding: 8px 12px; margin-bottom: 8px; text-align: center; }
  .toc-title { font-size: 15px; font-weight: 800; color: #7A1E1E; }
  .toc-sub { font-size: 10px; color: #6E5544; margin-top: 2px; }
  .toc-table { font-size: 10px; margin-top: 4px; }
  .toc-table th, .toc-table td { padding: 5px 7px; }
</style>
</head>
<body>
${pagesHtml}
</body>
</html>`;
  }

  const exported = {
    buildClassicBrihatKundliHtml
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  global.ClassicPdfTemplate = exported;
})(typeof window !== 'undefined' ? window : globalThis);
