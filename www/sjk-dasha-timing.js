'use strict';
/**
 * Shreeji Jyotish Kendra — Ultimate Release
 * Subagent 5: Dasha, Gochar & Timing Engine (Browser + Node UMD Module)
 *
 * Exposes `window.SjkDashaTiming` in browser and `module.exports` in CommonJS/Node.
 * Primary API:
 *   1. buildDashaTimeline(chart, { fromDate, toDate } = {})
 *   2. analyzeGocharTransits(chart, gocharData)
 *   3. evaluateDashaGocharSynthesis(chart, gocharData, targetHouses = [])
 *
 * Strictly zero-dependency, pure Parashari logic.
 * NEVER fabricates precise event dates — provides period classifications
 * ('Supportive' | 'Challenging' | 'Mixed' | 'Uncertain') with clear Hindi reasoning.
 */
(function attachSjkDashaTiming(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkDashaTiming = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createSjkDashaTiming() {

  const SOLAR_YEAR_DAYS = 365.2425;
  const MS_PER_DAY = 86400000;

  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = {
    Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17
  };

  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const MAJOR_TRANSIT_PLANETS = ['Sa', 'Ju', 'Ra', 'Ke'];

  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const SIGN_LORDS = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };

  const PLANET_META = {
    Su: { code: 'Su', nameEn: 'Sun',     nameHi: 'सूर्य', shortHi: 'सू', natural: 'malefic' },
    Mo: { code: 'Mo', nameEn: 'Moon',    nameHi: 'चन्द्र', shortHi: 'चं', natural: 'benefic' },
    Ma: { code: 'Ma', nameEn: 'Mars',    nameHi: 'मंगल', shortHi: 'मं', natural: 'malefic' },
    Me: { code: 'Me', nameEn: 'Mercury', nameHi: 'बुध',  shortHi: 'बु', natural: 'benefic' },
    Ju: { code: 'Ju', nameEn: 'Jupiter', nameHi: 'गुरु', shortHi: 'गु', natural: 'benefic' },
    Ve: { code: 'Ve', nameEn: 'Venus',   nameHi: 'शुक्र', shortHi: 'शु', natural: 'benefic' },
    Sa: { code: 'Sa', nameEn: 'Saturn',  nameHi: 'शनि',  shortHi: 'श',  natural: 'malefic' },
    Ra: { code: 'Ra', nameEn: 'Rahu',    nameHi: 'राहु', shortHi: 'रा', natural: 'malefic' },
    Ke: { code: 'Ke', nameEn: 'Ketu',    nameHi: 'केतु', shortHi: 'के', natural: 'malefic' }
  };

  const PLANET_HI_TO_CODE = {};
  for (const code of PLANET_CODES_9) {
    PLANET_HI_TO_CODE[PLANET_META[code].nameHi] = code;
    PLANET_HI_TO_CODE[PLANET_META[code].nameEn.toLowerCase()] = code;
    PLANET_HI_TO_CODE[code.toLowerCase()] = code;
  }
  // Alternate Hindi spellings
  PLANET_HI_TO_CODE['चंद्र'] = 'Mo';
  PLANET_HI_TO_CODE['चंद्रमा'] = 'Mo';
  PLANET_HI_TO_CODE['चन्द्रमा'] = 'Mo';
  PLANET_HI_TO_CODE['बृहस्पति'] = 'Ju';

  const NAKSHATRA_LORDS = [
    'Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me',
    'Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me',
    'Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'
  ];

  // Parashari full aspects (house offsets from occupied house)
  const DRISHTI_OFFSETS = {
    Su: [7],
    Mo: [7],
    Me: [7],
    Ve: [7],
    Ma: [4, 7, 8],
    Ju: [5, 7, 9],
    Sa: [3, 7, 10],
    Ra: [5, 7, 9],
    Ke: [5, 7, 9]
  };

  // Dignity rules
  const DIGNITY_RULES = {
    Su: { ex: 1,  deb: 7,  mt: [5, 0, 20],  own: [5] },
    Mo: { ex: 2,  deb: 8,  mt: [2, 3, 30],  own: [4] },
    Ma: { ex: 10, deb: 4,  mt: [1, 0, 12],  own: [1, 8] },
    Me: { ex: 6,  deb: 12, mt: [6, 15, 20], own: [3, 6] },
    Ju: { ex: 4,  deb: 10, mt: [9, 0, 10],  own: [9, 12] },
    Ve: { ex: 12, deb: 6,  mt: [7, 0, 15],  own: [2, 7] },
    Sa: { ex: 7,  deb: 1,  mt: [11, 0, 20], own: [10, 11] },
    Ra: { ex: 2,  deb: 8,  mt: null,        own: [11] },
    Ke: { ex: 8,  deb: 2,  mt: null,        own: [8] }
  };

  const DIGNITY_HI = {
    exalted: 'उच्च',
    mooltrikona: 'मूलत्रिकोण',
    own: 'स्वगृही',
    great_friend: 'अधिमित्र',
    friend: 'मित्र',
    neutral: 'सम',
    enemy: 'शत्रु',
    great_enemy: 'अधिशत्रु',
    debilitated: 'नीच'
  };

  // Natural friendships (Naisargika Maitri)
  const NAT_FRIENDS = {
    Su: { F: ['Mo', 'Ma', 'Ju'], E: ['Ve', 'Sa'],       N: ['Me'] },
    Mo: { F: ['Su', 'Me'],       E: [],                 N: ['Ma', 'Ju', 'Ve', 'Sa'] },
    Ma: { F: ['Su', 'Mo', 'Ju'], E: ['Me'],             N: ['Ve', 'Sa'] },
    Me: { F: ['Su', 'Ve'],       E: ['Mo'],             N: ['Ma', 'Ju', 'Sa'] },
    Ju: { F: ['Su', 'Mo', 'Ma'], E: ['Me', 'Ve'],       N: ['Sa'] },
    Ve: { F: ['Me', 'Sa'],       E: ['Su', 'Mo'],       N: ['Ma', 'Ju'] },
    Sa: { F: ['Me', 'Ve'],       E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
    Ra: { F: ['Ve', 'Sa', 'Me'], E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
    Ke: { F: ['Ma', 'Ju', 'Su'], E: ['Mo', 'Ve'],       N: ['Me', 'Sa'] }
  };

  // Classical favorable Gochar houses from Natal Moon (Phaladeepika Ch. 26)
  const GOCHAR_FAVORABLE_FROM_MOON = {
    Sa: [3, 6, 11],
    Ju: [2, 5, 7, 9, 11],
    Ra: [3, 6, 11],
    Ke: [3, 6, 11]
  };

  const HOUSE_DOMAIN_HI = {
    1:  'व्यक्तित्व, स्वास्थ्य एवं नई शुरुआत',
    2:  'धन, कुटुम्ब एवं वाणी',
    3:  'पराक्रम, साहस, प्रयास एवं लघु यात्रा',
    4:  'सुख, माता, भूमि-भवन एवं वाहन',
    5:  'संतान, शिक्षा, बुद्धि एवं सृजन',
    6:  'प्रतियोगिता, सेवा, ऋण एवं स्वास्थ्य सुधार',
    7:  'विवाह, साझेदारी एवं जनसम्पर्क',
    8:  'परिवर्तन, शोध, आकस्मिक घटना एवं दीर्घायु',
    9:  'भाग्य, धर्म, उच्च शिक्षा एवं दीर्घ यात्रा',
    10: 'करियर, कर्म, पद-प्रतिष्ठा एवं अधिकार',
    11: 'आय, लाभ, इच्छापूर्ति एवं सामाजिक नेटवर्क',
    12: 'व्यय, विदेश, मोक्ष एवं एकांत'
  };

  const KENDRA_HOUSES = new Set([1, 4, 7, 10]);
  const TRIKONA_HOUSES = new Set([1, 5, 9]);
  const DUSTHANA_HOUSES = new Set([6, 8, 12]);

  // ---------------- Utility Helpers ----------------

  function norm360(deg) {
    return ((Number(deg) % 360) + 360) % 360;
  }

  function angularDiff(a, b) {
    let d = Math.abs(norm360(a) - norm360(b));
    if (d > 180) d = 360 - d;
    return d;
  }

  function relHouse(fromSign, toSign) {
    const f = Number(fromSign);
    const t = Number(toSign);
    if (!Number.isFinite(f) || !Number.isFinite(t)) return null;
    return ((t - f + 12) % 12) + 1;
  }

  function getInfluencedHouses(occupiedHouse, planetCode) {
    const h = Number(occupiedHouse);
    if (!Number.isFinite(h) || h < 1 || h > 12) return [];
    const set = new Set([h]);
    const offsets = DRISHTI_OFFSETS[planetCode] || [7];
    for (const off of offsets) {
      set.add(((h - 1 + (off - 1)) % 12) + 1);
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  function getAspectedHousesOnly(occupiedHouse, planetCode) {
    const h = Number(occupiedHouse);
    if (!Number.isFinite(h) || h < 1 || h > 12) return [];
    const offsets = DRISHTI_OFFSETS[planetCode] || [7];
    return offsets.map(off => ((h - 1 + (off - 1)) % 12) + 1).sort((a, b) => a - b);
  }

  function parseDateMs(val) {
    if (val === null || val === undefined || val === '') return NaN;
    if (val instanceof Date) return val.getTime();
    if (typeof val === 'number') return Number.isFinite(val) ? val : NaN;
    const s = String(val).trim();
    if (!s) return NaN;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
      return Date.parse(`${s}T00:00:00.000Z`);
    }
    return Date.parse(s);
  }

  function toIsoDate(ms) {
    if (!Number.isFinite(ms)) return null;
    return new Date(ms).toISOString().slice(0, 10);
  }

  function normalizePlanetCode(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    if (PLANET_META[s]) return s;
    const lower = s.toLowerCase();
    return PLANET_HI_TO_CODE[s] || PLANET_HI_TO_CODE[lower] || null;
  }

  function getRuledHouses(lagnaSignNum, planetCode) {
    const asc = Number(lagnaSignNum);
    if (!Number.isFinite(asc) || asc < 1 || asc > 12) return [];
    if (planetCode === 'Ra' || planetCode === 'Ke') return [];
    const owned = [];
    for (let h = 1; h <= 12; h++) {
      const s = ((asc - 1 + (h - 1)) % 12) + 1;
      if (SIGN_LORDS[s] === planetCode) owned.push(h);
    }
    return owned;
  }

  function getNatMaitriScore(p1, p2) {
    if (!p1 || !p2 || p1 === p2) return 0;
    const cfg = NAT_FRIENDS[p1];
    if (!cfg) return 0;
    if (cfg.F.includes(p2)) return 1;
    if (cfg.E.includes(p2)) return -1;
    return 0;
  }

  function getTempMaitriScore(sign1, sign2) {
    const diff = relHouse(sign1, sign2);
    if (!diff) return 0;
    return [2, 3, 4, 10, 11, 12].includes(diff) ? 1 : -1;
  }

  function getPanchadhaMaitriHi(p1, p2, sign1, sign2) {
    if (p1 === p2) return 'स्वयं ग्रह';
    const nat = getNatMaitriScore(p1, p2);
    const temp = (sign1 && sign2) ? getTempMaitriScore(sign1, sign2) : 0;
    const total = nat + temp;
    if (total >= 2) return 'अतिमित्र';
    if (total === 1) return 'मित्र';
    if (total === 0) return 'सम';
    if (total === -1) return 'शत्रु';
    return 'अतिशत्रु';
  }

  function resolveDignity(planetCode, pData, allPlanets) {
    if (pData?.dignity?.labelHi) {
      return {
        code: pData.dignity.code || 'neutral',
        labelHi: pData.dignity.labelHi
      };
    }
    if (typeof pData?.dignity === 'string' && DIGNITY_HI[pData.dignity]) {
      return { code: pData.dignity, labelHi: DIGNITY_HI[pData.dignity] };
    }
    const signNum = Number(pData?.signNum);
    if (!Number.isFinite(signNum) || signNum < 1 || signNum > 12) {
      return { code: 'neutral', labelHi: 'सम' };
    }
    const deg = Number(pData?.signDegree ?? pData?.degInSign ?? 0);
    const rule = DIGNITY_RULES[planetCode];
    if (rule) {
      if (signNum === rule.ex && !(planetCode === 'Mo' && deg >= 3)) {
        return { code: 'exalted', labelHi: DIGNITY_HI.exalted };
      }
      if (rule.mt && signNum === rule.mt[0] && deg >= rule.mt[1] && deg < rule.mt[2]) {
        return { code: 'mooltrikona', labelHi: DIGNITY_HI.mooltrikona };
      }
      if ((rule.own || []).includes(signNum)) {
        return { code: 'own', labelHi: DIGNITY_HI.own };
      }
      if (signNum === rule.deb) {
        return { code: 'debilitated', labelHi: DIGNITY_HI.debilitated };
      }
    }
    const dispositor = SIGN_LORDS[signNum];
    if (dispositor && dispositor !== planetCode) {
      const nat = getNatMaitriScore(planetCode, dispositor);
      const dispSign = allPlanets?.[dispositor]?.signNum;
      const temp = dispSign ? getTempMaitriScore(signNum, dispSign) : 0;
      const total = nat + temp;
      if (total >= 2) return { code: 'great_friend', labelHi: DIGNITY_HI.great_friend };
      if (total === 1) return { code: 'friend', labelHi: DIGNITY_HI.friend };
      if (total === 0) return { code: 'neutral', labelHi: DIGNITY_HI.neutral };
      if (total === -1) return { code: 'enemy', labelHi: DIGNITY_HI.enemy };
      return { code: 'great_enemy', labelHi: DIGNITY_HI.great_enemy };
    }
    return { code: 'neutral', labelHi: DIGNITY_HI.neutral };
  }

  function extractChartYogas(chart) {
    if (!chart || !chart.yogas) return [];
    const list = Array.isArray(chart.yogas)
      ? chart.yogas
      : (Array.isArray(chart.yogas.yogas) ? chart.yogas.yogas : []);
    return list.map(y => {
      const rawPlanets = Array.isArray(y.planets) ? y.planets : [];
      const planetCodes = [];
      for (const rp of rawPlanets) {
        const c = normalizePlanetCode(rp);
        if (c && !planetCodes.includes(c)) planetCodes.push(c);
      }
      return {
        nameHi: y.nameHi || y.name || 'योग',
        category: y.category || '',
        type: y.type || 'shubh',
        planetCodes,
        planetsHi: rawPlanets,
        descriptionHi: y.descriptionHi || y.description || ''
      };
    });
  }

  function getConnectedYogas(allYogas, planetCodes) {
    const codeSet = new Set((planetCodes || []).filter(Boolean));
    if (codeSet.size === 0 || !Array.isArray(allYogas)) return [];
    return allYogas.filter(y => y.planetCodes.some(c => codeSet.has(c)));
  }

  function getJointYogas(allYogas, codeA, codeB) {
    if (!codeA || !codeB || codeA === codeB || !Array.isArray(allYogas)) return [];
    return allYogas.filter(y => y.planetCodes.includes(codeA) && y.planetCodes.includes(codeB));
  }

  function buildPlanetNatalProfile(chart, planetCode, allYogas) {
    const meta = PLANET_META[planetCode] || { code: planetCode, nameHi: planetCode, shortHi: planetCode };
    const lagnaSign = Number(chart?.lagna?.signNum) || null;
    const p = chart?.planets?.[planetCode] || null;
    if (!p) {
      return {
        planetCode,
        nameHi: meta.nameHi,
        shortHi: meta.shortHi,
        signNum: null,
        signHi: 'अनुपलब्ध',
        house: null,
        dignity: { code: 'neutral', labelHi: 'अज्ञात' },
        ownedHouses: getRuledHouses(lagnaSign, planetCode),
        functionalRoleHi: 'डेटा अनुपलब्ध',
        strength: { level: 'Moderate', labelHi: 'अज्ञात', score: 50, shadbalaRatio: null, shadbalaRupas: null, retrograde: false, combust: false, vargottama: false },
        connectedYogas: getConnectedYogas(allYogas, [planetCode])
      };
    }

    const signNum = Number(p.signNum) || null;
    const signHi = p.signHi || (signNum ? SIGN_NAMES_HI[signNum] : '—');
    const house = Number(p.houseNumber) || (lagnaSign && signNum ? relHouse(lagnaSign, signNum) : null);
    const dignity = resolveDignity(planetCode, p, chart.planets);
    const ownedHouses = getRuledHouses(lagnaSign, planetCode);

    // Functional role from Natal Lagna
    let functionalRoleHi = 'सामान्य भाव स्वामी';
    if (planetCode === 'Ra' || planetCode === 'Ke') {
      const disp = signNum ? SIGN_LORDS[signNum] : null;
      functionalRoleHi = disp
        ? `छाया ग्रह (राशिपति ${PLANET_META[disp]?.nameHi || disp} एवं भाव ${house || '—'} का फलदाता)`
        : 'छाया ग्रह';
    } else {
      const ownsKendra = ownedHouses.some(h => KENDRA_HOUSES.has(h));
      const ownsTrikona = ownedHouses.some(h => TRIKONA_HOUSES.has(h));
      const ownsLagna = ownedHouses.includes(1);
      const ownsDusthana = ownedHouses.some(h => DUSTHANA_HOUSES.has(h));
      const ownsOnlyDusthana = ownedHouses.length > 0 && ownedHouses.every(h => DUSTHANA_HOUSES.has(h));
      const ownsMaraka = ownedHouses.includes(2) || ownedHouses.includes(7);

      if (ownsLagna) functionalRoleHi = 'लग्नेश (अत्यंत शुभ)';
      else if (ownsKendra && ownsTrikona) functionalRoleHi = 'योगकारक (केन्द्र + त्रिकोण स्वामी)';
      else if (ownsTrikona && !ownsDusthana) functionalRoleHi = 'त्रिकोणेश (शुभ)';
      else if (ownsTrikona && ownsDusthana) functionalRoleHi = 'त्रिकोण + दुःस्थान स्वामी (मिश्रित शुभ)';
      else if (ownsKendra && !ownsDusthana) functionalRoleHi = 'केन्द्रेश';
      else if (ownsOnlyDusthana) functionalRoleHi = 'दुःस्थान स्वामी (6/8/12)';
      else if (ownsMaraka && ownsDusthana) functionalRoleHi = 'मारक / दुःस्थान स्वामी';
      else if (ownsMaraka) functionalRoleHi = 'मारक / धन-साझेदारी स्वामी';
      else if (ownedHouses.includes(11)) functionalRoleHi = 'लाभेश (त्रिषडाय)';
      else if (ownedHouses.includes(3)) functionalRoleHi = 'पराक्रमेश (त्रिषडाय)';
    }

    // Strength synthesis (dignity + shadbala + vargottama + house + combustion)
    const sb = chart?.shadbala?.[planetCode] || null;
    const shadbalaRatio = sb && Number.isFinite(Number(sb.ratio)) ? Number(sb.ratio) : null;
    const shadbalaRupas = sb && Number.isFinite(Number(sb.totalRupas)) ? Number(sb.totalRupas) : null;
    const d9Sign = chart?.vargas?.D9?.planets?.[planetCode]?.signNum;
    const vargottama = Boolean(signNum && Number.isFinite(Number(d9Sign)) && Number(d9Sign) === signNum);
    const retrograde = Boolean(p.retrograde);
    const combust = Boolean(p.combust);

    let score = 50;
    const digScores = {
      exalted: 24, mooltrikona: 20, own: 18, great_friend: 12,
      friend: 7, neutral: 0, enemy: -8, great_enemy: -14, debilitated: -22
    };
    score += (digScores[dignity.code] ?? 0);
    if (house && (KENDRA_HOUSES.has(house) || TRIKONA_HOUSES.has(house) || house === 11)) score += 8;
    else if (house && DUSTHANA_HOUSES.has(house)) score -= 10;

    if (shadbalaRatio !== null) {
      if (shadbalaRatio >= 1.2) score += 12;
      else if (shadbalaRatio >= 1.0) score += 6;
      else if (shadbalaRatio < 0.85) score -= 10;
    }
    if (vargottama) score += 8;
    if (combust) score -= 12;
    if (retrograde && planetCode !== 'Ra' && planetCode !== 'Ke') score += 4; // Chesta Bala boost

    score = Math.max(5, Math.min(100, Math.round(score)));
    let level = 'Moderate';
    let labelHi = 'मध्यम बली';
    if (score >= 68) { level = 'Strong'; labelHi = 'प्रबल (सशक्त)'; }
    else if (score <= 38) { level = 'Weak'; labelHi = 'कमज़ोर / पीड़ित'; }

    return {
      planetCode,
      nameHi: meta.nameHi,
      shortHi: p.shortHi || meta.shortHi,
      signNum,
      signHi,
      house,
      dignity,
      ownedHouses,
      functionalRoleHi,
      strength: {
        level,
        labelHi,
        score,
        shadbalaRatio,
        shadbalaRupas,
        retrograde,
        combust,
        vargottama
      },
      connectedYogas: getConnectedYogas(allYogas, [planetCode])
    };
  }

  /**
   * Mutual angular & friendship relationship between two Dasha lords in the natal chart.
   */
  function classifyMutualRelation(chart, lordA, lordB) {
    if (!lordA || !lordB) {
      return {
        lordA, lordB, houseDistance: null,
        category: 'Unknown', axis: null, labelHi: 'अज्ञात सम्बन्ध',
        maitriHi: 'अज्ञात', polarity: 'Mixed'
      };
    }
    const pA = chart?.planets?.[lordA];
    const pB = chart?.planets?.[lordB];
    const signA = Number(pA?.signNum);
    const signB = Number(pB?.signNum);

    if (lordA === lordB) {
      return {
        lordA, lordB, houseDistance: 1,
        category: 'Swa-Bhukti', axis: '1/1',
        labelHi: 'स्व-अंतर / समान स्वामी (1/1)',
        maitriHi: 'स्वयं ग्रह',
        polarity: 'Supportive'
      };
    }

    if (!Number.isFinite(signA) || !Number.isFinite(signB)) {
      return {
        lordA, lordB, houseDistance: null,
        category: 'Unknown', axis: null, labelHi: 'राशि अनुपलब्ध',
        maitriHi: 'अज्ञात', polarity: 'Mixed'
      };
    }

    const dist = relHouse(signA, signB);
    const maitriHi = getPanchadhaMaitriHi(lordA, lordB, signA, signB);
    const isFriendly = maitriHi === 'अतिमित्र' || maitriHi === 'मित्र';
    const isEnemy = maitriHi === 'शत्रु' || maitriHi === 'अतिशत्रु';

    let category = 'Upachaya';
    let axis = '3/11';
    let labelHi = 'त्रिषडाय / लाभ-पराक्रम सम्बन्ध (3/11) — प्रयास से सफलता';
    let polarity = 'Supportive';

    if (dist === 1 || dist === 4 || dist === 7 || dist === 10) {
      category = 'Kendra';
      axis = dist === 1 ? '1/1' : (dist === 7 ? '1/7' : '4/10');
      labelHi = dist === 1
        ? 'केन्द्र / युति सम्बन्ध (1/1) — प्रबल संयुक्त फल'
        : `केन्द्र सम्बन्ध (${axis}) — सक्रिय एवं परिणामदायी`;
      polarity = isEnemy ? 'Mixed' : 'Supportive';
    } else if (dist === 5 || dist === 9) {
      category = 'Trikona';
      axis = '5/9';
      labelHi = 'त्रिकोण सम्बन्ध (5/9) — अत्यंत शुभ एवं सहायक';
      polarity = 'Supportive';
    } else if (dist === 6 || dist === 8) {
      category = 'Shadashtaka';
      axis = '6/8';
      labelHi = 'षडाष्टक सम्बन्ध (6/8) — संघर्ष, तनाव या अचानक बदलाव';
      polarity = isFriendly ? 'Mixed' : 'Challenging';
    } else if (dist === 2 || dist === 12) {
      category = 'Dwirdwadasha';
      axis = '2/12';
      labelHi = 'द्विर्द्वादश सम्बन्ध (2/12) — व्यय, असंतुलन या अस्थिरता';
      polarity = isFriendly ? 'Mixed' : 'Challenging';
    } else {
      // 3 or 11
      category = 'Upachaya';
      axis = '3/11';
      labelHi = 'त्रिषडाय सम्बन्ध (3/11) — निरंतर प्रयास से प्रगति';
      polarity = isEnemy ? 'Mixed' : 'Supportive';
    }

    return {
      lordA,
      lordB,
      houseDistance: dist,
      category,
      axis,
      labelHi,
      maitriHi,
      polarity
    };
  }

  function resolveBirthMs(chart) {
    if (chart?.meta?.utcIso) {
      const t = Date.parse(chart.meta.utcIso);
      if (Number.isFinite(t)) return t;
    }
    const existingMds = chart?.vimshottari?.mahadashas || chart?.dasha?.mahadashas || chart?.dashas?.mahadashas;
    if (Array.isArray(existingMds) && existingMds[0]) {
      const t = parseDateMs(existingMds[0].startUtc || existingMds[0].startDate || existingMds[0].start);
      if (Number.isFinite(t)) return t;
    }
    if (chart?.meta?.birthDate) {
      const t = parseDateMs(chart.meta.birthDate);
      if (Number.isFinite(t)) return t;
    }
    return NaN;
  }

  /**
   * Fallback Vimshottari computation if chart does not already contain mahadashas.
   */
  function computeFallbackVimshottari(chart) {
    const moon = chart?.planets?.Mo;
    const birthMs = resolveBirthMs(chart);
    if (!moon || !Number.isFinite(birthMs)) return null;

    const rawLon = Number.isFinite(moon.longitudeDeg)
      ? moon.longitudeDeg
      : ((Number(moon.signNum || 1) - 1) * 30 + Number(moon.signDegree ?? moon.degInSign ?? 0));
    const lon = norm360(rawLon);
    const nakSpan = 360 / 27;
    const nakIdx = Math.min(26, Math.floor(lon / nakSpan));
    const elapsedFraction = Number.isFinite(moon.elapsedFraction)
      ? moon.elapsedFraction
      : ((lon - nakIdx * nakSpan) / nakSpan);

    const startLord = moon.nakshatraLord || NAKSHATRA_LORDS[nakIdx];
    const startIdx = VIMSHOTTARI_ORDER.indexOf(startLord);
    if (startIdx < 0) return null;

    const firstYears = VIMSHOTTARI_YEARS[startLord];
    const elapsedYears = firstYears * elapsedFraction;
    let cursorMs = birthMs - elapsedYears * SOLAR_YEAR_DAYS * MS_PER_DAY;

    const mahadashas = [];
    for (let i = 0; i < 9; i++) {
      const mdLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const mdYears = VIMSHOTTARI_YEARS[mdLord];
      const mdDurationMs = mdYears * SOLAR_YEAR_DAYS * MS_PER_DAY;
      const mdStartMs = cursorMs;
      const mdEndMs = mdStartMs + mdDurationMs;

      const antardashas = [];
      let adCursorMs = mdStartMs;
      const adStartIdx = VIMSHOTTARI_ORDER.indexOf(mdLord);
      for (let j = 0; j < 9; j++) {
        const adLord = VIMSHOTTARI_ORDER[(adStartIdx + j) % 9];
        const adYears = (mdYears * VIMSHOTTARI_YEARS[adLord]) / 120;
        const adDurationMs = adYears * SOLAR_YEAR_DAYS * MS_PER_DAY;
        const adStartMs = adCursorMs;
        const adEndMs = adStartMs + adDurationMs;
        if (adEndMs > birthMs) {
          antardashas.push({
            lordCode: adLord,
            lordHi: PLANET_META[adLord].nameHi,
            lordShortHi: PLANET_META[adLord].shortHi,
            startUtc: new Date(Math.max(adStartMs, birthMs)).toISOString(),
            rawStartUtc: new Date(adStartMs).toISOString(),
            endUtc: new Date(adEndMs).toISOString(),
            durationYears: adYears
          });
        }
        adCursorMs = adEndMs;
      }

      mahadashas.push({
        sequenceNo: i + 1,
        lordCode: mdLord,
        lordHi: PLANET_META[mdLord].nameHi,
        lordShortHi: PLANET_META[mdLord].shortHi,
        startUtc: new Date(Math.max(mdStartMs, birthMs)).toISOString(),
        rawStartUtc: new Date(mdStartMs).toISOString(),
        endUtc: new Date(mdEndMs).toISOString(),
        durationYears: mdYears,
        antardashas
      });
      cursorMs = mdEndMs;
    }

    return { system: 'vimshottari', balanceAtBirthYears: firstYears - elapsedYears, mahadashas };
  }

  /**
   * Compute Pratyantardasha (PD) periods inside an Antardasha.
   */
  function buildPratyantardashas(ad, mdLord, adLord, birthMs) {
    if (Array.isArray(ad.pratyantardashas) && ad.pratyantardashas.length > 0) {
      return ad.pratyantardashas.map(pd => {
        const pdCode = normalizePlanetCode(pd.lordCode || pd.lord);
        const stMs = parseDateMs(pd.startUtc || pd.startDate || pd.start);
        const enMs = parseDateMs(pd.endUtc || pd.endDate || pd.end);
        const durDays = Number.isFinite(stMs) && Number.isFinite(enMs) ? (enMs - stMs) / MS_PER_DAY : null;
        return {
          lordCode: pdCode,
          lordHi: pd.lordHi || PLANET_META[pdCode]?.nameHi || pdCode,
          lordShortHi: pd.lordShortHi || PLANET_META[pdCode]?.shortHi || pdCode,
          startMs: stMs,
          endMs: enMs,
          startUtc: Number.isFinite(stMs) ? new Date(stMs).toISOString() : null,
          endUtc: Number.isFinite(enMs) ? new Date(enMs).toISOString() : null,
          startDate: toIsoDate(stMs),
          endDate: toIsoDate(enMs),
          durationDays: durDays !== null ? Math.round(durDays * 10) / 10 : null
        };
      });
    }

    const rawStartMs = parseDateMs(ad.rawStartUtc || ad.startUtc || ad.startDate || ad.start);
    const endMs = parseDateMs(ad.endUtc || ad.endDate || ad.end);
    const clipStartMs = Number.isFinite(birthMs) ? birthMs : parseDateMs(ad.startUtc || ad.startDate || ad.start);
    const adStartIdx = VIMSHOTTARI_ORDER.indexOf(adLord);

    if (!Number.isFinite(rawStartMs) || !Number.isFinite(endMs) || adStartIdx < 0) return [];

    // Use theoretical full AD duration if available, else (endMs - rawStartMs)
    const theoreticalAdMs = (Number.isFinite(ad.durationYears) && ad.durationYears > 0)
      ? ad.durationYears * SOLAR_YEAR_DAYS * MS_PER_DAY
      : (endMs - rawStartMs);

    const pds = [];
    let pdCursorMs = rawStartMs;
    for (let k = 0; k < 9; k++) {
      const pdLord = VIMSHOTTARI_ORDER[(adStartIdx + k) % 9];
      const pdDurationMs = (theoreticalAdMs * VIMSHOTTARI_YEARS[pdLord]) / 120;
      const pdStartMs = pdCursorMs;
      const pdEndMs = (k === 8) ? endMs : (pdStartMs + pdDurationMs);

      if (!Number.isFinite(clipStartMs) || pdEndMs > clipStartMs) {
        const effStart = Number.isFinite(clipStartMs) ? Math.max(pdStartMs, clipStartMs) : pdStartMs;
        const durDays = (pdEndMs - effStart) / MS_PER_DAY;
        pds.push({
          lordCode: pdLord,
          lordHi: PLANET_META[pdLord].nameHi,
          lordShortHi: PLANET_META[pdLord].shortHi,
          startMs: effStart,
          endMs: pdEndMs,
          startUtc: new Date(effStart).toISOString(),
          endUtc: new Date(pdEndMs).toISOString(),
          startDate: toIsoDate(effStart),
          endDate: toIsoDate(pdEndMs),
          durationDays: Math.round(durDays * 10) / 10
        });
      }
      pdCursorMs = pdEndMs;
    }
    return pds;
  }

  // =========================================================================
  // 1. buildDashaTimeline(chart, { fromDate, toDate } = {})
  // =========================================================================
  function buildDashaTimeline(chart, options = {}) {
    const opts = options && typeof options === 'object' ? options : {};
    const fromMs = parseDateMs(opts.fromDate);
    const toMs = parseDateMs(opts.toDate);
    const asOfMs = Number.isFinite(parseDateMs(opts.asOfDate)) ? parseDateMs(opts.asOfDate) : Date.now();

    if (!chart || typeof chart !== 'object') {
      return {
        available: false,
        system: 'vimshottari',
        reasonHi: 'कुंडली डेटा उपलब्ध नहीं है।',
        mahadashas: [],
        currentActive: null
      };
    }

    const dashaRoot = chart.vimshottari || chart.dasha || chart.dashas || computeFallbackVimshottari(chart);
    const rawMds = Array.isArray(dashaRoot?.mahadashas) ? dashaRoot.mahadashas : [];
    if (rawMds.length === 0) {
      return {
        available: false,
        system: 'vimshottari',
        reasonHi: 'विंशोत्तरी दशा डेटा उपलब्ध नहीं है।',
        mahadashas: [],
        currentActive: null
      };
    }

    const birthMs = resolveBirthMs(chart);
    const allYogas = extractChartYogas(chart);

    // Cache natal profiles for all 9 planets
    const profileCache = {};
    for (const code of PLANET_CODES_9) {
      profileCache[code] = buildPlanetNatalProfile(chart, code, allYogas);
    }

    const overlapsRange = (stMs, enMs) => {
      if (!Number.isFinite(stMs) || !Number.isFinite(enMs)) return true;
      if (Number.isFinite(fromMs) && enMs <= fromMs) return false;
      if (Number.isFinite(toMs) && stMs >= toMs) return false;
      return true;
    };

    const mahadashas = [];
    let currentActive = null;

    for (let i = 0; i < rawMds.length; i++) {
      const md = rawMds[i];
      const mdCode = normalizePlanetCode(md.lordCode || md.lord);
      const mdStartMs = parseDateMs(md.startUtc || md.startDate || md.start);
      const mdEndMs = parseDateMs(md.endUtc || md.endDate || md.end);

      const mdActiveNow = Number.isFinite(mdStartMs) && Number.isFinite(mdEndMs) && mdStartMs <= asOfMs && asOfMs < mdEndMs;

      // Ensure AD list exists (compute if missing)
      let rawAds = Array.isArray(md.antardashas) ? md.antardashas : [];
      if (rawAds.length === 0 && mdCode && Number.isFinite(mdStartMs) && Number.isFinite(mdEndMs)) {
        const mdRawStartMs = parseDateMs(md.rawStartUtc) || mdStartMs;
        const mdYears = Number(md.durationYears || md.years || VIMSHOTTARI_YEARS[mdCode] || 0);
        const adStartIdx = VIMSHOTTARI_ORDER.indexOf(mdCode);
        if (adStartIdx >= 0 && mdYears > 0) {
          let adCursor = mdRawStartMs;
          rawAds = [];
          for (let j = 0; j < 9; j++) {
            const adLord = VIMSHOTTARI_ORDER[(adStartIdx + j) % 9];
            const adYears = (mdYears * VIMSHOTTARI_YEARS[adLord]) / 120;
            const adEnd = adCursor + adYears * SOLAR_YEAR_DAYS * MS_PER_DAY;
            if (!Number.isFinite(birthMs) || adEnd > birthMs) {
              rawAds.push({
                lordCode: adLord,
                lordHi: PLANET_META[adLord].nameHi,
                lordShortHi: PLANET_META[adLord].shortHi,
                startUtc: new Date(Number.isFinite(birthMs) ? Math.max(adCursor, birthMs) : adCursor).toISOString(),
                rawStartUtc: new Date(adCursor).toISOString(),
                endUtc: new Date(adEnd).toISOString(),
                durationYears: adYears
              });
            }
            adCursor = adEnd;
          }
        }
      }

      const mdInFilter = overlapsRange(mdStartMs, mdEndMs);
      if (!mdInFilter && !mdActiveNow) continue;

      const mdProfile = profileCache[mdCode] || buildPlanetNatalProfile(chart, mdCode, allYogas);
      const antardashas = [];
      let activeAdObj = null;
      let activePdObj = null;

      for (let j = 0; j < rawAds.length; j++) {
        const ad = rawAds[j];
        const adCode = normalizePlanetCode(ad.lordCode || ad.lord);
        const adStartMs = parseDateMs(ad.startUtc || ad.startDate || ad.start);
        const adEndMs = parseDateMs(ad.endUtc || ad.endDate || ad.end);
        const adActiveNow = Number.isFinite(adStartMs) && Number.isFinite(adEndMs) && adStartMs <= asOfMs && asOfMs < adEndMs;
        const adInFilter = overlapsRange(adStartMs, adEndMs);
        if (!adInFilter && !adActiveNow) continue;

        const adProfile = profileCache[adCode] || buildPlanetNatalProfile(chart, adCode, allYogas);
        const relationWithMD = classifyMutualRelation(chart, mdCode, adCode);
        const jointMdAdYogas = getJointYogas(allYogas, mdCode, adCode);

        const rawPds = buildPratyantardashas(ad, mdCode, adCode, birthMs);
        const pratyantardashas = [];

        for (let k = 0; k < rawPds.length; k++) {
          const pd = rawPds[k];
          const pdActiveNow = Number.isFinite(pd.startMs) && Number.isFinite(pd.endMs) && pd.startMs <= asOfMs && asOfMs < pd.endMs;
          const pdInFilter = overlapsRange(pd.startMs, pd.endMs);
          if (!pdInFilter && !pdActiveNow) continue;

          const pdProfile = profileCache[pd.lordCode] || buildPlanetNatalProfile(chart, pd.lordCode, allYogas);
          const relMdPd = classifyMutualRelation(chart, mdCode, pd.lordCode);
          const relAdPd = classifyMutualRelation(chart, adCode, pd.lordCode);

          const polarities = [relationWithMD.polarity, relMdPd.polarity, relAdPd.polarity];
          const supCount = polarities.filter(x => x === 'Supportive').length;
          const chalCount = polarities.filter(x => x === 'Challenging').length;
          const mdAdPdAlignment = (supCount >= 2 && chalCount === 0)
            ? 'Supportive'
            : (chalCount >= 2 ? 'Challenging' : 'Mixed');

          const pdEntry = {
            level: 'PD',
            lordCode: pd.lordCode,
            lordHi: pd.lordHi,
            lordShortHi: pd.lordShortHi,
            startUtc: pd.startUtc,
            endUtc: pd.endUtc,
            startDate: pd.startDate,
            endDate: pd.endDate,
            durationDays: pd.durationDays,
            isActive: pdActiveNow,
            lordProfile: pdProfile,
            relationWithMD: relMdPd,
            relationWithAD: relAdPd,
            mdAdPdAlignment,
            connectedYogas: pdProfile.connectedYogas
          };

          if (pdActiveNow) activePdObj = pdEntry;
          if (pdInFilter) pratyantardashas.push(pdEntry);
        }

        const adEntry = {
          level: 'AD',
          lordCode: adCode,
          lordHi: ad.lordHi || PLANET_META[adCode]?.nameHi || adCode,
          lordShortHi: ad.lordShortHi || PLANET_META[adCode]?.shortHi || adCode,
          startUtc: Number.isFinite(adStartMs) ? new Date(adStartMs).toISOString() : null,
          endUtc: Number.isFinite(adEndMs) ? new Date(adEndMs).toISOString() : null,
          startDate: toIsoDate(adStartMs),
          endDate: toIsoDate(adEndMs),
          durationYears: Number.isFinite(ad.durationYears) ? Math.round(ad.durationYears * 1000) / 1000 : null,
          durationDays: (Number.isFinite(adStartMs) && Number.isFinite(adEndMs))
            ? Math.round(((adEndMs - adStartMs) / MS_PER_DAY) * 10) / 10
            : null,
          isActive: adActiveNow,
          lordProfile: adProfile,
          relationWithMD,
          jointYogas: jointMdAdYogas,
          connectedYogas: getConnectedYogas(allYogas, [mdCode, adCode]),
          pratyantardashas
        };

        if (adActiveNow) activeAdObj = adEntry;
        if (adInFilter) antardashas.push(adEntry);
      }

      const mdEntry = {
        level: 'MD',
        sequenceNo: md.sequenceNo || (i + 1),
        lordCode: mdCode,
        lordHi: md.lordHi || PLANET_META[mdCode]?.nameHi || mdCode,
        lordShortHi: md.lordShortHi || PLANET_META[mdCode]?.shortHi || mdCode,
        startUtc: Number.isFinite(mdStartMs) ? new Date(mdStartMs).toISOString() : null,
        endUtc: Number.isFinite(mdEndMs) ? new Date(mdEndMs).toISOString() : null,
        startDate: toIsoDate(mdStartMs),
        endDate: toIsoDate(mdEndMs),
        durationYears: Number(md.durationYears || md.years || VIMSHOTTARI_YEARS[mdCode] || 0),
        isActive: mdActiveNow,
        lordProfile: mdProfile,
        connectedYogas: mdProfile.connectedYogas,
        antardashas
      };

      if (mdActiveNow) {
        currentActive = {
          asOfDate: toIsoDate(asOfMs),
          labelHi: [mdEntry.lordHi, activeAdObj?.lordHi, activePdObj?.lordHi].filter(Boolean).join(' – '),
          md: mdEntry,
          ad: activeAdObj,
          pd: activePdObj
        };
      }
      if (mdInFilter) mahadashas.push(mdEntry);
    }

    return {
      available: true,
      system: 'vimshottari',
      filter: {
        fromDate: Number.isFinite(fromMs) ? toIsoDate(fromMs) : null,
        toDate: Number.isFinite(toMs) ? toIsoDate(toMs) : null
      },
      balanceAtBirthYears: Number.isFinite(dashaRoot?.balanceAtBirthYears)
        ? Math.round(dashaRoot.balanceAtBirthYears * 1000) / 1000
        : null,
      currentActive,
      mahadashas
    };
  }

  // =========================================================================
  // 2. analyzeGocharTransits(chart, gocharData)
  // =========================================================================
  function extractTransitPlanets(gocharData) {
    if (!gocharData || typeof gocharData !== 'object') return null;

    // Shape 1: { transitChart: { planets: { Su..Ke } }, ... }
    if (gocharData.transitChart && gocharData.transitChart.planets) {
      return gocharData.transitChart.planets;
    }
    // Shape 2: { planets: { Su..Ke } }
    if (gocharData.planets && typeof gocharData.planets === 'object') {
      return gocharData.planets;
    }
    // Shape 3: { analysis: { rows: [...] } } or { rows: [...] }
    const rows = Array.isArray(gocharData.analysis?.rows)
      ? gocharData.analysis.rows
      : (Array.isArray(gocharData.rows) ? gocharData.rows : null);
    if (rows && rows.length > 0) {
      const map = {};
      for (const r of rows) {
        const c = normalizePlanetCode(r.planetCode || r.code || r.planet);
        if (c && Number.isFinite(Number(r.signNum))) {
          map[c] = {
            planetCode: c,
            nameHi: r.nameHi || PLANET_META[c].nameHi,
            signNum: Number(r.signNum),
            signHi: r.signHi || SIGN_NAMES_HI[Number(r.signNum)],
            dms: r.dms || null,
            nakshatraHi: r.nakshatraHi || null,
            pada: r.pada || null,
            retrograde: Boolean(r.retrograde),
            longitudeDeg: Number.isFinite(Number(r.longitudeDeg)) ? Number(r.longitudeDeg) : null
          };
        }
      }
      return Object.keys(map).length > 0 ? map : null;
    }
    // Shape 4: Direct map { Sa: { signNum }, Ju: { signNum }, ... }
    if (gocharData.Sa || gocharData.Ju || gocharData.Ra || gocharData.Ke) {
      return gocharData;
    }
    return null;
  }

  function getAshtakavargaBindu(chart, planetCode, signNum) {
    if (!chart?.ashtakavarga || !signNum) return { bav: null, sav: null };
    const av = chart.ashtakavarga;
    let sav = null;
    const savArr = av.sav || av.sarvashtakavarga || null;
    if (Array.isArray(savArr)) {
      if (savArr.length === 12) sav = Number(savArr[signNum - 1]);
      else if (savArr.length >= 13) sav = Number(savArr[signNum]);
    } else if (savArr && typeof savArr === 'object' && Number.isFinite(Number(savArr[signNum]))) {
      sav = Number(savArr[signNum]);
    }

    let bav = null;
    const bavRoot = av.bav || av.bhinnashtakavarga || null;
    const pBav = bavRoot?.[planetCode] || null;
    if (Array.isArray(pBav)) {
      if (pBav.length === 12) bav = Number(pBav[signNum - 1]);
      else if (pBav.length >= 13) bav = Number(pBav[signNum]);
    } else if (pBav && typeof pBav === 'object' && Number.isFinite(Number(pBav[signNum]))) {
      bav = Number(pBav[signNum]);
    }

    return {
      bav: Number.isFinite(bav) ? bav : null,
      sav: Number.isFinite(sav) ? sav : null
    };
  }

  function analyzeGocharTransits(chart, gocharData) {
    const natalAscSign = Number(chart?.lagna?.signNum) || null;
    const natalMoonSign = Number(chart?.planets?.Mo?.signNum) || null;
    const transitPlanets = extractTransitPlanets(gocharData);

    if (!natalAscSign || !transitPlanets) {
      return {
        available: false,
        date: gocharData?.date || null,
        reasonHi: !natalAscSign
          ? 'जन्म लग्न डेटा अनुपलब्ध है।'
          : 'गोचर ग्रह डेटा अनुपलब्ध है।',
        majorTransits: {},
        natalConjunctions: [],
        sadeSati: {
          active: false, type: 'none', phase: null, saFromMoon: null,
          severity: 'none', labelHi: 'गोचर डेटा अनुपलब्ध'
        },
        doubleTransit: {
          available: false,
          housesFromLagna: [],
          housesFromMoon: [],
          details: []
        }
      };
    }

    const majorTransits = {};
    const natalConjunctions = [];

    for (const code of MAJOR_TRANSIT_PLANETS) {
      const tp = transitPlanets[code];
      const tSign = Number(tp?.signNum);
      if (!tp || !Number.isFinite(tSign) || tSign < 1 || tSign > 12) continue;

      const houseFromLagna = relHouse(natalAscSign, tSign);
      const houseFromMoon = natalMoonSign ? relHouse(natalMoonSign, tSign) : null;
      const influencedFromLagna = getInfluencedHouses(houseFromLagna, code);
      const aspectedFromLagna = getAspectedHousesOnly(houseFromLagna, code);
      const influencedFromMoon = houseFromMoon ? getInfluencedHouses(houseFromMoon, code) : [];
      const aspectedFromMoon = houseFromMoon ? getAspectedHousesOnly(houseFromMoon, code) : [];

      const favList = GOCHAR_FAVORABLE_FROM_MOON[code] || [];
      const favorableFromMoon = houseFromMoon ? favList.includes(houseFromMoon) : null;

      const bindus = getAshtakavargaBindu(chart, code, tSign);

      // Detect transit over natal planets (same sign; calculate degree orb if longitude available)
      const conjunctNatal = [];
      if (chart.planets) {
        for (const nCode of PLANET_CODES_9) {
          const np = chart.planets[nCode];
          if (!np || Number(np.signNum) !== tSign) continue;
          let orbDeg = null;
          if (Number.isFinite(Number(tp.longitudeDeg)) && Number.isFinite(Number(np.longitudeDeg))) {
            orbDeg = Math.round(angularDiff(tp.longitudeDeg, np.longitudeDeg) * 100) / 100;
          }
          const intensity = (orbDeg !== null && orbDeg <= 5) ? 'exact' : 'sign';
          const conjObj = {
            transitPlanet: code,
            transitPlanetHi: PLANET_META[code].nameHi,
            natalPlanet: nCode,
            natalPlanetHi: PLANET_META[nCode].nameHi,
            signNum: tSign,
            signHi: SIGN_NAMES_HI[tSign],
            houseFromLagna,
            orbDeg,
            intensity,
            noteHi: `गोचर ${PLANET_META[code].nameHi} जन्म ${PLANET_META[nCode].nameHi} पर (${SIGN_NAMES_HI[tSign]}, भाव ${houseFromLagna})${orbDeg !== null ? ` [अंतर ${orbDeg}°]` : ''}`
          };
          conjunctNatal.push(conjObj);
          natalConjunctions.push(conjObj);
        }
      }

      // Transit over Natal Lagna
      if (tSign === natalAscSign) {
        let orbDeg = null;
        if (Number.isFinite(Number(tp.longitudeDeg)) && Number.isFinite(Number(chart.lagna.longitudeDeg))) {
          orbDeg = Math.round(angularDiff(tp.longitudeDeg, chart.lagna.longitudeDeg) * 100) / 100;
        }
        const lagnaConj = {
          transitPlanet: code,
          transitPlanetHi: PLANET_META[code].nameHi,
          natalPlanet: 'Asc',
          natalPlanetHi: 'जन्म लग्न',
          signNum: tSign,
          signHi: SIGN_NAMES_HI[tSign],
          houseFromLagna: 1,
          orbDeg,
          intensity: (orbDeg !== null && orbDeg <= 5) ? 'exact' : 'sign',
          noteHi: `गोचर ${PLANET_META[code].nameHi} जन्म लग्न (${SIGN_NAMES_HI[tSign]}) पर संचरण कर रहे हैं`
        };
        conjunctNatal.push(lagnaConj);
        natalConjunctions.push(lagnaConj);
      }

      const summaryHi = `गोचर ${PLANET_META[code].nameHi} ${SIGN_NAMES_HI[tSign]} राशि में — लग्न से ${houseFromLagna}वें भाव${houseFromMoon ? ` एवं चन्द्र से ${houseFromMoon}वें भाव (${favorableFromMoon ? 'शुभ' : 'सामान्य/चुनौतीपूर्ण'})` : ''} में।`;

      majorTransits[code] = {
        planetCode: code,
        nameHi: PLANET_META[code].nameHi,
        shortHi: PLANET_META[code].shortHi,
        signNum: tSign,
        signHi: tp.signHi || SIGN_NAMES_HI[tSign],
        dms: tp.dms || null,
        nakshatraHi: tp.nakshatraHi || null,
        pada: tp.pada || null,
        retrograde: Boolean(tp.retrograde),
        houseFromLagna,
        houseFromMoon,
        influencedFromLagna,
        aspectedFromLagna,
        influencedFromMoon,
        aspectedFromMoon,
        favorableFromMoon,
        bavBindus: bindus.bav,
        savBindus: bindus.sav,
        conjunctNatal,
        summaryHi
      };
    }

    // Sade Sati & Dhaiya (Saturn from Natal Moon)
    const saInfo = majorTransits.Sa || null;
    const saFromMoon = saInfo?.houseFromMoon || null;
    const sadeSati = {
      active: false,
      type: 'none',
      phase: null,
      saFromMoon,
      severity: 'none',
      labelHi: 'शनि साढ़ेसाती या ढैय्या सक्रिय नहीं है।'
    };

    if (saFromMoon === 12) {
      sadeSati.active = true;
      sadeSati.type = 'sade_sati';
      sadeSati.phase = 1;
      sadeSati.severity = 'moderate';
      sadeSati.labelHi = 'शनि साढ़ेसाती — प्रथम चरण (उदय चरण · चन्द्र से द्वादश भाव): खर्च, यात्रा एवं मानसिक तैयारी का समय।';
    } else if (saFromMoon === 1) {
      sadeSati.active = true;
      sadeSati.type = 'sade_sati';
      sadeSati.phase = 2;
      sadeSati.severity = 'high';
      sadeSati.labelHi = 'शनि साढ़ेसाती — द्वितीय चरण (शिखर चरण · जन्म चन्द्र पर शनि): गंभीर जिम्मेदारी, अनुशासन एवं धैर्य की परीक्षा।';
    } else if (saFromMoon === 2) {
      sadeSati.active = true;
      sadeSati.type = 'sade_sati';
      sadeSati.phase = 3;
      sadeSati.severity = 'moderate';
      sadeSati.labelHi = 'शनि साढ़ेसाती — तृतीय चरण (अस्त चरण · चन्द्र से द्वितीय भाव): आर्थिक संयम एवं स्थिरता की ओर प्रगति।';
    } else if (saFromMoon === 4) {
      sadeSati.active = true;
      sadeSati.type = 'dhaiya';
      sadeSati.phase = 4;
      sadeSati.severity = 'moderate';
      sadeSati.labelHi = 'शनि ढैय्या — चतुर्थ भाव (कंटक शनि): गृह-सुख, वाहन या कार्यक्षेत्र में अतिरिक्त परिश्रम।';
    } else if (saFromMoon === 8) {
      sadeSati.active = true;
      sadeSati.type = 'dhaiya';
      sadeSati.phase = 8;
      sadeSati.severity = 'high';
      sadeSati.labelHi = 'शनि ढैय्या — अष्टम भाव (अष्टम शनि): अचानक बदलाव, स्वास्थ्य एवं निवेश में सतर्कता आवश्यक।';
    }

    // Double Transit (Saturn + Jupiter simultaneous occupancy or aspect on a house)
    const juInfo = majorTransits.Ju || null;
    const doubleTransit = {
      available: Boolean(saInfo && juInfo),
      housesFromLagna: [],
      housesFromMoon: [],
      details: []
    };

    if (saInfo && juInfo) {
      const lagnaHits = juInfo.influencedFromLagna.filter(h => saInfo.influencedFromLagna.includes(h));
      const moonHits = (juInfo.influencedFromMoon || []).filter(h => (saInfo.influencedFromMoon || []).includes(h));
      doubleTransit.housesFromLagna = lagnaHits;
      doubleTransit.housesFromMoon = moonHits;

      doubleTransit.details = lagnaHits.map(h => {
        const juMode = juInfo.houseFromLagna === h ? 'स्थिति (गोचर)' : 'दृष्टि';
        const saMode = saInfo.houseFromLagna === h ? 'स्थिति (गोचर)' : 'दृष्टि';
        return {
          house: h,
          domainHi: HOUSE_DOMAIN_HI[h] || `भाव ${h}`,
          jupiterMode: juMode,
          saturnMode: saMode,
          noteHi: `भाव ${h} (${HOUSE_DOMAIN_HI[h] || ''}) पर गुरु की ${juMode} एवं शनि की ${saMode} — द्वि-गोचर सक्रिय।`
        };
      });
    }

    return {
      available: true,
      date: gocharData?.date || null,
      time: gocharData?.time || null,
      natalLagnaSignNum: natalAscSign,
      natalLagnaSignHi: SIGN_NAMES_HI[natalAscSign],
      natalMoonSignNum: natalMoonSign,
      natalMoonSignHi: natalMoonSign ? SIGN_NAMES_HI[natalMoonSign] : null,
      majorTransits,
      natalConjunctions,
      sadeSati,
      doubleTransit
    };
  }

  // =========================================================================
  // 3. evaluateDashaGocharSynthesis(chart, gocharData, targetHouses = [])
  // =========================================================================
  function getPlanetActivatedHouses(chart, planetCode) {
    const houses = new Set();
    const ascSign = Number(chart?.lagna?.signNum);
    const p = chart?.planets?.[planetCode];
    if (!ascSign || !p) return houses;

    const pHouse = Number(p.houseNumber) || relHouse(ascSign, p.signNum);
    if (pHouse) {
      houses.add(pHouse);
      for (const ah of getAspectedHousesOnly(pHouse, planetCode)) {
        houses.add(ah);
      }
    }
    for (const oh of getRuledHouses(ascSign, planetCode)) {
      houses.add(oh);
    }
    // For Rahu/Ketu, also include dispositor's placement & ownership (Parashari shadow-node rule)
    if ((planetCode === 'Ra' || planetCode === 'Ke') && p.signNum) {
      const disp = SIGN_LORDS[p.signNum];
      const dp = chart.planets?.[disp];
      if (dp) {
        const dh = Number(dp.houseNumber) || relHouse(ascSign, dp.signNum);
        if (dh) houses.add(dh);
        for (const doh of getRuledHouses(ascSign, disp)) houses.add(doh);
      }
    }
    return houses;
  }

  function evaluateDashaGocharSynthesis(chart, gocharData, targetHouses = []) {
    const normalizedTargets = Array.isArray(targetHouses)
      ? Array.from(new Set(targetHouses.map(Number).filter(h => Number.isInteger(h) && h >= 1 && h <= 12))).sort((a, b) => a - b)
      : [];

    const asOfDate = gocharData?.date || new Date().toISOString().slice(0, 10);
    const dashaTimeline = buildDashaTimeline(chart, { asOfDate });
    const gochar = analyzeGocharTransits(chart, gocharData);

    const cautionNoteHi = 'नोट: दशा-गोचर संश्लेषण केवल संभावित प्रवृत्ति एवं समय-अवधि का संकेत देता है; यह किसी निश्चित घटना-तिथि का दावा नहीं करता।';

    // Handle missing chart / both missing -> Uncertain
    if (!dashaTimeline.available && !gochar.available) {
      return {
        classification: 'Uncertain',
        classificationHi: 'अनिश्चित (डेटा अपर्याप्त)',
        agreement: 'Insufficient_Data',
        agreementHi: 'दशा एवं गोचर डेटा अनुपलब्ध',
        targetHouses: normalizedTargets,
        asOfDate,
        activeDasha: null,
        dashaSignal: 'Uncertain',
        gocharSignal: 'Uncertain',
        summaryHi: 'दशा और गोचर दोनों का पर्याप्त डेटा उपलब्ध न होने के कारण इस अवधि का निश्चित आकलन संभव नहीं है।',
        reasoningHi: [
          'विंशोत्तरी दशा तालिका और गोचर स्थिति दोनों अनुपलब्ध हैं।'
        ],
        cautionNoteHi
      };
    }

    const active = dashaTimeline.currentActive;
    const reasoningHi = [];

    // ---- A. Evaluate Dasha Signal ----
    let dashaScore = 0; // range roughly -50..+50
    let dashaSignal = 'Uncertain';
    let dashaTargetHits = [];

    if (active && active.md) {
      const mdProf = active.md.lordProfile;
      const adProf = active.ad?.lordProfile || null;
      const pdProf = active.pd?.lordProfile || null;

      reasoningHi.push(
        `सक्रिय दशा: ${active.labelHi} (महादशा ${active.md.startDate} से ${active.md.endDate}${active.ad ? `, अंतरदशा ${active.ad.startDate} से ${active.ad.endDate}` : ''})।`
      );

      // MD strength
      if (mdProf.strength.level === 'Strong') {
        dashaScore += 16;
        reasoningHi.push(`महादशा स्वामी ${mdProf.nameHi} कुंडली में ${mdProf.strength.labelHi} (${mdProf.dignity.labelHi}, भाव ${mdProf.house}) हैं।`);
      } else if (mdProf.strength.level === 'Weak') {
        dashaScore -= 16;
        reasoningHi.push(`महादशा स्वामी ${mdProf.nameHi} कुंडली में ${mdProf.strength.labelHi} (${mdProf.dignity.labelHi}, भाव ${mdProf.house}) होने से अतिरिक्त प्रयास आवश्यक।`);
      } else {
        dashaScore += 2;
        reasoningHi.push(`महादशा स्वामी ${mdProf.nameHi} मध्यम बल (${mdProf.dignity.labelHi}, भाव ${mdProf.house}) में हैं।`);
      }

      // AD strength & MD-AD relationship
      if (adProf) {
        if (adProf.strength.level === 'Strong') dashaScore += 12;
        else if (adProf.strength.level === 'Weak') dashaScore -= 12;

        const relMdAd = active.ad.relationWithMD;
        if (relMdAd.polarity === 'Supportive') {
          dashaScore += 14;
          reasoningHi.push(`महादशा-अंतरदशा (${mdProf.nameHi}–${adProf.nameHi}) में ${relMdAd.labelHi} है (${relMdAd.maitriHi})।`);
        } else if (relMdAd.polarity === 'Challenging') {
          dashaScore -= 16;
          reasoningHi.push(`महादशा-अंतरदशा (${mdProf.nameHi}–${adProf.nameHi}) में ${relMdAd.labelHi} है — उतार-चढ़ाव संभव।`);
        } else {
          reasoningHi.push(`महादशा-अंतरदशा (${mdProf.nameHi}–${adProf.nameHi}) में ${relMdAd.labelHi} (${relMdAd.maitriHi}) से मिश्रित संकेत हैं।`);
        }
      }

      // PD alignment
      if (pdProf && active.pd) {
        if (active.pd.mdAdPdAlignment === 'Supportive') dashaScore += 6;
        else if (active.pd.mdAdPdAlignment === 'Challenging') dashaScore -= 6;
      }

      // Target houses activation by MD/AD/PD
      if (normalizedTargets.length > 0) {
        const mdHouses = getPlanetActivatedHouses(chart, active.md.lordCode);
        const adHouses = active.ad ? getPlanetActivatedHouses(chart, active.ad.lordCode) : new Set();
        const pdHouses = active.pd ? getPlanetActivatedHouses(chart, active.pd.lordCode) : new Set();

        const mdHits = normalizedTargets.filter(h => mdHouses.has(h));
        const adHits = normalizedTargets.filter(h => adHouses.has(h));
        const pdHits = normalizedTargets.filter(h => pdHouses.has(h));
        dashaTargetHits = Array.from(new Set([...mdHits, ...adHits, ...pdHits])).sort((a, b) => a - b);

        if (mdHits.length > 0 && adHits.length > 0) {
          dashaScore += 15;
          reasoningHi.push(`महादशा और अंतरदशा दोनों लक्षित भाव [${dashaTargetHits.join(', ')}] को सक्रिय कर रही हैं।`);
        } else if (mdHits.length > 0 || adHits.length > 0) {
          dashaScore += 7;
          reasoningHi.push(`दशा स्वामियों का लक्षित भाव [${dashaTargetHits.join(', ')}] से आंशिक सम्बन्ध बन रहा है।`);
        } else {
          dashaScore -= 8;
          reasoningHi.push(`वर्तमान महादशा-अंतरदशा का लक्षित भाव [${normalizedTargets.join(', ')}] से सीधा सम्बन्ध कमज़ोर है।`);
        }
      }

      if (dashaScore >= 14) dashaSignal = 'Supportive';
      else if (dashaScore <= -14) dashaSignal = 'Challenging';
      else dashaSignal = 'Mixed';
    } else {
      reasoningHi.push('सक्रिय विंशोत्तरी दशा अवधि निर्धारित नहीं हो सकी।');
    }

    // ---- B. Evaluate Gochar Signal ----
    let gocharScore = 0;
    let gocharSignal = 'Uncertain';
    let doubleTransitTargetHits = [];

    if (gochar.available) {
      const ju = gochar.majorTransits.Ju || null;
      const sa = gochar.majorTransits.Sa || null;
      const ra = gochar.majorTransits.Ra || null;
      const ke = gochar.majorTransits.Ke || null;

      // Jupiter from Moon
      if (ju) {
        if (ju.favorableFromMoon) {
          gocharScore += 15;
          reasoningHi.push(`गोचर गुरु चन्द्र से ${ju.houseFromMoon}वें भाव (${ju.signHi}) में शुभ स्थिति में हैं।`);
        } else {
          gocharScore -= 4;
          reasoningHi.push(`गोचर गुरु चन्द्र से ${ju.houseFromMoon}वें भाव (${ju.signHi}) में सामान्य फल दे रहे हैं।`);
        }
      }

      // Saturn & Sade Sati / Dhaiya
      if (sa) {
        if (gochar.sadeSati.active) {
          gocharScore -= (gochar.sadeSati.severity === 'high' ? 18 : 11);
          reasoningHi.push(gochar.sadeSati.labelHi);
        } else if (sa.favorableFromMoon) {
          gocharScore += 12;
          reasoningHi.push(`गोचर शनि चन्द्र से ${sa.houseFromMoon}वें भाव (${sa.signHi}) में शुभ एवं स्थिर परिणाम देने वाले हैं।`);
        } else {
          reasoningHi.push(`गोचर शनि लग्न से ${sa.houseFromLagna}वें एवं चन्द्र से ${sa.houseFromMoon}वें भाव (${sa.signHi}) में हैं।`);
        }
      }

      // Double Transit check
      if (gochar.doubleTransit.available) {
        const dtHouses = gochar.doubleTransit.housesFromLagna;
        if (normalizedTargets.length > 0) {
          doubleTransitTargetHits = normalizedTargets.filter(h => dtHouses.includes(h));
          if (doubleTransitTargetHits.length > 0) {
            gocharScore += 18;
            reasoningHi.push(`गुरु-शनि द्वि-गोचर लक्षित भाव [${doubleTransitTargetHits.join(', ')}] पर सक्रिय है — विषय में गति एवं अवसर।`);
          } else {
            gocharScore -= 4;
            reasoningHi.push(`गुरु-शनि द्वि-गोचर वर्तमान में लक्षित भाव [${normalizedTargets.join(', ')}] पर नहीं, बल्कि भाव [${dtHouses.join(', ') || '—'}] पर है।`);
          }
        } else if (dtHouses.length > 0) {
          const auspiciousDt = dtHouses.filter(h => [1, 2, 5, 7, 9, 10, 11].includes(h));
          if (auspiciousDt.length > 0) {
            gocharScore += 10;
            reasoningHi.push(`गुरु-शनि द्वि-गोचर शुभ भाव [${auspiciousDt.join(', ')}] को सक्रिय कर रहा है।`);
          }
        }
      }

      // Rahu-Ketu axis pressure on target houses or Lagna/Moon
      if (ra && ke) {
        const rkOnLagnaOrMoon = [1, 7].includes(ra.houseFromLagna) || [1, 7].includes(ra.houseFromMoon);
        if (rkOnLagnaOrMoon) {
          gocharScore -= 6;
          reasoningHi.push(`राहु-केतु अक्ष (लग्न से भाव ${ra.houseFromLagna}/${ke.houseFromLagna}) मानसिक अस्थिरता या अचानक निर्णय से बचने का संकेत देता है।`);
        }
      }

      // Notable natal conjunctions (Saturn/Rahu over Moon or active Dasha lord)
      const heavyTransits = gochar.natalConjunctions.filter(c =>
        (c.transitPlanet === 'Sa' || c.transitPlanet === 'Ra') &&
        (c.natalPlanet === 'Mo' || c.natalPlanet === active?.md?.lordCode || c.natalPlanet === active?.ad?.lordCode)
      );
      if (heavyTransits.length > 0) {
        gocharScore -= 8;
        reasoningHi.push(`विशेष गोचर संवेदनशीलता: ${heavyTransits.map(c => c.noteHi).join('; ')}।`);
      }

      const beneficTransits = gochar.natalConjunctions.filter(c =>
        c.transitPlanet === 'Ju' &&
        (c.natalPlanet === 'Mo' || c.natalPlanet === 'Asc' || c.natalPlanet === active?.md?.lordCode || c.natalPlanet === active?.ad?.lordCode)
      );
      if (beneficTransits.length > 0) {
        gocharScore += 10;
        reasoningHi.push(`शुभ गुरु संचरण: ${beneficTransits.map(c => c.noteHi).join('; ')}।`);
      }

      if (gocharScore >= 12) gocharSignal = 'Supportive';
      else if (gocharScore <= -12) gocharSignal = 'Challenging';
      else gocharSignal = 'Mixed';
    } else {
      reasoningHi.push('गोचर डेटा अनुपलब्ध है — केवल दशा के आधार पर पूर्ण सहमति सुनिश्चित नहीं की जा सकती।');
    }

    // ---- C. Dasha-Gochar Agreement & Final Classification ----
    let agreement = 'Insufficient_Data';
    let agreementHi = 'अपूर्ण डेटा — सहमति अनिश्चित';
    let classification = 'Uncertain';
    let classificationHi = 'अनिश्चित (Uncertain)';

    if (dashaSignal === 'Uncertain' || gocharSignal === 'Uncertain') {
      agreement = 'Insufficient_Data';
      agreementHi = 'दशा या गोचर में से एक का डेटा अनुपलब्ध';
      classification = 'Uncertain';
      classificationHi = 'अनिश्चित (अपूर्ण डेटा)';
    } else if (dashaSignal === 'Supportive' && gocharSignal === 'Supportive') {
      agreement = 'Agreement_Supportive';
      agreementHi = 'दशा और गोचर दोनों में प्रबल शुभ सहमति';
      classification = 'Supportive';
      classificationHi = 'सहायक / अनुकूल (Supportive)';
    } else if (dashaSignal === 'Challenging' && gocharSignal === 'Challenging') {
      agreement = 'Agreement_Challenging';
      agreementHi = 'दशा और गोचर दोनों में चुनौतीपूर्ण संकेत';
      classification = 'Challenging';
      classificationHi = 'चुनौतीपूर्ण (Challenging)';
    } else if (
      (dashaSignal === 'Supportive' && gocharSignal === 'Challenging') ||
      (dashaSignal === 'Challenging' && gocharSignal === 'Supportive')
    ) {
      agreement = 'Disagreement';
      agreementHi = 'दशा और गोचर में मतभेद (एक सहायक, दूसरा चुनौतीपूर्ण)';
      classification = 'Mixed';
      classificationHi = 'मिश्रित (Mixed)';
    } else {
      // One is Mixed and the other is Supportive / Challenging / Mixed
      const combined = dashaScore + gocharScore;
      if (dashaSignal === 'Supportive' && combined >= 20) {
        agreement = 'Agreement_Supportive';
        agreementHi = 'दशा अनुकूल एवं गोचर सामान्य-सहायक';
        classification = 'Supportive';
        classificationHi = 'सहायक / अनुकूल (Supportive)';
      } else if (dashaSignal === 'Challenging' && combined <= -20) {
        agreement = 'Agreement_Challenging';
        agreementHi = 'दशा चुनौतीपूर्ण एवं गोचर दबावयुक्त';
        classification = 'Challenging';
        classificationHi = 'चुनौतीपूर्ण (Challenging)';
      } else {
        agreement = 'Disagreement';
        agreementHi = 'दशा और गोचर के मिश्रित संकेत';
        classification = 'Mixed';
        classificationHi = 'मिश्रित (Mixed)';
      }
    }

    const targetLabel = normalizedTargets.length > 0
      ? `भाव [${normalizedTargets.join(', ')}] के संदर्भ में`
      : 'सामान्य समय-चक्र के संदर्भ में';

    const summaryHi = `${targetLabel} यह अवधि '${classificationHi}' श्रेणी में है — ${agreementHi}।`;

    return {
      classification,
      classificationHi,
      agreement,
      agreementHi,
      targetHouses: normalizedTargets,
      asOfDate,
      activeDasha: active ? {
        labelHi: active.labelHi,
        md: { lordCode: active.md.lordCode, lordHi: active.md.lordHi, startDate: active.md.startDate, endDate: active.md.endDate },
        ad: active.ad ? { lordCode: active.ad.lordCode, lordHi: active.ad.lordHi, startDate: active.ad.startDate, endDate: active.ad.endDate } : null,
        pd: active.pd ? { lordCode: active.pd.lordCode, lordHi: active.pd.lordHi, startDate: active.pd.startDate, endDate: active.pd.endDate } : null
      } : null,
      dashaSignal,
      gocharSignal,
      dashaScore,
      gocharScore,
      dashaTargetHits,
      doubleTransitTargetHits,
      sadeSatiActive: Boolean(gochar.sadeSati?.active),
      summaryHi,
      reasoningHi,
      cautionNoteHi
    };
  }

  return {
    version: '1.0.0',
    VIMSHOTTARI_ORDER,
    VIMSHOTTARI_YEARS,
    SIGN_NAMES_HI,
    SIGN_LORDS,
    PLANET_META,
    HOUSE_DOMAIN_HI,
    buildDashaTimeline,
    analyzeGocharTransits,
    evaluateDashaGocharSynthesis,
    classifyMutualRelation
  };
});
