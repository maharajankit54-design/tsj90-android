'use strict';
/**
 * श्री जी ज्योतिष केंद्र — Tekri Sarkar Jyotish (TSJ 9.0)
 * सिंगल फलादेश कार्यक्षेत्र (Single Faladesh UI)
 * -------------------------------------------------------------------------
 * Zero-confusion, single-screen consultation UI:
 *   - Top Compact Header Bar (Client identity + 1-click PDF / VF 3.0 switch)
 *   - Left Column (~40%): 1-Box Simple Search + 8 Quick Topic Chips +
 *     Clickable North/South Indian Kundli SVG + 12-House Bhava Siddhi Strip
 *   - Right Column (~60%): Strictly 4 Focused Cards for the clicked house:
 *       Card 1: भाव सिद्धि निर्णय एवं 7-स्तंभ स्कोर
 *       Card 2: भाव · भावेश · कारक त्रिक विश्लेषण
 *       Card 3: आज के समय में जातक को क्या बोलें (आधुनिक फलादेश + समय)
 *       Card 4: प्रमाणित शास्त्र एवं किताबी सूत्र (<details>)
 *
 * Pure JS UMD module — ZERO external dependencies, 100% XSS-safe (esc()),
 * ZERO inline event handlers (CSP-compliant delegated addEventListener),
 * 100% CSS-variable themed (Light, Dark, Parashara).
 *
 * Exports:
 *   - window.TsjSingleFaladeshUi (Browser / Electron Renderer)
 *   - module.exports (Node.js / CommonJS)
 */
