/* ============================================================================
 * Tekri Sarkar Jyotish (TSJ 9.0) — Dedicated AI Astrologer (Helper-1) Module
 * UMD Module: window.TsjAiAstrologerUi / module.exports
 *
 * Features:
 *   1. Direct Gemini API Key check, save, and Test Connection bar right on top
 *   2. Saved Kundli selector (loads all saved charts from astroAPI.listCharts())
 *   3. Helper-1 Vedic Jyotish Prompt grounded on selected Kundli's exact offline
 *      Lagna, D1, D9, Planet Degrees, Active Dasha & Yogas
 *   4. 1-Tap Quick Consultation Buttons + Custom Question Box
 *   5. 1-Tap "📄 PDF सेव करें" (TsjPdfSaver) & "📲 WhatsApp शेयर" of AI Answer + Upay
 * ============================================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.TsjAiAstrologerUi = factory(root);
  }
})(typeof window !== 'undefined' ? window : globalThis, function (global) {
  'use strict';

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getWin() {
    return typeof window !== 'undefined' ? window : global;
  }

  var QUICK_QUESTIONS = [
    { id: 'career', label: '💼 करियर व व्यापार', q: 'इस कुंडली के अनुसार करियर, सरकारी नौकरी या व्यापार में उन्नति के मुख्य योग, सही दिशा और उपाय बताएँ।' },
    { id: 'marriage', label: '💍 विवाह व दांपत्य', q: 'इस कुंडली में विवाह समय, जीवनसाथी का स्वभाव, सप्तम भाव/नवमांश स्थिति और दांपत्य सुख के उपाय बताएँ।' },
    { id: 'wealth', label: '💰 धन व कर्ज मुक्ति', q: 'इस कुंडली में धन संचय, संपत्ति सुख, कर्ज से मुक्ति और आर्थिक स्थिरता के योग व सटीक उपाय बताएँ।' },
    { id: 'health', label: '🩺 स्वास्थ्य व संकट रक्षा', q: 'इस कुंडली में लग्न बल, अष्टम-षष्ठ भाव से स्वास्थ्य सावधानियाँ और सुरक्षा उपाय बताएँ।' },
    { id: 'dasha1yr', label: '⏳ आगामी 1 वर्ष गोचर व दशा', q: 'वर्तमान महादशा-अंतर्दशा और गोचर के आधार पर आगामी 12 महीनों का मुख्य फलित व सावधानियाँ बताएँ।' },
    { id: 'upay21', label: '🕉️ संपूर्ण 21-दिन उपाय', q: 'इस कुंडली के प्रमुख दोषों और कमजोर ग्रहों के लिए 21-दिन के वैदिक, लाल किताब, दान व योग उपाय लिखें।' }
  ];

  function buildHelper1Prompt(chartRecord, question, tone) {
    var win = getWin();
    var gem = win.TsjGeminiAi;
    var summary = (gem && typeof gem.buildCompactChartSummary === 'function')
      ? gem.buildCompactChartSummary(chartRecord)
      : { name: (chartRecord && chartRecord.display_name) || 'जातक', birth: '', lagna: '', moonSign: '', moonNakshatra: '', dasha: '', planets: '' };

    var toneInst = tone === 'shastra'
      ? 'शास्त्रीय बृहत् पाराशर होरा शास्त्र व फलदीपिका के श्लोक/सूत्र सहित उत्तर दें।'
      : (tone === 'whatsapp'
        ? 'संक्षिप्त, आत्मीय WhatsApp परामर्श संदेश शैली में उत्तर दें।'
        : 'सरल, स्पष्ट और व्यावहारिक हिंदी में उत्तर दें ताकि आम जातक आसानी से समझ सके।');

    return 'आप "हेल्पर-1 (Helper-1)" वैदिक ज्योतिष परामर्श प्रणाली पर आधारित श्री टेकरी सरकार ज्योतिष (TSJ 9.0) के वरिष्ठ AI एस्ट्रोलॉजर हैं।\n' +
      'नियम:\n' +
      '1) नीचे दी गई ऑफलाइन गणना (लग्न, राशि, ग्रह डिग्री, दशा) को 100% सटीक मानें—कोई भी ग्रह स्थिति अपने मन से न बदलें।\n' +
      '2) उत्तर 4 स्पष्ट खंडों में दें: (1) मुख्य कुंडली विश्लेषण, (2) वर्तमान दशा व गोचर प्रभाव, (3) स्पष्ट समय/निष्कर्ष, (4) सटीक 21-दिन वैदिक व लाल किताब उपाय।\n' +
      '3) भाषा शैली: ' + toneInst + '\n\n' +
      '=== चयनित कुंडली डेटा ===\n' +
      'जातक: ' + summary.name + '\n' +
      'जन्म विवरण: ' + summary.birth + '\n' +
      'लग्न: ' + summary.lagna + ' | चंद्र राशि: ' + summary.moonSign + ' (' + summary.moonNakshatra + ')\n' +
      'सक्रिय दशा: ' + summary.dasha + '\n' +
      'ग्रह स्पष्ट: ' + summary.planets + '\n\n' +
      'प्रश्न: "' + String(question || '').trim() + '"';
  }

  function buildAiAnswerPdfHtml(chartRecord, question, answerText) {
    var name = (chartRecord && (chartRecord.display_name || chartRecord.name)) || 'जातक';
    var dob = (chartRecord && (chartRecord.birth_date || '')) || '';
    var tob = (chartRecord && (chartRecord.birth_time || '')) || '';
    var place = (chartRecord && (chartRecord.place_name || '')) || '';
    var formatted = esc(answerText).replace(/\n/g, '<br>');
    return '<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>AI एस्ट्रोलॉजर रिपोर्ट - ' + esc(name) + '</title></head>' +
      '<body style="font-family:system-ui,sans-serif;padding:24px;color:#2b190c;background:#fffaf2;">' +
      '<h1 style="color:#7A1E1E;border-bottom:2px solid #d49a3a;padding-bottom:8px;">🙏 श्री टेकरी सरकार ज्योतिष — AI एस्ट्रोलॉजर (Helper-1) परामर्श</h1>' +
      '<p><strong>जातक:</strong> ' + esc(name) + ' | <strong>जन्म:</strong> ' + esc([dob, tob, place].filter(Boolean).join(' · ')) + '</p>' +
      '<div style="background:#fff;border:1px solid #d49a3a;border-radius:10px;padding:12px;margin:12px 0;"><strong>प्रश्न:</strong> ' + esc(question) + '</div>' +
      '<div style="background:#fff;border:1px solid #e6d3b3;border-radius:10px;padding:14px;line-height:1.65;">' + formatted + '</div>' +
      '<p style="margin-top:16px;font-size:12px;color:#6E5A47;">टेकरी सरकार ज्योतिष (TSJ 9.0) · ऑफलाइन सटीक गणना + Gemini Helper-1</p>' +
      '</body></html>';
  }

  async function mountAiAstrologerPage(container, ctx) {
    if (!container) return null;
    var win = getWin();
    var api = (ctx && ctx.api) || win.astroAPI;
    var gem = win.TsjGeminiAi;

    var charts = [];
    try {
      if (api && typeof api.listCharts === 'function') {
        charts = (await api.listCharts()) || [];
      }
    } catch (_e) {}

    var initialProvider = (gem && typeof gem.getActiveProvider === 'function') ? gem.getActiveProvider() : 'gemini';
    var state = {
      charts: Array.isArray(charts) ? charts : [],
      selectedChartId: (ctx && ctx.activeChartRecord && ctx.activeChartRecord.id) || (charts[0] && charts[0].id) || '',
      selectedChartRecord: (ctx && ctx.activeChartRecord) || null,
      provider: initialProvider,
      tone: 'simple',
      question: QUICK_QUESTIONS[0].q,
      answerText: '',
      statusMsg: '',
      hasKey: false,
      keyPreview: ''
    };

    async function refreshKeyState() {
      if (gem && typeof gem.resolveApiKey === 'function') {
        var k = await gem.resolveApiKey(state.provider);
        state.hasKey = Boolean(k);
        state.keyPreview = k ? (k.slice(0, 6) + '••••' + k.slice(-4)) : '';
      }
    }

    async function ensureSelectedChartLoaded() {
      if (!state.selectedChartId) return;
      if (state.selectedChartRecord && state.selectedChartRecord.id === state.selectedChartId && state.selectedChartRecord.chart) return;
      try {
        if (api && typeof api.getChart === 'function') {
          var full = await api.getChart({ chartId: state.selectedChartId });
          if (full) state.selectedChartRecord = full;
        }
      } catch (_e) {}
    }

    function render() {
      var optsHtml = state.charts.length
        ? state.charts.map(function (c) {
            var sel = String(c.id) === String(state.selectedChartId) ? ' selected' : '';
            var lbl = (c.display_name || c.name || 'कुंडली') + (c.birth_date ? (' (' + c.birth_date + ')') : '');
            return '<option value="' + esc(c.id) + '"' + sel + '>' + esc(lbl) + '</option>';
          }).join('')
        : '<option value="">कोई सेव कुंडली नहीं — पहले नई कुंडली बनाएँ</option>';

      var quickBtnsHtml = QUICK_QUESTIONS.map(function (qq) {
        return '<button type="button" class="button small" data-ai-quick="' + esc(qq.id) + '" style="border:1px solid #d49a3a;background:#fff;color:#7A1E1E;border-radius:8px;padding:7px 10px;font-size:12.5px;cursor:pointer;">' + esc(qq.label) + '</button>';
      }).join('');

      container.innerHTML =
        '<div style="max-width:960px;margin:0 auto;padding:6px 2px;">' +
          '<section class="surface-card" style="padding:16px;background:linear-gradient(135deg,#7A1E1E 0%,#9A3412 100%);color:#fff;border-radius:14px;margin-bottom:12px;">' +
            '<h2 style="margin:0 0 4px;font-size:19px;">🤖 AI एस्ट्रोलॉजर (Helper-1 वैदिक परामर्श)</h2>' +
            '<p style="margin:0;font-size:13px;opacity:.92;">सेव की गई किसी भी कुंडली को चुनें—सटीक ऑफलाइन ग्रह-दशा डेटा पर आधारित AI उत्तर व उपाय पाएँ और 1 क्लिक में PDF सेव करें।</p>' +
          '</section>' +

          '<section class="surface-card" style="padding:14px;background:#fffaf2;border:1px solid #d49a3a;border-radius:12px;margin-bottom:12px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
              '<strong style="color:#7A1E1E;">🤖 AI सेवा:</strong>' +
              '<div style="display:inline-flex;gap:6px;flex-wrap:wrap;">' +
                '<button type="button" class="button small' + (state.provider === 'gemini' ? ' button-primary' : '') + '" data-ai-provider="gemini">✨ Google Gemini</button>' +
                '<button type="button" class="button small' + (state.provider === 'openai' ? ' button-primary' : '') + '" data-ai-provider="openai">💬 ChatGPT (OpenAI)</button>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
              '<strong style="color:#7A1E1E;">🔑 ' + (state.provider === 'openai' ? 'ChatGPT (OpenAI)' : 'Gemini') + ' API Key: ' + (state.hasKey ? ('<span style="color:#15803d;">✅ सक्रिय (' + esc(state.keyPreview) + ')</span>') : '<span style="color:#b91c1c;">⚠️ Key नहीं मिली</span>') + '</strong>' +
              '<button type="button" class="button small" id="aiTestKeyBtn" style="border:1px solid #d49a3a;background:#fff;color:#7A1E1E;">🧪 API टेस्ट करें</button>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<input type="password" id="aiDirectKeyInput" placeholder="' + (state.provider === 'openai' ? 'यहाँ अपनी ChatGPT OpenAI Key (sk-...) पेस्ट करें' : 'यहाँ अपनी Gemini API Key (AIza...) पेस्ट करें') + '" style="flex:1;min-width:200px;padding:9px 10px;border-radius:8px;border:1px solid #d49a3a;background:#fff;" />' +
              '<button type="button" class="button small button-primary" id="aiSaveKeyDirectBtn" style="min-height:40px;">💾 Key सेव करें</button>' +
            '</div>' +
            (state.statusMsg ? '<div style="margin-top:8px;font-size:12.5px;color:#7A1E1E;font-weight:700;">' + esc(state.statusMsg) + '</div>' : '') +
          '</section>' +

          '<section class="surface-card" style="padding:14px;background:#fff;border:1px solid #e6d3b3;border-radius:12px;margin-bottom:12px;">' +
            '<label style="display:block;font-weight:700;color:#7A1E1E;margin-bottom:6px;">📂 1. किस कुंडली से बात/परामर्श करना है? (सेव कुंडली चुनें):</label>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
              '<select id="aiChartSelect" style="flex:1;min-width:220px;padding:10px;border-radius:8px;border:1px solid #d49a3a;background:#fffaf2;font-size:14px;">' + optsHtml + '</select>' +
              '<select id="aiAstroTone" style="padding:10px;border-radius:8px;border:1px solid #d49a3a;background:#fffaf2;font-size:13.5px;">' +
                '<option value="simple"' + (state.tone === 'simple' ? ' selected' : '') + '>सरल हिंदी शैली</option>' +
                '<option value="shastra"' + (state.tone === 'shastra' ? ' selected' : '') + '>शास्त्रीय श्लोक सहित</option>' +
                '<option value="whatsapp"' + (state.tone === 'whatsapp' ? ' selected' : '') + '>WhatsApp संदेश शैली</option>' +
              '</select>' +
            '</div>' +
            '<div style="font-weight:700;color:#7A1E1E;margin-bottom:6px;font-size:13px;">⚡ त्वरित विषय चुनें:</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">' + quickBtnsHtml + '</div>' +
            '<textarea id="aiAstroQuestion" rows="3" placeholder="अपना कोई भी प्रश्न यहाँ लिखें..." style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #d49a3a;font-family:inherit;margin-bottom:10px;">' + esc(state.question) + '</textarea>' +
            '<button type="button" id="aiAskSubmitBtn" class="button button-primary" style="width:100%;min-height:44px;font-size:15px;">✨ AI एस्ट्रोलॉजर से उत्तर व उपाय प्राप्त करें</button>' +
          '</section>' +

          '<section class="surface-card" style="padding:14px;background:#fffaf2;border:1px solid #d49a3a;border-radius:12px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
              '<strong style="color:#7A1E1E;">📜 AI एस्ट्रोलॉजर (Helper-1) उत्तर एवं उपाय</strong>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="button small button-primary" id="aiSavePdfBtn">📄 PDF सेव करें</button>' +
                '<button type="button" class="button small" id="aiCopyBtn" style="border:1px solid #d49a3a;background:#fff;color:#7A1E1E;">📋 कॉपी करें</button>' +
              '</div>' +
            '</div>' +
            '<div id="aiAstroAnswerBox" style="background:#fff;border:1px solid #e6d3b3;border-radius:10px;padding:12px;min-height:110px;white-space:pre-wrap;font-size:13.5px;line-height:1.6;">' +
              esc(state.answerText || 'ऊपर से कुंडली व प्रश्न चुनकर "✨ AI एस्ट्रोलॉजर से उत्तर व उपाय प्राप्त करें" दबाएँ।') +
            '</div>' +
          '</section>' +
        '</div>';

      var selEl = container.querySelector('#aiChartSelect');
      if (selEl) {
        selEl.onchange = async function () {
          state.selectedChartId = selEl.value;
          state.selectedChartRecord = null;
          await ensureSelectedChartLoaded();
        };
      }
      var toneEl = container.querySelector('#aiAstroTone');
      if (toneEl) toneEl.onchange = function () { state.tone = toneEl.value; };
      var qEl = container.querySelector('#aiAstroQuestion');
      if (qEl) qEl.oninput = function () { state.question = qEl.value; };

      container.querySelectorAll('[data-ai-quick]').forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-ai-quick');
          var found = QUICK_QUESTIONS.find(function (x) { return x.id === id; });
          if (found) {
            state.question = found.q;
            if (qEl) qEl.value = found.q;
          }
        };
      });

      container.querySelectorAll('[data-ai-provider]').forEach(function (btn) {
        btn.onclick = async function () {
          var nextProv = btn.getAttribute('data-ai-provider') === 'openai' ? 'openai' : 'gemini';
          state.provider = nextProv;
          if (gem && typeof gem.setActiveProvider === 'function') gem.setActiveProvider(nextProv);
          state.statusMsg = '';
          await refreshKeyState();
          render();
        };
      });

      var saveKeyBtn = container.querySelector('#aiSaveKeyDirectBtn');
      if (saveKeyBtn) {
        saveKeyBtn.onclick = async function () {
          var inp = container.querySelector('#aiDirectKeyInput');
          var rawKey = inp ? String(inp.value || '').trim() : '';
          if (!rawKey) {
            state.statusMsg = '⚠️ कृपया पहले अपनी API Key दर्ज करें।';
            render();
            return;
          }
          var provToSave = rawKey.indexOf('sk-') === 0 ? 'openai' : (rawKey.indexOf('AIza') === 0 ? 'gemini' : state.provider);
          state.provider = provToSave;
          if (gem && typeof gem.setActiveProvider === 'function') gem.setActiveProvider(provToSave);
          if (api && typeof api.saveAiApiKey === 'function') {
            await api.saveAiApiKey({ provider: provToSave, apiKey: rawKey });
          }
          await refreshKeyState();
          state.statusMsg = '✅ ' + (provToSave === 'openai' ? 'ChatGPT (OpenAI)' : 'Gemini') + ' API Key सेव हो गई!';
          render();
        };
      }

      var testBtn = container.querySelector('#aiTestKeyBtn');
      if (testBtn) {
        testBtn.onclick = async function () {
          var provName = state.provider === 'openai' ? 'ChatGPT (OpenAI)' : 'Gemini';
          state.statusMsg = '⏳ ' + provName + ' API कनेक्शन की जाँच हो रही है...';
          render();
          var r = (gem && typeof gem.testConnection === 'function') ? await gem.testConnection(undefined, state.provider) : { ok: false, messageHi: 'AI मॉड्यूल लोड नहीं है।' };
          state.statusMsg = r && r.ok ? ('✅ ' + provName + ' कनेक्शन सफल (' + (r.model || '') + '): ' + r.text) : ((r && r.messageHi) || '❌ कनेक्शन विफल');
          render();
        };
      }

      var askBtn = container.querySelector('#aiAskSubmitBtn');
      if (askBtn) {
        askBtn.onclick = async function () {
          await ensureSelectedChartLoaded();
          if (!state.selectedChartRecord) {
            state.answerText = '⚠️ कृपया पहले ऊपर से कोई सेव कुंडली चुनें (या नई कुंडली बनाएँ)।';
            render();
            return;
          }
          var ansBox = container.querySelector('#aiAstroAnswerBox');
          if (ansBox) ansBox.textContent = '⏳ Helper-1 वैदिक प्रणाली से कुंडली विश्लेषण तैयार हो रहा है...';
          var prompt = buildHelper1Prompt(state.selectedChartRecord, state.question, state.tone);
          var r = (gem && typeof gem.callAiApi === 'function')
            ? await gem.callAiApi([{ text: prompt }], { provider: state.provider })
            : ((gem && typeof gem.callGeminiApi === 'function')
              ? await gem.callGeminiApi([{ text: prompt }])
              : { ok: false, messageHi: 'AI मॉड्यूल उपलब्ध नहीं है।' });
          state.answerText = r && r.ok ? r.text : ((r && r.messageHi) || 'त्रुटि आई।');
          render();
        };
      }

      var pdfBtn = container.querySelector('#aiSavePdfBtn');
      if (pdfBtn) {
        pdfBtn.onclick = async function () {
          if (!state.answerText) {
            state.statusMsg = '⚠️ पहले AI से उत्तर प्राप्त करें, फिर PDF सेव करें।';
            render();
            return;
          }
          await ensureSelectedChartLoaded();
          var pdfHtml = buildAiAnswerPdfHtml(state.selectedChartRecord, state.question, state.answerText);
          var fn = 'TSJ90_AI_Astrologer_' + ((state.selectedChartRecord && state.selectedChartRecord.display_name) || 'Kundli').replace(/[^\w\u0900-\u097F-]+/g, '_') + '.pdf';
          if (win.TsjPdfSaver && typeof win.TsjPdfSaver.saveHtmlAsPdf === 'function') {
            await win.TsjPdfSaver.saveHtmlAsPdf({ html: pdfHtml, defaultFileName: fn, title: 'AI एस्ट्रोलॉजर परामर्श' });
          } else if (api && typeof api.generateReportPdf === 'function') {
            await api.generateReportPdf({ html: pdfHtml, defaultFileName: fn });
          }
        };
      }

      var copyBtn = container.querySelector('#aiCopyBtn');
      if (copyBtn) {
        copyBtn.onclick = function () {
          if (!state.answerText) return;
          try {
            if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(state.answerText);
            }
            state.statusMsg = '✅ उत्तर कॉपी हो गया!';
            render();
          } catch (_e) {}
        };
      }
    }

    await refreshKeyState();
    await ensureSelectedChartLoaded();
    render();
    return { refresh: render };
  }

  return {
    mountAiAstrologerPage: mountAiAstrologerPage,
    buildHelper1Prompt: buildHelper1Prompt,
    buildAiAnswerPdfHtml: buildAiAnswerPdfHtml,
    QUICK_QUESTIONS: QUICK_QUESTIONS
  };
});
