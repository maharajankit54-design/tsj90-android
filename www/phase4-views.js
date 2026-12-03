'use strict';

/**
 * Astro Ankit Jyotish — Phase 4 UI Views
 *  - Ashtakavarga (BAV 7x12 + SAV North Indian SVG + 28-point Bar Chart)
 *  - Yoga Research (Panchamahapurusha, Rajayoga, Vipareeta, Neechabhanga, Doshas)
 *  - 36-Guna Ashtakoota Kundli Milan + Manglik Compatibility
 *  - Live Gochar (Transit) SVG + Natal Comparison + Sade Sati / Dhaiya
 */
(function attachPhase4Views(global) {
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_SHORT_HI = {
    Asc: 'ल', Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के'
  };
  const PLANET_NAME_HI = {
    Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि'
  };
  const PRASTARA_CONTRIB_8 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Asc'];
  const PRASTARA_CONTRIB_NAME_HI = {
    Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Asc: 'लग्न'
  };
  const PRASTARA_SIGN_SHORT_HI = [
    '', 'मेष', 'वृष', 'मिथु', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चि', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];
  // Standard BPHS Bhinnashtakavarga benefic bindu relative houses (1-indexed from each contributor)
  const PRASTARA_BAV_TABLES = {
    Su: {
      Su:  [1, 2, 4, 7, 8, 9, 10, 11],
      Mo:  [3, 6, 10, 11],
      Ma:  [1, 2, 4, 7, 8, 9, 10, 11],
      Me:  [3, 5, 6, 9, 10, 11, 12],
      Ju:  [5, 6, 9, 11],
      Ve:  [6, 7, 12],
      Sa:  [1, 2, 4, 7, 8, 9, 10, 11],
      Asc: [3, 4, 6, 10, 11, 12]
    },
    Mo: {
      Su:  [3, 6, 7, 8, 10, 11],
      Mo:  [1, 3, 6, 7, 10, 11],
      Ma:  [2, 3, 5, 6, 9, 10, 11],
      Me:  [1, 3, 4, 5, 7, 8, 10, 11],
      Ju:  [1, 4, 7, 8, 10, 11, 12],
      Ve:  [3, 4, 5, 7, 9, 10, 11],
      Sa:  [3, 5, 6, 11],
      Asc: [3, 6, 10, 11]
    },
    Ma: {
      Su:  [3, 5, 6, 10, 11],
      Mo:  [3, 6, 11],
      Ma:  [1, 2, 4, 7, 8, 10, 11],
      Me:  [3, 5, 6, 11],
      Ju:  [6, 10, 11, 12],
      Ve:  [6, 8, 11, 12],
      Sa:  [1, 4, 7, 8, 9, 10, 11],
      Asc: [1, 3, 6, 10, 11]
    },
    Me: {
      Su:  [5, 6, 9, 11, 12],
      Mo:  [2, 4, 6, 8, 10, 11],
      Ma:  [1, 2, 4, 7, 8, 9, 10, 11],
      Me:  [1, 3, 5, 6, 9, 10, 11, 12],
      Ju:  [6, 8, 11, 12],
      Ve:  [1, 2, 3, 4, 5, 8, 9, 11],
      Sa:  [1, 2, 4, 7, 8, 9, 10, 11],
      Asc: [1, 2, 4, 6, 8, 10, 11]
    },
    Ju: {
      Su:  [1, 2, 3, 4, 7, 8, 9, 10, 11],
      Mo:  [2, 5, 7, 9, 11],
      Ma:  [1, 2, 4, 7, 8, 10, 11],
      Me:  [1, 2, 4, 5, 6, 9, 10, 11],
      Ju:  [1, 2, 3, 4, 7, 8, 10, 11],
      Ve:  [2, 5, 6, 9, 10, 11],
      Sa:  [3, 5, 6, 12],
      Asc: [1, 2, 4, 5, 6, 7, 9, 10, 11]
    },
    Ve: {
      Su:  [8, 11, 12],
      Mo:  [1, 2, 3, 4, 5, 8, 9, 11, 12],
      Ma:  [3, 5, 6, 9, 11, 12],
      Me:  [3, 5, 6, 9, 11],
      Ju:  [5, 8, 9, 10, 11],
      Ve:  [1, 2, 3, 4, 5, 8, 9, 10, 11],
      Sa:  [3, 4, 5, 8, 9, 10, 11],
      Asc: [1, 2, 3, 4, 5, 8, 9, 11]
    },
    Sa: {
      Su:  [1, 2, 4, 7, 8, 10, 11],
      Mo:  [3, 6, 11],
      Ma:  [3, 5, 6, 10, 11, 12],
      Me:  [6, 8, 9, 10, 11, 12],
      Ju:  [5, 6, 11, 12],
      Ve:  [6, 11, 12],
      Sa:  [3, 5, 6, 11],
      Asc: [1, 3, 4, 6, 10, 11]
    }
  };

  function resolvePrastarashtakavarga(chart) {
    const attached = chart?.prastarashtakavarga;
    const attachedTables = attached?.tables || (attached?.Su ? attached : null);
    if (attachedTables && attachedTables.Su && Array.isArray(attachedTables.Su.contributors)) {
      return {
        tables: attachedTables,
        grandTotal: attached?.grandTotal || PLANET_CODES_7.reduce((s, p) => s + Number(attachedTables[p]?.grandTotal || 0), 0)
      };
    }

    const refSign = {};
    const ascSign = Number(chart?.lagna?.signNum);
    if (Number.isFinite(ascSign) && ascSign >= 1 && ascSign <= 12) refSign.Asc = ascSign;
    for (const c of PLANET_CODES_7) {
      const sn = Number(chart?.planets?.[c]?.signNum);
      if (Number.isFinite(sn) && sn >= 1 && sn <= 12) refSign[c] = sn;
    }

    const tables = {};
    let grandTotal = 0;
    for (const pCode of PLANET_CODES_7) {
      const rules = PRASTARA_BAV_TABLES[pCode];
      const rashiTotals = new Array(12).fill(0);
      const contributors = PRASTARA_CONTRIB_8.map(contrib => {
        const baseSign = refSign[contrib];
        const rashis = new Array(12).fill(0);
        if (Number.isFinite(baseSign)) {
          for (const relH of rules[contrib]) {
            const targetIdx = (baseSign - 1 + (relH - 1)) % 12;
            rashis[targetIdx] = 1;
            rashiTotals[targetIdx] += 1;
          }
        }
        const total = rashis.reduce((a, b) => a + b, 0);
        return {
          contributorCode: contrib,
          contributorHi: PRASTARA_CONTRIB_NAME_HI[contrib],
          rashis,
          total
        };
      });
      const planetTotal = rashiTotals.reduce((a, b) => a + b, 0);
      grandTotal += planetTotal;
      tables[pCode] = {
        planetCode: pCode,
        nameHi: PLANET_NAME_HI[pCode],
        contributors,
        rashiTotals,
        grandTotal: planetTotal
      };
    }
    return { tables, grandTotal };
  }

  function renderPrastaraDetailsSection(chart, planetColor) {
    const pr = resolvePrastarashtakavarga(chart);
    const signHeaders = Array.from({ length: 12 }, (_, idx) => {
      const sNum = idx + 1;
      return `<th style="text-align:center;min-width:34px">${sNum}<br><small>${PRASTARA_SIGN_SHORT_HI[sNum]}</small></th>`;
    }).join('');

    const planetCards = PLANET_CODES_7.map(pCode => {
      const tbl = pr.tables[pCode];
      if (!tbl) return '';
      const pSignNum = Number(chart?.planets?.[pCode]?.signNum || 0);
      const pSignLabel = pSignNum ? ` · जन्म राशि: ${PRASTARA_SIGN_SHORT_HI[pSignNum]} (${pSignNum})` : '';
      const contribRows = (tbl.contributors || []).map(row => {
        const cCode = row.contributorCode;
        const cName = row.contributorHi || PRASTARA_CONTRIB_NAME_HI[cCode] || cCode;
        const cells = (row.rashis || []).map(v => {
          const isOne = Number(v) === 1;
          return `<td class="mono-cell ${isOne ? 'sb-txt-pass' : ''}" style="text-align:center;${isOne ? 'font-weight:700;background:#F3FAF5;' : 'color:#B8A896;'}">${isOne ? '1' : '0'}</td>`;
        }).join('');
        return `
          <tr>
            <td><strong style="color:${planetColor(cCode)}">${esc(cName)}</strong> <span style="color:#8A725E;font-size:11px">(${esc(cCode)})</span></td>
            ${cells}
            <td class="mono-cell" style="text-align:center;font-weight:700">${Number(row.total ?? 0)}</td>
          </tr>`;
      }).join('');

      const totalCells = (tbl.rashiTotals || []).map(v => {
        const n = Number(v || 0);
        const cls = n >= 5 ? 'sb-txt-pass' : (n <= 2 ? 'sb-txt-fail' : '');
        return `<td class="mono-cell ${cls}" style="text-align:center"><strong>${n}</strong></td>`;
      }).join('');

      return `
        <div style="border:1px solid #E2D1B3;border-radius:8px;background:#FFFDF9;margin-bottom:12px;overflow:hidden">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#FAF6EE;border-bottom:1px solid #E2D1B3">
            <div>
              <strong style="color:${planetColor(pCode)};font-size:14px">${esc(PLANET_NAME_HI[pCode])} प्रस्ताराष्टकवर्ग (${pCode})</strong>
              <span style="color:#6E5544;font-size:12px">${esc(pSignLabel)}</span>
            </div>
            <span class="pill-soon">कुल: ${Number(tbl.grandTotal ?? 0)} बिन्दु</span>
          </div>
          <div class="table-wrap studio-table-wrap">
            <table class="data-table studio-table compact-table">
              <thead>
                <tr>
                  <th style="min-width:92px">योगदानकर्ता</th>
                  ${signHeaders}
                  <th style="text-align:center">योग</th>
                </tr>
              </thead>
              <tbody>
                ${contribRows}
                <tr class="sb-total-row">
                  <td><strong>कुल बिन्दु</strong></td>
                  ${totalCells}
                  <td class="mono-cell" style="text-align:center"><strong>${Number(tbl.grandTotal ?? 0)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>`;
    }).join('');

    return `
      <section class="surface-card studio-panel" style="margin-top:12px">
        <details class="prastara-details">
          <summary style="list-style:none;cursor:pointer;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;background:#FAF6EE;border-radius:8px">
            <div>
              <h2 style="margin:0;font-size:15.5px;color:#7A1E1E">▸ प्रस्ताराष्टकवर्ग (Prastarashtakavarga — ग्रहवार 8 योगदानकर्ता × 12 राशि)</h2>
              <p style="margin:3px 0 0;font-size:12px;color:#6E5544">प्रत्येक ग्रह के लिए सूर्य, चन्द्र, मंगल, बुध, गुरु, शुक्र, शनि व लग्न से 12 राशियों में 1/0 शुभ बिन्दु मैट्रिक्स (कुल ${pr.grandTotal} बिन्दु)</p>
            </div>
            <span class="pill-soon">7 ग्रह × 8 योगदानकर्ता</span>
          </summary>
          <div style="padding:12px 14px 4px;border-top:1px solid #E8D9BE">
            ${planetCards}
          </div>
        </details>
      </section>`;
  }

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));
  }

  /**
   * 1. Ashtakavarga Tab (SAV North Indian SVG + Bar Chart + BAV 7x12 Table)
   */
  function renderAshtakavargaTab(chart, planetColor) {
    const av = chart.ashtakavarga;
    if (!av) return '<div class="empty-state">अष्टकवर्ग डेटा लोड करने के लिए ऊपर "पुनः गणना करें" दबाएँ।</div>';

    // North Indian SAV Diamond SVG showing House Sign + Big Bindu count
    const signCoords = {
      1:[200,174], 2:[100,74], 3:[74,100], 4:[174,200], 5:[74,300], 6:[100,326],
      7:[200,226], 8:[300,326], 9:[326,300], 10:[226,200], 11:[326,100], 12:[300,74]
    };
    const binduCenters = {
      1:[200,98], 2:[100,40], 3:[42,100], 4:[102,200], 5:[42,300], 6:[100,360],
      7:[200,302], 8:[300,360], 9:[358,300], 10:[298,200], 11:[358,100], 12:[300,40]
    };
    let signSvg = '';
    let binduSvg = '';
    for (const h of av.savByHouse) {
      const [sx, sy] = signCoords[h.house];
      const [bx, by] = binduCenters[h.house];
      signSvg += `<text x="${sx}" y="${sy}" class="ni-sign-num" fill="#7A1E1E" text-anchor="middle" dominant-baseline="middle">${h.signNum}</text>`;
      const cls = h.bindus >= 30 ? 'sav-high' : (h.bindus < 25 ? 'sav-low' : 'sav-mid');
      binduSvg += `<text x="${bx}" y="${by}" class="sav-num ${cls}" text-anchor="middle" dominant-baseline="middle">${h.bindus}</text>`;
    }
    const savSvg = `
      <svg viewBox="0 0 400 400" class="ni-chart-svg" role="img" aria-label="Sarvashtakavarga Chart">
        <rect x="4" y="4" width="392" height="392" rx="4" fill="#FFFDF9" stroke="#7A1E1E" stroke-width="2" class="ni-frame"/>
        <rect x="9" y="9" width="382" height="382" fill="none" stroke="#C48B28" stroke-width="1" class="ni-inner-frame"/>
        <line x1="9" y1="9" x2="391" y2="391" stroke="#C48B28" stroke-width="1.25" class="ni-line"/>
        <line x1="391" y1="9" x2="9" y2="391" stroke="#C48B28" stroke-width="1.25" class="ni-line"/>
        <polygon points="200,9 391,200 200,391 9,200" fill="none" stroke="#7A1E1E" stroke-width="1.4" class="ni-diamond"/>
        ${signSvg}
        ${binduSvg}
      </svg>`;

    // SAV 12-house bar chart with 28-bindu reference line
    const chartW = 480, chartH = 215, padL = 32, padR = 12, padT = 22, padB = 34;
    const plotW = chartW - padL - padR, plotH = chartH - padT - padB;
    const maxB = Math.max(40, ...av.savByHouse.map(h => h.bindus + 3));
    const yFor = (v) => padT + plotH - (v / maxB) * plotH;
    const y28 = yFor(28);
    const slotW = plotW / 12;
    const barW = slotW * 0.62;
    const bars = av.savByHouse.map((h, i) => {
      const x = padL + i * slotW + (slotW - barW) / 2;
      const y = yFor(h.bindus);
      const bh = Math.max(2, padT + plotH - y);
      const cls = h.bindus >= 28 ? 'sb-bar-pass' : 'sb-bar-fail';
      return `
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="2.5" class="${cls}" />
        <text x="${(x + barW/2).toFixed(1)}" y="${(y - 4).toFixed(1)}" class="sb-val-label" text-anchor="middle">${h.bindus}</text>
        <text x="${(x + barW/2).toFixed(1)}" y="${chartH - 12}" class="sb-axis-label" text-anchor="middle">भा.${h.house}</text>
      `;
    }).join('');

    const barSvg = `
      <svg viewBox="0 0 ${chartW} ${chartH}" class="shadbala-svg" role="img" aria-label="SAV Bar Chart">
        <line x1="${padL}" y1="${y28.toFixed(1)}" x2="${chartW - padR}" y2="${y28.toFixed(1)}" class="sb-threshold-line"/>
        <text x="${padL - 5}" y="${(y28 + 3).toFixed(1)}" class="sb-axis-label" text-anchor="end">28</text>
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" class="sb-axis-line"/>
        <line x1="${padL}" y1="${padT + plotH}" x2="${chartW - padR}" y2="${padT + plotH}" class="sb-axis-line"/>
        ${bars}
      </svg>`;

    // Bhinnashtakavarga 7x12 table (House 1..12 columns)
    const bavRows = PLANET_CODES_7.map(c => `
      <tr>
        <td><strong style="color:${planetColor(c)}">${PLANET_NAME_HI[c]}</strong></td>
        ${av.bavByHouse[c].map(v => `<td class="mono-cell ${v >= 5 ? 'sb-txt-pass' : (v <= 2 ? 'sb-txt-fail' : '')}" style="text-align:center">${v}</td>`).join('')}
        <td class="mono-cell" style="text-align:center"><strong>${av.planetTotals[c]}</strong></td>
      </tr>`).join('');

    return `
      <div class="studio-grid">
        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>सर्वाष्टकवर्ग कुंडली (SAV)</h2><p>कुल बिन्दु: ${av.grandTotal} (28+ बिन्दु शुभ फलदायी)</p></div>
            <span class="pill-soon">उत्तर भारतीय</span>
          </div>
          <div class="chart-stage">${savSvg}</div>
        </section>

        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>भावानुसार सर्वाष्टकवर्ग बल</h2><p>28 बिन्दु मानक रेखा (हरा ≥ 28 · लाल &lt; 28)</p></div>
            <span class="pill-soon">12 भाव</span>
          </div>
          <div style="padding:12px">${barSvg}
            <div class="sb-legend">
              <span><i class="sb-dot pass"></i> बली भाव (≥ 28)</span>
              <span><i class="sb-dot fail"></i> मध्यम/कमज़ोर (&lt; 28)</span>
            </div>
          </div>
        </section>
      </div>

      <section class="surface-card studio-panel" style="margin-top:12px">
        <div class="surface-head">
          <div><h2>भिन्नाष्टकवर्ग सारणी (BAV · 7 ग्रह × 12 भाव)</h2><p>लग्न से क्रमशः भाव 1 से भाव 12 तक प्रत्येक ग्रह के शुभ बिन्दु</p></div>
        </div>
        <div class="table-wrap studio-table-wrap">
          <table class="data-table studio-table compact-table">
            <thead>
              <tr>
                <th>ग्रह</th>
                ${av.savByHouse.map(h => `<th style="text-align:center">भा.${h.house}<br><small>${h.signHi}</small></th>`).join('')}
                <th style="text-align:center">योग</th>
              </tr>
            </thead>
            <tbody>
              ${bavRows}
              <tr class="sb-total-row">
                <td><strong>सर्वाष्टकवर्ग</strong></td>
                ${av.savByHouse.map(h => `<td class="mono-cell ${h.bindus >= 28 ? 'sb-txt-pass' : 'sb-txt-fail'}" style="text-align:center"><strong>${h.bindus}</strong></td>`).join('')}
                <td class="mono-cell" style="text-align:center"><strong>${av.grandTotal}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      ${renderPrastaraDetailsSection(chart, planetColor)}
    `;
  }

  /**
   * 2. Yoga Research Page (Sidebar: योग अनुसंधान)
   */
  function renderYogaPage(rec, chart, charts) {
    const selector = charts.length
      ? `<select id="yogaChartSelect" class="studio-select">${charts.map(c =>
          `<option value="${esc(c.id)}" ${c.id === rec?.id ? 'selected' : ''}>${esc(c.display_name)} · ${esc(c.birth_date || '')}</option>`
        ).join('')}</select>` : '';

    if (!rec || !chart) {
      return `<div class="page-heading"><div><div class="eyebrow">ASTRO ANKIT JYOTISH</div><h1>योग अनुसंधान केन्द्र</h1><p>पाराशरी राजयोग, महापुरुष योग, धनयोग एवं दोष विश्लेषण</p></div></div>
        <div class="empty-state">योग देखने के लिए पहले कोई कुंडली बनाएँ या चुनें।</div>`;
    }

    const yObj = chart.yogas || { yogas: [], manglik: null };
    const list = yObj.yogas || [];
    const rajaCount = list.filter(y => y.type === 'rajayoga').length;
    const shubhCount = list.filter(y => y.type === 'shubh').length;
    const doshaCount = list.filter(y => y.type === 'dosha').length;

    const cardsHtml = list.length ? list.map(y => `
      <article class="surface-card yoga-card yoga-${esc(y.type)}">
        <div class="yoga-head">
          <div>
            <span class="yoga-cat">${esc(y.category)}</span>
            <h3>${esc(y.nameHi)}</h3>
          </div>
          <div class="yoga-planets">${(y.planets || []).map(pl => `<span class="pill-soon">${esc(pl)}</span>`).join('')}</div>
        </div>
        <p>${esc(y.descriptionHi)}</p>
      </article>`).join('') : '<div class="empty-state">इस कुंडली में प्रमुख मानक योग सूचीबद्ध नहीं हुए।</div>';

    return `
      <div class="page-heading">
        <div><div class="eyebrow">ASTRO ANKIT JYOTISH</div><h1>योग अनुसंधान केन्द्र</h1><p>${esc(rec.display_name)} · लग्न: ${esc(chart.lagna.signHi)} · चन्द्र राशि: ${esc(chart.planets.Mo.signHi)}</p></div>
        <div class="heading-actions">${selector}</div>
      </div>

      <section class="stats-grid" style="margin-bottom:14px">
        <div class="stat-card"><div class="stat-top"><span>कुल पहचाने गए योग</span><span class="stat-icon">✧</span></div><div class="stat-value">${list.length}</div><div class="stat-foot">BPHS मानक नियम</div></div>
        <div class="stat-card"><div class="stat-top"><span>राजयोग / विपरीत राजयोग</span><span class="stat-icon">♛</span></div><div class="stat-value">${rajaCount}</div><div class="stat-foot">पद, प्रतिष्ठा व उन्नति</div></div>
        <div class="stat-card"><div class="stat-top"><span>शुभ / महापुरुष योग</span><span class="stat-icon">✦</span></div><div class="stat-value">${shubhCount}</div><div class="stat-foot">सकारात्मक फलदायी</div></div>
        <div class="stat-card"><div class="stat-top"><span>दोष / सावधानी</span><span class="stat-icon">⚠</span></div><div class="stat-value">${doshaCount}</div><div class="stat-foot">उपाय व विचारणीय</div></div>
      </section>

      <div class="yoga-grid">${cardsHtml}</div>
    `;
  }

  /**
   * 3. 36-Guna Ashtakoota Kundli Milan Page (Sidebar: कुंडली मिलान)
   */
  const MILAN_NAKSHATRAS = [
    'अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','अश्लेषा',
    'मघा','पूर्वाफाल्गुनी','उत्तराफाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा',
    'मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्वाभाद्रपद','उत्तराभाद्रपद','रेवती'
  ];
  const MILAN_RASHIS = [
    'मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'
  ];
  const MILAN_SYLLABLES = [
    ['चू','चे','चो','ला'], ['ली','लू','ले','लो'], ['अ','ई','उ','ए'], ['ओ','वा','वी','वू'],
    ['वे','वो','का','की'], ['कू','घ','ङ','छ'], ['के','को','हा','ही'], ['हू','हे','हो','डा'],
    ['डी','डू','डे','डो'], ['मा','मी','मू','मे'], ['मो','टा','टी','टू'], ['टे','टो','पा','पी'],
    ['पू','ष','ण','ठ'], ['पे','पो','रा','री'], ['रू','रे','रो','ता'], ['ती','तू','ते','तो'],
    ['ना','नी','नू','ने'], ['नो','या','यी','यू'], ['ये','यो','भा','भी'], ['भू','धा','फा','ढा'],
    ['भे','भो','जा','जी'], ['खी','खू','खे','खो'], ['गा','गी','गू','गे'], ['गो','सा','सी','सू'],
    ['से','सो','दा','दी'], ['दू','थ','झ','ञ'], ['दे','दो','चा','ची']
  ];

  const VIVAH_COMPACT_DATA = {"special_rules":{"godhuli_lagna_rule_hi":"गोरज गोधूलिक वेला के विवाह लग्न सर्वदा सूर्यास्त समय से 12 मिनट पूर्व तथा 12 मिनट उपरांत तक मान्य हैं (गुरुवार को सूर्यास्त पर व शनिवार को सूर्यसाक्षी मध्य पाणिग्रहण शुभ)। विवाह विषयक अन्य पूजा कर्म 1 घंटे पूर्व पूर्ण कर लेने चाहिए।","singhastha_guru_niyam_hi":"संवत् 2083 में 31.10.2026 से 24.01.2027 तक सिंह राशि गत गुरु अतिचार है। गोदावरी से दक्षिण तथा गंगा से उत्तर क्षेत्रों में केवल सिंह गुरु-सिंह नवांश त्यागकर विवाह मान्य; गुजरात, उड़ीसा, बंगाल आदि में संपूर्ण सिंहस्थ गुरु वर्ज्य; राजस्थान-मध्यप्रदेश आदि में अंश/देशभेद परिहार व अत्यावश्यकता में गुरु जप-हवन-दान व गणेश-नवग्रह शांति से परिहार वचन मान्य।","sanketik_2084_note_hi":"संवत् 2084 के मुहूर्तों में 19.04.2027 से 09.05.2027 तक सूर्य मेष में, 18.05.2027 से 12.06.2027 तक सूर्य वृषभ में, 18.06.2027 से 12.07.2027 तक सूर्य मिथुन में तथा 19.04.2027 से 19.06.2027 तक गुरु कर्क में और 27.06.2027 से 12.07.2027 तक गुरु सिंह राशि में हैं। 6 रेखा वाले मुहूर्त संवत् 2084 के पंचांग में अलग से आएँगे।"},"varjit_kalansh_2083":[{"id":"VK_01","name_hi":"मीन संक्रांति मल मास","start_iso":"2026-03-14","end_iso":"2026-04-14","detail_hi":"सं. 2082 चैत्र कृष्ण पक्ष 10 शनिवार से सं. 2083 वैशाख कृष्ण पक्ष 12 मंगलवार पर्यंत।"},{"id":"VK_02","name_hi":"अधिक मास (पुरुषोत्तम मास)","start_iso":"2026-05-17","end_iso":"2026-06-15","detail_hi":"सं. 2083 प्रथम ज्येष्ठ शुक्ल पक्ष 1 रविवार से द्वितीय ज्येष्ठ कृष्ण पक्ष 30 सोमवार पर्यंत।"},{"id":"VK_03","name_hi":"गुरु अस्त-उदय","start_iso":"2026-07-16","end_iso":"2026-08-08","detail_hi":"आषाढ शुक्ल पक्ष 2 गुरुवार (16.07.2026) से श्रावण कृष्ण पक्ष 10 शनिवार (08.08.2026) को गुरु तारा उदित।"},{"id":"VK_04","name_hi":"श्री हरि देवशयन कालांश","start_iso":"2026-07-25","end_iso":"2026-11-20","detail_hi":"आषाढ शुक्ल पक्ष 11 शनिवार से कार्तिक शुक्ल पक्ष 10 शुक्रवार पर्यंत देवशयन।"},{"id":"VK_05","name_hi":"महालया श्राद्ध पक्ष","start_iso":"2026-09-26","end_iso":"2026-10-10","detail_hi":"भाद्रपद शुक्ल पक्ष 15 शनिवार से आश्विन कृष्ण पक्ष 30 शनिवार पर्यंत पितृ पक्ष।"},{"id":"VK_06","name_hi":"शुक्र अस्त-उदय","start_iso":"2026-10-14","end_iso":"2026-10-31","detail_hi":"आश्विन शुक्ल पक्ष 4 बुधवार (14.10.2026) से अस्त, कार्तिक कृष्ण पक्ष 6 शनिवार (31.10.2026) को शुक्रतारा उदित।"},{"id":"VK_07","name_hi":"धनु संक्रांति मल मास","start_iso":"2026-12-16","end_iso":"2027-01-14","detail_hi":"मार्गशीर्ष शुक्ल पक्ष 7 बुधवार से पौष शुक्ल पक्ष 6 गुरुवार पर्यंत कुमुहूर्त सूचक मलमास।"},{"id":"VK_08","name_hi":"होलाष्टक","start_iso":"2027-03-16","end_iso":"2027-03-21","detail_hi":"फाल्गुन शुक्ल पक्ष 8 मंगलवार से फाल्गुन शुक्ल पक्ष 14 रविवार पर्यंत विवाह आदि शुभ मांगलिक कार्य वर्जित।"},{"id":"VK_09","name_hi":"आगामी मीन संक्रांति मल मास","start_iso":"2027-03-15","end_iso":"2027-04-14","detail_hi":"फाल्गुन शुक्ल पक्ष 7 सोमवार से संवत् 2084 चैत्र शुक्ल पक्ष 8 बुधवार पर्यंत।"}],"amany_doshyukt_muhurats_2083":[{"date_iso":"2026-04-15","paksha_hi":"वैशाख कृष्ण पक्ष","tithi_nakshatra_hi":"13 बुधे उभायां","reason_hi":"क्षीण चन्द्रः, तदग्रे क्षीण चन्द्रः"},{"date_iso":"2026-04-19","paksha_hi":"वैशाख शुक्ल पक्ष","tithi_nakshatra_hi":"2 सूर्ये रोहिण्यां","reason_hi":"लग्नाऽभावः"},{"date_iso":"2026-04-20","paksha_hi":"वैशाख शुक्ल पक्ष","tithi_nakshatra_hi":"3 चन्द्रे मृगशिरायां","reason_hi":"लग्नाऽभावः"},{"date_iso":"2026-04-25","paksha_hi":"वैशाख शुक्ल पक्ष","tithi_nakshatra_hi":"9 शनौ मघायां","reason_hi":"लग्नाऽभावः"},{"date_iso":"2026-04-27","paksha_hi":"वैशाख शुक्ल पक्ष","tithi_nakshatra_hi":"11 चन्द्रे उफायां","reason_hi":"बुध एवं पाप ग्रह मंगल वेधः"},{"date_iso":"2026-04-28","paksha_hi":"वैशाख शुक्ल पक्ष","tithi_nakshatra_hi":"12 भौमे उफायां / हस्ते","reason_hi":"बुध एवं पाप ग्रह मंगल वेध / पाप ग्रह शनि वेध"},{"date_iso":"2026-04-29","paksha_hi":"वैशाख शुक्ल पक्ष","tithi_nakshatra_hi":"13 बुधे हस्ते","reason_hi":"पाप ग्रह शनि वेधः"},{"date_iso":"2026-04-30","paksha_hi":"वैशाख शुक्ल पक्ष","tithi_nakshatra_hi":"14 गुरौ स्वात्यां","reason_hi":"पाप ग्रह राहु वेधः, भद्रा"},{"date_iso":"2026-05-01","paksha_hi":"वैशाख शुक्ल पक्ष","tithi_nakshatra_hi":"15 शुक्रे स्वात्यां","reason_hi":"पाप ग्रह राहु वेधः"},{"date_iso":"2026-05-03","paksha_hi":"प्रथम ज्येष्ठ कृष्ण पक्ष","tithi_nakshatra_hi":"2 सूर्ये अनुराधायां","reason_hi":"पाप ग्रह सूर्य वेधः"},{"date_iso":"2026-05-04","paksha_hi":"प्रथम ज्येष्ठ कृष्ण पक्ष","tithi_nakshatra_hi":"3 चन्द्रे अनुराधायां","reason_hi":"पाप ग्रह सूर्य वेधः"},{"date_iso":"2026-05-08","paksha_hi":"प्रथम ज्येष्ठ कृष्ण पक्ष","tithi_nakshatra_hi":"6 शुक्रे श्रवणे","reason_hi":"पाप ग्रह केतु वेधः"},{"date_iso":"2026-05-09","paksha_hi":"प्रथम ज्येष्ठ कृष्ण पक्ष","tithi_nakshatra_hi":"7 शनौ श्रवणे / धनिष्ठायां","reason_hi":"पाप ग्रह केतु वेधः / लग्नाऽभावः"},{"date_iso":"2026-05-12","paksha_hi":"प्रथम ज्येष्ठ कृष्ण पक्ष","tithi_nakshatra_hi":"10 भौमे उभायां","reason_hi":"पाप ग्रह शनि युतिः"},{"date_iso":"2026-05-13","paksha_hi":"प्रथम ज्येष्ठ कृष्ण पक्ष","tithi_nakshatra_hi":"11 बुधे उभायां / रेवत्यां","reason_hi":"पाप ग्रह शनि युतिः / मृत्यु पंचकः"},{"date_iso":"2026-05-14","paksha_hi":"प्रथम ज्येष्ठ कृष्ण पक्ष","tithi_nakshatra_hi":"12 गुरौ रेवती/अश्विन्यां","reason_hi":"मासान्तः"},{"date_iso":"2026-05-15","paksha_hi":"प्रथम ज्येष्ठ कृष्ण पक्ष","tithi_nakshatra_hi":"13 शुक्रे अश्विन्यां","reason_hi":"संक्रांतिः, क्षीण चन्द्रः (अग्रे पुरुषोत्तम मासः)"},{"date_iso":"2026-06-21","paksha_hi":"द्वितीय ज्येष्ठ शुक्ल पक्ष","tithi_nakshatra_hi":"7 सूर्ये उफायां","reason_hi":"पाप ग्रह शनि वेधः"},{"date_iso":"2026-06-22","paksha_hi":"द्वितीय ज्येष्ठ शुक्ल पक्ष","tithi_nakshatra_hi":"8 चन्द्रे उफायां / हस्ते","reason_hi":"पाप ग्रह शनि वेधः / लग्नाऽभावः"},{"date_iso":"2026-06-24","paksha_hi":"द्वितीय ज्येष्ठ शुक्ल पक्ष","tithi_nakshatra_hi":"10 बुधे स्वात्यां","reason_hi":"पाप ग्रह राहु वेधः"},{"date_iso":"2026-06-25","paksha_hi":"द्वितीय ज्येष्ठ शुक्ल पक्ष","tithi_nakshatra_hi":"11 गुरौ स्वात्यां","reason_hi":"पाप ग्रह राहु वेधः"},{"date_iso":"2026-06-28","paksha_hi":"द्वितीय ज्येष्ठ शुक्ल पक्ष","tithi_nakshatra_hi":"14 सूर्ये मूले","reason_hi":"बुध पादवेधः, भद्रा"},{"date_iso":"2026-07-01","paksha_hi":"आषाढ कृष्ण पक्ष","tithi_nakshatra_hi":"1 बुधे उषायां","reason_hi":"लग्नाऽभावः, वैधृतिः"},{"date_iso":"2026-07-02","paksha_hi":"आषाढ कृष्ण पक्ष","tithi_nakshatra_hi":"2 गुरौ उषायां / श्रवणे","reason_hi":"वैधृतिः, भद्रा, पाप ग्रह केतु वेधः"},{"date_iso":"2026-07-03","paksha_hi":"आषाढ कृष्ण पक्ष","tithi_nakshatra_hi":"3 शुक्रे श्रवणे","reason_hi":"पाप ग्रह केतु वेधः"},{"date_iso":"2026-07-07","paksha_hi":"आषाढ कृष्ण पक्ष","tithi_nakshatra_hi":"7 भौमे रेवत्यां","reason_hi":"पाप ग्रह शनि युतिः"},{"date_iso":"2026-07-08","paksha_hi":"आषाढ कृष्ण पक्ष","tithi_nakshatra_hi":"8 बुधे रेवत्यां / अश्विन्यां","reason_hi":"पाप ग्रह शनि युतिः / लग्नाऽभावः"},{"date_iso":"2026-07-11","paksha_hi":"आषाढ कृष्ण पक्ष","tithi_nakshatra_hi":"12 शनौ रोहिण्यां","reason_hi":"पाप ग्रह भौम युतिः"},{"date_iso":"2026-07-12","paksha_hi":"आषाढ कृष्ण पक्ष","tithi_nakshatra_hi":"13 सूर्ये रोहिणी/मृगशिरायां","reason_hi":"क्षीण चन्द्रः (तदग्रे क्षीण चन्द्रः अग्रे गुरु अस्त एवं देवशयनः)"},{"date_iso":"2026-11-20","paksha_hi":"कार्तिक शुक्ल पक्ष","tithi_nakshatra_hi":"10 शुक्रे उभायां / रेवत्यां","reason_hi":"पाप ग्रह शनि वेधः, भद्रा / लग्नाऽभावः"},{"date_iso":"2026-11-21","paksha_hi":"कार्तिक शुक्ल पक्ष","tithi_nakshatra_hi":"12 शनौ अश्विन्यां","reason_hi":"व्यतीपातः"},{"date_iso":"2026-11-30","paksha_hi":"मार्गशीर्ष कृष्ण पक्ष","tithi_nakshatra_hi":"7 चन्द्रे मघायां","reason_hi":"भद्रा, वैधृतिः"},{"date_iso":"2026-12-01","paksha_hi":"मार्गशीर्ष कृष्ण पक्ष","tithi_nakshatra_hi":"8 भौमे मघायां","reason_hi":"वैधृतिः"},{"date_iso":"2026-12-03","paksha_hi":"मार्गशीर्ष कृष्ण पक्ष","tithi_nakshatra_hi":"10 गुरौ हस्ते","reason_hi":"भद्रा, पाप ग्रह शनि वेधः"},{"date_iso":"2026-12-04","paksha_hi":"मार्गशीर्ष कृष्ण पक्ष","tithi_nakshatra_hi":"11 शुक्रे हस्ते","reason_hi":"पाप ग्रह शनि वेधः"},{"date_iso":"2026-12-05","paksha_hi":"मार्गशीर्ष कृष्ण पक्ष","tithi_nakshatra_hi":"12 शनौ स्वात्यां","reason_hi":"मृत्यु पंचकः"},{"date_iso":"2026-12-06","paksha_hi":"मार्गशीर्ष कृष्ण पक्ष","tithi_nakshatra_hi":"13 सूर्ये स्वात्यां","reason_hi":"मृत्यु पंचकः, क्षीण चन्द्रः"},{"date_iso":"2026-12-10","paksha_hi":"मार्गशीर्ष शुक्ल पक्ष","tithi_nakshatra_hi":"1 गुरौ मूले","reason_hi":"भुजंग पातः"},{"date_iso":"2026-12-12","paksha_hi":"मार्गशीर्ष शुक्ल पक्ष","tithi_nakshatra_hi":"3 शनौ श्रवणे","reason_hi":"भद्रा, पाप ग्रह भौम वेधः"},{"date_iso":"2026-12-13","paksha_hi":"मार्गशीर्ष शुक्ल पक्ष","tithi_nakshatra_hi":"4 सूर्ये श्रवणे","reason_hi":"भद्रा, पाप ग्रह भौम वेधः"},{"date_iso":"2026-12-14","paksha_hi":"मार्गशीर्ष शुक्ल पक्ष","tithi_nakshatra_hi":"5 चन्द्रे श्रवणे / धनिष्ठायां","reason_hi":"पाप ग्रह भौम वेधः / पाप ग्रह राहु युतिः"},{"date_iso":"2026-12-15","paksha_hi":"मार्गशीर्ष शुक्ल पक्ष","tithi_nakshatra_hi":"6 भौमे धनिष्ठायां","reason_hi":"मासान्तः, पाप ग्रह राहु युतिः (अग्रे मलमासः)"},{"date_iso":"2027-01-14","paksha_hi":"पौष शुक्ल पक्ष","tithi_nakshatra_hi":"6 गुरौ उभा/रेवत्यां","reason_hi":"संक्रांतिः"},{"date_iso":"2027-01-15","paksha_hi":"पौष शुक्ल पक्ष","tithi_nakshatra_hi":"7 शुक्रे रेवत्यां / अश्विन्यां","reason_hi":"लग्नाऽभावः, भद्रा / मृत्यु पंचकः"},{"date_iso":"2027-01-16","paksha_hi":"पौष शुक्ल पक्ष","tithi_nakshatra_hi":"8 शनौ अश्विन्यां","reason_hi":"मृत्यु पंचकः"},{"date_iso":"2027-01-18","paksha_hi":"पौष शुक्ल पक्ष","tithi_nakshatra_hi":"10 चन्द्रे रोहिण्यां","reason_hi":"भद्रा"},{"date_iso":"2027-01-19","paksha_hi":"पौष शुक्ल पक्ष","tithi_nakshatra_hi":"11 भौमे मृगशिरायां","reason_hi":"पाप ग्रह सूर्य वेधः"},{"date_iso":"2027-01-20","paksha_hi":"पौष शुक्ल पक्ष","tithi_nakshatra_hi":"13 बुधे मृगशिरायां","reason_hi":"पाप ग्रह सूर्य वेधः"},{"date_iso":"2027-01-23","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"1 शनौ मघायां","reason_hi":"लग्नाऽभावः"},{"date_iso":"2027-01-24","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"2 सूर्ये मघायां","reason_hi":"लग्नाऽभावः, पाप ग्रह सूर्य वेधः"},{"date_iso":"2027-01-26","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"5 भौमे उफायां / हस्ते","reason_hi":"लग्नाऽभावः / पाप ग्रह शनि वेधः"},{"date_iso":"2027-01-27","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"6 बुधे हस्ते","reason_hi":"पाप ग्रह शनि वेधः"},{"date_iso":"2027-01-28","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"7 गुरौ चित्रायां / स्वात्यां","reason_hi":"लग्नाऽभावः / भुजंग पातः"},{"date_iso":"2027-01-29","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"8 शुक्रे स्वात्यां","reason_hi":"भुजंग पातः"},{"date_iso":"2027-01-30","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"9 शनौ अनुराधायां","reason_hi":"लग्नाऽभावः"},{"date_iso":"2027-02-03","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"12 बुधे मूले","reason_hi":"मृत्यु पंचकः"},{"date_iso":"2027-02-04","paksha_hi":"माघ कृष्ण पक्ष","tithi_nakshatra_hi":"13 गुरौ उषायां","reason_hi":"क्षीण चन्द्रः"},{"date_iso":"2027-02-09","paksha_hi":"माघ शुक्ल पक्ष","tithi_nakshatra_hi":"3 भौमे उभायां","reason_hi":"लग्नाऽभावः"},{"date_iso":"2027-02-10","paksha_hi":"माघ शुक्ल पक्ष","tithi_nakshatra_hi":"4 बुधे रेवत्यां","reason_hi":"पाप ग्रह शनि युतिः"},{"date_iso":"2027-02-11","paksha_hi":"माघ शुक्ल पक्ष","tithi_nakshatra_hi":"5 गुरौ रेवत्यां / अश्विन्यां","reason_hi":"पाप ग्रह शनि युतिः / मृत्यु पंचकः"},{"date_iso":"2027-02-12","paksha_hi":"माघ शुक्ल पक्ष","tithi_nakshatra_hi":"6 शुक्रे अश्विन्यां","reason_hi":"मासान्तः"},{"date_iso":"2027-02-14","paksha_hi":"माघ शुक्ल पक्ष","tithi_nakshatra_hi":"8 सूर्ये रोहिण्यां","reason_hi":"लग्नाऽभावः"},{"date_iso":"2027-02-15","paksha_hi":"माघ शुक्ल पक्ष","tithi_nakshatra_hi":"9 चन्द्रे मृगशिरायां","reason_hi":"वैधृतिः"},{"date_iso":"2027-02-22","paksha_hi":"फाल्गुन कृष्ण पक्ष","tithi_nakshatra_hi":"2 चन्द्रे उफायां","reason_hi":"पाप ग्रह शनि वेधः"},{"date_iso":"2027-02-23","paksha_hi":"फाल्गुन कृष्ण पक्ष","tithi_nakshatra_hi":"3 भौमे उफायां / हस्ते","reason_hi":"पाप ग्रह शनि वेधः, मृत्यु पंचकः, भुजंग पातः"},{"date_iso":"2027-02-24","paksha_hi":"फाल्गुन कृष्ण पक्ष","tithi_nakshatra_hi":"4 बुधे हस्ते","reason_hi":"भुजंग पातः"},{"date_iso":"2027-02-25","paksha_hi":"फाल्गुन कृष्ण पक्ष","tithi_nakshatra_hi":"5 गुरौ स्वात्यां","reason_hi":"पाप ग्रह सूर्य वेधः"},{"date_iso":"2027-02-26","paksha_hi":"फाल्गुन कृष्ण पक्ष","tithi_nakshatra_hi":"6 शुक्रे स्वात्यां","reason_hi":"पाप ग्रह सूर्य वेधः"},{"date_iso":"2027-03-04","paksha_hi":"फाल्गुन कृष्ण पक्ष","tithi_nakshatra_hi":"11 गुरौ उषा/श्रवणे","reason_hi":"मृत्यु पंचकः"},{"date_iso":"2027-03-05","paksha_hi":"फाल्गुन कृष्ण पक्ष","tithi_nakshatra_hi":"12 शुक्रे श्रवण धनिष्ठायां","reason_hi":"पाप ग्रह मंगल वेधः"},{"date_iso":"2027-03-06","paksha_hi":"फाल्गुन कृष्ण पक्ष","tithi_nakshatra_hi":"13 शनौ धनिष्ठायां","reason_hi":"क्षीण चन्द्रः"},{"date_iso":"2027-03-10","paksha_hi":"फाल्गुन शुक्ल पक्ष","tithi_nakshatra_hi":"2 बुधे रेवत्यां","reason_hi":"पाप ग्रह शनि युतिः"},{"date_iso":"2027-03-11","paksha_hi":"फाल्गुन शुक्ल पक्ष","tithi_nakshatra_hi":"3 गुरौ रेवत्यां","reason_hi":"पाप ग्रह शनि युतिः"},{"date_iso":"2027-03-12","paksha_hi":"फाल्गुन शुक्ल पक्ष","tithi_nakshatra_hi":"4 शुक्रे अश्विन्यां","reason_hi":"भद्रा"},{"date_iso":"2027-03-14","paksha_hi":"फाल्गुन शुक्ल पक्ष","tithi_nakshatra_hi":"6 सूर्ये रोहिण्यां","reason_hi":"मासान्तः"},{"date_iso":"2027-03-15","paksha_hi":"फाल्गुन शुक्ल पक्ष","tithi_nakshatra_hi":"7 चन्द्रे रोहिण्यां","reason_hi":"संक्रांतिः (अग्रे मीन संक्रांतिः)"}],"muhurats":[{"id":"VM_2083_001","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-04-20","date_display":"20.04.2026","vaar_hi":"सोम","tithi_hi":"वैशाख शुक्ल 3","nak_hi":"रोहिणी","nak_en":"Rohini","rekha":10,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 2 वृषभ प्रातः 7।35 से 9।31 च. 1 परिहार: लग्न 3 मिथुन दिवा 9।31 से 11।45 मं. 10 पू. लग्न 4 कर्क दिवा 11।45 से 12।44 दिवा 12।44 या. तिथि क्षये चांवल अनुदानतः परिहारे।"},{"id":"VM_2083_002","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-04-20","date_display":"20.04.2026","vaar_hi":"सोम","tithi_hi":"वैशाख शुक्ल 3","nak_hi":"रोहिणी","nak_en":"Rohini","rekha":9,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 4 कर्क दिवा 12।44 से 14।03 दिवा 12।44 उ. तिथि क्षये चांवल अनुदानतः परिहारे।"},{"id":"VM_2083_003","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-04-21","date_display":"21.04.2026","vaar_hi":"मंगल","tithi_hi":"वैशाख शुक्ल 5","nak_hi":"मृगशिरा","nak_en":"Mrigashira","rekha":7,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 2 वृषभ प्रातः 7।31 से 9।27 च. 1 परिहार: लग्न 3 मिथुन दिवा 9।27 से 11।41 मं. 10 पू. लग्न 4 कर्क दिवा 11।41 से 12।32 दिवा 12।32 या."},{"id":"VM_2083_004","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-04-21","date_display":"21.04.2026","vaar_hi":"मंगल","tithi_hi":"वैशाख शुक्ल 5","nak_hi":"मृगशिरा","nak_en":"Mrigashira","rekha":6,"c":[2,3],"c_raw":"वृ/मि.","c_tr":true,"s":[1],"g":[3],"lagna":"विवाह लग्न 4 कर्क दिवा 12।32 से 1।18 दिन 12।32 उ. 1।18 या."},{"id":"VM_2083_005","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-04-21","date_display":"21.04.2026","vaar_hi":"मंगल","tithi_hi":"वैशाख शुक्ल 5","nak_hi":"मृगशिरा","nak_en":"Mrigashira","rekha":7,"c":[3],"c_raw":"मिथुन","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 4 कर्क दिवा 1।18 से 1।58 दिवा 1।18 उ."},{"id":"VM_2083_006","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-04-26","date_display":"26.04.2026","vaar_hi":"रवि","tithi_hi":"वैशाख शुक्ल 10","nak_hi":"मघा","nak_en":"Magha","rekha":7,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 2 वृषभ प्रातः 7।10 से 9।07 लग्न 3 मिथुन दिवा 9।07 से 11।20 मं. 10 पू. लग्न 4 कर्क दिवा 11।20 से 1।38 केतु युति परिहारः गणितेन क्रान्तिसाम्याऽभावः"},{"id":"VM_2083_007","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-05-05","date_display":"05.05.2026","vaar_hi":"मंगल","tithi_hi":"प्र. ज्येष्ठ कृष्ण 4","nak_hi":"मूल","nak_en":"Mula","rekha":8,"c":[9],"c_raw":"धनु","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 10 मकर रात्रि 12।10 से 1।54 गुरु पाद वेधाऽभावः"},{"id":"VM_2083_008","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-05-06","date_display":"06.05.2026","vaar_hi":"बुध","tithi_hi":"प्र. ज्येष्ठ कृष्ण 4","nak_hi":"मूल","nak_en":"Mula","rekha":8,"c":[9],"c_raw":"धनु","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 3 मिथुन दिवा 8।26 से 10।40 चं. 7. पू. गुरु पाद वेधाऽभावः"},{"id":"VM_2083_009","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-05-07","date_display":"07.05.2026","vaar_hi":"गुरु","tithi_hi":"प्र. ज्येष्ठ कृष्ण 5","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":6,"c":[9],"c_raw":"धनु","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 10 मकर रात्रि 12।02 से 1।26. रात्रि 1।26 या. दग्धा परिहारः"},{"id":"VM_2083_010","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-05-08","date_display":"08.05.2026","vaar_hi":"शुक्र","tithi_hi":"प्र. ज्येष्ठ कृष्ण 6","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":6,"c":[10],"c_raw":"मकर","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 2 वृषभ प्रातः 6।22 से 8।19 लग्न 4 कर्क दिवा 10।32 से 12।22 चं. 7 पू. दिवा 12।22 या."},{"id":"VM_2083_011","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-06-19","date_display":"19.06.2026","vaar_hi":"शुक्र","tithi_hi":"द्वि. ज्येष्ठ शुक्ल 5","nak_hi":"मघा","nak_en":"Magha","rekha":7,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 2 वृषभ रात्रि 3।35 से 5।31 शु. 3 पू. केतु युति परिहारः"},{"id":"VM_2083_012","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-06-20","date_display":"20.06.2026","vaar_hi":"शनि","tithi_hi":"द्वि. ज्येष्ठ शुक्ल 6","nak_hi":"मघा","nak_en":"Magha","rekha":7,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 4 कर्क दिवा 7।45 से 9।26 दिवा 9।26 या. केतु युति परिहारः भान्तमपि"},{"id":"VM_2083_013","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-06-23","date_display":"23.06.2026","vaar_hi":"मंगल","tithi_hi":"द्वि. ज्येष्ठ शुक्ल 9","nak_hi":"हस्त","nak_en":"Hasta","rekha":8,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 4 कर्क प्रातः 7।33 से 9।51"},{"id":"VM_2083_014","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-06-26","date_display":"26.06.2026","vaar_hi":"शुक्र","tithi_hi":"द्वि. ज्येष्ठ शुक्ल 12","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":6,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 1 मेष रात्रि 1।29 से 3।07 चन्द्र 8 परिहारः श. 12 पू. रात्रि 1।28 उ."},{"id":"VM_2083_015","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-06-27","date_display":"27.06.2026","vaar_hi":"शनि","tithi_hi":"द्वि. ज्येष्ठ शुक्ल 13","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":6,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 4 कर्क प्रातः 7।17 से 9।35"},{"id":"VM_2083_016","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-06-28","date_display":"28.06.2026","vaar_hi":"रवि","tithi_hi":"द्वि. ज्येष्ठ शुक्ल 14","nak_hi":"मूल","nak_en":"Mula","rekha":7,"c":[9],"c_raw":"धनु","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 1 मेष रात्रि 1।21 से 2।59 श. 12 पू. बुध पाद वेधाऽभावः गणितेन क्रान्तिसाम्याऽभावः"},{"id":"VM_2083_017","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-07-06","date_display":"06.07.2026","vaar_hi":"सोम","tithi_hi":"आषाढ कृष्ण 6","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":8,"c":[12],"c_raw":"मीन","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 1 मेष रात्रि 1।42 से 2।27 श. 12 पू. रात्रि 1।42 उ."},{"id":"VM_2083_018","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-07-07","date_display":"07.07.2026","vaar_hi":"मंगल","tithi_hi":"आषाढ कृष्ण 7","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":8,"c":[12],"c_raw":"मीन","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 4 कर्क प्रातः 6।37 से 8।55"},{"id":"VM_2083_019","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-11-21","date_display":"21.11.2026","vaar_hi":"शनि","tithi_hi":"कार्तिक शुक्ल 12","nak_hi":"रेवती","nak_en":"Revati","rekha":9,"c":[12],"c_raw":"मीन","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 9 धनु दिवा 9।01 से 11।04"},{"id":"VM_2083_020","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-11-21","date_display":"21.11.2026","vaar_hi":"शनि","tithi_hi":"कार्तिक शुक्ल 12","nak_hi":"रेवती","nak_en":"Revati","rekha":10,"c":[12],"c_raw":"मीन","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न गोधूलि, लग्न 3 मिथुन रात्रि 7।21 से 9।34 लग्न 4 कर्क रात्रि 9।34 से 11।52"},{"id":"VM_2083_021","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-11-24","date_display":"24.11.2026","vaar_hi":"मंगल","tithi_hi":"कार्तिक शुक्ल 15","nak_hi":"रोहिणी","nak_en":"Rohini","rekha":6,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 4 कर्क रात्रि 11।25 से 11।40"},{"id":"VM_2083_022","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-11-25","date_display":"25.11.2026","vaar_hi":"बुध","tithi_hi":"मार्गशीर्ष कृष्ण 1","nak_hi":"रोहिणी","nak_en":"Rohini","rekha":7,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 3 मिथुन रात्रि 7।05 से 8।36 भान्तमपि रात्रि 8।36 या."},{"id":"VM_2083_023","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-11-25","date_display":"25.11.2026","vaar_hi":"बुध","tithi_hi":"मार्गशीर्ष कृष्ण 1","nak_hi":"मृगशिरा","nak_en":"Mrigashira","rekha":10,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 3 मिथुन रात्रि 8।36 से 9।18 भान्तमपि रात्रि 8।36 उ. लग्न 4 कर्क रात्रि 9।18 से 11।36"},{"id":"VM_2083_024","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-11-26","date_display":"26.11.2026","vaar_hi":"गुरु","tithi_hi":"मार्गशीर्ष कृष्ण 2","nak_hi":"मृगशिरा","nak_en":"Mrigashira","rekha":10,"c":[3],"c_raw":"मिथुन","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 9 धनु दिवा 8।41 से 10।45 चं. 7 पू."},{"id":"VM_2083_025","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-12-02","date_display":"02.12.2026","vaar_hi":"बुध","tithi_hi":"मार्गशीर्ष कृष्ण 9","nak_hi":"उत्तराफाल्गुनी","nak_en":"Uttara Phalguni","rekha":7,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 9 धनु दिवा 8।55 से 10।22 दिवा 8।55 उ."},{"id":"VM_2083_026","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-12-02","date_display":"02.12.2026","vaar_hi":"बुध","tithi_hi":"मार्गशीर्ष कृष्ण 9","nak_hi":"उत्तराफाल्गुनी","nak_en":"Uttara Phalguni","rekha":8,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 3 मिथुन रात्रि 6।38 से 8।51 लग्न 4 कर्क रात्रि 8।51 से 11।09 तिथ्यंतमपि रात्रि 10।53 उ. दग्धा परिहारः"},{"id":"VM_2083_027","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-12-03","date_display":"03.12.2026","vaar_hi":"गुरु","tithi_hi":"मार्गशीर्ष कृष्ण 10","nak_hi":"उत्तराफाल्गुनी","nak_en":"Uttara Phalguni","rekha":7,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 9 धनु दिवा 8।14 से 9।24 दिवा 9।24 या. भान्तमपि दग्धा परिहारः"},{"id":"VM_2083_028","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-12-11","date_display":"11.12.2026","vaar_hi":"शुक्र","tithi_hi":"मार्गशीर्ष शुक्ल 2","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":10,"c":[9],"c_raw":"धनु","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 7 तुला रात्रि 3।05 से 5।22 रा. 4 पू. रात्रि 3।04 उ."},{"id":"VM_2083_029","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2026-12-12","date_display":"12.12.2026","vaar_hi":"शनि","tithi_hi":"मार्गशीर्ष शुक्ल 3","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":9,"c":[10],"c_raw":"मकर","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 7 तुला रात्रि 3।01 से 3।28 रा. 4 पू. रात्रि 3।28 या."},{"id":"VM_2083_030","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-01-25","date_display":"25.01.2027","vaar_hi":"सोम","tithi_hi":"माघ कृष्ण 3","nak_hi":"उत्तराफाल्गुनी","nak_en":"Uttara Phalguni","rekha":8,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[10],"g":[4],"lagna":"विवाह लग्न 7 तुला रात्रि 1।03 से 2।26 रा. 4 पू. रात्रि 1।03 उ. लग्न 8 वृश्चिक रात्रि 2।26 से 4।42 मं. 10 पू. तिथि क्षये चांवल अनुदानतः परिहारः"},{"id":"VM_2083_031","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-01-31","date_display":"31.01.2027","vaar_hi":"रवि","tithi_hi":"माघ कृष्ण 10","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":7,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[10],"g":[4],"lagna":"विवाह लग्न 7 तुला रात्रि 11।45 से 2।03 रा. 4 पू."},{"id":"VM_2083_032","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-02-02","date_display":"02.02.2027","vaar_hi":"मंगल","tithi_hi":"माघ कृष्ण 11","nak_hi":"मूल","nak_en":"Mula","rekha":7,"c":[9],"c_raw":"धनु","c_tr":false,"s":[10],"g":[4],"lagna":"विवाह लग्न 1 मेष दिवा 11।01 से 12।39 श. 12 पू. दग्धा परिहारः तिथ्यंतमपि"},{"id":"VM_2083_033","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-02-10","date_display":"10.02.2027","vaar_hi":"बुध","tithi_hi":"माघ शुक्ल 4","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":9,"c":[12],"c_raw":"मीन","c_tr":false,"s":[10],"g":[4],"lagna":"विवाह लग्न 1 मेष दिवा 10।30 से 12।07 दिवा 11।09 या. रोगपंचकः, श. 12 पू."},{"id":"VM_2083_034","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-02-15","date_display":"15.02.2027","vaar_hi":"सोम","tithi_hi":"माघ शुक्ल 9","nak_hi":"रोहिणी","nak_en":"Rohini","rekha":8,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 1 मेष दिवा 10।09 से 11।47 श. 12 पू."},{"id":"VM_2083_035","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-02-16","date_display":"16.02.2027","vaar_hi":"मंगल","tithi_hi":"माघ शुक्ल 10","nak_hi":"मृगशिरा","nak_en":"Mrigashira","rekha":8,"c":[2,3],"c_raw":"वृ/मि.","c_tr":true,"s":[11],"g":[4],"lagna":"विवाह लग्न 1 मेष दिवा 10।05 से 11।43 श. 12 पू. लग्न गोधूलि लग्न 7 तुला रात्रि 10।42 से 12।59 रा. 4 शु. 3 पू."},{"id":"VM_2083_036","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-02-20","date_display":"20.02.2027","vaar_hi":"शनि","tithi_hi":"माघ शुक्ल 14","nak_hi":"मघा","nak_en":"Magha","rekha":7,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न गोधूलि सायं 6।25 उ. लग्न 7 तुला रात्रि 10।25 से 12।43 शु. 3 रा. 4 पू. मं. युति परिहारः"},{"id":"VM_2083_037","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-02-21","date_display":"21.02.2027","vaar_hi":"रवि","tithi_hi":"फाल्गुन कृष्ण 1","nak_hi":"मघा","nak_en":"Magha","rekha":6,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 1 मेष दिवा 9।45 से 11।23 मं. युति परिहारः श. 12 पू."},{"id":"VM_2083_038","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-02-27","date_display":"27.02.2027","vaar_hi":"शनि","tithi_hi":"फाल्गुन कृष्ण 7","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":8,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 2 वृषभ 11।40 से 12।56 दिवा 11।40 उ. लग्न गोधूलि लग्न 7 तुला रात्रि 9।58 से 12।16 रा. 4 पू."},{"id":"VM_2083_039","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-02-28","date_display":"28.02.2027","vaar_hi":"रवि","tithi_hi":"फाल्गुन कृष्ण 8","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":7,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 1 मेष दिवा 9।18 से 10।56 चं. 8 परिहारः श. 12 पू."},{"id":"VM_2083_040","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-03-01","date_display":"01.03.2027","vaar_hi":"सोम","tithi_hi":"फाल्गुन कृष्ण 9","nak_hi":"मूल","nak_en":"Mula","rekha":8,"c":[9],"c_raw":"धनु","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न गोधूलि लग्न 7 तुला रात्रि 9।50 से 12।08 रा. 4 पू. रात्रि 11।11 या. एकार्गल बाद रेखा 9"},{"id":"VM_2083_041","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-03-01","date_display":"01.03.2027","vaar_hi":"सोम","tithi_hi":"फाल्गुन कृष्ण 9","nak_hi":"मूल","nak_en":"Mula","rekha":9,"c":[9],"c_raw":"धनु","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 8 वृश्चिक रात्रि 12।08 से 2।25 मं. 10 शु 3 पू"},{"id":"VM_2083_042","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-03-02","date_display":"02.03.2027","vaar_hi":"मंगल","tithi_hi":"फाल्गुन कृष्ण 10","nak_hi":"मूल","nak_en":"Mula","rekha":8,"c":[9],"c_raw":"धनु","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 1 मेष दिवा 9।10 से 10।48 श. 12 पू. लग्न गोधूलि भान्तमपि"},{"id":"VM_2083_043","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-03-03","date_display":"03.03.2027","vaar_hi":"बुध","tithi_hi":"फाल्गुन कृष्ण 11","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":7,"c":[9],"c_raw":"धनु","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 8 वृश्चिक रात्रि 1।06 से 2।17 रा. 4 पू. रात्रि 1।06 या. व्यतीपातः"},{"id":"VM_2083_044","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-03-09","date_display":"09.03.2027","vaar_hi":"मंगल","tithi_hi":"फाल्गुन शुक्ल 1","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":9,"c":[12],"c_raw":"मीन","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न गोधूलि लग्न 8 वृश्चिक रात्रि 11।37 से 1।53 शु 3 पू. रात्रि 12।13 या. मं. 10 पू."},{"id":"VM_2083_045","cat":"sarvadeshiya_2083","samvat":2083,"date_iso":"2027-03-10","date_display":"10.03.2027","vaar_hi":"बुध","tithi_hi":"फाल्गुन शुक्ल 2","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":10,"c":[12],"c_raw":"मीन","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 1 मेष दिवा 8।39 से 10।17 श. 12 पू. लग्न 2 वृषभ दिवा 10।17 से 10।53 भान्तमपि"},{"id":"VM_2083_046","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-04-29","date_display":"29.04.2026","vaar_hi":"बुध","tithi_hi":"वैशाख शुक्ल 13","nak_hi":"चित्रा","nak_en":"Chitra","rekha":7,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 10 मकर रात्रि 12।34 से 2।18"},{"id":"VM_2083_047","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-04-30","date_display":"30.04.2026","vaar_hi":"गुरु","tithi_hi":"वैशाख शुक्ल 14","nak_hi":"चित्रा","nak_en":"Chitra","rekha":7,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[1],"g":[3],"lagna":"विवाह लग्न 2 वृषभ प्रातः 6।54 से 8।50 लग्न 3 मिथुन दिवा 8।50 से 11।04 मं. 10 पू. लग्न 4 कर्क दिवा 11।04 से 1।21"},{"id":"VM_2083_048","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-05-10","date_display":"10.05.2026","vaar_hi":"रवि","tithi_hi":"प्र. ज्येष्ठ कृष्ण 8","nak_hi":"धनिष्ठा","nak_en":"Dhanishta","rekha":8,"c":[10,11],"c_raw":"मकर/कुंभ","c_tr":true,"s":[1],"g":[3],"lagna":"विवाह लग्न 2 वृषभ प्रातः 6।14 से 8।11 लग्न 4 कर्क दिवा 10।24 से 12।13 दिवा 12।13 या. लग्न 10 मकर रात्रि 11।50 से 12।50 रात्रि 12।50 या. भान्तमपि"},{"id":"VM_2083_049","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-06-23","date_display":"23.06.2026","vaar_hi":"मंगल","tithi_hi":"द्वि. ज्येष्ठ शुक्ल 9","nak_hi":"चित्रा","nak_en":"Chitra","rekha":8,"c":[7],"c_raw":"तुला","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 1 मेष रात्रि 1।42 से 3।19 चं. 7 श. 12 पू."},{"id":"VM_2083_050","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-06-24","date_display":"24.06.2026","vaar_hi":"बुध","tithi_hi":"द्वि. ज्येष्ठ शुक्ल 10","nak_hi":"चित्रा","nak_en":"Chitra","rekha":8,"c":[7],"c_raw":"तुला","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 4 कर्क प्रातः 7।29 से 9।47"},{"id":"VM_2083_051","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-07-09","date_display":"09.07.2026","vaar_hi":"गुरु","tithi_hi":"आषाढ कृष्ण पक्ष 1","nak_hi":"अश्विनी","nak_en":"Ashwini","rekha":7,"c":[1],"c_raw":"मेष","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 4 कर्क प्रातः 6।29 से 8।47"},{"id":"VM_2083_052","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-11-22","date_display":"22.11.2026","vaar_hi":"रवि","tithi_hi":"कार्तिक शुक्ल 13","nak_hi":"अश्विनी","nak_en":"Ashwini","rekha":7,"c":[1],"c_raw":"मेष","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 4 कर्क रात्रि 11।29 से 11।48 रात्रि 22।29 या. व्यतीपातः"},{"id":"VM_2083_053","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-12-04","date_display":"04.12.2026","vaar_hi":"शुक्र","tithi_hi":"मार्गशीर्ष कृष्ण 11","nak_hi":"चित्रा","nak_en":"Chitra","rekha":9,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 3 मिथुन रात्रि 6।30 से 8।44"},{"id":"VM_2083_054","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2026-12-05","date_display":"05.12.2026","vaar_hi":"शनि","tithi_hi":"मार्गशीर्ष कृष्ण 12","nak_hi":"चित्रा","nak_en":"Chitra","rekha":9,"c":[7],"c_raw":"तुला","c_tr":false,"s":[8],"g":[5],"lagna":"विवाह लग्न 9 धनु दिवा 8।06 से 10।10"},{"id":"VM_2083_055","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2027-01-27","date_display":"27.01.2027","vaar_hi":"बुध","tithi_hi":"माघ कृष्ण 6","nak_hi":"चित्रा","nak_en":"Chitra","rekha":8,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[10],"g":[4],"lagna":"विवाह लग्न 7 तुला रात्रि 12।01 से 2।18 रात्रि 11।56 उ. रा. 4 पू. लग्न 8 वृश्चिक रात्रि 2।18 से 3।54"},{"id":"VM_2083_056","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2027-03-11","date_display":"11.03.2027","vaar_hi":"गुरु","tithi_hi":"फाल्गुन शुक्ल 3","nak_hi":"अश्विनी","nak_en":"Ashwini","rekha":8,"c":[1],"c_raw":"मेष","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 2 वृषभ दिवा 11।20 से 12।09"},{"id":"VM_2083_057","cat":"katyayanokta_4_nakshatra_2083","samvat":2083,"date_iso":"2027-03-11","date_display":"11.03.2027","vaar_hi":"गुरु","tithi_hi":"फाल्गुन शुक्ल 3","nak_hi":"अश्विनी","nak_en":"Ashwini","rekha":7,"c":[1],"c_raw":"मेष","c_tr":false,"s":[11],"g":[4],"lagna":"विवाह लग्न 7 तुला रात्रि 9।11 से 11।29 रा. 4 पू. दग्धा परिहारः"},{"id":"VM_2083_058","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-13","date_display":"13.08.2026","vaar_hi":"गुरु","tithi_hi":"श्रावण शुक्ल 1","nak_hi":"मघा","nak_en":"Magha","rekha":9,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[4],"g":[4],"lagna":"विवाह लग्न 1 मेष रात्रि 10।52 से 11।59 गु. 6 परिहारः श. 12 पू. रात्रि 10।52 उ. लग्न 2 वृषभ रात्रि 11।55 से 1।56"},{"id":"VM_2083_059","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-20","date_display":"20.08.2026","vaar_hi":"गुरु","tithi_hi":"श्रावण शुक्ल 8","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":8,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 7 तुला दिवा 10।34 से 10।49 दिवा 10।49 या. अग्नि पंचकः"},{"id":"VM_2083_060","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-20","date_display":"20.08.2026","vaar_hi":"गुरु","tithi_hi":"श्रावण शुक्ल 8","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":9,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 7 तुला दिवा 10।49 से 12।51 दिवा 10।49 या. अग्नि पंचकः गोधूलि शु. 8 परिहारः लग्न 1 मेष रात्रि 9।54 से 11।31 शु. 6 परिहारः श. 12 पू. लग्न 2 वृषभ रात्रि 11।31 से 1।28 लग्न 4 कर्क रात्रि 3।41 से 4।25 शु. 3 पू. रात्रि 4।25 उ. वैधृतिः"},{"id":"VM_2083_061","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-22","date_display":"22.08.2026","vaar_hi":"शनि","tithi_hi":"श्रावण शुक्ल 10","nak_hi":"मूल","nak_en":"Mula","rekha":7,"c":[9],"c_raw":"धनु","c_tr":false,"s":[5],"g":[4],"lagna":"(विवाह लग्न गोधूलि रेखा 8) विवाह लग्न 1 मेष रात्रि 9।46 से 11।23 श. 12 पू. शु. 6 परिहारः दग्धा परिहारः"},{"id":"VM_2083_062","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-23","date_display":"23.08.2026","vaar_hi":"रवि","tithi_hi":"श्रावण शुक्ल 11","nak_hi":"मूल","nak_en":"Mula","rekha":7,"c":[9],"c_raw":"धनु","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 7 तुला दिवा 10।22 से 12।39"},{"id":"VM_2083_063","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-24","date_display":"24.08.2026","vaar_hi":"सोम","tithi_hi":"श्रावण शुक्ल 12","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":9,"c":[9],"c_raw":"धनु","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 1 मेष रात्रि 9।38 से 11।16 शु. 6 परिहारः श. 12 पू."},{"id":"VM_2083_064","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-24","date_display":"24.08.2026","vaar_hi":"सोम","tithi_hi":"श्रावण शुक्ल 12","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":9,"c":[10],"c_raw":"मकर","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 4 कर्क रात्रि 3।35 से 5।47 चं. 7 शु. 3 पू."},{"id":"VM_2083_065","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-25","date_display":"25.08.2026","vaar_hi":"मंगल","tithi_hi":"श्रावण शुक्ल 12","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":9,"c":[10],"c_raw":"मकर","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 7 तुला दिवा 10।14 से 12।32"},{"id":"VM_2083_066","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-25","date_display":"25.08.2026","vaar_hi":"मंगल","tithi_hi":"श्रावण शुक्ल 12","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":8,"c":[10],"c_raw":"मकर","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न गोधूलि शु. 8 परिहारः लग्न 1 मेष रात्रि 9।34 से 10।59 शु. 6 परिहारः भान्तमपि रात्रि 10।59 या."},{"id":"VM_2083_067","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-29","date_display":"29.08.2026","vaar_hi":"शनि","tithi_hi":"भाद्रपद कृष्ण 1","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":10,"c":[12],"c_raw":"मीन","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 4 कर्क रात्रि 3।42 से 5।24 शु. 3 पू. रात्रि 3।42 उ."},{"id":"VM_2083_068","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-08-30","date_display":"30.08.2026","vaar_hi":"रवि","tithi_hi":"भाद्रपद कृष्ण 2","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":10,"c":[12],"c_raw":"मीन","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न गोधूलि शु. 8 परिहारः"},{"id":"VM_2083_069","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-09-12","date_display":"12.09.2026","vaar_hi":"शनि","tithi_hi":"भाद्रपद शुक्ल 1","nak_hi":"हस्त","nak_en":"Hasta","rekha":9,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 10 मकर दिवा 3।41 से 5।25 गु 7 पू. लग्न 4 कर्क रात्रि 2।11 से 4।28"},{"id":"VM_2083_070","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-09-13","date_display":"13.09.2026","vaar_hi":"रवि","tithi_hi":"भाद्रपद शुक्ल 2","nak_hi":"हस्त","nak_en":"Hasta","rekha":8,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 7 तुला दिवा 8।59 से 11।17"},{"id":"VM_2083_071","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-09-13","date_display":"13.09.2026","vaar_hi":"रवि","tithi_hi":"भाद्रपद शुक्ल 2","nak_hi":"चित्रा","nak_en":"Chitra","rekha":7,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 10 मकर दिवा 3।37 से 5।21 गु 7 पू."},{"id":"VM_2083_072","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-09-13","date_display":"13.09.2026","vaar_hi":"रवि","tithi_hi":"भाद्रपद शुक्ल 2","nak_hi":"चित्रा","nak_en":"Chitra","rekha":7,"c":[7],"c_raw":"तुला","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 4 कर्क रात्रि 2।07 से 4।24"},{"id":"VM_2083_073","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-09-14","date_display":"14.09.2026","vaar_hi":"सोम","tithi_hi":"भाद्रपद शुक्ल 3","nak_hi":"स्वाति","nak_en":"Swati","rekha":9,"c":[7],"c_raw":"तुला","c_tr":false,"s":[5],"g":[4],"lagna":"विवाह लग्न 10 मकर दिवा 3।33 से 5।17 गु 7 पू."},{"id":"VM_2083_074","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-09-21","date_display":"21.09.2026","vaar_hi":"सोम","tithi_hi":"भाद्रपद शुक्ल 10","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":7,"c":[9,10],"c_raw":"ध/म.","c_tr":true,"s":[6],"g":[4],"lagna":"विवाह लग्न 7 तुला दिवा 8।27 से 10।45 मं. 10 पू. दिवा 10।12 या. पंचक नहीं रेखा 8 लग्न 8 वृश्चिक दिवा 10।45 से 1।01 रा. 4 पू."},{"id":"VM_2083_075","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-09-23","date_display":"23.09.2026","vaar_hi":"बुध","tithi_hi":"भाद्रपद शुक्ल 12","nak_hi":"श्रवण","nak_en":"Shravana","rekha":9,"c":[10],"c_raw":"मकर","c_tr":false,"s":[6],"g":[4],"lagna":"विवाह लग्न 7 तुला दिवा 8।19 से 9।09 मं. 10 पू. दिवा 9।09 या. भान्तमपि"},{"id":"VM_2083_076","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-11-10","date_display":"10.11.2026","vaar_hi":"मंगल","tithi_hi":"कार्तिक शुक्ल 1","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":10,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[7],"g":[5],"lagna":"विवाह लग्न गोधूलि चं. 8 परिहारः लग्न 2 वृषभ रात्रि 6।07 से 8।04 चं. 7 पू. लग्न 3 मिथुन रात्रि 8।04 से 8।39 (रात्रि 8।39 उ. चोर पंचकः चं. 6 परिहारः विवाह लग्न 3 मिथुन रात्रि 8।39 से 10।17 चं. 6 परिहारः रेखा 9)"},{"id":"VM_2083_077","cat":"vishesh_sampradaya_sambhagiya_2083","samvat":2083,"date_iso":"2026-11-12","date_display":"12.11.2026","vaar_hi":"गुरु","tithi_hi":"कार्तिक शुक्ल 3","nak_hi":"मूल","nak_en":"Mula","rekha":10,"c":[9],"c_raw":"धनु","c_tr":false,"s":[7],"g":[5],"lagna":"विवाह लग्न गोधूलि लग्न 3 मिथुन रात्रि 7।56 से 10।09 चं. 7 परिहारः रात्रि 8।22 उ. रोग पंचकः रेखा 9"},{"id":"VM_2084_078","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-04-19","date_display":"19.04.2027","vaar_hi":"सोम","tithi_hi":"चैत्र शुक्ल पक्ष 13","nak_hi":"हस्त","nak_en":"Hasta","rekha":null,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[1],"g":[4],"lagna":"विवाह लग्न 8 वृश्चिक गु पाद वेधाऽभावः"},{"id":"VM_2084_079","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-04-21","date_display":"21.04.2027","vaar_hi":"बुध","tithi_hi":"वैशाख कृष्ण पक्ष 1","nak_hi":"स्वाति","nak_en":"Swati","rekha":null,"c":[7],"c_raw":"तुला","c_tr":false,"s":[1],"g":[4],"lagna":"विवाह लग्न 8 वृश्चिक लग्न 11 कुम्भ"},{"id":"VM_2084_080","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-04-25","date_display":"25.04.2027","vaar_hi":"रवि","tithi_hi":"वैशाख कृष्ण पक्ष 5","nak_hi":"मूल","nak_en":"Mula","rekha":null,"c":[9],"c_raw":"धनु","c_tr":false,"s":[1],"g":[4],"lagna":"विवाह लग्न 8 धनु रात्रि 9।49 उ. लग्न 11 कुम्भ"},{"id":"VM_2084_081","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-04-26","date_display":"26.04.2027","vaar_hi":"सोम","tithi_hi":"वैशाख कृष्ण पक्ष 5","nak_hi":"मूल","nak_en":"Mula","rekha":null,"c":[9],"c_raw":"धनु","c_tr":false,"s":[1],"g":[4],"lagna":"विवाह लग्न 3 मिथुन दिवा 11।31 या. चं. 7 प."},{"id":"VM_2084_082","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-04-28","date_display":"28.04.2027","vaar_hi":"बुध","tithi_hi":"वैशाख कृष्ण पक्ष 7","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":null,"c":[10],"c_raw":"मकर","c_tr":false,"s":[1],"g":[4],"lagna":"विवाह लग्न 2 वृषभ"},{"id":"VM_2084_083","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-08","date_display":"08.05.2027","vaar_hi":"शनि","tithi_hi":"वैशाख शुक्ल पक्ष 2","nak_hi":"रोहिणी","nak_en":"Rohini","rekha":null,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[1],"g":[4],"lagna":"विवाह लग्न 2 वृषभ चं. 1 परिहारः लग्न 3 मिथुन"},{"id":"VM_2084_084","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-09","date_display":"09.05.2027","vaar_hi":"रवि","tithi_hi":"वैशाख शुक्ल पक्ष 3","nak_hi":"मृगशिरा","nak_en":"Mrigashira","rekha":null,"c":[2],"c_raw":"वृषभ","c_tr":false,"s":[1],"g":[4],"lagna":"विवाह लग्न 2 वृषभ दिवा 7।15 उ. लग्न 3 मिथुन दिवा 8।56 या."},{"id":"VM_2084_085","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-18","date_display":"18.05.2027","vaar_hi":"मंगल","tithi_hi":"वैशाख शुक्ल पक्ष 13","nak_hi":"स्वाति","nak_en":"Swati","rekha":null,"c":[7],"c_raw":"तुला","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 1 मेष चं. 7 श. 12 पू."},{"id":"VM_2084_086","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-19","date_display":"19.05.2027","vaar_hi":"बुध","tithi_hi":"वैशाख शुक्ल पक्ष 14","nak_hi":"स्वाति","nak_en":"Swati","rekha":null,"c":[7],"c_raw":"तुला","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 3 मिथुन"},{"id":"VM_2084_087","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-20","date_display":"20.05.2027","vaar_hi":"गुरु","tithi_hi":"वैशाख शुक्ल पक्ष 15","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":null,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 1 मेष चं. 8 परिहारः श. 12 पू."},{"id":"VM_2084_088","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-21","date_display":"21.05.2027","vaar_hi":"शुक्र","tithi_hi":"ज्येष्ठ कृष्ण पक्ष 1","nak_hi":"अनुराधा","nak_en":"Anuradha","rekha":null,"c":[8],"c_raw":"वृश्चिक","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 3 मिथुन चं. 6 परिहारः"},{"id":"VM_2084_089","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-22","date_display":"22.05.2027","vaar_hi":"शनि","tithi_hi":"ज्येष्ठ कृष्ण पक्ष 2","nak_hi":"मूल","nak_en":"Mula","rekha":null,"c":[9],"c_raw":"धनु","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 1 मेष श. 12 पू."},{"id":"VM_2084_090","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-23","date_display":"23.05.2027","vaar_hi":"रवि","tithi_hi":"ज्येष्ठ कृष्ण पक्ष 3","nak_hi":"मूल","nak_en":"Mula","rekha":null,"c":[9],"c_raw":"धनु","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 3 मिथुन चं. 7 पू. दिवा 7।42 उ."},{"id":"VM_2084_091","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-24","date_display":"24.05.2027","vaar_hi":"सोम","tithi_hi":"ज्येष्ठ कृष्ण पक्ष 4","nak_hi":"उत्तराषाढ","nak_en":"Uttara Ashadha","rekha":null,"c":[9,10],"c_raw":"ध./म.","c_tr":true,"s":[2],"g":[4],"lagna":"विवाह लग्न 1 मेष श. 12 पू. गणितेन क्रान्ति साम्याऽभावः"},{"id":"VM_2084_092","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-05-30","date_display":"30.05.2027","vaar_hi":"रवि","tithi_hi":"ज्येष्ठ कृष्ण पक्ष 9","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":null,"c":[12],"c_raw":"मीन","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न गोधूलि आवश्यके बु. 8"},{"id":"VM_2084_093","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-06-05","date_display":"05.06.2027","vaar_hi":"शनि","tithi_hi":"ज्येष्ठ शुक्ल पक्ष 1","nak_hi":"मृगशिरा","nak_en":"Mrigashira","rekha":null,"c":[3],"c_raw":"मिथुन","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 12 मीन शु. 3 पू."},{"id":"VM_2084_094","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-06-11","date_display":"11.06.2027","vaar_hi":"शुक्र","tithi_hi":"ज्येष्ठ शुक्ल पक्ष 8","nak_hi":"उत्तराफाल्गुनी","nak_en":"Uttara Phalguni","rekha":null,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 12 मीन चं. 7 शु. 3 पू."},{"id":"VM_2084_095","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-06-12","date_display":"12.06.2027","vaar_hi":"शनि","tithi_hi":"ज्येष्ठ शुक्ल पक्ष 9","nak_hi":"उत्तराफाल्गुनी","nak_en":"Uttara Phalguni","rekha":null,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[2],"g":[4],"lagna":"विवाह लग्न 3 मिथुन"},{"id":"VM_2084_096","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-06-18","date_display":"18.06.2027","vaar_hi":"शुक्र","tithi_hi":"ज्येष्ठ शुक्ल पक्ष 15","nak_hi":"मूल","nak_en":"Mula","rekha":null,"c":[9],"c_raw":"धनु","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 12 मीन शु. 3 पू."},{"id":"VM_2084_097","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-06-19","date_display":"19.06.2027","vaar_hi":"शनि","tithi_hi":"ज्येष्ठ शुक्ल पक्ष 15","nak_hi":"मूल","nak_en":"Mula","rekha":null,"c":[9],"c_raw":"धनु","c_tr":false,"s":[3],"g":[4],"lagna":"विवाह लग्न 6 कन्या"},{"id":"VM_2084_098","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-06-27","date_display":"27.06.2027","vaar_hi":"रवि","tithi_hi":"आषाढ कृष्ण पक्ष 8","nak_hi":"उत्तराभाद्रपद","nak_en":"Uttara Bhadrapada","rekha":null,"c":[12],"c_raw":"मीन","c_tr":false,"s":[3],"g":[5],"lagna":"विवाह लग्न 6 कन्या चं. 7 पू. लग्न गोधूलि दग्धा परिहारः"},{"id":"VM_2084_099","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-06-27","date_display":"27.06.2027","vaar_hi":"रवि","tithi_hi":"आषाढ कृष्ण पक्ष 8","nak_hi":"रेवती","nak_en":"Revati","rekha":null,"c":[12],"c_raw":"मीन","c_tr":false,"s":[3],"g":[5],"lagna":"विवाह लग्न 2 वृषभ श. 12 प."},{"id":"VM_2084_100","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-06-28","date_display":"28.06.2027","vaar_hi":"सोम","tithi_hi":"आषाढ कृष्ण पक्ष 9","nak_hi":"रेवती","nak_en":"Revati","rekha":null,"c":[12],"c_raw":"मीन","c_tr":false,"s":[3],"g":[5],"lagna":"विवाह लग्न 6 कन्या चं. 7 पू."},{"id":"VM_2084_101","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-07-08","date_display":"08.07.2027","vaar_hi":"गुरु","tithi_hi":"आषाढ शुक्ल पक्ष 5","nak_hi":"उत्तराफाल्गुनी","nak_en":"Uttara Phalguni","rekha":null,"c":[5],"c_raw":"सिंह","c_tr":false,"s":[3],"g":[5],"lagna":"विवाह लग्न 2 वृषभ मं. युति परिहारः"},{"id":"VM_2084_102","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-07-09","date_display":"09.07.2027","vaar_hi":"शुक्र","tithi_hi":"आषाढ शुक्ल पक्ष 6","nak_hi":"उत्तराफाल्गुनी","nak_en":"Uttara Phalguni","rekha":null,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[3],"g":[5],"lagna":"विवाह लग्न 5 सिंह"},{"id":"VM_2084_103","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-07-10","date_display":"10.07.2027","vaar_hi":"शनि","tithi_hi":"आषाढ शुक्ल पक्ष 7","nak_hi":"हस्त","nak_en":"Hasta","rekha":null,"c":[6],"c_raw":"कन्या","c_tr":false,"s":[3],"g":[5],"lagna":"विवाह लग्न 5 सिंह"},{"id":"VM_2084_104","cat":"sanketik_sarvadeshiya_2084","samvat":2084,"date_iso":"2027-07-12","date_display":"12.07.2027","vaar_hi":"सोम","tithi_hi":"आषाढ शुक्ल पक्ष 9","nak_hi":"स्वाति","nak_en":"Swati","rekha":null,"c":[7],"c_raw":"तुला","c_tr":false,"s":[3],"g":[5],"lagna":"विवाह लग्न 5 सिंह गोधूलि लग्न 11 कुम्भ मं. 8 परिहारः गु. 7 पू."}]};

  const VIVAH_RASHI_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];
  const VIVAH_NAK_HI = [
    'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'अश्लेषा',
    'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
    'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'
  ];
  const VIVAH_TARA_INFO = {
    1: { num: 1, nameHi: 'जन्म', auspicious: true },
    2: { num: 2, nameHi: 'संपत्', auspicious: true },
    3: { num: 3, nameHi: 'विपत्', auspicious: false },
    4: { num: 4, nameHi: 'क्षेम', auspicious: true },
    5: { num: 5, nameHi: 'प्रत्यरि', auspicious: false },
    6: { num: 6, nameHi: 'साधक', auspicious: true },
    7: { num: 7, nameHi: 'वध', auspicious: false },
    8: { num: 8, nameHi: 'मित्र', auspicious: true },
    9: { num: 9, nameHi: 'अति-मित्र', auspicious: true }
  };
  const VIVAH_CAT_HI = {
    sarvadeshiya_2083: 'सर्वदेशीय (2083)',
    katyayanokta_4_nakshatra_2083: 'कात्यायनोक्त 4 नक्षत्र',
    vishesh_sampradaya_sambhagiya_2083: 'विशेष सम्प्रदाय',
    sanketik_sarvadeshiya_2084: 'सांकेतिक (2084)'
  };

  function normV(s) {
    return String(s || '').trim().toLowerCase().replace(/\s+/g, '');
  }

  function resolveRashiNumUI(val) {
    if (typeof val === 'number' && val >= 1 && val <= 12) return Math.trunc(val);
    const n = normV(val);
    if (!n) return 1;
    if (n === normV('कुंभ')) return 11;
    for (let i = 1; i <= 12; i++) {
      if (normV(VIVAH_RASHI_HI[i]) === n) return i;
    }
    return 1;
  }

  function resolveNakNumUI(val) {
    if (typeof val === 'number' && val >= 1 && val <= 27) return Math.trunc(val);
    const n = normV(val);
    if (!n) return null;
    const aliases = {
      'अश्वनी': 1, 'मृगशीर्ष': 5, 'आद्रा': 6, 'आश्लेषा': 9,
      'पूर्वफाल्गुनी': 11, 'पूर्वाफाल्गुनी': 11, 'उत्तरफाल्गुनी': 12, 'उत्तराफाल्गुनी': 12,
      'स्वाती': 15, 'स्वाति': 15, 'मूला': 19, 'मूल': 19,
      'पूर्वाषाढ': 20, 'पूर्वाषाढ़ा': 20, 'उत्तराषाढ': 21, 'उत्तराषाढ़ा': 21,
      'श्रवणा': 22, 'धनिष्ठा': 23, 'पूर्वाभाद्रपद': 25, 'उत्तराभाद्रपद': 26
    };
    if (aliases[n]) return aliases[n];
    for (let i = 0; i < 27; i++) {
      if (normV(VIVAH_NAK_HI[i]) === n) return i + 1;
    }
    return null;
  }

  function relHouseUI(fromSign, toSign) {
    return ((toSign - fromSign + 12) % 12) + 1;
  }

  function evalCoupleVivahUI(boySide, girlSide) {
    const boyRashi = resolveRashiNumUI(boySide?.rashiNum || boySide?.rashiHi);
    const girlRashi = resolveRashiNumUI(girlSide?.rashiNum || girlSide?.rashiHi);
    const boyNak = resolveNakNumUI(boySide?.nakshatraNum || boySide?.nakshatraHi);
    const girlNak = resolveNakNumUI(girlSide?.nakshatraNum || girlSide?.nakshatraHi);

    const amanyMap = new Map();
    for (const a of (VIVAH_COMPACT_DATA.amany_doshyukt_muhurats_2083 || [])) {
      if (!amanyMap.has(a.date_iso)) amanyMap.set(a.date_iso, []);
      amanyMap.get(a.date_iso).push(a);
    }

    let uttamCount = 0, grahyCount = 0, varjitCount = 0;
    const muhurats = (VIVAH_COMPACT_DATA.muhurats || []).map(m => {
      const evalC = (natal) => {
        const entries = (m.c || [1]).map(tr => {
          const h = relHouseUI(natal, tr);
          const status = [1,3,6,7,10,11].includes(h) ? 'शुभ' : ([4,8,12].includes(h) ? 'अशुभ' : 'मध्यम');
          return { house: h, status };
        });
        const all4812 = entries.every(e => e.status === 'अशुभ');
        const has4812 = entries.some(e => e.status === 'अशुभ');
        const hasShubh = entries.some(e => e.status === 'शुभ');
        const status = all4812 ? 'वर्जित' : (has4812 ? 'संधि-परिहार' : (hasShubh ? 'शुभ' : 'मध्यम'));
        return { houses: entries.map(e => e.house), status, has4812, all4812 };
      };
      const evalS = (natal) => {
        const h = relHouseUI(natal, (m.s && m.s[0]) || 1);
        const status = [3,6,10,11].includes(h) ? 'शुभ' : ([4,8,12].includes(h) ? 'वर्जित' : 'मध्यम');
        return { house: h, status, is4812: [4,8,12].includes(h) };
      };
      const evalG = (natal) => {
        const h = relHouseUI(natal, (m.g && m.g[0]) || 1);
        const status = [2,5,7,9,11].includes(h) ? 'शुभ' : ([4,8,12].includes(h) ? 'वर्जित' : 'मध्यम');
        return { house: h, status, is4812: [4,8,12].includes(h) };
      };
      const evalT = (jNak) => {
        const mNak = resolveNakNumUI(m.nak_hi) || resolveNakNumUI(m.nak_en);
        if (!jNak || !mNak) return { taraNum: null, nameHi: 'अज्ञात', isBad: false };
        const t = (((((mNak - jNak + 27) % 27) + 1) - 1) % 9) + 1;
        const info = VIVAH_TARA_INFO[t];
        return { taraNum: t, nameHi: info.nameHi, isBad: !info.auspicious };
      };

      const varC = evalC(boyRashi);
      const vadhuC = evalC(girlRashi);
      const varS = evalS(boyRashi);
      const vadhuG = evalG(girlRashi);
      const varT = evalT(boyNak);
      const vadhuT = evalT(girlNak);
      const amanyMatches = amanyMap.get(m.date_iso) || [];

      let verdict = 'उत्तम', verdictKey = 'uttam';
      if (varC.all4812 || vadhuC.all4812 || (varS.is4812 && vadhuG.is4812) || (varT.taraNum === 7 && vadhuT.taraNum === 7)) {
        verdict = 'वर्जित'; verdictKey = 'varjit'; varjitCount++;
      } else if (varC.has4812 || vadhuC.has4812 || varS.is4812 || vadhuG.is4812 || varT.isBad || vadhuT.isBad) {
        verdict = 'ग्राह्य (परिहार सहित)'; verdictKey = 'grahy'; grahyCount++;
      } else {
        uttamCount++;
      }

      return {
        ...m,
        categoryLabelHi: VIVAH_CAT_HI[m.cat] || m.cat,
        varBal: { chandra: varC, surya: varS, tara: varT },
        vadhuBal: { chandra: vadhuC, guru: vadhuG, tara: vadhuT },
        amanyMatches,
        verdict,
        verdictKey
      };
    });

    return {
      summary: {
        totalMuhurats: muhurats.length,
        uttamCount,
        grahyCount,
        varjitCount,
        boyRashiHi: VIVAH_RASHI_HI[boyRashi],
        boyNakHi: boyNak ? VIVAH_NAK_HI[boyNak - 1] : (boySide?.nakshatraHi || ''),
        girlRashiHi: VIVAH_RASHI_HI[girlRashi],
        girlNakHi: girlNak ? VIVAH_NAK_HI[girlNak - 1] : (girlSide?.nakshatraHi || '')
      },
      muhurats,
      varjitKalansh: VIVAH_COMPACT_DATA.varjit_kalansh_2083 || [],
      specialRules: VIVAH_COMPACT_DATA.special_rules || {},
      amanyDates: VIVAH_COMPACT_DATA.amany_doshyukt_muhurats_2083 || []
    };
  }

  if (!global.__vivahMuhuratDelegated && typeof document !== 'undefined') {
    global.__vivahMuhuratDelegated = true;
    document.addEventListener('click', (e) => {
      const btn = e.target && typeof e.target.closest === 'function' ? e.target.closest('[data-vivah-filter]') : null;
      if (!btn) return;
      const root = btn.closest('#vivahMuhuratSection');
      if (!root) return;
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      const filter = btn.getAttribute('data-vivah-filter');
      root.querySelectorAll('[data-vivah-filter]').forEach(b => {
        b.classList.toggle('active', b === btn);
      });
      const tableWrap = root.querySelector('[data-vivah-panel="muhurats"]');
      const kalanshPanel = root.querySelector('[data-vivah-panel="varjit_kalansh"]') || root.querySelector('[data-vivah-panel="varjit_kalansh"]');
      const amanyPanel = root.querySelector('[data-vivah-panel="amany"]');
      if (filter === 'varjit_kalansh' || filter === 'kalansh') {
        if (tableWrap) tableWrap.style.display = 'none';
        if (kalanshPanel) kalanshPanel.style.display = '';
        if (amanyPanel) amanyPanel.style.display = 'none';
      } else if (filter === 'amany') {
        if (tableWrap) tableWrap.style.display = 'none';
        if (kalanshPanel) kalanshPanel.style.display = 'none';
        if (amanyPanel) amanyPanel.style.display = '';
      } else {
        if (tableWrap) tableWrap.style.display = '';
        if (kalanshPanel) kalanshPanel.style.display = 'none';
        if (amanyPanel) amanyPanel.style.display = 'none';
        root.querySelectorAll('tr[data-vivah-verdict]').forEach(tr => {
          const vk = tr.getAttribute('data-vivah-verdict');
          tr.style.display = (filter === 'all' || vk === filter) ? '' : 'none';
        });
      }
    });
  }

  function renderVivahMuhuratSection(matchResult, milanState = {}) {
    const safeState = milanState || {};
    const hasValidVivahData = Boolean(
      safeState.vivahData &&
      safeState.vivahData.summary &&
      Array.isArray(safeState.vivahData.muhurats) &&
      safeState.vivahData.muhurats.length > 0
    );
    const vivah = hasValidVivahData
      ? safeState.vivahData
      : evalCoupleVivahUI(matchResult?.boy || {}, matchResult?.girl || {});
    const s = vivah.summary || { totalMuhurats: 0, uttamCount: 0, grahyCount: 0, varjitCount: 0, boyRashiHi: '—', boyNakHi: '—', girlRashiHi: '—', girlNakHi: '—' };
    const varjitKalanshList = Array.isArray(vivah.varjitKalansh) ? vivah.varjitKalansh : [];
    const amanyDatesList = Array.isArray(vivah.amanyDates) ? vivah.amanyDates : [];
    const pillCls = (status) => {
      if (status === 'शुभ') return 'dig-strong';
      if (status === 'वर्जित' || status === 'अशुभ') return 'dig-weak';
      return 'dig-neutral';
    };
    const verdictBadge = (vk, vText) => {
      const cls = vk === 'uttam' ? 'dig-strong' : (vk === 'varjit' ? 'dig-weak' : 'dig-neutral');
      return '<span class="dig-pill ' + cls + '">' + esc(vText) + '</span>';
    };

    const rowsHtml = vivah.muhurats.map(m => {
      const hideByDefault = m.verdictKey !== 'uttam' ? 'style="display:none"' : '';
      const rekhaTxt = m.rekha != null ? (m.rekha + '/10') : 'सांकेतिक (2084)';
      const amanyWarn = m.amanyMatches && m.amanyMatches.length
        ? '<div style="margin-top:4px;font-size:11px;color:var(--kumkum, #7A1E1E)">⚠ तिथि-नक्षत्र सावधानी: ' + esc(m.amanyMatches.map(a => a.tithi_nakshatra_hi + ' (' + a.reason_hi + ')').join('; ')) + '</div>'
        : '';
      return '<tr data-vivah-verdict="' + esc(m.verdictKey) + '" ' + hideByDefault + '>' +
        '<td><strong>' + esc(m.date_display) + '</strong><br><small>' + esc(m.vaar_hi) + 'वार · संवत् ' + esc(m.samvat) + '</small></td>' +
        '<td><strong>' + esc(m.tithi_hi || m.masa_paksha_tithi_hi) + '</strong><br><small>' + esc(m.nak_hi || m.nakshatra_hi) + ' · ' + esc(m.categoryLabelHi) + '</small></td>' +
        '<td class="mono-cell" style="text-align:center"><strong>' + esc(rekhaTxt) + '</strong></td>' +
        '<td><div style="display:flex;flex-wrap:wrap;gap:4px">' +
          '<span class="dig-pill ' + pillCls(m.varBal.chandra.status) + '">चं ' + esc(m.varBal.chandra.houses.join('/')) + ' · ' + esc(m.varBal.chandra.status) + '</span>' +
          '<span class="dig-pill ' + pillCls(m.varBal.surya.status) + '">सू ' + esc(m.varBal.surya.house) + ' · ' + esc(m.varBal.surya.status) + '</span>' +
          '<span class="dig-pill ' + (m.varBal.tara.isBad ? 'dig-weak' : 'dig-strong') + '">तारा: ' + esc(m.varBal.tara.nameHi) + '</span>' +
        '</div></td>' +
        '<td><div style="display:flex;flex-wrap:wrap;gap:4px">' +
          '<span class="dig-pill ' + pillCls(m.vadhuBal.chandra.status) + '">चं ' + esc(m.vadhuBal.chandra.houses.join('/')) + ' · ' + esc(m.vadhuBal.chandra.status) + '</span>' +
          '<span class="dig-pill ' + pillCls(m.vadhuBal.guru.status) + '">गु ' + esc(m.vadhuBal.guru.house) + ' · ' + esc(m.vadhuBal.guru.status) + '</span>' +
          '<span class="dig-pill ' + (m.vadhuBal.tara.isBad ? 'dig-weak' : 'dig-strong') + '">तारा: ' + esc(m.vadhuBal.tara.nameHi) + '</span>' +
        '</div></td>' +
        '<td style="font-size:12px;max-width:280px">' + esc(m.lagna || m.lagna_time_and_remedy_hi) + amanyWarn + '</td>' +
        '<td style="text-align:center">' + verdictBadge(m.verdictKey, m.verdict) + '</td>' +
      '</tr>';
    }).join('');

    const kalanshHtml = varjitKalanshList.map(v =>
      '<tr><td><strong>' + esc(v.name_hi) + '</strong></td><td class="mono-cell">' + esc(v.start_iso) + ' → ' + esc(v.end_iso) + '</td><td>' + esc(v.detail_hi) + '</td></tr>'
    ).join('');

    const amanyHtml = amanyDatesList.map(a =>
      '<tr><td class="mono-cell"><strong>' + esc(a.date_iso) + '</strong></td><td>' + esc(a.paksha_hi) + '</td><td>' + esc(a.tithi_nakshatra_hi) + '</td><td>' + esc(a.reason_hi) + '</td></tr>'
    ).join('');

    return '<section class="surface-card studio-panel" id="vivahMuhuratSection" style="margin-top:16px;background:var(--bg-card, #FFFDF9);border-color:var(--border-sandal, #E2D2B5);color:var(--ink-primary, #2C1E16)">' +
      '<div class="surface-head">' +
        '<div>' +
          '<h2>विवाह मुहूर्त एवं त्रिबल शुद्धि (संवत् 2083–84)</h2>' +
          '<p>वर (' + esc(s.boyRashiHi) + ' · ' + esc(s.boyNakHi) + ') × वधू (' + esc(s.girlRashiHi) + ' · ' + esc(s.girlNakHi) + ') — निर्णय सागर पंचांग (104 मुहूर्त)</p>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<span class="dig-pill dig-strong">उत्तम: ' + s.uttamCount + '</span>' +
          '<span class="dig-pill dig-neutral">परिहार सहित: ' + s.grahyCount + '</span>' +
          '<span class="dig-pill dig-weak">वर्जित: ' + s.varjitCount + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="studio-tabs" style="margin:12px 0">' +
        '<button type="button" class="studio-tab active" data-vivah-filter="uttam">केवल उत्तम (शुभ) (' + s.uttamCount + ')</button>' +
        '<button type="button" class="studio-tab" data-vivah-filter="grahy">परिहार सहित ग्राह्य (' + s.grahyCount + ')</button>' +
        '<button type="button" class="studio-tab" data-vivah-filter="all">सभी ' + s.totalMuhurats + ' तिथियाँ</button>' +
        '<button type="button" class="studio-tab" data-vivah-filter="varjit_kalansh">वर्जित कालांश (' + varjitKalanshList.length + ')</button>' +
        '<button type="button" class="studio-tab" data-vivah-filter="amany">अमान्य दोषयुक्त तिथियाँ (' + amanyDatesList.length + ')</button>' +
      '</div>' +
      '<div class="table-wrap studio-table-wrap" data-vivah-panel="muhurats">' +
        '<table class="data-table studio-table compact-table">' +
          '<thead><tr><th>तिथि व वार</th><th>तिथि व नक्षत्र</th><th style="text-align:center">रेखा</th><th>वर (चन्द्र / सूर्य / तारा)</th><th>वधू (चन्द्र / गुरु / तारा)</th><th>लग्न समय एवं परिहार</th><th style="text-align:center">निर्णय</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="table-wrap studio-table-wrap" data-vivah-panel="varjit_kalansh" style="display:none">' +
        '<table class="data-table studio-table compact-table">' +
          '<thead><tr><th>वर्जित कालांश</th><th>अवधि</th><th>विवरण</th></tr></thead>' +
          '<tbody>' + kalanshHtml + '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="table-wrap studio-table-wrap" data-vivah-panel="amany" style="display:none">' +
        '<table class="data-table studio-table compact-table">' +
          '<thead><tr><th>दिनांक</th><th>पक्ष</th><th>तिथि / नक्षत्र</th><th>अमान्य कारण (दोष)</th></tr></thead>' +
          '<tbody>' + amanyHtml + '</tbody>' +
        '</table>' +
      '</div>' +
    '</section>';
  }

  let _lastMatchResult = null;
  let _lastMilanState = {};

  function parseTzHours(tz) {
    if (typeof tz === 'number' && Number.isFinite(tz)) return tz;
    const s = String(tz || '+05:30').trim();
    if (/kolkata|ist|india/i.test(s)) return 5.5;
    const m = s.match(/^([+-]?)(\d{1,2})(?::?(\d{2}))?$/);
    if (!m) return 5.5;
    const sign = m[1] === '-' ? -1 : 1;
    return sign * (parseInt(m[2], 10) + (parseInt(m[3] || '0', 10) / 60));
  }

  function searchMilanCities(query) {
    const q = String(query || '').trim();
    const engines = global.TSJ_ENGINES;
    if (engines && engines.cities && typeof engines.cities.searchCities === 'function') {
      return engines.cities.searchCities(q) || [];
    }
    return [];
  }

  async function resolveChartObj(chartOrId) {
    if (!chartOrId) return null;
    if (typeof chartOrId === 'string' || typeof chartOrId === 'number') {
      if (global.astroAPI && typeof global.astroAPI.getChart === 'function') {
        const rec = await global.astroAPI.getChart(String(chartOrId));
        return rec || null;
      }
      return null;
    }
    if (typeof chartOrId === 'object') {
      if (chartOrId.chartId && global.astroAPI && typeof global.astroAPI.getChart === 'function') {
        const rec = await global.astroAPI.getChart(String(chartOrId.chartId));
        return rec || chartOrId;
      }
      return chartOrId;
    }
    return null;
  }

  function extractInnerChart(rec) {
    if (!rec || typeof rec !== 'object') return null;
    let c = rec.chart || rec.chart_json || rec;
    if (typeof c === 'string') {
      try { c = JSON.parse(c); } catch (_) { return null; }
    }
    if (c && c.planets && c.planets.Mo) return c;
    return null;
  }

  async function calculateDirectChart(person, fallbackName) {
    const p = person || {};
    const birthDate = String(p.birthDate || p.birth_date || '1995-05-15').trim();
    const rawTime = String(p.birthTime || p.birth_time || '08:30').trim();
    const birthTime = rawTime.length === 5 ? rawTime + ':00' : rawTime;
    const latitude = Number.isFinite(Number(p.latitude)) ? Number(p.latitude) : 24.6467;
    const longitude = Number.isFinite(Number(p.longitude)) ? Number(p.longitude) : 77.3114;
    const timezoneOffset = parseTzHours(p.timezoneOffset != null ? p.timezoneOffset : (p.timezone || '+05:30'));

    const engines = global.TSJ_ENGINES;
    let chart = null;
    if (engines && engines.vedic && typeof engines.vedic.calculateChart === 'function') {
      chart = await engines.vedic.calculateChart({
        birthDate,
        birthTime,
        latitude,
        longitude,
        timezoneOffset,
        ayanamsa: 'true_citra',
        houseSystem: 'whole_sign',
        nodeMode: 'true',
        zodiacMode: 'sidereal'
      });
    } else if (global.astroAPI && typeof global.astroAPI.calculateChart === 'function') {
      const res = await global.astroAPI.calculateChart({
        displayName: p.name || fallbackName,
        birthDate,
        birthTime,
        latitude,
        longitude,
        timezone: p.timezone || '+05:30',
        placeName: p.placeName || 'Guna, Madhya Pradesh',
        persist: false
      });
      chart = (res && (res.chart || (res.record && (res.record.chart || res.record.chart_json)))) || null;
    }
    if (!chart || !chart.planets || !chart.planets.Mo) {
      throw new Error((p.name || fallbackName) + ' की कुंडली गणना नहीं हो सकी।');
    }
    return {
      display_name: (p.name || fallbackName).trim() || fallbackName,
      birth_date: birthDate,
      birth_time: birthTime,
      place_name: p.placeName || 'Guna, Madhya Pradesh',
      chart
    };
  }

  async function matchCharts(params) {
    const engines = global.TSJ_ENGINES || {};
    const p4 = engines.phase4 || {};
    if (typeof p4.calcAshtakootaMilan !== 'function') {
      throw new Error('अष्टकूट मिलान इंजन उपलब्ध नहीं है।');
    }

    const p = params || {};
    const mode = p.mode || ((p.boy && p.boy.mode) || (p.boyChartId || p.boyChart ? 'kundli' : 'kundli'));

    let bRec = null;
    let gRec = null;
    let bChart = null;
    let gChart = null;
    let boyName = 'वर';
    let girlName = 'वधू';
    let boyMeta = {};
    let girlMeta = {};

    if (mode === 'nakshatra') {
      const bIn = p.boy || {};
      const gIn = p.girl || {};
      boyName = (bIn.name || '').trim() || 'वर';
      girlName = (gIn.name || '').trim() || 'वधू';
      const bMo = p4.resolveMoonFromNakPada(Number(bIn.nakshatraNum || 1), Number(bIn.pada || 1));
      const gMo = p4.resolveMoonFromNakPada(Number(gIn.nakshatraNum || 1), Number(gIn.pada || 1));
      bChart = { planets: { Mo: bMo } };
      gChart = { planets: { Mo: gMo } };
      boyMeta = bMo;
      girlMeta = gMo;
    } else if (mode === 'namakshar') {
      const bIn = p.boy || {};
      const gIn = p.girl || {};
      boyName = (bIn.name || '').trim() || (bIn.namakshar ? 'वर (' + bIn.namakshar + ')' : 'वर');
      girlName = (gIn.name || '').trim() || (gIn.namakshar ? 'वधू (' + gIn.namakshar + ')' : 'वधू');
      const bMo = p4.resolveMoonFromNamaksharOrName(bIn.namakshar || '', bIn.name || '');
      const gMo = p4.resolveMoonFromNamaksharOrName(gIn.namakshar || '', gIn.name || '');
      bChart = { planets: { Mo: bMo } };
      gChart = { planets: { Mo: gMo } };
      boyMeta = bMo;
      girlMeta = gMo;
    } else if (mode === 'direct') {
      bRec = await calculateDirectChart(p.boy, 'वर');
      gRec = await calculateDirectChart(p.girl, 'वधू');
      bChart = extractInnerChart(bRec);
      gChart = extractInnerChart(gRec);
      boyName = bRec.display_name;
      girlName = gRec.display_name;
      boyMeta = bChart.planets.Mo;
      girlMeta = gChart.planets.Mo;
    } else {
      const boyInput = p.boyChart || p.boyChartId || p.boyId || (p.boy && (p.boy.chart || p.boy.chartId || p.boy.id));
      const girlInput = p.girlChart || p.girlChartId || p.girlId || (p.girl && (p.girl.chart || p.girl.chartId || p.girl.id));
      bRec = await resolveChartObj(boyInput);
      gRec = await resolveChartObj(girlInput);
      bChart = extractInnerChart(bRec);
      gChart = extractInnerChart(gRec);
      if (!bChart || !gChart) {
        throw new Error('कृपया वर और वधू दोनों की वैध कुंडली चुनें।');
      }
      boyName = (bRec && (bRec.display_name || bRec.name)) || 'वर';
      girlName = (gRec && (gRec.display_name || gRec.name)) || 'वधू';
      boyMeta = bChart.planets.Mo;
      girlMeta = gChart.planets.Mo;
    }

    const res = p4.calcAshtakootaMilan(bChart, gChart);
    const totalObtained = Number.isFinite(Number(res.totalObtained)) ? Number(res.totalObtained) : 0;
    const totalMax = Number.isFinite(Number(res.totalMax)) ? Number(res.totalMax) : 36;

    return Object.assign({}, res, {
      ok: true,
      mode,
      totalObtained,
      totalMax,
      boyChart: bChart,
      girlChart: gChart,
      boy: {
        name: boyName,
        rashiHi: boyMeta.signHi || (bChart.planets.Mo && bChart.planets.Mo.signHi) || '—',
        nakshatraHi: boyMeta.nakshatraHi || (bChart.planets.Mo && bChart.planets.Mo.nakshatraHi) || '—',
        pada: Number.isFinite(Number(boyMeta.pada)) ? Number(boyMeta.pada) : (bChart.planets.Mo && bChart.planets.Mo.pada) || 1,
        namakshar: boyMeta.namakshar || ''
      },
      girl: {
        name: girlName,
        rashiHi: girlMeta.signHi || (gChart.planets.Mo && gChart.planets.Mo.signHi) || '—',
        nakshatraHi: girlMeta.nakshatraHi || (gChart.planets.Mo && gChart.planets.Mo.nakshatraHi) || '—',
        pada: Number.isFinite(Number(girlMeta.pada)) ? Number(girlMeta.pada) : (gChart.planets.Mo && gChart.planets.Mo.pada) || 1,
        namakshar: girlMeta.namakshar || ''
      }
    });
  }

  function buildMilanPdfHtml(m) {
    const boyObj = (m && m.boy) || {};
    const girlObj = (m && m.girl) || {};
    const totalObt = Number.isFinite(Number(m && m.totalObtained)) ? Number(m.totalObtained) : 0;
    const totalMax = Number.isFinite(Number(m && m.totalMax)) && Number(m.totalMax) > 0 ? Number(m.totalMax) : 36;
    const pct = Math.round((totalObt / totalMax) * 100);
    const rows = ((m && m.kootas) || []).map(k => {
      const kMax = Number.isFinite(Number(k.max)) ? k.max : 0;
      const kObt = Number.isFinite(Number(k.obtained)) ? k.obtained : 0;
      return `<tr><td><strong>${esc(k.nameHi || '')}</strong></td><td>${esc(k.boy || '—')}</td><td>${esc(k.girl || '—')}</td><td style="text-align:center">${kMax}</td><td style="text-align:center"><strong>${kObt}</strong></td></tr>`;
    }).join('');
    return `<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>कुंडली मिलान रिपोर्ट — ${esc((boyObj.name || "वर"))} × ${esc((girlObj.name || "वधू"))}</title>
<style>body{font-family:"Noto Sans Devanagari","Segoe UI",sans-serif;color:#2b211c;margin:24px;line-height:1.5}
.hdr{border-bottom:3px solid #7A1E1E;padding-bottom:10px;margin-bottom:16px}
.hdr h1{margin:0;color:#7A1E1E;font-size:20px}
.score{background:#FFF7EA;border:1px solid #E4D7C1;border-radius:10px;padding:14px;text-align:center;margin-bottom:16px}
.score .big{font-size:28px;font-weight:800;color:#7A1E1E}
table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13px}
th,td{border:1px solid #E4D7C1;padding:7px 9px;text-align:left}
th{background:#F5EFE6;color:#7A1E1E}
.meta{display:flex;justify-content:space-between;gap:12px;margin:12px 0;font-size:13px}
.meta div{flex:1;background:#FFFDF9;border:1px solid #E4D7C1;border-radius:8px;padding:10px}</style></head>
<body>
<div class="hdr"><h1>श्रीजी ज्योतिष केंद्र — अष्टकूट कुंडली मिलान रिपोर्ट</h1><div>${esc((boyObj.name || "वर"))} × ${esc((girlObj.name || "वधू"))}</div></div>
<div class="score"><div class="big">${totalObt} / ${totalMax} (${pct}%)</div><div><strong>${esc(m.verdictHi)}</strong></div>
<div>${m.nadiDosha ? 'नाड़ी दोष उपस्थित' : 'नाड़ी दोष नहीं'} · ${m.bhakootDosha ? 'भकूट दोष उपस्थित' : 'भकूट शुभ'} · ${m.manglikApplicable === false ? 'मांगलिक: पूर्ण कुंडली से जाँचें' : (m.manglikMatchOk ? 'मांगलिक मिलान अनुकूल' : 'मांगलिक असंतुलन (विचारणीय)')}</div></div>
<div class="meta">
  <div><strong>वर: ${esc((boyObj.name || "वर"))}</strong><br>${esc((boyObj.rashiHi || "—"))} राशि · ${esc((boyObj.nakshatraHi || "—"))} (चरण ${(boyObj.pada || 1)})<br>${m.manglikApplicable !== false ? esc(m.boyManglik?.level || '') : ''}</div>
  <div><strong>वधू: ${esc((girlObj.name || "वधू"))}</strong><br>${esc((girlObj.rashiHi || "—"))} राशि · ${esc((girlObj.nakshatraHi || "—"))} (चरण ${(girlObj.pada || 1)})<br>${m.manglikApplicable !== false ? esc(m.girlManglik?.level || '') : ''}</div>
</div>
<table><thead><tr><th>कूट</th><th>वर</th><th>वधू</th><th style="text-align:center">अधिकतम</th><th style="text-align:center">प्राप्त</th></tr></thead>
<tbody>${rows}<tr><td colspan="3"><strong>कुल योग</strong></td><td style="text-align:center"><strong>${totalMax}</strong></td><td style="text-align:center"><strong>${totalObt}</strong></td></tr></tbody></table>
</body></html>`;
  }

  function renderMatchResultHtml(matchResult, milanState = {}) {
    if (!matchResult) return '';
    const m = matchResult;
    _lastMatchResult = m;
    _lastMilanState = milanState || {};
    const totalObtained = Number.isFinite(Number(m.totalObtained)) ? Number(m.totalObtained) : 0;
    const totalMax = Number.isFinite(Number(m.totalMax)) && Number(m.totalMax) > 0 ? Number(m.totalMax) : 36;
    const pct = Math.round((totalObtained / totalMax) * 100);
    const modeBadge = m.mode === 'nakshatra' ? 'नक्षत्र व चरण मिलान'
      : (m.mode === 'namakshar' ? 'नाम अक्षर मिलान'
      : (m.mode === 'direct' ? 'तुरंत कुंडली मिलान' : 'पूर्ण कुंडली मिलान'));
    const rows = (m.kootas || []).map(k => `
      <tr>
        <td><strong>${esc(k.nameHi || '')}</strong></td>
        <td>${esc(k.boy || '—')}</td>
        <td>${esc(k.girl || '—')}</td>
        <td class="mono-cell" style="text-align:center">${Number.isFinite(Number(k.max)) ? k.max : 0}</td>
        <td class="mono-cell ${k.obtained === 0 ? 'sb-txt-fail' : (k.obtained >= k.max * 0.7 ? 'sb-txt-pass' : '')}" style="text-align:center"><strong>${Number.isFinite(Number(k.obtained)) ? k.obtained : 0}</strong></td>
      </tr>`).join('');

    const manglikBadge = m.manglikApplicable === false
      ? '<span class="dig-pill dig-neutral">मांगलिक: पूर्ण कुंडली से जाँचें</span>'
      : `<span class="dig-pill ${m.manglikMatchOk ? 'dig-strong' : 'dig-weak'}">${m.manglikMatchOk ? 'मांगलिक मिलान अनुकूल' : 'मांगलिक असंतुलन (विचारणीय)'}</span>`;

    const boyObj = m.boy || {};
    const girlObj = m.girl || {};

    return `
      <div class="studio-grid" style="margin-top:14px">
        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>मिलान सारांश (36 गुण अष्टकूट)</h2><p>${esc(boyObj.name || 'वर')} × ${esc(girlObj.name || 'वधू')}</p></div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <span class="pill-soon">${esc(modeBadge)}</span>
              <button type="button" class="button button-primary small" id="saveMilanPdfBtn">📄 मिलान PDF सेव करें</button>
              <button type="button" class="button small" id="shareMilanWaBtn">📲 WhatsApp शेयर</button>
            </div>
          </div>
          <div style="padding:18px;text-align:center">
            <div class="milan-score-box ${esc(m.verdictClass || 'good')}">
              <div class="milan-big">${totalObtained}<span> / ${totalMax}</span></div>
              <div class="milan-verdict">${esc(m.verdictHi || '')} (${pct}%)</div>
            </div>
            <div class="milan-badges">
              <span class="dig-pill ${m.nadiDosha ? 'dig-weak' : 'dig-strong'}">${m.nadiDosha ? 'नाड़ी दोष उपस्थित' : 'नाड़ी दोष नहीं'}</span>
              <span class="dig-pill ${m.bhakootDosha ? 'dig-weak' : 'dig-strong'}">${m.bhakootDosha ? 'भकूट दोष उपस्थित' : 'भकूट शुभ'}</span>
              ${manglikBadge}
            </div>
            <div class="milan-pair-meta">
              <div><strong>वर: ${esc(boyObj.name || 'वर')}</strong><br><small>${esc(boyObj.rashiHi || '—')} राशि · ${esc(boyObj.nakshatraHi || '—')} (चरण ${boyObj.pada || 1}${boyObj.namakshar ? ` · अक्षर "${esc(boyObj.namakshar)}"` : ''})${m.manglikApplicable !== false ? ` · ${esc(m.boyManglik?.level || '')}` : ''}</small></div>
              <div><strong>वधू: ${esc(girlObj.name || 'वधू')}</strong><br><small>${esc(girlObj.rashiHi || '—')} राशि · ${esc(girlObj.nakshatraHi || '—')} (चरण ${girlObj.pada || 1}${girlObj.namakshar ? ` · अक्षर "${esc(girlObj.namakshar)}"` : ''})${m.manglikApplicable !== false ? ` · ${esc(m.girlManglik?.level || '')}` : ''}</small></div>
            </div>
          </div>
        </section>

        <section class="surface-card studio-panel">
          <div class="surface-head"><div><h2>अष्टकूट गुण तालिका</h2><p>वर्ण, वश्य, तारा, योनि, ग्रह मैत्री, गण, भकूट व नाड़ी</p></div></div>
          <div class="table-wrap studio-table-wrap">
            <table class="data-table studio-table">
              <thead><tr><th>कूट</th><th>वर</th><th>वधू</th><th style="text-align:center">अधिकतम</th><th style="text-align:center">प्राप्त</th></tr></thead>
              <tbody>
                ${rows}
                <tr class="sb-total-row">
                  <td colspan="3"><strong>कुल योग</strong></td>
                  <td class="mono-cell" style="text-align:center"><strong>${totalMax}</strong></td>
                  <td class="mono-cell ${totalObtained >= 18 ? 'sb-txt-pass' : 'sb-txt-fail'}" style="text-align:center"><strong>${totalObtained}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>${renderVivahMuhuratSection(m, milanState)}`;
  }

  function ensureMilanDelegatedListeners() {
    if (typeof document === 'undefined' || global.__tsjPhase4MilanBound) return;
    global.__tsjPhase4MilanBound = true;

    const renderCitySugHtml = (side, hits) => hits.length
      ? hits.map((c, idx) => `<button type="button" class="city-option" data-milan-city-pick="${side}" data-idx="${idx}"><strong>${esc(c.hi || c.name || '')}</strong><small>${esc(c.name || '')} · ${Number(c.lat || 0).toFixed(2)}°N, ${Number(c.lon || 0).toFixed(2)}°E</small></button>`).join('')
      : '<div style="padding:8px;font-size:12px;color:#6E5D53">कोई शहर नहीं मिला</div>';

    const syncDirectInputsToState = () => {
      if (!_lastMilanState || typeof _lastMilanState !== 'object') return;
      const bName = document.getElementById('milanDirectBoyName');
      const bDate = document.getElementById('milanDirectBoyDate');
      const bTime = document.getElementById('milanDirectBoyTime');
      const bCity = document.querySelector('[data-milan-city-input="boy"]');
      const bLat = document.querySelector('[data-milan-lat="boy"]');
      const bLon = document.querySelector('[data-milan-lon="boy"]');
      const bTz = document.querySelector('[data-milan-tz="boy"]');
      const gName = document.getElementById('milanDirectGirlName');
      const gDate = document.getElementById('milanDirectGirlDate');
      const gTime = document.getElementById('milanDirectGirlTime');
      const gCity = document.querySelector('[data-milan-city-input="girl"]');
      const gLat = document.querySelector('[data-milan-lat="girl"]');
      const gLon = document.querySelector('[data-milan-lon="girl"]');
      const gTz = document.querySelector('[data-milan-tz="girl"]');
      if (bName) _lastMilanState.directBoyName = bName.value;
      if (bDate) _lastMilanState.directBoyDate = bDate.value;
      if (bTime) _lastMilanState.directBoyTime = bTime.value;
      if (bCity) _lastMilanState.directBoyPlace = bCity.value;
      if (bLat) _lastMilanState.directBoyLat = bLat.value;
      if (bLon) _lastMilanState.directBoyLon = bLon.value;
      if (bTz) _lastMilanState.directBoyTz = bTz.value;
      if (gName) _lastMilanState.directGirlName = gName.value;
      if (gDate) _lastMilanState.directGirlDate = gDate.value;
      if (gTime) _lastMilanState.directGirlTime = gTime.value;
      if (gCity) _lastMilanState.directGirlPlace = gCity.value;
      if (gLat) _lastMilanState.directGirlLat = gLat.value;
      if (gLon) _lastMilanState.directGirlLon = gLon.value;
      if (gTz) _lastMilanState.directGirlTz = gTz.value;
    };

    document.addEventListener('input', ev => {
      const inp = ev.target && ev.target.closest ? ev.target.closest('[data-milan-city-input]') : null;
      if (inp) {
        const side = inp.getAttribute('data-milan-city-input');
        const sug = document.querySelector('[data-milan-city-sug="' + side + '"]');
        if (sug) {
          const hits = searchMilanCities(inp.value);
          sug._matches = hits;
          sug.innerHTML = renderCitySugHtml(side, hits);
          sug.hidden = false;
        }
        syncDirectInputsToState();
        return;
      }
      if (ev.target && ev.target.id && ev.target.id.startsWith('milanDirect')) {
        syncDirectInputsToState();
      }
    });

    document.addEventListener('focusin', ev => {
      const inp = ev.target && ev.target.closest ? ev.target.closest('[data-milan-city-input]') : null;
      if (!inp) return;
      const side = inp.getAttribute('data-milan-city-input');
      const sug = document.querySelector('[data-milan-city-sug="' + side + '"]');
      if (!sug) return;
      const hits = searchMilanCities(inp.value);
      sug._matches = hits;
      sug.innerHTML = renderCitySugHtml(side, hits);
      sug.hidden = false;
    });

    document.addEventListener('click', async ev => {
      const pickBtn = ev.target && ev.target.closest ? ev.target.closest('[data-milan-city-pick]') : null;
      if (pickBtn) {
        const side = pickBtn.getAttribute('data-milan-city-pick');
        const idx = Number(pickBtn.getAttribute('data-idx'));
        const sug = document.querySelector('[data-milan-city-sug="' + side + '"]');
        const c = sug && sug._matches && sug._matches[idx];
        if (c) {
          const inp = document.querySelector('[data-milan-city-input="' + side + '"]');
          const latEl = document.querySelector('[data-milan-lat="' + side + '"]');
          const lonEl = document.querySelector('[data-milan-lon="' + side + '"]');
          const tzEl = document.querySelector('[data-milan-tz="' + side + '"]');
          if (inp) {
            inp.value = c.hi || c.name;
            inp.dataset.resolvedPlace = inp.value;
          }
          if (latEl) latEl.value = c.lat;
          if (lonEl) lonEl.value = c.lon;
          if (tzEl) tzEl.value = c.tz || '+05:30';
          sug.hidden = true;
          syncDirectInputsToState();
        }
        return;
      }

      if (!(ev.target && ev.target.closest && (ev.target.closest('[data-milan-city-input]') || ev.target.closest('[data-milan-city-sug]')))) {
        document.querySelectorAll('[data-milan-city-sug]').forEach(el => { el.hidden = true; });
      }

      const directBtn = ev.target && ev.target.closest ? ev.target.closest('#runDirectMilanBtn') : null;
      if (directBtn) {
        const errEl = document.getElementById('milanDirectError');
        if (errEl) { errEl.hidden = true; errEl.textContent = ''; }
        try {
          ['boy', 'girl'].forEach(side => {
            const inp = document.querySelector('[data-milan-city-input="' + side + '"]');
            const latEl = document.querySelector('[data-milan-lat="' + side + '"]');
            const lonEl = document.querySelector('[data-milan-lon="' + side + '"]');
            const tzEl = document.querySelector('[data-milan-tz="' + side + '"]');
            if (inp && inp.value.trim() && inp.value.trim() !== (inp.dataset.resolvedPlace || '').trim()) {
              const hits = searchMilanCities(inp.value.trim());
              if (hits && hits.length) {
                if (latEl) latEl.value = hits[0].lat;
                if (lonEl) lonEl.value = hits[0].lon;
                if (tzEl) tzEl.value = hits[0].tz || '+05:30';
                inp.dataset.resolvedPlace = inp.value.trim();
              }
            }
          });
          syncDirectInputsToState();

          const boy = {
            name: (document.getElementById('milanDirectBoyName')?.value || '').trim() || 'वर',
            birthDate: document.getElementById('milanDirectBoyDate')?.value || '',
            birthTime: document.getElementById('milanDirectBoyTime')?.value || '',
            placeName: (document.querySelector('[data-milan-city-input="boy"]')?.value || '').trim() || 'Guna, Madhya Pradesh',
            latitude: Number(document.querySelector('[data-milan-lat="boy"]')?.value || 24.6467),
            longitude: Number(document.querySelector('[data-milan-lon="boy"]')?.value || 77.3114),
            timezone: document.querySelector('[data-milan-tz="boy"]')?.value || '+05:30'
          };
          const girl = {
            name: (document.getElementById('milanDirectGirlName')?.value || '').trim() || 'वधू',
            birthDate: document.getElementById('milanDirectGirlDate')?.value || '',
            birthTime: document.getElementById('milanDirectGirlTime')?.value || '',
            placeName: (document.querySelector('[data-milan-city-input="girl"]')?.value || '').trim() || 'Guna, Madhya Pradesh',
            latitude: Number(document.querySelector('[data-milan-lat="girl"]')?.value || 24.6467),
            longitude: Number(document.querySelector('[data-milan-lon="girl"]')?.value || 77.3114),
            timezone: document.querySelector('[data-milan-tz="girl"]')?.value || '+05:30'
          };
          if (!boy.birthDate || !boy.birthTime) throw new Error('कृपया वर की जन्म तिथि व समय भरें।');
          if (!girl.birthDate || !girl.birthTime) throw new Error('कृपया वधू की जन्म तिथि व समय भरें।');

          directBtn.disabled = true;
          const prevTxt = directBtn.textContent;
          directBtn.textContent = 'गणना हो रही है...';
          const res = await matchCharts({ mode: 'direct', boy, girl });
          directBtn.disabled = false;
          directBtn.textContent = prevTxt;

          if (_lastMilanState && typeof _lastMilanState === 'object') {
            _lastMilanState.vivahData = null;
          }
          const mount = document.getElementById('milanResultMount');
          if (mount) {
            mount.innerHTML = renderMatchResultHtml(res, _lastMilanState);
            if (typeof mount.scrollIntoView === 'function') {
              mount.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        } catch (err) {
          directBtn.disabled = false;
          directBtn.textContent = '♡ गुण मिलान देखें';
          if (errEl) {
            errEl.textContent = err && err.message ? err.message : String(err);
            errEl.hidden = false;
          }
        }
        return;
      }

      const waBtn = ev.target && ev.target.closest ? ev.target.closest('#shareMilanWaBtn') : null;
      if (waBtn && _lastMatchResult) {
        const m = _lastMatchResult;
        const b = m.boy || {}, g = m.girl || {};
        const tot = Number(m.totalPoints ?? m.total ?? 0), mx = Number(m.maxPoints ?? 36);
        const pctVal = Math.round((tot / (mx || 36)) * 100);
        const shareText = [
          'ॐ *श्री टेकरी सरकार ज्योतिष — अष्टकूट कुंडली मिलान*',
          `वर: ${b.name || 'वर'} (${b.rashiHi || '—'}, ${b.nakshatraHi || '—'})`,
          `वधू: ${g.name || 'वधू'} (${g.rashiHi || '—'}, ${g.nakshatraHi || '—'})`,
          `कुल गुण: *${tot} / ${mx}* (${pctVal}%) — ${m.verdictHi || ''}`,
          `नाड़ी: ${m.nadiDosha ? 'दोष उपस्थित' : 'दोष नहीं'} | भकूट: ${m.bhakootDosha ? 'दोष उपस्थित' : 'शुभ'}`
        ].join('\n');
        const capSh = (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share) ? window.Capacitor.Plugins.Share : null;
        if (capSh && typeof capSh.share === 'function') {
          capSh.share({ title: 'कुंडली मिलान रिपोर्ट', text: shareText, dialogTitle: 'मिलान शेयर करें' }).catch(() => {});
        } else if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          navigator.share({ title: 'कुंडली मिलान रिपोर्ट', text: shareText }).catch(() => {});
        } else if (typeof window !== 'undefined' && typeof window.open === 'function') {
          window.open('https://wa.me/?text=' + encodeURIComponent(shareText), '_blank');
        }
        return;
      }
      const pdfBtn = ev.target && ev.target.closest ? ev.target.closest('#saveMilanPdfBtn') : null;
      if (pdfBtn && _lastMatchResult) {
        const html = buildMilanPdfHtml(_lastMatchResult);
        const safeName = ('Kundli_Milan_' + (_lastMatchResult.boy?.name || 'Boy') + '_' + (_lastMatchResult.girl?.name || 'Girl')).replace(/[^\w\u0900-\u097F-]+/g, '_') + '.pdf';
        const prevTxt = pdfBtn.textContent;
        pdfBtn.disabled = true;
        pdfBtn.textContent = '⏳ PDF बन रहा है...';
        try {
          let pdfRes = null;
          if (global.TsjPdfSaver && typeof global.TsjPdfSaver.saveHtmlAsPdf === 'function') {
            pdfRes = await global.TsjPdfSaver.saveHtmlAsPdf({ html, fileName: safeName, title: 'कुंडली मिलान रिपोर्ट' });
          } else if (global.astroAPI && typeof global.astroAPI.generateReportPdf === 'function') {
            pdfRes = await global.astroAPI.generateReportPdf({ html, defaultFileName: safeName });
          } else {
            throw new Error('PDF सेव मॉड्यूल उपलब्ध नहीं है।');
          }
          if (pdfRes && pdfRes.ok === false && pdfRes.error) {
            throw new Error(pdfRes.error);
          }
        } catch (err) {
          if (global.TsjPdfSaver && typeof global.TsjPdfSaver.showToast === 'function') {
            global.TsjPdfSaver.showToast('PDF त्रुटि: ' + (err && err.message ? err.message : String(err)), true);
          }
        } finally {
          pdfBtn.disabled = false;
          pdfBtn.textContent = prevTxt;
        }
      }
    });
  }

  function renderMatchingPage(charts, matchResult, boyId, girlId, milanState = {}) {
    // astroAPI is frozen; bridge already implements matchCharts
    ensureMilanDelegatedListeners();

    const chartList = Array.isArray(charts) ? charts : [];
    const safeMilanState = milanState || {};
    _lastMilanState = safeMilanState;
    const mode = safeMilanState.mode || 'kundli';
    const opts = (selId) => chartList.map(c =>
      `<option value="${esc(c.id)}" ${c.id === selId ? 'selected' : ''}>${esc(c.display_name)} (${esc(c.birth_date || '')} · ${esc(c.place_name || '')})</option>`
    ).join('');

    const nakOpts = (selNum) => MILAN_NAKSHATRAS.map((nm, i) => {
      const n = i + 1;
      return `<option value="${n}" ${Number(selNum || 1) === n ? 'selected' : ''}>${n}. ${esc(nm)} (${MILAN_SYLLABLES[i].join(',')})</option>`;
    }).join('');

    const padaOpts = (selPada) => [1, 2, 3, 4].map(p =>
      `<option value="${p}" ${Number(selPada || 1) === p ? 'selected' : ''}>चरण ${p}</option>`
    ).join('');

    const sylOpts = (selSyl) => {
      const list = [`<option value="">— नाम से स्वतः पहचानें —</option>`];
      for (let i = 0; i < 27; i++) {
        for (let p = 0; p < 4; p++) {
          const syl = MILAN_SYLLABLES[i][p];
          const rashi = MILAN_RASHIS[Math.floor((i * 4 + p) / 9)];
          list.push(`<option value="${esc(syl)}" ${selSyl === syl ? 'selected' : ''}>${esc(syl)} — ${esc(MILAN_NAKSHATRAS[i])} (चरण ${p + 1} · ${esc(rashi)})</option>`);
        }
      }
      return list.join('');
    };

    const modeTabs = `
      <div class="studio-tabs" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:6px">
        <button type="button" class="studio-tab ${mode === 'kundli' ? 'active' : ''}" data-milan-mode="kundli">📜 सेव कुंडली से मिलान</button>
        <button type="button" class="studio-tab ${mode === 'direct' ? 'active' : ''}" data-milan-mode="direct">⚡ तुरंत नया मिलान</button>
        <button type="button" class="studio-tab ${mode === 'nakshatra' ? 'active' : ''}" data-milan-mode="nakshatra">✨ नक्षत्र व चरण से</button>
        <button type="button" class="studio-tab ${mode === 'namakshar' ? 'active' : ''}" data-milan-mode="namakshar">🔤 नाम / नाम अक्षर से</button>
      </div>`;

    let inputHtml = '';
    if (mode === 'kundli') {
      inputHtml = chartList.length < 1
        ? '<div class="empty-state">सेव कुंडली मिलान के लिए पहले "नई कुंडली" में जातक सेव करें, या ऊपर से "⚡ तुरंत नया मिलान" चुनें।</div>'
        : `<div class="milan-picker">
            <label class="field"><span>वर की कुंडली चुनें</span><select id="milanBoySelect">${opts(boyId)}</select></label>
            <label class="field"><span>वधू की कुंडली चुनें</span><select id="milanGirlSelect">${opts(girlId)}</select></label>
            <button type="button" class="button button-primary" id="runMilanBtn" style="align-self:end;height:40px">♡ गुण मिलान देखें</button>
          </div>`;
    } else if (mode === 'direct') {
      inputHtml = `
        <div class="form-grid two-col" style="gap:14px">
          <div class="surface-card" style="padding:12px">
            <h3 style="margin:0 0 10px">वर (Boy) — जन्म विवरण</h3>
            <div class="form-grid" style="gap:8px">
              <label class="field"><span>वर का नाम</span><input id="milanDirectBoyName" value="${esc(safeMilanState.directBoyName || '')}" placeholder="जैसे: अंकित शर्मा"></label>
              <label class="field"><span>जन्म तिथि</span><input type="date" id="milanDirectBoyDate" value="${esc(safeMilanState.directBoyDate || '1995-05-15')}"></label>
              <label class="field"><span>जन्म समय</span><input type="time" id="milanDirectBoyTime" value="${esc(safeMilanState.directBoyTime || '08:30')}"></label>
              <div class="field" style="position:relative">
                <span>जन्म स्थान (890+ भारत व विश्व के शहर)</span>
                <input type="text" data-milan-city-input="boy" value="${esc(safeMilanState.directBoyPlace || 'गुना, मध्य प्रदेश')}" placeholder="शहर लिखें..." autocomplete="off">
                <input type="hidden" data-milan-lat="boy" value="${esc(safeMilanState.directBoyLat || '24.6467')}">
                <input type="hidden" data-milan-lon="boy" value="${esc(safeMilanState.directBoyLon || '77.3114')}">
                <input type="hidden" data-milan-tz="boy" value="${esc(safeMilanState.directBoyTz || '+05:30')}">
                <div class="city-suggestions" data-milan-city-sug="boy" hidden></div>
              </div>
            </div>
          </div>
          <div class="surface-card" style="padding:12px">
            <h3 style="margin:0 0 10px">वधू (Girl) — जन्म विवरण</h3>
            <div class="form-grid" style="gap:8px">
              <label class="field"><span>वधू का नाम</span><input id="milanDirectGirlName" value="${esc(safeMilanState.directGirlName || '')}" placeholder="जैसे: प्रिया शर्मा"></label>
              <label class="field"><span>जन्म तिथि</span><input type="date" id="milanDirectGirlDate" value="${esc(safeMilanState.directGirlDate || '1997-08-20')}"></label>
              <label class="field"><span>जन्म समय</span><input type="time" id="milanDirectGirlTime" value="${esc(safeMilanState.directGirlTime || '10:15')}"></label>
              <div class="field" style="position:relative">
                <span>जन्म स्थान (890+ भारत व विश्व के शहर)</span>
                <input type="text" data-milan-city-input="girl" value="${esc(safeMilanState.directGirlPlace || 'भोपाल, मध्य प्रदेश')}" placeholder="शहर लिखें..." autocomplete="off">
                <input type="hidden" data-milan-lat="girl" value="${esc(safeMilanState.directGirlLat || '23.2599')}">
                <input type="hidden" data-milan-lon="girl" value="${esc(safeMilanState.directGirlLon || '77.4126')}">
                <input type="hidden" data-milan-tz="girl" value="${esc(safeMilanState.directGirlTz || '+05:30')}">
                <div class="city-suggestions" data-milan-city-sug="girl" hidden></div>
              </div>
            </div>
          </div>
        </div>
        <div id="milanDirectError" class="section-warning" style="margin-top:10px" hidden></div>
        <div style="margin-top:12px;text-align:right">
          <button type="button" class="button button-primary" id="runDirectMilanBtn">♡ गुण मिलान देखें</button>
        </div>`;
    } else if (mode === 'nakshatra') {
      inputHtml = `
        <div class="form-grid two-col" style="gap:14px">
          <div class="surface-card" style="padding:12px">
            <h3 style="margin:0 0 10px">वर (Boy) — नक्षत्र व चरण</h3>
            <div class="form-grid" style="gap:8px">
              <label class="field"><span>वर का नाम (वैकल्पिक)</span><input id="milanBoyName" value="${esc(safeMilanState.boyName || '')}" placeholder="जैसे: अंकित"></label>
              <label class="field"><span>जन्म नक्षत्र</span><select id="milanBoyNak">${nakOpts(safeMilanState.boyNak || 11)}</select></label>
              <label class="field"><span>चरण (1–4)</span><select id="milanBoyPada">${padaOpts(safeMilanState.boyPada || 2)}</select></label>
            </div>
          </div>
          <div class="surface-card" style="padding:12px">
            <h3 style="margin:0 0 10px">वधू (Girl) — नक्षत्र व चरण</h3>
            <div class="form-grid" style="gap:8px">
              <label class="field"><span>वधू का नाम (वैकल्पिक)</span><input id="milanGirlName" value="${esc(safeMilanState.girlName || '')}" placeholder="जैसे: प्रिया"></label>
              <label class="field"><span>जन्म नक्षत्र</span><select id="milanGirlNak">${nakOpts(safeMilanState.girlNak || 4)}</select></label>
              <label class="field"><span>चरण (1–4)</span><select id="milanGirlPada">${padaOpts(safeMilanState.girlPada || 3)}</select></label>
            </div>
          </div>
        </div>
        <div style="margin-top:12px;text-align:right">
          <button type="button" class="button button-primary" id="runMilanBtn">♡ गुण मिलान देखें</button>
        </div>`;
    } else {
      inputHtml = `
        <div class="form-grid two-col" style="gap:14px">
          <div class="surface-card" style="padding:12px">
            <h3 style="margin:0 0 10px">वर (Boy) — नाम / नामाक्षर</h3>
            <div class="form-grid" style="gap:8px">
              <label class="field"><span>वर का नाम लिखें (हिंदी या English)</span><input id="milanBoyName" value="${esc(safeMilanState.boyName || '')}" placeholder="जैसे: अंकित या Ankit"></label>
              <label class="field"><span>या सीधे नामाक्षर चुनें (108 अक्षर)</span><select id="milanBoySyl">${sylOpts(safeMilanState.boySyl || '')}</select></label>
            </div>
          </div>
          <div class="surface-card" style="padding:12px">
            <h3 style="margin:0 0 10px">वधू (Girl) — नाम / नामाक्षर</h3>
            <div class="form-grid" style="gap:8px">
              <label class="field"><span>वधू का नाम लिखें (हिंदी या English)</span><input id="milanGirlName" value="${esc(safeMilanState.girlName || '')}" placeholder="जैसे: प्रिया या Priya"></label>
              <label class="field"><span>या सीधे नामाक्षर चुनें (108 अक्षर)</span><select id="milanGirlSyl">${sylOpts(safeMilanState.girlSyl || '')}</select></label>
            </div>
          </div>
        </div>
        <div style="margin-top:12px;text-align:right">
          <button type="button" class="button button-primary" id="runMilanBtn">♡ गुण मिलान देखें</button>
        </div>`;
    }

    const resultHtml = renderMatchResultHtml(matchResult, milanState);

    return `
      <div class="page-heading"><div><div class="eyebrow">ASTRO ANKIT JYOTISH</div><h1>कुंडली मिलान (अष्टकूट 36 गुण)</h1><p>सेव कुंडली, तुरंत नया मिलान, नक्षत्र-चरण या नाम के अक्षर — चारों तरीकों से सटीक 36 गुण मिलान करें।</p></div></div>
      <section class="surface-card" style="padding:14px">
        ${modeTabs}
        ${inputHtml}
      </section>
      <div id="milanResultMount">${resultHtml}</div>
    `;
  }

  /**
   * 4. Live Gochar (Transit) Tab inside Kundli Studio
   */
  function renderGocharTab(rec, natalChart, gocharData, selectedDate, renderNorthIndianSvg, buildD1HouseData, planetColor) {
    const dateVal = selectedDate || new Date().toISOString().slice(0, 10);
    if (!gocharData) {
      return `
        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>गोचर (Transit) विश्लेषण</h2><p>वर्तमान या किसी भी तारीख का ग्रह गोचर</p></div>
            <div style="display:flex;gap:8px;align-items:center">
              <input type="date" id="gocharDateInput" class="studio-select compact" value="${esc(dateVal)}">
              <button type="button" class="button button-primary small" id="loadGocharBtn">गोचर देखें</button>
            </div>
          </div>
          <div class="empty-state" style="padding:36px">गोचर गणना लोड हो रही है…</div>
        </section>`;
    }

    const { transitChart, analysis } = gocharData;
    const transitHouses = buildD1HouseData(transitChart);
    const rowsHtml = analysis.rows.map(r => `
      <tr>
        <td><strong style="color:${planetColor(r.planetCode)}">${esc(r.nameHi)}</strong>${r.retrograde && r.planetCode !== 'Ra' && r.planetCode !== 'Ke' ? ' <span class="status-pill">वक्री</span>' : ''}</td>
        <td>${esc(r.signHi)} (${r.signNum})</td>
        <td class="mono-cell">${esc(r.dms)}</td>
        <td>${esc(r.nakshatraHi)} · ${r.pada}</td>
        <td style="text-align:center"><strong>भाव ${r.fromLagna}</strong></td>
        <td style="text-align:center"><strong>भाव ${r.fromMoon}</strong></td>
      </tr>`).join('');

    return `
      <div class="studio-banner surface-card" style="margin-bottom:12px">
        <div class="studio-native">
          <strong>गोचर तिथि: ${esc(gocharData.date)}</strong>
          <span>जन्म लग्न: ${esc(natalChart.lagna.signHi)} · जन्म चन्द्र राशि: ${esc(natalChart.planets.Mo.signHi)}</span>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <input type="date" id="gocharDateInput" class="studio-select compact" value="${esc(gocharData.date)}">
          <button type="button" class="button button-primary small" id="loadGocharBtn">↻ गोचर अपडेट करें</button>
        </div>
      </div>

      <div class="studio-grid" style="margin-bottom:12px">
        <div class="surface-card gochar-highlight ${analysis.sadeSatiActive ? 'warn' : 'ok'}">
          <strong>शनि स्थिति (साढ़ेसाती / ढैय्या)</strong>
          <p>${esc(analysis.sadeSatiHi)}</p>
        </div>
        <div class="surface-card gochar-highlight ${analysis.guruFavorable ? 'ok' : ''}">
          <strong>बृहस्पति (गुरु) गोचर</strong>
          <p>${esc(analysis.guruNoteHi)}</p>
        </div>
      </div>

      <div class="studio-grid">
        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>गोचर कुंडली (${esc(gocharData.date)})</h2><p>वर्तमान ग्रह स्थिति (उत्तर भारतीय)</p></div>
          </div>
          <div class="chart-stage">${renderNorthIndianSvg(transitHouses, true)}</div>
        </section>

        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>गोचर ग्रह तालिका (जन्म लग्न व चन्द्र से भाव)</h2><p>सटीक निरयन गोचर अंश एवं भाव स्थिति</p></div>
          </div>
          <div class="table-wrap studio-table-wrap">
            <table class="data-table studio-table compact-table">
              <thead><tr><th>ग्रह</th><th>गोचर राशि</th><th>अंश</th><th>नक्षत्र/पद</th><th style="text-align:center">लग्न से</th><th style="text-align:center">चन्द्र से</th></tr></thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </section>
      </div>
    `;
  }

  global.Phase4Views = {
    renderAshtakavargaTab,
    renderYogaPage,
    renderMatchingPage,
    bindKundliMatching: ensureMilanDelegatedListeners,
    renderMatchResultHtml,
    matchCharts,
    renderGocharTab
  };
})(window);
