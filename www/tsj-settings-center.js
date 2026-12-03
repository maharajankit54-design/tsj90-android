/* ==========================================================================
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * 12-Category Global Settings Center & Theme Controller (UMD Module)
 * File: src/ui/tsj-settings-center.js
 *
 * Exports (window.TsjSettingsCenter / module.exports):
 *   - renderSettingsCenter(container, ctx)
 *   - renderSettingsCenterHtml(settings, opts)
 *   - applyGlobalTheme(theme)
 *   - DEFAULT_SETTINGS
 *   - CATEGORIES
 *   - loadStoredSettings()
 *   - validateSettings(draft)
 *   - resolveEffectiveTheme(theme)
 * ========================================================================== */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TsjSettingsCenter = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  var STORAGE_KEY = 'tsj9_settings_v1';
  var THEME_STORAGE_KEY = 'tsj9_theme_pref';
  var VALID_THEMES = ['parashara', 'light', 'dark', 'system'];
  var VALID_LANGUAGES = ['hi', 'en'];
  var VALID_AYANAMSAS = ['true_citra', 'lahiri', 'raman', 'kp', 'yukteshwar', 'fagan_bradley'];
  var VALID_NODE_MODES = ['true', 'mean'];
  var VALID_ZODIACS = ['sidereal', 'tropical'];
  var VALID_HOUSE_SYSTEMS = ['whole_sign', 'equal', 'placidus', 'koch', 'sripati'];
  var VALID_CHART_STYLES = ['north', 'south', 'western'];
  var VALID_MODES = ['shreeji', 'tsj9'];
  var VALID_DEFAULT_CHART_STYLES = ['north', 'south', 'east'];
  var VALID_STARTUP_PAGES = ['dashboard', 'clients', 'kundli-workspace', 'panchang'];
  var VALID_PDF_PAPER_SIZES = ['A4', 'Letter'];
  var VALID_FONT_SCALES = ['90', '100', '110', '120'];
  var VALID_FOLLOWUP_DAYS = [7, 15, 30];
  var VALID_BACKUP_REMINDER_OPTIONS = [0, 7, 15, 30];

  var DEFAULT_SETTINGS = Object.freeze({
    // 1. Appearance / Theme
    theme: 'parashara',
    // 2. Language
    language: 'hi',
    use_devanagari_numerals: false,
    bilingual_labels: true,
    // 3. Chart Preferences
    chart_style: 'north',
    chart_pastel: true,
    chart_double_borders: true,
    chart_glyphs: 'devanagari',
    chart_show_degrees: true,
    // 4. Kundli Preferences
    kundli_default_vargas: 'D1,D2,D9,D10,D30',
    kundli_auto_open_last: true,
    kundli_show_vital_strip: true,
    kundli_highlight_karakas: true,
    // 5. Calculation Preferences
    default_ayanamsa: 'true_citra',
    node_mode: 'true',
    zodiac_mode: 'sidereal',
    house_system: 'whole_sign',
    gulika_mode: 'parashara_start',
    show_gandanta_mrityubhaga: true,
    show_upagrahas: true,
    combustion_orb_mode: 'parashari',
    default_timezone: 'Asia/Kolkata',
    // 6. Dasha Preferences
    dasha_system: 'vimshottari',
    dasha_year_length: '365.25',
    dasha_depth: 'md_ad_pd',
    dasha_highlight_current: true,
    // 7. Report Preferences
    report_language: 'hi',
    report_default_template: 'faladesh_3page',
    report_header_name: 'श्री जी ज्योतिष केंद्र · पं. अंकित शर्मा',
    report_paper_size: 'A4',
    report_include_provenance: true,
    // 8. Client / Data Preferences
    client_default_sort: 'updated_desc',
    client_autosave_notes: true,
    client_confirm_delete: true,
    client_default_place: 'Guna, Madhya Pradesh, India',
    // 9. AI Assistant Preferences
    ai_offline_default: true,
    ai_pii_redaction: true,
    ai_provider: 'gemini',
    // 10. Storage & Backup
    backup_reminder_days: 7,
    // 11. Application Preferences
    default_mode: 'shreeji',
    ui_compact_density: false,
    confirm_before_exit: false,
    // 12. Practical Pandit Ji Settings (TSJ 9.0 Pass 1)
    defaultCityName: 'Guna, Madhya Pradesh',
    defaultCityLat: 24.6468,
    defaultCityLon: 77.3112,
    defaultTimezone: '+05:30',
    hideDakshinaOnDashboard: false,
    defaultDakshinaAmount: 501,
    defaultFollowupDays: 15,
    showPlanetDegreesInChart: true,
    showRetroCombustBadges: true,
    defaultChartStyle: 'north',
    defaultStartupPage: 'dashboard',
    enableKeyboardShortcuts: true,
    pdfPaperSize: 'A4',
    pdfIncludeShlokaCitations: true,
    pdfIncludePanditQr: true,
    pdfWatermarkText: '',
    fontScale: '100',
    highContrastMode: false,
    backupReminderDays: 15
  });

  var CATEGORIES = [
    { id: 'appearance',  num: '01', icon: '◐', hi: 'रूप-रंग एवं थीम',        en: 'Appearance / Theme' },
    { id: 'language',    num: '02', icon: 'अ', hi: 'भाषा (Language)',         en: 'Language' },
    { id: 'chart',       num: '03', icon: '❖', hi: 'चार्ट प्राथमिकताएँ',       en: 'Chart Preferences' },
    { id: 'kundli',      num: '04', icon: '▦', hi: 'कुंडली प्राथमिकताएँ',      en: 'Kundli Preferences' },
    { id: 'calculation', num: '05', icon: '☉', hi: 'गणना एवं अयनांश',        en: 'Calculation Preferences' },
    { id: 'dasha',       num: '06', icon: '⏳', hi: 'दशा प्राथमिकताएँ',        en: 'Dasha Preferences' },
    { id: 'report',      num: '07', icon: '▧', hi: 'रिपोर्ट एवं PDF',         en: 'Report Preferences' },
    { id: 'client',      num: '08', icon: '♙', hi: 'जातक एवं डेटा',           en: 'Client / Data Preferences' },
    { id: 'ai',          num: '09', icon: '✦', hi: 'AI सहायक प्राथमिकताएँ',   en: 'AI Assistant Preferences' },
    { id: 'storage',     num: '10', icon: '⇩', hi: 'स्टोरेज, बैकअप व सुरक्षा', en: 'Storage & Backup' },
    { id: 'application', num: '11', icon: '⚙', hi: 'एप्लिकेशन मोड',           en: 'Application Preferences' },
    { id: 'about',       num: '12', icon: 'ॐ', hi: 'TSJ 9.0 के बारे में',     en: 'About TSJ 9.0' }
  ];

  var THEME_CARDS = [
    {
      id: 'parashara',
      hi: 'पाराशर क्लासिक',
      en: 'Parashara Classic',
      descHi: 'सात्विक गुरुकुल पार्चमेंट व कुमकुम-स्वर्ण रंग',
      descEn: 'Warm Sattvic Gurukul parchment & kumkum-gold',
      swatches: ['#FAF6EE', '#FFFDF9', '#7A1E1E', '#C48B28'],
      preview: { bg: '#FAF6EE', card: '#FFFDF9', alt: '#F3ECE0', ink: '#2B211C', accent: '#7A1E1E', gold: '#C48B28', border: '#E4D7C1' }
    },
    {
      id: 'light',
      hi: 'लाइट (Daylight)',
      en: 'Light Theme',
      descHi: 'स्वच्छ सफ़ेद उच्च-कंट्रास्ट डेलाइट मोड',
      descEn: 'Clean crisp daylight white workspace',
      swatches: ['#F5F6F8', '#FFFFFF', '#8B1E24', '#B57C1E'],
      preview: { bg: '#F5F6F8', card: '#FFFFFF', alt: '#EDF0F4', ink: '#1A1D21', accent: '#8B1E24', gold: '#B57C1E', border: '#D5DBE3' }
    },
    {
      id: 'dark',
      hi: 'डार्क (Obsidian)',
      en: 'Dark Theme',
      descHi: 'आँखों के आराम हेतु उच्च-कंट्रास्ट डार्क व स्वर्ण मोड',
      descEn: 'High-contrast obsidian dark with warm gold accents',
      swatches: ['#141210', '#1E1B18', '#282420', '#E5B85C'],
      preview: { bg: '#141210', card: '#1E1B18', alt: '#282420', ink: '#F3ECE2', accent: '#E5B85C', gold: '#E5B85C', border: '#3D352E' }
    },
    {
      id: 'system',
      hi: 'सिस्टम (OS Auto)',
      en: 'System Default',
      descHi: 'Windows/macOS की लाइट-डार्क सेटिंग के अनुसार स्वतः बदले',
      descEn: 'Automatically matches your OS light/dark preference',
      swatches: ['#FAF6EE', '#141210', '#1E1B18', '#E5B85C'],
      preview: { bg: '#1E1B18', card: '#282420', alt: '#141210', ink: '#F3ECE2', accent: '#E5B85C', gold: '#E5B85C', border: '#3D352E' }
    }
  ];

  var _systemMediaQuery = null;
  var _systemMediaHandler = null;

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toBool(val, fallback) {
    if (typeof val === 'boolean') return val;
    if (val === 1) return true;
    if (val === 0) return false;
    if (typeof val === 'string') {
      var s = val.trim().toLowerCase();
      if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
      if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false;
    }
    return Boolean(fallback);
  }

  function mergeSettings(raw) {
    var out = {};
    var k;
    for (k in DEFAULT_SETTINGS) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, k)) {
        out[k] = DEFAULT_SETTINGS[k];
      }
    }
    if (raw && typeof raw === 'object') {
      for (k in raw) {
        if (Object.prototype.hasOwnProperty.call(raw, k) && raw[k] !== undefined && raw[k] !== null) {
          if (typeof DEFAULT_SETTINGS[k] === 'boolean') {
            out[k] = toBool(raw[k], DEFAULT_SETTINGS[k]);
          } else if (typeof DEFAULT_SETTINGS[k] === 'number') {
            if (raw[k] !== '') {
              var n = Number(raw[k]);
              if (isFinite(n)) out[k] = n;
            }
          } else {
            out[k] = String(raw[k]);
          }
        }
      }
    }
    if (VALID_THEMES.indexOf(out.theme) === -1) out.theme = DEFAULT_SETTINGS.theme;
    if (VALID_LANGUAGES.indexOf(out.language) === -1) out.language = DEFAULT_SETTINGS.language;
    out.fontScale = normalizeFontScale(out.fontScale);
    if (VALID_DEFAULT_CHART_STYLES.indexOf(out.defaultChartStyle) === -1) out.defaultChartStyle = DEFAULT_SETTINGS.defaultChartStyle;
    if (VALID_STARTUP_PAGES.indexOf(out.defaultStartupPage) === -1) out.defaultStartupPage = DEFAULT_SETTINGS.defaultStartupPage;
    if (VALID_PDF_PAPER_SIZES.indexOf(out.pdfPaperSize) === -1) out.pdfPaperSize = DEFAULT_SETTINGS.pdfPaperSize;
    if (VALID_FOLLOWUP_DAYS.indexOf(Number(out.defaultFollowupDays)) === -1) out.defaultFollowupDays = DEFAULT_SETTINGS.defaultFollowupDays;
    if (VALID_BACKUP_REMINDER_OPTIONS.indexOf(Number(out.backupReminderDays)) === -1) out.backupReminderDays = DEFAULT_SETTINGS.backupReminderDays;
    if (!isFinite(out.defaultCityLat) || out.defaultCityLat < -90 || out.defaultCityLat > 90) out.defaultCityLat = DEFAULT_SETTINGS.defaultCityLat;
    if (!isFinite(out.defaultCityLon) || out.defaultCityLon < -180 || out.defaultCityLon > 180) out.defaultCityLon = DEFAULT_SETTINGS.defaultCityLon;
    if (!isFinite(out.defaultDakshinaAmount) || out.defaultDakshinaAmount < 0) out.defaultDakshinaAmount = DEFAULT_SETTINGS.defaultDakshinaAmount;
    return out;
  }

  function normalizeFontScale(val) {
    if (val === undefined || val === null || val === '') return DEFAULT_SETTINGS.fontScale;
    var s = String(val).trim().replace(/%$/, '');
    if (VALID_FONT_SCALES.indexOf(s) !== -1) return s;
    var n = Number(s);
    if (!isFinite(n)) return DEFAULT_SETTINGS.fontScale;
    if (n > 0 && n <= 3) n = Math.round(n * 100);
    var best = '100';
    var bestDiff = Infinity;
    for (var i = 0; i < VALID_FONT_SCALES.length; i++) {
      var cand = Number(VALID_FONT_SCALES[i]);
      var diff = Math.abs(cand - n);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = VALID_FONT_SCALES[i];
      }
    }
    return best;
  }

  function isValidTimezoneStr(tz) {
    if (!tz || tz.length > 80) return false;
    if (tz === 'Z' || tz === 'UTC') return true;
    if (/^[+-](?:0\d|1[0-4]):[0-5]\d$/.test(tz)) return true;
    return /^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+.-]+)*$/.test(tz);
  }

  function loadStoredSettings() {
    var local = {};
    try {
      if (typeof localStorage !== 'undefined') {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') local = parsed;
        }
        var themePref = localStorage.getItem(THEME_STORAGE_KEY);
        if (themePref && VALID_THEMES.indexOf(themePref) !== -1 && !local.theme) {
          local.theme = themePref;
        }
      }
    } catch (_) {
      // Ignore storage read errors in restricted environments
    }
    return mergeSettings(local);
  }

  function saveStoredSettings(settings) {
    try {
      if (typeof localStorage !== 'undefined') {
        var safe = mergeSettings(settings);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
        localStorage.setItem(THEME_STORAGE_KEY, safe.theme);
      }
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function resolveEffectiveTheme(theme) {
    var t = VALID_THEMES.indexOf(theme) !== -1 ? theme : 'parashara';
    if (t === 'system') {
      try {
        if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
          return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
      } catch (_) {}
      return 'light';
    }
    return t;
  }

  /**
   * Globally applies theme classes and html[data-theme] across the entire TSJ 9.0 app,
   * updates color-scheme meta tag, and attaches OS prefers-color-scheme listener for 'system'.
   */
  function applyGlobalTheme(theme, opts) {
    var themeInput = theme;
    var options = opts;
    if (theme && typeof theme === 'object') {
      options = theme;
      themeInput = theme.theme;
    }
    var requested = VALID_THEMES.indexOf(themeInput) !== -1 ? themeInput : 'parashara';
    var effective = resolveEffectiveTheme(requested);

    var storedForDisplay = null;
    var getStoredDisplay = function () {
      if (!storedForDisplay) storedForDisplay = loadStoredSettings();
      return storedForDisplay;
    };

    var hcRaw = (options && options.highContrastMode !== undefined)
      ? options.highContrastMode
      : getStoredDisplay().highContrastMode;
    var highContrast = toBool(hcRaw, DEFAULT_SETTINGS.highContrastMode);

    var fsRaw = (options && options.fontScale !== undefined)
      ? options.fontScale
      : getStoredDisplay().fontScale;
    var fontScale = normalizeFontScale(fsRaw);
    var fontScaleRatio = (Number(fontScale) / 100).toFixed(2);

    if (typeof document !== 'undefined' && document.documentElement) {
      var htmlEl = document.documentElement;
      var bodyEl = document.body;

      htmlEl.setAttribute('data-theme', requested);
      htmlEl.setAttribute('data-effective-theme', effective);
      htmlEl.setAttribute('data-high-contrast', highContrast ? 'true' : 'false');
      htmlEl.setAttribute('data-font-scale', fontScale);

      if (htmlEl.style) {
        if (typeof htmlEl.style.setProperty === 'function') {
          htmlEl.style.setProperty('--tsj-font-scale', fontScaleRatio);
        }
        htmlEl.style.fontSize = fontScale + '%';
      }

      if (bodyEl && bodyEl.classList) {
        bodyEl.classList.remove('light-theme', 'dark-theme', 'parashara-theme', 'system-theme');
        if (requested === 'system') {
          bodyEl.classList.add('system-theme');
          bodyEl.classList.add(effective === 'dark' ? 'dark-theme' : 'light-theme');
        } else {
          bodyEl.classList.add(requested + '-theme');
        }
        bodyEl.classList.toggle('high-contrast-mode', highContrast);
      }

      var meta = typeof document.querySelector === 'function' ? document.querySelector('meta[name="color-scheme"]') : null;
      if (meta) {
        meta.setAttribute('content', effective === 'dark' ? 'dark' : 'light');
      }
    }

    // Manage live OS theme change listener when 'system' is selected
    try {
      if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        if (_systemMediaQuery && _systemMediaHandler) {
          if (typeof _systemMediaQuery.removeEventListener === 'function') {
            _systemMediaQuery.removeEventListener('change', _systemMediaHandler);
          } else if (typeof _systemMediaQuery.removeListener === 'function') {
            _systemMediaQuery.removeListener(_systemMediaHandler);
          }
          _systemMediaQuery = null;
          _systemMediaHandler = null;
        }
        if (requested === 'system') {
          _systemMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
          _systemMediaHandler = function () {
            applyGlobalTheme('system', { highContrastMode: highContrast, fontScale: fontScale });
          };
          if (typeof _systemMediaQuery.addEventListener === 'function') {
            _systemMediaQuery.addEventListener('change', _systemMediaHandler);
          } else if (typeof _systemMediaQuery.addListener === 'function') {
            _systemMediaQuery.addListener(_systemMediaHandler);
          }
        }
      }
    } catch (_) {}

    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('tsj:theme-changed', {
          detail: { theme: requested, effectiveTheme: effective, highContrastMode: highContrast, fontScale: fontScale }
        }));
      }
    } catch (_) {}

    return { theme: requested, effectiveTheme: effective, highContrastMode: highContrast, fontScale: fontScale };
  }

  function validateSettings(draft) {
    var errors = [];
    var raw = (draft && typeof draft === 'object') ? draft : {};
    var s = mergeSettings(raw);

    var rawTheme = raw.theme !== undefined ? String(raw.theme).trim().toLowerCase() : s.theme;
    if (VALID_THEMES.indexOf(rawTheme) === -1) {
      errors.push('Invalid theme selection / अमान्य थीम चयन।');
    }
    var rawLang = raw.language !== undefined ? String(raw.language).trim().toLowerCase() : s.language;
    if (VALID_LANGUAGES.indexOf(rawLang) === -1) {
      errors.push('Invalid language selection / अमान्य भाषा चयन।');
    }
    var rawAy = raw.default_ayanamsa !== undefined ? String(raw.default_ayanamsa).trim() : s.default_ayanamsa;
    if (VALID_AYANAMSAS.indexOf(rawAy) === -1) {
      errors.push('Invalid Ayanamsa selection / अमान्य अयनांश चयन।');
    }
    var rawNode = raw.node_mode !== undefined ? String(raw.node_mode).trim() : s.node_mode;
    if (VALID_NODE_MODES.indexOf(rawNode) === -1) {
      errors.push('Invalid Node Mode / अमान्य राहु-केतु गणना मोड।');
    }
    var rawZod = raw.zodiac_mode !== undefined ? String(raw.zodiac_mode).trim() : s.zodiac_mode;
    if (VALID_ZODIACS.indexOf(rawZod) === -1) {
      errors.push('Invalid Zodiac Mode / अमान्य राशि चक्र प्रणाली।');
    }
    var rawHouse = raw.house_system !== undefined ? String(raw.house_system).trim() : s.house_system;
    if (VALID_HOUSE_SYSTEMS.indexOf(rawHouse) === -1) {
      errors.push('Invalid House System / अमान्य भाव प्रणाली।');
    }
    var rawStyle = raw.chart_style !== undefined ? String(raw.chart_style).trim() : s.chart_style;
    if (VALID_CHART_STYLES.indexOf(rawStyle) === -1) {
      errors.push('Invalid Chart Style / अमान्य कुंडली शैली।');
    }
    var rawMode = raw.default_mode !== undefined ? String(raw.default_mode).trim() : s.default_mode;
    if (VALID_MODES.indexOf(rawMode) === -1) {
      errors.push('Invalid Default Mode / अमान्य डिफ़ॉल्ट मोड।');
    }
    if (raw.fontSize !== undefined || raw.font_size !== undefined) {
      var rawFs = raw.fontSize !== undefined ? raw.fontSize : raw.font_size;
      if (typeof rawFs === 'number' && (!isFinite(rawFs) || rawFs < 10 || rawFs > 32)) {
        errors.push('Invalid Font Size / अमान्य फ़ॉन्ट आकार।');
      }
    }
    var tz = String((raw.default_timezone !== undefined ? raw.default_timezone : s.default_timezone) || '').trim();
    if (!tz || tz.length > 80 || !/^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+.-]+)*$/.test(tz)) {
      errors.push('Invalid Timezone format (e.g. Asia/Kolkata) / टाइम ज़ोन प्रारूप सही नहीं है।');
    }
    var days = Number(raw.backup_reminder_days !== undefined ? raw.backup_reminder_days : s.backup_reminder_days);
    if (!isFinite(days) || days < 1 || days > 365) {
      errors.push('Backup reminder days must be between 1 and 365 / बैकअप रिमाइंडर 1 से 365 दिन के बीच होना चाहिए।');
    }
    var rawCity = String(raw.defaultCityName !== undefined ? raw.defaultCityName : s.defaultCityName).trim();
    if (!rawCity || rawCity.length > 120) {
      errors.push('Invalid Default Birth City / डिफ़ॉल्ट जन्म शहर 1–120 अक्षरों का होना चाहिए।');
    }
    var rawLat = Number(raw.defaultCityLat !== undefined ? raw.defaultCityLat : s.defaultCityLat);
    if (!isFinite(rawLat) || rawLat < -90 || rawLat > 90) {
      errors.push('Latitude must be between -90 and 90 / अक्षांश -90 से 90 के बीच होना चाहिए।');
    }
    var rawLon = Number(raw.defaultCityLon !== undefined ? raw.defaultCityLon : s.defaultCityLon);
    if (!isFinite(rawLon) || rawLon < -180 || rawLon > 180) {
      errors.push('Longitude must be between -180 and 180 / देशांतर -180 से 180 के बीच होना चाहिए।');
    }
    var rawTz2 = String(raw.defaultTimezone !== undefined ? raw.defaultTimezone : s.defaultTimezone).trim();
    if (!isValidTimezoneStr(rawTz2)) {
      errors.push('Invalid Default Timezone (e.g. +05:30) / डिफ़ॉल्ट टाइम ज़ोन मान्य नहीं है।');
    }
    var rawDak = Number(raw.defaultDakshinaAmount !== undefined ? raw.defaultDakshinaAmount : s.defaultDakshinaAmount);
    if (!isFinite(rawDak) || rawDak < 0 || rawDak > 1000000) {
      errors.push('Default Dakshina must be 0–1,000,000 / डिफ़ॉल्ट दक्षिणा राशि मान्य नहीं है।');
    }
    var rawFollowup = Number(raw.defaultFollowupDays !== undefined ? raw.defaultFollowupDays : s.defaultFollowupDays);
    if (VALID_FOLLOWUP_DAYS.indexOf(rawFollowup) === -1) {
      errors.push('Default Follow-up Days must be 7, 15, or 30 / फ़ॉलो-अप दिन 7, 15 या 30 होने चाहिए।');
    }
    var rawChartSt = raw.defaultChartStyle !== undefined ? String(raw.defaultChartStyle).trim() : s.defaultChartStyle;
    if (VALID_DEFAULT_CHART_STYLES.indexOf(rawChartSt) === -1) {
      errors.push('Invalid Default Chart Style / अमान्य डिफ़ॉल्ट कुंडली शैली।');
    }
    var rawStartup = raw.defaultStartupPage !== undefined ? String(raw.defaultStartupPage).trim() : s.defaultStartupPage;
    if (VALID_STARTUP_PAGES.indexOf(rawStartup) === -1) {
      errors.push('Invalid Startup Screen / अमान्य स्टार्टअप स्क्रीन।');
    }
    var rawPdfSize = raw.pdfPaperSize !== undefined ? String(raw.pdfPaperSize).trim() : s.pdfPaperSize;
    if (VALID_PDF_PAPER_SIZES.indexOf(rawPdfSize) === -1) {
      errors.push('Invalid PDF Paper Size / अमान्य PDF कागज़ आकार।');
    }
    var rawWm = String(raw.pdfWatermarkText !== undefined ? raw.pdfWatermarkText : s.pdfWatermarkText);
    if (rawWm.length > 80) {
      errors.push('PDF Watermark must be <= 80 characters / PDF वॉटरमार्क अधिकतम 80 अक्षर का हो सकता है।');
    }
    if (raw.fontScale !== undefined) {
      var fsCheckStr = String(raw.fontScale).trim().replace(/%$/, '');
      var fsCheckNum = Number(fsCheckStr);
      var fsValid = VALID_FONT_SCALES.indexOf(fsCheckStr) !== -1 || (isFinite(fsCheckNum) && fsCheckNum >= 0.85 && fsCheckNum <= 1.35);
      if (!fsValid) {
        errors.push('Invalid Font Scale (90/100/110/120) / अमान्य फ़ॉन्ट स्केल।');
      }
    }
    var rawBkRem = Number(raw.backupReminderDays !== undefined ? raw.backupReminderDays : s.backupReminderDays);
    if (VALID_BACKUP_REMINDER_OPTIONS.indexOf(rawBkRem) === -1) {
      errors.push('Backup Reminder must be 0, 7, 15, or 30 days / बैकअप रिमाइंडर 0, 7, 15 या 30 दिन होना चाहिए।');
    }

    return { ok: errors.length === 0, errors: errors, normalized: s };
  }

  function isHindi(lang) {
    return lang !== 'en';
  }

  function renderThemePreviewHtml(themeId, hi) {
    var card = THEME_CARDS[0];
    for (var i = 0; i < THEME_CARDS.length; i++) {
      if (THEME_CARDS[i].id === themeId) {
        card = THEME_CARDS[i];
        break;
      }
    }
    var p = card.preview;
    return (
      '<div class="tsj-theme-preview" data-preview-theme="' + esc(card.id) + '" style="background:' + p.bg + ';border-color:' + p.border + ';color:' + p.ink + '">' +
        '<div class="tsj-theme-preview-bar" style="background:' + p.card + ';border-bottom:1px solid ' + p.border + ';color:' + p.ink + '">' +
          '<span>ॐ ' + (hi ? 'लाइव प्रीव्यू — TSJ 9.0 वर्कस्पेस' : 'Live Preview — TSJ 9.0 Workspace') + '</span>' +
          '<span style="color:' + p.gold + '">' + esc(hi ? card.hi : card.en) + '</span>' +
        '</div>' +
        '<div class="tsj-theme-preview-body">' +
          '<div style="background:' + p.card + ';border:1px solid ' + p.border + ';border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px">' +
            '<div style="padding:4px 6px;border-radius:5px;background:' + p.alt + ';color:' + p.accent + ';font-weight:700">' + (hi ? 'डैशबोर्ड' : 'Dashboard') + '</div>' +
            '<div style="padding:4px 6px;color:' + p.ink + ';opacity:0.8">' + (hi ? 'कुंडली स्टूडियो' : 'Kundli Studio') + '</div>' +
            '<div style="padding:4px 6px;color:' + p.ink + ';opacity:0.8">' + (hi ? 'फलादेश 3.0' : 'Faladesh 3.0') + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px">' +
            '<div style="background:' + p.card + ';border:1px solid ' + p.border + ';border-radius:8px;padding:8px;display:flex;justify-content:space-between;align-items:center">' +
              '<div><strong style="color:' + p.ink + '">' + (hi ? 'लग्न कुंडली (D1) · शुद्ध चित्रपक्षीय' : 'Lagna Chart (D1) · True Citra') + '</strong>' +
              '<div style="font-size:11px;opacity:0.78">' + (hi ? 'महादशा: गुरु · अंतरदशा: शनि' : 'Mahadasha: Jupiter · Antardasha: Saturn') + '</div></div>' +
              '<span style="padding:3px 8px;border-radius:6px;background:' + p.gold + ';color:#141210;font-weight:700;font-size:11px">TSJ 9.0</span>' +
            '</div>' +
            '<div style="background:' + p.alt + ';border:1px solid ' + p.border + ';border-radius:8px;padding:6px 8px;display:flex;justify-content:space-between;font-size:11px">' +
              '<span>' + (hi ? 'सूर्य 14°22\' · मेष' : 'Sun 14°22\' · Aries') + '</span>' +
              '<span style="color:' + p.gold + '">' + (hi ? 'उच्च · शुभ' : 'Exalted · Strong') + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCategoryPanelHtml(catId, s, opts) {
    var hi = isHindi(s.language);
    var status = (opts && opts.appStatus) || {};
    var aiKeyStatus = (opts && opts.aiKeyStatus) || {};

    if (catId === 'appearance') {
      var cardsHtml = THEME_CARDS.map(function (tc) {
        var active = s.theme === tc.id ? ' active' : '';
        return (
          '<button type="button" class="tsj-theme-card' + active + '" data-tsj-theme-pick="' + esc(tc.id) + '" aria-pressed="' + (s.theme === tc.id ? 'true' : 'false') + '">' +
            '<div class="tsj-theme-swatch">' +
              tc.swatches.map(function (hex) { return '<span style="background:' + hex + '"></span>'; }).join('') +
            '</div>' +
            '<strong>' + esc(hi ? tc.hi : tc.en) + '</strong>' +
            '<span style="font-size:11.5px;opacity:0.8">' + esc(hi ? tc.descHi : tc.descEn) + '</span>' +
          '</button>'
        );
      }).join('');

      return (
        '<section class="tsj-settings-card" data-category-panel="appearance">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '01 · रूप-रंग एवं ग्लोबल थीम' : '01 · Appearance & Global Theme') + '</h2>' +
          '<p>' + (hi ? 'सभी स्क्रीन, चार्ट, ग्रंथालय, फलादेश 3.0 और TSJ 9.0 क्लासिक मोड पर तुरंत लागू' : 'Applies globally across all screens, charts, Granth Reader, Faladesh 3.0 & Classic Mode') + '</p></div></div>' +
          '<div class="tsj-theme-grid">' + cardsHtml + '</div>' +
          '<div id="tsjThemePreviewHost">' + renderThemePreviewHtml(s.theme, hi) + '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'त्वरित थीम नियंत्रण' : 'Quick Theme Actions') + '</strong>' +
            '<span>' + (hi ? 'चयनित थीम तुरंत लागू करें या डिफ़ॉल्ट पाराशर थीम पर रीसेट करें' : 'Apply selected theme immediately or reset to Parashara Classic') + '</span></div>' +
            '<div class="tsj-setting-control">' +
              '<button type="button" class="button button-primary" id="tsjApplyThemeBtn">' + (hi ? '✓ थीम लागू करें' : '✓ Apply Theme') + '</button>' +
              '<button type="button" class="button button-quiet" id="tsjResetThemeBtn">' + (hi ? '↺ थीम रीसेट' : '↺ Reset Theme') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'पठन आराम — फ़ॉन्ट आकार (Font Scale)' : 'Reading Comfort — Font Scale') + '</strong><span>' + (hi ? 'पूरे ऐप के अक्षरों का आकार 90% से 120% तक समायोजित करें' : 'Scale interface reading size globally (90%–120%)') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="fontScale" id="tsjFontScaleSelect">' +
              '<option value="90"' + (s.fontScale === '90' ? ' selected' : '') + '>' + (hi ? '90% (सघन / Compact)' : '90% (Compact)') + '</option>' +
              '<option value="100"' + (s.fontScale === '100' ? ' selected' : '') + '>' + (hi ? '100% (मानक / Default)' : '100% (Default)') + '</option>' +
              '<option value="110"' + (s.fontScale === '110' ? ' selected' : '') + '>' + (hi ? '110% (बड़ा / Comfortable)' : '110% (Comfortable)') + '</option>' +
              '<option value="120"' + (s.fontScale === '120' ? ' selected' : '') + '>' + (hi ? '120% (अति स्पष्ट / Large)' : '120% (Extra Large)') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'उच्च-कंट्रास्ट पठन मोड (High-Contrast Mode)' : 'High-Contrast Reading Mode') + '</strong><span>' + (hi ? 'लाइट, डार्क व पाराशर थीम में अधिक स्पष्ट अक्षर व गाढ़े बॉर्डर' : 'Sharper text contrast, bolder borders & clear focus rings across all themes') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="highContrastMode" id="tsjHighContrastToggle"' + (s.highContrastMode ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'language') {
      return (
        '<section class="tsj-settings-card" data-category-panel="language">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '02 · भाषा प्राथमिकताएँ' : '02 · Language Preferences') + '</h2>' +
          '<p>' + (hi ? 'इंटरफ़ेस, मेनू और ज्योतिष शब्दावली की भाषा चुनें' : 'Configure interface language and Devanagari display options') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'प्राथमिक भाषा (Primary Language)' : 'Primary Language') + '</strong><span>' + (hi ? 'हिंदी (डिफ़ॉल्ट) अथवा English' : 'Hindi default · English optional') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="language">' +
              '<option value="hi"' + (s.language === 'hi' ? ' selected' : '') + '>हिंदी (Hindi)</option>' +
              '<option value="en"' + (s.language === 'en' ? ' selected' : '') + '>English</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'द्विभाषी लेबल (Bilingual Labels)' : 'Bilingual Labels') + '</strong><span>' + (hi ? 'ग्रहों और योगों के साथ संस्कृत/अंग्रेज़ी दोनों नाम दिखाएँ' : 'Show Sanskrit/Hindi terms alongside English labels') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="bilingual_labels"' + (s.bilingual_labels ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'देवनागरी अंक (०-९)' : 'Devanagari Numerals (०-९)') + '</strong><span>' + (hi ? 'चार्ट और सारणी में देवनागरी अंकों का उपयोग करें' : 'Display Devanagari numerals in charts where supported') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="use_devanagari_numerals"' + (s.use_devanagari_numerals ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'chart') {
      return (
        '<section class="tsj-settings-card" data-category-panel="chart">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '03 · चार्ट प्राथमिकताएँ' : '03 · Chart Preferences') + '</h2>' +
          '<p>' + (hi ? 'उत्तर भारतीय, दक्षिण भारतीय व पाश्चात्य कुंडली शैली और दृश्य विकल्प' : 'North/South/Western style, pastel shading, double borders & glyphs') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'कुंडली शैली (Chart Style)' : 'Chart Style') + '</strong><span>' + (hi ? 'सभी वर्कस्पेस के लिए डिफ़ॉल्ट चार्ट लेआउट' : 'Default chart geometry across Kundli Studio & Classic Mode') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="chart_style">' +
              '<option value="north"' + (s.chart_style === 'north' ? ' selected' : '') + '>' + (hi ? 'उत्तर भारतीय (North Indian Diamond)' : 'North Indian (Diamond)') + '</option>' +
              '<option value="south"' + (s.chart_style === 'south' ? ' selected' : '') + '>' + (hi ? 'दक्षिण भारतीय (South Indian Square)' : 'South Indian (Square)') + '</option>' +
              '<option value="western"' + (s.chart_style === 'western' ? ' selected' : '') + '>' + (hi ? 'पाश्चात्य चक्र (Western Wheel)' : 'Western (Circular Wheel)') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'पेस्टल रंग छायांकन (Pastel Shading)' : 'Pastel Shading') + '</strong><span>' + (hi ? 'भावों व ग्रहों के लिए हल्का पाराशर-शैली पेस्टल शेडिंग' : 'Soft Parashara-style pastel tinting for houses & planets') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="chart_pastel"' + (s.chart_pastel ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डबल बॉर्डर फ़्रेम (Double Borders)' : 'Double Borders') + '</strong><span>' + (hi ? 'शास्त्रीय डबल-लाइन कुंडली बॉर्डर दिखाएँ' : 'Render classic double-line outer border on charts') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="chart_double_borders"' + (s.chart_double_borders ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'ग्रह संकेत / ग्लिफ़ (Planet Glyphs)' : 'Planet Glyphs / Labels') + '</strong><span>' + (hi ? 'चार्ट के भीतर ग्रहों का प्रदर्शन रूप' : 'Planet notation displayed inside chart houses') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="chart_glyphs">' +
              '<option value="devanagari"' + (s.chart_glyphs === 'devanagari' ? ' selected' : '') + '>' + (hi ? 'देवनागरी संक्षिप्त (सू, चं, मं…)' : 'Devanagari (सू, चं, मं…)') + '</option>' +
              '<option value="english"' + (s.chart_glyphs === 'english' ? ' selected' : '') + '>' + (hi ? 'अंग्रेज़ी संक्षिप्त (Su, Mo, Ma…)' : 'English Abbrev (Su, Mo, Ma…)') + '</option>' +
              '<option value="symbols"' + (s.chart_glyphs === 'symbols' ? ' selected' : '') + '>' + (hi ? 'ज्योतिष ग्लिफ़ (☉ ☽ ♂ ☿…)' : 'Astrological Glyphs (☉ ☽ ♂ ☿…)') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'अंश, वक्री (R) व अस्त (C) चिह्न' : 'Show Degrees, Retrograde & Combustion') + '</strong><span>' + (hi ? 'चार्ट में प्रत्येक ग्रह के साथ अंश और अवस्था दिखाएँ' : 'Display degree values alongside planet markers') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="chart_show_degrees"' + (s.chart_show_degrees ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट भारतीय कुंडली शैली (Default Chart Style)' : 'Default Indian Chart Style') + '</strong><span>' + (hi ? 'उत्तर भारतीय, दक्षिण भारतीय या पूर्वी भारतीय चक्र' : 'Choose North, South, or East Indian chart format') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="defaultChartStyle">' +
              '<option value="north"' + (s.defaultChartStyle === 'north' ? ' selected' : '') + '>' + (hi ? 'उत्तर भारतीय (North Indian)' : 'North Indian') + '</option>' +
              '<option value="south"' + (s.defaultChartStyle === 'south' ? ' selected' : '') + '>' + (hi ? 'दक्षिण भारतीय (South Indian)' : 'South Indian') + '</option>' +
              '<option value="east"' + (s.defaultChartStyle === 'east' ? ' selected' : '') + '>' + (hi ? 'पूर्वी भारतीय (East Indian)' : 'East Indian') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'चार्ट में ग्रह अंश दिखाएँ (Planet Degrees)' : 'Show Planet Degrees in Chart') + '</strong><span>' + (hi ? 'कुंडली के भावों में प्रत्येक ग्रह का स्पष्ट अंश प्रदर्शित करें' : 'Render planetary degree values inside chart houses') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="showPlanetDegreesInChart"' + (s.showPlanetDegreesInChart ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'वक्री (R) व अस्त (C) बैज दिखाएँ' : 'Show Retrograde & Combust Badges') + '</strong><span>' + (hi ? 'चार्ट व तालिका में वक्री (व) और अस्त (अ) संकेत बैज दिखाएँ' : 'Highlight retrograde (R) and combust (C) planetary states') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="showRetroCombustBadges"' + (s.showRetroCombustBadges ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'kundli') {
      return (
        '<section class="tsj-settings-card" data-category-panel="kundli">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '04 · कुंडली प्राथमिकताएँ' : '04 · Kundli Preferences') + '</h2>' +
          '<p>' + (hi ? 'वर्ग चार्ट समूह, सक्रिय कुंडली और कारक हाइलाइट्स' : 'Default varga set, auto-open behavior & vital strips') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट वर्ग चार्ट (Default Vargas)' : 'Default Divisional Charts') + '</strong><span>' + (hi ? 'कुंडली स्टूडियो में तुरंत लोड होने वाले वर्ग' : 'Divisional charts prioritized on Kundli load') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="kundli_default_vargas">' +
              '<option value="D1,D2,D9,D10,D30"' + (s.kundli_default_vargas === 'D1,D2,D9,D10,D30' ? ' selected' : '') + '>D1, D2, D9, D10, D30 (Core)</option>' +
              '<option value="D1,D9,D10"' + (s.kundli_default_vargas === 'D1,D9,D10' ? ' selected' : '') + '>D1, D9, D10 (Essential)</option>' +
              '<option value="SHODASHVARGA"' + (s.kundli_default_vargas === 'SHODASHVARGA' ? ' selected' : '') + '>' + (hi ? 'संपूर्ण षोडशवर्ग (All 16 Vargas)' : 'Full Shodashvarga (16 Vargas)') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'अंतिम कुंडली स्वतः खोलें' : 'Auto-open Last Active Kundli') + '</strong><span>' + (hi ? 'ऐप खुलने पर पिछली देखी गई कुंडली तैयार रखें' : 'Restore the most recently viewed chart on launch') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="kundli_auto_open_last"' + (s.kundli_auto_open_last ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'मुख्य कुंडली सारांश पट्टी (Vital Strip)' : 'Show Kundli Vital Strip') + '</strong><span>' + (hi ? 'लग्न, राशि, नक्षत्र, चरण और वर्तमान दशा शीर्ष पर दिखाएँ' : 'Pin Lagna, Moon sign, Nakshatra & active Dasha at top') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="kundli_show_vital_strip"' + (s.kundli_show_vital_strip ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'योगकारक / मारक हाइलाइट' : 'Highlight Yogakaraka & Maraka') + '</strong><span>' + (hi ? 'ग्रह तालिका में लग्न अनुसार शुभ/अशुभ कारक चिह्नित करें' : 'Color-badge functional benefics and malefics per Lagna') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="kundli_highlight_karakas"' + (s.kundli_highlight_karakas ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'calculation') {
      return (
        '<section class="tsj-settings-card" data-category-panel="calculation">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '05 · गणना एवं अयनांश प्राथमिकताएँ' : '05 · Calculation Preferences') + '</h2>' +
          '<p>' + (hi ? 'Swiss Ephemeris गणना मानक — सभी नई व पुनःगणित कुंडलियों पर लागू' : 'Swiss Ephemeris calculation standards applied across chart computations') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'अयनांश (Ayanamsa)' : 'Ayanamsa') + '</strong><span>' + (hi ? 'शुद्ध चित्रपक्षीय (True Citra) डिफ़ॉल्ट' : 'Sidereal reference frame (True Citra default)') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="default_ayanamsa">' +
              '<option value="true_citra"' + (s.default_ayanamsa === 'true_citra' ? ' selected' : '') + '>शुद्ध चित्रपक्षीय (True Citra)</option>' +
              '<option value="lahiri"' + (s.default_ayanamsa === 'lahiri' ? ' selected' : '') + '>लहरी (Lahiri / Chitrapaksha)</option>' +
              '<option value="raman"' + (s.default_ayanamsa === 'raman' ? ' selected' : '') + '>B.V. Raman</option>' +
              '<option value="kp"' + (s.default_ayanamsa === 'kp' ? ' selected' : '') + '>KP (Krishnamurti)</option>' +
              '<option value="yukteshwar"' + (s.default_ayanamsa === 'yukteshwar' ? ' selected' : '') + '>Sri Yukteshwar</option>' +
              '<option value="fagan_bradley"' + (s.default_ayanamsa === 'fagan_bradley' ? ' selected' : '') + '>Fagan–Bradley</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'राहु-केतु गणना (Node Mode)' : 'Node Mode (Rahu / Ketu)') + '</strong><span>' + (hi ? 'स्पष्ट (True) या मध्यम (Mean) नोड' : 'True (Osculating) or Mean lunar nodes') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="node_mode">' +
              '<option value="true"' + (s.node_mode === 'true' ? ' selected' : '') + '>' + (hi ? 'स्पष्ट राहु-केतु (True Node)' : 'True Node') + '</option>' +
              '<option value="mean"' + (s.node_mode === 'mean' ? ' selected' : '') + '>' + (hi ? 'मध्यम राहु-केतु (Mean Node)' : 'Mean Node') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'राशि चक्र (Zodiac Mode)' : 'Zodiac Mode') + '</strong><span>' + (hi ? 'वैदिक ज्योतिष के लिए निरयन (Sidereal) मानक' : 'Sidereal (Nirayana) is the Vedic standard') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="zodiac_mode">' +
              '<option value="sidereal"' + (s.zodiac_mode === 'sidereal' ? ' selected' : '') + '>' + (hi ? 'निरयन (Sidereal)' : 'Sidereal') + '</option>' +
              '<option value="tropical"' + (s.zodiac_mode === 'tropical' ? ' selected' : '') + '>' + (hi ? 'सायन (Tropical)' : 'Tropical') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'भाव प्रणाली (House System)' : 'House System') + '</strong><span>' + (hi ? 'राशि-भाव या श्रीपति/प्लासिडस भाव चलित' : 'House cusp calculation convention') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="house_system">' +
              '<option value="whole_sign"' + (s.house_system === 'whole_sign' ? ' selected' : '') + '>' + (hi ? 'पूर्ण राशि भाव (Whole Sign)' : 'Whole Sign') + '</option>' +
              '<option value="sripati"' + (s.house_system === 'sripati' ? ' selected' : '') + '>' + (hi ? 'श्रीपति भाव चलित (Sripati)' : 'Sripati') + '</option>' +
              '<option value="equal"' + (s.house_system === 'equal' ? ' selected' : '') + '>' + (hi ? 'समान भाव (Equal House)' : 'Equal House') + '</option>' +
              '<option value="placidus"' + (s.house_system === 'placidus' ? ' selected' : '') + '>Placidus (KP)</option>' +
              '<option value="koch"' + (s.house_system === 'koch' ? ' selected' : '') + '>Koch</option>' +
            '</select></div>' +
          '</div>' +
      '<div class="tsj-setting-row">' +
        '<div class="tsj-setting-label"><strong>' + (hi ? 'गुलिक / मांदी गणना विधि (Parashara)' : 'Gulika / Mandi Calculation Mode') + '</strong><span>' + (hi ? 'दिन-रात्रि अष्टमांश के प्रारंभ, मध्य या अंत से' : 'Start, middle, or end of Saturn/Gulika segment') + '</span></div>' +
        '<div class="tsj-setting-control"><select data-setting-key="gulika_mode">' +
          '<option value="parashara_start"' + (s.gulika_mode === 'parashara_start' ? ' selected' : '') + '>' + (hi ? 'पाराशरी प्रारंभ (Parashara Start)' : 'Parashara Start') + '</option>' +
          '<option value="middle"' + (s.gulika_mode === 'middle' ? ' selected' : '') + '>' + (hi ? 'अष्टमांश मध्य (Middle)' : 'Segment Middle') + '</option>' +
          '<option value="end"' + (s.gulika_mode === 'end' ? ' selected' : '') + '>' + (hi ? 'अष्टमांश अंत (End)' : 'Segment End') + '</option>' +
        '</select></div>' +
      '</div>' +
      '<div class="tsj-setting-row">' +
        '<div class="tsj-setting-label"><strong>' + (hi ? 'ग्रह अस्त ऑर्ब विधि (Combustion Orb)' : 'Combustion Orb Standard') + '</strong><span>' + (hi ? 'सूर्य से ग्रह अस्त होने का अंश मानक' : 'Degree orb standard for planetary combustion') + '</span></div>' +
        '<div class="tsj-setting-control"><select data-setting-key="combustion_orb_mode">' +
          '<option value="parashari"' + (s.combustion_orb_mode === 'parashari' ? ' selected' : '') + '>' + (hi ? 'पाराशरी मानक' : 'Parashari Standard') + '</option>' +
          '<option value="surya_siddhanta"' + (s.combustion_orb_mode === 'surya_siddhanta' ? ' selected' : '') + '>' + (hi ? 'सूर्य सिद्धांत' : 'Surya Siddhanta') + '</option>' +
        '</select></div>' +
      '</div>' +
      '<div class="tsj-setting-row">' +
        '<div class="tsj-setting-label"><strong>' + (hi ? 'गण्डान्त, मृत्यु भाग एवं ग्रह युद्ध चेतावनी' : 'Show Gandanta, Mrityu Bhaga & Graha Yuddha') + '</strong><span>' + (hi ? 'पराशर क्लासिक मोड में विशेष खगोलीय पट्टी दिखाएँ' : 'Display special astronomical alerts strip in Classic Mode') + '</span></div>' +
        '<div class="tsj-setting-control"><label class="tsj-switch"><input type="checkbox" data-setting-key="show_gandanta_mrityubhaga"' + (toBool(s.show_gandanta_mrityubhaga, true) ? ' checked' : '') + '><span class="tsj-slider"></span></label></div>' +
      '</div>' +
      '<div class="tsj-setting-row">' +
        '<div class="tsj-setting-label"><strong>' + (hi ? 'अप्रकाश उपग्रह एवं 64वां नवमांश दिखाएँ' : 'Show Aprakasha Upagrahas & 64th Navamsha') + '</strong><span>' + (hi ? 'धूम, व्यतिपात, परिवेश, इन्द्रचाप, उपकेतु व 22वां द्रेष्काण' : 'Dhuma, Vyatipata, Parivesha, Indrachapa, Upaketu & 22nd D3') + '</span></div>' +
        '<div class="tsj-setting-control"><label class="tsj-switch"><input type="checkbox" data-setting-key="show_upagrahas"' + (toBool(s.show_upagrahas, true) ? ' checked' : '') + '><span class="tsj-slider"></span></label></div>' +
      '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट टाइम ज़ोन (IANA Timezone)' : 'Default IANA Timezone') + '</strong><span>' + (hi ? 'IANA प्रारूप (जैसे Asia/Kolkata)' : 'IANA timezone identifier (e.g. Asia/Kolkata)') + '</span></div>' +
            '<div class="tsj-setting-control"><input type="text" data-setting-key="default_timezone" maxlength="80" value="' + esc(s.default_timezone) + '" placeholder="Asia/Kolkata"></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट जन्म शहर (Default Birth City)' : 'Default Birth City') + '</strong><span>' + (hi ? 'नई कुंडली व दैनिक पंचांग के लिए पूर्व-भरा शहर' : 'Pre-filled city for new Kundli & daily Panchang') + '</span></div>' +
            '<div class="tsj-setting-control"><input type="text" data-setting-key="defaultCityName" maxlength="120" value="' + esc(s.defaultCityName) + '" placeholder="Guna, Madhya Pradesh"></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट अक्षांश व देशांतर (Lat / Lon)' : 'Default City Latitude & Longitude') + '</strong><span>' + (hi ? 'दशमलव अंश (गुना: 24.6468, 77.3112)' : 'Decimal degrees (Guna: 24.6468, 77.3112)') + '</span></div>' +
            '<div class="tsj-setting-control">' +
              '<input type="number" step="0.0001" min="-90" max="90" data-setting-key="defaultCityLat" value="' + esc(s.defaultCityLat) + '" placeholder="24.6468" style="min-width:110px" aria-label="Latitude">' +
              '<input type="number" step="0.0001" min="-180" max="180" data-setting-key="defaultCityLon" value="' + esc(s.defaultCityLon) + '" placeholder="77.3112" style="min-width:110px" aria-label="Longitude">' +
            '</div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट UTC ऑफ़सेट (Timezone Offset)' : 'Default Timezone Offset') + '</strong><span>' + (hi ? 'भारतीय मानक समय हेतु +05:30' : 'UTC offset format (e.g. +05:30 for IST)') + '</span></div>' +
            '<div class="tsj-setting-control"><input type="text" data-setting-key="defaultTimezone" maxlength="80" value="' + esc(s.defaultTimezone) + '" placeholder="+05:30" style="min-width:120px"></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'dasha') {
      return (
        '<section class="tsj-settings-card" data-category-panel="dasha">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '06 · दशा प्राथमिकताएँ' : '06 · Dasha Preferences') + '</h2>' +
          '<p>' + (hi ? 'विंशोत्तरी, योगिनी, वर्ष लंबाई और स्तर प्रदर्शन' : 'Default Dasha system, year length & active period display') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'प्राथमिक दशा प्रणाली' : 'Default Dasha System') + '</strong><span>' + (hi ? 'कुंडली खुलने पर डिफ़ॉल्ट दशा तालिका' : 'Primary dasha system loaded in Dasha & Classic panels') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="dasha_system">' +
              '<option value="vimshottari"' + (s.dasha_system === 'vimshottari' ? ' selected' : '') + '>' + (hi ? 'विंशोत्तरी दशा (120 वर्ष)' : 'Vimshottari (120 yrs)') + '</option>' +
              '<option value="yogini"' + (s.dasha_system === 'yogini' ? ' selected' : '') + '>' + (hi ? 'योगिनी दशा (36 वर्ष)' : 'Yogini (36 yrs)') + '</option>' +
              '<option value="ashtottari"' + (s.dasha_system === 'ashtottari' ? ' selected' : '') + '>' + (hi ? 'अष्टोत्तरी दशा (108 वर्ष)' : 'Ashtottari (108 yrs)') + '</option>' +
              '<option value="chara"' + (s.dasha_system === 'chara' ? ' selected' : '') + '>' + (hi ? 'जैमिनी चर दशा' : 'Jaimini Chara Dasha') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'दशा वर्ष अवधि (Year Length)' : 'Dasha Year Length') + '</strong><span>' + (hi ? 'सौर 365.25 दिन (मानक) या सावन 360 दिन' : 'Solar 365.25 days (standard) or Savana 360 days') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="dasha_year_length">' +
              '<option value="365.25"' + (s.dasha_year_length === '365.25' ? ' selected' : '') + '>365.25 ' + (hi ? 'दिन (सौर मानक)' : 'days (Julian/Solar)') + '</option>' +
              '<option value="365.2425"' + (s.dasha_year_length === '365.2425' ? ' selected' : '') + '>365.2425 ' + (hi ? 'दिन (ग्रेगोरियन)' : 'days (Gregorian)') + '</option>' +
              '<option value="360"' + (s.dasha_year_length === '360' ? ' selected' : '') + '>360 ' + (hi ? 'दिन (सावन वर्ष)' : 'days (Savana)') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'दशा स्तर गहराई (Default Depth)' : 'Default Dasha Depth') + '</strong><span>' + (hi ? 'महादशा, अंतरदशा और प्रत्यंतरदशा विस्तार' : 'Levels expanded by default in Dasha tree') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="dasha_depth">' +
              '<option value="md_ad_pd"' + (s.dasha_depth === 'md_ad_pd' ? ' selected' : '') + '>' + (hi ? 'MD → AD → PD (3 स्तर)' : 'MD → AD → PD (3 Levels)') + '</option>' +
              '<option value="md_ad"' + (s.dasha_depth === 'md_ad' ? ' selected' : '') + '>' + (hi ? 'MD → AD (2 स्तर)' : 'MD → AD (2 Levels)') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'वर्तमान सक्रिय दशा हाइलाइट करें' : 'Auto-highlight Current Period') + '</strong><span>' + (hi ? 'आज की तिथि के अनुसार चल रही MD/AD/PD को स्वर्ण रंग में दिखाएँ' : 'Highlight active MD/AD/PD based on today\'s date') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="dasha_highlight_current"' + (s.dasha_highlight_current ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'report') {
      return (
        '<section class="tsj-settings-card" data-category-panel="report">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '07 · रिपोर्ट एवं PDF प्राथमिकताएँ' : '07 · Report Preferences') + '</h2>' +
          '<p>' + (hi ? 'तीन-पृष्ठीय फलादेश PDF, बृहत् कुंडली और संस्था हेडर' : '3-Page Verified Faladesh PDF, Brihat Kundli & header branding') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'रिपोर्ट भाषा (Report Language)' : 'Report Language') + '</strong><span>' + (hi ? 'PDF और प्रिंट प्रीव्यू की डिफ़ॉल्ट भाषा' : 'Default language for generated PDF reports') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="report_language">' +
              '<option value="hi"' + (s.report_language === 'hi' ? ' selected' : '') + '>हिंदी (Devanagari)</option>' +
              '<option value="en"' + (s.report_language === 'en' ? ' selected' : '') + '>English</option>' +
              '<option value="bilingual"' + (s.report_language === 'bilingual' ? ' selected' : '') + '>' + (hi ? 'द्विभाषी (Hindi + English)' : 'Bilingual (Hindi + English)') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट रिपोर्ट टेम्पलेट' : 'Default PDF Template') + '</strong><span>' + (hi ? 'रिपोर्ट स्टूडियो में पूर्व-चयनित प्रारूप' : 'Pre-selected report format in Report Studio') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="report_default_template">' +
              '<option value="faladesh_3page"' + (s.report_default_template === 'faladesh_3page' ? ' selected' : '') + '>' + (hi ? 'प्रमाणित फलादेश 3-पृष्ठ PDF' : 'Verified Faladesh 3-Page PDF') + '</option>' +
              '<option value="brihat_kundli"' + (s.report_default_template === 'brihat_kundli' ? ' selected' : '') + '>' + (hi ? 'बृहत् कुंडली रिपोर्ट' : 'Brihat Kundli Full Report') + '</option>' +
              '<option value="parashara_classic"' + (s.report_default_template === 'parashara_classic' ? ' selected' : '') + '>' + (hi ? 'पाराशर क्लासिक वर्कशीट प्रिंट' : 'Parashara Classic Worksheet Print') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'संस्थान / ज्योतिषी हेडर नाम' : 'Kendra / Astrologer Header') + '</strong><span>' + (hi ? 'प्रत्येक PDF रिपोर्ट के शीर्ष पर मुद्रित होगा' : 'Printed at the top of generated client PDFs') + '</span></div>' +
            '<div class="tsj-setting-control"><input type="text" data-setting-key="report_header_name" maxlength="100" value="' + esc(s.report_header_name) + '"></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'कागज़ आकार (Paper Size)' : 'Paper Size') + '</strong><span>A4 (210×297mm) / US Letter</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="report_paper_size">' +
              '<option value="A4"' + (s.report_paper_size === 'A4' ? ' selected' : '') + '>A4 (Standard India)</option>' +
              '<option value="Letter"' + (s.report_paper_size === 'Letter' ? ' selected' : '') + '>US Letter</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'शास्त्र संदर्भ एवं स्वास्थ्य अस्वीकरण शामिल करें' : 'Include Sutra Provenance & Disclaimer') + '</strong><span>' + (hi ? 'प्रमाणित सूत्र स्रोत व चिकित्सा-अस्वीकरण फुटर जोड़ें' : 'Attach source provenance and non-medical health disclaimer') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="report_include_provenance"' + (s.report_include_provenance ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'PDF प्रिंट कागज़ आकार (PDF Paper Size)' : 'PDF Print Paper Size') + '</strong><span>' + (hi ? 'A4 (भारतीय मानक) अथवा US Letter' : 'Paper format for exported client PDFs') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="pdfPaperSize">' +
              '<option value="A4"' + (s.pdfPaperSize === 'A4' ? ' selected' : '') + '>A4 (210×297 mm)</option>' +
              '<option value="Letter"' + (s.pdfPaperSize === 'Letter' ? ' selected' : '') + '>US Letter (8.5×11 in)</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'PDF में शास्त्रीय श्लोक संदर्भ जोड़ें' : 'Include Shloka Citations in PDF') + '</strong><span>' + (hi ? 'बृहत् पाराशर, फलदीपिका आदि के अध्याय व श्लोक संदर्भ प्रिंट करें' : 'Print classical scripture citations alongside predictions') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="pdfIncludeShlokaCitations"' + (s.pdfIncludeShlokaCitations ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'PDF में पंडित जी संपर्क / QR कोड जोड़ें' : 'Include Pandit Ji QR / Contact Footer') + '</strong><span>' + (hi ? 'रिपोर्ट के अंतिम पृष्ठ पर परामर्श संपर्क व QR बॉक्स दिखाएँ' : 'Add Kendra contact & QR block to exported PDFs') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="pdfIncludePanditQr"' + (s.pdfIncludePanditQr ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'PDF वॉटरमार्क टेक्स्ट (वैकल्पिक)' : 'PDF Watermark Text (Optional)') + '</strong><span>' + (hi ? 'प्रत्येक पृष्ठ के पीछे हल्का वॉटरमार्क (खाली छोड़ने पर बंद)' : 'Subtle background watermark on PDF pages (leave blank for none)') + '</span></div>' +
            '<div class="tsj-setting-control"><input type="text" data-setting-key="pdfWatermarkText" maxlength="80" value="' + esc(s.pdfWatermarkText) + '" placeholder="' + (hi ? 'जैसे: श्री जी ज्योतिष केंद्र' : 'e.g. Shree Ji Jyotish Kendra') + '"></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'client') {
      return (
        '<section class="tsj-settings-card" data-category-panel="client">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '08 · जातक एवं डेटा प्राथमिकताएँ' : '08 · Client / Data Preferences') + '</h2>' +
          '<p>' + (hi ? 'जातक सूची क्रम, नोट्स ऑटो-सेव और सुरक्षित रिकॉर्ड प्रबंधन' : 'Client list sorting, note auto-save & safe deletion guards') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'जातक सूची क्रम (Default Sort)' : 'Default Client Sort') + '</strong><span>' + (hi ? 'जातक रिकॉर्ड खोलने पर क्रम' : 'Ordering applied in Clients & Kundli directory') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="client_default_sort">' +
              '<option value="updated_desc"' + (s.client_default_sort === 'updated_desc' ? ' selected' : '') + '>' + (hi ? 'नवीनतम अपडेट पहले' : 'Recently Updated First') + '</option>' +
              '<option value="name_asc"' + (s.client_default_sort === 'name_asc' ? ' selected' : '') + '>' + (hi ? 'नाम के अनुसार (A–Z)' : 'Name (A–Z)') + '</option>' +
              '<option value="created_desc"' + (s.client_default_sort === 'created_desc' ? ' selected' : '') + '>' + (hi ? 'नवीनतम निर्मित पहले' : 'Newest Created First') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'परामर्श नोट्स ऑटो-सेव' : 'Auto-save Consultation Notes') + '</strong><span>' + (hi ? 'नेविगेशन से पहले जातक नोट्स सुरक्षित रखें' : 'Prevent unsaved note loss when switching modules') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="client_autosave_notes"' + (s.client_autosave_notes ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'रिकॉर्ड हटाने से पहले पुष्टि (Confirm Delete)' : 'Require Delete Confirmation') + '</strong><span>' + (hi ? 'जातक या कुंडली हटाने पर सुरक्षा संवाद दिखाएँ' : 'Always prompt before archiving or deleting client records') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="client_confirm_delete"' + (s.client_confirm_delete ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट जन्म स्थान संकेत' : 'Default Birth Place Hint') + '</strong><span>' + (hi ? 'नई कुंडली फ़ॉर्म में त्वरित शहर सुझाव' : 'Quick default city reference for new Kundli entries') + '</span></div>' +
            '<div class="tsj-setting-control"><input type="text" data-setting-key="client_default_place" maxlength="100" value="' + esc(s.client_default_place) + '"></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'गोपनीयता मोड — डैशबोर्ड पर दक्षिणा छिपाएँ' : 'Client Privacy Mode — Hide Dakshina on Dashboard') + '</strong><span>' + (hi ? 'जातक के सामने स्क्रीन साझा करते समय कुल दक्षिणा राशि छिपाकर रखें' : 'Mask fee/dakshina totals on the dashboard during live consultations') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="hideDakshinaOnDashboard"' + (s.hideDakshinaOnDashboard ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट परामर्श दक्षिणा (₹)' : 'Default Consultation Fee / Dakshina (₹)') + '</strong><span>' + (hi ? 'नए परामर्श रिकॉर्ड में पूर्व-भरी दक्षिणा राशि (जैसे ₹501)' : 'Pre-filled fee amount for new consultations (e.g. 501)') + '</span></div>' +
            '<div class="tsj-setting-control"><input type="number" min="0" max="1000000" step="1" data-setting-key="defaultDakshinaAmount" value="' + esc(s.defaultDakshinaAmount) + '" style="min-width:120px"></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट फ़ॉलो-अप अंतराल (Follow-up Days)' : 'Default Follow-up Reminder (Days)') + '</strong><span>' + (hi ? 'परामर्श के कितने दिन बाद जातक से पुनः संपर्क याद दिलाएँ' : 'Default follow-up interval after a consultation') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="defaultFollowupDays">' +
              '<option value="7"' + (Number(s.defaultFollowupDays) === 7 ? ' selected' : '') + '>' + (hi ? '7 दिन (1 सप्ताह)' : '7 Days (1 Week)') + '</option>' +
              '<option value="15"' + (Number(s.defaultFollowupDays) === 15 ? ' selected' : '') + '>' + (hi ? '15 दिन (पखवाड़ा / डिफ़ॉल्ट)' : '15 Days (Default)') + '</option>' +
              '<option value="30"' + (Number(s.defaultFollowupDays) === 30 ? ' selected' : '') + '>' + (hi ? '30 दिन (1 माह)' : '30 Days (1 Month)') + '</option>' +
            '</select></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'ai') {
      var hasKeyLabel = aiKeyStatus[s.ai_provider]
        ? (hi ? '✓ एन्क्रिप्टेड कुंजी सहेजी गई है' : '✓ Encrypted key saved')
        : (hi ? 'कोई ऑनलाइन कुंजी सहेजी नहीं गई (ऑफ़लाइन मोड)' : 'No online key saved (Offline mode)');
      return (
        '<section class="tsj-settings-card" data-category-panel="ai">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '09 · AI सहायक प्राथमिकताएँ' : '09 · AI Assistant Preferences') + '</h2>' +
          '<p>' + (hi ? '100% ऑफ़लाइन डिफ़ॉल्ट · वैकल्पिक एन्क्रिप्टेड ऑनलाइन API कुंजी (Electron safeStorage)' : '100% Offline by default · Optional encrypted API key via Electron safeStorage') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'ऑफ़लाइन-प्रथम डिफ़ॉल्ट मोड (Offline Default)' : 'Offline-First Default Mode') + '</strong><span>' + (hi ? 'ड्राफ्ट व फलादेश सारांश स्थानीय सूत्र-इंजन से तैयार करें; बिना अनुमति डेटा बाहर न जाए' : 'Use local rule-based drafting by default with zero outbound traffic') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="ai_offline_default"' + (s.ai_offline_default ? ' checked' : '') + '> ' + (hi ? 'ऑफ़लाइन डिफ़ॉल्ट' : 'Offline Default') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'PII गोपनीयता फ़िल्टर (Privacy Guard)' : 'PII Redaction Guard') + '</strong><span>' + (hi ? 'ऑनलाइन AI अनुरोध से पहले जातक का नाम, फ़ोन व ईमेल स्वतः हटाएँ' : 'Strip client name, phone & email before any optional online AI request') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="ai_pii_redaction"' + (s.ai_pii_redaction ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'वैकल्पिक ऑनलाइन AI प्रदाता व एन्क्रिप्टेड API Key' : 'Optional Online AI Provider & Encrypted Key') + '</strong><span id="tsjAiKeyStatusText">' + esc(hasKeyLabel) + '</span></div>' +
            '<div class="tsj-setting-control">' +
              '<select data-setting-key="ai_provider" id="tsjAiProviderSelect" style="min-width:130px">' +
                '<option value="gemini"' + (s.ai_provider === 'gemini' ? ' selected' : '') + '>Google Gemini</option>' +
                '<option value="openai"' + (s.ai_provider === 'openai' ? ' selected' : '') + '>OpenAI</option>' +
                '<option value="anthropic"' + (s.ai_provider === 'anthropic' ? ' selected' : '') + '>Anthropic</option>' +
              '</select>' +
              '<input type="password" id="tsjAiApiKeyInput" placeholder="' + (hi ? 'API Key पेस्ट करें (वैकल्पिक)' : 'Paste API Key (optional)') + '" autocomplete="off" style="min-width:180px">' +
              '<button type="button" class="button button-primary" id="tsjSaveAiKeyBtn">' + (hi ? 'कुंजी सेव' : 'Save Key') + '</button>' +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'storage') {
      return (
        '<section class="tsj-settings-card" data-category-panel="storage">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '10 · स्टोरेज, बैकअप एवं सुरक्षा' : '10 · Storage, Backup & Security') + '</h2>' +
          '<p>' + (hi ? 'स्थानीय SQLite डेटाबेस बैकअप, रिस्टोर, Integrity जाँच और ऐप PIN लॉक' : 'Local SQLite backup, restore, integrity verification & App PIN lock') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डेटाबेस बैकअप एवं रिस्टोर' : 'Database Backup & Restore') + '</strong><span>' + (hi ? 'सभी जातक, कुंडली, परामर्श और सूत्र रिकॉर्ड सुरक्षित रखें' : 'Export or restore complete SQLite database safely') + '</span></div>' +
            '<div class="tsj-setting-control">' +
              '<button type="button" class="button button-primary" id="tsjExportBackupBtn">⇩ ' + (hi ? 'बैकअप एक्सपोर्ट करें' : 'Export Backup') + '</button>' +
              '<button type="button" class="button button-quiet" id="tsjRestoreBackupBtn">↥ ' + (hi ? 'बैकअप रिस्टोर करें' : 'Restore Backup') + '</button>' +
              '<button type="button" class="button button-quiet" id="tsjVerifyDbBtn">✓ ' + (hi ? 'DB Integrity जाँच' : 'DB Integrity Check') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'ऐप PIN लॉक (4–12 अंक)' : 'App PIN Lock (4–12 digits)') + '</strong><span>' + (hi ? 'स्थानीय डेटाबेस में scrypt हैश के साथ सुरक्षित' : 'Stored securely via scrypt hash in local SQLite') + '</span></div>' +
            '<div class="tsj-setting-control">' +
              '<input type="password" id="tsjAppPinInput" maxlength="12" placeholder="' + (hi ? 'नया PIN (4–12 अंक)' : 'New PIN (4–12 digits)') + '" style="min-width:155px">' +
              '<button type="button" class="button button-primary" id="tsjSavePinBtn">' + (hi ? 'PIN सेव' : 'Set PIN') + '</button>' +
              '<button type="button" class="button button-quiet" id="tsjClearPinBtn">' + (hi ? 'PIN हटाएँ' : 'Clear PIN') + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'त्वरित जातक JSON बैकअप (1-Click Export)' : '1-Click All Clients JSON Backup') + '</strong><span>' + (hi ? 'सभी सहेजे गए जातकों की सुरक्षित JSON फ़ाइल तुरंत डाउनलोड करें' : 'Download a clean JSON backup of all saved clients in one click') + '</span></div>' +
            '<div class="tsj-setting-control">' +
              '<button type="button" class="button button-primary" id="tsjExportAllClientsJsonBtn" data-settings-action="export-all-clients-json">⇩ सभी जातक बैकअप (JSON)</button>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'ऑटो-बैकअप रिमाइंडर (Auto-Backup Reminder)' : 'Auto-Backup Reminder Schedule') + '</strong><span>' + (hi ? 'बैकअप याद दिलाने की अवधि चुनें (0 = बंद)' : 'Remind to back up client records periodically (0 = Off)') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="backupReminderDays">' +
              '<option value="0"' + (Number(s.backupReminderDays) === 0 ? ' selected' : '') + '>' + (hi ? 'बंद (Off)' : 'Off (0 Days)') + '</option>' +
              '<option value="7"' + (Number(s.backupReminderDays) === 7 ? ' selected' : '') + '>' + (hi ? 'हर 7 दिन' : 'Every 7 Days') + '</option>' +
              '<option value="15"' + (Number(s.backupReminderDays) === 15 ? ' selected' : '') + '>' + (hi ? 'हर 15 दिन (डिफ़ॉल्ट)' : 'Every 15 Days (Default)') + '</option>' +
              '<option value="30"' + (Number(s.backupReminderDays) === 30 ? ' selected' : '') + '>' + (hi ? 'हर 30 दिन' : 'Every 30 Days') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'कस्टम बैकअप अंतराल (दिन)' : 'Custom Backup Interval (Days)') + '</strong><span>' + (hi ? '1 से 365 दिन के बीच' : 'Custom database backup reminder days (1–365)') + '</span></div>' +
            '<div class="tsj-setting-control"><input type="number" min="1" max="365" data-setting-key="backup_reminder_days" value="' + esc(s.backup_reminder_days) + '" style="min-width:110px"></div>' +
          '</div>' +
        '</section>'
      );
    }

    if (catId === 'application') {
      return (
        '<section class="tsj-settings-card" data-category-panel="application">' +
          '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '11 · एप्लिकेशन प्राथमिकताएँ' : '11 · Application Preferences') + '</h2>' +
          '<p>' + (hi ? 'डिफ़ॉल्ट स्टार्टअप वर्कस्पेस मोड (Shreeji आधुनिक / TSJ 9.0 क्लासिक 6-पैनल)' : 'Default startup workspace mode and desktop density controls') + '</p></div></div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'डिफ़ॉल्ट वर्कस्पेस मोड (Default Mode)' : 'Default Startup Mode') + '</strong><span>' + (hi ? 'ऐप खुलने पर कौन सा वर्कस्पेस खुले' : 'Choose Shreeji Modern or TSJ 9.0 Classic 6-Panel Mode') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="default_mode">' +
              '<option value="shreeji"' + (s.default_mode === 'shreeji' ? ' selected' : '') + '>' + (hi ? 'श्री जी आधुनिक वर्कस्पेस (Shreeji Modern)' : 'Shreeji Modern Workspace') + '</option>' +
              '<option value="tsj9"' + (s.default_mode === 'tsj9' ? ' selected' : '') + '>' + (hi ? 'TSJ 9.0 क्लासिक 6-पैनल मोड (Classic Mode)' : 'TSJ 9.0 Classic 6-Panel Mode') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'सघन डेस्कटॉप घनत्व (Compact Density)' : 'Compact Desktop Density') + '</strong><span>' + (hi ? 'सारणी व पैनल में अधिक जानकारी एक स्क्रीन पर दिखाएँ' : 'Tighter spacing for high-density astrology workstations') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="ui_compact_density"' + (s.ui_compact_density ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'स्टार्टअप स्क्रीन (Default Startup Screen)' : 'Default Startup Screen') + '</strong><span>' + (hi ? 'ऐप खुलते ही सबसे पहले कौन सा पृष्ठ खुले' : 'Choose which screen opens automatically on app launch') + '</span></div>' +
            '<div class="tsj-setting-control"><select data-setting-key="defaultStartupPage">' +
              '<option value="dashboard"' + (s.defaultStartupPage === 'dashboard' ? ' selected' : '') + '>' + (hi ? 'डैशबोर्ड (Dashboard)' : 'Dashboard') + '</option>' +
              '<option value="clients"' + (s.defaultStartupPage === 'clients' ? ' selected' : '') + '>' + (hi ? 'जातक सूची (Clients)' : 'Clients Directory') + '</option>' +
              '<option value="kundli-workspace"' + (s.defaultStartupPage === 'kundli-workspace' ? ' selected' : '') + '>' + (hi ? 'कुंडली वर्कस्पेस (Kundli Workspace)' : 'Kundli Workspace') + '</option>' +
              '<option value="panchang"' + (s.defaultStartupPage === 'panchang' ? ' selected' : '') + '>' + (hi ? 'दैनिक पंचांग (Panchang)' : 'Daily Panchang') + '</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'कीबोर्ड शॉर्टकट सक्रिय करें (Keyboard Shortcuts)' : 'Enable Keyboard Shortcuts') + '</strong><span>' + (hi ? 'त्वरित नेविगेशन व कुंडली नियंत्रण के लिए कीबोर्ड शॉर्टकट' : 'Allow desktop keyboard shortcuts for faster chart navigation') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="enableKeyboardShortcuts"' + (s.enableKeyboardShortcuts ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
          '<div class="tsj-setting-row">' +
            '<div class="tsj-setting-label"><strong>' + (hi ? 'बंद करने से पहले पुष्टि' : 'Confirm Before Exit') + '</strong><span>' + (hi ? 'आकस्मिक विंडो बंद होने से बचाव' : 'Ask before closing the desktop application') + '</span></div>' +
            '<div class="tsj-setting-control"><label class="tsj-toggle-label"><input type="checkbox" data-setting-key="confirm_before_exit"' + (s.confirm_before_exit ? ' checked' : '') + '> ' + (hi ? 'सक्रिय' : 'Enabled') + '</label></div>' +
          '</div>' +
        '</section>'
      );
    }

    // 12. About TSJ 9.0
    return (
      '<section class="tsj-settings-card" data-category-panel="about">' +
        '<div class="tsj-settings-card-head"><div><h2>' + (hi ? '12 · TSJ 9.0 के बारे में' : '12 · About TSJ 9.0') + '</h2>' +
        '<p>' + (hi ? 'टेकरी सरकार ज्योतिष — श्री जी ज्योतिष केंद्र (ऑफ़लाइन डेस्कटॉप संस्करण)' : 'Tekri Sarkar Jyotish — Shree Ji Jyotish Kendra (Offline Desktop Edition)') + '</p></div></div>' +
        '<div class="tsj-about-grid">' +
          '<div class="tsj-about-tile"><span>' + (hi ? 'सॉफ़्टवेयर' : 'Application') + '</span><strong>Tekri Sarkar Jyotish — TSJ 9.0</strong></div>' +
          '<div class="tsj-about-tile"><span>' + (hi ? 'ज्योतिषी / संस्थान' : 'Astrologer / Kendra') + '</span><strong>पं. अंकित शर्मा · श्री जी ज्योतिष केंद्र</strong></div>' +
          '<div class="tsj-about-tile"><span>' + (hi ? 'संस्करण (Version)' : 'Version') + '</span><strong>' + esc(status.version || 'TSJ 9.0 (v2.0.0)') + '</strong></div>' +
          '<div class="tsj-about-tile"><span>' + (hi ? 'गणना इंजन' : 'Calculation Engine') + '</span><strong>Swiss Ephemeris WASM (100% Offline)</strong></div>' +
          '<div class="tsj-about-tile"><span>' + (hi ? 'डेटाबेस' : 'Local Database') + '</span><strong>' + esc(status.dbOk === false ? 'Check Required' : 'SQLite Local · Active & Protected') + '</strong></div>' +
          '<div class="tsj-about-tile"><span>' + (hi ? 'संरक्षित शास्त्र कोष' : 'Protected Knowledge Vault') + '</span><strong>7 Core Engine & Sutra Files Intact</strong></div>' +
        '</div>' +
      '</section>'
    );
  }

  /**
   * Pure HTML renderer (works in Node.js for SSR / smoke testing as well as Browser/Electron).
   */
  function renderSettingsCenterHtml(settings, opts) {
    var s = mergeSettings(settings);
    var options = opts || {};
    var hi = isHindi(s.language);
    var activeCat = options.activeCategory || 'appearance';
    var found = false;
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === activeCat) { found = true; break; }
    }
    if (!found) activeCat = 'appearance';

    var bannerHtml = '';
    if (options.banner && options.banner.text) {
      var cls = options.banner.type === 'error' ? ' is-error' : (options.banner.type === 'success' ? ' is-success' : '');
      bannerHtml = '<div class="tsj-settings-banner' + cls + '" role="status" aria-live="polite">' + esc(options.banner.text) + '</div>';
    } else {
      bannerHtml = '<div class="tsj-settings-banner" id="tsjSettingsBanner" style="display:none" role="status" aria-live="polite"></div>';
    }

    var navHtml = CATEGORIES.map(function (c) {
      var isAct = c.id === activeCat ? ' active' : '';
      return (
        '<button type="button" class="tsj-settings-nav-item' + isAct + '" data-tsj-cat="' + esc(c.id) + '" aria-current="' + (c.id === activeCat ? 'page' : 'false') + '">' +
          '<span class="tsj-settings-nav-num">' + esc(c.num) + '</span>' +
          '<span>' + esc(hi ? c.hi : c.en) + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="tsj-settings-root" data-tsj-settings-center="true" data-active-category="' + esc(activeCat) + '">' +
        '<header class="tsj-settings-header">' +
          '<div>' +
            '<span class="eyebrow">TSJ 9.0 · SETTINGS CENTER</span>' +
            '<h1>' + (hi ? 'सेटिंग्स एवं प्राथमिकता केंद्र (12 श्रेणियाँ)' : 'TSJ 9.0 Settings Center (12 Categories)') + '</h1>' +
            '<p>' + (hi ? 'ग्लोबल थीम, भाषा, चार्ट, गणना, दशा, रिपोर्ट, AI व बैकअप को एक स्थान से नियंत्रित करें।' : 'Manage global theme, language, charts, calculations, dasha, reports, AI & backups in one place.') + '</p>' +
          '</div>' +
          '<div class="tsj-settings-header-actions">' +
            '<button type="button" class="button button-quiet tsj-settings-back-btn" id="tsjSettingsBackBtn">' + (hi ? '← डैशबोर्ड पर वापस जाएँ' : '← Back to Dashboard') + '</button>' +
            '<button type="button" class="button button-quiet" id="tsjSettingsResetTopBtn">' + (hi ? '↺ डिफ़ॉल्ट रीसेट' : '↺ Reset Defaults') + '</button>' +
            '<button type="button" class="button button-quiet" id="tsjSettingsCancelTopBtn">' + (hi ? 'रद्द करें' : 'Cancel') + '</button>' +
            '<button type="button" class="button button-primary" id="tsjSettingsSaveTopBtn">' + (hi ? '✓ सेटिंग्स सेव करें' : '✓ Save Settings') + '</button>' +
          '</div>' +
        '</header>' +
        bannerHtml +
        '<div class="tsj-settings-shell">' +
          '<nav class="tsj-settings-nav" aria-label="Settings Categories">' + navHtml + '</nav>' +
          '<div class="tsj-settings-content" id="tsjSettingsPanelHost">' +
            renderCategoryPanelHtml(activeCat, s, options) +
          '</div>' +
        '</div>' +
        '<footer class="tsj-settings-footer">' +
          '<span class="muted" style="font-size:12px">' + (hi ? 'सभी मुख्य सेटिंग्स स्थानीय डेटाबेस व स्टोरेज में सुरक्षित होती हैं।' : 'All settings persist locally across restarts.') + '</span>' +
          '<div class="tsj-settings-header-actions">' +
            '<button type="button" class="button button-quiet" id="tsjSettingsResetBtn">' + (hi ? '↺ डिफ़ॉल्ट पर रीसेट करें' : '↺ Reset to Defaults') + '</button>' +
            '<button type="button" class="button button-quiet" id="tsjSettingsCancelBtn">' + (hi ? 'रद्द करें' : 'Cancel') + '</button>' +
            '<button type="button" class="button button-primary" id="tsjSettingsSaveBtn">' + (hi ? '✓ सभी बदलाव सेव करें' : '✓ Save Changes') + '</button>' +
          '</div>' +
        '</footer>' +
      '</div>'
    );
  }

  /**
   * Persist settings through window.astroAPI.saveSettings (Electron SQLite IPC)
   * with automatic localStorage persistence and graceful compatibility fallback.
   */
  async function persistSettings(settings, ctx) {
    var api = (ctx && (ctx.api || ctx.astroAPI)) || (typeof window !== 'undefined' && (window.astroAPI || window.astroApi)) || null;
    var normalized = mergeSettings(settings);
    saveStoredSettings(normalized);

    var backendResult = null;
    if (api && typeof api.saveSettings === 'function') {
      var fullPayload = {};
      var keys = Object.keys(normalized);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var v = normalized[k];
        if (typeof v === 'boolean') {
          fullPayload[k] = v ? 'true' : 'false';
        } else if (v !== undefined && v !== null) {
          fullPayload[k] = String(v);
        }
      }
      try {
        backendResult = await api.saveSettings(fullPayload);
      } catch (err) {
        // If backend whitelist does not yet include 'system', retry with resolved theme while preserving 'system' in localStorage
        if (normalized.theme === 'system') {
          fullPayload.theme = resolveEffectiveTheme('system');
          backendResult = await api.saveSettings(fullPayload);
        } else {
          throw err;
        }
      }
    }
    return { settings: normalized, backend: backendResult };
  }

  /**
   * Mounts the interactive 12-Category TSJ 9.0 Settings Center inside `container`.
   */
  async function renderSettingsCenter(container, ctx) {
    if (!container) return null;
    var context = ctx || {};
    var api = context.api || context.astroAPI || (typeof window !== 'undefined' && (window.astroAPI || window.astroApi)) || null;

    var stored = loadStoredSettings();
    var remote = {};
    var appStatus = {};
    var aiKeyStatus = {};

    if (api) {
      try {
        if (typeof api.getSettings === 'function') {
          remote = (await api.getSettings()) || {};
        }
      } catch (_) {}
      try {
        if (typeof api.getStatus === 'function') {
          appStatus = (await api.getStatus()) || {};
        }
      } catch (_) {}
      try {
        if (typeof api.hasAiApiKey === 'function') {
          var parseHasKey = function (res) {
            return Boolean(res && (res === true || res.hasKey === true));
          };
          aiKeyStatus.gemini = parseHasKey(await api.hasAiApiKey('gemini'));
          aiKeyStatus.openai = parseHasKey(await api.hasAiApiKey('openai'));
          aiKeyStatus.anthropic = parseHasKey(await api.hasAiApiKey('anthropic'));
        }
      } catch (_) {}
    }

    // Preserve 'system' theme only when theme preference key itself is 'system' and remote hasn't switched away
    var mergedInitial = mergeSettings(Object.assign({}, stored, remote));
    var rawThemePref = null;
    try { if (typeof localStorage !== 'undefined') rawThemePref = localStorage.getItem(THEME_STORAGE_KEY); } catch (_) {}
    if (stored.theme === 'system' && rawThemePref === 'system' && (!remote.theme || remote.theme === 'system' || remote.theme === resolveEffectiveTheme('system'))) {
      mergedInitial.theme = 'system';
    }

    var savedSnapshot = mergeSettings(mergedInitial);
    var draft = mergeSettings(mergedInitial);
    var activeCategory = context.initialCategory || 'appearance';
    var banner = null;

    function notify(msg, isError) {
      banner = { text: msg, type: isError ? 'error' : 'success' };
      var bEl = container.querySelector('#tsjSettingsBanner, .tsj-settings-banner');
      if (bEl) {
        bEl.style.display = 'block';
        bEl.className = 'tsj-settings-banner ' + (isError ? 'is-error' : 'is-success');
        bEl.textContent = msg;
      }
      if (typeof context.toast === 'function') {
        try { context.toast(msg, !!isError); } catch (_) {}
      }
    }

    function readCurrentPanelInputs() {
      var inputs = container.querySelectorAll('[data-setting-key]');
      for (var i = 0; i < inputs.length; i++) {
        var el = inputs[i];
        var key = el.getAttribute('data-setting-key');
        if (!key) continue;
        if (el.type === 'checkbox') {
          draft[key] = !!el.checked;
        } else if (el.type === 'number' || typeof DEFAULT_SETTINGS[key] === 'number') {
          var parsedNum = Number(el.value);
          draft[key] = (el.value !== '' && isFinite(parsedNum)) ? parsedNum : DEFAULT_SETTINGS[key];
        } else {
          draft[key] = el.value;
        }
      }
    }

    function repaint() {
      container.innerHTML = renderSettingsCenterHtml(draft, {
        activeCategory: activeCategory,
        appStatus: appStatus,
        aiKeyStatus: aiKeyStatus,
        banner: banner
      });
      bindEvents();
    }

    async function handleSave() {
      readCurrentPanelInputs();
      var check = validateSettings(draft);
      if (!check.ok) {
        notify(check.errors.join(' | '), true);
        return;
      }
      try {
        var res = await persistSettings(check.normalized, context);
        savedSnapshot = mergeSettings(res.settings);
        draft = mergeSettings(res.settings);
        applyGlobalTheme(draft.theme, draft);
        if (context.state && typeof context.state === 'object') {
          context.state.settings = Object.assign({}, context.state.settings || {}, draft);
          context.state.theme = draft.theme;
        }
        if (typeof context.applyTheme === 'function') {
          try { context.applyTheme(draft.theme); } catch (_) {}
        }
        if (typeof context.setLanguage === 'function') {
          try { context.setLanguage(draft.language, { skipRender: true }); } catch (_) {}
        }
        if (typeof context.onSettingsSaved === 'function') {
          try { context.onSettingsSaved(draft); } catch (_) {}
        }
        var hi = isHindi(draft.language);
        banner = {
          text: hi ? 'सभी सेटिंग्स सफलतापूर्वक सेव और लागू हो गई हैं।' : 'All settings saved and applied successfully.',
          type: 'success'
        };
        repaint();
        if (typeof context.toast === 'function') {
          try { context.toast(banner.text, false); } catch (_) {}
        }
      } catch (err) {
        notify((err && err.message) ? err.message : 'Failed to save settings.', true);
      }
    }

    function handleCancel() {
      draft = mergeSettings(savedSnapshot);
      applyGlobalTheme(savedSnapshot.theme, savedSnapshot);
      if (context.state && typeof context.state === 'object') {
        context.state.theme = savedSnapshot.theme;
      }
      var hi = isHindi(draft.language);
      banner = {
        text: hi ? 'बिना सेव किए गए बदलाव रद्द कर दिए गए।' : 'Unsaved changes discarded.',
        type: 'success'
      };
      repaint();
    }

    async function handleResetDefaults() {
      draft = mergeSettings(DEFAULT_SETTINGS);
      try {
        await persistSettings(draft, context);
        savedSnapshot = mergeSettings(draft);
        applyGlobalTheme(draft.theme, draft);
        if (context.state && typeof context.state === 'object') {
          context.state.settings = Object.assign({}, context.state.settings || {}, draft);
          context.state.theme = draft.theme;
        }
        if (typeof context.applyTheme === 'function') {
          try { context.applyTheme(draft.theme); } catch (_) {}
        }
        if (typeof context.setLanguage === 'function') {
          try { context.setLanguage(draft.language, { skipRender: true }); } catch (_) {}
        }
        if (typeof context.onSettingsSaved === 'function') {
          try { context.onSettingsSaved(draft); } catch (_) {}
        }
        var hi = isHindi(draft.language);
        banner = {
          text: hi ? 'सभी सेटिंग्स डिफ़ॉल्ट मानों पर रीसेट हो गई हैं।' : 'All settings have been reset to defaults.',
          type: 'success'
        };
        repaint();
      } catch (err) {
        notify((err && err.message) ? err.message : 'Reset failed.', true);
      }
    }

    function bindEvents() {
      // Back to Dashboard button
      var backBtn = container.querySelector('#tsjSettingsBackBtn');
      if (backBtn) {
        backBtn.addEventListener('click', function () {
          if (typeof context.onBack === 'function') {
            context.onBack();
          }
        });
      }

      // Category switching
      var navBtns = container.querySelectorAll('[data-tsj-cat]');
      for (var i = 0; i < navBtns.length; i++) {
        navBtns[i].addEventListener('click', function (e) {
          readCurrentPanelInputs();
          activeCategory = e.currentTarget.getAttribute('data-tsj-cat') || 'appearance';
          banner = null;
          repaint();
        });
      }

      // Theme swatch cards + live preview
      var themeCards = container.querySelectorAll('[data-tsj-theme-pick]');
      for (var j = 0; j < themeCards.length; j++) {
        themeCards[j].addEventListener('click', function (e) {
          var picked = e.currentTarget.getAttribute('data-tsj-theme-pick');
          if (VALID_THEMES.indexOf(picked) === -1) return;
          draft.theme = picked;
          var allCards = container.querySelectorAll('[data-tsj-theme-pick]');
          for (var k = 0; k < allCards.length; k++) {
            var isSel = allCards[k].getAttribute('data-tsj-theme-pick') === picked;
            allCards[k].classList.toggle('active', isSel);
            allCards[k].setAttribute('aria-pressed', isSel ? 'true' : 'false');
          }
          var host = container.querySelector('#tsjThemePreviewHost');
          if (host) {
            host.innerHTML = renderThemePreviewHtml(picked, isHindi(draft.language));
          }
        });
      }

      // Apply Theme immediately
      var applyThemeBtn = container.querySelector('#tsjApplyThemeBtn');
      if (applyThemeBtn) {
        applyThemeBtn.addEventListener('click', async function () {
          readCurrentPanelInputs();
          applyGlobalTheme(draft.theme, draft);
          try {
            var res = await persistSettings(draft, context);
            savedSnapshot = mergeSettings(res.settings);
            draft = mergeSettings(res.settings);
            if (context.state && typeof context.state === 'object') {
              context.state.theme = draft.theme;
              context.state.settings = Object.assign({}, context.state.settings || {}, draft);
            }
            if (typeof context.onSettingsSaved === 'function') {
              try { context.onSettingsSaved(draft); } catch (_) {}
            } else if (typeof context.applyTheme === 'function') {
              try { context.applyTheme(draft.theme); } catch (_) {}
            }
            notify(isHindi(draft.language) ? 'ग्लोबल थीम लागू और सुरक्षित हो गई।' : 'Global theme applied and saved.', false);
          } catch (err) {
            notify((err && err.message) || 'Theme save error.', true);
          }
        });
      }

      // Reset Theme to Parashara Classic
      var resetThemeBtn = container.querySelector('#tsjResetThemeBtn');
      if (resetThemeBtn) {
        resetThemeBtn.addEventListener('click', async function () {
          readCurrentPanelInputs();
          draft.theme = DEFAULT_SETTINGS.theme;
          applyGlobalTheme(draft.theme, draft);
          try {
            var res = await persistSettings(draft, context);
            savedSnapshot = mergeSettings(res.settings);
            draft = mergeSettings(res.settings);
            if (context.state && typeof context.state === 'object') {
              context.state.theme = draft.theme;
              context.state.settings = Object.assign({}, context.state.settings || {}, draft);
            }
            if (typeof context.onSettingsSaved === 'function') {
              try { context.onSettingsSaved(draft); } catch (_) {}
            } else if (typeof context.applyTheme === 'function') {
              try { context.applyTheme(draft.theme); } catch (_) {}
            }
            banner = {
              text: isHindi(draft.language) ? 'थीम पाराशर क्लासिक पर रीसेट हो गई।' : 'Theme reset to Parashara Classic.',
              type: 'success'
            };
            repaint();
          } catch (err) {
            notify((err && err.message) || 'Theme reset error.', true);
          }
        });
      }

      // Save / Cancel / Reset buttons (top & bottom)
      ['#tsjSettingsSaveTopBtn', '#tsjSettingsSaveBtn'].forEach(function (sel) {
        var btn = container.querySelector(sel);
        if (btn) btn.addEventListener('click', handleSave);
      });
      ['#tsjSettingsCancelTopBtn', '#tsjSettingsCancelBtn'].forEach(function (sel) {
        var btn = container.querySelector(sel);
        if (btn) btn.addEventListener('click', handleCancel);
      });
      ['#tsjSettingsResetTopBtn', '#tsjSettingsResetBtn'].forEach(function (sel) {
        var btn = container.querySelector(sel);
        if (btn) btn.addEventListener('click', handleResetDefaults);
      });

      // Category 9: Update AI key status text on provider change
      var providerSel = container.querySelector('#tsjAiProviderSelect');
      if (providerSel) {
        providerSel.addEventListener('change', function () {
          var p = providerSel.value || 'gemini';
          draft.ai_provider = p;
          var stEl = container.querySelector('#tsjAiKeyStatusText');
          if (stEl) {
            var hiLang = isHindi(draft.language);
            stEl.textContent = aiKeyStatus[p]
              ? (hiLang ? '✓ एन्क्रिप्टेड कुंजी सहेजी गई है' : '✓ Encrypted key saved')
              : (hiLang ? 'कोई ऑनलाइन कुंजी सहेजी नहीं गई (ऑफ़लाइन मोड)' : 'No online key saved (Offline mode)');
          }
        });
      }

      // Category 9: Save Encrypted AI API Key
      var saveAiBtn = container.querySelector('#tsjSaveAiKeyBtn');
      if (saveAiBtn) {
        saveAiBtn.addEventListener('click', async function () {
          var providerEl = container.querySelector('#tsjAiProviderSelect');
          var keyEl = container.querySelector('#tsjAiApiKeyInput');
          var provider = providerEl ? providerEl.value : 'gemini';
          var apiKey = keyEl ? keyEl.value.trim() : '';
          if (!apiKey) {
            notify(isHindi(draft.language) ? 'कृपया मान्य API Key दर्ज करें।' : 'Please enter an API key.', true);
            return;
          }
          if (!api || typeof api.saveAiApiKey !== 'function') {
            notify(isHindi(draft.language) ? 'ऑफ़लाइन ब्राउज़र प्रीव्यू में एन्क्रिप्टेड कुंजी स्टोरेज उपलब्ध नहीं है।' : 'Encrypted key storage requires the desktop app.', true);
            return;
          }
          try {
            var r = await api.saveAiApiKey({ provider: provider, apiKey: apiKey });
            if (r && r.error) {
              notify(r.error, true);
            } else {
              if (keyEl) keyEl.value = '';
              aiKeyStatus[provider] = true;
              notify(provider.toUpperCase() + (isHindi(draft.language) ? ' API Key एन्क्रिप्टेड रूप में सेव हो गई।' : ' API Key saved securely.'), false);
              var stEl = container.querySelector('#tsjAiKeyStatusText');
              if (stEl) stEl.textContent = isHindi(draft.language) ? '✓ एन्क्रिप्टेड कुंजी सहेजी गई है' : '✓ Encrypted key saved';
            }
          } catch (err) {
            notify((err && err.message) || 'Failed to save API key.', true);
          }
        });
      }

      // Category 10: Backup, Restore, Integrity Check, PIN
      var exportBtn = container.querySelector('#tsjExportBackupBtn');
      if (exportBtn) {
        exportBtn.addEventListener('click', async function () {
          if (!api || typeof api.exportBackup !== 'function') {
            notify('Desktop backup API unavailable in this environment.', true);
            return;
          }
          try {
            var r = await api.exportBackup();
            if (r && !r.canceled) {
              try { if (typeof localStorage !== 'undefined') localStorage.setItem('tsj_last_backup_at', new Date().toISOString()); } catch (_) {}
              notify((isHindi(draft.language) ? 'बैकअप सुरक्षित सेव हो गया: ' : 'Backup exported: ') + (r.filePath || ''), false);
            }
          } catch (err) {
            notify((err && err.message) || 'Backup export failed.', true);
          }
        });
      }

      var restoreBtn = container.querySelector('#tsjRestoreBackupBtn');
      if (restoreBtn) {
        restoreBtn.addEventListener('click', async function () {
          if (!api || typeof api.restoreBackup !== 'function') {
            notify('Desktop restore API unavailable in this environment.', true);
            return;
          }
          var okRestore = true;
          var msgRestore = isHindi(draft.language) ? 'क्या आप चयनित बैकअप डेटाबेस रिस्टोर करना चाहते हैं?' : 'Restore selected backup database?';
          if (typeof window !== 'undefined' && typeof window.tsjConfirmDialog === 'function') {
            okRestore = await window.tsjConfirmDialog(msgRestore, isHindi(draft.language) ? 'बैकअप रिस्टोर' : 'Restore Backup');
          } else if (typeof confirm === 'function') {
            okRestore = confirm(msgRestore);
          }
          if (!okRestore) {
            return;
          }
          try {
            var r = await api.restoreBackup();
            if (r && r.restored) {
              notify(isHindi(draft.language) ? 'बैकअप सफलतापूर्वक रिस्टोर हो गया।' : 'Backup restored successfully.', false);
            }
          } catch (err) {
            notify((err && err.message) || 'Backup restore failed.', true);
          }
        });
      }

      var verifyDbBtn = container.querySelector('#tsjVerifyDbBtn');
      if (verifyDbBtn) {
        verifyDbBtn.addEventListener('click', async function () {
          if (!api || typeof api.verifyDbIntegrity !== 'function') {
            notify('DB Integrity API unavailable in this environment.', true);
            return;
          }
          try {
            var r = await api.verifyDbIntegrity();
            if (r && r.ok) {
              notify(isHindi(draft.language) ? 'डेटाबेस Integrity Check: 100% सुरक्षित (OK)' : 'Database Integrity Check: OK', false);
            } else {
              notify((isHindi(draft.language) ? 'डेटाबेस चेतावनी: ' : 'Database warning: ') + JSON.stringify(r || {}), true);
            }
          } catch (err) {
            notify((err && err.message) || 'Integrity check failed.', true);
          }
        });
      }

      var savePinBtn = container.querySelector('#tsjSavePinBtn');
      if (savePinBtn) {
        savePinBtn.addEventListener('click', async function () {
          var pinEl = container.querySelector('#tsjAppPinInput');
          var pin = pinEl ? pinEl.value.trim() : '';
          if (!/^\d{4,12}$/.test(pin)) {
            notify(isHindi(draft.language) ? 'कृपया 4 से 12 अंकों का मान्य PIN दर्ज करें।' : 'Enter a valid numeric PIN (4–12 digits).', true);
            return;
          }
          if (!api || typeof api.setAppPin !== 'function') {
            notify('App PIN API unavailable in this environment.', true);
            return;
          }
          try {
            var r = await api.setAppPin(pin);
            if (r && r.error) notify(r.error, true);
            else {
              if (pinEl) pinEl.value = '';
              notify(isHindi(draft.language) ? 'ऐप PIN सफलतापूर्वक सेव हो गया।' : 'App PIN saved successfully.', false);
            }
          } catch (err) {
            notify((err && err.message) || 'Failed to save PIN.', true);
          }
        });
      }

      var clearPinBtn = container.querySelector('#tsjClearPinBtn');
      if (clearPinBtn) {
        clearPinBtn.addEventListener('click', async function () {
          if (!api || typeof api.clearAppPin !== 'function') {
            notify('App PIN API unavailable in this environment.', true);
            return;
          }
          try {
            await api.clearAppPin();
            notify(isHindi(draft.language) ? 'ऐप PIN हटा दिया गया।' : 'App PIN cleared.', false);
          } catch (err) {
            notify((err && err.message) || 'Failed to clear PIN.', true);
          }
        });
      }

      // Live Reading Comfort preview (fontScale & highContrastMode)
      var fontScaleSel = container.querySelector('#tsjFontScaleSelect');
      if (fontScaleSel) {
        fontScaleSel.addEventListener('change', function () {
          draft.fontScale = normalizeFontScale(fontScaleSel.value);
          applyGlobalTheme(draft.theme, draft);
        });
      }
      var hcToggle = container.querySelector('#tsjHighContrastToggle');
      if (hcToggle) {
        hcToggle.addEventListener('change', function () {
          draft.highContrastMode = !!hcToggle.checked;
          applyGlobalTheme(draft.theme, draft);
        });
      }

      // Category 10: 1-Click Export All Clients (JSON)
      var exportClientsJsonBtn = container.querySelector('[data-settings-action="export-all-clients-json"]');
      if (exportClientsJsonBtn) {
        exportClientsJsonBtn.addEventListener('click', async function () {
          var clientApi = api || (typeof window !== 'undefined' && (window.astroAPI || window.astroApi)) || null;
          var fetchFn = clientApi && (typeof clientApi.listClients === 'function'
            ? clientApi.listClients
            : (typeof clientApi.getClients === 'function' ? clientApi.getClients : null));
          if (!fetchFn) {
            notify(isHindi(draft.language) ? 'जातक सूची API इस वातावरण में उपलब्ध नहीं है।' : 'Client list API is unavailable in this environment.', true);
            return;
          }
          try {
            var rawResult = await fetchFn.call(clientApi, { includeArchived: true, limit: 10000 });
            var clientsList = Array.isArray(rawResult)
              ? rawResult
              : (rawResult && Array.isArray(rawResult.clients)
                ? rawResult.clients
                : (rawResult && Array.isArray(rawResult.items)
                  ? rawResult.items
                  : (rawResult && Array.isArray(rawResult.rows) ? rawResult.rows : [])));
            var payload = {
              app: 'Tekri Sarkar Jyotish (TSJ 9.0)',
              exportedAt: new Date().toISOString(),
              count: clientsList.length,
              clients: clientsList
            };
            var jsonStr = JSON.stringify(payload, null, 2);
            var dateTag = new Date().toISOString().slice(0, 10);
            var fileName = 'tsj9-clients-backup-' + dateTag + '.json';
            var handledNative = false;
            try {
              var capObj = typeof window !== 'undefined' ? window.Capacitor : null;
              var capFs = capObj && capObj.Plugins && capObj.Plugins.Filesystem;
              var capSh = capObj && capObj.Plugins && capObj.Plugins.Share;
              if (capFs && capSh && typeof capFs.writeFile === 'function' && typeof capSh.share === 'function') {
                handledNative = true;
                Promise.resolve().then(async function () {
                  await capFs.writeFile({ path: fileName, data: jsonStr, directory: 'CACHE', encoding: 'utf8' });
                  var u = await capFs.getUri({ path: fileName, directory: 'CACHE' });
                  if (u && u.uri) await capSh.share({ title: fileName, files: [u.uri], dialogTitle: fileName });
                }).catch(function () {});
              }
            } catch (_) {}
            if (!handledNative && typeof Blob === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof document !== 'undefined') {
              var blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
              var blobUrl = URL.createObjectURL(blob);
              var link = document.createElement('a');
              link.href = blobUrl;
              link.download = fileName;
              if (document.body) document.body.appendChild(link);
              link.click();
              if (document.body && link.parentNode) link.parentNode.removeChild(link);
              setTimeout(function () {
                try { URL.revokeObjectURL(blobUrl); } catch (_) {}
              }, 1500);
            }
            notify(
              isHindi(draft.language)
                ? ('सभी जातक बैकअप डाउनलोड हो गया (' + clientsList.length + ' जातक · ' + fileName + ')')
                : ('Exported ' + clientsList.length + ' clients to ' + fileName),
              false
            );
          } catch (err) {
            notify((err && err.message) || (isHindi(draft.language) ? 'जातक JSON बैकअप विफल रहा।' : 'Client JSON backup failed.'), true);
          }
        });
      }
    }

    repaint();
    return {
      getDraft: function () { return mergeSettings(draft); },
      setCategory: function (catId) { activeCategory = catId; repaint(); }
    };
  }

  return {
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    CATEGORIES: CATEGORIES,
    toBool: toBool,
    loadStoredSettings: loadStoredSettings,
    saveStoredSettings: saveStoredSettings,
    validateSettings: validateSettings,
    resolveEffectiveTheme: resolveEffectiveTheme,
    applyGlobalTheme: applyGlobalTheme,
    renderSettingsCenterHtml: renderSettingsCenterHtml,
    renderSettingsCenter: renderSettingsCenter
  };
}));
