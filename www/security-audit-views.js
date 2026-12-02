'use strict';

/**
 * Astro Ankit Jyotish — सुरक्षा पिन लॉक एवं सिस्टम ऑडिट लॉग UI मॉड्यूल
 * श्री जी ज्योतिष केंद्र · पं. अंकित शर्मा
 *
 * Exports on `window.SecurityAuditViews` (and `module.exports` when available):
 *  - showPinLockModalIfNeeded(astroAPI)
 *  - renderAuditLogSection(logs)
 *  - ACTION_LABELS_HI
 */

(function attachSecurityAuditViews(global) {
  const PALETTE = {
    kumkum: '#7A1E1E',
    kumkumDark: '#5B1414',
    parchment: '#FAF6EE',
    card: '#FFFDF9',
    subtle: '#F3ECE0',
    gold: '#C48B28',
    goldSoft: 'rgba(196, 139, 40, 0.16)',
    sandalBorder: '#E4D7C1',
    ink: '#2B211C',
    muted: '#6E5D53',
    errorBg: '#FDECEC',
    errorFg: '#9E1C1C',
    shubhBg: '#EAF6EE',
    shubhFg: '#1E6B3A'
  };

  const ACTION_LABELS_HI = {
    QUESTION_EVALUATED: {
      label: 'प्रश्न फलादेश मूल्यांकन',
      tone: 'gold'
    },
    CASEBOOK_SAVED: {
      label: 'केस-बुक सत्र सुरक्षित',
      tone: 'shubh'
    },
    CASEBOOK_OUTCOME_UPDATED: {
      label: 'केस-बुक परिणाम अद्यतन',
      tone: 'shubh'
    },
    APP_PIN_SET: {
      label: 'ऐप सुरक्षा पिन सेट',
      tone: 'kumkum'
    },
    APP_PIN_CLEARED: {
      label: 'ऐप सुरक्षा पिन हटाया गया',
      tone: 'kumkum'
    },
    AI_KEY_SAVED: {
      label: 'AI कुंजी सुरक्षित',
      tone: 'kumkum'
    },
    AI_ONLINE_DRAFT: {
      label: 'ऑनलाइन AI ड्राफ्ट निर्माण',
      tone: 'gold'
    },
    DB_MIGRATION: {
      label: 'डेटाबेस माइग्रेशन',
      tone: 'neutral'
    },
    // Internal migration/security aliases used by db-migrations.js
    SCHEMA_MIGRATION: {
      label: 'डेटाबेस माइग्रेशन',
      tone: 'neutral'
    },
    SECURITY_PIN_SET: {
      label: 'ऐप सुरक्षा पिन सेट',
      tone: 'kumkum'
    },
    SECURITY_PIN_CLEARED: {
      label: 'ऐप सुरक्षा पिन हटाया गया',
      tone: 'kumkum'
    },
    SECURITY_API_KEY_SET: {
      label: 'AI कुंजी सुरक्षित',
      tone: 'kumkum'
    }
  };

  const ENTITY_LABELS_HI = {
    chart: 'कुंडली',
    casebook_session: 'केस-बुक',
    security: 'सुरक्षा',
    app_security: 'सुरक्षा',
    ai: 'AI सहायक',
    database: 'डेटाबेस',
    client: 'जातक',
    report: 'रिपोर्ट',
    system: 'सिस्टम'
  };

  const DETAIL_KEY_LABELS_HI = {
    provider: 'प्रदाता',
    allowPremium: 'प्रीमियम आउटबाउंड',
    approved: 'स्वीकृत',
    outcomeStatus: 'परिणाम स्थिति',
    status: 'स्थिति',
    outcomeDate: 'परिणाम तिथि',
    fromVersion: 'पूर्व संस्करण',
    toVersion: 'नया संस्करण',
    removed: 'हटाया गया',
    question: 'प्रश्न',
    category: 'श्रेणी',
    domain: 'विषय-क्षेत्र',
    updatedAt: 'अद्यतन समय'
  };

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function formatAuditTime(isoString) {
    if (!isoString) return '—';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) {
      return esc(isoString);
    }
    try {
      return new Intl.DateTimeFormat('hi-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }).format(d);
    } catch (_) {
      return esc(d.toLocaleString());
    }
  }

  function formatEntitySubject(entry) {
    const rawType = String(entry?.entity_type || '').trim();
    const rawId = entry?.entity_id != null ? String(entry.entity_id).trim() : '';
    const typeLabel = ENTITY_LABELS_HI[rawType] || (rawType || 'सिस्टम');
    if (!rawId) return typeLabel;
    const shortId = rawId.length > 24 ? `${rawId.slice(0, 21)}…` : rawId;
    return `${typeLabel} · ${shortId}`;
  }

  function formatAuditDetails(entry) {
    let parsed = entry?.details;
    if (parsed == null && entry?.details_json != null) {
      if (typeof entry.details_json === 'string') {
        const trimmed = entry.details_json.trim();
        if (!trimmed || trimmed === '{}') return '—';
        try {
          parsed = JSON.parse(trimmed);
        } catch (_) {
          return trimmed.length > 120 ? `${trimmed.slice(0, 117)}…` : trimmed;
        }
      } else if (typeof entry.details_json === 'object') {
        parsed = entry.details_json;
      }
    }

    if (parsed == null) return '—';
    if (typeof parsed !== 'object') {
      const s = String(parsed).trim();
      return s || '—';
    }

    const keys = Object.keys(parsed).filter(k => parsed[k] !== undefined && parsed[k] !== null && parsed[k] !== '');
    if (!keys.length) return '—';

    const parts = keys.slice(0, 5).map(key => {
      const label = DETAIL_KEY_LABELS_HI[key] || key;
      let val = parsed[key];
      if (typeof val === 'boolean') {
        val = val ? 'हाँ' : 'नहीं';
      } else if (typeof val === 'object') {
        try {
          val = JSON.stringify(val);
        } catch (_) {
          val = String(val);
        }
      } else {
        val = String(val);
      }
      if (val.length > 60) val = `${val.slice(0, 57)}…`;
      return `${label}: ${val}`;
    });

    return parts.join(' | ');
  }

  function getActionBadgeStyle(tone) {
    if (tone === 'kumkum') {
      return `background:#F9ECEC;color:${PALETTE.kumkum};border:1px solid rgba(122,30,30,0.22);`;
    }
    if (tone === 'shubh') {
      return `background:${PALETTE.shubhBg};color:${PALETTE.shubhFg};border:1px solid rgba(30,107,58,0.22);`;
    }
    if (tone === 'gold') {
      return `background:#FBF4E4;color:#8A5E10;border:1px solid rgba(196,139,40,0.34);`;
    }
    return `background:${PALETTE.subtle};color:${PALETTE.ink};border:1px solid ${PALETTE.sandalBorder};`;
  }

  function ensurePinOverlayStyles(doc) {
    if (!doc || !doc.head) return;
    if (doc.getElementById('securityAuditPinStyles')) return;
    const style = doc.createElement('style');
    style.id = 'securityAuditPinStyles';
    style.textContent = `
      #appPinLockOverlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background:
          radial-gradient(circle at top, rgba(196, 139, 40, 0.16), transparent 55%),
          linear-gradient(160deg, ${PALETTE.parchment} 0%, #F4ECDC 100%);
        color: ${PALETTE.ink};
        font-family: "Noto Sans Devanagari", "Segoe UI", system-ui, -apple-system, sans-serif;
      }
      #appPinLockOverlay .pin-lock-card {
        width: 100%;
        max-width: 430px;
        background: ${PALETTE.card};
        border: 1.5px solid ${PALETTE.gold};
        border-radius: 16px;
        box-shadow: 0 18px 48px rgba(43, 33, 28, 0.14), 0 0 0 4px rgba(196, 139, 40, 0.08);
        padding: 28px 28px 24px;
        text-align: center;
      }
      #appPinLockOverlay .pin-lock-crest {
        width: 56px;
        height: 56px;
        margin: 0 auto 12px;
        border-radius: 50%;
        background: linear-gradient(145deg, ${PALETTE.kumkum}, ${PALETTE.kumkumDark});
        border: 2px solid ${PALETTE.gold};
        color: ${PALETTE.parchment};
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        box-shadow: 0 6px 16px rgba(122, 30, 30, 0.22);
      }
      #appPinLockOverlay .pin-lock-brand {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: ${PALETTE.kumkum};
        letter-spacing: 0.01em;
      }
      #appPinLockOverlay .pin-lock-divider {
        width: 72px;
        height: 2px;
        margin: 10px auto 14px;
        background: linear-gradient(90deg, transparent, ${PALETTE.gold}, transparent);
      }
      #appPinLockOverlay .pin-lock-subtitle {
        margin: 0 0 18px;
        font-size: 13.5px;
        color: ${PALETTE.muted};
        line-height: 1.55;
      }
      #appPinLockOverlay .pin-lock-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
        text-align: left;
      }
      #appPinLockOverlay .pin-lock-label {
        font-size: 13px;
        font-weight: 600;
        color: ${PALETTE.ink};
      }
      #appPinLockOverlay .pin-lock-input {
        width: 100%;
        padding: 11px 14px;
        border-radius: 10px;
        border: 1.5px solid ${PALETTE.sandalBorder};
        background: ${PALETTE.parchment};
        color: ${PALETTE.ink};
        font-size: 16px;
        letter-spacing: 0.16em;
        text-align: center;
        outline: none;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      #appPinLockOverlay .pin-lock-input:focus {
        border-color: ${PALETTE.gold};
        box-shadow: 0 0 0 3px rgba(196, 139, 40, 0.2);
        background: #FFFFFF;
      }
      #appPinLockOverlay .pin-lock-error {
        min-height: 20px;
        margin: 0;
        padding: 0;
        font-size: 13px;
        font-weight: 500;
        color: ${PALETTE.errorFg};
        text-align: center;
      }
      #appPinLockOverlay .pin-lock-error.has-error {
        background: ${PALETTE.errorBg};
        border: 1px solid rgba(158, 28, 28, 0.22);
        border-radius: 8px;
        padding: 8px 10px;
      }
      #appPinLockOverlay .pin-lock-submit {
        width: 100%;
        padding: 11px 16px;
        border: 1px solid ${PALETTE.kumkumDark};
        border-radius: 10px;
        background: linear-gradient(180deg, ${PALETTE.kumkum} 0%, ${PALETTE.kumkumDark} 100%);
        color: #FFFDF9;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 4px 12px rgba(122, 30, 30, 0.22);
        transition: transform 0.12s ease, opacity 0.15s ease;
      }
      #appPinLockOverlay .pin-lock-submit:hover:not(:disabled) {
        opacity: 0.94;
      }
      #appPinLockOverlay .pin-lock-submit:active:not(:disabled) {
        transform: translateY(1px);
      }
      #appPinLockOverlay .pin-lock-submit:disabled {
        opacity: 0.65;
        cursor: not-allowed;
      }
      #appPinLockOverlay .pin-lock-foot {
        margin: 14px 0 0;
        font-size: 11.5px;
        color: ${PALETTE.muted};
      }
    `;
    doc.head.appendChild(style);
  }

  /**
   * Checks security status via `astroAPI.getSecurityStatus()`.
   * If a PIN is configured (`status?.hasPin`), mounts the full-screen Sattvic PIN
   * overlay (`#appPinLockOverlay`) and resolves only after `astroAPI.verifyAppPin(pin)`
   * returns `{ valid: true }`.
   *
   * @param {object} astroAPI
   * @returns {Promise<{ unlocked: boolean, required: boolean }>}
   */
  async function showPinLockModalIfNeeded(astroAPI) {
    if (!astroAPI || typeof astroAPI.getSecurityStatus !== 'function') {
      return { unlocked: true, required: false };
    }

    const status = await astroAPI.getSecurityStatus();
    if (!status?.hasPin) {
      return { unlocked: true, required: false };
    }

    const doc = global && global.document ? global.document : (typeof document !== 'undefined' ? document : null);
    if (!doc || !doc.body) {
      throw new Error('PIN लॉक ओवरले प्रदर्शित करने के लिए DOM उपलब्ध नहीं है।');
    }

    ensurePinOverlayStyles(doc);

    const existing = doc.getElementById('appPinLockOverlay');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    return new Promise((resolve) => {
      const overlay = doc.createElement('div');
      overlay.id = 'appPinLockOverlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'appPinLockTitle');

      overlay.innerHTML = `
        <div class="pin-lock-card">
          <div class="pin-lock-crest" aria-hidden="true">ॐ</div>
          <h1 id="appPinLockTitle" class="pin-lock-brand">श्री जी ज्योतिष केंद्र · पं. अंकित शर्मा</h1>
          <div class="pin-lock-divider" aria-hidden="true"></div>
          <p class="pin-lock-subtitle">कुंडली डेटा और व्यक्तिगत केस-बुक सुरक्षित हैं। आगे बढ़ने के लिए अपना सुरक्षा पिन दर्ज करें।</p>
          <form class="pin-lock-form" id="appPinLockForm" novalidate>
            <label class="pin-lock-label" for="appPinLockInput">सुरक्षा पिन (PIN)</label>
            <input
              id="appPinLockInput"
              class="pin-lock-input"
              type="password"
              autocomplete="current-password"
              placeholder="••••"
              aria-label="सुरक्षा पिन"
              required
            />
            <p id="appPinLockError" class="pin-lock-error" role="alert" aria-live="assertive"></p>
            <button id="appPinLockSubmitBtn" class="pin-lock-submit" type="submit">अनलॉक करें</button>
          </form>
          <p class="pin-lock-foot">स्थानीय गोपनीयता सुरक्षा · Enter दबाकर भी अनलॉक करें</p>
        </div>
      `;

      doc.body.appendChild(overlay);

      const form = overlay.querySelector('#appPinLockForm');
      const input = overlay.querySelector('#appPinLockInput');
      const errorEl = overlay.querySelector('#appPinLockError');
      const submitBtn = overlay.querySelector('#appPinLockSubmitBtn');

      let verifying = false;

      function setError(message) {
        if (!errorEl) return;
        errorEl.textContent = message || '';
        if (message) {
          errorEl.classList.add('has-error');
        } else {
          errorEl.classList.remove('has-error');
        }
      }

      async function handleVerify() {
        if (verifying) return;
        const pin = input ? String(input.value || '') : '';
        if (!pin.trim()) {
          setError('कृपया सुरक्षा पिन दर्ज करें।');
          if (input) input.focus();
          return;
        }

        verifying = true;
        setError('');
        if (input) input.disabled = true;
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'सत्यापन हो रहा है…';
        }

        try {
          const result = typeof astroAPI.verifyAppPin === 'function'
            ? await astroAPI.verifyAppPin(pin)
            : { valid: false };

          if (result && result.valid === true) {
            if (overlay.parentNode) {
              overlay.parentNode.removeChild(overlay);
            }
            resolve({ unlocked: true, required: true });
            return;
          }

          setError('गलत पिन दर्ज किया गया है। कृपया सही सुरक्षा पिन डालें।');
        } catch (_) {
          setError('पिन सत्यापन में त्रुटि आई। कृपया पुनः प्रयास करें।');
        } finally {
          verifying = false;
          if (overlay.isConnected) {
            if (input) {
              input.disabled = false;
              input.value = '';
              input.focus();
            }
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'अनलॉक करें';
            }
          }
        }
      }

      if (form) {
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          handleVerify();
        });
      }

      if (input) {
        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            handleVerify();
          }
        });
        input.addEventListener('input', () => {
          if (errorEl && errorEl.textContent) {
            setError('');
          }
        });
        setTimeout(() => {
          try { input.focus(); } catch (_) {}
        }, 20);
      }
    });
  }

  /**
   * Renders a clean Hindi Sattvic card displaying the latest 30 `system_audit_log`
   * entries with columns (समय, गतिविधि, विषय, विवरण) and a `#refreshAuditLogBtn` button.
   *
   * @param {Array<object>} logs
   * @returns {string} HTML string
   */
  function renderAuditLogSection(logs) {
    const entries = (Array.isArray(logs) ? logs : []).slice(0, 30);

    const rowsHtml = entries.length
      ? entries.map((entry, idx) => {
          const rawAction = String(entry?.action_type || 'UNKNOWN').trim();
          const actionMeta = ACTION_LABELS_HI[rawAction] || {
            label: rawAction || 'अन्य गतिविधि',
            tone: 'neutral'
          };
          const timeText = formatAuditTime(entry?.created_at);
          const subjectText = formatEntitySubject(entry);
          const detailText = formatAuditDetails(entry);
          const rowBg = idx % 2 === 1 ? 'background:#FAF6EE;' : 'background:#FFFDF9;';

          return `
            <tr style="${rowBg}border-bottom:1px solid ${PALETTE.sandalBorder};">
              <td style="padding:10px 12px;white-space:nowrap;font-size:12.5px;color:${PALETTE.muted};vertical-align:top;">${esc(timeText)}</td>
              <td style="padding:10px 12px;vertical-align:top;">
                <span style="display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;line-height:1.35;${getActionBadgeStyle(actionMeta.tone)}" title="${esc(rawAction)}">${esc(actionMeta.label)}</span>
              </td>
              <td style="padding:10px 12px;font-size:13px;font-weight:500;color:${PALETTE.ink};vertical-align:top;">${esc(subjectText)}</td>
              <td style="padding:10px 12px;font-size:12.5px;color:${PALETTE.muted};line-height:1.45;vertical-align:top;word-break:break-word;">${esc(detailText)}</td>
            </tr>
          `;
        }).join('')
      : `
        <tr>
          <td colspan="4" style="padding:26px 16px;text-align:center;color:${PALETTE.muted};font-size:13.5px;background:${PALETTE.parchment};">
            अभी कोई ऑडिट गतिविधि दर्ज नहीं है।
          </td>
        </tr>
      `;

    return `
      <section class="audit-log-card" style="background:${PALETTE.card};border:1px solid ${PALETTE.sandalBorder};border-top:3px solid ${PALETTE.kumkum};border-radius:12px;padding:18px 20px;box-shadow:0 4px 16px rgba(43,33,28,0.06);color:${PALETTE.ink};font-family:'Noto Sans Devanagari','Segoe UI',system-ui,sans-serif;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid ${PALETTE.sandalBorder};">
          <div>
            <h3 style="margin:0 0 3px;font-size:16px;font-weight:700;color:${PALETTE.kumkum};">सिस्टम सुरक्षा एवं ऑडिट लॉग</h3>
            <p style="margin:0;font-size:12.5px;color:${PALETTE.muted};">नवीनतम ${entries.length} गतिविधियाँ (अधिकतम 30 प्रविष्टियाँ)</p>
          </div>
          <button
            id="refreshAuditLogBtn"
            type="button"
            style="display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:8px;border:1px solid ${PALETTE.gold};background:${PALETTE.parchment};color:${PALETTE.kumkum};font-size:13px;font-weight:600;cursor:pointer;"
          >↻ ताज़ा करें</button>
        </div>
        <div style="overflow-x:auto;border:1px solid ${PALETTE.sandalBorder};border-radius:10px;">
          <table style="width:100%;border-collapse:collapse;text-align:left;min-width:600px;">
            <thead>
              <tr style="background:${PALETTE.subtle};border-bottom:1.5px solid ${PALETTE.gold};">
                <th style="padding:10px 12px;font-size:12.5px;font-weight:700;color:${PALETTE.kumkum};white-space:nowrap;">समय</th>
                <th style="padding:10px 12px;font-size:12.5px;font-weight:700;color:${PALETTE.kumkum};white-space:nowrap;">गतिविधि</th>
                <th style="padding:10px 12px;font-size:12.5px;font-weight:700;color:${PALETTE.kumkum};white-space:nowrap;">विषय</th>
                <th style="padding:10px 12px;font-size:12.5px;font-weight:700;color:${PALETTE.kumkum};">विवरण</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  const api = {
    showPinLockModalIfNeeded,
    renderAuditLogSection,
    ACTION_LABELS_HI
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global && typeof global === 'object') {
    global.SecurityAuditViews = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
