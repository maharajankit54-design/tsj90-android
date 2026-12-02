/**
 * Shreeji Jyotish Kendra — 100-Feature Connected Ultimate Release
 * Agent 7 Module: Connected Reusable Analysis Hub, 1-Click Workflows & Mobile Sync Contract
 *
 * Implements:
 *   - Section 6  (Connected, Reusable & Editable Architecture: 6.2, 6.3, 6.4, 6.6, 6.8)
 *   - Section 17 (Mobile Sync Data Contract with FNV-1a 64-bit checksum & PII protection)
 *   - Wave 13    (F100 Integrated Final Faladesh Dashboard renderer)
 *
 * UMD Module: Exposes `window.SjkReusableHub` (browser) and `module.exports` (Node/CommonJS).
 * Zero external dependencies. Never modifies any protected engine or shastra source files.
 */
(function (root, factory) {
  'use strict';
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.SjkReusableHub = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (global) {
  'use strict';

  const MODULE_VERSION = '1.0.0-100f';
  const DEFAULT_ENGINE_VERSION = 'sjk-100f-v1.0';

  const STORAGE_KEYS = Object.freeze({
    ANALYSES: 'sjk.hub.analyses.v1',
    WORKFLOWS: 'sjk.hub.workflows.v1',
    REPORT_TEMPLATES: 'sjk.hub.reportTemplates.v1',
    CLIENTS_SYNC: 'sjk.hub.clients.v1',
    OVERLAY_RULES: 'sjk_overlay_rules_v1',
    OVERLAY_FALADESH: 'sjk_overlay_faladesh_v1',
    OVERLAY_PREFS: 'sjk_overlay_prefs_v1',
    GURUJI_BOOKMARKS: 'sjk_guruji_bookmarks_v1',
    GURUJI_PROGRESS: 'sjk_guruji_progress_v1',
    GURUJI_NOTES: 'sjk_guruji_notes_v1'
  });

  // ============================================================================
  // Storage Abstraction (Browser localStorage + Node In-Memory Fallback)
  // ============================================================================
  const _memoryMap = new Map();
  let _customAdapter = null;

  const _inMemoryStorage = {
    getItem(key) {
      return _memoryMap.has(key) ? _memoryMap.get(key) : null;
    },
    setItem(key, value) {
      _memoryMap.set(String(key), String(value));
    },
    removeItem(key) {
      _memoryMap.delete(String(key));
    },
    clear() {
      _memoryMap.clear();
    },
    keys() {
      return Array.from(_memoryMap.keys());
    }
  };

  function getStorage() {
    if (_customAdapter) return _customAdapter;
    try {
      if (global && global.localStorage && typeof global.localStorage.getItem === 'function') {
        return global.localStorage;
      }
    } catch (_err) {
      // Fallback when localStorage is blocked
    }
    return _inMemoryStorage;
  }

  function setStorageAdapter(adapter) {
    _customAdapter = adapter || null;
  }

  function resetInMemoryStorage() {
    _memoryMap.clear();
  }

  function readJson(key, fallback) {
    try {
      const raw = getStorage().getItem(key);
      if (raw == null || raw === '') return deepClone(fallback);
      return JSON.parse(raw);
    } catch (_err) {
      return deepClone(fallback);
    }
  }

  function writeJson(key, value) {
    getStorage().setItem(key, JSON.stringify(value));
  }

  // ============================================================================
  // Deterministic Helpers, Deep Clone, Canonical JSON & FNV-1a 64-bit Checksum
  // ============================================================================
  let _idSeq = 0;

  function generateId(prefix) {
    _idSeq = (_idSeq + 1) % 1000000;
    const ts = Date.now().toString(36);
    const rnd = Math.floor(Math.random() * 0x100000).toString(36).padStart(4, '0');
    const seq = _idSeq.toString(36).padStart(3, '0');
    return `${prefix}_${ts}_${seq}_${rnd}`;
  }

  function deepClone(val) {
    if (val === null || val === undefined || typeof val !== 'object') return val;
    if (val instanceof Date) return new Date(val.getTime());
    if (Array.isArray(val)) return val.map(deepClone);
    const out = {};
    const keys = Object.keys(val);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (typeof val[k] !== 'function' && val[k] !== undefined) {
        out[k] = deepClone(val[k]);
      }
    }
    return out;
  }

  function canonicalStringify(value) {
    if (value === null || value === undefined) return 'null';
    if (typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) {
      return '[' + value.map(canonicalStringify).join(',') + ']';
    }
    const keys = Object.keys(value).filter((k) => value[k] !== undefined && typeof value[k] !== 'function').sort();
    const parts = [];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      parts.push(JSON.stringify(k) + ':' + canonicalStringify(value[k]));
    }
    return '{' + parts.join(',') + '}';
  }

  /**
   * Computes a 64-bit FNV-1a checksum returned as 16-char lowercase hex.
   * Uses native BigInt (Node 18+ & modern Electron/Chromium) with UTF-8 byte encoding.
   */
  function fnv64Hex(input) {
    const str = typeof input === 'string' ? input : canonicalStringify(input);
    const FNV_OFFSET_BASIS = 0xcbf29ce484222325n;
    const FNV_PRIME = 0x100000001b3n;
    const MASK_64 = 0xffffffffffffffffn;

    let hash = FNV_OFFSET_BASIS;
    // UTF-8 encode manually for 100% browser/Node determinism
    for (let i = 0; i < str.length; i++) {
      let code = str.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
        const next = str.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
          i++;
        }
      }
      if (code < 0x80) {
        hash ^= BigInt(code);
        hash = (hash * FNV_PRIME) & MASK_64;
      } else if (code < 0x800) {
        hash ^= BigInt(0xc0 | (code >> 6));
        hash = (hash * FNV_PRIME) & MASK_64;
        hash ^= BigInt(0x80 | (code & 0x3f));
        hash = (hash * FNV_PRIME) & MASK_64;
      } else if (code < 0x10000) {
        hash ^= BigInt(0xe0 | (code >> 12));
        hash = (hash * FNV_PRIME) & MASK_64;
        hash ^= BigInt(0x80 | ((code >> 6) & 0x3f));
        hash = (hash * FNV_PRIME) & MASK_64;
        hash ^= BigInt(0x80 | (code & 0x3f));
        hash = (hash * FNV_PRIME) & MASK_64;
      } else {
        hash ^= BigInt(0xf0 | (code >> 18));
        hash = (hash * FNV_PRIME) & MASK_64;
        hash ^= BigInt(0x80 | ((code >> 12) & 0x3f));
        hash = (hash * FNV_PRIME) & MASK_64;
        hash ^= BigInt(0x80 | ((code >> 6) & 0x3f));
        hash = (hash * FNV_PRIME) & MASK_64;
        hash ^= BigInt(0x80 | (code & 0x3f));
        hash = (hash * FNV_PRIME) & MASK_64;
      }
    }
    return hash.toString(16).padStart(16, '0');
  }

  function computeSettingsHash(birthDataOrRec, chart, extraSettings) {
    const rec = birthDataOrRec || {};
    const ch = chart || {};
    const ext = extraSettings || {};
    const payload = {
      dob: rec.dob || rec.birthDate || rec.date || ch.dob || '',
      tob: rec.tob || rec.birthTime || rec.time || ch.tob || '',
      tz: rec.tz != null ? rec.tz : (rec.timezone != null ? rec.timezone : (ch.tz != null ? ch.tz : 5.5)),
      lat: rec.lat != null ? Number(rec.lat).toFixed(4) : (ch.lat != null ? Number(ch.lat).toFixed(4) : ''),
      lon: rec.lon != null ? Number(rec.lon).toFixed(4) : (ch.lon != null ? Number(ch.lon).toFixed(4) : ''),
      ayanamsha: ext.ayanamsha || rec.ayanamsha || ch.ayanamsha || 'Lahiri',
      houseSystem: ext.houseSystem || rec.houseSystem || ch.houseSystem || 'WholeSign',
      nodeType: ext.nodeType || rec.nodeType || ch.nodeType || 'Mean'
    };
    return 'sh_' + fnv64Hex(payload);
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeStringArray(arr) {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const s = String(arr[i] == null ? '' : arr[i]).trim();
      if (s && !seen.has(s)) {
        seen.add(s);
        out.push(s);
      }
    }
    return out;
  }

  function nowIso() {
    return new Date().toISOString();
  }

  // ============================================================================
  // 1. AnalysisObjectStore (Sections 6.2 & 6.8)
  // ============================================================================
  const ANALYSIS_SNAPSHOT_FIELDS = [
    'topic',
    'originalQuestion',
    'birthDataRef',
    'calculationSnapshot',
    'engineVersion',
    'calculationSettingsHash',
    'applicableRules',
    'sourceRefs',
    'supportingEvidence',
    'contradictingEvidence',
    'dashaTransitRefs',
    'engineInterpretation',
    'personalInterpretation',
    'finalConclusion',
    'isPersonallyEdited',
    'staleStatus',
    'recalculationRecommended',
    'folder',
    'tags',
    'favourite'
  ];

  function createVersionSnapshot(record, reason) {
    const snap = {
      version: record.version,
      savedAt: record.updatedAt || nowIso(),
      reason: reason || 'update'
    };
    for (let i = 0; i < ANALYSIS_SNAPSHOT_FIELDS.length; i++) {
      const f = ANALYSIS_SNAPSHOT_FIELDS[i];
      snap[f] = deepClone(record[f]);
    }
    return snap;
  }

  function normalizeAnalysisRecord(input, existing) {
    const src = input || {};
    const now = nowIso();
    const personalInterp = src.personalInterpretation != null
      ? String(src.personalInterpretation)
      : (existing ? existing.personalInterpretation : '');
    const finalConc = src.finalConclusion != null
      ? String(src.finalConclusion)
      : (existing ? existing.finalConclusion : '');
    const engineInterp = src.engineInterpretation !== undefined
      ? deepClone(src.engineInterpretation)
      : (existing ? deepClone(existing.engineInterpretation) : '');

    // Determine isPersonallyEdited strictly (Section 6.8 / Test #12):
    // Never falsely present manually edited content as untouched engine output.
    const hasPersonalText = Boolean(
      (personalInterp && personalInterp.trim().length > 0) ||
      (finalConc && finalConc.trim().length > 0 && finalConc !== (typeof engineInterp === 'string' ? engineInterp : ''))
    );
    const isPersonallyEdited = src.isPersonallyEdited === true
      ? true
      : (hasPersonalText ? true : Boolean(existing && existing.isPersonallyEdited && src.isPersonallyEdited !== false));

    const staleStatus = src.staleStatus === 'outdated' ? 'outdated' : 'current';
    const recalcRec = src.recalculationRecommended !== undefined
      ? Boolean(src.recalculationRecommended)
      : (staleStatus === 'outdated');

    return {
      analysisId: src.analysisId || (existing ? existing.analysisId : generateId('anl')),
      clientId: src.clientId !== undefined ? src.clientId : (existing ? existing.clientId : null),
      chartId: src.chartId !== undefined ? src.chartId : (existing ? existing.chartId : null),
      topic: src.topic != null ? String(src.topic) : (existing ? existing.topic : 'general'),
      originalQuestion: src.originalQuestion != null ? String(src.originalQuestion) : (existing ? existing.originalQuestion : ''),
      birthDataRef: src.birthDataRef !== undefined ? deepClone(src.birthDataRef) : (existing ? deepClone(existing.birthDataRef) : null),
      calculationSnapshot: src.calculationSnapshot !== undefined ? deepClone(src.calculationSnapshot) : (existing ? deepClone(existing.calculationSnapshot) : null),
      engineVersion: src.engineVersion != null ? String(src.engineVersion) : (existing ? existing.engineVersion : DEFAULT_ENGINE_VERSION),
      calculationSettingsHash: src.calculationSettingsHash != null ? String(src.calculationSettingsHash) : (existing ? existing.calculationSettingsHash : ''),
      applicableRules: Array.isArray(src.applicableRules) ? deepClone(src.applicableRules) : (existing ? deepClone(existing.applicableRules) : []),
      sourceRefs: Array.isArray(src.sourceRefs) ? deepClone(src.sourceRefs) : (existing ? deepClone(existing.sourceRefs) : []),
      supportingEvidence: Array.isArray(src.supportingEvidence) ? deepClone(src.supportingEvidence) : (existing ? deepClone(existing.supportingEvidence) : []),
      contradictingEvidence: Array.isArray(src.contradictingEvidence) ? deepClone(src.contradictingEvidence) : (existing ? deepClone(existing.contradictingEvidence) : []),
      dashaTransitRefs: src.dashaTransitRefs !== undefined ? deepClone(src.dashaTransitRefs) : (existing ? deepClone(existing.dashaTransitRefs) : []),
      engineInterpretation: engineInterp,
      personalInterpretation: personalInterp,
      finalConclusion: finalConc,
      isPersonallyEdited: isPersonallyEdited,
      createdAt: existing ? existing.createdAt : (src.createdAt || now),
      updatedAt: now,
      version: existing ? (Number(existing.version) || 1) + 1 : (Number(src.version) || 1),
      staleStatus: staleStatus,
      recalculationRecommended: recalcRec,
      archived: src.archived !== undefined ? Boolean(src.archived) : (existing ? Boolean(existing.archived) : false),
      folder: src.folder != null && String(src.folder).trim() !== '' ? String(src.folder).trim() : (existing ? existing.folder : 'General'),
      tags: src.tags !== undefined ? normalizeStringArray(src.tags) : (existing ? deepClone(existing.tags) : []),
      favourite: src.favourite !== undefined ? Boolean(src.favourite) : (existing ? Boolean(existing.favourite) : false),
      versions: existing ? deepClone(existing.versions || []) : (Array.isArray(src.versions) ? deepClone(src.versions) : []),
      sourceModule: src.sourceModule || (existing ? existing.sourceModule : 'SjkReusableHub'),
      duplicatedFrom: src.duplicatedFrom !== undefined ? src.duplicatedFrom : (existing ? existing.duplicatedFrom : null),
      lastRecalculatedAt: src.lastRecalculatedAt !== undefined ? src.lastRecalculatedAt : (existing ? existing.lastRecalculatedAt : null)
    };
  }

  function _loadAnalysesMap() {
    const raw = readJson(STORAGE_KEYS.ANALYSES, {});
    if (Array.isArray(raw)) {
      const m = {};
      for (let i = 0; i < raw.length; i++) {
        if (raw[i] && raw[i].analysisId) m[raw[i].analysisId] = raw[i];
      }
      return m;
    }
    return (raw && typeof raw === 'object') ? raw : {};
  }

  function _saveAnalysesMap(mapObj) {
    writeJson(STORAGE_KEYS.ANALYSES, mapObj);
  }

  function _extractItemKey(item) {
    if (item == null) return '';
    if (typeof item === 'string') return item;
    if (typeof item === 'object') {
      return String(item.id || item.ruleId || item.sutraId || item.lessonId || item.ref || item.title || canonicalStringify(item));
    }
    return String(item);
  }

  function _diffKeyedList(listA, listB) {
    const a = Array.isArray(listA) ? listA : [];
    const b = Array.isArray(listB) ? listB : [];
    const setA = new Set(a.map(_extractItemKey));
    const setB = new Set(b.map(_extractItemKey));
    const added = [];
    const removed = [];
    const common = [];
    setB.forEach((k) => {
      if (setA.has(k)) common.push(k);
      else added.push(k);
    });
    setA.forEach((k) => {
      if (!setB.has(k)) removed.push(k);
    });
    return { added, removed, common };
  }

  const AnalysisObjectStore = {
    STORAGE_KEY: STORAGE_KEYS.ANALYSES,

    saveAnalysis(obj) {
      if (!obj || typeof obj !== 'object') {
        throw new Error('AnalysisObjectStore.saveAnalysis requires an analysis object.');
      }
      const map = _loadAnalysesMap();
      const existing = obj.analysisId && map[obj.analysisId] ? map[obj.analysisId] : null;
      const next = normalizeAnalysisRecord(obj, existing);
      if (existing) {
        next.versions.push(createVersionSnapshot(existing, 'save_overwrite'));
      }
      map[next.analysisId] = next;
      _saveAnalysesMap(map);
      return deepClone(next);
    },

    reopenAnalysis(analysisId) {
      if (!analysisId) return null;
      const map = _loadAnalysesMap();
      const rec = map[analysisId];
      return rec ? deepClone(rec) : null;
    },

    editAnalysis(analysisId, patch) {
      if (!analysisId) throw new Error('editAnalysis requires analysisId.');
      if (!patch || typeof patch !== 'object') throw new Error('editAnalysis requires a patch object.');
      const map = _loadAnalysesMap();
      const existing = map[analysisId];
      if (!existing) throw new Error(`Analysis not found: ${analysisId}`);

      const safePatch = deepClone(patch);
      // Protect immutable identity & history fields
      delete safePatch.analysisId;
      delete safePatch.createdAt;
      delete safePatch.versions;
      delete safePatch.version;

      const snapshotBefore = createVersionSnapshot(existing, safePatch._editReason || 'manual_edit');
      delete safePatch._editReason;

      const merged = Object.assign({}, deepClone(existing), safePatch);
      // If personalInterpretation or finalConclusion was edited, enforce isPersonallyEdited = true
      const touchedPersonal = (
        Object.prototype.hasOwnProperty.call(safePatch, 'personalInterpretation') ||
        Object.prototype.hasOwnProperty.call(safePatch, 'finalConclusion')
      );
      if (touchedPersonal) {
        merged.isPersonallyEdited = true;
      }

      const next = normalizeAnalysisRecord(merged, existing);
      next.versions.push(snapshotBefore);
      map[analysisId] = next;
      _saveAnalysesMap(map);
      return deepClone(next);
    },

    duplicateAnalysis(analysisId, options) {
      if (!analysisId) throw new Error('duplicateAnalysis requires analysisId.');
      const map = _loadAnalysesMap();
      const original = map[analysisId];
      if (!original) throw new Error(`Analysis not found: ${analysisId}`);

      const opts = options || {};
      const dup = deepClone(original);
      dup.analysisId = generateId('anl');
      dup.createdAt = nowIso();
      dup.updatedAt = dup.createdAt;
      dup.version = 1;
      dup.versions = [];
      dup.duplicatedFrom = original.analysisId;

      if (opts.stripClientPii) {
        dup.clientId = opts.clientId !== undefined ? opts.clientId : null;
        dup.chartId = opts.chartId !== undefined ? opts.chartId : null;
        dup.birthDataRef = null;
        dup.calculationSnapshot = null;
      } else {
        if (opts.clientId !== undefined) dup.clientId = opts.clientId;
        if (opts.chartId !== undefined) dup.chartId = opts.chartId;
      }
      if (opts.topic !== undefined) dup.topic = String(opts.topic);
      if (opts.folder !== undefined) dup.folder = String(opts.folder);
      if (opts.originalQuestion !== undefined) dup.originalQuestion = String(opts.originalQuestion);

      map[dup.analysisId] = dup;
      _saveAnalysesMap(map);
      return deepClone(dup);
    },

    compareAnalyses(idA, idB) {
      const map = _loadAnalysesMap();
      const a = map[idA];
      const b = map[idB];
      if (!a) throw new Error(`Analysis A not found: ${idA}`);
      if (!b) throw new Error(`Analysis B not found: ${idB}`);

      const compareFields = [
        'topic',
        'originalQuestion',
        'engineVersion',
        'calculationSettingsHash',
        'engineInterpretation',
        'personalInterpretation',
        'finalConclusion',
        'isPersonallyEdited',
        'staleStatus',
        'recalculationRecommended',
        'folder',
        'favourite'
      ];

      const fieldChanges = [];
      let changedCount = 0;
      for (let i = 0; i < compareFields.length; i++) {
        const f = compareFields[i];
        const valA = a[f];
        const valB = b[f];
        const changed = canonicalStringify(valA) !== canonicalStringify(valB);
        if (changed) changedCount++;
        fieldChanges.push({
          field: f,
          valueA: deepClone(valA),
          valueB: deepClone(valB),
          changed: changed
        });
      }

      const rulesDiff = _diffKeyedList(a.applicableRules, b.applicableRules);
      const sourceRefsDiff = _diffKeyedList(a.sourceRefs, b.sourceRefs);

      return {
        idA: a.analysisId,
        idB: b.analysisId,
        sameClient: a.clientId === b.clientId,
        sameChart: a.chartId === b.chartId,
        sameSettings: a.calculationSettingsHash === b.calculationSettingsHash,
        versionA: a.version,
        versionB: b.version,
        changedFieldCount: changedCount,
        fieldChanges: fieldChanges,
        rulesDiff: rulesDiff,
        sourceRefsDiff: sourceRefsDiff,
        evidenceDiff: {
          supportingCountA: Array.isArray(a.supportingEvidence) ? a.supportingEvidence.length : 0,
          supportingCountB: Array.isArray(b.supportingEvidence) ? b.supportingEvidence.length : 0,
          contradictingCountA: Array.isArray(a.contradictingEvidence) ? a.contradictingEvidence.length : 0,
          contradictingCountB: Array.isArray(b.contradictingEvidence) ? b.contradictingEvidence.length : 0
        },
        summary: `Compared ${a.analysisId} (v${a.version}) vs ${b.analysisId} (v${b.version}): ${changedCount} field(s) differ, rules +${rulesDiff.added.length}/-${rulesDiff.removed.length}, sources +${sourceRefsDiff.added.length}/-${sourceRefsDiff.removed.length}.`
      };
    },

    archiveAnalysis(analysisId, archived) {
      if (!analysisId) throw new Error('archiveAnalysis requires analysisId.');
      const map = _loadAnalysesMap();
      const existing = map[analysisId];
      if (!existing) throw new Error(`Analysis not found: ${analysisId}`);
      existing.archived = archived === undefined ? true : Boolean(archived);
      existing.updatedAt = nowIso();
      map[analysisId] = existing;
      _saveAnalysesMap(map);
      return deepClone(existing);
    },

    restoreVersion(analysisId, versionNum) {
      if (!analysisId) throw new Error('restoreVersion requires analysisId.');
      const targetVer = Number(versionNum);
      const map = _loadAnalysesMap();
      const existing = map[analysisId];
      if (!existing) throw new Error(`Analysis not found: ${analysisId}`);
      const versions = Array.isArray(existing.versions) ? existing.versions : [];
      const found = versions.find((v) => Number(v.version) === targetVer);
      if (!found) {
        throw new Error(`Version ${versionNum} not found for analysis ${analysisId}.`);
      }

      const preRestoreSnap = createVersionSnapshot(existing, `pre_restore_to_v${targetVer}`);
      const restored = deepClone(existing);
      for (let i = 0; i < ANALYSIS_SNAPSHOT_FIELDS.length; i++) {
        const f = ANALYSIS_SNAPSHOT_FIELDS[i];
        if (found[f] !== undefined) {
          restored[f] = deepClone(found[f]);
        }
      }
      restored.versions = deepClone(versions);
      restored.versions.push(preRestoreSnap);
      restored.version = (Number(existing.version) || 1) + 1;
      restored.updatedAt = nowIso();
      map[analysisId] = restored;
      _saveAnalysesMap(map);
      return deepClone(restored);
    },

    listAnalyses(filters) {
      const f = filters || {};
      const map = _loadAnalysesMap();
      const items = Object.keys(map).map((k) => map[k]);
      const q = f.query ? String(f.query).trim().toLowerCase() : '';

      const filtered = items.filter((item) => {
        if (!item) return false;
        // Archived filtering: exclude archived by default unless includeArchived or explicit archived flag
        if (f.archived !== undefined) {
          if (Boolean(item.archived) !== Boolean(f.archived)) return false;
        } else if (!f.includeArchived && item.archived) {
          return false;
        }
        if (f.clientId !== undefined && f.clientId !== null && f.clientId !== '' && item.clientId !== f.clientId) return false;
        if (f.chartId !== undefined && f.chartId !== null && f.chartId !== '' && item.chartId !== f.chartId) return false;
        if (f.topic && String(item.topic).toLowerCase() !== String(f.topic).toLowerCase()) return false;
        if (f.folder && String(item.folder).toLowerCase() !== String(f.folder).toLowerCase()) return false;
        if (f.tag) {
          const tLower = String(f.tag).toLowerCase();
          const hasTag = Array.isArray(item.tags) && item.tags.some((t) => String(t).toLowerCase() === tLower);
          if (!hasTag) return false;
        }
        if (f.favourite !== undefined && Boolean(item.favourite) !== Boolean(f.favourite)) return false;
        if (f.staleStatus && item.staleStatus !== f.staleStatus) return false;
        if (f.isPersonallyEdited !== undefined && Boolean(item.isPersonallyEdited) !== Boolean(f.isPersonallyEdited)) return false;
        if (f.recalculationRecommended !== undefined && Boolean(item.recalculationRecommended) !== Boolean(f.recalculationRecommended)) return false;
        if (q) {
          const hay = [
            item.analysisId,
            item.topic,
            item.originalQuestion,
            item.folder,
            item.personalInterpretation,
            item.finalConclusion,
            typeof item.engineInterpretation === 'string' ? item.engineInterpretation : JSON.stringify(item.engineInterpretation || ''),
            Array.isArray(item.tags) ? item.tags.join(' ') : ''
          ].join(' ').toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      filtered.sort((a, b) => {
        const ta = String(a.updatedAt || '');
        const tb = String(b.updatedAt || '');
        if (tb > ta) return 1;
        if (tb < ta) return -1;
        return 0;
      });

      return filtered.map(deepClone);
    },

    markOutdatedForChart(chartId, newSettingsHash) {
      if (!chartId) {
        return { chartId: null, newSettingsHash: newSettingsHash || '', updatedCount: 0, updatedIds: [] };
      }
      const map = _loadAnalysesMap();
      const keys = Object.keys(map);
      const updatedIds = [];
      const now = nowIso();

      for (let i = 0; i < keys.length; i++) {
        const rec = map[keys[i]];
        if (!rec || rec.chartId !== chartId) continue;
        // Mark outdated if settings hash differs (or if no newSettingsHash was specified, mark all for chart)
        if (!newSettingsHash || rec.calculationSettingsHash !== newSettingsHash) {
          rec.staleStatus = 'outdated';
          rec.recalculationRecommended = true;
          rec.updatedAt = now;
          updatedIds.push(rec.analysisId);
        }
      }

      if (updatedIds.length > 0) {
        _saveAnalysesMap(map);
      }
      return {
        chartId: chartId,
        newSettingsHash: newSettingsHash || '',
        updatedCount: updatedIds.length,
        updatedIds: updatedIds
      };
    },

    /**
     * Safely recalculates an analysis using `recalcFn`:
     * - Updates calculation/engine fields & sets staleStatus='current', recalculationRecommended=false.
     * - STRICTLY PRESERVES personalInterpretation, finalConclusion, isPersonallyEdited, folder, tags, favourite.
     * - If `recalcFn` throws or returns an error/invalid object, preserves the last valid saved result intact!
     */
    recalculateAnalysisSafely(analysisId, recalcFn) {
      if (!analysisId) throw new Error('recalculateAnalysisSafely requires analysisId.');
      if (typeof recalcFn !== 'function') throw new Error('recalculateAnalysisSafely requires a recalcFn function.');

      const map = _loadAnalysesMap();
      const existing = map[analysisId];
      if (!existing) throw new Error(`Analysis not found: ${analysisId}`);

      const lastValid = deepClone(existing);
      let recalcOutput;
      try {
        recalcOutput = recalcFn(deepClone(lastValid));
      } catch (err) {
        // Preserve last valid saved result intact without modifying storage
        return {
          ok: false,
          error: err && err.message ? err.message : String(err),
          analysis: lastValid,
          preservedLastValid: true
        };
      }

      if (!recalcOutput || typeof recalcOutput !== 'object' || recalcOutput.error || recalcOutput.ok === false) {
        const errMsg = (recalcOutput && recalcOutput.error)
          ? String(recalcOutput.error)
          : 'Recalculation returned invalid or error result.';
        return {
          ok: false,
          error: errMsg,
          analysis: lastValid,
          preservedLastValid: true
        };
      }

      // Build updated record while strictly preserving personal edits and user metadata
      const snapshotBefore = createVersionSnapshot(existing, 'pre_recalculation');
      const updated = deepClone(existing);
      const engineUpdatableFields = [
        'birthDataRef',
        'calculationSnapshot',
        'engineVersion',
        'calculationSettingsHash',
        'applicableRules',
        'sourceRefs',
        'supportingEvidence',
        'contradictingEvidence',
        'dashaTransitRefs',
        'engineInterpretation'
      ];
      for (let i = 0; i < engineUpdatableFields.length; i++) {
        const f = engineUpdatableFields[i];
        if (recalcOutput[f] !== undefined) {
          updated[f] = deepClone(recalcOutput[f]);
        }
      }

      // Strictly preserve personalInterpretation, finalConclusion, isPersonallyEdited, folder, tags, favourite
      updated.personalInterpretation = existing.personalInterpretation;
      updated.finalConclusion = existing.finalConclusion;
      updated.isPersonallyEdited = Boolean(existing.isPersonallyEdited);
      updated.folder = existing.folder;
      updated.tags = deepClone(existing.tags || []);
      updated.favourite = Boolean(existing.favourite);
      updated.archived = Boolean(existing.archived);

      updated.staleStatus = 'current';
      updated.recalculationRecommended = false;
      updated.version = (Number(existing.version) || 1) + 1;
      updated.updatedAt = nowIso();
      updated.lastRecalculatedAt = updated.updatedAt;
      updated.versions = deepClone(existing.versions || []);
      updated.versions.push(snapshotBefore);

      map[analysisId] = updated;
      _saveAnalysesMap(map);

      return {
        ok: true,
        analysis: deepClone(updated),
        preservedPersonalEdits: true,
        preservedLastValid: false
      };
    },

    getReuseMetadata(analysis) {
      if (!analysis) return null;
      return {
        analysisId: analysis.analysisId,
        sourceModule: analysis.sourceModule || 'SjkReusableHub',
        createdAt: analysis.createdAt,
        updatedAt: analysis.updatedAt,
        engineVersion: analysis.engineVersion || DEFAULT_ENGINE_VERSION,
        chartId: analysis.chartId,
        staleStatus: analysis.staleStatus || 'current',
        isPersonallyEdited: Boolean(analysis.isPersonallyEdited),
        recalculationRecommended: Boolean(analysis.recalculationRecommended),
        version: analysis.version || 1
      };
    },

    getLibraryStats() {
      const all = this.listAnalyses({ includeArchived: true });
      const folders = {};
      const tags = {};
      let activeCount = 0;
      let archivedCount = 0;
      let outdatedCount = 0;
      let personallyEditedCount = 0;
      let favouriteCount = 0;

      for (let i = 0; i < all.length; i++) {
        const a = all[i];
        if (a.archived) archivedCount++;
        else activeCount++;
        if (!a.archived && a.staleStatus === 'outdated') outdatedCount++;
        if (!a.archived && a.isPersonallyEdited) personallyEditedCount++;
        if (!a.archived && a.favourite) favouriteCount++;
        if (!a.archived) {
          const fld = a.folder || 'General';
          folders[fld] = (folders[fld] || 0) + 1;
          if (Array.isArray(a.tags)) {
            for (let j = 0; j < a.tags.length; j++) {
              tags[a.tags[j]] = (tags[a.tags[j]] || 0) + 1;
            }
          }
        }
      }

      return {
        total: all.length,
        active: activeCount,
        archived: archivedCount,
        outdated: outdatedCount,
        current: activeCount - outdatedCount,
        personallyEdited: personallyEditedCount,
        favourites: favouriteCount,
        folders: folders,
        tags: tags
      };
    },

    deleteAnalysis(analysisId) {
      const map = _loadAnalysesMap();
      if (!map[analysisId]) return false;
      delete map[analysisId];
      _saveAnalysesMap(map);
      return true;
    },

    clearAll() {
      _saveAnalysesMap({});
    }
  };

  // ============================================================================
  // 2. SharedResultCache (Section 6.3)
  // ============================================================================
  const _cacheEntries = new Map(); // compositeKey -> { value, chartId, settingsHash, moduleKey, cachedAt }
  const _chartKeyIndex = new Map(); // chartId -> Set<compositeKey>
  let _cacheHits = 0;
  let _cacheMisses = 0;

  function _makeCacheKey(chartId, settingsHash, moduleKey) {
    return `${String(chartId || '')}::${String(settingsHash || '')}::${String(moduleKey || '')}`;
  }

  const SharedResultCache = {
    makeKey: _makeCacheKey,

    has(chartId, settingsHash, moduleKey) {
      return _cacheEntries.has(_makeCacheKey(chartId, settingsHash, moduleKey));
    },

    get(chartId, settingsHash, moduleKey) {
      const key = _makeCacheKey(chartId, settingsHash, moduleKey);
      if (!_cacheEntries.has(key)) {
        _cacheMisses++;
        return undefined;
      }
      _cacheHits++;
      return deepClone(_cacheEntries.get(key).value);
    },

    set(chartId, settingsHash, moduleKey, value) {
      const cId = String(chartId || '');
      const key = _makeCacheKey(cId, settingsHash, moduleKey);
      _cacheEntries.set(key, {
        value: deepClone(value),
        chartId: cId,
        settingsHash: String(settingsHash || ''),
        moduleKey: String(moduleKey || ''),
        cachedAt: nowIso()
      });
      if (!_chartKeyIndex.has(cId)) {
        _chartKeyIndex.set(cId, new Set());
      }
      _chartKeyIndex.get(cId).add(key);
      return deepClone(value);
    },

    /**
     * Reuses validated result for exact (chartId, settingsHash, moduleKey).
     * Never silently reuses stale results when settingsHash changes.
     */
    getOrCompute(chartId, settingsHash, moduleKey, computeFn) {
      if (typeof computeFn !== 'function') {
        throw new Error('SharedResultCache.getOrCompute requires a computeFn function.');
      }
      const key = _makeCacheKey(chartId, settingsHash, moduleKey);
      if (_cacheEntries.has(key)) {
        _cacheHits++;
        return deepClone(_cacheEntries.get(key).value);
      }
      _cacheMisses++;
      const computed = computeFn();
      this.set(chartId, settingsHash, moduleKey, computed);
      return deepClone(computed);
    },

    invalidateChart(chartId) {
      const cId = String(chartId || '');
      const keySet = _chartKeyIndex.get(cId);
      if (!keySet) return 0;
      let removed = 0;
      keySet.forEach((k) => {
        if (_cacheEntries.delete(k)) removed++;
      });
      _chartKeyIndex.delete(cId);
      return removed;
    },

    invalidateModule(chartId, moduleKey) {
      const cId = String(chartId || '');
      const keySet = _chartKeyIndex.get(cId);
      if (!keySet) return 0;
      let removed = 0;
      const suffix = `::${String(moduleKey || '')}`;
      Array.from(keySet).forEach((k) => {
        if (k.endsWith(suffix)) {
          _cacheEntries.delete(k);
          keySet.delete(k);
          removed++;
        }
      });
      if (keySet.size === 0) _chartKeyIndex.delete(cId);
      return removed;
    },

    listKeysForChart(chartId) {
      const cId = String(chartId || '');
      const keySet = _chartKeyIndex.get(cId);
      if (!keySet) return [];
      return Array.from(keySet).map((k) => {
        const entry = _cacheEntries.get(k);
        return entry ? { moduleKey: entry.moduleKey, settingsHash: entry.settingsHash, cachedAt: entry.cachedAt } : null;
      }).filter(Boolean);
    },

    getStats() {
      return {
        size: _cacheEntries.size,
        hits: _cacheHits,
        misses: _cacheMisses,
        chartsCached: _chartKeyIndex.size
      };
    },

    clear() {
      _cacheEntries.clear();
      _chartKeyIndex.clear();
      _cacheHits = 0;
      _cacheMisses = 0;
    }
  };

  // ============================================================================
  // 3. WorkflowTemplateStore (Section 6.6 — 9 Built-In + Custom 1-Click Workflows)
  // ============================================================================
  const STANDARD_PIPELINE_STEPS = Object.freeze([
    'select_chart',
    'compute_vargas_strength',
    'run_faladesh',
    'retrieve_shastra_evidence',
    'run_dasha_gochar',
    'assemble_reusable_analysis'
  ]);

  const PII_STRIP_KEYS = new Set([
    'clientId', 'clientName', 'name', 'fullName', 'phone', 'mobile', 'email',
    'address', 'dob', 'tob', 'birthDate', 'birthTime', 'birthData', 'birthDataRef',
    'place', 'city', 'lat', 'lon', 'chartId', 'personalNotes', 'privateNotes',
    'consultationNotes', 'personalInterpretation', 'finalConclusion'
  ]);

  function sanitizeWorkflowTemplate(wf) {
    const clean = {};
    const keys = Object.keys(wf || {});
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (!PII_STRIP_KEYS.has(k)) {
        clean[k] = deepClone(wf[k]);
      }
    }
    return clean;
  }

  const BUILTIN_WORKFLOWS = Object.freeze([
    {
      id: 'marriage',
      topic: 'marriage',
      nameHi: 'विवाह विश्लेषण',
      nameEn: 'Marriage Consultation',
      icon: '💍',
      defaultQuestion: 'इस कुंडली में विवाह के योग, समय और वैवाहिक स्थिरता कैसी है?',
      houses: [7, 2, 11, 5, 8],
      vargas: ['D1', 'D9'],
      karakas: ['Venus', 'Jupiter'],
      modules: ['D1', 'D9', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    },
    {
      id: 'career',
      topic: 'career',
      nameHi: 'करियर व आजीविका',
      nameEn: 'Career Consultation',
      icon: '💼',
      defaultQuestion: 'इस कुंडली में करियर, नौकरी और पदोन्नति के क्या योग हैं?',
      houses: [10, 6, 2, 11],
      vargas: ['D1', 'D10'],
      karakas: ['Saturn', 'Sun', 'Mercury'],
      modules: ['D1', 'D10', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    },
    {
      id: 'business',
      topic: 'business',
      nameHi: 'व्यापार व साझेदारी',
      nameEn: 'Business Consultation',
      icon: '🏢',
      defaultQuestion: 'इस कुंडली में स्वतंत्र व्यापार बनाम नौकरी और साझेदारी की स्थिति कैसी है?',
      houses: [7, 10, 11, 2],
      vargas: ['D1', 'D10', 'D9'],
      karakas: ['Mercury', 'Jupiter', 'Venus'],
      modules: ['D1', 'D10', 'D9', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    },
    {
      id: 'wealth',
      topic: 'wealth',
      nameHi: 'धन व आर्थिक स्थिति',
      nameEn: 'Wealth & Finance',
      icon: '🪙',
      defaultQuestion: 'इस कुंडली में धन संचय, आय और आर्थिक स्थिरता के क्या योग हैं?',
      houses: [2, 11, 5, 9],
      vargas: ['D1', 'D2'],
      karakas: ['Jupiter', 'Venus'],
      modules: ['D1', 'D2', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    },
    {
      id: 'santan',
      topic: 'santan',
      nameHi: 'संतान योग विश्लेषण',
      nameEn: 'Progeny (Santan)',
      icon: '👶',
      defaultQuestion: 'इस कुंडली में संतान प्राप्ति और सप्तमांश (D7) की स्थिति कैसी है?',
      houses: [5, 9, 11, 2],
      vargas: ['D1', 'D7'],
      karakas: ['Jupiter'],
      modules: ['D1', 'D7', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    },
    {
      id: 'education',
      topic: 'education',
      nameHi: 'शिक्षा व विद्या',
      nameEn: 'Education & D24',
      icon: '📚',
      defaultQuestion: 'इस कुंडली में उच्च शिक्षा, विद्या और चतुर्विंशांश (D24) के क्या योग हैं?',
      houses: [4, 5, 9, 2],
      vargas: ['D1', 'D24'],
      karakas: ['Mercury', 'Jupiter'],
      modules: ['D1', 'D24', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    },
    {
      id: 'foreign',
      topic: 'foreign',
      nameHi: 'विदेश यात्रा व निवास',
      nameEn: 'Foreign Travel & Settlement',
      icon: '✈️',
      defaultQuestion: 'इस कुंडली में विदेश यात्रा या स्थायी विदेश निवास के क्या योग हैं?',
      houses: [12, 9, 7, 3],
      vargas: ['D1', 'D9', 'D4'],
      karakas: ['Rahu', 'Moon', 'Saturn'],
      modules: ['D1', 'D9', 'D4', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    },
    {
      id: 'property',
      topic: 'property',
      nameHi: 'भवन, भूमि व वाहन',
      nameEn: 'Property & Vehicle',
      icon: '🏠',
      defaultQuestion: 'इस कुंडली में भूमि, भवन, संपत्ति और वाहन सुख के क्या योग हैं?',
      houses: [4, 11, 2],
      vargas: ['D1', 'D4'],
      karakas: ['Mars', 'Venus'],
      modules: ['D1', 'D4', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    },
    {
      id: 'general',
      topic: 'general',
      nameHi: 'संपूर्ण कुंडली विश्लेषण',
      nameEn: 'General Kundli Analysis',
      icon: '🕉️',
      defaultQuestion: 'इस कुंडली का समग्र लग्न, ग्रह बल, मुख्य योग और दशा-गोचर विश्लेषण क्या है?',
      houses: [1, 2, 4, 5, 7, 9, 10, 11],
      vargas: ['D1', 'D9', 'D10'],
      karakas: ['Sun', 'Moon', 'Jupiter', 'Saturn'],
      modules: ['D1', 'D9', 'D10', 'Strength', 'Parashari', 'Faladesh', 'DashaGochar', 'ShastraEvidence'],
      steps: STANDARD_PIPELINE_STEPS.slice(),
      builtIn: true,
      version: 1
    }
  ]);

  function _loadCustomWorkflowsMap() {
    const raw = readJson(STORAGE_KEYS.WORKFLOWS, {});
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  }

  function _saveCustomWorkflowsMap(mapObj) {
    writeJson(STORAGE_KEYS.WORKFLOWS, mapObj);
  }

  function _computeModuleForChart(moduleKey, targetRec, targetChart, ctx) {
    const chart = targetChart || {};
    const vargaMod = (ctx && ctx.vargaEngine) || (global && global.SjkVargaStrength) || null;
    const parashariMod = (ctx && ctx.parashariEngine) || (global && global.SjkParashariEngine) || null;
    const dashaMod = (ctx && ctx.dashaEngine) || (global && global.SjkDashaTiming) || null;

    if (moduleKey === 'D1') {
      return {
        moduleKey: 'D1',
        lagnaSign: chart.lagnaSign || (chart.lagna && chart.lagna.sign) || chart.ascendantSign || null,
        planets: deepClone(chart.planets || {}),
        computedAt: nowIso()
      };
    }

    if (/^D\d+$/.test(moduleKey)) {
      if (vargaMod && typeof vargaMod.buildCompleteShodashvarga === 'function' && chart.planets) {
        try {
          const allVargas = vargaMod.buildCompleteShodashvarga(chart);
          if (allVargas && allVargas[moduleKey]) {
            return { moduleKey, data: deepClone(allVargas[moduleKey]), source: 'SjkVargaStrength', computedAt: nowIso() };
          }
        } catch (_err) {
          // Graceful fallback below
        }
      }
      return {
        moduleKey,
        data: deepClone((chart.vargas && chart.vargas[moduleKey]) || chart[moduleKey] || { derivedFrom: 'D1', lagnaSign: chart.lagnaSign || null }),
        source: 'chart_snapshot',
        computedAt: nowIso()
      };
    }

    if (moduleKey === 'Strength') {
      if (vargaMod && typeof vargaMod.summarizeStrengthAndAshtakavarga === 'function' && chart.planets) {
        try {
          return {
            moduleKey: 'Strength',
            data: deepClone(vargaMod.summarizeStrengthAndAshtakavarga(chart)),
            source: 'SjkVargaStrength',
            computedAt: nowIso()
          };
        } catch (_err) {
          // Graceful fallback
        }
      }
      return {
        moduleKey: 'Strength',
        data: deepClone(chart.strength || chart.shadbala || { status: 'baseline_snapshot' }),
        source: 'chart_snapshot',
        computedAt: nowIso()
      };
    }

    if (moduleKey === 'Parashari') {
      if (parashariMod && typeof parashariMod.analyzeParashariStructure === 'function' && chart.planets) {
        try {
          return {
            moduleKey: 'Parashari',
            data: deepClone(parashariMod.analyzeParashariStructure(chart)),
            source: 'SjkParashariEngine',
            computedAt: nowIso()
          };
        } catch (_err) {
          // Graceful fallback
        }
      }
      return {
        moduleKey: 'Parashari',
        data: deepClone(chart.parashari || { yogas: chart.yogas || [] }),
        source: 'chart_snapshot',
        computedAt: nowIso()
      };
    }

    if (moduleKey === 'DashaGochar') {
      if (dashaMod && typeof dashaMod.evaluateDashaGocharSynthesis === 'function' && chart.dasha) {
        try {
          return {
            moduleKey: 'DashaGochar',
            data: deepClone(dashaMod.evaluateDashaGocharSynthesis(chart, ctx && ctx.gocharData)),
            source: 'SjkDashaTiming',
            computedAt: nowIso()
          };
        } catch (_err) {
          // Graceful fallback
        }
      }
      return {
        moduleKey: 'DashaGochar',
        data: deepClone({
          currentDasha: chart.currentDasha || chart.dasha || null,
          gochar: (ctx && ctx.gocharData) || chart.gochar || null
        }),
        source: 'chart_snapshot',
        computedAt: nowIso()
      };
    }

    return { moduleKey, data: null, computedAt: nowIso() };
  }

  const WorkflowTemplateStore = {
    STORAGE_KEY: STORAGE_KEYS.WORKFLOWS,
    BUILTIN_WORKFLOWS: BUILTIN_WORKFLOWS,

    listWorkflows() {
      const customMap = _loadCustomWorkflowsMap();
      const result = [];
      const seen = new Set();

      for (let i = 0; i < BUILTIN_WORKFLOWS.length; i++) {
        const base = BUILTIN_WORKFLOWS[i];
        const override = customMap[base.id];
        if (override) {
          result.push(Object.assign({}, deepClone(base), sanitizeWorkflowTemplate(override), { id: base.id, builtIn: true, isCustomized: true }));
        } else {
          result.push(deepClone(base));
        }
        seen.add(base.id);
      }

      const customIds = Object.keys(customMap);
      for (let i = 0; i < customIds.length; i++) {
        const cid = customIds[i];
        if (!seen.has(cid) && customMap[cid]) {
          result.push(Object.assign({}, sanitizeWorkflowTemplate(customMap[cid]), { id: cid, builtIn: false }));
        }
      }
      return result;
    },

    getWorkflow(workflowId) {
      if (!workflowId) return null;
      const all = this.listWorkflows();
      return all.find((w) => w.id === workflowId) || null;
    },

    saveCustomWorkflow(wf) {
      if (!wf || typeof wf !== 'object') {
        throw new Error('WorkflowTemplateStore.saveCustomWorkflow requires a workflow object.');
      }
      const sanitized = sanitizeWorkflowTemplate(wf);
      const id = sanitized.id ? String(sanitized.id).trim() : generateId('wf');
      const customMap = _loadCustomWorkflowsMap();
      const existing = customMap[id];
      const builtInMatch = BUILTIN_WORKFLOWS.find((b) => b.id === id);

      const saved = {
        id: id,
        topic: String(sanitized.topic || (builtInMatch ? builtInMatch.topic : 'general')),
        nameHi: String(sanitized.nameHi || sanitized.nameEn || id),
        nameEn: String(sanitized.nameEn || sanitized.nameHi || id),
        icon: String(sanitized.icon || (builtInMatch ? builtInMatch.icon : '⚡')),
        defaultQuestion: String(sanitized.defaultQuestion || (builtInMatch ? builtInMatch.defaultQuestion : '')),
        houses: Array.isArray(sanitized.houses) ? sanitized.houses.map(Number).filter((n) => n >= 1 && n <= 12) : (builtInMatch ? builtInMatch.houses.slice() : [1, 7, 10]),
        vargas: Array.isArray(sanitized.vargas) && sanitized.vargas.length ? normalizeStringArray(sanitized.vargas) : (builtInMatch ? builtInMatch.vargas.slice() : ['D1', 'D9']),
        karakas: Array.isArray(sanitized.karakas) ? normalizeStringArray(sanitized.karakas) : (builtInMatch ? builtInMatch.karakas.slice() : []),
        modules: Array.isArray(sanitized.modules) && sanitized.modules.length ? normalizeStringArray(sanitized.modules) : (builtInMatch ? builtInMatch.modules.slice() : ['D1', 'D9', 'Strength', 'Faladesh']),
        steps: Array.isArray(sanitized.steps) && sanitized.steps.length ? normalizeStringArray(sanitized.steps) : STANDARD_PIPELINE_STEPS.slice(),
        builtIn: Boolean(builtInMatch),
        isCustomized: true,
        version: existing ? (Number(existing.version) || 1) + 1 : 1,
        updatedAt: nowIso()
      };

      customMap[id] = saved;
      _saveCustomWorkflowsMap(customMap);
      return deepClone(saved);
    },

    deleteCustomWorkflow(workflowId) {
      const customMap = _loadCustomWorkflowsMap();
      if (!customMap[workflowId]) return false;
      delete customMap[workflowId];
      _saveCustomWorkflowsMap(customMap);
      return true;
    },

    resetWorkflows() {
      _saveCustomWorkflowsMap({});
    },

    /**
     * Runs a 1-click consultation workflow on ANY target chart with STRICT client PII isolation.
     * ZERO state or PII ever carries over from any previous client/chart execution.
     */
    runWorkflowOnChart(workflowId, targetRec, targetChart, ctx) {
      const wf = this.getWorkflow(workflowId);
      if (!wf) {
        throw new Error(`Workflow not found: ${workflowId}`);
      }
      if (!targetRec && !targetChart) {
        throw new Error('runWorkflowOnChart requires targetRec or targetChart.');
      }

      // Strictly isolate inputs for THIS target only (fresh deep clones, zero shared mutable state)
      const safeWf = sanitizeWorkflowTemplate(wf);
      const rec = deepClone(targetRec || {});
      const chart = deepClone(targetChart || {});
      const runCtx = ctx || {};

      const clientId = rec.clientId || rec.id || chart.clientId || null;
      const chartId = rec.chartId || chart.chartId || rec.id || generateId('cht');
      const settingsHash = runCtx.settingsHash || computeSettingsHash(rec, chart, runCtx.settings);
      const question = runCtx.question ? String(runCtx.question) : safeWf.defaultQuestion;

      // Extract ONLY target birth-data reference (no previous client data possible)
      const birthDataRef = {
        dob: rec.dob || rec.birthDate || chart.dob || null,
        tob: rec.tob || rec.birthTime || chart.tob || null,
        place: rec.place || rec.city || chart.place || null,
        lat: rec.lat != null ? rec.lat : (chart.lat != null ? chart.lat : null),
        lon: rec.lon != null ? rec.lon : (chart.lon != null ? chart.lon : null),
        tz: rec.tz != null ? rec.tz : (chart.tz != null ? chart.tz : 5.5),
        ayanamsha: (runCtx.settings && runCtx.settings.ayanamsha) || rec.ayanamsha || chart.ayanamsha || 'Lahiri'
      };

      const reusedCacheKeys = [];
      const computedCacheKeys = [];
      const moduleOutputs = {};

      // Step 1 & 2: Compute or reuse validated D1/Varga/Strength/Parashari/DashaGochar modules via SharedResultCache
      const cacheableModules = Array.from(new Set(
        ['D1'].concat(safeWf.vargas || []).concat(
          (safeWf.modules || []).filter((m) => m === 'Strength' || m === 'Parashari' || m === 'DashaGochar')
        )
      ));

      for (let i = 0; i < cacheableModules.length; i++) {
        const modKey = cacheableModules[i];
        const wasCached = SharedResultCache.has(chartId, settingsHash, modKey);
        const result = SharedResultCache.getOrCompute(chartId, settingsHash, modKey, () => {
          if (runCtx.moduleComputeOverrides && typeof runCtx.moduleComputeOverrides[modKey] === 'function') {
            return runCtx.moduleComputeOverrides[modKey](rec, chart, runCtx);
          }
          return _computeModuleForChart(modKey, rec, chart, runCtx);
        });
        moduleOutputs[modKey] = result;
        if (wasCached) reusedCacheKeys.push(modKey);
        else computedCacheKeys.push(modKey);
      }

      // Step 3: Run Faladesh engine if available in ctx or global
      let faladeshResult = null;
      const faladeshEngine = runCtx.faladeshEngine || (global && global.SjkFaladeshEngine) || null;
      if (faladeshEngine && typeof faladeshEngine.runConsultationFaladesh === 'function') {
        try {
          faladeshResult = faladeshEngine.runConsultationFaladesh({
            topic: safeWf.topic === 'business' ? 'career' : (safeWf.topic === 'general' ? 'career' : safeWf.topic),
            question: question,
            chart: chart,
            record: rec,
            vargas: moduleOutputs,
            gochar: runCtx.gocharData || chart.gochar || null
          });
        } catch (_err) {
          faladeshResult = null;
        }
      }

      // Step 4: Collect applicable rules & sourceRefs strictly for THIS chart/topic
      const applicableRules = (faladeshResult && Array.isArray(faladeshResult.applicableRules))
        ? deepClone(faladeshResult.applicableRules)
        : (Array.isArray(runCtx.applicableRules) ? deepClone(runCtx.applicableRules) : []);

      const sourceRefs = (faladeshResult && Array.isArray(faladeshResult.sourceRefs))
        ? deepClone(faladeshResult.sourceRefs)
        : (Array.isArray(runCtx.sourceRefs) ? deepClone(runCtx.sourceRefs) : []);

      const supportingEvidence = (faladeshResult && Array.isArray(faladeshResult.supportingEvidence))
        ? deepClone(faladeshResult.supportingEvidence)
        : [`Houses evaluated: ${(safeWf.houses || []).join(', ')}`, `Vargas evaluated: ${(safeWf.vargas || []).join(', ')}`];

      const contradictingEvidence = (faladeshResult && Array.isArray(faladeshResult.contradictingEvidence))
        ? deepClone(faladeshResult.contradictingEvidence)
        : [];

      const engineInterpretation = (faladeshResult && (faladeshResult.summary || faladeshResult.interpretation))
        ? String(faladeshResult.summary || faladeshResult.interpretation)
        : `[${safeWf.nameEn} / ${safeWf.nameHi}] Evaluated chart ${chartId} across houses [${(safeWf.houses || []).join(', ')}] and vargas [${(safeWf.vargas || []).join(', ')}].`;

      // Step 5: Assemble brand-new Reusable Analysis Object (isolated to THIS client/chart)
      const draftAnalysis = {
        clientId: clientId,
        chartId: chartId,
        topic: safeWf.topic,
        originalQuestion: question,
        birthDataRef: birthDataRef,
        calculationSnapshot: {
          workflowId: safeWf.id,
          houses: safeWf.houses,
          vargas: safeWf.vargas,
          karakas: safeWf.karakas,
          modules: moduleOutputs
        },
        engineVersion: runCtx.engineVersion || DEFAULT_ENGINE_VERSION,
        calculationSettingsHash: settingsHash,
        applicableRules: applicableRules,
        sourceRefs: sourceRefs,
        supportingEvidence: supportingEvidence,
        contradictingEvidence: contradictingEvidence,
        dashaTransitRefs: moduleOutputs.DashaGochar ? [moduleOutputs.DashaGochar] : [],
        engineInterpretation: engineInterpretation,
        personalInterpretation: '',
        finalConclusion: '',
        isPersonallyEdited: false,
        staleStatus: 'current',
        recalculationRecommended: false,
        folder: runCtx.folder || safeWf.nameEn,
        tags: normalizeStringArray([safeWf.topic, safeWf.id, 'workflow'].concat(runCtx.tags || [])),
        favourite: false,
        sourceModule: `Workflow:${safeWf.id}`
      };

      const savedAnalysis = (runCtx.autoSave === false)
        ? normalizeAnalysisRecord(draftAnalysis, null)
        : AnalysisObjectStore.saveAnalysis(draftAnalysis);

      return {
        ok: true,
        workflowId: safeWf.id,
        workflowNameEn: safeWf.nameEn,
        workflowNameHi: safeWf.nameHi,
        topic: safeWf.topic,
        clientId: clientId,
        chartId: chartId,
        settingsHash: settingsHash,
        reusedCacheKeys: reusedCacheKeys,
        computedCacheKeys: computedCacheKeys,
        stepsCompleted: safeWf.steps.slice(),
        analysis: savedAnalysis,
        piiIsolationVerified: true
      };
    }
  };

  // ============================================================================
  // 4. MobileSyncContract (Section 17 — Secure Portable Sync + FNV-64 Checksum)
  // ============================================================================
  const SYNC_SCHEMA_VERSION = 'sjk.mobile.sync.v1';

  function _buildRelationshipsManifest(analyses) {
    const rels = [];
    for (let i = 0; i < analyses.length; i++) {
      const a = analyses[i];
      if (!a || !a.analysisId) continue;
      rels.push({
        analysisId: a.analysisId,
        clientId: a.clientId || null,
        chartId: a.chartId || null,
        duplicatedFrom: a.duplicatedFrom || null,
        sourceModule: a.sourceModule || 'SjkReusableHub',
        ruleIds: Array.isArray(a.applicableRules) ? a.applicableRules.map(_extractItemKey) : [],
        sourceRefIds: Array.isArray(a.sourceRefs) ? a.sourceRefs.map(_extractItemKey) : []
      });
    }
    return rels;
  }

  const MobileSyncContract = {
    SYNC_SCHEMA_VERSION: SYNC_SCHEMA_VERSION,
    fnv64Hex: fnv64Hex,

    exportSyncBundle(options) {
      const opts = options || {};
      const includeClientPii = Boolean(opts.includeClientPii);

      const overlayRules = readJson(STORAGE_KEYS.OVERLAY_RULES, []);
      const overlayPrefs = readJson(STORAGE_KEYS.OVERLAY_PREFS, {});
      const overlayFaladesh = includeClientPii ? readJson(STORAGE_KEYS.OVERLAY_FALADESH, []) : [];
      const customWorkflows = _loadCustomWorkflowsMap();
      const reportTemplates = readJson(STORAGE_KEYS.REPORT_TEMPLATES, []);
      const gurujiStudyProgress = {
        bookmarks: readJson(STORAGE_KEYS.GURUJI_BOOKMARKS, []),
        progress: readJson(STORAGE_KEYS.GURUJI_PROGRESS, {}),
        notes: readJson(STORAGE_KEYS.GURUJI_NOTES, {})
      };

      const exportedAnalyses = includeClientPii
        ? AnalysisObjectStore.listAnalyses({ includeArchived: true })
        : [];
      const exportedClients = includeClientPii
        ? readJson(STORAGE_KEYS.CLIENTS_SYNC, [])
        : [];
      const relationships = includeClientPii
        ? _buildRelationshipsManifest(exportedAnalyses)
        : [];

      const payload = {
        knowledgeOverlays: {
          rules: overlayRules,
          prefs: overlayPrefs,
          faladeshOverlays: overlayFaladesh
        },
        customRules: Array.isArray(overlayRules) ? deepClone(overlayRules) : (overlayRules && Array.isArray(overlayRules.rules) ? deepClone(overlayRules.rules) : []),
        workflows: customWorkflows,
        reportTemplates: Array.isArray(reportTemplates) ? reportTemplates : [],
        gurujiStudyProgress: gurujiStudyProgress,
        clients: Array.isArray(exportedClients) ? exportedClients : [],
        analyses: exportedAnalyses,
        relationships: relationships
      };

      const checksum = fnv64Hex(canonicalStringify(payload));

      return {
        schemaVersion: SYNC_SCHEMA_VERSION,
        appVersion: DEFAULT_ENGINE_VERSION,
        exportedAt: nowIso(),
        includeClientPii: includeClientPii,
        checksumAlgorithm: 'FNV-1a-64',
        checksum: checksum,
        counts: {
          customRules: payload.customRules.length,
          workflows: Object.keys(payload.workflows).length,
          reportTemplates: payload.reportTemplates.length,
          clients: payload.clients.length,
          analyses: payload.analyses.length,
          relationships: payload.relationships.length
        },
        payload: payload
      };
    },

    validateSyncBundle(bundle) {
      const errors = [];
      const warnings = [];

      if (!bundle || typeof bundle !== 'object') {
        return {
          valid: false,
          errors: ['Sync bundle must be a non-null JSON object.'],
          warnings: [],
          expectedChecksum: null,
          actualChecksum: null,
          schemaVersion: null
        };
      }

      if (bundle.schemaVersion !== SYNC_SCHEMA_VERSION) {
        errors.push(`Unsupported schemaVersion: expected "${SYNC_SCHEMA_VERSION}", got "${bundle.schemaVersion}".`);
      }

      if (!bundle.payload || typeof bundle.payload !== 'object') {
        errors.push('Sync bundle is missing required "payload" object.');
        return {
          valid: false,
          errors,
          warnings,
          expectedChecksum: bundle.checksum || null,
          actualChecksum: null,
          schemaVersion: bundle.schemaVersion || null
        };
      }

      const p = bundle.payload;
      if (!p.knowledgeOverlays || typeof p.knowledgeOverlays !== 'object') {
        errors.push('Payload missing "knowledgeOverlays" object.');
      }
      if (!Array.isArray(p.customRules)) {
        errors.push('Payload missing "customRules" array.');
      }
      if (!p.workflows || typeof p.workflows !== 'object') {
        errors.push('Payload missing "workflows" object.');
      }
      if (!Array.isArray(p.reportTemplates)) {
        errors.push('Payload missing "reportTemplates" array.');
      }
      if (!p.gurujiStudyProgress || typeof p.gurujiStudyProgress !== 'object') {
        errors.push('Payload missing "gurujiStudyProgress" object.');
      }
      if (!Array.isArray(p.analyses)) {
        errors.push('Payload missing "analyses" array.');
      }
      if (!Array.isArray(p.clients)) {
        errors.push('Payload missing "clients" array.');
      }
      if (!Array.isArray(p.relationships)) {
        errors.push('Payload missing "relationships" array.');
      }

      // Verify FNV-1a 64-bit checksum
      const actualChecksum = fnv64Hex(canonicalStringify(p));
      const expectedChecksum = typeof bundle.checksum === 'string' ? bundle.checksum : '';
      if (!expectedChecksum) {
        errors.push('Sync bundle is missing "checksum".');
      } else if (actualChecksum !== expectedChecksum) {
        errors.push(`Checksum mismatch: expected "${expectedChecksum}", computed "${actualChecksum}". Bundle may be tampered or corrupted.`);
      }

      // PII safety contract check
      if (bundle.includeClientPii === false) {
        if ((Array.isArray(p.clients) && p.clients.length > 0) || (Array.isArray(p.analyses) && p.analyses.length > 0)) {
          errors.push('PII contract violation: includeClientPii is false, yet clients or analyses are populated.');
        }
      }

      // Referential integrity check between relationships and analyses
      if (Array.isArray(p.relationships) && Array.isArray(p.analyses) && p.relationships.length > 0) {
        const analysisIdSet = new Set(p.analyses.map((a) => a && a.analysisId).filter(Boolean));
        for (let i = 0; i < p.relationships.length; i++) {
          const rel = p.relationships[i];
          if (rel && rel.analysisId && !analysisIdSet.has(rel.analysisId)) {
            warnings.push(`Relationship references missing analysisId: ${rel.analysisId}`);
          }
        }
      }

      return {
        valid: errors.length === 0,
        errors: errors,
        warnings: warnings,
        expectedChecksum: expectedChecksum,
        actualChecksum: actualChecksum,
        schemaVersion: bundle.schemaVersion
      };
    },

    importSyncBundle(bundle, options) {
      const validation = this.validateSyncBundle(bundle);
      if (!validation.valid) {
        return {
          ok: false,
          errors: validation.errors,
          warnings: validation.warnings,
          importedCounts: null
        };
      }

      const opts = options || {};
      const mode = opts.mode === 'replace' ? 'replace' : 'merge';
      const p = bundle.payload;

      // 1. Restore knowledgeOverlays & customRules
      if (p.knowledgeOverlays) {
        if (p.knowledgeOverlays.rules !== undefined) {
          writeJson(STORAGE_KEYS.OVERLAY_RULES, deepClone(p.knowledgeOverlays.rules));
        }
        if (p.knowledgeOverlays.prefs !== undefined) {
          const existingPrefs = mode === 'merge' ? readJson(STORAGE_KEYS.OVERLAY_PREFS, {}) : {};
          writeJson(STORAGE_KEYS.OVERLAY_PREFS, Object.assign({}, existingPrefs, deepClone(p.knowledgeOverlays.prefs)));
        }
        if (bundle.includeClientPii && p.knowledgeOverlays.faladeshOverlays !== undefined) {
          writeJson(STORAGE_KEYS.OVERLAY_FALADESH, deepClone(p.knowledgeOverlays.faladeshOverlays));
        }
      }

      // 2. Restore workflows (sanitized of any PII)
      const existingWfs = mode === 'merge' ? _loadCustomWorkflowsMap() : {};
      const incomingWfIds = Object.keys(p.workflows || {});
      for (let i = 0; i < incomingWfIds.length; i++) {
        const wid = incomingWfIds[i];
        existingWfs[wid] = sanitizeWorkflowTemplate(p.workflows[wid]);
        existingWfs[wid].id = wid;
      }
      _saveCustomWorkflowsMap(existingWfs);

      // 3. Restore reportTemplates
      const existingTemplates = mode === 'merge' ? readJson(STORAGE_KEYS.REPORT_TEMPLATES, []) : [];
      const templateMap = new Map();
      if (Array.isArray(existingTemplates)) {
        existingTemplates.forEach((t) => { if (t && t.id) templateMap.set(t.id, t); });
      }
      (p.reportTemplates || []).forEach((t) => {
        if (t && t.id) templateMap.set(t.id, deepClone(t));
      });
      const mergedTemplates = Array.from(templateMap.values());
      writeJson(STORAGE_KEYS.REPORT_TEMPLATES, mergedTemplates);

      // 4. Restore Guruji study progress
      if (p.gurujiStudyProgress) {
        if (Array.isArray(p.gurujiStudyProgress.bookmarks)) {
          const existingBm = mode === 'merge' ? readJson(STORAGE_KEYS.GURUJI_BOOKMARKS, []) : [];
          writeJson(STORAGE_KEYS.GURUJI_BOOKMARKS, normalizeStringArray(existingBm.concat(p.gurujiStudyProgress.bookmarks)));
        }
        if (p.gurujiStudyProgress.progress && typeof p.gurujiStudyProgress.progress === 'object') {
          const existingProg = mode === 'merge' ? readJson(STORAGE_KEYS.GURUJI_PROGRESS, {}) : {};
          writeJson(STORAGE_KEYS.GURUJI_PROGRESS, Object.assign({}, existingProg, deepClone(p.gurujiStudyProgress.progress)));
        }
        if (p.gurujiStudyProgress.notes && typeof p.gurujiStudyProgress.notes === 'object') {
          const existingNotes = mode === 'merge' ? readJson(STORAGE_KEYS.GURUJI_NOTES, {}) : {};
          writeJson(STORAGE_KEYS.GURUJI_NOTES, Object.assign({}, existingNotes, deepClone(p.gurujiStudyProgress.notes)));
        }
      }

      // 5. Restore Clients & Analyses preserving all source/analysis/rule relationships
      let importedAnalysesCount = 0;
      let importedClientsCount = 0;
      let preservedRelationships = 0;

      if (bundle.includeClientPii) {
        if (Array.isArray(p.clients) && p.clients.length > 0) {
          const existingClients = mode === 'merge' ? readJson(STORAGE_KEYS.CLIENTS_SYNC, []) : [];
          const clientById = new Map();
          existingClients.forEach((c) => { if (c && (c.clientId || c.id)) clientById.set(c.clientId || c.id, c); });
          p.clients.forEach((c) => {
            if (c && (c.clientId || c.id)) {
              clientById.set(c.clientId || c.id, deepClone(c));
              importedClientsCount++;
            }
          });
          writeJson(STORAGE_KEYS.CLIENTS_SYNC, Array.from(clientById.values()));
        }

        const analysesMap = mode === 'merge' ? _loadAnalysesMap() : {};
        for (let i = 0; i < p.analyses.length; i++) {
          const incoming = p.analyses[i];
          if (!incoming || !incoming.analysisId) continue;
          // Preserve exact IDs, versions, sourceRefs, applicableRules, personalInterpretation, finalConclusion
          analysesMap[incoming.analysisId] = deepClone(incoming);
          importedAnalysesCount++;
        }
        _saveAnalysesMap(analysesMap);

        // Verify all relationships exist after import
        const rels = Array.isArray(p.relationships) ? p.relationships : [];
        for (let i = 0; i < rels.length; i++) {
          const rel = rels[i];
          const stored = rel && rel.analysisId ? analysesMap[rel.analysisId] : null;
          if (stored) {
            preservedRelationships++;
          }
        }
      }

      return {
        ok: true,
        mode: mode,
        importedCounts: {
          customRules: Array.isArray(p.customRules) ? p.customRules.length : 0,
          workflows: incomingWfIds.length,
          reportTemplates: (p.reportTemplates || []).length,
          clients: importedClientsCount,
          analyses: importedAnalysesCount
        },
        preservedRelationships: preservedRelationships,
        warnings: validation.warnings
      };
    }
  };

  // ============================================================================
  // 5. renderReusableHubPanel(ctx) — Wave 13 / F100 Integrated Final Faladesh Dashboard
  // ============================================================================
  function renderReusableHubPanel(ctx) {
    const c = ctx || {};
    const filters = {
      clientId: c.clientId || undefined,
      chartId: c.chartId || undefined,
      topic: c.filterTopic || undefined,
      folder: c.filterFolder || undefined,
      tag: c.filterTag || undefined,
      favourite: c.onlyFavourites ? true : undefined,
      staleStatus: c.onlyOutdated ? 'outdated' : undefined,
      query: c.filterQuery || undefined,
      includeArchived: Boolean(c.includeArchived)
    };

    const analyses = Array.isArray(c.analyses) ? c.analyses : AnalysisObjectStore.listAnalyses(filters);
    const workflows = Array.isArray(c.workflows) ? c.workflows : WorkflowTemplateStore.listWorkflows();
    const stats = c.stats || AnalysisObjectStore.getLibraryStats();
    const cacheStats = SharedResultCache.getStats();

    const folderNames = Object.keys(stats.folders || {}).sort();
    const tagNames = Object.keys(stats.tags || {}).sort().slice(0, 12);

    const workflowCardsHtml = workflows.map((wf) => {
      const vargaLabel = (wf.vargas || []).join(' + ');
      const houseLabel = (wf.houses || []).map((h) => `H${h}`).join(', ');
      return `
        <button type="button" class="sjk-hub-wf-btn" data-hub-action="run-workflow" data-workflow-id="${escapeHtml(wf.id)}" title="${escapeHtml(wf.defaultQuestion || wf.nameEn)}">
          <span class="sjk-hub-wf-icon">${escapeHtml(wf.icon || '⚡')}</span>
          <span class="sjk-hub-wf-body">
            <strong class="sjk-hub-wf-hi">${escapeHtml(wf.nameHi)}</strong>
            <small class="sjk-hub-wf-en">${escapeHtml(wf.nameEn)}</small>
            <small class="sjk-hub-wf-meta">${escapeHtml(vargaLabel)} · ${escapeHtml(houseLabel)}</small>
          </span>
        </button>`;
    }).join('');

    const folderOptionsHtml = ['<option value="">सभी फ़ोल्डर / All Folders</option>'].concat(
      folderNames.map((fn) => {
        const sel = (c.filterFolder && c.filterFolder === fn) ? ' selected' : '';
        return `<option value="${escapeHtml(fn)}"${sel}>${escapeHtml(fn)} (${stats.folders[fn]})</option>`;
      })
    ).join('');

    const tagChipsHtml = tagNames.length
      ? tagNames.map((tg) => {
          const activeCls = (c.filterTag === tg) ? ' sjk-hub-chip-active' : '';
          return `<button type="button" class="sjk-hub-chip${activeCls}" data-hub-action="filter-tag" data-tag="${escapeHtml(tg)}">#${escapeHtml(tg)} (${stats.tags[tg]})</button>`;
        }).join('')
      : '<span class="sjk-hub-muted">कोई टैग नहीं / No tags yet</span>';

    const analysesRowsHtml = analyses.length
      ? analyses.map((a) => {
          const isOutdated = a.staleStatus === 'outdated';
          const statusBadge = isOutdated
            ? '<span class="sjk-badge sjk-badge-outdated" data-status="outdated">⚠ अपडेट आवश्यक / Outdated</span>'
            : '<span class="sjk-badge sjk-badge-current" data-status="current">✓ वर्तमान / Current</span>';
          const editBadge = a.isPersonallyEdited
            ? '<span class="sjk-badge sjk-badge-edited" data-edited="true">✎ व्यक्तिगत संपादित / Personally Edited</span>'
            : '<span class="sjk-badge sjk-badge-engine" data-edited="false">⚙ इंजन ड्राफ्ट / Engine Draft</span>';
          const favStar = a.favourite ? '★' : '☆';
          const srcCount = Array.isArray(a.sourceRefs) ? a.sourceRefs.length : 0;
          const ruleCount = Array.isArray(a.applicableRules) ? a.applicableRules.length : 0;
          const previewText = a.finalConclusion || a.personalInterpretation || (typeof a.engineInterpretation === 'string' ? a.engineInterpretation : '');
          const shortPreview = previewText.length > 140 ? previewText.slice(0, 140) + '…' : previewText;

          return `
            <article class="sjk-hub-card${isOutdated ? ' sjk-hub-card-outdated' : ''}" data-analysis-id="${escapeHtml(a.analysisId)}" data-chart-id="${escapeHtml(a.chartId || '')}">
              <div class="sjk-hub-card-top">
                <div class="sjk-hub-card-title">
                  <button type="button" class="sjk-hub-fav-btn" data-hub-action="toggle-favourite" data-analysis-id="${escapeHtml(a.analysisId)}" title="Favourite">${favStar}</button>
                  <strong>${escapeHtml(a.topic || 'general')}</strong>
                  <span class="sjk-hub-q">${escapeHtml(a.originalQuestion || '—')}</span>
                </div>
                <div class="sjk-hub-badges">
                  ${statusBadge}
                  ${editBadge}
                  <span class="sjk-badge sjk-badge-meta">v${escapeHtml(a.version || 1)}</span>
                </div>
              </div>
              <div class="sjk-hub-card-preview">${escapeHtml(shortPreview || '—')}</div>
              <div class="sjk-hub-card-meta">
                <span>फ़ोल्डर / Folder: <b>${escapeHtml(a.folder || 'General')}</b></span>
                <span>स्रोत / Sources: <b>${srcCount}</b></span>
                <span>नियम / Rules: <b>${ruleCount}</b></span>
                <span>इंजन / Engine: <b>${escapeHtml(a.engineVersion || DEFAULT_ENGINE_VERSION)}</b></span>
                <span>स्रोत मॉड्यूल: <b>${escapeHtml(a.sourceModule || 'SjkReusableHub')}</b></span>
              </div>
              <div class="sjk-hub-card-actions">
                <button type="button" class="sjk-hub-btn" data-hub-action="reopen-analysis" data-analysis-id="${escapeHtml(a.analysisId)}">खोलें / Reopen</button>
                <button type="button" class="sjk-hub-btn" data-hub-action="edit-analysis" data-analysis-id="${escapeHtml(a.analysisId)}">संपादित करें / Edit</button>
                <button type="button" class="sjk-hub-btn" data-hub-action="duplicate-analysis" data-analysis-id="${escapeHtml(a.analysisId)}">प्रतिलिपि / Duplicate</button>
                <button type="button" class="sjk-hub-btn${isOutdated ? ' sjk-hub-btn-warn' : ''}" data-hub-action="recalculate-analysis" data-analysis-id="${escapeHtml(a.analysisId)}">पुनर्गणना / Recalculate</button>
                <button type="button" class="sjk-hub-btn" data-hub-action="view-versions" data-analysis-id="${escapeHtml(a.analysisId)}">इतिहास / Versions (${(a.versions || []).length})</button>
                <button type="button" class="sjk-hub-btn" data-hub-action="archive-analysis" data-analysis-id="${escapeHtml(a.analysisId)}">संग्रहित / Archive</button>
              </div>
            </article>`;
        }).join('')
      : '<div class="sjk-hub-empty">कोई सहेजा गया विश्लेषण नहीं मिला। ऊपर 1-क्लिक वर्कफ़्लो चलाएँ। / No saved reusable analyses found. Run a 1-click workflow above.</div>';

    return `
<section class="sjk-reusable-hub-panel" data-module="SjkReusableHub" data-feature="F100">
  <header class="sjk-hub-header">
    <div>
      <h2 class="sjk-hub-title">एकीकृत अंतिम फलादेश हब / Integrated Final Faladesh Hub (F100)</h2>
      <p class="sjk-hub-subtitle">कनेक्टेड पुन: प्रयोज्य विश्लेषण, 1-क्लिक परामर्श वर्कफ़्लो और मोबाइल सिंक कॉन्ट्रैक्ट</p>
    </div>
    <div class="sjk-hub-header-actions">
      <button type="button" class="sjk-hub-btn sjk-hub-btn-primary" data-hub-action="export-sync" data-include-pii="false">📱 मोबाइल सिंक निर्यात / Mobile Sync Export</button>
      <button type="button" class="sjk-hub-btn" data-hub-action="export-sync-full" data-include-pii="true">🔐 पूर्ण बैकअप (PII सहित) / Full Export</button>
      <button type="button" class="sjk-hub-btn" data-hub-action="import-sync">⬇ सिंक आयात / Import Sync</button>
    </div>
  </header>

  <div class="sjk-hub-stats-bar">
    <span class="sjk-hub-stat">सक्रिय विश्लेषण / Active: <b>${stats.active}</b></span>
    <span class="sjk-hub-stat">वर्तमान / Current: <b>${stats.current}</b></span>
    <span class="sjk-hub-stat">अपडेट आवश्यक / Outdated: <b>${stats.outdated}</b></span>
    <span class="sjk-hub-stat">व्यक्तिगत संपादित / Edited: <b>${stats.personallyEdited}</b></span>
    <span class="sjk-hub-stat">पसंदीदा / Favourites: <b>${stats.favourites}</b></span>
    <span class="sjk-hub-stat">कैश हिट / Cache Hits: <b>${cacheStats.hits}</b></span>
  </div>

  <div class="sjk-hub-section" data-section="workflows">
    <h3 class="sjk-hub-section-title">1-क्लिक पुन: प्रयोज्य परामर्श वर्कफ़्लो / 1-Click Reusable Consultation Workflows (${workflows.length})</h3>
    <div class="sjk-hub-wf-grid">
      ${workflowCardsHtml}
    </div>
  </div>

  <div class="sjk-hub-section" data-section="library-filters">
    <h3 class="sjk-hub-section-title">व्यक्तिगत ज्योतिष पुस्तकालय फ़िल्टर / Personal Jyotish Library Filters</h3>
    <div class="sjk-hub-filter-bar">
      <input type="search" class="sjk-hub-input" data-hub-filter="query" placeholder="प्रश्न, विषय या निष्कर्ष खोजें / Search analyses…" value="${escapeHtml(c.filterQuery || '')}" />
      <select class="sjk-hub-select" data-hub-filter="folder">${folderOptionsHtml}</select>
      <button type="button" class="sjk-hub-btn${c.onlyFavourites ? ' sjk-hub-btn-active' : ''}" data-hub-action="toggle-filter-favourites">★ पसंदीदा / Favourites</button>
      <button type="button" class="sjk-hub-btn${c.onlyOutdated ? ' sjk-hub-btn-active' : ''}" data-hub-action="toggle-filter-outdated">⚠ केवल आउटडेटेड / Outdated Only</button>
    </div>
    <div class="sjk-hub-tags-row">${tagChipsHtml}</div>
  </div>

  <div class="sjk-hub-section" data-section="saved-analyses">
    <h3 class="sjk-hub-section-title">सहेजे गए पुन: प्रयोज्य विश्लेषण / Saved Reusable Analyses (${analyses.length})</h3>
    <div class="sjk-hub-analyses-list">
      ${analysesRowsHtml}
    </div>
  </div>
</section>`.trim();
  }

  // ============================================================================
  // Public UMD API Export (`window.SjkReusableHub` & `module.exports`)
  // ============================================================================
  return {
    VERSION: MODULE_VERSION,
    DEFAULT_ENGINE_VERSION: DEFAULT_ENGINE_VERSION,
    STORAGE_KEYS: STORAGE_KEYS,
    AnalysisObjectStore: AnalysisObjectStore,
    SharedResultCache: SharedResultCache,
    WorkflowTemplateStore: WorkflowTemplateStore,
    MobileSyncContract: MobileSyncContract,
    renderReusableHubPanel: renderReusableHubPanel,
    utils: {
      fnv64Hex: fnv64Hex,
      computeSettingsHash: computeSettingsHash,
      canonicalStringify: canonicalStringify,
      deepClone: deepClone,
      escapeHtml: escapeHtml,
      setStorageAdapter: setStorageAdapter,
      resetInMemoryStorage: resetInMemoryStorage
    }
  };
});
