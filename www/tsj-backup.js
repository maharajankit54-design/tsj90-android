/**
 * TEKRI SARKAR JYOTISH — TSJ 9.0
 * Full Offline Backup & Restore (IndexedDB + localStorage tsj90_*)
 * UMD Module: window.TsjBackup & module.exports
 * 100% CSP-safe: ZERO inline onclick=/onchange=/oninput= handlers.
 */
(function (root, factory) {
  'use strict';
  var exported = factory(root);
  if (typeof module === 'object' && typeof module.exports === 'object') {
    module.exports = exported;
  }
  if (root && typeof root === 'object') {
    root.TsjBackup = exported;
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (global) {
  'use strict';

  var SCHEMA_VERSION = 'tsj90-backup-v1';
  var STYLE_ID = 'tsj-backup-styles';
  var LAST_BACKUP_KEY = 'tsj90_last_backup_at';
  var IDB_NAMES = ['TSJ90_OfflineDB', 'tsj90_db'];
  var KNOWN_STORES = [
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

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function todayYmd(d) {
    var dt = d instanceof Date && !isNaN(d.getTime()) ? d : new Date();
    return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }

  function showToast(msg) {
    if (typeof document === 'undefined') return;
    var existing = document.getElementById('tsj-bk-toast');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    var el = document.createElement('div');
    el.id = 'tsj-bk-toast';
    el.textContent = msg;
    el.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#1e1b4b;color:#fef3c7;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:700;z-index:100002;box-shadow:0 8px 24px rgba(0,0,0,0.28);border:1px solid #f59e0b;max-width:90vw;text-align:center;';
    document.body.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 3000);
  }

  function hasIndexedDb() {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  }

  function openExistingIdb(dbName) {
    return new Promise(function (resolve) {
      if (!hasIndexedDb()) return resolve(null);
      try {
        var req = indexedDB.open(dbName);
        var upgraded = false;
        req.onupgradeneeded = function () {
          // Do not create empty shell DB if it didn't exist before
          upgraded = true;
        };
        req.onsuccess = function (ev) {
          var db = ev.target.result;
          if (upgraded && db.objectStoreNames.length === 0) {
            try { db.close(); indexedDB.deleteDatabase(dbName); } catch (_e) {}
            return resolve(null);
          }
          resolve(db);
        };
        req.onerror = function () { resolve(null); };
      } catch (_e2) {
        resolve(null);
      }
    });
  }

  function openOrCreateIdb(dbName, storeNames) {
    return new Promise(function (resolve) {
      if (!hasIndexedDb()) return resolve(null);
      try {
        var req = indexedDB.open(dbName);
        req.onsuccess = function (ev) {
          var db = ev.target.result;
          var missing = (storeNames || []).filter(function (s) {
            return !db.objectStoreNames.contains(s);
          });
          if (!missing.length) return resolve(db);
          var nextVer = (db.version || 1) + 1;
          db.close();
          var upReq = indexedDB.open(dbName, nextVer);
          upReq.onupgradeneeded = function (uev) {
            var udb = uev.target.result;
            missing.forEach(function (s) {
              if (!udb.objectStoreNames.contains(s)) {
                var keyPath = (s === 'json_cache' || s === 'faladesh_conclusions' || s === 'brain_contexts') ? 'key' : 'id';
                udb.createObjectStore(s, { keyPath: keyPath });
              }
            });
          };
          upReq.onsuccess = function (uev) { resolve(uev.target.result); };
          upReq.onerror = function () { resolve(null); };
        };
        req.onerror = function () { resolve(null); };
      } catch (_e) {
        resolve(null);
      }
    });
  }

  function readAllFromStore(db, storeName) {
    return new Promise(function (resolve) {
      if (!db || !db.objectStoreNames.contains(storeName)) return resolve([]);
      try {
        var tx = db.transaction(storeName, 'readonly');
        var req = tx.objectStore(storeName).getAll();
        req.onsuccess = function () { resolve(Array.isArray(req.result) ? req.result : []); };
        req.onerror = function () { resolve([]); };
      } catch (_e) {
        resolve([]);
      }
    });
  }

  async function readDatabaseStores(dbName) {
    var db = await openExistingIdb(dbName);
    if (!db) return null;
    var stores = {};
    var names = Array.from(db.objectStoreNames || []);
    for (var i = 0; i < names.length; i++) {
      var sName = names[i];
      // Skip large static json_cache if it's purely bundled seed data? Keep everything except huge static seeds if needed,
      // but to be thorough we include all non-cache user stores + small json_cache entries.
      stores[sName] = await readAllFromStore(db, sName);
    }
    try { db.close(); } catch (_e) {}
    return stores;
  }

  function collectLocalStorageTsj() {
    var out = {};
    try {
      if (typeof localStorage === 'undefined') return out;
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('tsj90_') === 0) {
          out[k] = localStorage.getItem(k);
        }
      }
    } catch (_e) {}
    return out;
  }

  function isPlainObject(v) {
    return Boolean(v && typeof v === 'object' && !Array.isArray(v));
  }

  function computeCounts(payload) {
    var idb = (payload && isPlainObject(payload.indexedDB)) ? payload.indexedDB : {};
    var ls = (payload && isPlainObject(payload.localStorage)) ? payload.localStorage : {};
    var clients = 0;
    var charts = 0;
    var consultations = 0;
    var otherIdbRecords = 0;
    var idbStores = 0;

    Object.keys(idb).forEach(function (dbName) {
      var stores = idb[dbName];
      if (!isPlainObject(stores)) return;
      Object.keys(stores).forEach(function (sName) {
        var arr = Array.isArray(stores[sName]) ? stores[sName] : [];
        idbStores += 1;
        if (sName === 'clients') clients += arr.length;
        else if (sName === 'charts') charts += arr.length;
        else if (sName === 'consultations') consultations += arr.length;
        else otherIdbRecords += arr.length;
      });
    });

    var lsKeys = Object.keys(ls).filter(function (k) {
      return k && k.indexOf('tsj90_') === 0 && ls[k] !== undefined && ls[k] !== null;
    }).length;
    return {
      clients: clients,
      charts: charts,
      consultations: consultations,
      otherIdbRecords: otherIdbRecords,
      localStorageKeys: lsKeys,
      idbStores: idbStores,
      totalRecords: clients + charts + consultations + otherIdbRecords + lsKeys
    };
  }

  /* ------------------------------------------------------------------------
   * Public API 1: collectAllBackupData(ctx)
   * ------------------------------------------------------------------------ */
  async function collectAllBackupData(ctx) {
    var indexedDBData = {};

    for (var i = 0; i < IDB_NAMES.length; i++) {
      var dbName = IDB_NAMES[i];
      var stores = await readDatabaseStores(dbName);
      if (stores && Object.keys(stores).length > 0) {
        indexedDBData[dbName] = stores;
      }
    }

    // Fallback/supplement via ctx.api or window.astroAPI if IndexedDB stores were empty
    var api = (ctx && ctx.api) || global.astroAPI;
    if (api) {
      var primaryDb = indexedDBData.TSJ90_OfflineDB || indexedDBData.tsj90_db || {};
      if ((!primaryDb.clients || !primaryDb.clients.length) && typeof api.listClients === 'function') {
        try {
          var cls = await api.listClients();
          if (Array.isArray(cls) && cls.length) primaryDb.clients = cls;
        } catch (_e) {}
      }
      if ((!primaryDb.charts || !primaryDb.charts.length) && typeof api.listCharts === 'function') {
        try {
          var chs = await api.listCharts();
          if (Array.isArray(chs) && chs.length) primaryDb.charts = chs;
        } catch (_e2) {}
      }
      if ((!primaryDb.consultations || !primaryDb.consultations.length) && typeof api.listConsultations === 'function') {
        try {
          var cons = await api.listConsultations();
          if (Array.isArray(cons) && cons.length) primaryDb.consultations = cons;
        } catch (_e3) {}
      }
      if (Object.keys(primaryDb).length > 0 && !indexedDBData.TSJ90_OfflineDB && !indexedDBData.tsj90_db) {
        indexedDBData.TSJ90_OfflineDB = primaryDb;
      }
    }

    var lsData = collectLocalStorageTsj();
    var payload = {
      schema: SCHEMA_VERSION,
      app: 'Tekri Sarkar Jyotish TSJ 9.0',
      exportedAt: new Date().toISOString(),
      indexedDB: indexedDBData,
      localStorage: lsData
    };
    payload.counts = computeCounts(payload);
    return payload;
  }

  /* ------------------------------------------------------------------------
   * Public API 2: exportFullBackup(ctx)
   * ------------------------------------------------------------------------ */
  function utf8ToBase64(str) {
    try {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    } catch (_e) {
      return btoa(unescape(encodeURIComponent(str)));
    }
  }

  async function exportFullBackup(ctx) {
    var payload = await collectAllBackupData(ctx);
    var jsonStr = JSON.stringify(payload, null, 2);
    var fileName = 'TSJ90_Backup_' + todayYmd(new Date()) + '.json';

    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LAST_BACKUP_KEY, payload.exportedAt);
      }
    } catch (_e) {}

    // 1. Capacitor Native Android Filesystem + Share
    var cap = global.Capacitor;
    var plugins = cap && cap.Plugins;
    if (plugins && plugins.Filesystem && typeof plugins.Filesystem.writeFile === 'function') {
      try {
        var b64 = utf8ToBase64(jsonStr);
        var dirDocs = (plugins.Filesystem.Directory && plugins.Filesystem.Directory.Documents) || 'DOCUMENTS';
        var dirCache = (plugins.Filesystem.Directory && plugins.Filesystem.Directory.Cache) || 'CACHE';
        var writeRes = null;
        try {
          writeRes = await plugins.Filesystem.writeFile({
            path: fileName,
            data: b64,
            directory: dirDocs,
            recursive: true
          });
        } catch (_docsErr) {
          writeRes = await plugins.Filesystem.writeFile({
            path: fileName,
            data: b64,
            directory: dirCache,
            recursive: true
          });
        }
        if (plugins.Share && typeof plugins.Share.share === 'function') {
          try {
            await plugins.Share.share({
              title: 'TSJ 9.0 पूर्ण बैकअप',
              text: fileName,
              files: writeRes && writeRes.uri ? [writeRes.uri] : undefined,
              dialogTitle: 'बैकअप फ़ाइल सेव या शेयर करें'
            });
          } catch (_sErr) {}
        }
        showToast('✅ बैकअप सेव हो गया: ' + fileName);
        return { ok: true, method: 'capacitor', fileName: fileName, counts: payload.counts, uri: writeRes && writeRes.uri };
      } catch (_capErr) {}
    }

    // 2. Browser Blob Download
    try {
      if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
        var blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          if (a.parentNode) a.parentNode.removeChild(a);
          URL.revokeObjectURL(url);
        }, 300);
        showToast('✅ बैकअप डाउनलोड हो गया: ' + fileName);
        return { ok: true, method: 'blob-download', fileName: fileName, counts: payload.counts };
      }
    } catch (err) {
      return { ok: false, error: err && err.message, counts: payload.counts };
    }

    return { ok: true, method: 'memory', fileName: fileName, counts: payload.counts, payload: payload };
  }

  /* ------------------------------------------------------------------------
   * Schema Validation & Restore
   * ------------------------------------------------------------------------ */
  function validateBackupSchema(parsed) {
    if (!isPlainObject(parsed)) {
      return { valid: false, error: 'अमान्य JSON संरचना: बैकअप ऑब्जेक्ट नहीं मिला।' };
    }
    var hasIdb = isPlainObject(parsed.indexedDB);
    var hasLs = isPlainObject(parsed.localStorage);
    if (!hasIdb && !hasLs) {
      return { valid: false, error: 'यह मान्य TSJ 9.0 बैकअप फ़ाइल नहीं है (indexedDB/localStorage अनुपस्थित)।' };
    }
    if (parsed.schema && String(parsed.schema).indexOf('tsj90-backup') !== 0) {
      return { valid: false, error: 'असमर्थित बैकअप स्कीमा: ' + String(parsed.schema) };
    }
    var counts = computeCounts(parsed);
    return {
      valid: true,
      schema: parsed.schema || SCHEMA_VERSION,
      exportedAt: parsed.exportedAt || null,
      counts: counts
    };
  }

  function deduplicateRecords(records, keyPath) {
    var list = Array.isArray(records) ? records : [];
    if (!keyPath || typeof keyPath !== 'string') {
      return list.filter(function (rec) { return isPlainObject(rec); });
    }
    var seenIndex = {};
    var deduped = [];
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      if (!isPlainObject(rec)) continue;
      var kVal = rec[keyPath];
      if (kVal === undefined || kVal === null || kVal === '') continue;
      var sk = String(kVal);
      if (Object.prototype.hasOwnProperty.call(seenIndex, sk)) {
        deduped[seenIndex[sk]] = rec;
      } else {
        seenIndex[sk] = deduped.length;
        deduped.push(rec);
      }
    }
    return deduped;
  }

  function clearAndWriteStore(db, storeName, records, replaceMode) {
    return new Promise(function (resolve) {
      if (!db || !db.objectStoreNames.contains(storeName)) return resolve(0);
      try {
        var tx = db.transaction(storeName, 'readwrite');
        var store = tx.objectStore(storeName);
        if (replaceMode) {
          store.clear();
        }
        var keyPath = typeof store.keyPath === 'string' ? store.keyPath : null;
        var cleanRows = store.autoIncrement
          ? (Array.isArray(records) ? records.filter(isPlainObject) : [])
          : deduplicateRecords(records, keyPath);
        var written = 0;
        cleanRows.forEach(function (rec) {
          try {
            store.put(rec);
            written += 1;
          } catch (_putErr) {}
        });
        tx.oncomplete = function () { resolve(written); };
        tx.onerror = function () { resolve(0); };
        tx.onabort = function () { resolve(0); };
      } catch (_e) {
        resolve(0);
      }
    });
  }

  /* ------------------------------------------------------------------------
   * Public API 3: restoreBackupData(parsedJson, mode, ctx)
   * ------------------------------------------------------------------------ */
  async function restoreBackupData(parsedJson, mode, ctx) {
    var data = parsedJson;
    if (typeof data === 'string') {
      var trimmed = data.trim();
      if (!trimmed) {
        return { ok: false, error: 'खाली बैकअप फ़ाइल (Empty JSON)।' };
      }
      try {
        data = JSON.parse(trimmed);
      } catch (_parseErr) {
        return { ok: false, error: 'अमान्य या दूषित JSON फ़ाइल।' };
      }
    }

    var validation = validateBackupSchema(data);
    if (!validation.valid) {
      return { ok: false, error: validation.error };
    }

    var isReplace = String(mode || 'merge').toLowerCase() === 'replace';
    var restoredCounts = {
      clients: 0,
      charts: 0,
      consultations: 0,
      otherIdbRecords: 0,
      localStorageKeys: 0,
      idbRecords: 0,
      totalRecords: 0,
      mode: isReplace ? 'replace' : 'merge'
    };

    // 1. Restore localStorage (tsj90_*)
    try {
      if (typeof localStorage !== 'undefined') {
        if (isReplace) {
          var toRemove = [];
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && k.indexOf('tsj90_') === 0) toRemove.push(k);
          }
          toRemove.forEach(function (rk) { localStorage.removeItem(rk); });
        }
        var lsObj = isPlainObject(data.localStorage) ? data.localStorage : {};
        Object.keys(lsObj).forEach(function (key) {
          if (key && key.indexOf('tsj90_') === 0 && lsObj[key] !== undefined && lsObj[key] !== null) {
            localStorage.setItem(key, String(lsObj[key]));
            restoredCounts.localStorageKeys += 1;
          }
        });
      }
    } catch (_lsErr) {}

    // 2. Restore IndexedDB stores
    var idbObj = isPlainObject(data.indexedDB) ? data.indexedDB : {};
    var dbNames = Object.keys(idbObj);
    var handledDbs = {};
    for (var d = 0; d < dbNames.length; d++) {
      var dbName = dbNames[d];
      var storesMap = idbObj[dbName];
      if (!isPlainObject(storesMap)) continue;
      handledDbs[dbName] = true;
      var storeNames = Object.keys(storesMap);
      if (!storeNames.length && !isReplace) continue;

      var db = await openOrCreateIdb(dbName, storeNames.concat(KNOWN_STORES));
      if (db) {
        var seenStores = {};
        for (var s = 0; s < storeNames.length; s++) {
          var sName = storeNames[s];
          seenStores[sName] = true;
          var rows = Array.isArray(storesMap[sName]) ? storesMap[sName] : [];
          var count = await clearAndWriteStore(db, sName, rows, isReplace);
          restoredCounts.idbRecords += count;
          if (sName === 'clients') restoredCounts.clients += count;
          else if (sName === 'charts') restoredCounts.charts += count;
          else if (sName === 'consultations') restoredCounts.consultations += count;
          else restoredCounts.otherIdbRecords += count;
        }
        if (isReplace) {
          var allLiveStores = Array.from(db.objectStoreNames || []);
          for (var es = 0; es < allLiveStores.length; es++) {
            if (!seenStores[allLiveStores[es]]) {
              await clearAndWriteStore(db, allLiveStores[es], [], true);
            }
          }
        }
        try { db.close(); } catch (_cErr) {}
      }
    }

    // In Replace mode, also clear any existing known DBs omitted from the backup
    if (isReplace) {
      for (var kd = 0; kd < IDB_NAMES.length; kd++) {
        var knownDbName = IDB_NAMES[kd];
        if (handledDbs[knownDbName]) continue;
        var existingDb = await openExistingIdb(knownDbName);
        if (existingDb) {
          var existingStores = Array.from(existingDb.objectStoreNames || []);
          for (var xs = 0; xs < existingStores.length; xs++) {
            await clearAndWriteStore(existingDb, existingStores[xs], [], true);
          }
          try { existingDb.close(); } catch (_exErr) {}
        }
      }
    }

    restoredCounts.totalRecords = restoredCounts.idbRecords + restoredCounts.localStorageKeys;

    // 3. Notify ctx.api if available (optional refresh hook)
    if (ctx && typeof ctx.onRestored === 'function') {
      try { await ctx.onRestored(restoredCounts); } catch (_cbErr) {}
    }

    showToast('✅ डेटा रीस्टोर पूर्ण (' + (isReplace ? 'Replace' : 'Merge') + ')!');
    return {
      ok: true,
      mode: restoredCounts.mode,
      restored: restoredCounts,
      sourceCounts: validation.counts
    };
  }

  /* ------------------------------------------------------------------------
   * UI Styles & mountBackupPage(container, ctx)
   * ------------------------------------------------------------------------ */
  function ensureStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '.tsj-bk-wrap{padding:16px;max-width:960px;margin:0 auto;font-family:inherit;color:var(--ink,#231810)}',
      '.tsj-bk-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:14px}',
      '@media(max-width:780px){.tsj-bk-grid{grid-template-columns:1fr}}',
      '.tsj-bk-card{background:var(--surface,#fffdf8);border:1px solid var(--line,#ead8c5);border-radius:16px;padding:18px;box-shadow:0 4px 16px rgba(0,0,0,0.05)}',
      '.tsj-bk-stats{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:12px 0}',
      '.tsj-bk-stat{background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:10px 12px}',
      '.tsj-bk-stat-num{font-size:20px;font-weight:800;color:#9a3412}',
      '.tsj-bk-stat-lbl{font-size:12px;color:#6b4f3b;font-weight:600}',
      '.tsj-bk-btn{padding:11px 16px;border-radius:10px;border:1px solid #d97706;background:#fff;color:#9a3412;font-weight:700;cursor:pointer;font-size:14px}',
      '.tsj-bk-btn-primary{background:linear-gradient(135deg,#ea580c,#c2410c);color:#fff;border-color:#c2410c}',
      '.tsj-bk-btn-danger{background:#dc2626;color:#fff;border-color:#b91c1c}',
      '.tsj-bk-file-label{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:10px;border:1.5px dashed #d97706;background:#fffaf3;color:#9a3412;font-weight:700;cursor:pointer;width:100%;box-sizing:border-box;justify-content:center}',
      '.tsj-bk-file-input{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}',
      '.tsj-bk-preview{margin-top:12px;padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;font-size:13px}'
    ].join('');
    document.head.appendChild(st);
  }

  async function mountBackupPage(container, ctx) {
    if (!container) throw new Error('mountBackupPage requires a valid DOM container.');
    ensureStyles();

    var lastBackup = null;
    try {
      if (typeof localStorage !== 'undefined') lastBackup = localStorage.getItem(LAST_BACKUP_KEY);
    } catch (_e) {}

    container.innerHTML =
      '<div class="tsj-bk-wrap">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' +
          '<div>' +
            '<h2 style="margin:0;font-size:22px;color:#7c2d12">💾 TSJ 9.0 पूर्ण डेटा बैकअप एवं रीस्टोर</h2>' +
            '<p style="margin:4px 0 0;font-size:13px;color:#6b4f3b">सभी जातक कुंडली, परामर्श, उपाय ट्रैकर, वास्तु ऑडिट एवं ब्रांडिंग का सुरक्षित JSON बैकअप</p>' +
          '</div>' +
          (ctx && typeof ctx.onBack === 'function'
            ? '<button type="button" class="tsj-bk-btn" data-act="back">← वापस</button>'
            : '') +
        '</div>' +
        '<div class="tsj-bk-grid">' +
          '<div class="tsj-bk-card">' +
            '<h3 style="margin:0 0 6px;font-size:17px">📤 पूर्ण बैकअप एक्सपोर्ट करें</h3>' +
            '<p style="margin:0 0 10px;font-size:12.5px;color:#6b4f3b">अंतिम बैकअप: <strong data-role="last-backup">' + esc(lastBackup ? new Date(lastBackup).toLocaleString('hi-IN') : 'अभी तक नहीं') + '</strong></p>' +
            '<div class="tsj-bk-stats" data-role="live-stats">' +
              '<div class="tsj-bk-stat"><div class="tsj-bk-stat-num">…</div><div class="tsj-bk-stat-lbl">जातक (Clients)</div></div>' +
              '<div class="tsj-bk-stat"><div class="tsj-bk-stat-num">…</div><div class="tsj-bk-stat-lbl">कुंडलियाँ (Charts)</div></div>' +
              '<div class="tsj-bk-stat"><div class="tsj-bk-stat-num">…</div><div class="tsj-bk-stat-lbl">परामर्श (Consultations)</div></div>' +
              '<div class="tsj-bk-stat"><div class="tsj-bk-stat-num">…</div><div class="tsj-bk-stat-lbl">सेटिंग्स व ट्रैकर्स (tsj90_*)</div></div>' +
            '</div>' +
            '<button type="button" class="tsj-bk-btn tsj-bk-btn-primary" style="width:100%" data-act="export">⬇️ पूर्ण बैकअप सेव/शेयर करें (.json)</button>' +
          '</div>' +
          '<div class="tsj-bk-card">' +
            '<h3 style="margin:0 0 6px;font-size:17px">📥 बैकअप से रीस्टोर करें</h3>' +
            '<p style="margin:0 0 12px;font-size:12.5px;color:#6b4f3b">फ़ाइल चुनने पर पहले रिकॉर्ड की संख्या व स्कीमा की जांच होगी।</p>' +
            '<label class="tsj-bk-file-label">' +
              '<span>📂 TSJ90_Backup_*.json फ़ाइल चुनें</span>' +
              '<input type="file" accept=".json,application/json" class="tsj-bk-file-input" data-role="file-input">' +
            '</label>' +
            '<div data-role="restore-preview" class="tsj-bk-preview" style="display:none"></div>' +
            '<div data-role="restore-actions" style="display:none;margin-top:12px;gap:10px;flex-wrap:wrap">' +
              '<button type="button" class="tsj-bk-btn tsj-bk-btn-primary" style="flex:1" data-act="restore-merge">🔀 मर्ज करें (Merge)</button>' +
              '<button type="button" class="tsj-bk-btn tsj-bk-btn-danger" style="flex:1" data-act="restore-replace">♻️ पूरा रिप्लेस करें (Replace)</button>' +
            '</div>' +
            '<div data-role="restore-status" style="margin-top:10px;font-size:13px;font-weight:700"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var backBtn = container.querySelector('[data-act="back"]');
    if (backBtn && ctx && typeof ctx.onBack === 'function') {
      backBtn.addEventListener('click', ctx.onBack);
    }

    var statsEl = container.querySelector('[data-role="live-stats"]');
    var lastBkEl = container.querySelector('[data-role="last-backup"]');

    async function refreshLiveStats() {
      var data = await collectAllBackupData(ctx);
      var c = data.counts;
      if (statsEl) {
        statsEl.innerHTML =
          '<div class="tsj-bk-stat"><div class="tsj-bk-stat-num">' + c.clients + '</div><div class="tsj-bk-stat-lbl">जातक (Clients)</div></div>' +
          '<div class="tsj-bk-stat"><div class="tsj-bk-stat-num">' + c.charts + '</div><div class="tsj-bk-stat-lbl">कुंडलियाँ (Charts)</div></div>' +
          '<div class="tsj-bk-stat"><div class="tsj-bk-stat-num">' + c.consultations + '</div><div class="tsj-bk-stat-lbl">परामर्श (Consultations)</div></div>' +
          '<div class="tsj-bk-stat"><div class="tsj-bk-stat-num">' + c.localStorageKeys + '</div><div class="tsj-bk-stat-lbl">सेटिंग्स व ट्रैकर्स (tsj90_*)</div></div>';
      }
    }

    var exportBtn = container.querySelector('[data-act="export"]');
    if (exportBtn) {
      exportBtn.addEventListener('click', async function () {
        exportBtn.disabled = true;
        var res = await exportFullBackup(ctx);
        exportBtn.disabled = false;
        if (res && res.ok && lastBkEl) {
          lastBkEl.textContent = new Date().toLocaleString('hi-IN');
        }
        refreshLiveStats();
      });
    }

    var parsedBackup = null;
    var fileInput = container.querySelector('[data-role="file-input"]');
    var previewBox = container.querySelector('[data-role="restore-preview"]');
    var actionsBox = container.querySelector('[data-role="restore-actions"]');
    var statusBox = container.querySelector('[data-role="restore-status"]');

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var json = JSON.parse(String(reader.result || ''));
            var check = validateBackupSchema(json);
            if (!check.valid) {
              parsedBackup = null;
              previewBox.style.display = 'block';
              previewBox.innerHTML = '<span style="color:#dc2626;font-weight:700">❌ ' + esc(check.error) + '</span>';
              actionsBox.style.display = 'none';
              return;
            }
            parsedBackup = json;
            var cnt = check.counts;
            previewBox.style.display = 'block';
            previewBox.innerHTML =
              '<div style="font-weight:700;color:#15803d;margin-bottom:6px">✅ मान्य बैकअप फ़ाइल: ' + esc(file.name) + '</div>' +
              '<div>स्कीमा: <strong>' + esc(check.schema) + '</strong>' +
              (check.exportedAt ? ' · दिनांक: <strong>' + esc(new Date(check.exportedAt).toLocaleString('hi-IN')) + '</strong>' : '') + '</div>' +
              '<ul style="margin:6px 0 0 18px;padding:0">' +
                '<li>जातक (Clients): <strong>' + cnt.clients + '</strong></li>' +
                '<li>कुंडलियाँ (Charts): <strong>' + cnt.charts + '</strong></li>' +
                '<li>परामर्श (Consultations): <strong>' + cnt.consultations + '</strong></li>' +
                '<li>अन्य IDB रिकॉर्ड: <strong>' + cnt.otherIdbRecords + '</strong></li>' +
                '<li>LocalStorage (tsj90_*): <strong>' + cnt.localStorageKeys + '</strong></li>' +
                '<li>कुल रिकॉर्ड: <strong>' + cnt.totalRecords + '</strong></li>' +
              '</ul>';
            actionsBox.style.display = 'flex';
            statusBox.textContent = '';
          } catch (_err) {
            parsedBackup = null;
            previewBox.style.display = 'block';
            previewBox.innerHTML = '<span style="color:#dc2626;font-weight:700">❌ JSON पढ़ने में त्रुटि: अमान्य फ़ाइल।</span>';
            actionsBox.style.display = 'none';
          }
        };
        reader.readAsText(file);
      });
    }

    async function runRestore(mode) {
      if (!parsedBackup) return;
      statusBox.style.color = '#9a3412';
      statusBox.textContent = '⏳ डेटा रीस्टोर हो रहा है…';
      var res = await restoreBackupData(parsedBackup, mode, ctx);
      if (res && res.ok) {
        statusBox.style.color = '#15803d';
        statusBox.textContent = '✅ रीस्टोर सफल (' + (mode === 'replace' ? 'पूरा रिप्लेस' : 'मर्ज') + '): ' +
          res.restored.idbRecords + ' IDB रिकॉर्ड व ' + res.restored.localStorageKeys + ' सेटिंग्स अपडेट की गईं।';
        refreshLiveStats();
      } else {
        statusBox.style.color = '#dc2626';
        statusBox.textContent = '❌ रीस्टोर विफल: ' + (res && res.error ? res.error : 'अज्ञात त्रुटि');
      }
    }

    var btnMerge = container.querySelector('[data-act="restore-merge"]');
    var btnReplace = container.querySelector('[data-act="restore-replace"]');
    if (btnMerge) btnMerge.addEventListener('click', function () { runRestore('merge'); });
    if (btnReplace) btnReplace.addEventListener('click', function () { runRestore('replace'); });

    refreshLiveStats();
    return container;
  }

  return Object.freeze({
    SCHEMA_VERSION: SCHEMA_VERSION,
    mountBackupPage: mountBackupPage,
    collectAllBackupData: collectAllBackupData,
    exportFullBackup: exportFullBackup,
    restoreBackupData: restoreBackupData,
    validateBackupSchema: validateBackupSchema
  });
}));
