/* ============================================================================
 * Tekri Sarkar Jyotish (TSJ 9.0) — Conversational AI Astrologer (Helper-1)
 * UMD Module: window.TsjAiAstrologerUi / module.exports
 *
 * Features:
 *   1. Dual AI Provider Switcher: Google Gemini (AIza...) & ChatGPT / OpenAI (sk-...)
 *   2. Direct API Key save + 1-tap Test Connection + auto-save on Send/Test
 *   3. Multi-Turn Conversational Chat UI (ask -> reply -> follow-up in context!)
 *   4. Helper-1 System Context grounded on selected Kundli's exact offline data
 *   5. 1-Tap Quick Starter Chips, New Chat reset, Full Chat Copy & PDF Export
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

  function buildHelper1SystemPrompt(chartRecord, tone) {
    var win = getWin();
    var gem = win.TsjGeminiAi;
    var summary = (gem && typeof gem.buildCompactChartSummary === 'function')
      ? gem.buildCompactChartSummary(chartRecord)
      : { name: (chartRecord && chartRecord.display_name) || 'जातक', birth: '', lagna: '', moonSign: '', moonNakshatra: '', dasha: '', planets: '' };

    var toneInst = tone === 'shastra'
      ? 'शास्त्रीय बृहत् पाराशर होरा शास्त्र व फलदीपिका के श्लोक/सूत्र सहित उत्तर दें।'
      : (tone === 'whatsapp'
        ? 'संक्षिप्त, आत्मीय WhatsApp परामर्श संदेश शैली में उत्तर दें।'
        : 'सरल, स्पष्ट और व्यावहारिक हिंदी में बात करें ताकि जातक आसानी से समझ सके।');

    return 'आप "हेल्पर-1 (Helper-1)" वैदिक ज्योतिष परामर्श प्रणाली पर आधारित श्री टेकरी सरकार ज्योतिष (TSJ 9.0) के वरिष्ठ AI एस्ट्रोलॉजर हैं।\n' +
      'आप जातक/ज्योतिषी के साथ निरंतर संवाद (चैट) कर रहे हैं—पिछले प्रश्नों और अपने पिछले उत्तरों को याद रखते हुए अगले प्रश्नों का सटीक और जुड़ा हुआ उत्तर दें।\n' +
      'नियम:\n' +
      '1) नीचे दी गई ऑफलाइन गणना (लग्न, राशि, ग्रह डिग्री, दशा) को 100% सटीक मानें—कोई भी ग्रह स्थिति अपने मन से न बदलें।\n' +
      '2) प्रश्न के अनुसार स्पष्ट विश्लेषण, समय संकेत और व्यावहारिक वैदिक/लाल किताब उपाय दें।\n' +
      '3) भाषा शैली: ' + toneInst + '\n\n' +
      '=== चयनित कुंडली डेटा ===\n' +
      'जातक: ' + summary.name + '\n' +
      'जन्म विवरण: ' + summary.birth + '\n' +
      'लग्न: ' + summary.lagna + ' | चंद्र राशि: ' + summary.moonSign + ' (' + summary.moonNakshatra + ')\n' +
      'सक्रिय दशा: ' + summary.dasha + '\n' +
      'ग्रह स्पष्ट: ' + summary.planets;
  }

  function buildHelper1Prompt(chartRecord, question, tone) {
    return buildHelper1SystemPrompt(chartRecord, tone) + '\n\nप्रश्न: "' + String(question || '').trim() + '"';
  }

  function formatChatAsPlainText(chatMessages) {
    return (chatMessages || []).map(function (m) {
      var who = m.role === 'user' ? 'आप' : ('AI एस्ट्रोलॉजर' + (m.meta ? ' (' + m.meta + ')' : ''));
      return who + ':\n' + m.text;
    }).join('\n\n────────────────────────\n\n');
  }

  function buildAiAnswerPdfHtml(chartRecord, questionOrTitle, answerOrMessages) {
    var name = (chartRecord && (chartRecord.display_name || chartRecord.name)) || 'जातक';
    var dob = (chartRecord && (chartRecord.birth_date || '')) || '';
    var tob = (chartRecord && (chartRecord.birth_time || '')) || '';
    var place = (chartRecord && (chartRecord.place_name || '')) || '';

    var bodyHtml = '';
    if (Array.isArray(answerOrMessages)) {
      bodyHtml = answerOrMessages.map(function (m) {
        var isUser = m.role === 'user';
        var bg = isUser ? '#fff1df' : '#ffffff';
        var bd = isUser ? '#d97706' : '#e6d3b3';
        var who = isUser ? '🙋 आप' : ('🙏 AI एस्ट्रोलॉजर' + (m.meta ? ' (' + esc(m.meta) + ')' : ''));
        return '<div style="background:' + bg + ';border:1px solid ' + bd + ';border-radius:10px;padding:12px;margin:10px 0;">' +
          '<div style="font-weight:700;color:#7A1E1E;margin-bottom:4px;">' + who + '</div>' +
          '<div style="line-height:1.65;">' + esc(m.text).replace(/\n/g, '<br>') + '</div>' +
        '</div>';
      }).join('');
    } else {
      bodyHtml = '<div style="background:#fff;border:1px solid #d49a3a;border-radius:10px;padding:12px;margin:12px 0;"><strong>प्रश्न:</strong> ' + esc(questionOrTitle) + '</div>' +
        '<div style="background:#fff;border:1px solid #e6d3b3;border-radius:10px;padding:14px;line-height:1.65;">' + esc(answerOrMessages).replace(/\n/g, '<br>') + '</div>';
    }

    return '<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>AI एस्ट्रोलॉजर चैट - ' + esc(name) + '</title></head>' +
      '<body style="font-family:system-ui,sans-serif;padding:24px;color:#2b190c;background:#fffaf2;">' +
      '<h1 style="color:#7A1E1E;border-bottom:2px solid #d49a3a;padding-bottom:8px;">🙏 श्री टेकरी सरकार ज्योतिष — AI एस्ट्रोलॉजर (Helper-1) परामर्श</h1>' +
      '<p><strong>जातक:</strong> ' + esc(name) + ' | <strong>जन्म:</strong> ' + esc([dob, tob, place].filter(Boolean).join(' · ')) + '</p>' +
      bodyHtml +
      '<p style="margin-top:16px;font-size:12px;color:#6E5A47;">टेकरी सरकार ज्योतिष (TSJ 9.0) · ऑफलाइन सटीक गणना + AI Helper-1</p>' +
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
      draftText: '',
      chatMessages: [],
      isSending: false,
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

    async function maybeAutoSaveTypedKey() {
      var inp = container.querySelector('#aiDirectKeyInput');
      var typed = inp ? String(inp.value || '').trim() : '';
      if (!typed) return '';
      var provToSave = typed.indexOf('sk-') === 0 ? 'openai' : (typed.indexOf('AIza') === 0 ? 'gemini' : state.provider);
      state.provider = provToSave;
      if (gem && typeof gem.setActiveProvider === 'function') gem.setActiveProvider(provToSave);
      if (api && typeof api.saveAiApiKey === 'function') {
        await api.saveAiApiKey({ provider: provToSave, apiKey: typed });
      }
      await refreshKeyState();
      return typed;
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

    function renderChatBubblesHtml() {
      if (!state.chatMessages.length && !state.isSending) {
        return '<div style="text-align:center;padding:24px 12px;color:#6E5A47;font-size:13.5px;">' +
          '🙏 नमस्ते! ऊपर से कुंडली चुनें और नीचे कोई भी प्रश्न लिखें या ऊपर त्वरित विषय दबाएँ।<br>' +
          '<span style="font-size:12px;">उत्तर मिलने के बाद आप उसी विषय पर आगे के फॉलो-अप प्रश्न भी पूछ सकते हैं।</span>' +
        '</div>';
      }
      var html = state.chatMessages.map(function (m) {
        var isUser = m.role === 'user';
        if (isUser) {
          return '<div style="display:flex;justify-content:flex-end;margin-bottom:10px;">' +
            '<div style="max-width:85%;background:linear-gradient(135deg,#7A1E1E,#9A3412);color:#fff;padding:10px 13px;border-radius:14px 14px 4px 14px;font-size:13.5px;line-height:1.5;white-space:pre-wrap;">' +
              '<div style="font-size:11px;opacity:.85;margin-bottom:3px;font-weight:700;">🙋 आप</div>' +
              esc(m.text) +
            '</div>' +
          '</div>';
        }
        return '<div style="display:flex;justify-content:flex-start;margin-bottom:10px;">' +
          '<div style="max-width:92%;background:' + (m.isError ? '#fef2f2' : '#fff') + ';color:' + (m.isError ? '#991b1b' : '#2b190c') + ';border:1px solid ' + (m.isError ? '#fecaca' : '#d49a3a') + ';padding:11px 13px;border-radius:14px 14px 14px 4px;font-size:13.5px;line-height:1.6;white-space:pre-wrap;">' +
            '<div style="font-size:11px;color:#7A1E1E;margin-bottom:4px;font-weight:700;">🙏 AI एस्ट्रोलॉजर' + (m.meta ? (' · ' + esc(m.meta)) : '') + '</div>' +
            esc(m.text) +
          '</div>' +
        '</div>';
      }).join('');

      if (state.isSending) {
        html += '<div style="display:flex;justify-content:flex-start;margin-bottom:6px;">' +
          '<div style="background:#fffaf2;border:1px solid #d49a3a;color:#7A1E1E;padding:9px 13px;border-radius:14px;font-size:13px;font-weight:600;">⏳ कुंडली देखकर उत्तर तैयार कर रहा हूँ...</div>' +
        '</div>';
      }
      return html;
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
          '<section class="surface-card" style="padding:14px 16px;background:linear-gradient(135deg,#7A1E1E 0%,#9A3412 100%);color:#fff;border-radius:14px;margin-bottom:12px;">' +
            '<h2 style="margin:0 0 4px;font-size:18px;">🤖 AI एस्ट्रोलॉजर चैट (Helper-1 वैदिक परामर्श)</h2>' +
            '<p style="margin:0;font-size:12.5px;opacity:.92;">कुंडली चुनें और सीधे चैट की तरह बात करें—हर अगले प्रश्न में पिछली बात याद रहेगी।</p>' +
          '</section>' +

          '<section class="surface-card" style="padding:12px 14px;background:#fffaf2;border:1px solid #d49a3a;border-radius:12px;margin-bottom:12px;">' +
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

          '<section class="surface-card" style="padding:12px 14px;background:#fff;border:1px solid #e6d3b3;border-radius:12px;margin-bottom:12px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
              '<label style="font-weight:700;color:#7A1E1E;font-size:13.5px;">📂 कुंडली व शैली चुनें:</label>' +
              '<button type="button" class="button small" id="aiNewChatBtn" style="border:1px solid #d49a3a;background:#fffaf2;color:#7A1E1E;">🗑️ नई चैट</button>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">' +
              '<select id="aiChartSelect" style="flex:1;min-width:200px;padding:9px;border-radius:8px;border:1px solid #d49a3a;background:#fffaf2;font-size:14px;">' + optsHtml + '</select>' +
              '<select id="aiAstroTone" style="padding:9px;border-radius:8px;border:1px solid #d49a3a;background:#fffaf2;font-size:13.5px;">' +
                '<option value="simple"' + (state.tone === 'simple' ? ' selected' : '') + '>सरल हिंदी शैली</option>' +
                '<option value="shastra"' + (state.tone === 'shastra' ? ' selected' : '') + '>शास्त्रीय श्लोक सहित</option>' +
                '<option value="whatsapp"' + (state.tone === 'whatsapp' ? ' selected' : '') + '>WhatsApp संदेश शैली</option>' +
              '</select>' +
            '</div>' +
            '<div style="font-weight:700;color:#7A1E1E;margin-bottom:6px;font-size:12.5px;">⚡ 1-टैप त्वरित विषय (दबाते ही पूछें):</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + quickBtnsHtml + '</div>' +
          '</section>' +

          '<section class="surface-card" style="padding:12px 14px;background:#fffaf2;border:1px solid #d49a3a;border-radius:12px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
              '<strong style="color:#7A1E1E;">💬 लाइव ज्योतिष संवाद</strong>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                '<button type="button" class="button small button-primary" id="aiSavePdfBtn">📄 PDF सेव करें</button>' +
                '<button type="button" class="button small" id="aiCopyBtn" style="border:1px solid #d49a3a;background:#fff;color:#7A1E1E;">📋 कॉपी करें</button>' +
              '</div>' +
            '</div>' +
            '<div id="aiChatThread" style="background:#fdf8ef;border:1px solid #e6d3b3;border-radius:10px;padding:12px;min-height:220px;max-height:430px;overflow-y:auto;-webkit-overflow-scrolling:touch;margin-bottom:10px;">' +
              renderChatBubblesHtml() +
            '</div>' +
            '<div style="display:flex;gap:8px;align-items:flex-end;">' +
              '<textarea id="aiAstroQuestion" rows="2" placeholder="यहाँ अपना प्रश्न या अगली बात लिखें... (जैसे: इसके लिए कौन सा उपाय करूँ?)" style="flex:1;box-sizing:border-box;padding:10px;border-radius:10px;border:1.5px solid #d49a3a;font-family:inherit;font-size:14px;background:#fff;resize:vertical;">' + esc(state.draftText) + '</textarea>' +
              '<button type="button" id="aiAskSubmitBtn" class="button button-primary" style="min-height:46px;padding:0 16px;font-size:14px;font-weight:700;white-space:nowrap;"' + (state.isSending ? ' disabled' : '') + '>📤 भेजें</button>' +
            '</div>' +
          '</section>' +
        '</div>';

      var threadEl = container.querySelector('#aiChatThread');
      if (threadEl) threadEl.scrollTop = threadEl.scrollHeight;

      var selEl = container.querySelector('#aiChartSelect');
      if (selEl) {
        selEl.onchange = async function () {
          state.selectedChartId = selEl.value;
          state.selectedChartRecord = null;
          state.chatMessages = [];
          await ensureSelectedChartLoaded();
          render();
        };
      }
      var toneEl = container.querySelector('#aiAstroTone');
      if (toneEl) toneEl.onchange = function () { state.tone = toneEl.value; };
      var qEl = container.querySelector('#aiAstroQuestion');
      if (qEl) {
        qEl.oninput = function () { state.draftText = qEl.value; };
        qEl.onkeydown = function (ev) {
          if (ev.key === 'Enter' && !ev.shiftKey) {
            ev.preventDefault();
            sendChatMessage(qEl.value);
          }
        };
      }

      async function sendChatMessage(rawText) {
        if (state.isSending) return;
        var msgText = String(rawText || state.draftText || '').trim();
        if (!msgText) {
          state.statusMsg = '⚠️ कृपया नीचे बॉक्स में अपना प्रश्न लिखें।';
          render();
          return;
        }
        await maybeAutoSaveTypedKey();
        await ensureSelectedChartLoaded();
        if (!state.selectedChartRecord) {
          state.statusMsg = '⚠️ कृपया पहले ऊपर से कोई सेव कुंडली चुनें (या नई कुंडली बनाएँ)।';
          render();
          return;
        }

        state.draftText = '';
        state.statusMsg = '';
        state.chatMessages.push({ role: 'user', text: msgText });
        state.isSending = true;
        render();

        var systemPrompt = buildHelper1SystemPrompt(state.selectedChartRecord, state.tone);
        var historyPayload = state.chatMessages.filter(function (m) { return !m.isError; }).slice(-12);

        var r;
        try {
          if (gem && typeof gem.callAiChat === 'function') {
            r = await gem.callAiChat(systemPrompt, historyPayload, { provider: state.provider });
          } else if (gem && typeof gem.callAiApi === 'function') {
            var fallbackPrompt = buildHelper1Prompt(state.selectedChartRecord, msgText, state.tone);
            r = await gem.callAiApi([{ text: fallbackPrompt }], { provider: state.provider });
          } else {
            r = { ok: false, messageHi: 'AI मॉड्यूल उपलब्ध नहीं है।' };
          }
        } catch (err) {
          r = { ok: false, messageHi: 'त्रुटि: ' + (err && err.message ? err.message : String(err)) };
        }

        state.isSending = false;
        if (r && r.ok) {
          var provLabel = (r.provider === 'openai' ? 'ChatGPT' : 'Gemini') + (r.model ? (' · ' + r.model) : '');
          state.chatMessages.push({ role: 'assistant', text: r.text, meta: provLabel });
        } else {
          state.chatMessages.push({
            role: 'assistant',
            text: (r && r.messageHi) || 'उत्तर प्राप्त नहीं हुआ। कृपया API Key व इंटरनेट जांचें।',
            meta: state.provider === 'openai' ? 'ChatGPT त्रुटि' : 'Gemini त्रुटि',
            isError: true
          });
        }
        render();
      }

      container.querySelectorAll('[data-ai-quick]').forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-ai-quick');
          var found = QUICK_QUESTIONS.find(function (x) { return x.id === id; });
          if (found) sendChatMessage(found.q);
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
          await maybeAutoSaveTypedKey();
          state.statusMsg = '✅ ' + (state.provider === 'openai' ? 'ChatGPT (OpenAI)' : 'Gemini') + ' API Key सेव हो गई!';
          render();
        };
      }

      var testBtn = container.querySelector('#aiTestKeyBtn');
      if (testBtn) {
        testBtn.onclick = async function () {
          var typed = await maybeAutoSaveTypedKey();
          var provName = state.provider === 'openai' ? 'ChatGPT (OpenAI)' : 'Gemini';
          state.statusMsg = '⏳ ' + provName + ' API कनेक्शन की जाँच हो रही है...';
          render();
          var r = (gem && typeof gem.testConnection === 'function')
            ? await gem.testConnection(typed || undefined, state.provider)
            : { ok: false, messageHi: 'AI मॉड्यूल लोड नहीं है।' };
          state.statusMsg = r && r.ok
            ? ('✅ ' + provName + ' कनेक्शन सफल (' + (r.model || '') + '): ' + r.text)
            : ((r && r.messageHi) || '❌ कनेक्शन विफल');
          render();
        };
      }

      var newChatBtn = container.querySelector('#aiNewChatBtn');
      if (newChatBtn) {
        newChatBtn.onclick = function () {
          state.chatMessages = [];
          state.draftText = '';
          state.statusMsg = '🆕 नई चैट शुरू की गई।';
          render();
        };
      }

      var askBtn = container.querySelector('#aiAskSubmitBtn');
      if (askBtn) {
        askBtn.onclick = function () {
          var cur = container.querySelector('#aiAstroQuestion');
          sendChatMessage(cur ? cur.value : state.draftText);
        };
      }

      var pdfBtn = container.querySelector('#aiSavePdfBtn');
      if (pdfBtn) {
        pdfBtn.onclick = async function () {
          if (!state.chatMessages.length) {
            state.statusMsg = '⚠️ पहले AI से बातचीत शुरू करें, फिर PDF सेव करें।';
            render();
            return;
          }
          await ensureSelectedChartLoaded();
          var pdfHtml = buildAiAnswerPdfHtml(state.selectedChartRecord, 'AI एस्ट्रोलॉजर संवाद', state.chatMessages);
          var fn = 'TSJ90_AI_Chat_' + ((state.selectedChartRecord && state.selectedChartRecord.display_name) || 'Kundli').replace(/[^\w\u0900-\u097F-]+/g, '_') + '.pdf';
          if (win.TsjPdfSaver && typeof win.TsjPdfSaver.saveHtmlAsPdf === 'function') {
            await win.TsjPdfSaver.saveHtmlAsPdf({ html: pdfHtml, defaultFileName: fn, title: 'AI एस्ट्रोलॉजर संवाद' });
          } else if (api && typeof api.generateReportPdf === 'function') {
            await api.generateReportPdf({ html: pdfHtml, defaultFileName: fn });
          }
        };
      }

      var copyBtn = container.querySelector('#aiCopyBtn');
      if (copyBtn) {
        copyBtn.onclick = function () {
          if (!state.chatMessages.length) return;
          try {
            var fullTxt = formatChatAsPlainText(state.chatMessages);
            if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(fullTxt);
            }
            state.statusMsg = '✅ पूरी चैट कॉपी हो गई!';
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
    buildHelper1SystemPrompt: buildHelper1SystemPrompt,
    buildHelper1Prompt: buildHelper1Prompt,
    buildAiAnswerPdfHtml: buildAiAnswerPdfHtml,
    formatChatAsPlainText: formatChatAsPlainText,
    QUICK_QUESTIONS: QUICK_QUESTIONS
  };
});
