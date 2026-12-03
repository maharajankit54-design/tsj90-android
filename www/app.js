
window.tsjConfirmDialog = function tsjConfirmDialog(message, title) {
  return new Promise((resolve) => {
    if (typeof document === 'undefined' || !document.body) {
      resolve(typeof window !== 'undefined' && typeof window.confirm === 'function' ? window.confirm(message) : true);
      return;
    }
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(28,18,12,0.56);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(2px);';
    const card = document.createElement('div');
    card.style.cssText = 'width:100%;max-width:360px;background:#FFFBF4;border:1.5px solid #D4AF37;border-radius:16px;padding:18px;box-shadow:0 18px 40px rgba(0,0,0,0.28);color:#2B1E14;font-family:inherit;';
    card.innerHTML = `
      <div style="font-size:15px;font-weight:800;color:#7A1E1E;margin-bottom:8px;">ॐ ${String(title || 'पुष्टि करें').replace(/[<>&]/g, '')}</div>
      <div style="font-size:13.5px;line-height:1.5;color:#4A3728;margin-bottom:16px;">${String(message || '').replace(/[<>&]/g, s => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[s]))}</div>
      <div style="display:flex;gap:10px;justify-content:flex-end;">
        <button type="button" data-tsj-dlg="cancel" style="padding:9px 14px;border-radius:10px;border:1px solid #D8C7AF;background:#F6EFE2;color:#4A3728;font-weight:700;cursor:pointer;">रद्द करें</button>
        <button type="button" data-tsj-dlg="ok" style="padding:9px 16px;border-radius:10px;border:none;background:linear-gradient(135deg,#7A1E1E,#B8541A);color:#fff;font-weight:700;cursor:pointer;">हाँ, आगे बढ़ें</button>
      </div>
    `;
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    const done = (val) => {
      try { overlay.remove(); } catch (_) {}
      resolve(val);
    };
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay || e.target.closest('[data-tsj-dlg="cancel"]')) done(false);
      else if (e.target.closest('[data-tsj-dlg="ok"]')) done(true);
    });
  });
};

'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const state = {
  page: 'dashboard',
  lang: 'hi',
  theme: 'parashara',
  settings: {},
  clients: [],
  charts: [],
  activeChartId: null,
  activeChartRecord: null,
  activeVarga: 'D9',
  studioMode: 'single',
  kundliSimpleMode: true,
  newKundliTab: 'new',
  singleWorkspaceState: { chartStyle: 'north', vargaCode: 'D9', d9SubTab: 'chart', yogasSubTab: 'interp', expandedMdIdx: null, expandedAdKey: null, bhavaNum: 7, bhavaSiddhi: null, bhavaSiddhiChartId: null, bhavaSiddhiLoading: false, gocharLoading: false, inspectTarget: { type: 'house', val: 5 }, researchQuery: '', researchResult: null, bookChapterId: 'all', bookCategory: 'all', bookBookmarkedOnly: false, bookExceptionsOnly: false, bookQuery: '', bookLessonId: null, bookShowTranscript: false, pkmOpen: false, pkmFolder: 'all', starredOnly: false, globalSearchOpen: false, globalSearchQuery: '', compareChartId: '', compareResult: null, reportModalOpen: false, reportCustomHeading: '', reportConclusion: '' },
  allGurujiLessons: null,
  kgIndex: null,
  gurujiBook: null,
  activeWorkspace: 'cockpit',
  allSutras: null,
  pinnedRules: [],
  cockpitState: { bottomChartMode: 'D9', domain: 'All', selectedPlanet: null, selectedDashaLords: [], expandedRuleIds: [], bhavaSiddhi: null },
  vargaGridState: { layout: '2x2', preset: 'core', charts: ['D1', 'D9', 'D10', 'D7'] },
  shastraYogaState: { query: '', bhavaSiddhi: null, question: '' },
  pdfStudioState: { customNote: '', clientTitle: '' },
  liveCallQuestion: '',
  liveCallResult: null,
  studioTab: 'parashara',
  expandedMdLord: null,
  expandedAdKey: null,
  gocharDate: new Date().toISOString().slice(0, 10),
  gocharTime: '12:00:00',
  questionCockpitData: null,
  questionCockpitChartId: null,
  questionCockpitState: { question: '', selectedCategories: [], activeStateTab: 'FULL_MATCH', searchQuery: '', execFilter: 'ALL', aiDraft: '', showRedactionPreview: false, finalFindings: '', selectedRemedies: [], customRemedies: [], approved: false },
  shabdKoshTerms: [],
  shabdKoshQuery: '',
  shabdKoshSelectedId: null,
  shabdKoshLevel: 'simple',
  casebookSessions: [],
  casebookFilter: { query: '', tag: '', lagna: 'ALL', outcome: 'all', scope: 'all' },
  sutraManagerState: { sutras: [], totalCount: 0, query: '', sourceFilter: 'ALL', statusFilter: 'ALL', verifyFilter: 'ALL', selectedId: null, showNewForm: false },
  gocharData: null,
  gocharChartId: null,
  brainData: null,
  brainChartId: null,
  brainSubTab: 'problems',
  brainSearch: '',
  brainDraftTicks: null,
  bphsCatalog: null,
  bphsCatalogChartId: null,
  faladeshBook: 'ALL',
  faladeshAdhyay: 'ALL',
  faladeshCategory: 'ALL',
  faladeshSearch: '',
  faladeshOnlyTicked: false,
  cockpitRotateHouse: 1,
  cockpitChartStyle: 'north',
  cockpitQuickVarga: 'D9',
  cockpitSelectedPlanet: null,
  nichod: null,
  nichodChartId: null,
  matchedSutras: [],
  timingRadar: null,
  timingRadarData: null,
  timingRadarChartId: null,
  prashnaResult: null,
  prashnaLagna: 1,
  prashnaMoon: 1,
  prashnaCat: 'general',
  vivahMuhurtaData: null,
  vivahFilter: 'all',
  vivahYear: new Date().getFullYear(),
  selectedReportPreset: 'complete_life',
  includeFaladesh: true,
  panditPhoto: (typeof localStorage !== 'undefined' && localStorage.getItem('astro_pandit_photo')) || '',
  panditQr: (typeof localStorage !== 'undefined' && localStorage.getItem('astro_pandit_qr')) || '',
  brandPhone: (typeof localStorage !== 'undefined' && localStorage.getItem('astro_brand_phone')) || '7415176883',
  timingYear: new Date().getFullYear(),
  milanBoyId: null,
  milanGirlId: null,
  milanResult: null,
  milan: { mode: 'kundli', boyNak: 11, boyPada: 2, girlNak: 4, girlPada: 3, boyName: '', girlName: '', boySyl: '', girlSyl: '', vivahData: null },
  granthQuery: '',
  granthBook: 'ALL',
  consultFilter: 'all',
  search: '',
  editingClient: null
};

const asyncTokens = {
  chartAnalysis: 0,
  bhavaSiddhi: 0,
  gochar: 0,
  workspaceRender: 0
};

function resetChartScopedState(nextChartId) {
  const targetId = nextChartId || null;
  if (state.activeChartId === targetId && targetId !== null) {
    if (state.brainChartId && state.brainChartId !== targetId) { state.brainData = null; state.brainChartId = null; }
    if (state.nichodChartId && state.nichodChartId !== targetId) { state.nichod = null; state.nichodChartId = null; state.matchedSutras = []; }
    if (state.timingRadarChartId && state.timingRadarChartId !== targetId) { state.timingRadar = null; state.timingRadarData = null; state.timingRadarChartId = null; }
    if (state.gocharChartId && state.gocharChartId !== targetId) { state.gocharData = null; state.gocharChartId = null; }
    if (state.questionCockpitChartId && state.questionCockpitChartId !== targetId) { state.questionCockpitData = null; state.questionCockpitChartId = null; }
    if (state.bphsCatalogChartId && state.bphsCatalogChartId !== targetId) { state.bphsCatalog = null; state.bphsCatalogChartId = null; }
    if (state.singleWorkspaceState?.bhavaSiddhiChartId && state.singleWorkspaceState.bhavaSiddhiChartId !== targetId) {
      state.singleWorkspaceState.bhavaSiddhi = null;
      state.singleWorkspaceState.bhavaSiddhiChartId = null;
    }
    return;
  }
  asyncTokens.chartAnalysis++;
  asyncTokens.bhavaSiddhi++;
  asyncTokens.gochar++;
  state.activeChartId = targetId;
  state.expandedMdLord = null;
  state.expandedAdKey = null;
  state.brainData = null;
  state.brainChartId = null;
  state.nichod = null;
  state.nichodChartId = null;
  state.matchedSutras = [];
  state.timingRadar = null;
  state.timingRadarData = null;
  state.timingRadarChartId = null;
  state.gocharData = null;
  state.gocharChartId = null;
  state.liveCallResult = null;
  state.liveConsultState = null;
  state.questionCockpitData = null;
  state.questionCockpitChartId = null;
  state.bphsCatalog = null;
  state.bphsCatalogChartId = null;
  if (state.cockpitState) state.cockpitState.bhavaSiddhi = null;
  if (state.shastraYogaState) state.shastraYogaState.bhavaSiddhi = null;
  if (state.singleWorkspaceState) {
    state.singleWorkspaceState.expandedMdIdx = null;
    state.singleWorkspaceState.expandedAdKey = null;
    state.singleWorkspaceState.bhavaSiddhi = null;
    state.singleWorkspaceState.bhavaSiddhiChartId = null;
    state.singleWorkspaceState.bhavaSiddhiLoading = false;
    state.singleWorkspaceState.gocharLoading = false;
    state.singleWorkspaceState.researchResult = null;
    state.singleWorkspaceState.compareChartId = '';
    state.singleWorkspaceState.compareResult = null;
    state.singleWorkspaceState.reportCustomHeading = '';
    state.singleWorkspaceState.reportConclusion = '';
    state.singleWorkspaceState.p3FaladeshCache = null;
    state.singleWorkspaceState.p3CalcReport = null;
    state.singleWorkspaceState.p3BtrOffsetMin = 0;
  }
  state.graphTrail = null;
}

async function fetchGocharForChart(rec, dateStr, timeStr) {
  if (!rec?.id || !window.astroAPI?.getGochar) return null;
  const targetChartId = rec.id;
  const reqToken = ++asyncTokens.gochar;
  const gRes = await window.astroAPI.getGochar({
    chartId: targetChartId,
    date: dateStr || state.gocharDate,
    time: timeStr || state.gocharTime
  });
  if (reqToken !== asyncTokens.gochar || state.activeChartId !== targetChartId) {
    return null;
  }
  if (gRes && !gRes.error && (!gRes.chartId || gRes.chartId === targetChartId)) {
    state.gocharData = gRes;
    state.gocharChartId = targetChartId;
    return gRes;
  }
  return null;
}

async function fetchBhavaSiddhiForChart(rec, payload = {}) {
  if (!rec?.id || !window.astroAPI?.getBhavaSiddhi) return null;
  const targetChartId = rec.id;
  const reqToken = ++asyncTokens.bhavaSiddhi;
  const res = await window.astroAPI.getBhavaSiddhi({
    ...payload,
    chartId: targetChartId,
    date: payload.date || state.gocharDate,
    monthsAhead: payload.monthsAhead || 36
  });
  if (reqToken !== asyncTokens.bhavaSiddhi || state.activeChartId !== targetChartId) {
    return { stale: true, chartId: targetChartId };
  }
  if (res && res.chartId && res.chartId !== targetChartId) {
    return { stale: true, chartId: targetChartId };
  }
  return res;
}

const VARGA_LABELS = {
  D1:  { hi: 'D1 जन्म कुंडली', en: 'D1 Rashi' },
  D2:  { hi: 'D2 होरा', en: 'D2 Hora' },
  D3:  { hi: 'D3 द्रेष्काण', en: 'D3 Drekkana' },
  D4:  { hi: 'D4 चतुर्थांश', en: 'D4 Chaturthamsha' },
  D7:  { hi: 'D7 सप्तांश', en: 'D7 Saptamsha' },
  D9:  { hi: 'D9 नवमांश', en: 'D9 Navamsha' },
  D10: { hi: 'D10 दशमांश', en: 'D10 Dashamsha' },
  D12: { hi: 'D12 द्वादशांश', en: 'D12 Dwadashamsha' },
  D16: { hi: 'D16 षोडशांश', en: 'D16 Shodashamsha' },
  D20: { hi: 'D20 विंशांश', en: 'D20 Vimshamsha' },
  D24: { hi: 'D24 चतुर्विंशांश', en: 'D24 Chaturvimshamsha' },
  D27: { hi: 'D27 सप्तविंशांश', en: 'D27 Saptavimshamsha' },
  D30: { hi: 'D30 त्रिशांश', en: 'D30 Trimshamsha' },
  D40: { hi: 'D40 खवेदांश', en: 'D40 Khavedamsha' },
  D45: { hi: 'D45 अक्षवेदांश', en: 'D45 Akshavedamsha' },
  D60: { hi: 'D60 षष्ट्यंश', en: 'D60 Shashtiamsha' }
};

const STUDIO_TABS = [
  { id: 'parashara',  hi: '☸ पाराशर वर्कशीट', en: 'Parashara Worksheet' },
  { id: 'main',       hi: 'मुख्य कुंडली व षड्बल', en: 'Main & Shadbala' },
  { id: 'timing',     hi: '⏳ टाइमिंग रडार व प्रश्न', en: 'Timing Radar & Prashna' },
  { id: 'panchang',   hi: 'पंचांग व अवकहडा',      en: 'Panchang & Avakahada' },
  { id: 'bhava',      hi: 'चन्द्र व श्रीपति भाव',  en: 'Chandra & Sripati' },
  { id: 'sudarshana', hi: 'सुदर्शन चक्र',          en: 'Sudarshana Chakra' },
  { id: 'vargas',     hi: 'षोडशवर्ग व विंशोपक',    en: '16 Vargas & Vimshopak' },
  { id: 'dasha',      hi: 'विंशोत्तरी दशा (3-स्तर)', en: '3-Level Dasha' },
  { id: 'ashtakavarga', hi: 'अष्टकवर्ग (SAV/BAV)', en: 'Ashtakavarga' },
  { id: 'gochar',     hi: 'गोचर (Transit)',       en: 'Gochar Transit' },
  { id: 'question-cockpit', hi: '🎯 प्रश्न-सूत्र कॉकपिट', en: 'Question-Sutra Cockpit' },
  { id: 'brain',      hi: '🧠 परामर्श मस्तिष्क', en: 'Consultation Brain' },
  { id: 'faladesh',   hi: '📜 शास्त्रीय फलादेश', en: 'Shastriya Faladesh' }
];

const AYANAMSA_LABELS = {
  true_citra: 'शुद्ध चित्रपक्षीय (True Citra)',
  lahiri: 'लहरी (Lahiri)',
  raman: 'बी.वी. रमण (Raman)',
  kp: 'कृष्णमूर्ति (KP)',
  yukteshwar: 'श्री युक्तेश्वर',
  fagan_bradley: 'Fagan–Bradley'
};

const PLANET_COLORS_DARK = {
  Asc: '#e5b95c', Su: '#e06c53', Mo: '#8fc4f0', Ma: '#e05252', Me: '#4cc38a',
  Ju: '#e5a93c', Ve: '#d977c6', Sa: '#7b9ef0', Ra: '#b094e8', Ke: '#c7a470'
};
const PLANET_COLORS_PL = {
  Asc: '#6e4500', Su: '#c41e1e', Mo: '#182b45', Ma: '#b81d1d', Me: '#107a32',
  Ju: '#b86200', Ve: '#a61c74', Sa: '#1640a6', Ra: '#2e2b4f', Ke: '#4a3219'
};
function planetColor(code) {
  const eff = (typeof document !== 'undefined' && document.documentElement?.getAttribute('data-effective-theme')) || state.theme;
  const map = eff === 'dark' ? PLANET_COLORS_DARK : PLANET_COLORS_PL;
  return map[code] || 'var(--text)';
}

const I18N = {
  hi: {
    appName:'श्री जी ज्योतिष केंद्र',personalEdition:'PERSONAL EDITION',workspace:'WORKSPACE',dashboard:'डैशबोर्ड',newKundli:'नई कुंडली',clients:'जातक रिकॉर्ड',kundliWorkspace:'कुंडली स्टूडियो',jyotishTools:'JYOTISH TOOLS',dashaGochar:'दशा एवं गोचर',yogaResearch:'योग अनुसंधान',matching:'कुंडली मिलान',panchangMuhurta:'पंचांग एवं मुहूर्त',verifiedFaladesh:'प्रमाणित फलादेश 3.0',granthLibrary:'ग्रंथालय',shabdKosh:'ज्योतिष शब्दकोश',sutraManager:'सूत्र मैनेजर (21-फ़ील्ड)',casebook:'केस-बुक व सत्यापन',practice:'PRACTICE',consultations:'परामर्श',reports:'रिपोर्ट स्टूडियो',settings:'सेटिंग्स',astrologyWorkspace:'ज्योतिष वर्कस्पेस',offlineReady:'ऑफलाइन तैयार',localDatabase:'स्थानीय डेटाबेस व गणना इंजन सक्रिय',
    dashboardTitle:'ज्योतिष वर्कस्पेस',dashboardSub:'आपके ज्योतिष कार्य, जातक और अनुसंधान का एक ही नियंत्रण कक्ष।',welcomeTitle:'नमस्कार, अंकित जी',welcomeText:'Astro Ankit Jyotish (Phase 3) में अब मुख्य कुंडली, 16 षोडशवर्ग, षड्बल, अवकहडा व पंचांग, चन्द्र/श्रीपति भाव चलित, सुदर्शन चक्र, विंशोपक बल, 3-स्तरीय विंशोत्तरी दशा और 1-क्लिक हिंदी PDF एक्सपोर्ट सक्रिय हैं।',newKundliAction:'नई कुंडली बनाएँ',newKundliHint:'तुरंत गणना व सेव करें',openWorkspace:'कुंडली स्टूडियो खोलें',openWorkspaceHint:'D1, D9, षड्बल, चक्र व PDF',totalClients:'कुल जातक',savedCharts:'सेव कुंडलियाँ',pendingCharts:'गणना बाकी',consultationsCount:'परामर्श रिकॉर्ड',recentClients:'हाल के जातक',recentSub:'हाल ही में अपडेट किए गए प्रोफाइल',viewAll:'सभी देखें',quickActions:'त्वरित कार्य',quickSub:'रोज़मर्रा के काम एक क्लिक में',researchTitle:'पूर्ण पाराशरी सूट (Phase 3)',researchSub:'सत्यापित Swiss Ephemeris + BPHS गणना',researchText:'शुद्ध चित्रपक्षीय (True Citra) अयनांश, स्पष्ट राहु-केतु, षड्बल, सुदर्शन चक्र, श्रीपति भाव चलित, विंशोपक बल और 3-स्तरीय दशा सीधे ऑफ़लाइन उपलब्ध हैं।',phaseOne:'PHASE 4 · ASHTAKAVARGA, YOGAS, MILAN & GOCHAR',localFirst:'Offline-first निजी डेस्कटॉप ऐप',localFirstText:'आपके जातक रिकॉर्ड और कुंडली गणना इसी कंप्यूटर के स्थानीय SQLite डेटाबेस में सेव होते हैं।',dataBackup:'डेटा बैकअप',dataBackupText:'नियमित रूप से अपनी डेटाबेस कॉपी सुरक्षित रखें।',customSettings:'गणना सेटिंग्स',customSettingsText:'अयनांश, राहु-केतु और भाव पद्धति यहीं से बदलें।',
    clientsTitle:'जातक रिकॉर्ड',clientsSub:'अपने सभी जातकों की जानकारी, जन्म विवरण और कुंडली रिकॉर्ड व्यवस्थित रखें।',addClient:'जातक जोड़ें',searchClients:'नाम, मोबाइल या ईमेल से खोजें…',clientName:'जातक का नाम',birthDetails:'जन्म विवरण',phone:'मोबाइल',charts:'कुंडली',updated:'अंतिम अपडेट',actions:'कार्य',noClients:'अभी कोई जातक सेव नहीं है। नई कुंडली बनाकर शुरुआत करें।',edit:'एडिट',archive:'आर्काइव',profileSaved:'जातक प्रोफाइल सेव हो गया।',archived:'जातक आर्काइव कर दिया गया।',confirmArchive:'क्या इस जातक को आर्काइव करना है?',
    newKundliTitle:'नई कुंडली बनाएँ',newKundliSub:'जन्म विवरण दर्ज करें—कुंडली, 16 वर्ग, षड्बल, सुदर्शन चक्र और 3-स्तरीय दशा तुरंत ऑफ़लाइन गणना हो जाएगी।',personalDetails:'जातक की जानकारी',personalSub:'नाम और संपर्क का विवरण',birthSection:'जन्म विवरण',birthSub:'शहर चुनें या अक्षांश-देशांतर स्वयं भरें',calculationDefaults:'गणना प्रोफ़ाइल',calculationSub:'सेटिंग्स में चुने गए नियम लागू होंगे',fullName:'पूरा नाम *',mobile:'मोबाइल नंबर',email:'ईमेल',gender:'लिंग',tags:'टैग (कॉमा से अलग करें)',notes:'नोट्स',dob:'जन्म तारीख *',time:'जन्म समय *',place:'जन्म स्थान (शहर खोजें) *',country:'देश कोड',latitude:'अक्षांश (Latitude) *',longitude:'देशांतर (Longitude) *',timezone:'टाइम ज़ोन',timeAccuracy:'जन्म समय की सटीकता',timeExact:'सटीक',timeApprox:'अनुमानित',timeUnknown:'पता नहीं',sourceNote:'समय का स्रोत / टिप्पणी',saveBirth:'जन्म विवरण सेव करें',saveDraft:'कुंडली की गणना करें और खोलें',birthHelp:'शहर का नाम टाइप करते ही प्रमुख भारतीय शहरों के अक्षांश/देशांतर अपने-आप भर जाएँगे। किसी छोटे गाँव के लिए आप मान स्वयं भी लिख सकते हैं।',calculationNote:'यह कुंडली ऑफ़लाइन Swiss Ephemeris इंजन से गणना होगी और आपके स्थानीय SQLite डेटाबेस में सुरक्षित रहेगी।',birthSaved:'कुंडली की गणना पूरी हो गई और सेव हो गई।',draftSaved:'जन्म विवरण ड्राफ्ट के रूप में सेव हुआ (गणना के लिए अक्षांश/देशांतर भरें)।',
    workspaceTitle:'कुंडली स्टूडियो',workspaceSub:'जन्म कुंडली, 16 षोडशवर्ग, षड्बल, पंचांग-अवकहडा, श्रीपति भाव चलित, सुदर्शन चक्र, विंशोपक बल और 3-स्तरीय दशा।',legacyTitle:'पुराना कुंडली टूल',launchWorkspace:'पुराना टूल खोलें',recalculate:'पुनः गणना करें',recalcDone:'वर्तमान सेटिंग्स से कुंडली की पुनः गणना हो गई।',exportPdf:'कुंडली PDF सेव करें',pdfSaved:'कुंडली PDF सफलतापूर्वक सेव और ओपन हो गई।',
    settingsTitle:'सेटिंग्स',settingsSub:'भाषा, रूप-रंग और ज्योतिषीय गणना की प्राथमिकताएँ नियंत्रित करें।',generalSettings:'सामान्य सेटिंग्स',language:'डिस्प्ले भाषा',theme:'थीम',dark:'डार्क',light:'लाइट',calculationSettings:'ज्योतिषीय गणना',ayanamsa:'डिफॉल्ट अयनांश',ayanamsaHint:'Parashara\'s Light की तरह शुद्ध चित्रपक्षीय डिफॉल्ट सेट है।',nodeMode:'राहु-केतु पद्धति',nodeModeHint:'स्पष्ट (True) या मध्यम (Mean) राहु-केतु चुनें।',nodeTrue:'स्पष्ट राहु-केतु (True Node)',nodeMean:'मध्यम राहु-केतु (Mean Node)',zodiac:'राशि चक्र',sidereal:'निरयन (Sidereal)',tropical:'सायन (Tropical)',houseSystem:'भाव पद्धति',wholeSign:'पूर्ण राशि (Whole Sign)',equal:'सम भाव (Equal)',placidus:'Placidus',koch:'Koch',sripati:'श्रीपति',timezoneSetting:'डिफॉल्ट टाइम ज़ोन',timezoneHint:'भारत के लिए Asia/Kolkata डिफॉल्ट रखा है।',backupSettings:'डेटा बैकअप',backupText:'SQLite डेटाबेस की सुरक्षित कॉपी निर्यात करें या किसी पुराने बैकअप से पुनर्स्थापित करें।',exportBackup:'बैकअप निर्यात करें',restoreBackup:'बैकअप पुनर्स्थापित करें',saveSettings:'सेटिंग्स सेव करें',settingsSaved:'सेटिंग्स सेव हो गईं।',backupDone:'बैकअप फाइल सेव हो गई।',restoreDone:'बैकअप पुनर्स्थापित हो गया। ऐप को दोबारा खोलकर डेटा जाँचें।',restoreConfirm:'चुना गया बैकअप वर्तमान डेटा को बदल देगा। जारी रखें?',
    cancel:'रद्द करें',saveClient:'जातक सेव करें',clientProfile:'CLIENT PROFILE',newClient:'नया जातक जोड़ें',editClient:'जातक जानकारी एडिट करें',soon:'आगामी चरण',comingSoon:'यह मॉड्यूल अगले डेवलपमेंट चरण में जोड़ा जाएगा।',dashaTitle:'दशा एवं गोचर',dashaSub:'जन्म कुंडली की दशा और वर्तमान ग्रह गोचर का संयुक्त विश्लेषण।',researchPageTitle:'योग अनुसंधान केन्द्र',researchPageSub:'पाराशरी, जैमिनी और शास्त्रीय योगों के सत्यापित नियम।',matchingTitle:'कुंडली मिलान',matchingSub:'दो जातकों के अष्टकूट, मंगल दोष, सप्तम भाव और नवांश का तुलनात्मक अध्ययन।',granthTitle:'डिजिटल ग्रंथालय',granthSub:'शास्त्रीय श्लोक, हिंदी भावार्थ और ज्योतिषीय संदर्भ।',consultTitle:'परामर्श प्रबंधन',consultSub:'क्लाइंट मीटिंग, नोट्स, फीस और फॉलो-अप रिकॉर्ड।',reportsTitle:'रिपोर्ट स्टूडियो',reportsSub:'ब्रांडेड हिंदी/English PDF फलादेश और अनुसंधान रिपोर्ट।',search:'खोजें',error:'त्रुटि',saved:'सेव हो गया',noBirth:'जन्म विवरण उपलब्ध नहीं',notCalculated:'गणना बाकी',open:'कुंडली खोलें'
  },
  en: {
    appName:'श्री जी ज्योतिष केंद्र',personalEdition:'PERSONAL EDITION',workspace:'WORKSPACE',dashboard:'Dashboard',newKundli:'New Kundli',clients:'Client Records',kundliWorkspace:'Kundli Studio',jyotishTools:'JYOTISH TOOLS',dashaGochar:'Dasha & Gochar',yogaResearch:'Yoga Research',matching:'Kundli Matching',panchangMuhurta:'Panchang & Muhurta',verifiedFaladesh:'Verified Faladesh 3.0',granthLibrary:'Granth Library',shabdKosh:'Vedic Shabd Kosh',sutraManager:'21-Field Sutra Manager',casebook:'Personal Casebook',practice:'PRACTICE',consultations:'Consultations',reports:'Report Studio',settings:'Settings',astrologyWorkspace:'Astrology Workspace',offlineReady:'Offline ready',localDatabase:'Local database & calculation engine active',
    dashboardTitle:'Astrology Workspace',dashboardSub:'One control centre for your astrology practice, clients and research.',welcomeTitle:'Namaste, Ankit Ji',welcomeText:'Phase 3 Full Parashara Suite is active: D1 + 16 Vargas, Shadbala bar chart, Panchang & Avakahada, Chandra & Sripati Bhava Chalit, Sudarshana Chakra, Vimshopak Bala, 3-level Dasha, and 1-click Hindi PDF export.',newKundliAction:'Create new Kundli',newKundliHint:'Calculate & save instantly',openWorkspace:'Open Kundli Studio',openWorkspaceHint:'D1, D9, Shadbala, Chakras & PDF',totalClients:'Total clients',savedCharts:'Saved charts',pendingCharts:'Awaiting calculation',consultationsCount:'Consultations',recentClients:'Recent clients',recentSub:'Recently updated profiles',viewAll:'View all',quickActions:'Quick actions',quickSub:'Common tasks in one click',researchTitle:'Full Parashara Suite (Phase 3)',researchSub:'Verified Swiss Ephemeris + BPHS Engine',researchText:'True Chitrapaksha ayanamsa, True Nodes, Shadbala, Sudarshana Chakra, Sripati Bhava Chalit, Vimshopak Bala, and 3-level Vimshottari Dasha offline.',phaseOne:'PHASE 4 · ASHTAKAVARGA, YOGAS, MILAN & GOCHAR',localFirst:'Offline-first personal desktop app',localFirstText:'Your client records and computed charts are stored locally in SQLite.',dataBackup:'Data backup',dataBackupText:'Keep a regular copy of your database in a safe place.',customSettings:'Calculation settings',customSettingsText:'Configure ayanamsa, nodes, and house system here.',
    clientsTitle:'Client Records',clientsSub:'Organize client details, birth data and horoscope records.',addClient:'Add client',searchClients:'Search by name, mobile or email…',clientName:'Client name',birthDetails:'Birth details',phone:'Mobile',charts:'Charts',updated:'Last updated',actions:'Actions',noClients:'No clients saved yet. Start by creating a new Kundli.',edit:'Edit',archive:'Archive',profileSaved:'Client profile saved.',archived:'Client archived.',confirmArchive:'Archive this client?',
    newKundliTitle:'Create New Kundli',newKundliSub:'Enter birth details to calculate D1, 16 Vargas, Shadbala, Sudarshana Chakra, and 3-level Dasha offline.',personalDetails:'Client details',personalSub:'Name and contact information',birthSection:'Birth details',birthSub:'Search a city or enter coordinates manually',calculationDefaults:'Calculation profile',calculationSub:'Active settings will be applied',fullName:'Full name *',mobile:'Mobile number',email:'Email',gender:'Gender',tags:'Tags (comma separated)',notes:'Notes',dob:'Date of birth *',time:'Birth time *',place:'Birth place (search city) *',country:'Country code',latitude:'Latitude *',longitude:'Longitude *',timezone:'Time zone',timeAccuracy:'Birth time accuracy',timeExact:'Exact',timeApprox:'Approximate',timeUnknown:'Unknown',sourceNote:'Time source / note',saveBirth:'Save birth details',saveDraft:'Calculate & Open Kundli',birthHelp:'Start typing a city name to auto-fill Latitude, Longitude, and Timezone offline, or enter custom coordinates.',calculationNote:'Computed offline via Swiss Ephemeris and stored in your local SQLite database.',birthSaved:'Kundli calculated and saved.',draftSaved:'Saved as draft (add Latitude/Longitude to calculate).',
    workspaceTitle:'Kundli Studio',workspaceSub:'Birth chart, 16 Vargas, Shadbala, Panchang-Avakahada, Sripati Bhava Chalit, Sudarshana Chakra, Vimshopak & 3-level Dasha.',legacyTitle:'Legacy Kundli Tool',launchWorkspace:'Open Legacy Tool',recalculate:'Recalculate',recalcDone:'Chart recalculated with current settings.',exportPdf:'Save Kundli PDF',pdfSaved:'Kundli PDF saved and opened.',
    settingsTitle:'Settings',settingsSub:'Control language, appearance and astrology calculation preferences.',generalSettings:'General settings',language:'Display language',theme:'Theme',dark:'Dark',light:'Light',calculationSettings:'Astrology calculations',ayanamsa:'Default ayanamsa',ayanamsaHint:'True Chitrapaksha is set as default to match Parashara\'s Light.',nodeMode:'Rahu/Ketu Node Mode',nodeModeHint:'Choose True Node or Mean Node.',nodeTrue:'True Node',nodeMean:'Mean Node',zodiac:'Zodiac mode',sidereal:'Sidereal',tropical:'Tropical',houseSystem:'House system',wholeSign:'Whole Sign',equal:'Equal',placidus:'Placidus',koch:'Koch',sripati:'Sripati',timezoneSetting:'Default time zone',timezoneHint:'Asia/Kolkata is the default for India.',backupSettings:'Data backup',backupText:'Export a safe copy of your SQLite database or restore from a previous backup.',exportBackup:'Export backup',restoreBackup:'Restore backup',saveSettings:'Save settings',settingsSaved:'Settings saved.',backupDone:'Backup file saved.',restoreDone:'Backup restored. Reopen the app and verify your data.',restoreConfirm:'The selected backup will replace current data. Continue?',
    cancel:'Cancel',saveClient:'Save client',clientProfile:'CLIENT PROFILE',newClient:'Add new client',editClient:'Edit client details',soon:'COMING NEXT',comingSoon:'This module will be added in the next development phase.',dashaTitle:'Dasha & Gochar',dashaSub:'Combined analysis of planetary periods and current transits.',researchPageTitle:'Yoga Research Centre',researchPageSub:'Verified Parashari, Jaimini and classical yoga rules.',matchingTitle:'Kundli Matching',matchingSub:'Compare Ashtakoota, Mangal Dosha, 7th house and Navamsha.',granthTitle:'Digital Granth Library',granthSub:'Classical verses, Hindi meanings and astrological references.',consultTitle:'Consultation Management',consultSub:'Track client meetings, notes, fees and follow-ups.',reportsTitle:'Report Studio',reportsSub:'Branded Hindi/English PDF readings and research reports.',search:'Search',error:'Error',saved:'Saved',noBirth:'No birth details',notCalculated:'Calculation pending',open:'Open Kundli'
  }
};

