/**
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * 3-Page Client Faladesh PDF & Print Builder (N5) — UMD Module
 *
 * Exports `window.Faladesh3PagePdf` in browser / Electron renderer and `module.exports` in Node.js.
 * Strictly enforces the Astrologer Approval Gate (`payload.conclusion.approved === true`)
 * before generating clean, print-ready, A4 Hindi-friendly 3-page HTML.
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.Faladesh3PagePdf = api;
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (globalObj) {
  'use strict';

  var BRAND_EN = 'Tekri Sarkar Jyotish — TSJ 9.0';
  var BRAND_HI = 'टेकरी सरकार ज्योतिष — TSJ 9.0';
  var APPROVAL_REQUIRED_ERROR = 'PDF जनरेट करने से पहले ज्योतिषी की अंतिम स्वीकृति (Approval) अनिवार्य है।';

  var STANDARD_DISCLAIMER_HI =
    'यह ज्योतिषीय परामर्श रिपोर्ट पारंपरिक वैदिक ज्योतिष सिद्धांतों, उपलब्ध जन्म-विवरण (जन्म तिथि, समय एवं स्थान) तथा ज्योतिषी के विवेकपूर्ण विश्लेषण पर आधारित है। जन्म-समय में सूक्ष्म अंतर होने पर फलादेश एवं दशा-काल में परिवर्तन संभव है। यह रिपोर्ट केवल आध्यात्मिक एवं व्यावहारिक मार्गदर्शन के उद्देश्य से प्रदान की जा रही है; इसे किसी चिकित्सीय, विधिक अथवा वित्तीय विशेषज्ञ परामर्श का विकल्प न मानें। जीवन के सभी निर्णयों में जातक का स्वविवेक एवं कर्म सर्वोपरि है।';

  var PLANET_HI = {
    Su: 'सूर्य', Sun: 'सूर्य',
    Mo: 'चंद्र', Moon: 'चंद्र',
    Ma: 'मंगल', Mars: 'मंगल',
    Me: 'बुध', Mercury: 'बुध',
    Ju: 'गुरु', Jupiter: 'गुरु',
    Ve: 'शुक्र', Venus: 'शुक्र',
    Sa: 'शनि', Saturn: 'शनि',
    Ra: 'राहु', Rahu: 'राहु',
    Ke: 'केतु', Ketu: 'केतु'
  };

  var SIGN_HI = {
    1: 'मेष', 2: 'वृषभ', 3: 'मिथुन', 4: 'कर्क',
    5: 'सिंह', 6: 'कन्या', 7: 'तुला', 8: 'वृश्चिक',
    9: 'धनु', 10: 'मकर', 11: 'कुंभ', 12: 'मीन'
  };

  var DIGNITY_HI = {
    exalted: 'उच्च (बलवान)',
    own_sign: 'स्वराशि (सुदृढ़)',
    mooltrikona: 'मूलत्रिकोण',
    friendly: 'मित्र राशि',
    neutral: 'सम स्थिति',
    enemy: 'शत्रु राशि',
    debilitated: 'नीच (परीक्षण योग्य)',
    combust: 'अस्त',
    retrograde: 'वक्री',
    unknown: 'सामान्य'
  };

  var TOPIC_HI_MAP = {
    career: 'कर्म एवं आजीविका (Career)',
    marriage: 'विवाह एवं दांपत्य जीवन (Marriage)',
    wealth: 'धन, आय एवं संचय (Wealth)',
    children: 'संतान एवं पारिवारिक सुख (Children)',
    health: 'स्वास्थ्य एवं आयु विचार (Health)',
    dasha: 'दशा एवं गोचर समय-निर्धारण (Dasha & Timing)',
    ashtakavarga: 'अष्टकवर्ग एवं गोचर बल (Ashtakavarga)',
    education: 'शिक्षा एवं प्रतियोगिता (Education)',
    business: 'व्यापार एवं उद्यम (Business)',
    general: 'संपूर्ण कुंडली परामर्श'
  };

  var VARGA_HI_MAP = {
    D1: 'D1 (लग्न कुंडली)',
    D2: 'D2 (होरा — धन विचार)',
    D3: 'D3 (द्रेष्काण — पराक्रम)',
    D4: 'D4 (चतुर्थांश — भूमि व सुख)',
    D7: 'D7 (सप्तमांश — संतान विचार)',
    D9: 'D9 (नवांश — विवाह व धर्म बल)',
    D10: 'D10 (दशमांश — कर्म व आजीविका)',
    D12: 'D12 (द्वादशांश — माता-पिता)',
    D24: 'D24 (चतुर्विंशांश — शिक्षा व विद्या)'
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPlanet(code) {
    if (!code) return '—';
    var key = String(code).trim();
    return PLANET_HI[key] || key;
  }

  function formatSign(signVal) {
    if (signVal == null || signVal === '') return '—';
    var num = Number(signVal);
    if (!isNaN(num) && SIGN_HI[num]) return SIGN_HI[num];
    return String(signVal).trim();
  }

  function formatDignity(dig) {
    if (!dig) return 'सामान्य';
    var key = String(dig).trim().toLowerCase();
    return DIGNITY_HI[key] || String(dig).trim();
  }

  function sanitizeClientText(value) {
    if (value == null) return '';
    if (typeof value === 'object') return '';
    if (typeof value === 'number' && !isFinite(value)) return '';
    var rawStr = String(value).trim();
    if (rawStr === 'NaN' || rawStr === 'undefined' || rawStr === 'null') return '';
    var text = rawStr
      .replace(/\b(?:RULE|KN|SUTRA|BPHS|PD|GURUJI)_[A-Z0-9_-]+\b/g, '')
      .replace(/\[(?:raw|debug|internal|trace)[^\]]*\]/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return text;
  }

  function pickFirstText(obj, keys, fallback) {
    if (!obj || typeof obj !== 'object') return fallback || '';
    for (var i = 0; i < keys.length; i++) {
      var val = obj[keys[i]];
      if (val != null && typeof val !== 'object') {
        var cleaned = sanitizeClientText(val);
        if (cleaned) return cleaned;
      }
    }
    return fallback || '';
  }

  function normalizeStringList(input, maxItems) {
    var limit = typeof maxItems === 'number' && maxItems > 0 ? maxItems : 8;
    if (!input) return [];
    var arr = Array.isArray(input) ? input : [input];
    var out = [];
    var seen = Object.create(null);

    for (var i = 0; i < arr.length && out.length < limit; i++) {
      var item = arr[i];
      var text = '';
      if (typeof item === 'string' || typeof item === 'number') {
        text = sanitizeClientText(item);
      } else if (item && typeof item === 'object') {
        var title = pickFirstText(item, ['title_hi', 'title', 'heading', 'label', 'name'], '');
        var body = pickFirstText(item, ['text_hi', 'interpretation_hi', 'summary_hi', 'detail_hi', 'text', 'summary', 'description', 'note', 'detail', 'message'], '');
        if (title && body && title !== body) {
          text = title + ' — ' + body;
        } else {
          text = body || title;
        }
      }
      if (text && !seen[text]) {
        seen[text] = true;
        out.push(text);
      }
    }
    return out;
  }

  function formatTimestamp(ts) {
    if (!ts) return '—';
    if (ts instanceof Date && !isNaN(ts.getTime())) {
      return formatDateReadable(ts);
    }
    var raw = String(ts).trim();
    if (!raw) return '—';
    // If ISO string, format cleanly while keeping date/time clear
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(raw)) {
      var parsed = new Date(raw);
      if (!isNaN(parsed.getTime())) {
        return formatDateReadable(parsed);
      }
    }
    return raw;
  }

  function formatDateReadable(d) {
    var dd = String(d.getDate()).padStart(2, '0');
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var yyyy = String(d.getFullYear());
    var hh = String(d.getHours()).padStart(2, '0');
    var min = String(d.getMinutes()).padStart(2, '0');
    return dd + '-' + mm + '-' + yyyy + ' | ' + hh + ':' + min;
  }

  function sanitizeFilenameSegment(val, fallback) {
    var cleaned = String(val == null ? '' : val)
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '_')
      .replace(/[^a-zA-Z0-9\u0900-\u097F_-]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^[_-]+|[_-]+$/g, '')
      .slice(0, 40);
    return cleaned || fallback;
  }

  var EDITED_SECTION_LABELS_HI = {
    conclusion: 'मुख्य निष्कर्ष',
    timing: 'सक्रिय दशा-गोचर समय',
    yogasCautions: 'शुभ योग व सावधानियाँ',
    remedies: 'सरल व्यावहारिक उपाय'
  };

  function getFaladeshObj(payload) {
    if (!payload || typeof payload !== 'object') return null;
    var candidate = payload.faladesh || payload.evaluation || (payload.data && (payload.data.core || payload.data.evaluation)) || null;
    if (candidate && typeof candidate === 'object' && candidate.core && typeof candidate.core === 'object') {
      return candidate.core;
    }
    return candidate && typeof candidate === 'object' ? candidate : null;
  }

  function normalizeEditedFaladesh(payload) {
    var raw = payload && (payload.editedFaladesh || payload.edited_faladesh);
    if (!raw && globalObj && globalObj.TsjSingleFaladeshUi && typeof globalObj.TsjSingleFaladeshUi.getEditedFaladeshForChart === 'function') {
      try {
        var cId = (payload && (payload.chartId || (payload.chart && payload.chart.id) || (payload.client && (payload.client.chart_id || payload.client.id)))) || '';
        raw = globalObj.TsjSingleFaladeshUi.getEditedFaladeshForChart(cId);
      } catch (_err) {
        raw = null;
      }
    }
    if (!raw || typeof raw !== 'object') return [];
    var housesMap = (raw.houses && typeof raw.houses === 'object') ? raw.houses : raw;
    var keys = Object.keys(housesMap)
      .filter(function (k) { return /^\d+$/.test(k) && Number(k) >= 1 && Number(k) <= 12; })
      .sort(function (a, b) { return Number(a) - Number(b); });

    var entries = [];
    var sectionOrder = ['conclusion', 'timing', 'yogasCautions', 'remedies'];
    for (var i = 0; i < keys.length; i++) {
      var hKey = keys[i];
      var hObj = housesMap[hKey];
      if (!hObj || typeof hObj !== 'object') continue;
      var sections = [];
      for (var s = 0; s < sectionOrder.length; s++) {
        var secKey = sectionOrder[s];
        var lines = normalizeStringList(hObj[secKey], 6);
        if (lines.length > 0) {
          sections.push({
            key: secKey,
            title: EDITED_SECTION_LABELS_HI[secKey] || secKey,
            lines: lines
          });
        }
      }
      if (sections.length > 0) {
        entries.push({
          house: Number(hKey),
          label: 'भाव ' + hKey,
          sections: sections
        });
      }
    }
    return entries;
  }

  function toBoolSetting(val, defaultVal) {
    if (val === undefined || val === null || val === '') return defaultVal;
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val !== 0;
    var s = String(val).trim().toLowerCase();
    if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false;
    if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
    return defaultVal;
  }

  function readStoredPdfSettings() {
    var stored = {};
    try {
      var storage = (globalObj && globalObj.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (storage && typeof storage.getItem === 'function') {
        var keys = ['tsj9_settings_v1', 'tsj_settings', 'tsjSettings'];
        for (var i = 0; i < keys.length; i++) {
          var raw = storage.getItem(keys[i]);
          if (raw) {
            try {
              var parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object') Object.assign(stored, parsed);
            } catch (_e) {}
          }
        }
      }
    } catch (_e) {}
    try {
      if (globalObj && globalObj.TsjSettingsCenter && typeof globalObj.TsjSettingsCenter.loadStoredSettings === 'function') {
        var sc = globalObj.TsjSettingsCenter.loadStoredSettings();
        if (sc && typeof sc === 'object') Object.assign(stored, sc);
      }
    } catch (_e) {}
    return stored;
  }

  function resolvePdfSettings(payload) {
    var storedSettings = readStoredPdfSettings();
    var globalSettings = (globalObj && globalObj.__tsjSettings && typeof globalObj.__tsjSettings === 'object')
      ? globalObj.__tsjSettings
      : {};
    var payloadSettings = (payload && payload.settings && typeof payload.settings === 'object')
      ? payload.settings
      : {};
    var merged = Object.assign({}, storedSettings, globalSettings, payloadSettings);

    var rawPaper = String(merged.pdfPaperSize || merged.report_paper_size || 'A4').trim().toLowerCase();
    var pdfPaperSize = (rawPaper === 'letter' || rawPaper === 'us_letter' || rawPaper === 'us letter') ? 'Letter'
      : ((rawPaper === 'legal' || rawPaper === 'us_legal') ? 'Legal'
        : (rawPaper === 'a5' ? 'A5' : 'A4'));
    var pdfIncludeShlokaCitations = toBoolSetting(merged.pdfIncludeShlokaCitations, true);
    var pdfIncludePanditQr = toBoolSetting(merged.pdfIncludePanditQr, true);
    var pdfWatermarkText = typeof merged.pdfWatermarkText === 'string'
      ? merged.pdfWatermarkText.trim().slice(0, 80)
      : '';
    var panditContact = pickFirstText(merged, ['panditPhone', 'clinicPhone', 'panditContact', 'phone', 'astrologerPhone'], '');

    return {
      pdfPaperSize: pdfPaperSize,
      pdfIncludeShlokaCitations: pdfIncludeShlokaCitations,
      pdfIncludePanditQr: pdfIncludePanditQr,
      pdfWatermarkText: pdfWatermarkText,
      panditContact: panditContact
    };
  }

  function renderOfflinePanditQrHtml(approvedBy, settings) {
    var contactLine = (settings && settings.panditContact)
      ? settings.panditContact
      : 'Tekri Sarkar Jyotish · TSJ 9.0';
    return (
      '<div class="pandit-qr-box" data-pandit-qr="true" aria-label="Pandit Ji Verification QR">' +
        '<svg class="pandit-qr-svg" width="54" height="54" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' +
          '<rect width="21" height="21" fill="#ffffff"/>' +
          '<rect x="1" y="1" width="6" height="6" fill="none" stroke="#7a1e1e" stroke-width="1.2"/>' +
          '<rect x="2.8" y="2.8" width="2.4" height="2.4" fill="#7a1e1e"/>' +
          '<rect x="14" y="1" width="6" height="6" fill="none" stroke="#7a1e1e" stroke-width="1.2"/>' +
          '<rect x="15.8" y="2.8" width="2.4" height="2.4" fill="#7a1e1e"/>' +
          '<rect x="1" y="14" width="6" height="6" fill="none" stroke="#7a1e1e" stroke-width="1.2"/>' +
          '<rect x="2.8" y="15.8" width="2.4" height="2.4" fill="#7a1e1e"/>' +
          '<rect x="9" y="2" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="11" y="4" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="9" y="6" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="2" y="9" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="5" y="10" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="9" y="9" width="3" height="3" fill="#c68a1e"/>' +
          '<rect x="14" y="9" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="17" y="10" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="9" y="14" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="12" y="13" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="15" y="14" width="2" height="2" fill="#7a1e1e"/>' +
          '<rect x="18" y="16" width="1.5" height="1.5" fill="#7a1e1e"/>' +
          '<rect x="11" y="17" width="2" height="2" fill="#7a1e1e"/>' +
          '<rect x="15" y="18" width="1.5" height="1.5" fill="#7a1e1e"/>' +
        '</svg>' +
        '<div class="pandit-qr-caption">' +
          '<div><strong>पंडित जी सत्यापन QR</strong></div>' +
          '<div>' + escapeHtml(approvedBy || 'Pt. Ankit Sharma') + '</div>' +
          '<div>' + escapeHtml(contactLine) + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderWatermarkHtml(watermarkText) {
    if (!watermarkText) return '';
    return '<div class="pdf-watermark" data-pdf-watermark="true" aria-hidden="true">' + escapeHtml(watermarkText) + '</div>';
  }

  function isPayloadApproved(payload) {
    return Boolean(payload && payload.conclusion && payload.conclusion.approved === true);
  }

  function normalizeClient(payload) {
    var c = (payload && (payload.client || payload.native || payload.profile)) || {};
    var fal = getFaladeshObj(payload);
    var chartLagna = payload && payload.chart && payload.chart.lagna
      ? (payload.chart.lagna.name_hi || payload.chart.lagna.name || formatSign(payload.chart.lagna.signNum || payload.chart.lagna.sign))
      : '';
    var expLagna = fal && fal.explanation_8_points && fal.explanation_8_points.p2_chart_basis
      ? formatSign(fal.explanation_8_points.p2_chart_basis.lagna_sign)
      : '';

    return {
      name: pickFirstText(c, ['name', 'display_name', 'fullName', 'nativeName', 'clientName'], 'जातक'),
      dob: pickFirstText(c, ['dob', 'birth_date', 'birthDate', 'dateOfBirth', 'date'], '—'),
      tob: pickFirstText(c, ['tob', 'birth_time', 'birthTime', 'timeOfBirth', 'time'], '—'),
      place: pickFirstText(c, ['place', 'place_name', 'birthPlace', 'pob', 'city', 'location'], '—'),
      lagna: pickFirstText(c, ['lagna', 'lagnaHi', 'lagnaName', 'ascendant'], chartLagna || expLagna || '—'),
      rashi: pickFirstText(c, ['rashi', 'moonSign', 'chandraRashi', 'moon_sign', 'rashi_hi'], (payload && payload.chart && payload.chart.planets && payload.chart.planets.Mo && (payload.chart.planets.Mo.sign_hi || formatSign(payload.chart.planets.Mo.signNum || payload.chart.planets.Mo.sign))) || ''),
      nakshatra: pickFirstText(c, ['nakshatra', 'janmaNakshatra', 'birth_nakshatra', 'moon_nakshatra'], (payload && payload.chart && payload.chart.planets && payload.chart.planets.Mo && (payload.chart.planets.Mo.nakshatra_hi || payload.chart.planets.Mo.nakshatra)) || ''),
      caseId: pickFirstText(c, ['caseId', 'consultationId', 'client_id', 'id'], '')
    };
  }

  function normalizeKundliSummary(payload, client) {
    var ks = (payload && (payload.kundliSummary || payload.kundli_summary || payload.chartSummary)) || {};
    var rows = [];

    if (typeof ks === 'string') {
      var cleanedStr = sanitizeClientText(ks);
      if (cleanedStr) return { headline: cleanedStr, items: [] };
    }

    if (Array.isArray(ks)) {
      return { headline: '', items: normalizeStringList(ks, 6) };
    }

    var headline = pickFirstText(ks, ['overview', 'summary', 'summary_hi', 'headline', 'note'], '');
    var items = [];

    var pairs = [
      ['लग्न एवं लग्नेश', pickFirstText(ks, ['lagnaSummary', 'lagnaLord', 'lagna_summary'], '')],
      ['चंद्र राशि एवं नक्षत्र', pickFirstText(ks, ['moonSummary', 'rashiNakshatra'], client.rashi ? (client.rashi + (client.nakshatra ? ' / ' + client.nakshatra : '')) : '')],
      ['प्रमुख योग एवं बल', pickFirstText(ks, ['keyYogas', 'yogas', 'strengthSummary'], '')],
      ['वर्तमान महादशा', pickFirstText(ks, ['currentDasha', 'activeDasha', 'dashaSummary'], '')],
      ['प्रमुख विषय भाव', pickFirstText(ks, ['primaryHouseSummary', 'topicHouse'], '')]
    ];

    for (var i = 0; i < pairs.length; i++) {
      if (pairs[i][1]) {
        rows.push({ label: pairs[i][0], value: pairs[i][1] });
      }
    }

    if (Array.isArray(ks.highlights) || Array.isArray(ks.points)) {
      items = normalizeStringList(ks.highlights || ks.points, 5);
    }

    // Fallback from faladesh/evaluation explanation_8_points if present
    var fal = getFaladeshObj(payload);
    var exp = fal && fal.explanation_8_points;
    if (rows.length === 0 && exp && exp.p2_chart_basis) {
      var basis = exp.p2_chart_basis;
      if (basis.primary_house) {
        var bhText = 'भाव ' + basis.primary_house;
        if (basis.primary_bhavesh && basis.primary_bhavesh.lord) {
          bhText += ' (भावेश: ' + formatPlanet(basis.primary_bhavesh.lord);
          if (basis.primary_bhavesh.placed_in_house) {
            bhText += ', स्थित: भाव ' + basis.primary_bhavesh.placed_in_house;
          }
          if (basis.primary_bhavesh.dignity) {
            bhText += ', स्थिति: ' + formatDignity(basis.primary_bhavesh.dignity);
          }
          bhText += ')';
        }
        rows.push({ label: 'प्रमुख विषय भाव', value: bhText });
      }
      if (basis.recommended_varga) {
        rows.push({ label: 'सहायक वर्ग कुंडली', value: VARGA_HI_MAP[basis.recommended_varga] || basis.recommended_varga });
      }
    }

    return { headline: headline, rows: rows, items: items };
  }

  function normalizeTopic(payload) {
    var fal = getFaladeshObj(payload);
    var rawTopic = payload && (payload.topicHi || payload.topic_hi || payload.topicLabel || payload.topic || (fal && (fal.topic_hi || fal.topic)));
    var key = String(rawTopic || 'general').trim().toLowerCase();
    var topicLabel = TOPIC_HI_MAP[key] || sanitizeClientText(rawTopic) || TOPIC_HI_MAP.general;

    var mainConclusion = pickFirstText(payload, ['topicMainConclusion', 'topicConclusion', 'mainConclusion', 'verdictHi', 'verdict_hi'], '');
    if (!mainConclusion && fal && fal.explanation_8_points) {
      mainConclusion = sanitizeClientText(fal.explanation_8_points.p1_conclusion_hi);
    }
    if (!mainConclusion && payload && payload.conclusion) {
      mainConclusion = pickFirstText(payload.conclusion, ['topicSummary', 'shortSummary', 'summary', 'finalText', 'finalConclusion', 'astrologerConclusion', 'text'], '');
    }

    return {
      label: topicLabel,
      mainConclusion: mainConclusion || 'कुंडली के भाव, भावेश, कारक ग्रह एवं वर्तमान दशा के समन्वित अध्ययन के आधार पर संतुलित परिणाम प्राप्त होते हैं।'
    };
  }

  function normalizeSignals(payload) {
    var positives = normalizeStringList(
      payload && (payload.positiveSignals || payload.positives || payload.supportingSignals || payload.strengths),
      6
    );
    var challenges = normalizeStringList(
      payload && (payload.challenges || payload.cautions || payload.negativeSignals || payload.opposingSignals || payload.weaknesses),
      6
    );

    var fal = getFaladeshObj(payload);
    var exp = fal && fal.explanation_8_points;
    if (positives.length === 0 && exp && Array.isArray(exp.p5_supporting_conditions)) {
      positives = normalizeStringList(exp.p5_supporting_conditions, 5);
    }
    if (challenges.length === 0 && exp && Array.isArray(exp.p6_opposing_and_exceptions)) {
      challenges = normalizeStringList(exp.p6_opposing_and_exceptions, 5);
    }

    return { positives: positives, challenges: challenges };
  }

  function normalizePlanetBhavaAnalysis(payload) {
    var raw = payload && (payload.planetBhavaAnalysis || payload.planetAnalysis || payload.bhavaAnalysis);
    var rows = [];

    if (Array.isArray(raw)) {
      for (var i = 0; i < raw.length && rows.length < 8; i++) {
        var it = raw[i];
        if (typeof it === 'string') {
          var s = sanitizeClientText(it);
          if (s) rows.push({ factor: 'ग्रह / भाव ' + (i + 1), status: 'सक्रिय', meaning: s });
        } else if (it && typeof it === 'object') {
          var factor = pickFirstText(it, ['factor', 'planetBhava', 'label', 'title'], '');
          if (!factor) {
            var pName = it.planet ? formatPlanet(it.planet) : '';
            var hName = it.house ? ('भाव ' + it.house) : (it.bhava ? String(it.bhava) : '');
            factor = [pName, hName].filter(Boolean).join(' · ') || ('ग्रह / भाव ' + (i + 1));
          }
          var statusParts = [];
          if (it.status) statusParts.push(sanitizeClientText(it.status));
          else if (it.dignity) statusParts.push(formatDignity(it.dignity));
          if (it.sign) statusParts.push(formatSign(it.sign) + ' राशि');
          if (it.retrograde) statusParts.push('वक्री');
          if (it.combust) statusParts.push('अस्त');

          var meaning = pickFirstText(it, ['interpretation_hi', 'meaning_hi', 'summary_hi', 'effect_hi', 'analysis', 'meaning', 'summary', 'note', 'description'], 'कुंडली के विषय-भाव पर प्रत्यक्ष प्रभाव।');
          rows.push({
            factor: factor,
            status: statusParts.join(' · ') || 'सक्रिय',
            meaning: meaning
          });
        }
      }
    } else if (typeof raw === 'string' && sanitizeClientText(raw)) {
      rows.push({ factor: 'ग्रह एवं भाव सारांश', status: 'सक्रिय', meaning: sanitizeClientText(raw) });
    }

    var fal = getFaladeshObj(payload);
    var exp = fal && fal.explanation_8_points;
    if (rows.length === 0 && exp && Array.isArray(exp.p3_active_planets_and_houses)) {
      for (var j = 0; j < exp.p3_active_planets_and_houses.length && rows.length < 6; j++) {
        var ap = exp.p3_active_planets_and_houses[j];
        var info = ap.info || {};
        var st = [];
        if (info.dignity) st.push(formatDignity(info.dignity));
        if (info.retrograde) st.push('वक्री');
        if (info.combust) st.push('अस्त');
        rows.push({
          factor: formatPlanet(ap.planet) + ' · भाव ' + (ap.house || '—'),
          status: st.join(' · ') || 'स्थित',
          meaning: 'विषय से संबंधित भाव ' + (ap.house || '—') + ' में ' + formatPlanet(ap.planet) + ' की सक्रिय उपस्थिति।'
        });
      }
    }

    return rows;
  }

  function normalizeDashaGochar(payload) {
    var dg = (payload && (payload.dashaGochar || payload.dashaAndGochar || payload.timingContext)) || {};
    var dashaText = '';
    var gocharText = '';

    if (typeof dg === 'string') {
      dashaText = sanitizeClientText(dg);
    } else if (dg && typeof dg === 'object') {
      var dObj = dg.activeDasha || dg.dasha || payload.activeDasha;
      if (typeof dObj === 'string') {
        dashaText = sanitizeClientText(dObj);
      } else if (dObj && typeof dObj === 'object') {
        var md = dObj.md || dObj.mahadasha || '';
        var ad = dObj.ad || dObj.antardasha || '';
        var pd = dObj.pd || dObj.pratyantardasha || '';
        var chain = [md ? 'महादशा: ' + formatPlanet(md) : '', ad ? 'अन्तर्दशा: ' + formatPlanet(ad) : '', pd ? 'प्रत्यन्तर्दशा: ' + formatPlanet(pd) : ''].filter(Boolean).join(' · ');
        var period = pickFirstText(dObj, ['period', 'duration', 'dates', 'window'], '');
        var dNote = pickFirstText(dObj, ['note', 'summary', 'interpretation_hi', 'effect'], '');
        dashaText = [chain, period ? ('अवधि: ' + period) : '', dNote].filter(Boolean).join(' — ');
      }
      if (!dashaText) {
        dashaText = pickFirstText(dg, ['dashaSummary', 'dasha_hi', 'dashaText'], '');
      }

      var gObj = dg.gochar || dg.transit || payload.gochar;
      if (typeof gObj === 'string') {
        gocharText = sanitizeClientText(gObj);
      } else if (Array.isArray(gObj)) {
        gocharText = normalizeStringList(gObj, 4).join(' • ');
      } else if (gObj && typeof gObj === 'object') {
        gocharText = pickFirstText(gObj, ['summary', 'summary_hi', 'note', 'interpretation_hi', 'doubleTransit'], '');
      }
      if (!gocharText) {
        gocharText = pickFirstText(dg, ['gocharSummary', 'gochar_hi', 'transitSummary'], '');
      }
    }

    var fal = getFaladeshObj(payload);
    var exp = fal && fal.explanation_8_points;
    if (!dashaText && exp && exp.p8_dasha_and_gochar) {
      dashaText = sanitizeClientText(exp.p8_dasha_and_gochar);
    }

    return {
      dasha: dashaText || 'सक्रिय महादशा एवं अन्तर्दशा के अनुसार क्रमिक परिणाम अपेक्षित हैं।',
      gochar: gocharText || 'गुरु एवं शनि के द्विगोचर के साथ विषयगत फल का समयबद्ध प्रकटीकरण होगा।'
    };
  }

  function normalizeVargaConfirmation(payload) {
    var raw = payload && (payload.vargaConfirmation || payload.varga || payload.vargas);
    var items = [];

    if (typeof raw === 'string' && sanitizeClientText(raw)) {
      items.push({ chart: 'संबंधित वर्ग कुंडली', status: 'परीक्षित', summary: sanitizeClientText(raw) });
    } else if (Array.isArray(raw)) {
      for (var i = 0; i < raw.length && items.length < 4; i++) {
        var v = raw[i];
        if (typeof v === 'string') {
          items.push({ chart: 'वर्ग पुष्टि', status: 'सक्रिय', summary: sanitizeClientText(v) });
        } else if (v && typeof v === 'object') {
          var code = pickFirstText(v, ['code', 'varga', 'chart', 'name'], 'D9');
          items.push({
            chart: VARGA_HI_MAP[code] || code,
            status: pickFirstText(v, ['status', 'strength', 'verdict'], 'पुष्ट'),
            summary: pickFirstText(v, ['summary_hi', 'summary', 'note', 'interpretation_hi', 'detail', 'description'], 'लग्न कुंडली के संकेत का समर्थन।')
          });
        }
      }
    } else if (raw && typeof raw === 'object') {
      var vCode = pickFirstText(raw, ['code', 'varga', 'target_varga', 'chart', 'name'], 'D9');
      items.push({
        chart: VARGA_HI_MAP[vCode] || vCode,
        status: pickFirstText(raw, ['status', 'confirmation_status', 'varga_status', 'strength', 'verdict'], 'पुष्ट'),
        summary: pickFirstText(raw, ['summary_hi', 'summary', 'divergence_note_hi', 'note', 'interpretation_hi', 'detail', 'description'], 'संबंधित वर्ग कुंडली द्वारा प्रमुख फल की पुष्टि होती है।')
      });
    }

    var fal = getFaladeshObj(payload);
    var exp = fal && fal.explanation_8_points;
    if (items.length === 0 && exp && exp.p2_chart_basis && exp.p2_chart_basis.recommended_varga) {
      var recCode = exp.p2_chart_basis.recommended_varga;
      items.push({
        chart: VARGA_HI_MAP[recCode] || recCode,
        status: 'अनुशंसित परीक्षण',
        summary: 'विषय की सूक्ष्म पुष्टि हेतु ' + (VARGA_HI_MAP[recCode] || recCode) + ' का समन्वय किया गया है।'
      });
    }

    return items;
  }

  function normalizeEvidence(payload) {
    var shastraList = [];
    var gurujiList = [];

    var rawShastra = payload && (payload.shastraEvidence || payload.verifiedShastraEvidence || payload.classicalEvidence);
    var rawGuruji = payload && (payload.gurujiCommentary || payload.gurujiNotes || payload.gurujiEvidence);

    function pushShastra(item) {
      if (!item || shastraList.length >= 4) return;
      if (typeof item === 'string') {
        var s = sanitizeClientText(item);
        if (s) shastraList.push({ book: 'प्रमाणित शास्त्रीय ग्रंथ', adhyay: '', shloka: '', meaning: s });
        return;
      }
      if (typeof item === 'object') {
        var book = pickFirstText(item, ['book', 'granth', 'text', 'source', 'authority', 'title'], 'प्रमाणित शास्त्रीय ग्रंथ');
        var adhyay = pickFirstText(item, ['adhyay', 'chapter', 'adhyaya', 'section'], '');
        var shloka = pickFirstText(item, ['shloka', 'verse', 'sutra', 'sanskrit_ref', 'ref'], '');
        var meaning = pickFirstText(item, ['meaning_hi', 'interpretation_hi', 'summary_hi', 'meaning', 'summary', 'text_hi', 'note', 'description'], '');
        if (book || meaning) {
          shastraList.push({ book: book, adhyay: adhyay, shloka: shloka, meaning: meaning || 'शास्त्रीय सिद्धांत के अनुसार विषयगत फल।' });
        }
      }
    }

    function pushGuruji(item) {
      if (!item || gurujiList.length >= 4) return;
      if (typeof item === 'string') {
        var g = sanitizeClientText(item);
        if (g) gurujiList.push({ source: 'गुरुजी व्याख्या', text: g });
        return;
      }
      if (typeof item === 'object') {
        var src = pickFirstText(item, ['source', 'authority', 'lesson', 'title', 'ref'], 'गुरुजी व्याख्या');
        var txt = pickFirstText(item, ['commentary_hi', 'commentary', 'interpretation_hi', 'text_hi', 'summary_hi', 'text', 'summary', 'note', 'description'], '');
        if (txt) {
          gurujiList.push({ source: src, text: txt });
        }
      }
    }

    if (Array.isArray(rawShastra)) {
      for (var i = 0; i < rawShastra.length; i++) pushShastra(rawShastra[i]);
    } else if (rawShastra) {
      pushShastra(rawShastra);
    }

    if (Array.isArray(rawGuruji)) {
      for (var j = 0; j < rawGuruji.length; j++) pushGuruji(rawGuruji[j]);
    } else if (rawGuruji) {
      pushGuruji(rawGuruji);
    }

    // Also inspect combined evidence or faladesh/evaluation fired_rules while strictly separating Shastra vs Guruji
    var fal = getFaladeshObj(payload);
    var combined = (payload && payload.evidence) || (fal && (fal.fired_rules || fal.rules || fal.relevantRules || (fal.level3_shastra_evidence && fal.level3_shastra_evidence.all_evidence))) || [];
    if (Array.isArray(combined) && (shastraList.length === 0 || gurujiList.length === 0)) {
      for (var k = 0; k < combined.length; k++) {
        var r = combined[k];
        if (!r || typeof r !== 'object') continue;
        var level = String(r.source_hierarchy_level || r.type || r.category || '').toLowerCase();
        var auth = String(r.attributed_teacher_or_text || r.authority || '').toLowerCase();
        var isGuruji = level.indexOf('guruji') !== -1 || level.indexOf('practitioner') !== -1 || auth.indexOf('guruji') !== -1 || auth.indexOf('गुरुजी') !== -1;

        if (isGuruji) {
          pushGuruji({
            source: r.attributed_teacher_or_text || r.source || 'गुरुजी किताबी व्याख्या',
            text: r.interpretation_hi || r.commentary || r.title || r.summary
          });
        } else {
          var cs = r.classical_source || r.shastra_reference || {};
          pushShastra({
            book: cs.text || r.book || r.attributed_teacher_or_text || 'शास्त्रीय ग्रंथ',
            adhyay: cs.chapter || r.adhyay || r.chapter || '',
            shloka: cs.verse || cs.sanskrit_ref || r.shloka || '',
            meaning: r.interpretation_hi || r.meaning || r.title || r.summary
          });
        }
      }
    }

    return { shastra: shastraList, guruji: gurujiList };
  }

  function renderBullets(items, emptyFallback) {
    if (!items || items.length === 0) {
      return '<p class="muted-note">' + escapeHtml(emptyFallback) + '</p>';
    }
    var html = '<ul class="clean-list">';
    for (var i = 0; i < items.length; i++) {
      html += '<li>' + escapeHtml(items[i]) + '</li>';
    }
    html += '</ul>';
    return html;
  }

  function renderPageHeader(pageNum, topicLabel, clientName) {
    return (
      '<header class="page-header">' +
        '<div class="brand-lockup">' +
          '<div class="brand-emblem" aria-hidden="true">ॐ</div>' +
          '<div class="brand-text">' +
            '<div class="brand-title-hi">' + escapeHtml(BRAND_HI) + '</div>' +
            '<div class="brand-title-en">' + escapeHtml(BRAND_EN) + ' · प्रमाणित ग्राहक फलादेश रिपोर्ट</div>' +
          '</div>' +
        '</div>' +
        '<div class="page-meta">' +
          '<div class="page-topic">' + escapeHtml(topicLabel) + '</div>' +
          '<div class="page-counter">जातक: ' + escapeHtml(clientName) + ' · पृष्ठ ' + pageNum + ' / 3</div>' +
        '</div>' +
      '</header>'
    );
  }

  function renderPageFooter(pageNum, approvedBy) {
    return (
      '<footer class="page-footer">' +
        '<span>' + escapeHtml(BRAND_EN) + '</span>' +
        '<span>स्वीकृत परामर्श प्रति' + (approvedBy ? ' · ' + escapeHtml(approvedBy) : '') + '</span>' +
        '<span>पृष्ठ ' + pageNum + ' / 3</span>' +
      '</footer>'
    );
  }

  function buildStyles(settings) {
    var allowedPapers = { A4: '266mm', Letter: '248mm', Legal: '320mm', A5: '180mm' };
    var paperSize = (settings && allowedPapers[settings.pdfPaperSize]) ? settings.pdfPaperSize : 'A4';
    var pageMinHeight = allowedPapers[paperSize];
    return [
      '@page { size: ' + paperSize + '; margin: 14mm; }',
      '* { box-sizing: border-box; }',
      'html, body { margin: 0; padding: 0; background: #ffffff; color: #1f2937; font-family: "Noto Sans Devanagari", "Nirmala UI", "Mangal", "Kohinoor Devanagari", "Segoe UI", system-ui, sans-serif; font-size: 10.5pt; line-height: 1.52; -webkit-print-color-adjust: exact; print-color-adjust: exact; }',
      '.pdf-document { width: 100%; }',
      '.pdf-page { position: relative; overflow: hidden; page-break-after: always; break-after: page; min-height: ' + pageMinHeight + '; display: flex; flex-direction: column; justify-content: space-between; padding: 0; }',
      '.pdf-page:last-of-type { page-break-after: auto; break-after: auto; }',
      '.page-body { flex: 1 1 auto; position: relative; z-index: 1; }',
      '.pdf-watermark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 0; font-size: 38pt; font-weight: 700; color: #7a1e1e; opacity: 0.065; transform: rotate(-30deg); text-align: center; white-space: nowrap; user-select: none; }',
      '.page-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #7a1e1e; padding-bottom: 8px; margin-bottom: 14px; }',
      '.brand-lockup { display: flex; align-items: center; gap: 10px; }',
      '.brand-emblem { width: 34px; height: 34px; border-radius: 50%; background: #7a1e1e; color: #fef3c7; display: flex; align-items: center; justify-content: center; font-size: 16pt; font-weight: 700; flex-shrink: 0; }',
      '.brand-title-hi { font-size: 13pt; font-weight: 700; color: #7a1e1e; letter-spacing: 0.2px; }',
      '.brand-title-en { font-size: 8.5pt; color: #6b7280; }',
      '.page-meta { text-align: right; }',
      '.page-topic { font-size: 9.5pt; font-weight: 700; color: #92400e; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 4px; padding: 2px 8px; display: inline-block; }',
      '.page-counter { font-size: 8.5pt; color: #4b5563; margin-top: 3px; }',
      '.section { margin-bottom: 13px; break-inside: avoid; }',
      '.section-title { font-size: 11.2pt; font-weight: 700; color: #7a1e1e; border-left: 4px solid #c68a1e; padding-left: 8px; margin: 0 0 8px 0; }',
      '.client-grid { width: 100%; border-collapse: collapse; background: #fffdf8; border: 1px solid #e5d5b7; border-radius: 6px; overflow: hidden; }',
      '.client-grid td { padding: 6px 10px; border: 1px solid #ecdcc2; font-size: 9.8pt; vertical-align: top; }',
      '.client-grid .field-label { font-weight: 700; color: #7a1e1e; width: 16%; background: #fdf6e7; }',
      '.client-grid .field-value { color: #111827; width: 34%; }',
      '.summary-box { background: #fffdf8; border: 1px solid #e5d5b7; border-radius: 6px; padding: 10px 12px; }',
      '.summary-kv { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 14px; margin-top: 6px; }',
      '.summary-kv-item { font-size: 9.6pt; }',
      '.summary-kv-item strong { color: #7a1e1e; }',
      '.conclusion-hero { background: #fdf6e7; border: 1.5px solid #c68a1e; border-left: 5px solid #7a1e1e; border-radius: 6px; padding: 11px 14px; font-size: 10.4pt; color: #1f2937; }',
      '.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }',
      '.signal-card { border-radius: 6px; padding: 10px 12px; border: 1px solid #e5e7eb; }',
      '.signal-card--positive { background: #f0fdf4; border-color: #86efac; }',
      '.signal-card--challenge { background: #fff7ed; border-color: #fdba74; }',
      '.signal-card-title { font-size: 10.2pt; font-weight: 700; margin: 0 0 6px 0; }',
      '.signal-card--positive .signal-card-title { color: #166534; }',
      '.signal-card--challenge .signal-card-title { color: #9a3412; }',
      '.clean-list { margin: 0; padding-left: 18px; }',
      '.clean-list li { margin-bottom: 4px; font-size: 9.7pt; }',
      '.data-table { width: 100%; border-collapse: collapse; font-size: 9.4pt; }',
      '.data-table th { background: #7a1e1e; color: #ffffff; text-align: left; padding: 6px 8px; font-weight: 700; border: 1px solid #7a1e1e; }',
      '.data-table td { padding: 6px 8px; border: 1px solid #e5d5b7; vertical-align: top; }',
      '.data-table tr:nth-child(even) td { background: #fffdf8; }',
      '.info-card { background: #fffdf8; border: 1px solid #e5d5b7; border-radius: 6px; padding: 9px 11px; font-size: 9.6pt; }',
      '.info-card-label { font-weight: 700; color: #7a1e1e; margin-bottom: 4px; font-size: 9.9pt; }',
      '.varga-list { display: grid; grid-template-columns: 1fr; gap: 6px; }',
      '.varga-item { background: #f9fafb; border: 1px solid #d1d5db; border-left: 4px solid #7a1e1e; border-radius: 5px; padding: 7px 10px; font-size: 9.5pt; }',
      '.varga-badge { display: inline-block; font-size: 8.5pt; font-weight: 700; color: #7a1e1e; background: #fef3c7; padding: 1px 6px; border-radius: 3px; margin-left: 6px; }',
      '.evidence-split { display: grid; grid-template-columns: 1fr 1fr; gap: 11px; }',
      '.evidence-split--single { grid-template-columns: 1fr; }',
      '.evidence-pane { border-radius: 6px; padding: 9px 11px; border: 1px solid #e5d5b7; }',
      '.evidence-pane--shastra { background: #fffaf0; border-top: 3px solid #7a1e1e; }',
      '.evidence-pane--guruji { background: #fefce8; border-top: 3px solid #b45309; }',
      '.evidence-pane-title { font-size: 9.9pt; font-weight: 700; margin: 0 0 7px 0; }',
      '.evidence-pane--shastra .evidence-pane-title { color: #7a1e1e; }',
      '.evidence-pane--guruji .evidence-pane-title { color: #92400e; }',
      '.evidence-entry { margin-bottom: 7px; padding-bottom: 6px; border-bottom: 1px dashed #e5d5b7; font-size: 9.2pt; }',
      '.evidence-entry:last-child { margin-bottom: 0; padding-bottom: 0; border-bottom: none; }',
      '.evidence-ref { font-weight: 700; color: #7a1e1e; }',
      '.evidence-meta { font-size: 8.6pt; color: #6b7280; }',
      '.final-conclusion-box { background: #fffaf0; border: 2px solid #7a1e1e; border-radius: 8px; padding: 13px 15px; font-size: 10.6pt; line-height: 1.6; color: #111827; }',
      '.edited-faladesh-box { background: #fffdf8; border: 1.5px solid #c68a1e; border-radius: 7px; padding: 9px 12px; margin-top: 8px; font-size: 9.3pt; }',
      '.edited-faladesh-title { font-weight: 700; color: #7a1e1e; margin: 0 0 6px 0; font-size: 9.8pt; }',
      '.edited-house-block { margin-bottom: 6px; padding-bottom: 5px; border-bottom: 1px dashed #e5d5b7; }',
      '.edited-house-block:last-child { margin-bottom: 0; padding-bottom: 0; border-bottom: none; }',
      '.edited-house-head { font-weight: 700; color: #92400e; margin-bottom: 3px; }',
      '.edited-sec-label { font-weight: 700; color: #374151; }',
      '.approval-stamp { display: flex; justify-content: space-between; align-items: center; border: 2px dashed #166534; background: #f0fdf4; border-radius: 8px; padding: 11px 14px; margin-top: 12px; }',
      '.stamp-badge { display: inline-block; border: 2px solid #166534; color: #166534; font-weight: 700; font-size: 10pt; padding: 4px 10px; border-radius: 4px; letter-spacing: 0.5px; background: #ffffff; }',
      '.stamp-details { font-size: 9.4pt; color: #14532d; text-align: right; }',
      '.disclaimer-box { margin-top: 12px; background: #f9fafb; border: 1px solid #d1d5db; border-radius: 6px; padding: 9px 11px; font-size: 8.7pt; color: #4b5563; line-height: 1.48; }',
      '.disclaimer-title { font-weight: 700; color: #374151; margin-bottom: 3px; font-size: 9pt; }',
      '.muted-note { margin: 0; color: #6b7280; font-size: 9.3pt; font-style: italic; }',
      '.pandit-qr-box { display: inline-flex; align-items: center; gap: 8px; padding: 4px 8px; background: #ffffff; border: 1px solid #86efac; border-radius: 6px; }',
      '.pandit-qr-svg { display: block; flex-shrink: 0; }',
      '.pandit-qr-caption { font-size: 7.8pt; line-height: 1.3; color: #14532d; text-align: left; }',
      '.page-footer { position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #d1d5db; padding-top: 6px; margin-top: 10px; font-size: 8.3pt; color: #6b7280; }'
    ].join('\n');
  }

  /**
   * Build clean, print-ready 3-page Hindi client PDF HTML.
   * Strictly enforces the Astrologer Approval Gate before generating output.
   *
   * @param {Object} payload
   * @returns {{ ok: boolean, error?: string, html?: string, filename?: string, meta?: Object }}
   */
  function buildApproved3PageClientPdfHtml(payload) {
    if (!isPayloadApproved(payload)) {
      return {
        ok: false,
        error: APPROVAL_REQUIRED_ERROR
      };
    }

    var pdfSettings = resolvePdfSettings(payload);
    var watermarkHtml = renderWatermarkHtml(pdfSettings.pdfWatermarkText);
    var client = normalizeClient(payload);
    var kundliSummary = normalizeKundliSummary(payload, client);
    var topic = normalizeTopic(payload);
    var signals = normalizeSignals(payload);
    var planetBhavaRows = normalizePlanetBhavaAnalysis(payload);
    var dashaGochar = normalizeDashaGochar(payload);
    var vargas = normalizeVargaConfirmation(payload);
    var evidence = normalizeEvidence(payload);
    var editedFaladeshEntries = normalizeEditedFaladesh(payload);

    var conclusion = payload.conclusion || {};
    var approvedFinalConclusion = pickFirstText(
      conclusion,
      ['finalText', 'finalConclusion', 'approvedConclusion', 'astrologerConclusion', 'text_hi', 'text', 'summary', 'verdictHi'],
      topic.mainConclusion
    );
    var approvedBy = pickFirstText(
      conclusion,
      ['approvedBy', 'astrologerName', 'astrologer', 'reviewer'],
      'पं. अंकित शर्मा (टेकरी सरकार ज्योतिष)'
    );
    var approvedAtRaw = conclusion.approvedAt || conclusion.timestamp || conclusion.approvedOn || '';
    var approvedAt = formatTimestamp(approvedAtRaw);

    var timingSignals = normalizeStringList(
      payload.timingSignals || conclusion.timingSignals || payload.timing || conclusion.timing,
      6
    );
    var practicalAdvice = normalizeStringList(
      payload.practicalAdvice || conclusion.practicalAdvice || payload.guidance || conclusion.guidance || conclusion.clientAdvice || payload.advice || conclusion.advice || payload.remedies,
      6
    );
    var disclaimerText = pickFirstText(payload, ['disclaimer', 'disclaimerHi'], '') ||
      pickFirstText(conclusion, ['disclaimer', 'disclaimerHi'], STANDARD_DISCLAIMER_HI);

    // PAGE 1: Client Details, Kundli Essential Summary, Topic Main Conclusion, Positive Signals & Challenges
    var kundliSummaryHtml = '';
    if (kundliSummary.headline) {
      kundliSummaryHtml += '<p style="margin:0 0 6px 0;">' + escapeHtml(kundliSummary.headline) + '</p>';
    }
    if (kundliSummary.rows && kundliSummary.rows.length > 0) {
      kundliSummaryHtml += '<div class="summary-kv">';
      for (var rIdx = 0; rIdx < kundliSummary.rows.length; rIdx++) {
        kundliSummaryHtml +=
          '<div class="summary-kv-item"><strong>' + escapeHtml(kundliSummary.rows[rIdx].label) + ':</strong> ' +
          escapeHtml(kundliSummary.rows[rIdx].value) + '</div>';
      }
      kundliSummaryHtml += '</div>';
    }
    if (kundliSummary.items && kundliSummary.items.length > 0) {
      kundliSummaryHtml += '<div style="margin-top:6px;">' + renderBullets(kundliSummary.items, '') + '</div>';
    }
    if (!kundliSummaryHtml) {
      kundliSummaryHtml = '<p class="muted-note">जन्म-लग्न (' + escapeHtml(client.lagna) + ') तथा संबंधित भावों के आधार पर कुंडली का समग्र परीक्षण किया गया है।</p>';
    }

    var page1Html =
      '<section class="pdf-page" data-page="1">' +
        watermarkHtml +
        '<div class="page-body">' +
          renderPageHeader(1, topic.label, client.name) +
          '<div class="section">' +
            '<h2 class="section-title">1. जातक का जन्म विवरण (Client Details)</h2>' +
            '<table class="client-grid">' +
              '<tr>' +
                '<td class="field-label">नाम (Name)</td><td class="field-value">' + escapeHtml(client.name) + '</td>' +
                '<td class="field-label">लग्न (Lagna)</td><td class="field-value">' + escapeHtml(client.lagna) + '</td>' +
              '</tr>' +
              '<tr>' +
                '<td class="field-label">जन्म तिथि (DOB)</td><td class="field-value">' + escapeHtml(client.dob) + '</td>' +
                '<td class="field-label">जन्म समय (TOB)</td><td class="field-value">' + escapeHtml(client.tob) + '</td>' +
              '</tr>' +
              '<tr>' +
                '<td class="field-label">जन्म स्थान (Place)</td><td class="field-value" colspan="3">' + escapeHtml(client.place) +
                (client.rashi ? ' · <strong>चंद्र राशि:</strong> ' + escapeHtml(client.rashi) : '') +
                (client.nakshatra ? ' · <strong>नक्षत्र:</strong> ' + escapeHtml(client.nakshatra) : '') +
                '</td>' +
              '</tr>' +
            '</table>' +
          '</div>' +
          '<div class="section">' +
            '<h2 class="section-title">2. कुंडली का मुख्य सार (Kundli Essential Summary)</h2>' +
            '<div class="summary-box">' + kundliSummaryHtml + '</div>' +
          '</div>' +
          '<div class="section">' +
            '<h2 class="section-title">3. विषय का मुख्य निष्कर्ष (Topic Main Conclusion)</h2>' +
            '<div class="conclusion-hero">' + escapeHtml(topic.mainConclusion) + '</div>' +
          '</div>' +
          '<div class="section">' +
            '<h2 class="section-title">4. सकारात्मक संकेत एवं चुनौतियाँ (Positive Signals &amp; Challenges)</h2>' +
            '<div class="two-col">' +
              '<div class="signal-card signal-card--positive">' +
                '<div class="signal-card-title">✓ सकारात्मक संकेत (Positive Signals)</div>' +
                renderBullets(signals.positives, 'संबंधित भाव एवं शुभ ग्रहों का संतुलित समर्थन उपलब्ध है।') +
              '</div>' +
              '<div class="signal-card signal-card--challenge">' +
                '<div class="signal-card-title">⚠ चुनौतियाँ एवं सावधानियाँ (Challenges)</div>' +
                renderBullets(signals.challenges, 'संबंधित अवधि में धैर्य एवं विवेकपूर्ण निर्णय आवश्यक हैं।') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        renderPageFooter(1, approvedBy) +
      '</section>';

    // PAGE 2: Planet & Bhava Analysis, Active Dasha & Gochar, Relevant Varga Confirmation, Top Verified Shastra Evidence + Guruji Commentary
    var planetTableRows = '';
    if (planetBhavaRows.length > 0) {
      for (var pIdx = 0; pIdx < planetBhavaRows.length; pIdx++) {
        var row = planetBhavaRows[pIdx];
        planetTableRows +=
          '<tr>' +
            '<td><strong>' + escapeHtml(row.factor) + '</strong></td>' +
            '<td>' + escapeHtml(row.status) + '</td>' +
            '<td>' + escapeHtml(row.meaning) + '</td>' +
          '</tr>';
      }
    } else {
      planetTableRows =
        '<tr><td colspan="3" class="muted-note">विषय से संबंधित प्रमुख भावों एवं भावेशों का समन्वित परीक्षण किया गया है।</td></tr>';
    }

    var vargaHtml = '';
    if (vargas.length > 0) {
      vargaHtml = '<div class="varga-list">';
      for (var vIdx = 0; vIdx < vargas.length; vIdx++) {
        vargaHtml +=
          '<div class="varga-item">' +
            '<strong>' + escapeHtml(vargas[vIdx].chart) + '</strong>' +
            '<span class="varga-badge">' + escapeHtml(vargas[vIdx].status) + '</span>' +
            '<div style="margin-top:3px;">' + escapeHtml(vargas[vIdx].summary) + '</div>' +
          '</div>';
      }
      vargaHtml += '</div>';
    } else {
      vargaHtml = '<p class="muted-note">संबंधित वर्ग कुंडली (D9 / D10) के अनुसार मुख्य संकेत का परीक्षण किया गया है।</p>';
    }

    var shastraHtml = '';
    if (evidence.shastra.length > 0) {
      for (var sIdx = 0; sIdx < evidence.shastra.length; sIdx++) {
        var sh = evidence.shastra[sIdx];
        var refMeta = [sh.adhyay ? ('अध्याय: ' + sh.adhyay) : '', sh.shloka ? ('श्लोक/संदर्भ: ' + sh.shloka) : ''].filter(Boolean).join(' · ');
        shastraHtml +=
          '<div class="evidence-entry">' +
            '<div class="evidence-ref">' + escapeHtml(sh.book) + '</div>' +
            (refMeta ? '<div class="evidence-meta">' + escapeHtml(refMeta) + '</div>' : '') +
            '<div>' + escapeHtml(sh.meaning) + '</div>' +
          '</div>';
      }
    } else {
      shastraHtml = '<p class="muted-note">पाराशरी एवं फलदीपिका के मूल शास्त्रीय सिद्धांतों के अनुरूप विश्लेषण किया गया है।</p>';
    }

    var gurujiHtml = '';
    if (evidence.guruji.length > 0) {
      for (var gIdx = 0; gIdx < evidence.guruji.length; gIdx++) {
        var gu = evidence.guruji[gIdx];
        gurujiHtml +=
          '<div class="evidence-entry">' +
            '<div class="evidence-ref" style="color:#92400e;">' + escapeHtml(gu.source) + '</div>' +
            '<div>' + escapeHtml(gu.text) + '</div>' +
          '</div>';
      }
    } else {
      gurujiHtml = '<p class="muted-note">गुरुजी के व्यावहारिक अनुभव के अनुसार देश-काल-पात्र व दशा का समन्वय कर अंतिम फल निर्धारित किया गया है।</p>';
    }

    var page2Html =
      '<section class="pdf-page" data-page="2">' +
        watermarkHtml +
        '<div class="page-body">' +
          renderPageHeader(2, topic.label, client.name) +
          '<div class="section">' +
            '<h2 class="section-title">5. ग्रह एवं भाव विश्लेषण (Planet &amp; Bhava Analysis)</h2>' +
            '<table class="data-table">' +
              '<thead><tr><th style="width:26%;">ग्रह / भाव</th><th style="width:22%;">स्थिति एवं बल</th><th style="width:52%;">फल-विश्लेषण</th></tr></thead>' +
              '<tbody>' + planetTableRows + '</tbody>' +
            '</table>' +
          '</div>' +
          '<div class="section">' +
            '<h2 class="section-title">6. सक्रिय दशा एवं गोचर (Active Dasha &amp; Gochar)</h2>' +
            '<div class="two-col">' +
              '<div class="info-card"><div class="info-card-label">सक्रिय विंशोत्तरी दशा</div><div>' + escapeHtml(dashaGochar.dasha) + '</div></div>' +
              '<div class="info-card"><div class="info-card-label">वर्तमान गोचर प्रभाव</div><div>' + escapeHtml(dashaGochar.gochar) + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="section">' +
            '<h2 class="section-title">7. संबंधित वर्ग कुंडली पुष्टि (Relevant Varga Confirmation)</h2>' +
            vargaHtml +
          '</div>' +
          '<div class="section">' +
            '<h2 class="section-title">' + (pdfSettings.pdfIncludeShlokaCitations ? '8. प्रमाणित शास्त्रीय साक्ष्य एवं गुरुजी व्याख्या (Verified Shastra Evidence &amp; Guruji Commentary)' : '8. गुरुजी व्याख्या एवं व्यावहारिक सार (Guruji Commentary)') + '</h2>' +
            '<div class="evidence-split' + (pdfSettings.pdfIncludeShlokaCitations ? '' : ' evidence-split--single') + '">' +
              (pdfSettings.pdfIncludeShlokaCitations
                ? '<div class="evidence-pane evidence-pane--shastra" data-evidence-block="shastra">' +
                    '<div class="evidence-pane-title">शास्त्र प्रमाण (Book / Adhyay / Shloka)</div>' +
                    shastraHtml +
                  '</div>'
                : '') +
              '<div class="evidence-pane evidence-pane--guruji" data-evidence-block="guruji">' +
                '<div class="evidence-pane-title">गुरुजी व्याख्या (Guruji Commentary)</div>' +
                gurujiHtml +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        renderPageFooter(2, approvedBy) +
      '</section>';

    // PAGE 3: Astrologer's Approved Final Conclusion, Timing Signals, Practical Advice, Approval Stamp, Standard Jyotish Disclaimer
    var page3Html =
      '<section class="pdf-page" data-page="3">' +
        watermarkHtml +
        '<div class="page-body">' +
          renderPageHeader(3, topic.label, client.name) +
          '<div class="section">' +
            '<h2 class="section-title">9. ज्योतिषी का स्वीकृत अंतिम निष्कर्ष (Astrologer\'s Approved Final Conclusion)</h2>' +
            '<div class="final-conclusion-box">' + escapeHtml(approvedFinalConclusion) + '</div>' +
            (editedFaladeshEntries.length > 0
              ? '<div class="edited-faladesh-box" data-edited-faladesh="true">' +
                  '<div class="edited-faladesh-title">✎ पंडित जी द्वारा संपादित सिंगल फलादेश बिंदु (Edited Single Faladesh)</div>' +
                  editedFaladeshEntries.map(function (entry) {
                    return '<div class="edited-house-block">' +
                      '<div class="edited-house-head">' + escapeHtml(entry.label) + '</div>' +
                      entry.sections.map(function (sec) {
                        return '<div><span class="edited-sec-label">' + escapeHtml(sec.title) + ':</span> ' +
                          sec.lines.map(function (ln) { return escapeHtml(ln); }).join(' • ') +
                        '</div>';
                      }).join('') +
                    '</div>';
                  }).join('') +
                '</div>'
              : '') +
          '</div>' +
          '<div class="section">' +
            '<h2 class="section-title">10. समय-संकेत एवं अनुकूल अवधि (Timing Signals)</h2>' +
            '<div class="info-card">' +
              renderBullets(timingSignals, 'वर्तमान दशा एवं गोचर के अनुकूल चरण में प्रमुख प्रगति के संकेत हैं।') +
            '</div>' +
          '</div>' +
          '<div class="section">' +
            '<h2 class="section-title">11. व्यावहारिक मार्गदर्शन एवं सुझाव (Practical Advice)</h2>' +
            '<div class="info-card">' +
              renderBullets(practicalAdvice, 'नियमित अनुशासन, धैर्य और सकारात्मक कर्म के साथ आगे बढ़ना विशेष लाभकारी रहेगा।') +
            '</div>' +
          '</div>' +
          '<div class="section">' +
            '<div class="approval-stamp" data-approval-stamp="true">' +
              '<div>' +
                '<div class="stamp-badge">✓ अंतिम स्वीकृत · APPROVED</div>' +
                '<div style="font-size:8.8pt;color:#166534;margin-top:4px;">' + escapeHtml(BRAND_HI) + '</div>' +
              '</div>' +
              '<div class="stamp-details">' +
                '<div><strong>स्वीकृतिकर्ता (Approved By):</strong> ' + escapeHtml(approvedBy) + '</div>' +
                '<div><strong>स्वीकृति समय (Timestamp):</strong> ' + escapeHtml(approvedAt) + '</div>' +
              '</div>' +
              (pdfSettings.pdfIncludePanditQr ? renderOfflinePanditQrHtml(approvedBy, pdfSettings) : '') +
            '</div>' +
          '</div>' +
          '<div class="disclaimer-box" data-disclaimer="standard-jyotish">' +
            '<div class="disclaimer-title">मानक ज्योतिषीय अस्वीकरण (Standard Jyotish Disclaimer)</div>' +
            '<div>' + escapeHtml(disclaimerText) + '</div>' +
          '</div>' +
        '</div>' +
        renderPageFooter(3, approvedBy) +
      '</section>';

    var fullHtml =
      '<!DOCTYPE html>\n' +
      '<html lang="hi">\n' +
      '<head>\n' +
      '  <meta charset="UTF-8" />\n' +
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n' +
      '  <title>' + escapeHtml(BRAND_EN + ' — ' + client.name + ' (' + topic.label + ')') + '</title>\n' +
      '  <style>\n' + buildStyles(pdfSettings) + '\n  </style>\n' +
      '</head>\n' +
      '<body>\n' +
      '  <main class="pdf-document" data-brand="TSJ 9.0" data-pages="3" data-paper-size="' + escapeHtml(pdfSettings.pdfPaperSize) + '" data-shloka-citations="' + (pdfSettings.pdfIncludeShlokaCitations ? 'true' : 'false') + '" data-pandit-qr="' + (pdfSettings.pdfIncludePanditQr ? 'true' : 'false') + '">\n' +
          page1Html + '\n' +
          page2Html + '\n' +
          page3Html + '\n' +
      '  </main>\n' +
      '</body>\n' +
      '</html>';

    var dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    var filename = 'TSJ90_Faladesh_' + sanitizeFilenameSegment(client.name, 'Client') + '_' + dateStamp + '.pdf';

    return {
      ok: true,
      html: fullHtml,
      filename: filename,
      meta: {
        pages: 3,
        approved: true,
        approvedBy: approvedBy,
        approvedAt: approvedAt,
        topic: topic.label,
        clientName: client.name,
        brand: BRAND_EN,
        paperSize: pdfSettings.pdfPaperSize,
        includeShlokaCitations: pdfSettings.pdfIncludeShlokaCitations,
        includePanditQr: pdfSettings.pdfIncludePanditQr,
        watermarkText: pdfSettings.pdfWatermarkText
      }
    };
  }

  return Object.freeze({
    BRAND_EN: BRAND_EN,
    BRAND_HI: BRAND_HI,
    APPROVAL_REQUIRED_ERROR: APPROVAL_REQUIRED_ERROR,
    STANDARD_DISCLAIMER_HI: STANDARD_DISCLAIMER_HI,
    isPayloadApproved: isPayloadApproved,
    resolvePdfSettings: resolvePdfSettings,
    sanitizeClientText: sanitizeClientText,
    buildApproved3PageClientPdfHtml: buildApproved3PageClientPdfHtml
  });
}));
