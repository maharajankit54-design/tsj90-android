'use strict';
/**
 * Shreeji Jyotish Kendra — Parashara's Light 9.0 Mode Integration
 * Agent 1: Principal Architect & Dual-Workspace Core State
 *
 * Production-ready Browser + Node UMD module exposing `window.Pl9CoreState`
 * and `module.exports`.
 *
 * Features:
 *  1. Dual-Workspace Mode Switcher ('shreeji' | 'pl9', localStorage `sjk.dualmode.active.v1`)
 *     with strict state separation between Shreeji Mode and PL 9.0 Mode while sharing
 *     the active client/chart ID.
 *  2. PL 9.0 Presentation Preferences (theme, chartStyle, fontScale 0.85..1.35,
 *     pastelBg, doubleBorders, showDegrees, useGlyphs, homeWorksheetSlot,
 *     activeWorksheetSlot, activeCategory).
 *  3. Recent Charts Store (strictly last 7 opened charts in PL 9.0 mode).
 *  4. Unlimited Client Events & Notes Overlay (per chartId).
 *  5. Bidirectional Sync Bus (`syncState` + `setSyncContext` + `resetChartContext` + pub/sub).
 *  6. Keyboard Shortcut Registry (`SHORTCUTS` + `matchShortcut(event)`).
 *
 * Strictly zero edits to protected engine files.
 */