(function attachTsjSingleFaladeshUi(root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root && typeof root === 'object') {
    root.TsjSingleFaladeshUi = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis, function createTsjSingleFaladeshUi(globalObj) {
  const STYLE_ELEMENT_ID = 'tsj-single-faladesh-ui-styles';
  const CHART_STYLE_STORAGE_KEY = 'tsj_sf_chart_style';
  const EDITED_STORAGE_KEY = 'tsj90_edited_faladesh_v1';

  const EDITABLE_SECTIONS = Object.freeze([
    { key: 'conclusion', num: 1, titleHi: '1. मुख्य निष्कर्ष', subHi: 'परामर्श के समय जातक को सीधे बोलने योग्य मुख्य बातें' },
    { key: 'timing', num: 2, titleHi: '2. सक्रिय दशा-गोचर समय', subHi: 'कब और किस अवधि में इस भाव का मुख्य फल मिलेगा' },
    { key: 'yogasCautions', num: 3, titleHi: '3. शुभ योग व सावधानियाँ', subHi: 'भाव, भावेश, कारक व कर्तरी से बनने वाले सकारात्मक योग एवं सतर्कता' },
    { key: 'remedies', num: 4, titleHi: '4. सरल व्यावहारिक उपाय', subHi: 'सात्त्विक, सरल एवं दैनिक जीवन में अपनाने योग्य उपाय' }
  ]);

  // In-memory mirror for environments without localStorage (e.g. Node tests / SSR)
  let memoryEditedStore = {};

  function normalizeChartKey(chartId) {
    const k = String(chartId || '').trim();
    return k || 'default_chart';
  }

  function readAllEditedStore() {
    try {
      if (globalObj && globalObj.localStorage) {
        const raw = globalObj.localStorage.getItem(EDITED_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            memoryEditedStore = parsed;
            return parsed;
          }
        }
      }
    } catch (_) {}
    return memoryEditedStore && typeof memoryEditedStore === 'object' ? memoryEditedStore : {};
  }

  function writeAllEditedStore(store) {
    memoryEditedStore = store && typeof store === 'object' ? store : {};
    try {
      if (globalObj && globalObj.localStorage) {
        globalObj.localStorage.setItem(EDITED_STORAGE_KEY, JSON.stringify(memoryEditedStore));
      }
    } catch (_) {}
  }

  function getEditedFaladeshForChart(chartId) {
    const key = normalizeChartKey(chartId);
    const all = readAllEditedStore();
    const rawHouses = (all && all[key] && typeof all[key] === 'object') ? all[key] : {};
    const houses = {};
    Object.keys(rawHouses).forEach((hKey) => {
      const entry = rawHouses[hKey];
      if (!entry || typeof entry !== 'object') return;
      const cloned = {};
      if (Array.isArray(entry.conclusion)) cloned.conclusion = entry.conclusion.slice();
      if (Array.isArray(entry.timing)) cloned.timing = entry.timing.slice();
      if (Array.isArray(entry.yogasCautions)) cloned.yogasCautions = entry.yogasCautions.slice();
      if (Array.isArray(entry.remedies)) cloned.remedies = entry.remedies.slice();
      if (entry.updatedAt) cloned.updatedAt = entry.updatedAt;
      if (Object.keys(cloned).length > 0) {
        houses[hKey] = cloned;
      }
    });
    return {
      chartId: key,
      houses,
      hasEdits: Object.keys(houses).length > 0
    };
  }

  function getHouseEdits(chartId, houseNum) {
    const hKey = String(normalizeHouseNum(houseNum));
    const chartEdits = getEditedFaladeshForChart(chartId);
    return chartEdits.houses[hKey] || null;
  }

  function persistSectionEdits(chartId, clientId, houseNum, sectionKey, lines, opts) {
    const cKey = normalizeChartKey(chartId);
    const hNum = normalizeHouseNum(houseNum);
    const hKey = String(hNum);
    const safeClientId = String(clientId || cKey || 'default_client');
    const cleanLines = (Array.isArray(lines) ? lines : [])
      .map((x) => String(x || '').trim())
      .filter(Boolean);

    const all = readAllEditedStore();
    if (!all[cKey] || typeof all[cKey] !== 'object') all[cKey] = {};
    if (!all[cKey][hKey] || typeof all[cKey][hKey] !== 'object') all[cKey][hKey] = {};
    all[cKey][hKey][sectionKey] = cleanLines;
    all[cKey][hKey].updatedAt = new Date().toISOString();
    writeAllEditedStore(all);

    const payload = {
      clientId: safeClientId,
      chartId: cKey,
      house: hNum,
      section: sectionKey,
      lines: cleanLines.slice(),
      ruleId: `SF_H${hNum}_${sectionKey}`,
      action: 'Edit',
      editedText: cleanLines.length > 0 ? cleanLines.join('\n') : '(हटाया गया)',
      updatedAt: all[cKey][hKey].updatedAt
    };

    if (opts && typeof opts.onSaveEdit === 'function') {
      try { opts.onSaveEdit(payload); } catch (_) {}
    }
    const api = (opts && opts.api) || (globalObj && (globalObj.astroAPI || globalObj.astroApi));
    if (api && typeof api.saveFaladeshOverride === 'function') {
      try {
        const res = api.saveFaladeshOverride(payload);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (_) {}
    }
    return payload;
  }

  function clearHouseEdits(chartId, clientId, houseNum, opts) {
    const cKey = normalizeChartKey(chartId);
    const hNum = normalizeHouseNum(houseNum);
    const hKey = String(hNum);
    const safeClientId = String(clientId || cKey || 'default_client');
    const all = readAllEditedStore();
    if (all[cKey] && all[cKey][hKey]) {
      delete all[cKey][hKey];
      if (Object.keys(all[cKey]).length === 0) delete all[cKey];
      writeAllEditedStore(all);
    }
    const payload = {
      clientId: safeClientId,
      chartId: cKey,
      house: hNum,
      reset: true,
      ruleId: `SF_H${hNum}_RESET`,
      action: 'Accept',
      reason: 'reset_house_default',
      updatedAt: new Date().toISOString()
    };
    if (opts && typeof opts.onSaveEdit === 'function') {
      try { opts.onSaveEdit(payload); } catch (_) {}
    }
    const api = (opts && opts.api) || (globalObj && (globalObj.astroAPI || globalObj.astroApi));
    if (api && typeof api.saveFaladeshOverride === 'function') {
      try {
        const res = api.saveFaladeshOverride(payload);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (_) {}
    }
    return payload;
  }

  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const SIGN_LORDS = [
    '', 'Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me',
    'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'
  ];

  const PLANET_META = Object.freeze({
    Su: { code: 'Su', hi: 'सूर्य', shortHi: 'सू', tone: 'fire', naturalMalefic: true },
    Mo: { code: 'Mo', hi: 'चन्द्र', shortHi: 'चं', tone: 'water', naturalMalefic: false },
    Ma: { code: 'Ma', hi: 'मंगल', shortHi: 'मं', tone: 'fire', naturalMalefic: true },
    Me: { code: 'Me', hi: 'बुध', shortHi: 'बु', tone: 'earth', naturalMalefic: false },
    Ju: { code: 'Ju', hi: 'गुरु', shortHi: 'गु', tone: 'gold', naturalMalefic: false },
    Ve: { code: 'Ve', hi: 'शुक्र', shortHi: 'शु', tone: 'water', naturalMalefic: false },
    Sa: { code: 'Sa', hi: 'शनि', shortHi: 'श', tone: 'air', naturalMalefic: true },
    Ra: { code: 'Ra', hi: 'राहु', shortHi: 'रा', tone: 'shadow', naturalMalefic: true },
    Ke: { code: 'Ke', hi: 'केतु', shortHi: 'के', tone: 'shadow', naturalMalefic: true },
    Asc: { code: 'Asc', hi: 'लग्न', shortHi: 'ल', tone: 'gold', naturalMalefic: false }
  });

  const PLANET_ALIAS_MAP = Object.freeze({
    su: 'Su', sun: 'Su', surya: 'Su', 'सूर्य': 'Su', 'सूरज': 'Su',
    mo: 'Mo', moon: 'Mo', chandra: 'Mo', 'चन्द्र': 'Mo', 'चंद्र': 'Mo', 'चन्द्रमा': 'Mo',
    ma: 'Ma', mars: 'Ma', mangal: 'Ma', 'मंगल': 'Ma', 'कुज': 'Ma',
    me: 'Me', mercury: 'Me', budh: 'Me', budha: 'Me', 'बुध': 'Me',
    ju: 'Ju', jupiter: 'Ju', guru: 'Ju', brihaspati: 'Ju', 'गुरु': 'Ju', 'बृहस्पति': 'Ju',
    ve: 'Ve', venus: 'Ve', shukra: 'Ve', 'शुक्र': 'Ve',
    sa: 'Sa', saturn: 'Sa', shani: 'Sa', 'शनि': 'Sa',
    ra: 'Ra', rahu: 'Ra', 'राहु': 'Ra',
    ke: 'Ke', ketu: 'Ke', 'केतु': 'Ke'
  });

  const EXALTATION_SIGN = Object.freeze({
    Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8
  });

  const DEBILITATION_SIGN = Object.freeze({
    Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2
  });

  const OWN_SIGNS = Object.freeze({
    Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8]
  });

  const MOOLTRIKONA_SIGN = Object.freeze({
    Su: 5, Mo: 2, Ma: 1, Me: 6, Ju: 9, Ve: 7, Sa: 11
  });

  const NATURAL_FRIENDS = Object.freeze({
    Su: ['Mo', 'Ma', 'Ju'],
    Mo: ['Su', 'Me'],
    Ma: ['Su', 'Mo', 'Ju'],
    Me: ['Su', 'Ve'],
    Ju: ['Su', 'Mo', 'Ma'],
    Ve: ['Me', 'Sa'],
    Sa: ['Me', 'Ve'],
    Ra: ['Me', 'Ve', 'Sa'],
    Ke: ['Ma', 'Ju', 'Ve']
  });

  const NATURAL_ENEMIES = Object.freeze({
    Su: ['Ve', 'Sa'],
    Mo: [],
    Ma: ['Me'],
    Me: ['Mo'],
    Ju: ['Me', 'Ve'],
    Ve: ['Su', 'Mo'],
    Sa: ['Su', 'Mo', 'Ma'],
    Ra: ['Su', 'Mo', 'Ma'],
    Ke: ['Su', 'Mo']
  });

  const DIGNITY_HI = Object.freeze({
    exalted: 'उच्च',
    mooltrikona: 'मूलत्रिकोण',
    own_sign: 'स्वराशि',
    friendly: 'मित्र राशि',
    neutral: 'सम राशि',
    enemy: 'शत्रु राशि',
    debilitated: 'नीच',
    unknown: 'सामान्य'
  });

  const HOUSE_META = Object.freeze([
    null,
    {
      house: 1, ordinalHi: 'प्रथम भाव', shortHi: 'लग्न', domainHi: 'व्यक्तित्व, स्वास्थ्य एवं जीवन दिशा',
      primaryKaraka: 'Su', secondaryKarakas: ['Mo'], karakaNashayaApplies: false, varga: 'D1',
      defaultRemedy: ['प्रातः उगते सूर्य को ताम्र पात्र से अर्घ्य दें।', 'नियमित प्राणायाम व अनुशासित दिनचर्या रखें।'],
      classicRef: {
        source: 'BPHS', ref: 'अध्याय 12 · श्लोक 1–5',
        shloka: 'लग्नेशे बलसंयुक्ते देहसौख्यं महद्भवेत्।',
        meaning: 'लग्नेश बली और शुभ प्रभाव में होने पर जातक को उत्तम स्वास्थ्य, आत्मविश्वास व यश प्राप्त होता है।'
      }
    },
    {
      house: 2, ordinalHi: 'द्वितीय भाव', shortHi: 'धन', domainHi: 'धन, बचत, कुटुम्ब एवं वाणी',
      primaryKaraka: 'Ju', secondaryKarakas: ['Ve', 'Me'], karakaNashayaApplies: false, varga: 'D2',
      defaultRemedy: ['गुरुवार को पीले फल या चने की दाल का दान करें।', 'वाणी में मधुरता व नियमित बचत का नियम अपनाएँ।'],
      classicRef: {
        source: 'BPHS', ref: 'अध्याय 13 · श्लोक 1–4',
        shloka: 'धनेशे धनभावे वा केन्द्रकोणगते शुभे।',
        meaning: 'द्वितीयेश स्वराशि या केंद्र-त्रिकोण में शुभ युक्त हो तो संचित धन, कुटुम्ब सुख व वाणी प्रभाव बढ़ता है।'
      }
    },
    {
      house: 3, ordinalHi: 'तृतीय भाव', shortHi: 'पराक्रम', domainHi: 'साहस, प्रयास, छोटे भाई-बहन एवं कौशल',
      primaryKaraka: 'Ma', secondaryKarakas: ['Me'], karakaNashayaApplies: true, varga: 'D3',
      defaultRemedy: ['मंगलवार को हनुमान चालीसा का पाठ करें।', 'अधूरे कार्यों को चरणबद्ध ढंग से पूरा करने का अभ्यास करें।'],
      classicRef: {
        source: 'फलदीपिका', ref: 'अध्याय 16 · श्लोक 7',
        shloka: 'सहोदरे बलिनि साहसकीर्तिलाभः।',
        meaning: 'तृतीय भाव और भावेश बली हों तो जातक पराक्रमी, स्व-निर्मित और संवाद-कौशल में निपुण होता है।'
      }
    },
    {
      house: 4, ordinalHi: 'चतुर्थ भाव', shortHi: 'सुख', domainHi: 'माता, मकान, वाहन एवं मानसिक शांति',
      primaryKaraka: 'Mo', secondaryKarakas: ['Ve', 'Ma'], karakaNashayaApplies: false, varga: 'D4',
      defaultRemedy: ['सोमवार को शिवलिंग पर जल व कच्चा दूध अर्पित करें।', 'माता का सम्मान व घर के ईशान कोण को स्वच्छ रखें।'],
      classicRef: {
        source: 'BPHS', ref: 'अध्याय 15 · श्लोक 1–6',
        shloka: 'सुखेशे केन्द्रकोणस्थे गृहवाहनसम्पदः।',
        meaning: 'चतुर्थेश केंद्र या त्रिकोण में बली होने से भूमि, भवन, वाहन और पारिवारिक सुख की प्राप्ति होती है।'
      }
    },
    {
      house: 5, ordinalHi: 'पंचम भाव', shortHi: 'संतान', domainHi: 'संतान, शिक्षा, बुद्धि एवं पूर्वपुण्य',
      primaryKaraka: 'Ju', secondaryKarakas: ['Me'], karakaNashayaApplies: true, varga: 'D7',
      defaultRemedy: ['गुरुवार को विष्णु सहस्रनाम या गायत्री मंत्र का जप करें।', 'विद्यार्थियों को पुस्तक या लेखन सामग्री भेंट करें।'],
      classicRef: {
        source: 'BPHS', ref: 'अध्याय 16 · श्लोक 1–5',
        shloka: 'पुत्रेशे बलसंयुक्ते शुभदृष्टे सुतार्थदम्।',
        meaning: 'पंचमेश बली और शुभ दृष्ट हो तो उत्तम शिक्षा, विवेक, संतान सुख और रचनात्मक सफलता मिलती है।'
      }
    },
    {
      house: 6, ordinalHi: 'षष्ठ भाव', shortHi: 'रोग', domainHi: 'स्वास्थ्य, सेवा, प्रतियोगिता एवं ऋण',
      primaryKaraka: 'Ma', secondaryKarakas: ['Sa'], karakaNashayaApplies: false, varga: 'D6',
      defaultRemedy: ['शनिवार को छाया दान या जरूरतमंद की सेवा करें।', 'अनावश्यक कर्ज व अनियमित खान-पान से दूरी रखें।'],
      classicRef: {
        source: 'फलदीपिका', ref: 'अध्याय 16 · श्लोक 14',
        shloka: 'षष्ठे क्रूरग्रहे जातः शत्रुहन्ता निरोगवान्।',
        meaning: 'षष्ठ भाव में बली ग्रह या शुभ नियंत्रण हो तो जातक प्रतिस्पर्धा, नौकरी व ऋण पर विजय पाता है।'
      }
    },
    {
      house: 7, ordinalHi: 'सप्तम भाव', shortHi: 'विवाह', domainHi: 'विवाह, जीवनसाथी एवं व्यापारिक साझेदारी',
      primaryKaraka: 'Ve', secondaryKarakas: ['Ju'], karakaNashayaApplies: true, varga: 'D9',
      defaultRemedy: ['शुक्रवार को माँ लक्ष्मी या गौ-सेवा करें।', 'संबंधों में स्पष्ट संवाद व पारस्परिक सम्मान को प्राथमिकता दें।'],
      classicRef: {
        source: 'BPHS', ref: 'अध्याय 18 · श्लोक 1–6',
        shloka: 'दाराधिपे केन्द्रगते शुभयुक्ते कलत्रसुखम्।',
        meaning: 'सप्तमेश केंद्र-त्रिकोण में बली और शुक्र/गुरु शुभ स्थित हों तो सुखद वैवाहिक जीवन व स्थिर साझेदारी मिलती है।'
      }
    },
    {
      house: 8, ordinalHi: 'अष्टम भाव', shortHi: 'आयु', domainHi: 'आयु, गूढ़ शोध, उत्तराधिकार एवं परिवर्तन',
      primaryKaraka: 'Sa', secondaryKarakas: ['Ma'], karakaNashayaApplies: false, varga: 'D8',
      defaultRemedy: ['महामृत्युंजय मंत्र का नियमित 11 या 21 बार जप करें।', 'वित्तीय दस्तावेज़, बीमा व वाहन सुरक्षा में सतर्कता रखें।'],
      classicRef: {
        source: 'BPHS', ref: 'अध्याय 19 · श्लोक 1–4',
        shloka: 'रन्ध्रेशे केन्द्रकोणस्थे दीर्घायुः सुखी भवेत्।',
        meaning: 'अष्टमेश स्वराशि या बली हो तो दीर्घायु, शोध-क्षमता और अचानक लाभ/विरासत के अवसर बनते हैं।'
      }
    },
    {
      house: 9, ordinalHi: 'नवम भाव', shortHi: 'भाग्य', domainHi: 'भाग्य, पिता, धर्म एवं उच्च शिक्षा',
      primaryKaraka: 'Ju', secondaryKarakas: ['Su'], karakaNashayaApplies: true, varga: 'D9',
      defaultRemedy: ['पिता व गुरुजनों का आशीर्वाद लें और गुरुवार को मंदिर दर्शन करें।', 'धार्मिक स्वाध्याय या सत्य-आचरण का नियम रखें।'],
      classicRef: {
        source: 'भावार्थ रत्नाकर', ref: 'भाग्य भाव प्रकरण',
        shloka: 'भाग्येशे बलसंयुक्ते भाग्यवृद्धिर्न संशयः।',
        meaning: 'नवमेश और गुरु बली होने पर भाग्य का सशक्त सहयोग, उच्च शिक्षा और धार्मिक-आध्यात्मिक उन्नति होती है।'
      }
    },
    {
      house: 10, ordinalHi: 'दशम भाव', shortHi: 'कर्म', domainHi: 'करियर, पद, प्रतिष्ठा एवं कर्मक्षेत्र',
      primaryKaraka: 'Sa', secondaryKarakas: ['Su', 'Me', 'Ju'], karakaNashayaApplies: false, varga: 'D10',
      defaultRemedy: ['शनिवार को पीपल के नीचे दीपक जलाएँ व कर्मनिष्ठा रखें।', 'प्रातः सूर्य नमस्कार से नेतृत्व व कार्यक्षमता बढ़ाएँ।'],
      classicRef: {
        source: 'BPHS', ref: 'अध्याय 21 · श्लोक 1–6',
        shloka: 'कर्मेशे बलसंयुक्ते केन्द्रकोणगते यशः।',
        meaning: 'दशमेश बली होकर केंद्र-त्रिकोण में स्थित हो तो श्रेष्ठ करियर, प्रशासनिक या व्यावसायिक प्रतिष्ठा मिलती है।'
      }
    },
    {
      house: 11, ordinalHi: 'एकादश भाव', shortHi: 'लाभ', domainHi: 'आय, लाभ, नेटवर्क एवं इच्छापूर्ति',
      primaryKaraka: 'Ju', secondaryKarakas: ['Me', 'Ve'], karakaNashayaApplies: false, varga: 'D11',
      defaultRemedy: ['गुरुवार को केसर या हल्दी का तिलक लगाएँ।', 'सकारात्मक नेटवर्किंग व एकाधिक आय-स्रोत पर कार्य करें।'],
      classicRef: {
        source: 'फलदीपिका', ref: 'अध्याय 16 · श्लोक 26',
        shloka: 'लाभेशे बलिनि नित्यं धनलाभः प्रजायते।',
        meaning: 'एकादश भाव और लाभेश मजबूत होने पर निरंतर आय-वृद्धि, मित्रों का सहयोग और दीर्घकालिक लक्ष्य सिद्ध होते हैं।'
      }
    },
    {
      house: 12, ordinalHi: 'द्वादश भाव', shortHi: 'व्यय', domainHi: 'विदेश यात्रा/निवास, व्यय, शयन सुख एवं मोक्ष',
      primaryKaraka: 'Sa', secondaryKarakas: ['Ve', 'Ke'], karakaNashayaApplies: false, varga: 'D12',
      defaultRemedy: ['महीने में एक बार गुप्त दान या गौशाला/अन्नदान करें।', 'बजट बनाकर खर्च करें और रात्रि में नियमित निद्रा लें।'],
      classicRef: {
        source: 'BPHS', ref: 'अध्याय 23 · श्लोक 1–5',
        shloka: 'व्ययेशे शुभसंयुक्ते सत्कार्ये व्ययमादिशेत्।',
        meaning: 'द्वादश भाव शुभ प्रभाव में हो तो विदेश से लाभ, सत्कार्यों में व्यय और मानसिक शांति प्राप्त होती है।'
      }
    }
  ]);

  const QUICK_CHIPS = Object.freeze([
    { id: 'marriage', labelHi: 'विवाह (7)', house: 7, secondaryHouses: [2, 11], vf3TopicId: 'marriage', query: 'विवाह' },
    { id: 'career', labelHi: 'करियर (10)', house: 10, secondaryHouses: [6, 11], vf3TopicId: 'career', query: 'करियर नौकरी' },
    { id: 'wealth', labelHi: 'धन/आय (2/11)', house: 2, secondaryHouses: [11, 9], vf3TopicId: 'wealth', query: 'धन आय' },
    { id: 'property', labelHi: 'मकान/गाड़ी (4)', house: 4, secondaryHouses: [11, 2], vf3TopicId: 'wealth', query: 'मकान गाड़ी' },
    { id: 'children', labelHi: 'संतान/शिक्षा (5)', house: 5, secondaryHouses: [9, 4], vf3TopicId: 'children', query: 'संतान शिक्षा' },
    { id: 'health', labelHi: 'स्वास्थ्य/कर्ज (6)', house: 6, secondaryHouses: [1, 8], vf3TopicId: 'health', query: 'स्वास्थ्य कर्ज' },
    { id: 'fortune', labelHi: 'भाग्य/पिता (9)', house: 9, secondaryHouses: [10, 1], vf3TopicId: 'dasha', query: 'भाग्य पिता' },
    { id: 'foreign', labelHi: 'विदेश (12)', house: 12, secondaryHouses: [9, 7], vf3TopicId: 'dasha', query: 'विदेश' }
  ]);

  const VERDICT_TIERS = Object.freeze([
    { id: 'ati_siddha', min: 80, max: 100, labelHi: 'अति सिद्ध', stripTier: 'high' },
    { id: 'siddha', min: 65, max: 79, labelHi: 'सिद्ध', stripTier: 'high' },
    { id: 'madhyam', min: 48, max: 64, labelHi: 'मध्यम', stripTier: 'mid' },
    { id: 'sangharsh', min: 32, max: 47, labelHi: 'संघर्षपूर्ण', stripTier: 'low' },
    { id: 'badhit', min: 0, max: 31, labelHi: 'बाधित', stripTier: 'low' }
  ]);

  const SEARCH_KEYWORD_RULES = Object.freeze([
    { house: 7, topicId: 'marriage', words: ['विवाह', 'शादी', 'पत्नी', 'पति', 'जीवनसाथी', 'लव', 'प्रेम विवाह', 'साझेदारी', 'पार्टनर', 'तलाक', 'shadi', 'shaadi', 'vivah', 'marriage', 'spouse', 'wife', 'husband', 'partner', 'love', 'divorce'] },
    { house: 10, topicId: 'career', words: ['करियर', 'नौकरी', 'सरकारी', 'प्रमोशन', 'व्यापार', 'बिजनेस', 'कर्म', 'पद', 'ऑफिस', 'काम', 'naukri', 'job', 'career', 'business', 'vyapar', 'promotion', 'profession', 'work', 'govt', 'government'] },
    { house: 2, topicId: 'wealth', words: ['धन', 'पैसा', 'बचत', 'कुटुम्ब', 'परिवार', 'वाणी', 'बैंक', 'संपत्ति', 'paisa', 'dhan', 'wealth', 'money', 'savings', 'family', 'bank'] },
    { house: 11, topicId: 'wealth', words: ['आय', 'इनकम', 'लाभ', 'कमाई', 'इच्छापूर्ति', 'नेटवर्क', 'income', 'labh', 'gains', 'profit', 'salary', 'aay'] },
    { house: 4, topicId: 'property', words: ['मकान', 'घर', 'गाड़ी', 'वाहन', 'जमीन', 'प्रॉपर्टी', 'माता', 'माँ', 'सुख', 'फ्लैट', 'makan', 'ghar', 'gadi', 'gaadi', 'car', 'vehicle', 'home', 'house', 'property', 'flat', 'land', 'mother'] },
    { house: 5, topicId: 'children', words: ['संतान', 'बच्चा', 'बच्चे', 'पुत्र', 'पुत्री', 'शिक्षा', 'पढ़ाई', 'परीक्षा', 'बुद्धि', 'शेयर', 'निवेश', 'santan', 'baccha', 'child', 'children', 'pregnancy', 'education', 'study', 'padhai', 'exam', 'stock'] },
    { house: 6, topicId: 'health', words: ['स्वास्थ्य', 'बीमारी', 'रोग', 'कर्ज', 'लोन', 'शत्रु', 'कोर्ट', 'मुकदमा', 'कंपटीशन', 'swasthya', 'bimari', 'health', 'disease', 'karz', 'karja', 'debt', 'loan', 'court', 'enemy', 'litigation'] },
    { house: 9, topicId: 'fortune', words: ['भाग्य', 'किस्मत', 'पिता', 'धर्म', 'गुरु', 'तीर्थ', 'उच्च शिक्षा', 'bhagya', 'kismat', 'luck', 'father', 'pita', 'dharma', 'higher education'] },
    { house: 12, topicId: 'foreign', words: ['विदेश', 'वीजा', 'पासपोर्ट', 'बाहर', 'खर्च', 'व्यय', 'नींद', 'मोक्ष', 'अस्पताल', 'videsh', 'foreign', 'abroad', 'visa', 'pr', 'settlement', 'expense', 'sleep', 'moksha'] },
    { house: 1, topicId: null, words: ['लग्न', 'व्यक्तित्व', 'स्वभाव', 'शरीर', 'आत्मविश्वास', 'तनु', 'lagna', 'self', 'personality', 'body'] },
    { house: 3, topicId: null, words: ['पराक्रम', 'साहस', 'भाई', 'बहन', 'यात्रा', 'मीडिया', 'कौशल', 'parakram', 'courage', 'sibling', 'brother', 'sister', 'travel', 'skill'] },
    { house: 8, topicId: null, words: ['आयु', 'विरासत', 'शोध', 'ससुराल', 'अचानक', 'तंत्र', 'गुप्त', 'aayu', 'longevity', 'inheritance', 'research', 'inlaws', 'occult', 'sudden'] }
  ]);

  const MODERN_SPEAKING_BANK = Object.freeze({
    1: {
      strong: [
        'आपका व्यक्तित्व और आत्मविश्वास मजबूत है — कठिन हालात में भी आप खुद रास्ता निकाल लेने की क्षमता रखते हैं।',
        'शारीरिक ऊर्जा और निर्णय-क्षमता अच्छी है; आगे बढ़कर जिम्मेदारी लेने से आपकी पहचान तेजी से बनेगी।'
      ],
      mixed: [
        'आपमें क्षमता पूरी है, लेकिन कई बार अधिक सोचने या तनाव के कारण ऊर्जा बिखर सकती है।',
        'नियमित दिनचर्या, व्यायाम और एक समय में एक मुख्य लक्ष्य पर फोकस करने से परिणाम बहुत बेहतर होंगे।'
      ],
      weak: [
        'इस समय आत्मविश्वास और शारीरिक थकान पर विशेष ध्यान देने की आवश्यकता है — खुद पर अनावश्यक दबाव न डालें।',
        'बड़े फैसले जल्दबाज़ी में न लें; अनुभवी सलाहकार की राय और नियमित स्वास्थ्य जाँच आपके लिए लाभकारी रहेगी।'
      ]
    },
    2: {
      strong: [
        'धन संचय और पारिवारिक सहयोग के अच्छे योग हैं — आपकी वाणी में प्रभाव और विश्वसनीयता झलकती है।',
        'दीर्घकालिक निवेश और अनुशासित वित्तीय योजना से आपकी आर्थिक नींव लगातार मजबूत होगी।'
      ],
      mixed: [
        'आमदनी तो होती है, लेकिन अनियोजित खर्चों के कारण बचत उम्मीद से धीमी रह सकती है।',
        'बजट बनाकर बचत को अलग रखना और परिवार में संवाद स्पष्ट रखना आपके धन-पक्ष को स्थिर करेगा।'
      ],
      weak: [
        'वित्तीय मामलों में अभी सावधानी जरूरी है — बिना पूरी जाँच के उधार देने या जोखिम भरे निवेश से बचें।',
        'तनाव में कठोर शब्द बोलने से बचें; धैर्य और चरणबद्ध बचत से आर्थिक स्थिति धीरे-धीरे सुधरेगी।'
      ]
    },
    3: {
      strong: [
        'आपमें शानदार पहल-शक्ति, साहस और संवाद-कौशल है — नेटवर्किंग, मीडिया या स्व-प्रयास से बड़ी प्रगति होगी।',
        'नई स्किल सीखने और यात्राओं से आपको व्यावहारिक अवसर प्राप्त होंगे।'
      ],
      mixed: [
        'आप शुरुआत जोश से करते हैं, लेकिन बीच में ध्यान भटकने पर परिणाम देर से मिलते हैं।',
        'लिखित योजना बनाकर काम पूरा करने की आदत डालें — आपका परिश्रम अवश्य फल देगा।'
      ],
      weak: [
        'मन में झिझक या प्रयासों के नतीजे देर से मिलने से निराशा हो सकती है, पर हार न मानें।',
        'छोटे-छोटे दैनिक लक्ष्य तय करें और भाई-बहन या सहकर्मियों से अनावश्यक विवाद टालें।'
      ]
    },
    4: {
      strong: [
        'घर, प्रॉपर्टी और वाहन सुख के मजबूत योग बन रहे हैं — पारिवारिक वातावरण में स्थिरता व सहयोग मिलेगा।',
        'मानसिक संतुलन अच्छा है; रियल एस्टेट या घरेलू उन्नति से जुड़े निर्णय अनुकूल परिणाम देंगे।'
      ],
      mixed: [
        'मकान-वाहन का सुख मिलेगा, लेकिन कागजी प्रक्रिया या बजट को लेकर थोड़ा धैर्य रखना होगा।',
        'काम के साथ-साथ घर और मानसिक शांति को समय दें ताकि भीतर से संतुष्टि बनी रहे।'
      ],
      weak: [
        'मन में अस्थिरता या घरेलू जिम्मेदारियों का दबाव महसूस हो सकता है — प्रॉपर्टी सौदे में दस्तावेज़ अच्छी तरह जाँचें।',
        'माता के स्वास्थ्य का ध्यान रखें और घर के माहौल को शांत व सकारात्मक बनाए रखें।'
      ]
    },
    5: {
      strong: [
        'आपकी बुद्धि, रचनात्मकता और निर्णय-क्षमता अत्यंत प्रखर है — शिक्षा, संतान और विशेषज्ञता के क्षेत्र में उत्तम फल मिलेंगे।',
        'अपनी मूल प्रतिभा व ज्ञान पर भरोसा रखें; यही आपकी दीर्घकालिक सफलता की कुंजी है।'
      ],
      mixed: [
        'प्रतिभा भरपूर है, पर शिक्षा, संतान या निवेश के मामलों में धैर्य और नियमित अभ्यास की जरूरत है।',
        'भावनात्मक या त्वरित सट्टेबाजी से बचकर सोचे-समझे दीर्घकालिक कदम उठाएँ।'
      ],
      weak: [
        'संतान, पढ़ाई या रचनात्मक योजनाओं में कुछ विलंब या चिंता संभव है — घबराएँ नहीं, सही मार्गदर्शन से रास्ता निकलेगा।',
        'अनावश्यक जोखिम वाले निवेश से दूर रहें और नियमित मंत्र-ध्यान से एकाग्रता बढ़ाएँ।'
      ]
    },
    6: {
      strong: [
        'आपमें प्रतिस्पर्धा, नौकरी और चुनौतियों पर विजय पाने की मजबूत क्षमता है — विरोधियों पर आपका पक्ष भारी रहेगा।',
        'अनुशासित कार्यशैली से आप ऋण या अवरोधों को व्यवस्थित ढंग से समाप्त कर लेंगे।'
      ],
      mixed: [
        'कार्यस्थल पर मेहनत अधिक करनी पड़ सकती है और छोटी स्वास्थ्य या ऋण संबंधी बातों पर नजर रखनी होगी।',
        'सही टाइम-मैनेजमेंट, संतुलित आहार और ईएमआई अनुशासन से आप आराम से आगे बढ़ेंगे।'
      ],
      weak: [
        'स्वास्थ्य, अनावश्यक कर्ज या कार्यस्थल के तनाव को हल्के में न लें — समय रहते सावधानी बरतना श्रेष्ठ रहेगा।',
        'विवाद या कानूनी उलझनों से बचें और नियमित स्वास्थ्य दिनचर्या व सात्त्विक उपाय अपनाएँ।'
      ]
    },
    7: {
      strong: [
        'विवाह, जीवनसाथी और साझेदारी के क्षेत्र में सकारात्मक व स्थिर योग हैं — आपसी समझ और सम्मान से संबंध मजबूत होंगे।',
        'व्यापारिक पार्टनरशिप या जनसंपर्क वाले कार्यों में भी आपको अच्छा सहयोग मिलेगा।'
      ],
      mixed: [
        'वैवाहिक या साझेदारी के मामलों में समय और तालमेल दोनों महत्वपूर्ण हैं — उम्मीदों को व्यावहारिक रखें।',
        'स्पष्ट संवाद, धैर्य और कुंडली/स्वभाव मिलान के साथ निर्णय लेने से रिश्ता सुदृढ़ होगा।'
      ],
      weak: [
        'विवाह में विलंब या जीवनसाथी/पार्टनर के साथ वैचारिक मतभेद संभव हैं — अहंकार और जल्दबाज़ी से बचें।',
        'किसी भी साझेदारी में लिखित शर्तें स्पष्ट रखें और संबंधों में कोमलता व शास्त्रीय शांति उपाय अपनाएँ।'
      ]
    },
    8: {
      strong: [
        'आपमें गहन विश्लेषण, शोध और कठिन परिस्थितियों से उबरने की अद्भुत शक्ति है — अचानक लाभ या विरासत के अवसर भी बन सकते हैं।',
        'टैक्स, बीमा, रिसर्च या गूढ़ विद्या जैसे क्षेत्रों में आपकी पकड़ मजबूत रहेगी।'
      ],
      mixed: [
        'जीवन में समय-समय पर अचानक बदलाव आ सकते हैं, जो आपको भीतर से और परिपक्व बनाएंगे।',
        'दस्तावेज़, बीमा और इमरजेंसी फंड व्यवस्थित रखें ताकि किसी भी बदलाव में आप सुरक्षित रहें।'
      ],
      weak: [
        'अप्रत्याशित खर्च, तनाव या पुराने अवरोधों के प्रति सतर्क रहें — वाहन चलाते समय और स्वास्थ्य में लापरवाही न करें।',
        'गुप्त शत्रु या अपारदर्शी सौदों से दूर रहें और नियमित महामृत्युंजय स्मरण से मानसिक सुरक्षा रखें।'
      ]
    },
    9: {
      strong: [
        'भाग्य, गुरुजनों और पिता का मजबूत संबल आपके साथ है — सही समय पर उचित अवसर और मार्गदर्शन मिलेगा।',
        'उच्च शिक्षा, धर्म-कर्म और लंबी यात्राओं से आपके जीवन में नया विस्तार आएगा।'
      ],
      mixed: [
        'भाग्य का साथ मिलेगा, लेकिन केवल भरोसे पर न बैठें — कर्म और निरंतर प्रयास से किस्मत तेजी से खुलेगी।',
        'पिता व वरिष्ठों के अनुभव का सम्मान करने से आपके रुके काम सहजता से बनेंगे।'
      ],
      weak: [
        'कई बार काम अंतिम चरण में अटकते महसूस हो सकते हैं — इसे धैर्य की परीक्षा मानकर प्रयास जारी रखें।',
        'वरिष्ठों या पिता से वैचारिक टकराव टालें और नियमित धार्मिक-सात्त्विक आचरण से भाग्य बल बढ़ाएँ।'
      ]
    },
    10: {
      strong: [
        'करियर, पद और सामाजिक प्रतिष्ठा के बहुत मजबूत योग हैं — आपकी मेहनत आपको नेतृत्व व उच्च सम्मान तक ले जाएगी।',
        'नौकरी में पदोन्नति या व्यवसाय के विस्तार के लिए बड़े कदम उठाने का अच्छा आधार है।'
      ],
      mixed: [
        'करियर में प्रगति निश्चित है, पर पदोन्नति या मनचाहा बदलाव धीरे-धीरे और ठोस मेहनत से आएगा।',
        'नई स्किल अपग्रेड करने और वरिष्ठों के साथ तालमेल रखने से कामकाज में स्थिर उछाल मिलेगा।'
      ],
      weak: [
        'कार्यक्षेत्र में असंतोष, अतिरिक्त दबाव या बार-बार दिशा बदलने का मन हो सकता है — बिना बैकअप के नौकरी न छोड़ें।',
        'अनुशासन, समयबद्धता और स्पष्ट करियर रोडमैप के साथ आगे बढ़ें; दशा अनुकूल होते ही स्थिति संभलेगी।'
      ]
    },
    11: {
      strong: [
        'आय के प्रवाह, लाभ और इच्छापूर्ति के प्रबल योग हैं — आपके संपर्क और मित्र-मंडल से ठोस फायदे होंगे।',
        'एक से अधिक आय-स्रोत या व्यवसायिक विस्तार से आर्थिक लक्ष्य समय से पहले पूरे हो सकते हैं।'
      ],
      mixed: [
        'आमदनी के अवसर मिलेंगे, लेकिन लाभ को स्थायी बनाने के लिए सही लोगों के साथ जुड़ना जरूरी है।',
        'बड़े लक्ष्यों को मासिक माइलस्टोन में बाँटें ताकि इच्छापूर्ति की गति बनी रहे।'
      ],
      weak: [
        'लाभ उम्मीद से धीमा मिल सकता है या अटका हुआ पैसा निकालने में समय लग सकता है।',
        'दिखावटी योजनाओं व गलत संगति से बचें; स्थिर और पारदर्शी आय के स्रोतों पर ही ध्यान केंद्रित करें।'
      ]
    },
    12: {
      strong: [
        'विदेश यात्रा, विदेशी क्लाइंट/नौकरी या आध्यात्मिक उन्नति के श्रेष्ठ योग बन रहे हैं।',
        'आपका खर्च सार्थक और विकासोन्मुखी कार्यों में होगा तथा मानसिक शांति व नींद बेहतर रहेगी।'
      ],
      mixed: [
        'विदेश या दूरस्थ स्थान से जुड़ाव संभव है, लेकिन खर्चों पर नियंत्रण और कागजी तैयारी पहले से करनी होगी।',
        'नींद और डिजिटल विश्राम का ध्यान रखें ताकि अनावश्यक थकान न बढ़े।'
      ],
      weak: [
        'अनचाहे खर्च, नींद की कमी या मानसिक भागदौड़ परेशान कर सकती है — वित्तीय अनुशासन सख्त रखें।',
        'विदेश या बड़े व्यय का निर्णय बिना पूरी जाँच के न लें; सात्त्विक दान व ध्यान से मन शांत रखें।'
      ]
    }
  });

  function esc(val) {
    if (val === null || val === undefined) return '';
    if (typeof val === 'number' && !Number.isFinite(val)) return '';
    const s = String(val);
    if (s === 'NaN' || s === 'undefined') return '';
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(num, min, max) {
    const n = Number(num);
    if (Number.isNaN(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function normalizeHouseNum(h) {
    const n = Math.round(Number(h));
    if (!Number.isFinite(n)) return 1;
    const mod = ((n - 1) % 12 + 12) % 12 + 1;
    return mod;
  }

  function normalizePlanetCode(raw) {
    if (!raw) return '';
    const key = String(raw).trim().toLowerCase();
    if (PLANET_ALIAS_MAP[key]) return PLANET_ALIAS_MAP[key];
    const cap = key.charAt(0).toUpperCase() + key.slice(1, 2);
    if (PLANET_META[cap]) return cap;
    return String(raw).trim();
  }

  function planetNameHi(code) {
    const c = normalizePlanetCode(code);
    return (PLANET_META[c] && PLANET_META[c].hi) || String(code || '—');
  }

  function planetShortHi(code) {
    const c = normalizePlanetCode(code);
    return (PLANET_META[c] && PLANET_META[c].shortHi) || String(code || '');
  }

  function signNameHi(signNum) {
    const s = normalizeHouseNum(signNum);
    return SIGN_NAMES_HI[s] || '—';
  }

  function getVerdictTier(score) {
    const s = clamp(Math.round(Number(score) || 0), 0, 100);
    for (let i = 0; i < VERDICT_TIERS.length; i += 1) {
      if (s >= VERDICT_TIERS[i].min && s <= VERDICT_TIERS[i].max) {
        return VERDICT_TIERS[i];
      }
    }
    return VERDICT_TIERS[2];
  }

  function getStripTierClass(score) {
    const s = clamp(Math.round(Number(score) || 0), 0, 100);
    if (s >= 65) return 'high';
    if (s >= 45) return 'mid';
    return 'low';
  }

  function isExcludedSource(item) {
    if (!item || typeof item !== 'object') return false;
    const txt = [
      item.source, item.book, item.source_name, item.attributed_teacher_or_text,
      item.source_hierarchy_level, item.category
    ].filter(Boolean).join(' ').toLowerCase();
    return txt.includes('prachar') || txt.includes('meenu') || txt.includes('प्रचार') || txt.includes('मीनू');
  }

  function getPlanetDignity(code, signNum) {
    const c = normalizePlanetCode(code);
    const s = normalizeHouseNum(signNum);
    if (!c || !s) return 'unknown';
    if (EXALTATION_SIGN[c] === s) return 'exalted';
    if (DEBILITATION_SIGN[c] === s) return 'debilitated';
    if (MOOLTRIKONA_SIGN[c] === s) return 'mooltrikona';
    if (OWN_SIGNS[c] && OWN_SIGNS[c].includes(s)) return 'own_sign';
    const lord = SIGN_LORDS[s];
    if (NATURAL_FRIENDS[c] && NATURAL_FRIENDS[c].includes(lord)) return 'friendly';
    if (NATURAL_ENEMIES[c] && NATURAL_ENEMIES[c].includes(lord)) return 'enemy';
    return 'neutral';
  }

  function getPlanetAspectsHouses(code, fromHouse) {
    const c = normalizePlanetCode(code);
    const h = normalizeHouseNum(fromHouse);
    const offsets = [7];
    if (c === 'Ma') offsets.push(4, 8);
    else if (c === 'Ju') offsets.push(5, 9);
    else if (c === 'Sa') offsets.push(3, 10);
    else if (c === 'Ra' || c === 'Ke') offsets.push(5, 9);
    return offsets.map((off) => normalizeHouseNum(h + off - 1));
  }

  function extractChartData(ctx) {
    const c = ctx || {};
    const chart = c.natalChart || c.chart || c.kundli || c;
    const meta = c.rec || c.client || c.native || c.jatak || chart.meta || chart.birth || {};

    let lagnaSign = Number(
      chart.lagnaSign ||
      chart.ascSign ||
      chart.ascendantSign ||
      (chart.ascendant && (chart.ascendant.sign || chart.ascendant.rashi || chart.ascendant.signNum)) ||
      (chart.lagna && (chart.lagna.sign || chart.lagna.rashi || chart.lagna.signNum)) ||
      1
    );
    if (!Number.isFinite(lagnaSign) || lagnaSign < 1 || lagnaSign > 12) lagnaSign = 1;

    // Normalize planets into an array of { code, sign, house, degree, retro, combust, d9Sign, dignity }
    const rawPlanets = chart.planets || chart.grahas || [];
    const planets = [];
    const pushPlanet = (codeHint, p) => {
      if (!p || typeof p !== 'object') return;
      const code = normalizePlanetCode(p.code || p.id || p.key || p.name || codeHint);
      if (!code || code === 'Asc' || !PLANET_META[code]) return;
      let sign = Number(p.sign || p.rashi || p.signNum || p.rashiNum || 0);
      let house = Number(p.house || p.bhava || p.houseNum || 0);
      if ((!sign || sign < 1 || sign > 12) && Number.isFinite(Number(p.lon || p.longitude))) {
        sign = Math.floor((((Number(p.lon || p.longitude) % 360) + 360) % 360) / 30) + 1;
      }
      if ((!house || house < 1 || house > 12) && sign >= 1 && sign <= 12) {
        house = ((sign - lagnaSign + 12) % 12) + 1;
      }
      if ((!sign || sign < 1 || sign > 12) && house >= 1 && house <= 12) {
        sign = ((lagnaSign + house - 2) % 12) + 1;
      }
      sign = normalizeHouseNum(sign || 1);
      house = normalizeHouseNum(house || 1);
      const degreeRaw = p.degree !== undefined ? p.degree : (p.deg !== undefined ? p.deg : (p.lon !== undefined ? Number(p.lon) % 30 : null));
      const degree = degreeRaw !== null && Number.isFinite(Number(degreeRaw)) ? Math.round(Number(degreeRaw) * 10) / 10 : null;
      const d9SignRaw = p.d9Sign || p.navamshaSign || (chart.d9 && chart.d9[code] && (chart.d9[code].sign || chart.d9[code])) ||
        (chart.navamsha && chart.navamsha[code] && (chart.navamsha[code].sign || chart.navamsha[code])) || null;
      const d9Sign = d9SignRaw ? normalizeHouseNum(d9SignRaw) : null;
      planets.push({
        code,
        sign,
        house,
        degree,
        retro: Boolean(p.retro || p.isRetro || p.retrograde || p.vakri),
        combust: Boolean(p.combust || p.isCombust || p.asta),
        d9Sign,
        dignity: p.dignity || getPlanetDignity(code, sign),
        shadbala: p.shadbala || p.shadbalaRatio || null
      });
    };

    if (Array.isArray(rawPlanets)) {
      rawPlanets.forEach((p) => pushPlanet(null, p));
    } else if (rawPlanets && typeof rawPlanets === 'object') {
      Object.keys(rawPlanets).forEach((k) => pushPlanet(k, rawPlanets[k]));
    }

    const moonPlanet = planets.find((p) => p.code === 'Mo');
    const rashiSign = Number(
      chart.rashiSign || chart.moonSign || (moonPlanet && moonPlanet.sign) || lagnaSign
    );

    const savRaw = chart.sav || (chart.ashtakavarga && (chart.ashtakavarga.sav || chart.ashtakavarga.sarvashtakavarga)) || null;
    const savBySign = {};
    if (Array.isArray(savRaw)) {
      for (let i = 0; i < 12; i += 1) {
        const v = Number(savRaw[i]);
        if (savRaw[i] !== undefined && Number.isFinite(v)) savBySign[i + 1] = v;
      }
    } else if (savRaw && typeof savRaw === 'object') {
      Object.keys(savRaw).forEach((k) => {
        const s = Number(k);
        const v = Number(savRaw[k]);
        if (s >= 1 && s <= 12 && Number.isFinite(v)) savBySign[s] = v;
      });
    }

    const dasha = c.dasha || chart.dasha || chart.currentDasha || chart.vimshottari || {};
    const activeDasha = {
      md: normalizePlanetCode(dasha.md || dasha.mahadasha || (dasha.current && dasha.current.md) || ''),
      ad: normalizePlanetCode(dasha.ad || dasha.antardasha || (dasha.current && dasha.current.ad) || ''),
      pd: normalizePlanetCode(dasha.pd || dasha.pratyantardasha || (dasha.current && dasha.current.pd) || ''),
      summaryHi: dasha.summaryHi || dasha.labelHi || ''
    };

    return {
      chartId: String(c.chartId || (c.rec && c.rec.id) || (c.client && c.client.id) || chart.id || meta.id || 'default_chart'),
      clientId: String(c.clientId || (c.rec && (c.rec.client_id || c.rec.id)) || (c.client && (c.client.client_id || c.client.id)) || chart.id || meta.id || 'default_client'),
      name: meta.name || meta.display_name || meta.fullName || c.clientName || c.name || chart.name || 'जातक कुंडली',
      dob: meta.dob || meta.birth_date || meta.birthDate || meta.date || c.dob || chart.dob || '',
      tob: meta.tob || meta.birth_time || meta.birthTime || meta.time || c.tob || chart.tob || '',
      pob: meta.pob || meta.place_name || meta.birthPlace || meta.place || c.pob || chart.pob || '',
      lagnaSign: normalizeHouseNum(lagnaSign),
      rashiSign: normalizeHouseNum(rashiSign),
      planets,
      savBySign,
      activeDasha,
      rawChart: chart
    };
  }

  function findPrecomputedHouse(ctx, houseNum) {
    if (!ctx || typeof ctx !== 'object') return null;
    const sources = [
      ctx.all12 && ctx.all12.houses,
      ctx.all12,
      ctx.bhavaSiddhiAll,
      ctx.bhavaSiddhiByHouse,
      ctx.houses,
      ctx.bhavaReports,
      ctx.evaluation && ctx.evaluation.houses
    ];
    for (let i = 0; i < sources.length; i += 1) {
      const src = sources[i];
      if (!src) continue;
      if (Array.isArray(src)) {
        const found = src.find((x) => x && Number(x.house || x.bhava || x.bhavaNum) === houseNum);
        if (found) return found;
      } else if (typeof src === 'object') {
        if (src[houseNum]) return src[houseNum];
        if (src[String(houseNum)]) return src[String(houseNum)];
      }
    }
    return null;
  }

  function collectMatchedSutras(ctx, houseNum, lordCode, lordHouse) {
    const rawLists = [
      ctx && ctx.matchedSutras,
      ctx && ctx.sutras,
      ctx && ctx.rules,
      ctx && ctx.classicalRules,
      ctx && ctx.kitabiRules,
      ctx && ctx.evaluation && ctx.evaluation.sutras
    ].filter(Array.isArray);

    const out = [];
    const seen = new Set();
    rawLists.forEach((list) => {
      list.forEach((r) => {
        if (!r || typeof r !== 'object' || isExcludedSource(r)) return;
        const rHouse = Number(r.house || r.bhava || r.bhavaNum || r.primary_house || 0);
        const housesArr = Array.isArray(r.houses) ? r.houses.map(Number) : [];
        if (rHouse && rHouse !== houseNum && !housesArr.includes(houseNum)) return;
        if (!rHouse && housesArr.length > 0 && !housesArr.includes(houseNum)) return;
        const meaning = r.hindi_meaning_clean || r.meaning_hi || r.text_hi || r.prediction_hi || r.summary_hi || r.text || '';
        if (!meaning) return;
        const key = `${r.source || r.book || ''}|${meaning.slice(0, 60)}`;
        if (seen.has(key)) return;
        seen.add(key);
        out.push({
          source: r.source || r.book || r.source_badge || (r.classical_source && r.classical_source.text) || 'शास्त्रीय सूत्र',
          ref: r.ref || r.chapter_verse_ref || r.adhyay_shloka || (r.classical_source && r.classical_source.adhyay ? `अध्याय ${r.classical_source.adhyay}` : ''),
          shloka: r.sanskrit_shloka_unicode || r.shloka || '',
          meaning,
          matchReason: r.match_reason_pill || r.matchReason || `${HOUSE_META[houseNum].ordinalHi} संदर्भ`
        });
      });
    });

    if (out.length === 0) {
      const hm = HOUSE_META[houseNum];
      out.push({
        source: hm.classicRef.source,
        ref: hm.classicRef.ref,
        shloka: hm.classicRef.shloka,
        meaning: hm.classicRef.meaning,
        matchReason: `${hm.ordinalHi} मूल सिद्धांत`
      });
      if (lordCode && lordHouse) {
        const isKendraTrikona = [1, 4, 5, 7, 9, 10, 11].includes(lordHouse);
        out.push({
          source: 'BPHS / फलदीपिका',
          ref: 'भावेश स्थिति फल',
          shloka: '',
          meaning: isKendraTrikona
            ? `${hm.shortHi} भाव का स्वामी ${planetNameHi(lordCode)} शुभ भाव (${lordHouse}वें भाव) में स्थित होकर इस भाव के फलों को सहारा दे रहा है।`
            : `${hm.shortHi} भाव का स्वामी ${planetNameHi(lordCode)} ${lordHouse}वें भाव में स्थित है, अतः इस भाव के फल परिश्रम व सही दशा-गोचर के साथ मिलेंगे।`,
          matchReason: `भावेश ${lordHouse}वें भाव में`
        });
      }
    }
    return out;
  }

  function evaluateHouseModel(chartData, ctx, houseNum, activeTopicId) {
    const h = normalizeHouseNum(houseNum);
    const meta = HOUSE_META[h];
    const pre = findPrecomputedHouse(ctx, h);
    const signNum = ((chartData.lagnaSign + h - 2) % 12) + 1;
    const lordCode = SIGN_LORDS[signNum];
    const planets = chartData.planets || [];
    const occupants = planets.filter((p) => p.house === h);
    const lordPlanet = planets.find((p) => p.code === lordCode) || null;
    const primaryKarakaPlanet = planets.find((p) => p.code === meta.primaryKaraka) || null;
    const secondaryKarakaPlanets = meta.secondaryKarakas
      .map((kc) => ({ code: kc, planet: planets.find((p) => p.code === kc) || null }));

    // Aspects on this house
    const aspectingPlanets = planets.filter((p) => {
      if (p.house === h) return false;
      return getPlanetAspectsHouses(p.code, p.house).includes(h);
    });

    // Kartari check (houses h-1 and h+1)
    const prevH = normalizeHouseNum(h - 1);
    const nextH = normalizeHouseNum(h + 1);
    const prevPlanets = planets.filter((p) => p.house === prevH);
    const nextPlanets = planets.filter((p) => p.house === nextH);
    const isMal = (p) => Boolean(PLANET_META[p.code] && PLANET_META[p.code].naturalMalefic);
    const isBen = (p) => !isMal(p);
    let kartariType = 'none';
    let kartariLabelHi = 'सामान्य (कर्तरी नहीं)';
    let kartariPts = 4;
    if (prevPlanets.length > 0 && nextPlanets.length > 0) {
      const prevAllBen = prevPlanets.every(isBen);
      const nextAllBen = nextPlanets.every(isBen);
      const prevAllMal = prevPlanets.every(isMal);
      const nextAllMal = nextPlanets.every(isMal);
      if (prevAllBen && nextAllBen) {
        kartariType = 'shubha';
        kartariLabelHi = 'शुभ कर्तरी योग';
        kartariPts = 8;
      } else if (prevAllMal && nextAllMal) {
        kartariType = 'papa';
        kartariLabelHi = 'पाप कर्तरी योग';
        kartariPts = 1;
      } else {
        kartariType = 'mixed';
        kartariLabelHi = 'मिश्रित पार्श्व प्रभाव';
        kartariPts = 5;
      }
    }

    // Pillar 1: Bhavesh Strength (max 25)
    let p1 = 13;
    let p1Reason = 'भावेश की स्थिति उपलब्ध ग्रह डेटा के आधार पर मध्यम है।';
    if (lordPlanet) {
      const goodHouses = [1, 4, 5, 7, 9, 10, 11];
      const dusthana = [6, 8, 12];
      let pts = 12;
      if (lordPlanet.house === h) pts += 6;
      else if (goodHouses.includes(lordPlanet.house)) pts += 4;
      else if (dusthana.includes(lordPlanet.house) && !dusthana.includes(h)) pts -= 5;
      if (lordPlanet.dignity === 'exalted' || lordPlanet.dignity === 'mooltrikona') pts += 6;
      else if (lordPlanet.dignity === 'own_sign') pts += 5;
      else if (lordPlanet.dignity === 'friendly') pts += 2;
      else if (lordPlanet.dignity === 'enemy') pts -= 2;
      else if (lordPlanet.dignity === 'debilitated') pts -= 6;
      if (lordPlanet.combust) pts -= 3;
      if (lordPlanet.retro && lordPlanet.dignity !== 'debilitated') pts += 1;
      p1 = clamp(pts, 2, 25);
      p1Reason = `${planetNameHi(lordCode)} ${lordPlanet.house}वें भाव (${signNameHi(lordPlanet.sign)}) में ${DIGNITY_HI[lordPlanet.dignity] || 'सामान्य'}${lordPlanet.combust ? ', अस्त' : ''}${lordPlanet.retro ? ', वक्री' : ''} है।`;
    }

    // Pillar 2: Occupants (max 18)
    let p2 = 10;
    let p2Reason = 'भाव रिक्त है — फल मुख्यतः भावेश व दृष्टि पर निर्भर हैं।';
    if (occupants.length > 0) {
      let pts = 10;
      occupants.forEach((op) => {
        if (isBen(op)) pts += 4;
        else pts -= (h === 3 || h === 6 || h === 10 || h === 11) ? -2 : 3;
        if (op.dignity === 'exalted' || op.dignity === 'own_sign') pts += 2;
        if (op.dignity === 'debilitated') pts -= 3;
      });
      p2 = clamp(pts, 2, 18);
      p2Reason = `भाव में ${occupants.map((o) => planetNameHi(o.code)).join(', ')} स्थित ${occupants.length > 1 ? 'हैं' : 'है'}।`;
    }

    // Pillar 3: Parashari Aspects (max 15)
    let p3 = 8;
    let p3Reason = 'भाव पर कोई विशेष अशुभ या शुभ दृष्टि नहीं है।';
    if (aspectingPlanets.length > 0) {
      let pts = 8;
      aspectingPlanets.forEach((ap) => {
        if (ap.code === 'Ju') pts += 4;
        else if (isBen(ap)) pts += 3;
        else pts -= 2;
      });
      p3 = clamp(pts, 1, 15);
      p3Reason = `भाव पर ${aspectingPlanets.map((a) => planetNameHi(a.code)).join(', ')} की दृष्टि है।`;
    }

    // Pillar 4: Natural Karaka (max 15) + Karako Bhava Nashaya
    let p4 = 8;
    let karakaNashayaActive = false;
    let karakaNashayaNote = 'नहीं (सुरक्षित)';
    let p4Reason = `मुख्य कारक ${planetNameHi(meta.primaryKaraka)} सामान्य स्थिति में है।`;
    if (primaryKarakaPlanet) {
      let pts = 9;
      if ([1, 4, 5, 7, 9, 10, 11].includes(primaryKarakaPlanet.house)) pts += 3;
      else if ([6, 8, 12].includes(primaryKarakaPlanet.house)) pts -= 3;
      if (primaryKarakaPlanet.dignity === 'exalted' || primaryKarakaPlanet.dignity === 'own_sign') pts += 3;
      else if (primaryKarakaPlanet.dignity === 'debilitated') pts -= 4;
      if (primaryKarakaPlanet.combust) pts -= 2;
      if (meta.karakaNashayaApplies && primaryKarakaPlanet.house === h) {
        karakaNashayaActive = true;
        const ownOrExalted = primaryKarakaPlanet.dignity === 'own_sign' || primaryKarakaPlanet.dignity === 'exalted';
        if (ownOrExalted) {
          karakaNashayaNote = 'अपवाद सक्रिय (स्वराशि/उच्च से दोष भंग)';
        } else {
          karakaNashayaNote = 'सक्रिय (कारक स्व-भाव में स्थित)';
          pts -= 3;
        }
      }
      p4 = clamp(pts, 2, 15);
      p4Reason = `कारक ${planetNameHi(meta.primaryKaraka)} ${primaryKarakaPlanet.house}वें भाव में ${DIGNITY_HI[primaryKarakaPlanet.dignity] || 'सामान्य'} है।`;
    }

    // Pillar 5: Kartari (max 8)
    const p5 = kartariPts;
    const p5Reason = kartariType === 'shubha'
      ? 'दोनों पार्श्व भावों में शुभ ग्रह होने से शुभ कर्तरी सुरक्षा प्राप्त है।'
      : kartariType === 'papa'
        ? 'दोनों पार्श्व भावों में पाप ग्रह होने से दबाव (पाप कर्तरी) बन रहा है।'
        : 'पार्श्व भावों का प्रभाव संतुलित है।';

    // Pillar 6: Ashtakavarga (SAV) & Navamsha (max 10)
    const savBindu = chartData.savBySign[signNum] !== undefined ? chartData.savBySign[signNum] : null;
    let p6 = 5;
    let d9StatusHi = 'सामान्य';
    if (savBindu !== null) {
      p6 = savBindu >= 30 ? 7 : savBindu >= 28 ? 6 : savBindu >= 25 ? 5 : 3;
    }
    if (lordPlanet && lordPlanet.d9Sign) {
      const d9Dig = getPlanetDignity(lordCode, lordPlanet.d9Sign);
      d9StatusHi = `${signNameHi(lordPlanet.d9Sign)} (${DIGNITY_HI[d9Dig] || 'सामान्य'})`;
      if (d9Dig === 'exalted' || d9Dig === 'own_sign' || lordPlanet.d9Sign === lordPlanet.sign) p6 += 3;
      else if (d9Dig === 'friendly') p6 += 2;
      else if (d9Dig === 'debilitated') p6 -= 2;
    }
    p6 = clamp(p6, 1, 10);
    const p6Reason = `${savBindu !== null ? `अष्टकवर्ग ${savBindu} बिंदु` : 'अष्टकवर्ग मानक'} · नवमांश में भावेश ${d9StatusHi}।`;

    // Pillar 7: Dasha-Gochar Timing (max 9)
    let p7 = 5;
    let dashaActive = false;
    const ad = chartData.activeDasha;
    const relevantPlanets = new Set([lordCode, meta.primaryKaraka, ...occupants.map((o) => o.code)]);
    if (ad.md && relevantPlanets.has(ad.md)) {
      p7 += 2;
      dashaActive = true;
    }
    if (ad.ad && relevantPlanets.has(ad.ad)) {
      p7 += 2;
      dashaActive = true;
    }
    if (ad.pd && relevantPlanets.has(ad.pd)) {
      p7 += 1;
      dashaActive = true;
    }
    // Check live BhavaSiddhiEngine if available on globalObj
    let engineSiddhi = null;
    try {
      const bse = (ctx && ctx.bhavaSiddhiEngine) || (globalObj && globalObj.BhavaSiddhiEngine);
      if (bse && typeof bse.evaluateBhavaSiddhiAtDate === 'function' && chartData.rawChart && chartData.rawChart.planets) {
        engineSiddhi = bse.evaluateBhavaSiddhiAtDate(chartData.rawChart, ctx && ctx.transitChart, h, {});
      }
    } catch (_) {
      engineSiddhi = null;
    }
    if (engineSiddhi && Number.isFinite(Number(engineSiddhi.score))) {
      p7 = clamp(Math.round((Number(engineSiddhi.score) / 100) * 9), 1, 9);
      if (engineSiddhi.dashaSupport && engineSiddhi.dashaSupport.active) dashaActive = true;
    }
    p7 = clamp(p7, 1, 9);
    const dashaLabel = ad.md
      ? `${planetNameHi(ad.md)} महादशा${ad.ad ? ` / ${planetNameHi(ad.ad)} अंतर्दशा` : ''}${ad.pd ? ` / ${planetNameHi(ad.pd)} प्रत्यंतर` : ''}`
      : (ad.summaryHi || 'वर्तमान दशा-गोचर सक्रियता');
    const p7Reason = dashaActive
      ? `${dashaLabel} से इस भाव को प्रत्यक्ष सक्रियता मिल रही है।`
      : `${dashaLabel} में मध्यम गोचर समर्थन है।`;

    // Build 7 pillars (override from precomputed if supplied)
    const defaultPillars = [
      { id: 'bhavesh', nameHi: 'भावेश बल व स्थिति', score: p1, max: 25, reasonHi: p1Reason },
      { id: 'occupants', nameHi: 'भाव में स्थित ग्रह', score: p2, max: 18, reasonHi: p2Reason },
      { id: 'aspects', nameHi: 'भाव व भावेश पर दृष्टि', score: p3, max: 15, reasonHi: p3Reason },
      { id: 'karaka', nameHi: 'नैसर्गिक कारक बल', score: p4, max: 15, reasonHi: p4Reason },
      { id: 'kartari', nameHi: 'कर्तरी योग (शुभ/पाप)', score: p5, max: 8, reasonHi: p5Reason },
      { id: 'sav_d9', nameHi: 'अष्टकवर्ग व नवमांश पुष्टि', score: p6, max: 10, reasonHi: p6Reason },
      { id: 'dasha_gochar', nameHi: 'वर्तमान दशा-गोचर सक्रियता', score: p7, max: 9, reasonHi: p7Reason }
    ];

    const pillars = (pre && Array.isArray(pre.pillars) && pre.pillars.length > 0)
      ? pre.pillars.map((pl, idx) => {
          const rawScore = Number(pl.score !== undefined ? pl.score : pl.points);
          const rawMax = Number(pl.max !== undefined ? pl.max : (pl.max_points !== undefined ? pl.max_points : (defaultPillars[idx] && defaultPillars[idx].max)));
          return {
            id: pl.id || pl.key || (defaultPillars[idx] && defaultPillars[idx].id) || `p${idx + 1}`,
            nameHi: pl.nameHi || pl.name_hi || pl.labelHi || (defaultPillars[idx] && defaultPillars[idx].nameHi) || `स्तंभ ${idx + 1}`,
            score: Number.isFinite(rawScore) ? rawScore : 0,
            max: Number.isFinite(rawMax) && rawMax > 0 ? rawMax : 10,
            reasonHi: pl.reasonHi || pl.reason_hi || pl.summaryHi || (defaultPillars[idx] && defaultPillars[idx].reasonHi) || ''
          };
        })
      : defaultPillars;

    const computedTotal = clamp(pillars.reduce((acc, pl) => acc + (Number(pl.score) || 0), 0), 0, 100);
    const totalScore = pre && Number.isFinite(Number(pre.score !== undefined ? pre.score : pre.totalScore))
      ? clamp(Math.round(Number(pre.score !== undefined ? pre.score : pre.totalScore)), 0, 100)
      : computedTotal;

    const verdictTier = getVerdictTier(totalScore);
    const speakBand = totalScore >= 65 ? 'strong' : totalScore >= 45 ? 'mixed' : 'weak';
    const bankLines = (MODERN_SPEAKING_BANK[h] && MODERN_SPEAKING_BANK[h][speakBand]) || [];
    const speakPoints = (pre && Array.isArray(pre.speakPoints) && pre.speakPoints.length > 0)
      ? pre.speakPoints
      : (pre && Array.isArray(pre.speakingPointsHi) && pre.speakingPointsHi.length > 0)
        ? pre.speakingPointsHi
        : bankLines;

    const bhaveshFormulaHi = (pre && pre.bhaveshFormulaHi) || (lordPlanet
      ? `${meta.shortHi} भाव का स्वामी ${planetNameHi(lordCode)} ${lordPlanet.house}वें भाव में होने से ${meta.domainHi.split(',')[0]} का संबंध ${HOUSE_META[lordPlanet.house].shortHi} भाव से जुड़ता है।`
      : `${meta.shortHi} भाव के स्वामी ${planetNameHi(lordCode)} के बल से फल निर्धारित होंगे।`);

    const timingSummaryHi = (pre && pre.timingSummaryHi) ||
      (engineSiddhi && engineSiddhi.summaryHi) ||
      (dashaActive
        ? `वर्तमान ${dashaLabel} इस भाव को सक्रिय कर रही है — आगामी 6–12 माह में स्पष्ट परिणाम दिखने के योग हैं।`
        : `${planetNameHi(lordCode)} या ${planetNameHi(meta.primaryKaraka)} की महादशा/अंतर्दशा तथा गुरु-शनि के अनुकूल गोचर में मुख्य फलित होगा।`);

    const upcomingWindows = (pre && Array.isArray(pre.upcomingWindows)) ? pre.upcomingWindows.slice(0, 3) : [];
    const remedies = (pre && Array.isArray(pre.remedies) && pre.remedies.length > 0)
      ? pre.remedies.slice(0, 3)
      : meta.defaultRemedy.slice();

    const yogasCautions = [];
    yogasCautions.push(`भावेश योग: ${bhaveshFormulaHi}`);
    if (kartariType === 'shubha') {
      yogasCautions.push('शुभ योग: दोनों पार्श्व भावों में शुभ ग्रह होने से शुभ कर्तरी सुरक्षा प्राप्त है।');
    } else if (kartariType === 'papa') {
      yogasCautions.push('सावधानी: पाप कर्तरी प्रभाव के कारण निर्णय धैर्य व विचारपूर्वक लें।');
    } else if (aspectingPlanets.length > 0) {
      yogasCautions.push(`दृष्टि प्रभाव: ${aspectingPlanets.map((a) => planetNameHi(a.code)).join(', ')} की दृष्टि इस भाव के फलों को दिशा दे रही है।`);
    }
    if (karakaNashayaActive) {
      yogasCautions.push(`कारक सावधानी: कारको भाव नाशाय — ${karakaNashayaNote}।`);
    } else {
      yogasCautions.push(`बल पुष्टि: ${p6Reason}`);
    }

    const timingLines = [timingSummaryHi];
    if (dashaLabel) {
      timingLines.push(`सक्रिय दशा: ${dashaLabel}।`);
    }
    if (upcomingWindows.length > 0) {
      const winTxt = upcomingWindows
        .map((w) => `${w.startDateHi || w.start || ''} – ${w.endDateHi || w.end || ''}${w.peakScore ? ` (${w.peakScore}%)` : ''}`)
        .join(', ');
      timingLines.push(`आगामी अनुकूल अवधि: ${winTxt}`);
    }

    const matchedSutras = (pre && Array.isArray(pre.sutras) && pre.sutras.length > 0)
      ? pre.sutras.filter((s) => !isExcludedSource(s))
      : collectMatchedSutras(ctx, h, lordCode, lordPlanet && lordPlanet.house);

    return {
      house: h,
      meta,
      signNum,
      signHi: signNameHi(signNum),
      score: totalScore,
      verdictTier,
      stripTier: getStripTierClass(totalScore),
      pillars,
      trinity: {
        bhava: {
          rashiHi: `${signNameHi(signNum)} (${signNum})`,
          occupantsHi: occupants.length > 0
            ? occupants.map((o) => `${planetNameHi(o.code)}${o.retro ? ' (व)' : ''}${o.combust ? ' (अ)' : ''}`).join(', ')
            : 'कोई ग्रह नहीं (रिक्त)',
          aspectsHi: aspectingPlanets.length > 0
            ? aspectingPlanets.map((a) => planetNameHi(a.code)).join(', ')
            : 'कोई विशेष दृष्टि नहीं',
          kartariHi: kartariLabelHi,
          savHi: savBindu !== null ? `${savBindu} बिंदु` : 'मानक (SAV उपलब्ध नहीं)'
        },
        bhavesh: {
          lordHi: planetNameHi(lordCode),
          placedHi: lordPlanet
            ? `${lordPlanet.house}वाँ भाव (${signNameHi(lordPlanet.sign)})`
            : 'उपलब्ध नहीं',
          stateHi: lordPlanet
            ? [
                DIGNITY_HI[lordPlanet.dignity] || 'सामान्य',
                lordPlanet.combust ? 'अस्त' : null,
                lordPlanet.retro ? 'वक्री' : null
              ].filter(Boolean).join(' · ')
            : '—',
          navamshaHi: d9StatusHi,
          formulaHi: bhaveshFormulaHi
        },
        karaka: {
          primaryHi: planetNameHi(meta.primaryKaraka),
          secondaryHi: secondaryKarakaPlanets.map((s) => planetNameHi(s.code)).join(', ') || '—',
          placedHi: primaryKarakaPlanet
            ? `${primaryKarakaPlanet.house}वाँ भाव (${signNameHi(primaryKarakaPlanet.sign)})`
            : 'उपलब्ध नहीं',
          strengthHi: primaryKarakaPlanet
            ? [
                DIGNITY_HI[primaryKarakaPlanet.dignity] || 'सामान्य',
                primaryKarakaPlanet.combust ? 'अस्त' : null,
                primaryKarakaPlanet.retro ? 'वक्री' : null
              ].filter(Boolean).join(' · ')
            : '—',
          nashayaHi: karakaNashayaNote,
          nashayaActive: karakaNashayaActive
        },
        synthesisHi: `${meta.ordinalHi} (${signNameHi(signNum)}) का स्वामी ${planetNameHi(lordCode)} और कारक ${planetNameHi(meta.primaryKaraka)} मिलकर "${verdictTier.labelHi}" (${totalScore}/100) परिणाम दे रहे हैं।`
      },
      speakPoints,
      timingSummaryHi,
      timingLines,
      yogasCautions,
      dashaLabel,
      dashaActive,
      upcomingWindows,
      remedies,
      matchedSutras,
      activeTopicId: activeTopicId || null
    };
  }

  function resolveSearchQuery(query, ctx) {
    const q = String(query || '').trim();
    if (!q) return null;
    const lower = q.toLowerCase();

    // 1. Direct house number (e.g. "7", "7th", "7वां", "भाव 10")
    const numMatch = lower.match(/(?:^|\s|भाव\s*|house\s*)(1[0-2]|[1-9])(?:\s*(?:st|nd|rd|th|वाँ|वां|वा|भाव|house))?(?:\s|$)/i);
    if (numMatch) {
      const h = normalizeHouseNum(Number(numMatch[1]));
      return { house: h, topicId: null, hintHi: `→ ${HOUSE_META[h].ordinalHi} (${h})` };
    }

    // 2. Hindi ordinal house names
    const ordinals = ['', 'प्रथम', 'द्वितीय', 'तृतीय', 'चतुर्थ', 'पंचम', 'षष्ठ', 'सप्तम', 'अष्टम', 'नवम', 'दशम', 'एकादश', 'द्वादश'];
    for (let h = 1; h <= 12; h += 1) {
      if (lower.includes(ordinals[h])) {
        return { house: h, topicId: null, hintHi: `→ ${HOUSE_META[h].ordinalHi} (${h})` };
      }
    }

    // 3. Planet name lookup -> jump to the house where that planet sits in D1
    const planetKeys = Object.keys(PLANET_ALIAS_MAP);
    for (let i = 0; i < planetKeys.length; i += 1) {
      const pk = planetKeys[i];
      if (lower === pk || lower.includes(` ${pk}`) || lower.startsWith(`${pk} `) || (pk.length >= 3 && lower.includes(pk))) {
        const code = PLANET_ALIAS_MAP[pk];
        const chartData = extractChartData(ctx);
        const found = chartData.planets.find((p) => p.code === code);
        if (found) {
          return {
            house: found.house,
            topicId: null,
            hintHi: `→ ${planetNameHi(code)} (${found.house}वाँ भाव)`
          };
        }
      }
    }

    // 4. Keyword match (Hindi + Hinglish + English; word-boundary safe for short ASCII words)
    for (let i = 0; i < SEARCH_KEYWORD_RULES.length; i += 1) {
      const rule = SEARCH_KEYWORD_RULES[i];
      for (let j = 0; j < rule.words.length; j += 1) {
        const w = rule.words[j];
        const isShortAscii = /^[a-z0-9]{1,3}$/.test(w);
        const matched = isShortAscii
          ? new RegExp(`(?:^|[^a-z0-9])${w}(?:$|[^a-z0-9])`).test(lower)
          : lower.includes(w);
        if (matched) {
          return {
            house: rule.house,
            topicId: rule.topicId,
            hintHi: `→ ${HOUSE_META[rule.house].ordinalHi} (${rule.house})`
          };
        }
      }
    }

    // 5. Fallback to BhavaSiddhiEngine if available
    try {
      const bse = (ctx && ctx.bhavaSiddhiEngine) || (globalObj && globalObj.BhavaSiddhiEngine);
      if (bse && typeof bse.resolveBhavaFromTopicOrQuestion === 'function') {
        const res = bse.resolveBhavaFromTopicOrQuestion(q);
        const h = Number(res && (res.primaryHouse || res.bhava || res.house || res));
        if (h >= 1 && h <= 12) {
          return { house: h, topicId: null, hintHi: `→ ${HOUSE_META[h].ordinalHi} (${h})` };
        }
      }
    } catch (_) {
      // Ignore fallback error
    }

    return null;
  }

  function renderNorthIndianSvg(chartData, allHouses, selectedHouse) {
    const x0 = 10; const y0 = 10; const x1 = 450; const y1 = 350;
    const mx = 230; const my = 180;
    const qx1 = 120; const qx3 = 340; const qy1 = 95; const qy3 = 265;

    const housePolys = {
      1:  `${mx},${y0} ${qx3},${qy1} ${mx},${my} ${qx1},${qy1}`,
      2:  `${x0},${y0} ${mx},${y0} ${qx1},${qy1}`,
      3:  `${x0},${y0} ${qx1},${qy1} ${x0},${my}`,
      4:  `${x0},${my} ${qx1},${qy1} ${mx},${my} ${qx1},${qy3}`,
      5:  `${x0},${my} ${qx1},${qy3} ${x0},${y1}`,
      6:  `${x0},${y1} ${qx1},${qy3} ${mx},${y1}`,
      7:  `${mx},${my} ${qx3},${qy3} ${mx},${y1} ${qx1},${qy3}`,
      8:  `${mx},${y1} ${qx3},${qy3} ${x1},${y1}`,
      9:  `${x1},${my} ${x1},${y1} ${qx3},${qy3}`,
      10: `${mx},${my} ${qx3},${qy1} ${x1},${my} ${qx3},${qy3}`,
      11: `${x1},${y0} ${x1},${my} ${qx3},${qy1}`,
      12: `${mx},${y0} ${x1},${y0} ${qx3},${qy1}`
    };

    const signCoords = {
      1: [230, 158], 2: [120, 77], 3: [96, 97], 4: [202, 180],
      5: [96, 263], 6: [120, 283], 7: [230, 202], 8: [340, 283],
      9: [364, 263], 10: [258, 180], 11: [364, 97], 12: [340, 77]
    };

    const planetCenters = {
      1: [230, 82], 2: [120, 38], 3: [48, 95], 4: [112, 180],
      5: [48, 265], 6: [120, 322], 7: [230, 276], 8: [340, 322],
      9: [412, 265], 10: [348, 180], 11: [412, 95], 12: [340, 38]
    };

    const dotCoords = {
      1: [230, 24], 2: [40, 22], 3: [22, 42], 4: [30, 180],
      5: [22, 318], 6: [40, 338], 7: [230, 336], 8: [420, 338],
      9: [438, 318], 10: [430, 180], 11: [438, 42], 12: [420, 22]
    };

    const byHouse = {};
    for (let h = 1; h <= 12; h += 1) byHouse[h] = [];
    (chartData.planets || []).forEach((p) => {
      if (byHouse[p.house]) byHouse[p.house].push(p);
    });

    const parts = [];
    parts.push('<svg class="tsj-sf-kundli-svg" viewBox="0 0 460 360" role="img" aria-label="क्लिकेबल उत्तर भारतीय जन्म कुंडली">');
    parts.push(`<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" class="tsj-sf-svg-frame" />`);

    for (let h = 1; h <= 12; h += 1) {
      const hm = allHouses[h];
      const isSelected = h === selectedHouse;
      const signNum = ((chartData.lagnaSign + h - 2) % 12) + 1;
      const [sx, sy] = signCoords[h];
      const [px, py] = planetCenters[h];
      const [dx, dy] = dotCoords[h];
      const tierCls = hm ? `tsj-sf-dot-${hm.stripTier}` : 'tsj-sf-dot-mid';
      const pList = byHouse[h];

      parts.push(
        `<g class="tsj-sf-house-g${isSelected ? ' is-selected' : ''}" data-sf-house="${h}" data-house="${h}" role="button" tabindex="0" aria-pressed="${isSelected ? 'true' : 'false'}" aria-label="${esc(`${HOUSE_META[h].ordinalHi} · ${signNameHi(signNum)} राशि`)}">`
      );
      parts.push(`<polygon points="${housePolys[h]}" class="tsj-sf-house-poly" />`);
      parts.push(`<circle cx="${dx}" cy="${dy}" r="4" class="tsj-sf-status-dot ${tierCls}" />`);
      parts.push(`<text x="${sx}" y="${sy}" class="tsj-sf-rashi-num" text-anchor="middle" dominant-baseline="middle">${signNum}</text>`);

      if (pList.length > 0) {
        const perRow = pList.length > 3 ? 2 : 1;
        const rows = [];
        for (let i = 0; i < pList.length; i += perRow) {
          rows.push(pList.slice(i, i + perRow));
        }
        const lineH = rows.length >= 3 ? 13 : 15;
        const startY = py - ((rows.length - 1) * lineH) / 2;
        rows.forEach((row, rIdx) => {
          const yPos = startY + rIdx * lineH;
          const xOffsets = row.length === 2 ? [-20, 20] : [0];
          row.forEach((pl, cIdx) => {
            const label = `${planetShortHi(pl.code)}${pl.retro ? '(व)' : ''}${pl.combust ? '(अ)' : ''}`;
            const tone = (PLANET_META[pl.code] && PLANET_META[pl.code].tone) || 'default';
            parts.push(
              `<text x="${px + xOffsets[cIdx]}" y="${yPos}" class="tsj-sf-planet-txt tsj-sf-ptone-${tone}" text-anchor="middle" dominant-baseline="middle">${esc(label)}</text>`
            );
          });
        });
      }
      parts.push('</g>');
    }
    parts.push('</svg>');
    return parts.join('');
  }

  function renderSouthIndianSvg(chartData, allHouses, selectedHouse) {
    // 12 signs fixed around perimeter of 4x4 grid (col, row)
    const signCells = {
      12: [0, 0], 1: [1, 0], 2: [2, 0], 3: [3, 0],
      11: [0, 1],                       4: [3, 1],
      10: [0, 2],                       5: [3, 2],
      9:  [0, 3], 8: [1, 3], 7: [2, 3], 6: [3, 3]
    };
    const cellW = 110;
    const cellH = 85;
    const pad = 10;

    const byHouse = {};
    for (let h = 1; h <= 12; h += 1) byHouse[h] = [];
    (chartData.planets || []).forEach((p) => {
      if (byHouse[p.house]) byHouse[p.house].push(p);
    });

    const parts = [];
    parts.push('<svg class="tsj-sf-kundli-svg" viewBox="0 0 460 360" role="img" aria-label="क्लिकेबल दक्षिण भारतीय जन्म कुंडली">');
    parts.push(`<rect x="${pad}" y="${pad}" width="${cellW * 4}" height="${cellH * 4}" class="tsj-sf-svg-frame" />`);
    parts.push(`<rect x="${pad + cellW}" y="${pad + cellH}" width="${cellW * 2}" height="${cellH * 2}" class="tsj-sf-south-center" />`);
    parts.push(`<text x="230" y="170" class="tsj-sf-center-title" text-anchor="middle">जन्म कुंडली</text>`);
    parts.push(`<text x="230" y="192" class="tsj-sf-center-sub" text-anchor="middle">${esc(signNameHi(chartData.lagnaSign))} लग्न</text>`);

    for (let sign = 1; sign <= 12; sign += 1) {
      const [col, row] = signCells[sign];
      const h = ((sign - chartData.lagnaSign + 12) % 12) + 1;
      const hm = allHouses[h];
      const isSelected = h === selectedHouse;
      const x = pad + col * cellW;
      const y = pad + row * cellH;
      const tierCls = hm ? `tsj-sf-dot-${hm.stripTier}` : 'tsj-sf-dot-mid';
      const pList = byHouse[h];

      parts.push(
        `<g class="tsj-sf-house-g${isSelected ? ' is-selected' : ''}" data-sf-house="${h}" data-house="${h}" role="button" tabindex="0" aria-pressed="${isSelected ? 'true' : 'false'}" aria-label="${esc(`${HOUSE_META[h].ordinalHi} · ${signNameHi(sign)} राशि`)}">`
      );
      parts.push(`<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" class="tsj-sf-house-poly" />`);
      parts.push(`<circle cx="${x + cellW - 10}" cy="${y + 11}" r="3.5" class="tsj-sf-status-dot ${tierCls}" />`);
      parts.push(`<text x="${x + 7}" y="${y + 14}" class="tsj-sf-rashi-num" text-anchor="start">${sign} · भा${h}</text>`);

      if (pList.length > 0) {
        const txt = pList.map((pl) => `${planetShortHi(pl.code)}${pl.retro ? '(व)' : ''}`).join(' ');
        parts.push(`<text x="${x + cellW / 2}" y="${y + cellH / 2 + 8}" class="tsj-sf-planet-txt" text-anchor="middle">${esc(txt)}</text>`);
      }
      parts.push('</g>');
    }
    parts.push('</svg>');
    return parts.join('');
  }

  function createInitialState(ctx) {
    const c = ctx || {};
    let storedStyle = 'north';
    try {
      if (globalObj && globalObj.localStorage) {
        const s = globalObj.localStorage.getItem(CHART_STYLE_STORAGE_KEY);
        if (s === 'north' || s === 'south') storedStyle = s;
      }
    } catch (_) {
      storedStyle = 'north';
    }
    const resolvedChartId = String(
      c.chartId || (c.rec && c.rec.id) || (c.client && c.client.id) || (c.chart && c.chart.id) || 'default_chart'
    );
    const resolvedClientId = String(
      c.clientId || (c.rec && (c.rec.client_id || c.rec.id)) || (c.client && (c.client.client_id || c.client.id)) || (c.chart && c.chart.id) || 'default_client'
    );
    return {
      chartId: resolvedChartId,
      clientId: resolvedClientId,
      selectedHouse: normalizeHouseNum(c.selectedHouse || c.initialHouse || 1),
      activeTopicId: c.activeTopicId || null,
      searchQuery: c.searchQuery || '',
      searchResolvedHintHi: '',
      chartStyle: c.chartStyle === 'south' ? 'south' : storedStyle,
      stagedHouses: Object.assign({}, c.stagedHouses || {}),
      copiedFeedback: false,
      editingTarget: null, // { section, index } | null
      addingSection: null, // sectionKey | null
      editNotice: ''
    };
  }

  function buildAllHouses(chartData, ctx, activeTopicId) {
    const map = {};
    for (let h = 1; h <= 12; h += 1) {
      map[h] = evaluateHouseModel(chartData, ctx, h, activeTopicId);
    }
    return map;
  }

  function getDefaultSectionLines(hm) {
    const baseConclusion = Array.isArray(hm.speakPoints) && hm.speakPoints.length > 0
      ? hm.speakPoints.slice()
      : [hm.trinity.synthesisHi];
    const baseTiming = Array.isArray(hm.timingLines) && hm.timingLines.length > 0
      ? hm.timingLines.slice()
      : [hm.timingSummaryHi];
    const baseYogas = Array.isArray(hm.yogasCautions) && hm.yogasCautions.length > 0
      ? hm.yogasCautions.slice()
      : [hm.trinity.bhavesh.formulaHi];
    const baseRemedies = Array.isArray(hm.remedies) && hm.remedies.length > 0
      ? hm.remedies.slice()
      : hm.meta.defaultRemedy.slice();
    return {
      conclusion: baseConclusion,
      timing: baseTiming,
      yogasCautions: baseYogas,
      remedies: baseRemedies
    };
  }

  function getResolvedHouseSections(hm, chartId) {
    const defaults = getDefaultSectionLines(hm);
    const saved = getHouseEdits(chartId, hm.house);
    const resolved = {};
    const editedFlags = {};
    let anyEdited = false;

    EDITABLE_SECTIONS.forEach((sec) => {
      const k = sec.key;
      if (saved && Array.isArray(saved[k])) {
        resolved[k] = saved[k].slice();
        editedFlags[k] = true;
        anyEdited = true;
      } else {
        resolved[k] = defaults[k].slice();
        editedFlags[k] = false;
      }
    });

    return { resolved, editedFlags, anyEdited, defaults };
  }

  function renderEditableCardHtml(secMeta, lines, isSectionEdited, state, extraHtml) {
    const secKey = secMeta.key;
    const isAdding = state.addingSection === secKey;
    const editingTarget = state.editingTarget;

    const itemsHtml = lines.length > 0
      ? lines.map((line, idx) => {
          const isEditingThis = Boolean(
            editingTarget && editingTarget.section === secKey && editingTarget.index === idx
          );
          if (isEditingThis) {
            return (
              `<li class="tsj-sf-edit-item is-editing" data-sf-section="${esc(secKey)}" data-sf-idx="${idx}">` +
                `<div class="tsj-sf-inline-editor">` +
                  `<textarea class="tsj-sf-inline-textarea" rows="2" data-sf-edit-textarea="1" aria-label="${esc(secMeta.titleHi)} संपादन">${esc(line)}</textarea>` +
                  `<div class="tsj-sf-inline-editor-actions">` +
                    `<button type="button" class="tsj-sf-btn-primary" data-sf-save-line="${esc(secKey)}" data-sf-line-idx="${idx}">✓ सहेजें</button>` +
                    `<button type="button" class="tsj-sf-btn-ghost" data-sf-cancel-edit="1">रद्द करें</button>` +
                  `</div>` +
                `</div>` +
              `</li>`
            );
          }
          return (
            `<li class="tsj-sf-edit-item" data-sf-section="${esc(secKey)}" data-sf-idx="${idx}">` +
              `<span class="tsj-sf-line-text">${esc(line)}</span>` +
              `<span class="tsj-sf-line-actions">` +
                `<button type="button" class="tsj-sf-micro-btn" data-sf-edit-line="${esc(secKey)}" data-sf-line-idx="${idx}" title="इस बिंदु को संपादित करें">✎ संपादित करें</button>` +
                `<button type="button" class="tsj-sf-micro-btn tsj-sf-micro-danger" data-sf-delete-line="${esc(secKey)}" data-sf-line-idx="${idx}" title="इस बिंदु को हटाएँ">✕ हटाएँ</button>` +
              `</span>` +
            `</li>`
          );
        }).join('')
      : `<li class="tsj-sf-empty-line">कोई बिंदु नहीं — नीचे "+ नया बिंदु जोड़ें" से पंडित जी का कथन जोड़ें।</li>`;

    const addBoxHtml = isAdding
      ? `<div class="tsj-sf-inline-editor tsj-sf-add-editor">` +
          `<textarea class="tsj-sf-inline-textarea" rows="2" data-sf-add-textarea="1" placeholder="पंडित जी का नया बिंदु यहाँ लिखें..."></textarea>` +
          `<div class="tsj-sf-inline-editor-actions">` +
            `<button type="button" class="tsj-sf-btn-primary" data-sf-save-new-line="${esc(secKey)}">✓ बिंदु जोड़ें</button>` +
            `<button type="button" class="tsj-sf-btn-ghost" data-sf-cancel-add="1">रद्द करें</button>` +
          `</div>` +
        `</div>`
      : '';

    return (
      `<section class="tsj-sf-card tsj-sf-card-editable tsj-sf-card-${esc(secKey)}" data-sf-card="${secMeta.num}" data-sf-edit-section="${esc(secKey)}">` +
        `<div class="tsj-sf-card-header">` +
          `<div>` +
            `<h3 class="tsj-sf-card-title">${esc(secMeta.titleHi)}${isSectionEdited ? ' <span class="tsj-sf-edited-badge">संपादित</span>' : ''}</h3>` +
            `<p class="tsj-sf-card-sub">${esc(secMeta.subHi)}</p>` +
          `</div>` +
          `<div class="tsj-sf-card-actions">` +
            `<button type="button" class="tsj-sf-btn-ghost" data-sf-add-line="${esc(secKey)}">+ नया बिंदु जोड़ें</button>` +
          `</div>` +
        `</div>` +
        `<ul class="tsj-sf-edit-list">${itemsHtml}</ul>` +
        addBoxHtml +
        (extraHtml || '') +
      `</section>`
    );
  }

  function renderRightColumnCardsHtml(houseModel, state) {
    const hm = houseModel;
    const isStaged = Boolean(state.stagedHouses && state.stagedHouses[hm.house]);
    const { resolved, editedFlags, anyEdited } = getResolvedHouseSections(hm, state.chartId);

    // Compact House Hero + Action Toolbar (Copy Edited Speaking Points, Stage PDF, Reset House Edits)
    const heroBanner = (
      `<section class="tsj-sf-card tsj-sf-house-hero" data-sf-house-hero="1">` +
        `<div class="tsj-sf-card-header tsj-sf-hero-top">` +
          `<div>` +
            `<h3 class="tsj-sf-card-title">${esc(`${hm.meta.ordinalHi} (${hm.signHi} राशि) — ${hm.meta.shortHi}`)}${anyEdited ? ' <span class="tsj-sf-edited-badge">पंडित जी द्वारा संपादित</span>' : ''}</h3>` +
            `<p class="tsj-sf-card-sub">${esc(hm.meta.domainHi)}</p>` +
          `</div>` +
          `<div class="tsj-sf-score-hero tsj-sf-tier-${hm.stripTier}">` +
            `<span class="tsj-sf-score-big">${esc(hm.score)}<small>/100</small></span>` +
            `<span class="tsj-sf-verdict-badge tsj-sf-tier-${hm.stripTier}">${esc(hm.verdictTier.labelHi)}</span>` +
          `</div>` +
        `</div>` +
        `<div class="tsj-sf-hero-toolbar">` +
          `<button type="button" class="tsj-sf-btn-primary" data-sf-action="copy-speak">${state.copiedFeedback ? '✓ बोलने के बिंदु कॉपी हुए' : '📋 बोलने के मुख्य बिंदु कॉपी करें'}</button>` +
          `<button type="button" class="tsj-sf-btn-ghost${isStaged ? ' is-active' : ''}" data-sf-action="stage-pdf" aria-pressed="${isStaged ? 'true' : 'false'}">${isStaged ? '✓ PDF हेतु चयनित' : '+ PDF में जोड़ें'}</button>` +
          `<button type="button" class="tsj-sf-btn-ghost tsj-sf-btn-reset" data-sf-action="reset-house" title="इस भाव के सभी संपादन डिफ़ॉल्ट पर रीसेट करें">↺ डिफ़ॉल्ट रीसेट</button>` +
        `</div>` +
        (state.editNotice ? `<div class="tsj-sf-edit-notice" role="status">${esc(state.editNotice)}</div>` : '') +
      `</section>`
    );

    const windowsHtml = hm.upcomingWindows.length > 0
      ? `<div class="tsj-sf-windows-list">${hm.upcomingWindows.map((w) =>
          `<span class="tsj-sf-window-chip">${esc(w.startDateHi || w.start || '')} – ${esc(w.endDateHi || w.end || '')}${w.peakScore ? ` (${esc(w.peakScore)}%)` : ''}</span>`
        ).join('')}</div>`
      : '';

    // 4 Scannable, 100% Inline-Editable Cards
    const card1 = renderEditableCardHtml(EDITABLE_SECTIONS[0], resolved.conclusion, editedFlags.conclusion, state, '');
    const card2 = renderEditableCardHtml(EDITABLE_SECTIONS[1], resolved.timing, editedFlags.timing, state, windowsHtml);
    const card3 = renderEditableCardHtml(EDITABLE_SECTIONS[2], resolved.yogasCautions, editedFlags.yogasCautions, state, '');
    const card4 = renderEditableCardHtml(EDITABLE_SECTIONS[3], resolved.remedies, editedFlags.remedies, state, '');

    // Collapsible "शास्त्रीय प्रमाण देखें" Drawer (7-Pillars + Trinity + Classical Sutras)
    const pillarsHtml = hm.pillars.map((pl) => {
      const pct = pl.max > 0 ? clamp(Math.round((pl.score / pl.max) * 100), 0, 100) : 0;
      const barTier = pct >= 65 ? 'high' : pct >= 45 ? 'mid' : 'low';
      return (
        `<div class="tsj-sf-pillar-row">` +
          `<div class="tsj-sf-pillar-head">` +
            `<span class="tsj-sf-pillar-name">${esc(pl.nameHi)}</span>` +
            `<span class="tsj-sf-pillar-val">${esc(pl.score)} / ${esc(pl.max)}</span>` +
          `</div>` +
          `<div class="tsj-sf-pillar-track"><div class="tsj-sf-pillar-fill tsj-sf-fill-${barTier}" style="width:${pct}%"></div></div>` +
          `<div class="tsj-sf-pillar-reason">${esc(pl.reasonHi)}</div>` +
        `</div>`
      );
    }).join('');

    const tr = hm.trinity;
    const trinityHtml = (
      `<div class="tsj-sf-drawer-subhead">भाव · भावेश · कारक त्रिक विश्लेषण <span class="tsj-sf-varga-pill">${esc(hm.meta.varga)} वर्ग संदर्भ</span></div>` +
      `<div class="tsj-sf-trinity-grid">` +
        `<div class="tsj-sf-mini-card">` +
          `<div class="tsj-sf-mini-title">भाव (स्थिति)</div>` +
          `<dl class="tsj-sf-dl">` +
            `<dt>राशि</dt><dd>${esc(tr.bhava.rashiHi)}</dd>` +
            `<dt>स्थित ग्रह</dt><dd>${esc(tr.bhava.occupantsHi)}</dd>` +
            `<dt>दृष्टि</dt><dd>${esc(tr.bhava.aspectsHi)}</dd>` +
            `<dt>कर्तरी योग</dt><dd>${esc(tr.bhava.kartariHi)}</dd>` +
            `<dt>अष्टकवर्ग (SAV)</dt><dd>${esc(tr.bhava.savHi)}</dd>` +
          `</dl>` +
        `</div>` +
        `<div class="tsj-sf-mini-card">` +
          `<div class="tsj-sf-mini-title">भावेश (स्वामी)</div>` +
          `<dl class="tsj-sf-dl">` +
            `<dt>स्वामी ग्रह</dt><dd>${esc(tr.bhavesh.lordHi)}</dd>` +
            `<dt>स्थित भाव</dt><dd>${esc(tr.bhavesh.placedHi)}</dd>` +
            `<dt>अवस्था / बल</dt><dd>${esc(tr.bhavesh.stateHi)}</dd>` +
            `<dt>नवमांश (D9)</dt><dd>${esc(tr.bhavesh.navamshaHi)}</dd>` +
            `<dt>भावेश फल सूत्र</dt><dd>${esc(tr.bhavesh.formulaHi)}</dd>` +
          `</dl>` +
        `</div>` +
        `<div class="tsj-sf-mini-card">` +
          `<div class="tsj-sf-mini-title">कारक (नैसर्गिक)</div>` +
          `<dl class="tsj-sf-dl">` +
            `<dt>मुख्य कारक</dt><dd>${esc(tr.karaka.primaryHi)}</dd>` +
            `<dt>सहायक कारक</dt><dd>${esc(tr.karaka.secondaryHi)}</dd>` +
            `<dt>कारक स्थिति</dt><dd>${esc(tr.karaka.placedHi)}</dd>` +
            `<dt>कारक बल</dt><dd>${esc(tr.karaka.strengthHi)}</dd>` +
            `<dt>कारको भाव नाशाय</dt><dd class="${tr.karaka.nashayaActive ? 'tsj-sf-warn-txt' : ''}">${esc(tr.karaka.nashayaHi)}</dd>` +
          `</dl>` +
        `</div>` +
      `</div>` +
      `<div class="tsj-sf-trinity-footer">${esc(tr.synthesisHi)}</div>`
    );

    const sutrasHtml = hm.matchedSutras.map((s) => (
      `<div class="tsj-sf-sutra-item">` +
        `<div class="tsj-sf-sutra-meta">` +
          `<span class="tsj-sf-source-badge">${esc(s.source)}</span>` +
          (s.ref ? `<span class="tsj-sf-sutra-ref">${esc(s.ref)}</span>` : '') +
          (s.matchReason ? `<span class="tsj-sf-match-pill">${esc(s.matchReason)}</span>` : '') +
        `</div>` +
        (s.shloka ? `<div class="tsj-sf-shloka">${esc(s.shloka)}</div>` : '') +
        `<div class="tsj-sf-sutra-meaning">${esc(s.meaning)}</div>` +
      `</div>`
    )).join('');

    const shastraDrawer = (
      `<section class="tsj-sf-card tsj-sf-card-shastra" data-sf-shastra-drawer="1">` +
        `<details class="tsj-sf-shastra-details">` +
          `<summary class="tsj-sf-shastra-summary">` +
            `<div>` +
              `<h3 class="tsj-sf-card-title">📜 शास्त्रीय प्रमाण देखें (${esc(hm.matchedSutras.length)} सूत्र · 7-स्तंभ · त्रिक)</h3>` +
              `<p class="tsj-sf-card-sub">BPHS · फलदीपिका · भावार्थ रत्नाकर · 7-स्तंभ स्कोर एवं भाव-भावेश-कारक विश्लेषण</p>` +
            `</div>` +
            `<span class="tsj-sf-expand-pill">शास्त्रीय प्रमाण देखें ▾</span>` +
          `</summary>` +
          `<div class="tsj-sf-drawer-body">` +
            `<div class="tsj-sf-drawer-subhead">7-स्तंभ भाव सिद्धि स्कोर (${esc(hm.score)}/100)</div>` +
            `<div class="tsj-sf-pillars-grid">${pillarsHtml}</div>` +
            trinityHtml +
            `<div class="tsj-sf-drawer-subhead">प्रमाणित शास्त्र एवं किताबी सूत्र (${esc(hm.matchedSutras.length)})</div>` +
            `<div class="tsj-sf-sutra-list">${sutrasHtml}</div>` +
          `</div>` +
        `</details>` +
      `</section>`
    );

    return heroBanner + card1 + card2 + card3 + card4 + shastraDrawer;
  }

  function renderSingleFaladeshHtml(ctx, stateInput) {
    const state = Object.assign(createInitialState(ctx), stateInput || {});
    state.selectedHouse = normalizeHouseNum(state.selectedHouse);
    const chartData = extractChartData(ctx);
    const allHouses = buildAllHouses(chartData, ctx, state.activeTopicId);
    const currentHouse = allHouses[state.selectedHouse];
    const stagedCount = Object.keys(state.stagedHouses || {}).length;

    const dobPart = [chartData.dob, chartData.tob, chartData.pob].filter(Boolean).join(' · ');
    const lagnaRashiPart = `${signNameHi(chartData.lagnaSign)} लग्न · ${signNameHi(chartData.rashiSign)} राशि`;

    // Quick Topic Chips (8)
    const chipsHtml = QUICK_CHIPS.map((ch) => {
      const isActive = state.activeTopicId === ch.id || (!state.activeTopicId && state.selectedHouse === ch.house);
      return (
        `<button type="button" class="tsj-sf-chip${isActive ? ' is-active' : ''}" data-sf-topic="${esc(ch.id)}" data-sf-house="${ch.house}" aria-pressed="${isActive ? 'true' : 'false'}">` +
          `${esc(ch.labelHi)}` +
        `</button>`
      );
    }).join('');

    // Clickable Kundli SVG
    const kundliSvg = state.chartStyle === 'south'
      ? renderSouthIndianSvg(chartData, allHouses, state.selectedHouse)
      : renderNorthIndianSvg(chartData, allHouses, state.selectedHouse);

    // 12-House Bhava Siddhi Score Strip
    const stripHtml = [];
    for (let h = 1; h <= 12; h += 1) {
      const hm = allHouses[h];
      const isSelected = h === state.selectedHouse;
      stripHtml.push(
        `<button type="button" class="tsj-sf-strip-pill tsj-sf-tier-${hm.stripTier}${isSelected ? ' is-selected' : ''}" data-sf-house="${h}" data-house="${h}" aria-pressed="${isSelected ? 'true' : 'false'}" title="${esc(`${HOUSE_META[h].ordinalHi} · ${hm.verdictTier.labelHi} (${hm.score}/100)`)}">` +
          `<span class="tsj-sf-strip-top">भाव ${h}: <strong>${esc(hm.score)}</strong></span>` +
          `<span class="tsj-sf-strip-lbl">${esc(HOUSE_META[h].shortHi)}</span>` +
          `<span class="tsj-sf-strip-bar"><span class="tsj-sf-strip-bar-fill tsj-sf-fill-${hm.stripTier}" style="width:${hm.score}%"></span></span>` +
        `</button>`
      );
    }

    const rightCardsHtml = renderRightColumnCardsHtml(currentHouse, state);

    return (
      `<div class="tsj-sf-root" data-sf-selected-house="${state.selectedHouse}" data-sf-chart-style="${esc(state.chartStyle)}">` +
        `<header class="tsj-sf-topbar">` +
          `<div class="tsj-sf-topbar-left">` +
            `<div class="tsj-sf-client-name">${esc(chartData.name)}</div>` +
            `<div class="tsj-sf-client-meta">` +
              (dobPart ? `<span>${esc(dobPart)}</span><span class="tsj-sf-sep">•</span>` : '') +
              `<span class="tsj-sf-lagna-badge">${esc(lagnaRashiPart)}</span>` +
              `<span class="tsj-sf-active-house-pill" data-sf-active-pill>${esc(`${currentHouse.meta.ordinalHi} · ${currentHouse.meta.shortHi}`)}</span>` +
            `</div>` +
          `</div>` +
          `<div class="tsj-sf-topbar-right">` +
            `<div class="tsj-sf-style-toggle" role="group" aria-label="कुंडली शैली">` +
              `<button type="button" class="tsj-sf-seg-btn${state.chartStyle === 'north' ? ' is-active' : ''}" data-sf-chart-style-btn="north" aria-pressed="${state.chartStyle === 'north' ? 'true' : 'false'}">उत्तर</button>` +
              `<button type="button" class="tsj-sf-seg-btn${state.chartStyle === 'south' ? ' is-active' : ''}" data-sf-chart-style-btn="south" aria-pressed="${state.chartStyle === 'south' ? 'true' : 'false'}">दक्षिण</button>` +
            `</div>` +
            `<button type="button" id="tsjSfJumpVf3Btn" class="tsj-sf-jump-btn" data-sf-action="jump-vf3" title="3-पेज प्रमाणित PDF तैयार करने और विस्तृत फलादेश 3.0 खोलने के लिए क्लिक करें">` +
              `📄 3-पेज प्रमाणित PDF / विस्तृत फलादेश 3.0` +
              (stagedCount > 0 ? ` <span class="tsj-sf-staged-count">• ${stagedCount} भाव</span>` : '') +
            `</button>` +
          `</div>` +
        `</header>` +

        `<div class="tsj-sf-grid">` +
          `<aside class="tsj-sf-left-col" aria-label="कुंडली और सरल खोज नियंत्रण">` +
            `<div class="tsj-sf-search-card">` +
              `<div class="tsj-sf-search-box">` +
                `<input id="tsjSfSearchInput" type="search" class="tsj-sf-search-input" value="${esc(state.searchQuery)}" placeholder="क्या पूछना है? जैसे: शादी, नौकरी, मकान, गाड़ी, विदेश, संतान, कर्ज..." autocomplete="off" aria-label="सरल फलादेश खोज" />` +
                (state.searchResolvedHintHi ? `<span class="tsj-sf-search-hint" data-sf-search-hint>${esc(state.searchResolvedHintHi)}</span>` : '') +
                (state.searchQuery ? `<button type="button" class="tsj-sf-search-clear" data-sf-action="clear-search" aria-label="खोज साफ़ करें">×</button>` : '') +
              `</div>` +
              `<div class="tsj-sf-chips-grid" role="group" aria-label="त्वरित विषय">${chipsHtml}</div>` +
            `</div>` +

            `<div class="tsj-sf-kundli-card">` +
              `<div class="tsj-sf-kundli-head">` +
                `<span class="tsj-sf-kundli-title">क्लिकेबल जन्म कुंडली (किसी भी भाव पर क्लिक करें)</span>` +
                `<span class="tsj-sf-kundli-hint">भाव ${state.selectedHouse} चयनित</span>` +
              `</div>` +
              `<div class="tsj-sf-kundli-stage">${kundliSvg}</div>` +
            `</div>` +

            `<div class="tsj-sf-strip-card">` +
              `<div class="tsj-sf-strip-head">` +
                `<span>12-भाव सिद्धि स्कोर पट्टी</span>` +
                `<span class="tsj-sf-legend">` +
                  `<i class="tsj-sf-dot-high"></i>≥65 ` +
                  `<i class="tsj-sf-dot-mid"></i>45–64 ` +
                  `<i class="tsj-sf-dot-low"></i>&lt;45` +
                `</span>` +
              `</div>` +
              `<div class="tsj-sf-strip-grid" role="group" aria-label="12 भाव सिद्धि स्कोर">${stripHtml.join('')}</div>` +
            `</div>` +
          `</aside>` +

          `<main class="tsj-sf-right-col" data-sf-right-col aria-live="polite">${rightCardsHtml}</main>` +
        `</div>` +
      `</div>`
    );
  }

  function getStylesheetCss() {
    return `
.tsj-sf-root {
  --sf-bg: var(--tsj-bg, var(--bg-parchment, var(--bg, #FAF6EE)));
  --sf-card: var(--bg-card, var(--tsj-surface, var(--panel, #FFFDF9)));
  --sf-surface-2: var(--surface-2, var(--tsj-surface-alt, var(--bg-subtle, var(--panel-2, #F3ECE0))));
  --sf-surface-hover: var(--tsj-surface-hover, var(--panel-3, #EFE5D3));
  --sf-border: var(--border-sandal, var(--tsj-border, var(--border, #E4D7C1)));
  --sf-border-strong: var(--tsj-border-strong, var(--border-sandal, #CEBC9E));
  --sf-ink: var(--tsj-ink, var(--ink-primary, var(--text, #2B211C)));
  --sf-muted: var(--ink-muted, var(--tsj-ink-muted, var(--muted, #6E5D53)));
  --sf-kumkum: var(--kumkum, var(--tsj-accent, var(--accent, #7A1E1E)));
  --sf-kesari: var(--kesari, var(--tsj-saffron, var(--tsj-gold, #D96B16)));
  --sf-gold: var(--tsj-gold, var(--gold, #C48B28));
  --sf-shubh-bg: var(--tsj-shubh-bg, var(--shubh-bg, #EAF6EE));
  --sf-shubh-fg: var(--tsj-shubh-fg, var(--shubh-fg, #1E6B3A));
  --sf-warn-bg: var(--tsj-warn-bg, #FEF6E4);
  --sf-warn-fg: var(--tsj-warn-fg, #8C5A08);
  --sf-varjit-bg: var(--tsj-varjit-bg, var(--varjit-bg, #FDECEC));
  --sf-varjit-fg: var(--tsj-varjit-fg, var(--varjit-fg, #9E1C1C));
  --sf-chart-bg: var(--tsj-chart-bg, var(--sf-card));
  --sf-chart-stroke: var(--tsj-chart-stroke, var(--sf-gold));
  --sf-chart-text: var(--tsj-chart-text, var(--sf-ink));
  --sf-shadow: var(--tsj-shadow-soft, var(--shadow-soft, 0 2px 8px rgba(0, 0, 0, 0.06)));

  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  min-width: 0;
  padding: 12px 14px;
  background: var(--sf-bg);
  color: var(--sf-ink);
  box-sizing: border-box;
  font-family: inherit;
}
.tsj-sf-root *, .tsj-sf-root *::before, .tsj-sf-root *::after { box-sizing: border-box; }

.tsj-sf-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 14px;
  background: var(--sf-card);
  border: 1px solid var(--sf-border);
  border-radius: 12px;
  box-shadow: var(--sf-shadow);
}
.tsj-sf-topbar-left { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.tsj-sf-client-name { font-size: 1rem; font-weight: 700; color: var(--sf-ink); line-height: 1.25; }
.tsj-sf-client-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-size: 0.82rem; color: var(--sf-muted); }
.tsj-sf-sep { opacity: 0.55; }
.tsj-sf-lagna-badge { font-weight: 600; color: var(--sf-ink); }
.tsj-sf-active-house-pill {
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--sf-surface-2);
  border: 1px solid var(--sf-border);
  color: var(--sf-kumkum);
  font-weight: 700;
  font-size: 0.78rem;
}
.tsj-sf-topbar-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.tsj-sf-style-toggle {
  display: inline-flex;
  background: var(--sf-surface-2);
  border: 1px solid var(--sf-border);
  border-radius: 8px;
  padding: 2px;
}
.tsj-sf-seg-btn {
  border: none;
  background: transparent;
  color: var(--sf-muted);
  font-size: 0.78rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.tsj-sf-seg-btn.is-active {
  background: var(--sf-card);
  color: var(--sf-kumkum);
  box-shadow: var(--sf-shadow);
}
.tsj-sf-jump-btn {
  border: 1px solid transparent;
  background: var(--sf-kumkum);
  color: var(--tsj-sf-jump-btn-fg, #FFFDF9);
  font-size: 0.82rem;
  font-weight: 700;
  padding: 7px 13px;
  border-radius: 9px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.tsj-sf-jump-btn:hover { filter: brightness(1.08); }
.tsj-sf-staged-count {
  background: rgba(255, 255, 255, 0.22);
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 0.74rem;
}

.tsj-sf-grid {
  display: grid;
  grid-template-columns: minmax(320px, 40%) minmax(0, 60%);
  gap: 14px;
  align-items: start;
  min-width: 0;
}
@media (max-width: 960px) {
  .tsj-sf-grid { grid-template-columns: minmax(0, 1fr); }
}

.tsj-sf-left-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  position: sticky;
  top: 8px;
}
@media (max-width: 960px) {
  .tsj-sf-left-col { position: static; }
}

.tsj-sf-search-card,
.tsj-sf-kundli-card,
.tsj-sf-strip-card,
.tsj-sf-card {
  background: var(--sf-card);
  border: 1px solid var(--sf-border);
  border-radius: 12px;
  box-shadow: var(--sf-shadow);
  padding: 11px 13px;
  min-width: 0;
}

.tsj-sf-search-box {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}
.tsj-sf-search-input {
  width: 100%;
  height: 38px;
  padding: 6px 12px;
  border-radius: 9px;
  border: 1.5px solid var(--sf-border-strong);
  background: var(--sf-card);
  color: var(--sf-ink);
  font-size: 0.86rem;
  outline: none;
}
.tsj-sf-search-input:focus { border-color: var(--sf-kesari); }
.tsj-sf-search-hint {
  flex-shrink: 0;
  font-size: 0.74rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--sf-surface-2);
  color: var(--sf-kumkum);
  border: 1px solid var(--sf-border);
}
.tsj-sf-search-clear {
  border: 1px solid var(--sf-border);
  background: var(--sf-surface-2);
  color: var(--sf-ink);
  width: 28px;
  height: 28px;
  border-radius: 999px;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  flex-shrink: 0;
}

.tsj-sf-chips-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
}
@media (max-width: 1180px) {
  .tsj-sf-chips-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
.tsj-sf-chip {
  border: 1px solid var(--sf-border);
  background: var(--sf-surface-2);
  color: var(--sf-ink);
  border-radius: 8px;
  padding: 5px 6px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tsj-sf-chip:hover { border-color: var(--sf-kesari); background: var(--sf-surface-hover); }
.tsj-sf-chip.is-active {
  background: var(--sf-kumkum);
  color: var(--tsj-sf-pill-active-fg, #FFFDF9);
  border-color: var(--sf-kumkum);
}

.tsj-sf-kundli-head,
.tsj-sf-strip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--sf-muted);
}
.tsj-sf-kundli-hint { color: var(--sf-kumkum); }
.tsj-sf-kundli-stage { width: 100%; max-height: 330px; display: flex; justify-content: center; }
.tsj-sf-kundli-svg { width: 100%; height: auto; max-height: 320px; display: block; user-select: none; }
.tsj-sf-svg-frame { fill: var(--sf-chart-bg); stroke: var(--sf-chart-stroke); stroke-width: 1.8; }
.tsj-sf-south-center { fill: var(--sf-surface-2); stroke: var(--sf-chart-stroke); stroke-width: 1.2; }
.tsj-sf-center-title { font-size: 15px; font-weight: 700; fill: var(--sf-kumkum); }
.tsj-sf-center-sub { font-size: 12px; fill: var(--sf-muted); }
.tsj-sf-house-poly {
  fill: var(--sf-chart-bg);
  stroke: var(--sf-chart-stroke);
  stroke-width: 1.25;
  transition: fill 0.12s ease, stroke 0.12s ease;
}
.tsj-sf-house-g { cursor: pointer; outline: none; }
.tsj-sf-house-g:hover .tsj-sf-house-poly,
.tsj-sf-house-g:focus-visible .tsj-sf-house-poly {
  fill: var(--tsj-sf-house-hover, rgba(217, 107, 22, 0.14));
}
.tsj-sf-house-g.is-selected .tsj-sf-house-poly {
  fill: var(--tsj-sf-house-selected, rgba(217, 107, 22, 0.24));
  stroke: var(--sf-kesari);
  stroke-width: 2.5;
}
.tsj-sf-rashi-num { font-size: 11px; font-weight: 700; fill: var(--sf-muted); pointer-events: none; }
.tsj-sf-planet-txt { font-size: 12px; font-weight: 700; fill: var(--sf-chart-text); pointer-events: none; }
.tsj-sf-ptone-fire { fill: var(--sf-kumkum); }
.tsj-sf-ptone-gold { fill: var(--sf-kesari); }
.tsj-sf-ptone-water { fill: var(--tsj-info-fg, #1E4E8C); }
.tsj-sf-ptone-earth { fill: var(--sf-shubh-fg); }
.tsj-sf-ptone-air, .tsj-sf-ptone-shadow { fill: var(--sf-muted); }

.tsj-sf-status-dot { pointer-events: none; }
.tsj-sf-dot-high { fill: var(--sf-shubh-fg); background: var(--sf-shubh-fg); }
.tsj-sf-dot-mid { fill: var(--sf-warn-fg); background: var(--sf-warn-fg); }
.tsj-sf-dot-low { fill: var(--sf-varjit-fg); background: var(--sf-varjit-fg); }
.tsj-sf-legend { display: inline-flex; align-items: center; gap: 6px; font-size: 0.72rem; font-weight: 600; }
.tsj-sf-legend i { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 2px; }

.tsj-sf-strip-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 5px;
}
.tsj-sf-strip-pill {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 5px 6px;
  border-radius: 8px;
  border: 1px solid var(--sf-border);
  background: var(--sf-surface-2);
  color: var(--sf-ink);
  cursor: pointer;
  text-align: left;
}
.tsj-sf-strip-pill.tsj-sf-tier-high { background: var(--sf-shubh-bg); color: var(--sf-shubh-fg); }
.tsj-sf-strip-pill.tsj-sf-tier-mid { background: var(--sf-warn-bg); color: var(--sf-warn-fg); }
.tsj-sf-strip-pill.tsj-sf-tier-low { background: var(--sf-varjit-bg); color: var(--sf-varjit-fg); }
.tsj-sf-strip-pill.is-selected {
  border: 2px solid var(--sf-kesari);
  box-shadow: var(--sf-shadow);
}
.tsj-sf-strip-top { font-size: 0.74rem; line-height: 1.2; }
.tsj-sf-strip-lbl { font-size: 0.7rem; opacity: 0.88; }
.tsj-sf-strip-bar { height: 3px; width: 100%; border-radius: 99px; background: rgba(127, 127, 127, 0.22); overflow: hidden; }
.tsj-sf-strip-bar-fill { display: block; height: 100%; border-radius: 99px; }
.tsj-sf-fill-high { background: var(--sf-shubh-fg); }
.tsj-sf-fill-mid { background: var(--sf-warn-fg); }
.tsj-sf-fill-low { background: var(--sf-varjit-fg); }

.tsj-sf-right-col { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.tsj-sf-card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}
.tsj-sf-card-title { margin: 0; font-size: 0.96rem; font-weight: 700; color: var(--sf-ink); }
.tsj-sf-card-sub { margin: 2px 0 0; font-size: 0.78rem; color: var(--sf-muted); }

.tsj-sf-score-hero {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 11px;
  border-radius: 10px;
  border: 1px solid var(--sf-border);
}
.tsj-sf-score-hero.tsj-sf-tier-high { background: var(--sf-shubh-bg); color: var(--sf-shubh-fg); }
.tsj-sf-score-hero.tsj-sf-tier-mid { background: var(--sf-warn-bg); color: var(--sf-warn-fg); }
.tsj-sf-score-hero.tsj-sf-tier-low { background: var(--sf-varjit-bg); color: var(--sf-varjit-fg); }
.tsj-sf-score-big { font-size: 1.28rem; font-weight: 800; line-height: 1; }
.tsj-sf-score-big small { font-size: 0.75rem; font-weight: 600; opacity: 0.8; }
.tsj-sf-verdict-badge {
  font-size: 0.78rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid currentColor;
}

.tsj-sf-pillars-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 12px;
}
@media (max-width: 720px) {
  .tsj-sf-pillars-grid { grid-template-columns: minmax(0, 1fr); }
}
.tsj-sf-pillar-row {
  padding: 7px 9px;
  border-radius: 8px;
  background: var(--sf-surface-2);
  border: 1px solid var(--sf-border);
}
.tsj-sf-pillar-head { display: flex; justify-content: space-between; gap: 6px; font-size: 0.78rem; font-weight: 700; margin-bottom: 4px; }
.tsj-sf-pillar-val { color: var(--sf-kumkum); white-space: nowrap; }
.tsj-sf-pillar-track { height: 5px; border-radius: 99px; background: rgba(127, 127, 127, 0.2); overflow: hidden; margin-bottom: 4px; }
.tsj-sf-pillar-fill { height: 100%; border-radius: 99px; }
.tsj-sf-pillar-reason { font-size: 0.75rem; color: var(--sf-muted); line-height: 1.35; }

.tsj-sf-varga-pill {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--sf-surface-2);
  border: 1px solid var(--sf-border);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--sf-kumkum);
}
.tsj-sf-trinity-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 820px) {
  .tsj-sf-trinity-grid { grid-template-columns: minmax(0, 1fr); }
}
.tsj-sf-mini-card {
  background: var(--sf-surface-2);
  border: 1px solid var(--sf-border);
  border-radius: 9px;
  padding: 9px 10px;
}
.tsj-sf-mini-title {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--sf-kumkum);
  padding-bottom: 5px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--sf-border);
}
.tsj-sf-dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 4px 8px; font-size: 0.76rem; }
.tsj-sf-dl dt { color: var(--sf-muted); font-weight: 600; white-space: nowrap; }
.tsj-sf-dl dd { margin: 0; color: var(--sf-ink); font-weight: 600; word-break: break-word; }
.tsj-sf-warn-txt { color: var(--sf-varjit-fg) !important; }
.tsj-sf-trinity-footer {
  margin-top: 9px;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--sf-surface-2);
  border-left: 3px solid var(--sf-gold);
  font-size: 0.8rem;
  font-weight: 600;
}

.tsj-sf-card-speak {
  background: var(--tsj-sf-speak-bg, var(--sf-card));
  border-left: 4px solid var(--sf-kesari);
}
.tsj-sf-card-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.tsj-sf-btn-ghost {
  border: 1px solid var(--sf-border-strong);
  background: var(--sf-surface-2);
  color: var(--sf-ink);
  border-radius: 7px;
  padding: 4px 9px;
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
}
.tsj-sf-btn-ghost:hover { border-color: var(--sf-kesari); }
.tsj-sf-btn-ghost.is-active { background: var(--sf-shubh-bg); color: var(--sf-shubh-fg); border-color: var(--sf-shubh-fg); }
.tsj-sf-speak-list { margin: 0 0 10px; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; font-size: 0.88rem; line-height: 1.5; }
.tsj-sf-timing-box, .tsj-sf-remedy-box {
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--sf-surface-2);
  border: 1px solid var(--sf-border);
  margin-top: 8px;
  font-size: 0.82rem;
}
.tsj-sf-sublabel { font-weight: 700; color: var(--sf-kumkum); margin-bottom: 4px; font-size: 0.78rem; }
.tsj-sf-timing-text { line-height: 1.45; }
.tsj-sf-windows-list { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.tsj-sf-window-chip {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--sf-shubh-bg);
  color: var(--sf-shubh-fg);
  font-size: 0.74rem;
  font-weight: 700;
}
.tsj-sf-remedy-box ul { margin: 4px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 3px; }

.tsj-sf-shastra-details { width: 100%; }
.tsj-sf-shastra-summary {
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
}
.tsj-sf-shastra-summary::-webkit-details-marker { display: none; }
.tsj-sf-expand-pill {
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--sf-surface-2);
  border: 1px solid var(--sf-border);
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--sf-kumkum);
  white-space: nowrap;
}
.tsj-sf-sutra-list { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--sf-border); }
.tsj-sf-sutra-item { padding: 8px 10px; border-radius: 8px; background: var(--sf-surface-2); border: 1px solid var(--sf-border); }
.tsj-sf-sutra-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 4px; }
.tsj-sf-source-badge { font-size: 0.72rem; font-weight: 700; padding: 2px 7px; border-radius: 6px; background: var(--sf-kumkum); color: #FFFDF9; }
.tsj-sf-sutra-ref { font-size: 0.74rem; color: var(--sf-muted); font-weight: 600; }
.tsj-sf-match-pill { font-size: 0.72rem; padding: 2px 7px; border-radius: 999px; background: var(--sf-card); border: 1px solid var(--sf-border); color: var(--sf-ink); }
.tsj-sf-shloka { font-style: italic; font-size: 0.8rem; color: var(--sf-kumkum); margin-bottom: 4px; }
.tsj-sf-sutra-meaning { font-size: 0.82rem; line-height: 1.45; color: var(--sf-ink); }

.tsj-sf-house-hero { border-left: 4px solid var(--sf-kumkum); }
.tsj-sf-hero-top { margin-bottom: 8px; }
.tsj-sf-hero-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.tsj-sf-btn-primary {
  border: 1px solid transparent;
  background: var(--sf-kumkum);
  color: #FFFDF9;
  border-radius: 7px;
  padding: 5px 11px;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}
.tsj-sf-btn-primary:hover { filter: brightness(1.08); }
.tsj-sf-btn-reset { color: var(--sf-muted); }
.tsj-sf-edit-notice {
  margin-top: 8px;
  padding: 6px 10px;
  border-radius: 7px;
  background: var(--sf-shubh-bg);
  color: var(--sf-shubh-fg);
  font-size: 0.78rem;
  font-weight: 600;
}
.tsj-sf-edited-badge {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--sf-warn-bg);
  color: var(--sf-warn-fg);
  border: 1px solid var(--sf-gold);
  font-size: 0.68rem;
  font-weight: 700;
  vertical-align: middle;
}
.tsj-sf-card-conclusion { border-left: 4px solid var(--sf-kesari); }
.tsj-sf-card-timing { border-left: 4px solid var(--sf-gold); }
.tsj-sf-card-yogasCautions { border-left: 4px solid var(--sf-shubh-fg); }
.tsj-sf-card-remedies { border-left: 4px solid var(--sf-kumkum); }
.tsj-sf-edit-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.tsj-sf-edit-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--sf-surface-2);
  border: 1px solid var(--sf-border);
  font-size: 0.85rem;
  line-height: 1.48;
}
.tsj-sf-edit-item.is-editing {
  display: block;
  background: var(--sf-card);
  border-color: var(--sf-kesari);
}
.tsj-sf-line-text { flex: 1; min-width: 0; color: var(--sf-ink); }
.tsj-sf-line-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}
.tsj-sf-micro-btn {
  border: 1px solid var(--sf-border);
  background: var(--sf-card);
  color: var(--sf-muted);
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.tsj-sf-micro-btn:hover { border-color: var(--sf-kesari); color: var(--sf-ink); }
.tsj-sf-micro-danger:hover { border-color: var(--sf-varjit-fg); color: var(--sf-varjit-fg); background: var(--sf-varjit-bg); }
.tsj-sf-empty-line { font-size: 0.8rem; color: var(--sf-muted); font-style: italic; padding: 6px 4px; }
.tsj-sf-inline-editor { display: flex; flex-direction: column; gap: 6px; width: 100%; }
.tsj-sf-add-editor {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--sf-surface-2);
  border: 1px dashed var(--sf-kesari);
}
.tsj-sf-inline-textarea {
  width: 100%;
  padding: 7px 9px;
  border-radius: 7px;
  border: 1.5px solid var(--sf-border-strong);
  background: var(--sf-card);
  color: var(--sf-ink);
  font-family: inherit;
  font-size: 0.84rem;
  line-height: 1.45;
  resize: vertical;
}
.tsj-sf-inline-textarea:focus { outline: none; border-color: var(--sf-kesari); }
.tsj-sf-inline-editor-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.tsj-sf-drawer-body { display: flex; flex-direction: column; gap: 12px; margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--sf-border); }
.tsj-sf-drawer-subhead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--sf-kumkum);
}
`;
  }

  function ensureStylesInjected(doc) {
    if (!doc || !doc.head || typeof doc.getElementById !== 'function') return;
    if (doc.getElementById(STYLE_ELEMENT_ID)) return;
    const styleEl = doc.createElement('style');
    styleEl.id = STYLE_ELEMENT_ID;
    styleEl.textContent = getStylesheetCss();
    doc.head.appendChild(styleEl);
  }

  function mountSingleFaladeshPage(container, ctx, opts) {
    if (!container) {
      throw new Error('mountSingleFaladeshPage: container element is required');
    }
    const options = opts || {};
    const doc = container.ownerDocument || (globalObj && globalObj.document) || null;
    ensureStylesInjected(doc);

    const state = createInitialState(Object.assign({}, ctx || {}, options.initialState || {}));
    let searchTimer = null;
    let destroyed = false;

    function getCurrentHouseModel() {
      const chartData = extractChartData(ctx);
      return evaluateHouseModel(chartData, ctx, state.selectedHouse, state.activeTopicId);
    }

    function render(preserveSearchFocus) {
      if (destroyed) return;
      let prevSelectionStart = null;
      let prevSelectionEnd = null;
      if (preserveSearchFocus && doc && doc.activeElement && doc.activeElement.id === 'tsjSfSearchInput') {
        prevSelectionStart = doc.activeElement.selectionStart;
        prevSelectionEnd = doc.activeElement.selectionEnd;
      }
      container.innerHTML = renderSingleFaladeshHtml(ctx, state);
      if (preserveSearchFocus && doc) {
        const inputEl = container.querySelector('#tsjSfSearchInput');
        if (inputEl && typeof inputEl.focus === 'function') {
          inputEl.focus();
          if (prevSelectionStart !== null && typeof inputEl.setSelectionRange === 'function') {
            try { inputEl.setSelectionRange(prevSelectionStart, prevSelectionEnd); } catch (_) {}
          }
        }
      }
    }

    function selectHouse(houseNum, source) {
      state.selectedHouse = normalizeHouseNum(houseNum);
      if (source !== 'topic' && source !== 'search') {
        state.activeTopicId = null;
      }
      state.copiedFeedback = false;
      state.editingTarget = null;
      state.addingSection = null;
      state.editNotice = '';
      render(source === 'search');
      if (typeof options.onHouseChange === 'function') {
        options.onHouseChange(state.selectedHouse, { source: source || 'click', state });
      }
    }

    function selectTopic(topicId) {
      const chip = QUICK_CHIPS.find((c) => c.id === topicId);
      if (!chip) return;
      state.activeTopicId = chip.id;
      state.searchQuery = chip.query;
      state.searchResolvedHintHi = `→ ${HOUSE_META[chip.house].ordinalHi} (${chip.house})`;
      selectHouse(chip.house, 'topic');
    }

    function runSimpleSearch(query, fromTyping) {
      state.searchQuery = String(query || '');
      const resolved = resolveSearchQuery(state.searchQuery, ctx);
      if (resolved) {
        state.activeTopicId = resolved.topicId || null;
        state.searchResolvedHintHi = resolved.hintHi;
        state.selectedHouse = resolved.house;
        state.editingTarget = null;
        state.addingSection = null;
      } else {
        state.searchResolvedHintHi = state.searchQuery.trim() ? 'कोई सीधा भाव नहीं मिला' : '';
      }
      render(Boolean(fromTyping));
      if (resolved && typeof options.onHouseChange === 'function') {
        options.onHouseChange(state.selectedHouse, { source: 'search', state });
      }
    }

    function setChartStyle(style) {
      state.chartStyle = style === 'south' ? 'south' : 'north';
      try {
        if (globalObj && globalObj.localStorage) {
          globalObj.localStorage.setItem(CHART_STYLE_STORAGE_KEY, state.chartStyle);
        }
      } catch (_) {}
      render(false);
    }

    function stageCurrentHouse() {
      const hm = getCurrentHouseModel();
      const { resolved } = getResolvedHouseSections(hm, state.chartId);
      if (state.stagedHouses[hm.house]) {
        delete state.stagedHouses[hm.house];
      } else {
        state.stagedHouses[hm.house] = {
          house: hm.house,
          titleHi: `${hm.meta.ordinalHi} (${hm.meta.shortHi})`,
          score: hm.score,
          verdictHi: hm.verdictTier.labelHi,
          speakText: resolved.conclusion.join(' '),
          sections: resolved
        };
      }
      render(false);
    }

    function copySpeakScript() {
      const hm = getCurrentHouseModel();
      const { resolved } = getResolvedHouseSections(hm, state.chartId);
      const blocks = [
        `${hm.meta.ordinalHi} (${hm.meta.shortHi}) — ${hm.verdictTier.labelHi} (${hm.score}/100)`,
        '',
        'मुख्य निष्कर्ष:',
        ...resolved.conclusion.map((s) => `• ${s}`)
      ];
      if (resolved.timing.length > 0) {
        blocks.push('', 'सक्रिय दशा-गोचर समय:', ...resolved.timing.map((s) => `• ${s}`));
      }
      if (resolved.yogasCautions.length > 0) {
        blocks.push('', 'शुभ योग व सावधानियाँ:', ...resolved.yogasCautions.map((s) => `• ${s}`));
      }
      if (resolved.remedies.length > 0) {
        blocks.push('', 'सरल व्यावहारिक उपाय:', ...resolved.remedies.map((s) => `• ${s}`));
      }
      const plain = blocks.join('\n');
      try {
        if (globalObj && globalObj.navigator && globalObj.navigator.clipboard && typeof globalObj.navigator.clipboard.writeText === 'function') {
          globalObj.navigator.clipboard.writeText(plain);
        }
      } catch (_) {}
      state.copiedFeedback = true;
      state.editNotice = 'संपादित बोलने के मुख्य बिंदु क्लिपबोर्ड पर कॉपी किए गए।';
      render(false);
      if (typeof options.onCopySpeak === 'function') {
        options.onCopySpeak(plain, hm, resolved);
      }
    }

    function focusInlineTextarea(selector) {
      if (!doc) return;
      const el = container.querySelector(selector);
      if (el && typeof el.focus === 'function') {
        el.focus();
        if (typeof el.setSelectionRange === 'function') {
          const len = (el.value || '').length;
          try { el.setSelectionRange(len, len); } catch (_) {}
        }
      }
    }

    function startEditLine(sectionKey, lineIdx) {
      state.editingTarget = { section: sectionKey, index: Number(lineIdx) };
      state.addingSection = null;
      state.editNotice = '';
      render(false);
      focusInlineTextarea('[data-sf-edit-textarea="1"]');
    }

    function saveEditedLine(sectionKey, lineIdx) {
      const textarea = container.querySelector('[data-sf-edit-textarea="1"]');
      const nextText = textarea ? textarea.value.trim() : '';
      const hm = getCurrentHouseModel();
      const { resolved } = getResolvedHouseSections(hm, state.chartId);
      const list = (resolved[sectionKey] || []).slice();
      const idx = Number(lineIdx);
      if (idx >= 0 && idx < list.length) {
        if (nextText) {
          list[idx] = nextText;
        } else {
          list.splice(idx, 1);
        }
      }
      persistSectionEdits(state.chartId, state.clientId, hm.house, sectionKey, list, options);
      state.editingTarget = null;
      state.copiedFeedback = false;
      state.editNotice = 'संपादन सहेजा गया।';
      render(false);
    }

    function deleteLine(sectionKey, lineIdx) {
      const hm = getCurrentHouseModel();
      const { resolved } = getResolvedHouseSections(hm, state.chartId);
      const list = (resolved[sectionKey] || []).slice();
      const idx = Number(lineIdx);
      if (idx >= 0 && idx < list.length) {
        list.splice(idx, 1);
      }
      persistSectionEdits(state.chartId, state.clientId, hm.house, sectionKey, list, options);
      state.editingTarget = null;
      state.copiedFeedback = false;
      state.editNotice = 'बिंदु हटाया गया।';
      render(false);
    }

    function startAddLine(sectionKey) {
      state.addingSection = sectionKey;
      state.editingTarget = null;
      state.editNotice = '';
      render(false);
      focusInlineTextarea('[data-sf-add-textarea="1"]');
    }

    function saveNewLine(sectionKey) {
      const textarea = container.querySelector('[data-sf-add-textarea="1"]');
      const newText = textarea ? textarea.value.trim() : '';
      if (!newText) {
        state.addingSection = null;
        render(false);
        return;
      }
      const hm = getCurrentHouseModel();
      const { resolved } = getResolvedHouseSections(hm, state.chartId);
      const list = (resolved[sectionKey] || []).slice();
      list.push(newText);
      persistSectionEdits(state.chartId, state.clientId, hm.house, sectionKey, list, options);
      state.addingSection = null;
      state.copiedFeedback = false;
      state.editNotice = 'पंडित जी का नया बिंदु जोड़ा गया।';
      render(false);
    }

    function resetCurrentHouseEdits() {
      const hm = getCurrentHouseModel();
      clearHouseEdits(state.chartId, state.clientId, hm.house, options);
      state.editingTarget = null;
      state.addingSection = null;
      state.copiedFeedback = false;
      state.editNotice = `${hm.meta.ordinalHi} के संपादन डिफ़ॉल्ट पर रीसेट किए गए।`;
      render(false);
    }

    function jumpToVerifiedFaladeshPdf() {
      const chip = QUICK_CHIPS.find((c) => c.id === state.activeTopicId) || QUICK_CHIPS.find((c) => c.house === state.selectedHouse);
      const payload = {
        chartId: state.chartId,
        selectedHouse: state.selectedHouse,
        activeTopicId: state.activeTopicId,
        mappedVf3Topic: (chip && chip.vf3TopicId) || 'marriage',
        chartStyle: state.chartStyle,
        stagedHouses: Object.assign({}, state.stagedHouses)
      };
      const cb = options.onJumpToVerifiedFaladesh || options.onSwitchToVf3 || (ctx && ctx.onJumpToVerifiedFaladesh);
      if (typeof cb === 'function') {
        cb(payload);
      } else if (globalObj && typeof globalObj.dispatchEvent === 'function' && typeof globalObj.CustomEvent === 'function') {
        globalObj.dispatchEvent(new globalObj.CustomEvent('tsj:jump-verified-faladesh', { detail: payload }));
      }
      return payload;
    }

    // Single delegated click handler (CSP-compliant, zero inline onclick)
    function handleClick(ev) {
      const target = ev && ev.target;
      if (!target || typeof target.closest !== 'function') return;

      const actionBtn = target.closest('[data-sf-action]');
      if (actionBtn) {
        const act = actionBtn.getAttribute('data-sf-action');
        if (act === 'jump-vf3') {
          jumpToVerifiedFaladeshPdf();
          return;
        }
        if (act === 'clear-search') {
          state.searchQuery = '';
          state.searchResolvedHintHi = '';
          state.activeTopicId = null;
          render(false);
          return;
        }
        if (act === 'copy-speak') {
          copySpeakScript();
          return;
        }
        if (act === 'stage-pdf') {
          stageCurrentHouse();
          return;
        }
        if (act === 'reset-house') {
          resetCurrentHouseEdits();
          return;
        }
      }

      const editLineBtn = target.closest('[data-sf-edit-line]');
      if (editLineBtn) {
        startEditLine(editLineBtn.getAttribute('data-sf-edit-line'), editLineBtn.getAttribute('data-sf-line-idx'));
        return;
      }

      const saveLineBtn = target.closest('[data-sf-save-line]');
      if (saveLineBtn) {
        saveEditedLine(saveLineBtn.getAttribute('data-sf-save-line'), saveLineBtn.getAttribute('data-sf-line-idx'));
        return;
      }

      const cancelEditBtn = target.closest('[data-sf-cancel-edit]');
      if (cancelEditBtn) {
        state.editingTarget = null;
        render(false);
        return;
      }

      const deleteLineBtn = target.closest('[data-sf-delete-line]');
      if (deleteLineBtn) {
        deleteLine(deleteLineBtn.getAttribute('data-sf-delete-line'), deleteLineBtn.getAttribute('data-sf-line-idx'));
        return;
      }

      const addLineBtn = target.closest('[data-sf-add-line]');
      if (addLineBtn) {
        startAddLine(addLineBtn.getAttribute('data-sf-add-line'));
        return;
      }

      const saveNewLineBtn = target.closest('[data-sf-save-new-line]');
      if (saveNewLineBtn) {
        saveNewLine(saveNewLineBtn.getAttribute('data-sf-save-new-line'));
        return;
      }

      const cancelAddBtn = target.closest('[data-sf-cancel-add]');
      if (cancelAddBtn) {
        state.addingSection = null;
        render(false);
        return;
      }

      const styleBtn = target.closest('[data-sf-chart-style-btn]');
      if (styleBtn) {
        setChartStyle(styleBtn.getAttribute('data-sf-chart-style-btn'));
        return;
      }

      const topicBtn = target.closest('[data-sf-topic]');
      if (topicBtn) {
        selectTopic(topicBtn.getAttribute('data-sf-topic'));
        return;
      }

      const houseEl = target.closest('[data-sf-house], [data-house]');
      if (houseEl) {
        const hAttr = houseEl.getAttribute('data-sf-house') || houseEl.getAttribute('data-house');
        if (hAttr) {
          selectHouse(Number(hAttr), 'house');
        }
      }
    }

    function handleInput(ev) {
      const target = ev && ev.target;
      if (!target || target.id !== 'tsjSfSearchInput') return;
      const val = target.value;
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        if (destroyed) return;
        runSimpleSearch(val, true);
      }, 150);
    }

    function handleKeyDown(ev) {
      const target = ev && ev.target;
      if (!target) return;
      if (target.id === 'tsjSfSearchInput') {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          if (searchTimer) clearTimeout(searchTimer);
          runSimpleSearch(target.value, true);
        }
        return;
      }
      const houseEl = typeof target.closest === 'function' ? target.closest('[data-sf-house], [data-house]') : null;
      if (houseEl && (ev.key === 'Enter' || ev.key === ' ')) {
        ev.preventDefault();
        const hAttr = houseEl.getAttribute('data-sf-house') || houseEl.getAttribute('data-house');
        if (hAttr) selectHouse(Number(hAttr), 'keyboard');
        return;
      }
      const tag = target.tagName ? String(target.tagName).toUpperCase() : '';
      if (ev.key === 'Escape' && (state.editingTarget || state.addingSection)) {
        state.editingTarget = null;
        state.addingSection = null;
        render(false);
        return;
      }
      if (tag === 'TEXTAREA' || tag === 'INPUT' || target.isContentEditable) {
        return;
      }
      if (ev.key === 'ArrowRight') {
        selectHouse(normalizeHouseNum(state.selectedHouse + 1), 'keyboard');
      } else if (ev.key === 'ArrowLeft') {
        selectHouse(normalizeHouseNum(state.selectedHouse - 1), 'keyboard');
      }
    }

    if (typeof container._tsjSfCleanup === 'function') {
      try { container._tsjSfCleanup(); } catch (_) {}
    } else {
      if (container._tsjSfClickHandler) container.removeEventListener('click', container._tsjSfClickHandler);
      if (container._tsjSfInputHandler) container.removeEventListener('input', container._tsjSfInputHandler);
      if (container._tsjSfKeyDownHandler) container.removeEventListener('keydown', container._tsjSfKeyDownHandler);
    }

    container._tsjSfClickHandler = handleClick;
    container._tsjSfInputHandler = handleInput;
    container._tsjSfKeyDownHandler = handleKeyDown;

    container.addEventListener('click', handleClick);
    container.addEventListener('input', handleInput);
    container.addEventListener('keydown', handleKeyDown);

    function cleanupSingleFaladesh() {
      destroyed = true;
      if (searchTimer) {
        clearTimeout(searchTimer);
        searchTimer = null;
      }
      container.removeEventListener('click', handleClick);
      container.removeEventListener('input', handleInput);
      container.removeEventListener('keydown', handleKeyDown);
      if (container._tsjSfClickHandler === handleClick) container._tsjSfClickHandler = null;
      if (container._tsjSfInputHandler === handleInput) container._tsjSfInputHandler = null;
      if (container._tsjSfKeyDownHandler === handleKeyDown) container._tsjSfKeyDownHandler = null;
      if (container._tsjSfCleanup === cleanupSingleFaladesh) container._tsjSfCleanup = null;
    }
    container._tsjSfCleanup = cleanupSingleFaladesh;

    render(false);

    return {
      getState: () => Object.assign({}, state),
      selectHouse,
      selectTopic,
      runSimpleSearch,
      runSearch: runSimpleSearch,
      setChartStyle,
      stageCurrentHouse,
      jumpToPdf: jumpToVerifiedFaladeshPdf,
      jumpToVerifiedFaladeshPdf,
      rerender: () => render(false),
      destroy: cleanupSingleFaladesh
    };
  }

  return {
    renderSingleFaladeshHtml,
    mountSingleFaladeshPage,
    // Spec aliases for seamless host integration
    renderHtml: (state, data) => renderSingleFaladeshHtml(data, state),
    mount: mountSingleFaladeshPage,
    createInitialState,
    resolveSearchQuery,
    evaluateHouseModel,
    getEditedFaladeshForChart,
    getStylesheetCss,
    EDITED_STORAGE_KEY,
    EDITABLE_SECTIONS,
    QUICK_CHIPS,
    HOUSE_META,
    VERDICT_TIERS
  };
});