function t(key) { return I18N[state.lang][key] || I18N.hi[key] || key; }
function esc(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch])); }
function toBool(v, fallback = false) {
  if (typeof v === 'boolean') return v;
  if (v === 1) return true;
  if (v === 0) return false;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
    if (s === 'false' || s === '0' || s === 'no' || s === 'off') return false;
  }
  return Boolean(fallback);
}
function initials(name) { return String(name || 'A').trim().split(/\s+/).slice(0,2).map(p => p[0] || '').join('').toUpperCase(); }
function niceDate(s) { if (!s) return '—'; const d = new Date(`${s}T00:00:00`); return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString(state.lang === 'hi' ? 'hi-IN' : 'en-IN',{ day:'2-digit',month:'short',year:'numeric' }); }
function niceUpdated(s) { if (!s) return '—'; const d = new Date(s); return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString(state.lang === 'hi' ? 'hi-IN' : 'en-IN',{ day:'2-digit',month:'short' }); }
function fmtDashaDate(isoStr, tz = 'Asia/Kolkata') {
  if (!isoStr) return '—';
  try {
    const dt = new Date(isoStr);
    return new Intl.DateTimeFormat('en-GB', { timeZone: tz || 'Asia/Kolkata', day:'2-digit', month:'2-digit', year:'numeric' }).format(dt);
  } catch (_) { return String(isoStr).slice(0, 10); }
}
function toast(message, error = false) { const el = document.createElement('div'); el.className = `toast${error ? ' error' : ''}`; el.textContent = message; $('#toastRegion').append(el); setTimeout(() => el.remove(), 3600); }
function showError(err) { toast(err?.message || String(err), true); }
function syncNavActiveState() {
  const isPanchang = state.page === 'panchang' || state.page === 'panchang-muhurta' || state.page === 'muhurat-finder';
  const isTools = ['upay', 'ai-astrologer', 'vastu', 'numerology', 'prashna', 'lalkitab'].includes(state.page);
  const isMore = ['more-hub', 'clients', 'new-kundli', 'matching', 'reports', 'granth', 'backup', 'settings', 'shabdkosh', 'sutra-manager', 'casebook'].includes(state.page);
  $$('.nav-item[data-page], .tsj-bnav-item[data-page]').forEach(b => {
    const dp = b.dataset.page;
    const isBnav = b.classList.contains('tsj-bnav-item');
    const active = dp === state.page
      || (isPanchang && (dp === 'panchang' || dp === 'panchang-muhurta'))
      || (isBnav && dp === 'upay' && isTools)
      || (isBnav && dp === 'more-hub' && isMore);
    b.classList.toggle('active', active);
  });
}
function cleanupActivePageHooks(pageEl) {
  if (!pageEl) return;
  ['__tsjSkCleanup', '__tsjPmCleanup', '__tsjUpayCleanup', '__tsjNumCleanup', '__tsjVastuCleanup', '__tsjPlCleanup'].forEach(fn => {
    if (typeof pageEl[fn] === 'function') {
      try { pageEl[fn](); } catch (_) {}
      pageEl[fn] = null;
    }
  });
}
function setPage(page) {
  const pageEl = $('#pageContainer');
  state._scrollByPage = state._scrollByPage || {};
  if (pageEl && state.page) {
    state._scrollByPage[state.page] = pageEl.scrollTop || window.scrollY || 0;
  }
  cleanupActivePageHooks(pageEl);
  state._renderSeq = (state._renderSeq || 0) + 1;
  if (page === 'dasha') {
    state.studioMode = 'full';
    state.studioTab = 'dasha';
    state.page = 'kundli-workspace';
  } else {
    state.page = page;
  }
  const pl9Host = document.getElementById('pl9WorkspaceHost');
  if (pl9Host && pl9Host.style.display !== 'none') {
    try { window.Pl9CoreState?.setWorkspaceMode?.('shreeji'); } catch (_) {}
    syncDualWorkspaceMode('shreeji');
  }
  syncNavActiveState();
  document.body.classList.remove('tsj-mobile-nav-open');
  renderPage();
}
function syncTsjSettingsCache(raw) {
  const defaults = window.TsjSettingsCenter?.DEFAULT_SETTINGS || {};
  let localStored = {};
  try {
    if (typeof window.TsjSettingsCenter?.loadStoredSettings === 'function') {
      localStored = window.TsjSettingsCenter.loadStoredSettings() || {};
    } else if (typeof window.TsjSettingsCenter?.loadLocalSettings === 'function') {
      localStored = window.TsjSettingsCenter.loadLocalSettings() || {};
    }
  } catch (_) {}
  const merged = Object.assign(
    {},
    defaults,
    localStored,
    state.settings || {},
    (raw && typeof raw === 'object') ? raw : {}
  );
  const explicitBoolFallbacks = {
    hideDakshinaOnDashboard: false,
    enableKeyboardShortcuts: true,
    highContrastMode: false,
    showPlanetDegreesInChart: true,
    showRetroCombustBadges: true,
    pdfIncludeShlokaCitations: true,
    pdfIncludePanditQr: true
  };
  for (const [k, defVal] of Object.entries(defaults)) {
    if (typeof defVal === 'boolean') {
      merged[k] = toBool(merged[k], defVal);
    } else if (typeof defVal === 'number') {
      const n = merged[k] === '' || merged[k] === null || merged[k] === undefined ? NaN : Number(merged[k]);
      merged[k] = Number.isFinite(n) ? n : defVal;
    }
  }
  for (const [k, fb] of Object.entries(explicitBoolFallbacks)) {
    merged[k] = toBool(merged[k], fb);
  }
  if (raw && typeof raw === 'object' && Object.prototype.hasOwnProperty.call(raw, 'hideDakshinaOnDashboard')) {
    delete state.hideDakshinaOverride;
  }
  window.__tsjSettings = merged;
  state.settings = merged;
  try {
    if (typeof window.TsjSettingsCenter?.saveStoredSettings === 'function' && raw && typeof raw === 'object' && Object.keys(raw).length > 0) {
      window.TsjSettingsCenter.saveStoredSettings(merged);
    }
  } catch (_) {}
  try {
    window.dispatchEvent(new CustomEvent('tsj:settings-changed', { detail: merged }));
  } catch (_) {}
  return merged;
}
function applyTheme() {
  const ts = window.__tsjSettings || state.settings || {};
  const requested = state.theme || ts.theme || 'parashara';
  const opts = {
    fontScale: ts.fontScale,
    highContrastMode: toBool(ts.highContrastMode, false)
  };
  const rawTheme = window.TsjSettingsCenter?.applyGlobalTheme
    ? window.TsjSettingsCenter.applyGlobalTheme(requested, opts)
    : requested;
  const effTheme = (rawTheme && typeof rawTheme === 'object')
    ? String(rawTheme.effectiveTheme || rawTheme.effective || rawTheme.resolved || rawTheme.theme || requested || 'parashara')
    : String(rawTheme || requested || 'parashara');
  const highContrast = toBool(
    (rawTheme && typeof rawTheme === 'object' && rawTheme.highContrastMode !== undefined)
      ? rawTheme.highContrastMode
      : opts.highContrastMode,
    false
  );
  const fontScale = String(
    (rawTheme && typeof rawTheme === 'object' && rawTheme.fontScale)
      ? rawTheme.fontScale
      : (opts.fontScale || document.documentElement.getAttribute('data-font-scale') || '100')
  );
  document.documentElement.setAttribute('data-theme', requested);
  document.documentElement.setAttribute('data-effective-theme', effTheme);
  document.documentElement.setAttribute('data-high-contrast', highContrast ? 'true' : 'false');
  document.documentElement.setAttribute('data-font-scale', fontScale);
  document.body.classList.toggle('system-theme', requested === 'system');
  document.body.classList.toggle('parashara-theme', effTheme === 'parashara');
  document.body.classList.toggle('light-theme', effTheme === 'light');
  document.body.classList.toggle('dark-theme', effTheme === 'dark');
  document.body.classList.toggle('high-contrast-mode', highContrast);
  try { localStorage.setItem('tsj9_theme_pref', requested); } catch (_) {}
}
function applyAppBrandName(customName = null) {
  let stored = '';
  try { stored = customName !== null ? String(customName).trim() : (localStorage.getItem('astro_app_brand_name') || '').trim(); } catch (_) {}
  const finalName = stored || 'Tekri Sarkar Jyotish — TSJ 9.0';
  const titleEl = $('#appBrandTitle');
  if (titleEl) titleEl.textContent = finalName;
  document.title = finalName;
  return finalName;
}
function openRenameAppDialog() {
  let dlg = $('#renameAppDialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'renameAppDialog';
    dlg.className = 'modal-dialog';
    dlg.innerHTML = `
      <form method="dialog" id="renameAppForm" class="modal-card" style="max-width:440px">
        <div class="modal-head"><div><span class="eyebrow">BRAND CUSTOMIZER</span><h2>ऐप / संस्थान का नाम बदलें</h2></div><button type="button" class="icon-button close-dialog" data-close-rename>×</button></div>
        <div class="form-grid" style="margin-top:8px">
          <label class="field full-span"><span>ऐप / ब्रांड का नाम</span><input id="renameAppInput" name="brandName" maxlength="80" required placeholder="Tekri Sarkar Jyotish — TSJ 9.0"></label>
        </div>
        <div class="modal-actions"><button type="button" class="button button-quiet" data-close-rename>रद्द करें</button><button type="submit" class="button button-primary">सेव करें</button></div>
      </form>`;
    document.body.appendChild(dlg);
    dlg.querySelectorAll('[data-close-rename]').forEach(b => b.addEventListener('click', () => dlg.close()));
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.querySelector('#renameAppForm').addEventListener('submit', e => {
      e.preventDefault();
      const val = (dlg.querySelector('#renameAppInput')?.value || '').trim() || 'Tekri Sarkar Jyotish — TSJ 9.0';
      try { localStorage.setItem('astro_app_brand_name', val); } catch (_) {}
      applyAppBrandName(val);
      dlg.close();
      toast('ऐप का नाम अपडेट हो गया।');
    });
  }
  const inp = dlg.querySelector('#renameAppInput');
  if (inp) {
    let cur = '';
    try { cur = localStorage.getItem('astro_app_brand_name') || ''; } catch (_) {}
    inp.value = cur || $('#appBrandTitle')?.textContent?.trim() || 'Tekri Sarkar Jyotish — TSJ 9.0';
  }
  dlg.showModal();
}
function setLanguage(lang, opts = {}) {
  state.lang = lang;
  document.documentElement.lang = lang;
  $$('[data-i18n]').forEach(el => { const key = el.dataset.i18n; if (t(key)) el.textContent = t(key); });
  if (!opts.skipRender) renderPage();
}
function pageHeading(title, sub, action = '') { return `<div class="page-heading"><div><div class="eyebrow">TEKRI SARKAR JYOTISH · TSJ 9.0</div><h1>${title}</h1><p>${sub}</p></div>${action ? `<div class="heading-actions">${action}</div>` : ''}</div>`; }

/**
 * Render a crisp Parashara's Light–style North Indian diamond SVG chart.
 */
function renderNorthIndianSvg(houseData, showDegrees = true) {
  if (!Array.isArray(houseData) || houseData.length !== 12) {
    return `
      <svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="Chart Data Unavailable">
        <rect x="6" y="6" width="448" height="348" rx="6" fill="#faf4e3" stroke="#C48B28" stroke-width="1.5" stroke-dasharray="6 4"/>
        <text x="230" y="166" font-size="16" font-weight="700" fill="#7A1E1E" text-anchor="middle">वर्ग डेटा उपलब्ध नहीं है</text>
        <text x="230" y="192" font-size="12" fill="#5C4938" text-anchor="middle">कृपया पुनर्गणना (Recalculate) करें</text>
      </svg>
    `;
  }
  // Classic wide North Indian Kundli (460x360) — Parashara-style centered houses & tucked Rashi numbers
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

  const chartSettings = window.__tsjSettings || state.settings || {};
  const effectiveShowDegrees = Boolean(showDegrees) && toBool(chartSettings.showPlanetDegreesInChart, true);
  const showRetroCombust = toBool(chartSettings.showRetroCombustBadges, true);

  let signSvg = '';
  let planetSvg = '';

  for (const h of houseData) {
    const [sx, sy] = signCoords[h.house];
    signSvg += `<text x="${sx}" y="${sy}" class="ni-sign-num" text-anchor="middle" dominant-baseline="middle">${h.signNum}</text>`;
    const items = h.items || [];
    if (!items.length) continue;

    const [cx, cy] = planetCenters[h.house];
    const isTopBotTri = [2, 6, 8, 12].includes(h.house);
    const isSideTri = [3, 5, 9, 11].includes(h.house);

    // Wide top/bottom triangles: arrange 2+ planets side-by-side in 2 columns so they never touch lines
    if (isTopBotTri && items.length >= 2) {
      const cols = 2;
      const rows = Math.ceil(items.length / cols);
      const colGap = effectiveShowDegrees ? 62 : 44;
      const rowGap = rows > 2 ? 15 : 18;
      const startY = cy - ((rows - 1) * rowGap) / 2;
      items.forEach((it, idx) => {
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const rowItems = Math.min(cols, items.length - r * cols);
        const x = rowItems === 1 ? cx : cx + (c === 0 ? -colGap / 2 : colGap / 2);
        const y = startY + r * rowGap;
        const color = planetColor(it.code);
        const flags = showRetroCombust ? `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}` : '';
        const degText = effectiveShowDegrees && it.deg ? ` <tspan class="ni-deg">${esc(it.deg)}</tspan>` : '';
        const flagText = flags ? `<tspan class="ni-flag">(${flags})</tspan>` : '';
        planetSvg += `<text x="${x}" y="${y}" class="ni-planet" fill="${color}" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${flagText}${degText}</text>`;
      });
      continue;
    }

    // Center diamonds & side triangles: balanced centered stack (2 columns if 4+ in center diamond)
    if (!isSideTri && items.length >= 4) {
      const cols = 2;
      const rows = Math.ceil(items.length / cols);
      const colGap = effectiveShowDegrees ? 68 : 48;
      const rowGap = 19;
      const startY = cy - ((rows - 1) * rowGap) / 2;
      items.forEach((it, idx) => {
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const rowItems = Math.min(cols, items.length - r * cols);
        const x = rowItems === 1 ? cx : cx + (c === 0 ? -colGap / 2 : colGap / 2);
        const y = startY + r * rowGap;
        const color = planetColor(it.code);
        const flags = showRetroCombust ? `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}` : '';
        const degText = effectiveShowDegrees && it.deg ? ` <tspan class="ni-deg">${esc(it.deg)}</tspan>` : '';
        const flagText = flags ? `<tspan class="ni-flag">(${flags})</tspan>` : '';
        planetSvg += `<text x="${x}" y="${y}" class="ni-planet" fill="${color}" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${flagText}${degText}</text>`;
      });
      continue;
    }

    const lineH = items.length >= 4 ? 15 : (isSideTri ? 18 : 20);
    const startY = cy - ((items.length - 1) * lineH) / 2;
    items.forEach((it, idx) => {
      const y = startY + idx * lineH;
      const color = planetColor(it.code);
      const flags = showRetroCombust ? `${it.retro && it.code !== 'Ra' && it.code !== 'Ke' ? 'व' : ''}${it.combust ? 'अ' : ''}` : '';
      const degText = effectiveShowDegrees && it.deg ? ` <tspan class="ni-deg">${esc(it.deg)}</tspan>` : '';
      const flagText = flags ? `<tspan class="ni-flag">(${flags})</tspan>` : '';
      planetSvg += `<text x="${cx}" y="${y}" class="ni-planet" fill="${color}" text-anchor="middle" dominant-baseline="middle">${esc(it.label)}${flagText}${degText}</text>`;
    });
  }

  return `
    <svg viewBox="0 0 460 360" class="ni-chart-svg" role="img" aria-label="North Indian Chart">
      <rect x="3" y="3" width="454" height="354" rx="2" fill="#faf4e3" class="ni-frame"/>
      <rect x="7" y="7" width="446" height="346" fill="none" class="ni-inner-frame"/>
      <line x1="7" y1="7" x2="453" y2="353" class="ni-line"/>
      <line x1="453" y1="7" x2="7" y2="353" class="ni-line"/>
      <polygon points="230,7 453,180 230,353 7,180" fill="none" class="ni-diamond"/>
      ${signSvg}
      ${planetSvg}
    </svg>
  `;
}

function buildD1HouseData(chart) {
  const ascSign = chart.lagna.signNum;
  const houses = [];
  for (let h = 1; h <= 12; h++) {
    houses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
  }
  const shortDeg = (dms) => String(dms || '').slice(0, 5).replace('°', ':');
  houses[0].items.push({
    code: 'Asc', label: state.lang === 'hi' ? 'ल' : 'Asc', deg: shortDeg(chart.lagna.dms), retro: false, combust: false
  });
  for (const code of ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke']) {
    const p = chart.planets[code];
    if (!p) continue;
    const hIdx = ((p.signNum - ascSign + 12) % 12);
    houses[hIdx].items.push({
      code, label: state.lang === 'hi' ? p.shortHi : code, deg: shortDeg(p.dms), retro: p.retrograde, combust: p.combust
    });
  }
  return houses;
}

function buildVargaHouseData(chart, vargaCode) {
  if (vargaCode === 'D1') return buildD1HouseData(chart);
  const v = chart?.vargas?.[vargaCode];
  if (!v || !v.planets || !Number.isFinite(Number(v.lagnaSignNum))) return null;
  const lagnaSign = Number(v.lagnaSignNum);
  const houses = [];
  for (let h = 1; h <= 12; h++) {
    houses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
  }
  houses[0].items.push({ code: 'Asc', label: state.lang === 'hi' ? 'ल' : 'Asc', deg: '', retro: false, combust: false });
  for (const code of ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke']) {
    const vp = v.planets[code];
    const p = chart.planets[code];
    if (!vp) continue;
    const hIdx = ((vp.signNum - lagnaSign + 12) % 12);
    houses[hIdx].items.push({
      code, label: state.lang === 'hi' ? (p?.shortHi || code) : code, deg: '', retro: false, combust: false
    });
  }
  return houses;
}

async function ensureChartAnalysisLoaded(rec, forceRefresh = false) {
  if (!rec || !rec.id || !rec.chart) return false;
  const targetChartId = rec.id;
  const reqToken = ++asyncTokens.chartAnalysis;
  const isCurrent = () => reqToken === asyncTokens.chartAnalysis && state.activeChartId === targetChartId;
  const tasks = [];

  if (forceRefresh || !state.brainData || state.brainChartId !== targetChartId) {
    tasks.push(
      window.astroAPI.evaluateBrain({ chartId: targetChartId })
        .then(res => {
          if (!isCurrent()) return;
          if (res && !res.error) {
            state.brainData = res;
            state.brainChartId = targetChartId;
          }
        })
        .catch(() => {})
    );
  }

  if (forceRefresh || !state.nichod || state.nichodChartId !== targetChartId) {
    if (window.astroAPI.getNichod) {
      tasks.push(
        window.astroAPI.getNichod({ chart: rec.chart, chartId: targetChartId })
          .then(res => {
            if (!isCurrent()) return;
            if (res && !res.error) {
              state.nichod = res.nichod || null;
              state.matchedSutras = Array.isArray(res.matchedSutras) ? res.matchedSutras : [];
              state.nichodChartId = targetChartId;
            }
          })
          .catch(() => {})
      );
    }
  }

  if (forceRefresh || !state.timingRadarData || state.timingRadarChartId !== targetChartId) {
    if (window.astroAPI.getTimingRadar) {
      tasks.push(
        window.astroAPI.getTimingRadar({ chartId: targetChartId, chart: rec.chart, year: state.timingYear || new Date().getFullYear() })
          .then(res => {
            if (!isCurrent()) return;
            if (res && !res.error) {
              state.timingRadarData = res;
              state.timingRadar = res?.radar || null;
              state.timingRadarChartId = targetChartId;
            }
          })
          .catch(() => {})
      );
    }
  }

  if (tasks.length) {
    await Promise.allSettled(tasks);
  }
  if (!isCurrent()) return false;

  if (!state.nichod && state.brainData?.nichod && state.brainChartId === targetChartId) {
    state.nichod = state.brainData.nichod;
    state.nichodChartId = targetChartId;
  }
  if ((!state.matchedSutras || !state.matchedSutras.length) && Array.isArray(state.nichod?.allMatchedSutras) && state.nichodChartId === targetChartId) {
    state.matchedSutras = state.nichod.allMatchedSutras;
  }
  if (state.nichod && state.nichodChartId === targetChartId) {
    state.brainData = { ...(state.brainData || {}), nichod: state.brainData?.nichod || state.nichod };
  }
  return true;
}

async function openClientInStudio(clientId, chartId = null) {
  try {
    let rec = await window.astroAPI.getChart(chartId ? { chartId } : { clientId });
    if (rec && (!rec.chart || !rec.chart.shadbala || !rec.chart.avakahada || !rec.chart.ashtakavarga || !rec.chart.yogas) && rec.latitude != null && rec.longitude != null) {
      await window.astroAPI.recalculateChart({ chartId: rec.id, clientId: rec.client_id });
      rec = await window.astroAPI.getChart({ chartId: rec.id });
    }
    resetChartScopedState(rec?.id || null);
    state.activeChartRecord = rec || null;
    if (rec?.chart) await ensureChartAnalysisLoaded(rec, true);
    setPage('kundli-workspace');
  } catch (err) {
    showError(err);
  }
}

async function renderPage() {
  const page = $('#pageContainer');
  const crumb = $('#pageCrumb');
  const myRenderSeq = state._renderSeq || 0;
  const pageNames = { 
  // more-hub supported
    dashboard: t('dashboard'), 'new-kundli': t('newKundli'), clients: t('clients'),
    'kundli-workspace': t('kundliWorkspace'), dasha: t('dashaGochar'), research: t('yogaResearch'),
    matching: t('matching'), 'panchang-muhurta': t('panchangMuhurta'), panchang: t('panchangMuhurta'),
    'muhurat-finder': 'मुहूर्त फाइंडर', vastu: 'वास्तु शास्त्र', granth: t('granthLibrary'),
    consultations: t('consultations'), 'verified-faladesh': t('verifiedFaladesh'),
    upay: 'उपायों का उपाय (21-दिन)', prashna: 'प्रश्‍न कुण्डली', numerology: 'अंक ज्योतिष (Lo-Shu)',
    lalkitab: 'लाल किताब व वर्षफल', 'whatsapp-card': 'WhatsApp व स्टेटस कार्ड', backup: 'बैकअप व ब्रांडिंग',
    shabdkosh: t('shabdKosh'), 'sutra-manager': t('sutraManager'), casebook: t('casebook'), reports: t('reports'), settings: t('settings')
  };
  crumb.textContent = pageNames[state.page] || t('dashboard');
  const modCtx = {
    lang: state.lang || 'hi',
    rec: state.activeChartRecord || null,
    activeChartRecord: state.activeChartRecord || null,
    chart: state.activeChartRecord?.chart || null,
    api: window.astroAPI,
    onBack: () => setPage('dashboard'),
    onOpenBranding: () => setPage('settings'),
    toast
  };
  function injectToolsSubnavIfNeeded() {
    if (!['upay', 'ai-astrologer', 'vastu', 'numerology', 'prashna'].includes(state.page)) return;
    const bar = document.createElement('div');
    bar.className = 'tsj-tools-subnav';
    bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;padding:8px 10px;margin:0 auto 10px;max-width:1120px;background:#fffaf2;border:1px solid #d49a3a;border-radius:12px;';
    const tabs = [
      { id: 'upay', label: '🪷 21-दिन उपाय (77)' },
      { id: 'ai-astrologer', label: '🤖 AI एस्ट्रोलॉजर' },
      { id: 'vastu', label: '🧭 वास्तु + AI' },
      { id: 'numerology', label: '🔢 अंक ज्योतिष' },
      { id: 'prashna', label: '❓ प्रश्न कुंडली' }
    ];
    bar.innerHTML = tabs.map(t => {
      const act = state.page === t.id;
      return `<button type="button" data-tool-tab="${t.id}" style="flex:1;min-width:120px;min-height:40px;padding:7px 10px;border-radius:9px;border:1px solid ${act ? '#7A1E1E' : '#d49a3a'};background:${act ? '#7A1E1E' : '#ffffff'};color:${act ? '#ffffff' : '#7A1E1E'};font-weight:700;font-size:12.5px;cursor:pointer;">${t.label}</button>`;
    }).join('');
    bar.querySelectorAll('[data-tool-tab]').forEach(b => {
      b.addEventListener('click', () => setPage(b.getAttribute('data-tool-tab')));
    });
    if (page && typeof page.insertBefore === 'function') {
      page.insertBefore(bar, page.firstChild);
    }
  }
  try {
    if (state.page === 'more-hub') renderMoreHubPage(page);
    else if (state.page === 'dashboard') await renderDashboard(page);
    else if (state.page === 'clients') await renderClients(page);
    else if (state.page === 'new-kundli') renderNewKundli(page);
    else if (state.page === 'kundli-workspace') await renderWorkspace(page);
    else if (state.page === 'dasha' || state.page === 'timing-radar') await renderTimingRadarPage(page);
    else if (state.page === 'research') await renderYogaResearch(page);
    else if (state.page === 'matching') await renderKundliMatching(page);
    else if (state.page === 'panchang-muhurta' || state.page === 'panchang') await renderPanchangMuhurtaPage(page);
    else if (state.page === 'muhurat-finder') await renderPanchangMuhurtaPage(page, { activeTab: 'muhurta_finder' });
    else if (state.page === 'ai-astrologer') {
      if (window.TsjAiAstrologerUi?.mountAiAstrologerPage) await window.TsjAiAstrologerUi.mountAiAstrologerPage(page, modCtx);
      else renderComingSoon(page, 'ai-astrologer');
    }
    else if (state.page === 'vastu') await renderVastuPage(page);
    else if (state.page === 'upay') {
      if (window.TsjUpayUi?.mountUpayPage) window.TsjUpayUi.mountUpayPage(page, modCtx);
      else renderComingSoon(page, 'upay');
    }
    else if (state.page === 'prashna') {
      if (window.TsjPrashnaUi?.mountPrashnaPage) window.TsjPrashnaUi.mountPrashnaPage(page, modCtx);
      else renderComingSoon(page, 'prashna');
    }
    else if (state.page === 'numerology') {
      if (window.TsjNumerologyUi?.mountNumerologyPage) window.TsjNumerologyUi.mountNumerologyPage(page, modCtx);
      else renderComingSoon(page, 'numerology');
    }
    else if (state.page === 'lalkitab') {
      if (window.TsjLalKitabUi?.mountLalKitabPage) window.TsjLalKitabUi.mountLalKitabPage(page, modCtx);
      else renderComingSoon(page, 'lalkitab');
    }
    else if (state.page === 'whatsapp-card') {
      if (window.TsjWhatsappCard?.mountWhatsappCardPage) window.TsjWhatsappCard.mountWhatsappCardPage(page, modCtx);
      else renderComingSoon(page, 'whatsapp-card');
    }
    else if (state.page === 'backup') {
      if (window.TsjBackup?.mountBackupPage) await window.TsjBackup.mountBackupPage(page, modCtx);
      else renderComingSoon(page, 'backup');
    }
    else if (state.page === 'verified-faladesh') await renderVerifiedFaladesh3Page(page);
    else if (state.page === 'granth') await renderGranthLibrary(page);
    else if (state.page === 'shabdkosh') await renderShabdKoshPage(page);
    else if (state.page === 'sutra-manager') await renderSutraManagerPage(page);
    else if (state.page === 'casebook') await renderCasebookPage(page);
    else if (state.page === 'consultations') await renderConsultations(page);
    else if (state.page === 'reports') await renderReportStudio(page);
    else if (state.page === 'settings') await renderSettings(page);
    else renderComingSoon(page, state.page);
    injectToolsSubnavIfNeeded();
  } catch (err) {
    page.innerHTML = `<div class="empty-state"><div class="empty-symbol">!</div>${esc(err.message || err)}</div>`;
  }
}

function injectWave2DrikStyles() {
  if (document.getElementById('tsj-wave2-drik-styles')) return;
  const st = document.createElement('style');
  st.id = 'tsj-wave2-drik-styles';
  st.textContent = `
    .tsj-dash-search-bar { display:flex; gap:8px; align-items:center; background:var(--bg-card,#FFFDF9); border:1px solid var(--border-sandal,#E4D7C1); border-radius:14px; padding:8px 12px; margin-bottom:14px; box-shadow:0 2px 8px rgba(140,74,28,0.06); }
    .tsj-dash-search-bar input { flex:1; border:none; background:transparent; outline:none; font-size:14px; color:var(--ink,#2C1810); min-width:0; }
    .tsj-active-chart-mini { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; background:linear-gradient(135deg, rgba(196,139,40,0.12), rgba(140,74,28,0.06)); border:1px solid var(--border-sandal,#E4D7C1); border-left:4px solid var(--accent,#C48B28); border-radius:14px; padding:12px 14px; margin-bottom:16px; }
    .tsj-active-chart-meta { display:flex; flex-direction:column; gap:3px; min-width:0; }
    .tsj-active-chart-pills { display:flex; gap:6px; flex-wrap:wrap; margin-top:4px; }
    .tsj-mini-pill { display:inline-flex; align-items:center; padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; background:rgba(140,74,28,0.12); color:var(--kumkum,#7A1E1E); }
    .tsj-drik-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; margin-bottom:18px; }
    .tsj-drik-card { display:flex; align-items:center; gap:12px; text-align:left; background:var(--bg-card,#FFFDF9); border:1px solid var(--border-sandal,#E4D7C1); border-radius:14px; padding:13px 14px; cursor:pointer; transition:transform 0.14s ease, box-shadow 0.14s ease, border-color 0.14s ease; box-shadow:0 2px 6px rgba(140,74,28,0.05); width:100%; }
    .tsj-drik-card:hover { transform:translateY(-1px); border-color:var(--accent,#C48B28); box-shadow:0 6px 14px rgba(140,74,28,0.11); }
    .tsj-drik-card:active { transform:scale(0.985); }
    .tsj-drik-icon { width:44px; height:44px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:22px; flex-shrink:0; background:linear-gradient(135deg, rgba(196,139,40,0.18), rgba(140,74,28,0.10)); border:1px solid rgba(196,139,40,0.3); }
    .tsj-drik-text { display:flex; flex-direction:column; gap:2px; min-width:0; }
    .tsj-drik-title { font-size:14px; font-weight:800; color:var(--kumkum,#7A1E1E); line-height:1.25; }
    .tsj-drik-sub { font-size:11.5px; color:var(--ink-muted,#6E5D53); line-height:1.3; overflow:hidden; text-overflow:ellipsis; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; }
    .tsj-consult-log-panel, .tsj-branding-panel { margin-top:18px; padding:16px; border-radius:14px; background:var(--bg-card,#FFFDF9); border:1px solid var(--border-sandal,#E4D7C1); }
    .tsj-consult-log-list { display:flex; flex-direction:column; gap:10px; margin-top:12px; }
    .tsj-consult-log-item { padding:10px 12px; border-radius:10px; border:1px solid var(--border-sandal,#E4D7C1); background:var(--surface-2,rgba(196,139,40,0.05)); display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; align-items:flex-start; }
    body.dark-theme .tsj-drik-card, body.dark-theme .tsj-dash-search-bar, body.dark-theme .tsj-consult-log-panel, body.dark-theme .tsj-branding-panel { background:rgba(30,24,20,0.92); border-color:rgba(212,163,92,0.25); }
    body.dark-theme .tsj-drik-title { color:#F5C87A; }
    body.dark-theme .tsj-drik-sub, body.dark-theme .tsj-dash-search-bar input { color:#E8DDD3; }
    body.dark-theme .tsj-mini-pill { background:rgba(245,200,122,0.16); color:#F5C87A; }
    @media (max-width: 520px) { .tsj-drik-card { padding:11px 10px; gap:10px; } .tsj-drik-icon { width:38px; height:38px; font-size:19px; } .tsj-drik-title { font-size:13px; } }
  `;
  document.head.appendChild(st);
}

async function renderDashboard(page) {
  injectWave2DrikStyles();
  const [data, consults] = await Promise.all([
    window.astroAPI.getDashboardSummary(),
    window.astroAPI.listConsultations().catch(() => [])
  ]);
  const ts = window.__tsjSettings || state.settings || {};
  const rawHide = state.hideDakshinaOverride !== undefined ? state.hideDakshinaOverride : ts.hideDakshinaOnDashboard;
  const hideDakshina = toBool(rawHide, false);

  const allConsults = Array.isArray(consults) ? consults : [];
  const totalPaid = allConsults.filter(c => c.payment_status === 'paid').reduce((s, c) => s + (Number(c.fee_amount) || 0), 0);
  const pendingFees = allConsults.filter(c => c.payment_status === 'pending').length;
  const followUps = allConsults.filter(c => c.follow_up_at).sort((a, b) => String(a.follow_up_at).localeCompare(String(b.follow_up_at))).slice(0, 5);

  const rawRem = (ts.backupReminderDays !== undefined && ts.backupReminderDays !== null && ts.backupReminderDays !== '')
    ? ts.backupReminderDays
    : ((ts.backup_reminder_days !== undefined && ts.backup_reminder_days !== null && ts.backup_reminder_days !== '') ? ts.backup_reminder_days : 15);
  const reminderDays = Number.isFinite(Number(rawRem)) ? Number(rawRem) : 15;
  let lastBackupAt = data?.lastBackupAt || null;
  if (!lastBackupAt) {
    try { lastBackupAt = localStorage.getItem('tsj_last_backup_at') || null; } catch (_) {}
  }
  const lastBackupMs = lastBackupAt ? new Date(lastBackupAt).getTime() : NaN;
  const daysElapsed = Number.isFinite(lastBackupMs) ? Math.floor((Date.now() - lastBackupMs) / 86400000) : Infinity;
  const showBackupBanner = reminderDays > 0 && !state.backupBannerDismissed && (!lastBackupAt || !Number.isFinite(daysElapsed) || daysElapsed >= reminderDays);
  const backupBannerHtml = showBackupBanner
    ? `<section class="surface-card tsj-backup-reminder-banner" id="dashBackupReminderBanner" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 16px;margin-bottom:14px;border-left:4px solid var(--accent, #C48B28)">
        <div>
          <strong>🛡 डेटा बैकअप अनुस्मारक</strong>
          <div style="font-size:12px;color:var(--ink-muted);margin-top:2px">${lastBackupAt ? `पिछला बैकअप ${daysElapsed} दिन पहले लिया गया था (सीमा: ${reminderDays} दिन)।` : `अभी तक कोई स्थानीय बैकअप दर्ज नहीं है (अनुस्मारक: ${reminderDays} दिन)।`}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button type="button" class="button small button-primary" id="dashQuickBackupBtn">⇩ अभी बैकअप लें</button>
          <button type="button" class="button small button-quiet" id="dashDismissBackupBtn">बाद में</button>
        </div>
      </section>`
    : '';

  let livePanchangHomeHtml = '';
  try {
    const pmEng = window.TsjPanchangMuhurtaEngine;
    if (pmEng && typeof pmEng.calculateDailyPanchang === 'function') {
      const now = new Date();
      const pad2 = (n) => String(n).padStart(2, '0');
      const todayIso = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
      const pNow = pmEng.calculateDailyPanchang({ dateStr: todayIso, cityName: 'गुना', lat: 24.6465, lon: 77.3113, tzOffset: 5.5 });
      if (pNow && pNow.tithi && pNow.nakshatra) {
        const curMin = now.getHours() * 60 + now.getMinutes();
        const allSlots = []
          .concat((pNow.choghadiya && Array.isArray(pNow.choghadiya.day)) ? pNow.choghadiya.day : [])
          .concat((pNow.choghadiya && Array.isArray(pNow.choghadiya.night)) ? pNow.choghadiya.night : []);
        let activeCho = null;
        for (let i = 0; i < allSlots.length; i++) {
          const sl = allSlots[i];
          const s = Number(sl.startMin), e = Number(sl.endMin);
          if (Number.isFinite(s) && Number.isFinite(e)) {
            if (e >= s && curMin >= s && curMin < e) { activeCho = sl; break; }
            if (e < s && (curMin >= s || curMin < e)) { activeCho = sl; break; }
          }
        }
        let remMinText = '';
        if (activeCho) {
          const e = Number(activeCho.endMin);
          const rem = e >= curMin ? (e - curMin) : (1440 - curMin + e);
          const hrs = Math.floor(rem / 60), mins = rem % 60;
          remMinText = hrs > 0 ? `${hrs} घंटे ${mins} मिनट शेष` : `${mins} मिनट शेष`;
        }
        const choTone = activeCho && (activeCho.quality === 'शुभ' || activeCho.quality === 'उत्तम' || activeCho.isShubh) ? 'background:#EAF7E1;color:#2F6E1E;border:1px solid #66AC47;' : 'background:#FFF1DF;color:#9A3412;border:1px solid #E59849;';
        livePanchangHomeHtml = `
          <section style="margin-bottom:12px;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,#FFFDF7,#FAF2E1);border:1px solid #DFC79F;box-shadow:0 4px 12px rgba(122,30,30,0.06);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <strong style="font-size:13.5px;color:#7A1E1E;">☸ आज का लाइव पंचांग · ${esc(pNow.vara?.nameHi || '')}</strong>
              <button type="button" class="button small" data-go="panchang" style="padding:4px 10px;font-size:11.5px;">पंचांग व 24 मुहूर्त →</button>
            </div>
            <div style="font-size:12.5px;color:#3E2C1E;line-height:1.5;margin-bottom:8px;">
              <strong>तिथि:</strong> ${esc(pNow.tithi.fullNameHi || '—')} · <strong>नक्षत्र:</strong> ${esc(pNow.nakshatra.nameHi || '—')} · <strong>योग:</strong> ${esc(pNow.yoga?.nameHi || '—')}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
              ${activeCho ? `<span style="font-size:11.5px;font-weight:700;padding:4px 9px;border-radius:999px;${choTone}">⏱ अभी: ${esc(activeCho.nameHi || activeCho.name || '')} चौघड़िया (${esc(activeCho.window || '')}${remMinText ? ' · ' + remMinText : ''})</span>` : ''}
              ${pNow.inauspicious?.rahukaal?.window ? `<span style="font-size:11.5px;font-weight:700;padding:4px 9px;border-radius:999px;background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5;">⚠ राहुकाल: ${esc(pNow.inauspicious.rahukaal.window)}</span>` : ''}
            </div>
          </section>`;
      }
    }
  } catch (_) {}

  const activeRec = state.activeChartRecord;
  const activeMiniHtml = activeRec && activeRec.chart
    ? `<section class="tsj-active-chart-mini">
        <div class="tsj-active-chart-meta">
          <strong style="font-size:15px">🪷 सक्रिय कुंडली: ${esc(activeRec.display_name || 'जातक')}</strong>
          <span style="font-size:12px;color:var(--ink-muted)">${niceDate(activeRec.birth_date)} · ${esc(activeRec.birth_time || '')} · ${esc(activeRec.place_name || '—')}</span>
          <div class="tsj-active-chart-pills">
            <span class="tsj-mini-pill">लग्न: ${esc(activeRec.chart.lagna?.signHi || activeRec.chart.lagna?.signEn || '—')}</span>
            <span class="tsj-mini-pill">राशि: ${esc(activeRec.chart.planets?.Mo?.signHi || activeRec.chart.planets?.Mo?.signEn || '—')}</span>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="button small button-primary" data-go="kundli-workspace">▦ स्टूडियो</button>
          <button type="button" class="button small" data-go="verified-faladesh">✦ फलादेश</button>
          <button type="button" class="button small" data-go="upay">🪷 उपाय</button>
          <button type="button" class="button small" data-go="whatsapp-card">📲 कार्ड</button>
        </div>
      </section>`
    : `<section class="tsj-active-chart-mini">
        <div class="tsj-active-chart-meta">
          <strong style="font-size:14px">ॐ श्री टेकरी सरकार ज्योतिष · कार्यकक्ष तैयार है</strong>
          <span style="font-size:12px;color:var(--ink-muted)">नवीन कुंडली बनाएँ या सेव की गई कुंडली चुनें</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button type="button" class="button small button-primary" data-go="new-kundli">✦ नई कुंडली</button>
          <button type="button" class="button small" data-go="clients">📂 कुंडली खोलें</button>
        </div>
      </section>`;

  const drikCards = [
    { page: 'new-kundli', icon: '✦', title: 'नवीन कुण्डली', sub: '10 सेकंड में जन्म कुंडली' },
    { page: 'clients', icon: '📂', title: 'कुण्डली खोलें', sub: 'सेव जातक व स्मार्ट पेस्ट' },
    { page: 'panchang', icon: '☸', title: 'दैनिक पञ्चाङ्ग', sub: 'तिथि, नक्षत्र, राहुकाल, चौघड़िया' },
    { page: 'muhurat-finder', icon: '🗓️', title: '24 शास्त्रीय मुहूर्त', sub: 'विवाह, गृह प्रवेश, व्यापार, संस्कार' },
    { page: 'matching', icon: '♡', title: 'कुण्डली मिलान', sub: 'अष्टकूट गुण व मंगल दोष' },
    { page: 'prashna', icon: '❓', title: 'प्रश्न कुण्डली', sub: 'तत्काल 1–108 प्रश्न फल' },
    { page: 'upay', icon: '🪷', title: 'उपायों का उपाय (21-दिन)', sub: 'सरल वैदिक व 21-दिन ट्रैकर' },
    { page: 'vastu', icon: '🧭', title: 'वास्तु शास्त्र', sub: '16 दिशा व कम्पास ऑडिट' },
    { page: 'lalkitab', icon: '📕', title: 'लाल किताब व वर्षफल', sub: 'ग्रह दोष व वार्षिक टोटके' },
    { page: 'numerology', icon: '🔢', title: 'अंक ज्योतिष व दशा', sub: 'MD/AD/PD, वैदिक, लो-शू व नाम' },
    { page: 'whatsapp-card', icon: '📲', title: 'WhatsApp व स्टेटस कार्ड', sub: '1-टैप फलादेश व 9:16 पंचांग' },
    { page: 'backup', icon: '💾', title: 'बैकअप व ब्रांडिंग', sub: 'JSON बैकअप व मेरी ब्रांडिंग' }
  ];

  const drikGridHtml = `<section class="tsj-drik-grid" aria-label="मुख्य ज्योतिष सेवाएं">${drikCards.map(c => `
    <button type="button" class="tsj-drik-card" data-go="${esc(c.page)}">
      <span class="tsj-drik-icon">${c.icon}</span>
      <span class="tsj-drik-text">
        <span class="tsj-drik-title">${esc(c.title)}</span>
        <span class="tsj-drik-sub">${esc(c.sub)}</span>
      </span>
    </button>`).join('')}</section>`;

  const recent = data.recent.length
    ? `<div class="recent-list">${data.recent.map(c => `
        <div class="recent-row">
          <div class="person-avatar">${esc(initials(c.display_name))}</div>
          <div class="recent-meta">
            <strong>${esc(c.display_name)}</strong>
            <span>${c.birth_date ? niceDate(c.birth_date) : t('noBirth')} · ${esc(c.place_name || '—')}</span>
          </div>
          ${c.latest_chart_id
            ? `<button class="button small button-primary" data-open-chart="${esc(c.latest_chart_id)}" data-open-client="${esc(c.id)}">📞 लाइव परामर्श</button>`
            : `<span class="row-status">${c.chart_count || 0} ${t('charts')}</span>`}
        </div>`).join('')}</div>`
    : `<div class="empty-state"><div class="empty-symbol">♙</div>${t('noClients')}<div style="margin-top:13px"><button class="button button-primary small" data-go="new-kundli">${t('newKundliAction')}</button></div></div>`;

  const followUpHtml = followUps.length
    ? `<div class="recent-list">${followUps.map(f => `
        <div class="recent-row">
          <div class="person-avatar">${esc(initials(f.display_name || 'जा'))}</div>
          <div class="recent-meta">
            <strong>${esc(f.display_name || 'जातक')} · ${esc(f.follow_up_at)}</strong>
            <span>${esc(f.topic || 'सामान्य परामर्श')} ${f.fee_amount ? (hideDakshina ? '· ₹•••' : `· ₹${esc(f.fee_amount)} (${f.payment_status === 'paid' ? 'प्राप्त' : 'बकाया'})`) : ''}</span>
          </div>
          <button class="button small" data-copy-followup-wa="${esc(f.display_name || '')}" data-followup-topic="${esc(f.topic || 'परामर्श')}">📲 WhatsApp रिमाइंडर</button>
        </div>`).join('')}</div>`
    : `<div class="empty-state" style="padding:20px">अभी कोई आगामी फॉलो-अप दर्ज नहीं है। लाइव परामर्श के बाद अगली तारीख सेव करें।</div>`;

  page.innerHTML = `${pageHeading('श्री जी ज्योतिष केंद्र · टेकरी सरकार', '100% ऑफ़लाइन वैदिक ज्योतिष, पंचांग, प्रश्न, उपाय एवं परामर्श कार्यकक्ष')}
    <form class="tsj-dash-search-bar" id="dashQuickSearchForm">
      <span>⌕</span>
      <input id="dashQuickSearchInput" type="search" placeholder="जातक का नाम, शहर या विषय खोजें…" value="${esc(state.search || '')}">
      <button type="submit" class="button small button-primary">खोजें</button>
    </form>
    ${livePanchangHomeHtml}
      ${activeMiniHtml}
    ${backupBannerHtml}
    ${drikGridHtml}
    <section class="stats-grid">
      <div class="stat-card"><div class="stat-top"><span>कुल जातक</span><span class="stat-icon">♙</span></div><div class="stat-value">${data.clients}</div><div class="stat-foot">सेव किए गए जातक</div></div>
      <div class="stat-card"><div class="stat-top"><span>कुल दक्षिणा प्राप्त</span><span style="display:inline-flex;align-items:center;gap:4px"><button type="button" id="toggleDakshinaPrivacyBtn" class="icon-button" title="दक्षिणा छुपाएँ / दिखाएँ" aria-pressed="${hideDakshina}">${hideDakshina ? '🙈' : '👁'}</button><span class="stat-icon">₹</span></span></div><div class="stat-value">${hideDakshina ? '₹ •••••' : `₹${totalPaid.toLocaleString('en-IN')}`}</div><div class="stat-foot">${hideDakshina ? 'निजता मोड सक्रिय' : (pendingFees ? `${pendingFees} पेमेंट बकाया` : 'कोई बकाया नहीं')}</div></div>
      <div class="stat-card"><div class="stat-top"><span>परामर्श सत्र</span><span class="stat-icon">◫</span></div><div class="stat-value">${data.consultations}</div><div class="stat-foot">${followUps.length} फॉलो-अप सूची में</div></div>
      <div class="stat-card"><div class="stat-top"><span>सेव कुंडलियाँ</span><span class="stat-icon">▦</span></div><div class="stat-value">${data.charts}</div><div class="stat-foot">100% ऑफ़लाइन डेटाबेस</div></div>
    </section>
    <section class="dashboard-grid">
      <div class="surface-card"><div class="surface-head"><div><h2>हाल के जातक (1-क्लिक लाइव कॉल)</h2><p>क्लिक करते ही कुंडली + सरल फलादेश खुलेगा</p></div><button class="text-link" data-go="clients">${t('viewAll')} →</button></div>${recent}</div>
      <div class="surface-card"><div class="surface-head"><div><h2>आगामी फॉलो-अप व WhatsApp रिमाइंडर</h2><p>पुराने जातकों से दोबारा जुड़कर परामर्श बढ़ाएँ</p></div><button class="text-link" data-go="consultations">सभी देखें →</button></div>${followUpHtml}</div>
    </section>`;

  $('#dashQuickSearchForm', page)?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    state.search = ($('#dashQuickSearchInput', page)?.value || '').trim();
    setPage('clients');
  });

  $('#toggleDakshinaPrivacyBtn', page)?.addEventListener('click', async () => {
    const next = !hideDakshina;
    state.hideDakshinaOverride = next;
    syncTsjSettingsCache({ hideDakshinaOnDashboard: next });
    try {
      if (window.astroAPI?.saveSettings) {
        const saved = await window.astroAPI.saveSettings({ hideDakshinaOnDashboard: next ? 'true' : 'false' });
        syncTsjSettingsCache(Object.assign({}, saved || {}, { hideDakshinaOnDashboard: next }));
      }
    } catch (_) {}
    await renderDashboard(page);
  });

  $('#dashQuickBackupBtn', page)?.addEventListener('click', async () => {
    try {
      const r = await window.astroAPI.exportBackup();
      if (r && !r.canceled) {
        try { localStorage.setItem('tsj_last_backup_at', new Date().toISOString()); } catch (_) {}
        toast(t('backupDone'));
        await renderDashboard(page);
      }
    } catch (err) { showError(err); }
  });

  $('#dashDismissBackupBtn', page)?.addEventListener('click', () => {
    state.backupBannerDismissed = true;
    $('#dashBackupReminderBanner', page)?.remove();
  });

  page.querySelectorAll('[data-copy-followup-wa]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-copy-followup-wa') || 'जातक';
      const topic = btn.getAttribute('data-followup-topic') || 'परामर्श';
      const brand = loadBrandingV1();
      const phone = brand.phone || state.brandPhone || '7415176883';
      const msg = `🙏 नमस्कार ${name} जी,

${brand.centerName || 'श्री जी ज्योतिष केंद्र'} (${brand.city || 'गुना, म.प्र.'}) से ${brand.astrologerName || 'पं. अंकित शर्मा'}। आपके *${topic}* के उपाय व गोचर की प्रगति जानने के लिए यह फॉलो-अप संदेश है।

यदि कोई नया प्रश्न या अनुभव साझा करना हो तो कृपया संदेश या कॉल करें: ${phone}`;
      navigator.clipboard?.writeText(msg).then(() => toast('WhatsApp फॉलो-अप संदेश कॉपी हो गया।')).catch(() => toast('क्लिपबोर्ड अनुमति नहीं मिली।', true));
    });
  });
}

