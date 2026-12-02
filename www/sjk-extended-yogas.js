'use strict';
/**
 * Shreeji Jyotish Kendra — 100-Feature Connected Ultimate Release (Agent 2)
 * Parashari Extended Yoga & Classical Dosha Engine (Browser + Node UMD)
 *
 * Implements Wave 5 features:
 * - F38: Chandra-Mangal Yoga (extending Gajakesari in sjk-parashari-engine.js)
 * - F39: Extended Classical Yogas (Sunapha, Anapha, Durudhara, Adhi, Amala,
 *        Saraswati, Budhaditya with combustion check, Lakshmi)
 * - F40: Classical Dosha Analysis with Bhanga/Exceptions (Mangal, Kalasarpa,
 *        Pitra, Grahan, Kemadruma)
 *
 * Design invariants:
 * - Extends SjkParashariEngine without duplicating its core structural engine.
 * - Never mutates input chart or gocharData objects.
 * - Never fabricates missing divisional charts (D9/D10) by falling back to D1.
 * - Assigns strictly one of the 6 canonical yoga statuses.
 */
(function initSjkExtendedYogas(root, factory) {
  let parashari = null;
  if (typeof module === 'object' && module.exports) {
    try {
      parashari = require('./sjk-parashari-engine.js');
    } catch (_e) {
      parashari = null;
    }
  } else if (root && root.SjkParashariEngine) {
    parashari = root.SjkParashariEngine;
  }

  const api = factory(root, parashari);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkExtendedYogas = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function buildSjkExtendedYogas(global, ParashariEngine) {

  /* =========================================================================
   * 1. SHARED CONSTANTS (REUSED FROM SjkParashariEngine WITH SAFE FALLBACKS)
   * ========================================================================= */

  const PE = ParashariEngine || (global && global.SjkParashariEngine) || null;

  const SIGN_NAMES_HI = (PE && PE.SIGN_NAMES_HI) || [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const SIGN_NAMES_EN = (PE && PE.SIGN_NAMES_EN) || [
    '', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];

  const SIGN_LORDS = (PE && PE.SIGN_LORDS) || {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };

  const PLANET_META = (PE && PE.PLANET_META) || {
    Su: { code: 'Su', nameEn: 'Sun', nameHi: 'सूर्य', shortHi: 'सू' },
    Mo: { code: 'Mo', nameEn: 'Moon', nameHi: 'चन्द्र', shortHi: 'चं' },
    Ma: { code: 'Ma', nameEn: 'Mars', nameHi: 'मंगल', shortHi: 'मं' },
    Me: { code: 'Me', nameEn: 'Mercury', nameHi: 'बुध', shortHi: 'बु' },
    Ju: { code: 'Ju', nameEn: 'Jupiter', nameHi: 'गुरु', shortHi: 'गु' },
    Ve: { code: 'Ve', nameEn: 'Venus', nameHi: 'शुक्र', shortHi: 'शु' },
    Sa: { code: 'Sa', nameEn: 'Saturn', nameHi: 'शनि', shortHi: 'श' },
    Ra: { code: 'Ra', nameEn: 'Rahu', nameHi: 'राहु', shortHi: 'रा' },
    Ke: { code: 'Ke', nameEn: 'Ketu', nameHi: 'केतु', shortHi: 'के' }
  };

  const YOGA_STATUSES = (PE && PE.YOGA_STATUSES) || Object.freeze({
    FORMED: 'Formed',
    PARTIALLY_FORMED: 'Partially formed',
    WEAKENED: 'Weakened',
    CANCELLED_OR_MODIFIED: 'Cancelled or modified',
    POTENTIALLY_ACTIVATED: 'Potentially activated',
    INSUFFICIENT_EVIDENCE: 'Insufficient evidence'
  });

  const YOGA_STATUS_HI = (PE && PE.YOGA_STATUS_HI) || Object.freeze({
    'Formed': 'पूर्णतः निर्मित',
    'Partially formed': 'आंशिक रूप से निर्मित',
    'Weakened': 'दुर्बल / क्षीण',
    'Cancelled or modified': 'भंग अथवा परिवर्तित',
    'Potentially activated': 'दशा/गोचर द्वारा सक्रिय संभावित',
    'Insufficient evidence': 'अपर्याप्त प्रमाण'
  });

  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const MOON_FLANK_PLANETS = ['Ma', 'Me', 'Ju', 'Ve', 'Sa']; // Excluding Su, Ra, Ke
  const KENDRA_HOUSES = new Set([1, 4, 7, 10]);
  const TRIKONA_HOUSES = new Set([1, 5, 9]);
  const DUSTHANA_HOUSES = new Set([6, 8, 12]);
  const SARASWATI_HOUSES = new Set([1, 2, 4, 5, 7, 9, 10]);
  const MANGAL_DOSHA_HOUSES = new Set([1, 2, 4, 7, 8, 12]);

  const EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8 };
  const DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2 };
  const MOOLTRIKONA_SIGN = { Su: 5, Mo: 2, Ma: 1, Me: 6, Ju: 9, Ve: 7, Sa: 11 };
  const OWN_SIGNS = {
    Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6],
    Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8]
  };

  const DRISHTI_OFFSETS = {
    Su: [7], Mo: [7], Me: [7], Ve: [7],
    Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10],
    Ra: [5, 7, 9], Ke: [5, 7, 9]
  };

  const KALASARPA_TYPES_HI = {
    1: 'अनंत कालसर्प',
    2: 'कुलिक कालसर्प',
    3: 'वासुकि कालसर्प',
    4: 'शंखपाल कालसर्प',
    5: 'पद्म कालसर्प',
    6: 'महापद्म कालसर्प',
    7: 'तक्षक कालसर्प',
    8: 'कर्कोटक कालसर्प',
    9: 'शंखचूड़ कालसर्प',
    10: 'घातक कालसर्प',
    11: 'विषधर कालसर्प',
    12: 'शेषनाग कालसर्प'
  };

  /* =========================================================================
   * 2. INTERNAL HELPERS
   * ========================================================================= */

  function normSign(s) {
    const n = Number(s);
    if (!Number.isFinite(n) || n < 1 || n > 12) return null;
    return Math.trunc(n);
  }

  function normDeg(d) {
    const n = Number(d);
    if (!Number.isFinite(n)) return null;
    return ((n % 360) + 360) % 360;
  }

  function houseFrom(baseSign, targetSign) {
    const b = normSign(baseSign);
    const t = normSign(targetSign);
    if (!b || !t) return null;
    return ((t - b + 12) % 12) + 1;
  }

  function angularDistance(degA, degB) {
    const a = normDeg(degA);
    const b = normDeg(degB);
    if (a === null || b === null) return null;
    const diff = Math.abs(a - b);
    return diff > 180 ? 360 - diff : diff;
  }

  function forwardArcDeg(fromDeg, toDeg) {
    const a = normDeg(fromDeg);
    const b = normDeg(toDeg);
    if (a === null || b === null) return null;
    return ((b - a) + 360) % 360;
  }

  function isStrongDignity(digCode) {
    return digCode === 'exalted' || digCode === 'mooltrikona' || digCode === 'own';
  }

  function isFavorableDignity(digCode) {
    return isStrongDignity(digCode) || digCode === 'great_friend' || digCode === 'friend';
  }

  function resolveBasicDignity(code, raw) {
    if (raw && raw.dignity && typeof raw.dignity === 'object' && raw.dignity.code) {
      return raw.dignity;
    }
    const s = normSign(raw && raw.signNum);
    if (!s) return { code: 'neutral', labelHi: 'सम' };
    if (EXALT_SIGN[code] === s) return { code: 'exalted', labelHi: 'उच्च' };
    if (DEBIL_SIGN[code] === s) return { code: 'debilitated', labelHi: 'नीच' };
    if (MOOLTRIKONA_SIGN[code] === s) return { code: 'mooltrikona', labelHi: 'मूलत्रिकोण' };
    if ((OWN_SIGNS[code] || []).includes(s)) return { code: 'own', labelHi: 'स्वगृही' };
    return { code: 'neutral', labelHi: 'सम' };
  }

  function normalizeChartInput(chart) {
    if (!chart || typeof chart !== 'object') return null;
    if (chart.lagna && normSign(chart.lagna.signNum)) return chart;
    if (normSign(chart.lagnaSignNum)) {
      return Object.assign({}, chart, { lagna: { signNum: normSign(chart.lagnaSignNum) } });
    }
    return chart;
  }

  /**
   * Delegates structural extraction to SjkParashariEngine.analyzeParashariStructure(chart)
   * when available; uses a minimal compatible fallback if loaded standalone.
   */
  function getStructure(chart) {
    const safeChart = normalizeChartInput(chart);
    if (!safeChart) return { valid: false };

    if (PE && typeof PE.analyzeParashariStructure === 'function') {
      return PE.analyzeParashariStructure(safeChart);
    }

    // Minimal standalone fallback
    const ascSign = normSign(safeChart.lagna && safeChart.lagna.signNum);
    if (!ascSign || !safeChart.planets) return { valid: false };

    const planets = {};
    const houseMap = {};
    for (let h = 1; h <= 12; h++) houseMap[h] = [];

    for (const code of Object.keys(PLANET_META)) {
      const raw = safeChart.planets[code];
      if (!raw || !normSign(raw.signNum)) continue;
      const signNum = normSign(raw.signNum);
      const house = normSign(raw.houseNumber) || houseFrom(ascSign, signNum);
      const lon = normDeg(raw.longitudeDeg);
      const dignity = resolveBasicDignity(code, raw);
      const offsets = DRISHTI_OFFSETS[code] || [7];
      const aspectsHouses = offsets.map(off => ((house - 1 + (off - 1)) % 12) + 1);
      planets[code] = {
        code,
        nameEn: PLANET_META[code].nameEn,
        nameHi: PLANET_META[code].nameHi,
        signNum,
        signHi: raw.signHi || SIGN_NAMES_HI[signNum],
        house,
        longitudeDeg: lon,
        dignity,
        retrograde: Boolean(raw.retrograde),
        combust: Boolean(raw.combust),
        vargottama: Boolean(safeChart.vargas?.D9?.planets?.[code]?.signNum === signNum),
        d9SignNum: normSign(safeChart.vargas?.D9?.planets?.[code]?.signNum),
        d10SignNum: normSign(safeChart.vargas?.D10?.planets?.[code]?.signNum),
        shadbala: { available: false, ratio: null, isStrong: null, totalRupas: null, labelHi: 'अनुपलब्ध' },
        functional: { nature: 'Neutral', isYogakaraka: false, houses: [] },
        aspectsHouses,
        naturalNature: (code === 'Ju' || code === 'Ve' || code === 'Mo' || code === 'Me') ? 'Benefic' : 'Malefic'
      };
      houseMap[house].push(code);
    }

    const byPlanet = {};
    const onHouse = {};
    for (let h = 1; h <= 12; h++) onHouse[h] = [];
    for (const code of Object.keys(planets)) {
      const p = planets[code];
      const aspectedPlanets = [];
      for (const th of p.aspectsHouses) {
        onHouse[th].push(code);
        for (const occ of houseMap[th]) {
          if (occ !== code) aspectedPlanets.push(occ);
        }
      }
      byPlanet[code] = { fromHouse: p.house, aspectedHouses: p.aspectsHouses, aspectedPlanets };
    }

    const houses = [];
    for (let h = 1; h <= 12; h++) {
      const sNum = ((ascSign - 1 + (h - 1)) % 12) + 1;
      houses.push({
        house: h,
        signNum: sNum,
        signHi: SIGN_NAMES_HI[sNum],
        lordCode: SIGN_LORDS[sNum],
        occupants: houseMap[h].map(c => ({ code: c, nameHi: planets[c].nameHi }))
      });
    }

    return {
      valid: true,
      lagna: {
        signNum: ascSign,
        signEn: SIGN_NAMES_EN[ascSign],
        signHi: SIGN_NAMES_HI[ascSign],
        lordCode: SIGN_LORDS[ascSign],
        lordHi: PLANET_META[SIGN_LORDS[ascSign]].nameHi
      },
      houses,
      planets,
      grahaDrishti: { byPlanet, onHouse, mutualAspects: [] },
      parivartanaYogas: []
    };
  }

  function resolveCurrentDasha(chart, nowMs) {
    const ts = Number.isFinite(nowMs) ? nowMs : Date.now();
    if (!chart) return { available: false, md: null, ad: null, pd: null, summaryHi: 'दशा डेटा अनुपलब्ध' };

    const dashaRoot = chart.vimshottari || chart.dasha || null;
    if (!dashaRoot) return { available: false, md: null, ad: null, pd: null, summaryHi: 'दशा डेटा अनुपलब्ध' };

    if (dashaRoot.current && (dashaRoot.current.md || dashaRoot.current.mahadasha)) {
      const c = dashaRoot.current;
      const mdCode = typeof c.md === 'string' ? c.md : (c.md?.lordCode || c.mahadasha?.lordCode || null);
      const adCode = typeof c.ad === 'string' ? c.ad : (c.ad?.lordCode || c.antardasha?.lordCode || null);
      const pdCode = typeof c.pd === 'string' ? c.pd : (c.pd?.lordCode || c.pratyantardasha?.lordCode || null);
      return {
        available: Boolean(mdCode),
        md: mdCode ? { lordCode: mdCode, lordHi: PLANET_META[mdCode]?.nameHi || mdCode } : null,
        ad: adCode ? { lordCode: adCode, lordHi: PLANET_META[adCode]?.nameHi || adCode } : null,
        pd: pdCode ? { lordCode: pdCode, lordHi: PLANET_META[pdCode]?.nameHi || pdCode } : null,
        summaryHi: [mdCode && PLANET_META[mdCode]?.nameHi, adCode && PLANET_META[adCode]?.nameHi, pdCode && PLANET_META[pdCode]?.nameHi].filter(Boolean).join(' – ') || 'दशा डेटा अनुपलब्ध'
      };
    }

    const mds = Array.isArray(dashaRoot.mahadashas) ? dashaRoot.mahadashas : (Array.isArray(dashaRoot) ? dashaRoot : []);
    if (!mds.length) return { available: false, md: null, ad: null, pd: null, summaryHi: 'दशा डेटा अनुपलब्ध' };

    const md = mds.find(m => ts >= Date.parse(m.startUtc || m.start) && ts <= Date.parse(m.endUtc || m.end)) || mds[0];
    const ads = Array.isArray(md?.antardashas) ? md.antardashas : [];
    const ad = ads.find(a => ts >= Date.parse(a.startUtc || a.start) && ts <= Date.parse(a.endUtc || a.end)) || ads[0] || null;
    const pds = Array.isArray(ad?.pratyantardashas) ? ad.pratyantardashas : [];
    const pd = pds.find(p => ts >= Date.parse(p.startUtc || p.start) && ts <= Date.parse(p.endUtc || p.end)) || pds[0] || null;

    const mdCode = md?.lordCode || md?.lord || null;
    const adCode = ad?.lordCode || ad?.lord || null;
    const pdCode = pd?.lordCode || pd?.lord || null;

    return {
      available: Boolean(mdCode),
      md: mdCode ? { lordCode: mdCode, lordHi: md.lordHi || PLANET_META[mdCode]?.nameHi || mdCode } : null,
      ad: adCode ? { lordCode: adCode, lordHi: ad.lordHi || PLANET_META[adCode]?.nameHi || adCode } : null,
      pd: pdCode ? { lordCode: pdCode, lordHi: pd.lordHi || PLANET_META[pdCode]?.nameHi || pdCode } : null,
      summaryHi: [mdCode && PLANET_META[mdCode]?.nameHi, adCode && PLANET_META[adCode]?.nameHi, pdCode && PLANET_META[pdCode]?.nameHi].filter(Boolean).join(' – ') || 'दशा डेटा अनुपलब्ध'
    };
  }

  function checkActivation(dashaInfo, gocharData, planetCodes, moonSign) {
    const mdCode = dashaInfo?.md?.lordCode || null;
    const adCode = dashaInfo?.ad?.lordCode || null;
    const pdCode = dashaInfo?.pd?.lordCode || null;

    const mdMatch = Boolean(mdCode && planetCodes.includes(mdCode));
    const adMatch = Boolean(adCode && planetCodes.includes(adCode));
    const pdMatch = Boolean(pdCode && planetCodes.includes(pdCode));

    let gocharSupport = false;
    const gocharNotes = [];
    const transitPlanets = gocharData?.transitChart?.planets || gocharData?.planets || null;
    if (transitPlanets && moonSign) {
      if (transitPlanets.Ju && normSign(transitPlanets.Ju.signNum)) {
        const juH = houseFrom(moonSign, transitPlanets.Ju.signNum);
        if ([2, 5, 7, 9, 11].includes(juH)) {
          gocharSupport = true;
          gocharNotes.push(`गोचर गुरु चन्द्र से शुभ H${juH} में`);
        }
      }
      for (const c of planetCodes) {
        const tp = transitPlanets[c];
        if (tp && normSign(tp.signNum)) {
          const tDig = resolveBasicDignity(c, tp);
          if (tDig.code === 'exalted' || tDig.code === 'own') {
            gocharSupport = true;
            gocharNotes.push(`गोचर ${PLANET_META[c].nameHi} ${tDig.labelHi}`);
          }
        }
      }
    }

    const activeNow = mdMatch || adMatch;
    let summaryHi = 'दशा डेटा अनुपलब्ध';
    if (dashaInfo?.available) {
      if (mdMatch && adMatch) {
        summaryHi = `वर्तमान महादशा (${dashaInfo.md.lordHi}) व अंतर्दशा (${dashaInfo.ad.lordHi}) दोनों से प्रत्यक्ष सक्रिय।`;
      } else if (mdMatch) {
        summaryHi = `वर्तमान महादशा (${dashaInfo.md.lordHi}) द्वारा सक्रिय।`;
      } else if (adMatch) {
        summaryHi = `वर्तमान अंतर्दशा (${dashaInfo.ad.lordHi}) द्वारा सक्रिय।`;
      } else if (pdMatch) {
        summaryHi = `प्रत्यंतर्दशा (${dashaInfo.pd.lordHi}) में अल्पकालिक सक्रियता।`;
      } else {
        summaryHi = `वर्तमान दशा (${dashaInfo.summaryHi}) में प्रत्यक्ष सक्रिय नहीं — संबंधित ग्रह दशा में फलित होगा।`;
      }
      if (gocharNotes.length) {
        summaryHi += ` गोचर सहयोग: ${gocharNotes.join(', ')}।`;
      }
    } else if (gocharNotes.length) {
      summaryHi = `दशा अनुपलब्ध; गोचर: ${gocharNotes.join(', ')}।`;
    }

    return {
      activeNow,
      mdMatch,
      adMatch,
      pdMatch,
      currentDashaHi: dashaInfo?.summaryHi || 'अनुपलब्ध',
      gocharSupport,
      summaryHi
    };
  }

  function checkDivisional(chart, planetCodes) {
    function evalVarga(code, vargaObj) {
      if (!vargaObj || !normSign(vargaObj.lagnaSignNum)) {
        return { available: false, confirmed: null, summaryHi: `${code} डेटा अनुपलब्ध (D1 fallback बंद)` };
      }
      const vLagna = normSign(vargaObj.lagnaSignNum);
      let strong = 0;
      let weak = 0;
      const notes = [];
      for (const pCode of planetCodes) {
        const vp = vargaObj.planets?.[pCode];
        const vs = normSign(vp?.signNum);
        if (!vs) continue;
        const vh = houseFrom(vLagna, vs);
        const dig = resolveBasicDignity(pCode, { signNum: vs, dignity: vp?.dignity });
        if (isStrongDignity(dig.code) || KENDRA_HOUSES.has(vh) || TRIKONA_HOUSES.has(vh)) {
          strong++;
          notes.push(`${PLANET_META[pCode].nameHi} ${SIGN_NAMES_HI[vs]} (H${vh}, ${dig.labelHi})`);
        } else if (dig.code === 'debilitated' || DUSTHANA_HOUSES.has(vh)) {
          weak++;
          notes.push(`${PLANET_META[pCode].nameHi} निर्बल ${SIGN_NAMES_HI[vs]} (H${vh}, ${dig.labelHi})`);
        } else {
          notes.push(`${PLANET_META[pCode].nameHi} ${SIGN_NAMES_HI[vs]} (H${vh})`);
        }
      }
      return {
        available: true,
        confirmed: strong > 0 && weak === 0,
        summaryHi: notes.length ? `${code}: ${notes.join(', ')}` : `${code} में संबंधित ग्रह अनुपलब्ध`
      };
    }

    const d9 = evalVarga('D9', chart?.vargas?.D9);
    const d10 = evalVarga('D10', chart?.vargas?.D10);
    let overallHi = 'वर्ग पुष्टि हेतु D9/D10 उपलब्ध नहीं';
    if (d9.available && d10.available) {
      overallHi = (d9.confirmed && d10.confirmed)
        ? 'D9 व D10 दोनों से प्रबल पुष्टि'
        : (d9.confirmed ? 'D9 नवमांश से पुष्टि' : (d10.confirmed ? 'D10 दशमांश से पुष्टि' : 'D9/D10 में मध्यम/सीमित बल'));
    } else if (d9.available) {
      overallHi = d9.confirmed ? 'D9 नवमांश से पुष्टि' : 'D9 नवमांश में मध्यम/सीमित बल';
    } else if (d10.available) {
      overallHi = d10.confirmed ? 'D10 दशमांश से पुष्टि' : 'D10 दशमांश में मध्यम/सीमित बल';
    }
    return { d9, d10, overallHi };
  }

  function evaluatePlanetStrength(planets, codes) {
    const details = [];
    let weakFactors = 0;
    let strongFactors = 0;
    for (const c of codes) {
      const p = planets[c];
      if (!p) continue;
      const flags = [];
      if (isStrongDignity(p.dignity.code)) {
        strongFactors++;
        flags.push(p.dignity.labelHi);
      } else if (p.dignity.code === 'debilitated') {
        weakFactors += 2;
        flags.push('नीचस्थ');
      } else if (p.dignity.code === 'enemy' || p.dignity.code === 'great_enemy') {
        weakFactors++;
        flags.push(p.dignity.labelHi);
      }
      if (p.combust) {
        weakFactors += 2;
        flags.push('अस्त');
      }
      if (p.vargottama) {
        strongFactors++;
        flags.push('वर्गोत्तम');
      }
      if (p.shadbala && p.shadbala.available) {
        if (p.shadbala.ratio >= 1.0) {
          strongFactors++;
          flags.push(`षड्बल ${p.shadbala.totalRupas} (${p.shadbala.labelHi})`);
        } else if (p.shadbala.ratio < 0.85) {
          weakFactors++;
          flags.push(`षड्बल क्षीण ${p.shadbala.totalRupas}`);
        }
      }
      details.push({
        planet: c,
        nameHi: p.nameHi,
        house: p.house,
        dignityHi: p.dignity.labelHi,
        combust: p.combust,
        retrograde: p.retrograde,
        summaryHi: `${p.nameHi} (H${p.house}, ${p.signHi}): ${flags.length ? flags.join(', ') : p.dignity.labelHi}`
      });
    }
    const isWeakened = weakFactors >= 2 && strongFactors === 0;
    return {
      isWeakened,
      weakFactors,
      strongFactors,
      summaryEn: isWeakened ? 'Weakened by dignity/combustion/Shadbala' : (strongFactors > 0 ? 'Strong dignity/strength support' : 'Moderate planetary strength'),
      summaryHi: details.map(d => d.summaryHi).join(' | '),
      details
    };
  }

  function finalizeStatus({ formed, partial, weakened, cancelled, insufficient, dashaActivation }) {
    if (insufficient) return YOGA_STATUSES.INSUFFICIENT_EVIDENCE;
    if (cancelled) return YOGA_STATUSES.CANCELLED_OR_MODIFIED;
    if (weakened) return YOGA_STATUSES.WEAKENED;
    if (!formed && partial) return YOGA_STATUSES.PARTIALLY_FORMED;
    if (formed && dashaActivation && dashaActivation.activeNow) return YOGA_STATUSES.POTENTIALLY_ACTIVATED;
    if (formed) return YOGA_STATUSES.FORMED;
    return YOGA_STATUSES.INSUFFICIENT_EVIDENCE;
  }

  function buildExtendedYogaRecord({
    id, featureId, nameEn, nameHi, category, involvedPlanets, involvedHouses,
    explanationHi, formationConditions, weakeningConditions, actualChartConditions,
    dignityAndStrengthCheck, divisionalConfirmation, dashaActivation, status, sourceRef
  }) {
    return {
      id,
      featureId,
      nameEn,
      nameHi,
      category,
      status,
      statusHi: YOGA_STATUS_HI[status] || status,
      explanationHi,
      involvedPlanets: involvedPlanets.slice(),
      involvedHouses: involvedHouses.slice(),
      formationConditions,
      weakeningConditions: weakeningConditions.slice(),
      cancellationOrModificationFactors: weakeningConditions.slice(),
      actualChartConditions,
      dignityAndStrengthCheck,
      divisionalConfirmation,
      dashaActivation,
      sourceRef
    };
  }

  function isPlanetAfflictedByMalefics(planets, grahaDrishti, targetCode) {
    const target = planets[targetCode];
    if (!target) return [];
    const malefics = ['Sa', 'Ra', 'Ke', 'Ma'];
    const hits = [];
    for (const m of malefics) {
      if (m === targetCode || !planets[m]) continue;
      if (planets[m].house === target.house) {
        hits.push(`${planets[m].nameHi} की युति (H${target.house})`);
      } else if (grahaDrishti.byPlanet[m]?.aspectedPlanets.includes(targetCode)) {
        hits.push(`${planets[m].nameHi} (H${planets[m].house}) की दृष्टि`);
      }
    }
    return hits;
  }

  /* =========================================================================
   * 3. evaluateExtendedYogas(chart, gocharData = null)  [F38 + F39]
   * ========================================================================= */

  function evaluateExtendedYogas(chart, gocharData = null) {
    const structure = getStructure(chart);
    const dashaInfo = resolveCurrentDasha(chart);

    if (!structure.valid) {
      const insuff = buildExtendedYogaRecord({
        id: 'extended_yogas_insufficient',
        featureId: 'F38-F39',
        nameEn: 'Extended Parashari Yogas',
        nameHi: 'विस्तारित पाराशरी योग मूल्यांकन',
        category: 'System',
        involvedPlanets: [],
        involvedHouses: [],
        explanationHi: 'विस्तारित योगों के मूल्यांकन हेतु वैध लग्न एवं ग्रह स्थिति आवश्यक है।',
        formationConditions: { en: 'Valid Lagna and planetary placements required.', hi: 'वैध लग्न एवं ग्रह स्थिति आवश्यक है।' },
        weakeningConditions: [],
        actualChartConditions: { en: 'Chart Lagna or planets missing.', hi: 'कुंडली लग्न अथवा ग्रह डेटा अपर्याप्त है।' },
        dignityAndStrengthCheck: { summaryEn: 'Unavailable', summaryHi: 'अनुपलब्ध', details: [] },
        divisionalConfirmation: { d9: { available: false, confirmed: null, summaryHi: 'अनुपलब्ध' }, d10: { available: false, confirmed: null, summaryHi: 'अनुपलब्ध' }, overallHi: 'अनुपलब्ध' },
        dashaActivation: { activeNow: false, mdMatch: false, adMatch: false, pdMatch: false, currentDashaHi: 'अनुपलब्ध', gocharSupport: false, summaryHi: 'अनुपलब्ध' },
        status: YOGA_STATUSES.INSUFFICIENT_EVIDENCE,
        sourceRef: 'BPHS / Phaladeepika'
      });
      return {
        meta: {
          lagnaSignNum: null,
          lagnaSignHi: null,
          evaluatedAtIso: new Date().toISOString(),
          hasD9: false,
          hasD10: false,
          hasShadbala: false,
          hasDasha: false,
          hasGochar: Boolean(gocharData),
          features: ['F38', 'F39']
        },
        currentDasha: dashaInfo,
        yogas: [insuff],
        summary: {
          totalEvaluated: 1,
          byStatus: {
            'Formed': 0, 'Partially formed': 0, 'Weakened': 0,
            'Cancelled or modified': 0, 'Potentially activated': 0, 'Insufficient evidence': 1
          },
          formedCount: 0,
          partialCount: 0,
          weakenedCount: 0,
          cancelledCount: 0,
          activatedCount: 0,
          insufficientCount: 1
        }
      };
    }

    const { planets, houses, grahaDrishti, parivartanaYogas } = structure;
    const ascSign = structure.lagna.signNum;
    const moonSign = planets.Mo ? planets.Mo.signNum : null;
    const yogas = [];

    // -----------------------------------------------------------------------
    // 3.1 CHANDRA-MANGAL YOGA (F38)
    // -----------------------------------------------------------------------
    if (planets.Mo && planets.Ma) {
      const mo = planets.Mo;
      const ma = planets.Ma;
      const isConj = mo.signNum === ma.signNum;
      const isMutual7th = houseFrom(mo.signNum, ma.signNum) === 7;
      const isExchange = (parivartanaYogas || []).some(py => py.planets.includes('Mo') && py.planets.includes('Ma'));

      if (isConj || isMutual7th || isExchange) {
        const pCodes = ['Mo', 'Ma'];
        const strength = evaluatePlanetStrength(planets, pCodes);
        const modFactors = [];
        let weakened = strength.isWeakened;
        const partial = !isConj && !isExchange && isMutual7th;

        if (mo.dignity.code === 'debilitated' || ma.dignity.code === 'debilitated') {
          weakened = true;
          modFactors.push({
            en: 'Moon or Mars is debilitated, reducing wealth stability.',
            hi: 'चन्द्र अथवा मंगल नीचस्थ होने से योग बल क्षीण।'
          });
        }
        if (ma.combust) {
          weakened = true;
          modFactors.push({
            en: 'Mars is combust by Sun.',
            hi: 'मंगल सूर्य से अस्त होने के कारण फल में कमी।'
          });
        }
        if (DUSTHANA_HOUSES.has(mo.house) && DUSTHANA_HOUSES.has(ma.house)) {
          weakened = true;
          modFactors.push({
            en: 'Formed in Dusthana house(s) (6/8/12), causing financial fluctuations.',
            hi: 'दुस्थान (6/8/12) में निर्मित होने से धनार्जन में संघर्ष व उतार-चढ़ाव।'
          });
        }
        const nodalConj = (planets.Ra && (planets.Ra.house === mo.house || planets.Ra.house === ma.house)) ||
                          (planets.Ke && (planets.Ke.house === mo.house || planets.Ke.house === ma.house));
        if (nodalConj) {
          modFactors.push({
            en: 'Rahu/Ketu nodal association modifies Chandra-Mangal expression.',
            hi: 'राहु/केतु युति से चन्द्र-मंगल योग में तीव्रता व संशोधन।'
          });
        }

        const relationHi = isConj
          ? `भाव H${mo.house} (${mo.signHi}) में युति`
          : (isExchange ? `H${mo.house} ↔ H${ma.house} राशि परिवर्तन` : `H${mo.house} व H${ma.house} से समसप्तक (परस्पर 7वीं दृष्टि)`);
        const divConf = checkDivisional(chart, pCodes);
        const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
        const status = finalizeStatus({
          formed: !partial,
          partial,
          weakened,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildExtendedYogaRecord({
          id: 'chandra_mangal',
          featureId: 'F38',
          nameEn: 'Chandra-Mangal Yoga',
          nameHi: 'चन्द्र-मंगल योग',
          category: 'Chandra',
          involvedPlanets: pCodes,
          involvedHouses: [...new Set([mo.house, ma.house])],
          explanationHi: `चन्द्रमा व मंगल के ${relationHi} से चन्द्र-मंगल योग बनता है। यह साहस, व्यावसायिक चातुर्य एवं स्व-प्रयास से धनार्जन की क्षमता देता है।`,
          formationConditions: {
            en: 'Moon and Mars conjunct in the same sign, in sign exchange, or in mutual 7th aspect.',
            hi: 'चन्द्रमा व मंगल एक ही राशि में युत हों, राशि परिवर्तन में हों अथवा परस्पर सप्तम दृष्टि संबंध में हों।'
          },
          weakeningConditions: modFactors,
          actualChartConditions: {
            en: `Moon (H${mo.house}, ${SIGN_NAMES_EN[mo.signNum]}) and Mars (H${ma.house}, ${SIGN_NAMES_EN[ma.signNum]}) linked via ${isConj ? 'conjunction' : (isExchange ? 'Parivartana' : 'mutual 7th aspect')}.`,
            hi: `चन्द्रमा (H${mo.house}, ${mo.signHi}) व मंगल (H${ma.house}, ${ma.signHi}) के मध्य ${relationHi}।`
          },
          dignityAndStrengthCheck: strength,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status,
          sourceRef: 'BPHS Ch. 37 / Phaladeepika Ch. 6 (Chandra-Mangal Yoga)'
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 3.2 SUNAPHA, ANAPHA, DURUDHARA YOGAS (F39)
    // -----------------------------------------------------------------------
    if (planets.Mo) {
      const mo = planets.Mo;
      const h2FromMoSign = (mo.signNum % 12) + 1;
      const h12FromMoSign = ((mo.signNum + 10) % 12) + 1;
      const h2FromMo = houseFrom(ascSign, h2FromMoSign);
      const h12FromMo = houseFrom(ascSign, h12FromMoSign);

      const in2nd = MOON_FLANK_PLANETS.filter(c => planets[c] && planets[c].signNum === h2FromMoSign);
      const in12th = MOON_FLANK_PLANETS.filter(c => planets[c] && planets[c].signNum === h12FromMoSign);

      if (in2nd.length > 0 && in12th.length > 0) {
        // DURUDHARA YOGA
        const pCodes = ['Mo', ...in2nd, ...in12th];
        const flankCodes = [...in2nd, ...in12th];
        const strength = evaluatePlanetStrength(planets, pCodes);
        const modFactors = [];
        let weakened = strength.isWeakened;
        const debilOrCombust = flankCodes.filter(c => planets[c].dignity.code === 'debilitated' || planets[c].combust);
        if (debilOrCombust.length === flankCodes.length) {
          weakened = true;
          modFactors.push({
            en: 'All flanking planets in 2nd/12th from Moon are debilitated or combust.',
            hi: 'चन्द्र के दोनों ओर स्थित ग्रह नीचस्थ अथवा अस्त हैं।'
          });
        } else if (debilOrCombust.length > 0) {
          modFactors.push({
            en: `Flanking planet(s) ${debilOrCombust.join(', ')} debilitated/combust.`,
            hi: `पार्श्व ग्रह ${debilOrCombust.map(c => planets[c].nameHi).join(', ')} नीचस्थ या अस्त होने से आंशिक दुर्बलता।`
          });
        }
        const hasBeneficFlank = flankCodes.some(c => planets[c].naturalNature === 'Benefic');
        if (!hasBeneficFlank) {
          modFactors.push({
            en: 'Only natural malefics flank Moon; results come through struggle and effort.',
            hi: 'केवल नैसर्गिक पाप ग्रहों से दुरुधरा बनने पर परिश्रम व संघर्ष के साथ फल।'
          });
        }

        const divConf = checkDivisional(chart, pCodes);
        const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
        const status = finalizeStatus({
          formed: true,
          partial: false,
          weakened,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildExtendedYogaRecord({
          id: 'durudhara',
          featureId: 'F39',
          nameEn: 'Durudhara Yoga',
          nameHi: 'दुरुधरा योग',
          category: 'Chandra',
          involvedPlanets: pCodes,
          involvedHouses: [...new Set([mo.house, h2FromMo, h12FromMo])],
          explanationHi: `चन्द्रमा (H${mo.house}) के द्वितीय भाव (H${h2FromMo}) में ${in2nd.map(c => planets[c].nameHi).join(', ')} तथा द्वादश भाव (H${h12FromMo}) में ${in12th.map(c => planets[c].nameHi).join(', ')} स्थित होने से दुरुधरा योग बना है। यह साधन-सम्पन्नता, नेतृत्व, दानशीलता एवं स्थिर समृद्धि प्रदान करता है।`,
          formationConditions: {
            en: 'Planets other than Sun, Rahu, and Ketu placed in both 2nd and 12th houses from Moon.',
            hi: 'सूर्य, राहु व केतु के अतिरिक्त ग्रह चन्द्रमा से द्वितीय व द्वादश दोनों भावों में स्थित हों।'
          },
          weakeningConditions: modFactors,
          actualChartConditions: {
            en: `2nd from Moon: ${in2nd.join(', ')} (H${h2FromMo}); 12th from Moon: ${in12th.join(', ')} (H${h12FromMo}).`,
            hi: `चन्द्र से द्वितीय (H${h2FromMo}): ${in2nd.map(c => planets[c].nameHi).join(', ')}; चन्द्र से द्वादश (H${h12FromMo}): ${in12th.map(c => planets[c].nameHi).join(', ')}।`
          },
          dignityAndStrengthCheck: strength,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status,
          sourceRef: 'BPHS Ch. 37 / Phaladeepika Ch. 6 (Durudhara Yoga)'
        }));
      } else if (in2nd.length > 0) {
        // SUNAPHA YOGA
        const pCodes = ['Mo', ...in2nd];
        const strength = evaluatePlanetStrength(planets, pCodes);
        const modFactors = [];
        let weakened = strength.isWeakened;
        const weakFlank = in2nd.filter(c => planets[c].dignity.code === 'debilitated' || planets[c].combust);
        if (weakFlank.length === in2nd.length) {
          weakened = true;
          modFactors.push({
            en: 'Planet(s) in 2nd from Moon are debilitated or combust.',
            hi: 'चन्द्र से द्वितीय भावस्थ ग्रह नीचस्थ अथवा अस्त हैं।'
          });
        }

        const divConf = checkDivisional(chart, pCodes);
        const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
        const status = finalizeStatus({
          formed: true,
          partial: false,
          weakened,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildExtendedYogaRecord({
          id: 'sunapha',
          featureId: 'F39',
          nameEn: 'Sunapha Yoga',
          nameHi: 'सुनफा योग',
          category: 'Chandra',
          involvedPlanets: pCodes,
          involvedHouses: [...new Set([mo.house, h2FromMo])],
          explanationHi: `चन्द्रमा से द्वितीय भाव (H${h2FromMo}) में ${in2nd.map(c => planets[c].nameHi).join(', ')} की उपस्थिति से सुनफा योग बना है। यह स्व-अर्जित संपत्ति, बुद्धिमत्ता एवं समाज में प्रतिष्ठा देता है।`,
          formationConditions: {
            en: 'Planet(s) other than Sun, Rahu, and Ketu placed in the 2nd house from Moon (with 12th empty).',
            hi: 'सूर्य, राहु व केतु के अतिरिक्त कोई ग्रह चन्द्रमा से द्वितीय भाव में स्थित हो (द्वादश रिक्त हो)।'
          },
          weakeningConditions: modFactors,
          actualChartConditions: {
            en: `${in2nd.join(', ')} placed in 2nd from Moon (H${h2FromMo}, ${SIGN_NAMES_EN[h2FromMoSign]}).`,
            hi: `चन्द्रमा से द्वितीय भाव H${h2FromMo} (${SIGN_NAMES_HI[h2FromMoSign]}) में ${in2nd.map(c => planets[c].nameHi).join(', ')} स्थित।`
          },
          dignityAndStrengthCheck: strength,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status,
          sourceRef: 'BPHS Ch. 37 / Phaladeepika Ch. 6 (Sunapha Yoga)'
        }));
      } else if (in12th.length > 0) {
        // ANAPHA YOGA
        const pCodes = ['Mo', ...in12th];
        const strength = evaluatePlanetStrength(planets, pCodes);
        const modFactors = [];
        let weakened = strength.isWeakened;
        const weakFlank = in12th.filter(c => planets[c].dignity.code === 'debilitated' || planets[c].combust);
        if (weakFlank.length === in12th.length) {
          weakened = true;
          modFactors.push({
            en: 'Planet(s) in 12th from Moon are debilitated or combust.',
            hi: 'चन्द्र से द्वादश भावस्थ ग्रह नीचस्थ अथवा अस्त हैं।'
          });
        }

        const divConf = checkDivisional(chart, pCodes);
        const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
        const status = finalizeStatus({
          formed: true,
          partial: false,
          weakened,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildExtendedYogaRecord({
          id: 'anapha',
          featureId: 'F39',
          nameEn: 'Anapha Yoga',
          nameHi: 'अनफा योग',
          category: 'Chandra',
          involvedPlanets: pCodes,
          involvedHouses: [...new Set([mo.house, h12FromMo])],
          explanationHi: `चन्द्रमा से द्वादश भाव (H${h12FromMo}) में ${in12th.map(c => planets[c].nameHi).join(', ')} स्थित होने से अनफा योग बना है। यह उत्तम स्वास्थ्य, सौम्य व्यक्तित्व, यश एवं आत्म-नियंत्रण देता है।`,
          formationConditions: {
            en: 'Planet(s) other than Sun, Rahu, and Ketu placed in the 12th house from Moon (with 2nd empty).',
            hi: 'सूर्य, राहु व केतु के अतिरिक्त कोई ग्रह चन्द्रमा से द्वादश भाव में स्थित हो (द्वितीय रिक्त हो)।'
          },
          weakeningConditions: modFactors,
          actualChartConditions: {
            en: `${in12th.join(', ')} placed in 12th from Moon (H${h12FromMo}, ${SIGN_NAMES_EN[h12FromMoSign]}).`,
            hi: `चन्द्रमा से द्वादश भाव H${h12FromMo} (${SIGN_NAMES_HI[h12FromMoSign]}) में ${in12th.map(c => planets[c].nameHi).join(', ')} स्थित।`
          },
          dignityAndStrengthCheck: strength,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status,
          sourceRef: 'BPHS Ch. 37 / Phaladeepika Ch. 6 (Anapha Yoga)'
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 3.3 ADHI YOGA (Benefics in 6/7/8 from Moon or Lagna) (F39)
    // -----------------------------------------------------------------------
    {
      const adhiBenefics = ['Ju', 'Ve', 'Me'].filter(c => planets[c] && planets[c].naturalNature === 'Benefic');
      const fromMoonHits = moonSign
        ? adhiBenefics.filter(c => [6, 7, 8].includes(houseFrom(moonSign, planets[c].signNum)))
        : [];
      const fromLagnaHits = adhiBenefics.filter(c => [6, 7, 8].includes(planets[c].house));

      const useMoon = fromMoonHits.length >= fromLagnaHits.length && fromMoonHits.length > 0;
      const hits = useMoon ? fromMoonHits : fromLagnaHits;

      if (hits.length > 0) {
        const refLabelHi = useMoon ? 'चन्द्रमा से' : 'लग्न से';
        const refLabelEn = useMoon ? 'from Moon' : 'from Lagna';
        const pCodes = useMoon ? ['Mo', ...hits] : hits.slice();
        const strength = evaluatePlanetStrength(planets, hits);
        const modFactors = [];

        // Check malefic occupation in the same 6/7/8 houses
        const hitHouses = new Set(hits.map(c => planets[c].house));
        const maleficsInAdhi = ['Ma', 'Sa', 'Ra', 'Ke'].filter(m => planets[m] && hitHouses.has(planets[m].house));
        if (maleficsInAdhi.length > 0) {
          modFactors.push({
            en: `Malefic(s) ${maleficsInAdhi.join(', ')} occupy the Adhi Yoga houses, diluting purity.`,
            hi: `अधि योग के भावों में पाप ग्रह (${maleficsInAdhi.map(m => planets[m].nameHi).join(', ')}) की युति से शुद्धता में कमी।`
          });
        }
        const combustOrDebil = hits.filter(c => planets[c].combust || planets[c].dignity.code === 'debilitated');
        if (combustOrDebil.length > 0) {
          modFactors.push({
            en: `Benefic(s) ${combustOrDebil.join(', ')} debilitated or combust.`,
            hi: `शुभ ग्रह ${combustOrDebil.map(c => planets[c].nameHi).join(', ')} नीचस्थ अथवा अस्त।`
          });
        }

        const isFull = hits.length >= 2 && maleficsInAdhi.length === 0;
        const isPartial = hits.length === 1 || (hits.length >= 2 && maleficsInAdhi.length > 0);
        const weakened = strength.isWeakened || combustOrDebil.length === hits.length;

        const divConf = checkDivisional(chart, hits);
        const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
        const status = finalizeStatus({
          formed: isFull,
          partial: !isFull && isPartial,
          weakened,
          cancelled: false,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildExtendedYogaRecord({
          id: 'adhi_yoga',
          featureId: 'F39',
          nameEn: useMoon ? 'Chandra Adhi Yoga' : 'Lagna Adhi Yoga',
          nameHi: useMoon ? 'चन्द्र अधि योग' : 'लग्न अधि योग',
          category: 'Leadership',
          involvedPlanets: pCodes,
          involvedHouses: [...hitHouses],
          explanationHi: `${refLabelHi} 6, 7, 8 भावों में नैसर्गिक शुभ ग्रह (${hits.map(c => planets[c].nameHi).join(', ')}) स्थित होने से अधि योग बना है। यह नेतृत्व क्षमता, विश्वसनीयता, दीर्घायु व उच्च पद-प्रतिष्ठा प्रदान करता है।`,
          formationConditions: {
            en: 'Natural benefics (Jupiter, Venus, unafflicted Mercury) placed in the 6th, 7th, and 8th houses from Moon or Lagna.',
            hi: 'चन्द्रमा अथवा लग्न से 6, 7 एवं 8वें भाव में नैसर्गिक शुभ ग्रह (गुरु, शुक्र, अपीड़ित बुध) स्थित हों।'
          },
          weakeningConditions: modFactors,
          actualChartConditions: {
            en: `Benefic(s) ${hits.join(', ')} placed in 6/7/8 ${refLabelEn} (Lagna H${[...hitHouses].join('/H')}).`,
            hi: `${refLabelHi} 6/7/8 भावों में शुभ ग्रह: ${hits.map(c => `${planets[c].nameHi} (H${planets[c].house})`).join(', ')}।`
          },
          dignityAndStrengthCheck: strength,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status,
          sourceRef: 'BPHS Ch. 37 / Phaladeepika Ch. 6 (Adhi Yoga)'
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 3.4 AMALA YOGA (Natural benefic in 10th from Lagna or Moon) (F39)
    // -----------------------------------------------------------------------
    {
      const tenthFromLagnaSign = ((ascSign - 1 + 9) % 12) + 1;
      const tenthFromMoonSign = moonSign ? ((moonSign - 1 + 9) % 12) + 1 : null;

      function inspectTenth(signNum) {
        if (!signNum) return { benefics: [], malefics: [], house: null };
        const occ = Object.keys(planets).filter(c => planets[c].signNum === signNum);
        const benefics = occ.filter(c => planets[c].naturalNature === 'Benefic');
        const malefics = occ.filter(c => planets[c].naturalNature === 'Malefic');
        return { benefics, malefics, house: houseFrom(ascSign, signNum) };
      }

      const tLagna = inspectTenth(tenthFromLagnaSign);
      const tMoon = inspectTenth(tenthFromMoonSign);
      const hasLagnaAmala = tLagna.benefics.length > 0;
      const hasMoonAmala = tMoon.benefics.length > 0;

      if (hasLagnaAmala || hasMoonAmala) {
        // Prefer pure (no malefic) Amala if one is pure and the other is spoiled
        const lagnaPure = hasLagnaAmala && tLagna.malefics.length === 0;
        const moonPure = hasMoonAmala && tMoon.malefics.length === 0;
        const useLagna = lagnaPure || (!moonPure && hasLagnaAmala);
        const chosen = useLagna ? tLagna : tMoon;
        const refHi = useLagna ? 'लग्न से दशम भाव' : 'चन्द्र से दशम भाव';
        const refEn = useLagna ? '10th from Lagna' : '10th from Moon';

        const pCodes = chosen.benefics.slice();
        const strength = evaluatePlanetStrength(planets, pCodes);
        const modFactors = [];
        const cancelled = chosen.malefics.length > 0;

        if (cancelled) {
          modFactors.push({
            en: `Malefic(s) ${chosen.malefics.join(', ')} also occupy the ${refEn}, cancelling strict Amala (spotless) purity.`,
            hi: `${refHi} में पाप ग्रह (${chosen.malefics.map(c => planets[c].nameHi).join(', ')}) की युति से शुद्ध अमला योग भंग/परिवर्तित।`
          });
        }
        const weakBen = pCodes.filter(c => planets[c].dignity.code === 'debilitated' || planets[c].combust);
        if (weakBen.length > 0) {
          modFactors.push({
            en: `Benefic ${weakBen.join(', ')} is debilitated or combust.`,
            hi: `शुभ ग्रह ${weakBen.map(c => planets[c].nameHi).join(', ')} नीचस्थ या अस्त है।`
          });
        }

        const divConf = checkDivisional(chart, pCodes);
        const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
        const status = finalizeStatus({
          formed: !cancelled,
          partial: false,
          weakened: !cancelled && (strength.isWeakened || weakBen.length === pCodes.length),
          cancelled,
          insufficient: false,
          dashaActivation: dashaAct
        });

        yogas.push(buildExtendedYogaRecord({
          id: 'amala_yoga',
          featureId: 'F39',
          nameEn: 'Amala Yoga',
          nameHi: 'अमला योग',
          category: 'Fame',
          involvedPlanets: pCodes,
          involvedHouses: [chosen.house],
          explanationHi: `${refHi} (H${chosen.house}) में नैसर्गिक शुभ ग्रह (${pCodes.map(c => planets[c].nameHi).join(', ')}) स्थित होने से अमला योग बनता है। यह निर्मल कीर्ति, नैतिक आचरण, स्थायी प्रतिष्ठा एवं शुभ कर्मफल देता है।`,
          formationConditions: {
            en: 'Only natural benefic planet(s) occupying the 10th house from Lagna or Moon without malefic association.',
            hi: 'लग्न अथवा चन्द्रमा से दशम भाव में केवल नैसर्गिक शुभ ग्रह स्थित हों (पाप ग्रह युति न हो)।'
          },
          weakeningConditions: modFactors,
          actualChartConditions: {
            en: `Benefic(s) ${pCodes.join(', ')} in ${refEn} (H${chosen.house})${cancelled ? ` alongside malefic(s) ${chosen.malefics.join(', ')}` : ' without malefics'}.`,
            hi: `${refHi} (H${chosen.house}) में शुभ ग्रह ${pCodes.map(c => planets[c].nameHi).join(', ')}${cancelled ? ` के साथ पाप ग्रह ${chosen.malefics.map(c => planets[c].nameHi).join(', ')}` : ' पाप-रहित स्थित'}।`
          },
          dignityAndStrengthCheck: strength,
          divisionalConfirmation: divConf,
          dashaActivation: dashaAct,
          status,
          sourceRef: 'Phaladeepika Ch. 6 (Amala Yoga) / BPHS Ch. 36'
        }));
      }
    }

    // -----------------------------------------------------------------------
    // 3.5 SARASWATI YOGA (Ju/Ve/Me in Kendra/Trikona/2nd + strong Ju) (F39)
    // -----------------------------------------------------------------------
    if (planets.Ju && planets.Ve && planets.Me) {
      const ju = planets.Ju;
      const ve = planets.Ve;
      const me = planets.Me;
      const eligible = ['Ju', 'Ve', 'Me'].filter(c => SARASWATI_HOUSES.has(planets[c].house));

      if (eligible.length >= 2) {
        const allThreePlaced = eligible.length === 3;
        const juStrong = (isFavorableDignity(ju.dignity.code) || (ju.shadbala && ju.shadbala.isStrong === true)) &&
                         ju.dignity.code !== 'debilitated' && !ju.combust;
        const juVeryStrong = isStrongDignity(ju.dignity.code) || ju.vargottama || (ju.shadbala && ju.shadbala.ratio >= 1.0);

        // Only emit if all 3 are in eligible houses, OR 2 are in eligible houses with very strong Jupiter
        if (allThreePlaced || (eligible.length === 2 && SARASWATI_HOUSES.has(ju.house) && juVeryStrong)) {
          const pCodes = ['Ju', 'Ve', 'Me'];
          const strength = evaluatePlanetStrength(planets, pCodes);
          const modFactors = [];

          if (!allThreePlaced) {
            const missing = pCodes.filter(c => !eligible.includes(c));
            modFactors.push({
              en: `${missing.map(c => PLANET_META[c].nameEn).join(', ')} is outside Kendra/Trikona/2nd house.`,
              hi: `${missing.map(c => PLANET_META[c].nameHi).join(', ')} केंद्र/त्रिकोण/द्वितीय भाव से बाहर है।`
            });
          }
          if (!juStrong) {
            modFactors.push({
              en: `Jupiter (${ju.dignity.code}${ju.combust ? ', combust' : ''}) lacks classical strength required for full Saraswati Yoga.`,
              hi: `गुरु (${ju.dignity.labelHi}${ju.combust ? ', अस्त' : ''}) पूर्ण बलवान न होने से सरस्वती योग का प्रभाव सीमित।`
            });
          }
          if (me.combust || ve.combust || me.dignity.code === 'debilitated' || ve.dignity.code === 'debilitated') {
            modFactors.push({
              en: 'Mercury or Venus is combust or debilitated.',
              hi: 'बुध अथवा शुक्र के अस्त या नीचस्थ होने से योग में आंशिक दुर्बलता।'
            });
          }

          const weakened = ju.dignity.code === 'debilitated' || ju.combust || strength.isWeakened;
          const formed = allThreePlaced && juStrong && !weakened;
          const partial = !formed && !weakened;

          const divConf = checkDivisional(chart, pCodes);
          const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
          const status = finalizeStatus({
            formed,
            partial,
            weakened,
            cancelled: false,
            insufficient: false,
            dashaActivation: dashaAct
          });

          yogas.push(buildExtendedYogaRecord({
            id: 'saraswati_yoga',
            featureId: 'F39',
            nameEn: 'Saraswati Yoga',
            nameHi: 'सरस्वती योग',
            category: 'Knowledge',
            involvedPlanets: pCodes,
            involvedHouses: [...new Set([ju.house, ve.house, me.house])],
            explanationHi: `गुरु (H${ju.house}, ${ju.dignity.labelHi}), शुक्र (H${ve.house}) एवं बुध (H${me.house}) के केंद्र/त्रिकोण/द्वितीय भाव संयोग से सरस्वती योग बना है। यह विद्वत्ता, शास्त्रज्ञान, वाक्पटुता, लेखन व कला-कौशल प्रदान करता है।`,
            formationConditions: {
              en: 'Jupiter, Venus, and Mercury placed in Kendra (1/4/7/10), Trikona (1/5/9), or 2nd house, with Jupiter strong in own/exalted/friendly sign.',
              hi: 'गुरु, शुक्र व बुध केंद्र (1/4/7/10), त्रिकोण (1/5/9) अथवा द्वितीय भाव में स्थित हों तथा गुरु स्वराशि/उच्च/मित्र राशि में बली हो।'
            },
            weakeningConditions: modFactors,
            actualChartConditions: {
              en: `Ju H${ju.house} (${ju.dignity.code}), Ve H${ve.house} (${ve.dignity.code}), Me H${me.house} (${me.dignity.code}).`,
              hi: `गुरु H${ju.house} (${ju.signHi}, ${ju.dignity.labelHi}), शुक्र H${ve.house} (${ve.signHi}), बुध H${me.house} (${me.signHi})।`
            },
            dignityAndStrengthCheck: strength,
            divisionalConfirmation: divConf,
            dashaActivation: dashaAct,
            status,
            sourceRef: 'Phaladeepika Ch. 6 (Saraswati Yoga) / BPHS'
          }));
        }
      }
    }

    // -----------------------------------------------------------------------
    // 3.6 BUDHADITYA YOGA (with explicit combustion weakness check) (F39)
    // -----------------------------------------------------------------------
    if (planets.Su && planets.Me && planets.Su.signNum === planets.Me.signNum) {
      const su = planets.Su;
      const me = planets.Me;
      const pCodes = ['Su', 'Me'];
      const strength = evaluatePlanetStrength(planets, pCodes);
      const orb = angularDistance(su.longitudeDeg, me.longitudeDeg);
      const modFactors = [];

      const rawCombust = chart?.planets?.Me?.combust;
      const combustionThreshold = me.retrograde ? 12.0 : 14.0;
      const isDeepCombust = orb !== null && orb <= 3.0;
      const isCombust = Boolean(me.combust) || isDeepCombust || (rawCombust === undefined && orb !== null && orb <= combustionThreshold);

      let weakened = strength.isWeakened;
      let partial = false;

      if (isDeepCombust) {
        weakened = true;
        modFactors.push({
          en: `Mercury is deeply combust (orb ${orb.toFixed(2)}° from Sun), severely weakening Budhaditya Yoga.`,
          hi: `बुध सूर्य से अत्यंत निकट (${orb.toFixed(2)}°) पूर्ण अस्त है, जिससे बुधादित्य योग अत्यधिक दुर्बल हो जाता है।`
        });
      } else if (isCombust) {
        weakened = true;
        modFactors.push({
          en: `Mercury is combust${orb !== null ? ` (${orb.toFixed(2)}° from Sun)` : ''}, weakening intellectual clarity of the yoga.`,
          hi: `बुध सूर्य से अस्त${orb !== null ? ` (${orb.toFixed(2)}° अंतर)` : ''} होने के कारण योग क्षीण।`
        });
      }
      if (DUSTHANA_HOUSES.has(su.house)) {
        partial = true;
        modFactors.push({
          en: `Formed in Dusthana H${su.house}, limiting outward prominence.`,
          hi: `दुस्थान भाव H${su.house} में बनने से योग का प्रभाव सीमित।`
        });
      }
      if (su.dignity.code === 'debilitated' || me.dignity.code === 'debilitated') {
        weakened = true;
        modFactors.push({
          en: 'Sun or Mercury is debilitated in this sign.',
          hi: 'सूर्य अथवा बुध नीचस्थ होने से फल में कमी।'
        });
      }

      const divConf = checkDivisional(chart, pCodes);
      const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
      const status = finalizeStatus({
        formed: !partial,
        partial,
        weakened,
        cancelled: false,
        insufficient: false,
        dashaActivation: dashaAct
      });

      yogas.push(buildExtendedYogaRecord({
        id: 'budhaditya_extended',
        featureId: 'F39',
        nameEn: 'Budhaditya Yoga',
        nameHi: 'बुधादित्य योग',
        category: 'Solar',
        involvedPlanets: pCodes,
        involvedHouses: [su.house],
        explanationHi: `भाव H${su.house} (${su.signHi}) में सूर्य-बुध युति से बुधादित्य योग बना है${orb !== null ? ` (अंश अंतर ${orb.toFixed(2)}°)` : ''}। ${isCombust ? 'बुध अस्त होने के कारण योग दुर्बल है।' : 'अस्त दोष से मुक्त होने पर यह तीक्ष्ण बुद्धि, संवाद कौशल व प्रशासनिक दक्षता देता है।'}`,
        formationConditions: {
          en: 'Sun and Mercury conjunct in the same sign/house, with Mercury free from combustion and affliction.',
          hi: 'सूर्य व बुध एक ही राशि/भाव में युत हों तथा बुध अस्त अथवा नीचस्थ न हो।'
        },
        weakeningConditions: modFactors,
        actualChartConditions: {
          en: `Sun and Mercury conjunct in H${su.house} (${SIGN_NAMES_EN[su.signNum]})${orb !== null ? `, orb ${orb.toFixed(2)}°` : ''}; combust=${isCombust}.`,
          hi: `सूर्य व बुध भाव H${su.house} (${su.signHi}) में युत${orb !== null ? ` (अंतर ${orb.toFixed(2)}°)` : ''}; अस्त स्थिति: ${isCombust ? 'हाँ' : 'नहीं'}।`
        },
        dignityAndStrengthCheck: strength,
        divisionalConfirmation: divConf,
        dashaActivation: dashaAct,
        status,
        sourceRef: 'Phaladeepika Ch. 6 / BPHS (Budhaditya Yoga)'
      }));
    }

    // -----------------------------------------------------------------------
    // 3.7 LAKSHMI YOGA (9L strong in Kendra/Trikona + Lagna lord strong) (F39)
    // -----------------------------------------------------------------------
    {
      const l9Code = houses[8]?.lordCode;
      const l1Code = structure.lagna.lordCode;
      const l9 = l9Code ? planets[l9Code] : null;
      const l1 = l1Code ? planets[l1Code] : null;

      if (l9 && l1) {
        const l9InKT = KENDRA_HOUSES.has(l9.house) || TRIKONA_HOUSES.has(l9.house);
        const l9StrongDig = isStrongDignity(l9.dignity.code);
        const l1Strong = (KENDRA_HOUSES.has(l1.house) || TRIKONA_HOUSES.has(l1.house) || isStrongDignity(l1.dignity.code)) &&
                         !DUSTHANA_HOUSES.has(l1.house) && l1.dignity.code !== 'debilitated' && !l1.combust;

        if (l9InKT && (l9StrongDig || l1Strong)) {
          const pCodes = l9Code === l1Code ? [l1Code] : [l9Code, l1Code];
          const strength = evaluatePlanetStrength(planets, pCodes);
          const modFactors = [];

          if (!l9StrongDig) {
            modFactors.push({
              en: `9th lord ${l9.nameEn} is in Kendra/Trikona (H${l9.house}) but not in own/Mooltrikona/exalted sign (${l9.dignity.code}).`,
              hi: `नवमेश ${l9.nameHi} केंद्र/त्रिकोण (H${l9.house}) में है किंतु स्वराशि/मूलत्रिकोण/उच्च (${l9.dignity.labelHi}) में नहीं है।`
            });
          }
          if (!l1Strong) {
            modFactors.push({
              en: `Lagna lord ${l1.nameEn} (H${l1.house}, ${l1.dignity.code}${l1.combust ? ', combust' : ''}) lacks classical strength.`,
              hi: `लग्नेश ${l1.nameHi} (H${l1.house}, ${l1.dignity.labelHi}${l1.combust ? ', अस्त' : ''}) पर्याप्त बलवान नहीं है।`
            });
          }
          if (l9.combust || l9.dignity.code === 'debilitated') {
            modFactors.push({
              en: `9th lord ${l9.nameEn} is combust or debilitated.`,
              hi: `नवमेश ${l9.nameHi} अस्त अथवा नीचस्थ है।`
            });
          }

          const weakened = l9.combust || l9.dignity.code === 'debilitated' || l1.dignity.code === 'debilitated' || l1.combust || DUSTHANA_HOUSES.has(l1.house);
          const formed = l9InKT && l9StrongDig && l1Strong && !weakened;
          const partial = !formed && !weakened && l9InKT && (l9StrongDig || l1Strong);

          if (formed || partial || (l9InKT && l9StrongDig)) {
            const divConf = checkDivisional(chart, pCodes);
            const dashaAct = checkActivation(dashaInfo, gocharData, pCodes, moonSign);
            const status = finalizeStatus({
              formed,
              partial,
              weakened,
              cancelled: false,
              insufficient: false,
              dashaActivation: dashaAct
            });

            yogas.push(buildExtendedYogaRecord({
              id: 'lakshmi_yoga',
              featureId: 'F39',
              nameEn: 'Lakshmi Yoga',
              nameHi: 'लक्ष्मी योग',
              category: 'Wealth',
              involvedPlanets: pCodes,
              involvedHouses: [...new Set([l9.house, l1.house])],
              explanationHi: `नवमेश ${l9.nameHi} (H${l9.house}, ${l9.dignity.labelHi}) एवं लग्नेश ${l1.nameHi} (H${l1.house}, ${l1.dignity.labelHi}) की सुदृढ़ स्थिति से लक्ष्मी योग बनता है। यह भाग्योदय, स्थायी ऐश्वर्य, वाहन-संपदा व सम्मान प्रदान करता है।`,
              formationConditions: {
                en: '9th lord placed in Kendra or Trikona in own, Mooltrikona, or exalted sign, and Lagna lord strong.',
                hi: 'नवमेश केंद्र अथवा त्रिकोण में स्वराशि/मूलत्रिकोण/उच्च का हो तथा लग्नेश भी बलवान हो।'
              },
              weakeningConditions: modFactors,
              actualChartConditions: {
                en: `9L ${l9.nameEn} in H${l9.house} (${SIGN_NAMES_EN[l9.signNum]}, ${l9.dignity.code}); 1L ${l1.nameEn} in H${l1.house} (${SIGN_NAMES_EN[l1.signNum]}, ${l1.dignity.code}).`,
                hi: `नवमेश ${l9.nameHi} H${l9.house} (${l9.signHi}, ${l9.dignity.labelHi}); लग्नेश ${l1.nameHi} H${l1.house} (${l1.signHi}, ${l1.dignity.labelHi})।`
              },
              dignityAndStrengthCheck: strength,
              divisionalConfirmation: divConf,
              dashaActivation: dashaAct,
              status,
              sourceRef: 'Phaladeepika Ch. 6 (Lakshmi Yoga) / BPHS Ch. 36'
            }));
          }
        }
      }
    }

    // Build summary counts across all 6 canonical statuses
    const byStatus = {
      'Formed': 0,
      'Partially formed': 0,
      'Weakened': 0,
      'Cancelled or modified': 0,
      'Potentially activated': 0,
      'Insufficient evidence': 0
    };
    for (const y of yogas) {
      if (Object.prototype.hasOwnProperty.call(byStatus, y.status)) {
        byStatus[y.status]++;
      }
    }

    return {
      meta: {
        lagnaSignNum: ascSign,
        lagnaSignHi: SIGN_NAMES_HI[ascSign],
        evaluatedAtIso: new Date().toISOString(),
        hasD9: Boolean(chart?.vargas?.D9 && normSign(chart.vargas.D9.lagnaSignNum)),
        hasD10: Boolean(chart?.vargas?.D10 && normSign(chart.vargas.D10.lagnaSignNum)),
        hasShadbala: Boolean(chart?.shadbala && Object.keys(chart.shadbala).length > 0),
        hasDasha: dashaInfo.available,
        hasGochar: Boolean(gocharData),
        features: ['F38', 'F39']
      },
      currentDasha: dashaInfo,
      yogas,
      summary: {
        totalEvaluated: yogas.length,
        byStatus,
        formedCount: byStatus['Formed'],
        partialCount: byStatus['Partially formed'],
        weakenedCount: byStatus['Weakened'],
        cancelledCount: byStatus['Cancelled or modified'],
        activatedCount: byStatus['Potentially activated'],
        insufficientCount: byStatus['Insufficient evidence']
      }
    };
  }

  /* =========================================================================
   * 4. evaluateClassicalDoshas(chart)  [F40]
   * ========================================================================= */

  function evaluateClassicalDoshas(chart) {
    const structure = getStructure(chart);
    if (!structure.valid) {
      return {
        meta: {
          lagnaSignNum: null,
          lagnaSignHi: null,
          evaluatedAtIso: new Date().toISOString(),
          feature: 'F40'
        },
        doshas: [],
        summary: {
          totalEvaluated: 0,
          presentCount: 0,
          activeCount: 0,
          cancelledCount: 0
        },
        errorHi: 'दोष विश्लेषण हेतु वैध लग्न एवं ग्रह स्थिति आवश्यक है।'
      };
    }

    const { planets, houses, grahaDrishti } = structure;
    const ascSign = structure.lagna.signNum;
    const moonSign = planets.Mo ? planets.Mo.signNum : null;
    const doshas = [];

    // -----------------------------------------------------------------------
    // 4.1 MANGAL DOSHA (1/2/4/7/8/12 from Lagna & Moon + Classical Bhanga)
    // -----------------------------------------------------------------------
    {
      const ma = planets.Ma || null;
      const conditionsHi = [];
      const exceptionsHi = [];
      let present = false;
      let cancelled = false;
      let severityHi = 'दोष नहीं';

      if (ma) {
        const fromLagna = MANGAL_DOSHA_HOUSES.has(ma.house);
        const fromMoonHouse = moonSign ? houseFrom(moonSign, ma.signNum) : null;
        const fromMoon = Boolean(fromMoonHouse && MANGAL_DOSHA_HOUSES.has(fromMoonHouse));
        present = fromLagna || fromMoon;

        if (fromLagna) {
          conditionsHi.push(`मंगल लग्न से भाव H${ma.house} (${ma.signHi}) में स्थित है।`);
        }
        if (fromMoon) {
          conditionsHi.push(`मंगल चन्द्रमा से भाव H${fromMoonHouse} (${ma.signHi}) में स्थित है।`);
        }
        if (!present) {
          conditionsHi.push(`मंगल लग्न से H${ma.house}${fromMoonHouse ? ` एवं चन्द्र से H${fromMoonHouse}` : ''} में है — मंगल दोष भावों (1/2/4/7/8/12) में नहीं।`);
        }

        if (present) {
          if (isStrongDignity(ma.dignity.code)) {
            exceptionsHi.push(`मंगल ${ma.dignity.labelHi} (${ma.signHi}) राशि में होने से दोष-भंग।`);
          }
          if (ma.functional && ma.functional.isYogakaraka) {
            exceptionsHi.push(`${SIGN_NAMES_HI[ascSign]} लग्न हेतु मंगल योगकारक होने से दोष परिहार।`);
          }
          if (planets.Ju && (planets.Ju.house === ma.house || grahaDrishti.byPlanet.Ju?.aspectedPlanets.includes('Ma'))) {
            exceptionsHi.push(`गुरु (H${planets.Ju.house}) की मंगल पर युति अथवा शुभ दृष्टि से दोष शमन।`);
          }
          if (
            (ma.house === 1 && ma.signNum === 1) ||
            (ma.house === 2 && (ma.signNum === 3 || ma.signNum === 6)) ||
            (ma.house === 4 && (ma.signNum === 1 || ma.signNum === 8)) ||
            (ma.house === 7 && (ma.signNum === 4 || ma.signNum === 10)) ||
            (ma.house === 8 && (ma.signNum === 4 || ma.signNum === 9 || ma.signNum === 12)) ||
            (ma.house === 12 && (ma.signNum === 2 || ma.signNum === 7 || ma.signNum === 9 || ma.signNum === 12))
          ) {
            exceptionsHi.push(`शास्त्रीय भाव-राशि अपवाद: H${ma.house} में ${ma.signHi} राशिस्थ मंगल दोष-मुक्त।`);
          }
          if (planets.Mo && planets.Mo.house === ma.house) {
            exceptionsHi.push('चन्द्र-मंगल युति से मंगल दोष में परिहार।');
          }
          if (planets.Ve && planets.Ve.house === ma.house) {
            exceptionsHi.push('शुक्र के साथ मंगल युति से दोष में न्यूनता।');
          }

          cancelled = exceptionsHi.length > 0;
          if (cancelled) {
            severityHi = 'भंग / परिहार युक्त';
          } else if (fromLagna && fromMoon) {
            severityHi = 'प्रबल (लग्न व चन्द्र दोनों से)';
          } else if (fromLagna) {
            severityHi = (ma.house === 7 || ma.house === 8) ? 'उच्च (लग्न से)' : 'मध्यम (लग्न से)';
          } else {
            severityHi = 'आंशिक (केवल चन्द्र से)';
          }
        }
      } else {
        conditionsHi.push('मंगल का ग्रह डेटा अनुपलब्ध है।');
        severityHi = 'अपर्याप्त डेटा';
      }

      doshas.push({
        id: 'mangal_dosha',
        nameEn: 'Mangal Dosha (Kuja Dosha)',
        nameHi: 'मंगल दोष (कुज दोष)',
        present,
        cancelled,
        severityHi,
        conditionsHi,
        exceptionsHi,
        involvedPlanets: ma ? ['Ma'] : [],
        involvedHouses: ma ? [ma.house] : [],
        sourceRef: 'BPHS / Phaladeepika / Muhurta Chintamani (Kuja Dosha & Parihara)'
      });
    }

    // -----------------------------------------------------------------------
    // 4.2 KALASARPA DOSHA (All 7 planets hemmed between Rahu-Ketu + exceptions)
    // -----------------------------------------------------------------------
    {
      const ra = planets.Ra || null;
      const ke = planets.Ke || null;
      const sevenPresent = PLANET_CODES_7.filter(c => Boolean(planets[c]));
      const conditionsHi = [];
      const exceptionsHi = [];
      let present = false;
      let cancelled = false;
      let severityHi = 'दोष नहीं';

      if (ra && ke && sevenPresent.length === 7) {
        const useLongitudes = ra.longitudeDeg !== null && ke.longitudeDeg !== null &&
          sevenPresent.every(c => planets[c].longitudeDeg !== null);

        let sideA = []; // Rahu -> Ketu arc
        let sideB = []; // Ketu -> Rahu arc
        let onAxis = [];

        if (useLongitudes) {
          const raToKe = forwardArcDeg(ra.longitudeDeg, ke.longitudeDeg);
          for (const c of sevenPresent) {
            const pDeg = planets[c].longitudeDeg;
            const dFromRa = forwardArcDeg(ra.longitudeDeg, pDeg);
            if (dFromRa === 0 || Math.abs(dFromRa - raToKe) < 1e-6) {
              onAxis.push(c);
            } else if (dFromRa < raToKe) {
              sideA.push(c);
            } else {
              sideB.push(c);
            }
          }
        } else {
          // Sign-based fallback when exact longitudes are not supplied
          const raToKeSteps = ((ke.signNum - ra.signNum) + 12) % 12;
          for (const c of sevenPresent) {
            const step = ((planets[c].signNum - ra.signNum) + 12) % 12;
            if (step === 0 || step === raToKeSteps) {
              onAxis.push(c);
            } else if (step < raToKeSteps) {
              sideA.push(c);
            } else {
              sideB.push(c);
            }
          }
        }

        const countA = sideA.length;
        const countB = sideB.length;
        const ksdName = KALASARPA_TYPES_HI[ra.house] || 'कालसर्प योग';

        if (countA === 0 || countB === 0) {
          present = true;
          const dirHi = countB === 0 ? 'राहु से केतु' : 'केतु से राहु';
          conditionsHi.push(`सभी सातों ग्रह (सूर्य से शनि) ${dirHi} अक्ष (H${ra.house}–H${ke.house}) के एक ही ओर स्थित हैं (${ksdName})।`);
          if (onAxis.length > 0) {
            exceptionsHi.push(`${onAxis.map(c => planets[c].nameHi).join(', ')} राहु-केतु अक्ष पर युत होने से आंशिक विचलन/संशोधन।`);
          }
          // Classical mitigation checks
          if (planets.Ju && (KENDRA_HOUSES.has(planets.Ju.house) || isStrongDignity(planets.Ju.dignity.code))) {
            exceptionsHi.push(`बली/केंद्रस्थ गुरु (H${planets.Ju.house}, ${planets.Ju.dignity.labelHi}) से कालसर्प प्रभाव में शमन।`);
          }
          const l1 = planets[structure.lagna.lordCode];
          if (l1 && isStrongDignity(l1.dignity.code) && KENDRA_HOUSES.has(l1.house)) {
            exceptionsHi.push(`लग्नेश ${l1.nameHi} केंद्र में ${l1.dignity.labelHi} होने से दोष का प्रभाव सीमित।`);
          }
          cancelled = false;
          severityHi = exceptionsHi.length > 0 ? `पूर्ण (${ksdName}, शुभ शमन युक्त)` : `प्रबल (${ksdName})`;
        } else if (countA === 1 || countB === 1) {
          const outside = countA === 1 ? sideA : sideB;
          present = true;
          cancelled = true;
          conditionsHi.push(`7 में से 6 ग्रह राहु-केतु अक्ष (H${ra.house}–H${ke.house}) के एक ओर हैं, किंतु ${outside.map(c => planets[c].nameHi).join(', ')} अक्ष से बाहर है।`);
          exceptionsHi.push(`${outside.map(c => `${planets[c].nameHi} (H${planets[c].house})`).join(', ')} राहु-केतु अक्ष को भंग करता है — पूर्ण कालसर्प दोष भंग (केवल आंशिक प्रभाव)।`);
          severityHi = 'आंशिक / भंग (1 ग्रह अक्ष से बाहर)';
        } else {
          present = false;
          cancelled = false;
          conditionsHi.push(`ग्रह राहु-केतु अक्ष (H${ra.house}–H${ke.house}) के दोनों ओर वितरित हैं (${countA} व ${countB} ग्रह) — कालसर्प दोष नहीं।`);
        }
      } else {
        conditionsHi.push('कालसर्प मूल्यांकन हेतु राहु, केतु एवं सभी 7 ग्रहों की स्थिति आवश्यक है।');
        severityHi = 'अपर्याप्त डेटा';
      }

      doshas.push({
        id: 'kalasarpa_dosha',
        nameEn: 'Kalasarpa Dosha',
        nameHi: 'कालसर्प दोष',
        present,
        cancelled,
        severityHi,
        conditionsHi,
        exceptionsHi,
        involvedPlanets: ra && ke ? ['Ra', 'Ke'] : [],
        involvedHouses: ra && ke ? [ra.house, ke.house] : [],
        sourceRef: 'Classical Jyotish Parampara / Saravali (Kalasarpa Yoga & Bhanga)'
      });
    }

    // -----------------------------------------------------------------------
    // 4.3 PITRA DOSHA (Sun or 9L afflicted by Ra/Ke/Sa + Jupiter mitigation)
    // -----------------------------------------------------------------------
    {
      const su = planets.Su || null;
      const l9Code = houses[8]?.lordCode;
      const l9 = l9Code ? planets[l9Code] : null;
      const afflictors = ['Ra', 'Ke', 'Sa'];
      const conditionsHi = [];
      const exceptionsHi = [];
      let afflictionCount = 0;

      // Check Sun affliction
      let sunAfflicted = false;
      if (su) {
        for (const af of afflictors) {
          const pAf = planets[af];
          if (!pAf) continue;
          if (pAf.house === su.house) {
            sunAfflicted = true;
            afflictionCount++;
            conditionsHi.push(`पितृकारक सूर्य (H${su.house}) की ${pAf.nameHi} के साथ युति।`);
          } else if (grahaDrishti.byPlanet[af]?.aspectedPlanets.includes('Su')) {
            sunAfflicted = true;
            afflictionCount++;
            conditionsHi.push(`सूर्य (H${su.house}) पर ${pAf.nameHi} (H${pAf.house}) की पाप दृष्टि।`);
          }
        }
      }

      // Check 9th lord affliction
      let l9Afflicted = false;
      if (l9 && l9Code !== 'Su') {
        for (const af of afflictors) {
          const pAf = planets[af];
          if (!pAf || af === l9Code) continue;
          if (pAf.house === l9.house) {
            l9Afflicted = true;
            afflictionCount++;
            conditionsHi.push(`नवमेश ${l9.nameHi} (H${l9.house}) की ${pAf.nameHi} के साथ युति।`);
          } else if (grahaDrishti.byPlanet[af]?.aspectedPlanets.includes(l9Code)) {
            l9Afflicted = true;
            afflictionCount++;
            conditionsHi.push(`नवमेश ${l9.nameHi} (H${l9.house}) पर ${pAf.nameHi} (H${pAf.house}) की पाप दृष्टि।`);
          }
        }
      }

      // Check 9th house occupation by Rahu/Ketu/Saturn
      const h9Malefics = afflictors.filter(af => planets[af] && planets[af].house === 9);
      if (h9Malefics.length > 0) {
        afflictionCount++;
        conditionsHi.push(`नवम (पितृ) भाव में ${h9Malefics.map(af => planets[af].nameHi).join(', ')} स्थित।`);
      }

      const present = afflictionCount > 0;
      let cancelled = false;
      let severityHi = 'दोष नहीं';

      if (!present) {
        conditionsHi.push('सूर्य, नवमेश एवं नवम भाव पर राहु/केतु/शनि का प्रमुख पीडन नहीं है।');
      } else {
        // Jupiter aspect / conjunction mitigation checks
        const ju = planets.Ju || null;
        let juMitigates = false;
        if (ju) {
          if (su && (ju.house === su.house || grahaDrishti.byPlanet.Ju?.aspectedPlanets.includes('Su'))) {
            juMitigates = true;
            exceptionsHi.push(`गुरु (H${ju.house}) की सूर्य पर शुभ युति/दृष्टि से पितृ दोष में शमन।`);
          }
          if (l9 && l9Code !== 'Ju' && (ju.house === l9.house || grahaDrishti.byPlanet.Ju?.aspectedPlanets.includes(l9Code))) {
            juMitigates = true;
            exceptionsHi.push(`गुरु (H${ju.house}) की नवमेश ${l9.nameHi} पर शुभ युति/दृष्टि से दोष परिहार।`);
          }
          if (ju.house === 9 || grahaDrishti.byPlanet.Ju?.aspectedHouses.includes(9)) {
            juMitigates = true;
            exceptionsHi.push(`गुरु (H${ju.house}) की नवम (पितृ) भाव पर शुभ दृष्टि/स्थिति से संरक्षण।`);
          }
        }
        if (su && isStrongDignity(su.dignity.code)) {
          exceptionsHi.push(`सूर्य ${su.dignity.labelHi} (${su.signHi}) होने से पीड़ा में कमी।`);
        }
        if (l9 && isStrongDignity(l9.dignity.code)) {
          exceptionsHi.push(`नवमेश ${l9.nameHi} ${l9.dignity.labelHi} होने से भाग्य संरक्षण।`);
        }

        cancelled = juMitigates && (afflictionCount === 1 || exceptionsHi.length >= 2);
        if (cancelled) {
          severityHi = 'भंग / गुरु दृष्टि से शमित';
        } else if (juMitigates) {
          severityHi = 'मध्यम (गुरु दृष्टि से आंशिक शमन)';
        } else if (afflictionCount >= 2 || (sunAfflicted && l9Afflicted)) {
          severityHi = 'प्रबल';
        } else {
          severityHi = 'मध्यम';
        }
      }

      doshas.push({
        id: 'pitra_dosha',
        nameEn: 'Pitra Dosha',
        nameHi: 'पितृ दोष',
        present,
        cancelled,
        severityHi,
        conditionsHi,
        exceptionsHi,
        involvedPlanets: [...new Set([su ? 'Su' : null, l9Code || null].filter(Boolean))],
        involvedHouses: [...new Set([9, su?.house, l9?.house].filter(Boolean))],
        sourceRef: 'BPHS (Pitru Bhava & Suryadi Dosha) / Phaladeepika'
      });
    }

    // -----------------------------------------------------------------------
    // 4.4 GRAHAN DOSHA (Sun/Moon conjunct Rahu/Ketu)
    // -----------------------------------------------------------------------
    {
      const su = planets.Su || null;
      const mo = planets.Mo || null;
      const ra = planets.Ra || null;
      const ke = planets.Ke || null;
      const conditionsHi = [];
      const exceptionsHi = [];
      const involvedPlanets = [];
      const involvedHouses = [];

      let sunEclipsed = false;
      let moonEclipsed = false;
      let minOrb = null;

      function checkEclipse(lum, lumNameHi, node) {
        if (!lum || !node || lum.signNum !== node.signNum) return false;
        const orb = angularDistance(lum.longitudeDeg, node.longitudeDeg);
        if (orb !== null && (minOrb === null || orb < minOrb)) minOrb = orb;
        conditionsHi.push(`${lumNameHi} व ${node.nameHi} की भाव H${lum.house} (${lum.signHi}) में युति${orb !== null ? ` (अंतर ${orb.toFixed(2)}°)` : ''}।`);
        involvedPlanets.push(lum.code, node.code);
        involvedHouses.push(lum.house);
        return true;
      }

      if (checkEclipse(su, 'सूर्य', ra) || checkEclipse(su, 'सूर्य', ke)) sunEclipsed = true;
      if (checkEclipse(mo, 'चन्द्र', ra) || checkEclipse(mo, 'चन्द्र', ke)) moonEclipsed = true;

      const present = sunEclipsed || moonEclipsed;
      let cancelled = false;
      let severityHi = 'दोष नहीं';

      if (!present) {
        conditionsHi.push('सूर्य व चन्द्रमा दोनों राहु-केतु युति से मुक्त हैं — ग्रहण दोष नहीं।');
      } else {
        const ju = planets.Ju || null;
        if (ju) {
          if (sunEclipsed && (ju.house === su.house || grahaDrishti.byPlanet.Ju?.aspectedPlanets.includes('Su'))) {
            exceptionsHi.push(`गुरु (H${ju.house}) की सूर्य पर शुभ दृष्टि/युति से सूर्य ग्रहण दोष में शमन।`);
          }
          if (moonEclipsed && (ju.house === mo.house || grahaDrishti.byPlanet.Ju?.aspectedPlanets.includes('Mo'))) {
            exceptionsHi.push(`गुरु (H${ju.house}) की चन्द्र पर शुभ दृष्टि/युति से चन्द्र ग्रहण दोष में शमन।`);
          }
        }
        if (minOrb !== null && minOrb > 15.0) {
          exceptionsHi.push(`अंश अंतर अधिक (${minOrb.toFixed(2)}° > 15°) होने से ग्रहण प्रभाव अत्यंत मंद।`);
        }
        if (sunEclipsed && isStrongDignity(su.dignity.code)) {
          exceptionsHi.push(`सूर्य ${su.dignity.labelHi} राशि में होने से दोष प्रभाव सीमित।`);
        }
        if (moonEclipsed && isStrongDignity(mo.dignity.code)) {
          exceptionsHi.push(`चन्द्रमा ${mo.dignity.labelHi} राशि में होने से मानसिक स्थिरता सुरक्षित।`);
        }

        cancelled = (minOrb !== null && minOrb > 18.0) || exceptionsHi.length >= 2;
        if (cancelled) {
          severityHi = 'शमित / न्यून प्रभाव';
        } else if (minOrb !== null && minOrb <= 8.0) {
          severityHi = 'प्रबल (अत्यंत निकट युति)';
        } else {
          severityHi = (sunEclipsed && moonEclipsed) ? 'उच्च (सूर्य व चन्द्र दोनों)' : 'मध्यम';
        }
      }

      doshas.push({
        id: 'grahan_dosha',
        nameEn: 'Grahan Dosha',
        nameHi: 'ग्रहण दोष',
        present,
        cancelled,
        severityHi,
        conditionsHi,
        exceptionsHi,
        involvedPlanets: [...new Set(involvedPlanets)],
        involvedHouses: [...new Set(involvedHouses)],
        sourceRef: 'BPHS / Phaladeepika (Surya-Chandra Rahu-Ketu Yuti)'
      });
    }

    // -----------------------------------------------------------------------
    // 4.5 KEMADRUMA DOSHA (No planets in 2nd/12th from Moon + Kendra Bhanga)
    // -----------------------------------------------------------------------
    {
      const mo = planets.Mo || null;
      const conditionsHi = [];
      const exceptionsHi = [];
      let present = false;
      let cancelled = false;
      let severityHi = 'दोष नहीं';

      if (mo) {
        const h2FromMoSign = (mo.signNum % 12) + 1;
        const h12FromMoSign = ((mo.signNum + 10) % 12) + 1;
        const flank2 = MOON_FLANK_PLANETS.filter(c => planets[c] && planets[c].signNum === h2FromMoSign);
        const flank12 = MOON_FLANK_PLANETS.filter(c => planets[c] && planets[c].signNum === h12FromMoSign);
        const conjMo = MOON_FLANK_PLANETS.filter(c => planets[c] && planets[c].signNum === mo.signNum);

        present = flank2.length === 0 && flank12.length === 0 && conjMo.length === 0;

        if (!present) {
          const support = [...flank2, ...flank12, ...conjMo].map(c => planets[c].nameHi);
          conditionsHi.push(`चन्द्रमा के साथ अथवा द्वितीय/द्वादश में ग्रह (${support.join(', ')}) स्थित हैं — केमद्रुम दोष नहीं।`);
        } else {
          conditionsHi.push(`चन्द्रमा (H${mo.house}, ${mo.signHi}) एकाकी है तथा द्वितीय व द्वादश भावों में सूर्य/राहु/केतु के अतिरिक्त कोई ग्रह नहीं है।`);

          // Kendra from Lagna cancellation
          const kendraLagna = MOON_FLANK_PLANETS.filter(c => planets[c] && KENDRA_HOUSES.has(planets[c].house));
          if (kendraLagna.length > 0) {
            exceptionsHi.push(`लग्न से केंद्र में ग्रह (${kendraLagna.map(c => planets[c].nameHi).join(', ')}) स्थित होने से केमद्रुम भंग।`);
          }
          // Kendra from Moon cancellation
          const kendraMoon = MOON_FLANK_PLANETS.filter(c => {
            if (!planets[c]) return false;
            const d = houseFrom(mo.signNum, planets[c].signNum);
            return d !== 1 && KENDRA_HOUSES.has(d);
          });
          if (kendraMoon.length > 0) {
            exceptionsHi.push(`चन्द्रमा से केंद्र में ग्रह (${kendraMoon.map(c => planets[c].nameHi).join(', ')}) स्थित होने से केमद्रुम भंग।`);
          }
          // Jupiter aspect on Moon
          if (grahaDrishti.byPlanet.Ju?.aspectedPlanets.includes('Mo')) {
            exceptionsHi.push('चन्द्रमा पर गुरु की शुभ दृष्टि से केमद्रुम भंग।');
          }
          // Moon strong in own/exalted sign
          if (isStrongDignity(mo.dignity.code)) {
            exceptionsHi.push(`चन्द्रमा ${mo.dignity.labelHi} (${mo.signHi}) राशि में बलवान होने से परिहार।`);
          }

          cancelled = exceptionsHi.length > 0;
          severityHi = cancelled ? 'भंग / परिहार युक्त' : 'प्रबल';
        }
      } else {
        conditionsHi.push('चन्द्रमा का ग्रह डेटा अनुपलब्ध है।');
        severityHi = 'अपर्याप्त डेटा';
      }

      doshas.push({
        id: 'kemadruma_dosha',
        nameEn: 'Kemadruma Dosha',
        nameHi: 'केमद्रुम दोष',
        present,
        cancelled,
        severityHi,
        conditionsHi,
        exceptionsHi,
        involvedPlanets: mo ? ['Mo'] : [],
        involvedHouses: mo ? [mo.house] : [],
        sourceRef: 'BPHS Ch. 37 / Phaladeepika Ch. 6 (Kemadruma Yoga & Bhanga)'
      });
    }

    const presentCount = doshas.filter(d => d.present).length;
    const cancelledCount = doshas.filter(d => d.present && d.cancelled).length;
    const activeCount = doshas.filter(d => d.present && !d.cancelled).length;

    return {
      meta: {
        lagnaSignNum: ascSign,
        lagnaSignHi: SIGN_NAMES_HI[ascSign],
        evaluatedAtIso: new Date().toISOString(),
        feature: 'F40'
      },
      doshas,
      summary: {
        totalEvaluated: doshas.length,
        presentCount,
        activeCount,
        cancelledCount
      }
    };
  }

  /* =========================================================================
   * 5. PUBLIC API EXPORT
   * ========================================================================= */

  return {
    VERSION: '1.0.0',
    YOGA_STATUSES,
    YOGA_STATUS_HI,
    evaluateExtendedYogas,
    evaluateClassicalDoshas
  };
});
