'use strict';
/**
 * श्री जी ज्योतिष केंद्र (Shreeji Jyotish Kendra) — Phase 3 Ultimate Release UI Module
 * -----------------------------------------------------------------------------------
 * Self-contained UMD module (Browser window.SjkPhase3Panels + Node CommonJS module.exports)
 * providing Consultation Mode, Personal Faladesh Editor, Editable Rule Editor,
 * Full 16-Varga & Strength Workbench, Interactive Dasha/Gochar Timing,
 * Calculation Audit + Non-Destructive BTR Explorer + Parashara Light 9.0 Comparison,
 * Overlay Backup/Restore, and 11 Editable Specialized Report Templates.
 *
 * Plugs cleanly into sjk-single-workspace.js and sjk-report-builder.js using matching
 * .sjk-ws-* CSS classes, Devanagari tone, and delegated data-sjk-p3-* event bindings.
 */
(function attachSjkPhase3Panels(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(typeof globalThis !== 'undefined' ? globalThis : root);
  } else {
    const api = factory(root);
    root.SjkPhase3Panels = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function createSjkPhase3Panels(global) {
  const STORAGE_KEYS = {
    FALADESH: 'sjk.phase3.faladesh.v1:',
    RULES: 'sjk.phase3.rules.v1',
    RULE_HISTORY: 'sjk.phase3.ruleHistory.v1',
    TABLE_PREFS: 'sjk.phase3.tablePrefs.v1',
    REPORT_TEMPLATES: 'sjk.phase3.reportTemplates.v1'
  };

  const SIGN_NAMES_HI = ['', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];
  const SIGN_SHORT_HI = ['', 'मे', 'वृ', 'मि', 'क', 'सिं', 'कन्या', 'तु', 'वृश्चि', 'ध', 'म', 'कुं', 'मी'];
  const SIGN_LORDS = { 1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me', 7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju' };
  const PLANET_META = {
    Asc: { shortHi: 'ल', nameHi: 'लग्न' },
    Su: { shortHi: 'सू', nameHi: 'सूर्य' },
    Mo: { shortHi: 'चं', nameHi: 'चन्द्र' },
    Ma: { shortHi: 'मं', nameHi: 'मंगल' },
    Me: { shortHi: 'बु', nameHi: 'बुध' },
    Ju: { shortHi: 'गु', nameHi: 'गुरु' },
    Ve: { shortHi: 'शु', nameHi: 'शुक्र' },
    Sa: { shortHi: 'श', nameHi: 'शनि' },
    Ra: { shortHi: 'रा', nameHi: 'राहु' },
    Ke: { shortHi: 'के', nameHi: 'केतु' }
  };
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const SHODASHVARGA_CODES = ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'];
  const EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8 };
  const DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2 };
  const OWN_SIGNS = { Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8] };
  const DRISHTI_OFFSETS = {
    Su: [7], Mo: [7], Me: [7], Ve: [7],
    Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10], Ra: [5, 7, 9], Ke: [5, 7, 9]
  };

  const CONSULTATION_TOPICS = [
    { id: 'marriage',  labelHi: 'विवाह एवं दांपत्य',    houses: [7, 2, 11], varga: 'D9',  karakas: ['Ve', 'Ju'] },
    { id: 'career',    labelHi: 'करियर एवं नौकरी',      houses: [10, 6, 2], varga: 'D10', karakas: ['Su', 'Sa', 'Me'] },
    { id: 'business',  labelHi: 'व्यापार एवं व्यवसाय',   houses: [7, 10, 11],varga: 'D10', karakas: ['Me', 'Ju'] },
    { id: 'wealth',    labelHi: 'धन एवं आर्थिक समृद्धि', houses: [2, 11, 9], varga: 'D2',  karakas: ['Ju', 'Ve'] },
    { id: 'santan',    labelHi: 'संतान एवं पुत्र सुख',   houses: [5, 9, 11], varga: 'D7',  karakas: ['Ju'] },
    { id: 'education', labelHi: 'शिक्षा एवं उच्च विद्या',houses: [4, 5, 9],  varga: 'D24', karakas: ['Me', 'Ju'] },
    { id: 'foreign',   labelHi: 'विदेश यात्रा एवं प्रवास',houses: [9, 12, 7], varga: 'D9',  karakas: ['Ra', 'Sa', 'Mo'] },
    { id: 'property',  labelHi: 'भूमि, मकान एवं वाहन',   houses: [4, 11, 2], varga: 'D4',  karakas: ['Ma', 'Ve'] }
  ];

  const FALADESH_14_STEPS = [
    { step: 1,  key: 'lagna',         titleHi: 'लग्न व लग्नेश बल' },
    { step: 2,  key: 'bhava',         titleHi: 'प्रमुख भाव व भावेश स्थिति' },
    { step: 3,  key: 'karaka',        titleHi: 'स्थिर कारक परीक्षण' },
    { step: 4,  key: 'drishti',       titleHi: 'दृष्टि, युति व संबंध' },
    { step: 5,  key: 'varga',         titleHi: 'षोडशवर्ग पुष्टि (D9/वर्ग)' },
    { step: 6,  key: 'shadbala',      titleHi: 'षड्बल व भावबल आकलन' },
    { step: 7,  key: 'ashtakavarga',  titleHi: 'अष्टकवर्ग (SAV/BAV) बिंदु' },
    { step: 8,  key: 'avastha',       titleHi: 'ग्रह अवस्थाएँ (बालादि/जाग्रदादि)' },
    { step: 9,  key: 'yogas',         titleHi: 'योग व 6-स्थिति सत्यापन' },
    { step: 10, key: 'dosha',         titleHi: 'दोष एवं परिहार/भंग परीक्षण' },
    { step: 11, key: 'evidence',      titleHi: 'समर्थक बनाम विरोधी साक्ष्य' },
    { step: 12, key: 'contradiction', titleHi: 'विरोधाभास समाधान' },
    { step: 13, key: 'timing',        titleHi: 'दशा व गोचर कालानुक्रम' },
    { step: 14, key: 'verdict',       titleHi: 'शास्त्रीय व गुरुजी प्रमाणित निष्कर्ष' }
  ];

  const YOGA_STATUS_META = {
    ACTIVE:     { labelHi: 'सक्रिय (ACTIVE)',         cls: 'ok' },
    PARTIAL:    { labelHi: 'आंशिक (PARTIAL)',        cls: 'info' },
    CANCELLED:  { labelHi: 'भंग/निरस्त (CANCELLED)', cls: 'warn' },
    DORMANT:    { labelHi: 'सुप्त (DORMANT)',        cls: 'info' },
    MODIFIED:   { labelHi: 'परिवर्तित (MODIFIED)',   cls: 'info' },
    NOT_FORMED: { labelHi: 'अनिर्मित (NOT_FORMED)',  cls: '' }
  };

  const PROVENANCE_META = {
    classical: { labelHi: 'शास्त्रीय (Classical)', cls: 'ok' },
    guruji:    { labelHi: 'गुरुजी परंपरा (Guruji)', cls: 'info' },
    custom:    { labelHi: 'स्वनिर्मित (Custom)',   cls: 'warn' },
    modified:  { labelHi: 'संपादित (Modified)',    cls: 'warn' }
  };

  const FALADESH_EDITOR_FIELDS = [
    { key: 'summaryHi',       labelHi: '1. मुख्य निष्कर्ष (Core Verdict)',          rows: 2 },
    { key: 'supportingHi',    labelHi: '2. समर्थक योग व बल (Supporting Evidence)',  rows: 2 },
    { key: 'challengesHi',    labelHi: '3. चुनौतियाँ व सावधानियाँ (Challenges)',     rows: 2 },
    { key: 'timingHi',        labelHi: '4. दशा-गोचर कालानुक्रम (Timing Window)',    rows: 2 },
    { key: 'remediesHi',      labelHi: '5. उपाय व मार्गदर्शन (Remedies)',            rows: 2 },
    { key: 'astrologerNoteHi',labelHi: '6. ज्योतिषी की विशेष टिप्पणी (Personal Note)',rows: 2 }
  ];

  const DEFAULT_TABLE_PREFS = {
    chartStyle: 'north',
    fontSize: 'normal',
    colorScheme: 'parashara',
    columns: {
      sign: true, dms: true, nakshatra: true, house: true,
      lordship: true, dignity: true, avastha: true, aspects: true,
      conjuncts: false, shadbala: true
    }
  };

  const PLANETARY_TABLE_COLUMNS = [
    { key: 'sign',      labelHi: 'राशि' },
    { key: 'dms',       labelHi: 'अंश' },
    { key: 'nakshatra', labelHi: 'नक्षत्र' },
    { key: 'house',     labelHi: 'भाव' },
    { key: 'lordship',  labelHi: 'स्वामित्व' },
    { key: 'dignity',   labelHi: 'बल/स्थिति' },
    { key: 'avastha',   labelHi: 'अवस्था' },
    { key: 'aspects',   labelHi: 'दृष्टि' },
    { key: 'conjuncts', labelHi: 'युति' },
    { key: 'shadbala',  labelHi: 'षड्बल' }
  ];

  const PHASE3_PANEL_REGISTRY = [
    { id: 'p3-consultation', shortcut: 'C', titleHi: 'परामर्श फलादेश (14-चरण व संपादक)', rendererKey: 'renderConsultationFaladeshPanel' },
    { id: 'p3-rules',        shortcut: 'R', titleHi: 'संपादनीय सूत्र संपादक (Rule Editor)', rendererKey: 'renderRuleEditorPanel' },
    { id: 'p3-varga-bala',   shortcut: 'V', titleHi: 'षोडशवर्ग (16-वर्ग), अवस्था व बल', rendererKey: 'renderShodashvargaStrengthPanel' },
    { id: 'p3-dasha-timing', shortcut: 'T', titleHi: 'दशा-गोचर समयरेखा व द्वि-गोचर', rendererKey: 'renderDashaTimingPanel' },
    { id: 'p3-audit-btr',    shortcut: 'B', titleHi: 'गणना ऑडिट, BTR व PL 9.0 तुलना', rendererKey: 'renderCalcAuditAndBtrPanel' }
  ];

  // 11 Editable Specialized Report Templates compatible with SjkReportBuilder
  const SPECIALIZED_REPORT_TEMPLATES = [
    {
      id: 'complete_horoscope',
      nameHi: 'संपूर्ण जन्म कुंडली प्रतिवेदन (Complete Horoscope)',
      topicId: 'general',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — संपूर्ण जन्म कुंडली प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'D1 लग्न एवं D9 नवमांश कुंडली', visible: true },
        { id: 'planets', labelHi: 'संपूर्ण ग्रह तालिका एवं अवस्थाएँ', visible: true },
        { id: 'interpretation', labelHi: 'बुद्धिमत्तापूर्ण कुंडली विश्लेषण व योग', visible: true },
        { id: 'strength', labelHi: 'षड्बल, 12-भाव एवं अष्टकवर्ग (SAV)', visible: true },
        { id: 'dasha', labelHi: 'विंशोत्तरी दशा (MD/AD/PD)', visible: true },
        { id: 'gocharBs', labelHi: 'गोचर स्थिति एवं भाव सिद्धि काल', visible: true },
        { id: 'research', labelHi: 'शास्त्रीय व गुरुजी सूत्र प्रमाण', visible: true },
        { id: 'notes', labelHi: 'ज्योतिषी निष्कर्ष एवं मार्गदर्शन', visible: true }
      ]
    },
    {
      id: 'marriage',
      nameHi: 'विवाह एवं दांपत्य प्रतिवेदन (Marriage)',
      topicId: 'marriage',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — विवाह एवं दांपत्य सुख प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'लग्न (D1) एवं नवमांश (D9) विश्लेषण', visible: true },
        { id: 'planets', labelHi: 'सप्तमेश, शुक्र व गुरु स्थिति', visible: true },
        { id: 'interpretation', labelHi: 'विवाह योग, मांगलिक एवं दोष-परिहार', visible: true },
        { id: 'dasha', labelHi: 'विवाह एवं दांपत्य दशा कालानुक्रम', visible: true },
        { id: 'gocharBs', labelHi: 'द्वि-गोचर एवं सप्तम भाव सिद्धि काल', visible: true },
        { id: 'research', labelHi: 'विवाह शास्त्रीय सूत्र (BPHS/फलदीपिका/गुरुजी)', visible: true },
        { id: 'notes', labelHi: 'विवाह परामर्श व उपाय', visible: true }
      ]
    },
    {
      id: 'career',
      nameHi: 'करियर एवं आजीविका प्रतिवेदन (Career)',
      topicId: 'career',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — करियर एवं आजीविका प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'लग्न (D1) एवं दशमांश संदर्भ', visible: true },
        { id: 'planets', labelHi: 'दशमेश, सूर्य, शनि व बुध बल', visible: true },
        { id: 'strength', labelHi: 'दशम भाव बल एवं अष्टकवर्ग (SAV)', visible: true },
        { id: 'interpretation', labelHi: 'राजयोग, कर्मयोग एवं कार्यक्षेत्र चुनौतियाँ', visible: true },
        { id: 'dasha', labelHi: 'करियर उन्नति दशा अवधि', visible: true },
        { id: 'gocharBs', labelHi: 'गोचर प्रभाव व पदोन्नति काल', visible: true },
        { id: 'notes', labelHi: 'करियर मार्गदर्शन एवं निष्कर्ष', visible: true }
      ]
    },
    {
      id: 'business',
      nameHi: 'व्यापार एवं व्यवसाय प्रतिवेदन (Business)',
      topicId: 'business',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — व्यापार एवं व्यवसाय सफलता प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'लग्न (D1) एवं नवमांश (D9) आधार', visible: true },
        { id: 'planets', labelHi: 'सप्तम, दशम व एकादश भाव ग्रह स्थिति', visible: true },
        { id: 'interpretation', labelHi: 'व्यापार योग, साझेदारी व जोखिम विश्लेषण', visible: true },
        { id: 'strength', labelHi: 'लाभ-हानि भाव बल एवं SAV', visible: true },
        { id: 'dasha', labelHi: 'व्यापार विस्तार एवं निवेश दशा', visible: true },
        { id: 'notes', labelHi: 'व्यावसायिक परामर्श नोट्स', visible: true }
      ]
    },
    {
      id: 'wealth',
      nameHi: 'धन, आय एवं समृद्धि प्रतिवेदन (Wealth)',
      topicId: 'wealth',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — धन, आय एवं आर्थिक समृद्धि प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'लग्न व धन-भाव संरचना', visible: true },
        { id: 'planets', labelHi: 'द्वितीयेश, एकादशेश व गुरु-शुक्र बल', visible: true },
        { id: 'interpretation', labelHi: 'धनयोग, लक्ष्मीयोग एवं व्यय नियंत्रण', visible: true },
        { id: 'strength', labelHi: 'द्वितीय/एकादश अष्टकवर्ग बिंदु', visible: true },
        { id: 'dasha', labelHi: 'आर्थिक समृद्धि दशा काल', visible: true },
        { id: 'notes', labelHi: 'आर्थिक मार्गदर्शन व निष्कर्ष', visible: true }
      ]
    },
    {
      id: 'santan',
      nameHi: 'संतान एवं पुत्र सुख प्रतिवेदन (Santan)',
      topicId: 'santan',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — संतान एवं पुत्र सुख प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'लग्न (D1) एवं सप्तांश (D7) आधार', visible: true },
        { id: 'planets', labelHi: 'पंचमेश एवं गुरु कारक परीक्षण', visible: true },
        { id: 'interpretation', labelHi: 'संतान योग, बाधा एवं परिहार', visible: true },
        { id: 'dasha', labelHi: 'संतान प्राप्ति दशा काल', visible: true },
        { id: 'gocharBs', labelHi: 'पंचम भाव सिद्धि व गुरु गोचर', visible: true },
        { id: 'research', labelHi: 'संतान विषयक शास्त्रीय सूत्र', visible: true },
        { id: 'notes', labelHi: 'परामर्श एवं शांति उपाय', visible: true }
      ]
    },
    {
      id: 'education',
      nameHi: 'शिक्षा एवं उच्च विद्या प्रतिवेदन (Education)',
      topicId: 'education',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — शिक्षा एवं उच्च विद्या प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'लग्न एवं चतुर्विंशांश (D24) आधार', visible: true },
        { id: 'planets', labelHi: 'चतुर्थेश, पंचमेश, बुध व गुरु स्थिति', visible: true },
        { id: 'interpretation', labelHi: 'विद्या योग, विषय चयन एवं प्रतियोगी परीक्षा', visible: true },
        { id: 'dasha', labelHi: 'शैक्षणिक उपलब्धि दशा काल', visible: true },
        { id: 'notes', labelHi: 'अध्ययन मार्गदर्शन', visible: true }
      ]
    },
    {
      id: 'foreign_settlement',
      nameHi: 'विदेश यात्रा एवं प्रवास प्रतिवेदन (Foreign Settlement)',
      topicId: 'foreign',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — विदेश यात्रा एवं प्रवास प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'लग्न एवं द्वादश-नवम भाव संरचना', visible: true },
        { id: 'planets', labelHi: 'राहु, शनि, चन्द्र व द्वादशेश स्थिति', visible: true },
        { id: 'interpretation', labelHi: 'विदेश यात्रा एवं स्थायी प्रवास योग', visible: true },
        { id: 'dasha', labelHi: 'विदेश गमन दशा एवं प्रत्यंतर', visible: true },
        { id: 'gocharBs', labelHi: 'गोचर सक्रियता एवं संभावित अवधि', visible: true },
        { id: 'notes', labelHi: 'प्रवास परामर्श नोट्स', visible: true }
      ]
    },
    {
      id: 'property',
      nameHi: 'भूमि, भवन एवं वाहन सुख प्रतिवेदन (Property)',
      topicId: 'property',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — भूमि, भवन एवं वाहन सुख प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'लग्न एवं चतुर्थांश (D4) आधार', visible: true },
        { id: 'planets', labelHi: 'चतुर्थेश, मंगल एवं शुक्र स्थिति', visible: true },
        { id: 'interpretation', labelHi: 'गृह, भूमि एवं वाहन सुख योग', visible: true },
        { id: 'dasha', labelHi: 'संपत्ति क्रय-निर्माण दशा काल', visible: true },
        { id: 'gocharBs', labelHi: 'चतुर्थ भाव सिद्धि गोचर काल', visible: true },
        { id: 'notes', labelHi: 'संपत्ति परामर्श निष्कर्ष', visible: true }
      ]
    },
    {
      id: 'dasha_transit',
      nameHi: 'दशा एवं गोचर फल प्रतिवेदन (Dasha & Transit)',
      topicId: 'timing',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — विंशोत्तरी दशा एवं गोचर फल प्रतिवेदन',
      sections: [
        { id: 'dasha', labelHi: 'वर्तमान एवं आगामी MD/AD/PD समयरेखा', visible: true },
        { id: 'gocharBs', labelHi: 'शनि, गुरु, राहु-केतु गोचर व द्वि-गोचर', visible: true },
        { id: 'strength', labelHi: 'अष्टकवर्ग (SAV) गोचर बल मूल्यांकन', visible: true },
        { id: 'savedFindings', labelHi: 'समयरेखा टिप्पणियाँ एवं महत्वपूर्ण तिथियाँ', visible: true },
        { id: 'notes', labelHi: 'दशा-गोचर समेकित निष्कर्ष', visible: true }
      ]
    },
    {
      id: 'custom_consultation',
      nameHi: 'कस्टम परामर्श प्रतिवेदन (Custom Consultation)',
      topicId: 'custom',
      defaultHeadingHi: 'श्री जी ज्योतिष केंद्र — व्यक्तिगत ज्योतिषीय परामर्श प्रतिवेदन',
      sections: [
        { id: 'd1D9', labelHi: 'D1 लग्न एवं D9 नवमांश', visible: true },
        { id: 'planets', labelHi: 'ग्रह तालिका', visible: true },
        { id: 'interpretation', labelHi: 'कुंडली विश्लेषण', visible: true },
        { id: 'dasha', labelHi: 'विंशोत्तरी दशा', visible: true },
        { id: 'strength', labelHi: 'षड्बल व अष्टकवर्ग', visible: false },
        { id: 'gocharBs', labelHi: 'गोचर व भाव सिद्धि', visible: true },
        { id: 'research', labelHi: 'प्रश्न-सूत्र शोध', visible: true },
        { id: 'savedFindings', labelHi: 'सहेजे गए शोध निष्कर्ष', visible: true },
        { id: 'gurujiBookmarks', labelHi: 'बुकमार्क गुरुजी पाठ', visible: false },
        { id: 'comparison', labelHi: 'द्वि-कुंडली तुलना', visible: false },
        { id: 'notes', labelHi: 'व्यक्तिगत टिप्पणियाँ', visible: true }
      ]
    }
  ];

  // -------------------- Utilities --------------------
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(v) {
    return String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeGet(key, fallback) {
    try {
      if (typeof localStorage === 'undefined') return fallback;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function houseFrom(baseSign, targetSign) {
    const b = Number(baseSign), t = Number(targetSign);
    if (!Number.isFinite(b) || !Number.isFinite(t)) return null;
    return ((t - b + 12) % 12) + 1;
  }

  function getRuledHouses(lagnaSignNum, planetCode) {
    const l = Number(lagnaSignNum);
    if (!Number.isFinite(l)) return [];
    const out = [];
    for (let h = 1; h <= 12; h++) {
      const s = ((l - 1 + (h - 1)) % 12) + 1;
      if (SIGN_LORDS[s] === planetCode) out.push(h);
    }
    return out;
  }

  function getAspectsCast(houseNum, planetCode) {
    const h = Number(houseNum);
    if (!Number.isFinite(h) || h < 1 || h > 12) return [];
    return (DRISHTI_OFFSETS[planetCode] || [7]).map(off => ((h - 1 + (off - 1)) % 12) + 1);
  }

  function fmtDateIso(val) {
    if (!val) return '—';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return String(val).slice(0, 10);
    return d.toISOString().slice(0, 10);
  }

  function fmtDmsFromDeg(degInSign) {
    if (!Number.isFinite(Number(degInSign))) return '—';
    const v = ((Number(degInSign) % 30) + 30) % 30;
    const d = Math.floor(v);
    const mFloat = (v - d) * 60;
    const m = Math.floor(mFloat);
    const s = Math.round((mFloat - m) * 60);
    return `${String(d).padStart(2, '0')}°${String(m).padStart(2, '0')}'${String(s === 60 ? 59 : s).padStart(2, '0')}"`;
  }

  function parseLongitudeDeg(obj) {
    if (!obj) return null;
    if (Number.isFinite(Number(obj.longitude))) return ((Number(obj.longitude) % 360) + 360) % 360;
    if (Number.isFinite(Number(obj.lon))) return ((Number(obj.lon) % 360) + 360) % 360;
    if (Number.isFinite(Number(obj.signNum)) && Number.isFinite(Number(obj.degInSign))) {
      return ((Number(obj.signNum) - 1) * 30 + Number(obj.degInSign) + 360) % 360;
    }
    if (Number.isFinite(Number(obj.signNum)) && obj.dms) {
      const m = String(obj.dms).match(/(\d+)\D+(\d+)?\D*(\d+)?/);
      if (m) {
        const deg = Number(m[1] || 0) + Number(m[2] || 0) / 60 + Number(m[3] || 0) / 3600;
        return ((Number(obj.signNum) - 1) * 30 + deg + 360) % 360;
      }
    }
    return null;
  }

  function angularDiffDeg(a, b) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    let d = Math.abs(((a - b + 540) % 360) - 180);
    return Number(d.toFixed(4));
  }

  // -------------------- State & Storage Helpers --------------------
  function getFaladeshStorageKey(chartId, topicId) {
    return `${STORAGE_KEYS.FALADESH}${chartId || 'default'}:${topicId || 'marriage'}`;
  }

  function loadPersonalFaladesh(chartId, topicId) {
    return safeGet(getFaladeshStorageKey(chartId, topicId), {
      status: 'none',
      draft: null,
      final: null,
      versions: []
    });
  }

  function savePersonalFaladesh(chartId, topicId, fields, mode) {
    const key = getFaladeshStorageKey(chartId, topicId);
    const cur = loadPersonalFaladesh(chartId, topicId);
    const nowIso = new Date().toISOString();
    const cleanFields = {};
    FALADESH_EDITOR_FIELDS.forEach(f => { cleanFields[f.key] = String(fields?.[f.key] ?? '').trim(); });
    const isFinal = mode === 'final';
    cur.status = isFinal ? 'final' : 'draft';
    if (isFinal) cur.final = cleanFields;
    cur.draft = cleanFields;
    cur.updatedAt = nowIso;
    cur.versions = Array.isArray(cur.versions) ? cur.versions : [];
    cur.versions.unshift({
      versionId: 'v' + (cur.versions.length + 1) + '-' + Date.now().toString(36),
      mode: isFinal ? 'final' : 'draft',
      savedAt: nowIso,
      fields: cleanFields
    });
    if (cur.versions.length > 25) cur.versions = cur.versions.slice(0, 25);
    safeSet(key, cur);
    return cur;
  }

  function loadTablePrefs() {
    const saved = safeGet(STORAGE_KEYS.TABLE_PREFS, null);
    if (!saved) return clone(DEFAULT_TABLE_PREFS);
    return {
      chartStyle: saved.chartStyle === 'south' ? 'south' : 'north',
      fontSize: saved.fontSize || 'normal',
      colorScheme: saved.colorScheme || 'parashara',
      columns: { ...DEFAULT_TABLE_PREFS.columns, ...(saved.columns || {}) }
    };
  }

  function saveTablePrefs(nextPrefs) {
    const merged = {
      ...loadTablePrefs(),
      ...(nextPrefs || {}),
      columns: { ...loadTablePrefs().columns, ...(nextPrefs?.columns || {}) }
    };
    safeSet(STORAGE_KEYS.TABLE_PREFS, merged);
    return merged;
  }

  // -------------------- Editable Rule Overlay Helpers --------------------
  function getDefaultSeedRules() {
    return [
      {
        id: 'RULE-BPHS-H7-01',
        titleHi: 'सप्तमेश केन्द्र-त्रिकोण में शुभ दृष्ट हो तो दांपत्य सुख',
        topic: 'marriage',
        provenance: 'classical',
        sourceRef: 'BPHS अ.18 श्लोक 1-3',
        conditionHi: 'सप्तमेश केन्द्र (1,4,7,10) या त्रिकोण (5,9) में बलवान हो',
        effectHi: 'विवाह सुयोग्य जीवनसाथी के साथ एवं स्थिर दांपत्य सुख प्रदान करता है।',
        exceptions: ['सप्तमेश अस्त या नीच नवांश में होने पर फल में विलंब संभव'],
        enabled: true,
        isModified: false
      },
      {
        id: 'RULE-GURUJI-H10-02',
        titleHi: 'दशमेश व लग्नेश संबंध से स्वतंत्र प्रतिष्ठा व उन्नति',
        topic: 'career',
        provenance: 'guruji',
        sourceRef: 'गुरुजी पाठ 114 · कर्मभाव सिद्धांत',
        conditionHi: 'लग्नेश व दशमेश की युति, दृष्टि या राशि परिवर्तन',
        effectHi: 'जातक अपने परिश्रम से करियर या व्यवसाय में उच्च स्थान प्राप्त करता है।',
        exceptions: ['दशमेश 6/8/12 में पाप-पीड़ित हो तो संघर्ष के बाद सफलता'],
        enabled: true,
        isModified: false
      },
      {
        id: 'RULE-PD-DHAN-03',
        titleHi: 'द्वितीयेश व एकादशेश का शुभ योग',
        topic: 'wealth',
        provenance: 'classical',
        sourceRef: 'फलदीपिका अ.7 · धनयोग',
        conditionHi: 'द्वितीयेश व एकादशेश केन्द्र/त्रिकोण में स्थित हों या परस्पर दृष्ट हों',
        effectHi: 'निरंतर आय, संचय और आर्थिक समृद्धि का निर्माण होता है।',
        exceptions: ['अष्टकवर्ग में H2/H11 बिंदु 25 से कम हों तो आय में उतार-चढ़ाव'],
        enabled: true,
        isModified: false
      }
    ];
  }

  function loadRulesStore(ctxRules) {
    const saved = safeGet(STORAGE_KEYS.RULES, null);
    if (Array.isArray(saved) && saved.length) return saved;
    if (Array.isArray(ctxRules) && ctxRules.length) return clone(ctxRules);
    return getDefaultSeedRules();
  }

  function loadRuleHistory() {
    return safeGet(STORAGE_KEYS.RULE_HISTORY, []);
  }

  function appendRuleHistory(entry) {
    const hist = loadRuleHistory();
    hist.unshift({
      id: 'rh-' + Date.now().toString(36),
      at: new Date().toISOString(),
      ...entry
    });
    if (hist.length > 60) hist.length = 60;
    safeSet(STORAGE_KEYS.RULE_HISTORY, hist);
    return hist;
  }

  function saveRulesStore(rules, historyEntry) {
    safeSet(STORAGE_KEYS.RULES, rules);
    if (historyEntry) appendRuleHistory(historyEntry);
    return rules;
  }

  // -------------------- 11 Specialized Report Template Helpers --------------------
  function getReportTemplates() {
    const overrides = safeGet(STORAGE_KEYS.REPORT_TEMPLATES, {});
    return SPECIALIZED_REPORT_TEMPLATES.map(tpl => {
      const ov = overrides && overrides[tpl.id];
      return ov ? clone(ov) : clone(tpl);
    });
  }

  function getReportTemplate(templateId) {
    const all = getReportTemplates();
    return all.find(t => t.id === templateId) || all[0];
  }

  function saveReportTemplate(templateObj) {
    if (!templateObj || !templateObj.id) return null;
    const overrides = safeGet(STORAGE_KEYS.REPORT_TEMPLATES, {});
    overrides[templateObj.id] = clone(templateObj);
    safeSet(STORAGE_KEYS.REPORT_TEMPLATES, overrides);
    return overrides[templateObj.id];
  }

  function resetReportTemplate(templateId) {
    const overrides = safeGet(STORAGE_KEYS.REPORT_TEMPLATES, {});
    if (overrides && overrides[templateId]) {
      delete overrides[templateId];
      safeSet(STORAGE_KEYS.REPORT_TEMPLATES, overrides);
    }
    return getReportTemplate(templateId);
  }

  function reorderTemplateSection(templateId, sectionId, directionOrIndex) {
    const tpl = getReportTemplate(templateId);
    if (!tpl || !Array.isArray(tpl.sections)) return null;
    const idx = tpl.sections.findIndex(s => s.id === sectionId);
    if (idx < 0) return tpl;
    let targetIdx = idx;
    if (directionOrIndex === 'up') targetIdx = Math.max(0, idx - 1);
    else if (directionOrIndex === 'down') targetIdx = Math.min(tpl.sections.length - 1, idx + 1);
    else if (Number.isInteger(directionOrIndex)) targetIdx = Math.max(0, Math.min(tpl.sections.length - 1, directionOrIndex));
    if (targetIdx !== idx) {
      const [item] = tpl.sections.splice(idx, 1);
      tpl.sections.splice(targetIdx, 0, item);
      saveReportTemplate(tpl);
    }
    return tpl;
  }

  function renameTemplateSection(templateId, sectionId, newLabelHi) {
    const tpl = getReportTemplate(templateId);
    const sec = tpl?.sections?.find(s => s.id === sectionId);
    if (!sec) return tpl;
    const clean = String(newLabelHi || '').trim();
    if (clean) {
      sec.labelHi = clean;
      saveReportTemplate(tpl);
    }
    return tpl;
  }

  function toggleTemplateSectionVisibility(templateId, sectionId, visible) {
    const tpl = getReportTemplate(templateId);
    const sec = tpl?.sections?.find(s => s.id === sectionId);
    if (!sec) return tpl;
    sec.visible = typeof visible === 'boolean' ? visible : !sec.visible;
    saveReportTemplate(tpl);
    return tpl;
  }

  function buildReportFromTemplate(templateId, payload = {}, helpers = {}) {
    const tpl = getReportTemplate(templateId);
    const selectedSections = {};
    (tpl?.sections || []).forEach(s => { selectedSections[s.id] = s.visible !== false; });
    const mergedPayload = {
      ...payload,
      customHeading: String(payload.customHeading || '').trim() || tpl?.defaultHeadingHi || ''
    };
    if (global.SjkReportBuilder?.buildCustomReportHtml) {
      return global.SjkReportBuilder.buildCustomReportHtml(mergedPayload, selectedSections, helpers);
    }
    return `<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>${esc(mergedPayload.customHeading)}</title></head><body><h1>${esc(mergedPayload.customHeading)}</h1><p>जातक: ${esc(payload?.rec?.display_name || '—')}</p></body></html>`;
  }

  // -------------------- Astrological Computation Helpers (Graceful Fallbacks) --------------------
  function computePlanetaryAvastha(code, p) {
    if (!p) return { baladi: '—', jagradadi: '—', deeptadi: '—' };
    if (p.avastha?.baladi) return p.avastha;
    const deg = Number.isFinite(Number(p.degInSign)) ? Number(p.degInSign) : ((parseLongitudeDeg(p) ?? 15) % 30);
    const signNum = Number(p.signNum) || 1;
    const isOdd = signNum % 2 === 1;
    const idx = Math.min(4, Math.floor(Math.max(0, deg) / 6));
    const oddOrder = ['बाल (6°)', 'कुमार (12°)', 'युवा (18°)', 'वृद्ध (24°)', 'मृत (30°)'];
    const evenOrder = ['मृत (6°)', 'वृद्ध (12°)', 'युवा (18°)', 'कुमार (24°)', 'बाल (30°)'];
    const baladi = isOdd ? oddOrder[idx] : evenOrder[idx];

    const digCode = p.dignity?.code || (EXALT_SIGN[code] === signNum ? 'exalted'
      : (DEBIL_SIGN[code] === signNum ? 'debilitated'
        : ((OWN_SIGNS[code] || []).includes(signNum) ? 'own' : 'neutral')));

    let jagradadi = 'स्वप्न';
    let deeptadi = 'शांत';
    if (digCode === 'exalted') { jagradadi = 'जाग्रत'; deeptadi = 'दीप्त'; }
    else if (digCode === 'own' || digCode === 'mooltrikona') { jagradadi = 'जाग्रत'; deeptadi = 'स्वस्थ'; }
    else if (digCode === 'great_friend' || digCode === 'friend') { jagradadi = 'स्वप्न'; deeptadi = 'मुदित'; }
    else if (digCode === 'debilitated') { jagradadi = 'सुषुप्त'; deeptadi = 'दीन'; }
    else if (digCode === 'enemy' || digCode === 'great_enemy') { jagradadi = 'सुषुप्त'; deeptadi = 'खल'; }
    if (p.combust) deeptadi = 'विकल (अस्त)';
    else if (p.retrograde && digCode !== 'debilitated') deeptadi = 'शक्त (वक्री)';
    return { baladi, jagradadi, deeptadi };
  }

  function computeVargaStrengthBadge(code, chart) {
    let dignifiedCount = 0;
    let availableCount = 0;
    const vargas = chart?.vargas || {};
    for (const vCode of SHODASHVARGA_CODES) {
      let sNum = null;
      if (vCode === 'D1') sNum = chart?.planets?.[code]?.signNum;
      else sNum = vargas?.[vCode]?.planets?.[code]?.signNum;
      if (!Number.isFinite(Number(sNum))) continue;
      availableCount++;
      const s = Number(sNum);
      if (EXALT_SIGN[code] === s || (OWN_SIGNS[code] || []).includes(s)) dignifiedCount++;
    }
    let amshaTitle = '';
    if (dignifiedCount >= 6) amshaTitle = 'पारावत/उत्तम वर्गबल';
    else if (dignifiedCount >= 4) amshaTitle = 'गोपुरांश बल';
    else if (dignifiedCount >= 2) amshaTitle = 'पारिजातांश';
    return { dignifiedCount, availableCount, amshaTitle };
  }

  function build14StepConsultationData(chart, topicObj, ctx) {
    if (ctx?.consultationResult && Array.isArray(ctx.consultationResult.steps)) {
      return ctx.consultationResult;
    }
    const lagnaSign = Number(chart?.lagna?.signNum) || null;
    const lagnaLord = lagnaSign ? SIGN_LORDS[lagnaSign] : null;
    const lagnaLordP = lagnaLord ? chart?.planets?.[lagnaLord] : null;
    const primaryHouse = topicObj.houses[0] || 7;
    const primarySign = lagnaSign ? (((lagnaSign - 1) + (primaryHouse - 1)) % 12) + 1 : null;
    const primaryLord = primarySign ? SIGN_LORDS[primarySign] : null;
    const primaryLordP = primaryLord ? chart?.planets?.[primaryLord] : null;
    const primaryLordHouse = (lagnaSign && primaryLordP?.signNum) ? houseFrom(lagnaSign, primaryLordP.signNum) : null;
    const karakaCode = topicObj.karakas[0] || 'Ju';
    const karakaP = chart?.planets?.[karakaCode] || null;
    const karakaHouse = (lagnaSign && karakaP?.signNum) ? houseFrom(lagnaSign, karakaP.signNum) : null;

    const supporting = [];
    const opposing = [];
    const contradictions = [];
    const yogas = [];

    if (primaryLord && primaryLordHouse) {
      if ([1, 4, 5, 7, 9, 10, 11].includes(primaryLordHouse)) {
        supporting.push({
          titleHi: `भावेश ${PLANET_META[primaryLord].nameHi} शुभ स्थान (H${primaryLordHouse}) में`,
          evidenceHi: `H${primaryHouse} के स्वामी ${PLANET_META[primaryLord].nameHi} केन्द्र/त्रिकोण/लाभ स्थान में स्थित हैं।`
        });
      } else if ([6, 8, 12].includes(primaryLordHouse)) {
        opposing.push({
          titleHi: `भावेश ${PLANET_META[primaryLord].nameHi} त्रिक स्थान (H${primaryLordHouse}) में`,
          evidenceHi: `H${primaryHouse} के स्वामी के दुस्थान (6/8/12) में जाने से फल प्राप्ति में विलंब या संघर्ष संभव है।`
        });
      }
    }

    if (karakaP) {
      const kSign = Number(karakaP.signNum);
      if (EXALT_SIGN[karakaCode] === kSign || (OWN_SIGNS[karakaCode] || []).includes(kSign)) {
        supporting.push({
          titleHi: `कारक ${PLANET_META[karakaCode].nameHi} उच्च/स्वगृही बलवान`,
          evidenceHi: `कारक ग्रह ${SIGN_NAMES_HI[kSign]} राशि (H${karakaHouse || '—'}) में मजबूत अवस्था में है।`
        });
      } else if (DEBIL_SIGN[karakaCode] === kSign || karakaP.combust) {
        opposing.push({
          titleHi: `कारक ${PLANET_META[karakaCode].nameHi} निर्बल/अस्त`,
          evidenceHi: `कारक ग्रह ${karakaP.combust ? 'अस्त' : 'नीच'} स्थिति में होने से प्रत्यक्ष समर्थन घटाता है।`
        });
      }
    }

    const dVarga = chart?.vargas?.[topicObj.varga] || null;
    if (dVarga?.lagnaSignNum) {
      supporting.push({
        titleHi: `${topicObj.varga} वर्ग कुंडली उपलब्ध (${SIGN_NAMES_HI[dVarga.lagnaSignNum] || '—'} लग्न)`,
        evidenceHi: `${topicObj.varga} वर्ग से मुख्य विषय की सूक्ष्म पुष्टि की जा सकती है।`
      });
    } else {
      opposing.push({
        titleHi: `${topicObj.varga} वर्ग डेटा अनुपलब्ध`,
        evidenceHi: `सख्त पृथक्करण नियम के कारण D1 को ${topicObj.varga} के स्थान पर उपयोग नहीं किया गया।`
      });
    }

    if (supporting.length && opposing.length) {
      contradictions.push({
        titleHi: 'भावेश बनाम कारक/वर्ग संतुलन',
        resolutionHi: 'समर्थक व बाधक दोनों योग विद्यमान हैं; अंतिम फल दशा-अंतरदशा और गोचर सक्रियता के अनुसार क्रमिक रूप से प्रकट होगा।'
      });
    }

    // 6-status yoga synthesis
    const rawYogas = ctx?.yogas || global.SjkAstroAnalysis?.summarizeYogasAndDoshas?.(chart, ctx?.gocharData)?.yogas || [];
    if (rawYogas.length) {
      rawYogas.slice(0, 6).forEach((y, i) => {
        const status = y.status && YOGA_STATUS_META[y.status]
          ? y.status
          : (y.cancelled ? 'CANCELLED' : (i === 0 ? 'ACTIVE' : 'PARTIAL'));
        yogas.push({ nameHi: y.nameHi || y.name || 'योग', status, noteHi: y.descHi || y.evidenceHi || '' });
      });
    } else {
      yogas.push(
        { nameHi: `H${primaryHouse} भावेश बल योग`, status: supporting.length >= opposing.length ? 'ACTIVE' : 'PARTIAL', noteHi: `H${primaryHouse} व कारक परीक्षण पर आधारित` },
        { nameHi: 'नीचभंग / परिहार जाँच', status: opposing.length ? 'MODIFIED' : 'NOT_FORMED', noteHi: 'बाधक ग्रहों के परिहार की स्थिति' },
        { nameHi: `${topicObj.varga} वर्ग पुष्टि योग`, status: dVarga ? 'ACTIVE' : 'DORMANT', noteHi: `${topicObj.varga} वर्ग बल` }
      );
    }

    const dashaNow = ctx?.dashaNow || global.ParasharaWorkstation?.resolveCurrentDasha?.(chart, Date.now()) || {};
    const dashaText = dashaNow.md
      ? `वर्तमान दशा: ${dashaNow.md.lordHi || dashaNow.md.lordCode} MD${dashaNow.ad ? ` / ${dashaNow.ad.lordHi || dashaNow.ad.lordCode} AD` : ''}${dashaNow.pd ? ` / ${dashaNow.pd.lordHi || dashaNow.pd.lordCode} PD` : ''}`
      : 'विंशोत्तरी दशा विवरण उपलब्ध नहीं।';
    const gocharText = ctx?.gocharData?.date
      ? `गोचर (${ctx.gocharData.date}): ${ctx.gocharData.analysis?.sadeSati?.sadeSatiActive ? 'साढ़ेसाती सक्रिय' : 'सामान्य गोचर प्रवाह'}`
      : 'गोचर डेटा संलग्न करने पर तात्कालिक फल और सटीक होगा।';

    const citations = ctx?.citations || [
      { source: 'BPHS', ref: `BPHS · H${primaryHouse} भाव विचार`, textHi: `भावेश और कारक के बल से ${topicObj.labelHi} का मुख्य स्तर निर्धारित होता है।`, type: 'classical' },
      { source: 'फलदीपिका', ref: 'फलदीपिका · भावेश फल', textHi: 'शुभ दृष्ट व केन्द्र-त्रिकोणस्थ भावेश दीर्घकालिक शुभ फल देता है।', type: 'classical' },
      { source: 'गुरुजी परंपरा', ref: `गुरुजी सिद्धांत · ${topicObj.labelHi}`, textHi: 'केवल एक योग पर नहीं, बल्कि D1 + वर्ग + दशा + गोचर के समन्वय से निर्णय लें।', type: 'guruji' }
    ];

    const steps = FALADESH_14_STEPS.map(s => {
      let summaryHi = 'परीक्षण पूर्ण';
      if (s.key === 'lagna') summaryHi = lagnaSign ? `${SIGN_NAMES_HI[lagnaSign]} लग्न · लग्नेश ${PLANET_META[lagnaLord]?.nameHi || '—'} (H${lagnaLordP ? houseFrom(lagnaSign, lagnaLordP.signNum) : '—'})` : 'लग्न अनुपलब्ध';
      else if (s.key === 'bhava') summaryHi = `H${primaryHouse} (${SIGN_NAMES_HI[primarySign] || '—'}) · भावेश ${PLANET_META[primaryLord]?.nameHi || '—'} (H${primaryLordHouse || '—'})`;
      else if (s.key === 'karaka') summaryHi = `कारक ${PLANET_META[karakaCode]?.nameHi || '—'} · ${SIGN_NAMES_HI[karakaP?.signNum] || '—'} (H${karakaHouse || '—'})`;
      else if (s.key === 'varga') summaryHi = dVarga?.lagnaSignNum ? `${topicObj.varga} लग्न: ${SIGN_NAMES_HI[dVarga.lagnaSignNum]}` : `${topicObj.varga} अनुपलब्ध`;
      else if (s.key === 'yogas') summaryHi = `${yogas.length} योग परीक्षित`;
      else if (s.key === 'evidence') summaryHi = `समर्थक: ${supporting.length} · विरोधी: ${opposing.length}`;
      else if (s.key === 'contradiction') summaryHi = contradictions.length ? `${contradictions.length} विरोधाभास विश्लेषित` : 'कोई प्रमुख विरोधाभास नहीं';
      else if (s.key === 'timing') summaryHi = dashaText;
      else if (s.key === 'verdict') summaryHi = supporting.length >= opposing.length ? 'सकारात्मक व संतुलित परिणाम संकेत' : 'सावधानी व क्रमिक प्रयास अपेक्षित';
      return { ...s, summaryHi };
    });

    const originalFields = {
      summaryHi: `${topicObj.labelHi}: समर्थक साक्ष्य (${supporting.length}) व विरोधी साक्ष्य (${opposing.length}) के आधार पर ${supporting.length >= opposing.length ? 'अनुकूल व प्रगतिशील' : 'मिश्रित व सावधानीपूर्ण'} संकेत हैं।`,
      supportingHi: supporting.map(x => `${x.titleHi}: ${x.evidenceHi}`).join(' | ') || '—',
      challengesHi: opposing.map(x => `${x.titleHi}: ${x.evidenceHi}`).join(' | ') || 'कोई प्रमुख अवरोध नहीं।',
      timingHi: `${dashaText} · ${gocharText}`,
      remediesHi: `भावेश ${PLANET_META[primaryLord]?.nameHi || 'लग्नेश'} एवं कारक ${PLANET_META[karakaCode]?.nameHi || 'गुरु'} के बलवर्धन हेतु सात्त्विक आचरण व नियमित मंत्र-जप लाभकारी।`,
      astrologerNoteHi: ''
    };

    return { topic: topicObj, steps, supporting, opposing, contradictions, yogas, dashaText, gocharText, citations, originalFields };
  }

  // ==================== PANEL 1: CONSULTATION FALADESH + 6-FIELD EDITOR ====================
  function renderConsultationFaladeshPanel(ctx = {}) {
    const chart = ctx.chart || null;
    const rec = ctx.rec || {};
    if (!chart || !chart.lagna) {
      return '<div class="sjk-ws-empty">परामर्श फलादेश के लिए पहले एक वैध कुंडली चुनें।</div>';
    }
    const topicId = ctx.topicId || 'marriage';
    const topicObj = CONSULTATION_TOPICS.find(t => t.id === topicId) || CONSULTATION_TOPICS[0];
    const data = build14StepConsultationData(chart, topicObj, ctx);
    const saved = ctx.savedFaladesh || loadPersonalFaladesh(rec.id, topicObj.id);
    const activeFields = saved.draft || saved.final || data.originalFields;
    const showHistory = Boolean(ctx.showVersionHistory);
    const showCompare = Boolean(ctx.showCompareOriginal);

    const topicStrip = CONSULTATION_TOPICS.map(t =>
      `<button type="button" class="sjk-ws-tpl-btn ${t.id === topicObj.id ? 'active' : ''}" data-sjk-p3-topic="${esc(t.id)}">${esc(t.labelHi)}</button>`
    ).join('');

    const stepsHtml = data.steps.map(st =>
      `<div class="sjk-ws-tl-row"><span><strong>${st.step}. ${esc(st.titleHi)}:</strong> ${esc(st.summaryHi)}</span></div>`
    ).join('');

    const yogaBadges = data.yogas.map(y => {
      const m = YOGA_STATUS_META[y.status] || YOGA_STATUS_META.PARTIAL;
      return `<div class="sjk-ws-sutra-card"><div class="sjk-ws-sutra-top"><strong>${esc(y.nameHi)}</strong><span class="sjk-ws-pill ${m.cls}">${esc(m.labelHi)}</span></div>${y.noteHi ? `<div class="sjk-ws-muted">${esc(y.noteHi)}</div>` : ''}</div>`;
    }).join('');

    const suppHtml = data.supporting.length
      ? data.supporting.map(x => `<div class="sjk-ws-interp-card is-pos"><strong>✓ ${esc(x.titleHi)}</strong> — ${esc(x.evidenceHi)}</div>`).join('')
      : '<div class="sjk-ws-muted">कोई अतिरिक्त समर्थक साक्ष्य दर्ज नहीं।</div>';

    const oppHtml = data.opposing.length
      ? data.opposing.map(x => `<div class="sjk-ws-interp-card is-neg"><strong>⚠ ${esc(x.titleHi)}</strong> — ${esc(x.evidenceHi)}</div>`).join('')
      : '<div class="sjk-ws-muted">कोई प्रमुख विरोधी साक्ष्य नहीं।</div>';

    const contraHtml = data.contradictions.length
      ? data.contradictions.map(c => `<div class="sjk-ws-conflict-box"><strong>⚖ विरोधाभास: ${esc(c.titleHi)}</strong><div>${esc(c.resolutionHi)}</div></div>`).join('')
      : '<div class="sjk-ws-derived-box"><strong>⚖ विरोधाभास परीक्षण:</strong> कोई तीव्र विरोधाभास नहीं पाया गया।</div>';

    const citeHtml = data.citations.map(c => {
      const pm = PROVENANCE_META[c.type] || PROVENANCE_META.classical;
      return `<div class="sjk-ws-sutra-card"><div class="sjk-ws-sutra-top"><span class="sjk-ws-ref">${esc(c.ref)}</span><span class="sjk-ws-pill ${pm.cls}">${esc(pm.labelHi)}</span></div><div>${esc(c.textHi)}</div></div>`;
    }).join('');

    const editorFieldsHtml = FALADESH_EDITOR_FIELDS.map(f =>
      `<div style="margin-bottom:6px;"><label class="sjk-ws-subhead" style="display:block;">${esc(f.labelHi)}</label><textarea class="sjk-ws-notes-area" rows="${f.rows}" data-sjk-p3-faladesh-field="${esc(f.key)}">${esc(activeFields[f.key] ?? '')}</textarea></div>`
    ).join('');

    const compareHtml = showCompare ? `<div class="sjk-ws-inline-drawer" style="margin-top:8px;">
      <div class="sjk-ws-subhead">मूल बनाम संपादित तुलना (Original vs Edited)</div>
      <div class="sjk-ws-table-wrap"><table class="sjk-ws-table"><thead><tr><th>क्षेत्र</th><th>मूल प्रणाली फलादेश</th><th>व्यक्तिगत संपादित</th></tr></thead><tbody>
        ${FALADESH_EDITOR_FIELDS.map(f => {
          const orig = String(data.originalFields[f.key] || '—');
          const ed = String(activeFields[f.key] || '—');
          const changed = orig.trim() !== ed.trim();
          return `<tr><td><strong>${esc(f.labelHi)}</strong>${changed ? ' <span class="sjk-ws-pill warn">संपादित</span>' : ''}</td><td>${esc(orig)}</td><td>${esc(ed)}</td></tr>`;
        }).join('')}
      </tbody></table></div></div>` : '';

    const historyHtml = showHistory ? `<div class="sjk-ws-inline-drawer" style="margin-top:8px;">
      <div class="sjk-ws-subhead">संस्करण इतिहास (${saved.versions?.length || 0})</div>
      ${(saved.versions || []).length
        ? saved.versions.slice(0, 8).map(v => `<div class="sjk-ws-tl-row"><span><strong>${esc(v.versionId)}</strong> · <span class="sjk-ws-pill ${v.mode === 'final' ? 'ok' : 'info'}">${v.mode === 'final' ? 'अंतिम' : 'ड्राफ्ट'}</span> · ${esc(fmtDateIso(v.savedAt))}</span><button type="button" class="button small" data-sjk-p3-restore-ver="${esc(v.versionId)}">पुनर्स्थापित</button></div>`).join('')
        : '<div class="sjk-ws-muted">अभी कोई सहेजा गया संस्करण नहीं है।</div>'}
    </div>` : '';

    const statusBadge = saved.status === 'final'
      ? '<span class="sjk-ws-pill ok">अंतिम सहेजा गया (Final)</span>'
      : (saved.status === 'draft' ? '<span class="sjk-ws-pill info">ड्राफ्ट (Draft)</span>' : '<span class="sjk-ws-pill">प्रणाली मूल</span>');

    return `<div class="sjk-p3-panel" data-sjk-p3-panel="consultation" data-chart-id="${esc(rec.id || '')}" data-topic-id="${esc(topicObj.id)}">
      <div class="sjk-ws-subhead">8-विषय परामर्श मोड (Consultation Mode):</div>
      <div class="sjk-ws-tpl-strip">${topicStrip}</div>
      <div class="sjk-ws-verdict-bar">
        <span><strong>सक्रिय विषय:</strong> ${esc(topicObj.labelHi)} (मुख्य भाव: ${topicObj.houses.map(h => 'H' + h).join(', ')} · वर्ग: ${esc(topicObj.varga)})</span>
        ${statusBadge}
      </div>

      <div class="sjk-ws-subhead">14-चरणीय साक्ष्य-आधारित फलादेश (14-Step Evidence Pipeline):</div>
      <div class="sjk-ws-derived-box">${stepsHtml}</div>

      <div class="sjk-ws-pkm-grid">
        <div><div class="sjk-ws-subhead">✓ समर्थक साक्ष्य (${data.supporting.length})</div>${suppHtml}</div>
        <div><div class="sjk-ws-subhead">⚠ विरोधी / बाधक साक्ष्य (${data.opposing.length})</div>${oppHtml}</div>
      </div>

      ${contraHtml}

      <div class="sjk-ws-subhead">योग 6-स्थिति सत्यापन (Yoga 6-Status Badges):</div>
      <div>${yogaBadges}</div>

      <div class="sjk-ws-derived-box"><strong>⏳ दशा एवं गोचर संश्लेषण:</strong> ${esc(data.dashaText)} · ${esc(data.gocharText)}</div>

      <div class="sjk-ws-subhead">शास्त्रीय एवं गुरुजी प्रमाण (Citations):</div>
      <div>${citeHtml}</div>

      <div class="sjk-ws-inline-drawer" style="margin-top:10px;">
        <div class="sjk-ws-subbar">
          <strong>✎ व्यक्तिगत फलादेश संपादक (6-Field Personal Faladesh Editor)</strong>
          <div class="sjk-ws-inline-controls">
            <button type="button" class="button small" data-sjk-p3-action="faladesh-save-draft">💾 ड्राफ्ट सहेजें</button>
            <button type="button" class="button small button-primary" data-sjk-p3-action="faladesh-save-final">✓ अंतिम सहेजें</button>
            <button type="button" class="button small" data-sjk-p3-action="faladesh-toggle-history">🕘 संस्करण इतिहास</button>
            <button type="button" class="button small" data-sjk-p3-action="faladesh-toggle-compare">⇄ मूल बनाम संपादित</button>
          </div>
        </div>
        ${editorFieldsHtml}
        ${compareHtml}
        ${historyHtml}
      </div>
    </div>`;
  }

  // ==================== PANEL 2: EDITABLE RULE EDITOR ====================
  function renderRuleEditorPanel(ctx = {}) {
    const rules = loadRulesStore(ctx.rules);
    const history = ctx.ruleHistory || loadRuleHistory();
    const filterQ = String(ctx.ruleQuery || '').trim().toLowerCase();
    const filterProv = ctx.ruleProvenance || 'all';
    const filtered = rules.filter(r => {
      if (filterProv !== 'all' && r.provenance !== filterProv) return false;
      if (filterQ) {
        const hay = `${r.id} ${r.titleHi} ${r.sourceRef} ${r.conditionHi} ${r.effectHi}`.toLowerCase();
        if (!hay.includes(filterQ)) return false;
      }
      return true;
    });

    const activeRule = filtered.find(r => r.id === ctx.selectedRuleId) || rules.find(r => r.id === ctx.selectedRuleId) || filtered[0] || null;
    const listHtml = filtered.map(r => {
      const pm = PROVENANCE_META[r.isModified ? 'modified' : (r.provenance || 'custom')] || PROVENANCE_META.custom;
      return `<button type="button" class="sjk-ws-book-item ${activeRule && activeRule.id === r.id ? 'active' : ''}" data-sjk-p3-select-rule="${esc(r.id)}">
        <span>${r.enabled === false ? '⊘ ' : '✦ '}${esc(r.id)}</span> · ${esc((r.titleHi || '').slice(0, 46))}
        <span class="sjk-ws-pill ${pm.cls}" style="margin-left:4px;">${esc(pm.labelHi)}</span>
      </button>`;
    }).join('') || '<div class="sjk-ws-empty">कोई नियम नहीं मिला।</div>';

    const editorHtml = activeRule ? (() => {
      const pm = PROVENANCE_META[activeRule.isModified ? 'modified' : (activeRule.provenance || 'custom')] || PROVENANCE_META.custom;
      const exList = (activeRule.exceptions || []).map((ex, i) =>
        `<div class="sjk-ws-tl-row"><span>${i + 1}. ${esc(ex)}</span><button type="button" class="sjk-ws-x" data-sjk-p3-del-exception="${i}">×</button></div>`
      ).join('') || '<div class="sjk-ws-muted">कोई अपवाद नहीं जोड़ा गया।</div>';

      return `<div class="sjk-ws-book-reader" data-sjk-p3-active-rule="${esc(activeRule.id)}">
        <div class="sjk-ws-subbar">
          <span><strong>${esc(activeRule.id)}</strong> <span class="sjk-ws-pill ${pm.cls}">${esc(pm.labelHi)}</span> <span class="sjk-ws-pill ${activeRule.enabled === false ? 'warn' : 'ok'}">${activeRule.enabled === false ? 'निष्क्रिय' : 'सक्रिय'}</span></span>
          <div class="sjk-ws-inline-controls">
            <button type="button" class="button small button-primary" data-sjk-p3-action="rule-save">💾 सहेजें</button>
            <button type="button" class="button small" data-sjk-p3-action="rule-duplicate">⎘ प्रतिलिपि</button>
            <button type="button" class="button small" data-sjk-p3-action="rule-toggle-disable">${activeRule.enabled === false ? '✓ सक्रिय करें' : '⊘ निष्क्रिय करें'}</button>
            <button type="button" class="button small" data-sjk-p3-action="rule-restore">↺ पुनर्स्थापित</button>
          </div>
        </div>
        <div style="margin-bottom:6px;"><label class="sjk-ws-subhead">शीर्षक:</label><input type="text" class="sjk-ws-input" data-sjk-p3-rule-field="titleHi" value="${esc(activeRule.titleHi || '')}"></div>
        <div class="sjk-ws-pkm-grid">
          <div><label class="sjk-ws-subhead">स्रोत संदर्भ:</label><input type="text" class="sjk-ws-input" data-sjk-p3-rule-field="sourceRef" value="${esc(activeRule.sourceRef || '')}"></div>
          <div><label class="sjk-ws-subhead">उद्गम (Provenance):</label>
            <select class="sjk-ws-select" data-sjk-p3-rule-field="provenance">
              <option value="classical" ${activeRule.provenance === 'classical' ? 'selected' : ''}>शास्त्रीय (Classical)</option>
              <option value="guruji" ${activeRule.provenance === 'guruji' ? 'selected' : ''}>गुरुजी परंपरा (Guruji)</option>
              <option value="custom" ${activeRule.provenance === 'custom' ? 'selected' : ''}>स्वनिर्मित (Custom)</option>
            </select>
          </div>
        </div>
        <div style="margin-top:6px;"><label class="sjk-ws-subhead">शर्त (Condition):</label><textarea class="sjk-ws-notes-area" rows="2" data-sjk-p3-rule-field="conditionHi">${esc(activeRule.conditionHi || '')}</textarea></div>
        <div style="margin-top:6px;"><label class="sjk-ws-subhead">फलादेश (Effect):</label><textarea class="sjk-ws-notes-area" rows="2" data-sjk-p3-rule-field="effectHi">${esc(activeRule.effectHi || '')}</textarea></div>

        <div class="sjk-ws-timeline-box">
          <div class="sjk-ws-subhead">अपवाद / विशेष शर्तें (Exceptions):</div>
          ${exList}
          <div class="sjk-ws-subbar" style="margin-top:4px;">
            <input type="text" class="sjk-ws-input" data-sjk-p3-new-exception placeholder="नया अपवाद लिखें (जैसे: ग्रह अस्त हो तो)…">
            <button type="button" class="button small" data-sjk-p3-action="rule-add-exception">+ अपवाद जोड़ें</button>
          </div>
        </div>
      </div>`;
    })() : '<div class="sjk-ws-empty">संपादन हेतु बाईं सूची से नियम चुनें या नया नियम बनाएँ।</div>';

    const historyHtml = history.slice(0, 6).map(h =>
      `<div class="sjk-ws-tl-row"><span><strong>${esc(h.action || 'edit')}</strong> [${esc(h.ruleId || '—')}] — ${esc(h.noteHi || '')}</span><span class="sjk-ws-muted">${esc(fmtDateIso(h.at))}</span></div>`
    ).join('') || '<div class="sjk-ws-muted">अभी कोई परिवर्तन इतिहास दर्ज नहीं है।</div>';

    return `<div class="sjk-p3-panel" data-sjk-p3-panel="rules">
      <div class="sjk-ws-subbar">
        <input type="text" class="sjk-ws-input" data-sjk-p3-rule-search placeholder="सूत्र खोजें (ID, शीर्षक, स्रोत)…" value="${esc(ctx.ruleQuery || '')}">
        <select class="sjk-ws-select" data-sjk-p3-rule-prov-filter>
          <option value="all" ${filterProv === 'all' ? 'selected' : ''}>सभी स्रोत (${rules.length})</option>
          <option value="classical" ${filterProv === 'classical' ? 'selected' : ''}>शास्त्रीय</option>
          <option value="guruji" ${filterProv === 'guruji' ? 'selected' : ''}>गुरुजी परंपरा</option>
          <option value="custom" ${filterProv === 'custom' ? 'selected' : ''}>स्वनिर्मित</option>
        </select>
        <button type="button" class="button small button-primary" data-sjk-p3-action="rule-new">+ नया नियम</button>
        <button type="button" class="button small" data-sjk-p3-action="rule-export-pack">⬇ पैक निर्यात JSON</button>
      </div>

      <div class="sjk-ws-book-split">
        <div class="sjk-ws-book-toc">${listHtml}</div>
        ${editorHtml}
      </div>

      <div class="sjk-ws-inline-drawer" style="margin-top:8px;">
        <div class="sjk-ws-subhead">रूल पैक आयात (Rule Pack Import JSON):</div>
        <div class="sjk-ws-subbar">
          <textarea class="sjk-ws-notes-area" rows="2" data-sjk-p3-rule-import-json placeholder='[{"id":"CUSTOM-1","titleHi":"...","conditionHi":"...","effectHi":"..."}]'></textarea>
          <button type="button" class="button small" data-sjk-p3-action="rule-import-pack">⬆ JSON आयात</button>
        </div>
        <div class="sjk-ws-subhead" style="margin-top:6px;">परिवर्तन इतिहास (Change History):</div>
        ${historyHtml}
      </div>
    </div>`;
  }

  // ==================== PANEL 3: 16-VARGA MATRIX, AVASTHA, STRENGTH & CONFIGURABLE TABLE ====================
  function renderShodashvargaStrengthPanel(ctx = {}) {
    const chart = ctx.chart || null;
    if (!chart || !chart.lagna) {
      return '<div class="sjk-ws-empty">षोडशवर्ग एवं बल विश्लेषण हेतु पहले एक वैध कुंडली चुनें।</div>';
    }
    const prefs = ctx.tablePrefs ? { ...DEFAULT_TABLE_PREFS, ...ctx.tablePrefs, columns: { ...DEFAULT_TABLE_PREFS.columns, ...(ctx.tablePrefs.columns || {}) } } : loadTablePrefs();
    const pTable = global.SjkAstroAnalysis?.buildPlanetaryTable?.(chart) || [];
    const bhavas = global.SjkAstroAnalysis?.analyze12Bhavas?.(chart) || [];
    const sb = chart.shadbala?.planets || chart.shadbala || null;
    const vargas = chart.vargas || {};

    // 1. Full 16-Varga Matrix (D1..D60) with Vargottama & Vargesh badges
    const vargaRows = ['Asc', ...PLANET_CODES_9].map(code => {
      const d1Sign = code === 'Asc' ? Number(chart.lagna?.signNum) : Number(chart.planets?.[code]?.signNum);
      const d9Sign = code === 'Asc' ? Number(vargas?.D9?.lagnaSignNum) : Number(vargas?.D9?.planets?.[code]?.signNum);
      const isVargottama = Number.isFinite(d1Sign) && Number.isFinite(d9Sign) && d1Sign === d9Sign;
      const vStrength = code === 'Asc' ? { dignifiedCount: 0, availableCount: 0, amshaTitle: '' } : computeVargaStrengthBadge(code, chart);
      const cells = SHODASHVARGA_CODES.map(vc => {
        const sNum = vc === 'D1'
          ? d1Sign
          : (code === 'Asc' ? Number(vargas?.[vc]?.lagnaSignNum) : Number(vargas?.[vc]?.planets?.[code]?.signNum));
        if (!Number.isFinite(sNum) || sNum < 1 || sNum > 12) return '<td>—</td>';
        const isStrong = code !== 'Asc' && (EXALT_SIGN[code] === sNum || (OWN_SIGNS[code] || []).includes(sNum));
        return `<td class="${isStrong ? 'is-strong' : ''}" title="${esc(vc)}: ${esc(SIGN_NAMES_HI[sNum])}">${esc(SIGN_SHORT_HI[sNum])}</td>`;
      }).join('');
      const badgeHtml = `${isVargottama ? ' <span class="sjk-ws-pill ok" title="वर्गोत्तम">V</span>' : ''}${vStrength.dignifiedCount >= 2 ? ` <span class="sjk-ws-pill info" title="${esc(vStrength.amshaTitle)}">वर्ग:${vStrength.dignifiedCount}</span>` : ''}`;
      return `<tr><td><strong>${esc(PLANET_META[code]?.nameHi || code)}</strong>${badgeHtml}</td>${cells}</tr>`;
    }).join('');

    // 2. Planetary Avasthas
    const avasthaRows = PLANET_CODES_9.map(code => {
      const p = chart.planets?.[code];
      if (!p) return '';
      const av = computePlanetaryAvastha(code, p);
      return `<tr><td><strong>${esc(PLANET_META[code].nameHi)}</strong></td><td>${esc(SIGN_NAMES_HI[p.signNum] || '—')}</td><td>${esc(av.baladi)}</td><td><span class="sjk-ws-pill ${av.jagradadi === 'जाग्रत' ? 'ok' : (av.jagradadi === 'सुषुप्त' ? 'warn' : 'info')}">${esc(av.jagradadi)}</span></td><td>${esc(av.deeptadi)}</td></tr>`;
    }).filter(Boolean).join('');

    // 3. Shadbala / Bhava Bala / Ashtakavarga summary
    const sbRows = PLANET_CODES_7.map(code => {
      const it = sb?.[code];
      const rupas = Number.isFinite(Number(it?.totalRupas)) ? Number(it.totalRupas).toFixed(2)
        : (Number.isFinite(Number(it?.rupas)) ? Number(it.rupas).toFixed(2) : '—');
      const pctNum = Number.isFinite(Number(it?.percentOfRequired)) ? Math.round(Number(it.percentOfRequired))
        : (Number.isFinite(Number(it?.ratio)) ? Math.round(Number(it.ratio) * 100) : null);
      const strong = pctNum != null && pctNum >= 100;
      return `<tr><td><strong>${esc(PLANET_META[code].nameHi)}</strong></td><td>${esc(rupas)}</td><td><span class="sjk-ws-pill ${strong ? 'ok' : 'warn'}">${pctNum != null ? pctNum + '%' : '—'}</span></td><td>${it?.rank ? '#' + esc(it.rank) : '—'}</td></tr>`;
    }).join('');

    const bhavaBalaMap = chart.bhavaBala || {};
    const savGrid = (bhavas.length ? bhavas : Array.from({ length: 12 }, (_, i) => ({ house: i + 1, savBindus: chart.ashtakavarga?.sav?.[i] ?? null }))).map(b => {
      const bb = bhavaBalaMap[b.house] || bhavaBalaMap['H' + b.house] || null;
      const bbStr = bb?.rupas ? ` · ${Number(bb.rupas).toFixed(1)}R` : '';
      return `<span class="sjk-ws-sav-chip ${(b.savBindus || 0) >= 28 ? 'ok' : ''}" data-sjk-inspect-house="${b.house}">H${b.house}: <strong>${b.savBindus != null ? esc(b.savBindus) : '—'}</strong>${esc(bbStr)}</span>`;
    }).join('');

    // 4. Configurable Planetary Table (column toggles + North/South style + font/color prefs)
    const activeCols = PLANETARY_TABLE_COLUMNS.filter(c => prefs.columns[c.key] !== false);
    const colTogglesHtml = PLANETARY_TABLE_COLUMNS.map(c =>
      `<label class="sjk-ws-chip ${prefs.columns[c.key] !== false ? 'active' : ''}"><input type="checkbox" data-sjk-p3-col-toggle="${esc(c.key)}" ${prefs.columns[c.key] !== false ? 'checked' : ''}> ${esc(c.labelHi)}</label>`
    ).join('');

    const fallbackRows = pTable.length ? pTable : PLANET_CODES_9.map(code => {
      const p = chart.planets?.[code];
      if (!p) return null;
      const h = Number(p.houseNumber) || houseFrom(chart.lagna.signNum, p.signNum) || '—';
      return {
        code, nameHi: PLANET_META[code].nameHi, signHi: SIGN_NAMES_HI[p.signNum] || '—',
        dms: p.dms || fmtDmsFromDeg(p.degInSign), nakshatraHi: p.nakshatraHi || '—',
        house: h, lordship: getRuledHouses(chart.lagna.signNum, code),
        dignity: { labelHi: p.dignity?.labelHi || '—' },
        aspects: getAspectsCast(h, code), conjuncts: [], retrograde: Boolean(p.retrograde), combust: Boolean(p.combust)
      };
    }).filter(Boolean);

    const cfgRowsHtml = fallbackRows.map(r => {
      const pRaw = chart.planets?.[r.code];
      const av = r.code === 'Asc' ? { baladi: '—', jagradadi: '—', deeptadi: '—' } : computePlanetaryAvastha(r.code, pRaw);
      const sbItem = sb?.[r.code];
      const sbVal = Number.isFinite(Number(sbItem?.totalRupas)) ? Number(sbItem.totalRupas).toFixed(2) : '—';
      const cells = activeCols.map(c => {
        if (c.key === 'sign') return `<td>${esc(r.signHi)}</td>`;
        if (c.key === 'dms') return `<td>${esc(r.dms)}</td>`;
        if (c.key === 'nakshatra') return `<td>${esc(r.nakshatraHi)}</td>`;
        if (c.key === 'house') return `<td>H${esc(r.house)}</td>`;
        if (c.key === 'lordship') return `<td>${r.lordship?.length ? r.lordship.map(h => 'H' + h).join(', ') : '—'}</td>`;
        if (c.key === 'dignity') return `<td>${esc(r.dignity?.labelHi || '—')}</td>`;
        if (c.key === 'avastha') return `<td>${esc(av.baladi)} / ${esc(av.jagradadi)}</td>`;
        if (c.key === 'aspects') return `<td>${r.aspects?.length ? r.aspects.map(h => 'H' + h).join(', ') : '—'}</td>`;
        if (c.key === 'conjuncts') return `<td>${r.conjuncts?.length ? esc(r.conjuncts.join(', ')) : '—'}</td>`;
        if (c.key === 'shadbala') return `<td>${esc(sbVal)}</td>`;
        return '<td>—</td>';
      }).join('');
      return `<tr class="sjk-ws-click-row" data-sjk-inspect-planet="${esc(r.code)}"><td><strong>${esc(r.nameHi)}</strong>${r.retrograde ? ' (व)' : ''}${r.combust ? ' (अ)' : ''}</td>${cells}</tr>`;
    }).join('');

    return `<div class="sjk-p3-panel sjk-p3-font-${esc(prefs.fontSize)} sjk-p3-color-${esc(prefs.colorScheme)}" data-sjk-p3-panel="varga-bala">
      <div class="sjk-ws-subbar">
        <span><strong>शैली व दृश्य प्राथमिकताएँ:</strong></span>
        <div class="sjk-ws-style-toggle">
          <button type="button" class="${prefs.chartStyle === 'north' ? 'active' : ''}" data-sjk-p3-pref-style="north">उत्तर भारतीय</button>
          <button type="button" class="${prefs.chartStyle === 'south' ? 'active' : ''}" data-sjk-p3-pref-style="south">दक्षिण भारतीय</button>
        </div>
        <select class="sjk-ws-select" data-sjk-p3-pref-font title="फ़ॉन्ट आकार">
          <option value="compact" ${prefs.fontSize === 'compact' ? 'selected' : ''}>फ़ॉन्ट: सघन</option>
          <option value="normal" ${prefs.fontSize === 'normal' ? 'selected' : ''}>फ़ॉन्ट: सामान्य</option>
          <option value="large" ${prefs.fontSize === 'large' ? 'selected' : ''}>फ़ॉन्ट: बड़ा</option>
        </select>
        <select class="sjk-ws-select" data-sjk-p3-pref-color title="रंग शैली">
          <option value="parashara" ${prefs.colorScheme === 'parashara' ? 'selected' : ''}>रंग: पराशर पारंपरिक</option>
          <option value="saffron" ${prefs.colorScheme === 'saffron' ? 'selected' : ''}>रंग: केसरिया</option>
          <option value="slate" ${prefs.colorScheme === 'slate' ? 'selected' : ''}>रंग: स्लेट आधुनिक</option>
          <option value="high-contrast" ${prefs.colorScheme === 'high-contrast' ? 'selected' : ''}>रंग: उच्च कंट्रास्ट</option>
        </select>
      </div>

      <div class="sjk-ws-subhead">1. संपूर्ण षोडशवर्ग तालिका (16-Varga Matrix: D1..D60 · V = वर्गोत्तम, वर्ग = उच्च/स्वगृही वर्ग संख्या):</div>
      <div class="sjk-ws-table-wrap"><table class="sjk-ws-table sjk-ws-compact-tbl"><thead><tr><th>ग्रह / बैज</th>${SHODASHVARGA_CODES.map(vc => `<th>${vc}</th>`).join('')}</tr></thead><tbody>${vargaRows}</tbody></table></div>

      <div class="sjk-ws-pkm-grid" style="margin-top:8px;">
        <div>
          <div class="sjk-ws-subhead">2. ग्रह अवस्थाएँ (बालादि / जाग्रदादि / दीप्तादि):</div>
          <div class="sjk-ws-table-wrap"><table class="sjk-ws-table sjk-ws-compact-tbl"><thead><tr><th>ग्रह</th><th>राशि</th><th>बालादि</th><th>जाग्रदादि</th><th>दीप्तादि</th></tr></thead><tbody>${avasthaRows}</tbody></table></div>
        </div>
        <div>
          <div class="sjk-ws-subhead">3. षड्बल, भावबल व सर्वाष्टकवर्ग (SAV):</div>
          <div class="sjk-ws-table-wrap"><table class="sjk-ws-table sjk-ws-compact-tbl"><thead><tr><th>ग्रह</th><th>रूपा</th><th>बल %</th><th>रैंक</th></tr></thead><tbody>${sbRows}</tbody></table></div>
          <div class="sjk-ws-sav-grid" style="margin-top:6px;">${savGrid}</div>
        </div>
      </div>

      <div class="sjk-ws-subhead" style="margin-top:8px;">4. अनुकूलनीय ग्रह तालिका (Configurable Planetary Table):</div>
      <div class="sjk-ws-tpl-strip">${colTogglesHtml}</div>
      <div class="sjk-ws-table-wrap"><table class="sjk-ws-table"><thead><tr><th>ग्रह</th>${activeCols.map(c => `<th>${esc(c.labelHi)}</th>`).join('')}</tr></thead><tbody>${cfgRowsHtml}</tbody></table></div>
    </div>`;
  }

  // ==================== PANEL 4: INTERACTIVE DASHA & GOCHAR TIMING ====================
  function renderDashaTimingPanel(ctx = {}) {
    const chart = ctx.chart || null;
    if (!chart || !chart.lagna) {
      return '<div class="sjk-ws-empty">दशा एवं गोचर समयरेखा हेतु पहले एक वैध कुंडली चुनें।</div>';
    }
    const fromDate = ctx.fromDate || '';
    const toDate = ctx.toDate || '';
    const fromMs = fromDate ? new Date(fromDate).getTime() : null;
    const toMs = toDate ? new Date(toDate).getTime() : null;
    const expandedMd = ctx.expandedMdIdx != null ? Number(ctx.expandedMdIdx) : null;
    const expandedAd = ctx.expandedAdKey || null;
    const nowMs = ctx.nowMs || Date.now();

    const mds = Array.isArray(chart.dasha?.mahadashas) ? chart.dasha.mahadashas
      : (Array.isArray(chart.vimshottari?.mahadashas) ? chart.vimshottari.mahadashas : []);

    const filteredMds = mds.map((md, idx) => ({ md, idx })).filter(({ md }) => {
      const s = new Date(md.startUtc || md.start || 0).getTime();
      const e = new Date(md.endUtc || md.end || 0).getTime();
      if (Number.isFinite(fromMs) && Number.isFinite(e) && e < fromMs) return false;
      if (Number.isFinite(toMs) && Number.isFinite(s) && s > toMs) return false;
      return true;
    });

    const dashaNow = ctx.dashaNow || global.ParasharaWorkstation?.resolveCurrentDasha?.(chart, nowMs) || {};
    const activeMdCode = dashaNow.md?.lordCode || null;
    const activeAdCode = dashaNow.ad?.lordCode || null;

    const mdListHtml = filteredMds.length ? filteredMds.map(({ md, idx }) => {
      const sMs = new Date(md.startUtc || md.start || 0).getTime();
      const eMs = new Date(md.endUtc || md.end || 0).getTime();
      const isNow = Number.isFinite(sMs) && Number.isFinite(eMs) && nowMs >= sMs && nowMs <= eMs;
      const isOpen = expandedMd === idx || (expandedMd == null && isNow);
      const ads = Array.isArray(md.antardashas) ? md.antardashas : [];
      const adHtml = isOpen && ads.length ? ads.map((ad, ai) => {
        const adKey = `${idx}:${ai}`;
        const adOpen = expandedAd === adKey;
        const pds = Array.isArray(ad.pratyantardashas) ? ad.pratyantardashas : [];
        const pdHtml = adOpen && pds.length ? `<div class="sjk-ws-derived-box">${pds.map(pd =>
          `<span class="sjk-ws-chip">${esc(pd.lordHi || PLANET_META[pd.lordCode]?.nameHi || pd.lordCode)} (${esc(fmtDateIso(pd.startUtc || pd.start))} – ${esc(fmtDateIso(pd.endUtc || pd.end))})</span>`
        ).join(' ')}</div>` : '';
        return `<div class="sjk-ws-ad-row">
          <button type="button" class="sjk-ws-link-title" data-sjk-p3-ad="${esc(adKey)}">${adOpen ? '▾' : '▸'} ${esc(ad.lordHi || PLANET_META[ad.lordCode]?.nameHi || ad.lordCode)} AD</button>
          <span>${esc(fmtDateIso(ad.startUtc || ad.start))} – ${esc(fmtDateIso(ad.endUtc || ad.end))}</span>
        </div>${pdHtml}`;
      }).join('') : '';

      return `<div class="sjk-ws-md-row ${isNow ? 'is-selected' : ''}">
        <button type="button" class="sjk-ws-link-title" data-sjk-p3-md="${idx}">${isOpen ? '▾' : '▸'} ${esc(md.lordHi || PLANET_META[md.lordCode]?.nameHi || md.lordCode)} महादशा${isNow ? ' ★' : ''}</button>
        <span>${esc(fmtDateIso(md.startUtc || md.start))} – ${esc(fmtDateIso(md.endUtc || md.end))}</span>
      </div>${adHtml}`;
    }).join('') : '<div class="sjk-ws-empty">चयनित तिथि सीमा में कोई महादशा अवधि नहीं मिली।</div>';

    // Saturn / Jupiter / Rahu / Ketu Gochar Overlay + Double Transit + Dasha-Transit Agreement
    const tpMap = ctx.gocharData?.transitChart?.planets || ctx.gocharPlanets || {};
    const lagnaSign = Number(chart.lagna?.signNum) || null;
    const moonSign = Number(chart.planets?.Mo?.signNum) || null;
    const slowPlanets = ['Sa', 'Ju', 'Ra', 'Ke'];
    const saturnHouses = new Set();
    const jupiterHouses = new Set();

    const gocharRows = slowPlanets.map(code => {
      const tp = tpMap[code];
      if (!tp || !Number.isFinite(Number(tp.signNum))) {
        return `<tr><td><strong>${esc(PLANET_META[code].nameHi)}</strong></td><td>—</td><td>—</td><td>—</td><td>—</td></tr>`;
      }
      const hLagna = houseFrom(lagnaSign, tp.signNum);
      const hMoon = houseFrom(moonSign, tp.signNum);
      const aspHouses = hLagna ? [hLagna, ...getAspectsCast(hLagna, code)] : [];
      if (code === 'Sa') aspHouses.forEach(h => saturnHouses.add(h));
      if (code === 'Ju') aspHouses.forEach(h => jupiterHouses.add(h));
      return `<tr><td><strong>${esc(PLANET_META[code].nameHi)}</strong></td><td>${esc(SIGN_NAMES_HI[tp.signNum] || '—')} ${esc(tp.dms || '')}</td><td>H${esc(hLagna || '—')}</td><td>H${esc(hMoon || '—')}</td><td>${aspHouses.map(h => 'H' + h).join(', ')}</td></tr>`;
    }).join('');

    const doubleTransitHouses = [...saturnHouses].filter(h => jupiterHouses.has(h)).sort((a, b) => a - b);
    const mdRuled = activeMdCode && lagnaSign ? getRuledHouses(lagnaSign, activeMdCode) : [];
    const adRuled = activeAdCode && lagnaSign ? getRuledHouses(lagnaSign, activeAdCode) : [];
    const agreedHouses = doubleTransitHouses.filter(h => mdRuled.includes(h) || adRuled.includes(h));

    const agreementBadge = agreedHouses.length
      ? `<span class="sjk-ws-pill ok">उच्च दशा-गोचर समन्वय (${agreedHouses.map(h => 'H' + h).join(', ')})</span>`
      : (doubleTransitHouses.length
        ? `<span class="sjk-ws-pill info">द्वि-गोचर सक्रिय (${doubleTransitHouses.map(h => 'H' + h).join(', ')})</span>`
        : '<span class="sjk-ws-pill">गोचर डेटा प्रतीक्षित</span>');

    return `<div class="sjk-p3-panel" data-sjk-p3-panel="dasha-timing">
      <div class="sjk-ws-subbar">
        <label>तिथि सीमा:</label>
        <input type="date" class="sjk-ws-date-input" data-sjk-p3-dasha-from value="${esc(fromDate)}">
        <span>से</span>
        <input type="date" class="sjk-ws-date-input" data-sjk-p3-dasha-to value="${esc(toDate)}">
        <button type="button" class="button small button-primary" data-sjk-p3-action="dasha-filter-apply">फ़िल्टर</button>
        <button type="button" class="button small" data-sjk-p3-action="dasha-filter-reset">सभी</button>
      </div>

      <div class="sjk-ws-verdict-bar">
        <span><strong>द्वि-गोचर (शनि+गुरु):</strong> ${doubleTransitHouses.length ? doubleTransitHouses.map(h => 'H' + h).join(', ') : '—'}</span>
        ${agreementBadge}
      </div>

      <div class="sjk-ws-pkm-grid">
        <div>
          <div class="sjk-ws-subhead">विंशोत्तरी दशा समयरेखा (MD / AD / PD):</div>
          <div class="sjk-ws-scroll-pane">${mdListHtml}</div>
        </div>
        <div>
          <div class="sjk-ws-subhead">शनि / गुरु / राहु / केतु गोचर आवरण (${esc(ctx.gocharData?.date || 'वर्तमान')}):</div>
          <div class="sjk-ws-table-wrap"><table class="sjk-ws-table sjk-ws-compact-tbl"><thead><tr><th>गोचर ग्रह</th><th>राशि / अंश</th><th>लग्न से</th><th>चन्द्र से</th><th>प्रभावित भाव</th></tr></thead><tbody>${gocharRows}</tbody></table></div>
          <div class="sjk-ws-derived-box" style="margin-top:6px;">
            <strong>दशा-गोचर समन्वय:</strong> MD (${esc(PLANET_META[activeMdCode]?.nameHi || '—')}: ${mdRuled.map(h => 'H' + h).join(', ') || '—'}) · AD (${esc(PLANET_META[activeAdCode]?.nameHi || '—')}: ${adRuled.map(h => 'H' + h).join(', ') || '—'})
          </div>
        </div>
      </div>
    </div>`;
  }

  // ==================== PANEL 5: CALC AUDIT, NON-DESTRUCTIVE BTR, PL 9.0 COMPARE & BACKUP ====================
  function parsePl9ReferenceInput(rawText) {
    const out = {};
    if (!rawText) return out;
    const trimmed = String(rawText).trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        for (const [k, v] of Object.entries(parsed)) {
          const num = Number(v);
          if (Number.isFinite(num)) out[k] = num;
        }
        return out;
      } catch (_) {}
    }
    const nameMap = {
      asc: 'Asc', lagna: 'Asc', लग्न: 'Asc',
      su: 'Su', sun: 'Su', सूर्य: 'Su',
      mo: 'Mo', moon: 'Mo', चन्द्र: 'Mo',
      ma: 'Ma', mars: 'Ma', मंगल: 'Ma',
      me: 'Me', mercury: 'Me', बुध: 'Me',
      ju: 'Ju', jupiter: 'Ju', गुरु: 'Ju',
      ve: 'Ve', venus: 'Ve', शुक्र: 'Ve',
      sa: 'Sa', saturn: 'Sa', शनि: 'Sa',
      ra: 'Ra', rahu: 'Ra', राहु: 'Ra',
      ke: 'Ke', ketu: 'Ke', केतु: 'Ke'
    };
    trimmed.split(/\r?\n/).forEach(line => {
      const clean = line.trim();
      if (!clean) return;
      const m = clean.match(/^([A-Za-z\u0900-\u097F]+)\s*[:=\-,\s]\s*([0-9]+(?:\.[0-9]+)?)/);
      if (!m) return;
      const code = nameMap[m[1].toLowerCase()];
      const val = Number(m[2]);
      if (code && Number.isFinite(val)) out[code] = ((val % 360) + 360) % 360;
    });
    return out;
  }

  function computeBtrSensitivityRows(chart, rec, stepMinutes = 5, countEachSide = 3, customCalc = null) {
    const baseLon = parseLongitudeDeg(chart?.lagna);
    const offsets = [];
    for (let i = -countEachSide; i <= countEachSide; i++) offsets.push(i * stepMinutes);
    const baseTimeStr = String(rec?.birth_time || '12:00');
    const tm = baseTimeStr.match(/(\d{1,2}):(\d{2})/);
    const baseMinOfDay = tm ? (Number(tm[1]) * 60 + Number(tm[2])) : 720;

    return offsets.map(minOffset => {
      if (typeof customCalc === 'function') {
        return customCalc(minOffset, chart, rec);
      }
      // Non-destructive sidereal Lagna sensitivity (~0.2507 deg/min average)
      const shiftDeg = minOffset * 0.250684;
      const adjLon = baseLon != null ? ((baseLon + shiftDeg) % 360 + 360) % 360 : null;
      const adjSign = adjLon != null ? Math.floor(adjLon / 30) + 1 : null;
      const adjDegInSign = adjLon != null ? (adjLon % 30) : null;
      const origSign = baseLon != null ? Math.floor(baseLon / 30) + 1 : null;
      const d9Sign = adjLon != null ? (Math.floor((adjLon * 9) / 30) % 12) + 1 : null;
      const d10Sign = adjLon != null ? (Math.floor((adjLon * 10) / 30) % 12) + 1 : null;
      const d60Idx = adjLon != null ? Math.floor((adjDegInSign) / 0.5) + 1 : null;
      const totalMin = ((baseMinOfDay + minOffset) % 1440 + 1440) % 1440;
      const timeLabel = `${String(Math.floor(totalMin / 60)).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}`;
      const nearCusp = adjDegInSign != null && (adjDegInSign < 1.0 || adjDegInSign > 29.0);
      return {
        minOffset,
        timeLabel,
        lagnaSignHi: SIGN_NAMES_HI[adjSign] || '—',
        lagnaDms: fmtDmsFromDeg(adjDegInSign),
        signChanged: origSign != null && adjSign !== origSign,
        d9SignHi: SIGN_NAMES_HI[d9Sign] || '—',
        d10SignHi: SIGN_NAMES_HI[d10Sign] || '—',
        d60Part: d60Idx != null ? `भाग ${d60Idx}/60` : '—',
        nearCusp
      };
    });
  }

  function renderCalcAuditAndBtrPanel(ctx = {}) {
    const chart = ctx.chart || null;
    const rec = ctx.rec || {};
    if (!chart || !chart.lagna) {
      return '<div class="sjk-ws-empty">गणना ऑडिट एवं BTR हेतु पहले एक वैध कुंडली चुनें।</div>';
    }
    const meta = chart.meta || chart.settings || {};
    const stepMin = Number(ctx.btrStepMinutes) || 5;
    const btrRows = computeBtrSensitivityRows(chart, rec, stepMin, 3, ctx.btrCalculator);

    const pl9Input = ctx.pl9RawInput || '';
    const toleranceDeg = Number(ctx.pl9ToleranceDeg) || 0.10;
    const refMap = ctx.pl9ReferenceMap || parsePl9ReferenceInput(pl9Input);
    const compareKeys = Object.keys(refMap);
    let passCount = 0;

    const pl9RowsHtml = compareKeys.map(code => {
      const refLon = Number(refMap[code]);
      const oursObj = code === 'Asc' ? chart.lagna : chart.planets?.[code];
      const ourLon = parseLongitudeDeg(oursObj);
      const diff = angularDiffDeg(refLon, ourLon);
      const pass = diff != null && diff <= toleranceDeg;
      if (pass) passCount++;
      return `<tr>
        <td><strong>${esc(PLANET_META[code]?.nameHi || code)}</strong></td>
        <td>${Number.isFinite(refLon) ? refLon.toFixed(4) + '°' : '—'}</td>
        <td>${ourLon != null ? ourLon.toFixed(4) + '°' : '—'}</td>
        <td>${diff != null ? diff.toFixed(4) + '°' : '—'}</td>
        <td><span class="sjk-ws-pill ${pass ? 'ok' : 'warn'}">${pass ? 'PASS ✓' : 'FAIL ✗'}</span></td>
      </tr>`;
    }).join('');

    return `<div class="sjk-p3-panel" data-sjk-p3-panel="audit-btr">
      <div class="sjk-ws-subhead">1. सक्रिय गणना विन्यास (Active Calculation Settings):</div>
      <div class="sjk-ws-derived-box">
        <strong>अयनांश:</strong> ${esc(meta.ayanamshaName || meta.ayanamsha || 'Lahiri (Chitra Paksha)')} ${meta.ayanamshaDeg ? `(${esc(meta.ayanamshaDeg)}°)` : ''} ·
        <strong>भाव पद्धति:</strong> ${esc(meta.houseSystem || 'Whole Sign / Parashari')} ·
        <strong>राहु-केतु:</strong> ${esc(meta.nodeType || 'True Node')} ·
        <strong>जन्म विवरण:</strong> ${esc(rec.birth_date || '—')} ${esc(rec.birth_time || '—')} · ${esc(rec.place_name || '—')}
      </div>

      <div class="sjk-ws-subbar" style="margin-top:8px;">
        <strong>2. जन्म समय संशोधन परीक्षक (Birth Time Rectification Explorer)</strong>
        <span class="sjk-ws-pill ok">गैर-विनाशकारी (Non-Destructive)</span>
        <select class="sjk-ws-select" data-sjk-p3-btr-step>
          <option value="1" ${stepMin === 1 ? 'selected' : ''}>±1 मिनट चरण</option>
          <option value="2" ${stepMin === 2 ? 'selected' : ''}>±2 मिनट चरण</option>
          <option value="5" ${stepMin === 5 ? 'selected' : ''}>±5 मिनट चरण</option>
          <option value="10" ${stepMin === 10 ? 'selected' : ''}>±10 मिनट चरण</option>
        </select>
      </div>
      <div class="sjk-ws-muted" style="margin-bottom:4px;">सूचना: यह तालिका केवल संवेदनशीलता परीक्षण दिखाती है; मूल कुंडली का जन्म समय सुरक्षित व अपरिवर्तित रहता है।</div>
      <div class="sjk-ws-table-wrap"><table class="sjk-ws-table sjk-ws-compact-tbl"><thead><tr><th>अंतर (मिनट)</th><th>परीक्षण समय</th><th>D1 लग्न</th><th>D9 नवमांश</th><th>D10 दशमांश</th><th>D60 षष्ट्यंश</th><th>संवेदनशीलता</th></tr></thead><tbody>
        ${btrRows.map(r => `<tr class="${r.minOffset === 0 ? 'is-selected' : ''}">
          <td><strong>${r.minOffset === 0 ? '0m (मूल)' : (r.minOffset > 0 ? '+' + r.minOffset + 'm' : r.minOffset + 'm')}</strong></td>
          <td>${esc(r.timeLabel)}</td>
          <td>${esc(r.lagnaSignHi)} ${esc(r.lagnaDms)}</td>
          <td>${esc(r.d9SignHi)}</td>
          <td>${esc(r.d10SignHi)}</td>
          <td>${esc(r.d60Part)}</td>
          <td>${r.signChanged ? '<span class="sjk-ws-pill warn">राशि परिवर्तन!</span>' : (r.nearCusp ? '<span class="sjk-ws-pill info">संधि समीप</span>' : '<span class="sjk-ws-pill ok">स्थिर</span>')}</td>
        </tr>`).join('')}
      </tbody></table></div>

      <div class="sjk-ws-inline-drawer" style="margin-top:10px;">
        <div class="sjk-ws-subbar">
          <strong>3. Parashara Light 9.0 संदर्भ तुलना (Reference Comparison)</strong>
          <select class="sjk-ws-select" data-sjk-p3-pl9-tol>
            <option value="0.05" ${toleranceDeg === 0.05 ? 'selected' : ''}>सहनशीलता: ±0.05°</option>
            <option value="0.1" ${toleranceDeg === 0.1 ? 'selected' : ''}>सहनशीलता: ±0.10°</option>
            <option value="0.25" ${toleranceDeg === 0.25 ? 'selected' : ''}>सहनशीलता: ±0.25°</option>
          </select>
          <button type="button" class="button small button-primary" data-sjk-p3-action="pl9-compare">⚖ तुलना चलाएँ</button>
        </div>
        <textarea class="sjk-ws-notes-area" rows="3" data-sjk-p3-pl9-input placeholder="Parashara Light 9.0 अंश पेस्ट करें (जैसे:&#10;Asc: 105.24&#10;Su: 218.50&#10;Mo: 42.10)">${esc(pl9Input)}</textarea>
        ${compareKeys.length ? `<div class="sjk-ws-verdict-bar" style="margin-top:6px;"><span><strong>परिणाम:</strong> ${passCount}/${compareKeys.length} ग्रह सहनशीलता (±${toleranceDeg}°) के भीतर</span><span class="sjk-ws-pill ${passCount === compareKeys.length ? 'ok' : 'warn'}">${passCount === compareKeys.length ? 'ALL PASS' : 'CHECK DIFF'}</span></div>
          <div class="sjk-ws-table-wrap"><table class="sjk-ws-table sjk-ws-compact-tbl"><thead><tr><th>ग्रह</th><th>PL 9.0 संदर्भ</th><th>SJK (हमारा)</th><th>अंतर (Δ)</th><th>स्थिति</th></tr></thead><tbody>${pl9RowsHtml}</tbody></table></div>` : ''}
      </div>

      <div class="sjk-ws-inline-drawer" style="margin-top:10px;">
        <div class="sjk-ws-subbar">
          <strong>4. ओवरले बैकअप एवं पुनर्स्थापन (Overlay Backup / Restore)</strong>
          <div class="sjk-ws-inline-controls">
            <button type="button" class="button small button-primary" data-sjk-p3-action="overlay-export">⬇ बैकअप निर्यात JSON</button>
            <button type="button" class="button small" data-sjk-p3-action="overlay-import">⬆ बैकअप पुनर्स्थापित करें</button>
          </div>
        </div>
        <textarea class="sjk-ws-notes-area" rows="2" data-sjk-p3-overlay-json placeholder="पुनर्स्थापित करने हेतु SJK Phase 3 Overlay Backup JSON यहाँ पेस्ट करें…"></textarea>
      </div>
    </div>`;
  }

  // ==================== REPORT TEMPLATE EDITOR RENDERER ====================
  function renderReportTemplateEditor(ctx = {}) {
    const templates = getReportTemplates();
    const activeTpl = templates.find(t => t.id === ctx.selectedTemplateId) || templates[0];
    const tplOpts = templates.map(t => `<option value="${esc(t.id)}" ${t.id === activeTpl.id ? 'selected' : ''}>${esc(t.nameHi)}</option>`).join('');
    const secRows = (activeTpl.sections || []).map((s, idx) => `<tr>
      <td>${idx + 1}</td>
      <td><input type="text" class="sjk-ws-input" data-sjk-p3-tpl-sec-label="${esc(s.id)}" value="${esc(s.labelHi)}"></td>
      <td><input type="checkbox" data-sjk-p3-tpl-sec-vis="${esc(s.id)}" ${s.visible !== false ? 'checked' : ''}></td>
      <td>
        <button type="button" class="button small" data-sjk-p3-tpl-move="up:${esc(s.id)}">↑</button>
        <button type="button" class="button small" data-sjk-p3-tpl-move="down:${esc(s.id)}">↓</button>
      </td>
    </tr>`).join('');

    return `<div class="sjk-p3-panel" data-sjk-p3-panel="report-templates" data-template-id="${esc(activeTpl.id)}">
      <div class="sjk-ws-subbar">
        <select class="sjk-ws-select" data-sjk-p3-tpl-select>${tplOpts}</select>
        <button type="button" class="button small button-primary" data-sjk-p3-action="tpl-save">💾 टेम्पलेट सहेजें</button>
        <button type="button" class="button small" data-sjk-p3-action="tpl-reset">↺ मूल टेम्पलेट</button>
        <button type="button" class="button small" data-sjk-p3-action="tpl-build-report">📄 प्रतिवेदन बनाएँ</button>
      </div>
      <div style="margin-bottom:6px;"><label class="sjk-ws-subhead">प्रतिवेदन शीर्षक:</label><input type="text" class="sjk-ws-input" data-sjk-p3-tpl-heading value="${esc(activeTpl.defaultHeadingHi || '')}"></div>
      <div class="sjk-ws-table-wrap"><table class="sjk-ws-table sjk-ws-compact-tbl"><thead><tr><th>क्रम</th><th>अनुभाग नाम (संपादनीय)</th><th>दिखाएँ</th><th>क्रम बदलें</th></tr></thead><tbody>${secRows}</tbody></table></div>
    </div>`;
  }

  // ==================== OVERLAY BACKUP / RESTORE ====================
  function exportOverlayBackup() {
    const faladeshMap = {};
    try {
      if (typeof localStorage !== 'undefined') {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith(STORAGE_KEYS.FALADESH)) {
            faladeshMap[k] = safeGet(k, null);
          }
        }
      }
    } catch (_) {}
    return {
      schema: 'sjk-phase3-overlay-backup-v1',
      exportedAt: new Date().toISOString(),
      rules: safeGet(STORAGE_KEYS.RULES, []),
      ruleHistory: safeGet(STORAGE_KEYS.RULE_HISTORY, []),
      tablePrefs: loadTablePrefs(),
      reportTemplates: safeGet(STORAGE_KEYS.REPORT_TEMPLATES, {}),
      faladesh: faladeshMap
    };
  }

  function importOverlayBackup(jsonOrObj) {
    const data = typeof jsonOrObj === 'string' ? JSON.parse(jsonOrObj) : jsonOrObj;
    if (!data || data.schema !== 'sjk-phase3-overlay-backup-v1') {
      return { ok: false, error: 'अमान्य बैकअप प्रारूप (Invalid schema)' };
    }
    if (Array.isArray(data.rules)) safeSet(STORAGE_KEYS.RULES, data.rules);
    if (Array.isArray(data.ruleHistory)) safeSet(STORAGE_KEYS.RULE_HISTORY, data.ruleHistory);
    if (data.tablePrefs) safeSet(STORAGE_KEYS.TABLE_PREFS, data.tablePrefs);
    if (data.reportTemplates) safeSet(STORAGE_KEYS.REPORT_TEMPLATES, data.reportTemplates);
    if (data.faladesh && typeof data.faladesh === 'object') {
      for (const [k, v] of Object.entries(data.faladesh)) {
        if (k.startsWith(STORAGE_KEYS.FALADESH)) safeSet(k, v);
      }
    }
    return { ok: true, restoredAt: new Date().toISOString() };
  }

  // ==================== DELEGATED EVENT BINDER ====================
  function bindPhase3PanelEvents(container, opts = {}) {
    if (!container || typeof container.addEventListener !== 'function') return;
    container._sjkP3Opts = opts;
    if (container.__sjkP3Bound) return;
    container.__sjkP3Bound = true;

    container.addEventListener('change', (e) => {
      const cur = container._sjkP3Opts || {};
      if (e.target.matches('[data-sjk-p3-col-toggle]')) {
        const key = e.target.getAttribute('data-sjk-p3-col-toggle');
        const next = saveTablePrefs({ columns: { [key]: e.target.checked } });
        cur.onTablePrefsChange?.(next);
        cur.onRerender?.();
        return;
      }
      if (e.target.matches('[data-sjk-p3-pref-font]')) {
        const next = saveTablePrefs({ fontSize: e.target.value });
        cur.onTablePrefsChange?.(next); cur.onRerender?.(); return;
      }
      if (e.target.matches('[data-sjk-p3-pref-color]')) {
        const next = saveTablePrefs({ colorScheme: e.target.value });
        cur.onTablePrefsChange?.(next); cur.onRerender?.(); return;
      }
      if (e.target.matches('[data-sjk-p3-rule-prov-filter]')) {
        cur.onRuleFilterChange?.({ provenance: e.target.value }); return;
      }
      if (e.target.matches('[data-sjk-p3-btr-step]')) {
        cur.onBtrStepChange?.(Number(e.target.value) || 5); return;
      }
      if (e.target.matches('[data-sjk-p3-pl9-tol]')) {
        cur.onPl9ToleranceChange?.(Number(e.target.value) || 0.1); return;
      }
      if (e.target.matches('[data-sjk-p3-tpl-select]')) {
        cur.onSelectReportTemplate?.(e.target.value); return;
      }
      if (e.target.matches('[data-sjk-p3-tpl-sec-vis]')) {
        const panel = e.target.closest('[data-template-id]');
        const tplId = panel?.getAttribute('data-template-id');
        if (tplId) {
          toggleTemplateSectionVisibility(tplId, e.target.getAttribute('data-sjk-p3-tpl-sec-vis'), e.target.checked);
          cur.onRerender?.();
        }
      }
    });

    container.addEventListener('input', (e) => {
      const cur = container._sjkP3Opts || {};
      if (e.target.matches('[data-sjk-p3-rule-search]')) {
        cur.onRuleFilterChange?.({ query: e.target.value });
      }
    });

    container.addEventListener('click', (e) => {
      const cur = container._sjkP3Opts || {};

      const topicBtn = e.target.closest('[data-sjk-p3-topic]');
      if (topicBtn) { cur.onTopicChange?.(topicBtn.getAttribute('data-sjk-p3-topic')); return; }

      const styleBtn = e.target.closest('[data-sjk-p3-pref-style]');
      if (styleBtn) {
        const next = saveTablePrefs({ chartStyle: styleBtn.getAttribute('data-sjk-p3-pref-style') });
        cur.onTablePrefsChange?.(next); cur.onRerender?.(); return;
      }

      const selRule = e.target.closest('[data-sjk-p3-select-rule]');
      if (selRule) { cur.onSelectRule?.(selRule.getAttribute('data-sjk-p3-select-rule')); return; }

      const mdBtn = e.target.closest('[data-sjk-p3-md]');
      if (mdBtn) { cur.onToggleMd?.(Number(mdBtn.getAttribute('data-sjk-p3-md'))); return; }

      const adBtn = e.target.closest('[data-sjk-p3-ad]');
      if (adBtn) { cur.onToggleAd?.(adBtn.getAttribute('data-sjk-p3-ad')); return; }

      const restoreVer = e.target.closest('[data-sjk-p3-restore-ver]');
      if (restoreVer) {
        const panel = restoreVer.closest('[data-sjk-p3-panel="consultation"]');
        const cid = panel?.getAttribute('data-chart-id') || cur.chartId;
        const tid = panel?.getAttribute('data-topic-id') || cur.topicId || 'marriage';
        const verId = restoreVer.getAttribute('data-sjk-p3-restore-ver');
        const store = loadPersonalFaladesh(cid, tid);
        const found = (store.versions || []).find(v => v.versionId === verId);
        if (found) {
          savePersonalFaladesh(cid, tid, found.fields, 'draft');
          cur.onRerender?.();
        }
        return;
      }

      const delEx = e.target.closest('[data-sjk-p3-del-exception]');
      if (delEx) {
        const box = delEx.closest('[data-sjk-p3-active-rule]');
        const rid = box?.getAttribute('data-sjk-p3-active-rule');
        const idx = Number(delEx.getAttribute('data-sjk-p3-del-exception'));
        const rules = loadRulesStore();
        const r = rules.find(x => x.id === rid);
        if (r && Array.isArray(r.exceptions)) {
          r.exceptions.splice(idx, 1);
          r.isModified = true;
          saveRulesStore(rules, { action: 'remove-exception', ruleId: rid, noteHi: 'अपवाद हटाया गया' });
          cur.onRerender?.();
        }
        return;
      }

      const tplMove = e.target.closest('[data-sjk-p3-tpl-move]');
      if (tplMove) {
        const panel = tplMove.closest('[data-template-id]');
        const tplId = panel?.getAttribute('data-template-id');
        const [dir, secId] = tplMove.getAttribute('data-sjk-p3-tpl-move').split(':');
        if (tplId) { reorderTemplateSection(tplId, secId, dir); cur.onRerender?.(); }
        return;
      }

      const actBtn = e.target.closest('[data-sjk-p3-action]');
      if (!actBtn) return;
      const act = actBtn.getAttribute('data-sjk-p3-action');

      if (act === 'faladesh-save-draft' || act === 'faladesh-save-final') {
        const panel = actBtn.closest('[data-sjk-p3-panel="consultation"]');
        const cid = panel?.getAttribute('data-chart-id') || cur.chartId;
        const tid = panel?.getAttribute('data-topic-id') || cur.topicId || 'marriage';
        const fields = {};
        panel?.querySelectorAll('[data-sjk-p3-faladesh-field]').forEach(el => {
          fields[el.getAttribute('data-sjk-p3-faladesh-field')] = el.value;
        });
        const saved = savePersonalFaladesh(cid, tid, fields, act === 'faladesh-save-final' ? 'final' : 'draft');
        cur.onFaladeshSaved?.(saved, cid, tid);
        cur.onRerender?.();
      } else if (act === 'faladesh-toggle-history') {
        cur.onToggleFaladeshHistory?.();
      } else if (act === 'faladesh-toggle-compare') {
        cur.onToggleFaladeshCompare?.();
      } else if (act === 'rule-new') {
        const rules = loadRulesStore();
        const newId = 'RULE-CUSTOM-' + Date.now().toString(36).toUpperCase();
        rules.unshift({
          id: newId, titleHi: 'नया कस्टम ज्योतिष नियम', topic: 'custom',
          provenance: 'custom', sourceRef: 'व्यक्तिगत शोध',
          conditionHi: '', effectHi: '', exceptions: [], enabled: true, isModified: false
        });
        saveRulesStore(rules, { action: 'create', ruleId: newId, noteHi: 'नया नियम निर्मित' });
        cur.onSelectRule?.(newId);
        cur.onRerender?.();
      } else if (act === 'rule-save' || act === 'rule-duplicate' || act === 'rule-toggle-disable' || act === 'rule-restore' || act === 'rule-add-exception') {
        const box = actBtn.closest('[data-sjk-p3-active-rule]');
        const rid = box?.getAttribute('data-sjk-p3-active-rule');
        const rules = loadRulesStore();
        const r = rules.find(x => x.id === rid);
        if (!r) return;
        if (act === 'rule-save') {
          box.querySelectorAll('[data-sjk-p3-rule-field]').forEach(el => {
            r[el.getAttribute('data-sjk-p3-rule-field')] = el.value;
          });
          r.isModified = true;
          saveRulesStore(rules, { action: 'edit', ruleId: rid, noteHi: r.titleHi });
        } else if (act === 'rule-duplicate') {
          const copy = clone(r);
          copy.id = r.id + '-COPY-' + Date.now().toString(36).slice(-3).toUpperCase();
          copy.titleHi = (copy.titleHi || '') + ' (प्रतिलिपि)';
          copy.provenance = 'custom';
          rules.unshift(copy);
          saveRulesStore(rules, { action: 'duplicate', ruleId: copy.id, noteHi: `प्रतिलिपि: ${rid}` });
          cur.onSelectRule?.(copy.id);
        } else if (act === 'rule-toggle-disable') {
          r.enabled = r.enabled === false;
          saveRulesStore(rules, { action: r.enabled ? 'enable' : 'disable', ruleId: rid, noteHi: r.enabled ? 'सक्रिय' : 'निष्क्रिय' });
        } else if (act === 'rule-restore') {
          const seed = getDefaultSeedRules().find(s => s.id === rid);
          if (seed) Object.assign(r, clone(seed));
          r.isModified = false;
          r.enabled = true;
          saveRulesStore(rules, { action: 'restore', ruleId: rid, noteHi: 'मूल स्थिति पुनर्स्थापित' });
        } else if (act === 'rule-add-exception') {
          const inp = box.querySelector('[data-sjk-p3-new-exception]');
          const val = inp?.value?.trim();
          if (val) {
            r.exceptions = Array.isArray(r.exceptions) ? r.exceptions : [];
            r.exceptions.push(val);
            r.isModified = true;
            saveRulesStore(rules, { action: 'add-exception', ruleId: rid, noteHi: val.slice(0, 60) });
          }
        }
        cur.onRerender?.();
      } else if (act === 'rule-export-pack') {
        const jsonStr = JSON.stringify(loadRulesStore(), null, 2);
        cur.onExportJson?.('sjk-rule-pack.json', jsonStr);
      } else if (act === 'rule-import-pack') {
        const raw = container.querySelector('[data-sjk-p3-rule-import-json]')?.value;
        try {
          const arr = JSON.parse(raw || '[]');
          if (Array.isArray(arr) && arr.length) {
            const existing = loadRulesStore();
            const map = new Map(existing.map(x => [x.id, x]));
            arr.forEach(item => { if (item?.id) map.set(item.id, item); });
            saveRulesStore([...map.values()], { action: 'import-pack', ruleId: 'PACK', noteHi: `${arr.length} नियम आयातित` });
            cur.onRerender?.();
          }
        } catch (_) {}
      } else if (act === 'dasha-filter-apply') {
        const f = container.querySelector('[data-sjk-p3-dasha-from]')?.value || '';
        const t = container.querySelector('[data-sjk-p3-dasha-to]')?.value || '';
        cur.onDashaDateRangeChange?.(f, t);
      } else if (act === 'dasha-filter-reset') {
        cur.onDashaDateRangeChange?.('', '');
      } else if (act === 'pl9-compare') {
        const raw = container.querySelector('[data-sjk-p3-pl9-input]')?.value || '';
        const tol = Number(container.querySelector('[data-sjk-p3-pl9-tol]')?.value) || 0.1;
        cur.onPl9Compare?.(raw, parsePl9ReferenceInput(raw), tol);
      } else if (act === 'overlay-export') {
        const backup = exportOverlayBackup();
        const jsonStr = JSON.stringify(backup, null, 2);
        const ta = container.querySelector('[data-sjk-p3-overlay-json]');
        if (ta) ta.value = jsonStr;
        cur.onExportJson?.('sjk-phase3-overlay-backup.json', jsonStr);
      } else if (act === 'overlay-import') {
        const raw = container.querySelector('[data-sjk-p3-overlay-json]')?.value || '';
        try {
          const res = importOverlayBackup(raw);
          cur.onOverlayRestored?.(res);
          cur.onRerender?.();
        } catch (_) {}
      } else if (act === 'tpl-save') {
        const panel = actBtn.closest('[data-template-id]');
        const tplId = panel?.getAttribute('data-template-id');
        if (!tplId) return;
        const tpl = getReportTemplate(tplId);
        const hInp = panel.querySelector('[data-sjk-p3-tpl-heading]');
        if (hInp && hInp.value.trim()) tpl.defaultHeadingHi = hInp.value.trim();
        panel.querySelectorAll('[data-sjk-p3-tpl-sec-label]').forEach(inp => {
          const sid = inp.getAttribute('data-sjk-p3-tpl-sec-label');
          const sec = tpl.sections.find(s => s.id === sid);
          if (sec && inp.value.trim()) sec.labelHi = inp.value.trim();
        });
        saveReportTemplate(tpl);
        cur.onRerender?.();
      } else if (act === 'tpl-reset') {
        const panel = actBtn.closest('[data-template-id]');
        const tplId = panel?.getAttribute('data-template-id');
        if (tplId) { resetReportTemplate(tplId); cur.onRerender?.(); }
      } else if (act === 'tpl-build-report') {
        const panel = actBtn.closest('[data-template-id]');
        const tplId = panel?.getAttribute('data-template-id');
        if (tplId) cur.onBuildTemplateReport?.(tplId);
      }
    });
  }

  return {
    PHASE3_PANEL_REGISTRY,
    CONSULTATION_TOPICS,
    FALADESH_14_STEPS,
    YOGA_STATUS_META,
    PROVENANCE_META,
    SPECIALIZED_REPORT_TEMPLATES,
    renderConsultationFaladeshPanel,
    renderRuleEditorPanel,
    renderShodashvargaStrengthPanel,
    renderDashaTimingPanel,
    renderCalcAuditAndBtrPanel,
    renderReportTemplateEditor,
    bindPhase3PanelEvents,
    // Helpers for SjkReportBuilder & overlay state
    getReportTemplates,
    getReportTemplate,
    reorderTemplateSection,
    renameTemplateSection,
    toggleTemplateSectionVisibility,
    saveReportTemplate,
    resetReportTemplate,
    buildReportFromTemplate,
    loadPersonalFaladesh,
    savePersonalFaladesh,
    loadTablePrefs,
    saveTablePrefs,
    parsePl9ReferenceInput,
    computeBtrSensitivityRows,
    exportOverlayBackup,
    importOverlayBackup
  };
});
