'use strict';
/**
 * Shreeji Jyotish Kendra — Ultimate Release (Subagent 6)
 * Editable Rule Editor, Personal Faladesh Editor, User Preferences & Data Backup Overlays.
 *
 * STRICT INVARIANT:
 * - All user edits, custom rules, personal consultation notes, preferences, and templates
 *   live exclusively in separate persistent overlays (localStorage + JSON export/import).
 * - Original classical data and Guruji transcripts are NEVER overwritten.
 * - UMD module: exposes `window.SjkEditableOverlays` (browser) and `module.exports` (Node/CommonJS).
 */
(function attachSjkEditableOverlays(global) {
  const SCHEMA_VERSION = 1;

  const STORAGE_KEYS = Object.freeze({
    RULES: 'sjk_overlay_rules_v1',
    FALADESH: 'sjk_overlay_faladesh_v1',
    PREFS: 'sjk_overlay_prefs_v1',
    ROLLBACKS: 'sjk_overlay_rollbacks_v1'
  });

  const PROVENANCE_TYPES = Object.freeze({
    ORIGINAL_CLASSICAL: 'original_classical',
    ORIGINAL_GURUJI: 'original_guruji',
    SOFTWARE_INTERPRETATION: 'software_interpretation',
    USER_CREATED_RULE: 'user_created_rule',
    USER_MODIFIED_INTERPRETATION: 'user_modified_interpretation'
  });

  const PROVENANCE_LIST = Object.freeze(Object.values(PROVENANCE_TYPES));

  const SYSTEM_FALADESH_FIELDS = Object.freeze([
    'originalCalculatedFindings',
    'classicalEvidence',
    'softwareInterpretation'
  ]);

  const PERSONAL_FALADESH_FIELDS = Object.freeze([
    'personalObservations',
    'editedInterpretation',
    'finalConclusion',
    'markedConditions',
    'addedReferences',
    'addedExceptions',
    'status'
  ]);

  const RULE_CONTENT_FIELDS = Object.freeze([
    'topic',
    'classicalSource',
    'bookChapter',
    'sourceRef',
    'originalText',
    'translation',
    'conditions',
    'requiredPlacements',
    'houseRelations',
    'supportingConditions',
    'exceptions',
    'cancellationConditions',
    'modifyingFactors',
    'relevantVargas',
    'dashaRelevance',
    'transitRelevance',
    'interpretation',
    'priority',
    'evidenceLevel',
    'active',
    'personalNotes',
    'provenance'
  ]);

  // ---------------------------------------------------------------------------
  // Internal Utilities (Zero external dependencies, Browser + Node safe)
  // ---------------------------------------------------------------------------
  const memoryFallback = Object.create(null);

  function getStorageBackend() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage !== null) {
        return localStorage;
      }
      if (global && typeof global.localStorage !== 'undefined' && global.localStorage !== null) {
        return global.localStorage;
      }
    } catch (_) {
      // Fall through to in-memory fallback
    }
    return {
      getItem(k) { return Object.prototype.hasOwnProperty.call(memoryFallback, k) ? memoryFallback[k] : null; },
      setItem(k, v) { memoryFallback[k] = String(v); },
      removeItem(k) { delete memoryFallback[k]; }
    };
  }

  function readStorage(key, defaultFactory) {
    try {
      const raw = getStorageBackend().getItem(key);
      if (!raw) return defaultFactory();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultFactory();
      return Object.assign(defaultFactory(), parsed);
    } catch (_) {
      return defaultFactory();
    }
  }

  function writeStorage(key, data) {
    try {
      getStorageBackend().setItem(key, JSON.stringify(data));
      return true;
    } catch (_) {
      return false;
    }
  }

  let uidCounter = 0;
  function uid(prefix) {
    uidCounter = (uidCounter + 1) % 1000000;
    return `${prefix}_${Date.now().toString(36)}_${uidCounter.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function nowISO() {
    return new Date().toISOString();
  }

  function deepClone(val) {
    if (val === null || val === undefined) return val;
    return JSON.parse(JSON.stringify(val));
  }

  function isValidProvenance(val) {
    return PROVENANCE_LIST.includes(val);
  }

  function toStringArray(val) {
    if (Array.isArray(val)) {
      return val.map(item => (typeof item === 'string' ? item.trim() : deepClone(item))).filter(item => item !== '' && item !== null && item !== undefined);
    }
    if (typeof val === 'string' && val.trim()) {
      return [val.trim()];
    }
    return [];
  }

  function canonicalStringify(value) {
    if (value === null || typeof value !== 'object') {
      return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
      return '[' + value.map(canonicalStringify).join(',') + ']';
    }
    const keys = Object.keys(value).sort();
    const parts = [];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (value[k] === undefined) continue;
      parts.push(JSON.stringify(k) + ':' + canonicalStringify(value[k]));
    }
    return '{' + parts.join(',') + '}';
  }

  /**
   * Deterministic dual-FNV1a 64-bit hex checksum (dependency-free for Browser + Node).
   */
  function computeChecksum(data) {
    const str = typeof data === 'string' ? data : canonicalStringify(data);
    let h1 = 0x811c9dc5;
    let h2 = 0x811c9dc5 ^ 0x9e3779b9;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (c + i) & 0xffff;
      h2 = Math.imul(h2, 0x01000193);
    }
    const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
    const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
    return `fnv64:${hex1}${hex2}`;
  }

  function diffObjects(objA, objB, fields) {
    const diffs = [];
    const list = fields || Array.from(new Set([...Object.keys(objA || {}), ...Object.keys(objB || {})]));
    for (let i = 0; i < list.length; i++) {
      const field = list[i];
      const aVal = objA ? objA[field] : undefined;
      const bVal = objB ? objB[field] : undefined;
      const aStr = canonicalStringify(aVal === undefined ? null : aVal);
      const bStr = canonicalStringify(bVal === undefined ? null : bVal);
      if (aStr !== bStr) {
        let changeType = 'modified';
        if ((aVal === undefined || aVal === null || aVal === '' || (Array.isArray(aVal) && aVal.length === 0)) && bVal !== undefined && bVal !== null && bVal !== '') {
          changeType = 'added';
        } else if ((bVal === undefined || bVal === null || bVal === '' || (Array.isArray(bVal) && bVal.length === 0)) && aVal !== undefined && aVal !== null && aVal !== '') {
          changeType = 'removed';
        }
        diffs.push({
          field,
          before: deepClone(aVal),
          after: deepClone(bVal),
          changeType
        });
      }
    }
    return diffs;
  }

  // ---------------------------------------------------------------------------
  // 1. RuleOverlayStore
  // ---------------------------------------------------------------------------
  function defaultRuleStore() {
    return {
      schemaVersion: SCHEMA_VERSION,
      rulesById: {},
      historyById: {}
    };
  }

  function normalizeRuleData(input, defaults) {
    const src = Object.assign({}, defaults || {}, input || {});
    const provenance = isValidProvenance(src.provenance)
      ? src.provenance
      : PROVENANCE_TYPES.USER_CREATED_RULE;
    return {
      id: String(src.id || uid('rule')).trim(),
      topic: String(src.topic || 'general').trim(),
      classicalSource: String(src.classicalSource || '').trim(),
      bookChapter: String(src.bookChapter || '').trim(),
      sourceRef: String(src.sourceRef || '').trim(),
      originalText: String(src.originalText || '').trim(),
      translation: String(src.translation || '').trim(),
      conditions: toStringArray(src.conditions),
      requiredPlacements: toStringArray(src.requiredPlacements),
      houseRelations: toStringArray(src.houseRelations),
      supportingConditions: toStringArray(src.supportingConditions),
      exceptions: toStringArray(src.exceptions),
      cancellationConditions: toStringArray(src.cancellationConditions),
      modifyingFactors: toStringArray(src.modifyingFactors),
      relevantVargas: toStringArray(src.relevantVargas),
      dashaRelevance: Array.isArray(src.dashaRelevance)
        ? toStringArray(src.dashaRelevance)
        : String(src.dashaRelevance || '').trim(),
      transitRelevance: Array.isArray(src.transitRelevance)
        ? toStringArray(src.transitRelevance)
        : String(src.transitRelevance || '').trim(),
      interpretation: String(src.interpretation || '').trim(),
      priority: typeof src.priority === 'number' && !Number.isNaN(src.priority)
        ? src.priority
        : (src.priority !== undefined && src.priority !== '' ? Number(src.priority) || 50 : 50),
      evidenceLevel: String(src.evidenceLevel || 'medium').trim(),
      active: src.active === undefined ? true : Boolean(src.active),
      personalNotes: String(src.personalNotes || '').trim(),
      provenance
    };
  }

  function pickRuleContent(rule) {
    const out = {};
    for (let i = 0; i < RULE_CONTENT_FIELDS.length; i++) {
      const k = RULE_CONTENT_FIELDS[i];
      out[k] = deepClone(rule[k]);
    }
    return out;
  }

  const RuleOverlayStore = (function createRuleOverlayStore() {
    let state = readStorage(STORAGE_KEYS.RULES, defaultRuleStore);

    function persist() {
      state.schemaVersion = SCHEMA_VERSION;
      return writeStorage(STORAGE_KEYS.RULES, state);
    }

    function reload() {
      state = readStorage(STORAGE_KEYS.RULES, defaultRuleStore);
      return state;
    }

    function recordHistory(ruleId, action, snapshot, changedFields, meta) {
      const list = state.historyById[ruleId] || [];
      const entry = {
        version: snapshot.version,
        timestamp: nowISO(),
        action,
        actor: (meta && meta.actor) || 'user',
        note: (meta && meta.note) || '',
        changedFields: changedFields || [],
        snapshot: deepClone(pickRuleContent(snapshot))
      };
      list.push(entry);
      state.historyById[ruleId] = list;
      return entry;
    }

    function createRule(ruleData, meta = {}) {
      const normalized = normalizeRuleData(ruleData, {
        provenance: PROVENANCE_TYPES.USER_CREATED_RULE
      });
      if (state.rulesById[normalized.id]) {
        throw new Error(`Rule with id "${normalized.id}" already exists in overlay store.`);
      }
      const now = nowISO();
      const fullRule = Object.assign({}, normalized, {
        version: 1,
        isOverlay: true,
        baseRuleId: ruleData && ruleData.baseRuleId ? String(ruleData.baseRuleId) : null,
        createdAt: now,
        updatedAt: now,
        originalSnapshot: deepClone(pickRuleContent(normalized))
      });
      state.rulesById[fullRule.id] = fullRule;
      recordHistory(fullRule.id, 'create', fullRule, RULE_CONTENT_FIELDS.slice(), {
        actor: meta.actor || 'user',
        note: meta.note || 'Created rule overlay'
      });
      persist();
      return deepClone(fullRule);
    }

    function editRule(ruleId, patch, meta = {}) {
      const id = String(ruleId || '').trim();
      if (!id) throw new Error('editRule requires a valid ruleId.');
      if (!patch || typeof patch !== 'object') throw new Error('editRule requires a patch object.');

      let existing = state.rulesById[id];
      // Support first-time overlay edit of an original classical/Guruji rule passed via meta.baseRule
      if (!existing && meta.baseRule && typeof meta.baseRule === 'object') {
        const base = normalizeRuleData(Object.assign({}, meta.baseRule, { id }));
        const now = nowISO();
        existing = Object.assign({}, base, {
          version: 1,
          isOverlay: true,
          baseRuleId: id,
          createdAt: now,
          updatedAt: now,
          originalSnapshot: deepClone(pickRuleContent(base))
        });
        state.rulesById[id] = existing;
        recordHistory(id, 'seed_original', existing, [], {
          actor: 'system',
          note: 'Captured original baseline before overlay edit'
        });
      }
      if (!existing) {
        throw new Error(`Rule "${id}" not found in overlay store.`);
      }

      const beforeContent = pickRuleContent(existing);
      const mergedInput = Object.assign({}, beforeContent, patch, { id });

      // Automatically mark provenance as user_modified_interpretation if editing a non-user rule
      // unless caller explicitly provided a valid provenance override.
      if (!patch.provenance && (
        existing.provenance === PROVENANCE_TYPES.ORIGINAL_CLASSICAL ||
        existing.provenance === PROVENANCE_TYPES.ORIGINAL_GURUJI ||
        existing.provenance === PROVENANCE_TYPES.SOFTWARE_INTERPRETATION
      )) {
        mergedInput.provenance = PROVENANCE_TYPES.USER_MODIFIED_INTERPRETATION;
      }

      const normalized = normalizeRuleData(mergedInput);
      const diffs = diffObjects(beforeContent, normalized, RULE_CONTENT_FIELDS);
      const updated = Object.assign({}, existing, normalized, {
        version: (existing.version || 1) + 1,
        updatedAt: nowISO()
      });

      state.rulesById[id] = updated;
      recordHistory(id, 'edit', updated, diffs.map(d => d.field), {
        actor: meta.actor || 'user',
        note: meta.note || 'Edited rule'
      });
      persist();
      return deepClone(updated);
    }

    function duplicateRule(ruleId, overrides = {}, meta = {}) {
      const id = String(ruleId || '').trim();
      const source = state.rulesById[id];
      if (!source) throw new Error(`Cannot duplicate: rule "${id}" not found.`);

      const baseContent = pickRuleContent(source);
      const newId = overrides.id ? String(overrides.id).trim() : uid('rule');
      const dupPayload = Object.assign({}, baseContent, overrides, {
        id: newId,
        provenance: isValidProvenance(overrides.provenance)
          ? overrides.provenance
          : PROVENANCE_TYPES.USER_CREATED_RULE,
        baseRuleId: id
      });
      return createRule(dupPayload, {
        actor: meta.actor || 'user',
        note: meta.note || `Duplicated from ${id}`
      });
    }

    function toggleActive(ruleId, activeState, meta = {}) {
      const id = String(ruleId || '').trim();
      const existing = state.rulesById[id];
      if (!existing) throw new Error(`Rule "${id}" not found.`);
      const nextActive = typeof activeState === 'boolean' ? activeState : !existing.active;
      return editRule(id, { active: nextActive, provenance: existing.provenance }, {
        actor: meta.actor || 'user',
        note: meta.note || (nextActive ? 'Activated rule' : 'Deactivated rule')
      });
    }

    function restoreOriginal(ruleId, meta = {}) {
      const id = String(ruleId || '').trim();
      const existing = state.rulesById[id];
      if (!existing) throw new Error(`Rule "${id}" not found.`);
      if (!existing.originalSnapshot) {
        throw new Error(`Rule "${id}" has no original snapshot to restore.`);
      }

      const beforeContent = pickRuleContent(existing);
      const originalContent = deepClone(existing.originalSnapshot);
      const diffs = diffObjects(beforeContent, originalContent, RULE_CONTENT_FIELDS);

      const restored = Object.assign({}, existing, originalContent, {
        id,
        version: (existing.version || 1) + 1,
        updatedAt: nowISO()
      });

      state.rulesById[id] = restored;
      recordHistory(id, 'restore_original', restored, diffs.map(d => d.field), {
        actor: meta.actor || 'user',
        note: meta.note || 'Restored rule to original snapshot'
      });
      persist();
      return deepClone(restored);
    }

    function addException(ruleId, exceptionItem, meta = {}) {
      const id = String(ruleId || '').trim();
      const existing = state.rulesById[id];
      if (!existing) throw new Error(`Rule "${id}" not found.`);
      if (exceptionItem === null || exceptionItem === undefined || String(exceptionItem).trim() === '') {
        throw new Error('Exception cannot be empty.');
      }

      const formatted = typeof exceptionItem === 'string'
        ? exceptionItem.trim()
        : deepClone(exceptionItem);
      const currentExceptions = Array.isArray(existing.exceptions) ? deepClone(existing.exceptions) : [];
      const serializedNew = canonicalStringify(formatted);
      const alreadyPresent = currentExceptions.some(ex => canonicalStringify(ex) === serializedNew);
      if (!alreadyPresent) {
        currentExceptions.push(formatted);
      }

      return editRule(id, { exceptions: currentExceptions }, {
        actor: meta.actor || 'user',
        note: meta.note || 'Added exception condition'
      });
    }

    function getRule(ruleId) {
      const rule = state.rulesById[String(ruleId || '').trim()];
      return rule ? deepClone(rule) : null;
    }

    function deleteRule(ruleId) {
      const id = String(ruleId || '').trim();
      if (!state.rulesById[id]) return false;
      delete state.rulesById[id];
      delete state.historyById[id];
      persist();
      return true;
    }

    function listRules(filters = {}) {
      const q = String(filters.query || '').trim().toLowerCase();
      const topic = filters.topic ? String(filters.topic).trim().toLowerCase() : '';
      const source = filters.classicalSource ? String(filters.classicalSource).trim().toLowerCase() : '';
      const provenance = filters.provenance || '';
      const evidenceLevel = filters.evidenceLevel ? String(filters.evidenceLevel).trim().toLowerCase() : '';
      const varga = filters.varga ? String(filters.varga).trim().toUpperCase() : '';
      const hasActiveFilter = typeof filters.active === 'boolean';
      const minPriority = typeof filters.minPriority === 'number' ? filters.minPriority : null;
      const maxPriority = typeof filters.maxPriority === 'number' ? filters.maxPriority : null;

      return Object.values(state.rulesById)
        .filter(r => {
          if (topic && String(r.topic || '').toLowerCase() !== topic) return false;
          if (source && !String(r.classicalSource || '').toLowerCase().includes(source)) return false;
          if (provenance && r.provenance !== provenance) return false;
          if (evidenceLevel && String(r.evidenceLevel || '').toLowerCase() !== evidenceLevel) return false;
          if (hasActiveFilter && Boolean(r.active) !== filters.active) return false;
          if (minPriority !== null && Number(r.priority) < minPriority) return false;
          if (maxPriority !== null && Number(r.priority) > maxPriority) return false;
          if (varga && !(Array.isArray(r.relevantVargas) && r.relevantVargas.map(v => String(v).toUpperCase()).includes(varga))) {
            return false;
          }
          if (q) {
            const haystack = [
              r.id, r.topic, r.classicalSource, r.bookChapter, r.sourceRef,
              r.originalText, r.translation, r.interpretation, r.personalNotes,
              JSON.stringify(r.conditions || []), JSON.stringify(r.exceptions || [])
            ].join(' ').toLowerCase();
            if (!haystack.includes(q)) return false;
          }
          return true;
        })
        .sort((a, b) => (Number(b.priority) - Number(a.priority)) || String(b.updatedAt).localeCompare(String(a.updatedAt)))
        .map(deepClone);
    }

    function getChangeHistory(ruleId) {
      const id = String(ruleId || '').trim();
      return deepClone(state.historyById[id] || []);
    }

    function compareVersions(ruleId, vA, vB) {
      const id = String(ruleId || '').trim();
      const history = state.historyById[id] || [];
      if (!history.length) {
        throw new Error(`No version history found for rule "${id}".`);
      }

      function resolveVersion(v) {
        if (v === 'original') return history[0];
        if (v === 'latest') return history[history.length - 1];
        const num = Number(v);
        return history.find(h => h.version === num) || null;
      }

      const entryA = resolveVersion(vA);
      const entryB = resolveVersion(vB);
      if (!entryA || !entryB) {
        throw new Error(`Version not found for rule "${id}" (requested ${vA} vs ${vB}).`);
      }

      const diffs = diffObjects(entryA.snapshot, entryB.snapshot, RULE_CONTENT_FIELDS);
      return {
        ruleId: id,
        versionA: entryA.version,
        versionB: entryB.version,
        timestampA: entryA.timestamp,
        timestampB: entryB.timestamp,
        totalChanges: diffs.length,
        diffs
      };
    }

    function exportRulePack(options = {}) {
      let rules;
      if (Array.isArray(options.ruleIds) && options.ruleIds.length) {
        rules = options.ruleIds.map(id => state.rulesById[id]).filter(Boolean).map(deepClone);
      } else if (options.filters) {
        rules = listRules(options.filters);
      } else {
        rules = Object.values(state.rulesById).map(deepClone);
      }

      const changeHistory = {};
      for (let i = 0; i < rules.length; i++) {
        const rid = rules[i].id;
        changeHistory[rid] = deepClone(state.historyById[rid] || []);
      }

      const payload = { rules, changeHistory };
      return {
        format: 'sjk-rule-pack',
        schemaVersion: SCHEMA_VERSION,
        exportedAt: nowISO(),
        packName: String(options.packName || 'SJK Custom Rule Pack'),
        author: String(options.author || ''),
        count: rules.length,
        checksum: computeChecksum(payload),
        rules,
        changeHistory
      };
    }

    function importRulePack(jsonOrObj, options = {}) {
      const mode = options.mode || 'merge'; // 'merge' | 'skip_existing' | 'replace'
      let pack;
      try {
        pack = typeof jsonOrObj === 'string' ? JSON.parse(jsonOrObj) : deepClone(jsonOrObj);
      } catch (err) {
        return { ok: false, importedCount: 0, updatedCount: 0, skippedCount: 0, errors: [`Invalid JSON: ${err.message}`] };
      }

      if (!pack || pack.format !== 'sjk-rule-pack' || !Array.isArray(pack.rules)) {
        return { ok: false, importedCount: 0, updatedCount: 0, skippedCount: 0, errors: ['Invalid rule pack structure or format.'] };
      }
      if (pack.schemaVersion > SCHEMA_VERSION) {
        return { ok: false, importedCount: 0, updatedCount: 0, skippedCount: 0, errors: [`Unsupported schemaVersion ${pack.schemaVersion}.`] };
      }
      if (pack.checksum) {
        const expected = computeChecksum({ rules: pack.rules, changeHistory: pack.changeHistory || {} });
        if (expected !== pack.checksum) {
          return { ok: false, importedCount: 0, updatedCount: 0, skippedCount: 0, errors: ['Rule pack checksum verification failed.'] };
        }
      }

      if (mode === 'replace') {
        state = defaultRuleStore();
      }

      let importedCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;
      const errors = [];

      for (let i = 0; i < pack.rules.length; i++) {
        const rawRule = pack.rules[i];
        try {
          const normalized = normalizeRuleData(rawRule);
          const exists = Boolean(state.rulesById[normalized.id]);
          if (exists && mode === 'skip_existing') {
            skippedCount++;
            continue;
          }
          if (!exists) {
            const now = nowISO();
            const ruleObj = Object.assign({}, normalized, {
              version: rawRule.version || 1,
              isOverlay: true,
              baseRuleId: rawRule.baseRuleId || null,
              createdAt: rawRule.createdAt || now,
              updatedAt: rawRule.updatedAt || now,
              originalSnapshot: rawRule.originalSnapshot
                ? deepClone(rawRule.originalSnapshot)
                : deepClone(pickRuleContent(normalized))
            });
            state.rulesById[normalized.id] = ruleObj;
            if (pack.changeHistory && Array.isArray(pack.changeHistory[normalized.id]) && pack.changeHistory[normalized.id].length) {
              state.historyById[normalized.id] = deepClone(pack.changeHistory[normalized.id]);
            } else {
              recordHistory(normalized.id, 'import', ruleObj, RULE_CONTENT_FIELDS.slice(), {
                actor: 'import',
                note: `Imported from ${pack.packName || 'rule pack'}`
              });
            }
            importedCount++;
          } else {
            editRule(normalized.id, normalized, {
              actor: 'import',
              note: `Merged from ${pack.packName || 'rule pack'}`
            });
            updatedCount++;
          }
        } catch (err) {
          errors.push(`Rule index ${i}: ${err.message}`);
        }
      }

      persist();
      return { ok: errors.length === 0, importedCount, updatedCount, skippedCount, errors };
    }

    function _getRawState() { return deepClone(state); }
    function _setRawState(nextState) {
      state = Object.assign(defaultRuleStore(), deepClone(nextState || {}));
      persist();
    }

    return {
      createRule,
      editRule,
      duplicateRule,
      toggleActive,
      restoreOriginal,
      addException,
      getRule,
      deleteRule,
      listRules,
      getChangeHistory,
      compareVersions,
      exportRulePack,
      importRulePack,
      reload,
      _getRawState,
      _setRawState
    };
  })();

  // ---------------------------------------------------------------------------
  // 2. FaladeshEditorStore (6-field personal consultation editor)
  // ---------------------------------------------------------------------------
  function defaultFaladeshStore() {
    return {
      schemaVersion: SCHEMA_VERSION,
      entriesByKey: {},
      versionsByKey: {}
    };
  }

  function faladeshKey(chartId, topicId) {
    const c = String(chartId || '').trim();
    const t = String(topicId || '').trim();
    if (!c || !t) throw new Error('FaladeshEditorStore requires both chartId and topicId.');
    return `${c}::${t}`;
  }

  function createEmptyFaladeshEntry(chartId, topicId) {
    const now = nowISO();
    return {
      chartId: String(chartId).trim(),
      topicId: String(topicId).trim(),
      originalCalculatedFindings: '',
      classicalEvidence: '',
      softwareInterpretation: '',
      personalObservations: '',
      editedInterpretation: '',
      finalConclusion: '',
      status: 'draft',
      markedConditions: [],
      addedReferences: [],
      addedExceptions: [],
      provenance: PROVENANCE_TYPES.SOFTWARE_INTERPRETATION,
      version: 0,
      createdAt: now,
      updatedAt: now,
      finalizedAt: null,
      lastRecalculatedAt: null
    };
  }

  function hasPersonalContent(entry) {
    return Boolean(
      (entry.personalObservations && String(entry.personalObservations).trim()) ||
      (entry.editedInterpretation && String(entry.editedInterpretation).trim()) ||
      (entry.finalConclusion && String(entry.finalConclusion).trim()) ||
      (Array.isArray(entry.markedConditions) && entry.markedConditions.length > 0) ||
      (Array.isArray(entry.addedReferences) && entry.addedReferences.length > 0) ||
      (Array.isArray(entry.addedExceptions) && entry.addedExceptions.length > 0)
    );
  }

  const FaladeshEditorStore = (function createFaladeshEditorStore() {
    let state = readStorage(STORAGE_KEYS.FALADESH, defaultFaladeshStore);

    function persist() {
      state.schemaVersion = SCHEMA_VERSION;
      return writeStorage(STORAGE_KEYS.FALADESH, state);
    }

    function reload() {
      state = readStorage(STORAGE_KEYS.FALADESH, defaultFaladeshStore);
      return state;
    }

    function pushVersion(key, entry, action, note) {
      const list = state.versionsByKey[key] || [];
      list.push({
        version: entry.version,
        timestamp: nowISO(),
        action,
        status: entry.status,
        note: note || '',
        snapshot: deepClone(entry)
      });
      state.versionsByKey[key] = list;
    }

    function applySave(chartId, topicId, payload, targetStatus, meta = {}) {
      const key = faladeshKey(chartId, topicId);
      const existing = state.entriesByKey[key]
        ? deepClone(state.entriesByKey[key])
        : createEmptyFaladeshEntry(chartId, topicId);

      const src = payload && typeof payload === 'object' ? payload : {};
      const allEditableFields = [
        'originalCalculatedFindings',
        'classicalEvidence',
        'softwareInterpretation',
        'personalObservations',
        'editedInterpretation',
        'finalConclusion'
      ];

      for (let i = 0; i < allEditableFields.length; i++) {
        const f = allEditableFields[i];
        if (src[f] !== undefined) {
          existing[f] = typeof src[f] === 'string' ? src[f] : deepClone(src[f]);
        }
      }

      if (src.markedConditions !== undefined) existing.markedConditions = toStringArray(src.markedConditions);
      if (src.addedReferences !== undefined) existing.addedReferences = toStringArray(src.addedReferences);
      if (src.addedExceptions !== undefined) existing.addedExceptions = toStringArray(src.addedExceptions);

      existing.status = targetStatus === 'final' ? 'final' : 'draft';
      existing.version = (existing.version || 0) + 1;
      existing.updatedAt = nowISO();
      if (existing.status === 'final') {
        existing.finalizedAt = existing.updatedAt;
      }
      existing.provenance = hasPersonalContent(existing)
        ? PROVENANCE_TYPES.USER_MODIFIED_INTERPRETATION
        : PROVENANCE_TYPES.SOFTWARE_INTERPRETATION;

      state.entriesByKey[key] = existing;
      pushVersion(key, existing, targetStatus === 'final' ? 'save_final' : 'save_draft', meta.note || '');
      persist();
      return deepClone(existing);
    }

    function saveDraft(chartId, topicId, payload = {}, meta = {}) {
      return applySave(chartId, topicId, payload, 'draft', {
        note: meta.note || 'Saved draft'
      });
    }

    function saveFinal(chartId, topicId, payload = {}, meta = {}) {
      return applySave(chartId, topicId, payload, 'final', {
        note: meta.note || 'Finalized faladesh'
      });
    }

    function getEntry(chartId, topicId) {
      const key = faladeshKey(chartId, topicId);
      return state.entriesByKey[key] ? deepClone(state.entriesByKey[key]) : null;
    }

    function listEntries(chartId = null) {
      const filterChart = chartId ? String(chartId).trim() : null;
      return Object.values(state.entriesByKey)
        .filter(e => !filterChart || e.chartId === filterChart)
        .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
        .map(deepClone);
    }

    function listVersions(chartId, topicId) {
      const key = faladeshKey(chartId, topicId);
      return deepClone(state.versionsByKey[key] || []);
    }

    function restoreVersion(chartId, topicId, versionNumber, meta = {}) {
      const key = faladeshKey(chartId, topicId);
      const versions = state.versionsByKey[key] || [];
      const target = versions.find(v => v.version === Number(versionNumber));
      if (!target) {
        throw new Error(`Version ${versionNumber} not found for ${key}.`);
      }

      const current = state.entriesByKey[key];
      const nextVersion = ((current && current.version) || versions.length) + 1;
      const restored = Object.assign(deepClone(target.snapshot), {
        version: nextVersion,
        updatedAt: nowISO()
      });

      state.entriesByKey[key] = restored;
      pushVersion(key, restored, 'restore_version', meta.note || `Restored version ${versionNumber}`);
      persist();
      return deepClone(restored);
    }

    function compareWithOriginal(chartId, topicId) {
      const key = faladeshKey(chartId, topicId);
      const current = state.entriesByKey[key];
      if (!current) {
        throw new Error(`No faladesh entry found for ${key}.`);
      }
      const versions = state.versionsByKey[key] || [];
      const baseline = versions.length ? versions[0].snapshot : current;

      const systemBaseline = {
        originalCalculatedFindings: current.originalCalculatedFindings,
        classicalEvidence: current.classicalEvidence,
        softwareInterpretation: current.softwareInterpretation
      };

      const personalOverlay = {
        personalObservations: current.personalObservations,
        editedInterpretation: current.editedInterpretation,
        finalConclusion: current.finalConclusion,
        markedConditions: deepClone(current.markedConditions),
        addedReferences: deepClone(current.addedReferences),
        addedExceptions: deepClone(current.addedExceptions)
      };

      const interpretationChanged = Boolean(
        current.editedInterpretation &&
        String(current.editedInterpretation).trim() !== String(current.softwareInterpretation || '').trim()
      );

      const diffs = diffObjects(baseline, current, [
        ...SYSTEM_FALADESH_FIELDS,
        ...PERSONAL_FALADESH_FIELDS
      ]);

      return {
        chartId: current.chartId,
        topicId: current.topicId,
        version: current.version,
        status: current.status,
        hasPersonalEdits: hasPersonalContent(current),
        interpretationChanged,
        original: systemBaseline,
        personal: personalOverlay,
        baselineVersion: baseline.version || 1,
        diffs
      };
    }

    /**
     * STRICT GUARANTEE:
     * Recalculating a chart updates ONLY the 3 system-calculated fields:
     *   - originalCalculatedFindings
     *   - classicalEvidence
     *   - softwareInterpretation
     * All personal fields (personalObservations, editedInterpretation, finalConclusion,
     * status, markedConditions, addedReferences, addedExceptions) are NEVER overwritten.
     */
    function mergeRecalculationSafely(chartId, topicId, recalculatedPayload = {}, meta = {}) {
      const key = faladeshKey(chartId, topicId);
      const existing = state.entriesByKey[key]
        ? deepClone(state.entriesByKey[key])
        : createEmptyFaladeshEntry(chartId, topicId);

      // Whitelist ONLY system fields from recalculatedPayload; explicitly ignore any personal keys.
      for (let i = 0; i < SYSTEM_FALADESH_FIELDS.length; i++) {
        const sysField = SYSTEM_FALADESH_FIELDS[i];
        if (recalculatedPayload && recalculatedPayload[sysField] !== undefined) {
          existing[sysField] = typeof recalculatedPayload[sysField] === 'string'
            ? recalculatedPayload[sysField]
            : deepClone(recalculatedPayload[sysField]);
        }
      }

      const now = nowISO();
      existing.version = (existing.version || 0) + 1;
      existing.updatedAt = now;
      existing.lastRecalculatedAt = now;
      existing.provenance = hasPersonalContent(existing)
        ? PROVENANCE_TYPES.USER_MODIFIED_INTERPRETATION
        : PROVENANCE_TYPES.SOFTWARE_INTERPRETATION;

      state.entriesByKey[key] = existing;
      pushVersion(key, existing, 'recalculation_merge', meta.note || 'Merged recalculated engine findings (personal fields preserved)');
      persist();
      return deepClone(existing);
    }

    function _getRawState() { return deepClone(state); }
    function _setRawState(nextState) {
      state = Object.assign(defaultFaladeshStore(), deepClone(nextState || {}));
      persist();
    }

    return {
      saveDraft,
      saveFinal,
      getEntry,
      listEntries,
      listVersions,
      restoreVersion,
      compareWithOriginal,
      mergeRecalculationSafely,
      reload,
      _getRawState,
      _setRawState
    };
  })();

  // ---------------------------------------------------------------------------
  // 3. UserPrefsStore
  // ---------------------------------------------------------------------------
  const DEFAULT_REPORT_SECTIONS = Object.freeze([
    { id: 'birth_details', title: 'जन्म विवरण एवं पंचांग', visible: true, order: 0 },
    { id: 'lagna_navamsha', title: 'लग्न एवं नवांश कुंडली', visible: true, order: 1 },
    { id: 'planetary_table', title: 'ग्रह स्पष्ट एवं स्थिति तालिका', visible: true, order: 2 },
    { id: 'dasha_timeline', title: 'विंशोत्तरी दशा क्रम', visible: true, order: 3 },
    { id: 'classical_yogas', title: 'शास्त्रीय योग एवं प्रमाण', visible: true, order: 4 },
    { id: 'faladesh_summary', title: 'व्यक्तिगत फलादेश एवं निष्कर्ष', visible: true, order: 5 },
    { id: 'remedies', title: 'सुझाए गए उपाय एवं मार्गदर्शन', visible: true, order: 6 }
  ]);

  function defaultPrefsStore() {
    return {
      schemaVersion: SCHEMA_VERSION,
      chartStyle: 'north', // 'north' | 'south'
      fontSize: 14,
      chartColors: {
        background: '#fffdf7',
        border: '#8b4513',
        planetText: '#1e1b18',
        houseNumbers: '#7c2d12',
        lagnaHighlight: '#fef3c7',
        benefic: '#15803d',
        malefic: '#b91c1c',
        accent: '#d97706'
      },
      visiblePlanetaryColumns: [
        'planet', 'sign', 'degree', 'nakshatra', 'pada', 'house', 'dignity', 'retrograde', 'combust'
      ],
      customEvidenceWeights: {
        [PROVENANCE_TYPES.ORIGINAL_CLASSICAL]: 1.0,
        [PROVENANCE_TYPES.ORIGINAL_GURUJI]: 1.1,
        [PROVENANCE_TYPES.SOFTWARE_INTERPRETATION]: 0.7,
        [PROVENANCE_TYPES.USER_CREATED_RULE]: 0.9,
        [PROVENANCE_TYPES.USER_MODIFIED_INTERPRETATION]: 1.0
      },
      activeTemplateName: 'Default Vedic Report',
      reportSections: deepClone(DEFAULT_REPORT_SECTIONS),
      namedTemplates: {}
    };
  }

  const UserPrefsStore = (function createUserPrefsStore() {
    let state = readStorage(STORAGE_KEYS.PREFS, defaultPrefsStore);

    function persist() {
      state.schemaVersion = SCHEMA_VERSION;
      return writeStorage(STORAGE_KEYS.PREFS, state);
    }

    function reload() {
      state = readStorage(STORAGE_KEYS.PREFS, defaultPrefsStore);
      return state;
    }

    function normalizeOrders(sections) {
      return sections.map((sec, idx) => Object.assign({}, sec, { order: idx }));
    }

    function getPrefs() {
      return deepClone(state);
    }

    function updatePrefs(patch = {}) {
      if (patch.chartStyle !== undefined) setChartStyle(patch.chartStyle);
      if (patch.fontSize !== undefined) setFontSize(patch.fontSize);
      if (patch.chartColors && typeof patch.chartColors === 'object') setChartColors(patch.chartColors);
      if (Array.isArray(patch.visiblePlanetaryColumns)) setVisiblePlanetaryColumns(patch.visiblePlanetaryColumns);
      if (patch.customEvidenceWeights && typeof patch.customEvidenceWeights === 'object') setCustomEvidenceWeights(patch.customEvidenceWeights);
      if (Array.isArray(patch.reportSections)) {
        state.reportSections = normalizeOrders(deepClone(patch.reportSections));
        persist();
      }
      return getPrefs();
    }

    function resetPrefs() {
      state = defaultPrefsStore();
      persist();
      return getPrefs();
    }

    function setChartStyle(style) {
      const s = String(style || '').trim().toLowerCase();
      if (s !== 'north' && s !== 'south') {
        throw new Error(`Invalid chartStyle "${style}". Expected "north" or "south".`);
      }
      state.chartStyle = s;
      persist();
      return s;
    }

    function setFontSize(size) {
      const n = Number(size);
      if (Number.isNaN(n) || n < 10 || n > 32) {
        throw new Error(`Invalid fontSize "${size}". Expected a number between 10 and 32.`);
      }
      state.fontSize = n;
      persist();
      return n;
    }

    function setChartColors(colorPatch) {
      if (!colorPatch || typeof colorPatch !== 'object') return deepClone(state.chartColors);
      state.chartColors = Object.assign({}, state.chartColors, colorPatch);
      persist();
      return deepClone(state.chartColors);
    }

    function setVisiblePlanetaryColumns(columns) {
      if (!Array.isArray(columns) || columns.length === 0) {
        throw new Error('visiblePlanetaryColumns must be a non-empty array.');
      }
      state.visiblePlanetaryColumns = Array.from(new Set(columns.map(c => String(c).trim()).filter(Boolean)));
      persist();
      return deepClone(state.visiblePlanetaryColumns);
    }

    function setCustomEvidenceWeights(weightsPatch) {
      if (!weightsPatch || typeof weightsPatch !== 'object') return deepClone(state.customEvidenceWeights);
      const next = Object.assign({}, state.customEvidenceWeights);
      const keys = Object.keys(weightsPatch);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const v = Number(weightsPatch[k]);
        if (!Number.isNaN(v) && v >= 0 && v <= 5) {
          next[k] = v;
        }
      }
      state.customEvidenceWeights = next;
      persist();
      return deepClone(state.customEvidenceWeights);
    }

    // Report Template Editing Operations
    function getReportSections(templateName = null) {
      if (templateName && state.namedTemplates[templateName]) {
        return deepClone(state.namedTemplates[templateName].sections);
      }
      return deepClone(state.reportSections);
    }

    function addReportSection(section, insertIndex = null) {
      if (!section || !section.title) throw new Error('Section requires a title.');
      const item = {
        id: String(section.id || uid('sec')).trim(),
        title: String(section.title).trim(),
        visible: section.visible === undefined ? true : Boolean(section.visible),
        order: state.reportSections.length
      };
      if (state.reportSections.some(s => s.id === item.id)) {
        throw new Error(`Report section "${item.id}" already exists.`);
      }
      const list = deepClone(state.reportSections);
      if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= list.length) {
        list.splice(insertIndex, 0, item);
      } else {
        list.push(item);
      }
      state.reportSections = normalizeOrders(list);
      persist();
      return deepClone(state.reportSections);
    }

    function removeReportSection(sectionId) {
      const id = String(sectionId || '').trim();
      const beforeLen = state.reportSections.length;
      state.reportSections = normalizeOrders(state.reportSections.filter(s => s.id !== id));
      if (state.reportSections.length !== beforeLen) {
        persist();
        return true;
      }
      return false;
    }

    function reorderReportSections(orderedIds) {
      if (!Array.isArray(orderedIds)) throw new Error('orderedIds must be an array.');
      const byId = Object.create(null);
      for (let i = 0; i < state.reportSections.length; i++) {
        byId[state.reportSections[i].id] = state.reportSections[i];
      }
      const reordered = [];
      const seen = new Set();
      for (let i = 0; i < orderedIds.length; i++) {
        const id = String(orderedIds[i]);
        if (byId[id] && !seen.has(id)) {
          reordered.push(byId[id]);
          seen.add(id);
        }
      }
      // Preserve any remaining sections at the end so nothing is silently lost
      for (let i = 0; i < state.reportSections.length; i++) {
        const sec = state.reportSections[i];
        if (!seen.has(sec.id)) reordered.push(sec);
      }
      state.reportSections = normalizeOrders(reordered);
      persist();
      return deepClone(state.reportSections);
    }

    function renameReportSection(sectionId, newTitle) {
      const id = String(sectionId || '').trim();
      const title = String(newTitle || '').trim();
      if (!title) throw new Error('New section title cannot be empty.');
      const target = state.reportSections.find(s => s.id === id);
      if (!target) throw new Error(`Section "${id}" not found.`);
      target.title = title;
      persist();
      return deepClone(target);
    }

    function toggleReportSectionVisibility(sectionId, visible) {
      const id = String(sectionId || '').trim();
      const target = state.reportSections.find(s => s.id === id);
      if (!target) throw new Error(`Section "${id}" not found.`);
      target.visible = typeof visible === 'boolean' ? visible : !target.visible;
      persist();
      return deepClone(target);
    }

    function saveNamedTemplate(name, options = {}) {
      const cleanName = String(name || '').trim();
      if (!cleanName) throw new Error('Template name is required.');
      const now = nowISO();
      const existing = state.namedTemplates[cleanName];
      const sections = Array.isArray(options.sections)
        ? normalizeOrders(deepClone(options.sections))
        : deepClone(state.reportSections);

      state.namedTemplates[cleanName] = {
        name: cleanName,
        description: String(options.description || (existing && existing.description) || '').trim(),
        createdAt: (existing && existing.createdAt) || now,
        updatedAt: now,
        sections
      };
      state.activeTemplateName = cleanName;
      persist();
      return deepClone(state.namedTemplates[cleanName]);
    }

    function loadNamedTemplate(name) {
      const cleanName = String(name || '').trim();
      const tpl = state.namedTemplates[cleanName];
      if (!tpl) throw new Error(`Named template "${cleanName}" not found.`);
      state.reportSections = normalizeOrders(deepClone(tpl.sections));
      state.activeTemplateName = cleanName;
      persist();
      return deepClone(tpl);
    }

    function deleteNamedTemplate(name) {
      const cleanName = String(name || '').trim();
      if (!state.namedTemplates[cleanName]) return false;
      delete state.namedTemplates[cleanName];
      if (state.activeTemplateName === cleanName) {
        state.activeTemplateName = 'Default Vedic Report';
      }
      persist();
      return true;
    }

    function listNamedTemplates() {
      return Object.values(state.namedTemplates).map(deepClone);
    }

    function _getRawState() { return deepClone(state); }
    function _setRawState(nextState) {
      state = Object.assign(defaultPrefsStore(), deepClone(nextState || {}));
      persist();
    }

    return {
      DEFAULT_REPORT_SECTIONS,
      getPrefs,
      updatePrefs,
      resetPrefs,
      setChartStyle,
      setFontSize,
      setChartColors,
      setVisiblePlanetaryColumns,
      setCustomEvidenceWeights,
      getReportSections,
      addReportSection,
      removeReportSection,
      reorderReportSections,
      renameReportSection,
      toggleReportSectionVisibility,
      saveNamedTemplate,
      loadNamedTemplate,
      deleteNamedTemplate,
      listNamedTemplates,
      reload,
      _getRawState,
      _setRawState
    };
  })();

  // ---------------------------------------------------------------------------
  // 4. OverlayBackupManager (Snapshot + Checksum + Integrity + Non-destructive Rollback)
  // ---------------------------------------------------------------------------
  function defaultRollbackStore() {
    return {
      schemaVersion: SCHEMA_VERSION,
      rollbacks: []
    };
  }

  const OverlayBackupManager = (function createOverlayBackupManager() {
    const MAX_ROLLBACKS = 5;

    function loadRollbacks() {
      return readStorage(STORAGE_KEYS.ROLLBACKS, defaultRollbackStore);
    }

    function saveRollbacks(rbStore) {
      rbStore.schemaVersion = SCHEMA_VERSION;
      return writeStorage(STORAGE_KEYS.ROLLBACKS, rbStore);
    }

    function computeStats(payload) {
      const rules = payload && payload.rules && payload.rules.rulesById ? Object.keys(payload.rules.rulesById).length : 0;
      const faladesh = payload && payload.faladesh && payload.faladesh.entriesByKey ? Object.keys(payload.faladesh.entriesByKey).length : 0;
      const templates = payload && payload.prefs && payload.prefs.namedTemplates ? Object.keys(payload.prefs.namedTemplates).length : 0;
      return {
        ruleCount: rules,
        faladeshEntryCount: faladesh,
        namedTemplateCount: templates
      };
    }

    function createBackupSnapshot(options = {}) {
      const payload = {
        rules: RuleOverlayStore._getRawState(),
        faladesh: FaladeshEditorStore._getRawState(),
        prefs: UserPrefsStore._getRawState()
      };
      const checksum = computeChecksum(payload);
      return {
        format: 'sjk-overlay-backup',
        schemaVersion: SCHEMA_VERSION,
        snapshotId: uid('bkp'),
        createdAt: nowISO(),
        label: String(options.label || 'Overlay Backup Snapshot'),
        createdBy: String(options.createdBy || 'user'),
        checksum,
        stats: computeStats(payload),
        payload
      };
    }

    function verifyIntegrity(snapshotOrJson = null) {
      // Mode A: Verify a provided backup snapshot object or JSON string
      if (snapshotOrJson !== null && snapshotOrJson !== undefined) {
        const issues = [];
        let snap = snapshotOrJson;
        if (typeof snapshotOrJson === 'string') {
          try {
            snap = JSON.parse(snapshotOrJson);
          } catch (err) {
            return { valid: false, schemaVersion: null, checksumValid: false, issues: [`Invalid JSON: ${err.message}`], stats: null };
          }
        }
        if (!snap || typeof snap !== 'object') {
          return { valid: false, schemaVersion: null, checksumValid: false, issues: ['Snapshot must be an object.'], stats: null };
        }
        if (snap.format !== 'sjk-overlay-backup') {
          issues.push(`Unexpected backup format "${snap.format}".`);
        }
        if (typeof snap.schemaVersion !== 'number' || snap.schemaVersion < 1 || snap.schemaVersion > SCHEMA_VERSION) {
          issues.push(`Incompatible schemaVersion "${snap.schemaVersion}" (supported: 1..${SCHEMA_VERSION}).`);
        }
        if (!snap.payload || typeof snap.payload !== 'object') {
          issues.push('Missing backup payload.');
        } else {
          if (!snap.payload.rules || typeof snap.payload.rules.rulesById !== 'object') {
            issues.push('Missing or malformed payload.rules.');
          }
          if (!snap.payload.faladesh || typeof snap.payload.faladesh.entriesByKey !== 'object') {
            issues.push('Missing or malformed payload.faladesh.');
          }
          if (!snap.payload.prefs || typeof snap.payload.prefs !== 'object') {
            issues.push('Missing or malformed payload.prefs.');
          }
        }

        let checksumValid = false;
        if (!snap.checksum || typeof snap.checksum !== 'string') {
          issues.push('Missing snapshot checksum.');
        } else if (snap.payload) {
          const recomputed = computeChecksum(snap.payload);
          checksumValid = recomputed === snap.checksum;
          if (!checksumValid) {
            issues.push(`Checksum mismatch: expected ${snap.checksum}, computed ${recomputed}.`);
          }
        }

        return {
          valid: issues.length === 0,
          schemaVersion: snap.schemaVersion || null,
          checksumValid,
          issues,
          stats: snap.payload ? computeStats(snap.payload) : null
        };
      }

      // Mode B: Verify live overlay stores
      const issues = [];
      const rulesRaw = RuleOverlayStore._getRawState();
      const faladeshRaw = FaladeshEditorStore._getRawState();
      const prefsRaw = UserPrefsStore._getRawState();

      if (rulesRaw.schemaVersion !== SCHEMA_VERSION) {
        issues.push(`RuleOverlayStore schemaVersion mismatch (${rulesRaw.schemaVersion}).`);
      }
      if (faladeshRaw.schemaVersion !== SCHEMA_VERSION) {
        issues.push(`FaladeshEditorStore schemaVersion mismatch (${faladeshRaw.schemaVersion}).`);
      }
      if (prefsRaw.schemaVersion !== SCHEMA_VERSION) {
        issues.push(`UserPrefsStore schemaVersion mismatch (${prefsRaw.schemaVersion}).`);
      }

      const rulesList = Object.values(rulesRaw.rulesById || {});
      for (let i = 0; i < rulesList.length; i++) {
        const r = rulesList[i];
        if (!r || !r.id || !isValidProvenance(r.provenance)) {
          issues.push(`Invalid rule overlay record at index ${i} (id: ${r && r.id}).`);
        }
      }

      const faladeshList = Object.values(faladeshRaw.entriesByKey || {});
      for (let i = 0; i < faladeshList.length; i++) {
        const e = faladeshList[i];
        if (!e || !e.chartId || !e.topicId || (e.status !== 'draft' && e.status !== 'final')) {
          issues.push(`Invalid faladesh entry at index ${i}.`);
        }
      }

      if (prefsRaw.chartStyle !== 'north' && prefsRaw.chartStyle !== 'south') {
        issues.push(`Invalid chartStyle in UserPrefsStore: ${prefsRaw.chartStyle}.`);
      }

      const livePayload = { rules: rulesRaw, faladesh: faladeshRaw, prefs: prefsRaw };
      return {
        valid: issues.length === 0,
        schemaVersion: SCHEMA_VERSION,
        checksumValid: true,
        liveChecksum: computeChecksum(livePayload),
        stats: computeStats(livePayload),
        issues
      };
    }

    function restoreBackupSnapshot(snapshotOrJson, options = {}) {
      const createRollback = options.createRollback !== false;
      const check = verifyIntegrity(snapshotOrJson);
      if (!check.valid) {
        return {
          ok: false,
          restored: false,
          rollbackSnapshotId: null,
          issues: check.issues
        };
      }

      const snap = typeof snapshotOrJson === 'string'
        ? JSON.parse(snapshotOrJson)
        : deepClone(snapshotOrJson);

      let rollbackSnapshotId = null;
      if (createRollback) {
        const preRestore = createBackupSnapshot({
          label: `Auto-Rollback before restoring ${snap.snapshotId || 'snapshot'}`,
          createdBy: 'system_rollback'
        });
        rollbackSnapshotId = preRestore.snapshotId;
        const rbStore = loadRollbacks();
        rbStore.rollbacks.unshift(preRestore);
        rbStore.rollbacks = rbStore.rollbacks.slice(0, MAX_ROLLBACKS);
        saveRollbacks(rbStore);
      }

      RuleOverlayStore._setRawState(snap.payload.rules);
      FaladeshEditorStore._setRawState(snap.payload.faladesh);
      UserPrefsStore._setRawState(snap.payload.prefs);

      return {
        ok: true,
        restored: true,
        snapshotId: snap.snapshotId || null,
        rollbackSnapshotId,
        stats: check.stats,
        issues: []
      };
    }

    function listRollbackSnapshots() {
      return deepClone(loadRollbacks().rollbacks);
    }

    function getLastRollbackSnapshot() {
      const list = loadRollbacks().rollbacks;
      return list.length ? deepClone(list[0]) : null;
    }

    function rollbackLastRestore() {
      const last = getLastRollbackSnapshot();
      if (!last) {
        return { ok: false, restored: false, issues: ['No rollback snapshot available.'] };
      }
      return restoreBackupSnapshot(last, { createRollback: false });
    }

    return {
      SCHEMA_VERSION,
      createBackupSnapshot,
      restoreBackupSnapshot,
      verifyIntegrity,
      listRollbackSnapshots,
      getLastRollbackSnapshot,
      rollbackLastRestore
    };
  })();

  // ---------------------------------------------------------------------------
  // Public UMD Export
  // ---------------------------------------------------------------------------
  const SjkEditableOverlays = {
    SCHEMA_VERSION,
    STORAGE_KEYS,
    PROVENANCE_TYPES,
    PROVENANCE_LIST,
    RuleOverlayStore,
    FaladeshEditorStore,
    UserPrefsStore,
    OverlayBackupManager,
    utils: {
      computeChecksum,
      canonicalStringify,
      isValidProvenance
    }
  };

  if (global) {
    global.SjkEditableOverlays = SjkEditableOverlays;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SjkEditableOverlays;
  }
})(typeof window !== 'undefined' ? window : globalThis);
