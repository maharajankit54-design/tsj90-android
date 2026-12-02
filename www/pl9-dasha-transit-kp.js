'use strict';
/**
 * Shreeji Jyotish Kendra — Parashara's Light 9.0 Mode Integration
 * Agent 5: Multi-Dasha, Animated Transits & KP Astrology (Browser + Node UMD Module)
 *
 * Exposes `window.Pl9DashaTransitKp` in browser and `module.exports` in CommonJS/Node.
 *
 * Public API:
 *   1. Modular Multi-Dasha Engine:
 *      - DASHA_SYSTEMS
 *      - computeDashaSystem(chart, systemId, { targetDate, maxLevel = 4 } = {})
 *      - computeSubPeriods(parentPeriod, systemId, targetLevel, birthMs, targetMs)
 *      - renderDashaPaneHtml(dashaData, opts = {})
 *   2. Animated Transit System:
 *      - createTransitController(chart, gocharData, opts = {})
 *      - renderTransitPanelHtml(controllerOrState, opts = {})
 *   3. Krishnamurti Paddhati (KP) Module (cleanly separated from Parashari):
 *      - KP_249_TABLE
 *      - getKpSubDetails(longitudeDeg)
 *      - lookupKpPrashnaNumber(prashnaNumber)
 *      - computeKpAnalysis(chart, { prashnaNumber = null, queryDate = null } = {})
 *      - renderKpPanelHtml(kpData, opts = {})
 *
 * Zero external dependencies. Never mutates birth chart data.
 */
