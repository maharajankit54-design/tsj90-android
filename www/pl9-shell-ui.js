'use strict';
/**
 * Shreeji Jyotish Kendra — Parashara's Light 9.0 Classic Mode Integration
 * Agent 2: Classic UI Shell, 10-Menu Bar, 12-Icon Toolbar, Modals & Print Engine
 *
 * Production-ready Browser + Node UMD module.
 * Exposes `window.Pl9ShellUi` in browsers and `module.exports` in CommonJS/Node.
 */
(function initPl9ShellUi(root, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory(typeof globalThis !== 'undefined' ? globalThis : root);
  } else {
    var api = factory(root || (typeof window !== 'undefined' ? window : globalThis));
    if (typeof window !== 'undefined') window.Pl9ShellUi = api;
    if (root && root !== window) root.Pl9ShellUi = api;
  }
})(typeof self !== 'undefined' ? self : this, function createPl9ShellUi(global) {

  /* =========================================================================
   * 1. CONSTANTS: 7 WORKSHEET CATEGORIES, 10-MENU BAR, 12-ICON TOOLBAR
   * ========================================================================= */

  var WORKSHEET_CATEGORIES = [
    { id: 'basic',      label: 'Basic & Natal',                labelHi: 'मूल एवं लग्न' },
    { id: 'vargas',     label: 'Vargas & Divisional',          labelHi: 'वर्ग कुंडली' },
    { id: 'dashas',     label: 'Dashas & Timing',              labelHi: 'दशा एवं समय' },
    { id: 'strength',   label: 'Strength & Ashtakavarga',      labelHi: 'बल एवं अष्टकवर्ग' },
    { id: 'transits',   label: 'Transits & Varshaphala',       labelHi: 'गोचर एवं वर्षफल' },
    { id: 'kp_prashna', label: 'KP, Prashna & Muhurta',        labelHi: 'केपी, प्रश्न व मुहूर्त' },
    { id: 'special',    label: 'Compatibility, Jaimini & Misc', labelHi: 'मिलान, जैमिनी व विशेष' }
  ];

  var CLASSIC_MENU_BAR = [
    {
      id: 'file',
      label: 'File',
      labelHi: 'फ़ाइल',
      mnemonic: 'F',
      items: [
        { id: 'file:new',           label: 'New Chart',         shortcut: 'Ctrl+N',       action: 'file:new' },
        { id: 'file:open',          label: 'Open Chart...',     shortcut: 'Ctrl+O',       action: 'file:open' },
        { id: 'file:manager',       label: 'File Manager',      shortcut: 'Ctrl+M',       action: 'file:manager' },
        { id: 'file:quick_chart',   label: 'Quick Chart',       shortcut: 'Ctrl+Q',       action: 'file:quick_chart' },
        { type: 'separator' },
        { id: 'file:save',          label: 'Save',              shortcut: 'Ctrl+S',       action: 'file:save' },
        { id: 'file:save_as',       label: 'Save As...',        shortcut: 'Ctrl+Shift+S', action: 'file:save_as' },
        { type: 'separator' },
        { id: 'file:print_screen',  label: 'Print Screen',      shortcut: 'Ctrl+P',       action: 'file:print_screen' },
        { id: 'file:print_reports', label: 'Print Reports...',  shortcut: 'Ctrl+Shift+P', action: 'file:print_reports' },
        { id: 'file:panchang',      label: 'Panchang',          shortcut: 'Alt+P',        action: 'file:panchang' },
        { type: 'separator' },
        { id: 'file:recent',        label: 'Recent Charts (7)', type: 'recent', limit: 7, action: 'file:open_recent' },
        { type: 'separator' },
        { id: 'file:exit_pl_mode',  label: 'Exit TSJ 9.0 Mode',      shortcut: 'Alt+X',        action: 'file:exit_pl_mode' }
      ]
    },
    {
      id: 'edit',
      label: 'Edit',
      labelHi: 'संपादन',
      mnemonic: 'E',
      items: [
        { id: 'edit:birth_data',     label: 'Birth Data...',     shortcut: 'F2',           action: 'edit:birth_data' },
        { id: 'edit:events',         label: 'Life Events...',    shortcut: 'Ctrl+E',       action: 'edit:events' },
        { id: 'edit:notes',          label: 'Chart Notes...',    shortcut: 'Ctrl+Shift+N', action: 'edit:notes' },
        { type: 'separator' },
        { id: 'edit:copy_worksheet', label: 'Copy Worksheet',    shortcut: 'Ctrl+Shift+C', action: 'edit:copy_worksheet' },
        { id: 'edit:copy_cell',      label: 'Copy Cell',         shortcut: 'Ctrl+C',       action: 'edit:copy_cell' },
        { id: 'edit:paste',          label: 'Paste',             shortcut: 'Ctrl+V',       action: 'edit:paste' },
        { type: 'separator' },
        { id: 'edit:undo',           label: 'Undo',              shortcut: 'Ctrl+Z',       action: 'edit:undo' },
        { id: 'edit:redo',           label: 'Redo',              shortcut: 'Ctrl+Y',       action: 'edit:redo' }
      ]
    },
    {
      id: 'charts',
      label: 'Charts',
      labelHi: 'कुंडली',
      mnemonic: 'C',
      items: [
        { id: 'charts:d1',                   label: 'D1 — Rashi (Lagna)',          shortcut: 'Alt+1', action: 'charts:d1' },
        { id: 'charts:d9',                   label: 'D9 — Navamsha',               shortcut: 'Alt+9', action: 'charts:d9' },
        { id: 'charts:vargas',               label: 'Vargas (D2–D60 Shodashvarga)', shortcut: 'Alt+V', action: 'charts:vargas' },
        { id: 'charts:d150',                 label: 'D150 — Nadiamsha',            shortcut: '',      action: 'charts:d150' },
        { type: 'separator' },
        { id: 'charts:alternate_lagnas',     label: 'Alternate Lagnas (Bhava/Chandra/Arudha/Karakamsa)', shortcut: '', action: 'charts:alternate_lagnas' },
        { id: 'charts:composite',            label: 'Composite Chart',             shortcut: '',      action: 'charts:composite' },
        { id: 'charts:two_person',           label: 'Two-Person / Synastry',       shortcut: 'Alt+2', action: 'charts:two_person' },
        { type: 'separator' },
        { id: 'charts:prashna',              label: 'Prashna (Horary)',            shortcut: 'F6',    action: 'charts:prashna' },
        { id: 'charts:kp_prashna',           label: 'KP Prashna (1–249)',          shortcut: 'F7',    action: 'charts:kp_prashna' },
        { id: 'charts:tithi_dasha_pravesha', label: 'Tithi & Dasha Pravesha',      shortcut: '',      action: 'charts:tithi_dasha_pravesha' }
      ]
    },
    {
      id: 'reports',
      label: 'Reports',
      labelHi: 'रिपोर्ट',
      mnemonic: 'R',
      items: [
        { id: 'reports:standard_horoscope', label: 'Standard Horoscope Report',    action: 'reports:standard_horoscope' },
        { id: 'reports:parashari_faladesh', label: 'Parashari Faladesh Report',    action: 'reports:parashari_faladesh' },
        { id: 'reports:dasha_transit',      label: 'Dasha & Transit Forecast',     action: 'reports:dasha_transit' },
        { id: 'reports:varshaphala',        label: 'Varshaphala (Annual) Report',  action: 'reports:varshaphala' },
        { id: 'reports:compatibility',      label: 'Compatibility & Ashtakoota',   action: 'reports:compatibility' },
        { id: 'reports:kp_report',          label: 'KP & Sub-Lord Analysis',       action: 'reports:kp_report' },
        { id: 'reports:lal_kitab',          label: 'Lal Kitab Varshaphal Report',  action: 'reports:lal_kitab' },
        { type: 'separator' },
        { id: 'reports:remedies',           label: 'Remedial Measures (Upaya)',    action: 'reports:remedies' },
        { id: 'reports:custom_builder',     label: 'Custom Report Builder...',     action: 'reports:custom_builder' }
      ]
    },
    {
      id: 'classical_references',
      label: 'Classical References',
      labelHi: 'शास्त्रीय संदर्भ',
      mnemonic: 'L',
      items: [
        { id: 'classical:bphs',           label: 'Brihat Parashara Hora Shastra (BPHS)', action: 'classical:bphs' },
        { id: 'classical:phaladeepika',   label: 'Phaladeepika (Mantreshwara)',          action: 'classical:phaladeepika' },
        { id: 'classical:jaimini',        label: 'Jaimini Sutras',                       action: 'classical:jaimini' },
        { id: 'classical:saravali',       label: 'Saravali & Classical Texts',           action: 'classical:saravali' },
        { type: 'separator' },
        { id: 'classical:yogas',          label: 'Yoga & Dosha Encyclopedia',            action: 'classical:yogas' },
        { id: 'classical:guruji_sutras',  label: 'Guruji Lessons & Sutras',              action: 'classical:guruji_sutras' },
        { id: 'classical:shabd_kosh',     label: 'Shabd Kosh (Vedic Glossary)',          action: 'classical:shabd_kosh' }
      ]
    },
    {
      id: 'options',
      label: 'Options',
      labelHi: 'विकल्प',
      mnemonic: 'O',
      items: [
        { id: 'options:ayanamsha',         label: 'Ayanamsha (Lahiri / KP / Raman)...',   action: 'options:ayanamsha' },
        { id: 'options:chart_style',       label: 'Chart Style (North / South / East)',   action: 'options:chart_style' },
        { id: 'options:house_system',      label: 'House System (Whole / Sripati / KP)',  action: 'options:house_system' },
        { id: 'options:node_type',         label: 'Node Type (True / Mean)',              action: 'options:node_type' },
        { id: 'options:dasha_year',        label: 'Dasha Year (365.25 / 360 Savana)',     action: 'options:dasha_year' },
        { type: 'separator' },
        { id: 'options:language',          label: 'Language & Script (Hindi / English)',  action: 'options:language' },
        { id: 'options:calc_verification', label: 'Calculation Verification (TSJ 9.0)',    action: 'options:calc_verification' },
        { id: 'options:appearance',        label: 'Fonts & Classic Theme...',             action: 'options:appearance' }
      ]
    },
    {
      id: 'tools',
      label: 'Tools',
      labelHi: 'उपकरण',
      mnemonic: 'T',
      items: [
        { id: 'tools:transits',           label: 'Transit Search & Gochar Wheels',       shortcut: 'F8', action: 'tools:transits' },
        { id: 'tools:muhurta',            label: 'Muhurta & Electional Finder',          action: 'tools:muhurta' },
        { id: 'tools:panchang_ephemeris', label: 'Panchang & Ephemeris Table',           action: 'tools:panchang_ephemeris' },
        { id: 'tools:btr',                label: 'Birth Time Rectification (BTR)',       action: 'tools:btr' },
        { type: 'separator' },
        { id: 'tools:ashtakavarga',       label: 'Ashtakavarga & Kakshya Explorer',      action: 'tools:ashtakavarga' },
        { id: 'tools:shadbala',           label: 'Shadbala & Bhavabala Breakdown',       action: 'tools:shadbala' },
        { id: 'tools:research_search',    label: 'Sutra & Casebook Research',            action: 'tools:research_search' },
        { type: 'separator' },
        { id: 'tools:component_picker',   label: 'Charts & Tables Selection...',         shortcut: 'F4', action: 'tools:component_picker' }
      ]
    },
    {
      id: 'print',
      label: 'Print',
      labelHi: 'मुद्रण',
      mnemonic: 'P',
      items: [
        { id: 'print:worksheet',        label: 'Print Entire Worksheet',       shortcut: 'Ctrl+P', action: 'print:worksheet' },
        { id: 'print:selected_panel',   label: 'Print Selected Panel',         shortcut: '',       action: 'print:selected_panel' },
        { id: 'print:preview',          label: 'Print Preview...',             shortcut: '',       action: 'print:preview' },
        { type: 'separator' },
        { id: 'print:preset_pocket',    label: 'Preset: Pocket Horoscope',     action: 'print:preset_pocket' },
        { id: 'print:preset_book',      label: 'Preset: Book Size (A4)',       action: 'print:preset_book' },
        { id: 'print:mode_color',       label: 'Color Mode',                   action: 'print:mode_color' },
        { id: 'print:mode_bw',          label: 'Black & White Mode',           action: 'print:mode_bw' },
        { type: 'separator' },
        { id: 'print:export_pdf',       label: 'Export Worksheet to PDF...',   action: 'print:export_pdf' },
        { id: 'print:copy_table_html',  label: 'Copy Formatted Table HTML',    action: 'print:copy_table_html' },
        { id: 'print:copy_chart_svg',   label: 'Copy Chart SVG',               action: 'print:copy_chart_svg' }
      ]
    },
    {
      id: 'windows',
      label: 'Windows/Worksheets',
      labelHi: 'वर्कशीट',
      mnemonic: 'W',
      items: [
        { id: 'windows:selector_f5',  label: 'Worksheet Selector...',        shortcut: 'F5',        action: 'windows:selector_f5' },
        { id: 'windows:home',         label: 'Home Worksheet',               shortcut: 'Ctrl+Home', action: 'windows:home' },
        { id: 'windows:favorites',    label: 'Favorite Worksheets',          shortcut: 'Alt+F',     action: 'windows:favorites' },
        { id: 'windows:reset_layout', label: 'Reset Worksheet Layout',       shortcut: '',          action: 'windows:reset_layout' },
        { type: 'separator' },
        { id: 'windows:cat_basic',      label: '1. Basic & Natal',                 categoryId: 'basic',      action: 'windows:category:basic' },
        { id: 'windows:cat_vargas',     label: '2. Vargas & Divisional',           categoryId: 'vargas',     action: 'windows:category:vargas' },
        { id: 'windows:cat_dashas',     label: '3. Dashas & Timing',               categoryId: 'dashas',     action: 'windows:category:dashas' },
        { id: 'windows:cat_strength',   label: '4. Strength & Ashtakavarga',       categoryId: 'strength',   action: 'windows:category:strength' },
        { id: 'windows:cat_transits',   label: '5. Transits & Varshaphala',        categoryId: 'transits',   action: 'windows:category:transits' },
        { id: 'windows:cat_kp_prashna', label: '6. KP, Prashna & Muhurta',         categoryId: 'kp_prashna', action: 'windows:category:kp_prashna' },
        { id: 'windows:cat_special',    label: '7. Compatibility, Jaimini & Misc', categoryId: 'special',    action: 'windows:category:special' }
      ]
    },
    {
      id: 'help',
      label: 'Help',
      labelHi: 'सहायता',
      mnemonic: 'H',
      items: [
        { id: 'help:tutorial',    label: 'TSJ 9.0 Mode Tutorial',       shortcut: 'F1', action: 'help:tutorial' },
        { id: 'help:chart_tutor', label: 'Interactive Chart Tutor',    shortcut: '',   action: 'help:chart_tutor' },
        { type: 'separator' },
        { id: 'help:shortcuts',   label: 'Keyboard Shortcuts',         shortcut: '',   action: 'help:shortcuts' },
        { id: 'help:standards',   label: 'Calculation Standards',      shortcut: '',   action: 'help:standards' },
        { id: 'help:about',       label: 'About Tekri Sarkar Jyotish (TSJ 9.0)',  shortcut: '',   action: 'help:about' }
      ]
    }
  ];

  var CLASSIC_TOOLBAR = [
    { id: 'worksheet_selector', label: 'Worksheet Selector', labelHi: 'वर्कशीट (F5)', icon: '⊞', shortcut: 'F5',     action: 'windows:selector_f5',  tooltip: 'Open F5 Worksheet Selector' },
    { id: 'tsj_options',        label: 'Options',            labelHi: '⚙️ विकल्प',     icon: '⚙', shortcut: 'Alt+O',  action: 'tsj:toggle_options',   tooltip: 'समय संशोधन, चार्ट विकल्प व गोचर' },
    { id: 'prashna',            label: 'Prashna',            labelHi: 'प्रश्न',        icon: '?', shortcut: 'F6',     action: 'charts:prashna',       tooltip: 'Open Prashna (Horary) Chart' },
    { id: 'transits',           label: 'Transits',           labelHi: 'गोचर',          icon: '☉', shortcut: 'F8',     action: 'tools:transits',       tooltip: 'Gochar & Transit Wheels' },
    { id: 'kp',                 label: 'KP',                 labelHi: 'केपी',          icon: '✦',  shortcut: 'F7',    action: 'charts:kp_prashna',    tooltip: 'KP Horary & Sub-Lord Analysis' },
    { id: 'notes',              label: 'Notes',              labelHi: 'टिप्पणी',       icon: '▤', shortcut: '',       action: 'edit:notes',           tooltip: 'Open Consultation Notes' },
    { id: 'favorites',          label: 'Favorites',          labelHi: 'पसंदीदा',       icon: '★', shortcut: 'Alt+F',  action: 'windows:favorites',    tooltip: 'Favorite Worksheets' },
    { id: 'refresh',            label: 'Refresh',            labelHi: 'ताज़ा करें',    icon: '↻', shortcut: 'Ctrl+R', action: 'worksheet:refresh',    tooltip: 'Recalculate & Refresh Active Worksheet' },
    { id: 'swap_chart',         label: 'Swap Chart',         labelHi: 'कुंडली बदलें', icon: '⇄', shortcut: '',       action: 'charts:swap',          tooltip: 'Swap Primary / Secondary Chart' },
    { id: 'print',              label: 'Print',              labelHi: 'प्रिंट',        icon: '⎙', shortcut: 'Ctrl+P', action: 'print:worksheet',      tooltip: 'Print Worksheet or Export PDF' },
    { id: 'exit_pl_mode',       label: 'Exit TSJ 9.0 Mode',       labelHi: 'बाहर निकलें',  icon: '⏻', shortcut: 'Alt+X',  action: 'file:exit_pl_mode',    tooltip: 'Return to Shreeji Mode' }
  ];

  /* Default catalogs used when Pl9WorksheetEngine is not yet attached */
  var DEFAULT_WORKSHEETS = [
    { id: 'ws_basic_natal',     category: 'basic',      title: 'Basic Worksheet (D1 + D9 + Planets + Dasha)', favorite: true },
    { id: 'ws_lagna_bhava',     category: 'basic',      title: 'Lagna, Bhava Chalit & Panchang',              favorite: false },
    { id: 'ws_shodashvarga',    category: 'vargas',     title: 'Shodashvarga 16-Chart Grid (D1–D60)',         favorite: true },
    { id: 'ws_d9_d10_focus',    category: 'vargas',     title: 'D1 + D9 + D10 Career & Marriage Focus',       favorite: false },
    { id: 'ws_vimshottari',     category: 'dashas',     title: 'Vimshottari MD/AD/PD + Yogini Dasha',         favorite: true },
    { id: 'ws_chara_dasha',     category: 'dashas',     title: 'Jaimini Chara & Narayana Dasha',              favorite: false },
    { id: 'ws_shadbala_av',     category: 'strength',   title: 'Shadbala, Bhavabala & Ashtakavarga (SAV/BAV)',favorite: true },
    { id: 'ws_planetary_cond',  category: 'strength',   title: 'Planetary Conditions, Avastha & Dignity',     favorite: false },
    { id: 'ws_gochar_varsha',   category: 'transits',   title: 'Gochar Overlay & Varshaphala (Tajika)',       favorite: false },
    { id: 'ws_tithi_pravesha',  category: 'transits',   title: 'Tithi Pravesha & Dasha Pravesha',             favorite: false },
    { id: 'ws_kp_system',       category: 'kp_prashna', title: 'KP Cusps, Significators & Ruling Planets',    favorite: true },
    { id: 'ws_prashna_muhurta', category: 'kp_prashna', title: 'Prashna Horary & Muhurta Panchang',           favorite: false },
    { id: 'ws_compatibility',   category: 'special',    title: 'Two-Person Compatibility & Ashtakoota',       favorite: false },
    { id: 'ws_jaimini_karaka',  category: 'special',    title: 'Jaimini Karakas, Arudhas & Karakamsa',        favorite: false }
  ];

  var DEFAULT_COMPONENTS = [
    { id: 'chart_d1',           group: 'Charts', label: 'D1 Rashi (Lagna) Chart' },
    { id: 'chart_d9',           group: 'Charts', label: 'D9 Navamsha Chart' },
    { id: 'chart_d10',          group: 'Charts', label: 'D10 Dashamsha Chart' },
    { id: 'chart_d7',           group: 'Charts', label: 'D7 Saptamsha Chart' },
    { id: 'chart_d60',          group: 'Charts', label: 'D60 Shashtiamsha Chart' },
    { id: 'chart_d150',         group: 'Charts', label: 'D150 Nadiamsha Chart' },
    { id: 'chart_bhava',        group: 'Charts', label: 'Bhava Chalit Chart' },
    { id: 'chart_chandra',      group: 'Charts', label: 'Chandra (Moon) Lagna' },
    { id: 'chart_transit',      group: 'Charts', label: 'Live Transit (Gochar) Chart' },
    { id: 'table_planets',      group: 'Tables', label: 'Planetary Longitudes & Dignity Table' },
    { id: 'table_dasha',        group: 'Tables', label: 'Vimshottari Dasha Tree (MD/AD/PD)' },
    { id: 'table_ashtakavarga', group: 'Tables', label: 'Ashtakavarga (SAV / BAV) Grid' },
    { id: 'table_shadbala',     group: 'Tables', label: 'Shadbala & Bhavabala Table' },
    { id: 'table_kp_cusps',     group: 'Tables', label: 'KP House Cusps & Sub-Lords' },
    { id: 'table_panchang',     group: 'Tables', label: 'Birth Panchang & Avakahada Chakra' },
    { id: 'table_yogas',        group: 'Tables', label: 'Active Classical Yogas & Doshas' }
  ];

  /* =========================================================================
   * 2. UTILITIES
   * ========================================================================= */

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveNativeMeta(ctx) {
    var rec = (ctx && (ctx.native || ctx.rec || ctx.birthData || ctx.chart?.birthData)) || {};
    var name = rec.display_name || rec.name || rec.fullName || rec.nativeName || (ctx && ctx.nativeName) || 'Unnamed Native';
    var dob = rec.birth_date || rec.dob || rec.birthDate || rec.date || (ctx && ctx.dob) || '—';
    var tob = rec.birth_time || rec.tob || rec.birthTime || rec.time || (ctx && ctx.tob) || '—';
    var place = rec.birth_place || rec.place || rec.birthPlace || rec.city || (ctx && ctx.place) || '—';
    var wsTitle = (ctx && (ctx.activeWorksheetTitle || ctx.worksheetTitle || ctx.activeWorksheet?.title)) || 'Basic Worksheet';
    var wsId = (ctx && (ctx.activeWorksheetId || ctx.worksheetId || ctx.activeWorksheet?.id)) || 'ws_basic_natal';
    var ayanamsha = (ctx && (ctx.options?.ayanamsha || ctx.ayanamsha)) || 'Lahiri (Chitra Paksha)';
    var chartStyle = (ctx && (ctx.options?.chartStyle || ctx.chartStyle)) || 'North Indian';
    var houseSystem = (ctx && (ctx.options?.houseSystem || ctx.houseSystem)) || 'Whole Sign';
    var nodeType = (ctx && (ctx.options?.nodeType || ctx.nodeType)) || 'True Node';
    return { name: name, dob: dob, tob: tob, place: place, wsTitle: wsTitle, wsId: wsId, ayanamsha: ayanamsha, chartStyle: chartStyle, houseSystem: houseSystem, nodeType: nodeType };
  }

  function getWorksheetEngine(ctx) {
    if (ctx && ctx.worksheetEngine) return ctx.worksheetEngine;
    if (global && global.Pl9WorksheetEngine) return global.Pl9WorksheetEngine;
    return null;
  }

  function getWorksheetCatalog(ctx) {
    var engine = getWorksheetEngine(ctx);
    if (engine) {
      if (typeof engine.getWorksheetCatalog === 'function') {
        var cat = engine.getWorksheetCatalog(ctx);
        if (Array.isArray(cat) && cat.length) return cat;
      }
      if (Array.isArray(engine.WORKSHEETS) && engine.WORKSHEETS.length) return engine.WORKSHEETS;
      if (Array.isArray(engine.PRESET_WORKSHEETS) && engine.PRESET_WORKSHEETS.length) return engine.PRESET_WORKSHEETS;
    }
    if (ctx && Array.isArray(ctx.worksheets) && ctx.worksheets.length) return ctx.worksheets;
    return DEFAULT_WORKSHEETS;
  }

  function getComponentCatalog(ctx) {
    var engine = getWorksheetEngine(ctx);
    if (engine) {
      if (typeof engine.getComponentCatalog === 'function') {
        var list = engine.getComponentCatalog(ctx);
        if (Array.isArray(list) && list.length) return list;
      }
      if (Array.isArray(engine.COMPONENTS) && engine.COMPONENTS.length) return engine.COMPONENTS;
    }
    if (ctx && Array.isArray(ctx.components) && ctx.components.length) return ctx.components;
    return DEFAULT_COMPONENTS;
  }

  /* =========================================================================
   * 3. DUAL-MODE TOGGLE BAR
   * ========================================================================= */

  function tsjT(key, fallback) {
    if (global && global.TsjI18n && typeof global.TsjI18n.t === 'function') {
      var val = global.TsjI18n.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function renderDualModeToggle(activeMode) {
    var mode = String(activeMode || 'shreeji').toLowerCase() === 'pl9' ? 'pl9' : 'shreeji';
    var isShreeji = mode === 'shreeji';
    var isPl9 = mode === 'pl9';
    var brandTitle = tsjT('brand.shortTitle', 'Tekri Sarkar Jyotish');
    var shreejiLbl = tsjT('mode.shreeji', 'SHREEJI');
    var tsjLbl = tsjT('mode.tsj90', 'TSJ 9.0 MODE');
    var pillText = isPl9 ? 'TSJ 9.0' : 'Shreeji';
    return (
      '<div class="pl9-dual-mode-bar tsj-compact-toggle" data-pl9-mode-toggle="true" data-active-mode="' + mode + '">' +
        '<div class="pl9-dual-brand">' +
          '<span class="pl9-brand-emblem" aria-hidden="true">ॐ</span>' +
          '<span class="pl9-brand-title">' + esc(brandTitle) + '</span>' +
        '</div>' +
        '<div class="pl9-mode-segmented" role="tablist" aria-label="Workstation Mode Switch">' +
          '<button type="button" role="tab" class="pl9-mode-btn' + (isShreeji ? ' is-active' : '') + '" ' +
            'data-mode-switch="shreeji" aria-selected="' + (isShreeji ? 'true' : 'false') + '">' +
            esc(shreejiLbl) +
          '</button>' +
          '<span class="pl9-mode-divider" aria-hidden="true">|</span>' +
          '<button type="button" role="tab" class="pl9-mode-btn' + (isPl9 ? ' is-active' : '') + '" ' +
            'data-mode-switch="pl9" aria-selected="' + (isPl9 ? 'true' : 'false') + '">' +
            esc(tsjLbl) +
          '</button>' +
        '</div>' +
        '<div class="pl9-dual-meta">' +
          '<span class="pl9-mode-pill">' + esc(pillText) + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  /* =========================================================================
   * 4. CLASSIC MENU BAR, TOOLBAR, NATIVE STRIP & MODALS RENDERERS
   * ========================================================================= */

  function renderMenuItemsHtml(menu, recentCharts) {
    var html = [];
    var items = menu.items || [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (item.type === 'separator') {
        html.push('<div class="pl9-menu-sep" role="separator"></div>');
        continue;
      }
      if (item.type === 'recent') {
        var limit = item.limit || 7;
        var list = Array.isArray(recentCharts) ? recentCharts.slice(0, limit) : [];
        html.push('<div class="pl9-menu-group-label">' + esc(item.label) + '</div>');
        if (!list.length) {
          html.push('<button type="button" class="pl9-menu-item is-disabled" disabled role="menuitem"><span>(No recent charts)</span></button>');
        } else {
          for (var r = 0; r < list.length; r++) {
            var rc = list[r];
            var rcId = rc.id || rc.chartId || String(r);
            var rcName = rc.name || rc.title || ('Chart ' + (r + 1));
            var rcSub = rc.dob ? (' — ' + rc.dob) : '';
            html.push(
              '<button type="button" class="pl9-menu-item pl9-menu-recent-item" role="menuitem" ' +
                'data-pl9-action="file:open_recent" data-pl9-recent-id="' + esc(rcId) + '">' +
                '<span>' + (r + 1) + '. ' + esc(rcName + rcSub) + '</span>' +
              '</button>'
            );
          }
        }
        continue;
      }
      html.push(
        '<button type="button" class="pl9-menu-item" role="menuitem" ' +
          'data-pl9-menu-id="' + esc(menu.id) + '" ' +
          'data-pl9-item-id="' + esc(item.id) + '" ' +
          'data-pl9-action="' + esc(item.action || item.id) + '"' +
          (item.categoryId ? ' data-pl9-category-id="' + esc(item.categoryId) + '"' : '') + '>' +
          '<span class="pl9-menu-item-label">' + esc(item.label) + '</span>' +
          (item.shortcut ? '<span class="pl9-menu-shortcut">' + esc(item.shortcut) + '</span>' : '') +
        '</button>'
      );
    }
    return html.join('');
  }

  function renderClassicMenuBar(ctx) {
    var recentCharts = (ctx && ctx.recentCharts) || [];
    var parts = ['<nav class="pl9-menubar" role="menubar" aria-label="Tekri Sarkar Jyotish TSJ 9.0 Menu Bar" data-pl9-menubar="true">'];
    for (var i = 0; i < CLASSIC_MENU_BAR.length; i++) {
      var menu = CLASSIC_MENU_BAR[i];
      parts.push(
        '<div class="pl9-menu-root" data-pl9-menu="' + esc(menu.id) + '">' +
          '<button type="button" class="pl9-menu-trigger" role="menuitem" aria-haspopup="true" aria-expanded="false" ' +
            'data-pl9-menu-trigger="' + esc(menu.id) + '">' +
            esc(tsjT('menu.' + menu.id, menu.label)) +
          '</button>' +
          '<div class="pl9-menu-dropdown" role="menu" data-pl9-menu-dropdown="' + esc(menu.id) + '" hidden>' +
            renderMenuItemsHtml(menu, recentCharts) +
          '</div>' +
        '</div>'
      );
    }
    parts.push('</nav>');
    return parts.join('');
  }

  function renderClassicToolbar(ctx) {
    var activeToolId = (ctx && ctx.activeToolId) || '';
    var parts = ['<div class="pl9-toolbar" role="toolbar" aria-label="Tekri Sarkar Jyotish TSJ 9.0 Toolbar" data-pl9-toolbar="true">'];
    for (var i = 0; i < CLASSIC_TOOLBAR.length; i++) {
      var btn = CLASSIC_TOOLBAR[i];
      var isActive = activeToolId === btn.id;
      var titleText = btn.tooltip + (btn.shortcut ? ' (' + btn.shortcut + ')' : '');
      var curLang = (global && global.TsjI18n && global.TsjI18n.getLang) ? global.TsjI18n.getLang() : 'en';
      var dispLabel = curLang === 'hi' ? (btn.labelHi || tsjT('toolbar.' + btn.id, btn.label)) : tsjT('toolbar.' + btn.id, btn.label);
      parts.push(
        '<button type="button" class="pl9-tb-btn' + (isActive ? ' is-active' : '') + (btn.id === 'exit_pl_mode' ? ' pl9-tb-exit' : '') + '" ' +
          'data-pl9-toolbar-btn="' + esc(btn.id) + '" ' +
          'data-pl9-action="' + esc(btn.action) + '" ' +
          'title="' + esc(titleText) + '" aria-label="' + esc(dispLabel) + '">' +
          '<span class="pl9-tb-icon" aria-hidden="true">' + esc(btn.icon) + '</span>' +
          '<span class="pl9-tb-label">' + esc(dispLabel) + '</span>' +
        '</button>'
      );
    }
    var curLangBtn = (global && global.TsjI18n && global.TsjI18n.getLang) ? global.TsjI18n.getLang() : 'en';
    var langBadge = curLangBtn === 'hi' ? 'EN / हिंदी' : 'हिंदी / EN';
    parts.push(
      '<button type="button" class="pl9-tb-btn tsj-lang-toggle-btn" data-tsj-lang-toggle="true" data-pl9-action="options:toggle_language" title="Switch Hindi / English UI" aria-label="Switch Hindi / English UI">' +
        '<span class="pl9-tb-icon" aria-hidden="true">🌐</span>' +
        '<span class="pl9-tb-label">' + esc(langBadge) + '</span>' +
      '</button>'
    );
    parts.push('</div>');
    return parts.join('');
  }

  function renderNativeInfoStrip(meta) {
    return (
      '<section class="pl9-native-strip" data-pl9-native-strip="true" aria-label="Native Details and Active Worksheet">' +
        '<div class="pl9-native-fields">' +
          '<span class="pl9-nf-item pl9-nf-name" data-pl9-field="name"><strong>' + esc(meta.name) + '</strong></span>' +
          '<span class="pl9-nf-sep" aria-hidden="true">|</span>' +
          '<span class="pl9-nf-item" data-pl9-field="dob">' + esc(meta.dob) + '</span>' +
          '<span class="pl9-nf-sep" aria-hidden="true">|</span>' +
          '<span class="pl9-nf-item" data-pl9-field="tob">' + esc(meta.tob) + '</span>' +
          '<span class="pl9-nf-sep" aria-hidden="true">|</span>' +
          '<span class="pl9-nf-item" data-pl9-field="place">' + esc(meta.place) + '</span>' +
          '<button type="button" class="pl9-ws-title-edit-btn" data-pl9-action="edit:birth_data" title="जन्म विवरण एडिट करें" style="margin-left:6px;padding:2px 8px;border-radius:6px;border:1px solid #C89B3C;background:#FFF7E2;color:#7A1E1E;font-weight:700;font-size:11.5px;cursor:pointer;">✏️ एडिट</button>' +
          '<span class="pl9-nf-sep" aria-hidden="true">|</span>' +
          '<span class="pl9-nf-worksheet" data-pl9-ws-id="' + esc(meta.wsId) + '">' +
            '<span class="pl9-ws-label-prefix">Worksheet:</span> ' +
            '<span class="pl9-ws-title-display" data-pl9-title-display="true" title="Click to rename worksheet">' + esc(meta.wsTitle) + '</span>' +
            '<input type="text" class="pl9-ws-title-input" data-pl9-inline-title="true" value="' + esc(meta.wsTitle) + '" aria-label="Edit active worksheet title" hidden />' +
            '<button type="button" class="pl9-ws-title-edit-btn" data-pl9-title-edit-btn="true" title="Rename worksheet" aria-label="Rename worksheet">✎</button>' +
          '</span>' +
        '</div>' +
        '<div class="pl9-native-quick-badges">' +
          '<span class="pl9-strip-badge">' + esc(meta.ayanamsha) + '</span>' +
          '<span class="pl9-strip-badge">' + esc(meta.chartStyle) + '</span>' +
        '</div>' +
      '</section>'
    );
  }

  function renderFallbackPanelSvg(title) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="220" height="220" class="pl9-chart-svg" role="img" aria-label="' + esc(title) + '">' +
        '<rect x="6" y="6" width="208" height="208" fill="#FFFDF7" stroke="#7A1E1E" stroke-width="2"/>' +
        '<line x1="6" y1="6" x2="214" y2="214" stroke="#7A1E1E" stroke-width="1.2"/>' +
        '<line x1="214" y1="6" x2="6" y2="214" stroke="#7A1E1E" stroke-width="1.2"/>' +
        '<polygon points="110,6 214,110 110,214 6,110" fill="none" stroke="#7A1E1E" stroke-width="1.4"/>' +
        '<text x="110" y="114" text-anchor="middle" font-size="11" font-family="Georgia, serif" fill="#7A1E1E">' + esc(title) + '</text>' +
      '</svg>'
    );
  }

  function renderFallbackWorksheetGrid(ctx, meta) {
    var panels = (ctx && Array.isArray(ctx.panels) && ctx.panels.length) ? ctx.panels : [
      { id: 'panel_d1',      title: 'D1 — Rashi (Lagna)',      type: 'chart', html: renderFallbackPanelSvg('D1 Lagna') },
      { id: 'panel_d9',      title: 'D9 — Navamsha',           type: 'chart', html: renderFallbackPanelSvg('D9 Navamsha') },
      {
        id: 'panel_planets',
        title: 'Planetary Longitudes',
        type: 'table',
        html:
          '<table class="pl9-data-table">' +
            '<thead><tr><th>Planet</th><th>Sign</th><th>Deg</th><th>Nakshatra</th><th>House</th></tr></thead>' +
            '<tbody>' +
              '<tr><td>Asc</td><td>Lagna</td><td>—</td><td>—</td><td>H1</td></tr>' +
              '<tr><td>Sun</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>' +
              '<tr><td>Moon</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>' +
            '</tbody>' +
          '</table>'
      },
      {
        id: 'panel_dasha',
        title: 'Vimshottari Dasha (MD / AD / PD)',
        type: 'table',
        html:
          '<table class="pl9-data-table">' +
            '<thead><tr><th>Mahadasha</th><th>Antardasha</th><th>Start</th><th>End</th></tr></thead>' +
            '<tbody><tr><td>Active MD</td><td>Active AD</td><td>—</td><td>—</td></tr></tbody>' +
          '</table>'
      }
    ];

    var cards = [];
    for (var i = 0; i < panels.length; i++) {
      var p = panels[i];
      cards.push(
        '<article class="pl9-panel" data-pl9-panel-id="' + esc(p.id) + '" data-pl9-panel-type="' + esc(p.type || 'table') + '" draggable="true">' +
          '<header class="pl9-panel-header" data-pl9-drag-handle="true">' +
            '<span class="pl9-panel-title">' + esc(p.title) + '</span>' +
            '<div class="pl9-panel-actions">' +
              '<button type="button" class="pl9-panel-btn" data-pl9-panel-action="pick_component" data-pl9-panel-id="' + esc(p.id) + '" title="Change Chart/Table">⚙</button>' +
              '<button type="button" class="pl9-panel-btn" data-pl9-panel-action="print_panel" data-pl9-panel-id="' + esc(p.id) + '" title="Print Selected Panel">⎙</button>' +
            '</div>' +
          '</header>' +
          '<div class="pl9-panel-body">' + (p.html || '') + '</div>' +
          '<div class="pl9-resize-handle" data-pl9-resize-handle="true" data-pl9-panel-id="' + esc(p.id) + '" title="Resize panel"></div>' +
        '</article>'
      );
    }

    return (
      '<div class="pl9-worksheet-grid" data-pl9-worksheet-grid="true" data-pl9-ws-id="' + esc(meta.wsId) + '">' +
        cards.join('') +
      '</div>'
    );
  }

  function renderWorksheetGridSection(ctx, meta) {
    if (ctx && typeof ctx.worksheetGridHtml === 'string' && ctx.worksheetGridHtml.trim()) {
      return '<div class="pl9-worksheet-grid-host">' + ctx.worksheetGridHtml + '</div>';
    }
    var engine = getWorksheetEngine(ctx);
    var gridHtml = '';
    if (engine) {
      if (typeof engine.renderWorksheetGrid === 'function') {
        gridHtml = engine.renderWorksheetGrid(ctx);
      } else if (typeof engine.renderActiveWorksheet === 'function') {
        gridHtml = engine.renderActiveWorksheet(ctx);
      } else if (typeof engine.renderWorksheet === 'function') {
        gridHtml = engine.renderWorksheet(ctx);
      } else if (typeof engine.render === 'function') {
        gridHtml = engine.render(ctx);
      }
    }
    if (!gridHtml) {
      gridHtml = renderFallbackWorksheetGrid(ctx, meta);
    }
    return '<main class="pl9-worksheet-stage" data-pl9-grid-stage="true">' + gridHtml + '</main>';
  }

  function renderF5SelectorModal(ctx, meta) {
    var worksheets = getWorksheetCatalog(ctx);
    var isOpen = Boolean(ctx && ctx.f5ModalOpen);
    var activeCat = (ctx && ctx.f5ActiveCategory) || 'all';

    var catTabs = [
      '<button type="button" class="pl9-f5-cat-btn' + (activeCat === 'all' ? ' is-active' : '') + '" data-pl9-f5-cat="all">All (7 Categories)</button>',
      '<button type="button" class="pl9-f5-cat-btn' + (activeCat === 'favorites' ? ' is-active' : '') + '" data-pl9-f5-cat="favorites">★ Favorites</button>'
    ];
    for (var c = 0; c < WORKSHEET_CATEGORIES.length; c++) {
      var cat = WORKSHEET_CATEGORIES[c];
      catTabs.push(
        '<button type="button" class="pl9-f5-cat-btn' + (activeCat === cat.id ? ' is-active' : '') + '" data-pl9-f5-cat="' + esc(cat.id) + '">' +
          esc(cat.label) +
        '</button>'
      );
    }

    var wsItems = [];
    for (var w = 0; w < worksheets.length; w++) {
      var ws = worksheets[w];
      var isCurrent = ws.id === meta.wsId;
      wsItems.push(
        '<div class="pl9-f5-card' + (isCurrent ? ' is-current' : '') + '" ' +
          'data-pl9-f5-item="' + esc(ws.id) + '" ' +
          'data-pl9-f5-category="' + esc(ws.category || 'basic') + '" ' +
          'data-pl9-f5-favorite="' + (ws.favorite ? 'true' : 'false') + '">' +
          '<button type="button" class="pl9-f5-select-btn" data-pl9-select-worksheet="' + esc(ws.id) + '">' +
            '<span class="pl9-f5-card-title">' + esc(ws.title || ws.name || ws.id) + '</span>' +
            '<span class="pl9-f5-card-cat">' + esc(ws.category || 'basic') + '</span>' +
          '</button>' +
          '<button type="button" class="pl9-f5-fav-btn' + (ws.favorite ? ' is-fav' : '') + '" ' +
            'data-pl9-f5-fav="' + esc(ws.id) + '" title="Toggle Favorite" aria-label="Toggle Favorite">' +
            (ws.favorite ? '★' : '☆') +
          '</button>' +
        '</div>'
      );
    }

    return (
      '<div class="pl9-modal-backdrop pl9-f5-modal" data-pl9-modal="f5-selector" role="dialog" aria-modal="true" aria-label="Worksheet Selector (F5)"' + (isOpen ? '' : ' hidden') + '>' +
        '<div class="pl9-modal-dialog pl9-modal-lg">' +
          '<div class="pl9-modal-header">' +
            '<h2>Worksheet Selector <span class="pl9-kbd">F5</span></h2>' +
            '<button type="button" class="pl9-modal-close" data-pl9-close-modal="f5-selector" aria-label="Close">✕</button>' +
          '</div>' +
          '<div class="pl9-f5-search-row">' +
            '<input type="search" class="pl9-f5-search" data-pl9-f5-search="true" placeholder="Search worksheets by name or category..." aria-label="Search worksheets" />' +
          '</div>' +
          '<div class="pl9-f5-body">' +
            '<aside class="pl9-f5-categories" role="tablist">' + catTabs.join('') + '</aside>' +
            '<div class="pl9-f5-grid" data-pl9-f5-list="true">' + wsItems.join('') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderComponentPickerModal(ctx) {
    var components = getComponentCatalog(ctx);
    var isOpen = Boolean(ctx && ctx.componentPickerOpen);
    var targetPanel = (ctx && ctx.componentPickerPanelId) || '';

    var charts = [];
    var tables = [];
    for (var i = 0; i < components.length; i++) {
      var comp = components[i];
      var btn =
        '<button type="button" class="pl9-picker-item" data-pl9-pick-component="' + esc(comp.id) + '">' +
          esc(comp.label || comp.title || comp.id) +
        '</button>';
      if (String(comp.group || '').toLowerCase() === 'charts') charts.push(btn);
      else tables.push(btn);
    }

    return (
      '<div class="pl9-modal-backdrop pl9-picker-modal" data-pl9-modal="component-picker" data-pl9-target-panel="' + esc(targetPanel) + '" role="dialog" aria-modal="true" aria-label="Charts and Tables Selection"' + (isOpen ? '' : ' hidden') + '>' +
        '<div class="pl9-modal-dialog">' +
          '<div class="pl9-modal-header">' +
            '<h2>Charts &amp; Tables Selection</h2>' +
            '<button type="button" class="pl9-modal-close" data-pl9-close-modal="component-picker" aria-label="Close">✕</button>' +
          '</div>' +
          '<div class="pl9-picker-columns">' +
            '<div class="pl9-picker-col"><h3>Charts</h3><div class="pl9-picker-list">' + charts.join('') + '</div></div>' +
            '<div class="pl9-picker-col"><h3>Tables &amp; Calculations</h3><div class="pl9-picker-list">' + tables.join('') + '</div></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderContextMenuContainer() {
    return (
      '<div class="pl9-context-menu" data-pl9-context-menu="true" role="menu" aria-label="Panel Context Menu" hidden>' +
        '<button type="button" class="pl9-ctx-item" role="menuitem" data-pl9-ctx-action="pick_component">Change Chart / Table...</button>' +
        '<button type="button" class="pl9-ctx-item" role="menuitem" data-pl9-ctx-action="toggle_chart_style">Switch Chart Style (N/S/E)</button>' +
        '<div class="pl9-menu-sep" role="separator"></div>' +
        '<button type="button" class="pl9-ctx-item" role="menuitem" data-pl9-ctx-action="copy_table_html">Copy Formatted Table HTML</button>' +
        '<button type="button" class="pl9-ctx-item" role="menuitem" data-pl9-ctx-action="copy_chart_svg">Copy Chart SVG</button>' +
        '<button type="button" class="pl9-ctx-item" role="menuitem" data-pl9-ctx-action="print_panel">Print Selected Panel</button>' +
        '<div class="pl9-menu-sep" role="separator"></div>' +
        '<button type="button" class="pl9-ctx-item" role="menuitem" data-pl9-ctx-action="maximize_panel">Maximize / Restore Panel</button>' +
        '<button type="button" class="pl9-ctx-item" role="menuitem" data-pl9-ctx-action="reset_panel">Reset Panel to Default</button>' +
      '</div>'
    );
  }

  function renderStatusBar(ctx, meta) {
    var statusText = (ctx && ctx.statusText) || 'Ready — Tekri Sarkar Jyotish (TSJ 9.0 Workstation)';
    return (
      '<footer class="pl9-statusbar" role="status" data-pl9-statusbar="true">' +
        '<span class="pl9-sb-left" data-pl9-status-text="true">' + esc(statusText) + '</span>' +
        '<span class="pl9-sb-center">' +
          esc(meta.ayanamsha) + ' · ' + esc(meta.houseSystem) + ' · ' + esc(meta.nodeType) +
        '</span>' +
        '<span class="pl9-sb-right">F5: Worksheets · F4: Charts &amp; Tables · Ctrl+P: Print</span>' +
      '</footer>'
    );
  }

  /* =========================================================================
   * 5. MAIN SHELL RENDERER: renderPl9WorkspaceShell(ctx)
   * ========================================================================= */

  function renderPl9WorkspaceShell(ctx) {
    var safeCtx = ctx || {};
    var meta = resolveNativeMeta(safeCtx);
    var includeModeToggle = safeCtx.includeModeToggle !== false;
    return (
      '<div class="pl9-shell-root" data-pl9-shell="true" data-active-ws="' + esc(meta.wsId) + '">' +
        (includeModeToggle ? renderDualModeToggle('pl9') : '') +
        renderClassicMenuBar(safeCtx) +
        renderClassicToolbar(safeCtx) +
        renderNativeInfoStrip(meta) +
        renderWorksheetGridSection(safeCtx, meta) +
        renderF5SelectorModal(safeCtx, meta) +
        renderComponentPickerModal(safeCtx) +
        renderContextMenuContainer() +
        renderStatusBar(safeCtx, meta) +
      '</div>'
    );
  }

  /* =========================================================================
   * 6. PRINT & PDF ENGINE + COPY TABLE HTML / COPY CHART SVG
   * ========================================================================= */

  function extractFormattedTableHtml(source, panelId) {
    if (!source) return '';
    if (typeof source === 'string') {
      var match = source.match(/<table[\s\S]*?<\/table>/i);
      return match ? match[0] : '';
    }
    if (typeof source.querySelector === 'function') {
      var scopeEl = panelId
        ? (source.querySelector('[data-pl9-panel-id="' + panelId + '"]') || source)
        : source;
      var tableEl = scopeEl.querySelector('table');
      if (!tableEl) return '';
      var clone = tableEl.cloneNode(true);
      clone.setAttribute('border', '1');
      clone.setAttribute('cellpadding', '5');
      clone.setAttribute('cellspacing', '0');
      clone.style.borderCollapse = 'collapse';
      clone.style.fontFamily = 'Segoe UI, Arial, sans-serif';
      clone.style.fontSize = '12px';
      return clone.outerHTML;
    }
    return '';
  }

  function extractChartSvg(source, panelId) {
    if (!source) return '';
    if (typeof source === 'string') {
      var match = source.match(/<svg[\s\S]*?<\/svg>/i);
      return match ? match[0] : '';
    }
    if (typeof source.querySelector === 'function') {
      var scopeEl = panelId
        ? (source.querySelector('[data-pl9-panel-id="' + panelId + '"]') || source)
        : source;
      var svgEl = scopeEl.querySelector('svg');
      if (!svgEl) return '';
      var clone = svgEl.cloneNode(true);
      if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      return clone.outerHTML;
    }
    return '';
  }

  function buildPl9PrintHtml(ctx, options) {
    var safeCtx = ctx || {};
    var opts = options || {};
    var preset = opts.preset === 'pocket' ? 'pocket' : 'book';
    var colorMode = opts.colorMode === 'bw' ? 'bw' : 'color';
    var scope = opts.scope === 'panel' ? 'panel' : 'worksheet';
    var panelId = opts.panelId || null;
    var pageSize = opts.pageSize || (preset === 'pocket' ? 'A5' : 'A4');

    var meta = resolveNativeMeta(safeCtx);
    var isPocket = preset === 'pocket';
    var isBw = colorMode === 'bw';

    var bodyContent = '';
    if (scope === 'panel' && panelId) {
      if (safeCtx.panelHtml) {
        bodyContent = '<div class="pl9-print-single-panel" data-pl9-print-panel="' + esc(panelId) + '">' + safeCtx.panelHtml + '</div>';
      } else if (Array.isArray(safeCtx.panels)) {
        var found = null;
        for (var i = 0; i < safeCtx.panels.length; i++) {
          if (safeCtx.panels[i].id === panelId) { found = safeCtx.panels[i]; break; }
        }
        if (found) {
          bodyContent =
            '<section class="pl9-print-single-panel" data-pl9-print-panel="' + esc(found.id) + '">' +
              '<h2>' + esc(found.title || found.id) + '</h2>' +
              '<div>' + (found.html || '') + '</div>' +
            '</section>';
        }
      }
      if (!bodyContent) {
        var engine = getWorksheetEngine(safeCtx);
        if (engine && typeof engine.renderPanel === 'function') {
          bodyContent = '<section class="pl9-print-single-panel" data-pl9-print-panel="' + esc(panelId) + '">' + engine.renderPanel(safeCtx, panelId) + '</section>';
        } else {
          bodyContent = '<section class="pl9-print-single-panel" data-pl9-print-panel="' + esc(panelId) + '"><h2>Panel: ' + esc(panelId) + '</h2>' + renderFallbackPanelSvg(panelId) + '</section>';
        }
      }
    } else {
      bodyContent = safeCtx.worksheetHtml || renderWorksheetGridSection(safeCtx, meta);
    }

    var accent = isBw ? '#000000' : '#7A1E1E';
    var accentBg = isBw ? '#F2F2F2' : '#FDF5E6';
    var borderCol = isBw ? '#222222' : '#B89B72';
    var baseFont = isPocket ? '8.5pt' : '10pt';
    var marginRule = isPocket ? '7mm' : '12mm';

    return (
      '<!DOCTYPE html>' +
      '<html lang="en">' +
      '<head>' +
        '<meta charset="UTF-8" />' +
        '<title>' + esc(meta.name) + ' — ' + esc(meta.wsTitle) + ' (Tekri Sarkar Jyotish — TSJ 9.0)</title>' +
        '<style>' +
          '@page { size: ' + esc(pageSize) + '; margin: ' + marginRule + '; }' +
          '* { box-sizing: border-box; }' +
          'body { margin: 0; font-family: "Segoe UI", Georgia, serif; font-size: ' + baseFont + '; color: #111; background: #fff; }' +
          (isBw ? 'svg, img, .pl9-panel { filter: grayscale(100%); }' : '') +
          '.pl9-print-doc { width: 100%; border: 1.5px solid ' + accent + '; padding: ' + (isPocket ? '8px' : '14px') + '; }' +
          '.pl9-print-header { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid ' + accent + '; padding-bottom: 6px; margin-bottom: 10px; background: ' + accentBg + '; padding: 8px 10px; }' +
          '.pl9-print-brand { font-weight: 700; color: ' + accent + '; font-size: ' + (isPocket ? '11pt' : '13pt') + '; }' +
          '.pl9-print-meta { font-size: ' + (isPocket ? '8pt' : '9pt') + '; color: #333; margin-top: 2px; }' +
          '.pl9-print-native { display: flex; flex-wrap: wrap; gap: 10px; padding: 6px 8px; border: 1px solid ' + borderCol + '; margin-bottom: 10px; background: #fff; }' +
          '.pl9-worksheet-grid { display: grid; grid-template-columns: repeat(' + (isPocket ? '1' : '2') + ', 1fr); gap: ' + (isPocket ? '8px' : '12px') + '; }' +
          '.pl9-panel, .pl9-print-single-panel { border: 1px solid ' + borderCol + '; padding: 8px; break-inside: avoid; page-break-inside: avoid; }' +
          '.pl9-panel-header { display: flex; justify-content: space-between; font-weight: 700; color: ' + accent + '; border-bottom: 1px solid ' + borderCol + '; padding-bottom: 4px; margin-bottom: 6px; }' +
          '.pl9-panel-actions, .pl9-resize-handle { display: none !important; }' +
          'table { width: 100%; border-collapse: collapse; font-size: ' + (isPocket ? '7.5pt' : '9pt') + '; }' +
          'th, td { border: 1px solid ' + borderCol + '; padding: ' + (isPocket ? '2px 4px' : '4px 6px') + '; text-align: left; }' +
          'th { background: ' + accentBg + '; color: ' + accent + '; }' +
          '.pl9-print-footer { margin-top: 12px; padding-top: 6px; border-top: 1px solid ' + borderCol + '; display: flex; justify-content: space-between; font-size: 8pt; color: #444; }' +
        '</style>' +
      '</head>' +
      '<body class="pl9-print-body" data-print-preset="' + esc(preset) + '" data-print-color="' + esc(colorMode) + '" data-print-scope="' + esc(scope) + '" data-print-page="' + esc(pageSize) + '">' +
        '<div class="pl9-print-doc">' +
          '<header class="pl9-print-header">' +
            '<div>' +
              '<div class="pl9-print-brand">Tekri Sarkar Jyotish — TSJ 9.0</div>' +
              '<div class="pl9-print-meta">' + esc(meta.wsTitle) + ' · Preset: ' + esc(preset.toUpperCase()) + ' · ' + esc(colorMode.toUpperCase()) + ' · ' + esc(pageSize) + '</div>' +
            '</div>' +
            '<div class="pl9-print-meta">' + esc(meta.ayanamsha) + ' | ' + esc(meta.chartStyle) + '</div>' +
          '</header>' +
          '<div class="pl9-print-native">' +
            '<span><strong>Name:</strong> ' + esc(meta.name) + '</span>' +
            '<span><strong>DOB:</strong> ' + esc(meta.dob) + '</span>' +
            '<span><strong>Time:</strong> ' + esc(meta.tob) + '</span>' +
            '<span><strong>Place:</strong> ' + esc(meta.place) + '</span>' +
          '</div>' +
          '<div class="pl9-print-content">' + bodyContent + '</div>' +
          '<footer class="pl9-print-footer">' +
            '<span>Generated by Tekri Sarkar Jyotish (TSJ 9.0)</span>' +
            '<span>Scope: ' + esc(scope === 'panel' ? ('Panel ' + (panelId || '')) : 'Entire Worksheet') + '</span>' +
          '</footer>' +
        '</div>' +
      '</body>' +
      '</html>'
    );
  }

  /* =========================================================================
   * 7. EVENT DELEGATION: bindPl9ShellEvents(container, handlers)
   * ========================================================================= */

  function copyTextToClipboard(text, handlers, label) {
    if (!text) return false;
    if (handlers && typeof handlers.onCopy === 'function') {
      handlers.onCopy(text, label);
      return true;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).catch(function () {});
      return true;
    }
    return false;
  }

  function bindPl9ShellEvents(container, handlers) {
    if (!container || typeof container.addEventListener !== 'function') {
      return { unbind: function () {} };
    }
    var h = handlers || {};
    var doc = container.ownerDocument || (typeof document !== 'undefined' ? document : null);
    var activeMenuId = null;
    var activeContextPanelId = null;
    var draggedPanelId = null;
    var resizeState = null;

    function setStatus(msg) {
      var el = container.querySelector('[data-pl9-status-text]');
      if (el && msg) el.textContent = msg;
    }

    function closeAllMenus() {
      activeMenuId = null;
      var drops = container.querySelectorAll('[data-pl9-menu-dropdown]');
      for (var i = 0; i < drops.length; i++) drops[i].hidden = true;
      var triggers = container.querySelectorAll('[data-pl9-menu-trigger]');
      for (var j = 0; j < triggers.length; j++) triggers[j].setAttribute('aria-expanded', 'false');
    }

    function openMenu(menuId) {
      closeAllMenus();
      var drop = container.querySelector('[data-pl9-menu-dropdown="' + menuId + '"]');
      var trig = container.querySelector('[data-pl9-menu-trigger="' + menuId + '"]');
      if (drop && trig) {
        drop.hidden = false;
        trig.setAttribute('aria-expanded', 'true');
        activeMenuId = menuId;
      }
    }

    function closeContextMenu() {
      var ctxMenu = container.querySelector('[data-pl9-context-menu]');
      if (ctxMenu) ctxMenu.hidden = true;
      activeContextPanelId = null;
    }

    function setModalOpen(modalName, open, extraPanelId) {
      var modal = container.querySelector('[data-pl9-modal="' + modalName + '"]');
      if (!modal) return;
      modal.hidden = !open;
      if (open && extraPanelId) modal.setAttribute('data-pl9-target-panel', extraPanelId);
      if (open && modalName === 'f5-selector') {
        var search = modal.querySelector('[data-pl9-f5-search]');
        if (search && typeof search.focus === 'function') search.focus();
      }
    }

    function filterF5List(category, query) {
      var modal = container.querySelector('[data-pl9-modal="f5-selector"]');
      if (!modal) return;
      var q = String(query || '').trim().toLowerCase();
      var items = modal.querySelectorAll('[data-pl9-f5-item]');
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var itemCat = item.getAttribute('data-pl9-f5-category') || '';
        var isFav = item.getAttribute('data-pl9-f5-favorite') === 'true';
        var text = (item.textContent || '').toLowerCase();
        var matchCat = category === 'all' || (category === 'favorites' ? isFav : itemCat === category);
        var matchQuery = !q || text.indexOf(q) !== -1;
        item.hidden = !(matchCat && matchQuery);
      }
    }

    function startInlineTitleEdit() {
      var display = container.querySelector('[data-pl9-title-display]');
      var input = container.querySelector('[data-pl9-inline-title]');
      if (!display || !input) return;
      input.value = display.textContent || '';
      display.hidden = true;
      input.hidden = false;
      input.focus();
      if (typeof input.select === 'function') input.select();
    }

    function commitInlineTitleEdit(cancel) {
      var display = container.querySelector('[data-pl9-title-display]');
      var input = container.querySelector('[data-pl9-inline-title]');
      if (!display || !input || input.hidden) return;
      var prev = display.textContent || '';
      var next = String(input.value || '').trim();
      input.hidden = true;
      display.hidden = false;
      if (!cancel && next && next !== prev) {
        display.textContent = next;
        var wsEl = container.querySelector('[data-pl9-ws-id]');
        var wsId = wsEl ? wsEl.getAttribute('data-pl9-ws-id') : '';
        setStatus('Renamed worksheet to "' + next + '"');
        if (typeof h.onRenameWorksheet === 'function') h.onRenameWorksheet(next, wsId);
      }
    }

    function dispatchAction(action, payload) {
      if (!action) return;
      if (action === 'windows:selector_f5') {
        setModalOpen('f5-selector', true);
      } else if (action.indexOf('windows:category:') === 0) {
        var catId = action.replace('windows:category:', '');
        setModalOpen('f5-selector', true);
        filterF5List(catId, '');
      } else if (action === 'windows:favorites') {
        setModalOpen('f5-selector', true);
        filterF5List('favorites', '');
      } else if (action === 'tools:component_picker') {
        setModalOpen('component-picker', true, payload && payload.panelId);
      } else if (action === 'file:exit_pl_mode') {
        if (typeof h.onModeSwitch === 'function') h.onModeSwitch('shreeji');
        if (typeof h.onExitPlMode === 'function') h.onExitPlMode();
      } else if (action === 'print:copy_table_html') {
        var tblHtml = extractFormattedTableHtml(container, payload && payload.panelId);
        copyTextToClipboard(tblHtml, h, 'table_html');
        setStatus(tblHtml ? 'Copied formatted table HTML' : 'No table found in active view');
      } else if (action === 'print:copy_chart_svg') {
        var svgMarkup = extractChartSvg(container, payload && payload.panelId);
        copyTextToClipboard(svgMarkup, h, 'chart_svg');
        setStatus(svgMarkup ? 'Copied chart SVG' : 'No chart SVG found in active view');
      } else if (action.indexOf('print:') === 0 || action === 'file:print_screen' || action === 'file:print_reports') {
        var printOpts = {
          action: action,
          preset: action === 'print:preset_pocket' ? 'pocket' : 'book',
          colorMode: action === 'print:mode_bw' ? 'bw' : 'color',
          scope: action === 'print:selected_panel' ? 'panel' : 'worksheet',
          panelId: (payload && payload.panelId) || activeContextPanelId || null
        };
        if (typeof h.onPrint === 'function') h.onPrint(printOpts);
      }

      if (payload && payload.source === 'toolbar' && typeof h.onToolbarAction === 'function') {
        h.onToolbarAction(action, payload.id);
      }
      if (typeof h.onMenuAction === 'function') {
        h.onMenuAction(action, payload || {});
      }
    }

    function onClick(ev) {
      var target = ev.target;
      if (!target || typeof target.closest !== 'function') return;

      /* Dual-mode switch */
      var modeBtn = target.closest('[data-mode-switch]');
      if (modeBtn) {
        var nextMode = modeBtn.getAttribute('data-mode-switch');
        if (typeof h.onModeSwitch === 'function') h.onModeSwitch(nextMode);
        return;
      }

      /* Menu trigger */
      var menuTrig = target.closest('[data-pl9-menu-trigger]');
      if (menuTrig) {
        var menuId = menuTrig.getAttribute('data-pl9-menu-trigger');
        if (activeMenuId === menuId) closeAllMenus();
        else openMenu(menuId);
        return;
      }

      /* Menu item */
      var menuItem = target.closest('.pl9-menu-item[data-pl9-action]');
      if (menuItem) {
        var mAction = menuItem.getAttribute('data-pl9-action');
        var recentId = menuItem.getAttribute('data-pl9-recent-id');
        closeAllMenus();
        dispatchAction(mAction, { source: 'menu', recentId: recentId || null });
        return;
      }

      /* Toolbar button */
      var tbBtn = target.closest('[data-pl9-toolbar-btn]');
      if (tbBtn) {
        closeAllMenus();
        dispatchAction(tbBtn.getAttribute('data-pl9-action'), {
          source: 'toolbar',
          id: tbBtn.getAttribute('data-pl9-toolbar-btn')
        });
        return;
      }

      /* Inline title edit */
      if (target.closest('[data-pl9-title-display]') || target.closest('[data-pl9-title-edit-btn]')) {
        startInlineTitleEdit();
        return;
      }

      /* Close modal */
      var closeModalBtn = target.closest('[data-pl9-close-modal]');
      if (closeModalBtn) {
        setModalOpen(closeModalBtn.getAttribute('data-pl9-close-modal'), false);
        return;
      }

      /* F5 Category filter */
      var f5Cat = target.closest('[data-pl9-f5-cat]');
      if (f5Cat) {
        var cat = f5Cat.getAttribute('data-pl9-f5-cat');
        var allTabs = container.querySelectorAll('[data-pl9-f5-cat]');
        for (var t = 0; t < allTabs.length; t++) allTabs[t].classList.toggle('is-active', allTabs[t] === f5Cat);
        var searchEl = container.querySelector('[data-pl9-f5-search]');
        filterF5List(cat, searchEl ? searchEl.value : '');
        return;
      }

      /* F5 Favorite toggle */
      var f5Fav = target.closest('[data-pl9-f5-fav]');
      if (f5Fav) {
        var favWsId = f5Fav.getAttribute('data-pl9-f5-fav');
        var card = f5Fav.closest('[data-pl9-f5-item]');
        var nextFav = !(card && card.getAttribute('data-pl9-f5-favorite') === 'true');
        if (card) card.setAttribute('data-pl9-f5-favorite', nextFav ? 'true' : 'false');
        f5Fav.classList.toggle('is-fav', nextFav);
        f5Fav.textContent = nextFav ? '★' : '☆';
        if (typeof h.onToggleFavorite === 'function') h.onToggleFavorite(favWsId, nextFav);
        return;
      }

      /* F5 Select worksheet */
      var selWs = target.closest('[data-pl9-select-worksheet]');
      if (selWs) {
        var wsId = selWs.getAttribute('data-pl9-select-worksheet');
        setModalOpen('f5-selector', false);
        setStatus('Loaded worksheet: ' + wsId);
        if (typeof h.onSelectWorksheet === 'function') h.onSelectWorksheet(wsId);
        return;
      }

      /* Component Picker selection */
      var pickComp = target.closest('[data-pl9-pick-component]');
      if (pickComp) {
        var compId = pickComp.getAttribute('data-pl9-pick-component');
        var pickerModal = container.querySelector('[data-pl9-modal="component-picker"]');
        var targetPanelId = pickerModal ? pickerModal.getAttribute('data-pl9-target-panel') : '';
        setModalOpen('component-picker', false);
        if (typeof h.onPickComponent === 'function') h.onPickComponent(compId, targetPanelId);
        return;
      }

      /* Panel header quick buttons */
      var panelBtn = target.closest('[data-pl9-panel-action]');
      if (panelBtn) {
        var pAct = panelBtn.getAttribute('data-pl9-panel-action');
        var pId = panelBtn.getAttribute('data-pl9-panel-id');
        if (pAct === 'pick_component') setModalOpen('component-picker', true, pId);
        else if (pAct === 'print_panel') dispatchAction('print:selected_panel', { panelId: pId });
        if (typeof h.onPanelAction === 'function') h.onPanelAction(pAct, pId);
        return;
      }

      /* Right-click context menu action */
      var ctxItem = target.closest('[data-pl9-ctx-action]');
      if (ctxItem) {
        var cAct = ctxItem.getAttribute('data-pl9-ctx-action');
        var panelRef = activeContextPanelId;
        closeContextMenu();
        if (cAct === 'pick_component') setModalOpen('component-picker', true, panelRef);
        else if (cAct === 'copy_table_html') dispatchAction('print:copy_table_html', { panelId: panelRef });
        else if (cAct === 'copy_chart_svg') dispatchAction('print:copy_chart_svg', { panelId: panelRef });
        else if (cAct === 'print_panel') dispatchAction('print:selected_panel', { panelId: panelRef });
        if (typeof h.onContextMenuAction === 'function') h.onContextMenuAction(cAct, panelRef);
        return;
      }

      closeAllMenus();
      closeContextMenu();
    }

    function onMouseOver(ev) {
      if (!activeMenuId) return;
      var trig = ev.target && ev.target.closest ? ev.target.closest('[data-pl9-menu-trigger]') : null;
      if (trig) {
        var hoverId = trig.getAttribute('data-pl9-menu-trigger');
        if (hoverId && hoverId !== activeMenuId) openMenu(hoverId);
      }
    }

    function onInput(ev) {
      var target = ev.target;
      if (target && target.matches && target.matches('[data-pl9-f5-search]')) {
        var activeTab = container.querySelector('[data-pl9-f5-cat].is-active');
        var cat = activeTab ? activeTab.getAttribute('data-pl9-f5-cat') : 'all';
        filterF5List(cat, target.value);
      }
    }

    function onFocusOut(ev) {
      if (ev.target && ev.target.matches && ev.target.matches('[data-pl9-inline-title]')) {
        commitInlineTitleEdit(false);
      }
    }

    function onContextMenu(ev) {
      var panel = ev.target && ev.target.closest ? ev.target.closest('[data-pl9-panel-id]') : null;
      if (!panel) return;
      ev.preventDefault();
      closeAllMenus();
      activeContextPanelId = panel.getAttribute('data-pl9-panel-id');
      var ctxMenu = container.querySelector('[data-pl9-context-menu]');
      if (ctxMenu) {
        ctxMenu.style.left = Math.max(8, ev.clientX || 0) + 'px';
        ctxMenu.style.top = Math.max(8, ev.clientY || 0) + 'px';
        ctxMenu.hidden = false;
      }
    }

    function onKeyDown(ev) {
      if (ev.target && ev.target.matches && ev.target.matches('[data-pl9-inline-title]')) {
        if (ev.key === 'Enter') { ev.preventDefault(); commitInlineTitleEdit(false); }
        else if (ev.key === 'Escape') { ev.preventDefault(); commitInlineTitleEdit(true); }
        return;
      }
      if (ev.key === 'F5') {
        ev.preventDefault();
        setModalOpen('f5-selector', true);
        return;
      }
      if (ev.key === 'F4') {
        ev.preventDefault();
        setModalOpen('component-picker', true);
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && String(ev.key || '').toLowerCase() === 'p') {
        ev.preventDefault();
        dispatchAction('print:worksheet', { source: 'keyboard' });
        return;
      }
      if (ev.key === 'Escape') {
        closeAllMenus();
        closeContextMenu();
        setModalOpen('f5-selector', false);
        setModalOpen('component-picker', false);
      }
    }

    /* Drag & Drop hooks for panel reordering */
    function onDragStart(ev) {
      var panel = ev.target && ev.target.closest ? ev.target.closest('[data-pl9-panel-id]') : null;
      if (!panel) return;
      draggedPanelId = panel.getAttribute('data-pl9-panel-id');
      panel.classList.add('is-dragging');
      if (ev.dataTransfer) {
        ev.dataTransfer.effectAllowed = 'move';
        ev.dataTransfer.setData('text/plain', draggedPanelId);
      }
    }

    function onDragOver(ev) {
      var panel = ev.target && ev.target.closest ? ev.target.closest('[data-pl9-panel-id]') : null;
      if (!panel || !draggedPanelId) return;
      ev.preventDefault();
      panel.classList.add('is-drag-over');
    }

    function onDragLeave(ev) {
      var panel = ev.target && ev.target.closest ? ev.target.closest('[data-pl9-panel-id]') : null;
      if (panel) panel.classList.remove('is-drag-over');
    }

    function onDrop(ev) {
      var panel = ev.target && ev.target.closest ? ev.target.closest('[data-pl9-panel-id]') : null;
      if (!panel || !draggedPanelId) return;
      ev.preventDefault();
      panel.classList.remove('is-drag-over');
      var targetId = panel.getAttribute('data-pl9-panel-id');
      if (targetId && targetId !== draggedPanelId) {
        if (typeof h.onPanelReorder === 'function') h.onPanelReorder(draggedPanelId, targetId);
        if (typeof h.onPanelDrop === 'function') h.onPanelDrop(draggedPanelId, targetId);
      }
    }

    function onDragEnd() {
      var els = container.querySelectorAll('.is-dragging, .is-drag-over');
      for (var i = 0; i < els.length; i++) {
        els[i].classList.remove('is-dragging');
        els[i].classList.remove('is-drag-over');
      }
      draggedPanelId = null;
    }

    /* Resize handle hook */
    function onMouseDown(ev) {
      var handle = ev.target && ev.target.closest ? ev.target.closest('[data-pl9-resize-handle]') : null;
      if (!handle) return;
      ev.preventDefault();
      var panel = handle.closest('[data-pl9-panel-id]');
      if (!panel) return;
      var rect = panel.getBoundingClientRect ? panel.getBoundingClientRect() : { width: 320, height: 240 };
      resizeState = {
        panel: panel,
        panelId: panel.getAttribute('data-pl9-panel-id'),
        startX: ev.clientX || 0,
        startY: ev.clientY || 0,
        startW: rect.width,
        startH: rect.height
      };
    }

    function onMouseMove(ev) {
      if (!resizeState) return;
      var dx = (ev.clientX || 0) - resizeState.startX;
      var dy = (ev.clientY || 0) - resizeState.startY;
      var w = Math.max(180, Math.round(resizeState.startW + dx));
      var hgt = Math.max(140, Math.round(resizeState.startH + dy));
      resizeState.panel.style.minHeight = hgt + 'px';
      if (typeof h.onPanelResize === 'function') {
        h.onPanelResize(resizeState.panelId, { width: w, height: hgt, dx: dx, dy: dy, phase: 'move' });
      }
    }

    function onMouseUp(ev) {
      if (!resizeState) return;
      var dx = (ev.clientX || 0) - resizeState.startX;
      var dy = (ev.clientY || 0) - resizeState.startY;
      var w = Math.max(180, Math.round(resizeState.startW + dx));
      var hgt = Math.max(140, Math.round(resizeState.startH + dy));
      if (typeof h.onPanelResize === 'function') {
        h.onPanelResize(resizeState.panelId, { width: w, height: hgt, dx: dx, dy: dy, phase: 'end' });
      }
      resizeState = null;
    }

    container.addEventListener('click', onClick);
    container.addEventListener('mouseover', onMouseOver);
    container.addEventListener('input', onInput);
    container.addEventListener('focusout', onFocusOut);
    container.addEventListener('contextmenu', onContextMenu);
    container.addEventListener('dragstart', onDragStart);
    container.addEventListener('dragover', onDragOver);
    container.addEventListener('dragleave', onDragLeave);
    container.addEventListener('drop', onDrop);
    container.addEventListener('dragend', onDragEnd);
    container.addEventListener('mousedown', onMouseDown);
    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('keydown', onKeyDown);
      doc.addEventListener('mousemove', onMouseMove);
      doc.addEventListener('mouseup', onMouseUp);
    }

    return {
      openF5Modal: function () { setModalOpen('f5-selector', true); },
      openComponentPicker: function (panelId) { setModalOpen('component-picker', true, panelId); },
      closeAllModals: function () {
        setModalOpen('f5-selector', false);
        setModalOpen('component-picker', false);
        closeAllMenus();
        closeContextMenu();
      },
      unbind: function () {
        container.removeEventListener('click', onClick);
        container.removeEventListener('mouseover', onMouseOver);
        container.removeEventListener('input', onInput);
        container.removeEventListener('focusout', onFocusOut);
        container.removeEventListener('contextmenu', onContextMenu);
        container.removeEventListener('dragstart', onDragStart);
        container.removeEventListener('dragover', onDragOver);
        container.removeEventListener('dragleave', onDragLeave);
        container.removeEventListener('drop', onDrop);
        container.removeEventListener('dragend', onDragEnd);
        container.removeEventListener('mousedown', onMouseDown);
        if (doc && typeof doc.removeEventListener === 'function') {
          doc.removeEventListener('keydown', onKeyDown);
          doc.removeEventListener('mousemove', onMouseMove);
          doc.removeEventListener('mouseup', onMouseUp);
        }
      }
    };
  }

  /* =========================================================================
   * 8. SELF-CONTAINED CLASSIC WORKSTATION STYLESHEET HELPER
   * ========================================================================= */

  var PL9_SHELL_STYLES = [
    '.pl9-dual-mode-bar{display:flex;align-items:center;justify-content:space-between;background:#2C1810;color:#FDF5E6;padding:6px 14px;border-bottom:2px solid #C89B3C;font-family:"Segoe UI",system-ui,sans-serif;font-size:12px;}',
    '.pl9-dual-brand{display:flex;align-items:center;gap:8px;font-weight:700;letter-spacing:.3px;}',
    '.pl9-brand-emblem{color:#F5C249;font-size:15px;}',
    '.pl9-mode-segmented{display:inline-flex;align-items:center;gap:4px;background:#1A0E0A;padding:3px 6px;border-radius:6px;border:1px solid #C89B3C;}',
    '.pl9-mode-btn{background:transparent;color:#E5D5B8;border:none;padding:4px 12px;border-radius:4px;font-weight:700;font-size:11.5px;cursor:pointer;letter-spacing:.5px;}',
    '.pl9-mode-btn.is-active{background:#C89B3C;color:#1A0E0A;}',
    '.pl9-mode-divider{color:#6E5536;}',
    '.pl9-mode-pill{background:#46281A;color:#F6DDA4;padding:3px 9px;border-radius:10px;font-size:11px;}',
    '.pl9-shell-root{display:flex;flex-direction:column;min-height:100vh;background:#ECE9D8;color:#1A1A1A;font-family:"Segoe UI",Tahoma,sans-serif;font-size:12px;}',
    '.pl9-menubar{display:flex;flex-wrap:wrap;background:#F4F1E4;border-bottom:1px solid #ACA899;padding:0 6px;position:relative;z-index:40;}',
    '.pl9-menu-root{position:relative;}',
    '.pl9-menu-trigger{background:transparent;border:1px solid transparent;padding:4px 9px;font-size:12px;cursor:pointer;color:#111;}',
    '.pl9-menu-trigger:hover,.pl9-menu-trigger[aria-expanded="true"]{background:#316AC5;color:#fff;}',
    '.pl9-menu-dropdown{position:absolute;top:100%;left:0;min-width:240px;background:#FFFFFF;border:1px solid #7F7F7F;box-shadow:2px 3px 8px rgba(0,0,0,.22);padding:3px 0;z-index:60;}',
    '.pl9-menu-item{display:flex;justify-content:space-between;align-items:center;width:100%;background:transparent;border:none;padding:5px 12px;text-align:left;font-size:12px;cursor:pointer;color:#111;}',
    '.pl9-menu-item:hover:not(.is-disabled){background:#316AC5;color:#fff;}',
    '.pl9-menu-item.is-disabled{color:#888;cursor:default;}',
    '.pl9-menu-shortcut{font-size:11px;opacity:.75;margin-left:16px;}',
    '.pl9-menu-sep{height:1px;background:#D6D2C2;margin:3px 6px;}',
    '.pl9-menu-group-label{padding:3px 12px;font-size:10.5px;font-weight:700;color:#7A1E1E;text-transform:uppercase;}',
    '.pl9-toolbar{display:flex;flex-wrap:wrap;gap:3px;padding:4px 8px;background:linear-gradient(#FAF8F0,#E8E4D3);border-bottom:1px solid #ACA899;}',
    '.pl9-tb-btn{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;background:#FBF9F3;border:1px solid #B8B29F;border-radius:3px;cursor:pointer;font-size:11.5px;color:#1F1F1F;}',
    '.pl9-tb-btn:hover,.pl9-tb-btn.is-active{background:#FFF3CD;border-color:#9C6B16;}',
    '.pl9-tb-exit{margin-left:auto;border-color:#991B1B;color:#7A1E1E;font-weight:600;}',
    '.pl9-native-strip{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:6px 12px;background:#FFFDF6;border-bottom:1px solid #C8BFA8;}',
    '.pl9-native-fields{display:flex;align-items:center;flex-wrap:wrap;gap:6px;}',
    '.pl9-nf-sep{color:#A89B82;}',
    '.pl9-ws-title-display{font-weight:700;color:#7A1E1E;cursor:pointer;border-bottom:1px dashed #7A1E1E;}',
    '.pl9-ws-title-input{font-size:12px;padding:2px 6px;border:1px solid #316AC5;}',
    '.pl9-ws-title-edit-btn{background:transparent;border:none;cursor:pointer;color:#7A1E1E;padding:0 3px;}',
    '.pl9-strip-badge{background:#F3EAD8;color:#5C3A16;border:1px solid #D5C4A1;padding:2px 7px;border-radius:3px;font-size:11px;margin-left:4px;}',
    '.pl9-worksheet-stage{flex:1;padding:8px;overflow:auto;}',
    '.pl9-worksheet-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:8px;}',
    '.pl9-panel{position:relative;background:#FFFFFF;border:1px solid #ACA899;box-shadow:0 1px 2px rgba(0,0,0,.06);display:flex;flex-direction:column;}',
    '.pl9-panel.is-drag-over{outline:2px dashed #316AC5;}',
    '.pl9-panel-header{display:flex;justify-content:space-between;align-items:center;padding:4px 8px;background:linear-gradient(#8C2323,#6E1919);color:#FFF8EB;font-weight:600;cursor:move;}',
    '.pl9-panel-btn{background:transparent;border:none;color:#FFF8EB;cursor:pointer;padding:1px 4px;}',
    '.pl9-panel-body{padding:8px;overflow:auto;flex:1;}',
    '.pl9-data-table{width:100%;border-collapse:collapse;font-size:11.5px;}',
    '.pl9-data-table th,.pl9-data-table td{border:1px solid #D6CFC0;padding:3px 6px;text-align:left;}',
    '.pl9-data-table th{background:#F7F2E4;color:#5C1A1A;}',
    '.pl9-resize-handle{position:absolute;right:0;bottom:0;width:12px;height:12px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 50%,#B8B29F 50%);}',
    '.pl9-modal-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:100;}',
    '.pl9-modal-backdrop[hidden]{display:none;}',
    '.pl9-modal-dialog{background:#FAF8F0;border:2px solid #7A1E1E;width:min(680px,92vw);max-height:84vh;display:flex;flex-direction:column;box-shadow:0 12px 32px rgba(0,0,0,.35);}',
    '.pl9-modal-lg{width:min(860px,94vw);}',
    '.pl9-modal-header{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;background:#7A1E1E;color:#FFF8EB;}',
    '.pl9-modal-header h2{margin:0;font-size:14px;}',
    '.pl9-modal-close{background:transparent;border:none;color:#FFF8EB;font-size:15px;cursor:pointer;}',
    '.pl9-f5-search-row{padding:8px 12px;border-bottom:1px solid #D6CFC0;}',
    '.pl9-f5-search{width:100%;padding:6px 8px;border:1px solid #ACA899;font-size:12px;}',
    '.pl9-f5-body{display:grid;grid-template-columns:210px 1fr;min-height:320px;overflow:hidden;}',
    '.pl9-f5-categories{display:flex;flex-direction:column;border-right:1px solid #D6CFC0;background:#F2EDE0;padding:6px;gap:3px;overflow:auto;}',
    '.pl9-f5-cat-btn{text-align:left;padding:6px 8px;border:1px solid transparent;background:transparent;cursor:pointer;font-size:11.5px;border-radius:3px;}',
    '.pl9-f5-cat-btn.is-active{background:#7A1E1E;color:#fff;}',
    '.pl9-f5-grid{padding:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;overflow:auto;align-content:start;}',
    '.pl9-f5-card{display:flex;align-items:center;background:#fff;border:1px solid #C8BFA8;border-radius:3px;}',
    '.pl9-f5-card.is-current{border-color:#7A1E1E;background:#FFF9EC;}',
    '.pl9-f5-select-btn{flex:1;text-align:left;background:transparent;border:none;padding:7px 8px;cursor:pointer;display:flex;flex-direction:column;gap:2px;}',
    '.pl9-f5-card-title{font-weight:600;font-size:11.5px;color:#111;}',
    '.pl9-f5-card-cat{font-size:10px;color:#666;text-transform:uppercase;}',
    '.pl9-f5-fav-btn{background:transparent;border:none;padding:6px 8px;cursor:pointer;font-size:14px;color:#B45309;}',
    '.pl9-picker-columns{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:12px;overflow:auto;}',
    '.pl9-picker-col h3{margin:0 0 6px;font-size:12.5px;color:#7A1E1E;border-bottom:1px solid #D6CFC0;padding-bottom:3px;}',
    '.pl9-picker-list{display:flex;flex-direction:column;gap:4px;}',
    '.pl9-picker-item{text-align:left;padding:6px 8px;background:#fff;border:1px solid #C8BFA8;cursor:pointer;font-size:12px;}',
    '.pl9-picker-item:hover{background:#FFF3CD;border-color:#7A1E1E;}',
    '.pl9-context-menu{position:fixed;min-width:210px;background:#fff;border:1px solid #7F7F7F;box-shadow:2px 4px 12px rgba(0,0,0,.25);padding:4px 0;z-index:120;}',
    '.pl9-ctx-item{display:block;width:100%;text-align:left;background:transparent;border:none;padding:6px 12px;font-size:12px;cursor:pointer;}',
    '.pl9-ctx-item:hover{background:#316AC5;color:#fff;}',
    '.pl9-statusbar{display:flex;justify-content:space-between;align-items:center;padding:4px 10px;background:#E5E0CE;border-top:1px solid #ACA899;font-size:11px;color:#333;}'
  ].join('\n');

  function injectPl9ShellStyles(doc) {
    var targetDoc = doc || (typeof document !== 'undefined' ? document : null);
    if (!targetDoc || !targetDoc.head) return false;
    if (targetDoc.getElementById('pl9-shell-ui-styles')) return true;
    var styleEl = targetDoc.createElement('style');
    styleEl.id = 'pl9-shell-ui-styles';
    styleEl.textContent = PL9_SHELL_STYLES;
    targetDoc.head.appendChild(styleEl);
    return true;
  }

  return {
    WORKSHEET_CATEGORIES: WORKSHEET_CATEGORIES,
    CLASSIC_MENU_BAR: CLASSIC_MENU_BAR,
    CLASSIC_TOOLBAR: CLASSIC_TOOLBAR,
    DEFAULT_WORKSHEETS: DEFAULT_WORKSHEETS,
    DEFAULT_COMPONENTS: DEFAULT_COMPONENTS,
    PL9_SHELL_STYLES: PL9_SHELL_STYLES,
    renderDualModeToggle: renderDualModeToggle,
    renderClassicMenuBar: renderClassicMenuBar,
    renderClassicToolbar: renderClassicToolbar,
    renderPl9WorkspaceShell: renderPl9WorkspaceShell,
    buildPl9PrintHtml: buildPl9PrintHtml,
    extractFormattedTableHtml: extractFormattedTableHtml,
    extractChartSvg: extractChartSvg,
    bindPl9ShellEvents: bindPl9ShellEvents,
    injectPl9ShellStyles: injectPl9ShellStyles
  };
});
