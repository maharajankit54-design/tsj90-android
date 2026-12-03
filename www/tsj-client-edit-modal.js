'use strict';

/**
 * Tekri Sarkar Jyotish — TSJ 9.0 (Cycles 31–34)
 * Client Edit, Delete Confirm, Quick Consultation & JSON/Parashara XML Export Module
 *
 * Self-contained, CSP-safe UMD module:
 *  - Exposes window.TsjClientEditModal (and CommonJS module.exports)
 *  - 100% addEventListener (zero inline DOM event attributes)
 *  - Clean Hindi/English labels
 *  - Theme-aware via TSJ CSS custom properties (Parashara / Light / Dark)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(root);
  } else {
    root.TsjClientEditModal = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function (root) {
  const STYLE_ID = 'tsj-client-edit-modal-styles';
  const OVERLAY_CLASS = 'tsj-cem-overlay';
  let activeModalClose = null;

  /* --------------------------------------------------------------------------
   * 1. Scoped Theme-Aware Stylesheet (Parashara / Light / Dark via --tsj-*)
   * -------------------------------------------------------------------------- */
  const MODAL_CSS = `
.${OVERLAY_CLASS} {
  position: fixed;
  inset: 0;
  z-index: 10040;
  background: rgba(18, 14, 11, 0.62);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  box-sizing: border-box;
  font-family: 'Noto Sans Devanagari', 'Segoe UI', system-ui, -apple-system, sans-serif;
  color: var(--tsj-ink, #2B211C);
  animation: tsjCemFadeIn 140ms ease-out;
}
@keyframes tsjCemFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.tsj-cem-dialog {
  width: 100%;
  max-width: 620px;
  max-height: calc(100vh - 36px);
  display: flex;
  flex-direction: column;
  background: var(--tsj-surface, #FFFDF9);
  color: var(--tsj-ink, #2B211C);
  border: 1px solid var(--tsj-border-strong, #CEBC9E);
  border-radius: 14px;
  box-shadow: var(--tsj-shadow, 0 12px 36px rgba(20, 14, 10, 0.28));
  overflow: hidden;
}
.tsj-cem-dialog--compact {
  max-width: 470px;
}
.tsj-cem-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 20px;
  background: var(--tsj-surface-alt, #F3ECE0);
  border-bottom: 1px solid var(--tsj-border, #E4D7C1);
}
.tsj-cem-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.tsj-cem-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--tsj-accent, #7A1E1E);
  line-height: 1.3;
}
.tsj-cem-subtitle {
  margin: 0;
  font-size: 12px;
  color: var(--tsj-ink-muted, #6E5D53);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tsj-cem-close {
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--tsj-border, #E4D7C1);
  background: var(--tsj-surface, #FFFDF9);
  color: var(--tsj-ink, #2B211C);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 120ms ease, border-color 120ms ease;
}
.tsj-cem-close:hover {
  background: var(--tsj-surface-hover, #EFE5D3);
  border-color: var(--tsj-border-strong, #CEBC9E);
}
.tsj-cem-body {
  padding: 18px 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.tsj-cem-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.tsj-cem-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 560px) {
  .tsj-cem-grid,
  .tsj-cem-grid-3 {
    grid-template-columns: 1fr;
  }
}
.tsj-cem-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  position: relative;
}
.tsj-cem-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--tsj-ink, #2B211C);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.tsj-cem-label-en {
  font-weight: 400;
  font-size: 11px;
  color: var(--tsj-ink-muted, #6E5D53);
}
.tsj-cem-req {
  color: var(--tsj-varjit-fg, #9E1C1C);
  margin-left: 2px;
}
.tsj-cem-input,
.tsj-cem-select,
.tsj-cem-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 11px;
  font-size: 13.5px;
  font-family: inherit;
  color: var(--tsj-ink, #2B211C);
  background: var(--tsj-bg, #FAF6EE);
  border: 1px solid var(--tsj-border-strong, #CEBC9E);
  border-radius: 8px;
  outline: none;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}
.tsj-cem-input:focus,
.tsj-cem-select:focus,
.tsj-cem-textarea:focus {
  border-color: var(--tsj-accent, #7A1E1E);
  box-shadow: 0 0 0 2px rgba(196, 139, 40, 0.25);
}
.tsj-cem-textarea {
  min-height: 76px;
  resize: vertical;
  line-height: 1.45;
}
.tsj-cem-city-list {
  position: absolute;
  top: calc(100% + 2px);
  left: 0;
  right: 0;
  z-index: 25;
  max-height: 210px;
  overflow-y: auto;
  background: var(--tsj-surface, #FFFDF9);
  border: 1px solid var(--tsj-border-strong, #CEBC9E);
  border-radius: 9px;
  box-shadow: var(--tsj-shadow, 0 8px 24px rgba(0, 0, 0, 0.18));
  list-style: none;
  margin: 0;
  padding: 4px;
}
.tsj-cem-city-list[hidden] {
  display: none;
}
.tsj-cem-city-item {
  padding: 7px 10px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 1px;
  font-size: 13px;
  color: var(--tsj-ink, #2B211C);
}
.tsj-cem-city-item:hover,
.tsj-cem-city-item--active {
  background: var(--tsj-surface-hover, #EFE5D3);
}
.tsj-cem-city-meta {
  font-size: 11px;
  color: var(--tsj-ink-muted, #6E5D53);
}
.tsj-cem-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}
.tsj-cem-chip {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  background: var(--tsj-surface-alt, #F3ECE0);
  color: var(--tsj-ink, #2B211C);
  border: 1px solid var(--tsj-border, #E4D7C1);
}
.tsj-cem-chip-btn {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-family: inherit;
  cursor: pointer;
  background: var(--tsj-surface-alt, #F3ECE0);
  color: var(--tsj-ink, #2B211C);
  border: 1px solid var(--tsj-border, #E4D7C1);
  transition: background 120ms ease, border-color 120ms ease;
}
.tsj-cem-chip-btn:hover {
  background: var(--tsj-surface-hover, #EFE5D3);
  border-color: var(--tsj-gold, #C48B28);
}
.tsj-cem-alert {
  padding: 10px 12px;
  border-radius: 9px;
  font-size: 12.5px;
  line-height: 1.45;
  border: 1px solid transparent;
}
.tsj-cem-alert[hidden] {
  display: none;
}
.tsj-cem-alert--error {
  background: var(--tsj-varjit-bg, #FDECEC);
  color: var(--tsj-varjit-fg, #9E1C1C);
  border-color: var(--tsj-varjit-fg, #9E1C1C);
}
.tsj-cem-alert--warn {
  background: var(--tsj-warn-bg, #FEF6E4);
  color: var(--tsj-warn-fg, #8C5A08);
  border-color: var(--tsj-gold, #C48B28);
}
.tsj-cem-alert--info {
  background: var(--tsj-shubh-bg, #EAF6EE);
  color: var(--tsj-shubh-fg, #1E6B3A);
  border-color: var(--tsj-shubh-fg, #1E6B3A);
}
.tsj-cem-summary-card {
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--tsj-surface-alt, #F3ECE0);
  border: 1px solid var(--tsj-border, #E4D7C1);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.tsj-cem-summary-name {
  font-size: 15px;
  font-weight: 700;
  color: var(--tsj-ink, #2B211C);
}
.tsj-cem-summary-meta {
  font-size: 12.5px;
  color: var(--tsj-ink-muted, #6E5D53);
}
.tsj-cem-check-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--tsj-ink, #2B211C);
  cursor: pointer;
  user-select: none;
}
.tsj-cem-check-row input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--tsj-accent, #7A1E1E);
  cursor: pointer;
}
.tsj-cem-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 13px 20px;
  background: var(--tsj-surface-alt, #F3ECE0);
  border-top: 1px solid var(--tsj-border, #E4D7C1);
}
.tsj-cem-btn {
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid var(--tsj-border-strong, #CEBC9E);
  background: var(--tsj-surface, #FFFDF9);
  color: var(--tsj-ink, #2B211C);
  transition: background 120ms ease, opacity 120ms ease, border-color 120ms ease;
}
.tsj-cem-btn:hover:not(:disabled) {
  background: var(--tsj-surface-hover, #EFE5D3);
}
.tsj-cem-btn:disabled {
  opacity: 0.58;
  cursor: not-allowed;
}
.tsj-cem-btn--primary {
  background: var(--tsj-accent, #7A1E1E);
  border-color: var(--tsj-accent-strong, #5B1414);
  color: #FFFDF9;
}
.tsj-cem-btn--primary:hover:not(:disabled) {
  background: var(--tsj-accent-strong, #5B1414);
}
.tsj-cem-btn--danger {
  background: var(--tsj-varjit-fg, #9E1C1C);
  border-color: var(--tsj-varjit-fg, #9E1C1C);
  color: #FFFDF9;
}
.tsj-cem-btn--danger:hover:not(:disabled) {
  opacity: 0.9;
}
.tsj-cem-status-group {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.tsj-cem-status-btn {
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  border: 1px solid var(--tsj-border-strong, #CEBC9E);
  background: var(--tsj-bg, #FAF6EE);
  color: var(--tsj-ink, #2B211C);
  transition: all 120ms ease;
}
.tsj-cem-status-btn[aria-pressed="true"][data-status="paid"] {
  background: var(--tsj-shubh-bg, #EAF6EE);
  color: var(--tsj-shubh-fg, #1E6B3A);
  border-color: var(--tsj-shubh-fg, #1E6B3A);
}
.tsj-cem-status-btn[aria-pressed="true"][data-status="pending"] {
  background: var(--tsj-warn-bg, #FEF6E4);
  color: var(--tsj-warn-fg, #8C5A08);
  border-color: var(--tsj-gold, #C48B28);
}
`;

  function ensureStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = MODAL_CSS;
    document.head.appendChild(style);
  }

  /* --------------------------------------------------------------------------
   * 2. Small Pure Helpers
   * -------------------------------------------------------------------------- */
  function resolveApi(opts) {
    if (opts && opts.api) return opts.api;
    if (typeof window !== 'undefined') {
      return window.astroAPI || window.astroApi || null;
    }
    return null;
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs && typeof attrs === 'object') {
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        const v = attrs[k];
        if (v === undefined || v === null || v === false) continue;
        if (k === 'className') node.className = String(v);
        else if (k === 'textContent') node.textContent = String(v);
        else if (k === 'value') node.value = String(v);
        else if (k === 'checked') node.checked = Boolean(v);
        else if (k === 'hidden') node.hidden = Boolean(v);
        else if (k === 'disabled') node.disabled = Boolean(v);
        else if (k.indexOf('data-') === 0 || k.indexOf('aria-') === 0 || k === 'role' || k === 'type' || k === 'name' || k === 'id' || k === 'placeholder' || k === 'step' || k === 'min' || k === 'max' || k === 'rows' || k === 'autocomplete' || k === 'for') {
          node.setAttribute(k, String(v));
        }
      }
    }
    if (Array.isArray(children)) {
      for (let i = 0; i < children.length; i += 1) {
        const ch = children[i];
        if (ch === undefined || ch === null || ch === false) continue;
        node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
      }
    } else if (typeof children === 'string') {
      node.textContent = children;
    } else if (children && typeof children === 'object' && ((typeof Node !== 'undefined' && children instanceof Node) || typeof children.nodeType === 'number')) {
      node.appendChild(children);
    }
    return node;
  }

  function makeLabel(hiText, enText, htmlFor, required) {
    const left = el('span', null, [
      hiText,
      required ? el('span', { className: 'tsj-cem-req', 'aria-hidden': 'true' }, '*') : null
    ]);
    const right = enText ? el('span', { className: 'tsj-cem-label-en' }, enText) : null;
    return el('label', { className: 'tsj-cem-label', for: htmlFor || undefined }, [left, right]);
  }

  function normalizeTags(rawTags, tagsJson) {
    if (Array.isArray(rawTags)) {
      return rawTags.map((x) => String(x || '').trim()).filter(Boolean);
    }
    if (typeof rawTags === 'string' && rawTags.trim()) {
      return rawTags.split(',').map((x) => x.trim()).filter(Boolean);
    }
    if (typeof tagsJson === 'string' && tagsJson.trim()) {
      try {
        const parsed = JSON.parse(tagsJson);
        if (Array.isArray(parsed)) {
          return parsed.map((x) => String(x || '').trim()).filter(Boolean);
        }
      } catch (_) {}
    }
    return [];
  }

  function normalizeTimeForInput(t) {
    const s = String(t || '').trim();
    if (!s) return '12:00:00';
    const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(s);
    if (!m) return '12:00:00';
    const hh = String(Math.min(23, Math.max(0, Number(m[1])))).padStart(2, '0');
    const mm = String(Math.min(59, Math.max(0, Number(m[2])))).padStart(2, '0');
    const ss = String(Math.min(59, Math.max(0, Number(m[3] || 0)))).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function todayIsoDate() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDaysIso(days) {
    const d = new Date();
    const n = Number(days);
    d.setDate(d.getDate() + (Number.isFinite(n) ? n : 0));
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function readStoredTsjSettings() {
    const merged = {};
    try {
      const storage = (root && root.localStorage) || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (storage && typeof storage.getItem === 'function') {
        const keys = ['tsjSettings', 'tsj_settings', 'tsj9_settings_v1'];
        for (let i = 0; i < keys.length; i += 1) {
          const raw = storage.getItem(keys[i]);
          if (raw) {
            try {
              const parsed = JSON.parse(raw);
              if (parsed && typeof parsed === 'object') Object.assign(merged, parsed);
            } catch (_) {}
          }
        }
      }
    } catch (_) {}
    try {
      if (root && root.TsjSettingsCenter && typeof root.TsjSettingsCenter.loadStoredSettings === 'function') {
        const sc = root.TsjSettingsCenter.loadStoredSettings();
        if (sc && typeof sc === 'object') Object.assign(merged, sc);
      }
    } catch (_) {}
    try {
      const winSettings = (typeof window !== 'undefined' && window.__tsjSettings) || (root && root.__tsjSettings);
      if (winSettings && typeof winSettings === 'object') {
        Object.assign(merged, winSettings);
      }
    } catch (_) {}
    return merged;
  }

  function parseNonNegNumber(val, fallback) {
    if (typeof val === 'boolean' || val === null || val === undefined) return fallback;
    if (typeof val === 'string' && !val.trim()) return fallback;
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  }

  function getConsultationDefaults() {
    const settings = readStoredTsjSettings();
    const defaultDakshinaAmount = parseNonNegNumber(settings.defaultDakshinaAmount, 501);
    const defaultFollowupDays = Math.floor(parseNonNegNumber(settings.defaultFollowupDays, 15));

    return {
      defaultDakshinaAmount,
      defaultFollowupDays,
      defaultFollowupDate: addDaysIso(defaultFollowupDays)
    };
  }

  function sanitizeFilename(name, fallback) {
    const base = String(name || fallback || 'client')
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]+/g, '_')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 64);
    return base || fallback || 'client';
  }

  function closeActiveModal() {
    if (typeof activeModalClose === 'function') {
      const fn = activeModalClose;
      activeModalClose = null;
      fn();
    }
  }

  function mountModal({ title, subtitle, compact, bodyNodes, footerNodes, onClose }) {
    ensureStyles();
    closeActiveModal();
    if (typeof document !== 'undefined' && document.querySelectorAll) {
      const stale = document.querySelectorAll('.' + OVERLAY_CLASS);
      for (let i = 0; i < stale.length; i += 1) {
        if (stale[i] && stale[i].parentNode) stale[i].parentNode.removeChild(stale[i]);
      }
    }

    const prevFocus = typeof document !== 'undefined' ? document.activeElement : null;
    const titleId = `tsj-cem-title-${Date.now()}`;

    const closeBtn = el('button', {
      type: 'button',
      className: 'tsj-cem-close',
      'aria-label': 'बंद करें / Close'
    }, '×');

    const header = el('div', { className: 'tsj-cem-header' }, [
      el('div', { className: 'tsj-cem-title-wrap' }, [
        el('h2', { id: titleId, className: 'tsj-cem-title' }, title),
        subtitle ? el('p', { className: 'tsj-cem-subtitle' }, subtitle) : null
      ]),
      closeBtn
    ]);

    const body = el('div', { className: 'tsj-cem-body' }, bodyNodes);
    const footer = el('div', { className: 'tsj-cem-footer' }, footerNodes);

    const dialog = el('div', {
      className: compact ? 'tsj-cem-dialog tsj-cem-dialog--compact' : 'tsj-cem-dialog',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': titleId
    }, [header, body, footer]);

    const overlay = el('div', { className: OVERLAY_CLASS }, [dialog]);

    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKeyDown);
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (activeModalClose === close) activeModalClose = null;
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch (_) {}
      }
      if (typeof onClose === 'function') {
        try { onClose(); } catch (_) {}
      }
    }

    function onKeyDown(ev) {
      if (ev && (ev.key === 'Escape' || ev.key === 'Esc')) {
        if (typeof ev.preventDefault === 'function') ev.preventDefault();
        close();
      }
    }

    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) close();
    });
    document.addEventListener('keydown', onKeyDown);

    document.body.appendChild(overlay);
    activeModalClose = close;

    return { overlay, dialog, body, footer, close };
  }

  /* --------------------------------------------------------------------------
   * 3. Modal 1: openEditClientModal(rec, { api, onSaved })
   * -------------------------------------------------------------------------- */
  function openEditClientModal(rec, options) {
    const record = rec && typeof rec === 'object' ? rec : {};
    const opts = options && typeof options === 'object' ? options : {};
    const api = resolveApi(opts);
    const onSaved = typeof opts.onSaved === 'function' ? opts.onSaved : null;

    const uid = String(Date.now());
    const clientId = record.client_id || (!record.chart && !record.raw_chart_json && !record.ayanamsa_code ? record.id : null) || record.id || null;
    const chartId = record.latest_chart_id || (record.client_id ? record.id : null) || null;
    const initialTags = normalizeTags(record.tags, record.tags_json);

    const errorBox = el('div', { className: 'tsj-cem-alert tsj-cem-alert--error', role: 'alert', hidden: true });

    const nameInput = el('input', {
      id: `tsj-cem-name-${uid}`,
      type: 'text',
      className: 'tsj-cem-input',
      value: record.display_name || record.name || '',
      placeholder: 'उदा. पं. राम शर्मा / Ram Sharma',
      autocomplete: 'off'
    });

    const genderSelect = el('select', {
      id: `tsj-cem-gender-${uid}`,
      className: 'tsj-cem-select'
    }, [
      el('option', { value: '' }, 'चुनें / Select'),
      el('option', { value: 'male' }, 'पुरुष / Male'),
      el('option', { value: 'female' }, 'स्त्री / Female'),
      el('option', { value: 'other' }, 'अन्य / Other'),
      el('option', { value: 'prefer_not_to_say' }, 'अज्ञात / Prefer not to say')
    ]);
    genderSelect.value = record.gender || '';

    const dobInput = el('input', {
      id: `tsj-cem-dob-${uid}`,
      type: 'date',
      className: 'tsj-cem-input',
      value: record.birth_date || ''
    });

    const tobInput = el('input', {
      id: `tsj-cem-tob-${uid}`,
      type: 'time',
      step: '1',
      className: 'tsj-cem-input',
      value: normalizeTimeForInput(record.birth_time)
    });

    const placeInput = el('input', {
      id: `tsj-cem-place-${uid}`,
      type: 'text',
      className: 'tsj-cem-input',
      value: record.place_name || '',
      placeholder: 'शहर खोजें / Search city (e.g. Guna, Ujjain, Bhopal...)',
      autocomplete: 'off',
      role: 'combobox',
      'aria-autocomplete': 'list',
      'aria-expanded': 'false'
    });

    const cityDropdown = el('ul', {
      id: `tsj-cem-city-list-${uid}`,
      className: 'tsj-cem-city-list',
      role: 'listbox',
      hidden: true
    });

    const latInput = el('input', {
      id: `tsj-cem-lat-${uid}`,
      type: 'number',
      step: '0.0001',
      min: '-90',
      max: '90',
      className: 'tsj-cem-input',
      value: record.latitude !== undefined && record.latitude !== null && record.latitude !== '' && Number.isFinite(Number(record.latitude)) ? String(record.latitude) : '',
      placeholder: '24.6467'
    });

    const lonInput = el('input', {
      id: `tsj-cem-lon-${uid}`,
      type: 'number',
      step: '0.0001',
      min: '-180',
      max: '180',
      className: 'tsj-cem-input',
      value: record.longitude !== undefined && record.longitude !== null && record.longitude !== '' && Number.isFinite(Number(record.longitude)) ? String(record.longitude) : '',
      placeholder: '77.3114'
    });

    const tzInput = el('input', {
      id: `tsj-cem-tz-${uid}`,
      type: 'text',
      className: 'tsj-cem-input',
      value: record.timezone || 'Asia/Kolkata',
      placeholder: 'Asia/Kolkata'
    });

    let selectedCountryCode = record.country_code || 'IN';

    const tagsInput = el('input', {
      id: `tsj-cem-tags-${uid}`,
      type: 'text',
      className: 'tsj-cem-input',
      value: initialTags.join(', '),
      placeholder: 'VIP, विवाह, करियर (कॉमा से अलग करें / comma-separated)'
    });
    const tagsPreview = el('div', { className: 'tsj-cem-chips' });

    function renderTagChips() {
      tagsPreview.textContent = '';
      const arr = normalizeTags(tagsInput.value);
      for (let i = 0; i < arr.length; i += 1) {
        tagsPreview.appendChild(el('span', { className: 'tsj-cem-chip' }, `#${arr[i]}`));
      }
    }
    renderTagChips();
    tagsInput.addEventListener('input', renderTagChips);

    const notesInput = el('textarea', {
      id: `tsj-cem-notes-${uid}`,
      className: 'tsj-cem-textarea',
      rows: '3',
      value: record.notes || '',
      placeholder: 'जातक के बारे में मुख्य विवरण / Client background & notes...'
    });
    notesInput.value = record.notes || '';

    // Live City Autocomplete (via api.searchCities)
    let cityDebounce = null;
    let blurTimer = null;
    let cityResults = [];
    let activeCityIdx = -1;
    let cityRequestSeq = 0;

    function hideCityList() {
      cityDropdown.hidden = true;
      placeInput.setAttribute('aria-expanded', 'false');
      activeCityIdx = -1;
    }

    function applyCitySelection(city) {
      if (!city) return;
      const label = city.name || city.place_name || city.city || '';
      const lat = city.lat !== undefined ? city.lat : city.latitude;
      const lon = city.lon !== undefined ? city.lon : city.longitude;
      const tz = city.tz || city.timezone || 'Asia/Kolkata';
      if (label) placeInput.value = label;
      if (lat !== undefined && lat !== null && Number.isFinite(Number(lat))) latInput.value = String(lat);
      if (lon !== undefined && lon !== null && Number.isFinite(Number(lon))) lonInput.value = String(lon);
      if (tz) tzInput.value = String(tz);
      if (city.cc || city.country_code) selectedCountryCode = String(city.cc || city.country_code);
      hideCityList();
    }

    function highlightCityItem(idx) {
      activeCityIdx = idx;
      const items = cityDropdown.querySelectorAll('.tsj-cem-city-item');
      for (let i = 0; i < items.length; i += 1) {
        if (i === idx) items[i].classList.add('tsj-cem-city-item--active');
        else items[i].classList.remove('tsj-cem-city-item--active');
      }
    }

    function renderCityDropdown(list) {
      cityResults = Array.isArray(list) ? list : [];
      cityDropdown.textContent = '';
      activeCityIdx = -1;
      if (!cityResults.length) {
        hideCityList();
        return;
      }
      for (let i = 0; i < cityResults.length; i += 1) {
        const c = cityResults[i];
        const primary = c.hi ? `${c.name} (${c.hi})` : (c.name || c.place_name || '');
        const latVal = c.lat !== undefined ? c.lat : c.latitude;
        const lonVal = c.lon !== undefined ? c.lon : c.longitude;
        const tzVal = c.tz || c.timezone || 'Asia/Kolkata';
        const latNum = Number(latVal);
        const lonNum = Number(lonVal);
        const coordTxt = (Number.isFinite(latNum) && Number.isFinite(lonNum))
          ? `${Math.abs(latNum).toFixed(4)}°${latNum >= 0 ? 'N' : 'S'}, ${Math.abs(lonNum).toFixed(4)}°${lonNum >= 0 ? 'E' : 'W'}`
          : '—';
        const meta = `${coordTxt} · ${tzVal}`;
        const li = el('li', {
          className: 'tsj-cem-city-item',
          role: 'option'
        }, [
          el('span', null, primary),
          el('span', { className: 'tsj-cem-city-meta' }, meta)
        ]);
        li.addEventListener('mousedown', (ev) => {
          ev.preventDefault();
          applyCitySelection(c);
        });
        cityDropdown.appendChild(li);
      }
      cityDropdown.hidden = false;
      placeInput.setAttribute('aria-expanded', 'true');
    }

    async function queryCities(q) {
      if (!api || typeof api.searchCities !== 'function') return;
      const seq = ++cityRequestSeq;
      try {
        const matches = await api.searchCities(String(q || '').trim());
        if (seq !== cityRequestSeq) return;
        renderCityDropdown(matches);
      } catch (_) {
        if (seq === cityRequestSeq) hideCityList();
      }
    }

    placeInput.addEventListener('input', () => {
      if (cityDebounce) clearTimeout(cityDebounce);
      const q = placeInput.value.trim();
      cityDebounce = setTimeout(() => {
        queryCities(q);
      }, 150);
    });

    placeInput.addEventListener('focus', () => {
      if (api && typeof api.searchCities === 'function') {
        queryCities(placeInput.value.trim());
      }
    });

    placeInput.addEventListener('blur', () => {
      if (blurTimer) clearTimeout(blurTimer);
      blurTimer = setTimeout(hideCityList, 140);
    });

    placeInput.addEventListener('keydown', (ev) => {
      if (cityDropdown.hidden || !cityResults.length) return;
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        highlightCityItem((activeCityIdx + 1) % cityResults.length);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        highlightCityItem((activeCityIdx - 1 + cityResults.length) % cityResults.length);
      } else if (ev.key === 'Enter' && activeCityIdx >= 0) {
        ev.preventDefault();
        applyCitySelection(cityResults[activeCityIdx]);
      } else if (ev.key === 'Escape') {
        ev.stopPropagation();
        hideCityList();
      }
    });

    const cancelBtn = el('button', { type: 'button', className: 'tsj-cem-btn' }, 'रद्द करें / Cancel');
    const saveBtn = el('button', { type: 'button', className: 'tsj-cem-btn tsj-cem-btn--primary' }, 'सहेजें व कुंडली गणना करें / Save & Recalculate');

    const form = el('form', { className: 'tsj-cem-body', autocomplete: 'off' }, [
      errorBox,
      el('div', { className: 'tsj-cem-grid' }, [
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('जातक का नाम', 'Display Name', nameInput.id, true),
          nameInput
        ]),
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('लिंग', 'Gender', genderSelect.id, false),
          genderSelect
        ])
      ]),
      el('div', { className: 'tsj-cem-grid' }, [
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('जन्म तिथि', 'Birth Date', dobInput.id, true),
          dobInput
        ]),
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('जन्म समय', 'Birth Time', tobInput.id, true),
          tobInput
        ])
      ]),
      el('div', { className: 'tsj-cem-field' }, [
        makeLabel('जन्म स्थान (शहर खोजें)', 'Birth Place · Autocomplete', placeInput.id, true),
        placeInput,
        cityDropdown
      ]),
      el('div', { className: 'tsj-cem-grid-3' }, [
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('अक्षांश', 'Latitude', latInput.id, false),
          latInput
        ]),
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('देशांतर', 'Longitude', lonInput.id, false),
          lonInput
        ]),
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('टाइम ज़ोन', 'Timezone', tzInput.id, false),
          tzInput
        ])
      ]),
      el('div', { className: 'tsj-cem-field' }, [
        makeLabel('टैग्स', 'Tags', tagsInput.id, false),
        tagsInput,
        tagsPreview
      ]),
      el('div', { className: 'tsj-cem-field' }, [
        makeLabel('नोट्स', 'Notes', notesInput.id, false),
        notesInput
      ])
    ]);

    const modal = mountModal({
      title: 'जातक विवरण संपादित करें · Edit Client & Chart',
      subtitle: record.display_name ? `${record.display_name}${record.birth_date ? ` · ${record.birth_date}` : ''}` : 'नया या अपडेट जातक विवरण',
      compact: false,
      bodyNodes: [form],
      footerNodes: [cancelBtn, saveBtn],
      onClose: () => {
        if (cityDebounce) {
          clearTimeout(cityDebounce);
          cityDebounce = null;
        }
        if (blurTimer) {
          clearTimeout(blurTimer);
          blurTimer = null;
        }
      }
    });
    // Avoid double padding since form replaces inner spacing cleanly
    modal.body.style.padding = '0';

    function showError(msg) {
      errorBox.textContent = String(msg || 'अज्ञात त्रुटि / Unknown error');
      errorBox.hidden = false;
    }

    async function handleSave() {
      errorBox.hidden = true;
      const displayName = nameInput.value.trim();
      const gender = genderSelect.value || null;
      const birthDate = dobInput.value.trim();
      const birthTime = normalizeTimeForInput(tobInput.value);
      const placeName = placeInput.value.trim();
      const latRaw = latInput.value.trim();
      const lonRaw = lonInput.value.trim();
      const latitude = latRaw === '' ? null : Number(latRaw);
      const longitude = lonRaw === '' ? null : Number(lonRaw);
      const timezone = tzInput.value.trim() || 'Asia/Kolkata';
      const tags = normalizeTags(tagsInput.value);
      const notes = notesInput.value.trim();

      if (!displayName) {
        showError('कृपया जातक का नाम दर्ज करें। / Please enter the client display name.');
        nameInput.focus();
        return;
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
        showError('कृपया मान्य जन्म तिथि (YYYY-MM-DD) चुनें। / Please select a valid birth date.');
        dobInput.focus();
        return;
      }
      if (!placeName) {
        showError('कृपया जन्म स्थान दर्ज करें या सूची से चुनें। / Please enter or select a birth place.');
        placeInput.focus();
        return;
      }
      if (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) {
        showError('अक्षांश (Latitude) -90 से 90 के बीच होना चाहिए।');
        latInput.focus();
        return;
      }
      if (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) {
        showError('देशांतर (Longitude) -180 से 180 के बीच होना चाहिए।');
        lonInput.focus();
        return;
      }

      if (!api) {
        showError('Astro API उपलब्ध नहीं है। / Astro API is unavailable.');
        return;
      }

      saveBtn.disabled = true;
      cancelBtn.disabled = true;
      const prevLabel = saveBtn.textContent;
      saveBtn.textContent = 'सहेजा जा रहा है... / Saving & Calculating...';

      try {
        let resolvedClientId = clientId;
        let resolvedChartId = chartId;
        let calcResult = null;

        if (typeof api.saveClient === 'function') {
          const saveRes = await api.saveClient({
            id: resolvedClientId || undefined,
            displayName,
            gender,
            phone: record.phone || '',
            email: record.email || '',
            notes,
            tags,
            birthDate,
            birthTime,
            placeName,
            countryCode: selectedCountryCode,
            latitude,
            longitude,
            timezone,
            timeAccuracy: record.time_accuracy || 'exact',
            createDraftChart: false,
            calculateNow: false
          });
          if (saveRes && saveRes.error) throw new Error(saveRes.error);
          if (saveRes && saveRes.id) resolvedClientId = saveRes.id;
          if (saveRes && saveRes.chartId) resolvedChartId = saveRes.chartId;
        }

        const canPersistRecalc = Boolean(resolvedChartId || resolvedClientId);
        if (canPersistRecalc && typeof api.recalculateChart === 'function') {
          calcResult = await api.recalculateChart({
            chartId: resolvedChartId || undefined,
            clientId: resolvedClientId || undefined,
            displayName,
            gender,
            birthDate,
            birthTime,
            placeName,
            latitude,
            longitude,
            timezone,
            notes,
            tags
          });
          if (calcResult && calcResult.error) throw new Error(calcResult.error);
        } else if (typeof api.calculateChart === 'function') {
          calcResult = await api.calculateChart({
            clientId: resolvedClientId || undefined,
            chartId: resolvedChartId || undefined,
            displayName,
            gender,
            birthDate,
            birthTime,
            placeName,
            latitude: latitude !== null ? latitude : 24.6467,
            longitude: longitude !== null ? longitude : 77.3114,
            timezone,
            notes,
            tags
          });
          if (calcResult && calcResult.error) throw new Error(calcResult.error);
        } else {
          throw new Error('कुंडली गणना API उपलब्ध नहीं है। / Neither recalculateChart nor calculateChart is available.');
        }

        if (calcResult && calcResult.chartId) resolvedChartId = calcResult.chartId;

        const updatedRecord = Object.assign({}, record, {
          id: record.client_id ? (resolvedChartId || record.id) : (resolvedClientId || record.id),
          client_id: resolvedClientId || record.client_id || record.id,
          latest_chart_id: resolvedChartId || record.latest_chart_id || null,
          display_name: displayName,
          gender,
          birth_date: birthDate,
          birth_time: birthTime,
          place_name: placeName,
          country_code: selectedCountryCode,
          latitude,
          longitude,
          timezone,
          notes,
          tags,
          tags_json: JSON.stringify(tags),
          chart: (calcResult && calcResult.chart) ? calcResult.chart : (calcResult && calcResult.planets ? calcResult : record.chart),
          updated_at: new Date().toISOString()
        });

        modal.close();
        if (onSaved) onSaved(updatedRecord);
      } catch (err) {
        showError(err && err.message ? err.message : String(err));
        saveBtn.disabled = false;
        cancelBtn.disabled = false;
        saveBtn.textContent = prevLabel;
      }
    }

    cancelBtn.addEventListener('click', modal.close);
    saveBtn.addEventListener('click', handleSave);
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      handleSave();
    });

    setTimeout(() => {
      try { nameInput.focus(); } catch (_) {}
    }, 20);

    return { close: modal.close, overlay: modal.overlay, dialog: modal.dialog };
  }

  /* --------------------------------------------------------------------------
   * 4. Modal 2: openDeleteConfirmModal(rec, { api, onDeleted })
   * -------------------------------------------------------------------------- */
  function openDeleteConfirmModal(rec, options) {
    const record = rec && typeof rec === 'object' ? rec : {};
    const opts = options && typeof options === 'object' ? options : {};
    const api = resolveApi(opts);
    const onDeleted = typeof opts.onDeleted === 'function' ? opts.onDeleted : null;

    const uid = String(Date.now());
    const isChartRow = Boolean(record.client_id || record.chart || record.raw_chart_json || record.ayanamsa_code);
    const chartId = record.client_id ? record.id : (record.latest_chart_id || (isChartRow ? record.id : null));
    const clientId = record.client_id || (!isChartRow ? record.id : null) || null;
    const displayName = record.display_name || record.name || 'अनाम जातक / Unnamed Client';
    const dobLine = [
      record.birth_date ? `जन्म तिथि / DOB: ${record.birth_date}` : null,
      record.birth_time ? `समय: ${record.birth_time}` : null,
      record.place_name ? `स्थान: ${record.place_name}` : null
    ].filter(Boolean).join(' · ') || 'जन्म विवरण उपलब्ध नहीं / Birth details not set';

    const errorBox = el('div', { className: 'tsj-cem-alert tsj-cem-alert--error', role: 'alert', hidden: true });

    const warningBox = el('div', { className: 'tsj-cem-alert tsj-cem-alert--warn' },
      'चेतावनी / Warning: यह क्रिया चयनित कुंडली रिकॉर्ड को स्थायी रूप से हटा देगी। कृपया आगे बढ़ने से पहले जातक का नाम व जन्म तिथि सत्यापित करें। This action cannot be undone.'
    );

    const summaryCard = el('div', { className: 'tsj-cem-summary-card' }, [
      el('div', { className: 'tsj-cem-summary-name' }, displayName),
      el('div', { className: 'tsj-cem-summary-meta' }, dobLine)
    ]);

    const canArchive = Boolean(api && typeof api.archiveClient === 'function' && clientId);
    const canDeleteChart = Boolean(api && typeof api.deleteChart === 'function' && chartId);

    const archiveCheck = el('input', {
      id: `tsj-cem-archive-${uid}`,
      type: 'checkbox',
      checked: Boolean(opts.archiveClient || (!canDeleteChart && canArchive))
    });

    const archiveRow = canArchive ? el('label', { className: 'tsj-cem-check-row', for: archiveCheck.id }, [
      archiveCheck,
      el('span', null, 'जातक प्रोफ़ाइल को भी आर्काइव करें / Also archive client profile')
    ]) : null;

    const cancelBtn = el('button', { type: 'button', className: 'tsj-cem-btn' }, 'रद्द करें / Cancel');
    const confirmBtn = el('button', { type: 'button', className: 'tsj-cem-btn tsj-cem-btn--danger' },
      canDeleteChart ? 'हाँ, हटाएँ / Confirm Delete' : 'हाँ, आर्काइव करें / Archive Client'
    );

    const modal = mountModal({
      title: 'हटाने की पुष्टि करें · Confirm Delete',
      subtitle: displayName,
      compact: true,
      bodyNodes: [errorBox, summaryCard, warningBox, archiveRow],
      footerNodes: [cancelBtn, confirmBtn]
    });

    async function handleDelete() {
      errorBox.hidden = true;
      if (!api) {
        errorBox.textContent = 'Astro API उपलब्ध नहीं है। / Astro API is unavailable.';
        errorBox.hidden = false;
        return;
      }

      confirmBtn.disabled = true;
      cancelBtn.disabled = true;
      const prevLabel = confirmBtn.textContent;
      confirmBtn.textContent = 'हटाया जा रहा है... / Deleting...';

      try {
        let chartDeleted = false;
        let clientArchived = false;

        if (canDeleteChart) {
          const delRes = await api.deleteChart({ chartId });
          if (delRes && delRes.error) throw new Error(delRes.error);
          chartDeleted = Boolean(delRes === undefined || delRes.deleted !== false);
        }

        if (canArchive && (archiveCheck.checked || !canDeleteChart)) {
          const archRes = await api.archiveClient(clientId);
          if (archRes && archRes.error) throw new Error(archRes.error);
          clientArchived = Boolean(archRes === undefined || archRes.archived !== false);
        }

        if (!canDeleteChart && !canArchive) {
          throw new Error('deleteChart या archiveClient API उपलब्ध नहीं है।');
        }

        modal.close();
        if (onDeleted) {
          onDeleted({ deleted: chartDeleted, archived: clientArchived, chartId, clientId, record });
        }
      } catch (err) {
        errorBox.textContent = err && err.message ? err.message : String(err);
        errorBox.hidden = false;
        confirmBtn.disabled = false;
        cancelBtn.disabled = false;
        confirmBtn.textContent = prevLabel;
      }
    }

    cancelBtn.addEventListener('click', modal.close);
    confirmBtn.addEventListener('click', handleDelete);

    setTimeout(() => {
      try { cancelBtn.focus(); } catch (_) {}
    }, 20);

    return { close: modal.close, overlay: modal.overlay, dialog: modal.dialog };
  }

  /* --------------------------------------------------------------------------
   * 5. Modal 3: openConsultationQuickModal(rec, { api, onSaved })
   * -------------------------------------------------------------------------- */
  function openConsultationQuickModal(rec, options) {
    const record = rec && typeof rec === 'object' ? rec : {};
    const opts = options && typeof options === 'object' ? options : {};
    const api = resolveApi(opts);
    const onSaved = typeof opts.onSaved === 'function' ? opts.onSaved : null;

    const uid = String(Date.now());
    const clientId = record.client_id || record.id || '';
    const displayName = record.display_name || record.name || 'जातक / Client';

    const errorBox = el('div', { className: 'tsj-cem-alert tsj-cem-alert--error', role: 'alert', hidden: true });

    const topicInput = el('input', {
      id: `tsj-cem-topic-${uid}`,
      type: 'text',
      className: 'tsj-cem-input',
      value: record.topic || opts.topic || '',
      placeholder: 'उदा. विवाह मुहूर्त, करियर बदलाव, स्वास्थ्य / Topic'
    });

    const topicPresets = ['विवाह / Marriage', 'करियर / Career', 'व्यापार / Business', 'स्वास्थ्य / Health', 'सन्तान / Progeny', 'उपाय / Remedies'];
    const topicChips = el('div', { className: 'tsj-cem-chips' });
    for (let i = 0; i < topicPresets.length; i += 1) {
      const label = topicPresets[i];
      const chipBtn = el('button', { type: 'button', className: 'tsj-cem-chip-btn' }, label);
      chipBtn.addEventListener('click', () => {
        topicInput.value = label;
        topicInput.focus();
      });
      topicChips.appendChild(chipBtn);
    }

    const notesInput = el('textarea', {
      id: `tsj-cem-cnotes-${uid}`,
      className: 'tsj-cem-textarea',
      rows: '4',
      placeholder: 'परामर्श का मुख्य निष्कर्ष, दशा फलादेश व सुझाए गए उपाय लिखें... / Enter consultation summary & remedies'
    });
    notesInput.value = opts.notes || '';

    const consultDefaults = getConsultationDefaults();
    const initialFee = (opts.feeAmount !== undefined && opts.feeAmount !== null && opts.feeAmount !== '')
      ? String(opts.feeAmount)
      : String(consultDefaults.defaultDakshinaAmount);

    const feeInput = el('input', {
      id: `tsj-cem-fee-${uid}`,
      type: 'number',
      min: '0',
      step: '1',
      className: 'tsj-cem-input',
      value: initialFee,
      placeholder: `₹ ${consultDefaults.defaultDakshinaAmount} / 1100 / 2100`
    });

    let paymentStatus = opts.paymentStatus === 'pending' ? 'pending' : 'paid';
    const paidBtn = el('button', {
      type: 'button',
      className: 'tsj-cem-status-btn',
      'data-status': 'paid',
      'aria-pressed': paymentStatus === 'paid' ? 'true' : 'false'
    }, '✓ प्राप्त / Paid');

    const pendingBtn = el('button', {
      type: 'button',
      className: 'tsj-cem-status-btn',
      'data-status': 'pending',
      'aria-pressed': paymentStatus === 'pending' ? 'true' : 'false'
    }, '◷ बकाया / Pending');

    function setPayStatus(next) {
      paymentStatus = next === 'pending' ? 'pending' : 'paid';
      paidBtn.setAttribute('aria-pressed', paymentStatus === 'paid' ? 'true' : 'false');
      pendingBtn.setAttribute('aria-pressed', paymentStatus === 'pending' ? 'true' : 'false');
    }
    paidBtn.addEventListener('click', () => setPayStatus('paid'));
    pendingBtn.addEventListener('click', () => setPayStatus('pending'));

    const rawRecFollow = record.follow_up_at ? String(record.follow_up_at).trim().slice(0, 10) : '';
    const initialFollowUp = opts.followUpAt !== undefined
      ? String(opts.followUpAt || '')
      : (rawRecFollow || consultDefaults.defaultFollowupDate);

    const followUpInput = el('input', {
      id: `tsj-cem-followup-${uid}`,
      type: 'date',
      className: 'tsj-cem-input',
      value: initialFollowUp
    });

    const quickFollowRow = el('div', { className: 'tsj-cem-chips' });
    const followPresets = [
      { label: '+7 दिन / +7d', days: 7 },
      { label: '+15 दिन / +15d', days: 15 },
      { label: '+30 दिन / +30d', days: 30 },
      { label: 'साफ़ करें / Clear', days: null }
    ];
    for (let i = 0; i < followPresets.length; i += 1) {
      const fp = followPresets[i];
      const b = el('button', { type: 'button', className: 'tsj-cem-chip-btn' }, fp.label);
      b.addEventListener('click', () => {
        followUpInput.value = fp.days === null ? '' : addDaysIso(fp.days);
      });
      quickFollowRow.appendChild(b);
    }

    const cancelBtn = el('button', { type: 'button', className: 'tsj-cem-btn' }, 'रद्द करें / Cancel');
    const saveBtn = el('button', { type: 'button', className: 'tsj-cem-btn tsj-cem-btn--primary' }, 'परामर्श सहेजें / Save Consultation');

    const form = el('form', { className: 'tsj-cem-body', autocomplete: 'off' }, [
      errorBox,
      el('div', { className: 'tsj-cem-field' }, [
        makeLabel('परामर्श विषय', 'Consultation Topic', topicInput.id, false),
        topicInput,
        topicChips
      ]),
      el('div', { className: 'tsj-cem-field' }, [
        makeLabel('परामर्श नोट्स', 'Consultation Notes', notesInput.id, true),
        notesInput
      ]),
      el('div', { className: 'tsj-cem-grid' }, [
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('दक्षिणा राशि (₹)', 'Dakshina Fee ₹', feeInput.id, false),
          feeInput
        ]),
        el('div', { className: 'tsj-cem-field' }, [
          makeLabel('भुगतान स्थिति', 'Payment Status', null, false),
          el('div', { className: 'tsj-cem-status-group' }, [paidBtn, pendingBtn])
        ])
      ]),
      el('div', { className: 'tsj-cem-field' }, [
        makeLabel('फॉलो-अप तिथि', 'Follow-up Date', followUpInput.id, false),
        followUpInput,
        quickFollowRow
      ])
    ]);

    const modal = mountModal({
      title: 'त्वरित परामर्श नोट · Quick Consultation Log',
      subtitle: `${displayName}${record.birth_date ? ` · ${record.birth_date}` : ''}`,
      compact: false,
      bodyNodes: [form],
      footerNodes: [cancelBtn, saveBtn]
    });
    modal.body.style.padding = '0';

    function showError(msg) {
      errorBox.textContent = String(msg || 'अज्ञात त्रुटि / Unknown error');
      errorBox.hidden = false;
    }

    async function handleSave() {
      errorBox.hidden = true;
      const notes = notesInput.value.trim();
      const topic = topicInput.value.trim();
      const feeRaw = feeInput.value.trim();
      const feeAmount = feeRaw === '' ? '' : Number(feeRaw);
      const followUpAt = followUpInput.value.trim();

      if (!clientId) {
        showError('जातक आईडी उपलब्ध नहीं है। / Missing client ID.');
        return;
      }
      if (!notes) {
        showError('कृपया परामर्श नोट्स लिखें। / Please enter consultation notes.');
        notesInput.focus();
        return;
      }
      if (feeRaw !== '' && (!Number.isFinite(feeAmount) || feeAmount < 0)) {
        showError('कृपया मान्य दक्षिणा राशि दर्ज करें। / Please enter a valid Dakshina amount.');
        feeInput.focus();
        return;
      }
      if (!api || typeof api.saveConsultation !== 'function') {
        showError('saveConsultation API उपलब्ध नहीं है। / saveConsultation API is unavailable.');
        return;
      }

      saveBtn.disabled = true;
      cancelBtn.disabled = true;
      const prevLabel = saveBtn.textContent;
      saveBtn.textContent = 'सहेजा जा रहा है... / Saving...';

      try {
        const payload = {
          id: opts.consultationId || undefined,
          clientId: String(clientId),
          consultationAt: opts.consultationAt || todayIsoDate(),
          topic,
          notes,
          feeAmount: feeRaw === '' ? '' : feeAmount,
          paymentStatus,
          followUpAt,
          follow_up_at: followUpAt || null
        };
        const res = await api.saveConsultation(payload);
        if (res && res.error) throw new Error(res.error);
        modal.close();
        if (onSaved) onSaved(Object.assign({}, payload, res || {}));
      } catch (err) {
        showError(err && err.message ? err.message : String(err));
        saveBtn.disabled = false;
        cancelBtn.disabled = false;
        saveBtn.textContent = prevLabel;
      }
    }

    cancelBtn.addEventListener('click', modal.close);
    saveBtn.addEventListener('click', handleSave);
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      handleSave();
    });

    setTimeout(() => {
      try { notesInput.focus(); } catch (_) {}
    }, 20);

    return { close: modal.close, overlay: modal.overlay, dialog: modal.dialog };
  }

  /* --------------------------------------------------------------------------
   * 6. Client-Side Blob Download Helpers: JSON & Parashara's Light XML
   * -------------------------------------------------------------------------- */
  function encodeXml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function gregorianToJd(year, month, day, hourDecimal) {
    let y = year;
    let m = month;
    if (m <= 2) { y -= 1; m += 12; }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + (hourDecimal / 24.0) + B - 1524.5;
  }

  function resolveTimezoneOffsetHours(tzStr, birthDateStr, birthTimeStr) {
    const s = String(tzStr || 'Asia/Kolkata').trim();
    if (!s || s === 'Asia/Kolkata' || s === 'Asia/Calcutta' || s === 'IST') return 5.5;
    if (s === 'Asia/Kathmandu' || s === 'Asia/Katmandu') return 5.75;
    if (s === 'UTC' || s === 'GMT' || s === 'Etc/UTC') return 0;

    const offsetMatch = /^([+-])(\d{1,2}):?(\d{2})$/.exec(s);
    if (offsetMatch) {
      const sign = offsetMatch[1] === '-' ? -1 : 1;
      return sign * (Number(offsetMatch[2]) + Number(offsetMatch[3]) / 60);
    }

    // Attempt IANA timezone offset calculation via Intl
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
        const [yy, mm, dd] = String(birthDateStr || '2000-01-01').split('-').map(Number);
        const [hh, mi, ss] = normalizeTimeForInput(birthTimeStr).split(':').map(Number);
        const refUtc = new Date(Date.UTC(yy || 2000, (mm || 1) - 1, dd || 1, hh || 12, mi || 0, ss || 0));
        const fmt = new Intl.DateTimeFormat('en-US', {
          timeZone: s,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        const parts = fmt.formatToParts(refUtc);
        const map = {};
        for (let i = 0; i < parts.length; i += 1) map[parts[i].type] = Number(parts[i].value);
        const tzAsUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour === 24 ? 0 : map.hour, map.minute, map.second);
        const diffHours = (tzAsUtc - refUtc.getTime()) / 3600000;
        if (Number.isFinite(diffHours) && Math.abs(diffHours) <= 14) return diffHours;
      }
    } catch (_) {}

    return 5.5;
  }

  function triggerBlobDownload(content, filename, mimeType) {
    try {
      const cap = typeof window !== 'undefined' ? window.Capacitor : null;
      const fs = cap && cap.Plugins && cap.Plugins.Filesystem;
      const sh = cap && cap.Plugins && cap.Plugins.Share;
      if (fs && sh && typeof fs.writeFile === 'function' && typeof sh.share === 'function') {
        const textVal = typeof content === 'string' ? content : String(content || '');
        Promise.resolve().then(async () => {
          await fs.writeFile({ path: filename, data: textVal, directory: 'CACHE', encoding: 'utf8' });
          const uriRes = await fs.getUri({ path: filename, directory: 'CACHE' });
          if (uriRes && uriRes.uri) {
            await sh.share({ title: filename, files: [uriRes.uri], dialogTitle: filename });
          }
        }).catch(() => {});
        return true;
      }
    } catch (_) {}
    if (typeof document === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return false;
    }
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      if (link.parentNode) link.parentNode.removeChild(link);
      try { URL.revokeObjectURL(url); } catch (_) {}
    }, 100);
    return true;
  }

  function buildClientJsonString(rec) {
    const record = rec && typeof rec === 'object' ? rec : {};
    let parsedChart = record.chart || null;
    if (!parsedChart && typeof record.raw_chart_json === 'string' && record.raw_chart_json.trim()) {
      try { parsedChart = JSON.parse(record.raw_chart_json); } catch (_) {}
    }

    const payload = {
      schema: 'tsj-client-export-v1',
      software: 'Tekri Sarkar Jyotish (TSJ 9.0)',
      exported_at: new Date().toISOString(),
      client: {
        id: record.client_id || record.id || null,
        chart_id: record.client_id ? record.id : (record.latest_chart_id || null),
        display_name: record.display_name || record.name || '',
        gender: record.gender || null,
        phone: record.phone || '',
        email: record.email || '',
        tags: normalizeTags(record.tags, record.tags_json),
        notes: record.notes || ''
      },
      birth_details: {
        birth_date: record.birth_date || null,
        birth_time: record.birth_time ? normalizeTimeForInput(record.birth_time) : null,
        place_name: record.place_name || '',
        country_code: record.country_code || 'IN',
        latitude: record.latitude !== undefined && record.latitude !== null && record.latitude !== '' && Number.isFinite(Number(record.latitude)) ? Number(record.latitude) : null,
        longitude: record.longitude !== undefined && record.longitude !== null && record.longitude !== '' && Number.isFinite(Number(record.longitude)) ? Number(record.longitude) : null,
        timezone: record.timezone || (parsedChart && parsedChart.meta && parsedChart.meta.timezone) || 'Asia/Kolkata',
        time_accuracy: record.time_accuracy || 'exact'
      },
      chart: parsedChart
    };

    return JSON.stringify(payload, null, 2);
  }

  function exportClientJson(rec) {
    const record = rec && typeof rec === 'object' ? rec : {};
    const content = buildClientJsonString(record);
    const slug = sanitizeFilename(record.display_name || record.name, 'kundli_client');
    const dobPart = record.birth_date ? `_${String(record.birth_date).replace(/[^0-9-]/g, '')}` : '';
    const filename = `${slug}${dobPart}.json`;
    const downloaded = triggerBlobDownload(content, filename, 'application/json;charset=utf-8');
    return { ok: true, downloaded, filename, content };
  }

  function buildParasharaXmlString(rec) {
    const record = rec && typeof rec === 'object' ? rec : {};
    const fullName = String(record.display_name || record.name || 'Kundli').trim();
    const parts = fullName.split(/\s+/);
    let firstName = fullName;
    let lastName = '';
    if (parts.length >= 2) {
      lastName = parts[parts.length - 1];
      firstName = parts.slice(0, -1).join(' ');
    }

    const genderCode = record.gender === 'female' ? 1 : 0;
    const bDate = String(record.birth_date || '2000-01-01');
    const bTime = normalizeTimeForInput(record.birth_time || '12:00:00');
    const tzStr = String(record.timezone || (record.chart && record.chart.meta && record.chart.meta.timezone) || 'Asia/Kolkata');

    const [yy, mm, dd] = bDate.split('-').map(Number);
    const [hh, mi, ss] = bTime.split(':').map(Number);
    const localHourDec = (hh || 0) + (mi || 0) / 60 + (ss || 0) / 3600;
    const jdLocal = gregorianToJd(yy || 2000, mm || 1, dd || 1, localHourDec);
    const tzOffsetHours = resolveTimezoneOffsetHours(tzStr, bDate, bTime);

    const lat = Number.isFinite(Number(record.latitude)) && record.latitude !== '' && record.latitude !== null ? Number(record.latitude) : 24.6467;
    const lon = Number.isFinite(Number(record.longitude)) && record.longitude !== '' && record.longitude !== null ? Number(record.longitude) : 77.3114;

    // Parashara's Light convention: Longitude & TimeZone are East-negative
    const xmlLat = lat.toFixed(7);
    const xmlLon = (-lon).toFixed(7);
    const xmlTz = (-tzOffsetHours).toFixed(7);

    const placeParts = String(record.place_name || '').split(',').map((s) => s.trim()).filter(Boolean);
    const city = placeParts[0] || '';
    const state = placeParts.length >= 3
      ? placeParts[1]
      : (placeParts.length === 2 && !/india/i.test(placeParts[1]) ? placeParts[1] : '');
    const country = placeParts.length >= 3
      ? placeParts[2]
      : (placeParts.length === 2 && /india/i.test(placeParts[1])
        ? placeParts[1]
        : (record.country_code === 'IN' || !record.country_code ? 'India' : record.country_code));

    const now = new Date();
    const nowJd = gregorianToJd(
      now.getUTCFullYear(),
      now.getUTCMonth() + 1,
      now.getUTCDate(),
      now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600
    );

    const tagsStr = normalizeTags(record.tags, record.tags_json).join(', ');

    return [
      '<!DOCTYPE BirthData>',
      '<BirthData>',
      '  <BirthInfo>',
      `    <FirstName>${encodeXml(firstName)}</FirstName>`,
      `    <LastName>${encodeXml(lastName)}</LastName>`,
      '    <Sounds></Sounds>',
      `    <Gender>${genderCode}</Gender>`,
      `    <BirthDate>${jdLocal.toFixed(7)}</BirthDate>`,
      `    <Longitude>${xmlLon}</Longitude>`,
      `    <Latitude>${xmlLat}</Latitude>`,
      `    <TimeZone>${xmlTz}</TimeZone>`,
      '    <DST>0.0000000</DST>',
      `    <City>${encodeXml(city)}</City>`,
      `    <State>${encodeXml(state)}</State>`,
      `    <Country>${encodeXml(country)}</Country>`,
      '    <BDLookupMode>S</BDLookupMode>',
      '    <RoddenRating>0</RoddenRating>',
      '  </BirthInfo>',
      '  <Events>',
      '    <Event Id="1"><Name>Today</Name>',
      '      <Description></Description>',
      `      <Date>${nowJd.toFixed(7)}</Date>`,
      `      <Longitude>${xmlLon}</Longitude>`,
      `      <Latitude>${xmlLat}</Latitude>`,
      `      <TimeZone>${xmlTz}</TimeZone>`,
      '      <DST>0.0000000</DST>',
      `      <City>${encodeXml(city)}</City>`,
      `      <State>${encodeXml(state)}</State>`,
      `      <Country>${encodeXml(country)}</Country>`,
      '      <EventLookupMode>D</EventLookupMode>',
      '      <EventClassification></EventClassification>',
      '      <EventNotes></EventNotes>',
      '      <EventRodden>0</EventRodden>',
      '      <IsUsed>0</IsUsed>',
      '    </Event>',
      '  </Events>',
      `  <DetailedNotes>${encodeXml(record.notes || '')}</DetailedNotes>`,
      '  <BirthdataPicklist/>',
      '  <AnimatedPicklist/>',
      '  <MuhurtaPicklist/>',
      '  <FamilyInfo>',
      '    <GrandFather></GrandFather>',
      '    <Father></Father>',
      '    <Mother></Mother>',
      '    <Caste></Caste>',
      '    <Gotra></Gotra>',
      '    <Address1></Address1>',
      '    <Address2></Address2>',
      '    <Address3></Address3>',
      `    <Email>${encodeXml(record.email || '')}</Email>`,
      `    <Phone>${encodeXml(record.phone || '')}</Phone>`,
      `    <Tags>${encodeXml(tagsStr)}</Tags>`,
      '    <Unused1></Unused1>',
      '    <Unused2></Unused2>',
      '    <Unused3></Unused3>',
      '  </FamilyInfo>',
      '  <MuhurtaSessions/>',
      '</BirthData>',
      ''
    ].join('\r\n');
  }

  function exportClientParasharaXml(rec) {
    const record = rec && typeof rec === 'object' ? rec : {};
    const content = buildParasharaXmlString(record);
    const slug = sanitizeFilename(record.display_name || record.name, 'kundli_client');
    const filename = `${slug}_birthdata.xml`;
    const downloaded = triggerBlobDownload(content, filename, 'application/xml;charset=utf-8');
    return { ok: true, downloaded, filename, content };
  }

  return {
    openEditClientModal,
    openDeleteConfirmModal,
    openConsultationQuickModal,
    getConsultationDefaults,
    exportClientJson,
    exportClientParasharaXml,
    buildClientJsonString,
    buildParasharaXmlString,
    closeActiveModal
  };
});