async function renderClients(page) {
  const rows = await window.astroAPI.listClients({ search: state.search });
  state.clients = rows;
  const body = rows.length ? rows.map(c => `
    <tr>
      <td><div class="table-person"><div class="person-avatar">${esc(initials(c.display_name))}</div><div><strong>${esc(c.display_name)}</strong><small>${esc(c.email || c.phone || '—')}</small></div></div></td>
      <td>${c.birth_date ? `${niceDate(c.birth_date)}<small style="display:block;color:var(--muted);margin-top:3px">${esc(c.birth_time || '')}</small>` : `<span class="muted-cell">${t('noBirth')}</span>`}</td>
      <td>${esc(c.place_name || '—')}</td>
      <td>${c.tags?.length ? c.tags.map(tag => `<span class="tag">${esc(tag)}</span>`).join('') : '—'}</td>
      <td>${c.chart_count || 0}</td>
      <td class="muted-cell">${niceUpdated(c.updated_at)}</td>
      <td>
        <div class="action-cell">
          ${c.birth_date ? `<button class="button small" data-open-chart="${esc(c.latest_chart_id || '')}" data-open-client="${esc(c.id)}">▦ ${t('open')}</button>` : ''}
          <button class="small-icon" data-edit-client="${esc(c.id)}" title="${t('edit')}">✎</button>
          <button class="small-icon" data-archive-client="${esc(c.id)}" title="${t('archive')}">▣</button>
        </div>
      </td>
    </tr>`).join('') : `<tr><td colspan="7"><div class="empty-state"><div class="empty-symbol">♙</div>${t('noClients')}</div></td></tr>`;

  page.innerHTML = `${pageHeading(t('clientsTitle'), t('clientsSub'), `<button class="button button-primary" data-go="new-kundli">＋ ${t('newKundliAction')}</button>`)}
    <div class="toolbar"><div class="search-box"><span class="search-symbol">⌕</span><input id="clientSearch" type="search" value="${esc(state.search)}" placeholder="${t('searchClients')}"></div><span class="muted-cell" style="font-size:10px">${rows.length} ${t('clients')}</span></div>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>${t('clientName')}</th><th>${t('birthDetails')}</th><th>${t('place')}</th><th>${t('tags')}</th><th>${t('charts')}</th><th>${t('updated')}</th><th>${t('actions')}</th></tr></thead><tbody>${body}</tbody></table></div>`;
  $('#clientSearch')?.addEventListener('input', e => {
    state.search = e.target.value;
    clearTimeout(window.__clientSearchTimer);
    window.__clientSearchTimer = setTimeout(() => renderClients($('#pageContainer')), 180);
  });

  if (window.TsjClientEditModal) {
    if (!state.charts?.length) state.charts = (await window.astroAPI.listCharts()) || [];
    const chartMap = new Map((state.charts || []).map(c => [String(c.id), c]));
    page.querySelectorAll('[data-open-chart], [data-chart-id]').forEach(el => {
      const cid = el.getAttribute('data-open-chart') || el.getAttribute('data-chart-id');
      const hostRow = el.closest('tr, .client-card, .recent-row, .list-row') || el.parentElement;
      if (!cid || !hostRow || hostRow.querySelector('.tsj-client-modal-actions')) return;
      const rec = chartMap.get(String(cid));
      if (!rec) return;
      const bar = document.createElement('span');
      bar.className = 'tsj-client-modal-actions';
      bar.style.cssText = 'display:inline-flex;gap:4px;margin-left:6px;flex-wrap:wrap;vertical-align:middle';
      bar.innerHTML = `
        <button type="button" class="button small button-quiet" data-cem-act="edit" title="जन्म विवरण संपादित करें">✎ एडिट</button>
        <button type="button" class="button small button-quiet" data-cem-act="consult" title="परामर्श व दक्षिणा">💰 परामर्श</button>
        <button type="button" class="button small button-quiet" data-cem-act="xml" title="Parashara XML एक्सपोर्ट">⬇ XML</button>
        <button type="button" class="button small button-quiet" data-cem-act="delete" title="सुरक्षित डिलीट">🗑</button>
      `;
      bar.addEventListener('click', async (ev) => {
        const b = ev.target.closest('[data-cem-act]');
        if (!b) return;
        ev.stopPropagation();
        const act = b.getAttribute('data-cem-act');
        let fullRec = rec;
        try { const fetched = await window.astroAPI.getChart({ chartId: rec.id }); if (fetched) fullRec = fetched; } catch (_) {}
        if (act === 'edit') {
          window.TsjClientEditModal.openEditClientModal(fullRec, { api: window.astroAPI, onSaved: () => renderClients(page) });
        } else if (act === 'consult') {
          window.TsjClientEditModal.openConsultationQuickModal(fullRec, { api: window.astroAPI, onSaved: () => { toast('परामर्श रिकॉर्ड सेव हुआ।'); } });
        } else if (act === 'xml') {
          window.TsjClientEditModal.exportClientParasharaXml(fullRec);
        } else if (act === 'delete') {
          window.TsjClientEditModal.openDeleteConfirmModal(fullRec, { api: window.astroAPI, onDeleted: () => renderClients(page) });
        }
      });
      (el.parentElement || hostRow).appendChild(bar);
    });
  }

  injectWave2DrikStyles();
  const consultPanel = document.createElement('section');
  consultPanel.className = 'tsj-consult-log-panel';
  consultPanel.id = 'tsjConsultLogPanel';
  const renderConsultLogsSection = () => {
    const logs = loadConsultLogsV1();
    const todayStr = new Date().toISOString().slice(0, 10);
    const itemsHtml = logs.length
      ? logs.map(item => `
          <div class="tsj-consult-log-item">
            <div style="flex:1;min-width:200px">
              <strong>${esc(item.clientName || 'जातक')} · ${esc(item.date || '')}</strong>
              <div style="font-size:12px;color:var(--ink-muted);margin-top:2px">विषय: ${esc(item.topic || 'सामान्य परामर्श')}${item.followUpDate ? ` · फॉलो-अप: <b>${esc(item.followUpDate)}</b>` : ''}${item.fee ? ` · ₹${esc(item.fee)}` : ''}</div>
              ${item.remedies ? `<div style="font-size:12px;margin-top:4px">🪷 उपाय: ${esc(item.remedies)}</div>` : ''}
              ${item.notes ? `<div style="font-size:12px;color:var(--ink-muted);margin-top:2px">📝 ${esc(item.notes)}</div>` : ''}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="button small" data-clog-wa="${esc(item.id)}">📲 रिमाइंडर</button>
              <button type="button" class="button small button-quiet" data-clog-del="${esc(item.id)}">🗑</button>
            </div>
          </div>`).join('')
      : `<div class="empty-state" style="padding:14px">अभी कोई परामर्श लॉग दर्ज नहीं है। ऊपर से नया परामर्श व फॉलो-अप जोड़ें।</div>`;

    consultPanel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <div>
          <h3 style="margin:0;font-size:16px">📝 परामर्श लॉग एवं फॉलो-अप नोट्स (Consultation Log)</h3>
          <span style="font-size:12px;color:var(--ink-muted)">जातक के प्रश्न, दिए गए उपाय और अगली फॉलो-अप तिथि सुरक्षित रखें</span>
        </div>
        <span class="tsj-mini-pill">${logs.length} लॉग</span>
      </div>
      <form id="tsjConsultLogForm" class="form-grid two-col" style="gap:10px">
        <label class="field"><span>जातक का नाम *</span><input name="clientName" id="clogClientName" required placeholder="जातक चुनें या लिखें"></label>
        <label class="field"><span>परामर्श तिथि</span><input name="date" type="date" value="${todayStr}"></label>
        <label class="field"><span>मुख्य विषय / प्रश्न</span><input name="topic" placeholder="करियर, विवाह, व्यापार, स्वास्थ्य…"></label>
        <label class="field"><span>अगली फॉलो-अप तिथि</span><input name="followUpDate" type="date"></label>
        <label class="field"><span>दिए गए उपाय (संक्षेप)</span><input name="remedies" placeholder="जैसे: 21-दिन हनुमान चालीसा, दान…"></label>
        <label class="field"><span>दक्षिणा (₹)</span><input name="fee" type="number" min="0" placeholder="501"></label>
        <label class="field full-span"><span>फॉलो-अप नोट्स</span><textarea name="notes" rows="2" placeholder="परामर्श के मुख्य निष्कर्ष व अनुभव…"></textarea></label>
        <div class="full-span" style="display:flex;justify-content:flex-end">
          <button type="submit" class="button small button-primary">＋ परामर्श लॉग सेव करें</button>
        </div>
      </form>
      <div class="tsj-consult-log-list">${itemsHtml}</div>
    `;

    consultPanel.querySelector('#tsjConsultLogForm')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.currentTarget);
      const entry = {
        id: 'clog_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        clientName: String(fd.get('clientName') || '').trim(),
        date: String(fd.get('date') || todayStr),
        topic: String(fd.get('topic') || '').trim(),
        followUpDate: String(fd.get('followUpDate') || '').trim(),
        remedies: String(fd.get('remedies') || '').trim(),
        fee: String(fd.get('fee') || '').trim(),
        notes: String(fd.get('notes') || '').trim(),
        createdAt: new Date().toISOString()
      };
      if (!entry.clientName) { toast('कृपया जातक का नाम दर्ज करें।', true); return; }
      const next = [entry, ...loadConsultLogsV1()];
      saveConsultLogsV1(next);
      try {
        if (window.astroAPI?.saveConsultation) {
          await window.astroAPI.saveConsultation({
            display_name: entry.clientName,
            topic: entry.topic || 'परामर्श',
            follow_up_at: entry.followUpDate || null,
            fee_amount: entry.fee ? Number(entry.fee) : 0,
            payment_status: entry.fee ? 'paid' : 'pending',
            notes: [entry.remedies, entry.notes].filter(Boolean).join(' | ')
          });
        }
      } catch (_) {}
      toast('परामर्श लॉग सेव हो गया।');
      renderConsultLogsSection();
    });

    consultPanel.querySelectorAll('[data-clog-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-clog-del');
        const next = loadConsultLogsV1().filter(x => x.id !== id);
        saveConsultLogsV1(next);
        toast('परामर्श लॉग हटाया गया।');
        renderConsultLogsSection();
      });
    });

    consultPanel.querySelectorAll('[data-clog-wa]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-clog-wa');
        const item = loadConsultLogsV1().find(x => x.id === id);
        if (!item) return;
        const brand = loadBrandingV1();
        const msg = `🙏 नमस्कार ${item.clientName} जी,

${brand.centerName || 'श्री जी ज्योतिष केंद्र'} (${brand.city || 'गुना, म.प्र.'}) से ${brand.astrologerName || 'पं. अंकित शर्मा'}।
विषय: *${item.topic || 'परामर्श'}*${item.remedies ? `
सुझाए गए उपाय: ${item.remedies}` : ''}${item.followUpDate ? `
अगला फॉलो-अप: ${item.followUpDate}` : ''}

संपर्क: ${brand.phone || '7415176883'}`;
        navigator.clipboard?.writeText(msg).then(() => toast('WhatsApp फॉलो-अप संदेश कॉपी हो गया।')).catch(() => toast('क्लिपबोर्ड अनुमति नहीं मिली।', true));
      });
    });
  };
  renderConsultLogsSection();
  page.appendChild(consultPanel);
}

async function renderVastuPage(page) {
  if (window.TsjVastuUi?.mountVastuPage) {
    await window.TsjVastuUi.mountVastuPage(page, {
      chart: state.activeChartRecord?.chart || null,
      rec: state.activeChartRecord || null,
      api: window.astroAPI,
      onBack: () => setPage('dashboard')
    });
    return;
  }
  page.innerHTML = `${pageHeading('वास्तु शास्त्र एवं दिशा विश्लेषण', 'आवासीय, व्यावसायिक व भूमि वास्तु जांच')}
    <div class="surface-card" style="padding:24px;text-align:center">
      <div style="font-size:36px;margin-bottom:8px">🧭</div>
      <h3 style="margin:6px 0">वास्तु शास्त्र मॉड्यूल लोड हो रहा है…</h3>
      <p style="color:var(--ink-muted)">कृपया कुछ सेकंड प्रतीक्षा करें या डैशबोर्ड पर वापस जाएँ।</p>
      <button type="button" class="button button-primary" data-go="dashboard">← डैशबोर्ड</button>
    </div>`;
}

function parseBirthDetailsText(rawText) {
  const out = { name: '', birthDate: '', birthTime: '', cityQuery: '', gender: '' };
  let txt = String(rawText || '').trim();
  if (!txt) return out;

  // Detect gender hints
  if (/\b(female|woman|girl)\b|स्त्री|महिला|लड़की/i.test(txt)) {
    out.gender = 'female';
    txt = txt.replace(/\b(female|woman|girl)\b|स्त्री|महिला|लड़की/gi, ' ');
  } else if (/\b(male|man|boy)\b|पुरुष|लड़का/i.test(txt)) {
    out.gender = 'male';
    txt = txt.replace(/\b(male|man|boy)\b|पुरुष|लड़का/gi, ' ');
  }

  // Extract explicit labeled Name / Place before token splitting if present
  const labeledNameMatch = txt.match(/(?:^|[\n\r])\s*(?:name|नाम)\s*[:=-]\s*([^\n\r]+)/i);
  const labeledPlaceMatch = txt.match(/(?:^|[\n\r])\s*(?:pob|place(?:\s+of\s+birth)?|birth\s*place|city|जन्म\s*स्थान|स्थान|शहर)\s*[:=-]\s*([^\n\r]+)/i);

  // Extract date: YYYY-MM-DD, DD-MMM-YYYY / DD Month YYYY, or DD/MM/YYYY / DD-MM-YYYY / DD.MM.YYYY
  const MONTHS_MAP = {
    jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
    may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8,
    sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12
  };
  const isoMatch = txt.match(/\b(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})\b/);
  const mmmMatch = !isoMatch && txt.match(/\b(\d{1,2})[-\s./]+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)[-\s.,/]+(\d{2,4})\b/i);
  if (isoMatch) {
    const mmNum = parseInt(isoMatch[2], 10);
    const ddNum = parseInt(isoMatch[3], 10);
    if (mmNum >= 1 && mmNum <= 12 && ddNum >= 1 && ddNum <= 31) {
      out.birthDate = `${isoMatch[1]}-${String(mmNum).padStart(2, '0')}-${String(ddNum).padStart(2, '0')}`;
    }
    txt = txt.replace(isoMatch[0], ' ');
  } else if (mmmMatch) {
    const ddNum = parseInt(mmmMatch[1], 10);
    const mmNum = MONTHS_MAP[mmmMatch[2].toLowerCase()] || 0;
    let yr = mmmMatch[3];
    if (yr.length === 2) yr = Number(yr) > 30 ? `19${yr}` : `20${yr}`;
    if (mmNum >= 1 && mmNum <= 12 && ddNum >= 1 && ddNum <= 31) {
      out.birthDate = `${yr}-${String(mmNum).padStart(2, '0')}-${String(ddNum).padStart(2, '0')}`;
    }
    txt = txt.replace(mmmMatch[0], ' ');
  } else {
    const dmyMatch = txt.match(/\b(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})\b/);
    if (dmyMatch) {
      let yr = dmyMatch[3];
      if (yr.length === 2) yr = Number(yr) > 30 ? `19${yr}` : `20${yr}`;
      let ddNum = parseInt(dmyMatch[1], 10);
      let mmNum = parseInt(dmyMatch[2], 10);
      if (mmNum > 12 && ddNum >= 1 && ddNum <= 12) {
        const tmp = ddNum; ddNum = mmNum; mmNum = tmp;
      }
      if (mmNum >= 1 && mmNum <= 12 && ddNum >= 1 && ddNum <= 31) {
        out.birthDate = `${yr}-${String(mmNum).padStart(2, '0')}-${String(ddNum).padStart(2, '0')}`;
      }
      txt = txt.replace(dmyMatch[0], ' ');
    }
  }

  // Extract time: HH:MM(:SS)? (AM/PM/a.m./p.m.)?
  const timeMatch = txt.match(/\b(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?(?:\s*(a\.m\.|p\.m\.|am|pm)(?!\w))?/i);
  if (timeMatch) {
    let hh = parseInt(timeMatch[1], 10);
    const mmNum = parseInt(timeMatch[2], 10);
    const ssNum = parseInt(timeMatch[3] || '0', 10);
    const ampm = (timeMatch[4] || '').toLowerCase().replace(/\./g, '');
    if (ampm === 'pm' && hh < 12) hh += 12;
    if (ampm === 'am' && hh === 12) hh = 0;
    if (hh >= 0 && hh <= 23 && mmNum >= 0 && mmNum <= 59 && ssNum >= 0 && ssNum <= 59) {
      out.birthTime = `${String(hh).padStart(2, '0')}:${String(mmNum).padStart(2, '0')}:${String(ssNum).padStart(2, '0')}`;
    }
    txt = txt.replace(timeMatch[0], ' ');
  }

  if (labeledNameMatch) {
    out.name = labeledNameMatch[1].replace(/[,;|]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  if (labeledPlaceMatch) {
    out.cityQuery = labeledPlaceMatch[1].replace(/[,;|]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  if (labeledNameMatch || labeledPlaceMatch) {
    if (!out.name) {
      const cleaned = txt
        .replace(/[,;|\n\r]+/g, ' ')
        .replace(/\b(name|dob|tob|pob|date|time|place|birth|city)\s*[:=-]?/gi, ' ')
        .replace(/(?:^|\s)(?:नाम|जन्म\s*दिनांक|जन्मतिथि|जन्म\s*समय|जन्म\s*स्थान|जन्म|दिनांक|तारीख|समय|स्थान|शहर)\s*[:=-]?/g, ' ')
        .trim();
      out.name = cleaned;
    }
    return out;
  }

  // Clean separators and extract remaining tokens for Name + City (unlabeled format)
  const tokens = txt
    .replace(/[,;|\n\r]+/g, ' ')
    .replace(/\b(name|dob|tob|pob|date|time|place|birth|city)\s*[:=-]?/gi, ' ')
    .replace(/(?:^|\s)(?:नाम|जन्म\s*दिनांक|जन्मतिथि|जन्म\s*समय|जन्म\s*स्थान|जन्म|दिनांक|तारीख|समय|स्थान|शहर)\s*[:=-]?/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (tokens.length >= 2) {
    out.cityQuery = tokens[tokens.length - 1];
    out.name = tokens.slice(0, tokens.length - 1).join(' ');
  } else if (tokens.length === 1) {
    out.name = tokens[0];
  }
  return out;
}

function formatTzOffsetLabel(tzName) {
  if (!tzName || tzName === 'Asia/Kolkata' || tzName === 'Asia/Calcutta') return '+05:30';
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tzName, timeZoneName: 'shortOffset' }).formatToParts(new Date());
    const tzPart = parts.find(p => p.type === 'timeZoneName')?.value || '';
    return tzPart.replace('GMT', '') || tzName;
  } catch (_) {
    return tzName;
  }
}

async function renderNewKundli(page) {
  const ts = window.__tsjSettings || state.settings || {};
  const defCity = ts.defaultCityName || ts.client_default_place || 'गुना, मध्य प्रदेश';
  const defLat = (ts.defaultCityLat !== undefined && ts.defaultCityLat !== null && ts.defaultCityLat !== '') ? Number(ts.defaultCityLat) : 24.6467;
  const defLon = (ts.defaultCityLon !== undefined && ts.defaultCityLon !== null && ts.defaultCityLon !== '') ? Number(ts.defaultCityLon) : 77.3114;
  const defTz = ts.defaultTimezone || ts.default_timezone || 'Asia/Kolkata';
  const activeTab = state.newKundliTab === 'open' ? 'open' : 'new';
  const curAyan = state.settings?.default_ayanamsa || 'true_citra';
  const curHouse = state.settings?.house_system || 'whole_sign';
  const curNode = state.settings?.node_mode || 'true';

  page.innerHTML = `
    <div class="tsj-nk-wrap">
      <div class="tsj-nk-tabs" role="tablist">
        <button type="button" class="tsj-nk-tab ${activeTab === 'open' ? 'active' : ''}" data-nk-tab="open" role="tab" aria-selected="${activeTab === 'open'}">📂 कुंडली खोलें</button>
        <button type="button" class="tsj-nk-tab ${activeTab === 'new' ? 'active' : ''}" data-nk-tab="new" role="tab" aria-selected="${activeTab === 'new'}">✦ नवीन कुण्डली</button>
      </div>

      ${activeTab === 'open' ? `
        <div class="tsj-nk-card">
          <div class="tsj-nk-field">
            <label for="nkSavedSearch">सेव की गई कुंडली खोजें</label>
            <input id="nkSavedSearch" class="tsj-nk-input" type="search" placeholder="नाम, शहर या जन्म तिथि से खोजें…" autocomplete="off">
          </div>
          <div id="nkSavedListHost" class="tsj-nk-saved-list">
            <div class="empty-state" style="padding:20px">कुंडली सूची लोड हो रही है…</div>
          </div>
        </div>
      ` : `
        <form id="newKundliForm" class="tsj-nk-card">
          <div class="tsj-nk-field">
            <label for="nkNameInput">अपना नाम दर्ज करें *</label>
            <input id="nkNameInput" name="displayName" class="tsj-nk-input" maxlength="120" required placeholder="अपना नाम दर्ज करें">
          </div>

          <div class="tsj-nk-row-2col">
            <div class="tsj-nk-field">
              <label for="nkDateInput">जन्म तिथि *</label>
              <input id="nkDateInput" name="birthDate" type="date" class="tsj-nk-input" required>
            </div>
            <div class="tsj-nk-field">
              <label for="nkTimeInput">जन्म समय *</label>
              <input id="nkTimeInput" name="birthTime" type="time" step="1" class="tsj-nk-input" required>
            </div>
          </div>

          <div class="tsj-nk-field">
            <span class="tsj-nk-label">जन्म स्थान (शहर चुनें) *</span>
            <button type="button" id="nkPlaceBarBtn" class="tsj-nk-place-bar">
              <div class="tsj-nk-place-main">
                <span class="tsj-nk-place-city" id="nkPlaceCityLabel">📍 ${esc(defCity)}</span>
                <span class="tsj-nk-place-coords" id="nkPlaceCoordsLabel">(${Number(defLat).toFixed(4)}°N, ${Number(defLon).toFixed(4)}°E · ${esc(formatTzOffsetLabel(defTz))})</span>
              </div>
              <span style="font-size:13px;font-weight:700;color:#B45309;flex-shrink:0">बदलें ▾</span>
            </button>
            <input type="hidden" name="placeName" id="placeInput" value="${esc(defCity)}">
            <input type="hidden" name="latitude" id="latInput" value="${esc(defLat)}">
            <input type="hidden" name="longitude" id="lonInput" value="${esc(defLon)}">
            <input type="hidden" name="timezone" id="tzInput" value="${esc(defTz)}">
            <input type="hidden" name="countryCode" id="ccInput" value="IN">
          </div>

          <div class="tsj-nk-field">
            <span class="tsj-nk-label">लिंग</span>
            <input type="hidden" name="gender" id="nkGenderInput" value="male">
            <div class="tsj-nk-gender-seg">
              <button type="button" class="tsj-nk-gender-btn active" data-nk-gender="male">♂ पुरुष</button>
              <button type="button" class="tsj-nk-gender-btn" data-nk-gender="female">♀ स्त्री</button>
            </div>
          </div>

          <div class="tsj-nk-options-row">
            <label class="tsj-nk-save-check">
              <input type="checkbox" name="saveToDb" id="nkSaveCheck" checked>
              <span>☑ सुरक्षित</span>
            </label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="tsj-nk-toggle-btn" id="nkToggleSettingsBtn" aria-expanded="false">अतिरिक्त (फ़ोन/नोट्स) +</button>
              <button type="button" class="tsj-nk-toggle-btn" id="nkTogglePasteBtn" aria-expanded="false">जन्म विवरण पेस्ट करें +</button>
            </div>
          </div>

          <div id="nkSettingsBox" class="tsj-nk-collapse-box" hidden>
            <input type="hidden" name="ayanamsa" value="${esc(curAyan)}">
            <input type="hidden" name="houseSystem" value="${esc(curHouse)}">
            <input type="hidden" name="nodeMode" value="${esc(curNode)}">
            <div class="tsj-nk-field">
              <label for="nkPhoneInput">मोबाइल नंबर (वैकल्पिक)</label>
              <input id="nkPhoneInput" name="phone" class="tsj-nk-input" maxlength="24" placeholder="+91">
            </div>
            <div class="tsj-nk-field">
              <label for="nkTagsInput">टैग</label>
              <input id="nkTagsInput" name="tags" class="tsj-nk-input" placeholder="विवाह, करियर, व्यापार">
            </div>
            <div class="tsj-nk-field">
              <label for="nkNotesInput">नोट्स</label>
              <textarea id="nkNotesInput" name="notes" class="tsj-nk-input" rows="2" maxlength="12000" placeholder="जातक से जुड़े विशेष बिंदु…"></textarea>
            </div>
          </div>

          <div id="nkPasteBox" class="tsj-nk-collapse-box" hidden>
            <div class="tsj-nk-field">
              <label for="nkSmartPasteInput">आप अपना जन्म विवरण लिखें या पेस्ट करें</label>
              <textarea id="nkSmartPasteInput" class="tsj-nk-input" rows="2" placeholder="उदाहरण: अंकित शर्मा 15/05/1995 08:30 AM Guna"></textarea>
            </div>
            <button type="button" id="nkSmartFillBtn" class="button button-primary" style="align-self:flex-start">✦ विवरण भरें</button>
          </div>

          <button type="submit" class="tsj-nk-cta-btn">🔮 कुंडली बनाएँ व देखें</button>
        </form>
      `}
    </div>

    <dialog id="nkCityDialog" class="modal-dialog">
      <div class="modal-card" style="max-width:520px">
        <div class="modal-head">
          <div><span class="eyebrow">ALL-INDIA 500+ CITIES · OFFLINE</span><h2 style="margin:2px 0">जन्म स्थान चुनें</h2></div>
          <button type="button" class="icon-button close-dialog" id="nkCloseCityDlg">×</button>
        </div>
        <div class="tsj-nk-field" style="margin-top:8px">
          <input id="nkCitySearchInput" class="tsj-nk-input" type="search" placeholder="शहर लिखें (जैसे: Guna, Bhopal, Indore, Delhi, Ujjain…)" autocomplete="off">
        </div>
        <div id="nkCityResults" class="tsj-city-results"></div>
        <details style="margin-top:10px;border-top:1px solid var(--border,#E2D2B5);padding-top:8px">
          <summary style="font-size:12.5px;font-weight:700;cursor:pointer;color:var(--ink-muted)">अन्य शहर / मैनुअल अक्षांश-देशांतर दर्ज करें</summary>
          <div class="tsj-nk-row-2col" style="margin-top:8px">
            <input id="nkManualCity" class="tsj-nk-input" placeholder="शहर का नाम">
            <input id="nkManualTz" class="tsj-nk-input" value="${esc(defTz)}" placeholder="Asia/Kolkata">
            <input id="nkManualLat" class="tsj-nk-input" type="number" step="any" placeholder="Lat (24.6467)">
            <input id="nkManualLon" class="tsj-nk-input" type="number" step="any" placeholder="Lon (77.3114)">
          </div>
          <button type="button" id="nkApplyManualCityBtn" class="button button-primary small" style="margin-top:8px">✓ यह स्थान लागू करें</button>
        </details>
      </div>
    </dialog>
  `;

  // Top 2-tab switching
  page.querySelectorAll('[data-nk-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.newKundliTab = btn.getAttribute('data-nk-tab') === 'open' ? 'open' : 'new';
      renderNewKundli(page);
    });
  });

  if (activeTab === 'open') {
    const listHost = $('#nkSavedListHost', page);
    const searchInput = $('#nkSavedSearch', page);
    let allCharts = [];
    const renderSavedList = (q = '') => {
      const term = String(q || '').trim().toLowerCase();
      const filtered = term
        ? allCharts.filter(c =>
            String(c.display_name || '').toLowerCase().includes(term) ||
            String(c.place_name || '').toLowerCase().includes(term) ||
            String(c.birth_date || '').toLowerCase().includes(term)
          )
        : allCharts;
      if (!filtered.length) {
        listHost.innerHTML = `<div class="empty-state" style="padding:20px">${term ? 'कोई मिलती-जुलती कुंडली नहीं मिली।' : 'अभी कोई कुंडली सेव नहीं है। "नवीन कुण्डली" टैब से नई कुंडली बनाएँ।'}</div>`;
        return;
      }
      listHost.innerHTML = filtered.slice(0, 60).map(c => `
        <div class="tsj-nk-saved-card" data-saved-id="${esc(c.id)}">
          <div class="tsj-nk-saved-meta">
            <strong>${esc(c.display_name || 'जातक')}</strong>
            <span>${c.birth_date ? niceDate(c.birth_date) : '—'} · ${esc(c.birth_time || '')} · ${esc(c.place_name || '—')}</span>
          </div>
          <div class="tsj-nk-saved-actions">
            <button type="button" class="button small button-primary" data-nk-open="${esc(c.id)}" data-nk-client="${esc(c.client_id || c.id)}">खोलें</button>
            <button type="button" class="button small button-quiet" data-nk-edit="${esc(c.id)}" title="एडिट">✎</button>
            <button type="button" class="button small button-quiet" data-nk-del="${esc(c.id)}" title="डिलीट">🗑</button>
          </div>
        </div>`).join('');
    };

    try {
      allCharts = (await window.astroAPI.listCharts()) || [];
      state.charts = allCharts;
      renderSavedList('');
    } catch (err) {
      listHost.innerHTML = `<div class="empty-state">${esc(err?.message || err)}</div>`;
    }

    searchInput?.addEventListener('input', () => renderSavedList(searchInput.value));
    listHost?.addEventListener('click', async (ev) => {
      const openBtn = ev.target.closest('[data-nk-open]');
      if (openBtn) {
        await openClientInStudio(openBtn.getAttribute('data-nk-client'), openBtn.getAttribute('data-nk-open'));
        return;
      }
      const editBtn = ev.target.closest('[data-nk-edit]');
      if (editBtn) {
        const cid = editBtn.getAttribute('data-nk-edit');
        let rec = allCharts.find(x => String(x.id) === String(cid));
        try { const fetched = await window.astroAPI.getChart({ chartId: cid }); if (fetched) rec = fetched; } catch (_) {}
        if (window.TsjClientEditModal?.openEditClientModal && rec) {
          window.TsjClientEditModal.openEditClientModal(rec, { api: window.astroAPI, onSaved: () => renderNewKundli(page) });
        } else {
          setPage('clients');
        }
        return;
      }
      const delBtn = ev.target.closest('[data-nk-del]');
      if (delBtn) {
        const cid = delBtn.getAttribute('data-nk-del');
        let rec = allCharts.find(x => String(x.id) === String(cid));
        if (window.TsjClientEditModal?.openDeleteConfirmModal && rec) {
          window.TsjClientEditModal.openDeleteConfirmModal(rec, { api: window.astroAPI, onDeleted: () => renderNewKundli(page) });
        } else if (rec && await window.tsjConfirmDialog(`क्या आप "${rec.display_name || 'इस कुंडली'}" को हटाना चाहते हैं?`, 'कुंडली हटाएँ')) {
          try {
            await window.astroAPI.deleteChart({ chartId: rec.id, clientId: rec.client_id });
            toast('कुंडली हटा दी गई।');
            renderNewKundli(page);
          } catch (err) { showError(err); }
        }
      }
    });
    return;
  }

  // Place Picker Modal logic
  const setSelectedPlace = (name, lat, lon, tz, cc = 'IN') => {
    const latNum = Number(lat);
    const lonNum = Number(lon);
    $('#placeInput', page).value = name;
    $('#latInput', page).value = Number.isFinite(latNum) ? latNum : defLat;
    $('#lonInput', page).value = Number.isFinite(lonNum) ? lonNum : defLon;
    $('#tzInput', page).value = tz || 'Asia/Kolkata';
    $('#ccInput', page).value = cc || 'IN';
    $('#nkPlaceCityLabel', page).textContent = `📍 ${name}`;
    $('#nkPlaceCoordsLabel', page).textContent = `(${Number(latNum || defLat).toFixed(4)}°N, ${Number(lonNum || defLon).toFixed(4)}°E · ${formatTzOffsetLabel(tz || 'Asia/Kolkata')})`;
  };

  const cityDlg = $('#nkCityDialog', page);
  const citySearchInp = $('#nkCitySearchInput', page);
  const cityResultsEl = $('#nkCityResults', page);

  const loadCityMatches = async (q) => {
    let matches = [];
    try {
      if (window.astroAPI?.searchCities) {
        matches = (await window.astroAPI.searchCities(q || '')) || [];
      }
    } catch (_) {}
    cityResultsEl._matches = matches;
    if (!matches.length) {
      cityResultsEl.innerHTML = `<div style="padding:12px;text-align:center;color:var(--ink-muted)">कोई शहर नहीं मिला। नीचे मैनुअल अक्षांश-देशांतर भरें।</div>`;
      return;
    }
    cityResultsEl.innerHTML = matches.map((c, idx) => `
      <button type="button" class="tsj-city-item" data-city-idx="${idx}">
        <div>
          <strong style="display:block;font-size:14px">${esc(state.lang === 'hi' ? (c.hi || c.name) : c.name)}</strong>
          <small style="color:var(--ink-muted)">${esc(c.name)}${c.state ? `, ${esc(c.state)}` : ''}</small>
        </div>
        <span style="font-size:11.5px;color:var(--ink-muted);text-align:right">${Number(c.lat).toFixed(2)}°N, ${Number(c.lon).toFixed(2)}°E<br>${esc(formatTzOffsetLabel(c.tz))}</span>
      </button>`).join('');
  };

  $('#nkPlaceBarBtn', page)?.addEventListener('click', async () => {
    cityDlg?.showModal();
    await loadCityMatches('');
    setTimeout(() => citySearchInp?.focus(), 60);
  });
  $('#nkCloseCityDlg', page)?.addEventListener('click', () => cityDlg?.close());
  cityDlg?.addEventListener('click', e => { if (e.target === cityDlg) cityDlg.close(); });

  let citySearchTimer;
  citySearchInp?.addEventListener('input', () => {
    clearTimeout(citySearchTimer);
    citySearchTimer = setTimeout(() => loadCityMatches(citySearchInp.value), 100);
  });

  cityResultsEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-city-idx]');
    if (!btn) return;
    const c = cityResultsEl._matches?.[Number(btn.getAttribute('data-city-idx'))];
    if (!c) return;
    setSelectedPlace(state.lang === 'hi' ? (c.hi || c.name) : c.name, c.lat, c.lon, c.tz, c.cc || 'IN');
    cityDlg?.close();
  });

  $('#nkApplyManualCityBtn', page)?.addEventListener('click', () => {
    const mName = ($('#nkManualCity', page)?.value || '').trim() || 'कस्टम स्थान';
    const mLat = parseFloat($('#nkManualLat', page)?.value);
    const mLon = parseFloat($('#nkManualLon', page)?.value);
    const mTz = ($('#nkManualTz', page)?.value || '').trim() || 'Asia/Kolkata';
    if (!Number.isFinite(mLat) || !Number.isFinite(mLon)) {
      toast('कृपया सही अक्षांश (Latitude) और देशांतर (Longitude) दर्ज करें।', true);
      return;
    }
    setSelectedPlace(mName, mLat, mLon, mTz, 'IN');
    cityDlg?.close();
  });

  // Gender segmented toggle
  page.querySelectorAll('[data-nk-gender]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = btn.getAttribute('data-nk-gender');
      $('#nkGenderInput', page).value = g;
      page.querySelectorAll('[data-nk-gender]').forEach(b => b.classList.toggle('active', b === btn));
    });
  });

  // Collapsible Settings & Smart Paste toggles
  $('#nkToggleSettingsBtn', page)?.addEventListener('click', (e) => {
    const box = $('#nkSettingsBox', page);
    const open = box.hidden;
    box.hidden = !open;
    e.currentTarget.setAttribute('aria-expanded', String(open));
    e.currentTarget.textContent = open ? 'सेटिंग्स −' : 'अतिरिक्त (फ़ोन/नोट्स) +';
  });

  $('#nkTogglePasteBtn', page)?.addEventListener('click', (e) => {
    const box = $('#nkPasteBox', page);
    const open = box.hidden;
    box.hidden = !open;
    e.currentTarget.setAttribute('aria-expanded', String(open));
    e.currentTarget.textContent = open ? 'जन्म विवरण पेस्ट करें −' : 'जन्म विवरण पेस्ट करें +';
    if (open) setTimeout(() => $('#nkSmartPasteInput', page)?.focus(), 40);
  });

  // Smart Birth Details Parser
  $('#nkSmartFillBtn', page)?.addEventListener('click', async () => {
    const raw = $('#nkSmartPasteInput', page)?.value || '';
    if (!raw.trim()) {
      toast('कृपया पहले जन्म विवरण लिखें या पेस्ट करें।', true);
      return;
    }
    const parsed = parseBirthDetailsText(raw);
    let cityToLookup = parsed.cityQuery;
    let resolvedName = parsed.name;
    if (!cityToLookup && resolvedName && resolvedName.split(/\s+/).length === 1 && window.astroAPI?.searchCities) {
      try {
        const probe = await window.astroAPI.searchCities(resolvedName);
        const qLow = resolvedName.toLowerCase();
        const exact = (probe || []).find(c => String(c.name || '').toLowerCase().startsWith(qLow) || String(c.hi || '').startsWith(resolvedName));
        if (exact) {
          cityToLookup = resolvedName;
          resolvedName = '';
        }
      } catch (_) {}
    }
    if (resolvedName) $('#nkNameInput', page).value = resolvedName;
    if (parsed.birthDate) $('#nkDateInput', page).value = parsed.birthDate;
    if (parsed.birthTime) $('#nkTimeInput', page).value = parsed.birthTime;
    if (parsed.gender) {
      $('#nkGenderInput', page).value = parsed.gender;
      page.querySelectorAll('[data-nk-gender]').forEach(b => b.classList.toggle('active', b.getAttribute('data-nk-gender') === parsed.gender));
    }
    if (cityToLookup && window.astroAPI?.searchCities) {
      try {
        const hits = await window.astroAPI.searchCities(cityToLookup);
        if (hits && hits.length) {
          const c = hits[0];
          setSelectedPlace(state.lang === 'hi' ? (c.hi || c.name) : c.name, c.lat, c.lon, c.tz, c.cc || 'IN');
        }
      } catch (_) {}
    }
    toast('विवरण स्वचालित भर दिया गया है। कृपया जांच कर कुंडली दिखाइये दबाएँ।');
  });

  // Submit form -> Calculate & Open Kundli (Saved or Ephemeral)
  $('#newKundliForm', page).addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = Object.fromEntries(fd.entries());
    const saveToDb = Boolean($('#nkSaveCheck', page)?.checked);
    payload.saveToDb = saveToDb;
    payload.saveToDatabase = saveToDb;
    payload.latitude = Number.isFinite(Number(payload.latitude)) ? Number(payload.latitude) : defLat;
    payload.longitude = Number.isFinite(Number(payload.longitude)) ? Number(payload.longitude) : defLon;
    if (/^\d{1,2}:\d{2}$/.test(String(payload.birthTime || ''))) {
      payload.birthTime = `${payload.birthTime}:00`;
    }
    payload.tags = String(payload.tags || '').split(',').map(x => x.trim()).filter(Boolean);
    payload.createDraftChart = true;
    payload.calculateNow = true;
    try {
      if (saveToDb) {
        const res = await window.astroAPI.saveClient(payload);
        if (res.calculated && res.chartId) {
          toast(t('birthSaved'));
          await openClientInStudio(res.id, res.chartId);
        } else {
          toast(t('draftSaved'));
          setPage('clients');
        }
      } else {
        const calcRes = await window.astroAPI.calculateChart({
          birthDate: payload.birthDate,
          birthTime: payload.birthTime,
          latitude: payload.latitude,
          longitude: payload.longitude,
          timezone: payload.timezone,
          ayanamsa: payload.ayanamsa,
          houseSystem: payload.houseSystem,
          nodeMode: payload.nodeMode
        });
        const chartObj = calcRes?.chart || calcRes?.data || calcRes;
        if (!chartObj || typeof chartObj !== 'object') {
          throw new Error('कुंडली गणना विफल रही।');
        }
        const ephId = `ephemeral_${Date.now()}`;
        const ephRec = {
          id: ephId,
          client_id: null,
          isEphemeral: true,
          display_name: String(payload.displayName || '').trim() || 'जातक (अस्थायी)',
          gender: payload.gender || '',
          birth_date: payload.birthDate,
          birth_time: payload.birthTime,
          place_name: payload.placeName || defCity,
          latitude: payload.latitude,
          longitude: payload.longitude,
          timezone: payload.timezone || defTz,
          ayanamsa: payload.ayanamsa || curAyan,
          house_system: payload.houseSystem || curHouse,
          node_mode: payload.nodeMode || curNode,
          chart: chartObj
        };
        resetChartScopedState(ephId);
        state.activeChartRecord = ephRec;
        await ensureChartAnalysisLoaded(ephRec, true);
        toast('अस्थायी कुंडली तैयार (डेटाबेस में सेव नहीं की गई)।');
        setPage('kundli-workspace');
      }
    } catch (err) { showError(err); }
  });
}

async function renderWorkspace(page) {
  const renderToken = ++asyncTokens.workspaceRender;
  const charts = await window.astroAPI.listCharts();
  if (renderToken !== asyncTokens.workspaceRender) return;
  state.charts = charts;

  if (!state.activeChartId && charts.length) {
    resetChartScopedState(charts[0].id);
  }

  let rec = (state.activeChartRecord?.isEphemeral && state.activeChartRecord?.id === state.activeChartId)
    ? state.activeChartRecord
    : (state.activeChartId ? await window.astroAPI.getChart({ chartId: state.activeChartId }) : null);
  if (!rec && charts.length) {
    resetChartScopedState(charts[0].id);
    rec = await window.astroAPI.getChart({ chartId: state.activeChartId });
  }

  // Auto-upgrade Phase 2 charts to Phase 3 (adds Shadbala, Avakahada, Panchang, Sripati, Vimshopak, PD)
  if (rec && rec.chart && (!rec.chart.shadbala || !rec.chart.avakahada || !rec.chart.sripati || !rec.chart.ashtakavarga || !rec.chart.yogas) && rec.latitude != null && rec.longitude != null) {
    try {
      await window.astroAPI.recalculateChart({ chartId: rec.id, clientId: rec.client_id });
      rec = await window.astroAPI.getChart({ chartId: rec.id });
    } catch (_) { /* keep existing chart if auto-upgrade fails */ }
  }
  state.activeChartRecord = rec;
  if (rec?.chart) {
    await ensureChartAnalysisLoaded(rec);
  }

  const ephOpt = rec?.isEphemeral
    ? `<option value="${esc(rec.id)}" selected>⚡ ${esc(rec.display_name)} (अस्थायी)</option>`
    : '';
  const selectorHtml = (charts.length || ephOpt)
    ? `<select id="studioChartSelect" class="studio-select">${ephOpt}${charts.map(c =>
        `<option value="${esc(c.id)}" ${c.id === state.activeChartId ? 'selected' : ''}>${esc(c.display_name)} · ${esc(c.birth_date || '')} ${esc(c.place_name || '')}</option>`
      ).join('')}</select>`
    : '';

  const headerActions = `
    ${selectorHtml}
    ${rec?.chart ? `<button class="button button-primary" id="exportPdfBtn">🖨️ ${t('exportPdf')}</button>` : ''}
    ${rec ? `<button class="button" id="exportXmlBtn" title="BirthData .xml फ़ाइल के रूप में सेव करें">💾 ${state.lang === 'hi' ? 'XML सेव' : 'Save XML'}</button>` : ''}
    <button class="button" id="importXmlStudioBtn" title="BirthData .xml कुंडली खोलें">📂 ${state.lang === 'hi' ? 'XML खोलें' : 'Open XML'}</button>
    ${rec ? `<button class="button" id="recalcChartBtn">↻ ${t('recalculate')}</button>` : ''}
    <button class="button" data-go="new-kundli">✦ ${t('newKundliAction')}</button>
    <button class="button button-quiet" id="launchLegacy">▦ ${t('launchWorkspace')}</button>
  `;

  if (!rec) {
    page.innerHTML = `${pageHeading(t('workspaceTitle'), t('workspaceSub'), headerActions)}
      <div class="empty-state" style="padding:48px 20px">
        <div class="empty-symbol">✦</div>
        <h3 style="margin:6px 0">${state.lang === 'hi' ? 'अभी कोई कुंडली सेव नहीं है' : 'No saved Kundli yet'}</h3>
        <p style="max-width:460px;margin:8px auto 18px">${state.lang === 'hi' ? 'नई कुंडली बनाएं—जन्म विवरण डालते ही यहाँ सभी 6 सेक्शन और PDF रिपोर्ट तैयार हो जाएगी।' : 'Create a new Kundli to view all 6 Parashara modules and export PDF.'}</p>
        <button class="button button-primary" data-go="new-kundli">✦ ${t('newKundliAction')}</button>
      </div>`;
    $('#exportXmlBtn')?.addEventListener('click', async () => {
    try {
      const res = await window.astroAPI.exportChartXml({ chartId: rec.id, clientId: rec.client_id });
      if (!res?.canceled) toast(state.lang === 'hi' ? 'कुंडली XML फ़ाइल सेव हो गई।' : 'Kundli XML file saved.');
    } catch (err) { showError(err); }
  });
  $('#importXmlStudioBtn')?.addEventListener('click', openXmlChartDialog);
  $('#launchLegacy')?.addEventListener('click', async () => { try { await window.astroAPI.openKundliWorkspace(); } catch (err) { showError(err); } });
    return;
  }

  if (!rec.chart) {
    page.innerHTML = `${pageHeading(t('workspaceTitle'), t('workspaceSub'), headerActions)}
      <div class="empty-state" style="padding:40px 20px">
        <div class="empty-symbol">◷</div>
        <h3>${esc(rec.display_name)} — ${t('notCalculated')}</h3>
        <p>${esc(rec.calculation_notes || 'इस कुंडली की गणना अभी बाकी है।')}</p>
        <div style="margin-top:16px"><button class="button button-primary" id="calcNowBtn">↻ ${t('recalculate')}</button></div>
      </div>`;
    bindStudioToolbar(rec);
    $('#calcNowBtn')?.addEventListener('click', async () => {
      try {
        await window.astroAPI.recalculateChart({ chartId: rec.id, clientId: rec.client_id });
        toast(t('recalcDone'));
        await renderWorkspace(page);
      } catch (err) { showError(err); }
    });
    return;
  }

  const chart = rec.chart;
  const tz = rec.timezone || chart.meta?.timezone || 'Asia/Kolkata';
  const ayanText = AYANAMSA_LABELS[chart.meta?.ayanamsaCode] || chart.meta?.ayanamsaCode || '';
  const nodeText = chart.meta?.nodeMode === 'mean' ? t('nodeMean') : t('nodeTrue');

  const nowMs = Date.now();
  const mds = chart.vimshottari?.mahadashas || [];
  if (!state.expandedMdLord) {
    const curMd = mds.find(m => Date.parse(m.startUtc) <= nowMs && nowMs < Date.parse(m.endUtc)) || mds[0];
    state.expandedMdLord = curMd?.lordCode || null;
  }

  const preferSimpleKundli = (window.innerWidth <= 900 || state.kundliSimpleMode !== false) && state.kundliSimpleMode !== false;
  if (preferSimpleKundli && window.TsjSimpleKundliView?.mountSimpleKundliView) {
    page.classList.remove('pl-zero-scroll-page');
    window.TsjSimpleKundliView.mountSimpleKundliView(page, {
      rec,
      chart,
      charts,
      api: window.astroAPI,
      renderNorthIndianSvg,
      buildD1HouseData,
      buildVargaHouseData,
      niceDate,
      fmtDashaDate,
      onSelectChart: async (nextId) => {
        if (!nextId) return;
        resetChartScopedState(nextId);
        await renderWorkspace(page);
      },
      onSwitchToAdvanced: async () => {
        state.kundliSimpleMode = false;
        await renderWorkspace(page);
      },
      onOpenNewKundli: () => setPage('new-kundli')
    });
    return;
  }

  const simpleViewSwitchBtn = window.TsjSimpleKundliView?.mountSimpleKundliView
    ? `<button type="button" class="button small button-primary" id="switchToSimpleKundliBtn">📱 सरल कुंडली व्यू</button>`
    : '';

  const modeSwitchHtml = `
    <div class="live-call-banner" style="padding:10px 14px;margin-bottom:10px">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <div class="mode-switch-pill">
          <button type="button" data-studio-mode="single" class="${state.studioMode === 'single' ? 'active' : ''}">🧭 सिंगल वर्कस्पेस (100F Ultimate)</button>
          <button type="button" data-studio-mode="simple" class="${state.studioMode === 'simple' ? 'active' : ''}">⚡ सरल लाइव कॉल मोड</button>
          <button type="button" data-studio-mode="full" class="${state.studioMode === 'full' ? 'active' : ''}">🔬 पूर्ण पाराशर मोड (13 टैब्स)</button>
        </div>
        ${simpleViewSwitchBtn}
        <span style="font-size:12.5px;color:var(--ink-muted)">${state.studioMode === 'single' ? 'एकीकृत D1/D9 (उत्तर/दक्षिण), 3-स्तरीय दशा, षड्बल, गोचर व भाव सिद्धि' : (state.studioMode === 'simple' ? 'कॉल पर तेज़ फलादेश, WhatsApp सारांश व दक्षिणा सेव करने के लिए' : '16 वर्ग, षड्बल, भावबल, अष्टकवर्ग, 4-व्हील गोचर और 4,684 सूत्र')}</span>
      </div>
    </div>`;

  if (state.studioMode === 'single' && window.SjkSingleWorkspace?.renderSingleWorkspace) {
    if (!state.gocharData || state.gocharChartId !== rec.id) {
      try { await fetchGocharForChart(rec, state.gocharDate, state.gocharTime); } catch (_) {}
    }
    if (!state.allSutras && typeof ensureAllSutrasLoaded === 'function') {
      try { await ensureAllSutrasLoaded(); } catch (_) {}
    }
    if (!state.allGurujiLessons && window.astroAPI?.listGurujiLessons) {
      try { state.allGurujiLessons = await window.astroAPI.listGurujiLessons(); } catch (_) { state.allGurujiLessons = []; }
    }
    if (!state.kgIndex && window.SjkKnowledgeGraph?.buildKnowledgeIndex) {
      state.kgIndex = window.SjkKnowledgeGraph.buildKnowledgeIndex(state.allSutras || [], state.allGurujiLessons || []);
    }
    if (!state.gurujiBook && window.SjkGurujiBook?.buildBook && Array.isArray(state.allGurujiLessons)) {
      state.gurujiBook = window.SjkGurujiBook.buildBook(state.allGurujiLessons, state.allSutras || []);
    }
    if (renderToken !== asyncTokens.workspaceRender || state.activeChartId !== rec.id) return;

    const triggerBlobDownload = async (content, filename, mime) => {
      try {
        const textVal = typeof content === 'string' ? content : String(content || '');
        if (window.TSJAndroidBridge && typeof window.TSJAndroidBridge.saveTextFile === 'function') {
          const ok = await window.TSJAndroidBridge.saveTextFile(filename, textVal, mime || 'text/plain;charset=utf-8');
          if (ok) return;
        }
        const cap = window.Capacitor;
        const fs = cap && cap.Plugins && cap.Plugins.Filesystem;
        const sh = cap && cap.Plugins && cap.Plugins.Share;
        if (fs && sh && typeof fs.writeFile === 'function' && typeof sh.share === 'function') {
          await fs.writeFile({ path: filename, data: textVal, directory: 'CACHE', encoding: 'utf8' });
          const uriRes = await fs.getUri({ path: filename, directory: 'CACHE' });
          if (uriRes && uriRes.uri) {
            await sh.share({ title: filename, files: [uriRes.uri], dialogTitle: filename });
            return;
          }
        }
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (err) { showError(err); }
    };

    if (!state.graphTrail && window.SjkKnowledgeGraph?.createGraphTrail) {
      state.graphTrail = window.SjkKnowledgeGraph.createGraphTrail(8);
      state.graphTrail.push({ type: 'house', val: 5, labelHi: 'भाव H5' });
    }
    const renderSingleHost = () => {
      const host = $('#sjkSingleWorkspaceHost');
      if (!host || state.activeChartId !== rec.id) return;
      const wsState = {
        ...state.singleWorkspaceState,
        allCharts: state.charts || [],
        allSutras: state.allSutras || [],
        allLessons: state.allGurujiLessons || [],
        kgIndex: state.kgIndex,
        gurujiBook: state.gurujiBook,
        graphTrailSnap: state.graphTrail?.snapshot?.() || null,
        gocharDate: state.gocharDate,
        gocharData: state.gocharChartId === rec.id ? state.gocharData : null,
        gocharChartId: state.gocharChartId
      };
      host.innerHTML = window.SjkSingleWorkspace.renderSingleWorkspace(rec, chart, wsState, {
        renderNorthIndianSvg,
        buildD1HouseData,
        buildVargaHouseData,
        planetColor
      });
    };

    page.classList.remove('pl-zero-scroll-page');
    page.innerHTML = `${pageHeading(`${esc(rec.display_name)} · पाराशर पावर वर्कस्टेशन`, `${niceDate(rec.birth_date)} · ${esc(rec.birth_time || '')} · ${esc(rec.place_name || '')}`, headerActions)}${modeSwitchHtml}<div id="sjkSingleWorkspaceHost"></div>`;
    renderSingleHost();
    bindStudioToolbar(rec);

    page.querySelectorAll('[data-studio-mode]').forEach(btn => {
      btn.addEventListener('click', async () => {
        state.studioMode = btn.getAttribute('data-studio-mode');
        await renderWorkspace(page);
      });
    });

    const sjkHost = $('#sjkSingleWorkspaceHost');
    window.SjkSingleWorkspace.bindSingleWorkspaceEvents(sjkHost, {
      chartId: rec.id,
      onRerender: () => renderSingleHost(),
      onStyleChange: (style) => { state.singleWorkspaceState.chartStyle = style === 'south' ? 'south' : 'north'; renderSingleHost(); },
      onVargaChange: (vargaCode) => { state.singleWorkspaceState.vargaCode = vargaCode || 'D9'; renderSingleHost(); },
      onToggleMd: (idx) => { state.singleWorkspaceState.expandedMdIdx = state.singleWorkspaceState.expandedMdIdx === idx ? -1 : idx; state.singleWorkspaceState.expandedAdKey = null; renderSingleHost(); },
      onToggleAd: (adKey) => { state.singleWorkspaceState.expandedAdKey = state.singleWorkspaceState.expandedAdKey === adKey ? '__none__' : adKey; renderSingleHost(); },
      onBhavaChange: (bhavaNum) => { state.singleWorkspaceState.bhavaNum = Number(bhavaNum || 7); },
      onGocharDateChange: (dateStr) => { if (dateStr) state.gocharDate = dateStr; },
      onSubTabChange: (panel, tab) => {
        if (panel === 'd9') state.singleWorkspaceState.d9SubTab = tab;
        if (panel === 'yogas') state.singleWorkspaceState.yogasSubTab = tab;
        renderSingleHost();
      },
      onSelectChart: async (nextId) => {
        if (!nextId) return;
        state.singleWorkspaceState.globalSearchOpen = false;
        state.singleWorkspaceState.compareChartId = '';
        state.singleWorkspaceState.compareResult = null;
        resetChartScopedState(nextId);
        await renderWorkspace(page);
      },
      onToggleStarredFilter: () => { state.singleWorkspaceState.starredOnly = !state.singleWorkspaceState.starredOnly; renderSingleHost(); },
      onToggleGlobalSearch: (force) => {
        state.singleWorkspaceState.globalSearchOpen = typeof force === 'boolean' ? force : !state.singleWorkspaceState.globalSearchOpen;
        renderSingleHost();
      },
      onGlobalSearchQuery: (q) => { state.singleWorkspaceState.globalSearchQuery = q || ''; renderSingleHost(); },
      onInspect: (target) => {
        state.singleWorkspaceState.inspectTarget = target;
        state.singleWorkspaceState.globalSearchOpen = false;
        const lbl = target.type === 'house' ? `H${target.val}` : (target.type === 'sutra' ? `सूत्र ${target.val}` : String(target.val));
        state.graphTrail?.push?.({ ...target, labelHi: lbl });
        if (target.type === 'sutra') window.SjkPkmWorkflow?.trackViewedItem?.({ type: 'sutra', id: target.val, title: lbl });
        renderSingleHost();
      },
      onTrailNav: (dir) => {
        const res = dir === 'back' ? state.graphTrail?.back?.() : state.graphTrail?.forward?.();
        if (res?.current) { state.singleWorkspaceState.inspectTarget = { type: res.current.type, val: res.current.val }; renderSingleHost(); }
      },
      onTrailJump: (idx) => {
        const res = state.graphTrail?.jumpTo?.(idx);
        if (res?.current) { state.singleWorkspaceState.inspectTarget = { type: res.current.type, val: res.current.val }; renderSingleHost(); }
      },
      onSelectCompareChart: async (otherId) => {
        state.singleWorkspaceState.compareChartId = otherId || '';
        if (!otherId) { state.singleWorkspaceState.compareResult = null; renderSingleHost(); return; }
        try {
          const otherRec = await window.astroAPI.getChart({ chartId: otherId });
          if (state.activeChartId !== rec.id) return;
          state.singleWorkspaceState.compareResult = otherRec?.chart && window.SjkAstroAnalysis?.compareTwoCharts
            ? window.SjkAstroAnalysis.compareTwoCharts(chart, otherRec.chart, rec, otherRec)
            : null;
          renderSingleHost();
        } catch (err) { showError(err); }
      },
      onRunResearch: (q) => {
        state.singleWorkspaceState.researchQuery = q || '';
        if (window.SjkResearchEngine?.researchQuestion) {
          state.singleWorkspaceState.researchResult = window.SjkResearchEngine.researchQuestion(q, chart, state.allSutras || [], state.allGurujiLessons || []);
        }
        renderSingleHost();
      },
      onSaveResearchFinding: () => {
        const rr = state.singleWorkspaceState.researchResult;
        if (!rr?.query || !window.SjkPkmWorkflow?.saveFinding) return;
        const domain = rr.detectedDomains?.[0]?.labelHi || 'सामान्य';
        const folder = domain.includes('विवाह') ? 'विवाह केस' : (domain.includes('संतान') ? 'संतान शोध' : (domain.includes('करियर') ? 'करियर विश्लेषण' : 'सामान्य'));
        window.SjkPkmWorkflow.saveFinding(rec.id, {
          title: rr.query,
          summary: `${rr.summary?.verdictHi || ''} ${rr.classicalComparison?.summaryHi ? '· ' + rr.classicalComparison.summaryHi : ''}`,
          folder,
          tags: rr.detectedDomains?.map(d => d.labelHi) || ['शोध']
        });
        toast(`शोध निष्कर्ष "${folder}" फ़ोल्डर में सेव हो गया।`);
        renderSingleHost();
      },
      onBookChapterChange: (chId) => { state.singleWorkspaceState.bookChapterId = chId || 'all'; state.singleWorkspaceState.bookLessonId = null; renderSingleHost(); },
      onBookCategoryChange: (cat) => { state.singleWorkspaceState.bookCategory = cat || 'all'; renderSingleHost(); },
      onToggleBookFilter: (kind) => {
        if (kind === 'bm') state.singleWorkspaceState.bookBookmarkedOnly = !state.singleWorkspaceState.bookBookmarkedOnly;
        if (kind === 'ex') state.singleWorkspaceState.bookExceptionsOnly = !state.singleWorkspaceState.bookExceptionsOnly;
        renderSingleHost();
      },
      onBookSearch: (q) => { state.singleWorkspaceState.bookQuery = q || ''; renderSingleHost(); },
      onOpenLesson: (lessonId) => {
        state.singleWorkspaceState.bookLessonId = lessonId;
        state.singleWorkspaceState.bookShowTranscript = false;
        state.singleWorkspaceState.globalSearchOpen = false;
        const ent = state.gurujiBook?.byId?.get(lessonId);
        if (ent) window.SjkPkmWorkflow?.trackViewedItem?.({ type: 'lesson', id: lessonId, title: ent.parts[1].title });
        renderSingleHost();
      },
      onToggleBookTranscript: () => { state.singleWorkspaceState.bookShowTranscript = !state.singleWorkspaceState.bookShowTranscript; renderSingleHost(); },
      onPrintBookChapter: async () => {
        const entry = state.gurujiBook?.byId?.get(state.singleWorkspaceState.bookLessonId) || state.gurujiBook?.chapters?.[0]?.entries?.[0];
        if (!entry || !window.SjkGurujiBook?.renderChapterPrintHtml) return;
        const html = window.SjkGurujiBook.renderChapterPrintHtml(entry, state.singleWorkspaceState.bookShowTranscript);
        if (window.astroAPI?.exportChartPdf) {
          const r = await window.astroAPI.exportChartPdf({ html, defaultFileName: `Guruji_Lesson_${entry.pathNumber || entry.lessonId}.pdf` });
          if (!r?.canceled) toast('गुरुजी अध्याय PDF सेव हो गई।');
        } else {
          triggerBlobDownload(html, `Guruji_Lesson_${entry.pathNumber || entry.lessonId}.html`, 'text/html;charset=utf-8');
        }
      },
      onTogglePkm: () => { state.singleWorkspaceState.pkmOpen = !state.singleWorkspaceState.pkmOpen; renderSingleHost(); },
      onPkmFolderChange: (f) => { state.singleWorkspaceState.pkmFolder = f || 'all'; renderSingleHost(); },
      onSendPkmToReport: () => { state.singleWorkspaceState.pkmOpen = false; state.singleWorkspaceState.reportModalOpen = true; renderSingleHost(); },
      onSaveNotesToDb: async (notesText) => {
        if (!notesText?.trim() || !window.astroAPI?.saveConsultation) return;
        try {
          await window.astroAPI.saveConsultation({ clientId: rec.client_id, topic: 'शोध नोट्स', notes: notesText.trim() });
          toast('शोध नोट्स परामर्श रिकॉर्ड में सेव हो गए।');
        } catch (err) { showError(err); }
      },
      onToggleReportModal: () => { state.singleWorkspaceState.reportModalOpen = !state.singleWorkspaceState.reportModalOpen; renderSingleHost(); },
      onReportMetaChange: (patch) => {
        if (patch.customHeading !== undefined) state.singleWorkspaceState.reportCustomHeading = patch.customHeading;
        if (patch.conclusion !== undefined) state.singleWorkspaceState.reportConclusion = patch.conclusion;
      },
      onExportCustomReport: async (fmt, secs, notesText) => {
        if (!window.SjkReportBuilder) return;
        const payload = {
          rec, chart,
          gocharData: state.gocharChartId === rec.id ? state.gocharData : null,
          bhavaSiddhi: state.singleWorkspaceState.bhavaSiddhiChartId === rec.id ? state.singleWorkspaceState.bhavaSiddhi : null,
          researchResult: state.singleWorkspaceState.researchResult,
          notesText,
          customHeading: state.singleWorkspaceState.reportCustomHeading,
          astrologerConclusion: state.singleWorkspaceState.reportConclusion,
          savedFindings: window.SjkPkmWorkflow?.getFindings?.(rec.id) || [],
          timelineNotes: window.SjkPkmWorkflow?.getTimelineNotes?.(rec.id) || [],
          bookmarkedLessons: window.SjkGurujiBook?.getBookmarkedEntries?.(state.gurujiBook) || [],
          comparison: state.singleWorkspaceState.compareResult || null
        };
        const safe = String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_ऀ-ॿ-]+/g, '_');
        if (fmt === 'txt') {
          triggerBlobDownload(window.SjkReportBuilder.buildResearchNotesText(payload), `${safe}_Research_Notes.txt`, 'text/plain;charset=utf-8');
          toast('TXT शोध नोट्स डाउनलोड हो गए।');
          return;
        }
        const html = window.SjkReportBuilder.buildCustomReportHtml(payload, secs, { renderNorthIndianSvg });
        if (fmt === 'html') {
          triggerBlobDownload(html, `${safe}_Jyotish_Report.html`, 'text/html;charset=utf-8');
          toast('HTML रिपोर्ट डाउनलोड हो गई।');
        } else if (window.astroAPI?.exportChartPdf) {
          const r = await window.astroAPI.exportChartPdf({ html, defaultFileName: `${safe}_Jyotish_Report.pdf` });
          if (!r?.canceled) toast(t('pdfSaved'));
        }
      },
      onRefreshGochar: async (dateStr) => {
        if (dateStr) state.gocharDate = dateStr;
        state.singleWorkspaceState.gocharLoading = true;
        renderSingleHost();
        try { await fetchGocharForChart(rec, state.gocharDate, state.gocharTime); }
        catch (err) { showError(err); }
        finally { if (state.activeChartId === rec.id) { state.singleWorkspaceState.gocharLoading = false; renderSingleHost(); } }
      },
      onRunBhavaSiddhi: async (bhavaNum) => {
        state.singleWorkspaceState.bhavaNum = Number(bhavaNum || 7);
        state.singleWorkspaceState.bhavaSiddhiLoading = true;
        renderSingleHost();
        try {
          const res = await fetchBhavaSiddhiForChart(rec, { bhavaNum: state.singleWorkspaceState.bhavaNum });
          if (res && !res.stale && !res.error && state.activeChartId === rec.id) {
            state.singleWorkspaceState.bhavaSiddhi = res;
            state.singleWorkspaceState.bhavaSiddhiChartId = rec.id;
          } else if (res?.error) showError(new Error(res.error));
        } catch (err) { showError(err); }
        finally { if (state.activeChartId === rec.id) { state.singleWorkspaceState.bhavaSiddhiLoading = false; renderSingleHost(); } }
      }
    });
    return;
  }

  if (state.studioMode !== 'full') {
    if (!state.gocharData || state.gocharChartId !== rec.id) {
      try {
        await fetchGocharForChart(rec, state.gocharDate, state.gocharTime);
      } catch (_) {}
    }

    const buildMiniGocharHtml = (gData) => {
      if (window.GocharWheelsView?.renderMiniRotaryGochar) {
        return window.GocharWheelsView.renderMiniRotaryGochar(
          chart,
          gData || state.gocharData,
          { date: state.gocharDate, time: state.gocharTime },
          { renderNorthIndianSvg, buildD1HouseData, planetColor }
        );
      }
      return '';
    };

    const consultState = state.liveConsultState || {
      question: state.liveCallQuestion || '',
      result: state.liveCallResult || null
    };

    const consultStripHtml = window.LiveConsultDrawer?.renderLiveConsultStrip
      ? window.LiveConsultDrawer.renderLiveConsultStrip(rec, chart, consultState)
      : '';

    const workstationHtml = window.ParasharaWorkstation?.renderParasharaMasterWorksheet
      ? window.ParasharaWorkstation.renderParasharaMasterWorksheet(rec, chart, {
          renderNorthIndianSvg,
          buildD1HouseData,
          buildVargaHouseData,
          miniGocharHtml: buildMiniGocharHtml(state.gocharData),
          gocharData: state.gocharData
        })
      : '';

    page.classList.add('pl-zero-scroll-page');
    page.innerHTML = `${pageHeading(`${esc(rec.display_name)} · लाइव परामर्श वर्कस्टेशन`, `${niceDate(rec.birth_date)} · ${esc(rec.birth_time || '')} · ${esc(rec.place_name || '')}`, headerActions)}${modeSwitchHtml}<div id="liveConsultHost">${consultStripHtml}</div><div id="parasharaWorkstationHost">${workstationHtml}</div>`;
    bindStudioToolbar(rec);

    page.querySelectorAll('[data-studio-mode]').forEach(btn => {
      btn.addEventListener('click', async () => {
        state.studioMode = btn.getAttribute('data-studio-mode');
        await renderWorkspace(page);
      });
    });

    const consultHost = $('#liveConsultHost');
    if (consultHost && window.LiveConsultDrawer?.bindLiveConsultEvents) {
      window.LiveConsultDrawer.bindLiveConsultEvents(consultHost, {
        rec,
        chart,
        consultState,
        onStateChange: (next) => {
          state.liveConsultState = next;
          if (next.question !== undefined) state.liveCallQuestion = next.question;
          if (next.result !== undefined) state.liveCallResult = next.result;
        },
        onAnalyze: async (q) => {
          state.liveCallQuestion = q;
          const [res, siddhi] = await Promise.all([
            window.astroAPI.evaluateQuestion({ chartId: rec.id, question: q, gocharData: state.gocharChartId === rec.id ? state.gocharData : null }),
            fetchBhavaSiddhiForChart(rec, { question: q }).catch(() => null)
          ]);
          if (state.activeChartId !== rec.id) return null;
          if (res?.error) throw new Error(res.error);
          const validSiddhi = siddhi && !siddhi.stale && !siddhi.error ? siddhi : null;
          const merged = { ...res, bhavaSiddhi: validSiddhi };
          state.liveCallResult = merged;
          return merged;
        },
        onExportWhatsAppPdf: async (summaryText) => {
          await ensureChartAnalysisLoaded(rec);
          const html = window.ReportTemplates.buildCustomPdfHtml(rec, chart, {
            presetId: 'whatsapp_2page',
            secPanchang: true, secPlanets: true, secDasha: true, secNichod: true,
            astrologerApproved: true,
            approvedFindings: summaryText || '',
            nichod: state.nichod || null
          }, { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate });
          const safeName = `${String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_WhatsApp_2Page.pdf`;
          const r = await window.astroAPI.exportChartPdf({ html, defaultFileName: safeName });
          if (r?.error) throw new Error(r.error);
          if (!r?.canceled) toast(t('pdfSaved'));
        },
        onExportClassicPdf: () => exportClassicBrihatPdf(rec),
        onSaveConsult: async (payload) => {
          await window.astroAPI.saveConsultation({
            clientId: rec.client_id,
            topic: (payload.topic || state.liveCallQuestion || 'लाइव परामर्श').slice(0, 160),
            notes: payload.notes || 'लाइव परामर्श सत्र',
            feeAmount: payload.feeAmount,
            paymentStatus: payload.paymentStatus || 'paid',
            followUpAt: payload.followUpAt || ''
          });
          toast('दक्षिणा, नोट्स और फॉलो-अप तारीख सेव हो गई!');
        },
        onToast: (msg, isErr) => toast(msg, isErr)
      });
    }

    const pwHost = $('#parasharaWorkstationHost');
    const bindMiniRotaryOnHost = () => {
      if (!pwHost || !window.GocharWheelsView?.bindFourWheelEvents) return;
      window.GocharWheelsView.bindFourWheelEvents(pwHost, {
        rec,
        natalChart: chart,
        initialDate: state.gocharDate,
        initialTime: state.gocharTime,
        helpers: { renderNorthIndianSvg, buildD1HouseData, planetColor },
        onDateTimeChange: async ({ date, time }) => {
          if (date) state.gocharDate = date;
          if (time) state.gocharTime = time;
          try {
            return await fetchGocharForChart(rec, state.gocharDate, state.gocharTime);
          } catch (err) { showError(err); return null; }
        }
      });
    };

    if (pwHost && window.ParasharaWorkstation?.bindParasharaWorkstationEvents) {
      const pwOpts = {
        rec,
        chart,
        renderNorthIndianSvg,
        buildD1HouseData,
        buildVargaHouseData,
        gocharData: state.gocharData,
        get miniGocharHtml() { return buildMiniGocharHtml(state.gocharData); },
        onOpenGochar: async () => {
          state.studioMode = 'full';
          state.studioTab = 'gochar';
          await renderWorkspace(page);
        },
        onOpenQuestion: async () => {
          const inp = consultHost?.querySelector('[data-lc-input], input');
          if (inp) { inp.focus(); inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
          else {
            state.studioMode = 'full';
            state.studioTab = 'question-cockpit';
            await renderWorkspace(page);
          }
        },
        onRerender: () => {
          pwHost.innerHTML = window.ParasharaWorkstation.renderParasharaMasterWorksheet(rec, chart, pwOpts);
          bindMiniRotaryOnHost();
        }
      };
      window.ParasharaWorkstation.bindParasharaWorkstationEvents(pwHost, pwOpts);
    }
    bindMiniRotaryOnHost();
    return;
  }

  page.classList.toggle('pl-zero-scroll-page', state.studioTab === 'gochar');
  const tabsHtml = `
    <div class="studio-tabs" role="tablist">
      ${STUDIO_TABS.map(tab => `
        <button type="button" class="studio-tab ${state.studioTab === tab.id ? 'active' : ''}" data-studio-tab="${tab.id}">
          ${esc(state.lang === 'hi' ? tab.hi : tab.en)}
        </button>`).join('')}
    </div>`;

  let bodyHtml = '';
  const SV = window.StudioViews;

  if (state.studioTab === 'main') {
    const d1Houses = buildD1HouseData(chart);
    const vargaHouses = buildVargaHouseData(chart, state.activeVarga);
    const vargaOptions = Object.entries(VARGA_LABELS).map(([k, v]) =>
      `<option value="${k}" ${k === state.activeVarga ? 'selected' : ''}>${esc(state.lang === 'hi' ? v.hi : v.en)}</option>`
    ).join('');

    const allBodies = [chart.lagna, ...['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke'].map(k => chart.planets[k])];
    const planetRowsHtml = allBodies.map(b => {
      const va = `${b.retrograde && b.planetCode !== 'Ra' && b.planetCode !== 'Ke' ? 'व' : ''}${b.combust ? 'अ' : ''}`;
      const col = planetColor(b.planetCode);
      const dig = b.dignity;
      const digHtml = dig ? `<span class="dig-pill ${SV.dignityBadgeClass(dig.code)}">${esc(dig.hi)}</span>` : '—';
      return `<tr>
        <td><strong style="color:${col}">${esc(state.lang === 'hi' ? b.nameHi : b.nameEn)}</strong></td>
        <td style="text-align:center">${va ? `<span class="status-pill">${esc(va)}</span>` : '—'}</td>
        <td>${esc(state.lang === 'hi' ? b.signHi : b.signEn)} (${b.signNum})</td>
        <td class="mono-cell">${esc(b.dms)}</td>
        <td class="mono-cell">${esc(b.speedDms || '—')}</td>
        <td>${esc(state.lang === 'hi' ? b.nakshatraHi : b.nakshatraEn)} · ${b.pada}</td>
        <td style="text-align:center">${esc(b.signLordHi || '—')}</td>
        <td style="text-align:center">${esc(b.nakLordHi || '—')}</td>
        <td style="text-align:center">${esc(b.kp?.subLordHi || '—')}</td>
        <td style="text-align:center">${esc(b.kp?.subSubLordHi || '—')}</td>
        <td>${digHtml}</td>
        <td>${esc(b.baladiAvastha || '—')}</td>
        <td style="text-align:center"><strong>${esc(b.charaKaraka?.code || '—')}</strong></td>
      </tr>`;
    }).join('');

    const dashaHtml = mds.map(md => {
      const isCurrentMd = Date.parse(md.startUtc) <= nowMs && nowMs < Date.parse(md.endUtc);
      const isOpen = state.expandedMdLord === md.lordCode;
      const adList = isOpen ? `<div class="dasha-ad-list">${md.antardashas.map(ad => {
        const isCurrentAd = Date.parse(ad.startUtc) <= nowMs && nowMs < Date.parse(ad.endUtc);
        return `<div class="dasha-ad-row ${isCurrentAd ? 'active-dasha' : ''}">
          <span><strong>${esc(state.lang === 'hi' ? `${md.lordShortHi}-${ad.lordShortHi}` : `${md.lordCode}-${ad.lordCode}`)}</strong> ${esc(state.lang === 'hi' ? ad.lordHi : ad.lordCode)}</span>
          <span class="mono-cell">${fmtDashaDate(ad.startUtc, tz)} — ${fmtDashaDate(ad.endUtc, tz)}</span>
        </div>`;
      }).join('')}</div>` : '';

      return `<div class="dasha-md-block ${isCurrentMd ? 'current-md' : ''}">
        <button type="button" class="dasha-md-btn" data-toggle-md="${esc(md.lordCode)}">
          <span><span class="dasha-caret">${isOpen ? '▾' : '▸'}</span> <strong>${esc(state.lang === 'hi' ? `${md.lordHi} महादशा` : `${md.lordCode} Mahadasha`)}</strong>${isCurrentMd ? ` <span class="live-badge">${state.lang === 'hi' ? 'वर्तमान' : 'Active'}</span>` : ''}</span>
          <span class="mono-cell">${fmtDashaDate(md.startUtc, tz)} — ${fmtDashaDate(md.endUtc, tz)}</span>
        </button>
        ${adList}
      </div>`;
    }).join('');

    bodyHtml = `
      <div class="studio-grid">
        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>${state.lang === 'hi' ? 'जन्म कुंडली (D1)' : 'Birth Chart (D1)'}</h2><p>${state.lang === 'hi' ? `लग्न: ${chart.lagna.signHi} ${chart.lagna.dms}` : `Asc: ${chart.lagna.signEn} ${chart.lagna.dms}`}</p></div>
            <span class="pill-soon">${state.lang === 'hi' ? 'उत्तर भारतीय' : 'North Indian'}</span>
          </div>
          <div class="chart-stage">${renderNorthIndianSvg(d1Houses, true)}</div>
        </section>

        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>${esc(state.lang === 'hi' ? VARGA_LABELS[state.activeVarga]?.hi : VARGA_LABELS[state.activeVarga]?.en)}</h2><p>${state.lang === 'hi' ? '16 षोडशवर्ग (D1–D60)' : '16 Shodashvarga Charts'}</p></div>
            <select id="vargaSelect" class="studio-select compact">${vargaOptions}</select>
          </div>
          <div class="chart-stage">${renderNorthIndianSvg(vargaHouses, false)}</div>
        </section>
      </div>

      <section class="surface-card studio-panel" style="margin-top:12px">
        <div class="surface-head">
          <div><h2>${state.lang === 'hi' ? 'सम्पूर्ण ग्रह स्पष्ट, के.पी. उप-स्वामी, मैत्री, अवस्था एवं चर कारक' : 'Full Planetary Table (KP, Dignity, Avastha & Chara Karaka)'}</h2><p>${state.lang === 'hi' ? 'सटीक निरयन अंश, गति, नक्षत्र/पद, राशि-नक्षत्र-उप-उपस्वामी, पंचधा मैत्री, बाल्यादि अवस्था और जैमिनी कारक' : 'Sidereal longitude, speed, KP sub/sub-sub lords, Panchadha Maitri, Baladi Avastha & Jaimini Karakas'}</p></div>
        </div>
        <div class="table-wrap studio-table-wrap">
          <table class="data-table studio-table compact-table">
            <thead><tr>
              <th>ग्रह</th><th>व/अ</th><th>राशि</th><th>अंश</th><th>गति</th><th>नक्षत्र / पद</th>
              <th>रा.स्वा.</th><th>न.स्वा.</th><th>उप स्वा.</th><th>उप-उप</th><th>शुभाशुभ</th><th>अवस्था</th><th>कारक</th>
            </tr></thead>
            <tbody>${planetRowsHtml}</tbody>
          </table>
        </div>
      </section>

      <div class="studio-grid" style="margin-top:12px">
        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>षड्बल (Shadbala अनुपात)</h2><p>BPHS 6-बल कुल रूप एवं 1.00 मानक रेखा</p></div>
            <span class="pill-soon">7 ग्रह</span>
          </div>
          <div style="padding:10px">${SV.renderShadbalaBarChart(chart.shadbala, false)}</div>
        </section>

        <section class="surface-card studio-panel">
          <div class="surface-head">
            <div><h2>विंशोत्तरी दशा</h2><p>जन्म नक्षत्र: ${esc(chart.planets.Mo.nakshatraHi)} (चरण ${chart.planets.Mo.pada}) · ${esc(chart.panchang?.dashaBalanceHi || '')}</p></div>
            <button type="button" class="button small" data-studio-tab="dasha">3-स्तर खोलें →</button>
          </div>
          <div class="dasha-scroll">${dashaHtml}</div>
        </section>
      </div>
    `;
  } else if (state.studioTab === 'panchang') {
    bodyHtml = SV.renderPanchangAvakahadaTab(rec, chart, niceDate);
  } else if (state.studioTab === 'bhava') {
    bodyHtml = SV.renderChandraSripatiTab(chart, state.lang, renderNorthIndianSvg);
  } else if (state.studioTab === 'sudarshana') {
    bodyHtml = SV.renderSudarshanaTab(chart, planetColor);
  } else if (state.studioTab === 'vargas') {
    bodyHtml = SV.renderShodashvargaTab(chart, planetColor);
  } else if (state.studioTab === 'dasha') {
    bodyHtml = SV.renderDasha3LevelTab(chart, tz, state.expandedMdLord, state.expandedAdKey, fmtDashaDate, state.lang);
  } else if (state.studioTab === 'ashtakavarga') {
    bodyHtml = window.Phase4Views.renderAshtakavargaTab(chart, planetColor);
  } else if (state.studioTab === 'gochar') {
    if (!state.gocharData || state.gocharChartId !== rec.id || state.gocharData.date !== state.gocharDate || (state.gocharData.time || '12:00:00') !== state.gocharTime) {
      try {
        await fetchGocharForChart(rec, state.gocharDate, state.gocharTime);
      } catch (gErr) {
        showError(gErr);
      }
    }
    if (window.GocharWheelsView && window.GocharWheelsView.renderFourWheelGocharView) {
      bodyHtml = `<div id="fourWheelGocharHost">${window.GocharWheelsView.renderFourWheelGocharView(rec, chart, state.gocharData, { date: state.gocharDate, time: state.gocharTime }, { renderNorthIndianSvg, buildD1HouseData, planetColor })}</div>`;
    } else {
      bodyHtml = window.Phase4Views.renderGocharTab(rec, chart, state.gocharData, state.gocharDate, renderNorthIndianSvg, buildD1HouseData, planetColor);
    }
  } else if (state.studioTab === 'question-cockpit') {
    if (!state.questionCockpitData || state.questionCockpitChartId !== rec.id) {
      try {
        const qText = state.questionCockpitState.question || 'विवाह कब होगा?';
        const [qRes, bsRes] = await Promise.all([
          window.astroAPI.evaluateQuestion({
            chartId: rec.id,
            question: qText,
            categoryId: state.questionCockpitState.selectedCategories?.[0] || null,
            gocharData: state.gocharData || null
          }),
          fetchBhavaSiddhiForChart(rec, { question: qText }).catch(() => null)
        ]);
        if (state.activeChartId === rec.id && !qRes?.error) {
          state.questionCockpitData = { ...qRes, bhavaSiddhi: bsRes && !bsRes.stale && !bsRes.error ? bsRes : null };
          state.questionCockpitChartId = rec.id;
        }
      } catch (_) {}
    }
    bodyHtml = `<div id="questionCockpitHost">${window.QuestionCockpitView
      ? window.QuestionCockpitView.renderQuestionCockpit(rec, chart, state.questionCockpitData || {}, state.questionCockpitState)
      : '<div class="empty-state">प्रश्न-सूत्र कॉकपिट लोड हो रहा है…</div>'}</div>`;
  } else if (state.studioTab === 'brain') {
    if (!state.brainData || state.brainChartId !== rec.id) {
      try {
        state.brainData = await window.astroAPI.evaluateBrain({ chartId: rec.id });
        state.brainChartId = rec.id;
      } catch (bErr) {
        showError(bErr);
      }
    }
    if (state.brainData && (!state.brainDraftTicks || state.brainDraftTicks.chartId !== rec.id)) {
      state.brainDraftTicks = {
        chartId: rec.id,
        selectedProblems: [...(state.brainData.context?.selectedProblems || [])],
        selectedPositives: [...(state.brainData.context?.selectedPositives || [])],
        priorityProblems: [...(state.brainData.context?.priorityProblems || [])],
        clientQuestion: state.brainData.context?.clientQuestion || ''
      };
    }
    const viewBrainData = state.brainData ? {
      ...state.brainData,
      context: {
        ...state.brainData.context,
        selectedProblems: state.brainDraftTicks?.selectedProblems || [],
        selectedPositives: state.brainDraftTicks?.selectedPositives || [],
        priorityProblems: state.brainDraftTicks?.priorityProblems || [],
        clientQuestion: state.brainDraftTicks?.clientQuestion ?? (state.brainData.context?.clientQuestion || '')
      }
    } : null;
    bodyHtml = window.BrainViews.renderBrainTab(rec, viewBrainData, state.brainData?.customRuleCount || 0, state.brainSubTab, state.brainSearch);
  } else if (state.studioTab === 'parashara') {
    if (!state.brainData || state.brainChartId !== rec.id) {
      try { state.brainData = await window.astroAPI.evaluateBrain({ chartId: rec.id }); state.brainChartId = rec.id; } catch (_) {}
    }
    if (window.CockpitViews && window.CockpitViews.renderParasharaCockpitV2) {
      if (!state.timingRadarData || state.timingRadarChartId !== rec.id) {
        try { state.timingRadarData = await window.astroAPI.getTimingRadar({ chartId: rec.id }); state.timingRadarChartId = rec.id; } catch (_) {}
      }
      const cockpitHtml = window.CockpitViews.renderParasharaCockpitV2(
        rec, chart, state.brainData,
        { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate },
        { rotateHouse: state.cockpitRotateHouse, chartStyle: state.cockpitChartStyle, quickVarga: state.cockpitQuickVarga, selectedPlanet: state.cockpitSelectedPlanet }
      );
      const radarHtml = state.timingRadarData ? window.CockpitViews.renderTimingRadarSection(state.timingRadarData.radar, state.timingRadarData.varshaphal) : '';
      bodyHtml = cockpitHtml + radarHtml;
    } else {
      bodyHtml = window.BrainViews.renderParasharaCockpitTab(rec, chart, state.brainData, { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData });
    }
  } else if (state.studioTab === 'faladesh') {
    if (!state.brainData || state.brainChartId !== rec.id) {
      try { state.brainData = await window.astroAPI.evaluateBrain({ chartId: rec.id }); state.brainChartId = rec.id; } catch (_) {}
    }
    if (!state.bphsCatalog || state.bphsCatalogChartId !== rec.id) {
      try {
        state.bphsCatalog = await window.astroAPI.getBphsCatalog({ chartId: rec.id });
        state.bphsCatalogChartId = rec.id;
      } catch (fErr) {
        showError(fErr);
      }
    }
    bodyHtml = window.BrainViews.renderFaladeshTab(rec, state.bphsCatalog, state.brainData, {
      book: state.faladeshBook,
      adhyay: state.faladeshAdhyay,
      category: state.faladeshCategory,
      search: state.faladeshSearch,
      onlyTicked: state.faladeshOnlyTicked
    });
  } else if (state.studioTab === 'timing') {
    bodyHtml = (window.CockpitViews && window.CockpitViews.renderTimingRadarSection)
      ? window.CockpitViews.renderTimingRadarSection(state.timingRadarData?.radar, state.timingRadarData?.varshaphal)
      : '<div class="empty-state">टाइमिंग रडार लोड हो रहा है…</div>';
  }

  page.innerHTML = `${pageHeading(t('workspaceTitle'), t('workspaceSub'), headerActions)}
    <div class="studio-banner surface-card">
      <div class="studio-native">
        <strong>${esc(rec.display_name)}</strong>
        <span>${niceDate(rec.birth_date)} · ${esc(rec.birth_time || '')} · ${esc(rec.place_name || '')} (${(Number.isFinite(Number(rec.latitude)) ? Number(rec.latitude).toFixed(4) : '—')}°N, ${(Number.isFinite(Number(rec.longitude)) ? Number(rec.longitude).toFixed(4) : '—')}°E)</span>
      </div>
      <div class="studio-badges">
        <span class="pill-soon">${esc(ayanText)} (${esc(chart.meta?.ayanamsaDms || '')})</span>
        <span class="pill-soon">${esc(nodeText)}</span>
      </div>
    </div>
    ${modeSwitchHtml}${tabsHtml}
    ${bodyHtml}`;

  bindStudioToolbar(rec);

  $$('[data-studio-mode]').forEach(btn => { btn.addEventListener('click', async () => { state.studioMode = btn.getAttribute('data-studio-mode'); await renderWorkspace(page); }); });
  $$('[data-studio-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.studioTab = btn.dataset.studioTab;
      renderWorkspace(page);
    });
  });

  $('#vargaSelect')?.addEventListener('change', e => {
    state.activeVarga = e.target.value;
    renderWorkspace(page);
  });

  $$('[data-toggle-md]').forEach(btn => {
    btn.addEventListener('click', () => {
      const lord = btn.dataset.toggleMd;
      state.expandedMdLord = state.expandedMdLord === lord ? null : lord;
      renderWorkspace(page);
    });
  });

  $$('[data-select-md]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.expandedMdLord = btn.dataset.selectMd;
      state.expandedAdKey = null;
      renderWorkspace(page);
    });
  });

  const fwHost = $('#fourWheelGocharHost');
  if (fwHost && window.GocharWheelsView?.bindFourWheelEvents) {
    window.GocharWheelsView.bindFourWheelEvents(fwHost, {
      rec,
      natalChart: chart,
      initialDate: state.gocharDate,
      initialTime: state.gocharTime,
      helpers: { renderNorthIndianSvg, buildD1HouseData, planetColor },
      onDateTimeChange: async ({ date, time }) => {
        if (date) state.gocharDate = date;
        if (time) state.gocharTime = time;
        try {
          return await fetchGocharForChart(rec, state.gocharDate, state.gocharTime);
        } catch (err) { showError(err); return null; }
      }
    });
  }
  const qcHost = $('#questionCockpitHost');
  if (qcHost && window.QuestionCockpitView?.bindQuestionCockpitEvents) {
    window.QuestionCockpitView.bindQuestionCockpitEvents(qcHost, {
      rec,
      chart,
      data: state.questionCockpitData || {},
      initialState: state.questionCockpitState,
      onStateChange: (next) => { state.questionCockpitState = { ...state.questionCockpitState, ...next }; },
      onRunAnalysis: async ({ question, categories }) => {
        const [res, bsRes] = await Promise.all([
          window.astroAPI.evaluateQuestion({
            chartId: rec.id,
            question: question || '',
            categoryId: categories?.[0] || null,
            gocharData: state.gocharData || null
          }),
          fetchBhavaSiddhiForChart(rec, { question: question || (categories?.[0] || 'marriage') }).catch(() => null)
        ]);
        if (state.activeChartId !== rec.id) return state.questionCockpitData;
        if (res?.error) { showError(res.error); return state.questionCockpitData; }
        const merged = { ...res, bhavaSiddhi: bsRes && !bsRes.stale && !bsRes.error ? bsRes : null };
        state.questionCockpitData = merged;
        state.questionCockpitChartId = rec.id;
        return merged;
      },
      onOfflineDraft: async (payload) => {
        const res = await window.astroAPI.offlineAiDraft({
          questionResult: state.questionCockpitData,
          client: rec,
          chart,
          question: payload?.question || state.questionCockpitState.question
        });
        return res?.draftText || res?.text || '';
      },
      onPreviewOutbound: async (payload) => {
        const res = await window.astroAPI.previewAiOutbound({
          questionResult: state.questionCockpitData,
          client: rec,
          chart,
          question: payload?.question || state.questionCockpitState.question,
          allowPremiumOutbound: Boolean(payload?.allowPremiumOutbound)
        });
        return res?.previewText || JSON.stringify(res?.outboundJson || res || {}, null, 2);
      },
      onOnlineDraft: async (payload) => {
        const res = await window.astroAPI.onlineAiDraft({
          provider: payload?.provider || 'gemini',
          questionResult: state.questionCockpitData,
          client: rec,
          chart,
          question: payload?.question || state.questionCockpitState.question,
          allowPremiumOutbound: Boolean(payload?.allowPremiumOutbound),
          userApprovedOutbound: true
        });
        if (res?.error) throw new Error(res.error);
        return res?.draftText || res?.text || '';
      },
      onSaveCasebook: async (payload) => {
        const res = await window.astroAPI.saveCasebookSession({
          ...payload,
          clientId: rec.client_id,
          chartId: rec.id,
          appliedSutras: state.questionCockpitData?.buckets?.FULL_MATCH || state.questionCockpitData?.evaluatedSutras?.slice(0, 12) || [],
          conflicting: state.questionCockpitData?.conflicts || [],
          aiDraft: state.questionCockpitState.aiDraft || ''
        });
        if (res?.error) throw new Error(res.error);
        toast('परामर्श सत्र केस-बुक में सेव हो गया।');
        return res;
      },
      onGeneratePdf: async (payload) => {
        if (!payload?.approved) { toast('PDF से पहले ज्योतिषी स्वीकृति चेकबॉक्स टिक करें।', true); return; }
        const html = window.ReportTemplates.buildCustomPdfHtml(rec, chart, {
          presetId: 'personalized_consult',
          secPanchang: true, secPlanets: true, secDasha: true, secNichod: true,
          astrologerApproved: true,
          approvedFindings: payload.finalFindings || payload.notes || '',
          remedies: payload.remedies || [],
          nichod: state.nichod || null
        }, { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate });
        const safeName = `${String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_Consult_Approved.pdf`;
        const r = await window.astroAPI.exportChartPdf({ html, defaultFileName: safeName });
        if (r?.error) throw new Error(r.error);
        if (!r?.canceled) toast(t('pdfSaved'));
      }
    });
  }

  $('#loadGocharBtn')?.addEventListener('click', async () => {
    const d = $('#gocharDateInput')?.value;
    if (d) state.gocharDate = d;
    state.gocharData = null;
    await renderWorkspace(page);
  });

  $$('[data-toggle-ad]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.toggleAd;
      state.expandedAdKey = state.expandedAdKey === key ? '__none__' : key;
      renderWorkspace(page);
    });
  });

  // === STEP 1: CONSULTATION BRAIN BINDINGS ===
  $$('[data-brain-subtab]').forEach(btn => {
    btn.addEventListener('click', () => {
      if ($('#brainQuestion') && state.brainDraftTicks) {
        state.brainDraftTicks.clientQuestion = $('#brainQuestion').value;
      }
      state.brainSubTab = btn.dataset.brainSubtab;
      renderWorkspace(page);
    });
  });

  $('#brainProblemSearch')?.addEventListener('input', e => {
    if ($('#brainQuestion') && state.brainDraftTicks) {
      state.brainDraftTicks.clientQuestion = $('#brainQuestion').value;
    }
    state.brainSearch = e.target.value;
    const pos = e.target.selectionStart;
    renderWorkspace(page).then(() => {
      const inp = $('#brainProblemSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
  });

  $$('[data-brain-tick]').forEach(cb => {
    cb.addEventListener('change', () => {
      if (!state.brainDraftTicks) return;
      if ($('#brainQuestion')) state.brainDraftTicks.clientQuestion = $('#brainQuestion').value;
      const id = cb.dataset.brainTick;
      const kind = cb.dataset.brainKind;
      const arrKey = kind === 'positive' ? 'selectedPositives' : 'selectedProblems';
      const set = new Set(state.brainDraftTicks[arrKey]);
      if (cb.checked) set.add(id);
      else {
        set.delete(id);
        state.brainDraftTicks.priorityProblems = state.brainDraftTicks.priorityProblems.filter(x => x !== id);
      }
      state.brainDraftTicks[arrKey] = [...set];
      renderWorkspace(page);
    });
  });

  $$('[data-brain-star]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!state.brainDraftTicks) return;
      if ($('#brainQuestion')) state.brainDraftTicks.clientQuestion = $('#brainQuestion').value;
      const id = btn.dataset.brainStar;
      const set = new Set(state.brainDraftTicks.priorityProblems);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      state.brainDraftTicks.priorityProblems = [...set];
      renderWorkspace(page);
    });
  });

  $('#clearBrainTicksBtn')?.addEventListener('click', () => {
    if (!state.brainDraftTicks) return;
    state.brainDraftTicks.selectedProblems = [];
    state.brainDraftTicks.selectedPositives = [];
    state.brainDraftTicks.priorityProblems = [];
    state.brainSearch = '';
    renderWorkspace(page);
  });

  const saveBrainHandler = async () => {
    try {
      const draft = state.brainDraftTicks || { selectedProblems: [], selectedPositives: [], priorityProblems: [], clientQuestion: '' };
      const qText = $('#brainQuestion') ? $('#brainQuestion').value : draft.clientQuestion;
      await window.astroAPI.saveBrainContext({
        clientId: rec.client_id,
        selectedProblems: draft.selectedProblems,
        selectedPositives: draft.selectedPositives,
        priorityProblems: draft.priorityProblems,
        clientQuestion: qText || ''
      });
      state.brainData = null;
      state.brainDraftTicks = null;
      toast('टिक और स्थिति सेव हुई — सिर्फ़ चुनी गई समस्याओं पर फलादेश अपडेट हो गया।');
      await renderWorkspace(page);
    } catch (err) { showError(err); }
  };
  $('#saveBrainContextBtn')?.addEventListener('click', saveBrainHandler);
  $('#saveBrainContextBtnBottom')?.addEventListener('click', saveBrainHandler);

  $('#addBrainEventBtn')?.addEventListener('click', async () => {
    const eventDate = $('#brainEventDate')?.value;
    const catEl = $('#brainEventCat');
    const category = catEl?.value || 'general';
    const categoryHi = catEl?.options?.[catEl.selectedIndex]?.text || 'अन्य महत्वपूर्ण घटना';
    const sentiment = $('#brainEventSentiment')?.value || 'neutral';
    const description = ($('#brainEventDesc')?.value || '').trim();
    if (!eventDate || !description) {
      toast('कृपया घटना की तारीख और विवरण दोनों लिखें।');
      return;
    }
    try {
      await window.astroAPI.addBrainEvent({
        clientId: rec.client_id,
        eventDate,
        category,
        categoryHi,
        sentiment,
        description
      });
      state.brainData = null;
      toast('घटना जोड़ी गई और उस तारीख की MD-AD-PD दशा सत्यापित हो गई।');
      await renderWorkspace(page);
    } catch (err) { showError(err); }
  });

  $$('[data-del-brain-event]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await window.astroAPI.deleteBrainEvent(btn.dataset.delBrainEvent);
        state.brainData = null;
        toast('घटना हटाई गई।');
        await renderWorkspace(page);
      } catch (err) { showError(err); }
    });
  });

  $('#saveCustomRuleBtn')?.addEventListener('click', async () => {
    const title_hi = ($('#ruleTitleInput')?.value || '').trim();
    const catEl = $('#ruleCatInput');
    const category = catEl?.value || 'general';
    const category_hi = catEl?.options?.[catEl.selectedIndex]?.text || 'सामान्य';
    const source = ($('#ruleSourceInput')?.value || '').trim() || 'पं. अंकित जी (व्यक्तिगत अनुभव)';
    const condType = $('#ruleCondType')?.value || 'lord_in';
    const subject = ($('#ruleCondSubject')?.value || '').trim();
    const housesRaw = ($('#ruleCondHouses')?.value || '').trim();
    const prediction_hi = ($('#rulePredInput')?.value || '').trim();
    const remedy_hi = ($('#ruleRemedyInput')?.value || '').trim();
    const houses = housesRaw.split(',').map(s => parseInt(s.trim(), 10)).filter(n => n >= 1 && n <= 12);

    if (!title_hi || !subject || !houses.length || !prediction_hi) {
      toast('कृपया शीर्षक, भाव स्वामी/ग्रह, भाव संख्या (1-12) और फलादेश भरें।');
      return;
    }
    const vargaCode = $('#ruleCondVarga')?.value || 'D1';
    let atom;
    if (condType === 'lord_in') {
      const lordOf = parseInt(subject, 10);
      if (!(lordOf >= 1 && lordOf <= 12)) { toast('भाव स्वामी 1 से 12 के बीच संख्या लिखें (जैसे 7)।'); return; }
      atom = vargaCode === 'D1'
        ? { house_lord_in: { lord_of: lordOf, in_houses: houses } }
        : { varga_house_lord_in: { varga: vargaCode, lord_of: lordOf, in_houses: houses } };
    } else {
      atom = vargaCode === 'D1'
        ? { planet_in_house: { planet: subject, houses } }
        : { varga_planet_in_house: { varga: vargaCode, planet: subject, houses } };
    }
    try {
      await window.astroAPI.saveBrainRule({
        title_hi,
        category,
        category_hi,
        source,
        conditions: { all: [atom] },
        prediction_hi,
        remedy_hi,
        weight: 1.3
      });
      state.brainData = null;
      toast('आपका व्यक्तिगत नियम सेव हो गया और तुरंत कुंडली पर लागू हो गया।');
      await renderWorkspace(page);
    } catch (err) { showError(err); }
  });



  const rotSel = $('#cockpitRotationSelect') || $('#cockpitRotateSelect') || $('[data-cockpit-rotation]');
  rotSel?.addEventListener('change', (e) => {
    const val = e.target.value;
    state.cockpitRotateHouse = Number.isFinite(Number(val)) && Number(val) > 0 ? Number(val) : val;
    renderWorkspace(page);
  });
  $('#cockpitStyleToggle')?.addEventListener('click', () => {
    state.cockpitChartStyle = state.cockpitChartStyle === 'north' ? 'south' : 'north';
    renderWorkspace(page);
  });
  $$('[data-cockpit-style]').forEach(btn => btn.addEventListener('click', () => {
    state.cockpitChartStyle = btn.dataset.cockpitStyle || 'north';
    renderWorkspace(page);
  }));
  $$('[data-quick-varga], [data-cockpit-varga]').forEach(btn => btn.addEventListener('click', () => {
    state.cockpitQuickVarga = btn.dataset.cockpitVarga || btn.dataset.quickVarga || 'D9';
    renderWorkspace(page);
  }));
  $$('[data-planet-row], [data-cockpit-planet]').forEach(row => row.addEventListener('click', () => {
    const pc = row.dataset.cockpitPlanet || row.dataset.planetRow;
    state.cockpitSelectedPlanet = state.cockpitSelectedPlanet === pc ? null : pc;
    setTimeout(() => renderWorkspace(page), 0);
  }));
  $('#copyWhatsappNichodBtn')?.addEventListener('click', async () => {
    const btnTxt = $('#copyWhatsappNichodBtn')?.dataset?.whatsappText;
    const nichodObj = state.nichod || state.brainData?.nichod;
    const txt = btnTxt || (nichodObj ? [
      `ॐ ${rec?.display_name || ''} — मुख्य ज्योतिषीय निचोड़`,
      ...(nichodObj.executiveLines || []),
      'उपाय: ' + (nichodObj.remedies || []).join(' | ')
    ].join('\n') : '');
    if (!txt) return;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(txt);
      } else {
        const ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      toast('WhatsApp सारांश कॉपी हो गया।');
    } catch (_) {
      toast('कॉपी करने में समस्या आई।', true);
    }
  });
  if (state.studioTab === 'parashara' || state.studioTab === 'timing') {
    $('#pvTargetYearSelect')?.addEventListener('change', async (e) => {
      try {
        const yr = Number(e.target.value || new Date().getFullYear());
        state.timingYear = yr;
        const vp = await window.astroAPI.getVarshaphal({ chartId: rec.id, year: yr });
        if (vp && !vp.error) {
          state.timingRadarData = { ...(state.timingRadarData || {}), varshaphal: vp };
          await renderWorkspace(page);
        }
      } catch (err) { showError(err); }
    });
    $('#pvEvaluateBtn')?.addEventListener('click', async () => {
      try {
        const lagnaSignNum = Number($('#pvPrashnaLagna')?.value || 1);
        const moonSignNum = Number($('#pvPrashnaMoon')?.value || 2);
        const queryCategory = $('#pvPrashnaCat')?.value || 'general';
        state.prashnaLagna = lagnaSignNum;
        state.prashnaMoon = moonSignNum;
        state.prashnaCat = queryCategory;
        const res = await window.astroAPI.getPrashna({ lagnaSignNum, moonSignNum, queryCategory });
        if (res && !res.error) state.prashnaResult = res;
      } catch (err) { showError(err); }
    });
  }

  $('#faladeshBookSelect')?.addEventListener('change', (e) => {
    state.faladeshBook = e.target.value;
    state.faladeshAdhyay = 'ALL';
    renderWorkspace(page);
  });
  $$('.faladesh-house-pill').forEach(btn => btn.addEventListener('click', () => {
    state.faladeshSearch = btn.dataset.houseQ || '';
    renderWorkspace(page);
  }));
  $('#faladeshAdhyaySelect')?.addEventListener('change', (e) => {
    state.faladeshAdhyay = e.target.value;
    renderWorkspace(page);
  });
  $('#faladeshCatSelect')?.addEventListener('change', (e) => {
    state.faladeshCategory = e.target.value;
    renderWorkspace(page);
  });
  $('#faladeshOnlyTickedChk')?.addEventListener('change', (e) => {
    state.faladeshOnlyTicked = Boolean(e.target.checked);
    renderWorkspace(page);
  });
  $('#faladeshSearchInput')?.addEventListener('input', (e) => {
    state.faladeshSearch = e.target.value;
    clearTimeout(window.__faladeshSearchTimer);
    window.__faladeshSearchTimer = setTimeout(() => {
      renderWorkspace(page).then(() => {
        const inp = $('#faladeshSearchInput');
        if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      });
    }, 220);
  });

  $('#importBrainRulesBtn')?.addEventListener('click', async () => {
    try {
      const res = await window.astroAPI.importBrainRulesJson();
      if (!res || res.canceled) return;
      state.brainData = null;
      const errNote = res.errors && res.errors.length ? ` (${res.errors.length} त्रुटि)` : '';
      toast(`${res.imported || 0} नए नियम सफलतापूर्वक इम्पोर्ट हुए${errNote}।`);
      await renderWorkspace(page);
    } catch (err) { showError(err); }
  });

  $('#copyBrainBriefBtn')?.addEventListener('click', async () => {
    const txt = $('#brainBriefOutput')?.textContent || '';
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      toast('परामर्श ब्रीफ कॉपी हो गया।');
    } catch (_) {
      toast('कॉपी करने में समस्या आई।');
    }
  });
}


async function openXmlChartDialog() {
  try {
    const res = await window.astroAPI.importXmlCharts();
    if (!res || res.canceled) return;
    if (res.imported && res.imported.length) {
      const first = res.imported[0];
      resetChartScopedState(first.chartId);
      toast(res.imported.length === 1
        ? `XML कुंडली खुल गई: ${first.displayName}`
        : `${res.imported.length} XML कुंडलियाँ सफलतापूर्वक इम्पोर्ट हुईं।`);
      setPage('kundli-workspace');
    }
    if (res.errors && res.errors.length) {
      showError(new Error(res.errors.map(e => `${e.fileName}: ${e.message}`).join(' | ')));
    }
  } catch (err) { showError(err); }
}

function bindStudioToolbar(rec) {
  $('#switchToSimpleKundliBtn')?.addEventListener('click', async () => {
    state.kundliSimpleMode = true;
    await renderWorkspace($('#pageContainer'));
  });
  $('#studioChartSelect')?.addEventListener('change', async e => {
    resetChartScopedState(e.target.value);
    await renderWorkspace($('#pageContainer'));
  });
  $('#recalcChartBtn')?.addEventListener('click', async () => {
    try {
      if (rec.isEphemeral) {
        const calcRes = await window.astroAPI.calculateChart({
          birthDate: rec.birth_date,
          birthTime: rec.birth_time,
          latitude: rec.latitude,
          longitude: rec.longitude,
          timezone: rec.timezone,
          ayanamsa: rec.ayanamsa,
          houseSystem: rec.house_system,
          nodeMode: rec.node_mode
        });
        if (calcRes?.chart) rec.chart = calcRes.chart;
        state.activeChartRecord = rec;
      } else {
        await window.astroAPI.recalculateChart({ chartId: rec.id, clientId: rec.client_id });
      }
      state.nichod = null;
      state.nichodChartId = null;
      state.brainData = null;
      state.brainChartId = null;
      state.timingRadarData = null;
      state.timingRadarChartId = null;
      toast(t('recalcDone'));
      await renderWorkspace($('#pageContainer'));
    } catch (err) { showError(err); }
  });
  $('#exportPdfBtn')?.addEventListener('click', async () => {
    try {
      if (!rec?.chart) return;
      await ensureChartAnalysisLoaded(rec);
      const baseHtml = window.StudioViews.buildPrintablePdfHtml(rec, rec.chart, {
        renderNorthIndianSvg,
        buildD1HouseData,
        buildVargaHouseData,
        fmtDashaDate,
        niceDate
      });
      const brainForPdf = state.brainData && state.brainChartId === rec.id ? state.brainData : null;
      const html = (window.ReportTemplates && window.ReportTemplates.buildCustomPdfHtml)
        ? window.ReportTemplates.buildCustomPdfHtml(rec, rec.chart, {
            presetId: 'complete_life',
            secPanchang: true, secPlanets: true, secBhava: true, secSudarshana: true,
            secAshtakavarga: true, secDasha: true, secNichod: true, sec12House: true,
            brainData: brainForPdf,
            nichod: state.nichod || brainForPdf?.nichod || null,
            matchedSutras: state.matchedSutras || [],
            timingRadar: state.timingRadarData || null
          }, { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate })
        : window.Phase5Views.appendPhase4PdfSections(baseHtml, rec, rec.chart, { secAshtakavarga: true, brainData: brainForPdf, nichod: state.nichod || brainForPdf?.nichod || null });
      const safeName = `${String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_Kundli.pdf`;
      const res = await window.astroAPI.exportChartPdf({ html, defaultFileName: safeName });
      if (res?.error) throw new Error(res.error);
      if (!res?.canceled) toast(t('pdfSaved'));
    } catch (err) { showError(err); }
  });
  $('#exportXmlBtn')?.addEventListener('click', async () => {
    try {
      const res = await window.astroAPI.exportChartXml({ chartId: rec.id, clientId: rec.client_id });
      if (!res?.canceled) toast(state.lang === 'hi' ? 'कुंडली XML फ़ाइल सेव हो गई।' : 'Kundli XML file saved.');
    } catch (err) { showError(err); }
  });
  $('#importXmlStudioBtn')?.addEventListener('click', openXmlChartDialog);
  $('#launchLegacy')?.addEventListener('click', async () => {
    try { await window.astroAPI.openKundliWorkspace(); } catch (err) { showError(err); }
  });
}


async function renderYogaResearch(page) {
  const charts = await window.astroAPI.listCharts();
  state.charts = charts;
  if (!state.activeChartId && charts.length) resetChartScopedState(charts[0].id);
  let rec = state.activeChartId ? await window.astroAPI.getChart({ chartId: state.activeChartId }) : null;
  if (rec && (!rec.chart || !rec.chart.yogas) && rec.latitude != null && rec.longitude != null) {
    try {
      await window.astroAPI.recalculateChart({ chartId: rec.id, clientId: rec.client_id });
      rec = await window.astroAPI.getChart({ chartId: rec.id });
    } catch (_) {}
  }
  page.innerHTML = window.Phase4Views.renderYogaPage(rec, rec?.chart, charts);
  $('#yogaChartSelect')?.addEventListener('change', async e => {
    resetChartScopedState(e.target.value);
    await renderYogaResearch(page);
  });
}

async function renderTimingRadarPage(page) {
  const charts = await window.astroAPI.listCharts();
  state.charts = charts;
  if (!state.activeChartId && charts.length) resetChartScopedState(charts[0].id);
  let rec = state.activeChartId ? await window.astroAPI.getChart({ chartId: state.activeChartId }) : null;
  if (rec?.chart) {
    await ensureChartAnalysisLoaded(rec);
  }

  const RASHIS = ['मेष (1)','वृषभ (2)','मिथुन (3)','कर्क (4)','सिंह (5)','कन्या (6)','तुला (7)','वृश्चिक (8)','धनु (9)','मकर (10)','कुम्भ (11)','मीन (12)'];
  const CATS = [
    ['general','सामान्य प्रश्न'], ['career','करियर / नौकरी / व्यवसाय'], ['marriage','विवाह / संबंध'],
    ['wealth','धन / आय / लाभ'], ['property','भूमि / भवन / वाहन'], ['children','संतान / शिक्षा'],
    ['health','स्वास्थ्य / रोग निवारण'], ['travel','यात्रा / विदेश']
  ];
  const chartOpts = charts.map(c => `<option value="${esc(c.id)}" ${c.id === state.activeChartId ? 'selected' : ''}>${esc(c.display_name)} · ${esc(c.birth_date || '')}</option>`).join('');
  const radarHtml = (window.CockpitViews && window.CockpitViews.renderTimingRadarSection && state.timingRadarData)
    ? window.CockpitViews.renderTimingRadarSection(state.timingRadarData.radar, state.timingRadarData.varshaphal)
    : '<div class="empty-state" style="padding:20px">टाइमिंग रडार देखने के लिए कृपया कोई गणना की हुई कुंडली चुनें।</div>';

  const pr = state.prashnaResult;
  const prashnaHtml = pr && !pr.error ? `
    <div style="margin-top:12px;padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface)">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <strong>🔮 ${esc(pr.categoryLabelHi)} — ${esc(pr.verdictHi)}</strong>
        <span class="pill-soon">स्कोर: ${esc(pr.score)}/100</span>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-top:6px">
        लग्न: <strong>${esc(pr.prashnaLagna?.signHi)}</strong> (${esc(pr.prashnaLagna?.modalityHi)}) · चन्द्रमा: <strong>${esc(pr.prashnaMoon?.signHi)}</strong> (${esc(pr.prashnaMoon?.houseFromLagna)}वाँ भाव) · कार्येश (${esc(pr.karyaHouse)}वाँ): <strong>${esc(pr.karyaLordHi)}</strong>
      </div>
      <ul style="margin:8px 0 0 18px;font-size:12.5px;line-height:1.5">${(pr.notesHi || []).map(n => `<li>${esc(n)}</li>`).join('')}</ul>
    </div>` : (pr?.error ? `<div class="section-warning">${esc(pr.error)}</div>` : '');

  page.innerHTML = `
    ${pageHeading('टाइमिंग रडार, वर्षफल एवं प्रश्न शास्त्र', '3-वर्षीय दशा-गोचर विंडो, ताजिक मुंथा/वर्षेश और तात्कालिक प्रश्न कुंडली विश्लेषण', charts.length ? `<select id="timingChartSelect" class="studio-select">${chartOpts}</select>` : '')}
    ${radarHtml}
    <section class="surface-card form-section" style="margin-top:14px">
      <div class="section-title"><span class="section-num">🔮</span><div><h2>तात्कालिक प्रश्न लग्न विचार (Prashna Kundli)</h2><p>वर्तमान प्रश्न लग्न व चन्द्र राशि के आधार पर कार्यसिद्धि परीक्षण</p></div></div>
      <div class="form-grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">
        <label class="field"><span>प्रश्न लग्न राशि</span><select id="prashnaLagnaSel">${RASHIS.map((r,i)=>`<option value="${i+1}" ${state.prashnaLagna===i+1?'selected':''}>${r}</option>`).join('')}</select></label>
        <label class="field"><span>प्रश्न चन्द्र राशि</span><select id="prashnaMoonSel">${RASHIS.map((r,i)=>`<option value="${i+1}" ${state.prashnaMoon===i+1?'selected':''}>${r}</option>`).join('')}</select></label>
        <label class="field"><span>प्रश्न श्रेणी</span><select id="prashnaCatSel">${CATS.map(([k,v])=>`<option value="${k}" ${state.prashnaCat===k?'selected':''}>${v}</option>`).join('')}</select></label>
        <div class="field" style="justify-content:flex-end"><button type="button" class="button button-primary" id="runPrashnaBtn">🔮 प्रश्न फल देखें</button></div>
      </div>
      ${prashnaHtml}
    </section>
  `;

  $('#timingChartSelect')?.addEventListener('change', async e => {
    resetChartScopedState(e.target.value);
    await renderTimingRadarPage(page);
  });
  $('#pvTargetYearSelect')?.addEventListener('change', async e => {
    try {
      const yr = Number(e.target.value || new Date().getFullYear());
      state.timingYear = yr;
      if (state.activeChartId) {
        const vp = await window.astroAPI.getVarshaphal({ chartId: state.activeChartId, year: yr });
        if (vp && !vp.error) {
          state.timingRadarData = { ...(state.timingRadarData || {}), varshaphal: vp };
        }
      }
      await renderTimingRadarPage(page);
    } catch (err) { showError(err); }
  });
  $('#pvEvaluateBtn')?.addEventListener('click', async () => {
    try {
      state.prashnaLagna = Number($('#pvPrashnaLagna')?.value || 1);
      state.prashnaMoon = Number($('#pvPrashnaMoon')?.value || 1);
      state.prashnaCat = $('#pvPrashnaCat')?.value || 'general';
      const res = await window.astroAPI.getPrashna({
        lagnaSignNum: state.prashnaLagna,
        moonSignNum: state.prashnaMoon,
        queryCategory: state.prashnaCat
      });
      if (res && !res.error) state.prashnaResult = res;
      await renderTimingRadarPage(page);
    } catch (err) { showError(err); }
  });
  $('#runPrashnaBtn')?.addEventListener('click', async () => {
    try {
      state.prashnaLagna = Number($('#prashnaLagnaSel')?.value || 1);
      state.prashnaMoon = Number($('#prashnaMoonSel')?.value || 1);
      state.prashnaCat = $('#prashnaCatSel')?.value || 'general';
      const res = await window.astroAPI.getPrashna({
        lagnaSignNum: state.prashnaLagna,
        moonSignNum: state.prashnaMoon,
        queryCategory: state.prashnaCat
      });
      if (res?.error) throw new Error(res.error);
      state.prashnaResult = res;
      await renderTimingRadarPage(page);
    } catch (err) { showError(err); }
  });
}


async function renderPanchangMuhurtaPage(page, opts = {}) {
  const ui = window.TsjPanchangMuhurtaUi;
  const eng = window.TsjPanchangMuhurtaEngine;
  if (!ui || typeof ui.mountPanchangMuhurtaPage !== 'function') {
    page.innerHTML = '<div class="surface-card" style="padding:20px">पंचांग एवं मुहूर्त मॉड्यूल लोड नहीं हो सका।</div>';
    return;
  }
  let charts = [];
  try { charts = (await window.astroAPI?.listCharts?.()) || []; } catch (_) {}
  const fetchPanchang = async (params) => {
    try {
      if (window.astroAPI?.getDailyPanchang) {
        const res = await window.astroAPI.getDailyPanchang(params);
        if (res && res.ok && res.data) return res.data;
      }
    } catch (_) {}
    return eng ? eng.calculateDailyPanchang(params || {}) : null;
  };
  const fetchMuhurtas = async (params) => {
    try {
      if (window.astroAPI?.findUpcomingMuhurtas) {
        const res = await window.astroAPI.findUpcomingMuhurtas(params);
        if (res && res.ok && res.data) return res.data;
      }
    } catch (_) {}
    return eng ? eng.findUpcomingMuhurtas(params || {}) : null;
  };
  const fetchMonthly = async (params) => {
    try {
      if (window.astroAPI?.getMonthlyPanchang) {
        const res = await window.astroAPI.getMonthlyPanchang(params);
        if (res && res.ok && res.data) return res.data;
      }
    } catch (_) {}
    return eng && typeof eng.calculateMonthlyPanchang === 'function' ? eng.calculateMonthlyPanchang(params || {}) : null;
  };
  await ui.mountPanchangMuhurtaPage(page, {
    charts,
    clients: charts,
    activeTab: opts.activeTab || 'panchang',
    initialState: { activeTab: opts.activeTab || 'panchang' },
    lang: state.lang || state.settings?.language || 'hi',
    fetchPanchang,
    fetchMonthly,
    fetchMuhurtas,
    onNavigate: (targetPage) => {
      if (targetPage) {
        setPage(targetPage);
      }
    }
  });
}

async function renderKundliMatching(page) {
  const charts = await window.astroAPI.listCharts();
  state.charts = charts;
  if (!state.milanBoyId && charts.length) state.milanBoyId = charts[0].id;
  if (!state.milanGirlId && charts.length) state.milanGirlId = charts[Math.min(1, charts.length - 1)].id;
  if (!state.milan) {
    state.milan = { mode: charts.length >= 2 ? 'kundli' : 'direct', boyNak: 11, boyPada: 2, girlNak: 4, girlPada: 3, boyName: '', girlName: '', boySyl: '', girlSyl: '', vivahData: null };
  }
  state.milanState = state.milan;

  page.innerHTML = window.Phase4Views.renderMatchingPage(charts, state.milanResult, state.milanBoyId, state.milanGirlId, state.milan);

  $$('[data-milan-mode]').forEach(btn => {
    btn.addEventListener('click', async () => {
      state.milan.mode = btn.dataset.milanMode;
      await renderKundliMatching(page);
    });
  });

  $('#milanBoySelect')?.addEventListener('change', e => { state.milanBoyId = e.target.value; });
  $('#milanGirlSelect')?.addEventListener('change', e => { state.milanGirlId = e.target.value; });

  $('#runMilanBtn')?.addEventListener('click', async () => {
    try {
      const mode = state.milan.mode || 'kundli';
      let payload;
      if (mode === 'kundli') {
        const boyChartId = $('#milanBoySelect')?.value;
        const girlChartId = $('#milanGirlSelect')?.value;
        if (!boyChartId || !girlChartId) throw new Error('कृपया वर और वधू दोनों की कुंडली चुनें, या "⚡ तुरंत नया मिलान" टैब का उपयोग करें।');
        state.milanBoyId = boyChartId;
        state.milanGirlId = girlChartId;
        payload = { mode: 'kundli', boy: { mode: 'kundli', chartId: boyChartId }, girl: { mode: 'kundli', chartId: girlChartId } };
      } else if (mode === 'nakshatra') {
        state.milan.boyName = $('#milanBoyName')?.value || '';
        state.milan.girlName = $('#milanGirlName')?.value || '';
        state.milan.boyNak = Number($('#milanBoyNak')?.value || 1);
        state.milan.boyPada = Number($('#milanBoyPada')?.value || 1);
        state.milan.girlNak = Number($('#milanGirlNak')?.value || 1);
        state.milan.girlPada = Number($('#milanGirlPada')?.value || 1);
        payload = {
          mode: 'nakshatra',
          boy: { mode: 'nakshatra', name: state.milan.boyName, nakshatraNum: state.milan.boyNak, pada: state.milan.boyPada },
          girl: { mode: 'nakshatra', name: state.milan.girlName, nakshatraNum: state.milan.girlNak, pada: state.milan.girlPada }
        };
      } else {
        state.milan.boyName = ($('#milanBoyName')?.value || '').trim();
        state.milan.girlName = ($('#milanGirlName')?.value || '').trim();
        state.milan.boySyl = $('#milanBoySyl')?.value || '';
        state.milan.girlSyl = $('#milanGirlSyl')?.value || '';
        if (!state.milan.boyName && !state.milan.boySyl) throw new Error('कृपया वर का नाम लिखें या नामाक्षर चुनें।');
        if (!state.milan.girlName && !state.milan.girlSyl) throw new Error('कृपया वधू का नाम लिखें या नामाक्षर चुनें।');
        payload = {
          mode: 'namakshar',
          boy: { mode: 'namakshar', name: state.milan.boyName, namakshar: state.milan.boySyl },
          girl: { mode: 'namakshar', name: state.milan.girlName, namakshar: state.milan.girlSyl }
        };
      }
      const matchRes = await window.astroAPI.matchCharts(payload);
      if (matchRes?.error) throw new Error(matchRes.error);
      state.milanResult = matchRes;

      if (window.astroAPI.getVivahMuhurats) {
        try {
          const boyChart = matchRes.boyChart || (matchRes.boy ? { planets: { Mo: { signHi: matchRes.boy.rashiHi, nakshatraHi: matchRes.boy.nakshatraHi, pada: matchRes.boy.pada } } } : null);
          const girlChart = matchRes.girlChart || (matchRes.girl ? { planets: { Mo: { signHi: matchRes.girl.rashiHi, nakshatraHi: matchRes.girl.nakshatraHi, pada: matchRes.girl.pada } } } : null);
          const vivahRes = await window.astroAPI.getVivahMuhurats({
            boyChartId: mode === 'kundli' ? state.milanBoyId : null,
            girlChartId: mode === 'kundli' ? state.milanGirlId : null,
            boyChart,
            girlChart,
            year: state.vivahYear
          });
          if (vivahRes && !vivahRes.error) {
            state.milan.vivahData = vivahRes.coupleMuhurats || (vivahRes.summary ? vivahRes : null);
          }
        } catch (_) {}
      }

      await renderKundliMatching(page);
    } catch (err) { showError(err); }
  });
}

async function renderGranthLibrary(page) {
  if (!state.bphsCatalog) {
    try {
      const cat = await window.astroAPI.getBphsCatalog();
      if (cat && !cat.error) state.bphsCatalog = cat;
    } catch (_) {}
  }
  if (window.GranthReader && window.GranthReader.renderGranthReader) {
    window.GranthReader.renderGranthReader(page, { bphsCatalog: state.bphsCatalog, gurujiLessons: state.bphsCatalog?.lessons || [] });
    return;
  }
  page.innerHTML = window.Phase5Views.renderGranthPage(state.granthQuery, state.granthBook, state.bphsCatalog);
  const inp = $('#granthSearch');
  if (inp) {
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
    inp.addEventListener('input', e => {
      state.granthQuery = e.target.value;
      renderGranthLibrary(page);
    });
  }
  $$('[data-granth-book]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.granthBook = btn.dataset.granthBook;
      renderGranthLibrary(page);
    });
  });
}

async function renderConsultations(page) {
  const [consultations, clients] = await Promise.all([
    window.astroAPI.listConsultations(),
    window.astroAPI.listClients({})
  ]);
  page.innerHTML = window.Phase5Views.renderConsultationsPage(consultations, clients, state.consultFilter);
  $('#newConsultForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    try {
      await window.astroAPI.saveConsultation(payload);
      toast('परामर्श रिकॉर्ड सेव हो गया।');
      await renderConsultations(page);
    } catch (err) { showError(err); }
  });
  $$('[data-consult-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.consultFilter = btn.dataset.consultFilter;
      renderConsultations(page);
    });
  });
  $$('[data-mark-paid]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await window.astroAPI.saveConsultation({ id: btn.dataset.markPaid, markPaidOnly: true });
        toast('भुगतान स्थिति अपडेट हो गई।');
        await renderConsultations(page);
      } catch (err) { showError(err); }
    });
  });
  $$('[data-delete-consult]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!(await window.tsjConfirmDialog('क्या यह परामर्श रिकॉर्ड हटाना है?', 'परामर्श हटाएँ'))) return;
      try {
        await window.astroAPI.deleteConsultation(btn.dataset.deleteConsult);
        toast('रिकॉर्ड हटाया गया।');
        await renderConsultations(page);
      } catch (err) { showError(err); }
    });
  });
}

async function renderReportStudio(page) {
  const charts = await window.astroAPI.listCharts();
  state.charts = charts;
  const selId = state.activeChartId || charts[0]?.id || null;
  if (selId) {
    resetChartScopedState(selId);
    try {
      const selRec = await window.astroAPI.getChart({ chartId: selId });
      if (state.activeChartId === selId && selRec?.chart) await ensureChartAnalysisLoaded(selRec);
    } catch (_) {}
  }

  page.innerHTML = window.Phase5Views.renderReportStudioPage(charts, selId);

  const form = $('#reportStudioForm');
  if (form) {
    try {
      const savedBrand = window.TsjReportPreviewModal?.loadSavedBranding?.();
      if (savedBrand) {
        const setVal = (sel, v) => { const el = form.querySelector(sel); if (el && v) el.value = v; };
        setVal('input[name="brandTitle"]', savedBrand.brandTitle);
        setVal('input[name="brandSub"]', savedBrand.brandSub);
        setVal('input[name="brandPhone"]', savedBrand.brandPhone);
        setVal('input[name="brandAddress"]', savedBrand.brandAddress);
        setVal('textarea[name="customNote"]', savedBrand.customNote);
        if (savedBrand.brandPhone) state.brandPhone = savedBrand.brandPhone;
        if (savedBrand.panditPhoto && !state.panditPhoto) {
          state.panditPhoto = savedBrand.panditPhoto;
          const prev = form.querySelector('#reportBrandPhotoPreview');
          if (prev) { if (prev.tagName === 'IMG') { prev.src = state.panditPhoto; prev.style.display = 'block'; } else { prev.innerHTML = `<img src="${state.panditPhoto}" alt="preview" style="max-height:54px;border-radius:6px">`; } }
          const clrBtn = form.querySelector('#clearBrandPhotoBtn');
          if (clrBtn) clrBtn.style.display = 'inline-flex';
        }
        if (savedBrand.panditQr && !state.panditQr) state.panditQr = savedBrand.panditQr;
      }
    } catch (_) {}
    // Inject Presets, includeFaladesh, and Pandit Photo/QR controls if phase5-views did not render them
    if (!form.querySelector('[data-report-preset]') && window.ReportTemplates?.REPORT_PRESETS) {
      const presets = Object.values(window.ReportTemplates.REPORT_PRESETS);
      const presetCard = document.createElement('section');
      presetCard.className = 'surface-card form-section';
      presetCard.innerHTML = `
        <div class="section-title"><span class="section-num">★</span><div><h2>रिपोर्ट टेम्पलेट प्रीसेट (5 Formats)</h2><p>एक क्लिक में WhatsApp 2-पेज, संपूर्ण जीवन, धन-करियर, विवाह या स्वास्थ्य रिपोर्ट चुनें</p></div></div>
        <div class="studio-tabs" style="flex-wrap:wrap;gap:8px">
          ${presets.map(p => `<button type="button" class="studio-tab ${state.selectedReportPreset === p.id ? 'active' : ''}" data-report-preset="${esc(p.id)}" title="${esc(p.subtitleHi)}">${esc(p.titleHi)}</button>`).join('')}
        </div>
        <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;align-items:center">
          <label class="check-card" style="margin:0"><input type="checkbox" id="includeFaladeshChk" name="includeFaladesh" ${state.includeFaladesh ? 'checked' : ''}><span><strong>शास्त्रीय फलादेश एवं द्वादश भाव निचोड़ जोड़ें</strong><small>BPHS, फलदीपिका व संज्ञा विचार आधारित सारांश</small></span></label>
          <label class="field"><span>WhatsApp / संपर्क नंबर</span><input name="brandPhone" value="${esc(state.brandPhone)}"></label>
          <label class="field"><span>पंडित जी फोटो (वैकल्पिक)</span><input type="file" id="panditPhotoInput" accept="image/*"></label>
          <label class="field"><span>भुगतान / WhatsApp QR कोड</span><input type="file" id="panditQrInput" accept="image/*"></label>
        </div>
      `;
      const leftCol = form.querySelector('div') || form;
      leftCol.insertBefore(presetCard, leftCol.firstChild);
    }

    form.querySelectorAll('[data-report-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-report-preset') || 'complete_life';
        state.selectedReportPreset = pid;
        const hiddenInp = form.querySelector('#reportPresetInput');
        if (hiddenInp) hiddenInp.value = pid;
        form.querySelectorAll('[data-report-preset]').forEach(b => b.classList.toggle('active', b === btn));
        const defs = window.ReportTemplates?.PRESET_SECTION_DEFAULTS?.[pid];
        if (defs) {
          for (const [k, v] of Object.entries(defs)) {
            const chk = form.querySelector(`input[name="${k}"]`);
            if (chk && chk.type === 'checkbox') chk.checked = Boolean(v);
          }
        }
      });
    });

    const wireImageInput = (inputEl, targetKey, previewSel) => {
      if (!inputEl) return;
      inputEl.addEventListener('change', (ev) => {
        const file = ev.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          state[targetKey] = String(reader.result || '');
          const hiddenPhoto = form.querySelector('#reportBrandPhotoData');
          if (targetKey === 'panditPhoto' && hiddenPhoto) hiddenPhoto.value = state[targetKey];
          const prev = previewSel ? form.querySelector(previewSel) : null;
          if (prev) { if (prev.tagName === "IMG") { prev.src = state[targetKey]; prev.style.display = "block"; } else { prev.innerHTML = `<img src="${state[targetKey]}" alt="preview" style="max-height:54px;border-radius:6px">`; } }
          const clrBtn = form.querySelector('#clearBrandPhotoBtn'); if (targetKey === 'panditPhoto' && clrBtn) clrBtn.style.display = 'inline-flex';
          toast(targetKey === 'panditQr' ? 'QR कोड लोड हो गया।' : 'पंडित जी फोटो लोड हो गई।');
        };
        reader.readAsDataURL(file);
      });
    };
    wireImageInput(form.querySelector('#reportPanditPhotoInput') || form.querySelector('#panditPhotoInput'), 'panditPhoto', '#reportBrandPhotoPreview');
    wireImageInput(form.querySelector('#panditQrInput'), 'panditQr', null);
    form.querySelector('#clearBrandPhotoBtn')?.addEventListener('click', () => {
      state.panditPhoto = '';
      const hiddenPhoto = form.querySelector('#reportBrandPhotoData');
      if (hiddenPhoto) hiddenPhoto.value = '';
      const prev = form.querySelector('#reportBrandPhotoPreview');
      if (prev) { if (prev.tagName === "IMG") { prev.src = ""; prev.style.display = "none"; } else { prev.innerHTML = '<span style="font-size:11px;color:var(--ink-muted)">कोई फोटो नहीं</span>'; } }
      toast('ब्रांड फोटो हटा दी गई।');
    });

    const genBtn = form.querySelector('#generateReportPdfBtn') || form.querySelector('button[type="submit"]');
    if (genBtn && !form.querySelector('#previewReportHtmlBtn')) {
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.id = 'previewReportHtmlBtn';
      prevBtn.className = 'button button-quiet';
      prevBtn.textContent = '👁 लाइव प्रीव्यू देखें';
      genBtn.parentNode.insertBefore(prevBtn, genBtn);
      prevBtn.addEventListener('click', async () => {
        try {
          const fd = new FormData(form);
          const cid = fd.get('chartId') || state.activeChartId;
          const rec = await window.astroAPI.getChart({ chartId: cid });
          if (!rec?.chart) throw new Error('कृपया पहले कुंडली चुनें।');
          await ensureChartAnalysisLoaded(rec);
          const html = window.ReportTemplates?.buildCustomPdfHtml?.(rec, rec.chart, {
            presetId: state.selectedReportPreset || 'complete_life',
            brandTitle: fd.get('brandTitle'),
            brandSub: fd.get('brandSub'),
            brandPhone: fd.get('brandPhone') || state.brandPhone,
            brandAddress: fd.get('brandAddress') || '',
            panditPhoto: state.panditPhoto,
            qrCode: state.panditQr,
            customNote: fd.get('customNote'),
            secPanchang: fd.get('secPanchang') === 'on',
            secPlanets: fd.get('secPlanets') === 'on',
            secBhava: fd.get('secBhava') === 'on',
            secSudarshana: fd.get('secSudarshana') === 'on',
            secAshtakavarga: fd.get('secAshtakavarga') === 'on',
            secDasha: fd.get('secDasha') === 'on',
            secNichod: fd.get('includeFaladesh') !== null ? fd.get('includeFaladesh') === 'on' : state.includeFaladesh,
            sec12House: fd.get('includeFaladesh') !== null ? fd.get('includeFaladesh') === 'on' : state.includeFaladesh,
            editedFaladesh: window.TsjSingleFaladeshUi?.getEditedFaladeshForChart?.(rec.id) || null,
            brainData: { ...(state.brainData || {}), nichod: state.nichod || state.brainData?.nichod || null }
          }, { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate });
          if (html && window.TsjReportPreviewModal?.openPreviewModal) {
            window.TsjReportPreviewModal.openPreviewModal(html, {
              title: `${rec.display_name || 'कुंडली'} — रिपोर्ट प्रीव्यू`,
              onExportPdf: () => form.requestSubmit()
            });
          }
        } catch (err) { showError(err); }
      });
    }

    $('#reportChartSelect')?.addEventListener('change', async (e) => {
      const nextId = e.target.value;
      resetChartScopedState(nextId);
      try {
        const r = await window.astroAPI.getChart({ chartId: nextId });
        if (state.activeChartId === nextId && r?.chart) await ensureChartAnalysisLoaded(r);
      } catch (_) {}
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const chartId = fd.get('chartId');
      try {
        let rec = await window.astroAPI.getChart({ chartId });
        if (rec && (!rec.chart || !rec.chart.ashtakavarga || !rec.chart.yogas) && rec.latitude != null && rec.longitude != null) {
          await window.astroAPI.recalculateChart({ chartId: rec.id, clientId: rec.client_id });
          rec = await window.astroAPI.getChart({ chartId: rec.id });
        }
        if (!rec?.chart) throw new Error('इस कुंडली की गणना उपलब्ध नहीं है।');
        await ensureChartAnalysisLoaded(rec);

        const includeFaladesh = fd.get('includeFaladesh') !== null ? fd.get('includeFaladesh') === 'on' : state.includeFaladesh;
        const phoneVal = String(fd.get('brandPhone') || state.brandPhone || '').trim();
        if (phoneVal) {
          state.brandPhone = phoneVal;
          try {
          localStorage.setItem('astro_brand_phone', phoneVal);
          window.TsjReportPreviewModal?.saveBranding?.({
            brandTitle: String(fd.get('brandTitle') || ''),
            brandSub: String(fd.get('brandSub') || ''),
            brandPhone: phoneVal,
            brandAddress: String(fd.get('brandAddress') || ''),
            customNote: String(fd.get('customNote') || ''),
            panditPhoto: state.panditPhoto || '',
            panditQr: state.panditQr || ''
          });
        } catch (_) {}
        }

        const brainForPdf = {
          ...(state.brainData || {}),
          nichod: state.nichod || state.brainData?.nichod || null
        };

        let html = '';
        if (window.ReportTemplates && window.ReportTemplates.buildCustomPdfHtml) {
          html = window.ReportTemplates.buildCustomPdfHtml(rec, rec.chart, {
            presetId: state.selectedReportPreset || 'complete_life',
            brandTitle: fd.get('brandTitle'),
            brandSub: fd.get('brandSub'),
            brandPhone: state.brandPhone,
            brandAddress: fd.get('brandAddress') || '',
            editedFaladesh: window.TsjSingleFaladeshUi?.getEditedFaladeshForChart?.(rec.id) || null,
            panditPhoto: state.panditPhoto,
            qrCode: state.panditQr,
            customNote: fd.get('customNote'),
            secPanchang: fd.get('secPanchang') === 'on',
            secPlanets: fd.get('secPlanets') === 'on',
            secBhava: fd.get('secBhava') === 'on',
            secSudarshana: fd.get('secSudarshana') === 'on',
            secAshtakavarga: fd.get('secAshtakavarga') === 'on',
            secDasha: fd.get('secDasha') === 'on',
            secNichod: includeFaladesh,
            sec12House: includeFaladesh,
            brainData: brainForPdf
          }, { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate });
        } else {
          const baseHtml = window.StudioViews.buildPrintablePdfHtml(rec, rec.chart, {
            renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate
          });
          html = window.Phase5Views.appendPhase4PdfSections(baseHtml, rec, rec.chart, {
            brandTitle: fd.get('brandTitle'),
            brandSub: fd.get('brandSub'),
            customNote: fd.get('customNote'),
            secAshtakavarga: fd.get('secAshtakavarga') === 'on',
            brainData: brainForPdf
          });
        }
        const safeName = `${String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_Report.pdf`;
        const res = await window.astroAPI.exportChartPdf({ html, defaultFileName: safeName });
        if (!res?.canceled) toast(t('pdfSaved'));
      } catch (err) { showError(err); }
    });
  }
}


async function renderShabdKoshPage(page) {
  if (!state.shabdKoshTerms?.length) {
    const res = await window.astroAPI.listShabdKosh('');
    state.shabdKoshTerms = res?.terms || (window.ShabdKoshData?.SHABD_KOSH_TERMS) || [];
  }
  const activeChart = state.activeChartRecord?.chart || null;
  const draw = () => {
    page.innerHTML = `${pageHeading('वैदिक ज्योतिष शब्दकोश (36 मूल पारिभाषिक शब्द)', '5-स्तरीय व्याख्या · शास्त्रीय संदर्भ · वर्तमान कुंडली में सजीव उदाहरण')}
      <div id="shabdKoshHost">${window.ShabdKoshCasebookViews
        ? window.ShabdKoshCasebookViews.renderShabdKoshView({
            terms: state.shabdKoshTerms,
            query: state.shabdKoshQuery,
            selectedId: state.shabdKoshSelectedId,
            level: state.shabdKoshLevel,
            activeChart
          })
        : '<div class="empty-state">शब्दकोश मॉड्यूल लोड नहीं हुआ।</div>'}</div>`;
    const host = $('#shabdKoshHost');
    if (!host) return;
    const inp = host.querySelector('[data-shabd-search]');
    inp?.addEventListener('input', (ev) => {
      state.shabdKoshQuery = ev.target.value;
      draw();
      const el = page.querySelector('[data-shabd-search]');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });
    host.addEventListener('click', (ev) => {
      const sel = ev.target.closest('[data-shabd-select]');
      if (sel) { state.shabdKoshSelectedId = sel.getAttribute('data-shabd-select'); draw(); return; }
      const lvl = ev.target.closest('[data-shabd-level]');
      if (lvl) { state.shabdKoshLevel = lvl.getAttribute('data-shabd-level'); draw(); return; }
      const kw = ev.target.closest('[data-shabd-sutra-keyword]');
      if (kw) {
        state.questionCockpitState.searchQuery = kw.getAttribute('data-shabd-sutra-keyword') || '';
        state.studioTab = 'question-cockpit';
        setPage('kundli-workspace');
      }
    });
  };
  draw();
}

async function renderCasebookPage(page) {
  const sessions = await window.astroAPI.listCasebookSessions({});
  state.casebookSessions = Array.isArray(sessions) ? sessions : [];
  const activeClient = state.activeChartRecord ? { id: state.activeChartRecord.client_id, display_name: state.activeChartRecord.display_name } : null;
  const activeChart = state.activeChartRecord?.chart || null;
  const draw = () => {
    page.innerHTML = `${pageHeading('व्यक्तिगत केस-बुक व फलादेश सत्यापन', 'प्रश्न-आधारित सत्र, स्वीकृत फलादेश, वास्तविक घटना सत्यापन (Hit/Partial/Miss) एवं क्रॉस-चार्ट अनुसंधान')}
      <div id="casebookHost">${window.ShabdKoshCasebookViews
        ? window.ShabdKoshCasebookViews.renderCasebookView({
            sessions: state.casebookSessions,
            activeClient,
            activeChart,
            researchFilter: state.casebookFilter
          })
        : '<div class="empty-state">केस-बुक मॉड्यूल लोड नहीं हुआ।</div>'}</div>`;
    const host = $('#casebookHost');
    if (!host) return;
    host.querySelector('[data-casebook-filter-q]')?.addEventListener('input', (ev) => {
      state.casebookFilter.query = ev.target.value; draw();
    });
    host.querySelector('[data-casebook-filter-tag]')?.addEventListener('input', (ev) => {
      state.casebookFilter.tag = ev.target.value; draw();
    });
    host.querySelector('[data-casebook-filter-lagna]')?.addEventListener('change', (ev) => {
      state.casebookFilter.lagna = ev.target.value; draw();
    });
    host.querySelector('[data-casebook-filter-scope]')?.addEventListener('change', (ev) => {
      state.casebookFilter.scope = ev.target.value; draw();
    });
    host.addEventListener('click', (ev) => {
      const outBtn = ev.target.closest('[data-casebook-filter-outcome]');
      if (outBtn) { state.casebookFilter.outcome = outBtn.getAttribute('data-casebook-filter-outcome'); draw(); return; }
      if (ev.target.closest('[data-casebook-filter-reset]')) {
        state.casebookFilter = { query: '', tag: '', lagna: 'ALL', outcome: 'all', scope: 'all' }; draw(); return;
      }
      if (ev.target.closest('[data-casebook-new-session]')) {
        state.studioTab = 'question-cockpit'; setPage('kundli-workspace');
      }
    });
    host.addEventListener('submit', async (ev) => {
      const form = ev.target.closest('[data-casebook-outcome-form]');
      if (!form) return;
      ev.preventDefault();
      const sid = form.getAttribute('data-casebook-outcome-form');
      const outcomeStatus = form.querySelector('[name="outcome_status"]')?.value || 'pending';
      const outcomeDate = form.querySelector('[name="outcome_date"]')?.value || '';
      const outcomeNotes = form.querySelector('[name="outcome_notes"]')?.value || '';
      const r = await window.astroAPI.updateCasebookOutcome({ id: sid, outcomeStatus, outcomeDate, outcomeNotes });
      if (r?.error) { showError(r.error); return; }
      toast('सत्यापन परिणाम सुरक्षित हो गया।');
      await renderCasebookPage(page);
    });
  };
  draw();
}


async function renderSutraManagerPage(page) {
  const sm = state.sutraManagerState;
  const loadSutras = async () => {
    const res = await window.astroAPI.listSutraCatalog({
      query: sm.query,
      sourceFilter: sm.sourceFilter,
      statusFilter: sm.statusFilter,
      verifyFilter: sm.verifyFilter,
      limit: 120
    });
    if (res?.error) { showError(res.error); return; }
    sm.sutras = res?.sutras || [];
    sm.totalCount = res?.totalCount || sm.sutras.length;
    if (!sm.selectedId && sm.sutras.length) sm.selectedId = sm.sutras[0].sutra_id;
  };
  await loadSutras();
  const draw = () => {
    page.innerHTML = `${pageHeading('21-फ़ील्ड एकीकृत सूत्र मैनेजर', 'सभी 3,659+ सूत्रों की खोज, व्यक्तिगत नोट्स, सत्यापन स्थिति एवं नए सूत्र जोड़ने का पैनल')}
      <div id="sutraManagerHost">${window.SutraManagerView
        ? window.SutraManagerView.renderSutraManagerView(sm)
        : '<div class="empty-state">सूत्र मैनेजर मॉड्यूल लोड नहीं हुआ।</div>'}</div>`;
    const host = $('#sutraManagerHost');
    if (host && window.SutraManagerView?.bindSutraManagerEvents) {
      window.SutraManagerView.bindSutraManagerEvents(host, {
        onFilterChange: async (next) => {
          Object.assign(sm, next);
          await loadSutras();
          draw();
        },
        onSelect: (id) => { sm.selectedId = id; sm.showNewForm = false; draw(); },
        onToggleNewForm: (flag) => { sm.showNewForm = Boolean(flag); draw(); },
        onSaveSutra: async (sutraObj) => {
          const r = await window.astroAPI.saveSutraCatalogItem(sutraObj);
          if (r?.error) { showError(r.error); return; }
          sm.showNewForm = false;
          sm.selectedId = r.sutra_id;
          toast('सूत्र सफलतापूर्वक सेव हो गया।');
          await loadSutras();
          draw();
        },
        onExportJson: async () => {
          const r = await window.astroAPI.exportSutrasJson({});
          if (r?.error) { showError(r.error); return; }
          if (!r?.canceled) toast(`${r.count || ''} सूत्र JSON फ़ाइल में एक्सपोर्ट हो गए।`);
        }
      });
    }
  };
  draw();
}


function loadConsultLogsV1() {
  try {
    const raw = localStorage.getItem('tsj90_consult_logs_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) { return []; }
}
function saveConsultLogsV1(list) {
  try { localStorage.setItem('tsj90_consult_logs_v1', JSON.stringify(Array.isArray(list) ? list : [])); } catch (_) {}
}
function loadBrandingV1() {
  const defaults = {
    centerName: 'श्री जी ज्योतिष केंद्र',
    astrologerName: 'पं. अंकित शर्मा',
    phone: '7415176883',
    city: 'गुना (म.प्र.)',
    socialHandle: '@TekriSarkarJyotish',
    upiId: ''
  };
  try {
    const raw = localStorage.getItem('tsj90_branding_v1');
    if (!raw) return defaults;
    const p = JSON.parse(raw) || {};
    return {
      centerName: p.centerName || p.brandTitle || defaults.centerName,
      astrologerName: p.astrologerName || p.brandSub || defaults.astrologerName,
      phone: p.phone || p.brandPhone || defaults.phone,
      city: p.city || p.address || p.brandAddress || defaults.city,
      socialHandle: p.socialHandle || defaults.socialHandle,
      upiId: p.upiId || ''
    };
  } catch (_) { return defaults; }
}
function saveBrandingV1(data) {
  const payload = {
    centerName: String(data.centerName || '').trim() || 'श्री जी ज्योतिष केंद्र',
    astrologerName: String(data.astrologerName || '').trim() || 'पं. अंकित शर्मा',
    phone: String(data.phone || '').trim(),
    city: String(data.city || '').trim(),
    socialHandle: String(data.socialHandle || '').trim(),
    upiId: String(data.upiId || '').trim(),
    brandTitle: String(data.centerName || '').trim() || 'श्री जी ज्योतिष केंद्र',
    brandSub: String(data.astrologerName || '').trim() || 'पं. अंकित शर्मा',
    brandPhone: String(data.phone || '').trim(),
    brandAddress: String(data.city || '').trim(),
    address: String(data.city || '').trim(),
    updatedAt: new Date().toISOString()
  };
  try { localStorage.setItem('tsj90_branding_v1', JSON.stringify(payload)); } catch (_) {}
  try { localStorage.setItem('astro_app_brand_name', payload.centerName); } catch (_) {}
  state.brandPhone = payload.phone || state.brandPhone;
  if (typeof applyAppBrandName === 'function') applyAppBrandName(payload.centerName);
  return payload;
}
function mountCustomBrandingPanel(container) {
  if (!container || container.querySelector('#tsjBrandingPanel')) return;
  injectWave2DrikStyles();
  const b = loadBrandingV1();
  const sec = document.createElement('section');
  sec.className = 'tsj-branding-panel';
  sec.id = 'tsjBrandingPanel';
  sec.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
      <div>
        <h3 style="margin:0;font-size:17px;color:var(--kumkum,#7A1E1E)">🏷️ मेरी ब्रांडिंग (Custom Branding Settings)</h3>
        <span style="font-size:12px;color:var(--ink-muted)">यह विवरण WhatsApp कार्ड, उपाय प्रिंट, PDF रिपोर्ट और फॉलो-अप संदेशों में दिखेगा</span>
      </div>
    </div>
    <form id="tsjBrandingForm" class="form-grid two-col" style="gap:10px">
      <label class="field"><span>संस्थान / केंद्र का नाम</span><input id="brandCenterName" value="${esc(b.centerName)}" maxlength="120" placeholder="श्री जी ज्योतिष केंद्र"></label>
      <label class="field"><span>ज्योतिषी का नाम</span><input id="brandAstrologerName" value="${esc(b.astrologerName)}" maxlength="120" placeholder="पं. अंकित शर्मा"></label>
      <label class="field"><span>फ़ोन / WhatsApp नंबर</span><input id="brandPhone" value="${esc(b.phone)}" maxlength="30" placeholder="7415176883"></label>
      <label class="field"><span>शहर / पता</span><input id="brandCity" value="${esc(b.city)}" maxlength="160" placeholder="गुना (म.प्र.)"></label>
      <label class="field"><span>YouTube / Instagram हैंडल</span><input id="brandSocial" value="${esc(b.socialHandle)}" maxlength="100" placeholder="@TekriSarkarJyotish"></label>
      <label class="field"><span>UPI ID (दक्षिणा हेतु)</span><input id="brandUpi" value="${esc(b.upiId)}" maxlength="100" placeholder="name@upi"></label>
      <div class="full-span" style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">
        <button type="button" class="button small button-quiet" id="resetBrandingV1Btn">डिफ़ॉल्ट रीसेट</button>
        <button type="submit" class="button small button-primary" id="saveBrandingV1Btn">💾 ब्रांडिंग सेव करें</button>
      </div>
    </form>
  `;
  container.appendChild(sec);
  sec.querySelector('#tsjBrandingForm')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    saveBrandingV1({
      centerName: sec.querySelector('#brandCenterName')?.value,
      astrologerName: sec.querySelector('#brandAstrologerName')?.value,
      phone: sec.querySelector('#brandPhone')?.value,
      city: sec.querySelector('#brandCity')?.value,
      socialHandle: sec.querySelector('#brandSocial')?.value,
      upiId: sec.querySelector('#brandUpi')?.value
    });
    toast('मेरी ब्रांडिंग सेटिंग्स सेव हो गईं।');
  });
  sec.querySelector('#resetBrandingV1Btn')?.addEventListener('click', () => {
    try { localStorage.removeItem('tsj90_branding_v1'); } catch (_) {}
    const def = loadBrandingV1();
    sec.querySelector('#brandCenterName').value = def.centerName;
    sec.querySelector('#brandAstrologerName').value = def.astrologerName;
    sec.querySelector('#brandPhone').value = def.phone;
    sec.querySelector('#brandCity').value = def.city;
    sec.querySelector('#brandSocial').value = def.socialHandle;
    sec.querySelector('#brandUpi').value = def.upiId;
    toast('ब्रांडिंग डिफ़ॉल्ट पर रीसेट की गई।');
  });
}

async function renderSettings(page) {
  let s = {};
  try {
    s = (await window.astroAPI?.getSettings?.()) || {};
  } catch (err) {
    console.error('[Settings] getSettings failed, using defaults:', err);
  }
  const normalizedSettings = syncTsjSettingsCache(s);
  if (window.TsjSettingsCenter?.renderSettingsCenter) {
    window.TsjSettingsCenter.renderSettingsCenter(page, {
      settings: normalizedSettings,
      state,
      api: window.astroAPI,
      applyTheme,
      setLanguage,
      onSettingsSaved: (updated) => {
        const merged = syncTsjSettingsCache(updated || {});
        if (merged?.theme) { state.theme = merged.theme; }
        applyTheme();
        if (merged?.language && merged.language !== state.lang && typeof setLanguage === 'function') {
          setLanguage(merged.language, { skipRender: true });
        }
        if (typeof toast === 'function') toast('सेटिंग्स सफलतापूर्वक सेव हो गईं (Settings saved).');
      },
      onThemePreview: (previewTheme) => {
        state.theme = previewTheme;
        applyTheme();
      },
      onBack: () => { if (typeof setPage === 'function') setPage('dashboard'); },
    });
    mountCustomBrandingPanel(page);
    return;
  }
  const curAyan = s.default_ayanamsa || 'true_citra';
  const curNode = s.node_mode || 'true';

  page.innerHTML = `${pageHeading(t('settingsTitle'), t('settingsSub'))}
    <section class="surface-card form-section"><div class="section-title"><span class="section-num">01</span><div><h2>${t('generalSettings')}</h2><p>Personal desktop experience</p></div></div>
      <div class="setting-row"><div class="setting-info"><strong>${t('language')}</strong><span>हिंदी default · English optional</span></div><div class="setting-control"><select id="setLanguage"><option value="hi" ${s.language==='hi'?'selected':''}>हिंदी</option><option value="en" ${s.language==='en'?'selected':''}>English</option></select></div></div>
      <div class="setting-row"><div class="setting-info"><strong>${t('theme')}</strong><span>Workspace appearance</span></div><div class="setting-control"><select id="setTheme"><option value="parashara" ${s.theme==='parashara'?'selected':''}>पाराशर क्लासिक (Parashara Classic)</option><option value="dark" ${s.theme==='dark'?'selected':''}>${t('dark')}</option><option value="light" ${s.theme==='light'?'selected':''}>${t('light')}</option></select></div></div>
    </section>
    <section class="surface-card form-section"><div class="section-title"><span class="section-num">02</span><div><h2>${t('calculationSettings')}</h2><p>${t('calculationSub')}</p></div></div>
      <div class="setting-row"><div class="setting-info"><strong>${t('ayanamsa')}</strong><span>${t('ayanamsaHint')}</span></div><div class="setting-control"><select id="setAyanamsa"><option value="true_citra" ${curAyan==='true_citra'?'selected':''}>शुद्ध चित्रपक्षीय (True Citra)</option><option value="lahiri" ${curAyan==='lahiri'?'selected':''}>लहरी (Lahiri / Chitrapaksha)</option><option value="raman" ${curAyan==='raman'?'selected':''}>B.V. Raman</option><option value="kp" ${curAyan==='kp'?'selected':''}>KP</option><option value="yukteshwar" ${curAyan==='yukteshwar'?'selected':''}>Sri Yukteshwar</option><option value="fagan_bradley" ${curAyan==='fagan_bradley'?'selected':''}>Fagan–Bradley</option></select></div></div>
      <div class="setting-row"><div class="setting-info"><strong>${t('nodeMode')}</strong><span>${t('nodeModeHint')}</span></div><div class="setting-control"><select id="setNodeMode"><option value="true" ${curNode==='true'?'selected':''}>${t('nodeTrue')}</option><option value="mean" ${curNode==='mean'?'selected':''}>${t('nodeMean')}</option></select></div></div>
      <div class="setting-row"><div class="setting-info"><strong>${t('zodiac')}</strong><span>Sidereal is the normal Vedic default.</span></div><div class="setting-control"><select id="setZodiac"><option value="sidereal" ${s.zodiac_mode==='sidereal'?'selected':''}>${t('sidereal')}</option><option value="tropical" ${s.zodiac_mode==='tropical'?'selected':''}>${t('tropical')}</option></select></div></div>
      <div class="setting-row"><div class="setting-info"><strong>${t('houseSystem')}</strong><span>House calculation convention</span></div><div class="setting-control"><select id="setHouse"><option value="whole_sign" ${s.house_system==='whole_sign'?'selected':''}>${t('wholeSign')}</option><option value="equal" ${s.house_system==='equal'?'selected':''}>${t('equal')}</option><option value="placidus" ${s.house_system==='placidus'?'selected':''}>${t('placidus')}</option><option value="koch" ${s.house_system==='koch'?'selected':''}>${t('koch')}</option><option value="sripati" ${s.house_system==='sripati'?'selected':''}>${t('sripati')}</option></select></div></div>
      <div class="setting-row"><div class="setting-info"><strong>${t('timezoneSetting')}</strong><span>${t('timezoneHint')}</span></div><div class="setting-control"><input id="setTimezone" value="${esc(s.default_timezone || 'Asia/Kolkata')}" maxlength="80"></div></div>
      <div style="display:flex;justify-content:flex-end;margin-top:16px"><button class="button button-primary" id="saveSettings">${t('saveSettings')}</button></div>
    </section>
    <section class="surface-card form-section"><div class="section-title"><span class="section-num">03</span><div><h2>${t('backupSettings')}</h2><p>${t('backupText')}</p></div></div><div class="heading-actions"><button class="button button-primary" id="exportBackup">⇩ ${t('exportBackup')}</button><button class="button button-quiet" id="restoreBackup">↥ ${t('restoreBackup')}</button><button class="button button-quiet" id="verifyDbIntegrityBtn">✓ डेटाबेस Integrity जाँच</button></div></section>
    <section class="surface-card form-section"><div class="section-title"><span class="section-num">04</span><div><h2>सुरक्षा, ऐप PIN व ऑनलाइन AI कुंजी</h2><p>वैकल्पिक ऐप PIN लॉक और एन्क्रिप्टेड ऑनलाइन AI API Key (डिफ़ॉल्ट रूप से सब कुछ 100% ऑफ़लाइन)</p></div></div>
      <div class="setting-row"><div class="setting-info"><strong>ऐप PIN लॉक (4–12 अंक)</strong><span>डेटाबेस में scrypt हैश के साथ सुरक्षित</span></div><div class="setting-control" style="display:flex;gap:8px"><input id="setAppPinInput" type="password" placeholder="नया PIN" maxlength="16" style="max-width:140px"><button class="button small button-primary" id="saveAppPinBtn">PIN सेव</button><button class="button small button-quiet" id="clearAppPinBtn">PIN हटाएँ</button></div></div>
      <div class="setting-row"><div class="setting-info"><strong>ऑनलाइन AI API Key (वैकल्पिक)</strong><span>Electron safeStorage में एन्क्रिप्टेड; PII गोपनीयता फ़िल्टर डिफ़ॉल्ट सक्रिय</span></div><div class="setting-control" style="display:flex;gap:8px"><select id="aiProviderSelect" style="max-width:120px"><option value="gemini">Gemini</option><option value="openai">OpenAI</option><option value="anthropic">Anthropic</option></select><input id="aiApiKeyInput" type="password" placeholder="API Key पेस्ट करें" style="max-width:180px"><button class="button small button-primary" id="saveAiKeyBtn">कुंजी सेव</button></div></div>
    </section>`;

  $('#saveSettings').addEventListener('click', async () => {
    try {
      const updates = {
        language: $('#setLanguage').value,
        theme: $('#setTheme').value,
        default_ayanamsa: $('#setAyanamsa').value,
        node_mode: $('#setNodeMode').value,
        zodiac_mode: $('#setZodiac').value,
        house_system: $('#setHouse').value,
        default_timezone: $('#setTimezone').value.trim()
      };
      const saved = await window.astroAPI.saveSettings(updates);
      syncTsjSettingsCache(saved);
      state.theme = state.settings.theme; applyTheme();
      setLanguage(state.settings.language);
      toast(t('settingsSaved'));
    } catch (err) { showError(err); }
  });
  $('#exportBackup').addEventListener('click', async () => { try { const r = await window.astroAPI.exportBackup(); if (r && !r.canceled) { try { localStorage.setItem('tsj_last_backup_at', new Date().toISOString()); } catch (_) {} toast(t('backupDone')); } } catch (err) { showError(err); } });
  $('#restoreBackup').addEventListener('click', async () => { if (!(await window.tsjConfirmDialog(t('restoreConfirm'), 'बैकअप रीस्टोर'))) return; try { const r = await window.astroAPI.restoreBackup(); if (r.restored) { toast(t('restoreDone')); await renderSettings(page); } } catch (err) { showError(err); } });
  $('#verifyDbIntegrityBtn')?.addEventListener('click', async () => { try { const r = await window.astroAPI.verifyDbIntegrity(); toast(r?.ok ? 'डेटाबेस Integrity Check: 100% सुरक्षित (OK)' : 'चेतावनी: ' + JSON.stringify(r), !r?.ok); } catch (err) { showError(err); } });
  $('#saveAppPinBtn')?.addEventListener('click', async () => { const p = $('#setAppPinInput')?.value?.trim(); if (!p || p.length < 4) { toast('कम से कम 4 अंकों का PIN दर्ज करें।', true); return; } const r = await window.astroAPI.setAppPin(p); if (r?.error) showError(r.error); else { $('#setAppPinInput').value = ''; toast('ऐप PIN सफलतापूर्वक सेव हो गया।'); } });
  $('#clearAppPinBtn')?.addEventListener('click', async () => { await window.astroAPI.clearAppPin(); toast('ऐप PIN हटा दिया गया।'); });
  $('#saveAiKeyBtn')?.addEventListener('click', async () => { const provider = $('#aiProviderSelect')?.value || 'gemini'; const apiKey = $('#aiApiKeyInput')?.value?.trim(); if (!apiKey) { toast('API Key दर्ज करें।', true); return; } const r = await window.astroAPI.saveAiApiKey({ provider, apiKey }); if (r?.error) showError(r.error); else { $('#aiApiKeyInput').value = ''; toast(`${provider.toUpperCase()} API Key एन्क्रिप्टेड रूप में सेव हो गई।`); } });
  const loadAudit = async () => {
    const host = $('#settingsAuditLogHost');
    if (!host || !window.SecurityAuditViews?.renderAuditLogSection) return;
    try {
      const logs = await window.astroAPI.listAuditLog(30);
      host.innerHTML = window.SecurityAuditViews.renderAuditLogSection(logs || []);
      host.querySelector('#refreshAuditLogBtn')?.addEventListener('click', loadAudit);
    } catch (_) {}
  };
  loadAudit();
  mountCustomBrandingPanel(page);
}

const COMING = {
  research:{title:'researchPageTitle',sub:'researchPageSub',icon:'✧',cards:[['Parashari Yogas','राजयोग, धनयोग, विपरीत राजयोग और पंचमहापुरुष योग।'],['Jaimini Research','अरूढ़ लग्न, करकाम्श एवं चर दशा।'],['Ashtakavarga','भिन्नाष्टकवर्ग, सर्वाष्टकवर्ग एवं कक्ष्या विश्लेषण।']]},
  matching:{title:'matchingTitle',sub:'matchingSub',icon:'♡',cards:[['Ashtakoota','वर्ण, वश्य, तारा, योनि, मैत्री, गण, भकूट और नाड़ी।'],['Mangal Dosha','मंगल की स्थिति और पारंपरिक दोष-भंग।'],['Navamsha Comparison','D9 और सप्तम भाव का तुलनात्मक अध्ययन।']]},
  granth:{title:'granthTitle',sub:'granthSub',icon:'▤',cards:[['Brihat Parashara Hora Shastra','मूल श्लोक, अध्याय, भावार्थ और संदर्भ।'],['Phaladeepika','योग, दशाफल और जातक फल के शास्त्रीय संदर्भ।'],['Jaimini Sutras & More','ग्रंथ सूची, स्रोत सत्यापन और विषय आधारित खोज।']]},
  consultations:{title:'consultTitle',sub:'consultSub',icon:'◫',cards:[['Consultation Notes','हर जातक की परामर्श हिस्ट्री और निजी नोट्स।'],['Appointments','अपॉइंटमेंट कैलेंडर और फॉलो-अप।'],['Fees & Receipts','फीस, पेमेंट स्टेटस और रसीदें।']]}
};
function renderComingSoon(page, key) {
  const conf = COMING[key] || COMING.research;
  page.innerHTML = `${pageHeading(t(conf.title), t(conf.sub))}<div class="section-warning">◈ ${t('comingSoon')} <strong>— ${t('soon')}</strong></div><div class="coming-grid">${conf.cards.map(c => `<section class="surface-card coming-card"><div class="coming-icon">${conf.icon}</div><h3>${esc(c[0])}</h3><p>${esc(c[1])}</p><span class="pill-soon">${t('soon')}</span></section>`).join('')}</div>`;
}

function openClientDialog(client = null) {
  state.editingClient = client;
  const dialog = $('#clientDialog');
  const form = $('#clientForm');
  form.reset();
  form.elements.id.value = client?.id || '';
  form.elements.displayName.value = client?.display_name || '';
  form.elements.phone.value = client?.phone || '';
  form.elements.email.value = client?.email || '';
  form.elements.gender.value = client?.gender || '';
  form.elements.tags.value = (client?.tags || []).join(', ');
  form.elements.notes.value = client?.notes || '';
  $('#clientDialogTitle').textContent = client ? t('editClient') : t('newClient');
  dialog.showModal();
}

$('#clientForm').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.currentTarget;
  const payload = {
    id: f.elements.id.value || undefined,
    displayName: f.elements.displayName.value,
    phone: f.elements.phone.value,
    email: f.elements.email.value,
    gender: f.elements.gender.value,
    tags: f.elements.tags.value.split(',').map(x => x.trim()).filter(Boolean),
    notes: f.elements.notes.value
  };
  try {
    await window.astroAPI.saveClient(payload);
    $('#clientDialog').close();
    toast(t('profileSaved'));
    state.search = '';
    if (state.page === 'clients') await renderClients($('#pageContainer'));
    else setPage('clients');
  } catch (err) { showError(err); }
});

$('#navigation').addEventListener('click', e => { const button = e.target.closest('[data-page]'); if (button) setPage(button.dataset.page); });
$('#pageContainer').addEventListener('change', e => {
  const falChk = e.target.closest('#includeFaladeshChk, [name="includeFaladesh"]');
  if (falChk) {
    state.includeFaladesh = Boolean(falChk.checked);
    return;
  }
  const photoInp = e.target.closest('#panditPhotoInput, [data-upload-pandit-photo]');
  if (photoInp && photoInp.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      state.panditPhoto = String(reader.result || '');
      try { localStorage.setItem('astro_pandit_photo', state.panditPhoto); } catch (_) {}
      toast('पंडित जी का फोटो सेव हो गया।');
    };
    reader.readAsDataURL(photoInp.files[0]);
    return;
  }
  const qrInp = e.target.closest('#panditQrInput, [data-upload-pandit-qr]');
  if (qrInp && qrInp.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      state.panditQr = String(reader.result || '');
      try { localStorage.setItem('astro_pandit_qr', state.panditQr); } catch (_) {}
      toast('QR कोड सेव हो गया।');
    };
    reader.readAsDataURL(qrInp.files[0]);
  }
});

