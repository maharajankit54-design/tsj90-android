'use strict';
/**
 * Shreeji Jyotish Kendra — Parashara's Light 9.0 Mode
 * Agent 3: 300-Slot Advanced Worksheet & Grid Engine
 *
 * UMD Module exposing `window.Pl9WorksheetEngine` (Browser) and `module.exports` (Node).
 * - 7 PL 9.0 Worksheet Categories
 * - Metadata-driven COMPONENT_CATALOG + Composable Dimensions (Chart + Varga + Table + Graph + Dasha + Analysis)
 * - 300 Worksheet Slots (108 pre-designed starter templates in Slots 1..108, Slots 109..300 user-customizable,
 *   plus unlimited custom saved layouts beyond slot 300)
 * - Exact 6-pane Default Slot 1 ("1. Birth Chart I")
 * - Flexible Grid Presets (2x2, 3x2, 3x3, 4x4, custom rows/cols/spans, up to 30 components/worksheet)
 * - WorksheetStore with CRUD, swap, replace, resize, minimize, hide, undo/redo, JSON export/import, restoreDefaults
 * - Lazy rendering via renderWorksheetGrid(slot, ctx, componentRenderer)
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (typeof define === 'function' && define.amd) {
    define([], function () { return api; });
  }
  if (root && typeof root === 'object') {
    root.Pl9WorksheetEngine = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {

  const TOTAL_SLOTS = 300;
  const STARTER_TEMPLATE_COUNT = 108;
  const MAX_COMPONENTS_PER_WORKSHEET = 30;
  const MAX_HISTORY_DEPTH = 50;
  const STORAGE_KEY_DEFAULT = 'sjk_pl9_worksheets_v1';
  const EXPORT_SCHEMA = 'pl9-worksheet/v1';

  // =========================================================================
  // 1. WORKSHEET CATEGORIES (7 Categories)
  // =========================================================================
  const WORKSHEET_CATEGORIES = Object.freeze([
    Object.freeze({
      id: 'horoscope',
      label: 'Horoscope',
      labelHi: 'कुण्डली एवं जन्मपत्रिका',
      icon: '☸',
      order: 1,
      slotRange: [1, 24],
      description: 'Natal charts, divisional Vargas, Yogas, Doshas, and life-domain layouts'
    }),
    Object.freeze({
      id: 'calculations',
      label: 'Calculations',
      labelHi: 'गणित, बल एवं वर्ग',
      icon: '∑',
      order: 2,
      slotRange: [25, 42],
      description: 'Shadbala, Bhavabala, Ashtakavarga, Vimshopaka, Drishti, Maitri, and KP tables'
    }),
    Object.freeze({
      id: 'dashas',
      label: 'Dashas',
      labelHi: 'दशा प्रणालियाँ',
      icon: '⏳',
      order: 3,
      slotRange: [43, 58],
      description: 'Vimshottari, Yogini, Ashtottari, Chara, Narayana, Kalachakra, and dual comparisons'
    }),
    Object.freeze({
      id: 'transits',
      label: 'Transits',
      labelHi: 'गोचर एवं अष्टकवर्ग',
      icon: '🪐',
      order: 4,
      slotRange: [59, 72],
      description: 'Gochar wheels, Ashtakavarga Kakshya scores, Sade Sati, Vedha, and eclipse hits'
    }),
    Object.freeze({
      id: 'varshaphala',
      label: 'Varshaphala',
      labelHi: 'वर्षफल एवं ताजिका',
      icon: '☀',
      order: 5,
      slotRange: [73, 84],
      description: 'Annual Tajika charts, Muntha, Varshesha, Sahams, Mudda/Patyayini, Masa & Dinaphala'
    }),
    Object.freeze({
      id: 'compatibility',
      label: 'Compatibility',
      labelHi: 'विवाह मिलान एवं अष्टकूट',
      icon: '💞',
      order: 6,
      slotRange: [85, 94],
      description: 'Ashtakoot, Dashakoot, Manglik cancellation, synastry overlays, and partner Dasha sync'
    }),
    Object.freeze({
      id: 'miscellaneous',
      label: 'Miscellaneous',
      labelHi: 'प्रश्न, मुहूर्त, शोध एवं श्रीजी',
      icon: '✦',
      order: 7,
      slotRange: [95, 108],
      description: 'Prashna, KP Horary, Muhurta, Panchang, BTR, Relocation, Chakras, Research & Shreeji Brain'
    })
  ]);

  const WORKSHEET_CATEGORY_IDS = Object.freeze(WORKSHEET_CATEGORIES.map(function (c) { return c.id; }));
  const WORKSHEET_CATEGORY_MAP = Object.freeze(
    WORKSHEET_CATEGORIES.reduce(function (acc, c) {
      acc[c.id] = c;
      return acc;
    }, {})
  );

  // =========================================================================
  // 2. GRID PRESETS
  // =========================================================================
  const GRID_PRESETS = Object.freeze({
    '2x2': Object.freeze({ id: '2x2', label: '2 × 2 Grid', rows: 2, cols: 2, maxPanels: 4 }),
    '3x2': Object.freeze({ id: '3x2', label: '3 × 2 Grid', rows: 2, cols: 3, maxPanels: 6 }),
    '3x3': Object.freeze({ id: '3x3', label: '3 × 3 Grid', rows: 3, cols: 3, maxPanels: 9 }),
    '4x4': Object.freeze({ id: '4x4', label: '4 × 4 Grid', rows: 4, cols: 4, maxPanels: 16 }),
    'custom': Object.freeze({ id: 'custom', label: 'Custom Grid', rows: 3, cols: 4, maxPanels: MAX_COMPONENTS_PER_WORKSHEET })
  });

  // =========================================================================
  // 3. METADATA-DRIVEN COMPONENT CATALOG & COMPOSABLE DIMENSIONS
  // =========================================================================
  const COMPONENT_GROUPS = Object.freeze([
    { id: 'chart', label: 'Charts & Vargas', labelHi: 'कुण्डली एवं वर्ग' },
    { id: 'table', label: 'Tables & Strengths', labelHi: 'तालिका एवं बल' },
    { id: 'graph', label: 'Graphs & Visuals', labelHi: 'ग्राफ एवं चित्र' },
    { id: 'dasha', label: 'Dasha Systems', labelHi: 'दशा प्रणालियाँ' },
    { id: 'transit', label: 'Transits (Gochar)', labelHi: 'गोचर विश्लेषण' },
    { id: 'kp', label: 'KP System', labelHi: 'कृष्णमूर्ति पद्धति (KP)' },
    { id: 'varshaphala', label: 'Varshaphala (Tajika)', labelHi: 'वर्षफल (ताजिका)' },
    { id: 'chakra', label: 'Classical Chakras', labelHi: 'शास्त्रीय चक्र' },
    { id: 'compatibility', label: 'Compatibility', labelHi: 'मिलान एवं सिनैस्ट्री' },
    { id: 'prashna', label: 'Prashna & Horary', labelHi: 'प्रश्न कुण्डली' },
    { id: 'muhurta', label: 'Muhurta & Panchang', labelHi: 'मुहूर्त एवं पंचांग' },
    { id: 'btr', label: 'BTR & Relocation', labelHi: 'जन्म समय संशोधन एवं स्थान' },
    { id: 'research', label: 'Research & Query', labelHi: 'शोध एवं तुलना' },
    { id: 'shreeji', label: 'Shreeji Integrated', labelHi: 'श्रीजी ज्योतिष केंद्र' }
  ]);

  const COMPOSABLE_DIMENSIONS = Object.freeze({
    chartStyles: Object.freeze(['north', 'south', 'east', 'circular', 'chakra']),
    vargas: Object.freeze([
      'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12',
      'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60',
      'D2_kashinath', 'D3_jagannath', 'D3_somanath',
      'BhavaChalit', 'Chandra', 'Surya', 'Arudha', 'Karakamsha', 'Upapada', 'Sudarshana'
    ]),
    dashaSystems: Object.freeze([
      'vimshottari', 'yogini', 'ashtottari', 'kalachakra', 'chara_knr', 'chara_parashara',
      'narayana', 'shoola', 'drigdasha', 'sthira', 'mandooka', 'trikona', 'yogardha',
      'paryaaya', 'navamsha_dasha', 'sudarshana_chakra', 'shodashottari', 'dwadashottari',
      'panchottari', 'shatabdi', 'chaturashiti', 'dwisaptati', 'shashtihayani', 'shattrimsha',
      'mudda_varshaphala', 'patyayini', 'kp_vimshottari', 'tara_dasha', 'lagna_kendradi',
      'brahma_dasha', 'rashi_dasha', 'nisarga_dasha', 'pinda_ayu', 'amsa_ayu'
    ]),
    tableModes: Object.freeze([
      'planets', 'status_strength', 'houses', 'aspects', 'karakas', 'ashtakavarga_bav',
      'ashtakavarga_sav', 'ashtakavarga_prastara', 'shadbala', 'bhavabala', 'vimshopaka',
      'upagrahas', 'arudhas', 'special_lagnas', 'sahams', 'kp_cusps', 'kp_significators',
      'kp_ruling_planets', 'tarabala', 'chandrabala', 'panchang', 'yogas', 'doshas',
      'avasthas', 'dignities', 'relationships', 'avakahada'
    ]),
    graphTypes: Object.freeze([
      'shadbala_bar', 'bhavabala_bar', 'sav_histogram', 'vimshopaka_radar',
      'dasha_timeline', 'transit_curve', 'varsha_muntha_wave', 'kakshya_heatmap'
    ]),
    referenceFrames: Object.freeze([
      'lagna', 'moon', 'sun', 'arudha_lagna', 'karakamsha', 'varsha_lagna', 'prashna_lagna', 'transit_now'
    ])
  });

  function defComp(id, title, titleHi, group, category, opts) {
    const o = opts || {};
    return Object.freeze({
      id: id,
      title: title,
      titleHi: titleHi,
      group: group,
      category: category,
      varga: o.varga || null,
      composable: Boolean(o.composable),
      defaultSpan: Object.freeze({ rowSpan: o.rowSpan || 1, colSpan: o.colSpan || 1 }),
      tags: Object.freeze(o.tags || [group, category]),
      description: o.description || title
    });
  }

  const RAW_COMPONENTS = [
    // --- Charts & Vargas ---
    defComp('d1_chart', 'Rashi Chart (D1)', 'लग्न कुण्डली (D1)', 'chart', 'horoscope', { varga: 'D1', composable: true, tags: ['rashi', 'lagna', 'natal', 'd1'] }),
    defComp('d2_chart', 'Hora Chart (D2)', 'होरा कुण्डली (D2)', 'chart', 'horoscope', { varga: 'D2', composable: true, tags: ['hora', 'wealth', 'd2'] }),
    defComp('d3_chart', 'Drekkana Chart (D3)', 'द्रेष्काण कुण्डली (D3)', 'chart', 'horoscope', { varga: 'D3', composable: true, tags: ['drekkana', 'siblings', 'd3'] }),
    defComp('d4_chart', 'Chaturthamsha (D4)', 'चतुर्थांश कुण्डली (D4)', 'chart', 'horoscope', { varga: 'D4', composable: true, tags: ['property', 'fortune', 'd4'] }),
    defComp('d7_chart', 'Saptamsha (D7)', 'सप्तांश कुण्डली (D7)', 'chart', 'horoscope', { varga: 'D7', composable: true, tags: ['children', 'progeny', 'd7'] }),
    defComp('d8_chart', 'Ashtamsha (D8)', 'अष्टांश कुण्डली (D8)', 'chart', 'horoscope', { varga: 'D8', composable: true, tags: ['longevity', 'd8'] }),
    defComp('d9_chart', 'Navamsha Chart (D9)', 'नवांश कुण्डली (D9)', 'chart', 'horoscope', { varga: 'D9', composable: true, tags: ['navamsha', 'marriage', 'dharma', 'd9'] }),
    defComp('d10_chart', 'Dashamsha Chart (D10)', 'दशमांश कुण्डली (D10)', 'chart', 'horoscope', { varga: 'D10', composable: true, tags: ['career', 'profession', 'd10'] }),
    defComp('d11_chart', 'Rudramsha (D11)', 'रुद्रांश कुण्डली (D11)', 'chart', 'horoscope', { varga: 'D11', composable: true, tags: ['gains', 'd11'] }),
    defComp('d12_chart', 'Dwadashamsha (D12)', 'द्वादशांश कुण्डली (D12)', 'chart', 'horoscope', { varga: 'D12', composable: true, tags: ['parents', 'lineage', 'd12'] }),
    defComp('d16_chart', 'Shodashamsha (D16)', 'षोडशांश कुण्डली (D16)', 'chart', 'horoscope', { varga: 'D16', composable: true, tags: ['vehicles', 'comforts', 'd16'] }),
    defComp('d20_chart', 'Vimshamsha (D20)', 'विंशांश कुण्डली (D20)', 'chart', 'horoscope', { varga: 'D20', composable: true, tags: ['spirituality', 'upasana', 'd20'] }),
    defComp('d24_chart', 'Chaturvimshamsha (D24)', 'चतुर्विंशांश कुण्डली (D24)', 'chart', 'horoscope', { varga: 'D24', composable: true, tags: ['education', 'vidya', 'd24'] }),
    defComp('d27_chart', 'Saptavimshamsha (D27)', 'सप्तविंशांश कुण्डली (D27)', 'chart', 'horoscope', { varga: 'D27', composable: true, tags: ['strength', 'bhamsha', 'd27'] }),
    defComp('d30_chart', 'Trimshamsha (D30)', 'त्रिशांश कुण्डली (D30)', 'chart', 'horoscope', { varga: 'D30', composable: true, tags: ['arishta', 'health', 'd30'] }),
    defComp('d40_chart', 'Khavedamsha (D40)', 'खवेदांश कुण्डली (D40)', 'chart', 'horoscope', { varga: 'D40', composable: true, tags: ['maternal', 'd40'] }),
    defComp('d45_chart', 'Akshavedamsha (D45)', 'अक्षवेदांश कुण्डली (D45)', 'chart', 'horoscope', { varga: 'D45', composable: true, tags: ['paternal', 'd45'] }),
    defComp('d60_chart', 'Shashtiamsha (D60)', 'षष्ट्यंश कुण्डली (D60)', 'chart', 'horoscope', { varga: 'D60', composable: true, tags: ['karma', 'd60'] }),
    defComp('bhava_chalit_chart', 'Bhava Chalit Chart', 'भाव चलित कुण्डली', 'chart', 'horoscope', { varga: 'BhavaChalit', composable: true, tags: ['chalit', 'cusps'] }),
    defComp('chandra_chart', 'Chandra (Moon) Chart', 'चन्द्र कुण्डली', 'chart', 'horoscope', { varga: 'Chandra', composable: true, tags: ['moon', 'chandra'] }),
    defComp('surya_chart', 'Surya (Sun) Chart', 'सूर्य कुण्डली', 'chart', 'horoscope', { varga: 'Surya', composable: true, tags: ['sun', 'surya'] }),
    defComp('arudha_chart', 'Arudha Lagna Chart', 'आरूढ़ लग्न कुण्डली', 'chart', 'horoscope', { varga: 'Arudha', composable: true, tags: ['jaimini', 'arudha'] }),
    defComp('karakamsha_chart', 'Karakamsha Chart', 'कारकांश कुण्डली', 'chart', 'horoscope', { varga: 'Karakamsha', composable: true, tags: ['jaimini', 'karakamsha'] }),
    defComp('sudarshana_chakra', 'Sudarshana Chakra (3-Ring)', 'सुदर्शन चक्र (त्रि-वलय)', 'chart', 'horoscope', { varga: 'Sudarshana', tags: ['sudarshana', 'lagna', 'moon', 'sun'] }),
    defComp('custom_varga_chart', 'Composable Varga Chart', 'कस्टम वर्ग कुण्डली', 'chart', 'horoscope', { composable: true, tags: ['varga', 'custom'] }),

    // --- Tables & Strengths ---
    defComp('planetary_degrees', 'Planetary Degrees & Nakshatras', 'ग्रह स्पष्ट एवं नक्षत्र', 'table', 'calculations', { tags: ['degrees', 'longitude', 'nakshatra', 'pada'] }),
    defComp('planetary_status_strength', 'Planetary Status & Strength', 'ग्रह अवस्था, अस्त, वक्री एवं बल', 'table', 'calculations', { tags: ['status', 'strength', 'dignity', 'combust', 'retrograde'] }),
    defComp('basic_birth_details', 'Basic Birth & Panchang Details', 'जन्म विवरण एवं पंचांग', 'table', 'horoscope', { tags: ['birth', 'panchang', 'ayanamsha'] }),
    defComp('avakahada_chakra', 'Avakahada & Ghatak Table', 'अवकहड़ा एवं घातक चक्र', 'table', 'calculations', { tags: ['avakahada', 'ghatak', 'varna', 'gana'] }),
    defComp('house_cusps_table', 'Bhava Cusps & Sandhi', 'भाव मध्य एवं संधि', 'table', 'calculations', { tags: ['bhava', 'cusps', 'sandhi'] }),
    defComp('shadbala_table', 'Shadbala 6-Fold Strength Table', 'षड्बल विस्तृत तालिका', 'table', 'calculations', { tags: ['shadbala', 'sthana', 'dig', 'kala', 'chesta'] }),
    defComp('bhavabala_table', 'Bhavabala House Strength Table', 'भावबल तालिका', 'table', 'calculations', { tags: ['bhavabala', 'house strength'] }),
    defComp('vimshopaka_bala_table', 'Vimshopaka Bala Table', 'विंशोपक बल तालिका', 'table', 'calculations', { tags: ['vimshopaka', 'varga strength'] }),
    defComp('ashtakavarga_sav_table', 'Sarvashtakavarga (SAV) Table', 'सर्वाष्टकवर्ग तालिका', 'table', 'calculations', { tags: ['ashtakavarga', 'sav', 'bindu'] }),
    defComp('ashtakavarga_bav_table', 'Bhinnashtakavarga (BAV) Table', 'भिन्नाष्टकवर्ग तालिका', 'table', 'calculations', { tags: ['ashtakavarga', 'bav'] }),
    defComp('ashtakavarga_prastara', 'Prastarashtakavarga & Kakshya', 'प्रस्ताराष्टकवर्ग एवं कक्ष्या', 'table', 'calculations', { tags: ['prastara', 'kakshya'] }),
    defComp('planetary_aspects_table', 'Graha & Rashi Drishti Matrix', 'ग्रह एवं राशि दृष्टि तालिका', 'table', 'calculations', { tags: ['aspects', 'drishti'] }),
    defComp('planetary_friendship_table', 'Panchadha Maitri (5-Fold)', 'पंचधा मैत्री चक्र', 'table', 'calculations', { tags: ['maitri', 'friendship'] }),
    defComp('avastha_table', 'Planetary Avasthas', 'ग्रह अवस्थाएँ (बालादि/दीप्तादि)', 'table', 'calculations', { tags: ['avastha', 'baladi', 'deeptadi'] }),
    defComp('jaimini_karakas_table', 'Jaimini Karakas & Argala', 'जैमिनी कारक एवं अर्गला', 'table', 'calculations', { tags: ['jaimini', 'karaka', 'argala'] }),
    defComp('upagraha_special_lagna_table', 'Upagrahas & Special Lagnas', 'उपग्रह एवं विशेष लग्न', 'table', 'calculations', { tags: ['upagraha', 'gulika', 'mandi', 'hora lagna'] }),
    defComp('varga_lordship_table', 'Shodashvarga Lordship Audit', 'षोडशवर्ग स्वामी तालिका', 'table', 'calculations', { tags: ['varga', 'lordship'] }),
    defComp('yoga_list_panel', 'Classical Yogas & Strengths', 'प्रमुख शास्त्रीय योग', 'table', 'horoscope', { tags: ['yoga', 'rajayoga', 'dhana'] }),
    defComp('dosha_analysis_panel', 'Dosha Screening & Cancellation', 'दोष विश्लेषण एवं भंग', 'table', 'horoscope', { tags: ['dosha', 'manglik', 'kaal sarp', 'pitra'] }),

    // --- Graphs & Visuals ---
    defComp('shadbala_bar_chart', 'Shadbala Bar Graph', 'षड्बल स्तंभ ग्राफ', 'graph', 'calculations', { tags: ['shadbala', 'graph', 'bar'] }),
    defComp('bhavabala_bar_chart', 'Bhavabala Bar Graph', 'भावबल स्तंभ ग्राफ', 'graph', 'calculations', { tags: ['bhavabala', 'graph', 'bar'] }),
    defComp('sav_bar_chart', 'SAV Bindu Histogram', 'सर्वाष्टकवर्ग ग्राफ', 'graph', 'calculations', { tags: ['sav', 'ashtakavarga', 'graph'] }),
    defComp('vimshopaka_radar_chart', 'Vimshopaka Strength Graph', 'विंशोपक बल ग्राफ', 'graph', 'calculations', { tags: ['vimshopaka', 'graph'] }),
    defComp('dasha_timeline_graph', 'Visual Dasha Timeline', 'दशा समयरेखा ग्राफ', 'graph', 'dashas', { tags: ['dasha', 'timeline', 'graph'] }),
    defComp('transit_strength_graph', 'Transit Strength & SAV Curve', 'गोचर बल वक्र ग्राफ', 'graph', 'transits', { tags: ['transit', 'gochar', 'graph'] }),
    defComp('varsha_muntha_graph', 'Varsha & Mudda Strength Graph', 'वर्षफल एवं मुद्दा ग्राफ', 'graph', 'varshaphala', { tags: ['varsha', 'mudda', 'graph'] }),

    // --- Dashas ---
    defComp('vimshottari_dasha', 'Vimshottari Dasha', 'विंशोत्तरी दशा', 'dasha', 'dashas', { composable: true, tags: ['vimshottari', 'mahadasha', 'antardasha'] }),
    defComp('yogini_dasha', 'Yogini Dasha', 'योगिनी दशा', 'dasha', 'dashas', { composable: true, tags: ['yogini', 'dasha'] }),
    defComp('ashtottari_dasha', 'Ashtottari Dasha', 'अष्टोत्तरी दशा', 'dasha', 'dashas', { composable: true, tags: ['ashtottari', 'dasha'] }),
    defComp('chara_dasha', 'Jaimini Chara Dasha', 'जैमिनी चर दशा', 'dasha', 'dashas', { composable: true, tags: ['chara', 'jaimini'] }),
    defComp('narayana_dasha', 'Narayana Dasha', 'नारायण दशा', 'dasha', 'dashas', { composable: true, tags: ['narayana', 'rashi dasha'] }),
    defComp('kalachakra_dasha', 'Kalachakra Dasha', 'कालचक्र दशा', 'dasha', 'dashas', { composable: true, tags: ['kalachakra', 'dasha'] }),
    defComp('shoola_dasha', 'Shoola Dasha', 'शूल दशा', 'dasha', 'dashas', { composable: true, tags: ['shoola', 'longevity'] }),
    defComp('sudarshana_dasha', 'Sudarshana Chakra Dasha', 'सुदर्शन चक्र दशा', 'dasha', 'dashas', { composable: true, tags: ['sudarshana', 'dasha'] }),
    defComp('conditional_dashas', 'Conditional Dashas Suite', 'सशर्त दशाएँ (षोडशोत्तरी आदि)', 'dasha', 'dashas', { composable: true, tags: ['shodashottari', 'dwadashottari', 'conditional'] }),
    defComp('dasha_comparison_dual', 'Dual Dasha Comparison', 'द्वि-दशा तुलनात्मक तालिका', 'dasha', 'dashas', { composable: true, tags: ['dual', 'compare', 'dasha'] }),
    defComp('dasha_pravesh_chart', 'Dasha Pravesh Chart', 'दशा प्रवेश कुण्डली', 'dasha', 'dashas', { tags: ['pravesh', 'dasha'] }),
    defComp('custom_dasha_panel', 'Composable Dasha System', 'कस्टम दशा प्रणाली', 'dasha', 'dashas', { composable: true, tags: ['dasha', 'custom'] }),

    // --- Transits (Gochar) ---
    defComp('transit_chart', 'Current Transit (Gochar) Chart', 'वर्तमान गोचर कुण्डली', 'transit', 'transits', { tags: ['gochar', 'transit'] }),
    defComp('transit_natal_overlay', 'Natal + Transit Double Wheel', 'जन्म + गोचर द्वि-चक्र', 'transit', 'transits', { tags: ['overlay', 'double wheel', 'gochar'] }),
    defComp('transit_table', 'Transit Positions & Vedha Table', 'गोचर स्थिति एवं वेध तालिका', 'transit', 'transits', { tags: ['vedha', 'transit table'] }),
    defComp('gochar_ashtakavarga_scores', 'Gochar Ashtakavarga Kakshya', 'गोचर अष्टकवर्ग कक्ष्या अंक', 'transit', 'transits', { tags: ['kakshya', 'bindu', 'gochar'] }),
    defComp('sade_sati_panel', 'Shani Sade Sati & Dhaiya', 'शनि साढ़ेसाती एवं ढैय्या', 'transit', 'transits', { tags: ['sade sati', 'shani', 'dhaiya'] }),
    defComp('transit_hits_calendar', 'Exact Transit Hits Calendar', 'सटीक गोचर युति/दृष्टि कैलेंडर', 'transit', 'transits', { tags: ['hits', 'calendar', 'transit'] }),
    defComp('eclipse_transit_panel', 'Eclipse Natal Impact', 'ग्रहण गोचर प्रभाव', 'transit', 'transits', { tags: ['eclipse', 'grahan'] }),
    defComp('tara_chandrabala_panel', 'Daily Tarabala & Chandrabala', 'दैनिक ताराबल एवं चन्द्रबल', 'transit', 'transits', { tags: ['tarabala', 'chandrabala'] }),

    // --- KP System ---
    defComp('kp_cuspal_chart', 'KP Placidus Cuspal Chart', 'KP भाव चलित कुण्डली', 'kp', 'calculations', { tags: ['kp', 'placidus', 'cusps'] }),
    defComp('kp_planet_significators', 'KP Planet Significators (ABCD)', 'KP ग्रह कारकत्व (ABCD)', 'kp', 'calculations', { tags: ['kp', 'significators'] }),
    defComp('kp_house_significators', 'KP House Significators', 'KP भाव कारकत्व', 'kp', 'calculations', { tags: ['kp', 'house significators'] }),
    defComp('kp_cusp_sublords', 'KP Cusp Star & Sub-Lords', 'KP भाव उप-स्वामी तालिका', 'kp', 'calculations', { tags: ['kp', 'sublord'] }),
    defComp('kp_ruling_planets', 'KP Ruling Planets', 'KP शासक ग्रह (Ruling Planets)', 'kp', 'miscellaneous', { tags: ['kp', 'ruling planets'] }),
    defComp('kp_horary_panel', 'KP Horary (1–249) Analysis', 'KP प्रश्न (1–249) विश्लेषण', 'kp', 'miscellaneous', { tags: ['kp', 'horary', '249'] }),

    // --- Varshaphala (Tajika) ---
    defComp('varsha_chart', 'Varshaphala Annual Chart', 'वर्षफल कुण्डली', 'varshaphala', 'varshaphala', { tags: ['varsha', 'tajika', 'annual'] }),
    defComp('varsha_muntha_details', 'Varshesha, Muntha & PVB', 'वर्षेश, मुंथा एवं पंचवर्गीय बल', 'varshaphala', 'varshaphala', { tags: ['muntha', 'varshesha', 'pvb'] }),
    defComp('tajika_yogas_panel', 'Tajika Yogas (Itthasala+)', 'ताजिका योग (इत्थशाल आदि)', 'varshaphala', 'varshaphala', { tags: ['tajika', 'itthasala', 'kambula'] }),
    defComp('sahams_table', '36 Tajika Sahams Table', '36 ताजिका सहम तालिका', 'varshaphala', 'varshaphala', { tags: ['saham', 'punya', 'vivaha'] }),
    defComp('mudda_dasha', 'Mudda & Patyayini Dasha', 'मुद्दा एवं पत्यायिनी दशा', 'varshaphala', 'varshaphala', { tags: ['mudda', 'patyayini'] }),
    defComp('masaphala_chart', 'Masaphala (Monthly Tajika)', 'मासफल कुण्डली', 'varshaphala', 'varshaphala', { tags: ['masaphala', 'monthly'] }),
    defComp('dinaphala_chart', 'Dinaphala (Daily Tajika)', 'दिनफल कुण्डली', 'varshaphala', 'varshaphala', { tags: ['dinaphala', 'daily'] }),

    // --- Classical Chakras ---
    defComp('sarvatobhadra_chakra', 'Sarvatobhadra Chakra', 'सर्वतोभद्र चक्र', 'chakra', 'transits', { tags: ['sbc', 'vedha', 'chakra'] }),
    defComp('kota_chakra', 'Kota Chakra', 'कोट चक्र', 'chakra', 'transits', { tags: ['kota', 'chakra'] }),
    defComp('sanghatta_rashi_chakra', 'Sanghatta Rashi/Nakshatra Chakra', 'संघट्ट राशि/नक्षत्र चक्र', 'chakra', 'transits', { tags: ['sanghatta', 'chakra'] }),
    defComp('shani_chakra', 'Shani Chakra', 'शनि चक्र', 'chakra', 'transits', { tags: ['shani', 'chakra'] }),
    defComp('kalachakra_wheel', 'Kalachakra Wheel', 'कालचक्र चित्र', 'chakra', 'dashas', { tags: ['kalachakra', 'wheel'] }),
    defComp('drekkana_body_chakra', 'Medical / Body Part Chakra', 'चिकित्सा एवं अंग चक्र', 'chakra', 'miscellaneous', { tags: ['medical', 'body', 'chakra'] }),
    defComp('nakshatra_panchaka_chakra', 'Navatara & Panchaka Chakra', 'नवतारा एवं पंचक चक्र', 'chakra', 'miscellaneous', { tags: ['navatara', 'panchaka'] }),

    // --- Compatibility ---
    defComp('dual_rashi_charts', 'Partner A & B Rashi Charts', 'वर-वधू लग्न कुण्डली', 'compatibility', 'compatibility', { tags: ['dual', 'synastry', 'd1'] }),
    defComp('dual_navamsha_charts', 'Partner A & B Navamsha Charts', 'वर-वधू नवांश कुण्डली', 'compatibility', 'compatibility', { tags: ['dual', 'synastry', 'd9'] }),
    defComp('ashtakoot_table', 'Ashtakoot 36-Point Milan', 'अष्टकूट गुण मिलान (36 अंक)', 'compatibility', 'compatibility', { tags: ['ashtakoot', 'guna milan'] }),
    defComp('dashakoot_table', 'South Indian Dashakoot Milan', 'दशकूट विवाह मिलान', 'compatibility', 'compatibility', { tags: ['dashakoot', 'porutham'] }),
    defComp('manglik_compatibility', 'Manglik & Cancellation Check', 'मांगलिक एवं दोष परिहार', 'compatibility', 'compatibility', { tags: ['manglik', 'kuja dosha'] }),
    defComp('synastry_overlay_chart', 'Synastry Overlay Wheel', 'संयुक्त सिनैस्ट्री चक्र', 'compatibility', 'compatibility', { tags: ['synastry', 'overlay'] }),
    defComp('dasha_sync_panel', 'Partner Dasha Synchronization', 'युगल दशा समन्वय', 'compatibility', 'compatibility', { tags: ['dasha sync', 'compatibility'] }),

    // --- Prashna, Muhurta & Panchang ---
    defComp('prashna_chart', 'Prashna (Horary) Chart', 'प्रश्न कुण्डली', 'prashna', 'miscellaneous', { tags: ['prashna', 'horary'] }),
    defComp('prashna_arudha_panel', 'Prashna Arudha & Trisphuta', 'प्रश्न आरूढ़ एवं त्रिस्फुट', 'prashna', 'miscellaneous', { tags: ['prashna', 'trisphuta', 'arudha'] }),
    defComp('muhurta_finder_panel', 'Auspicious Muhurta Finder', 'शुभ मुहूर्त खोजक', 'muhurta', 'miscellaneous', { tags: ['muhurta', 'electional'] }),
    defComp('panchang_panel', 'Daily Panchang & Rahukaal', 'दैनिक पंचांग एवं राहुकाल', 'muhurta', 'miscellaneous', { tags: ['panchang', 'tithi', 'nakshatra'] }),
    defComp('choghadiya_hora_panel', 'Choghadiya & Planetary Hora', 'चौघड़िया एवं ग्रह होरा', 'muhurta', 'miscellaneous', { tags: ['choghadiya', 'hora'] }),
    defComp('electional_strength_table', 'Panchaka, Bhadra & Agnivasa', 'पंचक, भद्रा एवं अग्निवास', 'muhurta', 'miscellaneous', { tags: ['bhadra', 'panchaka', 'agnivasa'] }),

    // --- BTR & Relocation ---
    defComp('btr_life_events_panel', 'BTR Life Events Verification', 'जन्म समय संशोधन (जीवन घटनाएँ)', 'btr', 'miscellaneous', { tags: ['btr', 'rectification'] }),
    defComp('btr_pranapada_kunda', 'Pranapada, Kunda & Tatwa BTR', 'प्राणपद, कुण्ड एवं तत्व शोधन', 'btr', 'miscellaneous', { tags: ['pranapada', 'kunda', 'btr'] }),
    defComp('btr_d60_sensitivity', 'D60 / D9 Lagna Sensitivity', 'D60/D9 लग्न संवेदनशीलता', 'btr', 'miscellaneous', { tags: ['d60', 'btr', 'sensitivity'] }),
    defComp('relocation_chart', 'Relocated Birth Chart', 'स्थान परिवर्तन कुण्डली', 'btr', 'miscellaneous', { tags: ['relocation', 'city'] }),
    defComp('astro_cartography_panel', 'Astro-Cartography & City Score', 'ज्योतिष-भूगोल एवं नगर बल', 'btr', 'miscellaneous', { tags: ['astrocartography', 'relocation'] }),

    // --- Research & Shreeji Integrated ---
    defComp('research_query_panel', 'Chart Research & Yoga Filter', 'कुण्डली शोध एवं योग फ़िल्टर', 'research', 'miscellaneous', { tags: ['research', 'filter', 'database'] }),
    defComp('sjk_consultation_brain', 'Shreeji Consultation Brain', 'श्रीजी परामर्श मस्तिष्क (4,684 सूत्र)', 'shreeji', 'miscellaneous', { tags: ['shreeji', 'sutras', 'brain'] }),
    defComp('sjk_guruji_lessons', 'Shreeji Guruji Lessons', 'श्रीजी गुरुजी पाठ (566 सूत्र)', 'shreeji', 'miscellaneous', { tags: ['shreeji', 'guruji', 'lessons'] }),
    defComp('sjk_faladesh_summary', 'Shreeji Hindi Faladesh', 'श्रीजी हिन्दी फलादेश संश्लेषण', 'shreeji', 'miscellaneous', { tags: ['shreeji', 'faladesh', 'hindi'] }),
    defComp('sjk_remedies_panel', 'Shreeji Remedies & Upaya', 'रत्न, मंत्र, दान एवं उपाय', 'shreeji', 'miscellaneous', { tags: ['shreeji', 'remedies', 'upaya'] }),
    defComp('sjk_question_cockpit', 'Shreeji Question Cockpit', 'श्रीजी प्रश्न कॉकपिट', 'shreeji', 'miscellaneous', { tags: ['shreeji', 'question', 'cockpit'] }),
    defComp('sjk_casebook_notes', 'Shreeji Client Casebook', 'श्रीजी जातक केस-बुक नोट्स', 'shreeji', 'miscellaneous', { tags: ['shreeji', 'casebook', 'notes'] })
  ];

  const COMPONENT_CATALOG = Object.freeze(
    RAW_COMPONENTS.reduce(function (acc, c) {
      acc[c.id] = c;
      return acc;
    }, {})
  );

  /**
   * Compose a dynamic component specification for the "Charts and Tables Selection" dialog
   * without hardcoding a 10,000-item static array.
   */
  function composeComponentSpec(opts) {
    const o = opts || {};
    const kind = o.kind || 'chart';
    const varga = o.varga || null;
    const chartStyle = o.chartStyle || 'north';
    const dashaSystem = o.dashaSystem || null;
    const tableMode = o.tableMode || null;
    const graphType = o.graphType || null;
    const referenceFrame = o.referenceFrame || 'lagna';

    let type = o.type || null;
    let title = o.title || null;

    if (!type) {
      if (kind === 'chart' && varga) {
        type = 'composed:chart:' + varga + ':' + chartStyle + ':' + referenceFrame;
        title = title || (varga + ' Chart (' + chartStyle + ', ' + referenceFrame + ')');
      } else if (kind === 'dasha' && dashaSystem) {
        type = 'composed:dasha:' + dashaSystem + ':' + referenceFrame;
        title = title || (dashaSystem.replace(/_/g, ' ') + ' Dasha');
      } else if (kind === 'table' && tableMode) {
        type = 'composed:table:' + tableMode + (varga ? ':' + varga : '');
        title = title || (tableMode.replace(/_/g, ' ') + (varga ? ' (' + varga + ')' : ''));
      } else if (kind === 'graph' && graphType) {
        type = 'composed:graph:' + graphType + (varga ? ':' + varga : '');
        title = title || (graphType.replace(/_/g, ' ') + ' Graph');
      } else {
        type = 'd1_chart';
        title = title || COMPONENT_CATALOG.d1_chart.title;
      }
    }

    const baseMeta = COMPONENT_CATALOG[type];
    return {
      type: type,
      title: title || (baseMeta ? baseMeta.title : type),
      config: Object.assign({
        kind: kind,
        varga: varga,
        chartStyle: chartStyle,
        dashaSystem: dashaSystem,
        tableMode: tableMode,
        graphType: graphType,
        referenceFrame: referenceFrame
      }, o.config || {})
    };
  }

  function getComponentMeta(type) {
    if (!type) return null;
    if (COMPONENT_CATALOG[type]) return COMPONENT_CATALOG[type];
    if (typeof type === 'string' && type.indexOf('composed:') === 0) {
      const parts = type.split(':');
      const kind = parts[1] || 'chart';
      const primary = parts[2] || 'custom';
      return {
        id: type,
        title: primary.replace(/_/g, ' '),
        titleHi: primary,
        group: kind,
        category: kind === 'dasha' ? 'dashas' : (kind === 'table' || kind === 'graph' ? 'calculations' : 'horoscope'),
        varga: kind === 'chart' ? primary : null,
        composable: true,
        dynamic: true,
        defaultSpan: { rowSpan: 1, colSpan: 1 },
        tags: [kind, primary, 'composed'],
        description: 'Dynamically composed ' + kind + ' component (' + parts.slice(2).join(' / ') + ')'
      };
    }
    return null;
  }

  function listCatalogComponents(filter) {
    const f = filter || {};
    const q = f.query ? String(f.query).trim().toLowerCase() : '';
    return RAW_COMPONENTS.filter(function (c) {
      if (f.group && c.group !== f.group) return false;
      if (f.category && c.category !== f.category) return false;
      if (f.composableOnly && !c.composable) return false;
      if (q) {
        const hay = [c.id, c.title, c.titleHi, c.group, c.category, c.description].concat(c.tags).join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  // =========================================================================
  // 4. PANEL & WORKSHEET BUILDERS + 108 STARTER TEMPLATES
  // =========================================================================
  function makePanel(panelId, type, row, col, rowSpan, colSpan, opts) {
    const o = opts || {};
    const meta = getComponentMeta(type);
    return {
      panelId: panelId,
      type: type,
      title: o.title || (meta ? meta.title : type),
      row: Math.max(1, Number(row) || 1),
      col: Math.max(1, Number(col) || 1),
      rowSpan: Math.max(1, Number(rowSpan) || 1),
      colSpan: Math.max(1, Number(colSpan) || 1),
      minimized: Boolean(o.minimized),
      hidden: Boolean(o.hidden),
      config: o.config ? deepClone(o.config) : {}
    };
  }

  function buildGridPanels(types, rows, cols) {
    const panels = [];
    const total = Math.min(types.length, MAX_COMPONENTS_PER_WORKSHEET);
    for (let i = 0; i < total; i++) {
      const r = Math.floor(i / cols) + 1;
      const c = (i % cols) + 1;
      const spec = typeof types[i] === 'string' ? { type: types[i] } : types[i];
      panels.push(makePanel(
        'p' + (i + 1),
        spec.type,
        spec.row || r,
        spec.col || c,
        spec.rowSpan || 1,
        spec.colSpan || 1,
        spec
      ));
    }
    return panels;
  }

  function makeStarter(slot, title, titleHi, category, preset, rows, cols, panels, opts) {
    const o = opts || {};
    return {
      slot: slot,
      id: 'slot_' + slot,
      title: title,
      titleHi: titleHi || title,
      category: category,
      isStarter: true,
      isEmpty: false,
      isFavorite: Boolean(o.isFavorite),
      grid: {
        preset: preset || 'custom',
        rows: rows,
        cols: cols,
        gap: o.gap || 8
      },
      panels: panels,
      meta: {
        description: o.description || title,
        author: 'Parashara Light 9.0 / Shreeji',
        version: 1
      }
    };
  }

  function createDefaultSlot1() {
    // EXACT 6-pane classic layout for Default Slot 1 ("1. Birth Chart I")
    // 4 cols x 3 rows:
    //   Row 1: [d1_chart (cols 1-2, 50% width, rows 1-2)] [d9_chart (col 3)] [vimshottari_dasha (col 4)]
    //   Row 2: [d1_chart cont.]                           [planetary_degrees (cols 3-4)]
    //   Row 3: [planetary_status_strength (cols 1-2)]     [shadbala_bar_chart (cols 3-4)]
    return makeStarter(
      1,
      '1. Birth Chart I',
      '1. जन्म कुण्डली I (क्लासिक)',
      'horoscope',
      'custom',
      3,
      4,
      [
        makePanel('p1', 'd1_chart', 1, 1, 2, 2, { title: 'Rashi Chart (D1)' }),
        makePanel('p2', 'd9_chart', 1, 3, 1, 1, { title: 'Navamsha Chart (D9)' }),
        makePanel('p3', 'vimshottari_dasha', 1, 4, 1, 1, { title: 'Vimshottari Dasha' }),
        makePanel('p4', 'planetary_degrees', 2, 3, 1, 2, { title: 'Planetary Degrees' }),
        makePanel('p5', 'planetary_status_strength', 3, 1, 1, 2, { title: 'Planetary Status & Strength' }),
        makePanel('p6', 'shadbala_bar_chart', 3, 3, 1, 2, { title: 'Shadbala Bar Chart' })
      ],
      { isFavorite: true, description: 'Classic 6-pane Parashara Light 9.0 default Birth Chart I layout' }
    );
  }

  function buildStarterTemplates() {
    const list = [];

    // ---- HOROSCOPE (Slots 1..24) ----
    list.push(createDefaultSlot1());

    const horoscopeSpecs = [
      [2, '2. Birth Chart II (Classic Varga)', '2. जन्म कुण्डली II', '3x2', 2, 3, ['d1_chart', 'd9_chart', 'bhava_chalit_chart', 'basic_birth_details', 'planetary_degrees', 'vimshottari_dasha']],
      [3, '3. Complete Natal Overview', '3. संपूर्ण जन्म कुण्डली सारांश', '3x3', 3, 3, ['d1_chart', 'd9_chart', 'chandra_chart', 'planetary_degrees', 'planetary_status_strength', 'vimshottari_dasha', 'yoga_list_panel', 'dosha_analysis_panel', 'shadbala_bar_chart']],
      [4, '4. Shodashvarga Quad (D1-D9-D10-D12)', '4. प्रमुख चतुर्वर्ग (D1-D9-D10-D12)', '2x2', 2, 2, ['d1_chart', 'd9_chart', 'd10_chart', 'd12_chart']],
      [5, '5. Career & Profession (D1 + D10)', '5. करियर एवं आजीविका (D1 + D10)', '3x2', 2, 3, ['d1_chart', 'd10_chart', 'd9_chart', 'vimshottari_dasha', 'shadbala_bar_chart', 'yoga_list_panel']],
      [6, '6. Marriage & Relationships (D1 + D9)', '6. विवाह एवं दांपत्य (D1 + D9)', '3x2', 2, 3, ['d1_chart', 'd9_chart', 'arudha_chart', 'dosha_analysis_panel', 'vimshottari_dasha', 'planetary_status_strength']],
      [7, '7. Progeny & Children (D1 + D7)', '7. संतान सुख (D1 + D7)', '2x2', 2, 2, ['d1_chart', 'd7_chart', 'd9_chart', 'vimshottari_dasha']],
      [8, '8. Wealth & Prosperity (D1 + D2 + D11)', '8. धन एवं समृद्धि (D1 + D2 + D11)', '3x2', 2, 3, ['d1_chart', 'd2_chart', 'd11_chart', 'yoga_list_panel', 'ashtakavarga_sav_table', 'vimshottari_dasha']],
      [9, '9. Property & Vehicles (D1 + D4 + D16)', '9. भूमि, भवन एवं वाहन (D4 + D16)', '2x2', 2, 2, ['d1_chart', 'd4_chart', 'd16_chart', 'bhavabala_bar_chart']],
      [10, '10. Education & Intellect (D1 + D24)', '10. शिक्षा एवं विद्या (D1 + D24)', '2x2', 2, 2, ['d1_chart', 'd24_chart', 'd9_chart', 'vimshottari_dasha']],
      [11, '11. Spiritual Growth (D1 + D20)', '11. आध्यात्म एवं उपासना (D1 + D20)', '2x2', 2, 2, ['d1_chart', 'd20_chart', 'karakamsha_chart', 'yoga_list_panel']],
      [12, '12. Health & Longevity (D1 + D30 + D8)', '12. स्वास्थ्य एवं आयु (D30 + D8)', '3x2', 2, 3, ['d1_chart', 'd30_chart', 'd8_chart', 'shoola_dasha', 'drekkana_body_chakra', 'dosha_analysis_panel']],
      [13, '13. Past Karma & D60 Shashtiamsha', '13. पूर्व कर्म एवं षष्ट्यंश (D60)', '2x2', 2, 2, ['d1_chart', 'd60_chart', 'd9_chart', 'varga_lordship_table']],
      [14, '14. Siblings & Courage (D1 + D3)', '14. सहोदर एवं पराक्रम (D1 + D3)', '2x2', 2, 2, ['d1_chart', 'd3_chart', 'planetary_status_strength', 'bhavabala_table']],
      [15, '15. Parents & Lineage (D1 + D12)', '15. माता-पिता एवं कुल (D1 + D12)', '2x2', 2, 2, ['d1_chart', 'd12_chart', 'd40_chart', 'd45_chart']],
      [16, '16. Chandra & Surya Lagnas', '16. चन्द्र एवं सूर्य लग्न', '3x2', 2, 3, ['d1_chart', 'chandra_chart', 'surya_chart', 'planetary_degrees', 'ashtakavarga_sav_table', 'vimshottari_dasha']],
      [17, '17. Bhava Chalit vs Rashi', '17. भाव चलित बनाम लग्न', '2x2', 2, 2, ['d1_chart', 'bhava_chalit_chart', 'house_cusps_table', 'planetary_degrees']],
      [18, '18. Jaimini Arudha & Karakamsha', '18. जैमिनी आरूढ़ एवं कारकांश', '3x2', 2, 3, ['d1_chart', 'arudha_chart', 'karakamsha_chart', 'jaimini_karakas_table', 'chara_dasha', 'narayana_dasha']],
      [19, '19. Classical Yogas & Rajayogas', '19. शास्त्रीय योग एवं राजयोग', '2x2', 2, 2, ['d1_chart', 'd9_chart', 'yoga_list_panel', 'shadbala_bar_chart']],
      [20, '20. Dosha Screening & Cancellation', '20. दोष विश्लेषण एवं परिहार', '2x2', 2, 2, ['d1_chart', 'd9_chart', 'dosha_analysis_panel', 'sjk_remedies_panel']],
      [21, '21. Sudarshana 3-Ring Perspective', '21. सुदर्शन त्रि-चक्र दृष्टिकोण', '2x2', 2, 2, ['sudarshana_chakra', 'd1_chart', 'sudarshana_dasha', 'planetary_degrees']],
      [22, '22. Planetary Avasthas & Dignities', '22. ग्रह अवस्था एवं मर्यादा', '2x2', 2, 2, ['d1_chart', 'avastha_table', 'planetary_status_strength', 'planetary_friendship_table']],
      [23, '23. High-Density 9-Varga Matrix', '23. नव-वर्ग कुण्डली मैट्रिक्स', '3x3', 3, 3, ['d1_chart', 'd2_chart', 'd3_chart', 'd4_chart', 'd7_chart', 'd9_chart', 'd10_chart', 'd12_chart', 'd30_chart']],
      [24, '24. Complete 16-Varga Shodashvarga Wall', '24. संपूर्ण षोडशवर्ग दीवार', '4x4', 4, 4, ['d1_chart', 'd2_chart', 'd3_chart', 'd4_chart', 'd7_chart', 'd9_chart', 'd10_chart', 'd12_chart', 'd16_chart', 'd20_chart', 'd24_chart', 'd27_chart', 'd30_chart', 'd40_chart', 'd45_chart', 'd60_chart']]
    ];

    // ---- CALCULATIONS (Slots 25..42) ----
    const calcSpecs = [
      [25, '25. Shadbala Complete Breakdown', '25. षड्बल संपूर्ण विवरण', '2x2', 2, 2, ['d1_chart', 'shadbala_table', 'shadbala_bar_chart', 'planetary_status_strength']],
      [26, '26. Bhavabala House Strength', '26. भावबल विस्तृत विश्लेषण', '2x2', 2, 2, ['d1_chart', 'bhavabala_table', 'bhavabala_bar_chart', 'house_cusps_table']],
      [27, '27. Shadbala & Bhavabala Visual Suite', '27. षड्बल एवं भावबल ग्राफ सूट', '2x2', 2, 2, ['shadbala_bar_chart', 'bhavabala_bar_chart', 'shadbala_table', 'bhavabala_table']],
      [28, '28. Sarvashtakavarga (SAV) Master', '28. सर्वाष्टकवर्ग मास्टर', '2x2', 2, 2, ['d1_chart', 'ashtakavarga_sav_table', 'sav_bar_chart', 'gochar_ashtakavarga_scores']],
      [29, '29. Bhinnashtakavarga (BAV) Explorer', '29. भिन्नाष्टकवर्ग अन्वेषक', '2x2', 2, 2, ['d1_chart', 'ashtakavarga_bav_table', 'ashtakavarga_sav_table', 'sav_bar_chart']],
      [30, '30. Prastarashtakavarga & Kakshya', '30. प्रस्ताराष्टकवर्ग एवं कक्ष्या', '2x2', 2, 2, ['d1_chart', 'ashtakavarga_prastara', 'ashtakavarga_bav_table', 'gochar_ashtakavarga_scores']],
      [31, '31. Vimshopaka Bala Multi-Varga', '31. विंशोपक बहु-वर्ग बल', '2x2', 2, 2, ['d1_chart', 'vimshopaka_bala_table', 'vimshopaka_radar_chart', 'varga_lordship_table']],
      [32, '32. Graha & Rashi Drishti Matrix', '32. ग्रह एवं राशि दृष्टि मैट्रिक्स', '2x2', 2, 2, ['d1_chart', 'planetary_aspects_table', 'planetary_degrees', 'planetary_friendship_table']],
      [33, '33. Panchadha Maitri (5-Fold Friendship)', '33. पंचधा मैत्री विश्लेषण', '2x2', 2, 2, ['d1_chart', 'planetary_friendship_table', 'planetary_status_strength', 'avastha_table']],
      [34, '34. Planetary Degrees & Nakshatra Pada', '34. ग्रह स्पष्ट एवं नक्षत्र पद', '2x2', 2, 2, ['d1_chart', 'planetary_degrees', 'basic_birth_details', 'avakahada_chakra']],
      [35, '35. House Cusps & Bhava Sandhi', '35. भाव मध्य एवं संधि तालिका', '2x2', 2, 2, ['bhava_chalit_chart', 'house_cusps_table', 'd1_chart', 'planetary_degrees']],
      [36, '36. Upagrahas & Special Lagnas', '36. उपग्रह एवं विशेष लग्न', '2x2', 2, 2, ['d1_chart', 'upagraha_special_lagna_table', 'arudha_chart', 'basic_birth_details']],
      [37, '37. Jaimini Karakas & Argala', '37. जैमिनी कारक एवं अर्गला', '2x2', 2, 2, ['d1_chart', 'jaimini_karakas_table', 'karakamsha_chart', 'arudha_chart']],
      [38, '38. Avakahada & Ghatak Reference', '38. अवकहड़ा एवं घातक संदर्भ', '2x2', 2, 2, ['basic_birth_details', 'avakahada_chakra', 'd1_chart', 'nakshatra_panchaka_chakra']],
      [39, '39. KP Cuspal Sub-Lord Table', '39. KP भाव उप-स्वामी तालिका', '2x2', 2, 2, ['kp_cuspal_chart', 'kp_cusp_sublords', 'planetary_degrees', 'kp_ruling_planets']],
      [40, '40. KP Planet & House Significators', '40. KP ग्रह एवं भाव कारकत्व', '2x2', 2, 2, ['kp_cuspal_chart', 'kp_planet_significators', 'kp_house_significators', 'vimshottari_dasha']],
      [41, '41. Varga Lordship & Dignity Audit', '41. वर्ग स्वामी एवं मर्यादा ऑडिट', '2x2', 2, 2, ['d1_chart', 'd9_chart', 'varga_lordship_table', 'vimshopaka_bala_table']],
      [42, '42. Planetary Combustion & Retrograde', '42. ग्रह अस्त एवं वक्री स्थिति', '2x2', 2, 2, ['d1_chart', 'planetary_status_strength', 'avastha_table', 'shadbala_table']]
    ];

    // ---- DASHAS (Slots 43..58) ----
    const dashaSpecs = [
      [43, '43. Vimshottari Dasha Master', '43. विंशोत्तरी दशा मास्टर', '2x2', 2, 2, ['d1_chart', 'vimshottari_dasha', 'd9_chart', 'dasha_timeline_graph']],
      [44, '44. Vimshottari + D1 + D9 + Transit', '44. विंशोत्तरी + D1 + D9 + गोचर', '2x2', 2, 2, ['d1_chart', 'd9_chart', 'vimshottari_dasha', 'transit_chart']],
      [45, '45. Yogini Dasha Workstation', '45. योगिनी दशा कार्यक्षेत्र', '2x2', 2, 2, ['d1_chart', 'yogini_dasha', 'vimshottari_dasha', 'planetary_degrees']],
      [46, '46. Ashtottari Dasha Workstation', '46. अष्टोत्तरी दशा कार्यक्षेत्र', '2x2', 2, 2, ['d1_chart', 'ashtottari_dasha', 'd9_chart', 'planetary_status_strength']],
      [47, '47. Jaimini Chara Dasha', '47. जैमिनी चर दशा', '2x2', 2, 2, ['d1_chart', 'chara_dasha', 'jaimini_karakas_table', 'karakamsha_chart']],
      [48, '48. Narayana Dasha Analysis', '48. नारायण दशा विश्लेषण', '2x2', 2, 2, ['d1_chart', 'narayana_dasha', 'arudha_chart', 'd9_chart']],
      [49, '49. Kalachakra Dasha & Wheel', '49. कालचक्र दशा एवं चित्र', '2x2', 2, 2, ['d1_chart', 'kalachakra_dasha', 'kalachakra_wheel', 'planetary_degrees']],
      [50, '50. Shoola Dasha (Health & Events)', '50. शूल दशा (स्वास्थ्य एवं घटनाएँ)', '2x2', 2, 2, ['d1_chart', 'shoola_dasha', 'd8_chart', 'd30_chart']],
      [51, '51. Sudarshana Chakra Dasha', '51. सुदर्शन चक्र दशा', '2x2', 2, 2, ['sudarshana_chakra', 'sudarshana_dasha', 'd1_chart', 'transit_chart']],
      [52, '52. Conditional Dashas (Shodashottari+)', '52. सशर्त दशा प्रणालियाँ', '2x2', 2, 2, ['d1_chart', 'conditional_dashas', 'vimshottari_dasha', 'basic_birth_details']],
      [53, '53. Dual Dasha (Vimshottari + Yogini)', '53. द्वि-दशा (विंशोत्तरी + योगिनी)', '3x2', 2, 3, ['d1_chart', 'vimshottari_dasha', 'yogini_dasha', 'd9_chart', 'dasha_comparison_dual', 'transit_chart']],
      [54, '54. Dual Dasha (Vimshottari + Chara)', '54. द्वि-दशा (विंशोत्तरी + चर)', '3x2', 2, 3, ['d1_chart', 'vimshottari_dasha', 'chara_dasha', 'jaimini_karakas_table', 'dasha_comparison_dual', 'karakamsha_chart']],
      [55, '55. Dasha Pravesh Chart & Analysis', '55. दशा प्रवेश कुण्डली विश्लेषण', '2x2', 2, 2, ['d1_chart', 'dasha_pravesh_chart', 'vimshottari_dasha', 'planetary_degrees']],
      [56, '56. Visual Dasha Timeline & Strength', '56. दृश्य दशा समयरेखा एवं बल', '2x2', 2, 2, ['dasha_timeline_graph', 'shadbala_bar_chart', 'vimshottari_dasha', 'd1_chart']],
      [57, '57. Career Timing (D10 + Vimshottari)', '57. करियर समय निर्धारण (D10 + दशा)', '2x2', 2, 2, ['d10_chart', 'vimshottari_dasha', 'transit_chart', 'dasha_timeline_graph']],
      [58, '58. Marriage Timing (D9 + Vim + Transit)', '58. विवाह समय निर्धारण (D9 + दशा + गोचर)', '2x2', 2, 2, ['d9_chart', 'vimshottari_dasha', 'transit_natal_overlay', 'ashtakavarga_sav_table']]
    ];

    // ---- TRANSITS (Slots 59..72) ----
    const transitSpecs = [
      [59, '59. Current Gochar Overview', '59. वर्तमान गोचर सारांश', '2x2', 2, 2, ['d1_chart', 'transit_chart', 'transit_table', 'gochar_ashtakavarga_scores']],
      [60, '60. Natal + Transit Double Wheel', '60. जन्म + गोचर द्वि-चक्र', '2x2', 2, 2, ['transit_natal_overlay', 'transit_table', 'vimshottari_dasha', 'tara_chandrabala_panel']],
      [61, '61. Gochar Ashtakavarga Kakshya', '61. गोचर अष्टकवर्ग कक्ष्या विश्लेषण', '2x2', 2, 2, ['transit_chart', 'gochar_ashtakavarga_scores', 'ashtakavarga_prastara', 'sav_bar_chart']],
      [62, '62. Shani Sade Sati & Dhaiya Tracker', '62. शनि साढ़ेसाती एवं ढैय्या ट्रैकर', '2x2', 2, 2, ['chandra_chart', 'sade_sati_panel', 'shani_chakra', 'transit_table']],
      [63, '63. Jupiter & Saturn Double Transit', '63. गुरु-शनि द्वि-गोचर सिद्धांत', '2x2', 2, 2, ['d1_chart', 'transit_natal_overlay', 'gochar_ashtakavarga_scores', 'transit_hits_calendar']],
      [64, '64. Sarvatobhadra Chakra Transit Vedha', '64. सर्वतोभद्र चक्र गोचर वेध', '2x2', 2, 2, ['sarvatobhadra_chakra', 'transit_table', 'd1_chart', 'tara_chandrabala_panel']],
      [65, '65. Kota Chakra Protective Transit', '65. कोट चक्र रक्षात्मक गोचर', '2x2', 2, 2, ['kota_chakra', 'd1_chart', 'transit_table', 'sade_sati_panel']],
      [66, '66. Eclipse Impact on Natal Chart', '66. ग्रहण का जन्म कुण्डली पर प्रभाव', '2x2', 2, 2, ['d1_chart', 'eclipse_transit_panel', 'transit_natal_overlay', 'dosha_analysis_panel']],
      [67, '67. Transit Hits & Exact Aspect Calendar', '67. सटीक गोचर युति/दृष्टि कैलेंडर', '2x2', 2, 2, ['transit_hits_calendar', 'transit_table', 'd1_chart', 'vimshottari_dasha']],
      [68, '68. Daily Tarabala & Chandrabala', '68. दैनिक ताराबल एवं चन्द्रबल', '2x2', 2, 2, ['tara_chandrabala_panel', 'panchang_panel', 'chandra_chart', 'transit_chart']],
      [69, '69. Sanghatta & Nakshatra Transits', '69. संघट्ट एवं नक्षत्र गोचर', '2x2', 2, 2, ['sanghatta_rashi_chakra', 'nakshatra_panchaka_chakra', 'transit_table', 'd1_chart']],
      [70, '70. Shani Chakra & Slow Planets', '70. शनि चक्र एवं मंद गति ग्रह', '2x2', 2, 2, ['shani_chakra', 'sade_sati_panel', 'transit_chart', 'ashtakavarga_bav_table']],
      [71, '71. Transit Strength Curve & SAV', '71. गोचर बल वक्र एवं SAV', '2x2', 2, 2, ['transit_strength_graph', 'sav_bar_chart', 'gochar_ashtakavarga_scores', 'transit_table']],
      [72, '72. Dasha + Transit Convergence', '72. दशा एवं गोचर संगम', '3x2', 2, 3, ['d1_chart', 'transit_natal_overlay', 'vimshottari_dasha', 'gochar_ashtakavarga_scores', 'transit_hits_calendar', 'sade_sati_panel']]
    ];

    // ---- VARSHAPHALA (Slots 73..84) ----
    const varshaSpecs = [
      [73, '73. Varshaphala Annual Overview', '73. वर्षफल वार्षिक सारांश', '3x2', 2, 3, ['varsha_chart', 'd1_chart', 'varsha_muntha_details', 'mudda_dasha', 'tajika_yogas_panel', 'sahams_table']],
      [74, '74. Varsha Chart + Muntha + Varshesha', '74. वर्ष कुण्डली + मुंथा + वर्षेश', '2x2', 2, 2, ['varsha_chart', 'varsha_muntha_details', 'mudda_dasha', 'planetary_degrees']],
      [75, '75. Tajika Yogas & Aspects', '75. ताजिका योग एवं दृष्टि', '2x2', 2, 2, ['varsha_chart', 'tajika_yogas_panel', 'planetary_aspects_table', 'varsha_muntha_details']],
      [76, '76. 36 Tajika Sahams Explorer', '76. 36 ताजिका सहम अन्वेषक', '2x2', 2, 2, ['varsha_chart', 'sahams_table', 'varsha_muntha_details', 'mudda_dasha']],
      [77, '77. Mudda & Patyayini Annual Dashas', '77. मुद्दा एवं पत्यायिनी दशा', '2x2', 2, 2, ['varsha_chart', 'mudda_dasha', 'varsha_muntha_graph', 'vimshottari_dasha']],
      [78, '78. Natal vs Varsha Side-by-Side', '78. जन्म बनाम वर्ष कुण्डली', '2x2', 2, 2, ['d1_chart', 'varsha_chart', 'varsha_muntha_details', 'tajika_yogas_panel']],
      [79, '79. Masaphala (Monthly Tajika)', '79. मासफल (मासिक ताजिका)', '2x2', 2, 2, ['varsha_chart', 'masaphala_chart', 'mudda_dasha', 'tajika_yogas_panel']],
      [80, '80. Dinaphala (Daily Tajika)', '80. दिनफल (दैनिक ताजिका)', '2x2', 2, 2, ['masaphala_chart', 'dinaphala_chart', 'panchang_panel', 'tara_chandrabala_panel']],
      [81, '81. Varsha D9 & Career (D10)', '81. वर्षफल नवांश एवं करियर', '2x2', 2, 2, ['varsha_chart', 'd9_chart', 'd10_chart', 'sahams_table']],
      [82, '82. Varsha Strength & Mudda Graph', '82. वर्षफल बल एवं मुद्दा ग्राफ', '2x2', 2, 2, ['varsha_chart', 'varsha_muntha_graph', 'varsha_muntha_details', 'mudda_dasha']],
      [83, '83. Varsha + Current Transit Overlay', '83. वर्षफल + गोचर संयोजन', '2x2', 2, 2, ['varsha_chart', 'transit_chart', 'mudda_dasha', 'gochar_ashtakavarga_scores']],
      [84, '84. Annual Consultation Brief (Shreeji)', '84. वार्षिक परामर्श संक्षेप (श्रीजी)', '2x2', 2, 2, ['varsha_chart', 'varsha_muntha_details', 'sjk_faladesh_summary', 'sjk_remedies_panel']]
    ];

    // ---- COMPATIBILITY (Slots 85..94) ----
    const compatSpecs = [
      [85, '85. Marriage Matchmaking (Ashtakoot)', '85. विवाह मिलान (अष्टकूट)', '2x2', 2, 2, ['dual_rashi_charts', 'ashtakoot_table', 'manglik_compatibility', 'dual_navamsha_charts']],
      [86, '86. Dual D1 + D9 + Ashtakoot', '86. द्वि-लग्न + नवांश + अष्टकूट', '3x2', 2, 3, ['dual_rashi_charts', 'dual_navamsha_charts', 'ashtakoot_table', 'manglik_compatibility', 'dasha_sync_panel', 'synastry_overlay_chart']],
      [87, '87. South Indian Dashakoot Milan', '87. दक्षिण भारतीय दशकूट मिलान', '2x2', 2, 2, ['dual_rashi_charts', 'dashakoot_table', 'ashtakoot_table', 'manglik_compatibility']],
      [88, '88. Manglik & Kuja Dosha Comparison', '88. मांगलिक एवं दोष परिहार तुलना', '2x2', 2, 2, ['dual_rashi_charts', 'manglik_compatibility', 'dual_navamsha_charts', 'dosha_analysis_panel']],
      [89, '89. Synastry Overlay & Composite', '89. संयुक्त सिनैस्ट्री एवं ओवरले', '2x2', 2, 2, ['synastry_overlay_chart', 'dual_rashi_charts', 'ashtakoot_table', 'planetary_aspects_table']],
      [90, '90. Partner Dasha Synchronization', '90. युगल दशा समन्वय विश्लेषण', '2x2', 2, 2, ['dasha_sync_panel', 'dual_rashi_charts', 'vimshottari_dasha', 'dasha_timeline_graph']],
      [91, '91. Ashtakoot + Navamsha Deep Dive', '91. अष्टकूट एवं नवांश गहन समीक्षा', '2x2', 2, 2, ['dual_navamsha_charts', 'ashtakoot_table', 'manglik_compatibility', 'shadbala_bar_chart']],
      [92, '92. Business Partnership Compatibility', '92. व्यापारिक साझेदारी मिलान', '2x2', 2, 2, ['dual_rashi_charts', 'synastry_overlay_chart', 'dasha_sync_panel', 'planetary_friendship_table']],
      [93, '93. Parent-Child Synastry', '93. अभिभावक-संतान सिनैस्ट्री', '2x2', 2, 2, ['dual_rashi_charts', 'd7_chart', 'd12_chart', 'synastry_overlay_chart']],
      [94, '94. Complete Vivah Consultation (Shreeji)', '94. संपूर्ण विवाह परामर्श (श्रीजी)', '3x2', 2, 3, ['dual_rashi_charts', 'ashtakoot_table', 'manglik_compatibility', 'sjk_consultation_brain', 'sjk_faladesh_summary', 'sjk_remedies_panel']]
    ];

    // ---- MISCELLANEOUS (Slots 95..108) ----
    const miscSpecs = [
      [95, '95. Prashna (Horary) Workstation', '95. प्रश्न कुण्डली कार्यक्षेत्र', '2x2', 2, 2, ['prashna_chart', 'prashna_arudha_panel', 'planetary_degrees', 'panchang_panel']],
      [96, '96. KP Horary (1–249) Workstation', '96. KP प्रश्न (1–249) कार्यक्षेत्र', '2x2', 2, 2, ['kp_horary_panel', 'kp_cuspal_chart', 'kp_ruling_planets', 'kp_planet_significators']],
      [97, '97. Muhurta Electional Finder', '97. शुभ मुहूर्त खोजक', '2x2', 2, 2, ['muhurta_finder_panel', 'panchang_panel', 'choghadiya_hora_panel', 'electional_strength_table']],
      [98, '98. Daily Panchang & Choghadiya', '98. दैनिक पंचांग एवं चौघड़िया', '2x2', 2, 2, ['panchang_panel', 'choghadiya_hora_panel', 'tara_chandrabala_panel', 'transit_chart']],
      [99, '99. Birth Time Rectification (Events)', '99. जन्म समय संशोधन (घटनाएँ)', '2x2', 2, 2, ['btr_life_events_panel', 'd1_chart', 'd9_chart', 'vimshottari_dasha']],
      [100, '100. BTR Pranapada, Kunda & D60', '100. प्राणपद, कुण्ड एवं D60 संशोधन', '2x2', 2, 2, ['btr_pranapada_kunda', 'btr_d60_sensitivity', 'd60_chart', 'd9_chart']],
      [101, '101. Relocation & Astro-Cartography', '101. स्थान परिवर्तन एवं ज्योतिष-भूगोल', '2x2', 2, 2, ['relocation_chart', 'astro_cartography_panel', 'd1_chart', 'house_cusps_table']],
      [102, '102. Medical Astrology & Body Chakra', '102. चिकित्सा ज्योतिष एवं अंग चक्र', '2x2', 2, 2, ['drekkana_body_chakra', 'd1_chart', 'd30_chart', 'shoola_dasha']],
      [103, '103. Classical Chakras Collection', '103. शास्त्रीय चक्र संग्रह', '2x2', 2, 2, ['sarvatobhadra_chakra', 'kota_chakra', 'sanghatta_rashi_chakra', 'nakshatra_panchaka_chakra']],
      [104, '104. Research & Chart Filter Studio', '104. शोध एवं योग फ़िल्टर स्टूडियो', '2x2', 2, 2, ['research_query_panel', 'd1_chart', 'yoga_list_panel', 'shadbala_bar_chart']],
      [105, '105. Shreeji Consultation Brain Cockpit', '105. श्रीजी परामर्श मस्तिष्क कॉकपिट', '3x2', 2, 3, ['d1_chart', 'd9_chart', 'vimshottari_dasha', 'sjk_consultation_brain', 'sjk_question_cockpit', 'sjk_faladesh_summary']],
      [106, '106. Shreeji Guruji Lessons & Sutras', '106. श्रीजी गुरुजी पाठ एवं सूत्र', '2x2', 2, 2, ['d1_chart', 'sjk_guruji_lessons', 'sjk_consultation_brain', 'yoga_list_panel']],
      [107, '107. Shreeji Faladesh & Remedies Studio', '107. श्रीजी फलादेश एवं उपाय स्टूडियो', '2x2', 2, 2, ['d1_chart', 'sjk_faladesh_summary', 'sjk_remedies_panel', 'dosha_analysis_panel']],
      [108, '108. Shreeji Live Client Casebook', '108. श्रीजी जातक केस-बुक', '2x2', 2, 2, ['d1_chart', 'vimshottari_dasha', 'sjk_casebook_notes', 'sjk_question_cockpit']]
    ];

    function pushSpecs(specs, category) {
      for (let i = 0; i < specs.length; i++) {
        const s = specs[i];
        list.push(makeStarter(
          s[0], s[1], s[2], category, s[3], s[4], s[5],
          buildGridPanels(s[6], s[4], s[5])
        ));
      }
    }

    pushSpecs(horoscopeSpecs, 'horoscope');
    pushSpecs(calcSpecs, 'calculations');
    pushSpecs(dashaSpecs, 'dashas');
    pushSpecs(transitSpecs, 'transits');
    pushSpecs(varshaSpecs, 'varshaphala');
    pushSpecs(compatSpecs, 'compatibility');
    pushSpecs(miscSpecs, 'miscellaneous');

    return list;
  }

  const STARTER_WORKSHEETS = Object.freeze(buildStarterTemplates());

  function makeEmptyUserSlot(slot) {
    return {
      slot: slot,
      id: 'slot_' + slot,
      title: slot + '. Custom Worksheet',
      titleHi: slot + '. कस्टम वर्कशीट',
      category: 'miscellaneous',
      isStarter: false,
      isEmpty: true,
      isFavorite: false,
      grid: {
        preset: '2x2',
        rows: 2,
        cols: 2,
        gap: 8
      },
      panels: [],
      meta: {
        description: 'Empty user-customizable worksheet slot ' + slot,
        author: 'User',
        version: 1
      }
    };
  }

  // =========================================================================
  // 5. UTILITIES
  // =========================================================================
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createMemoryStorage() {
    const map = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null; },
      setItem: function (k, v) { map[k] = String(v); },
      removeItem: function (k) { delete map[k]; }
    };
  }

  function resolveDefaultStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch (_) {
      // ignore sandboxed storage errors
    }
    return createMemoryStorage();
  }

  function normalizeCategory(cat) {
    if (cat && WORKSHEET_CATEGORY_MAP[cat]) return cat;
    return 'miscellaneous';
  }

  function normalizeWorksheetDef(slot, def, fallback) {
    const base = fallback ? deepClone(fallback) : makeEmptyUserSlot(slot);
    const input = def || {};
    const gridIn = input.grid || {};
    const presetKey = gridIn.preset && GRID_PRESETS[gridIn.preset] ? gridIn.preset : (base.grid ? base.grid.preset : 'custom');
    const presetObj = GRID_PRESETS[presetKey] || GRID_PRESETS.custom;

    const rows = Math.max(1, Math.min(10, Number(gridIn.rows) || (base.grid && base.grid.rows) || presetObj.rows));
    const cols = Math.max(1, Math.min(10, Number(gridIn.cols) || (base.grid && base.grid.cols) || presetObj.cols));

    const rawPanels = Array.isArray(input.panels) ? input.panels : (base.panels || []);
    if (rawPanels.length > MAX_COMPONENTS_PER_WORKSHEET) {
      throw new Error('Worksheet cannot exceed ' + MAX_COMPONENTS_PER_WORKSHEET + ' components (got ' + rawPanels.length + ')');
    }

    const seenIds = {};
    const panels = rawPanels.map(function (p, idx) {
      let pid = (p && p.panelId) ? String(p.panelId) : ('p' + (idx + 1));
      while (seenIds[pid]) {
        pid = pid + '_' + (idx + 1);
      }
      seenIds[pid] = true;
      const r = Math.max(1, Math.min(rows, Number(p.row) || (Math.floor(idx / cols) + 1)));
      const c = Math.max(1, Math.min(cols, Number(p.col) || ((idx % cols) + 1)));
      const rs = Math.max(1, Math.min(rows - r + 1, Number(p.rowSpan) || 1));
      const cs = Math.max(1, Math.min(cols - c + 1, Number(p.colSpan) || 1));
      const meta = getComponentMeta(p.type);
      return {
        panelId: pid,
        type: p.type || 'd1_chart',
        title: p.title || (meta ? meta.title : (p.type || 'Panel')),
        row: r,
        col: c,
        rowSpan: rs,
        colSpan: cs,
        minimized: Boolean(p.minimized),
        hidden: Boolean(p.hidden),
        config: p.config ? deepClone(p.config) : {}
      };
    });

    return {
      slot: slot,
      id: input.id || ('slot_' + slot),
      title: (typeof input.title === 'string' && input.title.trim()) ? input.title.trim() : base.title,
      titleHi: (typeof input.titleHi === 'string' && input.titleHi.trim()) ? input.titleHi.trim() : (base.titleHi || base.title),
      category: normalizeCategory(input.category || base.category),
      isStarter: slot >= 1 && slot <= STARTER_TEMPLATE_COUNT ? (input.isStarter !== undefined ? Boolean(input.isStarter) : true) : false,
      isEmpty: panels.length === 0 && (input.isEmpty !== undefined ? Boolean(input.isEmpty) : base.isEmpty),
      isFavorite: input.isFavorite !== undefined ? Boolean(input.isFavorite) : Boolean(base.isFavorite),
      grid: {
        preset: presetKey,
        rows: rows,
        cols: cols,
        gap: Number(gridIn.gap) >= 0 ? Number(gridIn.gap) : ((base.grid && base.grid.gap) || 8)
      },
      panels: panels,
      meta: Object.assign({}, base.meta || {}, input.meta || {}, {
        updatedAt: new Date().toISOString()
      })
    };
  }

  function findNextOpenCell(ws) {
    const rows = ws.grid.rows;
    const cols = ws.grid.cols;
    const occupied = {};
    for (let i = 0; i < ws.panels.length; i++) {
      const p = ws.panels[i];
      if (p.hidden) continue;
      for (let r = p.row; r < p.row + p.rowSpan; r++) {
        for (let c = p.col; c < p.col + p.colSpan; c++) {
          occupied[r + ':' + c] = true;
        }
      }
    }
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        if (!occupied[r + ':' + c]) return { row: r, col: c };
      }
    }
    // Overflow onto a new row if grid is full
    return { row: rows + 1, col: 1 };
  }

  // =========================================================================
  // 6. WORKSHEET STORE (300 Slots + Unlimited Custom Layouts + Undo/Redo)
  // =========================================================================
  class WorksheetStore {
    constructor(options) {
      const opts = options || {};
      this.storage = opts.storage || resolveDefaultStorage();
      this.storageKey = opts.storageKey || STORAGE_KEY_DEFAULT;
      this._slots = {};       // slotNumber (1..300 and 301+ unlimited) -> worksheet def
      this._undoStack = {};   // slot -> Array<worksheetSnapshot>
      this._redoStack = {};   // slot -> Array<worksheetSnapshot>
      this._activeSlot = 1;
      this._nextUnlimitedSlot = TOTAL_SLOTS + 1;

      this._initFactorySlots();
      this._loadFromStorage();
    }

    _initFactorySlots() {
      this._slots = {};
      for (let i = 0; i < STARTER_WORKSHEETS.length; i++) {
        const ws = deepClone(STARTER_WORKSHEETS[i]);
        this._slots[ws.slot] = ws;
      }
      for (let s = STARTER_TEMPLATE_COUNT + 1; s <= TOTAL_SLOTS; s++) {
        this._slots[s] = makeEmptyUserSlot(s);
      }
      this._nextUnlimitedSlot = TOTAL_SLOTS + 1;
    }

    _loadFromStorage() {
      try {
        const raw = this.storage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return;
        if (parsed.overrides && typeof parsed.overrides === 'object') {
          const keys = Object.keys(parsed.overrides);
          for (let i = 0; i < keys.length; i++) {
            const slotNum = Number(keys[i]);
            if (!Number.isInteger(slotNum) || slotNum < 1) continue;
            const fallback = this._slots[slotNum] || makeEmptyUserSlot(slotNum);
            this._slots[slotNum] = normalizeWorksheetDef(slotNum, parsed.overrides[keys[i]], fallback);
            if (slotNum >= this._nextUnlimitedSlot) {
              this._nextUnlimitedSlot = slotNum + 1;
            }
          }
        }
        if (Number.isInteger(parsed.activeSlot) && this._slots[parsed.activeSlot]) {
          this._activeSlot = parsed.activeSlot;
        }
      } catch (_) {
        // Corrupted storage falls back cleanly to factory defaults
      }
    }

    _persist() {
      try {
        const overrides = {};
        const keys = Object.keys(this._slots);
        for (let i = 0; i < keys.length; i++) {
          const slotNum = Number(keys[i]);
          const ws = this._slots[slotNum];
          // Persist modified starters, non-empty user slots, favorites, or unlimited >300 slots
          if (slotNum > TOTAL_SLOTS) {
            overrides[slotNum] = ws;
          } else if (slotNum <= STARTER_TEMPLATE_COUNT) {
            const factoryWs = STARTER_WORKSHEETS[slotNum - 1];
            if (JSON.stringify(ws.panels) !== JSON.stringify(factoryWs.panels) ||
                ws.title !== factoryWs.title ||
                ws.category !== factoryWs.category ||
                ws.isFavorite !== factoryWs.isFavorite ||
                JSON.stringify(ws.grid) !== JSON.stringify(factoryWs.grid)) {
              overrides[slotNum] = ws;
            }
          } else if (!ws.isEmpty || ws.isFavorite || ws.title !== (slotNum + '. Custom Worksheet')) {
            overrides[slotNum] = ws;
          }
        }
        this.storage.setItem(this.storageKey, JSON.stringify({
          schema: EXPORT_SCHEMA,
          activeSlot: this._activeSlot,
          overrides: overrides
        }));
      } catch (_) {
        // Ignore storage quota errors gracefully
      }
    }

    _requireSlot(slot) {
      const s = Number(slot);
      if (!Number.isInteger(s) || s < 1 || !this._slots[s]) {
        throw new Error('Invalid worksheet slot: ' + slot);
      }
      return s;
    }

    _pushUndo(slot) {
      if (!this._undoStack[slot]) this._undoStack[slot] = [];
      this._undoStack[slot].push(deepClone(this._slots[slot]));
      if (this._undoStack[slot].length > MAX_HISTORY_DEPTH) {
        this._undoStack[slot].shift();
      }
      this._redoStack[slot] = [];
    }

    getActiveSlot() {
      return this._activeSlot;
    }

    setActiveSlot(slot) {
      const s = this._requireSlot(slot);
      this._activeSlot = s;
      this._persist();
      return this.getWorksheet(s);
    }

    getWorksheet(slot) {
      const s = this._requireSlot(slot);
      return deepClone(this._slots[s]);
    }

    listWorksheets(filter) {
      const f = filter || {};
      const q = f.query ? String(f.query).trim().toLowerCase() : '';
      const includeEmpty = f.includeEmpty !== undefined ? Boolean(f.includeEmpty) : true;
      const slots = Object.keys(this._slots)
        .map(function (k) { return Number(k); })
        .sort(function (a, b) { return a - b; });

      const result = [];
      for (let i = 0; i < slots.length; i++) {
        const ws = this._slots[slots[i]];
        if (!includeEmpty && ws.isEmpty) continue;
        if (f.category && ws.category !== f.category) continue;
        if (f.favoritesOnly && !ws.isFavorite) continue;
        if (f.starterOnly && !ws.isStarter) continue;
        if (f.userOnly && ws.isStarter) continue;
        if (q) {
          const panelTypes = ws.panels.map(function (p) { return p.type + ' ' + p.title; }).join(' ');
          const hay = (ws.slot + ' ' + ws.title + ' ' + (ws.titleHi || '') + ' ' + ws.category + ' ' + panelTypes).toLowerCase();
          if (hay.indexOf(q) === -1) continue;
        }
        result.push(deepClone(ws));
      }
      return result;
    }

    saveWorksheet(slot, def) {
      const s = Number(slot);
      if (!Number.isInteger(s) || s < 1) {
        throw new Error('Invalid slot number: ' + slot);
      }
      if (this._slots[s]) {
        this._pushUndo(s);
      } else if (s >= this._nextUnlimitedSlot) {
        this._nextUnlimitedSlot = s + 1;
      }
      const updated = normalizeWorksheetDef(s, def, this._slots[s]);
      if (updated.panels.length > 0) updated.isEmpty = false;
      this._slots[s] = updated;
      this._persist();
      return deepClone(updated);
    }

    createCustomWorksheet(def) {
      const d = def || {};
      let targetSlot = null;
      if (Number.isInteger(d.slot) && d.slot >= 1) {
        targetSlot = d.slot;
      } else if (!d.unlimited) {
        for (let s = STARTER_TEMPLATE_COUNT + 1; s <= TOTAL_SLOTS; s++) {
          if (this._slots[s] && this._slots[s].isEmpty) {
            targetSlot = s;
            break;
          }
        }
      }
      if (targetSlot === null) {
        targetSlot = this._nextUnlimitedSlot++;
      }
      const nextDef = Object.assign({
        title: d.title || (targetSlot + '. Custom Layout'),
        category: normalizeCategory(d.category || 'miscellaneous'),
        isStarter: false,
        isEmpty: false
      }, d);
      return this.saveWorksheet(targetSlot, nextDef);
    }

    renameWorksheet(slot, title) {
      const s = this._requireSlot(slot);
      const clean = String(title || '').trim();
      if (!clean) throw new Error('Worksheet title cannot be empty');
      this._pushUndo(s);
      this._slots[s].title = clean;
      this._slots[s].meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(this._slots[s]);
    }

    duplicateWorksheet(fromSlot, toSlot) {
      const srcSlot = this._requireSlot(fromSlot);
      const src = deepClone(this._slots[srcSlot]);

      let destSlot = toSlot !== undefined && toSlot !== null ? Number(toSlot) : null;
      if (destSlot === null) {
        for (let s = STARTER_TEMPLATE_COUNT + 1; s <= TOTAL_SLOTS; s++) {
          if (this._slots[s] && this._slots[s].isEmpty) {
            destSlot = s;
            break;
          }
        }
        if (destSlot === null) {
          destSlot = this._nextUnlimitedSlot++;
        }
      }
      if (!Number.isInteger(destSlot) || destSlot < 1) {
        throw new Error('Invalid destination slot: ' + toSlot);
      }

      src.slot = destSlot;
      src.id = 'slot_' + destSlot;
      src.isStarter = destSlot <= STARTER_TEMPLATE_COUNT ? src.isStarter : false;
      src.isEmpty = src.panels.length === 0;
      src.title = src.title.replace(/^\d+\.\s*/, '') + ' (Copy)';
      return this.saveWorksheet(destSlot, src);
    }

    deleteUserWorksheet(slot) {
      const s = this._requireSlot(slot);
      if (s <= STARTER_TEMPLATE_COUNT) {
        throw new Error('Starter worksheet slot ' + s + ' cannot be deleted; use restoreDefaults() or resetStarterWorksheet(' + s + ')');
      }
      this._pushUndo(s);
      if (s <= TOTAL_SLOTS) {
        this._slots[s] = makeEmptyUserSlot(s);
      } else {
        delete this._slots[s];
      }
      if (this._activeSlot === s) {
        this._activeSlot = 1;
      }
      this._persist();
      return { deleted: true, slot: s };
    }

    resetStarterWorksheet(slot) {
      const s = this._requireSlot(slot);
      if (s > STARTER_TEMPLATE_COUNT) {
        throw new Error('Slot ' + s + ' is not a starter template slot');
      }
      this._pushUndo(s);
      this._slots[s] = deepClone(STARTER_WORKSHEETS[s - 1]);
      this._persist();
      return deepClone(this._slots[s]);
    }

    toggleFavorite(slot) {
      const s = this._requireSlot(slot);
      this._pushUndo(s);
      this._slots[s].isFavorite = !this._slots[s].isFavorite;
      this._persist();
      return deepClone(this._slots[s]);
    }

    applyGridPreset(slot, presetId, customDims) {
      const s = this._requireSlot(slot);
      const ws = this._slots[s];
      const preset = GRID_PRESETS[presetId];
      if (!preset) {
        throw new Error('Unknown grid preset: ' + presetId);
      }
      this._pushUndo(s);
      const dims = customDims || {};
      const rows = presetId === 'custom' ? Math.max(1, Math.min(10, Number(dims.rows) || ws.grid.rows)) : preset.rows;
      const cols = presetId === 'custom' ? Math.max(1, Math.min(10, Number(dims.cols) || ws.grid.cols)) : preset.cols;
      ws.grid.preset = presetId;
      ws.grid.rows = rows;
      ws.grid.cols = cols;
      // Clamp existing panels within the new grid bounds
      for (let i = 0; i < ws.panels.length; i++) {
        const p = ws.panels[i];
        p.row = Math.min(p.row, rows);
        p.col = Math.min(p.col, cols);
        p.rowSpan = Math.min(p.rowSpan, rows - p.row + 1);
        p.colSpan = Math.min(p.colSpan, cols - p.col + 1);
      }
      ws.meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(ws);
    }

    addComponent(slot, comp) {
      const s = this._requireSlot(slot);
      const ws = this._slots[s];
      if (ws.panels.length >= MAX_COMPONENTS_PER_WORKSHEET) {
        throw new Error('Maximum ' + MAX_COMPONENTS_PER_WORKSHEET + ' components reached for slot ' + s);
      }
      this._pushUndo(s);
      const c = comp || {};
      const type = c.type || 'd1_chart';
      const meta = getComponentMeta(type);
      const openCell = (c.row && c.col) ? { row: Number(c.row), col: Number(c.col) } : findNextOpenCell(ws);
      if (openCell.row > ws.grid.rows) {
        ws.grid.rows = Math.min(10, openCell.row);
        ws.grid.preset = 'custom';
      }
      const existingIds = {};
      ws.panels.forEach(function (p) { existingIds[p.panelId] = true; });
      let panelId = c.panelId || ('p' + (ws.panels.length + 1));
      let counter = ws.panels.length + 1;
      while (existingIds[panelId]) {
        counter += 1;
        panelId = 'p' + counter;
      }
      const newPanel = makePanel(
        panelId,
        type,
        openCell.row,
        openCell.col,
        c.rowSpan || (meta ? meta.defaultSpan.rowSpan : 1),
        c.colSpan || (meta ? meta.defaultSpan.colSpan : 1),
        {
          title: c.title || (meta ? meta.title : type),
          minimized: Boolean(c.minimized),
          hidden: Boolean(c.hidden),
          config: c.config || {}
        }
      );
      ws.panels.push(newPanel);
      ws.isEmpty = false;
      ws.meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(ws);
    }

    removeComponent(slot, panelId) {
      const s = this._requireSlot(slot);
      const ws = this._slots[s];
      const idx = ws.panels.findIndex(function (p) { return p.panelId === panelId; });
      if (idx === -1) throw new Error('Panel not found: ' + panelId);
      this._pushUndo(s);
      ws.panels.splice(idx, 1);
      ws.meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(ws);
    }

    replaceComponent(slot, panelId, newType, configPatch) {
      const s = this._requireSlot(slot);
      const ws = this._slots[s];
      const panel = ws.panels.find(function (p) { return p.panelId === panelId; });
      if (!panel) throw new Error('Panel not found: ' + panelId);
      this._pushUndo(s);
      const typeStr = typeof newType === 'string' ? newType : (newType && newType.type ? newType.type : 'd1_chart');
      const meta = getComponentMeta(typeStr);
      panel.type = typeStr;
      panel.title = (typeof newType === 'object' && newType.title) ? newType.title : (meta ? meta.title : typeStr);
      if (configPatch && typeof configPatch === 'object') {
        panel.config = Object.assign({}, panel.config || {}, configPatch);
      } else if (typeof newType === 'object' && newType.config) {
        panel.config = deepClone(newType.config);
      }
      ws.meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(ws);
    }

    swapComponents(slot, idA, idB) {
      const s = this._requireSlot(slot);
      const ws = this._slots[s];
      const idxA = ws.panels.findIndex(function (p) { return p.panelId === idA; });
      const idxB = ws.panels.findIndex(function (p) { return p.panelId === idB; });
      if (idxA === -1 || idxB === -1) {
        throw new Error('Cannot swap panels: ' + idA + ', ' + idB);
      }
      if (idxA === idxB) return deepClone(ws);
      this._pushUndo(s);
      const a = ws.panels[idxA];
      const b = ws.panels[idxB];
      const tmpPos = { row: a.row, col: a.col, rowSpan: a.rowSpan, colSpan: a.colSpan };
      a.row = b.row;
      a.col = b.col;
      a.rowSpan = b.rowSpan;
      a.colSpan = b.colSpan;
      b.row = tmpPos.row;
      b.col = tmpPos.col;
      b.rowSpan = tmpPos.rowSpan;
      b.colSpan = tmpPos.colSpan;
      ws.panels[idxA] = b;
      ws.panels[idxB] = a;
      ws.meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(ws);
    }

    resizeComponent(slot, panelId, spanPatch) {
      const s = this._requireSlot(slot);
      const ws = this._slots[s];
      const panel = ws.panels.find(function (p) { return p.panelId === panelId; });
      if (!panel) throw new Error('Panel not found: ' + panelId);
      const patch = spanPatch || {};
      this._pushUndo(s);
      if (patch.row !== undefined) panel.row = Math.max(1, Math.min(ws.grid.rows, Number(patch.row) || 1));
      if (patch.col !== undefined) panel.col = Math.max(1, Math.min(ws.grid.cols, Number(patch.col) || 1));
      if (patch.rowSpan !== undefined) {
        const reqRs = Math.max(1, Number(patch.rowSpan) || 1);
        if (panel.row + reqRs - 1 > ws.grid.rows) {
          ws.grid.rows = Math.min(10, panel.row + reqRs - 1);
          ws.grid.preset = 'custom';
        }
        panel.rowSpan = Math.min(reqRs, ws.grid.rows - panel.row + 1);
      }
      if (patch.colSpan !== undefined) {
        const reqCs = Math.max(1, Number(patch.colSpan) || 1);
        if (panel.col + reqCs - 1 > ws.grid.cols) {
          ws.grid.cols = Math.min(10, panel.col + reqCs - 1);
          ws.grid.preset = 'custom';
        }
        panel.colSpan = Math.min(reqCs, ws.grid.cols - panel.col + 1);
      }
      ws.meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(ws);
    }

    toggleMinimize(slot, panelId) {
      const s = this._requireSlot(slot);
      const ws = this._slots[s];
      const panel = ws.panels.find(function (p) { return p.panelId === panelId; });
      if (!panel) throw new Error('Panel not found: ' + panelId);
      this._pushUndo(s);
      panel.minimized = !panel.minimized;
      ws.meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(ws);
    }

    toggleHide(slot, panelId) {
      const s = this._requireSlot(slot);
      const ws = this._slots[s];
      const panel = ws.panels.find(function (p) { return p.panelId === panelId; });
      if (!panel) throw new Error('Panel not found: ' + panelId);
      this._pushUndo(s);
      panel.hidden = !panel.hidden;
      ws.meta.updatedAt = new Date().toISOString();
      this._persist();
      return deepClone(ws);
    }

    undo(slot) {
      const s = this._requireSlot(slot);
      const stack = this._undoStack[s];
      if (!stack || stack.length === 0) return null;
      if (!this._redoStack[s]) this._redoStack[s] = [];
      this._redoStack[s].push(deepClone(this._slots[s]));
      this._slots[s] = stack.pop();
      this._persist();
      return deepClone(this._slots[s]);
    }

    redo(slot) {
      const s = this._requireSlot(slot);
      const stack = this._redoStack[s];
      if (!stack || stack.length === 0) return null;
      if (!this._undoStack[s]) this._undoStack[s] = [];
      this._undoStack[s].push(deepClone(this._slots[s]));
      this._slots[s] = stack.pop();
      this._persist();
      return deepClone(this._slots[s]);
    }

    canUndo(slot) {
      const stack = this._undoStack[Number(slot)];
      return Boolean(stack && stack.length > 0);
    }

    canRedo(slot) {
      const stack = this._redoStack[Number(slot)];
      return Boolean(stack && stack.length > 0);
    }

    exportWorksheetJson(slot) {
      const ws = this.getWorksheet(slot);
      return JSON.stringify({
        schema: EXPORT_SCHEMA,
        exportedAt: new Date().toISOString(),
        worksheet: ws
      }, null, 2);
    }

    importWorksheetJson(json, targetSlot) {
      let parsed;
      if (typeof json === 'string') {
        parsed = JSON.parse(json);
      } else if (json && typeof json === 'object') {
        parsed = deepClone(json);
      } else {
        throw new Error('Invalid worksheet JSON input');
      }
      const rawWs = (parsed && parsed.worksheet && typeof parsed.worksheet === 'object') ? parsed.worksheet : parsed;
      if (!rawWs || !Array.isArray(rawWs.panels)) {
        throw new Error('Worksheet JSON must contain a panels array');
      }
      let slot = targetSlot !== undefined && targetSlot !== null ? Number(targetSlot) : null;
      if (slot === null) {
        for (let s = STARTER_TEMPLATE_COUNT + 1; s <= TOTAL_SLOTS; s++) {
          if (this._slots[s] && this._slots[s].isEmpty) {
            slot = s;
            break;
          }
        }
        if (slot === null) slot = this._nextUnlimitedSlot++;
      }
      return this.saveWorksheet(slot, rawWs);
    }

    restoreDefaults() {
      this._undoStack = {};
      this._redoStack = {};
      this._activeSlot = 1;
      this._initFactorySlots();
      try {
        this.storage.removeItem(this.storageKey);
      } catch (_) {
        // ignore
      }
      return {
        restored: true,
        totalSlots: TOTAL_SLOTS,
        starterCount: STARTER_TEMPLATE_COUNT
      };
    }

    renderWorksheetGrid(slot, ctx, componentRenderer, options) {
      const s = this._requireSlot(slot);
      this._activeSlot = s;
      const ws = this.getWorksheet(s);
      return renderWorksheetGridFromDef(ws, ctx, componentRenderer, options);
    }
  }

  // =========================================================================
  // 7. LAZY GRID RENDERER
  // =========================================================================
  function computePanelGridStyle(panel) {
    return {
      gridRow: panel.row + ' / span ' + panel.rowSpan,
      gridColumn: panel.col + ' / span ' + panel.colSpan
    };
  }

  function renderWorksheetGridFromDef(ws, ctx, componentRenderer, options) {
    const opts = options || {};
    const renderMinimized = Boolean(opts.renderMinimized);
    const renderedPanels = [];
    const minimizedPanels = [];
    const hiddenPanels = [];

    const wsPanels = (ws && Array.isArray(ws.panels)) ? ws.panels : [];
    for (let i = 0; i < wsPanels.length; i++) {
      const panel = wsPanels[i];
      const meta = getComponentMeta(panel.type);
      const gridStyle = computePanelGridStyle(panel);

      if (panel.hidden) {
        hiddenPanels.push({ panelId: panel.panelId, type: panel.type, title: panel.title, hidden: true });
        continue;
      }

      if (panel.minimized && !renderMinimized) {
        minimizedPanels.push({
          panelId: panel.panelId,
          type: panel.type,
          title: panel.title,
          minimized: true,
          gridStyle: gridStyle,
          meta: meta
        });
        continue;
      }

      const content = typeof componentRenderer === 'function'
        ? componentRenderer(panel, ctx || {}, { worksheet: ws, meta: meta, gridStyle: gridStyle })
        : null;

      renderedPanels.push({
        panelId: panel.panelId,
        type: panel.type,
        title: panel.title,
        minimized: Boolean(panel.minimized),
        gridStyle: gridStyle,
        meta: meta,
        content: content
      });
    }

    const g = (ws && ws.grid) ? ws.grid : { preset: '3x2', rows: 2, cols: 3, gap: 6 };
    return {
      slot: (ws && ws.slot) || 1,
      title: (ws && ws.title) || 'Worksheet',
      category: (ws && ws.category) || 'basic',
      worksheet: ws,
      grid: {
        preset: g.preset || '3x2',
        rows: g.rows || 2,
        cols: g.cols || 3,
        gap: g.gap != null ? g.gap : 6,
        cssGridTemplateColumns: 'repeat(' + (g.cols || 3) + ', minmax(0, 1fr))',
        cssGridTemplateRows: 'repeat(' + (g.rows || 2) + ', minmax(0, 1fr))'
      },
      renderedPanels: renderedPanels,
      minimizedPanels: minimizedPanels,
      hiddenPanels: hiddenPanels,
      renderedCount: renderedPanels.length,
      skippedCount: hiddenPanels.length + minimizedPanels.length
    };
  }

  /**
   * Top-level lazy rendering helper.
   * Supports both:
   *   renderWorksheetGrid(store, slot, ctx, componentRenderer, options)
   *   renderWorksheetGrid(worksheetDef, ctx, componentRenderer, options)
   */
  function renderWorksheetGrid(storeOrDef, slotOrCtx, ctxOrRenderer, maybeRenderer, maybeOptions) {
    if (storeOrDef && typeof storeOrDef.renderWorksheetGrid === 'function') {
      return storeOrDef.renderWorksheetGrid(slotOrCtx, ctxOrRenderer, maybeRenderer, maybeOptions);
    }
    return renderWorksheetGridFromDef(storeOrDef, slotOrCtx, ctxOrRenderer, maybeRenderer);
  }

  // =========================================================================
  // 8. PUBLIC API
  // =========================================================================
  const api = {
    TOTAL_SLOTS: TOTAL_SLOTS,
    STARTER_TEMPLATE_COUNT: STARTER_TEMPLATE_COUNT,
    MAX_COMPONENTS_PER_WORKSHEET: MAX_COMPONENTS_PER_WORKSHEET,
    EXPORT_SCHEMA: EXPORT_SCHEMA,

    WORKSHEET_CATEGORIES: WORKSHEET_CATEGORIES,
    WORKSHEET_CATEGORY_IDS: WORKSHEET_CATEGORY_IDS,
    WORKSHEET_CATEGORY_MAP: WORKSHEET_CATEGORY_MAP,
    GRID_PRESETS: GRID_PRESETS,

    COMPONENT_GROUPS: COMPONENT_GROUPS,
    COMPOSABLE_DIMENSIONS: COMPOSABLE_DIMENSIONS,
    COMPONENT_CATALOG: COMPONENT_CATALOG,
    STARTER_WORKSHEETS: STARTER_WORKSHEETS,

    getComponentMeta: getComponentMeta,
    composeComponentSpec: composeComponentSpec,
    listCatalogComponents: listCatalogComponents,
    computePanelGridStyle: computePanelGridStyle,
    renderWorksheetGrid: renderWorksheetGrid,

    WorksheetStore: WorksheetStore,
    createStore: function (options) { return new WorksheetStore(options); }
  };

  return api;
});
