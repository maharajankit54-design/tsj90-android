'use strict';
/**
 * Shreeji Jyotish Kendra — Phase 2B.1 Subagent 7: Expanded Modular Report Builder (PDF / HTML / TXT)
 * Supports Custom Heading, Astrologer Conclusion, Intelligent Interpretation, 2-Chart Comparison,
 * Saved Research Findings & Tags, Bookmarked Guruji Lessons, and Timeline Notes.
 * Zero placeholder text; strict D9 isolation.
 */
(function attachSjkReportBuilder(global) {
  const REPORT_SECTIONS = [
    { id: 'd1D9',           labelHi: 'D1 लग्न एवं D9 नवमांश तुलना (सख्त पृथक्करण)', defaultOn: true },
    { id: 'planets',        labelHi: 'संपूर्ण ग्रह तालिका (बल, दृष्टि, युति, वर्गोत्तम)', defaultOn: true },
    { id: 'interpretation', labelHi: 'बुद्धिमत्तापूर्ण कुंडली विश्लेषण (शुभ / चुनौती / दोष-भंग)', defaultOn: true },
    { id: 'dasha',          labelHi: 'विंशोत्तरी दशा (3-स्तरीय MD/AD/PD)', defaultOn: true },
    { id: 'strength',       labelHi: 'षड्बल, 12-भाव विश्लेषण एवं अष्टकवर्ग (SAV)', defaultOn: true },
    { id: 'gocharBs',       labelHi: 'गोचर स्थिति एवं भाव सिद्धि काल', defaultOn: true },
    { id: 'research',       labelHi: 'सक्रिय प्रश्न-सूत्र शोध (BPHS/फलदीपिका/गुरुजी)', defaultOn: true },
    { id: 'savedFindings',  labelHi: 'सहेजे गए शोध निष्कर्ष, टैग व टाइमलाइन नोट्स', defaultOn: true },
    { id: 'gurujiBookmarks',labelHi: 'बुकमार्क गुरुजी पाठ संदर्भ', defaultOn: false },
    { id: 'comparison',     labelHi: 'द्वि-कुंडली तुलना (यदि चयनित हो)', defaultOn: false },
    { id: 'notes',          labelHi: 'व्यक्तिगत शोध नोट्स', defaultOn: true },
    { id: 'parashariFaladesh', labelHi: 'पराशरी 14-चरण परामर्श फलादेश एवं व्यक्तिगत संपादन', defaultOn: true },
    { id: 'vargaStrength',  labelHi: 'षोडशवर्ग (16-वर्ग), ग्रह अवस्था एवं बल सारांश', defaultOn: false },
    { id: 'dashaTiming',    labelHi: 'दशा-गोचर समय समन्वय (द्वि-गोचर सहित)', defaultOn: true },
    { id: 'calcVerification', labelHi: 'गणना सेटिंग्स एवं Parashara Light 9.0 सत्यापन', defaultOn: false }
  ];

  function esc(v) { return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function buildCustomReportHtml(payload = {}, selectedSections = null, helpers = {}) {
    const {
      rec, chart, gocharData, bhavaSiddhi, researchResult, notesText,
      customHeading, astrologerConclusion, savedFindings = [], timelineNotes = [],
      bookmarkedLessons = [], comparison = null
    } = payload;
    const on = (id) => !selectedSections || selectedSections[id] !== false;
    const pTable = global.SjkAstroAnalysis?.buildPlanetaryTable?.(chart) || [];
    const bhavas = global.SjkAstroAnalysis?.analyze12Bhavas?.(chart) || [];
    const interp = global.SjkAstroAnalysis?.generateChartInterpretation?.(chart, gocharData) || null;
    const dasha = global.ParasharaWorkstation?.resolveCurrentDasha?.(chart, Date.now()) || {};

    const d1Houses = global.SjkSingleWorkspace?.buildVargaHouseDataStrict?.(chart, 'D1') || null;
    const d9Houses = global.SjkSingleWorkspace?.buildVargaHouseDataStrict?.(chart, 'D9') || null;
    const renderSvg = helpers.renderNorthIndianSvg || global.CockpitViews?.fallbackNorthIndianSvg;
    const d1Svg = (d1Houses && renderSvg) ? renderSvg(d1Houses, true) : '';
    const d9Svg = (d9Houses && renderSvg)
      ? renderSvg(d9Houses, false)
      : '<div class="varga-missing">नवमांश (D9) डेटा उपलब्ध नहीं है — D1 को D9 के रूप में नहीं दिखाया गया है।</div>';

    const sectionsHtml = [];
    if (on('d1D9')) {
      sectionsHtml.push(`<section class="sec"><h2>लग्न कुंडली (D1) एवं नवमांश (D9)</h2><div class="chart-pair"><div class="chart-box"><h3>लग्न (D1)</h3>${d1Svg}</div><div class="chart-box"><h3>नवमांश (D9)</h3>${d9Svg}</div></div></section>`);
    }
    if (on('planets') && pTable.length) {
      sectionsHtml.push(`<section class="sec"><h2>संपूर्ण ग्रह तालिका</h2><table><thead><tr><th>ग्रह</th><th>राशि / अंश</th><th>नक्षत्र</th><th>भाव</th><th>स्वामित्व</th><th>बल</th><th>दृष्टि</th></tr></thead><tbody>${pTable.map(r => `<tr><td><strong>${esc(r.nameHi)}</strong>${r.retrograde ? ' (व)' : ''}${r.combust ? ' (अ)' : ''}${r.vargottama ? ' [V]' : ''}</td><td>${esc(r.signHi)} ${esc(r.dms)}</td><td>${esc(r.nakshatraHi)}</td><td>H${esc(r.house)}</td><td>${r.lordship.length ? r.lordship.map(h => 'H' + h).join(', ') : '—'}</td><td>${esc(r.dignity?.labelHi || '—')}</td><td>${r.aspects.length ? r.aspects.map(h => 'H' + h).join(', ') : '—'}</td></tr>`).join('')}</tbody></table></section>`);
    }
    if (on('interpretation') && interp && (interp.positive.length || interp.challenging.length || interp.cancellations.length)) {
      sectionsHtml.push(`<section class="sec"><h2>बुद्धिमत्तापूर्ण कुंडली विश्लेषण</h2>
        ${interp.positive.length ? `<h3>शुभ योग एवं बल</h3><ul>${interp.positive.map(x => `<li><strong>${esc(x.titleHi)}:</strong> ${esc(x.evidenceHi)}</li>`).join('')}</ul>` : ''}
        ${interp.challenging.length ? `<h3>चुनौतियाँ एवं दोष</h3><ul>${interp.challenging.map(x => `<li><strong>${esc(x.titleHi)}:</strong> ${esc(x.evidenceHi)}</li>`).join('')}</ul>` : ''}
        ${interp.cancellations.length ? `<h3>दोष भंग एवं परिहार</h3><ul>${interp.cancellations.map(x => `<li><strong>${esc(x.titleHi)}:</strong> ${esc(x.evidenceHi)}</li>`).join('')}</ul>` : ''}
      </section>`);
    }
    if (on('dasha') && dasha.md) {
      sectionsHtml.push(`<section class="sec"><h2>वर्तमान विंशोत्तरी दशा</h2><p><strong>महादशा:</strong> ${esc(dasha.md.lordHi || dasha.md.lordCode)} (${esc(String(dasha.md.startUtc || '').slice(0, 10))} – ${esc(String(dasha.md.endUtc || '').slice(0, 10))})${dasha.ad ? ` · <strong>अंतरदशा:</strong> ${esc(dasha.ad.lordHi || dasha.ad.lordCode)}` : ''}${dasha.pd ? ` · <strong>प्रत्यंतरदशा:</strong> ${esc(dasha.pd.lordHi || dasha.pd.lordCode)}` : ''}</p></section>`);
    }
    if (on('strength') && bhavas.length) {
      sectionsHtml.push(`<section class="sec"><h2>12-भाव एवं अष्टकवर्ग (SAV)</h2><table><thead><tr><th>भाव</th><th>राशि</th><th>भावेश</th><th>स्थित ग्रह</th><th>दृष्टि</th><th>SAV</th></tr></thead><tbody>${bhavas.map(b => `<tr><td>H${b.house}</td><td>${esc(b.signHi)}</td><td>${esc(b.lordHi)} (H${esc(b.lordHouse || '—')})</td><td>${esc(b.occupants.join(', ') || '—')}</td><td>${esc(b.aspects.join(', ') || '—')}</td><td>${b.savBindus != null ? esc(b.savBindus) : '—'}</td></tr>`).join('')}</tbody></table></section>`);
    }
    if (on('gocharBs') && (gocharData || bhavaSiddhi)) {
      sectionsHtml.push(`<section class="sec"><h2>गोचर एवं भाव सिद्धि काल</h2>${gocharData ? `<p><strong>गोचर तिथि:</strong> ${esc(gocharData.date || '—')} · <strong>साढ़ेसाती:</strong> ${esc(gocharData.analysis?.sadeSati?.sadeSatiActive ? (gocharData.analysis.sadeSati.sadeSatiHi || 'सक्रिय') : 'सामान्य')}</p>` : ''}${bhavaSiddhi?.currentEval ? `<p><strong>भाव सिद्धि:</strong> ${esc(bhavaSiddhi.currentEval.statusHi || bhavaSiddhi.currentEval.verdictHi || '')}</p>` : ''}</section>`);
    }
    if (on('research') && researchResult?.query) {
      const blocks = Object.values(researchResult.buckets || {}).map(b => b.applicable?.length ? `<h3>${esc(b.label)}</h3><ul>${b.applicable.slice(0, 6).map(x => `<li><strong>[${esc(x.ref || x.sourceBook)} · ${x.confidencePct ?? x.match?.score ?? ''}%]</strong> ${esc(x.meaningHi)}${x.whyAppliesHi ? `<br><em>${esc(x.whyAppliesHi)}</em>` : ''}</li>`).join('')}</ul>` : '').filter(Boolean).join('');
      sectionsHtml.push(`<section class="sec"><h2>प्रश्न-सूत्र शोध: "${esc(researchResult.query)}"</h2><p><strong>निष्कर्ष:</strong> ${esc(researchResult.summary?.verdictHi || '')}</p>${researchResult.classicalComparison?.summaryHi ? `<p><strong>शास्त्रीय तुलना:</strong> ${esc(researchResult.classicalComparison.summaryHi)}</p>` : ''}${blocks}</section>`);
    }
    if (on('savedFindings') && (savedFindings.length || timelineNotes.length)) {
      sectionsHtml.push(`<section class="sec"><h2>सहेजे गए शोध निष्कर्ष एवं समयरेखा</h2>
        ${savedFindings.length ? `<ul>${savedFindings.map(f => `<li><strong>[${esc(f.folder)}] ${esc(f.title)}:</strong> ${esc(f.summary)}${f.tags?.length ? ` <em>(${f.tags.map(t => '#' + esc(t)).join(' ')})</em>` : ''}</li>`).join('')}</ul>` : ''}
        ${timelineNotes.length ? `<h3>दशा / गोचर समयरेखा टिप्पणियाँ</h3><ul>${timelineNotes.map(n => `<li><strong>${esc(n.date)} [${esc(n.periodLabel)}]:</strong> ${esc(n.note)}</li>`).join('')}</ul>` : ''}
      </section>`);
    }
    if (on('gurujiBookmarks') && bookmarkedLessons.length) {
      sectionsHtml.push(`<section class="sec"><h2>बुकमार्क गुरुजी पाठ संदर्भ</h2><ul>${bookmarkedLessons.map(e => `<li><strong>पाठ ${esc(e.pathNumber || e.lessonId)}: ${esc(e.parts[1].title)}</strong> — ${esc(e.parts[3].text.slice(0, 220))}</li>`).join('')}</ul></section>`);
    }
    if (on('comparison') && comparison?.planetRows?.length) {
      sectionsHtml.push(`<section class="sec"><h2>द्वि-कुंडली तुलना (${esc(comparison.nameA)} बनाम ${esc(comparison.nameB)})</h2><p><strong>लग्न:</strong> ${esc(comparison.lagnaA)} बनाम ${esc(comparison.lagnaB)} (${esc(comparison.lagnaRelationHi)}) · <strong>चन्द्र:</strong> ${esc(comparison.moonA)} बनाम ${esc(comparison.moonB)} (${esc(comparison.moonRelationHi)}) · <strong>D9 लग्न:</strong> ${esc(comparison.d9LagnaA)} बनाम ${esc(comparison.d9LagnaB)}</p><table><thead><tr><th>ग्रह</th><th>${esc(comparison.nameA)}</th><th>${esc(comparison.nameB)}</th><th>संबंध</th></tr></thead><tbody>${comparison.planetRows.map(r => `<tr><td>${esc(r.nameHi)}</td><td>${esc(r.signA)}</td><td>${esc(r.signB)}</td><td>${esc(r.relationHi)}</td></tr>`).join('')}</tbody></table></section>`);
    }
    if (on('notes') && String(notesText || '').trim()) {
      sectionsHtml.push(`<section class="sec"><h2>व्यक्तिगत शोध नोट्स</h2><pre class="notes">${esc(notesText)}</pre></section>`);
    }
    const p3 = payload.phase3 || {};
    if (on('parashariFaladesh') && p3.faladesh) {
      const fd = p3.faladesh;
      const pe = p3.personalFaladesh || {};
      sectionsHtml.push(`<section class="sec"><h2>पराशरी 14-चरण परामर्श फलादेश (${esc(fd.topic?.titleHi || fd.topicId || 'सामान्य')})</h2>` +
        `<p><strong>साक्ष्य स्तर:</strong> ${esc(fd.evidenceLabelHi || fd.evidenceLabel || '—')}</p>` +
        `<p>${esc(pe.finalConclusion || pe.editedInterpretation || fd.conclusionHi || '')}</p>` +
        (pe.personalObservations ? `<p><strong>ज्योतिषी व्यक्तिगत अवलोकन:</strong> ${esc(pe.personalObservations)}</p>` : '') +
        `</section>`);
    }
    if (on('vargaStrength') && p3.vargaSummary) {
      sectionsHtml.push(`<section class="sec"><h2>षोडशवर्ग (16-वर्ग) एवं ग्रह अवस्था</h2><p>उपलब्ध वर्ग: ${esc((p3.vargaSummary.availableVargas || []).join(', ') || 'D1')}</p></section>`);
    }
    if (on('dashaTiming') && p3.dashaTiming) {
      sectionsHtml.push(`<section class="sec"><h2>दशा-गोचर समय समन्वय</h2><p><strong>स्थिति:</strong> ${esc(p3.dashaTiming.classificationHi || p3.dashaTiming.classification || '—')} — ${esc(p3.dashaTiming.summaryHi || '')}</p></section>`);
    }
    if (on('calcVerification') && p3.calcSettings) {
      sectionsHtml.push(`<section class="sec"><h2>गणना सेटिंग्स एवं पुनरुत्पादन कुंजी</h2><p>अयनांश: ${esc(p3.calcSettings.ayanamsha?.labelHi || p3.calcSettings.ayanamsha || '—')} · भाव पद्धति: ${esc(p3.calcSettings.houseSystem || '—')} · Hash: <code>${esc(p3.calcSettings.reproducibilityHash || '—')}</code></p></section>`);
    }
    if (String(astrologerConclusion || '').trim()) {
      sectionsHtml.push(`<section class="sec conclusion"><h2>ज्योतिषी निष्कर्ष (Astrologer Conclusion)</h2><p>${esc(astrologerConclusion).replace(/\n/g, '<br>')}</p></section>`);
    }

    const heading = String(customHeading || '').trim() || 'श्री जी ज्योतिष केंद्र — वैदिक ज्योतिष प्रतिवेदन';
    return `<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>${esc(heading)}</title>
      <style>
        @page{size:A4;margin:15mm}
        body{font-family:"Noto Serif Devanagari",Georgia,serif;color:#231c18;background:#fffdf9;font-size:10.5pt;line-height:1.65;-webkit-print-color-adjust:exact;print-color-adjust:exact}
        header{border-bottom:2px solid #7A1E1E;padding-bottom:8px;margin-bottom:14px}
        header h1{margin:0;color:#7A1E1E;font-size:17pt}
        h2{color:#7A1E1E;border-left:4px solid #C48B28;padding-left:8px;font-size:12.5pt;margin:14px 0 8px;break-after:avoid}
        h3{color:#5c4938;font-size:11pt;margin:8px 0 4px}
        .chart-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .chart-box{border:1px solid #dfd1b8;padding:8px;border-radius:6px;text-align:center;break-inside:avoid}
        .chart-box svg{width:100%;max-width:300px;height:auto}
        .varga-missing{border:1px dashed #7A1E1E;background:#fdf4f4;padding:14px;color:#7A1E1E;font-size:10pt}
        table{width:100%;border-collapse:collapse;font-size:9.5pt}
        th,td{border:1px solid #e5d6bc;padding:4px 6px;text-align:left}
        th{background:#faf6ee;color:#7A1E1E}
        .notes,.conclusion{background:#faf6ee;padding:10px;border-radius:6px;border-left:3px solid #7A1E1E;break-inside:avoid}
        .notes{white-space:pre-wrap;font-family:inherit}
      </style></head><body>
      <header><h1>${esc(heading)}</h1><div><strong>जातक:</strong> ${esc(rec?.display_name || '—')} · ${esc(rec?.birth_date || '')} ${esc(rec?.birth_time || '')} · ${esc(rec?.place_name || '')}</div></header>
      ${sectionsHtml.join('\n')}
      </body></html>`;
  }

  function buildResearchNotesText(payload = {}) {
    const { rec, chart, researchResult, notesText, customHeading, astrologerConclusion, savedFindings = [], timelineNotes = [] } = payload;
    const d9Ok = Boolean(chart?.vargas?.D9?.lagnaSignNum);
    const lines = [
      String(customHeading || '').trim() || '=== श्री जी ज्योतिष केंद्र — व्यक्तिगत ज्योतिषीय शोध नोट्स ===',
      `जातक: ${rec?.display_name || '—'} | जन्म: ${rec?.birth_date || ''} ${rec?.birth_time || ''} | स्थान: ${rec?.place_name || ''}`,
      `लग्न: ${chart?.lagna?.signHi || '—'} ${chart?.lagna?.dms || ''} | D9 स्थिति: ${d9Ok ? 'उपलब्ध' : 'अनुपलब्ध (D1 Fallback Disabled)'}`,
      ''
    ];
    if (researchResult?.query) {
      lines.push(`=== प्रश्न शोध: ${researchResult.query} ===`, `निष्कर्ष: ${researchResult.summary?.verdictHi || ''}`);
      if (researchResult.classicalComparison?.summaryHi) lines.push(`शास्त्रीय तुलना: ${researchResult.classicalComparison.summaryHi}`);
      for (const b of Object.values(researchResult.buckets || {})) {
        if (!b.applicable?.length) continue;
        lines.push(`\n[${b.label}]`);
        b.applicable.slice(0, 5).forEach((x, idx) => lines.push(`  ${idx + 1}. (${x.ref} · ${x.confidencePct}%) ${x.meaningHi}`));
      }
      lines.push('');
    }
    if (savedFindings.length) {
      lines.push('=== सहेजे गए शोध निष्कर्ष ===');
      savedFindings.forEach(f => lines.push(`- [${f.folder}] ${f.title}: ${f.summary}`));
      lines.push('');
    }
    if (timelineNotes.length) {
      lines.push('=== समयरेखा टिप्पणियाँ ===');
      timelineNotes.forEach(n => lines.push(`- ${n.date} [${n.periodLabel}]: ${n.note}`));
      lines.push('');
    }
    if (String(notesText || '').trim()) lines.push('=== व्यक्तिगत टिप्पणियाँ ===', notesText, '');
    if (String(astrologerConclusion || '').trim()) lines.push('=== ज्योतिषी निष्कर्ष ===', astrologerConclusion);
    return lines.join('\n');
  }

  global.SjkReportBuilder = { REPORT_SECTIONS, buildCustomReportHtml, buildResearchNotesText };
})(typeof window !== 'undefined' ? window : globalThis);
