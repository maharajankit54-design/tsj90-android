/**
 * Astro Ankit Jyotish — Workspaces 2, 4, 5 & Ctrl+K Quick Search
 * Attached to `window.WorkspacesViews` and `module.exports` (CommonJS).
 * CSP-safe: no inline event handlers; all events delegated via `bindWorkspacesEvents`.
 */
(function attachWorkspacesViews(global) {
  'use strict';

  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

  const PLANET_META = {
    Asc: { code: 'Asc', shortHi: 'ल', nameHi: 'लग्न', nameEn: 'Ascendant', color: '#7c2d12' },
    Su:  { code: 'Su',  shortHi: 'सू', nameHi: 'सूर्य',  nameEn: 'Sun',     color: '#c2410c' },
    Mo:  { code: 'Mo',  shortHi: 'चं', nameHi: 'चंद्र',  nameEn: 'Moon',    color: '#1d4ed8' },
    Ma:  { code: 'Ma',  shortHi: 'मं', nameHi: 'मंगल',  nameEn: 'Mars',    color: '#b91c1c' },
    Me:  { code: 'Me',  shortHi: 'बु', nameHi: 'बुध',   nameEn: 'Mercury', color: '#15803d' },
    Ju:  { code: 'Ju',  shortHi: 'गु', nameHi: 'गुरु',   nameEn: 'Jupiter', color: '#a16207' },
    Ve:  { code: 'Ve',  shortHi: 'शु', nameHi: 'शुक्र',  nameEn: 'Venus',   color: '#9d174d' },
    Sa:  { code: 'Sa',  shortHi: 'श',  nameHi: 'शनि',   nameEn: 'Saturn',  color: '#334155' },
    Ra:  { code: 'Ra',  shortHi: 'रा', nameHi: 'राहु',   nameEn: 'Rahu',    color: '#4b5563' },
    Ke:  { code: 'Ke',  shortHi: 'के', nameHi: 'केतु',   nameEn: 'Ketu',    color: '#6b7280' }
  };

  const RASHIS = [
    { num: 1,  code: 'Ari', hi: 'मेष',   lord: 'Ma' },
    { num: 2,  code: 'Tau', hi: 'वृषभ',  lord: 'Ve' },
    { num: 3,  code: 'Gem', hi: 'मिथुन', lord: 'Me' },
    { num: 4,  code: 'Can', hi: 'कर्क',  lord: 'Mo' },
    { num: 5,  code: 'Leo', hi: 'सिंह',  lord: 'Su' },
    { num: 6,  code: 'Vir', hi: 'कन्या', lord: 'Me' },
    { num: 7,  code: 'Lib', hi: 'तुला',  lord: 'Ve' },
    { num: 8,  code: 'Sco', hi: 'वृश्चिक', lord: 'Ma' },
    { num: 9,  code: 'Sag', hi: 'धनु',   lord: 'Ju' },
    { num: 10, code: 'Cap', hi: 'मकर',   lord: 'Sa' },
    { num: 11, code: 'Aqu', hi: 'कुंभ',  lord: 'Sa' },
    { num: 12, code: 'Pis', hi: 'मीन',   lord: 'Ju' }
  ];

  const SHODASHVARGA_LIST = [
    'D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12',
    'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'
  ];

  const VARGA_META = {
    D1:  { code: 'D1',  title: 'D1 लग्न',      domain: 'देह, स्वभाव, समग्र जीवन' },
    D2:  { code: 'D2',  title: 'D2 होरा',      domain: 'धन, संपत्ति, संचय' },
    D3:  { code: 'D3',  title: 'D3 द्रेष्काण',  domain: 'पराक्रम, भाई-बहन' },
    D4:  { code: 'D4',  title: 'D4 चतुर्थांश',  domain: 'भूमि, भवन, वाहन, भाग्य' },
    D7:  { code: 'D7',  title: 'D7 सप्तांश',    domain: 'संतान, वंश, रचनात्मकता' },
    D9:  { code: 'D9',  title: 'D9 नवांश',     domain: 'विवाह, जीवनसाथी, धर्म-बल' },
    D10: { code: 'D10', title: 'D10 दशांश',    domain: 'कर्म, करियर, पद-प्रतिष्ठा' },
    D12: { code: 'D12', title: 'D12 द्वादशांश', domain: 'माता-पिता, पितृ-सुख' },
    D16: { code: 'D16', title: 'D16 षोडशांश',  domain: 'वाहन, सुख-सुविधा' },
    D20: { code: 'D20', title: 'D20 विंशांश',   domain: 'आध्यात्म, साधना, उपासना' },
    D24: { code: 'D24', title: 'D24 चतुर्विंशांश', domain: 'विद्या, उच्च शिक्षा' },
    D27: { code: 'D27', title: 'D27 सप्तविंशांश', domain: 'बल, स्वास्थ्य, सहनशक्ति' },
    D30: { code: 'D30', title: 'D30 त्रिशांश',  domain: 'अरिष्ट, संकट, रोग' },
    D40: { code: 'D40', title: 'D40 खवेदांश',  domain: 'मातृ-कुल, शुभ-अशुभ' },
    D45: { code: 'D45', title: 'D45 अक्षवेदांश', domain: 'चरित्र, आचार, कुल' },
    D60: { code: 'D60', title: 'D60 षष्ट्यांश', domain: 'सूक्ष्म कर्म, पूर्वजन्म' }
  };

  const VARGA_PRESETS = {
    main4: {
      id: 'main4',
      label: 'मुख्य वर्ग: D1, D9, D10, D7',
      vargas: ['D1', 'D9', 'D10', 'D7'],
      layout: '2x2'
    },
    shodash8: {
      id: 'shodash8',
      label: 'संपूर्ण षोडशवर्ग: D1, D2, D3, D7, D9, D10, D12, D60',
      vargas: ['D1', 'D2', 'D3', 'D7', 'D9', 'D10', 'D12', 'D60'],
      layout: '4x2'
    },
    custom: {
      id: 'custom',
      label: 'कस्टम चयन (D1..D60)',
      vargas: ['D1', 'D9', 'D10', 'D7'],
      layout: null
    }
  };

  const HOUSE_DOMAINS = {
    1:  { hi: 'प्रथम भाव (तनु)',     domain: 'व्यक्तित्व, स्वास्थ्य, देह, आत्मबल, प्रारंभ' },
    2:  { hi: 'द्वितीय भाव (धन)',    domain: 'धन, कुटुंब, वाणी, प्रारंभिक शिक्षा, भोजन' },
    3:  { hi: 'तृतीय भाव (सहज)',    domain: 'पराक्रम, छोटे भाई-बहन, यात्रा, संवाद, कौशल' },
    4:  { hi: 'चतुर्थ भाव (सुख)',    domain: 'माता, घर, भूमि, वाहन, मानसिक शांति' },
    5:  { hi: 'पंचम भाव (सुत)',     domain: 'संतान, बुद्धि, विद्या, प्रेम, पूर्वपुण्य' },
    6:  { hi: 'षष्ठ भाव (रिपु)',     domain: 'रोग, ऋण, शत्रु, नौकरी, सेवा, प्रतियोगिता' },
    7:  { hi: 'सप्तम भाव (जाया)',    domain: 'विवाह, जीवनसाथी, व्यापार, साझेदारी' },
    8:  { hi: 'अष्टम भाव (आयु)',     domain: 'आयु, गूढ़ विद्या, शोध, पैतृक धन, आकस्मिक घटना' },
    9:  { hi: 'नवम भाव (धर्म)',     domain: 'भाग्य, धर्म, पिता, गुरु, उच्च शिक्षा, तीर्थ' },
    10: { hi: 'दशम भाव (कर्म)',     domain: 'करियर, राज्य, पद-प्रतिष्ठा, कर्म, पिता-व्यवसाय' },
    11: { hi: 'एकादश भाव (लाभ)',    domain: 'आय, लाभ, बड़े भाई-बहन, मित्र, इच्छापूर्ति' },
    12: { hi: 'द्वादश भाव (व्यय)',   domain: 'व्यय, विदेश यात्रा, मोक्ष, शयन, एकांत' }
  };

  const BHAVA_SIDDHI_CHIPS = [
    'विवाह कब?',
    'संतान कब?',
    'नौकरी कब?',
    'व्यापार कब?',
    'घर/संपत्ति कब?'
  ];

  // Naisargika Maitri matrix (1 = Mitra, 0 = Sama, -1 = Shatru)
  const NATURAL_FRIENDS = {
    Su: { Mo: 1, Ma: 1, Ju: 1, Me: 0, Ve: -1, Sa: -1 },
    Mo: { Su: 1, Me: 1, Ma: 0, Ju: 0, Ve: 0, Sa: 0 },
    Ma: { Su: 1, Mo: 1, Ju: 1, Ve: 0, Sa: 0, Me: -1 },
    Me: { Su: 1, Ve: 1, Ma: 0, Ju: 0, Sa: 0, Mo: -1 },
    Ju: { Su: 1, Mo: 1, Ma: 1, Sa: 0, Me: -1, Ve: -1 },
    Ve: { Me: 1, Sa: 1, Ma: 0, Ju: 0, Su: -1, Mo: -1 },
    Sa: { Me: 1, Ve: 1, Ju: 0, Su: -1, Mo: -1, Ma: -1 }
  };

  const EXALT_SIGNS = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8 };
  const DEBIL_SIGNS = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2 };
  const OWN_SIGNS = {
    Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8]
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shortDeg(dms) {
    if (!dms) return '';
    return String(dms).slice(0, 5).replace('°', ':');
  }

  function norm360(deg) {
    const x = Number(deg) % 360;
    return x < 0 ? x + 360 : x;
  }

  function fmtDateShort(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return String(isoStr).slice(0, 10);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(d.getUTCDate()).padStart(2, '0')} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  }

  function rashiInfo(signNum) {
    const idx = ((Number(signNum) || 1) - 1 + 12) % 12;
    return RASHIS[idx];
  }

  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('wv-styles')) return;
    const style = document.createElement('style');
    style.id = 'wv-styles';
    style.textContent = `
      .wv-root {
        font-family: 'Noto Sans Devanagari', 'Segoe UI', system-ui, sans-serif;
        color: #2c1e16;
        background: #faf6f0;
        box-sizing: border-box;
      }
      .wv-root *, .wv-root *::before, .wv-root *::after { box-sizing: border-box; }

      .pl9-svg-fit {
        flex: 1 1 auto;
        min-height: 0;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .pl9-svg-fit svg {
        max-height: 100%;
        max-width: 100%;
        width: auto !important;
        height: auto !important;
        display: block;
      }

      /* Workspace 2: Varga Grid */
      .wv-varga-ws {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
        overflow: hidden;
        padding: 8px 10px;
        gap: 6px;
        background: #faf6f0;
      }
      .wv-varga-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 12px;
        background: #ffffff;
        border: 1px solid #e7d8c5;
        border-radius: 8px;
        flex-shrink: 0;
      }
      .wv-varga-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .wv-seg-group {
        display: inline-flex;
        border: 1px solid #d6c3aa;
        border-radius: 6px;
        overflow: hidden;
        background: #faf6f0;
      }
      .wv-seg-btn {
        border: 0;
        background: transparent;
        padding: 4px 10px;
        font-size: 12px;
        font-weight: 700;
        color: #5c1a1b;
        cursor: pointer;
      }
      .wv-seg-btn.active {
        background: #5c1a1b;
        color: #faf6f0;
      }
      .wv-select, .wv-input, .wv-textarea {
        border: 1px solid #d6c3aa;
        border-radius: 6px;
        padding: 5px 9px;
        font-size: 12.5px;
        background: #fff;
        color: #2c1e16;
        font-family: inherit;
      }
      .wv-btn {
        border: 1px solid #d6c3aa;
        background: #fff;
        color: #5c1a1b;
        border-radius: 6px;
        padding: 5px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .wv-btn:hover { background: #fdf3e7; }
      .wv-btn-primary {
        background: #5c1a1b;
        color: #faf6f0;
        border-color: #5c1a1b;
      }
      .wv-btn-primary:hover { background: #742223; }
      .wv-btn-gold {
        background: #b8860b;
        color: #fff;
        border-color: #9a6f08;
      }
      .wv-btn-gold:hover { background: #9a6f08; }
      .wv-btn-pin.pinned {
        background: #fef3c7;
        border-color: #b8860b;
        color: #78350f;
      }
      .wv-custom-vargas {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        padding: 6px 10px;
        background: #fffaf2;
        border: 1px solid #e7d8c5;
        border-radius: 8px;
        flex-shrink: 0;
      }
      .wv-check-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11.5px;
        font-weight: 600;
        padding: 2px 7px;
        border-radius: 999px;
        border: 1px solid #e7d8c5;
        background: #fff;
        cursor: pointer;
      }
      .wv-varga-grid {
        flex: 1 1 auto;
        min-height: 0;
        display: grid;
        gap: 8px;
        overflow: hidden;
      }
      .wv-varga-grid.layout-2x2 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-template-rows: repeat(2, minmax(0, 1fr));
      }
      .wv-varga-grid.layout-3x2 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        grid-template-rows: repeat(2, minmax(0, 1fr));
      }
      .wv-varga-grid.layout-4x2 {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        grid-template-rows: repeat(2, minmax(0, 1fr));
      }
      .wv-varga-card {
        background: #ffffff;
        border: 1px solid #e2cdb5;
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        min-height: 0;
        overflow: hidden;
        box-shadow: 0 1px 3px rgba(92, 26, 27, 0.06);
      }
      .wv-varga-card-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 4px 9px;
        background: linear-gradient(90deg, #5c1a1b, #7a2426);
        color: #faf6f0;
        font-size: 12px;
        font-weight: 700;
        flex-shrink: 0;
      }
      .wv-varga-lagna {
        font-size: 11px;
        color: #fde68a;
        font-weight: 600;
      }
      .wv-varga-svg-wrap {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 4px;
        background: #faf6f0;
        overflow: hidden;
      }

      /* Workspace 4: Shastra & Yoga Split */
      .wv-shastra-ws {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
        overflow: hidden;
        padding: 8px 10px;
        background: #faf6f0;
      }
      .wv-shastra-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 1fr 1.15fr;
        gap: 10px;
        overflow: hidden;
      }
      .wv-col {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-height: 0;
        overflow-y: auto;
        padding-right: 4px;
      }
      .wv-card {
        background: #ffffff;
        border: 1px solid #e2cdb5;
        border-radius: 8px;
        padding: 10px 12px;
        box-shadow: 0 1px 3px rgba(92, 26, 27, 0.05);
      }
      .wv-card-title {
        font-size: 13.5px;
        font-weight: 800;
        color: #5c1a1b;
        margin: 0 0 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        border-bottom: 1px solid #f1e6d8;
        padding-bottom: 5px;
      }
      .wv-badge-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
        margin-bottom: 8px;
      }
      .wv-status-box {
        border: 1px solid #e7d8c5;
        border-radius: 6px;
        padding: 6px 8px;
        background: #fffaf3;
        font-size: 12px;
      }
      .wv-status-box.danger { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
      .wv-status-box.warn { background: #fffbeb; border-color: #fde68a; color: #92400e; }
      .wv-status-box.ok { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
      .wv-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 7px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        background: #f5ebe0;
        color: #5c1a1b;
        border: 1px solid #e2cdb5;
      }
      .wv-chip-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 8px;
      }
      .wv-chip-btn {
        border: 1px solid #b8860b;
        background: #fffbeb;
        color: #78350f;
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
      }
      .wv-chip-btn.active, .wv-chip-btn:hover {
        background: #5c1a1b;
        color: #faf6f0;
        border-color: #5c1a1b;
      }
      .wv-sutra-filter-bar {
        display: grid;
        grid-template-columns: 1.5fr 0.8fr 0.8fr 0.9fr;
        gap: 6px;
        margin-bottom: 8px;
        position: sticky;
        top: 0;
        background: #ffffff;
        padding: 4px 0;
        z-index: 2;
      }
      .wv-sutra-card {
        border: 1px solid #e7d8c5;
        border-radius: 7px;
        padding: 8px 10px;
        margin-bottom: 7px;
        background: #fffdf9;
      }
      .wv-sutra-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
      }
      .wv-sutra-title {
        font-size: 12.5px;
        font-weight: 700;
        color: #2c1e16;
        line-height: 1.4;
      }
      .wv-sutra-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 4px;
      }
      .wv-sutra-body {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed #e2cdb5;
        font-size: 12px;
        line-height: 1.55;
      }
      .wv-shloka-box {
        background: #faf4e6;
        border-left: 3px solid #b8860b;
        padding: 6px 9px;
        border-radius: 4px;
        font-style: italic;
        color: #5c1a1b;
        margin-bottom: 6px;
      }
      .wv-exception-box {
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #991b1b;
        padding: 6px 9px;
        border-radius: 6px;
        margin-top: 6px;
        font-size: 11.5px;
      }

      /* Workspace 5: PDF Studio */
      .wv-studio-ws {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
        overflow: hidden;
        padding: 8px 10px;
        background: #faf6f0;
      }
      .wv-studio-grid {
        flex: 1;
        min-height: 0;
        display: grid;
        grid-template-columns: 380px 1fr;
        gap: 12px;
        overflow: hidden;
      }
      .wv-pin-item {
        border: 1px solid #e2cdb5;
        border-radius: 7px;
        padding: 8px;
        background: #fffaf3;
        margin-bottom: 8px;
      }
      .wv-pin-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 5px;
      }
      .wv-pdf-sheet {
        background: #faf6f0;
        border: 2px solid #b8860b;
        border-radius: 6px;
        padding: 18px 20px;
        color: #2c1e16;
        box-shadow: 0 4px 14px rgba(92, 26, 27, 0.12);
        max-width: 820px;
        margin: 0 auto;
      }
      .wv-pdf-header {
        border-bottom: 2px solid #5c1a1b;
        padding-bottom: 10px;
        margin-bottom: 12px;
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 12px;
      }
      .wv-pdf-brand {
        font-size: 18px;
        font-weight: 800;
        color: #5c1a1b;
      }
      .wv-pdf-sub {
        font-size: 12px;
        color: #b8860b;
        font-weight: 700;
      }
      .wv-pdf-charts {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin: 10px 0 14px;
      }
      .wv-pdf-chart-box {
        border: 1px solid #d6b88d;
        border-radius: 6px;
        background: #fff;
        padding: 6px;
      }
      .wv-pdf-chart-title {
        text-align: center;
        font-size: 11.5px;
        font-weight: 700;
        color: #5c1a1b;
        margin-bottom: 4px;
      }
      .wv-pdf-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11.5px;
        margin-bottom: 14px;
        background: #fff;
      }
      .wv-pdf-table th {
        background: #5c1a1b;
        color: #faf6f0;
        padding: 5px 7px;
        text-align: left;
      }
      .wv-pdf-table td {
        border-bottom: 1px solid #e7d8c5;
        padding: 4px 7px;
      }

      /* Ctrl+K Quick Search */
      .wv-qs-root {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 62vh;
        overflow-y: auto;
        padding: 4px;
      }
      .wv-qs-section-title {
        font-size: 11px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: #b8860b;
        margin: 4px 0 2px;
      }
      .wv-qs-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 7px 10px;
        border: 1px solid #e7d8c5;
        border-radius: 7px;
        background: #fffdf9;
      }
      .wv-qs-item:hover { background: #fdf3e7; border-color: #b8860b; }
    `;
    document.head.appendChild(style);
  }

  function renderNorthIndianSvgFallback(houseData, showDegrees = true) {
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
      signSvg += `<text x="${sx}" y="${sy}" fill="#5c1a1b" font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(h.signNum)}</text>`;
      const items = h.items || [];
      if (!items.length) continue;

      const [cx, cy] = planetCenters[h.house] || [230, 180];
      const isTopBotTri = [2, 6, 8, 12].includes(h.house);
      const isSideTri = [3, 5, 9, 11].includes(h.house);

      if ((isTopBotTri && items.length >= 2) || (!isSideTri && items.length >= 4)) {
        const cols = 2;
        const rows = Math.ceil(items.length / cols);
        const colGap = showDegrees ? 62 : 42;
        const rowGap = rows > 2 ? 15 : 18;
        const startY = cy - ((rows - 1) * rowGap) / 2;
        items.forEach((it, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const rowItems = Math.min(cols, items.length - r * cols);
          const x = rowItems === 1 ? cx : cx + (c === 0 ? -colGap / 2 : colGap / 2);
          const y = startY + r * rowGap;
          const color = PLANET_META[it.code]?.color || '#2c1e16';
          const flags = `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}`;
          const flagText = flags ? `<tspan font-size="9.5">(${flags})</tspan>` : '';
          const degText = showDegrees && it.deg ? ` <tspan font-size="9.5" fill="#57534e">${esc(it.deg)}</tspan>` : '';
          planetSvg += `<text x="${x}" y="${y}" fill="${color}" font-size="12.5" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${flagText}${degText}</text>`;
        });
      } else {
        const lineH = items.length >= 4 ? 15 : (isSideTri ? 17 : 19);
        const startY = cy - ((items.length - 1) * lineH) / 2;
        items.forEach((it, idx) => {
          const y = startY + idx * lineH;
          const color = PLANET_META[it.code]?.color || '#2c1e16';
          const flags = `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}`;
          const flagText = flags ? `<tspan font-size="9.5">(${flags})</tspan>` : '';
          const degText = showDegrees && it.deg ? ` <tspan font-size="9.5" fill="#57534e">${esc(it.deg)}</tspan>` : '';
          planetSvg += `<text x="${cx}" y="${y}" fill="${color}" font-size="12.5" font-weight="700" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${flagText}${degText}</text>`;
        });
      }
    }

    return `
      <svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="North Indian Chart">
        <rect x="3" y="3" width="454" height="354" rx="3" fill="#faf6f0" stroke="#5c1a1b" stroke-width="2"/>
        <rect x="7" y="7" width="446" height="346" fill="none" stroke="#b8860b" stroke-width="1"/>
        <line x1="7" y1="7" x2="453" y2="353" stroke="#b8860b" stroke-width="1.2"/>
        <line x1="453" y1="7" x2="7" y2="353" stroke="#b8860b" stroke-width="1.2"/>
        <polygon points="230,7 453,180 230,353 7,180" fill="none" stroke="#b8860b" stroke-width="1.3"/>
        ${signSvg}
        ${planetSvg}
      </svg>
    `;
  }

  function buildD1HousesFallback(chart) {
    const ascSign = chart?.lagna?.signNum || 1;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    houses[0].items.push({
      code: 'Asc',
      label: PLANET_META.Asc.shortHi,
      deg: shortDeg(chart?.lagna?.dms),
      retro: false,
      combust: false
    });
    for (const code of PLANET_CODES_9) {
      const p = chart?.planets?.[code];
      if (!p) continue;
      const hIdx = (p.signNum - ascSign + 12) % 12;
      houses[hIdx].items.push({
        code,
        label: p.shortHi || PLANET_META[code].shortHi,
        deg: shortDeg(p.dms),
        retro: !!p.retrograde,
        combust: !!p.combust
      });
    }
    return houses;
  }

  function buildVargaHousesFallback(chart, vargaCode) {
    if (vargaCode === 'D1') return buildD1HousesFallback(chart);
    const v = chart?.vargas?.[vargaCode];
    if (!v) return buildD1HousesFallback(chart);
    const lagnaSign = v.lagnaSignNum || 1;
    const houses = [];
    for (let h = 1; h <= 12; h++) {
      houses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
    }
    houses[0].items.push({
      code: 'Asc',
      label: PLANET_META.Asc.shortHi,
      deg: '',
      retro: false,
      combust: false
    });
    for (const code of PLANET_CODES_9) {
      const vp = v.planets?.[code];
      const p = chart?.planets?.[code];
      if (!vp) continue;
      const hIdx = (vp.signNum - lagnaSign + 12) % 12;
      houses[hIdx].items.push({
        code,
        label: p?.shortHi || PLANET_META[code].shortHi,
        deg: '',
        retro: !!p?.retrograde,
        combust: !!p?.combust
      });
    }
    return houses;
  }

  function getChartSvg(chart, vargaCode, helpers, showDegrees) {
    const svgFn = typeof helpers?.renderNorthIndianSvg === 'function'
      ? helpers.renderNorthIndianSvg
      : renderNorthIndianSvgFallback;
    if (vargaCode === 'D1') {
      const h = typeof helpers?.buildD1HouseData === 'function'
        ? helpers.buildD1HouseData(chart)
        : buildD1HousesFallback(chart);
      return svgFn(h, showDegrees !== false);
    }
    const h = typeof helpers?.buildVargaHouseData === 'function'
      ? helpers.buildVargaHouseData(chart, vargaCode)
      : buildVargaHousesFallback(chart, vargaCode);
    return svgFn(h, false);
  }

  // =========================================================================
  // WORKSPACE 2: VARGA & CHARTS GRID
  // =========================================================================

  function renderVargaGridWorkspace(rec, chart, uiState = {}, helpers = {}) {
    injectStyles();
    if (!chart || !chart.lagna) {
      return '<div class="wv-root" style="padding:20px;color:#5c1a1b;">कृपया पहले कोई कुंडली चुनें।</div>';
    }

    const layout = ['2x2', '3x2', '4x2'].includes(uiState.vargaLayout) ? uiState.vargaLayout : '2x2';
    const maxSlots = layout === '4x2' ? 8 : (layout === '3x2' ? 6 : 4);
    const preset = uiState.vargaPreset || 'main4';

    let selectedVargas;
    if (preset === 'custom' && Array.isArray(uiState.customVargas) && uiState.customVargas.length) {
      selectedVargas = uiState.customVargas.filter((v) => SHODASHVARGA_LIST.includes(v));
    } else if (VARGA_PRESETS[preset]) {
      selectedVargas = VARGA_PRESETS[preset].vargas.slice();
    } else {
      selectedVargas = VARGA_PRESETS.main4.vargas.slice();
    }

    if (!selectedVargas.length) selectedVargas = ['D1', 'D9', 'D10', 'D7'];
    const visibleVargas = selectedVargas.slice(0, maxSlots);

    const clientName = rec?.display_name || rec?.name || chart?.meta?.name || 'जातक';

    const layoutButtons = [
      { id: '2x2', label: '2×2 (4)' },
      { id: '3x2', label: '3×2 (6)' },
      { id: '4x2', label: '4×2 (8)' }
    ].map((b) => `<button type="button" class="wv-seg-btn ${layout === b.id ? 'active' : ''}" data-wv-varga-layout="${b.id}">${b.label}</button>`).join('');

    const presetOptions = Object.values(VARGA_PRESETS).map((p) =>
      `<option value="${p.id}" ${preset === p.id ? 'selected' : ''}>${esc(p.label)}</option>`
    ).join('');

    const customCheckboxes = preset === 'custom' ? `
      <div class="wv-custom-vargas">
        ${SHODASHVARGA_LIST.map((vc) => {
          const checked = selectedVargas.includes(vc);
          const meta = VARGA_META[vc] || { title: vc };
          return `<label class="wv-check-chip"><input type="checkbox" data-wv-varga-check="${vc}" ${checked ? 'checked' : ''}><span>${esc(meta.title)}</span></label>`;
        }).join('')}
      </div>
    ` : '';

    const cardsHtml = visibleVargas.map((vc) => {
      const meta = VARGA_META[vc] || { title: vc, domain: '' };
      const vObj = vc === 'D1' ? null : chart?.vargas?.[vc];
      const lagnaNum = vc === 'D1' ? chart.lagna.signNum : (vObj?.lagnaSignNum || chart.lagna.signNum);
      const lagnaHi = vc === 'D1' ? (chart.lagna.signHi || rashiInfo(lagnaNum).hi) : (vObj?.lagnaSignHi || rashiInfo(lagnaNum).hi);
      const svg = getChartSvg(chart, vc, helpers, vc === 'D1');
      return `
        <article class="wv-varga-card" data-wv-varga-card="${esc(vc)}">
          <header class="wv-varga-card-head">
            <span title="${esc(meta.domain)}">${esc(meta.title)}</span>
            <span class="wv-varga-lagna">लग्न: ${esc(lagnaHi)} (${lagnaNum})</span>
          </header>
          <div class="wv-varga-svg-wrap pl9-svg-fit">${svg}</div>
        </article>
      `;
    }).join('');

    return `
      <div class="wv-root wv-varga-ws" data-wv-workspace="varga-grid">
        <div class="wv-varga-bar">
          <div style="display:flex;align-items:center;gap:10px;">
            <strong style="font-size:14px;color:#5c1a1b;">☸ षोडशवर्ग तुलना ग्रिड</strong>
            <span class="wv-pill">${esc(clientName)}</span>
          </div>
          <div class="wv-varga-controls">
            <span style="font-size:12px;font-weight:700;color:#5c1a1b;">लेआउट:</span>
            <div class="wv-seg-group" role="group" aria-label="Grid Layout">${layoutButtons}</div>
            <span style="font-size:12px;font-weight:700;color:#5c1a1b;">प्रीसेट:</span>
            <select class="wv-select" data-wv-varga-preset aria-label="Varga Preset">${presetOptions}</select>
          </div>
        </div>
        ${customCheckboxes}
        <div class="wv-varga-grid layout-${layout}">
          ${cardsHtml}
        </div>
      </div>
    `;
  }

  // =========================================================================
  // DOSHA, YOGA & PANCHADHA MAITRI ANALYZERS
  // =========================================================================

  function computePanchadhaMaitriSummary(chart) {
    const planets = chart?.planets || {};
    const rows = [];
    for (const c of PLANET_CODES_7) {
      const p = planets[c];
      if (!p || !p.signNum) continue;
      const disp = rashiInfo(p.signNum).lord;
      if (disp === c) {
        rows.push({ code: c, nameHi: PLANET_META[c].nameHi, dispHi: PLANET_META[disp].nameHi, relation: 'स्वराशि', score: 2 });
        continue;
      }
      const dp = planets[disp];
      const nat = NATURAL_FRIENDS[c]?.[disp] ?? 0;
      let temp = -1;
      if (dp && dp.signNum) {
        const diff = ((dp.signNum - p.signNum + 12) % 12) + 1;
        if ([2, 3, 4, 10, 11, 12].includes(diff)) temp = 1;
      }
      const total = nat + temp;
      let relation = 'सम';
      if (total >= 2) relation = 'अधिमित्र';
      else if (total === 1) relation = 'मित्र';
      else if (total === -1) relation = 'शत्रु';
      else if (total <= -2) relation = 'अधिशत्रु';
      rows.push({ code: c, nameHi: PLANET_META[c].nameHi, dispHi: PLANET_META[disp].nameHi, relation, score: total });
    }
    return rows;
  }

  function detectDoshasAndYogas(chart, uiState = {}) {
    const ascSign = chart?.lagna?.signNum || 1;
    const planets = chart?.planets || {};
    const ma = planets.Ma;
    const mo = planets.Mo;
    const ju = planets.Ju;

    const maHouse = ma?.houseNumber || (ma?.signNum ? ((ma.signNum - ascSign + 12) % 12) + 1 : null);
    const maFromMoon = (ma?.signNum && mo?.signNum) ? ((ma.signNum - mo.signNum + 12) % 12) + 1 : null;
    const manglikHouses = [1, 2, 4, 7, 8, 12];
    const isManglik = !!(chart?.manglik?.isManglik ?? (manglikHouses.includes(maHouse) || manglikHouses.includes(maFromMoon)));

    const cancellations = Array.isArray(chart?.manglik?.cancellations) ? [...chart.manglik.cancellations] : [];
    if (isManglik && !cancellations.length && ma) {
      if (OWN_SIGNS.Ma.includes(ma.signNum) || ma.signNum === EXALT_SIGNS.Ma) {
        cancellations.push('मंगल स्वराशि या उच्च राशि में होने से दोष-भंग');
      }
      if (ju && ma.signNum && ju.signNum === ma.signNum) {
        cancellations.push('गुरु-मंगल युति से मंगल दोष परिहार');
      }
    }

    let manglikStatus = 'अमांगलिक (दोष नहीं)';
    let manglikTone = 'ok';
    if (isManglik) {
      manglikStatus = cancellations.length
        ? `मांगलिक (दोष-भंग: ${cancellations[0]})`
        : `मांगलिक सक्रिय (लग्न से ${maHouse || '?'} व चंद्र से ${maFromMoon || '?'} भाव)`;
      manglikTone = cancellations.length ? 'warn' : 'danger';
    }

    // Kaal Sarp
    let kaalSarpActive = !!chart?.kaalSarp?.present;
    if (chart?.kaalSarp == null && planets.Ra && planets.Ke) {
      const raLon = norm360(planets.Ra.longitudeDeg ?? ((planets.Ra.signNum - 1) * 30 + 15));
      const keLon = norm360(planets.Ke.longitudeDeg ?? ((planets.Ke.signNum - 1) * 30 + 15));
      const spanRaKe = norm360(keLon - raLon);
      const lons = PLANET_CODES_7.map((c) => planets[c] ? norm360(planets[c].longitudeDeg ?? ((planets[c].signNum - 1) * 30 + 15)) : null).filter((v) => v != null);
      if (lons.length === 7) {
        const in1 = lons.every((l) => norm360(l - raLon) <= spanRaKe);
        const in2 = lons.every((l) => norm360(l - raLon) >= spanRaKe);
        kaalSarpActive = in1 || in2;
      }
    }

    // Sade Sati
    const gocharSade = uiState?.gochar?.sadeSati || chart?.sadeSati;
    let sadeSatiStatus = 'साढ़ेसाती नहीं';
    let sadeSatiTone = 'ok';
    if (gocharSade && typeof gocharSade.active === 'boolean') {
      sadeSatiStatus = gocharSade.active ? (gocharSade.labelHi || 'साढ़ेसाती सक्रिय') : 'साढ़ेसाती नहीं';
      sadeSatiTone = gocharSade.active ? 'warn' : 'ok';
    } else if (gocharSade && typeof gocharSade.sadeSatiActive === 'boolean') {
      sadeSatiStatus = gocharSade.sadeSatiActive ? (gocharSade.sadeSatiHi || 'साढ़ेसाती / ढैय्या सक्रिय') : 'साढ़ेसाती नहीं';
      sadeSatiTone = gocharSade.sadeSatiActive ? 'warn' : 'ok';
    }

    const activeYogas = Array.isArray(chart?.yogas)
      ? chart.yogas.filter((y) => y && (y.present !== false))
      : [];

    const maitriRows = computePanchadhaMaitriSummary(chart);

    return {
      manglikStatus,
      manglikTone,
      cancellations,
      kaalSarpActive,
      kaalSarpStatus: kaalSarpActive ? 'कालसर्प योग सक्रिय' : 'कालसर्प दोष नहीं',
      kaalSarpTone: kaalSarpActive ? 'danger' : 'ok',
      sadeSatiStatus,
      sadeSatiTone,
      activeYogas,
      maitriRows
    };
  }

  // =========================================================================
  // WORKSPACE 4: SHASTRA & YOGA ENGINE
  // =========================================================================

  function filterSutras(sutras, uiState = {}) {
    const q = String(uiState.sutraQuery || '').trim().toLowerCase();
    const planet = String(uiState.sutraPlanet || '').trim();
    const house = String(uiState.sutraHouse || '').trim();
    const book = String(uiState.sutraBook || '').trim();

    return (sutras || []).filter((s) => {
      if (!s) return false;
      if (book && s.source_book !== book) return false;
      if (planet) {
        const reqP = Array.isArray(s.required_planets) ? s.required_planets : [];
        if (!reqP.includes(planet)) return false;
      }
      if (house) {
        const hNum = Number(house.replace(/^H/i, ''));
        const reqH = Array.isArray(s.required_houses) ? s.required_houses.map(Number) : [];
        if (!reqH.includes(hNum)) return false;
      }
      if (q) {
        const hay = [
          s.sutra_id, s.simple_hi, s.detailed_meaning_hi, s.original_sutra,
          s.adhyay_shloka, s.source_book, s.category, s.subtopic
        ].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function isRulePinned(studioState, id) {
    const list = studioState?.pinnedRules || [];
    return list.some((r) => String(r.id) === String(id));
  }

  function renderShastraYogaWorkspace(rec, chart, uiState = {}, helpers = {}) {
    injectStyles();
    const studioState = uiState.studioState || helpers.studioState || { pinnedRules: [] };
    const doshaInfo = detectDoshasAndYogas(chart || {}, uiState);

    // Bhava Siddhi 36-month scanner
    const activeChip = uiState.bhavaQuestion || '';
    const siddhiResults = Array.isArray(uiState.bhavaSiddhiResults)
      ? uiState.bhavaSiddhiResults
      : (Array.isArray(chart?.bhavaSiddhi?.windows) ? chart.bhavaSiddhi.windows : []);

    const siddhiCardsHtml = siddhiResults.length
      ? siddhiResults.map((w, idx) => {
          const pinId = `bhava_${w.startIso || idx}_${w.peakIso || idx}`;
          const pinned = isRulePinned(studioState, pinId);
          return `
            <div class="wv-sutra-card" style="margin-top:6px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                  <strong style="font-size:12.5px;color:#5c1a1b;">${esc(w.startIso)} → ${esc(w.endIso)}</strong>
                  <span class="wv-pill" style="margin-left:4px;">चरम: ${esc(w.peakIso || '—')}</span>
                  <span class="wv-pill">${esc(w.gradeHi || 'शुभ')} (${esc(w.maxScore)}/100)</span>
                </div>
                <button type="button" class="wv-btn wv-btn-pin ${pinned ? 'pinned' : ''}" data-wv-pin-bhava="${idx}">
                  ${pinned ? '📌 Pinned' : '📌 Pin'}
                </button>
              </div>
              <div style="font-size:11.5px;color:#44403c;margin-top:4px;">
                दशा: <strong>${esc(w.dashaHi || '—')}</strong> · सक्रिय नियम: ${esc((w.activeRulesHi || []).join(', ') || 'गोचर-दशा योग')}
              </div>
            </div>
          `;
        }).join('')
      : `<div style="font-size:12px;color:#78716c;padding:6px 0;">ऊपर दिए प्रश्न चिप चुनें या कस्टम प्रश्न लिखकर 36 माह की भाव सिद्धि अवधि स्कैन करें।</div>`;

    const yogasHtml = doshaInfo.activeYogas.length
      ? doshaInfo.activeYogas.slice(0, 12).map((y, idx) => {
          const name = y.nameHi || y.nameEn || y.name || `योग ${idx + 1}`;
          const desc = y.descriptionHi || y.meaningHi || y.description || '';
          const pinId = `yoga_${y.id || idx}_${name}`;
          const pinned = isRulePinned(studioState, pinId);
          return `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 0;border-bottom:1px dashed #f1e6d8;font-size:12px;">
              <div><strong style="color:#5c1a1b;">✦ ${esc(name)}</strong> ${desc ? `<span style="color:#57534e;">— ${esc(desc)}</span>` : ''}</div>
              <button type="button" class="wv-btn wv-btn-pin ${pinned ? 'pinned' : ''}" data-wv-pin-yoga="${idx}">${pinned ? '📌' : '📌 Pin'}</button>
            </div>
          `;
        }).join('')
      : '<div style="font-size:12px;color:#78716c;">प्रमुख राजयोग/धनयोग डेटा उपलब्ध नहीं।</div>';

    const maitriHtml = doshaInfo.maitriRows.length
      ? `<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">
          ${doshaInfo.maitriRows.map((m) => `<span class="wv-pill">${esc(m.nameHi)}→${esc(m.dispHi)}: <strong>${esc(m.relation)}</strong></span>`).join('')}
         </div>`
      : '';

    // Sutras Explorer (Right Column)
    const allSutras = uiState.sutras || helpers.sutras || (typeof global !== 'undefined' && global.__UNIFIED_SUTRAS__) || [];
    const filteredSutras = filterSutras(allSutras, uiState);
    const limit = Number(uiState.sutraLimit) || 60;
    const shownSutras = filteredSutras.slice(0, limit);
    const expandedIds = uiState.expandedSutraIds || {};

    const books = ['BPHS', 'Phaladeepika', 'Premium Class', 'Guruji Rules', 'Guruji Lessons', 'Custom'];

    const sutraCardsHtml = shownSutras.length
      ? shownSutras.map((s) => {
          const id = s.sutra_id || s.id || '';
          const isOpen = !!expandedIds[id];
          const pinned = isRulePinned(studioState, id);
          const exceptions = Array.isArray(s.exceptions) ? s.exceptions.filter(Boolean) : (s.exceptions ? [s.exceptions] : []);
          const planetsList = Array.isArray(s.required_planets) ? s.required_planets : [];
          const housesList = Array.isArray(s.required_houses) ? s.required_houses : [];

          return `
            <article class="wv-sutra-card" data-wv-sutra-card="${esc(id)}">
              <div class="wv-sutra-head" data-wv-toggle-sutra="${esc(id)}">
                <div style="flex:1;min-width:0;">
                  <div class="wv-sutra-title">${isOpen ? '▾' : '▸'} ${esc(s.simple_hi || s.original_sutra || id)}</div>
                  <div class="wv-sutra-meta">
                    <span class="wv-pill">${esc(s.source_book || 'Shastra')}</span>
                    ${s.adhyay_shloka ? `<span class="wv-pill">${esc(s.adhyay_shloka)}</span>` : ''}
                    ${planetsList.map((p) => `<span class="wv-pill">${esc(PLANET_META[p]?.nameHi || p)}</span>`).join('')}
                    ${housesList.map((h) => `<span class="wv-pill">H${esc(h)}</span>`).join('')}
                  </div>
                </div>
                <button type="button" class="wv-btn wv-btn-pin ${pinned ? 'pinned' : ''}" data-wv-pin-sutra="${esc(id)}">
                  ${pinned ? '📌 Pinned' : '📌 Pin'}
                </button>
              </div>
              ${isOpen ? `
                <div class="wv-sutra-body">
                  ${s.original_sutra ? `<div class="wv-shloka-box"><strong>श्लोक / मूल सूत्र:</strong> ${esc(s.original_sutra)}</div>` : ''}
                  <div><strong>अर्थ एवं फलित:</strong> ${esc(s.detailed_meaning_hi || '—').replace(/\n/g, '<br>')}</div>
                  ${exceptions.length ? `<div class="wv-exception-box"><strong>⚠ अपवाद (Exceptions):</strong> ${exceptions.map((ex) => esc(ex)).join(' · ')}</div>` : ''}
                </div>
              ` : ''}
            </article>
          `;
        }).join('')
      : '<div style="padding:16px;font-size:12.5px;color:#78716c;">फ़िल्टर के अनुसार कोई सूत्र नहीं मिला।</div>';

    return `
      <div class="wv-root wv-shastra-ws" data-wv-workspace="shastra-yoga">
        <div class="wv-shastra-grid">
        <div class="wv-col">
          <section class="wv-card">
            <h3 class="wv-card-title">
              <span>⚖ योग एवं दोष स्कैनर</span>
              <span class="wv-pill">${doshaInfo.activeYogas.length} सक्रिय योग</span>
            </h3>
            <div class="wv-badge-grid">
              <div class="wv-status-box ${doshaInfo.manglikTone}"><strong>मंगल दोष:</strong> ${esc(doshaInfo.manglikStatus)}</div>
              <div class="wv-status-box ${doshaInfo.kaalSarpTone}"><strong>कालसर्प:</strong> ${esc(doshaInfo.kaalSarpStatus)}</div>
              <div class="wv-status-box ${doshaInfo.sadeSatiTone}"><strong>साढ़ेसाती:</strong> ${esc(doshaInfo.sadeSatiStatus)}</div>
              <div class="wv-status-box"><strong>पंचधा मैत्री:</strong> ${doshaInfo.maitriRows.length} ग्रह गणना पूर्ण</div>
            </div>
            ${maitriHtml}
            <div style="margin-top:8px;">${yogasHtml}</div>
          </section>

          <section class="wv-card">
            <h3 class="wv-card-title">
              <span>🔭 भाव सिद्धि काल (36-माह प्रश्न स्कैनर)</span>
            </h3>
            <div class="wv-chip-row">
              ${BHAVA_SIDDHI_CHIPS.map((q) => `<button type="button" class="wv-chip-btn ${activeChip === q ? 'active' : ''}" data-wv-bhava-chip="${esc(q)}">${esc(q)}</button>`).join('')}
            </div>
            <div style="display:flex;gap:6px;margin-bottom:6px;">
              <input type="text" class="wv-input" style="flex:1;" data-wv-bhava-input value="${esc(activeChip)}" placeholder="अपना प्रश्न लिखें (जैसे: विदेश यात्रा कब होगी?)">
              <button type="button" class="wv-btn wv-btn-primary" data-wv-bhava-scan>स्कैन करें</button>
            </div>
            <div>${siddhiCardsHtml}</div>
          </section>
        </div>

        <div class="wv-col">
          <section class="wv-card" style="flex:1;display:flex;flex-direction:column;min-height:0;overflow:hidden;">
            <h3 class="wv-card-title">
              <span>📜 शास्त्रीय सूत्र अन्वेषक (BPHS · फलदीपिका · गुरुजी)</span>
              <span class="wv-pill">${filteredSutras.length} / ${allSutras.length} सूत्र</span>
            </h3>
            <div class="wv-sutra-filter-bar">
              <input type="search" class="wv-input" data-wv-sutra-query value="${esc(uiState.sutraQuery || '')}" placeholder="कीवर्ड, श्लोक, रोग, विवाह खोजें…">
              <select class="wv-select" data-wv-sutra-planet aria-label="Filter by Planet">
                <option value="">सभी ग्रह</option>
                ${PLANET_CODES_9.map((c) => `<option value="${c}" ${uiState.sutraPlanet === c ? 'selected' : ''}>${esc(PLANET_META[c].nameHi)} (${c})</option>`).join('')}
              </select>
              <select class="wv-select" data-wv-sutra-house aria-label="Filter by House">
                <option value="">सभी भाव</option>
                ${Array.from({ length: 12 }, (_, i) => i + 1).map((h) => `<option value="H${h}" ${uiState.sutraHouse === `H${h}` ? 'selected' : ''}>H${h} भाव</option>`).join('')}
              </select>
              <select class="wv-select" data-wv-sutra-book aria-label="Filter by Source Book">
                <option value="">सभी ग्रंथ</option>
                ${books.map((b) => `<option value="${esc(b)}" ${uiState.sutraBook === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
              </select>
            </div>
            <div style="flex:1;min-height:0;overflow-y:auto;">
              ${sutraCardsHtml}
              ${filteredSutras.length > shownSutras.length ? `
                <div style="text-align:center;padding:8px;">
                  <button type="button" class="wv-btn" data-wv-sutra-more>और सूत्र दिखाएं (+60)</button>
                </div>
              ` : ''}
            </div>
          </section>
        </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // WORKSPACE 5: PINNED PDF REPORT STUDIO
  // =========================================================================

  function buildWhatsAppSummary(rec, chart, studioState = {}) {
    const name = rec?.display_name || rec?.name || chart?.meta?.name || 'जातक';
    const lagna = chart?.lagna?.signHi || '—';
    const rashi = chart?.planets?.Mo?.signHi || '—';
    const nak = chart?.planets?.Mo?.nakshatraHi ? `${chart.planets.Mo.nakshatraHi}-${chart.planets.Mo.pada || 1}` : '—';
    const pinned = Array.isArray(studioState.pinnedRules) ? studioState.pinnedRules : [];
    const lines = [
      `🙏 *श्री जी ज्योतिष केंद्र · पं. अंकित शर्मा*`,
      `📞 +91 7415176883`,
      ``,
      `👤 *जातक:* ${name}`,
      `☸ *लग्न:* ${lagna} | *राशि:* ${rashi} | *नक्षत्र:* ${nak}`,
      ``
    ];
    if (pinned.length) {
      lines.push(`📌 *मुख्य निष्कर्ष एवं उपाय:*`);
      pinned.forEach((p, idx) => {
        lines.push(`${idx + 1}. *${p.title || p.simple_hi || 'सूत्र'}*`);
        if (p.remedy || p.customNote) lines.push(`   ↳ उपाय/नोट: ${p.remedy || p.customNote}`);
        else if (p.meaning) lines.push(`   ↳ ${String(p.meaning).slice(0, 140)}`);
      });
    }
    if (studioState.customNote) {
      lines.push('', `📝 *ज्योतिषी परामर्श:* ${studioState.customNote}`);
    }
    return lines.join('\n');
  }

  function renderPinnedPdfStudioWorkspace(rec, chart, studioState = {}, helpers = {}) {
    injectStyles();
    const pinnedRules = Array.isArray(studioState.pinnedRules) ? studioState.pinnedRules : [];
    const clientName = rec?.display_name || rec?.name || chart?.meta?.name || 'जातक';
    const birthMeta = [
      rec?.birth_date || chart?.meta?.birthDate || '',
      rec?.birth_time || chart?.meta?.birthTime || '',
      rec?.place_name || ''
    ].filter(Boolean).join(' · ');

    const d1Svg = chart?.lagna ? getChartSvg(chart, 'D1', helpers, true) : '';
    const d9Svg = chart?.lagna ? getChartSvg(chart, 'D9', helpers, false) : '';

    const planetRowsHtml = chart?.planets
      ? PLANET_CODES_9.map((code) => {
          const p = chart.planets[code];
          if (!p) return '';
          const meta = PLANET_META[code];
          const houseNum = p.houseNumber || (((p.signNum - (chart.lagna?.signNum || 1) + 12) % 12) + 1);
          const flags = `${p.retrograde && code !== 'Ra' && code !== 'Ke' ? 'वक्री ' : ''}${p.combust ? 'अस्त' : ''}`.trim() || 'मार्गी';
          return `
            <tr>
              <td><strong>${esc(meta.nameHi)}</strong></td>
              <td>${esc(p.signHi || rashiInfo(p.signNum).hi)}</td>
              <td>${esc(shortDeg(p.dms) || p.dms || '—')}</td>
              <td>${esc(p.nakshatraHi ? `${p.nakshatraHi}-${p.pada || 1}` : '—')}</td>
              <td>H${houseNum}</td>
              <td>${esc(flags)}</td>
            </tr>
          `;
        }).join('')
      : '';

    const controlsListHtml = pinnedRules.length
      ? pinnedRules.map((item, idx) => `
          <div class="wv-pin-item" data-wv-pin-idx="${idx}">
            <div class="wv-pin-head">
              <strong style="font-size:12px;color:#5c1a1b;">${idx + 1}. ${esc(item.title || item.simple_hi || 'पिन किया गया सूत्र')}</strong>
              <div style="display:flex;gap:3px;">
                <button type="button" class="wv-btn" data-wv-pin-move="${idx}:-1" title="ऊपर ले जाएं" ${idx === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="wv-btn" data-wv-pin-move="${idx}:1" title="नीचे ले जाएं" ${idx === pinnedRules.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="wv-btn" data-wv-pin-remove="${idx}" title="हटाएं">✕</button>
              </div>
            </div>
            ${item.source ? `<div style="font-size:11px;color:#78716c;margin-bottom:4px;">स्रोत: ${esc(item.source)}</div>` : ''}
            <textarea class="wv-textarea" rows="2" style="width:100%;font-size:11.5px;" data-wv-pin-note="${idx}" placeholder="कस्टम उपाय या परामर्श नोट लिखें…">${esc(item.customNote || item.remedy || '')}</textarea>
          </div>
        `).join('')
      : '<div style="font-size:12px;color:#78716c;padding:8px 0;">अभी कोई सूत्र या भाव सिद्धि अवधि पिन नहीं की गई है। Workspace 4 से 📌 Pin बटन दबाएं।</div>';

    const previewPinnedHtml = pinnedRules.length
      ? pinnedRules.map((item, idx) => `
          <div style="border-left:3px solid #b8860b;background:#fff;padding:7px 10px;border-radius:4px;margin-bottom:7px;border:1px solid #e7d8c5;border-left-width:3px;">
            <div style="font-size:12.5px;font-weight:700;color:#5c1a1b;">${idx + 1}. ${esc(item.title || item.simple_hi || 'सूत्र')}</div>
            ${item.shloka ? `<div style="font-size:11px;color:#7c2d12;font-style:italic;margin-top:2px;">${esc(item.shloka)}</div>` : ''}
            ${item.meaning ? `<div style="font-size:11.5px;color:#2c1e16;margin-top:3px;">${esc(item.meaning)}</div>` : ''}
            ${(item.customNote || item.remedy) ? `<div style="font-size:11.5px;color:#166534;margin-top:4px;background:#f0fdf4;padding:4px 7px;border-radius:4px;"><strong>उपाय / परामर्श:</strong> ${esc(item.customNote || item.remedy)}</div>` : ''}
          </div>
        `).join('')
      : '<div style="font-size:12px;color:#78716c;padding:8px 0;">पिन किए गए नियम और उपाय यहाँ PDF पूर्वावलोकन में दिखेंगे।</div>';

    return `
      <div class="wv-root wv-studio-ws" data-wv-workspace="pdf-studio">
        <div class="wv-studio-grid">
        <div class="wv-col">
          <section class="wv-card">
            <h3 class="wv-card-title">
              <span>📌 पिन किए गए नियम एवं उपाय (${pinnedRules.length})</span>
            </h3>
            <div>${controlsListHtml}</div>
            <div style="margin-top:8px;">
              <label style="display:block;font-size:12px;font-weight:700;color:#5c1a1b;margin-bottom:4px;">मुख्य ज्योतिषी नोट / समग्र उपाय:</label>
              <textarea class="wv-textarea" rows="3" style="width:100%;" data-wv-studio-note placeholder="परामर्श का अंतिम निष्कर्ष एवं विशेष उपाय लिखें…">${esc(studioState.customNote || '')}</textarea>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
              <button type="button" class="wv-btn wv-btn-primary" data-wv-action="export-pinned-pdf">🖨️ Export Pinned PDF</button>
              <button type="button" class="wv-btn wv-btn-gold" data-wv-action="copy-whatsapp">📲 Copy WhatsApp Summary</button>
              <button type="button" class="wv-btn" data-wv-action="export-wa-2page">📄 WhatsApp 2-Page</button>
              <button type="button" class="wv-btn" data-wv-action="export-brihat-56">📚 56-Page Brihat Kundli</button>
            </div>
          </section>
        </div>

        <div class="wv-col">
          <div class="wv-pdf-sheet" id="wvPdfPreviewSheet">
            <div class="wv-pdf-header">
              <div>
                <div class="wv-pdf-brand">श्री जी ज्योतिष केंद्र</div>
                <div class="wv-pdf-sub">पं. अंकित शर्मा · संपर्क: 7415176883</div>
              </div>
              <div style="text-align:right;font-size:12px;">
                <div><strong>जातक:</strong> ${esc(clientName)}</div>
                <div style="color:#57534e;">${esc(birthMeta || 'जन्म विवरण')}</div>
              </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
              <span class="wv-pill">लग्न: ${esc(chart?.lagna?.signHi || '—')}</span>
              <span class="wv-pill">राशि: ${esc(chart?.planets?.Mo?.signHi || '—')}</span>
              <span class="wv-pill">नक्षत्र: ${esc(chart?.planets?.Mo?.nakshatraHi ? `${chart.planets.Mo.nakshatraHi}-${chart.planets.Mo.pada || 1}` : '—')}</span>
            </div>

            ${chart?.lagna ? `
              <div class="wv-pdf-charts">
                <div class="wv-pdf-chart-box">
                  <div class="wv-pdf-chart-title">D1 लग्न कुंडली</div>
                  <div class="wv-pdf-svg-wrap pl9-svg-fit" style="height:190px;">${d1Svg}</div>
                </div>
                <div class="wv-pdf-chart-box">
                  <div class="wv-pdf-chart-title">D9 नवांश कुंडली</div>
                  <div class="wv-pdf-svg-wrap pl9-svg-fit" style="height:190px;">${d9Svg}</div>
                </div>
              </div>
            ` : ''}

            ${planetRowsHtml ? `
              <table class="wv-pdf-table">
                <thead>
                  <tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>नक्षत्र-पाद</th><th>भाव</th><th>स्थिति</th></tr>
                </thead>
                <tbody>${planetRowsHtml}</tbody>
              </table>
            ` : ''}

            <div style="margin-top:8px;">
              <h4 style="font-size:13.5px;color:#5c1a1b;border-bottom:1px solid #d6b88d;padding-bottom:4px;margin:0 0 8px;">📌 शास्त्रीय निष्कर्ष एवं उपाय</h4>
              ${previewPinnedHtml}
            </div>

            ${studioState.customNote ? `
              <div style="margin-top:10px;padding:8px 10px;background:#fffbeb;border:1px solid #b8860b;border-radius:6px;font-size:12px;">
                <strong style="color:#5c1a1b;">ज्योतिषी परामर्श:</strong> ${esc(studioState.customNote).replace(/\n/g, '<br>')}
              </div>
            ` : ''}
          </div>
        </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // CTRL+K QUICK SEARCH MODAL RESULTS
  // =========================================================================

  function renderQuickSearchResults(rec, chart, sutras = [], query = '') {
    injectStyles();
    const q = String(query || '').trim().toLowerCase();
    const ascSign = chart?.lagna?.signNum || 1;
    const planets = chart?.planets || {};

    // 1. Planet matches
    const planetMatches = PLANET_CODES_9.filter((code) => {
      if (!q) return true;
      const m = PLANET_META[code];
      return code.toLowerCase().includes(q)
        || m.nameHi.toLowerCase().includes(q)
        || m.nameEn.toLowerCase().includes(q)
        || m.shortHi.toLowerCase().includes(q);
    }).slice(0, q ? 9 : 4);

    // 2. House matches
    const houseMatches = Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => {
      if (!q) return h === 1 || h === 7 || h === 10;
      const info = HOUSE_DOMAINS[h];
      return `h${h}`.includes(q)
        || String(h) === q
        || info.hi.toLowerCase().includes(q)
        || info.domain.toLowerCase().includes(q);
    }).slice(0, 6);

    // 3. Sutra matches
    const sutraMatches = (sutras || []).filter((s) => {
      if (!s) return false;
      if (!q) return true;
      const hay = [s.sutra_id, s.simple_hi, s.original_sutra, s.detailed_meaning_hi, s.source_book].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    }).slice(0, 12);

    const planetHtml = planetMatches.map((code) => {
      const m = PLANET_META[code];
      const p = planets[code];
      const hNum = p ? (p.houseNumber || (((p.signNum - ascSign + 12) % 12) + 1)) : '—';
      const deg = p ? (shortDeg(p.dms) || p.dms || '—') : '—';
      const sign = p?.signHi || (p?.signNum ? rashiInfo(p.signNum).hi : '—');
      const dig = p?.dignityHi || p?.dignity || (p?.retrograde ? 'वक्री' : 'सामान्य');
      return `
        <div class="wv-qs-item" data-wv-qs-planet="${code}">
          <div>
            <strong>${esc(m.nameHi)} (${code})</strong>
            <span style="font-size:12px;color:#57534e;margin-left:6px;">${esc(sign)} ${esc(deg)} · भाव H${hNum} · ${esc(dig)}</span>
          </div>
          <button type="button" class="wv-btn" data-wv-qs-jump="planet:${code}">खोलें →</button>
        </div>
      `;
    }).join('');

    const houseHtml = houseMatches.map((h) => {
      const info = HOUSE_DOMAINS[h];
      const signNum = ((ascSign - 1 + (h - 1)) % 12) + 1;
      const r = rashiInfo(signNum);
      const lordMeta = PLANET_META[r.lord];
      return `
        <div class="wv-qs-item" data-wv-qs-house="${h}">
          <div>
            <strong>H${h} · ${esc(info.hi)}</strong>
            <span style="font-size:12px;color:#57534e;margin-left:6px;">राशि: ${esc(r.hi)} (स्वामी: ${esc(lordMeta?.nameHi || r.lord)}) — ${esc(info.domain)}</span>
          </div>
          <button type="button" class="wv-btn" data-wv-qs-jump="house:${h}">खोलें →</button>
        </div>
      `;
    }).join('');

    const sutraHtml = sutraMatches.map((s) => {
      const id = s.sutra_id || s.id || '';
      return `
        <div class="wv-qs-item" data-wv-qs-sutra="${esc(id)}">
          <div style="flex:1;min-width:0;">
            <div style="font-size:12.5px;font-weight:700;color:#2c1e16;">${esc(s.simple_hi || s.original_sutra || id)}</div>
            <div style="font-size:11px;color:#78716c;">${esc(s.source_book || '')} ${s.adhyay_shloka ? `· ${esc(s.adhyay_shloka)}` : ''}</div>
          </div>
          <div style="display:flex;gap:4px;">
            <button type="button" class="wv-btn" data-wv-qs-expand="${esc(id)}">देखें</button>
            <button type="button" class="wv-btn wv-btn-pin" data-wv-pin-sutra="${esc(id)}">📌 Pin</button>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="wv-root wv-qs-root" data-wv-quick-search="1">
        ${planetMatches.length ? `<div class="wv-qs-section-title">ग्रह (Planets)</div>${planetHtml}` : ''}
        ${houseMatches.length ? `<div class="wv-qs-section-title">भाव (Houses)</div>${houseHtml}` : ''}
        ${sutraMatches.length ? `<div class="wv-qs-section-title">शास्त्रीय श्लोक एवं सूत्र (${sutraMatches.length})</div>${sutraHtml}` : ''}
        ${(!planetMatches.length && !houseMatches.length && !sutraMatches.length)
          ? '<div style="padding:14px;text-align:center;color:#78716c;font-size:12.5px;">कोई परिणाम नहीं मिला।</div>'
          : ''}
      </div>
    `;
  }

  // =========================================================================
  // CSP-SAFE DELEGATED EVENT BINDING
  // =========================================================================

  function bindWorkspacesEvents(container, opts = {}) {
    if (!container) return;
    container._wvOpts = opts;
    if (container.dataset.wvBound === '1') return;
    container.dataset.wvBound = '1';

    const getState = () => {
      const o = container._wvOpts || {};
      o.uiState = o.uiState || {};
      o.studioState = o.studioState || o.uiState.studioState || { pinnedRules: [] };
      if (!Array.isArray(o.studioState.pinnedRules)) o.studioState.pinnedRules = [];
      return o;
    };

    const triggerRerender = () => {
      const o = getState();
      if (typeof o.onRerender === 'function') {
        o.onRerender(o.uiState, o.studioState);
      } else if (typeof o.render === 'function') {
        container.innerHTML = o.render(o.rec, o.chart, o.uiState, o.studioState, o.helpers);
      }
    };

    const togglePinItem = (ruleObj) => {
      const o = getState();
      const list = o.studioState.pinnedRules;
      const idx = list.findIndex((r) => String(r.id) === String(ruleObj.id));
      if (idx >= 0) {
        list.splice(idx, 1);
        if (typeof o.onUnpinRule === 'function') o.onUnpinRule(ruleObj.id);
      } else {
        list.push(ruleObj);
        if (typeof o.onPinRule === 'function') o.onPinRule(ruleObj);
      }
      container.dispatchEvent(new CustomEvent('wv:pin-change', { bubbles: true, detail: { pinnedRules: list } }));
      triggerRerender();
    };

    container.addEventListener('click', (e) => {
      const o = getState();
      const uiState = o.uiState;
      const studioState = o.studioState;

      // Varga Layout
      const layoutBtn = e.target.closest('[data-wv-varga-layout]');
      if (layoutBtn) {
        uiState.vargaLayout = layoutBtn.getAttribute('data-wv-varga-layout');
        triggerRerender();
        return;
      }

      // Toggle Sutra Expand
      const toggleSutra = e.target.closest('[data-wv-toggle-sutra]');
      if (toggleSutra && !e.target.closest('[data-wv-pin-sutra]')) {
        const id = toggleSutra.getAttribute('data-wv-toggle-sutra');
        uiState.expandedSutraIds = uiState.expandedSutraIds || {};
        uiState.expandedSutraIds[id] = !uiState.expandedSutraIds[id];
        triggerRerender();
        return;
      }

      // Pin Sutra
      const pinSutraBtn = e.target.closest('[data-wv-pin-sutra]');
      if (pinSutraBtn) {
        const id = pinSutraBtn.getAttribute('data-wv-pin-sutra');
        const allSutras = uiState.sutras || o.sutras || o.helpers?.sutras || [];
        const s = allSutras.find((x) => String(x.sutra_id || x.id) === String(id)) || { sutra_id: id, simple_hi: id };
        togglePinItem({
          id,
          type: 'sutra',
          title: s.simple_hi || s.original_sutra || id,
          shloka: s.original_sutra || '',
          meaning: s.detailed_meaning_hi || '',
          source: [s.source_book, s.adhyay_shloka].filter(Boolean).join(' · '),
          customNote: ''
        });
        return;
      }

      // Pin Bhava Siddhi Window
      const pinBhavaBtn = e.target.closest('[data-wv-pin-bhava]');
      if (pinBhavaBtn) {
        const idx = Number(pinBhavaBtn.getAttribute('data-wv-pin-bhava'));
        const list = uiState.bhavaSiddhiResults || o.chart?.bhavaSiddhi?.windows || [];
        const w = list[idx];
        if (w) {
          togglePinItem({
            id: `bhava_${w.startIso || idx}_${w.peakIso || idx}`,
            type: 'bhava-siddhi',
            title: `${uiState.bhavaQuestion || 'भाव सिद्धि काल'}: ${w.startIso} से ${w.endIso}`,
            meaning: w.summaryHi || `चरम: ${w.peakIso}, स्कोर: ${w.maxScore}/100, दशा: ${w.dashaHi || ''}`,
            source: 'भाव सिद्धि काल 36-माह स्कैनर',
            customNote: ''
          });
        }
        return;
      }

      // Pin Yoga
      const pinYogaBtn = e.target.closest('[data-wv-pin-yoga]');
      if (pinYogaBtn) {
        const idx = Number(pinYogaBtn.getAttribute('data-wv-pin-yoga'));
        const doshaInfo = detectDoshasAndYogas(o.chart || {}, uiState);
        const y = doshaInfo.activeYogas[idx];
        if (y) {
          const name = y.nameHi || y.nameEn || y.name || `योग ${idx + 1}`;
          togglePinItem({
            id: `yoga_${y.id || idx}_${name}`,
            type: 'yoga',
            title: name,
            meaning: y.descriptionHi || y.meaningHi || y.description || '',
            source: 'योग एवं दोष स्कैनर',
            customNote: ''
          });
        }
        return;
      }

      // Bhava Siddhi Quick Chip
      const chipBtn = e.target.closest('[data-wv-bhava-chip]');
      if (chipBtn) {
        const q = chipBtn.getAttribute('data-wv-bhava-chip');
        uiState.bhavaQuestion = q;
        if (typeof o.onScanBhavaSiddhi === 'function') {
          o.onScanBhavaSiddhi(q, o.rec, o.chart);
        } else if (typeof o.helpers?.scanBhavaSiddhi === 'function') {
          uiState.bhavaSiddhiResults = o.helpers.scanBhavaSiddhi(q, o.rec, o.chart) || [];
        }
        triggerRerender();
        return;
      }

      // Bhava Siddhi Scan Button
      if (e.target.closest('[data-wv-bhava-scan]')) {
        const inp = container.querySelector('[data-wv-bhava-input]');
        const q = (inp?.value || uiState.bhavaQuestion || '').trim();
        if (!q) return;
        uiState.bhavaQuestion = q;
        if (typeof o.onScanBhavaSiddhi === 'function') {
          o.onScanBhavaSiddhi(q, o.rec, o.chart);
        } else if (typeof o.helpers?.scanBhavaSiddhi === 'function') {
          uiState.bhavaSiddhiResults = o.helpers.scanBhavaSiddhi(q, o.rec, o.chart) || [];
        }
        triggerRerender();
        return;
      }

      // Load More Sutras
      if (e.target.closest('[data-wv-sutra-more]')) {
        uiState.sutraLimit = (Number(uiState.sutraLimit) || 60) + 60;
        triggerRerender();
        return;
      }

      // Studio Move Pin Up/Down
      const moveBtn = e.target.closest('[data-wv-pin-move]');
      if (moveBtn) {
        const [idxStr, deltaStr] = moveBtn.getAttribute('data-wv-pin-move').split(':');
        const idx = Number(idxStr);
        const target = idx + Number(deltaStr);
        const list = studioState.pinnedRules;
        if (target >= 0 && target < list.length) {
          const tmp = list[idx];
          list[idx] = list[target];
          list[target] = tmp;
          triggerRerender();
        }
        return;
      }

      // Studio Remove Pin
      const remBtn = e.target.closest('[data-wv-pin-remove]');
      if (remBtn) {
        const idx = Number(remBtn.getAttribute('data-wv-pin-remove'));
        studioState.pinnedRules.splice(idx, 1);
        triggerRerender();
        return;
      }

      // Quick Search Jump / Expand
      const jumpBtn = e.target.closest('[data-wv-qs-jump]');
      if (jumpBtn) {
        const target = jumpBtn.getAttribute('data-wv-qs-jump');
        if (typeof o.onQuickJump === 'function') o.onQuickJump(target);
        container.dispatchEvent(new CustomEvent('wv:quick-jump', { bubbles: true, detail: { target } }));
        return;
      }
      const expandQsBtn = e.target.closest('[data-wv-qs-expand]');
      if (expandQsBtn) {
        const id = expandQsBtn.getAttribute('data-wv-qs-expand');
        uiState.expandedSutraIds = uiState.expandedSutraIds || {};
        uiState.expandedSutraIds[id] = true;
        if (typeof o.onQuickJump === 'function') o.onQuickJump(`sutra:${id}`);
        container.dispatchEvent(new CustomEvent('wv:quick-jump', { bubbles: true, detail: { target: `sutra:${id}` } }));
        return;
      }

      // Studio Export / Copy Actions
      const actionBtn = e.target.closest('[data-wv-action]');
      if (actionBtn) {
        const action = actionBtn.getAttribute('data-wv-action');
        if (action === 'copy-whatsapp') {
          const text = buildWhatsAppSummary(o.rec, o.chart, studioState);
          if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).catch(() => {});
          }
          if (typeof o.onCopyWhatsApp === 'function') o.onCopyWhatsApp(text);
          actionBtn.textContent = '✓ Copied!';
          setTimeout(() => { actionBtn.textContent = '📲 Copy WhatsApp Summary'; }, 1800);
        } else if (action === 'export-pinned-pdf') {
          if (typeof o.onExportPinnedPdf === 'function') o.onExportPinnedPdf({ rec: o.rec, chart: o.chart, studioState });
          else if (typeof global.print === 'function') global.print();
        } else if (action === 'export-wa-2page') {
          if (typeof o.onExportWhatsApp2Page === 'function') o.onExportWhatsApp2Page({ rec: o.rec, chart: o.chart, studioState });
        } else if (action === 'export-brihat-56') {
          if (typeof o.onExportBrihat56 === 'function') o.onExportBrihat56({ rec: o.rec, chart: o.chart, studioState });
        }
        if (typeof o.onAction === 'function') o.onAction(action, { rec: o.rec, chart: o.chart, studioState });
        container.dispatchEvent(new CustomEvent('wv:action', { bubbles: true, detail: { action } }));
      }
    });

    container.addEventListener('change', (e) => {
      const o = getState();
      const uiState = o.uiState;

      const presetSel = e.target.closest('[data-wv-varga-preset]');
      if (presetSel) {
        const val = presetSel.value;
        uiState.vargaPreset = val;
        if (VARGA_PRESETS[val]?.layout) uiState.vargaLayout = VARGA_PRESETS[val].layout;
        if (val === 'custom' && (!Array.isArray(uiState.customVargas) || !uiState.customVargas.length)) {
          uiState.customVargas = ['D1', 'D9', 'D10', 'D7'];
        }
        triggerRerender();
        return;
      }

      const vCheck = e.target.closest('[data-wv-varga-check]');
      if (vCheck) {
        const vc = vCheck.getAttribute('data-wv-varga-check');
        const list = Array.isArray(uiState.customVargas) ? [...uiState.customVargas] : ['D1', 'D9', 'D10', 'D7'];
        if (vCheck.checked && !list.includes(vc)) list.push(vc);
        else if (!vCheck.checked) {
          const idx = list.indexOf(vc);
          if (idx >= 0 && list.length > 1) list.splice(idx, 1);
        }
        uiState.customVargas = SHODASHVARGA_LIST.filter((x) => list.includes(x));
        triggerRerender();
        return;
      }

      if (e.target.closest('[data-wv-sutra-planet]')) {
        uiState.sutraPlanet = e.target.value;
        uiState.sutraLimit = 60;
        triggerRerender();
        return;
      }
      if (e.target.closest('[data-wv-sutra-house]')) {
        uiState.sutraHouse = e.target.value;
        uiState.sutraLimit = 60;
        triggerRerender();
        return;
      }
      if (e.target.closest('[data-wv-sutra-book]')) {
        uiState.sutraBook = e.target.value;
        uiState.sutraLimit = 60;
        triggerRerender();
      }
    });

    container.addEventListener('input', (e) => {
      const o = getState();
      const uiState = o.uiState;
      const studioState = o.studioState;

      if (e.target.closest('[data-wv-sutra-query]')) {
        uiState.sutraQuery = e.target.value;
        uiState.sutraLimit = 60;
        triggerRerender();
        return;
      }

      const pinNote = e.target.closest('[data-wv-pin-note]');
      if (pinNote) {
        const idx = Number(pinNote.getAttribute('data-wv-pin-note'));
        if (studioState.pinnedRules[idx]) {
          studioState.pinnedRules[idx].customNote = pinNote.value;
        }
        return;
      }

      if (e.target.closest('[data-wv-studio-note]')) {
        studioState.customNote = e.target.value;
      }
    });
  }

  const exported = {
    renderVargaGridWorkspace,
    renderShastraYogaWorkspace,
    renderPinnedPdfStudioWorkspace,
    renderQuickSearchResults,
    bindWorkspacesEvents,
    buildWhatsAppSummary,
    detectDoshasAndYogas,
    computePanchadhaMaitriSummary,
    VARGA_META,
    HOUSE_DOMAINS,
    SHODASHVARGA_LIST
  };

  if (typeof global !== 'undefined') {
    global.WorkspacesViews = exported;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
