'use strict';
/**
 * Tekri Sarkar Jyotish (TSJ 9.0) — Parashara's Light–Grade Special Astronomical Points Engine
 * 100% Offline, Pure JS (UMD / CommonJS), Zero External Dependencies.
 *
 * Computes:
 *  1. Gandanta (गण्डान्त — Revati-Ashwini, Ashlesha-Magha, Jyeshtha-Moola exact degree junctions)
 *  2. Mrityu Bhaga (मृत्यु भाग — Jataka Parijata / Phaladeepika sensitive degrees ±1° for Lagna & 9 planets)
 *  3. Pushkara Navamsha & Pushkara Bhaga (पुष्कर नवांश एवं पुष्कर भाग)
 *  4. Graha Yuddha / Planetary War (ग्रह युद्ध — < 1° orb among Ma, Me, Ju, Ve, Sa with classical victor)
 *  5. 64th Navamsha & 22nd Drekkana (64वां नवमांश एवं 22वां द्रेष्काण खरेश)
 *  6. Aprakasha Upagrahas (धूम, व्यतिपात, परिवेश, इन्द्रचाप, उपकेतु — exact BPHS solar formulas)
 *  7. Solar Sankranti & Ayana (उत्तरायण / दक्षिणायन एवं संक्रांति)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TsjParasharaSpecialCalc = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const SIGN_HI = ['', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const PLANET_HI = {
    Lagna: 'लग्न', Su: 'सूर्य', Mo: 'चंद्र', Ma: 'मंगल', Me: 'बुध',
    Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
  };
  const SIGN_LORD = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };

  // Classical Mrityu Bhaga degrees (index 1..12 = Aries..Pisces) per Jataka Parijata / Phaladeepika
  const MRITYU_BHAGA = {
    Su: [0, 20, 9, 12, 6, 8, 24, 16, 17, 22, 2, 3, 23],
    Mo: [0, 26, 12, 13, 25, 24, 11, 26, 14, 13, 25, 5, 12],
    Ma: [0, 19, 28, 25, 23, 29, 28, 14, 21, 2, 15, 11, 6],
    Me: [0, 15, 14, 13, 12, 8, 18, 20, 10, 21, 22, 7, 5],
    Ju: [0, 19, 29, 12, 27, 6, 4, 13, 10, 17, 11, 15, 28],
    Ve: [0, 28, 15, 11, 17, 10, 13, 4, 6, 27, 12, 29, 19],
    Sa: [0, 10, 4, 7, 9, 12, 16, 3, 18, 28, 14, 13, 15],
    Ra: [0, 14, 13, 12, 11, 24, 23, 22, 21, 10, 20, 18, 8],
    Ke: [0, 8, 18, 20, 10, 21, 22, 23, 24, 11, 12, 13, 14],
    Lagna: [0, 1, 9, 22, 22, 25, 2, 4, 23, 18, 20, 24, 10]
  };

  // Pushkara Bhaga exact degrees by sign (1..12)
  const PUSHKARA_BHAGA = [0, 21, 14, 18, 8, 19, 9, 24, 11, 23, 14, 19, 9];

  // Pushkara Navamsha degree ranges [start, end] per sign (1..12)
  const PUSHKARA_NAVAMSHA = {
    1: [[20, 23.3333], [26.6667, 30]],
    2: [[6.6667, 10], [13.3333, 16.6667]],
    3: [[16.6667, 20], [23.3333, 26.6667]],
    4: [[0, 3.3333], [6.6667, 10]],
    5: [[20, 23.3333], [26.6667, 30]],
    6: [[6.6667, 10], [13.3333, 16.6667]],
    7: [[16.6667, 20], [23.3333, 26.6667]],
    8: [[0, 3.3333], [6.6667, 10]],
    9: [[20, 23.3333], [26.6667, 30]],
    10: [[6.6667, 10], [13.3333, 16.6667]],
    11: [[16.6667, 20], [23.3333, 26.6667]],
    12: [[0, 3.3333], [6.6667, 10]]
  };

  function norm360(deg) {
    let x = Number(deg) || 0;
    x = x % 360;
    return x < 0 ? x + 360 : x;
  }

  function extractBodies(chart) {
    const out = {};
    if (!chart || typeof chart !== 'object') return out;
    const lag = chart.lagna || chart.ascendant || null;
    if (lag) {
      const lon = lag.lon !== undefined ? norm360(lag.lon) : ((Number(lag.signNum || 1) - 1) * 30 + Number(lag.degInSign ?? lag.deg ?? 0));
      out.Lagna = { key: 'Lagna', lon, signNum: Math.floor(lon / 30) + 1, deg: lon % 30 };
    }
    const raw = chart.planets || {};
    const list = Array.isArray(raw) ? raw : Object.keys(raw).map(k => Object.assign({ key: k }, raw[k]));
    const mapKey = { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' };
    for (const p of list) {
      const k = mapKey[p.key || p.id || p.name] || p.key;
      if (!PLANET_HI[k]) continue;
      const lon = p.lon !== undefined ? norm360(p.lon) : ((Number(p.signNum || 1) - 1) * 30 + Number(p.degInSign ?? p.deg ?? 0));
      out[k] = { key: k, lon, signNum: Math.floor(lon / 30) + 1, deg: lon % 30, retro: Boolean(p.retro || p.isRetro) };
    }
    return out;
  }

  function checkGandanta(bodies) {
    const hits = [];
    const junctions = [
      { nameHi: 'रेवती–अश्विनी (मीन–मेष)', endSign: 12, startSign: 1 },
      { nameHi: 'आश्लेषा–मघा (कर्क–सिंह)', endSign: 4, startSign: 5 },
      { nameHi: 'ज्येष्ठा–मूल (वृश्चिक–धनु)', endSign: 8, startSign: 9 }
    ];
    for (const k of Object.keys(bodies)) {
      const b = bodies[k];
      for (const j of junctions) {
        if (b.signNum === j.endSign && b.deg >= 26.6667) {
          hits.push({
            body: k, bodyHi: PLANET_HI[k], junctionHi: j.nameHi,
            signHi: SIGN_HI[b.signNum], deg: Number(b.deg.toFixed(2)),
            severity: (k === 'Lagna' || k === 'Mo') ? 'प्रमुख' : 'सामान्य',
            noteHi: `${PLANET_HI[k]} ${SIGN_HI[b.signNum]} के अंतिम अंश (${b.deg.toFixed(2)}°) पर जल-अग्नि गण्डान्त में है।`
          });
        } else if (b.signNum === j.startSign && b.deg <= 3.3333) {
          hits.push({
            body: k, bodyHi: PLANET_HI[k], junctionHi: j.nameHi,
            signHi: SIGN_HI[b.signNum], deg: Number(b.deg.toFixed(2)),
            severity: (k === 'Lagna' || k === 'Mo') ? 'प्रमुख' : 'सामान्य',
            noteHi: `${PLANET_HI[k]} ${SIGN_HI[b.signNum]} के प्रारंभिक अंश (${b.deg.toFixed(2)}°) पर गण्डान्त संधि में है।`
          });
        }
      }
    }
    return hits;
  }

  function checkMrityuBhaga(bodies, orb = 1.0) {
    const hits = [];
    for (const k of Object.keys(bodies)) {
      const table = MRITYU_BHAGA[k];
      if (!table) continue;
      const b = bodies[k];
      const targetDeg = table[b.signNum];
      const diff = Math.abs(b.deg - targetDeg);
      if (diff <= orb) {
        hits.push({
          body: k, bodyHi: PLANET_HI[k], signHi: SIGN_HI[b.signNum],
          deg: Number(b.deg.toFixed(2)), mrityuDeg: targetDeg, orbDiff: Number(diff.toFixed(2)),
          noteHi: `${PLANET_HI[k]} (${b.deg.toFixed(2)}°) ${SIGN_HI[b.signNum]} राशि के मृत्यु भाग (${targetDeg}°) के निकट है — दशा/गोचर में सावधानी व शांति अपेक्षित।`
        });
      }
    }
    return hits;
  }

  function checkPushkara(bodies) {
    const navamshaHits = [];
    const bhagaHits = [];
    for (const k of Object.keys(bodies)) {
      const b = bodies[k];
      const ranges = PUSHKARA_NAVAMSHA[b.signNum] || [];
      for (const [lo, hi] of ranges) {
        if (b.deg >= lo && b.deg <= hi) {
          navamshaHits.push({
            body: k, bodyHi: PLANET_HI[k], signHi: SIGN_HI[b.signNum], deg: Number(b.deg.toFixed(2)),
            noteHi: `${PLANET_HI[k]} पुष्कर नवांश में है — शुभ पोषण व वृद्धि कारक।`
          });
          break;
        }
      }
      const pDeg = PUSHKARA_BHAGA[b.signNum];
      if (Math.abs(b.deg - pDeg) <= 1.0) {
        bhagaHits.push({
          body: k, bodyHi: PLANET_HI[k], signHi: SIGN_HI[b.signNum], deg: Number(b.deg.toFixed(2)), pushkaraDeg: pDeg,
          noteHi: `${PLANET_HI[k]} अति-शुभ पुष्कर भाग (${pDeg}°) पर स्थित है।`
        });
      }
    }
    return { pushkaraNavamsha: navamshaHits, pushkaraBhaga: bhagaHits };
  }

  function checkGrahaYuddha(bodies) {
    const fighters = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].filter(k => bodies[k]);
    const wars = [];
    for (let i = 0; i < fighters.length; i++) {
      for (let j = i + 1; j < fighters.length; j++) {
        const a = bodies[fighters[i]];
        const b = bodies[fighters[j]];
        let diff = Math.abs(a.lon - b.lon);
        if (diff > 180) diff = 360 - diff;
        if (diff <= 1.0) {
          // Classical Parashari longitude rule: planet with smaller longitude wins (except Venus brightness convention noted)
          const winner = a.lon < b.lon ? a : b;
          const loser = a.lon < b.lon ? b : a;
          wars.push({
            planets: [a.key, b.key],
            planetsHi: `${PLANET_HI[a.key]} बनाम ${PLANET_HI[b.key]}`,
            orbDeg: Number(diff.toFixed(3)),
            winner: winner.key, winnerHi: PLANET_HI[winner.key],
            loser: loser.key, loserHi: PLANET_HI[loser.key],
            noteHi: `${PLANET_HI[a.key]} और ${PLANET_HI[b.key]} (${diff.toFixed(2)}° अंतर) के बीच ग्रह युद्ध — ${PLANET_HI[winner.key]} विजयी, ${PLANET_HI[loser.key]} बलहीन।`
          });
        }
      }
    }
    return wars;
  }

  function computeAprakashaUpagrahas(bodies) {
    if (!bodies.Su) return [];
    const sunLon = bodies.Su.lon;
    const dhuma = norm360(sunLon + 133.3333333);
    const vyatipata = norm360(360 - dhuma);
    const parivesha = norm360(vyatipata + 180);
    const indrachapa = norm360(360 - parivesha);
    const upaketu = norm360(indrachapa + 16.6666667);
    const fmt = (key, nameHi, lon) => ({
      key, nameHi, lon: Number(lon.toFixed(2)),
      signNum: Math.floor(lon / 30) + 1,
      signHi: SIGN_HI[Math.floor(lon / 30) + 1],
      deg: Number((lon % 30).toFixed(2))
    });
    return [
      fmt('Dhuma', 'धूम', dhuma),
      fmt('Vyatipata', 'व्यतिपात', vyatipata),
      fmt('Parivesha', 'परिवेश', parivesha),
      fmt('Indrachapa', 'इन्द्रचाप', indrachapa),
      fmt('Upaketu', 'उपकेतु', upaketu)
    ];
  }

  function computeSensitiveDivisions(bodies) {
    if (!bodies.Lagna) return null;
    const lagLon = bodies.Lagna.lon;
    // 22nd Drekkana = 8th house Drekkana
    const d3Idx = Math.floor(lagLon / 10); // 0..35
    const d22Idx = (d3Idx + 21) % 36;
    const d22Sign = (Math.floor(d22Idx / 3) % 12) + 1;
    const d22Part = d22Idx % 3;
    const kharaSign = ((d22Sign - 1 + d22Part * 4) % 12) + 1;
    const kharaLord = SIGN_LORD[kharaSign];

    // 64th Navamsha from Lagna & Moon
    const nav64From = (lon) => {
      const nIdx = Math.floor(lon / (30 / 9));
      const n64Sign = ((nIdx + 63) % 12) + 1;
      return { signNum: n64Sign, signHi: SIGN_HI[n64Sign], lord: SIGN_LORD[n64Sign], lordHi: PLANET_HI[SIGN_LORD[n64Sign]] };
    };
    return {
      drekkana22: { signNum: kharaSign, signHi: SIGN_HI[kharaSign], lord: kharaLord, lordHi: PLANET_HI[kharaLord] },
      navamsha64Lagna: nav64From(lagLon),
      navamsha64Moon: bodies.Mo ? nav64From(bodies.Mo.lon) : null
    };
  }

  function computeAyanaAndSankranti(bodies) {
    if (!bodies.Su) return null;
    const s = bodies.Su.signNum;
    const uttarayana = (s >= 10 || s <= 3); // Makara..Mithuna
    return {
      sunSignNum: s,
      sunSignHi: SIGN_HI[s],
      sankrantiHi: `${SIGN_HI[s]} संक्रांति`,
      ayanaHi: uttarayana ? 'उत्तरायण' : 'दक्षिणायन',
      degInSign: Number(bodies.Su.deg.toFixed(2))
    };
  }

  function computeAllSpecialPoints(chart) {
    const bodies = extractBodies(chart);
    const pushkara = checkPushkara(bodies);
    return {
      gandanta: checkGandanta(bodies),
      mrityuBhaga: checkMrityuBhaga(bodies, 1.0),
      pushkaraNavamsha: pushkara.pushkaraNavamsha,
      pushkaraBhaga: pushkara.pushkaraBhaga,
      grahaYuddha: checkGrahaYuddha(bodies),
      upagrahas: computeAprakashaUpagrahas(bodies),
      sensitiveDivisions: computeSensitiveDivisions(bodies),
      ayanaSankranti: computeAyanaAndSankranti(bodies)
    };
  }

  return {
    version: '1.0.0',
    computeAllSpecialPoints,
    checkGandanta,
    checkMrityuBhaga,
    checkPushkara,
    checkGrahaYuddha,
    computeAprakashaUpagrahas,
    computeSensitiveDivisions,
    computeAyanaAndSankranti
  };
});
