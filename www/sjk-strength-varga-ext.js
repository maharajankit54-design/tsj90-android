'use strict';
/**
 * Shreeji Jyotish Kendra — 100-Feature Connected Ultimate Release (Agent 4)
 * Shadbala Sub-Components (F19–F24), Interpretive Key Vargas (F25–F31),
 * and Full Sarvashtakavarga / Bhinnashtakavarga Analysis (F32).
 *
 * Pure, zero-dependency browser + Node UMD module exposing
 * `window.SjkStrengthVargaExt` and `module.exports`.
 *
 * Strict Integrity Rules:
 *  - Never mutates input `chart`.
 *  - Prefers engine-provided `chart.shadbala[code]` sub-fields (`source: 'engine'`).
 *  - Computes exact BPHS Naisargika Bala and Dig Bala house-angle approximation ONLY when
 *    engine sub-components are absent, tagging them transparently.
 *  - NEVER fabricates missing Kala Bala, Cheshta Bala, Sthana Bala, Drik Bala, or BAV tables.
 *  - Reuses `SjkVargaStrength.buildCompleteShodashvarga(chart)` for Vargas D2, D3, D4, D7, D9, D10, D24
 *    and strictly marks a Varga unavailable if longitude/sign data is missing.
 */
(function attachSjkStrengthVargaExt(root, factory) {
  var vargaHelper = null;
  if (root && typeof root === 'object' && root.SjkVargaStrength) {
    vargaHelper = root.SjkVargaStrength;
  } else if (typeof require === 'function') {
    try {
      vargaHelper = require('./sjk-varga-strength.js');
    } catch (_err) {
      vargaHelper = null;
    }
  }
  var api = factory(vargaHelper);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkStrengthVargaExt = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createSjkStrengthVargaExt(vargaStrengthRef) {

  var PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  var PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  var SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];
  var SIGN_NAMES_EN = [
    '', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  var SIGN_LORDS = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };
  var PLANET_META = {
    Su: { code: 'Su', nameEn: 'Sun',     nameHi: 'सूर्य' },
    Mo: { code: 'Mo', nameEn: 'Moon',    nameHi: 'चन्द्र' },
    Ma: { code: 'Ma', nameEn: 'Mars',    nameHi: 'मंगल' },
    Me: { code: 'Me', nameEn: 'Mercury', nameHi: 'बुध' },
    Ju: { code: 'Ju', nameEn: 'Jupiter', nameHi: 'गुरु' },
    Ve: { code: 'Ve', nameEn: 'Venus',   nameHi: 'शुक्र' },
    Sa: { code: 'Sa', nameEn: 'Saturn',  nameHi: 'शनि' },
    Ra: { code: 'Ra', nameEn: 'Rahu',    nameHi: 'राहु' },
    Ke: { code: 'Ke', nameEn: 'Ketu',    nameHi: 'केतु' }
  };

  // Exact BPHS Ch. 27 Naisargika Bala constants (Virupas = 60 * n / 7)
  var NAISARGIKA_BALA_VIRUPAS = {
    Su: 60.00,
    Mo: 51.43,
    Ve: 42.86,
    Ju: 34.29,
    Me: 25.71,
    Ma: 17.14,
    Sa: 8.57
  };

  // Exact BPHS minimum required Shadbala thresholds (Rupas)
  var SHADBALA_REQUIRED_RUPAS = {
    Su: 6.5,
    Mo: 6.0,
    Ma: 5.0,
    Me: 7.0,
    Ju: 6.5,
    Ve: 5.5,
    Sa: 5.0
  };

  // Classical Dig Bala peak (60 Virupas) and zero (0 Virupas) houses
  var DIG_BALA_HOUSES = {
    Su: { bestHouse: 10, zeroHouse: 4,  directionHi: 'दक्षिण (दशम भाव)' },
    Ma: { bestHouse: 10, zeroHouse: 4,  directionHi: 'दक्षिण (दशम भाव)' },
    Ju: { bestHouse: 1,  zeroHouse: 7,  directionHi: 'पूर्व (प्रथम भाव)' },
    Me: { bestHouse: 1,  zeroHouse: 7,  directionHi: 'पूर्व (प्रथम भाव)' },
    Mo: { bestHouse: 4,  zeroHouse: 10, directionHi: 'उत्तर (चतुर्थ भाव)' },
    Ve: { bestHouse: 4,  zeroHouse: 10, directionHi: 'उत्तर (चतुर्थ भाव)' },
    Sa: { bestHouse: 7,  zeroHouse: 1,  directionHi: 'पश्चिम (सप्तम भाव)' }
  };

  var HOUSE_DOMAINS_HI = {
    1: 'लग्न / व्यक्तित्व व स्वास्थ्य',
    2: 'धन, कुटुम्ब व वाणी',
    3: 'पराक्रम, साहस व सहोदर',
    4: 'सुख, माता, भूमि व वाहन',
    5: 'संतान, बुद्धि व विद्या',
    6: 'रोग, ऋण, शत्रु व सेवा',
    7: 'विवाह, जीवनसाथी व साझेदारी',
    8: 'आयु, गूढ़ विद्या व परिवर्तन',
    9: 'भाग्य, धर्म व पिता',
    10: 'कर्म, व्यवसाय व पद-प्रतिष्ठा',
    11: 'आय, लाभ व इच्छापूर्ति',
    12: 'व्यय, विदेश व मोक्ष'
  };

  var KEY_VARGA_SPECS = [
    {
      featureId: 'F25',
      code: 'D2',
      nameEn: 'Hora',
      nameHi: 'होरा (D2)',
      domainEn: 'Wealth, accumulated resources & financial prosperity',
      domainHi: 'धन, संचित संपत्ति व आर्थिक समृद्धि',
      focusHouse: null,
      karakas: ['Ju', 'Ve', 'Su', 'Mo']
    },
    {
      featureId: 'F26',
      code: 'D3',
      nameEn: 'Drekkana',
      nameHi: 'द्रेष्काण (D3)',
      domainEn: 'Siblings, courage, initiative & enterprise',
      domainHi: 'सहोदर (भाई-बहन), पराक्रम, साहस व उद्यम',
      focusHouse: 3,
      karakas: ['Ma', 'Me']
    },
    {
      featureId: 'F27',
      code: 'D4',
      nameEn: 'Chaturthamsa',
      nameHi: 'चतुर्थांश (D4)',
      domainEn: 'Fixed assets, property, residence & domestic fortune',
      domainHi: 'अचल संपत्ति, भूमि-भवन, गृह-सुख व भाग्य',
      focusHouse: 4,
      karakas: ['Ma', 'Ve', 'Mo']
    },
    {
      featureId: 'F28',
      code: 'D7',
      nameEn: 'Saptamsa',
      nameHi: 'सप्तांश (D7)',
      domainEn: 'Progeny, lineage & creative fruitfulness',
      domainHi: 'संतान सुख, वंश-वृद्धि व रचनात्मक क्षमता',
      focusHouse: 5,
      karakas: ['Ju', 'Ve']
    },
    {
      featureId: 'F29',
      code: 'D9',
      nameEn: 'Navamsa',
      nameHi: 'नवमांश (D9)',
      domainEn: 'Marriage, spouse, dharma & inner planetary strength',
      domainHi: 'विवाह, जीवनसाथी, धर्म, भाग्य व ग्रहों का सूक्ष्म बल',
      focusHouse: 7,
      karakas: ['Ve', 'Ju']
    },
    {
      featureId: 'F30',
      code: 'D10',
      nameEn: 'Dasamsa',
      nameHi: 'दशमांश (D10)',
      domainEn: 'Career, profession, authority & worldly status',
      domainHi: 'कर्म, व्यवसाय, पद-प्रतिष्ठा व सामाजिक यश',
      focusHouse: 10,
      karakas: ['Su', 'Sa', 'Me', 'Ju']
    },
    {
      featureId: 'F31',
      code: 'D24',
      nameEn: 'Chaturvimshamsa',
      nameHi: 'चतुर्विंशांश (D24)',
      domainEn: 'Education, higher learning & academic excellence',
      domainHi: 'शिक्षा, उच्च विद्या, विद्वत्ता व ज्ञानार्जन',
      focusHouse: 4,
      secondaryHouse: 5,
      karakas: ['Me', 'Ju']
    }
  ];

  function round2(v) {
    return Math.round(v * 100) / 100;
  }

  function norm360(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function isFiniteNum(v) {
    return v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
  }

  function isValidSign(n) {
    var v = Number(n);
    return Number.isInteger(v) && v >= 1 && v <= 12;
  }

  function houseFrom(baseSign, targetSign) {
    return ((Number(targetSign) - Number(baseSign) + 12) % 12) + 1;
  }

  function resolveVargaHelper() {
    if (vargaStrengthRef && typeof vargaStrengthRef.buildCompleteShodashvarga === 'function') {
      return vargaStrengthRef;
    }
    if (typeof window !== 'undefined' && window.SjkVargaStrength && typeof window.SjkVargaStrength.buildCompleteShodashvarga === 'function') {
      return window.SjkVargaStrength;
    }
    if (typeof globalThis !== 'undefined' && globalThis.SjkVargaStrength && typeof globalThis.SjkVargaStrength.buildCompleteShodashvarga === 'function') {
      return globalThis.SjkVargaStrength;
    }
    return null;
  }

  function extractLagnaSignNum(chart) {
    if (!chart || typeof chart !== 'object') return null;
    if (isValidSign(chart.lagna && chart.lagna.signNum)) return Number(chart.lagna.signNum);
    if (isValidSign(chart.ascendant && chart.ascendant.signNum)) return Number(chart.ascendant.signNum);
    var lon = (chart.lagna && chart.lagna.longitudeDeg) ?? (chart.ascendant && chart.ascendant.longitudeDeg);
    if (isFiniteNum(lon)) return Math.floor(norm360(Number(lon)) / 30) + 1;
    return null;
  }

  function extractLagnaLongitude(chart) {
    if (!chart || typeof chart !== 'object') return null;
    var lon = (chart.lagna && chart.lagna.longitudeDeg) ?? (chart.ascendant && chart.ascendant.longitudeDeg);
    if (isFiniteNum(lon)) return norm360(Number(lon));
    return null;
  }

  function computeApproxDigBala(chart, code) {
    var cfg = DIG_BALA_HOUSES[code];
    if (!cfg || !chart || !chart.planets || !chart.planets[code]) {
      return { virupas: null, rupas: null, source: 'unavailable', noteHi: 'ग्रह या लग्न स्थिति अनुपस्थित' };
    }
    var p = chart.planets[code];
    var lagnaLon = extractLagnaLongitude(chart);
    var pLon = isFiniteNum(p.longitudeDeg) ? norm360(Number(p.longitudeDeg)) : null;

    if (lagnaLon !== null && pLon !== null) {
      // Equal-house angular approximation from zero-Digbala cusp
      var zeroLon = norm360(lagnaLon + (cfg.zeroHouse - 1) * 30);
      var dist = Math.abs(pLon - zeroLon);
      if (dist > 180) dist = 360 - dist;
      var vir = round2(dist / 3);
      return {
        virupas: vir,
        rupas: round2(vir / 60),
        source: 'approximate',
        method: 'equal_house_angle',
        bestHouse: cfg.bestHouse,
        zeroHouse: cfg.zeroHouse,
        directionHi: cfg.directionHi,
        noteHi: 'इंजन उप-घटक अनुपस्थित — लग्न-ग्रह कोणीय अंतर से अनुमानित दिग बल'
      };
    }

    // Fallback to whole-sign house distance if only sign/house is available
    var hNum = null;
    if (Number.isInteger(Number(p.house)) && Number(p.house) >= 1 && Number(p.house) <= 12) {
      hNum = Number(p.house);
    } else if (Number.isInteger(Number(p.houseNumber)) && Number(p.houseNumber) >= 1 && Number(p.houseNumber) <= 12) {
      hNum = Number(p.houseNumber);
    } else {
      var lSign = extractLagnaSignNum(chart);
      var pSign = isValidSign(p.signNum) ? Number(p.signNum) : null;
      if (lSign !== null && pSign !== null) hNum = houseFrom(lSign, pSign);
    }

    if (hNum !== null) {
      var diff = Math.abs(hNum - cfg.zeroHouse);
      var steps = Math.min(diff, 12 - diff); // 0..6
      var virH = round2(steps * 10);
      return {
        virupas: virH,
        rupas: round2(virH / 60),
        source: 'approximate',
        method: 'whole_sign_house_angle',
        bestHouse: cfg.bestHouse,
        zeroHouse: cfg.zeroHouse,
        directionHi: cfg.directionHi,
        noteHi: 'इंजन उप-घटक अनुपस्थित — भाव दूरी से अनुमानित दिग बल'
      };
    }

    return {
      virupas: null,
      rupas: null,
      source: 'unavailable',
      bestHouse: cfg.bestHouse,
      zeroHouse: cfg.zeroHouse,
      directionHi: cfg.directionHi,
      noteHi: 'दिग बल हेतु लग्न व ग्रह की स्थिति उपलब्ध नहीं'
    };
  }

  /**
   * 1. analyzeShadbalaComponents(chart) — Features F19–F24
   * Extracts all 6 classical Shadbala sub-components per planet (Su..Sa) and
   * builds the ranked Planetary Strength Comparison against BPHS Rupas thresholds.
   */
  function analyzeShadbalaComponents(chart) {
    var rawContainer = (chart && typeof chart === 'object' && chart.shadbala && typeof chart.shadbala === 'object')
      ? (chart.shadbala.planets && typeof chart.shadbala.planets === 'object' ? chart.shadbala.planets : chart.shadbala)
      : null;

    var byPlanet = {};
    var rows = [];
    var enginePlanetCount = 0;

    for (var i = 0; i < PLANET_CODES_7.length; i++) {
      var code = PLANET_CODES_7[i];
      var meta = PLANET_META[code];
      var entry = rawContainer && rawContainer[code] && typeof rawContainer[code] === 'object' ? rawContainer[code] : null;
      if (entry) enginePlanetCount += 1;

      // F19: Sthana Bala (engine only — never fabricated)
      var sthana = isFiniteNum(entry && entry.sthana)
        ? {
            featureId: 'F19',
            nameEn: 'Sthana Bala',
            nameHi: 'स्थान बल',
            virupas: round2(Number(entry.sthana)),
            rupas: round2(Number(entry.sthana) / 60),
            source: 'engine',
            noteHi: 'इंजन द्वारा गणनीय स्थान बल'
          }
        : {
            featureId: 'F19',
            nameEn: 'Sthana Bala',
            nameHi: 'स्थान बल',
            virupas: null,
            rupas: null,
            source: 'unavailable',
            noteHi: 'इंजन से स्थान बल अनुपलब्ध (अनुमानित नहीं किया गया)'
          };

      // F20: Dig Bala (prefer engine; house-angle approximation ONLY when engine absent)
      var dig;
      var digCfg = DIG_BALA_HOUSES[code];
      if (isFiniteNum(entry && entry.dig)) {
        dig = {
          featureId: 'F20',
          nameEn: 'Dig Bala',
          nameHi: 'दिग बल',
          virupas: round2(Number(entry.dig)),
          rupas: round2(Number(entry.dig) / 60),
          source: 'engine',
          bestHouse: digCfg.bestHouse,
          zeroHouse: digCfg.zeroHouse,
          directionHi: digCfg.directionHi,
          noteHi: 'इंजन द्वारा गणनीय दिग बल'
        };
      } else {
        var approxDig = computeApproxDigBala(chart, code);
        dig = {
          featureId: 'F20',
          nameEn: 'Dig Bala',
          nameHi: 'दिग बल',
          virupas: approxDig.virupas,
          rupas: approxDig.rupas,
          source: approxDig.source,
          method: approxDig.method || null,
          bestHouse: digCfg.bestHouse,
          zeroHouse: digCfg.zeroHouse,
          directionHi: digCfg.directionHi,
          noteHi: approxDig.noteHi
        };
      }

      // F21: Kala Bala (engine only — NEVER fabricated)
      var kala = isFiniteNum(entry && entry.kala)
        ? {
            featureId: 'F21',
            nameEn: 'Kala Bala',
            nameHi: 'काल बल',
            virupas: round2(Number(entry.kala)),
            rupas: round2(Number(entry.kala) / 60),
            source: 'engine',
            noteHi: 'इंजन द्वारा गणनीय काल बल'
          }
        : {
            featureId: 'F21',
            nameEn: 'Kala Bala',
            nameHi: 'काल बल',
            virupas: null,
            rupas: null,
            source: 'unavailable',
            noteHi: 'इंजन से काल बल अनुपलब्ध (अनुमानित नहीं किया गया)'
          };

      // F22: Cheshta Bala (engine only — NEVER fabricated)
      var rawCheshta = entry ? (entry.cheshta !== undefined ? entry.cheshta : entry.chesta) : undefined;
      var cheshta = isFiniteNum(rawCheshta)
        ? {
            featureId: 'F22',
            nameEn: 'Cheshta Bala',
            nameHi: 'चेष्टा बल',
            virupas: round2(Number(rawCheshta)),
            rupas: round2(Number(rawCheshta) / 60),
            source: 'engine',
            noteHi: 'इंजन द्वारा गणनीय चेष्टा बल'
          }
        : {
            featureId: 'F22',
            nameEn: 'Cheshta Bala',
            nameHi: 'चेष्टा बल',
            virupas: null,
            rupas: null,
            source: 'unavailable',
            noteHi: 'इंजन से चेष्टा बल अनुपलब्ध (अनुमानित नहीं किया गया)'
          };

      // F23: Naisargika Bala (prefer engine; exact classical BPHS constant when absent)
      var naisargika = isFiniteNum(entry && entry.naisargika)
        ? {
            featureId: 'F23',
            nameEn: 'Naisargika Bala',
            nameHi: 'नैसर्गिक बल',
            virupas: round2(Number(entry.naisargika)),
            rupas: round2(Number(entry.naisargika) / 60),
            classicalConstantVirupas: NAISARGIKA_BALA_VIRUPAS[code],
            source: 'engine',
            noteHi: 'इंजन से प्राप्त नैसर्गिक बल'
          }
        : {
            featureId: 'F23',
            nameEn: 'Naisargika Bala',
            nameHi: 'नैसर्गिक बल',
            virupas: NAISARGIKA_BALA_VIRUPAS[code],
            rupas: round2(NAISARGIKA_BALA_VIRUPAS[code] / 60),
            classicalConstantVirupas: NAISARGIKA_BALA_VIRUPAS[code],
            source: 'approximate',
            exactClassicalConstant: true,
            noteHi: 'इंजन उप-घटक अनुपस्थित — BPHS का सटीक नैसर्गिक बल मानक लागू'
          };

      // Drik Bala (engine only — never fabricated)
      var drik = isFiniteNum(entry && entry.drik)
        ? {
            nameEn: 'Drik Bala',
            nameHi: 'दृक बल',
            virupas: round2(Number(entry.drik)),
            rupas: round2(Number(entry.drik) / 60),
            source: 'engine',
            noteHi: 'इंजन द्वारा गणनीय दृक बल'
          }
        : {
            nameEn: 'Drik Bala',
            nameHi: 'दृक बल',
            virupas: null,
            rupas: null,
            source: 'unavailable',
            noteHi: 'इंजन से दृक बल अनुपलब्ध (अनुमानित नहीं किया गया)'
          };

      var requiredRupas = isFiniteNum(entry && entry.requiredRupas)
        ? round2(Number(entry.requiredRupas))
        : SHADBALA_REQUIRED_RUPAS[code];

      var totalVirupas = null;
      var totalRupas = null;
      var totalSource = 'unavailable';

      if (isFiniteNum(entry && entry.totalVirupas)) {
        totalVirupas = round2(Number(entry.totalVirupas));
        totalRupas = isFiniteNum(entry && entry.totalRupas)
          ? round2(Number(entry.totalRupas))
          : round2(totalVirupas / 60);
        totalSource = 'engine';
      } else if (isFiniteNum(entry && entry.totalRupas)) {
        totalRupas = round2(Number(entry.totalRupas));
        totalVirupas = round2(totalRupas * 60);
        totalSource = 'engine';
      } else if (
        sthana.virupas !== null &&
        dig.virupas !== null &&
        kala.virupas !== null &&
        cheshta.virupas !== null &&
        naisargika.virupas !== null &&
        drik.virupas !== null
      ) {
        totalVirupas = round2(sthana.virupas + dig.virupas + kala.virupas + cheshta.virupas + naisargika.virupas + drik.virupas);
        totalRupas = round2(totalVirupas / 60);
        totalSource = (sthana.source === 'engine' && dig.source === 'engine' && kala.source === 'engine' && cheshta.source === 'engine' && naisargika.source === 'engine' && drik.source === 'engine')
          ? 'engine'
          : 'approximate';
      }

      var ratio = null;
      if (isFiniteNum(entry && entry.ratio)) {
        ratio = round2(Number(entry.ratio));
      } else if (totalRupas !== null && requiredRupas > 0) {
        ratio = round2(totalRupas / requiredRupas);
      }

      var meetsThreshold = totalRupas !== null ? totalRupas >= requiredRupas : (ratio !== null ? ratio >= 1.0 : null);
      var surplusRupas = totalRupas !== null ? round2(totalRupas - requiredRupas) : null;
      var grade = ratio === null ? 'Unavailable' : (ratio >= 1.3 ? 'Very Strong' : (ratio >= 1.0 ? 'Strong' : (ratio >= 0.85 ? 'Moderate' : 'Weak')));
      var gradeHi = ratio === null ? 'अनुपलब्ध' : (ratio >= 1.3 ? 'अति बली' : (ratio >= 1.0 ? 'बली' : (ratio >= 0.85 ? 'मध्यम' : 'दुर्बल')));

      var planetObj = {
        code: code,
        nameEn: meta.nameEn,
        nameHi: meta.nameHi,
        components: {
          sthana: sthana,
          dig: dig,
          kala: kala,
          cheshta: cheshta,
          naisargika: naisargika,
          drik: drik
        },
        totalVirupas: totalVirupas,
        totalRupas: totalRupas,
        requiredRupas: requiredRupas,
        surplusRupas: surplusRupas,
        ratio: ratio,
        meetsThreshold: meetsThreshold,
        grade: grade,
        gradeHi: gradeHi,
        totalSource: totalSource,
        rank: null
      };

      byPlanet[code] = planetObj;
      rows.push(planetObj);
    }

    // F24: Ranked Planetary Strength Comparison
    var rankable = rows.filter(function (r) { return r.ratio !== null; }).slice().sort(function (a, b) {
      if (b.ratio !== a.ratio) return b.ratio - a.ratio;
      return (b.totalRupas || 0) - (a.totalRupas || 0);
    });
    for (var rIdx = 0; rIdx < rankable.length; rIdx++) {
      rankable[rIdx].rank = rIdx + 1;
    }

    var comparisonList = rankable.map(function (r) {
      return {
        rank: r.rank,
        code: r.code,
        nameEn: r.nameEn,
        nameHi: r.nameHi,
        totalRupas: r.totalRupas,
        requiredRupas: r.requiredRupas,
        surplusRupas: r.surplusRupas,
        ratio: r.ratio,
        meetsThreshold: r.meetsThreshold,
        grade: r.grade,
        gradeHi: r.gradeHi,
        source: r.totalSource
      };
    });

    var aboveThreshold = comparisonList.filter(function (c) { return c.meetsThreshold === true; }).map(function (c) { return c.code; });
    var belowThreshold = comparisonList.filter(function (c) { return c.meetsThreshold === false; }).map(function (c) { return c.code; });
    var strongest = comparisonList.length ? comparisonList[0] : null;
    var weakest = comparisonList.length ? comparisonList[comparisonList.length - 1] : null;

    var summaryHi;
    if (comparisonList.length === 0) {
      summaryHi = 'इंजन से पूर्ण षड्बल डेटा उपलब्ध नहीं है — केवल मानक नैसर्गिक बल (F23) और उपलब्ध होने पर अनुमानित दिग बल (F20) दर्शाया गया है; काल व चेष्टा बल का अनुमान नहीं लगाया गया।';
    } else {
      summaryHi = 'षड्बल तुलना में ' + strongest.nameHi + ' सर्वाधिक बली (' + strongest.totalRupas + ' रूप, अनुपात ' + strongest.ratio + ') तथा ' +
        weakest.nameHi + ' सबसे निर्बल (' + weakest.totalRupas + ' रूप, अनुपात ' + weakest.ratio + ') हैं। ' +
        aboveThreshold.length + '/7 ग्रह BPHS न्यूनतम मानक पूर्ण करते हैं।';
    }

    var featureBreakdown = {
      F19_sthanaBala: rows.map(function (r) { return { code: r.code, nameHi: r.nameHi, virupas: r.components.sthana.virupas, rupas: r.components.sthana.rupas, source: r.components.sthana.source }; }),
      F20_digBala: rows.map(function (r) { return { code: r.code, nameHi: r.nameHi, virupas: r.components.dig.virupas, rupas: r.components.dig.rupas, bestHouse: r.components.dig.bestHouse, source: r.components.dig.source }; }),
      F21_kalaBala: rows.map(function (r) { return { code: r.code, nameHi: r.nameHi, virupas: r.components.kala.virupas, rupas: r.components.kala.rupas, source: r.components.kala.source }; }),
      F22_cheshtaBala: rows.map(function (r) { return { code: r.code, nameHi: r.nameHi, virupas: r.components.cheshta.virupas, rupas: r.components.cheshta.rupas, source: r.components.cheshta.source }; }),
      F23_naisargikaBala: rows.map(function (r) { return { code: r.code, nameHi: r.nameHi, virupas: r.components.naisargika.virupas, rupas: r.components.naisargika.rupas, source: r.components.naisargika.source }; }),
      F24_strengthComparison: comparisonList
    };

    return {
      available: enginePlanetCount > 0,
      hasCompleteTotals: comparisonList.length === PLANET_CODES_7.length,
      enginePlanetCount: enginePlanetCount,
      requiredThresholdsRupas: Object.assign({}, SHADBALA_REQUIRED_RUPAS),
      naisargikaConstantsVirupas: Object.assign({}, NAISARGIKA_BALA_VIRUPAS),
      byPlanet: byPlanet,
      planets: rows,
      comparison: {
        featureId: 'F24',
        available: comparisonList.length > 0,
        ranked: comparisonList,
        strongest: strongest,
        weakest: weakest,
        aboveThreshold: aboveThreshold,
        belowThreshold: belowThreshold,
        summaryHi: summaryHi
      },
      featureBreakdown: featureBreakdown
    };
  }

  function isStrongDignity(code) {
    return code === 'exalted' || code === 'mooltrikona' || code === 'own' || code === 'great_friend';
  }

  function isWeakDignity(code) {
    return code === 'debilitated' || code === 'great_enemy' || code === 'enemy';
  }

  function isKendraOrTrikona(h) {
    return h === 1 || h === 4 || h === 5 || h === 7 || h === 9 || h === 10;
  }

  function isDusthana(h) {
    return h === 6 || h === 8 || h === 12;
  }

  function formatPlanetBriefHi(p) {
    if (!p || p.signNum === null) return (p ? p.nameHi : 'ग्रह') + ' (अनुपलब्ध)';
    var dig = p.dignity && p.dignity.labelHi ? ', ' + p.dignity.labelHi : '';
    var hStr = p.houseNumber !== null ? ' (' + p.houseNumber + 'वें भाव में' + dig + ')' : (dig ? ' (' + dig.slice(2) + ')' : '');
    return p.nameHi + ' ' + p.signHi + ' राशि' + hStr;
  }

  /**
   * 2. interpretKeyVargas(chart) — Features F25–F31
   * Structured Hindi interpretive summaries for D2, D3, D4, D7, D9, D10, D24.
   * Reuses SjkVargaStrength.buildCompleteShodashvarga(chart) when available.
   */
  function interpretKeyVargas(chart) {
    var helper = resolveVargaHelper();
    var shoda = (helper && chart && typeof chart === 'object')
      ? helper.buildCompleteShodashvarga(chart)
      : null;

    var byVarga = {};
    var list = [];
    var availableCount = 0;

    for (var i = 0; i < KEY_VARGA_SPECS.length; i++) {
      var spec = KEY_VARGA_SPECS[i];
      var vData = shoda && shoda.vargas ? shoda.vargas[spec.code] : null;
      var isAvail = Boolean(vData && vData.available && vData.source !== 'unavailable');

      if (!isAvail) {
        var unavailObj = {
          featureId: spec.featureId,
          code: spec.code,
          nameEn: spec.nameEn,
          nameHi: spec.nameHi,
          domainEn: spec.domainEn,
          domainHi: spec.domainHi,
          available: false,
          status: 'unavailable',
          source: 'unavailable',
          lagna: null,
          focusHouse: null,
          karakas: [],
          strongPlanets: [],
          weakPlanets: [],
          strengthScore: null,
          strengthLabelHi: 'अनुपलब्ध',
          highlightsHi: [spec.nameHi + ' गणना हेतु लग्न व ग्रहों के सटीक अंश (longitude) उपलब्ध नहीं हैं।'],
          summaryHi: spec.nameHi + ' विश्लेषण अनुपलब्ध — सटीक ग्रह अंश (longitude) उपलब्ध नहीं होने के कारण D1 का प्रतिस्थापन नहीं किया गया।'
        };
        byVarga[spec.code] = unavailObj;
        list.push(unavailObj);
        continue;
      }

      availableCount += 1;

      var lagnaSignNum = vData.lagnaSignNum;
      var lagnaLordCode = vData.vargesh;
      var lagnaLordData = lagnaLordCode ? vData.planets[lagnaLordCode] : null;
      var lagnaInfo = {
        signNum: lagnaSignNum,
        signHi: vData.lagnaSignHi,
        signEn: vData.lagnaSignEn,
        lordCode: lagnaLordCode,
        lordHi: vData.vargeshHi,
        lordHouseInVarga: lagnaLordData ? lagnaLordData.houseNumber : null,
        lordSignHi: lagnaLordData ? lagnaLordData.signHi : 'अनुपलब्ध',
        lordDignityCode: lagnaLordData && lagnaLordData.dignity ? lagnaLordData.dignity.code : null,
        lordDignityHi: lagnaLordData && lagnaLordData.dignity ? lagnaLordData.dignity.labelHi : '—'
      };

      // Gather strong/weak/missing planets in this Varga
      var strongPlanets = [];
      var weakPlanets = [];
      var missingPlanets = [];
      for (var pIdx = 0; pIdx < PLANET_CODES_9.length; pIdx++) {
        var pCode = PLANET_CODES_9[pIdx];
        var pd = vData.planets[pCode];
        if (!pd || pd.signNum === null) {
          missingPlanets.push(pCode);
          continue;
        }
        var dCode = pd.dignity ? pd.dignity.code : null;
        if (isStrongDignity(dCode)) {
          strongPlanets.push({ code: pCode, nameHi: pd.nameHi, signHi: pd.signHi, houseNumber: pd.houseNumber, dignityCode: dCode, dignityHi: pd.dignity.labelHi });
        } else if (isWeakDignity(dCode)) {
          weakPlanets.push({ code: pCode, nameHi: pd.nameHi, signHi: pd.signHi, houseNumber: pd.houseNumber, dignityCode: dCode, dignityHi: pd.dignity.labelHi });
        }
      }

      // Focus house evaluation (for D3, D4, D7, D9, D10, D24)
      var focusHouseInfo = null;
      if (spec.focusHouse !== null && lagnaSignNum !== null) {
        var fhSignNum = ((lagnaSignNum - 1 + (spec.focusHouse - 1)) % 12) + 1;
        var fhLordCode = SIGN_LORDS[fhSignNum];
        var fhLordData = vData.planets[fhLordCode];
        var fhOccupants = [];
        for (var oi = 0; oi < PLANET_CODES_9.length; oi++) {
          var oc = PLANET_CODES_9[oi];
          if (vData.planets[oc] && vData.planets[oc].houseNumber === spec.focusHouse) {
            fhOccupants.push({ code: oc, nameHi: vData.planets[oc].nameHi, dignityHi: vData.planets[oc].dignity ? vData.planets[oc].dignity.labelHi : '—' });
          }
        }
        focusHouseInfo = {
          houseNum: spec.focusHouse,
          signNum: fhSignNum,
          signHi: SIGN_NAMES_HI[fhSignNum],
          lordCode: fhLordCode,
          lordHi: PLANET_META[fhLordCode].nameHi,
          lordHouseInVarga: fhLordData ? fhLordData.houseNumber : null,
          lordSignHi: fhLordData ? fhLordData.signHi : 'अनुपलब्ध',
          lordDignityCode: fhLordData && fhLordData.dignity ? fhLordData.dignity.code : null,
          lordDignityHi: fhLordData && fhLordData.dignity ? fhLordData.dignity.labelHi : '—',
          occupants: fhOccupants
        };
      }

      // Karaka evaluations
      var karakasOut = [];
      for (var kIdx = 0; kIdx < spec.karakas.length; kIdx++) {
        var kCode = spec.karakas[kIdx];
        var kd = vData.planets[kCode];
        karakasOut.push({
          code: kCode,
          nameHi: PLANET_META[kCode].nameHi,
          available: Boolean(kd && kd.signNum !== null),
          signNum: kd ? kd.signNum : null,
          signHi: kd ? kd.signHi : 'अनुपलब्ध',
          houseNumber: kd ? kd.houseNumber : null,
          dignityCode: kd && kd.dignity ? kd.dignity.code : null,
          dignityHi: kd && kd.dignity ? kd.dignity.labelHi : '—'
        });
      }

      // Compute transparent strength score (0..100) from real Varga factors
      var score = 50;
      if (lagnaInfo.lordHouseInVarga !== null) {
        if (isKendraOrTrikona(lagnaInfo.lordHouseInVarga)) score += 10;
        else if (isDusthana(lagnaInfo.lordHouseInVarga)) score -= 10;
      }
      if (isStrongDignity(lagnaInfo.lordDignityCode)) score += 10;
      else if (isWeakDignity(lagnaInfo.lordDignityCode)) score -= 10;

      if (focusHouseInfo) {
        if (focusHouseInfo.lordHouseInVarga !== null) {
          if (isKendraOrTrikona(focusHouseInfo.lordHouseInVarga)) score += 8;
          else if (isDusthana(focusHouseInfo.lordHouseInVarga)) score -= 8;
        }
        if (isStrongDignity(focusHouseInfo.lordDignityCode)) score += 8;
        else if (isWeakDignity(focusHouseInfo.lordDignityCode)) score -= 8;
      }

      for (var ks = 0; ks < karakasOut.length; ks++) {
        if (!karakasOut[ks].available) continue;
        if (isStrongDignity(karakasOut[ks].dignityCode)) score += 6;
        else if (isWeakDignity(karakasOut[ks].dignityCode)) score -= 6;
      }

      // Special Varga-specific logic & highlights
      var highlightsHi = [];
      var extra = {};

      if (spec.code === 'D2') {
        var suryaHoraPlanets = [];
        var chandraHoraPlanets = [];
        for (var hIdx = 0; hIdx < PLANET_CODES_7.length; hIdx++) {
          var hc = PLANET_CODES_7[hIdx];
          var hp = vData.planets[hc];
          if (!hp || hp.signNum === null) continue;
          if (hp.signNum === 5) suryaHoraPlanets.push(hp.nameHi);
          else if (hp.signNum === 4) chandraHoraPlanets.push(hp.nameHi);
        }
        var lagnaHoraHi = lagnaSignNum === 5 ? 'सूर्य होरा (सिंह)' : (lagnaSignNum === 4 ? 'चन्द्र होरा (कर्क)' : lagnaInfo.signHi);
        extra.suryaHoraCount = suryaHoraPlanets.length;
        extra.chandraHoraCount = chandraHoraPlanets.length;
        extra.suryaHoraPlanetsHi = suryaHoraPlanets;
        extra.chandraHoraPlanetsHi = chandraHoraPlanets;
        extra.lagnaHoraHi = lagnaHoraHi;

        highlightsHi.push('होरा लग्न ' + lagnaHoraHi + ' में है (स्वामी ' + lagnaInfo.lordHi + ')।');
        highlightsHi.push('सूर्य होरा (स्वप्रयास/पुरुषार्थ से धन): ' + (suryaHoraPlanets.length ? suryaHoraPlanets.join(', ') : 'कोई ग्रह नहीं') + ' (' + suryaHoraPlanets.length + ' ग्रह)।');
        highlightsHi.push('चन्द्र होरा (सहज/पारिवारिक व संचित धन): ' + (chandraHoraPlanets.length ? chandraHoraPlanets.join(', ') : 'कोई ग्रह नहीं') + ' (' + chandraHoraPlanets.length + ' ग्रह)।');
        if (suryaHoraPlanets.length > 0 && chandraHoraPlanets.length > 0) score += 8;
      } else {
        if (lagnaSignNum !== null) {
          highlightsHi.push(
            spec.nameHi + ' लग्न ' + lagnaInfo.signHi + ' राशि में है; लग्नेश ' + lagnaInfo.lordHi +
            (lagnaInfo.lordHouseInVarga !== null ? ' ' + lagnaInfo.lordHouseInVarga + 'वें भाव (' + lagnaInfo.lordSignHi + ', ' + lagnaInfo.lordDignityHi + ') में स्थित हैं।' : ' की स्थिति आंशिक है।')
          );
        }
        if (focusHouseInfo) {
          var occStr = focusHouseInfo.occupants.length
            ? ' स्थित ग्रह: ' + focusHouseInfo.occupants.map(function (o) { return o.nameHi; }).join(', ') + '।'
            : ' यह भाव रिक्त है।';
          highlightsHi.push(
            'प्रमुख ' + focusHouseInfo.houseNum + 'वां भाव ' + focusHouseInfo.signHi + ' राशि में है; भावेश ' + focusHouseInfo.lordHi +
            (focusHouseInfo.lordHouseInVarga !== null ? ' ' + focusHouseInfo.lordHouseInVarga + 'वें भाव (' + focusHouseInfo.lordDignityHi + ') में हैं।' : ' अनुपलब्ध हैं।') + occStr
          );
        }
      }

      if (spec.code === 'D9' && shoda && shoda.vargottama) {
        var vList = shoda.vargottama.list || [];
        extra.vargottamaList = vList.slice();
        if (vList.length > 0) {
          score += Math.min(12, vList.length * 4);
          var vNames = vList.map(function (c) { return c === 'Asc' ? 'लग्न' : (PLANET_META[c] ? PLANET_META[c].nameHi : c); });
          highlightsHi.push('वर्गोत्तम स्थिति (D1=D9): ' + vNames.join(', ') + ' — यह विशेष स्थायी बल प्रदान करता है।');
        } else {
          highlightsHi.push('इस कुंडली में कोई ग्रह वर्गोत्तम (D1=D9) नहीं है।');
        }
      }

      // Karaka highlight
      var availKarakas = karakasOut.filter(function (k) { return k.available; });
      if (availKarakas.length > 0) {
        highlightsHi.push('प्रमुख कारक स्थिति: ' + availKarakas.map(function (k) {
          return k.nameHi + ' ' + k.signHi + (k.houseNumber !== null ? ' (' + k.houseNumber + 'वां भाव, ' + k.dignityHi + ')' : '');
        }).join('; ') + '।');
      }

      if (strongPlanets.length > 0) {
        highlightsHi.push('उच्च/स्वराशि/मित्र बली ग्रह: ' + strongPlanets.map(function (p) { return p.nameHi + ' (' + p.dignityHi + ')'; }).join(', ') + '।');
      }
      if (weakPlanets.length > 0) {
        highlightsHi.push('नीच/शत्रु राशि में संवेदनशील ग्रह: ' + weakPlanets.map(function (p) { return p.nameHi + ' (' + p.dignityHi + ')'; }).join(', ') + '।');
      }
      if (missingPlanets.length > 0) {
        highlightsHi.push('अनुपलब्ध अंश वाले ग्रह: ' + missingPlanets.join(', ') + '।');
      }

      score = Math.max(10, Math.min(100, Math.round(score)));
      var strengthLabelHi = score >= 70 ? 'प्रबल' : (score >= 45 ? 'मध्यम' : 'संवेदनशील');

      var summaryHi = spec.nameHi + ' (' + spec.domainHi + ') की समग्र स्थिति ' + strengthLabelHi + ' (' + score + '/100) है। ' + highlightsHi.slice(0, 3).join(' ');

      var vargaOut = Object.assign({
        featureId: spec.featureId,
        code: spec.code,
        nameEn: spec.nameEn,
        nameHi: spec.nameHi,
        domainEn: spec.domainEn,
        domainHi: spec.domainHi,
        available: true,
        status: 'available',
        source: vData.source,
        lagna: lagnaInfo,
        focusHouse: focusHouseInfo,
        karakas: karakasOut,
        strongPlanets: strongPlanets,
        weakPlanets: weakPlanets,
        missingPlanets: missingPlanets,
        strengthScore: score,
        strengthLabelHi: strengthLabelHi,
        highlightsHi: highlightsHi,
        summaryHi: summaryHi
      }, extra);

      byVarga[spec.code] = vargaOut;
      list.push(vargaOut);
    }

    return {
      available: availableCount > 0,
      availableCount: availableCount,
      totalKeyVargas: KEY_VARGA_SPECS.length,
      vargaOrder: KEY_VARGA_SPECS.map(function (s) { return s.code; }),
      shodashvargaSource: shoda ? 'SjkVargaStrength' : 'unavailable',
      vargottama: shoda ? shoda.vargottama : { Asc: null, planets: {}, list: [] },
      byVarga: byVarga,
      list: list
    };
  }

  function gradeSavBindus(bindus) {
    if (bindus >= 30) {
      return { grade: 'Strong', gradeHi: 'प्रबल', noteHi: 'उच्च बिंदु (≥30) — इस भाव से संबंधित फलों में समृद्धि व सहज सफलता।' };
    }
    if (bindus >= 25) {
      return { grade: 'Moderate', gradeHi: 'मध्यम', noteHi: 'संतुलित बिंदु (25–29) — नियमित प्रयास से स्थिर परिणाम।' };
    }
    return { grade: 'Weak', gradeHi: 'निर्बल', noteHi: 'न्यून बिंदु (<25) — इस भाव के विषयों में अतिरिक्त सावधानी व प्रयास आवश्यक।' };
  }

  function isValid12Array(arr) {
    if (!Array.isArray(arr) || arr.length !== 12) return false;
    for (var i = 0; i < 12; i++) {
      if (!isFiniteNum(arr[i])) return false;
    }
    return true;
  }

  /**
   * 3. analyzeAshtakavargaFull(chart) — Feature F32
   * Structured Sarvashtakavarga (SAV) house-by-house grading (>=30 प्रबल, 25-29 मध्यम, <25 निर्बल)
   * + Bhinnashtakavarga (BAV) per-planet bindus if present (NEVER fabricating BAV tables!).
   */
  function analyzeAshtakavargaFull(chart) {
    var rawAv = (chart && typeof chart === 'object' && chart.ashtakavarga && typeof chart.ashtakavarga === 'object')
      ? chart.ashtakavarga
      : null;

    var lagnaSignNum = extractLagnaSignNum(chart);

    // --- 1. Sarvashtakavarga (SAV) ---
    var savBySign = null;
    if (rawAv) {
      if (isValid12Array(rawAv.savBySign)) savBySign = rawAv.savBySign.map(Number);
      else if (isValid12Array(rawAv.sav)) savBySign = rawAv.sav.map(Number);
      else if (isValid12Array(rawAv.sarvashtakavarga)) savBySign = rawAv.sarvashtakavarga.map(Number);
    }

    var savHouses = [];
    if (rawAv && Array.isArray(rawAv.savByHouse) && rawAv.savByHouse.length === 12) {
      for (var i = 0; i < 12; i++) {
        var rawH = rawAv.savByHouse[i];
        var bindusVal = typeof rawH === 'object' && rawH !== null ? (rawH.bindus ?? rawH.points) : rawH;
        if (!isFiniteNum(bindusVal)) { savHouses = []; break; }
        var bindus = Number(bindusVal);
        var hNum = (typeof rawH === 'object' && rawH !== null && isFiniteNum(rawH.house)) ? Number(rawH.house) : (i + 1);
        var sNum = (typeof rawH === 'object' && rawH !== null && isValidSign(rawH.signNum))
          ? Number(rawH.signNum)
          : (lagnaSignNum !== null ? ((lagnaSignNum - 1 + (hNum - 1)) % 12) + 1 : null);
        var g = gradeSavBindus(bindus);
        savHouses.push({
          house: hNum,
          signNum: sNum,
          signHi: sNum ? SIGN_NAMES_HI[sNum] : '—',
          signEn: sNum ? SIGN_NAMES_EN[sNum] : null,
          bindus: bindus,
          grade: g.grade,
          gradeHi: g.gradeHi,
          domainHi: HOUSE_DOMAINS_HI[hNum] || '',
          interpretationHi: g.noteHi
        });
      }
    } else if (savBySign && lagnaSignNum !== null) {
      for (var h = 0; h < 12; h++) {
        var sIdx = (lagnaSignNum - 1 + h) % 12;
        var bVal = savBySign[sIdx];
        var gr = gradeSavBindus(bVal);
        savHouses.push({
          house: h + 1,
          signNum: sIdx + 1,
          signHi: SIGN_NAMES_HI[sIdx + 1],
          signEn: SIGN_NAMES_EN[sIdx + 1],
          bindus: bVal,
          grade: gr.grade,
          gradeHi: gr.gradeHi,
          domainHi: HOUSE_DOMAINS_HI[h + 1] || '',
          interpretationHi: gr.noteHi
        });
      }
    }

    var savAvailable = savHouses.length === 12;
    var savGrandTotal = null;
    if (rawAv && isFiniteNum(rawAv.grandTotal)) {
      savGrandTotal = Number(rawAv.grandTotal);
    } else if (savAvailable) {
      savGrandTotal = savHouses.reduce(function (acc, x) { return acc + x.bindus; }, 0);
    } else if (savBySign) {
      savGrandTotal = savBySign.reduce(function (acc, x) { return acc + x; }, 0);
    }

    var strongHouses = savHouses.filter(function (x) { return x.bindus >= 30; });
    var moderateHouses = savHouses.filter(function (x) { return x.bindus >= 25 && x.bindus <= 29; });
    var weakHouses = savHouses.filter(function (x) { return x.bindus < 25; });
    var sortedSav = savHouses.slice().sort(function (a, b) { return b.bindus - a.bindus; });

    function sumHouses(houseNums) {
      if (!savAvailable) return null;
      var s = 0;
      for (var k = 0; k < houseNums.length; k++) {
        var found = savHouses.find(function (x) { return x.house === houseNums[k]; });
        if (found) s += found.bindus;
      }
      return s;
    }

    var savSummaryHi;
    if (!savAvailable) {
      savSummaryHi = 'सर्वाष्टकवर्ग (SAV) डेटा उपलब्ध नहीं है।';
    } else {
      savSummaryHi = 'कुल सर्वाष्टकवर्ग बिंदु: ' + savGrandTotal + '। प्रबल भाव (≥30): ' +
        (strongHouses.length ? strongHouses.map(function (x) { return x.house + 'वां (' + x.bindus + ')'; }).join(', ') : 'कोई नहीं') +
        '; मध्यम भाव (25–29): ' + moderateHouses.length + '; निर्बल भाव (<25): ' +
        (weakHouses.length ? weakHouses.map(function (x) { return x.house + 'वां (' + x.bindus + ')'; }).join(', ') : 'कोई नहीं') + '।';
    }

    // --- 2. Bhinnashtakavarga (BAV) — NEVER fabricated ---
    var rawBavSign = null;
    var rawBavHouse = null;
    if (rawAv) {
      if (rawAv.bav && typeof rawAv.bav === 'object') {
        rawBavSign = rawAv.bav;
      } else if (rawAv.bavBySign && typeof rawAv.bavBySign === 'object') {
        rawBavSign = rawAv.bavBySign;
      }
      if (rawAv.bavByHouse && typeof rawAv.bavByHouse === 'object') {
        rawBavHouse = rawAv.bavByHouse;
      }
    }

    var bavByPlanet = {};
    var bavPlanetCount = 0;

    if (rawBavSign || rawBavHouse) {
      for (var pIdx = 0; pIdx < PLANET_CODES_7.length; pIdx++) {
        var pCode = PLANET_CODES_7[pIdx];
        var signArr = rawBavSign && isValid12Array(rawBavSign[pCode]) ? rawBavSign[pCode].map(Number) : null;
        var houseArr = rawBavHouse && isValid12Array(rawBavHouse[pCode]) ? rawBavHouse[pCode].map(Number) : null;

        if (!signArr && !houseArr) continue;

        // Derive houseArr from signArr only if lagnaSignNum is known
        if (!houseArr && signArr && lagnaSignNum !== null) {
          houseArr = [];
          for (var hh = 0; hh < 12; hh++) {
            houseArr.push(signArr[(lagnaSignNum - 1 + hh) % 12]);
          }
        }
        // Derive signArr from houseArr only if lagnaSignNum is known
        if (!signArr && houseArr && lagnaSignNum !== null) {
          signArr = new Array(12).fill(0);
          for (var sh = 0; sh < 12; sh++) {
            signArr[(lagnaSignNum - 1 + sh) % 12] = houseArr[sh];
          }
        }

        bavPlanetCount += 1;
        var activeArr = houseArr || signArr;
        var total = activeArr.reduce(function (a, b) { return a + b; }, 0);
        var highHouses = [];
        var lowHouses = [];
        if (houseArr) {
          for (var hi = 0; hi < 12; hi++) {
            if (houseArr[hi] >= 5) highHouses.push({ house: hi + 1, bindus: houseArr[hi] });
            if (houseArr[hi] <= 2) lowHouses.push({ house: hi + 1, bindus: houseArr[hi] });
          }
        }

        var natalSign = chart && chart.planets && chart.planets[pCode] && isValidSign(chart.planets[pCode].signNum)
          ? Number(chart.planets[pCode].signNum)
          : null;
        var natalBindus = (signArr && natalSign !== null) ? signArr[natalSign - 1] : null;
        var natalGradeHi = natalBindus === null ? '—' : (natalBindus >= 5 ? 'प्रबल' : (natalBindus >= 4 ? 'मध्यम' : 'निर्बल'));

        bavByPlanet[pCode] = {
          code: pCode,
          nameEn: PLANET_META[pCode].nameEn,
          nameHi: PLANET_META[pCode].nameHi,
          bySign: signArr,
          byHouse: houseArr,
          totalBindus: total,
          natalSignNum: natalSign,
          natalBindus: natalBindus,
          natalGradeHi: natalGradeHi,
          strongHouses: highHouses,
          weakHouses: lowHouses,
          source: 'engine'
        };
      }
    }

    var bavAvailable = bavPlanetCount > 0;

    return {
      featureId: 'F32',
      available: savAvailable || bavAvailable,
      savAvailable: savAvailable,
      bavAvailable: bavAvailable,
      sav: {
        available: savAvailable,
        source: savAvailable ? 'engine' : 'unavailable',
        grandTotal: savGrandTotal,
        averageBindus: savAvailable ? round2(savGrandTotal / 12) : null,
        bySign: savBySign || [],
        houses: savHouses,
        strongHouses: strongHouses.map(function (x) { return x.house; }),
        moderateHouses: moderateHouses.map(function (x) { return x.house; }),
        weakHouses: weakHouses.map(function (x) { return x.house; }),
        strongestHouse: sortedSav[0] || null,
        weakestHouse: sortedSav.length ? sortedSav[sortedSav.length - 1] : null,
        groupTotals: {
          kendra: sumHouses([1, 4, 7, 10]),
          trikona: sumHouses([1, 5, 9]),
          upachaya: sumHouses([3, 6, 10, 11]),
          dusthana: sumHouses([6, 8, 12])
        },
        summaryHi: savSummaryHi
      },
      bav: {
        available: bavAvailable,
        source: bavAvailable ? 'engine' : 'unavailable',
        planetCount: bavPlanetCount,
        byPlanet: bavByPlanet,
        noteHi: bavAvailable
          ? 'भिन्नाष्टकवर्ग (BAV) इंजन डेटा से प्राप्त (' + bavPlanetCount + '/7 ग्रह)।'
          : 'भिन्नाष्टकवर्ग (BAV) तालिका इंजन द्वारा गणना नहीं की गई है — अनुमानित नहीं किया गया।'
      }
    };
  }

  return {
    PLANET_CODES_7: PLANET_CODES_7,
    NAISARGIKA_BALA_VIRUPAS: NAISARGIKA_BALA_VIRUPAS,
    SHADBALA_REQUIRED_RUPAS: SHADBALA_REQUIRED_RUPAS,
    DIG_BALA_HOUSES: DIG_BALA_HOUSES,
    KEY_VARGA_SPECS: KEY_VARGA_SPECS,
    analyzeShadbalaComponents: analyzeShadbalaComponents,
    interpretKeyVargas: interpretKeyVargas,
    analyzeAshtakavargaFull: analyzeAshtakavargaFull
  };
});
