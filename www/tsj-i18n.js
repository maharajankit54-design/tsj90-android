'use strict';
/**
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Full Bilingual Hindi (hi) / English (en) Translation System
 *
 * Production-ready Browser + Node UMD module.
 * Exposes `window.TsjI18n` in browsers and `module.exports` in CommonJS/Node.
 */
(function initTsjI18n(root, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = factory(typeof globalThis !== 'undefined' ? globalThis : root);
  } else {
    var api = factory(root || (typeof window !== 'undefined' ? window : globalThis));
    if (typeof window !== 'undefined') window.TsjI18n = api;
    if (root && root !== window) root.TsjI18n = api;
  }
})(typeof self !== 'undefined' ? self : this, function createTsjI18n(global) {

  var STORAGE_KEY = 'tsj.ui.lang.v1';
  var DEFAULT_LANG = 'hi';
  var SUPPORTED_LANGS = ['hi', 'en'];

  /* =========================================================================
   * 1. COMPLETE BILINGUAL DICTIONARY (en / hi) — 100% KEY PARITY
   * ========================================================================= */

  var DICT = {
    en: {
      /* --- Branding & Mode Toggle --- */
      appFullName: 'TEKRI SARKAR JYOTISH — TSJ 9.0',
      appShortName: 'TSJ 9.0',
      appSubtitle: 'Vedic Astrology Workstation',
      brandShreeji: 'Shreeji Jyotish Kendra',
      modeShreeji: 'Shreeji Mode',
      modeTsj: 'TSJ 9.0 Mode',
      modeSwitchTooltip: 'Switch between Shreeji Mode and TSJ 9.0 Mode',
      aboutTitle: 'About TEKRI SARKAR JYOTISH — TSJ 9.0',
      versionLabel: 'Version 9.0',
      offlineReady: 'Offline Ready',
      personalEdition: 'Personal Edition',
      langToggleLabel: 'हि / EN',
      langHindi: 'Hindi',
      langEnglish: 'English',
      switchToEnglish: 'Switch interface to English',
      switchToHindi: 'Switch interface to Hindi',

      /* --- 10 Main Menus --- */
      'menu.file': 'File',
      'menu.edit': 'Edit',
      'menu.charts': 'Charts',
      'menu.reports': 'Reports',
      'menu.classical': 'Classical References',
      'menu.options': 'Options',
      'menu.tools': 'Tools',
      'menu.print': 'Print',
      'menu.worksheets': 'Worksheets',
      'menu.help': 'Help',

      /* --- File Submenus --- */
      'menu.file.new': 'New Chart',
      'menu.file.open': 'Open Chart...',
      'menu.file.manager': 'File Manager',
      'menu.file.quickChart': 'Quick Chart',
      'menu.file.save': 'Save',
      'menu.file.saveAs': 'Save As...',
      'menu.file.print': 'Print...',
      'menu.file.printScreen': 'Print Screen',
      'menu.file.printReports': 'Print Reports...',
      'menu.file.panchang': 'Panchang',
      'menu.file.recent': 'Recent Charts',
      'menu.file.exit': 'Exit TSJ 9.0 Mode',

      /* --- Edit Submenus --- */
      'menu.edit.undo': 'Undo',
      'menu.edit.redo': 'Redo',
      'menu.edit.birthData': 'Birth Data...',
      'menu.edit.events': 'Life Events...',
      'menu.edit.notes': 'Chart Notes...',
      'menu.edit.copy': 'Copy',
      'menu.edit.copyWorksheet': 'Copy Worksheet',
      'menu.edit.copyCell': 'Copy Cell',
      'menu.edit.paste': 'Paste',

      /* --- Charts Submenus --- */
      'menu.charts.d1': 'D1 — Rashi (Lagna)',
      'menu.charts.d9': 'D9 — Navamsha',
      'menu.charts.vargas': 'Vargas (D2–D60 Shodashvarga)',
      'menu.charts.d150': 'D150 — Nadiamsha',
      'menu.charts.alternateLagnas': 'Alternate Lagnas (Bhava / Chandra / Arudha)',
      'menu.charts.composite': 'Composite Chart',
      'menu.charts.twoPerson': 'Two-Person / Synastry',
      'menu.charts.prashna': 'Prashna (Horary)',
      'menu.charts.kpPrashna': 'KP Prashna (1–249)',
      'menu.charts.tithiPravesha': 'Tithi & Dasha Pravesha',

      /* --- Reports Submenus --- */
      'menu.reports.standard': 'Standard Horoscope Report',
      'menu.reports.parashari': 'Parashari Faladesh Report',
      'menu.reports.dashaTransit': 'Dasha & Transit Forecast',
      'menu.reports.varshaphala': 'Varshaphala (Annual) Report',
      'menu.reports.compatibility': 'Compatibility & Ashtakoota',
      'menu.reports.kp': 'KP & Sub-Lord Analysis',
      'menu.reports.lalKitab': 'Lal Kitab Varshaphal Report',
      'menu.reports.remedies': 'Remedial Measures (Upaya)',
      'menu.reports.customBuilder': 'Custom Report Builder...',

      /* --- Classical References Submenus --- */
      'menu.classical.bphs': 'Brihat Parashara Hora Shastra (BPHS)',
      'menu.classical.phaladeepika': 'Phaladeepika (Mantreshwara)',
      'menu.classical.jaimini': 'Jaimini Sutras',
      'menu.classical.saravali': 'Saravali & Classical Texts',
      'menu.classical.yogas': 'Yoga & Dosha Encyclopedia',
      'menu.classical.gurujiSutras': 'Guruji Lessons & Sutras',
      'menu.classical.shabdKosh': 'Shabd Kosh (Vedic Glossary)',

      /* --- Options Submenus --- */
      'menu.options.ayanamsha': 'Ayanamsha (Lahiri / KP / Raman)...',
      'menu.options.chartStyle': 'Chart Style',
      'menu.options.north': 'North Indian Style',
      'menu.options.south': 'South Indian Style',
      'menu.options.western': 'Western Wheel Style',
      'menu.options.east': 'East Indian Style',
      'menu.options.pastel': 'Pastel Color Theme',
      'menu.options.borders': 'Chart Borders & Gridlines',
      'menu.options.houseSystem': 'House System (Whole / Sripati / KP)',
      'menu.options.nodeType': 'Node Type (True / Mean)',
      'menu.options.dashaYear': 'Dasha Year (365.25 / 360 Savana)',
      'menu.options.language': 'Language (Hindi / English)',
      'menu.options.calcVerification': 'Calculation Verification',
      'menu.options.appearance': 'Fonts & Classic Theme...',

      /* --- Tools Submenus --- */
      'menu.tools.transits': 'Transit Search & Gochar Wheels',
      'menu.tools.muhurta': 'Muhurta & Electional Finder',
      'menu.tools.panchangEphemeris': 'Panchang & Ephemeris Table',
      'menu.tools.btr': 'Birth Time Rectification (BTR)',
      'menu.tools.ashtakavarga': 'Ashtakavarga & Kakshya Explorer',
      'menu.tools.shadbala': 'Shadbala & Bhavabala Breakdown',
      'menu.tools.research': 'Sutra & Casebook Research',
      'menu.tools.componentPicker': 'Charts & Tables Selection...',

      /* --- Print Submenus --- */
      'menu.print.worksheet': 'Print Entire Worksheet',
      'menu.print.selectedPanel': 'Print Selected Panel',
      'menu.print.preview': 'Print Preview...',
      'menu.print.presetPocket': 'Preset: Pocket Horoscope',
      'menu.print.presetBook': 'Preset: Book Size (A4)',
      'menu.print.modeColor': 'Color Mode',
      'menu.print.modeBw': 'Black & White Mode',
      'menu.print.exportPdf': 'Export Worksheet to PDF...',
      'menu.print.copyTableHtml': 'Copy Formatted Table HTML',
      'menu.print.copyChartSvg': 'Copy Chart SVG',

      /* --- Worksheets Submenus --- */
      'menu.worksheets.f5': 'Worksheet Selector (F5)...',
      'menu.worksheets.home': 'Home Worksheet',
      'menu.worksheets.favorites': 'Favorite Worksheets',
      'menu.worksheets.reset': 'Reset Worksheet Layout',

      /* --- Help Submenus --- */
      'menu.help.tutorial': 'TSJ 9.0 Tutorial',
      'menu.help.chartTutor': 'Interactive Chart Tutor',
      'menu.help.shortcuts': 'Keyboard Shortcuts',
      'menu.help.standards': 'Calculation Standards',
      'menu.help.about': 'About TSJ 9.0',

      /* --- 12 Toolbar Labels & Tooltips (Clean KP label — no duplicate "KP KP") --- */
      'toolbar.worksheetSelector': 'Worksheet Selector',
      'toolbar.worksheetSelector.tooltip': 'Open F5 Worksheet Selector',
      'toolbar.birthData': 'Birth Data',
      'toolbar.birthData.tooltip': 'Edit Native Birth Data (F2)',
      'toolbar.prashna': 'Prashna',
      'toolbar.prashna.tooltip': 'Open Prashna (Horary) Chart (F6)',
      'toolbar.compatibility': 'Compatibility',
      'toolbar.compatibility.tooltip': 'Two-Person Compatibility & Ashtakoota',
      'toolbar.transits': 'Transits',
      'toolbar.transits.tooltip': 'Gochar & Transit Wheels (F8)',
      'toolbar.kp': 'KP System',
      'toolbar.kp.tooltip': 'KP System — Horary & Sub-Lord Analysis (F7)',
      'toolbar.notes': 'Notes',
      'toolbar.notes.tooltip': 'Open Consultation & Chart Notes',
      'toolbar.favorites': 'Favorites',
      'toolbar.favorites.tooltip': 'Open Favorite Worksheets (Alt+F)',
      'toolbar.refresh': 'Refresh',
      'toolbar.refresh.tooltip': 'Recalculate & Refresh Active Worksheet (Ctrl+R)',
      'toolbar.swapChart': 'Swap Chart',
      'toolbar.swapChart.tooltip': 'Swap Primary and Secondary Chart',
      'toolbar.print': 'Print',
      'toolbar.print.tooltip': 'Print Worksheet or Export to PDF (Ctrl+P)',
      'toolbar.exitTsjMode': 'Exit TSJ Mode',
      'toolbar.exitTsjMode.tooltip': 'Return to Shreeji Mode (Alt+X)',

      /* --- 7 Worksheet Categories --- */
      'ws.cat.basic': 'Basic & Natal',
      'ws.cat.vargas': 'Vargas & Divisional',
      'ws.cat.dashas': 'Dashas & Timing',
      'ws.cat.strength': 'Strength & Ashtakavarga',
      'ws.cat.transits': 'Transits & Varshaphala',
      'ws.cat.kpPrashna': 'KP, Prashna & Muhurta',
      'ws.cat.special': 'Compatibility, Jaimini & Misc',

      /* --- Default 6 Pane Titles & Worksheet Strip --- */
      'pane.birthChart': 'Birth Chart',
      'pane.navamshaChart': 'Navamsha Chart',
      'pane.vimshottariDasha': 'Vimshottari Dasha',
      'pane.planetaryDegrees': 'Planetary Degrees',
      'pane.planetaryStatusStrength': 'Planetary Status & Strength',
      'pane.shadbalaBarChart': 'Shadbala Bar Chart',
      'ws.label': 'Worksheet',
      'ws.unnamedNative': 'Unnamed Native',
      'ws.activeChain': 'Active Vimshottari Chain',
      'ws.syncTransit': 'Transit',

      /* --- 33 Chart Editing Controls --- */
      editChart: 'Edit Chart',
      editTitle: 'Edit Title',
      renameChart: 'Rename Chart',
      chartType: 'Chart Type',
      chartStyle: 'Chart Style',
      layout: 'Layout',
      color: 'Color',
      background: 'Background',
      border: 'Border',
      font: 'Font',
      fontSize: 'Font Size',
      showLabels: 'Show Labels',
      showSymbols: 'Show Symbols',
      showDegrees: 'Show Degrees',
      showNakshatra: 'Show Nakshatra',
      showPada: 'Show Pada',
      showAspects: 'Show Aspects',
      showHouseNumbers: 'Show House Numbers',
      showRashiNames: 'Show Rashi Names',
      showRetrograde: 'Show Retrograde (R)',
      showCombustion: 'Show Combustion (C)',
      zoomIn: 'Zoom In',
      zoomOut: 'Zoom Out',
      fitToPane: 'Fit to Pane',
      fullScreen: 'Full Screen',
      resetAppearance: 'Reset Appearance',
      saveCustomStyle: 'Save Custom Style',
      duplicateChart: 'Duplicate Chart',
      removeChart: 'Remove Chart',
      replaceChart: 'Replace Chart',
      manualOverride: 'Manual Override',
      restoreOriginalCalc: 'Restore Original Calculation',
      changeHistory: 'Change History',

      /* --- Save / Autosave Statuses --- */
      'status.saved': 'Saved',
      'status.saving': 'Saving...',
      'status.unsaved': 'Unsaved changes',
      'status.failed': 'Save failed',
      'status.autosavedAt': 'Autosaved at {time}',
      'status.ready': 'Ready',
      'status.calculating': 'Calculating...',
      'status.recalculated': 'Chart recalculated',

      /* --- Validation, Error & Confirmation Messages --- */
      'msg.requiredField': 'This field is required.',
      'msg.invalidDate': 'Please enter a valid date.',
      'msg.invalidTime': 'Please enter a valid birth time.',
      'msg.invalidCoordinates': 'Please enter valid latitude and longitude.',
      'msg.invalidName': 'Please enter a valid native name.',
      'msg.saveSuccess': 'Chart saved successfully.',
      'msg.saveError': 'Could not save chart. Please try again.',
      'msg.loadError': 'Could not load the selected chart.',
      'msg.confirmResetLayout': 'Reset the worksheet layout to default?',
      'msg.confirmRemoveChart': 'Remove this chart from the active worksheet?',
      'msg.confirmRestoreCalc': 'Restore original astronomical calculations and clear manual overrides?',
      'msg.confirmDeleteNote': 'Delete this consultation note?',
      'msg.confirmDiscardChanges': 'You have unsaved changes. Discard them?',
      'msg.copiedToClipboard': 'Copied to clipboard.',
      'msg.exportSuccess': 'Export completed successfully.',
      'msg.exportError': 'Export failed. Please check file permissions.',
      'msg.noChangesToUndo': 'Nothing to undo.',
      'msg.noChangesToRedo': 'Nothing to redo.',
      'msg.overrideApplied': 'Manual override applied.',
      'msg.calcRestored': 'Original calculation restored.',

      /* --- Empty States --- */
      'empty.noCharts': 'No charts added to this worksheet yet.',
      'empty.noRecentCharts': 'No recent charts found.',
      'empty.noFavorites': 'No favorite worksheets saved yet.',
      'empty.noNotes': 'No consultation notes recorded yet.',
      'empty.noEvents': 'No life events added yet.',
      'empty.noResults': 'No matching results found.',
      'empty.noYogas': 'No classical yogas detected for the current filter.',
      'empty.noHistory': 'No edit history recorded yet.',
      'empty.selectNative': 'Select or create a native record to begin.',

      /* --- Search Placeholders --- */
      'search.worksheets': 'Search worksheets...',
      'search.charts': 'Search charts & tables...',
      'search.natives': 'Search saved natives...',
      'search.yogas': 'Search yogas & doshas...',
      'search.sutras': 'Search classical sutras...',
      'search.glossary': 'Search Vedic astrology glossary...',
      'search.city': 'Search birth city or coordinates...',
      'search.general': 'Search...',

      /* --- Explorers (Graha / Bhava / Rashi / Nakshatra / Dasha) --- */
      'explorer.title': 'Vedic Explorers',
      'explorer.graha': 'Graha Explorer',
      'explorer.bhava': 'Bhava Explorer',
      'explorer.rashi': 'Rashi Explorer',
      'explorer.nakshatra': 'Nakshatra Explorer',
      'explorer.dasha': 'Dasha Explorer',
      'explorer.grahaSummary': 'Planetary positions, dignity, strength & aspects',
      'explorer.bhavaSummary': 'House cusps, lords, occupants & significations',
      'explorer.rashiSummary': 'Zodiac signs, elements, modalities & rulers',
      'explorer.nakshatraSummary': 'Lunar mansions, padas, deities & lords',
      'explorer.dashaSummary': 'Mahadasha, Antardasha & Pratyantardasha timeline',
      'explorer.lord': 'Lord',
      'explorer.degree': 'Degree',
      'explorer.pada': 'Pada',
      'explorer.dignity': 'Dignity',
      'explorer.avastha': 'Avastha',
      'explorer.karaka': 'Karaka',
      'explorer.aspect': 'Aspect',
      'explorer.mahadasha': 'Mahadasha',
      'explorer.antardasha': 'Antardasha',
      'explorer.pratyantardasha': 'Pratyantardasha',
      'explorer.sookshmadasha': 'Sookshmadasha',
      'explorer.startDate': 'Start Date',
      'explorer.endDate': 'End Date',
      'explorer.age': 'Age',

      /* --- Print & PDF Labels --- */
      'print.title': 'Print & PDF Export',
      'print.pageSetup': 'Page Setup',
      'print.paperSize': 'Paper Size',
      'print.orientation': 'Orientation',
      'print.portrait': 'Portrait',
      'print.landscape': 'Landscape',
      'print.margins': 'Margins',
      'print.colorMode': 'Full Color',
      'print.bwMode': 'Black & White',
      'print.includeHeader': 'Include Astrologer Header',
      'print.includeFooter': 'Include Page Footer',
      'print.includeNotes': 'Include Consultation Notes',
      'print.exportPdf': 'Export PDF',
      'print.generatingPdf': 'Generating PDF...',
      'print.printNow': 'Print Now',
      'print.previewTitle': 'Print Preview',
      'print.pocketPreset': 'Pocket Horoscope',
      'print.bookPreset': 'Book Size (A4)',
      'print.a4Size': 'A4 (210 × 297 mm)',
      'print.letterSize': 'Letter (8.5 × 11 in)',

      /* --- Common Actions --- */
      'action.apply': 'Apply',
      'action.cancel': 'Cancel',
      'action.close': 'Close',
      'action.confirm': 'Confirm',
      'action.save': 'Save',
      'action.reset': 'Reset',
      'action.delete': 'Delete',
      'action.edit': 'Edit',
      'action.add': 'Add',
      'action.search': 'Search',
      'action.clear': 'Clear',
      'action.back': 'Back',
      'action.next': 'Next',
      'action.done': 'Done'
    },

    hi: {
      /* --- ब्रांडिंग एवं मोड टॉगल --- */
      appFullName: 'टेकरी सरकार ज्योतिष — TSJ 9.0',
      appShortName: 'TSJ 9.0',
      appSubtitle: 'वैदिक ज्योतिष कार्यशाला',
      brandShreeji: 'श्री जी ज्योतिष केंद्र',
      modeShreeji: 'श्रीजी मोड',
      modeTsj: 'TSJ 9.0 मोड',
      modeSwitchTooltip: 'श्रीजी मोड और TSJ 9.0 मोड के बीच बदलें',
      aboutTitle: 'टेकरी सरकार ज्योतिष — TSJ 9.0 के बारे में',
      versionLabel: 'संस्करण 9.0',
      offlineReady: 'ऑफ़लाइन तैयार',
      personalEdition: 'व्यक्तिगत संस्करण',
      langToggleLabel: 'हि / EN',
      langHindi: 'हिंदी',
      langEnglish: 'अंग्रेज़ी',
      switchToEnglish: 'इंटरफ़ेस अंग्रेज़ी में बदलें',
      switchToHindi: 'इंटरफ़ेस हिंदी में बदलें',

      /* --- 10 मुख्य मेनू --- */
      'menu.file': 'फ़ाइल',
      'menu.edit': 'संपादन',
      'menu.charts': 'कुंडली',
      'menu.reports': 'रिपोर्ट',
      'menu.classical': 'शास्त्रीय संदर्भ',
      'menu.options': 'विकल्प',
      'menu.tools': 'उपकरण',
      'menu.print': 'मुद्रण',
      'menu.worksheets': 'वर्कशीट',
      'menu.help': 'सहायता',

      /* --- फ़ाइल सबमेनू --- */
      'menu.file.new': 'नई कुंडली',
      'menu.file.open': 'कुंडली खोलें...',
      'menu.file.manager': 'फ़ाइल प्रबंधक',
      'menu.file.quickChart': 'त्वरित कुंडली',
      'menu.file.save': 'सहेजें',
      'menu.file.saveAs': 'इस रूप में सहेजें...',
      'menu.file.print': 'प्रिंट करें...',
      'menu.file.printScreen': 'स्क्रीन प्रिंट करें',
      'menu.file.printReports': 'रिपोर्ट प्रिंट करें...',
      'menu.file.panchang': 'पंचांग',
      'menu.file.recent': 'हाल की कुंडलियाँ',
      'menu.file.exit': 'TSJ 9.0 मोड से बाहर निकलें',

      /* --- संपादन सबमेनू --- */
      'menu.edit.undo': 'पूर्ववत करें (Undo)',
      'menu.edit.redo': 'पुनः करें (Redo)',
      'menu.edit.birthData': 'जन्म विवरण...',
      'menu.edit.events': 'जीवन घटनाएँ...',
      'menu.edit.notes': 'कुंडली टिप्पणी...',
      'menu.edit.copy': 'कॉपी करें',
      'menu.edit.copyWorksheet': 'वर्कशीट कॉपी करें',
      'menu.edit.copyCell': 'सेल कॉपी करें',
      'menu.edit.paste': 'पेस्ट करें',

      /* --- कुंडली सबमेनू --- */
      'menu.charts.d1': 'D1 — राशि (लग्न)',
      'menu.charts.d9': 'D9 — नवांश कुंडली',
      'menu.charts.vargas': 'वर्ग कुंडलियाँ (D2–D60 षोडशवर्ग)',
      'menu.charts.d150': 'D150 — नाड़ीअंश',
      'menu.charts.alternateLagnas': 'वैकल्पिक लग्न (भाव / चंद्र / आरूढ़)',
      'menu.charts.composite': 'संयुक्त कुंडली',
      'menu.charts.twoPerson': 'द्वि-जातक / गुण मिलान',
      'menu.charts.prashna': 'प्रश्न कुंडली',
      'menu.charts.kpPrashna': 'केपी प्रश्न (1–249)',
      'menu.charts.tithiPravesha': 'तिथि एवं दशा प्रवेश',

      /* --- रिपोर्ट सबमेनू --- */
      'menu.reports.standard': 'मानक जन्मपत्री रिपोर्ट',
      'menu.reports.parashari': 'पाराशरी फलादेश रिपोर्ट',
      'menu.reports.dashaTransit': 'दशा एवं गोचर फलकथन',
      'menu.reports.varshaphala': 'वर्षफल (वार्षिक) रिपोर्ट',
      'menu.reports.compatibility': 'विवाह मिलान एवं अष्टकूट',
      'menu.reports.kp': 'केपी एवं उप-स्वामी विश्लेषण',
      'menu.reports.lalKitab': 'लाल किताब वर्षफल रिपोर्ट',
      'menu.reports.remedies': 'ज्योतिषीय उपाय',
      'menu.reports.customBuilder': 'कस्टम रिपोर्ट निर्माता...',

      /* --- शास्त्रीय संदर्भ सबमेनू --- */
      'menu.classical.bphs': 'बृहत् पाराशर होरा शास्त्र (BPHS)',
      'menu.classical.phaladeepika': 'फलदीपिका (मंत्रेश्वर)',
      'menu.classical.jaimini': 'जैमिनी सूत्र',
      'menu.classical.saravali': 'सारावली एवं प्राचीन ग्रंथ',
      'menu.classical.yogas': 'योग एवं दोष विश्वकोश',
      'menu.classical.gurujiSutras': 'गुरुजी के सूत्र एवं पाठ',
      'menu.classical.shabdKosh': 'ज्योतिष शब्दकोश',

      /* --- विकल्प सबमेनू --- */
      'menu.options.ayanamsha': 'अयनांश (लाहिड़ी / केपी / रमन)...',
      'menu.options.chartStyle': 'कुंडली शैली',
      'menu.options.north': 'उत्तर भारतीय शैली',
      'menu.options.south': 'दक्षिण भारतीय शैली',
      'menu.options.western': 'पाश्चात्य चक्र शैली',
      'menu.options.east': 'पूर्व भारतीय शैली',
      'menu.options.pastel': 'पेस्टल रंग थीम',
      'menu.options.borders': 'कुंडली बॉर्डर एवं रेखाएँ',
      'menu.options.houseSystem': 'भाव पद्धति (संपूर्ण / श्रीपति / केपी)',
      'menu.options.nodeType': 'राहु-केतु प्रकार (स्पष्ट / मध्यम)',
      'menu.options.dashaYear': 'दशा वर्ष (365.25 / 360 सावन)',
      'menu.options.language': 'भाषा (हिंदी / अंग्रेज़ी)',
      'menu.options.calcVerification': 'गणना सत्यापन',
      'menu.options.appearance': 'फ़ॉन्ट एवं क्लासिक थीम...',

      /* --- उपकरण सबमेनू --- */
      'menu.tools.transits': 'गोचर खोज एवं गोचर चक्र',
      'menu.tools.muhurta': 'मुहूर्त शोधक',
      'menu.tools.panchangEphemeris': 'पंचांग एवं ग्रह स्पष्ट सारणी',
      'menu.tools.btr': 'जन्म समय संशोधन (BTR)',
      'menu.tools.ashtakavarga': 'अष्टकवर्ग एवं कक्ष्या अन्वेषक',
      'menu.tools.shadbala': 'षड्बल एवं भावबल विवरण',
      'menu.tools.research': 'सूत्र एवं केस-बुक अनुसंधान',
      'menu.tools.componentPicker': 'कुंडली एवं सारणी चयन...',

      /* --- मुद्रण सबमेनू --- */
      'menu.print.worksheet': 'संपूर्ण वर्कशीट प्रिंट करें',
      'menu.print.selectedPanel': 'चयनित पैनल प्रिंट करें',
      'menu.print.preview': 'प्रिंट पूर्वावलोकन...',
      'menu.print.presetPocket': 'प्रीसेट: पॉकेट जन्मपत्री',
      'menu.print.presetBook': 'प्रीसेट: पुस्तक आकार (A4)',
      'menu.print.modeColor': 'रंगीन मोड',
      'menu.print.modeBw': 'श्वेत-श्याम मोड',
      'menu.print.exportPdf': 'वर्कशीट को PDF में निर्यात करें...',
      'menu.print.copyTableHtml': 'सारणी HTML कॉपी करें',
      'menu.print.copyChartSvg': 'कुंडली SVG कॉपी करें',

      /* --- वर्कशीट सबमेनू --- */
      'menu.worksheets.f5': 'वर्कशीट चयनकर्ता (F5)...',
      'menu.worksheets.home': 'मुख्य वर्कशीट',
      'menu.worksheets.favorites': 'पसंदीदा वर्कशीट',
      'menu.worksheets.reset': 'वर्कशीट लेआउट रीसेट करें',

      /* --- सहायता सबमेनू --- */
      'menu.help.tutorial': 'TSJ 9.0 मार्गदर्शिका',
      'menu.help.chartTutor': 'इंटरैक्टिव कुंडली प्रशिक्षक',
      'menu.help.shortcuts': 'कीबोर्ड शॉर्टकट',
      'menu.help.standards': 'गणना मानक',
      'menu.help.about': 'TSJ 9.0 के बारे में',

      /* --- 12 टूलबार लेबल एवं टूलटिप (केपी पद्धति — कोई दोहराव नहीं) --- */
      'toolbar.worksheetSelector': 'वर्कशीट चयनकर्ता',
      'toolbar.worksheetSelector.tooltip': 'F5 वर्कशीट चयनकर्ता खोलें',
      'toolbar.birthData': 'जन्म विवरण',
      'toolbar.birthData.tooltip': 'जातक का जन्म विवरण संपादित करें (F2)',
      'toolbar.prashna': 'प्रश्न',
      'toolbar.prashna.tooltip': 'प्रश्न कुंडली खोलें (F6)',
      'toolbar.compatibility': 'गुण मिलान',
      'toolbar.compatibility.tooltip': 'द्वि-जातक गुण मिलान एवं अष्टकूट',
      'toolbar.transits': 'गोचर',
      'toolbar.transits.tooltip': 'गोचर एवं ग्रह संचार चक्र (F8)',
      'toolbar.kp': 'केपी पद्धति',
      'toolbar.kp.tooltip': 'केपी पद्धति — प्रश्न एवं उप-स्वामी विश्लेषण (F7)',
      'toolbar.notes': 'टिप्पणी',
      'toolbar.notes.tooltip': 'परामर्श एवं कुंडली टिप्पणी खोलें',
      'toolbar.favorites': 'पसंदीदा',
      'toolbar.favorites.tooltip': 'पसंदीदा वर्कशीट खोलें (Alt+F)',
      'toolbar.refresh': 'ताज़ा करें',
      'toolbar.refresh.tooltip': 'सक्रिय वर्कशीट पुनः गणना एवं ताज़ा करें (Ctrl+R)',
      'toolbar.swapChart': 'कुंडली बदलें',
      'toolbar.swapChart.tooltip': 'प्राथमिक और द्वितीयक कुंडली आपस में बदलें',
      'toolbar.print': 'प्रिंट',
      'toolbar.print.tooltip': 'वर्कशीट प्रिंट करें या PDF निर्यात करें (Ctrl+P)',
      'toolbar.exitTsjMode': 'TSJ मोड बंद करें',
      'toolbar.exitTsjMode.tooltip': 'श्रीजी मोड में वापस जाएँ (Alt+X)',

      /* --- 7 वर्कशीट श्रेणियाँ --- */
      'ws.cat.basic': 'मूल एवं लग्न',
      'ws.cat.vargas': 'वर्ग कुंडली',
      'ws.cat.dashas': 'दशा एवं समय',
      'ws.cat.strength': 'बल एवं अष्टकवर्ग',
      'ws.cat.transits': 'गोचर एवं वर्षफल',
      'ws.cat.kpPrashna': 'केपी, प्रश्न एवं मुहूर्त',
      'ws.cat.special': 'मिलान, जैमिनी एवं विशेष',

      /* --- डिफ़ॉल्ट 6 पैन शीर्षक एवं वर्कशीट पट्टी --- */
      'pane.birthChart': 'जन्म कुंडली (लग्न)',
      'pane.navamshaChart': 'नवांश कुंडली (D9)',
      'pane.vimshottariDasha': 'विंशोत्तरी दशा',
      'pane.planetaryDegrees': 'ग्रह अंश एवं नक्षत्र',
      'pane.planetaryStatusStrength': 'ग्रह स्थिति एवं बल',
      'pane.shadbalaBarChart': 'षड्बल स्तंभ चार्ट',
      'ws.label': 'वर्कशीट',
      'ws.unnamedNative': 'अनाम जातक',
      'ws.activeChain': 'सक्रिय विंशोत्तरी क्रम',
      'ws.syncTransit': 'गोचर',

      /* --- 33 कुंडली संपादन नियंत्रण --- */
      editChart: 'कुंडली संपादित करें',
      editTitle: 'शीर्षक संपादित करें',
      renameChart: 'कुंडली का नाम बदलें',
      chartType: 'कुंडली प्रकार',
      chartStyle: 'कुंडली शैली',
      layout: 'लेआउट',
      color: 'रंग',
      background: 'पृष्ठभूमि',
      border: 'बॉर्डर',
      font: 'फ़ॉन्ट',
      fontSize: 'फ़ॉन्ट आकार',
      showLabels: 'लेबल दिखाएँ',
      showSymbols: 'प्रतीक दिखाएँ',
      showDegrees: 'अंश दिखाएँ',
      showNakshatra: 'नक्षत्र दिखाएँ',
      showPada: 'चरण (पाद) दिखाएँ',
      showAspects: 'दृष्टि दिखाएँ',
      showHouseNumbers: 'भाव संख्या दिखाएँ',
      showRashiNames: 'राशि नाम दिखाएँ',
      showRetrograde: 'वक्री (R) दिखाएँ',
      showCombustion: 'अस्त (C) दिखाएँ',
      zoomIn: 'ज़ूम इन',
      zoomOut: 'ज़ूम आउट',
      fitToPane: 'पैन में फ़िट करें',
      fullScreen: 'पूर्ण स्क्रीन',
      resetAppearance: 'रूप-रंग रीसेट करें',
      saveCustomStyle: 'कस्टम शैली सहेजें',
      duplicateChart: 'कुंडली की प्रतिलिपि बनाएँ',
      removeChart: 'कुंडली हटाएँ',
      replaceChart: 'कुंडली बदलें',
      manualOverride: 'हस्तलिखित संशोधन',
      restoreOriginalCalc: 'मूल गणना पुनर्स्थापित करें',
      changeHistory: 'परिवर्तन इतिहास',

      /* --- सहेजने / स्वतः सहेजने की स्थिति --- */
      'status.saved': 'सहेजा गया',
      'status.saving': 'सहेजा जा रहा है...',
      'status.unsaved': 'असहेजे परिवर्तन',
      'status.failed': 'सहेजने में विफल',
      'status.autosavedAt': '{time} पर स्वतः सहेजा गया',
      'status.ready': 'तैयार',
      'status.calculating': 'गणना हो रही है...',
      'status.recalculated': 'कुंडली पुनः गणना पूर्ण',

      /* --- सत्यापन, त्रुटि एवं पुष्टिकरण संदेश --- */
      'msg.requiredField': 'यह फ़ील्ड आवश्यक है।',
      'msg.invalidDate': 'कृपया मान्य तिथि दर्ज करें।',
      'msg.invalidTime': 'कृपया मान्य जन्म समय दर्ज करें।',
      'msg.invalidCoordinates': 'कृपया मान्य अक्षांश और देशांतर दर्ज करें।',
      'msg.invalidName': 'कृपया जातक का मान्य नाम दर्ज करें।',
      'msg.saveSuccess': 'कुंडली सफलतापूर्वक सहेजी गई।',
      'msg.saveError': 'कुंडली सहेजी नहीं जा सकी। कृपया पुनः प्रयास करें।',
      'msg.loadError': 'चयनित कुंडली लोड नहीं हो सकी।',
      'msg.confirmResetLayout': 'क्या आप वर्कशीट लेआउट को डिफ़ॉल्ट पर रीसेट करना चाहते हैं?',
      'msg.confirmRemoveChart': 'क्या इस कुंडली को सक्रिय वर्कशीट से हटाएँ?',
      'msg.confirmRestoreCalc': 'क्या मूल खगोलीय गणना पुनर्स्थापित करें और हस्तलिखित संशोधन हटाएँ?',
      'msg.confirmDeleteNote': 'क्या यह परामर्श टिप्पणी हटाएँ?',
      'msg.confirmDiscardChanges': 'आपके पास असहेजे परिवर्तन हैं। क्या उन्हें छोड़ दें?',
      'msg.copiedToClipboard': 'क्लिपबोर्ड पर कॉपी किया गया।',
      'msg.exportSuccess': 'निर्यात सफलतापूर्वक पूर्ण हुआ।',
      'msg.exportError': 'निर्यात विफल रहा। कृपया फ़ाइल अनुमतियाँ जाँचें।',
      'msg.noChangesToUndo': 'पूर्ववत करने के लिए कुछ नहीं है।',
      'msg.noChangesToRedo': 'पुनः करने के लिए कुछ नहीं है।',
      'msg.overrideApplied': 'हस्तलिखित संशोधन लागू किया गया।',
      'msg.calcRestored': 'मूल गणना पुनर्स्थापित की गई।',

      /* --- रिक्त स्थिति संदेश --- */
      'empty.noCharts': 'इस वर्कशीट में अभी कोई कुंडली नहीं जोड़ी गई है।',
      'empty.noRecentCharts': 'हाल की कोई कुंडली नहीं मिली।',
      'empty.noFavorites': 'अभी कोई पसंदीदा वर्कशीट सहेजी नहीं गई है।',
      'empty.noNotes': 'अभी कोई परामर्श टिप्पणी दर्ज नहीं है।',
      'empty.noEvents': 'अभी कोई जीवन घटना नहीं जोड़ी गई है।',
      'empty.noResults': 'कोई मिलान परिणाम नहीं मिला।',
      'empty.noYogas': 'वर्तमान फ़िल्टर के लिए कोई शास्त्रीय योग नहीं मिला।',
      'empty.noHistory': 'अभी कोई संपादन इतिहास दर्ज नहीं है।',
      'empty.selectNative': 'प्रारंभ करने के लिए किसी जातक का चयन करें या नई कुंडली बनाएँ।',

      /* --- खोज प्लेसहोल्डर --- */
      'search.worksheets': 'वर्कशीट खोजें...',
      'search.charts': 'कुंडली एवं सारणी खोजें...',
      'search.natives': 'सहेजे गए जातक खोजें...',
      'search.yogas': 'योग एवं दोष खोजें...',
      'search.sutras': 'शास्त्रीय सूत्र खोजें...',
      'search.glossary': 'ज्योतिष शब्दकोश खोजें...',
      'search.city': 'जन्म शहर या निर्देशांक खोजें...',
      'search.general': 'खोजें...',

      /* --- अन्वेषक (ग्रह / भाव / राशि / नक्षत्र / दशा) --- */
      'explorer.title': 'वैदिक अन्वेषक',
      'explorer.graha': 'ग्रह अन्वेषक',
      'explorer.bhava': 'भाव अन्वेषक',
      'explorer.rashi': 'राशि अन्वेषक',
      'explorer.nakshatra': 'नक्षत्र अन्वेषक',
      'explorer.dasha': 'दशा अन्वेषक',
      'explorer.grahaSummary': 'ग्रह स्थिति, उच्च-नीच, बल एवं दृष्टि',
      'explorer.bhavaSummary': 'भाव स्पष्ट, भावेश, स्थित ग्रह एवं कारकत्व',
      'explorer.rashiSummary': 'राशियाँ, तत्व, स्वभाव एवं स्वामी',
      'explorer.nakshatraSummary': 'नक्षत्र, चरण (पाद), देवता एवं स्वामी',
      'explorer.dashaSummary': 'महादशा, अंतरदशा एवं प्रत्यंतरदशा क्रम',
      'explorer.lord': 'स्वामी',
      'explorer.degree': 'अंश',
      'explorer.pada': 'चरण',
      'explorer.dignity': 'अवस्था / बलस्थिति',
      'explorer.avastha': 'ग्रहावस्था',
      'explorer.karaka': 'कारक',
      'explorer.aspect': 'दृष्टि',
      'explorer.mahadasha': 'महादशा',
      'explorer.antardasha': 'अंतरदशा',
      'explorer.pratyantardasha': 'प्रत्यंतरदशा',
      'explorer.sookshmadasha': 'सूक्ष्मदशा',
      'explorer.startDate': 'प्रारंभ तिथि',
      'explorer.endDate': 'समाप्ति तिथि',
      'explorer.age': 'आयु',

      /* --- मुद्रण एवं PDF लेबल --- */
      'print.title': 'मुद्रण एवं PDF निर्यात',
      'print.pageSetup': 'पृष्ठ सेटअप',
      'print.paperSize': 'कागज़ का आकार',
      'print.orientation': 'अभिविन्यास',
      'print.portrait': 'पोर्ट्रेट (खड़ा)',
      'print.landscape': 'लैंडस्केप (आड़ा)',
      'print.margins': 'मार्जिन',
      'print.colorMode': 'पूर्ण रंगीन',
      'print.bwMode': 'श्वेत-श्याम',
      'print.includeHeader': 'ज्योतिषी शीर्षलेख शामिल करें',
      'print.includeFooter': 'पृष्ठ पादलेख शामिल करें',
      'print.includeNotes': 'परामर्श टिप्पणी शामिल करें',
      'print.exportPdf': 'PDF निर्यात करें',
      'print.generatingPdf': 'PDF तैयार हो रहा है...',
      'print.printNow': 'अभी प्रिंट करें',
      'print.previewTitle': 'प्रिंट पूर्वावलोकन',
      'print.pocketPreset': 'पॉकेट जन्मपत्री',
      'print.bookPreset': 'पुस्तक आकार (A4)',
      'print.a4Size': 'A4 (210 × 297 मिमी)',
      'print.letterSize': 'लेटर (8.5 × 11 इंच)',

      /* --- सामान्य क्रियाएँ --- */
      'action.apply': 'लागू करें',
      'action.cancel': 'रद्द करें',
      'action.close': 'बंद करें',
      'action.confirm': 'पुष्टि करें',
      'action.save': 'सहेजें',
      'action.reset': 'रीसेट करें',
      'action.delete': 'हटाएँ',
      'action.edit': 'संपादित करें',
      'action.add': 'जोड़ें',
      'action.search': 'खोजें',
      'action.clear': 'साफ़ करें',
      'action.back': 'पीछे',
      'action.next': 'आगे',
      'action.done': 'पूर्ण'
    }
  };

  /* Clean 12-item toolbar metadata (fixes duplicate "KP KP" by using symbol icon '✦' + clean label) */
  var TOOLBAR_META = [
    { id: 'worksheet_selector', icon: '⊞', labelKey: 'toolbar.worksheetSelector', tooltipKey: 'toolbar.worksheetSelector.tooltip', shortcut: 'F5' },
    { id: 'birth_data',         icon: '✎', labelKey: 'toolbar.birthData',         tooltipKey: 'toolbar.birthData.tooltip',         shortcut: 'F2' },
    { id: 'prashna',            icon: '?', labelKey: 'toolbar.prashna',           tooltipKey: 'toolbar.prashna.tooltip',           shortcut: 'F6' },
    { id: 'compatibility',      icon: '⚭', labelKey: 'toolbar.compatibility',     tooltipKey: 'toolbar.compatibility.tooltip',     shortcut: 'Alt+2' },
    { id: 'transits',           icon: '☉', labelKey: 'toolbar.transits',          tooltipKey: 'toolbar.transits.tooltip',          shortcut: 'F8' },
    { id: 'kp',                 icon: '✦', labelKey: 'toolbar.kp',                tooltipKey: 'toolbar.kp.tooltip',                shortcut: 'F7' },
    { id: 'notes',              icon: '▤', labelKey: 'toolbar.notes',             tooltipKey: 'toolbar.notes.tooltip',             shortcut: '' },
    { id: 'favorites',          icon: '★', labelKey: 'toolbar.favorites',         tooltipKey: 'toolbar.favorites.tooltip',         shortcut: 'Alt+F' },
    { id: 'refresh',            icon: '↻', labelKey: 'toolbar.refresh',           tooltipKey: 'toolbar.refresh.tooltip',           shortcut: 'Ctrl+R' },
    { id: 'swap_chart',         icon: '⇄', labelKey: 'toolbar.swapChart',         tooltipKey: 'toolbar.swapChart.tooltip',         shortcut: '' },
    { id: 'print',              icon: '⎙', labelKey: 'toolbar.print',             tooltipKey: 'toolbar.print.tooltip',             shortcut: 'Ctrl+P' },
    { id: 'exit_tsj_mode',      icon: '⏻', labelKey: 'toolbar.exitTsjMode',       tooltipKey: 'toolbar.exitTsjMode.tooltip',       shortcut: 'Alt+X' }
  ];

  /* =========================================================================
   * 2. INTERNAL STATE, STORAGE & HELPERS
   * ========================================================================= */

  var _memoryLang = DEFAULT_LANG;
  var _listeners = [];

  function normalizeLang(lang) {
    if (typeof lang !== 'string') return null;
    var v = lang.trim().toLowerCase();
    if (v === 'hi' || v === 'hindi' || v === 'hi-in') return 'hi';
    if (v === 'en' || v === 'english' || v === 'en-us' || v === 'en-gb' || v === 'en-in') return 'en';
    return null;
  }

  function getStorage() {
    try {
      if (typeof window !== 'undefined' && window && window.localStorage) {
        return window.localStorage;
      }
    } catch (_) { /* ignore security errors */ }
    try {
      if (global && global.localStorage) {
        return global.localStorage;
      }
    } catch (_) { /* ignore */ }
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        return localStorage;
      }
    } catch (_) { /* ignore */ }
    return null;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function interpolate(template, params) {
    if (!params || typeof params !== 'object') return template;
    return String(template).replace(/\{([a-zA-Z0-9_.-]+)\}/g, function (match, token) {
      if (Object.prototype.hasOwnProperty.call(params, token) && params[token] != null) {
        return String(params[token]);
      }
      return match;
    });
  }

  /**
   * Converts an unknown internal key (e.g. "menu.custom_widget" or "showSolarArc")
   * into a clean human-readable Title Case label so raw keys NEVER leak to the UI.
   */
  function humanizeKey(key, lang) {
    if (typeof key !== 'string' || !key.trim()) {
      return lang === 'hi' ? 'शीर्षकहीन' : 'Untitled';
    }
    var trimmed = key.trim();
    // Strip namespace prefixes if dotted (take last meaningful segment)
    var parts = trimmed.split('.').filter(Boolean);
    var leaf = parts.length > 1 ? parts[parts.length - 1] : parts[0];
    // Split camelCase, snake_case, kebab-case, and colon-separated tokens
    var spaced = leaf
      .replace(/[:_-]+/g, ' ')
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/\s+/g, ' ')
      .trim();
    if (!spaced) {
      return lang === 'hi' ? 'शीर्षकहीन' : 'Untitled';
    }
    var titled = spaced.split(' ').map(function (word) {
      if (!word) return '';
      if (/^(kp|pdf|svg|html|btr|f[1-9]|d\d+)$/i.test(word)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }).join(' ');
    // Guarantee output never equals a raw internal dot/underscore key
    if (titled === trimmed && (trimmed.indexOf('.') !== -1 || trimmed.indexOf('_') !== -1)) {
      return lang === 'hi' ? 'विवरण' : 'Label';
    }
    return titled;
  }

  /* =========================================================================
   * 3. PUBLIC API
   * ========================================================================= */

  function getLang() {
    var store = getStorage();
    if (store && typeof store.getItem === 'function') {
      try {
        var stored = normalizeLang(store.getItem(STORAGE_KEY));
        if (stored) {
          _memoryLang = stored;
          return stored;
        }
      } catch (_) { /* ignore storage read errors */ }
    }
    return _memoryLang || DEFAULT_LANG;
  }

  function setLang(lang) {
    var normalized = normalizeLang(lang);
    if (!normalized) {
      return getLang();
    }
    _memoryLang = normalized;

    var store = getStorage();
    if (store && typeof store.setItem === 'function') {
      try {
        store.setItem(STORAGE_KEY, normalized);
      } catch (_) { /* ignore storage quota/write errors */ }
    }

    try {
      if (typeof document !== 'undefined' && document && document.documentElement) {
        document.documentElement.setAttribute('lang', normalized);
        document.documentElement.setAttribute('data-tsj-lang', normalized);
      }
    } catch (_) { /* ignore */ }

    try {
      if (typeof window !== 'undefined' && window && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('tsj:lang-change', { detail: { lang: normalized } }));
      }
    } catch (_) { /* ignore */ }

    for (var i = 0; i < _listeners.length; i++) {
      try {
        _listeners[i](normalized);
      } catch (_) { /* ignore listener errors */ }
    }

    return normalized;
  }

  function toggleLang() {
    var next = getLang() === 'hi' ? 'en' : 'hi';
    return setLang(next);
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') {
      return function noop() {};
    }
    _listeners.push(listener);
    return function unsubscribe() {
      var idx = _listeners.indexOf(listener);
      if (idx !== -1) _listeners.splice(idx, 1);
    };
  }

  function hasKey(key, lang) {
    if (typeof key !== 'string' || !key) return false;
    var target = normalizeLang(lang) || getLang();
    var dict = DICT[target];
    return Boolean(dict && typeof dict[key] === 'string' && dict[key].trim().length > 0);
  }

  /**
   * Translate a dictionary key into the active language.
   * NEVER returns a raw internal key to the user:
   *   1. Active language dictionary entry
   *   2. Secondary language dictionary entry
   *   3. Explicit human-readable fallback (string or params.fallback)
   *   4. Cleanly humanized Title Case label
   */
  function t(key, paramsOrFallback) {
    var params = null;
    var fallback = null;
    var overrideLang = null;

    if (typeof paramsOrFallback === 'string') {
      fallback = paramsOrFallback;
    } else if (paramsOrFallback && typeof paramsOrFallback === 'object') {
      params = paramsOrFallback;
      if (typeof paramsOrFallback.fallback === 'string') {
        fallback = paramsOrFallback.fallback;
      }
      if (typeof paramsOrFallback.lang === 'string') {
        overrideLang = normalizeLang(paramsOrFallback.lang);
      }
    }

    var activeLang = overrideLang || getLang();
    var otherLang = activeLang === 'hi' ? 'en' : 'hi';

    if (typeof key === 'string' && key.trim()) {
      var k = key.trim();
      var primary = DICT[activeLang] && DICT[activeLang][k];
      if (typeof primary === 'string' && primary.trim().length > 0) {
        return interpolate(primary, params);
      }
      var secondary = DICT[otherLang] && DICT[otherLang][k];
      if (typeof secondary === 'string' && secondary.trim().length > 0) {
        return interpolate(secondary, params);
      }
    }

    if (typeof fallback === 'string' && fallback.trim().length > 0 && fallback.trim() !== key) {
      return interpolate(fallback, params);
    }

    return humanizeKey(key, activeLang);
  }

  function getCoverageReport() {
    var enDict = DICT.en || {};
    var hiDict = DICT.hi || {};
    var allKeysMap = Object.create(null);

    var enAllKeys = Object.keys(enDict);
    var hiAllKeys = Object.keys(hiDict);
    var i;

    for (i = 0; i < enAllKeys.length; i++) allKeysMap[enAllKeys[i]] = true;
    for (i = 0; i < hiAllKeys.length; i++) allKeysMap[hiAllKeys[i]] = true;

    var allKeys = Object.keys(allKeysMap).sort();
    var totalKeys = allKeys.length;
    var missingInHi = [];
    var missingInEn = [];
    var hiCount = 0;
    var enCount = 0;

    for (i = 0; i < allKeys.length; i++) {
      var k = allKeys[i];
      var hasHi = typeof hiDict[k] === 'string' && hiDict[k].trim().length > 0;
      var hasEn = typeof enDict[k] === 'string' && enDict[k].trim().length > 0;
      if (hasHi) hiCount++;
      else missingInHi.push(k);

      if (hasEn) enCount++;
      else missingInEn.push(k);
    }

    var coveragePctHi = totalKeys === 0 ? 100 : Math.round((hiCount / totalKeys) * 10000) / 100;
    var coveragePctEn = totalKeys === 0 ? 100 : Math.round((enCount / totalKeys) * 10000) / 100;

    return {
      totalKeys: totalKeys,
      hiCount: hiCount,
      enCount: enCount,
      missingInHi: missingInHi,
      missingInEn: missingInEn,
      coveragePctHi: coveragePctHi,
      coveragePctEn: coveragePctEn
    };
  }

  function renderLanguageToggleHtml(currentLang) {
    var active = normalizeLang(currentLang) || getLang();
    var isHi = active === 'hi';
    var nextLang = isHi ? 'en' : 'hi';
    var tooltip = isHi ? t('switchToEnglish', { lang: 'hi' }) : t('switchToHindi', { lang: 'en' });

    return (
      '<button type="button"' +
        ' class="tsj-lang-toggle"' +
        ' data-tsj-lang-toggle="true"' +
        ' data-current-lang="' + escapeHtml(active) + '"' +
        ' data-next-lang="' + escapeHtml(nextLang) + '"' +
        ' aria-label="' + escapeHtml(tooltip) + '"' +
        ' title="' + escapeHtml(tooltip) + '"' +
        ' aria-pressed="' + (isHi ? 'true' : 'false') + '">' +
        '<span class="tsj-lang-pill ' + (isHi ? 'is-active' : '') + '" data-lang-option="hi">हि</span>' +
        '<span class="tsj-lang-sep" aria-hidden="true">/</span>' +
        '<span class="tsj-lang-pill ' + (!isHi ? 'is-active' : '') + '" data-lang-option="en">EN</span>' +
      '</button>'
    );
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_LANG: DEFAULT_LANG,
    SUPPORTED_LANGS: SUPPORTED_LANGS.slice(),
    DICT: DICT,
    TOOLBAR_META: TOOLBAR_META,
    getLang: getLang,
    setLang: setLang,
    toggleLang: toggleLang,
    t: t,
    hasKey: hasKey,
    subscribe: subscribe,
    getCoverageReport: getCoverageReport,
    renderLanguageToggleHtml: renderLanguageToggleHtml
  };
});