(function initPl9CoreStateUMD(root, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') {
    const api = factory(root);
    module.exports = api;
    if (typeof root !== 'undefined' && root) {
      root.Pl9CoreState = api;
    }
  } else if (typeof define === 'function' && define.amd) {
    define([], function () {
      const api = factory(root);
      if (typeof root !== 'undefined' && root) {
        root.Pl9CoreState = api;
      }
      return api;
    });
  } else {
    const target = root || (typeof window !== 'undefined' ? window : globalThis);
    target.Pl9CoreState = factory(target);
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function createPl9CoreState(globalScope) {

  /* -------------------------------------------------------------------------
   * 0. Constants & Immutable Defaults
   * ---------------------------------------------------------------------- */
  const VERSION = '1.0.0';

  const STORAGE_KEYS = Object.freeze({
    WORKSPACE_MODE: 'sjk.dualmode.active.v1',
    SHARED_CHART: 'sjk.dualmode.sharedChart.v1',
    SHREEJI_STATE: 'sjk.shreeji.workspace.state.v1',
    PL9_STATE: 'sjk.pl9.workspace.state.v1',
    PL9_PREFS: 'sjk.pl9.prefs.v1',
    PL9_RECENT_CHARTS: 'sjk.pl9.recentCharts.v1',
    PL9_EVENTS: 'sjk.pl9.events.v1',
    PL9_NOTES: 'sjk.pl9.notes.v1'
  });

  const VALID_WORKSPACE_MODES = Object.freeze(['shreeji', 'pl9']);
  const VALID_THEMES = Object.freeze(['classic-light', 'neutral-pro', 'high-contrast']);
  const VALID_CHART_STYLES = Object.freeze(['north', 'south', 'western']);
  const FONT_SCALE_MIN = 0.85;
  const FONT_SCALE_MAX = 1.35;
  const RECENT_CHARTS_LIMIT = 7;

  const DEFAULT_PREFS = Object.freeze({
    theme: 'classic-light',
    chartStyle: 'north',
    fontScale: 1.0,
    pastelBg: true,
    doubleBorders: true,
    showDegrees: true,
    useGlyphs: false,
    homeWorksheetSlot: 1,
    activeWorksheetSlot: 1,
    activeCategory: 'worksheets'
  });

  const DEFAULT_SYNC_STATE = Object.freeze({
    selectedDate: null,
    selectedDashaPeriod: null,
    rotatedHouse: 1,
    rotatedSign: null,
    compareChartId: null,
    prashnaChart: null,
    relocationCtx: null,
    btrOffsetMin: 0
  });

  const SYNC_KEYS = Object.freeze(Object.keys(DEFAULT_SYNC_STATE));

  /* -------------------------------------------------------------------------
   * 1. Deep Clone & Safe Storage Adapter
   * ---------------------------------------------------------------------- */
  function deepClone(val) {
    if (val === null || typeof val !== 'object') return val;
    if (val instanceof Date) return new Date(val.getTime());
    if (Array.isArray(val)) return val.map(deepClone);
    const out = {};
    const keys = Object.keys(val);
    for (let i = 0; i < keys.length; i++) {
      out[keys[i]] = deepClone(val[keys[i]]);
    }
    return out;
  }

  function makeMemoryStorage() {
    const map = Object.create(null);
    return {
      getItem(k) { return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : null; },
      setItem(k, v) { map[String(k)] = String(v); },
      removeItem(k) { delete map[String(k)]; },
      clear() { Object.keys(map).forEach((k) => { delete map[k]; }); }
    };
  }

  const fallbackMemoryStorage = makeMemoryStorage();
  let customStorageAdapter = null;

  function resolveStorage() {
    if (customStorageAdapter) return customStorageAdapter;
    try {
      if (globalScope && globalScope.localStorage) return globalScope.localStorage;
    } catch (_) { /* ignore security errors */ }
    try {
      if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
    } catch (_) { /* ignore */ }
    return fallbackMemoryStorage;
  }

  function readRaw(key) {
    try {
      const store = resolveStorage();
      return store ? store.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function writeRaw(key, value) {
    try {
      const store = resolveStorage();
      if (!store) return false;
      store.setItem(key, String(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function readJson(key, fallback) {
    const raw = readRaw(key);
    if (raw == null || raw === '') return deepClone(fallback);
    try {
      const parsed = JSON.parse(raw);
      return parsed == null ? deepClone(fallback) : parsed;
    } catch (_) {
      return deepClone(fallback);
    }
  }

  function writeJson(key, obj) {
    try {
      return writeRaw(key, JSON.stringify(obj));
    } catch (_) {
      return false;
    }
  }

  function setStorageAdapter(adapter) {
    customStorageAdapter = adapter || null;
    reloadFromStorage();
    return true;
  }

  /* -------------------------------------------------------------------------
   * 2. Event Bus (Pub/Sub)
   * ---------------------------------------------------------------------- */
  const listeners = Object.create(null);

  function subscribe(eventName, handler) {
    if (typeof eventName !== 'string' || !eventName) {
      throw new TypeError('eventName must be a non-empty string');
    }
    if (typeof handler !== 'function') {
      throw new TypeError('handler must be a function');
    }
    if (!listeners[eventName]) listeners[eventName] = new Set();
    listeners[eventName].add(handler);
    return function unsubscribe() {
      off(eventName, handler);
    };
  }

  function off(eventName, handler) {
    if (listeners[eventName]) {
      listeners[eventName].delete(handler);
    }
  }

  function emit(eventName, payload) {
    const snapshot = deepClone(payload);
    if (listeners[eventName]) {
      listeners[eventName].forEach((fn) => {
        try { fn(snapshot, eventName); } catch (_) { /* isolate subscriber errors */ }
      });
    }
    if (eventName !== '*' && listeners['*']) {
      listeners['*'].forEach((fn) => {
        try { fn(snapshot, eventName); } catch (_) { /* isolate subscriber errors */ }
      });
    }
  }

  /* -------------------------------------------------------------------------
   * 3. Internal State Containers (Strict Mode Separation)
   * ---------------------------------------------------------------------- */
  let activeWorkspaceMode = 'shreeji';
  let sharedChartState = { chartId: null, clientMeta: null, updatedAt: null };
  let shreejiWorkspaceState = {};
  let pl9WorkspaceState = {};
  let pl9Prefs = deepClone(DEFAULT_PREFS);
  let recentPl9Charts = [];
  let chartEventsById = {};
  let chartNotesById = {};
  let syncStateInternal = deepClone(DEFAULT_SYNC_STATE);

  /* -------------------------------------------------------------------------
   * 4. Validators & Normalizers
   * ---------------------------------------------------------------------- */
  function normalizeWorkspaceMode(mode) {
    if (typeof mode !== 'string') return null;
    const m = mode.trim().toLowerCase();
    return VALID_WORKSPACE_MODES.indexOf(m) !== -1 ? m : null;
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function sanitizePrefs(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const out = deepClone(DEFAULT_PREFS);

    if (typeof src.theme === 'string' && VALID_THEMES.indexOf(src.theme) !== -1) {
      out.theme = src.theme;
    }
    if (typeof src.chartStyle === 'string' && VALID_CHART_STYLES.indexOf(src.chartStyle) !== -1) {
      out.chartStyle = src.chartStyle;
    }
    if (src.fontScale !== undefined && src.fontScale !== null) {
      const n = Number(src.fontScale);
      if (Number.isFinite(n)) {
        out.fontScale = Math.round(clamp(n, FONT_SCALE_MIN, FONT_SCALE_MAX) * 100) / 100;
      }
    }
    if (typeof src.pastelBg === 'boolean') out.pastelBg = src.pastelBg;
    if (typeof src.doubleBorders === 'boolean') out.doubleBorders = src.doubleBorders;
    if (typeof src.showDegrees === 'boolean') out.showDegrees = src.showDegrees;
    if (typeof src.useGlyphs === 'boolean') out.useGlyphs = src.useGlyphs;

    if (src.homeWorksheetSlot !== undefined && src.homeWorksheetSlot !== null) {
      const slot = Math.floor(Number(src.homeWorksheetSlot));
      if (Number.isFinite(slot) && slot >= 1) out.homeWorksheetSlot = slot;
    }
    if (src.activeWorksheetSlot !== undefined && src.activeWorksheetSlot !== null) {
      const slot = Math.floor(Number(src.activeWorksheetSlot));
      if (Number.isFinite(slot) && slot >= 1) out.activeWorksheetSlot = slot;
    }
    if (typeof src.activeCategory === 'string' && src.activeCategory.trim()) {
      out.activeCategory = src.activeCategory.trim();
    }
    return out;
  }

  function normalizeChartId(chartId) {
    if (chartId === null || chartId === undefined) return '';
    return String(chartId).trim();
  }

  function generateEventId() {
    return 'ev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  /* -------------------------------------------------------------------------
   * 5. Hydration from Storage
   * ---------------------------------------------------------------------- */
  function reloadFromStorage() {
    const rawMode = readRaw(STORAGE_KEYS.WORKSPACE_MODE);
    activeWorkspaceMode = normalizeWorkspaceMode(rawMode) || 'shreeji';

    const loadedShared = readJson(STORAGE_KEYS.SHARED_CHART, { chartId: null, clientMeta: null, updatedAt: null });
    sharedChartState = {
      chartId: loadedShared && loadedShared.chartId ? String(loadedShared.chartId) : null,
      clientMeta: loadedShared && loadedShared.clientMeta && typeof loadedShared.clientMeta === 'object'
        ? deepClone(loadedShared.clientMeta)
        : null,
      updatedAt: loadedShared && loadedShared.updatedAt ? String(loadedShared.updatedAt) : null
    };

    const loadedShreeji = readJson(STORAGE_KEYS.SHREEJI_STATE, {});
    shreejiWorkspaceState = (loadedShreeji && typeof loadedShreeji === 'object' && !Array.isArray(loadedShreeji))
      ? deepClone(loadedShreeji)
      : {};

    const loadedPl9 = readJson(STORAGE_KEYS.PL9_STATE, {});
    pl9WorkspaceState = (loadedPl9 && typeof loadedPl9 === 'object' && !Array.isArray(loadedPl9))
      ? deepClone(loadedPl9)
      : {};

    pl9Prefs = sanitizePrefs(readJson(STORAGE_KEYS.PL9_PREFS, DEFAULT_PREFS));

    const loadedRecent = readJson(STORAGE_KEYS.PL9_RECENT_CHARTS, []);
    recentPl9Charts = Array.isArray(loadedRecent)
      ? loadedRecent.filter((r) => r && r.chartId).slice(0, RECENT_CHARTS_LIMIT)
      : [];

    const loadedEvents = readJson(STORAGE_KEYS.PL9_EVENTS, {});
    chartEventsById = (loadedEvents && typeof loadedEvents === 'object' && !Array.isArray(loadedEvents))
      ? deepClone(loadedEvents)
      : {};

    const loadedNotes = readJson(STORAGE_KEYS.PL9_NOTES, {});
    chartNotesById = (loadedNotes && typeof loadedNotes === 'object' && !Array.isArray(loadedNotes))
      ? deepClone(loadedNotes)
      : {};

    return true;
  }

  /* -------------------------------------------------------------------------
   * 6. Dual-Workspace Mode Switcher & Isolated Mode State
   * ---------------------------------------------------------------------- */
  function getWorkspaceMode() {
    return activeWorkspaceMode;
  }

  function setWorkspaceMode(mode) {
    const normalized = normalizeWorkspaceMode(mode);
    if (!normalized) {
      throw new RangeError('Invalid workspace mode "' + mode + '". Expected "shreeji" or "pl9".');
    }
    const prev = activeWorkspaceMode;
    activeWorkspaceMode = normalized;
    writeRaw(STORAGE_KEYS.WORKSPACE_MODE, normalized);

    if (prev !== normalized) {
      emit('mode:change', {
        prevMode: prev,
        mode: normalized,
        activeChartId: sharedChartState.chartId
      });
    }
    return activeWorkspaceMode;
  }

  function toggleWorkspaceMode() {
    return setWorkspaceMode(activeWorkspaceMode === 'shreeji' ? 'pl9' : 'shreeji');
  }

  function getActiveChartId() {
    return sharedChartState.chartId;
  }

  function getActiveClientMeta() {
    return deepClone(sharedChartState.clientMeta);
  }

  function setActiveChartId(chartId, clientMeta, options) {
    const normalized = chartId === null || chartId === undefined || chartId === ''
      ? null
      : String(chartId).trim();
    const prevChartId = sharedChartState.chartId;

    sharedChartState = {
      chartId: normalized,
      clientMeta: clientMeta && typeof clientMeta === 'object' ? deepClone(clientMeta) : (normalized === prevChartId ? sharedChartState.clientMeta : null),
      updatedAt: new Date().toISOString()
    };
    writeJson(STORAGE_KEYS.SHARED_CHART, sharedChartState);

    if (options && options.resetSync === true && prevChartId !== normalized) {
      resetChartContext();
    }

    if (prevChartId !== normalized || clientMeta !== undefined) {
      emit('chart:change', {
        prevChartId,
        chartId: normalized,
        clientMeta: deepClone(sharedChartState.clientMeta),
        mode: activeWorkspaceMode
      });
    }
    return sharedChartState.chartId;
  }

  function getShreejiState() {
    return deepClone(shreejiWorkspaceState);
  }

  function setShreejiState(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      throw new TypeError('Shreeji state patch must be a plain object');
    }
    shreejiWorkspaceState = Object.assign({}, shreejiWorkspaceState, deepClone(patch));
    writeJson(STORAGE_KEYS.SHREEJI_STATE, shreejiWorkspaceState);
    emit('shreeji:change', { state: deepClone(shreejiWorkspaceState), patch: deepClone(patch) });
    return deepClone(shreejiWorkspaceState);
  }

  function resetShreejiState() {
    shreejiWorkspaceState = {};
    writeJson(STORAGE_KEYS.SHREEJI_STATE, shreejiWorkspaceState);
    emit('shreeji:change', { state: {}, reset: true });
    return {};
  }

  function getPl9State() {
    return deepClone(pl9WorkspaceState);
  }

  function setPl9State(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      throw new TypeError('PL 9.0 state patch must be a plain object');
    }
    pl9WorkspaceState = Object.assign({}, pl9WorkspaceState, deepClone(patch));
    writeJson(STORAGE_KEYS.PL9_STATE, pl9WorkspaceState);
    emit('pl9:change', { state: deepClone(pl9WorkspaceState), patch: deepClone(patch) });
    return deepClone(pl9WorkspaceState);
  }

  function resetPl9State() {
    pl9WorkspaceState = {};
    writeJson(STORAGE_KEYS.PL9_STATE, pl9WorkspaceState);
    emit('pl9:change', { state: {}, reset: true });
    return {};
  }

  /* -------------------------------------------------------------------------
   * 7. PL 9.0 Presentation Preferences
   * ---------------------------------------------------------------------- */
  function getPrefs() {
    return deepClone(pl9Prefs);
  }

  function updatePrefs(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      throw new TypeError('Preferences patch must be a plain object');
    }
    const prev = deepClone(pl9Prefs);
    const merged = Object.assign({}, pl9Prefs, patch);
    pl9Prefs = sanitizePrefs(merged);
    writeJson(STORAGE_KEYS.PL9_PREFS, pl9Prefs);
    emit('prefs:change', { prev, prefs: deepClone(pl9Prefs), patch: deepClone(patch) });
    return deepClone(pl9Prefs);
  }

  function resetPrefs() {
    const prev = deepClone(pl9Prefs);
    pl9Prefs = deepClone(DEFAULT_PREFS);
    writeJson(STORAGE_KEYS.PL9_PREFS, pl9Prefs);
    emit('prefs:change', { prev, prefs: deepClone(pl9Prefs), reset: true });
    return deepClone(pl9Prefs);
  }

  /* -------------------------------------------------------------------------
   * 8. Recent Charts Store (Strictly Last 7 Opened Charts)
   * ---------------------------------------------------------------------- */
  function recordRecentPl9Chart(meta) {
    const src = typeof meta === 'string' ? { chartId: meta } : meta;
    if (!src || typeof src !== 'object') return null;

    const chartId = normalizeChartId(src.chartId !== undefined ? src.chartId : src.id);
    if (!chartId) return null;

    const entry = Object.assign({}, deepClone(src), {
      chartId,
      name: typeof src.name === 'string' && src.name.trim() ? src.name.trim() : 'Unnamed Chart',
      dob: src.dob !== undefined && src.dob !== null ? String(src.dob) : '',
      tob: src.tob !== undefined && src.tob !== null ? String(src.tob) : '',
      place: src.place !== undefined && src.place !== null ? String(src.place) : '',
      lagna: src.lagna !== undefined && src.lagna !== null ? String(src.lagna) : '',
      lastOpenedAt: src.lastOpenedAt ? String(src.lastOpenedAt) : new Date().toISOString()
    });
    delete entry.id;

    recentPl9Charts = [
      entry,
      ...recentPl9Charts.filter((item) => item && item.chartId !== chartId)
    ].slice(0, RECENT_CHARTS_LIMIT);

    writeJson(STORAGE_KEYS.PL9_RECENT_CHARTS, recentPl9Charts);
    emit('recent:change', { entry: deepClone(entry), recent: deepClone(recentPl9Charts) });
    return deepClone(entry);
  }

  function getRecentPl9Charts() {
    return deepClone(recentPl9Charts.slice(0, RECENT_CHARTS_LIMIT));
  }

  function removeRecentPl9Chart(chartId) {
    const id = normalizeChartId(chartId);
    if (!id) return false;
    const before = recentPl9Charts.length;
    recentPl9Charts = recentPl9Charts.filter((item) => item && item.chartId !== id);
    if (recentPl9Charts.length === before) return false;
    writeJson(STORAGE_KEYS.PL9_RECENT_CHARTS, recentPl9Charts);
    emit('recent:change', { removedChartId: id, recent: deepClone(recentPl9Charts) });
    return true;
  }

  function clearRecentPl9Charts() {
    recentPl9Charts = [];
    writeJson(STORAGE_KEYS.PL9_RECENT_CHARTS, recentPl9Charts);
    emit('recent:change', { cleared: true, recent: [] });
    return [];
  }

  /* -------------------------------------------------------------------------
   * 9. Unlimited Client Events & Notes Overlay
   * ---------------------------------------------------------------------- */
  function addChartEvent(chartId, ev) {
    const cid = normalizeChartId(chartId);
    if (!cid) throw new TypeError('chartId is required to add a chart event');
    if (!ev || typeof ev !== 'object') throw new TypeError('event payload must be an object');

    const now = new Date().toISOString();
    const record = Object.assign({}, deepClone(ev), {
      id: ev.id ? String(ev.id).trim() : generateEventId(),
      chartId: cid,
      title: typeof ev.title === 'string' ? ev.title.trim() : '',
      date: ev.date !== undefined && ev.date !== null ? String(ev.date) : '',
      time: ev.time !== undefined && ev.time !== null ? String(ev.time) : '',
      category: typeof ev.category === 'string' && ev.category.trim() ? ev.category.trim() : 'general',
      notes: typeof ev.notes === 'string' ? ev.notes : (typeof ev.description === 'string' ? ev.description : ''),
      createdAt: ev.createdAt ? String(ev.createdAt) : now,
      updatedAt: now
    });

    if (!Array.isArray(chartEventsById[cid])) {
      chartEventsById[cid] = [];
    }
    chartEventsById[cid].push(record);
    writeJson(STORAGE_KEYS.PL9_EVENTS, chartEventsById);
    emit('events:change', { chartId: cid, action: 'add', event: deepClone(record), count: chartEventsById[cid].length });
    return deepClone(record);
  }

  function listChartEvents(chartId, options) {
    const cid = normalizeChartId(chartId);
    if (!cid || !Array.isArray(chartEventsById[cid])) return [];
    const list = deepClone(chartEventsById[cid]);
    if (options && options.sortByDate) {
      list.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
    }
    return list;
  }

  function updateChartEvent(chartId, id, patch) {
    const cid = normalizeChartId(chartId);
    const eid = normalizeChartId(id);
    if (!cid || !eid || !Array.isArray(chartEventsById[cid])) return null;
    const idx = chartEventsById[cid].findIndex((item) => item && item.id === eid);
    if (idx === -1) return null;

    const updated = Object.assign({}, chartEventsById[cid][idx], deepClone(patch || {}), {
      id: eid,
      chartId: cid,
      updatedAt: new Date().toISOString()
    });
    chartEventsById[cid][idx] = updated;
    writeJson(STORAGE_KEYS.PL9_EVENTS, chartEventsById);
    emit('events:change', { chartId: cid, action: 'update', event: deepClone(updated), count: chartEventsById[cid].length });
    return deepClone(updated);
  }

  function deleteChartEvent(chartId, id) {
    const cid = normalizeChartId(chartId);
    const eid = normalizeChartId(id);
    if (!cid || !eid || !Array.isArray(chartEventsById[cid])) return false;

    const before = chartEventsById[cid].length;
    chartEventsById[cid] = chartEventsById[cid].filter((item) => item && item.id !== eid);
    if (chartEventsById[cid].length === before) return false;

    writeJson(STORAGE_KEYS.PL9_EVENTS, chartEventsById);
    emit('events:change', { chartId: cid, action: 'delete', deletedId: eid, count: chartEventsById[cid].length });
    return true;
  }

  function saveChartNotes(chartId, text) {
    const cid = normalizeChartId(chartId);
    if (!cid) throw new TypeError('chartId is required to save chart notes');
    const normalizedText = text === null || text === undefined ? '' : String(text);

    chartNotesById[cid] = {
      text: normalizedText,
      updatedAt: new Date().toISOString()
    };
    writeJson(STORAGE_KEYS.PL9_NOTES, chartNotesById);
    emit('notes:change', { chartId: cid, text: normalizedText, updatedAt: chartNotesById[cid].updatedAt });
    return normalizedText;
  }

  function getChartNotes(chartId) {
    const cid = normalizeChartId(chartId);
    if (!cid || !chartNotesById[cid]) return '';
    const entry = chartNotesById[cid];
    if (typeof entry === 'string') return entry;
    return typeof entry.text === 'string' ? entry.text : '';
  }

  /* -------------------------------------------------------------------------
   * 10. Bidirectional Sync Bus
   * ---------------------------------------------------------------------- */
  function validateSyncField(key, value) {
    switch (key) {
      case 'selectedDate':
        if (value === null || value === undefined || value === '') return null;
        if (value instanceof Date) return value.toISOString();
        return String(value);
      case 'selectedDashaPeriod':
        if (value === null || value === undefined) return null;
        return typeof value === 'object' ? deepClone(value) : String(value);
      case 'rotatedHouse': {
        if (value === null || value === undefined) return 1;
        const h = Math.floor(Number(value));
        if (!Number.isFinite(h)) return 1;
        return ((h - 1) % 12 + 12) % 12 + 1;
      }
      case 'rotatedSign': {
        if (value === null || value === undefined || value === '') return null;
        const s = Math.floor(Number(value));
        if (!Number.isFinite(s)) return null;
        return ((s - 1) % 12 + 12) % 12 + 1;
      }
      case 'compareChartId':
        if (value === null || value === undefined || value === '') return null;
        return String(value).trim();
      case 'prashnaChart':
        if (value === null || value === undefined) return null;
        return deepClone(value);
      case 'relocationCtx':
        if (value === null || value === undefined) return null;
        return deepClone(value);
      case 'btrOffsetMin': {
        if (value === null || value === undefined || value === '') return 0;
        const n = Number(value);
        return Number.isFinite(n) ? n : 0;
      }
      default:
        return undefined;
    }
  }

  function getSyncContext() {
    return deepClone(syncStateInternal);
  }

  function setSyncContext(patch, meta) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      throw new TypeError('Sync context patch must be a plain object');
    }

    const changedKeys = [];
    const appliedPatch = {};
    const prevState = deepClone(syncStateInternal);

    for (let i = 0; i < SYNC_KEYS.length; i++) {
      const k = SYNC_KEYS[i];
      if (!Object.prototype.hasOwnProperty.call(patch, k)) continue;
      const nextVal = validateSyncField(k, patch[k]);
      const prevJson = JSON.stringify(syncStateInternal[k]);
      const nextJson = JSON.stringify(nextVal);
      syncStateInternal[k] = nextVal;
      appliedPatch[k] = deepClone(nextVal);
      if (prevJson !== nextJson) {
        changedKeys.push(k);
      }
    }

    const source = meta && typeof meta === 'object' && meta.source ? String(meta.source) : 'unknown';
    const nextSnapshot = deepClone(syncStateInternal);

    if (changedKeys.length > 0) {
      emit('sync:change', {
        state: nextSnapshot,
        prevState,
        patch: appliedPatch,
        changedKeys,
        source
      });
      for (let i = 0; i < changedKeys.length; i++) {
        const key = changedKeys[i];
        emit('sync:' + key, {
          key,
          value: deepClone(syncStateInternal[key]),
          prevValue: deepClone(prevState[key]),
          state: nextSnapshot,
          source
        });
      }
    }

    return nextSnapshot;
  }

  function resetChartContext(meta) {
    const prevState = deepClone(syncStateInternal);
    syncStateInternal = deepClone(DEFAULT_SYNC_STATE);
    const source = meta && typeof meta === 'object' && meta.source ? String(meta.source) : 'reset';
    const nextSnapshot = deepClone(syncStateInternal);

    emit('sync:reset', { prevState, state: nextSnapshot, source });
    emit('sync:change', {
      state: nextSnapshot,
      prevState,
      patch: deepClone(DEFAULT_SYNC_STATE),
      changedKeys: SYNC_KEYS.slice(),
      reset: true,
      source
    });
    return nextSnapshot;
  }

  function onSync(handler) {
    return subscribe('sync:change', handler);
  }

  /* -------------------------------------------------------------------------
   * 11. Keyboard Shortcut Registry & Matcher
   * ---------------------------------------------------------------------- */
  const SHORTCUTS = Object.freeze([
    Object.freeze({
      id: 'WORKSHEET_SELECTOR',
      combo: 'F5',
      key: 'F5',
      ctrl: false,
      shift: false,
      alt: false,
      label: 'Worksheet Selector',
      allowInInput: true
    }),
    Object.freeze({
      id: 'NEW_CHART',
      combo: 'Ctrl+N',
      key: 'n',
      ctrl: true,
      shift: false,
      alt: false,
      label: 'New Chart',
      allowInInput: false
    }),
    Object.freeze({
      id: 'OPEN_CHART',
      combo: 'Ctrl+O',
      key: 'o',
      ctrl: true,
      shift: false,
      alt: false,
      label: 'Open Chart',
      allowInInput: false
    }),
    Object.freeze({
      id: 'SAVE_CHART',
      combo: 'Ctrl+S',
      key: 's',
      ctrl: true,
      shift: false,
      alt: false,
      label: 'Save Chart / Worksheet',
      allowInInput: true
    }),
    Object.freeze({
      id: 'PRINT',
      combo: 'Ctrl+P',
      key: 'p',
      ctrl: true,
      shift: false,
      alt: false,
      label: 'Print / Export',
      allowInInput: true
    }),
    Object.freeze({
      id: 'FIND',
      combo: 'Ctrl+F',
      key: 'f',
      ctrl: true,
      shift: false,
      alt: false,
      label: 'Find / Search',
      allowInInput: true
    }),
    Object.freeze({
      id: 'UNDO',
      combo: 'Ctrl+Z',
      key: 'z',
      ctrl: true,
      shift: false,
      alt: false,
      label: 'Undo',
      allowInInput: false
    }),
    Object.freeze({
      id: 'REDO',
      combo: 'Ctrl+Y',
      key: 'y',
      ctrl: true,
      shift: false,
      alt: false,
      label: 'Redo',
      allowInInput: false
    }),
    Object.freeze({
      id: 'ESCAPE',
      combo: 'Esc',
      key: 'Escape',
      ctrl: false,
      shift: false,
      alt: false,
      label: 'Close / Cancel',
      allowInInput: true
    })
  ]);

  function normalizeEventKey(rawKey) {
    if (typeof rawKey !== 'string') return '';
    const trimmed = rawKey.trim();
    if (!trimmed) return '';
    const lower = trimmed.toLowerCase();
    if (lower === 'esc' || lower === 'escape') return 'escape';
    return lower;
  }

  function isEditableTarget(target) {
    if (!target || typeof target !== 'object') return false;
    const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (target.isContentEditable === true) return true;
    return false;
  }

  function matchShortcut(event, options) {
    if (!event || typeof event !== 'object') return null;

    const evKey = normalizeEventKey(event.key);
    if (!evKey) return null;

    const ctrlPressed = Boolean(event.ctrlKey || event.metaKey);
    const shiftPressed = Boolean(event.shiftKey);
    const altPressed = Boolean(event.altKey);
    const respectEditable = Boolean(options && options.respectEditable);
    const inEditable = respectEditable && isEditableTarget(event.target);

    for (let i = 0; i < SHORTCUTS.length; i++) {
      const sc = SHORTCUTS[i];
      const scKey = normalizeEventKey(sc.key);
      if (
        evKey === scKey &&
        ctrlPressed === sc.ctrl &&
        shiftPressed === sc.shift &&
        altPressed === sc.alt
      ) {
        if (inEditable && !sc.allowInInput) return null;
        return Object.assign({}, sc);
      }
    }
    return null;
  }

  /* -------------------------------------------------------------------------
   * 12. Initial Hydration & Public API Assembly
   * ---------------------------------------------------------------------- */
  reloadFromStorage();

  const api = {
    VERSION,
    STORAGE_KEYS,
    VALID_WORKSPACE_MODES,
    VALID_THEMES,
    VALID_CHART_STYLES,
    FONT_SCALE_MIN,
    FONT_SCALE_MAX,
    RECENT_CHARTS_LIMIT,
    DEFAULT_PREFS,
    DEFAULT_SYNC_STATE,
    SHORTCUTS,

    // 1. Dual-Workspace Mode Switcher & Isolated State
    getWorkspaceMode,
    setWorkspaceMode,
    toggleWorkspaceMode,
    getActiveChartId,
    setActiveChartId,
    getActiveClientMeta,
    getShreejiState,
    setShreejiState,
    resetShreejiState,
    getPl9State,
    setPl9State,
    resetPl9State,

    // 2. PL 9.0 Presentation Preferences
    getPrefs,
    updatePrefs,
    resetPrefs,

    // 3. Recent Charts Store (Last 7)
    recordRecentPl9Chart,
    getRecentPl9Charts,
    removeRecentPl9Chart,
    clearRecentPl9Charts,

    // 4. Unlimited Client Events & Notes Overlay
    addChartEvent,
    listChartEvents,
    updateChartEvent,
    deleteChartEvent,
    saveChartNotes,
    getChartNotes,

    // 5. Bidirectional Sync Bus
    getSyncContext,
    setSyncContext,
    resetChartContext,
    onSync,

    // 6. Keyboard Shortcut Registry
    matchShortcut,

    // Pub/Sub & Storage Lifecycle
    subscribe,
    on: subscribe,
    off,
    setStorageAdapter,
    reloadFromStorage
  };

  Object.defineProperty(api, 'syncState', {
    enumerable: true,
    configurable: false,
    get: function () {
      return getSyncContext();
    }
  });

  return api;
});
