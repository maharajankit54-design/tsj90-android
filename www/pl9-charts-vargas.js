'use strict';
/**
 * Shreeji Jyotish Kendra — Parashara's Light 9.0 Mode Integration
 * Agent 4: Charts, 17 Vargas, Alternate Lagnas & Strength Visualizations
 *
 * Production-ready, zero-dependency Browser + Node UMD module exposing:
 *   - `window.Pl9ChartsVargas` (browser)
 *   - `module.exports` (CommonJS / Node)
 *
 * Features:
 *   1. Three Pure SVG Chart Renderers:
 *      - `renderNorthIndianDiamondSvg(chartData, opts)`
 *      - `renderSouthIndianSquareSvg(chartData, opts)`
 *      - `renderWesternWheelSvg(chartData, opts)`
 *      All with Rashi numbers, planet names/glyphs, exact degrees, (R) retrograde
 *      & (C) combustion flags, Lagna marker, chart rotation (rotateHouse/rotateSign),
 *      zoom scale, double-line border, pastel/classic/parashara/dark themes, and
 *      `data-pl9-planet` / `data-pl9-house` / `data-pl9-sign` right-click attributes.
 *   2. 17 Vargas (`D1..D60` + `D150` Ashtottaramsa / Nadiamsha):
 *      - `buildVargaChartData(chart, vargaCode)`
 *      - `computeD150Sign(signNum, degreeInSign)`
 *      Strictly never fabricates missing longitude/degree data.
 *   3. 6 Alternate Lagnas:
 *      - `computeAlternateLagnas(chart)`: Surya, Chandra, Arudha (AL), Indu,
 *        Hora (HL), and Ghatika (GL) with explicit sunrise approximation disclosure.
 *   4. Composite & Two-Person Chart Renderer:
 *      - `renderDualPersonChartsHtml(chartA, chartB, opts)`
 *   5. Default Birth Chart I Data Panes (Panes 4, 5, 6):
 *      - `renderPlanetaryDegreesTable(chart, opts)` (Pane 4)
 *      - `renderPlanetaryStatusStrengthTable(chart, opts)` (Pane 5)
 *      - `renderShadbalaBarChartSvg(chart, opts)` (Pane 6)
 */
