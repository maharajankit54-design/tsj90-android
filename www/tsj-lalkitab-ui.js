/* ==========================================================================
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Lal Kitab Kundli, Varshphal & Totke/Ratna/Rudraksha UI Module
 * File: www/tsj-lalkitab-ui.js
 *
 * Pure JS UMD module (window.TsjLalKitabUi / module.exports)
 * Zero external dependencies | 100% XSS-safe via esc() | CSP-compliant
 * Zero inline onclick=/onchange=/oninput= handlers
 *
 * Exports:
 *   - mountLalKitabPage(container, ctx)
 *   - renderLalKitabHtml(state, ctx)
 *   - evaluateLalKitab(chart, varshphalYear)
 *   - getLalKitabStyles()
 *   - TOTKE_LIBRARY
 * ========================================================================== */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.TsjLalKitabUi = factory(root);
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  'use strict';

  var STYLE_ID = 'tsj-lalkitab-ui-styles';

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
   * 1. Classical Lal Kitab Reference Tables
   * ------------------------------------------------------------------------ */
  var PLANET_CODES = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  var PLANET_META = {
    Su: { code: 'Su', hi: 'सूर्य', en: 'Sun', icon: '☀️', lkKaraka: 'आत्मा, पिता, राज्य, मान-सम्मान, हृदय', goodHouses: [1, 2, 3, 4, 5, 8, 9, 11, 12], pakka: [1], ucch: [1], neech: [7], ownLk: [5] },
    Mo: { code: 'Mo', hi: 'चंद्र', en: 'Moon', icon: '🌙', lkKaraka: 'मन, माता, जल, दूध, संपत्ति, शांति', goodHouses: [1, 2, 3, 4, 5, 7, 9, 12], pakka: [4], ucch: [2], neech: [8], ownLk: [4] },
    Ma: { code: 'Ma', hi: 'मंगल', en: 'Mars', icon: '🔥', lkKaraka: 'साहस, भाई, भूमि, रक्त, पराक्रम', goodHouses: [1, 2, 3, 5, 6, 9, 10, 11, 12], pakka: [3, 8], ucch: [10], neech: [4], ownLk: [1, 8] },
    Me: { code: 'Me', hi: 'बुध', en: 'Mercury', icon: '🌿', lkKaraka: 'बुद्धि, वाणी, व्यापार, बहन, त्वचा', goodHouses: [1, 2, 4, 5, 6, 7, 11], pakka: [7], ucch: [6], neech: [12], ownLk: [3, 6] },
    Ju: { code: 'Ju', hi: 'गुरु', en: 'Jupiter', icon: '🟡', lkKaraka: 'धर्म, ज्ञान, संतान, स्वर्ण, भाग्य', goodHouses: [1, 2, 4, 5, 8, 9, 11, 12], pakka: [2, 5, 9, 12], ucch: [4], neech: [10], ownLk: [9, 12] },
    Ve: { code: 'Ve', hi: 'शुक्र', en: 'Venus', icon: '💎', lkKaraka: 'पत्नी, वैभव, वाहन, कला, सौंदर्य', goodHouses: [2, 3, 4, 5, 7, 8, 11, 12], pakka: [7], ucch: [12], neech: [6], ownLk: [2, 7] },
    Sa: { code: 'Sa', hi: 'शनि', en: 'Saturn', icon: '🪐', lkKaraka: 'कर्म, आयु, न्याय, लोहा, सेवा, वाहन', goodHouses: [2, 3, 7, 8, 9, 10, 11, 12], pakka: [8, 10, 11], ucch: [7], neech: [1], ownLk: [10, 11] },
    Ra: { code: 'Ra', hi: 'राहु', en: 'Rahu', icon: '🌑', lkKaraka: 'अचानक लाभ, विदेश, तकनीक, ससुराल', goodHouses: [3, 4, 6, 10, 11], pakka: [12], ucch: [3, 6], neech: [9, 12], ownLk: [11] },
    Ke: { code: 'Ke', hi: 'केतु', en: 'Ketu', icon: '☄️', lkKaraka: 'मोक्ष, संतान, यात्रा, कुत्ता, आध्यात्म', goodHouses: [1, 3, 6, 9, 10, 12], pakka: [6], ucch: [9, 12], ownLk: [8], neech: [3, 6] }
  };

  var RASHIS = [
    null,
    { num: 1, hi: 'मेष', en: 'Aries', lord: 'Ma', lordHi: 'मंगल' },
    { num: 2, hi: 'वृषभ', en: 'Taurus', lord: 'Ve', lordHi: 'शुक्र' },
    { num: 3, hi: 'मिथुन', en: 'Gemini', lord: 'Me', lordHi: 'बुध' },
    { num: 4, hi: 'कर्क', en: 'Cancer', lord: 'Mo', lordHi: 'चंद्र' },
    { num: 5, hi: 'सिंह', en: 'Leo', lord: 'Su', lordHi: 'सूर्य' },
    { num: 6, hi: 'कन्या', en: 'Virgo', lord: 'Me', lordHi: 'बुध' },
    { num: 7, hi: 'तुला', en: 'Libra', lord: 'Ve', lordHi: 'शुक्र' },
    { num: 8, hi: 'वृश्चिक', en: 'Scorpio', lord: 'Ma', lordHi: 'मंगल' },
    { num: 9, hi: 'धनु', en: 'Sagittarius', lord: 'Ju', lordHi: 'गुरु' },
    { num: 10, hi: 'मकर', en: 'Capricorn', lord: 'Sa', lordHi: 'शनि' },
    { num: 11, hi: 'कुंभ', en: 'Aquarius', lord: 'Sa', lordHi: 'शनि' },
    { num: 12, hi: 'मीन', en: 'Pisces', lord: 'Ju', lordHi: 'गुरु' }
  ];

  var HOUSE_META = [
    null,
    { num: 1, title: 'प्रथम भाव (तख्त / लग्न)', lkSign: 'मेष', pakkaLord: 'सूर्य', theme: 'व्यक्तित्व, स्वास्थ्य, सम्मान व जीवन की नींव' },
    { num: 2, title: 'द्वितीय भाव (धन / धर्म स्थान)', lkSign: 'वृषभ', pakkaLord: 'बृहस्पति', theme: 'धन-संचय, वाणी, परिवार व ससुराल सहयोग' },
    { num: 3, title: 'तृतीय भाव (पराक्रम / भाई)', lkSign: 'मिथुन', pakkaLord: 'मंगल', theme: 'साहस, छोटे भाई-बहन, लेखन व परिश्रम' },
    { num: 4, title: 'चतुर्थ भाव (मातृ / सुख)', lkSign: 'कर्क', pakkaLord: 'चंद्र', theme: 'माता, गृह-वाहन, मन की शांति व संपत्ति' },
    { num: 5, title: 'पंचम भाव (संतान / विद्या)', lkSign: 'सिंह', pakkaLord: 'बृहस्पति', theme: 'संतान, शिक्षा, बुद्धि व पूर्व पुण्य' },
    { num: 6, title: 'षष्ठ भाव (रोग / शत्रु)', lkSign: 'कन्या', pakkaLord: 'बुध / केतु', theme: 'सेवा, ऋण, शत्रु विजय व मामा पक्ष' },
    { num: 7, title: 'सप्तम भाव (गृहस्थी / व्यापार)', lkSign: 'तुला', pakkaLord: 'बुध / शुक्र', theme: 'विवाह, जीवनसाथी, साझेदारी व व्यापार' },
    { num: 8, title: 'अष्टम भाव (आयु / श्मशान)', lkSign: 'वृश्चिक', pakkaLord: 'मंगल / शनि', theme: 'आयु, गूढ़ विद्या, पैतृक धन व आकस्मिक घटनाएं' },
    { num: 9, title: 'नवम भाव (भाग्य / धर्म)', lkSign: 'धनु', pakkaLord: 'बृहस्पति', theme: 'भाग्य, पिता, तीर्थ यात्रा व उच्च धर्म' },
    { num: 10, title: 'दशम भाव (कर्म / राज्य)', lkSign: 'मकर', pakkaLord: 'शनि', theme: 'आजीविका, पद-प्रतिष्ठा, शासन व कर्मफल' },
    { num: 11, title: 'एकादश भाव (लाभ / आय)', lkSign: 'कुंभ', pakkaLord: 'शनि / गुरु', theme: 'आय के स्रोत, बड़े भाई, मित्र व इच्छा पूर्ति' },
    { num: 12, title: 'द्वादश भाव (व्यय / मोक्ष)', lkSign: 'मीन', pakkaLord: 'गुरु / राहु', theme: 'व्यय, शयन सुख, विदेश यात्रा व आध्यात्मिक शांति' }
  ];

  // Classic Lal Kitab Planet Remedies by Planet & Nature (Practical, Non-Ritualistic)
  var PLANET_REMEDIES = {
    Su: {
      nek: 'तांबे के पात्र से प्रातः सूर्य को अर्घ्य दें और पिता/बड़ों का सम्मान बनाए रखें।',
      manda: 'रविवार को गुड़ व गेहूं का दान करें, बहते जल में तांबे का सिक्का प्रवाहित करें और मुफ्त का सामान न लें।'
    },
    Mo: {
      nek: 'माता का आशीर्वाद लें और घर में चांदी के गिलास में जल पीने की आदत रखें।',
      manda: 'सोमवार को दूध या चावल का दान करें, चांदी का चौकोर टुकड़ा पास रखें और रात को दूध न पिएं (यदि चंद्र 6/8/12 में हो)।'
    },
    Ma: {
      nek: 'भाइयों से मधुर संबंध रखें और मंगलवार को हनुमान चालीसा का पाठ करें।',
      manda: 'मंगलवार को मीठी रोटी (गुड़ की) कुत्ते या गाय को खिलाएं, तांबे का कड़ा धारण करें और क्रोध पर नियंत्रण रखें।'
    },
    Me: {
      nek: 'कन्याओं को हरे वस्त्र/फल भेंट करें और व्यापार में ईमानदारी बनाए रखें।',
      manda: 'बुधवार को साबुत हरी मूंग भिगोकर पक्षियों को डालें, तांबे का छेद वाला सिक्का बहते जल में बहाएं और नाक छिदवाना शुभ माना जाता है।'
    },
    Ju: {
      nek: 'माथे पर केसर या हल्दी का तिलक लगाएं और बुजुर्गों व गुरुओं की सेवा करें।',
      manda: 'गुरुवार को चने की दाल व हल्दी मंदिर में अर्पित करें, पीपल के वृक्ष को जल दें और झूठी गवाही से बचें।'
    },
    Ve: {
      nek: 'स्वच्छ वस्त्र पहनें, जीवनसाथी का सम्मान करें और इत्र का प्रयोग करें।',
      manda: 'शुक्रवार को गाय को हरा चारा या ज्वार खिलाएं, दही से स्नान करें और फटे-पुराने वस्त्र घर में न रखें।'
    },
    Sa: {
      nek: 'कर्मठ रहें, श्रमिकों की सहायता करें और शनिवार को सरसों के तेल का दीपक जलाएं।',
      manda: 'शनिवार को छाया दान (कटोरी में सरसों का तेल देख कर दान) करें, कौओं को रोटी डालें और मदिरा-तामसिक भोजन से दूर रहें।'
    },
    Ra: {
      nek: 'संयुक्त परिवार में सामंजस्य रखें और इलेक्ट्रॉनिक/तकनीकी कार्यों में अनुशासन रखें।',
      manda: 'नारियल या जौ बहते जल में प्रवाहित करें, ससुराल पक्ष से मधुर संबंध रखें और सिर ढककर पूजा करें।'
    },
    Ke: {
      nek: 'गणेश जी की आराधना करें और संतान व गुरु परंपरा के प्रति निष्ठावान रहें।',
      manda: 'काले-सफेद दोरंगी कुत्ते को रोटी खिलाएं, कान में सोना पहनें और मंदिर में काला-सफेद कंबल दान करें।'
    }
  };

  // Lal Kitab Annual Varshphal House Rotation Table (Natal House 1..12 -> Annual House by Age % 12)
  var LK_VARSHAPHAL_TABLE = {
    1:  [1, 1, 7, 10, 4, 8, 9, 12, 3, 2, 5, 6],
    2:  [2, 2, 10, 4, 7, 12, 8, 9, 5, 1, 6, 3],
    3:  [3, 3, 4, 7, 10, 9, 12, 8, 6, 5, 1, 2],
    4:  [4, 4, 1, 10, 7, 6, 5, 3, 12, 9, 8, 2],
    5:  [5, 5, 2, 8, 11, 3, 6, 12, 9, 4, 10, 7],
    6:  [6, 6, 11, 2, 8, 5, 3, 12, 4, 9, 7, 10],
    7:  [7, 7, 10, 1, 4, 12, 8, 9, 2, 3, 6, 5],
    8:  [8, 8, 5, 11, 2, 1, 10, 4, 7, 6, 3, 9],
    9:  [9, 9, 6, 3, 12, 2, 11, 5, 8, 10, 4, 1],
    10: [10, 10, 1, 4, 7, 11, 5, 2, 12, 8, 9, 3],
    11: [11, 11, 8, 5, 2, 4, 1, 7, 10, 3, 12, 6],
    12: [12, 12, 9, 6, 3, 7, 4, 1, 11, 5, 2, 8]
  };

  /* ------------------------------------------------------------------------
   * 2. Searchable Hindi Totke Library + Ratna & Rudraksha Data
   * ------------------------------------------------------------------------ */
  var TOTKE_LIBRARY = Object.freeze([
    { id: 't1', cat: 'धन एवं व्यापार', title: 'तिजोरी व व्यापार वृद्धि का अचूक उपाय', desc: 'शुक्रवार को लाल कपड़े में 5 कौड़ियां, एक चांदी का सिक्का और थोड़ी केसर बांधकर तिजोरी/गल्ले में रखें।', planet: 'शुक्र / गुरु' },
    { id: 't2', cat: 'धन एवं व्यापार', title: 'अटका हुआ धन वापस पाने हेतु', desc: 'बुधवार को हरे कपड़े में साबुत मूंग बांधकर बहते जल में प्रवाहित करें और गणेश जी को दूर्वा अर्पित करें।', planet: 'बुध' },
    { id: 't3', cat: 'नौकरी व करियर', title: 'प्रमोशन व राजकाज में सफलता', desc: 'प्रतिदिन प्रातः तांबे के लोटे में जल, लाल चंदन व गुड़ डालकर सूर्य को अर्घ्य दें और गायत्री मंत्र जपें।', planet: 'सूर्य' },
    { id: 't4', cat: 'नौकरी व करियर', title: 'इंटरव्यू व कार्य सिद्धि के लिए', desc: 'घर से निकलते समय दही-शक्कर खाकर और दायाँ पैर पहले बाहर रखकर प्रस्थान करें; गुरुवार को केले के वृक्ष की पूजा करें।', planet: 'गुरु / चंद्र' },
    { id: 't5', cat: 'शनि-राहु-केतु शांति', title: 'शनि साढ़ेसाती व ढैया निवारण', desc: 'शनिवार शाम पीपल के नीचे सरसों के तेल का दीपक जलाएं व कांसे की कटोरी में तेल में चेहरा देखकर दान करें।', planet: 'शनि' },
    { id: 't6', cat: 'शनि-राहु-केतु शांति', title: 'राहु जनित भ्रम, कोर्ट-कचहरी व बाधा शांति', desc: 'शनिवार या बुधवार को 400 ग्राम जौ दूध से धोकर बहते जल में बहाएं तथा घर की दहलीज के नीचे चांदी की कील लगवाएं।', planet: 'राहु' },
    { id: 't7', cat: 'शनि-राहु-केतु शांति', title: 'केतु शांति व आकस्मिक कष्ट निवारण', desc: 'काले-सफेद दोरंगी कुत्ते को प्रतिदिन पहली रोटी खिलाएं और कानों में छोटा स्वर्ण तार/आभूषण धारण करें।', planet: 'केतु' },
    { id: 't8', cat: 'गृह क्लेश व वास्तु', title: 'घर में शांति व नकारात्मक ऊर्जा मुक्ति', desc: 'सप्ताह में दो बार पानी में समुद्री नमक व थोड़ा फिटकरी मिलाकर पोंछा लगाएं; रसोई में बैठकर भोजन करें।', planet: 'चंद्र / मंगल' },
    { id: 't9', cat: 'गृह क्लेश व वास्तु', title: 'नजर दोष व व्यवसाय सुरक्षा', desc: 'रविवार या मंगलवार को दुकान/घर के मुख्य द्वार पर 7 हरी मिर्च व नींबू लटकाएं या फिटकरी का टुकड़ा काले कपड़े में बांधें।', planet: 'मंगल / शनि' },
    { id: 't10', cat: 'विवाह व दांपत्य', title: 'शीघ्र विवाह व सुयोग्य जीवनसाथी हेतु', desc: 'गुरुवार को नहाने के पानी में एक चुटकी हल्दी डालें, पीले वस्त्र पहनें और केले के पेड़ पर चने की दाल चढ़ाएं।', planet: 'गुरु / शुक्र' },
    { id: 't11', cat: 'विवाह व दांपत्य', title: 'पति-पत्नी मधुर संबंध व गृहस्थ सुख', desc: 'शयनकक्ष में गुलाब या चमेली की सुगंध रखें, शुक्रवार को सफेद मिठाई का दान करें और बेड के नीचे कबाड़ न रखें।', planet: 'शुक्र' },
    { id: 't12', cat: 'स्वास्थ्य व संतान', title: 'दीर्घायु, स्वास्थ्य व मानसिक शांति', desc: 'सोमवार को शिवलिंग पर कच्चा दूध व जल अर्पित करें और सिरहाने तांबे के बर्तन में जल भरकर सुबह पौधे में डालें।', planet: 'चंद्र / सूर्य' },
    { id: 't13', cat: 'स्वास्थ्य व संतान', title: 'संतान सुख व विद्या प्राप्ति', desc: 'गुरुवार को बच्चों के हाथ से पीले फल या बूंदी मंदिर में बंटवाएं और केसर की पुड़िया पास रखें।', planet: 'गुरु / केतु' }
  ]);

  var RATNA_TABLE = {
    Su: { ratna: 'माणिक्य (Ruby)', ratti: '5 से 6 रत्ती', metal: 'सोना या तांबा', finger: 'अनामिका (Ring Finger)', day: 'रविवार प्रातः', mantra: 'ॐ घृणि सूर्याय नमः (108 बार)' },
    Mo: { ratna: 'मोती (Pearl)', ratti: '6 से 8 रत्ती', metal: 'चांदी (Silver)', finger: 'कनिष्ठा (Little Finger)', day: 'सोमवार प्रातः', mantra: 'ॐ सों सोमाय नमः (108 बार)' },
    Ma: { ratna: 'लाल मूंगा (Red Coral)', ratti: '6 से 8 रत्ती', metal: 'तांबा या सोना', finger: 'अनामिका (Ring Finger)', day: 'मंगलवार प्रातः', mantra: 'ॐ अं अंगारकाय नमः (108 बार)' },
    Me: { ratna: 'पन्ना (Emerald)', ratti: '5 से 7 रत्ती', metal: 'सोना या चांदी', finger: 'कनिष्ठा (Little Finger)', day: 'बुधवार प्रातः', mantra: 'ॐ बुं बुधाय नमः (108 बार)' },
    Ju: { ratna: 'पुखराज (Yellow Sapphire)', ratti: '5 से 7 रत्ती', metal: 'सोना या पंचधातु', finger: 'तर्जनी (Index Finger)', day: 'गुरुवार प्रातः', mantra: 'ॐ बृं बृहस्पतये नमः (108 बार)' },
    Ve: { ratna: 'हीरा / ओपल (Diamond / Opal)', ratti: '1 कैरेट हीरा / 7 रत्ती ओपल', metal: 'चांदी या प्लैटिनम', finger: 'मध्यमा या अनामिका', day: 'शुक्रवार प्रातः', mantra: 'ॐ शुं शुक्राय नमः (108 बार)' },
    Sa: { ratna: 'नीलम (Blue Sapphire — परीक्षण उपरांत)', ratti: '5 से 7 रत्ती', metal: 'पंचधातु या चांदी', finger: 'मध्यमा (Middle Finger)', day: 'शनिवार सायं', mantra: 'ॐ शं शनैश्चराय नमः (108 बार)' }
  };

  var RUDRAKSHA_MAP = {
    Su: { mukhi: '1 मुखी / 12 मुखी रुद्राक्ष', deity: 'भगवान शिव / सूर्य', day: 'रविवार', mantra: 'ॐ ह्रीं नमः', benefit: 'आत्मविश्वास, नेतृत्व, मान-सम्मान व हृदय स्वास्थ्य' },
    Mo: { mukhi: '2 मुखी रुद्राक्ष', deity: 'अर्धनारीश्वर', day: 'सोमवार', mantra: 'ॐ नमः', benefit: 'मन की शांति, भावनात्मक संतुलन व दांपत्य सुख' },
    Ma: { mukhi: '3 मुखी रुद्राक्ष', deity: 'अग्नि देव', day: 'मंगलवार', mantra: 'ॐ क्लीं नमः', benefit: 'साहस, ऋण मुक्ति, क्रोध नियंत्रण व ऊर्जा' },
    Me: { mukhi: '4 मुखी रुद्राक्ष', deity: 'ब्रह्मा जी', day: 'बुधवार', mantra: 'ॐ ह्रीं नमः', benefit: 'बुद्धि, वाणी, व्यापार व शिक्षा में सफलता' },
    Ju: { mukhi: '5 मुखी रुद्राक्ष', deity: 'कालाग्नि रुद्र', day: 'गुरुवार', mantra: 'ॐ ह्रीं नमः', benefit: 'ज्ञान, आध्यात्मिक उन्नति, रक्तचाप व भाग्य वृद्धि' },
    Ve: { mukhi: '6 मुखी रुद्राक्ष', deity: 'कार्तिकेय जी', day: 'शुक्रवार', mantra: 'ॐ ह्रीं हुं नमः', benefit: 'आकर्षण, वैभव, कला व दांपत्य सामंजस्य' },
    Sa: { mukhi: '7 मुखी रुद्राक्ष', deity: 'महालक्ष्मी / शनि', day: 'शनिवार', mantra: 'ॐ हुं नमः', benefit: 'धन स्थिरता, शनि पीड़ा शांति व कर्म सिद्धि' },
    Ra: { mukhi: '8 मुखी रुद्राक्ष', deity: 'भगवान गणेश', day: 'बुधवार', mantra: 'ॐ हुं नमः', benefit: 'विघ्न निवारण, राहु दोष शांति व अचानक बाधा से रक्षा' },
    Ke: { mukhi: '9 मुखी रुद्राक्ष', deity: 'माँ दुर्गा', day: 'मंगलवार', mantra: 'ॐ ह्रीं हुं नमः', benefit: 'निर्भयता, केतु शांति व आध्यात्मिक रक्षा' }
  };

  /* ------------------------------------------------------------------------
   * 3. Chart Normalization (Supports Object AND Array `planets`)
   * ------------------------------------------------------------------------ */
  function normalizeCode(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (/^(su|sun|surya|सूर्य|सूरज|रवि)$/.test(s)) return 'Su';
    if (/^(mo|moon|chandra|चंद्र|चन्द्र|चंद्रमा|चन्द्रमा)$/.test(s)) return 'Mo';
    if (/^(ma|mars|mangal|मंगल)$/.test(s)) return 'Ma';
    if (/^(me|mercury|budh|बुध)$/.test(s)) return 'Me';
    if (/^(ju|jupiter|guru|brihaspati|गुरु|बृहस्पति)$/.test(s)) return 'Ju';
    if (/^(ve|venus|shukra|शुक्र)$/.test(s)) return 'Ve';
    if (/^(sa|saturn|shani|शनि)$/.test(s)) return 'Sa';
    if (/^(ra|rahu|राहु)$/.test(s)) return 'Ra';
    if (/^(ke|ketu|केतु)$/.test(s)) return 'Ke';
    return null;
  }

  function extractChart(ctxOrChart) {
    var src = ctxOrChart || {};
    var candidate = src.chart || (src.activeChartRecord && (src.activeChartRecord.chart || src.activeChartRecord.chartData || src.activeChartRecord)) || src;
    if (!candidate || typeof candidate !== 'object') candidate = {};

    var rawLagnaSign = Number(
      (candidate.lagna && (candidate.lagna.signNum || candidate.lagna.rashiNum || candidate.lagna.sign || candidate.lagna.rashi)) ||
      candidate.lagnaSignNum ||
      candidate.lagnaRashi
    );
    if (!Number.isFinite(rawLagnaSign) && candidate.lagna) {
      var lLon = Number(candidate.lagna.longitudeDeg !== undefined ? candidate.lagna.longitudeDeg : (candidate.lagna.siderealLon !== undefined ? candidate.lagna.siderealLon : candidate.lagna.lon));
      if (Number.isFinite(lLon)) rawLagnaSign = Math.floor(((lLon % 360) + 360) % 360 / 30) + 1;
    }
    var lagnaSignNum = Math.floor(rawLagnaSign);
    if (!Number.isFinite(lagnaSignNum) || lagnaSignNum < 1 || lagnaSignNum > 12) lagnaSignNum = 1;

    var planetsObj = {};
    var rawPlanets = candidate.planets || src.planets || {};

    if (Array.isArray(rawPlanets)) {
      for (var i = 0; i < rawPlanets.length; i++) {
        var item = rawPlanets[i];
        if (!item) continue;
        var code = normalizeCode(item.planetCode || item.code || item.id || item.nameEn || item.name);
        if (code) planetsObj[code] = item;
      }
    } else if (rawPlanets && typeof rawPlanets === 'object') {
      var keys = Object.keys(rawPlanets);
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        var val = rawPlanets[key];
        if (!val) continue;
        var c2 = normalizeCode(val.planetCode || val.code || key || val.nameEn || val.name);
        if (c2) planetsObj[c2] = val;
      }
    }

    // Extract metadata
    var meta = candidate.meta || src.meta || {};
    var name = meta.name || candidate.name || (src.activeChartRecord && (src.activeChartRecord.display_name || src.activeChartRecord.name)) || 'जातक कुंडली';
    var birthDate = meta.birthDate || meta.dob || candidate.birthDate || (src.activeChartRecord && src.activeChartRecord.birth_date) || '1995-01-01';

    var normPlanets = {};
    PLANET_CODES.forEach(function (c) {
      var p = planetsObj[c];
      if (!p) return;
      var signNum = Math.floor(Number(p.signNum || p.rashiNum || p.sign));
      if (!Number.isFinite(signNum) || signNum < 1 || signNum > 12) {
        var lon = Number(p.siderealLon !== undefined ? p.siderealLon : (p.longitudeDeg !== undefined ? p.longitudeDeg : (p.lon !== undefined ? p.lon : p.longitude)));
        if (Number.isFinite(lon)) signNum = (Math.floor(((lon % 360) + 360) % 360 / 30) % 12) + 1;
      }
      var houseNum = Math.floor(Number(p.houseNumber || p.houseNum || p.house || p.bhav || p.bhavNum));
      if (!Number.isFinite(houseNum) || houseNum < 1 || houseNum > 12) {
        houseNum = (Number.isFinite(signNum) && signNum >= 1 && signNum <= 12) ? (((signNum - lagnaSignNum + 12) % 12) + 1) : 1;
      }
      normPlanets[c] = {
        code: c,
        nameHi: PLANET_META[c].hi,
        nameEn: PLANET_META[c].en,
        houseNumber: houseNum,
        signNum: Number.isFinite(signNum) ? signNum : (((lagnaSignNum + houseNum - 2) % 12) + 1),
        degree: Number.isFinite(Number(p.degInSign)) ? Number(p.degInSign) : (Number.isFinite(Number(p.degree)) ? Number(p.degree) : null)
      };
    });

    return {
      hasData: Object.keys(normPlanets).length > 0,
      name: name,
      birthDate: String(birthDate).slice(0, 10),
      lagnaSignNum: lagnaSignNum,
      lagnaRashi: RASHIS[lagnaSignNum],
      planets: normPlanets
    };
  }

  /* ------------------------------------------------------------------------
   * 4. Lal Kitab Core Evaluator (Houses, Soya/Andha, 5-Rina, Varshphal, Ratna)
   * ------------------------------------------------------------------------ */
  function evaluateLalKitab(ctxOrChart, varshphalYear) {
    var ch = extractChart(ctxOrChart);
    var yearNum = parseInt(varshphalYear, 10) || new Date().getFullYear();

    // Group planets by natal house 1..12
    var houses = [];
    var houseMap = {};
    for (var h = 1; h <= 12; h++) houseMap[h] = [];

    PLANET_CODES.forEach(function (c) {
      var p = ch.planets[c];
      if (p) houseMap[p.houseNumber].push(p);
    });

    // Andha Kundli check (Classical LK: House 10 empty OR 2+ malefics/Sun+Saturn in H4/H10 blocking vision)
    var h10Empty = houseMap[10].length === 0;
    var h4HasSunAndSat = Boolean(ch.planets.Su && ch.planets.Su.houseNumber === 4 && ch.planets.Sa && ch.planets.Sa.houseNumber === 4);
    var isAndhaKundli = h10Empty || h4HasSunAndSat;

    var planetRows = PLANET_CODES.map(function (c) {
      var meta = PLANET_META[c];
      var p = ch.planets[c];
      if (!p) {
        return {
          code: c,
          nameHi: meta.hi,
          icon: meta.icon,
          houseNumber: null,
          present: false
        };
      }
      var h = p.houseNumber;
      var oppH = ((h + 5) % 12) + 1;
      var oppOccupied = houseMap[oppH].length > 0;
      var isPakka = meta.pakka.indexOf(h) !== -1;
      var isUcch = meta.ucch.indexOf(h) !== -1;
      var isNeech = meta.neech.indexOf(h) !== -1;
      var isNek = meta.goodHouses.indexOf(h) !== -1;
      var isSoya = !oppOccupied && !isPakka;
      // Andha Graha: planet in H10 when H4 is blind/afflicted, or Saturn/Sun in H4/H10 without Moon support
      var isAndha = (h === 10 && houseMap[4].length === 0 && !isPakka) || (c === 'Sa' && h === 4) || (c === 'Su' && h === 10 && !oppOccupied);

      var statusLabel = isUcch ? 'उच्च (अति शुभ)' : (isNeech ? 'नीच (सावधानी)' : (isPakka ? 'पक्का घर' : (isNek ? 'नेक / शुभ' : 'मंदा / अशुभ')));
      var remedy = (isNek && !isNeech) ? PLANET_REMEDIES[c].nek : PLANET_REMEDIES[c].manda;

      return {
        code: c,
        nameHi: meta.hi,
        nameEn: meta.en,
        icon: meta.icon,
        houseNumber: h,
        lkRashiHi: RASHIS[h].hi,
        vedicRashiHi: RASHIS[p.signNum] ? RASHIS[p.signNum].hi : '—',
        pakkaText: meta.pakka.map(function (x) { return 'भाव ' + x; }).join(', '),
        isPakka: isPakka,
        isUcch: isUcch,
        isNeech: isNeech,
        isNek: isNek,
        isSoya: isSoya,
        isAndha: isAndha,
        statusLabel: statusLabel,
        remedy: remedy,
        present: true
      };
    });

    for (var i = 1; i <= 12; i++) {
      var occ = houseMap[i].map(function (p) {
        return planetRows.find(function (r) { return r.code === p.code; });
      }).filter(Boolean);
      var hMeta = HOUSE_META[i];
      var isHouseSleeping = occ.length > 0 && occ.every(function (r) { return r.isSoya; });
      houses.push({
        num: i,
        title: hMeta.title,
        lkSign: hMeta.lkSign,
        pakkaLord: hMeta.pakkaLord,
        theme: hMeta.theme,
        occupants: occ,
        isHouseSleeping: isHouseSleeping
      });
    }

    // 5-Rina (पंच ऋण) Evaluation per Lal Kitab
    var pMap = ch.planets;
    var hasPitraRina = Boolean(
      (pMap.Ju && [2, 5, 9, 12].indexOf(pMap.Ju.houseNumber) !== -1 && (
        (pMap.Ve && [2, 5, 9, 12].indexOf(pMap.Ve.houseNumber) !== -1) ||
        (pMap.Me && [2, 5, 9, 12].indexOf(pMap.Me.houseNumber) !== -1) ||
        (pMap.Ra && [2, 5, 9, 12].indexOf(pMap.Ra.houseNumber) !== -1)
      )) ||
      (pMap.Su && pMap.Ra && pMap.Su.houseNumber === pMap.Ra.houseNumber) ||
      (pMap.Su && [6, 8, 12].indexOf(pMap.Su.houseNumber) !== -1)
    );
    var hasMatriRina = Boolean(
      (pMap.Ke && pMap.Ke.houseNumber === 4) ||
      (pMap.Mo && pMap.Ra && pMap.Mo.houseNumber === pMap.Ra.houseNumber) ||
      (pMap.Mo && [6, 8, 12].indexOf(pMap.Mo.houseNumber) !== -1)
    );
    var hasStriRina = Boolean(
      (pMap.Su && [2, 7].indexOf(pMap.Su.houseNumber) !== -1) ||
      (pMap.Mo && [2, 7].indexOf(pMap.Mo.houseNumber) !== -1) ||
      (pMap.Ra && pMap.Ra.houseNumber === 7) ||
      (pMap.Ve && [1, 6, 9].indexOf(pMap.Ve.houseNumber) !== -1)
    );
    var hasBhaiRina = Boolean(
      (pMap.Ma && [1, 4, 8].indexOf(pMap.Ma.houseNumber) !== -1) ||
      (pMap.Me && pMap.Ke && [3, 8].indexOf(pMap.Me.houseNumber) !== -1) ||
      (pMap.Ma && pMap.Ra && pMap.Ma.houseNumber === pMap.Ra.houseNumber)
    );
    var hasDevRina = Boolean(
      (pMap.Ju && [5, 9, 12].indexOf(pMap.Ju.houseNumber) !== -1 && (pMap.Ra && [5, 9, 12].indexOf(pMap.Ra.houseNumber) !== -1)) ||
      (pMap.Ju && [6, 8, 10].indexOf(pMap.Ju.houseNumber) !== -1) ||
      (pMap.Ke && [5, 9].indexOf(pMap.Ke.houseNumber) !== -1)
    );

    var rinas = [
      {
        id: 'pitra',
        name: 'पितृ ऋण (Pitra Rina)',
        active: hasPitraRina,
        trigger: 'गुरु के पक्के घरों (2, 5, 9, 12) में शत्रु ग्रह या सूर्य-राहु युति / सूर्य त्रिक भाव में।',
        remedy: 'रक्त संबंधी परिवार के प्रत्येक सदस्य से समान सिक्के एकत्र कर मंदिर में अर्पित करें व बुजुर्गों की सेवा करें।'
      },
      {
        id: 'matri',
        name: 'मातृ ऋण (Matri Rina)',
        active: hasMatriRina,
        trigger: 'भाव 4 में केतु अथवा चंद्र-राहु युति या चंद्र की 6/8/12 भाव में कमज़ोर स्थिति।',
        remedy: 'परिवार के सदस्यों से चांदी के सिक्के लेकर एक साथ बहते जल में प्रवाहित करें व माता के चरण स्पर्श करें।'
      },
      {
        id: 'stri',
        name: 'स्त्री ऋण (Stri Rina)',
        active: hasStriRina,
        trigger: 'भाव 2 या 7 में सूर्य/चंद्र/राहु का प्रभाव अथवा शुक्र का 1, 6, 9 भाव में मंदा होना।',
        remedy: 'परिवार से कौड़ियां या जौ एकत्र कर बहते जल में प्रवाहित करें तथा जीवनसाथी व कन्याओं का सम्मान करें।'
      },
      {
        id: 'bhai',
        name: 'भाई ऋण (Bhai Rina)',
        active: hasBhaiRina,
        trigger: 'मंगल 1, 4, 8 भाव में पीड़ित अथवा मंगल-राहु युति या बुध-केतु का 3/8 भाव में प्रभाव।',
        remedy: 'भाइयों के सहयोग से दूध व चावल मंदिर में दान करें और मीठी रोटी (गुड़) बांटें।'
      },
      {
        id: 'dev',
        name: 'देव ऋण (Dev Rina)',
        active: hasDevRina,
        trigger: 'भाव 5, 9, 12 में गुरु-राहु संयोग या केतु की स्थिति, अथवा गुरु नीच/त्रिक भाव में।',
        remedy: 'परिवार के प्रत्येक सदस्य से नारियल या पीले फल एकत्र कर किसी धर्मस्थल में अर्पित करें व पीपल सेवा करें।'
      }
    ];

    // Varshphal (2025..2030) Calculation: Muntha, Varshesh, Panchadhikari, LK Annual Rotation
    var birthYear = parseInt(String(ch.birthDate || '1995').slice(0, 4), 10) || 1995;
    var completedYears = Math.max(0, yearNum - birthYear);
    var runningYear = completedYears + 1;
    var ageMod = completedYears % 12;

    // Muntha house = ((LagnaSign? No, Muntha moves 1 house per completed year from Birth Lagna House 1))
    var munthaHouse = (completedYears % 12) + 1;
    var munthaSignNum = ((ch.lagnaSignNum - 1 + (munthaHouse - 1)) % 12) + 1;
    var munthaSign = RASHIS[munthaSignNum];
    var muntheshCode = munthaSign.lord;

    // Panchadhikari (5 Annual Lords)
    var lagnaLordCode = ch.lagnaRashi.lord;
    var varshLagnaSignNum = ((ch.lagnaSignNum - 1 + ((runningYear * 3) % 12)) % 12) + 1;
    var varshLagnaSign = RASHIS[varshLagnaSignNum];
    var varshLagnaLordCode = varshLagnaSign.lord;

    // Tri-rashi pati (based on varshLagnaSignNum) & Din-ratri pati (Sun/Moon by birth year parity)
    var triRashiMap = {
      1: 'Su', 5: 'Su', 9: 'Su',
      2: 'Mo', 6: 'Mo', 10: 'Mo',
      3: 'Sa', 7: 'Sa', 11: 'Sa',
      4: 'Ma', 8: 'Ma', 12: 'Ma'
    };
    var triRashiLordCode = triRashiMap[varshLagnaSignNum] || 'Ju';
    var dinRatriLordCode = (yearNum % 2 === 0) ? 'Su' : 'Mo';

    // Varshesh (Year Lord) — Strongest among Panchadhikari with classical preference to Munthesh / Varsh Lagnesh / Ju
    var varsheshCode = [muntheshCode, varshLagnaLordCode, lagnaLordCode].indexOf('Ju') !== -1
      ? 'Ju'
      : ([1, 4, 5, 7, 9, 10, 11].indexOf(munthaHouse) !== -1 ? muntheshCode : varshLagnaLordCode);

    var panchadhikari = [
      { role: 'मुंथेश (Muntha Lord)', planet: PLANET_META[muntheshCode].hi, detail: 'मुंथा भाव ' + munthaHouse + ' (' + munthaSign.hi + ')' },
      { role: 'जन्म लग्नेश (Janma Lagna Lord)', planet: PLANET_META[lagnaLordCode].hi, detail: 'जन्म लग्न ' + ch.lagnaRashi.hi },
      { role: 'वर्ष लग्नेश (Varsh Lagna Lord)', planet: PLANET_META[varshLagnaLordCode].hi, detail: 'वर्ष लग्न ' + varshLagnaSign.hi },
      { role: 'त्रिराशि पति (Tri-Rashi Pati)', planet: PLANET_META[triRashiLordCode].hi, detail: 'वार्षिक तत्व स्वामी' },
      { role: 'दिन-रात्रि पति (Din-Ratri Pati)', planet: PLANET_META[dinRatriLordCode].hi, detail: 'वर्ष प्रवेश काल स्वामी' }
    ];

    var varshphalPlanets = PLANET_CODES.map(function (c) {
      var p = ch.planets[c];
      if (!p) return null;
      var natalH = p.houseNumber;
      var annualH = (LK_VARSHAPHAL_TABLE[natalH] && LK_VARSHAPHAL_TABLE[natalH][ageMod]) || natalH;
      var annualNek = PLANET_META[c].goodHouses.indexOf(annualH) !== -1;
      return {
        code: c,
        nameHi: PLANET_META[c].hi,
        icon: PLANET_META[c].icon,
        natalHouse: natalH,
        annualHouse: annualH,
        annualRashiHi: RASHIS[annualH].hi,
        isNek: annualNek,
        remedy: annualNek ? PLANET_REMEDIES[c].nek : PLANET_REMEDIES[c].manda
      };
    }).filter(Boolean);

    var munthaVerdict = [1, 2, 3, 5, 9, 10, 11].indexOf(munthaHouse) !== -1
      ? 'मुंथा ' + munthaHouse + 'वें भाव (' + munthaSign.hi + ') में अति शुभ है — वर्ष ' + yearNum + ' में उन्नति, धन व सम्मान के प्रबल योग।'
      : ([4, 6, 8, 12].indexOf(munthaHouse) !== -1
        ? 'मुंथा ' + munthaHouse + 'वें भाव (' + munthaSign.hi + ') में संवेदनशील है — स्वास्थ्य, खर्च व निर्णयों में संयम रखें।'
        : 'मुंथा ' + munthaHouse + 'वें भाव (' + munthaSign.hi + ') में मध्यम फलदायी है — निरंतर प्रयास से शुभ परिणाम मिलेंगे।');

    // Ratna & Rudraksha Recommendations based on Lagna + Trikona Lords (1st, 5th, 9th)
    var trikonaSigns = [
      ch.lagnaSignNum,
      ((ch.lagnaSignNum + 3) % 12) + 1,
      ((ch.lagnaSignNum + 7) % 12) + 1
    ];
    var gemRecommendations = [];
    var seenGem = {};
    var labels = ['जीवन रत्न (लग्नेश)', 'विद्या/संतान रत्न (पंचमेश)', 'भाग्य रत्न (नवमेश)'];
    trikonaSigns.forEach(function (sNum, idx) {
      var lord = RASHIS[sNum].lord;
      if (seenGem[lord] || !RATNA_TABLE[lord]) return;
      seenGem[lord] = true;
      var g = RATNA_TABLE[lord];
      gemRecommendations.push({
        role: labels[idx],
        planetHi: PLANET_META[lord].hi,
        ratna: g.ratna,
        ratti: g.ratti,
        metal: g.metal,
        finger: g.finger,
        day: g.day,
        mantra: g.mantra
      });
    });

    // Rudraksha: Lagna Lord + Moon Lord + weakest/manda planet
    var rudraList = [];
    var seenRudra = {};
    var addRudra = function (code, reason) {
      if (!code || seenRudra[code] || !RUDRAKSHA_MAP[code]) return;
      seenRudra[code] = true;
      rudraList.push(Object.assign({ planetHi: PLANET_META[code].hi, reason: reason }, RUDRAKSHA_MAP[code]));
    };
    addRudra(lagnaLordCode, 'लग्नेश बल एवं व्यक्तित्व रक्षा हेतु');
    if (ch.planets.Mo) addRudra('Mo', 'चंद्र व मानसिक शांति हेतु');
    planetRows.forEach(function (r) {
      if (r.present && (!r.isNek || r.isNeech) && rudraList.length < 4) {
        addRudra(r.code, r.nameHi + ' (' + r.houseNumber + 'वां भाव) के मंदा प्रभाव की शांति हेतु');
      }
    });

    return {
      chart: ch,
      year: yearNum,
      runningYear: runningYear,
      completedYears: completedYears,
      isAndhaKundli: isAndhaKundli,
      houses: houses,
      planetRows: planetRows,
      rinas: rinas,
      varshphal: {
        year: yearNum,
        munthaHouse: munthaHouse,
        munthaSign: munthaSign,
        muntheshHi: PLANET_META[muntheshCode].hi,
        varsheshHi: PLANET_META[varsheshCode].hi,
        panchadhikari: panchadhikari,
        munthaVerdict: munthaVerdict,
        planets: varshphalPlanets
      },
      gems: gemRecommendations,
      rudraksha: rudraList
    };
  }

  /* ------------------------------------------------------------------------
   * 5. Stylesheet (Saffron / Kumkum / Sandal Theme Compatible)
   * ------------------------------------------------------------------------ */
  function getLalKitabStyles() {
    return [
      '.tsj-lk-root{color:var(--ink-primary,#2B211C);font-family:"Noto Sans Devanagari","Segoe UI",system-ui,sans-serif;display:flex;flex-direction:column;gap:14px;width:100%;box-sizing:border-box}',
      '.tsj-lk-root *{box-sizing:border-box}',
      '.tsj-lk-header{background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-top:4px solid var(--kumkum,#7A1E1E);border-radius:14px;padding:14px 18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}',
      '.tsj-lk-title{margin:0;font-size:19px;font-weight:800;color:var(--kumkum,#7A1E1E)}',
      '.tsj-lk-sub{margin:3px 0 0;font-size:12.5px;color:var(--ink-muted,#6E5D53)}',
      '.tsj-lk-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
      '.tsj-lk-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:9px;border:1px solid var(--border-sandal,#E4D7C1);background:var(--surface-2,var(--bg-subtle,#F5EFE6));color:var(--ink-primary,#2B211C);font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}',
      '.tsj-lk-btn-primary{background:var(--kumkum,#7A1E1E);border-color:var(--kumkum,#7A1E1E);color:#FFFDF9}',
      '.tsj-lk-tabs{display:flex;flex-wrap:wrap;gap:6px;background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-radius:12px;padding:6px}',
      '.tsj-lk-tab{flex:1 1 180px;padding:9px 14px;border-radius:9px;border:1px solid transparent;background:transparent;color:var(--ink-primary,#2B211C);font-size:13.5px;font-weight:700;cursor:pointer;text-align:left;font-family:inherit}',
      '.tsj-lk-tab.is-active{background:var(--kumkum,#7A1E1E);color:#FFFDF9}',
      '.tsj-lk-card{background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}',
      '.tsj-lk-card-hdr{padding:11px 16px;background:var(--surface-2,var(--bg-subtle,#F5EFE6));border-bottom:1px solid var(--border-sandal,#E4D7C1);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
      '.tsj-lk-card-hdr h3{margin:0;font-size:15px;font-weight:800;color:var(--kumkum,#7A1E1E)}',
      '.tsj-lk-card-body{padding:14px 16px;display:flex;flex-direction:column;gap:12px}',
      '.tsj-lk-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px}',
      '.tsj-lk-grid-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}',
      '.tsj-lk-house-card{border:1px solid var(--border-sandal,#E4D7C1);border-radius:11px;padding:11px 13px;background:var(--surface-2,var(--bg-subtle,#F5EFE6));display:flex;flex-direction:column;gap:6px}',
      '.tsj-lk-badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap}',
      '.tsj-lk-badge-ok{background:var(--shubh-bg,#E7F6EC);color:var(--shubh-fg,#1E6B3A)}',
      '.tsj-lk-badge-warn{background:var(--tsj-warn-bg,#FEF5E4);color:var(--tsj-warn-fg,#8C5A08)}',
      '.tsj-lk-badge-bad{background:var(--varjit-bg,#FDECEC);color:var(--varjit-fg,#9E1C1C)}',
      '.tsj-lk-table-wrap{overflow-x:auto}',
      '.tsj-lk-table{width:100%;border-collapse:collapse;font-size:12.5px}',
      '.tsj-lk-table th,.tsj-lk-table td{padding:8px 10px;border-bottom:1px solid var(--border-sandal,#E4D7C1);text-align:left;vertical-align:top}',
      '.tsj-lk-table th{background:var(--surface-2,var(--bg-subtle,#F5EFE6));color:var(--ink-muted,#6E5D53);font-weight:700}',
      '.tsj-lk-input,.tsj-lk-select{padding:8px 11px;border-radius:8px;border:1px solid var(--border-sandal,#E4D7C1);background:var(--bg-card,#FFFDF9);color:var(--ink-primary,#2B211C);font-size:13px;font-family:inherit}',
      '.tsj-lk-toast{padding:9px 14px;border-radius:9px;background:var(--shubh-bg,#E7F6EC);color:var(--shubh-fg,#1E6B3A);font-size:12.5px;font-weight:700}',
      '.tsj-lk-rule{padding:10px 12px;border-radius:9px;background:var(--surface-2,var(--bg-subtle,#F5EFE6));border-left:4px solid var(--kesari,#D96B16);font-size:12.5px;line-height:1.5}'
    ].join('\n');
  }

  function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = getLalKitabStyles();
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------------------
   * 6. Tab Renderers
   * ------------------------------------------------------------------------ */
  function renderTab1Kundli(ev) {
    var housesHtml = ev.houses.map(function (h) {
      var occHtml = h.occupants.length
        ? h.occupants.map(function (o) {
            var tags = [];
            if (o.isPakka) tags.push('<span class="tsj-lk-badge tsj-lk-badge-ok">पक्का घर</span>');
            if (o.isUcch) tags.push('<span class="tsj-lk-badge tsj-lk-badge-ok">उच्च</span>');
            if (o.isNeech) tags.push('<span class="tsj-lk-badge tsj-lk-badge-bad">नीच</span>');
            if (o.isSoya) tags.push('<span class="tsj-lk-badge tsj-lk-badge-warn">सोया ग्रह</span>');
            if (o.isAndha) tags.push('<span class="tsj-lk-badge tsj-lk-badge-bad">अंधा ग्रह</span>');
            return (
              '<div style="padding:6px 8px;border-radius:8px;background:var(--bg-card,#FFFDF9);border:1px solid var(--border-sandal,#E4D7C1);display:flex;flex-direction:column;gap:4px">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap">' +
                  '<strong>' + esc(o.icon + ' ' + o.nameHi) + ' (' + esc(o.vedicRashiHi) + ')</strong>' +
                  '<span class="tsj-lk-badge ' + (o.isNek && !o.isNeech ? 'tsj-lk-badge-ok' : 'tsj-lk-badge-bad') + '">' + esc(o.statusLabel) + '</span>' +
                '</div>' +
                (tags.length ? '<div style="display:flex;flex-wrap:wrap;gap:4px">' + tags.join('') + '</div>' : '') +
                '<div style="font-size:11.5px;color:var(--ink-muted,#6E5D53)"><strong>उपाय:</strong> ' + esc(o.remedy) + '</div>' +
              '</div>'
            );
          }).join('')
        : '<div style="font-size:12px;color:var(--ink-muted,#6E5D53)">यह भाव रिक्त है (लाल किताब राशि: ' + esc(h.lkSign) + ')</div>';

      return (
        '<div class="tsj-lk-house-card">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">' +
            '<strong style="color:var(--kumkum,#7A1E1E);font-size:13.5px">' + esc(h.title) + '</strong>' +
            (h.isHouseSleeping ? '<span class="tsj-lk-badge tsj-lk-badge-warn">सोया भाव</span>' : '') +
          '</div>' +
          '<div style="font-size:11.5px;color:var(--ink-muted,#6E5D53)">पक्का कारक: <strong>' + esc(h.pakkaLord) + '</strong> · ' + esc(h.theme) + '</div>' +
          occHtml +
        '</div>'
      );
    }).join('');

    var rinaRows = ev.rinas.map(function (r) {
      return (
        '<tr>' +
          '<td><strong>' + esc(r.name) + '</strong></td>' +
          '<td><span class="tsj-lk-badge ' + (r.active ? 'tsj-lk-badge-bad' : 'tsj-lk-badge-ok') + '">' + (r.active ? 'ऋण विद्यमान' : 'ऋण मुक्त') + '</span></td>' +
          '<td>' + esc(r.trigger) + '</td>' +
          '<td>' + esc(r.remedy) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="tsj-lk-rule">' +
        '<strong>कुंडली स्थिति:</strong> ' + (ev.isAndhaKundli
          ? '⚠️ दशम भाव रिक्त/प्रभावित होने से आंशिक <strong>अंधा कुंडली</strong> योग बनता है — कर्म क्षेत्र में पारदर्शिता व शनि-सूर्य के व्यावहारिक उपाय लाभकारी रहेंगे।'
          : '✅ दशम भाव सक्रिय है — कुंडली की दृष्टि (नेत्र) जागृत अवस्था में है।') +
      '</div>' +
      '<section class="tsj-lk-card">' +
        '<div class="tsj-lk-card-hdr"><h3>📕 1–12 भाव लाल किताब विश्लेषण (पक्का घर · उच्च/नीच · सोया/अंधा ग्रह)</h3></div>' +
        '<div class="tsj-lk-card-body"><div class="tsj-lk-grid-3">' + housesHtml + '</div></div>' +
      '</section>' +
      '<section class="tsj-lk-card">' +
        '<div class="tsj-lk-card-hdr"><h3>⚖️ पंच ऋण विश्लेषण (पितृ, मातृ, स्त्री, भाई, देव ऋण)</h3></div>' +
        '<div class="tsj-lk-table-wrap"><table class="tsj-lk-table">' +
          '<thead><tr><th>ऋण प्रकार</th><th>स्थिति</th><th>शास्त्रीय कारण</th><th>लाल किताब उपाय</th></tr></thead>' +
          '<tbody>' + rinaRows + '</tbody>' +
        '</table></div>' +
      '</section>'
    );
  }

  function renderTab2Varshphal(ev, st) {
    var vp = ev.varshphal;
    var years = [2025, 2026, 2027, 2028, 2029, 2030];
    var yearOpts = years.map(function (y) {
      return '<option value="' + y + '"' + (y === st.varshphalYear ? ' selected' : '') + '>वर्ष ' + y + ' (आयु वर्ष ' + (Math.max(1, y - (parseInt(String(ev.chart.birthDate).slice(0, 4), 10) || 1995) + 1)) + ')</option>';
    }).join('');

    var panchHtml = vp.panchadhikari.map(function (p) {
      return (
        '<div class="tsj-lk-house-card">' +
          '<span style="font-size:11.5px;color:var(--ink-muted,#6E5D53);font-weight:700">' + esc(p.role) + '</span>' +
          '<strong style="font-size:15px;color:var(--kumkum,#7A1E1E)">' + esc(p.planet) + '</strong>' +
          '<span style="font-size:11.5px">' + esc(p.detail) + '</span>' +
        '</div>'
      );
    }).join('');

    var vpRows = vp.planets.map(function (pl) {
      return (
        '<tr>' +
          '<td><strong>' + esc(pl.icon + ' ' + pl.nameHi) + '</strong></td>' +
          '<td>भाव ' + esc(pl.natalHouse) + '</td>' +
          '<td><strong>भाव ' + esc(pl.annualHouse) + '</strong> (' + esc(pl.annualRashiHi) + ')</td>' +
          '<td><span class="tsj-lk-badge ' + (pl.isNek ? 'tsj-lk-badge-ok' : 'tsj-lk-badge-bad') + '">' + (pl.isNek ? 'शुभ / नेक' : 'सावधानी / मंदा') + '</span></td>' +
          '<td>' + esc(pl.remedy) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<section class="tsj-lk-card">' +
        '<div class="tsj-lk-card-hdr">' +
          '<h3>📅 वार्षिक वर्षफल (Annual Varshphal — ' + esc(vp.year) + ')</h3>' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<label style="font-size:12.5px;font-weight:700">वर्ष चुनें:</label>' +
            '<select class="tsj-lk-select" data-lk-control="varshphal-year" aria-label="वर्षफल वर्ष चुनें">' + yearOpts + '</select>' +
          '</div>' +
        '</div>' +
        '<div class="tsj-lk-card-body">' +
          '<div class="tsj-lk-grid-3">' +
            '<div class="tsj-lk-house-card"><span style="font-size:11.5px;color:var(--ink-muted,#6E5D53)">मुंथा स्थान व मुंथेश</span><strong style="font-size:16px;color:var(--kumkum,#7A1E1E)">भाव ' + esc(vp.munthaHouse) + ' (' + esc(vp.munthaSign.hi) + ') · ' + esc(vp.muntheshHi) + '</strong></div>' +
            '<div class="tsj-lk-house-card"><span style="font-size:11.5px;color:var(--ink-muted,#6E5D53)">वर्षेश (Year Lord)</span><strong style="font-size:16px;color:var(--kumkum,#7A1E1E)">' + esc(vp.varsheshHi) + '</strong></div>' +
            '<div class="tsj-lk-house-card"><span style="font-size:11.5px;color:var(--ink-muted,#6E5D53)">चलित आयु वर्ष</span><strong style="font-size:16px;color:var(--kumkum,#7A1E1E)">' + esc(ev.runningYear) + 'वां वर्ष</strong></div>' +
          '</div>' +
          '<div class="tsj-lk-rule"><strong>वार्षिक फलकथन:</strong> ' + esc(vp.munthaVerdict) + '</div>' +
          '<div><strong style="font-size:13px;color:var(--kumkum,#7A1E1E)">पंचाधिकारी सारांश (Panchadhikari)</strong></div>' +
          '<div class="tsj-lk-grid-3">' + panchHtml + '</div>' +
        '</div>' +
      '</section>' +
      '<section class="tsj-lk-card">' +
        '<div class="tsj-lk-card-hdr"><h3>🔄 वर्षफल ग्रह चक्र एवं वार्षिक उपाय (' + esc(vp.year) + ')</h3></div>' +
        '<div class="tsj-lk-table-wrap"><table class="tsj-lk-table">' +
          '<thead><tr><th>ग्रह</th><th>जन्म भाव</th><th>वर्षफल भाव</th><th>प्रभाव</th><th>वार्षिक उपाय</th></tr></thead>' +
          '<tbody>' + vpRows + '</tbody>' +
        '</table></div>' +
      '</section>'
    );
  }

  function renderTab3TotkeRatna(ev, st) {
    var q = String(st.totkeQuery || '').trim().toLowerCase();
    var filteredTotke = TOTKE_LIBRARY.filter(function (t) {
      if (!q) return true;
      return (t.title + ' ' + t.cat + ' ' + t.desc + ' ' + t.planet).toLowerCase().indexOf(q) !== -1;
    });

    var totkeHtml = filteredTotke.length
      ? filteredTotke.map(function (t) {
          return (
            '<div class="tsj-lk-house-card">' +
              '<div style="display:flex;justify-content:space-between;gap:6px;align-items:center">' +
                '<span class="tsj-lk-badge tsj-lk-badge-warn">' + esc(t.cat) + '</span>' +
                '<span style="font-size:11px;font-weight:700;color:var(--kumkum,#7A1E1E)">' + esc(t.planet) + '</span>' +
              '</div>' +
              '<strong style="font-size:13.5px">' + esc(t.title) + '</strong>' +
              '<div style="font-size:12px;line-height:1.5">' + esc(t.desc) + '</div>' +
            '</div>'
          );
        }).join('')
      : '<div style="font-size:13px;color:var(--ink-muted,#6E5D53)">कोई टोटका नहीं मिला — कृपया अन्य शब्द खोजें (जैसे: धन, विवाह, राहु, शनि, नौकरी)।</div>';

    var gemRows = ev.gems.map(function (g) {
      return (
        '<tr>' +
          '<td><strong>' + esc(g.role) + '</strong><br><span style="font-size:11px;color:var(--ink-muted,#6E5D53)">स्वामी: ' + esc(g.planetHi) + '</span></td>' +
          '<td><strong>' + esc(g.ratna) + '</strong></td>' +
          '<td>' + esc(g.ratti) + '</td>' +
          '<td>' + esc(g.metal) + '</td>' +
          '<td>' + esc(g.finger) + '</td>' +
          '<td>' + esc(g.day) + '</td>' +
          '<td>' + esc(g.mantra) + '</td>' +
        '</tr>'
      );
    }).join('');

    var rudraHtml = ev.rudraksha.map(function (ru) {
      return (
        '<div class="tsj-lk-house-card">' +
          '<strong style="font-size:14px;color:var(--kumkum,#7A1E1E)">📿 ' + esc(ru.mukhi) + '</strong>' +
          '<div style="font-size:12px"><strong>हेतु:</strong> ' + esc(ru.reason) + '</div>' +
          '<div style="font-size:12px"><strong>अधिष्ठाता:</strong> ' + esc(ru.deity) + ' · <strong>वार:</strong> ' + esc(ru.day) + '</div>' +
          '<div style="font-size:12px"><strong>मंत्र:</strong> ' + esc(ru.mantra) + '</div>' +
          '<div style="font-size:11.5px;color:var(--ink-muted,#6E5D53)">' + esc(ru.benefit) + '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="tsj-lk-card">' +
        '<div class="tsj-lk-card-hdr">' +
          '<h3>🔮 संपूर्ण लाल किताब टोटके व उपाय संग्रह</h3>' +
          '<input type="text" class="tsj-lk-input" data-lk-control="totke-search" value="' + esc(st.totkeQuery || '') + '" placeholder="टोटके खोजें (धन, विवाह, राहु, शनि, नौकरी)..." aria-label="टोटके खोजें" style="min-width:240px">' +
        '</div>' +
        '<div class="tsj-lk-card-body"><div class="tsj-lk-grid-3">' + totkeHtml + '</div></div>' +
      '</section>' +
      '<section class="tsj-lk-card">' +
        '<div class="tsj-lk-card-hdr"><h3>💎 कुंडली आधारित रत्न परामर्श (लग्न: ' + esc(ev.chart.lagnaRashi.hi) + ')</h3></div>' +
        '<div class="tsj-lk-table-wrap"><table class="tsj-lk-table">' +
          '<thead><tr><th>योगकारक स्थान</th><th>रत्न</th><th>रत्ती</th><th>धातु</th><th>उंगली</th><th>वार</th><th>मंत्र</th></tr></thead>' +
          '<tbody>' + gemRows + '</tbody>' +
        '</table></div>' +
      '</section>' +
      '<section class="tsj-lk-card">' +
        '<div class="tsj-lk-card-hdr"><h3>📿 कुंडली आधारित रुद्राक्ष गाइड</h3></div>' +
        '<div class="tsj-lk-card-body"><div class="tsj-lk-grid-3">' + rudraHtml + '</div></div>' +
      '</section>'
    );
  }

  function buildLalKitabReportHtml(ev) {
    var rinaItems = ev.rinas.map(function (r) {
      return '<li><strong>' + esc(r.name) + ' (' + (r.active ? 'विद्यमान' : 'मुक्त') + '):</strong> ' + esc(r.remedy) + '</li>';
    }).join('');
    var gemItems = ev.gems.map(function (g) {
      return '<li><strong>' + esc(g.role) + ':</strong> ' + esc(g.ratna) + ' (' + esc(g.ratti) + ', ' + esc(g.metal) + ', ' + esc(g.finger) + ', ' + esc(g.day) + ') — ' + esc(g.mantra) + '</li>';
    }).join('');
    var vpItems = ev.varshphal.planets.map(function (p) {
      return '<tr><td>' + esc(p.nameHi) + '</td><td>भाव ' + esc(p.natalHouse) + '</td><td>भाव ' + esc(p.annualHouse) + ' (' + esc(p.annualRashiHi) + ')</td><td>' + esc(p.remedy) + '</td></tr>';
    }).join('');

    return (
      '<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>लाल किताब संपूर्ण रिपोर्ट — ' + esc(ev.chart.name) + '</title></head><body>' +
      '<h1>श्री टेकरी सरकार ज्योतिष — लाल किताब एवं वर्षफल रिपोर्ट</h1>' +
      '<p><strong>जातक:</strong> ' + esc(ev.chart.name) + ' | <strong>लग्न:</strong> ' + esc(ev.chart.lagnaRashi.hi) + ' | <strong>वर्षफल वर्ष:</strong> ' + esc(ev.year) + '</p>' +
      '<h2>वर्षफल सारांश</h2>' +
      '<p>मुंथा: भाव ' + esc(ev.varshphal.munthaHouse) + ' (' + esc(ev.varshphal.munthaSign.hi) + ') | मुंथेश: ' + esc(ev.varshphal.muntheshHi) + ' | वर्षेश: ' + esc(ev.varshphal.varsheshHi) + '</p>' +
      '<p>' + esc(ev.varshphal.munthaVerdict) + '</p>' +
      '<table><thead><tr><th>ग्रह</th><th>जन्म भाव</th><th>वर्षफल भाव</th><th>उपाय</th></tr></thead><tbody>' + vpItems + '</tbody></table>' +
      '<h2>पंच ऋण स्थिति व उपाय</h2><ul>' + rinaItems + '</ul>' +
      '<h2>रत्न एवं रुद्राक्ष गाइड</h2><ul>' + gemItems + '</ul>' +
      '</body></html>'
    );
  }

  function renderLalKitabHtml(state, ctx) {
    var st = state || { activeTab: 'kundli', varshphalYear: 2026, totkeQuery: '', toast: '' };
    var ev = evaluateLalKitab(ctx, st.varshphalYear);

    var bodyHtml = '';
    if (st.activeTab === 'varshphal') bodyHtml = renderTab2Varshphal(ev, st);
    else if (st.activeTab === 'totke') bodyHtml = renderTab3TotkeRatna(ev, st);
    else bodyHtml = renderTab1Kundli(ev);

    return (
      '<div class="tsj-lk-root">' +
        '<div class="tsj-lk-header">' +
          '<div>' +
            '<h2 class="tsj-lk-title">📕 लाल किताब संपूर्ण विश्लेषण एवं वर्षफल</h2>' +
            '<p class="tsj-lk-sub">जातक: <strong>' + esc(ev.chart.name) + '</strong> · लग्न: <strong>' + esc(ev.chart.lagnaRashi.hi) + '</strong> · जन्म: <strong>' + esc(ev.chart.birthDate) + '</strong></p>' +
          '</div>' +
          '<div class="tsj-lk-actions">' +
            '<button type="button" class="tsj-lk-btn tsj-lk-btn-primary" data-lk-action="export-pdf">📄 लाल किताब PDF सेव करें</button>' +
          '</div>' +
        '</div>' +
        (st.toast ? '<div class="tsj-lk-toast">' + esc(st.toast) + '</div>' : '') +
        '<nav class="tsj-lk-tabs" role="tablist">' +
          '<button type="button" role="tab" class="tsj-lk-tab' + (st.activeTab === 'kundli' ? ' is-active' : '') + '" data-lk-tab="kundli">🏠 लाल किताब कुंडली</button>' +
          '<button type="button" role="tab" class="tsj-lk-tab' + (st.activeTab === 'varshphal' ? ' is-active' : '') + '" data-lk-tab="varshphal">📅 वर्षफल (2025–2030)</button>' +
          '<button type="button" role="tab" class="tsj-lk-tab' + (st.activeTab === 'totke' ? ' is-active' : '') + '" data-lk-tab="totke">🔮 संपूर्ण टोटके व रत्न/रुद्राक्ष गाइड</button>' +
        '</nav>' +
        '<div class="tsj-lk-panel">' + bodyHtml + '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 7. Public Mounter: mountLalKitabPage(container, ctx)
   * ------------------------------------------------------------------------ */
  function mountLalKitabPage(container, ctx) {
    if (!container) throw new Error('mountLalKitabPage requires a valid DOM container.');
    if (typeof container.__tsjLkCleanup === 'function') {
      container.__tsjLkCleanup();
    }
    injectStyles();

    var currentCtx = ctx || {};
    var state = {
      activeTab: 'kundli',
      varshphalYear: 2026,
      totkeQuery: '',
      toast: ''
    };
    var destroyed = false;

    function render() {
      if (destroyed) return;
      container.innerHTML = renderLalKitabHtml(state, currentCtx);
    }

    async function handlePdfExport() {
      var ev = evaluateLalKitab(currentCtx, state.varshphalYear);
      var html = buildLalKitabReportHtml(ev);
      var fileName = 'TSJ90_LalKitab_' + state.varshphalYear + '_' + new Date().toISOString().slice(0, 10) + '.pdf';
      var api = (currentCtx && currentCtx.api) || (root && root.astroAPI);
      try {
        if (root && root.TsjPdfSaver && typeof root.TsjPdfSaver.saveHtmlAsPdf === 'function') {
          var res = await root.TsjPdfSaver.saveHtmlAsPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          state.toast = (res && res.ok === false) ? 'PDF सेव करने में त्रुटि आई।' : 'लाल किताब रिपोर्ट PDF सेव हो गई।';
        } else if (api && typeof api.generateReportPdf === 'function') {
          var apiRes = await api.generateReportPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          state.toast = (apiRes && apiRes.ok === false) ? 'PDF सेव करने में त्रुटि आई।' : 'लाल किताब रिपोर्ट PDF तैयार है।';
        } else {
          state.toast = 'PDF जनरेटर उपलब्ध नहीं है।';
        }
      } catch (_err) {
        state.toast = 'PDF सेव करने में त्रुटि आई।';
      }
      render();
    }

    function handleClick(ev) {
      if (destroyed) return;
      var target = ev && ev.target;
      if (!target || !target.closest) return;

      var tabEl = target.closest('[data-lk-tab]');
      if (tabEl && container.contains(tabEl)) {
        state.activeTab = tabEl.getAttribute('data-lk-tab') || 'kundli';
        state.toast = '';
        render();
        return;
      }

      var actEl = target.closest('[data-lk-action]');
      if (actEl && container.contains(actEl)) {
        if (actEl.getAttribute('data-lk-action') === 'export-pdf') {
          handlePdfExport();
        }
      }
    }

    function handleChange(ev) {
      if (destroyed) return;
      var target = ev && ev.target;
      if (!target || typeof target.getAttribute !== 'function') return;
      if (target.getAttribute('data-lk-control') === 'varshphal-year') {
        state.varshphalYear = parseInt(target.value, 10) || 2026;
        state.toast = '';
        render();
      }
    }

    function handleInput(ev) {
      if (destroyed) return;
      var target = ev && ev.target;
      if (!target || typeof target.getAttribute !== 'function') return;
      if (target.getAttribute('data-lk-control') === 'totke-search') {
        var pos = target.selectionStart;
        state.totkeQuery = String(target.value || '');
        render();
        var nextInp = container.querySelector('[data-lk-control="totke-search"]');
        if (nextInp && typeof nextInp.focus === 'function') {
          nextInp.focus();
          if (typeof pos === 'number' && typeof nextInp.setSelectionRange === 'function') {
            nextInp.setSelectionRange(pos, pos);
          }
        }
      }
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('change', handleChange);
    container.addEventListener('input', handleInput);

    function destroy() {
      destroyed = true;
      container.removeEventListener('click', handleClick);
      container.removeEventListener('change', handleChange);
      container.removeEventListener('input', handleInput);
      if (container.__tsjLkCleanup === destroy) delete container.__tsjLkCleanup;
    }
    container.__tsjLkCleanup = destroy;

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
    mountLalKitabPage: mountLalKitabPage,
    renderLalKitabHtml: renderLalKitabHtml,
    evaluateLalKitab: evaluateLalKitab,
    getLalKitabStyles: getLalKitabStyles,
    TOTKE_LIBRARY: TOTKE_LIBRARY
  };
}));
