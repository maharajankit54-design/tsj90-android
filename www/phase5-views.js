'use strict';

/**
 * Astro Ankit Jyotish — Phase 5 Complete Modules
 *  1. Digital Granth Library (Offline searchable BPHS, Phaladeepika, Jaimini, Vivaha reference)
 *  2. Consultation Management (SQLite-backed consultation_notes, fees, payment status, follow-ups)
 *  3. Report Studio (Customizable Branded Hindi A4 PDF Builder with 5 Presets, Faladesh, 3-Year Radar & Pandit Ji Branding)
 */
(function attachPhase5Views(global) {
  function esc(v) {
    if (v === undefined || v === null) return '';
    const s = String(v);
    if (s === 'NaN' || s === 'undefined' || s === 'null') return '';
    return s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  const BRAND_STORAGE_KEY = 'astro_ankit_brand_prefs_v1';

  function getAppBrandName() {
    try {
      if (typeof localStorage !== 'undefined') {
        const v = localStorage.getItem('astro_app_brand_name');
        if (v && String(v).trim()) return String(v).trim();
      }
    } catch (_) {}
    return 'श्री जी ज्योतिष केंद्र';
  }

  function loadBrandPrefs() {
    const appName = getAppBrandName();
    const defaults = {
      brandTitle: appName,
      brandSub: 'पं. अंकित शर्मा · वैदिक ज्योतिष एवं अनुष्ठान केंद्र',
      brandPhone: '7415176883',
      brandAddress: 'गुना (म.प्र.) · ऑनलाइन एवं व्यक्तिगत परामर्श',
      customNote: '',
      brandPhoto: '',
      brandQr: ''
    };
    let merged = { ...defaults };
    let hasExplicitPhoto = false;
    let hasExplicitQr = false;
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(BRAND_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            merged = { ...merged, ...parsed };
            if (Object.prototype.hasOwnProperty.call(parsed, 'brandPhoto')) hasExplicitPhoto = true;
            if (Object.prototype.hasOwnProperty.call(parsed, 'brandQr')) hasExplicitQr = true;
          }
        }
      }
    } catch (_) {}
    try {
      if (global.TsjReportPreviewModal && typeof global.TsjReportPreviewModal.loadSavedBranding === 'function') {
        const saved = global.TsjReportPreviewModal.loadSavedBranding();
        if (saved && typeof saved === 'object') {
          if (saved.brandTitle) merged.brandTitle = saved.brandTitle;
          if (saved.brandSub) merged.brandSub = saved.brandSub;
          if (saved.brandPhone) merged.brandPhone = saved.brandPhone;
          if (saved.brandAddress) merged.brandAddress = saved.brandAddress;
          if (saved.customNote) merged.customNote = saved.customNote;
          if (saved.panditPhoto && !hasExplicitPhoto) merged.brandPhoto = saved.panditPhoto;
          if (saved.panditQr && !hasExplicitQr) merged.brandQr = saved.panditQr;
        }
      }
    } catch (_) {}
    try {
      if (typeof localStorage !== 'undefined') {
        const legacyQr = localStorage.getItem('astro_pandit_qr') || '';
        if (!merged.brandQr && !hasExplicitQr && legacyQr) merged.brandQr = legacyQr;
      }
    } catch (_) {}
    if (!merged.brandTitle || merged.brandTitle === 'ॐ Astro Ankit Jyotish') {
      merged.brandTitle = appName;
    }
    if (!merged.brandQr && !hasExplicitQr && global.state && global.state.panditQr) {
      merged.brandQr = String(global.state.panditQr);
    }
    if (!merged.brandPhoto && !hasExplicitPhoto && global.state && global.state.panditPhoto) {
      merged.brandPhoto = String(global.state.panditPhoto);
    }
    return merged;
  }

  function saveBrandPrefs(prefs) {
    const p = prefs && typeof prefs === 'object' ? prefs : {};
    const current = loadBrandPrefs();
    const next = {
      brandTitle: p.brandTitle !== undefined ? String(p.brandTitle || '') : current.brandTitle,
      brandSub: p.brandSub !== undefined ? String(p.brandSub || '') : current.brandSub,
      brandPhone: p.brandPhone !== undefined ? String(p.brandPhone || '') : current.brandPhone,
      brandAddress: p.brandAddress !== undefined ? String(p.brandAddress || '') : current.brandAddress,
      customNote: p.customNote !== undefined ? String(p.customNote || '') : (current.customNote || ''),
      brandPhoto: p.brandPhoto !== undefined ? String(p.brandPhoto || '') : (p.panditPhoto !== undefined ? String(p.panditPhoto || '') : current.brandPhoto),
      brandQr: p.brandQr !== undefined ? String(p.brandQr || '') : (p.panditQr !== undefined ? String(p.panditQr || '') : current.brandQr)
    };
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(next));
      }
    } catch (_) {}
    try {
      if (global.TsjReportPreviewModal && typeof global.TsjReportPreviewModal.saveBranding === 'function') {
        global.TsjReportPreviewModal.saveBranding({
          brandTitle: next.brandTitle,
          brandSub: next.brandSub,
          brandPhone: next.brandPhone,
          brandAddress: next.brandAddress,
          customNote: next.customNote,
          panditPhoto: next.brandPhoto,
          panditQr: next.brandQr
        });
      }
    } catch (_) {}
    return next;
  }

  function readConsultationDefaultsForPage() {
    const merged = {};
    try {
      if (typeof localStorage !== 'undefined') {
        ['tsj9_settings_v1', 'tsj_settings', 'tsjSettings'].forEach((k) => {
          const raw = localStorage.getItem(k);
          if (raw) {
            try {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object') Object.assign(merged, parsed);
            } catch (_) {}
          }
        });
      }
    } catch (_) {}
    try {
      const ws = (typeof window !== 'undefined' && window.__tsjSettings) || (global && global.__tsjSettings);
      if (ws && typeof ws === 'object') Object.assign(merged, ws);
    } catch (_) {}
    const rawFee = merged.defaultDakshinaAmount;
    const feeNum = (rawFee !== undefined && rawFee !== null && rawFee !== '') ? Number(rawFee) : NaN;
    const defaultDakshinaAmount = Number.isFinite(feeNum) && feeNum >= 0 ? feeNum : 501;
    const rawDays = merged.defaultFollowupDays;
    const daysNum = (rawDays !== undefined && rawDays !== null && rawDays !== '') ? Number(rawDays) : NaN;
    const defaultFollowupDays = Number.isFinite(daysNum) && daysNum >= 0 ? Math.floor(daysNum) : 15;
    const d = new Date();
    d.setDate(d.getDate() + defaultFollowupDays);
    const followUpDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { defaultDakshinaAmount, defaultFollowupDays, followUpDate };
  }

  const FALLBACK_PRESETS = {
    whatsapp_2page: {
      id: 'whatsapp_2page',
      titleHi: '2-पेज त्वरित WhatsApp परामर्श PDF',
      subtitleHi: 'D1 + D9 + सक्रिय दशा + मुख्य निचोड़ + सटीक उपाय',
      badgeHi: '2-पेज त्वरित',
      accentColor: '#D96B16',
      defaults: { secPanchang: false, secPlanets: false, secBhava: false, secSudarshana: false, secAshtakavarga: false, secDasha: true, secNichod: true, sec12House: false, includeFaladesh: true }
    },
    complete_life: {
      id: 'complete_life',
      titleHi: 'संपूर्ण जीवन कुंडली रिपोर्ट',
      subtitleHi: 'सभी चयनित खंड + मुख्य निचोड़ + द्वादश भाव फलित + अष्टकवर्ग',
      badgeHi: 'संपूर्ण कुंडली',
      accentColor: '#7A1E1E',
      defaults: { secPanchang: true, secPlanets: true, secBhava: true, secSudarshana: true, secAshtakavarga: true, secDasha: true, secNichod: true, sec12House: true, includeFaladesh: true }
    },
    wealth_career: {
      id: 'wealth_career',
      titleHi: 'धन एवं करियर योग रिपोर्ट',
      subtitleHi: 'D1 + दशमांश (D10) + धन/कर्म/लाभ भाव + राजयोग + सक्रिय दशा + उपाय',
      badgeHi: 'धन व करियर',
      accentColor: '#C48B28',
      defaults: { secPanchang: false, secPlanets: true, secBhava: false, secSudarshana: false, secAshtakavarga: true, secDasha: true, secNichod: true, sec12House: true, includeFaladesh: true }
    },
    marriage_love: {
      id: 'marriage_love',
      titleHi: 'विवाह एवं दांपत्य रिपोर्ट',
      subtitleHi: 'D1 + नवमांश (D9) + सप्तम/द्वितीय/द्वादश भाव + शुक्र-गुरु स्थिति + उपाय',
      badgeHi: 'विवाह व दांपत्य',
      accentColor: '#9B2355',
      defaults: { secPanchang: false, secPlanets: true, secBhava: false, secSudarshana: false, secAshtakavarga: false, secDasha: true, secNichod: true, sec12House: true, includeFaladesh: true }
    },
    health_raksha: {
      id: 'health_raksha',
      titleHi: 'स्वास्थ्य एवं रक्षा कवच रिपोर्ट',
      subtitleHi: 'लग्न/चन्द्र बल + षष्ठ/अष्टम/द्वादश भाव + मारक-बाधक स्थिति + रक्षा कवच उपाय',
      badgeHi: 'स्वास्थ्य व रक्षा',
      accentColor: '#2E6B4E',
      defaults: { secPanchang: true, secPlanets: true, secBhava: false, secSudarshana: false, secAshtakavarga: false, secDasha: true, secNichod: true, sec12House: true, includeFaladesh: true }
    },
    classic_brihat_56: {
      id: 'classic_brihat_56',
      titleHi: 'बृहत् वैदिक कुंडली (50+ पेज क्लासिक)',
      subtitleHi: 'अवकहड़ा, पारंपरिक, साढ़ेसाती, योगिनी, जैमिनी, लाल किताब, KP, षोडशवर्ग, प्रस्तराष्टकवर्ग',
      badgeHi: '50+ पेज क्लासिक',
      accentColor: '#8B4513',
      defaults: { secPanchang: true, secPlanets: true, secBhava: true, secSudarshana: true, secAshtakavarga: true, secDasha: true, secNichod: true, sec12House: true, includeFaladesh: true }
    }
  };

  function getPresetsMap() {
    return (global.ReportTemplates && global.ReportTemplates.REPORT_PRESETS) || FALLBACK_PRESETS;
  }

  const GRANTH_ENTRIES = [
    {
      id: 'bphs-bhava',
      book: 'बृहत् पाराशर होरा शास्त्र',
      chapter: 'भाव कारकत्व (अध्याय 11)',
      title: 'द्वादश भावों के प्रमुख विचारणीय विषय',
      tags: ['भाव', 'लग्न', 'कर्म', 'विवाह', 'धन', 'house'],
      body: 'प्रथम (तनु): देह, स्वभाव, यश, स्वास्थ्य। द्वितीय (धन): कुटुम्ब, वाणी, संचित धन। तृतीय (सहज): पराक्रम, छोटे भाई-बहन, साहस। चतुर्थ (सुख): माता, भूमि-भवन, वाहन, हृदय सुख। पंचम (सुत): संतान, विद्या, बुद्धि, पूर्वपुण्य। षष्ठ (रिपु): रोग, ऋण, शत्रु, सेवा। सप्तम (जाया): विवाह, जीवनसाथी, साझेदारी। अष्टम (आयु): आयु, शोध, गूढ़ ज्ञान, आकस्मिक घटना। नवम (धर्म): भाग्य, पिता, गुरु, धर्म। दशम (कर्म): आजीविका, राज्य-सम्मान, प्रतिष्ठा। एकादश (लाभ): आय, इच्छापूर्ति, बड़े भाई। द्वादश (व्यय): खर्च, विदेश, मोक्ष, शय्या सुख।'
    },
    {
      id: 'bphs-graha-dignity',
      book: 'बृहत् पाराशर होरा शास्त्र',
      chapter: 'ग्रह स्वरूप (अध्याय 3)',
      title: 'ग्रहों की उच्च, नीच एवं मूलत्रिकोण राशियाँ',
      tags: ['ग्रह', 'उच्च', 'नीच', 'मूलत्रिकोण', 'dignity'],
      body: 'सूर्य: मेष 10° उच्च, तुला 10° नीच, सिंह 0–20° मूलत्रिकोण। चन्द्र: वृषभ 3° उच्च, वृश्चिक 3° नीच, वृषभ 3–30° मूलत्रिकोण। मंगल: मकर 28° उच्च, कर्क 28° नीच, मेष 0–12° मूलत्रिकोण। बुध: कन्या 15° उच्च, मीन 15° नीच, कन्या 15–20° मूलत्रिकोण। गुरु: कर्क 5° उच्च, मकर 5° नीच, धनु 0–10° मूलत्रिकोण। शुक्र: मीन 27° उच्च, कन्या 27° नीच, तुला 0–15° मूलत्रिकोण। शनि: तुला 20° उच्च, मेष 20° नीच, कुम्भ 0–20° मूलत्रिकोण।'
    },
    {
      id: 'bphs-drishti',
      book: 'बृहत् पाराशर होरा शास्त्र',
      chapter: 'ग्रह दृष्टि (अध्याय 26)',
      title: 'पूर्ण एवं विशेष ग्रह दृष्टियाँ',
      tags: ['दृष्टि', 'मंगल', 'गुरु', 'शनि', 'drishti'],
      body: 'सभी ग्रह अपने स्थान से सप्तम (180°) भाव पर पूर्ण दृष्टि रखते हैं। इसके अतिरिक्त तीन बाह्य ग्रहों को विशेष पूर्ण दृष्टि प्राप्त है—मंगल: चतुर्थ (4) व अष्टम (8) भाव; बृहस्पति (गुरु): पंचम (5) व नवम (9) भाव; शनि: तृतीय (3) व दशम (10) भाव। षड्बल के दृक बल में 30° से 300° तक निरंतर दृष्टि-पिंड गणना की जाती है।'
    },
    {
      id: 'bphs-shadbala',
      book: 'बृहत् पाराशर होरा शास्त्र',
      chapter: 'षड्बल साधन (अध्याय 27)',
      title: 'षड्बल के 6 अंग एवं न्यूनतम आवश्यक रूप',
      tags: ['षड्बल', 'स्थान', 'दिग', 'काल', 'चेष्टा', 'shadbala'],
      body: 'षड्बल = स्थान बल (उच्च, सप्तवर्गज, ओजयुग्म, केन्द्रादि, द्रेष्काण) + दिग बल (श्रीपति मध्य बिंदुओं से) + काल बल (नतोन्नत, पक्ष, त्रिभाग, अब्द-मास-वार-होरा, अयन) + चेष्टा बल (चेष्टा केन्द्र से) + नैसर्गिक बल + दृक बल। न्यूनतम आवश्यक रूप: सूर्य 6.5, चन्द्र 6.0, मंगल 5.0, बुध 7.0, गुरु 6.5, शुक्र 5.5, शनि 5.0 रूप (1 रूप = 60 विरूप)।'
    },
    {
      id: 'bphs-rajayoga',
      book: 'बृहत् पाराशर होरा शास्त्र',
      chapter: 'राजयोग अध्याय (अध्याय 41)',
      title: 'केन्द्र-त्रिकोण राजयोग एवं पंचमहापुरुष योग',
      tags: ['राजयोग', 'पंचमहापुरुष', 'योग', 'rajayoga'],
      body: 'जब केन्द्र (1, 4, 7, 10) और त्रिकोण (1, 5, 9) के स्वामियों में युति, परस्पर दृष्टि या राशि परिवर्तन हो, तो प्रबल राजयोग बनता है। मंगल, बुध, गुरु, शुक्र या शनि अपनी स्वराशि या उच्च राशि में होकर केन्द्र में स्थित हों तो क्रमशः रुचक, भद्र, हंस, मालव्य और शश पंचमहापुरुष योग निर्मित होते हैं।'
    },
    {
      id: 'phaladeepika-dasha',
      book: 'फलदीपिका (मन्त्रेश्वर)',
      chapter: 'दशाफल अध्याय (अध्याय 19-20)',
      title: 'विंशोत्तरी दशा-अंतरदशा फल के मूल सिद्धांत',
      tags: ['दशा', 'विंशोत्तरी', 'फलदीपिका', 'dasha'],
      body: 'महादशा स्वामी यदि लग्न से केन्द्र-त्रिकोण में, स्वराशि/उच्च या शुभ वर्गों (नवमांश आदि) में बली हो, तो अपनी दशा में उन्नति देता है। अंतरदशा स्वामी यदि महादशा स्वामी से 3, 6, 10, 11 या केन्द्र-त्रिकोण में हो तो शुभ फल की वृद्धि होती है; 6/8 या 2/12 संबंध होने पर संघर्ष व सावधानी आवश्यक होती है।'
    },
    {
      id: 'phaladeepika-gochar',
      book: 'फलदीपिका (मन्त्रेश्वर)',
      chapter: 'गोचरफल अध्याय (अध्याय 26)',
      title: 'चन्द्र राशि से शुभ गोचर एवं साढ़ेसाती/ढैय्या',
      tags: ['गोचर', 'शनि', 'साढ़ेसाती', 'गुरु', 'transit'],
      body: 'जन्म चन्द्र राशि से शुभ गोचर भाव—सूर्य: 3, 6, 10, 11; चन्द्र: 1, 3, 6, 7, 10, 11; मंगल: 3, 6, 11; बुध: 2, 4, 6, 8, 10, 11; गुरु: 2, 5, 7, 9, 11; शुक्र: 1, 2, 3, 4, 5, 8, 9, 11, 12; शनि: 3, 6, 11। शनि का 12, 1, 2 भाव में गोचर साढ़ेसाती तथा 4 व 8 भाव में गोचर ढैय्या कहलाता है। अष्टकवर्ग में उस राशि में 4+ भिन्नाष्टकवर्ग बिन्दु हों तो गोचर अनुकूल फल देता है।'
    },
    {
      id: 'jaimini-karaka',
      book: 'जैमिनी सूत्र',
      chapter: 'प्रथम अध्याय',
      title: 'सप्त चर कारक एवं आत्मकारक सिद्धांत',
      tags: ['जैमिनी', 'आत्मकारक', 'चर कारक', 'karaka'],
      body: 'राशि में सर्वाधिक अंश वाला ग्रह (सूर्य से शनि में) आत्मकारक (AK) होता है, जो आत्मा और जीवन-दिशा का मुख्य सूचक है। घटते अंश के क्रम में अमात्यकारक (AmK - कर्म), भ्रातृकारक (BK), मातृकारक (MK), पुत्रकारक (PK), ज्ञातिकारक (GK) और दारकारक (DK - जीवनसाथी) निर्धारित होते हैं। नवमांश में आत्मकारक की राशि कारकांश कहलाती है।'
    },
    {
      id: 'vivaha-ashtakoota',
      book: 'अष्टकूट व विवाह सिद्धांत',
      chapter: 'मुहूर्त चिन्तामणि',
      title: '36 गुण अष्टकूट एवं मंगल दोष-भंग नियम',
      tags: ['विवाह', 'मिलान', 'अष्टकूट', 'मांगलिक', 'नाड़ी'],
      body: 'अष्टकूट के 36 गुण: वर्ण (1), वश्य (2), तारा (3), योनि (4), ग्रह मैत्री (5), गण (6), भकूट (7), नाड़ी (8)। 18+ गुण ग्राह्य, 24+ उत्तम और 28+ अति उत्तम माने जाते हैं। मंगल लग्न या चन्द्र से 1, 2, 4, 7, 8, 12 भाव में हो तो मांगलिक योग बनता है; मंगल स्वराशि/उच्च हो, गुरु की दृष्टि हो, या दोनों कुंडलियों में समान स्थिति हो तो दोष का परिहार माना जाता है।'
    }
  ];

  /**
   * 1. Digital Granth Library Page
   */
  function renderGranthPage(query = '', selectedBook = 'ALL', bphsCatalog = null) {
    const catRules = (bphsCatalog?.rules || []).map(r => ({
      id: r.id,
      book: r.bookNameHi || 'बृहत्पाराशरहोराशास्त्र',
      chapter: r.source || '',
      title: r.titleHi || '',
      body: (r.sanskritRef ? r.sanskritRef + ' — ' : '') + (r.predictionHi || '') + (r.remedyHi ? ' | उपाय: ' + r.remedyHi : ''),
      tags: [r.category || 'ज्योतिष', r.lagna || '', r.planet || ''].filter(Boolean)
    }));
    const ALL_ENTRIES = [...GRANTH_ENTRIES, ...catRules];
    const books = ['ALL', ...new Set(ALL_ENTRIES.map(e => e.book))];
    const q = String(query || '').trim().toLowerCase();
    const filtered = ALL_ENTRIES.filter(e => {
      if (selectedBook !== 'ALL' && e.book !== selectedBook) return false;
      if (!q) return true;
      return `${e.book} ${e.chapter} ${e.title} ${e.body} ${e.tags.join(' ')}`.toLowerCase().includes(q);
    });

    const cards = filtered.length ? filtered.slice(0, 60).map(e => `
      <article class="surface-card granth-card">
        <div class="granth-meta">
          <span class="pill-soon">${esc(e.book)}</span>
          <small>${esc(e.chapter)}</small>
        </div>
        <h3>${esc(e.title)}</h3>
        <p>${esc(e.body)}</p>
        <div class="granth-tags">${e.tags.map(tg => `<span class="tag">${esc(tg)}</span>`).join('')}</div>
      </article>`).join('') : '<div class="empty-state">इस खोज शब्द के लिए कोई शास्त्रीय संदर्भ नहीं मिला।</div>';

    return `
      <div class="page-heading">
        <div><div class="eyebrow">${esc(getAppBrandName())}</div><h1>डिजिटल ग्रंथालय</h1><p>बृहत् पाराशर होरा शास्त्र, फलदीपिका, जैमिनी सूत्र और विवाह सिद्धांत के त्वरित ऑफ़लाइन संदर्भ।</p></div>
      </div>
      <div class="toolbar" style="gap:10px;flex-wrap:wrap">
        <div class="search-box" style="flex:1;min-width:240px">
          <span class="search-symbol">⌕</span>
          <input id="granthSearch" type="search" value="${esc(query)}" placeholder="विषय खोजें: जैसे षड्बल, राजयोग, गोचर, मांगलिक, कारक…">
        </div>
        <div class="studio-tabs" style="margin:0;padding:4px">
          ${books.map(b => `<button type="button" class="studio-tab ${selectedBook === b ? 'active' : ''}" data-granth-book="${esc(b)}">${b === 'ALL' ? 'सभी ग्रंथ' : esc(b)}</button>`).join('')}
        </div>
      </div>
      <div class="granth-grid">${cards}</div>
    `;
  }

  /**
   * 2. Consultation Management Page
   */
  function renderConsultationsPage(consultations, clients, filterStatus = 'all') {
    const safeFee = (v) => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
    const paidSum = consultations.filter(c => c.payment_status === 'paid').reduce((s, c) => s + safeFee(c.fee_amount), 0);
    const pendSum = consultations.filter(c => c.payment_status === 'pending').reduce((s, c) => s + safeFee(c.fee_amount), 0);
    const upcomingCount = consultations.filter(c => c.follow_up_at && c.follow_up_at >= new Date().toISOString().slice(0, 10)).length;
    const consultDefs = readConsultationDefaultsForPage();

    const shown = filterStatus === 'all' ? consultations : consultations.filter(c => c.payment_status === filterStatus);
    const statusLabels = { paid: 'भुगतान पूर्ण', pending: 'लंबित', waived: 'निःशुल्क', not_recorded: 'दर्ज नहीं' };
    const statusCls = { paid: 'dig-strong', pending: 'dig-weak', waived: 'dig-good', not_recorded: 'dig-neutral' };

    const clientOpts = clients.map(c => `<option value="${esc(c.id)}">${esc(c.display_name)}${c.phone ? ` (${esc(c.phone)})` : ''}</option>`).join('');
    const todayStr = new Date().toISOString().slice(0, 10);

    const rowsHtml = shown.length ? shown.map(c => `
      <tr>
        <td><strong>${esc(c.display_name || '—')}</strong><small style="display:block;color:var(--muted)">${esc(String(c.consultation_at || '').slice(0, 10))}</small></td>
        <td><strong>${esc(c.topic || 'सामान्य परामर्श')}</strong><div style="font-size:11.5px;color:var(--muted);margin-top:2px;max-width:340px;white-space:normal">${esc(c.notes || '')}</div></td>
        <td class="mono-cell">₹${safeFee(c.fee_amount).toLocaleString('en-IN')}</td>
        <td><span class="dig-pill ${statusCls[c.payment_status] || 'dig-neutral'}">${esc(statusLabels[c.payment_status] || c.payment_status || '')}</span></td>
        <td class="mono-cell">${esc(c.follow_up_at ? String(c.follow_up_at).slice(0, 10) : '—')}</td>
        <td>
          <div class="action-cell">
            ${c.payment_status !== 'paid' ? `<button type="button" class="button small" data-mark-paid="${esc(c.id)}">✓ पेड</button>` : ''}
            <button type="button" class="small-icon" data-delete-consult="${esc(c.id)}" title="हटाएँ">✕</button>
          </div>
        </td>
      </tr>`).join('') : '<tr><td colspan="6"><div class="empty-state">अभी कोई परामर्श रिकॉर्ड दर्ज नहीं है। ऊपर फॉर्म से नया परामर्श जोड़ें।</div></td></tr>';

    return `
      <div class="page-heading">
        <div><div class="eyebrow">${esc(getAppBrandName())}</div><h1>परामर्श प्रबंधन</h1><p>जातक परामर्श नोट्स, उपाय, दक्षिणा/शुल्क और फॉलो-अप रिकॉर्ड एक जगह।</p></div>
      </div>

      <section class="stats-grid" style="margin-bottom:14px">
        <div class="stat-card"><div class="stat-top"><span>कुल परामर्श</span><span class="stat-icon">◫</span></div><div class="stat-value">${consultations.length}</div><div class="stat-foot">स्थानीय SQLite रिकॉर्ड</div></div>
        <div class="stat-card"><div class="stat-top"><span>प्राप्त शुल्क</span><span class="stat-icon">₹</span></div><div class="stat-value">₹${paidSum.toLocaleString('en-IN')}</div><div class="stat-foot">भुगतान पूर्ण</div></div>
        <div class="stat-card"><div class="stat-top"><span>लंबित शुल्क</span><span class="stat-icon">◷</span></div><div class="stat-value">₹${pendSum.toLocaleString('en-IN')}</div><div class="stat-foot">प्राप्ति शेष</div></div>
        <div class="stat-card"><div class="stat-top"><span>आगामी फॉलो-अप</span><span class="stat-icon">✦</span></div><div class="stat-value">${upcomingCount}</div><div class="stat-foot">निर्धारित तिथियाँ</div></div>
      </section>

      <section class="surface-card form-section" style="margin-bottom:14px">
        <div class="section-title"><span class="section-num">＋</span><div><h2>नया परामर्श दर्ज करें</h2><p>जातक चुनें, विषय, नोट्स/उपाय और शुल्क सेव करें</p></div></div>
        ${clients.length === 0
          ? '<div class="empty-state">परामर्श जोड़ने से पहले "नई कुंडली" या "जातक रिकॉर्ड" में कम से कम एक जातक जोड़ें।</div>'
          : `<form id="newConsultForm" class="form-grid">
              <label class="field"><span>जातक चुनें *</span><select name="clientId" required>${clientOpts}</select></label>
              <label class="field"><span>परामर्श तिथि *</span><input name="consultationAt" type="date" value="${todayStr}" required></label>
              <label class="field"><span>विषय (Topic)</span><input name="topic" maxlength="160" placeholder="जैसे: विवाह, करियर, व्यापार, स्वास्थ्य…"></label>
              <label class="field"><span>दक्षिणा / शुल्क (₹)</span><input name="feeAmount" type="number" min="0" step="1" value="${esc(consultDefs.defaultDakshinaAmount)}" placeholder="${esc(consultDefs.defaultDakshinaAmount)}"></label>
              <label class="field"><span>भुगतान स्थिति</span><select name="paymentStatus"><option value="paid">भुगतान पूर्ण (Paid)</option><option value="pending">लंबित (Pending)</option><option value="waived">निःशुल्क (Waived)</option><option value="not_recorded">दर्ज नहीं</option></select></label>
              <label class="field"><span>फॉलो-अप तिथि</span><input name="followUpAt" type="date" value="${esc(consultDefs.followUpDate)}"></label>
              <label class="field full-span"><span>परामर्श नोट्स एवं सुझाए गए उपाय *</span><textarea name="notes" rows="2" required maxlength="10000" placeholder="कुंडली विश्लेषण के मुख्य बिंदु और उपाय…"></textarea></label>
              <div class="full-span" style="display:flex;justify-content:flex-end"><button type="submit" class="button button-primary">✦ परामर्श सेव करें</button></div>
            </form>`}
      </section>

      <section class="surface-card studio-panel">
        <div class="surface-head">
          <div><h2>परामर्श इतिहास</h2><p>${shown.length} रिकॉर्ड प्रदर्शित</p></div>
          <div class="studio-tabs" style="margin:0;padding:3px">
            ${[['all', 'सभी'], ['paid', 'पेड'], ['pending', 'लंबित']].map(([k, l]) =>
              `<button type="button" class="studio-tab ${filterStatus === k ? 'active' : ''}" data-consult-filter="${k}">${l}</button>`
            ).join('')}
          </div>
        </div>
        <div class="table-wrap studio-table-wrap">
          <table class="data-table">
            <thead><tr><th>जातक व तिथि</th><th>विषय व नोट्स</th><th>शुल्क</th><th>स्थिति</th><th>फॉलो-अप</th><th>कार्य</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  /**
   * 3. Report Studio Page (5 Branded Presets + Faladesh + Pandit Ji Branding)
   */
  function renderReportStudioPage(charts, selectedChartId) {
    const presets = getPresetsMap();
    const activePresetId = (global.state && global.state.selectedReportPreset && presets[global.state.selectedReportPreset])
      ? global.state.selectedReportPreset
      : 'complete_life';
    const activePreset = presets[activePresetId] || presets.complete_life;
    const defs = activePreset.defaults || {};
    const brandPrefs = loadBrandPrefs();

    const opts = (charts || []).map(c =>
      `<option value="${esc(c.id)}" ${c.id === selectedChartId ? 'selected' : ''}>${esc(c.display_name)} · ${esc(c.birth_date || '')} (${esc(c.place_name || '')})</option>`
    ).join('');

    const presetCardsHtml = Object.values(presets).map(p => {
      const isAct = p.id === activePresetId;
      return `
        <button type="button"
          class="surface-card${isAct ? ' active' : ''}"
          data-report-preset="${esc(p.id)}"
          aria-pressed="${isAct ? 'true' : 'false'}"
          style="text-align:left;padding:12px 13px;cursor:pointer;border:2px solid ${isAct ? p.accentColor : 'var(--line)'};background:${isAct ? 'rgba(196,139,40,.14)' : 'var(--panel)'};transition:border-color .15s,background .15s">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px">
            <span class="pill-soon" style="background:${p.accentColor}22;border-color:${p.accentColor};color:${p.accentColor}">${esc(p.badgeHi)}</span>
            <span class="preset-active-dot" style="font-size:11px;color:${p.accentColor};font-weight:800">${isAct ? '✓ चयनित' : ''}</span>
          </div>
          <strong style="display:block;font-size:12.5px;margin-bottom:4px">${esc(p.titleHi)}</strong>
          <small style="display:block;font-size:10.5px;color:var(--muted);line-height:1.45">${esc(p.subtitleHi)}</small>
        </button>`;
    }).join('');

    const photoPreviewHtml = brandPrefs.brandPhoto && brandPrefs.brandPhoto.startsWith('data:image/')
      ? `<img id="reportBrandPhotoPreview" src="${esc(brandPrefs.brandPhoto)}" alt="पंडित जी फोटो" style="width:44px;height:44px;border-radius:6px;object-fit:cover;border:1px solid var(--line)">`
      : `<img id="reportBrandPhotoPreview" alt="" style="display:none;width:44px;height:44px;border-radius:6px;object-fit:cover;border:1px solid var(--line)">`;

    const qrData = brandPrefs.brandQr && brandPrefs.brandQr.startsWith('data:image/') ? brandPrefs.brandQr : '';
    const qrPreviewHtml = qrData
      ? `<img id="reportBrandQrPreview" src="${esc(qrData)}" alt="QR कोड" style="width:44px;height:44px;border-radius:6px;object-fit:cover;border:1px solid var(--line)">`
      : `<img id="reportBrandQrPreview" alt="" style="display:none;width:44px;height:44px;border-radius:6px;object-fit:cover;border:1px solid var(--line)">`;

    return `
      <div class="page-heading">
        <div><div class="eyebrow">${esc(getAppBrandName())}</div><h1>रिपोर्ट स्टूडियो (ब्रांडेड हिंदी PDF)</h1><p>6 प्रीसेट में से चुनें, विस्तृत फलादेश जोड़ें और अपने नाम से प्रिंट-रेडी A4 कुंडली PDF तैयार करें।</p></div>
      </div>

      ${!charts || charts.length === 0
        ? '<div class="empty-state">PDF बनाने के लिए पहले "नई कुंडली" बनाएँ।</div>'
        : `<form id="reportStudioForm" class="form-layout">
            <div>
              <section class="surface-card form-section">
                <div class="section-title"><span class="section-num">00</span><div><h2>रिपोर्ट प्रीसेट चुनें (15 ब्रांडेड टेम्पलेट)</h2><p>प्रीसेट चुनने पर नीचे के खंड व रिपोर्ट थीम स्वतः सेट हो जाएँगे</p></div></div>
                <input type="hidden" name="presetId" id="reportPresetInput" value="${esc(activePresetId)}">
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px" id="reportPresetGrid">
                  ${presetCardsHtml}
                </div>
                <div id="reportThemeDisplay" style="margin-top:10px;padding:7px 11px;border-radius:8px;border:1px solid ${esc(activePreset.accentColor)}55;background:rgba(196,139,40,.08);font-size:11.5px">
                  <strong>चयनित रिपोर्ट थीम:</strong> <span>${esc(activePreset.titleHi)}</span> — <span style="color:var(--muted)">${esc(activePreset.subtitleHi)}</span>
                </div>
              </section>

              <section class="surface-card form-section">
                <div class="section-title"><span class="section-num">01</span><div><h2>जातक एवं पंडित जी ब्रांडिंग कार्ड</h2><p>रिपोर्ट के शीर्षक, फुटर व परामर्श कार्ड में दिखने वाला विवरण</p></div></div>
                <div class="form-grid">
                  <label class="field full-span"><span>कुंडली चुनें *</span><select name="chartId" id="reportChartSelect">${opts}</select></label>
                  <label class="field"><span>पंडित जी / संस्थान नाम</span><input name="brandTitle" id="reportBrandTitle" value="${esc(brandPrefs.brandTitle)}"></label>
                  <label class="field"><span>उप-शीर्षक / उपाधि</span><input name="brandSub" id="reportBrandSub" value="${esc(brandPrefs.brandSub)}"></label>
                  <label class="field"><span>मोबाइल / WhatsApp नंबर</span><input name="brandPhone" id="reportBrandPhone" value="${esc(brandPrefs.brandPhone)}" placeholder="7415176883"></label>
                  <label class="field"><span>पता / परामर्श केन्द्र</span><input name="brandAddress" id="reportBrandAddress" value="${esc(brandPrefs.brandAddress)}" placeholder="शहर, राज्य व परामर्श समय"></label>
                  <div class="field full-span">
                    <span>पंडित जी का फोटो (वैकल्पिक)</span>
                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                      <input type="file" id="reportPanditPhotoInput" accept="image/*" style="flex:1;min-width:200px">
                      <input type="hidden" name="brandPhoto" id="reportBrandPhotoData" value="${esc(brandPrefs.brandPhoto)}">
                      ${photoPreviewHtml}
                      <button type="button" class="button small button-quiet" id="clearBrandPhotoBtn" ${brandPrefs.brandPhoto ? '' : 'style="display:none"'}>हटाएँ</button>
                    </div>
                  </div>
                  <div class="field full-span">
                    <span>भुगतान / WhatsApp QR कोड</span>
                    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                      <input type="file" id="panditQrInput" accept="image/*" style="flex:1;min-width:200px">
                      <input type="hidden" name="brandQr" id="reportBrandQrData" value="${esc(qrData)}">
                      ${qrPreviewHtml}
                      <button type="button" class="button small button-quiet" id="clearBrandQrBtn" ${qrData ? '' : 'style="display:none"'}>हटाएँ</button>
                    </div>
                  </div>
                  <label class="field full-span"><span>विशेष टिप्पणी / फलादेश नोट (वैकल्पिक)</span><textarea name="customNote" id="reportCustomNote" rows="3" placeholder="रिपोर्ट के अंत में जातक के लिए कोई विशेष परामर्श या उपाय लिखें…">${esc(brandPrefs.customNote || '')}</textarea></label>
                </div>
              </section>

              <section class="surface-card form-section">
                <div class="section-title"><span class="section-num">02</span><div><h2>रिपोर्ट में शामिल किए जाने वाले खंड</h2><p>अपनी आवश्यकता अनुसार सेक्शन चुनें</p></div></div>
                <div class="report-checks">
                  <label class="check-card"><input type="checkbox" name="includeFaladesh" ${defs.includeFaladesh !== false ? 'checked' : ''}><span><strong>विस्तृत फलादेश (लग्न, 12 भाव, ग्रह योग एवं दशा फल)</strong><small>मुख्य निचोड़, BPHS व फलदीपिका सूत्र, पं. अंकित शर्मा फलित पाठ, 3-वर्षीय रडार व उपाय</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secPanchang" ${defs.secPanchang ? 'checked' : ''}><span><strong>जन्म विवरण, पंचांग व अवकहडा</strong><small>तिथि, वार, नक्षत्र, योग, करण व 13 अवकहडा बिंदु</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secPlanets" ${defs.secPlanets ? 'checked' : ''}><span><strong>D1, D9, सम्पूर्ण ग्रह स्पष्ट व षड्बल</strong><small>KP उप-स्वामी, मैत्री, अवस्था, चर कारक व षड्बल ग्राफ</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secBhava" ${defs.secBhava ? 'checked' : ''}><span><strong>चन्द्र कुंडली व श्रीपति भाव चलित</strong><small>दोनों कुंडलियाँ एवं 12 भाव संधि सारणी</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secSudarshana" ${defs.secSudarshana ? 'checked' : ''}><span><strong>सुदर्शन चक्र व विंशोपक बल</strong><small>त्रि-चक्र SVG एवं 4-योजना विंशोपक बल</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secAshtakavarga" ${defs.secAshtakavarga ? 'checked' : ''}><span><strong>अष्टकवर्ग (SAV/BAV 337) व प्रमुख योग</strong><small>सर्वाष्टकवर्ग, भिन्नाष्टकवर्ग एवं पहचाने गए राजयोग/दोष</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secDasha" ${defs.secDasha ? 'checked' : ''}><span><strong>षोडशवर्ग सारणी व विंशोत्तरी दशा</strong><small>D1–D60 वर्ग तालिका व महादशा-अंतरदशा</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secGochar" ${defs.secGochar ? 'checked' : ''}><span><strong>वर्तमान गोचर एवं द्वि-गोचर फल</strong><small>शनि, गुरु, राहु-केतु गोचर प्रभाव व सक्रिय समय</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secLalKitab" ${defs.secLalKitab ? 'checked' : ''}><span><strong>लाल किताब कुंडली, ऋण व वर्षफल</strong><small>पक्का घर, अंधा/सोया ग्रह व लाल किताब टोटके</small></span></label>
                  <label class="check-card"><input type="checkbox" name="sec21Upay" ${defs.sec21Upay ? 'checked' : ''}><span><strong>21-दिन 6-स्तंभ उपाय, रत्न व रुद्राक्ष</strong><small>वैदिक मंत्र, दान, रत्न, रुद्राक्ष, जड़ व योग नियम</small></span></label>
                  <label class="check-card"><input type="checkbox" name="secNakshatra" ${defs.secNakshatra ? 'checked' : ''}><span><strong>नक्षत्र, चर कारक व संवेदनशील बिंदु</strong><small>आत्मकारक, अमात्यकारक, भृगु बिंदु व 64वाँ नवमांश</small></span></label>
                </div>
                <div style="margin-top:16px;display:flex;justify-content:flex-end">
                  <button type="submit" id="generateReportPdfBtn" class="button button-primary">🖨️ ब्रांडेड हिंदी PDF बनाएँ और खोलें</button>
                </div>
              </section>
            </div>
            <aside>
              <section class="surface-card side-note">
                <div class="eyebrow">A4 PRINT READY</div>
                <h3>क्लाइंट के लिए तैयार पीडीएफ</h3>
                <p>यह PDF पूरी तरह ऑफ़लाइन बनता है, साफ़ देवनागरी फ़ॉन्ट (Nirmala UI) में प्रिंट होता है और सेव होते ही अपने-आप खुल जाता है ताकि आप तुरंत WhatsApp या प्रिंट कर सकें।</p>
              </section>
            </aside>
          </form>`}
    `;
  }

  /**
   * Collect nichod, matchedSutras (BPHS + Phaladeepika + Pandit Ankit Sharma), and timingRadar
   * via window.astroAPI / window.astroApi if not already populated in UI state.
   */
  async function collectReportDataForChart(chartId, apiArg, stateArg) {
    const api = apiArg || global.astroAPI || global.astroApi;
    const st = stateArg || global.state || {};
    let brainData = (st.brainData && st.brainChartId === chartId) ? st.brainData : null;
    if (!brainData && api && typeof api.evaluateBrain === 'function') {
      try {
        brainData = await api.evaluateBrain({ chartId });
        if (global.state) {
          global.state.brainData = brainData;
          global.state.brainChartId = chartId;
        }
      } catch (_) {}
    }

    let bphsCatalog = (st.bphsCatalog && st.bphsCatalogChartId === chartId) ? st.bphsCatalog : null;
    if (!bphsCatalog && api && typeof api.getBphsCatalog === 'function') {
      try {
        bphsCatalog = await api.getBphsCatalog({ chartId });
        if (global.state) {
          global.state.bphsCatalog = bphsCatalog;
          global.state.bphsCatalogChartId = chartId;
        }
      } catch (_) {}
    }

    let timingRadar = (st.timingRadarData && st.timingRadarChartId === chartId) ? st.timingRadarData : null;
    if (!timingRadar && api && typeof api.getTimingRadar === 'function') {
      try {
        timingRadar = await api.getTimingRadar({ chartId });
        if (global.state) {
          global.state.timingRadarData = timingRadar;
          global.state.timingRadarChartId = chartId;
        }
      } catch (_) {}
    }

    let nichod = brainData?.nichod || null;
    if (!nichod && api && typeof api.getNichod === 'function') {
      try {
        const nr = await api.getNichod({ chartId });
        nichod = nr?.nichod || nr || null;
      } catch (_) {}
    }
    const fromNichod = Array.isArray(nichod?.allMatchedSutras) ? nichod.allMatchedSutras : [];
    const fromCatalog = Array.isArray(bphsCatalog?.rules)
      ? bphsCatalog.rules.filter(r => r && r.chartContext)
      : [];

    const seen = new Set();
    const matchedSutras = [];
    for (const r of [...fromNichod, ...fromCatalog]) {
      if (!r) continue;
      const key = r.id || `${r.bookId || ''}:${r.titleHi || ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      matchedSutras.push(r);
    }

    return { brainData, nichod, matchedSutras, timingRadar };
  }

  async function handleReportStudioSubmit(form) {
    const api = global.astroAPI || global.astroApi;
    if (!api) return;
    const fd = new FormData(form);
    const chartId = String(fd.get('chartId') || '').trim();
    if (!chartId) return;

    const btn = form.querySelector('#generateReportPdfBtn');
    const origText = btn ? btn.textContent : '';
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ फलादेश व PDF तैयार हो रही है…';
    }

    try {
      let rec = await api.getChart({ chartId });
      if (rec && (!rec.chart || !rec.chart.ashtakavarga || !rec.chart.yogas) && rec.latitude != null && rec.longitude != null) {
        await api.recalculateChart({ chartId: rec.id, clientId: rec.client_id });
        rec = await api.getChart({ chartId: rec.id });
      }
      if (!rec?.chart) throw new Error('इस कुंडली की गणना उपलब्ध नहीं है।');

      const brandTitle = String(fd.get('brandTitle') || '').trim();
      const brandSub = String(fd.get('brandSub') || '').trim();
      const brandPhone = String(fd.get('brandPhone') || '').trim();
      const brandAddress = String(fd.get('brandAddress') || '').trim();
      const brandPhoto = String(fd.get('brandPhoto') || '').trim();
      const brandQr = String(fd.get('brandQr') || (global.state && global.state.panditQr) || '').trim();
      const customNote = String(fd.get('customNote') || '');
      saveBrandPrefs({ brandTitle, brandSub, brandPhone, brandAddress, customNote, brandPhoto, brandQr });

      const presetId = String(fd.get('presetId') || 'complete_life');
      const includeFaladesh = fd.get('includeFaladesh') === 'on';

      const collected = includeFaladesh
        ? await collectReportDataForChart(rec.id, api, global.state)
        : { brainData: null, nichod: null, matchedSutras: [], timingRadar: null };

      const editedFaladesh = (global.TsjSingleFaladeshUi && typeof global.TsjSingleFaladeshUi.getEditedFaladeshForChart === 'function')
        ? global.TsjSingleFaladeshUi.getEditedFaladeshForChart(rec.id)
        : null;

      const reportOpts = {
        presetId,
        appBrandName: getAppBrandName(),
        brandTitle,
        brandSub,
        brandPhone,
        brandAddress,
        brandPhoto,
        panditPhoto: brandPhoto,
        brandQr,
        panditQr: brandQr,
        qrCode: brandQr,
        customNote,
        includeFaladesh,
        editedFaladesh,
        secPanchang: fd.get('secPanchang') === 'on',
        secPlanets: fd.get('secPlanets') === 'on',
        secBhava: fd.get('secBhava') === 'on',
        secSudarshana: fd.get('secSudarshana') === 'on',
        secAshtakavarga: fd.get('secAshtakavarga') === 'on',
        secDasha: fd.get('secDasha') === 'on',
        secGochar: fd.get('secGochar') === 'on',
        secLalKitab: fd.get('secLalKitab') === 'on',
        sec21Upay: fd.get('sec21Upay') === 'on',
        secNakshatra: fd.get('secNakshatra') === 'on',
        secNichod: includeFaladesh,
        sec12House: includeFaladesh && presetId !== 'whatsapp_2page',
        brainData: collected.brainData,
        nichod: collected.nichod,
        matchedSutras: collected.matchedSutras,
        timingRadar: collected.timingRadar
      };

      let html = '';
      if (presetId === 'classic_brihat_56') {
        if (!global.ClassicPdfTemplate || typeof global.ClassicPdfTemplate.buildClassicBrihatKundliHtml !== 'function') {
          throw new Error('क्लासिक बृहत् कुंडली टेम्पलेट (classic-pdf-template.js) लोड नहीं हुआ है।');
        }
        const classicData = (api && typeof api.getClassicReportData === 'function')
          ? await api.getClassicReportData(rec.chart)
          : {};
        if (classicData && classicData.error) {
          throw new Error(classicData.error);
        }
        html = global.ClassicPdfTemplate.buildClassicBrihatKundliHtml({
          rec,
          chart: rec.chart,
          classicData,
          ...reportOpts,
          helpers: {
            renderNorthIndianSvg: global.renderNorthIndianSvg,
            buildD1HouseData: global.buildD1HouseData,
            buildVargaHouseData: global.buildVargaHouseData,
            fmtDashaDate: global.fmtDashaDate,
            niceDate: global.niceDate
          }
        });
      } else if (global.ReportTemplates && typeof global.ReportTemplates.buildCustomPdfHtml === 'function') {
        html = global.ReportTemplates.buildCustomPdfHtml(rec, rec.chart, reportOpts, {
          renderNorthIndianSvg: global.renderNorthIndianSvg,
          buildD1HouseData: global.buildD1HouseData,
          buildVargaHouseData: global.buildVargaHouseData,
          fmtDashaDate: global.fmtDashaDate,
          niceDate: global.niceDate
        });
      } else if (global.StudioViews && typeof global.StudioViews.buildPrintablePdfHtml === 'function') {
        const baseHtml = global.StudioViews.buildPrintablePdfHtml(rec, rec.chart, {
          renderNorthIndianSvg: global.renderNorthIndianSvg,
          buildD1HouseData: global.buildD1HouseData,
          buildVargaHouseData: global.buildVargaHouseData,
          fmtDashaDate: global.fmtDashaDate,
          niceDate: global.niceDate
        });
        html = appendPhase4PdfSections(baseHtml, rec, rec.chart, reportOpts);
      }

      const safeName = `${String(rec.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_${presetId}_Report.pdf`;
      const res = await api.exportChartPdf({ html, defaultFileName: safeName });
      if (!res?.canceled && typeof global.toast === 'function') {
        global.toast('ब्रांडेड हिंदी PDF सफलतापूर्वक सेव और ओपन हो गई।');
      }
    } catch (err) {
      if (typeof global.showError === 'function') global.showError(err);
      else if (typeof global.toast === 'function') global.toast(err?.message || String(err), true);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = origText;
      }
    }
  }

  function applyPresetToForm(presetBtn) {
    const form = presetBtn.closest('#reportStudioForm');
    if (!form) return;
    const presetId = presetBtn.dataset.reportPreset;
    const presets = getPresetsMap();
    const preset = presets[presetId];
    if (!preset) return;

    const hiddenInput = form.querySelector('#reportPresetInput');
    if (hiddenInput) hiddenInput.value = presetId;
    if (global.state) global.state.selectedReportPreset = presetId;

    form.querySelectorAll('[data-report-preset]').forEach(card => {
      const isAct = card.dataset.reportPreset === presetId;
      const cardPreset = presets[card.dataset.reportPreset] || preset;
      if (card.classList) card.classList.toggle('active', isAct);
      card.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      card.style.borderColor = isAct ? cardPreset.accentColor : 'var(--line)';
      card.style.background = isAct ? 'rgba(196,139,40,.14)' : 'var(--panel)';
      const dot = card.querySelector('.preset-active-dot');
      if (dot) dot.textContent = isAct ? '✓ चयनित' : '';
    });

    const themeDisplay = form.querySelector('#reportThemeDisplay');
    if (themeDisplay) {
      themeDisplay.style.borderColor = `${preset.accentColor}55`;
      themeDisplay.innerHTML = `<strong>चयनित रिपोर्ट थीम:</strong> <span>${esc(preset.titleHi)}</span> — <span style="color:var(--muted)">${esc(preset.subtitleHi)}</span>`;
    }

    const defs = preset.defaults || {};
    const checkNames = ['secPanchang', 'secPlanets', 'secBhava', 'secSudarshana', 'secAshtakavarga', 'secDasha', 'includeFaladesh'];
    for (const name of checkNames) {
      const cb = form.querySelector(`input[name="${name}"]`);
      if (cb) {
        cb.checked = name === 'includeFaladesh' ? (defs.includeFaladesh !== false) : Boolean(defs[name]);
      }
    }
    if (global.state) {
      global.state.includeFaladesh = defs.includeFaladesh !== false;
    }
  }

  function persistFormBranding(form) {
    if (!form) return null;
    const val = (sel) => {
      const el = form.querySelector(sel);
      return el ? String(el.value || '') : undefined;
    };
    return saveBrandPrefs({
      brandTitle: val('input[name="brandTitle"]'),
      brandSub: val('input[name="brandSub"]'),
      brandPhone: val('input[name="brandPhone"]'),
      brandAddress: val('input[name="brandAddress"]'),
      customNote: val('textarea[name="customNote"]'),
      brandPhoto: val('#reportBrandPhotoData'),
      brandQr: val('#reportBrandQrData')
    });
  }

  if (typeof document !== 'undefined' && !global.__phase5ReportHandlersBound) {
    global.__phase5ReportHandlersBound = true;

    // P5-04: #reportStudioForm submit is handled by app.js unified submit handler (no capture-phase hijack).

    document.addEventListener('click', (e) => {
      const presetBtn = e.target.closest('[data-report-preset]');
      if (presetBtn) {
        applyPresetToForm(presetBtn);
        return;
      }
      const clearPhotoBtn = e.target.closest('#clearBrandPhotoBtn');
      if (clearPhotoBtn) {
        const form = clearPhotoBtn.closest('#reportStudioForm');
        if (!form) return;
        const hidden = form.querySelector('#reportBrandPhotoData');
        const preview = form.querySelector('#reportBrandPhotoPreview');
        const fileInp = form.querySelector('#reportPanditPhotoInput');
        if (hidden) hidden.value = '';
        if (preview) { preview.src = ''; preview.style.display = 'none'; }
        if (fileInp) fileInp.value = '';
        clearPhotoBtn.style.display = 'none';
        if (global.state) global.state.panditPhoto = '';
        persistFormBranding(form);
        return;
      }
      const clearQrBtn = e.target.closest('#clearBrandQrBtn');
      if (clearQrBtn) {
        const form = clearQrBtn.closest('#reportStudioForm');
        if (!form) return;
        const hidden = form.querySelector('#reportBrandQrData');
        const preview = form.querySelector('#reportBrandQrPreview');
        const fileInp = form.querySelector('#panditQrInput');
        if (hidden) hidden.value = '';
        if (preview) { preview.src = ''; preview.style.display = 'none'; }
        if (fileInp) fileInp.value = '';
        clearQrBtn.style.display = 'none';
        if (global.state) global.state.panditQr = '';
        try {
          if (typeof localStorage !== 'undefined') localStorage.removeItem('astro_pandit_qr');
        } catch (_) {}
        persistFormBranding(form);
      }
    });

    const BRAND_INPUT_NAMES = new Set(['brandTitle', 'brandSub', 'brandPhone', 'brandAddress', 'customNote']);
    document.addEventListener('input', (e) => {
      const t = e.target;
      if (!t || !BRAND_INPUT_NAMES.has(t.name)) return;
      const form = t.closest && t.closest('#reportStudioForm');
      if (!form) return;
      persistFormBranding(form);
    });

    document.addEventListener('change', (e) => {
      if (e.target && BRAND_INPUT_NAMES.has(e.target.name)) {
        const form = e.target.closest && e.target.closest('#reportStudioForm');
        if (form) persistFormBranding(form);
        return;
      }
      if (e.target && e.target.id === 'reportPanditPhotoInput') {
        const file = e.target.files?.[0];
        if (!file) return;
        const form = e.target.closest('#reportStudioForm');
        if (!form) return;
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl.startsWith('data:image/')) return;
          const hidden = form.querySelector('#reportBrandPhotoData');
          const preview = form.querySelector('#reportBrandPhotoPreview');
          const clearBtn = form.querySelector('#clearBrandPhotoBtn');
          if (hidden) hidden.value = dataUrl;
          if (preview) { preview.src = dataUrl; preview.style.display = 'inline-block'; }
          if (clearBtn) clearBtn.style.display = 'inline-flex';
          if (global.state) global.state.panditPhoto = dataUrl;
          persistFormBranding(form);
        };
        reader.readAsDataURL(file);
        return;
      }
      if (e.target && e.target.id === 'panditQrInput') {
        const file = e.target.files?.[0];
        if (!file) return;
        const form = e.target.closest('#reportStudioForm');
        if (!form) return;
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl.startsWith('data:image/')) return;
          const hidden = form.querySelector('#reportBrandQrData');
          const preview = form.querySelector('#reportBrandQrPreview');
          const clearBtn = form.querySelector('#clearBrandQrBtn');
          if (hidden) hidden.value = dataUrl;
          if (preview) { preview.src = dataUrl; preview.style.display = 'inline-block'; }
          if (clearBtn) clearBtn.style.display = 'inline-flex';
          if (global.state) global.state.panditQr = dataUrl;
          try {
            if (typeof localStorage !== 'undefined') localStorage.setItem('astro_pandit_qr', dataUrl);
          } catch (_) {}
          persistFormBranding(form);
        };
        reader.readAsDataURL(file);
      }
    });
  }

  /**
   * Append Ashtakavarga + Yogas + Faladesh (Nichod + 12 House + Custom Note) when using legacy baseHtml
   */
  function appendPhase4PdfSections(baseHtml, rec, chart, opts = {}) {
    if (global.ReportTemplates && typeof global.ReportTemplates.buildCustomPdfHtml === 'function' && (opts.presetId || opts.useCustomTemplates)) {
      return global.ReportTemplates.buildCustomPdfHtml(rec, chart, opts);
    }

    const brandTitle = esc(opts.brandTitle || getAppBrandName());
    const brandSub = esc(opts.brandSub || 'पं. अंकित शर्मा · वैदिक ज्योतिष एवं अनुष्ठान केंद्र');
    let html = String(baseHtml || '')
      .replace(/ॐ Astro Ankit Jyotish <small>[^<]*<\/small>/g, `${brandTitle} <small>${brandSub}</small>`)
      .replace(/<div class="pdf-brand">ॐ Astro Ankit Jyotish<\/div>/g, `<div class="pdf-brand">${brandTitle}</div>`);

    const isNotExplicitFalse = (v) => v !== false && String(v).trim().toLowerCase() !== 'false';
    const extraPages = [];
    if (isNotExplicitFalse(opts.secAshtakavarga) && (chart?.ashtakavarga || chart?.yogas)) {
      const av = chart.ashtakavarga;
      const yg = chart.yogas?.yogas || [];
      const pNames = { Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि' };
      const bavTable = av && Array.isArray(av.savByHouse) ? `
        <h2>अष्टकवर्ग सारणी (भिन्नाष्टकवर्ग व सर्वाष्टकवर्ग · कुल ${esc(av.grandTotal ?? 0)} बिन्दु)</h2>
        <table>
          <thead><tr><th>ग्रह</th>${av.savByHouse.map(h => `<th>भा.${esc(h.house)}</th>`).join('')}<th>योग</th></tr></thead>
          <tbody>
            ${['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'].map(c =>
              `<tr><td><strong>${pNames[c]}</strong></td>${(av.bavByHouse?.[c] || []).map(v => `<td class="mono">${esc(v ?? 0)}</td>`).join('')}<td class="mono"><strong>${esc(av.planetTotals?.[c] ?? 0)}</strong></td></tr>`
            ).join('')}
            <tr><td><strong>सर्वाष्टकवर्ग</strong></td>${av.savByHouse.map(h => `<td class="mono"><strong>${esc(h.bindus ?? h.points ?? 0)}</strong></td>`).join('')}<td class="mono"><strong>${esc(av.grandTotal ?? 0)}</strong></td></tr>
          </tbody>
        </table>` : '';

      const yogaTable = yg.length ? `
        <h2>प्रमुख शास्त्रीय योग एवं दोष विश्लेषण</h2>
        <table>
          <thead><tr><th style="width:26%">योग / दोष</th><th style="width:16%">श्रेणी</th><th>विवरण</th></tr></thead>
          <tbody>
            ${yg.map(y => `<tr><td><strong>${esc(y.nameHi || '—')}</strong></td><td>${esc(y.category || '—')}</td><td>${esc(y.descriptionHi || '')}</td></tr>`).join('')}
          </tbody>
        </table>` : '';

      const noteBox = opts.customNote && String(opts.customNote).trim()
        ? `<h2>ज्योतिषीय परामर्श एवं विशेष टिप्पणी</h2><div style="border:1px solid #C48B28;background:#FAF6EE;padding:8px 10px;border-radius:4px;white-space:pre-wrap">${esc(opts.customNote)}</div>`
        : '';

      extraPages.push(`
        <section class="pdf-page">
          <div class="pdf-header">
            <div class="pdf-brand">${brandTitle}</div>
            <div class="pdf-meta">${esc(rec?.display_name || 'जातक')} · अष्टकवर्ग एवं योग विश्लेषण</div>
          </div>
          ${bavTable}
          ${yogaTable}
          ${noteBox}
          <div class="pdf-footer"><span>${brandTitle} · ${brandSub}</span><span>अष्टकवर्ग व योग</span></div>
        </section>`);
    }

    const nichod = opts.nichod || opts.brainData?.nichod;
    if (nichod && isNotExplicitFalse(opts.includeFaladesh)) {
      const p = nichod.pillars || {};
      const execHtml = (nichod.executiveLines || []).map(l => `<li style="margin-bottom:5px">${esc(l)}</li>`).join('');
      const strHtml = (nichod.strengths || []).map(l => `<li style="margin-bottom:4px">${esc(l)}</li>`).join('');
      const remHtml = (nichod.remedies || []).map(l => `<li style="margin-bottom:4px">${esc(l)}</li>`).join('');
      const gurujiPdfHtml = (nichod.gurujiHighlights || []).slice(0, 3).map(r => `
        <div style="border:1px solid #E3C79B;border-left:3px solid #B34D0D;border-radius:6px;padding:7px 10px;margin-bottom:6px;background:#FDF9F2;page-break-inside:avoid">
          <div style="font-weight:700;font-size:11px;color:#B34D0D">${esc(r.titleHi)} <span style="font-weight:400;color:#666">(पं. अंकित शर्मा फलित पाठ · ${esc(r.lagna)}${r.planet ? ' · ' + esc(r.planet) : ''}${r.house ? ' · भाव ' + esc(r.house) : ''})</span></div>
          ${r.chartContext ? `<div style="font-size:10px;color:#B34D0D;margin-top:2px"><strong>इस कुंडली में स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
          <div style="font-size:10.5px;margin-top:3px;color:#222">${esc(r.predictionHi)}</div>
        </div>
      `).join('');
      const clsPdfHtml = (nichod.classicalHighlights || []).slice(0, 4).map(r => `
        <div style="border:1px solid #DFD0B4;border-left:3px solid #7A1E1E;border-radius:6px;padding:7px 10px;margin-bottom:6px;background:#FAF6EE;page-break-inside:avoid">
          <div style="font-weight:700;font-size:11px;color:#7A1E1E">${esc(r.titleHi)} <span style="font-weight:400;color:#666">(${esc(r.bookNameHi)} · ${esc(r.source)})</span></div>
          ${r.sanskritRef ? `<div style="font-size:10px;color:#8a5a14;margin-top:2px">${esc(r.sanskritRef)}</div>` : ''}
          ${r.chartContext ? `<div style="font-size:10px;color:#B34D0D;margin-top:2px"><strong>इस कुंडली में स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
          <div style="font-size:10.5px;margin-top:3px;color:#222">${esc(r.predictionHi)}</div>
        </div>
      `).join('');

      extraPages.push(`
        <section class="pdf-page" style="page-break-before:always">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #7A1E1E;padding-bottom:8px;margin-bottom:12px">
            <div>
              <div style="font-size:16px;font-weight:800;color:#7A1E1E">🌟 शास्त्रीय फलादेश एवं परामर्श निचोड़</div>
              <div style="font-size:10.5px;color:#666">बृहत्पाराशरहोराशास्त्र, फलदीपिका व संज्ञा विचार आधारित सारांश · जातक: ${esc(rec?.display_name || '')}</div>
            </div>
            <div style="text-align:right;font-size:10px;color:#555">${brandTitle}<br>${brandSub}</div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px">
            <div style="border:1px solid #DFD0B4;border-radius:6px;padding:7px 9px;background:#FAF6EE">
              <div style="font-size:9.5px;color:#777">लग्न व लग्नेश</div>
              <div style="font-weight:700;font-size:11px;color:#333">${esc(p.lagnaHi || '—')} · ${esc(p.lagneshHi || '—')}${p.lagneshHouse ? ` (${esc(p.lagneshHouse)}वाँ)` : ''}</div>
            </div>
            <div style="border:1px solid #DFD0B4;border-radius:6px;padding:7px 9px;background:#FAF6EE">
              <div style="font-size:9.5px;color:#777">चन्द्र स्थिति</div>
              <div style="font-weight:700;font-size:11px;color:#333">${esc(p.moonSignHi || '—')}${p.moonHouse ? ` (${esc(p.moonHouse)}वाँ, ${esc(p.moonDig || '')})` : ''}</div>
            </div>
            <div style="border:1px solid #DFD0B4;border-radius:6px;padding:7px 9px;background:#FAF6EE">
              <div style="font-size:9.5px;color:#777">सक्रिय दशा</div>
              <div style="font-weight:700;font-size:11px;color:#333">${esc(p.dashaLabel || '—')}</div>
            </div>
            <div style="border:1px solid #DFD0B4;border-radius:6px;padding:7px 9px;background:#FAF6EE">
              <div style="font-size:9.5px;color:#777">संज्ञा व पुष्कर</div>
              <div style="font-weight:700;font-size:11px;color:#333">D60 शुभ: ${esc(p.d60Shubh ?? 0)} · पुष्कर: ${esc(p.pushkaraCount ?? 0)}</div>
            </div>
          </div>

          <div style="border:1px solid #DFD0B4;border-radius:8px;padding:10px 12px;background:#FDFBF7;margin-bottom:10px;page-break-inside:avoid">
            <div style="font-weight:700;font-size:12px;color:#7A1E1E;margin-bottom:5px">1. मुख्य कुंडली निचोड़</div>
            <ul style="margin:0 0 0 16px;padding:0;font-size:11px;line-height:1.5;color:#222">${execHtml}</ul>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px">
            <div style="border:1px solid #cde5d0;border-radius:8px;padding:9px 11px;background:#f7fcf8;page-break-inside:avoid">
              <div style="font-weight:700;font-size:11.5px;color:#1e6b34;margin-bottom:4px">2. मजबूत पक्ष व शुभ योग</div>
              <ul style="margin:0 0 0 15px;padding:0;font-size:10.5px;line-height:1.45;color:#222">${strHtml || '<li>सामान्य ग्रह बल संतुलित है।</li>'}</ul>
            </div>
            <div style="border:1px solid #E3C79B;border-radius:8px;padding:9px 11px;background:#FAF6EE;page-break-inside:avoid">
              <div style="font-weight:700;font-size:11.5px;color:#B34D0D;margin-bottom:4px">3. प्रैक्टिकल वैदिक एवं लाल किताब उपाय</div>
              <ul style="margin:0 0 0 15px;padding:0;font-size:10.5px;line-height:1.45;color:#222">${remHtml}</ul>
            </div>
          </div>

          ${gurujiPdfHtml ? `<div style="font-weight:700;font-size:11.5px;color:#B34D0D;margin:6px 0">4. पं. अंकित शर्मा फलित पाठ (कुंडली-विशिष्ट लग्न-ग्रह-भाव सूत्र)</div>${gurujiPdfHtml}` : ''}
          ${clsPdfHtml ? `<div style="font-weight:700;font-size:11.5px;color:#7A1E1E;margin:6px 0">5. बृहत्पाराशरहोराशास्त्र व फलदीपिका के मुख्य सूत्र</div>${clsPdfHtml}` : ''}
          <div class="pdf-footer"><span>${brandTitle} · ${brandSub}</span><span>शास्त्रीय फलादेश निचोड़</span></div>
        </section>`);

      const hfList = nichod.houseWiseFalit || [];
      if (hfList.length) {
        extraPages.push(`
        <section class="pdf-page" style="page-break-before:always">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #7A1E1E;padding-bottom:8px;margin-bottom:10px">
            <div>
              <div style="font-size:15px;font-weight:800;color:#7A1E1E">🏠 द्वादश भाव सम्पूर्ण फलित (भाव 1 से 12 तक)</div>
              <div style="font-size:10px;color:#666">जातक: ${esc(rec?.display_name || '')} · लग्न: ${esc(p.lagnaHi || '')}</div>
            </div>
            <div style="text-align:right;font-size:10px;color:#555">${brandTitle}<br>${brandSub}</div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            ${hfList.map(h => `
              <div style="border:1px solid #DFD0B4;border-radius:6px;padding:7px 9px;background:#FDFBF7;page-break-inside:avoid">
                <div style="font-weight:700;font-size:10.5px;color:#7A1E1E">भाव ${esc(h.house)} (${esc(h.signHi)}) · ${esc(h.theme)}</div>
                <div style="font-size:10px;color:#222;margin-top:3px;line-height:1.45">${esc(h.verdict)}</div>
              </div>
            `).join('')}
          </div>
          <div class="pdf-footer"><span>${brandTitle} · ${brandSub}</span><span>द्वादश भाव फलित</span></div>
        </section>`);
      }
    }

    if (extraPages.length) {
      html = html.includes('</body>') ? html.replace('</body>', extraPages.join('\n') + '\n</body>') : html + extraPages.join('\n');
    }
    return html;
  }

  const exported = {
    renderGranthPage,
    renderConsultationsPage,
    renderReportStudioPage,
    appendPhase4PdfSections,
    collectReportDataForChart,
    handleReportStudioSubmit,
    loadBrandPrefs,
    saveBrandPrefs,
    applyPresetToForm
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  global.Phase5Views = exported;
})(typeof window !== 'undefined' ? window : globalThis);
