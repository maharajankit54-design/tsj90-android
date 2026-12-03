/* ============================================================================
 * Tekri Sarkar Jyotish (TSJ 9.0) — Offline-First + Optional Gemini Hybrid AI
 * UMD Module: window.TsjGeminiAi / module.exports
 *
 * Uses the user's saved Gemini API key from Settings (`astroAPI.getAiApiKey('gemini')`).
 * Never replaces offline astrological math; sends exact offline-computed D1/D9/
 * Degrees/Dasha/Panchang/Vastu data to Gemini for rich Hindi interpretation:
 *   (A) कुंडली लाइव AI प्रश्नोत्तर (Consultation Copilot)
 *   (B) 3-टोन कस्टम फलादेश व WhatsApp स्क्रिप्ट
 *   (C) वास्तु नक्शा व फोटो विश्लेषण (Gemini Vision)
 *   (D) 21-दिन कस्टम उपाय एडवाइजर
 *   (E) दैनिक पंचांग व गोचर Reel/Shorts स्क्रिप्ट
 *   (F) ग्रंथ PDF AI सारांश व सूत्र खोज
 * ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.TsjGeminiAi = factory(root);
  }
})(typeof window !== 'undefined' ? window : globalThis, function (global) {
  'use strict';

  var MODEL_STORAGE_KEY = 'tsj90_gemini_model';
  var PROVIDER_STORAGE_KEY = 'tsj90_ai_provider';
  var OPENAI_MODEL_STORAGE_KEY = 'tsj90_openai_model';
  var DEFAULT_MODEL = 'gemini-2.5-flash';
  var DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';

  function getActiveProvider() {
    try {
      if (typeof localStorage !== 'undefined') {
        var p = localStorage.getItem(PROVIDER_STORAGE_KEY);
        if (p === 'openai' || p === 'gemini') return p;
      }
    } catch (_e) {}
    return 'gemini';
  }

  function setActiveProvider(provider) {
    var p = (provider === 'openai' || provider === 'chatgpt') ? 'openai' : 'gemini';
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(PROVIDER_STORAGE_KEY, p);
      }
    } catch (_e) {}
    return p;
  }

  function getSelectedModel() {
    try {
      if (typeof localStorage !== 'undefined') {
        var m = localStorage.getItem(MODEL_STORAGE_KEY);
        if (m) return m;
      }
    } catch (_e) {}
    return DEFAULT_MODEL;
  }

  function setSelectedModel(model) {
    try {
      if (typeof localStorage !== 'undefined' && model) {
        localStorage.setItem(MODEL_STORAGE_KEY, String(model).trim());
      }
    } catch (_e) {}
  }

  function getSelectedOpenAiModel() {
    try {
      if (typeof localStorage !== 'undefined') {
        var m = localStorage.getItem(OPENAI_MODEL_STORAGE_KEY);
        if (m) return m;
      }
    } catch (_e) {}
    return DEFAULT_OPENAI_MODEL;
  }

  function setSelectedOpenAiModel(model) {
    try {
      if (typeof localStorage !== 'undefined' && model) {
        localStorage.setItem(OPENAI_MODEL_STORAGE_KEY, String(model).trim());
      }
    } catch (_e) {}
  }

  async function resolveApiKey(provider) {
    var prov = (provider === 'openai' || provider === 'chatgpt') ? 'openai' : (provider === 'gemini' ? 'gemini' : getActiveProvider());
    try {
      if (global.astroAPI && typeof global.astroAPI.getAiApiKey === 'function') {
        var res = await global.astroAPI.getAiApiKey(prov);
        if (res && res.apiKey) return String(res.apiKey).trim();
        if (typeof res === 'string' && res.trim()) return res.trim();
      }
    } catch (_e) {}
    try {
      if (typeof localStorage !== 'undefined') {
        var raw = localStorage.getItem('tsj9_android_ai_keys') || localStorage.getItem('tsj90_ai_keys') || localStorage.getItem('sjk_ai_keys');
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed[prov]) return String(parsed[prov]).trim();
        }
      }
    } catch (_e2) {}
    return '';
  }

  function checkOnlineAndKey(apiKey, provider) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        ok: false,
        reason: 'offline',
        messageHi: '📡 इंटरनेट उपलब्ध नहीं है — ऐप के सभी ऑफलाइन ज्योतिष फ़ीचर सामान्य रूप से चालू हैं।'
      };
    }
    if (!apiKey) {
      var pname = provider === 'openai' ? 'ChatGPT (OpenAI)' : 'Gemini';
      return {
        ok: false,
        reason: 'missing_key',
        messageHi: '⚙️ कृपया ऊपर अपनी ' + pname + ' API Key पेस्ट करके सेव करें।'
      };
    }
    return { ok: true };
  }

  function buildCompactChartSummary(chartRecord) {
    var rec = chartRecord || {};
    var c = rec.chart_json || rec.chart || rec;
    var meta = c.meta || {};
    var planets = c.planets || {};
    var pLines = Object.keys(planets).map(function (k) {
      var p = planets[k];
      if (!p) return '';
      var sign = p.signHi || p.rashiHi || p.signName || p.signNum || '';
      var deg = typeof p.signDegree === 'number' ? p.signDegree.toFixed(2) + '°' : '';
      var nak = p.nakshatraHi ? (' (' + p.nakshatraHi + (p.pada ? ' पाद ' + p.pada : '') + ')') : '';
      var flags = (p.retrograde ? ' [वक्री]' : '') + (p.combust ? ' [अस्त]' : '');
      return k + ': ' + sign + ' ' + deg + nak + flags;
    }).filter(Boolean).join('; ');

    var mds = (c.vimshottari && c.vimshottari.mahadashas) ? c.vimshottari.mahadashas : [];
    var nowMs = Date.now();
    var curMd = mds.find(function (m) { return nowMs >= Date.parse(m.startUtc) && nowMs <= Date.parse(m.endUtc); }) || mds[0];
    var curAd = curMd && Array.isArray(curMd.antardashas)
      ? curMd.antardashas.find(function (a) { return nowMs >= Date.parse(a.startUtc) && nowMs <= Date.parse(a.endUtc); })
      : null;

    return {
      name: rec.display_name || rec.name || meta.name || 'जातक',
      birth: [rec.birth_date || meta.birthDate, rec.birth_time || meta.birthTime, rec.place_name || meta.place].filter(Boolean).join(' | '),
      lagna: (c.lagna && (c.lagna.signHi || c.lagna.signName)) || (planets.Asc && planets.Asc.signHi) || '',
      moonSign: (planets.Mo && (planets.Mo.signHi || planets.Mo.rashiHi)) || '',
      moonNakshatra: (planets.Mo && planets.Mo.nakshatraHi) || '',
      planets: pLines,
      dasha: curMd ? ((curMd.lordHi || curMd.lordCode || curMd.lord || '') + (curAd ? (' / ' + (curAd.lordHi || curAd.lordCode || curAd.lord || '')) : '')) : 'उपलब्ध नहीं'
    };
  }

  var _discoveredModelsCache = null;

  function sleepMs(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function safeParseJsonData(raw) {
    if (raw == null) return {};
    if (typeof raw === 'object') return raw;
    if (typeof raw === 'string') {
      try { return JSON.parse(raw); } catch (_e) { return { rawText: raw }; }
    }
    return {};
  }

  async function httpJsonRequest(method, url, bodyObj, extraHeaders) {
    var headers = Object.assign({ 'Content-Type': 'application/json' }, extraHeaders || {});
    var capHttp = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.CapacitorHttp;
    if (capHttp && typeof capHttp.request === 'function') {
      try {
        var reqOpts = { method: method, url: url, headers: headers };
        if (bodyObj !== undefined) reqOpts.data = bodyObj;
        var cRes = await capHttp.request(reqOpts);
        return { status: Number(cRes && cRes.status) || 200, data: safeParseJsonData(cRes && cRes.data) };
      } catch (_capErr) {
        if (typeof fetch !== 'function') throw _capErr;
      }
    }
    if (capHttp && method === 'POST' && typeof capHttp.post === 'function') {
      try {
        var pRes = await capHttp.post({ url: url, headers: headers, data: bodyObj });
        return { status: Number(pRes && pRes.status) || 200, data: safeParseJsonData(pRes && pRes.data) };
      } catch (_capPostErr) {
        if (typeof fetch !== 'function') throw _capPostErr;
      }
    }
    if (capHttp && method === 'GET' && typeof capHttp.get === 'function') {
      try {
        var gRes = await capHttp.get({ url: url, headers: headers });
        return { status: Number(gRes && gRes.status) || 200, data: safeParseJsonData(gRes && gRes.data) };
      } catch (_capGetErr) {
        if (typeof fetch !== 'function') throw _capGetErr;
      }
    }
    var fOpts = { method: method, headers: headers };
    if (bodyObj !== undefined) fOpts.body = JSON.stringify(bodyObj);
    var res = await fetch(url, fOpts);
    var txt = await res.text().catch(function () { return ''; });
    return { status: res.status, data: safeParseJsonData(txt) };
  }

  async function discoverAvailableModels(apiKey) {
    if (Array.isArray(_discoveredModelsCache) && _discoveredModelsCache.length) {
      return _discoveredModelsCache;
    }
    try {
      var listUrl = 'https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(apiKey);
      var r = await httpJsonRequest('GET', listUrl);
      if (r.status >= 200 && r.status < 300 && r.data && Array.isArray(r.data.models)) {
        var names = r.data.models
          .filter(function (m) {
            return m && m.name && Array.isArray(m.supportedGenerationMethods) &&
              m.supportedGenerationMethods.indexOf('generateContent') !== -1 &&
              /gemini/i.test(m.name) && !/embedding|imagen|veo|tts/i.test(m.name);
          })
          .map(function (m) { return String(m.name).replace(/^models\//, ''); });
        var preferred = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash-latest', 'gemini-2.5-pro'];
        names.sort(function (a, b) {
          var ia = preferred.indexOf(a); if (ia === -1) ia = 999;
          var ib = preferred.indexOf(b); if (ib === -1) ib = 999;
          return ia - ib;
        });
        if (names.length) {
          _discoveredModelsCache = names;
          return names;
        }
      }
    } catch (_e) {}
    return [];
  }

  function convertPartsToOpenAiContent(parts) {
    if (!Array.isArray(parts)) return String(parts || '');
    var hasImage = parts.some(function (pt) { return pt && pt.inlineData && pt.inlineData.data; });
    if (!hasImage) {
      return parts.map(function (pt) { return (pt && pt.text) ? pt.text : ''; }).filter(Boolean).join('\n\n');
    }
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var pt = parts[i];
      if (!pt) continue;
      if (pt.text) out.push({ type: 'text', text: pt.text });
      if (pt.inlineData && pt.inlineData.data) {
        var mime = pt.inlineData.mimeType || 'image/jpeg';
        out.push({ type: 'image_url', image_url: { url: 'data:' + mime + ';base64,' + pt.inlineData.data } });
      }
    }
    return out;
  }

  async function callOpenAiApi(parts, opts) {
    var options = opts || {};
    var apiKey = String(options.apiKey || await resolveApiKey('openai') || '').replace(/\s+/g, '');
    var gate = checkOnlineAndKey(apiKey, 'openai');
    if (!gate.ok) return gate;

    var hasCapHttp = Boolean(global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.CapacitorHttp);
    if (!hasCapHttp && typeof fetch !== 'function') {
      return { ok: false, reason: 'no_fetch', messageHi: 'नेटवर्क fetch उपलब्ध नहीं है।' };
    }

    var primaryModel = options.model || getSelectedOpenAiModel();
    var modelsToTry = [primaryModel, 'gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o', 'gpt-4.1-nano', 'gpt-3.5-turbo'].filter(function (m, idx, arr) {
      return Boolean(m) && arr.indexOf(m) === idx;
    });

    var openAiMessages = [];
    if (options.systemPrompt) {
      openAiMessages.push({ role: 'system', content: String(options.systemPrompt) });
    }
    if (Array.isArray(options.messages) && options.messages.length) {
      for (var mIdx = 0; mIdx < options.messages.length; mIdx++) {
        var msg = options.messages[mIdx];
        if (!msg || !msg.text) continue;
        openAiMessages.push({
          role: msg.role === 'assistant' || msg.role === 'model' ? 'assistant' : 'user',
          content: String(msg.text)
        });
      }
    } else {
      openAiMessages.push({ role: 'user', content: convertPartsToOpenAiContent(parts) });
    }
    var lastErr = '';
    for (var i = 0; i < modelsToTry.length; i++) {
      var model = modelsToTry[i];
      var body = {
        model: model,
        messages: openAiMessages,
        temperature: typeof options.temperature === 'number' ? options.temperature : 0.4,
        max_tokens: options.maxOutputTokens || 1400
      };
      try {
        var r = await httpJsonRequest('POST', 'https://api.openai.com/v1/chat/completions', body, {
          'Authorization': 'Bearer ' + apiKey
        });
        if (r.status < 200 || r.status >= 300) {
          var errMsg = (r.data && r.data.error && r.data.error.message) ? r.data.error.message : ('HTTP ' + r.status);
          lastErr = errMsg;
          if (r.status === 404 || r.status === 429 || r.status === 500 || r.status === 502 || r.status === 503 || r.status === 504) {
            await sleepMs(350);
            continue;
          }
          return { ok: false, fatal: true, reason: 'api_error', messageHi: 'ChatGPT (OpenAI) API त्रुटि (' + model + '): ' + errMsg, rawError: errMsg };
        }
        var text = (r.data && r.data.choices && r.data.choices[0] && r.data.choices[0].message && r.data.choices[0].message.content)
          ? String(r.data.choices[0].message.content).trim()
          : '';
        if (text) {
          setSelectedOpenAiModel(model);
          return { ok: true, text: text, model: model, provider: 'openai' };
        }
        lastErr = 'Empty OpenAI response';
      } catch (err) {
        lastErr = (err && err.message) ? err.message : String(err);
        return { ok: false, fatal: true, reason: 'network_error', messageHi: 'नेटवर्क त्रुटि: ' + lastErr + ' (कृपया इंटरनेट जांचें)' };
      }
    }
    return {
      ok: false,
      reason: 'api_error',
      messageHi: 'ChatGPT (OpenAI) API त्रुटि: ' + (lastErr || 'उत्तर प्राप्त नहीं हुआ। कृपया API Key व कोटा जांचें।')
    };
  }

  async function callGeminiProvider(parts, opts) {
    var options = opts || {};
    var apiKey = String(options.apiKey || await resolveApiKey('gemini') || '').replace(/\s+/g, '');
    var gate = checkOnlineAndKey(apiKey, 'gemini');
    if (!gate.ok) return gate;

    var hasCapHttp = Boolean(global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.CapacitorHttp);
    if (!hasCapHttp && typeof fetch !== 'function') {
      return { ok: false, reason: 'no_fetch', messageHi: 'नेटवर्क fetch उपलब्ध नहीं है।' };
    }

    var primaryModel = options.model || getSelectedModel();
    var initialModels = [primaryModel, 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-2.0-flash-lite', 'gemini-1.5-flash-latest'].filter(function (m, idx, arr) {
      return Boolean(m) && arr.indexOf(m) === idx;
    });

    var gemContents = [];
    if (Array.isArray(options.messages) && options.messages.length) {
      for (var gi = 0; gi < options.messages.length; gi++) {
        var gm = options.messages[gi];
        if (!gm || !gm.text) continue;
        gemContents.push({
          role: (gm.role === 'assistant' || gm.role === 'model') ? 'model' : 'user',
          parts: [{ text: String(gm.text) }]
        });
      }
    } else {
      gemContents = [{ role: 'user', parts: parts }];
    }
    var body = {
      contents: gemContents,
      generationConfig: {
        temperature: typeof options.temperature === 'number' ? options.temperature : 0.4,
        maxOutputTokens: options.maxOutputTokens || 1400
      }
    };
    if (options.systemPrompt) {
      body.systemInstruction = { parts: [{ text: String(options.systemPrompt) }] };
    }

    async function tryModelList(modelsToTry) {
      var lastErr = '';
      for (var mi = 0; mi < modelsToTry.length; mi++) {
        var model = modelsToTry[mi];
        var url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
          encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);
        try {
          var r = await httpJsonRequest('POST', url, body);
          if (r.status < 200 || r.status >= 300) {
            var errMsg = (r.data && r.data.error && r.data.error.message) ? r.data.error.message : ('HTTP ' + r.status);
            lastErr = errMsg;
            if (r.status === 404 || r.status === 429 || r.status === 500 || r.status === 502 || r.status === 503 || r.status === 504 || /not found|not supported|quota|high demand|overloaded|unavailable|try again/i.test(errMsg)) {
              await sleepMs(350);
              continue;
            }
            return { ok: false, fatal: true, reason: 'api_error', messageHi: 'Gemini API त्रुटि (' + model + '): ' + errMsg, rawError: errMsg };
          }
          var text = '';
          var cand = r.data && r.data.candidates && r.data.candidates[0];
          if (cand && cand.content && Array.isArray(cand.content.parts)) {
            text = cand.content.parts.map(function (pt) { return pt.text || ''; }).join('\n').trim();
          }
          if (text) {
            setSelectedModel(model);
            return { ok: true, text: text, model: model, provider: 'gemini' };
          }
          lastErr = 'Empty candidate text';
        } catch (err) {
          lastErr = (err && err.message) ? err.message : String(err);
          return { ok: false, fatal: true, reason: 'network_error', messageHi: 'नेटवर्क त्रुटि: ' + lastErr + ' (कृपया इंटरनेट जांचें)' };
        }
      }
      return { ok: false, fatal: false, lastErr: lastErr };
    }

    var firstTry = await tryModelList(initialModels);
    if (firstTry.ok || firstTry.fatal) return firstTry;

    // Auto-discover live available models directly from Google's ListModels API for this exact API key!
    var liveModels = await discoverAvailableModels(apiKey);
    var extraModels = liveModels.filter(function (m) { return initialModels.indexOf(m) === -1; });
    if (extraModels.length) {
      var secondTry = await tryModelList(extraModels);
      if (secondTry.ok || secondTry.fatal) return secondTry;
      return { ok: false, reason: 'api_error', messageHi: 'Gemini API त्रुटि: ' + (secondTry.lastErr || firstTry.lastErr || 'कोई मॉडल उपलब्ध नहीं') };
    }

    return {
      ok: false,
      reason: 'api_error',
      messageHi: 'Gemini API त्रुटि: ' + (firstTry.lastErr || 'उत्तर प्राप्त नहीं हुआ। कृपया API Key व कोटा जांचें।')
    };
  }

  async function callAiApi(parts, opts) {
    var options = opts || {};
    var explicitKey = String(options.apiKey || '').trim();
    var provider = options.provider || '';
    if (!provider && explicitKey) {
      provider = explicitKey.indexOf('sk-') === 0 ? 'openai' : 'gemini';
    }
    if (!provider) {
      provider = getActiveProvider();
      var kActive = await resolveApiKey(provider);
      if (!kActive) {
        var alt = provider === 'openai' ? 'gemini' : 'openai';
        var kAlt = await resolveApiKey(alt);
        if (kAlt) provider = alt;
      }
    }
    if (provider === 'openai' || provider === 'chatgpt') {
      return callOpenAiApi(parts, options);
    }
    return callGeminiProvider(parts, options);
  }

  async function callGeminiApi(parts, opts) {
    return callAiApi(parts, opts);
  }

  async function callAiChat(systemPrompt, messages, opts) {
    var options = Object.assign({}, opts || {}, {
      systemPrompt: systemPrompt || '',
      messages: Array.isArray(messages) ? messages : []
    });
    return callAiApi([], options);
  }

  async function testConnection(explicitKey, provider) {
    var prov = provider || (explicitKey && String(explicitKey).trim().indexOf('sk-') === 0 ? 'openai' : getActiveProvider());
    var res = await callAiApi([{ text: 'केवल "नमस्ते, टेकरी सरकार ज्योतिष AI तैयार है।" लिखें।' }], {
      apiKey: explicitKey,
      provider: prov,
      maxOutputTokens: 60
    });
    return res;
  }

  /* (A) कुंडली लाइव AI प्रश्नोत्तर */
  async function askKundliQuestion(chartRecord, question, tone) {
    var q = String(question || '').trim();
    if (!q) return { ok: false, messageHi: 'कृपया अपना प्रश्न लिखें।' };
    var summary = buildCompactChartSummary(chartRecord);
    var toneHint = tone === 'shastra'
      ? 'शास्त्रीय संस्कृत श्लोक संदर्भ व पाराशरी/लाल किताब नियमों सहित उत्तर दें।'
      : (tone === 'whatsapp'
        ? 'संक्षिप्त, आत्मीय WhatsApp संदेश / वॉइस-नोट शैली में उत्तर दें।'
        : 'सरल, स्पष्ट और व्यावहारिक हिंदी भाषा में उत्तर दें।');

    var prompt = 'आप श्री टेकरी सरकार ज्योतिष (TSJ 9.0) के वरिष्ठ वैदिक ज्योतिषी सहायक हैं।\n' +
      'नीचे ऑफलाइन गणना से प्राप्त सटीक कुंडली डेटा दिया है (कोई भी ग्रह डिग्री या राशि अपने मन से न बदलें):\n' +
      'जातक: ' + summary.name + ' | जन्म: ' + summary.birth + '\n' +
      'लग्न: ' + summary.lagna + ' | चंद्र राशि: ' + summary.moonSign + ' | नक्षत्र: ' + summary.moonNakshatra + '\n' +
      'सक्रिय दशा: ' + summary.dasha + '\n' +
      'ग्रह स्पष्ट: ' + summary.planets + '\n\n' +
      'जातक/ज्योतिषी का प्रश्न: "' + q + '"\n' +
      'निर्देश: ' + toneHint + ' अंत में 2–3 सरल सात्विक उपाय भी लिखें।';

    return callGeminiApi([{ text: prompt }]);
  }

  /* (B) 3-टोन कस्टम फलादेश व WhatsApp स्क्रिप्ट */
  async function generate3ToneFaladesh(chartRecord, tone) {
    var summary = buildCompactChartSummary(chartRecord);
    var styleDesc = tone === 'shastra'
      ? 'शास्त्रीय बृहत् पाराशर होरा शास्त्र व फलदीपिका के श्लोक/सूत्र सहित विस्तृत फलादेश'
      : (tone === 'whatsapp'
        ? 'क्लाइंट को WhatsApp पर भेजने योग्य 1-मिनट संक्षिप्त, सकारात्मक व स्पष्ट फलादेश कार्ड'
        : 'सामान्य जातक के लिए सरल, स्पष्ट और व्यावहारिक हिंदी फलादेश (लग्न, करियर, विवाह, धन, स्वास्थ्य व उपाय)');

    var prompt = 'श्री टेकरी सरकार ज्योतिष (TSJ 9.0) के लिए निम्नलिखित सटीक कुंडली डेटा के आधार पर "' + styleDesc + '" लिखें:\n' +
      'जातक: ' + summary.name + ' | लग्न: ' + summary.lagna + ' | राशि: ' + summary.moonSign + ' (' + summary.moonNakshatra + ')\n' +
      'सक्रिय दशा: ' + summary.dasha + '\n' +
      'ग्रह स्पष्ट: ' + summary.planets + '\n';

    return callGeminiApi([{ text: prompt }]);
  }

  /* (C) वास्तु नक्शा व फोटो विश्लेषण (Gemini Vision) */
  async function analyzeImageWithGemini(opts) {
    var o = opts || {};
    var b64 = String(o.base64Data || '').replace(/^data:[^;]+;base64,/, '').trim();
    if (!b64) return { ok: false, messageHi: 'कृपया पहले नक्शा या फोटो चुनें।' };
    var mimeType = o.mimeType || 'image/jpeg';
    var modePrompt = o.mode === 'vastu'
      ? 'आप अनुभवी वैदिक वास्तु विशेषज्ञ हैं। इस घर के नक्शे / कमरे की फोटो को देखकर दिशा, पंचतत्व संतुलन, प्रमुख वास्तु दोष और बिना तोड़-फोड़ वाले सरल उपाय शुद्ध हिंदी में लिखें।'
      : 'इस ज्योतिष/हस्तरेखा/कुंडली फोटो का सावधानीपूर्वक निरीक्षण कर मुख्य बिंदु और व्यावहारिक हिंदी मार्गदर्शन लिखें।';
    if (o.userPrompt) modePrompt += '\nअतिरिक्त प्रश्न: ' + String(o.userPrompt).trim();

    return callGeminiApi([
      { text: modePrompt },
      { inlineData: { mimeType: mimeType, data: b64 } }
    ]);
  }

  /* (D) 21-दिन कस्टम उपाय एडवाइजर */
  async function tailor21DayUpay(problemTitle, baseRemedies, clientContext) {
    var listTxt = Array.isArray(baseRemedies) ? baseRemedies.slice(0, 12).join('\n- ') : String(baseRemedies || '');
    var prompt = 'समस्या: ' + String(problemTitle || 'जीवन बाधा') + '\n' +
      'जातक परिस्थिति (आयु/कार्य/नियम): ' + String(clientContext || 'सामान्य गृहस्थ') + '\n' +
      'उपलब्ध 6-स्तंभ उपाय:\n- ' + listTxt + '\n\n' +
      'इन उपायों को जातक की व्यावहारिक दिनचर्या के अनुसार 21-दिन के आसान समय-सारणी (सुबह/शाम/साप्ताहिक) में ढालकर हिंदी में प्रस्तुत करें।';
    return callGeminiApi([{ text: prompt }]);
  }

  /* (E) दैनिक पंचांग व गोचर Reel/Shorts स्क्रिप्ट */
  async function generatePanchangReelScript(panchangData, gocharSummary) {
    var p = panchangData || {};
    var prompt = 'आज के सटीक पंचांग डेटा के आधार पर 45-सेकंड का प्रभावशाली हिंदी Instagram Reel / YouTube Shorts स्क्रिप्ट लिखें:\n' +
      'तिथि: ' + (p.tithi || p.tithiHi || '') + ' | वार: ' + (p.vara || p.varaHi || '') +
      ' | नक्षत्र: ' + (p.nakshatra || p.nakshatraHi || '') + ' | योग: ' + (p.yoga || p.yogaHi || '') +
      ' | अभिजीत मुहूर्त: ' + (p.abhijitMuhurat || '') + ' | राहुकाल: ' + (p.rahuKaal || '') + '\n' +
      (gocharSummary ? ('गोचर संकेत: ' + gocharSummary + '\n') : '') +
      'प्रारूप: [हुक 0-5s] -> [मुख्य पंचांग व शुभ काम] -> [सावधानी/राहुकाल] -> [1 सरल उपाय] -> [टेकरी सरकार ज्योतिष CTA]।';
    return callGeminiApi([{ text: prompt }]);
  }

  /* (F) ग्रंथ PDF AI सारांश व सूत्र खोज */
  async function summarizeGranthText(opts) {
    var o = opts || {};
    var snippet = String(o.textChunk || '').slice(0, 12000);
    var prompt = 'ग्रंथ का नाम: ' + String(o.title || 'शास्त्रीय ग्रंथ') + '\n' +
      (o.topic ? ('खोज/विषय: ' + o.topic + '\n') : '') +
      (snippet ? ('सामग्री अंश:\n' + snippet + '\n\n') : '') +
      'निर्देश: इस शास्त्रीय सामग्री से मुख्य ज्योतिषीय सूत्र (bullet points), फलित नियम और आधुनिक परामर्श में प्रयोग के 3 उदाहरण सरल हिंदी में लिखें।';
    return callGeminiApi([{ text: prompt }]);
  }

  function openAiAssistantModal(opts) {
    if (typeof document === 'undefined' || !document.body) return;
    var o = opts || {};
    var existing = document.getElementById('tsjGeminiAiModal');
    if (existing) try { existing.remove(); } catch (_e) {}

    var overlay = document.createElement('div');
    overlay.id = 'tsjGeminiAiModal';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99997;background:rgba(20,12,6,0.65);display:flex;align-items:center;justify-content:center;padding:14px;';

    var card = document.createElement('div');
    card.style.cssText = 'background:#fffaf2;color:#2b190c;border:1px solid #d49a3a;border-radius:14px;max-width:560px;width:100%;max-height:88vh;overflow-y:auto;padding:18px;box-shadow:0 16px 40px rgba(0,0,0,0.35);font-family:system-ui,sans-serif;';
    card.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
        '<strong style="font-size:16px;color:#7A1E1E;">✨ टेकरी सरकार Gemini AI सहायक</strong>' +
        '<button type="button" id="tsjAiCloseBtn" style="border:none;background:transparent;font-size:18px;cursor:pointer;">✕</button>' +
      '</div>' +
      '<div style="font-size:12.5px;color:#5a4332;margin-bottom:10px;">आपका ऑफलाइन डेटा सुरक्षित है। अपनी Gemini API Key (Settings) से तुरंत व्याख्या पाएँ।</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<select id="tsjAiToneSel" style="padding:7px 10px;border-radius:8px;border:1px solid #d49a3a;background:#fff;">' +
          '<option value="simple">सरल हिंदी शैली</option>' +
          '<option value="shastra">शास्त्रीय श्लोक सहित</option>' +
          '<option value="whatsapp">WhatsApp / वॉइस स्क्रिप्ट</option>' +
        '</select>' +
        '<button type="button" id="tsjAiRunBtn" style="padding:8px 14px;border-radius:8px;border:none;background:#7A1E1E;color:#fff;font-weight:700;cursor:pointer;">✨ AI उत्तर प्राप्त करें</button>' +
      '</div>' +
      '<textarea id="tsjAiPromptInput" rows="3" placeholder="यहाँ अपना प्रश्न या परिस्थिति लिखें..." style="width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #d49a3a;font-family:inherit;margin-bottom:10px;"></textarea>' +
      '<div id="tsjAiOutputBox" style="background:#fff;border:1px solid #e6d3b3;border-radius:10px;padding:12px;min-height:90px;white-space:pre-wrap;font-size:13.5px;line-height:1.55;">उत्तर यहाँ दिखेगा...</div>';

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    var inp = document.getElementById('tsjAiPromptInput');
    if (inp && o.defaultPrompt) inp.value = o.defaultPrompt;

    document.getElementById('tsjAiCloseBtn').onclick = function () { overlay.remove(); };
    overlay.onclick = function (ev) { if (ev.target === overlay) overlay.remove(); };

    document.getElementById('tsjAiRunBtn').onclick = async function () {
      var out = document.getElementById('tsjAiOutputBox');
      var tone = document.getElementById('tsjAiToneSel').value;
      var q = inp.value.trim();
      out.textContent = '⏳ Gemini AI विश्लेषण कर रहा है...';
      var res;
      if (o.mode === 'panchang_reel') {
        res = await generatePanchangReelScript(o.panchangData, q);
      } else if (o.mode === 'upay_tailor') {
        res = await tailor21DayUpay(o.problemTitle, o.baseRemedies, q);
      } else if (o.mode === 'granth_summary') {
        res = await summarizeGranthText({ title: o.granthTitle, textChunk: o.granthText, topic: q });
      } else if (o.mode === 'faladesh_3tone') {
        res = await generate3ToneFaladesh(o.chart, tone);
      } else {
        res = await askKundliQuestion(o.chart, q || 'संपूर्ण कुंडली का मुख्य सारांश व उपाय बताएँ', tone);
      }
      out.textContent = res && res.ok ? res.text : ((res && res.messageHi) || 'त्रुटि आई।');
    };
  }

  return {
    getSelectedModel: getSelectedModel,
    setSelectedModel: setSelectedModel,
    resolveApiKey: resolveApiKey,
    checkOnlineAndKey: checkOnlineAndKey,
    buildCompactChartSummary: buildCompactChartSummary,
    callAiApi: callAiApi,
    callAiChat: callAiChat,
    callOpenAiApi: callOpenAiApi,
    callGeminiApi: callGeminiApi,
    getActiveProvider: getActiveProvider,
    setActiveProvider: setActiveProvider,
    testConnection: testConnection,
    askKundliQuestion: askKundliQuestion,
    generate3ToneFaladesh: generate3ToneFaladesh,
    analyzeImageWithGemini: analyzeImageWithGemini,
    tailor21DayUpay: tailor21DayUpay,
    generatePanchangReelScript: generatePanchangReelScript,
    summarizeGranthText: summarizeGranthText,
    openAiAssistantModal: openAiAssistantModal
  };
});