$('#pageContainer').addEventListener('click', async e => {
  const presetBtn = e.target.closest('[data-report-preset]');
  if (presetBtn) {
    const pid = presetBtn.dataset.reportPreset;
    state.selectedReportPreset = pid;
    $$('[data-report-preset]').forEach(b => b.classList.toggle('active', b.dataset.reportPreset === pid));
    const preset = window.ReportTemplates?.REPORT_PRESETS?.[pid];
    if (preset?.defaults) {
      for (const [k, v] of Object.entries(preset.defaults)) {
        const cb = document.querySelector(`#reportStudioForm input[name="${k}"]`);
        if (cb) cb.checked = Boolean(v);
      }
      if (typeof preset.defaults.secNichod === 'boolean') {
        state.includeFaladesh = preset.defaults.secNichod;
        const falCb = $('#includeFaladeshChk') || document.querySelector('#reportStudioForm input[name="includeFaladesh"]');
        if (falCb) falCb.checked = state.includeFaladesh;
      }
    }
    return;
  }
  const vivahFilterBtn = e.target.closest('[data-vivah-filter]');
  if (vivahFilterBtn) {
    state.vivahFilter = vivahFilterBtn.dataset.vivahFilter || 'all';
    if (!vivahFilterBtn.closest('#vivahMuhuratSection')) {
      await renderKundliMatching($('#pageContainer'));
    }
    return;
  }
  const delChartBtn = e.target.closest('[data-delete-chart]');
  if (delChartBtn) {
    if (!(await window.tsjConfirmDialog('क्या यह कुंडली रिकॉर्ड हटाना है?', 'कुंडली हटाएँ'))) return;
    try {
      const cid = delChartBtn.dataset.deleteChart;
      const r = await window.astroAPI.deleteChart({ chartId: cid });
      if (r?.error) throw new Error(r.error);
      if (state.activeChartId === cid) { resetChartScopedState(null); state.activeChartRecord = null; }
      toast('कुंडली रिकॉर्ड हटाया गया।');
      state.charts = (state.charts || []).filter(c => String(c.id) !== String(cid));
      await renderPage();
      syncPlRibbonActive();
    } catch (err) { showError(err); }
    return;
  }
  const openBtn = e.target.closest('[data-open-client]');
  if (openBtn) {
    await openClientInStudio(openBtn.dataset.openClient, openBtn.dataset.openChart || null);
    return;
  }
  const go = e.target.closest('[data-go]'); if (go) { setPage(go.dataset.go); return; }
  if (e.target.closest('[data-add-client]')) { openClientDialog(); return; }
  const edit = e.target.closest('[data-edit-client]');
  if (edit) { const client = state.clients.find(c => c.id === edit.dataset.editClient); if (client) openClientDialog(client); return; }
  const archive = e.target.closest('[data-archive-client]');
  if (archive) {
    if (!(await window.tsjConfirmDialog(t('confirmArchive'), 'आर्काइव पुष्टि'))) return;
    try { await window.astroAPI.archiveClient(archive.dataset.archiveClient); toast(t('archived')); await renderClients($('#pageContainer')); } catch (err) { showError(err); }
  }
});
$$('[data-close-dialog]').forEach(el => el.addEventListener('click', () => $('#clientDialog').close()));
$('#clientDialog').addEventListener('click', e => { if (e.target === $('#clientDialog')) $('#clientDialog').close(); });
$('#langToggle')?.addEventListener('click', async () => {
  const lang = state.lang === 'hi' ? 'en' : 'hi';
  try {
    const saved = await window.astroAPI.saveSettings({ language: lang });
    syncTsjSettingsCache(Object.assign({}, saved || {}, { language: lang }));
    setLanguage(lang);
  } catch (err) { showError(err); }
});
$('#themeToggle')?.addEventListener('click', async () => {
  const order = ['parashara', 'dark', 'light', 'system'];
  const nextIdx = (order.indexOf(state.theme) + 1) % order.length;
  const theme = order[nextIdx];
  try {
    state.theme = theme;
    syncTsjSettingsCache({ theme });
    applyTheme();
    if (window.astroAPI?.saveSettings) {
      const saved = await window.astroAPI.saveSettings({ theme });
      syncTsjSettingsCache(Object.assign({}, saved || {}, { theme }));
    }
    await renderPage();
  } catch (err) { showError(err); }
});
$('button.top-avatar')?.addEventListener('click', () => setPage('settings'));
const profileChipEl = $('.profile-chip');
if (profileChipEl) {
  profileChipEl.style.cursor = 'pointer';
  profileChipEl.addEventListener('click', () => setPage('settings'));
  profileChipEl.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setPage('settings'); }
  });
}
$('#sidebarToggle')?.addEventListener('click', () => document.body.classList.toggle('sidebar-collapsed'));
$('#openXmlTopBtn')?.addEventListener('click', openXmlChartDialog);
function applyPlWorkstationMode(enabled) {
  document.body.classList.toggle('pl-workstation-mode', Boolean(enabled));
  const btn = $('#plModeToggle');
  if (btn) {
    btn.classList.toggle('active', Boolean(enabled));
    btn.textContent = enabled ? '☰ साइडबार' : '⊞ PL मोड';
  }
}

