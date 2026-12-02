'use strict';
/**
 * Shreeji Jyotish Kendra — Question-Based Faladesh Consultation Engine (Ultimate Release)
 * Production-ready Browser + Node UMD module exposing `window.SjkFaladeshEngine` and `module.exports`.
 *
 * Design Guarantees:
 * - Zero mutation of input chart, gocharData, sutras, lessons, or ruleOverlays.
 * - Strictly read-only over unified-sutras.json, guruji-lessons.json, and user rule overlays.
 * - Never silently substitutes D1 when a required Divisional Chart (Varga) is missing.
 * - Never presents arbitrary percentages as scientific probabilities; exposes transparent,
 *   user-customizable heuristic weights with explicit methodology & limitation disclosures.
 * - Includes strict non-medical disclaimers on `santan` and `health` consultation modules.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkFaladeshEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function (global) {

  // =========================================================================
  // 1. CONSTANTS & CANONICAL ASTROLOGICAL TABLES
  // =========================================================================

  const SIGN_NAMES_HI = ['', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];
  const SIGN_NAMES_EN = ['', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  const SIGN_LORDS = { 1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me', 7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju' };
  const MOVABLE_SIGNS = new Set([1, 4, 7, 10]);
  const FIXED_SIGNS = new Set([2, 5, 8, 11]);
  const DUAL_SIGNS = new Set([3, 6, 9, 12]);
  const WATER_SIGNS = new Set([4, 8, 12]);

  const PLANET_META = {
    Su: { code: 'Su', shortHi: 'सू', nameHi: 'सूर्य', nameEn: 'Sun', nature: 'cruel' },
    Mo: { code: 'Mo', shortHi: 'चं', nameHi: 'चन्द्र', nameEn: 'Moon', nature: 'benefic' },
    Ma: { code: 'Ma', shortHi: 'मं', nameHi: 'मंगल', nameEn: 'Mars', nature: 'malefic' },
    Me: { code: 'Me', shortHi: 'बु', nameHi: 'बुध', nameEn: 'Mercury', nature: 'benefic' },
    Ju: { code: 'Ju', shortHi: 'गु', nameHi: 'गुरु', nameEn: 'Jupiter', nature: 'benefic' },
    Ve: { code: 'Ve', shortHi: 'शु', nameHi: 'शुक्र', nameEn: 'Venus', nature: 'benefic' },
    Sa: { code: 'Sa', shortHi: 'श', nameHi: 'शनि', nameEn: 'Saturn', nature: 'malefic' },
    Ra: { code: 'Ra', shortHi: 'रा', nameHi: 'राहु', nameEn: 'Rahu', nature: 'malefic' },
    Ke: { code: 'Ke', shortHi: 'के', nameHi: 'केतु', nameEn: 'Ketu', nature: 'malefic' }
  };

  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
  const NATURAL_BENEFICS = new Set(['Ju', 'Ve', 'Me', 'Mo']);
  const NATURAL_MALEFICS = new Set(['Sa', 'Ma', 'Ra', 'Ke', 'Su']);

  const DRISHTI_OFFSETS = {
    Su: [7], Mo: [7], Me: [7], Ve: [7],
    Ma: [4, 7, 8], Ju: [5, 7, 9], Sa: [3, 7, 10], Ra: [5, 7, 9], Ke: [5, 7, 9]
  };

  const EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8 };
  const DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2 };
  const OWN_SIGNS = { Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8] };
  const MOOLTRIKONA_SIGN = { Su: 5, Mo: 2, Ma: 1, Me: 6, Ju: 9, Ve: 7, Sa: 11 };

  const NATURAL_FRIENDS = {
    Su: ['Mo', 'Ma', 'Ju'],
    Mo: ['Su', 'Me'],
    Ma: ['Su', 'Mo', 'Ju'],
    Me: ['Su', 'Ve'],
    Ju: ['Su', 'Mo', 'Ma'],
    Ve: ['Me', 'Sa'],
    Sa: ['Me', 'Ve'],
    Ra: ['Me', 'Ve', 'Sa'],
    Ke: ['Ma', 'Ju', 'Ve']
  };
  const NATURAL_ENEMIES = {
    Su: ['Ve', 'Sa'],
    Mo: [],
    Ma: ['Me'],
    Me: ['Mo'],
    Ju: ['Me', 'Ve'],
    Ve: ['Su', 'Mo'],
    Sa: ['Su', 'Mo', 'Ma'],
    Ra: ['Su', 'Mo', 'Ma'],
    Ke: ['Su', 'Mo']
  };

  const DIGNITY_HI = {
    exalted: 'उच्च',
    mooltrikona: 'मूलत्रिकोण',
    own: 'स्वगृही',
    great_friend: 'अधिमित्र',
    friend: 'मित्र',
    neutral: 'सम',
    enemy: 'शत्रु',
    great_enemy: 'अधिशत्रु',
    debilitated: 'नीच'
  };

  const DIGNITY_SCORE = {
    exalted: 2,
    mooltrikona: 1.75,
    own: 1.5,
    great_friend: 1,
    friend: 0.75,
    neutral: 0,
    enemy: -0.75,
    great_enemy: -1.25,
    debilitated: -2
  };

  const KENDRAS = new Set([1, 4, 7, 10]);
  const TRIKONAS = new Set([1, 5, 9]);
  const UPACHAYAS = new Set([3, 6, 10, 11]);
  const DUSTHANAS = new Set([6, 8, 12]);

  const PLANET_ALIAS_MAP = {
    su: 'Su', sun: 'Su', surya: 'Su', 'सूर्य': 'Su', 'रवि': 'Su',
    mo: 'Mo', moon: 'Mo', chandra: 'Mo', 'चन्द्र': 'Mo', 'चंद्र': 'Mo', 'चंद्रमा': 'Mo', 'चन्द्रमा': 'Mo',
    ma: 'Ma', mars: 'Ma', mangal: 'Ma', kuja: 'Ma', 'मंगल': 'Ma', 'भौम': 'Ma',
    me: 'Me', mercury: 'Me', budh: 'Me', budha: 'Me', 'बुध': 'Me',
    ju: 'Ju', jupiter: 'Ju', guru: 'Ju', brihaspati: 'Ju', 'गुरु': 'Ju', 'बृहस्पति': 'Ju',
    ve: 'Ve', venus: 'Ve', shukra: 'Ve', 'शुक्र': 'Ve',
    sa: 'Sa', saturn: 'Sa', shani: 'Sa', 'शनि': 'Sa',
    ra: 'Ra', rahu: 'Ra', 'राहु': 'Ra',
    ke: 'Ke', ketu: 'Ke', 'केतु': 'Ke'
  };

  const HOUSE_LORD_ALIAS_MAP = {
    'लग्नेश': 1, 'प्रथमेश': 1, 'द्वितीयेश': 2, 'धनेश': 2, 'तृतीयेश': 3, 'पराक्रमेश': 3,
    'चतुर्थेश': 4, 'सुखेश': 4, 'पंचमेश': 5, 'पुत्रेश': 5, 'षष्ठेश': 6, 'रोगेश': 6,
    'सप्तमेश': 7, 'कलत्रेश': 7, 'अष्टमेश': 8, 'नवमेश': 9, 'भाग्येश': 9,
    'दशमेश': 10, 'कर्मेश': 10, 'एकादशेश': 11, 'लाभेश': 11, 'द्वादशेश': 12, 'व्ययेश': 12
  };

  const EVIDENCE_LABELS = Object.freeze({
    STRONG: 'Strong supporting evidence',
    MODERATE: 'Moderate supporting evidence',
    WEAK: 'Weak supporting evidence',
    CONTRADICTORY: 'Contradictory evidence',
    INSUFFICIENT: 'Insufficient evidence'
  });

  const EVIDENCE_LABEL_HI = Object.freeze({
    'Strong supporting evidence': 'सबल सहायक प्रमाण (Strong supporting evidence)',
    'Moderate supporting evidence': 'मध्यम सहायक प्रमाण (Moderate supporting evidence)',
    'Weak supporting evidence': 'सीमित / दुर्बल सहायक प्रमाण (Weak supporting evidence)',
    'Contradictory evidence': 'मिश्रित / विरोधाभासी प्रमाण (Contradictory evidence)',
    'Insufficient evidence': 'अपर्याप्त डेटा / प्रमाण (Insufficient evidence)'
  });

  const POSITIVE_RE = /(शुभ|लाभ|उन्नति|सुख|वृद्धि|सिद्धि|सफलता|प्राप्ति|धनी|राजयोग|बलवान|उच्च|भंग|परिहार|अनुकूल|समृद्धि|विवाह\s*योग|संतान\s*सुख|प्रगति|good|gain|success|prosper|auspicious|support|strong)/i;
  const NEGATIVE_RE = /(बाधा|कष्ट|विलंब|देरी|हानि|नाश|पीड़ित|नीच|दोष|अभाव|कमी|संघर्ष|रोग|अशुभ|विच्छेद|तलाक|कर्ज|दरिद्र|दुर्बल|delay|denial|loss|afflict|weak|debilitated|obstacle|separation|debt)/i;
  const DELAY_RE = /(विलंब|देरी|देर\s*से|शनि|मंद|delay|late|slow|postpone)/i;
  const DENIAL_RE = /(निषेध|विवाह\s*न|अभाव|विच्छेद|नाश|denial|no\s*marriage|barren|severe\s*affliction)/i;

  const STOPWORDS = new Set([
    'is', 'in', 'me', 'mein', 'ka', 'ki', 'ke', 'ko', 'se', 'par', 'hai', 'hoga', 'hogi', 'kab', 'kya', 'aur', 'ya',
    'the', 'for', 'and', 'with', 'of', 'my', 'will', 'can', 'how', 'when', 'what', 'chart', 'kundli', 'kundali',
    'कुंडली', 'में', 'का', 'की', 'के', 'को', 'से', 'पर', 'है', 'हैं', 'होगा', 'होगी', 'कब', 'क्या', 'और', 'या', 'मेरा', 'मेरी', 'मेरे', 'ग्रह', 'भाव'
  ]);

  // =========================================================================
  // 2. TRANSPARENT DEFAULT EVIDENCE WEIGHTS & DISCLOSURE
  // =========================================================================

  const DEFAULT_EVIDENCE_WEIGHTS = Object.freeze({
    natalHouse: 15,
    houseLord: 16,
    karaka: 12,
    divisionalChart: 14,
    strength: 10,
    classicalSutras: 13,
    dashaActivation: 12,
    transitSupport: 8
  });

  const WEIGHT_METADATA = Object.freeze({
    natalHouse: { labelHi: 'मूल भाव स्थिति (D1 Bhava)', labelEn: 'Natal House Condition' },
    houseLord: { labelHi: 'भावेश की स्थिति एवं बल', labelEn: 'House Lord Placement & Dignity' },
    karaka: { labelHi: 'नैसर्गिक कारक स्थिति', labelEn: 'Natural Karaka Strength' },
    divisionalChart: { labelHi: 'संबंधित वर्ग कुंडली (Varga)', labelEn: 'Divisional Chart Confirmation' },
    strength: { labelHi: 'ग्रह बल एवं अवस्था (Shadbala/Dignity)', labelEn: 'Planetary Strength & Dignity' },
    classicalSutras: { labelHi: 'शास्त्रीय सूत्र एवं नियम ओवरले', labelEn: 'Classical Sutras & Rule Overlays' },
    dashaActivation: { labelHi: 'वर्तमान विंशोत्तरी दशा सक्रियता', labelEn: 'Current Dasha Activation' },
    transitSupport: { labelHi: 'गोचर समर्थन (Gochar)', labelEn: 'Transit Support' }
  });

  const EVIDENCE_METHODOLOGY_DISCLOSURE = Object.freeze({
    isScientificProbability: false,
    titleHi: 'पारदर्शी प्रमाण-भार एवं सीमाएँ (Methodology & Limitations)',
    summaryHi: 'इस फलादेश इंजन में प्रयुक्त भार (Weights) पारंपरिक पाराशरी ज्योतिष के पारदर्शी परामर्श-मानक हैं, इन्हें वैज्ञानिक संभाव्यता (Scientific Probability) या निश्चित प्रतिशत के रूप में नहीं देखा जाना चाहिए। उपयोगकर्ता आवश्यकतानुसार इन भारों को अनुकूलित (Customize) कर सकते हैं।',
    assumptionsHi: [
      'संपूर्ण राशि भाव (Whole Sign) अथवा कुंडली में प्रदत्त भाव संख्या के आधार पर पाराशरी दृष्टि व भावेश गणना की गई है।',
      'यदि कोई आवश्यक वर्ग कुंडली (D9/D10/D2/D7/D24/D4/D30), षड्बल, दशा या गोचर अनुपलब्ध है, तो उसके स्थान पर D1 या काल्पनिक मान नहीं भरा जाता, बल्कि अनुपलब्धता को स्पष्ट रूप से चिह्नित किया जाता है।',
      'शास्त्रीय सूत्रों के साथ देश-काल-पात्र (Desh-Kaal-Patra), पारिवारिक पृष्ठभूमि और जन्म समय की सटीकता का अंतिम मूल्यांकन योग्य ज्योतिषी द्वारा आवश्यक है।'
    ],
    limitationsHi: [
      'जन्म समय में कुछ मिनटों का अंतर भी लग्न संधि और सूक्ष्म वर्ग कुंडलियों (D7, D9, D10, D24, D30) को बदल सकता है।',
      'पाठ्य-आधारित (Textual) शास्त्रीय सूत्रों का मिलान ग्रह-भाव-विषय संकेतों पर आधारित है और पूर्ण मानव-विवेक का विकल्प नहीं है।',
      'संतान एवं स्वास्थ्य विषयों में यह केवल पारंपरिक ज्योतिषीय संकेतक है — चिकित्सकीय निदान या उपचार की सलाह कदापि नहीं।'
    ]
  });

  // =========================================================================
  // 3. 8 SPECIALIZED CONSULTATION TOPICS
  // =========================================================================

  const CONSULTATION_TOPICS = Object.freeze({
    marriage: {
      id: 'marriage',
      titleHi: 'विवाह एवं दांपत्य विचार (Vivah)',
      titleEn: 'Marriage & Partnership (Delay vs Denial)',
      subtitleHi: 'विवाह योग, विलंब बनाम गंभीर बाधा (Delay vs Denial), जीवनसाथी व दांपत्य सामंजस्य',
      primaryHouses: [7],
      secondaryHouses: [2, 11, 4],
      cautionHouses: [6, 8, 12],
      karakas: ['Ve', 'Ju'],
      primaryVarga: 'D9',
      secondaryVargas: ['D1'],
      categories: ['marriage', 'marriage_compatibility', 'relationship'],
      keywords: [
        'विवाह', 'शादी', 'दांपत्य', 'जीवनसाथी', 'पति', 'पत्नी', 'सप्तम', 'सप्तमेश', 'कलत्र', 'मांगलिक', 'तलाक', 'विलंब', 'नवमांश',
        'vivah', 'shaadi', 'shadi', 'marriage', 'spouse', 'husband', 'wife', 'marital', 'delay', 'denial', 'divorce', 'manglik', 'navamsha', 'partner'
      ],
      specialAnalysis: 'delay_vs_denial',
      isNonMedical: false,
      disclaimerHi: null
    },
    career: {
      id: 'career',
      titleHi: 'करियर, नौकरी एवं व्यापार विचार (Karma & Ajivika)',
      titleEn: 'Career, Service & Business',
      subtitleHi: 'नौकरी बनाम व्यापार झुकाव, पदोन्नति, कार्यक्षेत्र स्थिरता एवं दशमांश (D10) विश्लेषण',
      primaryHouses: [10],
      secondaryHouses: [6, 7, 2, 11, 9],
      cautionHouses: [8, 12],
      karakas: ['Su', 'Sa', 'Me', 'Ju'],
      primaryVarga: 'D10',
      secondaryVargas: ['D9'],
      categories: ['career', 'profession', 'business', 'rajayoga'],
      keywords: [
        'करियर', 'नौकरी', 'व्यापार', 'व्यवसाय', 'कर्म', 'दशम', 'दशमेश', 'पदोन्नति', 'सरकारी', 'रोजगार', 'आजीविका', 'दशमांश', 'साझेदारी',
        'career', 'job', 'service', 'business', 'profession', 'promotion', 'work', 'employment', 'trade', 'startup', 'dashamsha', 'naukri', 'vyapar'
      ],
      specialAnalysis: 'service_vs_business',
      isNonMedical: false,
      disclaimerHi: null
    },
    wealth: {
      id: 'wealth',
      titleHi: 'धन, आय एवं आर्थिक स्थिरता (Dhan & Financial Stability)',
      titleEn: 'Wealth & Financial Stability',
      subtitleHi: 'धन योग, संचय, आय के स्रोत, ऋण-व्यय संतुलन एवं होरा (D2) मूल्यांकन',
      primaryHouses: [2, 11],
      secondaryHouses: [5, 9, 10],
      cautionHouses: [12, 6, 8],
      karakas: ['Ju', 'Ve', 'Me'],
      primaryVarga: 'D2',
      secondaryVargas: ['D9'],
      categories: ['wealth', 'finance', 'dhan', 'yoga'],
      keywords: [
        'धन', 'पैसा', 'आय', 'बचत', 'आर्थिक', 'लक्ष्मी', 'धनेश', 'लाभेश', 'कर्ज', 'ऋण', 'दरिद्र', 'निवेश', 'समृद्धि', 'होरा',
        'wealth', 'money', 'finance', 'financial', 'income', 'savings', 'stability', 'debt', 'dhan', 'paisa', 'prosperity', 'hora'
      ],
      specialAnalysis: 'wealth_stability',
      isNonMedical: false,
      disclaimerHi: null
    },
    santan: {
      id: 'santan',
      titleHi: 'संतान एवं सप्तमांश विचार (Santan — पारंपरिक ज्योतिष)',
      titleEn: 'Children / Progeny (Traditional Jyotish Only)',
      subtitleHi: 'पंचम भाव, पंचमेश, गुरु कारक एवं सप्तमांश (D7) का पारंपरिक शास्त्रीय परीक्षण',
      primaryHouses: [5],
      secondaryHouses: [9, 2, 11],
      cautionHouses: [6, 8, 12],
      karakas: ['Ju'],
      primaryVarga: 'D7',
      secondaryVargas: ['D9'],
      categories: ['children', 'santan', 'progeny'],
      keywords: [
        'संतान', 'पुत्र', 'पुत्री', 'बच्चा', 'बच्चे', 'औलाद', 'पंचम', 'पंचमेश', 'गर्भ', 'सप्तमांश',
        'santan', 'santaan', 'putra', 'child', 'children', 'progeny', 'baby', 'conception', 'saptamsha'
      ],
      specialAnalysis: 'santan_traditional',
      isNonMedical: true,
      disclaimerHi: 'महत्वपूर्ण अस्वीकरण (Non-Medical Disclaimer): यह विश्लेषण पूर्णतः पारंपरिक वैदिक ज्योतिषीय सिद्धांतों पर आधारित है। यह किसी भी प्रकार का चिकित्सीय (Medical), प्रजनन (Fertility) या गर्भावस्था संबंधी निदान, परीक्षण अथवा उपचार परामर्श नहीं है। किसी भी स्वास्थ्य या प्रजनन विषय के लिए सदैव योग्य चिकित्सक (Qualified Doctor / Gynecologist) से परामर्श लें।'
    },
    education: {
      id: 'education',
      titleHi: 'शिक्षा, विद्या एवं परीक्षा विचार (Vidya)',
      titleEn: 'Education & Academic Pursuits',
      subtitleHi: 'बुनियादी शिक्षा (H4), मेधा व उपाधि (H5), उच्च शिक्षा (H9) एवं चतुर्विंशांश (D24)',
      primaryHouses: [4, 5],
      secondaryHouses: [9, 2],
      cautionHouses: [6, 8, 12],
      karakas: ['Me', 'Ju'],
      primaryVarga: 'D24',
      secondaryVargas: ['D9'],
      categories: ['education', 'vidya', 'intelligence'],
      keywords: [
        'शिक्षा', 'विद्या', 'पढ़ाई', 'परीक्षा', 'डिग्री', 'उच्च शिक्षा', 'बुद्धि', 'मेधा', 'चतुर्विंशांश', 'प्रतियोगी',
        'education', 'vidya', 'study', 'studies', 'exam', 'degree', 'college', 'academic', 'padhai', 'shiksha', 'chaturvimshamsha'
      ],
      specialAnalysis: 'education_tiers',
      isNonMedical: false,
      disclaimerHi: null
    },
    foreign: {
      id: 'foreign',
      titleHi: 'विदेश यात्रा, प्रवास एवं स्थायी निवास (Foreign Travel & Settlement)',
      titleEn: 'Foreign Travel vs Temporary Residence vs Long-Term Settlement',
      subtitleHi: 'अल्पकालिक यात्रा, अस्थायी कार्य/शिक्षा प्रवास तथा दीर्घकालिक/स्थायी विदेश निवास का पृथक विश्लेषण',
      primaryHouses: [12, 9],
      secondaryHouses: [3, 7, 4, 10],
      cautionHouses: [8],
      karakas: ['Ra', 'Sa', 'Mo', 'Ve'],
      primaryVarga: 'D9',
      secondaryVargas: ['D4', 'D10'],
      categories: ['foreign', 'travel', 'settlement'],
      keywords: [
        'विदेश', 'प्रवास', 'यात्रा', 'वीजा', 'परदेश', 'निवास', 'द्वादश', 'नवम', 'विदेशी',
        'foreign', 'abroad', 'overseas', 'travel', 'visa', 'immigration', 'settlement', 'residence', 'pr', 'videsh', 'prayas'
      ],
      specialAnalysis: 'travel_vs_settlement',
      isNonMedical: false,
      disclaimerHi: null
    },
    property: {
      id: 'property',
      titleHi: 'भूमि, भवन एवं वाहन सुख (Bhumi & Vahan)',
      titleEn: 'Property, Land & Vehicles',
      subtitleHi: 'चतुर्थ भाव, चतुर्थेश, मंगल-शुक्र कारक एवं चतुर्थांश (D4) / षोडशांश (D16) परीक्षण',
      primaryHouses: [4],
      secondaryHouses: [2, 11, 9],
      cautionHouses: [6, 8, 12],
      karakas: ['Ma', 'Ve', 'Mo'],
      primaryVarga: 'D4',
      secondaryVargas: ['D16', 'D9'],
      categories: ['property', 'vehicle', 'vastu', 'assets'],
      keywords: [
        'भूमि', 'भवन', 'मकान', 'घर', 'जमीन', 'संपत्ति', 'प्रॉपर्टी', 'वाहन', 'गाड़ी', 'चतुर्थ', 'चतुर्थेश', 'चतुर्थांश',
        'property', 'land', 'house', 'home', 'real estate', 'vehicle', 'car', 'bhumi', 'makan', 'vahan', 'chaturthamsha'
      ],
      specialAnalysis: 'property_and_vehicle',
      isNonMedical: false,
      disclaimerHi: null
    },
    health: {
      id: 'health',
      titleHi: 'स्वास्थ्य एवं शारीरिक बल संकेत (पारंपरिक ज्योतिषीय दृष्टिकोण)',
      titleEn: 'Traditional Astrological Health Indicators (Non-Medical)',
      subtitleHi: 'लग्न बल, षष्ठ-अष्टम-द्वादश संकेतक, सूर्य-चन्द्र-शनि स्थिति एवं त्रिंशांश (D30)',
      primaryHouses: [1, 6],
      secondaryHouses: [8, 12, 5],
      cautionHouses: [6, 8, 12],
      karakas: ['Su', 'Mo', 'Sa', 'Ma'],
      primaryVarga: 'D30',
      secondaryVargas: ['D9'],
      categories: ['health', 'disease', 'longevity'],
      keywords: [
        'स्वास्थ्य', 'रोग', 'बीमारी', 'शरीर', 'तनाव', 'आरोग्य', 'लग्न', 'षष्ठ', 'अष्टम', 'त्रिंशांश', 'आयु',
        'health', 'disease', 'illness', 'vitality', 'wellness', 'swasthya', 'rog', 'bimari', 'trimsamsha'
      ],
      specialAnalysis: 'health_traditional',
      isNonMedical: true,
      disclaimerHi: 'महत्वपूर्ण अस्वीकरण (Non-Medical Disclaimer): इस खंड में दिए गए बिंदु केवल पारंपरिक वैदिक ज्योतिषीय संकेतकों (Traditional Astrological Indicators) को दर्शाते हैं। यह किसी भी रोग का चिकित्सकीय निदान (Medical Diagnosis), भविष्यवाणी या उपचार सलाह नहीं है। किसी भी शारीरिक या मानसिक स्वास्थ्य समस्या के लिए कृपया योग्य चिकित्सक (Licensed Medical Professional) से परामर्श लें।'
    }
  });

  // =========================================================================
  // 4. UTILITY & NORMALIZATION HELPERS
  // =========================================================================

  function normStr(s) {
    return String(s || '').normalize('NFC').replace(/[\u200B-\u200D\uFEFF]/g, '').toLowerCase().trim();
  }

  function tokenize(s) {
    return normStr(s)
      .split(/[\s,.;:!?/()[\]{}"'—–\-|।]+/)
      .filter(t => t.length >= 2 && !STOPWORDS.has(t));
  }

  function houseFrom(baseSign, targetSign) {
    const b = Number(baseSign);
    const t = Number(targetSign);
    if (!Number.isFinite(b) || !Number.isFinite(t)) return null;
    return ((t - b + 12) % 12) + 1;
  }

  function signForHouse(ascSign, houseNum) {
    const a = Number(ascSign);
    const h = Number(houseNum);
    if (!Number.isFinite(a) || !Number.isFinite(h)) return null;
    return ((a - 1 + (h - 1)) % 12) + 1;
  }

  function getRuledHouses(ascSign, planetCode) {
    if (!Number.isFinite(Number(ascSign))) return [];
    const owned = [];
    for (let h = 1; h <= 12; h++) {
      if (SIGN_LORDS[signForHouse(ascSign, h)] === planetCode) owned.push(h);
    }
    return owned;
  }

  function getAspectsCast(houseNum, planetCode) {
    const h = Number(houseNum);
    if (!Number.isFinite(h) || h < 1 || h > 12) return [];
    return (DRISHTI_OFFSETS[planetCode] || [7]).map(off => ((h - 1 + (off - 1)) % 12) + 1);
  }

  function resolveDignity(planetCode, signNum, rawDignity) {
    if (rawDignity && typeof rawDignity === 'object' && rawDignity.code && DIGNITY_HI[rawDignity.code]) {
      return { code: rawDignity.code, labelHi: rawDignity.labelHi || DIGNITY_HI[rawDignity.code], score: DIGNITY_SCORE[rawDignity.code] ?? 0 };
    }
    if (typeof rawDignity === 'string' && DIGNITY_HI[rawDignity]) {
      return { code: rawDignity, labelHi: DIGNITY_HI[rawDignity], score: DIGNITY_SCORE[rawDignity] ?? 0 };
    }
    const s = Number(signNum);
    if (!Number.isFinite(s) || !PLANET_META[planetCode]) {
      return { code: 'neutral', labelHi: 'सम', score: 0 };
    }
    if (EXALT_SIGN[planetCode] === s) return { code: 'exalted', labelHi: 'उच्च', score: DIGNITY_SCORE.exalted };
    if (DEBIL_SIGN[planetCode] === s) return { code: 'debilitated', labelHi: 'नीच', score: DIGNITY_SCORE.debilitated };
    if (MOOLTRIKONA_SIGN[planetCode] === s) return { code: 'mooltrikona', labelHi: 'मूलत्रिकोण', score: DIGNITY_SCORE.mooltrikona };
    if ((OWN_SIGNS[planetCode] || []).includes(s)) return { code: 'own', labelHi: 'स्वगृही', score: DIGNITY_SCORE.own };
    const signLord = SIGN_LORDS[s];
    if ((NATURAL_FRIENDS[planetCode] || []).includes(signLord)) return { code: 'friend', labelHi: 'मित्र', score: DIGNITY_SCORE.friend };
    if ((NATURAL_ENEMIES[planetCode] || []).includes(signLord)) return { code: 'enemy', labelHi: 'शत्रु', score: DIGNITY_SCORE.enemy };
    return { code: 'neutral', labelHi: 'सम', score: 0 };
  }

  function normalizeHouseToken(raw) {
    if (typeof raw === 'number' && raw >= 1 && raw <= 12) return raw;
    const m = String(raw || '').trim().match(/^h?(\d{1,2})$/i);
    if (!m) return null;
    const n = Number(m[1]);
    return n >= 1 && n <= 12 ? n : null;
  }

  function normalizePlanetToken(raw, ascSign) {
    if (!raw) return null;
    const trimmed = String(raw).trim();
    if (PLANET_META[trimmed]) return trimmed;
    const lower = normStr(trimmed);
    if (PLANET_ALIAS_MAP[lower]) return PLANET_ALIAS_MAP[lower];
    if (HOUSE_LORD_ALIAS_MAP[trimmed] && Number.isFinite(Number(ascSign))) {
      const h = HOUSE_LORD_ALIAS_MAP[trimmed];
      return SIGN_LORDS[signForHouse(ascSign, h)] || null;
    }
    return null;
  }

  function normalizeSutrasInput(sutras) {
    if (Array.isArray(sutras)) return sutras;
    if (sutras && Array.isArray(sutras.sutras)) return sutras.sutras;
    return [];
  }

  function normalizeLessonsInput(lessons) {
    if (Array.isArray(lessons)) return lessons;
    if (lessons && Array.isArray(lessons.lessons)) return lessons.lessons;
    return [];
  }

  function classifySourceBook(sourceBook) {
    const t = normStr(sourceBook);
    if (t.includes('overlay') || t.includes('custom') || t.includes('user')) return 'overlay';
    if (t.includes('bphs') || t.includes('parashara')) return 'bphs';
    if (t.includes('phaladeepika') || t.includes('फलदीपिका')) return 'phaladeepika';
    if (t.includes('premium') || t.includes('प्रीमियम')) return 'premium';
    return 'guruji';
  }

  function detectPolarity(text) {
    const s = String(text || '');
    const pos = POSITIVE_RE.test(s);
    const neg = NEGATIVE_RE.test(s);
    if (pos && neg) return 'MIXED';
    if (pos) return 'SUPPORTING';
    if (neg) return 'OPPOSING';
    return 'NEUTRAL';
  }

  function normalizeWeights(customWeights) {
    const merged = {};
    let total = 0;
    for (const key of Object.keys(DEFAULT_EVIDENCE_WEIGHTS)) {
      const raw = customWeights && customWeights[key] !== undefined ? Number(customWeights[key]) : DEFAULT_EVIDENCE_WEIGHTS[key];
      const val = Number.isFinite(raw) && raw >= 0 ? raw : DEFAULT_EVIDENCE_WEIGHTS[key];
      merged[key] = val;
      total += val;
    }
    if (total <= 0) {
      total = Object.values(DEFAULT_EVIDENCE_WEIGHTS).reduce((a, b) => a + b, 0);
      Object.assign(merged, DEFAULT_EVIDENCE_WEIGHTS);
    }
    const normalized = {};
    for (const key of Object.keys(merged)) {
      normalized[key] = Number((merged[key] / total).toFixed(4));
    }
    return { rawWeights: merged, normalizedWeights: normalized, totalWeightUnits: Number(total.toFixed(2)), isCustomized: Boolean(customWeights && Object.keys(customWeights).length > 0) };
  }

  function detectTopicFromQuestion(questionText, fallbackTopicId) {
    if (fallbackTopicId && CONSULTATION_TOPICS[fallbackTopicId]) return fallbackTopicId;
    const q = normStr(questionText);
    if (!q) return 'career';
    let bestId = 'career';
    let bestHits = 0;
    for (const topic of Object.values(CONSULTATION_TOPICS)) {
      let hits = 0;
      for (const kw of topic.keywords) {
        if (q.includes(normStr(kw))) hits += kw.length >= 4 ? 2 : 1;
      }
      if (hits > bestHits) {
        bestHits = hits;
        bestId = topic.id;
      }
    }
    return bestId;
  }

  // =========================================================================
  // 5. CHART SNAPSHOT & PLANETARY EXTRACTION
  // =========================================================================

  function extractChartSnapshot(chart) {
    if (!chart || !chart.lagna || !chart.planets || !Number.isFinite(Number(chart.lagna.signNum))) {
      return null;
    }
    const ascSign = Number(chart.lagna.signNum);
    const ascDeg = Number(chart.lagna.degreeInSign ?? chart.lagna.signDegree ?? chart.lagna.degInSign);
    const d9Planets = chart.vargas?.D9?.planets || null;
    const shadbalaRoot = chart.shadbala?.planets || chart.shadbala || null;
    const sav = chart.ashtakavarga?.sav || chart.ashtakavarga?.sarvashtakavarga || null;
    const bhavabala = chart.bhavabala?.houses || chart.bhavabala || null;

    const planetsByCode = {};
    const houseOccupants = {};
    for (let h = 1; h <= 12; h++) houseOccupants[h] = [];

    for (const code of PLANET_CODES_9) {
      const p = chart.planets[code];
      if (!p || !Number.isFinite(Number(p.signNum))) continue;
      const signNum = Number(p.signNum);
      const house = Number(p.houseNumber) || houseFrom(ascSign, signNum);
      houseOccupants[house].push(code);

      const d9Sign = d9Planets?.[code]?.signNum;
      const sbEntry = shadbalaRoot?.[code] || null;
      const shadbalaRupas = sbEntry
        ? Number(sbEntry.totalRupas ?? sbEntry.rupas ?? sbEntry.total ?? sbEntry.strengthRupas)
        : null;
      const shadbalaRequired = sbEntry
        ? Number(sbEntry.requiredRupas ?? sbEntry.minRupas ?? null)
        : null;

      planetsByCode[code] = {
        code,
        nameHi: PLANET_META[code].nameHi,
        nameEn: PLANET_META[code].nameEn,
        shortHi: p.shortHi || PLANET_META[code].shortHi,
        signNum,
        signHi: p.signHi || SIGN_NAMES_HI[signNum] || '—',
        house,
        dms: p.dms || '—',
        nakshatraHi: p.nakshatraHi || '—',
        pada: p.pada || null,
        lordship: getRuledHouses(ascSign, code),
        dignity: resolveDignity(code, signNum, p.dignity),
        retrograde: Boolean(p.retrograde),
        combust: Boolean(p.combust),
        vargottama: Boolean(Number.isFinite(Number(d9Sign)) && Number(d9Sign) === signNum),
        aspects: getAspectsCast(house, code),
        isNaturalBenefic: NATURAL_BENEFICS.has(code),
        isNaturalMalefic: NATURAL_MALEFICS.has(code),
        shadbalaRupas: Number.isFinite(shadbalaRupas) ? Number(shadbalaRupas.toFixed(2)) : null,
        shadbalaRequired: Number.isFinite(shadbalaRequired) ? Number(shadbalaRequired.toFixed(2)) : null
      };
    }

    for (const code of Object.keys(planetsByCode)) {
      const p = planetsByCode[code];
      p.conjuncts = (houseOccupants[p.house] || []).filter(c => c !== code);
    }

    const houses = {};
    for (let h = 1; h <= 12; h++) {
      const sNum = signForHouse(ascSign, h);
      const lordCode = SIGN_LORDS[sNum];
      const occupants = houseOccupants[h] || [];
      const aspectedBy = Object.values(planetsByCode).filter(p => p.aspects.includes(h)).map(p => p.code);

      let savBindus = null;
      if (Array.isArray(sav)) savBindus = sav[sNum - 1] ?? sav[h - 1] ?? null;
      else if (sav && typeof sav === 'object') savBindus = sav[sNum] ?? sav[`sign_${sNum}`] ?? null;

      let bhavabalaRupas = null;
      if (Array.isArray(bhavabala) && bhavabala[h - 1]) bhavabalaRupas = bhavabala[h - 1].totalRupas ?? bhavabala[h - 1].rupas ?? null;
      else if (bhavabala && typeof bhavabala === 'object' && bhavabala[h]) bhavabalaRupas = bhavabala[h].totalRupas ?? bhavabala[h].rupas ?? null;

      houses[h] = {
        house: h,
        signNum: sNum,
        signHi: SIGN_NAMES_HI[sNum],
        lordCode,
        lordHi: PLANET_META[lordCode]?.nameHi || lordCode,
        occupants,
        aspectedBy,
        savBindus: Number.isFinite(Number(savBindus)) ? Number(savBindus) : null,
        bhavabalaRupas: Number.isFinite(Number(bhavabalaRupas)) ? Number(bhavabalaRupas) : null
      };
    }

    return {
      ascSign,
      ascSignHi: chart.lagna.signHi || SIGN_NAMES_HI[ascSign],
      ascDeg: Number.isFinite(ascDeg) ? ascDeg : null,
      moonSign: planetsByCode.Mo?.signNum || null,
      planets: planetsByCode,
      houses,
      hasShadbala: Object.values(planetsByCode).some(p => p.shadbalaRupas !== null),
      hasSav: Object.values(houses).some(h => h.savBindus !== null),
      hasBhavabala: Object.values(houses).some(h => h.bhavabalaRupas !== null)
    };
  }

  // =========================================================================
  // 6. INDIVIDUAL PIPELINE STEP EVALUATORS (STEPS 1 TO 14)
  // =========================================================================

  function assessHouseCondition(hInfo, snap, topic) {
    const beneficOcc = hInfo.occupants.filter(c => NATURAL_BENEFICS.has(c));
    const maleficOcc = hInfo.occupants.filter(c => NATURAL_MALEFICS.has(c));
    const beneficAsp = hInfo.aspectedBy.filter(c => NATURAL_BENEFICS.has(c));
    const maleficAsp = hInfo.aspectedBy.filter(c => NATURAL_MALEFICS.has(c));
    const lordInOwn = hInfo.occupants.includes(hInfo.lordCode);
    const lordAspects = hInfo.aspectedBy.includes(hInfo.lordCode);

    let polarityScore = 0;
    const notesHi = [];

    if (lordInOwn) { polarityScore += 1.5; notesHi.push(`भावेश ${hInfo.lordHi} स्वभाव (H${hInfo.house}) में स्थित`); }
    else if (lordAspects) { polarityScore += 1.0; notesHi.push(`भावेश ${hInfo.lordHi} की स्वभाव पर दृष्टि`); }

    if (beneficOcc.length) {
      polarityScore += beneficOcc.length * 0.8;
      notesHi.push(`शुभ ग्रह युति (${beneficOcc.map(c => PLANET_META[c].nameHi).join(', ')})`);
    }
    if (beneficAsp.includes('Ju')) {
      polarityScore += 1.0;
      notesHi.push('गुरु की शुभ दृष्टि');
    } else if (beneficAsp.length) {
      polarityScore += 0.5;
      notesHi.push(`शुभ दृष्टि (${beneficAsp.map(c => PLANET_META[c].nameHi).join(', ')})`);
    }

    if (maleficOcc.length) {
      // In Upachaya houses (6, 10, 11) for career/wealth, malefics like Ma/Sa/Su can also give drive
      const isUpachayaCareer = (topic.id === 'career' || topic.id === 'wealth') && UPACHAYAS.has(hInfo.house);
      polarityScore += isUpachayaCareer ? -0.35 * maleficOcc.length : -0.9 * maleficOcc.length;
      notesHi.push(`क्रूर/पाप ग्रह स्थिति (${maleficOcc.map(c => PLANET_META[c].nameHi).join(', ')})`);
    }
    if (maleficAsp.length) {
      polarityScore -= 0.55 * maleficAsp.length;
      notesHi.push(`पाप ग्रह दृष्टि (${maleficAsp.map(c => PLANET_META[c].nameHi).join(', ')})`);
    }

    if (hInfo.savBindus !== null) {
      if (hInfo.savBindus >= 30) { polarityScore += 0.7; notesHi.push(`SAV बलवान (${hInfo.savBindus} बिंदु)`); }
      else if (hInfo.savBindus < 25) { polarityScore -= 0.6; notesHi.push(`SAV कम (${hInfo.savBindus} बिंदु)`); }
    }

    const signal = polarityScore >= 0.75 ? 'supporting' : (polarityScore <= -0.75 ? 'opposing' : 'mixed');
    return {
      house: hInfo.house,
      role: topic.primaryHouses.includes(hInfo.house) ? 'primary' : 'secondary',
      signNum: hInfo.signNum,
      signHi: hInfo.signHi,
      lordCode: hInfo.lordCode,
      lordHi: hInfo.lordHi,
      occupants: hInfo.occupants,
      aspectedBy: hInfo.aspectedBy,
      savBindus: hInfo.savBindus,
      bhavabalaRupas: hInfo.bhavabalaRupas,
      signal,
      polarityScore: Number(polarityScore.toFixed(2)),
      notesHi: notesHi.length ? notesHi : ['भाव सामान्य अवस्था में है']
    };
  }

  function evaluateLordOrKaraka(code, roleLabelHi, snap, topic) {
    const p = snap.planets[code];
    if (!p) {
      return { code, nameHi: PLANET_META[code]?.nameHi || code, roleLabelHi, available: false, signal: 'missing', notesHi: ['ग्रह डेटा अनुपलब्ध'] };
    }
    let score = p.dignity.score;
    const notesHi = [`${p.nameHi} भाव H${p.house} (${p.signHi}) में ${p.dignity.labelHi}`];

    if (KENDRAS.has(p.house) || TRIKONAS.has(p.house)) {
      score += 0.9;
      notesHi.push('केंद्र/त्रिकोण में शुभ स्थान');
    } else if (UPACHAYAS.has(p.house) && (topic.id === 'career' || topic.id === 'wealth')) {
      score += 0.4;
      notesHi.push('उपचय भाव में कर्म/लाभ सहयोगी');
    } else if (DUSTHANAS.has(p.house)) {
      if (topic.id === 'foreign' && p.house === 12) {
        score += 0.8;
        notesHi.push('विदेश विषय हेतु द्वादश भाव सक्रिय');
      } else if (topic.id === 'health' && p.house === 6) {
        score -= 0.9;
        notesHi.push('षष्ठ भाव में स्वास्थ्य सावधानी संकेतक');
      } else {
        score -= 1.1;
        notesHi.push(`दुस्थान (H${p.house}) में स्थिति`);
      }
    }

    if (p.vargottama) { score += 0.9; notesHi.push('वर्गोत्तम (D1 व D9 समान राशि)'); }
    if (p.combust) { score -= 1.0; notesHi.push('सूर्य से अस्त (बल में कमी)'); }
    if (p.retrograde && code !== 'Ra' && code !== 'Ke') { notesHi.push('वक्री अवस्था (चेष्टा बल / विलंब संभावित)'); }

    const beneficAssoc = [...p.conjuncts, ...snap.houses[p.house].aspectedBy].filter(c => c !== code && NATURAL_BENEFICS.has(c));
    const maleficAssoc = [...p.conjuncts, ...snap.houses[p.house].aspectedBy].filter(c => c !== code && NATURAL_MALEFICS.has(c));
    if (beneficAssoc.includes('Ju')) { score += 0.7; notesHi.push('गुरु का शुभ प्रभाव'); }
    if (maleficAssoc.length >= 2) { score -= 0.8; notesHi.push(`एकाधिक पाप प्रभाव (${[...new Set(maleficAssoc)].map(c => PLANET_META[c].nameHi).join(', ')})`); }

    const signal = score >= 0.75 ? 'supporting' : (score <= -0.75 ? 'opposing' : 'mixed');
    return {
      code,
      nameHi: p.nameHi,
      roleLabelHi,
      available: true,
      house: p.house,
      signNum: p.signNum,
      signHi: p.signHi,
      dignity: p.dignity,
      retrograde: p.retrograde,
      combust: p.combust,
      vargottama: p.vargottama,
      conjuncts: p.conjuncts,
      signal,
      polarityScore: Number(score.toFixed(2)),
      notesHi
    };
  }

  function evaluateDivisionalChart(chart, snap, topic) {
    const reqVargas = [topic.primaryVarga, ...(topic.secondaryVargas || []).filter(v => v !== 'D1')];
    const uniqueVargas = [...new Set(reqVargas)];
    const vargaReports = [];
    const missingVargas = [];

    for (const vCode of uniqueVargas) {
      const vd = chart?.vargas?.[vCode];
      if (!vd || !Number.isFinite(Number(vd.lagnaSignNum))) {
        missingVargas.push(vCode);
        vargaReports.push({
          varga: vCode,
          isPrimary: vCode === topic.primaryVarga,
          available: false,
          signal: 'missing',
          noteHi: `${vCode} वर्ग कुंडली डेटा अनुपलब्ध है (D1 से प्रतिस्थापन नहीं किया गया)।`
        });
        continue;
      }

      const vAsc = Number(vd.lagnaSignNum);
      const vAscLord = SIGN_LORDS[vAsc];
      const primaryHouse = topic.primaryHouses[0];
      const vTopicSign = signForHouse(vAsc, primaryHouse);
      const vTopicLord = SIGN_LORDS[vTopicSign];

      const checkCodes = [...new Set([vAscLord, vTopicLord, ...topic.karakas])];
      let score = 0;
      const detailsHi = [`${vCode} लग्न: ${SIGN_NAMES_HI[vAsc]} (लग्नेश ${PLANET_META[vAscLord].nameHi})`];
      const planetStates = [];

      for (const c of checkCodes) {
        const vp = vd.planets?.[c];
        if (!vp || !Number.isFinite(Number(vp.signNum))) continue;
        const vSign = Number(vp.signNum);
        const vHouse = houseFrom(vAsc, vSign);
        const dig = resolveDignity(c, vSign, vp.dignity);
        const isVargottama = snap.planets[c] && snap.planets[c].signNum === vSign;
        let pScore = dig.score * 0.6;
        if (KENDRAS.has(vHouse) || TRIKONAS.has(vHouse)) pScore += 0.5;
        else if (DUSTHANAS.has(vHouse)) pScore -= 0.7;
        if (isVargottama) pScore += 0.5;
        score += pScore;

        planetStates.push({ code: c, nameHi: PLANET_META[c].nameHi, signNum: vSign, signHi: SIGN_NAMES_HI[vSign], house: vHouse, dignity: dig, vargottama: Boolean(isVargottama) });
        detailsHi.push(`${PLANET_META[c].nameHi}: ${SIGN_NAMES_HI[vSign]} (H${vHouse}, ${dig.labelHi}${isVargottama ? ', वर्गोत्तम' : ''})`);
      }

      const avg = planetStates.length ? score / planetStates.length : 0;
      const signal = avg >= 0.4 ? 'supporting' : (avg <= -0.4 ? 'opposing' : 'mixed');
      vargaReports.push({
        varga: vCode,
        isPrimary: vCode === topic.primaryVarga,
        available: true,
        lagnaSignNum: vAsc,
        lagnaSignHi: SIGN_NAMES_HI[vAsc],
        lagnaLord: vAscLord,
        topicHouse: primaryHouse,
        topicLord: vTopicLord,
        planetStates,
        signal,
        polarityScore: Number(avg.toFixed(2)),
        detailsHi
      });
    }

    const primaryReport = vargaReports.find(v => v.varga === topic.primaryVarga);
    const overallSignal = !primaryReport || !primaryReport.available ? 'missing' : primaryReport.signal;
    return { primaryVarga: topic.primaryVarga, vargaReports, missingVargas, signal: overallSignal };
  }

  function evaluateTopicSpecificPatterns(snap, topic, vargaEval) {
    const patterns = [];
    const meta = {};

    // Check Parivartana (mutual sign exchange) among topic houses
    const allTopicHouses = [...topic.primaryHouses, ...topic.secondaryHouses];
    for (let i = 0; i < allTopicHouses.length; i++) {
      for (let j = i + 1; j < allTopicHouses.length; j++) {
        const h1 = allTopicHouses[i];
        const h2 = allTopicHouses[j];
        const l1 = snap.houses[h1]?.lordCode;
        const l2 = snap.houses[h2]?.lordCode;
        if (l1 && l2 && l1 !== l2 && snap.planets[l1]?.house === h2 && snap.planets[l2]?.house === h1) {
          patterns.push({
            type: 'supporting',
            titleHi: `भाव परिवर्तन योग (H${h1} ↔ H${h2})`,
            detailHi: `${PLANET_META[l1].nameHi} (H${h1} स्वामी) व ${PLANET_META[l2].nameHi} (H${h2} स्वामी) में परस्पर राशि परिवर्तन है।`
          });
        }
      }
    }

    // Topic-specific deep differentiation
    if (topic.id === 'marriage') {
      const h7 = snap.houses[7];
      const l7 = snap.planets[h7.lordCode];
      const ve = snap.planets.Ve;
      const ju = snap.planets.Ju;
      const sa = snap.planets.Sa;
      const delayIndicators = [];
      const severeObstructionIndicators = [];
      const rescueIndicators = [];

      if (sa && (sa.house === 7 || sa.aspects.includes(7) || (l7 && (sa.house === l7.house || sa.aspects.includes(l7.house))))) {
        delayIndicators.push('शनि का सप्तम भाव या सप्तमेश से संबंध (विलंब का प्रमुख पारंपरिक संकेतक)');
      }
      if (l7 && l7.retrograde) delayIndicators.push(`सप्तमेश ${l7.nameHi} वक्री है (निर्णय/समय में विलंब संभावित)`);
      if (snap.planets.Ra && (snap.planets.Ra.house === 7 || snap.planets.Ra.house === 1)) {
        delayIndicators.push('राहु-केतु अक्ष (H1-H7) विवाह में विलंब या असामान्य परिस्थिति दर्शाता है');
      }
      if (ve && (ve.combust || ve.dignity.code === 'debilitated')) {
        delayIndicators.push(`शुक्र ${ve.combust ? 'अस्त' : 'नीचस्थ'} होने से दांपत्य फल में विलंब/प्रयास`);
      }

      const h7Malefics = h7.occupants.filter(c => NATURAL_MALEFICS.has(c)).length + h7.aspectedBy.filter(c => NATURAL_MALEFICS.has(c)).length;
      if (l7 && DUSTHANAS.has(l7.house) && (l7.dignity.code === 'debilitated' || l7.combust)) {
        severeObstructionIndicators.push(`सप्तमेश ${l7.nameHi} दुस्थान (H${l7.house}) में निर्बल/पीड़ित है`);
      }
      if (h7Malefics >= 3 && !h7.occupants.some(c => NATURAL_BENEFICS.has(c)) && !h7.aspectedBy.includes('Ju')) {
        severeObstructionIndicators.push('सप्तम भाव पर एकाधिक पाप प्रभाव और शुभ रक्षण का अभाव');
      }
      const d9Rep = vargaEval.vargaReports.find(v => v.varga === 'D9');
      if (d9Rep?.available && d9Rep.signal === 'opposing') {
        severeObstructionIndicators.push('नवमांश (D9) में सप्तम/कारक स्थिति कमजोर है');
      }

      if (ju && (ju.house === 7 || ju.aspects.includes(7) || (l7 && (ju.house === l7.house || ju.aspects.includes(l7.house))))) {
        rescueIndicators.push('गुरु की सप्तम भाव/सप्तमेश पर शुभ दृष्टि या युति (विवाह रक्षण)');
      }
      if (l7 && (KENDRAS.has(l7.house) || TRIKONAS.has(l7.house) || l7.dignity.score >= 1)) {
        rescueIndicators.push(`सप्तमेश ${l7.nameHi} केंद्र/त्रिकोण या सबल अवस्था में`);
      }
      if (d9Rep?.available && d9Rep.signal === 'supporting') {
        rescueIndicators.push('नवमांश (D9) से विवाह योग को स्पष्ट समर्थन');
      }

      let classification = 'timely_promise';
      let classificationHi = 'विवाह का स्पष्ट योग (सामान्य/अनुकूल समय)';
      if (severeObstructionIndicators.length >= 2 && rescueIndicators.length === 0) {
        classification = 'severe_obstruction_or_denial_risk';
        classificationHi = 'गंभीर बाधा / निषेध जोखिम (Denial Risk — किंतु दशा व उपाय से सूक्ष्म परीक्षण आवश्यक)';
      } else if (delayIndicators.length >= 1) {
        classification = 'delay_not_denial';
        classificationHi = 'विवाह में विलंब (Delay), निषेध (Denial) नहीं';
      }

      meta.delayVsDenial = { classification, classificationHi, delayIndicators, severeObstructionIndicators, rescueIndicators };
      patterns.push({
        type: classification === 'timely_promise' ? 'supporting' : 'mixed',
        titleHi: `विवाह वर्गीकरण: ${classificationHi}`,
        detailHi: `विलंब संकेतक: ${delayIndicators.length}, गंभीर बाधा संकेतक: ${severeObstructionIndicators.length}, रक्षण संकेतक: ${rescueIndicators.length}।`
      });
    }

    if (topic.id === 'career') {
      const l6 = snap.planets[snap.houses[6].lordCode];
      const l7 = snap.planets[snap.houses[7].lordCode];
      const l10 = snap.planets[snap.houses[10].lordCode];
      const me = snap.planets.Me;
      const sa = snap.planets.Sa;
      const su = snap.planets.Su;

      let serviceScore = 0;
      let businessScore = 0;
      if (l6 && (l6.house === 10 || l6.dignity.score >= 0.75)) serviceScore += 1.5;
      if (sa && (sa.house === 10 || sa.house === 6 || sa.dignity.score >= 1)) serviceScore += 1.2;
      if (su && (su.house === 10 || su.dignity.score >= 1)) serviceScore += 1.0;
      if (l10 && l10.house === 6) serviceScore += 1.2;

      if (l7 && (l7.house === 10 || l7.house === 11 || l7.dignity.score >= 0.75)) businessScore += 1.5;
      if (me && (me.house === 10 || me.house === 7 || me.house === 11 || me.dignity.score >= 1)) businessScore += 1.3;
      if (l10 && (l10.house === 7 || l10.house === 11)) businessScore += 1.2;

      const inclination = Math.abs(serviceScore - businessScore) <= 0.6
        ? 'balanced_hybrid'
        : (serviceScore > businessScore ? 'service_preferred' : 'business_preferred');
      const inclinationHi = inclination === 'service_preferred'
        ? 'नौकरी / सेवा क्षेत्र अधिक अनुकूल (Service / Job)'
        : (inclination === 'business_preferred' ? 'व्यापार / स्वतंत्र उद्यम अधिक अनुकूल (Business / Enterprise)' : 'नौकरी व व्यवसाय दोनों में संतुलित संभावना (Hybrid)');
      meta.serviceVsBusiness = { inclination, inclinationHi, serviceScore: Number(serviceScore.toFixed(2)), businessScore: Number(businessScore.toFixed(2)) };
      patterns.push({ type: 'supporting', titleHi: `आजीविका प्रवृत्ति: ${inclinationHi}`, detailHi: `दशमेश ${l10 ? l10.nameHi + ' (H' + l10.house + ')' : '—'}, षष्ठेश व सप्तमेश के तुलनात्मक बल के आधार पर।` });
    }

    if (topic.id === 'foreign') {
      const h12 = snap.houses[12];
      const h9 = snap.houses[9];
      const h4 = snap.houses[4];
      const l4 = snap.planets[h4.lordCode];
      const l9 = snap.planets[h9.lordCode];
      const l12 = snap.planets[h12.lordCode];
      const ra = snap.planets.Ra;

      const travelSignals = [];
      const tempResSignals = [];
      const settlementSignals = [];

      if (MOVABLE_SIGNS.has(snap.ascSign) || (snap.moonSign && MOVABLE_SIGNS.has(snap.moonSign))) travelSignals.push('चर लग्न/चन्द्र राशि (यात्रा प्रवृत्ति)');
      if (l9 && (l9.house === 3 || l9.house === 9 || l9.house === 12)) travelSignals.push(`नवमेश ${l9.nameHi} H${l9.house} में (दूरस्थ यात्रा)`);
      if (snap.houses[3].occupants.length > 0) travelSignals.push('तृतीय भाव में ग्रह स्थिति (अल्पकालिक यात्रा)');

      if (l12 && (l12.house === 10 || l12.house === 5 || l12.house === 9)) tempResSignals.push(`द्वादशेश ${l12.nameHi} H${l12.house} में (कार्य/शिक्षा हेतु प्रवास)`);
      if (ra && (ra.house === 9 || ra.house === 10 || ra.house === 12)) tempResSignals.push(`राहु H${ra.house} में (विदेश संपर्क/अस्थायी प्रवास)`);

      if (l4 && (l4.house === 12 || l4.house === 9)) settlementSignals.push(`चतुर्थेश ${l4.nameHi} H${l4.house} में (जन्मस्थान से दूर निवास)`);
      if (h4.occupants.includes('Ra') || h4.occupants.includes('Sa') || h4.occupants.includes('Ke')) settlementSignals.push('चतुर्थ भाव में राहु/शनि/केतु (स्थायी स्थान परिवर्तन संकेतक)');
      if (l12 && (l12.house === 4 || l12.house === 1)) settlementSignals.push(`द्वादशेश ${l12.nameHi} H${l12.house} में (लग्न/सुख भाव से विदेश जुड़ाव)`);
      const d4Rep = vargaEval.vargaReports.find(v => v.varga === 'D4');
      if (d4Rep?.available && d4Rep.signal === 'supporting') settlementSignals.push('चतुर्थांश (D4) से निवास परिवर्तन को समर्थन');

      let tier = 'short_term_travel';
      let tierHi = 'अल्पकालिक विदेश यात्रा (Short-Term Travel)';
      if (settlementSignals.length >= 2) {
        tier = 'long_term_settlement';
        tierHi = 'दीर्घकालिक / स्थायी विदेश निवास (Long-Term Settlement)';
      } else if (tempResSignals.length >= 1 || settlementSignals.length === 1) {
        tier = 'temporary_residence';
        tierHi = 'अस्थायी विदेश प्रवास / कार्य-शिक्षा निवास (Temporary Residence)';
      }

      meta.travelVsSettlement = { tier, tierHi, travelSignals, tempResSignals, settlementSignals };
      patterns.push({ type: 'supporting', titleHi: `विदेश प्रवास स्तर: ${tierHi}`, detailHi: `यात्रा: ${travelSignals.length}, अस्थायी प्रवास: ${tempResSignals.length}, स्थायी निवास संकेतक: ${settlementSignals.length}।` });
    }

    return { patterns, meta };
  }

  function evaluatePlanetaryStrength(snap, relevantPlanetCodes) {
    const rows = [];
    let scoreSum = 0;
    let count = 0;

    for (const code of relevantPlanetCodes) {
      const p = snap.planets[code];
      if (!p) continue;
      count++;
      let pScore = p.dignity.score;
      const flagsHi = [];
      if (p.vargottama) { pScore += 0.8; flagsHi.push('वर्गोत्तम'); }
      if (p.combust) { pScore -= 1.0; flagsHi.push('अस्त'); }
      if (p.retrograde && code !== 'Ra' && code !== 'Ke') { flagsHi.push('वक्री'); }
      if (p.shadbalaRupas !== null) {
        if (p.shadbalaRequired && p.shadbalaRupas >= p.shadbalaRequired) { pScore += 0.6; flagsHi.push(`षड्बल सक्षम (${p.shadbalaRupas} रूप)`); }
        else if (p.shadbalaRequired && p.shadbalaRupas < p.shadbalaRequired) { pScore -= 0.6; flagsHi.push(`षड्बल कम (${p.shadbalaRupas} रूप)`); }
        else { flagsHi.push(`षड्बल: ${p.shadbalaRupas} रूप`); }
      }
      scoreSum += pScore;
      rows.push({
        code,
        nameHi: p.nameHi,
        dignity: p.dignity,
        vargottama: p.vargottama,
        combust: p.combust,
        retrograde: p.retrograde,
        shadbalaRupas: p.shadbalaRupas,
        shadbalaRequired: p.shadbalaRequired,
        flagsHi,
        strengthTier: pScore >= 1.0 ? 'strong' : (pScore <= -0.8 ? 'weak' : 'moderate')
      });
    }

    const avg = count ? scoreSum / count : 0;
    const signal = !count ? 'missing' : (avg >= 0.45 ? 'supporting' : (avg <= -0.45 ? 'opposing' : 'mixed'));
    return { rows, hasShadbala: snap.hasShadbala, signal, avgScore: Number(avg.toFixed(2)) };
  }

  function evaluateSutrasAndOverlays(sutras, ruleOverlays, topic, questionText, snap, chart, activeDashaCodes) {
    const allSutras = normalizeSutrasInput(sutras);
    const overlays = Array.isArray(ruleOverlays) ? ruleOverlays : [];
    const qTokens = tokenize(questionText);
    const expandedTerms = new Set([...qTokens, ...topic.keywords.map(normStr)]);
    const topicHouseSet = new Set([...topic.primaryHouses, ...topic.secondaryHouses]);
    const topicPlanetSet = new Set(topic.karakas);
    for (const h of topic.primaryHouses) {
      const lc = snap.houses[h]?.lordCode;
      if (lc) topicPlanetSet.add(lc);
    }

    const applicable = [];
    const rejected = [];
    const extractedExceptions = [];

    // Process user rule overlays first (full priority & visibility)
    for (const ov of overlays) {
      if (!ov || ov.enabled === false) continue;
      const ovTopicMatch = !ov.topicId || ov.topicId === topic.id;
      if (!ovTopicMatch) continue;
      const ovHouses = (ov.required_houses || ov.houses || []).map(normalizeHouseToken).filter(Boolean);
      const ovPlanets = (ov.required_planets || ov.planets || []).map(p => normalizePlanetToken(p, snap.ascSign)).filter(Boolean);
      const item = {
        id: ov.id || `OVERLAY_${applicable.length + 1}`,
        sourceBook: ov.sourceBook || 'User Rule Overlay',
        bucket: 'overlay',
        ref: ov.ref || 'कस्टम नियम ओवरले',
        titleHi: ov.titleHi || ov.original_sutra || ov.simple_hi || 'कस्टम नियम',
        meaningHi: ov.meaningHi || ov.simple_hi || ov.detailed_meaning_hi || '',
        polarity: ov.polarity || detectPolarity(ov.meaningHi || ov.simple_hi || ''),
        exceptions: Array.isArray(ov.exceptions) ? ov.exceptions : (ov.exceptions ? [String(ov.exceptions)] : []),
        isOverlay: true,
        weightDelta: Number(ov.weightDelta || 0),
        whyAppliesHi: ov.whyAppliesHi || 'उपयोगकर्ता द्वारा सक्रिय कस्टम नियम ओवरले लागू।',
        whyNotAppliesHi: ''
      };
      if (ov.overrideStatus === 'NON_APPLICABLE') {
        item.whyNotAppliesHi = ov.whyNotAppliesHi || 'उपयोगकर्ता ओवरले द्वारा इस कुंडली हेतु अस्वीकृत।';
        rejected.push(item);
      } else {
        applicable.push(item);
        if (item.exceptions.length) {
          extractedExceptions.push({ sourceId: item.id, sourceBook: item.sourceBook, textHi: item.exceptions.join(' | ') });
        }
      }
      void ovHouses; void ovPlanets;
    }

    // Evaluate real unified-sutras.json entries
    for (const s of allSutras) {
      if (!s) continue;
      const cat = normStr(s.category);
      const sub = normStr(s.subtopic);
      const hay = normStr(`${s.original_sutra || ''} ${s.simple_hi || ''} ${s.detailed_meaning_hi || ''} ${cat} ${sub}`);

      let relevance = 0;
      if (topic.categories.some(c => cat.includes(normStr(c)) || sub.includes(normStr(c)))) relevance += 20;
      for (const term of expandedTerms) {
        if (term.length >= 2 && hay.includes(term)) relevance += term.length >= 4 ? 12 : 6;
      }
      if (relevance < 18) continue;

      const reqHouses = (Array.isArray(s.required_houses) ? s.required_houses : []).map(normalizeHouseToken).filter(Boolean);
      const reqPlanets = (Array.isArray(s.required_planets) ? s.required_planets : []).map(p => normalizePlanetToken(p, snap.ascSign)).filter(Boolean);
      const reqVargas = (Array.isArray(s.required_varga) ? s.required_varga : (s.required_varga ? [s.required_varga] : [])).filter(v => v && v !== 'D1');

      const checks = [];
      if (reqHouses.length) {
        const hitH = reqHouses.filter(h => topicHouseSet.has(h));
        checks.push({ ok: hitH.length > 0, detailHi: hitH.length ? `भाव H${hitH.join(', H')} सक्रिय` : `अपेक्षित भाव H${reqHouses.join(', H')} विषय से मेल नहीं` });
      }
      if (reqPlanets.length) {
        const hitP = reqPlanets.filter(p => topicPlanetSet.has(p) || activeDashaCodes.has(p));
        checks.push({ ok: hitP.length > 0, detailHi: hitP.length ? `ग्रह ${hitP.map(c => PLANET_META[c]?.nameHi || c).join(', ')} सक्रिय` : `अपेक्षित ग्रह ${reqPlanets.map(c => PLANET_META[c]?.nameHi || c).join(', ')} मुख्य संकेतों में नहीं` });
      }
      if (reqVargas.length) {
        const availV = reqVargas.filter(v => Boolean(chart?.vargas?.[v]?.lagnaSignNum));
        checks.push({ ok: availV.length > 0, detailHi: availV.length ? `वर्ग ${availV.join(', ')} उपलब्ध` : `आवश्यक वर्ग ${reqVargas.join(', ')} अनुपलब्ध` });
      }

      const matchedCount = checks.filter(c => c.ok).length;
      const failedChecks = checks.filter(c => !c.ok);
      const isApplicable = checks.length === 0 || matchedCount === checks.length || (checks.length >= 2 && matchedCount >= Math.ceil(checks.length / 2));

      const exList = Array.isArray(s.exceptions) ? s.exceptions.filter(Boolean) : (s.exceptions ? [String(s.exceptions)] : []);
      const polarity = detectPolarity(`${s.simple_hi || ''} ${s.detailed_meaning_hi || ''}`);
      const bucket = classifySourceBook(s.source_book);

      const entry = {
        id: s.sutra_id || s.id || '',
        sourceBook: s.source_book || bucket,
        bucket,
        ref: s.adhyay_shloka || s.premium_class_ref || s.sutra_id || '',
        titleHi: s.simple_hi || s.original_sutra || '',
        originalSutra: s.original_sutra || '',
        meaningHi: s.detailed_meaning_hi || s.simple_hi || '',
        polarity,
        relevance,
        exceptions: exList,
        isOverlay: false,
        whyAppliesHi: isApplicable
          ? `लागू कारण: ${checks.filter(c => c.ok).map(c => c.detailHi).join('; ') || 'विषय-संगत सामान्य शास्त्रीय सिद्धांत'}।`
          : '',
        whyNotAppliesHi: !isApplicable
          ? `अस्वीकृति कारण: ${failedChecks.map(c => c.detailHi).join('; ') || 'कुंडली के मुख्य ग्रह-भाव संयोजन से मिलान नहीं'}।`
          : ''
      };

      if (isApplicable) {
        applicable.push(entry);
      } else {
        rejected.push(entry);
      }
    }

    applicable.sort((a, b) => (b.isOverlay ? 1000 : b.relevance) - (a.isOverlay ? 1000 : a.relevance));
    rejected.sort((a, b) => b.relevance - a.relevance);

    const topApplicable = applicable.slice(0, 18);
    const topRejected = rejected.slice(0, 10);

    for (const item of topApplicable) {
      if (!item.isOverlay && item.exceptions.length) {
        extractedExceptions.push({ sourceId: item.id, sourceBook: item.sourceBook, textHi: item.exceptions.join(' | ') });
      }
    }

    // Classical chart-level cancellations (परिहार / दोष-भंग)
    const chartCancellations = detectChartCancellations(snap, chart, topic);

    const supCount = topApplicable.filter(x => x.polarity === 'SUPPORTING').length;
    const oppCount = topApplicable.filter(x => x.polarity === 'OPPOSING').length;
    const signal = topApplicable.length === 0
      ? 'missing'
      : (supCount > oppCount * 1.3 ? 'supporting' : (oppCount > supCount * 1.3 ? 'opposing' : 'mixed'));

    return {
      applicable: topApplicable,
      totalApplicableMatched: applicable.length,
      rejected: topRejected,
      totalRejectedMatched: rejected.length,
      sutraExceptions: extractedExceptions.slice(0, 10),
      chartCancellations,
      signal
    };
  }

  function detectChartCancellations(snap, chart, topic) {
    const cancellations = [];
    // 1. Neechabhanga Rajyoga
    for (const c of PLANET_CODES_7) {
      const p = snap.planets[c];
      if (!p || p.dignity.code !== 'debilitated') continue;
      const disp = snap.planets[SIGN_LORDS[p.signNum]];
      const exaltDisp = snap.planets[SIGN_LORDS[EXALT_SIGN[c]]];
      const reasons = [];
      if (disp && KENDRAS.has(disp.house)) reasons.push(`नीच राशि स्वामी ${disp.nameHi} केंद्र (H${disp.house}) में`);
      if (exaltDisp && KENDRAS.has(exaltDisp.house)) reasons.push(`उच्च राशि स्वामी ${exaltDisp.nameHi} केंद्र (H${exaltDisp.house}) में`);
      if (chart?.vargas?.D9?.planets?.[c]?.signNum === EXALT_SIGN[c]) reasons.push(`D9 नवमांश में ${p.nameHi} उच्चस्थ`);
      if (reasons.length) {
        cancellations.push({
          type: 'neechabhanga',
          titleHi: `नीचभंग परिहार (${p.nameHi})`,
          detailHi: `${p.nameHi} नीचस्थ है, किंतु ${reasons.join('; ')} से नीचत्व का परिहार होता है।`
        });
      }
    }
    // 2. Mangal Dosha cancellation (especially relevant for marriage)
    const ma = snap.planets.Ma;
    if (ma && [1, 2, 4, 7, 8, 12].includes(ma.house) && (topic.id === 'marriage' || topic.id === 'property')) {
      const bhanga = [];
      if (ma.dignity.code === 'own' || ma.dignity.code === 'exalted') bhanga.push(`मंगल ${ma.dignity.labelHi} है`);
      if (snap.planets.Ju && (snap.planets.Ju.house === ma.house || snap.planets.Ju.aspects.includes(ma.house))) {
        bhanga.push(`गुरु (H${snap.planets.Ju.house}) की युति/दृष्टि है`);
      }
      if (bhanga.length) {
        cancellations.push({
          type: 'mangal_dosha_bhanga',
          titleHi: `मंगल दोष परिहार (H${ma.house})`,
          detailHi: `${bhanga.join('; ')} होने से मंगल दोष की तीव्रता कम होती है।`
        });
      }
    }
    // 3. Jupiter protective aspect on primary house
    const ju = snap.planets.Ju;
    if (ju) {
      for (const h of topic.primaryHouses) {
        if (ju.aspects.includes(h) || ju.house === h) {
          cancellations.push({
            type: 'jupiter_protection',
            titleHi: `गुरु का शुभ रक्षण (भाव H${h})`,
            detailHi: `नैसर्गिक शुभ गुरु की भाव H${h} पर ${ju.house === h ? 'स्थिति' : 'दृष्टि'} अनेक अशुभ प्रभावों को शांत करती है।`
          });
        }
      }
    }
    return cancellations;
  }

  function evaluateDasha(chart, snap, topic, referenceDate) {
    const mds = chart?.vimshottari?.mahadashas;
    if (!Array.isArray(mds) || !mds.length) {
      return { available: false, signal: 'missing', current: null, summaryHi: 'विंशोत्तरी दशा डेटा अनुपलब्ध है — समय निर्धारण संभव नहीं।', activeCodes: new Set() };
    }
    const nowMs = referenceDate ? Date.parse(referenceDate) : Date.now();
    const curMd = mds.find(m => nowMs >= Date.parse(m.startUtc) && nowMs <= Date.parse(m.endUtc)) || null;
    if (!curMd) {
      return { available: false, signal: 'missing', current: null, summaryHi: 'वर्तमान तिथि हेतु सक्रिय महादशा अवधि नहीं मिली।', activeCodes: new Set() };
    }
    const curAd = Array.isArray(curMd.antardashas)
      ? curMd.antardashas.find(a => nowMs >= Date.parse(a.startUtc) && nowMs <= Date.parse(a.endUtc)) || null
      : null;
    const curPd = Array.isArray(curAd?.pratyantardashas)
      ? curAd.pratyantardashas.find(p => nowMs >= Date.parse(p.startUtc) && nowMs <= Date.parse(p.endUtc)) || null
      : null;

    const topicHouses = new Set([...topic.primaryHouses, ...topic.secondaryHouses]);
    const topicLords = new Set([...topic.primaryHouses, ...topic.secondaryHouses].map(h => snap.houses[h]?.lordCode).filter(Boolean));
    const karakaSet = new Set(topic.karakas);

    function scoreDashaLord(lordCode, tierLabelHi) {
      const p = snap.planets[lordCode];
      if (!p) return { lordCode, tierLabelHi, linked: false, score: 0, reasonsHi: [] };
      let score = 0;
      const reasonsHi = [];
      const primaryOwned = p.lordship.filter(h => topic.primaryHouses.includes(h));
      const secondaryOwned = p.lordship.filter(h => topic.secondaryHouses.includes(h));

      if (primaryOwned.length) { score += 1.4; reasonsHi.push(`मुख्य भाव H${primaryOwned.join('/')} का स्वामी`); }
      else if (secondaryOwned.length) { score += 0.8; reasonsHi.push(`सहायक भाव H${secondaryOwned.join('/')} का स्वामी`); }

      if (topic.primaryHouses.includes(p.house)) { score += 1.1; reasonsHi.push(`मुख्य भाव H${p.house} में स्थित`); }
      else if (topic.secondaryHouses.includes(p.house)) { score += 0.6; reasonsHi.push(`सहायक भाव H${p.house} में स्थित`); }

      if (karakaSet.has(lordCode)) { score += 0.8; reasonsHi.push('विषय का नैसर्गिक कारक'); }
      if (p.aspects.some(h => topic.primaryHouses.includes(h))) { score += 0.5; reasonsHi.push('मुख्य भाव पर दृष्टि'); }
      if (p.conjuncts.some(c => topicLords.has(c) || karakaSet.has(c))) { score += 0.5; reasonsHi.push('भावेश/कारक से युति'); }

      if (DUSTHANAS.has(p.house) && !topicHouses.has(p.house)) { score -= 0.7; reasonsHi.push(`दुस्थान H${p.house} में स्थिति (संघर्ष/विलंब)`); }
      if (p.dignity.code === 'debilitated' || p.combust) { score -= 0.6; reasonsHi.push(`${p.dignity.code === 'debilitated' ? 'नीचस्थ' : 'अस्त'} अवस्था`); }

      return { lordCode, nameHi: p.nameHi, tierLabelHi, linked: score > 0.3, score: Number(score.toFixed(2)), reasonsHi };
    }

    const mdEval = scoreDashaLord(curMd.lordCode, 'महादशा');
    const adEval = curAd ? scoreDashaLord(curAd.lordCode, 'अंतर्दशा') : null;
    const pdEval = curPd ? scoreDashaLord(curPd.lordCode, 'प्रत्यंतर दशा') : null;

    const combined = mdEval.score * 0.55 + (adEval ? adEval.score * 0.35 : 0) + (pdEval ? pdEval.score * 0.10 : 0);
    const signal = combined >= 0.65 ? 'supporting' : (combined <= -0.35 ? 'opposing' : 'mixed');
    const activeCodes = new Set([curMd.lordCode, curAd?.lordCode, curPd?.lordCode].filter(Boolean));

    const labelStr = `${PLANET_META[curMd.lordCode]?.nameHi || curMd.lordCode} महादशा${curAd ? ` – ${PLANET_META[curAd.lordCode]?.nameHi || curAd.lordCode} अंतर्दशा` : ''}${curPd ? ` – ${PLANET_META[curPd.lordCode]?.nameHi || curPd.lordCode} प्रत्यंतर` : ''}`;
    const summaryHi = `वर्तमान दशा: ${labelStr}। ${signal === 'supporting' ? 'यह दशा विषय के मुख्य भावों/कारकों को सक्रिय कर रही है।' : (signal === 'opposing' ? 'वर्तमान दशा में बाधा या धीमी प्रगति के संकेत हैं।' : 'दशा से मिश्रित या आंशिक सक्रियता दिखती है।')}`;

    return {
      available: true,
      signal,
      combinedScore: Number(combined.toFixed(2)),
      current: {
        md: { lordCode: curMd.lordCode, lordHi: PLANET_META[curMd.lordCode]?.nameHi || curMd.lordCode, startUtc: curMd.startUtc, endUtc: curMd.endUtc, eval: mdEval },
        ad: curAd ? { lordCode: curAd.lordCode, lordHi: PLANET_META[curAd.lordCode]?.nameHi || curAd.lordCode, startUtc: curAd.startUtc, endUtc: curAd.endUtc, eval: adEval } : null,
        pd: curPd ? { lordCode: curPd.lordCode, lordHi: PLANET_META[curPd.lordCode]?.nameHi || curPd.lordCode, startUtc: curPd.startUtc, endUtc: curPd.endUtc, eval: pdEval } : null
      },
      activeCodes,
      summaryHi
    };
  }

  function evaluateGochar(gocharData, snap, topic) {
    const tPlanets = gocharData?.transitChart?.planets || gocharData?.planets || null;
    if (!tPlanets) {
      return {
        available: false,
        signal: 'missing',
        triggers: [],
        doubleTransitActive: false,
        summaryHi: 'गोचर (Gochar) डेटा उपलब्ध नहीं कराया गया है — तात्कालिक गोचर समर्थन का आकलन शेष है।'
      };
    }

    const triggers = [];
    let score = 0;
    const primaryHouse = topic.primaryHouses[0];
    let juHitsPrimary = false;
    let saHitsPrimary = false;

    const juSign = Number(tPlanets.Ju?.signNum);
    if (Number.isFinite(juSign)) {
      const juFromLagna = houseFrom(snap.ascSign, juSign);
      const juAspectsLagna = getAspectsCast(juFromLagna, 'Ju');
      const juFromMoon = snap.moonSign ? houseFrom(snap.moonSign, juSign) : null;
      const juFavorableMoon = juFromMoon && [2, 5, 7, 9, 11].includes(juFromMoon);
      juHitsPrimary = juFromLagna === primaryHouse || juAspectsLagna.includes(primaryHouse);
      if (juHitsPrimary) { score += 1.2; triggers.push(`गोचर गुरु (${SIGN_NAMES_HI[juSign]}, लग्न से H${juFromLagna}) मुख्य भाव H${primaryHouse} को सक्रिय कर रहा है`); }
      if (juFavorableMoon) { score += 0.7; triggers.push(`जन्म चन्द्र से गुरु गोचर H${juFromMoon} में शुभ`); }
      else if (juFromMoon) { triggers.push(`जन्म चन्द्र से गुरु गोचर H${juFromMoon} में सामान्य`); }
    }

    const saSign = Number(tPlanets.Sa?.signNum);
    if (Number.isFinite(saSign)) {
      const saFromLagna = houseFrom(snap.ascSign, saSign);
      const saAspectsLagna = getAspectsCast(saFromLagna, 'Sa');
      const saFromMoon = snap.moonSign ? houseFrom(snap.moonSign, saSign) : null;
      saHitsPrimary = saFromLagna === primaryHouse || saAspectsLagna.includes(primaryHouse);
      if (saHitsPrimary) { score += 0.6; triggers.push(`गोचर शनि (${SIGN_NAMES_HI[saSign]}, लग्न से H${saFromLagna}) मुख्य भाव H${primaryHouse} पर प्रभाव डाल रहा है`); }
      if (saFromMoon && [12, 1, 2].includes(saFromMoon)) {
        score -= 0.7;
        triggers.push(`शनि साढ़ेसाती सक्रिय (चन्द्र से H${saFromMoon}) — धैर्य व अनुशासन अपेक्षित`);
      } else if (saFromMoon && [3, 6, 11].includes(saFromMoon)) {
        score += 0.6;
        triggers.push(`गोचर शनि जन्म चन्द्र से H${saFromMoon} में अनुकूल`);
      }
    }

    const doubleTransitActive = juHitsPrimary && saHitsPrimary;
    if (doubleTransitActive) {
      score += 1.0;
      triggers.push(`दोहरा गोचर (Double Transit): गुरु व शनि दोनों मुख्य भाव H${primaryHouse} को सक्रिय कर रहे हैं।`);
    }

    const signal = score >= 0.7 ? 'supporting' : (score <= -0.5 ? 'opposing' : 'mixed');
    return {
      available: true,
      signal,
      polarityScore: Number(score.toFixed(2)),
      doubleTransitActive,
      triggers,
      summaryHi: triggers.length ? triggers.join(' • ') : 'गोचर स्थिति सामान्य है।'
    };
  }

  function matchRelevantLessons(lessons, topic, questionText) {
    const allLessons = normalizeLessonsInput(lessons);
    if (!allLessons.length) return [];
    const terms = new Set([...tokenize(questionText), ...topic.keywords.map(normStr)]);
    const matched = [];
    for (const l of allLessons) {
      const hay = normStr(`${l.title_hi || ''} ${l.summary_hi || ''} ${(l.sutras_hi || []).join(' ')} ${l.planet || ''} ${l.house || ''}`);
      let rel = 0;
      for (const t of terms) if (t.length >= 2 && hay.includes(t)) rel += t.length >= 4 ? 12 : 6;
      if (rel >= 12) {
        matched.push({
          id: l.id,
          pathNumber: l.path_number || '',
          titleHi: l.title_hi || '',
          planet: l.planet || '',
          house: l.house || '',
          summaryHi: l.summary_hi || '',
          ruleIds: Array.isArray(l.rule_ids) ? l.rule_ids : [],
          relevance: rel
        });
      }
    }
    matched.sort((a, b) => b.relevance - a.relevance);
    return matched.slice(0, 6);
  }

  function computeEvidenceClassification(factorAssessments, weightsInfo) {
    let availableWeight = 0;
    let supportingWeight = 0;
    let opposingWeight = 0;
    let mixedWeight = 0;

    const breakdown = [];
    for (const [key, assessment] of Object.entries(factorAssessments)) {
      const wNorm = weightsInfo.normalizedWeights[key] || 0;
      const wRaw = weightsInfo.rawWeights[key] || 0;
      const isAvail = assessment.signal !== 'missing';
      if (isAvail) {
        availableWeight += wNorm;
        if (assessment.signal === 'supporting') supportingWeight += wNorm;
        else if (assessment.signal === 'opposing') opposingWeight += wNorm;
        else if (assessment.signal === 'mixed') {
          mixedWeight += wNorm;
          supportingWeight += wNorm * 0.45;
          opposingWeight += wNorm * 0.45;
        }
      }
      breakdown.push({
        factor: key,
        labelHi: WEIGHT_METADATA[key]?.labelHi || key,
        labelEn: WEIGHT_METADATA[key]?.labelEn || key,
        configuredWeight: wRaw,
        normalizedShare: Number(wNorm.toFixed(4)),
        available: isAvail,
        signal: assessment.signal,
        noteHi: assessment.noteHi
      });
    }

    let evidenceLabel = EVIDENCE_LABELS.INSUFFICIENT;
    if (availableWeight < 0.45) {
      evidenceLabel = EVIDENCE_LABELS.INSUFFICIENT;
    } else {
      const supRatio = supportingWeight / availableWeight;
      const oppRatio = opposingWeight / availableWeight;
      if (supRatio >= 0.32 && oppRatio >= 0.32 && Math.abs(supRatio - oppRatio) <= 0.22) {
        evidenceLabel = EVIDENCE_LABELS.CONTRADICTORY;
      } else if (supRatio >= 0.65 && oppRatio <= 0.25) {
        evidenceLabel = EVIDENCE_LABELS.STRONG;
      } else if (supRatio >= 0.45 && supRatio > oppRatio) {
        evidenceLabel = EVIDENCE_LABELS.MODERATE;
      } else if (oppRatio > supRatio && supRatio >= 0.22) {
        evidenceLabel = EVIDENCE_LABELS.CONTRADICTORY;
      } else {
        evidenceLabel = EVIDENCE_LABELS.WEAK;
      }
    }

    return {
      evidenceLabel,
      evidenceLabelHi: EVIDENCE_LABEL_HI[evidenceLabel],
      coverageRatio: Number(availableWeight.toFixed(2)),
      relativeSupportWeight: Number((availableWeight > 0 ? supportingWeight / availableWeight : 0).toFixed(2)),
      relativeOppositionWeight: Number((availableWeight > 0 ? opposingWeight / availableWeight : 0).toFixed(2)),
      mixedWeight: Number(mixedWeight.toFixed(2)),
      breakdown
    };
  }

  // =========================================================================
  // 7. MAIN 14-STEP CONSULTATION PIPELINE
  // =========================================================================

  function runConsultationFaladesh(params = {}) {
    const {
      topicId,
      questionText = '',
      chart = null,
      gocharData = null,
      sutras = [],
      lessons = [],
      ruleOverlays = [],
      customWeights = null,
      referenceDate = null
    } = params;

    const resolvedTopicId = detectTopicFromQuestion(questionText, topicId);
    const topic = CONSULTATION_TOPICS[resolvedTopicId] || CONSULTATION_TOPICS.career;
    const weightsInfo = normalizeWeights(customWeights);
    const snap = extractChartSnapshot(chart);

    if (!snap) {
      return {
        ok: false,
        topic,
        questionText,
        evidenceLabel: EVIDENCE_LABELS.INSUFFICIENT,
        evidenceLabelHi: EVIDENCE_LABEL_HI[EVIDENCE_LABELS.INSUFFICIENT],
        weightsUsed: weightsInfo,
        methodologyDisclosure: EVIDENCE_METHODOLOGY_DISCLOSURE,
        disclaimerHi: topic.disclaimerHi || null,
        missingInformationAndUncertainty: ['वैध जन्म कुंडली (Lagna एवं ग्रह स्थिति) डेटा अनुपलब्ध है।'],
        steps: [],
        conclusionHi: 'पर्याप्त जन्म कुंडली डेटा के अभाव में फलादेश संभव नहीं है। कृपया पहले वैध जन्म विवरण से कुंडली तैयार करें।'
      };
    }

    // STEP 1: Relevant Houses
    const targetHouseNums = [...topic.primaryHouses, ...topic.secondaryHouses];
    const houseAssessments = targetHouseNums.map(h => assessHouseCondition(snap.houses[h], snap, topic));
    const primaryHouseAvg = houseAssessments.filter(x => x.role === 'primary').reduce((s, x) => s + x.polarityScore, 0) / Math.max(1, topic.primaryHouses.length);
    const houseSignal = primaryHouseAvg >= 0.6 ? 'supporting' : (primaryHouseAvg <= -0.6 ? 'opposing' : 'mixed');

    // STEP 2: House Lords
    const houseLordAssessments = targetHouseNums.map(h => {
      const hInfo = snap.houses[h];
      const evalRes = evaluateLordOrKaraka(hInfo.lordCode, `भाव H${h} का स्वामी`, snap, topic);
      return {
        ownedHouse: h,
        placedHouse: evalRes.house ?? null,
        role: topic.primaryHouses.includes(h) ? 'primary' : 'secondary',
        ...evalRes
      };
    });
    const primaryLordAvg = houseLordAssessments.filter(x => x.role === 'primary').reduce((s, x) => s + (x.polarityScore || 0), 0) / Math.max(1, topic.primaryHouses.length);
    const lordSignal = primaryLordAvg >= 0.6 ? 'supporting' : (primaryLordAvg <= -0.6 ? 'opposing' : 'mixed');

    // STEP 3: Karakas
    const karakaAssessments = topic.karakas.map(c => evaluateLordOrKaraka(c, 'नैसर्गिक कारक', snap, topic));
    const karakaAvg = karakaAssessments.reduce((s, x) => s + (x.polarityScore || 0), 0) / Math.max(1, karakaAssessments.length);
    const karakaSignal = karakaAvg >= 0.5 ? 'supporting' : (karakaAvg <= -0.5 ? 'opposing' : 'mixed');

    // STEP 5: Relevant Divisional Chart (computed before Step 4 so special analysis can reference D9/D4/etc.)
    const divisionalEval = evaluateDivisionalChart(chart, snap, topic);

    // STEP 4: Natal Placements & Topic-Specific Differentiation
    const natalPatternsEval = evaluateTopicSpecificPatterns(snap, topic, divisionalEval);

    // STEP 6: Planetary Strength / Dignity
    const relevantPlanets = [...new Set([
      ...houseLordAssessments.map(x => x.code),
      ...topic.karakas,
      ...topic.primaryHouses.flatMap(h => snap.houses[h]?.occupants || [])
    ])].filter(c => PLANET_META[c]);
    const strengthEval = evaluatePlanetaryStrength(snap, relevantPlanets);

    // STEP 11: Current Dasha Evaluation (computed before Step 7 so sutra matcher knows active dasha lords)
    const dashaEval = evaluateDasha(chart, snap, topic, referenceDate);

    // STEP 7 & STEP 8: Applicable Classical Rules, Rejected Rules & Exceptions/Cancellations
    const sutrasEval = evaluateSutrasAndOverlays(sutras, ruleOverlays, topic, questionText, snap, chart, dashaEval.activeCodes);

    // STEP 12: Gochar Evaluation
    const gocharEval = evaluateGochar(gocharData, snap, topic);

    // STEP 9 & STEP 10: Supporting & Opposing Factors
    const supportingFactors = [];
    const opposingFactors = [];

    for (const h of houseAssessments) {
      const text = `भाव H${h.house} (${h.signHi}): ${h.notesHi.join('; ')}`;
      if (h.signal === 'supporting') supportingFactors.push({ source: 'natalHouse', textHi: text });
      else if (h.signal === 'opposing') opposingFactors.push({ source: 'natalHouse', textHi: text });
    }
    for (const l of houseLordAssessments) {
      const text = `${l.roleLabelHi} ${l.nameHi}: ${(l.notesHi || []).join('; ')}`;
      if (l.signal === 'supporting') supportingFactors.push({ source: 'houseLord', textHi: text });
      else if (l.signal === 'opposing') opposingFactors.push({ source: 'houseLord', textHi: text });
    }
    for (const k of karakaAssessments) {
      const text = `कारक ${k.nameHi}: ${(k.notesHi || []).join('; ')}`;
      if (k.signal === 'supporting') supportingFactors.push({ source: 'karaka', textHi: text });
      else if (k.signal === 'opposing') opposingFactors.push({ source: 'karaka', textHi: text });
    }
    for (const vr of divisionalEval.vargaReports) {
      if (!vr.available) continue;
      if (vr.signal === 'supporting') supportingFactors.push({ source: 'divisionalChart', textHi: `${vr.varga} वर्ग कुंडली (${vr.lagnaSignHi} लग्न) से विषय को सकारात्मक समर्थन।` });
      else if (vr.signal === 'opposing') opposingFactors.push({ source: 'divisionalChart', textHi: `${vr.varga} वर्ग कुंडली में मुख्य ग्रहों की स्थिति कमजोर या पीड़ित है।` });
    }
    for (const r of sutrasEval.applicable.slice(0, 8)) {
      if (r.polarity === 'SUPPORTING') supportingFactors.push({ source: 'classicalSutras', ref: r.ref, sourceBook: r.sourceBook, textHi: `${r.titleHi} (${r.sourceBook})` });
      else if (r.polarity === 'OPPOSING') opposingFactors.push({ source: 'classicalSutras', ref: r.ref, sourceBook: r.sourceBook, textHi: `${r.titleHi} (${r.sourceBook})` });
    }
    if (dashaEval.available) {
      if (dashaEval.signal === 'supporting') supportingFactors.push({ source: 'dashaActivation', textHi: dashaEval.summaryHi });
      else if (dashaEval.signal === 'opposing') opposingFactors.push({ source: 'dashaActivation', textHi: dashaEval.summaryHi });
    }
    if (gocharEval.available) {
      if (gocharEval.signal === 'supporting') supportingFactors.push({ source: 'transitSupport', textHi: gocharEval.summaryHi });
      else if (gocharEval.signal === 'opposing') opposingFactors.push({ source: 'transitSupport', textHi: gocharEval.summaryHi });
    }

    // STEP 14A: Evidence Assessment (Transparent Weights)
    const factorAssessments = {
      natalHouse: { signal: houseSignal, noteHi: `मुख्य भाव H${topic.primaryHouses.join(', H')} मूल्यांकन (${houseSignal})` },
      houseLord: { signal: lordSignal, noteHi: `मुख्य भावेश स्थिति (${lordSignal})` },
      karaka: { signal: karakaSignal, noteHi: `कारक ${topic.karakas.map(c => PLANET_META[c].nameHi).join(', ')} (${karakaSignal})` },
      divisionalChart: { signal: divisionalEval.signal, noteHi: divisionalEval.signal === 'missing' ? `${topic.primaryVarga} अनुपलब्ध` : `${topic.primaryVarga} स्थिति (${divisionalEval.signal})` },
      strength: { signal: strengthEval.signal, noteHi: strengthEval.hasShadbala ? 'षड्बल एवं ग्रह अवस्था सहित' : 'ग्रह अवस्था आधारित (षड्बल अनुपलब्ध)' },
      classicalSutras: { signal: sutrasEval.signal, noteHi: `${sutrasEval.applicable.length} लागू सूत्र (${sutrasEval.totalApplicableMatched} कुल मिलान)` },
      dashaActivation: { signal: dashaEval.signal, noteHi: dashaEval.available ? dashaEval.summaryHi : 'दशा डेटा अनुपलब्ध' },
      transitSupport: { signal: gocharEval.signal, noteHi: gocharEval.available ? gocharEval.summaryHi : 'गोचर डेटा अनुपलब्ध' }
    };
    const evidenceAssessment = computeEvidenceClassification(factorAssessments, weightsInfo);

    // STEP 13: Contradiction Analysis & Balanced Hindi Conclusion
    const hasContradiction = supportingFactors.length > 0 && opposingFactors.length > 0;
    const contradictionNotesHi = [];
    if (hasContradiction) {
      contradictionNotesHi.push(`कुंडली में ${supportingFactors.length} सहायक तथा ${opposingFactors.length} बाधक/सावधानी संकेत एक साथ सक्रिय हैं।`);
    }
    if (sutrasEval.chartCancellations.length > 0) {
      contradictionNotesHi.push(`${sutrasEval.chartCancellations.length} शास्त्रीय परिहार/दोष-भंग संकेत अशुभता की तीव्रता को कम करते हैं।`);
    }
    if (dashaEval.available && houseSignal === 'supporting' && dashaEval.signal === 'opposing') {
      contradictionNotesHi.push('मूल जन्म कुंडली में योग सहायक है, किंतु वर्तमान दशा अभी पूर्ण अनुकूल नहीं — उपयुक्त अंतर्दशा की प्रतीक्षा अपेक्षित है।');
    }
    if (dashaEval.available && houseSignal === 'opposing' && dashaEval.signal === 'supporting') {
      contradictionNotesHi.push('मूल भाव में चुनौतियाँ हैं, परंतु वर्तमान दशा सक्रियता से आंशिक प्रगति व अवसर बन सकते हैं।');
    }

    const conclusionParts = [];
    conclusionParts.push(`${topic.titleHi} के संदर्भ में समग्र प्रमाण स्तर "${evidenceAssessment.evidenceLabelHi}" प्राप्त हुआ है।`);
    if (natalPatternsEval.meta.delayVsDenial) {
      conclusionParts.push(`विवाह विश्लेषण: ${natalPatternsEval.meta.delayVsDenial.classificationHi}।`);
    } else if (natalPatternsEval.meta.serviceVsBusiness) {
      conclusionParts.push(`करियर प्रवृत्ति: ${natalPatternsEval.meta.serviceVsBusiness.inclinationHi}।`);
    } else if (natalPatternsEval.meta.travelVsSettlement) {
      conclusionParts.push(`विदेश प्रवास स्तर: ${natalPatternsEval.meta.travelVsSettlement.tierHi}।`);
    }
    if (supportingFactors.length && opposingFactors.length) {
      conclusionParts.push(`सकारात्मक पक्ष (${supportingFactors.length} संकेत) के साथ-साथ सावधानी बिंदु (${opposingFactors.length} संकेत) भी उपस्थित हैं, अतः संतुलित निर्णय व सही दशा-गोचर समय का चयन उचित रहेगा।`);
    } else if (supportingFactors.length) {
      conclusionParts.push(`अधिकांश पारंपरिक संकेतक (${supportingFactors.length} सहायक बिंदु) इस विषय में अनुकूलता दर्शाते हैं।`);
    } else if (opposingFactors.length) {
      conclusionParts.push(`वर्तमान में बाधा व संघर्ष के संकेत (${opposingFactors.length} बिंदु) अधिक हैं; धैर्य, व्यावहारिक योजना तथा अनुकूल दशा की प्रतीक्षा आवश्यक है।`);
    }
    if (topic.disclaimerHi) {
      conclusionParts.push(topic.disclaimerHi);
    }
    const balancedConclusionHi = conclusionParts.join(' ');

    // STEP 14B: Missing Information & Uncertainty List + Source References + Guruji Lessons
    const missingInformationAndUncertainty = [];
    for (const mv of divisionalEval.missingVargas) {
      missingInformationAndUncertainty.push(`${mv} वर्ग कुंडली अनुपलब्ध है — सूक्ष्म वर्ग पुष्टि सीमित रही।`);
    }
    if (!snap.hasShadbala) missingInformationAndUncertainty.push('षड्बल (Shadbala) डेटा अनुपलब्ध है — ग्रह बल का मूल्यांकन केवल राशि/अवस्था पर आधारित है।');
    if (!snap.hasSav) missingInformationAndUncertainty.push('अष्टकवर्ग (SAV) डेटा अनुपलब्ध है।');
    if (!dashaEval.available) missingInformationAndUncertainty.push('विंशोत्तरी दशा डेटा अनुपलब्ध है — फलादेश का समय निर्धारण सीमित है।');
    if (!gocharEval.available) missingInformationAndUncertainty.push('वर्तमान गोचर (Gochar) डेटा अनुपलब्ध है — तात्कालिक गोचर ट्रिगर नहीं जोड़े जा सके।');
    if (snap.ascDeg !== null && (snap.ascDeg < 1.5 || snap.ascDeg > 28.5)) {
      missingInformationAndUncertainty.push(`लग्न संधि चेतावनी: लग्न अंश ${snap.ascDeg.toFixed(2)}° है — जन्म समय में थोड़े अंतर से लग्न व वर्ग कुंडलियां बदल सकती हैं।`);
    }

    const sourceReferences = sutrasEval.applicable.map(r => ({
      id: r.id,
      sourceBook: r.sourceBook,
      ref: r.ref,
      titleHi: r.titleHi,
      polarity: r.polarity
    }));

    const relevantGurujiLessons = matchRelevantLessons(lessons, topic, questionText);

    // Assemble strict 14-step structured pipeline output
    const steps = [
      {
        stepNumber: 1, key: 'relevantHouses', titleHi: '1. संबंधित भाव विश्लेषण', titleEn: 'Relevant Houses',
        status: houseSignal,
        summaryHi: `मुख्य भाव H${topic.primaryHouses.join(', H')} एवं सहायक भाव H${topic.secondaryHouses.join(', H')} का परीक्षण पूर्ण।`,
        data: { primaryHouses: topic.primaryHouses, secondaryHouses: topic.secondaryHouses, assessments: houseAssessments }
      },
      {
        stepNumber: 2, key: 'houseLords', titleHi: '2. भावेश स्थिति एवं बल', titleEn: 'House Lords',
        status: lordSignal,
        summaryHi: houseLordAssessments.filter(x => x.role === 'primary').map(x => `H${x.ownedHouse} स्वामी ${x.nameHi} → H${x.placedHouse} (${x.signHi}, ${x.dignity?.labelHi})`).join(' | '),
        data: { lords: houseLordAssessments }
      },
      {
        stepNumber: 3, key: 'karakas', titleHi: '3. नैसर्गिक कारक परीक्षण', titleEn: 'Natural Karakas',
        status: karakaSignal,
        summaryHi: karakaAssessments.map(k => `${k.nameHi} → H${k.house} (${k.signHi}, ${k.dignity?.labelHi})`).join(' | '),
        data: { karakas: karakaAssessments }
      },
      {
        stepNumber: 4, key: 'natalPlacements', titleHi: '4. मूल कुंडली योग एवं विशिष्ट वर्गीकरण', titleEn: 'Natal Placements & Specialization',
        status: natalPatternsEval.patterns.length ? 'evaluated' : 'neutral',
        summaryHi: natalPatternsEval.patterns.map(p => p.titleHi).join(' • ') || 'सामान्य मूल ग्रह विन्यास।',
        data: natalPatternsEval
      },
      {
        stepNumber: 5, key: 'divisionalChart', titleHi: `5. संबंधित वर्ग कुंडली (${topic.primaryVarga})`, titleEn: 'Relevant Divisional Chart',
        status: divisionalEval.signal,
        summaryHi: divisionalEval.missingVargas.includes(topic.primaryVarga)
          ? `${topic.primaryVarga} वर्ग कुंडली अनुपलब्ध (D1 प्रतिस्थापन निषिद्ध)।`
          : `${topic.primaryVarga} वर्ग कुंडली से ${divisionalEval.signal} संकेत।`,
        data: divisionalEval
      },
      {
        stepNumber: 6, key: 'planetaryStrength', titleHi: '6. ग्रह बल एवं अवस्था', titleEn: 'Planetary Strength & Dignity',
        status: strengthEval.signal,
        summaryHi: `${strengthEval.rows.length} संबंधित ग्रहों का बल एवं अवस्था परीक्षण (${strengthEval.hasShadbala ? 'षड्बल सहित' : 'राशि/अवस्था आधारित'})।`,
        data: strengthEval
      },
      {
        stepNumber: 7, key: 'applicableRules', titleHi: '7. लागू शास्त्रीय सूत्र एवं नियम ओवरले', titleEn: 'Applicable Classical Rules',
        status: sutrasEval.signal,
        summaryHi: `${sutrasEval.applicable.length} प्रमुख लागू सूत्र चयनित (कुल ${sutrasEval.totalApplicableMatched} मिलान)।`,
        data: { rules: sutrasEval.applicable, totalMatched: sutrasEval.totalApplicableMatched }
      },
      {
        stepNumber: 8, key: 'rejectedAndExceptions', titleHi: '8. अस्वीकृत सूत्र एवं अपवाद / परिहार', titleEn: 'Rejected Rules & Exceptions/Cancellations',
        status: sutrasEval.chartCancellations.length ? 'cancellations_found' : 'evaluated',
        summaryHi: `${sutrasEval.rejected.length} अस्वीकृत सूत्र, ${sutrasEval.chartCancellations.length} कुंडली परिहार एवं ${sutrasEval.sutraExceptions.length} शास्त्रीय अपवाद चिह्नित।`,
        data: { rejectedRules: sutrasEval.rejected, chartCancellations: sutrasEval.chartCancellations, sutraExceptions: sutrasEval.sutraExceptions }
      },
      {
        stepNumber: 9, key: 'supportingFactors', titleHi: '9. सहायक / अनुकूल कारक', titleEn: 'Supporting Factors',
        status: supportingFactors.length ? 'supporting' : 'none',
        summaryHi: `${supportingFactors.length} सहायक ज्योतिषीय कारक चिह्नित।`,
        data: { count: supportingFactors.length, items: supportingFactors }
      },
      {
        stepNumber: 10, key: 'opposingFactors', titleHi: '10. बाधक / सावधानी कारक', titleEn: 'Opposing Factors',
        status: opposingFactors.length ? 'opposing' : 'none',
        summaryHi: `${opposingFactors.length} बाधक अथवा सावधानी कारक चिह्नित।`,
        data: { count: opposingFactors.length, items: opposingFactors }
      },
      {
        stepNumber: 11, key: 'dashaActivation', titleHi: '11. वर्तमान दशा मूल्यांकन', titleEn: 'Current Dasha Evaluation',
        status: dashaEval.signal,
        summaryHi: dashaEval.summaryHi,
        data: dashaEval
      },
      {
        stepNumber: 12, key: 'gocharEvaluation', titleHi: '12. गोचर मूल्यांकन (Gochar)', titleEn: 'Gochar Evaluation',
        status: gocharEval.signal,
        summaryHi: gocharEval.summaryHi,
        data: gocharEval
      },
      {
        stepNumber: 13, key: 'contradictionAndConclusion', titleHi: '13. विरोधाभास विश्लेषण एवं संतुलित फलादेश', titleEn: 'Contradiction Analysis & Balanced Hindi Conclusion',
        status: hasContradiction ? 'mixed' : evidenceAssessment.evidenceLabel,
        summaryHi: balancedConclusionHi,
        data: { hasContradiction, contradictionNotesHi, conclusionHi: balancedConclusionHi, specializedSummary: natalPatternsEval.meta, disclaimerHi: topic.disclaimerHi }
      },
      {
        stepNumber: 14, key: 'evidenceAndSources', titleHi: '14. प्रमाण स्तर, स्रोत संदर्भ, गुरुजी पाठ एवं अनिश्चितताएँ', titleEn: 'Evidence Label, Sources, Guruji Lessons & Uncertainty',
        status: evidenceAssessment.evidenceLabel,
        summaryHi: `${evidenceAssessment.evidenceLabelHi} | ${sourceReferences.length} सूत्र संदर्भ | ${relevantGurujiLessons.length} गुरुजी पाठ | ${missingInformationAndUncertainty.length} अनुपलब्ध/अनिश्चित बिंदु।`,
        data: {
          evidenceLabel: evidenceAssessment.evidenceLabel,
          evidenceLabelHi: evidenceAssessment.evidenceLabelHi,
          evidenceAssessment,
          weightsUsed: weightsInfo,
          methodologyDisclosure: EVIDENCE_METHODOLOGY_DISCLOSURE,
          sourceReferences,
          relevantGurujiLessons,
          missingInformationAndUncertainty
        }
      }
    ];

    return {
      ok: true,
      engineVersion: 'ultimate-1.0.0',
      topic,
      questionText: String(questionText || '').trim(),
      evidenceLabel: evidenceAssessment.evidenceLabel,
      evidenceLabelHi: evidenceAssessment.evidenceLabelHi,
      evidenceAssessment,
      weightsUsed: weightsInfo,
      methodologyDisclosure: EVIDENCE_METHODOLOGY_DISCLOSURE,
      disclaimerHi: topic.disclaimerHi || null,
      conclusionHi: balancedConclusionHi,
      supportingFactors,
      opposingFactors,
      sourceReferences,
      relevantGurujiLessons,
      missingInformationAndUncertainty,
      steps
    };
  }

  return {
    CONSULTATION_TOPICS,
    DEFAULT_EVIDENCE_WEIGHTS,
    EVIDENCE_LABELS,
    EVIDENCE_METHODOLOGY_DISCLOSURE,
    detectTopicFromQuestion,
    normalizeWeights,
    runConsultationFaladesh
  };
});
