'use strict';

/**
 * Astro Ankit Jyotish — Parashara's Light 9.2 Style Desktop Worksheet,
 * Timing Radar, Tajika Varshaphal + Prashna & Vivah Muhurta Views
 * Attached to window.CockpitViews
 */
(function attachCockpitViews(global) {
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_META_HI = {
    Asc: { name: 'लग्न', short: 'ल' },
    Su:  { name: 'सूर्य', short: 'सू' },
    Mo:  { name: 'चन्द्र', short: 'चं' },
    Ma:  { name: 'मंगल', short: 'मं' },
    Me:  { name: 'बुध', short: 'बु' },
    Ju:  { name: 'गुरु', short: 'गु' },
    Ve:  { name: 'शुक्र', short: 'शु' },
    Sa:  { name: 'शनि', short: 'श' },
    Ra:  { name: 'राहु', short: 'रा' },
    Ke:  { name: 'केतु', short: 'के' }
  };
  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];
  const SIGN_LORDS = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };
  const HOUSE_THEMES_HI = {
    1: 'तनु, व्यक्तित्व व स्वास्थ्य',
    2: 'धन, वाणी व कुटुम्ब',
    3: 'पराक्रम, भाई-बहन व साहस',
    4: 'सुख, माता, भूमि व वाहन',
    5: 'बुद्धि, विद्या, संतान व पूर्वपुण्य',
    6: 'रोग, ऋण, शत्रु व सेवा',
    7: 'विवाह, जीवनसाथी व साझेदारी',
    8: 'आयु, शोध व आकस्मिक बदलाव',
    9: 'भाग्य, धर्म, गुरु व यात्रा',
    10: 'कर्म, करियर, पद व प्रतिष्ठा',
    11: 'आय, लाभ व इच्छापूर्ति',
    12: 'व्यय, विदेश व मोक्ष'
  };
  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = {
    Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17
  };
  const VARGA_LIST = [
    { id: 'D1', label: 'D1', nameHi: 'लग्न (D1)' },
    { id: 'D9', label: 'D9', nameHi: 'नवमांश (D9)' },
    { id: 'D2', label: 'D2', nameHi: 'होरा (D2)' },
    { id: 'D3', label: 'D3', nameHi: 'द्रेष्काण (D3)' },
    { id: 'D4', label: 'D4', nameHi: 'चतुर्थांश (D4)' },
    { id: 'D7', label: 'D7', nameHi: 'सप्तांश (D7)' },
    { id: 'D10', label: 'D10', nameHi: 'दशमांश (D10)' },
    { id: 'D12', label: 'D12', nameHi: 'द्वादशांश (D12)' },
    { id: 'D16', label: 'D16', nameHi: 'षोडशांश (D16)' },
    { id: 'D20', label: 'D20', nameHi: 'विंशांश (D20)' },
    { id: 'D24', label: 'D24', nameHi: 'चतुर्विंशांश (D24)' },
    { id: 'D30', label: 'D30', nameHi: 'त्रिशांश (D30)' },
    { id: 'D60', label: 'D60', nameHi: 'षष्ट्यंश (D60)' }
  ];

  // Ephemeral interactive UI state for Prashna/Varshaphal & House inspector
  const uiLocalState = {
    selectedHouse: null,
    prashnaLagna: 1,
    prashnaMoon: 2,
    prashnaCat: 'general',
    prashnaQuestion: '',
    targetYear: new Date().getFullYear(),
    prashnaCacheByChart: {}
  };

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function defaultPlanetColor(code) {
    const map = {
      Asc: '#7A1E1E', Su: '#C2410C', Mo: '#1D4ED8', Ma: '#B91C1C',
      Me: '#15803D', Ju: '#B45309', Ve: '#86198F', Sa: '#334155',
      Ra: '#5B21B6', Ke: '#78350F'
    };
    return map[code] || 'var(--ink-primary, #2C1E16)';
  }

  function fmtDateShort(isoStr) {
    if (!isoStr) return '—';
    try {
      const dt = new Date(isoStr);
      if (Number.isNaN(dt.getTime())) return String(isoStr).slice(0, 10);
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(dt);
    } catch (_) {
      return String(isoStr).slice(0, 10);
    }
  }

  function shortDeg(dms) {
    return String(dms || '').slice(0, 5).replace('°', ':');
  }

  function dignityBadgeClass(code) {
    if (code === 'exalted' || code === 'mooltrikona' || code === 'own') return 'dig-strong';
    if (code === 'great_friend' || code === 'friend') return 'dig-good';
    if (code === 'debilitated' || code === 'great_enemy') return 'dig-weak';
    if (code === 'enemy') return 'dig-mild-weak';
    return 'dig-neutral';
  }

  function isVargottama(chart, code) {
    if (!chart?.vargas?.D9) return false;
    if (code === 'Asc') {
      return Boolean(chart.lagna?.signNum && chart.vargas.D9.lagnaSignNum === chart.lagna.signNum);
    }
    const d1Sign = chart.planets?.[code]?.signNum;
    const d9Sign = chart.vargas.D9.planets?.[code]?.signNum;
    return Boolean(d1Sign && d9Sign && d1Sign === d9Sign);
  }

  /**
   * Build houseData array [{ house: 1..12, signNum: 1..12, items: [...] }]
   * supporting all Vargas (D1..D60, CHANDRA, CHALIT) and rotation (1..12 or 'lagna'/'moon').
   */
  function buildCockpitHouseData(chart, vargaMode = 'D1', rotation = 1, helpers = {}) {
    let baseHouses;
    if (vargaMode === 'CHANDRA' && chart.planets?.Mo) {
      const moonSign = chart.planets.Mo.signNum;
      baseHouses = [];
      for (let h = 1; h <= 12; h++) {
        baseHouses.push({ house: h, signNum: ((moonSign - 1 + (h - 1)) % 12) + 1, items: [] });
      }
      if (chart.lagna) {
        const ascH = (chart.lagna.signNum - moonSign + 12) % 12;
        baseHouses[ascH].items.push({
          code: 'Asc', label: 'ल', deg: shortDeg(chart.lagna.dms), retro: false, combust: false
        });
      }
      for (const c of PLANET_CODES_9) {
        const p = chart.planets[c];
        if (!p) continue;
        const hIdx = (p.signNum - moonSign + 12) % 12;
        baseHouses[hIdx].items.push({
          code: c, label: p.shortHi || PLANET_META_HI[c].short, deg: shortDeg(p.dms), retro: !!p.retrograde, combust: !!p.combust
        });
      }
    } else if (vargaMode === 'CHALIT' && chart.sripati?.bhavas) {
      const sripati = chart.sripati;
      baseHouses = [];
      for (let h = 1; h <= 12; h++) {
        const b = sripati.bhavas[h - 1];
        baseHouses.push({ house: h, signNum: b?.madhya?.signNum || (((chart.lagna.signNum - 1 + (h - 1)) % 12) + 1), items: [] });
      }
      if (chart.lagna) {
        baseHouses[0].items.push({
          code: 'Asc', label: 'ल', deg: shortDeg(chart.lagna.dms), retro: false, combust: false
        });
      }
      for (const c of PLANET_CODES_9) {
        const p = chart.planets?.[c];
        if (!p) continue;
        const hNum = sripati.planetHouses?.[c] || p.houseNumber || 1;
        baseHouses[hNum - 1].items.push({
          code: c, label: p.shortHi || PLANET_META_HI[c].short, deg: shortDeg(p.dms), retro: !!p.retrograde, combust: !!p.combust
        });
      }
    } else if (vargaMode !== 'D1') {
      if (!chart.vargas?.[vargaMode]) {
        return null;
      }
      if (typeof helpers.buildVargaHouseData === 'function') {
        baseHouses = helpers.buildVargaHouseData(chart, vargaMode);
        if (!Array.isArray(baseHouses) || baseHouses.length !== 12) return null;
      } else {
        const v = chart.vargas[vargaMode];
        const lagnaSign = v.lagnaSignNum || 1;
        baseHouses = [];
        for (let h = 1; h <= 12; h++) {
          baseHouses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
        }
        baseHouses[0].items.push({ code: 'Asc', label: 'ल', deg: '', retro: false, combust: false });
        for (const c of PLANET_CODES_9) {
          const vp = v.planets?.[c];
          const p = chart.planets?.[c];
          if (!vp) continue;
          const hIdx = (vp.signNum - lagnaSign + 12) % 12;
          baseHouses[hIdx].items.push({
            code: c, label: p?.shortHi || PLANET_META_HI[c].short, deg: '', retro: !!p?.retrograde, combust: !!p?.combust
          });
        }
      }
    } else if (typeof helpers.buildD1HouseData === 'function') {
      baseHouses = helpers.buildD1HouseData(chart);
    } else {
      const ascSign = chart.lagna?.signNum || 1;
      baseHouses = [];
      for (let h = 1; h <= 12; h++) {
        baseHouses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
      }
      if (chart.lagna) {
        baseHouses[0].items.push({ code: 'Asc', label: 'ल', deg: shortDeg(chart.lagna.dms), retro: false, combust: false });
      }
      for (const c of PLANET_CODES_9) {
        const p = chart.planets?.[c];
        if (!p) continue;
        const hIdx = (p.signNum - ascSign + 12) % 12;
        baseHouses[hIdx].items.push({
          code: c, label: p.shortHi || PLANET_META_HI[c].short, deg: shortDeg(p.dms), retro: !!p.retrograde, combust: !!p.combust
        });
      }
    }

    let offset = 0;
    if (rotation === 'moon' && vargaMode !== 'CHANDRA') {
      const moonIdx = baseHouses.findIndex(h => (h.items || []).some(it => it.code === 'Mo'));
      if (moonIdx > 0) offset = moonIdx;
    } else if (/^\d+$/.test(String(rotation))) {
      const n = Number(rotation);
      if (n >= 2 && n <= 12) offset = n - 1;
    }

    if (offset === 0) return baseHouses;
    const rotated = [];
    for (let h = 0; h < 12; h++) {
      const src = baseHouses[(h + offset) % 12];
      rotated.push({
        house: h + 1,
        signNum: src.signNum,
        items: src.items
      });
    }
    return rotated;
  }

  /**
   * South Indian 4x4 grid SVG chart renderer (fixed signs: Pisces top-left -> Aquarius clockwise)
   */
  function renderUnavailableSvg(title = 'वर्ग डेटा उपलब्ध नहीं') {
    return `
      <svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="Chart Data Unavailable">
        <rect x="6" y="6" width="448" height="348" rx="8" fill="#FFFDF9" stroke="#C48B28" stroke-width="1.6" stroke-dasharray="6 4"/>
        <text x="230" y="164" font-size="16" font-weight="800" fill="#7A1E1E" text-anchor="middle">${esc(title)}</text>
        <text x="230" y="192" font-size="12.5" fill="#5C4938" text-anchor="middle">डेटा उपलब्ध नहीं है — कृपया पुनर्गणना (Recalculate) करें</text>
      </svg>`;
  }

  function renderSouthIndianSvg(houseData, showDegrees = true, planetColor = defaultPlanetColor, centerTitle = 'दक्षिण भारतीय') {
    if (!Array.isArray(houseData) || houseData.length !== 12) {
      return renderUnavailableSvg(centerTitle || 'वर्ग डेटा उपलब्ध नहीं');
    }
    const signCell = {
      12: [0, 0], 1: [1, 0], 2: [2, 0], 3: [3, 0],
      11: [0, 1],                       4: [3, 1],
      10: [0, 2],                       5: [3, 2],
      9:  [0, 3], 8: [1, 3], 7: [2, 3], 6: [3, 3]
    };
    const bySign = {};
    for (let s = 1; s <= 12; s++) bySign[s] = { house: null, items: [] };
    for (const h of houseData) {
      bySign[h.signNum] = { house: h.house, items: h.items || [] };
    }

    const W = 460, H = 360;
    const pad = 6;
    const cw = (W - pad * 2) / 4;
    const ch = (H - pad * 2) / 4;

    let cellsSvg = '';
    for (let s = 1; s <= 12; s++) {
      const [col, row] = signCell[s];
      const x = pad + col * cw;
      const y = pad + row * ch;
      const cell = bySign[s];
      const hasAsc = cell.items.some(it => it.code === 'Asc');

      cellsSvg += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#FFFDF9" stroke="#C48B28" stroke-width="1.25" />`;
      if (hasAsc) {
        cellsSvg += `<line x1="${x}" y1="${y + 18}" x2="${x + 18}" y2="${y}" stroke="#7A1E1E" stroke-width="1.6" />`;
      }
      cellsSvg += `<text x="${x + cw - 5}" y="${y + 12}" font-size="10" font-weight="700" fill="#7A1E1E" text-anchor="end">${SIGN_NAMES_HI[s]} (${cell.house || ''})</text>`;

      const items = cell.items;
      if (items.length) {
        const cols = items.length > 3 ? 2 : 1;
        const rows = Math.ceil(items.length / cols);
        const startY = y + 27;
        const rowH = rows > 3 ? 13 : 16;
        items.forEach((it, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const tx = cols === 1 ? (x + cw / 2) : (x + (c === 0 ? cw * 0.28 : cw * 0.72));
          const ty = startY + r * rowH;
          const flags = `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}`;
          const degTxt = showDegrees && it.deg ? ` <tspan font-size="9.5" fill="#5C4938">${esc(it.deg)}</tspan>` : '';
          const flagTxt = flags ? `<tspan font-size="9">(${flags})</tspan>` : '';
          const labelHi = it.label || PLANET_META_HI[it.code]?.short || it.code;
          cellsSvg += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="12.5" font-weight="800" fill="${planetColor(it.code)}" text-anchor="middle">${esc(labelHi)}${flagTxt}${degTxt}</text>`;
        });
      }
    }

    const cx = pad + cw;
    const cy = pad + ch;
    cellsSvg += `
      <rect x="${pad}" y="${pad}" width="${W - pad * 2}" height="${H - pad * 2}" fill="none" stroke="#7A1E1E" stroke-width="2" />
      <rect x="${cx}" y="${cy}" width="${cw * 2}" height="${ch * 2}" fill="#FAF3E3" stroke="#7A1E1E" stroke-width="1.4" />
      <text x="${W / 2}" y="${H / 2 - 5}" font-size="14" font-weight="800" fill="#7A1E1E" text-anchor="middle">${esc(centerTitle)}</text>
      <text x="${W / 2}" y="${H / 2 + 14}" font-size="10.5" fill="#6E5B4B" text-anchor="middle">दक्षिण भारतीय चक्र (स्थिर राशि)</text>
    `;

    return `<svg viewBox="0 0 ${W} ${H}" class="ni-chart-svg" role="img" aria-label="South Indian Chart">${cellsSvg}</svg>`;
  }

  /**
   * Built-in North Indian diamond SVG fallback
   */
  function fallbackNorthIndianSvg(houseData, showDegrees = true, planetColor = defaultPlanetColor) {
    if (!Array.isArray(houseData) || houseData.length !== 12) {
      return renderUnavailableSvg('वर्ग डेटा उपलब्ध नहीं');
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
    for (const h of houseData) {
      const [sx, sy] = signCoords[h.house];
      signSvg += `<text x="${sx}" y="${sy}" class="ni-sign-num" fill="#7A1E1E" text-anchor="middle" dominant-baseline="middle">${h.signNum}</text>`;
      const items = h.items || [];
      if (!items.length) continue;
      const [cx, cy] = planetCenters[h.house];
      const lineH = items.length >= 4 ? 14 : 17;
      const startY = cy - ((items.length - 1) * lineH) / 2;
      items.forEach((it, idx) => {
        const y = startY + idx * lineH;
        const flags = `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}`;
        const degText = showDegrees && it.deg ? ` <tspan class="ni-deg" fill="#5C4938">${esc(it.deg)}</tspan>` : '';
        const flagText = flags ? `<tspan class="ni-flag">(${flags})</tspan>` : '';
        const labelHi = it.label || PLANET_META_HI[it.code]?.short || it.code;
        planetSvg += `<text x="${cx}" y="${y}" class="ni-planet" fill="${planetColor(it.code)}" text-anchor="middle" dominant-baseline="middle">${esc(labelHi)}${flagText}${degText}</text>`;
      });
    }
    return `
      <svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="North Indian Chart">
        <rect x="3" y="3" width="454" height="354" rx="2" fill="#FFFDF9" stroke="#7A1E1E" stroke-width="2" class="ni-frame"/>
        <rect x="7" y="7" width="446" height="346" fill="none" stroke="#C48B28" stroke-width="1" class="ni-inner-frame"/>
        <line x1="7" y1="7" x2="453" y2="353" stroke="#C48B28" stroke-width="1.25" class="ni-line"/>
        <line x1="453" y1="7" x2="7" y2="353" stroke="#C48B28" stroke-width="1.25" class="ni-line"/>
        <polygon points="230,7 453,180 230,353 7,180" fill="none" stroke="#7A1E1E" stroke-width="1.4" class="ni-diamond"/>
        ${signSvg}
        ${planetSvg}
      </svg>`;
  }

  function renderChartSvg(houseData, chartStyle, showDeg, helpers = {}, centerTitle) {
    if (!Array.isArray(houseData) || houseData.length !== 12) {
      return renderUnavailableSvg(centerTitle || 'वर्ग डेटा उपलब्ध नहीं');
    }
    const planetColor = typeof helpers.planetColor === 'function' ? helpers.planetColor : defaultPlanetColor;
    if (chartStyle === 'south') {
      return renderSouthIndianSvg(houseData, showDeg, planetColor, centerTitle);
    }
    if (typeof helpers.renderNorthIndianSvg === 'function') {
      return helpers.renderNorthIndianSvg(houseData, showDeg);
    }
    return fallbackNorthIndianSvg(houseData, showDeg, planetColor);
  }

  /**
   * Compute Active 3-Level Vimshottari Dasha (MD -> AD -> PD) for current timestamp
   */
  function getActiveThreeLevelDasha(chart, nowMs = Date.now()) {
    const mds = chart?.vimshottari?.mahadashas || chart?.dashas?.mahadashas || [];
    if (!mds.length) return null;

    const findSpan = (arr) => arr.find(it => {
      const s = new Date(it.rawStartUtc || it.startUtc).getTime();
      const e = new Date(it.endUtc).getTime();
      return nowMs >= s && nowMs < e;
    }) || arr[0];

    const md = findSpan(mds);
    const ads = md?.antardashas || [];
    const ad = ads.length ? findSpan(ads) : null;

    let pd = null;
    const pdList = [];
    if (ad) {
      const adRawStart = new Date(ad.rawStartUtc || ad.startUtc).getTime();
      const adEnd = new Date(ad.endUtc).getTime();
      const adDur = Math.max(1, adEnd - adRawStart);
      const startIdx = VIMSHOTTARI_ORDER.indexOf(ad.lordCode);
      if (startIdx >= 0) {
        let cursor = adRawStart;
        for (let k = 0; k < 9; k++) {
          const pdLord = VIMSHOTTARI_ORDER[(startIdx + k) % 9];
          const pdDur = (adDur * VIMSHOTTARI_YEARS[pdLord]) / 120;
          const pdEnd = cursor + pdDur;
          const item = {
            lordCode: pdLord,
            lordHi: PLANET_META_HI[pdLord]?.name || pdLord,
            startUtc: new Date(cursor).toISOString(),
            endUtc: new Date(pdEnd).toISOString(),
            isCurrent: nowMs >= cursor && nowMs < pdEnd
          };
          pdList.push(item);
          if (item.isCurrent) pd = item;
          cursor = pdEnd;
        }
        if (!pd && pdList.length) {
          pd = pdList[0];
        }
      }
    }

    return { md, ad, pd, pdList, mds };
  }

  function getPlanetLordshipsHi(chart, planetCode) {
    if (planetCode === 'Asc') return 'तनु / प्रथम भाव (लग्न)';
    if (planetCode === 'Ra' || planetCode === 'Ke') return 'छाया ग्रह (युति एवं राशीश अनुसार फल)';
    const houses = chart?.houses || [];
    const owned = [];
    if (houses.length === 12) {
      for (const h of houses) {
        if (h.houseLord === planetCode) owned.push(`${h.houseNumber}वाँ (${h.signHi || SIGN_NAMES_HI[h.signNum]})`);
      }
    } else if (chart?.lagna?.signNum) {
      for (let h = 1; h <= 12; h++) {
        const sNum = ((chart.lagna.signNum - 1 + (h - 1)) % 12) + 1;
        if (SIGN_LORDS[sNum] === planetCode) owned.push(`${h}वाँ (${SIGN_NAMES_HI[sNum]})`);
      }
    }
    return owned.length ? owned.join(', ') : '—';
  }

  function getPlanetOwnedHouseNums(chart, planetCode) {
    const res = [];
    if (!chart?.lagna?.signNum || !planetCode || planetCode === 'Asc' || planetCode === 'Ra' || planetCode === 'Ke') return res;
    for (let h = 1; h <= 12; h++) {
      const sNum = ((chart.lagna.signNum - 1 + (h - 1)) % 12) + 1;
      if (SIGN_LORDS[sNum] === planetCode) res.push(h);
    }
    return res;
  }

  /**
   * Collect and filter BPHS + Phaladeepika + Guruji rules for the selected Planet or House
   */
  function getInspectorRules(chart, brainData, selPlanet, selHouse) {
    const n = brainData?.nichod || {};
    const pool = [
      ...(n.allMatchedSutras || []),
      ...(n.gurujiHighlights || []),
      ...(n.classicalHighlights || [])
    ];
    const seen = new Set();
    const unique = [];
    for (const r of pool) {
      const key = r.id || `${r.bookId || ''}:${r.titleHi || ''}`;
      if (!key || seen.has(key)) continue;
      seen.add(key);
      unique.push(r);
    }
    if (!unique.length) return [];

    const pName = selPlanet ? (PLANET_META_HI[selPlanet]?.name || selPlanet) : '';
    const pObj = selPlanet && selPlanet !== 'Asc' ? chart?.planets?.[selPlanet] : null;
    const pHouse = pObj?.houseNumber || 0;
    const ownedHouses = selPlanet ? getPlanetOwnedHouseNums(chart, selPlanet) : [];

    const scored = unique.map(r => {
      let score = 0;
      const hay = `${r.titleHi || ''} ${r.conditionLogic || ''} ${r.chartContext || ''} ${r.matchReason || ''} ${r.planet || ''} ${r.house || ''}`;
      if (selHouse) {
        if (String(r.house || '') === String(selHouse)) score += 10;
        if (hay.includes(`${selHouse}व`) || hay.includes(`भाव ${selHouse}`) || hay.includes(` ${selHouse} `)) score += 6;
      }
      if (pName) {
        if (r.planet === pName) score += 10;
        if (hay.includes(pName)) score += 5;
        if (pHouse && (hay.includes(`${pHouse}व`) || hay.includes(`भाव ${pHouse}`))) score += 3;
        for (const oh of ownedHouses) {
          if (hay.includes(`${oh}व`)) score += 2;
        }
      }
      if (r.bookId === 'GURUJI') score += 1.5;
      if (r.chartContext) score += 1;
      return { r, score };
    });

    const filtered = scored.filter(x => x.score >= 3).sort((a, b) => b.score - a.score);
    if (filtered.length) return filtered.slice(0, 8).map(x => x.r);
    return unique.slice(0, 6);
  }

  /**
   * 1. Parashara's Light 9.2 Style Desktop Worksheet (renderParasharaCockpitV2)
   */
  function renderParasharaCockpitV2(rec, chart, brainData = null, helpers = {}, stateOpts = {}) {
    if (!chart) {
      return '<div class="empty-state">कुंडली गणना उपलब्ध नहीं है। कृपया पहले जन्म विवरण सेव करें।</div>';
    }

    // Support both app.js stateOpts (rotateHouse, quickVarga, chartStyle, selectedPlanet) and legacy keys
    const rawRotate = stateOpts.rotateHouse ?? stateOpts.rotation ?? 1;
    const rotateHouseNum = rawRotate === 'lagna' ? 1 : (rawRotate === 'moon' ? 'moon' : (Number(rawRotate) || 1));
    const quickVarga = stateOpts.quickVarga || stateOpts.varga || 'D9';
    const chartStyle = stateOpts.chartStyle || 'north';
    const selectedPlanet = stateOpts.selectedPlanet || null;
    const selectedHouse = uiLocalState.selectedHouse || null;
    const planetColor = typeof helpers.planetColor === 'function' ? helpers.planetColor : defaultPlanetColor;

    // Left chart is always D1 (rotated per rotateHouseNum); Right chart is Selected Varga (default D9, or D9 if quickVarga==='D1')
    const rightVargaCode = quickVarga === 'D1' ? 'D9' : quickVarga;
    const d1HouseData = buildCockpitHouseData(chart, 'D1', rotateHouseNum, helpers);
    const vargaHouseData = buildCockpitHouseData(chart, rightVargaCode, rotateHouseNum, helpers);

    const d1Svg = renderChartSvg(d1HouseData, chartStyle, true, helpers, 'लग्न (D1)');
    const rightVargaMeta = VARGA_LIST.find(v => v.id === rightVargaCode) || { id: rightVargaCode, nameHi: rightVargaCode };
    const showRightDeg = rightVargaCode === 'CHANDRA' || rightVargaCode === 'CHALIT';
    const vargaSvg = renderChartSvg(vargaHouseData, chartStyle, showRightDeg, helpers, rightVargaMeta.nameHi);

    const rotLabel = rotateHouseNum === 1
      ? 'लग्न से'
      : (rotateHouseNum === 'moon' ? 'चन्द्र से' : `भाव ${rotateHouseNum} से`);

    const rotOffset = (() => {
      if (rotateHouseNum === 'moon' && chart.planets?.Mo && chart.lagna) {
        return (chart.planets.Mo.signNum - chart.lagna.signNum + 12) % 12;
      }
      if (Number(rotateHouseNum) >= 2 && Number(rotateHouseNum) <= 12) {
        return Number(rotateHouseNum) - 1;
      }
      return 0;
    })();

    // Planetary Table rows
    const tableOrder = ['Asc', ...PLANET_CODES_9];
    const grahaRows = tableOrder.map(code => {
      const p = code === 'Asc' ? chart.lagna : chart.planets?.[code];
      if (!p) return null;
      const baseHouse = p.houseNumber || 1;
      const dispHouse = ((baseHouse - 1 - rotOffset + 12) % 12) + 1;
      const isRetro = !!p.retrograde && code !== 'Ra' && code !== 'Ke';
      const isCombust = !!p.combust;
      const vargottama = isVargottama(chart, code);
      const digHi = p.dignity?.hi || (code === 'Asc' ? 'लग्न' : 'सम');
      const digCls = p.dignity ? dignityBadgeClass(p.dignity.code) : 'dig-neutral';
      const sbRatio = chart.shadbala?.[code]?.ratio;
      const sbTxt = Number.isFinite(sbRatio) ? sbRatio.toFixed(2) : '';
      return {
        code,
        nameHi: PLANET_META_HI[code]?.name || p.nameHi || code,
        isRetro,
        isCombust,
        vargottama,
        signHi: p.signHi || SIGN_NAMES_HI[p.signNum] || '—',
        dms: p.dms || '—',
        nakshatraHi: p.nakshatraHi || '—',
        pada: p.pada || '',
        house: dispHouse,
        baseHouse,
        digHi,
        digCls,
        sbTxt,
        sbPass: Number.isFinite(sbRatio) ? sbRatio >= 1.0 : null
      };
    }).filter(Boolean);

    // Inspector target (selectedPlanet or selectedHouse or default 'Mo')
    const activeDasha = getActiveThreeLevelDasha(chart);
    const defaultPlanet = activeDasha?.md?.lordCode && chart.planets?.[activeDasha.md.lordCode]
      ? activeDasha.md.lordCode
      : 'Mo';
    const inspectPlanetCode = selectedHouse ? null : (selectedPlanet || defaultPlanet);
    const selObj = inspectPlanetCode
      ? (inspectPlanetCode === 'Asc' ? chart.lagna : chart.planets?.[inspectPlanetCode])
      : null;
    const selLordship = inspectPlanetCode ? getPlanetLordshipsHi(chart, inspectPlanetCode) : '';
    const selSb = inspectPlanetCode ? chart.shadbala?.[inspectPlanetCode] : null;
    const svKey = inspectPlanetCode === 'Asc' ? 'Lg' : inspectPlanetCode;
    const selSangyaD60 = svKey ? brainData?.sangyaVichar?.matrix?.[svKey]?.sangyas?.D60 : null;
    const selSangyaD9 = svKey ? brainData?.sangyaVichar?.matrix?.[svKey]?.sangyas?.D9 : null;
    const d60VargaSign = inspectPlanetCode ? chart.vargas?.D60?.planets?.[inspectPlanetCode]?.signHi : null;

    const inspectorRules = getInspectorRules(chart, brainData, inspectPlanetCode, selectedHouse);

    // SAV Bar
    const savList = chart.ashtakavarga?.savByHouse || [];
    const savTotal = chart.ashtakavarga?.grandTotal || savList.reduce((s, h) => s + (Number(h.bindus ?? h.points ?? 0)), 0);

    // Executive Nichod
    const nichod = brainData?.nichod;
    const fallbackLines = [];
    if (chart.lagna) {
      const lLord = SIGN_LORDS[chart.lagna.signNum];
      const lLordObj = chart.planets?.[lLord];
      fallbackLines.push(
        `लग्न ${chart.lagna.signHi} है और लग्नेश ${PLANET_META_HI[lLord]?.name || lLord} ${lLordObj ? `${lLordObj.houseNumber}वें भाव (${lLordObj.signHi}) में` : 'स्थित'} हैं।`
      );
    }
    if (chart.planets?.Mo) {
      const mo = chart.planets.Mo;
      fallbackLines.push(`चन्द्रमा ${mo.signHi} राशि (${mo.nakshatraHi} नक्षत्र, पद ${mo.pada}) में ${mo.houseNumber}वें भाव में स्थित हैं।`);
    }
    if (activeDasha?.md) {
      fallbackLines.push(
        `वर्तमान में ${activeDasha.md.lordHi} महादशा${activeDasha.ad ? ` → ${activeDasha.ad.lordHi} अंतर्दशा` : ''}${activeDasha.pd ? ` → ${activeDasha.pd.lordHi} प्रत्यंतरदशा` : ''} सक्रिय है।`
      );
    }
    if (chart.yogas?.yogas?.length) {
      const topYoga = chart.yogas.yogas[0];
      fallbackLines.push(`प्रमुख योग: ${topYoga.nameHi || topYoga.titleHi || topYoga.name || 'शुभ योग सक्रिय'}।`);
    }

    const spokenBullets = (nichod?.executiveLines?.length ? nichod.executiveLines : fallbackLines).slice(0, 4);
    const topRemedies = (nichod?.remedies?.length ? nichod.remedies : [
      activeDasha?.md ? `${activeDasha.md.lordHi} मंत्र जप व नियमित सात्विक दिनचर्या का पालन करें।` : 'इष्ट देव की नियमित आराधना व प्रातः सूर्य अर्घ्य दें।',
      'गुरुवार को पीली वस्तु या गाय को गुड़-चना अर्पित करें।'
    ]).slice(0, 2);

    const clientName = rec?.display_name || rec?.clientName || 'जातक';
    const birthDateStr = chart.meta?.birthDate || rec?.birth_date || '';
    const birthTimeStr = chart.meta?.birthTime || rec?.birth_time || '';
    const dashaBadge = activeDasha?.md
      ? `${activeDasha.md.lordHi} / ${activeDasha.ad?.lordHi || '—'} / ${activeDasha.pd?.lordHi || '—'}`
      : '—';

    const whatsappSummary = [
      `🙏 *${clientName} — ज्योतिषीय निचोड़ (Astro Ankit Jyotish)*`,
      `• सक्रिय दशा: ${dashaBadge}`,
      ...spokenBullets.map(b => `• ${b}`),
      `✨ *प्रमुख उपाय:*`,
      ...topRemedies.map((r, i) => `${i + 1}. ${r}`)
    ].join('\n');

    // House-wise falit for selected house if any
    const selHouseFalit = selectedHouse && Array.isArray(nichod?.houseWiseFalit)
      ? nichod.houseWiseFalit.find(h => h.house === Number(selectedHouse))
      : null;

    return `
      <div class="pl-worksheet-shell" data-chart-id="${esc(rec?.id || '')}">

        <!-- TOP WORKSHEET TOOLBAR (Parashara's Light 9.2 Style) -->
        <div class="pl-toolbar">
          <div class="pl-toolbar-row">
            <div class="pl-client-pill">
              <span class="pl-dot-live"></span>
              <strong>${esc(clientName)}</strong>
              <span class="pl-sep">|</span>
              <span>${esc(birthDateStr)} ${esc(birthTimeStr)}</span>
              <span class="pl-sep">|</span>
              <span>लग्न: <b>${esc(chart.lagna?.signHi || '—')}</b> (${esc(shortDeg(chart.lagna?.dms))})</span>
              <span class="pl-sep">|</span>
              <span>राशि: <b>${esc(chart.planets?.Mo?.signHi || '—')}</b> (${esc(chart.planets?.Mo?.nakshatraHi || '—')}-${esc(chart.planets?.Mo?.pada || '')})</span>
              <span class="pl-sep">|</span>
              <span class="pl-ayan-tag">${esc(chart.meta?.ayanamsaDms ? `अयनांश ${chart.meta.ayanamsaDms}` : 'True Citra')}</span>
            </div>

            <div class="pl-toolbar-actions">
              <button type="button" class="button small pl-tool-btn ${chartStyle === 'north' ? 'active' : ''}" data-cockpit-style="north" title="उत्तर भारतीय चक्र">☸ उत्तर भारतीय</button>
              <button type="button" class="button small pl-tool-btn ${chartStyle === 'south' ? 'active' : ''}" data-cockpit-style="south" title="दक्षिण भारतीय चक्र">⊞ दक्षिण भारतीय</button>
              <button type="button" class="button small pl-tool-btn" data-cockpit-pdf title="PDF रिपोर्ट सेव करें">📄 PDF रिपोर्ट</button>
              <button type="button" class="button button-primary small" id="copyWhatsappNichodBtn" data-whatsapp-text="${esc(whatsappSummary)}">📋 WhatsApp निचोड़</button>
            </div>
          </div>

          <div class="pl-toolbar-row pl-controls-row">
            <div class="pl-control-group">
              <span class="pl-ctrl-label">लग्न घुमाएँ (1–12):</span>
              <div class="pl-rot-pills">
                ${Array.from({ length: 12 }, (_, idx) => idx + 1).map(h => `
                  <button type="button" class="pl-pill-btn ${Number(rotateHouseNum) === h ? 'active' : ''}" data-rotate-house="${h}" title="भाव ${h} को लग्न बनाएँ">${h}</button>
                `).join('')}
              </div>
              <select id="cockpitRotateSelect" class="pl-compact-select" aria-label="Chart Rotation">
                <option value="1" ${Number(rotateHouseNum) === 1 ? 'selected' : ''}>1 (लग्न से)</option>
                ${Array.from({ length: 11 }, (_, idx) => idx + 2).map(h => `
                  <option value="${h}" ${Number(rotateHouseNum) === h ? 'selected' : ''}>भाव ${h} से</option>
                `).join('')}
              </select>
            </div>

            <div class="pl-control-group">
              <span class="pl-ctrl-label">षोडशवर्ग:</span>
              <div class="pl-varga-strip">
                ${VARGA_LIST.map(v => `
                  <button type="button" class="pl-varga-btn ${rightVargaCode === v.id ? 'active' : ''}" data-cockpit-varga="${v.id}" title="${esc(v.nameHi)}">${esc(v.label)}</button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- MAIN WORKSHEET GRID: Row 1 = Dual Charts + Interactive Planetary Table & SAV -->
        <div class="pl-main-grid">

          <!-- LEFT: SIDE-BY-SIDE DUAL CHARTS (D1 + D9/Selected Varga) -->
          <section class="surface-card studio-panel pl-charts-card">
            <div class="surface-head pl-panel-head">
              <div>
                <h2>☸ द्वि-कुंडली कार्यक्षेत्र (D1 + ${esc(rightVargaCode)})</h2>
                <p>चक्र स्थिति: <strong>${esc(rotLabel)}</strong> · ${chartStyle === 'north' ? 'उत्तर भारतीय शैली' : 'दक्षिण भारतीय शैली'}</p>
              </div>
              <span class="pill-soon">Parashara Worksheet</span>
            </div>

            <div class="pl-dual-charts">
              <div class="pl-chart-box">
                <div class="pl-chart-cap">
                  <strong>लग्न कुंडली (D1)</strong>
                  <span>${esc(chart.lagna?.signHi || '—')} ${esc(shortDeg(chart.lagna?.dms))}</span>
                </div>
                <div class="chart-stage pl-chart-stage">${d1Svg}</div>
              </div>

              <div class="pl-chart-box">
                <div class="pl-chart-cap">
                  <strong>${esc(rightVargaMeta.nameHi)}</strong>
                  <span>लग्न: ${esc(SIGN_NAMES_HI[chart.vargas?.[rightVargaCode]?.lagnaSignNum] || chart.vargas?.[rightVargaCode]?.lagnaSignHi || '—')}</span>
                </div>
                <div class="chart-stage pl-chart-stage">${vargaSvg}</div>
              </div>
            </div>

            <!-- Ashtakavarga SAV Bar (h.bindus) -->
            ${savList.length ? `
              <div class="pl-sav-strip">
                <div class="pl-sav-head">
                  <strong>📊 सर्वाष्टकवर्ग (SAV बिंदु) — भाव पर क्लिक कर फलादेश देखें</strong>
                  <span>कुल योग: <b>${savTotal}</b> (≥30 बली · &lt;25 कमज़ोर)</span>
                </div>
                <div class="pl-sav-grid">
                  ${savList.map(h => {
                    const b = Number(h.bindus ?? h.points ?? 0);
                    const tone = b >= 30 ? 'sav-bar-high' : (b < 25 ? 'sav-bar-low' : 'sav-bar-mid');
                    const pct = Math.min(100, Math.round((b / 45) * 100));
                    const isSel = Number(selectedHouse) === Number(h.house);
                    return `
                      <button type="button" class="pl-sav-cell ${tone} ${isSel ? 'selected' : ''}" data-cockpit-house="${h.house}" title="भाव ${h.house} (${SIGN_NAMES_HI[h.signNum] || ''}): ${b} बिंदु">
                        <span class="pl-sav-h">भा.${h.house}</span>
                        <strong class="pl-sav-b">${b}</strong>
                        <span class="pl-sav-bar"><i style="width:${pct}%"></i></span>
                      </button>`;
                  }).join('')}
                </div>
              </div>` : ''}
          </section>

          <!-- RIGHT: INTERACTIVE PLANETARY TABLE -->
          <section class="surface-card studio-panel pl-planets-card">
            <div class="surface-head pl-panel-head">
              <div>
                <h2>🪐 ग्रह स्पष्ट तालिका (क्लिक कर लाइव फलादेश देखें)</h2>
                <p>वक्री (व), अस्त (अ), उच्च/नीच/स्वग्रही, वर्गोत्तम व षड्बल अनुपात</p>
              </div>
              <span class="pill-soon">${grahaRows.length} ग्रह</span>
            </div>

            <div class="pl-table-scroll">
              <table class="data-table compact-table pl-graha-table">
                <thead>
                  <tr>
                    <th>ग्रह</th>
                    <th>राशि</th>
                    <th>अंश</th>
                    <th>नक्षत्र-पद</th>
                    <th>स्थिति / बल</th>
                    <th style="text-align:center">भाव</th>
                  </tr>
                </thead>
                <tbody>
                  ${grahaRows.map(r => {
                    const isRowActive = !selectedHouse && (selectedPlanet ? r.code === selectedPlanet : r.code === inspectPlanetCode);
                    const flagsHtml = `${r.isRetro ? '<span class="pl-flag-retro" title="वक्री">(व)</span>' : ''}${r.isCombust ? '<span class="pl-flag-combust" title="अस्त">(अ)</span>' : ''}${r.vargottama ? '<span class="pl-flag-vargottama" title="वर्गोत्तम (D1=D9)">★वर्गो</span>' : ''}`;
                    return `
                      <tr class="pl-graha-row ${isRowActive ? 'active-row' : ''}" data-planet-row="${esc(r.code)}">
                        <td class="mono-cell">
                          <strong style="color:${planetColor(r.code)}">${esc(r.nameHi)}</strong> ${flagsHtml}
                        </td>
                        <td>${esc(r.signHi)}</td>
                        <td class="mono-cell">${esc(r.dms)}</td>
                        <td>${esc(r.nakshatraHi)}${r.pada ? `-${r.pada}` : ''}</td>
                        <td>
                          <span class="dig-pill ${r.digCls}">${esc(r.digHi)}</span>
                          ${r.sbTxt ? `<span class="mono-cell pl-sb-chip ${r.sbPass ? 'pass' : 'fail'}" title="षड्बल अनुपात">${r.sbTxt}</span>` : ''}
                        </td>
                        <td style="text-align:center">
                          <span class="pl-house-badge">${r.house}</span>
                        </td>
                      </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <!-- 1-12 House Quick Selector Strip -->
            <div class="pl-house-strip">
              <span class="pl-ctrl-label">भाव निरीक्षण:</span>
              <div class="pl-house-pills">
                ${Array.from({ length: 12 }, (_, i) => i + 1).map(h => `
                  <button type="button" class="pl-pill-btn ${Number(selectedHouse) === h ? 'active' : ''}" data-cockpit-house="${h}" title="${esc(HOUSE_THEMES_HI[h])}">भा.${h}</button>
                `).join('')}
              </div>
            </div>
          </section>
        </div>

        <!-- LOWER WORKSHEET GRID: Live Faladesh Inspector + Active Dasha Tree + Executive Nichod -->
        <div class="pl-lower-grid">

          <!-- LIVE FALADESH INSPECTOR (BPHS + Phaladeepika + Pt. Ankit Sharma) -->
          <section class="surface-card studio-panel pl-inspector-card" id="cockpitFaladeshInspector">
            <div class="surface-head pl-panel-head">
              <div>
                <h2>
                  ${selectedHouse
                    ? `🔎 लाइव फलादेश निरीक्षक — भाव ${selectedHouse} (${esc(HOUSE_THEMES_HI[selectedHouse])})`
                    : `🔎 लाइव फलादेश निरीक्षक — ${esc(PLANET_META_HI[inspectPlanetCode]?.name || inspectPlanetCode)} (${esc(selObj?.signHi || '')} ${esc(shortDeg(selObj?.dms))})`}
                </h2>
                <p>BPHS + फलदीपिका + पं. अंकित शर्मा फलित पाठ से सत्यापित सूत्र</p>
              </div>
              <span class="pill-soon">${inspectorRules.length} सूत्र</span>
            </div>

            <div class="pl-inspector-body">
              ${selectedHouse && selHouseFalit ? `
                <div class="pl-inspector-summary">
                  <div><strong>राशि:</strong> ${esc(selHouseFalit.signHi)} · <strong>भावेश:</strong> ${esc(selHouseFalit.lordHi)} (भाव ${selHouseFalit.lordHouse || '?'}) ${selHouseFalit.points ? `· <strong>SAV:</strong> ${selHouseFalit.points} बिंदु` : ''}</div>
                  <div class="pl-inspector-verdict">${esc(selHouseFalit.verdict)}</div>
                </div>
              ` : (selObj ? `
                <div class="pl-inspector-summary">
                  <div class="pl-inspector-kv">
                    <span><strong>स्वामित्व:</strong> ${esc(selLordship)}</span>
                    <span><strong>स्थिति:</strong> भाव ${selObj.houseNumber || 1}${isVargottama(chart, inspectPlanetCode) ? ' · ★ वर्गोत्तम' : ''}${selObj.retrograde && inspectPlanetCode !== 'Ra' && inspectPlanetCode !== 'Ke' ? ' · वक्री' : ''}${selObj.combust ? ' · अस्त' : ''}</span>
                    ${selSb ? `<span><strong>षड्बल:</strong> <b class="${selSb.ratio >= 1 ? 'sb-txt-pass' : 'sb-txt-fail'}">${selSb.totalRupas.toFixed(2)} रूप (${selSb.ratio.toFixed(2)})</b></span>` : ''}
                    <span><strong>D60 / D9:</strong> ${esc(selSangyaD60?.name || d60VargaSign || '—')}${selSangyaD9?.name ? ` · D9: ${esc(selSangyaD9.name)}` : ''}</span>
                  </div>
                </div>` : '')}

              <div class="pl-rules-list">
                ${inspectorRules.length ? inspectorRules.map((r, idx) => `
                  <article class="pl-rule-card">
                    <div class="pl-rule-head">
                      <strong>${idx + 1}. ${esc(r.titleHi || 'शास्त्रीय सूत्र')}</strong>
                      <span class="pl-book-tag">${esc(r.bookNameHi || r.bookId || 'BPHS')}${r.matchReason ? ` · ${esc(r.matchReason)}` : ''}</span>
                    </div>
                    ${r.chartContext ? `<div class="pl-rule-context"><strong>🔎 इस कुंडली में स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
                    <div class="pl-rule-pred">${esc(r.predictionHi)}</div>
                    ${r.remedyHi ? `<div class="pl-rule-remedy">🪔 <strong>उपाय:</strong> ${esc(r.remedyHi)}</div>` : ''}
                  </article>
                `).join('') : '<div class="empty-state" style="padding:14px">इस ग्रह/भाव के लिए अतिरिक्त शास्त्रीय सूत्र परामर्श मस्तिष्क से लोड करें।</div>'}
              </div>
            </div>
          </section>

          <!-- RIGHT STACK: Active Vimshottari Dasha Tree (MD->AD->PD) + Executive Nichod -->
          <div class="pl-right-stack">
            <section class="surface-card studio-panel">
              <div class="surface-head pl-panel-head">
                <div>
                  <h2>⏳ सक्रिय विंशोत्तरी दशा (MD → AD → PD)</h2>
                  <p>जन्म नक्षत्र: ${esc(chart.planets?.Mo?.nakshatraHi || '—')} (पद ${esc(chart.planets?.Mo?.pada || '')})</p>
                </div>
                <button type="button" class="button small" data-studio-tab="dasha">पूर्ण दशा वृक्ष →</button>
              </div>

              ${activeDasha?.md ? `
                <div class="pl-dasha-box">
                  <div class="pl-dasha-cards">
                    <div class="pl-dasha-card md">
                      <span class="pl-d-lvl">महादशा (MD)</span>
                      <strong>${esc(activeDasha.md.lordHi)}</strong>
                      <small>${fmtDateShort(activeDasha.md.endUtc)} तक</small>
                    </div>
                    <div class="pl-dasha-card ad">
                      <span class="pl-d-lvl">अंतर्दशा (AD)</span>
                      <strong>${esc(activeDasha.ad?.lordHi || '—')}</strong>
                      <small>${activeDasha.ad ? `${fmtDateShort(activeDasha.ad.endUtc)} तक` : '—'}</small>
                    </div>
                    <div class="pl-dasha-card pd">
                      <span class="pl-d-lvl">प्रत्यंतर (PD)</span>
                      <strong>${esc(activeDasha.pd?.lordHi || '—')}</strong>
                      <small>${activeDasha.pd ? `${fmtDateShort(activeDasha.pd.endUtc)} तक` : '—'}</small>
                    </div>
                  </div>
                  ${activeDasha.pdList?.length ? `
                    <div class="pl-pd-strip">
                      ${activeDasha.pdList.map(p => `
                        <div class="pl-pd-item ${p.isCurrent ? 'active' : ''}">
                          <span>${esc(p.lordHi)}</span>
                          <small>${fmtDateShort(p.endUtc)}</small>
                        </div>`).join('')}
                    </div>` : ''}
                </div>` : '<div class="empty-state" style="padding:12px">दशा विवरण उपलब्ध नहीं है।</div>'}
            </section>

            <section class="surface-card studio-panel pl-nichod-card">
              <div class="surface-head pl-panel-head">
                <div>
                  <h2>🌟 मुख्य निचोड़ (बोलने व WhatsApp हेतु)</h2>
                  <p>त्रि-स्रोत संश्लेषण · लाइव परामर्श सार</p>
                </div>
                <span class="pill-soon">Live Call</span>
              </div>
              <div class="pl-nichod-body">
                <ul class="pl-nichod-list">
                  ${spokenBullets.map(b => `<li>${esc(b)}</li>`).join('')}
                </ul>
                <div class="pl-remedy-box">
                  <strong>🪔 प्रमुख उपाय:</strong>
                  <ol>
                    ${topRemedies.map(r => `<li>${esc(r)}</li>`).join('')}
                  </ol>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>`;
  }

  /**
   * Client-side Prashna evaluator (mirrors src/engine/timing-radar.js evaluatePrashna)
   */
  function evaluatePrashnaLocal(lagnaSignNum, moonSignNum, queryCategory = 'general') {
    const FRIENDS = {
      Su: ['Mo', 'Ma', 'Ju'], Mo: ['Su', 'Me'], Ma: ['Su', 'Mo', 'Ju'],
      Me: ['Su', 'Ve'], Ju: ['Su', 'Mo', 'Ma'], Ve: ['Me', 'Sa'],
      Sa: ['Me', 'Ve'], Ra: ['Ve', 'Sa', 'Me'], Ke: ['Ma', 'Ju', 'Su']
    };
    const catMap = {
      career: { house: 10, labelHi: 'करियर / नौकरी / व्यवसाय' },
      marriage: { house: 7, labelHi: 'विवाह / संबंध' },
      wealth: { house: 11, labelHi: 'धन / आय / लाभ' },
      property: { house: 4, labelHi: 'भूमि / भवन / वाहन' },
      children: { house: 5, labelHi: 'संतान / शिक्षा' },
      health: { house: 6, labelHi: 'स्वास्थ्य / रोग निवारण' },
      travel: { house: 9, labelHi: 'यात्रा / विदेश' },
      general: { house: 1, labelHi: 'सामान्य प्रश्न' }
    };
    const cat = catMap[queryCategory] || catMap.general;
    const moonHouse = ((moonSignNum - lagnaSignNum + 12) % 12) + 1;
    const lagnaLord = SIGN_LORDS[lagnaSignNum];
    const karyaSign = ((lagnaSignNum - 1 + (cat.house - 1)) % 12) + 1;
    const karyaLord = SIGN_LORDS[karyaSign];
    const mod = lagnaSignNum % 3;
    const modalityHi = mod === 1
      ? 'चर लग्न (शीघ्र परिवर्तन/गति)'
      : (mod === 2 ? 'स्थिर लग्न (स्थायित्व/धीमी प्रगति)' : 'द्विस्वभाव लग्न (मिश्रित/दो चरणों में फल)');

    let score = 50;
    const notesHi = [];

    if ([1, 4, 5, 7, 9, 10, 11].includes(moonHouse)) {
      score += 25;
      notesHi.push(`प्रश्न चन्द्रमा ${moonHouse}वें (शुभ केन्द्र/त्रिकोण/लाभ) भाव में स्थित है, जो कार्य सिद्धि का संकेत देता है।`);
    } else if ([2, 3].includes(moonHouse)) {
      score += 10;
      notesHi.push(`प्रश्न चन्द्रमा ${moonHouse}वें भाव में है — निरंतर प्रयास और संवाद से सफलता मिलेगी।`);
    } else {
      score -= 20;
      notesHi.push(`प्रश्न चन्द्रमा ${moonHouse}वें (दुःस्थान) भाव में होने से कार्य में विलंब या अवरोध संभव है।`);
    }

    if (moonSignNum === 2) {
      score += 15;
      notesHi.push('चन्द्रमा अपनी उच्च राशि (वृषभ) में पूर्ण बली है।');
    } else if (moonSignNum === 4) {
      score += 12;
      notesHi.push('चन्द्रमा स्वराशि (कर्क) में शुभ फलदायी है।');
    } else if (moonSignNum === 8) {
      score -= 15;
      notesHi.push('चन्द्रमा नीच राशि (वृश्चिक) में होने से मानसिक चिंता या बाधा रहेगी।');
    }

    const sameLord = lagnaLord === karyaLord;
    const mutualFriends = sameLord || (FRIENDS[lagnaLord]?.includes(karyaLord) && FRIENDS[karyaLord]?.includes(lagnaLord));
    const oneWayFriend = FRIENDS[lagnaLord]?.includes(karyaLord) || FRIENDS[karyaLord]?.includes(lagnaLord);

    if (sameLord) {
      score += 15;
      notesHi.push(`लग्नेश और कार्येश दोनों ${PLANET_META_HI[lagnaLord].name} हैं — प्रबल कार्यसिद्धि योग।`);
    } else if (mutualFriends) {
      score += 12;
      notesHi.push(`लग्नेश (${PLANET_META_HI[lagnaLord].name}) और कार्येश (${PLANET_META_HI[karyaLord].name}) परस्पर मित्र हैं।`);
    } else if (oneWayFriend) {
      score += 5;
      notesHi.push(`लग्नेश (${PLANET_META_HI[lagnaLord].name}) और कार्येश (${PLANET_META_HI[karyaLord].name}) में सामान्य मित्रता है।`);
    } else {
      score -= 5;
      notesHi.push(`लग्नेश (${PLANET_META_HI[lagnaLord].name}) और कार्येश (${PLANET_META_HI[karyaLord].name}) में तात्कालिक तालमेल की कमी है।`);
    }

    let verdictHi = 'मिश्रित / प्रयास से सफलता';
    if (score >= 70) verdictHi = 'शुभ / कार्य सिद्धि योग';
    else if (score < 45) verdictHi = 'विलंब / बाधा युक्त (सावधानी आवश्यक)';

    return {
      queryCategory,
      categoryLabelHi: cat.labelHi,
      prashnaLagna: { signNum: lagnaSignNum, signHi: SIGN_NAMES_HI[lagnaSignNum], lord: lagnaLord, lordHi: PLANET_META_HI[lagnaLord].name, modalityHi },
      prashnaMoon: { signNum: moonSignNum, signHi: SIGN_NAMES_HI[moonSignNum], houseFromLagna: moonHouse },
      karyaHouse: cat.house,
      karyaSignHi: SIGN_NAMES_HI[karyaSign],
      karyaLordHi: PLANET_META_HI[karyaLord].name,
      score: Math.max(0, Math.min(100, score)),
      verdictHi,
      notesHi
    };
  }

  /**
   * Compute 1-year Tajika Mudda Dasha (compressed Vimshottari over 365.25 days)
   */
  function computeMuddaDasha(varshaLagnaLord, targetYear, birthDateStr) {
    const startLord = VIMSHOTTARI_ORDER.includes(varshaLagnaLord) ? varshaLagnaLord : 'Su';
    const startIdx = VIMSHOTTARI_ORDER.indexOf(startLord);
    const mmdd = birthDateStr ? String(birthDateStr).slice(5, 10) : '01-01';
    const baseDate = new Date(`${targetYear}-${mmdd}T12:00:00Z`);
    let cursor = Number.isNaN(baseDate.getTime()) ? Date.UTC(targetYear, 0, 1, 12) : baseDate.getTime();
    const nowMs = Date.now();
    const yearMs = 365.25 * 86400000;
    const rows = [];
    for (let i = 0; i < 9; i++) {
      const code = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const days = (365.25 * VIMSHOTTARI_YEARS[code]) / 120;
      const endMs = cursor + (yearMs * VIMSHOTTARI_YEARS[code]) / 120;
      rows.push({
        lordCode: code,
        lordHi: PLANET_META_HI[code]?.name || code,
        days: days.toFixed(1),
        startStr: fmtDateShort(new Date(cursor).toISOString()),
        endStr: fmtDateShort(new Date(endMs).toISOString()),
        isActive: nowMs >= cursor && nowMs < endMs
      });
      cursor = endMs;
    }
    return rows;
  }

  /**
   * 2B. Prashna & Tajika Varshaphal Interactive Panel (renderPrashnaVarshaphalSection)
   */
  function renderPrashnaVarshaphalSection(varshaphalResult = null, chart = null, opts = {}) {
    const vpRoot = varshaphalResult || {};
    const vp = vpRoot.varshaphal || (vpRoot.munthaSignHi ? vpRoot : null);
    const targetYear = opts.targetYear || vpRoot.targetYear || uiLocalState.targetYear || new Date().getFullYear();
    const prashnaLagna = opts.prashnaLagna || uiLocalState.prashnaLagna || chart?.lagna?.signNum || 1;
    const prashnaMoon = opts.prashnaMoon || uiLocalState.prashnaMoon || chart?.planets?.Mo?.signNum || 2;
    const prashnaCat = opts.prashnaCat || uiLocalState.prashnaCat || 'general';
    const prashnaQuestion = opts.prashnaQuestion ?? uiLocalState.prashnaQuestion ?? '';

    const prashna = evaluatePrashnaLocal(Number(prashnaLagna), Number(prashnaMoon), prashnaCat);
    const birthDateStr = chart?.meta?.birthDate || vpRoot.birthDate || '';
    const muddaList = computeMuddaDasha(vp?.varshesha || vp?.varshaLagnaLord || 'Su', Number(targetYear), birthDateStr);

    const scoreTone = prashna.score >= 70 ? 'good' : (prashna.score < 45 ? 'bad' : 'mid');
    const cats = [
      { id: 'general', label: 'सामान्य प्रश्न' },
      { id: 'career', label: 'करियर / नौकरी / व्यवसाय' },
      { id: 'marriage', label: 'विवाह / संबंध' },
      { id: 'wealth', label: 'धन / आय / लाभ' },
      { id: 'property', label: 'भूमि / भवन / वाहन' },
      { id: 'children', label: 'संतान / शिक्षा' },
      { id: 'health', label: 'स्वास्थ्य / रोग' },
      { id: 'travel', label: 'यात्रा / विदेश' }
    ];
    const years = Array.from({ length: 7 }, (_, i) => new Date().getFullYear() - 1 + i);

    return `
      <section class="surface-card studio-panel pl-pv-panel" id="prashnaVarshaphalPanel">
        <div class="surface-head pl-panel-head">
          <div>
            <h2>☀️ ताजिक वर्षफल (मुंथा + मुद्दा दशा) एवं प्रश्न कुंडली</h2>
            <p>लक्ष्य वर्ष व प्रश्न लग्न/चन्द्र चुनकर तुरंत वार्षिक मुंथा व प्रश्न सिद्धि निर्णय प्राप्त करें</p>
          </div>
          <span class="pill-soon">Tajika + Prashna</span>
        </div>

        <div class="pl-pv-grid">
          <!-- LEFT: TAJIKA VARSHAPHAL + MUDDA DASHA -->
          <div class="pl-pv-col">
            <div class="pl-pv-controls">
              <label class="pl-inline-field">
                <span>लक्ष्य वर्ष:</span>
                <select id="varshaphalYearSelect" class="pl-compact-select">
                  ${years.map(y => `<option value="${y}" ${Number(targetYear) === y ? 'selected' : ''}>${y}</option>`).join('')}
                </select>
              </label>
              ${vpRoot.birthYearOffset != null ? `<span class="pill-soon">आयु: ${esc(vpRoot.birthYearOffset)} वर्ष</span>` : ''}
            </div>

            ${vp ? `
              <div class="pl-vp-kpis">
                <div class="pl-vp-kpi"><span>वर्ष लग्न</span><strong>${esc(vp.varshaLagnaSignHi || vp.varshaLagnaHi || '—')}</strong></div>
                <div class="pl-vp-kpi"><span>वर्षेश</span><strong>${esc(vp.varsheshaHi || vp.varsheshHi || '—')}</strong></div>
                <div class="pl-vp-kpi"><span>मुंथा</span><strong>${esc(vp.munthaSignHi || '—')} (भाव ${esc(vp.munthaHouseInVarsha || vp.munthaHouse || '—')})</strong></div>
                <div class="pl-vp-kpi"><span>दिनपति</span><strong>${esc(vp.dinaPatiHi || '—')} (${esc(vp.returnWeekdayHi || '')})</strong></div>
              </div>
              <div class="pl-vp-verdict ${vp.munthaShubh ? 'good' : 'warn'}">${esc(vp.munthaVerdictHi || vp.summaryHi || '')}</div>
            ` : '<div class="empty-state" style="padding:10px">वर्षफल डेटा लोड करने के लिए जन्म तारीख आवश्यक है।</div>'}

            <div class="pl-mudda-wrap">
              <div class="pl-mudda-title"><strong>⏳ मुद्दा दशा (${esc(targetYear)} वार्षिक क्रम)</strong></div>
              <div class="pl-mudda-grid">
                ${muddaList.map(m => `
                  <div class="pl-mudda-item ${m.isActive ? 'active' : ''}">
                    <strong>${esc(m.lordHi)}</strong>
                    <span>${esc(m.startStr)} – ${esc(m.endStr)}</span>
                    <small>${esc(m.days)} दिन</small>
                  </div>`).join('')}
              </div>
            </div>
          </div>

          <!-- RIGHT: INTERACTIVE PRASHNA EVALUATOR -->
          <div class="pl-pv-col">
            <div class="pl-pv-form">
              <label class="pl-inline-field">
                <span>प्रश्न लग्न:</span>
                <select id="pvPrashnaLagna" class="pl-compact-select">
                  ${Array.from({ length: 12 }, (_, i) => i + 1).map(s => `<option value="${s}" ${Number(prashnaLagna) === s ? 'selected' : ''}>${s}. ${SIGN_NAMES_HI[s]}</option>`).join('')}
                </select>
              </label>
              <label class="pl-inline-field">
                <span>प्रश्न चन्द्र:</span>
                <select id="pvPrashnaMoon" class="pl-compact-select">
                  ${Array.from({ length: 12 }, (_, i) => i + 1).map(s => `<option value="${s}" ${Number(prashnaMoon) === s ? 'selected' : ''}>${s}. ${SIGN_NAMES_HI[s]}</option>`).join('')}
                </select>
              </label>
              <label class="pl-inline-field">
                <span>विषय:</span>
                <select id="pvPrashnaCat" class="pl-compact-select">
                  ${cats.map(c => `<option value="${c.id}" ${prashnaCat === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
                </select>
              </label>
            </div>
            <div class="pl-pv-qrow">
              <input id="pvPrashnaQuestion" type="text" value="${esc(prashnaQuestion)}" placeholder="प्रश्न लिखें (जैसे: क्या नया कार्य या नौकरी परिवर्तन सफल होगा?)" class="pl-q-input">
              <button type="button" class="button button-primary small" id="prashnaEvalBtn">🔮 प्रश्न फल देखें</button>
            </div>

            <div class="pl-prashna-result">
              <div class="pl-prashna-head">
                <div>
                  <strong>${esc(prashna.categoryLabelHi)}</strong>
                  <span class="pl-prashna-meta">लग्न: ${esc(prashna.prashnaLagna.signHi)} (${esc(prashna.prashnaLagna.lordHi)}) · कार्य भाव: ${prashna.karyaHouse} (${esc(prashna.karyaSignHi)}, स्वामी ${esc(prashna.karyaLordHi)})</span>
                </div>
                <span class="pl-prashna-badge ${scoreTone}">${esc(prashna.verdictHi)} · ${prashna.score}/100</span>
              </div>
              <div class="pl-prashna-mod">लग्न प्रकृति: <strong>${esc(prashna.prashnaLagna.modalityHi)}</strong> · चन्द्रमा भाव ${prashna.prashnaMoon.houseFromLagna} (${esc(prashna.prashnaMoon.signHi)})</div>
              <ul class="pl-prashna-notes">
                ${prashna.notesHi.map(n => `<li>${esc(n)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </section>`;
  }

  /**
   * 2. 3-Year Timing Radar + Varshaphal & Prashna Section
   */
  function renderTimingRadarSection(radarData, varshaphalData) {
    const quarters = radarData?.quarters || [];
    const windows = Array.isArray(radarData)
      ? radarData
      : (radarData?.windows || radarData?.periods || radarData?.transits || []);
    const radarSummary = !Array.isArray(radarData) ? (radarData?.summary || radarData?.headline || '') : '';

    const items = quarters.length
      ? quarters.map(q => {
          const doms = q.activatedDomains || [];
          const hasStrong = doms.some(d => d.dashaAligned);
          const tone = hasStrong ? 'good' : (doms.length ? 'neutral' : 'mid');
          return {
            title: `${q.quarter} (${q.period})`,
            badge: doms.length ? `${doms.map(d => d.labelHi).slice(0, 2).join(' · ')}` : 'सामान्य गोचर',
            dateRange: (q.dashas || []).join(' / '),
            houses: q.doubleTransitKeyHouses || [],
            note: q.summaryHi,
            tone
          };
        })
      : windows.map(w => ({
          title: w.titleHi || w.title || w.periodLabel || 'समय खिड़की',
          badge: w.badgeHi || w.statusHi || (w.score != null ? `अंक ${w.score}` : 'सक्रिय'),
          dateRange: w.dateRange || (w.startDate ? `${w.startDate} से ${w.endDate || ''}` : ''),
          houses: [],
          note: w.noteHi || w.description || w.reason || '',
          tone: w.tone || w.sentiment || (w.score >= 70 ? 'good' : (w.score < 45 ? 'caution' : 'neutral'))
        }));

    return `
      <div class="pl-radar-stack">
        <section class="surface-card studio-panel">
          <div class="surface-head pl-panel-head">
            <div>
              <h2>📡 3-वर्षीय समय रडार (दशा + गुरु-शनि द्वि-गोचर संयोग)</h2>
              <p>${radarData?.lagnaSignHi ? `लग्न: ${esc(radarData.lagnaSignHi)} · ` : ''}आगामी 12 तिमाहियों (36 माह) की सक्रिय भाव व अवसर खिड़कियाँ</p>
            </div>
            <span class="pill-soon">${items.length} तिमाही</span>
          </div>
          ${radarSummary ? `<p style="font-size:12px;margin:8px 12px 0;line-height:1.5">${esc(radarSummary)}</p>` : ''}
          ${items.length ? `
            <div class="pl-radar-grid">
              ${items.map(it => `
                <div class="pl-radar-card tone-${esc(it.tone)}">
                  <div class="pl-radar-top">
                    <strong>${esc(it.title)}</strong>
                    <span class="pl-radar-badge">${esc(it.badge)}</span>
                  </div>
                  ${it.dateRange ? `<div class="pl-radar-dasha">दशा: ${esc(it.dateRange)}</div>` : ''}
                  ${it.houses.length ? `<div class="pl-radar-houses">सक्रिय भाव: ${it.houses.map(h => `<span>भा.${h}</span>`).join('')}</div>` : ''}
                  ${it.note ? `<div class="pl-radar-note">${esc(it.note)}</div>` : ''}
                </div>`).join('')}
            </div>` : '<div class="empty-state" style="padding:14px;font-size:12px">समय रडार के लिए गोचर व दशा डेटा लोड करें।</div>'}
        </section>

        ${renderPrashnaVarshaphalSection(varshaphalData)}
      </div>`;
  }

  /**
   * 3. Vivah Muhurta & Tri-Bala Shuddhi Section (preserved intact)
   */
  function renderVivahMuhurtaSection(shuddhiData, muhurtaWindows) {
    const sh = shuddhiData || null;
    const windows = Array.isArray(muhurtaWindows) ? muhurtaWindows : (muhurtaWindows?.windows || []);

    return `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-top:10px">
        <section class="surface-card studio-panel" style="padding:12px;background:var(--bg-card, #FFFDF9);border-color:var(--border-sandal, #E2D2B5);color:var(--ink-primary, #2C1E16)">
          <div class="surface-head" style="margin-bottom:8px">
            <div>
              <h3 style="color:var(--kumkum, #7A1E1E);margin:0">🪔 विवाह शुद्धि विचार (तारा, चन्द्र व गुरु बल)</h3>
              <p style="font-size:12px;color:var(--ink-muted, #6E5B4B);margin:2px 0 0">वर-कन्या की गोचर शुद्धि व दोष परीक्षण</p>
            </div>
            ${sh ? `<span class="pill-soon" style="font-size:11px;border-color:var(--border-sandal, #C48B28);${sh.isShuddha ? 'background:var(--shubh-bg, #EAF7EE);color:#1B5E20' : 'background:var(--varjit-bg, #FCEAEA);color:var(--kumkum, #7A1E1E)'}">${sh.isShuddha ? '✅ शुद्ध' : '⚠️ परिहार / जाँच'}</span>` : ''}
          </div>
          ${sh ? `
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;font-size:12px;margin-bottom:8px">
              <div style="padding:7px 9px;border:1px solid var(--border-sandal, #E2D2B5);border-radius:7px;background:var(--bg-card, #FFFDF9)">
                <div style="font-size:10.5px;color:var(--ink-muted, #6E5B4B)">तारा बल</div>
                <strong style="color:var(--ink-primary, #2C1E16)">${esc(sh.taraBalaHi || sh.taraBala || '—')}</strong>
              </div>
              <div style="padding:7px 9px;border:1px solid var(--border-sandal, #E2D2B5);border-radius:7px;background:var(--bg-card, #FFFDF9)">
                <div style="font-size:10.5px;color:var(--ink-muted, #6E5B4B)">चन्द्र बल</div>
                <strong style="color:var(--ink-primary, #2C1E16)">${esc(sh.chandraBalaHi || sh.chandraBala || '—')}</strong>
              </div>
              <div style="padding:7px 9px;border:1px solid var(--border-sandal, #E2D2B5);border-radius:7px;background:var(--bg-card, #FFFDF9)">
                <div style="font-size:10.5px;color:var(--ink-muted, #6E5B4B)">गुरु बल</div>
                <strong style="color:var(--ink-primary, #2C1E16)">${esc(sh.guruBalaHi || sh.guruBala || '—')}</strong>
              </div>
            </div>
            ${sh.notesHi || sh.summary ? `<p style="font-size:12px;line-height:1.5;margin:0;color:var(--ink-primary, #2C1E16)">${esc(sh.notesHi || sh.summary)}</p>` : ''}
            ${Array.isArray(sh.checks) && sh.checks.length ? `
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
                ${sh.checks.map(c => `<span class="pill-soon" style="font-size:11px;border-color:var(--border-sandal, #C48B28);background:${c.passed ? 'var(--shubh-bg, #EAF7EE)' : 'var(--varjit-bg, #FCEAEA)'};color:var(--ink-primary, #2C1E16)">${c.passed ? '✅' : '⚠️'} ${esc(c.labelHi || c.label)}</span>`).join('')}
              </div>` : ''}` : '<div class="empty-state" style="padding:14px;font-size:12px">विवाह शुद्धि विश्लेषण उपलब्ध नहीं है।</div>'}
        </section>

        <section class="surface-card studio-panel" style="padding:12px;background:var(--bg-card, #FFFDF9);border-color:var(--border-sandal, #E2D2B5);color:var(--ink-primary, #2C1E16)">
          <div class="surface-head" style="margin-bottom:8px">
            <div>
              <h3 style="color:var(--kumkum, #7A1E1E);margin:0">💍 शुभ विवाह मुहूर्त खिड़कियाँ</h3>
              <p style="font-size:12px;color:var(--ink-muted, #6E5B4B);margin:2px 0 0">तिथि, नक्षत्र, योग व शुद्ध लग्न सहित श्रेष्ठ मुहूर्त</p>
            </div>
          </div>
          ${windows.length ? `
            <div style="display:flex;flex-direction:column;gap:7px">
              ${windows.map(m => `
                <div style="padding:8px 10px;border:1px solid var(--border-sandal, #E2D2B5);border-radius:8px;font-size:12px;background:var(--bg-card, #FFFDF9)">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                    <strong style="color:var(--kumkum, #7A1E1E)">📅 ${esc(m.dateHi || m.date || '—')} ${m.weekdayHi ? `(${esc(m.weekdayHi)})` : ''}</strong>
                    <span class="pill-soon" style="font-size:10.5px;background:var(--shubh-bg, #EAF7EE);color:#1B5E20;border-color:var(--border-sandal, #C48B28)">${esc(m.qualityHi || m.grade || 'शुभ मुहूर्त')}</span>
                  </div>
                  <div style="margin-top:4px;color:var(--ink-muted, #6E5B4B);font-size:11.5px">
                    लग्न समय: <strong style="color:var(--ink-primary, #2C1E16)">${esc(m.timeWindow || m.lagnaWindow || '—')}</strong>
                    ${m.lagnaSignHi ? ` · लग्न: <strong style="color:var(--ink-primary, #2C1E16)">${esc(m.lagnaSignHi)}</strong>` : ''}
                  </div>
                  <div style="margin-top:3px;font-size:11.5px;color:var(--ink-primary, #2C1E16)">
                    ${[m.tithiHi && `तिथि: ${m.tithiHi}`, m.nakshatraHi && `नक्षत्र: ${m.nakshatraHi}`, m.yogaHi && `योग: ${m.yogaHi}`].filter(Boolean).join(' · ')}
                  </div>
                  ${m.noteHi ? `<div style="margin-top:3px;font-size:11.5px;color:var(--ink-muted, #6E5B4B)">${esc(m.noteHi)}</div>` : ''}
                </div>`).join('')}
            </div>` : '<div class="empty-state" style="padding:14px;font-size:12px">चयनित अवधि में कोई विवाह मुहूर्त खिड़की नहीं मिली।</div>'}
        </section>
      </div>`;
  }

  /**
   * Delegated event handlers for interactive worksheet controls
   */
  function bindDelegatedEvents() {
    if (global.__cockpitWorksheetEventsBound || typeof document === 'undefined') return;
    global.__cockpitWorksheetEventsBound = true;

    // Capture phase: clear selectedHouse BEFORE app.js's bubble-phase row listener re-renders
    document.addEventListener('click', (e) => {
      const targetEl = e.target && typeof e.target.closest === 'function' ? e.target : null;
      if (targetEl && targetEl.closest('[data-planet-row]')) {
        uiLocalState.selectedHouse = null;
      }
    }, true);

    document.addEventListener('click', async (e) => {
      const targetEl = e.target && typeof e.target.closest === 'function' ? e.target : null;
      if (!targetEl) return;

      // 1-12 Rotation pills sync with #cockpitRotateSelect in app.js
      const rotBtn = targetEl.closest('[data-rotate-house], [data-cockpit-rot-btn]');
      if (rotBtn) {
        const h = rotBtn.getAttribute('data-rotate-house') || rotBtn.getAttribute('data-cockpit-rot-btn');
        const sel = document.getElementById('cockpitRotateSelect') || document.getElementById('cockpitRotationSelect');
        if (sel && h) {
          sel.value = h;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }

      // PDF Quick Action
      if (targetEl.closest('[data-cockpit-pdf]')) {
        document.getElementById('exportPdfBtn')?.click();
        return;
      }

      // House 1-12 Inspection (SAV cell or House Pill)
      const houseBtn = targetEl.closest('[data-cockpit-house]');
      if (houseBtn) {
        const h = Number(houseBtn.getAttribute('data-cockpit-house'));
        uiLocalState.selectedHouse = uiLocalState.selectedHouse === h ? null : h;
        document.querySelectorAll('[data-cockpit-house]').forEach(el => {
          el.classList.toggle('active', Number(el.getAttribute('data-cockpit-house')) === uiLocalState.selectedHouse);
          el.classList.toggle('selected', Number(el.getAttribute('data-cockpit-house')) === uiLocalState.selectedHouse);
        });
        const activeTab = document.querySelector('[data-studio-tab].active');
        if (activeTab) activeTab.click();
        return;
      }

      // Prashna Evaluate button
      if (targetEl.closest('#prashnaEvalBtn')) {
        updatePrashnaPanelFromDom(false);
      }
    });

    document.addEventListener('change', async (e) => {
      const t = e.target;
      if (!t) return;
      if (t.id === 'pvPrashnaLagna' || t.id === 'pvPrashnaMoon' || t.id === 'pvPrashnaCat') {
        updatePrashnaPanelFromDom(false);
      } else if (t.id === 'varshaphalYearSelect') {
        updatePrashnaPanelFromDom(true);
      }
    });
  }

  async function updatePrashnaPanelFromDom(fetchYearFromIpc) {
    const panel = document.getElementById('prashnaVarshaphalPanel');
    if (!panel) return;
    const lagnaEl = document.getElementById('pvPrashnaLagna');
    const moonEl = document.getElementById('pvPrashnaMoon');
    const catEl = document.getElementById('pvPrashnaCat');
    const qEl = document.getElementById('pvPrashnaQuestion');
    const yearEl = document.getElementById('varshaphalYearSelect');

    if (lagnaEl) uiLocalState.prashnaLagna = Number(lagnaEl.value || 1);
    if (moonEl) uiLocalState.prashnaMoon = Number(moonEl.value || 2);
    if (catEl) uiLocalState.prashnaCat = catEl.value || 'general';
    if (qEl) uiLocalState.prashnaQuestion = qEl.value || '';
    if (yearEl) uiLocalState.targetYear = Number(yearEl.value || new Date().getFullYear());

    const shell = document.querySelector('.pl-worksheet-shell');
    const chartId = shell?.dataset.chartId || '';
    let vpData = null;

    if (fetchYearFromIpc && chartId && global.astroAPI?.getTimingRadar) {
      try {
        const res = await global.astroAPI.getTimingRadar({ chartId, year: uiLocalState.targetYear });
        vpData = res?.varshaphal || null;
        uiLocalState.prashnaCacheByChart[chartId] = vpData;
      } catch (_) {}
    } else if (chartId && uiLocalState.prashnaCacheByChart[chartId]) {
      vpData = uiLocalState.prashnaCacheByChart[chartId];
    }

    const tmp = document.createElement('div');
    tmp.innerHTML = renderPrashnaVarshaphalSection(vpData, null, {
      targetYear: uiLocalState.targetYear,
      prashnaLagna: uiLocalState.prashnaLagna,
      prashnaMoon: uiLocalState.prashnaMoon,
      prashnaCat: uiLocalState.prashnaCat,
      prashnaQuestion: uiLocalState.prashnaQuestion
    });
    const newPanel = tmp.firstElementChild;
    if (newPanel) panel.replaceWith(newPanel);
  }

  bindDelegatedEvents();

  global.CockpitViews = {
    renderParasharaCockpitV2,
    renderTimingRadarSection,
    renderPrashnaVarshaphalSection,
    renderVivahMuhurtaSection,
    renderSouthIndianSvg,
    fallbackNorthIndianSvg,
    renderChartSvg,
    buildCockpitHouseData,
    getActiveThreeLevelDasha
  };
})(window);
