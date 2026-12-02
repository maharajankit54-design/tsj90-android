'use strict';
/**
 * Shreeji Jyotish Kendra — 100-Feature Connected Ultimate Release (Agent 1)
 * Wave 2 Planetary Conditions Module:
 *   - F11: analyzePlanetaryWar(chart)     — Graha Yuddha (Planetary War)
 *   - F14: buildPanchadhaMaitri(chart)    — 5-Fold Compound Planetary Friendship
 *   - F15: analyzeDispositorChains(chart) — Sign Dispositor Chain & Parivartana Analysis
 *
 * Pure, zero-dependency browser + Node UMD module exposing
 * `window.SjkPlanetaryConditions` and `module.exports`.
 *
 * Strict integrity rules:
 *   - Never mutates input `chart`.
 *   - Never fabricates ecliptic latitude when unavailable.
 *   - Strictly follows Parashari Naisargika + Tatkalika Maitri & Surya Siddhanta Graha Yuddha rules.
 */
(function attachSjkPlanetaryConditions(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkPlanetaryConditions = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createSjkPlanetaryConditions() {
  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const SIGN_NAMES_EN = [
    '', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];

  const SIGN_LORDS = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };

  const PLANET_META = {
    Asc: { code: 'Asc', en: 'Lagna',   hi: 'लग्न',  shortHi: 'ल'  },
    Su:  { code: 'Su',  en: 'Sun',     hi: 'सूर्य', shortHi: 'सू' },
    Mo:  { code: 'Mo',  en: 'Moon',    hi: 'चन्द्र', shortHi: 'चं' },
    Ma:  { code: 'Ma',  en: 'Mars',    hi: 'मंगल',  shortHi: 'मं' },
    Me:  { code: 'Me',  en: 'Mercury', hi: 'बुध',   shortHi: 'बु' },
    Ju:  { code: 'Ju',  en: 'Jupiter', hi: 'गुरु',  shortHi: 'गु' },
    Ve:  { code: 'Ve',  en: 'Venus',   hi: 'शुक्र', shortHi: 'शु' },
    Sa:  { code: 'Sa',  en: 'Saturn',  hi: 'शनि',   shortHi: 'श'  },
    Ra:  { code: 'Ra',  en: 'Rahu',    hi: 'राहु',  shortHi: 'रा' },
    Ke:  { code: 'Ke',  en: 'Ketu',    hi: 'केतु',  shortHi: 'के' }
  };

  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const GRAHA_YUDDHA_PLANETS = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'];

  // Classical Parashari Naisargika (Natural) Maitri table (BPHS Ch. 3)
  const NAISARGIKA_MAITRI = {
    Su: { F: ['Mo', 'Ma', 'Ju'], N: ['Me'],                     E: ['Ve', 'Sa']       },
    Mo: { F: ['Su', 'Me'],       N: ['Ma', 'Ju', 'Ve', 'Sa'],   E: []                 },
    Ma: { F: ['Su', 'Mo', 'Ju'], N: ['Ve', 'Sa'],               E: ['Me']             },
    Me: { F: ['Su', 'Ve'],       N: ['Ma', 'Ju', 'Sa'],         E: ['Mo']             },
    Ju: { F: ['Su', 'Mo', 'Ma'], N: ['Sa'],                     E: ['Me', 'Ve']       },
    Ve: { F: ['Me', 'Sa'],       N: ['Ma', 'Ju'],               E: ['Su', 'Mo']       },
    Sa: { F: ['Me', 'Ve'],       N: ['Ju'],                     E: ['Su', 'Mo', 'Ma'] }
  };

  // Tatkalika (Temporary) Maitri friend house offsets from planet
  const TATKALIKA_FRIEND_OFFSETS = new Set([2, 3, 4, 10, 11, 12]);

  // 5-Fold Panchadha Maitri mapping from compound score (-2..+2)
  const PANCHADHA_MAP = {
    2:  { code: 'adhi_mitra',  en: 'Adhi-Mitra',  hi: 'अतिमित्र' },
    1:  { code: 'mitra',       en: 'Mitra',       hi: 'मित्र'    },
    0:  { code: 'sama',        en: 'Sama',        hi: 'सम'       },
    '-1': { code: 'shatru',    en: 'Shatru',      hi: 'शत्रु'    },
    '-2': { code: 'adhi_shatru', en: 'Adhi-Shatru', hi: 'अतिशत्रु' }
  };

  function toFiniteNumber(val) {
    if (val === null || val === undefined || val === '' || typeof val === 'boolean') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  function norm360(deg) {
    return ((deg % 360) + 360) % 360;
  }

  function angularSeparation(lonA, lonB) {
    let diff = Math.abs(norm360(lonA) - norm360(lonB));
    if (diff > 180) diff = 360 - diff;
    return diff;
  }

  function roundDeg(val, decimals = 4) {
    const factor = Math.pow(10, decimals);
    return Math.round(val * factor) / factor;
  }

  function getPlanetLongitude(p) {
    if (!p || typeof p !== 'object') return null;
    const direct = toFiniteNumber(p.longitudeDeg ?? p.longitude ?? p.lon);
    if (direct !== null) return norm360(direct);
    const signNum = toFiniteNumber(p.signNum ?? p.rashiNum);
    const degInSign = toFiniteNumber(p.signDegree ?? p.degInSign ?? p.degree);
    if (signNum !== null && signNum >= 1 && signNum <= 12 && degInSign !== null) {
      return norm360((Math.floor(signNum) - 1) * 30 + degInSign);
    }
    return null;
  }

  function getPlanetLatitude(p) {
    if (!p || typeof p !== 'object') return null;
    return toFiniteNumber(p.latitudeDeg ?? p.lat ?? p.latitude ?? p.eclipticLat ?? p.eclipticLatitude);
  }

  function getSignNum(obj) {
    if (!obj || typeof obj !== 'object') return null;
    const direct = toFiniteNumber(obj.signNum ?? obj.rashiNum);
    if (direct !== null && direct >= 1 && direct <= 12) return Math.floor(direct);
    const lon = getPlanetLongitude(obj);
    if (lon !== null) return Math.floor(lon / 30) + 1;
    return null;
  }

  function getHouseNum(p, ascSign) {
    if (!p || typeof p !== 'object') return null;
    const direct = toFiniteNumber(p.houseNumber ?? p.house);
    if (direct !== null && direct >= 1 && direct <= 12) return Math.floor(direct);
    const s = getSignNum(p);
    if (s !== null && ascSign !== null) {
      return ((s - ascSign + 12) % 12) + 1;
    }
    return null;
  }

  function normalizePlanetCode(code) {
    if (typeof code !== 'string') return null;
    const trimmed = code.trim();
    if (PLANET_META[trimmed]) return trimmed;
    const lower = trimmed.toLowerCase();
    for (const k of Object.keys(PLANET_META)) {
      if (k.toLowerCase() === lower) return k;
    }
    return null;
  }

  function planetNameHi(code) {
    return PLANET_META[code]?.hi || code;
  }

  function signNameHi(signNum) {
    return (signNum >= 1 && signNum <= 12) ? SIGN_NAMES_HI[signNum] : '—';
  }

  // =========================================================================
  // F11 — Planetary War Analysis (Graha Yuddha)
  // =========================================================================
  /**
   * Analyzes Planetary War (Graha Yuddha) among the 5 Tara Grahas:
   * Mars (Ma), Mercury (Me), Jupiter (Ju), Venus (Ve), Saturn (Sa).
   * Excludes Sun, Moon, Rahu, Ketu per classical Surya Siddhanta.
   *
   * Flags war when sidereal longitude separation < 1.0° (with 360° wrap-around).
   * Winner is the northernmost planet (higher ecliptic latitude) if latitude is
   * provided for both planets; otherwise explicitly marks
   * `winnerMethod: 'longitude_proximity_only_latitude_unavailable'`.
   *
   * @param {Object} chart
   * @returns {{ hasWar: boolean, wars: Array<Object>, warCount: number, summaryHi: string }}
   */
  function analyzePlanetaryWar(chart) {
    const wars = [];
    if (!chart || !chart.planets || typeof chart.planets !== 'object') {
      return {
        hasWar: false,
        wars,
        warCount: 0,
        summaryHi: 'कुंडली डेटा उपलब्ध न होने के कारण ग्रह-युद्ध का विश्लेषण नहीं हो सका।'
      };
    }

    const ascSign = getSignNum(chart.lagna);

    for (let i = 0; i < GRAHA_YUDDHA_PLANETS.length; i++) {
      for (let j = i + 1; j < GRAHA_YUDDHA_PLANETS.length; j++) {
        const codeA = GRAHA_YUDDHA_PLANETS[i];
        const codeB = GRAHA_YUDDHA_PLANETS[j];
        const pA = chart.planets[codeA];
        const pB = chart.planets[codeB];
        if (!pA || !pB) continue;

        const lonA = getPlanetLongitude(pA);
        const lonB = getPlanetLongitude(pB);
        if (lonA === null || lonB === null) continue;

        const rawSep = angularSeparation(lonA, lonB);
        if (rawSep >= 1.0) continue;

        const separationDeg = roundDeg(rawSep, 4);
        const latA = getPlanetLatitude(pA);
        const latB = getPlanetLatitude(pB);

        let winner = null;
        let loser = null;
        let winnerMethod = 'longitude_proximity_only_latitude_unavailable';

        if (latA !== null && latB !== null) {
          if (latA > latB) {
            winner = codeA;
            loser = codeB;
            winnerMethod = 'ecliptic_latitude_surya_siddhanta';
          } else if (latB > latA) {
            winner = codeB;
            loser = codeA;
            winnerMethod = 'ecliptic_latitude_surya_siddhanta';
          } else {
            winner = null;
            loser = null;
            winnerMethod = 'ecliptic_latitude_equal_tie';
          }
        }

        const nameAHi = planetNameHi(codeA);
        const nameBHi = planetNameHi(codeB);
        const sepDisplay = separationDeg.toFixed(2);
        let effectHi;

        if (winner && loser) {
          effectHi = `${nameAHi} और ${nameBHi} के बीच ${sepDisplay}° अंतर पर ग्रह-युद्ध (Graha Yuddha) बन रहा है। सूर्य सिद्धांत (उत्तर शर / ecliptic latitude) के अनुसार ${planetNameHi(winner)} विजयी तथा ${planetNameHi(loser)} पराजित है — पराजित ग्रह के भावफल व कारकत्व में क्षीणता तथा विजेता ग्रह के प्रभाव में प्रबलता संभावित है।`;
        } else if (winnerMethod === 'ecliptic_latitude_equal_tie') {
          effectHi = `${nameAHi} और ${nameBHi} के बीच ${sepDisplay}° अंतर पर ग्रह-युद्ध है तथा दोनों का क्रांति-अक्षांश (ecliptic latitude) समान होने से विजेता-पराजित अनिर्णीत है; दोनों ग्रहों के संयुक्त फल में तीव्र संघर्ष संभावित है।`;
        } else {
          effectHi = `${nameAHi} और ${nameBHi} के बीच ${sepDisplay}° अंतर पर ग्रह-युद्ध (Graha Yuddha) की स्थिति है। क्रांति-अक्षांश (ecliptic latitude) अनुपलब्ध होने के कारण विजेता-पराजित का निर्धारण नहीं किया गया है; दोनों ग्रहों के संबंधित भावफल में अस्थिरता व संघर्ष संभावित है।`;
        }

        const signA = getSignNum(pA);
        const houseA = getHouseNum(pA, ascSign);

        wars.push({
          planetA: codeA,
          planetB: codeB,
          planetAHi: nameAHi,
          planetBHi: nameBHi,
          separationDeg,
          longitudeA: roundDeg(lonA, 4),
          longitudeB: roundDeg(lonB, 4),
          latitudeA: latA !== null ? roundDeg(latA, 4) : null,
          latitudeB: latB !== null ? roundDeg(latB, 4) : null,
          signNum: signA,
          signHi: signNameHi(signA),
          houseNumber: houseA,
          winner,
          loser,
          winnerHi: winner ? planetNameHi(winner) : null,
          loserHi: loser ? planetNameHi(loser) : null,
          winnerMethod,
          effectHi
        });
      }
    }

    const hasWar = wars.length > 0;
    const summaryHi = hasWar
      ? `कुंडली में ${wars.length} ग्रह-युद्ध (Graha Yuddha) योग पाए गए: ${wars.map(w => `${w.planetAHi}-${w.planetBHi} (${w.separationDeg.toFixed(2)}°)`).join(', ')}।`
      : 'कुंडली में मंगल, बुध, गुरु, शुक्र और शनि के मध्य कोई ग्रह-युद्ध (< 1.0°) नहीं है।';

    return {
      hasWar,
      wars,
      warCount: wars.length,
      summaryHi
    };
  }

  // =========================================================================
  // F14 — Panchadha Maitri (5-Fold Compound Friendship)
  // =========================================================================
  function getNaisargikaScore(pA, pB) {
    const cfg = NAISARGIKA_MAITRI[pA];
    if (!cfg) return 0;
    if (cfg.F.includes(pB)) return 1;
    if (cfg.E.includes(pB)) return -1;
    return 0;
  }

  function getNaisargikaLabels(score) {
    if (score === 1) return { en: 'Friend', hi: 'मित्र' };
    if (score === -1) return { en: 'Enemy', hi: 'शत्रु' };
    return { en: 'Neutral', hi: 'सम' };
  }

  /**
   * Builds the classical Parashari 5-Fold Compound Friendship (Panchadha Maitri)
   * matrix for the 7 classical planets (Su, Mo, Ma, Me, Ju, Ve, Sa).
   *
   * Combines:
   *   - Naisargika (Natural) Maitri: Friend (+1), Neutral (0), Enemy (-1)
   *   - Tatkalika (Temporary) Maitri: 2, 3, 4, 10, 11, 12 houses from planet = Friend (+1);
   *     1, 5, 6, 7, 8, 9 = Enemy (-1)
   * into:
   *   - Adhi-Mitra (अतिमित्र, +2)
   *   - Mitra      (मित्र, +1)
   *   - Sama       (सम, 0)
   *   - Shatru     (शत्रु, -1)
   *   - Adhi-Shatru (अतिशत्रु, -2)
   *
   * @param {Object} chart
   * @returns {{ matrix: Object, summaryRows: Array<Object>, getRelation: Function }}
   */
  function buildPanchadhaMaitri(chart) {
    const ascSign = getSignNum(chart?.lagna);
    const planets = chart?.planets || {};
    const positions = {};

    for (const code of PLANET_CODES_7) {
      const p = planets[code];
      const signNum = getSignNum(p);
      const houseNum = getHouseNum(p, ascSign);
      positions[code] = {
        signNum,
        houseNum,
        // Use house position if available, else fall back to signNum (identical in Whole Sign)
        posIndex: houseNum !== null ? houseNum : signNum
      };
    }

    const matrix = {};
    const summaryRows = [];

    for (const pA of PLANET_CODES_7) {
      matrix[pA] = {};
      const buckets = {
        adhi_mitra: [],
        mitra: [],
        sama: [],
        shatru: [],
        adhi_shatru: []
      };

      for (const pB of PLANET_CODES_7) {
        if (pA === pB) {
          matrix[pA][pB] = {
            planetA: pA,
            planetB: pB,
            isSelf: true,
            available: true,
            houseOffset: 1,
            naturalScore: null,
            natural: 'Self',
            naturalHi: 'स्वयं',
            temporaryScore: null,
            temporary: 'Self',
            temporaryHi: 'स्वयं',
            score: null,
            code: 'self',
            relation: 'Self',
            relationHi: 'स्वयं'
          };
          continue;
        }

        const natScore = getNaisargikaScore(pA, pB);
        const natLabels = getNaisargikaLabels(natScore);
        const posA = positions[pA].posIndex;
        const posB = positions[pB].posIndex;

        if (posA === null || posB === null) {
          matrix[pA][pB] = {
            planetA: pA,
            planetB: pB,
            isSelf: false,
            available: false,
            houseOffset: null,
            naturalScore: natScore,
            natural: natLabels.en,
            naturalHi: natLabels.hi,
            temporaryScore: null,
            temporary: 'Unavailable',
            temporaryHi: 'अनुपलब्ध',
            score: null,
            code: 'unavailable',
            relation: 'Unavailable',
            relationHi: 'अनुपलब्ध'
          };
          continue;
        }

        const houseOffset = ((posB - posA + 12) % 12) + 1;
        const tempScore = TATKALIKA_FRIEND_OFFSETS.has(houseOffset) ? 1 : -1;
        const tempEn = tempScore === 1 ? 'Friend' : 'Enemy';
        const tempHi = tempScore === 1 ? 'मित्र' : 'शत्रु';

        const compoundScore = natScore + tempScore;
        const compound = PANCHADHA_MAP[compoundScore];

        matrix[pA][pB] = {
          planetA: pA,
          planetB: pB,
          isSelf: false,
          available: true,
          houseOffset,
          naturalScore: natScore,
          natural: natLabels.en,
          naturalHi: natLabels.hi,
          temporaryScore: tempScore,
          temporary: tempEn,
          temporaryHi: tempHi,
          score: compoundScore,
          code: compound.code,
          relation: compound.en,
          relationHi: compound.hi
        };

        buckets[compound.code].push(pB);
      }

      const posInfo = positions[pA];
      const fmtList = arr => arr.length ? arr.map(planetNameHi).join(', ') : '—';
      summaryRows.push({
        planet: pA,
        planetHi: planetNameHi(pA),
        house: posInfo.houseNum,
        signNum: posInfo.signNum,
        signHi: signNameHi(posInfo.signNum),
        adhiMitra: buckets.adhi_mitra,
        mitra: buckets.mitra,
        sama: buckets.sama,
        shatru: buckets.shatru,
        adhiShatru: buckets.adhi_shatru,
        summaryHi: `${planetNameHi(pA)}: अतिमित्र (${fmtList(buckets.adhi_mitra)}), मित्र (${fmtList(buckets.mitra)}), सम (${fmtList(buckets.sama)}), शत्रु (${fmtList(buckets.shatru)}), अतिशत्रु (${fmtList(buckets.adhi_shatru)})।`
      });
    }

    function getRelation(pA, pB) {
      const codeA = normalizePlanetCode(pA);
      const codeB = normalizePlanetCode(pB);
      if (!codeA || !codeB) return null;
      return matrix[codeA]?.[codeB] || null;
    }

    return {
      matrix,
      summaryRows,
      getRelation
    };
  }

  // =========================================================================
  // F15 — Dispositor Chain Analysis
  // =========================================================================
  function canonicalizeCycle(cycleNodes) {
    if (!cycleNodes.length) return [];
    let minIdx = 0;
    let minOrder = Infinity;
    for (let i = 0; i < cycleNodes.length; i++) {
      const ord = PLANET_CODES_7.indexOf(cycleNodes[i]);
      const rank = ord === -1 ? 999 : ord;
      if (rank < minOrder) {
        minOrder = rank;
        minIdx = i;
      }
    }
    return cycleNodes.slice(minIdx).concat(cycleNodes.slice(0, minIdx));
  }

  /**
   * Traces the sign dispositor chain for Lagna (Asc) and all 9 planets (Su..Ke).
   * Identifies Final Dispositors (planets in own sign), Mutual Reception loops
   * (2-planet Parivartana or 3+ planet cycles), chain depth, and Hindi summary.
   *
   * @param {Object} chart
   * @returns {{ lagnaChain: Object|null, chainsByPlanet: Object, finalDispositors: Array<Object>, mutualReceptions: Array<Object>, summaryHi: string }}
   */
  function analyzeDispositorChains(chart) {
    if (!chart || typeof chart !== 'object') {
      return {
        lagnaChain: null,
        chainsByPlanet: {},
        finalDispositors: [],
        mutualReceptions: [],
        summaryHi: 'कुंडली डेटा उपलब्ध न होने के कारण अधिपति श्रृंखला (Dispositor Chain) का विश्लेषण नहीं हो सका।'
      };
    }

    const planets = chart.planets || {};
    const ascSign = getSignNum(chart.lagna);

    // Pre-extract sign and house for each entity
    const entitySign = {};
    const entityHouse = {};
    if (ascSign !== null) {
      entitySign.Asc = ascSign;
      entityHouse.Asc = 1;
    }
    for (const code of PLANET_CODES_9) {
      const p = planets[code];
      const s = getSignNum(p);
      if (s !== null) {
        entitySign[code] = s;
        entityHouse[code] = getHouseNum(p, ascSign);
      }
    }

    function traceEntity(startEntity) {
      const startSign = entitySign[startEntity];
      if (startSign === undefined || startSign === null) {
        return {
          entity: startEntity,
          entityHi: planetNameHi(startEntity),
          signNum: null,
          signHi: '—',
          house: null,
          immediateDispositor: null,
          chain: [],
          chainHi: [],
          steps: [],
          depth: 0,
          terminalType: 'unavailable',
          finalDispositor: null,
          isFinalDispositor: false,
          cycle: null
        };
      }

      const chain = [startEntity];
      const steps = [];
      const visitedIndex = new Map();
      visitedIndex.set(startEntity, 0);

      let current = startEntity;
      let terminalType = 'incomplete';
      let finalDispositor = null;
      let cycle = null;

      // Guard loop with max 12 hops (cannot exceed number of classical planets + 1)
      for (let guard = 0; guard < 12; guard++) {
        const curSign = entitySign[current];
        if (curSign === undefined || curSign === null) {
          terminalType = 'incomplete';
          break;
        }
        const nextLord = SIGN_LORDS[curSign];
        if (!nextLord) {
          terminalType = 'incomplete';
          break;
        }

        // Self-dispositor (planet in its own sign)
        if (nextLord === current) {
          terminalType = 'final_dispositor';
          finalDispositor = current;
          break;
        }

        steps.push({
          from: current,
          fromHi: planetNameHi(current),
          signNum: curSign,
          signHi: signNameHi(curSign),
          to: nextLord,
          toHi: planetNameHi(nextLord)
        });

        // Cycle detection (2-planet Parivartana or 3+ planet loop)
        if (visitedIndex.has(nextLord)) {
          const loopStartIdx = visitedIndex.get(nextLord);
          cycle = chain.slice(loopStartIdx);
          chain.push(nextLord);
          terminalType = cycle.length === 2 ? 'mutual_reception' : 'cycle';
          break;
        }

        visitedIndex.set(nextLord, chain.length);
        chain.push(nextLord);

        // If nextLord's sign is missing in chart, stop cleanly
        if (entitySign[nextLord] === undefined || entitySign[nextLord] === null) {
          terminalType = 'incomplete';
          break;
        }

        current = nextLord;
      }

      const immediateDispositor = SIGN_LORDS[startSign] || null;

      return {
        entity: startEntity,
        entityHi: planetNameHi(startEntity),
        signNum: startSign,
        signHi: signNameHi(startSign),
        house: entityHouse[startEntity] ?? null,
        immediateDispositor,
        immediateDispositorHi: immediateDispositor ? planetNameHi(immediateDispositor) : null,
        chain,
        chainHi: chain.map(planetNameHi),
        steps,
        depth: steps.length,
        terminalType,
        finalDispositor,
        finalDispositorHi: finalDispositor ? planetNameHi(finalDispositor) : null,
        isFinalDispositor: startEntity !== 'Asc' && finalDispositor === startEntity && steps.length === 0,
        cycle
      };
    }

    const lagnaChain = ascSign !== null ? traceEntity('Asc') : null;
    const chainsByPlanet = {};
    for (const code of PLANET_CODES_9) {
      chainsByPlanet[code] = traceEntity(code);
    }

    // Collect Final Dispositors & their dependents
    const finalDispMap = new Map();
    for (const code of PLANET_CODES_7) {
      const tr = chainsByPlanet[code];
      if (tr && tr.isFinalDispositor) {
        finalDispMap.set(code, {
          planet: code,
          planetHi: planetNameHi(code),
          signNum: tr.signNum,
          signHi: tr.signHi,
          house: tr.house,
          dependents: [],
          dependentCount: 0,
          isSoleFinalDispositor: false
        });
      }
    }

    const availablePlanets = PLANET_CODES_9.filter(c => chainsByPlanet[c]?.terminalType !== 'unavailable');
    for (const code of availablePlanets) {
      const tr = chainsByPlanet[code];
      if (tr.finalDispositor && finalDispMap.has(tr.finalDispositor) && code !== tr.finalDispositor) {
        finalDispMap.get(tr.finalDispositor).dependents.push(code);
      }
    }

    const finalDispositors = Array.from(finalDispMap.values()).map(fd => {
      fd.dependentCount = fd.dependents.length;
      fd.isSoleFinalDispositor =
        finalDispMap.size === 1 &&
        availablePlanets.length > 0 &&
        availablePlanets.every(c => chainsByPlanet[c].finalDispositor === fd.planet);
      return fd;
    });

    // Collect deduplicated Mutual Receptions & Multi-Planet Cycles
    const seenCycles = new Set();
    const mutualReceptions = [];
    const allTraces = lagnaChain ? [lagnaChain, ...PLANET_CODES_9.map(c => chainsByPlanet[c])] : PLANET_CODES_9.map(c => chainsByPlanet[c]);

    for (const tr of allTraces) {
      if (!tr || !Array.isArray(tr.cycle) || tr.cycle.length < 2) continue;
      const canonical = canonicalizeCycle(tr.cycle);
      const key = canonical.join('->');
      if (seenCycles.has(key)) continue;
      seenCycles.add(key);

      const planetsHi = canonical.map(planetNameHi);
      const signs = canonical.map(p => entitySign[p] ?? null);
      const signsHi = signs.map(s => signNameHi(s));
      const isParivartana = canonical.length === 2;

      mutualReceptions.push({
        planets: canonical,
        planetsHi,
        length: canonical.length,
        type: isParivartana ? 'parivartana_2_planet' : 'multi_planet_cycle',
        typeHi: isParivartana
          ? 'द्वि-ग्रह परिवर्तन योग (Mutual Reception)'
          : `${canonical.length}-ग्रह पारस्परिक चक्र (Multi-Planet Cycle)`,
        signs,
        signsHi,
        summaryHi: isParivartana
          ? `${planetsHi[0]} (${signsHi[0]}) और ${planetsHi[1]} (${signsHi[1]}) के बीच राशि परिवर्तन (Mutual Reception) है।`
          : `${planetsHi.join(' → ')} → ${planetsHi[0]} के बीच ${canonical.length}-ग्रह अधिपति चक्र बन रहा है।`
      });
    }

    // Build concise Hindi summary
    const summaryParts = [];
    if (lagnaChain) {
      summaryParts.push(`लग्न (${lagnaChain.signHi}) श्रृंखला: ${lagnaChain.chainHi.join(' → ')} (गहराई: ${lagnaChain.depth})।`);
    }
    if (finalDispositors.length === 1 && finalDispositors[0].isSoleFinalDispositor) {
      const sole = finalDispositors[0];
      summaryParts.push(`${sole.planetHi} (${sole.signHi}, भाव ${sole.house ?? '—'}) पूरी कुंडली का एकमात्र अंतिम अधिपति (Sole Final Dispositor) है।`);
    } else if (finalDispositors.length > 0) {
      const fdText = finalDispositors.map(fd => `${fd.planetHi} (${fd.signHi})`).join(', ');
      summaryParts.push(`अंतिम अधिपति (स्वराशिस्थ ग्रह): ${fdText}।`);
    } else {
      summaryParts.push('कोई भी ग्रह स्वराशि में न होने के कारण स्वतंत्र अंतिम अधिपति (Final Dispositor) नहीं है।');
    }

    if (mutualReceptions.length > 0) {
      summaryParts.push(`परिवर्तन/चक्र (${mutualReceptions.length}): ${mutualReceptions.map(m => m.planetsHi.join('↔')).join(', ')}।`);
    } else {
      summaryParts.push('कोई पारस्परिक राशि-परिवर्तन या अधिपति-चक्र नहीं है।');
    }

    return {
      lagnaChain,
      chainsByPlanet,
      finalDispositors,
      mutualReceptions,
      summaryHi: summaryParts.join(' ')
    };
  }

  return {
    SIGN_NAMES_HI,
    SIGN_NAMES_EN,
    SIGN_LORDS,
    PLANET_META,
    PLANET_CODES_7,
    PLANET_CODES_9,
    GRAHA_YUDDHA_PLANETS,
    NAISARGIKA_MAITRI,
    analyzePlanetaryWar,
    buildPanchadhaMaitri,
    analyzeDispositorChains
  };
});
