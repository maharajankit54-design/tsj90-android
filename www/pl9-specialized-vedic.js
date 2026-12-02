'use strict';
/**
 * Shreeji Jyotish Kendra — Parashara's Light 9.0 Mode Integration
 * Agent 6: Specialized Vedic Astrology Modules
 *
 * Production-ready, zero-dependency Browser + Node UMD module exposing:
 *   `window.Pl9SpecializedVedic` (browser) and `module.exports` (CommonJS / Node).
 *
 * Modules Implemented:
 *   1. Varshaphala & Tajika:
 *        - computeVarshaphala(chart, targetYear, { relocatedPlace = null } = {})
 *        - computePanchaVargiyaBala(planets, lagnaSignNum)
 *        - detectTajikaYogas(planets, lagnaSignNum, munthaLord)
 *        - computeMuddaDasha(chart, ageYears, approxStartDate)
 *   2. Ashtakavarga Reductions, 6 Classical Chakras & Special Points:
 *        - computeAshtakavargaReductions(chart)
 *        - computeClassicalChakras(chart)
 *        - computeSpecialPoints(chart)
 *   3. Two-Person Compatibility:
 *        - computeCompatibility(chartA, chartB, recA, recB)
 *   4. Prashna, Muhurta, Panchang & Relocation:
 *        - createInstantPrashna(options)
 *        - computePanchangAndMuhurta(dateInput, options)
 *        - computeRelocationPreview(chart, targetPlace)
 *        - getKpHoraryTable()
 *
 * Strict Integrity Guarantees:
 *   - Pure & side-effect free: NEVER mutates input charts, records, or birth locations.
 *   - Offline ephemeris honesty: NEVER fabricates exact Swiss Ephemeris Solar Return
 *     instants, exact Mandi longitudes, or exact Panchang edge moments offline;
 *     explicitly flags all offline approximations and their methodology.
 *   - Strict separation: Instant/KP Prashna charts are completely independent of natal charts;
 *     Person A & Person B in compatibility remain strictly independent.
 */
