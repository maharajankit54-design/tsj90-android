'use strict';

/**
 * Astro Ankit Jyotish — Client-Ready Branded Hindi PDF Report Templates
 * Attached to window.ReportTemplates = { REPORT_PRESETS, PRESET_SECTION_DEFAULTS, DEFAULT_SECTION_ORDER, buildCustomPdfHtml }
 */
(function attachReportTemplates(global) {
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_SHORT_HI = {
    Asc: 'ल', Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के'
  };
  const VARGA_ORDER = ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'];
  const VARGA_SHORT_HI = {
    D1: 'राशि (D1)', D2: 'होरा (D2)', D3: 'द्रेष्काण (D3)', D4: 'चतुर्थांश (D4)',
    D7: 'सप्तांश (D7)', D9: 'नवमांश (D9)', D10: 'दशमांश (D10)', D12: 'द्वादशांश (D12)',
    D16: 'षोडशांश (D16)', D20: 'विंशांश (D20)', D24: 'चतुर्विंशांश (D24)', D27: 'सप्तविंशांश (D27)',
    D30: 'त्रिशांश (D30)', D40: 'खवेदांश (D40)', D45: 'अक्षवेदांश (D45)', D60: 'षष्ट्यंश (D60)'
  };
  const SIGN_SHORT_HI = [
    '', 'मेष', 'वृष', 'मिथु', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चि', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const DEFAULT_APP_NAME = 'श्री जी ज्योतिष केंद्र';
  const DEFAULT_BRAND_TITLE = 'ॐ पं. अंकित शर्मा ज्योतिष';
  const DEFAULT_BRAND_SUB = 'पं. अंकित शर्मा · वैदिक ज्योतिष एवं अनुष्ठान केंद्र';

  function getAppBrandName() {
    try {
      if (typeof localStorage !== 'undefined') {
        const v = localStorage.getItem('astro_app_brand_name');
        if (v && String(v).trim()) return String(v).trim();
      }
    } catch (_) {}
    return DEFAULT_APP_NAME;
  }

  function parseBoolSetting(val, fallback) {
    if (val === undefined || val === null || val === '') return fallback;
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return Number.isFinite(val) ? val !== 0 : fallback;
    const s = String(val).trim().toLowerCase();
    if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false;
    if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
    return fallback;
  }

  function normalizePaperSize(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (s === 'letter' || s === 'us_letter' || s === 'us letter') return 'Letter';
    if (s === 'legal' || s === 'us_legal') return 'Legal';
    if (s === 'a5') return 'A5';
    return 'A4';
  }

  function readStoredSettingsForPdf() {
    const merged = {};
    try {
      const storage = (global && global.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (storage && typeof storage.getItem === 'function') {
        const keys = ['tsj9_settings_v1', 'tsj_settings', 'tsjSettings'];
        for (let i = 0; i < keys.length; i += 1) {
          const raw = storage.getItem(keys[i]);
          if (raw) {
            try {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object') Object.assign(merged, parsed);
            } catch (_) {}
          }
        }
      }
    } catch (_) {}
    try {
      if (global && global.TsjSettingsCenter && typeof global.TsjSettingsCenter.loadStoredSettings === 'function') {
        const sc = global.TsjSettingsCenter.loadStoredSettings();
        if (sc && typeof sc === 'object') Object.assign(merged, sc);
      }
    } catch (_) {}
    try {
      const winSettings = (typeof window !== 'undefined' && window.__tsjSettings) || (global && global.__tsjSettings);
      if (winSettings && typeof winSettings === 'object') {
        Object.assign(merged, winSettings);
      }
    } catch (_) {}
    return merged;
  }

  function resolvePdfSettings(opts) {
    const stored = readStoredSettingsForPdf();
    const o = opts && typeof opts === 'object' ? opts : {};

    const rawPaper = o.pdfPaperSize !== undefined ? o.pdfPaperSize
      : (o.paperSize !== undefined ? o.paperSize
        : (stored.pdfPaperSize !== undefined ? stored.pdfPaperSize : stored.report_paper_size));
    const pdfPaperSize = normalizePaperSize(rawPaper);

    const rawShloka = o.pdfIncludeShlokaCitations !== undefined
      ? o.pdfIncludeShlokaCitations
      : stored.pdfIncludeShlokaCitations;
    const pdfIncludeShlokaCitations = parseBoolSetting(rawShloka, true);

    const rawQr = o.pdfIncludePanditQr !== undefined
      ? o.pdfIncludePanditQr
      : stored.pdfIncludePanditQr;
    const pdfIncludePanditQr = parseBoolSetting(rawQr, true);

    const rawWm = o.pdfWatermarkText !== undefined
      ? o.pdfWatermarkText
      : stored.pdfWatermarkText;
    const wmClean = (rawWm === undefined || rawWm === null) ? '' : String(rawWm).trim();
    const pdfWatermarkText = (wmClean === 'NaN' || wmClean === 'undefined' || wmClean === 'null') ? '' : wmClean;

    return {
      pdfPaperSize,
      pdfIncludeShlokaCitations,
      pdfIncludePanditQr,
      pdfWatermarkText
    };
  }
  const DEFAULT_BRAND_PHONE = '7415176883';
  const DEFAULT_BRAND_ADDRESS = 'गुना (म.प्र.) · ऑनलाइन एवं व्यक्तिगत परामर्श';
  const DEFAULT_BRAND_CTA = 'व्यक्तिगत गहन कुंडली विश्लेषण, सटीक दशा-गोचर समाधान, विवाह मिलान, रत्न एवं वैदिक-लाल किताब उपाय परामर्श के लिए WhatsApp या कॉल करें।';

  function esc(v) {
    if (v === undefined || v === null) return '';
    const s = String(v);
    if (s === 'NaN' || s === 'undefined' || s === 'null') return '';
    return s.replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function safeStr(v, fallback = '—') {
    if (v === undefined || v === null) return fallback;
    const s = String(v).trim();
    if (!s || s === 'undefined' || s === 'null' || s === 'NaN') return fallback;
    return s;
  }

  function fmtNum(v, decimals = 1, fallback = '0.0') {
    const n = Number(v);
    return Number.isFinite(n) ? n.toFixed(decimals) : fallback;
  }

  function plColor(code) {
    return ({
      Asc: '#6e4500', Su: '#c41e1e', Mo: '#182b45', Ma: '#b81d1d', Me: '#107a32',
      Ju: '#b86200', Ve: '#a61c74', Sa: '#1640a6', Ra: '#2e2b4f', Ke: '#4a3219'
    }[code] || '#1b2416');
  }

  /**
   * 5 Client-Ready PDF Report Presets
   */
  const REPORT_PRESETS = {
    whatsapp_2page: {
      id: 'whatsapp_2page',
      titleHi: '2-पेज त्वरित WhatsApp परामर्श PDF',
      subtitleHi: 'D1 + D9 + सक्रिय दशा + मुख्य निचोड़ + सटीक उपाय',
      badgeHi: '2-पेज त्वरित',
      accentColor: '#D96B16',
      defaults: {
        secPanchang: false,
        secPlanets: false,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: false,
        secDasha: true,
        secNichod: true,
        sec12House: false,
        includeFaladesh: true
      }
    },
    complete_life: {
      id: 'complete_life',
      titleHi: 'संपूर्ण जीवन कुंडली रिपोर्ट',
      subtitleHi: 'सभी चयनित खंड + मुख्य निचोड़ + द्वादश भाव फलित + अष्टकवर्ग',
      badgeHi: 'संपूर्ण कुंडली',
      accentColor: '#7A1E1E',
      defaults: {
        secPanchang: true,
        secPlanets: true,
        secBhava: true,
        secSudarshana: true,
        secAshtakavarga: true,
        secDasha: true,
        secNichod: true,
        sec12House: true,
        includeFaladesh: true
      }
    },
    wealth_career: {
      id: 'wealth_career',
      titleHi: 'धन एवं करियर योग रिपोर्ट',
      subtitleHi: 'D1 + दशमांश (D10) + धन/कर्म/लाभ भाव + राजयोग + सक्रिय दशा + उपाय',
      badgeHi: 'धन व करियर',
      accentColor: '#C48B28',
      defaults: {
        secPanchang: false,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: true,
        secDasha: true,
        secNichod: true,
        sec12House: true,
        includeFaladesh: true
      }
    },
    marriage_love: {
      id: 'marriage_love',
      titleHi: 'विवाह एवं दांपत्य रिपोर्ट',
      subtitleHi: 'D1 + नवमांश (D9) + सप्तम/द्वितीय/द्वादश भाव + शुक्र-गुरु स्थिति + उपाय',
      badgeHi: 'विवाह व दांपत्य',
      accentColor: '#9B2355',
      defaults: {
        secPanchang: false,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: false,
        secDasha: true,
        secNichod: true,
        sec12House: true,
        includeFaladesh: true
      }
    },
    health_raksha: {
      id: 'health_raksha',
      titleHi: 'स्वास्थ्य एवं रक्षा कवच रिपोर्ट',
      subtitleHi: 'लग्न/चन्द्र बल + षष्ठ/अष्टम/द्वादश भाव + मारक-बाधक स्थिति + रक्षा कवच उपाय',
      badgeHi: 'स्वास्थ्य व रक्षा',
      accentColor: '#2E6B4E',
      defaults: {
        secPanchang: true,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: false,
        secDasha: true,
        secNichod: true,
        sec12House: true,
        includeFaladesh: true
      }
    },
    classic_brihat_56: {
      id: 'classic_brihat_56',
      titleHi: 'बृहत् वैदिक कुंडली (50+ पेज क्लासिक)',
      subtitleHi: 'अवकहड़ा, पारंपरिक, साढ़ेसाती, योगिनी, जैमिनी, लाल किताब, KP, षोडशवर्ग, प्रस्तराष्टकवर्ग',
      badgeHi: '50+ पेज क्लासिक',
      accentColor: '#8B4513',
      defaults: {
        secPanchang: true,
        secPlanets: true,
        secBhava: true,
        secSudarshana: true,
        secAshtakavarga: true,
        secDasha: true,
        secNichod: true,
        sec12House: true,
        includeFaladesh: true
      }
    },
    santan_vichar: {
      id: 'santan_vichar',
      titleHi: 'संतान परामर्श रिपोर्ट',
      subtitleHi: 'D1 + सप्तांश (D7) + पंचम/नवम/एकादश भाव + गुरु-संतान कारक स्थिति + सक्रिय दशा व उपाय',
      badgeHi: 'संतान परामर्श',
      accentColor: '#B85D19',
      defaults: {
        secPanchang: false,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: false,
        secDasha: true,
        secNichod: true,
        sec12House: true,
        includeFaladesh: true
      }
    },
    career_job: {
      id: 'career_job',
      titleHi: 'करियर व सरकारी नौकरी रिपोर्ट',
      subtitleHi: 'D1 + दशमांश (D10) + सूर्य-शनि-दशम भाव + राजयोग व सरकारी सेवा संकेत + दशा',
      badgeHi: 'करियर व नौकरी',
      accentColor: '#1E4D7A',
      defaults: {
        secPanchang: false,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: true,
        secDasha: true,
        secNichod: true,
        sec12House: true,
        includeFaladesh: true
      }
    },
    finance_wealth: {
      id: 'finance_wealth',
      titleHi: 'धन, संपत्ति व व्यवसाय रिपोर्ट',
      subtitleHi: 'D1 + होरा (D2) + चतुर्थांश (D4) + धन/सुख/लाभ भाव + अष्टकवर्ग व व्यापार योग',
      badgeHi: 'धन व व्यवसाय',
      accentColor: '#A6741B',
      defaults: {
        secPanchang: false,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: true,
        secDasha: true,
        secNichod: true,
        sec12House: true,
        includeFaladesh: true
      }
    },
    dasha_gochar: {
      id: 'dasha_gochar',
      titleHi: 'दशा एवं गोचर विश्लेषण रिपोर्ट',
      subtitleHi: 'सक्रिय विंशोत्तरी महादशा-अंतरदशा-प्रत्यंतर + आगामी दशा क्रम + द्वि-गोचर संकेत',
      badgeHi: 'दशा व गोचर',
      accentColor: '#5B3A7A',
      defaults: {
        secPanchang: false,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: true,
        secDasha: true,
        secNichod: true,
        sec12House: false,
        includeFaladesh: true
      }
    },
    guruji_sutras: {
      id: 'guruji_sutras',
      titleHi: 'गुरुजी व शास्त्रीय सूत्र संदर्भ रिपोर्ट',
      subtitleHi: 'पं. अंकित शर्मा फलित पाठ + BPHS व फलदीपिका के कुंडली-विशिष्ट प्रमाणित सूत्र',
      badgeHi: 'शास्त्रीय सूत्र',
      accentColor: '#7A1E1E',
      defaults: {
        secPanchang: false,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: false,
        secDasha: true,
        secNichod: true,
        sec12House: false,
        includeFaladesh: true
      }
    },
    personalized_consult: {
      id: 'personalized_consult',
      titleHi: 'व्यक्तिगत परामर्श एवं प्रश्न-उत्तर रिपोर्ट',
      subtitleHi: 'जातक के विशिष्ट प्रश्न + ज्योतिषी द्वारा अनुमोदित निष्कर्ष + D1/D9 + सक्रिय दशा व उपाय',
      badgeHi: 'व्यक्तिगत परामर्श',
      accentColor: '#8C3B1E',
      defaults: {
        secPanchang: true,
        secPlanets: true,
        secBhava: false,
        secSudarshana: false,
        secAshtakavarga: false,
        secDasha: true,
        secNichod: true,
        sec12House: false,
        includeFaladesh: true
      }
    }
  };

  const PRESET_ID_ALIASES = {
    marriage: 'marriage_love',
    health: 'health_raksha'
  };

  const PRESET_SECTION_DEFAULTS = {
    whatsapp_2page: Object.assign({}, REPORT_PRESETS.whatsapp_2page.defaults),
    complete_life: Object.assign({}, REPORT_PRESETS.complete_life.defaults),
    wealth_career: Object.assign({}, REPORT_PRESETS.wealth_career.defaults),
    marriage: Object.assign({}, REPORT_PRESETS.marriage_love.defaults),
    health: Object.assign({}, REPORT_PRESETS.health_raksha.defaults),
    marriage_love: Object.assign({}, REPORT_PRESETS.marriage_love.defaults),
    health_raksha: Object.assign({}, REPORT_PRESETS.health_raksha.defaults),
    classic_brihat_56: Object.assign({}, REPORT_PRESETS.classic_brihat_56.defaults),
    santan_vichar: Object.assign({}, REPORT_PRESETS.santan_vichar.defaults),
    career_job: Object.assign({}, REPORT_PRESETS.career_job.defaults),
    finance_wealth: Object.assign({}, REPORT_PRESETS.finance_wealth.defaults),
    dasha_gochar: Object.assign({}, REPORT_PRESETS.dasha_gochar.defaults),
    guruji_sutras: Object.assign({}, REPORT_PRESETS.guruji_sutras.defaults),
    personalized_consult: Object.assign({}, REPORT_PRESETS.personalized_consult.defaults)
  };

  const DEFAULT_SECTION_ORDER = [
    'secPanchang',
    'secPlanets',
    'secBhava',
    'secSudarshana',
    'secDasha',
    'secAshtakavarga',
    'secNichod',
    'sec12House',
    'timingRadar'
  ];

  const SECTION_KEY_ALIASES = {
    thematic: 'thematic',
    secPanchang: 'secPanchang',
    panchang: 'secPanchang',
    secPlanets: 'secPlanets',
    planets: 'secPlanets',
    secBhava: 'secBhava',
    bhava: 'secBhava',
    secSudarshana: 'secSudarshana',
    sudarshana: 'secSudarshana',
    secDasha: 'secDasha',
    dasha: 'secDasha',
    secAshtakavarga: 'secAshtakavarga',
    ashtakavarga: 'secAshtakavarga',
    secNichod: 'secNichod',
    nichod: 'secNichod',
    faladesh: 'secNichod',
    includeFaladesh: 'secNichod',
    sec12House: 'sec12House',
    house12: 'sec12House',
    '12house': 'sec12House',
    timingRadar: 'timingRadar',
    radar: 'timingRadar'
  };

  function normalizeSectionOrder(sectionOrder) {
    if (!Array.isArray(sectionOrder) || !sectionOrder.length) {
      return DEFAULT_SECTION_ORDER.slice();
    }
    const seen = new Set();
    const out = [];
    for (const rawKey of sectionOrder) {
      const k = SECTION_KEY_ALIASES[String(rawKey || '').trim()] || String(rawKey || '').trim();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      out.push(k);
    }
    for (const defKey of DEFAULT_SECTION_ORDER) {
      if (!seen.has(defKey)) {
        seen.add(defKey);
        out.push(defKey);
      }
    }
    return out;
  }

  function resolveEditedFaladesh(rec, opts) {
    let raw = opts && opts.editedFaladesh !== undefined ? opts.editedFaladesh : null;
    if (!raw && global && global.TsjSingleFaladeshUi && typeof global.TsjSingleFaladeshUi.getEditedFaladeshForChart === 'function') {
      try {
        raw = global.TsjSingleFaladeshUi.getEditedFaladeshForChart(rec?.id);
      } catch (_) {
        raw = null;
      }
    }
    if (!raw) return null;
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      return trimmed ? { title: '', text: trimmed, updatedAt: '' } : null;
    }
    if (Array.isArray(raw)) {
      const parts = raw.map(item => {
        if (typeof item === 'string') return item.trim();
        if (item && typeof item === 'object') {
          const head = String(item.title || item.heading || item.label || '').trim();
          const body = String(item.text || item.content || item.body || item.predictionHi || '').trim();
          return head && body ? `${head}:\n${body}` : (body || head);
        }
        return '';
      }).filter(Boolean);
      return parts.length ? { title: '', text: parts.join('\n\n'), updatedAt: '' } : null;
    }
    if (typeof raw === 'object') {
      if (Array.isArray(raw.sections) && raw.sections.length) {
        const secs = raw.sections
          .map(s => ({
            title: String(s?.title || s?.heading || '').trim(),
            text: Array.isArray(s?.lines)
              ? s.lines.map(l => String(l || '').trim()).filter(Boolean).join('\n')
              : String(s?.text || s?.content || s?.body || '').trim()
          }))
          .filter(s => s.title || s.text);
        if (secs.length) {
          return {
            title: String(raw.title || '').trim(),
            sections: secs,
            updatedAt: String(raw.updatedAt || raw.savedAt || '').trim()
          };
        }
      }
      if (raw.houses && typeof raw.houses === 'object') {
        const houseKeys = Object.keys(raw.houses).sort((a, b) => Number(a) - Number(b));
        const secLabels = {
          conclusion: 'मुख्य निष्कर्ष',
          timing: 'दशा व समय',
          yogasCautions: 'योग व सावधानियाँ',
          remedies: 'उपाय'
        };
        const houseSecs = [];
        let latestUpdated = '';
        houseKeys.forEach(hKey => {
          const entry = raw.houses[hKey];
          if (!entry || typeof entry !== 'object') return;
          if (entry.updatedAt && String(entry.updatedAt) > latestUpdated) latestUpdated = String(entry.updatedAt);
          const lines = [];
          Object.keys(secLabels).forEach(k => {
            if (Array.isArray(entry[k]) && entry[k].length) {
              lines.push(secLabels[k] + ': ' + entry[k].map(x => String(x || '').trim()).filter(Boolean).join(' • '));
            }
          });
          if (lines.length) {
            houseSecs.push({ title: 'भाव ' + hKey + ' (संपादित)', text: lines.join('\n') });
          }
        });
        if (houseSecs.length) {
          return {
            title: String(raw.title || '').trim(),
            sections: houseSecs,
            updatedAt: String(raw.updatedAt || raw.savedAt || latestUpdated || '').trim()
          };
        }
      }
      const text = String(raw.text || raw.content || raw.faladesh || raw.body || '').trim();
      if (!text) return null;
      return {
        title: String(raw.title || '').trim(),
        text,
        updatedAt: String(raw.updatedAt || raw.savedAt || '').trim()
      };
    }
    return null;
  }

  function buildEditedFaladeshHtml(editedFaladesh) {
    if (!editedFaladesh) return '';
    const heading = editedFaladesh.title
      ? esc(editedFaladesh.title)
      : 'पंडित जी द्वारा संपादित व्यक्तिगत फलादेश';
    const updatedMeta = editedFaladesh.updatedAt
      ? `<span class="edited-faladesh-meta">${esc(editedFaladesh.updatedAt)}</span>`
      : '';

    let innerHtml = '';
    if (Array.isArray(editedFaladesh.sections) && editedFaladesh.sections.length) {
      innerHtml = editedFaladesh.sections.map(sec => `
        <div class="edited-faladesh-sec">
          ${sec.title ? `<div class="edited-faladesh-sec-title">${esc(sec.title)}</div>` : ''}
          <div class="edited-faladesh-body">${esc(sec.text)}</div>
        </div>`).join('');
    } else if (editedFaladesh.text) {
      innerHtml = `<div class="edited-faladesh-body">${esc(editedFaladesh.text)}</div>`;
    } else {
      return '';
    }

    return `
      <div class="edited-faladesh-card">
        <div class="edited-faladesh-head">
          <div class="edited-faladesh-title">✍️ ${heading}</div>
          <div class="edited-faladesh-badges">
            ${updatedMeta}
            <span class="edited-faladesh-badge">✓ संपादित फलादेश</span>
          </div>
        </div>
        ${innerHtml}
      </div>`;
  }

  function resolveFlag(opts, preset, key) {
    if (opts && opts[key] !== undefined && opts[key] !== null) {
      return parseBoolSetting(opts[key], Boolean(preset?.defaults?.[key]));
    }
    return Boolean(preset?.defaults?.[key]);
  }

  // Fallback North Indian SVG & House Data builders (used in Node tests or when app.js helpers aren't passed)
  function fallbackBuildD1HouseData(chart) {
    const ascSign = chart?.lagna?.signNum || 1;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    const shortDeg = (dms) => String(dms || '').slice(0, 5).replace('°', ':');
    houses[0].items.push({
      code: 'Asc', label: 'ल', deg: shortDeg(chart?.lagna?.dms), retro: false, combust: false
    });
    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      if (!p || !p.signNum) continue;
      const hIdx = ((p.signNum - ascSign + 12) % 12);
      houses[hIdx].items.push({
        code, label: p.shortHi || PLANET_SHORT_HI[code] || code, deg: shortDeg(p.dms), retro: Boolean(p.retrograde), combust: Boolean(p.combust)
      });
    }
    return houses;
  }

  function fallbackBuildVargaHouseData(chart, vargaCode) {
    const v = chart?.vargas?.[vargaCode];
    if (!v || !v.lagnaSignNum) return fallbackBuildD1HouseData(chart);
    const lagnaSign = v.lagnaSignNum;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    houses[0].items.push({ code: 'Asc', label: 'ल', deg: '', retro: false, combust: false });
    for (const code of PLANET_CODES_9) {
      const vp = v.planets?.[code];
      const p = chart?.planets?.[code];
      if (!vp || !vp.signNum) continue;
      const hIdx = ((vp.signNum - lagnaSign + 12) % 12);
      houses[hIdx].items.push({
        code, label: p?.shortHi || PLANET_SHORT_HI[code] || code, deg: '', retro: false, combust: false
      });
    }
    return houses;
  }

  function fallbackRenderNorthIndianSvg(houseData, showDegrees = true) {
    const signCoords = {
      1: [230, 158],  2: [118, 74],   3: [95, 94],    4: [204, 180],
      5: [95, 266],   6: [118, 286],  7: [230, 202],  8: [342, 286],
      9: [365, 266], 10: [256, 180], 11: [365, 94],  12: [342, 74]
    };
    const planetCenters = {
      1: [230, 82],   2: [118, 36],   3: [48, 94],    4: [114, 180],
      5: [48, 266],   6: [118, 322],  7: [230, 276],  8: [342, 322],
      9: [412, 266], 10: [346, 180], 11: [412, 94],  12: [342, 36]
    };
    let signSvg = '';
    let planetSvg = '';
    for (const h of houseData || []) {
      const [sx, sy] = signCoords[h.house] || [230, 180];
      signSvg += `<text x="${sx}" y="${sy}" class="ni-sign-num" text-anchor="middle" dominant-baseline="middle">${esc(h.signNum)}</text>`;
      const items = h.items || [];
      if (!items.length) continue;
      const [cx, cy] = planetCenters[h.house] || [230, 180];
      const lineH = items.length >= 4 ? 15 : 18;
      const startY = cy - ((items.length - 1) * lineH) / 2;
      items.forEach((it, idx) => {
        const y = startY + idx * lineH;
        const degText = showDegrees && it.deg ? ` <tspan class="ni-deg">${esc(it.deg)}</tspan>` : '';
        planetSvg += `<text x="${cx}" y="${y}" class="ni-planet" fill="${plColor(it.code)}" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${degText}</text>`;
      });
    }
    return `
      <svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="North Indian Chart">
        <rect x="3" y="3" width="454" height="354" rx="2" fill="#faf4e3" class="ni-frame"/>
        <rect x="7" y="7" width="446" height="346" fill="none" class="ni-inner-frame"/>
        <line x1="7" y1="7" x2="453" y2="353" class="ni-line"/>
        <line x1="453" y1="7" x2="7" y2="353" class="ni-line"/>
        <polygon points="230,7 453,180 230,353 7,180" fill="none" class="ni-diamond"/>
        ${signSvg}${planetSvg}
      </svg>`;
  }

  function safeFmtDashaDate(isoStr, tz, fmtFn) {
    if (!isoStr) return '—';
    try {
      const out = fmtFn ? fmtFn(isoStr, tz) : String(isoStr).slice(0, 10);
      return safeStr(out, '—');
    } catch (_) {
      return String(isoStr).slice(0, 10) || '—';
    }
  }

  function findActiveDasha(chart, tz, fmtDashaDate) {
    const mds = chart?.vimshottari?.mahadashas || [];
    if (!mds.length) return null;
    const now = Date.now();
    let activeMd = mds.find(md => {
      const s = new Date(md.startUtc).getTime();
      const e = new Date(md.endUtc).getTime();
      return Number.isFinite(s) && Number.isFinite(e) && now >= s && now <= e;
    }) || mds[0];

    const ads = activeMd.antardashas || [];
    let activeAdIdx = ads.findIndex(ad => {
      const s = new Date(ad.startUtc).getTime();
      const e = new Date(ad.endUtc).getTime();
      return Number.isFinite(s) && Number.isFinite(e) && now >= s && now <= e;
    });
    if (activeAdIdx < 0) activeAdIdx = 0;
    const activeAd = ads[activeAdIdx] || null;

    const pds = activeAd?.pratyantars || activeAd?.pratyantardashas || [];
    const activePd = pds.find(pd => {
      const s = new Date(pd.startUtc).getTime();
      const e = new Date(pd.endUtc).getTime();
      return Number.isFinite(s) && Number.isFinite(e) && now >= s && now <= e;
    }) || null;

    const upcomingAds = ads.slice(activeAdIdx, activeAdIdx + 4).map(ad => ({
      lordHi: safeStr(ad.lordHi, '—'),
      range: `${safeFmtDashaDate(ad.startUtc, tz, fmtDashaDate)} – ${safeFmtDashaDate(ad.endUtc, tz, fmtDashaDate)}`,
      isCurrent: ad === activeAd
    }));

    return {
      md: activeMd,
      ad: activeAd,
      pd: activePd,
      mdRange: `${safeFmtDashaDate(activeMd.startUtc, tz, fmtDashaDate)} – ${safeFmtDashaDate(activeMd.endUtc, tz, fmtDashaDate)}`,
      adRange: activeAd ? `${safeFmtDashaDate(activeAd.startUtc, tz, fmtDashaDate)} – ${safeFmtDashaDate(activeAd.endUtc, tz, fmtDashaDate)}` : '',
      pdRange: activePd ? `${safeFmtDashaDate(activePd.startUtc, tz, fmtDashaDate)} – ${safeFmtDashaDate(activePd.endUtc, tz, fmtDashaDate)}` : '',
      upcomingAds
    };
  }

  function buildCustomNoteHtml(customNote) {
    if (!customNote || !String(customNote).trim()) return '';
    return `
      <h2>ज्योतिषीय परामर्श एवं विशेष टिप्पणी</h2>
      <div class="note-box">${esc(customNote)}</div>`;
  }

  /**
   * Astrologer-Approval Gate:
   * Never render unapproved opts.aiDraftText in the PDF HTML.
   * Only render opts.approvedFindings when opts.astrologerApproved === true.
   */
  function buildApprovedFindingsHtml(opts) {
    if (!opts || opts.astrologerApproved !== true) return '';
    const raw = opts.approvedFindings;
    if (!raw) return '';
    if (Array.isArray(raw)) {
      const items = raw
        .map(item => (typeof item === 'string' ? item : (item?.text || item?.finding || item?.summary || '')))
        .map(s => String(s || '').trim())
        .filter(Boolean);
      if (!items.length) return '';
      return `
        <h2>ज्योतिषी द्वारा अनुमोदित निष्कर्ष एवं मार्गदर्शन <span style="font-size:9px;color:#2E6B4E;font-weight:700">✓ अनुमोदित</span></h2>
        <div class="nichod-box green">
          <ul>${items.map(it => `<li>${esc(it)}</li>`).join('')}</ul>
        </div>`;
    }
    const text = String(raw).trim();
    if (!text) return '';
    return `
      <h2>ज्योतिषी द्वारा अनुमोदित निष्कर्ष एवं मार्गदर्शन <span style="font-size:9px;color:#2E6B4E;font-weight:700">✓ अनुमोदित</span></h2>
      <div class="note-box">${esc(text)}</div>`;
  }

  function buildClosingCtaHtml(brand) {
    const phoneDisplay = brand.phone ? esc(brand.phone) : DEFAULT_BRAND_PHONE;
    const addrDisplay = brand.address ? esc(brand.address) : '';
    const photoHtml = brand.photo && String(brand.photo).startsWith('data:image/')
      ? `<img src="${esc(brand.photo)}" alt="पंडित जी" class="cta-photo">`
      : '';
    const qrHtml = parseBoolSetting(brand.includePanditQr, true) && brand.qr && String(brand.qr).startsWith('data:image/')
      ? `<img src="${esc(brand.qr)}" alt="QR कोड" class="cta-qr">`
      : '';
    return `
      <div class="cta-box">
        <div class="cta-head">
          <div style="display:flex;align-items:center;gap:10px">
            ${photoHtml}
            <div>
              <div class="cta-eyebrow">व्यक्तिगत परामर्श एवं मार्गदर्शन</div>
              <div class="cta-title">${esc(brand.title)} — ${esc(brand.sub)}</div>
              ${addrDisplay ? `<div class="cta-addr">📍 ${addrDisplay}</div>` : ''}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="cta-badge">📞 WhatsApp / कॉल: ${phoneDisplay}</div>
            ${qrHtml}
          </div>
        </div>
        <p class="cta-text">${esc(brand.cta)}</p>
        <div class="cta-pillars">
          <span>✦ वैदिक पूजा, मंत्र एवं दान उपाय</span>
          <span>✦ लाल किताब एवं व्यावहारिक कर्म सुधार</span>
          <span>✦ वास्तु एवं दिशा संतुलन</span>
        </div>
      </div>`;
  }

  function buildPlanetRowsHtml(chart) {
    const bodies = [chart?.lagna, ...PLANET_CODES_9.map(k => chart?.planets?.[k])].filter(Boolean);
    return bodies.map(b => {
      const va = `${b.retrograde && b.planetCode !== 'Ra' && b.planetCode !== 'Ke' ? 'व' : ''}${b.combust ? 'अ' : ''}` || '—';
      const signNumTxt = (b.signNum !== undefined && b.signNum !== null) ? ` (${esc(b.signNum)})` : '';
      const nakPadaTxt = b.nakshatraHi ? `${esc(b.nakshatraHi)}${b.pada ? `·${esc(b.pada)}` : ''}` : '—';
      return `<tr>
        <td style="color:${plColor(b.planetCode)};font-weight:700">${esc(safeStr(b.nameHi, b.planetCode))}</td>
        <td>${va}</td>
        <td>${esc(safeStr(b.signHi, '—'))}${signNumTxt}</td>
        <td class="mono">${esc(safeStr(b.dms, '—'))}</td>
        <td class="mono">${esc(safeStr(b.speedDms, '—'))}</td>
        <td>${nakPadaTxt}</td>
        <td>${esc(safeStr(b.signLordHi, '—'))}</td>
        <td>${esc(safeStr(b.nakLordHi, '—'))}</td>
        <td>${esc(safeStr(b.kp?.subLordHi, '—'))}</td>
        <td>${esc(safeStr(b.kp?.subSubLordHi, '—'))}</td>
        <td>${esc(safeStr(b.dignity?.hi, '—'))}</td>
        <td>${esc(safeStr(b.baladiAvastha, '—'))}</td>
        <td>${esc(safeStr(b.charaKaraka?.code, '—'))}</td>
      </tr>`;
    }).join('');
  }

  function buildFallbackNichod(rec, chart) {
    const lagnaSign = safeStr(chart?.lagna?.signHi, 'मेष');
    const lagnaLord = safeStr(chart?.lagna?.signLordHi, 'लग्नेश');
    const moonSign = safeStr(chart?.planets?.Mo?.signHi || chart?.avakahada?.rashi, 'चन्द्र राशि');
    const moonNak = safeStr(chart?.planets?.Mo?.nakshatraHi || chart?.panchang?.nakshatraHi, 'जन्म नक्षत्र');
    const moonHouse = chart?.planets?.Mo?.houseNumber || '';
    const moonDig = safeStr(chart?.planets?.Mo?.dignity?.hi, 'संतुलित');
    const mds = chart?.vimshottari?.mahadashas || [];
    const now = Date.now();
    const curMd = mds.find(m => now >= new Date(m.startUtc).getTime() && now <= new Date(m.endUtc).getTime()) || mds[0];
    const curAd = curMd?.antardashas?.find(a => now >= new Date(a.startUtc).getTime() && now <= new Date(a.endUtc).getTime()) || curMd?.antardashas?.[0];
    const dashaLabel = curMd ? `${safeStr(curMd.lordHi, '—')}${curAd ? ' – ' + safeStr(curAd.lordHi, '') : ''}` : 'सक्रिय विंशोत्तरी दशा';
    const yogas = (chart?.yogas?.yogas || []).slice(0, 4);

    const ascSignNum = chart?.lagna?.signNum || 1;
    const houseThemes = [
      '', 'तनु, व्यक्तित्व एवं स्वास्थ्य', 'धन, कुटुम्ब एवं वाणी', 'पराक्रम, साहस एवं सहोदर',
      'सुख, माता, भूमि एवं वाहन', 'विद्या, बुद्धि, संतान एवं पूर्वपुण्य', 'रोग, ऋण, शत्रु एवं सेवा',
      'विवाह, जीवनसाथी एवं साझेदारी', 'आयु, शोध एवं आकस्मिक परिवर्तन', 'भाग्य, धर्म, गुरु एवं पिता',
      'कर्म, आजीविका एवं प्रतिष्ठा', 'आय, लाभ एवं इच्छापूर्ति', 'व्यय, विदेश एवं आध्यात्मिक उन्नति'
    ];
    const housePlanets = {};
    for (let h = 1; h <= 12; h++) housePlanets[h] = [];
    for (const code of PLANET_CODES_9) {
      const pl = chart?.planets?.[code];
      if (!pl || !pl.signNum) continue;
      const hNum = pl.houseNumber || (((pl.signNum - ascSignNum + 12) % 12) + 1);
      if (housePlanets[hNum]) housePlanets[hNum].push(`${safeStr(pl.nameHi, code)}${pl.dignity?.hi ? ` (${pl.dignity.hi})` : ''}`);
    }

    const houseWiseFalit = [];
    for (let h = 1; h <= 12; h++) {
      const sNum = ((ascSignNum - 1 + (h - 1)) % 12) + 1;
      const occ = housePlanets[h];
      const occTxt = occ.length ? `इस भाव में ${occ.join(', ')} स्थित हैं, जो इस क्षेत्र को सक्रिय बनाते हैं।` : 'यह भाव रिक्त है; भावेश की स्थिति व दृष्टि से संतुलित फल प्राप्त होता है।';
      houseWiseFalit.push({
        house: h,
        signHi: SIGN_SHORT_HI[sNum] || '—',
        theme: houseThemes[h],
        verdict: `${houseThemes[h]} का विचार ${SIGN_SHORT_HI[sNum] || ''} राशि से होता है। ${occTxt}`
      });
    }

    const executiveLines = [
      `जातक का जन्म ${lagnaSign} लग्न में हुआ है (लग्नेश: ${lagnaLord}), जो आत्मबल, निर्णय क्षमता और जीवन दिशा का आधार है।`,
      `चन्द्रमा ${moonSign} राशि एवं ${moonNak} नक्षत्र में स्थित हैं${moonHouse ? ` (${moonHouse}वाँ भाव, ${moonDig})` : ''}, जो मनःस्थिति व भावनात्मक संतुलन को दर्शाते हैं।`,
      `वर्तमान में ${dashaLabel} की विंशोत्तरी दशा सक्रिय है — दशानाथ के बल के अनुसार कार्यक्षेत्र व पारिवारिक निर्णयों में गति आती है।`,
      ...(yogas.length ? [`कुंडली में ${yogas.map(y => safeStr(y.nameHi, '')).filter(Boolean).join(', ')} जैसे प्रमुख योग विद्यमान हैं।`] : [])
    ];

    const strengths = yogas.length
      ? yogas.map(y => `${safeStr(y.nameHi, 'योग')}: ${safeStr(y.descriptionHi, 'शुभ फलदायी योग।')}`)
      : [
          `${lagnaSign} लग्न व ${moonSign} चन्द्र का समन्वय जातक को व्यावहारिक सूझ-बूझ प्रदान करता है।`,
          'नियमित अनुशासन, समय-प्रबंधन व सात्त्विक जीवनशैली से ग्रह बल में सहज वृद्धि होती है।'
        ];

    const remedies = [
      'प्रातःकाल ताम्रपात्र से सूर्य को अर्घ्य दें एवं अपने इष्टदेव का नियमित स्मरण करें।',
      `चन्द्र-बल एवं मानसिक शांति हेतु सोमवार को शिवलिंग पर जल अर्पित करें (${moonNak} नक्षत्र शांति)।`,
      'प्रत्येक गुरुवार व शनिवार को सात्त्विक दान-सेवा (अन्न, पीले फल या तिल) एवं वाणी-संयम का पालन करें।'
    ];

    return {
      pillars: {
        lagnaHi: lagnaSign,
        lagneshHi: lagnaLord,
        lagneshHouse: '',
        moonSignHi: moonSign,
        moonHouse,
        moonDig,
        dashaLabel,
        d60Shubh: 0,
        pushkaraCount: 0
      },
      executiveLines,
      strengths,
      remedies,
      houseWiseFalit,
      gurujiHighlights: [],
      classicalHighlights: []
    };
  }

  function buildNichodPageHtml(rec, nichod, brand, matchedSutras = [], editedFaladesh = null, pdfSettings = null) {
    if (!nichod) return null;
    const p = nichod.pillars || {};
    const execHtml = (nichod.executiveLines || []).map(l => `<li>${esc(l)}</li>`).join('');
    const strHtml = (nichod.strengths || []).map(l => `<li>${esc(l)}</li>`).join('');
    const remList = nichod.remedies || [];
    const remHtml = remList.map(l => `<li>${esc(l)}</li>`).join('');

    const gurujiFromNichod = nichod.gurujiHighlights || [];
    const clsFromNichod = nichod.classicalHighlights || [];

    // Merge extra matchedSutras (BPHS + Phaladeepika + Guruji) if highlights are sparse
    const seenIds = new Set([...gurujiFromNichod, ...clsFromNichod].map(r => r.id).filter(Boolean));
    const extraMatched = (Array.isArray(matchedSutras) ? matchedSutras : (nichod.allMatchedSutras || []))
      .filter(r => r && !seenIds.has(r.id));

    const gurujiList = [
      ...gurujiFromNichod,
      ...extraMatched.filter(r => r.bookId === 'GURUJI')
    ].slice(0, 4);

    const clsList = [
      ...clsFromNichod,
      ...extraMatched.filter(r => r.bookId !== 'GURUJI')
    ].slice(0, 5);

    const gurujiPdfHtml = gurujiList.map(r => `
      <div class="highlight-card blue">
        <div class="highlight-title">${esc(safeStr(r.titleHi, 'फलित सूत्र'))} <span>(पं. अंकित शर्मा फलित पाठ${r.lagna ? ' · ' + esc(r.lagna) : ''}${r.planet ? ' · ' + esc(r.planet) : ''}${r.house ? ' · भाव ' + esc(r.house) : ''})</span></div>
        ${r.chartContext ? `<div class="highlight-ctx"><strong>इस कुंडली में स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
        <div class="highlight-body">${esc(safeStr(r.predictionHi, ''))}</div>
      </div>`).join('');

    const includeShloka = !pdfSettings || parseBoolSetting(pdfSettings.pdfIncludeShlokaCitations, true);
    const clsPdfHtml = clsList.map(r => `
      <div class="highlight-card maroon">
        <div class="highlight-title">${esc(safeStr(r.titleHi, 'शास्त्रीय सूत्र'))} <span>(${esc(safeStr(r.bookNameHi, 'बृहत्पाराशरहोराशास्त्र'))}${r.source ? ' · ' + esc(r.source) : ''})</span></div>
        ${includeShloka && r.sanskritRef ? `<div class="highlight-sanskrit">${esc(r.sanskritRef)}</div>` : ''}
        ${r.chartContext ? `<div class="highlight-ctx"><strong>इस कुंडली में स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
        <div class="highlight-body">${esc(safeStr(r.predictionHi, ''))}</div>
      </div>`).join('');

    const lagneshInfo = `${esc(safeStr(p.lagnaHi, '—'))} · ${esc(safeStr(p.lagneshHi, '—'))}${p.lagneshHouse ? ` (${esc(p.lagneshHouse)}वाँ)` : ''}`;
    const moonInfo = `${esc(safeStr(p.moonSignHi, '—'))}${p.moonHouse ? ` (${esc(p.moonHouse)}वाँ${p.moonDig ? ', ' + esc(p.moonDig) : ''})` : ''}`;

    return {
      metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · शास्त्रीय फलादेश एवं निचोड़`,
      bodyHtml: `
        <div class="nichod-banner">
          <div class="nichod-banner-title">🌟 कुंडली का मुख्य निचोड़ एवं शास्त्रीय फलादेश</div>
          <div class="nichod-banner-sub">बृहत्पाराशरहोराशास्त्र (BPHS), फलदीपिका, पं. अंकित शर्मा फलित पाठ व संज्ञा विचार आधारित · जातक: ${esc(safeStr(rec.display_name, 'जातक'))}</div>
        </div>
        <div class="pillar-grid">
          <div class="pillar-card"><small>लग्न व लग्नेश</small><strong>${lagneshInfo}</strong></div>
          <div class="pillar-card"><small>चन्द्र स्थिति</small><strong>${moonInfo}</strong></div>
          <div class="pillar-card"><small>सक्रिय दशा</small><strong>${esc(safeStr(p.dashaLabel, '—'))}</strong></div>
          <div class="pillar-card"><small>संज्ञा व पुष्कर</small><strong>D60 शुभ: ${esc(p.d60Shubh ?? 0)} · पुष्कर: ${esc(p.pushkaraCount ?? 0)}</strong></div>
        </div>
        ${buildEditedFaladeshHtml(editedFaladesh)}
        <div class="nichod-box">
          <div class="nichod-box-head maroon">1. मुख्य कुंडली निचोड़</div>
          <ul>${execHtml || '<li>लग्न एवं ग्रह स्थिति के आधार पर संतुलित फल प्राप्त होता है।</li>'}</ul>
        </div>
        <div class="grid-2" style="margin-bottom:8px">
          <div class="nichod-box green">
            <div class="nichod-box-head green">2. मजबूत पक्ष व शुभ योग</div>
            <ul>${strHtml || '<li>सामान्य ग्रह बल संतुलित है।</li>'}</ul>
          </div>
          <div class="nichod-box blue">
            <div class="nichod-box-head blue">3. प्रैक्टिकल वैदिक एवं लाल किताब उपाय</div>
            <ul>${remHtml || '<li>नियमित इष्ट आराधना, गायत्री मंत्र जप एवं सात्त्विक दान-सेवा का पालन करें।</li>'}</ul>
          </div>
        </div>
        ${gurujiPdfHtml ? `<div class="sub-heading blue">4. पं. अंकित शर्मा फलित पाठ (कुंडली-विशिष्ट लग्न-ग्रह-भाव सूत्र)</div>${gurujiPdfHtml}` : ''}
        ${clsPdfHtml ? `<div class="sub-heading maroon">5. बृहत्पाराशरहोराशास्त्र व फलदीपिका के मुख्य सूत्र</div>${clsPdfHtml}` : ''}
      `
    };
  }

  function build12HousePageHtml(rec, nichod) {
    const hfList = nichod?.houseWiseFalit || [];
    if (!hfList.length) return null;
    return {
      metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · 12-भाव विस्तृत फलादेश`,
      bodyHtml: `
        <div class="nichod-banner">
          <div class="nichod-banner-title">🏠 12-भाव विस्तृत फलादेश (BPHS · फलदीपिका · पं. अंकित शर्मा फलित पाठ)</div>
          <div class="nichod-banner-sub">जातक: ${esc(safeStr(rec.display_name, 'जातक'))} · लग्न: ${esc(safeStr(nichod?.pillars?.lagnaHi, '—'))}</div>
        </div>
        <div class="grid-2">
          ${hfList.map(h => `
            <div class="house-card">
              <div class="house-card-head">भाव ${esc(h.house)} (${esc(safeStr(h.signHi, '—'))}) · ${esc(safeStr(h.theme, ''))}</div>
              <div class="house-card-body">${esc(safeStr(h.verdict, 'भाव बल सामान्य है।'))}</div>
            </div>
          `).join('')}
        </div>
      `
    };
  }

  function buildTimingRadarPageHtml(rec, timingRadar) {
    const radar = timingRadar?.radar || timingRadar;
    const quarters = radar?.quarters || [];
    if (!quarters.length) return null;
    const varshaphal = timingRadar?.varshaphal || null;

    const rowsHtml = quarters.slice(0, 12).map(q => {
      const dashasTxt = Array.isArray(q.dashas) && q.dashas.length ? q.dashas.join(' / ') : '—';
      const housesTxt = Array.isArray(q.doubleTransitKeyHouses) && q.doubleTransitKeyHouses.length
        ? q.doubleTransitKeyHouses.map(h => `भा.${h}`).join(', ')
        : 'सामान्य';
      return `
        <tr>
          <td><strong>${esc(safeStr(q.quarter, '—'))}</strong><br><span class="mono" style="font-size:8.5px;color:#555">${esc(safeStr(q.period, ''))}</span></td>
          <td>${esc(dashasTxt)}</td>
          <td class="mono">${esc(housesTxt)}</td>
          <td>${esc(safeStr(q.summaryHi, ''))}</td>
        </tr>`;
    }).join('');

    const varshaHtml = (varshaphal && (varshaphal.munthaHouse || varshaphal.varsheshHi || varshaphal.summaryHi)) ? `
      <div class="dasha-strip" style="margin-top:6px">
        <div><strong>वर्षफल (${esc(safeStr(varshaphal.year, ''))}):</strong></div>
        ${varshaphal.munthaHouse ? `<div>मुंथा: <strong>भाव ${esc(varshaphal.munthaHouse)}</strong> (${esc(safeStr(varshaphal.munthaSignHi, ''))})</div>` : ''}
        ${varshaphal.varsheshHi ? `<div>वर्षेश: <strong>${esc(varshaphal.varsheshHi)}</strong></div>` : ''}
        ${varshaphal.summaryHi ? `<div>${esc(varshaphal.summaryHi)}</div>` : ''}
      </div>` : '';

    return {
      metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · 3-वर्षीय टाइमिंग रडार`,
      bodyHtml: `
        <div class="nichod-banner">
          <div class="nichod-banner-title">📡 3-वर्षीय टाइमिंग रडार (गुरु-शनि द्वि-गोचर एवं सक्रिय दशा)</div>
          <div class="nichod-banner-sub">प्रारंभ तिथि: ${esc(safeStr(radar.startDate, 'वर्तमान'))} · लग्न: ${esc(safeStr(radar.lagnaSignHi, '—'))} · चन्द्र राशि: ${esc(safeStr(radar.moonSignHi, '—'))}</div>
        </div>
        <table>
          <thead>
            <tr>
              <th style="width:15%">तिमाही / अवधि</th>
              <th style="width:19%">सक्रिय दशा</th>
              <th style="width:14%">सक्रिय भाव</th>
              <th>प्रमुख फलित एवं संकेत</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
        ${varshaHtml}
      `
    };
  }

  function buildThematicFocusPage(presetId, rec, chart, nichod, activeDasha, helpers, opts = {}) {
    const { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData } = helpers;
    const d1Svg = renderNorthIndianSvg(buildD1HouseData(chart), true);
    const hfList = nichod?.houseWiseFalit || [];
    const allYogas = chart?.yogas?.yogas || [];

    const pickHouses = (nums) => nums
      .map(n => hfList.find(h => Number(h.house) === n))
      .filter(Boolean);

    const filterYogas = (keywords, fallbackCount = 5) => {
      const matched = allYogas.filter(y => {
        const txt = `${y.nameHi || ''} ${y.category || ''} ${y.descriptionHi || ''}`;
        return keywords.some(kw => txt.includes(kw));
      });
      return (matched.length ? matched : allYogas).slice(0, fallbackCount);
    };

    const dashaBanner = activeDasha ? `
      <div class="dasha-strip">
        <div><strong>सक्रिय महादशा:</strong> ${esc(safeStr(activeDasha.md?.lordHi, '—'))} <span class="mono">(${esc(activeDasha.mdRange)})</span></div>
        ${activeDasha.ad ? `<div><strong>अंतरदशा:</strong> ${esc(safeStr(activeDasha.ad.lordHi, '—'))} <span class="mono">(${esc(activeDasha.adRange)})</span></div>` : ''}
        ${activeDasha.pd ? `<div><strong>प्रत्यंतर:</strong> ${esc(safeStr(activeDasha.pd.lordHi, '—'))} <span class="mono">(${esc(activeDasha.pdRange)})</span></div>` : ''}
      </div>` : '';

    if (presetId === 'wealth_career') {
      const d10Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D10'), false);
      const focusHouses = pickHouses([2, 6, 9, 10, 11, 5]);
      const yogas = filterYogas(['धन', 'लक्ष्मी', 'राजयोग', 'पंचमहापुरुष', 'गजकेसरी', 'बुधादित्य', 'कर्म', 'अमला']);
      const rems = (nichod?.remedies || []).slice(0, 4);
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · धन एवं करियर योग रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#C48B28;background:#FAF6EE">
            <strong style="color:#7A1E1E">💼 धन, व्यापार एवं करियर योग विशेष विश्लेषण</strong>
            <span>द्वितीय (धन), षष्ठ (नौकरी/सेवा), नवम (भाग्य), दशम (कर्म) व एकादश (लाभ) भाव आधारित</span>
          </div>
          ${dashaBanner}
          <div class="grid-2" style="margin-bottom:8px">
            <div class="chart-box"><strong>जन्म कुण्डली (D1 · लग्न: ${esc(safeStr(chart?.lagna?.signHi, ''))})</strong>${d1Svg}</div>
            <div class="chart-box"><strong>दशमांश कुण्डली (D10 · आजीविका एवं पद)</strong>${d10Svg}</div>
          </div>
          ${focusHouses.length ? `
            <h2>करियर व आर्थिक भाव फलित (भाव 2, 5, 6, 9, 10, 11)</h2>
            <div class="grid-2">
              ${focusHouses.map(h => `
                <div class="house-card">
                  <div class="house-card-head">भाव ${esc(h.house)} (${esc(safeStr(h.signHi, '—'))}) · ${esc(safeStr(h.theme, ''))}</div>
                  <div class="house-card-body">${esc(safeStr(h.verdict, ''))}</div>
                </div>`).join('')}
            </div>` : ''}
          ${yogas.length ? `
            <h2>प्रमुख धन एवं राजयोग</h2>
            <table>
              <thead><tr><th style="width:28%">योग</th><th style="width:16%">श्रेणी</th><th>फलित विवरण</th></tr></thead>
              <tbody>${yogas.map(y => `<tr><td><strong>${esc(safeStr(y.nameHi, '—'))}</strong></td><td>${esc(safeStr(y.category, '—'))}</td><td>${esc(safeStr(y.descriptionHi, ''))}</td></tr>`).join('')}</tbody>
            </table>` : ''}
          ${rems.length ? `
            <div class="nichod-box blue" style="margin-top:6px">
              <div class="nichod-box-head blue">आर्थिक उन्नति एवं करियर स्थिरता हेतु वैदिक व लाल किताब उपाय</div>
              <ul>${rems.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
            </div>` : ''}
        `
      };
    }

    if (presetId === 'marriage_love') {
      const d9Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D9'), false);
      const focusHouses = pickHouses([7, 2, 4, 5, 8, 12]);
      const yogas = filterYogas(['विवाह', 'मांगलिक', 'मंगल', 'शुक्र', 'मालव्य', 'हंस', 'चन्द्र', 'दाम्पत्य']);
      const ve = chart?.planets?.Ve;
      const ju = chart?.planets?.Ju;
      const ma = chart?.planets?.Ma;
      const rems = (nichod?.remedies || []).slice(0, 4);
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · विवाह एवं दांपत्य रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#9B2355;background:#FDF7F9">
            <strong style="color:#7A1E1E">💍 विवाह, जीवनसाथी एवं दांपत्य सुख विशेष विश्लेषण</strong>
            <span>सप्तम भाव, नवमांश (D9), शुक्र-गुरु-मंगल बल एवं दांपत्य सामंजस्य आधारित</span>
          </div>
          ${dashaBanner}
          <div class="grid-2" style="margin-bottom:8px">
            <div class="chart-box"><strong>जन्म कुण्डली (D1 · लग्न: ${esc(safeStr(chart?.lagna?.signHi, ''))})</strong>${d1Svg}</div>
            <div class="chart-box"><strong>नवमांश कुण्डली (D9 · विवाह एवं जीवनसाथी)</strong>${d9Svg}</div>
          </div>
          <h2>दांपत्य कारक ग्रह स्थिति (शुक्र, गुरु एवं मंगल)</h2>
          <table>
            <thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>नक्षत्र/पद</th><th>अवस्था / शुभाशुभ</th></tr></thead>
            <tbody>
              ${[ve, ju, ma].filter(Boolean).map(b => `
                <tr>
                  <td style="color:${plColor(b.planetCode)};font-weight:700">${esc(safeStr(b.nameHi, b.planetCode))}</td>
                  <td>${esc(safeStr(b.signHi, '—'))}</td>
                  <td class="mono">${esc(safeStr(b.dms, '—'))}</td>
                  <td>${esc(safeStr(b.nakshatraHi, '—'))}${b.pada ? `·${esc(b.pada)}` : ''}</td>
                  <td>${esc(safeStr(b.dignity?.hi, '—'))} · ${esc(safeStr(b.baladiAvastha, '—'))}</td>
                </tr>`).join('')}
            </tbody>
          </table>
          ${focusHouses.length ? `
            <h2>दांपत्य एवं परिवार भाव फलित (भाव 2, 4, 5, 7, 8, 12)</h2>
            <div class="grid-2">
              ${focusHouses.map(h => `
                <div class="house-card">
                  <div class="house-card-head">भाव ${esc(h.house)} (${esc(safeStr(h.signHi, '—'))}) · ${esc(safeStr(h.theme, ''))}</div>
                  <div class="house-card-body">${esc(safeStr(h.verdict, ''))}</div>
                </div>`).join('')}
            </div>` : ''}
          ${yogas.length ? `
            <h2>संबंधित योग एवं दांपत्य संकेत</h2>
            <table>
              <thead><tr><th style="width:28%">योग / दोष</th><th style="width:16%">श्रेणी</th><th>विवरण</th></tr></thead>
              <tbody>${yogas.map(y => `<tr><td><strong>${esc(safeStr(y.nameHi, '—'))}</strong></td><td>${esc(safeStr(y.category, '—'))}</td><td>${esc(safeStr(y.descriptionHi, ''))}</td></tr>`).join('')}</tbody>
            </table>` : ''}
          ${rems.length ? `
            <div class="nichod-box blue" style="margin-top:6px">
              <div class="nichod-box-head blue">सुखद दांपत्य एवं शीघ्र विवाह हेतु वैदिक व लाल किताब उपाय</div>
              <ul>${rems.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
            </div>` : ''}
        `
      };
    }

    if (presetId === 'health_raksha') {
      const d30Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D30'), false);
      const focusHouses = pickHouses([1, 6, 8, 12]);
      const yogas = filterYogas(['रोग', 'अरिष्ट', 'दोष', 'साढ़ेसाती', 'मांगलिक', 'राहु', 'शनि', 'विपरीत']);
      const rems = (nichod?.remedies || []).slice(0, 5);
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · स्वास्थ्य एवं रक्षा कवच रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#2E6B4E;background:#F6FAF7">
            <strong style="color:#2E6B4E">🛡️ स्वास्थ्य, दीर्घायु एवं रक्षा कवच विशेष विश्लेषण</strong>
            <span>लग्न बल, चन्द्र-बल, त्रिशांश (D30) एवं षष्ठ-अष्टम-द्वादश भाव सुरक्षा आधारित</span>
          </div>
          ${dashaBanner}
          <div class="grid-2" style="margin-bottom:8px">
            <div class="chart-box"><strong>जन्म कुण्डली (D1 · तनु एवं स्वास्थ्य)</strong>${d1Svg}</div>
            <div class="chart-box"><strong>त्रिशांश कुण्डली (D30 · अरिष्ट एवं रक्षा)</strong>${d30Svg}</div>
          </div>
          ${focusHouses.length ? `
            <h2>स्वास्थ्य, रोग एवं रक्षा भाव फलित (भाव 1, 6, 8, 12)</h2>
            <div class="grid-2">
              ${focusHouses.map(h => `
                <div class="house-card">
                  <div class="house-card-head">भाव ${esc(h.house)} (${esc(safeStr(h.signHi, '—'))}) · ${esc(safeStr(h.theme, ''))}</div>
                  <div class="house-card-body">${esc(safeStr(h.verdict, ''))}</div>
                </div>`).join('')}
            </div>` : ''}
          ${yogas.length ? `
            <h2>सावधानी एवं रक्षा संबंधी ग्रह योग</h2>
            <table>
              <thead><tr><th style="width:28%">योग / स्थिति</th><th style="width:16%">श्रेणी</th><th>विवरण</th></tr></thead>
              <tbody>${yogas.map(y => `<tr><td><strong>${esc(safeStr(y.nameHi, '—'))}</strong></td><td>${esc(safeStr(y.category, '—'))}</td><td>${esc(safeStr(y.descriptionHi, ''))}</td></tr>`).join('')}</tbody>
            </table>` : ''}
          <div class="nichod-box green" style="margin-top:6px">
            <div class="nichod-box-head green">स्वास्थ्य रक्षा कवच एवं वैदिक-लाल किताब उपाय</div>
            <ul>
              ${rems.map(r => `<li>${esc(r)}</li>`).join('')}
              <li>प्रातःकाल सूर्य को ताम्रपात्र से अर्घ्य एवं महामृत्युंजय मंत्र (11 या 21 बार) का नियमित जप मानसिक व शारीरिक रक्षा प्रदान करता है।</li>
            </ul>
          </div>
        `
      };
    }

    if (presetId === 'santan_vichar') {
      const d7Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D7'), false);
      const focusHouses = pickHouses([5, 9, 11, 2, 7]);
      const yogas = filterYogas(['संतान', 'पुत्र', 'गुरु', 'पंचम', 'हंस', 'गजकेसरी', 'दोष']);
      const ju = chart?.planets?.Ju;
      const mo = chart?.planets?.Mo;
      const rems = (nichod?.remedies || []).slice(0, 4);
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · संतान परामर्श रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#B85D19;background:#FDF8F3">
            <strong style="color:#7A1E1E">👶 संतान सुख, सप्तांश (D7) एवं पंचम भाव विशेष विश्लेषण</strong>
            <span>पंचम भाव, नवम-एकादश भाव, सप्तांश (D7) एवं संतान कारक गुरु बल आधारित</span>
          </div>
          ${dashaBanner}
          <div class="grid-2" style="margin-bottom:8px">
            <div class="chart-box"><strong>जन्म कुण्डली (D1 · लग्न: ${esc(safeStr(chart?.lagna?.signHi, ''))})</strong>${d1Svg}</div>
            <div class="chart-box"><strong>सप्तांश कुण्डली (D7 · संतान विचार)</strong>${d7Svg}</div>
          </div>
          <h2>संतान कारक ग्रह स्थिति (गुरु एवं चन्द्र)</h2>
          <table>
            <thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>नक्षत्र/पद</th><th>अवस्था / शुभाशुभ</th></tr></thead>
            <tbody>
              ${[ju, mo].filter(Boolean).map(b => `
                <tr>
                  <td style="color:${plColor(b.planetCode)};font-weight:700">${esc(safeStr(b.nameHi, b.planetCode))}</td>
                  <td>${esc(safeStr(b.signHi, '—'))}</td>
                  <td class="mono">${esc(safeStr(b.dms, '—'))}</td>
                  <td>${esc(safeStr(b.nakshatraHi, '—'))}${b.pada ? `·${esc(b.pada)}` : ''}</td>
                  <td>${esc(safeStr(b.dignity?.hi, '—'))} · ${esc(safeStr(b.baladiAvastha, '—'))}</td>
                </tr>`).join('')}
            </tbody>
          </table>
          ${focusHouses.length ? `
            <h2>संतान एवं वंश वृद्धि भाव फलित (भाव 2, 5, 7, 9, 11)</h2>
            <div class="grid-2">
              ${focusHouses.map(h => `
                <div class="house-card">
                  <div class="house-card-head">भाव ${esc(h.house)} (${esc(safeStr(h.signHi, '—'))}) · ${esc(safeStr(h.theme, ''))}</div>
                  <div class="house-card-body">${esc(safeStr(h.verdict, ''))}</div>
                </div>`).join('')}
            </div>` : ''}
          ${yogas.length ? `
            <h2>संबंधित योग एवं संतान संकेत</h2>
            <table>
              <thead><tr><th style="width:28%">योग / स्थिति</th><th style="width:16%">श्रेणी</th><th>विवरण</th></tr></thead>
              <tbody>${yogas.map(y => `<tr><td><strong>${esc(safeStr(y.nameHi, '—'))}</strong></td><td>${esc(safeStr(y.category, '—'))}</td><td>${esc(safeStr(y.descriptionHi, ''))}</td></tr>`).join('')}</tbody>
            </table>` : ''}
          <div class="nichod-box blue" style="margin-top:6px">
            <div class="nichod-box-head blue">संतान सुख एवं गुरु बल वृद्धि हेतु वैदिक उपाय</div>
            <ul>
              ${rems.map(r => `<li>${esc(r)}</li>`).join('')}
              <li>गुरुवार को पीले फल/चने की दाल का दान एवं संतान गोपाल मंत्र का सात्त्विक पाठ शुभफलदायी है।</li>
            </ul>
          </div>
        `
      };
    }

    if (presetId === 'career_job') {
      const d10Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D10'), false);
      const focusHouses = pickHouses([10, 6, 1, 9, 11, 2]);
      const yogas = filterYogas(['राजयोग', 'सूर्य', 'बुधादित्य', 'पंचमहापुरुष', 'कर्म', 'अमला', 'गजकेसरी']);
      const su = chart?.planets?.Su;
      const sa = chart?.planets?.Sa;
      const me = chart?.planets?.Me;
      const rems = (nichod?.remedies || []).slice(0, 4);
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · करियर व सरकारी नौकरी रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#1E4D7A;background:#F4F8FC">
            <strong style="color:#1E4D7A">🏛️ करियर, पदोन्नति एवं सरकारी नौकरी विशेष विश्लेषण</strong>
            <span>दशम (कर्म), षष्ठ (प्रतियोगिता/सेवा), दशमांश (D10) एवं सूर्य-शनि-बुध बल आधारित</span>
          </div>
          ${dashaBanner}
          <div class="grid-2" style="margin-bottom:8px">
            <div class="chart-box"><strong>जन्म कुण्डली (D1 · लग्न: ${esc(safeStr(chart?.lagna?.signHi, ''))})</strong>${d1Svg}</div>
            <div class="chart-box"><strong>दशमांश कुण्डली (D10 · कर्म एवं पद)</strong>${d10Svg}</div>
          </div>
          <h2>आजीविका एवं राजसेवा कारक ग्रह (सूर्य, शनि, बुध)</h2>
          <table>
            <thead><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>नक्षत्र/पद</th><th>अवस्था / शुभाशुभ</th></tr></thead>
            <tbody>
              ${[su, sa, me].filter(Boolean).map(b => `
                <tr>
                  <td style="color:${plColor(b.planetCode)};font-weight:700">${esc(safeStr(b.nameHi, b.planetCode))}</td>
                  <td>${esc(safeStr(b.signHi, '—'))}</td>
                  <td class="mono">${esc(safeStr(b.dms, '—'))}</td>
                  <td>${esc(safeStr(b.nakshatraHi, '—'))}${b.pada ? `·${esc(b.pada)}` : ''}</td>
                  <td>${esc(safeStr(b.dignity?.hi, '—'))} · ${esc(safeStr(b.baladiAvastha, '—'))}</td>
                </tr>`).join('')}
            </tbody>
          </table>
          ${focusHouses.length ? `
            <h2>करियर एवं सेवा भाव फलित (भाव 1, 2, 6, 9, 10, 11)</h2>
            <div class="grid-2">
              ${focusHouses.map(h => `
                <div class="house-card">
                  <div class="house-card-head">भाव ${esc(h.house)} (${esc(safeStr(h.signHi, '—'))}) · ${esc(safeStr(h.theme, ''))}</div>
                  <div class="house-card-body">${esc(safeStr(h.verdict, ''))}</div>
                </div>`).join('')}
            </div>` : ''}
          ${yogas.length ? `
            <h2>प्रमुख राजयोग एवं पद-प्रतिष्ठा संकेत</h2>
            <table>
              <thead><tr><th style="width:28%">योग</th><th style="width:16%">श्रेणी</th><th>विवरण</th></tr></thead>
              <tbody>${yogas.map(y => `<tr><td><strong>${esc(safeStr(y.nameHi, '—'))}</strong></td><td>${esc(safeStr(y.category, '—'))}</td><td>${esc(safeStr(y.descriptionHi, ''))}</td></tr>`).join('')}</tbody>
            </table>` : ''}
          ${rems.length ? `
            <div class="nichod-box blue" style="margin-top:6px">
              <div class="nichod-box-head blue">करियर उन्नति एवं प्रतियोगिता सफलता हेतु उपाय</div>
              <ul>${rems.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
            </div>` : ''}
        `
      };
    }

    if (presetId === 'finance_wealth') {
      const d2Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D2'), false);
      const d4Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D4'), false);
      const focusHouses = pickHouses([2, 4, 11, 9, 10, 7]);
      const yogas = filterYogas(['धन', 'लक्ष्मी', 'कुबेर', 'मालव्य', 'राजयोग', 'गजकेसरी', 'व्यापार', 'भूमि']);
      const rems = (nichod?.remedies || []).slice(0, 4);
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · धन, संपत्ति व व्यवसाय रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#A6741B;background:#FCF9F1">
            <strong style="color:#7A1E1E">💰 धन संचय, अचल संपत्ति एवं व्यवसाय विशेष विश्लेषण</strong>
            <span>होरा (D2), चतुर्थांश (D4) एवं द्वितीय-चतुर्थ-सप्तम-एकादश भाव आधारित</span>
          </div>
          ${dashaBanner}
          <div class="grid-2" style="margin-bottom:8px">
            <div class="chart-box"><strong>होरा कुण्डली (D2 · धन एवं संचय)</strong>${d2Svg}</div>
            <div class="chart-box"><strong>चतुर्थांश कुण्डली (D4 · भूमि एवं अचल संपत्ति)</strong>${d4Svg}</div>
          </div>
          ${focusHouses.length ? `
            <h2>धन, भूमि एवं व्यवसाय भाव फलित (भाव 2, 4, 7, 9, 10, 11)</h2>
            <div class="grid-2">
              ${focusHouses.map(h => `
                <div class="house-card">
                  <div class="house-card-head">भाव ${esc(h.house)} (${esc(safeStr(h.signHi, '—'))}) · ${esc(safeStr(h.theme, ''))}</div>
                  <div class="house-card-body">${esc(safeStr(h.verdict, ''))}</div>
                </div>`).join('')}
            </div>` : ''}
          ${yogas.length ? `
            <h2>प्रमुख धन, संपत्ति एवं व्यवसाय योग</h2>
            <table>
              <thead><tr><th style="width:28%">योग</th><th style="width:16%">श्रेणी</th><th>विवरण</th></tr></thead>
              <tbody>${yogas.map(y => `<tr><td><strong>${esc(safeStr(y.nameHi, '—'))}</strong></td><td>${esc(safeStr(y.category, '—'))}</td><td>${esc(safeStr(y.descriptionHi, ''))}</td></tr>`).join('')}</tbody>
            </table>` : ''}
          ${rems.length ? `
            <div class="nichod-box blue" style="margin-top:6px">
              <div class="nichod-box-head blue">आर्थिक समृद्धि एवं व्यवसाय स्थिरता हेतु उपाय</div>
              <ul>${rems.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
            </div>` : ''}
        `
      };
    }

    if (presetId === 'dasha_gochar') {
      const d9Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D9'), false);
      const upcomingAds = activeDasha?.upcomingAds || [];
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · दशा एवं गोचर विश्लेषण रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#5B3A7A;background:#F9F6FC">
            <strong style="color:#5B3A7A">⏳ विंशोत्तरी दशा एवं गोचर विशेष विश्लेषण</strong>
            <span>वर्तमान महादशा, अंतरदशा, प्रत्यंतर एवं आगामी गोचर-संयोजन आधारित</span>
          </div>
          ${dashaBanner}
          <div class="grid-2" style="margin-bottom:8px">
            <div class="chart-box"><strong>जन्म कुण्डली (D1 · लग्न: ${esc(safeStr(chart?.lagna?.signHi, ''))})</strong>${d1Svg}</div>
            <div class="chart-box"><strong>नवमांश कुण्डली (D9 · दशा बल परीक्षण)</strong>${d9Svg}</div>
          </div>
          ${upcomingAds.length ? `
            <h2>वर्तमान एवं आगामी अंतरदशा क्रम</h2>
            <table>
              <thead><tr><th>दशा क्रम</th><th>अवधि</th><th>स्थिति</th></tr></thead>
              <tbody>
                ${upcomingAds.map(a => `
                  <tr>
                    <td><strong>${esc(safeStr(activeDasha?.md?.lordHi, '—'))} – ${esc(a.lordHi)}</strong></td>
                    <td class="mono">${esc(a.range)}</td>
                    <td>${a.isCurrent ? '<strong style="color:#196b30">● वर्तमान सक्रिय</strong>' : 'आगामी'}</td>
                  </tr>`).join('')}
              </tbody>
            </table>` : ''}
          <div class="nichod-box">
            <div class="nichod-box-head maroon">दशा-गोचर समन्वय निर्देश</div>
            <ul>
              ${(nichod?.executiveLines || []).slice(0, 4).map(l => `<li>${esc(l)}</li>`).join('') || '<li>सक्रिय महादशा-अंतरदशा एवं गुरु-शनि द्वि-गोचर के अनुसार महत्वपूर्ण निर्णय लें।</li>'}
            </ul>
          </div>
        `
      };
    }

    if (presetId === 'guruji_sutras') {
      const allSutras = [
        ...(nichod?.gurujiHighlights || []),
        ...(nichod?.classicalHighlights || []),
        ...(Array.isArray(opts.matchedSutras) ? opts.matchedSutras : (nichod?.allMatchedSutras || []))
      ];
      const seen = new Set();
      const uniqueSutras = allSutras.filter(r => {
        if (!r) return false;
        const key = r.id || `${r.titleHi || ''}|${r.predictionHi || ''}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      const gurujiList = uniqueSutras.filter(r => r.bookId === 'GURUJI').slice(0, 6);
      const classicalList = uniqueSutras.filter(r => r.bookId !== 'GURUJI').slice(0, 6);
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · गुरुजी व शास्त्रीय सूत्र संदर्भ रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#7A1E1E;background:#FAF6EE">
            <strong style="color:#7A1E1E">📜 गुरुजी फलित पाठ एवं शास्त्रीय सूत्र संदर्भ</strong>
            <span>पं. अंकित शर्मा फलित पाठ, बृहत्पाराशरहोराशास्त्र (BPHS) एवं फलदीपिका आधारित</span>
          </div>
          ${dashaBanner}
          <div class="sub-heading blue">1. गुरुजी फलित पाठ (कुंडली-विशिष्ट सूत्र)</div>
          ${gurujiList.length ? gurujiList.map(r => `
            <div class="highlight-card blue">
              <div class="highlight-title">${esc(safeStr(r.titleHi, 'फलित सूत्र'))} <span>(पं. अंकित शर्मा फलित पाठ${r.planet ? ' · ' + esc(r.planet) : ''}${r.house ? ' · भाव ' + esc(r.house) : ''})</span></div>
              ${r.chartContext ? `<div class="highlight-ctx"><strong>कुंडली स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
              <div class="highlight-body">${esc(safeStr(r.predictionHi, ''))}</div>
            </div>`).join('') : '<div class="note-box">इस कुंडली हेतु गुरुजी फलित पाठ के सूत्र सामान्य निचोड़ खंड में सम्मिलित हैं।</div>'}
          <div class="sub-heading maroon">2. शास्त्रीय ग्रंथ सूत्र (BPHS एवं फलदीपिका)</div>
          ${classicalList.length ? classicalList.map(r => `
            <div class="highlight-card maroon">
              <div class="highlight-title">${esc(safeStr(r.titleHi, 'शास्त्रीय सूत्र'))} <span>(${esc(safeStr(r.bookNameHi, 'बृहत्पाराशरहोराशास्त्र'))}${r.source ? ' · ' + esc(r.source) : ''})</span></div>
              ${parseBoolSetting(opts.pdfIncludeShlokaCitations, true) && r.sanskritRef ? `<div class="highlight-sanskrit">${esc(r.sanskritRef)}</div>` : ''}
              ${r.chartContext ? `<div class="highlight-ctx"><strong>कुंडली स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
              <div class="highlight-body">${esc(safeStr(r.predictionHi, ''))}</div>
            </div>`).join('') : '<div class="note-box">इस कुंडली के प्रमुख शास्त्रीय संदर्भ निचोड़ पृष्ठ पर संकलित हैं।</div>'}
        `
      };
    }

    if (presetId === 'personalized_consult') {
      const d9Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D9'), false);
      const qList = Array.isArray(opts.clientQuestions || opts.questions)
        ? (opts.clientQuestions || opts.questions).map(q => String(q || '').trim()).filter(Boolean)
        : (typeof (opts.clientQuestions || opts.questions) === 'string' && (opts.clientQuestions || opts.questions).trim()
            ? [(opts.clientQuestions || opts.questions).trim()]
            : []);
      return {
        metaRight: `${esc(safeStr(rec.display_name, 'जातक'))} · व्यक्तिगत परामर्श एवं प्रश्न-उत्तर रिपोर्ट`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:#8C3B1E;background:#FDF7F2">
            <strong style="color:#7A1E1E">🪔 व्यक्तिगत परामर्श एवं प्रश्न-उत्तर रिपोर्ट</strong>
            <span>जन्म कुंडली (D1/D9), सक्रिय दशा एवं ज्योतिषी द्वारा अनुमोदित परामर्श</span>
          </div>
          ${dashaBanner}
          <div class="grid-2" style="margin-bottom:8px">
            <div class="chart-box"><strong>जन्म कुण्डली (D1 · लग्न: ${esc(safeStr(chart?.lagna?.signHi, ''))})</strong>${d1Svg}</div>
            <div class="chart-box"><strong>नवमांश कुण्डली (D9)</strong>${d9Svg}</div>
          </div>
          ${qList.length ? `
            <div class="nichod-box blue">
              <div class="nichod-box-head blue">जातक के प्रमुख प्रश्न</div>
              <ul>${qList.map(q => `<li>${esc(q)}</li>`).join('')}</ul>
            </div>` : ''}
          <div class="nichod-box">
            <div class="nichod-box-head maroon">प्रारंभिक कुंडली अवलोकन</div>
            <ul>
              ${(nichod?.executiveLines || []).slice(0, 4).map(l => `<li>${esc(l)}</li>`).join('') || '<li>लग्न, चन्द्र एवं सक्रिय दशा का विस्तृत विश्लेषण आगामी पृष्ठों में प्रस्तुत है।</li>'}
            </ul>
          </div>
        `
      };
    }

    return null;
  }

  /**
   * Build Custom Branded A4 Hindi PDF HTML honoring all presets, section flags,
   * dynamic page numbers (पृष्ठ X / Y), custom branding, Faladesh, 3-Year Radar & CTA.
   */
  function buildCustomPdfHtml(rec = {}, chart = {}, opts = {}, helpers = {}) {
    const studio = global.StudioViews || {};
    const renderNorthIndianSvg = helpers.renderNorthIndianSvg || global.renderNorthIndianSvg || fallbackRenderNorthIndianSvg;
    const buildD1HouseData = helpers.buildD1HouseData || global.buildD1HouseData || fallbackBuildD1HouseData;
    const buildVargaHouseData = helpers.buildVargaHouseData || global.buildVargaHouseData || fallbackBuildVargaHouseData;
    const buildChandraHouseData = helpers.buildChandraHouseData || studio.buildChandraHouseData;
    const buildSripatiHouseData = helpers.buildSripatiHouseData || studio.buildSripatiHouseData;
    const renderSudarshanaSvg = helpers.renderSudarshanaSvg || studio.renderSudarshanaSvg;
    const renderShadbalaBarChart = helpers.renderShadbalaBarChart || studio.renderShadbalaBarChart;
    const fmtDashaDate = helpers.fmtDashaDate || global.fmtDashaDate || ((d) => String(d || '').slice(0, 10));
    const niceDate = helpers.niceDate || global.niceDate || ((d) => String(d || '—'));

    const rawPresetId = String(opts.presetId || '').trim();
    const mappedPresetId = PRESET_ID_ALIASES[rawPresetId] || rawPresetId;
    const presetId = mappedPresetId && REPORT_PRESETS[mappedPresetId] ? mappedPresetId : 'complete_life';
    const preset = REPORT_PRESETS[presetId];

    const pdfSettings = resolvePdfSettings(opts);
    const appBrandName = String(opts.appBrandName || '').trim() || getAppBrandName();
    const brand = {
      appName: appBrandName,
      title: String(opts.brandTitle || '').trim() || appBrandName || DEFAULT_BRAND_TITLE,
      sub: String(opts.brandSub || '').trim() || DEFAULT_BRAND_SUB,
      phone: String(opts.brandPhone || '').trim() || DEFAULT_BRAND_PHONE,
      address: opts.brandAddress !== undefined
        ? (String(opts.brandAddress || '').trim() || DEFAULT_BRAND_ADDRESS)
        : DEFAULT_BRAND_ADDRESS,
      photo: String(opts.brandPhoto || opts.panditPhoto || '').trim() || '',
      qr: String(opts.brandQr || opts.panditQr || opts.qrCode || '').trim() || '',
      includePanditQr: pdfSettings.pdfIncludePanditQr,
      cta: String(opts.brandCta || '').trim() || DEFAULT_BRAND_CTA
    };

    const includeFaladesh = parseBoolSetting(opts.includeFaladesh, true);

    const flags = {
      secPanchang: resolveFlag(opts, preset, 'secPanchang'),
      secPlanets: resolveFlag(opts, preset, 'secPlanets'),
      secBhava: resolveFlag(opts, preset, 'secBhava'),
      secSudarshana: resolveFlag(opts, preset, 'secSudarshana'),
      secAshtakavarga: resolveFlag(opts, preset, 'secAshtakavarga'),
      secDasha: resolveFlag(opts, preset, 'secDasha'),
      secNichod: includeFaladesh && resolveFlag(opts, preset, 'secNichod'),
      sec12House: includeFaladesh && (opts.sec12House !== undefined ? parseBoolSetting(opts.sec12House, true) : (presetId !== 'whatsapp_2page' || Boolean(preset.defaults.sec12House)))
    };

    const tz = rec.timezone || chart.meta?.timezone || 'Asia/Kolkata';
    const rawNichod = opts.nichod || opts.brainData?.nichod || null;
    const nichod = (includeFaladesh && !rawNichod) ? buildFallbackNichod(rec, chart) : rawNichod;
    const editedFaladesh = includeFaladesh ? resolveEditedFaladesh(rec, opts) : null;
    const matchedSutras = opts.matchedSutras || nichod?.allMatchedSutras || [];
    const timingRadar = opts.timingRadar || null;
    const activeDasha = findActiveDasha(chart, tz, fmtDashaDate);
    const d1Svg = renderNorthIndianSvg(buildD1HouseData(chart), true);
    const d9Svg = renderNorthIndianSvg(buildVargaHouseData(chart, 'D9'), false);
    const av = chart.avakahada || {};
    const pa = chart.panchang || {};
    const clientName = safeStr(rec.display_name, 'जातक');
    const birthDateDisp = safeStr(niceDate(rec.birth_date), '—');
    const birthTimeDisp = safeStr(rec.birth_time, '—');
    const placeDisp = safeStr(rec.place_name, '—');
    const pages = [];

    if (presetId === 'whatsapp_2page') {
      const p1DashaHtml = activeDasha ? `
        <h2>सक्रिय विंशोत्तरी दशा एवं आगामी अंतरदशा</h2>
        <div class="dasha-strip" style="margin-bottom:6px">
          <div><strong>वर्तमान महादशा:</strong> ${esc(safeStr(activeDasha.md?.lordHi, '—'))} <span class="mono">(${esc(activeDasha.mdRange)})</span></div>
          ${activeDasha.ad ? `<div><strong>वर्तमान अंतरदशा:</strong> ${esc(safeStr(activeDasha.ad.lordHi, '—'))} <span class="mono">(${esc(activeDasha.adRange)})</span></div>` : ''}
          ${activeDasha.pd ? `<div><strong>प्रत्यंतर दशा:</strong> ${esc(safeStr(activeDasha.pd.lordHi, '—'))} <span class="mono">(${esc(activeDasha.pdRange)})</span></div>` : ''}
        </div>
        ${flags.secDasha && activeDasha.upcomingAds.length ? `
          <table>
            <thead><tr><th>अंतरदशा स्वामी</th><th>अवधि</th><th>स्थिति</th></tr></thead>
            <tbody>
              ${activeDasha.upcomingAds.map(a => `
                <tr>
                  <td><strong>${esc(safeStr(activeDasha.md?.lordHi, '—'))} – ${esc(a.lordHi)}</strong></td>
                  <td class="mono">${esc(a.range)}</td>
                  <td>${a.isCurrent ? '<strong style="color:#196b30">● वर्तमान सक्रिय</strong>' : 'आगामी'}</td>
                </tr>`).join('')}
            </tbody>
          </table>` : ''}` : '';

      pages.push({
        metaRight: `<strong>${esc(clientName)}</strong><br>${esc(birthDateDisp)} · ${esc(birthTimeDisp)} · ${esc(placeDisp)}`,
        bodyHtml: `
          <div class="preset-banner" style="border-color:${preset.accentColor}">
            <strong>📱 ${esc(preset.titleHi)}</strong>
            <span>जन्म कुण्डली (D1), नवमांश (D9) एवं वर्तमान सक्रिय दशा सारांश</span>
          </div>
          <div class="grid-3" style="margin-bottom:6px">
            <table>
              <tr><th colspan="2">जन्म विवरण</th></tr>
              <tr><td>नाम</td><td><strong>${esc(clientName)}</strong></td></tr>
              <tr><td>जन्म तिथि / समय</td><td>${esc(birthDateDisp)} · ${esc(birthTimeDisp)}</td></tr>
              <tr><td>जन्म स्थान</td><td>${esc(placeDisp)}</td></tr>
            </table>
            <table>
              <tr><th colspan="2">लग्न एवं राशि</th></tr>
              <tr><td>लग्न</td><td><strong>${esc(safeStr(chart.lagna?.signHi, '—'))}</strong> ${chart.lagna?.dms ? `(${esc(chart.lagna.dms)})` : ''}</td></tr>
              <tr><td>चन्द्र राशि</td><td><strong>${esc(safeStr(av.rashi || chart.planets?.Mo?.signHi, '—'))}</strong></td></tr>
              <tr><td>नक्षत्र / चरण</td><td>${esc(safeStr(pa.nakshatraHi || chart.planets?.Mo?.nakshatraHi, '—'))}</td></tr>
            </table>
            <table>
              <tr><th colspan="2">पंचांग व नामाक्षर</th></tr>
              <tr><td>तिथि / वार</td><td>${esc(safeStr(pa.tithiHi, '—'))} · ${esc(safeStr(pa.varaHi, '—'))}</td></tr>
              <tr><td>गण / नाड़ी</td><td>${esc(safeStr(av.gana, '—'))} · ${esc(safeStr(av.nadi, '—'))}</td></tr>
              <tr><td>नामाक्षर</td><td><strong>${esc(safeStr(av.namakshar, '—'))}</strong></td></tr>
            </table>
          </div>
          <h2>जन्म कुण्डली (D1) एवं नवमांश कुण्डली (D9)</h2>
          <div class="grid-2">
            <div class="chart-box"><strong>जन्म कुण्डली (लग्न: ${esc(safeStr(chart.lagna?.signHi, '—'))})</strong>${d1Svg}</div>
            <div class="chart-box"><strong>नवमांश कुण्डली (D9)</strong>${d9Svg}</div>
          </div>
          ${p1DashaHtml}
        `
      });

      const execLines = (nichod?.executiveLines || []).slice(0, 6);
      const strengths = (nichod?.strengths || []).slice(0, 4);
      const remedies = (nichod?.remedies || []).slice(0, 5);
      const topYogas = (chart.yogas?.yogas || []).slice(0, 4);
      const topSutras = (nichod?.gurujiHighlights || nichod?.classicalHighlights || matchedSutras || []).slice(0, 2);

      const p2NichodHtml = flags.secNichod ? `
        <div class="nichod-box">
          <div class="nichod-box-head maroon">1. कुंडली का मुख्य निचोड़ (सारांश)</div>
          <ul>${execLines.length ? execLines.map(l => `<li>${esc(l)}</li>`).join('') : '<li>लग्न, चन्द्र एवं सक्रिय दशा के समन्वय से जातक का जीवन पथ संतुलित व प्रगतिशील है।</li>'}</ul>
        </div>
        <div class="grid-2" style="margin-bottom:8px">
          <div class="nichod-box green">
            <div class="nichod-box-head green">2. मजबूत पक्ष व प्रमुख योग</div>
            <ul>
              ${strengths.map(l => `<li>${esc(l)}</li>`).join('')}
              ${!strengths.length && topYogas.length ? topYogas.map(y => `<li><strong>${esc(safeStr(y.nameHi, 'योग'))}:</strong> ${esc(safeStr(y.descriptionHi, ''))}</li>`).join('') : ''}
              ${!strengths.length && !topYogas.length ? '<li>ग्रह स्थिति एवं लग्न बल संतुलित हैं।</li>' : ''}
            </ul>
          </div>
          <div class="nichod-box blue">
            <div class="nichod-box-head blue">3. प्रैक्टिकल वैदिक एवं लाल किताब उपाय</div>
            <ul>${remedies.length ? remedies.map(l => `<li>${esc(l)}</li>`).join('') : '<li>नियमित इष्ट आराधना, गायत्री मंत्र जप एवं गुरुवार/शनिवार को सात्त्विक दान करें।</li>'}</ul>
          </div>
        </div>
        ${topSutras.length ? `
          <div class="sub-heading maroon">4. प्रमुख शास्त्रीय फलित सूत्र</div>
          ${topSutras.map(r => `
            <div class="highlight-card maroon">
              <div class="highlight-title">${esc(safeStr(r.titleHi, 'सूत्र'))} <span>(${esc(safeStr(r.bookNameHi, 'शास्त्रीय ग्रंथ'))})</span></div>
              ${pdfSettings.pdfIncludeShlokaCitations && r.sanskritRef ? `<div class="highlight-sanskrit">${esc(r.sanskritRef)}</div>` : ''}
              <div class="highlight-body">${esc(safeStr(r.predictionHi, ''))}</div>
            </div>`).join('')}
        ` : ''}` : '';

      pages.push({
        metaRight: `${esc(clientName)} · मुख्य निचोड़ एवं सटीक उपाय`,
        bodyHtml: `
          ${buildEditedFaladeshHtml(editedFaladesh)}
          ${p2NichodHtml}
          ${buildApprovedFindingsHtml(opts)}
          ${buildCustomNoteHtml(opts.customNote)}
        `,
        includeCta: true
      });
    } else {
      const sectionPages = {};

      if (presetId !== 'complete_life') {
        const thematicPage = buildThematicFocusPage(presetId, rec, chart, nichod, activeDasha, {
          renderNorthIndianSvg,
          buildD1HouseData,
          buildVargaHouseData
        }, Object.assign({}, opts, { pdfIncludeShlokaCitations: pdfSettings.pdfIncludeShlokaCitations }));
        if (thematicPage) {
          thematicPage.metaRight = `<strong>${esc(clientName)}</strong><br>${esc(birthDateDisp)} · ${esc(birthTimeDisp)} · ${esc(placeDisp)}`;
          sectionPages.thematic = thematicPage;
        }
      }

      if (flags.secPanchang) {
        sectionPages.secPanchang = ({
          metaRight: `<strong>${esc(clientName)}</strong><br>${esc(birthDateDisp)} · ${esc(birthTimeDisp)} · ${esc(placeDisp)}`,
          bodyHtml: `
            <h2>जन्म विवरण, पंचांगादि एवं अवकहडा चक्र</h2>
            <div class="grid-3">
              <table>
                <tr><th colspan="2">जन्म विवरण</th></tr>
                <tr><td>नाम</td><td><strong>${esc(clientName)}</strong></td></tr>
                <tr><td>तारीख</td><td>${esc(birthDateDisp)}</td></tr>
                <tr><td>समय</td><td>${esc(birthTimeDisp)}</td></tr>
                <tr><td>स्थान</td><td>${esc(placeDisp)}</td></tr>
                <tr><td>अक्षांश/देशांतर</td><td class="mono">${fmtNum(rec.latitude, 4, '0.0000')}°N, ${fmtNum(rec.longitude, 4, '0.0000')}°E</td></tr>
                <tr><td>अयनांश</td><td>${esc(safeStr(chart.meta?.ayanamsaDms, '24°'))} (True Citra)</td></tr>
                <tr><td>लग्न</td><td>${esc(safeStr(chart.lagna?.signHi, '—'))} ${esc(chart.lagna?.dms || '')}</td></tr>
              </table>
              <table>
                <tr><th colspan="2">जन्मकालीन पंचांग</th></tr>
                <tr><td>वार / पक्ष</td><td>${esc(safeStr(pa.varaHi, '—'))} · ${esc(safeStr(pa.pakshaHi, '—'))}</td></tr>
                <tr><td>तिथि</td><td>${esc(safeStr(pa.tithiHi, '—'))}</td></tr>
                <tr><td>नक्षत्र</td><td>${esc(safeStr(pa.nakshatraHi, '—'))}</td></tr>
                <tr><td>योग / करण</td><td>${esc(safeStr(pa.yogaHi, '—'))} · ${esc(safeStr(pa.karanaHi, '—'))}</td></tr>
                <tr><td>विक्रम / शक संवत्</td><td>${esc(safeStr(pa.vikramSamvat, '—'))} / ${esc(safeStr(pa.shakaSamvat, '—'))}</td></tr>
                <tr><td>अयन / ऋतु</td><td>${esc(safeStr(pa.ayanaHi, '—'))} · ${esc(safeStr(pa.rituHi, '—'))}</td></tr>
                <tr><td>दशा भोग्यकाल</td><td>${esc(safeStr(pa.dashaBalanceHi, '—'))}</td></tr>
              </table>
              <table>
                <tr><th colspan="2">अवकहडा चक्र</th></tr>
                <tr><td>वर्ण / वश्य</td><td>${esc(safeStr(av.varna, '—'))} · ${esc(safeStr(av.vashya, '—'))}</td></tr>
                <tr><td>योनि / गण</td><td>${esc(safeStr(av.yoni, '—'))} · ${esc(safeStr(av.gana, '—'))}</td></tr>
                <tr><td>नाड़ी / युञ्जा</td><td>${esc(safeStr(av.nadi, '—'))} · ${esc(safeStr(av.yunja, '—'))}</td></tr>
                <tr><td>चन्द्र राशि / स्वामी</td><td>${esc(safeStr(av.rashi, '—'))} · ${esc(safeStr(av.rashiLord, '—'))}</td></tr>
                <tr><td>तत्त्व / नामाक्षर</td><td>${esc(safeStr(av.tatva, '—'))} · <strong>${esc(safeStr(av.namakshar, '—'))}</strong></td></tr>
                <tr><td>राशि / नक्षत्र पाया</td><td>${esc(safeStr(av.rashiPaya, '—'))} · ${esc(safeStr(av.nakshatraPaya, '—'))}</td></tr>
              </table>
            </div>
            <h2>जन्म कुण्डली (D1) एवं नवमांश कुण्डली (D9)</h2>
            <div class="grid-2">
              <div class="chart-box"><strong>जन्म कुण्डली (लग्न: ${esc(safeStr(chart.lagna?.signHi, '—'))})</strong>${d1Svg}</div>
              <div class="chart-box"><strong>नवमांश कुण्डली (D9)</strong>${d9Svg}</div>
            </div>
          `
        });
      }

      if (flags.secPlanets) {
        const shadbalaHtml = renderShadbalaBarChart ? renderShadbalaBarChart(chart.shadbala, false) : '';
        sectionPages.secPlanets = ({
          metaRight: `${esc(clientName)} · ग्रह स्पष्ट एवं षड्बल`,
          bodyHtml: `
            <h2>सम्पूर्ण ग्रह स्पष्ट, के.पी. उप-स्वामी, अवस्था एवं चर कारक</h2>
            <table>
              <thead>
                <tr><th>ग्रह</th><th>व/अ</th><th>राशि</th><th>अंश</th><th>गति</th><th>नक्षत्र/पद</th><th>रा.स्वा.</th><th>न.स्वा.</th><th>उप</th><th>उप-उप</th><th>शुभाशुभ</th><th>अवस्था</th><th>कारक</th></tr>
              </thead>
              <tbody>${buildPlanetRowsHtml(chart)}</tbody>
            </table>
            ${shadbalaHtml ? `<h2>षड्बल विश्लेषण (BPHS)</h2>${shadbalaHtml}` : ''}
          `
        });
      }

      if (flags.secBhava && buildChandraHouseData && buildSripatiHouseData) {
        const chandraSvg = renderNorthIndianSvg(buildChandraHouseData(chart, 'hi'), true);
        const sripatiSvg = renderNorthIndianSvg(buildSripatiHouseData(chart, 'hi'), true);
        const bhavaRows = (chart.sripati?.bhavas || []).map(b => `
          <tr>
            <td><strong>भाव ${esc(b.houseNumber)}</strong></td>
            <td>${esc(safeStr(b.arambha?.signHi, '—'))} ${esc(b.arambha?.dms || '')}</td>
            <td><strong>${esc(safeStr(b.madhya?.signHi, '—'))} ${esc(b.madhya?.dms || '')}</strong></td>
            <td>${esc(safeStr(b.anta?.signHi, '—'))} ${esc(b.anta?.dms || '')}</td>
          </tr>`).join('');
        sectionPages.secBhava = ({
          metaRight: `${esc(clientName)} · चन्द्र कुण्डली एवं श्रीपति भाव चलित`,
          bodyHtml: `
            <h2>चन्द्र कुण्डली एवं श्रीपति भाव चलित</h2>
            <div class="grid-2">
              <div class="chart-box"><strong>चन्द्र कुण्डली</strong>${chandraSvg}</div>
              <div class="chart-box"><strong>श्रीपति भाव चलित</strong>${sripatiSvg}</div>
            </div>
            ${bhavaRows ? `
              <h2>श्रीपति भाव स्पष्ट सारणी</h2>
              <table>
                <thead><tr><th>भाव</th><th>भाव आरम्भ</th><th>भाव मध्य</th><th>भाव अन्त</th></tr></thead>
                <tbody>${bhavaRows}</tbody>
              </table>` : ''}
          `
        });
      }

      if (flags.secSudarshana && renderSudarshanaSvg) {
        const sudarshanaSvg = renderSudarshanaSvg(chart, plColor);
        const vim = chart.vimshopak || {};
        sectionPages.secSudarshana = ({
          metaRight: `${esc(clientName)} · सुदर्शन चक्र एवं विंशोपक बल`,
          bodyHtml: `
            <h2>सुदर्शन चक्र (आंतरिक: लग्न · मध्य: चन्द्र · बाह्य: सूर्य)</h2>
            <div style="text-align:center">${sudarshanaSvg}</div>
            <h2>विंशोपक बल (20 में से अंक)</h2>
            <table>
              <thead><tr><th>योजना</th>${PLANET_CODES_9.map(c => `<th>${PLANET_SHORT_HI[c]}</th>`).join('')}</tr></thead>
              <tbody>
                <tr><td>षड्वर्ग (6)</td>${PLANET_CODES_9.map(c => `<td class="mono">${fmtNum(vim.shadvarga?.[c] ?? 0, 1)}</td>`).join('')}</tr>
                <tr><td>सप्तवर्ग (7)</td>${PLANET_CODES_9.map(c => `<td class="mono">${fmtNum(vim.saptavarga?.[c] ?? 0, 1)}</td>`).join('')}</tr>
                <tr><td>दशवर्ग (10)</td>${PLANET_CODES_9.map(c => `<td class="mono">${fmtNum(vim.dashavarga?.[c] ?? 0, 1)}</td>`).join('')}</tr>
                <tr><td>षोडशवर्ग (16)</td>${PLANET_CODES_9.map(c => `<td class="mono">${fmtNum(vim.shodashvarga?.[c] ?? 0, 1)}</td>`).join('')}</tr>
              </tbody>
            </table>
          `
        });
      }

      if (flags.secDasha) {
        const vargas = chart.vargas || {};
        const vargaSignRows = VARGA_ORDER.map(vc => {
          const v = vargas[vc];
          if (!v) return '';
          return `<tr><td><strong>${esc(VARGA_SHORT_HI[vc])}</strong></td><td>${SIGN_SHORT_HI[v.lagnaSignNum] || '—'}</td>${PLANET_CODES_9.map(c => `<td>${SIGN_SHORT_HI[v.planets?.[c]?.signNum] || '—'}</td>`).join('')}</tr>`;
        }).filter(Boolean).join('');
        const dashaCards = (chart.vimshottari?.mahadashas || []).map(md => `
          <div class="pdf-md-box">
            <div class="pdf-md-head"><strong>${esc(safeStr(md.lordHi, '—'))} महादशा</strong><span>${safeFmtDashaDate(md.startUtc, tz, fmtDashaDate)} – ${safeFmtDashaDate(md.endUtc, tz, fmtDashaDate)}</span></div>
            <table class="pdf-mini-table">
              <tbody>
                ${(md.antardashas || []).map(ad => `<tr><td>${esc(safeStr(ad.lordHi, '—'))}</td><td class="mono">${safeFmtDashaDate(ad.startUtc, tz, fmtDashaDate)} – ${safeFmtDashaDate(ad.endUtc, tz, fmtDashaDate)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>`).join('');
        sectionPages.secDasha = ({
          metaRight: `${esc(clientName)} · षोडशवर्ग एवं विंशोत्तरी दशा`,
          bodyHtml: `
            ${vargaSignRows ? `
              <h2>षोडशवर्ग राशि सारणी (D1 – D60)</h2>
              <table>
                <thead><tr><th>वर्ग</th><th>लग्न</th>${PLANET_CODES_9.map(c => `<th>${PLANET_SHORT_HI[c]}</th>`).join('')}</tr></thead>
                <tbody>${vargaSignRows}</tbody>
              </table>` : ''}
            ${dashaCards ? `<h2>विंशोत्तरी महादशा एवं अंतरदशा</h2><div class="grid-3">${dashaCards}</div>` : ''}
          `
        });
      }

      if (flags.secAshtakavarga && (chart.ashtakavarga || chart.yogas)) {
        const avData = chart.ashtakavarga;
        const yg = chart.yogas?.yogas || [];
        const pNames = { Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि' };
        const bavTable = avData && Array.isArray(avData.savByHouse) ? `
          <h2>अष्टकवर्ग सारणी (भिन्नाष्टकवर्ग व सर्वाष्टकवर्ग · कुल ${esc(avData.grandTotal ?? 0)} बिन्दु)</h2>
          <table>
            <thead><tr><th>ग्रह</th>${avData.savByHouse.map(h => `<th>भा.${esc(h.house)}</th>`).join('')}<th>योग</th></tr></thead>
            <tbody>
              ${['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'].map(c =>
                `<tr><td><strong>${pNames[c]}</strong></td>${(avData.bavByHouse?.[c] || []).map(v => `<td class="mono">${esc(v ?? 0)}</td>`).join('')}<td class="mono"><strong>${esc(avData.planetTotals?.[c] ?? 0)}</strong></td></tr>`
              ).join('')}
              <tr><td><strong>सर्वाष्टकवर्ग</strong></td>${avData.savByHouse.map(h => `<td class="mono"><strong>${esc(h.bindus ?? h.points ?? 0)}</strong></td>`).join('')}<td class="mono"><strong>${esc(avData.grandTotal ?? 0)}</strong></td></tr>
            </tbody>
          </table>` : '';
        const yogaTable = yg.length ? `
          <h2>प्रमुख शास्त्रीय योग एवं दोष विश्लेषण</h2>
          <table>
            <thead><tr><th style="width:26%">योग / दोष</th><th style="width:16%">श्रेणी</th><th>विवरण</th></tr></thead>
            <tbody>
              ${yg.map(y => `<tr><td><strong>${esc(safeStr(y.nameHi, '—'))}</strong></td><td>${esc(safeStr(y.category, '—'))}</td><td>${esc(safeStr(y.descriptionHi, ''))}</td></tr>`).join('')}
            </tbody>
          </table>` : '';
        if (bavTable || yogaTable) {
          sectionPages.secAshtakavarga = {
            metaRight: `${esc(clientName)} · अष्टकवर्ग एवं योग विश्लेषण`,
            bodyHtml: `${bavTable}${yogaTable}`
          };
        }
      }

      if (flags.secNichod) {
        const nichodPage = buildNichodPageHtml(rec, nichod, brand, matchedSutras, editedFaladesh, pdfSettings);
        if (nichodPage) sectionPages.secNichod = nichodPage;
      } else if (includeFaladesh && editedFaladesh) {
        sectionPages.secNichod = {
          metaRight: `${esc(clientName)} · संपादित फलादेश`,
          bodyHtml: `
            <div class="nichod-banner">
              <div class="nichod-banner-title">🌟 व्यक्तिगत फलादेश एवं मार्गदर्शन</div>
              <div class="nichod-banner-sub">जातक: ${esc(clientName)}</div>
            </div>
            ${buildEditedFaladeshHtml(editedFaladesh)}
          `
        };
      }

      if (flags.sec12House) {
        const h12Page = build12HousePageHtml(rec, nichod);
        if (h12Page) sectionPages.sec12House = h12Page;
      }

      if (includeFaladesh && timingRadar) {
        const radarPage = buildTimingRadarPageHtml(rec, timingRadar);
        if (radarPage) sectionPages.timingRadar = radarPage;
      }

      const orderedKeys = normalizeSectionOrder(opts.sectionOrder);
      if (sectionPages.thematic && !orderedKeys.includes('thematic')) {
        pages.push(sectionPages.thematic);
      }
      for (const secKey of orderedKeys) {
        if (sectionPages[secKey]) {
          pages.push(sectionPages[secKey]);
        }
      }

      if (!pages.length) {
        pages.push({
          metaRight: `<strong>${esc(clientName)}</strong><br>${esc(birthDateDisp)} · ${esc(birthTimeDisp)} · ${esc(placeDisp)}`,
          bodyHtml: `
            <h2>जन्म कुण्डली (D1) एवं नवमांश कुण्डली (D9)</h2>
            <div class="grid-2">
              <div class="chart-box"><strong>जन्म कुण्डली (लग्न: ${esc(safeStr(chart.lagna?.signHi, '—'))})</strong>${d1Svg}</div>
              <div class="chart-box"><strong>नवमांश कुण्डली (D9)</strong>${d9Svg}</div>
            </div>
          `
        });
      }

      const lastPage = pages[pages.length - 1];
      lastPage.bodyHtml += buildApprovedFindingsHtml(opts);
      lastPage.bodyHtml += buildCustomNoteHtml(opts.customNote);
      lastPage.includeCta = true;
    }

    const totalPages = pages.length;
    const headerPhotoHtml = brand.photo && String(brand.photo).startsWith('data:image/')
      ? `<img src="${esc(brand.photo)}" alt="Logo" class="hdr-photo">`
      : '';

    const watermarkHtml = pdfSettings.pdfWatermarkText
      ? `<div class="pdf-watermark" aria-hidden="true">${esc(pdfSettings.pdfWatermarkText)}</div>`
      : '';

    const pagesHtml = pages.map((pg, idx) => {
      const pageNum = idx + 1;
      const ctaHtml = pg.includeCta ? buildClosingCtaHtml(brand) : '';
      return `
<section class="pdf-page">
  ${watermarkHtml}
  <div class="pdf-header">
    <div style="display:flex;align-items:center;gap:8px">
      ${headerPhotoHtml}
      <div class="pdf-brand">${brand.appName && brand.appName !== brand.title ? `<span class="pdf-app-name">${esc(brand.appName)}</span>` : ''}${esc(brand.title)} <small>${esc(brand.sub)}${brand.phone ? ` · 📞 ${esc(brand.phone)}` : ''}${brand.address ? ` · ${esc(brand.address)}` : ''}</small></div>
    </div>
    <div class="pdf-meta">${pg.metaRight}</div>
  </div>
  ${pg.bodyHtml}
  ${ctaHtml}
  <div class="pdf-footer">
    <span>${brand.appName && brand.appName !== brand.title ? `${esc(brand.appName)} · ` : ''}${esc(brand.title)} · ${esc(brand.sub)}${brand.phone ? ` · 📞 ${esc(brand.phone)}` : ''}${brand.address ? ` · ${esc(brand.address)}` : ''}</span>
    <span>पृष्ठ ${pageNum} / ${totalPages}</span>
  </div>
</section>`;
    }).join('\n');

    const extraCustomSections = [];
    if (opts.secGochar || opts.sections?.secGochar) {
      extraCustomSections.push('<section class="pdf-sec" style="margin-top:10px;padding:10px;border:1px solid #d8c39e;border-radius:8px;"><h3>🪐 वर्तमान गोचर एवं द्वि-गोचर फल</h3><p>सक्रिय गोचर (शनि, बृहस्पति, राहु-केतु) का जन्म राशि एवं लग्न से प्रभाव, साढ़ेसाती/ढैया स्थिति और आगामी शुभ समय।</p></section>');
    }
    if (opts.secLalKitab || opts.sections?.secLalKitab) {
      extraCustomSections.push('<section class="pdf-sec" style="margin-top:10px;padding:10px;border:1px solid #d8c39e;border-radius:8px;"><h3>📕 लाल किताब कुंडली, ऋण व वर्षफल</h3><p>लाल किताब पक्का घर विश्लेषण, ग्रह ऋण संकेत एवं बिना तोड़-फोड़ वाले सरल लाल किताब टोटके।</p></section>');
    }
    if (opts.sec21Upay || opts.sections?.sec21Upay) {
      extraCustomSections.push('<section class="pdf-sec" style="margin-top:10px;padding:10px;border:1px solid #d8c39e;border-radius:8px;"><h3>🕉️ 21-दिन 6-स्तंभ उपाय, रत्न व रुद्राक्ष</h3><p>वैदिक मंत्र, लाल किताब टोटका, दान-पुण्य, रत्न/रुद्राक्ष मार्गदर्शन, जड़-वनस्पति व योग-प्राणायाम के 21-दिवसीय संकल्प उपाय।</p></section>');
    }
    if (opts.secNakshatra || opts.sections?.secNakshatra) {
      extraCustomSections.push('<section class="pdf-sec" style="margin-top:10px;padding:10px;border:1px solid #d8c39e;border-radius:8px;"><h3>✨ नक्षत्र, चर कारक व संवेदनशील बिंदु</h3><p>आत्मकारक (AK), अमात्यकारक (AmK), दारकारक (DK), जन्म नक्षत्र पाद एवं 64वाँ नवमांश विवरण।</p></section>');
    }
    const extraCustomSectionsHtml = extraCustomSections.length
      ? '<div class="pdf-page">' + extraCustomSections.join('') + '</div>'
      : '';
    return `<!doctype html>
<html lang="hi" data-paper-size="${esc(pdfSettings.pdfPaperSize)}">
<head>
<meta charset="UTF-8">
<title>${esc(brand.title)} — ${esc(clientName)} (${esc(preset.titleHi)})</title>
<style>
  @page { size: ${pdfSettings.pdfPaperSize} portrait; margin: 11mm; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { width: 100%; max-width: 100%; overflow-x: hidden; }
  body { margin: 0; font-family: 'Noto Sans Devanagari', 'Nirmala UI', 'Mangal', 'Kohinoor Devanagari', 'Segoe UI', sans-serif; color: #2B1B12; background: #FFFFFF; font-size: 10.5px; line-height: 1.48; text-rendering: optimizeLegibility; }
  .pdf-page { page-break-after: always; break-after: page; position: relative; width: 100%; max-width: 100%; }
  .pdf-page:last-child { page-break-after: auto; break-after: auto; }
  .pdf-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #7A1E1E; padding-bottom: 7px; margin-bottom: 10px; background: #FAF6EE; padding: 7px 10px; border-radius: 6px 6px 0 0; }
  .hdr-photo { width: 38px; height: 38px; border-radius: 6px; object-fit: cover; border: 1.5px solid #C48B28; background: #fff; }
  .pdf-brand { font-size: 15.5px; font-weight: 800; color: #7A1E1E; line-height: 1.25; }
  .pdf-app-name { display: inline-block; font-size: 9px; font-weight: 800; color: #7A1E1E; background: #FFFFFF; border: 1px solid #C48B28; border-radius: 999px; padding: 1px 7px; margin-right: 6px; vertical-align: middle; }
  .pdf-brand small { display: block; font-size: 9.2px; font-weight: 600; color: #8C4A1C; margin-top: 2px; }
  .pdf-meta { text-align: right; font-size: 9.8px; color: #4A3326; }
  h2 { font-size: 12px; color: #7A1E1E; background: #FAF6EE; border: 1px solid #C48B28; border-left: 4px solid #7A1E1E; padding: 4.5px 9px; margin: 8px 0 6px; border-radius: 4px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
  table { width: 100%; max-width: 100%; border-collapse: collapse; table-layout: auto; margin-bottom: 6px; page-break-inside: auto; }
  thead { display: table-header-group; page-break-inside: avoid; break-inside: avoid; }
  tr { page-break-inside: avoid; break-inside: avoid; }
  th, td { border: 1px solid #DFD0B4; padding: 3.5px 5px; text-align: left; vertical-align: top; word-wrap: break-word; overflow-wrap: break-word; }
  th { background: #FAF6EE; color: #7A1E1E; font-weight: 700; }
  tr:nth-child(even) td { background: #FDFBF7; }
  .mono { font-family: Consolas, monospace; font-size: 9.5px; }
  .chart-box { border: 1px solid #C48B28; border-radius: 6px; padding: 6px; text-align: center; background: #FAF6EE; break-inside: avoid; }
  .chart-box strong { color: #7A1E1E; display: block; margin-bottom: 3px; }
  .chart-box svg { width: 100%; max-width: 245px; height: auto; display: block; margin: 0 auto; }
  .ni-frame { fill: #FAF6EE; stroke: #7A1E1E; stroke-width: 2.5; }
  .ni-inner-frame { fill: none; stroke: #C48B28; stroke-width: 1.1; }
  .ni-line, .ni-diamond { fill: none !important; stroke: #8B4513; stroke-width: 1.3; }
  .ni-sign-num { fill: #7A1E1E; font-size: 12px; font-weight: 800; }
  .ni-planet { font-size: 13px; font-weight: 700; }
  .ni-deg { fill: #4A3326; font-size: 10px; font-weight: 600; }
  .ni-flag { font-size: 9.5px; }
  .shadbala-svg { width: 100%; max-width: 440px; height: auto; display: block; margin: 0 auto; }
  .sb-grid-line { stroke: #E6D8BE; stroke-width: 1; }
  .sb-threshold-line { stroke: #D96B16; stroke-width: 1.4; stroke-dasharray: 4 3; }
  .sb-axis-line { stroke: #7A1E1E; stroke-width: 1.2; }
  .sb-axis-label { fill: #6E5544; font-size: 9.5px; }
  .sb-bar-pass { fill: #2E6B4E; }
  .sb-bar-fail { fill: #7A1E1E; }
  .sb-val-label { font-size: 10px; font-weight: 700; fill: #2B1B12; }
  .sb-planet-label { font-size: 12px; font-weight: 700; fill: #7A1E1E; }
  .sb-legend { display: flex; gap: 14px; justify-content: center; font-size: 9.5px; margin: 3px 0 6px; color: #4A3326; }
  .sb-dot { display: inline-block; width: 8px; height: 8px; border-radius: 2px; margin-right: 4px; }
  .sb-dot.pass { background: #2E6B4E; }
  .sb-dot.fail { background: #7A1E1E; }
  .sb-txt-pass { color: #2E6B4E; }
  .sb-txt-fail { color: #7A1E1E; }
  .sudarshana-svg { width: 100%; max-width: 420px; height: auto; display: block; margin: 8px auto; }
  .sud-ring-3 { fill: #FAF6EE; stroke: #7A1E1E; stroke-width: 1.8; }
  .sud-ring-2 { fill: #FDF8EE; stroke: #C48B28; stroke-width: 1.5; }
  .sud-ring-1 { fill: #FFFFFF; stroke: #7A1E1E; stroke-width: 1.5; }
  .sud-center-circle { fill: #FAF6EE; stroke: #D96B16; stroke-width: 1.8; }
  .sud-spoke { stroke: #8B4513; stroke-width: 1.1; }
  .sud-sign-num { fill: #7A1E1E; font-size: 10.5px; font-weight: 800; }
  .sud-planets { font-size: 11px; font-weight: 700; }
  .sud-house-num { fill: #7A1E1E; font-size: 11px; font-weight: 800; }
  .sud-om { fill: #D96B16; font-size: 26px; font-weight: 800; }
  .pdf-md-box { border: 1px solid #D8C39E; border-radius: 4px; overflow: hidden; break-inside: avoid; }
  .pdf-md-head { display: flex; justify-content: space-between; background: #FAF6EE; padding: 3px 6px; font-size: 9.5px; color: #7A1E1E; border-bottom: 1px solid #E3D4B9; }
  .pdf-mini-table { margin: 0; font-size: 9px; }
  .pdf-mini-table td { padding: 2px 5px; border-left: 0; border-right: 0; }
  .preset-banner { border: 1px solid #C48B28; border-left: 4px solid #7A1E1E; background: #FAF6EE; border-radius: 5px; padding: 6px 10px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
  .preset-banner strong { font-size: 12px; color: #7A1E1E; }
  .preset-banner span { font-size: 9.5px; color: #6E5544; }
  .dasha-strip { display: flex; flex-wrap: wrap; gap: 12px; border: 1px solid #C48B28; background: #FAF6EE; border-radius: 5px; padding: 6px 10px; font-size: 10.5px; margin-bottom: 8px; }
  .nichod-banner { border-bottom: 2px solid #7A1E1E; padding-bottom: 6px; margin-bottom: 8px; }
  .nichod-banner-title { font-size: 14.5px; font-weight: 800; color: #7A1E1E; }
  .nichod-banner-sub { font-size: 10px; color: #6E5544; margin-top: 2px; }
  .pillar-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-bottom: 8px; }
  .pillar-card { border: 1px solid #DFD0B4; border-radius: 6px; padding: 6px 8px; background: #FAF6EE; }
  .pillar-card small { display: block; font-size: 9px; color: #6E5544; }
  .pillar-card strong { font-size: 10.5px; color: #2B1B12; }
  .nichod-box { border: 1px solid #DFD0B4; border-radius: 7px; padding: 8px 11px; background: #FDFBF7; margin-bottom: 8px; break-inside: avoid; }
  .nichod-box.green { border-color: #B9D4C0; background: #F7FBF8; }
  .nichod-box.blue { border-color: #E3C79B; background: #FAF6EE; }
  .nichod-box-head { font-weight: 700; font-size: 11.5px; margin-bottom: 4px; color: #7A1E1E; }
  .nichod-box-head.green { color: #2E6B4E; }
  .nichod-box-head.blue { color: #B34D0D; }
  .nichod-box ul { margin: 0 0 0 15px; padding: 0; font-size: 10.5px; line-height: 1.45; color: #2B1B12; }
  .nichod-box li { margin-bottom: 3.5px; }
  .sub-heading { font-weight: 700; font-size: 11px; margin: 6px 0 4px; }
  .sub-heading.blue { color: #D96B16; }
  .sub-heading.maroon { color: #7A1E1E; }
  .highlight-card { border: 1px solid #DFD0B4; border-left: 3.5px solid #7A1E1E; border-radius: 5px; padding: 6px 9px; margin-bottom: 5px; background: #FAF6EE; break-inside: avoid; }
  .highlight-card.blue { border-color: #E3C79B; border-left-color: #D96B16; background: #FDF9F2; }
  .highlight-title { font-weight: 700; font-size: 10.5px; color: #7A1E1E; }
  .highlight-card.blue .highlight-title { color: #B34D0D; }
  .highlight-title span { font-weight: 400; color: #6E5544; font-size: 9.5px; }
  .highlight-sanskrit { font-size: 9.5px; color: #8F5B10; margin-top: 2px; font-style: italic; }
  .highlight-ctx { font-size: 9.5px; color: #7A1E1E; margin-top: 2px; }
  .highlight-body { font-size: 10px; margin-top: 2px; color: #2B1B12; }
  .house-card { border: 1px solid #DFD0B4; border-radius: 5px; padding: 6px 8px; background: #FDFBF7; break-inside: avoid; }
  .house-card-head { font-weight: 700; font-size: 10.2px; color: #7A1E1E; }
  .house-card-body { font-size: 9.8px; color: #2B1B12; margin-top: 2px; line-height: 1.42; }
  .note-box { border: 1px solid #C48B28; background: #FAF6EE; padding: 8px 10px; border-radius: 5px; white-space: pre-wrap; font-size: 10.5px; margin-bottom: 8px; break-inside: avoid; }
  .cta-box { margin-top: 10px; border: 1.5px solid #C48B28; border-radius: 8px; background: linear-gradient(135deg, #FAF6EE 0%, #FFFDF9 100%); padding: 10px 12px; break-inside: avoid; }
  .cta-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-bottom: 1px dashed #C48B28; padding-bottom: 6px; margin-bottom: 6px; }
  .cta-photo { width: 46px; height: 46px; border-radius: 8px; object-fit: cover; border: 1.5px solid #C48B28; }
  .cta-eyebrow { font-size: 8.8px; font-weight: 700; color: #D96B16; text-transform: uppercase; letter-spacing: 0.4px; }
  .cta-title { font-size: 12px; font-weight: 800; color: #7A1E1E; }
  .cta-addr { font-size: 9.5px; color: #6E5544; margin-top: 2px; }
  .cta-badge { background: #7A1E1E; color: #FAF6EE; border: 1px solid #C48B28; font-weight: 700; font-size: 10.5px; padding: 4px 10px; border-radius: 999px; white-space: nowrap; }
  .cta-text { margin: 0 0 6px; font-size: 10.2px; color: #2B1B12; line-height: 1.45; }
  .cta-pillars { display: flex; justify-content: space-between; gap: 8px; font-size: 9.5px; font-weight: 700; color: #7A1E1E; }
  .edited-faladesh-card { border: 1.5px solid #C48B28; border-left: 4px solid #7A1E1E; border-radius: 7px; background: #FFFDF8; padding: 9px 11px; margin-bottom: 8px; page-break-inside: avoid; break-inside: avoid; }
  .edited-faladesh-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 1px dashed #DFD0B4; padding-bottom: 5px; margin-bottom: 6px; }
  .edited-faladesh-title { font-weight: 800; font-size: 11.5px; color: #7A1E1E; }
  .edited-faladesh-badges { display: flex; align-items: center; gap: 6px; }
  .edited-faladesh-meta { font-size: 8.8px; color: #6E5544; }
  .edited-faladesh-badge { font-size: 8.8px; font-weight: 700; color: #2E6B4E; background: #EDF7F0; border: 1px solid #B9D4C0; border-radius: 999px; padding: 1px 7px; white-space: nowrap; }
  .edited-faladesh-body { font-size: 10.5px; line-height: 1.56; color: #2B1B12; white-space: pre-wrap; word-wrap: break-word; overflow-wrap: break-word; }
  .edited-faladesh-sec { margin-bottom: 6px; page-break-inside: avoid; break-inside: avoid; }
  .edited-faladesh-sec:last-child { margin-bottom: 0; }
  .edited-faladesh-sec-title { font-weight: 700; font-size: 10.5px; color: #8C4A1C; margin-bottom: 2px; }
  .cta-qr { width: 46px; height: 46px; border-radius: 6px; object-fit: contain; border: 1px solid #C48B28; background: #FFFFFF; padding: 2px; }
  .chart-box, .pdf-md-box, .nichod-box, .highlight-card, .house-card, .note-box, .cta-box, .pillar-card, .dasha-strip, .preset-banner { page-break-inside: avoid; break-inside: avoid; }
  .pdf-watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-32deg); font-size: 42px; font-weight: 800; color: rgba(122, 30, 30, 0.065); white-space: nowrap; pointer-events: none; user-select: none; z-index: 0; letter-spacing: 2px; max-width: 92%; overflow: hidden; text-overflow: ellipsis; }
  .pdf-page > *:not(.pdf-watermark) { position: relative; z-index: 1; }
  .pdf-footer { margin-top: 8px; padding-top: 4px; border-top: 1px solid #D8C39E; font-size: 9px; color: #6E5544; display: flex; justify-content: space-between; }
  @media print {
    body { margin: 0; padding: 0; }
    table { page-break-inside: auto; }
    tr, td, th { page-break-inside: avoid; break-inside: avoid; }
  }
</style>
</head>
<body>
${pagesHtml}
${extraCustomSectionsHtml}
</body>
</html>`;
  }

  const exported = {
    REPORT_PRESETS,
    PRESET_SECTION_DEFAULTS,
    DEFAULT_SECTION_ORDER,
    resolvePdfSettings,
    buildCustomPdfHtml
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  global.ReportTemplates = exported;
})(typeof window !== 'undefined' ? window : globalThis);