function syncPlRibbonActive() {
  $$('.pl-rib-btn[data-pl-nav]').forEach(b => {
    b.classList.toggle('active', state.page === b.dataset.plNav);
  });
  $$('.pl-rib-btn[data-pl-tab]').forEach(b => {
    b.classList.toggle('active', state.page === 'kundli-workspace' && state.studioTab === b.dataset.plTab);
  });
}

$('#plModeToggle')?.addEventListener('click', () => {
  const next = !document.body.classList.contains('pl-workstation-mode');
  try { localStorage.setItem('astro_pl_mode', next ? '1' : '0'); } catch (_) {}
  applyPlWorkstationMode(next);
  if (next && state.page === 'dashboard' && state.charts?.length) {
    state.studioTab = 'parashara';
    setPage('kundli-workspace');
  }
});

$('#plRibbon')?.addEventListener('click', async (e) => {
  const navBtn = e.target.closest('[data-pl-nav]');
  if (navBtn) {
    setPage(navBtn.dataset.plNav);
    syncPlRibbonActive();
    return;
  }
  const tabBtn = e.target.closest('[data-pl-tab]');
  if (tabBtn) {
    state.studioMode = 'full';
    state.studioTab = tabBtn.dataset.plTab;
    if (state.page !== 'kundli-workspace') {
      setPage('kundli-workspace');
    } else {
      await renderWorkspace($('#pageContainer'));
    }
    syncPlRibbonActive();
    return;
  }
  if (e.target.closest('#plRibbonPdfBtn')) {
    await exportClassicBrihatPdf();
  }
});

