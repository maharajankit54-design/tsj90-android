'use strict';

/**
 * TSJ 9.0 — Report Studio Preview Modal & Branding Persistence
 * Exposes window.TsjReportPreviewModal = {
 *   openPreviewModal,
 *   closePreviewModal,
 *   loadSavedBranding,
 *   saveBranding,
 *   BRANDING_STORAGE_KEY
 * }
 * 100% CSP-safe: zero inline event handlers (onclick/onchange/etc.).
 */
(function attachTsjReportPreviewModal(root, factory) {
  const exported = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
  root.TsjReportPreviewModal = exported;
})(typeof window !== 'undefined' ? window : globalThis, function createTsjReportPreviewModal(globalObj) {
  const BRANDING_STORAGE_KEY = 'tsj90_report_branding_v1';
  const STYLE_EL_ID = 'tsj-report-preview-modal-styles';
  const MODAL_EL_ID = 'tsj-report-preview-modal-overlay';

  const BRANDING_FIELDS = [
    'brandTitle',
    'brandSub',
    'brandPhone',
    'brandAddress',
    'customNote',
    'panditPhoto',
    'panditQr'
  ];

  const ZOOM_LEVELS = [80, 100, 120];
  let activeCloseFn = null;

  function emptyBranding() {
    return {
      brandTitle: '',
      brandSub: '',
      brandPhone: '',
      brandAddress: '',
      customNote: '',
      panditPhoto: '',
      panditQr: ''
    };
  }

  function cleanBrandStr(v) {
    if (v === undefined || v === null) return '';
    const s = String(v);
    if (s === 'NaN' || s === 'undefined' || s === 'null') return '';
    return s;
  }

  function normalizeBranding(input) {
    const out = emptyBranding();
    if (!input || typeof input !== 'object') return out;
    for (const key of BRANDING_FIELDS) {
      if (input[key] !== undefined && input[key] !== null) {
        out[key] = cleanBrandStr(input[key]);
      }
    }
    if (!out.panditPhoto && input.brandPhoto !== undefined && input.brandPhoto !== null) {
      out.panditPhoto = cleanBrandStr(input.brandPhoto);
    }
    if (!out.panditQr && input.brandQr !== undefined && input.brandQr !== null) {
      out.panditQr = cleanBrandStr(input.brandQr);
    }
    return out;
  }

  function getStorage() {
    try {
      if (globalObj && globalObj.localStorage) return globalObj.localStorage;
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (_) {
      return null;
    }
    return null;
  }

  /**
   * Load persisted Report Studio branding from localStorage.
   */
  function loadSavedBranding() {
    const storage = getStorage();
    if (!storage) return emptyBranding();
    try {
      const raw = storage.getItem(BRANDING_STORAGE_KEY);
      if (!raw) return emptyBranding();
      const parsed = JSON.parse(raw);
      return normalizeBranding(parsed);
    } catch (_) {
      return emptyBranding();
    }
  }

  /**
   * Persist Report Studio branding fields cleanly in localStorage.
   * Merges provided keys with existing saved values so partial updates stay safe.
   */
  function saveBranding(obj) {
    const current = loadSavedBranding();
    const merged = Object.assign({}, current);
    if (obj && typeof obj === 'object') {
      for (const key of BRANDING_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key] !== undefined && obj[key] !== null) {
          merged[key] = cleanBrandStr(obj[key]);
        }
      }
      if (!Object.prototype.hasOwnProperty.call(obj, 'panditPhoto') && Object.prototype.hasOwnProperty.call(obj, 'brandPhoto') && obj.brandPhoto !== undefined && obj.brandPhoto !== null) {
        merged.panditPhoto = cleanBrandStr(obj.brandPhoto);
      }
      if (!Object.prototype.hasOwnProperty.call(obj, 'panditQr') && Object.prototype.hasOwnProperty.call(obj, 'brandQr') && obj.brandQr !== undefined && obj.brandQr !== null) {
        merged.panditQr = cleanBrandStr(obj.brandQr);
      }
    }
    const normalized = normalizeBranding(merged);
    const storage = getStorage();
    if (!storage) return normalized;
    try {
      storage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(normalized));
    } catch (_) {
      // Fallback if large base64 photo/QR exceeds quota: persist text branding fields safely
      try {
        const textOnly = Object.assign({}, normalized, { panditPhoto: '', panditQr: '' });
        storage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(textOnly));
      } catch (__) {
        // Ignore storage quota / privacy mode errors
      }
    }
    return normalized;
  }

  function ensureStyles(doc) {
    if (!doc || doc.getElementById(STYLE_EL_ID)) return;
    const style = doc.createElement('style');
    style.id = STYLE_EL_ID;
    style.textContent = [
      '.tsj-rpm-overlay {',
      '  position: fixed; inset: 0; z-index: 99990;',
      '  background: rgba(24, 15, 10, 0.78);',
      '  backdrop-filter: blur(4px);',
      '  display: flex; flex-direction: column;',
      '  font-family: "Noto Sans Devanagari", "Nirmala UI", "Segoe UI", sans-serif;',
      '}',
      '.tsj-rpm-toolbar {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 12px;',
      '  padding: 10px 16px;',
      '  background: #3B1212; color: #FAF6EE;',
      '  border-bottom: 2px solid #C48B28;',
      '  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);',
      '  flex-shrink: 0;',
      '}',
      '.tsj-rpm-title {',
      '  font-size: 15px; font-weight: 700; color: #FFF8EC;',
      '  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;',
      '  max-width: 40vw;',
      '}',
      '.tsj-rpm-actions {',
      '  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;',
      '}',
      '.tsj-rpm-zoom-group {',
      '  display: inline-flex; align-items: center;',
      '  background: rgba(255, 255, 255, 0.1);',
      '  border: 1px solid rgba(196, 139, 40, 0.55);',
      '  border-radius: 6px; padding: 2px; gap: 2px;',
      '}',
      '.tsj-rpm-btn {',
      '  appearance: none; border: 1px solid transparent; border-radius: 5px;',
      '  padding: 6px 11px; font-size: 13px; font-weight: 600;',
      '  cursor: pointer; font-family: inherit;',
      '  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;',
      '}',
      '.tsj-rpm-zoom-btn {',
      '  background: transparent; color: #FAF6EE; padding: 4px 9px; font-size: 12px;',
      '}',
      '.tsj-rpm-zoom-btn:hover {',
      '  background: rgba(255, 255, 255, 0.16);',
      '}',
      '.tsj-rpm-zoom-btn.is-active {',
      '  background: #C48B28; color: #2B1B12; font-weight: 700;',
      '}',
      '.tsj-rpm-export-btn {',
      '  background: #D96B16; color: #FFFFFF; border-color: #F2A65A;',
      '}',
      '.tsj-rpm-export-btn:hover:not(:disabled) {',
      '  background: #BF590E;',
      '}',
      '.tsj-rpm-export-btn:disabled {',
      '  opacity: 0.65; cursor: wait;',
      '}',
      '.tsj-rpm-close-btn {',
      '  background: rgba(255, 255, 255, 0.12); color: #FAF6EE;',
      '  border-color: rgba(255, 255, 255, 0.28);',
      '}',
      '.tsj-rpm-close-btn:hover {',
      '  background: #8F1D1D; border-color: #E07A7A;',
      '}',
      '.tsj-rpm-stage {',
      '  flex: 1; overflow: auto; padding: 18px;',
      '  display: flex; justify-content: center; align-items: flex-start;',
      '  background: #2A221D;',
      '}',
      '.tsj-rpm-sheet-wrap {',
      '  transform-origin: top center;',
      '  transition: transform 0.16s ease;',
      '  width: 210mm; max-width: calc(100vw - 40px);',
      '  background: #FFFFFF; border-radius: 6px;',
      '  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45);',
      '  overflow: hidden;',
      '}',
      '.tsj-rpm-iframe {',
      '  display: block; width: 100%; height: calc(100vh - 96px); min-height: 620px;',
      '  border: 0; background: #FFFFFF;',
      '}'
    ].join('\n');
    (doc.head || doc.documentElement).appendChild(style);
  }

  function closePreviewModal() {
    if (typeof activeCloseFn === 'function') {
      const fn = activeCloseFn;
      activeCloseFn = null;
      fn();
    }
  }

  /**
   * Open a crisp full-screen Report Preview modal with sandboxed iframe,
   * 80% / 100% / 120% zoom buttons, PDF save action, and Escape-key close.
   */
  function openPreviewModal(html, options) {
    const doc = globalObj && globalObj.document;
    if (!doc || !doc.body) {
      return { close: function noop() {}, setZoom: function noop() {}, getZoom: function getZoom() { return 100; }, modalEl: null, iframeEl: null };
    }

    const opts = options && typeof options === 'object' ? options : {};
    const modalTitle = String(opts.title || 'रिपोर्ट प्रीव्यू').trim() || 'रिपोर्ट प्रीव्यू';
    const onExportPdf = typeof opts.onExportPdf === 'function' ? opts.onExportPdf : null;

    // Close any previously open preview modal first
    closePreviewModal();
    ensureStyles(doc);

    const existing = doc.getElementById(MODAL_EL_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    if (typeof doc.querySelectorAll === 'function') {
      const staleOverlays = doc.querySelectorAll('.tsj-rpm-overlay');
      for (let i = 0; i < staleOverlays.length; i += 1) {
        if (staleOverlays[i] && staleOverlays[i].parentNode) {
          staleOverlays[i].parentNode.removeChild(staleOverlays[i]);
        }
      }
    }
    const prevFocus = doc.activeElement || null;

    const overlay = doc.createElement('div');
    overlay.id = MODAL_EL_ID;
    overlay.className = 'tsj-rpm-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', modalTitle);

    // Toolbar
    const toolbar = doc.createElement('div');
    toolbar.className = 'tsj-rpm-toolbar';

    const titleEl = doc.createElement('div');
    titleEl.className = 'tsj-rpm-title';
    titleEl.textContent = modalTitle;

    const actions = doc.createElement('div');
    actions.className = 'tsj-rpm-actions';

    // Zoom group: 80% / 100% / 120%
    const zoomGroup = doc.createElement('div');
    zoomGroup.className = 'tsj-rpm-zoom-group';
    zoomGroup.setAttribute('role', 'group');
    zoomGroup.setAttribute('aria-label', 'ज़ूम नियंत्रण');

    const zoomButtons = new Map();
    let currentZoom = 100;

    // Stage + sheet wrapper + sandboxed iframe
    const stage = doc.createElement('div');
    stage.className = 'tsj-rpm-stage';

    const sheetWrap = doc.createElement('div');
    sheetWrap.className = 'tsj-rpm-sheet-wrap';

    const iframe = doc.createElement('iframe');
    iframe.className = 'tsj-rpm-iframe';
    iframe.setAttribute('sandbox', 'allow-same-origin');
    iframe.setAttribute('title', modalTitle);
    iframe.srcdoc = String(html || '');

    sheetWrap.appendChild(iframe);
    stage.appendChild(sheetWrap);

    function setZoom(pct) {
      const target = ZOOM_LEVELS.includes(Number(pct)) ? Number(pct) : 100;
      currentZoom = target;
      const scale = target / 100;
      sheetWrap.style.transform = scale === 1 ? 'none' : 'scale(' + scale + ')';
      sheetWrap.style.marginBottom = scale > 1 ? Math.round((scale - 1) * 420) + 'px' : '0px';
      zoomButtons.forEach(function updateBtn(btn, lvl) {
        const isActive = lvl === currentZoom;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }

    ZOOM_LEVELS.forEach(function createZoomBtn(lvl) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'tsj-rpm-btn tsj-rpm-zoom-btn' + (lvl === 100 ? ' is-active' : '');
      btn.textContent = lvl + '%';
      btn.setAttribute('data-zoom', String(lvl));
      btn.setAttribute('aria-pressed', lvl === 100 ? 'true' : 'false');
      btn.addEventListener('click', function onZoomClick() {
        setZoom(lvl);
      });
      zoomButtons.set(lvl, btn);
      zoomGroup.appendChild(btn);
    });

    // Save PDF button
    const exportBtn = doc.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'tsj-rpm-btn tsj-rpm-export-btn';
    exportBtn.textContent = '📄 PDF सेव करें';
    exportBtn.addEventListener('click', function onExportClick() {
      if (!onExportPdf) return;
      exportBtn.disabled = true;
      const origLabel = exportBtn.textContent;
      exportBtn.textContent = '⏳ सेव हो रहा है...';
      try {
        const res = onExportPdf();
        if (res && typeof res.then === 'function') {
          res.finally(function restoreBtn() {
            exportBtn.disabled = false;
            exportBtn.textContent = origLabel;
          });
        } else {
          exportBtn.disabled = false;
          exportBtn.textContent = origLabel;
        }
      } catch (_) {
        exportBtn.disabled = false;
        exportBtn.textContent = origLabel;
      }
    });

    // Close button
    const closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'tsj-rpm-btn tsj-rpm-close-btn';
    closeBtn.textContent = '✕ बंद करें';

    actions.appendChild(zoomGroup);
    actions.appendChild(exportBtn);
    actions.appendChild(closeBtn);

    toolbar.appendChild(titleEl);
    toolbar.appendChild(actions);

    overlay.appendChild(toolbar);
    overlay.appendChild(stage);

    const prevOverflow = doc.body.style.overflow;
    doc.body.style.overflow = 'hidden';

    let closed = false;
    let iframeDocRef = null;
    function onKeyDown(evt) {
      if (evt && (evt.key === 'Escape' || evt.key === 'Esc')) {
        if (typeof evt.preventDefault === 'function') evt.preventDefault();
        close();
      }
    }

    function onIframeLoad() {
      try {
        if (iframe.contentWindow && iframe.contentWindow.document && iframe.contentWindow.document.addEventListener) {
          iframeDocRef = iframe.contentWindow.document;
          iframeDocRef.addEventListener('keydown', onKeyDown, true);
        }
      } catch (_) {}
    }

    function onStageClick(evt) {
      if (evt && evt.target === stage) close();
    }

    function close() {
      if (closed) return;
      closed = true;
      if (doc && doc.removeEventListener) {
        doc.removeEventListener('keydown', onKeyDown, true);
      }
      if (iframeDocRef && iframeDocRef.removeEventListener) {
        try { iframeDocRef.removeEventListener('keydown', onKeyDown, true); } catch (_) {}
        iframeDocRef = null;
      }
      if (iframe && iframe.removeEventListener) {
        try { iframe.removeEventListener('load', onIframeLoad); } catch (_) {}
      }
      if (stage && stage.removeEventListener) {
        try { stage.removeEventListener('click', onStageClick); } catch (_) {}
      }
      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }
      if (doc.body) {
        doc.body.style.overflow = prevOverflow;
      }
      if (activeCloseFn === close) {
        activeCloseFn = null;
      }
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch (_) {}
      }
    }

    closeBtn.addEventListener('click', close);
    stage.addEventListener('click', onStageClick);
    if (iframe && iframe.addEventListener) {
      iframe.addEventListener('load', onIframeLoad);
    }
    doc.addEventListener('keydown', onKeyDown, true);
    activeCloseFn = close;

    doc.body.appendChild(overlay);
    setZoom(100);

    return {
      close,
      setZoom,
      getZoom: function getZoom() { return currentZoom; },
      modalEl: overlay,
      iframeEl: iframe
    };
  }

  return {
    BRANDING_STORAGE_KEY,
    openPreviewModal,
    closePreviewModal,
    loadSavedBranding,
    saveBranding
  };
});
