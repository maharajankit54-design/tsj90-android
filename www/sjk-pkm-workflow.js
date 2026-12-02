'use strict';
/**
 * Shreeji Jyotish Kendra — Phase 2B.1 Subagent 6: Personal Knowledge Management (PKM) & Daily Workflow
 * localStorage-backed | Strictly R-01 & R-02 compliant | Zero edits to protected engine files.
 */
(function attachSjkPkmWorkflow(global) {
  const STORAGE_KEY = 'sjk_pkm_workflow_v1';
  const DEFAULT_FOLDERS = ['विवाह केस', 'संतान शोध', 'करियर विश्लेषण', 'सामान्य'];

  const uid = (p) => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const normTag = (t) => String(t || '').replace(/^#/, '').trim();

  function defaultStore() {
    return {
      version: 1,
      folders: [...DEFAULT_FOLDERS],
      recentCharts: [],
      starredIds: [],
      findingsByChart: {},
      timelineByChart: {},
      recentlyViewed: []
    };
  }

  function loadStore() {
    try {
      if (typeof localStorage === 'undefined') return defaultStore();
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultStore();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultStore(), parsed, {
        folders: Array.from(new Set([...DEFAULT_FOLDERS, ...(parsed.folders || [])]))
      });
    } catch (_) { return defaultStore(); }
  }

  function saveStore(st) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
      return true;
    } catch (_) { return false; }
  }

  let store = loadStore();

  function recordRecentChart(meta) {
    if (!meta?.chartId) return null;
    const entry = {
      chartId: String(meta.chartId),
      name: meta.name || 'जातक',
      lagna: meta.lagna || '',
      dob: meta.dob || '',
      lastOpenedAt: new Date().toISOString()
    };
    store.recentCharts = [entry, ...store.recentCharts.filter(c => c.chartId !== entry.chartId)].slice(0, 16);
    saveStore(store);
    trackViewedItem({ type: 'chart', id: entry.chartId, title: entry.name, subtitle: entry.lagna });
    return entry;
  }

  function toggleStarChart(chartId) {
    const id = String(chartId || '');
    if (!id) return false;
    const exists = store.starredIds.includes(id);
    store.starredIds = exists ? store.starredIds.filter(x => x !== id) : [...store.starredIds, id];
    saveStore(store);
    return !exists;
  }

  function isStarred(chartId) {
    return store.starredIds.includes(String(chartId || ''));
  }

  function getChartStrip({ starredOnly = false, activeChartId = null, limit = 8 } = {}) {
    const starSet = new Set(store.starredIds);
    return store.recentCharts
      .map(c => ({ ...c, isStarred: starSet.has(c.chartId), isActive: c.chartId === String(activeChartId || '') }))
      .filter(c => !starredOnly || c.isStarred)
      .slice(0, limit);
  }

  function getFolders() { return [...store.folders]; }

  function addFolder(name) {
    const clean = String(name || '').trim().slice(0, 40);
    if (clean && !store.folders.includes(clean)) {
      store.folders.push(clean);
      saveStore(store);
    }
    return getFolders();
  }

  function saveFinding(chartId, payload) {
    const id = String(chartId || '');
    if (!id || !payload?.title) return null;
    const folder = String(payload.folder || 'सामान्य').trim() || 'सामान्य';
    addFolder(folder);
    const tags = Array.from(new Set((Array.isArray(payload.tags) ? payload.tags : String(payload.tags || '').split(',')).map(normTag).filter(Boolean)));
    const now = new Date().toISOString();
    const item = {
      id: payload.id || uid('fnd'),
      title: String(payload.title).trim(),
      summary: String(payload.summary || '').trim(),
      folder,
      tags,
      sourceType: payload.sourceType || 'research',
      sourceRef: payload.sourceRef || '',
      createdAt: now,
      updatedAt: now
    };
    const list = store.findingsByChart[id] || [];
    list.unshift(item);
    store.findingsByChart[id] = list.slice(0, 100);
    saveStore(store);
    return item;
  }

  function deleteFinding(chartId, findingId) {
    const id = String(chartId || '');
    if (!store.findingsByChart[id]) return false;
    store.findingsByChart[id] = store.findingsByChart[id].filter(f => f.id !== findingId);
    saveStore(store);
    return true;
  }

  function getFindings(chartId, { folder = 'all', tag = '', query = '' } = {}) {
    const id = String(chartId || '');
    const q = String(query || '').trim().toLowerCase();
    const cleanTag = normTag(tag);
    return (store.findingsByChart[id] || []).filter(f => {
      if (folder && folder !== 'all' && f.folder !== folder) return false;
      if (cleanTag && !f.tags.includes(cleanTag)) return false;
      if (q && !`${f.title} ${f.summary} ${f.tags.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function addTimelineNote(chartId, { periodLabel, date, note } = {}) {
    const id = String(chartId || '');
    if (!id || !note) return null;
    const entry = {
      id: uid('tln'),
      periodLabel: String(periodLabel || 'दशा / गोचर').trim(),
      date: date || todayISO(),
      note: String(note).trim(),
      createdAt: new Date().toISOString()
    };
    store.timelineByChart[id] = [entry, ...(store.timelineByChart[id] || [])].slice(0, 100);
    saveStore(store);
    return entry;
  }

  function deleteTimelineNote(chartId, noteId) {
    const id = String(chartId || '');
    if (!store.timelineByChart[id]) return false;
    store.timelineByChart[id] = store.timelineByChart[id].filter(n => n.id !== noteId);
    saveStore(store);
    return true;
  }

  function getTimelineNotes(chartId) {
    const id = String(chartId || '');
    return [...(store.timelineByChart[id] || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function trackViewedItem({ type, id, title, subtitle = '' } = {}) {
    if (!type || !id) return null;
    const key = `${type}:${id}`;
    const item = { key, type, id: String(id), title: String(title || id), subtitle: String(subtitle || ''), viewedAt: new Date().toISOString() };
    store.recentlyViewed = [item, ...store.recentlyViewed.filter(v => v.key !== key)].slice(0, 24);
    saveStore(store);
    return item;
  }

  function getRecentlyViewed(limit = 12) {
    return store.recentlyViewed.slice(0, limit);
  }

  global.SjkPkmWorkflow = {
    DEFAULT_FOLDERS,
    recordRecentChart,
    toggleStarChart,
    isStarred,
    getChartStrip,
    getFolders,
    addFolder,
    saveFinding,
    deleteFinding,
    getFindings,
    addTimelineNote,
    deleteTimelineNote,
    getTimelineNotes,
    trackViewedItem,
    getRecentlyViewed
  };
})(typeof window !== 'undefined' ? window : globalThis);