(function attachPl9SpecializedVedic(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.Pl9SpecializedVedic = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createPl9SpecializedVedic() {
  const MODULE_VERSION = '1.0.0-pl9';
  const MS_PER_DAY = 86400000;
  const NAK_SPAN_27 = 360 / 27; // 13.3333333333°
  const DEG_TO_RAD = Math.PI / 180;
  const RAD_TO_DEG = 180 / Math.PI;
  const OBLIQUITY_DEG = 23.4392911;

  // =========================================================================
  // 1. CLASSICAL CONSTANTS & LOOKUP TABLES
  // =========================================================================
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = {
    Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17
  };

  const PLANET_META = {
    Asc: { code: 'Asc', en: 'Ascendant', hi: 'लग्न', shortHi: 'ल', benefic: true },
    Su:  { code: 'Su',  en: 'Sun',       hi: 'सूर्य', shortHi: 'सू', benefic: false },
    Mo:  { code: 'Mo',  en: 'Moon',      hi: 'चन्द्र', shortHi: 'चं', benefic: true },
    Ma:  { code: 'Ma',  en: 'Mars',      hi: 'मंगल', shortHi: 'मं', benefic: false },
    Me:  { code: 'Me',  en: 'Mercury',   hi: 'बुध',  shortHi: 'बु', benefic: true },
    Ju:  { code: 'Ju',  en: 'Jupiter',   hi: 'गुरु', shortHi: 'गु', benefic: true },
    Ve:  { code: 'Ve',  en: 'Venus',     hi: 'शुक्र', shortHi: 'शु', benefic: true },
    Sa:  { code: 'Sa',  en: 'Saturn',    hi: 'शनि',  shortHi: 'श',  benefic: false },
    Ra:  { code: 'Ra',  en: 'Rahu',      hi: 'राहु', shortHi: 'रा', benefic: false },
    Ke:  { code: 'Ke',  en: 'Ketu',      hi: 'केतु', shortHi: 'के', benefic: false }
  };

  const RASHIS = [
    null,
    { num: 1,  code: 'Ari', en: 'Aries',       hi: 'मेष',      lord: 'Ma', element: 'Fire',  modality: 'Movable', odd: true,  varna: 'Kshatriya', vashya: 'Chatushpada' },
    { num: 2,  code: 'Tau', en: 'Taurus',      hi: 'वृषभ',     lord: 'Ve', element: 'Earth', modality: 'Fixed',   odd: false, varna: 'Vaishya',   vashya: 'Chatushpada' },
    { num: 3,  code: 'Gem', en: 'Gemini',      hi: 'मिथुन',    lord: 'Me', element: 'Air',   modality: 'Dual',    odd: true,  varna: 'Shudra',    vashya: 'Manava' },
    { num: 4,  code: 'Can', en: 'Cancer',      hi: 'कर्क',     lord: 'Mo', element: 'Water', modality: 'Movable', odd: false, varna: 'Brahmin',   vashya: 'Jalachara' },
    { num: 5,  code: 'Leo', en: 'Leo',         hi: 'सिंह',     lord: 'Su', element: 'Fire',  modality: 'Fixed',   odd: true,  varna: 'Kshatriya', vashya: 'Vanachara' },
    { num: 6,  code: 'Vir', en: 'Virgo',       hi: 'कन्या',    lord: 'Me', element: 'Earth', modality: 'Dual',    odd: false, varna: 'Vaishya',   vashya: 'Manava' },
    { num: 7,  code: 'Lib', en: 'Libra',       hi: 'तुला',     lord: 'Ve', element: 'Air',   modality: 'Movable', odd: true,  varna: 'Shudra',    vashya: 'Manava' },
    { num: 8,  code: 'Sco', en: 'Scorpio',     hi: 'वृश्चिक',  lord: 'Ma', element: 'Water', modality: 'Fixed',   odd: false, varna: 'Brahmin',   vashya: 'Keeta' },
    { num: 9,  code: 'Sag', en: 'Sagittarius', hi: 'धनु',      lord: 'Ju', element: 'Fire',  modality: 'Dual',    odd: true,  varna: 'Kshatriya', vashya: 'Manava' }, // >15° Chatushpada
    { num: 10, code: 'Cap', en: 'Capricorn',   hi: 'मकर',      lord: 'Sa', element: 'Earth', modality: 'Movable', odd: false, varna: 'Vaishya',   vashya: 'Chatushpada' }, // >15° Jalachara
    { num: 11, code: 'Aqu', en: 'Aquarius',    hi: 'कुम्भ',    lord: 'Sa', element: 'Air',   modality: 'Fixed',   odd: true,  varna: 'Shudra',    vashya: 'Manava' },
    { num: 12, code: 'Pis', en: 'Pisces',      hi: 'मीन',      lord: 'Ju', element: 'Water', modality: 'Dual',    odd: false, varna: 'Brahmin',   vashya: 'Jalachara' }
  ];

  // 27 Classical Nakshatras with Avakhada / Ashtakoota / Dashakoota attributes
  const NAKSHATRAS_27 = [
    { idx: 1,  en: 'Ashwini',           hi: 'अश्विनी',       lord: 'Ke', yoni: 'Horse',    gana: 'Deva',      nadi: 'Adi',    rajju: 'Pada',   padas: ['चु (Chu)', 'चे (Che)', 'चो (Cho)', 'ला (La)'] },
    { idx: 2,  en: 'Bharani',           hi: 'भरणी',         lord: 'Ve', yoni: 'Elephant', gana: 'Manushya',  nadi: 'Madhya', rajju: 'Kati',   padas: ['ली (Li)', 'लू (Lu)', 'ले (Le)', 'लो (Lo)'] },
    { idx: 3,  en: 'Krittika',          hi: 'कृत्तिका',      lord: 'Su', yoni: 'Sheep',    gana: 'Rakshasa',  nadi: 'Antya',  rajju: 'Nabhi',  padas: ['अ (A)', 'ई (Ee)', 'उ (U)', 'ए (E)'] },
    { idx: 4,  en: 'Rohini',            hi: 'रोहिणी',        lord: 'Mo', yoni: 'Serpent',  gana: 'Manushya',  nadi: 'Antya',  rajju: 'Kantha', padas: ['ओ (O)', 'वा (Va)', 'वी (Vi)', 'वू (Vu)'] },
    { idx: 5,  en: 'Mrigashira',        hi: 'मृगशिरा',       lord: 'Ma', yoni: 'Serpent',  gana: 'Deva',      nadi: 'Madhya', rajju: 'Shiro',  padas: ['वे (Ve)', 'वो (Vo)', 'का (Ka)', 'की (Ki)'] },
    { idx: 6,  en: 'Ardra',             hi: 'आर्द्रा',       lord: 'Ra', yoni: 'Dog',      gana: 'Manushya',  nadi: 'Adi',    rajju: 'Kantha', padas: ['कू (Ku)', 'घ (Gha)', 'ङ (Ng)', 'छ (Chha)'] },
    { idx: 7,  en: 'Punarvasu',         hi: 'पुनर्वसु',      lord: 'Ju', yoni: 'Cat',      gana: 'Deva',      nadi: 'Adi',    rajju: 'Nabhi',  padas: ['के (Ke)', 'को (Ko)', 'हा (Ha)', 'ही (Hi)'] },
    { idx: 8,  en: 'Pushya',            hi: 'पुष्य',         lord: 'Sa', yoni: 'Sheep',    gana: 'Deva',      nadi: 'Madhya', rajju: 'Kati',   padas: ['हू (Hu)', 'हे (He)', 'हो (Ho)', 'डा (Da)'] },
    { idx: 9,  en: 'Ashlesha',          hi: 'आश्लेषा',       lord: 'Me', yoni: 'Cat',      gana: 'Rakshasa',  nadi: 'Antya',  rajju: 'Pada',   padas: ['डी (Di)', 'डू (Du)', 'डे (De)', 'डो (Do)'] },
    { idx: 10, en: 'Magha',             hi: 'मघा',          lord: 'Ke', yoni: 'Rat',      gana: 'Rakshasa',  nadi: 'Antya',  rajju: 'Pada',   padas: ['मा (Ma)', 'मी (Mi)', 'मू (Mu)', 'मे (Me)'] },
    { idx: 11, en: 'Purva Phalguni',    hi: 'पूर्वाफाल्गुनी', lord: 'Ve', yoni: 'Rat',      gana: 'Manushya',  nadi: 'Madhya', rajju: 'Kati',   padas: ['मो (Mo)', 'टा (Ta)', 'टी (Ti)', 'टू (Tu)'] },
    { idx: 12, en: 'Uttara Phalguni',   hi: 'उत्तराफाल्गुनी', lord: 'Su', yoni: 'Cow',      gana: 'Manushya',  nadi: 'Adi',    rajju: 'Nabhi',  padas: ['टे (Te)', 'टो (To)', 'पा (Pa)', 'पी (Pi)'] },
    { idx: 13, en: 'Hasta',             hi: 'हस्त',          lord: 'Mo', yoni: 'Buffalo',  gana: 'Deva',      nadi: 'Adi',    rajju: 'Kantha', padas: ['पू (Pu)', 'ष (Sha)', 'ण (Na)', 'ठ (Tha)'] },
    { idx: 14, en: 'Chitra',            hi: 'चित्रा',        lord: 'Ma', yoni: 'Tiger',    gana: 'Rakshasa',  nadi: 'Madhya', rajju: 'Shiro',  padas: ['पे (Pe)', 'पो (Po)', 'रा (Ra)', 'री (Ri)'] },
    { idx: 15, en: 'Swati',             hi: 'स्वाति',        lord: 'Ra', yoni: 'Buffalo',  gana: 'Deva',      nadi: 'Antya',  rajju: 'Kantha', padas: ['रू (Ru)', 'रे (Re)', 'रो (Ro)', 'ता (Ta)'] },
    { idx: 16, en: 'Vishakha',          hi: 'विशाखा',        lord: 'Ju', yoni: 'Tiger',    gana: 'Rakshasa',  nadi: 'Antya',  rajju: 'Nabhi',  padas: ['ती (Ti)', 'तू (Tu)', 'ते (Te)', 'तो (To)'] },
    { idx: 17, en: 'Anuradha',          hi: 'अनुराधा',       lord: 'Sa', yoni: 'Deer',     gana: 'Deva',      nadi: 'Madhya', rajju: 'Kati',   padas: ['ना (Na)', 'नी (Ni)', 'नू (Nu)', 'ने (Ne)'] },
    { idx: 18, en: 'Jyeshtha',          hi: 'ज्येष्ठा',      lord: 'Me', yoni: 'Deer',     gana: 'Rakshasa',  nadi: 'Adi',    rajju: 'Pada',   padas: ['नो (No)', 'या (Ya)', 'यी (Yi)', 'यू (Yu)'] },
    { idx: 19, en: 'Moola',             hi: 'मूल',          lord: 'Ke', yoni: 'Dog',      gana: 'Rakshasa',  nadi: 'Adi',    rajju: 'Pada',   padas: ['ये (Ye)', 'यो (Yo)', 'भा (Bha)', 'भी (Bhi)'] },
    { idx: 20, en: 'Purva Ashadha',     hi: 'पूर्वाषाढ़ा',    lord: 'Ve', yoni: 'Monkey',   gana: 'Manushya',  nadi: 'Madhya', rajju: 'Kati',   padas: ['भू (Bhu)', 'धा (Dha)', 'फा (Pha)', 'ढा (Dha)'] },
    { idx: 21, en: 'Uttara Ashadha',    hi: 'उत्तराषाढ़ा',    lord: 'Su', yoni: 'Mongoose', gana: 'Manushya',  nadi: 'Antya',  rajju: 'Nabhi',  padas: ['भे (Bhe)', 'भो (Bho)', 'जा (Ja)', 'जी (Ji)'] },
    { idx: 22, en: 'Shravana',          hi: 'श्रवण',         lord: 'Mo', yoni: 'Monkey',   gana: 'Deva',      nadi: 'Antya',  rajju: 'Kantha', padas: ['खी (Khi)', 'खू (Khu)', 'खे (Khe)', 'खो (Kho)'] },
    { idx: 23, en: 'Dhanishtha',        hi: 'धनिष्ठा',       lord: 'Ma', yoni: 'Lion',     gana: 'Rakshasa',  nadi: 'Madhya', rajju: 'Shiro',  padas: ['गा (Ga)', 'गी (Gi)', 'गू (Gu)', 'गे (Ge)'] },
    { idx: 24, en: 'Shatabhisha',       hi: 'शतभिषा',        lord: 'Ra', yoni: 'Horse',    gana: 'Rakshasa',  nadi: 'Adi',    rajju: 'Kantha', padas: ['गो (Go)', 'सा (Sa)', 'सी (Si)', 'सू (Su)'] },
    { idx: 25, en: 'Purva Bhadrapada',  hi: 'पूर्वभाद्रपद',  lord: 'Ju', yoni: 'Lion',     gana: 'Manushya',  nadi: 'Adi',    rajju: 'Nabhi',  padas: ['से (Se)', 'सो (So)', 'दा (Da)', 'दी (Di)'] },
    { idx: 26, en: 'Uttara Bhadrapada', hi: 'उत्तरभाद्रपद',  lord: 'Sa', yoni: 'Cow',      gana: 'Manushya',  nadi: 'Madhya', rajju: 'Kati',   padas: ['दू (Du)', 'थ (Tha)', 'झ (Jha)', 'ञ (Da)'] },
    { idx: 27, en: 'Revati',            hi: 'रेवती',         lord: 'Me', yoni: 'Elephant', gana: 'Deva',      nadi: 'Antya',  rajju: 'Pada',   padas: ['दे (De)', 'दो (Do)', 'चा (Cha)', 'ची (Chi)'] }
  ];

  // 28-Nakshatra list (adds Abhijit between Uttara Ashadha [21] and Shravana [22])
  const NAKSHATRAS_28 = [
    ...NAKSHATRAS_27.slice(0, 21),
    { idx: 22, en: 'Abhijit', hi: 'अभिजित', lord: 'Br', yoni: 'Mongoose', gana: 'Deva', nadi: 'Antya', rajju: 'Nabhi', padas: ['जू (Ju)', 'जे (Je)', 'जो (Jo)', 'खा (Kha)'] },
    ...NAKSHATRAS_27.slice(21).map((n, i) => ({ ...n, idx: 23 + i }))
  ];

  // Natural Planetary Friendship (Naisargika Maitri)
  const NATURAL_FRIENDS = {
    Su: { friends: ['Mo', 'Ma', 'Ju'], neutrals: ['Me'],             enemies: ['Ve', 'Sa'] },
    Mo: { friends: ['Su', 'Me'],       neutrals: ['Ma', 'Ju', 'Ve', 'Sa'], enemies: [] },
    Ma: { friends: ['Su', 'Mo', 'Ju'], neutrals: ['Ve', 'Sa'],       enemies: ['Me'] },
    Me: { friends: ['Su', 'Ve'],       neutrals: ['Ma', 'Ju', 'Sa'], enemies: ['Mo'] },
    Ju: { friends: ['Su', 'Mo', 'Ma'], neutrals: ['Sa'],             enemies: ['Me', 'Ve'] },
    Ve: { friends: ['Me', 'Sa'],       neutrals: ['Ma', 'Ju'],       enemies: ['Su', 'Mo'] },
    Sa: { friends: ['Me', 'Ve'],       neutrals: ['Ju'],             enemies: ['Su', 'Mo', 'Ma'] }
  };

  // Deep Exaltation longitudes (degrees)
  const DEEP_EXALTATION_DEG = {
    Su: 10,   // Aries 10°
    Mo: 33,   // Taurus 3°
    Ma: 298,  // Capricorn 28°
    Me: 165,  // Virgo 15°
    Ju: 95,   // Cancer 5°
    Ve: 357,  // Pisces 27°
    Sa: 200   // Libra 20°
  };

  // Tajika Deeptamsha Orbs (degrees)
  const TAJIKA_ORBS = {
    Su: 15, Mo: 12, Ma: 8, Me: 7, Ju: 9, Ve: 7, Sa: 9
  };

  // Tajika Egyptian/Classical Hadda (Term) tables: [endDeg, lord] per sign 1..12
  const TAJIKA_HADDA = {
    1:  [[6, 'Ju'], [12, 'Ve'], [20, 'Me'], [25, 'Ma'], [30, 'Sa']],
    2:  [[8, 'Ve'], [14, 'Me'], [22, 'Ju'], [27, 'Sa'], [30, 'Ma']],
    3:  [[6, 'Me'], [12, 'Ju'], [17, 'Ve'], [24, 'Ma'], [30, 'Sa']],
    4:  [[7, 'Ma'], [13, 'Ve'], [19, 'Me'], [26, 'Ju'], [30, 'Sa']],
    5:  [[6, 'Ju'], [11, 'Ve'], [18, 'Sa'], [24, 'Me'], [30, 'Ma']],
    6:  [[7, 'Me'], [17, 'Ve'], [21, 'Ju'], [28, 'Ma'], [30, 'Sa']],
    7:  [[6, 'Sa'], [14, 'Me'], [21, 'Ju'], [28, 'Ve'], [30, 'Ma']],
    8:  [[7, 'Ma'], [11, 'Ve'], [19, 'Me'], [24, 'Ju'], [30, 'Sa']],
    9:  [[12, 'Ju'], [17, 'Ve'], [21, 'Me'], [26, 'Sa'], [30, 'Ma']],
    10: [[7, 'Me'], [14, 'Ju'], [22, 'Ve'], [26, 'Sa'], [30, 'Ma']],
    11: [[7, 'Me'], [13, 'Ve'], [20, 'Ju'], [25, 'Ma'], [30, 'Sa']],
    12: [[12, 'Ve'], [16, 'Ju'], [19, 'Me'], [28, 'Ma'], [30, 'Sa']]
  };

  // Tajika Tri-Rashi Pati (Day / Night) per sign 1..12
  const TRI_RASHI_PATI = {
    1:  { day: 'Su', night: 'Ju' },
    2:  { day: 'Ve', night: 'Mo' },
    3:  { day: 'Sa', night: 'Me' },
    4:  { day: 'Ve', night: 'Ma' },
    5:  { day: 'Ju', night: 'Su' },
    6:  { day: 'Mo', night: 'Ve' },
    7:  { day: 'Me', night: 'Sa' },
    8:  { day: 'Ma', night: 'Ve' },
    9:  { day: 'Sa', night: 'Sa' },
    10: { day: 'Ma', night: 'Ma' },
    11: { day: 'Ju', night: 'Ju' },
    12: { day: 'Mo', night: 'Mo' }
  };

  // Parashara BAV tables (fallback when chart.ashtakavarga is not precomputed)
  const BAV_TABLES = {
    Su: {
      Su: [1, 2, 4, 7, 8, 9, 10, 11], Mo: [3, 6, 10, 11], Ma: [1, 2, 4, 7, 8, 9, 10, 11],
      Me: [3, 5, 6, 9, 10, 11, 12], Ju: [5, 6, 9, 11], Ve: [6, 7, 12],
      Sa: [1, 2, 4, 7, 8, 9, 10, 11], Asc: [3, 4, 6, 10, 11, 12]
    },
    Mo: {
      Su: [3, 6, 7, 8, 10, 11], Mo: [1, 3, 6, 7, 10, 11], Ma: [2, 3, 5, 6, 9, 10, 11],
      Me: [1, 3, 4, 5, 7, 8, 10, 11], Ju: [1, 4, 7, 8, 10, 11, 12], Ve: [3, 4, 5, 7, 9, 10, 11],
      Sa: [3, 5, 6, 11], Asc: [3, 6, 10, 11]
    },
    Ma: {
      Su: [3, 5, 6, 10, 11], Mo: [3, 6, 11], Ma: [1, 2, 4, 7, 8, 10, 11],
      Me: [3, 5, 6, 11], Ju: [6, 10, 11, 12], Ve: [6, 8, 11, 12],
      Sa: [1, 4, 7, 8, 9, 10, 11], Asc: [1, 3, 6, 10, 11]
    },
    Me: {
      Su: [5, 6, 9, 11, 12], Mo: [2, 4, 6, 8, 10, 11], Ma: [1, 2, 4, 7, 8, 9, 10, 11],
      Me: [1, 3, 5, 6, 9, 10, 11, 12], Ju: [6, 8, 11, 12], Ve: [1, 2, 3, 4, 5, 8, 9, 11],
      Sa: [1, 2, 4, 7, 8, 9, 10, 11], Asc: [1, 2, 4, 6, 8, 10, 11]
    },
    Ju: {
      Su: [1, 2, 3, 4, 7, 8, 9, 10, 11], Mo: [2, 5, 7, 9, 11], Ma: [1, 2, 4, 7, 8, 10, 11],
      Me: [1, 2, 4, 5, 6, 9, 10, 11], Ju: [1, 2, 3, 4, 7, 8, 10, 11], Ve: [2, 5, 6, 9, 10, 11],
      Sa: [3, 5, 6, 12], Asc: [1, 2, 4, 5, 6, 7, 9, 10, 11]
    },
    Ve: {
      Su: [8, 11, 12], Mo: [1, 2, 3, 4, 5, 8, 9, 11, 12], Ma: [3, 5, 6, 9, 11, 12],
      Me: [3, 5, 6, 9, 11], Ju: [5, 8, 9, 10, 11], Ve: [1, 2, 3, 4, 5, 8, 9, 10, 11],
      Sa: [3, 4, 5, 8, 9, 10, 11], Asc: [1, 2, 3, 4, 5, 8, 9, 11]
    },
    Sa: {
      Su: [1, 2, 4, 7, 8, 10, 11], Mo: [3, 6, 11], Ma: [3, 5, 6, 10, 11, 12],
      Me: [6, 8, 9, 10, 11, 12], Ju: [5, 6, 11, 12], Ve: [6, 11, 12],
      Sa: [3, 5, 6, 11], Asc: [1, 3, 4, 6, 10, 11]
    }
  };

  // Shodhya Pinda Multipliers (Rashi Gunakara for signs 1..12, Graha Gunakara)
  const RASHI_GUNAKARA = [0, 7, 10, 8, 4, 10, 5, 7, 8, 9, 5, 11, 12];
  const GRAHA_GUNAKARA = { Su: 5, Mo: 5, Ma: 8, Me: 5, Ju: 10, Ve: 7, Sa: 5 };

  // Weekday metadata (0 = Sunday .. 6 = Saturday)
  const WEEKDAYS = [
    { idx: 0, en: 'Sunday',    hi: 'रविवार',  lord: 'Su', rahuSeg: 8, gulikaSeg: 7, yamaSeg: 5, mandiDayGhati: 26, mandiNightGhati: 10 },
    { idx: 1, en: 'Monday',    hi: 'सोमवार',  lord: 'Mo', rahuSeg: 2, gulikaSeg: 6, yamaSeg: 4, mandiDayGhati: 22, mandiNightGhati: 6  },
    { idx: 2, en: 'Tuesday',   hi: 'मंगलवार', lord: 'Ma', rahuSeg: 7, gulikaSeg: 5, yamaSeg: 3, mandiDayGhati: 18, mandiNightGhati: 2  },
    { idx: 3, en: 'Wednesday', hi: 'बुधवार',  lord: 'Me', rahuSeg: 5, gulikaSeg: 4, yamaSeg: 2, mandiDayGhati: 14, mandiNightGhati: 26 },
    { idx: 4, en: 'Thursday',  hi: 'गुरुवार', lord: 'Ju', rahuSeg: 6, gulikaSeg: 3, yamaSeg: 1, mandiDayGhati: 10, mandiNightGhati: 22 },
    { idx: 5, en: 'Friday',    hi: 'शुक्रवार', lord: 'Ve', rahuSeg: 4, gulikaSeg: 2, yamaSeg: 7, mandiDayGhati: 6,  mandiNightGhati: 18 },
    { idx: 6, en: 'Saturday',  hi: 'शनिवार',  lord: 'Sa', rahuSeg: 3, gulikaSeg: 1, yamaSeg: 6, mandiDayGhati: 2,  mandiNightGhati: 14 }
  ];

  // Classical Dagdha Rashis by Tithi (1..15, symmetric for Shukla/Krishna)
  const DAGDHA_RASHIS_BY_TITHI = {
    1:  [7, 10],  // Pratipada: Libra, Capricorn
    2:  [9, 12],  // Dwitiya: Sagittarius, Pisces
    3:  [10, 5],  // Tritiya: Capricorn, Leo
    4:  [2, 11],  // Chaturthi: Taurus, Aquarius
    5:  [3, 6],   // Panchami: Gemini, Virgo
    6:  [1, 5],   // Shashthi: Aries, Leo
    7:  [4, 9],   // Saptami: Cancer, Sagittarius
    8:  [3, 6],   // Ashtami: Gemini, Virgo
    9:  [5, 8],   // Navami: Leo, Scorpio
    10: [5, 8],   // Dashami: Leo, Scorpio
    11: [9, 12],  // Ekadashi: Sagittarius, Pisces
    12: [7, 10],  // Dwadashi: Libra, Capricorn
    13: [2, 5],   // Trayodashi: Taurus, Leo
    14: [3, 6, 9, 12], // Chaturdashi: Dual signs
    15: []        // Purnima / Amavasya: None
  };

  // Classical Ghat Chakra table keyed by Moon Rashi (1..12)
  const GHAT_CHAKRA_TABLE = {
    1:  { masa: 'Kartika',    tithi: 'Nanda (1, 6, 11)',  vara: 'Sunday',    nakshatra: 'Magha',           yoga: 'Vishkumbha', karana: 'Bava',     prahara: 1, chandra: 1,  lagna: 1  },
    2:  { masa: 'Margashirsha', tithi: 'Purna (5, 10, 15)', vara: 'Saturday', nakshatra: 'Hasta',          yoga: 'Atiganda',   karana: 'Kaulava',  prahara: 4, chandra: 6,  lagna: 2  },
    3:  { masa: 'Ashadha',    tithi: 'Bhadra (2, 7, 12)', vara: 'Monday',    nakshatra: 'Swati',           yoga: 'Shoola',     karana: 'Taitila',  prahara: 3, chandra: 11, lagna: 3  },
    4:  { masa: 'Pausha',     tithi: 'Bhadra (2, 7, 12)', vara: 'Wednesday', nakshatra: 'Anuradha',        yoga: 'Ganda',      karana: 'Gara',     prahara: 2, chandra: 4,  lagna: 4  },
    5:  { masa: 'Jyeshtha',   tithi: 'Jaya (3, 8, 13)',   vara: 'Saturday',  nakshatra: 'Moola',           yoga: 'Vyaghata',   karana: 'Vanija',   prahara: 1, chandra: 10, lagna: 5  },
    6:  { masa: 'Bhadrapada', tithi: 'Purna (5, 10, 15)', vara: 'Saturday',  nakshatra: 'Shravana',        yoga: 'Vajra',      karana: 'Vishti',   prahara: 1, chandra: 12, lagna: 6  },
    7:  { masa: 'Shravana',   tithi: 'Rikta (4, 9, 14)',  vara: 'Thursday',  nakshatra: 'Shatabhisha',     yoga: 'Vyatipata',  karana: 'Shakuni',  prahara: 4, chandra: 9,  lagna: 7  },
    8:  { masa: 'Ashwin',     tithi: 'Nanda (1, 6, 11)',  vara: 'Friday',    nakshatra: 'Revati',          yoga: 'Parigha',    karana: 'Chatushpada', prahara: 1, chandra: 2, lagna: 8 },
    9:  { masa: 'Vaishakha',  tithi: 'Jaya (3, 8, 13)',   vara: 'Friday',    nakshatra: 'Dhanishtha',      yoga: 'Vaidhriti',  karana: 'Naga',     prahara: 1, chandra: 3,  lagna: 9  },
    10: { masa: 'Chaitra',    tithi: 'Rikta (4, 9, 14)',  vara: 'Tuesday',   nakshatra: 'Rohini',          yoga: 'Vishkumbha', karana: 'Kintughna', prahara: 4, chandra: 5, lagna: 10 },
    11: { masa: 'Phalguna',   tithi: 'Jaya (3, 8, 13)',   vara: 'Thursday',  nakshatra: 'Ardra',           yoga: 'Atiganda',   karana: 'Bava',     prahara: 3, chandra: 9,  lagna: 11 },
    12: { masa: 'Magha',      tithi: 'Purna (5, 10, 15)', vara: 'Friday',    nakshatra: 'Ashlesha',        yoga: 'Shoola',     karana: 'Balava',   prahara: 4, chandra: 11, lagna: 12 }
  };

  // =========================================================================
  // 2. MATH & CHART EXTRACTION HELPERS (STRICTLY READ-ONLY)
  // =========================================================================
  function norm360(deg) {
    let x = Number(deg);
    if (!Number.isFinite(x)) return 0;
    x = x % 360;
    return x < 0 ? x + 360 : x;
  }

  function angularDiff(a, b) {
    const d = Math.abs(norm360(a) - norm360(b));
    return d > 180 ? 360 - d : d;
  }

  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function signFromLon(lon) {
    return Math.floor(norm360(lon) / 30) + 1;
  }

  function degInSign(lon) {
    return norm360(lon) % 30;
  }

  function houseFromSign(signNum, refSignNum) {
    return ((signNum - refSignNum + 12) % 12) + 1;
  }

  function getNakshatra27(lon) {
    const l = norm360(lon);
    const idx0 = Math.floor(l / NAK_SPAN_27) % 27;
    const offset = l - idx0 * NAK_SPAN_27;
    const pada = Math.min(4, Math.floor(offset / (NAK_SPAN_27 / 4)) + 1);
    const nak = NAKSHATRAS_27[idx0];
    return { ...nak, idx0, pada, degInNakshatra: round2(offset), pctRemaining: round2((1 - offset / NAK_SPAN_27) * 100) };
  }

  // 28-Nakshatra mapping (Abhijit spans 276°40' to 280°53'20" — last quarter of Uttara Ashadha to 1/15th of Shravana)
  function getNakshatra28(lon) {
    const l = norm360(lon);
    const abhijitStart = 276 + 40 / 60;       // 276.6667°
    const abhijitEnd = 280 + 53 / 60 + 20 / 3600; // 280.8889°
    if (l >= abhijitStart && l < abhijitEnd) {
      return { ...NAKSHATRAS_28[21], idx0: 21 };
    }
    const n27 = getNakshatra27(l);
    const idx0 = n27.idx0 < 21 ? n27.idx0 : n27.idx0 + 1;
    return { ...NAKSHATRAS_28[idx0], idx0 };
  }

  function calcD3Sign(lon) {
    const s = signFromLon(lon);
    const d = degInSign(lon);
    const part = Math.min(2, Math.floor(d / 10)); // 0, 1, 2 -> +0, +4, +8 signs
    return ((s - 1 + part * 4) % 12) + 1;
  }

  function calcD9Sign(lon) {
    const s = signFromLon(lon);
    const d = degInSign(lon);
    const part = Math.min(8, Math.floor(d / (30 / 9)));
    // Fire(1,5,9)->start 1; Earth(2,6,10)->start 10; Air(3,7,11)->start 7; Water(4,8,12)->start 4
    const startMap = { 1: 1, 5: 1, 9: 1, 2: 10, 6: 10, 10: 10, 3: 7, 7: 7, 11: 7, 4: 4, 8: 4, 12: 4 };
    return ((startMap[s] - 1 + part) % 12) + 1;
  }

  function getNaturalRelation(p1, p2) {
    if (p1 === p2) return 'Own';
    const tbl = NATURAL_FRIENDS[p1];
    if (!tbl) return 'Neutral';
    if (tbl.friends.includes(p2)) return 'Friend';
    if (tbl.enemies.includes(p2)) return 'Enemy';
    return 'Neutral';
  }

  function parseTimezoneOffsetMin(tz) {
    if (typeof tz === 'number' && Number.isFinite(tz)) {
      return Math.abs(tz) <= 14 ? Math.round(tz * 60) : Math.round(tz);
    }
    if (typeof tz === 'string') {
      const m = tz.trim().match(/^([+-])?(\d{1,2})(?::?(\d{2}))?$/);
      if (m) {
        const sign = m[1] === '-' ? -1 : 1;
        const hrs = parseInt(m[2], 10);
        const mins = m[3] ? parseInt(m[3], 10) : 0;
        return sign * (hrs * 60 + mins);
      }
      if (/ist|kolkata|india/i.test(tz)) return 330;
      if (/utc|gmt/i.test(tz)) return 0;
    }
    return 330; // Default IST
  }

  function formatMinutesHHMM(totalMinutes) {
    const m = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function parseHHMMToMinutes(str, fallbackMin) {
    if (typeof str === 'number' && Number.isFinite(str)) return str;
    if (typeof str === 'string') {
      const m = str.trim().match(/^(\d{1,2}):(\d{2})/);
      if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    }
    return fallbackMin;
  }

  function formatDMS(deg) {
    const d = norm360(deg);
    const whole = Math.floor(d);
    const minFloat = (d - whole) * 60;
    const mins = Math.floor(minFloat);
    const secs = Math.round((minFloat - mins) * 60);
    return `${whole}°${String(mins).padStart(2, '0')}'${String(secs === 60 ? 59 : secs).padStart(2, '0')}"`;
  }

  function extractChart(chart) {
    if (!chart || typeof chart !== 'object') {
      throw new Error('Pl9SpecializedVedic: valid chart object is required');
    }
    const rawLagna = chart.lagna || chart.ascendant || chart.Asc || {};
    const lagnaLon = Number.isFinite(rawLagna.longitudeDeg)
      ? norm360(rawLagna.longitudeDeg)
      : Number.isFinite(rawLagna.longitude)
        ? norm360(rawLagna.longitude)
        : Number.isFinite(rawLagna.signNum)
          ? norm360((rawLagna.signNum - 1) * 30 + (Number(rawLagna.signDegree) || 15))
          : 0;
    const lagnaSignNum = Number.isFinite(rawLagna.signNum) ? rawLagna.signNum : signFromLon(lagnaLon);
    const lagna = {
      longitudeDeg: lagnaLon,
      signNum: lagnaSignNum,
      signDegree: round2(degInSign(lagnaLon)),
      signEn: RASHIS[lagnaSignNum].en,
      signHi: RASHIS[lagnaSignNum].hi,
      lord: RASHIS[lagnaSignNum].lord,
      nakshatra: getNakshatra27(lagnaLon)
    };

    const srcPlanets = chart.planets || {};
    const planets = {};
    for (const code of PLANET_CODES_9) {
      const p = srcPlanets[code] || srcPlanets[code.toLowerCase()] || srcPlanets[PLANET_META[code].en] || null;
      if (!p) continue;
      const lon = Number.isFinite(p.longitudeDeg)
        ? norm360(p.longitudeDeg)
        : Number.isFinite(p.longitude)
          ? norm360(p.longitude)
          : Number.isFinite(p.signNum)
            ? norm360((p.signNum - 1) * 30 + (Number(p.signDegree) || 15))
            : 0;
      const sNum = Number.isFinite(p.signNum) ? p.signNum : signFromLon(lon);
      planets[code] = {
        code,
        en: PLANET_META[code].en,
        hi: PLANET_META[code].hi,
        longitudeDeg: lon,
        signNum: sNum,
        signDegree: round2(degInSign(lon)),
        signEn: RASHIS[sNum].en,
        signHi: RASHIS[sNum].hi,
        houseNumber: houseFromSign(sNum, lagnaSignNum),
        retrograde: Boolean(p.retrograde),
        speedDegPerDay: Number.isFinite(p.speedDegPerDay) ? p.speedDegPerDay : null,
        nakshatra: getNakshatra27(lon)
      };
    }

    const meta = chart.meta || {};
    let birthDateObj = null;
    if (meta.utcIso) {
      const d = new Date(meta.utcIso);
      if (!Number.isNaN(d.getTime())) birthDateObj = d;
    }
    if (!birthDateObj && meta.birthDate) {
      const timeStr = meta.birthTime || '12:00:00';
      const d = new Date(`${meta.birthDate}T${timeStr.length === 5 ? timeStr + ':00' : timeStr}Z`);
      if (!Number.isNaN(d.getTime())) birthDateObj = d;
    }

    return {
      lagna,
      planets,
      meta: {
        birthDate: meta.birthDate || (birthDateObj ? birthDateObj.toISOString().slice(0, 10) : null),
        birthTime: meta.birthTime || null,
        timezone: meta.timezone ?? '+05:30',
        timezoneOffsetMin: parseTimezoneOffsetMin(meta.timezone ?? '+05:30'),
        latitude: Number.isFinite(Number(meta.latitude)) ? Number(meta.latitude) : 24.65,
        longitude: Number.isFinite(Number(meta.longitude)) ? Number(meta.longitude) : 77.31,
        ayanamsaValue: Number.isFinite(Number(meta.ayanamsaValue)) ? Number(meta.ayanamsaValue) : 24.15,
        utcDate: birthDateObj
      },
      vargas: chart.vargas || null,
      ashtakavarga: chart.ashtakavarga || null
    };
  }

  // =========================================================================
  // 3. MODULE 1: VARSHAPHALA & TAJIKA
  // =========================================================================
  function getHaddaLord(signNum, degInSignVal) {
    const table = TAJIKA_HADDA[signNum] || TAJIKA_HADDA[1];
    for (const [endDeg, lord] of table) {
      if (degInSignVal < endDeg) return lord;
    }
    return table[table.length - 1][1];
  }

  function scoreTajikaDignity(planetCode, lordCode, maxPoints) {
    if (planetCode === lordCode) return maxPoints;
    const rel = getNaturalRelation(planetCode, lordCode);
    if (rel === 'Friend') return maxPoints * 0.75;
    if (rel === 'Neutral') return maxPoints * 0.5;
    return maxPoints * 0.25;
  }

  function computePanchaVargiyaBala(planets) {
    const results = {};
    for (const code of PLANET_CODES_7) {
      const p = planets[code];
      if (!p) continue;
      const rashiLord = RASHIS[p.signNum].lord;
      const kshetra = round2(scoreTajikaDignity(code, rashiLord, 30));

      const exaltDist = angularDiff(p.longitudeDeg, DEEP_EXALTATION_DEG[code]);
      const uchcha = round2(20 * (1 - exaltDist / 180));

      const haddaLord = getHaddaLord(p.signNum, p.signDegree);
      const hadda = round2(scoreTajikaDignity(code, haddaLord, 15));

      const d3Sign = calcD3Sign(p.longitudeDeg);
      const d3Lord = RASHIS[d3Sign].lord;
      const drekkana = round2(scoreTajikaDignity(code, d3Lord, 10));

      const d9Sign = calcD9Sign(p.longitudeDeg);
      const d9Lord = RASHIS[d9Sign].lord;
      const navamsha = round2(scoreTajikaDignity(code, d9Lord, 5));

      const rawSum = round2(kshetra + uchcha + hadda + drekkana + navamsha);
      const vishwapala = round2(rawSum / 4); // Classical Tajika scale: 0..20
      const strengthGrade = vishwapala >= 12 ? 'Purna (Strong)' : vishwapala >= 7 ? 'Madhyama (Moderate)' : 'Hina (Weak)';

      results[code] = {
        planetCode: code,
        en: PLANET_META[code].en,
        hi: PLANET_META[code].hi,
        kshetraBala: kshetra,
        uchchaBala: uchcha,
        haddaBala: hadda,
        haddaLord,
        drekkanaBala: drekkana,
        drekkanaLord: d3Lord,
        navamshaBala: navamsha,
        navamshaLord: d9Lord,
        rawSum,
        vishwapala,
        strengthGrade
      };
    }
    return results;
  }

  function getTajikaAspect(signA, signB) {
    const dist = houseFromSign(signB, signA); // 1..12
    if (dist === 1) return { hasAspect: true, type: 'Conjunction', nature: 'Friendly/Direct', houseDist: 1 };
    if (dist === 3 || dist === 11) return { hasAspect: true, type: 'Sextile (3/11)', nature: 'Friendly', houseDist: dist };
    if (dist === 5 || dist === 9) return { hasAspect: true, type: 'Trine (5/9)', nature: 'Friendly', houseDist: dist };
    if (dist === 4 || dist === 10) return { hasAspect: true, type: 'Square (4/10)', nature: 'Inimical', houseDist: dist };
    if (dist === 7) return { hasAspect: true, type: 'Opposition (7)', nature: 'Inimical', houseDist: 7 };
    return { hasAspect: false, type: 'None', nature: 'None', houseDist: dist };
  }

  // Classical speed order (fastest to slowest): Mo > Me > Ve > Su > Ma > Ju > Sa
  const TAJIKA_SPEED_RANK = { Mo: 1, Me: 2, Ve: 3, Su: 4, Ma: 5, Ju: 6, Sa: 7 };

  function detectTajikaYogas(planets, lagnaSignNum, munthaLord) {
    const ithasala = [];
    const ishrafa = [];
    const present = PLANET_CODES_7.filter((c) => Boolean(planets[c]));

    for (let i = 0; i < present.length; i++) {
      for (let j = i + 1; j < present.length; j++) {
        const c1 = present[i];
        const c2 = present[j];
        const p1 = planets[c1];
        const p2 = planets[c2];
        const asp = getTajikaAspect(p1.signNum, p2.signNum);
        if (!asp.hasAspect) continue;

        const faster = TAJIKA_SPEED_RANK[c1] < TAJIKA_SPEED_RANK[c2] ? p1 : p2;
        const slower = faster === p1 ? p2 : p1;
        const degDiff = round2(slower.signDegree - faster.signDegree); // >0 => faster behind slower (applying)
        const meanOrb = round2((TAJIKA_ORBS[c1] + TAJIKA_ORBS[c2]) / 2);

        if (Math.abs(degDiff) <= meanOrb) {
          if (degDiff >= 0) {
            const subtype = degDiff <= 1 ? 'Vartamana (Exact/Present)' : 'Purna (Applying)';
            ithasala.push({
              yoga: 'Ithasala',
              subtype,
              fasterPlanet: faster.code,
              slowerPlanet: slower.code,
              aspectType: asp.type,
              aspectNature: asp.nature,
              degreeGap: degDiff,
              meanOrb
            });
          } else {
            ishrafa.push({
              yoga: 'Ishrafa',
              fasterPlanet: faster.code,
              slowerPlanet: slower.code,
              aspectType: asp.type,
              aspectNature: asp.nature,
              degreeGap: round2(Math.abs(degDiff)),
              meanOrb
            });
          }
        }
      }
    }

    // Kamboola: Moon in Ithasala with two planets (especially Lagna Lord & Muntha/Karya Lord)
    const kamboola = [];
    const moonIthasalas = ithasala.filter((y) => y.fasterPlanet === 'Mo' || y.slowerPlanet === 'Mo');
    const lagnaLord = RASHIS[lagnaSignNum].lord;
    if (moonIthasalas.length >= 2) {
      const partners = moonIthasalas.map((y) => (y.fasterPlanet === 'Mo' ? y.slowerPlanet : y.fasterPlanet));
      const involvesKeyLords = partners.includes(lagnaLord) || (munthaLord && partners.includes(munthaLord));
      kamboola.push({
        yoga: 'Kamboola',
        moonPartners: partners,
        involvesLagnaOrMunthaLord: Boolean(involvesKeyLords),
        note: involvesKeyLords
          ? 'Strong Kamboola involving Moon and key Varsha significators (Lagna/Muntha Lord).'
          : 'General Kamboola formed by Moon transferring applying aspect across multiple planets.'
      });
    }

    // Nakta (Transfer of Light): A faster planet C separates (Ishrafa) from A and applies (Ithasala) to B
    const nakta = [];
    for (const sep of ishrafa) {
      for (const app of ithasala) {
        if (sep.fasterPlanet === app.fasterPlanet && sep.slowerPlanet !== app.slowerPlanet) {
          nakta.push({
            yoga: 'Nakta',
            transferPlanet: sep.fasterPlanet,
            fromPlanet: sep.slowerPlanet,
            toPlanet: app.slowerPlanet,
            note: `${sep.fasterPlanet} transfers light from ${sep.slowerPlanet} (separating) to ${app.slowerPlanet} (applying).`
          });
        }
      }
    }

    // Yamaya (Collection of Light): Two faster planets both apply (Ithasala) to the same slower planet
    const yamaya = [];
    const bySlower = {};
    for (const app of ithasala) {
      if (!bySlower[app.slowerPlanet]) bySlower[app.slowerPlanet] = [];
      bySlower[app.slowerPlanet].push(app.fasterPlanet);
    }
    for (const [collector, appliers] of Object.entries(bySlower)) {
      if (appliers.length >= 2) {
        yamaya.push({
          yoga: 'Yamaya',
          collectorPlanet: collector,
          applyingPlanets: appliers,
          note: `${collector} collects light from ${appliers.join(', ')}.`
        });
      }
    }

    return {
      ithasala,
      ishrafa,
      kamboola,
      nakta,
      yamaya,
      totalCount: ithasala.length + ishrafa.length + kamboola.length + nakta.length + yamaya.length
    };
  }

  function computeMuddaDasha(moonLon, ageYears, approxStartDate) {
    const nak = getNakshatra27(moonLon);
    const startIdx = (VIMSHOTTARI_ORDER.indexOf(nak.lord) + Math.max(0, ageYears)) % 9;
    const totalDays = 365.25;
    const periods = [];
    let cursorDays = 0;
    const baseMs = approxStartDate instanceof Date && !Number.isNaN(approxStartDate.getTime())
      ? approxStartDate.getTime()
      : null;

    for (let i = 0; i < 9; i++) {
      const planetCode = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const vimYears = VIMSHOTTARI_YEARS[planetCode];
      const days = (vimYears / 120) * totalDays;
      const startOffset = cursorDays;
      const endOffset = cursorDays + days;
      periods.push({
        order: i + 1,
        planetCode,
        en: PLANET_META[planetCode].en,
        hi: PLANET_META[planetCode].hi,
        vimshottariYears: vimYears,
        days: round2(days),
        startOffsetDays: round2(startOffset),
        endOffsetDays: round2(endOffset),
        approxStartDate: baseMs ? new Date(baseMs + startOffset * MS_PER_DAY).toISOString().slice(0, 10) : null,
        approxEndDate: baseMs ? new Date(baseMs + endOffset * MS_PER_DAY).toISOString().slice(0, 10) : null
      });
      cursorDays = endOffset;
    }

    return {
      totalDays,
      startingLord: periods[0].planetCode,
      basis: '365.25-day annual Vimshottari proportion shifted by completed ageYears from natal Moon Nakshatra lord',
      periods
    };
  }

  function computeVarshaphala(chart, targetYear, options = {}) {
    const { relocatedPlace = null } = options || {};
    const parsed = extractChart(chart);
    const { lagna, planets, meta } = parsed;

    const birthYear = meta.birthDate ? parseInt(meta.birthDate.slice(0, 4), 10) : new Date().getFullYear();
    const resolvedTargetYear = Number.isFinite(Number(targetYear)) ? Number(targetYear) : new Date().getFullYear();
    const ageYears = Math.max(0, resolvedTargetYear - birthYear);
    const runningYear = ageYears + 1;

    // Exact Muntha formula: ((lagnaSign - 1 + ageYears) % 12) + 1
    const munthaSignNum = ((lagna.signNum - 1 + ageYears) % 12) + 1;
    const munthaSign = RASHIS[munthaSignNum];
    const munthaLord = munthaSign.lord;
    const munthaHouseFromNatalLagna = houseFromSign(munthaSignNum, lagna.signNum);

    // Approximate Solar Return window (sidereal year = 365.256363 days -> ~6h 9m 9.5s advance per year)
    const SIDEREAL_YEAR_DAYS = 365.256363;
    const approxShiftDays = ageYears * (SIDEREAL_YEAR_DAYS - 365);
    let approxSolarReturnDate = null;
    if (meta.utcDate) {
      approxSolarReturnDate = new Date(meta.utcDate.getTime() + ageYears * SIDEREAL_YEAR_DAYS * MS_PER_DAY);
    } else if (meta.birthDate) {
      approxSolarReturnDate = new Date(`${resolvedTargetYear}-${meta.birthDate.slice(5, 10)}T12:00:00Z`);
    }

    // Approximate Varsha Lagna shift (mean solar-time advance ~91.31° per sidereal year + relocation longitude shift)
    let relocLonShiftDeg = 0;
    if (relocatedPlace && Number.isFinite(Number(relocatedPlace.longitude))) {
      relocLonShiftDeg = Number(relocatedPlace.longitude) - meta.longitude;
    }
    const approxVarshaLagnaLon = norm360(lagna.longitudeDeg + ageYears * 91.3106 + relocLonShiftDeg);
    const approxVarshaLagnaSignNum = signFromLon(approxVarshaLagnaLon);
    const approxVarshaLagnaLord = RASHIS[approxVarshaLagnaSignNum].lord;

    // Day/Night determination from birth time (or 12:00 fallback)
    const birthMin = parseHHMMToMinutes(meta.birthTime, 720);
    const isDaytime = birthMin >= 360 && birthMin < 1080;

    // Pancha-Vargiya Bala (evaluated on available planetary positions)
    const panchaVargiyaBala = computePanchaVargiyaBala(planets);

    // Year Lord (Varshesh) 5 Panchadhikari Candidates
    const triRashiPati = isDaytime ? TRI_RASHI_PATI[approxVarshaLagnaSignNum].day : TRI_RASHI_PATI[approxVarshaLagnaSignNum].night;
    const dinRashiSign = isDaytime ? (planets.Su ? planets.Su.signNum : lagna.signNum) : (planets.Mo ? planets.Mo.signNum : lagna.signNum);
    const dinRatriPati = RASHIS[dinRashiSign].lord;

    const rawCandidates = [
      { role: 'Muntha Lord',       planetCode: munthaLord },
      { role: 'Natal Lagna Lord',  planetCode: lagna.lord },
      { role: 'Varsha Lagna Lord (Approx)', planetCode: approxVarshaLagnaLord },
      { role: 'Tri-Rashi Pati',    planetCode: triRashiPati },
      { role: 'Din-Ratri Pati',    planetCode: dinRatriPati }
    ];

    const seenMap = {};
    for (const c of rawCandidates) {
      if (!seenMap[c.planetCode]) {
        const pvb = panchaVargiyaBala[c.planetCode];
        const pObj = planets[c.planetCode];
        const aspectToApproxLagna = pObj ? getTajikaAspect(pObj.signNum, approxVarshaLagnaSignNum) : { hasAspect: false, type: 'Unknown' };
        seenMap[c.planetCode] = {
          planetCode: c.planetCode,
          en: PLANET_META[c.planetCode].en,
          hi: PLANET_META[c.planetCode].hi,
          roles: [c.role],
          vishwapala: pvb ? pvb.vishwapala : 0,
          strengthGrade: pvb ? pvb.strengthGrade : 'Unknown',
          aspectsVarshaLagnaApprox: aspectToApproxLagna.hasAspect,
          aspectType: aspectToApproxLagna.type
        };
      } else {
        seenMap[c.planetCode].roles.push(c.role);
      }
    }

    const varsheshCandidates = Object.values(seenMap).sort((a, b) => {
      if (a.aspectsVarshaLagnaApprox !== b.aspectsVarshaLagnaApprox) {
        return a.aspectsVarshaLagnaApprox ? -1 : 1;
      }
      return b.vishwapala - a.vishwapala;
    });
    const selectedVarshesh = varsheshCandidates[0] || null;

    // Tajika Yogas
    const tajikaYogas = detectTajikaYogas(planets, approxVarshaLagnaSignNum, munthaLord);

    // Mudda Dasha
    const moonLon = planets.Mo ? planets.Mo.longitudeDeg : lagna.longitudeDeg;
    const muddaDasha = computeMuddaDasha(moonLon, ageYears, approxSolarReturnDate);

    // Muntha house quality
    let munthaQuality = 'Mixed';
    if ([9, 10, 11].includes(munthaHouseFromNatalLagna)) munthaQuality = 'Highly Auspicious (Bhagya/Karma/Labha)';
    else if ([1, 2, 3, 5].includes(munthaHouseFromNatalLagna)) munthaQuality = 'Favorable';
    else if ([6, 8, 12].includes(munthaHouseFromNatalLagna)) munthaQuality = 'Challenging (Dusthana — requires caution)';

    return {
      birthYear,
      targetYear: resolvedTargetYear,
      completedAgeYears: ageYears,
      runningYear,
      varshaLabel: `Varsha ${runningYear} (Age ${ageYears} → ${ageYears + 1})`,
      ephemerisNotice: {
        solarReturnStatus: 'REQUIRES_LIVE_EPHEMERIS_FOR_EXACT_VARSHA_LAGNA',
        exactSolarReturnCalculatedOffline: false,
        note: 'Muntha, Mudda Dasha proportions, and Pancha-Vargiya Bala formulas are exact. Exact Solar Return instant, Varsha Lagna degree, and Solar Return planetary longitudes require live Swiss Ephemeris recalculation when the Sun returns to its exact natal sidereal longitude.'
      },
      approxSolarReturnWindow: {
        approxUtcDate: approxSolarReturnDate ? approxSolarReturnDate.toISOString().slice(0, 10) : null,
        cumulativeSiderealShiftDays: round2(approxShiftDays),
        relocatedPlaceApplied: relocatedPlace ? {
          name: relocatedPlace.name || 'Relocated Place',
          latitude: relocatedPlace.latitude,
          longitude: relocatedPlace.longitude,
          longitudeShiftDeg: round2(relocLonShiftDeg)
        } : null,
        approxVarshaLagna: {
          approximate: true,
          signNum: approxVarshaLagnaSignNum,
          signEn: RASHIS[approxVarshaLagnaSignNum].en,
          signHi: RASHIS[approxVarshaLagnaSignNum].hi,
          lord: approxVarshaLagnaLord,
          longitudeDeg: round2(approxVarshaLagnaLon)
        }
      },
      muntha: {
        signNum: munthaSignNum,
        signEn: munthaSign.en,
        signHi: munthaSign.hi,
        lord: munthaLord,
        lordEn: PLANET_META[munthaLord].en,
        lordHi: PLANET_META[munthaLord].hi,
        houseFromNatalLagna: munthaHouseFromNatalLagna,
        houseFromApproxVarshaLagna: houseFromSign(munthaSignNum, approxVarshaLagnaSignNum),
        quality: munthaQuality
      },
      varshesh: {
        preliminaryYearLord: selectedVarshesh ? selectedVarshesh.planetCode : null,
        preliminaryYearLordEn: selectedVarshesh ? selectedVarshesh.en : null,
        preliminaryYearLordHi: selectedVarshesh ? selectedVarshesh.hi : null,
        requiresLiveEphemerisConfirmation: true,
        candidates: varsheshCandidates
      },
      panchaVargiyaBala,
      tajikaYogas,
      muddaDasha
    };
  }

  // =========================================================================
  // 4. MODULE 2A: ASHTAKAVARGA REDUCTIONS (TRIKONA & EKADHIPATYA SHODHANA)
  // =========================================================================
  function computeFallbackBav(lagnaSignNum, planets) {
    const refSign = { Asc: lagnaSignNum };
    for (const c of PLANET_CODES_7) {
      refSign[c] = planets[c] ? planets[c].signNum : lagnaSignNum;
    }
    const bavBySign = {};
    const savBySign = new Array(12).fill(0);
    for (const pCode of PLANET_CODES_7) {
      const arr = new Array(12).fill(0);
      const rules = BAV_TABLES[pCode];
      for (const [contrib, relHouses] of Object.entries(rules)) {
        const baseSign = refSign[contrib];
        for (const h of relHouses) {
          const targetIdx = (baseSign - 1 + (h - 1)) % 12;
          arr[targetIdx] += 1;
        }
      }
      bavBySign[pCode] = arr;
      for (let i = 0; i < 12; i++) savBySign[i] += arr[i];
    }
    return { bavBySign, savBySign };
  }

  function applyTrikonaShodhana(arr12) {
    const out = arr12.slice(0, 12);
    const trines = [[0, 4, 8], [1, 5, 9], [2, 6, 10], [3, 7, 11]];
    for (const [a, b, c] of trines) {
      const va = out[a];
      const vb = out[b];
      const vc = out[c];
      if (va === vb && vb === vc) {
        out[a] = 0; out[b] = 0; out[c] = 0;
      } else {
        const minVal = Math.min(va, vb, vc);
        if (minVal > 0) {
          out[a] -= minVal;
          out[b] -= minVal;
          out[c] -= minVal;
        }
      }
    }
    return out;
  }

  function applyEkadhipatyaShodhana(trikonaArr12, occupiedSignSet) {
    const out = trikonaArr12.slice(0, 12);
    // Dual-lordship pairs (0-indexed): Ma(0,7), Ve(1,6), Me(2,5), Ju(8,11), Sa(9,10)
    const pairs = [[0, 7], [1, 6], [2, 5], [8, 11], [9, 10]];
    for (const [i, j] of pairs) {
      const vi = out[i];
      const vj = out[j];
      if (vi === 0 || vj === 0) continue;
      const occI = occupiedSignSet.has(i + 1);
      const occJ = occupiedSignSet.has(j + 1);

      if (occI && occJ) {
        // Both occupied: no reduction
        continue;
      } else if (occI && !occJ) {
        // i occupied, j empty
        out[j] = vj <= vi ? 0 : vi;
      } else if (!occI && occJ) {
        // j occupied, i empty
        out[i] = vi <= vj ? 0 : vj;
      } else {
        // Both empty
        if (vi === vj) {
          out[i] = 0; out[j] = 0;
        } else if (vi > vj) {
          out[i] = vj;
        } else {
          out[j] = vi;
        }
      }
    }
    return out;
  }

  function computeAshtakavargaReductions(chart) {
    const parsed = extractChart(chart);
    const { lagna, planets, ashtakavarga } = parsed;

    const base = (ashtakavarga && ashtakavarga.bavBySign)
      ? {
          bavBySign: Object.fromEntries(PLANET_CODES_7.map((c) => [c, (ashtakavarga.bavBySign[c] || new Array(12).fill(0)).slice(0, 12)])),
          savBySign: (ashtakavarga.savBySign || new Array(12).fill(0)).slice(0, 12)
        }
      : computeFallbackBav(lagna.signNum, planets);

    // Signs occupied by the 7 classical planets
    const occupiedSigns = new Set();
    for (const c of PLANET_CODES_7) {
      if (planets[c]) occupiedSigns.add(planets[c].signNum);
    }

    const trikonaBav = {};
    const ekadhipatyaBav = {};
    const shodhyaPinda = {};
    const trikonaSavFromBav = new Array(12).fill(0);
    const ekadhipatyaSavFromBav = new Array(12).fill(0);

    for (const c of PLANET_CODES_7) {
      const raw = base.bavBySign[c];
      const tri = applyTrikonaShodhana(raw);
      const eka = applyEkadhipatyaShodhana(tri, occupiedSigns);
      trikonaBav[c] = tri;
      ekadhipatyaBav[c] = eka;

      let rashiPinda = 0;
      for (let i = 0; i < 12; i++) {
        trikonaSavFromBav[i] += tri[i];
        ekadhipatyaSavFromBav[i] += eka[i];
        rashiPinda += eka[i] * RASHI_GUNAKARA[i + 1];
      }

      let grahaPinda = 0;
      for (const pCode of PLANET_CODES_7) {
        if (!planets[pCode]) continue;
        const pSignIdx = planets[pCode].signNum - 1;
        grahaPinda += eka[pSignIdx] * GRAHA_GUNAKARA[pCode];
      }

      shodhyaPinda[c] = {
        rashiPinda,
        grahaPinda,
        totalPinda: rashiPinda + grahaPinda
      };
    }

    // Direct Trikona & Ekadhipatya reduction on SAV as well
    const savTrikonaDirect = applyTrikonaShodhana(base.savBySign);
    const savEkadhipatyaDirect = applyEkadhipatyaShodhana(savTrikonaDirect, occupiedSigns);

    const sumArr = (a) => a.reduce((s, v) => s + v, 0);

    return {
      source: ashtakavarga && ashtakavarga.bavBySign ? 'chart.ashtakavarga' : 'computed_parashara_bav',
      raw: {
        bavBySign: base.bavBySign,
        savBySign: base.savBySign,
        savTotal: sumArr(base.savBySign)
      },
      trikonaShodhana: {
        bavBySign: trikonaBav,
        savSumOfReducedBav: trikonaSavFromBav,
        savDirectReduced: savTrikonaDirect,
        savSumTotal: sumArr(trikonaSavFromBav),
        savDirectTotal: sumArr(savTrikonaDirect)
      },
      ekadhipatyaShodhana: {
        bavBySign: ekadhipatyaBav,
        savSumOfReducedBav: ekadhipatyaSavFromBav,
        savDirectReduced: savEkadhipatyaDirect,
        savSumTotal: sumArr(ekadhipatyaSavFromBav),
        savDirectTotal: sumArr(savEkadhipatyaDirect)
      },
      shodhyaPinda,
      occupiedSigns: Array.from(occupiedSigns).sort((a, b) => a - b)
    };
  }

  // =========================================================================
  // 5. MODULE 2B: 6 CLASSICAL CHAKRAS
  // =========================================================================
  function buildSarvatobhadraChakra(lagna, planets) {
    // 28 Nakshatras placed on the 4 outer edges of the 9x9 SBC grid (7 per side)
    // Order starts at Krittika (idx0=2 in NAKSHATRAS_28):
    // Top (row 0, col 1..7): Krittika..Ashlesha (7)
    // Right (col 8, row 1..7): Magha..Vishakha (7)
    // Bottom (row 8, col 7..1): Anuradha..Shravana incl. Abhijit (7)
    // Left (col 0, row 7..1): Dhanishtha..Bharani (7)
    const sbcOrder = [];
    for (let i = 0; i < 28; i++) {
      sbcOrder.push(NAKSHATRAS_28[(2 + i) % 28]);
    }

    const grid = Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => ({ type: 'empty', label: '' })));
    const nakPositions = {};

    // 4 Corner Vowels
    grid[0][0] = { type: 'vowel', label: 'अ/आ (A/Aa)' };
    grid[0][8] = { type: 'vowel', label: 'इ/ई (I/Ee)' };
    grid[8][8] = { type: 'vowel', label: 'उ/ऊ (U/Oo)' };
    grid[8][0] = { type: 'vowel', label: 'ए/ऐ (E/Ai)' };

    // Top edge: indices 0..6 -> (0, 1..7)
    for (let k = 0; k < 7; k++) {
      grid[0][1 + k] = { type: 'nakshatra', nakshatra: sbcOrder[k].en, hi: sbcOrder[k].hi, idx28: sbcOrder[k].idx };
      nakPositions[sbcOrder[k].en] = { r: 0, c: 1 + k, side: 'North' };
    }
    // Right edge: indices 7..13 -> (1..7, 8)
    for (let k = 0; k < 7; k++) {
      grid[1 + k][8] = { type: 'nakshatra', nakshatra: sbcOrder[7 + k].en, hi: sbcOrder[7 + k].hi, idx28: sbcOrder[7 + k].idx };
      nakPositions[sbcOrder[7 + k].en] = { r: 1 + k, c: 8, side: 'East' };
    }
    // Bottom edge: indices 14..20 -> (8, 7..1)
    for (let k = 0; k < 7; k++) {
      grid[8][7 - k] = { type: 'nakshatra', nakshatra: sbcOrder[14 + k].en, hi: sbcOrder[14 + k].hi, idx28: sbcOrder[14 + k].idx };
      nakPositions[sbcOrder[14 + k].en] = { r: 8, c: 7 - k, side: 'South' };
    }
    // Left edge: indices 21..27 -> (7..1, 0)
    for (let k = 0; k < 7; k++) {
      grid[7 - k][0] = { type: 'nakshatra', nakshatra: sbcOrder[21 + k].en, hi: sbcOrder[21 + k].hi, idx28: sbcOrder[21 + k].idx };
      nakPositions[sbcOrder[21 + k].en] = { r: 7 - k, c: 0, side: 'West' };
    }

    // Ring 2 (20 Consonants)
    const consonants = ['क', 'ख', 'ग', 'घ', 'च', 'छ', 'ज', 'झ', 'ट', 'ठ', 'ड', 'ढ', 'त', 'थ', 'द', 'ध', 'प', 'फ', 'ब', 'भ'];
    const ring2Coords = [
      [1, 2], [1, 3], [1, 4], [1, 5], [1, 6],
      [2, 7], [3, 7], [4, 7], [5, 7], [6, 7],
      [7, 6], [7, 5], [7, 4], [7, 3], [7, 2],
      [6, 1], [5, 1], [4, 1], [3, 1], [2, 1]
    ];
    ring2Coords.forEach(([r, c], i) => {
      grid[r][c] = { type: 'consonant', label: consonants[i] };
    });
    // Inner corner vowels on Ring 2
    grid[1][1] = { type: 'vowel', label: 'ऋ' };
    grid[1][7] = { type: 'vowel', label: 'ॠ' };
    grid[7][7] = { type: 'vowel', label: 'ऌ' };
    grid[7][1] = { type: 'vowel', label: 'ॡ' };

    // Ring 3 (12 Rashis)
    const rashiCoords = [
      [2, 3], [2, 4], [2, 5],
      [3, 6], [4, 6], [5, 6],
      [6, 5], [6, 4], [6, 3],
      [5, 2], [4, 2], [3, 2]
    ];
    rashiCoords.forEach(([r, c], i) => {
      grid[r][c] = { type: 'rashi', signNum: i + 1, label: RASHIS[i + 1].hi, en: RASHIS[i + 1].en };
    });
    grid[2][2] = { type: 'vowel', label: 'ओ' };
    grid[2][6] = { type: 'vowel', label: 'औ' };
    grid[6][6] = { type: 'vowel', label: 'अं' };
    grid[6][2] = { type: 'vowel', label: 'अः' };

    // Center 3x3 (Tithi & Vara groups)
    const tithiGroups = [
      [3, 4, 'Nanda (1,6,11)'], [4, 5, 'Bhadra (2,7,12)'],
      [5, 4, 'Jaya (3,8,13)'],  [4, 3, 'Rikta (4,9,14)'],
      [4, 4, 'Purna (5,10,15)']
    ];
    for (const [r, c, label] of tithiGroups) {
      grid[r][c] = { type: 'tithi_group', label };
    }
    grid[3][3] = { type: 'vara', label: 'Sun/Tue' };
    grid[3][5] = { type: 'vara', label: 'Mon/Wed' };
    grid[5][5] = { type: 'vara', label: 'Thu' };
    grid[5][3] = { type: 'vara', label: 'Fri/Sat' };

    // Compute 3 classical SBC Vedhas (Front/Sammukha, Left/Vama, Right/Dakshina) from grid rays
    function traceRayToEdge(r, c, dr, dc) {
      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < 9 && nc >= 0 && nc < 9) {
        if (grid[nr][nc].type === 'nakshatra') return grid[nr][nc].nakshatra;
        nr += dr;
        nc += dc;
      }
      return null;
    }

    function getSbcVedhas(nakName) {
      const pos = nakPositions[nakName];
      if (!pos) return { sammukha: null, vama: null, dakshina: null };
      const { r, c, side } = pos;
      if (side === 'North') {
        return { sammukha: traceRayToEdge(r, c, 1, 0), vama: traceRayToEdge(r, c, 1, 1), dakshina: traceRayToEdge(r, c, 1, -1) };
      }
      if (side === 'East') {
        return { sammukha: traceRayToEdge(r, c, 0, -1), vama: traceRayToEdge(r, c, 1, -1), dakshina: traceRayToEdge(r, c, -1, -1) };
      }
      if (side === 'South') {
        return { sammukha: traceRayToEdge(r, c, -1, 0), vama: traceRayToEdge(r, c, -1, -1), dakshina: traceRayToEdge(r, c, -1, 1) };
      }
      return { sammukha: traceRayToEdge(r, c, 0, 1), vama: traceRayToEdge(r, c, -1, 1), dakshina: traceRayToEdge(r, c, 1, 1) };
    }

    const janmaNak28 = planets.Mo ? getNakshatra28(planets.Mo.longitudeDeg) : getNakshatra28(lagna.longitudeDeg);
    const planetaryVedhas = [];
    const janmaVedhaHits = [];

    for (const code of PLANET_CODES_9) {
      const p = planets[code];
      if (!p) continue;
      const n28 = getNakshatra28(p.longitudeDeg);
      const vedhas = getSbcVedhas(n28.en);
      const nature = PLANET_META[code].benefic ? 'Shubha (Benefic)' : 'Papa (Malefic)';
      const hitsJanma = Object.values(vedhas).includes(janmaNak28.en);
      planetaryVedhas.push({
        planetCode: code,
        nakshatra28: n28.en,
        retrograde: p.retrograde,
        nature,
        vedhas,
        piercesJanmaNakshatra: hitsJanma
      });
      if (hitsJanma) {
        janmaVedhaHits.push({ planetCode: code, nature, fromNakshatra: n28.en });
      }
    }

    return {
      gridSize: '9x9',
      janmaNakshatra28: janmaNak28.en,
      grid,
      planetaryVedhas,
      janmaVedhaHits
    };
  }

  function buildKotaChakra(lagna, planets) {
    const moonLon = planets.Mo ? planets.Mo.longitudeDeg : lagna.longitudeDeg;
    const moonSign = planets.Mo ? planets.Mo.signNum : lagna.signNum;
    const janmaNak28 = getNakshatra28(moonLon);
    const startIdx = janmaNak28.idx0;

    // 4 Fortress Zones across 28 Nakshatras (4 + 8 + 8 + 8 = 28)
    const zones = {
      Stambha: { nameHi: 'स्तम्भ (Inner Pillar)', nakshatras: [], planets: [] },
      Madhya:  { nameHi: 'मध्य (Middle Fort)',   nakshatras: [], planets: [] },
      Prakara: { nameHi: 'प्राकार (Boundary Wall)', nakshatras: [], planets: [] },
      Bahya:   { nameHi: 'बाह्य (Outer Zone)',    nakshatras: [], planets: [] }
    };
    const nakToZone = {};

    for (let offset = 0; offset < 28; offset++) {
      const nak = NAKSHATRAS_28[(startIdx + offset) % 28];
      const mod7 = offset % 7;
      let zoneKey = 'Bahya';
      if (mod7 === 0) zoneKey = 'Stambha';
      else if (mod7 === 1 || mod7 === 6) zoneKey = 'Madhya';
      else if (mod7 === 2 || mod7 === 5) zoneKey = 'Prakara';
      zones[zoneKey].nakshatras.push(nak.en);
      nakToZone[nak.en] = zoneKey;
    }

    for (const code of PLANET_CODES_9) {
      const p = planets[code];
      if (!p) continue;
      const n28 = getNakshatra28(p.longitudeDeg);
      const z = nakToZone[n28.en] || 'Bahya';
      zones[z].planets.push({
        planetCode: code,
        en: p.en,
        hi: p.hi,
        nakshatra28: n28.en,
        benefic: PLANET_META[code].benefic
      });
    }

    const kotaSwami = RASHIS[moonSign].lord;
    const innerMalefics = [...zones.Stambha.planets, ...zones.Madhya.planets].filter((p) => !p.benefic);
    const innerBenefics = [...zones.Stambha.planets, ...zones.Madhya.planets].filter((p) => p.benefic);

    return {
      janmaNakshatra28: janmaNak28.en,
      kotaSwami,
      kotaSwamiEn: PLANET_META[kotaSwami].en,
      zones,
      assessment: innerMalefics.length > innerBenefics.length
        ? 'Malefic pressure in Stambha/Madhya — fortify inner resilience during adverse transits.'
        : 'Benefic protection in Stambha/Madhya — strong inner fortress stability.'
    };
  }

  function buildSanghattaChakra(lagna, planets) {
    // 28-Nakshatra Sanghatta grouping (4 quadrants x 7, detecting mutual confluence/collision)
    const byNak = {};
    for (const code of PLANET_CODES_9) {
      const p = planets[code];
      if (!p) continue;
      const n28 = getNakshatra28(p.longitudeDeg);
      if (!byNak[n28.en]) byNak[n28.en] = [];
      byNak[n28.en].push(code);
    }

    const activeConfluences = [];
    for (const [nakName, codes] of Object.entries(byNak)) {
      if (codes.length >= 2) {
        activeConfluences.push({
          nakshatra28: nakName,
          planets: codes,
          type: 'Direct Nakshatra Sanghatta'
        });
      }
    }

    // Opposite/15th Nakshatra Sanghatta (mirror pairs across the 28-Nakshatra wheel)
    const mirrorSanghatta = [];
    const presentCodes = PLANET_CODES_9.filter((c) => Boolean(planets[c]));
    for (let i = 0; i < presentCodes.length; i++) {
      for (let j = i + 1; j < presentCodes.length; j++) {
        const n1 = getNakshatra28(planets[presentCodes[i]].longitudeDeg);
        const n2 = getNakshatra28(planets[presentCodes[j]].longitudeDeg);
        const diff = Math.abs(n1.idx0 - n2.idx0);
        if (diff === 14) {
          mirrorSanghatta.push({
            planets: [presentCodes[i], presentCodes[j]],
            nakshatras: [n1.en, n2.en],
            type: 'Opposite 15th-Nakshatra Sanghatta'
          });
        }
      }
    }

    return {
      janmaNakshatra28: planets.Mo ? getNakshatra28(planets.Mo.longitudeDeg).en : getNakshatra28(lagna.longitudeDeg).en,
      nakshatraOccupancy: byNak,
      activeConfluences,
      mirrorSanghatta
    };
  }

  function buildSudarshanChakra(lagna, planets) {
    const lagnaSign = lagna.signNum;
    const moonSign = planets.Mo ? planets.Mo.signNum : lagnaSign;
    const sunSign = planets.Su ? planets.Su.signNum : lagnaSign;

    const planetsInSign = (sNum) => PLANET_CODES_9.filter((c) => planets[c] && planets[c].signNum === sNum);

    const rings = [];
    for (let h = 1; h <= 12; h++) {
      const lSign = ((lagnaSign - 1 + (h - 1)) % 12) + 1;
      const mSign = ((moonSign - 1 + (h - 1)) % 12) + 1;
      const sSign = ((sunSign - 1 + (h - 1)) % 12) + 1;
      rings.push({
        house: h,
        lagnaRing: { signNum: lSign, signEn: RASHIS[lSign].en, signHi: RASHIS[lSign].hi, planets: planetsInSign(lSign) },
        chandraRing: { signNum: mSign, signEn: RASHIS[mSign].en, signHi: RASHIS[mSign].hi, planets: planetsInSign(mSign) },
        suryaRing: { signNum: sSign, signEn: RASHIS[sSign].en, signHi: RASHIS[sSign].hi, planets: planetsInSign(sSign) }
      });
    }

    return {
      anchors: {
        lagnaSignNum: lagnaSign,
        chandraSignNum: moonSign,
        suryaSignNum: sunSign
      },
      houses: rings
    };
  }

  function buildGhatChakra(lagna, planets) {
    const moonSign = planets.Mo ? planets.Mo.signNum : lagna.signNum;
    const row = GHAT_CHAKRA_TABLE[moonSign] || GHAT_CHAKRA_TABLE[1];
    return {
      janmaRashiNum: moonSign,
      janmaRashiEn: RASHIS[moonSign].en,
      janmaRashiHi: RASHIS[moonSign].hi,
      ghataMasa: row.masa,
      ghataTithi: row.tithi,
      ghataVara: row.vara,
      ghataNakshatra: row.nakshatra,
      ghataYoga: row.yoga,
      ghataKarana: row.karana,
      ghataPrahara: row.prahara,
      ghataChandraSign: { signNum: row.chandra, en: RASHIS[row.chandra].en, hi: RASHIS[row.chandra].hi },
      ghataLagnaSign: { signNum: row.lagna, en: RASHIS[row.lagna].en, hi: RASHIS[row.lagna].hi }
    };
  }

  function getVashyaForLongitude(lon) {
    const s = signFromLon(lon);
    const d = degInSign(lon);
    if (s === 9) return d < 15 ? 'Manava' : 'Chatushpada';
    if (s === 10) return d < 15 ? 'Chatushpada' : 'Jalachara';
    return RASHIS[s].vashya;
  }

  function getPayaByNakshatra(nakIdx) {
    if ([1, 2, 27].includes(nakIdx)) return { en: 'Swarna (Gold)', hi: 'स्वर्ण' };
    if ([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].includes(nakIdx)) return { en: 'Rajata (Silver)', hi: 'रजत' };
    if ([3, 4, 5, 6, 23, 24, 25, 26].includes(nakIdx)) return { en: 'Tamra (Copper)', hi: 'ताम्र' };
    return { en: 'Loha (Iron)', hi: 'लौह' };
  }

  function buildAvakhadaChakra(lagna, planets) {
    const moon = planets.Mo || lagna;
    const rashi = RASHIS[moon.signNum];
    const nak = moon.nakshatra;
    const paya = getPayaByNakshatra(nak.idx);
    const namakshar = nak.padas[nak.pada - 1] || nak.padas[0];

    return {
      rashi: { signNum: rashi.num, en: rashi.en, hi: rashi.hi },
      rashiLord: { code: rashi.lord, en: PLANET_META[rashi.lord].en, hi: PLANET_META[rashi.lord].hi },
      nakshatra: { idx: nak.idx, en: nak.en, hi: nak.hi, pada: nak.pada },
      nakshatraLord: { code: nak.lord, en: PLANET_META[nak.lord].en, hi: PLANET_META[nak.lord].hi },
      namakshar,
      varna: rashi.varna,
      vashya: getVashyaForLongitude(moon.longitudeDeg),
      yoni: nak.yoni,
      gana: nak.gana,
      nadi: nak.nadi,
      rajju: nak.rajju,
      paya,
      tatva: rashi.element
    };
  }

  function computeClassicalChakras(chart) {
    const parsed = extractChart(chart);
    const { lagna, planets } = parsed;
    return {
      sarvatobhadraChakra: buildSarvatobhadraChakra(lagna, planets),
      kotaChakra: buildKotaChakra(lagna, planets),
      sanghattaChakra: buildSanghattaChakra(lagna, planets),
      sudarshanChakra: buildSudarshanChakra(lagna, planets),
      ghatChakra: buildGhatChakra(lagna, planets),
      avakhadaChakra: buildAvakhadaChakra(lagna, planets)
    };
  }

  // =========================================================================
  // 6. MODULE 2C: SPECIAL POINTS
  // =========================================================================
  function computeDayKalaWindows(weekdayIdx, sunriseMin = 360, sunsetMin = 1080) {
    const wd = WEEKDAYS[((weekdayIdx % 7) + 7) % 7];
    const daySpan = Math.max(60, sunsetMin - sunriseMin);
    const segLen = daySpan / 8;
    const makeWindow = (segNum) => ({
      segment: segNum,
      start: formatMinutesHHMM(sunriseMin + (segNum - 1) * segLen),
      end: formatMinutesHHMM(sunriseMin + segNum * segLen),
      durationMinutes: round2(segLen)
    });
    return {
      weekday: wd.en,
      weekdayHi: wd.hi,
      sunriseUsed: formatMinutesHHMM(sunriseMin),
      sunsetUsed: formatMinutesHHMM(sunsetMin),
      rahuKala: makeWindow(wd.rahuSeg),
      gulikaKala: makeWindow(wd.gulikaSeg),
      yamaganda: makeWindow(wd.yamaSeg)
    };
  }

  function computeSpecialPoints(chart) {
    const parsed = extractChart(chart);
    const { lagna, planets, meta, vargas } = parsed;
    const sunLon = planets.Su ? planets.Su.longitudeDeg : 0;
    const moonLon = planets.Mo ? planets.Mo.longitudeDeg : 0;
    const rahuLon = planets.Ra ? planets.Ra.longitudeDeg : 0;

    // 1. Yogi, Avayogi & Dagdha Rashis (Sun + Moon + 93°20')
    const yogiPointDeg = norm360(sunLon + moonLon + 93 + 20 / 60);
    const yogiSignNum = signFromLon(yogiPointDeg);
    const yogiNak = getNakshatra27(yogiPointDeg);
    const yogiPlanet = yogiNak.lord;
    const duplicateYogi = RASHIS[yogiSignNum].lord;

    // Avayogi is the 6th Vimshottari lord from Yogi planet (equivalently Yogi Point + 186°40')
    const avayogiPointDeg = norm360(yogiPointDeg + 186 + 40 / 60);
    const avayogiPlanet = VIMSHOTTARI_ORDER[(VIMSHOTTARI_ORDER.indexOf(yogiPlanet) + 5) % 9];

    // Dagdha Rashis from natal Sun-Moon Tithi (1..15)
    const tithiRaw = Math.floor(norm360(moonLon - sunLon) / 12) + 1; // 1..30
    const tithiNum15 = tithiRaw > 15 ? tithiRaw - 15 : tithiRaw;
    const dagdhaSignNums = DAGDHA_RASHIS_BY_TITHI[tithiNum15] || [];

    // 2. 64th Navamsha (4th sign from Moon / Lagna in D9)
    const moonD9Sign = (vargas && vargas.D9 && vargas.D9.planets && vargas.D9.planets.Mo)
      ? vargas.D9.planets.Mo.signNum
      : calcD9Sign(moonLon);
    const lagnaD9Sign = (vargas && vargas.D9 && vargas.D9.lagnaSignNum)
      ? vargas.D9.lagnaSignNum
      : calcD9Sign(lagna.longitudeDeg);

    const navamsha64FromMoonSign = ((moonD9Sign - 1 + 3) % 12) + 1;
    const navamsha64FromLagnaSign = ((lagnaD9Sign - 1 + 3) % 12) + 1;

    // 3. 22nd Drekkana (8th house D3 lord from Lagna & Moon)
    const d3_22FromLagnaSign = calcD3Sign(norm360(lagna.longitudeDeg + 210));
    const d3_22FromMoonSign = calcD3Sign(norm360(moonLon + 210));

    // 4. Bhrigu Bindu (midpoint from Rahu to Moon)
    const arcRahuToMoon = norm360(moonLon - rahuLon);
    const bhriguBinduDeg = norm360(rahuLon + arcRahuToMoon / 2);
    const bhriguSignNum = signFromLon(bhriguBinduDeg);
    const bhriguNak = getNakshatra27(bhriguBinduDeg);

    // 5. Mandi (transparently labeled weekday day/night segment approximation)
    const weekdayIdx = meta.utcDate ? meta.utcDate.getUTCDay() : 0;
    const wd = WEEKDAYS[weekdayIdx];
    const birthMin = parseHHMMToMinutes(meta.birthTime, 720);
    const isDayBirth = birthMin >= 360 && birthMin < 1080;
    const mandiGhati = isDayBirth ? wd.mandiDayGhati : wd.mandiNightGhati;
    const mandiMinutesAfterAnchor = mandiGhati * 24; // 1 Ghati = 24 minutes
    const mandiLocalTimeMin = (isDayBirth ? 360 : 1080) + mandiMinutesAfterAnchor;
    // Rough solar-rate Lagna shift (~0.25° per minute from birth time) transparently flagged as approximate
    const approxMandiLon = norm360(lagna.longitudeDeg + (mandiLocalTimeMin - birthMin) * 0.25);
    const approxMandiSign = signFromLon(approxMandiLon);

    // 6. Rahu Kala, Gulika Kala, Yamaganda for birth weekday
    const kalas = computeDayKalaWindows(weekdayIdx, 360, 1080);

    return {
      yogiAvayogiDagdha: {
        yogiPointDeg: round2(yogiPointDeg),
        yogiPointDms: formatDMS(yogiPointDeg),
        yogiSign: { signNum: yogiSignNum, en: RASHIS[yogiSignNum].en, hi: RASHIS[yogiSignNum].hi },
        yogiNakshatra: yogiNak.en,
        yogiPlanet,
        yogiPlanetEn: PLANET_META[yogiPlanet].en,
        duplicateYogi,
        avayogiPointDeg: round2(avayogiPointDeg),
        avayogiPlanet,
        avayogiPlanetEn: PLANET_META[avayogiPlanet].en,
        natalTithiNum: tithiRaw,
        dagdhaRashis: dagdhaSignNums.map((s) => ({ signNum: s, en: RASHIS[s].en, hi: RASHIS[s].hi }))
      },
      navamsha64: {
        fromMoon: {
          signNum: navamsha64FromMoonSign,
          signEn: RASHIS[navamsha64FromMoonSign].en,
          signHi: RASHIS[navamsha64FromMoonSign].hi,
          lord: RASHIS[navamsha64FromMoonSign].lord
        },
        fromLagna: {
          signNum: navamsha64FromLagnaSign,
          signEn: RASHIS[navamsha64FromLagnaSign].en,
          signHi: RASHIS[navamsha64FromLagnaSign].hi,
          lord: RASHIS[navamsha64FromLagnaSign].lord
        }
      },
      drekkana22: {
        fromLagna: {
          signNum: d3_22FromLagnaSign,
          signEn: RASHIS[d3_22FromLagnaSign].en,
          signHi: RASHIS[d3_22FromLagnaSign].hi,
          lord: RASHIS[d3_22FromLagnaSign].lord
        },
        fromMoon: {
          signNum: d3_22FromMoonSign,
          signEn: RASHIS[d3_22FromMoonSign].en,
          signHi: RASHIS[d3_22FromMoonSign].hi,
          lord: RASHIS[d3_22FromMoonSign].lord
        }
      },
      bhriguBindu: {
        longitudeDeg: round2(bhriguBinduDeg),
        dms: formatDMS(bhriguBinduDeg),
        signNum: bhriguSignNum,
        signEn: RASHIS[bhriguSignNum].en,
        signHi: RASHIS[bhriguSignNum].hi,
        houseFromLagna: houseFromSign(bhriguSignNum, lagna.signNum),
        nakshatra: bhriguNak.en,
        pada: bhriguNak.pada
      },
      mandi: {
        approximate: true,
        method: 'WEEKDAY_DAY_NIGHT_GHATI_APPROXIMATION',
        weekday: wd.en,
        isDayBirth,
        classicalGhatiOffset: mandiGhati,
        approxLocalTime: formatMinutesHHMM(mandiLocalTimeMin),
        approxLongitudeDeg: round2(approxMandiLon),
        approxSignNum: approxMandiSign,
        approxSignEn: RASHIS[approxMandiSign].en,
        note: 'Estimated using standard 06:00–18:00 sunrise/sunset weekday Ghati segment. Exact Mandi longitude requires true local sunrise/sunset and Swiss Ephemeris Lagna at the Mandi instant.'
      },
      dailyKalas: {
        ...kalas,
        note: 'Computed on standard 06:00–18:00 solar day segments; pass exact sunrise/sunset via computePanchangAndMuhurta for location-specific timings.'
      }
    };
  }

  // =========================================================================
  // 7. MODULE 3: TWO-PERSON COMPATIBILITY (ASHTAKOOTA + DASHAKOOTA + MANGAL)
  // =========================================================================
  const VARNA_RANK = { Shudra: 1, Vaishya: 2, Kshatriya: 3, Brahmin: 4 };

  const VASHYA_MATRIX = {
    Chatushpada: { Chatushpada: 2, Manava: 1,   Jalachara: 1,   Vanachara: 0.5, Keeta: 1 },
    Manava:      { Chatushpada: 1, Manava: 2,   Jalachara: 0.5, Vanachara: 0,   Keeta: 1 },
    Jalachara:   { Chatushpada: 1, Manava: 0.5, Jalachara: 2,   Vanachara: 1,   Keeta: 1 },
    Vanachara:   { Chatushpada: 0.5, Manava: 0, Jalachara: 1,   Vanachara: 2,   Keeta: 0 },
    Keeta:       { Chatushpada: 1, Manava: 1,   Jalachara: 1,   Vanachara: 0,   Keeta: 2 }
  };

  // 14 Classical Yonis & Sworn Enemy Pairs
  const YONI_ENEMIES = {
    Horse: 'Buffalo', Buffalo: 'Horse',
    Elephant: 'Lion', Lion: 'Elephant',
    Sheep: 'Monkey', Monkey: 'Sheep',
    Serpent: 'Mongoose', Mongoose: 'Serpent',
    Dog: 'Deer', Deer: 'Dog',
    Cat: 'Rat', Rat: 'Cat',
    Cow: 'Tiger', Tiger: 'Cow'
  };

  const YONI_FRIENDLY = {
    Horse: ['Deer', 'Sheep', 'Monkey'],
    Elephant: ['Sheep', 'Cow', 'Deer'],
    Sheep: ['Elephant', 'Horse', 'Cow'],
    Serpent: ['Rat', 'Cat'],
    Dog: ['Horse', 'Monkey'],
    Cat: ['Tiger', 'Deer'],
    Rat: ['Serpent', 'Dog'],
    Cow: ['Elephant', 'Sheep', 'Buffalo'],
    Buffalo: ['Cow', 'Elephant'],
    Tiger: ['Cat', 'Lion'],
    Deer: ['Horse', 'Elephant', 'Cat'],
    Monkey: ['Horse', 'Dog'],
    Mongoose: ['Deer', 'Cow'],
    Lion: ['Tiger']
  };

  function scoreYoni(yA, yB) {
    if (yA === yB) return 4;
    if (YONI_ENEMIES[yA] === yB) return 0;
    if ((YONI_FRIENDLY[yA] || []).includes(yB) || (YONI_FRIENDLY[yB] || []).includes(yA)) return 3;
    return 2;
  }

  function scoreGrahaMaitri(lordA, lordB) {
    if (lordA === lordB) return 5;
    const rAB = getNaturalRelation(lordA, lordB);
    const rBA = getNaturalRelation(lordB, lordA);
    if (rAB === 'Friend' && rBA === 'Friend') return 5;
    if ((rAB === 'Friend' && rBA === 'Neutral') || (rAB === 'Neutral' && rBA === 'Friend')) return 4;
    if (rAB === 'Neutral' && rBA === 'Neutral') return 3;
    if ((rAB === 'Friend' && rBA === 'Enemy') || (rAB === 'Enemy' && rBA === 'Friend')) return 1;
    if ((rAB === 'Neutral' && rBA === 'Enemy') || (rAB === 'Enemy' && rBA === 'Neutral')) return 0.5;
    return 0;
  }

  function scoreGana(gA, gB) {
    if (gA === gB) return 6;
    if ((gA === 'Deva' && gB === 'Manushya') || (gA === 'Manushya' && gB === 'Deva')) return 6;
    if ((gA === 'Deva' && gB === 'Rakshasa') || (gA === 'Rakshasa' && gB === 'Deva')) return 1;
    return 0; // Manushya-Rakshasa
  }

  // Classical Nakshatra Vedha pairs (1-based Nakshatra indices)
  const VEDHA_PAIRS = [
    [1, 18], [2, 17], [3, 16], [4, 15], [5, 14], [5, 23], [14, 23],
    [6, 22], [7, 21], [8, 20], [9, 19], [10, 27], [11, 26], [12, 25], [13, 24]
  ];

  function hasNakshatraVedha(idxA, idxB) {
    return VEDHA_PAIRS.some(([a, b]) => (a === idxA && b === idxB) || (a === idxB && b === idxA));
  }

  function evaluateMangalDosha(parsedChart) {
    const { lagna, planets } = parsedChart;
    const mars = planets.Ma;
    if (!mars) return { hasDosha: false, note: 'Mars position unavailable' };
    const doshaHouses = [1, 2, 4, 7, 8, 12];
    const fromLagna = houseFromSign(mars.signNum, lagna.signNum);
    const fromMoon = planets.Mo ? houseFromSign(mars.signNum, planets.Mo.signNum) : null;
    const fromVenus = planets.Ve ? houseFromSign(mars.signNum, planets.Ve.signNum) : null;

    const lagnaDosha = doshaHouses.includes(fromLagna);
    const moonDosha = fromMoon ? doshaHouses.includes(fromMoon) : false;
    const venusDosha = fromVenus ? doshaHouses.includes(fromVenus) : false;

    const cancellations = [];
    if ([1, 8, 10].includes(mars.signNum)) cancellations.push('Mars in own/exalted sign (Aries/Scorpio/Capricorn).');
    if (planets.Ju && (planets.Ju.signNum === mars.signNum || [5, 7, 9].includes(houseFromSign(mars.signNum, planets.Ju.signNum)))) {
      cancellations.push('Benefic Jupiter conjoins or aspects Mars.');
    }
    if (fromLagna === 2 && [3, 6].includes(mars.signNum)) cancellations.push('Mars in 2nd house in Gemini/Virgo.');
    if (fromLagna === 12 && [2, 7].includes(mars.signNum)) cancellations.push('Mars in 12th house in Taurus/Libra.');

    const rawDosha = lagnaDosha || moonDosha;
    const severity = (lagnaDosha && moonDosha) ? 'High' : rawDosha ? 'Moderate' : venusDosha ? 'Mild (Venus-only)' : 'None';

    return {
      marsSignNum: mars.signNum,
      marsSignEn: mars.signEn,
      houseFromLagna: fromLagna,
      houseFromMoon: fromMoon,
      houseFromVenus: fromVenus,
      lagnaMangalDosha: lagnaDosha,
      moonMangalDosha: moonDosha,
      venusMangalDosha: venusDosha,
      hasDosha: rawDosha,
      severity,
      cancellations,
      effectiveDosha: rawDosha && cancellations.length === 0
    };
  }

  function computeCompatibility(chartA, chartB, recA = {}, recB = {}) {
    const pA = extractChart(chartA);
    const pB = extractChart(chartB);
    const mA = pA.planets.Mo || pA.lagna;
    const mB = pB.planets.Mo || pB.lagna;

    const rashiA = RASHIS[mA.signNum];
    const rashiB = RASHIS[mB.signNum];
    const nakA = mA.nakshatra;
    const nakB = mB.nakshatra;

    // 1. Varna (1)
    const varnaA = rashiA.varna;
    const varnaB = rashiB.varna;
    const varnaScore = VARNA_RANK[varnaA] >= VARNA_RANK[varnaB] ? 1 : 0;

    // 2. Vashya (2)
    const vashyaA = getVashyaForLongitude(mA.longitudeDeg);
    const vashyaB = getVashyaForLongitude(mB.longitudeDeg);
    const vashyaScore = VASHYA_MATRIX[vashyaA][vashyaB];

    // 3. Tara (3)
    const countAB = ((nakB.idx - nakA.idx + 27) % 27) + 1;
    const countBA = ((nakA.idx - nakB.idx + 27) % 27) + 1;
    const taraRemAB = ((countAB - 1) % 9) + 1;
    const taraRemBA = ((countBA - 1) % 9) + 1;
    const badTaras = [3, 5, 7];
    const taraGoodAB = !badTaras.includes(taraRemAB);
    const taraGoodBA = !badTaras.includes(taraRemBA);
    const taraScore = (taraGoodAB && taraGoodBA) ? 3 : (taraGoodAB || taraGoodBA) ? 1.5 : 0;

    // 4. Yoni (4)
    const yoniScore = scoreYoni(nakA.yoni, nakB.yoni);

    // 5. Graha Maitri (5)
    const maitriScore = scoreGrahaMaitri(rashiA.lord, rashiB.lord);

    // 6. Gana (6)
    const ganaScore = scoreGana(nakA.gana, nakB.gana);

    // 7. Bhakoot (7)
    const signDistAB = houseFromSign(mB.signNum, mA.signNum); // 1..12
    const signDistBA = houseFromSign(mA.signNum, mB.signNum);
    const badBhakoot = [2, 12, 5, 9, 6, 8];
    const bhakootScore = badBhakoot.includes(signDistAB) ? 0 : 7;
    const bhakootCancellations = [];
    if (bhakootScore === 0) {
      if (rashiA.lord === rashiB.lord) bhakootCancellations.push('Same Moon sign lord cancels Bhakoot Dosha.');
      else if (maitriScore >= 4) bhakootCancellations.push('Strong Graha Maitri (friendly Moon sign lords) mitigates Bhakoot Dosha.');
      const d9Dist = houseFromSign(calcD9Sign(mB.longitudeDeg), calcD9Sign(mA.longitudeDeg));
      if (!badBhakoot.includes(d9Dist)) bhakootCancellations.push('Harmonious Navamsha (D9) Moon axis mitigates Bhakoot Dosha.');
    }

    // 8. Nadi (8)
    const nadiScore = nakA.nadi !== nakB.nadi ? 8 : 0;
    const nadiCancellations = [];
    if (nadiScore === 0) {
      if (mA.signNum === mB.signNum && nakA.idx !== nakB.idx) {
        nadiCancellations.push('Same Rashi but different Nakshatra — classical Nadi Dosha exception.');
      } else if (nakA.idx === nakB.idx && mA.signNum !== mB.signNum) {
        nadiCancellations.push('Same Nakshatra in different Rashis — classical Nadi Dosha exception.');
      } else if (nakA.idx === nakB.idx && nakA.pada !== nakB.pada) {
        nadiCancellations.push('Same Nakshatra with different Padas — partial Nadi Dosha mitigation in several traditions.');
      }
      if (maitriScore >= 4) {
        nadiCancellations.push('Strong Graha Maitri offers supportive mitigation (verify with full D1/D9 chart).');
      }
    }

    const totalPoints = round2(varnaScore + vashyaScore + taraScore + yoniScore + maitriScore + ganaScore + bhakootScore + nadiScore);
    const verdict = totalPoints >= 28 ? 'Uttama (Excellent)' : totalPoints >= 18 ? 'Madhyama (Acceptable/Good)' : 'Low (Requires Detailed Chart Review)';

    // Dashakoota (10-factor South Indian Porutham)
    const mahendraSet = [4, 7, 10, 13, 16, 19, 22, 25];
    const mahendraMatch = mahendraSet.includes(countBA);
    const streeDeerghaMatch = countBA >= 14;
    const rajjuMatch = nakA.rajju !== nakB.rajju;
    const vedhaMatch = !hasNakshatraVedha(nakA.idx, nakB.idx);

    const dashakootaFactors = [
      { name: 'Dina (Tara)',        match: taraScore >= 1.5, detail: `A→B Tara ${taraRemAB}, B→A Tara ${taraRemBA}` },
      { name: 'Gana',               match: ganaScore >= 5,   detail: `${nakA.gana} × ${nakB.gana}` },
      { name: 'Mahendra',           match: mahendraMatch,    detail: `B→A Nakshatra count = ${countBA}` },
      { name: 'Stree Deergha',      match: streeDeerghaMatch, detail: `B→A Nakshatra count = ${countBA} (>=14 favorable)` },
      { name: 'Yoni',               match: yoniScore >= 2,   detail: `${nakA.yoni} × ${nakB.yoni} (${yoniScore}/4)` },
      { name: 'Rashi (Bhakoot)',    match: bhakootScore > 0 || bhakootCancellations.length > 0, detail: `Axis ${signDistAB}/${signDistBA}` },
      { name: 'Rashi Adhipati',     match: maitriScore >= 3, detail: `${rashiA.lord} × ${rashiB.lord} (${maitriScore}/5)` },
      { name: 'Vashya',             match: vashyaScore >= 1, detail: `${vashyaA} × ${vashyaB}` },
      { name: 'Rajju',              match: rajjuMatch,       detail: `${nakA.rajju} × ${nakB.rajju}` },
      { name: 'Vedha',              match: vedhaMatch,       detail: vedhaMatch ? 'No mutual Nakshatra Vedha' : 'Mutual Nakshatra Vedha present' }
    ];
    const dashakootaScore = dashakootaFactors.filter((f) => f.match).length;

    // Mangal Compatibility
    const mangalA = evaluateMangalDosha(pA);
    const mangalB = evaluateMangalDosha(pB);
    const mutualMangalCancel = mangalA.hasDosha && mangalB.hasDosha;

    // Planetary Distances (Synastry)
    const synastryPairs = [
      ['Su', 'Su'], ['Mo', 'Mo'], ['Ve', 'Ma'], ['Ma', 'Ve'], ['Ju', 'Mo'], ['Mo', 'Ju']
    ];
    const planetaryDistances = synastryPairs.map(([cA, cB]) => {
      const objA = pA.planets[cA];
      const objB = pB.planets[cB];
      if (!objA || !objB) return { pair: `${cA}(A)-${cB}(B)`, available: false };
      return {
        pair: `${cA}(A)-${cB}(B)`,
        available: true,
        angularSeparationDeg: round2(angularDiff(objA.longitudeDeg, objB.longitudeDeg)),
        signHouseDistance: houseFromSign(objB.signNum, objA.signNum)
      };
    });

    return {
      personA: {
        name: (recA && recA.name) || 'Person A',
        moonSign: rashiA.en,
        moonNakshatra: nakA.en,
        moonPada: nakA.pada,
        lagnaSign: pA.lagna.signEn
      },
      personB: {
        name: (recB && recB.name) || 'Person B',
        moonSign: rashiB.en,
        moonNakshatra: nakB.en,
        moonPada: nakB.pada,
        lagnaSign: pB.lagna.signEn
      },
      strictlyIndependentPersons: true,
      ashtakoota: {
        totalPoints,
        maxPoints: 36,
        percentage: round2((totalPoints / 36) * 100),
        verdict,
        kootas: {
          varna:       { score: varnaScore,  max: 1, personA: varnaA,  personB: varnaB },
          vashya:      { score: vashyaScore, max: 2, personA: vashyaA, personB: vashyaB },
          tara:        { score: taraScore,   max: 3, countAB, countBA, taraRemAB, taraRemBA },
          yoni:        { score: yoniScore,   max: 4, personA: nakA.yoni, personB: nakB.yoni },
          grahaMaitri: { score: maitriScore, max: 5, lordA: rashiA.lord, lordB: rashiB.lord },
          gana:        { score: ganaScore,   max: 6, personA: nakA.gana, personB: nakB.gana },
          bhakoot:     { score: bhakootScore, max: 7, axis: `${signDistAB}-${signDistBA}`, doshaPresent: bhakootScore === 0, cancellations: bhakootCancellations },
          nadi:        { score: nadiScore,   max: 8, personA: nakA.nadi, personB: nakB.nadi, doshaPresent: nadiScore === 0, cancellations: nadiCancellations }
        }
      },
      dashakoota: {
        matchedCount: dashakootaScore,
        maxCount: 10,
        factors: dashakootaFactors
      },
      mangalCompatibility: {
        personA: mangalA,
        personB: mangalB,
        mutualCancellation: mutualMangalCancel,
        status: (!mangalA.effectiveDosha && !mangalB.effectiveDosha)
          ? 'Compatible (No effective Mangal Dosha)'
          : mutualMangalCancel
            ? 'Compatible (Mutual Mangal Dosha cancellation)'
            : 'Mismatch (One-sided Mangal Dosha — consult detailed chart)'
      },
      planetaryDistances
    };
  }

  // =========================================================================
  // 8. MODULE 4: PRASHNA (INSTANT & KP 1-249), PANCHANG/MUHURTA & RELOCATION
  // =========================================================================
  let _cachedKp249Table = null;

  function getKpHoraryTable() {
    if (_cachedKp249Table) return _cachedKp249Table;
    const rows = [];
    let num = 1;
    const EPS = 1e-9;

    for (let nIdx = 0; nIdx < 27; nIdx++) {
      const nak = NAKSHATRAS_27[nIdx];
      const nakStart = nIdx * NAK_SPAN_27;
      const startLordIdx = VIMSHOTTARI_ORDER.indexOf(nak.lord);
      let cursor = nakStart;

      for (let s = 0; s < 9; s++) {
        const subLord = VIMSHOTTARI_ORDER[(startLordIdx + s) % 9];
        const span = (VIMSHOTTARI_YEARS[subLord] / 120) * NAK_SPAN_27;
        const end = cursor + span;

        const signStart = Math.floor((cursor + EPS) / 30) + 1;
        const signEnd = Math.floor((end - EPS) / 30) + 1;

        if (signStart !== signEnd) {
          // Sub-division straddles a 30° Rashi boundary -> splits into 2 KP numbers
          const boundary = signStart * 30;
          rows.push({
            kpNumber: num++,
            signNum: signStart,
            signEn: RASHIS[signStart].en,
            signLord: RASHIS[signStart].lord,
            starLord: nak.lord,
            nakshatra: nak.en,
            subLord,
            startDeg: round2(cursor),
            endDeg: round2(boundary)
          });
          rows.push({
            kpNumber: num++,
            signNum: signEnd,
            signEn: RASHIS[signEnd].en,
            signLord: RASHIS[signEnd].lord,
            starLord: nak.lord,
            nakshatra: nak.en,
            subLord,
            startDeg: round2(boundary),
            endDeg: round2(end)
          });
        } else {
          rows.push({
            kpNumber: num++,
            signNum: signStart,
            signEn: RASHIS[signStart].en,
            signLord: RASHIS[signStart].lord,
            starLord: nak.lord,
            nakshatra: nak.en,
            subLord,
            startDeg: round2(cursor),
            endDeg: round2(end)
          });
        }
        cursor = end;
      }
    }
    _cachedKp249Table = rows;
    return rows;
  }

  // Offline low-precision solar & lunar sidereal longitudes (Meeus/USNO simplified, Lahiri ayanamsa)
  function computeOfflineSunMoonSidereal(dateObj) {
    const d = dateObj instanceof Date && !Number.isNaN(dateObj.getTime()) ? dateObj : new Date();
    // Julian Day UT
    const jd = d.getTime() / MS_PER_DAY + 2440587.5;
    const n = jd - 2451545.0; // Days since J2000.0
    const T = n / 36525.0;

    // Mean Lahiri Ayanamsa (~23.853° at J2000 + 50.29"/year)
    const ayanamsa = 23.853056 + (50.290966 / 3600) * (n / 365.25);

    // Simplified Solar tropical longitude (~0.01° accuracy)
    const L = norm360(280.460 + 0.9856474 * n);
    const g = norm360(357.528 + 0.9856003 * n) * DEG_TO_RAD;
    const sunTrop = norm360(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));

    // Simplified Lunar tropical longitude (~0.3°–0.5° accuracy)
    const Lm = norm360(218.316 + 13.176396 * n);
    const Mm = norm360(134.963 + 13.064993 * n) * DEG_TO_RAD;
    const D = norm360(297.850 + 12.190749 * n) * DEG_TO_RAD;
    const F = norm360(93.272 + 13.229350 * n) * DEG_TO_RAD;
    const moonTrop = norm360(
      Lm
      + 6.289 * Math.sin(Mm)
      + 1.274 * Math.sin(2 * D - Mm)
      + 0.658 * Math.sin(2 * D)
      + 0.214 * Math.sin(2 * Mm)
      - 0.186 * Math.sin(g)
      - 0.114 * Math.sin(2 * F)
    );

    // Greenwich Mean Sidereal Time (deg)
    const gmstDeg = norm360(280.46061837 + 360.98564736629 * n + 0.000387933 * T * T);

    return {
      julianDayUt: round2(jd),
      ayanamsaDeg: round2(ayanamsa),
      sunSiderealDeg: norm360(sunTrop - ayanamsa),
      moonSiderealDeg: norm360(moonTrop - ayanamsa),
      gmstDeg
    };
  }

  function computeAscendantFromLst(lstDeg, latDeg, ayanamsaDeg) {
    const ramc = norm360(lstDeg) * DEG_TO_RAD;
    const eps = OBLIQUITY_DEG * DEG_TO_RAD;
    const phi = Number(latDeg) * DEG_TO_RAD;
    const y = Math.cos(ramc);
    const x = -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
    const tropAsc = norm360(Math.atan2(y, x) * RAD_TO_DEG);
    return norm360(tropAsc - ayanamsaDeg);
  }

  const TITHI_NAMES = [
    '', 'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya'
  ];

  const NITYA_YOGAS = [
    'Vishkumbha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda',
    'Sukarma', 'Dhriti', 'Shoola', 'Ganda', 'Vriddhi', 'Dhruva',
    'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana',
    'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla',
    'Brahma', 'Indra', 'Vaidhriti'
  ];

  const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti (Bhadra)'];

  function getKaranaName(halfTithiNum1To60) {
    if (halfTithiNum1To60 === 1) return 'Kintughna';
    if (halfTithiNum1To60 === 58) return 'Shakuni';
    if (halfTithiNum1To60 === 59) return 'Chatushpada';
    if (halfTithiNum1To60 === 60) return 'Naga';
    return MOVABLE_KARANAS[(halfTithiNum1To60 - 2) % 7];
  }

  // Choghadiya classical order & quality
  const CHOGHADIYA_CYCLE = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'];
  const CHOGHADIYA_QUALITY = {
    Amrit: 'Best (Auspicious)',
    Shubh: 'Good (Auspicious)',
    Labh:  'Gain (Auspicious)',
    Char:  'Movable (Neutral/Travel)',
    Udveg: 'Anxiety (Inauspicious)',
    Kaal:  'Loss (Inauspicious)',
    Rog:   'Illness (Inauspicious)'
  };
  const DAY_CHOGHADIYA_START = [0, 3, 6, 2, 5, 1, 4];   // Sun=Udveg(0), Mon=Amrit(3), Tue=Rog(6), Wed=Labh(2), Thu=Shubh(5), Fri=Char(1), Sat=Kaal(4)
  const NIGHT_CHOGHADIYA_START = [5, 1, 4, 0, 3, 6, 2]; // Sun=Shubh(5), Mon=Char(1), Tue=Kaal(4), Wed=Udveg(0), Thu=Amrit(3), Fri=Rog(6), Sat=Labh(2)

  // Chaldean Hora sequence: Su -> Ve -> Me -> Mo -> Sa -> Ju -> Ma
  const HORA_SEQUENCE = ['Su', 'Ve', 'Me', 'Mo', 'Sa', 'Ju', 'Ma'];

  function computePanchangAndMuhurta(dateInput = new Date(), options = {}) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    const validDate = Number.isNaN(d.getTime()) ? new Date() : d;
    const {
      latitude = 24.65,
      longitude = 77.31,
      timezoneOffsetMin = 330,
      sunriseLocal = '06:00',
      sunsetLocal = '18:00'
    } = options || {};

    const astro = computeOfflineSunMoonSidereal(validDate);
    const localMs = validDate.getTime() + timezoneOffsetMin * 60000;
    const localDate = new Date(localMs);
    const weekdayIdx = localDate.getUTCDay();
    const wd = WEEKDAYS[weekdayIdx];

    // 1. Tithi
    const elongation = norm360(astro.moonSiderealDeg - astro.sunSiderealDeg);
    const tithiIdx = Math.floor(elongation / 12) + 1; // 1..30
    const tithiPctRem = round2((1 - (elongation % 12) / 12) * 100);
    const paksha = tithiIdx <= 15 ? 'Shukla Paksha' : 'Krishna Paksha';

    // 2. Nakshatra
    const nak = getNakshatra27(astro.moonSiderealDeg);

    // 3. Nitya Yoga
    const yogaSum = norm360(astro.sunSiderealDeg + astro.moonSiderealDeg);
    const yogaIdx = Math.floor(yogaSum / NAK_SPAN_27);
    const yogaName = NITYA_YOGAS[yogaIdx % 27];

    // 4. Karana
    const halfTithi = Math.floor(elongation / 6) + 1; // 1..60
    const karanaName = getKaranaName(halfTithi);

    // 5. Rahu Kala, Gulika Kala, Yamaganda, Abhijit Muhurta
    const sunriseMin = parseHHMMToMinutes(sunriseLocal, 360);
    const sunsetMin = parseHHMMToMinutes(sunsetLocal, 1080);
    const kalas = computeDayKalaWindows(weekdayIdx, sunriseMin, sunsetMin);

    const daySpan = Math.max(60, sunsetMin - sunriseMin);
    const muhurtaLen = daySpan / 15;
    const noonMin = sunriseMin + daySpan / 2;
    const abhijit = {
      start: formatMinutesHHMM(noonMin - muhurtaLen / 2),
      end: formatMinutesHHMM(noonMin + muhurtaLen / 2),
      durationMinutes: round2(muhurtaLen),
      wednesdayCaution: weekdayIdx === 3
    };

    // 6. Choghadiya (8 Day + 8 Night)
    const daySegLen = daySpan / 8;
    const nightSpan = 1440 - daySpan;
    const nightSegLen = nightSpan / 8;
    const dayChoghadiya = [];
    const nightChoghadiya = [];
    for (let i = 0; i < 8; i++) {
      const dName = CHOGHADIYA_CYCLE[(DAY_CHOGHADIYA_START[weekdayIdx] + i) % 7];
      dayChoghadiya.push({
        slot: i + 1,
        name: dName,
        quality: CHOGHADIYA_QUALITY[dName],
        start: formatMinutesHHMM(sunriseMin + i * daySegLen),
        end: formatMinutesHHMM(sunriseMin + (i + 1) * daySegLen)
      });
      const nName = CHOGHADIYA_CYCLE[(NIGHT_CHOGHADIYA_START[weekdayIdx] + i) % 7];
      nightChoghadiya.push({
        slot: i + 1,
        name: nName,
        quality: CHOGHADIYA_QUALITY[nName],
        start: formatMinutesHHMM(sunsetMin + i * nightSegLen),
        end: formatMinutesHHMM(sunsetMin + (i + 1) * nightSegLen)
      });
    }

    // 7. Planetary Hora at query time
    const localMinOfDay = localDate.getUTCHours() * 60 + localDate.getUTCMinutes();
    const minutesSinceSunrise = ((localMinOfDay - sunriseMin) + 1440) % 1440;
    const horaIndex = Math.floor(minutesSinceSunrise / 60); // 0..23
    const startHoraPos = HORA_SEQUENCE.indexOf(wd.lord);
    const currentHoraLord = HORA_SEQUENCE[(startHoraPos + horaIndex) % 7];

    return {
      timestampUtc: validDate.toISOString(),
      location: { latitude, longitude, timezoneOffsetMin },
      methodology: {
        type: 'OFFLINE_LOW_PRECISION_MEEUS_LAHIRI',
        approximate: true,
        note: 'Sun/Moon sidereal longitudes use offline Meeus/USNO simplified equations (~0.3°–0.5° lunar accuracy) with Lahiri ayanamsa; Kalas and Choghadiya use the provided sunrise/sunset window. For exact Muhurta boundary instants, confirm with live Swiss Ephemeris.'
      },
      panchang: {
        tithi: { number: tithiIdx, name: TITHI_NAMES[tithiIdx], paksha, pctRemaining: tithiPctRem },
        vara: { idx: weekdayIdx, en: wd.en, hi: wd.hi, lord: wd.lord },
        nakshatra: { idx: nak.idx, en: nak.en, hi: nak.hi, lord: nak.lord, pada: nak.pada, pctRemaining: nak.pctRemaining },
        yoga: { idx: (yogaIdx % 27) + 1, name: yogaName },
        karana: { halfTithi, name: karanaName }
      },
      muhurta: {
        rahuKala: kalas.rahuKala,
        gulikaKala: kalas.gulikaKala,
        yamaganda: kalas.yamaganda,
        abhijitMuhurta: abhijit,
        currentHora: {
          horaNumber: horaIndex + 1,
          lord: currentHoraLord,
          lordEn: PLANET_META[currentHoraLord].en,
          lordHi: PLANET_META[currentHoraLord].hi
        }
      },
      choghadiya: {
        day: dayChoghadiya,
        night: nightChoghadiya
      }
    };
  }

  function createInstantPrashna(options = {}) {
    const {
      question = '',
      dateTime = new Date(),
      place = { name: 'Default (Guna, IN)', latitude: 24.65, longitude: 77.31, timezoneOffsetMin: 330 },
      kpNumber = null
    } = options || {};

    const d = dateTime instanceof Date ? dateTime : new Date(dateTime);
    const validDate = Number.isNaN(d.getTime()) ? new Date() : d;
    const lat = Number.isFinite(Number(place?.latitude)) ? Number(place.latitude) : 24.65;
    const lon = Number.isFinite(Number(place?.longitude)) ? Number(place.longitude) : 77.31;
    const tzMin = parseTimezoneOffsetMin(place?.timezoneOffsetMin ?? place?.timezone ?? 330);

    const astro = computeOfflineSunMoonSidereal(validDate);
    const panchangRes = computePanchangAndMuhurta(validDate, { latitude: lat, longitude: lon, timezoneOffsetMin: tzMin });

    // Instant Prashna Ascendant from Local Sidereal Time
    const lstDeg = norm360(astro.gmstDeg + lon);
    const instantAscDeg = computeAscendantFromLst(lstDeg, lat, astro.ayanamsaDeg);
    const instantAscSign = signFromLon(instantAscDeg);
    const instantAscNak = getNakshatra27(instantAscDeg);

    let kpHorary = null;
    if (kpNumber !== null && kpNumber !== undefined && kpNumber !== '') {
      const n = parseInt(kpNumber, 10);
      if (!Number.isInteger(n) || n < 1 || n > 249) {
        throw new Error('Pl9SpecializedVedic.createInstantPrashna: kpNumber must be an integer between 1 and 249');
      }
      const table = getKpHoraryTable();
      const entry = table[n - 1];
      kpHorary = {
        ...entry,
        signHi: RASHIS[entry.signNum].hi,
        rulingLords: {
          signLord: entry.signLord,
          starLord: entry.starLord,
          subLord: entry.subLord
        }
      };
    }

    const activeSignNum = kpHorary ? kpHorary.signNum : instantAscSign;
    const activeSignLord = kpHorary ? kpHorary.signLord : RASHIS[instantAscSign].lord;
    const activeStarLord = kpHorary ? kpHorary.starLord : instantAscNak.lord;

    return {
      isPrashna: true,
      strictlySeparateFromNatal: true,
      mode: kpHorary ? 'KP_HORARY_249' : 'INSTANT_PRASHNA',
      question: String(question || '').trim(),
      timestampUtc: validDate.toISOString(),
      place: { name: place?.name || 'Query Location', latitude: lat, longitude: lon, timezoneOffsetMin: tzMin },
      prashnaLagna: {
        signNum: activeSignNum,
        signEn: RASHIS[activeSignNum].en,
        signHi: RASHIS[activeSignNum].hi,
        lord: activeSignLord,
        starLord: activeStarLord,
        subLord: kpHorary ? kpHorary.subLord : null,
        longitudeDeg: kpHorary ? kpHorary.startDeg : round2(instantAscDeg),
        dms: formatDMS(kpHorary ? kpHorary.startDeg : instantAscDeg),
        source: kpHorary ? `KP Horary Number ${kpHorary.kpNumber} (Exact 249 Table)` : 'Offline LST Spherical Ascendant Estimate'
      },
      kpHorary,
      rulingPlanets: {
        dayLord: panchangRes.panchang.vara.lord,
        moonSignLord: RASHIS[signFromLon(astro.moonSiderealDeg)].lord,
        moonStarLord: panchangRes.panchang.nakshatra.lord,
        lagnaSignLord: activeSignLord,
        lagnaStarLord: activeStarLord,
        horaLord: panchangRes.muhurta.currentHora.lord
      },
      panchangSnapshot: panchangRes.panchang,
      currentHora: panchangRes.muhurta.currentHora
    };
  }

  function computeRelocationPreview(chart, targetPlace) {
    if (!targetPlace || !Number.isFinite(Number(targetPlace.longitude)) || !Number.isFinite(Number(targetPlace.latitude))) {
      throw new Error('Pl9SpecializedVedic.computeRelocationPreview: targetPlace with valid latitude and longitude is required');
    }
    const parsed = extractChart(chart);
    const { lagna, planets, meta } = parsed;

    const targetLat = Number(targetPlace.latitude);
    const targetLon = Number(targetPlace.longitude);
    const targetTzMin = parseTimezoneOffsetMin(targetPlace.timezoneOffsetMin ?? targetPlace.timezone ?? meta.timezoneOffsetMin);

    const deltaLongitudeDeg = targetLon - meta.longitude;
    const deltaSolarMinutes = deltaLongitudeDeg * 4;

    // Compute exact LST at target longitude if birth UTC timestamp is known; otherwise shift natal Ascendant LST
    let relocatedLagnaLon;
    let method;
    if (meta.utcDate) {
      const astro = computeOfflineSunMoonSidereal(meta.utcDate);
      const targetLstDeg = norm360(astro.gmstDeg + targetLon);
      relocatedLagnaLon = computeAscendantFromLst(targetLstDeg, targetLat, meta.ayanamsaValue);
      method = 'SPHERICAL_LST_ASCENDANT_RECALCULATION';
    } else {
      relocatedLagnaLon = norm360(lagna.longitudeDeg + deltaLongitudeDeg);
      method = 'LONGITUDE_SHIFT_ESTIMATE';
    }

    const relocatedLagnaSignNum = signFromLon(relocatedLagnaLon);
    const lagnaSignShift = ((relocatedLagnaSignNum - lagna.signNum + 12) % 12);

    const houseChanges = [];
    const angularHighlights = [];
    const kendras = [1, 4, 7, 10];

    for (const code of PLANET_CODES_9) {
      const p = planets[code];
      if (!p) continue;
      const oldHouse = p.houseNumber;
      const newHouse = houseFromSign(p.signNum, relocatedLagnaSignNum);
      houseChanges.push({
        planetCode: code,
        en: p.en,
        hi: p.hi,
        signNum: p.signNum,
        signEn: p.signEn,
        natalHouse: oldHouse,
        relocatedHouse: newHouse,
        changed: oldHouse !== newHouse
      });
      if (!kendras.includes(oldHouse) && kendras.includes(newHouse)) {
        angularHighlights.push(`${p.en} moves into angular Kendra House ${newHouse} (from House ${oldHouse}).`);
      }
    }

    return {
      originalBirthLocationUntouched: true,
      method,
      originalLocation: {
        latitude: meta.latitude,
        longitude: meta.longitude,
        timezoneOffsetMin: meta.timezoneOffsetMin,
        natalLagnaSignNum: lagna.signNum,
        natalLagnaSignEn: lagna.signEn,
        natalLagnaDeg: round2(lagna.longitudeDeg)
      },
      targetLocation: {
        name: targetPlace.name || 'Relocated Place',
        latitude: targetLat,
        longitude: targetLon,
        timezoneOffsetMin: targetTzMin
      },
      shiftSummary: {
        deltaLongitudeDeg: round2(deltaLongitudeDeg),
        deltaLocalSolarTimeMin: round2(deltaSolarMinutes),
        lagnaSignShiftSigns: lagnaSignShift
      },
      relocatedLagna: {
        signNum: relocatedLagnaSignNum,
        signEn: RASHIS[relocatedLagnaSignNum].en,
        signHi: RASHIS[relocatedLagnaSignNum].hi,
        lord: RASHIS[relocatedLagnaSignNum].lord,
        longitudeDeg: round2(relocatedLagnaLon),
        dms: formatDMS(relocatedLagnaLon)
      },
      houseChanges,
      angularHighlights
    };
  }

  // =========================================================================
  // 9. PUBLIC API EXPORTS
  // =========================================================================
  return {
    VERSION: MODULE_VERSION,
    // Module 1: Varshaphala & Tajika
    computeVarshaphala,
    computePanchaVargiyaBala,
    detectTajikaYogas,
    computeMuddaDasha,
    // Module 2: Ashtakavarga Reductions, 6 Classical Chakras & Special Points
    computeAshtakavargaReductions,
    computeClassicalChakras,
    computeSpecialPoints,
    // Module 3: Two-Person Compatibility
    computeCompatibility,
    // Module 4: Prashna, Muhurta, Panchang & Relocation
    createInstantPrashna,
    computePanchangAndMuhurta,
    computeRelocationPreview,
    getKpHoraryTable
  };
});
