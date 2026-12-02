'use strict';

/**
 * Astro Ankit Jyotish — वैदिक शब्दकोश एवं व्यक्तिगत केस-बुक UI रेंडरर
 * window.ShabdKoshCasebookViews:
 *  - renderShabdKoshView({ terms, query, selectedId, level, activeChart })
 *  - renderCasebookView({ sessions, activeClient, activeChart, researchFilter })
 */

(function attachShabdKoshCasebookViews(global) {
  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  const RASHI_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'
  ];

  const SIGN_LORD = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };

  const PLANET_HI = {
    Lg: 'लग्न', Su: 'सूर्य', Mo: 'चंद्र', Ma: 'मंगल', Me: 'बुध',
    Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
  };

  const EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7 };
  const DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1 };
  const OWN_SIGNS = {
    Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11]
  };
  const COMBUST_ORB = { Mo: 12, Ma: 17, Me: 14, Ju: 11, Ve: 10, Sa: 15 };
  const PLANETS_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANETS_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  const DEFAULT_LEVELS = [
    { id: 'simple', label_hi: 'सरल (आरंभिक)', short_hi: 'सरल' },
    { id: 'student', label_hi: 'विद्यार्थी स्तर', short_hi: 'विद्यार्थी' },
    { id: 'advanced', label_hi: 'गहन फलादेश', short_hi: 'गहन' },
    { id: 'classical', label_hi: 'शास्त्रीय संदर्भ', short_hi: 'शास्त्रीय' },
    { id: 'example', label_hi: 'उदाहरण व कुंडली जांच', short_hi: 'उदाहरण' }
  ];

  function getLevels() {
    if (global.ShabdKoshData && Array.isArray(global.ShabdKoshData.EXPLANATION_LEVELS)) {
      return global.ShabdKoshData.EXPLANATION_LEVELS;
    }
    return DEFAULT_LEVELS;
  }

  function resolveTermExplanation(term, level) {
    if (global.ShabdKoshData && typeof global.ShabdKoshData.getTermExplanationByLevel === 'function') {
      return global.ShabdKoshData.getTermExplanationByLevel(term, level);
    }
    const lv = ['simple', 'student', 'advanced', 'classical', 'example'].includes(level) ? level : 'simple';
    if (!term) return { level: lv, label_hi: 'सरल (आरंभिक)', heading_hi: '', body_hi: '', secondary_hi: '', bullets: [] };
    if (lv === 'student') {
      return { level: lv, label_hi: 'विद्यार्थी स्तर', heading_hi: `${term.sanskrit_term} — विस्तृत शास्त्रीय विधि`, body_hi: term.detailed_hi, secondary_hi: term.guruji_explanation_hi, bullets: term.related_terms || [] };
    }
    if (lv === 'advanced') {
      return { level: lv, label_hi: 'गहन फलादेश', heading_hi: `${term.sanskrit_term} — सूक्ष्म अपवाद व गहन विश्लेषण`, body_hi: term.advanced_hi, secondary_hi: term.guruji_explanation_hi, bullets: [term.real_chart_hook].filter(Boolean) };
    }
    if (lv === 'classical') {
      return { level: lv, label_hi: 'शास्त्रीय संदर्भ', heading_hi: `${term.sanskrit_term} — प्रामाणिक ग्रंथ आधार`, body_hi: term.detailed_hi, secondary_hi: `सूत्र खोज शब्द: ${(term.related_sutra_keywords || []).join(', ')}`, bullets: term.classical_refs || [] };
    }
    if (lv === 'example') {
      return { level: lv, label_hi: 'उदाहरण व कुंडली जांच', heading_hi: `${term.sanskrit_term} — व्यावहारिक उदाहरण व जांच विधि`, body_hi: term.illustrative_example, secondary_hi: term.real_chart_hook, bullets: [term.guruji_explanation_hi].filter(Boolean) };
    }
    return { level: 'simple', label_hi: 'सरल (आरंभिक)', heading_hi: `${term.sanskrit_term} — सरल परिचय`, body_hi: term.simple_hi, secondary_hi: term.guruji_explanation_hi, bullets: [] };
  }

  function getPlanetDegInSign(p) {
    if (!p) return 0;
    if (Number.isFinite(Number(p.degreeInSign))) return Number(p.degreeInSign);
    if (Number.isFinite(Number(p.longitudeDeg))) return ((Number(p.longitudeDeg) % 30) + 30) % 30;
    return 0;
  }

  function getPlanetSignNum(p) {
    if (!p) return 0;
    if (Number.isFinite(Number(p.signNum)) && Number(p.signNum) >= 1) return Number(p.signNum);
    if (Number.isFinite(Number(p.longitudeDeg))) return Math.floor((((Number(p.longitudeDeg) % 360) + 360) % 360) / 30) + 1;
    return 0;
  }

  function getHouseNum(signNum, lagnaSignNum) {
    if (!signNum || !lagnaSignNum) return 0;
    return ((signNum - lagnaSignNum + 12) % 12) + 1;
  }

  function isPushkaraNavamsha(signNum, degInSign) {
    if (!signNum) return false;
    const navIdx = Math.min(8, Math.max(0, Math.floor((degInSign * 9) / 30))) + 1; // 1..9
    const mod = signNum % 4;
    if (mod === 1) return navIdx === 7 || navIdx === 9; // Fire: 1,5,9
    if (mod === 2) return navIdx === 3 || navIdx === 5; // Earth: 2,6,10
    if (mod === 3) return navIdx === 6 || navIdx === 8; // Air: 3,7,11
    return navIdx === 1 || navIdx === 3; // Water: 4,8,12
  }

  function fmtDeg(d) {
    const val = Number(d);
    if (!Number.isFinite(val)) return '—';
    const deg = Math.floor(val);
    const min = Math.floor((val - deg) * 60);
    return `${deg}°${String(min).padStart(2, '0')}′`;
  }

  /**
   * Inspects the active chart dynamically for the selected Shabd Kosh term
   * so the astrologer/student can see live examples directly on the open Kundli.
   */
  function inspectTermOnActiveChart(term, activeChart) {
    if (!term || !activeChart || !activeChart.planets) {
      return {
        available: false,
        summary_hi: 'वर्तमान में कोई सक्रिय कुंडली खुली नहीं है। किसी जातक की कुंडली खोलें, फिर यहाँ उस कुंडली पर सीधा उदाहरण दिखाई देगा।',
        items: []
      };
    }

    const planets = activeChart.planets || {};
    const lagnaSign = getPlanetSignNum(activeChart.lagna);
    const lagnaHi = RASHI_HI[lagnaSign] || activeChart.lagna?.signHi || '—';
    const moonSign = getPlanetSignNum(planets.Mo);
    const moonHi = RASHI_HI[moonSign] || '—';
    const items = [];
    let summary = `सक्रिय कुंडली (${lagnaHi} लग्न · ${moonHi} राशि) पर "${term.sanskrit_term}" का प्रत्यक्ष निरीक्षण:`;

    const pHouse = code => {
      const p = planets[code];
      if (!p) return 0;
      return Number(p.houseNumber) || getHouseNum(getPlanetSignNum(p), lagnaSign);
    };
    const pSign = code => getPlanetSignNum(planets[code]);
    const pLabel = code => {
      const p = planets[code];
      if (!p) return PLANET_HI[code] || code;
      const s = pSign(code);
      const h = pHouse(code);
      return `${PLANET_HI[code] || code} (${RASHI_HI[s] || '—'}, भाव ${h || '—'}, ${fmtDeg(getPlanetDegInSign(p))})`;
    };

    switch (term.id) {
      case 'bhavesh': {
        [1, 2, 5, 7, 9, 10].forEach(h => {
          const s = ((lagnaSign - 1 + (h - 1)) % 12) + 1;
          const lord = SIGN_LORD[s];
          items.push(`भाव ${h} (${RASHI_HI[s]}) के स्वामी ${PLANET_HI[lord]} → ${pLabel(lord)}`);
        });
        break;
      }
      case 'karaka': {
        const karakaMap = [
          ['Su', 'आत्मा / पिता'], ['Mo', 'मन / माता'], ['Ma', 'पराक्रम / भूमि'],
          ['Me', 'बुद्धि / व्यापार'], ['Ju', 'ज्ञान / धन / संतान'], ['Ve', 'विवाह / सुख'], ['Sa', 'आयु / कर्म']
        ];
        karakaMap.forEach(([code, role]) => {
          if (planets[code]) items.push(`${PLANET_HI[code]} (${role}): ${pLabel(code)}`);
        });
        break;
      }
      case 'drishti': {
        const spec = { Ju: [5, 7, 9], Sa: [3, 7, 10], Ma: [4, 7, 8] };
        Object.keys(spec).forEach(code => {
          const h = pHouse(code);
          if (!h) return;
          const targets = spec[code].map(off => ((h - 1 + off - 1) % 12) + 1);
          items.push(`${PLANET_HI[code]} (भाव ${h}) की पूर्ण दृष्टियाँ → भाव ${targets.join(', ')}`);
        });
        break;
      }
      case 'yuti': {
        const byHouse = {};
        PLANETS_9.forEach(code => {
          const h = pHouse(code);
          if (!h) return;
          if (!byHouse[h]) byHouse[h] = [];
          byHouse[h].push(code);
        });
        Object.entries(byHouse).forEach(([h, list]) => {
          if (list.length >= 2) {
            items.push(`भाव ${h} में युति: ${list.map(c => `${PLANET_HI[c]} (${fmtDeg(getPlanetDegInSign(planets[c]))})`).join(' + ')}`);
          }
        });
        if (!items.length) items.push('इस कुंडली में किसी भी भाव में दो या अधिक ग्रहों की युति नहीं है।');
        break;
      }
      case 'uchcha': {
        PLANETS_7.forEach(code => {
          if (pSign(code) === EXALT_SIGN[code]) items.push(`उच्च ग्रह: ${pLabel(code)}`);
        });
        if (!items.length) items.push('इस कुंडली में कोई भी मुख्य ग्रह (सूर्य से शनि) अपनी उच्च राशि में नहीं है।');
        break;
      }
      case 'neecha':
      case 'neechabhanga': {
        PLANETS_7.forEach(code => {
          if (pSign(code) === DEBIL_SIGN[code]) {
            const disp = SIGN_LORD[DEBIL_SIGN[code]];
            const dispH = pHouse(disp);
            const dispFromMoon = getHouseNum(pSign(disp), moonSign);
            const hasNB = [1, 4, 7, 10].includes(dispH) || [1, 4, 7, 10].includes(dispFromMoon);
            items.push(`नीच ग्रह: ${pLabel(code)} — राशि स्वामी ${PLANET_HI[disp]} (भाव ${dispH}) → ${hasNB ? 'नीचभंग संकेत उपलब्ध' : 'नीचभंग शर्तों की अतिरिक्त जांच करें'}`);
          }
        });
        if (!items.length) items.push('इस कुंडली में कोई भी मुख्य ग्रह अपनी नीच राशि में स्थित नहीं है।');
        break;
      }
      case 'vakri': {
        PLANETS_7.forEach(code => {
          const p = planets[code];
          if (p && (p.isRetrograde || p.retrograde || Number(p.speedDegPerDay) < 0)) {
            items.push(`वक्री ग्रह: ${pLabel(code)}`);
          }
        });
        if (!items.length) items.push('सूर्य से शनि के बीच कोई भी ग्रह इस कुंडली में वक्री नहीं है (राहु-केतु सदा वक्री रहते हैं)।');
        break;
      }
      case 'asta': {
        const suLon = Number(planets.Su?.longitudeDeg);
        PLANETS_7.filter(c => c !== 'Su').forEach(code => {
          const p = planets[code];
          if (!p) return;
          let diff = null;
          if (Number.isFinite(suLon) && Number.isFinite(Number(p.longitudeDeg))) {
            const raw = Math.abs(suLon - Number(p.longitudeDeg)) % 360;
            diff = raw > 180 ? 360 - raw : raw;
          }
          const isComb = Boolean(p.isCombust || p.combust || (diff !== null && diff <= (COMBUST_ORB[code] || 12)));
          if (isComb) {
            items.push(`अस्त ग्रह: ${pLabel(code)}${diff !== null ? ` (सूर्य से अंतर ${diff.toFixed(1)}°)` : ''}`);
          }
        });
        if (!items.length) items.push('इस कुंडली में कोई भी ग्रह सूर्य से अस्त नहीं है।');
        break;
      }
      case 'vargottama': {
        const d9 = activeChart.vargas?.D9;
        if (d9) {
          if (Number(d9.lagnaSignNum) === lagnaSign) items.push(`वर्गोत्तम लग्न: ${lagnaHi} (D1 व D9 दोनों में समान)`);
          PLANETS_9.forEach(code => {
            const s1 = pSign(code);
            const s9 = Number(d9.planets?.[code]?.signNum || 0);
            if (s1 && s9 && s1 === s9) {
              items.push(`वर्गोत्तम ग्रह: ${PLANET_HI[code]} (${RASHI_HI[s1]} — D1 एवं D9 समान)`);
            }
          });
          if (!items.length) items.push('इस कुंडली में कोई ग्रह या लग्न वर्गोत्तम नहीं है।');
        } else {
          items.push('नवमांश (D9) डेटा इस कुंडली ऑब्जेक्ट में उपलब्ध नहीं है।');
        }
        break;
      }
      case 'atmakaraka':
      case 'karakamsha': {
        let akCode = null;
        let maxDeg = -1;
        PLANETS_7.forEach(code => {
          if (!planets[code]) return;
          const d = getPlanetDegInSign(planets[code]);
          if (d > maxDeg) {
            maxDeg = d;
            akCode = code;
          }
        });
        if (akCode) {
          items.push(`आत्मकारक (AK): ${pLabel(akCode)}`);
          const d9Sign = Number(activeChart.vargas?.D9?.planets?.[akCode]?.signNum || 0);
          if (d9Sign) {
            items.push(`कारकांश राशि (D9 में AK): ${RASHI_HI[d9Sign]} राशि`);
          }
        }
        break;
      }
      case 'navamsha':
      case 'dashamsha':
      case 'saptamsha': {
        const vMap = { navamsha: ['D9', 'नवमांश'], dashamsha: ['D10', 'दशमांश'], saptamsha: ['D7', 'सप्तांश'] };
        const [vCode, vTitle] = vMap[term.id];
        const vObj = activeChart.vargas?.[vCode];
        if (vObj) {
          items.push(`${vTitle} (${vCode}) लग्न: ${RASHI_HI[vObj.lagnaSignNum] || vObj.lagnaSignHi || '—'}`);
          ['Su', 'Mo', 'Ju', 'Ve', 'Sa'].forEach(code => {
            const vp = vObj.planets?.[code];
            if (vp) items.push(`${PLANET_HI[code]} → ${RASHI_HI[vp.signNum] || vp.signHi} (भाव ${vp.houseNumber || '—'})`);
          });
        } else {
          items.push(`${vTitle} (${vCode}) तालिका उपलब्ध नहीं है।`);
        }
        break;
      }
      case 'pushkara_navamsha': {
        if (activeChart.lagna && isPushkaraNavamsha(lagnaSign, getPlanetDegInSign(activeChart.lagna))) {
          items.push(`पुष्कर नवमांश लग्न: ${lagnaHi} (${fmtDeg(getPlanetDegInSign(activeChart.lagna))})`);
        }
        PLANETS_9.forEach(code => {
          const p = planets[code];
          if (p && isPushkaraNavamsha(pSign(code), getPlanetDegInSign(p))) {
            items.push(`पुष्कर नवमांश ग्रह: ${pLabel(code)}`);
          }
        });
        if (!items.length) items.push('इस कुंडली में कोई ग्रह या लग्न पुष्कर नवमांश अंशों में नहीं है।');
        break;
      }
      case 'kendra':
      case 'trikona': {
        const targetHouses = term.id === 'kendra' ? [1, 4, 7, 10] : [1, 5, 9];
        const label = term.id === 'kendra' ? 'केंद्र भावों (1, 4, 7, 10)' : 'त्रिकोण भावों (1, 5, 9)';
        PLANETS_9.forEach(code => {
          const h = pHouse(code);
          if (targetHouses.includes(h)) items.push(`${pLabel(code)}`);
        });
        if (!items.length) items.push(`${label} में कोई ग्रह स्थित नहीं है।`);
        break;
      }
      case 'yogakaraka': {
        const ykMap = { 2: 'Sa', 7: 'Sa', 4: 'Ma', 5: 'Ma', 10: 'Ve', 11: 'Ve' };
        const yk = ykMap[lagnaSign];
        if (yk) {
          items.push(`${lagnaHi} लग्न के परम योगकारक ग्रह: ${pLabel(yk)}`);
        } else {
          items.push(`${lagnaHi} लग्न में कोई एकल योगकारक ग्रह नहीं होता; केंद्रेश व त्रिकोणेश के संबंध से राजयोग बनता है।`);
        }
        break;
      }
      case 'maraka': {
        const s2 = ((lagnaSign - 1 + 1) % 12) + 1;
        const s7 = ((lagnaSign - 1 + 6) % 12) + 1;
        items.push(`द्वितीयेश (मारकेश): ${PLANET_HI[SIGN_LORD[s2]]} → ${pLabel(SIGN_LORD[s2])}`);
        items.push(`सप्तमेश (मारकेश): ${PLANET_HI[SIGN_LORD[s7]]} → ${pLabel(SIGN_LORD[s7])}`);
        break;
      }
      case 'badhaka': {
        const mod = lagnaSign % 3; // 1=movable, 2=fixed, 0=dual
        const badhakaHouse = mod === 1 ? 11 : (mod === 2 ? 9 : 7);
        const nature = mod === 1 ? 'चर लग्न' : (mod === 2 ? 'स्थिर लग्न' : 'द्विस्वभाव लग्न');
        const bSign = ((lagnaSign - 1 + (badhakaHouse - 1)) % 12) + 1;
        const bLord = SIGN_LORD[bSign];
        items.push(`${lagnaHi} (${nature}) के लिए बाधक स्थान: भाव ${badhakaHouse} (${RASHI_HI[bSign]})`);
        items.push(`बाधकेश: ${pLabel(bLord)}`);
        break;
      }
      case 'gajakesari_yoga': {
        const diff = getHouseNum(pSign('Ju'), moonSign);
        const active = [1, 4, 7, 10].includes(diff);
        items.push(`चंद्रमा से गुरु की स्थिति: ${diff || '—'}वाँ भाव → ${active ? 'गजकेसरी योग बन रहा है' : 'गजकेसरी योग नहीं बन रहा'}`);
        items.push(`चंद्र: ${pLabel('Mo')} | गुरु: ${pLabel('Ju')}`);
        break;
      }
      case 'panchamahapurusha_yoga': {
        const map = { Ma: 'रुचक', Me: 'भद्र', Ju: 'हंस', Ve: 'मालव्य', Sa: 'शश' };
        Object.entries(map).forEach(([code, yName]) => {
          const h = pHouse(code);
          const s = pSign(code);
          if ([1, 4, 7, 10].includes(h) && (s === EXALT_SIGN[code] || (OWN_SIGNS[code] || []).includes(s))) {
            items.push(`${yName} महापुरुष योग: ${pLabel(code)}`);
          }
        });
        if (!items.length) items.push('इस कुंडली में कोई पंचमहापुरुष योग सीधे लग्न-केंद्र में सक्रिय नहीं दिख रहा।');
        break;
      }
      case 'mangal_dosha': {
        const mh = pHouse('Ma');
        const fromMoon = getHouseNum(pSign('Ma'), moonSign);
        const isMD = [1, 4, 7, 8, 12].includes(mh);
        items.push(`लग्न से मंगल भाव ${mh} में (${isMD ? 'मंगल दोष क्षेत्र' : 'सामान्य क्षेत्र'}) — ${pLabel('Ma')}`);
        items.push(`चंद्र से मंगल भाव ${fromMoon} में स्थित है।`);
        break;
      }
      case 'grahan_yoga': {
        const checkPairs = [['Su', 'Ra'], ['Su', 'Ke'], ['Mo', 'Ra'], ['Mo', 'Ke']];
        checkPairs.forEach(([a, b]) => {
          if (pSign(a) && pSign(a) === pSign(b)) {
            items.push(`ग्रहण युति: ${PLANET_HI[a]} + ${PLANET_HI[b]} (भाव ${pHouse(a)}, ${RASHI_HI[pSign(a)]})`);
          }
        });
        if (!items.length) items.push('सूर्य या चंद्रमा की राहु/केतु के साथ सीधी युति इस कुंडली में नहीं है।');
        break;
      }
      case 'kemadruma_yoga': {
        const h2 = (moonSign % 12) + 1;
        const h12 = ((moonSign + 10) % 12) + 1;
        const flanking = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].filter(c => [h2, h12].includes(pSign(c)));
        const withMoon = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].filter(c => pSign(c) === moonSign);
        if (!flanking.length && !withMoon.length) {
          const kendraPlanets = PLANETS_7.filter(c => [1, 4, 7, 10].includes(pHouse(c)));
          items.push(`चंद्र (${RASHI_HI[moonSign]}) के 2रे व 12वें में ताराग्रह नहीं हैं — केमद्रुम स्थिति।`);
          items.push(kendraPlanets.length ? `लग्न केंद्र में ${kendraPlanets.map(c => PLANET_HI[c]).join(', ')} होने से भंग संबल उपलब्ध है।` : 'केंद्र से भंग स्थिति की सूक्ष्म जांच करें।');
        } else {
          items.push(`चंद्र के साथ या 2रे/12वें में ग्रह उपस्थित होने से केमद्रुम दोष नहीं बन रहा।`);
        }
        break;
      }
      case 'kaalsarpa_yoga': {
        const rLon = Number(planets.Ra?.longitudeDeg);
        const kLon = Number(planets.Ke?.longitudeDeg);
        if (Number.isFinite(rLon) && Number.isFinite(kLon)) {
          const inArc1 = PLANETS_7.every(c => {
            const lon = Number(planets[c]?.longitudeDeg);
            return ((lon - rLon + 360) % 360) <= ((kLon - rLon + 360) % 360);
          });
          const inArc2 = PLANETS_7.every(c => {
            const lon = Number(planets[c]?.longitudeDeg);
            return ((lon - kLon + 360) % 360) <= ((rLon - kLon + 360) % 360);
          });
          items.push(`राहु: ${pLabel('Ra')} | केतु: ${pLabel('Ke')}`);
          items.push((inArc1 || inArc2) ? 'सभी 7 मुख्य ग्रह राहु-केतु अक्ष के एक ही ओर स्थित हैं (कालसर्प विन्यास)।' : 'सभी 7 ग्रह राहु-केतु के एक ओर सीमित नहीं हैं — पूर्ण कालसर्प योग नहीं है।');
        } else {
          items.push(`राहु भाव ${pHouse('Ra')} व केतु भाव ${pHouse('Ke')} में स्थित हैं।`);
        }
        break;
      }
      case 'vimshottari_dasha': {
        const vim = activeChart.vimshottari;
        if (vim && Array.isArray(vim.mahadashas)) {
          const now = Date.now();
          const curMd = vim.mahadashas.find(m => new Date(m.startIso || m.start).getTime() <= now && now <= new Date(m.endIso || m.end).getTime()) || vim.mahadashas[0];
          if (curMd) {
            items.push(`सक्रिय महादशा: ${curMd.lordHi || PLANET_HI[curMd.lordCode || curMd.lord] || curMd.lordCode || curMd.lord} (${String(curMd.startIso || curMd.start || '').slice(0, 10)} से ${String(curMd.endIso || curMd.end || '').slice(0, 10)})`);
          }
        } else {
          items.push('विंशोत्तरी दशा विवरण देखने हेतु दशा टैब खोलें।');
        }
        break;
      }
      case 'ashtakavarga': {
        const sav = activeChart.ashtakavarga?.sav;
        if (Array.isArray(sav) && sav.length === 12) {
          let maxI = 0, minI = 0;
          sav.forEach((v, i) => {
            if (v > sav[maxI]) maxI = i;
            if (v < sav[minI]) minI = i;
          });
          items.push(`सर्वाधिक SAV बिंदु: ${RASHI_HI[maxI + 1]} राशि (${sav[maxI]} बिंदु)`);
          items.push(`न्यूनतम SAV बिंदु: ${RASHI_HI[minI + 1]} राशि (${sav[minI]} बिंदु)`);
        } else {
          items.push('अष्टकवर्ग तालिका देखने हेतु कुंडली वर्कशीट का अष्टकवर्ग टैब खोलें।');
        }
        break;
      }
      case 'shadbala':
      case 'bhavabala': {
        const sb = activeChart.shadbala;
        if (sb && typeof sb === 'object') {
          const rows = PLANETS_7.map(c => ({ c, val: Number(sb[c]?.totalRupas ?? sb[c]?.rupas ?? sb[c]?.total ?? 0) })).filter(r => r.val > 0);
          if (rows.length) {
            rows.sort((a, b) => b.val - a.val);
            items.push(`सर्वाधिक बली ग्रह: ${PLANET_HI[rows[0].c]} (${rows[0].val.toFixed(2)} रूप)`);
            items.push(`सबसे दुर्बल ग्रह: ${PLANET_HI[rows[rows.length - 1].c]} (${rows[rows.length - 1].val.toFixed(2)} रूप)`);
          }
        }
        if (!items.length) items.push('ग्रह व षड्बल टैब में प्रत्येक ग्रह व भाव के विस्तृत रूप-मान की जांच करें।');
        break;
      }
      case 'gochar':
      case 'sade_sati': {
        const prevSign = ((moonSign + 10) % 12) + 1;
        const nextSign = (moonSign % 12) + 1;
        items.push(`जन्म चंद्र राशि: ${moonHi}`);
        items.push(`साढ़े साती की तीन राशियाँ: ${RASHI_HI[prevSign]} (12वीं), ${moonHi} (1ली), ${RASHI_HI[nextSign]} (2री)`);
        break;
      }
      default: {
        // rajayoga, dhanayoga, vipareeta_rajayoga or custom terms
        const yogas = Array.isArray(activeChart.yogas) ? activeChart.yogas : [];
        const matched = yogas.filter(y => String(y.name || y.title_hi || '').toLowerCase().includes(term.sanskrit_term.slice(0, 3).toLowerCase()));
        if (matched.length) {
          matched.slice(0, 4).forEach(y => items.push(`${y.title_hi || y.name}: ${y.summary_hi || y.description || 'सक्रिय'}`));
        } else {
          items.push(`लग्नेश: ${pLabel(SIGN_LORD[lagnaSign])}`);
          const s9 = ((lagnaSign - 1 + 8) % 12) + 1;
          const s10 = ((lagnaSign - 1 + 9) % 12) + 1;
          items.push(`नवमेश: ${pLabel(SIGN_LORD[s9])} | दशमेश: ${pLabel(SIGN_LORD[s10])}`);
        }
        break;
      }
    }

    return { available: true, summary_hi: summary, items };
  }

  /**
   * 1. renderShabdKoshView({ terms, query, selectedId, level, activeChart })
   * Searchable 36+ term directory, 5-level depth switcher pills, complete 12-field card,
   * and live "वर्तमान कुंडली में उदाहरण देखें" hook.
   */
  function renderShabdKoshView(opts) {
    const cfg = opts || {};
    const allTerms = Array.isArray(cfg.terms) && cfg.terms.length
      ? cfg.terms
      : (global.ShabdKoshData?.SHABD_KOSH_TERMS || []);
    const query = String(cfg.query || '');
    const qLower = query.trim().toLowerCase();
    const filtered = qLower
      ? allTerms.filter(t => [
        t.id, t.sanskrit_term, t.pronunciation, t.simple_hi, t.detailed_hi,
        ...(Array.isArray(t.related_sutra_keywords) ? t.related_sutra_keywords : []),
        ...(Array.isArray(t.classical_refs) ? t.classical_refs : [])
      ].join(' ').toLowerCase().includes(qLower))
      : allTerms;

    const termById = new Map(allTerms.map(t => [t.id, t]));
    const selectedTerm = (cfg.selectedId && termById.get(cfg.selectedId))
      || filtered[0]
      || allTerms[0]
      || null;

    const levels = getLevels();
    const activeLevel = levels.some(l => l.id === cfg.level) ? cfg.level : 'simple';
    const activeExp = selectedTerm ? resolveTermExplanation(selectedTerm, activeLevel) : null;
    const liveInspection = selectedTerm ? inspectTermOnActiveChart(selectedTerm, cfg.activeChart) : null;

    const directoryHtml = filtered.length
      ? filtered.map(t => {
        const isSel = selectedTerm && t.id === selectedTerm.id;
        return `
          <button type="button"
            data-shabd-select="${esc(t.id)}"
            style="width:100%;text-align:left;padding:9px 11px;border-radius:9px;border:1px solid ${isSel ? 'var(--kumkum, #7A1E1E)' : 'var(--border-sandal, #E4D7C1)'};background:${isSel ? 'rgba(122,30,30,0.08)' : 'var(--bg-card, #FFFDF9)'};display:flex;flex-direction:column;gap:2px;transition:background .15s ease">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
              <strong style="font-size:13.5px;color:${isSel ? 'var(--kumkum, #7A1E1E)' : 'var(--ink-primary, #2B211C)'}">${esc(t.sanskrit_term)}</strong>
              <span style="font-size:10.5px;color:var(--ink-muted, #6E5D53);font-family:monospace">${esc(t.id)}</span>
            </div>
            <span style="font-size:11.5px;color:var(--ink-muted, #6E5D53)">${esc(t.pronunciation)}</span>
          </button>`;
      }).join('')
      : `<div style="padding:18px;text-align:center;color:var(--ink-muted, #6E5D53);font-size:13px">“${esc(query)}” से मिलता कोई शब्द नहीं मिला।</div>`;

    const levelPillsHtml = levels.map(lv => {
      const isAct = lv.id === activeLevel;
      return `
        <button type="button"
          data-shabd-level="${esc(lv.id)}"
          style="padding:6px 12px;border-radius:999px;font-size:12px;font-weight:${isAct ? '700' : '600'};border:1px solid ${isAct ? 'var(--kumkum, #7A1E1E)' : 'var(--border-sandal, #E4D7C1)'};background:${isAct ? 'var(--kumkum, #7A1E1E)' : 'var(--bg-subtle, #F3ECE0)'};color:${isAct ? '#FFFFFF' : 'var(--ink-primary, #2B211C)'}">
          ${esc(lv.label_hi)}
        </button>`;
    }).join('');

    const detailHtml = selectedTerm ? `
      <article class="surface-card" data-shabd-card="${esc(selectedTerm.id)}" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:18px 20px;display:flex;flex-direction:column;gap:14px">
        <header style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:1px solid var(--border-sandal, #E4D7C1);padding-bottom:12px">
          <div>
            <div style="font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--kesari, #D96B16);font-weight:700">वैदिक ज्योतिष पारिभाषिक शब्द · ID: ${esc(selectedTerm.id)}</div>
            <h2 style="margin:3px 0 2px;font-size:22px;color:var(--kumkum, #7A1E1E)">${esc(selectedTerm.sanskrit_term)}</h2>
            <div style="font-size:13px;color:var(--ink-muted, #6E5D53)">उच्चारण: <strong>${esc(selectedTerm.pronunciation)}</strong></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center" role="tablist" aria-label="व्याख्या स्तर चुनें">
            ${levelPillsHtml}
          </div>
        </header>

        <!-- Active 5-Level Highlight Box -->
        <section data-shabd-active-level="${esc(activeLevel)}" style="background:var(--bg-subtle, #F3ECE0);border-left:4px solid var(--kumkum, #7A1E1E);border-radius:10px;padding:13px 15px">
          <div style="font-size:11.5px;font-weight:700;color:var(--kumkum, #7A1E1E);margin-bottom:5px">${esc(activeExp.heading_hi)} (${esc(activeExp.label_hi)})</div>
          <p style="margin:0;font-size:14px;line-height:1.65;color:var(--ink-primary, #2B211C)">${esc(activeExp.body_hi)}</p>
          ${activeExp.bullets && activeExp.bullets.length ? `
            <ul style="margin:8px 0 0;padding-left:18px;font-size:12.5px;color:var(--ink-primary, #2B211C);line-height:1.55">
              ${activeExp.bullets.map(b => `<li>${esc(b)}</li>`).join('')}
            </ul>` : ''}
          ${activeExp.secondary_hi ? `
            <p style="margin:8px 0 0;font-size:12.5px;color:var(--ink-muted, #6E5D53);border-top:1px dashed var(--border-sandal, #E4D7C1);padding-top:7px">${esc(activeExp.secondary_hi)}</p>` : ''}
        </section>

        <!-- All 12 Fields Structured Grid -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
          <div style="border:1px solid var(--border-sandal, #E4D7C1);border-radius:10px;padding:11px 13px;background:#FFFDF9">
            <div style="font-size:11.5px;font-weight:700;color:var(--gold-2, #9C6A14);margin-bottom:4px">1. सरल व्याख्या (Simple)</div>
            <p style="margin:0;font-size:13px;line-height:1.55">${esc(selectedTerm.simple_hi)}</p>
          </div>
          <div style="border:1px solid var(--border-sandal, #E4D7C1);border-radius:10px;padding:11px 13px;background:#FFFDF9">
            <div style="font-size:11.5px;font-weight:700;color:var(--gold-2, #9C6A14);margin-bottom:4px">2. विस्तृत विद्यार्थी व्याख्या (Detailed)</div>
            <p style="margin:0;font-size:13px;line-height:1.55">${esc(selectedTerm.detailed_hi)}</p>
          </div>
          <div style="border:1px solid var(--border-sandal, #E4D7C1);border-radius:10px;padding:11px 13px;background:#FFFDF9">
            <div style="font-size:11.5px;font-weight:700;color:var(--gold-2, #9C6A14);margin-bottom:4px">3. गहन फलादेश व अपवाद (Advanced)</div>
            <p style="margin:0;font-size:13px;line-height:1.55">${esc(selectedTerm.advanced_hi)}</p>
          </div>
          <div style="border:1px solid rgba(217,107,22,0.35);border-radius:10px;padding:11px 13px;background:rgba(217,107,22,0.05)">
            <div style="font-size:11.5px;font-weight:700;color:var(--kesari, #D96B16);margin-bottom:4px">4. गुरुजी की व्यावहारिक दृष्टि (पं. अंकित शर्मा)</div>
            <p style="margin:0;font-size:13px;line-height:1.55">${esc(selectedTerm.guruji_explanation_hi)}</p>
          </div>
        </div>

        <!-- Illustrative Example & Classical Refs -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
          <div style="border:1px solid var(--border-sandal, #E4D7C1);border-radius:10px;padding:11px 13px;background:var(--bg-parchment, #FAF6EE)">
            <div style="font-size:11.5px;font-weight:700;color:var(--kumkum, #7A1E1E);margin-bottom:4px">5. उदाहरण (Illustrative Example)</div>
            <p style="margin:0;font-size:13px;line-height:1.55">${esc(selectedTerm.illustrative_example)}</p>
          </div>
          <div style="border:1px solid var(--border-sandal, #E4D7C1);border-radius:10px;padding:11px 13px;background:var(--bg-parchment, #FAF6EE)">
            <div style="font-size:11.5px;font-weight:700;color:var(--kumkum, #7A1E1E);margin-bottom:4px">6. प्रामाणिक शास्त्रीय ग्रंथ संदर्भ (Classical Refs)</div>
            <ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.55">
              ${(selectedTerm.classical_refs || []).map(ref => `<li>${esc(ref)}</li>`).join('')}
            </ul>
          </div>
        </div>

        <!-- Live Active Chart Inspection Hook -->
        <section data-shabd-chart-hook="${esc(selectedTerm.id)}" style="border:1px solid ${liveInspection.available ? 'rgba(30,107,58,0.4)' : 'var(--border-sandal, #E4D7C1)'};background:${liveInspection.available ? 'var(--shubh-bg, #EAF6EE)' : 'var(--bg-subtle, #F3ECE0)'};border-radius:12px;padding:13px 15px">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
            <strong style="font-size:13px;color:${liveInspection.available ? 'var(--shubh-fg, #1E6B3A)' : 'var(--kumkum, #7A1E1E)'}">☸ वर्तमान कुंडली में उदाहरण देखें (Live Chart Hook)</strong>
            <button type="button" class="button small" data-shabd-live-inspect="${esc(selectedTerm.id)}" style="padding:4px 10px;font-size:12px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--bg-card, #FFFDF9);color:var(--kumkum, #7A1E1E);font-weight:600">
              वर्तमान कुंडली में उदाहरण देखें
            </button>
          </div>
          <p style="margin:0 0 6px;font-size:12.5px;color:var(--ink-muted, #6E5D53)"><strong>जांच विधि:</strong> ${esc(selectedTerm.real_chart_hook)}</p>
          <div style="font-size:13px;color:var(--ink-primary, #2B211C);margin-top:6px">
            <div style="font-weight:600;margin-bottom:4px">${esc(liveInspection.summary_hi)}</div>
            ${liveInspection.items.length ? `
              <ul style="margin:0;padding-left:18px;line-height:1.55">
                ${liveInspection.items.map(it => `<li>${esc(it)}</li>`).join('')}
              </ul>` : ''}
          </div>
        </section>

        <!-- Related Terms & Sutra Keywords -->
        <footer style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;border-top:1px dashed var(--border-sandal, #E4D7C1);padding-top:10px">
          <div style="flex:1;min-width:220px">
            <div style="font-size:11.5px;font-weight:700;color:var(--ink-muted, #6E5D53);margin-bottom:5px">संबंधित शब्द (Related Terms):</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${(selectedTerm.related_terms || []).map(rid => {
                const rt = termById.get(rid);
                const label = rt ? rt.sanskrit_term : rid;
                return `<button type="button" data-shabd-select="${esc(rid)}" style="padding:3px 9px;border-radius:999px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-subtle, #F3ECE0);font-size:12px;color:var(--kumkum, #7A1E1E)">${esc(label)}</button>`;
              }).join('')}
            </div>
          </div>
          <div style="flex:1;min-width:220px">
            <div style="font-size:11.5px;font-weight:700;color:var(--ink-muted, #6E5D53);margin-bottom:5px">ग्रंथालय सूत्र खोज शब्द (Related Sutra Keywords):</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${(selectedTerm.related_sutra_keywords || []).map(kw => `
                <button type="button" data-shabd-sutra-keyword="${esc(kw)}" style="padding:3px 9px;border-radius:999px;border:1px solid rgba(196,139,40,0.45);background:rgba(196,139,40,0.1);font-size:11.5px;color:var(--ink-primary, #2B211C)">#${esc(kw)}</button>
              `).join('')}
            </div>
          </div>
        </footer>
      </article>` : `<div class="surface-card" style="padding:24px;text-align:center;color:var(--ink-muted)">कोई शब्द उपलब्ध नहीं है।</div>`;

    return `
      <section class="shabd-kosh-workspace" style="display:flex;flex-direction:column;gap:14px">
        <div class="surface-card" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:14px 18px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">
          <div>
            <div style="font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--kesari, #D96B16)">OFFLINE VEDIC JYOTISH DICTIONARY</div>
            <h1 style="margin:2px 0 0;font-size:20px;color:var(--kumkum, #7A1E1E)">वैदिक ज्योतिष शब्दकोश (${allTerms.length} आधारभूत शब्द)</h1>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex:1;max-width:420px;min-width:220px">
            <input type="search"
              data-shabd-search
              value="${esc(query)}"
              placeholder="शब्द, उच्चारण, ग्रंथ या सूत्र खोजें (जैसे: राजयोग, दशा, vargottama)…"
              style="width:100%;padding:8px 12px;border-radius:9px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-parchment, #FAF6EE);font-size:13px">
            <span style="font-size:12px;color:var(--ink-muted, #6E5D53);white-space:nowrap">${filtered.length}/${allTerms.length}</span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:minmax(230px, 290px) minmax(0, 1fr);gap:14px;align-items:start">
          <aside aria-label="शब्दकोश सूची" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:10px;max-height:74vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px">
            ${directoryHtml}
          </aside>
          <div>
            ${detailHtml}
          </div>
        </div>
      </section>`;
  }

  // =========================================================================
  // 2. Personal Casebook UI Renderer
  // =========================================================================

  const OUTCOME_META = {
    hit: { label_hi: 'सटीक (Hit)', bg: 'var(--shubh-bg, #EAF6EE)', fg: 'var(--shubh-fg, #1E6B3A)', border: 'rgba(30,107,58,0.4)' },
    partial: { label_hi: 'आंशिक (Partial)', bg: 'rgba(196,139,40,0.14)', fg: '#8A5B0B', border: 'rgba(196,139,40,0.45)' },
    miss: { label_hi: 'असफल (Miss)', bg: 'var(--varjit-bg, #FDECEC)', fg: 'var(--varjit-fg, #9E1C1C)', border: 'rgba(158,28,28,0.38)' },
    pending: { label_hi: 'सत्यापन लंबित', bg: 'var(--bg-subtle, #F3ECE0)', fg: 'var(--ink-muted, #6E5D53)', border: 'var(--border-sandal, #E4D7C1)' }
  };

  function normOutcome(raw) {
    const v = String(raw || '').trim().toLowerCase();
    if (v === 'hit' || v === 'partial' || v === 'miss') return v;
    return 'pending';
  }

  function renderCasebookView(opts) {
    const cfg = opts || {};
    const allSessions = Array.isArray(cfg.sessions) ? cfg.sessions : [];
    const activeClient = cfg.activeClient || null;
    const activeChart = cfg.activeChart || null;
    const rf = cfg.researchFilter || {};

    const q = String(rf.query || '').trim().toLowerCase();
    const outcomeFilter = String(rf.outcome || 'all').toLowerCase();
    const tagFilter = String(rf.tag || '').trim().toLowerCase();
    const lagnaFilter = String(rf.lagna || 'all');
    const clientScope = String(rf.clientScope || 'all'); // 'all' | 'active'

    const filteredSessions = allSessions.filter(s => {
      const outcome = normOutcome(s.verifiedOutcome?.status || s.outcome);
      if (outcomeFilter !== 'all' && outcome !== outcomeFilter) return false;
      if (clientScope === 'active' && activeClient) {
        const sCid = String(s.clientId || s.client_id || '');
        const aCid = String(activeClient.id || '');
        const sName = String(s.clientName || s.client_name || '').toLowerCase();
        const aName = String(activeClient.displayName || activeClient.name || '').toLowerCase();
        if (aCid && sCid && sCid !== aCid) return false;
        if (!sCid && aName && sName !== aName) return false;
      }
      if (lagnaFilter !== 'all') {
        const sLagna = String(s.chartSummary?.lagnaHi || s.lagnaHi || '');
        if (sLagna !== lagnaFilter) return false;
      }
      if (tagFilter) {
        const tagHay = [
          ...(Array.isArray(s.tags) ? s.tags : []),
          ...(Array.isArray(s.appliedSutras) ? s.appliedSutras.map(x => `${x.id || ''} ${x.source || ''} ${x.text_hi || x.text || ''}`) : [])
        ].join(' ').toLowerCase();
        if (!tagHay.includes(tagFilter)) return false;
      }
      if (q) {
        const hay = [
          s.id, s.clientName, s.client_name, s.question, s.question_hi,
          s.finalFaladesh, s.final_faladesh,
          s.verifiedOutcome?.notes,
          ...(Array.isArray(s.tags) ? s.tags : []),
          ...(Array.isArray(s.appliedSutras) ? s.appliedSutras.map(x => `${x.id || ''} ${x.source || ''} ${x.text_hi || x.text || ''}`) : [])
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    // Aggregate KPI stats across all sessions
    const totalCount = allSessions.length;
    let hitCount = 0, partialCount = 0, missCount = 0;
    allSessions.forEach(s => {
      const st = normOutcome(s.verifiedOutcome?.status || s.outcome);
      if (st === 'hit') hitCount += 1;
      else if (st === 'partial') partialCount += 1;
      else if (st === 'miss') missCount += 1;
    });
    const verifiedCount = hitCount + partialCount + missCount;
    const accuracyPct = verifiedCount > 0 ? Math.round(((hitCount + partialCount * 0.5) / verifiedCount) * 100) : null;

    const activeLagnaHi = activeChart?.lagna?.signHi || RASHI_HI[getPlanetSignNum(activeChart?.lagna)] || '';
    const activeClientLabel = activeClient
      ? `${activeClient.displayName || activeClient.name || 'सक्रिय जातक'}${activeLagnaHi ? ` · ${activeLagnaHi} लग्न` : ''}`
      : (activeLagnaHi ? `सक्रिय कुंडली · ${activeLagnaHi} लग्न` : 'कोई सक्रिय जातक चयनित नहीं');

    const outcomeFilterPills = [
      { id: 'all', label: `सभी (${totalCount})` },
      { id: 'hit', label: `सटीक (${hitCount})` },
      { id: 'partial', label: `आंशिक (${partialCount})` },
      { id: 'miss', label: `असफल (${missCount})` },
      { id: 'pending', label: `लंबित (${totalCount - verifiedCount})` }
    ].map(p => {
      const act = outcomeFilter === p.id;
      return `<button type="button" data-casebook-filter-outcome="${esc(p.id)}" style="padding:5px 11px;border-radius:999px;font-size:12px;font-weight:${act ? '700' : '600'};border:1px solid ${act ? 'var(--kumkum, #7A1E1E)' : 'var(--border-sandal, #E4D7C1)'};background:${act ? 'var(--kumkum, #7A1E1E)' : 'var(--bg-subtle, #F3ECE0)'};color:${act ? '#FFFFFF' : 'var(--ink-primary, #2B211C)'}">${esc(p.label)}</button>`;
    }).join('');

    const lagnaOptions = ['all', ...RASHI_HI.slice(1)].map(r =>
      `<option value="${esc(r)}" ${lagnaFilter === r ? 'selected' : ''}>${r === 'all' ? 'सभी लग्न' : `${r} लग्न`}</option>`
    ).join('');

    const sessionCardsHtml = filteredSessions.length
      ? filteredSessions.map(s => {
        const sid = s.id || `session_${Math.random().toString(36).slice(2, 8)}`;
        const clientName = s.clientName || s.client_name || 'अज्ञात जातक';
        const sessionDate = s.sessionDate || s.createdAt || s.date || '—';
        const question = s.question || s.question_hi || '—';
        const finalFaladesh = s.finalFaladesh || s.final_faladesh || 'अंतिम फलादेश अभी दर्ज नहीं किया गया है।';
        const predictedWindow = s.predictedWindow || s.predicted_window || '';
        const sutras = Array.isArray(s.appliedSutras) ? s.appliedSutras : (Array.isArray(s.applied_sutras) ? s.applied_sutras : []);
        const vo = s.verifiedOutcome || s.verified_outcome || {};
        const outcomeStatus = normOutcome(vo.status || s.outcome);
        const oMeta = OUTCOME_META[outcomeStatus] || OUTCOME_META.pending;
        const actualDate = vo.actualDate || vo.actual_date || '';
        const verificationNotes = vo.notes || vo.verificationNotes || vo.verification_notes || '';
        const revisions = Array.isArray(s.revisionHistory) ? s.revisionHistory : (Array.isArray(s.revision_history) ? s.revision_history : []);
        const tags = Array.isArray(s.tags) ? s.tags : [];
        const chartSnap = s.chartSummary || {};

        return `
          <article class="surface-card" data-casebook-session="${esc(sid)}" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px">
            <!-- Session Header -->
            <header style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:1px solid var(--border-sandal, #E4D7C1);padding-bottom:10px">
              <div>
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
                  <strong style="font-size:15.5px;color:var(--kumkum, #7A1E1E)">${esc(clientName)}</strong>
                  <span style="font-size:12px;color:var(--ink-muted, #6E5D53)">📅 ${esc(String(sessionDate).slice(0, 10))}</span>
                  ${chartSnap.lagnaHi ? `<span style="font-size:11.5px;padding:2px 8px;border-radius:999px;background:var(--bg-subtle, #F3ECE0);border:1px solid var(--border-sandal, #E4D7C1)">${esc(chartSnap.lagnaHi)} लग्न${chartSnap.moonHi ? ` · ${esc(chartSnap.moonHi)} राशि` : ''}</span>` : ''}
                  ${chartSnap.activeDasha ? `<span style="font-size:11.5px;padding:2px 8px;border-radius:999px;background:rgba(196,139,40,0.12);color:#8A5B0B">दशा: ${esc(chartSnap.activeDasha)}</span>` : ''}
                </div>
                ${tags.length ? `
                  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">
                    ${tags.map(t => `<span style="font-size:11px;padding:2px 8px;border-radius:999px;background:var(--bg-parchment, #FAF6EE);border:1px solid var(--border-sandal, #E4D7C1);color:var(--ink-muted, #6E5D53)">#${esc(t)}</span>`).join('')}
                  </div>` : ''}
              </div>
              <span style="padding:4px 11px;border-radius:999px;font-size:12px;font-weight:700;background:${oMeta.bg};color:${oMeta.fg};border:1px solid ${oMeta.border}">
                ${esc(oMeta.label_hi)}
              </span>
            </header>

            <!-- 1. Per-Session Question -->
            <section style="background:var(--bg-parchment, #FAF6EE);border-radius:10px;padding:10px 13px;border:1px solid var(--border-sandal, #E4D7C1)">
              <div style="font-size:11.5px;font-weight:700;color:var(--kesari, #D96B16);margin-bottom:3px">1. सत्र का प्रश्न (Per-Session Question)</div>
              <p style="margin:0;font-size:13.5px;font-weight:600;color:var(--ink-primary, #2B211C)">${esc(question)}</p>
            </section>

            <!-- 2. Applied Sutras Snapshot & 3. Astrologer Final Faladesh -->
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px">
              <section style="border:1px solid var(--border-sandal, #E4D7C1);border-radius:10px;padding:11px 13px;background:#FFFDF9">
                <div style="font-size:11.5px;font-weight:700;color:var(--gold-2, #9C6A14);margin-bottom:6px">2. प्रयुक्त सूत्र स्नैपशॉट (${sutras.length})</div>
                ${sutras.length ? `
                  <ul style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:5px;font-size:12.5px;line-height:1.5">
                    ${sutras.map(st => `
                      <li>
                        <strong>${esc(st.source || st.book || 'सूत्र')}${st.id ? ` [${esc(st.id)}]` : ''}:</strong>
                        <span>${esc(st.text_hi || st.text || st.summary || '')}</span>
                      </li>`).join('')}
                  </ul>` : `<p style="margin:0;font-size:12.5px;color:var(--ink-muted)">इस सत्र में कोई प्रयुक्त सूत्र स्नैपशॉट संलग्न नहीं है।</p>`}
              </section>

              <section style="border:1px solid rgba(122,30,30,0.28);border-radius:10px;padding:11px 13px;background:rgba(122,30,30,0.03)">
                <div style="font-size:11.5px;font-weight:700;color:var(--kumkum, #7A1E1E);margin-bottom:5px">3. ज्योतिषी का अंतिम फलादेश (Astrologer Final Faladesh)</div>
                <p style="margin:0;font-size:13px;line-height:1.6;color:var(--ink-primary, #2B211C)">${esc(finalFaladesh)}</p>
                ${predictedWindow ? `<div style="margin-top:7px;font-size:12px;color:var(--ink-muted, #6E5D53)"><strong>अनुमानित समय-सीमा:</strong> ${esc(predictedWindow)}</div>` : ''}
              </section>
            </div>

            <!-- 4. Later Verified Outcome Form -->
            <form data-casebook-outcome-form="${esc(sid)}" style="border:1px solid var(--border-sandal, #E4D7C1);border-radius:10px;padding:12px 14px;background:var(--bg-subtle, #F3ECE0);display:flex;flex-direction:column;gap:9px">
              <div style="font-size:12px;font-weight:700;color:var(--kumkum, #7A1E1E)">4. बाद में सत्यापित परिणाम दर्ज करें (Verified Outcome)</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end">
                <label style="display:flex;flex-direction:column;gap:4px;font-size:12px">
                  <span>परिणाम स्थिति (Outcome)</span>
                  <select name="outcome" style="padding:7px 9px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:#FFFDF9">
                    <option value="" ${outcomeStatus === 'pending' ? 'selected' : ''}>— चुनें (लंबित) —</option>
                    <option value="hit" ${outcomeStatus === 'hit' ? 'selected' : ''}>सटीक (Hit)</option>
                    <option value="partial" ${outcomeStatus === 'partial' ? 'selected' : ''}>आंशिक (Partial)</option>
                    <option value="miss" ${outcomeStatus === 'miss' ? 'selected' : ''}>असफल (Miss)</option>
                  </select>
                </label>
                <label style="display:flex;flex-direction:column;gap:4px;font-size:12px">
                  <span>वास्तविक घटना तिथि (Actual Date)</span>
                  <input type="date" name="actualDate" value="${esc(String(actualDate).slice(0, 10))}" style="padding:6px 9px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:#FFFDF9">
                </label>
                <div style="display:flex;justify-content:flex-end">
                  <button type="submit" data-casebook-save-outcome="${esc(sid)}" class="button small" style="padding:7px 14px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--kumkum, #7A1E1E);color:#FFFFFF;font-weight:600;font-size:12.5px">
                    परिणाम सहेजें
                  </button>
                </div>
              </div>
              <label style="display:flex;flex-direction:column;gap:4px;font-size:12px">
                <span>सत्यापन टिप्पणी व सीख (Verification Notes)</span>
                <textarea name="verificationNotes" rows="2" placeholder="घटना वास्तव में कैसे और कब घटी, कौन-सा सूत्र सटीक रहा या कहाँ सुधार आवश्यक है…" style="width:100%;padding:7px 9px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:#FFFDF9;resize:vertical">${esc(verificationNotes)}</textarea>
              </label>
            </form>

            <!-- 5. Revision History Timeline -->
            <details ${revisions.length ? '' : ''} style="border:1px dashed var(--border-sandal, #E4D7C1);border-radius:10px;padding:9px 13px;background:#FFFDF9">
              <summary style="cursor:pointer;font-size:12px;font-weight:700;color:var(--ink-muted, #6E5D53)">
                5. संशोधन इतिहास टाइमलाइन (Revision History — ${revisions.length} प्रविष्टियाँ)
              </summary>
              ${revisions.length ? `
                <ol style="margin:9px 0 2px;padding-left:18px;border-left:2px solid var(--gold, #C48B28);list-style:none;display:flex;flex-direction:column;gap:8px">
                  ${revisions.map(rev => `
                    <li style="position:relative;padding-left:6px;font-size:12.5px">
                      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
                        <strong style="color:var(--kumkum, #7A1E1E)">${esc(rev.action || rev.type || 'संशोधन')}</strong>
                        <span style="font-size:11.5px;color:var(--ink-muted, #6E5D53)">${esc(rev.timestamp || rev.date || '—')}</span>
                        ${rev.author ? `<span style="font-size:11.5px;color:var(--ink-muted, #6E5D53)">· ${esc(rev.author)}</span>` : ''}
                      </div>
                      <div style="color:var(--ink-primary, #2B211C);margin-top:2px">${esc(rev.note || rev.summary || rev.diff || '')}</div>
                    </li>`).join('')}
                </ol>` : `<p style="margin:8px 0 2px;font-size:12px;color:var(--ink-muted)">अभी तक कोई संशोधन इतिहास दर्ज नहीं है।</p>`}
            </details>
          </article>`;
      }).join('')
      : `
        <div class="surface-card" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:28px;text-align:center">
          <div style="font-size:15px;font-weight:700;color:var(--kumkum, #7A1E1E);margin-bottom:6px">इस फ़िल्टर के अंतर्गत कोई केस-बुक सत्र नहीं मिला</div>
          <p style="margin:0 0 12px;font-size:13px;color:var(--ink-muted, #6E5D53)">नया परामर्श केस दर्ज करें या क्रॉस-चार्ट रिसर्च फ़िल्टर रीसेट करें।</p>
          <button type="button" data-casebook-new-session class="button small" style="padding:7px 14px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--kumkum, #7A1E1E);color:#FFFFFF;font-weight:600">
            + नया केस-बुक सत्र जोड़ें
          </button>
        </div>`;

    return `
      <section class="casebook-workspace" style="display:flex;flex-direction:column;gap:14px">
        <!-- Header & KPI Strip -->
        <div class="surface-card" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:15px 18px;display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
            <div>
              <div style="font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--kesari, #D96B16)">PERSONAL RESEARCH CASEBOOK · VERIFIED OUTCOMES</div>
              <h1 style="margin:2px 0 0;font-size:20px;color:var(--kumkum, #7A1E1E)">व्यक्तिगत ज्योतिष केस-बुक एवं फलादेश सत्यापन</h1>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <span style="font-size:12px;padding:5px 10px;border-radius:999px;background:var(--bg-subtle, #F3ECE0);border:1px solid var(--border-sandal, #E4D7C1)">${esc(activeClientLabel)}</span>
              <button type="button" data-casebook-new-session class="button small" style="padding:7px 13px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--kumkum, #7A1E1E);color:#FFFFFF;font-weight:600;font-size:12.5px">
                + नया सत्र दर्ज करें
              </button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-parchment, #FAF6EE);border:1px solid var(--border-sandal, #E4D7C1)">
              <div style="font-size:11px;color:var(--ink-muted)">कुल सत्र</div>
              <strong style="font-size:19px;color:var(--ink-primary)">${totalCount}</strong>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--shubh-bg, #EAF6EE);border:1px solid rgba(30,107,58,0.3)">
              <div style="font-size:11px;color:var(--shubh-fg)">सटीक (Hit)</div>
              <strong style="font-size:19px;color:var(--shubh-fg)">${hitCount}</strong>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:rgba(196,139,40,0.12);border:1px solid rgba(196,139,40,0.35)">
              <div style="font-size:11px;color:#8A5B0B">आंशिक (Partial)</div>
              <strong style="font-size:19px;color:#8A5B0B">${partialCount}</strong>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--varjit-bg, #FDECEC);border:1px solid rgba(158,28,28,0.3)">
              <div style="font-size:11px;color:var(--varjit-fg)">असफल (Miss)</div>
              <strong style="font-size:19px;color:var(--varjit-fg)">${missCount}</strong>
            </div>
            <div style="padding:10px 12px;border-radius:10px;background:var(--bg-subtle, #F3ECE0);border:1px solid var(--border-sandal, #E4D7C1)">
              <div style="font-size:11px;color:var(--ink-muted)">सत्यापित सटीकता</div>
              <strong style="font-size:19px;color:var(--kumkum)">${accuracyPct !== null ? `${accuracyPct}%` : '—'}</strong>
            </div>
          </div>
        </div>

        <!-- Cross-Chart Research Filter Bar -->
        <section aria-label="क्रॉस-चार्ट रिसर्च फ़िल्टर" class="surface-card" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:12px 16px;display:flex;flex-direction:column;gap:10px">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:9px">
            <input type="search" data-casebook-filter-q value="${esc(rf.query || '')}" placeholder="प्रश्न, फलादेश, सूत्र या जातक खोजें…" style="padding:7px 10px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-parchment, #FAF6EE);font-size:12.5px">
            <input type="text" data-casebook-filter-tag value="${esc(rf.tag || '')}" placeholder="योग / सूत्र / टैग फ़िल्टर (जैसे: गजकेसरी, विवाह)…" style="padding:7px 10px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-parchment, #FAF6EE);font-size:12.5px">
            <select data-casebook-filter-lagna style="padding:7px 10px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-parchment, #FAF6EE);font-size:12.5px">
              ${lagnaOptions}
            </select>
            <select data-casebook-filter-scope style="padding:7px 10px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-parchment, #FAF6EE);font-size:12.5px">
              <option value="all" ${clientScope !== 'active' ? 'selected' : ''}>क्रॉस-चार्ट (सभी कुंडलियाँ)</option>
              <option value="active" ${clientScope === 'active' ? 'selected' : ''}>केवल सक्रिय जातक</option>
            </select>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${outcomeFilterPills}
            </div>
            <button type="button" data-casebook-filter-reset style="padding:5px 10px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:transparent;font-size:12px;color:var(--ink-muted)">फ़िल्टर रीसेट करें</button>
          </div>
        </section>

        <!-- Session Cards List -->
        <div style="display:flex;flex-direction:column;gap:12px">
          ${sessionCardsHtml}
        </div>
      </section>`;
  }

  const api = {
    renderShabdKoshView,
    renderCasebookView,
    inspectTermOnActiveChart
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global && typeof global === 'object') {
    global.ShabdKoshCasebookViews = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
