/* ==========================================================================
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Standalone & Kundli-Linked Numerology Module (100% Offline, Mobile-First UMD)
 * File: www/tsj-numerology-ui.js
 *
 * Exposes window.TsjNumerologyUi (and module.exports in Node/CommonJS):
 *   - mountNumerologyPage(container, ctx, opts)
 *   - evaluateNumerology(input)
 *   - calcChaldean(name)
 *   - calcPythagorean(name)
 *   - calcLoShuGrid(dob, moolank, bhagyank, kua, includeDerived)
 *   - calcKua(year, gender)
 *   - analyzeMobileNumber(mobile, moolank, bhagyank)
 *   - buildNumerologyReportHtml(state, result, ctx)
 *   - getNumerologyStyles()
 * ========================================================================== */

(function initTsjNumerologyUi(root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsjNumerologyUi = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function createTsjNumerologyUi(root) {
  'use strict';

  var VERSION = '9.0.0';
  var STYLE_ID = 'tsj-numerology-ui-styles';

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
   * 1. Core Numerology Reference Tables (1–9, Lo-Shu, Chaldean, Pythagorean)
   * ------------------------------------------------------------------------ */
  var NUM_META = Object.freeze({
    1: {
      planet: 'सूर्य (Sun)', element: 'जल / अग्नि', direction: 'उत्तर (North)',
      color: 'सुनहरा, नारंगी, पीला', day: 'रविवार', gem: 'माणिक्य (Ruby)',
      mantra: 'ॐ घृणि सूर्याय नमः',
      trait: 'नेतृत्व क्षमता, आत्मविश्वास, स्वतंत्र सोच व प्रशासनिक सफलता।',
      missingRemedy: 'सूर्य को तांबे के लोटे से जल चढ़ाएं, घर की उत्तर दिशा में जल का कलश या फाउंटेन रखें, रविवार को गुड़ दान करें।',
      friends: [1, 2, 3, 5, 9], enemies: [8], neutral: [4, 6, 7]
    },
    2: {
      planet: 'चन्द्र (Moon)', element: 'पृथ्वी', direction: 'दक्षिण-पश्चिम (SW)',
      color: 'सफेद, क्रीम, हल्का हरा', day: 'सोमवार', gem: 'मोती (Pearl)',
      mantra: 'ॐ सों सोमाय नमः',
      trait: 'संवेदनशीलता, कल्पनाशीलता, मधुर व्यवहार, कला एवं अंतर्ज्ञान।',
      missingRemedy: 'सोमवार को शिवलिंग पर दूध/जल अर्पित करें, चांदी की अंगूठी या मोती धारण करें, SW दिशा में पीला/पृथ्वी तत्व मजबूत करें।',
      friends: [1, 2, 3, 5], enemies: [4, 8, 9], neutral: [6, 7]
    },
    3: {
      planet: 'बृहस्पति (Jupiter)', element: 'काष्ठ (Wood)', direction: 'पूर्व (East)',
      color: 'पीला, केसरिया, सुनहरा', day: 'गुरुवार', gem: 'पुखराज (Yellow Sapphire)',
      mantra: 'ॐ बृं बृहस्पतये नमः',
      trait: 'ज्ञान, विवेक, शिक्षा, आध्यात्मिक उन्नति व मार्गदर्शन क्षमता।',
      missingRemedy: 'गुरुवार को हल्दी/केसर का तिलक लगाएं, केले के वृक्ष की पूजा करें, पूर्व दिशा में हरा पौधा या रुद्राक्ष रखें।',
      friends: [1, 2, 3, 5, 7, 9], enemies: [6], neutral: [4, 8]
    },
    4: {
      planet: 'राहु (Rahu)', element: 'काष्ठ (Wood)', direction: 'दक्षिण-पूर्व (SE)',
      color: 'नीला, भूरा, खाकी', day: 'शनिवार / बुधवार', gem: 'गोमेद (Hessonite)',
      mantra: 'ॐ रां राहवे नमः',
      trait: 'व्यवहारिकता, अनुशासन, तकनीकी कौशल व लीक से हटकर नवाचार।',
      missingRemedy: 'तुलसी की माला या लकड़ी का पेन पास रखें, SE दिशा में हरा पौधा लगाएं, पक्षियों को सप्तधान्य डालें।',
      friends: [1, 5, 6, 7, 8], enemies: [2, 9], neutral: [3, 4]
    },
    5: {
      planet: 'बुध (Mercury)', element: 'पृथ्वी', direction: 'मध्य (Center / ब्रह्मस्थान)',
      color: 'हरा, फिरोज़ी, हल्का भूरा', day: 'बुधवार', gem: 'पन्ना (Emerald)',
      mantra: 'ॐ बुं बुधाय नमः',
      trait: 'बुद्धिमत्ता, संवाद कौशल, व्यापारिक संतुलन व बहुमुखी प्रतिभा।',
      missingRemedy: 'बुधवार को गाय को हरी घास खिलाएं, पन्ना या हरा ब्रेसलेट पहनें, मध्य स्थान को स्वच्छ व हल्का रखें।',
      friends: [1, 2, 3, 4, 5, 6], enemies: [], neutral: [7, 8, 9]
    },
    6: {
      planet: 'शुक्र (Venus)', element: 'धातु (Metal)', direction: 'उत्तर-पश्चिम (NW)',
      color: 'सफेद, गुलाबी, आसमानी', day: 'शुक्रवार', gem: 'हीरा / ओपल',
      mantra: 'ॐ शुं शुक्राय नमः',
      trait: 'प्रेम, परिवार, सुख-समृद्धि, सौंदर्य, वाहन एवं वैभव का कारक।',
      missingRemedy: 'शुक्रवार को सफेद मिठाई/चावल दान करें, चांदी या सुनहरी घड़ी पहनें, NW दिशा में धातु का विंड-चाइम लगाएं।',
      friends: [4, 5, 6, 7, 8], enemies: [3], neutral: [1, 2, 9]
    },
    7: {
      planet: 'केतु (Ketu)', element: 'धातु (Metal)', direction: 'पश्चिम (West)',
      color: 'सफेद-चितकबरा, हल्का पीला', day: 'मंगलवार / गुरुवार', gem: 'लहसुनिया (Cat’s Eye)',
      mantra: 'ॐ कें केतवे नमः',
      trait: 'शोध, अंतर्मुखी ज्ञान, आध्यात्मिक गहराई व गूढ़ विद्या में रुचि।',
      missingRemedy: 'गणेश जी की आराधना करें, कुत्ते को रोटी खिलाएं, बाएं हाथ में गोल्ड/सिल्वर मैटेलिक घड़ी पहनें।',
      friends: [1, 3, 4, 5, 6], enemies: [], neutral: [2, 7, 8, 9]
    },
    8: {
      planet: 'शनि (Saturn)', element: 'पृथ्वी', direction: 'उत्तर-पूर्व (NE)',
      color: 'गहरा नीला, काला, बैंगनी', day: 'शनिवार', gem: 'नीलम / अमेथिस्ट',
      mantra: 'ॐ शं शनैश्चराय नमः',
      trait: 'कर्मठता, न्यायप्रियता, दीर्घकालिक संपत्ति निर्माण व धैर्य।',
      missingRemedy: 'शनिवार को पीपल के नीचे सरसों तेल का दीपक जलाएं, क्रिस्टल ब्रेसलेट धारण करें, NE दिशा स्वच्छ रखें।',
      friends: [4, 5, 6, 7, 8], enemies: [1, 2, 9], neutral: [3]
    },
    9: {
      planet: 'मंगल (Mars)', element: 'अग्नि (Fire)', direction: 'दक्षिण (South)',
      color: 'लाल, केसरिया, मैरून', day: 'मंगलवार', gem: 'मूंगा (Red Coral)',
      mantra: 'ॐ अं अंगारकाय नमः',
      trait: 'साहस, ऊर्जा, परोपकार, प्रसिद्धि व लक्ष्य-वेधी पराक्रम।',
      missingRemedy: 'मंगलवार को हनुमान चालीसा का पाठ करें, कलाई पर लाल कलावा बांधें, दक्षिण दिशा में लाल बल्ब या तांबे का सूर्य लगाएं।',
      friends: [1, 3, 5, 9], enemies: [2, 4, 8], neutral: [6, 7]
    }
  });

  var LOSHU_LAYOUT = [
    [4, 9, 2],
    [3, 5, 7],
    [8, 1, 6]
  ];

  var LOSHU_PLANES = Object.freeze([
    { id: 'mental',   name: 'मानसिक / बौद्धिक रेखा (Mental)',       nums: [4, 9, 2], desc: 'स्मरण शक्ति, विश्लेषण एवं रचनात्मक सोच।' },
    { id: 'emotion',  name: 'भावनात्मक रेखा (Emotional)',            nums: [3, 5, 7], desc: 'हृदय की संवेदना, विश्वास और पारिवारिक जुड़ाव।' },
    { id: 'practice', name: 'व्यावहारिक रेखा (Practical)',           nums: [8, 1, 6], desc: 'मेहनत, तर्कशक्ति और ठोस धन-संपत्ति निर्माण।' },
    { id: 'thought',  name: 'विचार रेखा (Thought)',                  nums: [4, 3, 8], desc: 'योजना बनाने और गहराई से सोचने की क्षमता।' },
    { id: 'will',     name: 'संकल्प रेखा (Willpower)',               nums: [9, 5, 1], desc: 'अदम्य इच्छाशक्ति, संघर्ष से उबरने और शीर्ष पर पहुँचने का योग।' },
    { id: 'action',   name: 'कर्म रेखा (Action)',                    nums: [2, 7, 6], desc: 'विचारों को तुरंत कार्य रूप में बदलने की ऊर्जा।' },
    { id: 'golden',   name: 'राजयोग 1 — स्वर्ण रेखा (Golden)',      nums: [4, 5, 6], desc: 'सौभाग्य, वैभव, स्थिर संपत्ति और उच्च सफलता।' },
    { id: 'silver',   name: 'राजयोग 2 — रजत रेखा (Silver)',        nums: [2, 5, 8], desc: 'भूमि, भवन, अचल संपत्ति व स्थिर धन लाभ।' }
  ]);

  var CHALDEAN_MAP = {
    A:1, I:1, J:1, Q:1, Y:1,
    B:2, K:2, R:2,
    C:3, G:3, L:3, S:3,
    D:4, M:4, T:4,
    E:5, H:5, N:5, X:5,
    U:6, V:6, W:6,
    O:7, Z:7,
    F:8, P:8
  };

  var PYTHAGOREAN_MAP = {
    A:1, J:1, S:1,
    B:2, K:2, T:2,
    C:3, L:3, U:3,
    D:4, M:4, V:4,
    E:5, N:5, W:5,
    F:6, O:6, X:6,
    G:7, P:7, Y:7,
    H:8, Q:8, Z:8,
    I:9, R:9
  };

  var VOWELS = { A:1, E:1, I:1, O:1, U:1 };

  var KUA_DIRECTIONS = Object.freeze({
    1: { group: 'पूर्व समूह (East)',  lucky: ['दक्षिण-पूर्व (धन)', 'पूर्व (स्वास्थ्य)', 'दक्षिण (प्रेम)', 'उत्तर (विकास)'], unlucky: ['पश्चिम', 'उत्तर-पूर्व', 'उत्तर-पश्चिम', 'दक्षिण-पश्चिम'] },
    2: { group: 'पश्चिम समूह (West)', lucky: ['उत्तर-पूर्व (धन)', 'पश्चिम (स्वास्थ्य)', 'उत्तर-पश्चिम (प्रेम)', 'दक्षिण-पश्चिम (विकास)'], unlucky: ['पूर्व', 'दक्षिण-पूर्व', 'दक्षिण', 'उत्तर'] },
    3: { group: 'पूर्व समूह (East)',  lucky: ['दक्षिण (धन)', 'उत्तर (स्वास्थ्य)', 'दक्षिण-पूर्व (प्रेम)', 'पूर्व (विकास)'], unlucky: ['दक्षिण-पश्चिम', 'उत्तर-पश्चिम', 'उत्तर-पूर्व', 'पश्चिम'] },
    4: { group: 'पूर्व समूह (East)',  lucky: ['उत्तर (धन)', 'दक्षिण (स्वास्थ्य)', 'पूर्व (प्रेम)', 'दक्षिण-पूर्व (विकास)'], unlucky: ['उत्तर-पश्चिम', 'दक्षिण-पश्चिम', 'पश्चिम', 'उत्तर-पूर्व'] },
    6: { group: 'पश्चिम समूह (West)', lucky: ['पश्चिम (धन)', 'उत्तर-पूर्व (स्वास्थ्य)', 'दक्षिण-पश्चिम (प्रेम)', 'उत्तर-पश्चिम (विकास)'], unlucky: ['दक्षिण-पूर्व', 'पूर्व', 'उत्तर', 'दक्षिण'] },
    7: { group: 'पश्चिम समूह (West)', lucky: ['उत्तर-पश्चिम (धन)', 'दक्षिण-पश्चिम (स्वास्थ्य)', 'उत्तर-पूर्व (प्रेम)', 'पश्चिम (विकास)'], unlucky: ['उत्तर', 'दक्षिण', 'दक्षिण-पूर्व', 'पूर्व'] },
    8: { group: 'पश्चिम समूह (West)', lucky: ['दक्षिण-पश्चिम (धन)', 'उत्तर-पश्चिम (स्वास्थ्य)', 'पश्चिम (प्रेम)', 'उत्तर-पूर्व (विकास)'], unlucky: ['दक्षिण', 'उत्तर', 'पूर्व', 'दक्षिण-पूर्व'] },
    9: { group: 'पूर्व समूह (East)',  lucky: ['पूर्व (धन)', 'दक्षिण-पूर्व (स्वास्थ्य)', 'उत्तर (प्रेम)', 'दक्षिण (विकास)'], unlucky: ['उत्तर-पूर्व', 'पश्चिम', 'दक्षिण-पश्चिम', 'उत्तर-पश्चिम'] }
  });

  /* ------------------------------------------------------------------------
   * 2. Core Numerology Calculators
   * ------------------------------------------------------------------------ */
  function reduceToSingle(num, keepMaster) {
    var n = Math.abs(parseInt(num, 10) || 0);
    while (n > 9) {
      if (keepMaster && (n === 11 || n === 22 || n === 33)) return n;
      var s = 0;
      String(n).split('').forEach(function (ch) { s += parseInt(ch, 10) || 0; });
      n = s;
    }
    return n || 9;
  }

  function sumDigitsStr(str) {
    var s = 0;
    String(str || '').replace(/\D/g, '').split('').forEach(function (d) {
      s += parseInt(d, 10) || 0;
    });
    return s;
  }

  function calcKua(year, gender) {
    var y = parseInt(year, 10);
    if (!Number.isFinite(y) || y < 1900) return { kua: 1, directions: KUA_DIRECTIONS[1] };
    var lastTwo = y % 100;
    var s = reduceToSingle(Math.floor(lastTwo / 10) + (lastTwo % 10), false);
    var isAfter2000 = y >= 2000;
    var kua;
    if (gender === 'female') {
      kua = reduceToSingle(s + (isAfter2000 ? 6 : 5), false);
      if (kua === 5) kua = 8;
    } else {
      var base = isAfter2000 ? 9 : 10;
      kua = base - s;
      if (kua <= 0) kua = reduceToSingle(Math.abs(kua) || 9, false);
      kua = reduceToSingle(kua, false);
      if (kua === 5) kua = 2;
    }
    return {
      kua: kua,
      directions: KUA_DIRECTIONS[kua] || KUA_DIRECTIONS[1]
    };
  }

  function calcChaldean(name) {
    var clean = String(name || '').toUpperCase().replace(/[^A-Z]/g, '');
    var total = 0;
    var letters = [];
    for (var i = 0; i < clean.length; i++) {
      var ch = clean[i];
      var v = CHALDEAN_MAP[ch] || 0;
      total += v;
      letters.push({ ch: ch, val: v });
    }
    var single = total > 0 ? reduceToSingle(total, false) : 0;
    return { clean: clean, compound: total, single: single, letters: letters };
  }

  function calcPythagorean(name) {
    var clean = String(name || '').toUpperCase().replace(/[^A-Z]/g, '');
    var total = 0;
    var vowelTotal = 0;
    var consTotal = 0;
    for (var i = 0; i < clean.length; i++) {
      var ch = clean[i];
      var v = PYTHAGOREAN_MAP[ch] || 0;
      total += v;
      if (VOWELS[ch]) vowelTotal += v;
      else consTotal += v;
    }
    return {
      clean: clean,
      compound: total,
      expression: total > 0 ? reduceToSingle(total, true) : 0,
      soulUrge: vowelTotal > 0 ? reduceToSingle(vowelTotal, true) : 0,
      personality: consTotal > 0 ? reduceToSingle(consTotal, true) : 0
    };
  }

  function calcLoShuGrid(dob, moolank, bhagyank, kua, includeDerived) {
    var counts = { 1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0 };
    var digits = String(dob || '').replace(/\D/g, '');
    for (var i = 0; i < digits.length; i++) {
      var d = parseInt(digits[i], 10);
      if (d >= 1 && d <= 9) counts[d]++;
    }
    if (includeDerived) {
      var mNum = parseInt(moolank, 10);
      var bNum = parseInt(bhagyank, 10);
      var kNum = parseInt(kua, 10);
      if (Number.isFinite(mNum) && mNum >= 1 && mNum <= 9) counts[mNum]++;
      if (Number.isFinite(bNum) && bNum >= 1 && bNum <= 9) counts[bNum]++;
      if (Number.isFinite(kNum) && kNum >= 1 && kNum <= 9) counts[kNum]++;
    }

    var present = [];
    var missing = [];
    for (var n = 1; n <= 9; n++) {
      if (counts[n] > 0) present.push({ num: n, count: counts[n], meta: NUM_META[n] });
      else missing.push({ num: n, meta: NUM_META[n] });
    }

    var planes = LOSHU_PLANES.map(function (pl) {
      var hit = pl.nums.filter(function (x) { return counts[x] > 0; }).length;
      return {
        id: pl.id,
        name: pl.name,
        nums: pl.nums,
        desc: pl.desc,
        hits: hit,
        pct: Math.round((hit / 3) * 100),
        complete: hit === 3
      };
    });

    return { counts: counts, present: present, missing: missing, planes: planes };
  }

  function analyzeMobileNumber(mobile, moolank, bhagyank) {
    var digits = String(mobile || '').replace(/\D/g, '');
    if (!digits) return null;
    var sum = sumDigitsStr(digits);
    var single = reduceToSingle(sum, false);
    var mKey = parseInt(moolank, 10);
    var bKey = parseInt(bhagyank, 10);
    var mMeta = (Number.isFinite(mKey) && NUM_META[mKey]) ? NUM_META[mKey] : NUM_META[1];
    var bMeta = (Number.isFinite(bKey) && NUM_META[bKey]) ? NUM_META[bKey] : NUM_META[1];

    var score = 55;
    if (mMeta.friends.indexOf(single) !== -1) score += 18;
    else if (mMeta.enemies.indexOf(single) !== -1) score -= 18;
    if (bMeta.friends.indexOf(single) !== -1) score += 15;
    else if (bMeta.enemies.indexOf(single) !== -1) score -= 15;

    var count8 = (digits.match(/8/g) || []).length;
    var count4 = (digits.match(/4/g) || []).length;
    var count5 = (digits.match(/5/g) || []).length;
    var count6 = (digits.match(/6/g) || []).length;
    if (count5 > 0) score += 6;
    if (count6 > 0) score += 6;
    if (count8 >= 3) score -= 10;
    if (count4 >= 3) score -= 8;

    // Anti-pairs check (e.g. 28, 82, 48, 84, 18, 81)
    var warnings = [];
    if (/(28|82|48|84|18|81)/.test(digits)) {
      score -= 10;
      warnings.push('संघर्षकारी युग्म (18/81, 28/82 या 48/84) मौजूद — कार्यों में अतिरिक्त प्रयास लग सकता है।');
    }
    if (/(15|51|36|63|56|65|19|91)/.test(digits)) {
      score += 8;
      warnings.push('शुभ युग्म (15/51, 36/63, 56/65 या 19/91) धन व संवाद में सहायक।');
    }

    score = Math.max(15, Math.min(98, score));
    var verdict = score >= 75 ? 'अति शुभ (Highly Lucky)' : (score >= 55 ? 'शुभ (Good)' : (score >= 40 ? 'मध्यम (Average)' : 'अशुभ / परिवर्तन योग्य'));
    return {
      digits: digits,
      sum: sum,
      single: single,
      planet: (NUM_META[single] && NUM_META[single].planet) || '',
      score: score,
      verdict: verdict,
      notes: warnings
    };
  }

  function evaluateNumerology(input) {
    var safeIn = (input && typeof input === 'object') ? input : {};
    var rawDob = String(safeIn.dob || '').trim();
    var dob = /^\d{4}-\d{1,2}-\d{1,2}$/.test(rawDob) ? rawDob : '1995-08-15';
    var parts = dob.split('-');
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    var day = parseInt(parts[2], 10);
    if (!Number.isFinite(year) || year < 1900 || year > 2100) year = 1995;
    if (!Number.isFinite(month) || month < 1 || month > 12) month = 8;
    if (!Number.isFinite(day) || day < 1 || day > 31) day = 15;
    dob = String(year).padStart(4, '0') + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');

    var moolank = reduceToSingle(day, false);
    var bhagyank = reduceToSingle(sumDigitsStr(dob), false);
    var kuaRes = calcKua(year, safeIn.gender === 'female' ? 'female' : 'male');

    var mMeta = NUM_META[moolank];
    var bMeta = NUM_META[bhagyank];
    var compat = mMeta.friends.indexOf(bhagyank) !== -1 ? 'मित्र / अति शुभ युति' : (mMeta.enemies.indexOf(bhagyank) !== -1 ? 'विरोधी / संघर्षपूर्ण युति' : 'सम युति');

    var loShu = calcLoShuGrid(dob, moolank, bhagyank, kuaRes.kua, Boolean(safeIn.includeDerived));
    var chaldean = calcChaldean(safeIn.name || '');
    var pythagorean = calcPythagorean(safeIn.name || '');
    var nameCompat = chaldean.single ? (mMeta.friends.indexOf(chaldean.single) !== -1 ? 'मूलांक के अनुकूल (शुभ)' : (mMeta.enemies.indexOf(chaldean.single) !== -1 ? 'मूलांक से असंगत (सुधार योग्य)' : 'सम प्रभाव')) : 'नाम दर्ज करें';

    var mobileAnalysis = analyzeMobileNumber(safeIn.mobile || '', moolank, bhagyank);

    return {
      dob: dob,
      day: day,
      month: month,
      year: year,
      moolank: moolank,
      moolankMeta: mMeta,
      bhagyank: bhagyank,
      bhagyankMeta: bMeta,
      compat: compat,
      kua: kuaRes.kua,
      kuaDirections: kuaRes.directions,
      loShu: loShu,
      chaldean: chaldean,
      pythagorean: pythagorean,
      nameCompat: nameCompat,
      mobileAnalysis: mobileAnalysis,
      luckyColor: mMeta.color,
      luckyDay: mMeta.day + ' एवं ' + bMeta.day,
      luckyGem: mMeta.gem
    };
  }

  /* ------------------------------------------------------------------------
   * 3. PDF HTML & WhatsApp Plain Text Builders
   * ------------------------------------------------------------------------ */
  function buildNumerologyReportHtml(state, res, ctx) {
    var brand = (ctx && ctx.branding && ctx.branding.firmName) || 'टेकरी सरकार ज्योतिष (TSJ 9.0)';
    var planesHtml = res.loShu.planes.map(function (p) {
      return '<li><strong>' + esc(p.name) + ' (' + p.pct + '%):</strong> ' + esc(p.desc) + '</li>';
    }).join('');
    var missingHtml = res.loShu.missing.map(function (m) {
      return '<li><strong>अंक ' + m.num + ' (' + esc(m.meta.planet) + '):</strong> ' + esc(m.meta.missingRemedy) + '</li>';
    }).join('');

    return '<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><title>अंक ज्योतिष रिपोर्ट</title></head><body style="font-family:sans-serif;padding:20px;color:#1e293b;">' +
      '<h1 style="color:#4338ca;border-bottom:2px solid #6366f1;padding-bottom:8px;">' + esc(brand) + ' — सम्पूर्ण अंक ज्योतिष एवं लो-शू रिपोर्ट</h1>' +
      '<p><strong>नाम:</strong> ' + esc(state.name || 'जातक') + ' | <strong>जन्म तिथि:</strong> ' + esc(res.dob) + ' | <strong>लिंग:</strong> ' + (state.gender === 'female' ? 'महिला' : 'पुरुष') + '</p>' +
      '<ul>' +
      '<li><strong>मूलांक (Moolank):</strong> ' + res.moolank + ' (' + esc(res.moolankMeta.planet) + ') — ' + esc(res.moolankMeta.trait) + '</li>' +
      '<li><strong>भाग्यांक (Bhagyank):</strong> ' + res.bhagyank + ' (' + esc(res.bhagyankMeta.planet) + ') — युति: ' + esc(res.compat) + '</li>' +
      '<li><strong>कुआ नंबर (Kua):</strong> ' + res.kua + ' (' + esc(res.kuaDirections.group) + ') — शुभ दिशाएँ: ' + esc(res.kuaDirections.lucky.join(', ')) + '</li>' +
      '<li><strong>Chaldean नाम अंक:</strong> ' + (res.chaldean.compound || '—') + ' → ' + (res.chaldean.single || '—') + ' (' + esc(res.nameCompat) + ')</li>' +
      '<li><strong>Pythagorean Expression:</strong> ' + (res.pythagorean.expression || '—') + ' | Soul Urge: ' + (res.pythagorean.soulUrge || '—') + ' | Personality: ' + (res.pythagorean.personality || '—') + '</li>' +
      (res.mobileAnalysis ? '<li><strong>मोबाइल (' + esc(res.mobileAnalysis.digits) + '):</strong> योग ' + res.mobileAnalysis.sum + ' → ' + res.mobileAnalysis.single + ' (' + esc(res.mobileAnalysis.verdict) + ', ' + res.mobileAnalysis.score + '/100)</li>' : '') +
      '<li><strong>शुभ रंग / दिन / रत्न:</strong> ' + esc(res.luckyColor) + ' | ' + esc(res.luckyDay) + ' | ' + esc(res.luckyGem) + '</li>' +
      '</ul>' +
      '<h3>लो-शू ग्रिड योग व रेखाएँ</h3><ul>' + planesHtml + '</ul>' +
      '<h3>अनुपस्थित अंक एवं उपाय</h3><ul>' + (missingHtml || '<li>सभी 1–9 अंक उपस्थित हैं!</li>') + '</ul>' +
      '</body></html>';
  }

  function buildNumerologyWhatsAppText(state, res) {
    var lines = [
      '🔢 *अंक ज्योतिष एवं लो-शू रिपोर्ट (TSJ 9.0)*',
      '👤 *नाम:* ' + (state.name || 'जातक') + ' | *DOB:* ' + res.dob,
      '☀️ *मूलांक:* ' + res.moolank + ' (' + res.moolankMeta.planet + ')',
      '🌟 *भाग्यांक:* ' + res.bhagyank + ' (' + res.bhagyankMeta.planet + ') — ' + res.compat,
      '🧭 *कुआ नंबर:* ' + res.kua + ' | शुभ दिशाएँ: ' + res.kuaDirections.lucky.slice(0, 2).join(', '),
      '✍️ *Chaldean नाम अंक:* ' + (res.chaldean.compound || '—') + ' → ' + (res.chaldean.single || '—') + ' (' + res.nameCompat + ')',
      res.mobileAnalysis ? ('📱 *मोबाइल (' + res.mobileAnalysis.digits + '):* ' + res.mobileAnalysis.single + ' — ' + res.mobileAnalysis.verdict + ' (' + res.mobileAnalysis.score + '/100)') : '',
      '🎨 *शुभ रंग/रत्न:* ' + res.luckyColor + ' | ' + res.luckyGem
    ].filter(Boolean);
    return lines.join('\n');
  }

  /* ------------------------------------------------------------------------
   * 4. Scoped Styles
   * ------------------------------------------------------------------------ */
  function getNumerologyStyles() {
    return [
      '.tsj-num-wrap{max-width:980px;margin:0 auto;padding:12px;font-family:inherit;color:#1e293b;}',
      '.tsj-num-hero{background:linear-gradient(135deg,#312e81 0%,#4338ca 55%,#6366f1 100%);color:#fff;border-radius:14px;padding:16px 18px;margin-bottom:14px;box-shadow:0 6px 18px rgba(49,46,129,.2);}',
      '.tsj-num-hero h2{margin:0 0 4px;font-size:1.22rem;font-weight:700;}',
      '.tsj-num-hero p{margin:0;font-size:.86rem;opacity:.92;}',
      '.tsj-num-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:12px;box-shadow:0 2px 8px rgba(15,23,42,.04);}',
      '.tsj-num-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;}',
      '.tsj-num-label{display:block;font-size:.8rem;font-weight:700;color:#475569;margin-bottom:4px;}',
      '.tsj-num-input,.tsj-num-select{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #cbd5e1;border-radius:9px;font-size:.92rem;background:#f8fafc;color:#0f172a;}',
      '.tsj-num-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:12px;}',
      '.tsj-num-kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:11px;}',
      '.tsj-num-kpi-lbl{font-size:.74rem;color:#64748b;font-weight:700;}',
      '.tsj-num-kpi-val{font-size:1.18rem;font-weight:800;color:#312e81;margin-top:2px;}',
      '.tsj-num-kpi-sub{font-size:.78rem;color:#475569;margin-top:2px;}',
      '.tsj-loshu-wrap{display:grid;grid-template-columns:minmax(240px,300px) 1fr;gap:14px;align-items:start;}',
      '@media(max-width:700px){.tsj-loshu-wrap{grid-template-columns:1fr;}}',
      '.tsj-loshu-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}',
      '.tsj-loshu-cell{border:2px solid #cbd5e1;border-radius:12px;padding:14px 8px;text-align:center;cursor:pointer;background:#f8fafc;transition:all .15s;}',
      '.tsj-loshu-cell.is-present{background:#eef2ff;border-color:#6366f1;}',
      '.tsj-loshu-cell.is-missing{background:#fef2f2;border-color:#fca5a5;opacity:.85;}',
      '.tsj-loshu-cell.is-selected{box-shadow:0 0 0 3px #f59e0b;border-color:#d97706;}',
      '.tsj-loshu-num{font-size:1.35rem;font-weight:800;color:#1e293b;}',
      '.tsj-loshu-cnt{font-size:.74rem;font-weight:700;margin-top:3px;color:#4338ca;}',
      '.tsj-loshu-cell.is-missing .tsj-loshu-cnt{color:#dc2626;}',
      '.tsj-num-planes{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;margin-top:10px;}',
      '.tsj-num-plane{padding:9px 11px;border-radius:9px;border:1px solid #e2e8f0;background:#f8fafc;font-size:.82rem;}',
      '.tsj-num-plane.is-complete{background:#f0fdf4;border-color:#86efac;}',
      '.tsj-num-btn-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;}',
      '.tsj-num-btn{padding:10px 15px;border-radius:10px;border:none;font-size:.9rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;}',
      '.tsj-num-btn-primary{background:linear-gradient(135deg,#4338ca,#6366f1);color:#fff;}',
      '.tsj-num-btn-wa{background:#16a34a;color:#fff;}',
      '.tsj-num-toast{margin-top:10px;padding:9px 12px;border-radius:8px;background:#0f172a;color:#fff;font-size:.85rem;}'
    ].join('\n');
  }

  function ensureStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = getNumerologyStyles();
    document.head.appendChild(st);
  }

  /* ------------------------------------------------------------------------
   * 5. Main Mount Function: mountNumerologyPage(container, ctx, opts)
   * ------------------------------------------------------------------------ */

  var PLANET_NUM_META = {
    1: { planet: 'सूर्य', friendly: '1, 2, 3, 9', enemy: '6, 8', day: 'रविवार', color: 'केसरिया / सुनहरा', gem: 'माणिक्य', mantra: 'ॐ घृणि सूर्याय नमः' },
    2: { planet: 'चंद्र', friendly: '1, 3, 5', enemy: '4, 8, 9', day: 'सोमवार', color: 'सफेद / क्रीम', gem: 'मोती', mantra: 'ॐ सों सोमाय नमः' },
    3: { planet: 'गुरु', friendly: '1, 2, 5, 7, 9', enemy: '6', day: 'गुरुवार', color: 'पीला', gem: 'पुखराज', mantra: 'ॐ बृं बृहस्पतये नमः' },
    4: { planet: 'राहु', friendly: '1, 5, 6, 7', enemy: '2, 4, 8, 9', day: 'शनिवार', color: 'नीला / ग्रे', gem: 'गोमेद', mantra: 'ॐ रां राहवे नमः' },
    5: { planet: 'बुध', friendly: '1, 2, 3, 6', enemy: 'कोई विशेष नहीं', day: 'बुधवार', color: 'हरा', gem: 'पन्ना', mantra: 'ॐ बुं बुधाय नमः' },
    6: { planet: 'शुक्र', friendly: '4, 5, 6, 7, 8', enemy: '1, 2, 3', day: 'शुक्रवार', color: 'चमकीला सफेद / गुलाबी', gem: 'हीरा / ओपल', mantra: 'ॐ शुं शुक्राय नमः' },
    7: { planet: 'केतु', friendly: '1, 3, 5, 6', enemy: '2, 4, 8', day: 'मंगलवार', color: 'चितकबरा / हल्का पीला', gem: 'लहसुनिया', mantra: 'ॐ कें केतवे नमः' },
    8: { planet: 'शनि', friendly: '4, 5, 6, 7', enemy: '1, 2, 9', day: 'शनिवार', color: 'गहरा नीला / काला', gem: 'नीलम / नीली', mantra: 'ॐ शं शनैश्चराय नमः' },
    9: { planet: 'मंगल', friendly: '1, 2, 3, 5', enemy: '4, 8', day: 'मंगलवार', color: 'लाल', gem: 'मूंगा', mantra: 'ॐ अं अंगारकाय नमः' }
  };

  function reduce1to9(n) {
    var x = Math.abs(parseInt(n, 10) || 0);
    if (x === 0) return 0;
    while (x > 9) {
      x = String(x).split('').reduce(function (a, b) { return a + parseInt(b, 10); }, 0);
    }
    return x;
  }

  var VEDIC_GRID_LAYOUT = [
    [3, 1, 9],
    [6, 7, 5],
    [2, 8, 4]
  ];

  var DASHA_PREDICTIONS = {
    1: 'नई शुरुआत, नेतृत्व, सरकारी/प्रशासनिक लाभ, आत्मविश्वास व पदोन्नति के प्रबल योग।',
    2: 'मन की संवेदनशीलता, कला/यात्रा, साझेदारी, माता का सुख व भावनात्मक निर्णय।',
    3: 'ज्ञान, शिक्षा, संतान सुख, आध्यात्मिक उन्नति, सलाहकारी व वित्तीय विस्तार।',
    4: 'तकनीकी कार्य, विदेश/ऑनलाइन अवसर, अचानक बदलाव व कठोर परिश्रम का समय।',
    5: 'व्यापार, संवाद, नेटवर्किंग, यात्रा, लेखन व बौद्धिक सफलता का शुभ काल।',
    6: 'परिवार, विवाह, वाहन/भवन सुख, कला-सौंदर्य व भौतिक समृद्धि का समय।',
    7: 'शोध, एकांत चिंतन, आध्यात्मिक जागृति, गूढ़ विद्या व आंतरिक परिवर्तन।',
    8: 'कर्मफल, न्याय, दीर्घकालिक संपत्ति, स्थिर उन्नति व धैर्य की परीक्षा।',
    9: 'साहस, भूमि/प्रॉपर्टी, ऊर्जा, प्रतियोगिता में विजय व लक्ष्य प्राप्ति।'
  };

  function fmtDmy(d) {
    var dd = String(d.getDate()).padStart(2, '0');
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var yyyy = d.getFullYear();
    return dd + '-' + mm + '-' + yyyy;
  }

  function addDaysUtc(baseDate, days) {
    return new Date(baseDate.getTime() + days * 86400000);
  }

  function calcNumerologyDasha(dob, birthTime, targetDateIso) {
    var m = String(dob || '1993-08-15').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    var by = m ? parseInt(m[1], 10) : 1993;
    var bm = m ? parseInt(m[2], 10) : 8;
    var bd = m ? parseInt(m[3], 10) : 15;
    var moolank = reduce1to9(bd) || 1;
    var bhagyank = reduce1to9(String(by) + String(bm) + String(bd)) || 1;

    var tDate = targetDateIso ? new Date(targetDateIso) : new Date();
    if (Number.isNaN(tDate.getTime())) tDate = new Date();
    var ty = tDate.getFullYear(), tm = tDate.getMonth() + 1, td = tDate.getDate();
    var nowMs = tDate.getTime();

    // Build 18 Mahadashas (2 full 45-year cycles = 90 years from birth)
    var birthAnchor = new Date(by, bm - 1, bd, 0, 0, 0, 0);
    var cursor = new Date(birthAnchor.getTime());
    var mahadashaList = [];
    var activeMd = null;
    var activeAd = null;
    var activePd = null;

    for (var cyc = 0; cyc < 2; cyc++) {
      for (var step = 0; step < 9; step++) {
        var mdNum = ((moolank - 1 + step) % 9) + 1;
        var mdYears = mdNum; // Vedic Ank Dasha: 1=1yr, 2=2yr, ... 9=9yr (45 yr cycle)
        var mdStart = new Date(cursor.getTime());
        var mdEnd = new Date(mdStart.getFullYear() + mdYears, mdStart.getMonth(), mdStart.getDate(), 0, 0, 0, 0);
        var isMdActive = (nowMs >= mdStart.getTime() && nowMs < mdEnd.getTime());
        var totalMdMs = Math.max(86400000, mdEnd.getTime() - mdStart.getTime());

        // 9 Antardashas proportional to (adNum / 45) inside Mahadasha
        var antardashas = [];
        var adCursorMs = mdStart.getTime();
        for (var aStep = 0; aStep < 9; aStep++) {
          var adNum = ((mdNum - 1 + aStep) % 9) + 1;
          var adMs = (totalMdMs * adNum) / 45;
          var adStart = new Date(adCursorMs);
          var adEnd = (aStep === 8) ? new Date(mdEnd.getTime()) : new Date(adCursorMs + adMs);
          var isAdActive = isMdActive && (nowMs >= adStart.getTime() && nowMs < adEnd.getTime());
          var adObj = {
            num: adNum,
            planet: (PLANET_NUM_META[adNum] && PLANET_NUM_META[adNum].planet) || '',
            startDate: fmtDmy(adStart),
            endDate: fmtDmy(adEnd),
            startMs: adStart.getTime(),
            endMs: adEnd.getTime(),
            isActive: isAdActive,
            prediction: DASHA_PREDICTIONS[adNum] || ''
          };
          antardashas.push(adObj);
          if (isAdActive) {
            activeAd = adObj;
            // Pratyantardasha inside active Antardasha
            var pdCursorMs = adStart.getTime();
            var adTotalMs = Math.max(86400000, adEnd.getTime() - adStart.getTime());
            for (var pStep = 0; pStep < 9; pStep++) {
              var pdNum = ((adNum - 1 + pStep) % 9) + 1;
              var pdMs = (adTotalMs * pdNum) / 45;
              var pdEndMs = (pStep === 8) ? adEnd.getTime() : (pdCursorMs + pdMs);
              if (nowMs >= pdCursorMs && nowMs < pdEndMs) {
                activePd = {
                  num: pdNum,
                  planet: (PLANET_NUM_META[pdNum] && PLANET_NUM_META[pdNum].planet) || '',
                  startDate: fmtDmy(new Date(pdCursorMs)),
                  endDate: fmtDmy(new Date(pdEndMs))
                };
              }
              pdCursorMs = pdEndMs;
            }
          }
          adCursorMs = adEnd.getTime();
        }

        var mdObj = {
          index: mahadashaList.length,
          num: mdNum,
          planet: (PLANET_NUM_META[mdNum] && PLANET_NUM_META[mdNum].planet) || '',
          years: mdYears,
          startDate: fmtDmy(mdStart),
          endDate: fmtDmy(mdEnd),
          isActive: isMdActive,
          prediction: DASHA_PREDICTIONS[mdNum] || '',
          antardashas: antardashas
        };
        mahadashaList.push(mdObj);
        if (isMdActive) activeMd = mdObj;
        cursor = mdEnd;
      }
    }

    if (!activeMd && mahadashaList.length) {
      activeMd = mahadashaList[0];
      activeAd = activeMd.antardashas[0];
    }
    if (!activeAd && activeMd && activeMd.antardashas.length) {
      activeAd = activeMd.antardashas[0];
    }
    if (!activePd && activeAd) {
      activePd = { num: activeAd.num, planet: activeAd.planet, startDate: activeAd.startDate, endDate: activeAd.endDate };
    }

    var personalYear = reduce1to9(bd + bm + reduce1to9(ty)) || 1;
    var personalMonth = reduce1to9(personalYear + tm) || 1;
    var personalDay = reduce1to9(personalMonth + td) || 1;
    var timeHour = parseInt(String(birthTime || '06:30').split(':')[0], 10) || 6;
    var timeAnk = reduce1to9(timeHour) || 6;

    return {
      moolank: moolank,
      bhagyank: bhagyank,
      mahadashaNum: activeMd ? activeMd.num : moolank,
      mahadashaPlanet: activeMd ? activeMd.planet : ((PLANET_NUM_META[moolank] && PLANET_NUM_META[moolank].planet) || ''),
      activeMd: activeMd,
      activeAd: activeAd,
      activePd: activePd,
      mahadashaList: mahadashaList,
      personalYear: personalYear,
      personalMonth: personalMonth,
      personalDay: personalDay,
      timeAnk: timeAnk,
      formulaHi: 'सूत्र: मूलांक = जन्म दिन (' + bd + ') = ' + moolank + ' | भाग्यांक = पूर्ण जन्मतिथि = ' + bhagyank + ' | वर्षांक (' + ty + ') = ' + personalYear
    };
  }

  function analyzeMobileNumerology(mobileStr) {
    var digits = String(mobileStr || '').replace(/\D+/g, '');
    if (!digits) return { valid: false, total: 0, single: 0, pairs: [], last4: 0, adviceHi: 'कृपया 10 अंकों का मोबाइल नंबर दर्ज करें।' };
    var sum = digits.split('').reduce(function (a, b) { return a + parseInt(b, 10); }, 0);
    var single = reduce1to9(sum);
    var last4Sum = reduce1to9(digits.slice(-4).split('').reduce(function (a, b) { return a + parseInt(b, 10); }, 0));
    var badPairs = { '18':'संघर्ष व पिता-पुत्र मतभेद', '81':'कानूनी/करियर रुकावट', '28':'धन-हानि व तनाव', '82':'स्वास्थ्य चिंता', '48':'अचानक बाधा', '84':'अत्यधिक मेहनत कम फल', '16':'दांपत्य तनाव', '61':'खर्च अधिक', '26':'पढ़ाई/निर्णय बाधा', '62':'भावनात्मक अस्थिरता', '36':'ज्ञान व धन संघर्ष', '63':'अनावश्यक विवाद' };
    var pairs = [];
    for (var i = 0; i < digits.length - 1; i++) {
      var pr = digits.slice(i, i + 2);
      pairs.push({ pair: pr, status: badPairs[pr] ? 'सावधानी' : 'शुभ', note: badPairs[pr] || 'संतुलित युति' });
    }
    var meta = PLANET_NUM_META[single] || PLANET_NUM_META[1];
    return {
      valid: true, digits: digits, total: sum, single: single, last4: last4Sum,
      planet: meta.planet, pairs: pairs,
      adviceHi: 'कुल योग ' + sum + ' (अंक ' + single + ' — ' + meta.planet + ') | अंतिम 4 अंक योग: ' + last4Sum + ' | उपाय: ' + meta.mantra
    };
  }

  function mountNumerologyPage(container, ctx, opts) {
    if (!container) return null;
    if (typeof container.__tsjNumerologyCleanup === 'function') {
      try { container.__tsjNumerologyCleanup(); } catch (_e) {}
    }
    ensureStyles();

    var currentCtx = ctx || {};
    var api = currentCtx.api || (root && root.astroAPI);
    var rec = currentCtx.activeChartRecord || currentCtx.rec || currentCtx.chart || {};
    var meta = rec.meta || {};
    var initGender = String(rec.gender || meta.gender || 'male').toLowerCase();
    if (initGender === 'f' || initGender === 'female' || initGender === 'महिला') initGender = 'female';
    else initGender = 'male';

    var state = {
      name: String(rec.display_name || rec.name || rec.client_name || meta.name || '').trim(),
      dob: String(rec.birth_date || rec.birthDate || rec.dob || meta.birthDate || '1995-08-15').slice(0, 10),
      birthTime: String(rec.birth_time || rec.birthTime || meta.birthTime || '06:30'),
      gender: initGender,
      mobile: String(rec.phone || rec.mobile || rec.contact || '').trim(),
      includeDerived: true,
      selectedCell: 5,
      activeMode: (opts && opts.activeMode) || 'dasha',
      selectedMdIndex: -1,
      savedCharts: [],
      selectedChartId: rec.id || '',
      toast: ''
    };

    var mounted = true;

    async function loadSavedChartsList() {
      try {
        if (api && typeof api.listCharts === 'function') {
          var list = await api.listCharts();
          if (Array.isArray(list) && mounted) {
            state.savedCharts = list;
            render();
          }
        }
      } catch (_e) {}
    }

    function renderGridHtml(layout, counts, res, titlePrefix) {
      var html = '';
      for (var r = 0; r < 3; r++) {
        for (var c = 0; c < 3; c++) {
          var n = layout[r][c];
          var cnt = counts[n] || 0;
          var cls = 'tsj-loshu-cell ' + (cnt > 0 ? 'is-present' : 'is-missing') + (state.selectedCell === n ? ' is-selected' : '');
          var rep = cnt > 0 ? Array(cnt + 1).join(String(n)) : String(n);
          var pName = (PLANET_NUM_META[n] && PLANET_NUM_META[n].planet) || '';
          html += '<button type="button" class="' + cls + '" data-num-action="select-cell" data-cell="' + n + '">' +
            '<div style="font-size:10.5px;color:#64748b;font-weight:700;">' + esc(pName) + '</div>' +
            '<div class="tsj-loshu-num">' + esc(rep) + '</div>' +
            '<div class="tsj-loshu-cnt">' + (cnt > 0 ? (cnt + '×') : 'नहीं') + '</div>' +
          '</button>';
        }
      }
      return html;
    }

    function render() {
      if (!mounted) return;
      var res = evaluateNumerology(state);
      var dasha = calcNumerologyDasha(state.dob, state.birthTime || '06:30');
      var mob = analyzeMobileNumerology(state.mobile || '');
      var mMeta = PLANET_NUM_META[dasha.moolank] || PLANET_NUM_META[1];
      var bMeta = PLANET_NUM_META[dasha.bhagyank] || PLANET_NUM_META[1];
      var selMeta = NUM_META[state.selectedCell] || NUM_META[5];
      var selCount = res.loShu.counts[state.selectedCell] || 0;

      if (state.selectedMdIndex < 0 && dasha.activeMd) {
        state.selectedMdIndex = dasha.activeMd.index;
      }
      var inspectedMd = (dasha.mahadashaList && dasha.mahadashaList[state.selectedMdIndex]) || dasha.activeMd || dasha.mahadashaList[0];

      var mode = state.activeMode || 'dasha';
      var savedOpts = state.savedCharts.length
        ? ('<option value="">-- सेव कुंडली से डेटा चुनें --</option>' + state.savedCharts.map(function (ch) {
            var sel = String(ch.id) === String(state.selectedChartId) ? ' selected' : '';
            return '<option value="' + esc(ch.id) + '"' + sel + '>' + esc((ch.display_name || ch.name || 'कुंडली') + (ch.birth_date ? ' (' + ch.birth_date + ')' : '')) + '</option>';
          }).join(''))
        : '<option value="">-- मैन्युअल विवरण दर्ज करें --</option>';

      var tabBarHtml = '<div class="tsj-num-mode-bar" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">' +
        [
          { id: 'dasha',  label: '⏳ अंक दशा (MD/AD/PD)' },
          { id: 'vedic',  label: '🕉️ वैदिक अंक कुंडली' },
          { id: 'loshu',  label: '⊞ लो-शू व राजयोग' },
          { id: 'name',   label: '✍️ नाम सुधार (Chaldean)' },
          { id: 'mobile', label: '📱 मोबाइल व वाहन अंक' }
        ].map(function (m) {
          var active = mode === m.id;
          return '<button type="button" data-num-action="switch-mode" data-mode="' + m.id + '" style="padding:8px 12px;min-height:42px;border-radius:9px;cursor:pointer;font-size:12.5px;font-weight:700;border:1px solid ' + (active ? '#7A1E1E' : '#C89B3C') + ';background:' + (active ? '#7A1E1E' : '#FFF7E2') + ';color:' + (active ? '#fff' : '#7A1E1E') + ';">' + m.label + '</button>';
        }).join('') +
      '</div>';

      // Tab 1: Premium Ank Dasha System (MD / AD / PD / Personal Year-Month-Day)
      var mdRowsHtml = (dasha.mahadashaList || []).map(function (md) {
        var isSel = inspectedMd && inspectedMd.index === md.index;
        var bg = md.isActive ? '#ecfdf5' : (isSel ? '#fffbeb' : '#ffffff');
        var bd = md.isActive ? '#16a34a' : (isSel ? '#d97706' : '#e2e8f0');
        return '<tr data-num-action="select-md" data-md-idx="' + md.index + '" style="cursor:pointer;background:' + bg + ';border-left:4px solid ' + bd + ';">' +
          '<td style="padding:8px;font-weight:700;color:#312e81;">' + md.num + ' (' + esc(md.planet) + ')' + (md.isActive ? ' <span style="background:#16a34a;color:#fff;font-size:10px;padding:2px 6px;border-radius:999px;">सक्रिय</span>' : '') + '</td>' +
          '<td style="padding:8px;white-space:nowrap;">' + esc(md.startDate) + ' → ' + esc(md.endDate) + '</td>' +
          '<td style="padding:8px;text-align:center;">' + md.years + ' वर्ष</td>' +
          '<td style="padding:8px;font-size:12px;">' + esc(md.prediction) + '</td>' +
        '</tr>';
      }).join('');

      var adRowsHtml = (inspectedMd && inspectedMd.antardashas ? inspectedMd.antardashas : []).map(function (ad) {
        return '<tr style="background:' + (ad.isActive ? '#fef3c7' : '#fff') + ';">' +
          '<td style="padding:7px;font-weight:700;">' + inspectedMd.num + ' / ' + ad.num + ' (' + esc(ad.planet) + ')' + (ad.isActive ? ' ★' : '') + '</td>' +
          '<td style="padding:7px;white-space:nowrap;">' + esc(ad.startDate) + ' → ' + esc(ad.endDate) + '</td>' +
          '<td style="padding:7px;font-size:12px;">' + esc(ad.prediction) + '</td>' +
        '</tr>';
      }).join('');

      var dashaSectionHtml =
        '<div class="tsj-num-card" style="background:#fffaf2;border:1.5px solid #d49a3a;">' +
          '<h3 style="margin:0 0 8px;color:#7A1E1E;font-size:1.05rem;">⏳ सक्रिय वैदिक अंक दशा (महादशा • अंतर्दशा • प्रत्यंतर • वर्षांक)</h3>' +
          '<div style="font-size:12.5px;color:#5a4332;margin-bottom:10px;">' + esc(dasha.formulaHi) + '</div>' +
          '<div class="tsj-num-kpis">' +
            '<div class="tsj-num-kpi" style="background:#ecfdf5;border-color:#86efac;"><div class="tsj-num-kpi-lbl">सक्रिय अंक महादशा (MD)</div><div class="tsj-num-kpi-val" style="color:#166534;">' + (dasha.activeMd ? (dasha.activeMd.num + ' — ' + esc(dasha.activeMd.planet)) : dasha.mahadashaNum) + '</div><div class="tsj-num-kpi-sub">' + (dasha.activeMd ? (esc(dasha.activeMd.startDate) + ' से ' + esc(dasha.activeMd.endDate)) : '') + '</div></div>' +
            '<div class="tsj-num-kpi" style="background:#fffbeb;border-color:#fcd34d;"><div class="tsj-num-kpi-lbl">सक्रिय अंतर्दशा (AD)</div><div class="tsj-num-kpi-val" style="color:#92400e;">' + (dasha.activeAd ? (dasha.activeAd.num + ' — ' + esc(dasha.activeAd.planet)) : '—') + '</div><div class="tsj-num-kpi-sub">' + (dasha.activeAd ? (esc(dasha.activeAd.startDate) + ' से ' + esc(dasha.activeAd.endDate)) : '') + '</div></div>' +
            '<div class="tsj-num-kpi"><div class="tsj-num-kpi-lbl">प्रत्यंतर दशा (PD)</div><div class="tsj-num-kpi-val">' + (dasha.activePd ? (dasha.activePd.num + ' — ' + esc(dasha.activePd.planet)) : '—') + '</div><div class="tsj-num-kpi-sub">' + (dasha.activePd ? (esc(dasha.activePd.startDate) + ' से ' + esc(dasha.activePd.endDate)) : '') + '</div></div>' +
            '<div class="tsj-num-kpi"><div class="tsj-num-kpi-lbl">वर्षांक / मासांक / दिनांकांक</div><div class="tsj-num-kpi-val">' + dasha.personalYear + ' / ' + dasha.personalMonth + ' / ' + dasha.personalDay + '</div><div class="tsj-num-kpi-sub">वर्ष स्वामी: ' + esc((PLANET_NUM_META[dasha.personalYear] || {}).planet || '') + '</div></div>' +
          '</div>' +
          '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:12px;font-size:13px;">' +
            '<strong>🌟 वर्तमान दशा फलित:</strong> ' + esc((dasha.activeMd && dasha.activeMd.prediction) || '') + ' ' + esc((dasha.activeAd && dasha.activeAd.prediction) || '') +
          '</div>' +
          '<div style="font-weight:700;color:#7A1E1E;margin-bottom:6px;">📅 पूर्ण अंक महादशा चक्र (किसी भी पंक्ति पर टैप कर उसकी अंतर्दशा देखें):</div>' +
          '<div class="table-wrap" style="margin-bottom:12px;"><table style="width:100%;border-collapse:collapse;font-size:12.5px;background:#fff;">' +
            '<thead><tr style="background:#f3e8d2;color:#5a2d0c;"><th style="padding:7px;text-align:left;">महादशा अंक</th><th style="padding:7px;text-align:left;">अवधि (तारीख)</th><th style="padding:7px;">वर्ष</th><th style="padding:7px;text-align:left;">मुख्य प्रभाव</th></tr></thead>' +
            '<tbody>' + mdRowsHtml + '</tbody>' +
          '</table></div>' +
          '<div style="font-weight:700;color:#7A1E1E;margin-bottom:6px;">🔎 चयनित महादशा [' + (inspectedMd ? (inspectedMd.num + ' — ' + esc(inspectedMd.planet)) : '') + '] की 9 अंतर्दशाएँ:</div>' +
          '<div class="table-wrap"><table style="width:100%;border-collapse:collapse;font-size:12.5px;background:#fff;">' +
            '<thead><tr style="background:#eef2ff;color:#312e81;"><th style="padding:7px;text-align:left;">MD / AD</th><th style="padding:7px;text-align:left;">अवधि</th><th style="padding:7px;text-align:left;">फलित</th></tr></thead>' +
            '<tbody>' + adRowsHtml + '</tbody>' +
          '</table></div>' +
        '</div>';

      // Tab 2: Vedic Grid + Core Numbers
      var vedicSectionHtml =
        '<div class="tsj-num-card">' +
          '<h3 style="margin:0 0 10px;font-size:1rem;">🕉️ वैदिक अंक कुंडली (3×3 Vedic Grid: 3-1-9 / 6-7-5 / 2-8-4)</h3>' +
          '<div class="tsj-loshu-wrap">' +
            '<div class="tsj-loshu-grid">' + renderGridHtml(VEDIC_GRID_LAYOUT, res.loShu.counts, res, 'Vedic') + '</div>' +
            '<div style="background:#fffaf2;border:1px solid #d49a3a;border-radius:10px;padding:12px;font-size:13px;">' +
              '<div style="font-weight:800;color:#7A1E1E;margin-bottom:6px;">अंक ' + state.selectedCell + ' — ' + esc(selMeta.planet) + ' (' + (selCount > 0 ? (selCount + ' बार') : 'अनुपस्थित') + ')</div>' +
              '<p style="margin:4px 0;"><strong>स्वभाव:</strong> ' + esc(selMeta.trait) + '</p>' +
              '<p style="margin:4px 0;"><strong>मित्र अंक:</strong> ' + esc(mMeta.friendly) + ' | <strong>शुभ वार:</strong> ' + esc(mMeta.day) + '</p>' +
              '<p style="margin:6px 0 0;color:#9a3412;"><strong>उपाय:</strong> ' + esc(selMeta.missingRemedy) + '</p>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="tsj-num-card">' +
          '<h3 style="margin:0 0 8px;font-size:1rem;">🙏 अनुपस्थित अंक व वैदिक उपाय</h3>' +
          '<ul style="margin:0;padding-left:18px;font-size:.86rem;">' + (res.loShu.missing.map(function (m) {
            return '<li style="margin-bottom:6px;"><strong>अंक ' + m.num + ' (' + esc(m.meta.planet) + '):</strong> ' + esc(m.meta.missingRemedy) + '</li>';
          }).join('') || '<li>बधाई! सभी 1 से 9 अंक उपस्थित हैं।</li>') + '</ul>' +
        '</div>';

      // Tab 3: Lo-Shu Grid & 8 Planes
      var planesHtml = res.loShu.planes.map(function (pl) {
        return '<div class="tsj-num-plane' + (pl.complete ? ' is-complete' : '') + '">' +
          '<strong>' + esc(pl.name) + '</strong> — <span>' + pl.pct + '% (' + pl.hits + '/3)</span>' +
          '<div style="color:#475569;margin-top:2px;">' + esc(pl.desc) + '</div>' +
        '</div>';
      }).join('');

      var loShuSectionHtml =
        '<div class="tsj-num-card">' +
          '<h3 style="margin:0 0 10px;font-size:1rem;">⊞ इंटरैक्टिव 3×3 लो-शू ग्रिड एवं 8 राजयोग रेखाएँ</h3>' +
          '<div class="tsj-loshu-wrap">' +
            '<div class="tsj-loshu-grid">' + renderGridHtml(LOSHU_LAYOUT, res.loShu.counts, res, 'LoShu') + '</div>' +
            '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;">' +
              '<div style="font-weight:800;font-size:1rem;color:#312e81;">अंक ' + state.selectedCell + ' — ' + esc(selMeta.planet) + ' (' + (selCount > 0 ? (selCount + ' बार उपस्थित') : 'अनुपस्थित') + ')</div>' +
              '<div style="font-size:.83rem;color:#475569;margin:4px 0;"><strong>तत्व/दिशा:</strong> ' + esc(selMeta.element) + ' • ' + esc(selMeta.direction) + '</div>' +
              '<p style="margin:6px 0;font-size:.86rem;"><strong>स्वभाव:</strong> ' + esc(selMeta.trait) + '</p>' +
              '<p style="margin:6px 0 0;font-size:.86rem;color:#9a3412;"><strong>उपाय/संतुलन:</strong> ' + esc(selMeta.missingRemedy) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="tsj-num-planes">' + planesHtml + '</div>' +
        '</div>';

      // Tab 4: Chaldean & Pythagorean Name Correction
      var letterBreak = (res.chaldean.letters || []).map(function (lt) {
        return lt.ch + '(' + lt.val + ')';
      }).join(' + ');

      var nameSectionHtml =
        '<div class="tsj-num-card">' +
          '<h3 style="margin:0 0 8px;font-size:1rem;">✍️ नाम ऊर्जा विश्लेषण व स्पेलिंग सुधार (Chaldean & Pythagorean)</h3>' +
          (letterBreak ? '<div style="background:#fffaf2;border:1px solid #d49a3a;border-radius:8px;padding:8px 10px;font-size:12.5px;margin-bottom:10px;"><strong>अक्षर गणना:</strong> ' + esc(letterBreak) + ' = <strong>' + res.chaldean.compound + ' → ' + res.chaldean.single + '</strong></div>' : '') +
          '<div class="tsj-num-grid">' +
            '<div style="background:#f8fafc;padding:12px;border-radius:9px;border:1px solid #e2e8f0;">' +
              '<strong>Chaldean नाम अंक</strong>' +
              '<div style="font-size:1.25rem;font-weight:800;color:#312e81;margin:4px 0;">' + (res.chaldean.compound || '—') + ' → ' + (res.chaldean.single || '—') + '</div>' +
              '<div style="font-size:.84rem;color:#475569;">' + esc(res.nameCompat) + '</div>' +
            '</div>' +
            '<div style="background:#f8fafc;padding:12px;border-radius:9px;border:1px solid #e2e8f0;">' +
              '<strong>Pythagorean प्रणाली</strong>' +
              '<div style="font-size:.95rem;font-weight:700;color:#312e81;margin:4px 0;">Expression: ' + (res.pythagorean.expression || '—') + ' | Soul: ' + (res.pythagorean.soulUrge || '—') + ' | Personality: ' + (res.pythagorean.personality || '—') + '</div>' +
              '<div style="font-size:.82rem;color:#475569;">कुल योग: ' + (res.pythagorean.compound || '—') + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="margin-top:10px;background:#f0fdf4;border:1px solid #86efac;border-radius:9px;padding:10px;font-size:12.5px;color:#166534;">' +
            '<strong>💡 नाम सुधार टिप:</strong> आपके मूलांक (' + res.moolank + ') के मित्र अंक <strong>' + esc(mMeta.friendly) + '</strong> हैं। व्यापार/प्रसिद्धि के लिए शुभ यौगिक (Compound) नाम योग: <strong>19 (1), 23 (5), 24 (6), 27 (9), 32 (5), 37 (1), 41 (5), 45 (9)</strong> श्रेष्ठ माने जाते हैं।' +
          '</div>' +
        '</div>';

      // Tab 5: Mobile & Vehicle Number Analyzer
      var mobSectionHtml =
        '<div class="tsj-num-card">' +
          '<h3 style="margin:0 0 8px;font-size:1rem;">📱 मोबाइल व वाहन नंबर शुभता विश्लेषण</h3>' +
          (res.mobileAnalysis ? (
            '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:10px;">' +
              '<div><strong>नंबर:</strong> ' + esc(res.mobileAnalysis.digits) + '</div>' +
              '<div><strong>कुल योग:</strong> ' + res.mobileAnalysis.sum + ' → <strong>' + res.mobileAnalysis.single + '</strong> (' + esc(res.mobileAnalysis.planet) + ')</div>' +
              '<div><strong>निर्णय:</strong> <span style="font-weight:700;color:#312e81;">' + esc(res.mobileAnalysis.verdict) + ' (' + res.mobileAnalysis.score + '/100)</span></div>' +
            '</div>' +
            '<div style="font-size:12.5px;background:#fffaf2;border:1px solid #d49a3a;border-radius:8px;padding:9px;margin-bottom:8px;">' + esc(mob.adviceHi) + '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
              (mob.pairs || []).map(function (pr) {
                var bad = pr.status === 'सावधानी';
                return '<span style="padding:4px 8px;border-radius:6px;font-size:12px;font-weight:700;background:' + (bad ? '#fef2f2' : '#f0fdf4') + ';color:' + (bad ? '#b91c1c' : '#166534') + ';border:1px solid ' + (bad ? '#fecaca' : '#bbf7d0') + ';">' + esc(pr.pair) + ' (' + esc(pr.status) + ')</span>';
              }).join('') +
            '</div>' +
            (res.mobileAnalysis.notes.length ? '<ul style="margin:8px 0 0;padding-left:18px;font-size:.84rem;">' + res.mobileAnalysis.notes.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' : '')
          ) : '<p style="margin:0;color:#64748b;font-size:.88rem;">ऊपर बॉक्स में 10-अंकीय मोबाइल नंबर या गाड़ी के अंतिम 4 अंक दर्ज करें।</p>') +
        '</div>';

      var activeBodyHtml = mode === 'dasha' ? dashaSectionHtml
        : (mode === 'vedic' ? vedicSectionHtml
        : (mode === 'loshu' ? loShuSectionHtml
        : (mode === 'name' ? nameSectionHtml : mobSectionHtml)));

      container.innerHTML = '<div class="tsj-num-wrap">' +
        '<div class="tsj-num-hero"><h2>🔢 प्रीमियम वैदिक अंक ज्योतिष एवं दशा (Numerology)</h2><p>अंक महादशा/अंतर्दशा • वैदिक व लो-शू ग्रिड • Chaldean नाम सुधार • मोबाइल अंक विश्लेषण</p></div>' +
        '<div class="tsj-num-card">' +
          '<div style="margin-bottom:10px;">' +
            '<label class="tsj-num-label" for="tsj-num-saved">📂 सेव कुंडली से 1-क्लिक में विवरण भरें:</label>' +
            '<select id="tsj-num-saved" class="tsj-num-select" data-num-input="savedChart">' + savedOpts + '</select>' +
          '</div>' +
          '<div class="tsj-num-grid">' +
            '<div><label class="tsj-num-label" for="tsj-num-name">पूरा नाम (English में)</label><input id="tsj-num-name" type="text" class="tsj-num-input" data-num-input="name" value="' + esc(state.name) + '" placeholder="जैसे: Ankit Sharma"></div>' +
            '<div><label class="tsj-num-label" for="tsj-num-dob">जन्म तिथि (DOB)</label><input id="tsj-num-dob" type="date" class="tsj-num-input" data-num-input="dob" value="' + esc(state.dob) + '"></div>' +
            '<div><label class="tsj-num-label" for="tsj-num-gender">लिंग (कुआ नंबर हेतु)</label><select id="tsj-num-gender" class="tsj-num-select" data-num-input="gender"><option value="male"' + (state.gender === 'male' ? ' selected' : '') + '>पुरुष (Male)</option><option value="female"' + (state.gender === 'female' ? ' selected' : '') + '>महिला (Female)</option></select></div>' +
            '<div><label class="tsj-num-label" for="tsj-num-mob">मोबाइल / वाहन नंबर</label><input id="tsj-num-mob" type="tel" class="tsj-num-input" data-num-input="mobile" value="' + esc(state.mobile) + '" placeholder="10 अंकों का मोबाइल नंबर"></div>' +
          '</div>' +
          '<label style="display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:.83rem;cursor:pointer;">' +
            '<input type="checkbox" data-num-input="includeDerived"' + (state.includeDerived ? ' checked' : '') + '> ग्रिड में मूलांक, भाग्यांक व कुआ नंबर शामिल करें' +
          '</label>' +
          (state.toast ? '<div class="tsj-num-toast">' + esc(state.toast) + '</div>' : '') +
        '</div>' +

        '<div class="tsj-num-kpis">' +
          '<div class="tsj-num-kpi"><div class="tsj-num-kpi-lbl">मूलांक (Driver)</div><div class="tsj-num-kpi-val">' + res.moolank + ' — ' + esc(res.moolankMeta.planet) + '</div><div class="tsj-num-kpi-sub">' + esc(res.moolankMeta.trait) + '</div></div>' +
          '<div class="tsj-num-kpi"><div class="tsj-num-kpi-lbl">भाग्यांक (Conductor)</div><div class="tsj-num-kpi-val">' + res.bhagyank + ' — ' + esc(res.bhagyankMeta.planet) + '</div><div class="tsj-num-kpi-sub">युति: ' + esc(res.compat) + '</div></div>' +
          '<div class="tsj-num-kpi"><div class="tsj-num-kpi-lbl">सक्रिय महादशा / अंतर्दशा</div><div class="tsj-num-kpi-val">' + dasha.mahadashaNum + ' / ' + (dasha.activeAd ? dasha.activeAd.num : '—') + '</div><div class="tsj-num-kpi-sub">' + esc(dasha.mahadashaPlanet) + ' · वर्षांक ' + dasha.personalYear + '</div></div>' +
          '<div class="tsj-num-kpi"><div class="tsj-num-kpi-lbl">कुआ व शुभ रत्न/रंग</div><div class="tsj-num-kpi-val" style="font-size:.98rem;">Kua ' + res.kua + ' • ' + esc(res.luckyGem) + '</div><div class="tsj-num-kpi-sub">' + esc(res.luckyColor) + '</div></div>' +
        '</div>' +

        tabBarHtml +
        activeBodyHtml +

        '<div class="tsj-num-card">' +
          '<div class="tsj-num-btn-row" style="margin-top:0;">' +
            '<button type="button" class="tsj-num-btn tsj-num-btn-primary" data-num-action="export-pdf">📄 सम्पूर्ण अंक ज्योतिष + दशा PDF सेव करें</button>' +
            '<button type="button" class="tsj-num-btn tsj-num-btn-wa" data-num-action="whatsapp">📲 WhatsApp शेयर</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    async function handlePdfExport() {
      var res = evaluateNumerology(state);
      var html = buildNumerologyReportHtml(state, res, currentCtx);
      var fileName = 'TSJ90_Numerology_' + (state.name ? state.name.replace(/\s+/g, '_') : res.dob) + '.pdf';
      try {
        if (root && root.TsjPdfSaver && typeof root.TsjPdfSaver.saveHtmlAsPdf === 'function') {
          var pdfRes = await root.TsjPdfSaver.saveHtmlAsPdf({ html: html, fileName: fileName, defaultFileName: fileName, title: 'अंक ज्योतिष एवं दशा रिपोर्ट' });
          state.toast = (pdfRes && pdfRes.ok === false) ? 'PDF सेव करने में त्रुटि आई।' : '✅ अंक ज्योतिष PDF तैयार है।';
        } else if (api && typeof api.generateReportPdf === 'function') {
          var apiRes = await api.generateReportPdf({ html: html, fileName: fileName, defaultFileName: fileName });
          state.toast = (apiRes && apiRes.ok === false) ? '⚠️ PDF सेव नहीं हो सकी।' : '✅ अंक ज्योतिष PDF तैयार है।';
        } else {
          state.toast = 'PDF सेवा उपलब्ध नहीं है।';
        }
      } catch (_err) {
        state.toast = 'PDF सेव करने में त्रुटि आई।';
      }
      render();
    }

    async function handleClick(ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-num-action]') : null;
      if (!btn || !container.contains(btn)) return;
      var action = btn.getAttribute('data-num-action');
      state.toast = '';

      if (action === 'switch-mode') {
        state.activeMode = btn.getAttribute('data-mode') || 'dasha';
        render();
        return;
      }
      if (action === 'select-md') {
        var idx = parseInt(btn.getAttribute('data-md-idx'), 10);
        if (Number.isFinite(idx) && idx >= 0) state.selectedMdIndex = idx;
        render();
        return;
      }
      if (action === 'select-cell') {
        var c = parseInt(btn.getAttribute('data-cell'), 10);
        if (c >= 1 && c <= 9) state.selectedCell = c;
        render();
        return;
      }
      if (action === 'export-pdf') {
        handlePdfExport();
        return;
      }
      if (action === 'whatsapp') {
        var res = evaluateNumerology(state);
        var dasha = calcNumerologyDasha(state.dob, state.birthTime || '06:30');
        var txt = buildNumerologyWhatsAppText(state, res) +
          '\n⏳ *सक्रिय अंक दशा:* MD ' + dasha.mahadashaNum + ' (' + dasha.mahadashaPlanet + ') / AD ' + (dasha.activeAd ? dasha.activeAd.num + ' (' + dasha.activeAd.planet + ')' : '—') + ' | वर्षांक ' + dasha.personalYear;
        var capShare = root && root.Capacitor && root.Capacitor.Plugins && root.Capacitor.Plugins.Share;
        if (capShare && typeof capShare.share === 'function') {
          try {
            await capShare.share({ title: 'अंक ज्योतिष रिपोर्ट', text: txt, dialogTitle: 'WhatsApp पर शेयर करें' });
            return;
          } catch (_sErr) {}
        }
        var url = 'https://wa.me/?text=' + encodeURIComponent(txt);
        if (root && typeof root.open === 'function') {
          try { root.open(url, '_blank'); } catch (_e) {}
        }
        state.toast = '📲 WhatsApp शेयर लिंक तैयार है।';
        render();
      }
    }

    function handleInputOrChange(ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-num-input]') : null;
      if (!el || !container.contains(el)) return;
      var field = el.getAttribute('data-num-input');
      if (field === 'savedChart') {
        state.selectedChartId = el.value;
        var found = state.savedCharts.find(function (x) { return String(x.id) === String(el.value); });
        if (found) {
          state.name = String(found.display_name || found.name || '').trim();
          state.dob = String(found.birth_date || found.dob || state.dob).slice(0, 10);
          state.birthTime = String(found.birth_time || found.tob || '06:30');
          var fg = String(found.gender || 'male').toLowerCase();
          state.gender = (fg === 'f' || fg === 'female' || fg === 'महिला') ? 'female' : 'male';
          state.selectedMdIndex = -1;
          render();
        }
      } else if (field === 'name') {
        state.name = el.value;
        if (ev.type === 'change') render();
      } else if (field === 'dob') {
        state.dob = el.value;
        state.selectedMdIndex = -1;
        render();
      } else if (field === 'gender') {
        state.gender = el.value === 'female' ? 'female' : 'male';
        render();
      } else if (field === 'mobile') {
        state.mobile = el.value;
        if (ev.type === 'change') render();
      } else if (field === 'includeDerived') {
        state.includeDerived = Boolean(el.checked);
        render();
      }
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('input', handleInputOrChange);
    container.addEventListener('change', handleInputOrChange);

    function destroy() {
      mounted = false;
      container.removeEventListener('click', handleClick);
      container.removeEventListener('input', handleInputOrChange);
      container.removeEventListener('change', handleInputOrChange);
      if (container.__tsjNumerologyCleanup === destroy) {
        delete container.__tsjNumerologyCleanup;
      }
    }
    container.__tsjNumerologyCleanup = destroy;

    render();
    loadSavedChartsList();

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
    NUM_META: NUM_META,
    LOSHU_LAYOUT: LOSHU_LAYOUT,
    LOSHU_PLANES: LOSHU_PLANES,
    CHALDEAN_MAP: CHALDEAN_MAP,
    PYTHAGOREAN_MAP: PYTHAGOREAN_MAP,
    calcKua: calcKua,
    calcChaldean: calcChaldean,
    calcPythagorean: calcPythagorean,
    calcLoShuGrid: calcLoShuGrid,
    calcNumerologyDasha: calcNumerologyDasha,
    analyzeMobileNumerology: analyzeMobileNumerology,
    analyzeMobileNumber: analyzeMobileNumber,
    evaluateNumerology: evaluateNumerology,
    buildNumerologyReportHtml: buildNumerologyReportHtml,
    getNumerologyStyles: getNumerologyStyles,
    mountNumerologyPage: mountNumerologyPage
  };
}));
