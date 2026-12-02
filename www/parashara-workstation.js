'use strict';

/**
 * Astro Ankit Jyotish — Parashara's Light 9.2 Desktop Workstation Framework
 * 6-panel single-screen high-density consultation worksheet (zero wasted space).
 * Attached to window.ParasharaWorkstation
 */
(function attachParasharaWorkstation(global) {
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_10 = ['Asc', 'Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  const PLANET_META = {
    Asc: { nameHi: 'लग्न',  shortHi: 'ल',  nameEn: 'Asc', color: '#7A1E1E' },
    Su:  { nameHi: 'सूर्य',  shortHi: 'सू', nameEn: 'Sun', color: '#C2410C' },
    Mo:  { nameHi: 'चन्द्र', shortHi: 'चं', nameEn: 'Mon', color: '#1D4ED8' },
    Ma:  { nameHi: 'मंगल',  shortHi: 'मं', nameEn: 'Mar', color: '#B91C1C' },
    Me:  { nameHi: 'बुध',   shortHi: 'बु', nameEn: 'Mer', color: '#15803D' },
    Ju:  { nameHi: 'गुरु',  shortHi: 'गु', nameEn: 'Jup', color: '#B45309' },
    Ve:  { nameHi: 'शुक्र',  shortHi: 'शु', nameEn: 'Ven', color: '#86198F' },
    Sa:  { nameHi: 'शनि',   shortHi: 'श',  nameEn: 'Sat', color: '#334155' },
    Ra:  { nameHi: 'राहु',  shortHi: 'रा', nameEn: 'Rah', color: '#5B21B6' },
    Ke:  { nameHi: 'केतु',  shortHi: 'के', nameEn: 'Ket', color: '#78350F' }
  };

  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const SIGN_SHORT_HI = [
    '', 'मेष', 'वृष', 'मिथु', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चि', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = {
    Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17
  };

  const VARGA_OPTIONS = [
    { id: 'D9_D10', label: 'D9 + D10 (द्वि-वर्ग)' },
    { id: 'D2',  label: 'D2 होरा (धन)' },
    { id: 'D3',  label: 'D3 द्रेष्काण (पराक्रम)' },
    { id: 'D4',  label: 'D4 चतुर्थांश (भूमि/सुख)' },
    { id: 'D7',  label: 'D7 सप्तांश (संतान)' },
    { id: 'D9',  label: 'D9 नवमांश (विवाह/धर्म)' },
    { id: 'D10', label: 'D10 दशमांश (करियर)' },
    { id: 'D12', label: 'D12 द्वादशांश (माता-पिता)' },
    { id: 'D16', label: 'D16 षोडशांश (वाहन)' },
    { id: 'D20', label: 'D20 विंशांश (उपासना)' },
    { id: 'D24', label: 'D24 चतुर्विंशांश (विद्या)' },
    { id: 'D27', label: 'D27 भांश (बल)' },
    { id: 'D30', label: 'D30 त्रिशांश (अरिष्ट)' },
    { id: 'D40', label: 'D40 खवेदांश (शुभाशुभ)' },
    { id: 'D45', label: 'D45 अक्षवेदांश (चरित्र)' },
    { id: 'D60', label: 'D60 षष्ट्यंश (सूक्ष्म कर्म)' }
  ];

  const DIGNITY_LABEL_HI = {
    exalted: 'उच्च',
    mooltrikona: 'मूलत्रिकोण',
    own: 'स्वगृही',
    great_friend: 'अतिमित्र',
    friend: 'मित्र',
    neutral: 'सम',
    enemy: 'शत्रु',
    great_enemy: 'अतिशत्रु',
    debilitated: 'नीच'
  };

  const SHADBALA_MIN_RUPAS = {
    Su: 6.5, Mo: 6.0, Ma: 5.0, Me: 7.0, Ju: 6.5, Ve: 5.5, Sa: 5.0
  };

  const uiState = {
    vargaMode: 'D9_D10',
    balaMode: 'shadbala', // 'shadbala' | 'bhavbala'
    mdOffset: 0,
    expandedMdIdx: null,
    expandedAdKey: null
  };

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function norm360(deg) {
    const x = Number(deg) % 360;
    return x < 0 ? x + 360 : x;
  }

  function shortDeg(dms) {
    const s = String(dms || '').trim();
    if (!s) return '';
    return s.slice(0, 5).replace('°', ':');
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
        year: '2-digit'
      }).format(dt);
    } catch (_) {
      return String(isoStr).slice(0, 10);
    }
  }

  function fmtBirthDate(dateStr) {
    if (!dateStr) return '—';
    try {
      const parts = String(dateStr).split('-');
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
      return String(dateStr);
    } catch (_) {
      return String(dateStr);
    }
  }

  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('pw-workstation-styles')) return;
    const style = document.createElement('style');
    style.id = 'pw-workstation-styles';
    style.textContent = `
      .pw-root {
        display: flex;
        flex-direction: column;
        gap: 6px;
        height: 100%;
        flex: 1;
        min-height: 0;
        overflow: hidden;
        font-family: inherit;
        color: var(--ink-primary, #2c1e16);
      }
      .pw-vital-strip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 4px 10px;
        padding: 4px 10px;
        min-height: 30px;
        flex: 0 0 auto;
        background: linear-gradient(135deg, #fffaf0 0%, #fef3c7 100%);
        border: 1px solid #d97706;
        border-radius: 8px;
        box-shadow: 0 1px 2px rgba(120, 53, 15, 0.06);
      }
      .pw-vital-identity {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        font-size: 12px;
      }
      .pw-client-name {
        font-size: 13px;
        font-weight: 700;
        color: #7c2d12;
      }
      .pw-birth-meta {
        color: #57534e;
        font-size: 11px;
      }
      .pw-vital-badges {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
      }
      .pw-pill {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 1.5px 6px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 600;
        line-height: 1.25;
        border: 1px solid transparent;
        white-space: nowrap;
      }
      .pw-pill-info { background: #fef3c7; border-color: #f59e0b; color: #78350f; }
      .pw-pill-dasha { background: #eff6ff; border-color: #3b82f6; color: #1e3a8a; }
      .pw-pill-ok { background: #ecfdf5; border-color: #10b981; color: #065f46; }
      .pw-pill-warn { background: #fffbeb; border-color: #f59e0b; color: #92400e; }
      .pw-pill-danger { background: #fef2f2; border-color: #ef4444; color: #991b1b; }
      .pw-pill-yoga { background: #f5f3ff; border-color: #8b5cf6; color: #4c1d95; }

      .pw-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-template-rows: repeat(2, minmax(0, 1fr));
        gap: 8px;
        align-items: stretch;
      }
      @media (max-width: 1179px) {
        .pw-root, .pw-grid, .pw-panel, .pw-panel-body, .pw-chart-box { height: auto !important; max-height: none !important; overflow: visible !important; }
        .pw-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: auto; }
      }
      @media (max-width: 780px) {
        .pw-grid { grid-template-columns: 1fr; }
      }
      .pw-panel {
        background: var(--surface-card, #fffdf8);
        border: 1px solid var(--border-subtle, #e2d5be);
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
        overflow: hidden;
        box-shadow: 0 1px 2px rgba(44, 30, 22, 0.05);
      }
      .pw-panel-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 3px 8px;
        flex: 0 0 auto;
        background: linear-gradient(90deg, #7c2d12 0%, #9a3412 100%);
        color: #fffbeb;
        font-size: 11.5px;
        font-weight: 700;
        letter-spacing: 0.01em;
      }
      .pw-panel-head-sub {
        font-weight: 500;
        font-size: 10.5px;
        opacity: 0.92;
      }
      .pw-panel-controls {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .pw-select, .pw-mini-btn {
        font-size: 10.5px;
        padding: 1px 5px;
        border-radius: 4px;
        border: 1px solid rgba(255, 251, 235, 0.45);
        background: rgba(255, 255, 255, 0.14);
        color: #fffbeb;
        cursor: pointer;
        line-height: 1.25;
      }
      .pw-select option {
        color: #1c1917;
        background: #fffdf8;
      }
      .pw-mini-btn:hover, .pw-mini-btn.active {
        background: #fffbeb;
        color: #7c2d12;
        font-weight: 700;
      }
      .pw-panel-body {
        padding: 4px 6px;
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
        overflow-y: auto;
      }
      .pw-chart-box {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 1;
        min-height: 0;
        overflow: hidden;
      }
      .pw-chart-box svg {
        width: 100%;
        max-height: 100%;
        height: auto;
        display: block;
      }
      .pw-dual-varga {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        align-items: stretch;
        flex: 1;
        min-height: 0;
        overflow: hidden;
      }
      .pw-varga-cell {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        min-height: 0;
        overflow: hidden;
      }
      .pw-varga-cap {
        font-size: 10.5px;
        font-weight: 700;
        color: #7c2d12;
        line-height: 1.1;
        flex: 0 0 auto;
      }
      .pw-varga-cell svg {
        width: 100%;
        max-height: calc(100% - 14px);
        height: auto;
        display: block;
      }

      /* Panel 3: Ultra-crisp 10-row Planet Table */
      .pw-table-wrap {
        overflow: auto;
        flex: 1;
        min-height: 0;
      }
      .pw-planet-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 10.5px;
        line-height: 1.2;
      }
      .pw-planet-table th {
        background: #f5ebd6;
        color: #57240d;
        font-weight: 700;
        text-align: left;
        padding: 2px 4px;
        border-bottom: 1px solid #d6c3a3;
        white-space: nowrap;
        position: sticky;
        top: 0;
        z-index: 1;
      }
      .pw-planet-table td {
        padding: 1.5px 4px;
        border-bottom: 1px solid #efe6d5;
        white-space: nowrap;
      }
      .pw-planet-table tr:nth-child(even) td {
        background: rgba(250, 244, 227, 0.45);
      }
      .pw-dig-pill {
        display: inline-block;
        padding: 0.5px 4px;
        border-radius: 3px;
        font-size: 9.5px;
        font-weight: 600;
      }
      .pw-dig-strong { background: #dcfce7; color: #166534; }
      .pw-dig-good { background: #e0f2fe; color: #075985; }
      .pw-dig-neutral { background: #f3f4f6; color: #374151; }
      .pw-dig-mild-weak { background: #fef3c7; color: #92400e; }
      .pw-dig-weak { background: #fee2e2; color: #991b1b; }

      /* Panel 4: Dasha MD -> AD -> PD */
      .pw-dasha-list {
        overflow-y: auto;
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding-right: 2px;
      }
      .pw-dasha-md-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 2px 5px;
        border-radius: 4px;
        background: #faf4e3;
        border: 1px solid #e5d6b8;
        font-size: 11px;
        cursor: pointer;
        user-select: none;
      }
      .pw-dasha-md-row.is-current {
        background: #fef3c7;
        border-color: #d97706;
        font-weight: 700;
      }
      .pw-dasha-md-row.is-focused {
        outline: 1.5px solid #9a3412;
      }
      .pw-dasha-ad-wrap {
        margin-left: 8px;
        padding-left: 5px;
        border-left: 2px solid #d97706;
        display: flex;
        flex-direction: column;
        gap: 1.5px;
      }
      .pw-dasha-ad-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.5px 5px;
        border-radius: 3px;
        background: #fff;
        border: 1px solid #ede4d3;
        font-size: 10.5px;
        cursor: pointer;
      }
      .pw-dasha-ad-row.is-current {
        background: #eff6ff;
        border-color: #3b82f6;
        font-weight: 700;
      }
      .pw-dasha-pd-wrap {
        margin-left: 8px;
        padding-left: 5px;
        border-left: 1.5px dashed #3b82f6;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 2px;
        padding-top: 1px;
        padding-bottom: 1px;
      }
      .pw-dasha-pd-chip {
        padding: 1px 3px;
        border-radius: 3px;
        background: #f8fafc;
        border: 1px solid #cbd5e1;
        font-size: 9.5px;
        text-align: center;
      }
      .pw-dasha-pd-chip.is-current {
        background: #dbeafe;
        border-color: #2563eb;
        color: #1e3a8a;
        font-weight: 700;
      }

      /* Panel 5: Shadbala / Bhavbala Bars */
      .pw-bala-list {
        display: flex;
        flex-direction: column;
        gap: 3.5px;
        overflow-y: auto;
        flex: 1;
        min-height: 0;
      }
      .pw-bala-row {
        display: grid;
        grid-template-columns: 42px 1fr 50px 42px;
        align-items: center;
        gap: 5px;
        font-size: 10.5px;
      }
      .pw-bala-row.is-bhava {
        grid-template-columns: 46px 1fr 44px 40px;
        gap: 4px;
        font-size: 10px;
      }
      .pw-bala-track {
        height: 8px;
        background: #f1e9d8;
        border-radius: 999px;
        overflow: hidden;
        position: relative;
      }
      .pw-bala-fill {
        height: 100%;
        border-radius: 999px;
        transition: width 0.2s ease;
      }
      .pw-bala-fill.strong { background: linear-gradient(90deg, #16a34a, #22c55e); }
      .pw-bala-fill.moderate { background: linear-gradient(90deg, #d97706, #f59e0b); }
      .pw-bala-fill.weak { background: linear-gradient(90deg, #dc2626, #f87171); }
      .pw-bala-badge {
        font-size: 9.5px;
        font-weight: 700;
        text-align: center;
        padding: 1px 3px;
        border-radius: 3px;
      }
      .pw-bala-badge.strong { background: #dcfce7; color: #166534; }
      .pw-bala-badge.moderate { background: #fef3c7; color: #92400e; }
      .pw-bala-badge.weak { background: #fee2e2; color: #991b1b; }

      /* Panel 6: Live Gochar + Mini Dial + Bhava Siddhi */
      .pw-gochar-box {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 4px;
        flex: 1;
        min-height: 0;
      }
      .pw-gochar-mini-embed {
        flex: 1;
        min-height: 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .pw-gochar-mini-embed .rotary-dial-card {
        padding: 4px 6px;
        gap: 2px;
      }
      .pw-gochar-mini-embed .rotary-dial-svg {
        max-width: 112px;
      }
      .pw-gochar-summary {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 3px;
        font-size: 10.5px;
      }
      .pw-gochar-item {
        padding: 3px 5px;
        background: #faf4e3;
        border: 1px solid #e6d7b9;
        border-radius: 4px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .pw-bhava-mini {
        padding: 3px 6px;
        border-radius: 5px;
        background: #fffbeb;
        border: 1px solid #f59e0b;
        font-size: 10.5px;
        color: #78350f;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .pw-quick-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        padding-top: 3px;
        border-top: 1px dashed #e2d5be;
        flex: 0 0 auto;
      }
      .pw-action-btn {
        flex: 1;
        min-width: 100px;
        padding: 3px 6px;
        border-radius: 5px;
        border: 1px solid #9a3412;
        background: #fff7ed;
        color: #7c2d12;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
      }
      .pw-action-btn.primary {
        background: #9a3412;
        color: #fffbeb;
      }
      .pw-action-btn:hover {
        filter: brightness(0.96);
      }
    `;
    document.head.appendChild(style);
  }

  function renderNorthIndianSvgFallback(houseData, showDegrees = true) {
    if (!Array.isArray(houseData) || houseData.length !== 12) {
      return '<div class="pw-varga-missing" style="padding:18px;text-align:center;color:#7A1E1E;font-size:12.5px;border:1px dashed #C48B28;border-radius:8px;background:#FFFDF9;">वर्ग डेटा उपलब्ध नहीं है — कृपया पुनर्गणना करें।</div>';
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
      signSvg += `<text x="${sx}" y="${sy}" fill="#7c2d12" font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(h.signNum)}</text>`;
      const items = h.items || [];
      if (!items.length) continue;

      const [cx, cy] = planetCenters[h.house];
      const isTopBotTri = [2, 6, 8, 12].includes(h.house);
      const isSideTri = [3, 5, 9, 11].includes(h.house);

      if ((isTopBotTri && items.length >= 2) || (!isSideTri && items.length >= 4)) {
        const cols = 2;
        const rows = Math.ceil(items.length / cols);
        const colGap = showDegrees ? 62 : 42;
        const rowGap = rows > 2 ? 15 : 18;
        const startY = cy - ((rows - 1) * rowGap) / 2;
        items.forEach((it, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const rowItems = Math.min(cols, items.length - r * cols);
          const x = rowItems === 1 ? cx : cx + (c === 0 ? -colGap / 2 : colGap / 2);
          const y = startY + r * rowGap;
          const color = PLANET_META[it.code]?.color || '#2c1e16';
          const flags = `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}`;
          const flagText = flags ? `<tspan font-size="9.5">(${flags})</tspan>` : '';
          const degText = showDegrees && it.deg ? ` <tspan font-size="9.5" fill="#57534e">${esc(it.deg)}</tspan>` : '';
          planetSvg += `<text x="${x}" y="${y}" fill="${color}" font-size="12.5" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${flagText}${degText}</text>`;
        });
      } else {
        const lineH = items.length >= 4 ? 15 : (isSideTri ? 17 : 19);
        const startY = cy - ((items.length - 1) * lineH) / 2;
        items.forEach((it, idx) => {
          const y = startY + idx * lineH;
          const color = PLANET_META[it.code]?.color || '#2c1e16';
          const flags = `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}`;
          const flagText = flags ? `<tspan font-size="9.5">(${flags})</tspan>` : '';
          const degText = showDegrees && it.deg ? ` <tspan font-size="9.5" fill="#57534e">${esc(it.deg)}</tspan>` : '';
          planetSvg += `<text x="${cx}" y="${y}" fill="${color}" font-size="12.5" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${flagText}${degText}</text>`;
        });
      }
    }

    return `
      <svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="North Indian Chart">
        <rect x="3" y="3" width="454" height="354" rx="3" fill="#faf4e3" stroke="#9a3412" stroke-width="2"/>
        <rect x="7" y="7" width="446" height="346" fill="none" stroke="#c2410c" stroke-width="1"/>
        <line x1="7" y1="7" x2="453" y2="353" stroke="#b45309" stroke-width="1.2"/>
        <line x1="453" y1="7" x2="7" y2="353" stroke="#b45309" stroke-width="1.2"/>
        <polygon points="230,7 453,180 230,353 7,180" fill="none" stroke="#b45309" stroke-width="1.3"/>
        ${signSvg}
        ${planetSvg}
      </svg>
    `;
  }

  function buildD1Houses(chart) {
    const ascSign = chart?.lagna?.signNum || 1;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    houses[0].items.push({
      code: 'Asc',
      label: PLANET_META.Asc.shortHi,
      deg: shortDeg(chart?.lagna?.dms),
      retro: false,
      combust: false
    });
    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      if (!p) continue;
      const hIdx = (p.signNum - ascSign + 12) % 12;
      houses[hIdx].items.push({
        code,
        label: p.shortHi || PLANET_META[code].shortHi,
        deg: shortDeg(p.dms),
        retro: !!p.retrograde,
        combust: !!p.combust
      });
    }
    return houses;
  }

  function buildVargaHouses(chart, vargaCode) {
    if (vargaCode === 'D1') return buildD1Houses(chart);
    const v = chart?.vargas?.[vargaCode];
    if (!v || !v.planets || !Number.isFinite(Number(v.lagnaSignNum))) return null;
    const lagnaSign = v.lagnaSignNum || 1;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    houses[0].items.push({ code: 'Asc', label: PLANET_META.Asc.shortHi, deg: '', retro: false, combust: false });
    for (const code of PLANET_CODES_9) {
      const vp = v.planets?.[code];
      const p = chart?.planets?.[code];
      if (!vp) continue;
      const hIdx = (vp.signNum - lagnaSign + 12) % 12;
      houses[hIdx].items.push({
        code,
        label: p?.shortHi || PLANET_META[code].shortHi,
        deg: '',
        retro: !!p?.retrograde,
        combust: !!p?.combust
      });
    }
    return houses;
  }

  function calcPratyantardashasLocal(adLord, adRawStartUtc, adEndUtc, birthUtcIso) {
    const startMs = Date.parse(adRawStartUtc);
    const endMs = Date.parse(adEndUtc);
    const birthMs = Date.parse(birthUtcIso || adRawStartUtc);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return [];
    const totalMs = endMs - startMs;
    const startIdx = VIMSHOTTARI_ORDER.indexOf(adLord);
    if (startIdx < 0) return [];
    const list = [];
    let cursor = startMs;
    for (let i = 0; i < 9; i++) {
      const pLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const dur = (totalMs * VIMSHOTTARI_YEARS[pLord]) / 120;
      const pEnd = cursor + dur;
      if (pEnd > birthMs) {
        list.push({
          lordCode: pLord,
          lordHi: PLANET_META[pLord]?.nameHi || pLord,
          lordShortHi: PLANET_META[pLord]?.shortHi || pLord,
          startUtc: new Date(Math.max(cursor, birthMs)).toISOString(),
          endUtc: new Date(pEnd).toISOString()
        });
      }
      cursor = pEnd;
    }
    return list;
  }

  function resolveCurrentDasha(chart, nowMs) {
    const mds = chart?.vimshottari?.mahadashas || [];
    const birthUtc = chart?.meta?.utcIso || mds[0]?.startUtc;
    let curMdIdx = mds.findIndex((m) => nowMs >= Date.parse(m.startUtc) && nowMs <= Date.parse(m.endUtc));
    if (curMdIdx < 0 && mds.length) curMdIdx = 0;
    const md = mds[curMdIdx] || null;
    const ads = md?.antardashas || [];
    let curAdIdx = ads.findIndex((a) => nowMs >= Date.parse(a.startUtc) && nowMs <= Date.parse(a.endUtc));
    if (curAdIdx < 0 && ads.length) curAdIdx = 0;
    const ad = ads[curAdIdx] || null;
    const pds = ad ? calcPratyantardashasLocal(ad.lordCode, ad.rawStartUtc || ad.startUtc, ad.endUtc, birthUtc) : [];
    const pd = pds.find((p) => nowMs >= Date.parse(p.startUtc) && nowMs <= Date.parse(p.endUtc)) || pds[0] || null;
    return { mds, curMdIdx, md, curAdIdx, ad, pd, birthUtc };
  }

  function detectDoshaStatus(chart, opts) {
    // 1. Mangal Dosha
    const maHouse = chart?.planets?.Ma?.houseNumber;
    const moSign = chart?.planets?.Mo?.signNum;
    const maSign = chart?.planets?.Ma?.signNum;
    const maFromMoon = (maSign && moSign) ? ((maSign - moSign + 12) % 12) + 1 : null;
    const manglikHouses = [1, 2, 4, 7, 8, 12];
    const isManglikLagna = manglikHouses.includes(maHouse);
    const isManglikMoon = manglikHouses.includes(maFromMoon);
    const manglikActive = !!(chart?.manglik?.isManglik ?? (isManglikLagna || isManglikMoon));
    const manglikLabel = manglikActive
      ? (chart?.manglik?.cancellations?.length ? 'मांगलिक (दोष-भंग)' : `मांगलिक (H${maHouse || '?'})`)
      : 'अमांगलिक';
    const manglikClass = manglikActive
      ? (chart?.manglik?.cancellations?.length ? 'pw-pill-warn' : 'pw-pill-danger')
      : 'pw-pill-ok';

    // 2. Kaal Sarp Dosha
    let kaalSarpActive = false;
    const raLon = chart?.planets?.Ra?.longitudeDeg;
    const keLon = chart?.planets?.Ke?.longitudeDeg;
    if (Number.isFinite(raLon) && Number.isFinite(keLon)) {
      const arcRaToKe = norm360(keLon - raLon);
      const inRaKe = PLANET_CODES_7.every((c) => {
        const lon = chart?.planets?.[c]?.longitudeDeg;
        return Number.isFinite(lon) && norm360(lon - raLon) <= arcRaToKe;
      });
      const inKeRa = PLANET_CODES_7.every((c) => {
        const lon = chart?.planets?.[c]?.longitudeDeg;
        return Number.isFinite(lon) && norm360(lon - raLon) >= arcRaToKe;
      });
      kaalSarpActive = inRaKe || inKeRa;
    }
    const kaalSarpLabel = kaalSarpActive ? 'कालसर्प योग सक्रिय' : 'कालसर्प नहीं';
    const kaalSarpClass = kaalSarpActive ? 'pw-pill-danger' : 'pw-pill-ok';

    // 3. Sade Sati (from opts.gochar or Saturn transit sign vs Moon)
    let sadeSatiLabel = 'साढ़ेसाती: सामान्य';
    let sadeSatiClass = 'pw-pill-ok';
    const gocharSade = opts?.gochar?.sadeSati || opts?.timingRadar?.sadeSati;
    if (gocharSade && typeof gocharSade === 'object') {
      if (gocharSade.sadeSatiActive) {
        sadeSatiLabel = gocharSade.sadeSatiHi || 'साढ़ेसाती / ढैय्या सक्रिय';
        sadeSatiClass = 'pw-pill-warn';
      } else {
        sadeSatiLabel = 'साढ़ेसाती नहीं';
      }
    } else if (opts?.gochar?.planets?.Sa?.signNum && moSign) {
      const dist = ((opts.gochar.planets.Sa.signNum - moSign + 12) % 12) + 1;
      if ([12, 1, 2].includes(dist)) {
        sadeSatiLabel = `साढ़ेसाती (${dist === 12 ? 'उदय' : dist === 1 ? 'शिखर' : 'अस्त'})`;
        sadeSatiClass = 'pw-pill-warn';
      } else if (dist === 4 || dist === 8) {
        sadeSatiLabel = `शनि ढैय्या (H${dist})`;
        sadeSatiClass = 'pw-pill-warn';
      } else {
        sadeSatiLabel = 'साढ़ेसाती नहीं';
      }
    }

    // 4. Top 2 Active Yogas
    const rawYogas = Array.isArray(chart?.yogas) ? chart.yogas : [];
    const activeYogas = rawYogas
      .filter((y) => y && y.type !== 'dosha' && y.isActive !== false && y.active !== false)
      .slice(0, 2);

    return {
      manglikLabel, manglikClass,
      kaalSarpLabel, kaalSarpClass,
      sadeSatiLabel, sadeSatiClass,
      activeYogas
    };
  }

  function dignityBadge(dignity) {
    const code = typeof dignity === 'string' ? dignity : (dignity?.code || 'neutral');
    const label = dignity?.labelHi || DIGNITY_LABEL_HI[code] || 'सम';
    let cls = 'pw-dig-neutral';
    if (code === 'exalted' || code === 'mooltrikona' || code === 'own') cls = 'pw-dig-strong';
    else if (code === 'great_friend' || code === 'friend') cls = 'pw-dig-good';
    else if (code === 'enemy') cls = 'pw-dig-mild-weak';
    else if (code === 'debilitated' || code === 'great_enemy') cls = 'pw-dig-weak';
    return `<span class="pw-dig-pill ${cls}">${esc(label)}</span>`;
  }

  function renderPanel1D1(chart, svgFn) {
    const d1Houses = buildD1Houses(chart);
    return `
      <section class="pw-panel" data-pw-panel="d1">
        <header class="pw-panel-head">
          <span>1. लग्न कुंडली (D1)</span>
          <span class="pw-panel-head-sub">${esc(chart?.lagna?.signHi || '')} लग्न · ${esc(shortDeg(chart?.lagna?.dms))}</span>
        </header>
        <div class="pw-panel-body">
          <div class="pw-chart-box">
            ${svgFn(d1Houses, true)}
          </div>
        </div>
      </section>
    `;
  }

  function renderPanel2Varga(chart, svgFn) {
    const mode = uiState.vargaMode || 'D9_D10';
    const optionsHtml = VARGA_OPTIONS.map((opt) =>
      `<option value="${esc(opt.id)}" ${opt.id === mode ? 'selected' : ''}>${esc(opt.label)}</option>`
    ).join('');

    let bodyContent = '';
    const missingVargaHtml = (code) => `<div class="pw-varga-missing" style="padding:14px;text-align:center;color:#7A1E1E;font-size:12px;border:1px dashed #C48B28;border-radius:8px;background:#FFFDF9;"><strong>${esc(code)} डेटा उपलब्ध नहीं</strong><br><span>D1 को ${esc(code)} के रूप में नहीं दिखाया गया है।</span></div>`;
    if (mode === 'D9_D10') {
      const d9Houses = buildVargaHouses(chart, 'D9');
      const d10Houses = buildVargaHouses(chart, 'D10');
      const d9Sign = d9Houses ? (SIGN_NAMES_HI[chart?.vargas?.D9?.lagnaSignNum || 1] || '') : 'अनुपलब्ध';
      const d10Sign = d10Houses ? (SIGN_NAMES_HI[chart?.vargas?.D10?.lagnaSignNum || 1] || '') : 'अनुपलब्ध';
      bodyContent = `
        <div class="pw-dual-varga">
          <div class="pw-varga-cell">
            <div class="pw-varga-cap">नवमांश (D9 · ${esc(d9Sign)})</div>
            ${d9Houses ? svgFn(d9Houses, false) : missingVargaHtml('D9')}
          </div>
          <div class="pw-varga-cell">
            <div class="pw-varga-cap">दशांश (D10 · ${esc(d10Sign)})</div>
            ${d10Houses ? svgFn(d10Houses, false) : missingVargaHtml('D10')}
          </div>
        </div>
      `;
    } else {
      const vHouses = buildVargaHouses(chart, mode);
      const vSign = vHouses ? (SIGN_NAMES_HI[chart?.vargas?.[mode]?.lagnaSignNum || 1] || '') : 'अनुपलब्ध';
      bodyContent = `
        <div class="pw-chart-box" style="flex-direction:column;gap:2px;">
          <div class="pw-varga-cap">${esc(mode)} · ${esc(vSign)}</div>
          ${vHouses ? svgFn(vHouses, false) : missingVargaHtml(mode)}
        </div>
      `;
    }

    return `
      <section class="pw-panel" data-pw-panel="varga">
        <header class="pw-panel-head">
          <span>2. नवमांश (D9) व दशांश (D10)</span>
          <div class="pw-panel-controls">
            <select class="pw-select" data-pw-varga-select aria-label="Varga Switcher">
              ${optionsHtml}
            </select>
          </div>
        </header>
        <div class="pw-panel-body">
          ${bodyContent}
        </div>
      </section>
    `;
  }

  function renderPanel3Planets(chart) {
    const rows = PLANET_CODES_10.map((code) => {
      const isAsc = code === 'Asc';
      const p = isAsc ? chart?.lagna : chart?.planets?.[code];
      if (!p) return '';
      const meta = PLANET_META[code];
      const retroFlag = !isAsc && p.retrograde && code !== 'Ra' && code !== 'Ke' ? ' (व)' : '';
      const combustFlag = !isAsc && p.combust ? ' (अ)' : '';
      const rashi = SIGN_SHORT_HI[p.signNum] || p.signHi || '—';
      const deg = shortDeg(p.dms) || '—';
      const nak = p.nakshatraHi ? `${p.nakshatraHi}-${p.pada || 1}` : '—';
      const bhava = isAsc ? '1' : String(p.houseNumber || '—');
      const avastha = isAsc
        ? '<span class="pw-dig-pill pw-dig-good">लग्नेश</span>'
        : `${dignityBadge(p.dignity)}${p.avasthaHi ? ` <span style="font-size:9.5px;color:#57534e">${esc(p.avasthaHi)}</span>` : ''}`;

      return `
        <tr>
          <td><strong style="color:${meta.color}">${esc(meta.nameHi)}</strong><span style="color:#991b1b;font-size:10px">${retroFlag}${combustFlag}</span></td>
          <td>${esc(rashi)}</td>
          <td>${esc(deg)}</td>
          <td>${esc(nak)}</td>
          <td style="text-align:center">${esc(bhava)}</td>
          <td>${avastha}</td>
        </tr>
      `;
    }).join('');

    return `
      <section class="pw-panel" data-pw-panel="planets">
        <header class="pw-panel-head">
          <span>3. ग्रह स्पष्ट (Planetary Positions)</span>
          <span class="pw-panel-head-sub">10 ग्रह · अंश व अवस्था</span>
        </header>
        <div class="pw-panel-body">
          <div class="pw-table-wrap">
            <table class="pw-planet-table pl-compact-table">
              <thead>
                <tr>
                  <th>ग्रह</th>
                  <th>राशि</th>
                  <th>अंश</th>
                  <th>नक्षत्र-पद</th>
                  <th>भाव</th>
                  <th>अवस्था/उच्च-नीच</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      </section>
    `;
  }

  function renderPanel4Dasha(chart, nowMs) {
    const { mds, curMdIdx, birthUtc } = resolveCurrentDasha(chart, nowMs);
    if (!mds.length) {
      return `
        <section class="pw-panel" data-pw-panel="dasha">
          <header class="pw-panel-head"><span>4. विंशोत्तरी दशा (MD → AD → PD)</span></header>
          <div class="pw-panel-body"><div style="font-size:12px;color:#78716c;">दशा डेटा उपलब्ध नहीं है।</div></div>
        </section>
      `;
    }

    const focusedIdx = Math.max(0, Math.min(mds.length - 1, curMdIdx + uiState.mdOffset));
    const expandedMdIdx = uiState.expandedMdIdx !== null ? uiState.expandedMdIdx : focusedIdx;

    const listHtml = mds.map((md, idx) => {
      const isCur = idx === curMdIdx;
      const isFocused = idx === focusedIdx;
      const isExpanded = idx === expandedMdIdx;
      const mdColor = PLANET_META[md.lordCode]?.color || '#2c1e16';
      let adBlock = '';

      if (isExpanded && Array.isArray(md.antardashas)) {
        const adRows = md.antardashas.map((ad, aIdx) => {
          const adKey = `${idx}:${aIdx}`;
          const isCurAd = nowMs >= Date.parse(ad.startUtc) && nowMs <= Date.parse(ad.endUtc);
          const isExpAd = uiState.expandedAdKey === adKey || (uiState.expandedAdKey === null && isCurAd);
          const adColor = PLANET_META[ad.lordCode]?.color || '#2c1e16';
          let pdBlock = '';

          if (isExpAd) {
            const pds = calcPratyantardashasLocal(ad.lordCode, ad.rawStartUtc || ad.startUtc, ad.endUtc, birthUtc);
            const pdChips = pds.map((pd) => {
              const isCurPd = nowMs >= Date.parse(pd.startUtc) && nowMs <= Date.parse(pd.endUtc);
              return `
                <div class="pw-dasha-pd-chip ${isCurPd ? 'is-current' : ''}">
                  <div>${esc(md.lordShortHi)}-${esc(ad.lordShortHi)}-<strong>${esc(pd.lordShortHi)}</strong></div>
                  <div style="font-size:9px;color:#64748b">${fmtDateShort(pd.endUtc)}</div>
                </div>
              `;
            }).join('');
            pdBlock = `<div class="pw-dasha-pd-wrap">${pdChips}</div>`;
          }

          return `
            <div class="pw-dasha-ad-row ${isCurAd ? 'is-current' : ''}" data-pw-dasha-ad="${esc(adKey)}">
              <span style="color:${adColor}">${isExpAd ? '▾' : '▸'} <strong>${esc(md.lordShortHi)}-${esc(ad.lordHi)}</strong></span>
              <span style="color:#57534e">${fmtDateShort(ad.startUtc)} → ${fmtDateShort(ad.endUtc)}</span>
            </div>
            ${pdBlock}
          `;
        }).join('');
        adBlock = `<div class="pw-dasha-ad-wrap">${adRows}</div>`;
      }

      return `
        <div>
          <div class="pw-dasha-md-row ${isCur ? 'is-current' : ''} ${isFocused ? 'is-focused' : ''}" data-pw-dasha-md="${idx}">
            <span style="color:${mdColor}">${isExpanded ? '▾' : '▸'} <strong>${esc(md.lordHi)}</strong> (${md.durationYears}व)</span>
            <span style="font-size:10.5px;color:#57534e">${fmtDateShort(md.startUtc)} – ${fmtDateShort(md.endUtc)}</span>
          </div>
          ${adBlock}
        </div>
      `;
    }).join('');

    return `
      <section class="pw-panel" data-pw-panel="dasha">
        <header class="pw-panel-head">
          <span>4. विंशोत्तरी दशा (MD → AD → PD)</span>
          <div class="pw-panel-controls">
            <button type="button" class="pw-mini-btn" data-pw-dasha-step="-1" title="पिछली महादशा">−</button>
            <button type="button" class="pw-mini-btn" data-pw-dasha-step="today" title="वर्तमान दशा">आज</button>
            <button type="button" class="pw-mini-btn" data-pw-dasha-step="+1" title="अगली महादशा">+</button>
          </div>
        </header>
        <div class="pw-panel-body">
          <div class="pw-dasha-list">${listHtml}</div>
        </div>
      </section>
    `;
  }

  function renderPanel5Bala(chart) {
    const mode = uiState.balaMode || 'shadbala';
    let rowsHtml = '';

    if (mode === 'shadbala') {
      const sb = chart?.shadbala || {};
      rowsHtml = PLANET_CODES_7.map((code) => {
        const d = sb[code] || {};
        const total = Number(d.totalRupas ?? 0);
        const req = Number(d.requiredRupas ?? SHADBALA_MIN_RUPAS[code] ?? 6);
        const ratio = req > 0 ? total / req : 0;
        const pct = Math.max(8, Math.min(100, Math.round((total / 10) * 100)));
        const cls = ratio >= 1.1 ? 'strong' : (ratio >= 0.9 ? 'moderate' : 'weak');
        const badge = ratio >= 1.0 ? 'बली' : 'निर्बल';
        const meta = PLANET_META[code];
        return `
          <div class="pw-bala-row">
            <strong style="color:${meta.color}">${esc(meta.nameHi)}</strong>
            <div class="pw-bala-track" title="प्राप्त: ${total.toFixed(2)} / आवश्यक: ${req.toFixed(1)} रूप">
              <div class="pw-bala-fill ${cls}" style="width:${pct}%"></div>
            </div>
            <span style="text-align:right;font-variant-numeric:tabular-nums">${total.toFixed(2)}/${req.toFixed(1)}</span>
            <span class="pw-bala-badge ${cls}">${badge}</span>
          </div>
        `;
      }).join('');
    } else {
      const houses = chart?.bhavbala?.houses || [];
      if (!houses.length) {
        rowsHtml = '<div style="font-size:12px;color:#78716c;">भावबल डेटा उपलब्ध नहीं है।</div>';
      } else {
        rowsHtml = houses.map((h) => {
          const rupas = Number(h.rupas ?? (Number(h.virupas || 0) / 60));
          const pct = Math.max(8, Math.min(100, Math.round((rupas / 11) * 100)));
          const cls = rupas >= 7.5 ? 'strong' : (rupas >= 6.0 ? 'moderate' : 'weak');
          const badge = h.strengthLabelHi || (rupas >= 7.5 ? 'बली' : (rupas >= 6.0 ? 'मध्यम' : 'दुर्बल'));
          return `
            <div class="pw-bala-row is-bhava">
              <strong>H${h.houseNumber} (${esc(h.lordHi || '')})</strong>
              <div class="pw-bala-track">
                <div class="pw-bala-fill ${cls}" style="width:${pct}%"></div>
              </div>
              <span style="text-align:right;font-variant-numeric:tabular-nums">${rupas.toFixed(2)}R</span>
              <span class="pw-bala-badge ${cls}">${esc(badge)}</span>
            </div>
          `;
        }).join('');
      }
    }

    return `
      <section class="pw-panel" data-pw-panel="bala">
        <header class="pw-panel-head">
          <span>5. षड्बल व भावबल</span>
          <div class="pw-panel-controls">
            <button type="button" class="pw-mini-btn ${mode === 'shadbala' ? 'active' : ''}" data-pw-bala-mode="shadbala">षड्बल</button>
            <button type="button" class="pw-mini-btn ${mode === 'bhavbala' ? 'active' : ''}" data-pw-bala-mode="bhavbala">भावबल (12)</button>
          </div>
        </header>
        <div class="pw-panel-body">
          <div class="pw-bala-list">${rowsHtml}</div>
        </div>
      </section>
    `;
  }

  function renderPanel6Gochar(chart, opts) {
    let gocharBody = '';
    if (opts?.miniGocharHtml) {
      gocharBody = `<div class="pw-gochar-mini-embed">${opts.miniGocharHtml}</div>`;
    } else {
      const gocharPlanets = opts?.gochar?.planets || {};
      const ascSign = chart?.lagna?.signNum || 1;
      const keyPlanets = ['Ju', 'Sa', 'Ra', 'Mo'];
      const items = keyPlanets.map((code) => {
        const gp = gocharPlanets[code];
        const natalP = chart?.planets?.[code];
        const meta = PLANET_META[code];
        if (gp && gp.signNum) {
          const fromLagna = ((gp.signNum - ascSign + 12) % 12) + 1;
          const natalHit = natalP?.signNum === gp.signNum ? ' ★जन्म राशि' : '';
          return `
            <div class="pw-gochar-item">
              <strong style="color:${meta.color}">${esc(meta.nameHi)}</strong>
              <span>${esc(SIGN_SHORT_HI[gp.signNum] || '')} (H${fromLagna})${natalHit}</span>
            </div>
          `;
        }
        return `
          <div class="pw-gochar-item">
            <strong style="color:${meta.color}">${esc(meta.nameHi)}</strong>
            <span>जन्म H${natalP?.houseNumber || '—'} (${esc(SIGN_SHORT_HI[natalP?.signNum] || '—')})</span>
          </div>
        `;
      }).join('');
      gocharBody = `
        <div style="font-size:11px;color:#57534e;">लग्न (${esc(chart?.lagna?.signHi || '')}) से वर्तमान गोचर व जन्म-ग्रह स्थिति:</div>
        <div class="pw-gochar-summary">${items}</div>
      `;
    }

    const bsData = opts?.bhavaSiddhi || opts?.gocharData?.bhavaSiddhi || null;
    const bsWindows = Array.isArray(bsData) ? bsData : (bsData?.windows || bsData?.upcomingWindows || []);
    const bsTop = bsWindows[0] || null;
    const bsSummaryHtml = bsTop
      ? `<div class="pw-bhava-mini"><span>⏳ <strong>भाव सिद्धि:</strong> ${esc(fmtDateShort(bsTop.startIso || bsTop.startDate || bsTop.start))}–${esc(fmtDateShort(bsTop.endIso || bsTop.endDate || bsTop.end))}</span>${bsTop.scorePct != null || bsTop.score != null ? `<strong>${Math.round(Number(bsTop.scorePct ?? bsTop.score))}%</strong>` : ''}</div>`
      : '';

    return `
      <section class="pw-panel" data-pw-panel="gochar">
        <header class="pw-panel-head">
          <span>6. लाइव गोचर + गोल व्हील</span>
          <span class="pw-panel-head-sub">Transit-to-Natal</span>
        </header>
        <div class="pw-panel-body">
          <div class="pw-gochar-box">
            ${gocharBody}
            ${bsSummaryHtml}
            <div class="pw-quick-actions">
              <button type="button" class="pw-action-btn primary" data-pw-action="open-gochar">☸ पूर्ण 4-व्हील गोचर</button>
              <button type="button" class="pw-action-btn" data-pw-action="open-question">🎯 प्रश्न-सूत्र विश्लेषण</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderParasharaMasterWorksheet(rec, chart, opts = {}) {
    injectStyles();
    if (!chart || !chart.lagna) {
      return '<div style="padding:16px;font-size:13px;color:#78716c;">कुंडली डेटा उपलब्ध नहीं है।</div>';
    }

    const nowMs = opts.asOfDate ? Date.parse(opts.asOfDate) : Date.now();
    const svgFn = typeof opts.renderNorthIndianSvg === 'function'
      ? opts.renderNorthIndianSvg
      : renderNorthIndianSvgFallback;

    const dashaNow = resolveCurrentDasha(chart, nowMs);
    const mdShort = dashaNow.md?.lordShortHi || '—';
    const adShort = dashaNow.ad?.lordShortHi || '—';
    const pdShort = dashaNow.pd?.lordShortHi || '—';
    const dosha = detectDoshaStatus(chart, opts);

    const clientName = rec?.display_name || rec?.name || 'जातक';
    const birthMeta = [
      fmtBirthDate(rec?.birth_date || chart?.meta?.birthDate),
      rec?.birth_time || chart?.meta?.birthTime || '',
      rec?.place_name || ''
    ].filter(Boolean).join(' · ');

    const mo = chart?.planets?.Mo || {};
    const lagnaText = `${chart.lagna.signHi || ''} ${shortDeg(chart.lagna.dms)}`.trim();
    const rashiText = mo.signHi || '—';
    const nakText = mo.nakshatraHi ? `${mo.nakshatraHi}-${mo.pada || 1}` : '—';

    const yogaPills = dosha.activeYogas.map((y) =>
      `<span class="pw-pill pw-pill-yoga">✦ ${esc(y.nameHi || y.nameEn || y.name || 'योग')}</span>`
    ).join('');

    const vitalStripHtml = `
      <div class="pw-vital-strip">
        <div class="pw-vital-identity">
          <span class="pw-client-name">☸ ${esc(clientName)}</span>
          <span class="pw-birth-meta">${esc(birthMeta)}</span>
        </div>
        <div class="pw-vital-badges">
          <span class="pw-pill pw-pill-info">लग्न: ${esc(lagnaText)}</span>
          <span class="pw-pill pw-pill-info">राशि: ${esc(rashiText)}</span>
          <span class="pw-pill pw-pill-info">नक्षत्र: ${esc(nakText)}</span>
          <span class="pw-pill pw-pill-dasha">दशा: ${esc(mdShort)}-${esc(adShort)}-${esc(pdShort)}</span>
          <span class="pw-pill ${dosha.manglikClass}">${esc(dosha.manglikLabel)}</span>
          <span class="pw-pill ${dosha.kaalSarpClass}">${esc(dosha.kaalSarpLabel)}</span>
          <span class="pw-pill ${dosha.sadeSatiClass}">${esc(dosha.sadeSatiLabel)}</span>
          ${yogaPills}
        </div>
      </div>
    `;

    const gridHtml = `
      <div class="pw-grid">
        ${renderPanel1D1(chart, svgFn)}
        ${renderPanel2Varga(chart, svgFn)}
        ${renderPanel3Planets(chart)}
        ${renderPanel4Dasha(chart, nowMs)}
        ${renderPanel5Bala(chart)}
        ${renderPanel6Gochar(chart, opts)}
      </div>
    `;

    return `<div class="pw-root" data-pw-workstation="1">${vitalStripHtml}${gridHtml}</div>`;
  }

  function bindParasharaWorkstationEvents(container, opts = {}) {
    if (!container) return;
    container._pwOpts = opts;
    if (container.dataset.pwBound === '1') return;
    container.dataset.pwBound = '1';

    const rerender = () => {
      const curOpts = container._pwOpts || {};
      if (typeof curOpts.onRerender === 'function') {
        curOpts.onRerender(uiState);
        return;
      }
      if (curOpts.chart) {
        container.innerHTML = renderParasharaMasterWorksheet(curOpts.rec, curOpts.chart, curOpts);
      }
    };

    container.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-pw-varga-select]');
      if (!sel) return;
      uiState.vargaMode = sel.value || 'D9_D10';
      if (typeof container._pwOpts?.onVargaChange === 'function') {
        container._pwOpts.onVargaChange(uiState.vargaMode);
      }
      rerender();
    });

    container.addEventListener('click', (e) => {
      const stepBtn = e.target.closest('[data-pw-dasha-step]');
      if (stepBtn) {
        const val = stepBtn.getAttribute('data-pw-dasha-step');
        if (val === 'today') {
          uiState.mdOffset = 0;
          uiState.expandedMdIdx = null;
          uiState.expandedAdKey = null;
        } else {
          uiState.mdOffset += Number(val) || 0;
          uiState.expandedMdIdx = null;
          uiState.expandedAdKey = null;
        }
        rerender();
        return;
      }

      const mdRow = e.target.closest('[data-pw-dasha-md]');
      if (mdRow) {
        const idx = Number(mdRow.getAttribute('data-pw-dasha-md'));
        uiState.expandedMdIdx = (uiState.expandedMdIdx === idx) ? -1 : idx;
        uiState.expandedAdKey = null;
        rerender();
        return;
      }

      const adRow = e.target.closest('[data-pw-dasha-ad]');
      if (adRow) {
        const key = adRow.getAttribute('data-pw-dasha-ad');
        uiState.expandedAdKey = (uiState.expandedAdKey === key) ? '__none__' : key;
        rerender();
        return;
      }

      const balaBtn = e.target.closest('[data-pw-bala-mode]');
      if (balaBtn) {
        uiState.balaMode = balaBtn.getAttribute('data-pw-bala-mode') || 'shadbala';
        rerender();
        return;
      }

      const actionBtn = e.target.closest('[data-pw-action]');
      if (actionBtn) {
        const action = actionBtn.getAttribute('data-pw-action');
        const curOpts = container._pwOpts || {};
        if (action === 'open-gochar' && typeof curOpts.onOpenGochar === 'function') {
          curOpts.onOpenGochar();
        } else if (action === 'open-question' && typeof curOpts.onOpenQuestion === 'function') {
          curOpts.onOpenQuestion();
        } else if (typeof curOpts.onAction === 'function') {
          curOpts.onAction(action);
        }
        container.dispatchEvent(new CustomEvent('pw:action', { bubbles: true, detail: { action } }));
      }
    });
  }

  global.ParasharaWorkstation = {
    renderParasharaMasterWorksheet,
    bindParasharaWorkstationEvents,
    resolveCurrentDasha,
    calcPratyantardashasLocal,
    buildD1Houses,
    buildVargaHouses
  };
})(typeof window !== 'undefined' ? window : globalThis);
