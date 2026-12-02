'use strict';
/**
 * Shreeji Jyotish Kendra — Phase 2B.1 Subagent 2: Advanced Vedic Astrology, Interpretation & Chart Comparison
 * Pure, zero-dependency Parashari analysis over existing chart data.
 * Never fabricates calculations or silently substitutes D1 for missing Vargas.
 */
(function attachSjkAstroAnalysis(global) {
  const SIGN_NAMES_HI = ['', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];
  const SIGN_LORDS = { 1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me', 7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju' };
  const PLANET_META = {
    Asc: { shortHi: 'ल', nameHi: 'लग्न' }, Su: { shortHi: 'सू', nameHi: 'सूर्य' }, Mo: { shortHi: 'चं', nameHi: 'चन्द्र' },
    Ma: { shortHi: 'मं', nameHi: 'मंगल' }, Me: { shortHi: 'बु', nameHi: 'बुध' }, Ju: { shortHi: 'गु', nameHi: 'गुरु' },
    Ve: { shortHi: 'शु', nameHi: 'शुक्र' }, Sa: { shortHi: 'श', nameHi: 'शनि' }, Ra: { shortHi: 'रा', nameHi: 'राहु' },
    Ke: { shortHi: 'के', nameHi: 'केतु' }
  };
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const DRISHTI_OFFSETS = {
    Su: [7], Mo: [7], Me: [7], Ve: [7],
    Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10], Ra: [5, 7, 9], Ke: [5, 7, 9]
  };
  const EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8 };
  const DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2 };
  const OWN_SIGNS  = { Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8] };
  const HOUSE_KARAKAS = {
    1: ['Su'], 2: ['Ju'], 3: ['Ma'], 4: ['Mo', 'Me'], 5: ['Ju'], 6: ['Ma', 'Sa'],
    7: ['Ve', 'Ju'], 8: ['Sa'], 9: ['Ju', 'Su'], 10: ['Su', 'Me', 'Ju', 'Sa'], 11: ['Ju'], 12: ['Sa']
  };
  const DIGNITY_HI = {
    exalted: 'उच्च', mooltrikona: 'मूलत्रिकोण', own: 'स्वगृही',
    great_friend: 'अधिमित्र', friend: 'मित्र', neutral: 'सम',
    enemy: 'शत्रु', great_enemy: 'अधिशत्रु', debilitated: 'नीच'
  };
  const SHODASHVARGA_LIST = ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'];
  const KENDRAS = new Set([1, 4, 7, 10]);
  const DUSTHANAS = new Set([6, 8, 12]);

  function houseFrom(baseSign, targetSign) {
    return ((Number(targetSign) - Number(baseSign) + 12) % 12) + 1;
  }

  function getRuledHouses(lagnaSignNum, planetCode) {
    if (!Number.isFinite(Number(lagnaSignNum))) return [];
    const owned = [];
    for (let h = 1; h <= 12; h++) {
      const s = ((Number(lagnaSignNum) - 1 + (h - 1)) % 12) + 1;
      if (SIGN_LORDS[s] === planetCode) owned.push(h);
    }
    return owned;
  }

  function resolveDignity(planetCode, p) {
    if (p?.dignity?.labelHi) return { code: p.dignity.code || 'neutral', labelHi: p.dignity.labelHi };
    if (typeof p?.dignity === 'string' && DIGNITY_HI[p.dignity]) return { code: p.dignity, labelHi: DIGNITY_HI[p.dignity] };
    const s = Number(p?.signNum);
    if (!Number.isFinite(s)) return { code: 'neutral', labelHi: 'सम' };
    if (EXALT_SIGN[planetCode] === s) return { code: 'exalted', labelHi: 'उच्च' };
    if (DEBIL_SIGN[planetCode] === s) return { code: 'debilitated', labelHi: 'नीच' };
    if ((OWN_SIGNS[planetCode] || []).includes(s)) return { code: 'own', labelHi: 'स्वगृही' };
    return { code: 'neutral', labelHi: 'सम' };
  }

  function getAspectsCast(houseNum, planetCode) {
    const h = Number(houseNum);
    if (!Number.isFinite(h) || h < 1 || h > 12) return [];
    return (DRISHTI_OFFSETS[planetCode] || [7]).map(off => ((h - 1 + (off - 1)) % 12) + 1);
  }

  function buildPlanetaryTable(chart) {
    if (!chart || !chart.lagna || !chart.planets) return [];
    const ascSign = Number(chart.lagna.signNum);
    const d9Planets = chart.vargas?.D9?.planets || null;
    const rows = [{
      code: 'Asc', nameHi: 'लग्न', shortHi: 'ल', signNum: ascSign,
      signHi: chart.lagna.signHi || SIGN_NAMES_HI[ascSign] || '—',
      dms: chart.lagna.dms || '—',
      nakshatraHi: chart.lagna.nakshatraHi ? `${chart.lagna.nakshatraHi}-${chart.lagna.pada || 1}` : '—',
      house: 1, lordship: [], dignity: { code: 'neutral', labelHi: 'लग्न' },
      retrograde: false, combust: false,
      vargottama: Boolean(chart.vargas?.D9?.lagnaSignNum && Number(chart.vargas.D9.lagnaSignNum) === ascSign),
      aspects: [], conjuncts: []
    }];

    const houseOccupants = {};
    for (const code of PLANET_CODES_9) {
      const p = chart.planets[code];
      if (!p || !Number.isFinite(Number(p.signNum))) continue;
      const h = Number(p.houseNumber) || houseFrom(ascSign, p.signNum);
      if (!houseOccupants[h]) houseOccupants[h] = [];
      houseOccupants[h].push(code);
    }

    for (const code of PLANET_CODES_9) {
      const p = chart.planets[code];
      if (!p || !Number.isFinite(Number(p.signNum))) continue;
      const sNum = Number(p.signNum);
      const h = Number(p.houseNumber) || houseFrom(ascSign, sNum);
      const d9Sign = d9Planets?.[code]?.signNum;
      rows.push({
        code, nameHi: PLANET_META[code].nameHi, shortHi: p.shortHi || PLANET_META[code].shortHi,
        signNum: sNum, signHi: p.signHi || SIGN_NAMES_HI[sNum] || '—', dms: p.dms || '—',
        nakshatraHi: p.nakshatraHi ? `${p.nakshatraHi}-${p.pada || 1}` : '—',
        house: h, lordship: getRuledHouses(ascSign, code), dignity: resolveDignity(code, p),
        retrograde: Boolean(p.retrograde), combust: Boolean(p.combust),
        vargottama: Boolean(Number.isFinite(Number(d9Sign)) && Number(d9Sign) === sNum),
        aspects: getAspectsCast(h, code), conjuncts: (houseOccupants[h] || []).filter(c => c !== code)
      });
    }
    return rows;
  }

  function analyze12Bhavas(chart) {
    if (!chart || !chart.lagna || !chart.planets) return [];
    const ascSign = Number(chart.lagna.signNum);
    const pTable = buildPlanetaryTable(chart).filter(r => r.code !== 'Asc');
    const sav = chart.ashtakavarga?.sav || chart.ashtakavarga?.sarvashtakavarga || null;
    const bhavabala = chart.bhavabala?.houses || chart.bhavabala || null;

    const result = [];
    for (let h = 1; h <= 12; h++) {
      const signNum = ((ascSign - 1 + (h - 1)) % 12) + 1;
      const lordCode = SIGN_LORDS[signNum];
      const lordRow = pTable.find(r => r.code === lordCode) || null;
      const occupants = pTable.filter(r => r.house === h);
      const aspects = pTable.filter(r => r.aspects.includes(h)).map(r => r.code);
      let savBindus = null;
      if (Array.isArray(sav)) savBindus = sav[signNum - 1] ?? sav[h - 1] ?? null;
      else if (sav && typeof sav === 'object') savBindus = sav[signNum] ?? sav[`sign_${signNum}`] ?? null;
      let balaRupas = null;
      if (Array.isArray(bhavabala) && bhavabala[h - 1]) balaRupas = bhavabala[h - 1].totalRupas ?? bhavabala[h - 1].rupas ?? null;
      else if (bhavabala && typeof bhavabala === 'object' && bhavabala[h]) balaRupas = bhavabala[h].totalRupas ?? bhavabala[h].rupas ?? null;

      result.push({
        house: h, signNum, signHi: SIGN_NAMES_HI[signNum] || '—',
        lordCode, lordHi: PLANET_META[lordCode]?.nameHi || lordCode,
        lordHouse: lordRow?.house ?? null, lordDignityHi: lordRow?.dignity?.labelHi || '—',
        occupants: occupants.map(o => o.code), aspects, karakas: HOUSE_KARAKAS[h] || [],
        savBindus: Number.isFinite(Number(savBindus)) ? Number(savBindus) : null,
        bhavabalaRupas: Number.isFinite(Number(balaRupas)) ? Number(balaRupas) : null
      });
    }
    return result;
  }

  function buildMultiVargaMatrix(chart, vargaList = SHODASHVARGA_LIST) {
    if (!chart || !chart.lagna) return { vargas: [], available: [], missing: vargaList, rows: [] };
    const available = vargaList.filter(v => v === 'D1' || Boolean(chart.vargas?.[v]?.lagnaSignNum));
    const missing = vargaList.filter(v => !available.includes(v));
    const rows = ['Asc', ...PLANET_CODES_9].map(code => {
      const cells = {};
      for (const v of vargaList) {
        if (v === 'D1') {
          const s = code === 'Asc' ? chart.lagna?.signNum : chart.planets?.[code]?.signNum;
          cells[v] = Number.isFinite(Number(s)) ? Number(s) : null;
        } else {
          const vd = chart.vargas?.[v];
          if (!vd || !Number.isFinite(Number(vd.lagnaSignNum))) cells[v] = null;
          else {
            const s = code === 'Asc' ? vd.lagnaSignNum : vd.planets?.[code]?.signNum;
            cells[v] = Number.isFinite(Number(s)) ? Number(s) : null;
          }
        }
      }
      return { code, nameHi: PLANET_META[code]?.nameHi || code, cells };
    });
    return { vargas: vargaList, available, missing, rows };
  }

  function summarizeYogasAndDoshas(chart, gocharData = null) {
    if (!chart || !chart.planets) return { yogas: [], doshas: [] };
    const rawYogas = Array.isArray(chart.yogas) ? chart.yogas : [];
    const yogas = rawYogas
      .filter(y => y && y.type !== 'dosha' && y.isActive !== false && y.active !== false)
      .map(y => ({ nameHi: y.nameHi || y.nameEn || y.name || 'योग', descHi: y.descHi || y.descriptionHi || y.meaningHi || y.description || '' }));

    const doshas = [];
    const maHouse = chart.planets?.Ma?.houseNumber;
    const isManglik = chart.manglik?.isManglik ?? [1, 2, 4, 7, 8, 12].includes(maHouse);
    doshas.push({
      id: 'manglik', nameHi: 'मंगल दोष', active: Boolean(isManglik),
      statusHi: isManglik ? (chart.manglik?.cancellations?.length ? 'सक्रिय (दोष-भंग / परिहार)' : `सक्रिय (H${maHouse || '?'})`) : 'नहीं'
    });

    const raLon = chart.planets?.Ra?.longitudeDeg;
    const keLon = chart.planets?.Ke?.longitudeDeg;
    let kaalSarp = false;
    if (Number.isFinite(raLon) && Number.isFinite(keLon)) {
      const norm = d => ((d % 360) + 360) % 360;
      const arc = norm(keLon - raLon);
      kaalSarp = PLANET_CODES_7.every(c => Number.isFinite(chart.planets?.[c]?.longitudeDeg) && norm(chart.planets[c].longitudeDeg - raLon) <= arc) ||
                 PLANET_CODES_7.every(c => Number.isFinite(chart.planets?.[c]?.longitudeDeg) && norm(chart.planets[c].longitudeDeg - raLon) >= arc);
    }
    doshas.push({ id: 'kaalsarp', nameHi: 'कालसर्प योग', active: kaalSarp, statusHi: kaalSarp ? 'सक्रिय' : 'नहीं' });

    const sade = gocharData?.analysis?.sadeSati || null;
    if (sade) {
      doshas.push({ id: 'sadesati', nameHi: 'शनि साढ़ेसाती / ढैय्या', active: Boolean(sade.sadeSatiActive), statusHi: sade.sadeSatiActive ? (sade.sadeSatiHi || 'सक्रिय') : 'सामान्य (नहीं)' });
    }
    return { yogas, doshas };
  }

  // Phase 2B.1: Intelligent Chart Interpretation (Positive, Challenging, Cancellations, Active Dasha/Gochar Triggers)
  function generateChartInterpretation(chart, gocharData = null) {
    const positive = [];
    const challenging = [];
    const cancellations = [];
    const activeTriggers = [];
    if (!chart?.lagna || !chart?.planets) return { positive, challenging, cancellations, activeTriggers };

    const pTable = buildPlanetaryTable(chart);
    const byCode = Object.fromEntries(pTable.map(r => [r.code, r]));
    const bhavas = analyze12Bhavas(chart);
    const moonSign = byCode.Mo?.signNum || null;

    // 1. Panch Mahapurusha Yogas
    const pmNames = { Ma: 'रुचक', Me: 'भद्र', Ju: 'हंस', Ve: 'मालव्य', Sa: 'शश' };
    for (const [c, nm] of Object.entries(pmNames)) {
      const p = byCode[c];
      if (p && KENDRAS.has(p.house) && (p.dignity.code === 'exalted' || p.dignity.code === 'own')) {
        positive.push({ titleHi: `${nm} महापुरुष योग`, evidenceHi: `${p.nameHi} केंद्र (H${p.house}) में ${p.dignity.labelHi} (${p.signHi}) स्थित है।` });
      }
    }

    // 2. Gajakesari & Vargottama
    if (byCode.Ju && moonSign) {
      const dist = houseFrom(moonSign, byCode.Ju.signNum);
      if (KENDRAS.has(dist)) {
        positive.push({ titleHi: 'गजकेसरी योग', evidenceHi: `गुरु (${byCode.Ju.signHi}, H${byCode.Ju.house}) चन्द्रमा (${byCode.Mo.signHi}) से केंद्र (H${dist}) में है।` });
      }
    }
    for (const r of pTable) {
      if (r.code !== 'Asc' && r.vargottama) {
        positive.push({ titleHi: `वर्गोत्तम ${r.nameHi}`, evidenceHi: `${r.nameHi} D1 व D9 दोनों में ${r.signHi} राशि में स्थित होकर बलवान है।` });
      }
    }

    // 3. Debilitated + Neechabhanga Rajyoga Check
    for (const c of PLANET_CODES_7) {
      const p = byCode[c];
      if (!p || p.dignity.code !== 'debilitated') continue;
      challenging.push({ titleHi: `नीचस्थ ${p.nameHi}`, evidenceHi: `${p.nameHi} अपनी नीच राशि ${p.signHi} (भाव H${p.house}) में स्थित है।` });
      const dispCode = SIGN_LORDS[p.signNum];
      const disp = byCode[dispCode];
      const exaltDisp = byCode[SIGN_LORDS[EXALT_SIGN[c]]];
      const reasons = [];
      if (disp && KENDRAS.has(disp.house)) reasons.push(`नीच राशि स्वामी ${disp.nameHi} लग्न से केंद्र (H${disp.house}) में`);
      if (exaltDisp && KENDRAS.has(exaltDisp.house)) reasons.push(`उच्च राशि स्वामी ${exaltDisp.nameHi} केंद्र (H${exaltDisp.house}) में`);
      if (chart.vargas?.D9?.planets?.[c]?.signNum === EXALT_SIGN[c]) reasons.push(`D9 नवमांश में ${p.nameHi} उच्चस्थ`);
      if (reasons.length) {
        cancellations.push({ titleHi: `नीचभंग राजयोग (${p.nameHi})`, cancelsHi: `नीचस्थ ${p.nameHi}`, evidenceHi: reasons.join('; ') + '।' });
      }
    }

    // 4. Mangal Dosha + Cancellation
    const ma = byCode.Ma;
    if (ma && [1, 2, 4, 7, 8, 12].includes(ma.house)) {
      challenging.push({ titleHi: `मंगल दोष (H${ma.house})`, evidenceHi: `मंगल ${ma.signHi} राशि में भाव H${ma.house} में स्थित है।` });
      const bhanga = [];
      if (ma.dignity.code === 'own' || ma.dignity.code === 'exalted') bhanga.push(`मंगल ${ma.dignity.labelHi} है`);
      if (byCode.Ju && (byCode.Ju.house === ma.house || byCode.Ju.aspects.includes(ma.house))) bhanga.push(`गुरु (H${byCode.Ju.house}) की युति/दृष्टि है`);
      if (bhanga.length) cancellations.push({ titleHi: 'मंगल दोष भंग / परिहार', cancelsHi: `मंगल दोष (H${ma.house})`, evidenceHi: bhanga.join('; ') + '।' });
    }

    // 5. Lagna Lord in Dusthana & Combust planets
    const lagnaLord = byCode[bhavas[0]?.lordCode];
    if (lagnaLord && DUSTHANAS.has(lagnaLord.house)) {
      challenging.push({ titleHi: `लग्नेश ${lagnaLord.nameHi} दुस्थान (H${lagnaLord.house}) में`, evidenceHi: `लग्नेश ${lagnaLord.nameHi} भाव H${lagnaLord.house} (${lagnaLord.signHi}) में है।` });
    }
    for (const c of ['Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa']) {
      if (byCode[c]?.combust) challenging.push({ titleHi: `अस्त ${byCode[c].nameHi}`, evidenceHi: `${byCode[c].nameHi} सूर्य के समीप होने से अस्त है (H${byCode[c].house})।` });
    }

    // 6. Active Dasha & Gochar Triggers
    const dashaNow = global.ParasharaWorkstation?.resolveCurrentDasha?.(chart, Date.now());
    if (dashaNow?.md && byCode[dashaNow.md.lordCode]) {
      const mP = byCode[dashaNow.md.lordCode];
      activeTriggers.push({
        type: 'Dasha',
        titleHi: `सक्रिय दशा: ${dashaNow.md.lordHi}${dashaNow.ad ? ' – ' + dashaNow.ad.lordHi : ''}`,
        evidenceHi: `महादशा स्वामी ${mP.nameHi} (स्वामी H${mP.lordship.join('/') || '—'}) भाव H${mP.house} (${mP.signHi}) में सक्रिय है।`
      });
    }
    if (gocharData?.transitChart?.planets?.Sa && moonSign) {
      const saH = houseFrom(moonSign, gocharData.transitChart.planets.Sa.signNum);
      if ([12, 1, 2].includes(saH)) {
        activeTriggers.push({ type: 'Gochar', titleHi: 'शनि साढ़ेसाती सक्रिय', evidenceHi: `गोचर शनि जन्म चन्द्र से भाव H${saH} में संचरण कर रहा है।` });
      }
    }
    if (gocharData?.transitChart?.planets?.Ju && moonSign) {
      const juH = houseFrom(moonSign, gocharData.transitChart.planets.Ju.signNum);
      activeTriggers.push({
        type: 'Gochar',
        titleHi: `गुरु गोचर (चन्द्र से H${juH})`,
        evidenceHi: `गोचर गुरु ${SIGN_NAMES_HI[gocharData.transitChart.planets.Ju.signNum] || '—'} राशि में जन्म चन्द्र से H${juH} (${[2, 5, 7, 9, 11].includes(juH) ? 'शुभ' : 'सामान्य'}) है।`
      });
    }

    return { positive, challenging, cancellations, activeTriggers };
  }

  // Phase 2B.1: Side-by-Side 2-Chart Comparison (Zero mutation, strict D9 null check)
  function compareTwoCharts(chartA, chartB, recA = null, recB = null) {
    if (!chartA?.lagna || !chartB?.lagna) return null;
    const relHi = (off) => off === 1 ? 'समान राशि (1/1)' : (off === 7 ? 'समसप्तक (1/7)' : (off === 5 || off === 9 ? 'नवपंचम (5/9)' : (off === 6 || off === 8 ? 'षडाष्टक (6/8)' : (off === 2 || off === 12 ? 'द्विद्वादश (2/12)' : `${off}वाँ संबंध`))));
    const lagnaOff = houseFrom(chartA.lagna.signNum, chartB.lagna.signNum);
    const moA = chartA.planets?.Mo;
    const moB = chartB.planets?.Mo;
    const moonOff = (moA?.signNum && moB?.signNum) ? houseFrom(moA.signNum, moB.signNum) : null;
    const d9A = chartA.vargas?.D9?.lagnaSignNum || null;
    const d9B = chartB.vargas?.D9?.lagnaSignNum || null;

    const planetRows = PLANET_CODES_9.map(c => {
      const pA = chartA.planets?.[c];
      const pB = chartB.planets?.[c];
      const off = (pA?.signNum && pB?.signNum) ? houseFrom(pA.signNum, pB.signNum) : null;
      return {
        code: c,
        nameHi: PLANET_META[c].nameHi,
        signA: pA ? `${SIGN_NAMES_HI[pA.signNum] || '—'} (H${pA.houseNumber || '—'})` : '—',
        signB: pB ? `${SIGN_NAMES_HI[pB.signNum] || '—'} (H${pB.houseNumber || '—'})` : '—',
        relationHi: off ? relHi(off) : '—',
        sameSign: Boolean(pA?.signNum && pB?.signNum && pA.signNum === pB.signNum)
      };
    });

    return {
      nameA: recA?.display_name || 'कुंडली A',
      nameB: recB?.display_name || 'कुंडली B',
      lagnaA: SIGN_NAMES_HI[chartA.lagna.signNum] || '—',
      lagnaB: SIGN_NAMES_HI[chartB.lagna.signNum] || '—',
      lagnaRelationHi: relHi(lagnaOff),
      moonA: moA ? `${SIGN_NAMES_HI[moA.signNum] || '—'} (${moA.nakshatraHi || '—'})` : '—',
      moonB: moB ? `${SIGN_NAMES_HI[moB.signNum] || '—'} (${moB.nakshatraHi || '—'})` : '—',
      moonRelationHi: moonOff ? relHi(moonOff) : '—',
      d9LagnaA: d9A ? SIGN_NAMES_HI[d9A] : 'अनुपलब्ध (D1 fallback बंद)',
      d9LagnaB: d9B ? SIGN_NAMES_HI[d9B] : 'अनुपलब्ध (D1 fallback बंद)',
      sharedSignCount: planetRows.filter(r => r.sameSign).length,
      planetRows
    };
  }

  global.SjkAstroAnalysis = {
    SIGN_NAMES_HI, SIGN_LORDS, PLANET_META, DRISHTI_OFFSETS, HOUSE_KARAKAS, SHODASHVARGA_LIST,
    buildPlanetaryTable,
    analyze12Bhavas,
    buildMultiVargaMatrix,
    summarizeYogasAndDoshas,
    generateChartInterpretation,
    compareTwoCharts,
    getRuledHouses,
    getAspectsCast
  };
})(typeof window !== 'undefined' ? window : globalThis);
