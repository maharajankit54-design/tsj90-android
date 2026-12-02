'use strict';
/**
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Agent 3: Fully Editable Charts, Table Views & Manual Override Engine
 *
 * Production-ready Browser + Node UMD module exposing:
 *   - `window.TsjChartEditor` (browser)
 *   - `module.exports` (CommonJS / Node)
 *
 * Implements ALL Section 4 Chart Editing requirements:
 *  1. `DEFAULT_VISUAL_CONFIG`: Frozen default visual configuration for chart panes.
 *  2. `ChartVisualStore` (`localStorage` key `tsj.chart.visual.v1`):
 *     Per-pane visual config with Undo/Redo stack, autosave status
 *     ('saved' | 'saving' | 'unsaved' | 'failed'), version history & restore,
 *     and named custom style presets.
 *  3. `ChartDataOverrideStore` (`localStorage` key `tsj.chart.overrides.v1`):
 *     Strict separation of original calculated values from manual overrides,
 *     immutable audit change history, single-override clear, full restore to
 *     original calculation, and non-mutating `applyOverridesToView()`.
 *  4. `TableViewStore` (`localStorage` key `tsj.table.views.v1`):
 *     Column visibility, column order, column widths, sort field/dir, search
 *     filter, and named saved table views.
 *  5. Clean HTML Renderers:
 *     - `renderPaneEditToolbar(panel, visualCfg, lang)`
 *     - `renderChartEditorModal(slot, panel, chart, lang)`
 *
 * Strictly zero edits to protected engine files.
 */
