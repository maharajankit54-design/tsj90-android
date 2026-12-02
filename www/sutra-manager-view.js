'use strict';

/**
 * Shree Ji Jyotish Kendra — Unified 21-Field Sutra Catalog Manager UI
 * Attached to `window.SutraManagerView` (and `module.exports` in CommonJS).
 *
 * Exports:
 *  - renderSutraManagerView({ sutras, totalCount, query, sourceFilter, statusFilter, verifyFilter, selectedId, showNewForm })
 *  - bindSutraManagerEvents(container, opts)
 */

(function attachSutraManagerView(global) {
  const MAX_VISIBLE_ITEMS = 120;

  const SOURCE_BOOKS = [
    { value: 'ALL', label: 'सभी ग्रंथ / स्रोत (ALL)' },
    { value: 'Premium Class', label: 'Premium Class' },
    { value: 'Guruji Rules', label: 'Guruji Rules' },
    { value: 'BPHS', label: 'BPHS' },
    { value: 'Phaladeepika', label: 'Phaladeepika' },
    { value: 'Guruji Lessons', label: 'Guruji Lessons' },
    { value: 'व्यक्तिगत अनुभव', label: 'व्यक्तिगत अनुभव' }
  ];

  const EXEC_STATUS_OPTIONS = [
    { value: 'ALL', label: 'सभी निष्पादन स्तर (ALL)' },
    { value: 'C_EXECUTABLE', label: 'C_EXECUTABLE · स्वचालित निष्पादन' },
    { value: 'B_STRUCTURED', label: 'B_STRUCTURED · संरचित सूत्र' },
    { value: 'A_SEARCHABLE', label: 'A_SEARCHABLE · खोज योग्य' },
    { value: 'D_MANUAL_RESEARCH', label: 'D_MANUAL_RESEARCH · हस्तचालित शोध' }
  ];

  const VERIFY_STATUS_OPTIONS = [
    { value: 'ALL', label: 'सभी सत्यापन स्थिति (ALL)' },
    { value: 'verified', label: 'verified · सत्यापित' },
    { value: 'unverified', label: 'unverified · असत्यापित' },
    { value: 'needs_review', label: 'needs_review · समीक्षा अपेक्षित' }
  ];

  const EXEC_STATUS_META = {
    C_EXECUTABLE: {
      short: 'C · निष्पादन योग्य',
      bg: '#EAF6EE',
      fg: '#1E6B3A',
      border: 'rgba(30, 107, 58, 0.32)'
    },
    B_STRUCTURED: {
      short: 'B · संरचित',
      bg: '#EEF4FB',
      fg: '#1E4E79',
      border: 'rgba(30, 78, 121, 0.30)'
    },
    A_SEARCHABLE: {
      short: 'A · खोज योग्य',
      bg: '#FDF5E6',
      fg: '#8A5B0B',
      border: 'rgba(196, 139, 40, 0.38)'
    },
    D_MANUAL_RESEARCH: {
      short: 'D · शोध संदर्भ',
      bg: '#F3ECE0',
      fg: '#6E5D53',
      border: 'rgba(110, 93, 83, 0.32)'
    }
  };

  const VERIFY_STATUS_META = {
    verified: {
      label: 'सत्यापित',
      bg: '#EAF6EE',
      fg: '#1E6B3A',
      border: 'rgba(30, 107, 58, 0.32)'
    },
    unverified: {
      label: 'असत्यापित',
      bg: '#F3ECE0',
      fg: '#6E5D53',
      border: 'rgba(110, 93, 83, 0.30)'
    },
    needs_review: {
      label: 'समीक्षा अपेक्षित',
      bg: '#FDECEC',
      fg: '#9E1C1C',
      border: 'rgba(158, 28, 28, 0.30)'
    }
  };

  const boundContainerMap = new WeakMap();

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function parseJsonField(raw, fallback) {
    if (raw === null || raw === undefined || raw === '') return fallback;
    if (typeof raw === 'object') return raw;
    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        return parsed !== null && parsed !== undefined ? parsed : fallback;
      } catch (_) {
        return fallback;
      }
    }
    return fallback;
  }

  function toArray(raw) {
    const parsed = parseJsonField(raw, []);
    if (Array.isArray(parsed)) return parsed;
    if (typeof raw === 'string' && raw.trim()) {
      return raw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    }
    return [];
  }

  function toObject(raw) {
    const parsed = parseJsonField(raw, {});
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    return {};
  }

  function isPremiumFlag(sutra) {
    if (!sutra) return false;
    return sutra.is_premium === 1 || sutra.is_premium === true || sutra.is_premium === '1';
  }

  function truncateText(text, maxLen) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '—';
    if (clean.length <= maxLen) return clean;
    return `${clean.slice(0, maxLen - 1)}…`;
  }

  function renderExecBadge(status) {
    const key = String(status || 'D_MANUAL_RESEARCH');
    const meta = EXEC_STATUS_META[key] || {
      short: key,
      bg: '#F3ECE0',
      fg: '#6E5D53',
      border: 'rgba(110, 93, 83, 0.3)'
    };
    return `<span style="display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;background:${meta.bg};color:${meta.fg};border:1px solid ${meta.border};white-space:nowrap">${esc(meta.short)}</span>`;
  }

  function renderVerifyBadge(status) {
    const key = String(status || 'unverified');
    const meta = VERIFY_STATUS_META[key] || VERIFY_STATUS_META.unverified;
    return `<span style="display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:600;background:${meta.bg};color:${meta.fg};border:1px solid ${meta.border};white-space:nowrap">${esc(meta.label)}</span>`;
  }

  function renderPremiumBadge() {
    return `<span title="Premium Class Sutra" style="display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:700;background:rgba(196,139,40,0.16);color:#8A5B0B;border:1px solid rgba(196,139,40,0.45);white-space:nowrap">👑 प्रीमियम</span>`;
  }

  function renderChipList(items, emptyText) {
    const list = toArray(items);
    if (!list.length) {
      return `<span style="font-size:12px;color:var(--ink-muted, #6E5D53)">${esc(emptyText || 'कोई नहीं')}</span>`;
    }
    return `<div style="display:flex;flex-wrap:wrap;gap:5px">${list.map((item) => {
      const text = typeof item === 'object' ? JSON.stringify(item) : String(item);
      return `<span style="display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;font-size:11.5px;background:var(--bg-subtle, #F3ECE0);color:var(--ink-primary, #2B211C);border:1px solid var(--border-sandal, #E4D7C1)">${esc(text)}</span>`;
    }).join('')}</div>`;
  }

  function renderListBlock(items, emptyText) {
    const list = toArray(items);
    if (!list.length) {
      return `<div style="font-size:12px;color:var(--ink-muted, #6E5D53)">${esc(emptyText || 'कोई प्रविष्टि नहीं')}</div>`;
    }
    return `<ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:var(--ink-primary, #2B211C)">${list.map((item) => {
      const text = typeof item === 'object' ? JSON.stringify(item) : String(item);
      return `<li>${esc(text)}</li>`;
    }).join('')}</ul>`;
  }

  function renderConditionsBlock(rawConditions) {
    const obj = toObject(rawConditions);
    const keys = Object.keys(obj);
    if (!keys.length) {
      return `<div style="font-size:12px;color:var(--ink-muted, #6E5D53)">कोई संरचित शर्त (conditions) दर्ज नहीं</div>`;
    }
    const pretty = JSON.stringify(obj, null, 2);
    return `<pre style="margin:0;padding:8px 10px;border-radius:8px;background:var(--bg-parchment, #FAF6EE);border:1px solid var(--border-sandal, #E4D7C1);font-size:11.5px;line-height:1.45;overflow-x:auto;white-space:pre-wrap;word-break:break-word;color:var(--ink-primary, #2B211C)">${esc(pretty)}</pre>`;
  }

  function renderSelectOptions(options, selectedValue) {
    const active = selectedValue || 'ALL';
    return options.map((opt) => {
      const isSelected = String(opt.value) === String(active);
      return `<option value="${esc(opt.value)}"${isSelected ? ' selected' : ''}>${esc(opt.label)}</option>`;
    }).join('');
  }

  function renderNewSutraForm() {
    const inputStyle = 'width:100%;padding:7px 10px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-parchment, #FAF6EE);font-size:13px;color:var(--ink-primary, #2B211C)';
    const labelStyle = 'display:block;font-size:11.5px;font-weight:700;color:var(--ink-muted, #6E5D53);margin-bottom:4px';

    return `
      <form data-sm-edit-form data-sm-mode="create" style="display:flex;flex-direction:column;gap:14px">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--border-sandal, #E4D7C1)">
          <div>
            <div style="font-size:11px;font-weight:700;letter-spacing:.05em;color:var(--kesari, #D96B16)">NEW 21-FIELD SUTRA ENTRY</div>
            <h2 style="margin:2px 0 0;font-size:17px;color:var(--kumkum, #7A1E1E)">नया ज्योतिष सूत्र जोड़ें</h2>
          </div>
          <button type="button" data-sm-cancel-new style="padding:6px 12px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:transparent;color:var(--ink-muted, #6E5D53);font-size:12px;font-weight:600">रद्द करें</button>
        </div>

        <div data-sm-form-status style="display:none;padding:8px 10px;border-radius:8px;font-size:12.5px"></div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px">
          <div>
            <label style="${labelStyle}">सूत्र आईडी (sutra_id — खाली छोड़ने पर स्वतः बनेगी)</label>
            <input type="text" name="sutra_id" placeholder="जैसे: EXP_MARRIAGE_001" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">स्रोत ग्रंथ (source_book)</label>
            <select name="source_book" style="${inputStyle}">
              ${SOURCE_BOOKS.filter((b) => b.value !== 'ALL').map((b) => (
                `<option value="${esc(b.value)}"${b.value === 'व्यक्तिगत अनुभव' ? ' selected' : ''}>${esc(b.label)}</option>`
              )).join('')}
            </select>
          </div>
          <div>
            <label style="${labelStyle}">अध्याय / श्लोक संदर्भ (adhyay_shloka)</label>
            <input type="text" name="adhyay_shloka" placeholder="जैसे: अ. 14, श्लोक 8" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">श्रेणी (category)</label>
            <input type="text" name="category" value="general" placeholder="जैसे: marriage, career, wealth" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">उप-विषय (subtopic)</label>
            <input type="text" name="subtopic" placeholder="जैसे: सप्तमेश फल, राजयोग" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">सत्यापन स्थिति (verification_status)</label>
            <select name="verification_status" style="${inputStyle}">
              <option value="verified" selected>verified · सत्यापित</option>
              <option value="unverified">unverified · असत्यापित</option>
              <option value="needs_review">needs_review · समीक्षा अपेक्षित</option>
            </select>
          </div>
          <div>
            <label style="${labelStyle}">निष्पादन स्तर (executable_status)</label>
            <select name="executable_status" style="${inputStyle}">
              <option value="A_SEARCHABLE" selected>A_SEARCHABLE · खोज योग्य</option>
              <option value="B_STRUCTURED">B_STRUCTURED · संरचित</option>
              <option value="C_EXECUTABLE">C_EXECUTABLE · स्वचालित निष्पादन</option>
              <option value="D_MANUAL_RESEARCH">D_MANUAL_RESEARCH · हस्तचालित शोध</option>
            </select>
          </div>
          <div style="display:flex;align-items:flex-end;padding-bottom:6px">
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:var(--ink-primary, #2B211C);cursor:pointer">
              <input type="checkbox" name="is_premium" value="1">
              <span>👑 प्रीमियम सूत्र (is_premium)</span>
            </label>
          </div>
        </div>

        <div>
          <label style="${labelStyle}">मूल संस्कृत / शास्त्रीय सूत्र (original_sutra)</label>
          <textarea name="original_sutra" rows="2" placeholder="संस्कृत श्लोक या मूल सूत्र वाक्य लिखें…" style="${inputStyle};resize:vertical"></textarea>
        </div>

        <div>
          <label style="${labelStyle}">सरल हिंदी अर्थ (simple_hi) *</label>
          <textarea name="simple_hi" rows="2" required placeholder="सरल व स्पष्ट हिंदी फलादेश लिखें…" style="${inputStyle};resize:vertical"></textarea>
        </div>

        <div>
          <label style="${labelStyle}">विस्तृत हिंदी व्याख्या (detailed_meaning_hi)</label>
          <textarea name="detailed_meaning_hi" rows="3" placeholder="विस्तृत शास्त्रीय व्याख्या, परिस्थिति व प्रभाव…" style="${inputStyle};resize:vertical"></textarea>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">
          <div>
            <label style="${labelStyle}">आवश्यक ग्रह (required_planets — कॉमा से अलग)</label>
            <input type="text" name="required_planets" placeholder="Su, Mo, Ju, Sa" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">आवश्यक भाव (required_houses — कॉमा से अलग)</label>
            <input type="text" name="required_houses" placeholder="1, 4, 7, 10" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">आवश्यक वर्ग कुंडली (required_varga)</label>
            <input type="text" name="required_varga" value="D1" placeholder="D1, D9, D10" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">दृष्टि / युति (required_aspects_conjunctions)</label>
            <input type="text" name="required_aspects_conjunctions" placeholder="Ju_aspect_7, Sa_Mo_conj" style="${inputStyle}">
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
          <div>
            <label style="${labelStyle}">संरचित शर्तें JSON (conditions)</label>
            <textarea name="conditions" rows="2" placeholder="{}" style="${inputStyle};font-family:monospace;font-size:12px;resize:vertical">{}</textarea>
          </div>
          <div>
            <label style="${labelStyle}">दशा / गोचर JSON (required_dasha_gochar)</label>
            <textarea name="required_dasha_gochar" rows="2" placeholder="{}" style="${inputStyle};font-family:monospace;font-size:12px;resize:vertical">{}</textarea>
          </div>
          <div>
            <label style="${labelStyle}">अपवाद (exceptions — प्रति पंक्ति एक)</label>
            <textarea name="exceptions" rows="2" placeholder="यदि गुरु की शुभ दृष्टि हो…" style="${inputStyle};resize:vertical"></textarea>
          </div>
          <div>
            <label style="${labelStyle}">उदाहरण (examples — प्रति पंक्ति एक)</label>
            <textarea name="examples" rows="2" placeholder="मेष लग्न में सप्तमेश शुक्र…" style="${inputStyle};resize:vertical"></textarea>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">
          <div>
            <label style="${labelStyle}">प्रीमियम क्लास संदर्भ (premium_class_ref)</label>
            <input type="text" name="premium_class_ref" placeholder="Batch / Class Ref" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">वीडियो टाइमस्टैम्प (video_timestamp)</label>
            <input type="text" name="video_timestamp" placeholder="00:12:45" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">वीडियो स्क्रिप्ट (video_script)</label>
            <input type="text" name="video_script" placeholder="वैकल्पिक संदर्भ" style="${inputStyle}">
          </div>
        </div>

        <div>
          <label style="${labelStyle}">पंडित जी के व्यक्तिगत नोट्स (personal_notes)</label>
          <textarea name="personal_notes" rows="2" placeholder="परामर्श अनुभव, केस नोट्स या विशेष टिप्पणी…" style="${inputStyle};resize:vertical"></textarea>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:6px;border-top:1px solid var(--border-sandal, #E4D7C1)">
          <button type="button" data-sm-cancel-new style="padding:8px 14px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:transparent;color:var(--ink-muted, #6E5D53);font-weight:600;font-size:13px">रद्द करें</button>
          <button type="submit" data-sm-save style="padding:8px 18px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--kumkum, #7A1E1E);color:#FFFFFF;font-weight:700;font-size:13px">💾 नया सूत्र सहेजें</button>
        </div>
      </form>
    `;
  }

  function renderDetailEditForm(sutra) {
    if (!sutra) {
      return `
        <div style="padding:36px 20px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;color:var(--ink-muted, #6E5D53)">
          <div style="font-size:28px">📜</div>
          <div style="font-size:15px;font-weight:700;color:var(--ink-primary, #2B211C)">कोई सूत्र चयनित नहीं है</div>
          <div style="font-size:13px;max-width:380px">बाईं सूची से किसी सूत्र का चयन करें या नया 21-फ़ील्ड ज्योतिष सूत्र जोड़ें।</div>
          <button type="button" data-sm-new style="margin-top:4px;padding:8px 14px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--kumkum, #7A1E1E);color:#FFFFFF;font-weight:600;font-size:12.5px">+ नया सूत्र जोड़ें</button>
        </div>
      `;
    }

    const inputStyle = 'width:100%;padding:7px 10px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-parchment, #FAF6EE);font-size:13px;color:var(--ink-primary, #2B211C)';
    const labelStyle = 'display:block;font-size:11.5px;font-weight:700;color:var(--ink-muted, #6E5D53);margin-bottom:4px';
    const metaBoxStyle = 'padding:10px 12px;border-radius:10px;background:var(--bg-parchment, #FAF6EE);border:1px solid var(--border-sandal, #E4D7C1)';

    const premium = isPremiumFlag(sutra);
    const verifyStatus = String(sutra.verification_status || 'unverified');
    const execStatus = String(sutra.executable_status || 'D_MANUAL_RESEARCH');

    const preservedPayload = {
      sutra_id: sutra.sutra_id || '',
      original_sutra: sutra.original_sutra || '',
      source_book: sutra.source_book || '',
      adhyay_shloka: sutra.adhyay_shloka || '',
      video_script: sutra.video_script || '',
      video_timestamp: sutra.video_timestamp || '',
      premium_class_ref: sutra.premium_class_ref || '',
      required_planets: toArray(sutra.required_planets),
      required_houses: toArray(sutra.required_houses),
      required_aspects_conjunctions: toArray(sutra.required_aspects_conjunctions),
      required_varga: toArray(sutra.required_varga).length ? toArray(sutra.required_varga) : ['D1'],
      required_dasha_gochar: toObject(sutra.required_dasha_gochar),
      conditions: toObject(sutra.conditions),
      exceptions: toArray(sutra.exceptions),
      examples: toArray(sutra.examples),
      executable_status: execStatus,
      is_premium: premium ? 1 : 0
    };

    const encodedBase = esc(JSON.stringify(preservedPayload));

    return `
      <form data-sm-edit-form data-sm-mode="edit" data-sm-sutra-id="${esc(sutra.sutra_id)}" data-sm-base="${encodedBase}" style="display:flex;flex-direction:column;gap:14px">
        <!-- Header & Identity -->
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;padding-bottom:10px;border-bottom:1px solid var(--border-sandal, #E4D7C1)">
          <div style="min-width:0;flex:1 1 240px">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:4px">
              <code style="font-size:11.5px;font-weight:700;padding:2px 7px;border-radius:6px;background:var(--bg-subtle, #F3ECE0);color:var(--kumkum, #7A1E1E);border:1px solid var(--border-sandal, #E4D7C1)">${esc(sutra.sutra_id)}</code>
              ${renderExecBadge(execStatus)}
              ${renderVerifyBadge(verifyStatus)}
              ${premium ? renderPremiumBadge() : ''}
            </div>
            <div style="font-size:13px;color:var(--ink-primary, #2B211C);font-weight:700">
              ${esc(sutra.source_book || 'अज्ञात स्रोत')}${sutra.adhyay_shloka ? ` · ${esc(sutra.adhyay_shloka)}` : ''}
            </div>
            ${(sutra.premium_class_ref || sutra.video_timestamp) ? `
              <div style="font-size:11.5px;color:var(--ink-muted, #6E5D53);margin-top:2px">
                ${sutra.premium_class_ref ? `क्लास संदर्भ: ${esc(sutra.premium_class_ref)}` : ''}${sutra.premium_class_ref && sutra.video_timestamp ? ' · ' : ''}${sutra.video_timestamp ? `टाइमस्टैम्प: ${esc(sutra.video_timestamp)}` : ''}
              </div>
            ` : ''}
          </div>
          <button type="submit" data-sm-save style="padding:8px 16px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--kumkum, #7A1E1E);color:#FFFFFF;font-weight:700;font-size:12.5px;white-space:nowrap">💾 परिवर्तन सहेजें</button>
        </div>

        <div data-sm-form-status style="display:none;padding:8px 10px;border-radius:8px;font-size:12.5px"></div>

        <!-- Original Shloka / Sutra -->
        ${sutra.original_sutra ? `
          <div style="padding:11px 14px;border-radius:10px;background:#FDF7EB;border-left:3px solid var(--gold, #C48B28);border-top:1px solid var(--border-sandal, #E4D7C1);border-right:1px solid var(--border-sandal, #E4D7C1);border-bottom:1px solid var(--border-sandal, #E4D7C1)">
            <div style="font-size:10.5px;font-weight:700;letter-spacing:.04em;color:var(--gold-2, #9C6A14);margin-bottom:3px">मूल सूत्र / श्लोक (original_sutra)</div>
            <div style="font-size:13.5px;line-height:1.6;color:var(--kumkum-dark, #5B1414);white-space:pre-wrap">${esc(sutra.original_sutra)}</div>
          </div>
        ` : ''}

        <!-- Editable Fields for Pandit Ji -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px">
          <div>
            <label style="${labelStyle}">श्रेणी (category)</label>
            <input type="text" name="category" value="${esc(sutra.category || '')}" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">उप-विषय (subtopic)</label>
            <input type="text" name="subtopic" value="${esc(sutra.subtopic || '')}" style="${inputStyle}">
          </div>
          <div>
            <label style="${labelStyle}">सत्यापन स्थिति (verification_status)</label>
            <select name="verification_status" style="${inputStyle}">
              <option value="verified"${verifyStatus === 'verified' ? ' selected' : ''}>verified · सत्यापित</option>
              <option value="unverified"${verifyStatus === 'unverified' ? ' selected' : ''}>unverified · असत्यापित</option>
              <option value="needs_review"${verifyStatus === 'needs_review' ? ' selected' : ''}>needs_review · समीक्षा अपेक्षित</option>
            </select>
          </div>
        </div>

        <div>
          <label style="${labelStyle}">सरल हिंदी अर्थ (simple_hi)</label>
          <textarea name="simple_hi" rows="3" style="${inputStyle};resize:vertical">${esc(sutra.simple_hi || '')}</textarea>
        </div>

        <div>
          <label style="${labelStyle}">विस्तृत हिंदी व्याख्या (detailed_meaning_hi)</label>
          <textarea name="detailed_meaning_hi" rows="4" style="${inputStyle};resize:vertical">${esc(sutra.detailed_meaning_hi || '')}</textarea>
        </div>

        <div>
          <label style="${labelStyle}">पंडित जी के व्यक्तिगत नोट्स (personal_notes)</label>
          <textarea name="personal_notes" rows="3" placeholder="अपने परामर्श अनुभव, संशोधन या विशेष टिप्पणी लिखें…" style="${inputStyle};resize:vertical">${esc(sutra.personal_notes || '')}</textarea>
        </div>

        <!-- Structured 21-Field Astrological Metadata (Read-Only Reference) -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px">
          <div style="${metaBoxStyle}">
            <div style="${labelStyle}">आवश्यक ग्रह (required_planets)</div>
            ${renderChipList(sutra.required_planets, 'कोई विशिष्ट ग्रह नहीं')}
          </div>
          <div style="${metaBoxStyle}">
            <div style="${labelStyle}">आवश्यक भाव (required_houses)</div>
            ${renderChipList(sutra.required_houses, 'कोई विशिष्ट भाव नहीं')}
          </div>
          <div style="${metaBoxStyle}">
            <div style="${labelStyle}">वर्ग कुंडली (required_varga)</div>
            ${renderChipList(preservedPayload.required_varga, 'D1')}
          </div>
          <div style="${metaBoxStyle}">
            <div style="${labelStyle}">दृष्टि / युति (required_aspects_conjunctions)</div>
            ${renderChipList(sutra.required_aspects_conjunctions, 'कोई नहीं')}
          </div>
        </div>

        <div style="${metaBoxStyle}">
          <div style="${labelStyle}">संरचित निष्पादन शर्तें (conditions)</div>
          ${renderConditionsBlock(sutra.conditions)}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
          <div style="${metaBoxStyle}">
            <div style="${labelStyle}">अपवाद (exceptions)</div>
            ${renderListBlock(sutra.exceptions, 'कोई अपवाद दर्ज नहीं')}
          </div>
          <div style="${metaBoxStyle}">
            <div style="${labelStyle}">उदाहरण (examples)</div>
            ${renderListBlock(sutra.examples, 'कोई उदाहरण दर्ज नहीं')}
          </div>
        </div>

        ${sutra.video_script ? `
          <div style="${metaBoxStyle}">
            <div style="${labelStyle}">वीडियो स्क्रिप्ट संदर्भ (video_script)</div>
            <div style="font-size:12.5px;color:var(--ink-primary, #2B211C);white-space:pre-wrap">${esc(sutra.video_script)}</div>
          </div>
        ` : ''}

        <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:6px;border-top:1px solid var(--border-sandal, #E4D7C1)">
          <button type="submit" data-sm-save style="padding:8px 18px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--kumkum, #7A1E1E);color:#FFFFFF;font-weight:700;font-size:13px">💾 परिवर्तन सहेजें</button>
        </div>
      </form>
    `;
  }

  /**
   * Renders the Sattvic Gurukul 2-column Unified Sutra Catalog Manager.
   */
  function renderSutraManagerView(params) {
    const opts = params && typeof params === 'object' ? params : {};
    const allSutras = Array.isArray(opts.sutras) ? opts.sutras : [];
    const totalCount = Number.isFinite(Number(opts.totalCount)) ? Number(opts.totalCount) : allSutras.length;
    const query = String(opts.query || '');
    const sourceFilter = String(opts.sourceFilter || 'ALL');
    const statusFilter = String(opts.statusFilter || 'ALL');
    const verifyFilter = String(opts.verifyFilter || 'ALL');
    const showNewForm = Boolean(opts.showNewForm);

    const visibleSutras = allSutras.slice(0, MAX_VISIBLE_ITEMS);
    const isCapped = allSutras.length > MAX_VISIBLE_ITEMS || totalCount > visibleSutras.length;

    let selectedSutra = null;
    if (!showNewForm) {
      if (opts.selectedId) {
        selectedSutra = allSutras.find((s) => String(s.sutra_id) === String(opts.selectedId)) || null;
      }
      if (!selectedSutra && visibleSutras.length) {
        selectedSutra = visibleSutras[0];
      }
    }
    const activeId = selectedSutra ? String(selectedSutra.sutra_id) : '';

    const listItemsHtml = visibleSutras.length
      ? visibleSutras.map((s) => {
        const sid = String(s.sutra_id || '');
        const isActive = !showNewForm && sid === activeId;
        const prem = isPremiumFlag(s);
        const preview = truncateText(s.simple_hi || s.original_sutra || s.detailed_meaning_hi, 110);
        return `
          <button type="button" data-sm-select="${esc(sid)}" style="width:100%;text-align:left;padding:10px 12px;border-radius:10px;border:1px solid ${isActive ? 'var(--kumkum, #7A1E1E)' : 'var(--border-sandal, #E4D7C1)'};background:${isActive ? '#FDF4EC' : 'var(--bg-card, #FFFDF9)'};box-shadow:${isActive ? '0 2px 8px rgba(122,30,30,0.10)' : 'none'};display:flex;flex-direction:column;gap:5px;transition:border-color 0.15s ease">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px">
              <span style="font-family:monospace;font-size:11px;font-weight:700;color:var(--kumkum, #7A1E1E)">${esc(sid)}</span>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px">
                ${prem ? renderPremiumBadge() : ''}
                ${renderExecBadge(s.executable_status)}
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11.5px;color:var(--ink-muted, #6E5D53)">
              <span style="font-weight:600;color:var(--ink-primary, #2B211C)">${esc(s.source_book || 'अज्ञात स्रोत')}</span>
              <span>${esc(s.category || 'general')}${s.subtopic ? ` · ${esc(truncateText(s.subtopic, 24))}` : ''}</span>
            </div>
            <div style="font-size:12.5px;line-height:1.45;color:var(--ink-primary, #2B211C)">${esc(preview)}</div>
          </button>
        `;
      }).join('')
      : `
        <div style="padding:28px 14px;text-align:center;color:var(--ink-muted, #6E5D53);font-size:13px;border:1px dashed var(--border-sandal, #E4D7C1);border-radius:10px">
          इस फ़िल्टर के अंतर्गत कोई सूत्र नहीं मिला।
        </div>
      `;

    const filterInputStyle = 'padding:7px 10px;border-radius:8px;border:1px solid var(--border-sandal, #E4D7C1);background:var(--bg-parchment, #FAF6EE);font-size:12.5px;color:var(--ink-primary, #2B211C);min-width:0';

    return `
      <section data-sm-root aria-label="एकीकृत 21-फ़ील्ड सूत्र प्रबंधक" style="display:flex;flex-direction:column;gap:14px;color:var(--ink-primary, #2B211C)">
        <!-- Header & Top Filter Bar -->
        <div class="surface-card" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
            <div>
              <div style="font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--kesari, #D96B16)">UNIFIED 21-FIELD SUTRA CATALOG · SUTRAS_CATALOG</div>
              <h1 style="margin:2px 0 0;font-size:19px;color:var(--kumkum, #7A1E1E)">एकीकृत ज्योतिष सूत्र प्रबंधक</h1>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
              <span data-sm-count-badge style="font-size:12px;font-weight:700;padding:5px 11px;border-radius:999px;background:var(--bg-subtle, #F3ECE0);border:1px solid var(--border-sandal, #E4D7C1);color:var(--kumkum, #7A1E1E)">
                कुल सूत्र: ${esc(totalCount.toLocaleString('en-IN'))}${isCapped ? ` (शीर्ष ${visibleSutras.length} दृश्य)` : ''}
              </span>
              <button type="button" data-sm-new style="padding:7px 13px;border-radius:8px;border:1px solid var(--kumkum, #7A1E1E);background:var(--kumkum, #7A1E1E);color:#FFFFFF;font-weight:700;font-size:12.5px">+ नया सूत्र जोड़ें</button>
              <button type="button" data-sm-export style="padding:7px 13px;border-radius:8px;border:1px solid var(--gold, #C48B28);background:#FDF7EB;color:var(--kumkum-dark, #5B1414);font-weight:700;font-size:12.5px">⬇ JSON एक्सपोर्ट</button>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:minmax(200px,1.6fr) repeat(3,minmax(150px,1fr));gap:9px">
            <input type="search" data-sm-search value="${esc(query)}" placeholder="सूत्र आईडी, हिंदी अर्थ, श्लोक या नोट्स खोजें…" aria-label="सूत्र खोजें" style="${filterInputStyle}">
            <select data-sm-source aria-label="स्रोत ग्रंथ फ़िल्टर" style="${filterInputStyle}">
              ${renderSelectOptions(SOURCE_BOOKS, sourceFilter)}
            </select>
            <select data-sm-status aria-label="निष्पादन स्तर फ़िल्टर" style="${filterInputStyle}">
              ${renderSelectOptions(EXEC_STATUS_OPTIONS, statusFilter)}
            </select>
            <select data-sm-verify aria-label="सत्यापन स्थिति फ़िल्टर" style="${filterInputStyle}">
              ${renderSelectOptions(VERIFY_STATUS_OPTIONS, verifyFilter)}
            </select>
          </div>
        </div>

        <!-- 2-Column Workspace: Left Scrollable List + Right Detail/Edit Form -->
        <div style="display:grid;grid-template-columns:minmax(290px,0.95fr) minmax(360px,1.45fr);gap:14px;align-items:start">
          <!-- Left Scrollable List -->
          <div class="surface-card" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0 2px">
              <span style="font-size:12px;font-weight:700;color:var(--ink-muted, #6E5D53)">सूत्र सूची</span>
              <span style="font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--bg-subtle, #F3ECE0);color:var(--ink-primary, #2B211C);border:1px solid var(--border-sandal, #E4D7C1)">
                ${esc(visibleSutras.length)} / ${esc(totalCount)}
              </span>
            </div>

            <div data-sm-list style="display:flex;flex-direction:column;gap:8px;max-height:68vh;overflow-y:auto;padding-right:3px">
              ${listItemsHtml}
              ${allSutras.length > MAX_VISIBLE_ITEMS ? `
                <div style="padding:8px 10px;border-radius:8px;background:var(--bg-subtle, #F3ECE0);font-size:11.5px;color:var(--ink-muted, #6E5D53);text-align:center">
                  प्रदर्शन की गति हेतु प्रथम ${MAX_VISIBLE_ITEMS} सूत्र दिखाए गए हैं। सटीक परिणाम के लिए खोज या फ़िल्टर का उपयोग करें।
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Right Detail & Edit Form -->
          <div class="surface-card" style="background:var(--bg-card, #FFFDF9);border:1px solid var(--border-sandal, #E4D7C1);border-radius:14px;padding:16px">
            ${showNewForm ? renderNewSutraForm() : renderDetailEditForm(selectedSutra)}
          </div>
        </div>
      </section>
    `;
  }

  function parseCsvList(value) {
    return String(value || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function parseLineList(value) {
    return String(value || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function parseHousesCsv(value) {
    return parseCsvList(value)
      .map((v) => Number(v))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 12);
  }

  function parseSafeJsonObject(value) {
    const raw = String(value || '').trim();
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function buildSutraFromForm(form) {
    const mode = form.getAttribute('data-sm-mode') || 'edit';
    const fd = new FormData(form);
    const getStr = (name, fallback) => {
      const v = fd.get(name);
      return v === null || v === undefined ? (fallback || '') : String(v).trim();
    };

    if (mode === 'create') {
      const rawId = getStr('sutra_id', '');
      const sutraId = rawId || `CUSTOM_${Date.now()}`;
      const vargas = parseCsvList(getStr('required_varga', 'D1'));
      return {
        sutra_id: sutraId,
        original_sutra: getStr('original_sutra', ''),
        source_book: getStr('source_book', 'व्यक्तिगत अनुभव') || 'व्यक्तिगत अनुभव',
        adhyay_shloka: getStr('adhyay_shloka', ''),
        video_script: getStr('video_script', ''),
        video_timestamp: getStr('video_timestamp', ''),
        premium_class_ref: getStr('premium_class_ref', ''),
        category: getStr('category', 'general') || 'general',
        subtopic: getStr('subtopic', ''),
        simple_hi: getStr('simple_hi', ''),
        detailed_meaning_hi: getStr('detailed_meaning_hi', ''),
        required_planets: parseCsvList(getStr('required_planets', '')),
        required_houses: parseHousesCsv(getStr('required_houses', '')),
        required_aspects_conjunctions: parseCsvList(getStr('required_aspects_conjunctions', '')),
        required_varga: vargas.length ? vargas : ['D1'],
        required_dasha_gochar: parseSafeJsonObject(getStr('required_dasha_gochar', '{}')),
        conditions: parseSafeJsonObject(getStr('conditions', '{}')),
        exceptions: parseLineList(getStr('exceptions', '')),
        examples: parseLineList(getStr('examples', '')),
        personal_notes: getStr('personal_notes', ''),
        verification_status: getStr('verification_status', 'verified') || 'verified',
        executable_status: getStr('executable_status', 'A_SEARCHABLE') || 'A_SEARCHABLE',
        is_premium: fd.get('is_premium') ? 1 : 0
      };
    }

    // Edit mode: preserve all 21 fields from base metadata and apply Pandit Ji's edits
    let base = {};
    try {
      const rawBase = form.getAttribute('data-sm-base');
      if (rawBase) base = JSON.parse(rawBase);
    } catch (_) {
      base = {};
    }

    return {
      sutra_id: base.sutra_id || form.getAttribute('data-sm-sutra-id') || '',
      original_sutra: base.original_sutra || '',
      source_book: base.source_book || '',
      adhyay_shloka: base.adhyay_shloka || '',
      video_script: base.video_script || '',
      video_timestamp: base.video_timestamp || '',
      premium_class_ref: base.premium_class_ref || '',
      category: getStr('category', base.category || 'general') || 'general',
      subtopic: getStr('subtopic', base.subtopic || ''),
      simple_hi: getStr('simple_hi', ''),
      detailed_meaning_hi: getStr('detailed_meaning_hi', ''),
      required_planets: toArray(base.required_planets),
      required_houses: toArray(base.required_houses),
      required_aspects_conjunctions: toArray(base.required_aspects_conjunctions),
      required_varga: toArray(base.required_varga).length ? toArray(base.required_varga) : ['D1'],
      required_dasha_gochar: toObject(base.required_dasha_gochar),
      conditions: toObject(base.conditions),
      exceptions: toArray(base.exceptions),
      examples: toArray(base.examples),
      personal_notes: getStr('personal_notes', ''),
      verification_status: getStr('verification_status', 'unverified') || 'unverified',
      executable_status: base.executable_status || 'D_MANUAL_RESEARCH',
      is_premium: base.is_premium ? 1 : 0
    };
  }

  /**
   * CSP-safe delegated event handler for the Sutra Manager View.
   * Calls opts.onFilterChange, opts.onSelect, opts.onSaveSutra(sutraObj), and opts.onExportJson().
   */
  function bindSutraManagerEvents(container, opts) {
    if (!container || typeof container.addEventListener !== 'function') {
      return { destroy: () => {}, getFilterState: () => ({}) };
    }

    // Tear down any previous binding on this container to avoid duplicate listeners
    const prev = boundContainerMap.get(container);
    if (prev && typeof prev.destroy === 'function') {
      prev.destroy();
    }

    const callbacks = opts && typeof opts === 'object' ? opts : {};
    let searchTimer = null;

    function getFilterState() {
      const searchEl = container.querySelector('[data-sm-search]');
      const sourceEl = container.querySelector('[data-sm-source]');
      const statusEl = container.querySelector('[data-sm-status]');
      const verifyEl = container.querySelector('[data-sm-verify]');
      return {
        query: searchEl ? String(searchEl.value || '') : '',
        sourceFilter: sourceEl ? String(sourceEl.value || 'ALL') : 'ALL',
        statusFilter: statusEl ? String(statusEl.value || 'ALL') : 'ALL',
        verifyFilter: verifyEl ? String(verifyEl.value || 'ALL') : 'ALL'
      };
    }

    function emitFilterChange() {
      if (typeof callbacks.onFilterChange === 'function') {
        callbacks.onFilterChange(getFilterState());
      }
    }

    function handleInput(ev) {
      const target = ev.target;
      if (!target || typeof target.matches !== 'function') return;
      if (target.matches('[data-sm-search]')) {
        const debounceMs = Number(callbacks.searchDebounceMs) || 0;
        if (debounceMs > 0) {
          if (searchTimer) clearTimeout(searchTimer);
          searchTimer = setTimeout(emitFilterChange, debounceMs);
        } else {
          emitFilterChange();
        }
      }
    }

    function handleChange(ev) {
      const target = ev.target;
      if (!target || typeof target.matches !== 'function') return;
      if (target.matches('[data-sm-source], [data-sm-status], [data-sm-verify]')) {
        emitFilterChange();
      }
    }

    function handleClick(ev) {
      const target = ev.target;
      if (!target || typeof target.closest !== 'function') return;

      const selectBtn = target.closest('[data-sm-select]');
      if (selectBtn && container.contains(selectBtn)) {
        const sutraId = selectBtn.getAttribute('data-sm-select') || '';
        if (typeof callbacks.onSelect === 'function') {
          callbacks.onSelect(sutraId, { showNewForm: false });
        }
        return;
      }

      const newBtn = target.closest('[data-sm-new]');
      if (newBtn && container.contains(newBtn)) {
        if (typeof callbacks.onNewForm === 'function') {
          callbacks.onNewForm(true);
        } else if (typeof callbacks.onSelect === 'function') {
          callbacks.onSelect(null, { showNewForm: true });
        }
        return;
      }

      const cancelNewBtn = target.closest('[data-sm-cancel-new]');
      if (cancelNewBtn && container.contains(cancelNewBtn)) {
        if (typeof callbacks.onNewForm === 'function') {
          callbacks.onNewForm(false);
        } else if (typeof callbacks.onSelect === 'function') {
          const firstItem = container.querySelector('[data-sm-select]');
          const fallbackId = firstItem ? firstItem.getAttribute('data-sm-select') : '';
          callbacks.onSelect(fallbackId, { showNewForm: false });
        }
        return;
      }

      const exportBtn = target.closest('[data-sm-export]');
      if (exportBtn && container.contains(exportBtn)) {
        if (typeof callbacks.onExportJson === 'function') {
          callbacks.onExportJson();
        }
      }
    }

    function handleSubmit(ev) {
      const form = ev.target && typeof ev.target.closest === 'function'
        ? ev.target.closest('[data-sm-edit-form]')
        : null;
      if (!form || !container.contains(form)) return;

      ev.preventDefault();
      const mode = form.getAttribute('data-sm-mode') || 'edit';
      const sutraObj = buildSutraFromForm(form);
      const statusBox = form.querySelector('[data-sm-form-status]');

      if (mode === 'create' && !sutraObj.simple_hi && !sutraObj.original_sutra) {
        if (statusBox) {
          statusBox.style.display = 'block';
          statusBox.style.background = 'var(--varjit-bg, #FDECEC)';
          statusBox.style.color = 'var(--varjit-fg, #9E1C1C)';
          statusBox.style.border = '1px solid rgba(158, 28, 28, 0.30)';
          statusBox.textContent = 'कृपया कम से कम सरल हिंदी अर्थ (simple_hi) या मूल सूत्र दर्ज करें।';
        }
        return;
      }

      if (statusBox) {
        statusBox.style.display = 'none';
      }

      if (typeof callbacks.onSaveSutra === 'function') {
        callbacks.onSaveSutra(sutraObj, { mode });
      }
    }

    container.addEventListener('input', handleInput);
    container.addEventListener('change', handleChange);
    container.addEventListener('click', handleClick);
    container.addEventListener('submit', handleSubmit);

    const controller = {
      getFilterState,
      destroy: () => {
        if (searchTimer) clearTimeout(searchTimer);
        container.removeEventListener('input', handleInput);
        container.removeEventListener('change', handleChange);
        container.removeEventListener('click', handleClick);
        container.removeEventListener('submit', handleSubmit);
        boundContainerMap.delete(container);
      }
    };

    boundContainerMap.set(container, controller);
    return controller;
  }

  const api = {
    MAX_VISIBLE_ITEMS,
    SOURCE_BOOKS,
    EXEC_STATUS_OPTIONS,
    VERIFY_STATUS_OPTIONS,
    EXEC_STATUS_META,
    VERIFY_STATUS_META,
    renderSutraManagerView,
    bindSutraManagerEvents
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global && typeof global === 'object') {
    global.SutraManagerView = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
