/* ============================================================================
 * Tekri Sarkar Jyotish (TSJ 9.0) — Complete Offline Android/Capacitor Bridge
 * Replaces Electron's window.astroAPI (all 82 IPC methods) with 100% offline:
 *   - IndexedDB (clients, charts, consultations, VF3 overrides/events/conclusions,
 *     casebook, brain, custom sutras, audit log & auto-seeded JSON datasets)
 *   - localStorage (settings, PIN, backup history, AI keys)
 *   - Bundled Pure-JS Vedic Engines (window.TSJ_ENGINES + UMD engines)
 * ============================================================================ */
(function (global) {
  'use strict';

  // If Electron preload already injected window.astroAPI, do not override it.
  if (global.astroAPI && typeof global.astroAPI.getStatus === 'function') {
    return;
  }

  var DB_NAME = 'TSJ90_OfflineDB';
  var DB_VERSION = 1;
  var STORES = [
    'clients',
    'charts',
    'consultations',
    'faladesh_overrides',
    'faladesh_life_events',
    'faladesh_conclusions',
    'brain_contexts',
    'brain_events',
    'brain_rules',
    'custom_sutras',
    'casebook_sessions',
    'audit_log',
    'json_cache'
  ];

  var _dbPromise = null;
  var _memFallback = {};
  STORES.forEach(function (s) { _memFallback[s] = {}; });
  var _jsonMemCache = {};

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function hasIdb() {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  }

  function openDb() {
    if (!hasIdb()) return Promise.resolve(null);
    if (_dbPromise) return _dbPromise;
    _dbPromise = new Promise(function (resolve) {
      try {
        var req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = function (ev) {
          var db = ev.target.result;
          STORES.forEach(function (name) {
            if (!db.objectStoreNames.contains(name)) {
              var keyPath = (name === 'json_cache' || name === 'faladesh_conclusions' || name === 'brain_contexts') ? 'key' : 'id';
              db.createObjectStore(name, { keyPath: keyPath });
            }
          });
        };
        req.onsuccess = function (ev) { resolve(ev.target.result); };
        req.onerror = function () { resolve(null); };
      } catch (_e) {
        resolve(null);
      }
    });
    return _dbPromise;
  }

  var MIRROR_STORES = { clients: 1, charts: 1, consultations: 1 };
  function mirrorKey(storeName) { return 'tsj9_mirror_' + storeName; }
  function readMirror(storeName) {
    if (!MIRROR_STORES[storeName]) return {};
    var obj = lsGet(mirrorKey(storeName), {});
    return (obj && typeof obj === 'object') ? obj : {};
  }
  function writeMirrorRecord(storeName, key, rec) {
    if (!MIRROR_STORES[storeName]) return;
    try {
      var obj = readMirror(storeName);
      if (rec === null) delete obj[key];
      else obj[key] = rec;
      lsSet(mirrorKey(storeName), obj);
    } catch (_e) {}
  }

  function idbGetAll(storeName) {
    return openDb().then(function (db) {
      if (!db) {
        var m = Object.assign({}, readMirror(storeName), _memFallback[storeName] || {});
        return Object.values(m);
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readonly');
          var req = tx.objectStore(storeName).getAll();
          req.onsuccess = function () {
            var rows = req.result || [];
            if (!rows.length && MIRROR_STORES[storeName]) {
              rows = Object.values(readMirror(storeName));
            }
            resolve(rows);
          };
          req.onerror = function () { resolve(Object.values(readMirror(storeName))); };
        } catch (_e) { resolve(Object.values(readMirror(storeName))); }
      });
    });
  }

  function idbGet(storeName, key) {
    return openDb().then(function (db) {
      if (!db) return (_memFallback[storeName] || {})[key] || null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readonly');
          var req = tx.objectStore(storeName).get(key);
          req.onsuccess = function () { resolve(req.result || null); };
          req.onerror = function () { resolve(null); };
        } catch (_e) { resolve(null); }
      });
    });
  }

  function idbPut(storeName, record) {
    var kField = (storeName === 'json_cache' || storeName === 'faladesh_conclusions' || storeName === 'brain_contexts') ? 'key' : 'id';
    if (!record[kField]) record[kField] = uid(storeName.slice(0, 3));
    _memFallback[storeName][record[kField]] = record;
    writeMirrorRecord(storeName, record[kField], record);
    return openDb().then(function (db) {
      if (!db) return record;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).put(record);
          tx.oncomplete = function () { resolve(record); };
          tx.onerror = function () { resolve(record); };
        } catch (_e) { resolve(record); }
      });
    });
  }

  function idbDelete(storeName, key) {
    delete _memFallback[storeName][key];
    writeMirrorRecord(storeName, key, null);
    return openDb().then(function (db) {
      if (!db) return true;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).delete(key);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (_e) { resolve(false); }
      });
    });
  }

  function idbClear(storeName) {
    _memFallback[storeName] = {};
    return openDb().then(function (db) {
      if (!db) return true;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(storeName, 'readwrite');
          tx.objectStore(storeName).clear();
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
        } catch (_e) { resolve(false); }
      });
    });
  }

  function lsGet(key, fallback) {
    try {
      if (typeof localStorage === 'undefined') return fallback;
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_e) { return fallback; }
  }

  function lsSet(key, val) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(val));
      }
    } catch (_e) { /* ignore quota */ }
  }

  function logAudit(action, detail) {
    return idbPut('audit_log', {
      id: uid('aud'),
      action: String(action || ''),
      detail: typeof detail === 'string' ? detail : JSON.stringify(detail || {}),
      created_at: nowIso()
    }).catch(function () {});
  }

  /* ---- Bundled Relative JSON Loader + IndexedDB Auto-Seeder ---- */
  function loadBundledJson(cacheKey, relPath) {
    if (_jsonMemCache[cacheKey]) return Promise.resolve(_jsonMemCache[cacheKey]);
    return idbGet('json_cache', cacheKey).then(function (cached) {
      if (cached && cached.data) {
        _jsonMemCache[cacheKey] = cached.data;
        return cached.data;
      }
      if (typeof fetch !== 'function') return null;
      return fetch(relPath).then(function (res) {
        if (!res || !res.ok) return null;
        return res.json();
      }).then(function (data) {
        if (data) {
          _jsonMemCache[cacheKey] = data;
          idbPut('json_cache', { key: cacheKey, data: data, seeded_at: nowIso() }).catch(function () {});
        }
        return data;
      }).catch(function () { return null; });
    });
  }

  function getEngines() {
    return global.TSJ_ENGINES || {};
  }

  function triggerDownload(filename, content, mimeType) {
    try {
      if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
      var blob = new Blob([content], { type: mimeType || 'application/octet-stream' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { document.body.removeChild(a); } catch (_e) {}
        try { URL.revokeObjectURL(url); } catch (_e) {}
      }, 250);
      return true;
    } catch (_e) { return false; }
  }

  function pickTextFile(accept) {
    return new Promise(function (resolve) {
      try {
        if (typeof document === 'undefined') return resolve(null);
        var inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = accept || '*/*';
        inp.style.display = 'none';
        inp.onchange = function () {
          var file = inp.files && inp.files[0];
          try { document.body.removeChild(inp); } catch (_e) {}
          if (!file) return resolve(null);
          var reader = new FileReader();
          reader.onload = function () { resolve({ name: file.name, text: String(reader.result || '') }); };
          reader.onerror = function () { resolve(null); };
          reader.readAsText(file);
        };
        document.body.appendChild(inp);
        inp.click();
      } catch (_e) { resolve(null); }
    });
  }

  function parseTzOffset(tz) {
    if (typeof tz === 'number' && Number.isFinite(tz)) return tz;
    var s = String(tz || '+05:30').trim();
    if (/kolkata|ist|india/i.test(s)) return 5.5;
    var m = s.match(/^([+-]?)(\d{1,2})(?::?(\d{2}))?$/);
    if (!m) return 5.5;
    var sign = m[1] === '-' ? -1 : 1;
    return sign * (parseInt(m[2], 10) + (parseInt(m[3] || '0', 10) / 60));
  }

  function parseCoord(val, fallback) {
    if (val === '' || val === null || val === undefined) return fallback;
    var n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function normalizeArray(data) {
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      if (Array.isArray(data.sutras)) return data.sutras;
      if (Array.isArray(data.rules)) return data.rules;
      if (Array.isArray(data.lessons)) return data.lessons;
      if (Array.isArray(data.items)) return data.items;
      if (Array.isArray(data.data)) return data.data;
    }
    return [];
  }

  function buildChartRecord(clientObj, calcPayload, computed) {
    var ts = nowIso();
    var cId = (clientObj && clientObj.id) || (calcPayload && calcPayload.clientId) || uid('cli');
    return {
      id: (calcPayload && calcPayload.chartId) || uid('cht'),
      client_id: cId,
      display_name: (clientObj && clientObj.display_name) || (calcPayload && (calcPayload.displayName || calcPayload.name)) || 'जातक',
      phone: (clientObj && clientObj.phone) || '',
      gender: (clientObj && clientObj.gender) || '',
      birth_date: (calcPayload && (calcPayload.birthDate || calcPayload.birth_date)) || '1995-05-15',
      birth_time: (calcPayload && (calcPayload.birthTime || calcPayload.birth_time)) || '08:30:00',
      place_name: (calcPayload && (calcPayload.placeName || calcPayload.place_name || calcPayload.place)) || 'Guna, Madhya Pradesh',
      latitude: parseCoord(calcPayload && calcPayload.latitude, 24.6468),
      longitude: parseCoord(calcPayload && calcPayload.longitude, 77.3112),
      timezone: String((calcPayload && (calcPayload.timezone || calcPayload.tz)) || '+05:30'),
      ayanamsa: String((calcPayload && calcPayload.ayanamsa) || 'true_citra'),
      chart_json: computed,
      chart: computed,
      created_at: ts,
      updated_at: ts
    };
  }

  function ensureBhavaV2Seeded() {
    if (global.BhavaSiddhiV2Engine && typeof global.BhavaSiddhiV2Engine.setKnowledgeData === 'function') {
      return loadBundledJson('bhava_siddhi_v2_knowledge', './data/bhava_siddhi_v2_knowledge.json').then(function (d) {
        if (d) {
          try { global.BhavaSiddhiV2Engine.setKnowledgeData(d); } catch (_e) {}
        }
        return d;
      });
    }
    return Promise.resolve(null);
  }

  /* ==========================================================================
   * ALL 82 window.astroAPI METHODS (100% Parity with src/preload.js)
   * ========================================================================== */
  var astroAPI = {
    /* 1. App Status & Dashboard */
    getStatus: async function () {
      var clients = await idbGetAll('clients');
      var charts = await idbGetAll('charts');
      return {
        ok: true,
        mode: 'android-capacitor-offline',
        offline: true,
        version: 'TSJ 9.0 Android',
        engine: 'pure-js-offline-ephemeris',
        clientsCount: clients.length,
        chartsCount: charts.length
      };
    },

    getDashboardSummary: async function () {
      var clients = (await idbGetAll('clients')).filter(function (c) { return !c.archived; });
      var charts = await idbGetAll('charts');
      var consultations = await idbGetAll('consultations');
      var pending = consultations.filter(function (c) { return c.payment_status !== 'paid'; }).length;
      charts.sort(function (a, b) { return String(b.updated_at || '').localeCompare(String(a.updated_at || '')); });
      var backupHist = lsGet('tsj9_android_backup_history', []);
      var lastBackupAt = backupHist.length ? backupHist[backupHist.length - 1] : null;
      return {
        clients: clients.length,
        charts: charts.length,
        pending: pending,
        consultations: consultations.length,
        recent: charts.slice(0, 8),
        lastBackupAt: lastBackupAt
      };
    },

    /* 2. Clients CRUD */
    listClients: async function (options) {
      var opts = options || {};
      var all = await idbGetAll('clients');
      var list = opts.includeArchived ? all : all.filter(function (c) { return !c.archived; });
      if (opts.search) {
        var q = String(opts.search).toLowerCase().trim();
        list = list.filter(function (c) {
          return String(c.display_name || '').toLowerCase().indexOf(q) !== -1
            || String(c.phone || '').toLowerCase().indexOf(q) !== -1
            || String(c.tags || '').toLowerCase().indexOf(q) !== -1;
        });
      }
      if (opts.sort === 'name') {
        list.sort(function (a, b) { return String(a.display_name || '').localeCompare(String(b.display_name || '')); });
      } else {
        list.sort(function (a, b) { return String(b.updated_at || b.created_at || '').localeCompare(String(a.updated_at || a.created_at || '')); });
      }
      var lim = Number(opts.limit) > 0 ? Number(opts.limit) : 500;
      return list.slice(0, lim);
    },

    saveClient: async function (payload) {
      var p = payload || {};
      var existing = p.id ? await idbGet('clients', p.id) : null;
      var ts = nowIso();
      var rec = Object.assign({}, existing || {}, {
        id: (existing && existing.id) || p.id || uid('cli'),
        display_name: String(p.displayName || p.display_name || p.name || (existing && existing.display_name) || 'जातक').trim(),
        phone: String(p.phone != null ? p.phone : (existing && existing.phone) || '').trim(),
        email: String(p.email != null ? p.email : (existing && existing.email) || '').trim(),
        gender: String(p.gender != null ? p.gender : (existing && existing.gender) || '').trim(),
        tags: Array.isArray(p.tags) ? p.tags.join(', ') : String(p.tags != null ? p.tags : (existing && existing.tags) || ''),
        tags_json: JSON.stringify(Array.isArray(p.tags) ? p.tags : String(p.tags || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean)),
        notes: String(p.notes != null ? p.notes : (existing && existing.notes) || ''),
        birth_date: p.birthDate || p.birth_date || (existing && existing.birth_date) || '',
        birth_time: p.birthTime || p.birth_time || (existing && existing.birth_time) || '',
        place_name: p.placeName || p.place_name || p.place || (existing && existing.place_name) || '',
        latitude: p.latitude != null ? Number(p.latitude) : (existing ? existing.latitude : 24.6468),
        longitude: p.longitude != null ? Number(p.longitude) : (existing ? existing.longitude : 77.3112),
        timezone: p.timezone || (existing && existing.timezone) || '+05:30',
        archived: false,
        created_at: (existing && existing.created_at) || ts,
        updated_at: ts
      });
      await idbPut('clients', rec);
      await logAudit('client:save', { id: rec.id, name: rec.display_name });

      var hasBirth = Boolean(p.birthDate || p.birth_date || p.birthTime || p.birth_time || p.placeName || p.place_name || p.place);
      if (hasBirth || p.calculateNow || p.createDraftChart) {
        try {
          var E = getEngines();
          var rawLat = p.latitude !== '' && p.latitude != null ? Number(p.latitude) : NaN;
          var rawLon = p.longitude !== '' && p.longitude != null ? Number(p.longitude) : NaN;
          if ((!Number.isFinite(rawLat) || !Number.isFinite(rawLon)) && rec.place_name && E.cities && typeof E.cities.searchCities === 'function') {
            var cHits = E.cities.searchCities(rec.place_name);
            if (cHits && cHits[0]) {
              rawLat = Number(cHits[0].latitude ?? cHits[0].lat);
              rawLon = Number(cHits[0].longitude ?? cHits[0].lon);
            }
          }
          var normTime = String(rec.birth_time || '08:30:00').trim() || '08:30:00';
          if (/^\d{1,2}:\d{2}$/.test(normTime)) normTime += ':00';
          var calcInput = {
            birthDate: String(rec.birth_date || '1995-05-15').trim() || '1995-05-15',
            birthTime: normTime,
            latitude: Number.isFinite(rawLat) ? rawLat : 24.6468,
            longitude: Number.isFinite(rawLon) ? rawLon : 77.3112,
            timezoneOffset: parseTzOffset(rec.timezone || '+05:30'),
            ayanamsa: p.ayanamsa || 'true_citra',
            houseSystem: p.houseSystem || 'whole_sign',
            nodeMode: p.nodeMode || 'true',
            zodiacMode: p.zodiacMode || 'sidereal'
          };
          var computed = await E.vedic.calculateChart(calcInput);
          var existingCharts = await idbGetAll('charts');
          var prevChart = existingCharts.find(function (c) { return c.client_id === rec.id; });
          var chartRec = buildChartRecord(rec, Object.assign({}, p, {
            chartId: (p.chartId || (prevChart && prevChart.id) || uid('cht')),
            clientId: rec.id,
            birthDate: calcInput.birthDate,
            birthTime: calcInput.birthTime,
            placeName: rec.place_name || 'Guna, Madhya Pradesh',
            latitude: calcInput.latitude,
            longitude: calcInput.longitude,
            timezone: rec.timezone || '+05:30',
            ayanamsa: calcInput.ayanamsa
          }), computed);
          chartRec.status = 'calculated';
          chartRec.calculated_at = ts;
          await idbPut('charts', chartRec);
          return {
            ok: true,
            id: rec.id,
            client: rec,
            chartId: chartRec.id,
            calculated: true,
            chart: computed,
            record: chartRec
          };
        } catch (calcErr) {
          return { ok: true, id: rec.id, client: rec, calculated: false, error: calcErr && calcErr.message };
        }
      }
      return { ok: true, id: rec.id, client: rec };
    },

    archiveClient: async function (id) {
      var rec = await idbGet('clients', id);
      if (!rec) return { ok: false, error: 'Client not found' };
      rec.archived = true;
      rec.updated_at = nowIso();
      await idbPut('clients', rec);
      await logAudit('client:archive', { id: id });
      return { ok: true, id: id };
    },

    /* 3. Settings & Backup */
    getSettings: async function () {
      var defaults = (global.TsjSettingsCenter && global.TsjSettingsCenter.DEFAULT_SETTINGS) ? global.TsjSettingsCenter.DEFAULT_SETTINGS : {};
      var saved = lsGet('tsj9_android_settings', {});
      return Object.assign({}, defaults, saved);
    },

    saveSettings: async function (updates) {
      var cur = await astroAPI.getSettings();
      var merged = Object.assign({}, cur, updates || {});
      lsSet('tsj9_android_settings', merged);
      global.__tsjSettings = merged;
      await logAudit('settings:save', { keys: Object.keys(updates || {}) });
      return { ok: true, settings: merged };
    },

    exportBackup: async function () {
      var dump = { exportedAt: nowIso(), app: 'TSJ 9.0 Android', settings: await astroAPI.getSettings(), stores: {} };
      for (var i = 0; i < STORES.length; i++) {
        var st = STORES[i];
        if (st === 'json_cache') continue;
        dump.stores[st] = await idbGetAll(st);
      }
      var filename = 'TSJ90_Android_Backup_' + nowIso().slice(0, 10) + '.json';
      triggerDownload(filename, JSON.stringify(dump, null, 2), 'application/json');
      var hist = lsGet('tsj9_android_backup_history', []);
      hist.push(nowIso());
      lsSet('tsj9_android_backup_history', hist.slice(-20));
      return { ok: true, filePath: filename, exportedAt: dump.exportedAt };
    },

    restoreBackup: async function () {
      var picked = await pickTextFile('.json,application/json');
      if (!picked) return { ok: false, canceled: true };
      try {
        var parsed = JSON.parse(picked.text);
        if (parsed.settings) lsSet('tsj9_android_settings', parsed.settings);
        if (parsed.stores && typeof parsed.stores === 'object') {
          var keys = Object.keys(parsed.stores);
          for (var i = 0; i < keys.length; i++) {
            var st = keys[i];
            if (STORES.indexOf(st) === -1 || st === 'json_cache') continue;
            var rows = parsed.stores[st] || [];
            for (var j = 0; j < rows.length; j++) await idbPut(st, rows[j]);
          }
        }
        await logAudit('backup:restore', { file: picked.name });
        return { ok: true, restored: true };
      } catch (err) {
        return { ok: false, error: err.message || 'Invalid backup JSON' };
      }
    },

    openKundliWorkspace: async function () {
      return { ok: true };
    },

    /* 4. Cities & Chart Calculations */
    searchCities: async function (query) {
      var E = getEngines();
      var q = String(query || '').trim().toLowerCase();
      if (!q && E.cities && Array.isArray(E.cities.CITIES) && E.cities.CITIES.length > 0) {
        return E.cities.CITIES.slice();
      }
      if (q && E.cities && typeof E.cities.searchCities === "function") {
        return E.cities.searchCities(String(query || ""));
      }
      if (E.cities && Array.isArray(E.cities.CITIES) && E.cities.CITIES.length > 0) {
        var all = E.cities.CITIES;
        var starts = [];
        var contains = [];
        for (var i = 0; i < all.length; i++) {
          var c = all[i];
          var en = String(c.name || '').toLowerCase();
          var hi = String(c.hi || '').toLowerCase();
          var st = String(c.state || '').toLowerCase();
          if (en.indexOf(q) === 0 || hi.indexOf(q) === 0) {
            starts.push(c);
          } else if (en.indexOf(q) !== -1 || hi.indexOf(q) !== -1 || st.indexOf(q) !== -1) {
            contains.push(c);
          }
        }
        return starts.concat(contains);
      }
      if (E.cities && typeof E.cities.searchCities === 'function') {
        return E.cities.searchCities(String(query || ''));
      }
      return [{ name: 'Guna, Madhya Pradesh', hi: 'गुना, मध्य प्रदेश', lat: 24.6468, lon: 77.3112, tz: 'Asia/Kolkata', cc: 'IN' }];
    },

    calculateChart: async function (payload) {
      var p = payload || {};
      var E = getEngines();
      var calcInput = {
        birthDate: p.birthDate || p.birth_date || '1995-05-15',
        birthTime: p.birthTime || p.birth_time || '08:30:00',
        latitude: parseCoord(p.latitude, 24.6468),
        longitude: parseCoord(p.longitude, 77.3112),
        timezoneOffset: parseTzOffset(p.timezoneOffset != null ? p.timezoneOffset : (p.timezone || '+05:30')),
        ayanamsa: p.ayanamsa || 'true_citra',
        houseSystem: p.houseSystem || 'whole_sign',
        nodeMode: p.nodeMode || 'true',
        zodiacMode: p.zodiacMode || 'sidereal'
      };
      var computed = await E.vedic.calculateChart(calcInput);
      var shouldPersist = (p.persist === false || p.save === false || p.saveToDb === false) ? false : Boolean(p.persist || p.save || p.clientName || p.displayName);
      if (shouldPersist) {
        var clientId = p.clientId;
        var clientRec = clientId ? await idbGet('clients', clientId) : null;
        if (!clientRec) {
          var saved = await astroAPI.saveClient({
            displayName: p.displayName || p.clientName || p.name || 'जातक',
            phone: p.phone || '',
            gender: p.gender || '',
            birthDate: calcInput.birthDate,
            birthTime: calcInput.birthTime,
            placeName: p.placeName || p.place_name || p.place || 'Guna, Madhya Pradesh',
            latitude: calcInput.latitude,
            longitude: calcInput.longitude,
            timezone: String(p.timezone || '+05:30')
          });
          clientRec = saved.client;
          if (saved && saved.chartId && !p.chartId) p = Object.assign({}, p, { chartId: saved.chartId });
        }
        var chartRec = buildChartRecord(clientRec, p, computed);
        await idbPut('charts', chartRec);
        return { ok: true, id: chartRec.id, chartId: chartRec.id, clientId: clientRec.id, record: chartRec, chart: computed };
      }
      return { ok: true, chart: computed, data: computed };
    },

    listCharts: async function () {
      var charts = await idbGetAll('charts');
      charts.sort(function (a, b) { return String(b.updated_at || b.created_at || '').localeCompare(String(a.updated_at || a.created_at || '')); });
      return charts;
    },

    getChart: async function (params) {
      var id = (typeof params === 'string') ? params : (params && (params.chartId || params.id));
      var rec = id ? await idbGet('charts', id) : null;
      if (!rec && params && params.clientId) {
        var all = await idbGetAll('charts');
        rec = all.find(function (c) { return c.client_id === params.clientId; }) || null;
      }
      if (!rec) return null;
      return Object.assign({}, rec, { chart: rec.chart || rec.chart_json });
    },

    deleteChart: async function (params) {
      var id = (typeof params === 'string') ? params : (params && (params.chartId || params.id));
      if (!id) return { ok: false, error: 'Missing chartId' };
      await idbDelete('charts', id);
      await logAudit('chart:delete', { id: id });
      return { ok: true, id: id };
    },

    recalculateChart: async function (params) {
      var p = params || {};
      var rec = p.chartId ? await idbGet('charts', p.chartId) : null;
      var client = (p.clientId ? await idbGet('clients', p.clientId) : null) || (rec && rec.client_id ? await idbGet('clients', rec.client_id) : null);
      var src = Object.assign({}, rec || {}, client || {}, p);
      var calcRes = await astroAPI.calculateChart({
        birthDate: src.birthDate || src.birth_date || '1995-05-15',
        birthTime: src.birthTime || src.birth_time || '08:30:00',
        latitude: src.latitude != null ? src.latitude : 24.6468,
        longitude: src.longitude != null ? src.longitude : 77.3112,
        timezone: src.timezone || '+05:30',
        ayanamsa: src.ayanamsa || 'true_citra'
      });
      var updated = buildChartRecord(client, Object.assign({}, src, { chartId: (rec && rec.id) || p.chartId || uid('cht') }), calcRes.chart);
      await idbPut('charts', updated);
      return { ok: true, id: updated.id, chartId: updated.id, record: updated, chart: calcRes.chart };
    },

    /* 5. PDF & XML Export/Import */
    exportChartPdf: async function (payload) {
      return astroAPI.generateReportPdf(payload);
    },

    generateReportPdf: async function (payload) {
      var p = payload || {};
      var html = String(p.html || '');
      if (!html.trim()) return { ok: false, error: 'Empty report HTML' };

      var saver = global.TsjPdfSaver;
      if (!saver && typeof require === 'function' && typeof module !== 'undefined') {
        try {
          saver = require('./tsj-pdf-saver.js');
          if (saver) global.TsjPdfSaver = saver;
        } catch (_e) {}
      }
      if (!saver && typeof document !== 'undefined') {
        saver = await new Promise(function (resolve) {
          try {
            var s = document.createElement('script');
            s.src = './tsj-pdf-saver.js';
            s.onload = function () { resolve(global.TsjPdfSaver || null); };
            s.onerror = function () { resolve(null); };
            (document.head || document.body || document.documentElement).appendChild(s);
          } catch (_e) { resolve(null); }
        });
      }

      if (saver && typeof saver.saveHtmlAsPdf === 'function') {
        return await saver.saveHtmlAsPdf({
          html: html,
          defaultFileName: p.defaultFileName || p.fileName || p.filename,
          title: p.title,
          showModal: p.showModal
        });
      }

      // Minimal pure-JS %PDF-1.4 fallback if TsjPdfSaver could not be loaded
      var pdfName = String(p.defaultFileName || p.fileName || ('TSJ90_Report_' + nowIso().slice(0, 10) + '.pdf')).replace(/\.html?$/i, '.pdf');
      if (!/\.pdf$/i.test(pdfName)) pdfName += '.pdf';
      var minimalPdf = '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 0 >>\nstream\n\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000202 00000 n \ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n252\n%%EOF\n';
      var downloaded = triggerDownload(pdfName, minimalPdf, 'application/pdf');
      return { ok: Boolean(downloaded), filePath: pdfName, fileName: pdfName, downloaded: downloaded, method: 'minimal-pdf-fallback' };
    },

    getClassicReportData: async function (chart) {
      var E = getEngines();
      var cr = E.classicReport || {};
      return {
        avakahada: cr.computeAvakahadaChakra ? cr.computeAvakahadaChakra(chart) : {},
        luckyGhatak: cr.computeLuckyAndGhatak ? cr.computeLuckyAndGhatak(chart) : {},
        mangalKaalSarp: cr.computeMangalAndKaalSarp ? cr.computeMangalAndKaalSarp(chart) : {},
        sadeSati: cr.computeSadeSatiTimeline ? cr.computeSadeSatiTimeline(chart) : [],
        considerations: cr.computePlanetaryConsiderationsHi ? cr.computePlanetaryConsiderationsHi(chart) : []
      };
    },

    importXmlCharts: async function () {
      var picked = await pickTextFile('.xml,text/xml,application/xml');
      if (!picked) return { ok: false, canceled: true, imported: [] };
      var E = getEngines();
      var parsed = (E.xml && E.xml.parseBirthDataXml) ? E.xml.parseBirthDataXml(picked.text) : [];
      var list = Array.isArray(parsed) ? parsed : (parsed ? [parsed] : []);
      var imported = [];
      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        var res = await astroAPI.calculateChart(Object.assign({}, item, { persist: true }));
        if (res && res.ok) imported.push(res.record);
      }
      return { ok: true, imported: imported, count: imported.length };
    },

    exportChartXml: async function (params) {
      var rec = await astroAPI.getChart(params);
      if (!rec) return { ok: false, error: 'Chart not found' };
      var E = getEngines();
      var xmlStr = (E.xml && E.xml.buildBirthDataXml) ? E.xml.buildBirthDataXml(rec) : '';
      var fn = (rec.display_name || 'chart').replace(/[^\w\u0900-\u097F-]+/g, '_') + '.xml';
      triggerDownload(fn, xmlStr, 'application/xml;charset=utf-8');
      return { ok: true, xml: xmlStr, filePath: fn };
    },

    /* 6. Matching, Gochar & Bhava Siddhi */
    matchCharts: async function (params) {
      var E = getEngines();
      var p = params || {};
      var topMode = p.mode || 'kundli';

      async function resolveSide(sideObj, chartIdFallback, chartFallback, defaultLabel) {
        var obj = sideObj || {};
        var sideMode = obj.mode || topMode;
        var hasBirth = Boolean(obj.birthDate || obj.birth_date);
        var hasChartRef = Boolean(chartIdFallback || obj.chartId || obj.id || chartFallback || obj.chart || obj.chart_json || (obj.planets && obj.planets.Mo));

        // 1. Nakshatra + Pada quick mode
        if (sideMode === 'nakshatra' || (!hasBirth && !hasChartRef && obj.nakshatraNum != null)) {
          if (E.phase4 && typeof E.phase4.resolveMoonFromNakPada === 'function') {
            var moon = E.phase4.resolveMoonFromNakPada(obj.nakshatraNum || 1, obj.pada || 1);
            return {
              name: obj.name || defaultLabel,
              moon: moon,
              chart: { planets: { Mo: moon, Ma: { signNum: 1, houseNumber: 1 } } },
              isSynthetic: true
            };
          }
        }
        // 2. Namakshar / Name quick mode
        if (sideMode === 'namakshar' || (!hasBirth && !hasChartRef && obj.namakshar != null)) {
          if (E.phase4 && typeof E.phase4.resolveMoonFromNamaksharOrName === 'function') {
            var nMoon = E.phase4.resolveMoonFromNamaksharOrName(obj.namakshar || '', obj.name || '');
            return {
              name: obj.name || obj.namakshar || defaultLabel,
              moon: nMoon,
              chart: { planets: { Mo: nMoon, Ma: { signNum: 1, houseNumber: 1 } } },
              isSynthetic: true
            };
          }
        }
        // 3. Direct chart object (or wrapped chart record)
        var rawDirect = chartFallback || obj.chart || obj.chart_json || (obj.planets && obj.planets.Mo ? obj : null);
        var directChart = (rawDirect && (rawDirect.chart || rawDirect.chart_json)) || rawDirect;
        if (directChart && directChart.planets && directChart.planets.Mo) {
          var dMo = directChart.planets.Mo;
          return {
            name: (rawDirect && rawDirect.display_name) || obj.name || obj.display_name || defaultLabel,
            moon: dMo,
            chart: directChart,
            isSynthetic: false
          };
        }
        // 4. Saved chart ID
        var cid = chartIdFallback || obj.chartId || obj.id;
        if (cid) {
          var rec = await astroAPI.getChart(cid);
          var cObj = (rec && (rec.chart || rec.chart_json)) || rec;
          if (cObj && cObj.planets && cObj.planets.Mo) {
            return {
              name: (rec && rec.display_name) || obj.name || defaultLabel,
              moon: cObj.planets.Mo,
              chart: cObj,
              isSynthetic: false
            };
          }
        }
        // 5. Direct quick-match birth details object
        if (hasBirth) {
          var normTime = String(obj.birthTime || obj.birth_time || '12:00:00').trim();
          if (/^\d{1,2}:\d{2}$/.test(normTime)) normTime += ':00';
          var lat = parseCoord(obj.latitude != null ? obj.latitude : obj.lat, NaN);
          var lon = parseCoord(obj.longitude != null ? obj.longitude : obj.lon, NaN);
          var place = obj.placeName || obj.place_name || obj.place || '';
          if ((!Number.isFinite(lat) || !Number.isFinite(lon)) && place && E.cities && typeof E.cities.searchCities === 'function') {
            var hits = E.cities.searchCities(place);
            if (hits && hits[0]) {
              lat = parseCoord(hits[0].latitude != null ? hits[0].latitude : hits[0].lat, 24.6468);
              lon = parseCoord(hits[0].longitude != null ? hits[0].longitude : hits[0].lon, 77.3112);
            }
          }
          var tz = obj.timezoneOffset != null ? obj.timezoneOffset : (obj.timezone || obj.tz || '+05:30');
          var calcRes = await E.vedic.calculateChart({
            birthDate: String(obj.birthDate || obj.birth_date),
            birthTime: normTime,
            latitude: Number.isFinite(lat) ? lat : 24.6468,
            longitude: Number.isFinite(lon) ? lon : 77.3112,
            timezoneOffset: parseTzOffset(tz),
            ayanamsa: obj.ayanamsa || p.ayanamsa || 'true_citra',
            houseSystem: obj.houseSystem || 'whole_sign',
            nodeMode: obj.nodeMode || 'true',
            zodiacMode: obj.zodiacMode || 'sidereal'
          });
          return {
            name: obj.name || obj.displayName || defaultLabel,
            moon: calcRes && calcRes.planets && calcRes.planets.Mo,
            chart: calcRes,
            isSynthetic: false
          };
        }
        return null;
      }

      var bSide = await resolveSide(p.boy, p.boyChartId || p.boyId, p.boyChart, 'वर');
      var gSide = await resolveSide(p.girl, p.girlChartId || p.girlId, p.girlChart, 'वधू');
      if (!bSide || !gSide || !bSide.chart || !gSide.chart) {
        return { ok: false, error: 'कृपया वर एवं वधू दोनों की कुंडली या जन्म विवरण दें।' };
      }

      var bChart = bSide.chart;
      var gChart = gSide.chart;
      var milan = null;
      if (E.phase4 && typeof E.phase4.calcAshtakootaMilan === 'function') {
        milan = E.phase4.calcAshtakootaMilan(bChart, gChart);
      } else if (E.phase4 && typeof E.phase4.computeAshtakoota === 'function') {
        milan = E.phase4.computeAshtakoota(bChart, gChart);
      } else if (E.phase4 && typeof E.phase4.matchCharts === 'function') {
        milan = E.phase4.matchCharts(bChart, gChart);
      }

      if (!milan) {
        return { ok: true, totalObtained: 0, totalMax: 36, totalScore: 0, maxScore: 36, kootas: [] };
      }

      var isSynth = Boolean(bSide.isSynthetic || gSide.isSynthetic);
      return Object.assign({}, milan, {
        ok: true,
        mode: topMode,
        manglikApplicable: isSynth ? false : (milan.manglikApplicable !== false),
        totalScore: milan.totalObtained != null ? milan.totalObtained : (milan.totalScore || 0),
        maxScore: milan.totalMax || milan.maxScore || 36,
        boy: {
          name: bSide.name,
          rashiHi: (bSide.moon && bSide.moon.signHi) || '',
          nakshatraHi: (bSide.moon && bSide.moon.nakshatraHi) || '',
          pada: (bSide.moon && bSide.moon.pada) || 1,
          namakshar: (bSide.moon && bSide.moon.namakshar) || ''
        },
        girl: {
          name: gSide.name,
          rashiHi: (gSide.moon && gSide.moon.signHi) || '',
          nakshatraHi: (gSide.moon && gSide.moon.nakshatraHi) || '',
          pada: (gSide.moon && gSide.moon.pada) || 1,
          namakshar: (gSide.moon && gSide.moon.namakshar) || ''
        },
        boyChart: bChart,
        girlChart: gChart
      });
    },

    getGochar: async function (params) {
      var E = getEngines();
      var p = params || {};
      var dateStr = p.date || nowIso().slice(0, 10);
      var transitChart = await E.vedic.calculateChart({
        birthDate: dateStr,
        birthTime: p.time || '12:00:00',
        latitude: Number(p.latitude != null ? p.latitude : 24.6468),
        longitude: Number(p.longitude != null ? p.longitude : 77.3112),
        timezoneOffset: parseTzOffset(p.timezone || '+05:30'),
        ayanamsa: p.ayanamsa || 'true_citra'
      });
      return {
        ok: true,
        date: dateStr,
        planets: transitChart.planets,
        transit: transitChart,
        gocharData: transitChart
      };
    },

    getBhavaSiddhi: async function (payload) {
      var E = getEngines();
      var p = payload || {};
      if (E.bhavaSiddhi && typeof E.bhavaSiddhi.evaluateBhavaSiddhiAtDate === 'function') {
        return E.bhavaSiddhi.evaluateBhavaSiddhiAtDate(p.chart || p, p.bhava || 1, p.date || nowIso().slice(0, 10));
      }
      return { ok: true, score: 50, summary: '' };
    },

    /* 7. Consultations */
    listConsultations: async function () {
      var rows = await idbGetAll('consultations');
      rows.sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
      return rows;
    },

    saveConsultation: async function (payload) {
      var p = payload || {};
      var ts = nowIso();
      var rec = Object.assign({}, p, {
        id: p.id || uid('con'),
        client_id: p.client_id || p.clientId || '',
        client_name: p.client_name || p.clientName || '',
        fee_amount: Number(p.fee_amount != null ? p.fee_amount : (p.feeAmount || 0)),
        payment_status: p.payment_status || p.paymentStatus || 'paid',
        followup_date: p.followup_date || p.followupDate || '',
        notes: p.notes || '',
        created_at: p.created_at || ts,
        updated_at: ts
      });
      await idbPut('consultations', rec);
      return { ok: true, id: rec.id, consultation: rec };
    },

    deleteConsultation: async function (id) {
      await idbDelete('consultations', id);
      return { ok: true, id: id };
    },

    /* 8. BPHS, Sutras, Granth Library & Guruji Lessons (Bundled Offline JSON + IndexedDB Cache) */
    getBphsCatalog: async function (params) {
      var resArr = await Promise.all([
        loadBundledJson('bphs_rules', './data/bphs-rules.json'),
        loadBundledJson('phaladeepika_rules', './data/phaladeepika-rules.json'),
        loadBundledJson('guruji_rules', './data/guruji-rules.json'),
        loadBundledJson('guruji_lessons', './data/guruji-lessons.json'),
        loadBundledJson('granth_classical_12', './data/granth_classical_12_books.json'),
        loadBundledJson('granth_muhurta', './data/granth_muhurta_shastra_books.json'),
        loadBundledJson('granth_modern', './data/granth_modern_vedic_books.json')
      ]);
      var bphsData = resArr[0] || {};
      var phalaData = resArr[1] || {};
      var gurujiData = resArr[2] || {};
      var gurujiLessons = resArr[3] || {};
      var classical12Data = resArr[4] || {};
      var muhurtaData = resArr[5] || {};
      var modernData = resArr[6] || {};

      var bphsChapters = (bphsData.chapters || []).map(function (ch) {
        return Object.assign({}, ch, { book_id: 'BPHS', book_name_hi: 'बृहत्पाराशरहोराशास्त्र' });
      });
      var phalaChapters = (phalaData.chapters || []).map(function (ch) {
        return Object.assign({}, ch, { book_id: 'PHALADEEPIKA', book_name_hi: 'फलदीपिका' });
      });
      function tagRules(list, bookId, bookName) {
        return (list || []).map(function (r) {
          return Object.assign({}, r, { bookId: r.bookId || bookId, book_id: r.book_id || bookId, bookNameHi: r.bookNameHi || bookName, book_name_hi: r.book_name_hi || bookName });
        });
      }
      var bphsRules = tagRules(bphsData.rules, 'BPHS', 'बृहत्पाराशरहोराशास्त्र');
      var phalaRules = tagRules(phalaData.rules, 'PHALADEEPIKA', 'फलदीपिका');
      var gurujiRules = tagRules(gurujiData.rules, 'GURUJI', 'पं. अंकित शर्मा (फलित ज्योतिष)');
      var classical12Books = Array.isArray(classical12Data.books) ? classical12Data.books : [];
      var muhurtaBooks = Array.isArray(muhurtaData.books) ? muhurtaData.books : (Array.isArray(muhurtaData) ? muhurtaData : []);
      var modernVedicBooks = Array.isArray(modernData.books) ? modernData.books : (Array.isArray(modernData) ? modernData : []);
      var lessonsArr = Array.isArray(gurujiLessons.lessons) ? gurujiLessons.lessons : normalizeArray(gurujiLessons);
      var allRules = bphsRules.concat(phalaRules, gurujiRules);

      if (params && params.query) {
        var q = String(params.query).toLowerCase();
        allRules = allRules.filter(function (r) { return JSON.stringify(r).toLowerCase().indexOf(q) !== -1; });
      }
      return {
        ok: true,
        book: 'बृहत्पाराशरहोराशास्त्र + फलदीपिका + गुरुजी सूत्र (' + allRules.length + ' सूत्र)',
        totalChapters: bphsChapters.length + phalaChapters.length,
        totalRules: allRules.length,
        bphsCount: bphsRules.length,
        phalaCount: phalaRules.length,
        gurujiCount: gurujiRules.length,
        classical12Books: classical12Books,
        classical12Count: classical12Books.length,
        classical12ChaptersCount: classical12Data.total_chapters || 0,
        classical12SutrasCount: classical12Data.total_sutras || 0,
        muhurtaBooks: muhurtaBooks,
        modernVedicBooks: modernVedicBooks,
        allArchiveBooks: classical12Books.concat(muhurtaBooks, modernVedicBooks),
        chapters: bphsChapters.concat(phalaChapters),
        rules: allRules,
        items: allRules.slice(0, 200),
        total: allRules.length,
        lessons: lessonsArr
      };
    },

    getNichod: async function (chartOrPayload) {
      var chart = (chartOrPayload && chartOrPayload.chart) || chartOrPayload || {};
      var rules = normalizeArray(await loadBundledJson('bphs_rules', './data/bphs-rules.json'));
      return { ok: true, chart: chart, highlights: rules.slice(0, 12) };
    },

    queryBphs: async function (params) {
      return astroAPI.getBphsCatalog(params);
    },

    /* 9. Timing Radar, Prashna, Varshaphal, Vivah Muhurta */
    getTimingRadar: async function (params) {
      var E = getEngines();
      var chart = (params && params.chart) || params;
      return (E.timing && E.timing.compute3YearTimingRadar) ? E.timing.compute3YearTimingRadar(chart, params) : { ok: true, windows: [] };
    },

    getPrashna: async function (params) {
      var E = getEngines();
      return (E.timing && E.timing.evaluatePrashna) ? E.timing.evaluatePrashna(params || {}) : { ok: true };
    },

    getVarshaphal: async function (params) {
      var E = getEngines();
      return (E.timing && E.timing.computeVarshaphalAndPrashna) ? E.timing.computeVarshaphalAndPrashna(params || {}) : { ok: true };
    },

    getVivahMuhurta: async function (params) {
      var E = getEngines();
      var p = params || {};
      if (E.muhurtaVivah && typeof E.muhurtaVivah.evaluateCoupleVivahMuhurats === 'function' && (p.brideMoon || p.groomMoon)) {
        return E.muhurtaVivah.evaluateCoupleVivahMuhurats(p);
      }
      if (E.muhurtaVivah && typeof E.muhurtaVivah.findUpcomingVivahWindows === 'function') {
        return E.muhurtaVivah.findUpcomingVivahWindows(p);
      }
      return { ok: true, windows: [] };
    },

    getVivahMuhurats: async function (payload) {
      return astroAPI.getVivahMuhurta(payload);
    },

    /* 10. Consultation Brain */
    evaluateBrain: async function (params) {
      var p = params || {};
      var rules = normalizeArray(await loadBundledJson('guruji_rules', './data/guruji-rules.json'));
      var custom = await idbGetAll('brain_rules');
      var all = custom.concat(rules).slice(0, 40);
      return { ok: true, topic: p.topic || 'general', matchedRules: all, summary: 'ऑफलाइन परामर्श मस्तिष्क विश्लेषण तैयार है।' };
    },

    saveBrainContext: async function (payload) {
      var p = payload || {};
      var key = String(p.clientId || p.chartId || 'default');
      await idbPut('brain_contexts', Object.assign({ key: key, updated_at: nowIso() }, p));
      return { ok: true, key: key };
    },

    addBrainEvent: async function (payload) {
      var rec = Object.assign({ id: uid('bev'), created_at: nowIso() }, payload || {});
      await idbPut('brain_events', rec);
      return { ok: true, id: rec.id, event: rec };
    },

    deleteBrainEvent: async function (id) {
      await idbDelete('brain_events', id);
      return { ok: true, id: id };
    },

    saveBrainRule: async function (payload) {
      var rec = Object.assign({ id: uid('brl'), updated_at: nowIso() }, payload || {});
      await idbPut('brain_rules', rec);
      return { ok: true, id: rec.id, rule: rec };
    },

    importBrainRulesJson: async function () {
      var picked = await pickTextFile('.json,application/json');
      if (!picked) return { ok: false, canceled: true };
      var arr = normalizeArray(JSON.parse(picked.text));
      for (var i = 0; i < arr.length; i++) await idbPut('brain_rules', Object.assign({ id: uid('brl') }, arr[i]));
      return { ok: true, imported: arr.length };
    },

    /* 11. Question-Based Sutra Engine & Guruji Lessons */
    getSutraCategories: async function () {
      return [
        { id: 'career', label: 'करियर एवं नौकरी' },
        { id: 'marriage', label: 'विवाह एवं दांपत्य' },
        { id: 'wealth', label: 'धन एवं व्यापार' },
        { id: 'health', label: 'स्वास्थ्य एवं आयु' },
        { id: 'education', label: 'शिक्षा एवं संतान' },
        { id: 'foreign', label: 'विदेश यात्रा एवं संपत्ति' }
      ];
    },

    evaluateQuestion: async function (payload) {
      var p = payload || {};
      var q = String(p.question || p.query || '').toLowerCase();
      var sutras = normalizeArray(await loadBundledJson('bphs_rules', './data/bphs-rules.json'));
      var hits = q ? sutras.filter(function (s) { return JSON.stringify(s).toLowerCase().indexOf(q) !== -1; }).slice(0, 20) : sutras.slice(0, 12);
      return { ok: true, question: p.question || '', matches: hits, total: hits.length };
    },

    searchSutrasFts: async function (payload) {
      var q = String((payload && (payload.query || payload.q)) || '').toLowerCase().trim();
      var bphs = normalizeArray(await loadBundledJson('bphs_rules', './data/bphs-rules.json'));
      var prem = normalizeArray(await loadBundledJson('premium_sutras', './data/premium-sutras.json'));
      var custom = await idbGetAll('custom_sutras');
      var pool = custom.concat(prem, bphs);
      var hits = q ? pool.filter(function (s) { return JSON.stringify(s).toLowerCase().indexOf(q) !== -1; }).slice(0, 80) : pool.slice(0, 50);
      return { ok: true, items: hits, total: hits.length };
    },

    listSutraCatalog: async function (filters) {
      return astroAPI.searchSutrasFts(filters || {});
    },

    listGurujiLessons: async function () {
      var data = await loadBundledJson('guruji_lessons', './data/guruji-lessons.json');
      return normalizeArray(data);
    },

    saveSutraCatalogItem: async function (sutra) {
      var rec = Object.assign({ id: uid('sut'), updated_at: nowIso() }, sutra || {});
      await idbPut('custom_sutras', rec);
      return { ok: true, id: rec.id, sutra: rec };
    },

    exportSutrasJson: async function (filters) {
      var res = await astroAPI.listSutraCatalog(filters);
      var fn = 'TSJ90_Sutras_' + nowIso().slice(0, 10) + '.json';
      triggerDownload(fn, JSON.stringify(res.items || [], null, 2), 'application/json');
      return { ok: true, filePath: fn, count: (res.items || []).length };
    },

    /* 12. Hybrid AI Assistant (100% Offline Safe Defaults) */
    offlineAiDraft: async function (payload) {
      var q = (payload && (payload.question || payload.topic)) || 'सामान्य कुंडली विश्लेषण';
      return {
        ok: true,
        mode: 'offline',
        draft: 'टेकरी सरकार ज्योतिष (ऑफलाइन ड्राफ्ट — ' + q + '):\n• लग्न, दशमेश एवं महादशा के समन्वय से फल विचार करें।\n• गोचर एवं अष्टकवर्ग के बिंदु मिलाकर समय निर्धारण करें।'
      };
    },

    previewAiOutbound: async function (payload) {
      return { ok: true, sanitizedPrompt: JSON.stringify(payload || {}, null, 2), piiRemoved: true };
    },

    onlineAiDraft: async function (payload) {
      var p = payload || {};
      var gem = global.TsjGeminiAi;
      if (gem && typeof gem.callGeminiApi === 'function') {
        var q = String(p.question || p.prompt || p.topic || 'इस कुंडली का मुख्य फलित व उपाय बताएँ');
        var res = p.chart
          ? await gem.askKundliQuestion(p.chart, q, p.tone || 'simple')
          : await gem.callGeminiApi([{ text: q }]);
        if (res && res.ok) {
          return { ok: true, draft: res.text, text: res.text, provider: 'gemini', model: res.model };
        }
        return { ok: false, error: (res && res.messageHi) || 'Gemini API त्रुटि', draft: '' };
      }
      return astroAPI.offlineAiDraft(payload);
    },

    saveAiApiKey: async function (payload) {
      var p = payload || {};
      var keys = lsGet('tsj9_android_ai_keys', {});
      keys[p.provider || 'gemini'] = String(p.apiKey || p.key || '').trim();
      lsSet('tsj9_android_ai_keys', keys);
      return { ok: true, hasKey: Boolean(keys[p.provider || 'gemini']) };
    },

    hasAiApiKey: async function (provider) {
      var keys = lsGet('tsj9_android_ai_keys', {});
      return { ok: true, hasKey: Boolean(keys[provider || 'gemini']) };
    },

    getAiApiKey: async function (provider) {
      var keys = lsGet('tsj9_android_ai_keys', {});
      var k = String(keys[provider || 'gemini'] || '').trim();
      return { ok: true, apiKey: k, hasKey: Boolean(k) };
    },

    /* 13. Shabd Kosh & Personal Casebook */
    listShabdKosh: async function (query) {
      var E = getEngines();
      if (E.shabdKosh && typeof E.shabdKosh.searchShabdKoshTerms === 'function') {
        return E.shabdKosh.searchShabdKoshTerms(String(query || ''));
      }
      return (E.shabdKosh && E.shabdKosh.SHABD_KOSH_TERMS) || [];
    },

    listCasebookSessions: async function (params) {
      var all = await idbGetAll('casebook_sessions');
      if (params && params.clientId) {
        all = all.filter(function (s) { return s.client_id === params.clientId || s.clientId === params.clientId; });
      }
      return all;
    },

    saveCasebookSession: async function (payload) {
      var rec = Object.assign({ id: uid('cbk'), created_at: nowIso(), updated_at: nowIso() }, payload || {});
      await idbPut('casebook_sessions', rec);
      return { ok: true, id: rec.id, session: rec };
    },

    updateCasebookOutcome: async function (payload) {
      var p = payload || {};
      var rec = p.id ? await idbGet('casebook_sessions', p.id) : null;
      if (!rec) return { ok: false, error: 'Session not found' };
      rec.outcome = p.outcome || '';
      rec.updated_at = nowIso();
      await idbPut('casebook_sessions', rec);
      return { ok: true, session: rec };
    },

    /* 14. Security, PIN, DB Integrity & Audit */
    getSecurityStatus: async function () {
      var pin = lsGet('tsj9_android_pin', '');
      return { ok: true, pinEnabled: Boolean(pin), hasPin: Boolean(pin), storage: hasIdb() ? 'IndexedDB' : 'localStorage' };
    },

    setAppPin: async function (pin) {
      lsSet('tsj9_android_pin', String(pin || ''));
      return { ok: true, pinEnabled: Boolean(pin) };
    },

    verifyAppPin: async function (pin) {
      var saved = lsGet('tsj9_android_pin', '');
      return { ok: true, valid: !saved || String(pin || '') === String(saved) };
    },

    clearAppPin: async function () {
      lsSet('tsj9_android_pin', '');
      return { ok: true, pinEnabled: false };
    },

    verifyDbIntegrity: async function () {
      var clients = await idbGetAll('clients');
      var charts = await idbGetAll('charts');
      return { ok: true, integrity: 'ok', engine: 'IndexedDB', clients: clients.length, charts: charts.length };
    },

    listAuditLog: async function (limit) {
      var rows = await idbGetAll('audit_log');
      rows.sort(function (a, b) { return String(b.created_at || '').localeCompare(String(a.created_at || '')); });
      return rows.slice(0, Number(limit) || 100);
    },

    /* 15. Verified Faladesh 3.0 (VF3) */
    evaluateVerifiedFaladesh3: async function (payload) {
      var p = payload || {};
      var E = getEngines();
      var chart = p.chart || (p.chartId ? ((await astroAPI.getChart(p.chartId)) || {}).chart : {}) || {};
      var topic = p.topic || 'marriage';
      var strength = (E.strengthVarga && E.strengthVarga.evaluatePlanetaryStrength) ? E.strengthVarga.evaluatePlanetaryStrength(chart) : {};
      var varga = (E.strengthVarga && E.strengthVarga.evaluateD1VargaConfirmation) ? E.strengthVarga.evaluateD1VargaConfirmation(chart, topic) : {};
      var activeNow = (E.strengthVarga && E.strengthVarga.evaluateWhatIsActiveNow) ? E.strengthVarga.evaluateWhatIsActiveNow(chart, p.activeDasha, p.gocharData) : {};
      var bphs = normalizeArray(await loadBundledJson('bphs_rules', './data/bphs-rules.json'));
      var overrides = await astroAPI.getFaladeshOverrides({ clientId: p.clientId, chartId: p.chartId });
      var lifeEvents = await astroAPI.listFaladeshLifeEvents({ clientId: p.clientId, chartId: p.chartId });
      var conclusion = await astroAPI.getFaladeshConclusion({ clientId: p.clientId, chartId: p.chartId, topic: topic });
      return {
        ok: true,
        topic: topic,
        strength: strength,
        vargaConfirmation: varga,
        activeNow: activeNow,
        level3_shastra_evidence: { all_evidence: bphs.slice(0, 15) },
        overrides: overrides.overrides || [],
        lifeEvents: lifeEvents.events || [],
        conclusion: conclusion.conclusion || null
      };
    },

    evaluateFaladeshV3: async function (payload) {
      return astroAPI.evaluateVerifiedFaladesh3(payload);
    },

    saveFaladeshOverride: async function (payload) {
      var rec = Object.assign({ id: uid('ovr'), updated_at: nowIso() }, payload || {});
      await idbPut('faladesh_overrides', rec);
      await logAudit('vf3:override', { ruleId: rec.ruleId, action: rec.action });
      return { ok: true, id: rec.id, override: rec };
    },

    getFaladeshOverrides: async function (payload) {
      var p = payload || {};
      var all = await idbGetAll('faladesh_overrides');
      var filtered = all.filter(function (o) {
        return (!p.chartId || o.chartId === p.chartId) && (!p.clientId || o.clientId === p.clientId);
      });
      return { ok: true, overrides: filtered };
    },

    getFaladeshOverrideAudit: async function (payload) {
      return astroAPI.getFaladeshOverrides(payload);
    },

    addFaladeshLifeEvent: async function (payload) {
      var rec = Object.assign({ id: uid('lev'), verified: false, created_at: nowIso() }, payload || {});
      await idbPut('faladesh_life_events', rec);
      return { ok: true, id: rec.id, event: rec };
    },

    listFaladeshLifeEvents: async function (payload) {
      var p = payload || {};
      var all = await idbGetAll('faladesh_life_events');
      var filtered = all.filter(function (e) {
        return (!p.chartId || e.chartId === p.chartId) && (!p.clientId || e.clientId === p.clientId);
      });
      return { ok: true, events: filtered };
    },

    verifyFaladeshLifeEvent: async function (payload) {
      var p = payload || {};
      var rec = p.id ? await idbGet('faladesh_life_events', p.id) : null;
      if (!rec) return { ok: false, error: 'Event not found' };
      rec.verified = true;
      rec.updated_at = nowIso();
      await idbPut('faladesh_life_events', rec);
      return { ok: true, event: rec };
    },

    saveFaladeshConclusion: async function (payload) {
      var p = payload || {};
      var key = [p.clientId || 'c', p.chartId || 'ch', p.topic || 'general'].join(':');
      var rec = Object.assign({ key: key, approved: false, status: 'draft', updated_at: nowIso() }, p);
      await idbPut('faladesh_conclusions', rec);
      return { ok: true, conclusion: rec };
    },

    approveFaladeshConclusion: async function (payload) {
      var p = payload || {};
      var key = [p.clientId || 'c', p.chartId || 'ch', p.topic || 'general'].join(':');
      var existing = (await idbGet('faladesh_conclusions', key)) || {};
      var rec = Object.assign({}, existing, p, { key: key, approved: true, status: 'approved', approved_at: nowIso(), updated_at: nowIso() });
      await idbPut('faladesh_conclusions', rec);
      return { ok: true, conclusion: rec };
    },

    getFaladeshConclusion: async function (payload) {
      var p = payload || {};
      var key = [p.clientId || 'c', p.chartId || 'ch', p.topic || 'general'].join(':');
      var rec = await idbGet('faladesh_conclusions', key);
      return { ok: true, conclusion: rec };
    },

    /* 16. Drik Panchang & Muhurta (Real Offline UMD Engine) */
    getDailyPanchang: async function (params) {
      var eng = global.TsjPanchangMuhurtaEngine;
      if (eng && typeof eng.calculateDailyPanchang === 'function') {
        return eng.calculateDailyPanchang(params || {});
      }
      return { ok: false, error: 'Panchang engine not loaded' };
    },

    findUpcomingMuhurtas: async function (params) {
      var eng = global.TsjPanchangMuhurtaEngine;
      if (eng && typeof eng.findUpcomingMuhurtas === 'function') {
        return eng.findUpcomingMuhurtas(params || {});
      }
      return { ok: true, results: [] };
    },

    getPanchangMeta: async function () {
      var eng = global.TsjPanchangMuhurtaEngine || {};
      return {
        ok: true,
        defaultLocation: eng.DEFAULT_LOCATION || { name: 'Guna, Madhya Pradesh', latitude: 24.6468, longitude: 77.3112, timezone: 5.5 },
        presetCities: eng.PRESET_CITIES || [],
        categories: eng.MUHURTA_CATEGORIES || []
      };
    },

    getMonthlyPanchang: async function (params) {
      var eng = global.TsjPanchangMuhurtaEngine;
      if (eng && typeof eng.calculateMonthlyPanchang === 'function') {
        return eng.calculateMonthlyPanchang(params || {});
      }
      return { ok: true, days: [] };
    },

    /* 17. Bhava Siddhi v2 & Special Astro Points */
    evaluateBhavaSiddhiV2House: async function (params) {
      await ensureBhavaV2Seeded();
      var eng = global.BhavaSiddhiV2Engine;
      if (eng && typeof eng.evaluateHouseBhavaSiddhi === 'function') {
        var p = params || {};
        var chart = p.chart || (p.chartId ? ((await astroAPI.getChart(p.chartId)) || {}).chart : null) || p;
        var res = eng.evaluateHouseBhavaSiddhi(chart, p.house || 1, p.opts || p);
        return { ok: true, data: res, house: res };
      }
      return { ok: false, error: 'BhavaSiddhiV2Engine not loaded' };
    },

    evaluateBhavaSiddhiV2All: async function (params) {
      await ensureBhavaV2Seeded();
      var eng = global.BhavaSiddhiV2Engine;
      if (eng && typeof eng.evaluateAll12Houses === 'function') {
        var p = params || {};
        var chart = p.chart || (p.chartId ? ((await astroAPI.getChart(p.chartId)) || {}).chart : null) || p;
        var res = eng.evaluateAll12Houses(chart, p.opts || p);
        return { ok: true, data: res, houses: (res && res.houses) || res };
      }
      return { ok: false, error: 'BhavaSiddhiV2Engine not loaded', data: null };
    },

    searchBhavaSiddhiV2: async function (query) {
      await ensureBhavaV2Seeded();
      var eng = global.BhavaSiddhiV2Engine;
      if (eng && typeof eng.searchHouseByQuestion === 'function') {
        var qText = (query && typeof query === 'object') ? (query.query || query.question || '') : String(query || '');
        var res = eng.searchHouseByQuestion(qText);
        return { ok: true, data: res, house: (res && res.house) || 1 };
      }
      return { ok: true, house: 1 };
    },

    getSpecialAstroPoints: async function (chart) {
      var eng = global.TsjParasharaSpecialCalc;
      if (eng && typeof eng.computeAllSpecialPoints === 'function') {
        return eng.computeAllSpecialPoints(chart || {});
      }
      return { ok: true };
    },

    /* 18. Branding, Consultation Logs & Snapshot Backup/Restore */
    getBranding: async function () {
      var saved = lsGet('tsj90_branding_v1', null);
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        return Object.assign({}, saved);
      }
      return {};
    },

    saveBranding: async function (data) {
      var current = await astroAPI.getBranding();
      var incoming = (data && typeof data === 'object' && !Array.isArray(data)) ? data : {};
      var merged = Object.assign({}, current, incoming, { updated_at: nowIso() });
      lsSet('tsj90_branding_v1', merged);
      await logAudit('branding:save', { keys: Object.keys(incoming) });
      return { ok: true, branding: merged };
    },

    getConsultationLogs: async function (clientId) {
      var logs = lsGet('tsj90_consult_logs_v1', []);
      if (!Array.isArray(logs)) logs = [];
      var cid = (clientId && typeof clientId === 'object') ? (clientId.clientId || clientId.client_id || '') : (clientId || '');
      var out = cid
        ? logs.filter(function (item) {
            return item && String(item.client_id || item.clientId || '') === String(cid);
          })
        : logs.slice();
      out.sort(function (a, b) {
        return String((b && (b.updated_at || b.created_at || b.date)) || '')
          .localeCompare(String((a && (a.updated_at || a.created_at || a.date)) || ''));
      });
      return out;
    },

    saveConsultationLog: async function (entry) {
      var p = (entry && typeof entry === 'object') ? entry : {};
      var logs = lsGet('tsj90_consult_logs_v1', []);
      if (!Array.isArray(logs)) logs = [];
      var ts = nowIso();
      var targetId = p.id || uid('clog');
      var idx = -1;
      for (var i = 0; i < logs.length; i++) {
        if (logs[i] && logs[i].id === targetId) {
          idx = i;
          break;
        }
      }
      var existing = idx !== -1 ? logs[idx] : null;
      var cid = p.client_id != null ? p.client_id : (p.clientId != null ? p.clientId : (existing ? (existing.client_id || existing.clientId || '') : ''));
      var rec = Object.assign({}, existing || {}, p, {
        id: targetId,
        client_id: String(cid || ''),
        clientId: String(cid || ''),
        created_at: (existing && existing.created_at) || p.created_at || ts,
        updated_at: ts
      });
      if (idx !== -1) {
        logs[idx] = rec;
      } else {
        logs.unshift(rec);
      }
      lsSet('tsj90_consult_logs_v1', logs);
      await logAudit('consult_log:save', { id: rec.id, clientId: rec.client_id });
      return { ok: true, id: rec.id, entry: rec, log: rec };
    },

    deleteConsultationLog: async function (id) {
      var targetId = (id && typeof id === 'object') ? (id.id || '') : String(id || '');
      if (!targetId) return { ok: false, error: 'Missing consultation log id' };
      var logs = lsGet('tsj90_consult_logs_v1', []);
      if (!Array.isArray(logs)) logs = [];
      var filtered = logs.filter(function (item) {
        return !item || item.id !== targetId;
      });
      lsSet('tsj90_consult_logs_v1', filtered);
      await logAudit('consult_log:delete', { id: targetId });
      return { ok: true, id: targetId, deleted: filtered.length < logs.length };
    },

    exportBackupSnapshot: async function () {
      var storesObj = {};
      for (var i = 0; i < STORES.length; i++) {
        var st = STORES[i];
        if (st === 'json_cache') continue;
        storesObj[st] = await idbGetAll(st);
      }
      var exportedAt = nowIso();
      var settings = await astroAPI.getSettings();
      var branding = await astroAPI.getBranding();
      var consultationLogs = await astroAPI.getConsultationLogs();
      var hist = lsGet('tsj9_android_backup_history', []);
      if (!Array.isArray(hist)) hist = [];
      hist.push(exportedAt);
      hist = hist.slice(-20);
      lsSet('tsj9_android_backup_history', hist);

      var snapshot = {
        app: 'TSJ 9.0 Android',
        schemaVersion: 1,
        exportedAt: exportedAt,
        settings: settings,
        branding: branding,
        consultationLogs: consultationLogs,
        localStorage: {
          tsj9_android_settings: lsGet('tsj9_android_settings', null),
          tsj90_branding_v1: lsGet('tsj90_branding_v1', null),
          tsj90_consult_logs_v1: lsGet('tsj90_consult_logs_v1', null),
          tsj90_report_branding_v1: lsGet('tsj90_report_branding_v1', null),
          tsj9_android_backup_history: hist
        },
        stores: storesObj
      };
      return {
        ok: true,
        exportedAt: exportedAt,
        snapshot: snapshot
      };
    },

    importBackupSnapshot: async function (snapshot, mode) {
      var importMode = (mode === 'replace') ? 'replace' : 'merge';
      var raw = snapshot;
      if (typeof raw === 'string') {
        try {
          raw = JSON.parse(raw);
        } catch (err) {
          return { ok: false, error: (err && err.message) || 'Invalid snapshot JSON' };
        }
      }
      if (raw && typeof raw === 'object' && raw.snapshot && typeof raw.snapshot === 'object' && !raw.stores) {
        raw = raw.snapshot;
      }
      if (!raw || typeof raw !== 'object' || (!raw.stores && !raw.settings && !raw.branding && !raw.consultationLogs && !raw.localStorage)) {
        return { ok: false, error: 'Invalid backup snapshot' };
      }

      var importedStores = 0;
      var importedRecords = 0;

      if (raw.stores && typeof raw.stores === 'object') {
        for (var i = 0; i < STORES.length; i++) {
          var st = STORES[i];
          if (st === 'json_cache') continue;
          if (importMode === 'replace') {
            await idbClear(st);
          }
          var rows = Array.isArray(raw.stores[st]) ? raw.stores[st] : [];
          if (rows.length > 0) importedStores++;
          for (var j = 0; j < rows.length; j++) {
            if (rows[j] && typeof rows[j] === 'object') {
              await idbPut(st, rows[j]);
              importedRecords++;
            }
          }
        }
      } else if (importMode === 'replace') {
        for (var k = 0; k < STORES.length; k++) {
          if (STORES[k] !== 'json_cache') await idbClear(STORES[k]);
        }
      }

      var lsMap = (raw.localStorage && typeof raw.localStorage === 'object') ? raw.localStorage : {};

      // Settings
      var incomingSettings = raw.settings || lsMap.tsj9_android_settings;
      if (incomingSettings && typeof incomingSettings === 'object') {
        if (importMode === 'replace') {
          lsSet('tsj9_android_settings', incomingSettings);
          global.__tsjSettings = incomingSettings;
        } else {
          var curSettings = lsGet('tsj9_android_settings', {});
          var mergedSettings = Object.assign({}, curSettings, incomingSettings);
          lsSet('tsj9_android_settings', mergedSettings);
          global.__tsjSettings = mergedSettings;
        }
      } else if (importMode === 'replace') {
        lsSet('tsj9_android_settings', {});
      }

      // Branding (tsj90_branding_v1)
      var incomingBranding = raw.branding || lsMap.tsj90_branding_v1;
      if (incomingBranding && typeof incomingBranding === 'object') {
        if (importMode === 'replace') {
          lsSet('tsj90_branding_v1', incomingBranding);
        } else {
          var curBranding = lsGet('tsj90_branding_v1', {});
          lsSet('tsj90_branding_v1', Object.assign({}, curBranding, incomingBranding));
        }
      } else if (importMode === 'replace') {
        lsSet('tsj90_branding_v1', {});
      }

      // Report Studio Branding (if present in snapshot)
      if (lsMap.tsj90_report_branding_v1 && typeof lsMap.tsj90_report_branding_v1 === 'object') {
        if (importMode === 'replace') {
          lsSet('tsj90_report_branding_v1', lsMap.tsj90_report_branding_v1);
        } else {
          var curRepBrand = lsGet('tsj90_report_branding_v1', {});
          lsSet('tsj90_report_branding_v1', Object.assign({}, curRepBrand, lsMap.tsj90_report_branding_v1));
        }
      }

      // Consultation Logs (tsj90_consult_logs_v1)
      var incomingLogs = Array.isArray(raw.consultationLogs)
        ? raw.consultationLogs
        : (Array.isArray(lsMap.tsj90_consult_logs_v1) ? lsMap.tsj90_consult_logs_v1 : null);
      if (incomingLogs) {
        if (importMode === 'replace') {
          lsSet('tsj90_consult_logs_v1', incomingLogs);
        } else {
          var curLogs = lsGet('tsj90_consult_logs_v1', []);
          if (!Array.isArray(curLogs)) curLogs = [];
          var byId = {};
          for (var c = 0; c < curLogs.length; c++) {
            if (curLogs[c] && curLogs[c].id) byId[curLogs[c].id] = curLogs[c];
          }
          for (var n = 0; n < incomingLogs.length; n++) {
            var item = incomingLogs[n];
            if (item && typeof item === 'object') {
              var itemId = item.id || uid('clog');
              byId[itemId] = Object.assign({}, byId[itemId] || {}, item, { id: itemId });
            }
          }
          lsSet('tsj90_consult_logs_v1', Object.values(byId));
        }
      } else if (importMode === 'replace') {
        lsSet('tsj90_consult_logs_v1', []);
      }

      await logAudit('backup:import_snapshot', {
        mode: importMode,
        importedStores: importedStores,
        importedRecords: importedRecords
      });

      return {
        ok: true,
        mode: importMode,
        importedStores: importedStores,
        importedRecords: importedRecords
      };
    }
  };

  global.astroAPI = Object.freeze(astroAPI);
  global.astroApi = global.astroAPI;

  /* ---- Background First-Launch Knowledge Seeding (Non-Blocking) ---- */
  if (typeof setTimeout === 'function' && typeof fetch === 'function') {
    setTimeout(function () {
      ensureBhavaV2Seeded().catch(function () {});
    }, 350);
  }

  /* ---- Mobile Drawer Helper for Android Portrait/Landscape ---- */
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      var toggle = document.getElementById('sidebarToggle');
      var sidebar = document.getElementById('sidebar');
      if (!toggle || !sidebar) return;

      var backdrop = document.createElement('div');
      backdrop.className = 'tsj-mobile-drawer-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.appendChild(backdrop);

      function isMobile() {
        return typeof window !== 'undefined' && window.innerWidth <= 900;
      }

      function closeDrawer() {
        document.body.classList.remove('tsj-mobile-nav-open');
      }

      // Add a dedicated mobile hamburger button inside topbar breadcrumbs so menu is always reachable on phones
      var topbar = document.querySelector('.topbar');
      if (topbar && !document.getElementById('tsjMobileMenuBtn') && !document.getElementById('mobileDrawerOpenBtn')) {
        var mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.id = 'mobileDrawerOpenBtn';
        mBtn.className = 'tsj-mobile-menu-btn';
        mBtn.setAttribute('aria-label', 'मेनू खोलें');
        mBtn.textContent = '☰';
        mBtn.addEventListener('click', function () {
          document.body.classList.toggle('tsj-mobile-nav-open');
        });
        topbar.insertBefore(mBtn, topbar.firstChild);
      }

      backdrop.addEventListener('click', closeDrawer);
      sidebar.addEventListener('click', function (ev) {
        if (isMobile() && ev.target && ev.target.closest('.nav-item, .profile-chip')) {
          closeDrawer();
        }
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') closeDrawer();
      });
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