(function attachPl9DashaTransitKp(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.Pl9DashaTransitKp = api;
  }
})(
  typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this),
  function createPl9DashaTransitKp() {

    // =========================================================================
    // CONSTANTS & METADATA
    // =========================================================================
    const SOLAR_YEAR_DAYS = 365.2425;
    const MS_PER_DAY = 86400000;
    const MS_PER_YEAR = SOLAR_YEAR_DAYS * MS_PER_DAY;
    const NAK_SPAN_DEG = 360 / 27;       // 13.333333333333334°
    const PADA_SPAN_DEG = 360 / 108;     // 3.3333333333333335°

    const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
    const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
    const VIMSHOTTARI_YEARS = {
      Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17
    };

    const ASHTOTTARI_ORDER = ['Su', 'Mo', 'Ma', 'Me', 'Sa', 'Ju', 'Ra', 'Ve'];
    const ASHTOTTARI_YEARS = {
      Su: 6, Mo: 15, Ma: 8, Me: 17, Sa: 10, Ju: 19, Ra: 12, Ve: 21
    };
    // Classical Ardra-based 27-nakshatra grouping: 4-3-4-3-4-3-3-3 = 27
    const ASHTOTTARI_NAK_SPANS = [4, 3, 4, 3, 4, 3, 3, 3];

    const YOGINI_DEFS = [
      { id: 'Mangala',  nameEn: 'Mangala',  nameHi: 'मंगला',  lord: 'Mo', years: 1 },
      { id: 'Pingala',  nameEn: 'Pingala',  nameHi: 'पिंगला',  lord: 'Su', years: 2 },
      { id: 'Dhanya',   nameEn: 'Dhanya',   nameHi: 'धान्या',  lord: 'Ju', years: 3 },
      { id: 'Bhramari', nameEn: 'Bhramari', nameHi: 'भ्रामरी', lord: 'Ma', years: 4 },
      { id: 'Bhadrika', nameEn: 'Bhadrika', nameHi: 'भद्रिका', lord: 'Me', years: 5 },
      { id: 'Ulka',     nameEn: 'Ulka',     nameHi: 'उल्का',   lord: 'Sa', years: 6 },
      { id: 'Siddha',   nameEn: 'Siddha',   nameHi: 'सिद्धा',  lord: 'Ve', years: 7 },
      { id: 'Sankata',  nameEn: 'Sankata',  nameHi: 'संकटा',   lord: 'Ra', years: 8 }
    ];

    const PLANET_META = {
      Su: { code: 'Su', nameEn: 'Sun',     nameHi: 'सूर्य',  shortHi: 'सू', color: '#B45309' },
      Mo: { code: 'Mo', nameEn: 'Moon',    nameHi: 'चन्द्र', shortHi: 'चं', color: '#1D4ED8' },
      Ma: { code: 'Ma', nameEn: 'Mars',    nameHi: 'मंगल',  shortHi: 'मं', color: '#B91C1C' },
      Me: { code: 'Me', nameEn: 'Mercury', nameHi: 'बुध',   shortHi: 'बु', color: '#15803D' },
      Ju: { code: 'Ju', nameEn: 'Jupiter', nameHi: 'गुरु',  shortHi: 'गु', color: '#A16207' },
      Ve: { code: 'Ve', nameEn: 'Venus',   nameHi: 'शुक्र', shortHi: 'शु', color: '#9D174D' },
      Sa: { code: 'Sa', nameEn: 'Saturn',  nameHi: 'शनि',   shortHi: 'श',  color: '#334155' },
      Ra: { code: 'Ra', nameEn: 'Rahu',    nameHi: 'राहु',  shortHi: 'रा', color: '#4C1D95' },
      Ke: { code: 'Ke', nameEn: 'Ketu',    nameHi: 'केतु',  shortHi: 'के', color: '#7C2D12' }
    };

    const SIGNS = [
      null,
      { num: 1,  code: 'Ar', nameEn: 'Aries',       nameHi: 'मेष',     lord: 'Ma', modality: 'movable', direct: true  },
      { num: 2,  code: 'Ta', nameEn: 'Taurus',      nameHi: 'वृषभ',    lord: 'Ve', modality: 'fixed',   direct: true  },
      { num: 3,  code: 'Ge', nameEn: 'Gemini',      nameHi: 'मिथुन',   lord: 'Me', modality: 'dual',    direct: true  },
      { num: 4,  code: 'Cn', nameEn: 'Cancer',      nameHi: 'कर्क',    lord: 'Mo', modality: 'movable', direct: false },
      { num: 5,  code: 'Le', nameEn: 'Leo',         nameHi: 'सिंह',    lord: 'Su', modality: 'fixed',   direct: false },
      { num: 6,  code: 'Vi', nameEn: 'Virgo',       nameHi: 'कन्या',   lord: 'Me', modality: 'dual',    direct: false },
      { num: 7,  code: 'Li', nameEn: 'Libra',       nameHi: 'तुला',    lord: 'Ve', modality: 'movable', direct: true  },
      { num: 8,  code: 'Sc', nameEn: 'Scorpio',     nameHi: 'वृश्चिक', lord: 'Ma', modality: 'fixed',   direct: true,  coLord: 'Ke' },
      { num: 9,  code: 'Sg', nameEn: 'Sagittarius', nameHi: 'धनु',     lord: 'Ju', modality: 'dual',    direct: true  },
      { num: 10, code: 'Cp', nameEn: 'Capricorn',   nameHi: 'मकर',    lord: 'Sa', modality: 'movable', direct: false },
      { num: 11, code: 'Aq', nameEn: 'Aquarius',    nameHi: 'कुम्भ',   lord: 'Sa', modality: 'fixed',   direct: false, coLord: 'Ra' },
      { num: 12, code: 'Pi', nameEn: 'Pisces',      nameHi: 'मीन',     lord: 'Ju', modality: 'dual',    direct: false }
    ];

    const NAKSHATRAS = [
      { num: 1,  nameEn: 'Ashwini',           nameHi: 'अश्विनी',        lord: 'Ke' },
      { num: 2,  nameEn: 'Bharani',           nameHi: 'भरणी',          lord: 'Ve' },
      { num: 3,  nameEn: 'Krittika',          nameHi: 'कृत्तिका',       lord: 'Su' },
      { num: 4,  nameEn: 'Rohini',            nameHi: 'रोहिणी',         lord: 'Mo' },
      { num: 5,  nameEn: 'Mrigashira',        nameHi: 'मृगशिरा',       lord: 'Ma' },
      { num: 6,  nameEn: 'Ardra',             nameHi: 'आर्द्रा',        lord: 'Ra' },
      { num: 7,  nameEn: 'Punarvasu',         nameHi: 'पुनर्वसु',       lord: 'Ju' },
      { num: 8,  nameEn: 'Pushya',            nameHi: 'पुष्य',          lord: 'Sa' },
      { num: 9,  nameEn: 'Ashlesha',          nameHi: 'आश्लेषा',       lord: 'Me' },
      { num: 10, nameEn: 'Magha',             nameHi: 'मघा',           lord: 'Ke' },
      { num: 11, nameEn: 'Purva Phalguni',    nameHi: 'पूर्वाफाल्गुनी', lord: 'Ve' },
      { num: 12, nameEn: 'Uttara Phalguni',   nameHi: 'उत्तराफाल्गुनी', lord: 'Su' },
      { num: 13, nameEn: 'Hasta',             nameHi: 'हस्त',          lord: 'Mo' },
      { num: 14, nameEn: 'Chitra',            nameHi: 'चित्रा',         lord: 'Ma' },
      { num: 15, nameEn: 'Swati',             nameHi: 'स्वाति',         lord: 'Ra' },
      { num: 16, nameEn: 'Vishakha',          nameHi: 'विशाखा',        lord: 'Ju' },
      { num: 17, nameEn: 'Anuradha',          nameHi: 'अनुराधा',       lord: 'Sa' },
      { num: 18, nameEn: 'Jyeshtha',          nameHi: 'ज्येष्ठा',       lord: 'Me' },
      { num: 19, nameEn: 'Moola',             nameHi: 'मूल',           lord: 'Ke' },
      { num: 20, nameEn: 'Purva Ashadha',     nameHi: 'पूर्वाषाढ़ा',    lord: 'Ve' },
      { num: 21, nameEn: 'Uttara Ashadha',    nameHi: 'उत्तराषाढ़ा',    lord: 'Su' },
      { num: 22, nameEn: 'Shravana',          nameHi: 'श्रवण',          lord: 'Mo' },
      { num: 23, nameEn: 'Dhanishtha',        nameHi: 'धनिष्ठा',        lord: 'Ma' },
      { num: 24, nameEn: 'Shatabhisha',       nameHi: 'शतभिषा',        lord: 'Ra' },
      { num: 25, nameEn: 'Purva Bhadrapada',  nameHi: 'पूर्वभाद्रपद',  lord: 'Ju' },
      { num: 26, nameEn: 'Uttara Bhadrapada', nameHi: 'उत्तरभाद्रपद',  lord: 'Sa' },
      { num: 27, nameEn: 'Revati',            nameHi: 'रेवती',         lord: 'Me' }
    ];

    const LEVEL_META = {
      1: { code: 'MD',  nameEn: 'Mahadasha',       nameHi: 'महादशा' },
      2: { code: 'AD',  nameEn: 'Antardasha',      nameHi: 'अन्तर्दशा' },
      3: { code: 'PD',  nameEn: 'Pratyantardasha', nameHi: 'प्रत्यन्तर्दशा' },
      4: { code: 'SD',  nameEn: 'Sookshma Dasha',  nameHi: 'सूक्ष्म दशा' },
      5: { code: 'PAD', nameEn: 'Prana Dasha',     nameHi: 'प्राण दशा' }
    };

    const DASHA_SYSTEMS = [
      { id: 'vimshottari', nameEn: 'Vimshottari Dasha', nameHi: 'विंशोत्तरी दशा', cycleYears: 120, type: 'nakshatra', maxSupportedLevel: 5 },
      { id: 'ashtottari',  nameEn: 'Ashtottari Dasha',  nameHi: 'अष्टोत्तरी दशा',  cycleYears: 108, type: 'nakshatra', maxSupportedLevel: 4 },
      { id: 'yogini',      nameEn: 'Yogini Dasha',      nameHi: 'योगिनी दशा',      cycleYears: 36,  type: 'nakshatra', maxSupportedLevel: 4 },
      { id: 'chara',       nameEn: 'Jaimini Chara Dasha', nameHi: 'जैमिनी चर दशा', cycleYears: null, type: 'rashi',    maxSupportedLevel: 3 },
      { id: 'narayana',    nameEn: 'Narayana Dasha',    nameHi: 'नारायण दशा',      cycleYears: null, type: 'rashi',    maxSupportedLevel: 3 },
      { id: 'sthira',      nameEn: 'Sthira Dasha',      nameHi: 'स्थिर दशा',       cycleYears: 96,  type: 'rashi',    maxSupportedLevel: 3 },
      { id: 'kalachakra',  nameEn: 'Kalachakra Dasha',  nameHi: 'कालचक्र दशा',     cycleYears: null, type: 'nakshatra-rashi', maxSupportedLevel: 3 }
    ];

    // Kalachakra classical sign durations & 9-sign sequences per Savya/Apasavya Pada
    const KALACHAKRA_SIGN_YEARS = {
      1: 7, 2: 16, 3: 9, 4: 21, 5: 5, 6: 9, 7: 16, 8: 7, 9: 10, 10: 4, 11: 4, 12: 10
    };
    const KALACHAKRA_SEQUENCES = {
      savya: {
        1: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        2: [10, 11, 12, 8, 7, 6, 4, 5, 3],
        3: [2, 1, 12, 11, 10, 9, 1, 2, 3],
        4: [4, 5, 6, 7, 8, 9, 10, 11, 12]
      },
      apasavya: {
        1: [9, 10, 11, 12, 1, 2, 3, 5, 4],
        2: [6, 7, 8, 9, 10, 11, 12, 1, 2],
        3: [3, 5, 4, 6, 7, 8, 12, 11, 10],
        4: [9, 8, 7, 6, 5, 4, 3, 2, 1]
      }
    };

    // Mean sidereal daily motion (deg/day) used ONLY as fallback when no live ephemeris callback is provided
    const MEAN_DAILY_MOTION = {
      Su: 0.985647,
      Mo: 13.176396,
      Ma: 0.524033,
      Me: 1.383333,
      Ju: 0.083091,
      Ve: 1.200000,
      Sa: 0.033460,
      Ra: -0.052954,
      Ke: -0.052954
    };

    const WEEKDAY_LORDS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
    const WEEKDAY_NAMES_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const WEEKDAY_NAMES_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

    // =========================================================================
    // UTILITIES
    // =========================================================================
    function norm360(deg) {
      let d = Number(deg) % 360;
      if (!Number.isFinite(d)) return 0;
      if (d < 0) d += 360;
      return d;
    }

    function esc(val) {
      return String(val == null ? '' : val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function pad2(n) {
      return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0');
    }

    function formatIsoDate(msOrDate) {
      const d = (msOrDate instanceof Date) ? msOrDate : new Date(msOrDate);
      if (Number.isNaN(d.getTime())) return '1970-01-01';
      return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
    }

    function formatDisplayDate(msOrDate) {
      const d = (msOrDate instanceof Date) ? msOrDate : new Date(msOrDate);
      if (Number.isNaN(d.getTime())) return '—';
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${pad2(d.getUTCDate())} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
    }

    function formatDMS(deg) {
      const dNorm = norm360(deg);
      const d = Math.floor(dNorm);
      const mFloat = (dNorm - d) * 60;
      const m = Math.floor(mFloat);
      const s = Math.round((mFloat - m) * 60);
      if (s === 60) {
        return `${pad2(d)}°${pad2(m + 1)}'00"`;
      }
      return `${pad2(d)}°${pad2(m)}'${pad2(s)}"`;
    }

    function formatSignDMS(deg) {
      const dNorm = norm360(deg);
      const signNum = Math.floor(dNorm / 30) + 1;
      const inSign = dNorm - (signNum - 1) * 30;
      return `${SIGNS[signNum].code} ${formatDMS(inSign)}`;
    }

    function formatAgeLabel(ageYears) {
      if (!Number.isFinite(ageYears)) return '—';
      const clamped = Math.max(0, ageYears);
      const yrs = Math.floor(clamped);
      const mos = Math.floor((clamped - yrs) * 12);
      return `${yrs}y ${mos}m`;
    }

    function parseDateMs(input, fallbackMs) {
      if (input instanceof Date && !Number.isNaN(input.getTime())) return input.getTime();
      if (typeof input === 'number' && Number.isFinite(input)) return input;
      if (typeof input === 'string' && input.trim()) {
        const s = input.trim();
        const parsed = Date.parse(s.length === 10 ? `${s}T12:00:00Z` : s);
        if (Number.isFinite(parsed)) return parsed;
      }
      return fallbackMs;
    }

    function getSignFromLon(lonDeg) {
      const d = norm360(lonDeg);
      const signNum = Math.floor(d / 30) + 1;
      return SIGNS[signNum];
    }

    function getNakshatraFromLon(lonDeg) {
      const d = norm360(lonDeg);
      const idx = Math.min(26, Math.floor(d / NAK_SPAN_DEG));
      const offsetInNak = d - idx * NAK_SPAN_DEG;
      const pada = Math.min(4, Math.floor(offsetInNak / PADA_SPAN_DEG) + 1);
      return {
        index: idx,
        num: idx + 1,
        ...NAKSHATRAS[idx],
        offsetDeg: offsetInNak,
        fractionElapsed: offsetInNak / NAK_SPAN_DEG,
        pada,
        padaFractionElapsed: (offsetInNak - (pada - 1) * PADA_SPAN_DEG) / PADA_SPAN_DEG
      };
    }

    // =========================================================================
    // CHART NORMALIZER (IMMUTABLE — NEVER MUTATES INPUT)
    // =========================================================================
    function extractBirthMs(chart) {
      const meta = (chart && (chart.meta || chart.birth || chart.birthData)) || {};
      if (meta.utcIso) {
        const t = Date.parse(meta.utcIso);
        if (Number.isFinite(t)) return t;
      }
      if (meta.birthDate) {
        const timePart = meta.birthTime || '12:00:00';
        const iso = `${meta.birthDate}T${timePart.length === 5 ? `${timePart}:00` : timePart}Z`;
        const t = Date.parse(iso);
        if (Number.isFinite(t)) return t;
      }
      if (chart && chart.birthDate) {
        const t = parseDateMs(chart.birthDate, NaN);
        if (Number.isFinite(t)) return t;
      }
      return Date.UTC(1995, 4, 15, 5, 0, 0);
    }

    function normalizePlanetMap(chart) {
      const out = {};
      const src = chart && chart.planets;
      if (!src) return out;

      const entries = Array.isArray(src)
        ? src.map((p) => [p.planetCode || p.code || p.id, p])
        : Object.entries(src);

      for (const [rawCode, p] of entries) {
        if (!p || !rawCode) continue;
        const code = String(rawCode).slice(0, 2);
        const normalizedCode = PLANET_CODES_9.find((c) => c.toLowerCase() === code.toLowerCase());
        if (!normalizedCode) continue;
        const lon = norm360(
          p.longitudeDeg != null ? p.longitudeDeg
            : (p.longitude != null ? p.longitude
              : (p.lon != null ? p.lon : ((Number(p.signNum || 1) - 1) * 30 + Number(p.signDegree || p.degree || 15))))
        );
        const sign = getSignFromLon(lon);
        const nak = getNakshatraFromLon(lon);
        out[normalizedCode] = {
          code: normalizedCode,
          nameEn: PLANET_META[normalizedCode].nameEn,
          nameHi: PLANET_META[normalizedCode].nameHi,
          longitudeDeg: lon,
          signNum: sign.num,
          signDegree: lon - (sign.num - 1) * 30,
          houseNumber: Number(p.houseNumber || p.house) || null,
          retrograde: Boolean(p.retrograde || p.isRetrograde || normalizedCode === 'Ra' || normalizedCode === 'Ke'),
          speedDegPerDay: Number.isFinite(Number(p.speedDegPerDay)) ? Number(p.speedDegPerDay) : MEAN_DAILY_MOTION[normalizedCode],
          nakshatraIndex: nak.index,
          nakshatraNum: nak.num,
          nakshatraLord: nak.lord,
          pada: nak.pada
        };
      }
      return out;
    }

    function normalizeLagna(chart) {
      const l = (chart && (chart.lagna || chart.ascendant)) || {};
      const lon = norm360(
        l.longitudeDeg != null ? l.longitudeDeg
          : (l.longitude != null ? l.longitude
            : (l.lon != null ? l.lon : ((Number(l.signNum || 1) - 1) * 30 + Number(l.signDegree || 0))))
      );
      const sign = getSignFromLon(lon);
      const nak = getNakshatraFromLon(lon);
      return {
        longitudeDeg: lon,
        signNum: sign.num,
        signDegree: lon - (sign.num - 1) * 30,
        signLord: sign.lord,
        nakshatraIndex: nak.index,
        nakshatraNum: nak.num,
        nakshatraLord: nak.lord,
        pada: nak.pada
      };
    }

    function normalizeHouses(chart, lagna) {
      const raw = (chart && chart.houses) || [];
      const houses = [];
      let isCuspal = false;
      for (let h = 1; h <= 12; h++) {
        const found = Array.isArray(raw)
          ? raw.find((item) => Number(item.houseNumber || item.house) === h) || raw[h - 1]
          : raw[h];
        let cuspLon;
        if (found && Number.isFinite(Number(found.cuspLongitude))) {
          cuspLon = norm360(found.cuspLongitude);
          if (Math.abs((cuspLon % 30)) > 0.0001) isCuspal = true;
        } else if (found && Number.isFinite(Number(found.longitudeDeg))) {
          cuspLon = norm360(found.longitudeDeg);
          if (Math.abs((cuspLon % 30)) > 0.0001) isCuspal = true;
        } else {
          // Equal-house fallback from exact Lagna longitude for KP cusp clarity
          cuspLon = norm360(lagna.longitudeDeg + (h - 1) * 30);
        }
        const sign = getSignFromLon(cuspLon);
        houses.push({
          houseNumber: h,
          cuspLongitude: cuspLon,
          signNum: sign.num,
          signNameEn: sign.nameEn,
          signNameHi: sign.nameHi,
          houseLord: sign.lord
        });
      }
      return { houses, isCuspal };
    }

    function normalizeChart(chart) {
      const birthMs = extractBirthMs(chart);
      const lagna = normalizeLagna(chart);
      const planets = normalizePlanetMap(chart);
      const { houses, isCuspal } = normalizeHouses(chart, lagna);

      // Fill missing whole-sign house numbers
      for (const code of Object.keys(planets)) {
        if (!planets[code].houseNumber) {
          planets[code].houseNumber = ((planets[code].signNum - lagna.signNum + 12) % 12) + 1;
        }
      }

      return {
        birthMs,
        birthDate: formatIsoDate(birthMs),
        lagna,
        planets,
        houses,
        isCuspal,
        houseSystem: (chart && chart.meta && chart.meta.houseSystem) || (isCuspal ? 'placidus' : 'whole_sign'),
        ayanamsaCode: (chart && chart.meta && chart.meta.ayanamsaCode) || 'true_citra',
        ayanamsaValue: (chart && chart.meta && chart.meta.ayanamsaValue) || null
      };
    }

    // =========================================================================
    // PART 1: MODULAR MULTI-DASHA ENGINE (7 SYSTEMS)
    // =========================================================================
    function makePeriodNode({
      id,
      systemId,
      level,
      lord,
      labelEn,
      labelHi,
      signNum = null,
      startMs,
      endMs,
      rawStartMs = null,
      rawEndMs = null,
      birthMs,
      targetMs,
      path
    }) {
      const ageAtStart = Math.max(0, (startMs - birthMs) / MS_PER_YEAR);
      const durationDays = Math.max(0, (endMs - startMs) / MS_PER_DAY);
      const isActive = targetMs >= startMs && targetMs < endMs;
      const lvl = LEVEL_META[level] || LEVEL_META[1];
      const pMeta = PLANET_META[lord];
      return {
        id,
        systemId,
        level,
        levelCode: lvl.code,
        levelNameEn: lvl.nameEn,
        levelNameHi: lvl.nameHi,
        lord,
        lordNameEn: labelEn || (pMeta ? pMeta.nameEn : String(lord)),
        lordNameHi: labelHi || (pMeta ? pMeta.nameHi : String(lord)),
        signNum,
        startMs,
        endMs,
        rawStartMs: rawStartMs != null ? rawStartMs : startMs,
        rawEndMs: rawEndMs != null ? rawEndMs : endMs,
        startDate: formatIsoDate(startMs),
        endDate: formatIsoDate(endMs),
        startIso: new Date(startMs).toISOString(),
        endIso: new Date(endMs).toISOString(),
        durationDays: Number(durationDays.toFixed(2)),
        durationYears: Number((durationDays / SOLAR_YEAR_DAYS).toFixed(4)),
        ageAtStart: Number(ageAtStart.toFixed(2)),
        ageAtStartLabel: formatAgeLabel(ageAtStart),
        isActive,
        path,
        children: []
      };
    }

    function expandProportionalSubPeriods(parentNode, order, weightsMap, totalWeight, targetLevel, birthMs, targetMs, metaLookup) {
      const startIdx = order.indexOf(parentNode.lord);
      if (startIdx < 0) return [];
      const fullStart = parentNode.rawStartMs != null ? parentNode.rawStartMs : parentNode.startMs;
      const fullEnd = parentNode.rawEndMs != null ? parentNode.rawEndMs : parentNode.endMs;
      const fullSpan = fullEnd - fullStart;
      if (fullSpan <= 0) return [];

      const children = [];
      let cursor = fullStart;
      for (let i = 0; i < order.length; i++) {
        const subLord = order[(startIdx + i) % order.length];
        const w = weightsMap[subLord];
        const segMs = fullSpan * (w / totalWeight);
        const segStart = cursor;
        const segEnd = cursor + segMs;
        cursor = segEnd;

        // Clip to parent visible window (handles birth-balance MD clipping accurately)
        if (segEnd <= parentNode.startMs + 1) continue;
        if (segStart >= parentNode.endMs - 1) break;

        const visStart = Math.max(segStart, parentNode.startMs);
        const visEnd = Math.min(segEnd, parentNode.endMs);
        const meta = metaLookup ? metaLookup(subLord) : null;
        const childPath = `${parentNode.path}/${subLord}`;
        const node = makePeriodNode({
          id: `${parentNode.systemId}-L${targetLevel}-${childPath}-${Math.round(visStart)}`,
          systemId: parentNode.systemId,
          level: targetLevel,
          lord: subLord,
          labelEn: meta ? meta.nameEn : undefined,
          labelHi: meta ? meta.nameHi : undefined,
          startMs: visStart,
          endMs: visEnd,
          rawStartMs: segStart,
          rawEndMs: segEnd,
          birthMs,
          targetMs,
          path: childPath
        });
        children.push(node);
      }
      return children;
    }

    function expandRashiSubPeriods(parentNode, targetLevel, birthMs, targetMs) {
      const startSign = parentNode.signNum || 1;
      const isDirect = SIGNS[startSign].direct;
      const span = parentNode.endMs - parentNode.startMs;
      const segMs = span / 12;
      const children = [];
      for (let i = 0; i < 12; i++) {
        // Jaimini AD starts from next/previous sign (or same sign) — standard K.N. Rao starts from sign itself in forward/reverse order
        const signNum = isDirect
          ? ((startSign - 1 + i) % 12) + 1
          : ((startSign - 1 - i + 120) % 12) + 1;
        const s = SIGNS[signNum];
        const segStart = parentNode.startMs + i * segMs;
        const segEnd = segStart + segMs;
        const childPath = `${parentNode.path}/${s.code}`;
        children.push(makePeriodNode({
          id: `${parentNode.systemId}-L${targetLevel}-${childPath}-${Math.round(segStart)}`,
          systemId: parentNode.systemId,
          level: targetLevel,
          lord: s.code,
          labelEn: s.nameEn,
          labelHi: s.nameHi,
          signNum,
          startMs: segStart,
          endMs: segEnd,
          birthMs,
          targetMs,
          path: childPath
        }));
      }
      return children;
    }

    function computeSubPeriods(parentPeriod, systemId, targetLevel, birthMs, targetMs) {
      if (!parentPeriod || targetLevel > 5) return [];
      const bMs = Number.isFinite(birthMs) ? birthMs : parentPeriod.startMs;
      const tMs = Number.isFinite(targetMs) ? targetMs : Date.now();

      if (systemId === 'vimshottari') {
        return expandProportionalSubPeriods(parentPeriod, VIMSHOTTARI_ORDER, VIMSHOTTARI_YEARS, 120, targetLevel, bMs, tMs);
      }
      if (systemId === 'ashtottari') {
        return expandProportionalSubPeriods(parentPeriod, ASHTOTTARI_ORDER, ASHTOTTARI_YEARS, 108, targetLevel, bMs, tMs);
      }
      if (systemId === 'yogini') {
        const order = YOGINI_DEFS.map((y) => y.id);
        const weights = {};
        const byId = {};
        for (const y of YOGINI_DEFS) {
          weights[y.id] = y.years;
          byId[y.id] = y;
        }
        return expandProportionalSubPeriods(
          parentPeriod, order, weights, 36, targetLevel, bMs, tMs,
          (id) => ({ nameEn: `${byId[id].nameEn} (${byId[id].lord})`, nameHi: `${byId[id].nameHi} (${PLANET_META[byId[id].lord].shortHi})` })
        );
      }
      if (systemId === 'chara' || systemId === 'narayana' || systemId === 'sthira' || systemId === 'kalachakra') {
        return expandRashiSubPeriods(parentPeriod, targetLevel, bMs, tMs);
      }
      return [];
    }

    function populateHierarchy(rootPeriods, systemId, maxLevel, birthMs, targetMs) {
      const activeChain = [];
      function walk(list, level) {
        for (const node of list) {
          if (node.isActive) {
            activeChain[level - 1] = node;
          }
          // Expand Level 2 (AD) for all MDs; for deeper levels (3..5), expand along active branch to keep memory & CPU tight
          const shouldExpand = level < maxLevel && (level === 1 || node.isActive);
          if (shouldExpand) {
            node.children = computeSubPeriods(node, systemId, level + 1, birthMs, targetMs);
            walk(node.children, level + 1);
          }
        }
      }
      walk(rootPeriods, 1);
      return activeChain.filter(Boolean);
    }

    // --- 1A. Vimshottari (Exact 5-Level MD -> AD -> PD -> SD -> PAD) ---
    function computeVimshottariDasha(norm, targetMs, maxLevel) {
      const moon = norm.planets.Mo;
      const moonLon = moon ? moon.longitudeDeg : 0;
      const nak = getNakshatraFromLon(moonLon);
      const startLord = nak.lord;
      const startIdx = VIMSHOTTARI_ORDER.indexOf(startLord);
      const fullFirstYears = VIMSHOTTARI_YEARS[startLord];
      const elapsedMs = nak.fractionElapsed * fullFirstYears * MS_PER_YEAR;
      const theoreticalStartMs = norm.birthMs - elapsedMs;

      const periods = [];
      let cursor = theoreticalStartMs;
      // 10 periods (or 9) covering full 120-year lifespan from birth
      for (let i = 0; i < 10; i++) {
        const lord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
        const yrs = VIMSHOTTARI_YEARS[lord];
        const segStart = cursor;
        const segEnd = cursor + yrs * MS_PER_YEAR;
        cursor = segEnd;

        const visStart = Math.max(segStart, norm.birthMs);
        if (visStart >= segEnd) continue;
        periods.push(makePeriodNode({
          id: `vimshottari-L1-${lord}-${i}`,
          systemId: 'vimshottari',
          level: 1,
          lord,
          startMs: visStart,
          endMs: segEnd,
          rawStartMs: segStart,
          rawEndMs: segEnd,
          birthMs: norm.birthMs,
          targetMs,
          path: lord
        }));
        if ((segEnd - norm.birthMs) / MS_PER_YEAR >= 120) break;
      }

      const clampedMax = Math.min(5, Math.max(1, Number(maxLevel) || 4));
      const activeChain = populateHierarchy(periods, 'vimshottari', clampedMax, norm.birthMs, targetMs);

      return {
        systemId: 'vimshottari',
        nameEn: 'Vimshottari Dasha',
        nameHi: 'विंशोत्तरी दशा',
        cycleYears: 120,
        maxLevel: clampedMax,
        birthDate: norm.birthDate,
        targetDate: formatIsoDate(targetMs),
        moonNakshatra: { num: nak.num, nameEn: nak.nameEn, nameHi: nak.nameHi, pada: nak.pada, lord: nak.lord },
        balanceAtBirthYears: Number(((1 - nak.fractionElapsed) * fullFirstYears).toFixed(4)),
        applicability: { applicable: true, note: 'Universal Kaliyuga Dasha (BPHS); applicable to all charts.' },
        assumptions: ['Solar year = 365.2425 days; birth balance computed from Moon sidereal longitude; sub-periods (AD/PD/SD/PAD) computed from theoretical MD start and clipped at birth.'],
        limitations: [],
        periods,
        activeChain
      };
    }

    // --- 1B. Ashtottari (108-year Ardra-based) ---
    function computeAshtottariDasha(norm, targetMs, maxLevel) {
      const moon = norm.planets.Mo;
      const sun = norm.planets.Su;
      const rahu = norm.planets.Ra;
      const moonLon = moon ? moon.longitudeDeg : 0;
      const nak = getNakshatraFromLon(moonLon);

      // Offset from Ardra (index 5) in 27-nakshatra cycle
      const offsetFromArdra = (nak.index - 5 + 27) % 27;
      let acc = 0;
      let groupIdx = 0;
      let posInGroup = 0;
      for (let g = 0; g < ASHTOTTARI_NAK_SPANS.length; g++) {
        if (offsetFromArdra < acc + ASHTOTTARI_NAK_SPANS[g]) {
          groupIdx = g;
          posInGroup = offsetFromArdra - acc;
          break;
        }
        acc += ASHTOTTARI_NAK_SPANS[g];
      }

      const groupSpanNaks = ASHTOTTARI_NAK_SPANS[groupIdx];
      const elapsedFraction = (posInGroup + nak.fractionElapsed) / groupSpanNaks;
      const startLord = ASHTOTTARI_ORDER[groupIdx];
      const fullFirstYears = ASHTOTTARI_YEARS[startLord];
      const theoreticalStartMs = norm.birthMs - elapsedFraction * fullFirstYears * MS_PER_YEAR;

      const periods = [];
      let cursor = theoreticalStartMs;
      for (let i = 0; i < 9; i++) {
        const lord = ASHTOTTARI_ORDER[(groupIdx + i) % 8];
        const yrs = ASHTOTTARI_YEARS[lord];
        const segStart = cursor;
        const segEnd = cursor + yrs * MS_PER_YEAR;
        cursor = segEnd;
        const visStart = Math.max(segStart, norm.birthMs);
        if (visStart >= segEnd) continue;
        periods.push(makePeriodNode({
          id: `ashtottari-L1-${lord}-${i}`,
          systemId: 'ashtottari',
          level: 1,
          lord,
          startMs: visStart,
          endMs: segEnd,
          rawStartMs: segStart,
          rawEndMs: segEnd,
          birthMs: norm.birthMs,
          targetMs,
          path: lord
        }));
        if ((segEnd - norm.birthMs) / MS_PER_YEAR >= 108) break;
      }

      // Classical BPHS applicability check: Rahu in Kendra/Trikona from Lagna Lord (excluding Lagna itself)
      const lagnaLordCode = norm.lagna.signLord;
      const lagnaLordPlanet = norm.planets[lagnaLordCode];
      let rahuFromLL = null;
      let rahuCond = false;
      if (rahu && lagnaLordPlanet) {
        rahuFromLL = ((rahu.signNum - lagnaLordPlanet.signNum + 12) % 12) + 1;
        rahuCond = [4, 5, 7, 9, 10].includes(rahuFromLL) && rahu.houseNumber !== 1;
      }
      const elongation = (moon && sun) ? norm360(moon.longitudeDeg - sun.longitudeDeg) : 0;
      const paksha = elongation < 180 ? 'Shukla' : 'Krishna';

      const clampedMax = Math.min(4, Math.max(1, Number(maxLevel) || 4));
      const activeChain = populateHierarchy(periods, 'ashtottari', clampedMax, norm.birthMs, targetMs);

      return {
        systemId: 'ashtottari',
        nameEn: 'Ashtottari Dasha',
        nameHi: 'अष्टोत्तरी दशा',
        cycleYears: 108,
        maxLevel: clampedMax,
        birthDate: norm.birthDate,
        targetDate: formatIsoDate(targetMs),
        moonNakshatra: { num: nak.num, nameEn: nak.nameEn, nameHi: nak.nameHi, pada: nak.pada },
        balanceAtBirthYears: Number(((1 - elapsedFraction) * fullFirstYears).toFixed(4)),
        applicability: {
          applicable: rahuCond,
          rahuHouseFromLagnaLord: rahuFromLL,
          paksha,
          note: rahuCond
            ? `Classically applicable: Rahu is in house ${rahuFromLL} (Kendra/Trikona) from Lagna Lord ${lagnaLordCode} and not in Lagna (${paksha} Paksha).`
            : `Conditional: Rahu is in house ${rahuFromLL || '—'} from Lagna Lord ${lagnaLordCode} (${paksha} Paksha). BPHS recommends Ashtottari when Rahu occupies a Kendra/Trikona from Lagna Lord (not Lagna) or in Krishna Paksha daytime / Shukla Paksha nighttime births.`
        },
        assumptions: ['Uses 8-planet 108-year cycle (Su 6, Mo 15, Ma 8, Me 17, Sa 10, Ju 19, Ra 12, Ve 21) from Ardra in 27-nakshatra grouping (4-3-4-3-4-3-3-3).'],
        limitations: ['Some regional schools include 28th Nakshatra Abhijit (between Uttara Ashadha and Shravana), which slightly shifts balance for Saturn/Jupiter groups.'],
        periods,
        activeChain
      };
    }

    // --- 1C. Yogini Dasha (36-year cycle from (MoonNak + 3) % 8) ---
    function computeYoginiDasha(norm, targetMs, maxLevel) {
      const moon = norm.planets.Mo;
      const moonLon = moon ? moon.longitudeDeg : 0;
      const nak = getNakshatraFromLon(moonLon);
      // 0-based MoonNak: Ashwini=0 -> (0+3)%8 = 3 -> Bhramari (4th Yogini), exact match to (1-based + 3) % 8
      const startIdx = (nak.index + 3) % 8;
      const firstYogini = YOGINI_DEFS[startIdx];
      const theoreticalStartMs = norm.birthMs - nak.fractionElapsed * firstYogini.years * MS_PER_YEAR;

      const periods = [];
      let cursor = theoreticalStartMs;
      // 3 full cycles = 108 years (24 periods + 1 overlap)
      for (let i = 0; i < 25; i++) {
        const y = YOGINI_DEFS[(startIdx + i) % 8];
        const segStart = cursor;
        const segEnd = cursor + y.years * MS_PER_YEAR;
        cursor = segEnd;
        const visStart = Math.max(segStart, norm.birthMs);
        if (visStart >= segEnd) continue;
        periods.push(makePeriodNode({
          id: `yogini-L1-${y.id}-${i}`,
          systemId: 'yogini',
          level: 1,
          lord: y.id,
          labelEn: `${y.nameEn} (${y.lord})`,
          labelHi: `${y.nameHi} (${PLANET_META[y.lord].shortHi})`,
          startMs: visStart,
          endMs: segEnd,
          rawStartMs: segStart,
          rawEndMs: segEnd,
          birthMs: norm.birthMs,
          targetMs,
          path: y.id
        }));
        if ((segEnd - norm.birthMs) / MS_PER_YEAR >= 108) break;
      }

      const clampedMax = Math.min(4, Math.max(1, Number(maxLevel) || 4));
      const activeChain = populateHierarchy(periods, 'yogini', clampedMax, norm.birthMs, targetMs);

      return {
        systemId: 'yogini',
        nameEn: 'Yogini Dasha',
        nameHi: 'योगिनी दशा',
        cycleYears: 36,
        maxLevel: clampedMax,
        birthDate: norm.birthDate,
        targetDate: formatIsoDate(targetMs),
        moonNakshatra: { num: nak.num, nameEn: nak.nameEn, nameHi: nak.nameHi, pada: nak.pada },
        balanceAtBirthYears: Number(((1 - nak.fractionElapsed) * firstYogini.years).toFixed(4)),
        applicability: { applicable: true, note: 'Universal 36-year predictive Dasha (3 cycles = 108 years) from Moon Nakshatra.' },
        assumptions: ['Start Yogini = (MoonNakIndex0 + 3) % 8 (Ashwini -> Bhramari). Repeated across 3 cycles (108 years).'],
        limitations: [],
        periods,
        activeChain
      };
    }

    // --- Helper for Jaimini Dual-Lordship & Sign Strength ---
    function countPlanetsInSign(norm, signNum) {
      let count = 0;
      for (const p of Object.values(norm.planets)) {
        if (p.signNum === signNum) count++;
      }
      return count;
    }

    function resolveJaiminiLord(norm, signNum) {
      const s = SIGNS[signNum];
      if (!s.coLord) return s.lord;
      const p1 = norm.planets[s.lord];
      const p2 = norm.planets[s.coLord];
      if (!p1) return s.coLord;
      if (!p2) return s.lord;
      // If one is in own sign (this sign), choose the other per Jaimini rule
      if (p1.signNum === signNum && p2.signNum !== signNum) return s.coLord;
      if (p2.signNum === signNum && p1.signNum !== signNum) return s.lord;
      // More planets conjoined in lord's sign
      const c1 = countPlanetsInSign(norm, p1.signNum);
      const c2 = countPlanetsInSign(norm, p2.signNum);
      if (c1 !== c2) return c1 > c2 ? s.lord : s.coLord;
      // Higher degree within sign
      return p1.signDegree >= p2.signDegree ? s.lord : s.coLord;
    }

    function computeSignLordDuration(norm, signNum) {
      const s = SIGNS[signNum];
      const lordCode = resolveJaiminiLord(norm, signNum);
      const lordPlanet = norm.planets[lordCode];
      if (!lordPlanet) return 6;
      if (lordPlanet.signNum === signNum) return 12;
      const dist = s.direct
        ? ((lordPlanet.signNum - signNum + 12) % 12)
        : ((signNum - lordPlanet.signNum + 12) % 12);
      return dist === 0 ? 12 : dist;
    }

    function strongerSignOfPair(norm, signA, signB) {
      const cA = countPlanetsInSign(norm, signA);
      const cB = countPlanetsInSign(norm, signB);
      if (cA !== cB) return cA > cB ? signA : signB;
      // Dual > Fixed > Movable fallback
      const rank = { dual: 3, fixed: 2, movable: 1 };
      if (rank[SIGNS[signA].modality] !== rank[SIGNS[signB].modality]) {
        return rank[SIGNS[signA].modality] > rank[SIGNS[signB].modality] ? signA : signB;
      }
      return signA;
    }

    // --- 1D. Jaimini Chara Dasha ---
    function computeCharaDasha(norm, targetMs, maxLevel) {
      const lagnaSign = norm.lagna.signNum;
      const ninthSign = ((lagnaSign - 1 + 8) % 12) + 1;
      const isSavya = SIGNS[ninthSign].direct;

      const periods = [];
      let cursor = norm.birthMs;
      for (let i = 0; i < 12; i++) {
        const signNum = isSavya
          ? ((lagnaSign - 1 + i) % 12) + 1
          : ((lagnaSign - 1 - i + 120) % 12) + 1;
        const s = SIGNS[signNum];
        const yrs = computeSignLordDuration(norm, signNum);
        const segStart = cursor;
        const segEnd = cursor + yrs * MS_PER_YEAR;
        cursor = segEnd;
        periods.push(makePeriodNode({
          id: `chara-L1-${s.code}-${i}`,
          systemId: 'chara',
          level: 1,
          lord: s.code,
          labelEn: s.nameEn,
          labelHi: s.nameHi,
          signNum,
          startMs: segStart,
          endMs: segEnd,
          birthMs: norm.birthMs,
          targetMs,
          path: s.code
        }));
      }

      const clampedMax = Math.min(3, Math.max(1, Number(maxLevel) || 3));
      const activeChain = populateHierarchy(periods, 'chara', clampedMax, norm.birthMs, targetMs);

      return {
        systemId: 'chara',
        nameEn: 'Jaimini Chara Dasha',
        nameHi: 'जैमिनी चर दशा',
        cycleYears: periods.reduce((sum, p) => sum + Math.round(p.durationYears), 0),
        maxLevel: clampedMax,
        birthDate: norm.birthDate,
        targetDate: formatIsoDate(targetMs),
        progression: isSavya ? 'Savya (Direct)' : 'Apasavya (Reverse)',
        applicability: { applicable: true, note: `Progression determined by 9th sign (${SIGNS[ninthSign].nameEn}): ${isSavya ? 'Savya (Direct)' : 'Apasavya (Reverse)'}.` },
        assumptions: [
          'Follows K.N. Rao Chara Dasha convention: Savya/Apasavya from 9th house sign; duration = sign-to-lord count minus 1 (12 if lord in own sign).',
          'Dual-lordship for Scorpio (Ma/Ke) and Aquarius (Sa/Ra) resolved by Jaimini planet-count and degree rules.'
        ],
        limitations: ['BPHS/Rath variant applies ±1 year for exaltation/debilitation of sign lord, which is omitted in the K.N. Rao school used here.'],
        periods,
        activeChain
      };
    }

    // --- 1E. Narayana Dasha ---
    function computeNarayanaDasha(norm, targetMs, maxLevel) {
      const lagnaSign = norm.lagna.signNum;
      const seventhSign = ((lagnaSign - 1 + 6) % 12) + 1;
      const startSign = strongerSignOfPair(norm, lagnaSign, seventhSign);
      const startObj = SIGNS[startSign];
      const stepDir = startObj.direct ? 1 : -1;

      // Classical Narayana sequence by modality of starting sign
      const orderSigns = [];
      if (startObj.modality === 'movable') {
        for (let i = 0; i < 12; i++) orderSigns.push(((startSign - 1 + i * stepDir + 120) % 12) + 1);
      } else if (startObj.modality === 'fixed') {
        // Every 6th sign (+5 or -5)
        for (let i = 0; i < 12; i++) orderSigns.push(((startSign - 1 + i * 5 * stepDir + 120) % 12) + 1);
      } else {
        // Dual: trikonas (1, 5, 9) then next sign's trikonas
        const seen = new Set();
        let base = startSign;
        while (orderSigns.length < 12) {
          for (const jump of [0, 4, 8]) {
            const sNum = ((base - 1 + jump * stepDir + 120) % 12) + 1;
            if (!seen.has(sNum)) {
              seen.add(sNum);
              orderSigns.push(sNum);
            }
          }
          base = ((base - 1 + stepDir + 120) % 12) + 1;
        }
      }

      const periods = [];
      let cursor = norm.birthMs;
      for (let i = 0; i < orderSigns.length; i++) {
        const signNum = orderSigns[i];
        const s = SIGNS[signNum];
        const yrs = computeSignLordDuration(norm, signNum);
        const segStart = cursor;
        const segEnd = cursor + yrs * MS_PER_YEAR;
        cursor = segEnd;
        periods.push(makePeriodNode({
          id: `narayana-L1-${s.code}-${i}`,
          systemId: 'narayana',
          level: 1,
          lord: s.code,
          labelEn: s.nameEn,
          labelHi: s.nameHi,
          signNum,
          startMs: segStart,
          endMs: segEnd,
          birthMs: norm.birthMs,
          targetMs,
          path: s.code
        }));
      }

      const clampedMax = Math.min(3, Math.max(1, Number(maxLevel) || 3));
      const activeChain = populateHierarchy(periods, 'narayana', clampedMax, norm.birthMs, targetMs);

      return {
        systemId: 'narayana',
        nameEn: 'Narayana Dasha',
        nameHi: 'नारायण दशा',
        cycleYears: periods.reduce((sum, p) => sum + Math.round(p.durationYears), 0),
        maxLevel: clampedMax,
        birthDate: norm.birthDate,
        targetDate: formatIsoDate(targetMs),
        startSign: SIGNS[startSign].nameEn,
        applicability: { applicable: true, note: `Starts from stronger of 1st/7th: ${SIGNS[startSign].nameEn} (${startObj.modality}, ${startObj.direct ? 'Direct' : 'Reverse'}).` },
        assumptions: [
          'Start sign chosen as stronger of Lagna vs 7th by planet count and modality.',
          'Sign jumps follow classical modality rules: Movable (+1/-1), Fixed (+5/-5), Dual (trikona groups).'
        ],
        limitations: [
          'Sub-variants differ on Saturn/Ketu-in-Lagna exception overrides and ±1 exaltation/debilitation adjustments; verify with tradition-specific rules when Saturn or Ketu occupies 1st/7th.'
        ],
        periods,
        activeChain
      };
    }

    // --- 1F. Sthira Dasha ---
    function computeSthiraDasha(norm, targetMs, maxLevel) {
      const lagnaSign = norm.lagna.signNum;
      const seventhSign = ((lagnaSign - 1 + 6) % 12) + 1;
      const startSign = strongerSignOfPair(norm, lagnaSign, seventhSign);
      const isDirect = SIGNS[startSign].direct;
      const modYears = { movable: 7, fixed: 8, dual: 9 };

      const periods = [];
      let cursor = norm.birthMs;
      for (let i = 0; i < 12; i++) {
        const signNum = isDirect
          ? ((startSign - 1 + i) % 12) + 1
          : ((startSign - 1 - i + 120) % 12) + 1;
        const s = SIGNS[signNum];
        const yrs = modYears[s.modality];
        const segStart = cursor;
        const segEnd = cursor + yrs * MS_PER_YEAR;
        cursor = segEnd;
        periods.push(makePeriodNode({
          id: `sthira-L1-${s.code}-${i}`,
          systemId: 'sthira',
          level: 1,
          lord: s.code,
          labelEn: s.nameEn,
          labelHi: s.nameHi,
          signNum,
          startMs: segStart,
          endMs: segEnd,
          birthMs: norm.birthMs,
          targetMs,
          path: s.code
        }));
      }

      const clampedMax = Math.min(3, Math.max(1, Number(maxLevel) || 3));
      const activeChain = populateHierarchy(periods, 'sthira', clampedMax, norm.birthMs, targetMs);

      return {
        systemId: 'sthira',
        nameEn: 'Sthira Dasha',
        nameHi: 'स्थिर दशा',
        cycleYears: 96,
        maxLevel: clampedMax,
        birthDate: norm.birthDate,
        targetDate: formatIsoDate(targetMs),
        startSign: SIGNS[startSign].nameEn,
        applicability: { applicable: true, note: `Fixed-duration Ayur Rashi Dasha (96 years total: Movable 7y, Fixed 8y, Dual 9y) starting from ${SIGNS[startSign].nameEn}.` },
        assumptions: [
          'Uses fixed modality durations: Chara (Movable) = 7y, Sthira (Fixed) = 8y, Dwiswabhava (Dual) = 9y (total 96 years).',
          'Initiated from stronger of Lagna/7th sign.'
        ],
        limitations: [
          'Strict Jaimini Ayurdaya sub-schools initiate Sthira Dasha from the Brahma Graha sign rather than Lagna/7th.'
        ],
        periods,
        activeChain
      };
    }

    // --- 1G. Kalachakra Dasha ---
    function computeKalachakraDasha(norm, targetMs, maxLevel) {
      const moon = norm.planets.Mo;
      const moonLon = moon ? moon.longitudeDeg : 0;
      const nak = getNakshatraFromLon(moonLon);
      const isSavya = Math.floor(nak.index / 3) % 2 === 0;
      const seq = KALACHAKRA_SEQUENCES[isSavya ? 'savya' : 'apasavya'][nak.pada];
      const paramayus = seq.reduce((sum, sNum) => sum + KALACHAKRA_SIGN_YEARS[sNum], 0);

      // Remaining fraction of Moon's current Pada determines balance of the Paramayus cycle
      const elapsedCycleYears = nak.padaFractionElapsed * paramayus;
      let theoreticalStartMs = norm.birthMs - elapsedCycleYears * MS_PER_YEAR;

      const periods = [];
      let cursor = theoreticalStartMs;
      for (let i = 0; i < seq.length; i++) {
        const signNum = seq[i];
        const s = SIGNS[signNum];
        const yrs = KALACHAKRA_SIGN_YEARS[signNum];
        const segStart = cursor;
        const segEnd = cursor + yrs * MS_PER_YEAR;
        cursor = segEnd;
        if (segEnd <= norm.birthMs) continue;
        const visStart = Math.max(segStart, norm.birthMs);
        periods.push(makePeriodNode({
          id: `kalachakra-L1-${s.code}-${i}`,
          systemId: 'kalachakra',
          level: 1,
          lord: s.code,
          labelEn: s.nameEn,
          labelHi: s.nameHi,
          signNum,
          startMs: visStart,
          endMs: segEnd,
          rawStartMs: segStart,
          rawEndMs: segEnd,
          birthMs: norm.birthMs,
          targetMs,
          path: s.code
        }));
      }

      const clampedMax = Math.min(3, Math.max(1, Number(maxLevel) || 3));
      const activeChain = populateHierarchy(periods, 'kalachakra', clampedMax, norm.birthMs, targetMs);

      return {
        systemId: 'kalachakra',
        nameEn: 'Kalachakra Dasha',
        nameHi: 'कालचक्र दशा',
        cycleYears: paramayus,
        maxLevel: clampedMax,
        birthDate: norm.birthDate,
        targetDate: formatIsoDate(targetMs),
        moonNakshatra: { num: nak.num, nameEn: nak.nameEn, nameHi: nak.nameHi, pada: nak.pada },
        direction: isSavya ? 'Savya' : 'Apasavya',
        dehaSign: SIGNS[seq[0]].nameEn,
        jeevaSign: SIGNS[seq[seq.length - 1]].nameEn,
        applicability: { applicable: true, note: `${isSavya ? 'Savya' : 'Apasavya'} Pada ${nak.pada} (${nak.nameEn}); Paramayus = ${paramayus}y; Deha = ${SIGNS[seq[0]].nameEn}, Jeeva = ${SIGNS[seq[seq.length - 1]].nameEn}.` },
        assumptions: [
          'Uses classical BPHS Savya/Apasavya 4-Pada 9-sign sequences and Paramayus (83/85/86/100y).',
          'Birth balance computed proportionally from elapsed fraction of Moon’s current Pada across total Paramayus.'
        ],
        limitations: [
          'Classical commentaries diverge on whether birth balance applies to the full Paramayus vs first sign, and on sub-period order (proportional vs sequence-linked). Both Deha and Jeeva are reported for reference.'
        ],
        periods,
        activeChain
      };
    }

    function computeDashaSystem(chart, systemId = 'vimshottari', { targetDate = null, maxLevel = 4 } = {}) {
      const norm = normalizeChart(chart);
      const targetMs = parseDateMs(targetDate, Date.now());
      const id = String(systemId || 'vimshottari').toLowerCase().trim();

      switch (id) {
        case 'vimshottari': return computeVimshottariDasha(norm, targetMs, maxLevel);
        case 'ashtottari':  return computeAshtottariDasha(norm, targetMs, maxLevel);
        case 'yogini':      return computeYoginiDasha(norm, targetMs, maxLevel);
        case 'chara':       return computeCharaDasha(norm, targetMs, maxLevel);
        case 'narayana':    return computeNarayanaDasha(norm, targetMs, maxLevel);
        case 'sthira':      return computeSthiraDasha(norm, targetMs, maxLevel);
        case 'kalachakra':  return computeKalachakraDasha(norm, targetMs, maxLevel);
        default:
          throw new Error(`Unsupported Dasha system: "${systemId}". Supported: ${DASHA_SYSTEMS.map((s) => s.id).join(', ')}`);
      }
    }

    // --- Pane 3 Renderer: Interactive Hierarchical Dasha Table ---
    function renderDashaPaneHtml(dashaData, opts = {}) {
      if (!dashaData || !Array.isArray(dashaData.periods)) {
        return '<div class="pl9-dasha-pane pl9-empty">No Dasha data available.</div>';
      }
      const expandedIds = new Set(opts.expandedIds || []);
      // Auto-expand active chain nodes by default
      if (Array.isArray(dashaData.activeChain)) {
        for (const n of dashaData.activeChain) {
          if (n && n.id) expandedIds.add(n.id);
        }
      }

      const activeBreadcrumb = (dashaData.activeChain || [])
        .map((n) => `<span class="pl9-dasha-crumb" data-level="${n.level}"><strong>${esc(n.levelCode)}</strong>: ${esc(n.lordNameEn)} (${esc(n.lordNameHi)})</span>`)
        .join(' <span class="pl9-crumb-sep">›</span> ');

      const rows = [];
      function renderRows(list, depth) {
        for (const p of list) {
          const hasChildren = Array.isArray(p.children) && p.children.length > 0;
          const isExpanded = expandedIds.has(p.id);
          const payload = JSON.stringify({
            system: dashaData.systemId,
            level: p.level,
            levelCode: p.levelCode,
            lord: p.lord,
            lordNameEn: p.lordNameEn,
            startDate: p.startDate,
            endDate: p.endDate,
            ageAtStart: p.ageAtStart,
            path: p.path
          });

          const indentPx = depth * 18;
          const toggleBtn = hasChildren
            ? `<button type="button" class="pl9-dasha-toggle" data-pl9-dasha-toggle="${esc(p.id)}" aria-expanded="${isExpanded ? 'true' : 'false'}">${isExpanded ? '▾' : '▸'}</button>`
            : `<span class="pl9-dasha-leaf">•</span>`;

          rows.push(
            `<tr class="pl9-dasha-row pl9-dasha-lvl-${p.level}${p.isActive ? ' pl9-dasha-active' : ''}" ` +
            `data-pl9-dasha="${esc(payload)}" data-dasha-id="${esc(p.id)}" data-level="${p.level}">` +
              `<td class="pl9-col-lord" style="padding-left:${indentPx + 8}px">` +
                `${toggleBtn} ` +
                `<span class="pl9-lvl-badge">${esc(p.levelCode)}</span> ` +
                `<span class="pl9-lord-name">${esc(p.lordNameEn)}</span> ` +
                `<span class="pl9-lord-hi">(${esc(p.lordNameHi)})</span>` +
              `</td>` +
              `<td class="pl9-col-start">${esc(formatDisplayDate(p.startMs))}</td>` +
              `<td class="pl9-col-end">${esc(formatDisplayDate(p.endMs))}</td>` +
              `<td class="pl9-col-age">${esc(p.ageAtStartLabel)}</td>` +
              `<td class="pl9-col-action">` +
                `<button type="button" class="pl9-sync-btn" data-pl9-dasha-sync="${esc(p.startDate)}" title="Sync Transit to ${esc(p.startDate)}">↻ Transit</button>` +
              `</td>` +
            `</tr>`
          );

          if (hasChildren && isExpanded) {
            renderRows(p.children, depth + 1);
          }
        }
      }
      renderRows(dashaData.periods, 0);

      const sysSelectorHtml = DASHA_SYSTEMS.map((s) =>
        `<option value="${esc(s.id)}"${s.id === dashaData.systemId ? ' selected' : ''}>${esc(s.nameEn)} (${esc(s.nameHi)})</option>`
      ).join('');

      const noteHtml = dashaData.applicability && dashaData.applicability.note
        ? `<div class="pl9-dasha-note">${esc(dashaData.applicability.note)}</div>`
        : '';

      const limHtml = Array.isArray(dashaData.limitations) && dashaData.limitations.length
        ? `<div class="pl9-dasha-limitation"><strong>Note:</strong> ${esc(dashaData.limitations.join(' '))}</div>`
        : '';

      return (
        `<section class="pl9-dasha-pane" data-pl9-pane="dasha" data-system="${esc(dashaData.systemId)}">` +
          `<header class="pl9-pane-header">` +
            `<div class="pl9-pane-title">` +
              `<h3>${esc(dashaData.nameEn)} <span class="pl9-hi-sub">${esc(dashaData.nameHi)}</span></h3>` +
              `<select class="pl9-dasha-system-select" data-pl9-dasha-system aria-label="Select Dasha System">${sysSelectorHtml}</select>` +
            `</div>` +
            `<div class="pl9-dasha-active-bar">${activeBreadcrumb || '<span>Target date outside cycle</span>'}</div>` +
            `${noteHtml}${limHtml}` +
          `</header>` +
          `<div class="pl9-dasha-table-wrap">` +
            `<table class="pl9-dasha-table">` +
              `<thead><tr><th>Level / Lord</th><th>Start</th><th>End</th><th>Age</th><th>Sync</th></tr></thead>` +
              `<tbody>${rows.join('')}</tbody>` +
            `</table>` +
          `</div>` +
        `</section>`
      );
    }

    // =========================================================================
    // PART 2: ANIMATED TRANSIT SYSTEM (IMMUTABLE BIRTH CHART + BIDIRECTIONAL SYNC)
    // =========================================================================
    function addDateStep(isoDate, stepUnit, direction) {
      const sign = direction < 0 ? -1 : 1;
      const ms = parseDateMs(isoDate, Date.now());
      const d = new Date(ms);
      switch (stepUnit) {
        case '1d':  d.setUTCDate(d.getUTCDate() + 1 * sign); break;
        case '7d':  d.setUTCDate(d.getUTCDate() + 7 * sign); break;
        case '30d': d.setUTCDate(d.getUTCDate() + 30 * sign); break;
        case '1y':  d.setUTCFullYear(d.getUTCFullYear() + 1 * sign); break;
        default:    d.setUTCDate(d.getUTCDate() + 1 * sign); break;
      }
      return formatIsoDate(d);
    }

    function computeTransitPositionsForDate(normNatal, gocharData, isoDate, customResolver) {
      if (typeof customResolver === 'function') {
        const res = customResolver(isoDate);
        if (res && typeof res === 'object') return res;
      }

      // Anchor from gocharData if available, otherwise from natal chart
      const anchorMs = parseDateMs(
        (gocharData && (gocharData.date || gocharData.isoDate || (gocharData.meta && gocharData.meta.date))) || normNatal.birthDate,
        normNatal.birthMs
      );
      const targetMs = parseDateMs(isoDate, Date.now());
      const deltaDays = (targetMs - anchorMs) / MS_PER_DAY;
      const anchorPlanets = (gocharData && gocharData.planets) ? normalizePlanetMap(gocharData) : normNatal.planets;
      const natalLagnaSign = normNatal.lagna.signNum;
      const natalMoonSign = normNatal.planets.Mo ? normNatal.planets.Mo.signNum : natalLagnaSign;

      const positions = {};
      for (const code of PLANET_CODES_9) {
        const base = anchorPlanets[code] || normNatal.planets[code];
        const baseLon = base ? base.longitudeDeg : (PLANET_CODES_9.indexOf(code) * 37) % 360;
        const speed = MEAN_DAILY_MOTION[code];
        const lon = norm360(baseLon + deltaDays * speed);
        const sign = getSignFromLon(lon);
        const nak = getNakshatraFromLon(lon);
        positions[code] = {
          code,
          nameEn: PLANET_META[code].nameEn,
          nameHi: PLANET_META[code].nameHi,
          longitudeDeg: Number(lon.toFixed(4)),
          dms: formatSignDMS(lon),
          signNum: sign.num,
          signNameEn: sign.nameEn,
          signNameHi: sign.nameHi,
          nakshatraNameEn: nak.nameEn,
          nakshatraNameHi: nak.nameHi,
          houseFromLagna: ((sign.num - natalLagnaSign + 12) % 12) + 1,
          houseFromMoon: ((sign.num - natalMoonSign + 12) % 12) + 1,
          retrograde: code === 'Ra' || code === 'Ke'
        };
      }
      return positions;
    }

    function createTransitController(chart, gocharData = null, opts = {}) {
      // Strictly snapshot natal chart so birth data is NEVER mutated
      const normNatal = normalizeChart(chart);
      const initialDate = formatIsoDate(
        parseDateMs(
          opts.initialDate || (gocharData && (gocharData.date || gocharData.isoDate)),
          Date.now()
        )
      );

      const state = {
        currentDate: initialDate,
        isPlaying: false,
        stepUnit: opts.stepUnit || '7d',
        speedMs: Number(opts.speedMs) || 800,
        syncWithDasha: opts.syncWithDasha !== false,
        activeDashaSystem: opts.dashaSystem || 'vimshottari',
        sliderMinDate: opts.sliderMinDate || `${new Date(parseDateMs(initialDate)).getUTCFullYear() - 5}-01-01`,
        sliderMaxDate: opts.sliderMaxDate || `${new Date(parseDateMs(initialDate)).getUTCFullYear() + 5}-12-31`
      };

      const listeners = new Set();
      let timerHandle = null;

      function emit() {
        const snap = getState();
        for (const fn of listeners) {
          try { fn(snap); } catch (_) { /* isolate listener errors */ }
        }
      }

      function getDashaForCurrentDate(systemId) {
        const sys = systemId || state.activeDashaSystem;
        const data = computeDashaSystem(chart, sys, { targetDate: state.currentDate, maxLevel: sys === 'vimshottari' ? 5 : 3 });
        return {
          systemId: sys,
          targetDate: state.currentDate,
          activeChain: data.activeChain
        };
      }

      function getState() {
        const positions = computeTransitPositionsForDate(normNatal, gocharData, state.currentDate, opts.computePositions);
        const dashaSync = state.syncWithDasha ? getDashaForCurrentDate(state.activeDashaSystem) : null;
        return {
          ...state,
          birthDate: normNatal.birthDate,
          natalLagnaSign: normNatal.lagna.signNum,
          positions,
          dashaSync
        };
      }

      function setDate(dateInput) {
        const nextIso = formatIsoDate(parseDateMs(dateInput, parseDateMs(state.currentDate)));
        state.currentDate = nextIso;
        emit();
        return getState();
      }

      function stepForward(unit) {
        const u = unit || state.stepUnit;
        state.currentDate = addDateStep(state.currentDate, u, 1);
        emit();
        return getState();
      }

      function stepBackward(unit) {
        const u = unit || state.stepUnit;
        state.currentDate = addDateStep(state.currentDate, u, -1);
        emit();
        return getState();
      }

      function setStepUnit(unit) {
        if (['1d', '7d', '30d', '1y'].includes(unit)) {
          state.stepUnit = unit;
          emit();
        }
        return getState();
      }

      function setSpeed(ms) {
        const v = Math.max(100, Math.min(10000, Number(ms) || 800));
        state.speedMs = v;
        if (state.isPlaying) {
          pause();
          play();
        } else {
          emit();
        }
        return getState();
      }

      function play(onTick) {
        if (typeof onTick === 'function') listeners.add(onTick);
        if (state.isPlaying) return getState();
        state.isPlaying = true;
        timerHandle = setInterval(() => {
          stepForward(state.stepUnit);
        }, state.speedMs);
        if (timerHandle && typeof timerHandle.unref === 'function') {
          timerHandle.unref();
        }
        emit();
        return getState();
      }

      function pause() {
        if (timerHandle) {
          clearInterval(timerHandle);
          timerHandle = null;
        }
        state.isPlaying = false;
        emit();
        return getState();
      }

      function togglePlay(onTick) {
        return state.isPlaying ? pause() : play(onTick);
      }

      function syncFromDashaPeriod(period) {
        if (!period || !period.startDate) return getState();
        return setDate(period.startDate);
      }

      function getSignTransitCalendar(year) {
        const y = Number(year) || new Date(parseDateMs(state.currentDate)).getUTCFullYear();
        const tracked = ['Su', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
        const ingresses = [];
        let prevPos = computeTransitPositionsForDate(normNatal, gocharData, `${y}-01-01`, opts.computePositions);
        // Sample every 2 days across the year to detect sign changes cleanly
        const startMs = Date.UTC(y, 0, 1, 12, 0, 0);
        const endMs = Date.UTC(y, 11, 31, 12, 0, 0);
        for (let ms = startMs + 2 * MS_PER_DAY; ms <= endMs; ms += 2 * MS_PER_DAY) {
          const iso = formatIsoDate(ms);
          const curPos = computeTransitPositionsForDate(normNatal, gocharData, iso, opts.computePositions);
          for (const code of tracked) {
            if (curPos[code].signNum !== prevPos[code].signNum) {
              ingresses.push({
                date: iso,
                planet: code,
                planetNameEn: PLANET_META[code].nameEn,
                planetNameHi: PLANET_META[code].nameHi,
                fromSignNum: prevPos[code].signNum,
                fromSignEn: SIGNS[prevPos[code].signNum].nameEn,
                toSignNum: curPos[code].signNum,
                toSignEn: SIGNS[curPos[code].signNum].nameEn,
                toSignHi: SIGNS[curPos[code].signNum].nameHi,
                houseFromLagna: curPos[code].houseFromLagna,
                houseFromMoon: curPos[code].houseFromMoon
              });
            }
          }
          prevPos = curPos;
        }
        return {
          year: y,
          isApproximate: typeof opts.computePositions !== 'function',
          ingresses
        };
      }

      function getQuarterlyEphemeris(year) {
        const y = Number(year) || new Date(parseDateMs(state.currentDate)).getUTCFullYear();
        const quarters = [
          { quarter: 'Q1', date: `${y}-01-01` },
          { quarter: 'Q2', date: `${y}-04-01` },
          { quarter: 'Q3', date: `${y}-07-01` },
          { quarter: 'Q4', date: `${y}-10-01` }
        ];
        return {
          year: y,
          isApproximate: typeof opts.computePositions !== 'function',
          quarters: quarters.map((q) => ({
            ...q,
            positions: computeTransitPositionsForDate(normNatal, gocharData, q.date, opts.computePositions)
          }))
        };
      }

      function subscribe(listener) {
        if (typeof listener === 'function') listeners.add(listener);
        return () => listeners.delete(listener);
      }

      function destroy() {
        pause();
        listeners.clear();
      }

      return {
        getState,
        setDate,
        stepForward,
        stepBackward,
        setStepUnit,
        setSpeed,
        play,
        pause,
        togglePlay,
        syncFromDashaPeriod,
        getDashaForCurrentDate,
        getSignTransitCalendar,
        getQuarterlyEphemeris,
        subscribe,
        destroy
      };
    }

    function renderTransitPanelHtml(controllerOrState, opts = {}) {
      const isCtrl = controllerOrState && typeof controllerOrState.getState === 'function';
      const st = isCtrl ? controllerOrState.getState() : controllerOrState;
      if (!st || !st.positions) {
        return '<div class="pl9-transit-panel pl9-empty">No Transit data available.</div>';
      }

      const year = new Date(parseDateMs(st.currentDate)).getUTCFullYear();
      const calendar = opts.signCalendar || (isCtrl ? controllerOrState.getSignTransitCalendar(year) : null);
      const quarterly = opts.quarterlyEphemeris || (isCtrl ? controllerOrState.getQuarterlyEphemeris(year) : null);

      const minMs = parseDateMs(st.sliderMinDate, Date.UTC(year - 5, 0, 1));
      const maxMs = parseDateMs(st.sliderMaxDate, Date.UTC(year + 5, 11, 31));
      const curMs = parseDateMs(st.currentDate, Date.now());
      const totalDays = Math.max(1, Math.round((maxMs - minMs) / MS_PER_DAY));
      const curDayIdx = Math.max(0, Math.min(totalDays, Math.round((curMs - minMs) / MS_PER_DAY)));

      const stepBtns = ['1d', '7d', '30d', '1y'].map((u) =>
        `<button type="button" class="pl9-step-chip${st.stepUnit === u ? ' active' : ''}" data-pl9-transit-unit="${u}">${u}</button>`
      ).join('');

      const dashaBar = st.dashaSync && Array.isArray(st.dashaSync.activeChain) && st.dashaSync.activeChain.length
        ? `<div class="pl9-transit-dasha-sync">` +
            `<span class="pl9-sync-label">Active ${esc(st.dashaSync.systemId)} on ${esc(st.currentDate)}:</span> ` +
            st.dashaSync.activeChain.map((n) => `<span class="pl9-dasha-pill">${esc(n.levelCode)}: ${esc(n.lordNameEn)}</span>`).join(' ') +
          `</div>`
        : '';

      const posRows = PLANET_CODES_9.map((code) => {
        const p = st.positions[code];
        if (!p) return '';
        return (
          `<tr>` +
            `<td><strong>${esc(p.nameEn)}</strong> (${esc(p.nameHi)})</td>` +
            `<td>${esc(p.signNameEn)} (${esc(p.signNameHi)})</td>` +
            `<td>${esc(p.dms)}</td>` +
            `<td>${esc(p.nakshatraNameEn)}</td>` +
            `<td>H${p.houseFromLagna}</td>` +
            `<td>H${p.houseFromMoon}</td>` +
          `</tr>`
        );
      }).join('');

      const calRows = calendar && Array.isArray(calendar.ingresses)
        ? calendar.ingresses.slice(0, 24).map((ev) =>
            `<tr><td>${esc(ev.date)}</td><td>${esc(ev.planetNameEn)}</td><td>${esc(ev.fromSignEn)} → ${esc(ev.toSignEn)}</td><td>Lagna H${ev.houseFromLagna} / Moon H${ev.houseFromMoon}</td></tr>`
          ).join('')
        : '';

      const qRows = quarterly && Array.isArray(quarterly.quarters)
        ? PLANET_CODES_9.filter((c) => c !== 'Mo').map((code) => {
            const cells = quarterly.quarters.map((q) => {
              const p = q.positions[code];
              return `<td>${p ? esc(`${SIGNS[p.signNum].code} ${Math.floor(p.longitudeDeg % 30)}° (H${p.houseFromLagna})`) : '—'}</td>`;
            }).join('');
            return `<tr><td><strong>${esc(PLANET_META[code].nameEn)}</strong></td>${cells}</tr>`;
          }).join('')
        : '';

      return (
        `<section class="pl9-transit-panel" data-pl9-pane="transit" data-transit-date="${esc(st.currentDate)}">` +
          `<header class="pl9-pane-header">` +
            `<h3>Animated Gochar / Transits <span class="pl9-hi-sub">गोचर एनीमेशन</span></h3>` +
            `<div class="pl9-transit-controls">` +
              `<button type="button" data-pl9-transit-action="back" title="Step Backward">⏮</button>` +
              `<button type="button" data-pl9-transit-action="toggle-play">${st.isPlaying ? '⏸ Pause' : '▶ Play'}</button>` +
              `<button type="button" data-pl9-transit-action="forward" title="Step Forward">⏭</button>` +
              `<input type="date" class="pl9-transit-date-input" data-pl9-transit-date value="${esc(st.currentDate)}" aria-label="Transit Date" />` +
              `<div class="pl9-step-group">${stepBtns}</div>` +
            `</div>` +
            `<div class="pl9-transit-slider-wrap">` +
              `<span>${esc(st.sliderMinDate)}</span>` +
              `<input type="range" class="pl9-transit-slider" data-pl9-transit-slider min="0" max="${totalDays}" value="${curDayIdx}" aria-label="Transit Date Slider" />` +
              `<span>${esc(st.sliderMaxDate)}</span>` +
            `</div>` +
            `${dashaBar}` +
          `</header>` +
          `<div class="pl9-transit-grid">` +
            `<table class="pl9-transit-table">` +
              `<thead><tr><th>Planet</th><th>Sign</th><th>Deg</th><th>Nakshatra</th><th>From Lagna</th><th>From Moon</th></tr></thead>` +
              `<tbody>${posRows}</tbody>` +
            `</table>` +
            (calRows
              ? `<div class="pl9-transit-subblock"><h4>Sign Transit Calendar (${year})</h4><table class="pl9-transit-cal-table"><thead><tr><th>Date</th><th>Planet</th><th>Ingress</th><th>House</th></tr></thead><tbody>${calRows}</tbody></table></div>`
              : '') +
            (qRows
              ? `<div class="pl9-transit-subblock"><h4>Quarterly Ephemeris (${year})</h4><table class="pl9-transit-q-table"><thead><tr><th>Planet</th><th>Q1 (Jan)</th><th>Q2 (Apr)</th><th>Q3 (Jul)</th><th>Q4 (Oct)</th></tr></thead><tbody>${qRows}</tbody></table></div>`
              : '') +
          `</div>` +
        `</section>`
      );
    }

    // =========================================================================
    // PART 3: KRISHNAMURTI PADDHATI (KP) MODULE (SEPARATE FROM PARASHARI)
    // =========================================================================
    function buildKp249Table() {
      const table = [];
      let num = 1;
      for (let nakIdx = 0; nakIdx < 27; nakIdx++) {
        const nak = NAKSHATRAS[nakIdx];
        const nakStart = nakIdx * NAK_SPAN_DEG;
        const startOrderIdx = VIMSHOTTARI_ORDER.indexOf(nak.lord);
        let cursor = nakStart;

        for (let s = 0; s < 9; s++) {
          const subLord = VIMSHOTTARI_ORDER[(startOrderIdx + s) % 9];
          const subSpan = NAK_SPAN_DEG * (VIMSHOTTARI_YEARS[subLord] / 120);
          const subStart = cursor;
          const subEnd = cursor + subSpan;
          cursor = subEnd;

          const startSign = Math.floor((subStart + 1e-9) / 30) + 1;
          const endSign = Math.floor((subEnd - 1e-9) / 30) + 1;

          if (startSign === endSign) {
            const sObj = SIGNS[startSign];
            table.push({
              number: num++,
              signNum: startSign,
              signCode: sObj.code,
              signNameEn: sObj.nameEn,
              signNameHi: sObj.nameHi,
              signLord: sObj.lord,
              nakshatraNum: nak.num,
              nakshatraNameEn: nak.nameEn,
              nakshatraNameHi: nak.nameHi,
              starLord: nak.lord,
              subLord,
              startDeg: Number(subStart.toFixed(6)),
              endDeg: Number(subEnd.toFixed(6)),
              startDms: formatDMS(subStart),
              endDms: formatDMS(subEnd),
              startSignDms: formatSignDMS(subStart),
              endSignDms: formatSignDMS(subEnd - 1e-6),
              spanArcMin: Number(((subEnd - subStart) * 60).toFixed(2))
            });
          } else {
            // Splits cleanly across sign boundary (6 splits total -> 243 + 6 = 249!)
            const boundary = startSign * 30;
            const sObj1 = SIGNS[startSign];
            const sObj2 = SIGNS[endSign];
            table.push({
              number: num++,
              signNum: startSign,
              signCode: sObj1.code,
              signNameEn: sObj1.nameEn,
              signNameHi: sObj1.nameHi,
              signLord: sObj1.lord,
              nakshatraNum: nak.num,
              nakshatraNameEn: nak.nameEn,
              nakshatraNameHi: nak.nameHi,
              starLord: nak.lord,
              subLord,
              startDeg: Number(subStart.toFixed(6)),
              endDeg: Number(boundary.toFixed(6)),
              startDms: formatDMS(subStart),
              endDms: formatDMS(boundary),
              startSignDms: formatSignDMS(subStart),
              endSignDms: `${sObj1.code} 30°00'00"`,
              spanArcMin: Number(((boundary - subStart) * 60).toFixed(2))
            });
            table.push({
              number: num++,
              signNum: endSign,
              signCode: sObj2.code,
              signNameEn: sObj2.nameEn,
              signNameHi: sObj2.nameHi,
              signLord: sObj2.lord,
              nakshatraNum: nak.num,
              nakshatraNameEn: nak.nameEn,
              nakshatraNameHi: nak.nameHi,
              starLord: nak.lord,
              subLord,
              startDeg: Number(boundary.toFixed(6)),
              endDeg: Number(subEnd.toFixed(6)),
              startDms: formatDMS(boundary),
              endDms: formatDMS(subEnd),
              startSignDms: `${sObj2.code} 00°00'00"`,
              endSignDms: formatSignDMS(subEnd - 1e-6),
              spanArcMin: Number(((subEnd - boundary) * 60).toFixed(2))
            });
          }
        }
      }
      return table;
    }

    const KP_249_TABLE = buildKp249Table();

    function lookupKpPrashnaNumber(prashnaNumber) {
      const n = Math.floor(Number(prashnaNumber));
      if (!Number.isFinite(n) || n < 1 || n > 249) {
        throw new Error(`KP Prashna number must be an integer between 1 and 249 (received: ${prashnaNumber}).`);
      }
      return { ...KP_249_TABLE[n - 1] };
    }

    function getKpSubDetails(longitudeDeg) {
      const lon = norm360(longitudeDeg);
      const sign = getSignFromLon(lon);
      const nak = getNakshatraFromLon(lon);
      const nakStart = nak.index * NAK_SPAN_DEG;
      const startOrderIdx = VIMSHOTTARI_ORDER.indexOf(nak.lord);

      // Find exact Sub-Lord & Sub span
      let cursor = nakStart;
      let subLord = nak.lord;
      let subStart = nakStart;
      let subSpan = NAK_SPAN_DEG * (VIMSHOTTARI_YEARS[nak.lord] / 120);
      for (let s = 0; s < 9; s++) {
        const cand = VIMSHOTTARI_ORDER[(startOrderIdx + s) % 9];
        const span = NAK_SPAN_DEG * (VIMSHOTTARI_YEARS[cand] / 120);
        if (lon < cursor + span - 1e-9 || s === 8) {
          subLord = cand;
          subStart = cursor;
          subSpan = span;
          break;
        }
        cursor += span;
      }

      // Find exact Sub-Sub-Lord (3rd level Vimshottari proportion inside Sub)
      const subOrderIdx = VIMSHOTTARI_ORDER.indexOf(subLord);
      let ssCursor = subStart;
      let subSubLord = subLord;
      for (let ss = 0; ss < 9; ss++) {
        const cand = VIMSHOTTARI_ORDER[(subOrderIdx + ss) % 9];
        const ssSpan = subSpan * (VIMSHOTTARI_YEARS[cand] / 120);
        if (lon < ssCursor + ssSpan - 1e-9 || ss === 8) {
          subSubLord = cand;
          break;
        }
        ssCursor += ssSpan;
      }

      // Match 1..249 KP number
      let kpEntry = KP_249_TABLE[KP_249_TABLE.length - 1];
      for (let i = 0; i < KP_249_TABLE.length; i++) {
        const row = KP_249_TABLE[i];
        if (lon >= row.startDeg - 1e-9 && lon < row.endDeg - 1e-9) {
          kpEntry = row;
          break;
        }
      }

      return {
        longitudeDeg: Number(lon.toFixed(6)),
        dms: formatDMS(lon),
        signDms: formatSignDMS(lon),
        signNum: sign.num,
        signCode: sign.code,
        signNameEn: sign.nameEn,
        signNameHi: sign.nameHi,
        signLord: sign.lord,
        nakshatraNum: nak.num,
        nakshatraNameEn: nak.nameEn,
        nakshatraNameHi: nak.nameHi,
        pada: nak.pada,
        starLord: nak.lord,
        subLord,
        subSubLord,
        kpNumber: kpEntry.number
      };
    }

    function findCuspalHouse(lonDeg, houses) {
      const lon = norm360(lonDeg);
      for (let i = 0; i < 12; i++) {
        const c1 = houses[i].cuspLongitude;
        const c2 = houses[(i + 1) % 12].cuspLongitude;
        if (c1 < c2) {
          if (lon >= c1 && lon < c2) return houses[i].houseNumber;
        } else {
          // Wrap around 360°
          if (lon >= c1 || lon < c2) return houses[i].houseNumber;
        }
      }
      return 1;
    }

    function computeKpAnalysis(chart, { prashnaNumber = null, queryDate = null } = {}) {
      const norm = normalizeChart(chart);
      const houses = norm.houses;

      // 1. Ascendant & 12 House Cusps
      const lagnaKp = getKpSubDetails(norm.lagna.longitudeDeg);
      const cusps = houses.map((h) => ({
        houseNumber: h.houseNumber,
        ...getKpSubDetails(h.cuspLongitude)
      }));

      // 2. All 9 Planets with KP Cuspal House placement
      const planets = {};
      const houseOccupants = {};
      const houseOwners = {};
      for (let h = 1; h <= 12; h++) {
        houseOccupants[h] = [];
        houseOwners[h] = cusps[h - 1].signLord;
      }

      for (const code of PLANET_CODES_9) {
        const p = norm.planets[code];
        if (!p) continue;
        const kp = getKpSubDetails(p.longitudeDeg);
        const kpHouse = findCuspalHouse(p.longitudeDeg, houses);
        houseOccupants[kpHouse].push(code);
        planets[code] = {
          code,
          nameEn: p.nameEn,
          nameHi: p.nameHi,
          retrograde: p.retrograde,
          kpHouse,
          ...kp
        };
      }

      // 3. 4-Level KP House Significators (A / B / C / D)
      const houseSignificators = {};
      const planetHousesMap = {};
      for (const code of PLANET_CODES_9) {
        planetHousesMap[code] = { A: [], B: [], C: [], D: [], all: [] };
      }

      for (let h = 1; h <= 12; h++) {
        const occupants = houseOccupants[h];
        const owner = houseOwners[h];

        // Level A: Planets in the star of occupants of house h
        const levelA = [];
        for (const code of PLANET_CODES_9) {
          if (planets[code] && occupants.includes(planets[code].starLord)) {
            levelA.push(code);
            planetHousesMap[code].A.push(h);
          }
        }
        // Level B: Occupants of house h
        const levelB = [...occupants];
        for (const code of levelB) planetHousesMap[code].B.push(h);

        // Level C: Planets in the star of owner of house h
        const levelC = [];
        for (const code of PLANET_CODES_9) {
          if (planets[code] && planets[code].starLord === owner) {
            levelC.push(code);
            planetHousesMap[code].C.push(h);
          }
        }
        // Level D: Owner of house h
        const levelD = owner ? [owner] : [];
        for (const code of levelD) {
          if (planetHousesMap[code]) planetHousesMap[code].D.push(h);
        }

        const combined = Array.from(new Set([...levelA, ...levelB, ...levelC, ...levelD]));
        houseSignificators[h] = {
          houseNumber: h,
          cuspSubLord: cusps[h - 1].subLord,
          levelA,
          levelB,
          levelC,
          levelD,
          all: combined
        };
      }

      // Finalize planet significations (including Rahu/Ketu star-lord & sign-lord agency)
      for (const code of PLANET_CODES_9) {
        const rec = planetHousesMap[code];
        const merged = new Set([...rec.A, ...rec.B, ...rec.C, ...rec.D]);
        if ((code === 'Ra' || code === 'Ke') && planets[code]) {
          const sl = planets[code].signLord;
          const nl = planets[code].starLord;
          if (planetHousesMap[sl]) {
            for (const h of [...planetHousesMap[sl].B, ...planetHousesMap[sl].D]) merged.add(h);
          }
          if (planetHousesMap[nl]) {
            for (const h of [...planetHousesMap[nl].B, ...planetHousesMap[nl].D]) merged.add(h);
          }
        }
        rec.all = Array.from(merged).sort((a, b) => a - b);
        if (planets[code]) {
          planets[code].signifiesHouses = rec.all;
          planets[code].significationLevels = { A: rec.A, B: rec.B, C: rec.C, D: rec.D };
        }
      }

      // Attach Sub-Lord signified houses to each cusp
      for (const c of cusps) {
        c.subLordSignifies = (planetHousesMap[c.subLord] && planetHousesMap[c.subLord].all) || [];
      }

      // 4. Ruling Planets (Day Lord, Moon Sign/Star/Sub, Lagna Sign/Star/Sub)
      const qMs = parseDateMs(queryDate, norm.birthMs);
      const qDateObj = new Date(qMs);
      const dow = qDateObj.getUTCDay();
      const dayLord = WEEKDAY_LORDS[dow];
      const moonKp = planets.Mo || lagnaKp;

      const rpList = [
        dayLord,
        moonKp.signLord, moonKp.starLord, moonKp.subLord,
        lagnaKp.signLord, lagnaKp.starLord, lagnaKp.subLord
      ];
      const rpFreq = {};
      for (const r of rpList) rpFreq[r] = (rpFreq[r] || 0) + 1;
      const rankedRulingPlanets = Object.entries(rpFreq)
        .sort((a, b) => b[1] - a[1])
        .map(([code, count]) => ({ code, nameEn: PLANET_META[code].nameEn, nameHi: PLANET_META[code].nameHi, weight: count }));

      const rulingPlanets = {
        date: formatIsoDate(qMs),
        weekdayEn: WEEKDAY_NAMES_EN[dow],
        weekdayHi: WEEKDAY_NAMES_HI[dow],
        dayLord,
        moonSignLord: moonKp.signLord,
        moonStarLord: moonKp.starLord,
        moonSubLord: moonKp.subLord,
        lagnaSignLord: lagnaKp.signLord,
        lagnaStarLord: lagnaKp.starLord,
        lagnaSubLord: lagnaKp.subLord,
        ranked: rankedRulingPlanets
      };

      // 5. Optional KP 1-249 Prashna lookup
      const prashna = prashnaNumber != null ? lookupKpPrashnaNumber(prashnaNumber) : null;

      return {
        system: 'KP (Krishnamurti Paddhati)',
        separatedFromParashari: true,
        ayanamsaNote: norm.ayanamsaCode === 'kp'
          ? 'Chart uses KP Ayanamsa.'
          : `Chart uses "${norm.ayanamsaCode}" Ayanamsa and "${norm.houseSystem}" houses; classical KP recommends KP Ayanamsa + Placidus cusps for exact cusp Sub-Lords.`,
        lagna: lagnaKp,
        planets,
        cusps,
        rulingPlanets,
        houseSignificators,
        planetSignifications: planetHousesMap,
        prashna
      };
    }

    function renderKpPanelHtml(kpData, opts = {}) {
      if (!kpData || !kpData.planets || !kpData.cusps) {
        return '<div class="pl9-kp-panel pl9-empty">No KP analysis data available.</div>';
      }

      const rp = kpData.rulingPlanets;
      const rpCards = rp
        ? `<div class="pl9-kp-rp-grid">` +
            `<div><span>Day Lord (${esc(rp.weekdayEn)})</span><strong>${esc(rp.dayLord)}</strong></div>` +
            `<div><span>Moon Sign / Star / Sub</span><strong>${esc(rp.moonSignLord)} / ${esc(rp.moonStarLord)} / ${esc(rp.moonSubLord)}</strong></div>` +
            `<div><span>Lagna Sign / Star / Sub</span><strong>${esc(rp.lagnaSignLord)} / ${esc(rp.lagnaStarLord)} / ${esc(rp.lagnaSubLord)}</strong></div>` +
            `<div><span>Ranked RPs</span><strong>${rp.ranked.map((r) => `${esc(r.code)}(${r.weight})`).join(', ')}</strong></div>` +
          `</div>`
        : '';

      const planetRows = PLANET_CODES_9.map((code) => {
        const p = kpData.planets[code];
        if (!p) return '';
        return (
          `<tr>` +
            `<td><strong>${esc(p.nameEn)}</strong>${p.retrograde ? ' (R)' : ''}</td>` +
            `<td>${esc(p.signDms)}</td>` +
            `<td>H${p.kpHouse}</td>` +
            `<td>${esc(p.signLord)}</td>` +
            `<td>${esc(p.starLord)}</td>` +
            `<td><strong>${esc(p.subLord)}</strong></td>` +
            `<td>${esc(p.subSubLord)}</td>` +
            `<td>${esc((p.signifiesHouses || []).join(', ') || '—')}</td>` +
          `</tr>`
        );
      }).join('');

      const cuspRows = kpData.cusps.map((c) =>
        `<tr>` +
          `<td><strong>Cusp ${c.houseNumber}</strong></td>` +
          `<td>${esc(c.signDms)}</td>` +
          `<td>${esc(c.signLord)}</td>` +
          `<td>${esc(c.starLord)}</td>` +
          `<td><strong>${esc(c.subLord)}</strong></td>` +
          `<td>${esc(c.subSubLord)}</td>` +
          `<td>${esc((c.subLordSignifies || []).join(', ') || '—')}</td>` +
        `</tr>`
      ).join('');

      const sigRows = Object.values(kpData.houseSignificators).map((s) =>
        `<tr>` +
          `<td><strong>H${s.houseNumber}</strong></td>` +
          `<td>${esc(s.levelA.join(', ') || '—')}</td>` +
          `<td>${esc(s.levelB.join(', ') || '—')}</td>` +
          `<td>${esc(s.levelC.join(', ') || '—')}</td>` +
          `<td>${esc(s.levelD.join(', ') || '—')}</td>` +
          `<td><strong>${esc(s.cuspSubLord)}</strong></td>` +
        `</tr>`
      ).join('');

      const prashna = kpData.prashna;
      const prashnaHtml =
        `<div class="pl9-kp-prashna-box">` +
          `<h4>KP 1–249 Horary (Prashna) Lookup</h4>` +
          `<div class="pl9-kp-prashna-form">` +
            `<input type="number" min="1" max="249" class="pl9-kp-prashna-input" data-pl9-kp-prashna-input value="${prashna ? prashna.number : (opts.defaultPrashnaNumber || '')}" placeholder="1–249" aria-label="KP Prashna Number (1 to 249)" />` +
            `<button type="button" class="pl9-kp-prashna-btn" data-pl9-kp-prashna-submit>Lookup</button>` +
          `</div>` +
          (prashna
            ? `<div class="pl9-kp-prashna-result">` +
                `<span><strong>#${prashna.number}</strong></span> · ` +
                `<span>${esc(prashna.signNameEn)} (${esc(prashna.signNameHi)})</span> · ` +
                `<span>${esc(prashna.startSignDms)} – ${esc(prashna.endSignDms)}</span> · ` +
                `<span>Sign: <strong>${esc(prashna.signLord)}</strong></span> / ` +
                `<span>Star: <strong>${esc(prashna.starLord)}</strong> (${esc(prashna.nakshatraNameEn)})</span> / ` +
                `<span>Sub: <strong>${esc(prashna.subLord)}</strong></span>` +
              `</div>`
            : `<div class="pl9-kp-prashna-hint">Enter any Horary number from 1 to 249 for exact KP Ascendant Sign / Star / Sub-Lord degree.</div>`) +
        `</div>`;

      return (
        `<section class="pl9-kp-panel" data-pl9-pane="kp">` +
          `<header class="pl9-pane-header">` +
            `<div class="pl9-kp-title-row">` +
              `<h3>Krishnamurti Paddhati (KP) <span class="pl9-hi-sub">कृष्णमूर्ति पद्धति</span></h3>` +
              `<span class="pl9-kp-badge">Isolated KP Module (Separate from Parashari)</span>` +
            `</div>` +
            `<div class="pl9-kp-note">${esc(kpData.ayanamsaNote)}</div>` +
          `</header>` +
          `<div class="pl9-kp-block"><h4>Ruling Planets (RP)</h4>${rpCards}</div>` +
          `${prashnaHtml}` +
          `<div class="pl9-kp-block"><h4>KP Planets (Sign / Star / Sub / Sub-Sub)</h4>` +
            `<table class="pl9-kp-table"><thead><tr><th>Planet</th><th>Longitude</th><th>House</th><th>Sign</th><th>Star</th><th>Sub</th><th>Sub-Sub</th><th>Signifies</th></tr></thead><tbody>${planetRows}</tbody></table>` +
          `</div>` +
          `<div class="pl9-kp-block"><h4>KP 12 House Cusps</h4>` +
            `<table class="pl9-kp-table"><thead><tr><th>Cusp</th><th>Longitude</th><th>Sign</th><th>Star</th><th>Sub</th><th>Sub-Sub</th><th>Sub-Lord Signifies</th></tr></thead><tbody>${cuspRows}</tbody></table>` +
          `</div>` +
          `<div class="pl9-kp-block"><h4>4-Level House Significators (A / B / C / D)</h4>` +
            `<table class="pl9-kp-table"><thead><tr><th>House</th><th>A (Star of Occ)</th><th>B (Occupants)</th><th>C (Star of Lord)</th><th>D (Lord)</th><th>Cusp Sub</th></tr></thead><tbody>${sigRows}</tbody></table>` +
          `</div>` +
        `</section>`
      );
    }

    // =========================================================================
    // PUBLIC EXPORTS
    // =========================================================================
    return {
      VERSION: '1.0.0',
      DASHA_SYSTEMS,
      KP_249_TABLE,
      computeDashaSystem,
      computeSubPeriods,
      renderDashaPaneHtml,
      createTransitController,
      renderTransitPanelHtml,
      getKpSubDetails,
      lookupKpPrashnaNumber,
      computeKpAnalysis,
      renderKpPanelHtml
    };
  }
);