(function initTsjChartEditorUMD(root, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    const api = factory(root);
    module.exports = api;
    if (typeof root !== 'undefined' && root) {
      root.TsjChartEditor = api;
    }
  } else if (typeof define === 'function' && define.amd) {
    define([], function () {
      const api = factory(root);
      if (typeof root !== 'undefined' && root) {
        root.TsjChartEditor = api;
      }
      return api;
    });
  } else {
    const target = root || (typeof window !== 'undefined' ? window : globalThis);
    target.TsjChartEditor = factory(target);
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createTsjChartEditor(globalScope) {

  /* -------------------------------------------------------------------------
   * 0. Constants & Immutable Defaults
   * ---------------------------------------------------------------------- */
  const VERSION = '1.0.0';

  const STORAGE_KEYS = Object.freeze({
    VISUAL: 'tsj.chart.visual.v1',
    OVERRIDES: 'tsj.chart.overrides.v1',
    TABLE_VIEWS: 'tsj.table.views.v1'
  });

  const AUTOSAVE_STATUSES = Object.freeze(['saved', 'saving', 'unsaved', 'failed']);

  const DEFAULT_VISUAL_CONFIG = Object.freeze({
    title: '',
    chartType: 'D1',
    chartStyle: 'north',
    accentColor: '#8B1E24',
    bgColor: '#FFFDF8',
    borderStyle: 'single',
    fontFamily: 'system-ui',
    fontSize: 12,
    showLabels: true,
    showSymbols: false,
    showDegrees: true,
    showNakshatra: false,
    showPada: false,
    showAspects: false,
    showHouseNumbers: true,
    showRashiNames: false,
    showRetrograde: true,
    showCombustion: true,
    showExtraInfo: true,
    zoom: 1.0,
    fitToPane: true,
    fullScreen: false
  });

  const DEFAULT_TABLE_VIEW = Object.freeze({
    hiddenColumns: Object.freeze([]),
    columnOrder: Object.freeze([]),
    columnWidths: Object.freeze({}),
    sortField: null,
    sortDir: 'asc',
    searchFilter: '',
    activeViewName: null
  });

  const OVERRIDE_BADGES = Object.freeze({
    overrideBadgeHi: 'हस्तलिखित संशोधन',
    overrideBadgeEn: 'Manual Override'
  });

  const CHART_TYPES = Object.freeze([
    { code: 'D1', en: 'Rashi (D1)', hi: 'लग्न कुण्डली (D1)' },
    { code: 'D2', en: 'Hora (D2)', hi: 'होरा (D2)' },
    { code: 'D3', en: 'Drekkana (D3)', hi: 'द्रेष्काण (D3)' },
    { code: 'D4', en: 'Chaturthamsha (D4)', hi: 'चतुर्थांश (D4)' },
    { code: 'D7', en: 'Saptamsha (D7)', hi: 'सप्तांश (D7)' },
    { code: 'D9', en: 'Navamsha (D9)', hi: 'नवांश (D9)' },
    { code: 'D10', en: 'Dashamsha (D10)', hi: 'दशमांश (D10)' },
    { code: 'D12', en: 'Dwadashamsha (D12)', hi: 'द्वादशांश (D12)' },
    { code: 'D16', en: 'Shodashamsha (D16)', hi: 'षोडशांश (D16)' },
    { code: 'D20', en: 'Vimshamsha (D20)', hi: 'विंशांश (D20)' },
    { code: 'D24', en: 'Chaturvimshamsha (D24)', hi: 'चतुर्विंशांश (D24)' },
    { code: 'D27', en: 'Saptavimshamsha (D27)', hi: 'सप्तविंशांश (D27)' },
    { code: 'D30', en: 'Trimshamsha (D30)', hi: 'त्रिशांश (D30)' },
    { code: 'D40', en: 'Khavedamsha (D40)', hi: 'खवेदांश (D40)' },
    { code: 'D45', en: 'Akshavedamsha (D45)', hi: 'अक्षवेदांश (D45)' },
    { code: 'D60', en: 'Shashtiamsha (D60)', hi: 'षष्ट्यंश (D60)' },
    { code: 'BhavaChalit', en: 'Bhava Chalit', hi: 'भाव चलित' },
    { code: 'Chandra', en: 'Chandra Kundali', hi: 'चन्द्र कुण्डली' },
    { code: 'Surya', en: 'Surya Kundali', hi: 'सूर्य कुण्डली' },
    { code: 'Arudha', en: 'Arudha Lagna', hi: 'आरूढ़ लग्न' }
  ]);

  const CHART_STYLES = Object.freeze([
    { code: 'north', en: 'North Indian (Diamond)', hi: 'उत्तर भारतीय (चतुर्भुज)' },
    { code: 'south', en: 'South Indian (Square)', hi: 'दक्षिण भारतीय (वर्ग)' },
    { code: 'east', en: 'East Indian (Bengali)', hi: 'पूर्व भारतीय (बंगाली)' },
    { code: 'western', en: 'Western Wheel', hi: 'पाश्चात्य चक्र' }
  ]);

  const BORDER_STYLES = Object.freeze([
    { code: 'single', en: 'Single Line', hi: 'एकल रेखा' },
    { code: 'double', en: 'Double Line (Classic)', hi: 'दोहरी रेखा (शास्त्रीय)' },
    { code: 'bold', en: 'Bold Frame', hi: 'मोटी किनारी' },
    { code: 'none', en: 'Borderless', hi: 'बिना किनारी' }
  ]);

  const FONT_FAMILIES = Object.freeze([
    { code: 'system-ui', en: 'System UI', hi: 'सिस्टम फ़ॉन्ट' },
    { code: "'Noto Sans Devanagari', sans-serif", en: 'Noto Sans Devanagari', hi: 'नोटो संस देवनागरी' },
    { code: "'Tiro Devanagari Hindi', serif", en: 'Tiro Devanagari (Classic)', hi: 'टीरो देवनागरी (शास्त्रीय)' },
    { code: "Georgia, serif", en: 'Georgia Serif', hi: 'जॉर्जिया सेरिफ़' },
    { code: "ui-monospace, monospace", en: 'Monospace', hi: 'मोनोस्पेस' }
  ]);

  const DEFAULT_ENTITIES = Object.freeze([
    { code: 'Asc', en: 'Ascendant (Lagna)', hi: 'लग्न' },
    { code: 'Su', en: 'Sun', hi: 'सूर्य' },
    { code: 'Mo', en: 'Moon', hi: 'चन्द्र' },
    { code: 'Ma', en: 'Mars', hi: 'मंगल' },
    { code: 'Me', en: 'Mercury', hi: 'बुध' },
    { code: 'Ju', en: 'Jupiter', hi: 'गुरु' },
    { code: 'Ve', en: 'Venus', hi: 'शुक्र' },
    { code: 'Sa', en: 'Saturn', hi: 'शनि' },
    { code: 'Ra', en: 'Rahu', hi: 'राहु' },
    { code: 'Ke', en: 'Ketu', hi: 'केतु' }
  ]);

  const ENTITY_ALIASES = Object.freeze({
    asc: 'Asc', ascendant: 'Asc', lagna: 'Asc',
    su: 'Su', sun: 'Su', surya: 'Su',
    mo: 'Mo', moon: 'Mo', chandra: 'Mo',
    ma: 'Ma', mars: 'Ma', mangal: 'Ma',
    me: 'Me', mercury: 'Me', budh: 'Me', budha: 'Me',
    ju: 'Ju', jupiter: 'Ju', guru: 'Ju', brihaspati: 'Ju',
    ve: 'Ve', venus: 'Ve', shukra: 'Ve',
    sa: 'Sa', saturn: 'Sa', shani: 'Sa',
    ra: 'Ra', rahu: 'Ra',
    ke: 'Ke', ketu: 'Ke'
  });

  const OVERRIDE_FIELDS = Object.freeze([
    { code: 'sign', en: 'Rashi / Sign (1-12)', hi: 'राशि (1-12)' },
    { code: 'degree', en: 'Degree (0-30)', hi: 'अंश (0-30)' },
    { code: 'house', en: 'House / Bhava (1-12)', hi: 'भाव (1-12)' },
    { code: 'nakshatra', en: 'Nakshatra', hi: 'नक्षत्र' },
    { code: 'pada', en: 'Pada (1-4)', hi: 'पाद (1-4)' },
    { code: 'retrograde', en: 'Retrograde (R)', hi: 'वक्री (R)' },
    { code: 'combust', en: 'Combust (C)', hi: 'अस्त (C)' },
    { code: 'notes', en: 'Astrologer Note', hi: 'ज्योतिषी टिप्पणी' }
  ]);

  const MAX_HISTORY_DEPTH = 50;

  /* -------------------------------------------------------------------------
   * 1. Helpers: Deep Clone, Escaping, Storage Adapter
   * ---------------------------------------------------------------------- */
  function deepClone(value) {
    if (value === null || typeof value !== 'object') return value;
    if (value instanceof Date) return new Date(value.getTime());
    if (Array.isArray(value)) {
      const arr = new Array(value.length);
      for (let i = 0; i < value.length; i++) {
        arr[i] = deepClone(value[i]);
      }
      return arr;
    }
    const out = {};
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      out[k] = deepClone(value[k]);
    }
    return out;
  }

  function escapeHtml(raw) {
    if (raw === null || raw === undefined) return '';
    return String(raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clampNumber(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function nowIso() {
    return new Date().toISOString();
  }

  let _uidCounter = 0;
  function makeId(prefix) {
    _uidCounter += 1;
    return String(prefix || 'id') + '_' + Date.now().toString(36) + '_' + _uidCounter.toString(36);
  }

  function createMemoryStorage() {
    const store = new Map();
    return {
      getItem: function (key) {
        return store.has(key) ? store.get(key) : null;
      },
      setItem: function (key, value) {
        store.set(String(key), String(value));
      },
      removeItem: function (key) {
        store.delete(String(key));
      },
      clear: function () {
        store.clear();
      }
    };
  }

  const _memoryStorage = createMemoryStorage();
  let _customStorage = null;

  function getStorage() {
    if (_customStorage) return _customStorage;
    try {
      if (globalScope && globalScope.localStorage) {
        return globalScope.localStorage;
      }
    } catch (_) {
      // Fall through to in-memory storage when localStorage is blocked.
    }
    return _memoryStorage;
  }

  function readJson(key, fallback) {
    try {
      const raw = getStorage().getItem(key);
      if (!raw) return deepClone(fallback);
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : deepClone(fallback);
    } catch (_) {
      return deepClone(fallback);
    }
  }

  function writeJson(key, payload) {
    try {
      getStorage().setItem(key, JSON.stringify(payload));
      return true;
    } catch (_) {
      return false;
    }
  }

  function setStorageAdapter(adapter) {
    _customStorage = adapter || null;
  }

  function normalizeLang(lang) {
    if (!lang) return 'hi';
    const l = String(lang).toLowerCase();
    if (l.startsWith('en')) return 'en';
    if (l === 'both' || l === 'bilingual' || l === 'hi-en') return 'both';
    return 'hi';
  }

  function pickLabel(hiText, enText, lang) {
    const mode = normalizeLang(lang);
    if (mode === 'en') return enText;
    if (mode === 'both') return hiText + ' / ' + enText;
    return hiText;
  }

  function sanitizeVisualPatch(patch) {
    if (!patch || typeof patch !== 'object') return {};
    const allowedKeys = Object.keys(DEFAULT_VISUAL_CONFIG);
    const clean = {};
    for (let i = 0; i < allowedKeys.length; i++) {
      const k = allowedKeys[i];
      if (!Object.prototype.hasOwnProperty.call(patch, k)) continue;
      const val = patch[k];
      if (k === 'fontSize') {
        clean[k] = Math.round(clampNumber(val, 8, 24, DEFAULT_VISUAL_CONFIG.fontSize));
      } else if (k === 'zoom') {
        clean[k] = Math.round(clampNumber(val, 0.5, 2.5, DEFAULT_VISUAL_CONFIG.zoom) * 100) / 100;
      } else if (typeof DEFAULT_VISUAL_CONFIG[k] === 'boolean') {
        clean[k] = Boolean(val);
      } else if (typeof DEFAULT_VISUAL_CONFIG[k] === 'string') {
        clean[k] = val === null || val === undefined ? DEFAULT_VISUAL_CONFIG[k] : String(val);
      } else {
        clean[k] = val;
      }
    }
    return clean;
  }

  /* -------------------------------------------------------------------------
   * 2. ChartVisualStore (`localStorage` `tsj.chart.visual.v1`)
   * ---------------------------------------------------------------------- */
  function createChartVisualStore() {
    const EMPTY_STATE = {
      panes: {},        // paneKey -> visualConfig
      histories: {},    // paneKey -> [{ index, timestamp, reason, config }]
      customStyles: {}  // styleName -> { name, config, savedAt }
    };

    // Undo/Redo stacks and autosave status are tracked per paneKey in memory
    const undoStacks = {};     // paneKey -> visualConfig[]
    const redoStacks = {};     // paneKey -> visualConfig[]
    const autosaveByPane = {}; // paneKey -> 'saved' | 'saving' | 'unsaved' | 'failed'
    let lastAutosaveStatus = 'saved';

    function paneKey(slot, panelId) {
      return String(slot == null ? 'default' : slot) + '::' + String(panelId == null ? 'pane' : panelId);
    }

    function loadState() {
      const raw = readJson(STORAGE_KEYS.VISUAL, EMPTY_STATE);
      return {
        panes: raw.panes && typeof raw.panes === 'object' ? raw.panes : {},
        histories: raw.histories && typeof raw.histories === 'object' ? raw.histories : {},
        customStyles: raw.customStyles && typeof raw.customStyles === 'object' ? raw.customStyles : {}
      };
    }

    function saveState(state, keyForStatus) {
      if (keyForStatus) autosaveByPane[keyForStatus] = 'saving';
      lastAutosaveStatus = 'saving';
      const ok = writeJson(STORAGE_KEYS.VISUAL, state);
      const finalStatus = ok ? 'saved' : 'failed';
      if (keyForStatus) autosaveByPane[keyForStatus] = finalStatus;
      lastAutosaveStatus = finalStatus;
      return finalStatus;
    }

    function pushHistoryEntry(state, key, config, reason) {
      if (!Array.isArray(state.histories[key])) {
        state.histories[key] = [];
      }
      const list = state.histories[key];
      list.push({
        index: list.length,
        timestamp: nowIso(),
        reason: reason || 'update',
        config: deepClone(config)
      });
      if (list.length > MAX_HISTORY_DEPTH) {
        const trimmed = list.slice(list.length - MAX_HISTORY_DEPTH);
        for (let i = 0; i < trimmed.length; i++) {
          trimmed[i].index = i;
        }
        state.histories[key] = trimmed;
      }
    }

    function getPaneConfig(slot, panelId, defaults) {
      const state = loadState();
      const key = paneKey(slot, panelId);
      const base = Object.assign(
        {},
        DEFAULT_VISUAL_CONFIG,
        sanitizeVisualPatch(defaults),
        sanitizeVisualPatch(state.panes[key])
      );
      return deepClone(base);
    }

    function updatePaneConfig(slot, panelId, patch, metaReason) {
      const state = loadState();
      const key = paneKey(slot, panelId);
      const prev = Object.assign({}, DEFAULT_VISUAL_CONFIG, sanitizeVisualPatch(state.panes[key]));

      if (!Array.isArray(undoStacks[key])) undoStacks[key] = [];
      undoStacks[key].push(deepClone(prev));
      if (undoStacks[key].length > MAX_HISTORY_DEPTH) {
        undoStacks[key].shift();
      }
      redoStacks[key] = [];

      // Seed initial version snapshot if history is empty
      if (!Array.isArray(state.histories[key]) || state.histories[key].length === 0) {
        pushHistoryEntry(state, key, prev, 'initial');
      }

      const cleanPatch = sanitizeVisualPatch(patch);
      const next = Object.assign({}, prev, cleanPatch);
      state.panes[key] = next;
      pushHistoryEntry(state, key, next, metaReason || 'update');

      autosaveByPane[key] = 'unsaved';
      lastAutosaveStatus = 'unsaved';
      saveState(state, key);

      return deepClone(next);
    }

    function resetPaneConfig(slot, panelId) {
      const state = loadState();
      const key = paneKey(slot, panelId);
      const prev = Object.assign({}, DEFAULT_VISUAL_CONFIG, sanitizeVisualPatch(state.panes[key]));

      if (!Array.isArray(undoStacks[key])) undoStacks[key] = [];
      undoStacks[key].push(deepClone(prev));
      if (undoStacks[key].length > MAX_HISTORY_DEPTH) {
        undoStacks[key].shift();
      }
      redoStacks[key] = [];

      if (!Array.isArray(state.histories[key]) || state.histories[key].length === 0) {
        pushHistoryEntry(state, key, prev, 'initial');
      }

      const resetCfg = deepClone(DEFAULT_VISUAL_CONFIG);
      state.panes[key] = resetCfg;
      pushHistoryEntry(state, key, resetCfg, 'reset');
      saveState(state, key);
      return deepClone(resetCfg);
    }

    function undo(slot, panelId) {
      const key = paneKey(slot, panelId);
      const stack = undoStacks[key];
      if (!Array.isArray(stack) || stack.length === 0) return null;

      const state = loadState();
      const current = Object.assign({}, DEFAULT_VISUAL_CONFIG, sanitizeVisualPatch(state.panes[key]));
      const previous = stack.pop();

      if (!Array.isArray(redoStacks[key])) redoStacks[key] = [];
      redoStacks[key].push(deepClone(current));

      state.panes[key] = deepClone(previous);
      saveState(state, key);
      return deepClone(previous);
    }

    function redo(slot, panelId) {
      const key = paneKey(slot, panelId);
      const stack = redoStacks[key];
      if (!Array.isArray(stack) || stack.length === 0) return null;

      const state = loadState();
      const current = Object.assign({}, DEFAULT_VISUAL_CONFIG, sanitizeVisualPatch(state.panes[key]));
      const next = stack.pop();

      if (!Array.isArray(undoStacks[key])) undoStacks[key] = [];
      undoStacks[key].push(deepClone(current));

      state.panes[key] = deepClone(next);
      saveState(state, key);
      return deepClone(next);
    }

    function getVersionHistory(slot, panelId) {
      const state = loadState();
      const key = paneKey(slot, panelId);
      const list = Array.isArray(state.histories[key]) ? state.histories[key] : [];
      return deepClone(list);
    }

    function restoreVersion(slot, panelId, versionIdx) {
      const state = loadState();
      const key = paneKey(slot, panelId);
      const list = Array.isArray(state.histories[key]) ? state.histories[key] : [];
      const idx = Number(versionIdx);
      if (!Number.isInteger(idx) || idx < 0 || idx >= list.length) {
        return null;
      }

      const current = Object.assign({}, DEFAULT_VISUAL_CONFIG, sanitizeVisualPatch(state.panes[key]));
      if (!Array.isArray(undoStacks[key])) undoStacks[key] = [];
      undoStacks[key].push(deepClone(current));
      redoStacks[key] = [];

      const restored = Object.assign({}, DEFAULT_VISUAL_CONFIG, sanitizeVisualPatch(list[idx].config));
      state.panes[key] = restored;
      pushHistoryEntry(state, key, restored, 'restore_v' + idx);
      saveState(state, key);
      return deepClone(restored);
    }

    function saveCustomStyle(name, config) {
      const trimmed = String(name || '').trim();
      if (!trimmed) {
        throw new Error('Custom style name is required');
      }
      const state = loadState();
      const cleanCfg = Object.assign({}, DEFAULT_VISUAL_CONFIG, sanitizeVisualPatch(config));
      const entry = {
        name: trimmed,
        config: cleanCfg,
        savedAt: nowIso()
      };
      state.customStyles[trimmed] = entry;
      saveState(state, null);
      return deepClone(entry);
    }

    function listCustomStyles() {
      const state = loadState();
      const names = Object.keys(state.customStyles);
      return names.map(function (n) {
        return deepClone(state.customStyles[n]);
      });
    }

    function applyCustomStyle(slot, panelId, styleName) {
      const trimmed = String(styleName || '').trim();
      const state = loadState();
      const entry = state.customStyles[trimmed];
      if (!entry || !entry.config) return null;
      return updatePaneConfig(slot, panelId, entry.config, 'apply_style:' + trimmed);
    }

    function deleteCustomStyle(styleName) {
      const trimmed = String(styleName || '').trim();
      const state = loadState();
      if (!Object.prototype.hasOwnProperty.call(state.customStyles, trimmed)) {
        return false;
      }
      delete state.customStyles[trimmed];
      saveState(state, null);
      return true;
    }

    function getAutosaveStatus(slot, panelId) {
      if (slot === undefined && panelId === undefined) {
        return lastAutosaveStatus;
      }
      const key = paneKey(slot, panelId);
      return autosaveByPane[key] || 'saved';
    }

    function setAutosaveStatus(slot, panelId, status) {
      if (AUTOSAVE_STATUSES.indexOf(status) === -1) return false;
      const key = paneKey(slot, panelId);
      autosaveByPane[key] = status;
      lastAutosaveStatus = status;
      return true;
    }

    function canUndo(slot, panelId) {
      const key = paneKey(slot, panelId);
      return Array.isArray(undoStacks[key]) && undoStacks[key].length > 0;
    }

    function canRedo(slot, panelId) {
      const key = paneKey(slot, panelId);
      return Array.isArray(redoStacks[key]) && redoStacks[key].length > 0;
    }

    function clearMemoryStacks() {
      Object.keys(undoStacks).forEach(function (k) { delete undoStacks[k]; });
      Object.keys(redoStacks).forEach(function (k) { delete redoStacks[k]; });
      Object.keys(autosaveByPane).forEach(function (k) { delete autosaveByPane[k]; });
      lastAutosaveStatus = 'saved';
    }

    const storeApi = {
      STORAGE_KEY: STORAGE_KEYS.VISUAL,
      getPaneConfig,
      updatePaneConfig,
      resetPaneConfig,
      undo,
      redo,
      getVersionHistory,
      restoreVersion,
      saveCustomStyle,
      listCustomStyles,
      applyCustomStyle,
      deleteCustomStyle,
      getAutosaveStatus,
      setAutosaveStatus,
      canUndo,
      canRedo,
      clearMemoryStacks
    };

    Object.defineProperty(storeApi, 'autosaveStatus', {
      enumerable: true,
      configurable: false,
      get: function () {
        return lastAutosaveStatus;
      }
    });

    return storeApi;
  }

  /* -------------------------------------------------------------------------
   * 3. ChartDataOverrideStore (`localStorage` `tsj.chart.overrides.v1`)
   * ---------------------------------------------------------------------- */
  function createChartDataOverrideStore() {
    const EMPTY_STATE = {
      overrides: {}, // chartId -> { "entity.field": OverrideEntry }
      history: {}    // chartId -> AuditHistoryEntry[] (append-only, immutable)
    };

    function loadState() {
      const raw = readJson(STORAGE_KEYS.OVERRIDES, EMPTY_STATE);
      return {
        overrides: raw.overrides && typeof raw.overrides === 'object' ? raw.overrides : {},
        history: raw.history && typeof raw.history === 'object' ? raw.history : {}
      };
    }

    function saveState(state) {
      return writeJson(STORAGE_KEYS.OVERRIDES, state);
    }

    function overrideKey(entity, field) {
      return String(entity).trim() + '.' + String(field).trim();
    }

    function canonicalEntity(entity) {
      const raw = String(entity || '').trim();
      const lower = raw.toLowerCase();
      return ENTITY_ALIASES[lower] || raw;
    }

    function setManualOverride(chartId, payload) {
      const cid = String(chartId || '').trim();
      if (!cid) throw new Error('chartId is required');
      if (!payload || typeof payload !== 'object') throw new Error('override payload is required');

      const entity = String(payload.entity || '').trim();
      const field = String(payload.field || '').trim();
      if (!entity || !field) throw new Error('entity and field are required');

      const state = loadState();
      if (!state.overrides[cid] || typeof state.overrides[cid] !== 'object') {
        state.overrides[cid] = {};
      }
      if (!Array.isArray(state.history[cid])) {
        state.history[cid] = [];
      }

      const key = overrideKey(entity, field);
      const existing = state.overrides[cid][key] || null;
      const timestamp = nowIso();

      // Strictly preserve the original calculated value from first override if not re-supplied
      const preservedOriginal = existing && payload.originalValue === undefined
        ? deepClone(existing.originalValue)
        : deepClone(payload.originalValue);

      const entry = {
        id: makeId('ovr'),
        chartId: cid,
        entity: entity,
        canonicalEntity: canonicalEntity(entity),
        field: field,
        originalValue: preservedOriginal,
        overrideValue: deepClone(payload.overrideValue),
        reason: payload.reason ? String(payload.reason) : '',
        editedBy: payload.editedBy ? String(payload.editedBy) : 'Astrologer',
        timestamp: timestamp,
        overrideBadgeHi: OVERRIDE_BADGES.overrideBadgeHi,
        overrideBadgeEn: OVERRIDE_BADGES.overrideBadgeEn
      };

      state.overrides[cid][key] = entry;

      // Append to immutable audit history
      state.history[cid].push({
        historyId: makeId('hist'),
        action: 'set_override',
        chartId: cid,
        entity: entity,
        field: field,
        originalValue: deepClone(entry.originalValue),
        previousOverrideValue: existing ? deepClone(existing.overrideValue) : undefined,
        overrideValue: deepClone(entry.overrideValue),
        reason: entry.reason,
        editedBy: entry.editedBy,
        timestamp: timestamp
      });

      saveState(state);
      return deepClone(entry);
    }

    function getOverrides(chartId) {
      const cid = String(chartId || '').trim();
      if (!cid) return [];
      const state = loadState();
      const map = state.overrides[cid];
      if (!map || typeof map !== 'object') return [];
      return Object.keys(map).map(function (k) {
        return deepClone(map[k]);
      });
    }

    function getOverridesMap(chartId) {
      const cid = String(chartId || '').trim();
      if (!cid) return {};
      const state = loadState();
      return deepClone(state.overrides[cid] || {});
    }

    function hasOverrides(chartId) {
      return getOverrides(chartId).length > 0;
    }

    function getChangeHistory(chartId) {
      const cid = String(chartId || '').trim();
      if (!cid) return [];
      const state = loadState();
      const list = state.history[cid];
      return Array.isArray(list) ? deepClone(list) : [];
    }

    function clearSingleOverride(chartId, entity, field) {
      const cid = String(chartId || '').trim();
      if (!cid) return false;
      const state = loadState();
      const map = state.overrides[cid];
      const key = overrideKey(entity, field);
      if (!map || !Object.prototype.hasOwnProperty.call(map, key)) {
        return false;
      }

      const removed = map[key];
      delete map[key];

      if (!Array.isArray(state.history[cid])) {
        state.history[cid] = [];
      }
      state.history[cid].push({
        historyId: makeId('hist'),
        action: 'clear_override',
        chartId: cid,
        entity: removed.entity,
        field: removed.field,
        originalValue: deepClone(removed.originalValue),
        previousOverrideValue: deepClone(removed.overrideValue),
        overrideValue: deepClone(removed.originalValue),
        reason: 'Single override cleared',
        editedBy: removed.editedBy || 'Astrologer',
        timestamp: nowIso()
      });

      saveState(state);
      return true;
    }

    function restoreOriginalCalculation(chartId) {
      const cid = String(chartId || '').trim();
      const state = loadState();
      const map = state.overrides[cid] || {};
      const keys = Object.keys(map);
      const revertedSnapshot = keys.map(function (k) { return deepClone(map[k]); });

      state.overrides[cid] = {};

      if (!Array.isArray(state.history[cid])) {
        state.history[cid] = [];
      }
      if (keys.length > 0) {
        state.history[cid].push({
          historyId: makeId('hist'),
          action: 'restore_original',
          chartId: cid,
          revertedCount: keys.length,
          revertedFields: keys.slice(),
          revertedSnapshot: revertedSnapshot,
          reason: 'Restored original calculation',
          timestamp: nowIso()
        });
      }

      saveState(state);
      return {
        chartId: cid,
        revertedCount: keys.length,
        historyLength: state.history[cid].length
      };
    }

    function matchesEntityName(item, entity, canon) {
      if (!item || typeof item !== 'object') return false;
      const candidates = [item.code, item.id, item.name, item.planet, item.key];
      const targetLower = String(entity).toLowerCase();
      const canonLower = String(canon).toLowerCase();
      for (let i = 0; i < candidates.length; i++) {
        if (!candidates[i]) continue;
        const cLower = String(candidates[i]).toLowerCase();
        if (cLower === targetLower || cLower === canonLower) return true;
        if (ENTITY_ALIASES[cLower] && ENTITY_ALIASES[cLower].toLowerCase() === canonLower) return true;
      }
      return false;
    }

    function attachFieldOverrideMeta(targetObj, ovr) {
      if (!targetObj || typeof targetObj !== 'object') return;
      targetObj.isManuallyOverridden = true;
      if (ovr.field === 'sign' && Number.isFinite(Number(ovr.overrideValue))) targetObj.signNum = Number(ovr.overrideValue);
      if (ovr.field === 'degree' && Number.isFinite(Number(ovr.overrideValue))) targetObj.degInSign = Number(ovr.overrideValue);
      targetObj.overrideBadgeHi = OVERRIDE_BADGES.overrideBadgeHi;
      targetObj.overrideBadgeEn = OVERRIDE_BADGES.overrideBadgeEn;
      if (!targetObj.fieldOverrides || typeof targetObj.fieldOverrides !== 'object') {
        targetObj.fieldOverrides = {};
      }
      targetObj.fieldOverrides[ovr.field] = {
        originalValue: deepClone(ovr.originalValue),
        overrideValue: deepClone(ovr.overrideValue),
        reason: ovr.reason,
        editedBy: ovr.editedBy,
        timestamp: ovr.timestamp,
        overrideBadgeHi: OVERRIDE_BADGES.overrideBadgeHi,
        overrideBadgeEn: OVERRIDE_BADGES.overrideBadgeEn
      };
    }

    function applyOverridesToView(calculatedChart, chartId) {
      // Strictly never mutate calculatedChart
      const view = calculatedChart && typeof calculatedChart === 'object'
        ? deepClone(calculatedChart)
        : {};

      const active = getOverrides(chartId);
      if (active.length === 0) {
        view.isManuallyOverridden = false;
        view.manualOverrideCount = 0;
        view.overrideBadgeHi = null;
        view.overrideBadgeEn = null;
        view.manualOverrides = {};
        view.fieldOverrides = {};
        return view;
      }

      view.isManuallyOverridden = true;
      view.manualOverrideCount = active.length;
      view.overrideBadgeHi = OVERRIDE_BADGES.overrideBadgeHi;
      view.overrideBadgeEn = OVERRIDE_BADGES.overrideBadgeEn;
      view.manualOverrides = {};
      view.fieldOverrides = {};
      view._originalValues = {};

      for (let i = 0; i < active.length; i++) {
        const ovr = active[i];
        const key = overrideKey(ovr.entity, ovr.field);
        const canon = canonicalEntity(ovr.entity);

        view.manualOverrides[key] = deepClone(ovr);
        view._originalValues[key] = deepClone(ovr.originalValue);
        view.fieldOverrides[key] = {
          entity: ovr.entity,
          field: ovr.field,
          originalValue: deepClone(ovr.originalValue),
          overrideValue: deepClone(ovr.overrideValue),
          reason: ovr.reason,
          editedBy: ovr.editedBy,
          timestamp: ovr.timestamp,
          overrideBadgeHi: OVERRIDE_BADGES.overrideBadgeHi,
          overrideBadgeEn: OVERRIDE_BADGES.overrideBadgeEn
        };

        let applied = false;

        // 1. Ascendant / Lagna object
        if (canon === 'Asc') {
          if (view.ascendant && typeof view.ascendant === 'object') {
            view.ascendant[ovr.field] = deepClone(ovr.overrideValue);
            attachFieldOverrideMeta(view.ascendant, ovr);
            applied = true;
          }
          if (view.lagna && typeof view.lagna === 'object') {
            view.lagna[ovr.field] = deepClone(ovr.overrideValue);
            attachFieldOverrideMeta(view.lagna, ovr);
            applied = true;
          }
        }

        // 2. Planets array or map
        if (Array.isArray(view.planets)) {
          for (let p = 0; p < view.planets.length; p++) {
            if (matchesEntityName(view.planets[p], ovr.entity, canon)) {
              view.planets[p][ovr.field] = deepClone(ovr.overrideValue);
              attachFieldOverrideMeta(view.planets[p], ovr);
              applied = true;
            }
          }
        } else if (view.planets && typeof view.planets === 'object') {
          const planetKeys = Object.keys(view.planets);
          for (let p = 0; p < planetKeys.length; p++) {
            const pk = planetKeys[p];
            const pkLower = pk.toLowerCase();
            const pkCanon = ENTITY_ALIASES[pkLower] || pk;
            if (pkLower === String(ovr.entity).toLowerCase() || pkCanon === canon) {
              if (view.planets[pk] && typeof view.planets[pk] === 'object') {
                view.planets[pk][ovr.field] = deepClone(ovr.overrideValue);
                attachFieldOverrideMeta(view.planets[pk], ovr);
                applied = true;
              }
            }
          }
        }

        // 3. Houses array or map (e.g., entity = 'House1', 'H1', '1')
        const houseMatch = /^(?:house|bhava|h)[_\s-]?(\d{1,2})$/i.exec(ovr.entity);
        if (houseMatch && view.houses) {
          const hNum = Number(houseMatch[1]);
          if (Array.isArray(view.houses)) {
            const hObj = view.houses.find(function (h) {
              return h && (Number(h.house) === hNum || Number(h.number) === hNum || Number(h.id) === hNum);
            }) || view.houses[hNum - 1];
            if (hObj && typeof hObj === 'object') {
              hObj[ovr.field] = deepClone(ovr.overrideValue);
              attachFieldOverrideMeta(hObj, ovr);
              applied = true;
            }
          } else if (typeof view.houses === 'object') {
            const hObj = view.houses[hNum] || view.houses[String(hNum)] || view.houses[ovr.entity];
            if (hObj && typeof hObj === 'object') {
              hObj[ovr.field] = deepClone(ovr.overrideValue);
              attachFieldOverrideMeta(hObj, ovr);
              applied = true;
            }
          }
        }

        // 4. Direct top-level object match (e.g., meta, panchang, dasha)
        if (!applied && view[ovr.entity] && typeof view[ovr.entity] === 'object') {
          view[ovr.entity][ovr.field] = deepClone(ovr.overrideValue);
          attachFieldOverrideMeta(view[ovr.entity], ovr);
          applied = true;
        }

        // 5. Fallback container so no override is ever silently lost
        if (!applied) {
          if (!view.customOverrides || typeof view.customOverrides !== 'object') {
            view.customOverrides = {};
          }
          if (!view.customOverrides[ovr.entity]) {
            view.customOverrides[ovr.entity] = {};
          }
          view.customOverrides[ovr.entity][ovr.field] = deepClone(ovr.overrideValue);
          attachFieldOverrideMeta(view.customOverrides[ovr.entity], ovr);
        }
      }

      return view;
    }

    return {
      STORAGE_KEY: STORAGE_KEYS.OVERRIDES,
      setManualOverride,
      getOverrides,
      getOverridesMap,
      hasOverrides,
      getChangeHistory,
      clearSingleOverride,
      restoreOriginalCalculation,
      applyOverridesToView
    };
  }

  /* -------------------------------------------------------------------------
   * 4. TableViewStore (`localStorage` `tsj.table.views.v1`)
   * ---------------------------------------------------------------------- */
  function createTableViewStore() {
    const EMPTY_STATE = {
      tables: {},     // tableId -> TableViewConfig
      namedViews: {}  // tableId -> { viewName -> { name, tableId, config, savedAt } }
    };

    function loadState() {
      const raw = readJson(STORAGE_KEYS.TABLE_VIEWS, EMPTY_STATE);
      return {
        tables: raw.tables && typeof raw.tables === 'object' ? raw.tables : {},
        namedViews: raw.namedViews && typeof raw.namedViews === 'object' ? raw.namedViews : {}
      };
    }

    function saveState(state) {
      return writeJson(STORAGE_KEYS.TABLE_VIEWS, state);
    }

    function sanitizeTablePatch(patch) {
      if (!patch || typeof patch !== 'object') return {};
      const out = {};
      if (Array.isArray(patch.hiddenColumns)) {
        out.hiddenColumns = Array.from(new Set(patch.hiddenColumns.map(String)));
      }
      if (Array.isArray(patch.columnOrder)) {
        out.columnOrder = Array.from(new Set(patch.columnOrder.map(String)));
      }
      if (patch.columnWidths && typeof patch.columnWidths === 'object' && !Array.isArray(patch.columnWidths)) {
        const widths = {};
        Object.keys(patch.columnWidths).forEach(function (col) {
          const w = Number(patch.columnWidths[col]);
          if (Number.isFinite(w) && w > 0) {
            widths[String(col)] = Math.round(clampNumber(w, 40, 1200, 120));
          }
        });
        out.columnWidths = widths;
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'sortField')) {
        out.sortField = patch.sortField ? String(patch.sortField) : null;
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'sortDir')) {
        out.sortDir = String(patch.sortDir).toLowerCase() === 'desc' ? 'desc' : 'asc';
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'searchFilter')) {
        out.searchFilter = patch.searchFilter == null ? '' : String(patch.searchFilter);
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'activeViewName')) {
        out.activeViewName = patch.activeViewName ? String(patch.activeViewName) : null;
      }
      return out;
    }

    function getTableView(tableId, defaults) {
      const tid = String(tableId || 'default');
      const state = loadState();
      const base = Object.assign(
        {},
        deepClone(DEFAULT_TABLE_VIEW),
        sanitizeTablePatch(defaults),
        sanitizeTablePatch(state.tables[tid])
      );
      return deepClone(base);
    }

    function updateTableView(tableId, patch) {
      const tid = String(tableId || 'default');
      const state = loadState();
      const prev = getTableView(tid);
      const clean = sanitizeTablePatch(patch);
      const next = Object.assign({}, prev, clean);
      // Merge columnWidths incrementally rather than wiping untouched columns unless explicitly replaced
      if (clean.columnWidths && prev.columnWidths) {
        next.columnWidths = Object.assign({}, prev.columnWidths, clean.columnWidths);
      }
      state.tables[tid] = next;
      saveState(state);
      return deepClone(next);
    }

    function saveNamedTableView(tableId, viewName, configOverride) {
      const tid = String(tableId || 'default');
      const vName = String(viewName || '').trim();
      if (!vName) throw new Error('Table view name is required');

      const state = loadState();
      if (!state.namedViews[tid] || typeof state.namedViews[tid] !== 'object') {
        state.namedViews[tid] = {};
      }

      const currentCfg = configOverride
        ? Object.assign({}, deepClone(DEFAULT_TABLE_VIEW), sanitizeTablePatch(configOverride))
        : getTableView(tid);
      currentCfg.activeViewName = vName;

      const record = {
        name: vName,
        tableId: tid,
        config: currentCfg,
        savedAt: nowIso()
      };
      state.namedViews[tid][vName] = record;
      state.tables[tid] = deepClone(currentCfg);
      saveState(state);
      return deepClone(record);
    }

    function listNamedTableViews(tableId) {
      const state = loadState();
      if (tableId !== undefined && tableId !== null) {
        const tid = String(tableId);
        const map = state.namedViews[tid] || {};
        return Object.keys(map).map(function (k) {
          return deepClone(map[k]);
        });
      }
      const all = [];
      Object.keys(state.namedViews).forEach(function (tid) {
        const map = state.namedViews[tid] || {};
        Object.keys(map).forEach(function (k) {
          all.push(deepClone(map[k]));
        });
      });
      return all;
    }

    function applyNamedTableView(tableId, viewName) {
      const tid = String(tableId || 'default');
      const vName = String(viewName || '').trim();
      const state = loadState();
      const rec = state.namedViews[tid] && state.namedViews[tid][vName];
      if (!rec) return null;
      const applied = Object.assign({}, deepClone(rec.config), { activeViewName: vName });
      state.tables[tid] = applied;
      saveState(state);
      return deepClone(applied);
    }

    function deleteNamedTableView(tableId, viewName) {
      const tid = String(tableId || 'default');
      const vName = String(viewName || '').trim();
      const state = loadState();
      if (!state.namedViews[tid] || !Object.prototype.hasOwnProperty.call(state.namedViews[tid], vName)) {
        return false;
      }
      delete state.namedViews[tid][vName];
      saveState(state);
      return true;
    }

    function resetTableView(tableId) {
      const tid = String(tableId || 'default');
      const state = loadState();
      const resetCfg = deepClone(DEFAULT_TABLE_VIEW);
      state.tables[tid] = resetCfg;
      saveState(state);
      return deepClone(resetCfg);
    }

    function toggleColumnVisibility(tableId, colKey) {
      const current = getTableView(tableId);
      const col = String(colKey);
      const idx = current.hiddenColumns.indexOf(col);
      if (idx === -1) {
        current.hiddenColumns.push(col);
      } else {
        current.hiddenColumns.splice(idx, 1);
      }
      return updateTableView(tableId, { hiddenColumns: current.hiddenColumns });
    }

    function reorderColumns(tableId, columnOrder) {
      return updateTableView(tableId, { columnOrder: Array.isArray(columnOrder) ? columnOrder : [] });
    }

    function setColumnWidth(tableId, colKey, widthPx) {
      const patch = { columnWidths: {} };
      patch.columnWidths[String(colKey)] = widthPx;
      return updateTableView(tableId, patch);
    }

    return {
      STORAGE_KEY: STORAGE_KEYS.TABLE_VIEWS,
      getTableView,
      updateTableView,
      saveNamedTableView,
      listNamedTableViews,
      applyNamedTableView,
      deleteNamedTableView,
      resetTableView,
      toggleColumnVisibility,
      reorderColumns,
      setColumnWidth
    };
  }

  const ChartVisualStore = createChartVisualStore();
  const ChartDataOverrideStore = createChartDataOverrideStore();
  const TableViewStore = createTableViewStore();

  /* -------------------------------------------------------------------------
   * 5. Clean HTML Renderers
   * ---------------------------------------------------------------------- */
  function renderPaneEditToolbar(panel, visualCfg, lang) {
    const p = panel && typeof panel === 'object' ? panel : {};
    const cfg = Object.assign({}, DEFAULT_VISUAL_CONFIG, sanitizeVisualPatch(visualCfg));
    const panelId = escapeHtml(p.id || p.panelId || 'pane_1');
    const slot = escapeHtml(p.slot != null ? p.slot : '');
    const zoomPct = Math.round(cfg.zoom * 100);
    const fsActive = cfg.fullScreen ? ' is-active' : '';

    const lblEdit = escapeHtml(pickLabel('संपादित करें', 'Edit', lang));
    const lblZoomOut = escapeHtml(pickLabel('ज़ूम कम करें', 'Zoom Out', lang));
    const lblZoomIn = escapeHtml(pickLabel('ज़ूम बढ़ाएँ', 'Zoom In', lang));
    const lblFullscreen = escapeHtml(pickLabel('पूर्ण स्क्रीन', 'Fullscreen', lang));
    const lblDuplicate = escapeHtml(pickLabel('प्रतिलिपि बनाएँ', 'Duplicate', lang));
    const lblReplace = escapeHtml(pickLabel('पैनल बदलें', 'Replace', lang));
    const lblReset = escapeHtml(pickLabel('रीसेट करें', 'Reset', lang));

    return (
      '<div class="tsj-pane-toolbar" role="toolbar" data-panel-id="' + panelId + '" data-slot="' + slot + '" aria-label="' + escapeHtml(pickLabel('चार्ट संपादन टूलबार', 'Chart Edit Toolbar', lang)) + '">' +
        '<button type="button" class="tsj-tb-btn tsj-tb-edit" data-tsj-action="edit" data-panel-id="' + panelId + '" title="' + lblEdit + '" aria-label="' + lblEdit + '">✏️ <span class="tsj-tb-label">' + lblEdit + '</span></button>' +
        '<span class="tsj-tb-zoom-group" role="group" aria-label="' + escapeHtml(pickLabel('ज़ूम नियंत्रण', 'Zoom Controls', lang)) + '">' +
          '<button type="button" class="tsj-tb-btn tsj-tb-zoom-out" data-tsj-action="zoom-out" data-panel-id="' + panelId + '" title="' + lblZoomOut + '" aria-label="' + lblZoomOut + '">🔍-</button>' +
          '<span class="tsj-tb-zoom-readout" data-tsj-zoom-value="' + zoomPct + '">' + zoomPct + '%</span>' +
          '<button type="button" class="tsj-tb-btn tsj-tb-zoom-in" data-tsj-action="zoom-in" data-panel-id="' + panelId + '" title="' + lblZoomIn + '" aria-label="' + lblZoomIn + '">🔍+</button>' +
        '</span>' +
        '<button type="button" class="tsj-tb-btn tsj-tb-fullscreen' + fsActive + '" data-tsj-action="fullscreen" data-panel-id="' + panelId + '" aria-pressed="' + (cfg.fullScreen ? 'true' : 'false') + '" title="' + lblFullscreen + '" aria-label="' + lblFullscreen + '">⛶</button>' +
        '<button type="button" class="tsj-tb-btn tsj-tb-duplicate" data-tsj-action="duplicate" data-panel-id="' + panelId + '" title="' + lblDuplicate + '" aria-label="' + lblDuplicate + '">⧉</button>' +
        '<button type="button" class="tsj-tb-btn tsj-tb-replace" data-tsj-action="replace" data-panel-id="' + panelId + '" title="' + lblReplace + '" aria-label="' + lblReplace + '">⇄</button>' +
        '<button type="button" class="tsj-tb-btn tsj-tb-reset" data-tsj-action="reset" data-panel-id="' + panelId + '" title="' + lblReset + '" aria-label="' + lblReset + '">↺</button>' +
      '</div>'
    );
  }

  function extractChartEntityRows(chart) {
    const rows = [];
    const seen = new Set();

    function addRow(code, labelEn, labelHi, dataObj) {
      const canon = ENTITY_ALIASES[String(code).toLowerCase()] || code;
      if (seen.has(canon)) return;
      seen.add(canon);
      const d = dataObj && typeof dataObj === 'object' ? dataObj : {};
      rows.push({
        code: canon,
        en: labelEn || canon,
        hi: labelHi || canon,
        sign: d.sign != null ? d.sign : (d.rashi != null ? d.rashi : ''),
        degree: d.degree != null ? d.degree : (d.deg != null ? d.deg : ''),
        house: d.house != null ? d.house : (d.bhava != null ? d.bhava : ''),
        nakshatra: d.nakshatra || '',
        retrograde: Boolean(d.retrograde || d.isRetrograde),
        combust: Boolean(d.combust || d.isCombust)
      });
    }

    if (chart && typeof chart === 'object') {
      if (chart.ascendant || chart.lagna) {
        addRow('Asc', 'Ascendant (Lagna)', 'लग्न', chart.ascendant || chart.lagna);
      }
      if (Array.isArray(chart.planets)) {
        chart.planets.forEach(function (pl) {
          if (!pl || typeof pl !== 'object') return;
          const code = pl.code || pl.id || pl.name || pl.planet;
          if (!code) return;
          const def = DEFAULT_ENTITIES.find(function (e) {
            return e.code === (ENTITY_ALIASES[String(code).toLowerCase()] || code);
          });
          addRow(code, def ? def.en : code, def ? def.hi : code, pl);
        });
      } else if (chart.planets && typeof chart.planets === 'object') {
        Object.keys(chart.planets).forEach(function (k) {
          const def = DEFAULT_ENTITIES.find(function (e) {
            return e.code === (ENTITY_ALIASES[String(k).toLowerCase()] || k);
          });
          addRow(k, def ? def.en : k, def ? def.hi : k, chart.planets[k]);
        });
      }
    }

    // Ensure standard 10 entities (Asc + 9 Grahas) are always selectable in the modal
    DEFAULT_ENTITIES.forEach(function (ent) {
      addRow(ent.code, ent.en, ent.hi, {});
    });

    return rows;
  }

  function renderCheckboxField(name, hiLabel, enLabel, checked, lang) {
    return (
      '<label class="tsj-ed-check">' +
        '<input type="checkbox" name="' + escapeHtml(name) + '" data-visual-field="' + escapeHtml(name) + '"' + (checked ? ' checked' : '') + ' /> ' +
        '<span>' + escapeHtml(pickLabel(hiLabel, enLabel, lang)) + '</span>' +
      '</label>'
    );
  }

  function renderChartEditorModal(slot, panel, chart, lang) {
    const p = panel && typeof panel === 'object' ? panel : {};
    const panelId = p.id || p.panelId || 'pane_1';
    const slotKey = slot != null ? String(slot) : '1';
    const chartId = (chart && (chart.id || chart.chartId)) ? String(chart.id || chart.chartId) : ('chart_' + slotKey + '_' + panelId);

    const visualCfg = ChartVisualStore.getPaneConfig(slotKey, panelId, p.visualConfig || p.defaults);
    const autosave = ChartVisualStore.getAutosaveStatus(slotKey, panelId);
    const canUndoFlag = ChartVisualStore.canUndo(slotKey, panelId);
    const canRedoFlag = ChartVisualStore.canRedo(slotKey, panelId);
    const versions = ChartVisualStore.getVersionHistory(slotKey, panelId);
    const customStyles = ChartVisualStore.listCustomStyles();

    const activeOverrides = ChartDataOverrideStore.getOverrides(chartId);
    const changeHistory = ChartDataOverrideStore.getChangeHistory(chartId);
    const entityRows = extractChartEntityRows(chart);

    const statusLabels = {
      saved: pickLabel('सहेजा गया', 'Saved', lang),
      saving: pickLabel('सहेजा जा रहा है...', 'Saving...', lang),
      unsaved: pickLabel('असहेजा', 'Unsaved', lang),
      failed: pickLabel('सहेजना विफल', 'Save Failed', lang)
    };

    const chartTypeOptions = CHART_TYPES.map(function (ct) {
      const sel = ct.code === visualCfg.chartType ? ' selected' : '';
      return '<option value="' + escapeHtml(ct.code) + '"' + sel + '>' + escapeHtml(pickLabel(ct.hi, ct.en, lang)) + '</option>';
    }).join('');

    const chartStyleOptions = CHART_STYLES.map(function (st) {
      const sel = st.code === visualCfg.chartStyle ? ' selected' : '';
      return '<option value="' + escapeHtml(st.code) + '"' + sel + '>' + escapeHtml(pickLabel(st.hi, st.en, lang)) + '</option>';
    }).join('');

    const borderStyleOptions = BORDER_STYLES.map(function (bs) {
      const sel = bs.code === visualCfg.borderStyle ? ' selected' : '';
      return '<option value="' + escapeHtml(bs.code) + '"' + sel + '>' + escapeHtml(pickLabel(bs.hi, bs.en, lang)) + '</option>';
    }).join('');

    const fontOptions = FONT_FAMILIES.map(function (ff) {
      const sel = ff.code === visualCfg.fontFamily ? ' selected' : '';
      return '<option value="' + escapeHtml(ff.code) + '"' + sel + '>' + escapeHtml(pickLabel(ff.hi, ff.en, lang)) + '</option>';
    }).join('');

    const customStyleHtml = customStyles.length === 0
      ? '<span class="tsj-ed-muted">' + escapeHtml(pickLabel('कोई सहेजी गई शैली नहीं', 'No saved custom styles', lang)) + '</span>'
      : customStyles.map(function (st) {
          const safeName = escapeHtml(st.name);
          return (
            '<div class="tsj-ed-style-chip" data-style-name="' + safeName + '">' +
              '<span>' + safeName + '</span>' +
              '<button type="button" data-tsj-action="apply-style" data-style-name="' + safeName + '">' + escapeHtml(pickLabel('लागू करें', 'Apply', lang)) + '</button>' +
              '<button type="button" data-tsj-action="delete-style" data-style-name="' + safeName + '" aria-label="Delete">✕</button>' +
            '</div>'
          );
        }).join('');

    const versionHtml = versions.length === 0
      ? '<span class="tsj-ed-muted">' + escapeHtml(pickLabel('अभी कोई संस्करण इतिहास नहीं', 'No version history yet', lang)) + '</span>'
      : versions.slice(-8).reverse().map(function (v) {
          return (
            '<div class="tsj-ed-version-row" data-version-idx="' + v.index + '">' +
              '<span>v' + v.index + ' — ' + escapeHtml(v.reason) + ' (' + escapeHtml(v.timestamp) + ')</span>' +
              '<button type="button" data-tsj-action="restore-version" data-version-idx="' + v.index + '">' + escapeHtml(pickLabel('पुनर्स्थापित करें', 'Restore', lang)) + '</button>' +
            '</div>'
          );
        }).join('');

    const entitySelectOptions = entityRows.map(function (r) {
      return '<option value="' + escapeHtml(r.code) + '">' + escapeHtml(pickLabel(r.hi, r.en, lang)) + ' (' + escapeHtml(r.code) + ')</option>';
    }).join('');

    const fieldSelectOptions = OVERRIDE_FIELDS.map(function (f) {
      return '<option value="' + escapeHtml(f.code) + '">' + escapeHtml(pickLabel(f.hi, f.en, lang)) + '</option>';
    }).join('');

    const activeOverrideRowsHtml = activeOverrides.length === 0
      ? '<tr><td colspan="6" class="tsj-ed-muted">' + escapeHtml(pickLabel('कोई हस्तलिखित संशोधन सक्रिय नहीं है — मूल गणना प्रदर्शित हो रही है।', 'No active manual overrides — displaying original calculation.', lang)) + '</td></tr>'
      : activeOverrides.map(function (o) {
          return (
            '<tr data-override-entity="' + escapeHtml(o.entity) + '" data-override-field="' + escapeHtml(o.field) + '">' +
              '<td>' + escapeHtml(o.entity) + '</td>' +
              '<td>' + escapeHtml(o.field) + '</td>' +
              '<td>' + escapeHtml(o.originalValue) + '</td>' +
              '<td><strong>' + escapeHtml(o.overrideValue) + '</strong> <span class="tsj-override-badge">' + escapeHtml(pickLabel(o.overrideBadgeHi, o.overrideBadgeEn, lang)) + '</span></td>' +
              '<td>' + escapeHtml(o.reason || '—') + '</td>' +
              '<td><button type="button" data-tsj-action="clear-override" data-entity="' + escapeHtml(o.entity) + '" data-field="' + escapeHtml(o.field) + '">' + escapeHtml(pickLabel('हटाएँ', 'Clear', lang)) + '</button></td>' +
            '</tr>'
          );
        }).join('');

    const historyRowsHtml = changeHistory.length === 0
      ? '<tr><td colspan="5" class="tsj-ed-muted">' + escapeHtml(pickLabel('कोई ऑडिट इतिहास नहीं', 'No audit history yet', lang)) + '</td></tr>'
      : changeHistory.slice(-10).reverse().map(function (h) {
          return (
            '<tr>' +
              '<td>' + escapeHtml(h.timestamp) + '</td>' +
              '<td>' + escapeHtml(h.action) + '</td>' +
              '<td>' + escapeHtml(h.entity ? (h.entity + '.' + h.field) : (h.revertedCount + ' fields')) + '</td>' +
              '<td>' + escapeHtml(h.originalValue !== undefined ? (String(h.originalValue) + ' → ' + String(h.overrideValue)) : (h.reason || '')) + '</td>' +
              '<td>' + escapeHtml(h.editedBy || '—') + '</td>' +
            '</tr>'
          );
        }).join('');

    const overrideCountBadge = activeOverrides.length > 0
      ? ' <span class="tsj-override-badge">' + escapeHtml(pickLabel(OVERRIDE_BADGES.overrideBadgeHi, OVERRIDE_BADGES.overrideBadgeEn, lang)) + ' (' + activeOverrides.length + ')</span>'
      : '';

    return (
      '<div class="tsj-chart-editor-modal" role="dialog" aria-modal="true" data-slot="' + escapeHtml(slotKey) + '" data-panel-id="' + escapeHtml(panelId) + '" data-chart-id="' + escapeHtml(chartId) + '">' +
        '<header class="tsj-ed-header">' +
          '<div class="tsj-ed-title-wrap">' +
            '<h2 class="tsj-ed-title">' + escapeHtml(pickLabel('चार्ट संपादक व हस्तलिखित संशोधन', 'Chart Editor & Manual Override', lang)) + overrideCountBadge + '</h2>' +
            '<span class="tsj-ed-autosave" data-autosave-status="' + escapeHtml(autosave) + '">' + escapeHtml(statusLabels[autosave] || autosave) + '</span>' +
          '</div>' +
          '<div class="tsj-ed-header-actions">' +
            '<button type="button" data-tsj-action="undo"' + (canUndoFlag ? '' : ' disabled') + '>' + escapeHtml(pickLabel('पूर्ववत (Undo)', 'Undo', lang)) + '</button>' +
            '<button type="button" data-tsj-action="redo"' + (canRedoFlag ? '' : ' disabled') + '>' + escapeHtml(pickLabel('पुनः करें (Redo)', 'Redo', lang)) + '</button>' +
            '<button type="button" data-tsj-action="reset-visual">' + escapeHtml(pickLabel('डिफ़ॉल्ट रीसेट', 'Reset Default', lang)) + '</button>' +
            '<button type="button" data-tsj-action="close-modal" aria-label="Close">✕</button>' +
          '</div>' +
        '</header>' +

        '<nav class="tsj-ed-tabs" role="tablist">' +
          '<button type="button" role="tab" class="tsj-ed-tab is-active" aria-selected="true" data-tsj-tab="visual">' + escapeHtml(pickLabel('दृश्य संपादन', 'Visual Editing', lang)) + '</button>' +
          '<button type="button" role="tab" class="tsj-ed-tab" aria-selected="false" data-tsj-tab="override">' + escapeHtml(pickLabel('ज्योतिषीय डेटा / हस्तलिखित संशोधन', 'Astrological Data & Manual Override', lang)) + '</button>' +
        '</nav>' +

        '<section class="tsj-ed-panel tsj-ed-panel-visual" role="tabpanel" data-tsj-tabpanel="visual">' +
          '<form class="tsj-ed-visual-form" data-tsj-form="visual">' +
            '<div class="tsj-ed-grid">' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('शीर्षक', 'Chart Title', lang)) + '</span>' +
                '<input type="text" name="title" data-visual-field="title" value="' + escapeHtml(visualCfg.title) + '" placeholder="' + escapeHtml(pickLabel('कस्टम शीर्षक लिखें', 'Enter custom title', lang)) + '" />' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('चार्ट प्रकार (वर्ग)', 'Chart Type (Varga)', lang)) + '</span>' +
                '<select name="chartType" data-visual-field="chartType">' + chartTypeOptions + '</select>' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('कुण्डली शैली', 'Chart Style', lang)) + '</span>' +
                '<select name="chartStyle" data-visual-field="chartStyle">' + chartStyleOptions + '</select>' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('किनारी शैली', 'Border Style', lang)) + '</span>' +
                '<select name="borderStyle" data-visual-field="borderStyle">' + borderStyleOptions + '</select>' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('मुख्य रंग', 'Accent Color', lang)) + '</span>' +
                '<input type="color" name="accentColor" data-visual-field="accentColor" value="' + escapeHtml(visualCfg.accentColor) + '" />' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('पृष्ठभूमि रंग', 'Background Color', lang)) + '</span>' +
                '<input type="color" name="bgColor" data-visual-field="bgColor" value="' + escapeHtml(visualCfg.bgColor) + '" />' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('फ़ॉन्ट परिवार', 'Font Family', lang)) + '</span>' +
                '<select name="fontFamily" data-visual-field="fontFamily">' + fontOptions + '</select>' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('फ़ॉन्ट आकार (px)', 'Font Size (px)', lang)) + '</span>' +
                '<input type="number" name="fontSize" data-visual-field="fontSize" min="8" max="24" step="1" value="' + escapeHtml(visualCfg.fontSize) + '" />' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('ज़ूम स्तर', 'Zoom Level', lang)) + ' (' + Math.round(visualCfg.zoom * 100) + '%)</span>' +
                '<input type="range" name="zoom" data-visual-field="zoom" min="0.5" max="2.5" step="0.05" value="' + escapeHtml(visualCfg.zoom) + '" />' +
              '</label>' +
            '</div>' +

            '<fieldset class="tsj-ed-toggles">' +
              '<legend>' + escapeHtml(pickLabel('प्रदर्शन विकल्प', 'Display Toggles', lang)) + '</legend>' +
              renderCheckboxField('showLabels', 'ग्रह नाम दिखाएँ', 'Show Labels', visualCfg.showLabels, lang) +
              renderCheckboxField('showSymbols', 'ग्रह प्रतीक दिखाएँ', 'Show Symbols', visualCfg.showSymbols, lang) +
              renderCheckboxField('showDegrees', 'अंश (Degrees) दिखाएँ', 'Show Degrees', visualCfg.showDegrees, lang) +
              renderCheckboxField('showNakshatra', 'नक्षत्र दिखाएँ', 'Show Nakshatra', visualCfg.showNakshatra, lang) +
              renderCheckboxField('showPada', 'नक्षत्र पाद दिखाएँ', 'Show Pada', visualCfg.showPada, lang) +
              renderCheckboxField('showAspects', 'दृष्टि (Aspects) दिखाएँ', 'Show Aspects', visualCfg.showAspects, lang) +
              renderCheckboxField('showHouseNumbers', 'भाव संख्या दिखाएँ', 'Show House Numbers', visualCfg.showHouseNumbers, lang) +
              renderCheckboxField('showRashiNames', 'राशि नाम दिखाएँ', 'Show Rashi Names', visualCfg.showRashiNames, lang) +
              renderCheckboxField('showRetrograde', 'वक्री (R) चिह्न', 'Show Retrograde (R)', visualCfg.showRetrograde, lang) +
              renderCheckboxField('showCombustion', 'अस्त (C) चिह्न', 'Show Combustion (C)', visualCfg.showCombustion, lang) +
              renderCheckboxField('showExtraInfo', 'अतिरिक्त विवरण', 'Show Extra Info', visualCfg.showExtraInfo, lang) +
              renderCheckboxField('fitToPane', 'पैनल में फ़िट करें', 'Fit to Pane', visualCfg.fitToPane, lang) +
              renderCheckboxField('fullScreen', 'पूर्ण स्क्रीन', 'Full Screen', visualCfg.fullScreen, lang) +
            '</fieldset>' +
          '</form>' +

          '<div class="tsj-ed-subsection tsj-ed-custom-styles">' +
            '<h3>' + escapeHtml(pickLabel('कस्टम शैलियाँ (Presets)', 'Custom Styles', lang)) + '</h3>' +
            '<div class="tsj-ed-style-save-row">' +
              '<input type="text" name="customStyleName" data-tsj-input="style-name" placeholder="' + escapeHtml(pickLabel('नई शैली का नाम', 'New style name', lang)) + '" />' +
              '<button type="button" data-tsj-action="save-style">' + escapeHtml(pickLabel('शैली सहेजें', 'Save Custom Style', lang)) + '</button>' +
            '</div>' +
            '<div class="tsj-ed-style-list">' + customStyleHtml + '</div>' +
          '</div>' +

          '<div class="tsj-ed-subsection tsj-ed-versions">' +
            '<h3>' + escapeHtml(pickLabel('संस्करण इतिहास', 'Version History', lang)) + '</h3>' +
            '<div class="tsj-ed-version-list">' + versionHtml + '</div>' +
          '</div>' +
        '</section>' +

        '<section class="tsj-ed-panel tsj-ed-panel-override" role="tabpanel" data-tsj-tabpanel="override" hidden>' +
          '<div class="tsj-ed-notice">' +
            escapeHtml(pickLabel(
              'मूल खगोलीय गणना सुरक्षित रहती है। हस्तलिखित संशोधन अलग से सहेजे जाते हैं और कभी भी मूल गणना पर लौटाए जा सकते हैं।',
              'Original astronomical calculations are never modified. Manual overrides are stored separately with a full audit log and can be reverted anytime.',
              lang
            )) +
          '</div>' +

          '<form class="tsj-ed-override-form" data-tsj-form="override">' +
            '<div class="tsj-ed-grid">' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('ग्रह / लग्न', 'Planet / Entity', lang)) + '</span>' +
                '<select name="entity" data-override-input="entity">' + entitySelectOptions + '</select>' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('फ़ील्ड', 'Field', lang)) + '</span>' +
                '<select name="field" data-override-input="field">' + fieldSelectOptions + '</select>' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('नया हस्तलिखित मान', 'Manual Override Value', lang)) + '</span>' +
                '<input type="text" name="overrideValue" data-override-input="overrideValue" required placeholder="' + escapeHtml(pickLabel('नया मान दर्ज करें', 'Enter override value', lang)) + '" />' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('संशोधन का कारण', 'Reason', lang)) + '</span>' +
                '<input type="text" name="reason" data-override-input="reason" placeholder="' + escapeHtml(pickLabel('उदा. जन्म समय सुधार (BTR)', 'e.g. Birth Time Rectification', lang)) + '" />' +
              '</label>' +
              '<label class="tsj-ed-field">' +
                '<span>' + escapeHtml(pickLabel('संपादक का नाम', 'Edited By', lang)) + '</span>' +
                '<input type="text" name="editedBy" data-override-input="editedBy" value="Pt. Ankit Sharma" />' +
              '</label>' +
            '</div>' +
            '<div class="tsj-ed-override-actions">' +
              '<button type="submit" data-tsj-action="apply-override">' + escapeHtml(pickLabel('हस्तलिखित संशोधन लागू करें', 'Apply Manual Override', lang)) + '</button>' +
              '<button type="button" data-tsj-action="restore-original">' + escapeHtml(pickLabel('मूल गणना पुनर्स्थापित करें', 'Restore Original Calculation', lang)) + '</button>' +
            '</div>' +
          '</form>' +

          '<div class="tsj-ed-subsection">' +
            '<h3>' + escapeHtml(pickLabel('सक्रिय हस्तलिखित संशोधन', 'Active Manual Overrides', lang)) + '</h3>' +
            '<table class="tsj-ed-table">' +
              '<thead><tr>' +
                '<th>' + escapeHtml(pickLabel('ग्रह', 'Entity', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('फ़ील्ड', 'Field', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('मूल मान', 'Original', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('संशोधित मान', 'Override', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('कारण', 'Reason', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('क्रिया', 'Action', lang)) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + activeOverrideRowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +

          '<div class="tsj-ed-subsection">' +
            '<h3>' + escapeHtml(pickLabel('अपरिवर्तनीय परिवर्तन इतिहास (Audit Log)', 'Immutable Change History', lang)) + '</h3>' +
            '<table class="tsj-ed-table tsj-ed-history-table">' +
              '<thead><tr>' +
                '<th>' + escapeHtml(pickLabel('समय', 'Timestamp', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('क्रिया', 'Action', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('लक्ष्य', 'Target', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('विवरण', 'Details', lang)) + '</th>' +
                '<th>' + escapeHtml(pickLabel('संपादक', 'Edited By', lang)) + '</th>' +
              '</tr></thead>' +
              '<tbody>' + historyRowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>' +
      '</div>'
    );
  }

  /* -------------------------------------------------------------------------
   * 6. Public UMD API Export
   * ---------------------------------------------------------------------- */
  const api = {
    VERSION,
    STORAGE_KEYS,
    AUTOSAVE_STATUSES,
    DEFAULT_VISUAL_CONFIG,
    DEFAULT_TABLE_VIEW,
    OVERRIDE_BADGES,
    CHART_TYPES,
    CHART_STYLES,
    BORDER_STYLES,
    FONT_FAMILIES,
    DEFAULT_ENTITIES,
    OVERRIDE_FIELDS,

    ChartVisualStore,
    ChartDataOverrideStore,
    TableViewStore,

    renderPaneEditToolbar,
    renderChartEditorModal,

    setStorageAdapter
  };

  return api;
});
