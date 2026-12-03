/* ==========================================================================
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * 21-Day Holistic Upay & Sankalp Tracker Module (100% Offline, UMD)
 * File: www/tsj-upay-ui.js
 *
 * Exposes window.TsjUpayUi (and module.exports in Node/CommonJS):
 *   - mountUpayPage(container, ctx, opts)
 *   - renderUpayHtml(state, ctx)
 *   - buildUpayPdfHtml(category, trackerData, ctx)
 *   - renderUpayCardToCanvas(category, trackerData, ctx)
 *   - getUpayCategories()
 *   - getUpayStyles()
 * ========================================================================== */

(function initTsjUpayUi(root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsjUpayUi = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function createTsjUpayUi(root) {
  'use strict';

  var VERSION = '9.0.0';
  var STYLE_ID = 'tsj-upay-ui-styles';
  var TRACKER_STORAGE_KEY = 'tsj90_upay_tracker_v1';
  var BRANDING_STORAGE_KEY = 'tsj90_branding_v1';
  var LOGO_PATH = './assets/tekri-sarkar-logo.png';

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

  function todayIso() {
    try {
      var d = new Date();
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    } catch (_e) {
      return '';
    }
  }

  function formatDateHi(isoStr) {
    if (!isoStr) return '';
    var parts = String(isoStr).split('-');
    if (parts.length !== 3) return isoStr;
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  /* ------------------------------------------------------------------------
   * 1. 8 Problem Categories — Distinct Themes & 6-Pillar 21-Day Packages
   * ------------------------------------------------------------------------ */
  var UPAY_CATEGORIES = Object.freeze([
    {
      id: 'mental_peace',
      num: 1,
      icon: '🌙',
      title: 'मानसिक तनाव, टेंशन, चिंता एवं अनिद्रा के उपाय',
      shortTitle: 'तनाव व अनिद्रा निवारण',
      planets: 'चंद्रमा, बुध व राहु संतुलन',
      themeName: 'Calm Indigo / Gold',
      theme: {
        primary: '#312e81',
        secondary: '#4338ca',
        accent: '#d97706',
        bg: '#eef2ff',
        cardBg: '#ffffff',
        border: '#c7d2fe',
        soft: 'rgba(67, 56, 202, 0.10)',
        text: '#1e1b4b',
        muted: '#4f46e5',
        headerGrad: 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 60%, #b45309 100%)',
        canvasBg: '#1e1b4b',
        canvasAccent: '#fbbf24',
        canvasLight: '#eef2ff'
      },
      pillars: {
        vedic: {
          title: 'वैदिक उपाय (मंत्र, स्तोत्र व अभिषेक)',
          summary: 'रात्रि में "ॐ सों सोमाय नमः" 108 जप + सोमवार को शिवलिंग पर कच्चा दूध व जल अर्पण।',
          details: [
            'प्रत्येक सोमवार प्रदोष काल में शिवलिंग पर कच्चा दूध, गंगाजल और बेलपत्र अर्पित करें।',
            'प्रतिदिन सोने से पूर्व "ॐ सों सोमाय नमः" अथवा "ॐ नमः शिवाय" की 1 माला (108 बार) शांत भाव से जप करें।',
            'रात्रि में दुर्गा सप्तशती के "या देवी सर्वभूतेषु निद्रा रूपेण संस्थिता" मंत्र का 21 बार पाठ करें।'
          ]
        },
        lalkitab: {
          title: 'लाल किताब का सरल टोटका',
          summary: 'तकिये के नीचे 4 दाने कपूर/सौंफ रखें; रात्रि में सिरहाने तांबे के लोटे में जल रखकर सुबह पौधे में डालें।',
          details: [
            'सफेद सूती कपड़े में थोड़ी सौंफ और मिश्री बांधकर तकिये के नीचे रखें (हर 7 दिन में बदलें)।',
            'सोते समय सिरहाने तांबे या चांदी के पात्र में जल भरकर रखें और प्रातः बिना बोले तुलसी या बाहर के पौधे में डाल दें।',
            'चांदी के गिलास में जल या गुनगुना दूध पीने की आदत डालें; क्रोध व ओवरथिंकिंग शांत होती है।'
          ]
        },
        daan: {
          title: 'दान-पुण्य उपाय (सटीक वार, वस्तु, मात्रा व पात्र)',
          summary: 'सोमवार: 500 ग्राम चावल, 250 मि.ली. दूध व मिश्री किसी बुजुर्ग माता या मंदिर पुजारी को।',
          details: [
            'वार: प्रत्येक सोमवार (सुबह स्नान के बाद या संध्या)।',
            'वस्तु व मात्रा: 500 ग्राम अक्षत (बिना टूटे चावल), 250 मि.ली. कच्चा दूध व 100 ग्राम सफेद मिश्री।',
            'पात्र: किसी वृद्ध महिला, निराश्रित व्यक्ति या शिव मंदिर के पुजारी को विनम्र भाव से दान करें।'
          ]
        },
        jeevseva: {
          title: 'जीव-सेवा व प्रकृति उपाय',
          summary: 'चिड़ियों को सतनाजा, सफेद गाय को रोटी-चीनी, मछलियों को आटे की गोलियाँ व चंद्रमा को अर्घ्य।',
          details: [
            'प्रातः छत या आंगन में पक्षियों को दाना (चावल-ज्वार) व स्वच्छ जल अवश्य रखें।',
            'सफेद गाय को सप्ताह में 2 बार रोटी पर थोड़ी चीनी या गुड़ रखकर खिलाएँ।',
            'तालाब की मछलियों को आटे की छोटी गोलियाँ डालें और पूर्णिमा/सोमवार को चंद्रमा को दूध मिश्रित जल का अर्घ्य दें।'
          ]
        },
        dincharya: {
          title: 'योग, प्राणायाम व 21-दिन की सात्विक दिनचर्या',
          summary: 'भ्रामरी व अनुलोम-विलोम 10 मिनट; रात्रि 9:30 के बाद स्क्रीन बंद, गुनगुना दूध व मौन।',
          details: [
            'प्रातः व रात्रि: 7 बार भ्रामरी प्राणायाम, 10 मिनट अनुलोम-विलोम और शवासन का अभ्यास करें।',
            'रात्रि नियम: सोने से 45 मिनट पहले मोबाइल/टीवी बंद करें; गुनगुने पानी से पैर धोकर सोएँ।',
            'सात्विक आहार: 21 दिन रात्रि में हल्का, सुपाच्य सात्विक भोजन लें; अत्यधिक चाय-कॉफी व तामसिक पदार्थ त्यागें।'
          ]
        }
      }
    },
    {
      id: 'love_harmony',
      num: 2,
      icon: '🌺',
      title: 'प्रेम संबंध, आकर्षण एवं रूठे साथी को मनाने के उपाय',
      shortTitle: 'प्रेम संबंध व सामंजस्य',
      planets: 'शुक्र व चंद्रमा सद्भाव',
      themeName: 'Rose / Saffron',
      theme: {
        primary: '#9d174d',
        secondary: '#be185d',
        accent: '#ea580c',
        bg: '#fdf2f8',
        cardBg: '#ffffff',
        border: '#fbcfe8',
        soft: 'rgba(190, 24, 93, 0.09)',
        text: '#500724',
        muted: '#be185d',
        headerGrad: 'linear-gradient(135deg, #831843 0%, #be185d 55%, #ea580c 100%)',
        canvasBg: '#831843',
        canvasAccent: '#fdba74',
        canvasLight: '#fdf2f8'
      },
      pillars: {
        vedic: {
          title: 'वैदिक उपाय (मंत्र, स्तोत्र व आराधना)',
          summary: '"ॐ क्लीं कृष्णाय नमः" 108 जप + शुक्रवार को माँ लक्ष्मी-नारायण को गुलाब व इत्र अर्पण।',
          details: [
            'प्रातः स्नान के बाद राधा-कृष्ण या लक्ष्मी-नारायण के चित्र के समक्ष शुद्ध घी का दीपक जलाएँ।',
            '"ॐ क्लीं कृष्णाय नमः" या "ॐ शुं शुक्राय नमः" का 108 बार (1 माला) प्रतिदिन जप करें।',
            'शुक्रवार को भगवान शिव व माता पार्वती का संयुक्त पूजन कर गुलाबी पुष्प व मिश्री अर्पित करें।'
          ]
        },
        lalkitab: {
          title: 'लाल किताब का सरल टोटका',
          summary: 'शुक्रवार को रूमाल में 2 हरी इलायची व हल्का चंदन इत्र रखें; मीठा बोलने व स्वच्छ वस्त्र का नियम।',
          details: [
            'प्रत्येक शुक्रवार को अपने पर्स या रूमाल में 2 साबुत हरी इलायची व थोड़ा केवड़ा/गुलाब इत्र लगाएँ।',
            'शयनकक्ष में कभी भी टूटा दर्पण या सूखे फूल न रखें; दक्षिण-पश्चिम में युगल हंस या राधा-कृष्ण का सौम्य चित्र लगाएँ।',
            'रूठे साथी से बात करने से पहले 1 चम्मच शहद या मिश्री खाकर मधुर वाणी से संवाद करें।'
          ]
        },
        daan: {
          title: 'दान-पुण्य उपाय (सटीक वार, वस्तु, मात्रा व पात्र)',
          summary: 'शुक्रवार: 250 ग्राम सफेद मिठाई/खीर, इत्र या वस्त्र किसी सुहागिन महिला या कन्या को।',
          details: [
            'वार: प्रत्येक शुक्रवार (प्रातः या गोधूलि वेला)।',
            'वस्तु व मात्रा: 250 ग्राम सफेद बर्फी/मिश्री, 1 छोटी शीशी गुलाब इत्र व 5 लाल/गुलाबी चूड़ियाँ।',
            'पात्र: किसी सौभाग्यवती स्त्री या जरूरतमंद कन्या को सम्मानपूर्वक भेंट करें।'
          ]
        },
        jeevseva: {
          title: 'जीव-सेवा व प्रकृति उपाय',
          summary: 'गाय को हरा चारा व आटे का पेड़ा, चिड़ियों को बाजरा व तुलसी को शाम घी का दीपक।',
          details: [
            'शुक्रवार को सफेद या चितकबरी गाय को आटे की लोई में गुड़/मिश्री रखकर खिलाएँ।',
            'तुलसी माता के पास प्रतिदिन सायंकाल शुद्ध घी का दीपक जलाएँ और 3 परिक्रमा करें।',
            'पार्क या घर के गमले में मोगरा, गुलाब या तुलसी का पौधा लगाकर नियमित जल सींचें।'
          ]
        },
        dincharya: {
          title: 'योग, प्राणायाम व 21-दिन की सात्विक दिनचर्या',
          summary: 'हृदय-चक्र ध्यान (अनाहत) 10 मिनट; कटु वचन व अहंकार का त्याग, 21 दिन मधुर संवाद।',
          details: [
            'प्रातः 10 मिनट शीतली/शीतकारी प्राणायाम व अनाहत चक्र (हृदय केंद्र) पर प्रेम-मैत्री ध्यान करें।',
            'व्यवहार नियम: 21 दिन तक ताने, पुरानी शिकायतें दोहराना और ऊँचे स्वर में विवाद पूर्णतः बंद रखें।',
            'सात्विक आचरण: स्वच्छ, सौम्य रंग के वस्त्र पहनें; दही-मिश्री का प्रातः सेवन शुभ रहता है।'
          ]
        }
      }
    },
    {
      id: 'marriage_delay',
      num: 3,
      icon: '💍',
      title: 'प्रेम विवाह, शीघ्र विवाह एवं वैवाहिक बाधा निवारण',
      shortTitle: 'शीघ्र विवाह व बाधा निवारण',
      planets: 'गुरु, शुक्र व सप्तम भाव बल',
      themeName: 'Marigold / Crimson',
      theme: {
        primary: '#991b1b',
        secondary: '#b91c1c',
        accent: '#d97706',
        bg: '#fffbeb',
        cardBg: '#ffffff',
        border: '#fde68a',
        soft: 'rgba(217, 119, 6, 0.12)',
        text: '#451a03',
        muted: '#b45309',
        headerGrad: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 55%, #d97706 100%)',
        canvasBg: '#7f1d1d',
        canvasAccent: '#fcd34d',
        canvasLight: '#fffbeb'
      },
      pillars: {
        vedic: {
          title: 'वैदिक उपाय (मंत्र, स्तोत्र व आराधना)',
          summary: 'गुरुवार को हल्दी जल से केला/विष्णु पूजन + "कात्यायनी महामाये" (कन्या) या "पत्नीं मनोरमां देहि" (वर) जप।',
          details: [
            'कन्या हेतु: "कात्यायनी महामाये महायोगिन्यधीश्वरि। नन्दगोपसुतं देवि पतिं मे कुरु ते नमः॥" — 108 जप।',
            'वर हेतु: "पत्नीं मनोरमां देहि मनोवृत्तानुसारिणीम्। तारिणीं दुर्गसंसारसागरस्य कुलोद्भवाम्॥" — 108 जप।',
            'गुरुवार को भगवान विष्णु और माता लक्ष्मी को हल्दी-चंदन तिलक कर पीले पुष्प अर्पित करें।'
          ]
        },
        lalkitab: {
          title: 'लाल किताब का सरल टोटका',
          summary: 'गुरुवार को नहाने के पानी में चुटकी भर हल्दी डालें; माता-पिता व बुजुर्गों के चरण स्पर्श का नियम।',
          details: [
            'प्रतिदिन स्नान के जल में एक चुटकी शुद्ध हल्दी मिलाकर स्नान करें (गुरु ग्रह बलवान होता है)।',
            'गुरुवार को पीले कपड़े में हल्दी की 2 गांठ व थोड़ा चने की दाल बांधकर मंदिर में अर्पित करें।',
            'सोमवार को शिवलिंग पर जल अर्पित करने के बाद माता पार्वती को लाल चुनरी/सिंदूर अर्पण करें।'
          ]
        },
        daan: {
          title: 'दान-पुण्य उपाय (सटीक वार, वस्तु, मात्रा व पात्र)',
          summary: 'गुरुवार: 500 ग्राम चने की दाल, 5 केले, हल्दी व पीला वस्त्र मंदिर पुजारी या विद्यार्थी को।',
          details: [
            'वार: प्रत्येक गुरुवार (प्रातःकाल)।',
            'वस्तु व मात्रा: 500 ग्राम चने की दाल, 5 पीले केले, 50 ग्राम गुड़ व 1 पीला रूमाल/वस्त्र।',
            'पात्र: किसी योग्य ब्राह्मण, गुरुकुल विद्यार्थी या मंदिर के पुजारी को श्रद्धा से भेंट करें।'
          ]
        },
        jeevseva: {
          title: 'जीव-सेवा व प्रकृति उपाय',
          summary: 'गुरुवार को गाय को भीगी चने की दाल व गुड़, केले के वृक्ष व पीपल को मीठा जल अर्पण।',
          details: [
            'प्रत्येक गुरुवार गाय को भीगी हुई चने की दाल और गुड़ (लगभग 100 ग्राम) अपने हाथ से खिलाएँ।',
            'केले के वृक्ष की जड़ में हल्दी मिश्रित जल अर्पित कर शुद्ध घी का दीपक जलाएँ।',
            'पक्षियों को सतनाजा व चींटियों को आटा-चीनी मिश्रण डालें।'
          ]
        },
        dincharya: {
          title: 'योग, प्राणायाम व 21-दिन की सात्विक दिनचर्या',
          summary: 'सूर्य नमस्कार व कपालभाति; गुरुवार को पीले वस्त्र, मस्तक पर केसर/हल्दी तिलक व ब्रह्मचर्य।',
          details: [
            'प्रातः 5 चक्र सूर्य नमस्कार व 10 मिनट नाड़ी शोधन प्राणायाम से आत्मविश्वास व आभामंडल बढ़ता है।',
            '21 दिन नियम: गुरुवार को मांसाहार, मदिरा व बाल/नाखून काटने से परहेज रखें; पीले वस्त्र धारण करें।',
            'माता-पिता व घर के बड़े-बुजुर्गों से प्रतिदिन आशीर्वाद लेकर दिन की शुरुआत करें।'
          ]
        }
      }
    },
    {
      id: 'wealth_debt',
      num: 4,
      icon: '💰',
      title: 'धन वृद्धि, कर्ज मुक्ति, रुका धन एवं व्यापार उन्नति',
      shortTitle: 'धन, कर्ज मुक्ति व व्यापार',
      planets: 'बुध, गुरु व शुक्र समृद्धि',
      themeName: 'Emerald / Gold',
      theme: {
        primary: '#065f46',
        secondary: '#047857',
        accent: '#d97706',
        bg: '#ecfdf5',
        cardBg: '#ffffff',
        border: '#a7f3d0',
        soft: 'rgba(4, 120, 87, 0.10)',
        text: '#022c22',
        muted: '#047857',
        headerGrad: 'linear-gradient(135deg, #064e3b 0%, #047857 60%, #b45309 100%)',
        canvasBg: '#064e3b',
        canvasAccent: '#fbbf24',
        canvasLight: '#ecfdf5'
      },
      pillars: {
        vedic: {
          title: 'वैदिक उपाय (मंत्र, स्तोत्र व आराधना)',
          summary: 'श्री सूक्त / कनकधारा स्तोत्र पाठ + बुधवार ऋणहर्ता गणेश स्तोत्र व "ॐ श्रीं ह्रीं श्रीं कमले..." जप।',
          details: [
            'प्रातः पूजा में श्री सूक्त या कनकधारा स्तोत्र का पाठ करें; कर्ज मुक्ति हेतु बुधवार को ऋणहर्ता गणेश स्तोत्र पढ़ें।',
            'कमलगट्टे की माला या सामान्य माला से "ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद" का 108 जप करें।',
            'दक्षिणावर्ती शंख या स्वच्छ तांबे के कलश में जल भरकर ईशान कोण में रखें और नित्य छिड़काव करें।'
          ]
        },
        lalkitab: {
          title: 'लाल किताब का सरल टोटका',
          summary: 'तिजोरी में लाल कपड़े में 5 कौड़ियाँ व 1 चांदी का सिक्का; व्यापार स्थल पर शुद्ध कपूर-लौंग धूप।',
          details: [
            'तिजोरी या कैश बॉक्स में लाल रेशमी कपड़े में 5 पीली कौड़ियाँ, 1 हल्दी की गांठ व चांदी का सिक्का रखें।',
            'मंगलवार को हनुमान जी के समक्ष चमेली के तेल का दीपक जलाकर लौंग डालें (कर्ज बाधा घटती है)।',
            'दुकान/कार्यालय खोलते समय देहरी की सफाई कर थोड़ा गंगाजल छिड़कें व कपूर जलाएँ।'
          ]
        },
        daan: {
          title: 'दान-पुण्य उपाय (सटीक वार, वस्तु, मात्रा व पात्र)',
          summary: 'बुधवार: 250 ग्राम हरी मूंग व गुड़; मंगलवार: लाल मसूर या बूंदी के लड्डू श्रमिक/जरूरतमंद को।',
          details: [
            'वार: बुधवार (व्यापार/बुध हेतु) एवं मंगलवार (कर्ज मुक्ति हेतु)।',
            'वस्तु व मात्रा: बुधवार को 250 ग्राम साबुत हरी मूंग + 100 ग्राम गुड़; या शुक्रवार को 500 ग्राम चावल-चीनी।',
            'पात्र: सफाई कर्मचारी, मेहनतकश श्रमिक, किन्नर (बुधवार को हरी चूड़ी/दक्षिणा) या जरूरतमंद परिवार को दें।'
          ]
        },
        jeevseva: {
          title: 'जीव-सेवा व प्रकृति उपाय',
          summary: 'गाय को हरा पालक व गुड़, चींटियों को आटा-शक्कर (पंजीरी), मछलियों को दाना व तुलसी-सूर्य अर्घ्य।',
          details: [
            'प्रातः पहली रोटी गाय के लिए निकालें; बुधवार को गाय को हरा चारा या पालक खिलाएँ।',
            'पीपल या बड़ के नीचे चींटियों के बिल के पास भुना आटा व शक्कर मिलाकर डालें (रुका धन खुलता है)।',
            'व्यापार में बरकत के लिए प्रतिदिन पक्षियों को 7 अनाज (सतनाजा) व पानी अवश्य दें।'
          ]
        },
        dincharya: {
          title: 'योग, प्राणायाम व 21-दिन की सात्विक दिनचर्या',
          summary: 'कपालभाति व भस्त्रिका; आय-व्यय डायरी लेखन, प्रातः सूर्य अर्घ्य व सायं मुख्य द्वार पर दीपक।',
          details: [
            'प्रातः सूर्य को तांबे के लोटे से जल (गुड़ व लाल पुष्प डालकर) अर्पित करें; 10 मिनट भस्त्रिका व कपालभाति करें।',
            'आर्थिक अनुशासन: 21 दिन प्रतिदिन रात्रि में खर्च व उधार वसूली की स्पष्ट योजना डायरी में लिखें।',
            'सायं गोधूलि वेला में मुख्य द्वार के दाहिनी ओर तिल के तेल या घी का दीपक जलाएँ; उधार लेन-देन मंगलवार को टालें।'
          ]
        }
      }
    },
    {
      id: 'career_job',
      num: 5,
      icon: '💼',
      title: 'नौकरी, करियर, सरकारी परीक्षा एवं प्रमोशन के उपाय',
      shortTitle: 'नौकरी, परीक्षा व प्रमोशन',
      planets: 'सूर्य, बुध व शनि कर्मबल',
      themeName: 'Royal Blue / Gold',
      theme: {
        primary: '#1e3a8a',
        secondary: '#1d4ed8',
        accent: '#d97706',
        bg: '#eff6ff',
        cardBg: '#ffffff',
        border: '#bfdbfe',
        soft: 'rgba(29, 78, 216, 0.10)',
        text: '#172554',
        muted: '#1d4ed8',
        headerGrad: 'linear-gradient(135deg, #172554 0%, #1e40af 60%, #d97706 100%)',
        canvasBg: '#172554',
        canvasAccent: '#fbbf24',
        canvasLight: '#eff6ff'
      },
      pillars: {
        vedic: {
          title: 'वैदिक उपाय (मंत्र, स्तोत्र व आराधना)',
          summary: 'प्रातः आदित्यहृदय स्तोत्र / गायत्री मंत्र 108 जप + शनिवार को दशरथ कृत शनि स्तोत्र व हनुमान चालीसा।',
          details: [
            'सूर्योदय के समय तांबे के लोटे से सूर्यदेव को अर्घ्य दें और आदित्यहृदय स्तोत्र अथवा "ॐ घृणि सूर्याय नमः" का 108 जप करें।',
            'इंटरव्यू व परीक्षा में सफलता हेतु "ॐ गं गणपतये नमः" व 24 बार गायत्री मंत्र का नित्य पाठ करें।',
            'प्रत्येक शनिवार को हनुमान चालीसा व सुंदरकांड की कुछ चौपाइयों का पाठ करें।'
          ]
        },
        lalkitab: {
          title: 'लाल किताब का सरल टोटका',
          summary: 'इंटरव्यू/परीक्षा से पूर्व दही-गुड़ खाकर निकलें; कार्य डेस्क पर पीतल का छोटा कछुआ या मोरपंख।',
          details: [
            'महत्वपूर्ण मीटिंग, परीक्षा या इंटरव्यू के दिन गुड़ खाकर व पानी पीकर दाहिना पैर पहले बाहर निकालें।',
            'अपने अध्ययन या ऑफिस डेस्क के उत्तर-पूर्व कोने को हमेशा व्यवस्थित रखें; कबाड़ या टूटी पेन न रखें।',
            'शनिवार को काले तिल और सरसों के तेल का दीपक पीपल के नीचे जलाकर कर्म बाधा शांति की प्रार्थना करें।'
          ]
        },
        daan: {
          title: 'दान-पुण्य उपाय (सटीक वार, वस्तु, मात्रा व पात्र)',
          summary: 'रविवार: 500 ग्राम गेहूँ व गुड़; शनिवार: काले तिल, सरसों तेल व जूते/छाता श्रमिक को।',
          details: [
            'वार: रविवार (राजकीय सम्मान/प्रमोशन) व शनिवार (स्थायी नौकरी/परीक्षा सफलता)।',
            'वस्तु व मात्रा: रविवार को 500 ग्राम गेहूँ + 100 ग्राम गुड़; शनिवार को 250 ग्राम काले चने/तिल या सरसों तेल।',
            'पात्र: किसी मेहनतकश मजदूर, नेत्रहीन/असहाय व्यक्ति या मंदिर में दान करें।'
          ]
        },
        jeevseva: {
          title: 'जीव-सेवा व प्रकृति उपाय',
          summary: 'काले कुत्ते को रोटी, कौवों/पक्षियों को दाना, चींटियों को सतनाजा व पीपल को जल अर्पण।',
          details: [
            'शनिवार व बुधवार को काले कुत्ते को सरसों के तेल लगी रोटी खिलाएँ (शनि-राहु बाधा शांत होती है)।',
            'प्रतिदिन पक्षियों को मिश्रित दाना डालें और प्रातः सूर्यदेव को रोली-अक्षत मिश्रित जल चढ़ाएँ।',
            'पीपल वृक्ष को प्रातः जल अर्पित कर 7 परिक्रमा करें (रविवार छोड़कर)।'
          ]
        },
        dincharya: {
          title: 'योग, प्राणायाम व 21-दिन की सात्विक दिनचर्या',
          summary: 'ताड़ासन, सूर्य नमस्कार व त्राटक/अनुलोम-विलोम; प्रातः 5:30 जागरण व 2-घंटे एकाग्र अभ्यास।',
          details: [
            'प्रातः 5:30–6:00 बजे उठकर सूर्य नमस्कार, 10 मिनट अनुलोम-विलोम व 5 मिनट त्राटक ध्यान करें।',
            'कर्म नियम: 21 दिन तक आलस्य व टालमटोल (procrastination) त्यागकर प्रतिदिन कम से कम 2 घंटे गहन अध्ययन/कौशल अभ्यास करें।',
            'अपने पिता, गुरु व वरिष्ठ अधिकारियों का सम्मान करें; वाणी में स्पष्टता व विनम्रता रखें।'
          ]
        }
      }
    },
    {
      id: 'health_longevity',
      num: 6,
      icon: '🌿',
      title: 'स्वास्थ्य रक्षा, रोग निवारण एवं दीर्घायु के उपाय',
      shortTitle: 'स्वास्थ्य व रोग निवारण',
      planets: 'सूर्य, चंद्र व महामृत्युंजय कृपा',
      themeName: 'Teal / Saffron',
      theme: {
        primary: '#115e59',
        secondary: '#0f766e',
        accent: '#ea580c',
        bg: '#f0fdfa',
        cardBg: '#ffffff',
        border: '#99f6e4',
        soft: 'rgba(15, 118, 110, 0.10)',
        text: '#042f2e',
        muted: '#0f766e',
        headerGrad: 'linear-gradient(135deg, #134e4a 0%, #0f766e 60%, #ea580c 100%)',
        canvasBg: '#134e4a',
        canvasAccent: '#fdba74',
        canvasLight: '#f0fdfa'
      },
      pillars: {
        vedic: {
          title: 'वैदिक उपाय (मंत्र, स्तोत्र व अभिषेक)',
          summary: 'महामृत्युंजय मंत्र 108 जप + "ॐ नमो भगवते वासुदेवाय" व सोमवार को शिवलिंग पर जल-दूध अभिषेक।',
          details: [
            'प्रतिदिन प्रातः स्नान के बाद महामृत्युंजय मंत्र ("ॐ त्र्यम्बकं यजामहे...") की 1 माला (108 बार) जप करें।',
            'रोग निवारण हेतु हनुमान बाहुक या धन्वंतरि स्तोत्र ("ॐ धन्वन्तरये नमः") का 21 बार पाठ करें।',
            'सोमवार को शिवलिंग पर गिलोय/बेलपत्र मिश्रित शुद्ध जल से अभिषेक करें (दवा के साथ यह आध्यात्मिक संबल देता है)।'
          ]
        },
        lalkitab: {
          title: 'लाल किताब का सरल टोटका',
          summary: 'रोगी के सिरहाने से 7 बार उतारा गया सिक्का दानपेटी में; तांबे के बर्तन में रखा रात भर का जल पिएँ।',
          details: [
            'तांबे के पात्र में रात को रखा शुद्ध जल प्रातः खाली पेट पिएँ (सूर्य व प्राणशक्ति संतुलित होती है)।',
            'मंगलवार/शनिवार को रोगी के सिरहाने कुछ सिक्के रखकर अगले दिन अस्पताल/मंदिर की दानपेटी या सफाईकर्मी को दे दें।',
            'घर में नीम व तुलसी के पत्ते स्वच्छ स्थान पर रखें; सप्ताह में एक बार लोबान/कपूर धूनी दें।'
          ]
        },
        daan: {
          title: 'दान-पुण्य उपाय (सटीक वार, वस्तु, मात्रा व पात्र)',
          summary: 'शनिवार/रविवार: जरूरतमंद रोगी को आवश्यक औषधि, 1 कि.ग्रा. मौसमी फल या गुड़-तिल दान।',
          details: [
            'वार: शनिवार अथवा रविवार (या रोग अनुसार मंगलवार)।',
            'वस्तु व मात्रा: 1 किलोग्राम मौसमी फल (अनार/सेब/पपीता) या किसी गरीब रोगी की दवा में यथाशक्ति सहयोग।',
            'पात्र: सरकारी अस्पताल के बाहर जरूरतमंद मरीज, वृद्धाश्रम या निराश्रित व्यक्ति।'
          ]
        },
        jeevseva: {
          title: 'जीव-सेवा व प्रकृति उपाय',
          summary: 'गाय को हरा चारा, तुलसी के 2 पत्ते जल संग, पक्षियों को पानी व पीपल-तुलसी पूजन।',
          details: [
            'गाय को सप्ताह में कम से कम 2 बार हरा चारा व आटे की लोई खिलाएँ।',
            'प्रातः उगते सूर्य की धूप में 10 मिनट बैठें और सूर्यदेव को जल अर्पित करें।',
            'घर में तुलसी और गिलोय/नीम जैसे औषधीय पौधे लगाकर उनकी सेवा करें; पक्षियों को स्वच्छ जल पिलाएँ।'
          ]
        },
        dincharya: {
          title: 'योग, प्राणायाम व 21-दिन की सात्विक दिनचर्या',
          summary: 'अनुलोम-विलोम, कपालभाति (क्षमतानुसार) व 20 मिनट टहलना; सूर्यास्त पूर्व हल्का भोजन व पर्याप्त जल।',
          details: [
            'प्रातः 15 मिनट अनुलोम-विलोम, हल्का सूक्ष्म व्यायाम व खुली हवा में 20 मिनट पैदल चलें।',
            'आहार नियम: 21 दिन तक बासी, अत्यधिक तला-भुना, मैदा व देर रात का भोजन बंद कर ताजा सात्विक आहार लें।',
            'चिकित्सकीय परामर्श व नियमित औषधि का कड़ाई से पालन करें — उपाय दवा के साथ पूरक शक्ति हैं।'
          ]
        }
      }
    },
    {
      id: 'nazar_enemy',
      num: 7,
      icon: '🛡️',
      title: 'नज़र दोष, नकारात्मक ऊर्जा, शत्रु एवं कोर्ट-कचहरी बाधा',
      shortTitle: 'नज़र दोष व शत्रु-बाधा रक्षा',
      planets: 'मंगल, शनि व राहु-केतु सुरक्षा',
      themeName: 'Deep Maroon / Gold',
      theme: {
        primary: '#7f1d1d',
        secondary: '#881337',
        accent: '#ca8a04',
        bg: '#fef2f2',
        cardBg: '#ffffff',
        border: '#fecaca',
        soft: 'rgba(136, 19, 55, 0.10)',
        text: '#450a0a',
        muted: '#991b1b',
        headerGrad: 'linear-gradient(135deg, #450a0a 0%, #881337 60%, #b45309 100%)',
        canvasBg: '#450a0a',
        canvasAccent: '#fde047',
        canvasLight: '#fef2f2'
      },
      pillars: {
        vedic: {
          title: 'वैदिक उपाय (मंत्र, स्तोत्र व आराधना)',
          summary: 'संकटमोचन हनुमानाष्टक व बजरंग बाण/कवच पाठ + मंगलवार को हनुमान जी को सिंदूर-चोला या बूंदी अर्पण।',
          details: [
            'प्रतिदिन प्रातः या सायं संकटमोचन हनुमानाष्टक एवं हनुमान चालीसा का 1-1 पाठ एकाग्रता से करें।',
            'कोर्ट-कचहरी व शत्रु बाधा शांति हेतु "ॐ हं हनुमते रुद्रात्मकाय हुं फट्" की 1 माला जप करें।',
            'शनिवार को भैरव बाबा या माँ दुर्गा के कवच ("दुर्गा कवच") का पाठ सुरक्षा कवच बनाता है।'
          ]
        },
        lalkitab: {
          title: 'लाल किताब का सरल टोटका',
          summary: 'सेंधा नमक व फिटकरी के पानी से पोंछा; शनिवार को साबुत नींबू-लौंग या राई-नमक से नज़र उतारें।',
          details: [
            'सप्ताह में 2 बार (मंगल/शनिवार) घर में सेंधा नमक या समुद्री नमक मिले पानी से पोंछा लगवाएँ।',
            'नज़र दोष पर 7 साबुत लाल मिर्च (डंठल सहित), थोड़ी राई व सेंधा नमक सिर से 7 बार उल्टा घुमाकर जला दें या बहते जल में डालें।',
            'मुख्य द्वार पर पंचमुखी हनुमान जी का चित्र या काले घोड़े की नाल/स्वस्तिक लगाएँ; सायं कपूर-लौंग जलाएँ।'
          ]
        },
        daan: {
          title: 'दान-पुण्य उपाय (सटीक वार, वस्तु, मात्रा व पात्र)',
          summary: 'शनिवार: 250 ग्राम काला तिल/सरसों का तेल, उड़द दाल या कंबल असहाय व सफाईकर्मी को।',
          details: [
            'वार: प्रत्येक शनिवार एवं मंगलवार (सायंकाल)।',
            'वस्तु व मात्रा: शनिवार को 250 ग्राम काली उड़द, 100 मि.ली. सरसों का तेल व 1 लोहे की कील/सिक्का; मंगलवार को 250 ग्राम गुड़-चना।',
            'पात्र: शनि मंदिर, भैरव मंदिर, सफाईकर्मी या अत्यंत निर्धन व्यक्ति को दें।'
          ]
        },
        jeevseva: {
          title: 'जीव-सेवा व प्रकृति उपाय',
          summary: 'काले कुत्ते को सरसों तेल लगी रोटी, कौवों को मीठी रोटी, चींटियों को आटा व पीपल पर तेल दीपक।',
          details: [
            'काले कुत्ते को प्रतिदिन या कम से कम मंगल/शनिवार को सरसों के तेल से चुपड़ी रोटी खिलाएँ।',
            'शनिवार सायं पीपल के नीचे सरसों के तेल का चौमुखी दीपक जलाएँ (पीछे मुड़कर न देखें)।',
            'कौवों व पक्षियों को दाना-पानी दें; घर के आंगन में तुलसी व शमी का पौधा लगाकर जल सींचें।'
          ]
        },
        dincharya: {
          title: 'योग, प्राणायाम व 21-दिन की सात्विक दिनचर्या',
          summary: 'भस्त्रिका व सिंह गर्जना/ध्यान; गुप्त योजनाओं को साझा न करें, सायं घर में शंख/घंटी ध्वनि।',
          details: [
            'प्रातः 10 मिनट भस्त्रिका प्राणायाम व 5 मिनट ॐकार नाद करें; इससे मानसिक भय व नकारात्मकता समाप्त होती है।',
            'व्यवहार नियम: 21 दिन अपनी व्यावसायिक योजनाओं, कानूनी रणनीति व निजी बातों को अनावश्यक लोगों से गुप्त रखें।',
            'सायंकाल घर में धूप-कपूर जलाकर शंख या घंटी बजाएँ; तामसिक भोजन व व्यर्थ वाद-विवाद से बचें।'
          ]
        }
      }
    },
    {
      id: 'children_education',
      num: 8,
      icon: '📚',
      title: 'संतान सुख, शिक्षा एवं एकाग्रता के उपाय',
      shortTitle: 'संतान सुख, शिक्षा व एकाग्रता',
      planets: 'गुरु, बुध व पंचम भाव बल',
      themeName: 'Saffron / Cream',
      theme: {
        primary: '#b45309',
        secondary: '#d97706',
        accent: '#9a3412',
        bg: '#fff7ed',
        cardBg: '#ffffff',
        border: '#fed7aa',
        soft: 'rgba(234, 88, 12, 0.10)',
        text: '#431407',
        muted: '#c2410c',
        headerGrad: 'linear-gradient(135deg, #9a3412 0%, #d97706 60%, #f59e0b 100%)',
        canvasBg: '#7c2d12',
        canvasAccent: '#fde68a',
        canvasLight: '#fff7ed'
      },
      pillars: {
        vedic: {
          title: 'वैदिक उपाय (मंत्र, स्तोत्र व आराधना)',
          summary: 'संतान गोपाल मंत्र / सरस्वती वंदना + बुधवार को गणेश जी को दूर्वा व गुरुवार को केसर तिलक।',
          details: [
            'शिक्षा व एकाग्रता हेतु: "ॐ ऐं सरस्वत्यै नमः" या गायत्री मंत्र का 108 जप प्रतिदिन पूर्वमुखी होकर करें।',
            'संतान सुख हेतु: दंपत्ति "देवकीसुत गोविन्द वासुदेव जगत्पते। देहि मे तनयं कृष्ण त्वामहं शरणं गतः॥" का 108 जप करें।',
            'बुधवार को भगवान गणेश को 21 दूर्वा व मोदक अर्पित कर विद्या-बुद्धि की प्रार्थना करें।'
          ]
        },
        lalkitab: {
          title: 'लाल किताब का सरल टोटका',
          summary: 'स्टडी टेबल पर हरा पौधा/मोरपंख व पीतल कलश; पुस्तक में 1 मोरपंख व मस्तक पर केसर-हल्दी तिलक।',
          details: [
            'विद्यार्थी की अध्ययन मेज के ईशान या पूर्व में स्वच्छ जल से भरा कांच/पीतल का पात्र व 1 मोरपंख रखें।',
            'प्रातः स्नान के बाद मस्तक व नाभि पर हल्दी या केसर का सूक्ष्म तिलक लगाएँ (बुध-गुरु संतुलन)।',
            'संतान बाधा में गुरुवार को पीले कपड़े में 5 हल्दी की गांठ बांधकर मंदिर के पुजारी को भेंट करें।'
          ]
        },
        daan: {
          title: 'दान-पुण्य उपाय (सटीक वार, वस्तु, मात्रा व पात्र)',
          summary: 'बुधवार/गुरुवार: कॉपी-पेन, 250 ग्राम हरी मूंग या पीले लड्डू गरीब विद्यार्थियों व अनाथालय में।',
          details: [
            'वार: प्रत्येक बुधवार (बुद्धि/स्मरण शक्ति) एवं गुरुवार (संतान व उच्च शिक्षा)।',
            'वस्तु व मात्रा: 2 नोटबुक व 2 पेन, अथवा 250 ग्राम बेसन के लड्डू/पीले फल।',
            'पात्र: किसी निर्धन विद्यार्थी, विद्यालय के जरूरतमंद बालक या अनाथालय में दान करें।'
          ]
        },
        jeevseva: {
          title: 'जीव-सेवा व प्रकृति उपाय',
          summary: 'गाय को हरा चारा-केला, पक्षियों को बाजरा, तुलसी के पास दीपक व सूर्य को प्रातः जल अर्पण।',
          details: [
            'प्रातः गाय को हरा चारा या रोटी-गुड़ खिलाएँ (गाय की सेवा से संतान व वंश वृद्धि आशीर्वाद मिलता है)।',
            'चिड़ियों व तोतों/पक्षियों को दाना-पानी दें; बच्चों से अपने हाथ से पक्षियों को दाना डलवाएँ।',
            'सूर्योदय के समय सूर्यदेव को जल अर्पित करें और तुलसी का 1 पत्ता प्रसाद रूप में ग्रहण करें।'
          ]
        },
        dincharya: {
          title: 'योग, प्राणायाम व 21-दिन की सात्विक दिनचर्या',
          summary: 'भ्रामरी, त्राटक व 5 सूर्य नमस्कार; पूर्व/उत्तर मुख होकर अध्ययन, मोबाइल-रील्स से 21 दिन दूरी।',
          details: [
            'प्रातः 7 बार भ्रामरी प्राणायाम, 5 मिनट नाड़ी शोधन व 3 मिनट मोमबत्ती/बिंदु त्राटक से स्मरण शक्ति तीव्र होती है।',
            'अध्ययन नियम: पूर्व या उत्तर दिशा की ओर मुख करके बैठें; पढ़ाई के समय मोबाइल दूसरे कमरे में रखें।',
            'सात्विक आहार: 4 भीगे बादाम, अखरोट व गुनगुना दूध लें; माता-पिता व गुरुजनों का नित्य अभिवादन करें।'
          ]
        }
      }
    }
  ].concat((function () {
    try {
      if (root && Array.isArray(root.TsjUpay76Catalog)) return root.TsjUpay76Catalog;
      if (typeof require === 'function') {
        var extra = require('./tsj-upay-76-catalog.js');
        if (Array.isArray(extra)) return extra;
      }
    } catch (_e) {}
    return [];
  })()));

  var CATEGORY_MAP = {};
  UPAY_CATEGORIES.forEach(function (c) { CATEGORY_MAP[c.id] = c; });

  function getUpayCategories() {
    return UPAY_CATEGORIES;
  }

  function getCategoryById(id) {
    return CATEGORY_MAP[id] || UPAY_CATEGORIES[0];
  }

  /* ------------------------------------------------------------------------
   * 2. LocalStorage Persistence (tsj90_upay_tracker_v1 & tsj90_branding_v1)
   * ------------------------------------------------------------------------ */
  function safeGetStorage() {
    try {
      if (root && root.localStorage) return root.localStorage;
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (_e) {}
    return null;
  }

  function createEmptyCategoryTracker(defaultClientName) {
    return {
      clientName: defaultClientName || '',
      startDate: todayIso(),
      days: {} // { "1": true, "2": true, ... }
    };
  }

  function loadAllTrackers() {
    var ls = safeGetStorage();
    if (!ls) return {};
    try {
      var raw = ls.getItem(TRACKER_STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (_e) {
      return {};
    }
  }

  function saveAllTrackers(allTrackers) {
    var ls = safeGetStorage();
    if (!ls) return false;
    try {
      ls.setItem(TRACKER_STORAGE_KEY, JSON.stringify(allTrackers || {}));
      return true;
    } catch (_e) {
      return false;
    }
  }

  function getCategoryTracker(allTrackers, catId, fallbackName) {
    var existing = allTrackers && allTrackers[catId];
    if (!existing || typeof existing !== 'object') {
      return createEmptyCategoryTracker(fallbackName);
    }
    return {
      clientName: typeof existing.clientName === 'string' ? existing.clientName : (fallbackName || ''),
      startDate: typeof existing.startDate === 'string' && existing.startDate ? existing.startDate : todayIso(),
      days: (existing.days && typeof existing.days === 'object') ? Object.assign({}, existing.days) : {}
    };
  }

  function countCompletedDays(tracker) {
    if (!tracker || !tracker.days) return 0;
    var count = 0;
    for (var d = 1; d <= 21; d++) {
      if (tracker.days[String(d)]) count++;
    }
    return count;
  }

  function resolveClientNameFromCtx(ctx) {
    if (!ctx) return '';
    var rec = ctx.rec || ctx.activeChartRecord || ctx.chart || {};
    return String(
      rec.name ||
      rec.clientName ||
      rec.fullName ||
      (rec.profile && rec.profile.name) ||
      ''
    ).trim();
  }

  function resolveBranding(ctx) {
    var src = {};
    var ls = safeGetStorage();
    if (ls) {
      try {
        var raw = ls.getItem(BRANDING_STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') src = Object.assign({}, parsed);
        }
      } catch (_e) {}
    }
    if (ctx && ctx.branding && typeof ctx.branding === 'object') {
      src = Object.assign({}, src, ctx.branding);
    }

    var brandName = String(
      src.centerName || src.brandName || src.firmName || src.clinicName || src.officeName || src.title || 'टेकरी सरकार ज्योतिष (TSJ 9.0)'
    ).trim();
    var astrologerName = String(
      src.astrologerName || src.panditName || src.name || src.author || ''
    ).trim();
    var phone = String(src.phone || src.mobile || src.whatsapp || src.contact || '').trim();
    var address = String(src.address || src.city || src.location || '').trim();
    var tagline = String(src.tagline || src.footerNote || src.subtitle || '21-दिवसीय वैदिक, लाल किताब एवं सात्विक संकल्प साधना').trim();
    var logoUrl = String(src.logoUrl || src.logo || LOGO_PATH).trim() || LOGO_PATH;

    var footerParts = [];
    if (astrologerName && astrologerName !== brandName) footerParts.push(astrologerName);
    if (phone) footerParts.push('📞 ' + phone);
    if (address) footerParts.push('📍 ' + address);

    return {
      brandName: brandName,
      astrologerName: astrologerName,
      phone: phone,
      address: address,
      tagline: tagline,
      logoUrl: logoUrl,
      footerLine: footerParts.length ? footerParts.join('  |  ') : tagline
    };
  }

  /* ------------------------------------------------------------------------
   * 3. HTML Renderers (Main View + Screenshot Card Overlay)
   * ------------------------------------------------------------------------ */
  function getCategoryStyleVars(cat) {
    var t = cat.theme;
    return [
      '--upay-primary:' + t.primary,
      '--upay-secondary:' + t.secondary,
      '--upay-accent:' + t.accent,
      '--upay-bg:' + t.bg,
      '--upay-card:' + t.cardBg,
      '--upay-border:' + t.border,
      '--upay-soft:' + t.soft,
      '--upay-text:' + t.text,
      '--upay-muted:' + t.muted,
      '--upay-grad:' + t.headerGrad
    ].join(';');
  }

  function renderCategoryGrid(state) {
    var q = String(state.searchQuery || '').trim().toLowerCase();
    var grp = String(state.groupFilter || 'ALL');
    var list = UPAY_CATEGORIES.filter(function (cat) {
      if (grp !== 'ALL' && (cat.group || 'मुख्य समस्याएँ') !== grp) return false;
      if (!q) return true;
      var hay = ((cat.title || '') + ' ' + (cat.shortTitle || '') + ' ' + (cat.planets || '') + ' ' + (cat.group || '')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    if (!list.length) {
      return '<div style="grid-column:1/-1;padding:16px;text-align:center;color:#6E5A47;">कोई समस्या नहीं मिली — कृपया खोज शब्द बदलें।</div>';
    }
    return list.map(function (cat) {
      var tr = getCategoryTracker(state.trackers, cat.id, state.defaultClientName);
      var done = countCompletedDays(tr);
      var isActive = cat.id === state.selectedCategoryId;
      var t = cat.theme;
      var cardStyle = [
        'border-color:' + (isActive ? t.primary : t.border),
        'background:' + (isActive ? t.bg : '#ffffff'),
        isActive ? ('box-shadow:0 6px 18px ' + t.soft + ';') : ''
      ].join(';');

      return (
        '<button type="button" class="tsj-upay-cat-card' + (isActive ? ' is-active' : '') + '" ' +
          'data-upay-action="select-category" data-cat-id="' + esc(cat.id) + '" style="' + esc(cardStyle) + '">' +
          '<div class="tsj-upay-cat-top">' +
            '<span class="tsj-upay-cat-icon" style="background:' + esc(t.soft) + ';color:' + esc(t.primary) + ';">' + esc(cat.icon) + '</span>' +
            '<span class="tsj-upay-cat-badge" style="background:' + esc(t.primary) + ';color:#fff;">' + done + '/21 दिन</span>' +
          '</div>' +
          '<div class="tsj-upay-cat-title" style="color:' + esc(t.text) + ';">' + esc(cat.num + '. ' + cat.shortTitle) + '</div>' +
          '<div class="tsj-upay-cat-sub">' + esc(cat.planets) + '</div>' +
          '<div class="tsj-upay-cat-bar"><span style="width:' + Math.round((done / 21) * 100) + '%;background:' + esc(t.accent) + ';"></span></div>' +
        '</button>'
      );
    }).join('');
  }

  function renderPillarCard(num, icon, pillarObj, catId, pillarKey, selectedMap, customEdits, customAdded) {
    if (!pillarObj) return '';
    var sel = selectedMap || {};
    var edits = customEdits || {};
    var added = (customAdded && Array.isArray(customAdded[catId + ':' + pillarKey])) ? customAdded[catId + ':' + pillarKey] : [];
    var sumKey = catId + ':' + pillarKey + ':summary';
    var sumChecked = sel[sumKey] !== false;
    var allLines = (pillarObj.details || []).concat(added);
    var itemsHtml = allLines.map(function (line, idx) {
      var dKey = catId + ':' + pillarKey + ':d' + idx;
      var isChk = sel[dKey] !== false;
      var displayLine = edits[dKey] !== undefined ? edits[dKey] : line;
      return '<li style="display:flex;align-items:flex-start;gap:7px;margin-bottom:5px;">' +
        '<input type="checkbox" data-upay-check="' + esc(dKey) + '"' + (isChk ? ' checked' : '') + ' style="margin-top:3px;accent-color:#8C4A1C;" aria-label="PNG में शामिल करें" />' +
        '<span style="flex:1;" data-upay-remedy-text="' + esc(dKey) + '">' + esc(displayLine) + '</span>' +
        '<button type="button" data-upay-action="edit-remedy" data-remedy-key="' + esc(dKey) + '" title="इस उपाय को एडिट करें" style="border:1px solid #d49a3a;background:#fffaf2;border-radius:6px;padding:1px 6px;font-size:11px;cursor:pointer;">✏️</button>' +
      '</li>';
    }).join('');
    return (
      '<article class="tsj-upay-pillar-card">' +
        '<div class="tsj-upay-pillar-hd">' +
          '<span class="tsj-upay-pillar-num">' + esc(num) + '</span>' +
          '<span class="tsj-upay-pillar-icon">' + esc(icon) + '</span>' +
          '<h4 style="flex:1;">' + esc(pillarObj.title) + '</h4>' +
          '<label style="font-size:11px;display:flex;align-items:center;gap:4px;cursor:pointer;color:#7A1E1E;font-weight:700;">' +
            '<input type="checkbox" data-upay-check="' + esc(sumKey) + '"' + (sumChecked ? ' checked' : '') + ' style="accent-color:#8C4A1C;" /> PNG' +
          '</label>' +
        '</div>' +
        '<div class="tsj-upay-pillar-summary">' + esc(edits[sumKey] !== undefined ? edits[sumKey] : pillarObj.summary) + '</div>' +
        '<ul class="tsj-upay-pillar-list">' + itemsHtml + '</ul>' +
        '<div style="margin-top:6px;text-align:right;">' +
          '<button type="button" data-upay-action="add-custom-remedy" data-pillar="' + esc(pillarKey) + '" style="border:1px dashed #8C4A1C;background:#fffaf2;color:#7A1E1E;border-radius:8px;padding:3px 9px;font-size:11.5px;font-weight:700;cursor:pointer;">➕ अपना उपाय जोड़ें</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderDayTrackerGrid(cat, tracker, confirmReset) {
    var done = countCompletedDays(tracker);
    var pct = Math.round((done / 21) * 100);
    var cells = [];
    for (var d = 1; d <= 21; d++) {
      var checked = !!(tracker.days && tracker.days[String(d)]);
      cells.push(
        '<button type="button" class="tsj-upay-day-btn' + (checked ? ' is-done' : '') + '" ' +
          'data-upay-action="toggle-day" data-day="' + d + '" aria-pressed="' + (checked ? 'true' : 'false') + '">' +
          '<span class="tsj-upay-day-num">दिन ' + d + '</span>' +
          '<span class="tsj-upay-day-mark">' + (checked ? '✓' : '○') + '</span>' +
        '</button>'
      );
    }

    var resetControl = confirmReset
      ? (
        '<div class="tsj-upay-reset-confirm">' +
          '<span>21 दिन रीसेट करें?</span>' +
          '<button type="button" class="tsj-upay-btn-danger" data-upay-action="confirm-reset">हाँ, रीसेट करें</button>' +
          '<button type="button" class="tsj-upay-btn-ghost" data-upay-action="cancel-reset">नहीं</button>' +
        '</div>'
      )
      : '<button type="button" class="tsj-upay-btn-ghost" data-upay-action="ask-reset">↺ ट्रैकर रीसेट</button>';

    return (
      '<section class="tsj-upay-tracker-card">' +
        '<div class="tsj-upay-tracker-hd">' +
          '<div>' +
            '<h3>6️⃣ 21-दिन संकल्प ट्रैकर (Sankalp Check-Grid)</h3>' +
            '<p>प्रत्येक दिन उपाय पूर्ण होने पर तिथि चिह्नित करें — डेटा स्वतः सुरक्षित रहेगा।</p>' +
          '</div>' +
          '<div class="tsj-upay-progress-pill">' + done + ' / 21 पूर्ण (' + pct + '%)</div>' +
        '</div>' +
        '<div class="tsj-upay-progress-track"><div class="tsj-upay-progress-fill" style="width:' + pct + '%;"></div></div>' +
        '<div class="tsj-upay-client-row">' +
          '<label class="tsj-upay-field">' +
            '<span>जातक का नाम (वैकल्पिक)</span>' +
            '<input type="text" class="tsj-upay-input" data-upay-input="client-name" ' +
              'placeholder="उदा. श्री राजेश शर्मा" value="' + esc(tracker.clientName || '') + '" />' +
          '</label>' +
          '<label class="tsj-upay-field">' +
            '<span>संकल्प प्रारंभ तिथि</span>' +
            '<input type="date" class="tsj-upay-input" data-upay-input="start-date" value="' + esc(tracker.startDate || todayIso()) + '" />' +
          '</label>' +
        '</div>' +
        '<div class="tsj-upay-day-grid">' + cells.join('') + '</div>' +
        '<div class="tsj-upay-tracker-actions">' +
          '<button type="button" class="tsj-upay-btn-primary" data-upay-action="mark-next-day">' +
            (done >= 21 ? '🎉 21-दिन संकल्प पूर्ण!' : ('✓ अगला दिन (दिन ' + (done + 1) + ') पूर्ण चिह्नित करें')) +
          '</button>' +
          resetControl +
        '</div>' +
      '</section>'
    );
  }

  function renderScreenshotOverlay(cat, tracker, branding) {
    var done = countCompletedDays(tracker);
    var clientLabel = tracker.clientName ? ('जातक: ' + tracker.clientName) : 'व्यक्तिगत 21-दिवसीय साधना पत्रक';
    var dateLabel = tracker.startDate ? ('प्रारंभ: ' + formatDateHi(tracker.startDate)) : ('अवधि: 21 दिन');
    var p = cat.pillars;

    var miniBoxes = [];
    for (var d = 1; d <= 21; d++) {
      var isDone = !!(tracker.days && tracker.days[String(d)]);
      miniBoxes.push('<span class="tsj-upay-ss-day' + (isDone ? ' is-done' : '') + '">' + d + '</span>');
    }

    return (
      '<div class="tsj-upay-ss-overlay" role="dialog" aria-modal="true" aria-label="स्क्रीनशॉट कार्ड व्यू">' +
        '<div class="tsj-upay-ss-topbar">' +
          '<button type="button" class="tsj-upay-ss-export" data-upay-action="export-png">🖼️ PNG सेव</button>' +
          '<button type="button" class="tsj-upay-ss-close" data-upay-action="close-screenshot">✕ बंद करें</button>' +
        '</div>' +
        '<div class="tsj-upay-ss-poster" style="' + esc(getCategoryStyleVars(cat)) + '">' +
          '<div class="tsj-upay-ss-head" style="background:' + esc(cat.theme.headerGrad) + ';">' +
            '<div class="tsj-upay-ss-brand">' +
              '<img src="' + esc(branding.logoUrl) + '" alt="Tekri Sarkar Jyotish" class="tsj-upay-ss-logo" data-upay-logo="1" />' +
              '<div>' +
                '<div class="tsj-upay-ss-brand-name">' + esc(branding.brandName) + '</div>' +
                '<div class="tsj-upay-ss-brand-sub">21-दिवसीय 6-स्तंभ उपाय एवं संकल्प कार्ड</div>' +
              '</div>' +
            '</div>' +
            '<div class="tsj-upay-ss-cat-title">' + esc(cat.icon + ' ' + cat.title) + '</div>' +
            '<div class="tsj-upay-ss-meta">' +
              '<span>' + esc(clientLabel) + '</span>' +
              '<span>' + esc(dateLabel) + '</span>' +
              '<span>प्रगति: ' + done + '/21 दिन</span>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-upay-ss-body">' +
            '<div class="tsj-upay-ss-row"><strong>1️⃣ वैदिक उपाय:</strong> <span>' + esc(p.vedic.summary) + '</span></div>' +
            '<div class="tsj-upay-ss-row"><strong>2️⃣ लाल किताब टोटका:</strong> <span>' + esc(p.lalkitab.summary) + '</span></div>' +
            '<div class="tsj-upay-ss-row"><strong>3️⃣ दान-पुण्य:</strong> <span>' + esc(p.daan.summary) + '</span></div>' +
            '<div class="tsj-upay-ss-row"><strong>4️⃣ जीव-सेवा व प्रकृति:</strong> <span>' + esc(p.jeevseva.summary) + '</span></div>' +
            '<div class="tsj-upay-ss-row"><strong>5️⃣ योग व सात्विक दिनचर्या:</strong> <span>' + esc(p.dincharya.summary) + '</span></div>' +
            '<div class="tsj-upay-ss-tracker">' +
              '<div class="tsj-upay-ss-tracker-lbl">6️⃣ 21-दिन संकल्प ट्रैकर (' + done + '/21 पूर्ण)</div>' +
              '<div class="tsj-upay-ss-days">' + miniBoxes.join('') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-upay-ss-foot">' +
            '<strong>' + esc(branding.brandName) + '</strong>' +
            '<span>' + esc(branding.footerLine) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderUpayHtml(state, ctx) {
    var st = state || {};
    var cat = getCategoryById(st.selectedCategoryId);
    var tracker = getCategoryTracker(st.trackers, cat.id, st.defaultClientName);
    var branding = resolveBranding(ctx);
    if (ctx && ctx.customPng) {
      if (ctx.customPng.brandName) branding.brandName = ctx.customPng.brandName;
      if (ctx.customPng.astrologerName) branding.astrologerName = ctx.customPng.astrologerName;
      if (ctx.customPng.mobileNumber) branding.mobileNumber = ctx.customPng.mobileNumber;
      if (ctx.customPng.footerNote) branding.footerNote = ctx.customPng.footerNote;
    }
    var hasBack = !!(ctx && typeof ctx.onBack === 'function');
    var p = cat.pillars;

    var backBtn = hasBack
      ? '<button type="button" class="tsj-upay-btn-back" data-upay-action="go-back">← वापस</button>'
      : '';

    var toastHtml = st.toast
      ? '<div class="tsj-upay-toast" role="status">' + esc(st.toast) + '</div>'
      : '';

    var overlayHtml = st.screenshotMode
      ? renderScreenshotOverlay(cat, tracker, branding)
      : '';

    return (
      '<div class="tsj-upay-root" style="' + esc(getCategoryStyleVars(cat)) + '">' +
        '<header class="tsj-upay-topbar">' +
          '<div class="tsj-upay-topbar-left">' +
            backBtn +
            '<div>' +
              '<h2>🪔 21-दिवसीय 6-स्तंभ उपाय व संकल्प केंद्र</h2>' +
              '<p>8 समस्या श्रेणियाँ · वैदिक, लाल किताब, दान, जीव-सेवा, दिनचर्या एवं 21-दिन ट्रैकर</p>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-upay-topbar-actions">' +
            '<button type="button" class="tsj-upay-btn-outline" data-upay-action="open-screenshot">📸 स्क्रीनशॉट कार्ड व्यू</button>' +
            '<button type="button" class="tsj-upay-btn-outline" data-upay-action="export-png">🖼️ PNG कार्ड सेव करें</button>' +
            '<button type="button" class="tsj-upay-btn-primary" data-upay-action="export-pdf">📄 21-दिन PDF सेव करें</button>' +
          '</div>' +
        '</header>' +
        toastHtml +
        '<section class="tsj-upay-cat-section">' +
          '<div class="tsj-upay-section-lbl">समस्या श्रेणी चुनें (8 श्रेणियाँ — प्रत्येक का अपना रंग व 6-स्तंभ पैकेज):</div>' +
          '<div class="tsj-upay-filter-bar" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;align-items:center;">' +
            '<input type="search" class="tsj-upay-input" data-upay-input="search-problem" value="' + esc(st.searchQuery || '') + '" placeholder="🔍 77 समस्याएँ खोजें (जैसे: नौकरी, कर्ज, विवाह, वास्तु, शनि...)" style="flex:1;min-width:210px;" />' +
            '<select class="tsj-upay-input" data-upay-input="group-filter" style="max-width:220px;">' +
              '<option value="ALL">सभी श्रेणियाँ (77 समस्याएँ)</option>' +
              '<option value="करियर व शिक्षा">करियर व शिक्षा</option>' +
              '<option value="व्यापार व धन">व्यापार व धन</option>' +
              '<option value="विवाह व दांपत्य">विवाह व दांपत्य</option>' +
              '<option value="संतान व शिक्षा">संतान व शिक्षा</option>' +
              '<option value="स्वास्थ्य व आयु">स्वास्थ्य व आयु</option>' +
              '<option value="कोर्ट व शत्रु">कोर्ट व शत्रु</option>' +
              '<option value="ग्रह व दोष">ग्रह व दोष</option>' +
              '<option value="वास्तु व संपत्ति">वास्तु व संपत्ति</option>' +
              '<option value="विदेश व यात्रा">विदेश व यात्रा</option>' +
              '<option value="आध्यात्म व स्वभाव">आध्यात्म व स्वभाव</option>' +
            '</select>' +
          '</div>' +
          '<div class="tsj-upay-cat-grid" style="max-height:360px;overflow-y:auto;padding-right:4px;">' + renderCategoryGrid(st) + '</div>' +
        '</section>' +
        '<section class="tsj-upay-hero" style="background:' + esc(cat.theme.headerGrad) + ';">' +
          '<div class="tsj-upay-hero-badge">' + esc(cat.icon + ' श्रेणी ' + cat.num + ' · ' + cat.planets) + '</div>' +
          '<h3>' + esc(cat.title) + '</h3>' +
          '<div class="tsj-upay-hero-actions">' +
            '<button type="button" class="tsj-upay-hero-btn" data-upay-action="open-screenshot">📸 स्क्रीनशॉट कार्ड व्यू</button>' +
            '<button type="button" class="tsj-upay-hero-btn" data-upay-action="export-png">🖼️ PNG कार्ड सेव करें</button>' +
            '<button type="button" class="tsj-upay-hero-btn is-gold" data-upay-action="export-pdf">📄 21-दिन PDF सेव करें</button>' +
          '</div>' +
        '</section>' +
        '<div class="tsj-upay-custom-png-box" style="background:#FFF8EC;border:1px solid #d49a3a;border-radius:12px;padding:12px;margin-bottom:14px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<strong style="color:#7A1E1E;font-size:14px;">🎨 कस्टम PNG स्क्रीनशॉट व ब्रांडिंग सेटिंग्स (नीचे टिक किए गए उपाय ही PNG में आएँगे)</strong>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="tsj-upay-btn-outline" data-upay-action="ai-tailor-upay">✨ Gemini AI उपाय एडवाइजर</button>' +
              '<button type="button" class="tsj-upay-btn-primary" data-upay-action="export-png">🖼️ टिक किए उपायों की कस्टम PNG बनाएँ</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">' +
            '<input type="text" class="tsj-upay-input" data-upay-input="custom-brand" value="' + esc(st.customPng && st.customPng.brandName || branding.brandName) + '" placeholder="संस्थान / ऐप नाम (जैसे: टेकरी सरकार ज्योतिष)" />' +
            '<input type="text" class="tsj-upay-input" data-upay-input="custom-astrologer" value="' + esc(st.customPng && st.customPng.astrologerName || '') + '" placeholder="ज्योतिषी का नाम (जैसे: पं. अंकित शर्मा)" />' +
            '<input type="text" class="tsj-upay-input" data-upay-input="custom-mobile" value="' + esc(st.customPng && st.customPng.mobileNumber || '') + '" placeholder="मोबाइल नंबर (जैसे: +91 98...)" />' +
            '<input type="text" class="tsj-upay-input" data-upay-input="custom-note" value="' + esc(st.customPng && st.customPng.footerNote || '') + '" placeholder="विशेष संकल्प / नोट" />' +
          '</div>' +
        '</div>' +
        '<div class="tsj-upay-pillars-grid">' +
          renderPillarCard('1️⃣', '🕉️', p.vedic, cat.id, 'vedic', st.selectedRemedies, st.customEdits, st.customAdded) +
          renderPillarCard('2️⃣', '📕', p.lalkitab, cat.id, 'lalkitab', st.selectedRemedies, st.customEdits, st.customAdded) +
          renderPillarCard('3️⃣', '🎁', p.daan, cat.id, 'daan', st.selectedRemedies, st.customEdits, st.customAdded) +
          renderPillarCard('4️⃣', '🐄', p.jeevseva, cat.id, 'jeevseva', st.selectedRemedies, st.customEdits, st.customAdded) +
          renderPillarCard('5️⃣', '🧘', p.dincharya, cat.id, 'dincharya', st.selectedRemedies, st.customEdits, st.customAdded) +
          (p.ratna_jadi ? renderPillarCard('6️⃣', '💎', p.ratna_jadi, cat.id, 'ratna_jadi', st.selectedRemedies, st.customEdits, st.customAdded) : '') +
        '</div>' +
        renderDayTrackerGrid(cat, tracker, st.confirmReset) +
        overlayHtml +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
   * 4. Print-Ready 21-Day PDF HTML Builder
   * ------------------------------------------------------------------------ */
  function buildUpayPdfHtml(category, trackerData, ctx) {
    var cat = category || UPAY_CATEGORIES[0];
    var tr = trackerData || createEmptyCategoryTracker('');
    var branding = resolveBranding(ctx);
    var p = cat.pillars;
    var done = countCompletedDays(tr);
    var t = cat.theme;

    function pillarBlock(numLabel, obj) {
      var list = (obj.details || []).map(function (item) {
        return '<li>' + esc(item) + '</li>';
      }).join('');
      return (
        '<div style="border:1px solid ' + esc(t.border) + ';border-left:5px solid ' + esc(t.primary) + ';border-radius:10px;padding:12px 14px;margin-bottom:10px;background:#fff;">' +
          '<h3 style="margin:0 0 6px;color:' + esc(t.primary) + ';font-size:15px;">' + esc(numLabel + ' ' + obj.title) + '</h3>' +
          '<p style="margin:0 0 6px;font-weight:bold;color:#1f2937;font-size:13px;">मुख्य सूत्र: ' + esc(obj.summary) + '</p>' +
          '<ul style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.55;color:#374151;">' + list + '</ul>' +
        '</div>'
      );
    }

    var dayCells = [];
    for (var d = 1; d <= 21; d++) {
      var checked = !!(tr.days && tr.days[String(d)]);
      dayCells.push(
        '<td style="border:1px solid ' + esc(t.border) + ';padding:6px 4px;text-align:center;font-size:12px;background:' + (checked ? t.bg : '#fff') + ';font-weight:' + (checked ? 'bold' : 'normal') + ';">' +
          'दिन ' + d + '<br>' + (checked ? '☑ पूर्ण' : '☐') +
        '</td>'
      );
    }
    var rows = [];
    for (var r = 0; r < 3; r++) {
      rows.push('<tr>' + dayCells.slice(r * 7, r * 7 + 7).join('') + '</tr>');
    }

    return (
      '<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8">' +
      '<title>' + esc(cat.shortTitle + ' — 21-दिन उपाय रिपोर्ट') + '</title></head>' +
      '<body style="font-family:Noto Sans Devanagari,Arial,sans-serif;color:#1f2937;margin:0;padding:18px;background:#fff;">' +
        '<div style="background:' + esc(t.primary) + ';color:#fff;padding:16px 18px;border-radius:12px;margin-bottom:14px;">' +
          '<div style="font-size:13px;opacity:0.9;">' + esc(branding.brandName) + ' — 21-दिवसीय 6-स्तंभ उपाय पैकेज</div>' +
          '<h1 style="margin:4px 0 6px;font-size:20px;">' + esc(cat.icon + ' ' + cat.title) + '</h1>' +
          '<div style="font-size:12.5px;">' +
            'जातक: <strong>' + esc(tr.clientName || 'व्यक्तिगत साधना') + '</strong> &nbsp;|&nbsp; ' +
            'प्रारंभ तिथि: <strong>' + esc(formatDateHi(tr.startDate) || 'आज से 21 दिन') + '</strong> &nbsp;|&nbsp; ' +
            'संकल्प प्रगति: <strong>' + done + '/21 दिन</strong>' +
          '</div>' +
        '</div>' +
        pillarBlock('1.', p.vedic) +
        pillarBlock('2.', p.lalkitab) +
        pillarBlock('3.', p.daan) +
        pillarBlock('4.', p.jeevseva) +
        pillarBlock('5.', p.dincharya) +
        '<div style="margin-top:12px;">' +
          '<h3 style="margin:0 0 8px;color:' + esc(t.primary) + ';font-size:15px;">6. 21-दिन संकल्प ट्रैकर (Sankalp Checklist)</h3>' +
          '<table style="width:100%;border-collapse:collapse;">' + rows.join('') + '</table>' +
        '</div>' +
        '<div style="margin-top:14px;padding-top:10px;border-top:1px solid #d1d5db;font-size:12px;color:#4b5563;display:flex;justify-content:space-between;">' +
          '<span><strong>' + esc(branding.brandName) + '</strong></span>' +
          '<span>' + esc(branding.footerLine) + '</span>' +
        '</div>' +
      '</body></html>'
    );
  }

  /* ------------------------------------------------------------------------
   * 5. Offline HTML5 Canvas PNG Card Renderer + Download / Capacitor Share
   * ------------------------------------------------------------------------ */
  function wrapCanvasText(ctx2d, text, maxWidth) {
    var words = String(text || '').split(/\s+/);
    var lines = [];
    var current = '';
    for (var i = 0; i < words.length; i++) {
      var test = current ? (current + ' ' + words[i]) : words[i];
      if (ctx2d.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function drawRoundedRect(ctx2d, x, y, w, h, r) {
    var radius = Math.min(r, w / 2, h / 2);
    ctx2d.beginPath();
    ctx2d.moveTo(x + radius, y);
    ctx2d.arcTo(x + w, y, x + w, y + h, radius);
    ctx2d.arcTo(x + w, y + h, x, y + h, radius);
    ctx2d.arcTo(x, y + h, x, y, radius);
    ctx2d.arcTo(x, y, x + w, y, radius);
    ctx2d.closePath();
  }

  function loadImageSafe(src) {
    return new Promise(function (resolve) {
      if (typeof Image === 'undefined' || !src) {
        resolve(null);
        return;
      }
      var img = new Image();
      var settled = false;
      var timer = setTimeout(function () {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      }, 1500);
      img.onload = function () {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(img);
        }
      };
      img.onerror = function () {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(null);
        }
      };
      img.src = src;
    });
  }

  async function renderUpayCardToCanvas(category, trackerData, ctx) {
    if (typeof document === 'undefined') return null;
    var cat = category || UPAY_CATEGORIES[0];
    var tr = trackerData || createEmptyCategoryTracker('');
    var branding = resolveBranding(ctx);
    var t = cat.theme;
    var done = countCompletedDays(tr);

    var W = 1080;
    var H = 1520;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var c = canvas.getContext('2d');
    if (!c) return null;

    // Outer background
    c.fillStyle = t.canvasLight || '#f8fafc';
    c.fillRect(0, 0, W, H);

    // Outer decorative border
    c.strokeStyle = t.accent;
    c.lineWidth = 8;
    drawRoundedRect(c, 22, 22, W - 44, H - 44, 28);
    c.stroke();

    // Header band
    var grad = c.createLinearGradient(0, 22, W, 300);
    grad.addColorStop(0, t.canvasBg || t.primary);
    grad.addColorStop(1, t.secondary || t.primary);
    c.fillStyle = grad;
    drawRoundedRect(c, 34, 34, W - 68, 268, 22);
    c.fill();

    // Optional Logo
    var logoImg = await loadImageSafe(branding.logoUrl);
    var textStartX = 68;
    if (logoImg) {
      c.save();
      drawRoundedRect(c, 64, 58, 86, 86, 16);
      c.clip();
      c.fillStyle = '#ffffff';
      c.fillRect(64, 58, 86, 86);
      c.drawImage(logoImg, 66, 60, 82, 82);
      c.restore();
      textStartX = 170;
    }

    c.fillStyle = t.canvasAccent || '#fbbf24';
    c.font = 'bold 30px "Noto Sans Devanagari", Arial, sans-serif';
    c.fillText(branding.brandName, textStartX, 96);

    c.fillStyle = 'rgba(255,255,255,0.92)';
    c.font = '22px "Noto Sans Devanagari", Arial, sans-serif';
    c.fillText('21-दिवसीय 6-स्तंभ वैदिक एवं लाल किताब उपाय कार्ड', textStartX, 132);

    // Category Title
    c.fillStyle = '#ffffff';
    c.font = 'bold 32px "Noto Sans Devanagari", Arial, sans-serif';
    var titleLines = wrapCanvasText(c, cat.icon + ' ' + cat.title, W - 140);
    var ty = 192;
    for (var ti = 0; ti < Math.min(titleLines.length, 2); ti++) {
      c.fillText(titleLines[ti], 68, ty);
      ty += 40;
    }

    // Meta row (Client + Start Date + Progress)
    c.fillStyle = t.canvasAccent || '#fde68a';
    c.font = 'bold 22px "Noto Sans Devanagari", Arial, sans-serif';
    var metaStr = (tr.clientName ? ('जातक: ' + tr.clientName + '  |  ') : '') +
      'प्रारंभ: ' + (formatDateHi(tr.startDate) || 'आज से') +
      '  |  संकल्प: ' + done + '/21 दिन';
    c.fillText(metaStr, 68, 280, W - 136);

    // Selected 6 Pillars cards (respects per-remedy checkboxes)
    var p = cat.pillars;
    var selMap = (ctx && ctx.selectedRemedies) ? ctx.selectedRemedies : {};
    var allRows = [
      { key: 'vedic', label: '1. वैदिक उपाय', obj: p.vedic },
      { key: 'lalkitab', label: '2. लाल किताब टोटका', obj: p.lalkitab },
      { key: 'daan', label: '3. दान-पुण्य उपाय', obj: p.daan },
      { key: 'jeevseva', label: '4. जीव-सेवा / रत्न-रुद्राक्ष', obj: p.jeevseva },
      { key: 'dincharya', label: '5. योग व सात्विक दिनचर्या', obj: p.dincharya },
      { key: 'ratna_jadi', label: '6. जड़, वनस्पति व रत्न', obj: p.ratna_jadi }
    ];
    var pillarRows = [];
    for (var ri = 0; ri < allRows.length; ri++) {
      var ar = allRows[ri];
      if (!ar.obj) continue;
      var sumKey = cat.id + ':' + ar.key + ':summary';
      var dets = Array.isArray(ar.obj.details) ? ar.obj.details : [];
      var tickedDets = dets.filter(function (_d, idx) { return selMap[cat.id + ':' + ar.key + ':d' + idx] !== false; });
      if (selMap[sumKey] !== false) {
        pillarRows.push({ label: ar.label, text: ar.obj.summary });
      } else if (tickedDets.length > 0) {
        pillarRows.push({ label: ar.label, text: tickedDets[0] });
      }
    }
    if (!pillarRows.length && p.vedic) {
      pillarRows.push({ label: '1. वैदिक उपाय', text: p.vedic.summary });
    }
    pillarRows = pillarRows.slice(0, 5);

    var curY = 328;
    for (var pi = 0; pi < pillarRows.length; pi++) {
      var pr = pillarRows[pi];
      c.fillStyle = '#ffffff';
      drawRoundedRect(c, 48, curY, W - 96, 146, 16);
      c.fill();
      c.strokeStyle = t.border;
      c.lineWidth = 2;
      c.stroke();

      // Left accent bar
      c.fillStyle = t.primary;
      drawRoundedRect(c, 48, curY, 10, 146, 6);
      c.fill();

      c.fillStyle = t.primary;
      c.font = 'bold 25px "Noto Sans Devanagari", Arial, sans-serif';
      c.fillText(pr.label, 76, curY + 40);

      c.fillStyle = '#1f2937';
      c.font = '23px "Noto Sans Devanagari", Arial, sans-serif';
      var lines = wrapCanvasText(c, pr.text, W - 165);
      if (lines.length > 2) {
        c.font = '20px "Noto Sans Devanagari", Arial, sans-serif';
        lines = wrapCanvasText(c, pr.text, W - 165);
        var ly3 = curY + 70;
        for (var li3 = 0; li3 < Math.min(lines.length, 3); li3++) {
          c.fillText(lines[li3], 76, ly3, W - 165);
          ly3 += 27;
        }
      } else {
        var ly = curY + 78;
        for (var li = 0; li < lines.length; li++) {
          c.fillText(lines[li], 76, ly, W - 165);
          ly += 34;
        }
      }
      curY += 162;
    }

    // 6. 21-Day Tracker Strip
    c.fillStyle = '#ffffff';
    drawRoundedRect(c, 48, curY, W - 96, 224, 16);
    c.fill();
    c.strokeStyle = t.border;
    c.lineWidth = 2;
    c.stroke();

    c.fillStyle = t.primary;
    c.font = 'bold 25px "Noto Sans Devanagari", Arial, sans-serif';
    c.fillText('6. 21-दिन संकल्प ट्रैकर (' + done + '/21 दिन पूर्ण)', 76, curY + 42);

    var boxW = 122;
    var boxH = 42;
    var gapX = 14;
    var gapY = 12;
    var gridX = 76;
    var gridY = curY + 62;
    for (var d = 1; d <= 21; d++) {
      var col = (d - 1) % 7;
      var row = Math.floor((d - 1) / 7);
      var bx = gridX + col * (boxW + gapX);
      var by = gridY + row * (boxH + gapY);
      var isDone = !!(tr.days && tr.days[String(d)]);

      c.fillStyle = isDone ? t.primary : t.bg;
      drawRoundedRect(c, bx, by, boxW, boxH, 10);
      c.fill();
      c.strokeStyle = isDone ? t.primary : t.border;
      c.lineWidth = 1.5;
      c.stroke();

      c.fillStyle = isDone ? '#ffffff' : t.text;
      c.font = 'bold 19px "Noto Sans Devanagari", Arial, sans-serif';
      c.fillText((isDone ? '✓ ' : '') + 'दिन ' + d, bx + 20, by + 28);
    }

    // Footer Branding
    var footY = H - 102;
    c.fillStyle = t.canvasBg || t.primary;
    drawRoundedRect(c, 34, footY, W - 68, 68, 16);
    c.fill();

    c.fillStyle = t.canvasAccent || '#fde68a';
    c.font = 'bold 22px "Noto Sans Devanagari", Arial, sans-serif';
    c.fillText(branding.brandName, 60, footY + 30, W - 120);

    c.fillStyle = '#ffffff';
    c.font = '19px "Noto Sans Devanagari", Arial, sans-serif';
    c.fillText(branding.footerLine, 60, footY + 54, W - 120);

    return canvas;
  }

  function canvasToPngBlob(canvas) {
    return new Promise(function (resolve) {
      if (!canvas) {
        resolve(null);
        return;
      }
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(function (blob) { resolve(blob || null); }, 'image/png');
      } else {
        resolve(null);
      }
    });
  }

  async function saveCanvasAsPng(canvas, fileName, title) {
    if (!canvas) return { ok: false, error: 'Canvas unavailable' };
    var dataUrl = canvas.toDataURL('image/png');
    var base64Data = dataUrl.split(',')[1] || '';

    // 0. Preferred: TsjPdfSaver.savePngDataUrl (handles Capacitor + Blob cleanly)
    var pdfSaver = (root && root.TsjPdfSaver) || (typeof TsjPdfSaver !== 'undefined' ? TsjPdfSaver : null);
    if (pdfSaver && typeof pdfSaver.savePngDataUrl === 'function') {
      try {
        var saverRes = await pdfSaver.savePngDataUrl({
          dataUrl: dataUrl,
          fileName: fileName,
          defaultFileName: fileName,
          title: title
        });
        if (saverRes && saverRes.ok) {
          return saverRes;
        }
      } catch (_psErr) {
        // Fall through to Capacitor / Blob fallback
      }
    }

    // 1. Capacitor Native Android Filesystem + Share fallback
    var cap = root && root.Capacitor;
    var plugins = cap && cap.Plugins;
    if (plugins && plugins.Filesystem && typeof plugins.Filesystem.writeFile === 'function') {
      try {
        var dirDocs = (plugins.Filesystem.Directory && plugins.Filesystem.Directory.Documents) || 'DOCUMENTS';
        var dirCache = (plugins.Filesystem.Directory && plugins.Filesystem.Directory.Cache) || 'CACHE';
        var writeRes = null;
        try {
          writeRes = await plugins.Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: dirDocs,
            recursive: true
          });
        } catch (_docsErr) {
          writeRes = await plugins.Filesystem.writeFile({
            path: fileName,
            data: base64Data,
            directory: dirCache,
            recursive: true
          });
        }
        if (plugins.Share && typeof plugins.Share.share === 'function') {
          try {
            await plugins.Share.share({
              title: title,
              text: fileName,
              files: writeRes && writeRes.uri ? [writeRes.uri] : undefined,
              dialogTitle: 'PNG उपाय कार्ड सेव या शेयर करें'
            });
          } catch (_shareErr) {}
        }
        return { ok: true, method: 'capacitor-filesystem-share', fileName: fileName };
      } catch (_capErr) {
        // Fall through to browser Blob download
      }
    }

    // 2. Browser PNG Blob Download
    try {
      var blob = await canvasToPngBlob(canvas);
      var url = blob && typeof URL !== 'undefined' && URL.createObjectURL
        ? URL.createObjectURL(blob)
        : dataUrl;
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        if (blob && typeof URL !== 'undefined' && URL.revokeObjectURL) {
          URL.revokeObjectURL(url);
        }
      }, 800);
      return { ok: true, method: 'blob-download', fileName: fileName };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Download failed' };
    }
  }

  /* ------------------------------------------------------------------------
   * 6. Scoped Mobile-First CSS Styles
   * ------------------------------------------------------------------------ */
  function getUpayStyles() {
    return [
      '.tsj-upay-root{font-family:inherit;color:var(--upay-text,#1f2937);max-width:1120px;margin:0 auto;padding:12px;box-sizing:border-box;}',
      '.tsj-upay-root *{box-sizing:border-box;}',
      '.tsj-upay-topbar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--upay-border,#e5e7eb);}',
      '.tsj-upay-topbar-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap;}',
      '.tsj-upay-topbar h2{margin:0;font-size:1.15rem;color:var(--upay-primary,#7c2d12);}',
      '.tsj-upay-topbar p{margin:2px 0 0;font-size:0.8rem;color:#6b7280;}',
      '.tsj-upay-topbar-actions{display:flex;gap:8px;flex-wrap:wrap;}',
      '.tsj-upay-btn-back,.tsj-upay-btn-outline,.tsj-upay-btn-primary,.tsj-upay-btn-ghost,.tsj-upay-btn-danger{min-height:44px;padding:8px 14px;border-radius:10px;font-weight:700;font-size:0.85rem;cursor:pointer;transition:transform 0.12s ease,opacity 0.15s ease;}',
      '.tsj-upay-btn-back{background:#fff;border:1px solid #d1d5db;color:#111827;}',
      '.tsj-upay-btn-outline{background:#fff;border:1px solid var(--upay-primary,#7c2d12);color:var(--upay-primary,#7c2d12);}',
      '.tsj-upay-btn-primary{background:var(--upay-primary,#7c2d12);border:none;color:#fff;}',
      '.tsj-upay-btn-ghost{background:transparent;border:1px solid #d1d5db;color:#4b5563;}',
      '.tsj-upay-btn-danger{background:#dc2626;border:none;color:#fff;}',
      '.tsj-upay-toast{padding:10px 14px;border-radius:10px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.45);color:#065f46;font-size:0.86rem;font-weight:700;margin-bottom:12px;}',
      '.tsj-upay-section-lbl{font-size:0.84rem;font-weight:700;color:#4b5563;margin-bottom:8px;}',
      '.tsj-upay-cat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:14px;}',
      '.tsj-upay-cat-card{text-align:left;padding:12px;border-radius:14px;border:2px solid #e5e7eb;background:#fff;cursor:pointer;display:flex;flex-direction:column;gap:6px;transition:transform 0.12s ease,box-shadow 0.15s ease;}',
      '.tsj-upay-cat-card:active{transform:scale(0.98);}',
      '.tsj-upay-cat-top{display:flex;justify-content:space-between;align-items:center;gap:8px;}',
      '.tsj-upay-cat-icon{width:36px;height:36px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;font-size:1.2rem;}',
      '.tsj-upay-cat-badge{font-size:0.74rem;font-weight:700;padding:3px 9px;border-radius:999px;}',
      '.tsj-upay-cat-title{font-size:0.9rem;font-weight:800;line-height:1.3;}',
      '.tsj-upay-cat-sub{font-size:0.75rem;color:#6b7280;}',
      '.tsj-upay-cat-bar{height:5px;border-radius:999px;background:rgba(0,0,0,0.08);overflow:hidden;margin-top:2px;}',
      '.tsj-upay-cat-bar span{display:block;height:100%;border-radius:999px;}',
      '.tsj-upay-hero{border-radius:16px;padding:16px;color:#fff;margin-bottom:14px;box-shadow:0 8px 24px rgba(0,0,0,0.12);}',
      '.tsj-upay-hero-badge{display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.18);font-size:0.78rem;font-weight:700;margin-bottom:6px;}',
      '.tsj-upay-hero h3{margin:0 0 10px;font-size:1.15rem;line-height:1.35;}',
      '.tsj-upay-hero-actions{display:flex;gap:8px;flex-wrap:wrap;}',
      '.tsj-upay-hero-btn{min-height:42px;padding:8px 14px;border-radius:10px;border:1px solid rgba(255,255,255,0.45);background:rgba(255,255,255,0.14);color:#fff;font-weight:700;font-size:0.84rem;cursor:pointer;}',
      '.tsj-upay-hero-btn.is-gold{background:#fbbf24;color:#111827;border-color:#fbbf24;}',
      '.tsj-upay-pillars-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;margin-bottom:14px;}',
      '.tsj-upay-pillar-card{background:var(--upay-card,#fff);border:1px solid var(--upay-border,#e5e7eb);border-top:4px solid var(--upay-primary,#7c2d12);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;}',
      '.tsj-upay-pillar-hd{display:flex;align-items:center;gap:8px;}',
      '.tsj-upay-pillar-num{font-size:1.05rem;}',
      '.tsj-upay-pillar-icon{font-size:1.1rem;}',
      '.tsj-upay-pillar-hd h4{margin:0;font-size:0.96rem;color:var(--upay-primary,#7c2d12);}',
      '.tsj-upay-pillar-summary{padding:8px 10px;border-radius:10px;background:var(--upay-bg,#f9fafb);border:1px solid var(--upay-border,#e5e7eb);font-size:0.84rem;font-weight:700;color:var(--upay-text,#111827);}',
      '.tsj-upay-pillar-list{margin:0;padding-left:18px;font-size:0.83rem;line-height:1.55;color:#374151;}',
      '.tsj-upay-pillar-list li{margin-bottom:5px;}',
      '.tsj-upay-tracker-card{background:#fff;border:2px solid var(--upay-border,#e5e7eb);border-radius:16px;padding:16px;margin-bottom:16px;}',
      '.tsj-upay-tracker-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:10px;}',
      '.tsj-upay-tracker-hd h3{margin:0 0 2px;font-size:1.02rem;color:var(--upay-primary,#7c2d12);}',
      '.tsj-upay-tracker-hd p{margin:0;font-size:0.8rem;color:#6b7280;}',
      '.tsj-upay-progress-pill{padding:6px 12px;border-radius:999px;background:var(--upay-primary,#7c2d12);color:#fff;font-size:0.82rem;font-weight:800;}',
      '.tsj-upay-progress-track{height:10px;border-radius:999px;background:var(--upay-soft,rgba(0,0,0,0.08));overflow:hidden;margin-bottom:12px;}',
      '.tsj-upay-progress-fill{height:100%;border-radius:999px;background:var(--upay-accent,#d97706);transition:width 0.2s ease;}',
      '.tsj-upay-client-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:12px;}',
      '.tsj-upay-field{display:flex;flex-direction:column;gap:4px;font-size:0.8rem;font-weight:700;color:#374151;}',
      '.tsj-upay-input{min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--upay-border,#d1d5db);font-size:0.9rem;color:#111827;background:#fff;width:100%;}',
      '.tsj-upay-day-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;margin-bottom:12px;}',
      '@media (max-width:560px){.tsj-upay-day-grid{grid-template-columns:repeat(3,minmax(0,1fr));}}',
      '.tsj-upay-day-btn{min-height:48px;padding:6px 4px;border-radius:10px;border:1px solid var(--upay-border,#d1d5db);background:var(--upay-bg,#f9fafb);color:var(--upay-text,#111827);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;font-weight:700;}',
      '.tsj-upay-day-btn.is-done{background:var(--upay-primary,#7c2d12);border-color:var(--upay-primary,#7c2d12);color:#fff;}',
      '.tsj-upay-day-num{font-size:0.74rem;}',
      '.tsj-upay-day-mark{font-size:0.95rem;}',
      '.tsj-upay-tracker-actions{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;}',
      '.tsj-upay-reset-confirm{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.82rem;font-weight:700;}',
      '.tsj-upay-ss-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.88);overflow-y:auto;padding:12px;display:flex;flex-direction:column;align-items:center;}',
      '.tsj-upay-ss-topbar{width:100%;max-width:540px;display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px;}',
      '.tsj-upay-ss-close,.tsj-upay-ss-export{min-height:40px;padding:6px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.35);background:rgba(255,255,255,0.14);color:#fff;font-weight:700;font-size:0.82rem;cursor:pointer;}',
      '.tsj-upay-ss-poster{width:100%;max-width:540px;background:#fff;border-radius:18px;overflow:hidden;border:3px solid var(--upay-accent,#d97706);box-shadow:0 20px 50px rgba(0,0,0,0.45);}',
      '.tsj-upay-ss-head{padding:16px;color:#fff;}',
      '.tsj-upay-ss-brand{display:flex;align-items:center;gap:10px;margin-bottom:10px;}',
      '.tsj-upay-ss-logo{width:44px;height:44px;border-radius:10px;background:#fff;object-fit:contain;padding:2px;}',
      '.tsj-upay-ss-brand-name{font-size:0.95rem;font-weight:800;color:#fde68a;}',
      '.tsj-upay-ss-brand-sub{font-size:0.74rem;opacity:0.92;}',
      '.tsj-upay-ss-cat-title{font-size:1.05rem;font-weight:800;line-height:1.3;margin-bottom:8px;}',
      '.tsj-upay-ss-meta{display:flex;flex-wrap:wrap;gap:10px;font-size:0.76rem;font-weight:700;background:rgba(0,0,0,0.22);padding:6px 10px;border-radius:8px;}',
      '.tsj-upay-ss-body{padding:14px;display:flex;flex-direction:column;gap:8px;background:var(--upay-bg,#fff);}',
      '.tsj-upay-ss-row{background:#fff;border:1px solid var(--upay-border,#e5e7eb);border-left:4px solid var(--upay-primary,#7c2d12);border-radius:10px;padding:8px 10px;font-size:0.82rem;line-height:1.45;color:#111827;}',
      '.tsj-upay-ss-row strong{color:var(--upay-primary,#7c2d12);}',
      '.tsj-upay-ss-tracker{background:#fff;border:1px solid var(--upay-border,#e5e7eb);border-radius:10px;padding:10px;}',
      '.tsj-upay-ss-tracker-lbl{font-size:0.8rem;font-weight:800;color:var(--upay-primary,#7c2d12);margin-bottom:6px;}',
      '.tsj-upay-ss-days{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;}',
      '.tsj-upay-ss-day{text-align:center;padding:5px 0;border-radius:6px;font-size:0.74rem;font-weight:700;border:1px solid var(--upay-border,#d1d5db);background:var(--upay-bg,#f9fafb);color:var(--upay-text,#111827);}',
      '.tsj-upay-ss-day.is-done{background:var(--upay-primary,#7c2d12);color:#fff;border-color:var(--upay-primary,#7c2d12);}',
      '.tsj-upay-ss-foot{padding:10px 14px;background:var(--upay-primary,#7c2d12);color:#fff;display:flex;flex-direction:column;gap:2px;font-size:0.76rem;}',
      '.tsj-upay-ss-foot strong{color:#fde68a;}'
    ].join('\n');
  }

  function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = getUpayStyles();
    document.head.appendChild(style);
  }

  /* ------------------------------------------------------------------------
   * 7. Interactive Mounter (AbortController + Zero Inline Handlers)
   * ------------------------------------------------------------------------ */
  function mountUpayPage(container, ctx, opts) {
    if (!container) return null;
    if (typeof container.__tsjUpayCleanup === 'function') {
      container.__tsjUpayCleanup();
    }
    injectStyles();

    var currentCtx = ctx || {};
    var options = opts || {};
    var defaultName = resolveClientNameFromCtx(currentCtx);
    var state = {
      selectedCategoryId: options.initialCategoryId || UPAY_CATEGORIES[0].id,
      trackers: loadAllTrackers(),
      defaultClientName: defaultName,
      screenshotMode: false,
      confirmReset: false,
      toast: ''
    };

    var mounted = true;
    var ac = typeof AbortController === 'function' ? new AbortController() : null;

    function notify(msg) {
      state.toast = msg || '';
      if (currentCtx && typeof currentCtx.toast === 'function' && msg) {
        try { currentCtx.toast(msg); } catch (_e) {}
      }
    }

    function render() {
      if (!mounted) return;
      container.innerHTML = renderUpayHtml(state, currentCtx);
      // Graceful hide for missing logo image without inline onerror=
      var logoEl = container.querySelector('[data-upay-logo="1"]');
      if (logoEl) {
        logoEl.addEventListener('error', function () {
          logoEl.style.display = 'none';
        }, { once: true });
      }
    }

    function persistCurrentTracker(updaterFn) {
      var catId = state.selectedCategoryId;
      var tr = getCategoryTracker(state.trackers, catId, state.defaultClientName);
      updaterFn(tr);
      state.trackers[catId] = tr;
      saveAllTrackers(state.trackers);
    }

    async function handleExportPng() {
      var cat = getCategoryById(state.selectedCategoryId);
      var tr = getCategoryTracker(state.trackers, cat.id, state.defaultClientName);
      var dateTag = new Date().toISOString().slice(0, 10);
      var fileName = 'TSJ90_Upay_' + cat.id + '_' + dateTag + '.png';
      notify('🖼️ PNG कार्ड तैयार हो रहा है...');
      render();
      try {
        var canvas = await renderUpayCardToCanvas(cat, tr, currentCtx);
        var res = await saveCanvasAsPng(canvas, fileName, cat.shortTitle);
        notify(res && res.ok
          ? '✅ PNG उपाय कार्ड सेव हो गया: ' + fileName
          : 'PNG कार्ड सेव करने में समस्या आई।');
      } catch (_err) {
        notify('PNG कार्ड सेव करने में समस्या आई।');
      }
      render();
    }

    async function handleExportPdf() {
      var cat = getCategoryById(state.selectedCategoryId);
      var tr = getCategoryTracker(state.trackers, cat.id, state.defaultClientName);
      var html = buildUpayPdfHtml(cat, tr, currentCtx);
      var dateTag = new Date().toISOString().slice(0, 10);
      var fileName = 'TSJ90_Upay_21Days_' + cat.id + '_' + dateTag + '.pdf';
      var api = (currentCtx && currentCtx.api) || (root && root.astroAPI);

      try {
        if (api && typeof api.generateReportPdf === 'function') {
          var apiRes = await api.generateReportPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          notify((apiRes && apiRes.ok === false)
            ? 'PDF सेव करने में त्रुटि आई, कृपया पुनः प्रयास करें।'
            : '✅ 21-दिन उपाय PDF सेव हो गई।');
        } else if (((root && root.TsjPdfSaver) || (typeof TsjPdfSaver !== 'undefined' ? TsjPdfSaver : null)) && typeof ((root && root.TsjPdfSaver) || TsjPdfSaver).saveHtmlAsPdf === 'function') {
          var saverMod = (root && root.TsjPdfSaver) || TsjPdfSaver;
          var saveRes = await saverMod.saveHtmlAsPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          notify((saveRes && saveRes.ok === false)
            ? 'PDF सेव करने में त्रुटि आई, कृपया पुनः प्रयास करें।'
            : '✅ 21-दिन उपाय PDF सेव हो गई।');
        } else {
          notify('21-दिन उपाय PDF मॉड्यूल उपलब्ध नहीं है।');
        }
      } catch (_err) {
        notify('PDF सेव करने में त्रुटि आई, कृपया पुनः प्रयास करें।');
      }
      render();
    }

    function handleClick(ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-upay-action]') : null;
      if (!btn || !container.contains(btn)) return;
      var action = btn.getAttribute('data-upay-action');

      if (action === 'go-back') {
        if (currentCtx && typeof currentCtx.onBack === 'function') {
          currentCtx.onBack();
        }
        return;
      }

      state.toast = '';

      if (action === 'select-category') {
        state.selectedCategoryId = btn.getAttribute('data-cat-id') || UPAY_CATEGORIES[0].id;
        state.confirmReset = false;
        render();
      } else if (action === 'toggle-day') {
        var day = btn.getAttribute('data-day');
        if (day) {
          persistCurrentTracker(function (tr) {
            tr.days[day] = !tr.days[day];
          });
          render();
        }
      } else if (action === 'mark-next-day') {
        var markedDay = 0;
        persistCurrentTracker(function (tr) {
          for (var d = 1; d <= 21; d++) {
            if (!tr.days[String(d)]) {
              tr.days[String(d)] = true;
              markedDay = d;
              break;
            }
          }
        });
        if (markedDay > 0) {
          notify('✅ दिन ' + markedDay + ' का संकल्प पूर्ण चिह्नित किया गया!');
        } else {
          notify('🎉 सभी 21 दिन का संकल्प पूर्ण हो चुका है!');
        }
        render();
      } else if (action === 'ask-reset') {
        state.confirmReset = true;
        render();
      } else if (action === 'cancel-reset') {
        state.confirmReset = false;
        render();
      } else if (action === 'confirm-reset') {
        persistCurrentTracker(function (tr) {
          tr.days = {};
        });
        state.confirmReset = false;
        notify('21-दिन संकल्प ट्रैकर रीसेट कर दिया गया।');
        render();
      } else if (action === 'open-screenshot') {
        state.screenshotMode = true;
        render();
      } else if (action === 'close-screenshot') {
        state.screenshotMode = false;
        render();
      } else if (action === 'edit-remedy' || action === 'add-custom-remedy') {
        var isEdit = action === 'edit-remedy';
        var rKey = isEdit ? target.getAttribute('data-remedy-key') : null;
        var pKey = !isEdit ? target.getAttribute('data-pillar') : null;
        if (isEdit && !rKey) return;
        if (!isEdit && !pKey) return;
        state.customEdits = state.customEdits || {};
        var curEl = isEdit ? container.querySelector('[data-upay-remedy-text="' + rKey + '"]') : null;
        var curTxt = isEdit ? (state.customEdits[rKey] !== undefined ? state.customEdits[rKey] : (curEl ? curEl.textContent : '')) : '';
        if (typeof document !== 'undefined' && document.body) {
          var exModal = document.getElementById('tsjUpayTextPromptModal');
          if (exModal) try { exModal.remove(); } catch (_e) {}
          var ov = document.createElement('div');
          ov.id = 'tsjUpayTextPromptModal';
          ov.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(20,12,6,0.65);display:flex;align-items:center;justify-content:center;padding:14px;';
          ov.innerHTML = '<div style="background:#fffaf2;border:1.5px solid #d49a3a;border-radius:14px;max-width:460px;width:100%;padding:16px;box-shadow:0 14px 36px rgba(0,0,0,0.35);">' +
            '<div style="font-weight:700;color:#7A1E1E;font-size:15px;margin-bottom:8px;">' + (isEdit ? '✏️ उपाय संपादित करें' : '➕ नया कस्टम उपाय जोड़ें') + '</div>' +
            '<textarea id="tsjUpayModalInput" rows="3" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #d49a3a;font-family:inherit;font-size:14px;margin-bottom:10px;">' + escHtml(curTxt) + '</textarea>' +
            '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
              '<button type="button" id="tsjUpayModalCancel" class="button small">रद्द करें</button>' +
              '<button type="button" id="tsjUpayModalSave" class="button small button-primary">💾 सेव करें</button>' +
            '</div>' +
          '</div>';
          document.body.appendChild(ov);
          var inpEl = ov.querySelector('#tsjUpayModalInput');
          var cancelEl = ov.querySelector('#tsjUpayModalCancel');
          var saveEl = ov.querySelector('#tsjUpayModalSave');
          if (inpEl) try { inpEl.focus(); } catch (_f) {}
          if (cancelEl) cancelEl.onclick = function () { ov.remove(); };
          if (saveEl) saveEl.onclick = function () {
            var val = inpEl ? String(inpEl.value || '').trim() : '';
            ov.remove();
            if (!val) return;
            if (isEdit) {
              state.customEdits[rKey] = val;
              state.toast = '✅ उपाय अपडेट हो गया।';
            } else {
              state.customAdded = state.customAdded || {};
              var ak = activeCat.id + ':' + pKey;
              state.customAdded[ak] = state.customAdded[ak] || [];
              state.customAdded[ak].push(val);
              state.toast = '✅ नया उपाय जोड़ा गया।';
            }
            render();
          };
        }
      } else if (action === 'ai-tailor-upay') {
        if (root && root.TsjGeminiAi && typeof root.TsjGeminiAi.openAiAssistantModal === 'function') {
          var pObj = activeCat.pillars || {};
          var remList = ['vedic','lalkitab','daan','jeevseva','dincharya','ratna_jadi'].map(function (k) { return pObj[k] && pObj[k].summary; }).filter(Boolean);
          root.TsjGeminiAi.openAiAssistantModal({
            mode: 'upay_tailor',
            problemTitle: activeCat.title,
            baseRemedies: remList,
            defaultPrompt: 'जातक की उम्र 32 वर्ष, प्राइवेट नौकरी — 21-दिन का सरल समय-सारणी बनाएँ।'
          });
        }
      } else if (action === 'export-png') {
        handleExportPng();
      } else if (action === 'export-pdf') {
        handleExportPdf();
      }
    }

    function handleInput(ev) {
      var chk = ev.target && ev.target.closest ? ev.target.closest('[data-upay-check]') : null;
      if (chk && container.contains(chk)) {
        state.selectedRemedies = state.selectedRemedies || {};
        state.selectedRemedies[chk.getAttribute('data-upay-check')] = Boolean(chk.checked);
        return;
      }
      var inp = ev.target && ev.target.closest ? ev.target.closest('[data-upay-input]') : null;
      if (!inp || !container.contains(inp)) return;
      var kind = inp.getAttribute('data-upay-input');
      if (kind === 'client-name') {
        persistCurrentTracker(function (tr) {
          tr.clientName = inp.value;
        });
      } else if (kind === 'start-date') {
        persistCurrentTracker(function (tr) {
          tr.startDate = inp.value || todayIso();
        });
      }
    }

    function handleKeydown(ev) {
      if (ev.key === 'Escape' && state.screenshotMode) {
        state.screenshotMode = false;
        render();
      }
    }

    var listenerOpts = ac ? { signal: ac.signal } : false;
    container.addEventListener('click', handleClick, listenerOpts);
    container.addEventListener('input', handleInput, listenerOpts);
    container.addEventListener('change', handleInput, listenerOpts);
    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', handleKeydown, listenerOpts);
    }

    function destroy() {
      mounted = false;
      if (ac) {
        try { ac.abort(); } catch (_e) {}
      }
      container.removeEventListener('click', handleClick);
      container.removeEventListener('input', handleInput);
      container.removeEventListener('change', handleInput);
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', handleKeydown);
      }
      if (container.__tsjUpayCleanup === destroy) {
        delete container.__tsjUpayCleanup;
      }
    }
    container.__tsjUpayCleanup = destroy;

    render();
    return {
      destroy: destroy,
      getState: function () { return Object.assign({}, state); },
      updateContext: function (nextCtx) {
        currentCtx = nextCtx || {};
        state.defaultClientName = resolveClientNameFromCtx(currentCtx);
        render();
      }
    };
  }

  return {
    VERSION: VERSION,
    TRACKER_STORAGE_KEY: TRACKER_STORAGE_KEY,
    UPAY_CATEGORIES: UPAY_CATEGORIES,
    getUpayCategories: getUpayCategories,
    getCategoryById: getCategoryById,
    resolveBranding: resolveBranding,
    buildUpayPdfHtml: buildUpayPdfHtml,
    renderUpayCardToCanvas: renderUpayCardToCanvas,
    renderUpayHtml: renderUpayHtml,
    getUpayStyles: getUpayStyles,
    mountUpayPage: mountUpayPage
  };
}));