(function attachPl9ChartsVargas(root, factory) {
  let vargaStrengthDep = null;
  if (typeof module === 'object' && module.exports) {
    try {
      vargaStrengthDep = require('./sjk-varga-strength');
    } catch (_) {
      vargaStrengthDep = null;
    }
  } else if (root && typeof root === 'object' && root.SjkVargaStrength) {
    vargaStrengthDep = root.SjkVargaStrength;
  }

  const api = factory(vargaStrengthDep, root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.Pl9ChartsVargas = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createPl9ChartsVargas(vargaStrengthDep, rootRef) {
  const VERSION = '1.0.0';

  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_10 = ['Asc', 'Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  const SIGN_NAMES_EN = [
    '', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
  ];
  const SIGN_SHORT_EN = [
    '', 'Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir',
    'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'
  ];
  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];
  const SIGN_GLYPHS = [
    '', '♈', '♉', '♊', '♋', '♌', '♍',
    '♎', '♏', '♐', '♑', '♒', '♓'
  ];
  const SIGN_ELEMENTS = [
    '', 'fire', 'earth', 'air', 'water', 'fire', 'earth',
    'air', 'water', 'fire', 'earth', 'air', 'water'
  ];
  const SIGN_LORDS = {
    1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
    7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
  };

  const NAKSHATRA_LIST = [
    { num: 1,  en: 'Ashwini',          hi: 'अश्विनी',       lord: 'Ke' },
    { num: 2,  en: 'Bharani',          hi: 'भरणी',         lord: 'Ve' },
    { num: 3,  en: 'Krittika',         hi: 'कृत्तिका',      lord: 'Su' },
    { num: 4,  en: 'Rohini',           hi: 'रोहिणी',        lord: 'Mo' },
    { num: 5,  en: 'Mrigashira',       hi: 'मृगशिरा',       lord: 'Ma' },
    { num: 6,  en: 'Ardra',            hi: 'आर्द्रा',        lord: 'Ra' },
    { num: 7,  en: 'Punarvasu',        hi: 'पुनर्वसु',      lord: 'Ju' },
    { num: 8,  en: 'Pushya',           hi: 'पुष्य',         lord: 'Sa' },
    { num: 9,  en: 'Ashlesha',         hi: 'आश्लेषा',       lord: 'Me' },
    { num: 10, en: 'Magha',            hi: 'मघा',          lord: 'Ke' },
    { num: 11, en: 'Purva Phalguni',   hi: 'पूर्वाफाल्गुनी', lord: 'Ve' },
    { num: 12, en: 'Uttara Phalguni',  hi: 'उत्तराफाल्गुनी', lord: 'Su' },
    { num: 13, en: 'Hasta',            hi: 'हस्त',          lord: 'Mo' },
    { num: 14, en: 'Chitra',           hi: 'चित्रा',        lord: 'Ma' },
    { num: 15, en: 'Swati',            hi: 'स्वाती',        lord: 'Ra' },
    { num: 16, en: 'Vishakha',         hi: 'विशाखा',        lord: 'Ju' },
    { num: 17, en: 'Anuradha',         hi: 'अनुराधा',       lord: 'Sa' },
    { num: 18, en: 'Jyeshtha',         hi: 'ज्येष्ठा',       lord: 'Me' },
    { num: 19, en: 'Mula',             hi: 'मूल',           lord: 'Ke' },
    { num: 20, en: 'Purva Ashadha',    hi: 'पूर्वाषाढा',     lord: 'Ve' },
    { num: 21, en: 'Uttara Ashadha',   hi: 'उत्तराषाढा',     lord: 'Su' },
    { num: 22, en: 'Shravana',         hi: 'श्रवण',         lord: 'Mo' },
    { num: 23, en: 'Dhanishta',        hi: 'धनिष्ठा',       lord: 'Ma' },
    { num: 24, en: 'Shatabhisha',      hi: 'शतभिषा',        lord: 'Ra' },
    { num: 25, en: 'Purva Bhadrapada', hi: 'पूर्वभाद्रपद',   lord: 'Ju' },
    { num: 26, en: 'Uttara Bhadrapada',hi: 'उत्तरभाद्रपद',   lord: 'Sa' },
    { num: 27, en: 'Revati',           hi: 'रेवती',         lord: 'Me' }
  ];

  const PLANET_META = {
    Asc: { code: 'Asc', en: 'Ascendant', shortEn: 'As',  hi: 'लग्न',  shortHi: 'ल',  glyph: 'Asc', color: '#7A1E1E' },
    Su:  { code: 'Su',  en: 'Sun',       shortEn: 'Su',  hi: 'सूर्य',  shortHi: 'सू', glyph: '☉',  color: '#C2410C' },
    Mo:  { code: 'Mo',  en: 'Moon',      shortEn: 'Mo',  hi: 'चन्द्र', shortHi: 'चं', glyph: '☽',  color: '#1D4ED8' },
    Ma:  { code: 'Ma',  en: 'Mars',      shortEn: 'Ma',  hi: 'मंगल',  shortHi: 'मं', glyph: '♂',  color: '#B91C1C' },
    Me:  { code: 'Me',  en: 'Mercury',   shortEn: 'Me',  hi: 'बुध',   shortHi: 'बु', glyph: '☿',  color: '#15803D' },
    Ju:  { code: 'Ju',  en: 'Jupiter',   shortEn: 'Ju',  hi: 'गुरु',  shortHi: 'गु', glyph: '♃',  color: '#B45309' },
    Ve:  { code: 'Ve',  en: 'Venus',     shortEn: 'Ve',  hi: 'शुक्र',  shortHi: 'शु', glyph: '♀',  color: '#86198F' },
    Sa:  { code: 'Sa',  en: 'Saturn',    shortEn: 'Sa',  hi: 'शनि',   shortHi: 'श',  glyph: '♄',  color: '#334155' },
    Ra:  { code: 'Ra',  en: 'Rahu',      shortEn: 'Ra',  hi: 'राहु',  shortHi: 'रा', glyph: '☊',  color: '#5B21B6' },
    Ke:  { code: 'Ke',  en: 'Ketu',      shortEn: 'Ke',  hi: 'केतु',  shortHi: 'के', glyph: '☋',  color: '#78350F' }
  };

  // BPHS Required Minimum Shadbala Strength in Rupas
  const SHADBALA_REQUIRED_RUPAS = {
    Su: 6.5, Mo: 6.0, Ma: 5.0, Me: 7.0, Ju: 6.5, Ve: 5.5, Sa: 5.0
  };

  // Uttara Kalamrita Indu Lagna Kala values
  const INDU_KALA = {
    Su: 30, Mo: 16, Ma: 6, Me: 8, Ju: 10, Ve: 12, Sa: 1
  };

  const CHARA_KARAKA_META = [
    { code: 'AK',  en: 'Atmakaraka',     hi: 'आत्मकारक' },
    { code: 'AmK', en: 'Amatyakaraka',   hi: 'अमात्यकारक' },
    { code: 'BK',  en: 'Bhratrukaraka',  hi: 'भ्रातृकारक' },
    { code: 'MK',  en: 'Matrukaraka',    hi: 'मातृकारक' },
    { code: 'PK',  en: 'Putrakaraka',    hi: 'पुत्रकारक' },
    { code: 'GK',  en: 'Gnatikaraka',    hi: 'ज्ञातिकारक' },
    { code: 'DK',  en: 'Darakaraka',     hi: 'दारकारक' }
  ];

  // 17 Vargas: 16 Parashari Shodashvarga + D150 Ashtottaramsa (Nadiamsha)
  const VARGA_LIST_17 = [
    'D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12',
    'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60', 'D150'
  ];

  const VARGA_DEFINITIONS = {
    D1:   { code: 'D1',   divisor: 1,   nameEn: 'Rashi',             nameHi: 'राशि (लग्न)',        domain: 'Body, general life & overall destiny' },
    D2:   { code: 'D2',   divisor: 2,   nameEn: 'Hora',              nameHi: 'होरा',              domain: 'Wealth & family resources' },
    D3:   { code: 'D3',   divisor: 3,   nameEn: 'Drekkana',          nameHi: 'द्रेष्काण',           domain: 'Siblings, courage & initiative' },
    D4:   { code: 'D4',   divisor: 4,   nameEn: 'Chaturthamsha',     nameHi: 'चतुर्थांश',          domain: 'Fortune, fixed assets & home' },
    D7:   { code: 'D7',   divisor: 7,   nameEn: 'Saptamsha',         nameHi: 'सप्तांश',            domain: 'Children & creative lineage' },
    D9:   { code: 'D9',   divisor: 9,   nameEn: 'Navamsha',          nameHi: 'नवमांश',             domain: 'Marriage, dharma & inner strength' },
    D10:  { code: 'D10',  divisor: 10,  nameEn: 'Dashamsha',         nameHi: 'दशमांश',             domain: 'Career, authority & achievements' },
    D12:  { code: 'D12',  divisor: 12,  nameEn: 'Dwadashamsha',      nameHi: 'द्वादशांश',           domain: 'Parents & ancestral lineage' },
    D16:  { code: 'D16',  divisor: 16,  nameEn: 'Shodashamsha',      nameHi: 'षोडशांश',            domain: 'Vehicles, luxuries & comforts' },
    D20:  { code: 'D20',  divisor: 20,  nameEn: 'Vimshamsha',        nameHi: 'विंशांश',            domain: 'Spiritual progress & devotion' },
    D24:  { code: 'D24',  divisor: 24,  nameEn: 'Chaturvimshamsha',  nameHi: 'चतुर्विंशांश',       domain: 'Education & higher learning' },
    D27:  { code: 'D27',  divisor: 27,  nameEn: 'Saptavimshamsha',   nameHi: 'सप्तविंशांश (भांश)', domain: 'Strength, stamina & vitality' },
    D30:  { code: 'D30',  divisor: 30,  nameEn: 'Trimshamsha',       nameHi: 'त्रिंशांश',           domain: 'Misfortunes, ailments & flaws' },
    D40:  { code: 'D40',  divisor: 40,  nameEn: 'Khavedamsha',       nameHi: 'खवेदांश',            domain: 'Auspiciousness & maternal karma' },
    D45:  { code: 'D45',  divisor: 45,  nameEn: 'Akshavedamsha',     nameHi: 'अक्षवेदांश',         domain: 'Character & paternal karma' },
    D60:  { code: 'D60',  divisor: 60,  nameEn: 'Shashtiamsha',      nameHi: 'षष्ट्यांश',          domain: 'Past-life karma & supreme strength' },
    D150: { code: 'D150', divisor: 150, nameEn: 'Ashtottaramsa (Nadiamsha)', nameHi: 'नाड़ीअंश (अष्टोत्तरांश D150)', domain: 'Micro-destiny (0.2° Nadiamsha divisions)' }
  };

  // Chart Themes (Classic, Pastel, Parashara's Light 9.0, Dark)
  const CHART_THEMES = {
    classic: {
      bg: '#FFFDF7',
      innerBg: '#FFFBF0',
      borderOuter: '#7C2D12',
      borderInner: '#B45309',
      line: '#9A3412',
      signColor: '#7C2D12',
      lagnaColor: '#991B1B',
      textColor: '#292524',
      mutedText: '#78716C',
      centerBg: '#FEF7E6',
      houseFills: null,
      wheelRingFill: '#FEF3C7',
      wheelInnerFill: '#FFFDF7'
    },
    pastel: {
      bg: '#FFFDF9',
      innerBg: '#FFFFFF',
      borderOuter: '#6D28D9',
      borderInner: '#A78BFA',
      line: '#8B5CF6',
      signColor: '#5B21B6',
      lagnaColor: '#BE123C',
      textColor: '#1E293B',
      mutedText: '#64748B',
      centerBg: '#F5F3FF',
      // Kendra (1,4,7,10): soft lavender; Trikona (5,9): soft mint; Dusthana (6,8,12): soft rose; Upachaya/Panapara (2,3,11): soft amber
      houseFills: {
        1: '#F3E8FF', 4: '#EEF2FF', 7: '#F3E8FF', 10: '#EEF2FF',
        5: '#ECFDF5', 9: '#ECFDF5',
        6: '#FFF1F2', 8: '#FFF1F2', 12: '#FFF1F2',
        2: '#FEFCE8', 3: '#FFFBEB', 11: '#FEFCE8'
      },
      wheelRingFill: '#F5F3FF',
      wheelInnerFill: '#FFFFFF',
      elementFills: {
        fire: '#FEE2E2',
        earth: '#DCFCE7',
        air: '#E0F2FE',
        water: '#EDE9FE'
      }
    },
    parashara: {
      bg: '#FFF8EB',
      innerBg: '#FFFDF5',
      borderOuter: '#5C1A1B',
      borderInner: '#B45309',
      line: '#8C2D19',
      signColor: '#7A1E1E',
      lagnaColor: '#B91C1C',
      textColor: '#1C1917',
      mutedText: '#6B5B4E',
      centerBg: '#FDF3D7',
      houseFills: {
        1: '#FEF3C7', 4: '#FFFBEB', 7: '#FEF3C7', 10: '#FFFBEB',
        5: '#FEF9C3', 9: '#FEF9C3',
        6: '#FFF7ED', 8: '#FFF7ED', 12: '#FFF7ED',
        2: '#FFFDF5', 3: '#FFFDF5', 11: '#FFFDF5'
      },
      wheelRingFill: '#FDE68A',
      wheelInnerFill: '#FFFDF5'
    },
    dark: {
      bg: '#1E1B2E',
      innerBg: '#252138',
      borderOuter: '#D97706',
      borderInner: '#F59E0B',
      line: '#A78BFA',
      signColor: '#FCD34D',
      lagnaColor: '#FB7185',
      textColor: '#F1F5F9',
      mutedText: '#94A3B8',
      centerBg: '#171426',
      houseFills: null,
      wheelRingFill: '#2E294E',
      wheelInnerFill: '#1E1B2E'
    }
  };

  // Dignity & Natural Friendship rules (fallback when chart doesn't provide them)
  const DIGNITY_RULES = {
    Su: { ex: 1,  deb: 7,  mt: [5, 0, 20],  own: [5] },
    Mo: { ex: 2,  deb: 8,  mt: [2, 3, 30],  own: [4] },
    Ma: { ex: 10, deb: 4,  mt: [1, 0, 12],  own: [1, 8] },
    Me: { ex: 6,  deb: 12, mt: [6, 15, 20], own: [3, 6] },
    Ju: { ex: 4,  deb: 10, mt: [9, 0, 10],  own: [9, 12] },
    Ve: { ex: 12, deb: 6,  mt: [7, 0, 15],  own: [2, 7] },
    Sa: { ex: 7,  deb: 1,  mt: [11, 0, 20], own: [10, 11] },
    Ra: { ex: 2,  deb: 8,  mt: [6, 0, 30],  own: [11] },
    Ke: { ex: 8,  deb: 2,  mt: [12, 0, 30], own: [8] }
  };

  const NAT_FRIENDS = {
    Su: { F: ['Mo', 'Ma', 'Ju'], E: ['Ve', 'Sa'],       N: ['Me'] },
    Mo: { F: ['Su', 'Me'],       E: [],                 N: ['Ma', 'Ju', 'Ve', 'Sa'] },
    Ma: { F: ['Su', 'Mo', 'Ju'], E: ['Me'],             N: ['Ve', 'Sa'] },
    Me: { F: ['Su', 'Ve'],       E: ['Mo'],             N: ['Ma', 'Ju', 'Sa'] },
    Ju: { F: ['Su', 'Mo', 'Ma'], E: ['Me', 'Ve'],       N: ['Sa'] },
    Ve: { F: ['Me', 'Sa'],       E: ['Su', 'Mo'],       N: ['Ma', 'Ju'] },
    Sa: { F: ['Me', 'Ve'],       E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
    Ra: { F: ['Ve', 'Sa', 'Me'], E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
    Ke: { F: ['Ma', 'Ve', 'Sa'], E: ['Su', 'Mo'],       N: ['Me', 'Ju'] }
  };

  const DIGNITY_LABELS = {
    exalted:      { en: 'Exalted',      hi: 'उच्च',      tone: 'strong' },
    mooltrikona:  { en: 'Mooltrikona',  hi: 'मूलत्रिकोण', tone: 'strong' },
    own:          { en: 'Own Sign',     hi: 'स्वगृही',    tone: 'strong' },
    great_friend: { en: 'Great Friend', hi: 'अतिमित्र',   tone: 'good' },
    friend:       { en: 'Friend',       hi: 'मित्र',      tone: 'good' },
    neutral:      { en: 'Neutral',      hi: 'सम',        tone: 'neutral' },
    enemy:        { en: 'Enemy',        hi: 'शत्रु',      tone: 'warn' },
    great_enemy:  { en: 'Great Enemy',  hi: 'अतिशत्रु',   tone: 'weak' },
    debilitated:  { en: 'Debilitated',  hi: 'नीच',       tone: 'weak' }
  };

  // =========================================================================
  // Core Helpers
  // =========================================================================

  function getVargaStrengthDep() {
    if (vargaStrengthDep) return vargaStrengthDep;
    if (rootRef && typeof rootRef === 'object' && rootRef.SjkVargaStrength) {
      return rootRef.SjkVargaStrength;
    }
    return null;
  }

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function norm360(deg) {
    const n = Number(deg);
    if (!Number.isFinite(n)) return 0;
    return ((n % 360) + 360) % 360;
  }

  function isValidSign(n) {
    const v = Number(n);
    return Number.isInteger(v) && v >= 1 && v <= 12;
  }

  function houseFrom(baseSign, targetSign) {
    return ((Number(targetSign) - Number(baseSign) + 12) % 12) + 1;
  }

  function extractSignAndDegree(body) {
    if (!body || typeof body !== 'object') {
      return { signNum: null, degreeInSign: null, longitudeDeg: null };
    }
    let signNum = isValidSign(body.signNum) ? Number(body.signNum) : null;
    let degreeInSign = null;
    let longitudeDeg = null;

    const rawDeg = body.signDegree ?? body.degreeInSign ?? body.degInSign;
    if (rawDeg !== undefined && rawDeg !== null && Number.isFinite(Number(rawDeg))) {
      const d = Number(rawDeg);
      if (d >= 0 && d <= 30) degreeInSign = d;
    }

    const rawLon = body.longitudeDeg ?? body.siderealLon ?? body.lon;
    if (rawLon !== undefined && rawLon !== null && Number.isFinite(Number(rawLon))) {
      longitudeDeg = norm360(Number(rawLon));
      if (signNum === null) signNum = Math.floor(longitudeDeg / 30) + 1;
      if (degreeInSign === null) degreeInSign = longitudeDeg - Math.floor(longitudeDeg / 30) * 30;
    } else if (signNum !== null && degreeInSign !== null) {
      longitudeDeg = norm360((signNum - 1) * 30 + degreeInSign);
    }

    return { signNum, degreeInSign, longitudeDeg };
  }

  function splitDMS(degInSign) {
    if (!Number.isFinite(Number(degInSign))) {
      return { deg: null, min: null, sec: null, formatted: '—', short: '' };
    }
    const d = Math.max(0, Number(degInSign));
    let D = Math.floor(d);
    const rem = (d - D) * 60;
    let M = Math.floor(rem);
    let S = Math.round((rem - M) * 60);
    if (S === 60) { S = 0; M += 1; }
    if (M === 60) { M = 0; D += 1; }
    const dd = String(D).padStart(2, '0');
    const mm = String(M).padStart(2, '0');
    const ss = String(S).padStart(2, '0');
    return {
      deg: D,
      min: M,
      sec: S,
      formatted: `${dd}°${mm}'${ss}"`,
      short: `${dd}°${mm}'`
    };
  }

  function getNakshatraFromLongitude(longitudeDeg) {
    if (!Number.isFinite(Number(longitudeDeg))) {
      return { num: null, en: '—', hi: '—', lord: null, pada: null };
    }
    const lon = norm360(longitudeDeg);
    const nakSpan = 360 / 27;
    const idx = Math.min(26, Math.floor(lon / nakSpan));
    const degInNak = lon - idx * nakSpan;
    const pada = Math.min(4, Math.floor(degInNak / (nakSpan / 4)) + 1);
    const nak = NAKSHATRA_LIST[idx];
    return { num: nak.num, en: nak.en, hi: nak.hi, lord: nak.lord, pada };
  }

  function formatPlanetLabel(code, opts) {
    const meta = PLANET_META[code] || { shortEn: code, shortHi: code, glyph: code, en: code, hi: code };
    if (opts && (opts.useGlyphs || opts.showSymbols)) return meta.glyph;
    if (opts && opts.lang === 'hi') return meta.shortHi;
    return meta.shortEn;
  }

  function formatPlanetFlags(p, opts) {
    if (!p) return '';
    const showNodeRetro = Boolean(opts && opts.showNodeRetro);
    const showRetro = !opts || opts.showRetrograde !== false;
    const showComb = !opts || opts.showCombustion !== false;
    const isNode = p.code === 'Ra' || p.code === 'Ke';
    const parts = [];
    if (showRetro && p.retrograde && (!isNode || showNodeRetro)) parts.push('(R)');
    if (showComb && p.combust) parts.push('(C)');
    return parts.join('');
  }

  function getTheme(opts) {
    const o = opts || {};
    const defaultKey = o.pastelBg ? 'pastel' : 'classic';
    const key = (o.theme && CHART_THEMES[o.theme]) ? o.theme : defaultKey;
    const base = CHART_THEMES[key];
    const theme = { ...base };
    if (typeof o.accentColor === 'string' && o.accentColor.trim()) {
      const ac = o.accentColor.trim();
      theme.borderOuter = ac;
      theme.borderInner = ac;
      theme.line = ac;
      theme.signColor = ac;
      theme.lagnaColor = ac;
    }
    if (typeof o.bgColor === 'string' && o.bgColor.trim()) {
      const bg = o.bgColor.trim();
      theme.bg = bg;
      theme.innerBg = bg;
      theme.centerBg = bg;
      theme.wheelInnerFill = bg;
      if (!o.pastelBg) theme.houseFills = null;
    }
    return theme;
  }

  function resolveVisualOptions(opts) {
    const o = opts || {};
    const theme = getTheme(o);
    const zoomRaw = Number(o.zoom ?? o.scale);
    const zoom = Number.isFinite(zoomRaw) ? Math.max(0.4, Math.min(2.5, zoomRaw)) : 1;
    const fontFamily = (typeof o.fontFamily === 'string' && o.fontFamily.trim())
      ? o.fontFamily.trim()
      : 'system-ui, -apple-system, "Segoe UI", sans-serif';
    let fontScale = 1;
    if (o.fontSize !== undefined && o.fontSize !== null && o.fontSize !== '') {
      const fsNum = parseFloat(o.fontSize);
      if (Number.isFinite(fsNum) && fsNum > 0) {
        fontScale = fsNum <= 3
          ? Math.max(0.65, Math.min(1.6, fsNum))
          : Math.max(0.65, Math.min(1.6, fsNum / 11));
      }
    }
    let borderStyle = (typeof o.borderStyle === 'string' && o.borderStyle.trim())
      ? o.borderStyle.trim().toLowerCase()
      : ((o.doubleBorder === false || o.doubleBorders === false) ? 'single' : 'double');
    if (!['double', 'single', 'dashed', 'rounded', 'none'].includes(borderStyle)) {
      borderStyle = 'double';
    }
    const zoomStyle = zoom !== 1 ? `transform:scale(${zoom});transform-origin:center top;` : '';
    const svgStyle = `width:100%;height:auto;max-width:100%;display:block;font-family:${esc(fontFamily)};${zoomStyle}`;
    return {
      theme,
      zoom,
      fontFamily,
      fontScale,
      borderStyle,
      showDegrees: o.showDegrees !== false,
      showHouseNumbers: o.showHouseNumbers,
      showRashiNames: o.showRashiNames,
      showRetrograde: o.showRetrograde !== false,
      showCombustion: o.showCombustion !== false,
      showSymbols: Boolean(o.showSymbols || o.useGlyphs),
      svgStyle
    };
  }

  function renderRectBorderSvg(w, h, offsetY, borderStyle, theme) {
    const oy = offsetY || 0;
    const innerW = w - 20;
    const innerH = h - 20;
    if (borderStyle === 'none') {
      return `<rect x="10" y="${10 + oy}" width="${innerW}" height="${innerH}" fill="${theme.bg}" stroke="none"/>`;
    }
    if (borderStyle === 'dashed') {
      return `<rect x="10" y="${10 + oy}" width="${innerW}" height="${innerH}" fill="${theme.bg}" stroke="${theme.borderOuter}" stroke-width="1.8" stroke-dasharray="6,3"/>`;
    }
    if (borderStyle === 'rounded') {
      return `<rect x="4" y="${4 + oy}" width="${w - 8}" height="${h - 8}" fill="${theme.bg}" stroke="${theme.borderOuter}" stroke-width="2" rx="12"/>
        <rect x="10" y="${10 + oy}" width="${innerW}" height="${innerH}" fill="none" stroke="${theme.borderInner}" stroke-width="1.2" rx="8"/>`;
    }
    if (borderStyle === 'single') {
      return `<rect x="10" y="${10 + oy}" width="${innerW}" height="${innerH}" fill="${theme.bg}" stroke="${theme.borderOuter}" stroke-width="1.8"/>`;
    }
    // default: double
    return `<rect x="4" y="${4 + oy}" width="${w - 8}" height="${h - 8}" fill="${theme.bg}" stroke="${theme.borderOuter}" stroke-width="2.2" rx="3"/>
      <rect x="10" y="${10 + oy}" width="${innerW}" height="${innerH}" fill="none" stroke="${theme.borderInner}" stroke-width="1.3"/>`;
  }

  // =========================================================================
  // 2. 17 Vargas (D1..D60 + D150 Ashtottaramsa / Nadiamsha)
  // =========================================================================

  /**
   * Mathematically exact Parashari divisional sign calculation for D1..D60.
   * Reuses SjkVargaStrength.computeParashariVargaSign when available.
   */
  function computeParashariVargaSignFallback(signNum, degreeInSign, vargaCode) {
    const dep = getVargaStrengthDep();
    if (dep && typeof dep.computeParashariVargaSign === 'function') {
      return dep.computeParashariVargaSign(signNum, degreeInSign, vargaCode);
    }
    if (!isValidSign(signNum)) return null;
    const code = String(vargaCode || '').toUpperCase();
    if (code === 'D1') return Number(signNum);
    if (!Number.isFinite(Number(degreeInSign))) return null;

    const s0 = Number(signNum) - 1;
    const isOdd = Number(signNum) % 2 === 1;
    const d = Math.max(0, Math.min(29.999999999, Number(degreeInSign)));
    const modality = s0 % 3; // 0=Movable, 1=Fixed, 2=Dual

    switch (code) {
      case 'D2':
        return isOdd ? (d < 15 ? 5 : 4) : (d < 15 ? 4 : 5);
      case 'D3':
        return ((s0 + Math.floor(d / 10) * 4) % 12) + 1;
      case 'D4':
        return ((s0 + Math.floor(d / 7.5) * 3) % 12) + 1;
      case 'D7': {
        const part = Math.floor((d * 7) / 30);
        const start = isOdd ? s0 : (s0 + 6) % 12;
        return ((start + part) % 12) + 1;
      }
      case 'D9': {
        const part = Math.floor((d * 9) / 30);
        const start = [0, 9, 6, 3][s0 % 4];
        return ((start + part) % 12) + 1;
      }
      case 'D10': {
        const part = Math.floor((d * 10) / 30);
        const start = isOdd ? s0 : (s0 + 8) % 12;
        return ((start + part) % 12) + 1;
      }
      case 'D12':
        return ((s0 + Math.floor((d * 12) / 30)) % 12) + 1;
      case 'D16': {
        const part = Math.floor((d * 16) / 30);
        const start = modality === 0 ? 0 : (modality === 1 ? 4 : 8);
        return ((start + part) % 12) + 1;
      }
      case 'D20': {
        const part = Math.floor((d * 20) / 30);
        const start = modality === 0 ? 0 : (modality === 1 ? 8 : 4);
        return ((start + part) % 12) + 1;
      }
      case 'D24': {
        const part = Math.floor((d * 24) / 30);
        const start = isOdd ? 4 : 3;
        return ((start + part) % 12) + 1;
      }
      case 'D27': {
        const part = Math.floor((d * 27) / 30);
        const start = [0, 3, 6, 9][s0 % 4];
        return ((start + part) % 12) + 1;
      }
      case 'D30':
        if (isOdd) {
          if (d < 5) return 1;
          if (d < 10) return 11;
          if (d < 18) return 9;
          if (d < 25) return 3;
          return 7;
        }
        if (d < 5) return 2;
        if (d < 12) return 6;
        if (d < 20) return 12;
        if (d < 25) return 10;
        return 8;
      case 'D40': {
        const part = Math.floor((d * 40) / 30);
        const start = isOdd ? 0 : 6;
        return ((start + part) % 12) + 1;
      }
      case 'D45': {
        const part = Math.floor((d * 45) / 30);
        const start = modality === 0 ? 0 : (modality === 1 ? 4 : 8);
        return ((start + part) % 12) + 1;
      }
      case 'D60':
        return ((s0 + Math.floor((d * 60) / 30)) % 12) + 1;
      default:
        return null;
    }
  }

  /**
   * Mathematically exact D150 (Nadiamsha / Ashtottaramsa) calculator.
   * Each 30° sign is divided into 150 equal parts of 0.2° (12′ each).
   * Classical Chandra Kala Nadi / Parashara's Light 9.0 modality progression:
   *   - Movable signs (1,4,7,10): forward from same sign
   *   - Fixed signs   (2,5,8,11): reverse from same sign
   *   - Dual signs    (3,6,9,12): forward from 9th sign from it
   * Returns null if signNum or degreeInSign is missing (never fabricates).
   */
  function computeD150Sign(signNum, degreeInSign) {
    if (!isValidSign(signNum)) return null;
    if (degreeInSign === null || degreeInSign === undefined || !Number.isFinite(Number(degreeInSign))) {
      return null;
    }
    const s0 = Number(signNum) - 1;
    const d = Math.max(0, Math.min(29.999999999, Number(degreeInSign)));
    const divisionSpan = 0.2; // 30 / 150 = 0.2 deg = 12 arcmin
    const partIndex = Math.min(149, Math.floor(d / divisionSpan)); // 0..149
    const modality = s0 % 3; // 0=Movable, 1=Fixed, 2=Dual

    let targetSign0;
    if (modality === 0) {
      targetSign0 = (s0 + partIndex) % 12;
    } else if (modality === 1) {
      targetSign0 = ((s0 - partIndex) % 12 + 12) % 12;
    } else {
      targetSign0 = (s0 + 8 + partIndex) % 12;
    }

    return {
      signNum: targetSign0 + 1,
      nadiNumber: partIndex + 1,
      partIndex,
      divisionSpanDeg: divisionSpan,
      degreeInNadi: Math.round((d - partIndex * divisionSpan) * 10000) / 10000
    };
  }

  /**
   * Build structured chart data for any of the 17 Vargas (D1..D60 + D150).
   * Strictly returns `{ available: false, status: 'unavailable', ... }` when
   * required longitude/degree data is missing — NEVER fabricates or falls back to D1.
   */
  function buildVargaChartData(chart, vargaCode) {
    const code = String(vargaCode || 'D1').toUpperCase();
    const def = VARGA_DEFINITIONS[code];
    if (!def) {
      return {
        available: false,
        status: 'unavailable',
        vargaCode: code,
        reason: `Unsupported varga code "${code}". Supported: ${VARGA_LIST_17.join(', ')}.`,
        lagnaSignNum: null,
        planets: {}
      };
    }

    if (!chart || typeof chart !== 'object' || !chart.planets) {
      return {
        available: false,
        status: 'unavailable',
        vargaCode: code,
        nameEn: def.nameEn,
        nameHi: def.nameHi,
        domain: def.domain,
        reason: 'Chart object or planets map is missing.',
        lagnaSignNum: null,
        planets: {}
      };
    }

    // 1. D150 (Nadiamsha / Ashtottaramsa) — strictly requires degreeInSign or longitudeDeg
    if (code === 'D150') {
      const lagnaPos = extractSignAndDegree(chart.lagna);
      if (lagnaPos.signNum === null || lagnaPos.degreeInSign === null) {
        return {
          available: false,
          status: 'unavailable',
          vargaCode: 'D150',
          nameEn: def.nameEn,
          nameHi: def.nameHi,
          domain: def.domain,
          reason: 'D150 (Ashtottaramsa / Nadiamsha) unavailable: Lagna longitudeDeg/degreeInSign is missing (0.2° precision required; never fabricated).',
          lagnaSignNum: null,
          planets: {}
        };
      }

      const d150Lagna = computeD150Sign(lagnaPos.signNum, lagnaPos.degreeInSign);
      const planets = {};
      const missingPlanets = [];

      for (const pCode of PLANET_CODES_9) {
        const p = chart.planets[pCode];
        const pos = extractSignAndDegree(p);
        if (pos.signNum === null || pos.degreeInSign === null) {
          missingPlanets.push(pCode);
          continue;
        }
        const d150P = computeD150Sign(pos.signNum, pos.degreeInSign);
        planets[pCode] = {
          code: pCode,
          signNum: d150P.signNum,
          signEn: SIGN_NAMES_EN[d150P.signNum],
          signHi: SIGN_NAMES_HI[d150P.signNum],
          houseNumber: houseFrom(d150Lagna.signNum, d150P.signNum),
          signDegree: pos.degreeInSign,
          longitudeDeg: pos.longitudeDeg,
          nadiNumber: d150P.nadiNumber,
          retrograde: Boolean(p && p.retrograde),
          combust: Boolean(p && p.combust)
        };
      }

      if (Object.keys(planets).length === 0) {
        return {
          available: false,
          status: 'unavailable',
          vargaCode: 'D150',
          nameEn: def.nameEn,
          nameHi: def.nameHi,
          domain: def.domain,
          reason: 'D150 (Ashtottaramsa / Nadiamsha) unavailable: no planetary longitudeDeg/degreeInSign present (0.2° precision required; never fabricated).',
          lagnaSignNum: null,
          planets: {}
        };
      }

      return {
        available: true,
        status: missingPlanets.length ? 'partial' : 'computed',
        source: 'computed_d150_exact',
        vargaCode: 'D150',
        divisor: 150,
        divisionSpanDeg: 0.2,
        nameEn: def.nameEn,
        nameHi: def.nameHi,
        domain: def.domain,
        lagnaSignNum: d150Lagna.signNum,
        lagnaSignEn: SIGN_NAMES_EN[d150Lagna.signNum],
        lagnaSignHi: SIGN_NAMES_HI[d150Lagna.signNum],
        lagnaDegree: lagnaPos.degreeInSign,
        lagnaLongitudeDeg: lagnaPos.longitudeDeg,
        lagnaNadiNumber: d150Lagna.nadiNumber,
        planets,
        missingPlanets
      };
    }

    // 2. D1..D60: Prefer pre-computed chart.vargas[code] if valid
    const precomputed = chart.vargas && chart.vargas[code];
    if (precomputed && isValidSign(precomputed.lagnaSignNum) && precomputed.planets && Object.keys(precomputed.planets).length > 0) {
      const lagnaSignNum = Number(precomputed.lagnaSignNum);
      const lagnaPos = extractSignAndDegree(chart.lagna);
      const planets = {};
      for (const pCode of PLANET_CODES_9) {
        const vp = precomputed.planets[pCode];
        const natal = chart.planets[pCode];
        if (!vp || !isValidSign(vp.signNum)) continue;
        const sNum = Number(vp.signNum);
        const natalPos = extractSignAndDegree(natal);
        planets[pCode] = {
          code: pCode,
          signNum: sNum,
          signEn: SIGN_NAMES_EN[sNum],
          signHi: SIGN_NAMES_HI[sNum],
          houseNumber: houseFrom(lagnaSignNum, sNum),
          signDegree: natalPos.degreeInSign,
          longitudeDeg: natalPos.longitudeDeg,
          retrograde: Boolean(natal && natal.retrograde),
          combust: Boolean(natal && natal.combust)
        };
      }
      return {
        available: true,
        status: 'from_chart_vargas',
        source: 'chart.vargas',
        vargaCode: code,
        divisor: def.divisor,
        nameEn: def.nameEn,
        nameHi: def.nameHi,
        domain: def.domain,
        lagnaSignNum,
        lagnaSignEn: SIGN_NAMES_EN[lagnaSignNum],
        lagnaSignHi: SIGN_NAMES_HI[lagnaSignNum],
        lagnaDegree: lagnaPos.degreeInSign,
        lagnaLongitudeDeg: lagnaPos.longitudeDeg,
        planets,
        missingPlanets: PLANET_CODES_9.filter(c => !planets[c])
      };
    }

    // 3. Compute D1..D60 via SjkVargaStrength.computeParashariVargaSign / fallback
    const lagnaPos = extractSignAndDegree(chart.lagna);
    const lagnaVargaSign = computeParashariVargaSignFallback(lagnaPos.signNum, lagnaPos.degreeInSign, code);
    if (!isValidSign(lagnaVargaSign)) {
      return {
        available: false,
        status: 'unavailable',
        vargaCode: code,
        nameEn: def.nameEn,
        nameHi: def.nameHi,
        domain: def.domain,
        reason: `${code} (${def.nameEn}) unavailable: Lagna sign/degree missing and chart.vargas.${code} not provided.`,
        lagnaSignNum: null,
        planets: {}
      };
    }

    const planets = {};
    const missingPlanets = [];
    for (const pCode of PLANET_CODES_9) {
      const p = chart.planets[pCode];
      const pos = extractSignAndDegree(p);
      const vSign = computeParashariVargaSignFallback(pos.signNum, pos.degreeInSign, code);
      if (!isValidSign(vSign)) {
        missingPlanets.push(pCode);
        continue;
      }
      planets[pCode] = {
        code: pCode,
        signNum: vSign,
        signEn: SIGN_NAMES_EN[vSign],
        signHi: SIGN_NAMES_HI[vSign],
        houseNumber: houseFrom(lagnaVargaSign, vSign),
        signDegree: pos.degreeInSign,
        longitudeDeg: pos.longitudeDeg,
        retrograde: Boolean(p && p.retrograde),
        combust: Boolean(p && p.combust)
      };
    }

    if (Object.keys(planets).length === 0) {
      return {
        available: false,
        status: 'unavailable',
        vargaCode: code,
        nameEn: def.nameEn,
        nameHi: def.nameHi,
        domain: def.domain,
        reason: `${code} (${def.nameEn}) unavailable: planetary degrees missing.`,
        lagnaSignNum: null,
        planets: {}
      };
    }

    return {
      available: true,
      status: missingPlanets.length ? 'partial' : 'computed',
      source: getVargaStrengthDep() ? 'SjkVargaStrength.computeParashariVargaSign' : 'built_in_parashari',
      vargaCode: code,
      divisor: def.divisor,
      nameEn: def.nameEn,
      nameHi: def.nameHi,
      domain: def.domain,
      lagnaSignNum: lagnaVargaSign,
      lagnaSignEn: SIGN_NAMES_EN[lagnaVargaSign],
      lagnaSignHi: SIGN_NAMES_HI[lagnaVargaSign],
      lagnaDegree: lagnaPos.degreeInSign,
      lagnaLongitudeDeg: lagnaPos.longitudeDeg,
      planets,
      missingPlanets
    };
  }

  // =========================================================================
  // Chart Data Normalization & Rotation Helper
  // =========================================================================

  function normalizeChartInput(chartData, opts) {
    const o = opts || {};
    if (!chartData || typeof chartData !== 'object') {
      return { available: false, reason: 'No chart data provided.' };
    }
    if (chartData.available === false) {
      return {
        available: false,
        vargaCode: chartData.vargaCode || '',
        reason: chartData.reason || 'Chart data unavailable.'
      };
    }

    // If caller passed a raw chart + opts.vargaCode, resolve that varga first
    let src = chartData;
    if (o.vargaCode && chartData.lagna && chartData.planets && !chartData.vargaCode) {
      src = buildVargaChartData(chartData, o.vargaCode);
      if (!src.available) return src;
    }

    // Extract Lagna sign & degree
    let baseLagnaSign = null;
    let baseLagnaDegree = null;
    let baseLagnaLon = null;

    if (isValidSign(src.lagnaSignNum)) {
      baseLagnaSign = Number(src.lagnaSignNum);
      if (Number.isFinite(Number(src.lagnaDegree))) baseLagnaDegree = Number(src.lagnaDegree);
      if (Number.isFinite(Number(src.lagnaLongitudeDeg))) baseLagnaLon = norm360(Number(src.lagnaLongitudeDeg));
    } else if (src.lagna) {
      const lp = extractSignAndDegree(src.lagna);
      baseLagnaSign = lp.signNum;
      baseLagnaDegree = lp.degreeInSign;
      baseLagnaLon = lp.longitudeDeg;
    }

    if (!isValidSign(baseLagnaSign)) {
      return { available: false, reason: 'Valid Lagna sign (1..12) is required to render chart.' };
    }

    // Determine effective Lagna sign after optional rotation (rotateHouse or rotateSign)
    let effectiveLagnaSign = baseLagnaSign;
    let rotated = false;
    let rotationLabel = '';

    if (isValidSign(o.rotateSign)) {
      effectiveLagnaSign = Number(o.rotateSign);
      rotated = effectiveLagnaSign !== baseLagnaSign;
      if (rotated) rotationLabel = `Rotated to ${SIGN_NAMES_EN[effectiveLagnaSign]} (${effectiveLagnaSign})`;
    } else if (Number.isInteger(Number(o.rotateHouse)) && Number(o.rotateHouse) >= 1 && Number(o.rotateHouse) <= 12) {
      const rh = Number(o.rotateHouse);
      effectiveLagnaSign = ((baseLagnaSign - 1 + (rh - 1)) % 12) + 1;
      rotated = rh !== 1;
      if (rotated) rotationLabel = `Rotated to House ${rh} (${SIGN_NAMES_EN[effectiveLagnaSign]})`;
    }

    // Build 12 houses relative to effectiveLagnaSign
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      const sNum = ((effectiveLagnaSign - 1 + (h - 1)) % 12) + 1;
      houses.push({
        house: h,
        signNum: sNum,
        signEn: SIGN_NAMES_EN[sNum],
        signShortEn: SIGN_SHORT_EN[sNum],
        signHi: SIGN_NAMES_HI[sNum],
        glyph: SIGN_GLYPHS[sNum],
        isNativeLagna: sNum === baseLagnaSign,
        planets: []
      });
    }

    const planetList = [];
    const rawPlanets = src.planets || {};
    for (const pCode of PLANET_CODES_9) {
      const p = rawPlanets[pCode];
      if (!p) continue;
      const pos = extractSignAndDegree(p);
      if (!isValidSign(pos.signNum)) continue;
      const hNum = houseFrom(effectiveLagnaSign, pos.signNum);
      const dms = splitDMS(pos.degreeInSign);
      const item = {
        code: pCode,
        signNum: pos.signNum,
        houseNumber: hNum,
        degreeInSign: pos.degreeInSign,
        longitudeDeg: pos.longitudeDeg !== null ? pos.longitudeDeg : ((pos.signNum - 1) * 30 + (pos.degreeInSign ?? 15)),
        dmsShort: dms.short,
        dmsFull: dms.formatted,
        retrograde: Boolean(p.retrograde),
        combust: Boolean(p.combust),
        person: p.person || 'A'
      };
      houses[hNum - 1].planets.push(item);
      planetList.push(item);
    }

    // Optional overlay planets (e.g., Person B in superimposed chart)
    if (Array.isArray(o.overlayPlanets)) {
      for (const op of o.overlayPlanets) {
        if (!op || !isValidSign(op.signNum)) continue;
        const hNum = houseFrom(effectiveLagnaSign, op.signNum);
        const dms = splitDMS(op.degreeInSign);
        const item = {
          code: op.code,
          signNum: Number(op.signNum),
          houseNumber: hNum,
          degreeInSign: op.degreeInSign ?? null,
          longitudeDeg: Number.isFinite(Number(op.longitudeDeg))
            ? norm360(Number(op.longitudeDeg))
            : ((Number(op.signNum) - 1) * 30 + (op.degreeInSign ?? 15)),
          dmsShort: dms.short,
          dmsFull: dms.formatted,
          retrograde: Boolean(op.retrograde),
          combust: Boolean(op.combust),
          person: 'B'
        };
        houses[hNum - 1].planets.push(item);
        planetList.push(item);
      }
    }

    const lagnaDms = splitDMS(baseLagnaDegree);
    const effectiveLagnaLon = baseLagnaLon !== null && !rotated
      ? baseLagnaLon
      : norm360((effectiveLagnaSign - 1) * 30 + (baseLagnaDegree ?? 0));

    return {
      available: true,
      vargaCode: src.vargaCode || o.vargaCode || 'D1',
      vargaNameEn: src.nameEn || (VARGA_DEFINITIONS[src.vargaCode || 'D1']?.nameEn || 'Rashi'),
      vargaNameHi: src.nameHi || (VARGA_DEFINITIONS[src.vargaCode || 'D1']?.nameHi || 'राशि'),
      baseLagnaSign,
      effectiveLagnaSign,
      lagnaHouseInView: houseFrom(effectiveLagnaSign, baseLagnaSign),
      lagnaDegree: baseLagnaDegree,
      lagnaDmsShort: lagnaDms.short,
      lagnaDmsFull: lagnaDms.formatted,
      effectiveLagnaLon,
      rotated,
      rotationLabel,
      houses,
      planets: planetList
    };
  }

  function renderUnavailableSvg(reason, title, opts) {
    const vis = resolveVisualOptions(opts);
    const theme = vis.theme;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" style="${vis.svgStyle}" class="pl9-chart-svg pl9-chart-unavailable" data-pl9-zoom="${vis.zoom}" role="img" aria-label="${esc(title || 'Unavailable Chart')}">
      <rect x="4" y="4" width="392" height="312" rx="8" fill="${theme.bg}" stroke="${theme.borderOuter}" stroke-width="2" stroke-dasharray="6,4"/>
      <text x="200" y="135" fill="${theme.lagnaColor}" font-size="${(14 * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="middle">${esc(title || 'Chart Unavailable')}</text>
      <text x="200" y="165" fill="${theme.mutedText}" font-size="${(11.5 * vis.fontScale).toFixed(1)}" text-anchor="middle">${esc(reason || 'Required astronomical data missing.')}</text>
    </svg>`;
  }

  // =========================================================================
  // 1A. North Indian Diamond Chart (Pure SVG — Zero Center Overlap)
  // =========================================================================

  function renderNorthIndianDiamondSvg(chartData, opts) {
    const o = opts || {};
    const norm = normalizeChartInput(chartData, o);
    const title = o.title || `${norm.vargaCode || 'D1'} ${norm.vargaNameEn || ''}`.trim();
    if (!norm.available) {
      return renderUnavailableSvg(norm.reason, title, o);
    }

    const vis = resolveVisualOptions(o);
    const theme = vis.theme;
    const showDegrees = vis.showDegrees;
    const showLagnaMarker = o.showLagnaMarker !== false;
    const showRashiNames = o.showRashiNames === true;
    const showHouseNumbers = o.showHouseNumbers === true;
    const showHeader = o.showHeader !== false;

    // Coordinate space: 460x380 when top-left header badge is shown (18px top strip),
    // or 460x360 when header is hidden. Zero overlap with any of the 12 houses or sign numbers.
    const yOff = showHeader ? 20 : 0;
    const vbH = 360 + yOff;
    const x0 = 10, y0 = 10 + yOff, x1 = 450, y1 = 350 + yOff;
    const mx = 230, my = 180 + yOff;
    const qx1 = 120, qx3 = 340, qy1 = 95 + yOff, qy3 = 265 + yOff;

    // 12 house polygons (standard North Indian anti-clockwise layout)
    const housePolys = {
      1:  `${mx},${y0} ${qx3},${qy1} ${mx},${my} ${qx1},${qy1}`,
      2:  `${x0},${y0} ${mx},${y0} ${qx1},${qy1}`,
      3:  `${x0},${y0} ${qx1},${qy1} ${x0},${my}`,
      4:  `${x0},${my} ${qx1},${qy1} ${mx},${my} ${qx1},${qy3}`,
      5:  `${x0},${my} ${qx1},${qy3} ${x0},${y1}`,
      6:  `${x0},${y1} ${qx1},${qy3} ${mx},${y1}`,
      7:  `${mx},${my} ${qx3},${qy3} ${mx},${y1} ${qx1},${qy3}`,
      8:  `${mx},${y1} ${qx3},${qy3} ${x1},${y1}`,
      9:  `${x1},${my} ${x1},${y1} ${qx3},${qy3}`,
      10: `${mx},${my} ${qx3},${qy1} ${x1},${my} ${qx3},${qy3}`,
      11: `${x1},${y0} ${x1},${my} ${qx3},${qy1}`,
      12: `${mx},${y0} ${x1},${y0} ${qx3},${qy1}`
    };

    // Rashi number coordinates inside each house (completely clear of center & planets)
    const signCoords = {
      1:  [230, 158 + yOff], 2:  [120, 77 + yOff],  3:  [96, 97 + yOff],   4:  [202, 180 + yOff],
      5:  [96, 263 + yOff],  6:  [120, 283 + yOff], 7:  [230, 202 + yOff], 8:  [340, 283 + yOff],
      9:  [364, 263 + yOff], 10: [258, 180 + yOff], 11: [364, 97 + yOff],  12: [340, 77 + yOff]
    };

    // Subtle optional house-number coordinates (when showHouseNumbers: true)
    const houseNumCoords = {
      1:  [230, 22 + yOff],  2:  [44, 20 + yOff],   3:  [22, 46 + yOff],   4:  [32, 180 + yOff],
      5:  [22, 314 + yOff],  6:  [44, 340 + yOff],  7:  [230, 338 + yOff], 8:  [416, 340 + yOff],
      9:  [438, 314 + yOff], 10: [428, 180 + yOff], 11: [438, 46 + yOff],  12: [416, 20 + yOff]
    };

    // Planet cluster center coordinates inside each house
    const planetCenters = {
      1:  [230, 84 + yOff],  2:  [120, 38 + yOff],  3:  [48, 95 + yOff],   4:  [112, 180 + yOff],
      5:  [48, 265 + yOff],  6:  [120, 322 + yOff], 7:  [230, 276 + yOff], 8:  [340, 322 + yOff],
      9:  [412, 265 + yOff], 10: [348, 180 + yOff], 11: [412, 95 + yOff],  12: [340, 38 + yOff]
    };

    let housePolysSvg = '';
    let signNumbersSvg = '';
    let houseNumsSvg = '';
    let planetsSvg = '';

    for (const h of norm.houses) {
      const fill = (theme.houseFills && theme.houseFills[h.house]) ? theme.houseFills[h.house] : theme.innerBg;
      housePolysSvg += `<polygon class="pl9-svg-house" points="${housePolys[h.house]}" fill="${fill}" stroke="${theme.line}" stroke-width="1.25" data-pl9-house="${h.house}" data-pl9-sign="${h.signNum}" style="cursor:pointer;"/>`;

      const [sx, sy] = signCoords[h.house];
      const signLabel = showRashiNames
        ? `${h.signNum} ${o.lang === 'hi' ? h.signHi : h.signShortEn}`
        : `${h.signNum}`;
      const signFs = ((showRashiNames ? 9.4 : 12) * vis.fontScale).toFixed(1);
      signNumbersSvg += `<text class="pl9-svg-sign" x="${sx}" y="${sy}" fill="${theme.signColor}" font-size="${signFs}" font-weight="700" text-anchor="middle" dominant-baseline="middle" data-pl9-house="${h.house}" data-pl9-sign="${h.signNum}" style="cursor:pointer;">${esc(signLabel)}</text>`;

      if (showHouseNumbers) {
        const [hx, hy] = houseNumCoords[h.house];
        houseNumsSvg += `<text class="pl9-svg-house-num" x="${hx}" y="${hy}" fill="${theme.mutedText}" font-size="${(8.2 * vis.fontScale).toFixed(1)}" font-weight="600" text-anchor="middle" dominant-baseline="middle">H${h.house}</text>`;
      }

      // Compose items for this house (include Lagna marker in native Lagna house)
      const items = [];
      if (showLagnaMarker && h.isNativeLagna) {
        items.push({
          code: 'Asc',
          isLagna: true,
          signNum: h.signNum,
          houseNumber: h.house,
          dmsShort: norm.lagnaDmsShort,
          retrograde: false,
          combust: false,
          person: 'A'
        });
      }
      for (const p of h.planets) items.push(p);
      if (!items.length) continue;

      const [cx, cy] = planetCenters[h.house];
      const isTopBotTri = [2, 6, 8, 12].includes(h.house);
      const isSideTri = [3, 5, 9, 11].includes(h.house);
      const useTwoCol = (isTopBotTri && items.length >= 2) || (!isSideTri && items.length >= 4);
      const cols = useTwoCol ? 2 : 1;
      const rows = Math.ceil(items.length / cols);
      const colGap = showDegrees ? 64 : 42;
      const rowGap = rows >= 4 ? 13.5 : (rows === 3 ? 15.5 : 17.5);
      const baseFs = items.length >= 5 ? 9.5 : (isSideTri && items.length >= 3 ? 9.8 : 11);
      const fontSize = (baseFs * vis.fontScale).toFixed(1);
      const startY = cy - ((rows - 1) * rowGap) / 2;

      items.forEach((it, idx) => {
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const rowCount = Math.min(cols, items.length - r * cols);
        const px = rowCount === 1 ? cx : cx + (c === 0 ? -colGap / 2 : colGap / 2);
        const py = startY + r * rowGap;

        const isPersonB = it.person === 'B';
        const baseColor = isPersonB ? '#0F766E' : (PLANET_META[it.code]?.color || theme.textColor);
        const label = formatPlanetLabel(it.code, o);
        const flags = formatPlanetFlags(it, o);
        const degText = (showDegrees && it.dmsShort) ? ` ${it.dmsShort}` : '';
        const personTag = isPersonB ? '[B] ' : '';
        const textVal = `${personTag}${label}${flags}${degText}`;

        planetsSvg += `<g class="pl9-svg-planet${isPersonB ? ' pl9-person-b' : ''}" data-pl9-planet="${esc(it.code)}" data-pl9-house="${h.house}" data-pl9-sign="${h.signNum}" data-pl9-person="${esc(it.person || 'A')}" style="cursor:pointer;">`;
        if (isPersonB) {
          planetsSvg += `<rect x="${(px - 30).toFixed(1)}" y="${(py - 7).toFixed(1)}" width="60" height="13" rx="3" fill="#CCFBF1" stroke="#0F766E" stroke-width="0.7" opacity="0.9"/>`;
        }
        planetsSvg += `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" fill="${baseColor}" font-size="${fontSize}" font-weight="${it.isLagna ? '800' : '700'}" font-style="${isPersonB ? 'italic' : 'normal'}" text-anchor="middle" dominant-baseline="middle">${esc(textVal)}</text>`;
        planetsSvg += `</g>`;
      });
    }

    const borderSvg = renderRectBorderSvg(460, 360, yOff, vis.borderStyle, theme);

    // Compact top-left badge outside the diamond border (NEVER overlaps houses 1, 4, 7, 10)
    const badgeText = `${title}${norm.rotated ? ' ↻' : ''}`;
    const badgeW = Math.min(240, Math.max(76, Math.round(badgeText.length * 6.6 + 18)));
    const headerBadge = showHeader
      ? `<g class="pl9-chart-badge pl9-chart-badge-topleft" data-pl9-badge="top-left">
           <rect x="6" y="2" width="${badgeW}" height="16" rx="4" fill="${theme.centerBg}" stroke="${theme.borderInner}" stroke-width="0.9"/>
           <text x="${(6 + badgeW / 2).toFixed(1)}" y="10.5" fill="${theme.signColor}" font-size="${(9.8 * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(badgeText)}</text>
         </g>`
      : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 ${vbH}" preserveAspectRatio="xMidYMid meet" style="${vis.svgStyle}" class="pl9-chart-svg pl9-north-indian" data-pl9-style="north" data-pl9-varga="${esc(norm.vargaCode)}" data-pl9-lagna-sign="${norm.effectiveLagnaSign}" data-pl9-zoom="${vis.zoom}" role="img" aria-label="${esc(title)} North Indian Diamond Chart">
      ${headerBadge}
      ${borderSvg}
      ${housePolysSvg}
      <line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${theme.line}" stroke-width="1.25"/>
      <line x1="${x1}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="${theme.line}" stroke-width="1.25"/>
      <polygon points="${mx},${y0} ${x1},${my} ${mx},${y1} ${x0},${my}" fill="none" stroke="${theme.line}" stroke-width="1.35"/>
      ${signNumbersSvg}
      ${houseNumsSvg}
      ${planetsSvg}
    </svg>`;
  }

  // =========================================================================
  // 1B. South Indian Fixed-Sign Square Chart (Pure SVG)
  // =========================================================================

  function renderSouthIndianSquareSvg(chartData, opts) {
    const o = opts || {};
    const norm = normalizeChartInput(chartData, o);
    const title = o.title || `${norm.vargaCode || 'D1'} ${norm.vargaNameEn || ''}`.trim();
    if (!norm.available) {
      return renderUnavailableSvg(norm.reason, title, o);
    }

    const vis = resolveVisualOptions(o);
    const theme = vis.theme;
    const showDegrees = vis.showDegrees;
    const showLagnaMarker = o.showLagnaMarker !== false;
    const showHouseNumbers = o.showHouseNumbers !== false;
    const showRashiNames = o.showRashiNames !== false;

    // Classic South Indian fixed sign grid positions: [col, row] in 4x4 grid
    const signGrid = {
      12: [0, 0], 1: [1, 0], 2: [2, 0], 3: [3, 0],
      11: [0, 1],                       4: [3, 1],
      10: [0, 2],                       5: [3, 2],
      9:  [0, 3], 8: [1, 3], 7: [2, 3], 6: [3, 3]
    };

    const pad = 10;
    const cell = 95; // 4 * 95 = 380 -> 10..390 inside 400x400

    // Map signNum -> house object from norm.houses
    const bySign = {};
    for (const h of norm.houses) bySign[h.signNum] = h;

    let boxesSvg = '';
    let planetsSvg = '';

    for (let sNum = 1; sNum <= 12; sNum++) {
      const [col, row] = signGrid[sNum];
      const bx = pad + col * cell;
      const by = pad + row * cell;
      const h = bySign[sNum];
      const fill = (theme.houseFills && theme.houseFills[h.house]) ? theme.houseFills[h.house] : theme.innerBg;

      boxesSvg += `<rect class="pl9-svg-house" x="${bx}" y="${by}" width="${cell}" height="${cell}" fill="${fill}" stroke="${theme.line}" stroke-width="1.25" data-pl9-house="${h.house}" data-pl9-sign="${sNum}" style="cursor:pointer;"/>`;

      // Sign number (& optional short name) at top-right corner
      const signTag = showRashiNames ? `${sNum} ${o.lang === 'hi' ? SIGN_NAMES_HI[sNum] : SIGN_SHORT_EN[sNum]}` : `${sNum}`;
      boxesSvg += `<text class="pl9-svg-sign" x="${bx + cell - 6}" y="${by + 13}" fill="${theme.signColor}" font-size="${(9.5 * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="end" data-pl9-house="${h.house}" data-pl9-sign="${sNum}" style="cursor:pointer;">${esc(signTag)}</text>`;

      // House number subtle tag at bottom-right
      if (showHouseNumbers) {
        boxesSvg += `<text class="pl9-svg-house-num" x="${bx + cell - 6}" y="${by + cell - 5}" fill="${theme.mutedText}" font-size="${(8.5 * vis.fontScale).toFixed(1)}" text-anchor="end">H${h.house}</text>`;
      }

      // Classic South Indian Ascendant diagonal double-line marker in top-left of Lagna sign box
      if (showLagnaMarker && h.isNativeLagna) {
        boxesSvg += `<g class="pl9-svg-planet pl9-south-asc" data-pl9-planet="Asc" data-pl9-house="${h.house}" data-pl9-sign="${sNum}" style="cursor:pointer;">
          <line x1="${bx}" y1="${by + 24}" x2="${bx + 24}" y2="${by}" stroke="${theme.lagnaColor}" stroke-width="1.5"/>
          <line x1="${bx}" y1="${by + 30}" x2="${bx + 30}" y2="${by}" stroke="${theme.lagnaColor}" stroke-width="1.1"/>
          <text x="${bx + 5}" y="${by + 12}" fill="${theme.lagnaColor}" font-size="${(8.5 * vis.fontScale).toFixed(1)}" font-weight="800">Asc</text>
          ${showDegrees && norm.lagnaDmsShort ? `<text x="${bx + 5}" y="${by + cell - 5}" fill="${theme.lagnaColor}" font-size="${(8.2 * vis.fontScale).toFixed(1)}" font-weight="700">${esc(norm.lagnaDmsShort)}</text>` : ''}
        </g>`;
      }

      // Render planets inside this box
      const items = h.planets || [];
      if (!items.length) continue;

      const startY = by + (h.isNativeLagna ? 34 : 26);
      const maxRows = 4;
      const useTwoCol = items.length > maxRows;
      const lineH = items.length >= 4 ? 13 : 15;
      const fontSize = ((items.length >= 5 ? 8.8 : 10) * vis.fontScale).toFixed(1);

      items.forEach((it, idx) => {
        const isPersonB = it.person === 'B';
        const baseColor = isPersonB ? '#0F766E' : (PLANET_META[it.code]?.color || theme.textColor);
        const label = formatPlanetLabel(it.code, o);
        const flags = formatPlanetFlags(it, o);
        const degText = (showDegrees && it.dmsShort) ? ` ${it.dmsShort}` : '';
        const textVal = `${isPersonB ? '[B] ' : ''}${label}${flags}${degText}`;

        let px, py;
        if (useTwoCol) {
          const colIdx = idx % 2;
          const rowIdx = Math.floor(idx / 2);
          px = bx + (colIdx === 0 ? 6 : cell / 2 + 2);
          py = startY + rowIdx * lineH;
        } else {
          px = bx + 7;
          py = startY + idx * lineH;
        }

        planetsSvg += `<g class="pl9-svg-planet${isPersonB ? ' pl9-person-b' : ''}" data-pl9-planet="${esc(it.code)}" data-pl9-house="${h.house}" data-pl9-sign="${sNum}" data-pl9-person="${esc(it.person || 'A')}" style="cursor:pointer;">
          <text x="${px.toFixed(1)}" y="${py.toFixed(1)}" fill="${baseColor}" font-size="${fontSize}" font-weight="700" font-style="${isPersonB ? 'italic' : 'normal'}">${esc(textVal)}</text>
        </g>`;
      });
    }

    // Center 2x2 info box
    const cx = pad + cell;
    const cy = pad + cell;
    const cSize = cell * 2;
    const centerSvg = `<g class="pl9-south-center">
      <rect x="${cx}" y="${cy}" width="${cSize}" height="${cSize}" fill="${theme.centerBg}" stroke="${theme.line}" stroke-width="1.35"/>
      <text x="${cx + cSize / 2}" y="${cy + 62}" fill="${theme.signColor}" font-size="${(14 * vis.fontScale).toFixed(1)}" font-weight="800" text-anchor="middle">${esc(title)}</text>
      <text x="${cx + cSize / 2}" y="${cy + 84}" fill="${theme.textColor}" font-size="${(11 * vis.fontScale).toFixed(1)}" font-weight="600" text-anchor="middle">Lagna: ${SIGN_NAMES_EN[norm.baseLagnaSign]} (${norm.baseLagnaSign})</text>
      ${norm.lagnaDmsShort ? `<text x="${cx + cSize / 2}" y="${cy + 102}" fill="${theme.mutedText}" font-size="${(10.5 * vis.fontScale).toFixed(1)}" text-anchor="middle">Asc ${esc(norm.lagnaDmsShort)}</text>` : ''}
      ${norm.rotated ? `<text x="${cx + cSize / 2}" y="${cy + 124}" fill="${theme.lagnaColor}" font-size="${(9.5 * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="middle">${esc(norm.rotationLabel)}</text>` : ''}
      ${o.subtitle ? `<text x="${cx + cSize / 2}" y="${cy + 146}" fill="${theme.mutedText}" font-size="${(9.5 * vis.fontScale).toFixed(1)}" text-anchor="middle">${esc(o.subtitle)}</text>` : ''}
    </g>`;

    const borderSvg = renderRectBorderSvg(400, 400, 0, vis.borderStyle, theme);

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" style="${vis.svgStyle}" class="pl9-chart-svg pl9-south-indian" data-pl9-style="south" data-pl9-varga="${esc(norm.vargaCode)}" data-pl9-lagna-sign="${norm.effectiveLagnaSign}" data-pl9-zoom="${vis.zoom}" role="img" aria-label="${esc(title)} South Indian Square Chart">
      ${borderSvg}
      ${boxesSvg}
      ${centerSvg}
      ${planetsSvg}
    </svg>`;
  }

  // =========================================================================
  // 1C. Circular 360° Western Wheel Chart (Pure SVG)
  // =========================================================================

  function polarToXY(cx, cy, r, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function renderWesternWheelSvg(chartData, opts) {
    const o = opts || {};
    const norm = normalizeChartInput(chartData, o);
    const title = o.title || `${norm.vargaCode || 'D1'} ${norm.vargaNameEn || ''}`.trim();
    if (!norm.available) {
      return renderUnavailableSvg(norm.reason, title, o);
    }

    const vis = resolveVisualOptions(o);
    const theme = vis.theme;
    const showDegrees = vis.showDegrees;
    const showHouseNumbers = o.showHouseNumbers !== false;
    const showRashiNames = o.showRashiNames === true;

    const cx = 210, cy = 210;
    const rOuter = 194;
    const rZodiacInner = 160;
    const rPlanetRing = 126;
    const rHouseInner = 92;
    const rCenter = 56;

    // Anchor effective Ascendant at 9 o'clock (180 deg in SVG screen coords)
    // Zodiac increases counter-clockwise: screenAngle = 180 - (lon - ascLon)
    const ascLon = norm.effectiveLagnaLon;
    const lonToScreenDeg = (lon) => norm360(180 - (norm360(lon) - ascLon));

    // 1. Zodiac Ring (12 sectors of 30 deg)
    let zodiacSvg = '';
    for (let sNum = 1; sNum <= 12; sNum++) {
      const startLon = (sNum - 1) * 30;
      const endLon = sNum * 30;
      const midLon = startLon + 15;
      const a1 = lonToScreenDeg(startLon);
      const a2 = lonToScreenDeg(endLon);
      const am = lonToScreenDeg(midLon);

      const [ox1, oy1] = polarToXY(cx, cy, rOuter, a1);
      const [ox2, oy2] = polarToXY(cx, cy, rOuter, a2);
      const [ix1, iy1] = polarToXY(cx, cy, rZodiacInner, a1);
      const [ix2, iy2] = polarToXY(cx, cy, rZodiacInner, a2);

      // Counter-clockwise arc from a1 to a2 (sweep-flag = 0)
      const elem = SIGN_ELEMENTS[sNum];
      const sectorFill = (theme.elementFills && theme.elementFills[elem])
        ? theme.elementFills[elem]
        : (sNum % 2 === 0 ? theme.wheelRingFill : theme.bg);
      const hNum = houseFrom(norm.effectiveLagnaSign, sNum);

      const pathD = `M ${ox1.toFixed(2)} ${oy1.toFixed(2)} A ${rOuter} ${rOuter} 0 0 0 ${ox2.toFixed(2)} ${oy2.toFixed(2)} L ${ix2.toFixed(2)} ${iy2.toFixed(2)} A ${rZodiacInner} ${rZodiacInner} 0 0 1 ${ix1.toFixed(2)} ${iy1.toFixed(2)} Z`;
      zodiacSvg += `<path class="pl9-svg-sign" d="${pathD}" fill="${sectorFill}" stroke="${theme.line}" stroke-width="0.95" data-pl9-sign="${sNum}" data-pl9-house="${hNum}" style="cursor:pointer;"/>`;

      const [lx, ly] = polarToXY(cx, cy, (rOuter + rZodiacInner) / 2, am);
      const zLabel = showRashiNames ? `${SIGN_GLYPHS[sNum]} ${SIGN_SHORT_EN[sNum]}` : `${SIGN_GLYPHS[sNum]} ${sNum}`;
      zodiacSvg += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" fill="${theme.signColor}" font-size="${((showRashiNames ? 9.8 : 11.5) * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="middle" dominant-baseline="middle" data-pl9-sign="${sNum}" data-pl9-house="${hNum}" style="cursor:pointer;">${esc(zLabel)}</text>`;
    }

    // 2. Degree Ticks along inner zodiac boundary (every 5 deg)
    let ticksSvg = '';
    for (let deg = 0; deg < 360; deg += 5) {
      const sa = lonToScreenDeg(deg);
      const isMajor = deg % 30 === 0;
      const isTen = deg % 10 === 0;
      const len = isMajor ? 8 : (isTen ? 5 : 3);
      const [tx1, ty1] = polarToXY(cx, cy, rZodiacInner, sa);
      const [tx2, ty2] = polarToXY(cx, cy, rZodiacInner - len, sa);
      ticksSvg += `<line x1="${tx1.toFixed(1)}" y1="${ty1.toFixed(1)}" x2="${tx2.toFixed(1)}" y2="${ty2.toFixed(1)}" stroke="${theme.line}" stroke-width="${isMajor ? 1.1 : 0.55}" opacity="0.7"/>`;
    }

    // 3. 12 House Spokes & House Numbers
    let housesSvg = '';
    for (const h of norm.houses) {
      const cuspLon = norm360(ascLon + (h.house - 1) * 30);
      const midLon = norm360(cuspLon + 15);
      const sa = lonToScreenDeg(cuspLon);
      const sm = lonToScreenDeg(midLon);

      const isAngle = [1, 4, 7, 10].includes(h.house);
      const [hx1, hy1] = polarToXY(cx, cy, rZodiacInner, sa);
      const [hx2, hy2] = polarToXY(cx, cy, rCenter, sa);
      housesSvg += `<line class="pl9-svg-house" x1="${hx1.toFixed(1)}" y1="${hy1.toFixed(1)}" x2="${hx2.toFixed(1)}" y2="${hy2.toFixed(1)}" stroke="${isAngle ? theme.lagnaColor : theme.line}" stroke-width="${isAngle ? 1.6 : 0.85}" stroke-dasharray="${isAngle ? 'none' : '2,2'}" data-pl9-house="${h.house}" data-pl9-sign="${h.signNum}"/>`;

      if (showHouseNumbers) {
        const [nx, ny] = polarToXY(cx, cy, (rHouseInner + rCenter) / 2, sm);
        housesSvg += `<text class="pl9-svg-house pl9-svg-house-num" x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" fill="${theme.mutedText}" font-size="${(9.5 * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="middle" dominant-baseline="middle" data-pl9-house="${h.house}" data-pl9-sign="${h.signNum}" style="cursor:pointer;">${h.house}</text>`;
      }
    }

    // Cardinal Axis Labels (ASC, DSC)
    const [ascX, ascY] = polarToXY(cx, cy, rZodiacInner - 14, 180);
    const [dscX, dscY] = polarToXY(cx, cy, rZodiacInner - 14, 0);
    const axisSvg = `<g class="pl9-svg-planet" data-pl9-planet="Asc" data-pl9-house="${norm.lagnaHouseInView}" data-pl9-sign="${norm.baseLagnaSign}" style="cursor:pointer;">
      <text x="${(ascX + 10).toFixed(1)}" y="${(ascY - 7).toFixed(1)}" fill="${theme.lagnaColor}" font-size="${(9 * vis.fontScale).toFixed(1)}" font-weight="800">ASC</text>
      <text x="${(dscX - 24).toFixed(1)}" y="${(dscY - 7).toFixed(1)}" fill="${theme.mutedText}" font-size="${(8.5 * vis.fontScale).toFixed(1)}" font-weight="700">DSC</text>
    </g>`;

    // 4. Planetary Positions with angular anti-collision spreading
    const sortedPlanets = [...norm.planets].sort((a, b) => a.longitudeDeg - b.longitudeDeg);
    const placed = [];
    const minSep = 11.5; // minimum angular separation in degrees for readability
    for (const p of sortedPlanets) {
      let dispLon = p.longitudeDeg;
      if (placed.length > 0) {
        const prev = placed[placed.length - 1];
        let diff = norm360(dispLon - prev.dispLon);
        if (diff > 180) diff -= 360;
        if (Math.abs(diff) < minSep) {
          dispLon = norm360(prev.dispLon + minSep);
        }
      }
      placed.push({ ...p, dispLon });
    }

    let planetsSvg = '';
    for (const p of placed) {
      const trueAngle = lonToScreenDeg(p.longitudeDeg);
      const dispAngle = lonToScreenDeg(p.dispLon);
      const isPersonB = p.person === 'B';
      const baseColor = isPersonB ? '#0F766E' : (PLANET_META[p.code]?.color || theme.textColor);
      const rPos = isPersonB ? (rPlanetRing - 20) : rPlanetRing;

      const [dotX, dotY] = polarToXY(cx, cy, rZodiacInner - 3, trueAngle);
      const [px, py] = polarToXY(cx, cy, rPos, dispAngle);
      const label = formatPlanetLabel(p.code, o);
      const flags = formatPlanetFlags(p, o);
      const degText = (showDegrees && p.degreeInSign !== null) ? `${Math.floor(p.degreeInSign)}°` : '';

      planetsSvg += `<g class="pl9-svg-planet${isPersonB ? ' pl9-person-b' : ''}" data-pl9-planet="${esc(p.code)}" data-pl9-house="${p.houseNumber}" data-pl9-sign="${p.signNum}" data-pl9-person="${esc(p.person || 'A')}" style="cursor:pointer;">
        <circle cx="${dotX.toFixed(1)}" cy="${dotY.toFixed(1)}" r="2.5" fill="${baseColor}"/>
        <line x1="${dotX.toFixed(1)}" y1="${dotY.toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="${baseColor}" stroke-width="0.65" opacity="0.55"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${isPersonB ? 11 : 12}" fill="${isPersonB ? '#CCFBF1' : theme.innerBg}" stroke="${baseColor}" stroke-width="1"/>
        <text x="${px.toFixed(1)}" y="${(py - 1).toFixed(1)}" fill="${baseColor}" font-size="${(9.5 * vis.fontScale).toFixed(1)}" font-weight="800" text-anchor="middle" dominant-baseline="middle">${esc(label)}${esc(flags)}</text>
        ${degText ? `<text x="${px.toFixed(1)}" y="${(py + 7.5).toFixed(1)}" fill="${theme.mutedText}" font-size="${(6.8 * vis.fontScale).toFixed(1)}" text-anchor="middle">${esc(degText)}</text>` : ''}
      </g>`;
    }

    let outerBorders;
    if (vis.borderStyle === 'none') {
      outerBorders = `<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="${theme.bg}" stroke="none"/>`;
    } else if (vis.borderStyle === 'dashed') {
      outerBorders = `<circle cx="${cx}" cy="${cy}" r="${rOuter + 4}" fill="${theme.bg}" stroke="${theme.borderOuter}" stroke-width="1.8" stroke-dasharray="6,3"/>`;
    } else if (vis.borderStyle === 'single') {
      outerBorders = `<circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="${theme.bg}" stroke="${theme.borderOuter}" stroke-width="1.8"/>`;
    } else {
      outerBorders = `<circle cx="${cx}" cy="${cy}" r="${rOuter + 5}" fill="${theme.bg}" stroke="${theme.borderOuter}" stroke-width="2.2"/>
         <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="none" stroke="${theme.borderInner}" stroke-width="1.2"/>`;
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420" preserveAspectRatio="xMidYMid meet" style="${vis.svgStyle}" class="pl9-chart-svg pl9-western-wheel" data-pl9-style="western" data-pl9-varga="${esc(norm.vargaCode)}" data-pl9-lagna-sign="${norm.effectiveLagnaSign}" data-pl9-zoom="${vis.zoom}" role="img" aria-label="${esc(title)} Western 360° Wheel Chart">
      ${outerBorders}
      ${zodiacSvg}
      <circle cx="${cx}" cy="${cy}" r="${rZodiacInner}" fill="${theme.wheelInnerFill}" stroke="${theme.line}" stroke-width="1.2"/>
      ${ticksSvg}
      <circle cx="${cx}" cy="${cy}" r="${rHouseInner}" fill="none" stroke="${theme.line}" stroke-width="0.7" opacity="0.55"/>
      ${housesSvg}
      <circle cx="${cx}" cy="${cy}" r="${rCenter}" fill="${theme.centerBg}" stroke="${theme.borderInner}" stroke-width="1.2"/>
      <text x="${cx}" y="${cy - 8}" fill="${theme.signColor}" font-size="${(11.5 * vis.fontScale).toFixed(1)}" font-weight="800" text-anchor="middle">${esc(title)}</text>
      <text x="${cx}" y="${cy + 8}" fill="${theme.textColor}" font-size="${(9.5 * vis.fontScale).toFixed(1)}" font-weight="600" text-anchor="middle">${SIGN_SHORT_EN[norm.effectiveLagnaSign]} ${esc(norm.lagnaDmsShort || '')}</text>
      ${norm.rotated ? `<text x="${cx}" y="${cy + 22}" fill="${theme.lagnaColor}" font-size="${(8 * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="middle">Rotated</text>` : ''}
      ${axisSvg}
      ${planetsSvg}
    </svg>`;
  }

  // Unified dispatcher
  function renderChartSvg(chartData, opts) {
    const style = String((opts && opts.style) || 'north').toLowerCase();
    if (style === 'south' || style === 'south_indian') return renderSouthIndianSquareSvg(chartData, opts);
    if (style === 'western' || style === 'wheel') return renderWesternWheelSvg(chartData, opts);
    return renderNorthIndianDiamondSvg(chartData, opts);
  }

  // =========================================================================
  // 3. 6 Alternate Lagnas (Surya, Chandra, AL, Indu, HL, GL)
  // =========================================================================

  function parseTimeToMinutes(timeStr) {
    if (!timeStr || typeof timeStr !== 'string') return null;
    const m = /(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?/i.exec(timeStr.trim());
    if (!m) return null;
    let hh = Number(m[1]);
    const mm = Number(m[2]);
    const ss = Number(m[3] || 0);
    const ampm = m[4] ? m[4].toUpperCase() : null;
    if (ampm === 'PM' && hh < 12) hh += 12;
    if (ampm === 'AM' && hh === 12) hh = 0;
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
    return hh * 60 + mm + ss / 60;
  }

  function buildRotatedChartSnapshot(chart, lagnaSignNum, lagnaDegree, label) {
    if (!isValidSign(lagnaSignNum) || !chart || !chart.planets) return null;
    const planets = {};
    for (const pCode of PLANET_CODES_9) {
      const p = chart.planets[pCode];
      const pos = extractSignAndDegree(p);
      if (!isValidSign(pos.signNum)) continue;
      planets[pCode] = {
        code: pCode,
        signNum: pos.signNum,
        signEn: SIGN_NAMES_EN[pos.signNum],
        signHi: SIGN_NAMES_HI[pos.signNum],
        houseNumber: houseFrom(lagnaSignNum, pos.signNum),
        signDegree: pos.degreeInSign,
        longitudeDeg: pos.longitudeDeg,
        retrograde: Boolean(p && p.retrograde),
        combust: Boolean(p && p.combust)
      };
    }
    return {
      available: true,
      vargaCode: label,
      nameEn: label,
      lagnaSignNum,
      lagnaSignEn: SIGN_NAMES_EN[lagnaSignNum],
      lagnaSignHi: SIGN_NAMES_HI[lagnaSignNum],
      lagnaDegree: Number.isFinite(Number(lagnaDegree)) ? Number(lagnaDegree) : null,
      lagnaLongitudeDeg: Number.isFinite(Number(lagnaDegree)) ? norm360((lagnaSignNum - 1) * 30 + Number(lagnaDegree)) : null,
      planets
    };
  }

  /**
   * Compute all 6 Alternate Lagnas:
   *  - Surya Lagna
   *  - Chandra Lagna
   *  - Arudha Lagna (AL)
   *  - Indu Lagna
   *  - Hora Lagna (HL)
   *  - Ghatika Lagna (GL)
   */
  function computeAlternateLagnas(chart) {
    const emptyEntry = (code, nameEn, nameHi, reason) => ({
      code,
      nameEn,
      nameHi,
      available: false,
      signNum: null,
      signEn: '—',
      signHi: '—',
      degreeInSign: null,
      longitudeDeg: null,
      dms: '—',
      isApproximate: false,
      note: reason,
      chartData: null
    });

    if (!chart || !chart.planets) {
      return {
        suryaLagna:   emptyEntry('SL', 'Surya Lagna',   'सूर्य लग्न',   'Chart data missing.'),
        chandraLagna: emptyEntry('CL', 'Chandra Lagna', 'चन्द्र लग्न',  'Chart data missing.'),
        arudhaLagna:  emptyEntry('AL', 'Arudha Lagna',  'आरूढ़ लग्न',   'Chart data missing.'),
        induLagna:    emptyEntry('IL', 'Indu Lagna',    'इन्दु लग्न',   'Chart data missing.'),
        horaLagna:    emptyEntry('HL', 'Hora Lagna',    'होरा लग्न',    'Chart data missing.'),
        ghatikaLagna: emptyEntry('GL', 'Ghatika Lagna', 'घटिका लग्न',   'Chart data missing.')
      };
    }

    const lagnaPos = extractSignAndDegree(chart.lagna);
    const sunPos = extractSignAndDegree(chart.planets.Su);
    const moonPos = extractSignAndDegree(chart.planets.Mo);

    // 1. Surya Lagna
    const suryaLagna = isValidSign(sunPos.signNum)
      ? {
          code: 'SL',
          nameEn: 'Surya Lagna',
          nameHi: 'सूर्य लग्न',
          available: true,
          signNum: sunPos.signNum,
          signEn: SIGN_NAMES_EN[sunPos.signNum],
          signHi: SIGN_NAMES_HI[sunPos.signNum],
          degreeInSign: sunPos.degreeInSign,
          longitudeDeg: sunPos.longitudeDeg,
          dms: splitDMS(sunPos.degreeInSign).formatted,
          isApproximate: false,
          note: 'Anchored to natal Sun sign.',
          chartData: buildRotatedChartSnapshot(chart, sunPos.signNum, sunPos.degreeInSign, 'Surya Lagna')
        }
      : emptyEntry('SL', 'Surya Lagna', 'सूर्य लग्न', 'Sun position missing.');

    // 2. Chandra Lagna
    const chandraLagna = isValidSign(moonPos.signNum)
      ? {
          code: 'CL',
          nameEn: 'Chandra Lagna',
          nameHi: 'चन्द्र लग्न',
          available: true,
          signNum: moonPos.signNum,
          signEn: SIGN_NAMES_EN[moonPos.signNum],
          signHi: SIGN_NAMES_HI[moonPos.signNum],
          degreeInSign: moonPos.degreeInSign,
          longitudeDeg: moonPos.longitudeDeg,
          dms: splitDMS(moonPos.degreeInSign).formatted,
          isApproximate: false,
          note: 'Anchored to natal Moon sign.',
          chartData: buildRotatedChartSnapshot(chart, moonPos.signNum, moonPos.degreeInSign, 'Chandra Lagna')
        }
      : emptyEntry('CL', 'Chandra Lagna', 'चन्द्र लग्न', 'Moon position missing.');

    // 3. Arudha Lagna (AL) — BPHS Ch. 29 with 1st/7th exception
    let arudhaLagna;
    if (isValidSign(lagnaPos.signNum)) {
      const lagnaLord = SIGN_LORDS[lagnaPos.signNum];
      const lordPos = extractSignAndDegree(chart.planets[lagnaLord]);
      if (isValidSign(lordPos.signNum)) {
        const steps = (lordPos.signNum - lagnaPos.signNum + 12) % 12;
        let alSign = ((lordPos.signNum - 1 + steps) % 12) + 1;
        let exceptionApplied = false;
        const seventhFromLagna = ((lagnaPos.signNum - 1 + 6) % 12) + 1;
        if (alSign === lagnaPos.signNum || alSign === seventhFromLagna) {
          alSign = ((alSign - 1 + 9) % 12) + 1; // 10th from computed AL (BPHS exception)
          exceptionApplied = true;
        }
        arudhaLagna = {
          code: 'AL',
          nameEn: 'Arudha Lagna',
          nameHi: 'आरूढ़ लग्न',
          available: true,
          signNum: alSign,
          signEn: SIGN_NAMES_EN[alSign],
          signHi: SIGN_NAMES_HI[alSign],
          degreeInSign: null,
          longitudeDeg: (alSign - 1) * 30,
          dms: '—',
          lagnaLord,
          lagnaLordSignNum: lordPos.signNum,
          exceptionApplied,
          isApproximate: false,
          note: exceptionApplied
            ? `Lagna lord ${lagnaLord} in H${steps + 1}; BPHS 1st/7th exception applied (+10th sign).`
            : `Lagna lord ${lagnaLord} in H${steps + 1}; counted ${steps + 1} signs from lord.`,
          chartData: buildRotatedChartSnapshot(chart, alSign, null, 'Arudha Lagna (AL)')
        };
      } else {
        arudhaLagna = emptyEntry('AL', 'Arudha Lagna', 'आरूढ़ लग्न', `Lagna lord (${lagnaLord}) sign missing.`);
      }
    } else {
      arudhaLagna = emptyEntry('AL', 'Arudha Lagna', 'आरूढ़ लग्न', 'Lagna sign missing.');
    }

    // 4. Indu Lagna (Uttara Kalamrita)
    let induLagna;
    if (isValidSign(lagnaPos.signNum) && isValidSign(moonPos.signNum)) {
      const sign9Lagna = ((lagnaPos.signNum - 1 + 8) % 12) + 1;
      const sign9Moon = ((moonPos.signNum - 1 + 8) % 12) + 1;
      const lord9Lagna = SIGN_LORDS[sign9Lagna];
      const lord9Moon = SIGN_LORDS[sign9Moon];
      const totalKala = (INDU_KALA[lord9Lagna] || 0) + (INDU_KALA[lord9Moon] || 0);
      const remainder = totalKala % 12 === 0 ? 12 : (totalKala % 12);
      const induSign = ((moonPos.signNum - 1 + (remainder - 1)) % 12) + 1;
      induLagna = {
        code: 'IL',
        nameEn: 'Indu Lagna',
        nameHi: 'इन्दु लग्न',
        available: true,
        signNum: induSign,
        signEn: SIGN_NAMES_EN[induSign],
        signHi: SIGN_NAMES_HI[induSign],
        degreeInSign: null,
        longitudeDeg: (induSign - 1) * 30,
        dms: '—',
        lord9Lagna,
        lord9Moon,
        totalKala,
        remainder,
        isApproximate: false,
        note: `9th from Lagna (${lord9Lagna}=${INDU_KALA[lord9Lagna]}) + 9th from Moon (${lord9Moon}=${INDU_KALA[lord9Moon]}) = ${totalKala}; rem ${remainder} from Moon.`,
        chartData: buildRotatedChartSnapshot(chart, induSign, null, 'Indu Lagna')
      };
    } else {
      induLagna = emptyEntry('IL', 'Indu Lagna', 'इन्दु लग्न', 'Lagna and Moon signs are required.');
    }

    // 5 & 6. Hora Lagna (HL) & Ghatika Lagna (GL) — BPHS Ch. 5
    const rawBirthTime = chart.meta?.birthTime || chart.birthTime || null;
    const rawSunrise = chart.panchang?.sunrise || chart.meta?.sunrise || chart.meta?.sunriseTime || chart.sunrise || null;
    const birthMin = parseTimeToMinutes(rawBirthTime);
    const sunriseMinParsed = parseTimeToMinutes(rawSunrise);

    let horaLagna;
    let ghatikaLagna;

    if (sunPos.longitudeDeg !== null && birthMin !== null) {
      const hasExactSunrise = sunriseMinParsed !== null;
      const effectiveSunriseMin = hasExactSunrise ? sunriseMinParsed : 360; // 06:00 local fallback
      let elapsedMin = birthMin - effectiveSunriseMin;
      if (elapsedMin < 0) elapsedMin += 1440; // Birth before sunrise belongs to previous Vedic day

      const approxNote = hasExactSunrise
        ? `Computed from sunrise (${rawSunrise}) to birth (${rawBirthTime}): ${elapsedMin.toFixed(1)} min elapsed.`
        : `Sunrise time absent in chart; approximated using 06:00 local sunrise (${elapsedMin.toFixed(1)} min elapsed from 06:00 to ${rawBirthTime}).`;

      // Hora Lagna: 1 sign (30°) per hour = 0.5°/min from sunrise Sun longitude
      const hlLon = norm360(sunPos.longitudeDeg + elapsedMin * 0.5);
      const hlSign = Math.floor(hlLon / 30) + 1;
      const hlDeg = hlLon - (hlSign - 1) * 30;
      horaLagna = {
        code: 'HL',
        nameEn: 'Hora Lagna',
        nameHi: 'होरा लग्न',
        available: true,
        signNum: hlSign,
        signEn: SIGN_NAMES_EN[hlSign],
        signHi: SIGN_NAMES_HI[hlSign],
        degreeInSign: Math.round(hlDeg * 1000) / 1000,
        longitudeDeg: Math.round(hlLon * 1000) / 1000,
        dms: splitDMS(hlDeg).formatted,
        elapsedMinutes: Math.round(elapsedMin * 10) / 10,
        sunriseUsed: hasExactSunrise ? rawSunrise : '06:00 (approx)',
        isApproximate: !hasExactSunrise,
        note: approxNote,
        chartData: buildRotatedChartSnapshot(chart, hlSign, hlDeg, 'Hora Lagna (HL)')
      };

      // Ghatika Lagna: 1 sign (30°) per Ghati (24 min) = 1.25°/min from sunrise Sun longitude
      const glLon = norm360(sunPos.longitudeDeg + elapsedMin * 1.25);
      const glSign = Math.floor(glLon / 30) + 1;
      const glDeg = glLon - (glSign - 1) * 30;
      ghatikaLagna = {
        code: 'GL',
        nameEn: 'Ghatika Lagna',
        nameHi: 'घटिका लग्न',
        available: true,
        signNum: glSign,
        signEn: SIGN_NAMES_EN[glSign],
        signHi: SIGN_NAMES_HI[glSign],
        degreeInSign: Math.round(glDeg * 1000) / 1000,
        longitudeDeg: Math.round(glLon * 1000) / 1000,
        dms: splitDMS(glDeg).formatted,
        elapsedMinutes: Math.round(elapsedMin * 10) / 10,
        sunriseUsed: hasExactSunrise ? rawSunrise : '06:00 (approx)',
        isApproximate: !hasExactSunrise,
        note: approxNote,
        chartData: buildRotatedChartSnapshot(chart, glSign, glDeg, 'Ghatika Lagna (GL)')
      };
    } else {
      const why = sunPos.longitudeDeg === null
        ? 'Sun longitude is required for Hora & Ghatika Lagna.'
        : 'Birth time (meta.birthTime) is required for Hora & Ghatika Lagna.';
      horaLagna = emptyEntry('HL', 'Hora Lagna', 'होरा लग्न', why);
      ghatikaLagna = emptyEntry('GL', 'Ghatika Lagna', 'घटिका लग्न', why);
    }

    return {
      suryaLagna,
      chandraLagna,
      arudhaLagna,
      induLagna,
      horaLagna,
      ghatikaLagna,
      list: [suryaLagna, chandraLagna, arudhaLagna, induLagna, horaLagna, ghatikaLagna]
    };
  }

  // =========================================================================
  // 4. Composite & Two-Person Chart Renderer
  // =========================================================================

  function renderDualPersonChartsHtml(chartA, chartB, opts) {
    const o = opts || {};
    const style = o.style || 'north';
    const theme = o.theme || 'classic';
    const nameA = o.nameA || chartA?.meta?.name || 'Person A';
    const nameB = o.nameB || chartB?.meta?.name || 'Person B';
    const zoom = Number.isFinite(Number(o.zoom)) ? Number(o.zoom) : 0.88;

    const d1A = buildVargaChartData(chartA, 'D1');
    const d1B = buildVargaChartData(chartB, 'D1');
    const d9A = buildVargaChartData(chartA, 'D9');
    const d9B = buildVargaChartData(chartB, 'D9');

    // Build Person B overlay planets list for superimposed chart
    const overlayPlanets = [];
    if (d1B.available && d1B.planets) {
      for (const pCode of PLANET_CODES_9) {
        const p = d1B.planets[pCode];
        if (!p) continue;
        overlayPlanets.push({
          code: pCode,
          signNum: p.signNum,
          degreeInSign: p.signDegree,
          longitudeDeg: p.longitudeDeg,
          retrograde: p.retrograde,
          combust: p.combust,
          person: 'B'
        });
      }
    }

    const svgOptsBase = {
      style,
      theme,
      zoom,
      doubleBorder: o.doubleBorder !== false,
      showDegrees: o.showDegrees !== false,
      useGlyphs: Boolean(o.useGlyphs),
      lang: o.lang || 'en'
    };

    const svgD1A = renderChartSvg(d1A, { ...svgOptsBase, title: `${nameA} — D1 Rashi` });
    const svgD1B = renderChartSvg(d1B, { ...svgOptsBase, title: `${nameB} — D1 Rashi` });
    const svgD9A = renderChartSvg(d9A, { ...svgOptsBase, title: `${nameA} — D9 Navamsha` });
    const svgD9B = renderChartSvg(d9B, { ...svgOptsBase, title: `${nameB} — D9 Navamsha` });
    const svgSuperimposed = renderChartSvg(d1A, {
      ...svgOptsBase,
      zoom: Number.isFinite(Number(o.superimposedZoom)) ? Number(o.superimposedZoom) : 1.0,
      title: `Superimposed: ${nameA} + [B] ${nameB}`,
      overlayPlanets
    });

    // Quick synastry highlights
    let synastryBadges = '';
    if (d1A.available && d1B.available) {
      const ascRel = houseFrom(d1A.lagnaSignNum, d1B.lagnaSignNum);
      const moA = d1A.planets.Mo?.signNum;
      const moB = d1B.planets.Mo?.signNum;
      const moRel = (isValidSign(moA) && isValidSign(moB)) ? `${houseFrom(moA, moB)}/${houseFrom(moB, moA)}` : '—';
      synastryBadges = `<div class="pl9-dual-summary" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;font-size:12px;">
        <span style="padding:3px 8px;border-radius:999px;background:#FEF3C7;color:#78350F;border:1px solid #F59E0B;"><strong>Person A:</strong> ${esc(nameA)} (${SIGN_NAMES_EN[d1A.lagnaSignNum]} Lagna)</span>
        <span style="padding:3px 8px;border-radius:999px;background:#CCFBF1;color:#115E59;border:1px solid #0D9488;"><strong>Person B [B]:</strong> ${esc(nameB)} (${SIGN_NAMES_EN[d1B.lagnaSignNum]} Lagna)</span>
        <span style="padding:3px 8px;border-radius:999px;background:#F3E8FF;color:#5B21B6;border:1px solid #A78BFA;"><strong>Lagna Axis:</strong> 1/${ascRel}</span>
        <span style="padding:3px 8px;border-radius:999px;background:#E0F2FE;color:#075985;border:1px solid #38BDF8;"><strong>Moon Axis (Bhakoot):</strong> ${moRel}</span>
      </div>`;
    }

    return `<div class="pl9-dual-charts-root" data-pl9-component="dual-person-charts" style="font-family:system-ui,-apple-system,sans-serif;color:#1C1917;">
      ${synastryBadges}
      <div class="pl9-dual-grid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:14px;">
        <div class="pl9-dual-card" style="padding:8px;border:1px solid #E2D5BE;border-radius:8px;background:#FFFDF8;text-align:center;">
          <div style="font-size:12px;font-weight:700;color:#7C2D12;margin-bottom:6px;">${esc(nameA)} — D1 Rashi</div>
          ${svgD1A}
        </div>
        <div class="pl9-dual-card" style="padding:8px;border:1px solid #99F6E4;border-radius:8px;background:#F0FDFA;text-align:center;">
          <div style="font-size:12px;font-weight:700;color:#0F766E;margin-bottom:6px;">${esc(nameB)} — D1 Rashi</div>
          ${svgD1B}
        </div>
        <div class="pl9-dual-card" style="padding:8px;border:1px solid #E2D5BE;border-radius:8px;background:#FFFDF8;text-align:center;">
          <div style="font-size:12px;font-weight:700;color:#7C2D12;margin-bottom:6px;">${esc(nameA)} — D9 Navamsha</div>
          ${svgD9A}
        </div>
        <div class="pl9-dual-card" style="padding:8px;border:1px solid #99F6E4;border-radius:8px;background:#F0FDFA;text-align:center;">
          <div style="font-size:12px;font-weight:700;color:#0F766E;margin-bottom:6px;">${esc(nameB)} — D9 Navamsha</div>
          ${svgD9B}
        </div>
      </div>
      <div class="pl9-superimposed-card" style="padding:10px;border:1.5px solid #0D9488;border-radius:8px;background:#FFFDF9;text-align:center;">
        <div style="font-size:12.5px;font-weight:700;color:#115E59;margin-bottom:4px;">Superimposed Synastry Chart (${esc(nameA)} Base + <span style="color:#0F766E;font-style:italic;">[B] ${esc(nameB)}</span> Overlay)</div>
        <div style="font-size:11px;color:#57534E;margin-bottom:8px;">Person A planets in standard colors; Person B planets highlighted in teal italics with <code>[B]</code> pill.</div>
        ${svgSuperimposed}
      </div>
    </div>`;
  }

  // =========================================================================
  // Strength, Dignity, Chara Karaka, Functional Nature & Dasha Helpers
  // =========================================================================

  function computeCharaKarakasMap(chart) {
    if (chart && chart.charaKarakas && typeof chart.charaKarakas === 'object' && Object.keys(chart.charaKarakas).length >= 7) {
      return chart.charaKarakas;
    }
    const map = {};
    if (!chart || !chart.planets) return map;
    const entries = [];
    for (const c of PLANET_CODES_7) {
      const p = chart.planets[c];
      if (p && p.charaKaraka) {
        map[c] = p.charaKaraka;
        continue;
      }
      const pos = extractSignAndDegree(p);
      if (pos.degreeInSign !== null) {
        entries.push({ code: c, deg: pos.degreeInSign });
      }
    }
    if (Object.keys(map).length >= 7) return map;
    if (entries.length === 7) {
      entries.sort((a, b) => b.deg - a.deg);
      entries.forEach((e, idx) => {
        const meta = CHARA_KARAKA_META[idx];
        map[e.code] = { code: meta.code, en: meta.en, hi: meta.hi };
      });
    }
    return map;
  }

  function evaluateFallbackDignity(code, signNum, degInSign, d1Signs) {
    const rule = DIGNITY_RULES[code];
    if (!rule || !isValidSign(signNum)) return { code: 'neutral', ...DIGNITY_LABELS.neutral };
    if (signNum === rule.ex) return { code: 'exalted', ...DIGNITY_LABELS.exalted };
    if (signNum === rule.deb) return { code: 'debilitated', ...DIGNITY_LABELS.debilitated };
    if (rule.mt && signNum === rule.mt[0] && degInSign !== null && degInSign >= rule.mt[1] && degInSign <= rule.mt[2]) {
      return { code: 'mooltrikona', ...DIGNITY_LABELS.mooltrikona };
    }
    if (rule.own && rule.own.includes(signNum)) return { code: 'own', ...DIGNITY_LABELS.own };

    const lord = SIGN_LORDS[signNum];
    if (!lord || lord === code) return { code: 'own', ...DIGNITY_LABELS.own };
    const natCfg = NAT_FRIENDS[code];
    const nat = natCfg ? (natCfg.F.includes(lord) ? 1 : (natCfg.E.includes(lord) ? -1 : 0)) : 0;
    let temp = 0;
    if (d1Signs && isValidSign(d1Signs[lord])) {
      const diff = houseFrom(signNum, d1Signs[lord]);
      temp = [2, 3, 4, 10, 11, 12].includes(diff) ? 1 : -1;
    }
    const sum = nat + temp;
    if (sum >= 2) return { code: 'great_friend', ...DIGNITY_LABELS.great_friend };
    if (sum === 1) return { code: 'friend', ...DIGNITY_LABELS.friend };
    if (sum === 0) return { code: 'neutral', ...DIGNITY_LABELS.neutral };
    if (sum === -1) return { code: 'enemy', ...DIGNITY_LABELS.enemy };
    return { code: 'great_enemy', ...DIGNITY_LABELS.great_enemy };
  }

  function computeBaladiFallback(signNum, degInSign) {
    if (!isValidSign(signNum) || degInSign === null) return '—';
    const isOdd = signNum % 2 === 1;
    const idx = Math.min(4, Math.floor(degInSign / 6));
    const oddOrder = ['Bala', 'Kumara', 'Yuva', 'Vriddha', 'Mrita'];
    const evenOrder = ['Mrita', 'Vriddha', 'Yuva', 'Kumara', 'Bala'];
    return isOdd ? oddOrder[idx] : evenOrder[idx];
  }

  function computeJagradadiFallback(dignityCode) {
    if (['exalted', 'mooltrikona', 'own'].includes(dignityCode)) return 'Jagrat';
    if (['great_friend', 'friend', 'neutral'].includes(dignityCode)) return 'Swapna';
    if (['enemy', 'great_enemy', 'debilitated'].includes(dignityCode)) return 'Sushupta';
    return '—';
  }

  /**
   * Parashari Functional Benefic / Malefic classification based on Lagna sign (1..12).
   * Evaluates Kendra (1,4,7,10), Trikona (1,5,9), Trishadaya (3,6,11), and Dusthana (6,8,12) lordships.
   */
  function getFunctionalNature(planetCode, lagnaSignNum) {
    if (!isValidSign(lagnaSignNum)) return { label: '—', tone: 'neutral' };
    if (planetCode === 'Ra' || planetCode === 'Ke') {
      return { label: 'Node (Chaya)', tone: 'neutral' };
    }
    const ownedHouses = [];
    for (let h = 1; h <= 12; h++) {
      const sNum = ((lagnaSignNum - 1 + (h - 1)) % 12) + 1;
      if (SIGN_LORDS[sNum] === planetCode) ownedHouses.push(h);
    }
    const ownsLagna = ownedHouses.includes(1);
    const ownsTrikona = ownedHouses.some(h => h === 5 || h === 9);
    const ownsKendra = ownedHouses.some(h => h === 4 || h === 7 || h === 10);
    const ownsDusthana = ownedHouses.some(h => h === 6 || h === 8 || h === 12);
    const ownsTrishadaya = ownedHouses.some(h => h === 3 || h === 6 || h === 11);

    if (ownsTrikona && ownsKendra && !ownsDusthana) {
      return { label: 'Yogakaraka', tone: 'strong' };
    }
    if (ownsLagna || (ownsTrikona && !ownsDusthana)) {
      return { label: 'Benefic', tone: 'good' };
    }
    if (ownsTrikona && ownsDusthana) {
      return { label: 'Benefic (Mixed)', tone: 'good' };
    }
    if (ownsDusthana || ownsTrishadaya) {
      return { label: 'Malefic', tone: 'weak' };
    }
    return { label: 'Neutral', tone: 'neutral' };
  }

  function resolveCurrentDashaChain(chart, refDateIso) {
    const mdList = chart?.vimshottari?.mahadashas;
    if (!Array.isArray(mdList) || !mdList.length) return null;
    const refMs = refDateIso ? Date.parse(refDateIso) : Date.now();
    const targetMs = Number.isFinite(refMs) ? refMs : Date.now();

    const md = mdList.find(m => Date.parse(m.startUtc) <= targetMs && targetMs < Date.parse(m.endUtc)) || mdList[0];
    if (!md) return null;
    const adList = md.antardashas || [];
    const ad = adList.find(a => Date.parse(a.startUtc) <= targetMs && targetMs < Date.parse(a.endUtc)) || adList[0] || null;
    const pdList = ad?.pratyantardashas || [];
    const pd = pdList.find(p => Date.parse(p.startUtc) <= targetMs && targetMs < Date.parse(p.endUtc)) || pdList[0] || null;

    const parts = [md.lordCode, ad?.lordCode, pd?.lordCode].filter(Boolean);
    return {
      md: md.lordCode,
      ad: ad?.lordCode || null,
      pd: pd?.lordCode || null,
      chain: parts.join(' > ')
    };
  }

  // =========================================================================
  // 5A. Pane 4 — Planetary Degrees Table (Asc + 9 Planets)
  // =========================================================================

  function renderPlanetaryDegreesTable(chart, opts) {
    const o = opts || {};
    if (!chart || !chart.planets) {
      return '<div class="pl9-pane-empty" style="padding:12px;color:#991B1B;font-size:12px;">Planetary degree data unavailable.</div>';
    }

    const lagnaPos = extractSignAndDegree(chart.lagna);
    const karakas = computeCharaKarakasMap(chart);
    const activeDasha = resolveCurrentDashaChain(chart, o.refDateIso);

    const rowsHtml = PLANET_CODES_10.map((code) => {
      const body = code === 'Asc' ? chart.lagna : chart.planets[code];
      const pos = extractSignAndDegree(body);
      const dms = splitDMS(pos.degreeInSign);
      const nak = (body && body.nakshatraEn)
        ? { en: body.nakshatraEn, hi: body.nakshatraHi || '', lord: body.nakshatraLord || null, pada: body.pada ?? null }
        : getNakshatraFromLongitude(pos.longitudeDeg);
      const houseNum = body?.houseNumber ?? (isValidSign(lagnaPos.signNum) && isValidSign(pos.signNum) ? houseFrom(lagnaPos.signNum, pos.signNum) : null);

      const flags = code !== 'Asc' ? formatPlanetFlags({
        code,
        retrograde: Boolean(body?.retrograde),
        combust: Boolean(body?.combust)
      }, o) : '';

      // Dasha / KP Chain: Sign Lord / Star Lord / Sub Lord (plus active MD/AD/PD marker if this planet is active)
      const signLord = isValidSign(pos.signNum) ? SIGN_LORDS[pos.signNum] : null;
      const starLord = body?.kp?.starLord || nak.lord || null;
      const subLord = body?.kp?.subLord || null;
      let dashaChain = [signLord, starLord, subLord].filter(Boolean).join('-');
      if (activeDasha && (activeDasha.md === code || activeDasha.ad === code || activeDasha.pd === code)) {
        const roles = [];
        if (activeDasha.md === code) roles.push('MD');
        if (activeDasha.ad === code) roles.push('AD');
        if (activeDasha.pd === code) roles.push('PD');
        dashaChain = dashaChain ? `${dashaChain} [${roles.join('/')}]` : roles.join('/');
      }
      if (!dashaChain) dashaChain = activeDasha ? activeDasha.chain : '—';

      const ck = code !== 'Asc' && karakas[code]
        ? (typeof karakas[code] === 'string' ? karakas[code] : (karakas[code].code || karakas[code].short || '—'))
        : '—';

      const meta = PLANET_META[code];
      const signLabel = isValidSign(pos.signNum) ? `${SIGN_SHORT_EN[pos.signNum]} (${pos.signNum})` : '—';

      return `<tr class="pl9-deg-row" data-pl9-planet="${esc(code)}" data-pl9-house="${houseNum ?? ''}" data-pl9-sign="${pos.signNum ?? ''}" style="cursor:pointer;border-bottom:1px solid #EFE6D5;">
        <td style="padding:3px 6px;font-weight:700;color:${meta.color};white-space:nowrap;" data-pl9-planet="${esc(code)}" data-pl9-house="${houseNum ?? ''}" data-pl9-sign="${pos.signNum ?? ''}">${esc(o.useGlyphs ? `${meta.glyph} ${meta.shortEn}` : meta.en)} ${esc(flags)}</td>
        <td style="padding:3px 5px;text-align:right;font-variant-numeric:tabular-nums;">${dms.deg !== null ? `${String(dms.deg).padStart(2, '0')}°` : '—'}</td>
        <td style="padding:3px 5px;text-align:right;font-variant-numeric:tabular-nums;">${dms.min !== null ? `${String(dms.min).padStart(2, '0')}'` : '—'}</td>
        <td style="padding:3px 5px;text-align:right;font-variant-numeric:tabular-nums;">${dms.sec !== null ? `${String(dms.sec).padStart(2, '0')}"` : '—'}</td>
        <td style="padding:3px 6px;white-space:nowrap;" data-pl9-sign="${pos.signNum ?? ''}">${esc(signLabel)}</td>
        <td style="padding:3px 6px;white-space:nowrap;">${esc(nak.en)}</td>
        <td style="padding:3px 5px;text-align:center;">${nak.pada ?? '—'}</td>
        <td style="padding:3px 6px;white-space:nowrap;font-size:10.5px;color:#1E3A8A;">${esc(dashaChain)}</td>
        <td style="padding:3px 6px;text-align:center;font-weight:700;color:#7C2D12;">${esc(ck)}</td>
      </tr>`;
    }).join('');

    const dashaBanner = activeDasha
      ? `<div class="pl9-pane4-dasha" style="padding:3px 8px;background:#EFF6FF;border-bottom:1px solid #BFDBFE;font-size:11px;color:#1E3A8A;"><strong>Active Vimshottari Chain:</strong> ${esc(activeDasha.chain)}</div>`
      : '';

    return `<div class="pl9-pane pl9-pane-4" data-pl9-pane="4" style="border:1px solid #E2D5BE;border-radius:6px;background:#FFFDF8;overflow-x:auto;font-family:system-ui,-apple-system,sans-serif;">
      <div style="padding:4px 8px;background:#7C2D12;color:#FFFBEB;font-size:11.5px;font-weight:700;display:flex;justify-content:space-between;">
        <span>Pane 4 — Planetary Degrees &amp; Nakshatra Table</span>
        <span style="font-weight:500;font-size:10.5px;">Asc + 9 Planets</span>
      </div>
      ${dashaBanner}
      <table class="pl9-table pl9-degrees-table" style="width:100%;border-collapse:collapse;font-size:11.5px;">
        <thead>
          <tr style="background:#FAF4E3;color:#7C2D12;border-bottom:1.5px solid #D6C3A3;text-align:left;">
            <th style="padding:4px 6px;">Body</th>
            <th style="padding:4px 5px;text-align:right;">Deg</th>
            <th style="padding:4px 5px;text-align:right;">Min</th>
            <th style="padding:4px 5px;text-align:right;">Sec</th>
            <th style="padding:4px 6px;">Rashi</th>
            <th style="padding:4px 6px;">Nakshatra</th>
            <th style="padding:4px 5px;text-align:center;">Pada</th>
            <th style="padding:4px 6px;">Dasha Chain</th>
            <th style="padding:4px 6px;text-align:center;">Karaka</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
  }

  // =========================================================================
  // 5B. Pane 5 — Planetary Status & Strength Table
  // =========================================================================

  function getToneStyle(tone) {
    switch (tone) {
      case 'strong':  return 'background:#DCFCE7;color:#166534;';
      case 'good':    return 'background:#E0F2FE;color:#075985;';
      case 'warn':    return 'background:#FEF3C7;color:#92400E;';
      case 'weak':    return 'background:#FEE2E2;color:#991B1B;';
      default:        return 'background:#F3F4F6;color:#374151;';
    }
  }

  function renderPlanetaryStatusStrengthTable(chart, opts) {
    const o = opts || {};
    if (!chart || !chart.planets) {
      return '<div class="pl9-pane-empty" style="padding:12px;color:#991B1B;font-size:12px;">Planetary strength data unavailable.</div>';
    }

    const dep = getVargaStrengthDep();
    const lagnaPos = extractSignAndDegree(chart.lagna);
    const avasthas = dep && typeof dep.computePlanetaryAvasthas === 'function'
      ? dep.computePlanetaryAvasthas(chart)
      : null;
    const strengthSummary = dep && typeof dep.summarizeStrengthAndAshtakavarga === 'function'
      ? dep.summarizeStrengthAndAshtakavarga(chart)
      : null;

    const karakas = computeCharaKarakasMap(chart);
    const d1Signs = {};
    for (const c of PLANET_CODES_9) {
      const pos = extractSignAndDegree(chart.planets[c]);
      if (isValidSign(pos.signNum)) d1Signs[c] = pos.signNum;
    }

    // Resolve SAV by sign (0..11)
    let savBySign = null;
    if (strengthSummary?.ashtakavarga?.savBySign?.length === 12) {
      savBySign = strengthSummary.ashtakavarga.savBySign;
    } else if (Array.isArray(chart.ashtakavarga?.savBySign) && chart.ashtakavarga.savBySign.length === 12) {
      savBySign = chart.ashtakavarga.savBySign;
    } else if (Array.isArray(chart.ashtakavarga?.sav) && chart.ashtakavarga.sav.length === 12) {
      savBySign = chart.ashtakavarga.sav;
    }

    const rowsHtml = PLANET_CODES_9.map((code) => {
      const p = chart.planets[code];
      const pos = extractSignAndDegree(p);
      const houseNum = p?.houseNumber ?? (isValidSign(lagnaPos.signNum) && isValidSign(pos.signNum) ? houseFrom(lagnaPos.signNum, pos.signNum) : null);

      // 1. Dignity
      let digCode = p?.dignity?.code || (typeof p?.dignity === 'string' ? p.dignity : null);
      let digObj = digCode && DIGNITY_LABELS[digCode]
        ? { code: digCode, ...DIGNITY_LABELS[digCode] }
        : evaluateFallbackDignity(code, pos.signNum, pos.degreeInSign, d1Signs);

      // 2. Shadbala % & Rupas
      const sbEntry = strengthSummary?.shadbala?.byPlanet?.[code] || chart.shadbala?.[code] || null;
      const totalRupas = sbEntry && Number.isFinite(Number(sbEntry.totalRupas))
        ? Number(sbEntry.totalRupas)
        : (sbEntry && Number.isFinite(Number(sbEntry.totalVirupas)) ? Number(sbEntry.totalVirupas) / 60 : null);
      const reqRupas = SHADBALA_REQUIRED_RUPAS[code] || null;
      const sbRatio = sbEntry && Number.isFinite(Number(sbEntry.ratio))
        ? Number(sbEntry.ratio)
        : (totalRupas !== null && reqRupas ? totalRupas / reqRupas : null);
      const sbPctStr = sbRatio !== null ? `${Math.round(sbRatio * 100)}%` : '—';
      const rupasStr = totalRupas !== null ? `${totalRupas.toFixed(2)}` : '—';

      // 3. Vimshopaka Bala
      const vimRaw = chart.vimshopak?.shodashvarga?.[code] ?? chart.vimshopak?.[code] ?? null;
      let vimVal = null;
      if (typeof vimRaw === 'number' && Number.isFinite(vimRaw)) vimVal = vimRaw;
      else if (vimRaw && typeof vimRaw === 'object') {
        const v = vimRaw.shodashvarga ?? vimRaw.score ?? vimRaw.total ?? vimRaw.points;
        if (Number.isFinite(Number(v))) vimVal = Number(v);
      }
      const vimStr = vimVal !== null ? `${vimVal.toFixed(1)}/20` : '—';

      // 4. SAV of occupied sign
      const savVal = (savBySign && isValidSign(pos.signNum)) ? savBySign[pos.signNum - 1] : null;
      const savStr = Number.isFinite(Number(savVal)) ? `${savVal}` : '—';

      // 5. Jagradadi / Baladi Avastha
      const avEntry = avasthas?.planets?.[code] || null;
      const jag = avEntry?.jagradadi?.nameEn || computeJagradadiFallback(digObj.code);
      const bal = avEntry?.baladi?.nameEn || p?.baladiAvastha?.en || p?.baladiAvastha?.nameEn || computeBaladiFallback(pos.signNum, pos.degreeInSign);
      const avasthaStr = `${jag} / ${bal}`;

      // 6. Chara Karaka
      const ck = karakas[code]
        ? (typeof karakas[code] === 'string' ? karakas[code] : (karakas[code].code || '—'))
        : '—';

      // 7. Functional Benefic / Malefic
      const funcNat = getFunctionalNature(code, lagnaPos.signNum);

      const meta = PLANET_META[code];
      return `<tr class="pl9-status-row" data-pl9-planet="${esc(code)}" data-pl9-house="${houseNum ?? ''}" data-pl9-sign="${pos.signNum ?? ''}" style="cursor:pointer;border-bottom:1px solid #EFE6D5;">
        <td style="padding:3px 6px;font-weight:700;color:${meta.color};white-space:nowrap;">${esc(meta.en)}</td>
        <td style="padding:3px 5px;"><span style="display:inline-block;padding:1px 5px;border-radius:3px;font-size:10px;font-weight:600;${getToneStyle(digObj.tone)}">${esc(digObj.en)}</span></td>
        <td style="padding:3px 5px;text-align:right;font-weight:700;color:${sbRatio !== null ? (sbRatio >= 1 ? '#166534' : '#991B1B') : '#64748B'};">${esc(sbPctStr)}</td>
        <td style="padding:3px 5px;text-align:right;font-variant-numeric:tabular-nums;">${esc(rupasStr)}</td>
        <td style="padding:3px 5px;text-align:right;font-variant-numeric:tabular-nums;">${esc(vimStr)}</td>
        <td style="padding:3px 5px;text-align:center;font-weight:600;">${esc(savStr)}</td>
        <td style="padding:3px 6px;white-space:nowrap;font-size:10.5px;">${esc(avasthaStr)}</td>
        <td style="padding:3px 5px;text-align:center;font-weight:700;color:#7C2D12;">${esc(ck)}</td>
        <td style="padding:3px 5px;"><span style="display:inline-block;padding:1px 5px;border-radius:3px;font-size:10px;font-weight:600;${getToneStyle(funcNat.tone)}">${esc(funcNat.label)}</span></td>
      </tr>`;
    }).join('');

    return `<div class="pl9-pane pl9-pane-5" data-pl9-pane="5" style="border:1px solid #E2D5BE;border-radius:6px;background:#FFFDF8;overflow-x:auto;font-family:system-ui,-apple-system,sans-serif;">
      <div style="padding:4px 8px;background:#7C2D12;color:#FFFBEB;font-size:11.5px;font-weight:700;display:flex;justify-content:space-between;">
        <span>Pane 5 — Planetary Status &amp; Strength</span>
        <span style="font-weight:500;font-size:10.5px;">Dignity · Shadbala · Vimshopaka · SAV · Avastha</span>
      </div>
      <table class="pl9-table pl9-status-table" style="width:100%;border-collapse:collapse;font-size:11px;">
        <thead>
          <tr style="background:#FAF4E3;color:#7C2D12;border-bottom:1.5px solid #D6C3A3;text-align:left;">
            <th style="padding:4px 6px;">Planet</th>
            <th style="padding:4px 5px;">Dignity</th>
            <th style="padding:4px 5px;text-align:right;">Shadbala %</th>
            <th style="padding:4px 5px;text-align:right;">Rupas</th>
            <th style="padding:4px 5px;text-align:right;">Vimshopaka</th>
            <th style="padding:4px 5px;text-align:center;">SAV</th>
            <th style="padding:4px 6px;">Jagradadi / Baladi</th>
            <th style="padding:4px 5px;text-align:center;">Karaka</th>
            <th style="padding:4px 5px;">Functional</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
  }

  // =========================================================================
  // 5C. Pane 6 — Shadbala Bar Chart (Pure SVG for Sun..Saturn)
  // =========================================================================

  function renderShadbalaBarChartSvg(chart, opts) {
    const o = opts || {};
    const vis = resolveVisualOptions(o);
    const theme = vis.theme;

    const rawSb = chart && chart.shadbala;
    if (!rawSb || typeof rawSb !== 'object') {
      return renderUnavailableSvg('Shadbala data missing in chart object (never fabricated).', 'Pane 6 — Shadbala Strength Chart', o);
    }

    const items = [];
    let maxVal = 9.0;
    for (const c of PLANET_CODES_7) {
      const entry = rawSb[c];
      if (!entry || typeof entry !== 'object') continue;
      const rupas = Number.isFinite(Number(entry.totalRupas))
        ? Number(entry.totalRupas)
        : (Number.isFinite(Number(entry.totalVirupas)) ? Number(entry.totalVirupas) / 60 : null);
      if (rupas === null) continue;
      const req = Number.isFinite(Number(entry.requiredRupas)) ? Number(entry.requiredRupas) : SHADBALA_REQUIRED_RUPAS[c];
      const ratio = Number.isFinite(Number(entry.ratio)) ? Number(entry.ratio) : (rupas / req);
      const pct = Math.round(ratio * 100);
      const sufficient = rupas >= req;
      const diff = rupas - req;
      if (rupas > maxVal) maxVal = Math.ceil(rupas + 1);
      if (req > maxVal) maxVal = Math.ceil(req + 1);

      const pObj = chart.planets?.[c];
      const pos = extractSignAndDegree(pObj);
      items.push({
        code: c,
        rupas,
        req,
        ratio,
        pct,
        sufficient,
        diff,
        signNum: pos.signNum,
        houseNumber: pObj?.houseNumber ?? null
      });
    }

    if (!items.length) {
      return renderUnavailableSvg('No valid Shadbala Rupas found for Sun–Saturn.', 'Pane 6 — Shadbala Strength Chart', o);
    }

    // Plot area inside 480x260
    const padL = 42, padR = 16, padT = 36, padB = 56;
    const plotW = 480 - padL - padR;
    const plotH = 260 - padT - padB;
    const yScale = (val) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    // Horizontal grid lines
    let gridSvg = '';
    const step = maxVal > 12 ? 3 : 2;
    for (let v = 0; v <= maxVal; v += step) {
      const y = yScale(v);
      gridSvg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + plotW}" y2="${y.toFixed(1)}" stroke="${theme.line}" stroke-width="0.5" opacity="0.22"/>
        <text x="${padL - 6}" y="${y.toFixed(1)}" fill="${theme.mutedText}" font-size="${(9 * vis.fontScale).toFixed(1)}" text-anchor="end" dominant-baseline="middle">${v}R</text>`;
    }

    // Bars + BPHS required-strength stepped threshold line + badges
    const colW = plotW / items.length;
    const barW = Math.min(34, colW * 0.56);
    let barsSvg = '';
    let thresholdPoints = [];

    items.forEach((it, idx) => {
      const cx = padL + colW * idx + colW / 2;
      const bx = cx - barW / 2;
      const by = yScale(it.rupas);
      const bh = Math.max(2, yScale(0) - by);
      const reqY = yScale(it.req);

      thresholdPoints.push(`${(cx - colW * 0.42).toFixed(1)},${reqY.toFixed(1)}`);
      thresholdPoints.push(`${(cx + colW * 0.42).toFixed(1)},${reqY.toFixed(1)}`);

      const barFill = it.sufficient ? (it.ratio >= 1.25 ? '#15803D' : '#16A34A') : '#DC2626';
      const badgeBg = it.sufficient ? '#DCFCE7' : '#FEE2E2';
      const badgeFg = it.sufficient ? '#166534' : '#991B1B';
      const badgeText = it.sufficient ? `✓ ${it.pct}%` : `✗ ${it.pct}%`;
      const diffText = `${it.diff >= 0 ? '+' : ''}${it.diff.toFixed(1)}R`;
      const pLabel = formatPlanetLabel(it.code, o);

      barsSvg += `<g class="pl9-shadbala-bar" data-pl9-planet="${esc(it.code)}" data-pl9-house="${it.houseNumber ?? ''}" data-pl9-sign="${it.signNum ?? ''}" data-pl9-sufficient="${it.sufficient}" style="cursor:pointer;">
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${barFill}" opacity="0.9"/>
        <text x="${cx.toFixed(1)}" y="${(by - 5).toFixed(1)}" fill="${theme.textColor}" font-size="${(9.5 * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="middle">${it.rupas.toFixed(2)}</text>
        <line x1="${(bx - 5).toFixed(1)}" y1="${reqY.toFixed(1)}" x2="${(bx + barW + 5).toFixed(1)}" y2="${reqY.toFixed(1)}" stroke="#B45309" stroke-width="2" stroke-dasharray="3,2"/>
        <text x="${cx.toFixed(1)}" y="${(padT + plotH + 14).toFixed(1)}" fill="${PLANET_META[it.code].color}" font-size="${(10.5 * vis.fontScale).toFixed(1)}" font-weight="800" text-anchor="middle">${esc(pLabel)}</text>
        <rect x="${(cx - 23).toFixed(1)}" y="${(padT + plotH + 21).toFixed(1)}" width="46" height="14" rx="7" fill="${badgeBg}" stroke="${badgeFg}" stroke-width="0.6"/>
        <text x="${cx.toFixed(1)}" y="${(padT + plotH + 28.5).toFixed(1)}" fill="${badgeFg}" font-size="${(8.2 * vis.fontScale).toFixed(1)}" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(badgeText)}</text>
        <text x="${cx.toFixed(1)}" y="${(padT + plotH + 45).toFixed(1)}" fill="${theme.mutedText}" font-size="${(7.8 * vis.fontScale).toFixed(1)}" text-anchor="middle">${esc(diffText)}</text>
      </g>`;
    });

    const thresholdLineSvg = `<polyline class="pl9-bphs-threshold-line" points="${thresholdPoints.join(' ')}" fill="none" stroke="#D97706" stroke-width="1.3" stroke-dasharray="4,3" opacity="0.85"/>`;
    const outerStroke = vis.borderStyle === 'none' ? 'none' : theme.borderOuter;
    const outerDash = vis.borderStyle === 'dashed' ? ' stroke-dasharray="6,3"' : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 260" preserveAspectRatio="xMidYMid meet" style="${vis.svgStyle}" class="pl9-chart-svg pl9-shadbala-svg" data-pl9-pane="6" data-pl9-zoom="${vis.zoom}" role="img" aria-label="Shadbala Rupas Bar Chart with BPHS Required Threshold">
      <rect x="2" y="2" width="476" height="256" rx="6" fill="${theme.bg}" stroke="${outerStroke}" stroke-width="1.4"${outerDash}/>
      <text x="14" y="20" fill="${theme.signColor}" font-size="${(11.5 * vis.fontScale).toFixed(1)}" font-weight="800">Pane 6 — Shadbala Strength (Rupas vs BPHS Minimum)</text>
      <g font-size="${(8.8 * vis.fontScale).toFixed(1)}" fill="${theme.mutedText}">
        <rect x="292" y="11" width="9" height="9" rx="2" fill="#16A34A"/>
        <text x="304" y="19">Sufficient</text>
        <rect x="352" y="11" width="9" height="9" rx="2" fill="#DC2626"/>
        <text x="364" y="19">Deficient</text>
        <line x1="410" y1="15.5" x2="424" y2="15.5" stroke="#B45309" stroke-width="2" stroke-dasharray="3,2"/>
        <text x="427" y="19">BPHS Min</text>
      </g>
      ${gridSvg}
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="${theme.line}" stroke-width="1"/>
      <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="${theme.line}" stroke-width="1"/>
      ${thresholdLineSvg}
      ${barsSvg}
    </svg>`;
  }

  return {
    VERSION,
    PLANET_CODES_7,
    PLANET_CODES_9,
    PLANET_CODES_10,
    SIGN_NAMES_EN,
    SIGN_NAMES_HI,
    SIGN_GLYPHS,
    SIGN_LORDS,
    PLANET_META,
    SHADBALA_REQUIRED_RUPAS,
    VARGA_LIST_17,
    VARGA_DEFINITIONS,
    CHART_THEMES,
    // 1. 3 Pure SVG Chart Styles
    renderNorthIndianDiamondSvg,
    renderSouthIndianSquareSvg,
    renderWesternWheelSvg,
    renderChartSvg,
    // 2. 17 Vargas (D1..D60 + D150)
    computeD150Sign,
    buildVargaChartData,
    // 3. 6 Alternate Lagnas
    computeAlternateLagnas,
    // 4. Composite & Two-Person Charts
    renderDualPersonChartsHtml,
    // 5. Default Birth Chart I Data Panes (4, 5, 6)
    renderPlanetaryDegreesTable,
    renderPlanetaryStatusStrengthTable,
    renderShadbalaBarChartSvg
  };
});