async function exportClassicBrihatPdf(targetRec = null) {
  try {
    let rec = targetRec || state.activeChartRecord;
    if (!rec || !rec.chart) {
      if (!state.charts?.length) state.charts = (await window.astroAPI.listCharts()) || [];
      if (state.charts?.[0]?.id) {
        rec = await window.astroAPI.getChart({ chartId: state.charts[0].id });
        resetChartScopedState(rec?.id || null);
        state.activeChartRecord = rec || null;
      }
    }
    if (!rec?.chart) { toast('पहले कोई कुंडली खोलें या बनाएँ।', true); return; }
    toast('क्लासिक बृहत् कुंडली PDF तैयार हो रही है…');
    const classicData = await window.astroAPI.getClassicReportData({ chartId: rec.id, chart: rec.chart });
    if (classicData?.error) throw new Error(classicData.error);
    const html = window.ClassicPdfTemplate.buildClassicBrihatKundliHtml(rec, rec.chart, classicData, {
      renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate,
      brandName: 'श्री जी ज्योतिष केंद्र',
      brandPhone: state.brandPhone || '7415176883',
      panditPhoto: state.panditPhoto || '',
      panditQr: state.panditQr || ''
    });
    const safeName = `${String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_Classic_Brihat_Kundli.pdf`;
    const res = await window.astroAPI.exportChartPdf({ html, defaultFileName: safeName });
    if (res?.error) throw new Error(res.error);
    if (!res?.canceled) toast(t('pdfSaved'));
  } catch (err) { showError(err); }
}

