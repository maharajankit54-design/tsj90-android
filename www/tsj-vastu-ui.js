/* ==========================================================================
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Dedicated Vastu Shastra Module (100% Offline, Mobile-First UMD)
 * File: www/tsj-vastu-ui.js
 *
 * Exposes window.TsjVastuUi (and module.exports in Node/CommonJS):
 *   - mountVastuPage(container, ctx, opts)
 *   - renderVastuHtml(state, ctx)
 *   - evaluateVastu(state)
 *   - evaluateKundliVastu(chartRecord)
 *   - buildVastuReportHtml(state, ctx)
 *   - getVastuStyles()
 * ========================================================================== */

(function initTsjVastuUi(root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsjVastuUi = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function createTsjVastuUi(root) {
  'use strict';

  var VERSION = '9.0.0';
  var STYLE_ID = 'tsj-vastu-ui-styles';

  function esc(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/`/g, '&#96;');
  }

  /* ------------------------------------------------------------------------
   * 1. Core Vastu Catalogs (8 Facings, 16 Directions, 10 Zones, 5 Elements)
   * ------------------------------------------------------------------------ */
  var VASTU_TABS = Object.freeze([
    { id: 'chakra', icon: '🧭', hi: 'त्वरित वास्तु जांच' },
    { id: 'kundli', icon: '🪐', hi: 'कुंडली आधारित वास्तु' },
    { id: 'gyan',   icon: '📜', hi: 'वास्तु ज्ञान व 45 देवता' }
  ]);

  var VASTU_FACINGS = Object.freeze([
    { id: 'E',  hi: 'पूर्व (East)',        lord: 'सूर्य / इंद्र', element: 'वायु',   deg: 90 },
    { id: 'N',  hi: 'उत्तर (North)',       lord: 'बुध / कुबेर',  element: 'जल',    deg: 0 },
    { id: 'NE', hi: 'ईशान (North-East)',  lord: 'गुरु / शिव',   element: 'जल',    deg: 45 },
    { id: 'W',  hi: 'पश्चिम (West)',       lord: 'शनि / वरुण',   element: 'आकाश',  deg: 270 },
    { id: 'NW', hi: 'वायव्य (North-West)', lord: 'चंद्र / वायु',  element: 'वायु',   deg: 315 },
    { id: 'SE', hi: 'आग्नेय (South-East)', lord: 'शुक्र / अग्नि', element: 'अग्नि', deg: 135 },
    { id: 'S',  hi: 'दक्षिण (South)',      lord: 'मंगल / यम',    element: 'अग्नि', deg: 180 },
    { id: 'SW', hi: 'नैऋत्य (South-West)', lord: 'राहु / पितृ',   element: 'पृथ्वी', deg: 225 }
  ]);

  var VASTU_DIRECTIONS_16 = Object.freeze([
    { code: 'N',   hi: 'उत्तर (N)',              angle: 0,     element: 'जल',    color: '#2563eb', strip: 'नीला टेप / एल्युमिनियम पट्टी',    attr: 'धन, अवसर व करियर' },
    { code: 'NNE', hi: 'उत्तर-ईशान (NNE)',       angle: 22.5,  element: 'जल',    color: '#0ea5e9', strip: 'हल्का नीला टेप / चांदी तार',        attr: 'स्वास्थ्य व रोग प्रतिरोधक क्षमता' },
    { code: 'NE',  hi: 'ईशान (NE)',             angle: 45,    element: 'जल',    color: '#06b6d4', strip: 'नीला/पीला टेप / तांबा पट्टी',       attr: 'बुद्धि, आध्यात्म व मानसिक स्पष्टता' },
    { code: 'ENE', hi: 'पूर्व-ईशान (ENE)',       angle: 67.5,  element: 'वायु',   color: '#10b981', strip: 'हरा टेप / स्टेनलेस स्टील पट्टी',   attr: 'ताजगी, आनंद व सकारात्मक ऊर्जा' },
    { code: 'E',   hi: 'पूर्व (E)',              angle: 90,    element: 'वायु',   color: '#16a34a', strip: 'हरा टेप / तांबा पट्टी',            attr: 'सामाजिक संबंध, सम्मान व सूर्य बल' },
    { code: 'ESE', hi: 'पूर्व-आग्नेय (ESE)',     angle: 112.5, element: 'वायु',   color: '#84cc16', strip: 'हरा/सफेद टेप / पीतल पट्टी',         attr: 'विश्लेषण, चिंता व मंथन क्षेत्र' },
    { code: 'SE',  hi: 'आग्नेय (SE)',            angle: 135,   element: 'अग्नि', color: '#ef4444', strip: 'लाल टेप / तांबे की पट्टी',          attr: 'अग्नि, नकदी प्रवाह व ऊर्जा' },
    { code: 'SSE', hi: 'दक्षिण-आग्नेय (SSE)',    angle: 157.5, element: 'अग्नि', color: '#f97316', strip: 'नारंगी/लाल टेप / तांबा पट्टी',      attr: 'शक्ति, आत्मविश्वास व साहस' },
    { code: 'S',   hi: 'दक्षिण (S)',             angle: 180,   element: 'अग्नि', color: '#dc2626', strip: 'लाल टेप / तांबा पट्टी',            attr: 'यश, विश्राम व प्रतिष्ठा' },
    { code: 'SSW', hi: 'दक्षिण-नैऋत्य (SSW)',   angle: 202.5, element: 'पृथ्वी', color: '#ca8a04', strip: 'पीला टेप / पीतल की पट्टी',         attr: 'विसर्जन व व्यय नियंत्रण' },
    { code: 'SW',  hi: 'नैऋत्य (SW)',            angle: 225,   element: 'पृथ्वी', color: '#eab308', strip: 'पीला टेप / पीतल की पट्टी',         attr: 'स्थिरता, कौशल व संबंध' },
    { code: 'WSW', hi: 'पश्चिम-नैऋत्य (WSW)',   angle: 247.5, element: 'पृथ्वी', color: '#d97706', strip: 'सफेद/पीला टेप / लोहा पट्टी',        attr: 'बचत व विद्या अध्ययन' },
    { code: 'W',   hi: 'पश्चिम (W)',             angle: 270,   element: 'आकाश',  color: '#64748b', strip: 'सफेद टेप / लोहे की पट्टी',         attr: 'लाभ, प्राप्ति व संतुष्टि' },
    { code: 'WNW', hi: 'पश्चिम-वायव्य (WNW)',   angle: 292.5, element: 'आकाश',  color: '#94a3b8', strip: 'सफेद टेप / एल्युमिनियम पट्टी',     attr: 'अवसाद व भावनात्मक निकासी' },
    { code: 'NW',  hi: 'वायव्य (NW)',            angle: 315,   element: 'वायु',   color: '#6366f1', strip: 'सफेद/सलेटी टेप / पीतल पट्टी',       attr: 'सहयोग, बैंकिंग व अतिथि संबंध' },
    { code: 'NNW', hi: 'उत्तर-वायव्य (NNW)',     angle: 337.5, element: 'जल',    color: '#3b82f6', strip: 'नीला/सफेद टेप / एल्युमिनियम पट्टी', attr: 'आकर्षण व संवाद संतुलन' }
  ]);

  var DIR_MAP = {};
  VASTU_DIRECTIONS_16.forEach(function (d) { DIR_MAP[d.code] = d; });

  var VASTU_ZONES_10 = Object.freeze([
    {
      id: 'entrance',
      icon: '🚪',
      hi: 'मुख्य द्वार (Main Entrance)',
      defaultDir: 'NE',
      ideal: ['N', 'NNE', 'NE', 'ENE', 'E', 'NW'],
      moderate: ['SE', 'W', 'WNW', 'NNW'],
      weight: 14,
      element: 'वायु',
      remedyIdeal: 'मुख्य द्वार उत्तम पद में है। देहरी पर हल्दी/कुमकुम स्वस्तिक व आम के पत्तों का तोरण शुभता बढ़ाएगा।',
      remedyFix: 'दोषपूर्ण द्वार पर देहरी के नीचे उपयुक्त धातु की पट्टी (दक्षिण/आग्नेय में तांबा, नैऋत्य में पीतल, पश्चिम में लोहा) लगवाएँ व द्वार के ऊपर पंचमुखी हनुमान/स्वस्तिक लगाएँ।'
    },
    {
      id: 'kitchen',
      icon: '🔥',
      hi: 'रसोई / किचन (Kitchen)',
      defaultDir: 'SE',
      ideal: ['SE', 'SSE', 'S'],
      moderate: ['NW', 'E', 'ESE', 'W'],
      weight: 12,
      element: 'अग्नि',
      remedyIdeal: 'अग्नि कोण में रसोई श्रेष्ठ है। पूर्वमुखी होकर भोजन बनाना स्वास्थ्य व समृद्धि देता है।',
      remedyFix: 'गैस बर्नर के नीचे हरा (यदि ईशान में हो) या लाल/नारंगी पत्थर (यदि उत्तर/पश्चिम में हो) रखें। ईशान में रसोई हो तो गैस के नीचे हरा ग्रेनाइट/हरा टेप लगाकर जल-अग्नि संघर्ष शांत करें।'
    },
    {
      id: 'puja',
      icon: '🪔',
      hi: 'पूजा घर (Puja Room)',
      defaultDir: 'NE',
      ideal: ['NE', 'NNE', 'ENE', 'E', 'N'],
      moderate: ['W', 'NW'],
      weight: 10,
      element: 'जल',
      remedyIdeal: 'ईशान/उत्तर-पूर्व में पूजा घर अत्यंत शुभ व शांतिदायक है। मुख पूर्व या उत्तर की ओर रखें।',
      remedyFix: 'यदि पूजा घर दक्षिण/नैऋत्य में है तो पूजा चौकी के नीचे पीले रंग का आसन व ईशान दीवार पर श्रीयंत्र/तांबे का सूर्य स्थापित करें।'
    },
    {
      id: 'master_bedroom',
      icon: '🛏️',
      hi: 'मास्टर बेडरूम (Master Bedroom)',
      defaultDir: 'SW',
      ideal: ['SW', 'S', 'W'],
      moderate: ['NW', 'SSW', 'WSW'],
      weight: 10,
      element: 'पृथ्वी',
      remedyIdeal: 'नैऋत्य में मुख्य शयनकक्ष स्थिरता, निर्णय क्षमता और दांपत्य संतुलन देता है। सिर दक्षिण या पूर्व की ओर रखें।',
      remedyFix: 'अस्थिर दिशा (जैसे ईशान/आग्नेय) में बेडरूम होने पर पलंग के नीचे पीली/भूरे रंग की चादर या नैऋत्य कोने में तांबे/पीतल का वास्तु पिरामिड रखें।'
    },
    {
      id: 'study',
      icon: '📚',
      hi: 'बच्चों / अध्ययन कक्ष (Study / Kids)',
      defaultDir: 'WSW',
      ideal: ['WSW', 'E', 'NE', 'N', 'W'],
      moderate: ['NW', 'ENE', 'NNE'],
      weight: 8,
      element: 'वायु',
      remedyIdeal: 'WSW/पूर्व/ईशान अध्ययन के लिए श्रेष्ठ है। मेज पर हरे या हल्के पीले रंग का प्रयोग एकाग्रता बढ़ाता है।',
      remedyFix: 'अध्ययन कक्ष दक्षिण या SSW में हो तो टेबल पर तांबे की सरस्वती पट्टिका या ग्रीन क्रिस्टल ग्लोब रखें और पूर्व की ओर मुख करके पढ़ें।'
    },
    {
      id: 'toilet',
      icon: '🚿',
      hi: 'शौचालय / सेप्टिक (Toilet / Septic)',
      defaultDir: 'SSW',
      ideal: ['SSW', 'WNW', 'ESE'],
      moderate: ['NW', 'W', 'S'],
      weight: 12,
      element: 'पृथ्वी',
      remedyIdeal: 'विसर्जन क्षेत्र (SSW/WNW/ESE) में शौचालय वास्तु सम्मत है और नकारात्मक ऊर्जा नहीं फैलाता।',
      remedyFix: 'यदि शौचालय ईशान (NE), ब्रह्मस्थान या आग्नेय में है तो कमोड के चारों ओर बिना तोड़फोड़ दिशा अनुसार रंगीन टेप/मेटल स्ट्रिप (NE में नीला/एल्युमिनियम, SE में लाल/तांबा) लगाएँ व कांच की कटोरी में समुद्री नमक साप्ताहिक बदलें।'
    },
    {
      id: 'staircase',
      icon: '🪜',
      hi: 'सीढ़ियाँ (Staircase)',
      defaultDir: 'SW',
      ideal: ['SW', 'S', 'W', 'SSW', 'WSW'],
      moderate: ['NW', 'SE', 'SSE'],
      weight: 8,
      element: 'पृथ्वी',
      remedyIdeal: 'दक्षिण/पश्चिम/नैऋत्य में दक्षिणावर्त (Clockwise) सीढ़ियाँ भार संतुलन के लिए उत्तम हैं।',
      remedyFix: 'ईशान या उत्तर में सीढ़ियाँ होने पर प्रथम व अंतिम सीढ़ी के नीचे पीतल/तांबे की पट्टी दबाएँ या साइड में हल्के नीले/सफेद रंग का उपयोग करें; सीढ़ियों के नीचे शौचालय या रसोई न रखें।'
    },
    {
      id: 'overhead_tank',
      icon: '🛢️',
      hi: 'पानी की टंकी ऊपर (Overhead Tank)',
      defaultDir: 'SW',
      ideal: ['SW', 'W', 'WSW'],
      moderate: ['S', 'NW'],
      weight: 8,
      element: 'पृथ्वी',
      remedyIdeal: 'छत पर भारी जल टंकी नैऋत्य/पश्चिम में होने से पृथ्वी तत्व सुदृढ़ रहता है।',
      remedyFix: 'ईशान या आग्नेय छत पर टंकी हो तो टंकी को पीले/सफेद रंग से पेंट करें और नैऋत्य कोने में भारी गमला या पत्थर रखकर ऊँचाई संतुलित करें।'
    },
    {
      id: 'borewell',
      icon: '💧',
      hi: 'बोरवेल / भूमिगत जल (Borewell / Sump)',
      defaultDir: 'NNE',
      ideal: ['NNE', 'NE', 'N', 'E', 'ENE'],
      moderate: ['NW', 'NNW'],
      weight: 9,
      element: 'जल',
      remedyIdeal: 'ईशान/उत्तर-ईशान में भूमिगत जल स्रोत धन, स्वास्थ्य और वंश वृद्धि के लिए अत्यंत शुभ है।',
      remedyFix: 'दक्षिण, आग्नेय या नैऋत्य में बोरवेल/टैंक हो तो उसके चारों ओर तांबे या पीतल की पट्टी की रिंग (बिना खुदाई सतह पर) लगाएँ व उत्तर-ईशान में एक छोटा जल फव्वारा या जल कलश रखें।'
    },
    {
      id: 'brahmasthan',
      icon: '☸️',
      hi: 'ब्रह्मस्थान (Brahmasthan / Center)',
      defaultDir: 'NE',
      ideal: ['OPEN', 'NE', 'N', 'E', 'ENE', 'NNE'],
      moderate: ['W', 'NW', 'SE'],
      weight: 9,
      element: 'आकाश',
      isCenterZone: true,
      remedyIdeal: 'ब्रह्मस्थान खुला, प्रकाशमान और भारमुक्त होना पूरे भवन में प्राण ऊर्जा का संचार करता है।',
      remedyFix: 'ब्रह्मस्थान में भारी खंभा, सीढ़ी या शौचालय हो तो केंद्र में हल्का पीला/क्रीम रंग रखें, छत पर स्फटिक श्रीचक्र या पीतल का वास्तु ब्रह्मनाभि यंत्र लगाएँ और केंद्र को अव्यवस्था से मुक्त रखें।'
    }
  ]);

  var PANCHA_TATTVA_META = Object.freeze([
    { key: 'जल',    en: 'Water', icon: '💧', dirs: 'N, NNE, NE, NNW', color: '#2563eb' },
    { key: 'अग्नि', en: 'Fire',  icon: '🔥', dirs: 'SE, SSE, S',      color: '#dc2626' },
    { key: 'वायु',   en: 'Air',   icon: '🌬️', dirs: 'ENE, E, ESE, NW', color: '#16a34a' },
    { key: 'पृथ्वी', en: 'Earth', icon: '🪨', dirs: 'SSW, SW, WSW',    color: '#d97706' },
    { key: 'आकाश',  en: 'Space', icon: '✨', dirs: 'W, WNW, ब्रह्मस्थान', color: '#7c3aed' }
  ]);

  var VASTU_DEVATAS_45 = Object.freeze([
    { group: 'ब्रह्म व 4 आंतरिक देव (Center & Inner 5)', items: [
      { name: 'ब्रह्मा (Brahma)', dir: 'केंद्र (Brahmasthan)', role: 'सृजन, प्राण ऊर्जा व समग्र संतुलन' },
      { name: 'भूधर (Bhudhar)', dir: 'उत्तर आंतरिक', role: 'स्थिरता, कार्य सिद्धि व धैर्य' },
      { name: 'अर्यमा (Aryama)', dir: 'पूर्व आंतरिक', role: 'सम्मान, संबंध व सामाजिक सहयोग' },
      { name: 'विवस्वान (Vivasvan)', dir: 'दक्षिण आंतरिक', role: 'यश, नियंत्रण व अनुशासन' },
      { name: 'मित्र (Mitra)', dir: 'पश्चिम आंतरिक', role: 'लाभ, प्रेरणा व फल प्राप्ति' }
    ]},
    { group: '8 मध्य पद देवता (Corner & Diagonal 8)', items: [
      { name: 'आपा (Aapa) व आपवत्स', dir: 'ईशान (NE)', role: 'शुद्ध जल, उपचार व दिव्य प्रवाह' },
      { name: 'सविता (Savita) व सावित्र', dir: 'आग्नेय (SE)', role: 'ऊर्जा, संकल्प व धन प्रवाह' },
      { name: 'इंद्र (Indra) व जय (Jaya)', dir: 'नैऋत्य (SW)', role: 'निपुणता, कौशल व सुरक्षा' },
      { name: 'रुद्र (Rudra) व राजयक्ष्मा', dir: 'वायव्य (NW)', role: 'मनोबल, गतिशीलता व सहयोग' }
    ]},
    { group: '32 बाह्य परिधि देवता (Outer 32 Pada Devatas)', items: [
      { name: 'उत्तर परिधि (8): रोग, अहि, मुख्य, भल्लाट, सोम, भुजग, अदिति, दिति', dir: 'NW से NE', role: 'धन-कुबेर, अवसर, स्वास्थ्य व आकर्षण' },
      { name: 'पूर्व परिधि (8): शिखी, पर्जन्य, जयंत, इंद्र, सूर्य, सत्य, भृश, आकाश', dir: 'NE से SE', role: 'दृष्टि, वंश वृद्धि, सामाजिक प्रतिष्ठा व ऊर्जा' },
      { name: 'दक्षिण परिधि (8): अनिल, पूषा, वितथ, गृहक्षत, यम, गंधर्व, भृंगराज, मृग', dir: 'SE से SW', role: 'सफलता, यश, विश्राम व व्यय नियंत्रण' },
      { name: 'पश्चिम परिधि (8): पितृ, दौवारिक, सुग्रीव, पुष्पदंत, वरुण, असुर, शोष, पापयक्ष्मा (Papayakshma)', dir: 'SW से NW', role: 'पैतृक आशीर्वाद, बचत, विद्या व लाभ' }
    ]}
  ]);

  /* ------------------------------------------------------------------------
   * 2. Vastu Evaluation Engine (100% Deterministic)
   * ------------------------------------------------------------------------ */
  function createDefaultState() {
    var placements = {};
    VASTU_ZONES_10.forEach(function (z) {
      placements[z.id] = z.isCenterZone ? 'OPEN' : z.defaultDir;
    });
    return {
      activeTab: 'chakra',
      facing: 'E',
      placements: placements,
      selectedSlice: 'NE',
      toast: ''
    };
  }

  function evaluateVastu(state) {
    var st = state || createDefaultState();
    var placements = st.placements || {};
    var facingObj = VASTU_FACINGS.find(function (f) { return f.id === st.facing; }) || VASTU_FACINGS[0];

    var totalWeight = 0;
    var earnedWeight = 0;
    var zoneResults = [];
    var elementScores = { 'जल': 80, 'अग्नि': 80, 'वायु': 80, 'पृथ्वी': 80, 'आकाश': 80 };
    var remedies = [];

    VASTU_ZONES_10.forEach(function (zone) {
      var chosen = placements[zone.id] || (zone.isCenterZone ? 'OPEN' : zone.defaultDir);
      var status = 'bad';
      var factor = 0.3;
      var statusHi = 'अशुभ / वास्तु दोष';

      if (zone.ideal.indexOf(chosen) !== -1) {
        status = 'good';
        factor = 1.0;
        statusHi = 'शुभ / उत्तम';
      } else if (zone.moderate.indexOf(chosen) !== -1) {
        status = 'mid';
        factor = 0.68;
        statusHi = 'मध्यम / स्वीकार्य';
      }

      totalWeight += zone.weight;
      earnedWeight += zone.weight * factor;

      // Update Pancha-Tattva balance
      var dirObj = DIR_MAP[chosen];
      var delta = status === 'good' ? 6 : (status === 'mid' ? 0 : -14);
      elementScores[zone.element] = Math.max(15, Math.min(100, (elementScores[zone.element] || 75) + delta));
      if (dirObj && dirObj.element && status === 'bad') {
        elementScores[dirObj.element] = Math.max(15, Math.min(100, (elementScores[dirObj.element] || 75) - 10));
      }

      var dirLabel = chosen === 'OPEN' ? 'खुला व भारमुक्त (Open Center)' : ((dirObj && dirObj.hi) || chosen);
      var stripHint = (dirObj && dirObj.strip) || 'पीला/तांबा पट्टी (केंद्र संतुलन)';
      var remedyText = status === 'good' ? zone.remedyIdeal : zone.remedyFix;

      if (status !== 'good') {
        remedies.push({
          zoneId: zone.id,
          zoneHi: zone.hi,
          dirHi: dirLabel,
          severity: status === 'bad' ? 'प्रमुख दोष' : 'सामान्य सुधार',
          strip: stripHint,
          remedy: remedyText
        });
      }

      zoneResults.push({
        id: zone.id,
        icon: zone.icon,
        hi: zone.hi,
        chosen: chosen,
        dirHi: dirLabel,
        status: status,
        statusHi: statusHi,
        element: zone.element,
        remedy: remedyText,
        strip: stripHint
      });
    });

    // Facing bonus (subtle realistic adjustment)
    var facingBonus = (facingObj.id === 'E' || facingObj.id === 'N' || facingObj.id === 'NE') ? 3 : 0;
    var score = Math.max(10, Math.min(100, Math.round((earnedWeight / Math.max(1, totalWeight)) * 97 + facingBonus)));

    var verdictHi = 'उत्तम वास्तु संतुलन';
    var verdictTone = 'good';
    if (score < 50) {
      verdictHi = 'गंभीर वास्तु दोष — बिना तोड़फोड़ उपाय आवश्यक';
      verdictTone = 'bad';
    } else if (score < 72) {
      verdictHi = 'मध्यम वास्तु — आंशिक सुधार से शुभ फल';
      verdictTone = 'mid';
    } else if (score < 85) {
      verdictHi = 'संतुलित एवं शुभ वास्तु';
      verdictTone = 'good';
    }

    var elements = PANCHA_TATTVA_META.map(function (el) {
      var val = Math.round(elementScores[el.key] || 75);
      return {
        key: el.key,
        en: el.en,
        icon: el.icon,
        dirs: el.dirs,
        color: el.color,
        score: val,
        statusHi: val >= 75 ? 'संतुलित' : (val >= 55 ? 'सामान्य' : 'असंतुलित')
      };
    });

    return {
      score: score,
      verdictHi: verdictHi,
      verdictTone: verdictTone,
      facing: facingObj,
      zones: zoneResults,
      elements: elements,
      remedies: remedies
    };
  }

  /* ------------------------------------------------------------------------
   * 3. Kundli-Based Vastu Analyzer (Uses ctx.activeChartRecord)
   * ------------------------------------------------------------------------ */
  var SIGN_META = [
    null,
    { hi: 'मेष',    lord: 'Ma', lordHi: 'मंगल', element: 'अग्नि', dir: 'पूर्व / दक्षिण', color: 'लाल, केसरिया व क्रीम' },
    { hi: 'वृषभ',   lord: 'Ve', lordHi: 'शुक्र', element: 'पृथ्वी', dir: 'आग्नेय / उत्तर', color: 'सफेद, क्रीम व हल्का गुलाबी' },
    { hi: 'मिथुन',  lord: 'Me', lordHi: 'बुध',  element: 'वायु',   dir: 'उत्तर / पूर्व', color: 'हरा, मिंट व हल्का पीला' },
    { hi: 'कर्क',   lord: 'Mo', lordHi: 'चंद्र', element: 'जल',    dir: 'उत्तर / ईशान', color: 'मोतिया सफेद व हल्का नीला' },
    { hi: 'सिंह',   lord: 'Su', lordHi: 'सूर्य', element: 'अग्नि', dir: 'पूर्व / आग्नेय', color: 'सुनहरा, नारंगी व क्रीम' },
    { hi: 'कन्या',  lord: 'Me', lordHi: 'बुध',  element: 'पृथ्वी', dir: 'उत्तर / नैऋत्य', color: 'हरा, सफेद व हल्का भूरा' },
    { hi: 'तुला',   lord: 'Ve', lordHi: 'शुक्र', element: 'वायु',   dir: 'पश्चिम / आग्नेय', color: 'चमकीला सफेद, सिल्वर व आसमानी' },
    { hi: 'वृश्चिक', lord: 'Ma', lordHi: 'मंगल', element: 'जल',    dir: 'उत्तर / दक्षिण', color: 'मूंगा लाल, क्रीम व हल्का पीला' },
    { hi: 'धनु',    lord: 'Ju', lordHi: 'गुरु',  element: 'अग्नि', dir: 'ईशान / पूर्व', color: 'पीला, केसरिया व सुनहरा' },
    { hi: 'मकर',   lord: 'Sa', lordHi: 'शनि',  element: 'पृथ्वी', dir: 'पश्चिम / दक्षिण', color: 'नीला, स्लेटी व हल्का हरा' },
    { hi: 'कुंभ',   lord: 'Sa', lordHi: 'शनि',  element: 'वायु',   dir: 'पश्चिम / उत्तर', color: 'आसमानी, बैंगनी व सफेद' },
    { hi: 'मीन',   lord: 'Ju', lordHi: 'गुरु',  element: 'जल',    dir: 'ईशान / उत्तर', color: 'पीला, हल्का नीला व क्रीम' }
  ];

  function normalizePlanetsMap(planets) {
    if (!planets) return {};
    if (Array.isArray(planets)) {
      var map = {};
      planets.forEach(function (p) {
        if (!p) return;
        var code = p.planetCode || p.code || p.id;
        if (code) map[code] = p;
      });
      return map;
    }
    return planets;
  }

  function extractChartObject(chartRecord) {
    if (!chartRecord) return null;
    if (chartRecord.chart && chartRecord.chart.planets) return chartRecord.chart;
    if (chartRecord.chartData && chartRecord.chartData.planets) return chartRecord.chartData;
    if (chartRecord.chart_json && chartRecord.chart_json.planets) return chartRecord.chart_json;
    if (chartRecord.planets && (chartRecord.lagna || chartRecord.lagnaRashi)) return chartRecord;
    return null;
  }

  function evaluateKundliVastu(chartRecord) {
    var chart = extractChartObject(chartRecord);
    if (!chart) {
      return { hasChart: false };
    }
    var lagnaSign = Number((chart.lagna && chart.lagna.signNum) || chart.lagnaRashi || 1);
    if (!Number.isFinite(lagnaSign) || lagnaSign < 1 || lagnaSign > 12) lagnaSign = 1;
    var lagnaMeta = SIGN_META[lagnaSign];
    var h4Sign = ((lagnaSign + 2) % 12) + 1;
    var h4Meta = SIGN_META[h4Sign];

    var planets = normalizePlanetsMap(chart.planets);
    var h4Lord = planets[h4Meta.lord] || {};
    var ma = planets.Ma || {};
    var ve = planets.Ve || {};
    var sa = planets.Sa || {};

    var h4Planets = Object.keys(planets)
      .map(function (k) { return planets[k]; })
      .filter(function (p) { return p && Number(p.houseNumber) === 4; })
      .map(function (p) { return p.nameHi || p.planetCode; });

    var marsAdvice = (ma.dignity && (ma.dignity.code === 'debilitated' || ma.dignity.code === 'enemy')) || [6, 8, 12].indexOf(Number(ma.houseNumber)) !== -1
      ? 'मंगल की स्थिति भूमि क्रय में सावधानी दर्शाती है — दक्षिण दिशा को भारी रखें, आग्नेय में लाल रंग का संतुलित प्रयोग करें और तांबे की पट्टी/हनुमान यंत्र रखें।'
      : 'मंगल सुदृढ़ है (भाव ' + (ma.houseNumber || '-') + ', ' + (ma.signHi || '-') + ') — भूखंड व निर्माण में उत्तम सहयोग। आग्नेय/दक्षिण में स्वच्छता व सूर्य प्रकाश लाभकारी रहेगा।';

    var venusAdvice = (ve.dignity && (ve.dignity.code === 'debilitated' || ve.dignity.code === 'enemy')) || [6, 8, 12].indexOf(Number(ve.houseNumber)) !== -1
      ? 'शुक्र बल बढ़ाने हेतु आग्नेय व शयनकक्ष में क्रीम, सफेद या हल्के गुलाबी रंग का प्रयोग करें तथा अव्यवस्था/टूटा फर्नीचर हटाएँ।'
      : 'शुक्र शुभ स्थिति में है (भाव ' + (ve.houseNumber || '-') + ', ' + (ve.signHi || '-') + ') — घर की आंतरिक सजावट में सफेद, क्रीम व इंडोर पौधे सुख-समृद्धि बढ़ाएँगे।';

    var saturnAdvice = (sa.dignity && sa.dignity.code === 'debilitated') || [6, 8, 12].indexOf(Number(sa.houseNumber)) !== -1
      ? 'शनि के कारण निर्माण या मरम्मत में धैर्य रखें — पश्चिम व नैऋत्य दिशा में भारी अलमारी रखें व मुख्य द्वार पर लोहे/तेल के दाग न रहने दें।'
      : 'शनि स्थिर है (भाव ' + (sa.houseNumber || '-') + ', ' + (sa.signHi || '-') + ') — स्थायी संपत्ति, पश्चिम दिशा के कक्ष और लोहे/लकड़ी के टिकाऊ निर्माण से लाभ होगा।';

    var h4Status = 'चतुर्थ भाव (' + h4Meta.hi + ') के स्वामी ' + h4Meta.lordHi + ' भाव ' + (h4Lord.houseNumber || '-') + ' (' + (h4Lord.signHi || '-') + ') में हैं।';
    if (h4Planets.length) {
      h4Status += ' चतुर्थ भाव में स्थित ग्रह: ' + h4Planets.join(', ') + '।';
    }

    return {
      hasChart: true,
      name: (chartRecord && (chartRecord.display_name || chartRecord.name)) || (chart.meta && chart.meta.name) || 'सक्रिय कुंडली',
      lagnaSignHi: lagnaMeta.hi,
      lagnaLordHi: lagnaMeta.lordHi,
      lagnaElement: lagnaMeta.element,
      luckyDir: lagnaMeta.dir,
      luckyColors: lagnaMeta.color,
      h4SignHi: h4Meta.hi,
      h4LordHi: h4Meta.lordHi,
      h4Status: h4Status,
      marsInfo: 'भाव ' + (ma.houseNumber || '-') + ' · ' + (ma.signHi || '-') + ((ma.dignity && ma.dignity.hi) ? ' (' + ma.dignity.hi + ')' : ''),
      venusInfo: 'भाव ' + (ve.houseNumber || '-') + ' · ' + (ve.signHi || '-') + ((ve.dignity && ve.dignity.hi) ? ' (' + ve.dignity.hi + ')' : ''),
      saturnInfo: 'भाव ' + (sa.houseNumber || '-') + ' · ' + (sa.signHi || '-') + ((sa.dignity && sa.dignity.hi) ? ' (' + sa.dignity.hi + ')' : ''),
      marsAdvice: marsAdvice,
      venusAdvice: venusAdvice,
      saturnAdvice: saturnAdvice
    };
  }

  /* ------------------------------------------------------------------------
   * 4. Interactive 16-Direction Vastu Chakra SVG Renderer
   * ------------------------------------------------------------------------ */
  function polarToCartesian(cx, cy, r, angleDeg) {
    var rad = (angleDeg - 90) * Math.PI / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  }

  function describeSector(cx, cy, rInner, rOuter, startAngle, endAngle) {
    var p1 = polarToCartesian(cx, cy, rOuter, startAngle);
    var p2 = polarToCartesian(cx, cy, rOuter, endAngle);
    var p3 = polarToCartesian(cx, cy, rInner, endAngle);
    var p4 = polarToCartesian(cx, cy, rInner, startAngle);
    return [
      'M', p1.x.toFixed(1), p1.y.toFixed(1),
      'A', rOuter, rOuter, 0, 0, 1, p2.x.toFixed(1), p2.y.toFixed(1),
      'L', p3.x.toFixed(1), p3.y.toFixed(1),
      'A', rInner, rInner, 0, 0, 0, p4.x.toFixed(1), p4.y.toFixed(1),
      'Z'
    ].join(' ');
  }

  function renderVastuChakraSvg(state, evalRes) {
    var cx = 180;
    var cy = 180;
    var rIn = 52;
    var rOut = 156;
    var dirZones = {};
    (evalRes.zones || []).forEach(function (z) {
      if (z.chosen && z.chosen !== 'OPEN') {
        if (!dirZones[z.chosen]) dirZones[z.chosen] = [];
        dirZones[z.chosen].push(z);
      }
    });

    var slicesHtml = VASTU_DIRECTIONS_16.map(function (d) {
      var start = d.angle - 11.25;
      var end = d.angle + 11.25;
      var pathD = describeSector(cx, cy, rIn, rOut, start, end);
      var zonesHere = dirZones[d.code] || [];
      var fill = 'rgba(212, 168, 83, 0.08)';
      var stroke = 'rgba(180, 130, 60, 0.35)';
      if (zonesHere.some(function (z) { return z.status === 'bad'; })) {
        fill = 'rgba(220, 38, 38, 0.22)';
        stroke = '#dc2626';
      } else if (zonesHere.some(function (z) { return z.status === 'mid'; })) {
        fill = 'rgba(217, 119, 6, 0.20)';
        stroke = '#d97706';
      } else if (zonesHere.length > 0) {
        fill = 'rgba(22, 163, 74, 0.22)';
        stroke = '#16a34a';
      }
      if (state.selectedSlice === d.code) {
        stroke = '#8b4513';
      }
      var lp = polarToCartesian(cx, cy, 134, d.angle);
      var zp = polarToCartesian(cx, cy, 94, d.angle);
      var icons = zonesHere.map(function (z) { return z.icon; }).slice(0, 2).join('');

      return (
        '<g class="tsj-vastu-slice" data-vastu-action="select-slice" data-dir="' + esc(d.code) + '" style="cursor:pointer;">' +
          '<path d="' + pathD + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + (state.selectedSlice === d.code ? '2.2' : '1') + '"></path>' +
          '<text x="' + lp.x.toFixed(1) + '" y="' + lp.y.toFixed(1) + '" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="700" fill="currentColor">' + esc(d.code) + '</text>' +
          (icons ? '<text x="' + zp.x.toFixed(1) + '" y="' + zp.y.toFixed(1) + '" text-anchor="middle" dominant-baseline="central" font-size="11">' + esc(icons) + '</text>' : '') +
        '</g>'
      );
    }).join('');

    return (
      '<svg viewBox="0 0 360 360" class="tsj-vastu-svg" role="img" aria-label="16-Direction Vastu Purusha Chakra">' +
        '<circle cx="180" cy="180" r="168" fill="none" stroke="rgba(180,130,60,0.28)" stroke-width="1.5" stroke-dasharray="4 3"></circle>' +
        slicesHtml +
        '<circle cx="180" cy="180" r="50" fill="var(--surface, #fffdf8)" stroke="#b45309" stroke-width="2"></circle>' +
        '<text x="180" y="170" text-anchor="middle" font-size="12" font-weight="800" fill="#9a3412">ब्रह्मस्थान</text>' +
        '<text x="180" y="188" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">' + esc(evalRes.score) + '/100</text>' +
        '<text x="180" y="203" text-anchor="middle" font-size="9" fill="#6b5c4d">मुख: ' + esc(evalRes.facing.id) + '</text>' +
      '</svg>'
    );
  }

  /* ------------------------------------------------------------------------
   * 5. Printable HTML Report Builder (for 1-tap PDF Export)
   * ------------------------------------------------------------------------ */
  function buildVastuReportHtml(state, ctx) {
    var evalRes = evaluateVastu(state);
    var kundliRes = evaluateKundliVastu(ctx && (ctx.activeChartRecord || ctx.rec || ctx.chart));
    var zoneRows = evalRes.zones.map(function (z) {
      return '<tr><td>' + esc(z.icon + ' ' + z.hi) + '</td><td>' + esc(z.dirHi) + '</td><td>' + esc(z.statusHi) + '</td><td>' + esc(z.remedy) + '</td></tr>';
    }).join('');

    var elemRows = evalRes.elements.map(function (el) {
      return '<span><strong>' + esc(el.icon + ' ' + el.key) + ':</strong> ' + esc(el.score) + '% (' + esc(el.statusHi) + ')</span>';
    }).join(' &nbsp;|&nbsp; ');

    var kundliHtml = kundliRes.hasChart
      ? ('<h3>कुंडली आधारित वास्तु (' + esc(kundliRes.name) + ')</h3>' +
         '<p><strong>लग्न:</strong> ' + esc(kundliRes.lagnaSignHi) + ' (स्वामी ' + esc(kundliRes.lagnaLordHi) + ') · <strong>शुभ दिशा:</strong> ' + esc(kundliRes.luckyDir) + ' · <strong>शुभ रंग:</strong> ' + esc(kundliRes.luckyColors) + '</p>' +
         '<p><strong>चतुर्थ भाव:</strong> ' + esc(kundliRes.h4Status) + '</p>' +
         '<p><strong>मंगल:</strong> ' + esc(kundliRes.marsAdvice) + '</p>' +
         '<p><strong>शुक्र:</strong> ' + esc(kundliRes.venusAdvice) + '</p>' +
         '<p><strong>शनि:</strong> ' + esc(kundliRes.saturnAdvice) + '</p>')
      : '';

    return '<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>वास्तु शास्त्र रिपोर्ट — TSJ 9.0</title>' +
      '<style>body{font-family:"Noto Sans Devanagari",sans-serif;padding:20px;color:#2c1e10;line-height:1.5;}' +
      'h1,h2,h3{color:#7c2d12;margin:8px 0;}table{width:100%;border-collapse:collapse;margin:12px 0;font-size:13px;}' +
      'th,td{border:1px solid #d6c5ae;padding:7px;text-align:left;vertical-align:top;}th{background:#f7efe2;}' +
      '.box{border:1px solid #d6c5ae;border-radius:8px;padding:12px;background:#fffaf2;margin:10px 0;}</style></head><body>' +
      '<h1>🧭 टेकरी सरकार ज्योतिष — वास्तु शास्त्र रिपोर्ट</h1>' +
      '<div class="box"><strong>भवन मुख (Facing):</strong> ' + esc(evalRes.facing.hi) + ' &nbsp;|&nbsp; <strong>वास्तु स्कोर:</strong> ' + esc(evalRes.score) + '/100 (' + esc(evalRes.verdictHi) + ')<br>' +
      '<strong>पंचतत्व संतुलन:</strong> ' + elemRows + '</div>' +
      '<h2>10 प्रमुख क्षेत्र एवं बिना तोड़फोड़ उपाय</h2>' +
      '<table><thead><tr><th>क्षेत्र</th><th>दिशा</th><th>स्थिति</th><th>शास्त्रीय उपाय</th></tr></thead><tbody>' + zoneRows + '</tbody></table>' +
      kundliHtml +
      '<p style="font-size:11px;color:#6b5c4d;margin-top:16px;">टेकरी सरकार ज्योतिष (TSJ 9.0) — 100% ऑफलाइन वास्तु विश्लेषण</p></body></html>';
  }

  /* ------------------------------------------------------------------------
   * 6. HTML Renderers (3 Clean Mobile-First Tabs)
   * ------------------------------------------------------------------------ */
  function renderTabChakra(state, evalRes) {
    var facingBtns = VASTU_FACINGS.map(function (f) {
      var active = state.facing === f.id ? ' is-active' : '';
      return '<button type="button" class="tsj-vastu-chip' + active + '" data-vastu-action="set-facing" data-facing="' + esc(f.id) + '">' + esc(f.hi) + '</button>';
    }).join('');

    var selDir = DIR_MAP[state.selectedSlice] || VASTU_DIRECTIONS_16[2];

    var zoneSelectorsHtml = VASTU_ZONES_10.map(function (z) {
      var currentVal = (state.placements && state.placements[z.id]) || (z.isCenterZone ? 'OPEN' : z.defaultDir);
      var optsHtml = (z.isCenterZone ? '<option value="OPEN"' + (currentVal === 'OPEN' ? ' selected' : '') + '>खुला व स्वच्छ केंद्र (Open Brahmasthan)</option>' : '') +
        VASTU_DIRECTIONS_16.map(function (d) {
          return '<option value="' + esc(d.code) + '"' + (currentVal === d.code ? ' selected' : '') + '>' + esc(d.hi) + '</option>';
        }).join('');
      return (
        '<div class="tsj-vastu-field">' +
          '<label class="tsj-vastu-label" for="tsj-vastu-zone-' + esc(z.id) + '">' + esc(z.icon + ' ' + z.hi) + '</label>' +
          '<select id="tsj-vastu-zone-' + esc(z.id) + '" class="tsj-vastu-select" data-vastu-select="zone" data-zone-id="' + esc(z.id) + '">' + optsHtml + '</select>' +
        '</div>'
      );
    }).join('');

    var elemHtml = evalRes.elements.map(function (el) {
      return (
        '<div class="tsj-vastu-elem-row">' +
          '<div class="tsj-vastu-elem-head"><span>' + esc(el.icon + ' ' + el.key) + ' <small>(' + esc(el.dirs) + ')</small></span><strong>' + esc(el.score) + '% · ' + esc(el.statusHi) + '</strong></div>' +
          '<div class="tsj-vastu-bar-bg"><div class="tsj-vastu-bar-fill" style="width:' + esc(el.score) + '%;background:' + esc(el.color) + ';"></div></div>' +
        '</div>'
      );
    }).join('');

    var remedyCards = evalRes.remedies.length
      ? evalRes.remedies.map(function (r) {
          return (
            '<div class="tsj-vastu-remedy-card is-' + esc(r.severity === 'प्रमुख दोष' ? 'bad' : 'mid') + '">' +
              '<div class="tsj-vastu-remedy-hd"><strong>' + esc(r.zoneHi) + '</strong><span>' + esc(r.dirHi) + ' · ' + esc(r.severity) + '</span></div>' +
              '<div class="tsj-vastu-strip">🩹 <strong>पट्टी / रंग उपाय:</strong> ' + esc(r.strip) + '</div>' +
              '<p>' + esc(r.remedy) + '</p>' +
            '</div>'
          );
        }).join('')
      : '<div class="tsj-vastu-remedy-card is-good"><strong>🎉 सभी प्रमुख क्षेत्र वास्तु सम्मत हैं!</strong><p>कोई बड़ा वास्तु दोष नहीं मिला। ब्रह्मस्थान को स्वच्छ व ईशान को हल्का बनाए रखें।</p></div>';

    var zoneStatusList = evalRes.zones.map(function (z) {
      return (
        '<div class="tsj-vastu-zone-pill is-' + esc(z.status) + '">' +
          '<span>' + esc(z.icon + ' ' + z.hi.split(' (')[0]) + '</span>' +
          '<strong>' + esc(z.chosen) + ' · ' + esc(z.statusHi) + '</strong>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="tsj-vastu-grid">' +
        '<section class="tsj-vastu-card">' +
          '<h3 class="tsj-vastu-h3">1. मुख्य भवन दिशा (Plot Facing)</h3>' +
          '<div class="tsj-vastu-chips">' + facingBtns + '</div>' +
          '<div class="tsj-vastu-chakra-wrap">' +
            renderVastuChakraSvg(state, evalRes) +
            '<div class="tsj-vastu-slice-info">' +
              '<strong>' + esc(selDir.hi) + '</strong> · तत्व: ' + esc(selDir.element) + ' · गुण: ' + esc(selDir.attr) + '<br>' +
              '<small>संतुलन पट्टी: ' + esc(selDir.strip) + '</small>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="tsj-vastu-card">' +
          '<h3 class="tsj-vastu-h3">2. 10 प्रमुख कक्ष व क्षेत्र चुनें</h3>' +
          '<div class="tsj-vastu-form-grid">' + zoneSelectorsHtml + '</div>' +
        '</section>' +
      '</div>' +
      '<section class="tsj-vastu-card tsj-vastu-score-banner is-' + esc(evalRes.verdictTone) + '">' +
        '<div class="tsj-vastu-score-top">' +
          '<div><div class="tsj-vastu-score-num">' + esc(evalRes.score) + '<span>/100</span></div><div class="tsj-vastu-score-lbl">वास्तु स्कोर</div></div>' +
          '<div class="tsj-vastu-score-meta"><strong>' + esc(evalRes.verdictHi) + '</strong><span>भवन मुख: ' + esc(evalRes.facing.hi) + ' (' + esc(evalRes.facing.lord) + ')</span></div>' +
        '</div>' +
        '<div class="tsj-vastu-zone-pills">' + zoneStatusList + '</div>' +
      '</section>' +
      '<div class="tsj-vastu-grid">' +
        '<section class="tsj-vastu-card">' +
          '<h3 class="tsj-vastu-h3">पंचतत्व संतुलन (5 Elements Balance)</h3>' +
          elemHtml +
        '</section>' +
        '<section class="tsj-vastu-card">' +
          '<h3 class="tsj-vastu-h3">बिना तोड़फोड़ शास्त्रीय उपाय</h3>' +
          remedyCards +
        '</section>' +
      '</div>'
    );
  }

  function renderTabKundli(ctx) {
    var rec = ctx && (ctx.activeChartRecord || ctx.rec || ctx.chart);
    var res = evaluateKundliVastu(rec);
    if (!res.hasChart) {
      return (
        '<section class="tsj-vastu-card tsj-vastu-empty">' +
          '<h3>🪐 कुंडली लोड नहीं है</h3>' +
          '<p>व्यक्तिगत कुंडली आधारित वास्तु (लग्न, चतुर्थ भाव, मंगल, शुक्र व शनि विश्लेषण) देखने के लिए पहले कोई कुंडली चुनें या बनाएं।</p>' +
        '</section>'
      );
    }
    return (
      '<section class="tsj-vastu-card">' +
        '<h3 class="tsj-vastu-h3">🪐 ' + esc(res.name) + ' — व्यक्तिगत वास्तु विश्लेषण</h3>' +
        '<div class="tsj-vastu-kv-grid">' +
          '<div class="tsj-vastu-kv"><span>लग्न व तत्व</span><strong>' + esc(res.lagnaSignHi) + ' (' + esc(res.lagnaElement) + ')</strong><small>लग्नेश: ' + esc(res.lagnaLordHi) + '</small></div>' +
          '<div class="tsj-vastu-kv"><span>शुभ गृह मुख / दिशा</span><strong>' + esc(res.luckyDir) + '</strong><small>लग्न बल के अनुसार</small></div>' +
          '<div class="tsj-vastu-kv"><span>शुभ दीवार व सजावट रंग</span><strong>' + esc(res.luckyColors) + '</strong><small>शांति व समृद्धि हेतु</small></div>' +
          '<div class="tsj-vastu-kv"><span>चतुर्थ भाव (गृह सुख)</span><strong>' + esc(res.h4SignHi) + ' (स्वामी ' + esc(res.h4LordHi) + ')</strong><small>' + esc(res.h4Status) + '</small></div>' +
        '</div>' +
      '</section>' +
      '<div class="tsj-vastu-grid">' +
        '<section class="tsj-vastu-card"><h4>🧱 मंगल (भूमि व भवन) — ' + esc(res.marsInfo) + '</h4><p>' + esc(res.marsAdvice) + '</p></section>' +
        '<section class="tsj-vastu-card"><h4>✨ शुक्र (सजावट व वैभव) — ' + esc(res.venusInfo) + '</h4><p>' + esc(res.venusAdvice) + '</p></section>' +
        '<section class="tsj-vastu-card"><h4>🪨 शनि (निर्माण व नींव) — ' + esc(res.saturnInfo) + '</h4><p>' + esc(res.saturnAdvice) + '</p></section>' +
      '</div>'
    );
  }

  function renderRoomAndPadaGuideHtml() {
    return '<div class="tsj-vastu-card" style="margin-top:14px;padding:14px;background:#fffaf2;border:1px solid #d49a3a;border-radius:12px;">' +
      '<h3 style="margin:0 0 8px;color:#7A1E1E;">🚪 मुख्य द्वार पद (Pada) व कक्ष-वार वास्तु नियम</h3>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;font-size:13px;">' +
        '<div><strong>• मुख्य द्वार (ईशान/उत्तर/पूर्व):</strong> जयंत, महेंद्र, सोम, भल्लाट पद सर्वोत्तम; द्वार पर हल्दी-सिंदूर स्वस्तिक व देहली।</div>' +
        '<div><strong>• रसोई (आग्नेय - SE):</strong> अग्नि तत्व; चूल्हा पूर्वमुखी रखें, सिंक (जल) को अलग उत्तर-पूर्व में रखें।</div>' +
        '<div><strong>• मास्टर बेडरूम (नैऋत्य - SW):</strong> पृथ्वी तत्व; सिर दक्षिण या पूर्व दिशा में रखें, भारी अलमारी पश्चिम/दक्षिण दीवार पर।</div>' +
        '<div><strong>• पूजा कक्ष (ईशान - NE):</strong> जल व आकाश तत्व; मुख पूर्व/उत्तर, तुलसी व शंख-घंटा स्वच्छ रखें।</div>' +
        '<div><strong>• तिजोरी / धन (उत्तर - कुबेर):</strong> तिजोरी दक्षिण दीवार से लगाकर उत्तर की ओर खोलें; 1 लाल/पीला कपड़ा व श्री यंत्र रखें।</div>' +
        '<div><strong>• शौचालय / सेप्टिक (वायव्य/दक्षिण-वायव्य):</strong> ईशान में कदापि न हो; दोष होने पर समुद्री नमक व तांबे की पट्टी उपाय करें।</div>' +
      '</div>' +
      '<div id="tsjVastuVisionOut" style="margin-top:10px;display:none;background:#fff;border:1px solid #e6d3b3;border-radius:8px;padding:10px;white-space:pre-wrap;font-size:13px;"></div>' +
    '</div>';
  }

  function renderTabGyan(state) {
    var devataHtml = VASTU_DEVATAS_45.map(function (grp) {
      var rows = grp.items.map(function (it) {
        return '<li><strong>' + esc(it.name) + '</strong> <em>(' + esc(it.dir) + ')</em> — ' + esc(it.role) + '</li>';
      }).join('');
      return '<section class="tsj-vastu-card"><h3 class="tsj-vastu-h3">' + esc(grp.group) + '</h3><ul class="tsj-vastu-list">' + rows + '</ul></section>';
    }).join('');

    var dir16Cards = VASTU_DIRECTIONS_16.map(function (d) {
      return (
        '<div class="tsj-vastu-dir16-item">' +
          '<span class="tsj-vastu-dot" style="background:' + esc(d.color) + ';"></span>' +
          '<div><strong>' + esc(d.hi) + '</strong> · ' + esc(d.element) + '<br><small>' + esc(d.attr) + ' · ' + esc(d.strip) + '</small></div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="tsj-vastu-card tsj-vastu-pdf-hero">' +
        '<div><h3 class="tsj-vastu-h3">📄 वास्तु शास्त्र रिपोर्ट PDF</h3><p>आपकी वर्तमान 16-दिशा जांच, पंचतत्व स्कोर और कुंडली वास्तु सलाह को 1 टैप में सेव करें।</p></div>' +
        '<button type="button" class="tsj-vastu-btn-outline" data-vastu-action="ai-vision-vastu">✨ Gemini Vision नक्शा/फोटो जाँच</button>' +
        '<input type="file" id="tsjVastuVisionFile" accept="image/*" style="display:none" />' +
        '<button type="button" class="tsj-vastu-btn-primary" data-vastu-action="export-pdf">वास्तु रिपोर्ट PDF सेव करें</button>' +
      '</section>' +
      '<section class="tsj-vastu-card">' +
        '<h3 class="tsj-vastu-h3">☸️ वास्तु पुरुष मंडल सिद्धांत (81 व 64 पद)</h3>' +
        '<ul class="tsj-vastu-list">' +
          '<li><strong>सिर (ईशान / NE):</strong> हल्का, स्वच्छ, जल व पूजा स्थान — यहाँ भारी निर्माण व शौचालय वर्जित।</li>' +
          '<li><strong>चरण (नैऋत्य / SW):</strong> सबसे भारी व ऊँचा हिस्सा — मास्टर बेडरूम, तिजोरी व ओवरहेड टैंक।</li>' +
          '<li><strong>भुजाएँ (आग्नेय SE व वायव्य NW):</strong> क्रमशः रसोई/अग्नि और अतिथि/वायु गतिशीलता।</li>' +
          '<li><strong>नाभि व हृदय (ब्रह्मस्थान):</strong> भवन का केंद्र बिंदु — खुला, हवादार व प्रकाशमान रखें।</li>' +
        '</ul>' +
      '</section>' +
      '<section class="tsj-vastu-card"><h3 class="tsj-vastu-h3">🧭 16 दिशाएँ, तत्व व धातु पट्टी</h3><div class="tsj-vastu-dir16-grid">' + dir16Cards + '</div></section>' +
      devataHtml
    );
  }

  function renderVastuHtml(state, ctx) {
    var st = state || createDefaultState();
    var evalRes = evaluateVastu(st);
    var tabsHtml = VASTU_TABS.map(function (t) {
      var active = st.activeTab === t.id ? ' is-active' : '';
      return '<button type="button" class="tsj-vastu-tab' + active + '" data-vastu-action="switch-tab" data-tab="' + esc(t.id) + '">' + esc(t.icon + ' ' + t.hi) + '</button>';
    }).join('');

    var bodyHtml = '';
    if (st.activeTab === 'kundli') {
      bodyHtml = renderTabKundli(ctx);
    } else if (st.activeTab === 'gyan') {
      bodyHtml = renderTabGyan(st);
    } else {
      bodyHtml = renderTabChakra(st, evalRes) + renderRoomAndPadaGuideHtml();
    }

    var toastHtml = st.toast ? '<div class="tsj-vastu-toast" role="status">' + esc(st.toast) + '</div>' : '';

    return (
      '<div class="tsj-vastu-root">' +
        '<header class="tsj-vastu-header">' +
          '<div><h2>🧭 वास्तु शास्त्र (Vastu Shastra)</h2><p>16-दिशा चक्र, पंचतत्व संतुलन व बिना तोड़फोड़ शास्त्रीय उपाय</p></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
            '<button type="button" class="tsj-vastu-btn-outline" data-vastu-action="ai-vision-vastu">✨ Gemini Vision नक्शा/फोटो जाँच</button>' +
            '<input type="file" id="tsjVastuVisionFile" accept="image/*" style="display:none" />' +
            '<button type="button" class="tsj-vastu-btn-outline" data-vastu-action="export-pdf">📄 PDF सेव</button>' +
          '</div>' +
        '</header>' +
        '<nav class="tsj-vastu-tabs" aria-label="Vastu Tabs">' + tabsHtml + '</nav>' +
        toastHtml +
        '<main class="tsj-vastu-main">' + bodyHtml + '</main>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 7. Scoped Mobile-First Styles
   * ------------------------------------------------------------------------ */
  function getVastuStyles() {
    return [
      '.tsj-vastu-root{font-family:inherit;color:var(--text,#2c1e10);max-width:1120px;margin:0 auto;padding:10px;box-sizing:border-box;}',
      '.tsj-vastu-root *{box-sizing:border-box;}',
      '.tsj-vastu-header{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;}',
      '.tsj-vastu-header h2{margin:0;font-size:1.15rem;}',
      '.tsj-vastu-header p{margin:2px 0 0;font-size:0.82rem;color:var(--muted,#6b5c4d);}',
      '.tsj-vastu-tabs{display:flex;gap:8px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding:4px 0 10px;}',
      '.tsj-vastu-tabs::-webkit-scrollbar{display:none;}',
      '.tsj-vastu-tab{min-height:44px;padding:8px 14px;border-radius:999px;border:1px solid var(--border,#d8ccb8);background:var(--surface,#fffdf8);color:var(--text,#2c1e10);font-weight:600;font-size:0.88rem;white-space:nowrap;cursor:pointer;flex-shrink:0;}',
      '.tsj-vastu-tab.is-active{background:var(--accent,#9a3412);color:#fff;border-color:var(--accent,#9a3412);}',
      '.tsj-vastu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;margin-bottom:12px;}',
      '.tsj-vastu-card{background:var(--surface,#fffdf8);border:1px solid var(--border,#d8ccb8);border-radius:14px;padding:14px;margin-bottom:12px;}',
      '.tsj-vastu-h3{margin:0 0 10px;font-size:1rem;color:var(--accent,#9a3412);}',
      '.tsj-vastu-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;}',
      '.tsj-vastu-chip{min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);color:var(--text,#2c1e10);font-size:0.8rem;font-weight:600;cursor:pointer;}',
      '.tsj-vastu-chip.is-active{background:var(--accent,#9a3412);color:#fff;border-color:var(--accent,#9a3412);}',
      '.tsj-vastu-chakra-wrap{display:flex;flex-direction:column;align-items:center;gap:8px;}',
      '.tsj-vastu-svg{width:100%;max-width:320px;height:auto;display:block;}',
      '.tsj-vastu-slice-info{font-size:0.82rem;text-align:center;background:var(--bg,#faf6ef);border:1px solid var(--border,#d8ccb8);border-radius:10px;padding:8px 10px;width:100%;}',
      '.tsj-vastu-form-grid{display:grid;grid-template-columns:1fr;gap:8px;}',
      '.tsj-vastu-field{display:flex;flex-direction:column;gap:4px;}',
      '.tsj-vastu-label{font-size:0.82rem;font-weight:600;}',
      '.tsj-vastu-select{min-height:44px;padding:8px 10px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#fff);color:var(--text,#2c1e10);font-size:0.88rem;width:100%;}',
      '.tsj-vastu-score-banner.is-good{border-left:5px solid #16a34a;}',
      '.tsj-vastu-score-banner.is-mid{border-left:5px solid #d97706;}',
      '.tsj-vastu-score-banner.is-bad{border-left:5px solid #dc2626;}',
      '.tsj-vastu-score-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:10px;}',
      '.tsj-vastu-score-num{font-size:2rem;font-weight:800;line-height:1;}',
      '.tsj-vastu-score-num span{font-size:0.95rem;color:var(--muted,#6b5c4d);}',
      '.tsj-vastu-score-lbl{font-size:0.76rem;color:var(--muted,#6b5c4d);}',
      '.tsj-vastu-score-meta{display:flex;flex-direction:column;gap:2px;font-size:0.92rem;}',
      '.tsj-vastu-zone-pills{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;}',
      '.tsj-vastu-zone-pill{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:6px 8px;border-radius:8px;font-size:0.78rem;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);}',
      '.tsj-vastu-zone-pill.is-good{border-color:rgba(22,163,74,0.45);background:rgba(22,163,74,0.08);}',
      '.tsj-vastu-zone-pill.is-mid{border-color:rgba(217,119,6,0.45);background:rgba(217,119,6,0.08);}',
      '.tsj-vastu-zone-pill.is-bad{border-color:rgba(220,38,38,0.45);background:rgba(220,38,38,0.08);}',
      '.tsj-vastu-elem-row{margin-bottom:10px;}',
      '.tsj-vastu-elem-head{display:flex;justify-content:space-between;font-size:0.84rem;margin-bottom:4px;}',
      '.tsj-vastu-bar-bg{height:9px;border-radius:999px;background:rgba(128,128,128,0.18);overflow:hidden;}',
      '.tsj-vastu-bar-fill{height:100%;border-radius:999px;}',
      '.tsj-vastu-remedy-card{padding:10px;border-radius:10px;border:1px solid var(--border,#d8ccb8);margin-bottom:8px;background:var(--bg,#faf6ef);font-size:0.84rem;}',
      '.tsj-vastu-remedy-card p{margin:6px 0 0;}',
      '.tsj-vastu-remedy-hd{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;}',
      '.tsj-vastu-strip{font-size:0.8rem;color:var(--accent,#9a3412);}',
      '.tsj-vastu-kv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;}',
      '.tsj-vastu-kv{padding:10px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);display:flex;flex-direction:column;gap:3px;}',
      '.tsj-vastu-kv span{font-size:0.78rem;color:var(--muted,#6b5c4d);}',
      '.tsj-vastu-dir16-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;}',
      '.tsj-vastu-dir16-item{display:flex;align-items:flex-start;gap:8px;padding:8px;border-radius:10px;border:1px solid var(--border,#d8ccb8);background:var(--bg,#faf6ef);font-size:0.82rem;}',
      '.tsj-vastu-dot{width:12px;height:12px;border-radius:50%;flex-shrink:0;margin-top:4px;}',
      '.tsj-vastu-list{margin:0;padding-left:18px;font-size:0.86rem;line-height:1.55;}',
      '.tsj-vastu-list li{margin-bottom:6px;}',
      '.tsj-vastu-pdf-hero{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;}',
      '.tsj-vastu-btn-primary,.tsj-vastu-btn-outline{min-height:44px;padding:8px 14px;border-radius:10px;font-weight:700;font-size:0.88rem;cursor:pointer;}',
      '.tsj-vastu-btn-primary{background:var(--accent,#9a3412);color:#fff;border:none;}',
      '.tsj-vastu-btn-outline{background:var(--surface,#fffdf8);color:var(--text,#2c1e10);border:1px solid var(--border,#d8ccb8);}',
      '.tsj-vastu-toast{padding:8px 12px;border-radius:10px;background:rgba(22,163,74,0.14);border:1px solid rgba(22,163,74,0.4);font-size:0.84rem;font-weight:600;margin-bottom:10px;}'
    ].join('\n');
  }

  function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = getVastuStyles();
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------------
   * 8. Interactive Mounter (Zero Inline Handlers + Clean Cleanup)
   * ------------------------------------------------------------------------ */
  function mountVastuPage(container, ctx, opts) {
    if (!container) return null;
    if (typeof container.__tsjVastuCleanup === 'function') {
      container.__tsjVastuCleanup();
    }
    injectStyles();

    var options = opts || {};
    var state = Object.assign(createDefaultState(), options.initialState || {});
    var currentCtx = ctx || {};
    var mounted = true;

    function render() {
      if (!mounted) return;
      container.innerHTML = renderVastuHtml(state, currentCtx);
    }

    async function handlePdfExport() {
      var html = buildVastuReportHtml(state, currentCtx);
      var fileName = 'TSJ90_Vastu_Report_' + new Date().toISOString().slice(0, 10) + '.pdf';
      var api = (currentCtx && currentCtx.api) || (root && root.astroAPI);
      try {
        if (root && root.TsjPdfSaver && typeof root.TsjPdfSaver.saveHtmlAsPdf === 'function') {
          var saveRes = await root.TsjPdfSaver.saveHtmlAsPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          state.toast = (saveRes && saveRes.ok === false)
            ? 'PDF सेव करने में त्रुटि आई, कृपया पुनः प्रयास करें।'
            : 'वास्तु रिपोर्ट PDF सेव हो गई।';
        } else if (api && typeof api.generateReportPdf === 'function') {
          var apiRes = await api.generateReportPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          state.toast = (apiRes && apiRes.ok === false)
            ? 'PDF सेव करने में त्रुटि आई, कृपया पुनः प्रयास करें।'
            : 'वास्तु रिपोर्ट PDF/Print के लिए तैयार है।';
        } else {
          state.toast = 'वास्तु रिपोर्ट HTML तैयार है (ऑफ़लाइन प्रिंट उपलब्ध)।';
        }
      } catch (_err) {
        state.toast = 'PDF सेव करने में त्रुटि आई, कृपया पुनः प्रयास करें।';
      }
      render();
    }

    function handleClick(ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-vastu-action]') : null;
      if (!btn || !container.contains(btn)) return;
      var action = btn.getAttribute('data-vastu-action');
      state.toast = '';

      if (action === 'switch-tab') {
        state.activeTab = btn.getAttribute('data-tab') || 'chakra';
        render();
      } else if (action === 'set-facing') {
        state.facing = btn.getAttribute('data-facing') || 'E';
        render();
      } else if (action === 'select-slice') {
        state.selectedSlice = btn.getAttribute('data-dir') || 'NE';
        render();
      } else if (action === 'ai-vision-vastu') {
        var inp = container.querySelector('#tsjVastuVisionFile');
        if (inp) {
          inp.onchange = function () {
            var file = inp.files && inp.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = async function () {
              var outBox = container.querySelector('#tsjVastuVisionOut') || document.getElementById('tsjVastuVisionOut');
              if (outBox) { outBox.style.display = 'block'; outBox.textContent = '⏳ Gemini Vision वास्तु नक्शा/फोटो का विश्लेषण कर रहा है...'; }
              if (root && root.TsjGeminiAi && typeof root.TsjGeminiAi.analyzeImageWithGemini === 'function') {
                var r = await root.TsjGeminiAi.analyzeImageWithGemini({ base64Data: String(reader.result || ''), mimeType: file.type || 'image/jpeg', mode: 'vastu' });
                if (outBox) outBox.textContent = r && r.ok ? r.text : ((r && r.messageHi) || 'त्रुटि आई।');
              }
            };
            reader.readAsDataURL(file);
          };
          inp.click();
        }
        return;
      }
      if (action === 'export-pdf') {
        handlePdfExport();
      }
    }

    function handleChange(ev) {
      var sel = ev.target && ev.target.closest ? ev.target.closest('[data-vastu-select]') : null;
      if (!sel || !container.contains(sel)) return;
      var kind = sel.getAttribute('data-vastu-select');
      if (kind === 'zone') {
        var zoneId = sel.getAttribute('data-zone-id');
        if (zoneId) {
          state.placements[zoneId] = sel.value;
          state.selectedSlice = sel.value === 'OPEN' ? 'NE' : sel.value;
          state.toast = '';
          render();
        }
      }
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('change', handleChange);

    function destroy() {
      mounted = false;
      container.removeEventListener('click', handleClick);
      container.removeEventListener('change', handleChange);
      if (container.__tsjVastuCleanup === destroy) {
        delete container.__tsjVastuCleanup;
      }
    }
    container.__tsjVastuCleanup = destroy;

    render();
    return {
      destroy: destroy,
      getState: function () { return Object.assign({}, state); },
      updateContext: function (nextCtx) {
        currentCtx = nextCtx || {};
        render();
      }
    };
  }

  return {
    VERSION: VERSION,
    VASTU_TABS: VASTU_TABS,
    VASTU_FACINGS: VASTU_FACINGS,
    VASTU_DIRECTIONS_16: VASTU_DIRECTIONS_16,
    VASTU_ZONES_10: VASTU_ZONES_10,
    VASTU_DEVATAS_45: VASTU_DEVATAS_45,
    PANCHA_TATTVA_META: PANCHA_TATTVA_META,
    createDefaultState: createDefaultState,
    evaluateVastu: evaluateVastu,
    evaluateKundliVastu: evaluateKundliVastu,
    buildVastuReportHtml: buildVastuReportHtml,
    getVastuStyles: getVastuStyles,
    renderVastuHtml: renderVastuHtml,
    mountVastuPage: mountVastuPage
  };
}));
