'use strict';
/**
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Agent 7: Explorers, Client Database & Stale-Detection Bridge
 *
 * Production-ready Browser + Node UMD module exposing:
 *   - window.TsjExplorersBridge (browser / Electron renderer)
 *   - module.exports (Node / CommonJS)
 *
 * Connects:
 *   1. Pl9ExplorersResearch (5 entity explorers: graha, bhava, rashi, nakshatra, dasha)
 *   2. Real 4,684 unified classical sutras & 566 Guruji lessons (strictly read-only)
 *   3. Client DB savedCharts lookup & similar placements
 *   4. Pl9CoreState sync bus (rotate-house, rotate-sign, sync-transit-date, consultation notes)
 *   5. SjkCalcVerification + SjkReusableHub.AnalysisObjectStore stale calculation detection
 *   6. Single delegated right-click (contextmenu) listener with viewport-clamped bilingual menu & modal
 *
 * STRICT RULE: Never mutates input charts, records, sutras, lessons, or protected engine files.
 */
(function initTsjExplorersBridgeUMD(root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (typeof root !== 'undefined' && root) {
    root.TsjExplorersBridge = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createTsjExplorersBridge(globalScope) {

  const VERSION = '1.0.0-tsj90';
  const STYLE_TAG_ID = 'tsj-explorers-bridge-styles';
  const MENU_OVERLAY_ID = 'tsj-explorer-context-menu-host';
  const MODAL_OVERLAY_ID = 'tsj-explorer-detail-modal-host';
  const DASHA_LEVEL_BY_NUM = { 1: 'MD', 2: 'AD', 3: 'PD', 4: 'SD', 5: 'PAD' };
  const VALID_DASHA_LEVELS = ['MD', 'AD', 'PD', 'SD', 'PAD'];

  // Track single delegated listener per hostEl to prevent duplicate listener leaks
  const boundHosts = new WeakMap();

  // ============================================================================
  // 1. SAFE DEPENDENCY RESOLVERS (Browser global + Node CommonJS fallback)
  // ============================================================================

  function tryRequire(relPath) {
    if (typeof require === 'function') {
      try {
        return require(relPath);
      } catch (_) {
        return null;
      }
    }
    return null;
  }

  function getExplorersModule(ctx) {
    if (ctx && ctx.explorersModule) return ctx.explorersModule;
    if (globalScope && globalScope.Pl9ExplorersResearch) return globalScope.Pl9ExplorersResearch;
    return tryRequire('./pl9-explorers-research.js');
  }

  function getCoreStateModule(ctx) {
    if (ctx && ctx.coreState) return ctx.coreState;
    if (globalScope && globalScope.Pl9CoreState) return globalScope.Pl9CoreState;
    return tryRequire('./pl9-core-state.js');
  }

  function getCalcVerificationModule(ctx) {
    if (ctx && ctx.calcVerification) return ctx.calcVerification;
    if (globalScope && globalScope.SjkCalcVerification) return globalScope.SjkCalcVerification;
    return tryRequire('./sjk-calc-verification.js');
  }

  function getReusableHubModule(ctx) {
    if (ctx && ctx.reusableHub) return ctx.reusableHub;
    if (globalScope && globalScope.SjkReusableHub) return globalScope.SjkReusableHub;
    return tryRequire('./sjk-reusable-analysis-hub.js');
  }

  // ============================================================================
  // 2. UTILITIES & NORMALIZERS
  // ============================================================================

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeLang(lang) {
    const l = String(lang || 'hi').trim().toLowerCase();
    return l.startsWith('en') ? 'en' : 'hi';
  }

  function normalizeEntityType(rawType) {
    const t = String(rawType || '').trim().toLowerCase();
    if (t === 'graha' || t === 'planet' || t === 'body') return 'graha';
    if (t === 'bhava' || t === 'house') return 'bhava';
    if (t === 'rashi' || t === 'sign') return 'rashi';
    if (t === 'nakshatra' || t === 'nak') return 'nakshatra';
    if (t === 'dasha' || t === 'dasha_cell' || t === 'period') return 'dasha';
    return t || 'graha';
  }

  function extractArray(input, keys) {
    if (Array.isArray(input)) return input;
    if (input && typeof input === 'object') {
      for (let i = 0; i < keys.length; i++) {
        if (Array.isArray(input[keys[i]])) return input[keys[i]];
      }
    }
    return [];
  }

  function parseDashaKey(entityKey) {
    if (entityKey && typeof entityKey === 'object') {
      return normalizeDashaPeriod(entityKey);
    }
    const raw = String(entityKey == null ? '' : entityKey).trim();
    if (!raw) return normalizeDashaPeriod({});

    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return normalizeDashaPeriod(parsed);
        }
      } catch (_) {
        // Fall through to string parsing
      }
    }

    // Support shorthand formats like "MD:Ju:2024-01-01:2040-01-01" or "AD|Ra|2025-05-29|2026-11-28"
    const parts = raw.split(/[:|]/).map(s => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const firstUpper = parts[0].toUpperCase();
      if (VALID_DASHA_LEVELS.includes(firstUpper) || /^[1-5]$/.test(firstUpper)) {
        return normalizeDashaPeriod({
          level: firstUpper,
          lord: parts[1],
          startDate: parts[2] || undefined,
          endDate: parts[3] || undefined,
          system: parts[4] || undefined
        });
      }
      return normalizeDashaPeriod({
        lord: parts[0],
        startDate: parts[1],
        endDate: parts[2] || undefined
      });
    }

    // Single token: treat as planet lord code
    return normalizeDashaPeriod({ lord: raw });
  }

  function normalizeDashaPeriod(obj) {
    const src = obj && typeof obj === 'object' ? obj : {};
    let level = src.levelCode || src.level || 'MD';
    if (typeof level === 'number' || /^[1-5]$/.test(String(level))) {
      level = DASHA_LEVEL_BY_NUM[Number(level)] || 'MD';
    } else {
      level = String(level).trim().toUpperCase();
      if (!VALID_DASHA_LEVELS.includes(level)) level = 'MD';
    }

    const lordCode = src.lordCode || src.lord || src.planet || src.lordNameEn || 'Ju';
    const startDate = src.startDate || src.startUtc || src.date || '';
    const endDate = src.endDate || src.endUtc || '';
    const system = src.system || src.systemId || 'vimshottari';

    return {
      system,
      level,
      levelCode: level,
      lordCode,
      lord: lordCode,
      startDate: startDate ? String(startDate).slice(0, 10) : undefined,
      endDate: endDate ? String(endDate).slice(0, 10) : undefined,
      startUtc: src.startUtc || undefined,
      endUtc: src.endUtc || undefined,
      path: src.path || undefined
    };
  }

  function getLagnaSignFromChart(chart) {
    if (!chart) return 1;
    if (chart.lagna && Number.isFinite(Number(chart.lagna.signNum))) {
      const n = Math.trunc(Number(chart.lagna.signNum));
      return ((n - 1) % 12 + 12) % 12 + 1;
    }
    if (chart.lagna && Number.isFinite(Number(chart.lagna.longitudeDeg))) {
      return Math.floor((((Number(chart.lagna.longitudeDeg) % 360) + 360) % 360) / 30) + 1;
    }
    if (Array.isArray(chart.houses) && chart.houses[0] && Number.isFinite(Number(chart.houses[0].signNum))) {
      return Math.trunc(Number(chart.houses[0].signNum));
    }
    return 1;
  }

  function resolveChartPlanetHouseAndSign(chart, planetCode, explorers) {
    if (!chart || !planetCode) return { houseNumber: 1, signNum: getLagnaSignFromChart(chart) };
    const normCode = explorers && explorers.normalizePlanetCode
      ? explorers.normalizePlanetCode(planetCode)
      : String(planetCode).trim();
    if (!normCode || normCode === 'Asc') {
      return { houseNumber: 1, signNum: getLagnaSignFromChart(chart) };
    }
    const planets = chart.planets || {};
    let entry = null;
    if (Array.isArray(planets)) {
      entry = planets.find(p => p && (p.planetCode === normCode || p.code === normCode));
    } else {
      entry = planets[normCode] || planets[normCode.toLowerCase()] || null;
    }
    if (!entry) return { houseNumber: 1, signNum: getLagnaSignFromChart(chart) };
    const lagnaSign = getLagnaSignFromChart(chart);
    const signNum = Number.isFinite(Number(entry.signNum))
      ? ((Math.trunc(Number(entry.signNum)) - 1) % 12 + 12) % 12 + 1
      : (Number.isFinite(Number(entry.longitudeDeg)) ? Math.floor((((Number(entry.longitudeDeg) % 360) + 360) % 360) / 30) + 1 : lagnaSign);
    const houseNumber = Number.isFinite(Number(entry.houseNumber))
      ? ((Math.trunc(Number(entry.houseNumber)) - 1) % 12 + 12) % 12 + 1
      : (Number.isFinite(Number(entry.house))
        ? ((Math.trunc(Number(entry.house)) - 1) % 12 + 12) % 12 + 1
        : (((signNum - lagnaSign + 12) % 12) + 1));
    return { houseNumber, signNum };
  }

  function clampToViewport(x, y, boxWidth, boxHeight, viewportWidth, viewportHeight, pad) {
    const margin = Number.isFinite(Number(pad)) ? Number(pad) : 12;
    const vw = Number.isFinite(Number(viewportWidth)) && viewportWidth > 0 ? Number(viewportWidth) : 1280;
    const vh = Number.isFinite(Number(viewportHeight)) && viewportHeight > 0 ? Number(viewportHeight) : 800;
    const bw = Math.max(0, Number(boxWidth) || 260);
    const bh = Math.max(0, Number(boxHeight) || 320);

    const maxLeft = Math.max(margin, vw - bw - margin);
    const maxTop = Math.max(margin, vh - bh - margin);
    const left = Math.max(margin, Math.min(Number(x) || margin, maxLeft));
    const top = Math.max(margin, Math.min(Number(y) || margin, maxTop));
    return { left: Math.round(left), top: Math.round(top) };
  }

  // ============================================================================
  // 3. BILINGUAL RENDERERS (Context Menu + Detail Modal)
  // ============================================================================

  function buildTitle(entityType, data, lang) {
    const isHi = lang === 'hi';
    if (!data) return isHi ? 'TSJ 9.0 अन्वेषक' : 'TSJ 9.0 Explorer';

    if (entityType === 'graha' && data.meta) {
      return isHi
        ? `${data.meta.glyph} ${data.meta.hi} (${data.meta.en}) — ग्रह अन्वेषक`
        : `${data.meta.glyph} ${data.meta.en} (${data.meta.hi}) — Graha Explorer`;
    }
    if (entityType === 'bhava' && data.bhava) {
      return isHi
        ? `भाव ${data.houseNumber}: ${data.bhava.hi} (${data.sign ? data.sign.hi : ''}) — भाव अन्वेषक`
        : `House ${data.houseNumber}: ${data.bhava.sanskrit} (${data.sign ? data.sign.en : ''}) — Bhava Explorer`;
    }
    if (entityType === 'rashi' && data.rashi) {
      return isHi
        ? `${data.rashi.glyph} ${data.rashi.hi} (${data.rashi.en}) — राशि अन्वेषक`
        : `${data.rashi.glyph} ${data.rashi.en} (${data.rashi.hi}) — Rashi Explorer`;
    }
    if (entityType === 'nakshatra' && data.nakshatra) {
      return isHi
        ? `✦ ${data.nakshatra.hi} (${data.nakshatra.en}) — नक्षत्र अन्वेषक`
        : `✦ ${data.nakshatra.en} (${data.nakshatra.hi}) — Nakshatra Explorer`;
    }
    if (entityType === 'dasha' && data.periodDetails) {
      const pd = data.periodDetails;
      return isHi
        ? `⏳ ${pd.glyph} ${pd.lordHi} ${pd.level} (${pd.startDate} – ${pd.endDate}) — दशा अन्वेषक`
        : `⏳ ${pd.glyph} ${pd.lordEn} ${pd.level} (${pd.startDate} – ${pd.endDate}) — Dasha Explorer`;
    }
    return isHi ? 'TSJ 9.0 अन्वेषक' : 'TSJ 9.0 Explorer';
  }

  function extractMatchedCounts(entityType, data) {
    if (!data) return { sutras: 0, sutrasScanned: 0, lessons: 0, lessonsScanned: 0, similarCharts: 0 };
    if (entityType === 'graha') {
      return {
        sutras: data.relatedSutras ? (data.relatedSutras.totalMatched || 0) : 0,
        sutrasScanned: data.relatedSutras ? (data.relatedSutras.totalScanned || 0) : 0,
        lessons: data.faladeshRefs && data.faladeshRefs.gurujiLessons ? (data.faladeshRefs.gurujiLessons.totalMatched || 0) : 0,
        lessonsScanned: data.faladeshRefs && data.faladeshRefs.gurujiLessons ? (data.faladeshRefs.gurujiLessons.totalScanned || 0) : 0,
        similarCharts: data.similarPlacements ? (data.similarPlacements.matchCount || 0) : 0
      };
    }
    if (entityType === 'bhava') {
      return {
        sutras: data.classicalSutras ? (data.classicalSutras.totalMatched || 0) : 0,
        sutrasScanned: data.classicalSutras ? (data.classicalSutras.totalScanned || 0) : 0,
        lessons: data.gurujiLessons ? (data.gurujiLessons.totalMatched || 0) : 0,
        lessonsScanned: data.gurujiLessons ? (data.gurujiLessons.totalScanned || 0) : 0,
        similarCharts: 0
      };
    }
    if (entityType === 'rashi' || entityType === 'nakshatra') {
      return {
        sutras: data.relatedSutras ? (data.relatedSutras.totalMatched || 0) : 0,
        sutrasScanned: data.relatedSutras ? (data.relatedSutras.totalScanned || 0) : 0,
        lessons: 0,
        lessonsScanned: 0,
        similarCharts: 0
      };
    }
    if (entityType === 'dasha') {
      const interp = data.interpretation || {};
      return {
        sutras: interp.relatedSutras ? (interp.relatedSutras.totalMatched || 0) : 0,
        sutrasScanned: interp.relatedSutras ? (interp.relatedSutras.totalScanned || 0) : 0,
        lessons: interp.gurujiLessons ? (interp.gurujiLessons.totalMatched || 0) : 0,
        lessonsScanned: interp.gurujiLessons ? (interp.gurujiLessons.totalScanned || 0) : 0,
        similarCharts: 0
      };
    }
    return { sutras: 0, sutrasScanned: 0, lessons: 0, lessonsScanned: 0, similarCharts: 0 };
  }

  function serializeKeyForAttr(entityKey) {
    if (entityKey && typeof entityKey === 'object') {
      return JSON.stringify(entityKey);
    }
    return String(entityKey == null ? '' : entityKey);
  }

  function buildContextMenuHtml(entityType, entityKey, title, data, lang) {
    const isHi = lang === 'hi';
    const counts = extractMatchedCounts(entityType, data);
    const keyAttr = serializeKeyForAttr(entityKey);
    const menuActions = [];

    // Primary detail modal trigger
    menuActions.push({
      action: 'open-detail',
      icon: '🔍',
      label: isHi ? 'पूर्ण अन्वेषक विवरण खोलें' : 'Open Full Explorer Details',
      sub: isHi ? 'सभी शास्त्रीय व ज्योतिषीय विवरण' : 'All classical & technical details',
      primary: true
    });

    if (entityType === 'bhava') {
      menuActions.push({
        action: 'rotate-house',
        icon: '↻',
        label: isHi ? `भाव ${data.houseNumber} को लग्न मानकर घुमाएँ` : `Rotate Chart to House ${data.houseNumber} as Lagna`,
        sub: isHi ? 'भाव-भवं / सुदर्शन चक्र दृश्य' : 'Bhavat-Bhavam rotated view'
      });
      menuActions.push({
        action: 'rotate-sign',
        icon: '♈',
        label: isHi ? `${data.sign.hi} राशि से कुंडली घुमाएँ` : `Rotate Chart to ${data.sign.en}`,
        sub: isHi ? 'राशि आधारित लग्न' : 'Sign-based Lagna rotation'
      });
    } else if (entityType === 'rashi') {
      menuActions.push({
        action: 'rotate-sign',
        icon: '↻',
        label: isHi ? `${data.rashi.hi} राशि को लग्न मानकर घुमाएँ` : `Rotate Chart to ${data.rashi.en} as Lagna`,
        sub: isHi ? 'राशि केंद्रित विश्लेषण' : 'Rashi-centered perspective'
      });
      menuActions.push({
        action: 'rotate-house',
        icon: '⌂',
        label: isHi ? `भाव ${data.natalHouseNumber} को लग्न बनाएँ` : `Rotate to Natal House ${data.natalHouseNumber}`,
        sub: isHi ? 'भाव चक्र संरेखण' : 'Align chart to natal house'
      });
    } else if (entityType === 'graha') {
      menuActions.push({
        action: 'rotate-house',
        icon: '↻',
        label: isHi ? `${data.meta.hi} के भाव (${data.planet.houseNumber}) को लग्न बनाएँ` : `Rotate to ${data.meta.en}'s House (${data.planet.houseNumber})`,
        sub: isHi ? `${data.meta.hi} लग्न से देखें` : `View from ${data.meta.en} Lagna`
      });
      menuActions.push({
        action: 'rotate-sign',
        icon: '♈',
        label: isHi ? `${data.planet.signHi} राशि को लग्न बनाएँ` : `Rotate to ${data.planet.signEn}`,
        sub: isHi ? 'राशि आधारित चक्र' : 'Sign-based rotation'
      });
    } else if (entityType === 'dasha') {
      const targetDate = data.updateAnimatedTransitDatePayload ? data.updateAnimatedTransitDatePayload.targetDate : '';
      menuActions.push({
        action: 'sync-transit-date',
        icon: '🪐',
        label: isHi ? `गोचर चक्र इस तिथि पर सिंक करें (${targetDate})` : `Sync Transit Wheel to ${targetDate}`,
        sub: isHi ? 'दशा आरंभ तिथि पर गोचर' : 'Sync animated Gochar to Dasha start'
      });
    }

    // Consultation Notes action
    menuActions.push({
      action: 'add-to-notes',
      icon: '📝',
      label: isHi ? 'परामर्श नोट्स में जोड़ें' : 'Add Finding to Consultation Notes',
      sub: isHi ? 'संरचित निष्कर्ष सहेजें' : 'Append structured finding to chart notes'
    });

    // Cross-module research actions (4,684 Sutras, 566 Guruji Lessons, Faladesh)
    menuActions.push({
      action: 'open-sutras',
      icon: '📜',
      label: isHi
        ? `संबंधित शास्त्रीय सूत्र (${counts.sutras})`
        : `Open Related Sutras (${counts.sutras})`,
      sub: isHi
        ? `${counts.sutrasScanned || 4684} सूत्रों में से खोजें`
        : `Search across ${counts.sutrasScanned || 4684} classical sutras`
    });

    menuActions.push({
      action: 'open-guruji',
      icon: '🙏',
      label: isHi
        ? `गुरुजी पाठ देखें (${counts.lessons})`
        : `Open Guruji Lessons (${counts.lessons})`,
      sub: isHi
        ? `${counts.lessonsScanned || 566} पाठों में से खोजें`
        : `Search across ${counts.lessonsScanned || 566} Guruji lessons`
    });

    menuActions.push({
      action: 'open-faladesh',
      icon: '✨',
      label: isHi ? 'शास्त्रीय फलादेश खोलें' : 'Open Shastriya Faladesh',
      sub: isHi ? 'ग्रंथ आधारित फलकथन' : 'Classical & Guruji Faladesh view'
    });

    const itemsHtml = menuActions.map((item, idx) => (
      `<button type="button" class="tsj-ctx-item${item.primary ? ' is-primary' : ''}" role="menuitem" ` +
        `data-tsj-explorer-action="${esc(item.action)}" ` +
        `data-entity-type="${esc(entityType)}" ` +
        `data-entity-key="${esc(keyAttr)}" ` +
        `data-item-index="${idx + 1}">` +
        `<span class="tsj-ctx-icon" aria-hidden="true">${item.icon}</span>` +
        `<span class="tsj-ctx-copy">` +
          `<span class="tsj-ctx-label">${esc(item.label)}</span>` +
          `<span class="tsj-ctx-sub">${esc(item.sub)}</span>` +
        `</span>` +
      `</button>`
    )).join('\n');

    return (
      `<div class="tsj-explorer-ctx-menu" role="menu" data-lang="${esc(lang)}" ` +
        `data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">\n` +
        `  <div class="tsj-ctx-header">\n` +
        `    <span class="tsj-ctx-title">${esc(title)}</span>\n` +
        `    <button type="button" class="tsj-ctx-close" data-tsj-explorer-close="menu" aria-label="${isHi ? 'बंद करें' : 'Close'}">×</button>\n` +
        `  </div>\n` +
        `  <div class="tsj-ctx-list">\n${itemsHtml}\n  </div>\n` +
      `</div>`
    );
  }

  function renderSutrasPreviewHtml(sutrasObj, lang) {
    const isHi = lang === 'hi';
    const items = sutrasObj && Array.isArray(sutrasObj.items) ? sutrasObj.items.slice(0, 6) : [];
    const totalMatched = sutrasObj ? (sutrasObj.totalMatched || items.length) : 0;
    const totalScanned = sutrasObj ? (sutrasObj.totalScanned || 0) : 0;

    if (!items.length) {
      return `<p class="tsj-exp-muted">${isHi ? 'कोई सीधा शास्त्रीय सूत्र मिलान नहीं मिला।' : 'No direct classical sutra matches found.'}</p>`;
    }
    const listHtml = items.map(s => {
      const text = isHi
        ? (s.hindi_meaning || s.meaning_hi || s.text_hi || s.english_meaning || s.summary || '')
        : (s.english_meaning || s.meaning_en || s.summary || s.hindi_meaning || '');
      return (
        `<li class="tsj-exp-sutra-item">` +
          `<span class="tsj-exp-badge">${esc(s.source_book || s.book || 'Shastra')} · ${esc(s.sutra_id || s.id || '')}</span>` +
          `<div class="tsj-exp-sutra-text">${esc(String(text).slice(0, 220))}</div>` +
        `</li>`
      );
    }).join('');
    return (
      `<div class="tsj-exp-meta-line">${isHi ? `${totalScanned} सूत्रों में से ${totalMatched} मिलान` : `${totalMatched} matched out of ${totalScanned} sutras`}</div>` +
      `<ul class="tsj-exp-list">${listHtml}</ul>`
    );
  }

  function renderLessonsPreviewHtml(lessonsObj, lang) {
    const isHi = lang === 'hi';
    const items = lessonsObj && Array.isArray(lessonsObj.items) ? lessonsObj.items.slice(0, 5) : [];
    const totalMatched = lessonsObj ? (lessonsObj.totalMatched || items.length) : 0;
    const totalScanned = lessonsObj ? (lessonsObj.totalScanned || 0) : 0;

    if (!items.length) {
      return `<p class="tsj-exp-muted">${isHi ? 'कोई सीधा गुरुजी पाठ मिलान नहीं मिला।' : 'No direct Guruji lesson matches found.'}</p>`;
    }
    const listHtml = items.map(l => {
      const title = l.title || l.topic || l.lesson_title || (isHi ? 'गुरुजी पाठ' : 'Guruji Lesson');
      const snippet = l.summary || l.content || l.transcript || l.teaching || '';
      return (
        `<li class="tsj-exp-lesson-item">` +
          `<span class="tsj-exp-badge tsj-badge-guruji">${esc(l.lesson_id || l.id || 'Guruji')} · ${esc(title)}</span>` +
          `<div class="tsj-exp-sutra-text">${esc(String(snippet).slice(0, 200))}</div>` +
        `</li>`
      );
    }).join('');
    return (
      `<div class="tsj-exp-meta-line">${isHi ? `${totalScanned} गुरुजी पाठों में से ${totalMatched} मिलान` : `${totalMatched} matched out of ${totalScanned} Guruji lessons`}</div>` +
      `<ul class="tsj-exp-list">${listHtml}</ul>`
    );
  }

  function buildDetailModalHtml(entityType, entityKey, title, data, lang, explorers) {
    const isHi = lang === 'hi';
    const keyAttr = serializeKeyForAttr(entityKey);
    const counts = extractMatchedCounts(entityType, data);

    // Action toolbar buttons
    const toolbarBtns = [];
    if (entityType === 'bhava' || entityType === 'graha' || entityType === 'rashi') {
      toolbarBtns.push(
        `<button type="button" class="tsj-exp-btn" data-tsj-explorer-action="rotate-house" data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">` +
          `↻ ${isHi ? 'भाव घुमाएँ' : 'Rotate House'}` +
        `</button>`
      );
      toolbarBtns.push(
        `<button type="button" class="tsj-exp-btn" data-tsj-explorer-action="rotate-sign" data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">` +
          `♈ ${isHi ? 'राशि घुमाएँ' : 'Rotate Sign'}` +
        `</button>`
      );
    }
    if (entityType === 'dasha') {
      toolbarBtns.push(
        `<button type="button" class="tsj-exp-btn is-accent" data-tsj-explorer-action="sync-transit-date" data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">` +
          `🪐 ${isHi ? 'गोचर तिथि सिंक करें' : 'Sync Transit Date'}` +
        `</button>`
      );
    }
    toolbarBtns.push(
      `<button type="button" class="tsj-exp-btn" data-tsj-explorer-action="add-to-notes" data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">` +
        `📝 ${isHi ? 'नोट्स में जोड़ें' : 'Add to Notes'}` +
      `</button>`,
      `<button type="button" class="tsj-exp-btn" data-tsj-explorer-action="open-sutras" data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">` +
        `📜 ${isHi ? `सूत्र (${counts.sutras})` : `Sutras (${counts.sutras})`}` +
      `</button>`,
      `<button type="button" class="tsj-exp-btn" data-tsj-explorer-action="open-guruji" data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">` +
        `🙏 ${isHi ? `गुरुजी (${counts.lessons})` : `Guruji (${counts.lessons})`}` +
      `</button>`,
      `<button type="button" class="tsj-exp-btn" data-tsj-explorer-action="open-faladesh" data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">` +
        `✨ ${isHi ? 'फलादेश' : 'Faladesh'}` +
      `</button>`
    );

    let bodySections = '';
    if (entityType === 'graha') {
      const summaryText = isHi ? data.summary.summaryHi : data.summary.summaryEn;
      const cardsHtml = (data.items || []).map(it => (
        `<section class="tsj-exp-card" data-item-id="${esc(it.id)}">` +
          `<div class="tsj-exp-card-hd"><span class="tsj-exp-idx">#${it.index}</span> <strong>${esc(isHi ? it.labelHi : it.labelEn)}</strong></div>` +
          `<div class="tsj-exp-card-body">${esc(it.summary)}</div>` +
        `</section>`
      )).join('');
      bodySections = (
        `<div class="tsj-exp-banner">${esc(summaryText)}</div>` +
        `<div class="tsj-exp-grid">${cardsHtml}</div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'संबंधित शास्त्रीय सूत्र (4,684)' : 'Related Classical Sutras (4,684)'}</h4>${renderSutrasPreviewHtml(data.relatedSutras, lang)}</div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'गुरुजी पाठ (566)' : 'Guruji Lessons (566)'}</h4>${renderLessonsPreviewHtml(data.faladeshRefs && data.faladeshRefs.gurujiLessons, lang)}</div>`
      );
    } else if (entityType === 'bhava') {
      const sigs = isHi ? data.naturalSignifications.hi : data.naturalSignifications.en;
      bodySections = (
        `<div class="tsj-exp-section"><h4>${isHi ? 'भावेश एवं स्थिति' : 'House Lord & Placement'}</h4>` +
          `<p><strong>${esc(isHi ? data.houseLord.nameHi : data.houseLord.nameEn)}</strong> → ` +
          `${isHi ? `भाव ${data.houseLord.placedInHouse ?? '-'} (${data.houseLord.placedInSignHi || '-'})` : `House ${data.houseLord.placedInHouse ?? '-'} (${data.houseLord.placedInSign || '-'})`}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'नैसर्गिक कारकत्व' : 'Natural Significations'}</h4><p>${esc((sigs || []).join(' · '))}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'स्थित ग्रह व दृष्टियाँ' : 'Occupants & Aspects'}</h4>` +
          `<p>${isHi ? 'स्थित ग्रह' : 'Occupants'}: ${esc(data.occupants.map(o => `${o.glyph} ${isHi ? o.nameHi : o.nameEn}`).join(', ') || (isHi ? 'कोई नहीं' : 'None'))} | ` +
          `${isHi ? 'दृष्टियाँ' : 'Aspects'}: ${esc(data.aspects.map(a => isHi ? a.fromNameHi : a.fromNameEn).join(', ') || (isHi ? 'कोई नहीं' : 'None'))}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'भाव बल' : 'Bhava Bala'}</h4><p>${esc(data.bhavaBala.totalRupas)} ${isHi ? 'रूपा' : 'Rupas'} (${esc(data.bhavaBala.strengthBand || '')})</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'संबंधित शास्त्रीय सूत्र' : 'Classical Sutras'}</h4>${renderSutrasPreviewHtml(data.classicalSutras, lang)}</div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'गुरुजी पाठ' : 'Guruji Lessons'}</h4>${renderLessonsPreviewHtml(data.gurujiLessons, lang)}</div>`
      );
    } else if (entityType === 'rashi') {
      bodySections = (
        `<div class="tsj-exp-section"><h4>${isHi ? 'राशि गुणधर्म' : 'Rashi Attributes'}</h4>` +
          `<p>${isHi ? 'तत्व' : 'Element'}: ${esc(data.attributes.element)} | ${isHi ? 'स्वभाव' : 'Modality'}: ${esc(data.attributes.modality)} | ` +
          `${isHi ? 'स्वामी' : 'Lord'}: ${esc(isHi ? data.attributes.lordHi : data.attributes.lordEn)} | ` +
          `${isHi ? 'जन्म भाव' : 'Natal House'}: ${data.natalHouseNumber}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'राशि में स्थित ग्रह' : 'Planets in Rashi'}</h4>` +
          `<p>${esc(data.planetsInRashi.map(p => `${p.glyph} ${isHi ? p.nameHi : p.nameEn} (${p.degreeDms})`).join(', ') || (isHi ? 'कोई नहीं' : 'None'))}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'संबंधित शास्त्रीय सूत्र' : 'Related Classical Sutras'}</h4>${renderSutrasPreviewHtml(data.relatedSutras, lang)}</div>`
      );
    } else if (entityType === 'nakshatra') {
      const n = data.nakshatra;
      const padasHtml = (data.padas || []).map(p => (
        `<li>${isHi ? `चरण ${p.pada}` : `Pada ${p.pada}`}: ${esc(p.startDms)}–${esc(p.endDms)} (${isHi ? `नवमांश: ${p.navamshaHi}` : `Navamsha: ${p.navamshaEn}`})</li>`
      )).join('');
      bodySections = (
        `<div class="tsj-exp-section"><h4>${isHi ? 'नक्षत्र विवरण' : 'Nakshatra Profile'}</h4>` +
          `<p>${isHi ? 'देवता' : 'Deity'}: ${esc(n.deity)} | ${isHi ? 'स्वामी' : 'Lord'}: ${esc(isHi ? n.lordHi : n.lordEn)} | ` +
          `${isHi ? 'गण' : 'Gana'}: ${esc(n.gana)} | ${isHi ? 'नाड़ी' : 'Nadi'}: ${esc(n.nadi)}</p>` +
          `<p>${isHi ? 'शक्ति' : 'Shakti'}: ${esc(n.shakti)}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'चारों चरण (पाद)' : '4 Padas & Navamsha'}</h4><ul class="tsj-exp-list">${padasHtml}</ul></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'नक्षत्र में स्थित ग्रह' : 'Planets in Nakshatra'}</h4>` +
          `<p>${esc(data.planetsInNakshatra.map(p => `${p.glyph} ${isHi ? p.nameHi : p.nameEn} (P${p.pada})`).join(', ') || (isHi ? 'कोई नहीं' : 'None'))}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'संबंधित शास्त्रीय सूत्र' : 'Related Classical Sutras'}</h4>${renderSutrasPreviewHtml(data.relatedSutras, lang)}</div>`
      );
    } else if (entityType === 'dasha') {
      const pd = data.periodDetails;
      const interp = data.interpretation || {};
      const drillKeys = Object.keys(data.drilldown || {});
      bodySections = (
        `<div class="tsj-exp-banner">${esc(isHi ? interp.hi : interp.en)}</div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'दशा अवधि विवरण' : 'Period Details'}</h4>` +
          `<p>${isHi ? 'अवधि' : 'Window'}: <strong>${esc(pd.startDate)} – ${esc(pd.endDate)}</strong> (${esc(pd.durationYears)} ${isHi ? 'वर्ष' : 'yrs'}) | ` +
          `${isHi ? 'स्वामित्व भाव' : 'Houses Ruled'}: ${esc((pd.housesRuled || []).join(', ') || '-')}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? '5-स्तरीय सूक्ष्म दशा उपलब्ध' : '5-Level Drilldown Available'}</h4>` +
          `<p>${esc(drillKeys.join(' → ') || (isHi ? 'अंतिम स्तर (PAD)' : 'Leaf Level (PAD)'))}</p></div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'संबंधित शास्त्रीय सूत्र' : 'Related Classical Sutras'}</h4>${renderSutrasPreviewHtml(interp.relatedSutras, lang)}</div>` +
        `<div class="tsj-exp-section"><h4>${isHi ? 'गुरुजी पाठ' : 'Guruji Lessons'}</h4>${renderLessonsPreviewHtml(interp.gurujiLessons, lang)}</div>`
      );
    } else if (explorers && typeof explorers.renderExplorerModalHtml === 'function') {
      bodySections = explorers.renderExplorerModalHtml(data, {});
    }

    return (
      `<aside class="tsj-explorer-modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" ` +
        `data-lang="${esc(lang)}" data-entity-type="${esc(entityType)}" data-entity-key="${esc(keyAttr)}">\n` +
        `  <header class="tsj-exp-modal-header">\n` +
        `    <h3>${esc(title)}</h3>\n` +
        `    <button type="button" class="tsj-exp-close" data-tsj-explorer-close="modal" aria-label="${isHi ? 'बंद करें' : 'Close'}">×</button>\n` +
        `  </header>\n` +
        `  <div class="tsj-exp-toolbar">${toolbarBtns.join('')}</div>\n` +
        `  <div class="tsj-exp-modal-body">\n${bodySections}\n  </div>\n` +
      `</aside>`
    );
  }

  // ============================================================================
  // 4. CORE API #1: resolveExplorerForTarget(entityType, entityKey, ctx, lang)
  // ============================================================================

  function resolveExplorerForTarget(entityType, entityKey, ctx, lang) {
    const context = ctx && typeof ctx === 'object' ? ctx : {};
    const activeLang = normalizeLang(lang || context.lang || context.language || 'hi');
    const explorers = getExplorersModule(context);
    if (!explorers) {
      throw new Error('Pl9ExplorersResearch module is required for resolveExplorerForTarget.');
    }

    const chart = context.chart || null;
    if (!chart) {
      throw new Error('A computed chart object is required in ctx.chart.');
    }

    const allSutras = extractArray(context.allSutras, ['sutras', 'items']);
    const allLessons = extractArray(context.allLessons, ['lessons', 'items']);
    const savedCharts = extractArray(context.savedCharts || context.charts || context.chartDb, ['charts', 'items']);

    const expCtx = {
      allSutras,
      allLessons,
      charts: savedCharts,
      chartDb: savedCharts,
      referenceDate: context.referenceDate || context.selectedDate || undefined,
      savedResearch: context.savedResearch || [],
      savedInterpretations: context.savedInterpretations || [],
      displayMode: context.displayMode || 'text',
      sutraLimit: context.sutraLimit || 12,
      lessonLimit: context.lessonLimit || 6,
      dashaSystem: context.dashaSystem || 'vimshottari'
    };

    let normType = normalizeEntityType(entityType);
    let normKey = entityKey;
    let data = null;

    if (normType === 'graha') {
      const code = explorers.normalizePlanetCode ? explorers.normalizePlanetCode(entityKey) : String(entityKey || '').trim();
      if (code === 'Asc') {
        // Ascendant right-click gracefully resolves to House 1 (Lagna) Bhava Explorer
        normType = 'bhava';
        normKey = 1;
        data = explorers.inspectBhavaExplorer(chart, 1, expCtx);
      } else {
        normKey = code || String(entityKey || 'Su');
        data = explorers.inspectGrahaExplorer(chart, normKey, expCtx);
      }
    } else if (normType === 'bhava') {
      const hNum = Math.max(1, Math.min(12, Math.trunc(Number(entityKey) || 1)));
      normKey = hNum;
      data = explorers.inspectBhavaExplorer(chart, hNum, expCtx);
    } else if (normType === 'rashi') {
      normKey = entityKey;
      data = explorers.inspectRashiExplorer(chart, entityKey, expCtx);
      normKey = data.signNum;
    } else if (normType === 'nakshatra') {
      // Support 0..26, 1..27 (if 27 or explicit oneBased), or EN/HI name
      const nakCtx = Object.assign({}, expCtx);
      if (typeof entityKey === 'number' && entityKey === 27) {
        nakCtx.oneBased = true;
      } else if (context.oneBased) {
        nakCtx.oneBased = true;
      }
      data = explorers.inspectNakshatraExplorer(chart, entityKey, nakCtx);
      normKey = data.nakIndex;
    } else if (normType === 'dasha') {
      const dashaPeriod = parseDashaKey(entityKey);
      data = explorers.inspectDashaCellExplorer(chart, dashaPeriod, expCtx);
      normKey = dashaPeriod;
    } else {
      throw new Error(`Unsupported explorer entityType: "${entityType}"`);
    }

    const title = buildTitle(normType, data, activeLang);
    const contextMenuHtml = buildContextMenuHtml(normType, normKey, title, data, activeLang);
    const detailModalHtml = buildDetailModalHtml(normType, normKey, title, data, activeLang, explorers);

    return {
      entityType: normType,
      entityKey: normKey,
      lang: activeLang,
      title,
      contextMenuHtml,
      detailModalHtml,
      data
    };
  }

  // ============================================================================
  // 5. CORE API #2: executeExplorerAction(action, entityType, entityKey, ctx)
  // ============================================================================

  function buildStructuredNoteEntry(entityType, entityKey, ctx, explorers, lang) {
    const isHi = lang === 'hi';
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    let resolved = null;
    if (ctx && ctx.chart && explorers) {
      try {
        resolved = resolveExplorerForTarget(entityType, entityKey, ctx, lang);
      } catch (_) {
        resolved = null;
      }
    }

    const title = resolved ? resolved.title : `${entityType}:${serializeKeyForAttr(entityKey)}`;
    let summaryLine = '';
    const citations = [];

    if (resolved && resolved.data) {
      const d = resolved.data;
      if (resolved.entityType === 'graha') {
        summaryLine = isHi ? d.summary.summaryHi : d.summary.summaryEn;
        if (d.addToConsultationNotes && Array.isArray(d.addToConsultationNotes.citations)) {
          citations.push(...d.addToConsultationNotes.citations.slice(0, 3));
        }
      } else if (resolved.entityType === 'bhava') {
        summaryLine = isHi
          ? `भाव ${d.houseNumber} (${d.sign.hi}) — भावेश ${d.houseLord.nameHi} भाव ${d.houseLord.placedInHouse ?? '-'} में; ${d.occupants.length} ग्रह स्थित, ${d.aspects.length} दृष्टियाँ।`
          : (d.addToConsultationNotes ? d.addToConsultationNotes.summaryEn : `House ${d.houseNumber} (${d.sign.en})`);
      } else if (resolved.entityType === 'rashi') {
        summaryLine = isHi
          ? `${d.rashi.hi} राशि (जन्म भाव ${d.natalHouseNumber}), स्वामी ${d.attributes.lordHi}, ग्रह: ${d.planetsInRashi.map(p => p.nameHi).join(', ') || 'कोई नहीं'}।`
          : `${d.rashi.en} (Natal House ${d.natalHouseNumber}), Lord ${d.attributes.lordEn}, Planets: ${d.planetsInRashi.map(p => p.nameEn).join(', ') || 'None'}.`;
      } else if (resolved.entityType === 'nakshatra') {
        summaryLine = isHi
          ? `${d.nakshatra.hi} नक्षत्र — स्वामी ${d.nakshatra.lordHi}, देवता ${d.nakshatra.deity}, शक्ति: ${d.nakshatra.shakti}।`
          : `${d.nakshatra.en} Nakshatra — Lord ${d.nakshatra.lordEn}, Deity ${d.nakshatra.deity}, Shakti: ${d.nakshatra.shakti}.`;
      } else if (resolved.entityType === 'dasha') {
        summaryLine = isHi ? d.interpretation.hi : d.interpretation.en;
      }
    } else if (ctx && ctx.findingText) {
      summaryLine = String(ctx.findingText);
    }

    const lines = [`[${stamp}] ${title}`];
    if (summaryLine) lines.push(summaryLine);
    if (citations.length) {
      lines.push((isHi ? 'संदर्भ: ' : 'Refs: ') + citations.join(' | '));
    }
    return lines.join('\n');
  }

  function buildSearchQueryForEntity(entityType, entityKey, ctx, explorers) {
    const normType = normalizeEntityType(entityType);
    if (normType === 'graha') {
      const code = explorers && explorers.normalizePlanetCode ? explorers.normalizePlanetCode(entityKey) : String(entityKey || '');
      const meta = explorers && explorers.GRAHA_DATA && explorers.GRAHA_DATA[code];
      return {
        query: meta ? meta.en : code,
        queryHi: meta ? meta.hi : code,
        planetCode: code,
        houseNum: ctx && ctx.chart ? resolveChartPlanetHouseAndSign(ctx.chart, code, explorers).houseNumber : null
      };
    }
    if (normType === 'bhava') {
      const hNum = Math.max(1, Math.min(12, Math.trunc(Number(entityKey) || 1)));
      const bhava = explorers && explorers.BHAVA_DATA ? explorers.BHAVA_DATA[hNum - 1] : null;
      return {
        query: bhava ? bhava.sanskrit : `House ${hNum}`,
        queryHi: bhava ? bhava.hi : `${hNum}वां भाव`,
        houseNum: hNum
      };
    }
    if (normType === 'rashi') {
      const sNum = Number(entityKey) || 1;
      const rashi = explorers && explorers.RASHI_DATA ? explorers.RASHI_DATA[((Math.trunc(sNum) - 1) % 12 + 12) % 12] : null;
      return {
        query: rashi ? rashi.en : String(entityKey),
        queryHi: rashi ? rashi.hi : String(entityKey),
        signNum: rashi ? rashi.num : sNum
      };
    }
    if (normType === 'nakshatra') {
      const idx = Number.isFinite(Number(entityKey)) ? Math.max(0, Math.min(26, Math.trunc(Number(entityKey)))) : 0;
      const nak = explorers && explorers.NAKSHATRA_DATA ? explorers.NAKSHATRA_DATA[idx] : null;
      return {
        query: nak ? nak.en : String(entityKey),
        queryHi: nak ? nak.hi : String(entityKey),
        nakIndex: idx
      };
    }
    if (normType === 'dasha') {
      const parsed = parseDashaKey(entityKey);
      const code = explorers && explorers.normalizePlanetCode ? explorers.normalizePlanetCode(parsed.lordCode) : parsed.lordCode;
      const meta = explorers && explorers.GRAHA_DATA && explorers.GRAHA_DATA[code];
      return {
        query: meta ? `${meta.en} dasha` : `${code} dasha`,
        queryHi: meta ? `${meta.hi} दशा` : `${code} दशा`,
        planetCode: code,
        dashaLevel: parsed.level
      };
    }
    return { query: String(entityKey || ''), queryHi: String(entityKey || '') };
  }

  function executeExplorerAction(action, entityType, entityKey, ctx) {
    const context = ctx && typeof ctx === 'object' ? ctx : {};
    const lang = normalizeLang(context.lang || context.language || 'hi');
    const act = String(action || '').trim().toLowerCase();
    const normType = normalizeEntityType(entityType);
    const coreState = getCoreStateModule(context);
    const explorers = getExplorersModule(context);
    const chart = context.chart || null;

    // 1. Rotate House
    if (act === 'rotate-house' || act === 'rotate_lagna') {
      let targetHouse = 1;
      if (normType === 'bhava') {
        targetHouse = Math.max(1, Math.min(12, Math.trunc(Number(entityKey) || 1)));
      } else if (normType === 'graha') {
        targetHouse = resolveChartPlanetHouseAndSign(chart, entityKey, explorers).houseNumber;
      } else if (normType === 'rashi') {
        const lagnaSign = getLagnaSignFromChart(chart);
        const sNum = Math.max(1, Math.min(12, Math.trunc(Number(entityKey) || 1)));
        targetHouse = ((sNum - lagnaSign + 12) % 12) + 1;
      } else if (Number.isFinite(Number(context.rotatedHouse))) {
        targetHouse = Math.max(1, Math.min(12, Math.trunc(Number(context.rotatedHouse))));
      }

      const syncState = coreState && typeof coreState.setSyncContext === 'function'
        ? coreState.setSyncContext({ rotatedHouse: targetHouse, rotatedSign: null }, { source: 'tsj-explorers-bridge' })
        : { rotatedHouse: targetHouse, rotatedSign: null };

      return {
        ok: true,
        action: 'rotate-house',
        entityType: normType,
        entityKey,
        rotatedHouse: targetHouse,
        syncState,
        rerenderRecommended: true,
        messageHi: `कुंडली को भाव ${targetHouse} से लग्न मानकर घुमाया गया।`,
        messageEn: `Chart rotated to House ${targetHouse} as Lagna.`
      };
    }

    // 2. Rotate Sign
    if (act === 'rotate-sign' || act === 'rotate_rashi') {
      let targetSign = 1;
      if (normType === 'rashi') {
        const n = Number(entityKey);
        if (Number.isFinite(n)) {
          targetSign = ((Math.trunc(n) - 1) % 12 + 12) % 12 + 1;
        } else if (explorers && Array.isArray(explorers.RASHI_DATA)) {
          const low = String(entityKey || '').trim().toLowerCase();
          const found = explorers.RASHI_DATA.find(r => r.en.toLowerCase() === low || r.code.toLowerCase() === low || r.hi === String(entityKey || '').trim());
          targetSign = found ? found.num : 1;
        }
      } else if (normType === 'bhava') {
        const lagnaSign = getLagnaSignFromChart(chart);
        const hNum = Math.max(1, Math.min(12, Math.trunc(Number(entityKey) || 1)));
        targetSign = ((lagnaSign - 1 + (hNum - 1)) % 12) + 1;
      } else if (normType === 'graha') {
        targetSign = resolveChartPlanetHouseAndSign(chart, entityKey, explorers).signNum;
      } else if (Number.isFinite(Number(context.rotatedSign))) {
        targetSign = ((Math.trunc(Number(context.rotatedSign)) - 1) % 12 + 12) % 12 + 1;
      }

      const syncState = coreState && typeof coreState.setSyncContext === 'function'
        ? coreState.setSyncContext({ rotatedSign: targetSign }, { source: 'tsj-explorers-bridge' })
        : { rotatedSign: targetSign };

      return {
        ok: true,
        action: 'rotate-sign',
        entityType: normType,
        entityKey,
        rotatedSign: targetSign,
        syncState,
        rerenderRecommended: true,
        messageHi: `कुंडली को राशि #${targetSign} से घुमाया गया।`,
        messageEn: `Chart rotated to Sign #${targetSign}.`
      };
    }

    // 3. Sync Transit Date (from Dasha row or explicit date)
    if (act === 'sync-transit-date' || act === 'animate_transit' || act === 'update_animated_transit_date') {
      let dashaObj = null;
      let targetDate = null;

      if (normType === 'dasha') {
        dashaObj = parseDashaKey(entityKey);
        targetDate = dashaObj.startDate || null;
        if (!targetDate && chart && explorers && typeof explorers.inspectDashaCellExplorer === 'function') {
          const dData = explorers.inspectDashaCellExplorer(chart, dashaObj, {});
          targetDate = dData && dData.updateAnimatedTransitDatePayload ? dData.updateAnimatedTransitDatePayload.targetDate : null;
        }
      } else if (typeof entityKey === 'string' && /^\d{4}-\d{2}-\d{2}/.test(entityKey.trim())) {
        targetDate = entityKey.trim().slice(0, 10);
      }
      if (!targetDate && context.targetDate) {
        targetDate = String(context.targetDate).slice(0, 10);
      }
      if (!targetDate) {
        targetDate = new Date().toISOString().slice(0, 10);
      }

      const patch = { selectedDate: targetDate };
      if (dashaObj) patch.selectedDashaPeriod = dashaObj;

      const syncState = coreState && typeof coreState.setSyncContext === 'function'
        ? coreState.setSyncContext(patch, { source: 'tsj-explorers-bridge' })
        : patch;

      return {
        ok: true,
        action: 'sync-transit-date',
        entityType: normType,
        entityKey,
        selectedDate: targetDate,
        selectedDashaPeriod: dashaObj,
        syncState,
        rerenderRecommended: true,
        messageHi: `गोचर तिथि ${targetDate} पर सिंक हो गई।`,
        messageEn: `Transit date synced to ${targetDate}.`
      };
    }

    // 4. Add Finding to Consultation Notes
    if (act === 'add-to-notes' || act === 'add_to_consultation_notes' || act === 'save_consultation' || act === 'add_consultation_note') {
      const chartId = String(
        context.chartId ||
        (context.rec && (context.rec.id || context.rec.chartId)) ||
        (coreState && typeof coreState.getActiveChartId === 'function' ? coreState.getActiveChartId() : '') ||
        'active_chart'
      ).trim();

      const appendedText = buildStructuredNoteEntry(normType, entityKey, context, explorers, lang);
      const existing = coreState && typeof coreState.getChartNotes === 'function'
        ? coreState.getChartNotes(chartId)
        : '';
      const updatedNotes = existing && existing.trim()
        ? `${existing.trim()}\n\n${appendedText}`
        : appendedText;

      if (coreState && typeof coreState.saveChartNotes === 'function') {
        coreState.saveChartNotes(chartId, updatedNotes);
      }

      return {
        ok: true,
        action: 'add-to-notes',
        entityType: normType,
        entityKey,
        chartId,
        appendedText,
        fullNotes: updatedNotes,
        rerenderRecommended: false,
        messageHi: 'निष्कर्ष परामर्श नोट्स में जोड़ा गया।',
        messageEn: 'Finding appended to consultation notes.'
      };
    }

    // 5. Open Sutras / Guruji / Faladesh
    if (act === 'open-sutras' || act === 'open-guruji' || act === 'open-faladesh' ||
        act === 'related_classical_sutras' || act === 'classical_sutras' || act === 'faladesh_refs') {
      const canonicalAction = (act === 'related_classical_sutras' || act === 'classical_sutras')
        ? 'open-sutras'
        : (act === 'faladesh_refs' ? 'open-faladesh' : act);
      const targetView = canonicalAction === 'open-sutras' ? 'sutras'
        : (canonicalAction === 'open-guruji' ? 'guruji' : 'faladesh');

      const searchFilter = buildSearchQueryForEntity(normType, entityKey, context, explorers);
      const payload = {
        targetView,
        entityType: normType,
        entityKey,
        query: lang === 'hi' ? searchFilter.queryHi : searchFilter.query,
        filter: searchFilter
      };

      if (coreState && typeof coreState.setShreejiState === 'function') {
        try {
          coreState.setShreejiState({ lastExplorerNavigation: payload });
        } catch (_) { /* ignore */ }
      }

      if (typeof context.onNavigate === 'function') {
        context.onNavigate(targetView, payload);
      } else if (targetView === 'sutras' && typeof context.onOpenSutras === 'function') {
        context.onOpenSutras(payload);
      } else if (targetView === 'guruji' && typeof context.onOpenGuruji === 'function') {
        context.onOpenGuruji(payload);
      } else if (targetView === 'faladesh' && typeof context.onOpenFaladesh === 'function') {
        context.onOpenFaladesh(payload);
      }

      const labelMapHi = { sutras: 'शास्त्रीय सूत्र पुस्तकालय', guruji: 'गुरुजी पाठ संग्रह', faladesh: 'शास्त्रीय फलादेश' };
      const labelMapEn = { sutras: 'Classical Sutras Library', guruji: 'Guruji Lessons', faladesh: 'Shastriya Faladesh' };

      return {
        ok: true,
        action: canonicalAction,
        targetView,
        entityType: normType,
        entityKey,
        query: payload.query,
        filter: searchFilter,
        rerenderRecommended: false,
        messageHi: `${labelMapHi[targetView]} खोला गया: ${payload.query}`,
        messageEn: `Opened ${labelMapEn[targetView]} for: ${payload.query}`
      };
    }

    return {
      ok: false,
      action: act,
      entityType: normType,
      entityKey,
      rerenderRecommended: false,
      error: `Unsupported explorer action: "${action}"`
    };
  }

  // ============================================================================
  // 6. CORE API #3: checkStaleChartStatus(rec, chart, options)
  // ============================================================================

  function checkStaleChartStatus(rec, chart, options) {
    const opts = options && typeof options === 'object' ? options : {};
    const lang = normalizeLang(opts.lang || 'hi');
    const isHi = lang === 'hi';

    const calcVer = getCalcVerificationModule(opts);
    const hub = getReusableHubModule(opts);

    const settings = calcVer && typeof calcVer.getActiveCalculationSettings === 'function'
      ? calcVer.getActiveCalculationSettings(rec || {}, chart || {})
      : {
          reproducibilityHash: '',
          ayanamsha: { code: 'true_citra', labelEn: 'True Chitrapaksha', labelHi: 'शुद्ध चित्रपक्षीय' },
          houseSystem: { code: 'whole_sign', labelEn: 'Whole Sign', labelHi: 'पूर्ण राशि' },
          nodeType: { code: 'true', labelEn: 'True Node', labelHi: 'स्पष्ट राहु-केतु' }
        };

    const currentHash = settings.reproducibilityHash || '';
    const hubHash = hub && typeof hub.computeSettingsHash === 'function'
      ? hub.computeSettingsHash(rec || {}, chart || {})
      : '';

    const chartId = opts.chartId ||
      (rec && (rec.id || rec.chartId)) ||
      (chart && (chart.id || (chart.meta && chart.meta.chartId))) ||
      null;

    let analyses = [];
    if (Array.isArray(opts.analyses)) {
      analyses = opts.analyses;
    } else if (hub && hub.AnalysisObjectStore && typeof hub.AnalysisObjectStore.listAnalyses === 'function') {
      analyses = chartId
        ? hub.AnalysisObjectStore.listAnalyses({ chartId })
        : hub.AnalysisObjectStore.listAnalyses({});
    }

    const outdatedIds = [];
    for (let i = 0; i < analyses.length; i++) {
      const a = analyses[i];
      if (!a || a.archived) continue;
      if (a.staleStatus === 'outdated' || a.recalculationRecommended === true) {
        outdatedIds.push(a.analysisId || `idx_${i}`);
        continue;
      }
      const savedHash = String(a.calculationSettingsHash || '').trim();
      if (!savedHash) continue;

      if (savedHash.startsWith('sjk-')) {
        if (currentHash && savedHash !== currentHash) {
          outdatedIds.push(a.analysisId || `idx_${i}`);
        }
      } else if (savedHash.startsWith('sh_')) {
        if (hubHash && savedHash !== hubHash) {
          outdatedIds.push(a.analysisId || `idx_${i}`);
        }
      } else if (currentHash && savedHash !== currentHash) {
        outdatedIds.push(a.analysisId || `idx_${i}`);
      }
    }

    const outdatedCount = outdatedIds.length;
    const isStale = outdatedCount > 0;

    let bannerHtml = '';
    if (isStale) {
      const ayanLabel = isHi ? settings.ayanamsha.labelHi : settings.ayanamsha.labelEn;
      const houseLabel = isHi ? settings.houseSystem.labelHi : settings.houseSystem.labelEn;
      const nodeLabel = isHi ? settings.nodeType.labelHi : settings.nodeType.labelEn;
      const headline = isHi
        ? `गणना सेटिंग्स बदली गई हैं — ${outdatedCount} सहेजे गए विश्लेषण पुराने (Stale) हैं`
        : `Calculation settings changed — ${outdatedCount} saved analysis record(s) are outdated`;
      const detail = isHi
        ? `सक्रिय सेटिंग्स: ${ayanLabel} · ${houseLabel} · ${nodeLabel}`
        : `Active settings: ${ayanLabel} · ${houseLabel} · ${nodeLabel}`;
      const btnLabel = isHi ? 'पुनर्गणना करें' : 'Recalculate Safely';

      bannerHtml = (
        `<div class="tsj-stale-banner is-stale" role="status" data-tsj-stale="true" ` +
          `data-outdated-count="${outdatedCount}" data-current-hash="${esc(currentHash)}">\n` +
          `  <div class="tsj-stale-copy">\n` +
          `    <strong class="tsj-stale-title">⚠ ${esc(headline)}</strong>\n` +
          `    <span class="tsj-stale-meta">${esc(detail)}</span>\n` +
          `  </div>\n` +
          `  <button type="button" class="tsj-stale-btn" data-tsj-action="recalculate-stale" data-chart-id="${esc(chartId || '')}">${esc(btnLabel)}</button>\n` +
        `</div>`
      );
    }

    return {
      isStale,
      outdatedCount,
      totalAnalyses: analyses.length,
      outdatedIds,
      currentHash,
      settings,
      bannerHtml
    };
  }

  // ============================================================================
  // 7. STYLES & DOM OVERLAY HELPERS
  // ============================================================================

  function injectExplorerStyles() {
    const doc = globalScope && globalScope.document;
    if (!doc || !doc.head || typeof doc.createElement !== 'function') return false;
    if (typeof doc.getElementById === 'function' && doc.getElementById(STYLE_TAG_ID)) return true;

    const style = doc.createElement('style');
    style.id = STYLE_TAG_ID;
    style.textContent = [
      '.tsj-explorer-ctx-host{position:fixed;z-index:9998;pointer-events:auto;}',
      '.tsj-explorer-ctx-menu{min-width:260px;max-width:340px;background:#FFFDF7;border:1px solid #C8A96B;border-radius:10px;box-shadow:0 12px 32px rgba(45,22,12,.22);font-family:system-ui,-apple-system,sans-serif;overflow:hidden;color:#2C1810;}',
      '.tsj-ctx-header{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:linear-gradient(90deg,#7B1E1E,#5D1515);color:#FFF8E7;font-size:12.5px;font-weight:700;}',
      '.tsj-ctx-close,.tsj-exp-close{background:none;border:none;color:inherit;font-size:18px;line-height:1;cursor:pointer;padding:0 4px;}',
      '.tsj-ctx-list{display:flex;flex-direction:column;padding:4px;max-height:70vh;overflow-y:auto;}',
      '.tsj-ctx-item{display:flex;align-items:flex-start;gap:8px;width:100%;text-align:left;background:transparent;border:none;border-radius:6px;padding:7px 9px;cursor:pointer;color:#2C1810;transition:background .12s;}',
      '.tsj-ctx-item:hover{background:#F7ECD6;}',
      '.tsj-ctx-item.is-primary{background:#FBF2DE;font-weight:600;}',
      '.tsj-ctx-icon{font-size:14px;line-height:1.3;flex-shrink:0;}',
      '.tsj-ctx-copy{display:flex;flex-direction:column;gap:1px;}',
      '.tsj-ctx-label{font-size:12.5px;line-height:1.25;}',
      '.tsj-ctx-sub{font-size:10.5px;color:#735B46;}',
      '.tsj-explorer-modal-backdrop{position:fixed;inset:0;z-index:9999;background:rgba(28,16,10,.48);display:flex;align-items:center;justify-content:center;padding:16px;}',
      '.tsj-explorer-modal{width:min(760px,calc(100vw - 32px));max-height:calc(100vh - 32px);display:flex;flex-direction:column;background:#FFFDF7;border:1px solid #C8A96B;border-radius:12px;box-shadow:0 20px 50px rgba(25,10,5,.32);overflow:hidden;color:#2C1810;font-family:system-ui,-apple-system,sans-serif;}',
      '.tsj-exp-modal-header{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:linear-gradient(90deg,#7B1E1E,#5D1515);color:#FFF8E7;}',
      '.tsj-exp-modal-header h3{margin:0;font-size:15px;}',
      '.tsj-exp-toolbar{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px;background:#F9F1DF;border-bottom:1px solid #E5D4B3;}',
      '.tsj-exp-btn{border:1px solid #C8A96B;background:#FFFDF7;color:#3D2014;border-radius:6px;padding:5px 10px;font-size:12px;cursor:pointer;font-weight:600;}',
      '.tsj-exp-btn:hover{background:#F2E2BE;}',
      '.tsj-exp-btn.is-accent{background:#7B1E1E;color:#FFF8E7;border-color:#7B1E1E;}',
      '.tsj-exp-modal-body{padding:14px 16px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;}',
      '.tsj-exp-banner{padding:10px 12px;background:#FBF2DE;border-left:3px solid #9A2B2B;border-radius:6px;font-size:13px;}',
      '.tsj-exp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;}',
      '.tsj-exp-card{border:1px solid #E8D9BC;border-radius:8px;padding:8px 10px;background:#FFFFFF;}',
      '.tsj-exp-card-hd{font-size:12px;color:#5D1515;margin-bottom:3px;}',
      '.tsj-exp-card-body{font-size:11.5px;color:#3B291E;}',
      '.tsj-exp-section h4{margin:0 0 6px;font-size:13px;color:#7B1E1E;border-bottom:1px solid #EFE2C8;padding-bottom:3px;}',
      '.tsj-exp-list{margin:0;padding-left:16px;display:flex;flex-direction:column;gap:6px;font-size:12px;}',
      '.tsj-exp-badge{display:inline-block;padding:1px 6px;border-radius:4px;background:#EFE2C8;color:#5D1515;font-size:11px;font-weight:600;margin-right:6px;}',
      '.tsj-badge-guruji{background:#E7F2E8;color:#1F5A2E;}',
      '.tsj-exp-meta-line{font-size:11.5px;color:#735B46;margin-bottom:6px;}',
      '.tsj-exp-muted{font-size:12px;color:#735B46;margin:0;}',
      '.tsj-stale-banner{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 12px;background:#FFF4D6;border:1px solid #D99B26;border-radius:8px;color:#5A3800;font-size:12.5px;}',
      '.tsj-stale-copy{display:flex;flex-direction:column;gap:2px;}',
      '.tsj-stale-meta{font-size:11.5px;color:#7A5108;}',
      '.tsj-stale-btn{border:1px solid #B57A10;background:#D99B26;color:#FFFDF7;border-radius:6px;padding:5px 10px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;}'
    ].join('\n');
    doc.head.appendChild(style);
    return true;
  }

  function removeElementById(id) {
    const doc = globalScope && globalScope.document;
    if (!doc || typeof doc.getElementById !== 'function') return;
    const el = doc.getElementById(id);
    if (el && el.parentNode && typeof el.parentNode.removeChild === 'function') {
      el.parentNode.removeChild(el);
    } else if (el && typeof el.remove === 'function') {
      el.remove();
    }
  }

  function extractTargetFromDomEvent(targetEl) {
    if (!targetEl || typeof targetEl.closest !== 'function') return null;

    // Priority order ensures planet inside a house/sign polygon resolves to graha first
    const selectors = [
      ['[data-pl9-planet]', 'graha', 'data-pl9-planet'],
      ['[data-pl9-dasha]', 'dasha', 'data-pl9-dasha'],
      ['[data-pl9-nakshatra]', 'nakshatra', 'data-pl9-nakshatra'],
      ['[data-pl9-house]', 'bhava', 'data-pl9-house'],
      ['[data-pl9-sign]', 'rashi', 'data-pl9-sign']
    ];

    for (let i = 0; i < selectors.length; i++) {
      const [sel, entityType, attr] = selectors[i];
      const matched = targetEl.closest(sel);
      if (matched) {
        const val = typeof matched.getAttribute === 'function' ? matched.getAttribute(attr) : null;
        if (val !== null && val !== '') {
          return { entityType, entityKey: val, element: matched };
        }
      }
    }
    return null;
  }

  // ============================================================================
  // 8. CORE API #4: bindExplorerRightClick(hostEl, getCtx, onRerender)
  // ============================================================================

  function unbindExplorerRightClick(hostEl) {
    if (!hostEl) return false;
    const existing = boundHosts.get(hostEl);
    if (!existing) return false;
    if (typeof hostEl.removeEventListener === 'function') {
      hostEl.removeEventListener('contextmenu', existing.onContextMenu);
    }
    existing.closeAll();
    boundHosts.delete(hostEl);
    return true;
  }

  function bindExplorerRightClick(hostEl, getCtx, onRerender) {
    if (!hostEl || typeof hostEl.addEventListener !== 'function') {
      return { unbind: () => {}, closeAll: () => {}, bound: false };
    }

    injectExplorerStyles();

    // Reuse single delegated listener if hostEl was already bound (prevents duplicate listener leaks)
    const existing = boundHosts.get(hostEl);
    if (existing) {
      existing.getCtx = getCtx;
      existing.onRerender = onRerender;
      return existing.handle;
    }

    const state = {
      getCtx,
      onRerender,
      docClickListener: null,
      docKeyListener: null,
      closeMenu() {
        removeElementById(MENU_OVERLAY_ID);
        const doc = globalScope && globalScope.document;
        if (doc && typeof doc.removeEventListener === 'function') {
          if (state.docClickListener) {
            doc.removeEventListener('click', state.docClickListener, true);
            state.docClickListener = null;
          }
        }
      },
      closeModal() {
        removeElementById(MODAL_OVERLAY_ID);
      },
      closeAll() {
        state.closeMenu();
        state.closeModal();
        const doc = globalScope && globalScope.document;
        if (doc && typeof doc.removeEventListener === 'function' && state.docKeyListener) {
          doc.removeEventListener('keydown', state.docKeyListener, true);
          state.docKeyListener = null;
        }
      }
    };

    function resolveCurrentCtx() {
      return typeof state.getCtx === 'function' ? (state.getCtx() || {}) : (state.getCtx || {});
    }

    function openDetailModal(resolved) {
      const doc = globalScope && globalScope.document;
      if (!doc || !doc.body || typeof doc.createElement !== 'function') return null;

      state.closeMenu();
      state.closeModal();

      const backdrop = doc.createElement('div');
      backdrop.id = MODAL_OVERLAY_ID;
      backdrop.className = 'tsj-explorer-modal-backdrop';
      backdrop.innerHTML = resolved.detailModalHtml;

      backdrop.addEventListener('click', function onModalClick(ev) {
        if (ev.target === backdrop) {
          state.closeModal();
          return;
        }
        const closeBtn = ev.target && typeof ev.target.closest === 'function'
          ? ev.target.closest('[data-tsj-explorer-close]')
          : null;
        if (closeBtn) {
          state.closeModal();
          return;
        }
        const actBtn = ev.target && typeof ev.target.closest === 'function'
          ? ev.target.closest('[data-tsj-explorer-action]')
          : null;
        if (actBtn) {
          const action = actBtn.getAttribute('data-tsj-explorer-action');
          const eType = actBtn.getAttribute('data-entity-type') || resolved.entityType;
          const eKey = actBtn.getAttribute('data-entity-key') || resolved.entityKey;
          const ctxNow = resolveCurrentCtx();
          const res = executeExplorerAction(action, eType, eKey, ctxNow);
          if (typeof state.onRerender === 'function' && res && res.rerenderRecommended) {
            state.onRerender(res);
          }
          if (action === 'rotate-house' || action === 'rotate-sign' || action === 'sync-transit-date') {
            state.closeModal();
          }
        }
      });

      doc.body.appendChild(backdrop);
      ensureEscapeListener();
      return backdrop;
    }

    function ensureEscapeListener() {
      const doc = globalScope && globalScope.document;
      if (!doc || typeof doc.addEventListener !== 'function' || state.docKeyListener) return;
      state.docKeyListener = function onKeyDown(ev) {
        if (ev && ev.key === 'Escape') {
          state.closeAll();
        }
      };
      doc.addEventListener('keydown', state.docKeyListener, true);
    }

    function openContextMenu(resolved, clientX, clientY) {
      const doc = globalScope && globalScope.document;
      if (!doc || !doc.body || typeof doc.createElement !== 'function') return null;

      state.closeMenu();

      const host = doc.createElement('div');
      host.id = MENU_OVERLAY_ID;
      host.className = 'tsj-explorer-ctx-host';
      host.innerHTML = resolved.contextMenuHtml;

      // Initial placement + viewport bounds clamping
      const vw = (globalScope && globalScope.innerWidth) || 1280;
      const vh = (globalScope && globalScope.innerHeight) || 800;
      const initialPos = clampToViewport(clientX, clientY, 290, 340, vw, vh, 12);
      host.style.left = `${initialPos.left}px`;
      host.style.top = `${initialPos.top}px`;

      doc.body.appendChild(host);

      // Re-clamp with actual rendered dimensions if getBoundingClientRect is available
      if (typeof host.getBoundingClientRect === 'function') {
        const rect = host.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          const exactPos = clampToViewport(clientX, clientY, rect.width, rect.height, vw, vh, 12);
          host.style.left = `${exactPos.left}px`;
          host.style.top = `${exactPos.top}px`;
        }
      }

      host.addEventListener('click', function onMenuClick(ev) {
        const closeBtn = ev.target && typeof ev.target.closest === 'function'
          ? ev.target.closest('[data-tsj-explorer-close]')
          : null;
        if (closeBtn) {
          state.closeMenu();
          return;
        }
        const itemBtn = ev.target && typeof ev.target.closest === 'function'
          ? ev.target.closest('[data-tsj-explorer-action]')
          : null;
        if (!itemBtn) return;

        const action = itemBtn.getAttribute('data-tsj-explorer-action');
        const eType = itemBtn.getAttribute('data-entity-type') || resolved.entityType;
        const eKey = itemBtn.getAttribute('data-entity-key') || resolved.entityKey;

        if (action === 'open-detail') {
          openDetailModal(resolved);
          return;
        }

        const ctxNow = resolveCurrentCtx();
        const res = executeExplorerAction(action, eType, eKey, ctxNow);
        state.closeMenu();
        if (typeof state.onRerender === 'function' && res && res.rerenderRecommended) {
          state.onRerender(res);
        }
      });

      state.docClickListener = function onOutsideClick(ev) {
        if (host && typeof host.contains === 'function' && !host.contains(ev.target)) {
          state.closeMenu();
        }
      };
      if (typeof doc.addEventListener === 'function') {
        doc.addEventListener('click', state.docClickListener, true);
      }
      ensureEscapeListener();
      return host;
    }

    const onContextMenu = function handleDelegatedContextMenu(ev) {
      if (!ev || !ev.target) return;
      const targetInfo = extractTargetFromDomEvent(ev.target);
      if (!targetInfo) return;

      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation();

      const ctxNow = resolveCurrentCtx();
      if (!ctxNow || !ctxNow.chart) return;

      try {
        const resolved = resolveExplorerForTarget(targetInfo.entityType, targetInfo.entityKey, ctxNow, ctxNow.lang);
        openContextMenu(resolved, ev.clientX || 24, ev.clientY || 24);
      } catch (_) {
        // Never crash host UI on malformed data attributes
      }
    };

    hostEl.addEventListener('contextmenu', onContextMenu);
    state.onContextMenu = onContextMenu;
    state.handle = {
      bound: true,
      unbind: () => unbindExplorerRightClick(hostEl),
      closeAll: () => state.closeAll(),
      openExplorer: (entityType, entityKey, coords) => {
        const ctxNow = resolveCurrentCtx();
        const resolved = resolveExplorerForTarget(entityType, entityKey, ctxNow, ctxNow.lang);
        if (coords && Number.isFinite(coords.x) && Number.isFinite(coords.y)) {
          return openContextMenu(resolved, coords.x, coords.y);
        }
        return openDetailModal(resolved);
      }
    };

    boundHosts.set(hostEl, state);
    return state.handle;
  }

  // ============================================================================
  // 9. PUBLIC EXPORTS
  // ============================================================================

  return {
    VERSION,
    resolveExplorerForTarget,
    executeExplorerAction,
    checkStaleChartStatus,
    bindExplorerRightClick,
    unbindExplorerRightClick,
    clampToViewport,
    normalizeEntityType,
    parseDashaKey,
    injectExplorerStyles
  };
});