document.addEventListener('keydown', (e) => {
  if (!toBool(window.__tsjSettings?.enableKeyboardShortcuts, true)) return;
  const key = String(e.key || '').toLowerCase();
  const tgt = e.target;
  const tag = String(tgt?.tagName || '').toUpperCase();
  const isTypingTarget = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(tgt?.isContentEditable);

  if (e.key === 'Escape') {
    let closedAny = false;
    $$('dialog[open]').forEach(dlg => { try { dlg.close(); closedAny = true; } catch (_) {} });
    const clientDlg = $('#clientDialog');
    if (clientDlg?.open) { try { clientDlg.close(); closedAny = true; } catch (_) {} }
    $$('.tsj-modal-overlay, .tsj-preview-overlay, .modal-backdrop, .tsj-modal-backdrop, .tsj-cem-overlay, .tsj-rpm-overlay').forEach(ov => {
      const closeBtn = ov.querySelector('[data-modal-close], [data-close-modal], .tsj-modal-close, .close-dialog');
      if (closeBtn) { closeBtn.click(); closedAny = true; }
      else { ov.remove(); closedAny = true; }
    });
    if (closedAny) e.preventDefault();
    return;
  }

  if ((e.ctrlKey || e.metaKey) && !e.altKey) {
    if (key === 'k') {
      e.preventDefault();
      const focusSearch = () => {
        const inp = $('#clientSearch');
        if (inp) { inp.focus(); inp.select?.(); return true; }
        return false;
      };
      if (state.page === 'clients' && focusSearch()) return;
      setPage('clients');
      setTimeout(() => { if (!focusSearch()) setTimeout(focusSearch, 180); }, 120);
      return;
    }
    if (key === 'p') {
      e.preventDefault();
      const pdfSelectors = ['#exportPdfBtn', '[data-action="print-pdf"]', '#vf3PrintPdfBtn', '#previewExportPdfBtn', '#vf3ExportPdfBtn', '#generateReportPdfBtn', '[data-print-pdf]'];
      const visibleBtn = pdfSelectors.map(sel => $(sel)).find(el => el && el.offsetParent !== null);
      if (visibleBtn) {
        visibleBtn.click();
      } else {
        window.print();
      }
      return;
    }
    if (isTypingTarget) return;
    if (key === 'n') {
      e.preventDefault();
      setPage('new-kundli');
      return;
    }
    if (key === 'o') {
      e.preventDefault();
      openXmlChartDialog();
      return;
    }
  }
});

document.addEventListener('click', (e) => {
  if (e.target.closest('#btnRenameApp')) {
    openRenameAppDialog();
  }
});

