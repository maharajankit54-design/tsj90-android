/**
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Central Branding & Workstation Identity Configuration (UMD Module)
 *
 * Exposes `window.TsjBranding` in browsers/Electron renderer and `module.exports` in Node/CommonJS.
 * Compatibility Guarantee: Preserves all internal keys (`pl9`, `sjk.*`, DB schema, DOM IDs).
 */
(function (root, factory) {
  'use strict';
  var api = factory(typeof globalThis !== 'undefined' ? globalThis : root);
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.TsjBranding = api;
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var FULL_NAME = 'TEKRI SARKAR JYOTISH';
  var FULL_NAME_HI = 'टेकरी सरकार ज्योतिष';
  var SHORT_NAME = 'TSJ';
  var VERSION = 'TSJ 9.0';

  var MODE_LABEL_EN = 'TSJ 9.0 MODE';
  var MODE_LABEL_HI = 'TSJ 9.0 मोड';
  var SHREEJI_LABEL_EN = 'SHREEJI MODE';
  var SHREEJI_LABEL_HI = 'श्रीजी मोड';

  var WINDOW_TITLE_EN = 'Tekri Sarkar Jyotish — TSJ 9.0';
  var WINDOW_TITLE_HI = 'टेकरी सरकार ज्योतिष — TSJ 9.0';

  var EXPORT_PREFIX = 'TSJ90_';

  var ABOUT_INFO = Object.freeze({
    name: FULL_NAME,
    nameHi: FULL_NAME_HI,
    version: '9.0',
    edition: 'TSJ 9.0 Professional Vedic Workstation',
    author: 'Tekri Sarkar Jyotish / Pt. Ankit Sharma',
    protectedKnowledgeNote:
      'All core Vedic calculation engines, classical sutra databases, and Guruji consultation knowledge bases are strictly preserved and protected.'
  });

  function isHindiLang(lang) {
    if (!lang) return false;
    var normalized = String(lang).trim().toLowerCase();
    return normalized === 'hi' || normalized.indexOf('hi-') === 0 || normalized === 'hindi';
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeSegment(value, fallback, maxLen) {
    var limit = typeof maxLen === 'number' && maxLen > 0 ? maxLen : 48;
    var raw = String(value == null ? '' : value).trim();
    var cleaned = raw
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '_')
      .replace(/\.{2,}/g, '_')
      .replace(/[^a-zA-Z0-9\u0900-\u097F_-]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^[_-]+|[_-]+$/g, '')
      .slice(0, limit)
      .replace(/^[_-]+|[_-]+$/g, '');
    return cleaned || fallback;
  }

  function sanitizeExtension(ext) {
    var cleaned = String(ext == null ? '' : ext)
      .trim()
      .replace(/^\.+/, '')
      .replace(/[^a-zA-Z0-9]+/g, '')
      .toLowerCase()
      .slice(0, 12);
    return cleaned || 'pdf';
  }

  function formatDateYyyymmdd(dateInput) {
    if (typeof dateInput === 'string' && /^\d{8}$/.test(dateInput.trim())) {
      return dateInput.trim();
    }
    var d = dateInput instanceof Date && !isNaN(dateInput.getTime()) ? dateInput : new Date();
    var year = String(d.getFullYear());
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return year + month + day;
  }

  /**
   * Build a safe, consistent TSJ 9.0 export filename:
   * TSJ90_<kind>_<client>_<YYYYMMDD>.<ext>
   *
   * @param {string} kind - Export type (e.g., 'Kundli', 'Worksheet', 'Backup', 'Sutras')
   * @param {string} clientName - Native/client name or scope label
   * @param {string} ext - File extension (e.g., 'pdf', 'xml', 'json', 'db')
   * @param {Date|string} [dateOverride] - Optional Date or YYYYMMDD string for deterministic formatting
   * @returns {string}
   */
  function buildExportFilename(kind, clientName, ext, dateOverride) {
    var safeKind = sanitizeSegment(kind, 'Report', 32);
    var safeClient = sanitizeSegment(clientName, 'Native', 48);
    var safeExt = sanitizeExtension(ext);
    var dateStamp = formatDateYyyymmdd(dateOverride);
    return EXPORT_PREFIX + safeKind + '_' + safeClient + '_' + dateStamp + '.' + safeExt;
  }

  /**
   * Safely update `document.title` for the active language without modifying
   * internal DOM IDs, `pl9` / `sjk.*` attributes, or compatibility keys.
   *
   * @param {string} [lang] - 'hi' or 'en' (falls back to documentElement.lang if omitted)
   * @returns {string} The resolved window title
   */
  function applyDocumentBranding(lang) {
    var effectiveLang = lang;
    if (!effectiveLang && typeof document !== 'undefined' && document && document.documentElement) {
      effectiveLang = document.documentElement.lang || 'en';
    }
    var title = isHindiLang(effectiveLang) ? WINDOW_TITLE_HI : WINDOW_TITLE_EN;
    if (typeof document !== 'undefined' && document && typeof document.title === 'string') {
      document.title = title;
    }
    return title;
  }

  /**
   * Render a CSP-safe, clean bilingual About TSJ 9.0 dialog HTML string.
   *
   * @param {string} [lang] - 'hi' or 'en'
   * @returns {string}
   */
  function renderAboutDialogHtml(lang) {
    var hi = isHindiLang(lang);
    var heading = hi ? ABOUT_INFO.nameHi : ABOUT_INFO.name;
    var subHeading = hi ? ABOUT_INFO.name : ABOUT_INFO.nameHi;
    var dialogLabel = hi ? 'TSJ 9.0 के बारे में' : 'About TSJ 9.0';
    var editionLabel = hi ? 'संस्करण' : 'Edition';
    var versionLabel = hi ? 'वर्ज़न' : 'Version';
    var authorLabel = hi ? 'निर्माता / आचार्य' : 'Author';
    var modesLabel = hi ? 'कार्यक्षेत्र मोड' : 'Workstation Modes';
    var protectedTitle = hi ? 'संरक्षित ज्ञान आधार' : 'Protected Knowledge Base';
    var protectedNoteHi =
      'सभी मुख्य वैदिक गणना इंजन, शास्त्रीय सूत्र डेटाबेस और गुरुजी परामर्श ज्ञान आधार पूर्णतः सुरक्षित एवं अपरिवर्तित हैं।';
    var closeLabel = hi ? 'बंद करें' : 'Close';

    return (
      '<div class="tsj-about-dialog" role="dialog" aria-modal="true" aria-labelledby="tsjAboutTitle" data-tsj-about="true">' +
        '<div class="tsj-about-card">' +
          '<header class="tsj-about-header">' +
            '<div class="tsj-about-brand">' +
              '<span class="tsj-about-emblem" aria-hidden="true">ॐ</span>' +
              '<div class="tsj-about-titles">' +
                '<span class="tsj-about-eyebrow">' + escapeHtml(dialogLabel) + '</span>' +
                '<h2 id="tsjAboutTitle" class="tsj-about-heading">' + escapeHtml(heading) + '</h2>' +
                '<p class="tsj-about-subheading">' + escapeHtml(subHeading) + ' · ' + escapeHtml(VERSION) + '</p>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="tsj-about-close" data-close-dialog="true" aria-label="' + escapeHtml(closeLabel) + '">×</button>' +
          '</header>' +
          '<div class="tsj-about-body">' +
            '<dl class="tsj-about-meta">' +
              '<div class="tsj-about-row"><dt>' + escapeHtml(versionLabel) + '</dt><dd>' + escapeHtml(VERSION) + ' (' + escapeHtml(ABOUT_INFO.version) + ')</dd></div>' +
              '<div class="tsj-about-row"><dt>' + escapeHtml(editionLabel) + '</dt><dd>' + escapeHtml(ABOUT_INFO.edition) + '</dd></div>' +
              '<div class="tsj-about-row"><dt>' + escapeHtml(authorLabel) + '</dt><dd>' + escapeHtml(ABOUT_INFO.author) + '</dd></div>' +
              '<div class="tsj-about-row"><dt>' + escapeHtml(modesLabel) + '</dt><dd>' +
                '<span class="tsj-mode-chip">' + escapeHtml(hi ? SHREEJI_LABEL_HI : SHREEJI_LABEL_EN) + '</span> ' +
                '<span class="tsj-mode-chip tsj-mode-chip--primary">' + escapeHtml(hi ? MODE_LABEL_HI : MODE_LABEL_EN) + '</span>' +
              '</dd></div>' +
            '</dl>' +
            '<section class="tsj-about-note" aria-label="' + escapeHtml(protectedTitle) + '">' +
              '<strong>' + escapeHtml(protectedTitle) + '</strong>' +
              '<p>' + escapeHtml(hi ? protectedNoteHi : ABOUT_INFO.protectedKnowledgeNote) + '</p>' +
              '<p class="tsj-about-note-secondary">' + escapeHtml(hi ? ABOUT_INFO.protectedKnowledgeNote : protectedNoteHi) + '</p>' +
            '</section>' +
          '</div>' +
          '<footer class="tsj-about-footer">' +
            '<span class="tsj-about-badge">' + escapeHtml(SHORT_NAME) + ' · ' + escapeHtml(VERSION) + '</span>' +
            '<button type="button" class="tsj-about-btn" data-close-dialog="true">' + escapeHtml(closeLabel) + '</button>' +
          '</footer>' +
        '</div>' +
      '</div>'
    );
  }

  return Object.freeze({
    FULL_NAME: FULL_NAME,
    FULL_NAME_HI: FULL_NAME_HI,
    SHORT_NAME: SHORT_NAME,
    VERSION: VERSION,
    MODE_LABEL_EN: MODE_LABEL_EN,
    MODE_LABEL_HI: MODE_LABEL_HI,
    SHREEJI_LABEL_EN: SHREEJI_LABEL_EN,
    SHREEJI_LABEL_HI: SHREEJI_LABEL_HI,
    WINDOW_TITLE_EN: WINDOW_TITLE_EN,
    WINDOW_TITLE_HI: WINDOW_TITLE_HI,
    EXPORT_PREFIX: EXPORT_PREFIX,
    ABOUT_INFO: ABOUT_INFO,
    buildExportFilename: buildExportFilename,
    applyDocumentBranding: applyDocumentBranding,
    renderAboutDialogHtml: renderAboutDialogHtml
  });
}));
