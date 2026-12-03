/* ==========================================================================
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Drik Panchang Style — पंचांग एवं मुहूर्त (Panchang & Muhurta) UI Module
 * File: src/ui/tsj-panchang-muhurta-ui.js
 *
 * Pure JS UMD module (window.TsjPanchangMuhurtaUi / module.exports)
 * Zero external dependencies | 100% XSS-safe via esc() | CSP-compliant
 * Light / Dark / Parashara theme compatible via CSS custom properties
 *
 * Exports:
 *   - renderPanchangMuhurtaHtml(state)
 *   - mountPanchangMuhurtaPage(container, opts)
 *   - getPanchangMuhurtaStyles()
 *   - esc(str)
 *   - TABS
 *   - MUHURTA_CATEGORIES
 *   - DEFAULT_CITIES
 *   - SHASTRA_REFERENCES
 * ========================================================================== */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TsjPanchangMuhurtaUi = factory();
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  var STYLE_ELEMENT_ID = 'tsj-panchang-muhurta-styles';

  /* ------------------------------------------------------------------------
   * 1. XSS-Safe HTML Escaping
   * ------------------------------------------------------------------------ */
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
   * 2. Static Catalogs (5 Drik Tabs, 32 Cities, 12 Muhurta Categories)
   * ------------------------------------------------------------------------ */
  var TABS = Object.freeze([
    { id: 'panchang',   icon: '📅', hi: 'दैनिक पंचांग',          en: 'Daily Panchang' },
    { id: 'monthly',    icon: '🗓', hi: 'मासिक पंचांग',          en: 'Monthly Calendar' },
    { id: 'choghadiya', icon: '⏱', hi: 'चौघड़िया एवं होरा',     en: 'Choghadiya & Hora' },
    { id: 'muhurta',        icon: '✨',  hi: 'शुभ मुहूर्त (24)',      en: '24 Shastra Muhurtas' },
    { id: 'muhurta_finder', icon: '🗓️', hi: 'मुहूर्त फाइंडर',        en: 'Muhurta Finder (891 Cities)' },
    { id: 'vivah',          icon: '💍', hi: 'विवाह मुहूर्त 2083–2084', en: 'Vivah 2083–2084' }
  ]);

  var FINDER_ACTIVITIES = Object.freeze([
    { id: 'विवाह',             cat: 'vivah',             icon: '💍', label: 'विवाह' },
    { id: 'सगाई',              cat: 'sagai_roka',        icon: '💐', label: 'सगाई / रोका' },
    { id: 'गृह-प्रवेश',        cat: 'griha_pravesh',     icon: '🏠', label: 'गृह-प्रवेश' },
    { id: 'भूमि पूजन',         cat: 'property',          icon: '🧱', label: 'भूमि पूजन' },
    { id: 'गृह निर्माण',       cat: 'griha_arambh',      icon: '🏗️', label: 'गृह निर्माण/स्लैब' },
    { id: 'संपत्ति क्रय',      cat: 'sampatti_kray',     icon: '📜', label: 'संपत्ति रजिस्ट्री' },
    { id: 'वाहन खरीद',         cat: 'vahan',             icon: '🚗', label: 'वाहन खरीद' },
    { id: 'नया व्यापार/दुकान', cat: 'business',          icon: '🏪', label: 'नया व्यापार/दुकान' },
    { id: 'कारखाना',          cat: 'udghatan_factory',  icon: '🏭', label: 'कारखाना/मशीनरी' },
    { id: 'नामकरण',            cat: 'namkaran',          icon: '👶', label: 'नामकरण' },
    { id: 'मुंडन',             cat: 'mundan',            icon: '✂️', label: 'मुंडन' },
    { id: 'उपनयन',            cat: 'upanayan',          icon: '🧵', label: 'उपनयन/जनेऊ' },
    { id: 'यात्रा',            cat: 'yatra',             icon: '🧭', label: 'यात्रा' },
    { id: 'देव प्रतिष्ठा',     cat: 'deva_pratishtha',   icon: '🛕', label: 'देव प्रतिष्ठा' },
    { id: 'मंत्र दीक्षा',      cat: 'mantra_diksha',     icon: '📿', label: 'मंत्र दीक्षा' },
    { id: 'सर्वार्थ सिद्धि',   cat: 'sarvartha_amrit',   icon: '🌟', label: 'सर्वार्थ सिद्धि' }
  ]);

  var DEFAULT_CITIES = Object.freeze([
    { id: 'guna_mp',    name: 'Guna, MP',            nameEn: 'Guna, MP',            nameHi: 'गुना (म.प्र.)',          hi: 'गुना (म.प्र.)',          lat: 24.6465,  lon: 77.3113,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'bhopal',     name: 'Bhopal, MP',          nameEn: 'Bhopal, MP',          nameHi: 'भोपाल (म.प्र.)',         hi: 'भोपाल (म.प्र.)',         lat: 23.2599,  lon: 77.4126,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'indore',     name: 'Indore, MP',          nameEn: 'Indore, MP',          nameHi: 'इंदौर (म.प्र.)',         hi: 'इंदौर (म.प्र.)',         lat: 22.7196,  lon: 75.8577,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'ujjain',     name: 'Ujjain, MP',          nameEn: 'Ujjain, MP',          nameHi: 'उज्जैन (म.प्र.)',        hi: 'उज्जैन (म.प्र.)',        lat: 23.1765,  lon: 75.7885,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'gwalior',    name: 'Gwalior, MP',         nameEn: 'Gwalior, MP',         nameHi: 'ग्वालियर (म.प्र.)',      hi: 'ग्वालियर (म.प्र.)',      lat: 26.2183,  lon: 78.1828,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'jabalpur',   name: 'Jabalpur, MP',        nameEn: 'Jabalpur, MP',        nameHi: 'जबलपुर (म.प्र.)',        hi: 'जबलपुर (म.प्र.)',        lat: 23.1815,  lon: 79.9864,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'delhi',      name: 'New Delhi',           nameEn: 'New Delhi',           nameHi: 'नई दिल्ली',              hi: 'नई दिल्ली',              lat: 28.6139,  lon: 77.2090,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'mumbai',     name: 'Mumbai, MH',          nameEn: 'Mumbai, MH',          nameHi: 'मुंबई (महाराष्ट्र)',      hi: 'मुंबई (महाराष्ट्र)',      lat: 19.0760,  lon: 72.8777,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'varanasi',   name: 'Varanasi, UP',        nameEn: 'Varanasi, UP',        nameHi: 'वाराणसी / काशी (उ.प्र.)', hi: 'वाराणसी / काशी (उ.प्र.)', lat: 25.3176,  lon: 82.9739,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'jaipur',     name: 'Jaipur, RJ',          nameEn: 'Jaipur, RJ',          nameHi: 'जयपुर (राजस्थान)',       hi: 'जयपुर (राजस्थान)',       lat: 26.9124,  lon: 75.7873,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'pune',       name: 'Pune, MH',            nameEn: 'Pune, MH',            nameHi: 'पुणे (महाराष्ट्र)',       hi: 'पुणे (महाराष्ट्र)',       lat: 18.5204,  lon: 73.8567,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'bengaluru',  name: 'Bengaluru, KA',       nameEn: 'Bengaluru, KA',       nameHi: 'बेंगलुरु (कर्नाटक)',      hi: 'बेंगलुरु (कर्नाटक)',      lat: 12.9716,  lon: 77.5946,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'kolkata',    name: 'Kolkata, WB',         nameEn: 'Kolkata, WB',         nameHi: 'कोलकाता (प. बंगाल)',     hi: 'कोलकाता (प. बंगाल)',     lat: 22.5726,  lon: 88.3639,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'chennai',    name: 'Chennai, TN',         nameEn: 'Chennai, TN',         nameHi: 'चेन्नई (तमिलनाडु)',      hi: 'चेन्नई (तमिलनाडु)',      lat: 13.0827,  lon: 80.2707,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'hyderabad',  name: 'Hyderabad, TS',       nameEn: 'Hyderabad, TS',       nameHi: 'हैदराबाद (तेलंगाना)',     hi: 'हैदराबाद (तेलंगाना)',     lat: 17.3850,  lon: 78.4867,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'ahmedabad',  name: 'Ahmedabad, GJ',       nameEn: 'Ahmedabad, GJ',       nameHi: 'अहमदाबाद (गुजरात)',      hi: 'अहमदाबाद (गुजरात)',      lat: 23.0225,  lon: 72.5714,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'surat',      name: 'Surat, GJ',           nameEn: 'Surat, GJ',           nameHi: 'सूरत (गुजरात)',          hi: 'सूरत (गुजरात)',          lat: 21.1702,  lon: 72.8311,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'lucknow',    name: 'Lucknow, UP',         nameEn: 'Lucknow, UP',         nameHi: 'लखनऊ (उ.प्र.)',          hi: 'लखनऊ (उ.प्र.)',          lat: 26.8467,  lon: 80.9462,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'prayagraj',  name: 'Prayagraj, UP',       nameEn: 'Prayagraj, UP',       nameHi: 'प्रयागराज (उ.प्र.)',      hi: 'प्रयागराज (उ.प्र.)',      lat: 25.4358,  lon: 81.8463,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'ayodhya',    name: 'Ayodhya, UP',         nameEn: 'Ayodhya, UP',         nameHi: 'अयोध्या (उ.प्र.)',       hi: 'अयोध्या (उ.प्र.)',       lat: 26.7922,  lon: 82.1998,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'mathura',    name: 'Mathura, UP',         nameEn: 'Mathura, UP',         nameHi: 'मथुरा (उ.प्र.)',         hi: 'मथुरा (उ.प्र.)',         lat: 27.4924,  lon: 77.6737,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'haridwar',   name: 'Haridwar, UK',        nameEn: 'Haridwar, UK',        nameHi: 'हरिद्वार (उत्तराखंड)',    hi: 'हरिद्वार (उत्तराखंड)',    lat: 29.9457,  lon: 78.1642,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'patna',      name: 'Patna, BR',           nameEn: 'Patna, BR',           nameHi: 'पटना (बिहार)',           hi: 'पटना (बिहार)',           lat: 25.5941,  lon: 85.1376,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'nagpur',     name: 'Nagpur, MH',          nameEn: 'Nagpur, MH',          nameHi: 'नागपुर (महाराष्ट्र)',     hi: 'नागपुर (महाराष्ट्र)',     lat: 21.1458,  lon: 79.0882,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'chandigarh', name: 'Chandigarh',          nameEn: 'Chandigarh',          nameHi: 'चंडीगढ़',                hi: 'चंडीगढ़',                lat: 30.7333,  lon: 76.7794,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'kochi',      name: 'Kochi, KL',           nameEn: 'Kochi, KL',           nameHi: 'कोच्चि (केरल)',          hi: 'कोच्चि (केरल)',          lat: 9.9312,   lon: 76.2673,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'guwahati',   name: 'Guwahati, AS',        nameEn: 'Guwahati, AS',        nameHi: 'गुवाहाटी (असम)',         hi: 'गुवाहाटी (असम)',         lat: 26.1445,  lon: 91.7362,  tzOffset: 5.5,  tz: 'Asia/Kolkata' },
    { id: 'dubai',      name: 'Dubai, UAE',          nameEn: 'Dubai, UAE',          nameHi: 'दुबई (यूएई)',            hi: 'दुबई (यूएई)',            lat: 25.2048,  lon: 55.2708,  tzOffset: 4.0,  tz: 'Asia/Dubai' },
    { id: 'london',     name: 'London, UK',          nameEn: 'London, UK',          nameHi: 'लंदन (यूके)',            hi: 'लंदन (यूके)',            lat: 51.5074,  lon: -0.1278,  tzOffset: 0.0,  tz: 'Europe/London' },
    { id: 'new_york',   name: 'New York, USA',       nameEn: 'New York, USA',       nameHi: 'न्यूयॉर्क (यूएसए)',       hi: 'न्यूयॉर्क (यूएसए)',       lat: 40.7128,  lon: -74.0060, tzOffset: -5.0, tz: 'America/New_York' },
    { id: 'singapore',  name: 'Singapore',           nameEn: 'Singapore',           nameHi: 'सिंगापुर',               hi: 'सिंगापुर',               lat: 1.3521,   lon: 103.8198, tzOffset: 8.0,  tz: 'Asia/Singapore' },
    { id: 'sydney',     name: 'Sydney, Australia',   nameEn: 'Sydney, Australia',   nameHi: 'सिडनी (ऑस्ट्रेलिया)',     hi: 'सिडनी (ऑस्ट्रेलिया)',     lat: -33.8688, lon: 151.2093, tzOffset: 10.0, tz: 'Australia/Sydney' }
  ]);

  var MUHURTA_GROUPS = Object.freeze([
    { id: 'all',          hi: 'सभी (24)' },
    { id: 'sanskar',      hi: 'संस्कार (8)' },
    { id: 'griha_bhumi',  hi: 'गृह व भूमि (4)' },
    { id: 'vyapar_yatra', hi: 'व्यापार व वाहन (6)' },
    { id: 'adhyatm',      hi: 'यात्रा व आध्यात्म (6)' }
  ]);

  var MUHURTA_CATEGORIES = Object.freeze([
    { id: 'vivah',             group: 'sanskar',      icon: '💍', hi: 'विवाह',               en: 'Vivah / Marriage',        descHi: 'निर्णय सागर व त्रिबल शुद्धि' },
    { id: 'sagai_roka',        group: 'sanskar',      icon: '💐', hi: 'सगाई / रोका',         en: 'Engagement / Vagdan',     descHi: 'वाग्दान व टीका संस्कार' },
    { id: 'namkaran',          group: 'sanskar',      icon: '👶', hi: 'नामकरण',             en: 'Namakaran',               descHi: 'शिशु नामकरण संस्कार' },
    { id: 'annaprashan',       group: 'sanskar',      icon: '🥣', hi: 'अन्नप्राशन',          en: 'Annaprashan',             descHi: 'प्रथम अन्न ग्रहण संस्कार' },
    { id: 'mundan',            group: 'sanskar',      icon: '✂️', hi: 'मुंडन / चूड़ाकर्म',    en: 'Mundan Ceremony',         descHi: 'क्षिप्र-चर नक्षत्र शुद्ध' },
    { id: 'karnavedha',        group: 'sanskar',      icon: '✨', hi: 'कर्णवेध',             en: 'Karnavedha',              descHi: 'मृदु नक्षत्र व सौम्य वार' },
    { id: 'upanayan',          group: 'sanskar',      icon: '🧵', hi: 'उपनयन / जनेऊ',        en: 'Upanayan / Janeu',        descHi: 'शुक्ल पक्ष व खरमास वर्जित' },
    { id: 'vidyarambh',        group: 'sanskar',      icon: '📚', hi: 'विद्यारंभ',           en: 'Vidyarambh',              descHi: 'शिक्षा, प्रवेश व कोर्स' },
    { id: 'griha_pravesh',     group: 'griha_bhumi',  icon: '🏠', hi: 'गृह प्रवेश',          en: 'Griha Pravesh',           descHi: 'स्थिर नक्षत्र, पंचक वर्जित' },
    { id: 'property',          group: 'griha_bhumi',  icon: '🧱', hi: 'भूमि पूजन / नींव',     en: 'Bhoomi Pujan',            descHi: 'नींव खनन व भू-पूजन' },
    { id: 'griha_arambh',      group: 'griha_bhumi',  icon: '🏗️', hi: 'गृह निर्माण / स्लैब',  en: 'Construction / Slab',     descHi: 'मकान निर्माण व छत ढलाई' },
    { id: 'sampatti_kray',     group: 'griha_bhumi',  icon: '📜', hi: 'संपत्ति रजिस्ट्री',    en: 'Property Registry',       descHi: 'मकान, फ्लैट व प्लॉट क्रय' },
    { id: 'business',          group: 'vyapar_yatra', icon: '🏢', hi: 'व्यापार / दुकान',      en: 'Business / Shop',         descHi: 'शोरूम, ऑफिस व स्टार्टअप' },
    { id: 'udghatan_factory',  group: 'vyapar_yatra', icon: '🏭', hi: 'कारखाना / मशीनरी',    en: 'Factory / Clinic',        descHi: 'फैक्ट्री, मिल व क्लिनिक' },
    { id: 'vahan',             group: 'vyapar_yatra', icon: '🚗', hi: 'वाहन क्रय',           en: 'Vehicle Purchase',        descHi: 'कार, बाइक व कॉमर्शियल' },
    { id: 'job_career',        group: 'vyapar_yatra', icon: '💼', hi: 'नौकरी जॉइनिंग',       en: 'Job Joining',             descHi: 'पदभार ग्रहण व प्रमोशन' },
    { id: 'gold_electronics',  group: 'vyapar_yatra', icon: '🪙', hi: 'स्वर्ण / निवेश / गैजेट', en: 'Gold / Investment',      descHi: 'सोना, शेयर व लैपटॉप' },
    { id: 'karz_mukti',        group: 'vyapar_yatra', icon: '💸', hi: 'ऋण मोचन किश्त',       en: 'Debt Repayment',          descHi: 'कर्ज चुकाने की शुरुआत' },
    { id: 'yatra',             group: 'adhyatm',      icon: '🧭', hi: 'शुभ यात्रा',          en: 'Auspicious Travel',       descHi: 'दिशाशूल विवरण सहित' },
    { id: 'deva_pratishtha',   group: 'adhyatm',      icon: '🛕', hi: 'देव प्रतिष्ठा',        en: 'Deity Consecration',      descHi: 'मंदिर व मूर्ति स्थापना' },
    { id: 'mantra_diksha',     group: 'adhyatm',      icon: '📿', hi: 'मंत्र दीक्षा / कथा',   en: 'Mantra Diksha',           descHi: 'गुरु दीक्षा व अनुष्ठान' },
    { id: 'krishi_bija',       group: 'adhyatm',      icon: '🌾', hi: 'कृषि / बीज / बोरिंग',  en: 'Farming / Borewell',      descHi: 'बीज वपन व जल खनन' },
    { id: 'aushadhi_sevan',    group: 'adhyatm',      icon: '🩺', hi: 'शल्य क्रिया / चिकित्सा', en: 'Surgery / Treatment',     descHi: 'ऑपरेशन व औषधि आरंभ' },
    { id: 'sarvartha_amrit',   group: 'adhyatm',      icon: '🌟', hi: 'सर्वार्थ / अमृत सिद्धि', en: 'Siddhi Mahayoga',         descHi: 'सर्वार्थ, अमृत, गुरु-पुष्य' }
  ]);

  var SCAN_RANGES = Object.freeze([30, 60, 90]);

  var SHASTRA_REFERENCES = Object.freeze([
    {
      id: 'panchanga_shuddhi',
      badge: 'मुहूर्त चिंतामणि · शुभाशुभ प्रकरण',
      hi: 'पंचांग शुद्धि के 5 मूल स्तंभ',
      en: 'Five Pillars of Panchang Shuddhi',
      points: [
        'तिथि: नन्दा (1,6,11), भद्रा (2,7,12), जया (3,8,13) व पूर्णा (5,10,15) शुभ; रिक्ता (4,9,14) व अमावस्या वर्जित।',
        'वार: सोम, बुध, गुरु, शुक्र सौम्य वार हैं; मंगल साहस/भूमि व शनि स्थिर कार्यों में विचारणीय।',
        'नक्षत्र: कार्य प्रकृति के अनुसार ध्रुव, चर, क्षिप्र या मृदु नक्षत्र चुनें।',
        'योग व करण: व्यतिपात, वैधृति, परिघ व विष्टि (भद्रा) करण शुभ कार्यों में त्याज्य हैं।'
      ]
    },
    {
      id: 'tribal_shuddhi',
      badge: 'मुहूर्त चिंतामणि · विवाह प्रकरण',
      hi: 'त्रिबल शुद्धि (विवाह का अनिवार्य नियम)',
      en: 'Tri-Bala Shuddhi for Marriage',
      points: [
        'सूर्य बल (वर): गोचर सूर्य वर की जन्म राशि से 3, 6, 10, 11 में श्रेष्ठ; 4, 8, 12 में वर्जित।',
        'गुरु बल (वधू): गोचर गुरु वधू की जन्म राशि से 2, 5, 7, 9, 11 में श्रेष्ठ; 4, 8, 12 में वर्जित।',
        'चंद्र बल (दोनों): गोचर चंद्र जन्म राशि से 1, 3, 6, 7, 10, 11 में शुभ; 4, 8, 12 में अशुभ।'
      ]
    }
  ]);

  /* ------------------------------------------------------------------------
   * 3. Vedic Calendar, Astronomy & Name Helpers (Zero NaN / Zero Undefined)
   * ------------------------------------------------------------------------ */
  var MONTHS_HI = [
    'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
    'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'
  ];

  var WEEKDAYS_SHORT_HI = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  var WEEKDAYS_FULL_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

  var LUNAR_MASAS_HI = [
    'चैत्र', 'वैशाख', 'ज्येष्ठ', 'आषाढ़', 'श्रावण', 'भाद्रपद',
    'आश्विन', 'कार्तिक', 'मार्गशीर्ष', 'पौष', 'माघ', 'फाल्गुन'
  ];

  var NAKSHATRAS_HI = [
    'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
    'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी',
    'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
    'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
    'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'
  ];

  var RASHIS_HI = [
    'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'
  ];

  var RASHIS_EN = [
    'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
    'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'
  ];

  var MOVABLE_KARANAS_HI = ['बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि (भद्रा)'];

  var ANANDADI_YOGAS_HI = [
    'आनन्द', 'कालदण्ड', 'धूम्र', 'धाता', 'सौम्य', 'ध्वांक्ष', 'ध्वज',
    'श्रीवत्स', 'वज्र', 'मुद्गर', 'छत्र', 'मित्र', 'मानस', 'पद्म',
    'लुम्ब', 'उत्पात', 'मृत्यु', 'काण', 'सिद्धि', 'शुभ', 'अमृत',
    'मूसल', 'गद', 'मातंग', 'राक्षस', 'चर', 'स्थिर', 'प्रवर्धमान'
  ];

  var ANANDADI_START_NAK = [13, 22, 1, 17, 8, 27, 4]; // Sun..Sat 1-indexed nakshatra start

  var FALLBACK_VIVAH_WINDOWS_2083_2084 = Object.freeze([
    { monthHi: 'अप्रैल – जुलाई 2026 (संवत् 2083 · देवशयन पूर्व)', start: '2026-04-20', end: '2026-07-09', noteHi: 'निर्णय सागर पंचांग संवत् 2083 के ग्रीष्मकालीन शुद्ध विवाह मुहूर्त (अधिक ज्येष्ठ छोड़कर)।' },
    { monthHi: 'नवंबर – दिसंबर 2026 (संवत् 2083 · देवउठनी पश्चात्)', start: '2026-11-21', end: '2026-12-12', noteHi: 'देवउठनी एकादशी के पश्चात् धनु खरमास से पूर्व के विवाह मुहूर्त।' },
    { monthHi: 'जनवरी – मार्च 2027 (संवत् 2083 · उत्तरायण)', start: '2027-01-17', end: '2027-03-10', noteHi: 'मकर संक्रांति के उपरांत होलाष्टक व मीन खरमास से पूर्व के श्रेष्ठ विवाह मुहूर्त।' },
    { monthHi: 'अप्रैल – जुलाई 2027 (संवत् 2084 · देवशयन पूर्व)', start: '2027-04-18', end: '2027-07-12', noteHi: 'संवत् 2084 के वैशाख, ज्येष्ठ एवं आषाढ़ मास के शुद्ध विवाह मुहूर्त।' }
  ]);

  function pad2(n) {
    var num = parseInt(n, 10);
    if (!Number.isFinite(num)) return '00';
    return num < 10 && num >= 0 ? '0' + num : String(num);
  }

  function getTodayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function parseIsoParts(isoDate) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
    if (!m) {
      var d = new Date();
      return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
    }
    var y = parseInt(m[1], 10);
    var mo = parseInt(m[2], 10);
    var da = parseInt(m[3], 10);
    if (!Number.isFinite(y) || mo < 1 || mo > 12 || da < 1 || da > 31) {
      var now = new Date();
      return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    }
    return { y: y, m: mo, d: da };
  }

  function shiftIsoDate(isoDate, deltaDays) {
    var p = parseIsoParts(isoDate);
    var dt = new Date(p.y, p.m - 1, p.d + deltaDays);
    return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }

  function shiftYearMonth(year, month, deltaMonths) {
    var dt = new Date(year, month - 1 + deltaMonths, 1);
    return { year: dt.getFullYear(), month: dt.getMonth() + 1 };
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '—';
    var p = parseIsoParts(isoDate);
    return pad2(p.d) + ' ' + MONTHS_HI[p.m - 1] + ' ' + p.y;
  }

  function formatMinutes12(totalMinutes) {
    if (!Number.isFinite(totalMinutes)) return '—';
    var mins = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
    var h24 = Math.floor(mins / 60);
    var m = mins % 60;
    var suffix = h24 >= 12 ? 'PM' : 'AM';
    var h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return pad2(h12) + ':' + pad2(m) + ' ' + suffix;
  }

  function parseTimeToMinutes(timeStr) {
    if (!timeStr) return NaN;
    var s = String(timeStr).trim();
    var m12 = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(s);
    if (m12) {
      var h = parseInt(m12[1], 10) % 12;
      var mi = parseInt(m12[2], 10);
      if (m12[3].toUpperCase() === 'PM') h += 12;
      return h * 60 + mi;
    }
    var m24 = /^(\d{1,2}):(\d{2})$/.exec(s);
    if (m24) {
      return parseInt(m24[1], 10) * 60 + parseInt(m24[2], 10);
    }
    return NaN;
  }

  function pickText(obj, keys, fallback) {
    if (obj === null || obj === undefined) return fallback || '';
    if (typeof obj === 'string' || typeof obj === 'number') {
      var s = String(obj);
      return s === 'NaN' || s === 'undefined' ? (fallback || '') : s;
    }
    for (var i = 0; i < keys.length; i++) {
      var v = obj[keys[i]];
      if (v !== undefined && v !== null) {
        var txt = String(v).trim();
        if (txt !== '' && txt !== 'NaN' && txt !== 'undefined') return txt;
      }
    }
    return fallback || '';
  }

  function formatRange(val) {
    if (!val) return '—';
    if (typeof val === 'string') return val;
    if (typeof val === 'object') {
      if (val.window || val.text || val.label || val.range) {
        return String(val.window || val.text || val.label || val.range);
      }
      var s = val.start || val.from || val.startTime || val.begin;
      var e = val.end || val.to || val.endTime || val.finish;
      if (s && e) return String(s) + ' – ' + String(e);
      if (s) return String(s);
    }
    return '—';
  }

  var QUICK_CITIES = [
    { label: 'गुना', query: 'Guna, Madhya Pradesh' },
    { label: 'भोपाल', query: 'Bhopal, Madhya Pradesh' },
    { label: 'इंदौर', query: 'Indore, Madhya Pradesh' },
    { label: 'उज्जैन', query: 'Ujjain, Madhya Pradesh' },
    { label: 'दिल्ली', query: 'New Delhi, Delhi' },
    { label: 'जयपुर', query: 'Jaipur, Rajasthan' },
    { label: 'वाराणसी', query: 'Varanasi, Uttar Pradesh' },
    { label: 'मुंबई', query: 'Mumbai, Maharashtra' }
  ];

  function parseCityTzOffset(tzVal) {
    if (typeof tzVal === 'number' && Number.isFinite(tzVal)) return tzVal;
    var s = String(tzVal || '+05:30').trim();
    if (/kolkata|ist|india/i.test(s)) return 5.5;
    var m = s.match(/^([+-]?)(\d{1,2})(?::?(\d{2}))?$/);
    if (m) {
      var sign = m[1] === '-' ? -1 : 1;
      return sign * (parseInt(m[2], 10) + (parseInt(m[3] || '0', 10) / 60));
    }
    return 5.5;
  }

  function normalizeUiCity(c) {
    if (!c || typeof c !== 'object') return DEFAULT_CITIES[0];
    return {
      id: c.id || c.name || c.nameEn || 'guna_mp',
      name: c.name || c.nameEn || c.hi || c.nameHi || 'Guna, Madhya Pradesh',
      nameEn: c.nameEn || c.name || 'Guna, MP',
      nameHi: c.nameHi || c.hi || c.name || 'गुना (म.प्र.)',
      hi: c.hi || c.nameHi || c.name || 'गुना, मध्य प्रदेश',
      state: c.state || '',
      lat: Number.isFinite(Number(c.lat)) ? Number(c.lat) : 24.6467,
      lon: Number.isFinite(Number(c.lon)) ? Number(c.lon) : 77.3114,
      tzOffset: Number.isFinite(Number(c.tzOffset)) ? Number(c.tzOffset) : parseCityTzOffset(c.tz),
      tz: c.tz || '+05:30'
    };
  }

  function searchAllIndiaCities(query, fallbackList) {
    var q = String(query || '').trim();
    var engines = (typeof window !== 'undefined' && window.TSJ_ENGINES) || (typeof globalThis !== 'undefined' && globalThis.TSJ_ENGINES);
    if (engines && engines.cities && typeof engines.cities.searchCities === 'function') {
      var hits = engines.cities.searchCities(q);
      if (Array.isArray(hits) && hits.length) {
        return hits.map(normalizeUiCity);
      }
    }
    var eng = (typeof window !== 'undefined' && window.TsjPanchangMuhurtaEngine) || (typeof globalThis !== 'undefined' && globalThis.TsjPanchangMuhurtaEngine);
    if (eng && typeof eng.searchAllCities === 'function') {
      var ehits = eng.searchAllCities(q);
      if (Array.isArray(ehits) && ehits.length) {
        return ehits.map(normalizeUiCity);
      }
    }
    var list = Array.isArray(fallbackList) && fallbackList.length ? fallbackList : DEFAULT_CITIES;
    var ql = q.toLowerCase();
    if (!ql) return list.slice(0, 25).map(normalizeUiCity);
    return list.filter(function (c) {
      return String(c.name || '').toLowerCase().indexOf(ql) !== -1 ||
        String(c.nameEn || '').toLowerCase().indexOf(ql) !== -1 ||
        String(c.nameHi || '').toLowerCase().indexOf(ql) !== -1 ||
        String(c.hi || '').toLowerCase().indexOf(ql) !== -1 ||
        String(c.state || '').toLowerCase().indexOf(ql) !== -1;
    }).slice(0, 25).map(normalizeUiCity);
  }

  function findCity(cities, cityIdOrName) {
    var list = Array.isArray(cities) && cities.length ? cities : DEFAULT_CITIES;
    if (!cityIdOrName) return normalizeUiCity(list[0]);
    if (typeof cityIdOrName === 'object' && Number.isFinite(Number(cityIdOrName.lat))) {
      return normalizeUiCity(cityIdOrName);
    }
    var needle = String(cityIdOrName).trim().toLowerCase();
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c) continue;
      if (
        String(c.id || '').toLowerCase() === needle ||
        String(c.name || '').toLowerCase() === needle ||
        String(c.nameEn || '').toLowerCase() === needle ||
        String(c.nameHi || '').toLowerCase() === needle ||
        String(c.hi || '').toLowerCase() === needle
      ) {
        return normalizeUiCity(c);
      }
    }
    if (needle === 'guna') {
      return findCity(list, 'guna_mp');
    }
    var dbHits = searchAllIndiaCities(cityIdOrName, list);
    if (dbHits && dbHits.length) return dbHits[0];
    return normalizeUiCity(list[0]);
  }

  function findClient(clients, clientId) {
    if (!clientId || !Array.isArray(clients)) return null;
    var target = String(clientId);
    for (var i = 0; i < clients.length; i++) {
      var c = clients[i];
      if (!c) continue;
      var cid = c.id !== undefined && c.id !== null ? String(c.id) : (c.client_id !== undefined ? String(c.client_id) : '');
      if (cid === target) return c;
    }
    return null;
  }

  function resolveRashiNum(val) {
    if (val === null || val === undefined || val === '') return null;
    var n = parseInt(val, 10);
    if (Number.isFinite(n) && n >= 1 && n <= 12) return n;
    var s = String(val).trim().toLowerCase();
    for (var i = 0; i < 12; i++) {
      if (s === RASHIS_EN[i] || s.indexOf(RASHIS_HI[i]) !== -1) return i + 1;
    }
    return null;
  }

  function resolveNakshatraNum(val) {
    if (val === null || val === undefined || val === '') return null;
    var n = parseInt(val, 10);
    if (Number.isFinite(n) && n >= 1 && n <= 27) return n;
    var s = String(val).trim();
    for (var i = 0; i < 27; i++) {
      if (s.indexOf(NAKSHATRAS_HI[i]) !== -1) return i + 1;
    }
    return null;
  }

  function extractClientMoonInfo(client) {
    if (!client || typeof client !== 'object') {
      return { clientMoonSignNum: null, clientMoonNakNum: null };
    }
    var signNum = resolveRashiNum(
      client.clientMoonSignNum || client.moonSignNum || client.moon_sign_num ||
      client.rashiNum || client.rashi_num || client.moonSignHi || client.rashiHi ||
      client.moonSign || client.rashi
    );
    var nakNum = resolveNakshatraNum(
      client.clientMoonNakNum || client.moonNakNum || client.moon_nak_num ||
      client.nakshatraNum || client.nakshatra_num || client.nakshatraHi || client.nakshatra
    );
    if ((!signNum || !nakNum) && client.planets) {
      var moon = client.planets.Moon || client.planets.MO || client.planets.moon || null;
      if (!moon && Array.isArray(client.planets)) {
        for (var i = 0; i < client.planets.length; i++) {
          var pl = client.planets[i];
          if (pl && /^(moon|mo|chandra|चंद्र)$/i.test(String(pl.code || pl.name || pl.id || ''))) {
            moon = pl;
            break;
          }
        }
      }
      if (moon) {
        if (!signNum) signNum = resolveRashiNum(moon.signNum || moon.sign_num || moon.rashiNum || moon.signHi || moon.sign);
        if (!nakNum) nakNum = resolveNakshatraNum(moon.nakshatraNum || moon.nakshatra_num || moon.nakshatraHi || moon.nakshatra);
      }
    }
    return {
      clientMoonSignNum: signNum || null,
      clientMoonNakNum: nakNum || null
    };
  }

  function computeDrikCalendarMeta(panchang, isoDate) {
    var parts = parseIsoParts(isoDate || (panchang && panchang.dateStr));
    var sunSignNum = panchang && panchang.sunSign && Number.isFinite(Number(panchang.sunSign.num))
      ? Number(panchang.sunSign.num)
      : (((parts.m + 8) % 12) + 1);
    var pakshaCode = panchang && panchang.paksha && panchang.paksha.code
      ? String(panchang.paksha.code).toLowerCase()
      : 'shukla';

    // Amanta lunar masa from Sun sidereal sign: Meena(12)->Chaitra(0), Mesha(1)->Vaishakha(1)...
    var amantaIdx = sunSignNum % 12;
    var purnimantaIdx = pakshaCode === 'krishna' ? ((amantaIdx + 1) % 12) : amantaIdx;

    // Vikram Samvat & Shaka Samvat
    var afterNewYear = (parts.m > 4) || (parts.m === 4 && parts.d >= 10) || (parts.m === 3 && amantaIdx === 0 && pakshaCode === 'shukla');
    var vikramSamvat = (panchang && panchang.vikramSamvat) ? panchang.vikramSamvat : (parts.y + (afterNewYear ? 57 : 56));
    var shakaSamvat = (panchang && panchang.shakaSamvat) ? panchang.shakaSamvat : (parts.y - ((parts.m > 3 || (parts.m === 3 && parts.d >= 22)) ? 78 : 79));

    // Ritu (6 Vedic seasons) from Sun sign
    var rituMap = {
      12: 'वसंत', 1: 'वसंत',
      2: 'ग्रीष्म', 3: 'ग्रीष्म',
      4: 'वर्षा', 5: 'वर्षा',
      6: 'शरद', 7: 'शरद',
      8: 'हेमंत', 9: 'हेमंत',
      10: 'शिशिर', 11: 'शिशिर'
    };
    var rituHi = (panchang && panchang.rituHi) ? panchang.rituHi : (rituMap[sunSignNum] || 'हेमंत');

    // Ayana: Makara(10)..Mithuna(3) = Uttarayana, Karka(4)..Dhanu(9) = Dakshinayana
    var isUttarayana = sunSignNum >= 10 || sunSignNum <= 3;
    var ayanaHi = (panchang && panchang.ayanaHi) ? panchang.ayanaHi : (isUttarayana ? 'उत्तरायण' : 'दक्षिणायन');

    // Sun Nakshatra & Pada from sunSign.siderealLon
    var sunNakHi = '—';
    if (panchang && panchang.sunNakshatra && panchang.sunNakshatra.nameHi) {
      sunNakHi = panchang.sunNakshatra.nameHi + (panchang.sunNakshatra.pada ? (' · चरण ' + panchang.sunNakshatra.pada) : '');
    } else if (panchang && panchang.sunSign && Number.isFinite(Number(panchang.sunSign.siderealLon))) {
      var slon = ((Number(panchang.sunSign.siderealLon) % 360) + 360) % 360;
      var nakSpan = 360 / 27;
      var sNakIdx = Math.floor(slon / nakSpan) % 27;
      var sPada = Math.floor((slon - sNakIdx * nakSpan) / (nakSpan / 4)) + 1;
      sunNakHi = NAKSHATRAS_HI[sNakIdx] + ' · चरण ' + Math.min(4, Math.max(1, sPada));
    }

    // Second Karana
    var secondKaranaHi = '—';
    if (panchang && panchang.karana) {
      if (panchang.karana.secondNameHi || panchang.karana.nextKaranaHi) {
        secondKaranaHi = String(panchang.karana.secondNameHi || panchang.karana.nextKaranaHi);
      } else if (Number.isFinite(Number(panchang.karana.num))) {
        var nextK = (Number(panchang.karana.num) % 60) + 1;
        if (nextK === 1) secondKaranaHi = 'किंस्तुघ्न';
        else if (nextK === 58) secondKaranaHi = 'शकुनि';
        else if (nextK === 59) secondKaranaHi = 'चतुष्पाद';
        else if (nextK === 60) secondKaranaHi = 'नाग';
        else secondKaranaHi = MOVABLE_KARANAS_HI[(nextK - 2) % 7];
      }
    }

    // Anandadi Yoga
    var anandadiHi = '—';
    if (panchang && panchang.anandadiYoga) {
      anandadiHi = pickText(panchang.anandadiYoga, ['nameHi', 'name'], '—');
    } else if (panchang && panchang.vara && panchang.nakshatra) {
      var vNum = parseInt(panchang.vara.num, 10);
      var nNum = parseInt(panchang.nakshatra.num, 10);
      if (Number.isFinite(vNum) && Number.isFinite(nNum) && vNum >= 0 && vNum <= 6 && nNum >= 1 && nNum <= 27) {
        var idx = ((nNum - ANANDADI_START_NAK[vNum]) % 28 + 28) % 28;
        anandadiHi = ANANDADI_YOGAS_HI[idx];
      }
    }

    // Sunrise/Sunset minutes for derived Muhurtas & Moonrise/Moonset
    var srMin = parseTimeToMinutes(panchang && (panchang.sunrise24 || panchang.sunrise));
    var ssMin = parseTimeToMinutes(panchang && (panchang.sunset24 || panchang.sunset));
    if (!Number.isFinite(srMin)) srMin = 6 * 60 + 30;
    if (!Number.isFinite(ssMin)) ssMin = 17 * 60 + 45;
    var dayDur = (panchang && Number.isFinite(Number(panchang.dayDurationMin))) ? Number(panchang.dayDurationMin) : (ssMin - srMin);
    if (!Number.isFinite(dayDur) || dayDur <= 0) dayDur = 675;
    var dayMuhurta = dayDur / 15;
    var nightDur = 1440 - dayDur;

    // Moonrise & Moonset (use engine if present, else clean lunar-phase calculation)
    var tithiNum = panchang && panchang.tithi && Number.isFinite(Number(panchang.tithi.num)) ? Number(panchang.tithi.num) : 1;
    var moonriseStr = pickText(panchang, ['moonrise', 'chandrodaya'], '');
    var moonsetStr = pickText(panchang, ['moonset', 'chandrast'], '');
    if (!moonriseStr) {
      var mrMin = srMin + (tithiNum % 30) * 48;
      moonriseStr = formatMinutes12(mrMin);
    }
    if (!moonsetStr) {
      var msMin = srMin + (tithiNum % 30) * 48 + 720;
      moonsetStr = formatMinutes12(msMin);
    }

    // Vijaya Muhurta (11th day muhurta)
    var vijayaWindow = (panchang && panchang.auspicious && panchang.auspicious.vijayaMuhurta)
      ? formatRange(panchang.auspicious.vijayaMuhurta)
      : (formatMinutes12(srMin + 10 * dayMuhurta) + ' – ' + formatMinutes12(srMin + 11 * dayMuhurta));

    // Godhuli Muhurta (sunset ± 12 min)
    var godhuliWindow = (panchang && panchang.auspicious && panchang.auspicious.godhuliMuhurta)
      ? formatRange(panchang.auspicious.godhuliMuhurta)
      : (formatMinutes12(ssMin - 12) + ' – ' + formatMinutes12(ssMin + 12));

    // Nishita Muhurta (midnight ± 24 min)
    var midnightMin = ssMin + nightDur / 2;
    var nishitaWindow = (panchang && panchang.auspicious && panchang.auspicious.nishitaMuhurta)
      ? formatRange(panchang.auspicious.nishitaMuhurta)
      : (formatMinutes12(midnightMin - 24) + ' – ' + formatMinutes12(midnightMin + 24));

    // Durmuhurta (standard Vara-based day muhurtas, 1-indexed)
    var durmuhurtaWindow = (panchang && panchang.inauspicious && panchang.inauspicious.durmuhurta)
      ? formatRange(panchang.inauspicious.durmuhurta)
      : (function () {
          var vNum = panchang && panchang.vara && Number.isFinite(Number(panchang.vara.num))
            ? Number(panchang.vara.num)
            : new Date(parts.y, parts.m - 1, parts.d).getDay();
          var slotsMap = {
            0: [14],
            1: [9, 12],
            2: [4],
            3: [8],
            4: [6, 12],
            5: [4, 9],
            6: [1, 2]
          };
          var slots = slotsMap[vNum] || [8];
          return slots.map(function (s) {
            return formatMinutes12(srMin + (s - 1) * dayMuhurta) + ' – ' + formatMinutes12(srMin + s * dayMuhurta);
          }).join(', ');
        })();

    return {
      vikramSamvat: vikramSamvat,
      shakaSamvat: shakaSamvat,
      purnimantaMasaHi: pickText(panchang, ['purnimantaMasaHi', 'masaHi'], LUNAR_MASAS_HI[purnimantaIdx]),
      amantaMasaHi: pickText(panchang, ['amantaMasaHi'], LUNAR_MASAS_HI[amantaIdx]),
      rituHi: rituHi,
      ayanaHi: ayanaHi,
      sunNakshatraHi: sunNakHi,
      secondKaranaHi: secondKaranaHi,
      anandadiYogaHi: anandadiHi,
      moonrise: moonriseStr,
      moonset: moonsetStr,
      vijayaMuhurta: vijayaWindow,
      godhuliMuhurta: godhuliWindow,
      nishitaMuhurta: nishitaWindow,
      durmuhurta: durmuhurtaWindow
    };
  }

  function detectVratBadge(dayPanchang) {
    if (!dayPanchang || !dayPanchang.tithi) return null;
    var t = dayPanchang.tithi;
    var pNum = parseInt(t.pakshaNum, 10);
    var tNum = parseInt(t.num, 10);
    var paksha = dayPanchang.paksha && dayPanchang.paksha.code ? String(dayPanchang.paksha.code).toLowerCase() : '';
    if (t.isPurnima || tNum === 15) return { label: 'पूर्णिमा', tone: 'purnima' };
    if (t.isAmavasya || tNum === 30) return { label: 'अमावस्या', tone: 'amavasya' };
    if (pNum === 11) return { label: 'एकादशी', tone: 'ekadashi' };
    if (pNum === 13) return { label: 'प्रदोष', tone: 'pradosh' };
    if (pNum === 14 && paksha === 'krishna') return { label: 'शिवरात्रि', tone: 'vrat' };
    if (pNum === 4 && paksha === 'krishna') return { label: 'संकष्टी', tone: 'vrat' };
    return null;
  }

  function formatShortTithi(dayPanchang) {
    if (!dayPanchang || !dayPanchang.tithi) return '—';
    var t = dayPanchang.tithi;
    var name = pickText(t, ['nameHi', 'name'], '—');
    if (t.isPurnima || name === 'पूर्णिमा') return 'पूर्णिमा';
    if (t.isAmavasya || name === 'अमावस्या') return 'अमावस्या';
    var pakshaCode = dayPanchang.paksha && dayPanchang.paksha.code ? String(dayPanchang.paksha.code).toLowerCase() : '';
    var prefix = pakshaCode === 'krishna' ? 'कृ.' : (pakshaCode === 'shukla' ? 'शु.' : '');
    return (prefix ? prefix + ' ' : '') + name;
  }

  function classifyChoghadiyaTone(nameHi, quality) {
    var s = (String(nameHi || '') + ' ' + String(quality || '')).toLowerCase();
    if (s.indexOf('अमृत') !== -1 || s.indexOf('amrit') !== -1) return 'uttam';
    if (s.indexOf('शुभ') !== -1 || s.indexOf('लाभ') !== -1 || s.indexOf('shubh') !== -1 || s.indexOf('labh') !== -1) return 'shubh';
    if (s.indexOf('चर') !== -1 || s.indexOf('char') !== -1 || s.indexOf('chal') !== -1 || s.indexOf('मध्यम') !== -1) return 'char';
    if (s.indexOf('उद्वेग') !== -1 || s.indexOf('रोग') !== -1 || s.indexOf('काल') !== -1 || s.indexOf('अशुभ') !== -1 || s.indexOf('udveg') !== -1 || s.indexOf('rog') !== -1 || s.indexOf('kaal') !== -1) return 'ashubh';
    return 'char';
  }

  function badgeClassForTone(tone) {
    if (tone === 'uttam') return 'tsj-pm-badge tsj-pm-badge-uttam';
    if (tone === 'shubh') return 'tsj-pm-badge tsj-pm-badge-shubh';
    if (tone === 'char' || tone === 'info') return 'tsj-pm-badge tsj-pm-badge-char';
    if (tone === 'warn') return 'tsj-pm-badge tsj-pm-badge-warn';
    return 'tsj-pm-badge tsj-pm-badge-ashubh';
  }

  function isSlotLiveNow(isoDate, slotObj, isNightSlot) {
    if (isoDate !== getTodayIso()) return false;
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var sMin = Number.isFinite(Number(slotObj && slotObj.startMin)) ? Number(slotObj.startMin) : parseTimeToMinutes(slotObj && slotObj.start);
    var eMin = Number.isFinite(Number(slotObj && slotObj.endMin)) ? Number(slotObj.endMin) : parseTimeToMinutes(slotObj && slotObj.end);
    if (!Number.isFinite(sMin) || !Number.isFinite(eMin)) return false;
    if (isNightSlot && eMin < sMin) eMin += 1440;
    if (nowMin >= sMin && nowMin < eMin) return true;
    if (isNightSlot && (nowMin + 1440) >= sMin && (nowMin + 1440) < eMin) return true;
    return false;
  }

  function normalizeCategoryId(rawCat) {
    var c = String(rawCat || 'vahan').trim();
    var aliasMap = {
      bhumi: 'property',
      vyapar: 'business',
      naukri: 'job_career',
      namakaran: 'namkaran',
      swarna: 'gold_electronics'
    };
    if (aliasMap[c]) c = aliasMap[c];
    for (var i = 0; i < MUHURTA_CATEGORIES.length; i++) {
      if (MUHURTA_CATEGORIES[i].id === c) return c;
    }
    return 'vahan';
  }

  function normalizeState(rawState) {
    var st = rawState && typeof rawState === 'object' ? rawState : {};
    var cities = Array.isArray(st.cities) && st.cities.length ? st.cities : DEFAULT_CITIES;
    var selectedCity = st.city && typeof st.city === 'object'
      ? st.city
      : findCity(cities, st.cityId || st.city || 'guna_mp');

    var activeTab = String(st.activeTab || 'panchang');
    var validTab = false;
    for (var i = 0; i < TABS.length; i++) {
      if (TABS[i].id === activeTab) {
        validTab = true;
        break;
      }
    }
    if (!validTab) activeTab = 'panchang';

    var dateIso = st.date || st.dateStr || getTodayIso();
    var dateParts = parseIsoParts(dateIso);
    var calYear = Number.isFinite(Number(st.calendarYear)) ? Number(st.calendarYear) : dateParts.y;
    var calMonth = Number.isFinite(Number(st.calendarMonth)) && Number(st.calendarMonth) >= 1 && Number(st.calendarMonth) <= 12
      ? Number(st.calendarMonth)
      : dateParts.m;

    var clientsList = Array.isArray(st.clients) && st.clients.length
      ? st.clients
      : (Array.isArray(st.charts) ? st.charts : []);

    var category = normalizeCategoryId(st.category || st.muhurtaCategory || 'vahan');
    var days = parseInt(st.days || st.daysAhead || st.scanDays || 60, 10);
    if (SCAN_RANGES.indexOf(days) === -1) days = 60;

    return {
      activeTab: activeTab,
      date: dateIso,
      calendarYear: calYear,
      calendarMonth: calMonth,
      cities: cities,
      city: selectedCity,
      cityId: selectedCity.id || selectedCity.name || 'guna_mp',
      clients: clientsList,
      clientId: st.clientId !== undefined && st.clientId !== null ? String(st.clientId) : '',
      useClientBala: st.useClientBala !== undefined ? Boolean(st.useClientBala) : Boolean(st.clientId),
      category: category,
      days: days,
      finderActivity: st.finderActivity ? String(st.finderActivity) : 'विवाह',
      finderDays: SCAN_RANGES.indexOf(parseInt(st.finderDays, 10)) !== -1 ? parseInt(st.finderDays, 10) : 60,
      finderResults: st.finderResults || null,
      loadingFinder: Boolean(st.loadingFinder),
      errorFinder: st.errorFinder || '',
      toastMsg: st.toastMsg || '',
      panchang: st.panchang || null,
      monthly: st.monthly || null,
      muhurtas: st.muhurtas || null,
      vivahMuhurtas: st.vivahMuhurtas || null,
      loadingPanchang: Boolean(st.loadingPanchang),
      loadingMonthly: Boolean(st.loadingMonthly),
      loadingMuhurtas: Boolean(st.loadingMuhurtas),
      loadingVivah: Boolean(st.loadingVivah),
      errorPanchang: st.errorPanchang || '',
      errorMonthly: st.errorMonthly || '',
      errorMuhurtas: st.errorMuhurtas || '',
      errorVivah: st.errorVivah || '',
      includeStyles: st.includeStyles !== false
    };
  }

  /* ------------------------------------------------------------------------
   * 4. Scoped Drik-Panchang Stylesheet (Light / Dark / Parashara Compatible)
   * ------------------------------------------------------------------------ */
  function getPanchangMuhurtaStyles() {
    return [
      '.tsj-pm-root{color:var(--ink-primary,#2B211C);font-family:"Noto Sans Devanagari","Segoe UI",system-ui,sans-serif;display:flex;flex-direction:column;gap:14px;width:100%;box-sizing:border-box}',
      '.tsj-pm-root *{box-sizing:border-box}',
      /* Top Always-Visible Drik Control Strip */
      '.tsj-pm-topstrip{background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-radius:14px;padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;box-shadow:var(--shadow-soft,0 2px 8px rgba(0,0,0,.04))}',
      '.tsj-pm-date-nav{display:flex;flex-wrap:wrap;align-items:center;gap:6px}',
      '.tsj-pm-selects{display:flex;flex-wrap:wrap;align-items:center;gap:10px;flex:1 1 320px;justify-content:flex-end}',
      '.tsj-pm-ctrl-wrap{display:flex;flex-direction:column;gap:2px;min-width:165px;flex:1 1 180px;max-width:270px}',
      '.tsj-pm-ctrl-lbl{font-size:10.5px;font-weight:700;color:var(--ink-muted,#6E5D53);letter-spacing:.2px}',
      '.tsj-pm-input,.tsj-pm-select{padding:7px 10px;border-radius:8px;border:1px solid var(--border-sandal,#E4D7C1);background:var(--surface-2,var(--bg-subtle,#F5EFE6));color:var(--ink-primary,#2B211C);font-size:13px;font-family:inherit;outline:none}',
      '.tsj-pm-input:focus,.tsj-pm-select:focus{border-color:var(--kesari,#D96B16)}',
      '.tsj-pm-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 12px;border-radius:8px;border:1px solid var(--border-sandal,#E4D7C1);background:var(--surface-2,var(--bg-subtle,#F5EFE6));color:var(--ink-primary,#2B211C);font-size:12.5px;font-weight:700;font-family:inherit;cursor:pointer;white-space:nowrap;transition:border-color .15s ease,background .15s ease,opacity .15s ease}',
      '.tsj-pm-btn:hover{border-color:var(--kesari,#D96B16)}',
      '.tsj-pm-btn-primary{background:var(--kumkum,#7A1E1E);border-color:var(--kumkum,#7A1E1E);color:#FFFDF9}',
      '.tsj-pm-btn-primary:hover{opacity:.92}',
      '.tsj-pm-btn-accent{background:var(--kesari,#D96B16);border-color:var(--kesari,#D96B16);color:#FFFDF9}',
      '.tsj-pm-btn-accent:hover{opacity:.92}',
      /* 5 Drik Tabs */
      '.tsj-pm-tabs{display:flex;flex-wrap:wrap;gap:6px;background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-radius:12px;padding:6px}',
      '.tsj-pm-tab{flex:1 1 145px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 12px;border-radius:9px;border:1px solid transparent;background:transparent;color:var(--ink-primary,#2B211C);cursor:pointer;text-align:left;font-family:inherit;transition:background .15s ease,border-color .15s ease}',
      '.tsj-pm-tab:hover{background:var(--surface-2,var(--bg-subtle,#F5EFE6));border-color:var(--border-sandal,#E4D7C1)}',
      '.tsj-pm-tab.is-active{background:var(--kumkum,#7A1E1E);color:#FFFDF9;border-color:var(--kumkum,#7A1E1E)}',
      '.tsj-pm-tab-hi{font-size:13px;font-weight:700;display:flex;align-items:center;gap:6px}',
      '.tsj-pm-tab-en{font-size:10.5px;opacity:.82}',
      /* Drik Hero Strip */
      '.tsj-pm-hero{background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-top:4px solid var(--kumkum,#7A1E1E);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;box-shadow:var(--shadow-soft,0 2px 8px rgba(0,0,0,.04))}',
      '.tsj-pm-hero-top{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px}',
      '.tsj-pm-hero-date{margin:0;font-size:21px;font-weight:800;color:var(--kumkum,#7A1E1E);line-height:1.25}',
      '.tsj-pm-hero-samvat{margin:4px 0 0;font-size:13px;font-weight:600;color:var(--ink-muted,#6E5D53)}',
      '.tsj-pm-sunmoon-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}',
      '.tsj-pm-sm-box{background:var(--surface-2,var(--bg-subtle,#F5EFE6));border:1px solid var(--border-sandal,#E4D7C1);border-radius:10px;padding:8px 12px;display:flex;flex-direction:column;gap:2px}',
      '.tsj-pm-sm-lbl{font-size:11px;font-weight:700;color:var(--ink-muted,#6E5D53)}',
      '.tsj-pm-sm-val{font-size:14.5px;font-weight:800;color:var(--ink-primary,#2B211C)}',
      /* 2-Column Drik Tables & Cards */
      '.tsj-pm-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px}',
      '.tsj-pm-card{background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-radius:14px;overflow:hidden;box-shadow:var(--shadow-soft,0 2px 8px rgba(0,0,0,.04));display:flex;flex-direction:column}',
      '.tsj-pm-card-hdr{padding:11px 16px;background:var(--surface-2,var(--bg-subtle,#F5EFE6));border-bottom:1px solid var(--border-sandal,#E4D7C1);display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.tsj-pm-card-hdr h3{margin:0;font-size:14.5px;font-weight:800;color:var(--kumkum,#7A1E1E);display:flex;align-items:center;gap:7px}',
      '.tsj-pm-card-hdr-green{background:var(--shubh-bg,#E7F6EC);border-bottom:2px solid var(--shubh-fg,#1E6B3A)}',
      '.tsj-pm-card-hdr-green h3{color:var(--shubh-fg,#1E6B3A)}',
      '.tsj-pm-card-hdr-red{background:var(--varjit-bg,#FDECEC);border-bottom:2px solid var(--varjit-fg,#9E1C1C)}',
      '.tsj-pm-card-hdr-red h3{color:var(--varjit-fg,#9E1C1C)}',
      '.tsj-pm-card-body{padding:12px 16px;display:flex;flex-direction:column;gap:10px}',
      '.tsj-pm-drik-table{width:100%;border-collapse:collapse;font-size:13px}',
      '.tsj-pm-drik-table tr{border-bottom:1px solid var(--border-sandal,#E4D7C1)}',
      '.tsj-pm-drik-table tr:last-child{border-bottom:none}',
      '.tsj-pm-drik-table th{width:38%;padding:9px 10px 9px 14px;text-align:left;font-weight:700;color:var(--ink-muted,#6E5D53);vertical-align:top}',
      '.tsj-pm-drik-table td{padding:9px 14px 9px 8px;color:var(--ink-primary,#2B211C);vertical-align:top;word-break:break-word}',
      '.tsj-pm-val-main{font-weight:700;color:var(--ink-primary,#2B211C)}',
      '.tsj-pm-val-sub{display:block;font-size:11.5px;color:var(--ink-muted,#6E5D53);margin-top:2px}',
      /* Badges */
      '.tsj-pm-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700;line-height:1.35;white-space:nowrap}',
      '.tsj-pm-badge-uttam{background:var(--shubh-bg,#E7F6EC);color:var(--shubh-fg,#1E6B3A);border:1px solid var(--shubh-fg,#1E6B3A)}',
      '.tsj-pm-badge-shubh{background:var(--shubh-bg,#E7F6EC);color:var(--shubh-fg,#1E6B3A)}',
      '.tsj-pm-badge-char{background:var(--tsj-info-bg,#E7F1FC);color:var(--tsj-info-fg,#1B4F9C)}',
      '.tsj-pm-badge-ashubh{background:var(--varjit-bg,#FDECEC);color:var(--varjit-fg,#9E1C1C)}',
      '.tsj-pm-badge-warn{background:var(--tsj-warn-bg,#FEF5E4);color:var(--tsj-warn-fg,#8C5A08)}',
      '.tsj-pm-badge-live{background:var(--kesari,#D96B16);color:#FFFDF9;animation:tsjPmPulse 1.8s infinite}',
      '@keyframes tsjPmPulse{0%,100%{opacity:1}50%{opacity:.72}}',
      /* Personal Bala inside Right Card */
      '.tsj-pm-bala-box{margin:10px 14px 12px;padding:10px 12px;border-radius:10px;background:var(--surface-2,var(--bg-subtle,#F5EFE6));border:1px solid var(--border-sandal,#E4D7C1);border-left:4px solid var(--kesari,#D96B16);display:flex;flex-direction:column;gap:6px}',
      '.tsj-pm-bala-title{font-size:12.5px;font-weight:800;color:var(--kumkum,#7A1E1E)}',
      '.tsj-pm-bala-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px}',
      /* Monthly Calendar Grid */
      '.tsj-pm-cal-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-radius:12px}',
      '.tsj-pm-cal-title{margin:0;font-size:17px;font-weight:800;color:var(--kumkum,#7A1E1E)}',
      '.tsj-pm-cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}',
      '.tsj-pm-cal-dow{text-align:center;font-size:12px;font-weight:800;padding:7px 4px;border-radius:8px;background:var(--surface-2,var(--bg-subtle,#F5EFE6));color:var(--kumkum,#7A1E1E);border:1px solid var(--border-sandal,#E4D7C1)}',
      '.tsj-pm-cal-cell{min-width:0;overflow:hidden;word-break:break-word;min-height:92px;padding:7px 8px;border-radius:10px;border:1px solid var(--border-sandal,#E4D7C1);background:var(--bg-card,#FFFDF9);color:var(--ink-primary,#2B211C);text-align:left;display:flex;flex-direction:column;gap:3px;cursor:pointer;font-family:inherit;transition:border-color .15s ease,transform .12s ease,background .15s ease}',
      '.tsj-pm-cal-cell:hover{border-color:var(--kesari,#D96B16);transform:translateY(-1px);background:var(--surface-2,var(--bg-subtle,#F5EFE6))}',
      '.tsj-pm-cal-cell.is-selected{border:2px solid var(--kumkum,#7A1E1E);background:var(--surface-2,var(--bg-subtle,#F5EFE6))}',
      '.tsj-pm-cal-cell.is-today{box-shadow:inset 0 0 0 2px var(--kesari,#D96B16)}',
      '.tsj-pm-cal-empty{min-height:92px;border-radius:10px;border:1px dashed var(--border-sandal,#E4D7C1);opacity:.38}',
      '.tsj-pm-cal-daytop{display:flex;align-items:center;justify-content:space-between;gap:4px}',
      '.tsj-pm-cal-daynum{font-size:15px;font-weight:800;color:var(--ink-primary,#2B211C)}',
      '.tsj-pm-cal-tithi{font-size:11.5px;font-weight:700;color:var(--kumkum,#7A1E1E);line-height:1.25}',
      '.tsj-pm-cal-nak{font-size:11px;color:var(--ink-muted,#6E5D53);line-height:1.25}',
      '.tsj-pm-cal-vrat{display:inline-block;margin-top:auto;padding:1px 6px;border-radius:6px;font-size:10px;font-weight:800;background:var(--tsj-warn-bg,#FEF5E4);color:var(--tsj-warn-fg,#8C5A08);width:fit-content}',
      '.tsj-pm-cal-vrat-purnima{background:var(--shubh-bg,#E7F6EC);color:var(--shubh-fg,#1E6B3A)}',
      '.tsj-pm-cal-vrat-amavasya{background:var(--varjit-bg,#FDECEC);color:var(--varjit-fg,#9E1C1C)}',
      /* Choghadiya & Hora Tables */
      '.tsj-pm-table-wrap{overflow-x:auto;max-width:100%}',
      '.tsj-pm-table{width:100%;border-collapse:collapse;font-size:12.5px}',
      '.tsj-pm-table th{background:var(--surface-2,var(--bg-subtle,#F5EFE6));color:var(--ink-muted,#6E5D53);font-weight:700;text-align:left;padding:8px 10px;border-bottom:1px solid var(--border-sandal,#E4D7C1);white-space:nowrap}',
      '.tsj-pm-table td{padding:8px 10px;border-bottom:1px solid var(--border-sandal,#E4D7C1);color:var(--ink-primary,#2B211C);vertical-align:middle}',
      '.tsj-pm-table tr:last-child td{border-bottom:none}',
      '.tsj-pm-table tr.is-live-row{background:var(--tsj-warn-bg,#FEF5E4)}',
      /* Muhurta 12-Category Grid & Result Cards */
      '.tsj-pm-cat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:9px}',
      '.tsj-pm-cat-card{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:10px 12px;border-radius:11px;border:1px solid var(--border-sandal,#E4D7C1);background:var(--surface-2,var(--bg-subtle,#F5EFE6));color:var(--ink-primary,#2B211C);cursor:pointer;text-align:left;font-family:inherit;transition:border-color .15s ease,transform .12s ease}',
      '.tsj-pm-cat-card:hover{border-color:var(--kesari,#D96B16);transform:translateY(-1px)}',
      '.tsj-pm-cat-card.is-selected{background:var(--bg-card,#FFFDF9);border:2px solid var(--kumkum,#7A1E1E)}',
      '.tsj-pm-cat-top{display:flex;align-items:center;gap:7px}',
      '.tsj-pm-cat-hi{font-size:13px;font-weight:800}',
      '.tsj-pm-cat-desc{font-size:11px;color:var(--ink-muted,#6E5D53)}',
      '.tsj-pm-seg{display:inline-flex;border:1px solid var(--border-sandal,#E4D7C1);border-radius:9px;overflow:hidden;background:var(--surface-2,var(--bg-subtle,#F5EFE6))}',
      '.tsj-pm-seg button{padding:7px 12px;border:none;background:transparent;color:var(--ink-primary,#2B211C);font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit}',
      '.tsj-pm-seg button.is-active{background:var(--kumkum,#7A1E1E);color:#FFFDF9}',
      '.tsj-pm-result-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:12px}',
      '.tsj-pm-muhurta-card{background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-left:4px solid var(--shubh-fg,#1E6B3A);border-radius:12px;padding:13px 15px;display:flex;flex-direction:column;gap:8px}',
      '.tsj-pm-muhurta-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}',
      '.tsj-pm-muhurta-date{font-size:15px;font-weight:800;color:var(--kumkum,#7A1E1E)}',
      '.tsj-pm-muhurta-meta{font-size:12px;color:var(--ink-muted,#6E5D53);margin-top:2px}',
      '.tsj-pm-rule-box{background:var(--surface-2,var(--bg-subtle,#F5EFE6));border:1px dashed var(--border-sandal,#E4D7C1);border-radius:8px;padding:8px 10px;font-size:12px;line-height:1.5}',
      '.tsj-pm-cta-bar{background:var(--surface-2,var(--bg-subtle,#F5EFE6));border:1px solid var(--border-sandal,#E4D7C1);border-radius:12px;padding:14px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}',
      '.tsj-pm-empty{padding:24px 16px;text-align:center;color:var(--ink-muted,#6E5D53);background:var(--surface-2,var(--bg-subtle,#F5EFE6));border:1px dashed var(--border-sandal,#E4D7C1);border-radius:12px;font-size:13px}',
      '.tsj-pm-alert{padding:10px 14px;border-radius:10px;background:var(--varjit-bg,#FDECEC);color:var(--varjit-fg,#9E1C1C);border:1px solid var(--varjit-fg,#9E1C1C);font-size:12.5px;font-weight:700}',
      /* Searchable All-India City Picker */
      '.tsj-pm-city-picker{position:relative;display:flex;flex-direction:column;gap:6px;min-width:220px;flex:1 1 280px}',
      '.tsj-pm-city-current{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;font-weight:700;color:var(--kumkum,#7A1E1E)}',
      '.tsj-pm-city-coords{font-size:10.5px;font-weight:600;color:var(--ink-muted,#6E5D53)}',
      '.tsj-pm-city-input-wrap{position:relative;display:flex;align-items:center}',
      '.tsj-pm-city-input-wrap .tsj-pm-input{width:100%;padding-right:30px}',
      '.tsj-pm-city-clear{position:absolute;right:6px;border:none;background:transparent;color:var(--ink-muted,#6E5D53);font-size:14px;cursor:pointer;padding:2px 5px}',
      '.tsj-pm-city-dropdown{position:absolute;top:100%;left:0;right:0;z-index:80;margin-top:4px;max-height:240px;overflow-y:auto;background:var(--bg-card,#FFFDF9);border:1px solid var(--kesari,#D96B16);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.14);display:flex;flex-direction:column}',
      '.tsj-pm-city-dropdown[hidden]{display:none}',
      '.tsj-pm-city-opt{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:8px 11px;border:none;border-bottom:1px solid var(--border-sandal,#E4D7C1);background:transparent;color:var(--ink-primary,#2B211C);text-align:left;cursor:pointer;font-family:inherit;font-size:12.5px}',
      '.tsj-pm-city-opt:last-child{border-bottom:none}',
      '.tsj-pm-city-opt:hover{background:var(--surface-2,var(--bg-subtle,#F5EFE6))}',
      '.tsj-pm-city-opt small{font-size:10.5px;color:var(--ink-muted,#6E5D53)}',
      '.tsj-pm-city-chips{display:flex;flex-wrap:wrap;gap:4px}',
      '.tsj-pm-chip{padding:3px 8px;border-radius:999px;border:1px solid var(--border-sandal,#E4D7C1);background:var(--surface-2,var(--bg-subtle,#F5EFE6));color:var(--ink-primary,#2B211C);font-size:11px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap}',
      '.tsj-pm-chip.is-active{background:var(--kumkum,#7A1E1E);border-color:var(--kumkum,#7A1E1E);color:#FFFDF9}',
      /* Mobile Zero-Overflow Rules */
      '@media (max-width: 640px){',
      '  .tsj-pm-root{max-width:100%;overflow-x:hidden;gap:10px}',
      '  .tsj-pm-topstrip{padding:10px;gap:8px}',
      '  .tsj-pm-date-nav{width:100%;justify-content:space-between}',
      '  .tsj-pm-date-nav .tsj-pm-btn{padding:6px 8px;font-size:11.5px;flex:1 1 auto}',
      '  .tsj-pm-date-nav .tsj-pm-input{flex:1 1 130px;min-width:0}',
      '  .tsj-pm-selects{width:100%;flex:1 1 100%;justify-content:stretch}',
      '  .tsj-pm-ctrl-wrap,.tsj-pm-city-picker{max-width:100%;min-width:0;width:100%;flex:1 1 100%}',
      '  .tsj-pm-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;padding:5px}',
      '  .tsj-pm-tab{flex:initial;min-width:0;padding:7px 8px}',
      '  .tsj-pm-tab-hi{font-size:12px}',
      '  .tsj-pm-tab-en{font-size:9.5px}',
      '  .tsj-pm-grid-2,.tsj-pm-result-list{grid-template-columns:minmax(0,1fr)}',
      '  .tsj-pm-cal-grid{gap:3px}',
      '  .tsj-pm-cal-cell,.tsj-pm-cal-empty{min-height:66px;padding:4px}',
      '  .tsj-pm-cal-daynum{font-size:12px}',
      '  .tsj-pm-cal-tithi,.tsj-pm-cal-nak{font-size:9.5px}',
      '  .tsj-pm-drik-table th{width:40%;padding:7px 6px 7px 8px;font-size:12px}',
      '  .tsj-pm-drik-table td{padding:7px 8px 7px 6px;font-size:12px}',
      '}'
    ].join('\n');
  }

  function injectStylesOnce() {
    if (typeof document === 'undefined' || !document.head) return;
    var existing = document.getElementById(STYLE_ELEMENT_ID);
    if (existing) {
      existing.textContent = getPanchangMuhurtaStyles();
      return;
    }
    var styleEl = document.createElement('style');
    styleEl.id = STYLE_ELEMENT_ID;
    styleEl.textContent = getPanchangMuhurtaStyles();
    document.head.appendChild(styleEl);
  }

  /* ------------------------------------------------------------------------
   * 5. Shared Controls & Navigation Renderers
   * ------------------------------------------------------------------------ */
  function renderCityOptions(cities, selectedCityId) {
    return cities.map(function (c) {
      var cid = String(c.id || c.name || '');
      var sel = cid === String(selectedCityId) ? ' selected' : '';
      var hi = c.nameHi || c.hi || c.name || cid;
      var en = c.nameEn || c.name || '';
      var label = en && hi.indexOf(en) === -1 ? (hi + ' — ' + en) : hi;
      return '<option value="' + esc(cid) + '"' + sel + '>' + esc(label) + '</option>';
    }).join('');
  }

  function renderClientOptions(clients, selectedClientId) {
    var opts = ['<option value="">— सामान्य पंचांग (कोई जातक नहीं) —</option>'];
    for (var i = 0; i < clients.length; i++) {
      var cl = clients[i];
      if (!cl) continue;
      var id = String(cl.id !== undefined && cl.id !== null ? cl.id : (cl.client_id !== undefined ? cl.client_id : i));
      var sel = id === String(selectedClientId) ? ' selected' : '';
      var name = cl.display_name || cl.name || cl.chart_name || cl.fullName || ('जातक #' + id);
      var mo = (cl.chart_json && cl.chart_json.planets && cl.chart_json.planets.Mo) || (cl.planets && cl.planets.Mo) || (cl.chart && cl.chart.planets && cl.chart.planets.Mo) || null;
      var rashi = cl.moonSignHi || cl.rashiHi || cl.rashi || (mo && (mo.signHi || mo.rashiHi)) || '';
      var nak = cl.nakshatraHi || cl.nakshatra || (mo && (mo.nakshatraHi || mo.nakshatra)) || '';
      var extra = [rashi, nak].filter(Boolean).join(' · ');
      opts.push('<option value="' + esc(id) + '"' + sel + '>' + esc(name + (extra ? ' (' + extra + ')' : '')) + '</option>');
    }
    return opts.join('');
  }

  function renderCitySuggestionButtons(matches) {
    if (!matches || !matches.length) {
      return '<div class="tsj-pm-city-opt" style="cursor:default;color:var(--ink-muted,#6E5D53)">कोई शहर नहीं मिला — हिंदी या English में टाइप करें</div>';
    }
    return matches.map(function (c, idx) {
      var hi = c.hi || c.nameHi || c.name;
      var en = c.name || c.nameEn || '';
      return (
        '<button type="button" class="tsj-pm-city-opt" data-pm-pick-city="' + idx + '">' +
          '<strong>' + esc(hi) + '</strong>' +
          '<small>' + esc(en) + ' · ' + Number(c.lat).toFixed(2) + '°N, ' + Number(c.lon).toFixed(2) + '°E</small>' +
        '</button>'
      );
    }).join('');
  }

  function renderTopControlStrip(st) {
    var curCity = st.city || DEFAULT_CITIES[0];
    var curCityHi = curCity.hi || curCity.nameHi || curCity.name || 'गुना, मध्य प्रदेश';
    var curCityCoords = Number.isFinite(Number(curCity.lat)) && Number.isFinite(Number(curCity.lon))
      ? (Number(curCity.lat).toFixed(2) + '°N, ' + Number(curCity.lon).toFixed(2) + '°E')
      : '';
    var chipsHtml = QUICK_CITIES.map(function (qc) {
      var isCur = String(curCityHi).indexOf(qc.label) !== -1 || String(curCity.name || '').toLowerCase().indexOf(qc.query.split(',')[0].toLowerCase()) !== -1;
      return '<button type="button" class="tsj-pm-chip' + (isCur ? ' is-active' : '') + '" data-pm-quick-city="' + esc(qc.query) + '">' + esc(qc.label) + '</button>';
    }).join('');

    return (
      '<div class="tsj-pm-topstrip" data-pm-section="top-controls">' +
        '<div class="tsj-pm-date-nav">' +
          '<button type="button" class="tsj-pm-btn" data-pm-action="prev-day">◀ पिछला दिन</button>' +
          '<input type="date" class="tsj-pm-input" data-pm-control="date" value="' + esc(st.date) + '" aria-label="तिथि चुनें">' +
          '<button type="button" class="tsj-pm-btn tsj-pm-btn-accent" data-pm-action="today">आज (Today)</button>' +
          '<button type="button" class="tsj-pm-btn" data-pm-action="next-day">अगला दिन ▶</button>' +
          '<button type="button" class="tsj-pm-btn tsj-pm-btn-primary" data-pm-action="open-status-card">🌅 9:16 स्टेटस कार्ड</button>' +
        '</div>' +
        '<div class="tsj-pm-selects">' +
          '<div class="tsj-pm-city-picker">' +
            '<div class="tsj-pm-city-current">' +
              '<span>📍 ' + esc(curCityHi) + '</span>' +
              '<span class="tsj-pm-city-coords">' + esc(curCityCoords) + '</span>' +
            '</div>' +
            '<div class="tsj-pm-city-input-wrap">' +
              '<input type="text" class="tsj-pm-input" data-pm-control="city-search" value="' + esc(st.citySearchQuery || '') + '" placeholder="500+ भारत के शहर खोजें (जैसे: उज्जैन, Katni, Jaipur)..." autocomplete="off" aria-label="शहर खोजें">' +
              '<button type="button" class="tsj-pm-city-clear" data-pm-action="clear-city-search" title="साफ़ करें">✕</button>' +
              '<div class="tsj-pm-city-dropdown" data-pm-city-suggestions hidden></div>' +
            '</div>' +
            '<div class="tsj-pm-city-chips">' + chipsHtml + '</div>' +
          '</div>' +
          '<div class="tsj-pm-ctrl-wrap">' +
            '<span class="tsj-pm-ctrl-lbl">जातक (वैकल्पिक — चंद्र/तारा बल)</span>' +
            '<select class="tsj-pm-select" data-pm-control="client" aria-label="जातक चुनें">' +
              renderClientOptions(st.clients, st.clientId) +
            '</select>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderTabBar(st) {
    return (
      '<nav class="tsj-pm-tabs" role="tablist" aria-label="पंचांग एवं मुहूर्त अनुभाग">' +
        TABS.map(function (tab) {
          var active = st.activeTab === tab.id;
          return (
            '<button type="button" role="tab" class="tsj-pm-tab' + (active ? ' is-active' : '') + '"' +
              ' aria-selected="' + (active ? 'true' : 'false') + '"' +
              ' data-pm-tab="' + esc(tab.id) + '">' +
              '<span class="tsj-pm-tab-hi">' + esc(tab.icon) + ' ' + esc(tab.hi) + '</span>' +
              '<span class="tsj-pm-tab-en">' + esc(tab.en) + '</span>' +
            '</button>'
          );
        }).join('') +
      '</nav>'
    );
  }

  /* ------------------------------------------------------------------------
   * 6. Tab 1: दैनिक पंचांग (Drik Panchang Layout)
   * ------------------------------------------------------------------------ */
  function renderPersonalBalaInsideCard(p, selectedClient) {
    var pb = p && p.personalBala ? p.personalBala : null;
    var cb = pb && pb.chandraBala ? pb.chandraBala : (p && (p.chandraBala || p.chandrabala));
    var tb = pb && pb.taraBala ? pb.taraBala : (p && (p.taraBala || p.tarabala));

    if (!selectedClient && !cb && !tb) {
      return (
        '<div class="tsj-pm-bala-box">' +
          '<div class="tsj-pm-bala-title">व्यक्तिगत चंद्र बल एवं तारा बल</div>' +
          '<div style="font-size:12px;color:var(--ink-muted,#6E5D53)">ऊपर से किसी जातक का चयन करने पर दैनिक <strong>चंद्र बल</strong> व <strong>तारा बल</strong> स्वतः यहाँ प्रदर्शित होगा।</div>' +
        '</div>'
      );
    }

    var clientName = selectedClient
      ? (selectedClient.display_name || selectedClient.name || selectedClient.chart_name || 'चयनित जातक')
      : 'चयनित जातक';

    var cbStatus = cb ? pickText(cb, ['status', 'statusHi', 'labelHi', 'result'], cb.isShubh ? 'शुभ' : 'अशुभ') : 'गणना उपलब्ध नहीं';
    var cbNote = cb ? pickText(cb, ['noteHi', 'note'], '') : '';
    var cbTone = cb && typeof cb.isShubh === 'boolean' ? (cb.isShubh ? 'shubh' : 'ashubh') : classifyChoghadiyaTone(cbStatus, '');

    var tbName = tb ? pickText(tb, ['nameHi', 'taraHi', 'status', 'name'], tb.isShubh ? 'शुभ तारा' : 'अशुभ तारा') : 'गणना उपलब्ध नहीं';
    var tbNote = tb ? pickText(tb, ['noteHi', 'note'], '') : '';
    var tbTone = tb && typeof tb.isShubh === 'boolean' ? (tb.isShubh ? 'shubh' : 'ashubh') : classifyChoghadiyaTone(tbName, '');

    return (
      '<div class="tsj-pm-bala-box" data-pm-section="personal-bala">' +
        '<div class="tsj-pm-bala-title">व्यक्तिगत चंद्र बल एवं तारा बल — ' + esc(clientName) + '</div>' +
        '<div class="tsj-pm-bala-row">' +
          '<strong>चंद्र बल:</strong> <span class="' + badgeClassForTone(cbTone) + '">' + esc(cbStatus) + '</span>' +
          (cbNote ? '<span style="color:var(--ink-muted,#6E5D53)">' + esc(cbNote) + '</span>' : '') +
        '</div>' +
        '<div class="tsj-pm-bala-row">' +
          '<strong>तारा बल:</strong> <span class="' + badgeClassForTone(tbTone) + '">' + esc(tbName) + '</span>' +
          (tbNote ? '<span style="color:var(--ink-muted,#6E5D53)">' + esc(tbNote) + '</span>' : '') +
        '</div>' +
      '</div>'
    );
  }

  function fmtTimeStr(val, use24) {
    if (!val || val === '—') return '—';
    var s = String(val).trim();
    if (!use24) return s;
    return s.replace(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi, function (_, hh, mm, ap) {
      var h = parseInt(hh, 10);
      if (ap.toUpperCase() === 'PM' && h < 12) h += 12;
      if (ap.toUpperCase() === 'AM' && h === 12) h = 0;
      return String(h).padStart(2, '0') + ':' + mm;
    });
  }

  function computeDrikExtraDetails(p, st) {
    var samvat = (p && p.samvat) || {};
    var vikram = Number(samvat.vikramSamvat) || 2083;
    var shaka = Number(samvat.shakaSamvat) || (vikram - 135);
    var gujarati = vikram - 1;
    var varaNum = (p && p.vara && p.vara.num != null) ? Number(p.vara.num) : 0; // 0=Sun..6=Sat
    var tithiNum = (p && p.tithi && p.tithi.num) ? Number(p.tithi.num) : 1; // 1..30
    var pakshaNum = (p && p.tithi && p.tithi.pakshaNum) ? Number(p.tithi.pakshaNum) : (((tithiNum - 1) % 15) + 1);
    var moonSignNum = (p && p.moonSign && (p.moonSign.num || p.moonSign.signNum)) ? Number(p.moonSign.num || p.moonSign.signNum) : 1;
    var nakNum = (p && p.nakshatra && p.nakshatra.num) ? Number(p.nakshatra.num) : 1;

    // Dinman & Ratriman from dayDurationMin
    var dayMin = Number(p && p.dayDurationMin) || 660;
    var nightMin = Math.max(0, 1440 - dayMin);
    var fmtDur = function (m) {
      var h = Math.floor(m / 60);
      var rem = Math.round(m % 60);
      return h + ' घण्टे ' + rem + ' मिनट';
    };

    // Samvat 2083 Cabinet (and general deterministic table)
    var lords = ['सूर्य', 'चन्द्र', 'मंगल', 'बुध', 'बृहस्पति', 'शुक्र', 'शनि'];
    var raja = vikram === 2083 ? 'बृहस्पति' : lords[(vikram + 2) % 7];
    var mantri = vikram === 2083 ? 'मंगल' : lords[(vikram + 4) % 7];
    var sasyesh = vikram === 2083 ? 'चन्द्र' : lords[(vikram + 1) % 7];
    var dhanyesh = vikram === 2083 ? 'बृहस्पति' : lords[(vikram + 3) % 7];
    var meghesh = vikram === 2083 ? 'बुध' : lords[(vikram + 5) % 7];
    var rasesh = vikram === 2083 ? 'चन्द्र' : lords[(vikram + 6) % 7];
    var nirasesh = vikram === 2083 ? 'शनि' : lords[(vikram) % 7];
    var phalesh = vikram === 2083 ? 'चन्द्र' : lords[(vikram + 1) % 7];

    // Nivas & Shool classical Panchang rules
    // Agnivas: (tithiNum + varaNum + 1) % 4 -> 0/3: पृथ्वी (शुभ), 1: आकाश, 2: पाताल
    var agniMod = (tithiNum + (varaNum + 1) + 1) % 4;
    var agnivas = (agniMod === 0 || agniMod === 3) ? 'पृथ्वी (शुभ)' : (agniMod === 1 ? 'आकाश' : 'पाताल');

    // Shivavas: (tithiNum * 2 + 1) % 7 -> classical Vas mapping
    var shivaMap = ['कैलाश पर (शुभ)', 'गौरी के साथ (शुभ)', 'सभा में', 'क्रीड़ा में', 'शमशान में', 'वृषभ पर (शुभ)', 'भोजन में'];
    var shivavas = shivaMap[(tithiNum + varaNum) % 7];

    // Chandra Vas by Moon sign (1,5,9=पूर्व; 2,6,10=दक्षिण; 3,7,11=पश्चिम; 4,8,12=उत्तर)
    var chandraDirs = ['पूर्व', 'दक्षिण', 'पश्चिम', 'उत्तर'];
    var chandraVas = chandraDirs[(moonSignNum - 1) % 4];

    // Rahu Kaal Vas by Weekday (0=उत्तर,1=उत्तर-पश्चिम,2=पश्चिम,3=उत्तर-पूर्व,4=दक्षिण,5=दक्षिण-पूर्व,6=पूर्व)
    var rahuDirs = ['उत्तर', 'उत्तर-पश्चिम', 'पश्चिम', 'उत्तर-पूर्व', 'दक्षिण', 'दक्षिण-पूर्व', 'पूर्व'];
    var rahuVas = rahuDirs[varaNum % 7];

    // Homahuti by Nakshatra group
    var homaPlanets = ['सूर्य', 'मंगल', 'राहु', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
    var homahuti = homaPlanets[nakNum % 7];

    var kumbhChakra = (pakshaNum % 2 === 1) ? 'तल (शुभ)' : 'पश्चिम';

    return {
      vikram: vikram,
      shaka: shaka,
      gujarati: gujarati,
      samvatsara: vikram === 2083 ? 'सिद्धार्थी' : 'परिधावी',
      dinman: fmtDur(dayMin),
      ratriman: fmtDur(nightMin),
      cabinet: [
        ['राजा', raja], ['मन्त्री', mantri], ['सस्येश', sasyesh], ['धान्येश', dhanyesh],
        ['मेघेश', meghesh], ['रसेश', rasesh], ['नीरसेश', nirasesh], ['फलेश', phalesh]
      ],
      nivas: {
        homahuti: homahuti,
        rahuVas: rahuVas,
        agnivas: agnivas,
        chandraVas: chandraVas,
        shivavas: shivavas,
        kumbhChakra: kumbhChakra
      }
    };
  }

  function renderPanchangTab(st) {
    if (st.errorPanchang) {
      return '<div class="tsj-pm-alert">पंचांग लोड त्रुटि: ' + esc(st.errorPanchang) + '</div>';
    }
    if (st.loadingPanchang && !st.panchang) {
      return '<div class="tsj-pm-empty">दैनिक पंचांग की गणना की जा रही है…</div>';
    }
    var p = st.panchang;
    if (!p) {
      return '<div class="tsj-pm-empty">दैनिक पंचांग देखने के लिए ऊपर से तिथि व शहर चुनें।</div>';
    }

    var meta = computeDrikCalendarMeta(p, st.date);
    var use24 = st.timeFormat === '24h';
    var drikEx = computeDrikExtraDetails(p, st);
    var selectedClient = findClient(st.clients, st.clientId);
    var cityLabel = (st.city && (st.city.nameHi || st.city.hi || st.city.name)) || (p.location && p.location.cityName) || 'गुना (म.प्र.)';

    var varaHi = pickText(p.vara, ['nameHi', 'name'], WEEKDAYS_FULL_HI[new Date(parseIsoParts(st.date).y, parseIsoParts(st.date).m - 1, parseIsoParts(st.date).d).getDay()]);
    var pakshaHi = pickText(p.paksha, ['nameHi', 'name'], 'शुक्ल पक्ष');

    // Panchang 5 limbs
    var tithiMain = pickText(p.tithi, ['fullNameHi', 'nameHi', 'name'], '—');
    var tithiEnd = pickText(p.tithi, ['endsAt'], '');
    var tithiNext = pickText(p.tithi, ['nextTithiHi'], '');
    var tithiSub = [tithiEnd ? ('समाप्ति: ' + tithiEnd + ' तक') : '', tithiNext ? ('आगामी: ' + tithiNext) : ''].filter(Boolean).join(' · ');

    var nakMain = pickText(p.nakshatra, ['nameHi', 'name'], '—');
    var nakPada = p.nakshatra && p.nakshatra.pada ? ('चरण ' + p.nakshatra.pada) : '';
    var nakEnd = pickText(p.nakshatra, ['endsAt'], '');
    var nakNext = pickText(p.nakshatra, ['nextNakshatraHi'], '');
    var nakSub = [nakPada, nakEnd ? ('समाप्ति: ' + nakEnd + ' तक') : '', nakNext ? ('आगामी: ' + nakNext) : ''].filter(Boolean).join(' · ');

    var yogaMain = pickText(p.yoga, ['nameHi', 'name'], '—');
    var yogaQual = pickText(p.yoga, ['quality'], '');
    var yogaEnd = pickText(p.yoga, ['endsAt'], '');
    var yogaSub = [yogaQual, yogaEnd ? ('समाप्ति: ' + yogaEnd + ' तक') : ''].filter(Boolean).join(' · ');

    var karanaMain = pickText(p.karana, ['nameHi', 'name'], '—');
    var karanaEnd = pickText(p.karana, ['endsAt'], '');
    var karanaSub = [karanaEnd ? ('समाप्ति: ' + karanaEnd + ' तक') : '', meta.secondKaranaHi !== '—' ? ('द्वितीय करण: ' + meta.secondKaranaHi) : ''].filter(Boolean).join(' · ');

    var sunSignHi = pickText(p.sunSign, ['nameHi', 'name'], '—');
    var moonSignHi = pickText(p.moonSign, ['nameHi', 'name'], '—');
    var sunrise = pickText(p, ['sunrise'], '—');
    var sunset = pickText(p, ['sunset'], '—');

    // Auspicious timings
    var aus = p.auspicious || {};
    var brahmaWin = formatRange(aus.brahmaMuhurta);
    var abhijitWin = formatRange(aus.abhijitMuhurta);
    var abhijitNote = aus.abhijitMuhurta && aus.abhijitMuhurta.available === false ? ' (बुधवार — सामान्यतः त्याज्य)' : '';
    var amritWin = formatRange(aus.amritKaal);
    var specialYogas = Array.isArray(aus.specialYogas) ? aus.specialYogas : [];
    var specialYogaHtml = specialYogas.length
      ? specialYogas.map(function (sy) {
          var sName = pickText(sy, ['nameHi', 'name'], '');
          var sDesc = pickText(sy, ['descriptionHi', 'desc'], '');
          return '<span class="tsj-pm-badge tsj-pm-badge-uttam">' + esc(sName) + '</span>' +
            (sDesc ? '<span class="tsj-pm-val-sub">' + esc(sDesc) + '</span>' : '');
        }).join('<div style="height:4px"></div>')
      : '<span style="color:var(--ink-muted,#6E5D53)">आज कोई विशेष सिद्धि/पुष्य योग नहीं</span>';

    // Inauspicious timings
    var inaus = p.inauspicious || {};
    var rahuWin = formatRange(inaus.rahukaal);
    var yamaWin = formatRange(inaus.yamaganda);
    var gulikaWin = formatRange(inaus.gulika);

    var bhadraObj = inaus.bhadra || {};
    var bhadraText = bhadraObj.active
      ? (formatRange(bhadraObj) + (bhadraObj.vaasHi && bhadraObj.vaasHi !== 'नहीं' ? (' · वास: ' + bhadraObj.vaasHi) : ''))
      : 'नहीं';
    var bhadraSub = pickText(bhadraObj, ['noteHi'], '');

    var panchakObj = inaus.panchak || {};
    var panchakText = panchakObj.active ? pickText(panchakObj, ['typeHi', 'noteHi'], 'सक्रिय') : 'नहीं';
    var panchakSub = panchakObj.active ? pickText(panchakObj, ['noteHi'], '') : '';

    var dishaObj = inaus.dishaShool || {};
    var dishaDir = pickText(dishaObj, ['directionHi'], '—');
    var dishaParihar = pickText(dishaObj, ['pariharHi'], '');

    return (
      /* Drik Hero Strip */
      '<section class="tsj-pm-hero" data-pm-section="drik-hero">' +
        '<div class="tsj-pm-hero-top">' +
          '<div>' +
            '<h2 class="tsj-pm-hero-date">' + esc(formatDisplayDate(st.date)) + ' · ' + esc(varaHi) + '</h2>' +
            '<p class="tsj-pm-hero-samvat">' +
              'विक्रम संवत् <strong>' + esc(meta.vikramSamvat) + '</strong> · ' +
              'शक संवत् <strong>' + esc(meta.shakaSamvat) + '</strong> · ' +
              'पूर्णिमांत: <strong>' + esc(meta.purnimantaMasaHi) + '</strong> / अमांत: <strong>' + esc(meta.amantaMasaHi) + '</strong> · ' +
              '<strong>' + esc(pakshaHi) + '</strong> · ' +
              'ऋतु: <strong>' + esc(meta.rituHi) + '</strong> · ' +
              'अयन: <strong>' + esc(meta.ayanaHi) + '</strong>' +
            '</p>' +
          '</div>' +
          '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' +
            '<button type="button" class="tsj-pm-btn ' + (st.timeFormat !== '24h' ? 'is-active' : '') + '" data-pm-action="toggle-time-fmt" data-fmt="12h" style="padding:4px 9px;font-size:11px">१२ घण्टा</button>' +
            '<button type="button" class="tsj-pm-btn ' + (st.timeFormat === '24h' ? 'is-active' : '') + '" data-pm-action="toggle-time-fmt" data-fmt="24h" style="padding:4px 9px;font-size:11px">२४ घण्टा</button>' +
            '<span class="tsj-pm-badge tsj-pm-badge-char">📍 ' + esc(cityLabel) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="tsj-pm-sunmoon-strip">' +
          '<div class="tsj-pm-sm-box"><span class="tsj-pm-sm-lbl">☀ सूर्योदय (Sunrise)</span><span class="tsj-pm-sm-val">' + esc(fmtTimeStr(sunrise, use24)) + '</span></div>' +
          '<div class="tsj-pm-sm-box"><span class="tsj-pm-sm-lbl">🌇 सूर्यास्त (Sunset)</span><span class="tsj-pm-sm-val">' + esc(fmtTimeStr(sunset, use24)) + '</span></div>' +
          '<div class="tsj-pm-sm-box"><span class="tsj-pm-sm-lbl">🌙 चंद्रोदय (Moonrise)</span><span class="tsj-pm-sm-val">' + esc(fmtTimeStr(meta.moonrise, use24)) + '</span></div>' +
          '<div class="tsj-pm-sm-box"><span class="tsj-pm-sm-lbl">🌘 चंद्रास्त (Moonset)</span><span class="tsj-pm-sm-val">' + esc(fmtTimeStr(meta.moonset, use24)) + '</span></div>' +
        '</div>' +
      '</section>' +

      /* Row 1: 2-Column Drik Tables (पञ्चाङ्ग | सूर्य एवं चंद्र गणना) */
      '<div class="tsj-pm-grid-2">' +
        '<section class="tsj-pm-card" data-pm-section="panchang-table">' +
          '<div class="tsj-pm-card-hdr"><h3>🕉 पञ्चाङ्ग (Panchang)</h3></div>' +
          '<table class="tsj-pm-drik-table">' +
            '<tbody>' +
              '<tr><th>तिथि</th><td><span class="tsj-pm-val-main">' + esc(tithiMain) + '</span>' + (tithiSub ? '<span class="tsj-pm-val-sub">' + esc(tithiSub) + '</span>' : '') + '</td></tr>' +
              '<tr><th>नक्षत्र</th><td><span class="tsj-pm-val-main">' + esc(nakMain) + '</span>' + (nakSub ? '<span class="tsj-pm-val-sub">' + esc(nakSub) + '</span>' : '') + '</td></tr>' +
              '<tr><th>योग</th><td><span class="tsj-pm-val-main">' + esc(yogaMain) + '</span>' + (yogaSub ? '<span class="tsj-pm-val-sub">' + esc(yogaSub) + '</span>' : '') + '</td></tr>' +
              '<tr><th>करण (प्रथम / द्वितीय)</th><td><span class="tsj-pm-val-main">' + esc(karanaMain) + '</span>' + (karanaSub ? '<span class="tsj-pm-val-sub">' + esc(karanaSub) + '</span>' : '') + '</td></tr>' +
              '<tr><th>पक्ष</th><td><span class="tsj-pm-val-main">' + esc(pakshaHi) + '</span></td></tr>' +
              '<tr><th>वार</th><td><span class="tsj-pm-val-main">' + esc(varaHi) + '</span></td></tr>' +
              '<tr><th>आनन्दादि योग</th><td><span class="tsj-pm-val-main">' + esc(meta.anandadiYogaHi) + '</span></td></tr>' +
            '</tbody>' +
          '</table>' +
        '</section>' +

        '<section class="tsj-pm-card" data-pm-section="sun-moon-table">' +
          '<div class="tsj-pm-card-hdr"><h3>☀ सूर्य एवं चंद्र गणना (Sun &amp; Moon)</h3></div>' +
          '<table class="tsj-pm-drik-table">' +
            '<tbody>' +
              '<tr><th>सूर्य राशि</th><td><span class="tsj-pm-val-main">' + esc(sunSignHi) + '</span></td></tr>' +
              '<tr><th>सूर्य नक्षत्र</th><td><span class="tsj-pm-val-main">' + esc(meta.sunNakshatraHi) + '</span></td></tr>' +
              '<tr><th>चंद्र राशि</th><td><span class="tsj-pm-val-main">' + esc(moonSignHi) + '</span></td></tr>' +
              '<tr><th>सूर्योदय – सूर्यास्त</th><td><span class="tsj-pm-val-main">' + esc(fmtTimeStr(sunrise, use24)) + ' – ' + esc(fmtTimeStr(sunset, use24)) + '</span></td></tr>' +
              '<tr><th>चंद्रोदय – चंद्रास्त</th><td><span class="tsj-pm-val-main">' + esc(fmtTimeStr(meta.moonrise, use24)) + ' – ' + esc(fmtTimeStr(meta.moonset, use24)) + '</span></td></tr>' +
            '</tbody>' +
          '</table>' +
          renderPersonalBalaInsideCard(p, selectedClient) +
        '</section>' +
      '</div>' +

      /* Row 2: शुभ समय कार्ड (Green Header) | अशुभ समय कार्ड (Red Header) */
      '<div class="tsj-pm-grid-2">' +
        '<section class="tsj-pm-card" data-pm-section="shubh-samay">' +
          '<div class="tsj-pm-card-hdr tsj-pm-card-hdr-green"><h3>🟢 शुभ समय (Auspicious Timings)</h3></div>' +
          '<table class="tsj-pm-drik-table">' +
            '<tbody>' +
              '<tr><th>ब्रह्म मुहूर्त</th><td><span class="tsj-pm-val-main">' + esc(fmtTimeStr(brahmaWin, use24)) + '</span></td></tr>' +
              '<tr><th>अभिजित मुहूर्त</th><td><span class="tsj-pm-val-main">' + esc(fmtTimeStr(abhijitWin, use24)) + '</span>' + (abhijitNote ? '<span class="tsj-pm-val-sub">' + esc(abhijitNote) + '</span>' : '') + '</td></tr>' +
              '<tr><th>विजय मुहूर्त</th><td><span class="tsj-pm-val-main">' + esc(meta.vijayaMuhurta) + '</span></td></tr>' +
              '<tr><th>गोधूलि मुहूर्त</th><td><span class="tsj-pm-val-main">' + esc(meta.godhuliMuhurta) + '</span></td></tr>' +
              '<tr><th>अमृत काल</th><td><span class="tsj-pm-val-main">' + esc(fmtTimeStr(amritWin, use24)) + '</span></td></tr>' +
              '<tr><th>निशिता मुहूर्त</th><td><span class="tsj-pm-val-main">' + esc(meta.nishitaMuhurta) + '</span></td></tr>' +
              '<tr><th>विशेष योग</th><td>' + specialYogaHtml + '</td></tr>' +
            '</tbody>' +
          '</table>' +
        '</section>' +

        '<section class="tsj-pm-card" data-pm-section="ashubh-samay">' +
          '<div class="tsj-pm-card-hdr tsj-pm-card-hdr-red"><h3>🔴 अशुभ समय (Inauspicious Timings)</h3></div>' +
          '<table class="tsj-pm-drik-table">' +
            '<tbody>' +
              '<tr><th>राहुकाल</th><td><span class="tsj-pm-badge tsj-pm-badge-ashubh">' + esc(fmtTimeStr(rahuWin, use24)) + '</span></td></tr>' +
              '<tr><th>यमगण्ड</th><td><span class="tsj-pm-val-main">' + esc(fmtTimeStr(yamaWin, use24)) + '</span></td></tr>' +
              '<tr><th>गुलिक काल</th><td><span class="tsj-pm-val-main">' + esc(fmtTimeStr(gulikaWin, use24)) + '</span></td></tr>' +
              '<tr><th>दुर्मूहूर्त</th><td><span class="tsj-pm-val-main">' + esc(meta.durmuhurta) + '</span></td></tr>' +
              '<tr><th>भद्रा</th><td><span class="' + (bhadraObj.active ? 'tsj-pm-badge tsj-pm-badge-ashubh' : 'tsj-pm-val-main') + '">' + esc(bhadraText) + '</span>' + (bhadraSub ? '<span class="tsj-pm-val-sub">' + esc(bhadraSub) + '</span>' : '') + '</td></tr>' +
              '<tr><th>पंचक</th><td><span class="' + (panchakObj.active ? 'tsj-pm-badge tsj-pm-badge-warn' : 'tsj-pm-val-main') + '">' + esc(panchakText) + '</span>' + (panchakSub ? '<span class="tsj-pm-val-sub">' + esc(panchakSub) + '</span>' : '') + '</td></tr>' +
              '<tr><th>दिशाशूल व परिहार</th><td><span class="tsj-pm-val-main">' + esc(dishaDir) + ' दिशा</span>' + (dishaParihar ? '<span class="tsj-pm-val-sub">परिहार: ' + esc(dishaParihar) + '</span>' : '') + '</td></tr>' +
            '</tbody>' +
          '</table>' +
        '</section>' +
      '</div>' +

      /* Row 3: Drik सम्वत् व मंत्री मण्डल | ऋतु, अयन व दिनमान | निवास और शूल */
      '<div class="tsj-pm-grid-2" style="margin-top:12px">' +
        '<section class="tsj-pm-card" data-pm-section="drik-samvat-cabinet">' +
          '<div class="tsj-pm-card-hdr"><h3>📜 सम्वत्, चन्द्र मास एवं मंत्री मण्डल (' + esc(drikEx.vikram) + ')</h3></div>' +
          '<table class="tsj-pm-drik-table"><tbody>' +
            '<tr><th>चन्द्र मास</th><td><span class="tsj-pm-val-main">' + esc(meta.purnimantaMasaHi) + ' (पूर्णिमांत) / ' + esc(meta.amantaMasaHi) + ' (अमांत)</span></td></tr>' +
            '<tr><th>विक्रम / शक सम्वत्</th><td><span class="tsj-pm-val-main">' + esc(drikEx.vikram) + ' (' + esc(drikEx.samvatsara) + ') · शक ' + esc(drikEx.shaka) + ' · गुजराती ' + esc(drikEx.gujarati) + '</span></td></tr>' +
            '<tr><th>ऋतु / अयन</th><td><span class="tsj-pm-val-main">' + esc(meta.rituHi) + ' ऋतु · ' + esc(meta.ayanaHi) + '</span></td></tr>' +
            '<tr><th>दिनमान / रात्रिमान</th><td><span class="tsj-pm-val-main">दिनमान: ' + esc(drikEx.dinman) + ' · रात्रिमान: ' + esc(drikEx.ratriman) + '</span></td></tr>' +
            '<tr><th>मंत्री मण्डल</th><td><span class="tsj-pm-val-sub">' + drikEx.cabinet.map(function (c) { return '<strong>' + esc(c[0]) + ':</strong> ' + esc(c[1]); }).join(' · ') + '</span></td></tr>' +
          '</tbody></table>' +
        '</section>' +

        '<section class="tsj-pm-card" data-pm-section="drik-nivas-shool">' +
          '<div class="tsj-pm-card-hdr"><h3>🧭 निवास और शूल (Nivas &amp; Shool)</h3></div>' +
          '<table class="tsj-pm-drik-table"><tbody>' +
            '<tr><th>होमाहुति</th><td><span class="tsj-pm-val-main">' + esc(drikEx.nivas.homahuti) + '</span></td></tr>' +
            '<tr><th>दिशा शूल</th><td><span class="tsj-pm-val-main">' + esc(dishaDir) + ' दिशा</span>' + (dishaParihar ? '<span class="tsj-pm-val-sub">परिहार: ' + esc(dishaParihar) + '</span>' : '') + '</td></tr>' +
            '<tr><th>राहु काल वास</th><td><span class="tsj-pm-val-main">' + esc(drikEx.nivas.rahuVas) + '</span></td></tr>' +
            '<tr><th>अग्निवास</th><td><span class="tsj-pm-val-main">' + esc(drikEx.nivas.agnivas) + '</span></td></tr>' +
            '<tr><th>चन्द्र वास</th><td><span class="tsj-pm-val-main">' + esc(drikEx.nivas.chandraVas) + '</span></td></tr>' +
            '<tr><th>शिववास</th><td><span class="tsj-pm-val-main">' + esc(drikEx.nivas.shivavas) + '</span></td></tr>' +
            '<tr><th>कुम्भ चक्र</th><td><span class="tsj-pm-val-main">' + esc(drikEx.nivas.kumbhChakra) + '</span></td></tr>' +
          '</tbody></table>' +
        '</section>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 7. Tab 2: मासिक पंचांग (Iconic Drik 7-Column Monthly Calendar Grid)
   * ------------------------------------------------------------------------ */
  function renderMonthlyTab(st) {
    var year = st.calendarYear;
    var month = st.calendarMonth;
    var monthTitle = MONTHS_HI[month - 1] + ' ' + year;

    var headerHtml =
      '<div class="tsj-pm-cal-bar">' +
        '<button type="button" class="tsj-pm-btn" data-pm-action="prev-month">◀ पिछला महीना</button>' +
        '<h2 class="tsj-pm-cal-title">🗓 ' + esc(monthTitle) + ' — मासिक पंचांग कैलेंडर</h2>' +
        '<button type="button" class="tsj-pm-btn" data-pm-action="next-month">अगला महीना ▶</button>' +
      '</div>';

    if (st.errorMonthly) {
      return headerHtml + '<div class="tsj-pm-alert">मासिक पंचांग त्रुटि: ' + esc(st.errorMonthly) + '</div>';
    }
    if (st.loadingMonthly && !st.monthly) {
      return headerHtml + '<div class="tsj-pm-empty">पूरे माह का पंचांग कैलेंडर तैयार किया जा रहा है…</div>';
    }

    var rawDays = Array.isArray(st.monthly)
      ? st.monthly
      : (st.monthly && Array.isArray(st.monthly.days) ? st.monthly.days : []);

    var dayMap = {};
    for (var i = 0; i < rawDays.length; i++) {
      var item = rawDays[i];
      if (!item) continue;
      var k = item.dateStr || item.date || '';
      if (k) dayMap[k] = item;
    }

    var firstDow = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
    var daysInMonth = new Date(year, month, 0).getDate();
    var todayIso = getTodayIso();

    var cellsHtml = WEEKDAYS_SHORT_HI.map(function (w) {
      return '<div class="tsj-pm-cal-dow">' + esc(w) + '</div>';
    }).join('');

    for (var b = 0; b < firstDow; b++) {
      cellsHtml += '<div class="tsj-pm-cal-empty" aria-hidden="true"></div>';
    }

    for (var d = 1; d <= daysInMonth; d++) {
      var iso = year + '-' + pad2(month) + '-' + pad2(d);
      var dp = dayMap[iso] || null;
      var tithiShort = dp ? formatShortTithi(dp) : '—';
      var nakShort = dp && dp.nakshatra ? pickText(dp.nakshatra, ['nameHi', 'name'], '—') : '—';
      var vrat = dp ? detectVratBadge(dp) : null;

      var cls = 'tsj-pm-cal-cell';
      if (iso === st.date) cls += ' is-selected';
      if (iso === todayIso) cls += ' is-today';

      var vratHtml = '';
      if (vrat) {
        var vCls = 'tsj-pm-cal-vrat';
        if (vrat.tone === 'purnima') vCls += ' tsj-pm-cal-vrat-purnima';
        else if (vrat.tone === 'amavasya') vCls += ' tsj-pm-cal-vrat-amavasya';
        vratHtml = '<span class="' + vCls + '">' + esc(vrat.label) + '</span>';
      }

      cellsHtml +=
        '<button type="button" class="' + cls + '" data-pm-pick-date="' + esc(iso) + '" title="' + esc(formatDisplayDate(iso)) + ' का पंचांग देखें">' +
          '<div class="tsj-pm-cal-daytop">' +
            '<span class="tsj-pm-cal-daynum">' + esc(d) + '</span>' +
            (iso === todayIso ? '<span class="tsj-pm-badge tsj-pm-badge-live" style="font-size:9.5px;padding:1px 6px">आज</span>' : '') +
          '</div>' +
          '<div class="tsj-pm-cal-tithi">' + esc(tithiShort) + '</div>' +
          '<div class="tsj-pm-cal-nak">' + esc(nakShort) + '</div>' +
          vratHtml +
        '</button>';
    }

    return (
      headerHtml +
      '<div class="tsj-pm-card">' +
        '<div class="tsj-pm-card-body">' +
          '<div style="font-size:12px;color:var(--ink-muted,#6E5D53)">किसी भी तारीख पर क्लिक करें — उस दिन का पूर्ण दैनिक पंचांग तुरंत खुलेगा।</div>' +
          '<div class="tsj-pm-cal-grid" data-pm-section="monthly-grid">' + cellsHtml + '</div>' +
          (function () {
            var vrats = [];
            for (var d2 = 1; d2 <= daysInMonth; d2++) {
              var iso2 = year + '-' + pad2(month) + '-' + pad2(d2);
              var dp2 = dayMap[iso2];
              var vr2 = dp2 ? (dp2.vratBadgeHi ? { label: dp2.vratBadgeHi } : detectVratBadge(dp2)) : null;
              if (vr2 && vr2.label) vrats.push({ iso: iso2, day: d2, label: vr2.label, tithi: dp2.tithiNameHi ? ((dp2.pakshaShortHi ? dp2.pakshaShortHi + ' ' : '') + dp2.tithiNameHi) : formatShortTithi(dp2) });
            }
            if (!vrats.length) return '';
            return '<div style="margin-top:12px;padding-top:10px;border-top:1px dashed rgba(158,42,43,0.2)">' +
              '<h4 style="margin:0 0 8px;font-size:13px">🪔 ' + esc(monthTitle) + ' के प्रमुख व्रत एवं तिथियाँ</h4>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
              vrats.map(function (v) {
                return '<button type="button" class="tsj-pm-btn" data-pm-pick-date="' + esc(v.iso) + '" style="font-size:11.5px;padding:5px 10px">' +
                  '<strong>' + esc(v.day) + ' ' + esc(MONTHS_HI[month - 1]) + ':</strong> ' + esc(v.label) + ' (' + esc(v.tithi) + ')' +
                  '</button>';
              }).join('') +
              '</div></div>';
          })() +
        '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 8. Tab 3: चौघड़िया एवं होरा (Side-by-side Day/Night Choghadiya + 24 Hora)
   * ------------------------------------------------------------------------ */
  function renderChoghadiyaTableCard(titleHi, rows, isoDate, isNight) {
    var list = Array.isArray(rows) ? rows : [];
    var tbodyHtml = list.length
      ? list.map(function (r, idx) {
          var nameHi = pickText(r, ['nameHi', 'hi', 'name'], '—');
          var rulerHi = pickText(r, ['rulerHi', 'lordHi'], '');
          var quality = pickText(r, ['quality', 'natureHi', 'nature'], '');
          var tone = classifyChoghadiyaTone(nameHi, quality);
          var badgeLabel = quality || (tone === 'uttam' ? 'अति शुभ' : tone === 'shubh' ? 'शुभ' : tone === 'char' ? 'चर (सामान्य)' : 'अशुभ');
          var timeStr = formatRange(r.time || r.window || r);
          var isLive = isSlotLiveNow(isoDate, r, isNight);
          return (
            '<tr' + (isLive ? ' class="is-live-row"' : '') + '>' +
              '<td>' + esc(idx + 1) + '</td>' +
              '<td><strong>' + esc(nameHi) + '</strong>' +
                (rulerHi ? ' <span style="font-size:11px;color:var(--ink-muted,#6E5D53)">(' + esc(rulerHi) + ')</span>' : '') +
                (isLive ? ' <span class="tsj-pm-badge tsj-pm-badge-live">सक्रिय (LIVE)</span>' : '') +
              '</td>' +
              '<td style="white-space:nowrap">' + esc(timeStr) + '</td>' +
              '<td><span class="' + badgeClassForTone(tone) + '">' + esc(badgeLabel) + '</span></td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="4" style="text-align:center;color:var(--ink-muted,#6E5D53)">चौघड़िया डेटा उपलब्ध नहीं है।</td></tr>';

    return (
      '<section class="tsj-pm-card">' +
        '<div class="tsj-pm-card-hdr"><h3>' + esc(titleHi) + '</h3></div>' +
        '<div class="tsj-pm-table-wrap">' +
          '<table class="tsj-pm-table">' +
            '<thead><tr><th>#</th><th>चौघड़िया</th><th>समय</th><th>गुणवत्ता</th></tr></thead>' +
            '<tbody>' + tbodyHtml + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>'
    );
  }

  function renderChoghadiyaTab(st) {
    if (st.errorPanchang) {
      return '<div class="tsj-pm-alert">चौघड़िया लोड त्रुटि: ' + esc(st.errorPanchang) + '</div>';
    }
    if (st.loadingPanchang && !st.panchang) {
      return '<div class="tsj-pm-empty">चौघड़िया एवं 24 होरा की गणना की जा रही है…</div>';
    }
    var p = st.panchang;
    if (!p) {
      return '<div class="tsj-pm-empty">चौघड़िया व होरा देखने के लिए तिथि चुनें।</div>';
    }

    var dayChog = p.choghadiya && Array.isArray(p.choghadiya.day) ? p.choghadiya.day : [];
    var nightChog = p.choghadiya && Array.isArray(p.choghadiya.night) ? p.choghadiya.night : [];

    var rawHora = p.hora || p.horas || null;
    var horaRows = [];
    if (Array.isArray(rawHora)) {
      horaRows = rawHora;
    } else if (rawHora && typeof rawHora === 'object') {
      var dH = Array.isArray(rawHora.day) ? rawHora.day.map(function (x) { return Object.assign({ _isNight: false, periodLabel: 'दिन' }, x); }) : [];
      var nH = Array.isArray(rawHora.night) ? rawHora.night.map(function (x) { return Object.assign({ _isNight: true, periodLabel: 'रात्रि' }, x); }) : [];
      horaRows = dH.concat(nH);
    }

    var horaBody = horaRows.length
      ? horaRows.map(function (h, idx) {
          var isNight = Boolean(h._isNight || h.period === 'night' || idx >= 12);
          var periodLabel = h.periodLabel || (isNight ? 'रात्रि' : 'दिन');
          var planetHi = pickText(h, ['planetHi', 'lordHi', 'nameHi', 'planet'], '—');
          var planetEn = pickText(h, ['planetEn', 'lordEn'], '');
          var quality = pickText(h, ['quality', 'natureHi', 'nature'], 'सामान्य');
          var suitability = pickText(h, ['suitabilityHi', 'suitableHi', 'activityHi', 'activity'], 'सामान्य कार्य');
          var timeStr = formatRange(h.time || h.window || h);
          var tone = classifyChoghadiyaTone(planetHi, quality);
          var isLive = isSlotLiveNow(st.date, h, isNight);
          return (
            '<tr' + (isLive ? ' class="is-live-row"' : '') + '>' +
              '<td>' + esc(idx + 1) + '</td>' +
              '<td>' + esc(periodLabel) + '</td>' +
              '<td><strong>' + esc(planetHi) + '</strong>' +
                (planetEn ? ' <span style="font-size:11px;color:var(--ink-muted,#6E5D53)">(' + esc(planetEn) + ')</span>' : '') +
                (isLive ? ' <span class="tsj-pm-badge tsj-pm-badge-live">सक्रिय (LIVE)</span>' : '') +
              '</td>' +
              '<td style="white-space:nowrap">' + esc(timeStr) + '</td>' +
              '<td><span class="' + badgeClassForTone(tone) + '">' + esc(quality) + '</span></td>' +
              '<td>' + esc(suitability) + '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="6" style="text-align:center;color:var(--ink-muted,#6E5D53)">होरा डेटा उपलब्ध नहीं है।</td></tr>';

    return (
      '<div class="tsj-pm-grid-2" data-pm-section="choghadiya-grid">' +
        renderChoghadiyaTableCard('☀ दिन का चौघड़िया (8 स्लॉट)', dayChog, st.date, false) +
        renderChoghadiyaTableCard('🌙 रात्रि का चौघड़िया (8 स्लॉट)', nightChog, st.date, true) +
      '</div>' +
      '<section class="tsj-pm-card" data-pm-section="hora-table">' +
        '<div class="tsj-pm-card-hdr"><h3>⏳ 24 ग्रह होरा सारणी (24 Planetary Hora)</h3></div>' +
        '<div class="tsj-pm-table-wrap">' +
          '<table class="tsj-pm-table">' +
            '<thead><tr><th>#</th><th>काल</th><th>होरा स्वामी</th><th>समय</th><th>गुणवत्ता</th><th>उपयुक्त कार्य</th></tr></thead>' +
            '<tbody>' + horaBody + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
   * 9. Tab 4: शुभ मुहूर्त (12 Categories + 30/60/90 Day Scanner + Ranked Cards)
   * ------------------------------------------------------------------------ */
  var RASHI_NAMES_HI = ['— जन्म राशि (कोई नहीं) —', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  var NAK_NAMES_HI = ['— जन्म नक्षत्र (कोई नहीं) —', 'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'];

  function renderMuhurtaTab(st) {
    var activeCat = MUHURTA_CATEGORIES[0];
    for (var i = 0; i < MUHURTA_CATEGORIES.length; i++) {
      if (MUHURTA_CATEGORIES[i].id === st.category) {
        activeCat = MUHURTA_CATEGORIES[i];
        break;
      }
    }
    var activeGrp = st.catGroup || 'all';
    var grpPillsHtml = MUHURTA_GROUPS.map(function (g) {
      var isAct = g.id === activeGrp;
      return '<button type="button" class="' + (isAct ? 'is-active' : '') + '" data-pm-cat-group="' + esc(g.id) + '">' + esc(g.hi) + '</button>';
    }).join('');

    var visibleCats = activeGrp === 'all' ? MUHURTA_CATEGORIES : MUHURTA_CATEGORIES.filter(function (c) { return c.group === activeGrp || c.id === st.category; });
    var catGridHtml = visibleCats.map(function (cat) {
      var sel = cat.id === st.category;
      return (
        '<button type="button" class="tsj-pm-cat-card' + (sel ? ' is-selected' : '') + '" data-pm-category="' + esc(cat.id) + '">' +
          '<div class="tsj-pm-cat-top"><span>' + esc(cat.icon) + '</span><span class="tsj-pm-cat-hi">' + esc(cat.hi) + '</span></div>' +
          '<span class="tsj-pm-cat-desc">' + esc(cat.descHi) + '</span>' +
        '</button>'
      );
    }).join('');

    var rashiOpts = RASHI_NAMES_HI.map(function (rn, idx) {
      return '<option value="' + idx + '"' + (Number(st.manualMoonSignNum || 0) === idx ? ' selected' : '') + '>' + (idx > 0 ? idx + '. ' : '') + esc(rn) + '</option>';
    }).join('');
    var nakOpts = NAK_NAMES_HI.map(function (nn, idx) {
      return '<option value="' + idx + '"' + (Number(st.manualMoonNakNum || 0) === idx ? ' selected' : '') + '>' + (idx > 0 ? idx + '. ' : '') + esc(nn) + '</option>';
    }).join('');
    var personalBarHtml =
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;border-radius:10px;background:rgba(212,175,55,0.08);border:1px solid rgba(122,30,30,0.16);margin-bottom:10px">' +
        '<span style="font-size:12px;font-weight:700;color:var(--kumkum,#7A1E1E)">🌙 व्यक्तिगत चंद्रबल / ताराबल:</span>' +
        '<select data-pm-control="manual-rashi" style="padding:5px 8px;border-radius:8px;border:1px solid #d4bfa0;font-size:12px;background:#fff">' + rashiOpts + '</select>' +
        '<select data-pm-control="manual-nak" style="padding:5px 8px;border-radius:8px;border:1px solid #d4bfa0;font-size:12px;background:#fff">' + nakOpts + '</select>' +
      '</div>';

    var scanBtnsHtml = SCAN_RANGES.map(function (d) {
      return '<button type="button" class="' + (st.days === d ? 'is-active' : '') + '" data-pm-days="' + esc(d) + '">' + esc(d) + ' दिन</button>';
    }).join('');

    var resultsHtml = '';
    if (st.errorMuhurtas) {
      resultsHtml = '<div class="tsj-pm-alert">मुहूर्त खोज त्रुटि: ' + esc(st.errorMuhurtas) + '</div>';
    } else if (st.loadingMuhurtas && !st.muhurtas) {
      resultsHtml = '<div class="tsj-pm-empty">' + esc(activeCat.hi) + ' हेतु आगामी ' + esc(st.days) + ' दिनों के शुभ मुहूर्त खोजे जा रहे हैं…</div>';
    } else {
      var items = Array.isArray(st.muhurtas)
        ? st.muhurtas
        : (st.muhurtas && Array.isArray(st.muhurtas.results) ? st.muhurtas.results : []);

      if (!items.length) {
        resultsHtml = '<div class="tsj-pm-empty">आगामी ' + esc(st.days) + ' दिनों में ' + esc(activeCat.hi) + ' के लिए कोई शुद्ध मुहूर्त नहीं मिला। कृपया 60 या 90 दिन चुनें।</div>';
      } else {
        resultsHtml =
          '<div class="tsj-pm-result-list" data-pm-section="muhurta-results">' +
            items.map(function (it, idx) {
              var dt = pickText(it, ['dateStr', 'date'], '');
              var vara = pickText(it, ['varaHi', 'vara'], '');
              var tithi = pickText(it, ['tithiHi', 'tithi'], '—');
              var nak = pickText(it, ['nakshatraHi', 'nakshatra'], '—');
              var yoga = pickText(it, ['yogaHi', 'yoga'], '—');
              var moonSign = pickText(it, ['moonSignHi', 'moonSign'], '');
              var grade = pickText(it, ['grade', 'quality'], 'शुभ');
              var score = Number.isFinite(Number(it.score)) ? Number(it.score) : null;
              var bestWin = pickText(it, ['bestWindow', 'window'], '—');
              var avoidWin = pickText(it, ['avoidWindow'], '—');
              var ruleHi = pickText(it, ['shastraReasonHi', 'reasonHi', 'ruleHi'], 'मुहूर्त चिंतामणि अनुसार शुभ पंचांग शुद्धि।');
              var srcRef = pickText(it, ['sourceRef'], 'मुहूर्त चिंतामणि');
              var tone = grade.indexOf('उत्तम') !== -1 || (score !== null && score >= 85) ? 'uttam' : 'shubh';
              var specialList = Array.isArray(it.specialYogas) ? it.specialYogas : [];
              var pbSummary = it.personalBala && it.personalBala.summaryHi ? it.personalBala.summaryHi : '';

              return (
                '<article class="tsj-pm-muhurta-card">' +
                  '<div class="tsj-pm-muhurta-head">' +
                    '<div>' +
                      '<div class="tsj-pm-muhurta-date">#' + esc(idx + 1) + ' · ' + esc(formatDisplayDate(dt)) + (vara ? ' (' + esc(vara) + ')' : '') + '</div>' +
                      '<div class="tsj-pm-muhurta-meta">' + esc(tithi) + ' · ' + esc(nak) + ' · ' + esc(yoga) + (moonSign ? ' · चंद्र: ' + esc(moonSign) : '') + '</div>' +
                    '</div>' +
                    '<span class="' + badgeClassForTone(tone) + '">' + esc(grade) + (score !== null ? ' (' + esc(score) + ')' : '') + '</span>' +
                  '</div>' +
                  '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
                    '<span class="tsj-pm-badge tsj-pm-badge-shubh">✅ सर्वोत्तम समय: ' + esc(bestWin) + '</span>' +
                    '<span class="tsj-pm-badge tsj-pm-badge-ashubh">⚠ वर्जित / राहुकाल: ' + esc(avoidWin) + '</span>' +
                    specialList.map(function (sy) {
                      return '<span class="tsj-pm-badge tsj-pm-badge-uttam">✦ ' + esc(sy) + '</span>';
                    }).join('') +
                  '</div>' +
                  (pbSummary ? '<div style="font-size:11.5px;font-weight:700;color:var(--kumkum,#7A1E1E)">व्यक्तिगत बल: ' + esc(pbSummary) + '</div>' : '') +
                  '<div class="tsj-pm-rule-box"><strong>' + esc(srcRef) + ':</strong> ' + esc(ruleHi) + '</div>' +
                  (dt ? '<div><button type="button" class="tsj-pm-btn" data-pm-pick-date="' + esc(dt) + '">📅 इस दिन का पूरा पंचांग देखें</button></div>' : '') +
                '</article>'
              );
            }).join('') +
          '</div>';
      }
    }

    return (
      '<section class="tsj-pm-card">' +
        '<div class="tsj-pm-card-hdr">' +
          '<h3>✨ 24 शास्त्रीय व आधुनिक शुभ मुहूर्त</h3>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<div class="tsj-pm-seg" role="group" aria-label="स्कैन अवधि">' + scanBtnsHtml + '</div>' +
            '<button type="button" class="tsj-pm-btn tsj-pm-btn-primary" data-pm-action="scan-muhurta">🔍 मुहूर्त खोजें</button>' +
          '</div>' +
        '</div>' +
        '<div class="tsj-pm-card-body">' +
          '<div class="tsj-pm-seg" style="margin-bottom:10px;flex-wrap:wrap" data-pm-section="muhurta-groups">' + grpPillsHtml + '</div>' + personalBarHtml + '<div class="tsj-pm-cat-grid" data-pm-section="muhurta-categories">' + catGridHtml + '</div>' +
          resultsHtml +
        '</div>' +
      '</section>'
    );
  }


  function renderMuhurtaFinderTab(st) {
    var curCity = st.city || DEFAULT_CITIES[0];
    var cityLabel = curCity.hi || curCity.nameHi || curCity.name || 'गुना, मध्य प्रदेश';
    var actBtns = FINDER_ACTIVITIES.map(function (a) {
      var sel = st.finderActivity === a.id;
      return (
        '<button type="button" class="tsj-pm-cat-card' + (sel ? ' is-selected' : '') + '" data-pm-finder-activity="' + esc(a.id) + '">' +
          '<div class="tsj-pm-cat-top"><span>' + esc(a.icon) + '</span><span class="tsj-pm-cat-hi">' + esc(a.label) + '</span></div>' +
        '</button>'
      );
    }).join('');

    var dayBtns = SCAN_RANGES.map(function (d) {
      return '<button type="button" class="' + (st.finderDays === d ? 'is-active' : '') + '" data-pm-finder-days="' + esc(d) + '">' + esc(d) + ' दिन</button>';
    }).join('');

    var resHtml = '';
    if (st.errorFinder) {
      resHtml = '<div class="tsj-pm-alert">मुहूर्त फाइंडर त्रुटि: ' + esc(st.errorFinder) + '</div>';
    } else if (st.loadingFinder && !st.finderResults) {
      resHtml = '<div class="tsj-pm-empty">' + esc(st.finderActivity) + ' हेतु आगामी ' + esc(st.finderDays) + ' दिनों के शुभ मुहूर्त स्कैन हो रहे हैं…</div>';
    } else {
      var list = st.finderResults && Array.isArray(st.finderResults.results)
        ? st.finderResults.results
        : (Array.isArray(st.finderResults) ? st.finderResults : []);

      if (!list.length) {
        resHtml = '<div class="tsj-pm-empty">आगामी ' + esc(st.finderDays) + ' दिनों में ' + esc(st.finderActivity) + ' के लिए कोई शुद्ध मुहूर्त नहीं मिला। कृपया 60 या 90 दिन चुनें।</div>';
      } else {
        resHtml =
          '<div class="tsj-pm-result-list" data-pm-section="finder-results">' +
            list.map(function (it, idx) {
              var dt = pickText(it, ['dateStr', 'date'], '');
              var vaar = pickText(it, ['vaar', 'varaHi', 'vara'], '');
              var tithi = pickText(it, ['tithi', 'tithiHi'], '—');
              var nak = pickText(it, ['nakshatra', 'nakshatraHi'], '—');
              var win = pickText(it, ['window', 'bestWindow'], '—');
              var avoid = pickText(it, ['avoidWindow'], '—');
              var score = Number.isFinite(Number(it.score)) ? Number(it.score) : 75;
              var badge = pickText(it, ['scoreBadge'], score + '/100 · ' + pickText(it, ['grade'], 'शुभ'));
              var tone = score >= 82 ? 'uttam' : 'shubh';
              var reason = pickText(it, ['shastraReasonHi'], 'रिक्ता तिथि, भद्रा, पंचक व राहुकाल से मुक्त शुभ मुहूर्त।');
              return (
                '<article class="tsj-pm-muhurta-card">' +
                  '<div class="tsj-pm-muhurta-head">' +
                    '<div>' +
                      '<div class="tsj-pm-muhurta-date">#' + esc(it.rank || (idx + 1)) + ' · ' + esc(formatDisplayDate(dt)) + (vaar ? ' (' + esc(vaar) + ')' : '') + '</div>' +
                      '<div class="tsj-pm-muhurta-meta">' + esc(tithi) + ' · ' + esc(nak) + '</div>' +
                    '</div>' +
                    '<span class="' + badgeClassForTone(tone) + '">⭐ ' + esc(badge) + '</span>' +
                  '</div>' +
                  '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
                    '<span class="tsj-pm-badge tsj-pm-badge-shubh">✅ शुभ समय: ' + esc(win) + '</span>' +
                    '<span class="tsj-pm-badge tsj-pm-badge-ashubh">⛔ वर्जित: ' + esc(avoid) + '</span>' +
                  '</div>' +
                  '<div class="tsj-pm-rule-box">' + esc(reason) + '</div>' +
                '</article>'
              );
            }).join('') +
          '</div>';
      }
    }

    return (
      '<section class="tsj-pm-card" data-pm-section="muhurta-finder">' +
        '<div class="tsj-pm-card-hdr">' +
          '<div>' +
            '<h3>🗓️ मुहूर्त फाइंडर — ' + esc(st.finderActivity) + '</h3>' +
            '<div style="font-size:11.5px;color:var(--ink-muted,#6E5D53);margin-top:2px">📍 ' + esc(cityLabel) + ' (891 शहर सिंक्ड · ऑफलाइन पंचांग गणना)</div>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
            '<div class="tsj-pm-seg" role="group" aria-label="मुहूर्त स्कैन अवधि">' + dayBtns + '</div>' +
            '<button type="button" class="tsj-pm-btn tsj-pm-btn-accent" data-pm-action="share-muhurta-wa">📲 WhatsApp शेयर</button>' +
            '<button type="button" class="tsj-pm-btn tsj-pm-btn-primary" data-pm-action="export-muhurta-pdf">📄 मुहूर्त PDF सेव</button> <button type="button" class="tsj-pm-btn tsj-pm-btn-outline" data-pm-action="ai-panchang-reel">✨ AI Reel/Shorts स्क्रिप्ट</button>' +
          '</div>' +
        '</div>' +
        '<div class="tsj-pm-card-body">' +
          (st.toastMsg ? '<div class="tsj-pm-badge tsj-pm-badge-uttam" style="padding:7px 12px">' + esc(st.toastMsg) + '</div>' : '') +
          '<div class="tsj-pm-cat-grid" data-pm-section="finder-activities">' + actBtns + '</div>' +
          resHtml +
        '</div>' +
      '</section>'
    );
  }

  /* ------------------------------------------------------------------------
   * 10. Tab 5: विवाह मुहूर्त 2083–2084 (Summary + 1-Click Matching & Granth)
   * ------------------------------------------------------------------------ */
  function renderVivahTab(st) {
    var ctaBar =
      '<div class="tsj-pm-cta-bar" data-pm-section="vivah-actions">' +
        '<div>' +
          '<div style="font-size:14.5px;font-weight:800;color:var(--kumkum,#7A1E1E)">💍 विवाह मुहूर्त 2083–2084 · त्रिबल शुद्धि एवं शास्त्र अध्ययन</div>' +
          '<div style="font-size:12px;color:var(--ink-muted,#6E5D53);margin-top:2px">वर-वधू की कुंडली अनुसार सूर्य, गुरु व चंद्र बल (त्रिबल शुद्धि) हेतु कुंडली मिलान खोलें या मुहूर्त चिंतामणि पढ़ें।</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px">' +
          '<button type="button" class="tsj-pm-btn tsj-pm-btn-primary" data-go="matching">♡ कुंडली मिलान (त्रिबल शुद्धि)</button>' +
          '<button type="button" class="tsj-pm-btn tsj-pm-btn-accent" data-go="granth">📚 शास्त्र ग्रंथालय (मुहूर्त चिंतामणि)</button>' +
        '</div>' +
      '</div>';

    if (st.errorVivah) {
      return ctaBar + '<div class="tsj-pm-alert">विवाह मुहूर्त लोड त्रुटि: ' + esc(st.errorVivah) + '</div>';
    }
    if (st.loadingVivah && !st.vivahMuhurtas) {
      return ctaBar + '<div class="tsj-pm-empty">संवत् 2083–2084 के विवाह मुहूर्त लोड किए जा रहे हैं…</div>';
    }

    var vData = st.vivahMuhurtas || {};
    var winObj = vData.windows && !Array.isArray(vData.windows) ? vData.windows : vData;
    var windowsList = Array.isArray(winObj && winObj.windows) && winObj.windows.length
      ? winObj.windows
      : FALLBACK_VIVAH_WINDOWS_2083_2084;
    var blockedList = Array.isArray(winObj && winObj.blockedPeriods) ? winObj.blockedPeriods : [];
    var avoidRules = pickText(winObj, ['avoidRulesHi'], 'रिक्त तिथि (4, 9, 14), अमावस्या, पूर्णिमा, गुरु/शुक्र अस्त, खरमास तथा चातुर्मास वर्जित।');

    var windowsCards = windowsList.map(function (w) {
      var mTitle = pickText(w, ['monthHi', 'titleHi', 'label'], 'विवाह मुहूर्त अवधि');
      var range = (w.start && w.end) ? (formatDisplayDate(w.start) + ' – ' + formatDisplayDate(w.end)) : formatRange(w);
      var note = pickText(w, ['noteHi', 'note'], '');
      return (
        '<article class="tsj-pm-muhurta-card">' +
          '<div class="tsj-pm-muhurta-head">' +
            '<div>' +
              '<div class="tsj-pm-muhurta-date">' + esc(mTitle) + '</div>' +
              '<div class="tsj-pm-muhurta-meta">' + esc(range) + '</div>' +
            '</div>' +
            '<span class="tsj-pm-badge tsj-pm-badge-uttam">संवत् 2083–84</span>' +
          '</div>' +
          (note ? '<div class="tsj-pm-rule-box">' + esc(note) + '</div>' : '') +
        '</article>'
      );
    }).join('');

    var blockedHtml = blockedList.length
      ? (
        '<section class="tsj-pm-card">' +
          '<div class="tsj-pm-card-hdr tsj-pm-card-hdr-red"><h3>🚫 विवाह वर्जित काल (खरमास / चातुर्मास / अस्त)</h3></div>' +
          '<div class="tsj-pm-table-wrap">' +
            '<table class="tsj-pm-table">' +
              '<thead><tr><th>वर्जित अवधि</th><th>दिनांक</th><th>शास्त्रीय कारण</th></tr></thead>' +
              '<tbody>' +
                blockedList.map(function (b) {
                  return (
                    '<tr>' +
                      '<td><strong>' + esc(pickText(b, ['nameHi', 'name'], '—')) + '</strong></td>' +
                      '<td style="white-space:nowrap">' + esc(formatDisplayDate(b.start)) + ' – ' + esc(formatDisplayDate(b.end)) + '</td>' +
                      '<td>' + esc(pickText(b, ['reasonHi', 'reason'], '—')) + '</td>' +
                    '</tr>'
                  );
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>'
      )
      : '';

    return (
      ctaBar +
      '<section class="tsj-pm-card">' +
        '<div class="tsj-pm-card-hdr"><h3>💍 आगामी विवाह मुहूर्त संवत् 2083–2084 (निर्णय सागर पंचांग)</h3></div>' +
        '<div class="tsj-pm-card-body">' +
          '<div class="tsj-pm-rule-box"><strong>मुख्य नियम:</strong> ' + esc(avoidRules) + '</div>' +
          '<div class="tsj-pm-result-list" data-pm-section="vivah-windows">' + windowsCards + '</div>' +
        '</div>' +
      '</section>' +
      blockedHtml
    );
  }

  /* ------------------------------------------------------------------------
   * 11. Public Export 1: renderPanchangMuhurtaHtml(state)
   * ------------------------------------------------------------------------ */
  function renderPanchangMuhurtaHtml(rawState) {
    var st = normalizeState(rawState);
    var styleTag = st.includeStyles ? ('<style id="' + STYLE_ELEMENT_ID + '">' + getPanchangMuhurtaStyles() + '</style>') : '';

    var bodyHtml = '';
    if (st.activeTab === 'monthly') {
      bodyHtml = renderMonthlyTab(st);
    } else if (st.activeTab === 'choghadiya') {
      bodyHtml = renderChoghadiyaTab(st);
    } else if (st.activeTab === 'muhurta') {
      bodyHtml = renderMuhurtaTab(st);
    } else if (st.activeTab === 'muhurta_finder') {
      bodyHtml = renderMuhurtaFinderTab(st);
    } else if (st.activeTab === 'vivah') {
      bodyHtml = renderVivahTab(st);
    } else {
      bodyHtml = renderPanchangTab(st);
    }

    return (
      styleTag +
      '<div class="tsj-pm-root" data-tsj-pm-tab="' + esc(st.activeTab) + '">' +
        renderTopControlStrip(st) +
        renderTabBar(st) +
        '<div class="tsj-pm-panel" role="tabpanel">' + bodyHtml + '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 12. Default Fetch Resolvers (IPC / Local Engine Fallbacks)
   * ------------------------------------------------------------------------ */
  function getGlobalRoot() {
    if (typeof window !== 'undefined') return window;
    if (typeof globalThis !== 'undefined') return globalThis;
    return {};
  }

  function resolveDefaultFetchPanchang() {
    var g = getGlobalRoot();
    var api = g.astroAPI || g.tsjApi || g.api || null;
    var eng = g.TsjPanchangMuhurtaEngine || null;
    if (api && typeof api.getDailyPanchang === 'function') {
      return function (params) {
        return Promise.resolve(api.getDailyPanchang(params)).then(function (r) {
          return r && r.ok && r.data ? r.data : (r && r.data ? r.data : r);
        });
      };
    }
    if (eng && typeof eng.calculateDailyPanchang === 'function') {
      return function (params) { return Promise.resolve(eng.calculateDailyPanchang(params || {})); };
    }
    return null;
  }

  function resolveDefaultFetchMuhurtas() {
    var g = getGlobalRoot();
    var api = g.astroAPI || g.tsjApi || g.api || null;
    var eng = g.TsjPanchangMuhurtaEngine || null;
    if (api && typeof api.findUpcomingMuhurtas === 'function') {
      return function (params) {
        return Promise.resolve(api.findUpcomingMuhurtas(params)).then(function (r) {
          return r && r.ok && r.data ? r.data : (r && r.data ? r.data : r);
        });
      };
    }
    if (eng && typeof eng.findUpcomingMuhurtas === 'function') {
      return function (params) { return Promise.resolve(eng.findUpcomingMuhurtas(params || {})); };
    }
    return null;
  }

  function resolveDefaultFetchVivah() {
    var g = getGlobalRoot();
    var api = g.astroAPI || g.tsjApi || g.api || null;
    if (api && typeof api.getVivahMuhurta === 'function') {
      return function (params) { return Promise.resolve(api.getVivahMuhurta(params)); };
    }
    if (api && typeof api.getVivahMuhurats === 'function') {
      return function (params) { return Promise.resolve(api.getVivahMuhurats(params)); };
    }
    return null;
  }

  function resolveDefaultFetchMonthly(fetchPanchangFn) {
    var g = getGlobalRoot();
    var eng = g.TsjPanchangMuhurtaEngine || null;
    return function (params) {
      var year = parseInt(params.year, 10) || parseIsoParts(params.dateStr || params.date).y;
      var month = parseInt(params.month, 10) || parseIsoParts(params.dateStr || params.date).m;
      var daysInMonth = new Date(year, month, 0).getDate();
      var tasks = [];
      for (var d = 1; d <= daysInMonth; d++) {
        var iso = year + '-' + pad2(month) + '-' + pad2(d);
        var dayParams = Object.assign({}, params, {
          dateStr: iso,
          date: iso,
          startDateStr: iso
        });
        if (eng && typeof eng.calculateDailyPanchang === 'function') {
          tasks.push(Promise.resolve(eng.calculateDailyPanchang(dayParams)));
        } else if (typeof fetchPanchangFn === 'function') {
          tasks.push(Promise.resolve(fetchPanchangFn(dayParams)));
        }
      }
      return Promise.all(tasks);
    };
  }

  /* ------------------------------------------------------------------------
   * 13. Public Export 2: mountPanchangMuhurtaPage(container, opts)
   *     CSP-compliant delegated listeners, zero inline handlers, exact params
   * ------------------------------------------------------------------------ */
  function mountPanchangMuhurtaPage(container, opts) {
    if (!container) {
      throw new Error('mountPanchangMuhurtaPage requires a valid DOM container.');
    }

    if (typeof container.__tsjPmCleanup === 'function') {
      container.__tsjPmCleanup();
      container.__tsjPmCleanup = null;
    }

    var options = opts && typeof opts === 'object' ? opts : {};
    injectStylesOnce();

    var state = normalizeState(Object.assign({}, options.initialState || options, {
      includeStyles: false
    }));
    if ((typeof window !== "undefined" ? window : globalThis).astroAPI && (typeof (typeof window !== "undefined" ? window : globalThis).astroAPI.listCharts === 'function' || typeof (typeof window !== "undefined" ? window : globalThis).astroAPI.listClients === 'function')) {
      Promise.all([
        typeof (typeof window !== "undefined" ? window : globalThis).astroAPI.listCharts === 'function' ? (typeof window !== "undefined" ? window : globalThis).astroAPI.listCharts().catch(function () { return []; }) : Promise.resolve([]),
        typeof (typeof window !== "undefined" ? window : globalThis).astroAPI.listClients === 'function' ? (typeof window !== "undefined" ? window : globalThis).astroAPI.listClients().catch(function () { return []; }) : Promise.resolve([])
      ]).then(function (pair) {
        if (destroyed) return;
        var cList = Array.isArray(pair[0]) ? pair[0] : [];
        var pList = Array.isArray(pair[1]) ? pair[1] : [];
        var seen = {};
        var merged = [];
        (state.clients || []).concat(cList, pList).forEach(function (item) {
          if (!item) return;
          var key = String(item.id || item.client_id || item.display_name || item.name || '');
          if (!key || seen[key]) return;
          seen[key] = true;
          merged.push(item);
        });
        if (merged.length > (state.clients || []).length) {
          state.clients = merged;
          rerender();
        }
      }).catch(function () {});
    }

    var fetchPanchangFn = typeof options.fetchPanchang === 'function' ? options.fetchPanchang : resolveDefaultFetchPanchang();
    var fetchMuhurtasFn = typeof options.fetchMuhurtas === 'function' ? options.fetchMuhurtas : resolveDefaultFetchMuhurtas();
    var fetchMonthlyFn = typeof options.fetchMonthly === 'function' ? options.fetchMonthly : resolveDefaultFetchMonthly(fetchPanchangFn);
    var fetchVivahFn = typeof options.fetchVivahMuhurtas === 'function'
      ? options.fetchVivahMuhurtas
      : (typeof options.fetchVivah === 'function' ? options.fetchVivah : resolveDefaultFetchVivah());

    var panchangSeq = 0;
    var monthlySeq = 0;
    var muhurtaSeq = 0;
    var vivahSeq = 0;
    var monthlyCache = {};
    var destroyed = false;

    /* Exact dual parameter payload passed to fetchPanchang, fetchMuhurtas, fetchMonthly */
    function buildFullParams(overrides) {
      var city = (state.city && Number.isFinite(Number(state.city.lat))) ? state.city : findCity(state.cities, state.cityId);
      var client = findClient(state.clients, state.clientId);
      var moonInfo = extractClientMoonInfo(client);
      var cityDisplay = city.name || city.nameEn || city.nameHi || 'Guna, MP';
      var tzOffsetNum = Number.isFinite(Number(city.tzOffset)) ? Number(city.tzOffset) : 5.5;
      var tzStr = city.tz || 'Asia/Kolkata';

      return Object.assign({
        dateStr: state.date,
        date: state.date,
        startDateStr: state.date,
        cityId: city.id || cityDisplay,
        cityName: cityDisplay,
        city: cityDisplay,
        lat: Number(city.lat),
        lon: Number(city.lon),
        tzOffset: tzOffsetNum,
        tz: tzStr,
        daysAhead: state.days,
        days: state.days,
        category: state.category,
        year: state.calendarYear,
        month: state.calendarMonth,
        clientId: state.clientId || null,
        clientMoonSignNum: Number(state.manualMoonSignNum) || moonInfo.clientMoonSignNum,
        clientMoonNakNum: Number(state.manualMoonNakNum) || moonInfo.clientMoonNakNum,
        client: client || null,
        useClientBala: Boolean(state.useClientBala && state.clientId)
      }, overrides || {});
    }

    function rerender() {
      if (destroyed) return;
      container.innerHTML = renderPanchangMuhurtaHtml(Object.assign({}, state, { includeStyles: false }));
    }

    function refreshPanchang() {
      if (!fetchPanchangFn) {
        rerender();
        return Promise.resolve(state.panchang);
      }
      var seq = ++panchangSeq;
      state.loadingPanchang = true;
      state.errorPanchang = '';
      rerender();

      var params = buildFullParams();
      return Promise.resolve()
        .then(function () { return fetchPanchangFn(params); })
        .then(function (res) {
          if (destroyed || seq !== panchangSeq) return null;
          state.loadingPanchang = false;
          state.panchang = res && res.data ? res.data : res;
          rerender();
          return state.panchang;
        })
        .catch(function (err) {
          if (destroyed || seq !== panchangSeq) return null;
          state.loadingPanchang = false;
          state.errorPanchang = err && err.message ? err.message : String(err || 'पंचांग लोड करने में त्रुटि');
          rerender();
          return null;
        });
    }

    function refreshMonthly(forceReload) {
      if (!fetchMonthlyFn) {
        rerender();
        return Promise.resolve(state.monthly);
      }
      var cacheKey = state.calendarYear + '-' + pad2(state.calendarMonth) + '|' + state.cityId + '|' + (state.clientId || '');
      if (!forceReload && monthlyCache[cacheKey]) {
        state.monthly = monthlyCache[cacheKey];
        state.loadingMonthly = false;
        state.errorMonthly = '';
        rerender();
        return Promise.resolve(state.monthly);
      }

      var seq = ++monthlySeq;
      state.loadingMonthly = true;
      state.errorMonthly = '';
      rerender();

      var firstIso = state.calendarYear + '-' + pad2(state.calendarMonth) + '-01';
      var params = buildFullParams({
        year: state.calendarYear,
        month: state.calendarMonth,
        dateStr: firstIso,
        date: firstIso,
        startDateStr: firstIso
      });
      return Promise.resolve()
        .then(function () { return fetchMonthlyFn(params); })
        .then(function (res) {
          if (destroyed || seq !== monthlySeq) return null;
          state.loadingMonthly = false;
          state.monthly = res && res.data ? res.data : res;
          monthlyCache[cacheKey] = state.monthly;
          rerender();
          return state.monthly;
        })
        .catch(function (err) {
          if (destroyed || seq !== monthlySeq) return null;
          state.loadingMonthly = false;
          state.errorMonthly = err && err.message ? err.message : String(err || 'मासिक पंचांग लोड करने में त्रुटि');
          rerender();
          return null;
        });
    }

    function refreshMuhurtas() {
      if (!fetchMuhurtasFn) {
        rerender();
        return Promise.resolve(state.muhurtas);
      }
      var seq = ++muhurtaSeq;
      state.loadingMuhurtas = true;
      state.errorMuhurtas = '';
      rerender();

      var params = buildFullParams({
        category: state.category,
        daysAhead: state.days,
        days: state.days
      });
      return Promise.resolve()
        .then(function () { return fetchMuhurtasFn(params); })
        .then(function (res) {
          if (destroyed || seq !== muhurtaSeq) return null;
          state.loadingMuhurtas = false;
          state.muhurtas = res && res.data ? res.data : res;
          rerender();
          return state.muhurtas;
        })
        .catch(function (err) {
          if (destroyed || seq !== muhurtaSeq) return null;
          state.loadingMuhurtas = false;
          state.errorMuhurtas = err && err.message ? err.message : String(err || 'मुहूर्त खोजने में त्रुटि');
          rerender();
          return null;
        });
    }

    function refreshVivah() {
      if (!fetchVivahFn) {
        rerender();
        return Promise.resolve(state.vivahMuhurtas);
      }
      var seq = ++vivahSeq;
      state.loadingVivah = true;
      state.errorVivah = '';
      rerender();

      var params = buildFullParams({ year: parseIsoParts(state.date).y });
      return Promise.resolve()
        .then(function () { return fetchVivahFn(params); })
        .then(function (res) {
          if (destroyed || seq !== vivahSeq) return null;
          state.loadingVivah = false;
          state.vivahMuhurtas = res && res.data ? res.data : res;
          rerender();
          return state.vivahMuhurtas;
        })
        .catch(function (err) {
          if (destroyed || seq !== vivahSeq) return null;
          state.loadingVivah = false;
          state.errorVivah = err && err.message ? err.message : String(err || 'विवाह मुहूर्त लोड करने में त्रुटि');
          rerender();
          return null;
        });
    }

    function refreshFinder() {
      var g = getGlobalRoot();
      var eng = g.TsjPanchangMuhurtaEngine || null;
      var city = (state.city && Number.isFinite(Number(state.city.lat))) ? state.city : findCity(state.cities, state.cityId);
      var cityDisplay = city.hi || city.nameHi || city.name || 'Guna, MP';
      state.loadingFinder = true;
      state.errorFinder = '';
      rerender();
      try {
        if (eng && typeof eng.findAuspiciousMuhurats === 'function') {
          state.finderResults = eng.findAuspiciousMuhurats({
            activity: state.finderActivity,
            startDate: state.date,
            days: state.finderDays,
            lat: Number(city.lat),
            lon: Number(city.lon),
            tz: city.tz || Number(city.tzOffset || 5.5),
            cityName: cityDisplay,
            client: findClient(state.clients, state.clientId)
          });
          state.loadingFinder = false;
          rerender();
          return Promise.resolve(state.finderResults);
        }
        if (fetchMuhurtasFn) {
          var actObj = FINDER_ACTIVITIES.find(function (a) { return a.id === state.finderActivity; });
          return Promise.resolve(fetchMuhurtasFn(buildFullParams({
            category: actObj ? actObj.cat : 'vivah',
            days: state.finderDays,
            daysAhead: state.finderDays
          }))).then(function (res) {
            state.loadingFinder = false;
            state.finderResults = res && res.data ? res.data : res;
            rerender();
            return state.finderResults;
          });
        }
      } catch (err) {
        state.loadingFinder = false;
        state.errorFinder = err && err.message ? err.message : String(err || 'मुहूर्त खोज त्रुटि');
        rerender();
      }
      state.loadingFinder = false;
      return Promise.resolve(state.finderResults);
    }

    function refreshActiveTab() {
      if (state.activeTab === 'monthly') return refreshMonthly(false);
      if (state.activeTab === 'muhurta') return refreshMuhurtas();
      if (state.activeTab === 'muhurta_finder') return refreshFinder();
      if (state.activeTab === 'vivah') return refreshVivah();
      return refreshPanchang();
    }

    function syncCalendarToDate(isoDate) {
      var p = parseIsoParts(isoDate);
      state.calendarYear = p.y;
      state.calendarMonth = p.m;
    }

    function closestAttr(target, attrName) {
      var el = target;
      while (el && el !== container) {
        if (typeof el.getAttribute === 'function' && el.getAttribute(attrName) !== null) {
          return el;
        }
        el = el.parentNode;
      }
      return null;
    }

    function handleClick(ev) {
      if (destroyed) return;
      var target = ev && ev.target;
      if (!target) return;

      var isInsideCitySearch = Boolean(
        closestAttr(target, 'data-pm-city-suggestions') ||
        (typeof target.getAttribute === 'function' && target.getAttribute('data-pm-control') === 'city-search') ||
        closestAttr(target, 'data-pm-pick-city') ||
        (closestAttr(target, 'data-pm-action') && closestAttr(target, 'data-pm-action').getAttribute('data-pm-action') === 'clear-city-search')
      );
      if (!isInsideCitySearch) {
        var openSug = container.querySelector('[data-pm-city-suggestions]');
        if (openSug && !openSug.hidden) openSug.hidden = true;
      }

      // 1. Tab switch
      var tabEl = closestAttr(target, 'data-pm-tab');
      if (tabEl) {
        var nextTab = tabEl.getAttribute('data-pm-tab');
        if (nextTab && nextTab !== state.activeTab) {
          state.activeTab = nextTab;
          rerender();
          if ((nextTab === 'panchang' || nextTab === 'choghadiya') && !state.panchang) refreshPanchang();
          if (nextTab === 'monthly') refreshMonthly(false);
          if (nextTab === 'muhurta' && !state.muhurtas) refreshMuhurtas();
          if (nextTab === 'muhurta_finder') refreshFinder();
          if (nextTab === 'vivah' && !state.vivahMuhurtas && fetchVivahFn) refreshVivah();
        }
        return;
      }

      // 2. Pick date from Monthly Calendar or Muhurta card -> jump straight to Tab 1 (panchang)
      var pickEl = closestAttr(target, 'data-pm-pick-date');
      if (pickEl) {
        var picked = pickEl.getAttribute('data-pm-pick-date');
        if (picked) {
          state.date = picked;
          syncCalendarToDate(picked);
          state.activeTab = 'panchang';
          refreshPanchang();
        }
        return;
      }

      // 2b. Muhurta group filter
      var grpEl = closestAttr(target, 'data-pm-cat-group');
      if (grpEl) {
        state.catGroup = grpEl.getAttribute('data-pm-cat-group') || 'all';
        rerender();
        return;
      }

      // 3. Muhurta category selection
      var catEl = closestAttr(target, 'data-pm-category');
      if (catEl) {
        var nextCat = normalizeCategoryId(catEl.getAttribute('data-pm-category'));
        if (nextCat !== state.category) {
          state.category = nextCat;
          refreshMuhurtas();
        }
        return;
      }

      // 4. Scan range buttons (30 / 60 / 90)
      var daysEl = closestAttr(target, 'data-pm-days');
      if (daysEl) {
        var nextDays = parseInt(daysEl.getAttribute('data-pm-days'), 10);
        if (SCAN_RANGES.indexOf(nextDays) !== -1 && nextDays !== state.days) {
          state.days = nextDays;
          refreshMuhurtas();
        }
        return;
      }

      // 4b. Muhurta Finder activity & days
      var finderActEl = closestAttr(target, 'data-pm-finder-activity');
      if (finderActEl) {
        var nextAct = finderActEl.getAttribute('data-pm-finder-activity');
        if (nextAct && nextAct !== state.finderActivity) {
          state.finderActivity = nextAct;
          state.toastMsg = '';
          refreshFinder();
        }
        return;
      }

      var finderDaysEl = closestAttr(target, 'data-pm-finder-days');
      if (finderDaysEl) {
        var fDays = parseInt(finderDaysEl.getAttribute('data-pm-finder-days'), 10);
        if (SCAN_RANGES.indexOf(fDays) !== -1 && fDays !== state.finderDays) {
          state.finderDays = fDays;
          state.toastMsg = '';
          refreshFinder();
        }
        return;
      }

      // 5. Action buttons
      var actEl = closestAttr(target, 'data-pm-action');
      if (actEl) {
        var action = actEl.getAttribute('data-pm-action');
        if (action === 'prev-day') {
          state.date = shiftIsoDate(state.date, -1);
          syncCalendarToDate(state.date);
          refreshActiveTab();
        } else if (action === 'next-day') {
          state.date = shiftIsoDate(state.date, 1);
          syncCalendarToDate(state.date);
          refreshActiveTab();
        } else if (action === 'toggle-time-fmt') {
          state.timeFormat = actionBtn.getAttribute('data-fmt') || (state.timeFormat === '24h' ? '12h' : '24h');
          rerender();
        } else if (action === 'today') {
          state.date = getTodayIso();
          syncCalendarToDate(state.date);
          refreshActiveTab();
        } else if (action === 'prev-month') {
          var prev = shiftYearMonth(state.calendarYear, state.calendarMonth, -1);
          state.calendarYear = prev.year;
          state.calendarMonth = prev.month;
          refreshMonthly(false);
        } else if (action === 'next-month') {
          var next = shiftYearMonth(state.calendarYear, state.calendarMonth, 1);
          state.calendarYear = next.year;
          state.calendarMonth = next.month;
          refreshMonthly(false);
        } else if (action === 'scan-muhurta') {
          refreshMuhurtas();
        } else if (action === 'open-status-card') {
          var gRoot = getGlobalRoot();
          if (gRoot.TsjWhatsappCard && typeof gRoot.TsjWhatsappCard.openPanchangStatusModal === 'function') {
            gRoot.TsjWhatsappCard.openPanchangStatusModal({
              panchang: state.panchang,
              city: state.city,
              date: state.date,
              client: findClient(state.clients, state.clientId)
            });
          } else {
            state.toastMsg = '🌅 9:16 स्टेटस कार्ड मॉड्यूल लोड हो रहा है।';
            rerender();
          }
        } else if (action === 'share-muhurta-wa') {
          var fList = state.finderResults && Array.isArray(state.finderResults.results) ? state.finderResults.results : [];
          var cLabel = (state.city && (state.city.hi || state.city.nameHi || state.city.name)) || 'गुना';
          var lines = ['🕉️ *श्री टेकरी सरकार ज्योतिष — ' + state.finderActivity + ' शुभ मुहूर्त*', '📍 शहर: ' + cLabel + ' | अवधि: ' + state.finderDays + ' दिन', ''];
          fList.slice(0, 7).forEach(function (it, idx) {
            lines.push((idx + 1) + '. *' + formatDisplayDate(it.dateStr) + '* (' + (it.vaar || it.varaHi || '') + ')');
            lines.push('   तिथि: ' + (it.tithi || it.tithiHi || '') + ' | नक्षत्र: ' + (it.nakshatra || it.nakshatraHi || ''));
            lines.push('   शुभ समय: ' + (it.window || it.bestWindow || '') + ' | अंक: ' + (it.scoreBadge || it.score));
          });
          var shareText = lines.join('\n');
          var capSh = (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share) ? window.Capacitor.Plugins.Share : null;
          if (capSh && typeof capSh.share === 'function') {
            capSh.share({ title: state.finderActivity + ' शुभ मुहूर्त', text: shareText, dialogTitle: 'मुहूर्त शेयर करें' }).catch(function () {});
          } else if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
            navigator.share({ title: state.finderActivity + ' शुभ मुहूर्त', text: shareText }).catch(function () {});
          } else if (typeof window !== 'undefined' && typeof window.open === 'function') {
            window.open('https://wa.me/?text=' + encodeURIComponent(shareText), '_blank');
          }
          state.toastMsg = '📲 WhatsApp शेयर संदेश तैयार है।';
          rerender();
        } else if (action === 'ai-panchang-reel') {
        if ((typeof window !== 'undefined' ? window : globalThis).TsjGeminiAi && typeof (typeof window !== "undefined" ? window : globalThis).TsjGeminiAi.openAiAssistantModal === 'function') {
          (typeof window !== "undefined" ? window : globalThis).TsjGeminiAi.openAiAssistantModal({
            mode: 'panchang_reel',
            panchangData: state.panchang || {},
            defaultPrompt: 'आज के शुभ चौघड़िया व राहुकाल के अनुसार 45-सेकंड की Reel स्क्रिप्ट बनाएँ।'
          });
        }
        return;
      }
      if (action === 'export-muhurta-pdf') {
          var gPdf = getGlobalRoot();
          var fItems = state.finderResults && Array.isArray(state.finderResults.results) ? state.finderResults.results : [];
          var cityStr = (state.city && (state.city.hi || state.city.nameHi || state.city.name)) || 'गुना';
          var rowsHtml = fItems.map(function (it, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + esc(formatDisplayDate(it.dateStr)) + ' (' + esc(it.vaar || it.varaHi || '') + ')</td><td>' + esc(it.tithi || it.tithiHi || '') + '</td><td>' + esc(it.nakshatra || it.nakshatraHi || '') + '</td><td>' + esc(it.window || it.bestWindow || '') + '</td><td>' + esc(it.scoreBadge || it.score) + '</td></tr>';
          }).join('');
          var pdfHtml = '<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>मुहूर्त रिपोर्ट - ' + esc(state.finderActivity) + '</title></head><body><h1>श्री टेकरी सरकार ज्योतिष — ' + esc(state.finderActivity) + ' मुहूर्त रिपोर्ट</h1><p>शहर: ' + esc(cityStr) + ' | अवधि: ' + esc(state.finderDays) + ' दिन</p><table><thead><tr><th>#</th><th>दिनांक / वार</th><th>तिथि</th><th>नक्षत्र</th><th>शुभ समय</th><th>अंक</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></body></html>';
          var fname = 'TSJ90_Muhurta_' + state.date + '.pdf';
          if (gPdf.TsjPdfSaver && typeof gPdf.TsjPdfSaver.saveHtmlAsPdf === 'function') {
            gPdf.TsjPdfSaver.saveHtmlAsPdf({ html: pdfHtml, fileName: fname, defaultFileName: fname }).then(function (res) {
              state.toastMsg = (res && res.ok === false)
                ? '⚠️ सीधे सेव नहीं हो सकी — पॉपअप से "प्रिंट / Save as PDF" चुनें।'
                : ('📄 ' + ((res && res.savedPublicPath) ? res.savedPublicPath + ' में सेव हो गई।' : 'मुहूर्त PDF तैयार है।'));
              rerender();
            }).catch(function () {});
          } else if (gPdf.astroAPI && typeof gPdf.astroAPI.generateReportPdf === 'function') {
            gPdf.astroAPI.generateReportPdf({ html: pdfHtml, fileName: fname, defaultFileName: fname }).then(function (res) {
              state.toastMsg = (res && res.ok === false)
                ? '⚠️ सीधे सेव नहीं हो सकी — "प्रिंट / Save as PDF" चुनें।'
                : '📄 मुहूर्त PDF तैयार है।';
              rerender();
            }).catch(function () {});
          } else {
            state.toastMsg = 'PDF सेवर उपलब्ध नहीं है।';
            rerender();
          }
        }
        return;
      }

      // 5b. Pick city from search suggestions
      var cityOptEl = closestAttr(target, 'data-pm-pick-city');
      if (cityOptEl) {
        var idx = parseInt(cityOptEl.getAttribute('data-pm-pick-city'), 10);
        var sugEl = container.querySelector('[data-pm-city-suggestions]');
        var list = (sugEl && sugEl._matches) || currentCityMatches;
        var pickedCity = list && list[idx];
        if (pickedCity) {
          applySelectedCity(pickedCity);
        }
        return;
      }

      // 5c. Quick-chip city selection
      var quickEl = closestAttr(target, 'data-pm-quick-city');
      if (quickEl) {
        var qQuery = quickEl.getAttribute('data-pm-quick-city');
        var qMatches = searchAllIndiaCities(qQuery, state.cities);
        if (qMatches && qMatches.length) {
          applySelectedCity(qMatches[0]);
        }
        return;
      }

      // 5d. Clear city search input
      if (actEl && actEl.getAttribute('data-pm-action') === 'clear-city-search') {
        state.citySearchQuery = '';
        var inp = container.querySelector('[data-pm-control="city-search"]');
        if (inp) {
          inp.value = '';
          inp.focus();
          updateCitySuggestions('');
        }
        return;
      }

      // 6. Cross-screen navigation buttons (data-go="matching" / data-go="granth")
      var goEl = closestAttr(target, 'data-go');
      if (goEl && typeof options.onNavigate === 'function') {
        options.onNavigate(goEl.getAttribute('data-go'));
      }
    }

    var currentCityMatches = [];

    function applySelectedCity(cityObj) {
      var norm = normalizeUiCity(cityObj);
      state.city = norm;
      state.cityId = norm.id || norm.name;
      state.citySearchQuery = '';
      state.panchang = null;
      state.muhurtas = null;
      state.monthly = null;
      state.vivahMuhurtas = null;
      refreshActiveTab();
    }

    function updateCitySuggestions(query) {
      var sugEl = container.querySelector('[data-pm-city-suggestions]');
      if (!sugEl) return;
      var matches = searchAllIndiaCities(query, state.cities);
      currentCityMatches = matches;
      sugEl._matches = matches;
      sugEl.innerHTML = renderCitySuggestionButtons(matches);
      sugEl.hidden = false;
    }

    function handleInput(ev) {
      if (destroyed) return;
      var target = ev && ev.target;
      if (!target || typeof target.getAttribute !== 'function') return;
      if (target.getAttribute('data-pm-control') === 'city-search') {
        state.citySearchQuery = String(target.value || '');
        updateCitySuggestions(state.citySearchQuery);
      }
    }

    function handleFocusIn(ev) {
      if (destroyed) return;
      var target = ev && ev.target;
      if (!target || typeof target.getAttribute !== 'function') return;
      if (target.getAttribute('data-pm-control') === 'city-search') {
        updateCitySuggestions(target.value || '');
      }
    }

    function handleChange(ev) {
      if (destroyed) return;
      var target = ev && ev.target;
      if (!target || typeof target.getAttribute !== 'function') return;
      var ctrl = target.getAttribute('data-pm-control');
      if (!ctrl) return;

      if (ctrl === 'manual-rashi') {
        state.manualMoonSignNum = parseInt(target.value, 10) || 0;
        refreshMuhurtas();
        return;
      }
      if (ctrl === 'manual-nak') {
        state.manualMoonNakNum = parseInt(target.value, 10) || 0;
        refreshMuhurtas();
        return;
      }
      if (ctrl === 'date') {
        if (target.value) {
          state.date = String(target.value);
          syncCalendarToDate(state.date);
          refreshActiveTab();
        }
      } else if (ctrl === 'city') {
        state.cityId = String(target.value || 'guna_mp');
        state.city = findCity(state.cities, state.cityId);
        state.panchang = null;
        state.muhurtas = null;
        refreshActiveTab();
      } else if (ctrl === 'client') {
        state.clientId = String(target.value || '');
        state.useClientBala = Boolean(state.clientId);
        state.panchang = null;
        state.muhurtas = null;
        refreshActiveTab();
      }
    }

    if (typeof container.addEventListener === 'function') {
      container.addEventListener('click', handleClick);
      container.addEventListener('change', handleChange);
      container.addEventListener('input', handleInput);
      container.addEventListener('focusin', handleFocusIn);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (typeof container.removeEventListener === 'function') {
        container.removeEventListener('click', handleClick);
        container.removeEventListener('change', handleChange);
        container.removeEventListener('input', handleInput);
        container.removeEventListener('focusin', handleFocusIn);
      }
      if (container.__tsjPmCleanup === destroy) {
        container.__tsjPmCleanup = null;
      }
    }

    container.__tsjPmCleanup = destroy;

    rerender();
    if (options.autoFetch !== false) {
      refreshActiveTab();
    }

    return {
      getState: function () { return Object.assign({}, state); },
      setState: function (patch) {
        state = normalizeState(Object.assign({}, state, patch, { includeStyles: false }));
        rerender();
      },
      rerender: rerender,
      refreshPanchang: refreshPanchang,
      refreshMonthly: refreshMonthly,
      refreshMuhurtas: refreshMuhurtas,
      refreshVivah: refreshVivah,
      destroy: destroy
    };
  }

  return {
    renderPanchangMuhurtaHtml: renderPanchangMuhurtaHtml,
    mountPanchangMuhurtaPage: mountPanchangMuhurtaPage,
    getPanchangMuhurtaStyles: getPanchangMuhurtaStyles,
    esc: esc,
    TABS: TABS,
    MUHURTA_CATEGORIES: MUHURTA_CATEGORIES,
    FINDER_ACTIVITIES: FINDER_ACTIVITIES,
    DEFAULT_CITIES: DEFAULT_CITIES,
    SHASTRA_REFERENCES: SHASTRA_REFERENCES,
    searchAllIndiaCities: searchAllIndiaCities
  };
}));