(async function init() {
  try {
    applyAppBrandName();
    const [settings, status] = await Promise.all([window.astroAPI.getSettings(), window.astroAPI.getStatus()]);
    const mergedSettings = syncTsjSettingsCache(settings);
    state.lang = mergedSettings.language || settings?.language || 'hi';
    state.theme = mergedSettings.theme || settings?.theme || 'parashara';
    applyTheme();
    setLanguage(state.lang, { skipRender: true });
    applyAppBrandName();
    $('#appVersion').textContent = `v${status.version} · ${status.phase || 'Phase 3'}`;
    if (window.SecurityAuditViews?.showPinLockModalIfNeeded) {
      await window.SecurityAuditViews.showPinLockModalIfNeeded(window.astroAPI);
    }
    const rawStart = mergedSettings.defaultStartupPage || 'dashboard';
    const mappedStart = rawStart === 'panchang' ? 'panchang-muhurta' : rawStart;
    const allowedStartPages = ['dashboard', 'clients', 'new-kundli', 'kundli-workspace', 'verified-faladesh', 'matching', 'panchang-muhurta', 'panchang', 'muhurat-finder', 'prashna', 'upay', 'lalkitab', 'numerology', 'whatsapp-card', 'backup', 'vastu', 'granth', 'reports', 'settings'];
    const startPage = allowedStartPages.includes(mappedStart) ? mappedStart : 'dashboard';
    setPage(startPage);
  } catch (err) {
    showError(err);
    $('#pageContainer').innerHTML = `<div class="empty-state"><div class="empty-symbol">!</div>${esc(err?.message || err)}</div>`;
  }
})();


// =====================================================================
// PARASHARA'S LIGHT 9.0 — 5-WORKSPACE SHELL & CTRL+K CONTROLLER
// =====================================================================
async function ensureAllSutrasLoaded() {
  if (Array.isArray(state.allSutras) && state.allSutras.length) return state.allSutras;
  try {
    const res = await window.astroAPI.listSutraCatalog({ limit: 5000 });
    const list = Array.isArray(res) ? res : (res?.items || res?.sutras || []);
    state.allSutras = list;
    return list;
  } catch (_) {
    state.allSutras = [];
    return [];
  }
}

function syncPl9Topbar(rec) {
  const badge = $('#pl9ClientBadge');
  if (badge) {
    if (rec && rec.chart) {
      const ch = rec.chart;
      const lagna = ch.lagna?.signHi || ch.lagna?.signEn || '—';
      const rashi = ch.planets?.Mo?.signHi || ch.planets?.Mo?.signEn || '—';
      badge.innerHTML = `
        <strong class="pl9-client-name">${esc(rec.display_name || 'जातक')}</strong>
        <span class="pl9-client-meta">${niceDate(rec.birth_date)} · ${esc(rec.birth_time || '')} · ${esc(rec.place_name || '')}</span>
        <span class="pl9-lagna-pill">लग्न: ${esc(lagna)}</span>
        <span class="pl9-rashi-pill">राशि: ${esc(rashi)}</span>
      `;
    } else {
      badge.innerHTML = '<strong class="pl9-client-name">कोई कुंडली चयनित नहीं</strong><span class="pl9-client-meta">+ New / Edit Chart या Clients से चुनें</span>';
    }
  }
  const pinCount = $('#pl9PinnedCount');
  if (pinCount) pinCount.textContent = String(state.pinnedRules.length);

  $$('.pl9-ws-tab[data-workspace]').forEach(btn => {
    const active = state.page === 'kundli-workspace' && state.activeWorkspace === btn.dataset.workspace;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
}

function togglePinnedRule(rule) {
  if (!rule) return;
  const rid = rule.id || rule.sutra_id || rule.titleHi || rule.headline;
  const idx = state.pinnedRules.findIndex(r => (r.id || r.sutra_id || r.titleHi || r.headline) === rid);
  if (idx >= 0) {
    state.pinnedRules.splice(idx, 1);
    toast('पिन हटाया गया।');
  } else {
    state.pinnedRules.push({ ...rule, id: rid });
    toast('📌 PDF Report Studio में पिन किया गया!');
  }
  syncPl9Topbar(state.activeChartRecord);
}

async function renderPl9Workspace(page) {
  const rec = state.activeChartRecord;
  if (!rec || !rec.chart) {
    syncPl9Topbar(rec);
    await renderWorkspace(page);
    return;
  }

  syncPl9Topbar(rec);
  const chart = rec.chart;
  const ws = state.activeWorkspace || 'cockpit';
  const helpers = { renderNorthIndianSvg, buildD1HouseData, buildVargaHouseData, fmtDashaDate, niceDate, planetColor };

  if (ws === 'cockpit' && window.ConsultationCockpit?.renderConsultationCockpit) {
    const sutras = await ensureAllSutrasLoaded();
    const pinnedIds = state.pinnedRules.map(r => r.id || r.sutra_id);
    const cockpitState = { ...state.cockpitState, sutras, pinnedIds };
    page.innerHTML = `<div id="pl9CockpitHost" style="height:100%;overflow:hidden">${window.ConsultationCockpit.renderConsultationCockpit(rec, chart, cockpitState, helpers)}</div>`;
    const host = $('#pl9CockpitHost');
    window.ConsultationCockpit.bindConsultationCockpitEvents(host, {
      rec,
      chart,
      state: cockpitState,
      helpers,
      onStateChange: (next) => {
        state.cockpitState = { ...state.cockpitState, ...next };
      },
      onTogglePin: (rule) => {
        togglePinnedRule(rule);
        renderPl9Workspace(page);
      },
      onRunBhavaSiddhi: async (domain) => {
        if (!window.astroAPI?.getBhavaSiddhi) return;
        const domainMap = { Marriage: 7, Wealth: 2, Career: 10, Children: 5, Health: 6, Education: 4, Legal: 6, All: 10 };
        const bhavaNum = domainMap[domain] || 10;
        toast('भाव सिद्धि काल की गणना हो रही है…');
        const res = await fetchBhavaSiddhiForChart(rec, { bhavaNum });
        if (res && !res.stale && !res.error && state.activeChartId === rec.id) {
          state.cockpitState.bhavaSiddhi = res;
          await renderPl9Workspace(page);
        }
      },
      onRerender: () => renderPl9Workspace(page)
    });
    return;
  }

  if (ws === 'vargas' && window.WorkspacesViews?.renderVargaGridWorkspace) {
    page.innerHTML = `<div id="pl9VargaHost" style="height:100%;overflow:hidden">${window.WorkspacesViews.renderVargaGridWorkspace(rec, chart, state.vargaGridState, helpers)}</div>`;
    window.WorkspacesViews.bindWorkspacesEvents($('#pl9VargaHost'), {
      rec, chart,
      vargaState: state.vargaGridState,
      onVargaStateChange: (next) => { state.vargaGridState = { ...state.vargaGridState, ...next }; renderPl9Workspace(page); }
    });
    return;
  }

  if (ws === 'dasha-gochar') {
    if (!state.gocharData || state.gocharChartId !== rec.id) {
      try {
        await fetchGocharForChart(rec, state.gocharDate, state.gocharTime);
      } catch (_) {}
    }
    if (window.GocharWheelsView?.renderFourWheelGocharView) {
      page.innerHTML = `<div id="fourWheelGocharHost" style="height:100%;overflow:hidden;padding:8px">${window.GocharWheelsView.renderFourWheelGocharView(rec, chart, state.gocharData, { date: state.gocharDate, time: state.gocharTime }, helpers)}</div>`;
      const fwHost = $('#fourWheelGocharHost');
      window.GocharWheelsView.bindFourWheelEvents(fwHost, {
        rec, natalChart: chart, initialDate: state.gocharDate, initialTime: state.gocharTime, helpers,
        onDateTimeChange: async ({ date, time }) => {
          if (date) state.gocharDate = date;
          if (time) state.gocharTime = time;
          try {
            return await fetchGocharForChart(rec, state.gocharDate, state.gocharTime);
          } catch (err) { showError(err); return null; }
        }
      });
      return;
    }
  }

  if (ws === 'shastra-yoga' && window.WorkspacesViews?.renderShastraYogaWorkspace) {
    const sutras = await ensureAllSutrasLoaded();
    const pinnedIds = state.pinnedRules.map(r => r.id || r.sutra_id);
    const syState = { ...state.shastraYogaState, sutras, pinnedIds };
    page.innerHTML = `<div id="pl9ShastraHost" style="height:100%;overflow:hidden">${window.WorkspacesViews.renderShastraYogaWorkspace(rec, chart, syState, helpers)}</div>`;
    window.WorkspacesViews.bindWorkspacesEvents($('#pl9ShastraHost'), {
      rec, chart, sutras,
      shastraState: syState,
      onShastraStateChange: (next) => { state.shastraYogaState = { ...state.shastraYogaState, ...next }; },
      onTogglePin: (rule) => { togglePinnedRule(rule); renderPl9Workspace(page); },
      onRunBhavaSiddhi: async (q) => {
        if (!window.astroAPI?.getBhavaSiddhi) return null;
        toast('36-माह भाव सिद्धि काल स्कैन हो रहा है…');
        const res = await fetchBhavaSiddhiForChart(rec, { question: q });
        if (res && !res.stale && !res.error && state.activeChartId === rec.id) {
          state.shastraYogaState.bhavaSiddhi = res;
          state.shastraYogaState.question = q;
          await renderPl9Workspace(page);
        }
        return res;
      },
      onRerender: () => renderPl9Workspace(page)
    });
    return;
  }

  if (ws === 'pdf-studio' && window.WorkspacesViews?.renderPinnedPdfStudioWorkspace) {
    const studioState = { ...state.pdfStudioState, pinnedRules: state.pinnedRules };
    page.innerHTML = `<div id="pl9PdfHost" style="height:100%;overflow:hidden">${window.WorkspacesViews.renderPinnedPdfStudioWorkspace(rec, chart, studioState, helpers)}</div>`;
    window.WorkspacesViews.bindWorkspacesEvents($('#pl9PdfHost'), {
      rec, chart,
      pdfState: studioState,
      onPdfStateChange: (next) => {
        if (Array.isArray(next.pinnedRules)) state.pinnedRules = next.pinnedRules;
        state.pdfStudioState = { ...state.pdfStudioState, ...next };
        syncPl9Topbar(rec);
      },
      onExportPinnedPdf: async (html) => {
        const safeName = `${String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_Consultation_Report.pdf`;
        const r = await window.astroAPI.exportChartPdf({ html, defaultFileName: safeName });
        if (r?.error) throw new Error(r.error);
        if (!r?.canceled) toast(t('pdfSaved'));
      },
      onExportWhatsAppPdf: async (summaryText) => {
        await ensureChartAnalysisLoaded(rec);
        const html = window.ReportTemplates.buildCustomPdfHtml(rec, chart, {
          presetId: 'whatsapp_2page', secPanchang: true, secPlanets: true, secDasha: true, secNichod: true,
          astrologerApproved: true, approvedFindings: summaryText || '', nichod: state.nichod || null
        }, helpers);
        const safeName = `${String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_WhatsApp_2Page.pdf`;
        const r = await window.astroAPI.exportChartPdf({ html, defaultFileName: safeName });
        if (r?.error) throw new Error(r.error);
        if (!r?.canceled) toast(t('pdfSaved'));
      },
      onExportClassicPdf: () => exportClassicBrihatPdf(rec),
      onToast: (msg, isErr) => toast(msg, isErr),
      onRerender: () => renderPl9Workspace(page)
    });
    return;
  }

  await renderWorkspace(page);
}

// Topbar 5-Workspace Switchers & Action Buttons
$$('.pl9-ws-tab[data-workspace]').forEach(btn => {
  btn.addEventListener('click', async () => {
    state.activeWorkspace = btn.dataset.workspace;
    if (state.page !== 'kundli-workspace') {
      state.page = 'kundli-workspace';
      syncNavActiveState();
    }
    await renderPl9Workspace($('#pageContainer'));
  });
});

$('#pl9NewEditChartBtn')?.addEventListener('click', () => setPage('new-kundli'));
$('#pl9ClientsBtn')?.addEventListener('click', () => setPage('clients'));
$('#pl9SettingsBtn')?.addEventListener('click', () => setPage('settings'));

// Ctrl+K Quick Search Modal
async function openQuickSearchModal() {
  const dlg = $('#quickSearchDialog');
  const inp = $('#quickSearchInput');
  const resEl = $('#quickSearchResults');
  if (!dlg || !inp || !resEl) return;
  const sutras = await ensureAllSutrasLoaded();
  const renderRes = (q) => {
    if (window.WorkspacesViews?.renderQuickSearchResults) {
      resEl.innerHTML = window.WorkspacesViews.renderQuickSearchResults(state.activeChartRecord, state.activeChartRecord?.chart, sutras, q);
    }
  };
  renderRes(inp.value || '');
  if (!dlg.open) dlg.showModal();
  inp.focus();
  inp.select();
  if (!inp.dataset.bound) {
    inp.dataset.bound = '1';
    inp.addEventListener('input', () => renderRes(inp.value));
    resEl.addEventListener('click', async (e) => {
      const pinBtn = e.target.closest('[data-qs-pin]');
      if (pinBtn) {
        const sid = pinBtn.getAttribute('data-qs-pin');
        const found = (state.allSutras || []).find(s => (s.id || s.sutra_id) === sid);
        if (found) togglePinnedRule(found);
        return;
      }
      const jump = e.target.closest('[data-qs-jump]');
      if (jump) {
        const kind = jump.getAttribute('data-qs-jump');
        const val = jump.getAttribute('data-qs-val');
        dlg.close();
        state.activeWorkspace = kind === 'sutra' ? 'shastra-yoga' : 'cockpit';
        if (kind === 'planet') state.cockpitState.selectedPlanet = val;
        if (kind === 'sutra') state.shastraYogaState.query = val || '';
        state.page = 'kundli-workspace';
        syncNavActiveState();
        await renderPl9Workspace($('#pageContainer'));
      }
    });
  }
}

$('#pl9QuickSearchBtn')?.addEventListener('click', openQuickSearchModal);
// Ctrl+K handled by unified global keydown listener above
$('#quickSearchDialog')?.addEventListener('click', (e) => {
  if (e.target === $('#quickSearchDialog')) $('#quickSearchDialog').close();
});


/* ===== PL 9.0 DUAL-WORKSPACE INTEGRATION (NON-DESTRUCTIVE TO SHREEJI MODE) ===== */
function syncDualWorkspaceMode(forcedMode) {
  const mode = forcedMode || window.Pl9CoreState?.getWorkspaceMode?.() || 'shreeji';
  const pageRoot = document.getElementById('pageContainer');
  const pl9Host = document.getElementById('pl9WorkspaceHost');
  const toggleHost = document.getElementById('dualWorkspaceToggleHost');
  if (toggleHost && window.Pl9DualBridge?.renderDualToggleBar) {
    window.Pl9DualBridge.renderDualToggleBar(toggleHost, (nextMode) => syncDualWorkspaceMode(nextMode));
  }
  if (!pageRoot || !pl9Host) return;
  if (mode === 'pl9') {
    if (!state.activeChartRecord && window.astroAPI?.listCharts) {
      window.astroAPI.listCharts().then(async (list) => {
        if (Array.isArray(list) && list.length && !state.activeChartRecord) {
          const full = await window.astroAPI.getChart({ chartId: list[0].id });
          if (full && full.chart) {
            state.activeChartId = full.id;
            state.activeChartRecord = full;
            try { window.Pl9DualBridge?.mount?.(pl9Host, buildPl9BridgeContext()); } catch (_) {}
          }
        }
      }).catch(() => {});
    }
    pageRoot.style.display = 'none';
    pl9Host.style.display = 'block';
    let rec = state.activeChartRecord || (state.charts || []).find(c => c.id === state.activeChartId) || (state.charts || [])[0] || null;
    if ((!rec || !rec.chart) && window.astroAPI?.listCharts && !syncDualWorkspaceMode._loading) {
      syncDualWorkspaceMode._loading = true;
      (async () => {
        try {
          if (!state.charts || !state.charts.length) state.charts = (await window.astroAPI.listCharts()) || [];
          const targetId = state.activeChartId || rec?.id || state.charts[0]?.id;
          if (targetId && window.astroAPI.getChart) {
            const full = await window.astroAPI.getChart({ chartId: targetId });
            if (full && full.chart) {
              state.activeChartId = full.id;
              state.activeChartRecord = full;
            }
          }
        } catch (err) { console.error('[PL9] Auto-load chart failed:', err); }
        finally {
          syncDualWorkspaceMode._loading = false;
          if (window.Pl9CoreState?.getWorkspaceMode?.() === 'pl9') syncDualWorkspaceMode('pl9');
        }
      })();
    }
    if (rec?.id) window.Pl9CoreState?.recordRecentPl9Chart?.({ id: rec.id, name: rec.display_name || rec.name || 'Chart', dob: rec.birth_date || '', tob: rec.birth_time || '', place: rec.birth_place || rec.place_name || '' });
    if (!state.allSutras && typeof ensureAllSutrasLoaded === 'function') {
      ensureAllSutrasLoaded().then(() => { if (window.Pl9CoreState?.getWorkspaceMode?.() === 'pl9') syncDualWorkspaceMode('pl9'); }).catch(err => console.error('[PL9] Sutra load error:', err));
    }
    window.Pl9DualBridge?.mountPl9Workspace?.(pl9Host, {
      rec,
      chart: rec?.chart || null,
      savedCharts: state.charts || [],
      allSutras: state.allSutras || [],
      allLessons: state.allGurujiLessons || [],
      gocharData: state.gocharChartId === rec?.id ? state.gocharData : null,
      onModeChange: (nextMode) => syncDualWorkspaceMode(nextMode),
    });
  } else {
    pl9Host.style.display = 'none';
    pageRoot.style.display = '';
  }
}

function renderMoreHubPage(page) {
  const cards = [
    { page: 'new-kundli', icon: '✦', title: 'नई कुंडली बनाएँ', sub: 'केवल 4 विवरण से तुरंत कुंडली' },
    { page: 'ai-astrologer', icon: '🤖', title: 'AI एस्ट्रोलॉजर (Helper-1)', sub: 'सेव कुंडली चुनकर सवाल पूछें व PDF सेव करें' },
    { page: 'clients', icon: '👥', title: 'जातक रिकॉर्ड', sub: 'सेव की गई सभी कुंडलियाँ व परामर्श' },
    { page: 'matching', icon: '💍', title: 'कुंडली मिलान (त्रिबल शुद्धि)', sub: 'अष्टकूट, नाड़ी व मंगल विचार' },
    { page: 'reports', icon: '📄', title: 'रिपोर्ट स्टूडियो (12 प्रीसेट)', sub: 'ब्रांडेड हिंदी PDF फलादेश' },
    { page: 'granth', icon: '📚', title: 'डिजिटल ग्रंथालय + PDF', sub: 'क्लासिक ग्रंथ व कस्टम PDF अपलोड' },
    { page: 'vastu', icon: '🧭', title: 'वास्तु शास्त्र + AI Vision', sub: '16-दिशा चक्र, पद व फोटो स्कैनर' },
    { page: 'numerology', icon: '🔢', title: 'वैदिक, दशा व मोबाइल अंक ज्योतिष', sub: 'मूलांक, भाग्यांक व मोबाइल पेयर' },
    { page: 'prashna', icon: '❓', title: 'प्रश्न कुंडली (1–108 / 249)', sub: 'तत्काल फलित प्रश्न विचार' },
    { page: 'backup', icon: '💾', title: 'डेटा बैकअप व रीस्टोर', sub: 'JSON एक्सपोर्ट व सुरक्षित रिकवरी' },
    { page: 'settings', icon: '⚙️', title: 'सेटिंग्स, ब्रांडिंग व Gemini Key', sub: 'अयनांश, भाव पद्धति व AI Key' }
  ];
  page.innerHTML = `
    <div style="max-width:960px;margin:0 auto;padding:6px 2px;">
      <div style="margin-bottom:14px;">
        <h2 style="margin:0;color:#7A1E1E;">☰ सभी प्रमुख मॉड्यूल व सेटिंग्स</h2>
        <p style="margin:4px 0 0;font-size:13px;color:#5a4332;">किसी भी अनुभाग को 1 टैप में खोलें</p>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
        ${cards.map(c => `
          <button type="button" class="surface-card" data-more-go="${esc(c.page)}" style="text-align:left;padding:14px;cursor:pointer;border:1px solid #d49a3a;background:#fffaf2;border-radius:12px;min-height:84px;display:flex;flex-direction:column;gap:4px;">
            <span style="font-size:22px;">${c.icon}</span>
            <strong style="font-size:14px;color:#7A1E1E;">${esc(c.title)}</strong>
            <span style="font-size:11.5px;color:#5a4332;">${esc(c.sub)}</span>
          </button>
        `).join('')}
      </div>
    </div>`;
  page.querySelectorAll('[data-more-go]').forEach(btn => {
    btn.addEventListener('click', () => setPage(btn.getAttribute('data-more-go')));
  });
}

function handleHardwareBackNavigation() {
  const openModal = document.querySelector('dialog[open], #tsjGeminiAiModal, #tsjPdfSaverModal');
  if (openModal) {
    if (typeof openModal.close === 'function') openModal.close();
    else openModal.remove();
    return true;
  }
  if (state.page && state.page !== 'dashboard') {
    setPage('dashboard');
    return true;
  }
  return false;
}

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') handleHardwareBackNavigation();
});

document.addEventListener('DOMContentLoaded', () => {
  try {
    if (window.Capacitor?.Plugins?.App?.addListener) {
      window.Capacitor.Plugins.App.addListener('backButton', () => {
        if (!handleHardwareBackNavigation()) {
          window.Capacitor.Plugins.App.exitApp?.();
        }
      });
    }
  } catch (_) {}
  const bnav = document.getElementById('tsjBottomNav');
  if (bnav) {
    bnav.addEventListener('click', (e) => {
      const btn = e.target.closest('.tsj-bnav-item[data-page]');
      if (!btn) return;
      setPage(btn.getAttribute('data-page'));
    });
  }
  document.getElementById('tsjMobileMenuBtn')?.addEventListener('click', () => {
    document.body.classList.toggle('tsj-mobile-nav-open');
  });
  document.getElementById('tsjMobileDrawerBackdrop')?.addEventListener('click', () => {
    document.body.classList.remove('tsj-mobile-nav-open');
  });
  syncNavActiveState();
  setTimeout(() => { try { syncDualWorkspaceMode(); } catch (err) { console.error('[PL9] Init error:', err); } }, 120);
});


// === TSJ 9.0 Final Verified Faladesh 3.0 Live Page Renderer & Sub-Navigation Helper ===
async function renderVerifiedFaladesh3Page(page) {
  let rec = state.activeChartRecord || null;
  if (!rec || !rec.chart) {
    try {
      if (!state.charts || !state.charts.length) state.charts = (await window.astroAPI?.listCharts?.()) || [];
      const cid = state.activeChartId || state.charts?.[0]?.id;
      if (cid && window.astroAPI?.getChart) {
        const full = await window.astroAPI.getChart({ chartId: cid });
        if (full && full.chart) {
          state.activeChartId = full.id;
          state.activeChartRecord = full;
          rec = full;
        }
      }
    } catch (_) {}
  }
  const chart = rec?.chart || null;
  if (!chart) {
    page.innerHTML = `<div class="surface-card" style="padding:24px;text-align:center">
      <h2 style="color:var(--kumkum,#7A1E1E);margin-top:0">✦ प्रमाणित फलादेश 3.0 (Verified Faladesh)</h2>
      <p>फलादेश देखने के लिए पहले <strong>जातक एवं कुंडली</strong> से कोई कुंडली चुनें या नई कुंडली बनाएँ।</p>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:14px">
        <button type="button" class="button" data-vf3-nav="clients">जातक रिकॉर्ड खोलें</button>
        <button type="button" class="button button-quiet" data-vf3-nav="new-kundli">+ नई कुंडली बनाएँ</button>
      </div>
    </div>`;
    page.querySelectorAll('[data-vf3-nav]').forEach(btn => {
      btn.addEventListener('click', () => setPage(btn.getAttribute('data-vf3-nav')));
    });
    return;
  }

  const faladeshMode = state.faladeshViewMode || 'clean_all';
  if (faladeshMode === 'clean_all') {
    let all12 = null;
    try {
      if (window.astroAPI?.evaluateBhavaSiddhiV2All) {
        const res = await window.astroAPI.evaluateBhavaSiddhiV2All({ chart, opts: { activeDasha: state.activeDasha || null, gocharData: state.gocharData || null } });
        if (res && res.ok && res.data) all12 = res.data;
      }
    } catch (_) {}
    if (!all12 && window.BhavaSiddhiV2Engine?.evaluateAll12Houses) {
      all12 = window.BhavaSiddhiV2Engine.evaluateAll12Houses(chart, { activeDasha: state.activeDasha || null, gocharData: state.gocharData || null });
    }
    const housesObj = (all12 && (all12.houses || all12)) || {};
    const lagnaHi = chart.lagna?.signHi || '—';
    const moP = chart.planets?.Mo || {};
    const rashiHi = moP.signHi || '—';
    const nakHi = moP.nakshatraHi ? `${moP.nakshatraHi} (चरण ${moP.pada || 1})` : '—';
    const mds = Array.isArray(chart.vimshottari?.mahadashas) ? chart.vimshottari.mahadashas : [];
    const nowMs = Date.now();
    const curMd = mds.find(m => Date.parse(m.startUtc || m.start) <= nowMs && nowMs < Date.parse(m.endUtc || m.end)) || mds[0];
    const yogas = Array.isArray(chart.yogas) ? chart.yogas : [];
    const houseNames = ['', '1. लग्न (स्वयं व स्वास्थ्य)', '2. धन व कुटुम्ब', '3. पराक्रम व भाई-बहन', '4. सुख, माता व वाहन', '5. संतान व शिक्षा', '6. रोग, ऋण व शत्रु', '7. विवाह व जीवनसाथी', '8. आयु व आकस्मिक घटना', '9. भाग्य व धर्म', '10. कर्म, नौकरी व व्यापार', '11. आय व लाभ', '12. व्यय व विदेश'];

    const houseCardsHtml = [1,2,3,4,5,6,7,8,9,10,11,12].map(h => {
      const hd = housesObj[h] || housesObj['h' + h] || {};
      const lines = []
        .concat(Array.isArray(hd.positivePoints) ? hd.positivePoints : [])
        .concat(Array.isArray(hd.cautionPoints) ? hd.cautionPoints : [])
        .concat(Array.isArray(hd.speakingPoints) ? hd.speakingPoints : []);
      const summary = hd.summaryHi || hd.verdictHi || (lines.length ? lines.slice(0, 3).join(' • ') : `${houseNames[h]} का विश्लेषण कुंडली के भाव स्वामी एवं ग्रह दृष्टि के अनुसार मध्यम-शुभ है।`);
      const score = hd.score != null ? ` (${Math.round(hd.score)}/100)` : '';
      return `<div class="surface-card" style="padding:12px;margin-bottom:10px;border-left:4px solid var(--tsj-accent,#b85d19)">
        <div style="font-weight:700;font-size:14px;margin-bottom:4px">${esc(houseNames[h])}${esc(score)}</div>
        <div style="font-size:13px;line-height:1.55">${esc(summary)}</div>
      </div>`;
    }).join('');

    const planetList = Object.entries(chart.planets || {}).map(([k, p]) => {
      if (!p || typeof p !== 'object') return '';
      return `<div style="padding:8px 10px;border:1px solid var(--tsj-border,rgba(0,0,0,0.1));border-radius:8px;font-size:12.5px">
        <strong>${esc(p.nameHi || k)}</strong>: ${esc(p.signHi || '')} (${esc(p.house || p.houseNumber || '—')}वां भाव) · ${esc(p.nakshatraHi || '')} ${p.retro ? '(वक्री)' : ''}
      </div>`;
    }).join('');

    const cleanHtml = `
      <div style="max-width:860px;margin:0 auto;display:grid;gap:12px;padding-bottom:24px">
        <div class="surface-card" style="padding:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <div>
            <h2 style="margin:0;font-size:18px">📜 संपूर्ण सरल फलादेश — ${esc(rec.display_name || 'जातक')}</h2>
            <div style="font-size:12px;opacity:.8">${esc(niceDate(rec.birth_date))} · ${esc(rec.birth_time || '')} · ${esc(rec.place_name || '')}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="button small button-primary" id="cleanFaladeshPdfBtn">📄 PDF सेव करें</button>
            <button type="button" class="button small button-quiet" id="cleanFaladeshWaBtn">📲 WhatsApp शेयर</button>
          </div>
        </div>

        <section class="surface-card" style="padding:14px">
          <h3 style="margin:0 0 8px;font-size:15px">1️⃣ मुख्य कुंडली सारांश</h3>
          <div style="font-size:13px;line-height:1.6">
            <strong>लग्न:</strong> ${esc(lagnaHi)} · <strong>चंद्र राशि:</strong> ${esc(rashiHi)} · <strong>नक्षत्र:</strong> ${esc(nakHi)}<br>
            <strong>मुख्य योग:</strong> ${yogas.length ? yogas.slice(0, 5).map(y => esc(y.nameHi || y.name || '')).join(', ') : 'लग्न व त्रिकोण स्वामी अनुसार सामान्य शुभ योग'}
          </div>
        </section>

        <section class="surface-card" style="padding:14px">
          <h3 style="margin:0 0 10px;font-size:15px">2️⃣ संपूर्ण भाव व ग्रह फलादेश (सभी 12 भाव व 9 ग्रह)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-bottom:12px">${planetList}</div>
          ${houseCardsHtml}
        </section>

        <section class="surface-card" style="padding:14px">
          <h3 style="margin:0 0 8px;font-size:15px">3️⃣ दशा एवं गोचर फलादेश</h3>
          <div style="font-size:13px;line-height:1.6">
            <strong>वर्तमान महादशा:</strong> ${esc(curMd ? (curMd.lordHi || curMd.lordCode || curMd.lord || '—') : '—')} ${curMd && (curMd.startUtc || curMd.start) ? `(${esc(String(curMd.startUtc || curMd.start).slice(0,10))} से ${esc(String(curMd.endUtc || curMd.end).slice(0,10))})` : ''}
          </div>
        </section>

        <section class="surface-card" style="padding:14px">
          <h3 style="margin:0 0 8px;font-size:15px">4️⃣ संपूर्ण सरल निष्कर्ष एवं उपाय</h3>
          <div style="font-size:13px;line-height:1.6">
            • लग्नेश व चंद्र बल को मजबूत करने हेतु नियमित इष्ट आराधना व प्रातः सूर्य अर्घ्य दें।<br>
            • विस्तृत 21-दिन के संकल्प उपायों के लिए नीचे <strong>"उपाय"</strong> सेक्शन खोलें।
          </div>
        </section>
      </div>`;

    page.classList.remove('pl-zero-scroll-page');
    page.innerHTML = cleanHtml;

    document.getElementById('cleanFaladeshPdfBtn')?.addEventListener('click', async () => {
      const fn = (rec.display_name || 'Kundli').replace(/[^\w\u0900-\u097F-]+/g, '_') + '_Sampurna_Faladesh.pdf';
      if (window.TsjPdfSaver?.saveHtmlAsPdf) {
        await window.TsjPdfSaver.saveHtmlAsPdf({ html: cleanHtml, fileName: fn, title: 'संपूर्ण फलादेश' });
      } else if (window.astroAPI?.generateReportPdf) {
        await window.astroAPI.generateReportPdf({ html: cleanHtml, defaultFileName: fn });
      }
    });
    document.getElementById('cleanFaladeshWaBtn')?.addEventListener('click', async () => {
      const msg = '🕉️ *टेकरी सरकार ज्योतिष — संपूर्ण फलादेश*\nजातक: ' + (rec.display_name || '') + '\nलग्न: ' + lagnaHi + ' | राशि: ' + rashiHi + ' | नक्षत्र: ' + nakHi + '\nवर्तमान दशा: ' + (curMd ? (curMd.lordHi || curMd.lordCode || '') : '');
      const capShare = window.Capacitor?.Plugins?.Share;
      if (capShare && typeof capShare.share === 'function') {
        try { await capShare.share({ title: 'संपूर्ण फलादेश', text: msg, dialogTitle: 'WhatsApp या अन्य ऐप पर शेयर करें' }); return; } catch (_) {}
      }
      if (typeof window.open === 'function') window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
    });
    return;
  }
  if (faladeshMode === 'single' && window.TsjSingleFaladeshUi?.mountSingleFaladeshPage) {
    let all12 = null;
    try {
      if (window.astroAPI?.evaluateBhavaSiddhiV2All) {
        const res = await window.astroAPI.evaluateBhavaSiddhiV2All({ chart, opts: { activeDasha: state.activeDasha || null, gocharData: state.gocharData || null } });
        if (res && res.ok && res.data) all12 = res.data;
      }
    } catch (_) {}
    if (!all12 && window.BhavaSiddhiV2Engine?.evaluateAll12Houses) {
      all12 = window.BhavaSiddhiV2Engine.evaluateAll12Houses(chart, { activeDasha: state.activeDasha || null, gocharData: state.gocharData || null });
    }
    window.TsjSingleFaladeshUi.mountSingleFaladeshPage(page, {
      chart,
      rec,
      all12,
      engine: window.BhavaSiddhiV2Engine || null,
      bphsCatalog: state.bphsCatalog || null,
      selectedHouse: state.singleFaladeshHouse || 1,
    }, {
      onHouseChange: (h) => { state.singleFaladeshHouse = h; },
      onJumpToVerifiedFaladesh: (ctx) => { if (ctx?.mappedVf3Topic) state.vf3Topic = ctx.mappedVf3Topic; state.faladeshViewMode = 'detailed_vf3'; renderVerifiedFaladesh3Page(page); },
      onSwitchToVf3: () => { state.faladeshViewMode = 'detailed_vf3'; renderVerifiedFaladesh3Page(page); },
      onOpenDetailedPdf: () => { state.faladeshViewMode = 'detailed_vf3'; renderVerifiedFaladesh3Page(page); },
      onSwitchToDetailed: () => { state.faladeshViewMode = 'detailed_vf3'; renderVerifiedFaladesh3Page(page); },
    });
    return;
  }

    const activeTopic = state.vf3Topic || 'marriage';
  let vf3Data = null;
  try {
    if (window.astroAPI?.evaluateVerifiedFaladesh3) {
      vf3Data = await window.astroAPI.evaluateVerifiedFaladesh3({
        chart,
        topic: activeTopic,
        clientId: rec?.client_id || rec?.id || 'default_client',
        chartId: rec?.id || 'default_chart',
        activeDasha: state.activeDasha || null,
        gocharData: state.gocharData || null,
      });
    }
  } catch (err) {
    console.error('[VF3] Evaluate error:', err);
  }

  if (window.FaladeshV3WorkspaceUi?.renderVerifiedFaladeshPage) {
    page.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;padding:10px 14px;border-radius:10px;background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E2D2B5)">
      <div style="font-size:13px;font-weight:700;color:var(--kumkum,#7A1E1E)">✦ विस्तृत प्रमाणित फलादेश 3.0 एवं 3-पेज PDF मोड</div>
      <button type="button" class="button small button-quiet" id="vf3BackToSingleBtn">← सरल एक-क्लिक 12-भाव फलादेश पर वापस जाएँ</button>
    </div><div id="vf3DetailedHost"></div>`;
    page.querySelector('#vf3BackToSingleBtn')?.addEventListener('click', () => {
      state.faladeshViewMode = 'single';
      renderVerifiedFaladesh3Page(page);
    });
    const vf3Host = page.querySelector('#vf3DetailedHost') || page;
    window.FaladeshV3WorkspaceUi.renderVerifiedFaladeshPage(vf3Host, {
      client: rec,
      chart,
      topic: activeTopic,
      data: vf3Data,
      api: window.astroAPI,
      pdfBuilder: window.Faladesh3PagePdf,
      onTopicChange: async (nextTopic) => {
        state.vf3Topic = nextTopic;
        await renderVerifiedFaladesh3Page(page);
      },
      onRefresh: async () => {
        await renderVerifiedFaladesh3Page(page);
      },
    });
  } else {
    page.innerHTML = `<div class="surface-card" style="padding:20px">Verified Faladesh 3.0 UI module loading error.</div>`;
  }
}

// Inject unobtrusive quick sub-links inside the 7 minimal sidebar sections so ALL existing tools stay 1-click reachable
(function initMinimalSidebarSubnav() {
  if (typeof document === 'undefined') return;
  const SUBNAV_MAP = {
    clients: [
      { page: 'new-kundli', label: '✦ नई कुंडली' },
      { page: 'matching', label: '♡ कुंडली मिलान (36 गुण)' },
    ],
    'kundli-workspace': [
      { page: 'dasha', label: '◷ दशा एवं गोचर' },
      { page: 'verified-faladesh', label: '✦ प्रमाणित फलादेश 3.0' },
    ],
    granth: [
      { page: 'shabdkosh', label: 'अ ज्योतिष शब्दकोश' },
    ],
    settings: [
      { page: 'consultations', label: '◫ परामर्श रिकॉर्ड' },
      { page: 'casebook', label: '❐ केसबुक' },
      { page: 'sutra-manager', label: '✎ सूत्र प्रबंधक' },
      { page: 'research', label: '✧ योग अनुसंधान' },
    ],
  };
  document.addEventListener('click', (e) => {
    const sub = e.target?.closest?.('[data-vf3-subnav]');
    if (sub && typeof setPage === 'function') {
      setPage(sub.getAttribute('data-vf3-subnav'));
    }
  });
  const obs = new MutationObserver(() => {
    const pageEl = document.getElementById('pageContainer');
    const curPage = (typeof state !== 'undefined' && state.page) || '';
    const links = SUBNAV_MAP[curPage];
    if (!pageEl || !links || pageEl.querySelector('.vf3-subnav-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'vf3-subnav-bar';
    bar.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;padding:8px 12px;background:#FAF3E4;border:1px solid #E2D2B5;border-radius:8px;align-items:center';
    bar.innerHTML = '<span style="font-size:11px;font-weight:700;color:#7A1E1E">त्वरित विकल्प:</span>' +
      links.map(l => `<button type="button" class="button button-quiet small" data-vf3-subnav="${l.page}">${l.label}</button>`).join('');
    pageEl.prepend(bar);
  });
  const target = document.getElementById('pageContainer');
  if (target) obs.observe(target, { childList: true });
})();
