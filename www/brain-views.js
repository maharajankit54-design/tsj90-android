(function (global) {
  'use strict';

  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  const EVENT_CATS = [
    { id: 'marriage', hi: 'विवाह / रिश्ता' },
    { id: 'career', hi: 'करियर / नौकरी / व्यापार' },
    { id: 'wealth', hi: 'धन / संपत्ति / वाहन' },
    { id: 'health', hi: 'स्वास्थ्य / दुर्घटना' },
    { id: 'children', hi: 'संतान / शिक्षा' },
    { id: 'legal', hi: 'कानूनी / विवाद / यात्रा' },
    { id: 'general', hi: 'अन्य महत्वपूर्ण घटना' }
  ];

  function renderChecklistPanel(brainData, searchText) {
    const ctx = brainData.context || {};
    const categories = brainData.categories || [];
    const selectedProblems = new Set(ctx.selectedProblems || []);
    const selectedPositives = new Set(ctx.selectedPositives || []);
    const prioritySet = new Set(ctx.priorityProblems || []);
    const q = String(searchText || '').trim().toLowerCase();

    const problemCats = categories.filter(c => c.kind === 'problem');
    const positiveCats = categories.filter(c => c.kind === 'positive');

    const renderCategoryBox = (cat, isPositive) => {
      const filteredItems = q
        ? cat.items.filter(it => it.label_hi.toLowerCase().includes(q) || cat.title_hi.toLowerCase().includes(q))
        : cat.items;
      if (q && !filteredItems.length) return '';

      const checkedCount = cat.items.filter(it => (isPositive ? selectedPositives : selectedProblems).has(it.id)).length;
      const shouldOpen = checkedCount > 0 || Boolean(q);
      const borderCol = isPositive ? 'rgba(46,160,67,.45)' : (checkedCount > 0 ? 'rgba(196,139,40,.6)' : 'var(--line, #D8C39E)');
      const bgCol = isPositive ? 'rgba(46,160,67,.06)' : (checkedCount > 0 ? 'rgba(196,139,40,.07)' : 'var(--panel-2, #FAF6EE)');

      return `
        <details ${shouldOpen ? 'open' : ''} style="border:1px solid ${borderCol};background:${bgCol};border-radius:10px;padding:8px 10px;margin-bottom:8px">
          <summary style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:13px;list-style:none">
            <span>${cat.icon} ${esc(cat.title_hi)}</span>
            <span class="pill-soon" style="font-size:11px;${checkedCount > 0 ? 'background:rgba(196,139,40,.22);font-weight:700' : ''}">
              ${checkedCount > 0 ? `${checkedCount} चुने गए` : `${cat.items.length} विकल्प`}
            </span>
          </summary>
          <div style="display:flex;flex-direction:column;gap:5px;margin-top:9px;padding-top:8px;border-top:1px dashed var(--line, #D8C39E)">
            ${filteredItems.map(it => {
              const checked = (isPositive ? selectedPositives : selectedProblems).has(it.id);
              const isStar = !isPositive && prioritySet.has(it.id);
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 6px;border-radius:6px;background:${checked ? (isPositive ? 'rgba(46,160,67,.12)' : 'rgba(196,139,40,.14)') : 'transparent'}">
                  <label style="display:flex;align-items:flex-start;gap:8px;cursor:pointer;font-size:12.5px;line-height:1.4;flex:1">
                    <input type="checkbox"
                      data-brain-tick="${esc(it.id)}"
                      data-brain-kind="${isPositive ? 'positive' : 'problem'}"
                      ${checked ? 'checked' : ''}
                      style="margin-top:3px;width:15px;height:15px;cursor:pointer">
                    <span>${esc(it.label_hi)}</span>
                  </label>
                  ${!isPositive && checked ? `
                    <button type="button"
                      data-brain-star="${esc(it.id)}"
                      title="मुख्य प्राथमिकता (★) चुनें"
                      style="border:1px solid var(--line, #D8C39E);background:${isStar ? '#C48B28' : 'transparent'};color:${isStar ? '#FFFFFF' : 'var(--muted)'};border-radius:6px;padding:1px 7px;font-size:12px;cursor:pointer;font-weight:700">
                      ${isStar ? '★ मुख्य' : '☆'}
                    </button>` : ''}
                </div>`;
            }).join('')}
          </div>
        </details>`;
    };

    return `
      <section class="surface-card studio-panel">
        <div class="surface-head" style="margin-bottom:8px">
          <div>
            <h3>1. जातक की समस्याएँ व अच्छी बातें (टिक लगाएं — बिना तारीख)</h3>
            <p style="font-size:12px;color:var(--muted)">जिन श्रेणियों में आप टिक लगाएंगे, मस्तिष्क <strong>सिर्फ़ उन्हीं पर</strong> फलादेश निकालेगा। बिना टिक वाले विषयों पर अनावश्यक नहीं बोलेगा।</p>
          </div>
        </div>

        <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap">
          <input id="brainProblemSearch" type="search" value="${esc(searchText || '')}" placeholder="🔍 समस्या खोजें (जैसे: कर्ज, झगड़ा, नौकरी, ओवरथिंकिंग)…" style="flex:1;min-width:200px;padding:7px 10px;border-radius:8px;border:1px solid var(--line, #D8C39E);background:var(--panel, #FFFFFF);color:var(--text);font-size:12.5px">
          <button type="button" class="button button-quiet small" id="clearBrainTicksBtn">सब हटाएं</button>
          <button type="button" class="button button-primary small" id="saveBrainContextBtn">💾 टिक सेव करें व फलादेश निकालें</button>
        </div>

        <div style="max-height:430px;overflow-y:auto;padding-right:4px">
          ${problemCats.map(c => renderCategoryBox(c, false)).join('')}
          <div style="margin-top:10px">
            ${positiveCats.map(c => renderCategoryBox(c, true)).join('')}
          </div>
        </div>

        <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line, #D8C39E)">
          <label class="field">
            <span>जातक का अतिरिक्त प्रश्न / विशेष कहानी (खुद लिखें — हिंदी या अंग्रेज़ी)</span>
            <textarea id="brainQuestion" rows="3" placeholder="जैसे: पिछले 6 महीने से व्यापार में नुकसान है, पार्टनर से विवाद चल रहा है, पूछ रहे हैं कि अलग काम शुरू करें या नहीं...">${esc(ctx.clientQuestion || '')}</textarea>
          </label>
          <div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span style="font-size:12px;color:var(--muted)">
              चुने गए: <strong>${selectedProblems.size} समस्याएँ</strong> · <strong>${selectedPositives.size} अच्छी बातें</strong>${prioritySet.size ? ` · <strong>★ ${prioritySet.size} मुख्य</strong>` : ''}
            </span>
            <button type="button" class="button button-primary" id="saveBrainContextBtnBottom">💾 स्थिति सेव करें व नजरिया बदलें</button>
          </div>
        </div>
      </section>`;
  }

  function renderEventsPanel(brainData) {
    const events = brainData.calibratedEvents || [];
    const cal = brainData.planetCalibration || [];

    return `
      <section class="surface-card studio-panel">
        <div class="surface-head">
          <div>
            <h3>2. जीवन की प्रमुख घटनाएँ (तारीख-वार — Auto MD–AD–PD सत्यापन)</h3>
            <p style="font-size:12px;color:var(--muted)">अतीत की शुभ या कष्टकारी घटना की तारीख डालें — ऐप उस दिन की <strong>महादशा–अंतर्दशा–प्रत्यंतरदशा</strong> खुद निकालकर दिखाएगा कि इस कुंडली में कौन-सा ग्रह वास्तव में कैसा फल दे रहा है।</p>
          </div>
        </div>

        <div class="form-grid two-col" style="gap:8px;margin-top:8px">
          <label class="field"><span>घटना की तारीख *</span><input type="date" id="brainEventDate"></label>
          <label class="field"><span>विषय श्रेणी</span>
            <select id="brainEventCat">
              ${EVENT_CATS.map(c => `<option value="${c.id}">${esc(c.hi)}</option>`).join('')}
            </select>
          </label>
          <label class="field"><span>घटना का प्रभाव</span>
            <select id="brainEventSentiment">
              <option value="good">✅ शुभ / अच्छी घटना (प्रमोशन, विवाह, लाभ)</option>
              <option value="bad">⚠️ अशुभ / कष्टकारी घटना (हानि, रोग, तनाव)</option>
              <option value="neutral">• सामान्य / बदलाव</option>
            </select>
          </label>
          <label class="field"><span>घटना का विवरण *</span><input id="brainEventDesc" placeholder="जैसे: पहली नौकरी लगी, शादी हुई, व्यापार में घाटा…"></label>
        </div>
        <div style="margin-top:8px;text-align:right">
          <button type="button" class="button button-primary small" id="addBrainEventBtn">+ तारीख-वार घटना जोड़ें व दशा निकालें</button>
        </div>

        ${cal.length ? `
          <div style="margin-top:12px;padding:10px 12px;border:1px solid rgba(196,139,40,.45);background:rgba(250,246,238,.85);border-radius:10px">
            <strong style="font-size:12.5px">📊 वास्तविक जीवन से ग्रह सत्यापन (Dasha Calibration):</strong>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
              ${cal.map(p => `
                <span class="pill-soon" style="font-size:11.5px">
                  <strong>${esc(p.nameHi)}</strong>:
                  <span style="color:#1E6B34">✅ ${p.good} शुभ</span> ·
                  <span style="color:#9E2A2B">⚠️ ${p.bad} कष्ट</span>
                </span>`).join('')}
            </div>
          </div>` : ''}

        ${events.length ? `
          <div style="margin-top:12px;display:flex;flex-direction:column;gap:7px">
            ${events.map(ev => {
              const badge = ev.sentiment === 'good'
                ? '<span class="pill-soon" style="background:rgba(46,160,67,.18);color:#1E6B34;font-size:11px">✅ शुभ</span>'
                : ev.sentiment === 'bad'
                  ? '<span class="pill-soon" style="background:rgba(229,83,75,.18);color:#9E2A2B;font-size:11px">⚠️ कष्टकारी</span>'
                  : '<span class="pill-soon" style="font-size:11px">• सामान्य</span>';
              return `
                <div style="padding:9px 11px;border:1px solid var(--line, #D8C39E);border-radius:8px;display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                  <div>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px">
                      <strong>${esc(ev.event_date)}</strong> ${badge}
                      <span class="pill-soon" style="font-size:11px">${esc(ev.category_hi || ev.category)}</span>
                    </div>
                    <div style="font-size:13px;margin-top:3px">${esc(ev.description)}</div>
                    <div style="font-size:12px;color:var(--muted);margin-top:3px">उस दिन की दशा (MD–AD–PD): <strong>${esc(ev.dashaLabelHi)}</strong></div>
                  </div>
                  <button type="button" class="button button-quiet small" data-del-brain-event="${esc(ev.id)}" title="हटाएं">✕</button>
                </div>`;
            }).join('')}
          </div>` : `<div class="empty-state" style="padding:18px;font-size:12.5px;margin-top:10px">अभी कोई तारीख-वार घटना दर्ज नहीं है। ऊपर से 2–3 पुरानी घटनाएँ जोड़ें।</div>`}
      </section>`;
  }

  function renderRulesPanel(customRuleCount) {
    return `
      <section class="surface-card studio-panel">
        <div class="surface-head">
          <div>
            <h3>3. पं. अंकित जी के निजी नियम एवं क्लास JSON इम्पोर्ट</h3>
            <p style="font-size:12px;color:var(--muted)">अभी <strong>38 शास्त्रीय व षोडशवर्ग स्टार्टर नियम</strong> + आपके <strong>${customRuleCount} निजी/क्लास नियम</strong> सक्रिय हैं।</p>
          </div>
          <button type="button" class="button button-primary small" id="importBrainRulesBtn">📥 JSON नियम इम्पोर्ट (Step 2)</button>
        </div>

        <div style="margin-top:12px;padding:12px;border:1px solid var(--line, #D8C39E);border-radius:10px">
          <h4 style="margin:0 0 8px 0;font-size:13.5px">+ अपना व्यक्तिगत अनुभव नियम जोड़ें</h4>
          <div class="form-grid two-col" style="gap:8px">
            <label class="field full-span"><span>नियम का शीर्षक *</span><input id="ruleTitleInput" placeholder="जैसे: सप्तमेश 12वें में — विदेश या ससुराल दूरी"></label>
            <label class="field"><span>विषय श्रेणी</span>
              <select id="ruleCatInput">
                <option value="marriage">विवाह व दांपत्य</option>
                <option value="career">करियर व आजीविका</option>
                <option value="wealth">धन व संपत्ति</option>
                <option value="health">स्वास्थ्य व मन</option>
                <option value="children">परिवार व संतान</option>
                <option value="education">शिक्षा व विदेश</option>
                <option value="legal">कानूनी व गुप्त बाधाएँ</option>
              </select>
            </label>
            <label class="field"><span>स्रोत (ग्रंथ / क्लास / अनुभव)</span><input id="ruleSourceInput" value="पं. अंकित जी (व्यक्तिगत अनुभव)"></label>
            <label class="field"><span>कुंडली / वर्ग चुनें (D1–D60)</span>
              <select id="ruleCondVarga">
                <option value="D1">D1 जन्म कुंडली (लग्न)</option>
                <option value="D2">D2 होरा (धन)</option>
                <option value="D3">D3 द्रेष्काण (पराक्रम)</option>
                <option value="D4">D4 चतुर्थांश (संपत्ति)</option>
                <option value="D7">D7 सप्तांश (संतान)</option>
                <option value="D9">D9 नवांश (विवाह/धर्म)</option>
                <option value="D10">D10 दशांश (करियर)</option>
                <option value="D12">D12 द्वादशांश (माता-पिता)</option>
                <option value="D16">D16 षोडशांश (वाहन/सुख)</option>
                <option value="D20">D20 विंशांश (उपासना)</option>
                <option value="D24">D24 चतुर्विंशांश (शिक्षा)</option>
                <option value="D27">D27 सप्तविंशांश (बल)</option>
                <option value="D30">D30 त्रिशांश (अरिष्ट/स्वास्थ्य)</option>
                <option value="D40">D40 खवेदांश</option>
                <option value="D45">D45 अक्षवेदांश</option>
                <option value="D60">D60 षष्ट्यंश (गूढ़ कर्म)</option>
              </select>
            </label>
            <label class="field"><span>शर्त प्रकार</span>
              <select id="ruleCondType">
                <option value="lord_in">भाव स्वामी किसी भाव में</option>
                <option value="planet_in">ग्रह किसी भाव में</option>
              </select>
            </label>
            <label class="field"><span>भाव स्वामी (1–12) या ग्रह (Su..Ke)</span><input id="ruleCondSubject" placeholder="जैसे: 7 या Sa"></label>
            <label class="field full-span"><span>किस भाव में (कॉमा से, जैसे: 6,8,12)</span><input id="ruleCondHouses" placeholder="जैसे: 6,8,12"></label>
            <label class="field full-span"><span>फलादेश (हिंदी में) *</span><textarea id="rulePredInput" rows="2" placeholder="कंसल्टेशन में बोलने लायक स्पष्ट फलादेश…"></textarea></label>
            <label class="field full-span"><span>सुझाव / उपाय (वैकल्पिक)</span><input id="ruleRemedyInput" placeholder="व्यावहारिक उपाय…"></label>
          </div>
          <div style="margin-top:10px;text-align:right">
            <button type="button" class="button button-primary small" id="saveCustomRuleBtn">💾 नियम सेव करें</button>
          </div>
        </div>
      </section>`;
  }



  function renderBphsShastraSection(brainData) {
    const bp = brainData.bphsShastra;
    if (!bp) return '';
    const rules = bp.rules || [];
    return `
      <details class="surface-card studio-panel" style="margin-top:14px">
        <summary style="cursor:pointer;font-weight:700;font-size:14.5px;display:flex;justify-content:space-between;align-items:center">
          <span>📜 बृहत्पाराशरहोराशास्त्र (अध्याय 1–98 · ${bp.totalRules} प्रमाणित सूत्र)</span>
          <span style="font-size:12px;font-weight:500;color:var(--muted)">संबंधित: ${bp.matchedCount} सूत्र (शीर्ष ${rules.length} प्रदर्शित)</span>
        </summary>
        <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;max-height:420px;overflow-y:auto">
          ${rules.map(r => `
            <div style="padding:10px 12px;border:1px solid var(--line, #D8C39E);border-radius:8px;background:var(--panel-2, #FAF6EE)">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
                <strong style="font-size:13px">${esc(r.titleHi)}</strong>
                <span style="font-size:11px;color:var(--muted)">${esc(r.source)}${r.sensitiveFlag ? ' · ⚠️ संवेदनशील' : ''}</span>
              </div>
              ${r.sanskritRef ? `<div style="font-size:11.5px;color:#8F5B10;margin-top:4px">${esc(r.sanskritRef)}</div>` : ''}
              <div style="font-size:12.5px;margin-top:5px">${esc(r.predictionHi)}</div>
              ${r.sensitiveFlag && r.sensitiveNote ? `<div style="font-size:11.5px;color:#9E2A2B;margin-top:4px">⚠️ परामर्श सावधानी: ${esc(r.sensitiveNote)}</div>` : ''}
              ${r.remedyHi ? `<div style="font-size:12px;color:#1E6B34;margin-top:4px">उपाय: ${esc(r.remedyHi)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </details>`;
  }

  function renderSangyaVicharSection(brainData) {
    const sv = brainData.sangyaVichar;
    if (!sv) return '';
    const insights = sv.insights || [];
    const pushkara = sv.pushkaraPoints || [];
    const d60 = sv.d60Summary || { shubh: 0, krura: 0 };
    const matrix = sv.matrix || {};
    const vargaCols = ['D2','D3','D4','D7','D9','D10','D12','D16','D20','D24','D27','D30','D40','D45','D60'];
    const rowKeys = ['Lg','Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke'].filter(k => matrix[k]);

    const qualityStyle = (q) => {
      if (q === 'उत्तम' || q === 'शुभ') return 'background:rgba(46,160,67,.18);color:#1E6B34';
      if (q === 'क्रूर') return 'background:rgba(229,83,75,.18);color:#9E2A2B';
      return 'background:rgba(196,139,40,.18);color:#8F5B10';
    };

    return `
      <section class="surface-card studio-panel">
        <div class="surface-head">
          <div>
            <h3>🕉️ संज्ञा विचार — षोडशवर्ग देवता फल (${insights.length})</h3>
            <p style="font-size:12px;color:var(--muted)">ग्रंथ आधार: <strong>${esc(sv.sourceBook || 'संज्ञा विचार (कृष्ण कुमार)')}</strong></p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <span class="pill-soon" style="font-size:11px;background:rgba(46,160,67,.16);color:#1E6B34">D60 शुभ: ${d60.shubh}</span>
            <span class="pill-soon" style="font-size:11px;background:rgba(229,83,75,.16);color:#9E2A2B">D60 क्रूर: ${d60.krura}</span>
          </div>
        </div>

        ${pushkara.length ? `
          <div style="margin-top:8px;padding:8px 10px;border:1px solid rgba(196,139,40,.6);background:rgba(196,139,40,.09);border-radius:8px;font-size:12px">
            <strong>★ विशेष पुष्कर बल:</strong>
            ${pushkara.map(p => `<span class="pill-soon" style="font-size:11.5px;margin-left:4px;background:rgba(196,139,40,.24);font-weight:700">${esc(p.nameHi)} (${esc(p.type)})</span>`).join('')}
          </div>` : ''}

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
          ${insights.length ? insights.map(it => `
            <article style="padding:8px 10px;border:1px solid var(--line, #D8C39E);border-radius:8px">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <strong style="font-size:13px">${esc(it.vargaTitleHi)} · ${esc(it.subjectLabel)} → ${esc(it.sangyaName)}</strong>
                <div style="display:flex;gap:5px;flex-wrap:wrap">
                  <span class="pill-soon" style="font-size:11px">${esc(it.categoryHi)}</span>
                  <span class="pill-soon" style="font-size:11px;font-weight:700;${qualityStyle(it.quality)}">${esc(it.quality)}</span>
                </div>
              </div>
              <p style="margin:4px 0 0 0;font-size:12.5px;line-height:1.48;color:var(--text)">${esc(it.note)}</p>
            </article>
          `).join('') : `<div class="empty-state" style="padding:14px;font-size:12px">चयनित श्रेणी के अनुसार संज्ञा फल उपलब्ध नहीं है।</div>`}
        </div>

        ${rowKeys.length ? `
          <details style="margin-top:12px;border-top:1px dashed var(--line, #D8C39E);padding-top:8px">
            <summary style="cursor:pointer;font-size:12.5px;font-weight:700">📜 संपूर्ण 15-वर्ग संज्ञा तालिका (D2 से D60 — लग्न व सभी 9 ग्रह)</summary>
            <div style="overflow-x:auto;margin-top:8px">
              <table class="data-table" style="font-size:11.5px;min-width:1150px">
                <thead>
                  <tr>
                    <th>ग्रह</th>
                    ${vargaCols.map(vc => `<th>${vc}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${rowKeys.map(k => {
                    const r = matrix[k];
                    return `
                      <tr>
                        <td><strong>${esc(r.nameHi)}</strong></td>
                        ${vargaCols.map(vc => {
                          const s = r.sangyas?.[vc];
                          const color = s?.quality === 'क्रूर' ? 'color:#9E2A2B' : (s?.quality === 'उत्तम' ? 'color:#1E6B34;font-weight:700' : '');
                          return `<td style="${color}" title="${esc(s?.note || '')}">${esc(s?.name || '—')}</td>`;
                        }).join('')}
                      </tr>`;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </details>` : ''}
      </section>`;
  }

  function renderBrainTab(rec, brainData, customRuleCount = 0, activeSubTab = 'problems', searchText = '') {
    if (!brainData) {
      return `
        <section class="surface-card studio-panel">
          <div class="surface-head"><div><h2>🧠 परामर्श मस्तिष्क (Consultation Brain)</h2><p>संदर्भ-सचेत व घटना-आधारित फलादेश लोड हो रहा है…</p></div></div>
          <div class="empty-state" style="padding:32px">विश्लेषण तैयार हो रहा है…</div>
        </section>`;
    }

    const ctx = brainData.context || {};
    const matched = brainData.matched || [];
    const suppressed = brainData.suppressed || [];
    const events = brainData.calibratedEvents || [];
    const probCount = (ctx.selectedProblems || []).length;
    const posCount = (ctx.selectedPositives || []).length;

    const subTabsHtml = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <button type="button" class="button ${activeSubTab === 'problems' ? 'button-primary' : 'button-quiet'} small" data-brain-subtab="problems">
          ☑ समस्याएँ व अच्छी बातें (${probCount}${posCount ? ` + ${posCount}★` : ''})
        </button>
        <button type="button" class="button ${activeSubTab === 'events' ? 'button-primary' : 'button-quiet'} small" data-brain-subtab="events">
          📅 तारीख-वार घटनाएँ व दशा (${events.length})
        </button>
        <button type="button" class="button ${activeSubTab === 'rules' ? 'button-primary' : 'button-quiet'} small" data-brain-subtab="rules">
          📚 मेरे नियम व JSON इम्पोर्ट (${customRuleCount})
        </button>
      </div>`;

    const leftPanelHtml = activeSubTab === 'events'
      ? renderEventsPanel(brainData)
      : activeSubTab === 'rules'
        ? renderRulesPanel(customRuleCount)
        : renderChecklistPanel(brainData, searchText);

    return `
      <div style="display:flex;flex-direction:column;gap:10px">
        ${subTabsHtml}
        <div class="two-col-grid" style="align-items:start;gap:14px">
          <div>${leftPanelHtml}</div>

          <!-- RIGHT: LIVE CONSULTATION BRIEF + FOCUSED RULES -->
          <div style="display:flex;flex-direction:column;gap:12px">
            <section class="surface-card studio-panel">
              <div class="surface-head">
                <div>
                  <h3>परामर्श ब्रीफ (बोलने के लिए तैयार)</h3>
                  <p style="font-size:12px;color:var(--muted)">
                    वर्तमान दशा: <strong>${esc(brainData.currentDasha?.labelHi || '—')}</strong> ·
                    ${ctx.strictTickMode
                      ? `<span style="color:#7A1E1E;font-weight:700">फोकस मोड: सिर्फ़ चुनी गई ${probCount} समस्याओं पर</span>`
                      : 'समग्र कुंडली मोड'}
                  </p>
                </div>
                <button type="button" class="button button-primary small" id="copyBrainBriefBtn">📋 ब्रीफ कॉपी करें</button>
              </div>
              ${(brainData.vargaHighlights || []).length ? `
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">
                  ${brainData.vargaHighlights.map(vh => `
                    <span class="pill-soon" style="font-size:11.5px">
                      <strong>${esc(vh.labelHi)}:</strong> लग्न ${esc(vh.lagnaHi)} · प्रमुख ${esc(vh.keyLordHi)}
                    </span>`).join('')}
                </div>` : ''}
              <pre id="brainBriefOutput" style="white-space:pre-wrap;font-family:inherit;font-size:12.5px;line-height:1.58;background:var(--panel-2, #FAF6EE);border:1px solid var(--line, #D8C39E);border-radius:8px;padding:12px;max-height:290px;overflow:auto;margin-top:8px">${esc(brainData.briefText || '')}</pre>
            </section>

            <section class="surface-card studio-panel">
              <div class="surface-head">
                <div>
                  <h3>सक्रिय सूत्र एवं फलादेश (${matched.length})</h3>
                  <p style="font-size:12px;color:var(--muted)">
                    ${ctx.strictTickMode
                      ? `अप्रासंगिक श्रेणियों के ${brainData.skippedByTickCount || 0} नियम बाहर रखे गए`
                      : `कुल ${brainData.totalRulesChecked || 0} नियमों में से लागू सूत्र`}
                  </p>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:9px;margin-top:8px">
                ${matched.length ? matched.map(m => `
                  <article style="padding:10px 12px;border:1px solid ${m.hasPriority ? 'rgba(196,139,40,.8)' : (m.dashaActive ? 'rgba(196,139,40,.65)' : 'var(--line, #D8C39E)')};border-radius:9px;background:${m.hasPriority ? 'rgba(196,139,40,.08)' : 'transparent'}">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap">
                      <strong style="font-size:13.5px">${esc(m.title_hi)}</strong>
                      <div style="display:flex;gap:5px;flex-wrap:wrap">
                        <span class="pill-soon" style="font-size:11px">${esc(m.category_hi)}</span>
                        ${m.hasPriority ? '<span class="pill-soon" style="font-size:11px;background:rgba(196,139,40,.28);font-weight:700">★ मुख्य</span>' : ''}
                        ${m.dashaActive ? '<span class="pill-soon" style="font-size:11px;background:rgba(46,160,67,.2);color:#1E6B34">दशा सक्रिय</span>' : ''}
                        ${m.isMitigated ? '<span class="pill-soon" style="font-size:11px">भंग/मध्यम</span>' : ''}
                      </div>
                    </div>
                    <p style="margin:6px 0 4px 0;font-size:13px;line-height:1.5">${esc(m.prediction_hi)}</p>
                    ${m.remedy_hi ? `<p style="margin:4px 0;font-size:12px;color:var(--muted)"><strong>सुझाव/उपाय:</strong> ${esc(m.remedy_hi)}</p>` : ''}
                    <div style="font-size:11px;color:var(--muted);margin-top:4px">स्रोत: ${esc(m.source)}</div>
                  </article>
                `).join('') : `<div class="empty-state" style="padding:20px;font-size:12.5px">चुनी गई श्रेणी के लिए अभी कोई विशेष दोष/योग नहीं मिला। (स्टेप 2 में क्लास नियम जोड़ते ही यहाँ और गहरे सूत्र दिखेंगे।)</div>`}
              </div>

              ${suppressed.length ? `
                <details style="margin-top:12px;border-top:1px dashed var(--line, #D8C39E);padding-top:8px">
                  <summary style="cursor:pointer;font-size:12.5px;color:var(--muted)">संदर्भ / अच्छी बातों के कारण दबाए गए नियम (${suppressed.length})</summary>
                  <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
                    ${suppressed.map(s => `
                      <div style="font-size:12px;padding:6px 8px;border:1px solid var(--line, #D8C39E);border-radius:6px;opacity:.85">
                        <strong>${esc(s.title_hi)}</strong> — ${esc(s.reason_hi)}
                      </div>`).join('')}
                  </div>
                </details>` : ''}
            </section>
            ${renderSangyaVicharSection(brainData)}
            ${renderBphsShastraSection(brainData)}
          </div>
        </div>
      </div>`;
  }



  function renderNichodBanner(brainData) {
    const n = brainData?.nichod;
    if (!n) return '';
    const p = n.pillars || {};
    return `
      <section class="surface-card studio-panel" style="margin-bottom:14px;border:1.5px solid rgba(196,139,40,.55);background:linear-gradient(135deg,rgba(196,139,40,.08),rgba(122,30,30,.04))">
        <div class="surface-head" style="flex-wrap:wrap;gap:8px">
          <div>
            <h3>🌟 इस कुंडली का ज्योतिषीय निचोड़ (कंसल्टेशन सार)</h3>
            <p style="font-size:12px;color:var(--muted)">लग्न, चन्द्र, सक्रिय दशा, अष्टकवर्ग, षोडशवर्ग संज्ञा व BPHS + फलदीपिका का संयुक्त निष्कर्ष</p>
          </div>
          <span class="badge" style="background:rgba(196,139,40,.2);color:#7A1E1E">बोलने लायक तैयार निचोड़</span>
        </div>

        <div class="form-grid four-col" style="gap:8px;margin-top:10px">
          <div style="padding:9px 11px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
            <div style="color:var(--muted);font-size:11px">लग्न व लग्नेश</div>
            <strong>${esc(p.lagnaHi)} · ${esc(p.lagneshHi)} (${p.lagneshHouse}वाँ, ${esc(p.lagneshDig)})</strong>
          </div>
          <div style="padding:9px 11px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
            <div style="color:var(--muted);font-size:11px">चन्द्र स्थिति</div>
            <strong>${esc(p.moonSignHi)} (${p.moonHouse}वाँ, ${esc(p.moonDig)})</strong>
          </div>
          <div style="padding:9px 11px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
            <div style="color:var(--muted);font-size:11px">सक्रिय दशा (MD/AD/PD)</div>
            <strong>${esc(p.dashaLabel)}</strong>
          </div>
          <div style="padding:9px 11px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
            <div style="color:var(--muted);font-size:11px">संज्ञा व पुष्कर बल</div>
            <strong>D60 शुभ: ${p.d60Shubh} · पुष्कर: ${p.pushkaraCount}</strong>
          </div>
        </div>

        <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px">
          <div style="padding:10px 12px;border:1px solid var(--line, #D8C39E);border-radius:8px">
            <strong style="font-size:12.5px;color:#7A1E1E">1. मुख्य निष्कर्ष (क्या बोलना है)</strong>
            <ul style="margin:6px 0 0 16px;padding:0;font-size:12.5px;line-height:1.55">
              ${(n.executiveLines || []).map(l => `<li style="margin-bottom:4px">${esc(l)}</li>`).join('')}
            </ul>
          </div>
          <div style="padding:10px 12px;border:1px solid var(--line, #D8C39E);border-radius:8px">
            <strong style="font-size:12.5px;color:#1E6B34">2. मजबूत पक्ष व सुरक्षा कवच</strong>
            <ul style="margin:6px 0 0 16px;padding:0;font-size:12.5px;line-height:1.55">
              ${(n.strengths || []).length ? n.strengths.map(l => `<li style="margin-bottom:4px">${esc(l)}</li>`).join('') : '<li>सामान्य ग्रह बल संतुलित है।</li>'}
            </ul>
          </div>
          <div style="padding:10px 12px;border:1px solid var(--line, #D8C39E);border-radius:8px">
            <strong style="font-size:12.5px;color:#9E2A2B">3. सावधानी / परीक्षा क्षेत्र</strong>
            <ul style="margin:6px 0 0 16px;padding:0;font-size:12.5px;line-height:1.55">
              ${(n.cautions || []).length ? n.cautions.map(l => `<li style="margin-bottom:4px">${esc(l)}</li>`).join('') : '<li>वर्तमान सक्रिय बिंदुओं में कोई बड़ा अवरोध नहीं दिखता।</li>'}
            </ul>
          </div>
          <div style="padding:10px 12px;border:1px solid var(--line, #D8C39E);border-radius:8px">
            <strong style="font-size:12.5px;color:#B34D0D">4. सटीक शास्त्रीय उपाय</strong>
            <ul style="margin:6px 0 0 16px;padding:0;font-size:12.5px;line-height:1.55">
              ${(n.remedies || []).map(l => `<li style="margin-bottom:4px">${esc(l)}</li>`).join('')}
            </ul>
          </div>
        </div>

        ${(n.houseWiseFalit || []).length ? `
          <details style="margin-top:10px">
            <summary style="cursor:pointer;font-size:12.5px;font-weight:600;color:#1E6B34">🏠 द्वादश भाव सम्पूर्ण फलित (भाव 1 से 12 तक)</summary>
            <div style="margin-top:8px;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px">
              ${n.houseWiseFalit.map(h => `
                <div style="padding:8px 10px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
                  <strong>भाव ${h.house} (${esc(h.signHi)}) — ${esc(h.theme)}</strong>
                  <div style="margin-top:3px;line-height:1.45">${esc(h.verdict)}</div>
                </div>
              `).join('')}
            </div>
          </details>
        ` : ''}
        ${(n.allMatchedSutras || []).length ? `
          <details open style="margin-top:10px">
            <summary style="cursor:pointer;font-size:13px;font-weight:700;color:#1E6B34">✅ इस कुंडली पर सीधे लागू होने वाले सभी सूत्र — लाइन बाय लाइन (${n.allMatchedSutras.length} सूत्र मिले)</summary>
            <div style="margin-top:8px;max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:6px">
              ${n.allMatchedSutras.map((r, idx) => `
                <div style="padding:8px 10px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
                  <div><strong>${idx + 1}. ${esc(r.titleHi)}</strong> <span style="color:var(--muted)">[${esc(r.bookNameHi)} · ${esc(r.matchReason || r.source)}]</span></div>
                  ${r.chartContext ? `<div style="margin-top:3px;color:#B34D0D"><strong>🔎 इस कुंडली में स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
                  <div style="margin-top:3px;line-height:1.45">${esc(r.predictionHi)}</div>
                  ${r.remedyHi ? `<div style="margin-top:3px;color:#1E6B34">उपाय: ${esc(r.remedyHi)}</div>` : ''}
                </div>
              `).join('')}
            </div>
          </details>
        ` : ''}
        ${(n.gurujiHighlights || []).length ? `
          <details open style="margin-top:10px">
            <summary style="cursor:pointer;font-size:12.5px;font-weight:600;color:#B34D0D">🎙️ इस कुंडली पर लागू अंकित जी फलित पाठ (लग्न-ग्रह-भाव सूत्र) (${n.gurujiHighlights.length})</summary>
            <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
              ${n.gurujiHighlights.map(r => `
                <div style="padding:8px 10px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
                  <strong>${esc(r.titleHi)}</strong> <span style="color:var(--muted)">(${esc(r.lagna)}${r.planet ? ' · ' + esc(r.planet) : ''}${r.house ? ' · भाव ' + esc(r.house) : ''})</span>
                  <div style="margin-top:3px">${esc(r.predictionHi)}</div>
                </div>
              `).join('')}
            </div>
          </details>
        ` : ''}
        ${(n.classicalHighlights || []).length ? `
          <details style="margin-top:10px">
            <summary style="cursor:pointer;font-size:12.5px;font-weight:600;color:#7A1E1E">📖 इस कुंडली पर लागू प्रमुख शास्त्रीय सूत्र (${n.classicalHighlights.length})</summary>
            <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">
              ${n.classicalHighlights.map(r => `
                <div style="padding:8px 10px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
                  <strong>${esc(r.titleHi)}</strong> <span style="color:var(--muted)">([${esc(r.bookNameHi)}] ${esc(r.source)})</span>
                  <div style="margin-top:3px">${esc(r.predictionHi)}</div>
                </div>
              `).join('')}
            </div>
          </details>
        ` : ''}
      </section>`;
  }

  function renderFaladeshTab(rec, bphsCatalog, brainData, filters = {}) {
    if (!bphsCatalog) {
      return `<div class="surface-card studio-panel"><div class="loading-state"><div class="loader"></div><span>शास्त्रीय फलादेश (बृहत्पाराशरहोराशास्त्र + फलदीपिका) लोड हो रहा है…</span></div></div>`;
    }
    const bookFilter = filters.book || 'ALL';
    const adhyayFilter = filters.adhyay || 'ALL';
    const catFilter = filters.category || 'ALL';
    const query = String(filters.search || '').trim().toLowerCase();
    const onlyTicked = Boolean(filters.onlyTicked);

    const chaptersAll = bphsCatalog.chapters || [];
    const chapters = bookFilter === 'ALL' ? chaptersAll : chaptersAll.filter(ch => ch.book_id === bookFilter);
    const allRules = bphsCatalog.rules || [];

    const tickedCats = new Set();
    if (onlyTicked && brainData && Array.isArray(brainData.tickedCategories)) {
      brainData.tickedCategories.forEach(c => tickedCats.add(c));
    }

    const filtered = allRules.filter(r => {
      if (bookFilter !== 'ALL' && r.bookId !== bookFilter) return false;
      if (adhyayFilter !== 'ALL' && `${r.bookId}:${r.adhyay}` !== String(adhyayFilter)) return false;
      if (catFilter !== 'ALL' && r.category !== catFilter) return false;
      if (onlyTicked && tickedCats.size > 0 && !tickedCats.has(r.category)) return false;
      if (query) {
        const synMap = {
          '1':['लग्न','तनु','प्रथम','1ला','1वाँ'],'2':['धन','कुटुम्ब','द्वितीय','2रा'],'3':['पराक्रम','भाई','तृतीय','3रा'],
          '4':['सुख','माता','भूमि','मकान','वाहन','चतुर्थ','4था'],'5':['पुत्र','संतान','सन्तान','सन्तति','विद्या','पंचम','पञ्चम','5वाँ','5वें'],
          '6':['रोग','शत्रु','ऋण','कर्ज','षष्ठ','6ठा'],'7':['विवाह','दांपत्य','कलत्र','पत्नी','पति','सप्तम','7वाँ','7वें'],
          '8':['आयु','मृत्यु','अरिष्ट','अष्टम','8वाँ'],'9':['भाग्य','धर्म','पिता','नवम','9वाँ'],'10':['कर्म','करियर','राज्य','राजयोग','दशम','10वाँ'],
          '11':['लाभ','आय','एकादश','11वाँ'],'12':['व्यय','खर्च','विदेश','मोक्ष','द्वादश','12वाँ'],
          'पुत्र':['पुत्र','संतान','सन्तान','सन्तति','पंचम','पञ्चम','5वाँ','5वें'],
          'संतान':['पुत्र','संतान','सन्तान','सन्तति','पंचम','पञ्चम','5वाँ','5वें'],
          'विवाह':['विवाह','दांपत्य','कलत्र','पत्नी','पति','सप्तम','7वाँ','7वें']
        };
        const terms = [query];
        for (const [k, arr] of Object.entries(synMap)) {
          if (query === k || arr.includes(query)) arr.forEach(w => { if (!terms.includes(w)) terms.push(w); });
        }
        const hay = `${r.bookNameHi} ${r.titleHi} ${r.sanskritRef} ${r.conditionLogic} ${r.predictionHi} ${r.remedyHi} ${r.source} ${r.lagna || ''} ${r.planet || ''} ${r.house || ''}`.toLowerCase();
        if (!terms.some(t => hay.includes(t))) return false;
      }
      return true;
    });

    const catOptions = [
      ['ALL', 'सभी विषय श्रेणियाँ'],
      ['marriage', 'विवाह व दांपत्य'],
      ['wealth', 'धन, वैभव व दान'],
      ['career', 'करियर, कर्म व राजयोग'],
      ['health', 'स्वास्थ्य, आयु व अरिष्ट'],
      ['children', 'संतान सुख'],
      ['education', 'शिक्षा, दर्शन व आध्यात्म'],
      ['legal', 'कानूनी, शत्रु व विवाद'],
      ['dasha', 'दशा एवं अंतर्दशा फल'],
      ['gochar', 'गोचर फल'],
      ['prashna', 'प्रश्न शास्त्र'],
      ['remedy', 'शांति, दोष व उपाय'],
      ['personality', 'सामुद्रिक व अंग लक्षण'],
      ['general', 'अन्य / सामान्य सूत्र']
    ];

    const shown = filtered.slice(0, 60);

    return `
      ${renderNichodBanner(brainData)}
      <div class="surface-card studio-panel">
        <div class="surface-head" style="flex-wrap:wrap;gap:10px">
          <div>
            <h3>📜 शास्त्रीय फलादेश — BPHS (98) + फलदीपिका (28) + अंकित जी पाठ</h3>
            <p style="font-size:12px;color:var(--muted)">
              कुल <strong>${bphsCatalog.totalChapters} अध्याय</strong> · <strong>${bphsCatalog.totalRules} प्रमाणित सूत्र</strong> (BPHS: ${bphsCatalog.bphsCount || 634} · फलदीपिका: ${bphsCatalog.phalaCount || 861} · अंकित जी: ${bphsCatalog.gurujiCount || 656}) · प्रदर्शित: <strong>${filtered.length}</strong>
            </p>
          </div>
          ${rec ? `<span class="badge" style="font-size:11.5px">सक्रिय कुंडली: ${esc(rec.display_name)}</span>` : ''}
        </div>

        <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">
          ${[
            ['', 'सभी'], ['1', '1. तनु'], ['2', '2. धन'], ['3', '3. पराक्रम'], ['4', '4. सुख/मकान'],
            ['5', '5. पुत्र/विद्या'], ['6', '6. रोग/शत्रु'], ['7', '7. विवाह'], ['8', '8. आयु'],
            ['9', '9. भाग्य'], ['10', '10. करियर'], ['11', '11. लाभ'], ['12', '12. व्यय/विदेश']
          ].map(([hq, lbl]) => `<button type="button" class="button small faladesh-house-pill" data-house-q="${esc(hq)}" style="${String(filters.search || '') === hq && hq ? 'background:var(--gold, #7A1E1E);color:#fff' : ''}">${esc(lbl)}</button>`).join('')}
        </div>
        <div class="form-grid two-col" style="gap:10px;margin-top:10px">
          <label class="field">
            <span>ग्रन्थ चुनें</span>
            <select id="faladeshBookSelect">
              <option value="ALL"${bookFilter === 'ALL' ? ' selected' : ''}>सभी ग्रन्थ व गुरुजी पाठ (${bphsCatalog.totalRules} सूत्र)</option>
              <option value="BPHS"${bookFilter === 'BPHS' ? ' selected' : ''}>बृहत्पाराशरहोराशास्त्र (98 अध्याय · ${bphsCatalog.bphsCount || 634} सूत्र)</option>
              <option value="PHALADEEPIKA"${bookFilter === 'PHALADEEPIKA' ? ' selected' : ''}>फलदीपिका (28 अध्याय · ${bphsCatalog.phalaCount || 861} सूत्र)</option>
              <option value="GURUJI"${bookFilter === 'GURUJI' ? ' selected' : ''}>अंकित जी फलित पाठ (${bphsCatalog.gurujiCount || 656} सूत्र)</option>
            </select>
          </label>
          <label class="field">
            <span>अध्याय चुनें</span>
            <select id="faladeshAdhyaySelect">
              <option value="ALL"${adhyayFilter === 'ALL' ? ' selected' : ''}>सभी अध्याय (${chapters.length})</option>
              ${chapters.map(ch => `<option value="${ch.book_id}:${ch.adhyay}"${String(adhyayFilter) === `${ch.book_id}:${ch.adhyay}` ? ' selected' : ''}>[${ch.book_id === 'PHALADEEPIKA' ? 'फलदीपिका' : (ch.book_id === 'GURUJI' ? 'गुरुजी' : 'BPHS')}] अ. ${ch.adhyay}: ${esc(ch.name_sa)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>विषय श्रेणी</span>
            <select id="faladeshCatSelect">
              ${catOptions.map(([val, lbl]) => `<option value="${val}"${catFilter === val ? ' selected' : ''}>${esc(lbl)}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            <span>श्लोक / शब्द खोजें</span>
            <input id="faladeshSearchInput" value="${esc(filters.search || '')}" placeholder="जैसे: सप्तमेश, राजयोग, गोचर, दशा, गण्डान्त…">
          </label>
        </div>

        <div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
          <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;cursor:pointer">
            <input type="checkbox" id="faladeshOnlyTickedChk"${onlyTicked ? ' checked' : ''}>
            <span>केवल परामर्श मस्तिष्क में टिक की गई श्रेणियाँ दिखाएँ</span>
          </label>
          ${filtered.length > 60 ? `<span style="font-size:11.5px;color:var(--muted)">तेज़ प्रदर्शन के लिए शीर्ष 60 सूत्र दिखाए जा रहे हैं — सटीक देखने हेतु ग्रन्थ, अध्याय या खोज फ़िल्टर चुनें।</span>` : ''}
        </div>

        <div style="margin-top:14px;display:flex;flex-direction:column;gap:10px">
          ${shown.length === 0 ? `<div style="padding:18px;text-align:center;color:var(--muted)">इस फ़िल्टर के लिए कोई सूत्र नहीं मिला।</div>` : shown.map(r => `
            <div style="padding:12px 14px;border:1px solid var(--line, #D8C39E);border-radius:10px;background:var(--panel-2, #FAF6EE)">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap">
                <strong style="font-size:13.5px">${esc(r.titleHi)}</strong>
                <span style="font-size:11.5px;color:var(--muted)">[${esc(r.bookNameHi)}] ${esc(r.source)}${r.sensitiveFlag ? ' · ⚠️ संवेदनशील' : ''}</span>
              </div>
              ${r.sanskritRef ? `<div style="font-size:12px;color:#8F5B10;margin-top:5px">${esc(r.sanskritRef)}</div>` : ''}
              ${r.conditionLogic ? `<div style="font-size:12px;color:var(--muted);margin-top:5px"><strong>योग/शर्त:</strong> ${esc(r.conditionLogic)}</div>` : ''}
              ${r.chartContext ? `<div style="font-size:12px;color:#B34D0D;margin-top:5px;padding:5px 8px;border-left:2.5px solid #B34D0D;background:rgba(217,107,22,.08);border-radius:4px"><strong>🔎 इस कुंडली में स्थिति:</strong> ${esc(r.chartContext)}</div>` : ''}
              <div style="font-size:13px;margin-top:6px;line-height:1.5">${esc(r.predictionHi)}</div>
              ${r.sensitiveFlag && r.sensitiveNote ? `<div style="font-size:11.5px;color:#9E2A2B;margin-top:5px">⚠️ परामर्श सावधानी: ${esc(r.sensitiveNote)}</div>` : ''}
              ${r.remedyHi ? `<div style="font-size:12px;color:#1E6B34;margin-top:5px"><strong>उपाय:</strong> ${esc(r.remedyHi)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>`;
  }


  function renderParasharaCockpitTab(rec, chart, brainData, helpers = {}) {
    if (!chart) return '<div class="empty-state">कुंडली गणना उपलब्ध नहीं है।</div>';
    const d1Svg = helpers.renderNorthIndianSvg ? helpers.renderNorthIndianSvg(helpers.buildD1HouseData(chart), true) : '';
    const d9Svg = helpers.renderNorthIndianSvg ? helpers.renderNorthIndianSvg(helpers.buildVargaHouseData(chart, 'D9'), false) : '';
    const pHi = { Lg:'लग्न', Su:'सूर्य', Mo:'चन्द्र', Ma:'मंगल', Me:'बुध', Ju:'गुरु', Ve:'शुक्र', Sa:'शनि', Ra:'राहु', Ke:'केतु' };
    const rHi = ['','मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुंभ','मीन'];
    const rows = [];
    if (chart.lagna) rows.push({ code:'Lg', name:'लग्न', sign: chart.lagna.signHi || rHi[chart.lagna.signNum] || '—', deg: chart.lagna.dms || chart.lagna.degInSignStr || '—', nak: chart.lagna.nakshatraHi || chart.lagna.nakshatraName || '—', pada: chart.lagna.pada || '' });
    for (const c of ['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke']) {
      const p = chart.planets?.[c];
      if (!p) continue;
      const isRetro = Boolean(p.retrograde || p.isRetrograde);
      rows.push({ code:c, name: pHi[c] + (isRetro ? ' (व)' : ''), sign: p.signHi || rHi[p.signNum] || '—', deg: p.dms || p.degInSignStr || '—', nak: p.nakshatraHi || p.nakshatraName || '—', pada: p.pada || '' });
    }
    const sav = chart.ashtakavarga?.savByHouse || [];
    const n = brainData?.nichod;
    const matched = n?.allMatchedSutras || [];
    return `
      <div class="surface-card studio-panel" style="margin-bottom:12px">
        <div class="surface-head" style="margin-bottom:8px">
          <div>
            <h3>⚡ पाराशर कॉकपिट (एक-नज़र पूर्ण कुंडली व फलित)</h3>
            <p style="font-size:12px;color:var(--muted)">लग्न (D1) + नवमांश (D9) + ग्रह स्पष्ट + सक्रिय दशा + सर्वाष्टकवर्ग + कुंडली-लागू सूत्र एक ही स्क्रीन पर</p>
          </div>
          ${n?.pillars?.dashaLabel ? `<span class="badge" style="background:rgba(196,139,40,.2);color:#7A1E1E">दशा: ${esc(n.pillars.dashaLabel)}</span>` : ''}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;align-items:start">
          <div style="border:1px solid var(--line, #D8C39E);border-radius:10px;padding:10px;text-align:center">
            <strong style="font-size:12.5px">लग्न कुंडली (D1)</strong>
            <div style="margin-top:6px">${d1Svg}</div>
          </div>
          <div style="border:1px solid var(--line, #D8C39E);border-radius:10px;padding:10px;text-align:center">
            <strong style="font-size:12.5px">नवमांश कुंडली (D9)</strong>
            <div style="margin-top:6px">${d9Svg}</div>
          </div>
          <div style="border:1px solid var(--line, #D8C39E);border-radius:10px;padding:10px;overflow-x:auto">
            <strong style="font-size:12.5px">ग्रह स्पष्ट तालिका</strong>
            <table style="width:100%;font-size:11.5px;border-collapse:collapse;margin-top:6px">
              <thead><tr style="border-bottom:1px solid var(--line, #D8C39E);text-align:left"><th>ग्रह</th><th>राशि</th><th>अंश</th><th>नक्षत्र</th></tr></thead>
              <tbody>
                ${rows.map(r => `<tr style="border-bottom:1px solid var(--line, #D8C39E)"><td><strong>${esc(r.name)}</strong></td><td>${esc(r.sign)}</td><td>${esc(r.deg)}</td><td>${esc(r.nak)}-${r.pada}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
        ${sav.length ? `
          <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">
            <strong style="font-size:12px;margin-right:4px">अष्टकवर्ग (SAV):</strong>
            ${sav.map(h => { const pts = Number(h.bindus ?? h.points ?? 0); return `<span style="padding:3px 8px;border-radius:6px;font-size:11.5px;border:1px solid var(--line, #D8C39E);${pts >= 30 ? 'color:#1E6B34;border-color:#1E6B34' : (pts <= 24 ? 'color:#9E2A2B' : '')}">भा.${h.house}: <strong>${pts}</strong></span>`; }).join('')}
          </div>` : ''}
        ${matched.length ? `
          <div style="margin-top:12px;border-top:1px solid var(--line, #D8C39E);padding-top:10px">
            <strong style="font-size:13px;color:#1E6B34">✅ इस कुंडली पर लागू मुख्य सूत्र (${matched.length} में से शीर्ष 8):</strong>
            <div style="margin-top:6px;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:8px">
              ${matched.slice(0, 8).map(r => `
                <div style="padding:8px 10px;border:1px solid var(--line, #D8C39E);border-radius:8px;font-size:12px">
                  <strong>${esc(r.titleHi)}</strong> <span style="color:var(--muted)">(${esc(r.matchReason)})</span>
                  <div style="margin-top:3px">${esc(r.predictionHi)}</div>
                </div>
              `).join('')}
            </div>
          </div>` : ''}
      </div>`;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { renderBrainTab, renderFaladeshTab, renderParasharaCockpitTab };
  }
  global.BrainViews = { renderBrainTab, renderFaladeshTab, renderParasharaCockpitTab };
})(typeof window !== 'undefined' ? window : globalThis);
