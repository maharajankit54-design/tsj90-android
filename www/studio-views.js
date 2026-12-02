'use strict';

/**
 * Astro Ankit Jyotish — Phase 3 Studio Views & Branded A4 Hindi PDF Builder
 * Attached to window.StudioViews for use by src/ui/app.js
 */
(function attachStudioViews(global) {
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_SHORT_HI = {
    Asc: 'ल', Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के'
  };
  const PLANET_NAME_HI = {
    Asc: 'लग्न', Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
  };
  const VARGA_ORDER = ['D1','D2','D3','D4','D7','D9','D10','D12','D16','D20','D24','D27','D30','D40','D45','D60'];
  const VARGA_SHORT_HI = {
    D1: 'राशि (D1)', D2: 'होरा (D2)', D3: 'द्रेष्काण (D3)', D4: 'चतुर्थांश (D4)',
    D7: 'सप्तांश (D7)', D9: 'नवमांश (D9)', D10: 'दशमांश (D10)', D12: 'द्वादशांश (D12)',
    D16: 'षोडशांश (D16)', D20: 'विंशांश (D20)', D24: 'चतुर्विंशांश (D24)', D27: 'सप्तविंशांश (D27)',
    D30: 'त्रिशांश (D30)', D40: 'खवेदांश (D40)', D45: 'अक्षवेदांश (D45)', D60: 'षष्ट्यंश (D60)'
  };
  const SIGN_SHORT_HI = [
    '', 'मेष', 'वृष', 'मिथु', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चि', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];
  const SIGN_FULL_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];
  const SIGN_LORDS = [null, 'Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));
  }

  function getAppBrandName() {
    try {
      if (typeof localStorage !== 'undefined') {
        const v = localStorage.getItem('astro_app_brand_name');
        if (v && String(v).trim()) return String(v).trim();
      }
    } catch (_) {}
    return 'श्री जी ज्योतिष केंद्र';
  }

  function dignityBadgeClass(code) {
    if (code === 'exalted' || code === 'mooltrikona' || code === 'own') return 'dig-strong';
    if (code === 'great_friend' || code === 'friend') return 'dig-good';
    if (code === 'debilitated' || code === 'great_enemy') return 'dig-weak';
    if (code === 'enemy') return 'dig-mild-weak';
    return 'dig-neutral';
  }

  /**
   * 1. Shadbala Bar Chart (PL9 style: green >= 1.00, red < 1.00) + compact breakdown table
   */
  function renderShadbalaBarChart(shadbala, compact = false, opts = null) {
    if (!shadbala) return '<div class="empty-state">षड्बल डेटा उपलब्ध नहीं है।</div>';

    const maxRatio = Math.max(1.8, ...PLANET_CODES_7.map(c => Number(shadbala[c]?.ratio || 0) + 0.15));
    const chartW = 460;
    const chartH = 210;
    const padL = 36;
    const padR = 16;
    const padT = 22;
    const padB = 34;
    const plotW = chartW - padL - padR;
    const plotH = chartH - padT - padB;

    const yFor = (val) => padT + plotH - (Math.min(maxRatio, Math.max(0, val)) / maxRatio) * plotH;
    const thresholdY = yFor(1.0);

    const yTicks = [0, 0.5, 1.0, 1.5, ...(maxRatio > 1.9 ? [2.0] : [])];
    const gridSvg = yTicks.map(tv => {
      const y = yFor(tv);
      const isOne = tv === 1.0;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${chartW - padR}" y2="${y.toFixed(1)}"
              class="${isOne ? 'sb-threshold-line' : 'sb-grid-line'}" />
        <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" class="sb-axis-label" text-anchor="end">${tv.toFixed(1)}</text>
      `;
    }).join('');

    const slotW = plotW / PLANET_CODES_7.length;
    const barW = Math.min(34, slotW * 0.56);

    const barsSvg = PLANET_CODES_7.map((c, i) => {
      const sb = shadbala[c] || { ratio: 0, totalRupas: 0 };
      const ratio = Number(sb.ratio || 0);
      const x = padL + i * slotW + (slotW - barW) / 2;
      const y = yFor(ratio);
      const h = Math.max(2, padT + plotH - y);
      const strong = ratio >= 1.0;
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}"
              rx="3" class="${strong ? 'sb-bar-pass' : 'sb-bar-fail'}" />
        <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}"
              class="sb-val-label ${strong ? 'pass' : 'fail'}" text-anchor="middle">${ratio.toFixed(2)}</text>
        <text x="${(x + barW / 2).toFixed(1)}" y="${chartH - 12}"
              class="sb-planet-label" text-anchor="middle">${PLANET_SHORT_HI[c]}</text>
      `;
    }).join('');

    const tableHtml = compact ? '' : `
      <div class="table-wrap studio-table-wrap" style="margin-top:10px">
        <table class="data-table studio-table compact-table">
          <thead>
            <tr>
              <th>बल (विरूप)</th>
              ${PLANET_CODES_7.map(c => `<th>${PLANET_SHORT_HI[c]}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            <tr><td>स्थान बल</td>${PLANET_CODES_7.map(c => `<td class="mono-cell">${shadbala[c]?.sthana ?? '—'}</td>`).join('')}</tr>
            <tr><td>दिग बल</td>${PLANET_CODES_7.map(c => `<td class="mono-cell">${shadbala[c]?.dig ?? '—'}</td>`).join('')}</tr>
            <tr><td>काल बल</td>${PLANET_CODES_7.map(c => `<td class="mono-cell">${shadbala[c]?.kala ?? '—'}</td>`).join('')}</tr>
            <tr><td>चेष्टा बल</td>${PLANET_CODES_7.map(c => `<td class="mono-cell">${shadbala[c]?.cheshta ?? '—'}</td>`).join('')}</tr>
            <tr><td>नैसर्गिक बल</td>${PLANET_CODES_7.map(c => `<td class="mono-cell">${shadbala[c]?.naisargika ?? '—'}</td>`).join('')}</tr>
            <tr><td>दृक बल</td>${PLANET_CODES_7.map(c => `<td class="mono-cell">${shadbala[c]?.drik ?? '—'}</td>`).join('')}</tr>
            <tr class="sb-total-row"><td><strong>कुल रूप</strong></td>${PLANET_CODES_7.map(c => `<td class="mono-cell"><strong>${Number(shadbala[c]?.totalRupas ?? 0).toFixed(2)}</strong></td>`).join('')}</tr>
            <tr><td>आवश्यक रूप</td>${PLANET_CODES_7.map(c => `<td class="mono-cell">${Number(shadbala[c]?.requiredRupas ?? 0).toFixed(1)}</td>`).join('')}</tr>
            <tr class="sb-ratio-row"><td><strong>अनुपात</strong></td>${PLANET_CODES_7.map(c => `<td class="mono-cell ${Number(shadbala[c]?.ratio ?? 0) >= 1 ? 'sb-txt-pass' : 'sb-txt-fail'}"><strong>${Number(shadbala[c]?.ratio ?? 0).toFixed(2)}</strong></td>`).join('')}</tr>
          </tbody>
        </table>
      </div>`;

    return `
      <div class="shadbala-wrap">
        <svg viewBox="0 0 ${chartW} ${chartH}" class="shadbala-svg" role="img" aria-label="Shadbala Ratio Bar Chart">
          ${gridSvg}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" class="sb-axis-line" />
          <line x1="${padL}" y1="${padT + plotH}" x2="${chartW - padR}" y2="${padT + plotH}" class="sb-axis-line" />
          ${barsSvg}
        </svg>
        <div class="sb-legend">
          <span><i class="sb-dot pass"></i> बली (अनुपात ≥ 1.00)</span>
          <span><i class="sb-dot fail"></i> निर्बल (अनुपात &lt; 1.00)</span>
        </div>
        ${tableHtml}
      </div>
      ${(() => {
        if (compact || (opts && opts.includeBhavbala === false)) return '';
        let activeChart = (opts && opts.chart) || null;
        if (!activeChart) {
          try {
            if (typeof state !== 'undefined' && state && state.studioTab === 'main' && state.activeChartRecord && state.activeChartRecord.chart && state.activeChartRecord.chart.shadbala === shadbala) {
              activeChart = state.activeChartRecord.chart;
            }
          } catch (_) {}
        }
        return activeChart ? renderBhavbalaCard(activeChart) : '';
      })()}
    `;
  }

  /**
   * 1b. Bhavbala Card (BPHS 12-House Strength)
   *     Reads from chart.bhavbala || chart.bhavabala (supports .houses array, .byHouse, or 1..12 map)
   */
  function renderBhavbalaCard(chartOrBhavbala) {
    const chart = (chartOrBhavbala && (chartOrBhavbala.lagna || chartOrBhavbala.planets || chartOrBhavbala.bhavbala || chartOrBhavbala.bhavabala))
      ? chartOrBhavbala
      : null;
    const raw = chart
      ? (chart.bhavbala || chart.bhavabala || null)
      : (chartOrBhavbala || null);

    let list = [];
    if (raw) {
      if (Array.isArray(raw)) {
        list = raw.filter(Boolean);
      } else if (Array.isArray(raw.houses) && raw.houses.length) {
        list = raw.houses.filter(Boolean);
      } else if (raw.byHouse && typeof raw.byHouse === 'object') {
        for (let h = 1; h <= 12; h++) {
          const item = raw.byHouse[h] || raw.byHouse[String(h)];
          if (item) list.push(item);
        }
      } else if (typeof raw === 'object') {
        for (let h = 1; h <= 12; h++) {
          const item = raw[h] || raw[String(h)];
          if (item) list.push(item);
        }
      }
    }

    if (!list.length) {
      return `
        <section class="surface-card studio-panel bhavbala-card" style="margin-top:12px">
          <div class="surface-head">
            <div>
              <h2>भावबल (Bhavbala — BPHS 12 भाव शक्ति)</h2>
              <p>भावाधिपति बल, भाव दिग्बल एवं भाव दृष्टि बल का समग्र विश्लेषण</p>
            </div>
            <span class="pill-soon">12 भाव</span>
          </div>
          <div style="padding:14px 16px;background:#FAF6EE;border-top:1px solid #E8D9BE;color:#5B3A29;font-size:13px;line-height:1.6">
            इस सहेजी गई कुंडली में भावबल डेटा उपलब्ध नहीं है। कृपया ऊपर <strong>↻ पुनः गणना करें</strong> दबाएँ ताकि सभी 12 भावों का BPHS भावबल तुरंत तैयार हो सके।
          </div>
        </section>`;
    }

    const lagnaSignNum = Number(chart?.lagna?.signNum || 1);
    const normalized = list.map((item, idx) => {
      const hNum = Number(item.house ?? item.houseNumber ?? (idx + 1));
      const signNum = Number(item.signNum || (((lagnaSignNum - 1 + (hNum - 1)) % 12) + 1));
      const lordCode = item.lordCode || item.lord || SIGN_LORDS[signNum] || '';
      const lordHi = item.lordHi || PLANET_NAME_HI[lordCode] || lordCode || '—';
      const signHi = item.signHi || SIGN_FULL_HI[signNum] || SIGN_SHORT_HI[signNum] || '—';
      const adhipati = Number(item.bhavadhipatiBala ?? item.adhipatiBala ?? item.bhavadhipati ?? 0);
      const dig = Number(item.bhavaDigBala ?? item.digBala ?? item.dig ?? 0);
      const drishti = Number(item.bhavaDrishtiBala ?? item.drishtiBala ?? item.drishti ?? 0);
      const virupas = Number(item.virupas ?? item.totalVirupas ?? (adhipati + dig + drishti));
      const rupas = Number(item.rupas ?? item.totalRupas ?? (virupas / 60));
      let levelHi = item.strengthLabelHi || '';
      if (!levelHi) {
        if (rupas >= 8.0) levelHi = 'अति बली';
        else if (rupas >= 7.0) levelHi = 'बली';
        else if (rupas >= 6.0) levelHi = 'मध्यम';
        else levelHi = 'दुर्बल';
      }
      const levelCls = rupas >= 8.0 ? 'dig-strong' : (rupas >= 7.0 ? 'dig-good' : (rupas >= 6.0 ? 'dig-neutral' : 'dig-weak'));
      return {
        hNum,
        signHi,
        lordHi,
        adhipati,
        dig,
        drishti,
        virupas,
        rupas,
        levelHi,
        levelCls,
        rank: Number(item.rank || 0)
      };
    }).sort((a, b) => a.hNum - b.hNum);

    // Fill ranks if missing
    if (normalized.some(r => !r.rank)) {
      const byStrength = [...normalized].sort((a, b) => b.virupas - a.virupas);
      byStrength.forEach((r, i) => { r.rank = i + 1; });
    }

    const strongest = normalized.reduce((best, r) => (!best || r.virupas > best.virupas ? r : best), null);
    const weakest = normalized.reduce((low, r) => (!low || r.virupas < low.virupas ? r : low), null);

    const rowsHtml = normalized.map(r => {
      const drishtiStr = `${r.drishti > 0 ? '+' : ''}${r.drishti.toFixed(1)}`;
      const drishtiCls = r.drishti > 0 ? 'sb-txt-pass' : (r.drishti < 0 ? 'sb-txt-fail' : '');
      const rupaCls = r.rupas >= 7.0 ? 'sb-txt-pass' : (r.rupas < 6.0 ? 'sb-txt-fail' : '');
      const rankBadge = r.rank === 1
        ? '<span class="dig-pill dig-strong">#1</span>'
        : (r.rank === 12 ? '<span class="dig-pill dig-weak">#12</span>' : `<span class="mono-cell">#${r.rank}</span>`);
      return `
        <tr>
          <td><strong>भाव ${r.hNum}</strong></td>
          <td>${esc(r.signHi)} <span style="color:#6E5544">/ ${esc(r.lordHi)}</span></td>
          <td class="mono-cell" style="text-align:right">${r.adhipati.toFixed(1)}</td>
          <td class="mono-cell" style="text-align:right">${r.dig.toFixed(1)}</td>
          <td class="mono-cell ${drishtiCls}" style="text-align:right">${drishtiStr}</td>
          <td class="mono-cell" style="text-align:right"><strong>${r.virupas.toFixed(1)}</strong></td>
          <td class="mono-cell ${rupaCls}" style="text-align:right"><strong>${r.rupas.toFixed(2)}</strong></td>
          <td style="text-align:center"><span class="dig-pill ${r.levelCls}">${esc(r.levelHi)}</span></td>
          <td style="text-align:center">${rankBadge}</td>
        </tr>`;
    }).join('');

    const summarySub = (strongest && weakest)
      ? `सर्वाधिक बली: भाव ${strongest.hNum} (${strongest.rupas.toFixed(2)} रूप) · न्यूनतम बली: भाव ${weakest.hNum} (${weakest.rupas.toFixed(2)} रूप)`
      : 'भावाधिपति बल + भाव दिग्बल + भाव दृष्टि बल (BPHS अध्याय 27)';

    return `
      <section class="surface-card studio-panel bhavbala-card" style="margin-top:12px">
        <div class="surface-head">
          <div>
            <h2>भावबल (Bhavbala — BPHS 12 भाव शक्ति)</h2>
            <p>${esc(summarySub)}</p>
          </div>
          <span class="pill-soon">12 भाव</span>
        </div>
        <div class="table-wrap studio-table-wrap">
          <table class="data-table studio-table compact-table">
            <thead>
              <tr>
                <th>भाव</th>
                <th>राशि/स्वामी</th>
                <th style="text-align:right">भावाधिपति बल</th>
                <th style="text-align:right">भाव दिग्बल</th>
                <th style="text-align:right">भाव दृष्टि बल</th>
                <th style="text-align:right">कुल विरूप</th>
                <th style="text-align:right">रूप</th>
                <th style="text-align:center">बल स्तर</th>
                <th style="text-align:center">रैंक</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>`;
  }

  /**
   * 1c. Main Shadbala + Bhavbala Tab Renderer
   */
  function renderMainShadbalaTab(chart) {
    return `
      <section class="surface-card studio-panel">
        <div class="surface-head">
          <div><h2>षड्बल (Shadbala अनुपात)</h2><p>BPHS 6-बल कुल रूप एवं 1.00 मानक रेखा</p></div>
          <span class="pill-soon">7 ग्रह</span>
        </div>
        <div style="padding:10px">${renderShadbalaBarChart(chart?.shadbala, false, { includeBhavbala: false })}</div>
      </section>
      ${renderBhavbalaCard(chart)}
    `;
  }

  /**
   * 2. Build North Indian House Data for Chandra Kundli & Sripati Bhava Chalit
   */
  function buildChandraHouseData(chart, lang = 'hi') {
    const moonSign = chart?.planets?.Mo?.signNum || 1;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((moonSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    const shortDeg = (dms) => String(dms || '').slice(0, 5).replace('°', ':');
    // Put Lagna in its relative house from Moon
    const ascHIdx = ((chart?.lagna?.signNum || 1) - moonSign + 12) % 12;
    houses[ascHIdx].items.push({
      code: 'Asc', label: lang === 'hi' ? 'ल' : 'Asc', deg: shortDeg(chart.lagna.dms), retro: false, combust: false
    });
    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      if (!p || !p.signNum) continue;
      const hIdx = (p.signNum - moonSign + 12) % 12;
      houses[hIdx].items.push({
        code, label: lang === 'hi' ? p.shortHi : code, deg: shortDeg(p.dms), retro: p.retrograde, combust: p.combust
      });
    }
    return houses;
  }

  function buildSripatiHouseData(chart, lang = 'hi') {
    const sripati = chart.sripati;
    if (!sripati) return [];
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      const b = sripati.bhavas[h - 1];
      houses.push({ house: h, signNum: b.madhya.signNum, items: [] });
    }
    const shortDeg = (dms) => String(dms || '').slice(0, 5).replace('°', ':');
    houses[0].items.push({
      code: 'Asc', label: lang === 'hi' ? 'ल' : 'Asc', deg: shortDeg(chart.lagna.dms), retro: false, combust: false
    });
    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      if (!p) continue;
      const hNum = sripati.planetHouses?.[code] || p.houseNumber || 1;
      houses[hNum - 1].items.push({
        code, label: lang === 'hi' ? p.shortHi : code, deg: shortDeg(p.dms), retro: p.retrograde, combust: p.combust
      });
    }
    return houses;
  }

  /**
   * 3. Sudarshana Chakra (Page 5 of PL9 PDF): 3-ring concentric SVG
   *    Inner = Lagna (D1), Middle = Chandra, Outer = Surya, Center = ॐ
   */
  function renderSudarshanaSvg(chart, planetColor) {
    const cx = 250, cy = 250;
    const r0 = 42;
    const r1 = 104; // Inner ring: Lagna
    const r2 = 166; // Middle ring: Chandra
    const r3 = 228; // Outer ring: Surya

    const rings = [
      { name: 'लग्न', baseSign: chart?.lagna?.signNum || 1, rIn: r0, rOut: r1, cls: 'sud-ring-1' },
      { name: 'चन्द्र', baseSign: chart?.planets?.Mo?.signNum || 1, rIn: r1, rOut: r2, cls: 'sud-ring-2' },
      { name: 'सूर्य', baseSign: chart?.planets?.Su?.signNum || 1, rIn: r2, rOut: r3, cls: 'sud-ring-3' }
    ];

    // Map planets by signNum
    const bySign = {};
    for (let s = 1; s <= 12; s++) bySign[s] = [];
    bySign[chart?.lagna?.signNum || 1].push({ code: 'Asc', label: 'ल' });
    for (const c of PLANET_CODES_9) {
      const sn = chart?.planets?.[c]?.signNum;
      if (sn && bySign[sn]) bySign[sn].push({ code: c, label: PLANET_SHORT_HI[c] });
    }

    // House 1 centered at top (-90 deg), going counter-clockwise (standard Sudarshana Chakra)
    const polar = (r, deg) => {
      const rad = (deg * Math.PI) / 180;
      return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
    };

    let spokeSvg = '';
    for (let i = 0; i < 12; i++) {
      const boundaryDeg = -105 - i * 30;
      const [x1, y1] = polar(r0, boundaryDeg);
      const [x2, y2] = polar(r3, boundaryDeg);
      spokeSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="sud-spoke" />`;
    }

    let contentSvg = '';
    for (const ring of rings) {
      for (let h = 0; h < 12; h++) {
        const midDeg = -90 - h * 30;
        const signNum = ((ring.baseSign - 1 + h) % 12) + 1;
        const [sx, sy] = polar(ring.rIn + 13, midDeg);
        contentSvg += `<text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" class="sud-sign-num" text-anchor="middle" dominant-baseline="middle">${signNum}</text>`;

        const items = bySign[signNum] || [];
        if (items.length) {
          // Place planets along the radial middle-outer band of the sector
          const midR = (ring.rIn + 22 + ring.rOut - 6) / 2;
          const maxPerRow = 3;
          const rows = [];
          for (let k = 0; k < items.length; k += maxPerRow) rows.push(items.slice(k, k + maxPerRow));
          rows.forEach((row, rIdx) => {
            const rr = rows.length === 1 ? midR : (midR + (rIdx - (rows.length - 1) / 2) * 14);
            const [px, py] = polar(rr, midDeg);
            const spans = row.map(it => `<tspan fill="${planetColor(it.code)}">${it.label}</tspan>`).join(' ');
            contentSvg += `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" class="sud-planets" text-anchor="middle" dominant-baseline="middle">${spans}</text>`;
          });
        }
      }
    }

    // House number labels (1..12) outside outer ring
    let houseNumSvg = '';
    for (let h = 0; h < 12; h++) {
      const midDeg = -90 - h * 30;
      const [hx, hy] = polar(r3 + 12, midDeg);
      houseNumSvg += `<text x="${hx.toFixed(1)}" y="${hy.toFixed(1)}" class="sud-house-num" text-anchor="middle" dominant-baseline="middle">${h + 1}</text>`;
    }

    return `
      <svg viewBox="0 0 500 500" class="sudarshana-svg" role="img" aria-label="Sudarshana Chakra">
        <circle cx="${cx}" cy="${cy}" r="${r3}" class="sud-ring sud-ring-3" />
        <circle cx="${cx}" cy="${cy}" r="${r2}" class="sud-ring sud-ring-2" />
        <circle cx="${cx}" cy="${cy}" r="${r1}" class="sud-ring sud-ring-1" />
        <circle cx="${cx}" cy="${cy}" r="${r0}" class="sud-center-circle" />
        ${spokeSvg}
        ${contentSvg}
        ${houseNumSvg}
        <text x="${cx}" y="${cy + 2}" class="sud-om" text-anchor="middle" dominant-baseline="middle">ॐ</text>
      </svg>
    `;
  }

  /**
   * 4. Tab 2: Panchang & Avakahada Chakra (Page 2 of PL9 PDF)
   */
  function renderPanchangAvakahadaTab(rec, chart, niceDate) {
    const av = chart.avakahada || {};
    const pa = chart.panchang || {};
    const rowsBirth = [
      ['जातक का नाम', rec.display_name],
      ['जन्म तारीख', niceDate(rec.birth_date)],
      ['जन्म समय', rec.birth_time || '—'],
      ['जन्म स्थान', rec.place_name || '—'],
      ['अक्षांश / देशांतर', `${Number(rec.latitude || 0).toFixed(4)}°N, ${Number(rec.longitude || 0).toFixed(4)}°E`],
      ['टाइम ज़ोन', rec.timezone || chart.meta?.timezone || 'Asia/Kolkata'],
      ['अयनांश', `${chart.meta?.ayanamsaCode || 'true_citra'} (${chart.meta?.ayanamsaDms || ''})`],
      ['लग्न', `${chart.lagna.signHi} ${chart.lagna.dms} (${chart.lagna.nakshatraHi} · ${chart.lagna.pada})`]
    ];
    const rowsPanchang = [
      ['वार', pa.varaHi],
      ['पक्ष', pa.pakshaHi],
      ['तिथि', pa.tithiHi],
      ['जन्म नक्षत्र', pa.nakshatraHi],
      ['योग', pa.yogaHi],
      ['करण', pa.karanaHi],
      ['विक्रम संवत्', pa.vikramSamvat],
      ['शक संवत्', pa.shakaSamvat],
      ['अयन', pa.ayanaHi],
      ['ऋतु', pa.rituHi],
      ['सायन सूर्य राशि', pa.sunSignTropicalHi],
      ['दशा भोग्यकाल', pa.dashaBalanceHi]
    ];
    const rowsAvakahada = [
      ['वर्ण', av.varna],
      ['वश्य', av.vashya],
      ['नक्षत्र - चरण', av.nakshatraPada],
      ['योनि', av.yoni],
      ['चन्द्र राशि स्वामी', av.rashiLord],
      ['गण', av.gana],
      ['चन्द्र राशि', av.rashi],
      ['नाड़ी', av.nadi],
      ['युञ्जा', av.yunja],
      ['तत्त्व', av.tatva],
      ['नामाक्षर', av.namakshar],
      ['राशि पाया', av.rashiPaya],
      ['नक्षत्र पाया', av.nakshatraPaya]
    ];

    const kvTable = (rows) => `
      <table class="data-table kv-table">
        <tbody>
          ${rows.map(([k, v]) => `<tr><th class="kv-k">${esc(k)}</th><td class="kv-v">${esc(v ?? '—')}</td></tr>`).join('')}
        </tbody>
      </table>`;

    return `
      <div class="studio-grid three-col-grid">
        <section class="surface-card studio-panel">
          <div class="surface-head"><div><h2>जन्म विवरण</h2><p>सटीक स्थान व अयनांश</p></div></div>
          <div class="table-wrap studio-table-wrap">${kvTable(rowsBirth)}</div>
        </section>
        <section class="surface-card studio-panel">
          <div class="surface-head"><div><h2>जन्मकालीन पंचांगादि</h2><p>तिथि, वार, नक्षत्र, योग व करण</p></div></div>
          <div class="table-wrap studio-table-wrap">${kvTable(rowsPanchang)}</div>
        </section>
        <section class="surface-card studio-panel">
          <div class="surface-head"><div><h2>अवकहडा चक्र</h2><p>चन्द्र राशि एवं नक्षत्र आधारित विवरण</p></div></div>
          <div class="table-wrap studio-table-wrap">${kvTable(rowsAvakahada)}</div>
        </section>
      </div>
    `;
  }

  /**
   * 5. Tab 3: Chandra Kundli & Sripati Bhava Chalit (Page 4 of PL9 PDF)
   */
  function renderChandraSripatiTab(chart, lang, renderNorthIndianSvg) {
    const chandraHouses = buildChandraHouseData(chart, lang);
    const sripatiHouses = buildSripatiHouseData(chart, lang);
    const bhavas = chart.sripati?.bhavas || [];

    const bhavaRows = bhavas.map(b => `
      <tr>
        <td><strong>भाव ${b.houseNumber}</strong></td>
        <td>${esc(b.arambha.signHi)} <span class="mono-cell">${esc(b.arambha.dms)}</span></td>
        <td><strong>${esc(b.madhya.signHi)}</strong> <span class="mono-cell">${esc(b.madhya.dms)}</span></td>
        <td>${esc(b.anta.signHi)} <span class="mono-cell">${esc(b.anta.dms)}</span></td>
      </tr>
    `).join('');

    return `
      <div class="studio-grid">
        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>चन्द्र कुण्डली</h2><p>चन्द्र राशि: ${esc(chart.planets.Mo.signHi)} ${esc(chart.planets.Mo.dms)}</p></div>
            <span class="pill-soon">उत्तर भारतीय</span>
          </div>
          <div class="chart-stage">${renderNorthIndianSvg(chandraHouses, true)}</div>
        </section>

        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>श्रीपति भाव चलित</h2><p>दशम मध्य (MC) एवं लग्न आधारित भाव संधि</p></div>
            <span class="pill-soon">श्रीपति पद्धति</span>
          </div>
          <div class="chart-stage">${renderNorthIndianSvg(sripatiHouses, true)}</div>
        </section>
      </div>

      <section class="surface-card studio-panel" style="margin-top:12px">
        <div class="surface-head">
          <div><h2>श्रीपति भाव स्पष्ट सारणी (भाव आरम्भ · भाव मध्य · भाव अन्त)</h2><p>12 भावों के सटीक निरयन अंश</p></div>
        </div>
        <div class="table-wrap studio-table-wrap">
          <table class="data-table studio-table">
            <thead><tr><th>भाव</th><th>भाव आरम्भ (संधि)</th><th>भाव मध्य (स्फुट)</th><th>भाव अन्त (संधि)</th></tr></thead>
            <tbody>${bhavaRows}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  /**
   * 6. Tab 4: Sudarshana Chakra (Page 5 of PL9 PDF)
   */
  function renderSudarshanaTab(chart, planetColor) {
    return `
      <div class="studio-grid sudarshana-layout">
        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>सुदर्शन चक्र</h2><p>आंतरिक चक्र: लग्न · मध्य चक्र: चन्द्र · बाह्य चक्र: सूर्य</p></div>
            <span class="pill-soon">त्रि-चक्र विश्लेषण</span>
          </div>
          <div class="chart-stage sudarshana-stage">${renderSudarshanaSvg(chart, planetColor)}</div>
        </section>

        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>सुदर्शन चक्र संकेत</h2><p>तीन लग्नों से एक साथ भाव तुलना</p></div>
          </div>
          <div style="padding:14px">
            <div class="sud-legend-card"><span class="sud-swatch s1"></span><div><strong>आंतरिक चक्र (लग्न कुंडली)</strong><small>प्रथम भाव: ${esc(chart.lagna.signHi)} (${chart.lagna.signNum})</small></div></div>
            <div class="sud-legend-card"><span class="sud-swatch s2"></span><div><strong>मध्य चक्र (चन्द्र कुंडली)</strong><small>प्रथम भाव: ${esc(chart.planets.Mo.signHi)} (${chart.planets.Mo.signNum})</small></div></div>
            <div class="sud-legend-card"><span class="sud-swatch s3"></span><div><strong>बाह्य चक्र (सूर्य कुंडली)</strong><small>प्रथम भाव: ${esc(chart.planets.Su.signHi)} (${chart.planets.Su.signNum})</small></div></div>
            <p class="muted-cell" style="margin-top:12px;font-size:12px;line-height:1.6">
              बाहर लिखे 1 से 12 अंक भाव संख्या दर्शाते हैं। किसी भी भाव (जैसे सप्तम या दशम) को सीधे लग्न, चन्द्र और सूर्य तीनों से एक ही त्रिज्या (sector) में देखा जा सकता है।
            </p>
          </div>
        </section>
      </div>
    `;
  }

  /**
   * 7. Tab 5: Shodashvarga Table + Dignity + Vimshopak Bala (Page 6 of PL9 PDF)
   */
  function renderShodashvargaTab(chart, planetColor) {
    const vargas = chart.vargas || {};
    const vDig = chart.vargaDignity || {};
    const vim = chart.vimshopak || {};

    const signRows = VARGA_ORDER.map(vc => {
      const v = vargas[vc];
      if (!v) return '';
      return `<tr>
        <td><strong>${esc(VARGA_SHORT_HI[vc])}</strong></td>
        <td class="mono-cell">${SIGN_SHORT_HI[v.lagnaSignNum]} (${v.lagnaSignNum})</td>
        ${PLANET_CODES_9.map(c => {
          const sn = v.planets[c]?.signNum || 1;
          return `<td class="mono-cell">${SIGN_SHORT_HI[sn]} (${sn})</td>`;
        }).join('')}
      </tr>`;
    }).join('');

    const digRows = VARGA_ORDER.map(vc => {
      const row = vDig[vc];
      if (!row) return '';
      return `<tr>
        <td><strong>${esc(VARGA_SHORT_HI[vc])}</strong></td>
        ${PLANET_CODES_9.map(c => {
          const d = row[c] || { code: 'neutral', hi: 'सम' };
          return `<td><span class="dig-pill ${dignityBadgeClass(d.code)}">${esc(d.hi)}</span></td>`;
        }).join('')}
      </tr>`;
    }).join('');

    const schemes = [
      ['shadvarga', 'षड्वर्ग बल (6 वर्ग)'],
      ['saptavarga', 'सप्तवर्ग बल (7 वर्ग)'],
      ['dashavarga', 'दशवर्ग बल (10 वर्ग)'],
      ['shodashvarga', 'षोडशवर्ग बल (16 वर्ग)']
    ];
    const vimRows = schemes.map(([key, label]) => `
      <tr>
        <td><strong>${label}</strong></td>
        ${PLANET_CODES_9.map(c => {
          const val = Number(vim[key]?.[c] ?? 0);
          const cls = val >= 15 ? 'sb-txt-pass' : (val < 10 ? 'sb-txt-fail' : '');
          return `<td class="mono-cell ${cls}"><strong>${val.toFixed(1)}</strong></td>`;
        }).join('')}
      </tr>
    `).join('');

    return `
      <section class="surface-card studio-panel">
        <div class="surface-head"><div><h2>विंशोपक बल सारणी (20 में से अंक)</h2><p>षड्वर्ग, सप्तवर्ग, दशवर्ग एवं षोडशवर्ग बल</p></div></div>
        <div class="table-wrap studio-table-wrap">
          <table class="data-table studio-table compact-table">
            <thead>
              <tr>
                <th>वर्ग योजना</th>
                ${PLANET_CODES_9.map(c => `<th style="color:${planetColor(c)}">${PLANET_NAME_HI[c]}</th>`).join('')}
              </tr>
            </thead>
            <tbody>${vimRows}</tbody>
          </table>
        </div>
      </section>

      <section class="surface-card studio-panel" style="margin-top:12px">
        <div class="surface-head"><div><h2>षोडशवर्ग राशि सारणी (D1 – D60)</h2><p>सभी 16 वर्गों में लग्न व 9 ग्रहों की राशि स्थिति</p></div></div>
        <div class="table-wrap studio-table-wrap">
          <table class="data-table studio-table compact-table">
            <thead>
              <tr>
                <th>वर्ग</th><th>लग्न</th>
                ${PLANET_CODES_9.map(c => `<th style="color:${planetColor(c)}">${PLANET_SHORT_HI[c]}</th>`).join('')}
              </tr>
            </thead>
            <tbody>${signRows}</tbody>
          </table>
        </div>
      </section>

      <section class="surface-card studio-panel" style="margin-top:12px">
        <div class="surface-head"><div><h2>षोडशवर्ग शुभाशुभ (ग्रह अवस्था / मैत्री)</h2><p>उच्च, मूलत्रिकोण, स्वराशि, मित्र, सम, शत्रु व नीच स्थिति</p></div></div>
        <div class="table-wrap studio-table-wrap">
          <table class="data-table studio-table compact-table">
            <thead>
              <tr>
                <th>वर्ग</th>
                ${PLANET_CODES_9.map(c => `<th style="color:${planetColor(c)}">${PLANET_SHORT_HI[c]}</th>`).join('')}
              </tr>
            </thead>
            <tbody>${digRows}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  /**
   * 8. Tab 6: 3-Level Vimshottari Dasha Explorer (MD -> AD -> PD)
   */
  function renderDasha3LevelTab(chart, tz, expandedMd, expandedAdKey, fmtDate, lang = 'hi') {
    const nowMs = Date.now();
    const mds = chart.vimshottari?.mahadashas || [];
    const activeMd = mds.find(m => m.lordCode === expandedMd) || mds[0];

    const mdTabsHtml = mds.map(md => {
      const isCur = Date.parse(md.startUtc) <= nowMs && nowMs < Date.parse(md.endUtc);
      const isSel = activeMd && md.lordCode === activeMd.lordCode;
      return `
        <button type="button" class="md-chip ${isSel ? 'selected' : ''} ${isCur ? 'current' : ''}" data-select-md="${esc(md.lordCode)}">
          <strong>${esc(lang === 'hi' ? md.lordHi : md.lordCode)}</strong>
          <span>${fmtDate(md.startUtc, tz)} – ${fmtDate(md.endUtc, tz)}</span>
        </button>`;
    }).join('');

    const adCardsHtml = (activeMd?.antardashas || []).map(ad => {
      const adKey = `${activeMd.lordCode}-${ad.lordCode}`;
      const isCurAd = Date.parse(ad.startUtc) <= nowMs && nowMs < Date.parse(ad.endUtc);
      const isOpen = expandedAdKey === adKey || (!expandedAdKey && isCurAd);
      const pds = ad.pratyantardashas || [];
      const pdHtml = isOpen ? `
        <div class="pd-list">
          ${pds.map(pd => {
            const isCurPd = Date.parse(pd.startUtc) <= nowMs && nowMs < Date.parse(pd.endUtc);
            return `<div class="pd-row ${isCurPd ? 'active-dasha' : ''}">
              <span><strong>${esc(`${activeMd.lordShortHi}-${ad.lordShortHi}-${pd.lordShortHi}`)}</strong> ${esc(pd.lordHi)}</span>
              <span class="mono-cell">${fmtDate(pd.startUtc, tz)} — ${fmtDate(pd.endUtc, tz)}</span>
            </div>`;
          }).join('')}
        </div>` : '';

      return `
        <div class="ad-card ${isCurAd ? 'current-ad' : ''}">
          <button type="button" class="ad-card-head" data-toggle-ad="${esc(adKey)}">
            <span>
              <span class="dasha-caret">${isOpen ? '▾' : '▸'}</span>
              <strong>${esc(`${activeMd.lordHi} - ${ad.lordHi}`)}</strong>
              ${isCurAd ? '<span class="live-badge">वर्तमान</span>' : ''}
            </span>
            <span class="mono-cell">${fmtDate(ad.startUtc, tz)} — ${fmtDate(ad.endUtc, tz)}</span>
          </button>
          ${pdHtml}
        </div>`;
    }).join('');

    return `
      <section class="surface-card studio-panel">
        <div class="surface-head">
          <div>
            <h2>विंशोत्तरी दशा (महादशा · अंतरदशा · प्रत्यंतरदशा)</h2>
            <p>जन्म नक्षत्र: ${esc(chart?.planets?.Mo?.nakshatraHi || '—')} (चरण ${chart?.planets?.Mo?.pada || '—'}) · भोग्यकाल: ${esc(chart.panchang?.dashaBalanceHi || '')}</p>
          </div>
        </div>
        <div class="md-chip-strip">${mdTabsHtml}</div>
        <div class="ad-grid">${adCardsHtml}</div>
      </section>
    `;
  }

  /**
   * 9. Branded Multi-Page A4 Hindi PDF HTML Builder
   */
  function buildPrintablePdfHtml(rec, chart, helpers) {
    const { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate } = helpers;
    const plColor = (code) => ({
      Asc: '#6e4500', Su: '#c41e1e', Mo: '#182b45', Ma: '#b81d1d', Me: '#107a32',
      Ju: '#b86200', Ve: '#a61c74', Sa: '#1640a6', Ra: '#2e2b4f', Ke: '#4a3219'
    }[code] || '#1b2416');

    const appBrandName = getAppBrandName();
    const tz = rec.timezone || chart.meta?.timezone || 'Asia/Kolkata';
    const d1Svg = renderNorthIndianSvg(buildD1HouseData(chart), true);
    const d9Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D9'), false);
    const chandraSvg = renderNorthIndianSvg(buildChandraHouseData(chart, 'hi'), true);
    const sripatiSvg = renderNorthIndianSvg(buildSripatiHouseData(chart, 'hi'), true);
    const sudarshanaSvg = renderSudarshanaSvg(chart, plColor);
    const shadbalaHtml = renderShadbalaBarChart(chart.shadbala, false, { includeBhavbala: false });

    const allBodies = [chart.lagna, ...PLANET_CODES_9.map(k => chart.planets[k])];
    const planetRows = allBodies.map(b => {
      const va = `${b.retrograde && b.planetCode !== 'Ra' && b.planetCode !== 'Ke' ? 'व' : ''}${b.combust ? 'अ' : ''}` || '—';
      return `<tr>
        <td style="color:${plColor(b.planetCode)};font-weight:700">${esc(b.nameHi)}</td>
        <td>${va}</td>
        <td>${esc(b.signHi)} (${b.signNum})</td>
        <td class="mono">${esc(b.dms)}</td>
        <td class="mono">${esc(b.speedDms || '—')}</td>
        <td>${esc(b.nakshatraHi)}·${b.pada}</td>
        <td>${esc(b.signLordHi || '—')}</td>
        <td>${esc(b.nakLordHi || '—')}</td>
        <td>${esc(b.kp?.subLordHi || '—')}</td>
        <td>${esc(b.kp?.subSubLordHi || '—')}</td>
        <td>${esc(b.dignity?.hi || '—')}</td>
        <td>${esc(b.baladiAvastha || '—')}</td>
        <td>${esc(b.charaKaraka?.code || '—')}</td>
      </tr>`;
    }).join('');

    const av = chart.avakahada || {};
    const pa = chart.panchang || {};
    const bhavaRows = (chart.sripati?.bhavas || []).map(b => `
      <tr>
        <td><strong>भाव ${b.houseNumber}</strong></td>
        <td>${esc(b.arambha.signHi)} ${esc(b.arambha.dms)}</td>
        <td><strong>${esc(b.madhya.signHi)} ${esc(b.madhya.dms)}</strong></td>
        <td>${esc(b.anta.signHi)} ${esc(b.anta.dms)}</td>
      </tr>`).join('');

    const vim = chart.vimshopak || {};
    const vargas = chart.vargas || {};
    const vargaSignRows = VARGA_ORDER.map(vc => {
      const v = vargas[vc];
      if (!v) return '';
      return `<tr><td><strong>${esc(VARGA_SHORT_HI[vc])}</strong></td><td>${SIGN_SHORT_HI[v.lagnaSignNum]}</td>${PLANET_CODES_9.map(c => `<td>${SIGN_SHORT_HI[v.planets[c].signNum]}</td>`).join('')}</tr>`;
    }).join('');

    const dashaCards = (chart.vimshottari?.mahadashas || []).map(md => `
      <div class="pdf-md-box">
        <div class="pdf-md-head"><strong>${esc(md.lordHi)} महादशा</strong><span>${fmtDashaDate(md.startUtc, tz)} – ${fmtDashaDate(md.endUtc, tz)}</span></div>
        <table class="pdf-mini-table">
          <tbody>
            ${md.antardashas.map(ad => `<tr><td>${esc(ad.lordHi)}</td><td class="mono">${fmtDashaDate(ad.startUtc, tz)} – ${fmtDashaDate(ad.endUtc, tz)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>`).join('');

    return `<!doctype html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<title>${esc(appBrandName)} — ${esc(rec.display_name)}</title>
<style>
  @page { size: A4; margin: 11mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: 'Nirmala UI', 'Mangal', 'Segoe UI', sans-serif; color: #2B1B12; background: #fff; font-size: 10.5px; line-height: 1.38; }
  .pdf-page { page-break-after: always; position: relative; }
  .pdf-page:last-child { page-break-after: auto; }
  .pdf-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #7A1E1E; padding-bottom: 6px; margin-bottom: 10px; }
  .pdf-brand { font-size: 16px; font-weight: 800; color: #7A1E1E; }
  .pdf-brand small { display: block; font-size: 9.5px; font-weight: 600; color: #7A1E1E; }
  .pdf-meta { text-align: right; font-size: 10px; color: #4A3326; }
  h2 { font-size: 12.5px; color: #7A1E1E; background: #FAF6EE; border: 1px solid #C48B28; padding: 4px 8px; margin: 8px 0 6px; border-radius: 4px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 6px; }
  th, td { border: 1px solid #DFD0B4; padding: 3.5px 5px; text-align: left; }
  th { background: #FAF6EE; color: #7A1E1E; font-weight: 700; }
  tr:nth-child(even) td { background: #FDFBF7; }
  .mono { font-family: Consolas, monospace; font-size: 9.5px; }
  .chart-box { border: 1px solid #C48B28; border-radius: 6px; padding: 6px; text-align: center; background: #fff; }
  .chart-box svg { width: 100%; max-width: 245px; height: auto; display: block; margin: 0 auto; }
  .ni-frame { fill: #FAF6EE; stroke: #7A1E1E; stroke-width: 2.5; }
  .ni-inner-frame { fill: none; stroke: #8B4513; stroke-width: 1.1; }
  .ni-line, .ni-diamond { fill: none !important; stroke: #8B4513; stroke-width: 1.3; }
  .ni-sign-num { fill: #2c2216; font-size: 12px; font-weight: 800; }
  .ni-planet { font-size: 13px; font-weight: 700; }
  .ni-deg { fill: #262626; font-size: 10px; font-weight: 600; }
  .ni-flag { font-size: 9.5px; }
  .shadbala-svg { width: 100%; max-width: 440px; height: auto; display: block; margin: 0 auto; }
  .sb-grid-line { stroke: #E6D8BE; stroke-width: 1; }
  .sb-threshold-line { stroke: #D96B16; stroke-width: 1.4; stroke-dasharray: 4 3; }
  .sb-axis-line { stroke: #6E5544; stroke-width: 1.2; }
  .sb-axis-label { fill: #6E5544; font-size: 9.5px; }
  .sb-bar-pass { fill: #2E6B4E; }
  .sb-bar-fail { fill: #7A1E1E; }
  .sb-val-label { font-size: 10px; font-weight: 700; fill: #2B1B12; }
  .sb-planet-label { font-size: 12px; font-weight: 700; fill: #7A1E1E; }
  .sb-legend { display: flex; gap: 14px; justify-content: center; font-size: 9.5px; margin: 3px 0 6px; }
  .sb-dot { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 4px; }
  .sb-dot.pass { background: #2E6B4E; }
  .sb-dot.fail { background: #7A1E1E; }
  .sb-txt-pass { color: #2E6B4E; }
  .sb-txt-fail { color: #7A1E1E; }
  .sudarshana-svg { width: 100%; max-width: 420px; height: auto; display: block; margin: 8px auto; }
  .sud-ring-3 { fill: #FAF6EE; stroke: #7A1E1E; stroke-width: 1.8; }
  .sud-ring-2 { fill: #FDF8EE; stroke: #7A1E1E; stroke-width: 1.5; }
  .sud-ring-1 { fill: #FFFFFF; stroke: #7A1E1E; stroke-width: 1.5; }
  .sud-center-circle { fill: #FAF6EE; stroke: #D96B16; stroke-width: 1.8; }
  .sud-spoke { stroke: #8B4513; stroke-width: 1.1; }
  .sud-sign-num { fill: #493823; font-size: 10.5px; font-weight: 800; }
  .sud-planets { font-size: 11px; font-weight: 700; }
  .sud-house-num { fill: #7A1E1E; font-size: 11px; font-weight: 800; }
  .sud-om { fill: #D96B16; font-size: 26px; font-weight: 800; }
  .pdf-md-box { border: 1px solid #D8C39E; border-radius: 4px; overflow: hidden; break-inside: avoid; }
  .pdf-md-head { display: flex; justify-content: space-between; background: #FAF6EE; padding: 3px 6px; font-size: 9.5px; color: #7A1E1E; }
  .pdf-mini-table { margin: 0; font-size: 9px; }
  .pdf-mini-table td { padding: 2px 5px; border-left: 0; border-right: 0; }
  .pdf-footer { margin-top: 8px; padding-top: 4px; border-top: 1px solid #DFD0B4; font-size: 9px; color: #6E5544; display: flex; justify-content: space-between; }
</style>
</head>
<body>

<section class="pdf-page">
  <div class="pdf-header">
    <div class="pdf-brand">${esc(appBrandName)} <small>पं. अंकित शर्मा · वैदिक ज्योतिष एवं अनुष्ठान केंद्र</small></div>
    <div class="pdf-meta"><strong>${esc(rec.display_name)}</strong><br>${esc(niceDate(rec.birth_date))} · ${esc(rec.birth_time || '')} · ${esc(rec.place_name || '')}</div>
  </div>
  <h2>जन्म विवरण, पंचांगादि एवं अवकहडा चक्र</h2>
  <div class="grid-3">
    <table>
      <tr><th colspan="2">जन्म विवरण</th></tr>
      <tr><td>नाम</td><td><strong>${esc(rec.display_name)}</strong></td></tr>
      <tr><td>तारीख</td><td>${esc(niceDate(rec.birth_date))}</td></tr>
      <tr><td>समय</td><td>${esc(rec.birth_time || '')}</td></tr>
      <tr><td>स्थान</td><td>${esc(rec.place_name || '')}</td></tr>
      <tr><td>अक्षांश/देशांतर</td><td class="mono">${Number(rec.latitude || 0).toFixed(4)}°N, ${Number(rec.longitude || 0).toFixed(4)}°E</td></tr>
      <tr><td>अयनांश</td><td>${esc(chart.meta?.ayanamsaDms || '')} (True Citra)</td></tr>
      <tr><td>लग्न</td><td>${esc(chart.lagna.signHi)} ${esc(chart.lagna.dms)}</td></tr>
    </table>
    <table>
      <tr><th colspan="2">जन्मकालीन पंचांग</th></tr>
      <tr><td>वार / पक्ष</td><td>${esc(pa.varaHi)} · ${esc(pa.pakshaHi)}</td></tr>
      <tr><td>तिथि</td><td>${esc(pa.tithiHi)}</td></tr>
      <tr><td>नक्षत्र</td><td>${esc(pa.nakshatraHi)}</td></tr>
      <tr><td>योग / करण</td><td>${esc(pa.yogaHi)} · ${esc(pa.karanaHi)}</td></tr>
      <tr><td>विक्रम / शक संवत्</td><td>${esc(pa.vikramSamvat)} / ${esc(pa.shakaSamvat)}</td></tr>
      <tr><td>अयन / ऋतु</td><td>${esc(pa.ayanaHi)} · ${esc(pa.rituHi)}</td></tr>
      <tr><td>दशा भोग्यकाल</td><td>${esc(pa.dashaBalanceHi)}</td></tr>
    </table>
    <table>
      <tr><th colspan="2">अवकहडा चक्र</th></tr>
      <tr><td>वर्ण / वश्य</td><td>${esc(av.varna)} · ${esc(av.vashya)}</td></tr>
      <tr><td>योनि / गण</td><td>${esc(av.yoni)} · ${esc(av.gana)}</td></tr>
      <tr><td>नाड़ी / युञ्जा</td><td>${esc(av.nadi)} · ${esc(av.yunja)}</td></tr>
      <tr><td>चन्द्र राशि / स्वामी</td><td>${esc(av.rashi)} · ${esc(av.rashiLord)}</td></tr>
      <tr><td>तत्त्व / नामाक्षर</td><td>${esc(av.tatva)} · <strong>${esc(av.namakshar)}</strong></td></tr>
      <tr><td>राशि / नक्षत्र पाया</td><td>${esc(av.rashiPaya)} · ${esc(av.nakshatraPaya)}</td></tr>
    </table>
  </div>

  <h2>जन्म कुण्डली (D1) एवं नवमांश कुण्डली (D9)</h2>
  <div class="grid-2">
    <div class="chart-box"><strong>जन्म कुण्डली (लग्न: ${esc(chart.lagna.signHi)})</strong>${d1Svg}</div>
    <div class="chart-box"><strong>नवमांश कुण्डली (D9)</strong>${d9Svg}</div>
  </div>
  <div class="pdf-footer"><span>${esc(appBrandName)} · ऑफ़लाइन Swiss Ephemeris गणना</span><span>पृष्ठ 1</span></div>
</section>

<section class="pdf-page">
  <div class="pdf-header">
    <div class="pdf-brand">${esc(appBrandName)}</div>
    <div class="pdf-meta">${esc(rec.display_name)} · ग्रह स्पष्ट एवं षड्बल</div>
  </div>
  <h2>सम्पूर्ण ग्रह स्पष्ट, के.पी. उप-स्वामी, अवस्था एवं चर कारक</h2>
  <table>
    <thead>
      <tr><th>ग्रह</th><th>व/अ</th><th>राशि</th><th>अंश</th><th>गति</th><th>नक्षत्र/पद</th><th>रा.स्वा.</th><th>न.स्वा.</th><th>उप</th><th>उप-उप</th><th>शुभाशुभ</th><th>अवस्था</th><th>कारक</th></tr>
    </thead>
    <tbody>${planetRows}</tbody>
  </table>
  <h2>षड्बल विश्लेषण (BPHS)</h2>
  ${shadbalaHtml}
  <div class="pdf-footer"><span>${esc(appBrandName)}</span><span>पृष्ठ 2</span></div>
</section>

<section class="pdf-page">
  <div class="pdf-header">
    <div class="pdf-brand">${esc(appBrandName)}</div>
    <div class="pdf-meta">${esc(rec.display_name)} · चन्द्र कुण्डली एवं श्रीपति भाव चलित</div>
  </div>
  <h2>चन्द्र कुण्डली एवं श्रीपति भाव चलित</h2>
  <div class="grid-2">
    <div class="chart-box"><strong>चन्द्र कुण्डली</strong>${chandraSvg}</div>
    <div class="chart-box"><strong>श्रीपति भाव चलित</strong>${sripatiSvg}</div>
  </div>
  <h2>श्रीपति भाव स्पष्ट सारणी</h2>
  <table>
    <thead><tr><th>भाव</th><th>भाव आरम्भ</th><th>भाव मध्य</th><th>भाव अन्त</th></tr></thead>
    <tbody>${bhavaRows}</tbody>
  </table>
  <div class="pdf-footer"><span>${esc(appBrandName)}</span><span>पृष्ठ 3</span></div>
</section>

<section class="pdf-page">
  <div class="pdf-header">
    <div class="pdf-brand">${esc(appBrandName)}</div>
    <div class="pdf-meta">${esc(rec.display_name)} · सुदर्शन चक्र एवं षोडशवर्ग</div>
  </div>
  <h2>सुदर्शन चक्र (आंतरिक: लग्न · मध्य: चन्द्र · बाह्य: सूर्य)</h2>
  <div style="text-align:center">${sudarshanaSvg}</div>
  <h2>विंशोपक बल (20 में से अंक)</h2>
  <table>
    <thead><tr><th>योजना</th>${PLANET_CODES_9.map(c => `<th>${PLANET_SHORT_HI[c]}</th>`).join('')}</tr></thead>
    <tbody>
      <tr><td>षड्वर्ग (6)</td>${PLANET_CODES_9.map(c => `<td class="mono">${Number(vim.shadvarga?.[c] ?? 0).toFixed(1)}</td>`).join('')}</tr>
      <tr><td>सप्तवर्ग (7)</td>${PLANET_CODES_9.map(c => `<td class="mono">${Number(vim.saptavarga?.[c] ?? 0).toFixed(1)}</td>`).join('')}</tr>
      <tr><td>दशवर्ग (10)</td>${PLANET_CODES_9.map(c => `<td class="mono">${Number(vim.dashavarga?.[c] ?? 0).toFixed(1)}</td>`).join('')}</tr>
      <tr><td>षोडशवर्ग (16)</td>${PLANET_CODES_9.map(c => `<td class="mono">${Number(vim.shodashvarga?.[c] ?? 0).toFixed(1)}</td>`).join('')}</tr>
    </tbody>
  </table>
  <div class="pdf-footer"><span>${esc(appBrandName)}</span><span>पृष्ठ 4</span></div>
</section>

<section class="pdf-page">
  <div class="pdf-header">
    <div class="pdf-brand">${esc(appBrandName)}</div>
    <div class="pdf-meta">${esc(rec.display_name)} · षोडशवर्ग एवं विंशोत्तरी दशा</div>
  </div>
  <h2>षोडशवर्ग राशि सारणी (D1 – D60)</h2>
  <table>
    <thead><tr><th>वर्ग</th><th>लग्न</th>${PLANET_CODES_9.map(c => `<th>${PLANET_SHORT_HI[c]}</th>`).join('')}</tr></thead>
    <tbody>${vargaSignRows}</tbody>
  </table>
  <h2>विंशोत्तरी महादशा एवं अंतरदशा</h2>
  <div class="grid-3">${dashaCards}</div>
  <div class="pdf-footer"><span>${esc(appBrandName)} · पं. अंकित शर्मा</span><span>पृष्ठ 5</span></div>
</section>

</body>
</html>`;
  }

  const exported = {
    dignityBadgeClass,
    renderShadbalaBarChart,
    renderBhavbalaCard,
    renderMainShadbalaTab,
    buildChandraHouseData,
    buildSripatiHouseData,
    renderSudarshanaSvg,
    renderPanchangAvakahadaTab,
    renderChandraSripatiTab,
    renderSudarshanaTab,
    renderShodashvargaTab,
    renderDasha3LevelTab,
    buildPrintablePdfHtml
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  global.StudioViews = exported;
})(typeof window !== 'undefined' ? window : globalThis);
