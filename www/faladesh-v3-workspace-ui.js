'use strict';
/**
 * श्री जी ज्योतिष केंद्र (Shreeji Jyotish Kendra)
 * प्रमाणित फलादेश 3.0 — Unified Workspace UI (N1 / N4 / N5 / N7–N16)
 * -------------------------------------------------------------------------
 * UMD Module exporting:
 *   - window.FaladeshV3WorkspaceUi (Browser / Electron Renderer)
 *   - module.exports (Node.js / CommonJS)
 *
 * Public API:
 *   - renderVerifiedFaladeshHtml(ctx)
 *   - renderVerifiedFaladeshPage(container, ctx)
 *   - createInitialState(ctx)
 *   - TOPICS, LEVELS, ACTIVE_SOURCES_BADGE
 */
(function attachFaladeshV3WorkspaceUi(root, factory) {
  const exported = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = exported;
  }
  if (root && typeof root === 'object') {
    root.FaladeshV3WorkspaceUi = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis, function createFaladeshV3WorkspaceUi(globalObj) {
  const ACTIVE_SOURCES_BADGE =
    'सक्रिय स्रोत: BPHS + फलदीपिका + भावार्थ रत्नाकर + गुरुजी (प्रचार/मीनू जी स्रोत पृथक)';

  const TOPICS = Object.freeze([
    { id: 'marriage', label: 'विवाह', varga: 'D9', primaryHouse: 7, karakas: ['Ve', 'Ju'] },
    { id: 'career', label: 'करियर', varga: 'D10', primaryHouse: 10, karakas: ['Su', 'Sa', 'Me', 'Ju'] },
    { id: 'wealth', label: 'धन', varga: 'D2', primaryHouse: 2, karakas: ['Ju', 'Ve'] },
    { id: 'children', label: 'संतान', varga: 'D7', primaryHouse: 5, karakas: ['Ju'] },
    { id: 'health', label: 'स्वास्थ्य संकेत', varga: 'D1', primaryHouse: 6, karakas: ['Su', 'Mo', 'Sa'] },
    { id: 'dasha', label: 'दशा फलादेश', varga: 'D1', primaryHouse: 1, karakas: ['Mo', 'Ju', 'Sa'] }
  ]);

  const LEVELS = Object.freeze([
    { id: 'level1', label: 'स्तर 1: ग्राहक सार' },
    { id: 'level2', label: 'स्तर 2: ज्योतिषी विश्लेषण' },
    { id: 'level3', label: 'स्तर 3: शास्त्रीय प्रमाण' }
  ]);

  const OVERRIDE_ACTIONS = Object.freeze([
    { id: 'accept', label: 'स्वीकार', badge: 'स्वीकृत', storeAction: 'Accept' },
    { id: 'reject', label: 'अस्वीकार', badge: 'अस्वीकृत', storeAction: 'Reject' },
    { id: 'edit', label: 'संपादित करें', badge: 'संपादित', storeAction: 'Edit' },
    { id: 'hold', label: 'समीक्षा हेतु रोकें', badge: 'समीक्षाधीन', storeAction: 'Hold for Review' },
    { id: 'note', label: 'नोट जोड़ें', badge: 'नोट संलग्न', storeAction: 'Add Personal Note' }
  ]);

  const STORE_OVERRIDE_ACTION_MAP = Object.freeze({
    accept: 'Accept',
    reject: 'Reject',
    edit: 'Edit',
    hold: 'Hold for Review',
    'hold for review': 'Hold for Review',
    note: 'Add Personal Note',
    'add personal note': 'Add Personal Note'
  });

  const UI_OVERRIDE_ACTION_MAP = Object.freeze({
    accept: 'accept',
    reject: 'reject',
    edit: 'edit',
    hold: 'hold',
    'hold for review': 'hold',
    note: 'note',
    'add personal note': 'note'
  });

  function toStoreOverrideAction(action) {
    const key = String(action || '').trim().toLowerCase();
    return STORE_OVERRIDE_ACTION_MAP[key] || 'Hold for Review';
  }

  function toUiOverrideAction(action) {
    const key = String(action || '').trim().toLowerCase();
    return UI_OVERRIDE_ACTION_MAP[key] || String(action || '').trim();
  }

  function normalizeOverridesMap(rawOverrides) {
    const out = {};
    if (!rawOverrides) return out;
    if (Array.isArray(rawOverrides)) {
      for (const rec of rawOverrides) {
        if (!rec || typeof rec !== 'object') continue;
        const rId = rec.ruleId || rec.rule_id;
        if (!rId) continue;
        out[rId] = Object.assign({}, rec, {
          ruleId: rId,
          action: toUiOverrideAction(rec.action || rec.lastAction || rec.status),
          note: rec.note || rec.personalNote || '',
          editedText: rec.editedText || ''
        });
      }
      return out;
    }
    if (typeof rawOverrides === 'object') {
      for (const key of Object.keys(rawOverrides)) {
        const rec = rawOverrides[key];
        if (!rec || typeof rec !== 'object') continue;
        out[key] = Object.assign({}, rec, {
          ruleId: rec.ruleId || rec.rule_id || key,
          action: toUiOverrideAction(rec.action || rec.lastAction || rec.status),
          note: rec.note || rec.personalNote || '',
          editedText: rec.editedText || ''
        });
      }
    }
    return out;
  }

  function unwrapVf3Envelope(input) {
    const raw = (input && typeof input === 'object') ? input : {};
    const nested = (raw.data && typeof raw.data === 'object') ? raw.data : null;
    const src = nested || raw;

    let evaluation = raw.evaluation || raw.faladesh || null;
    if (!evaluation && src.core && typeof src.core === 'object') {
      evaluation = src.core;
    } else if (!evaluation && src.evaluation && typeof src.evaluation === 'object') {
      evaluation = src.evaluation;
    } else if (!evaluation && nested) {
      evaluation = nested;
    } else if (!evaluation) {
      evaluation = {};
    }
    if (evaluation && typeof evaluation === 'object' && evaluation.core && typeof evaluation.core === 'object') {
      evaluation = evaluation.core;
    }

    const planetaryStrength = raw.planetaryStrength || raw.strength || src.planetaryStrength || src.strength || null;
    const vargaConfirmation = raw.vargaConfirmation || raw.varga || src.vargaConfirmation || src.varga || null;
    const activeNow = raw.activeNow || src.activeNow || null;
    const rawOverrides = raw.overrides !== undefined ? raw.overrides : src.overrides;
    const rawLifeEvents = Array.isArray(raw.lifeEvents)
      ? raw.lifeEvents
      : (Array.isArray(src.lifeEvents) ? src.lifeEvents : []);
    const rawConclusion = raw.finalConclusion || raw.conclusion || src.finalConclusion || src.conclusion || {};
    const topic = raw.activeTopic || raw.topic || src.topic || (evaluation && evaluation.topic) || 'marriage';

    return {
      evaluation,
      topic,
      planetaryStrength,
      vargaConfirmation,
      activeNow,
      overrides: normalizeOverridesMap(rawOverrides),
      lifeEvents: rawLifeEvents.slice(),
      conclusion: rawConclusion && typeof rawConclusion === 'object' ? rawConclusion : {}
    };
  }

  const SIGN_NAMES_HI = [
    '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
    'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
  ];

  const PLANET_NAMES_HI = {
    Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध',
    Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु', Asc: 'लग्न'
  };

  const DIGNITY_LABELS_HI = {
    exalted: 'उच्च',
    debilitated: 'नीच',
    own_sign: 'स्वराशि',
    mooltrikona: 'मूलत्रिकोण',
    friendly: 'मित्र राशि',
    enemy: 'शत्रु राशि',
    neutral: 'सम',
    unknown: 'Unavailable'
  };

  const STYLE_ELEMENT_ID = 'fv3-workspace-ui-styles';

  function esc(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function planetHi(code) {
    if (!code) return 'Unavailable';
    return PLANET_NAMES_HI[code] ? `${PLANET_NAMES_HI[code]} (${code})` : String(code);
  }

  function signHi(signNum) {
    const n = Number(signNum);
    if (!n || n < 1 || n > 12) return 'Unavailable';
    return `${SIGN_NAMES_HI[n]} (${n})`;
  }

  function formatUnavailable(val) {
    if (val === null || val === undefined || val === '') return 'Unavailable';
    return String(val);
  }

  function normalizeRelevance(rule) {
    const raw = String(
      (rule && (rule.relevance_status || rule.relevance || rule.n7_status)) || ''
    ).trim().toLowerCase();
    if (raw === 'relevant' || raw === 'high') return 'Relevant';
    if (raw === 'partially_relevant' || raw === 'partially relevant' || raw === 'partial' || raw === 'medium') {
      return 'Partially Relevant';
    }
    if (raw === 'not_relevant' || raw === 'not relevant' || raw === 'irrelevant') {
      return 'Not Relevant';
    }
    if (raw === 'pending' || raw === 'review' || raw === 'unverified') {
      return 'Pending';
    }
    const conf = Number(rule && rule.confidence);
    if (!Number.isNaN(conf) && conf > 0) {
      if (conf >= 0.72) return 'Relevant';
      if (conf >= 0.45) return 'Partially Relevant';
      return 'Pending';
    }
    return 'Relevant';
  }

  function getTopicMeta(topicId) {
    const key = String(topicId || 'marriage').toLowerCase();
    return TOPICS.find((t) => t.id === key) || TOPICS[0];
  }

  function isGurujiSource(rule) {
    const lvl = String((rule && rule.source_hierarchy_level) || '').toLowerCase();
    const auth = String((rule && rule.attributed_teacher_or_text) || '').toLowerCase();
    return lvl.includes('guruji') || auth.includes('guruji') || auth.includes('गुरुजी');
  }

  function extractRuleEvidence(rule) {
    const cs = (rule && (rule.classical_source || rule.shastra_reference)) || {};
    const tr = (rule && rule.traceability) || {};
    const book = cs.text || cs.book || rule.book || tr.hop4_kitabi_md_or_shastra ||
      (!isGurujiSource(rule) ? rule.attributed_teacher_or_text : '') || 'Unavailable';
    const adhyay = cs.adhyay || cs.chapter || rule.adhyay || rule.chapter || null;
    const shloka = cs.shloka || cs.verse || rule.shloka || rule.verse || null;
    const citationParts = [book];
    if (adhyay) citationParts.push(`अध्याय ${adhyay}`);
    if (shloka) citationParts.push(`श्लोक ${shloka}`);

    const sanskritRef = cs.sanskrit_ref || rule.sanskrit_ref || rule.sanskrit || 'Unavailable';
    const hindiMeaning = rule.hindi_meaning || rule.shastra_meaning_hi ||
      (!isGurujiSource(rule) ? rule.interpretation_hi : '') || rule.interpretation_hi || 'Unavailable';

    const conditions = Array.isArray(rule.conditions) && rule.conditions.length
      ? rule.conditions
      : (Array.isArray(rule.supporting_factors) && rule.supporting_factors.length
        ? rule.supporting_factors
        : (Array.isArray(rule.context_notes) ? rule.context_notes : []));

    const exceptions = Array.isArray(rule.exceptions) && rule.exceptions.length
      ? rule.exceptions
      : (Array.isArray(rule.opposing_factors) ? rule.opposing_factors : []);

    const toText = (v) => {
      if (v === null || v === undefined) return '';
      if (typeof v === 'string' || typeof v === 'number') return String(v).trim();
      if (Array.isArray(v)) return v.map(toText).filter(Boolean).join(' · ');
      if (typeof v === 'object') {
        return toText(
          v.commentary_hi || v.text_hi || v.summary_hi || v.interpretation_hi ||
          v.note_hi || v.meaning_hi || v.commentary || v.text || v.summary ||
          v.note || v.description || v.title || v.label || ''
        );
      }
      return '';
    };

    const rawGuruji = rule.guruji_commentary || rule.guruji_note_hi ||
      (isGurujiSource(rule) ? (rule.interpretation_hi || rule.commentary_hi || '') : '') || '';
    const gurujiCommentary = toText(rawGuruji);

    return {
      sanskritRef: toText(sanskritRef) || 'Unavailable',
      bookAdhyayShloka: citationParts.map(toText).filter(Boolean).join(' · ') || 'Unavailable',
      hindiMeaning: toText(hindiMeaning) || 'Unavailable',
      conditions: conditions.map(toText).filter(Boolean),
      exceptions: exceptions.map(toText).filter(Boolean),
      gurujiCommentary: gurujiCommentary || 'इस सूत्र पर पृथक गुरुजी टिप्पणी उपलब्ध नहीं (Unavailable)',
      hasGurujiCommentary: Boolean(gurujiCommentary),
      traceId: toText(rule.rule_id || rule.knowledge_id) || 'Unavailable',
      hierarchy: toText(rule.source_hierarchy_level || rule.source_category) || 'Unavailable'
    };
  }

  function createInitialState(ctx) {
    const input = ctx || {};
    const norm = unwrapVf3Envelope(input);
    const evaluation = norm.evaluation;
    const activeTopic = getTopicMeta(norm.topic).id;
    const activeLevel = LEVELS.some((l) => l.id === input.activeLevel) ? input.activeLevel : 'level2';
    const overrides = norm.overrides;
    const rawConclusion = norm.conclusion;
    const defaultDraft =
      rawConclusion.text ||
      rawConclusion.astrologerConclusion ||
      (evaluation.explanation_8_points && evaluation.explanation_8_points.p1_conclusion_hi) ||
      '';

    return {
      activeTopic,
      activeLevel,
      activeUtility: input.activeUtility || null, // null | 'n4' | 'n14' | 'n13'
      relevanceFilter: input.relevanceFilter || 'all_active', // 'all_active' | 'Relevant' | 'Partially Relevant'
      showNotRelevantPending: Boolean(input.showNotRelevantPending),
      chart: input.chart || null,
      client: input.client || null,
      activeDasha: input.activeDasha || null,
      gochar: input.gochar || null,
      evaluation,
      evaluationsByTopic: Object.assign(
        {},
        input.evaluationsByTopic || {},
        evaluation && Object.keys(evaluation).length ? { [activeTopic]: evaluation } : {}
      ),
      planetaryStrength: norm.planetaryStrength,
      vargaConfirmation: norm.vargaConfirmation,
      activeNow: norm.activeNow,
      lifeEvents: norm.lifeEvents,
      duplicateGroups: Array.isArray(input.duplicateGroups) ? input.duplicateGroups.slice() : [],
      overrides,
      openEditorRuleId: null,
      openNoteRuleId: null,
      finalConclusion: {
        text: defaultDraft,
        guidance: rawConclusion.guidance || rawConclusion.clientAdvice || '',
        approved: Boolean(rawConclusion.approved),
        approvedAt: rawConclusion.approvedAt || null,
        approvedBy: rawConclusion.approvedBy || 'Pt. Ankit Sharma'
      },
      conclusionsByTopic: {
        [activeTopic]: {
          text: defaultDraft,
          guidance: rawConclusion.guidance || rawConclusion.clientAdvice || '',
          approved: Boolean(rawConclusion.approved),
          approvedAt: rawConclusion.approvedAt || null,
          approvedBy: rawConclusion.approvedBy || 'Pt. Ankit Sharma'
        }
      },
      settings: input.settings || null,
      api: input.api || null,
      pdfBuilder: input.pdfBuilder || null,
      statusNotice: input.statusNotice || '',
      loadingTopic: false,
      callbacks: {
        onTopicChange: input.onTopicChange || null,
        onOverrideSave: input.onOverrideSave || null,
        onApprove: input.onApprove || null,
        onPrintPdf: input.onPrintPdf || null,
        onAddLifeEvent: input.onAddLifeEvent || null
      }
    };
  }

  function getActiveEvaluation(state) {
    if (state.evaluationsByTopic && state.evaluationsByTopic[state.activeTopic]) {
      return state.evaluationsByTopic[state.activeTopic];
    }
    return state.evaluation || {};
  }

  function getTopicRules(state) {
    const rawEv = getActiveEvaluation(state);
    const ev = (rawEv && rawEv.core && typeof rawEv.core === 'object') ? rawEv.core : (rawEv || {});
    const rules = Array.isArray(ev.fired_rules)
      ? ev.fired_rules
      : (Array.isArray(ev.rules)
        ? ev.rules
        : (Array.isArray(ev.relevantRules)
          ? ev.relevantRules
          : (ev.level3_shastra_evidence && Array.isArray(ev.level3_shastra_evidence.all_evidence)
            ? ev.level3_shastra_evidence.all_evidence
            : [])));
    return rules.map((r, idx) => {
      const id = r.rule_id || r.id || `RULE_${state.activeTopic}_${idx + 1}`;
      return Object.assign({}, r, {
        rule_id: id,
        title: r.title || r.rule_title || id,
        interpretation_hi: r.interpretation_hi || r.hindi_meaning || r.summary_hi || r.explanation_hi || '',
        classical_source: r.classical_source || r.shastra_reference || null,
        _relevance: normalizeRelevance(r),
        _override: state.overrides[id] || null
      });
    });
  }

  function buildN9StrengthRows(state, topicMeta) {
    const ps = state.planetaryStrength;
    if (ps && ps.planets) {
      let planetList = [];
      if (Array.isArray(ps.planets)) {
        planetList = ps.planets;
      } else if (typeof ps.planets === 'object') {
        const ev = getActiveEvaluation(state);
        const chartBasis = ev && ev.explanation_8_points && ev.explanation_8_points.p2_chart_basis;
        const focusCodes = [];
        if (chartBasis && chartBasis.primary_bhavesh && chartBasis.primary_bhavesh.lord) {
          focusCodes.push(chartBasis.primary_bhavesh.lord);
        }
        for (const k of topicMeta.karakas) {
          if (!focusCodes.includes(k)) focusCodes.push(k);
        }
        const keys = focusCodes.filter((code) => ps.planets[code]);
        planetList = (keys.length ? keys : Object.keys(ps.planets)).map((code) => Object.assign({ planet: code }, ps.planets[code]));
      }
      if (planetList.length) {
        return planetList.map((p) => {
          const isCombust = Boolean(p.combust || (p.combustion && p.combustion.is_combust));
          const flags = [];
          if (p.retrograde) flags.push('वक्री');
          if (isCombust) flags.push('अस्त');
          const sbVal = (p.shadbala && typeof p.shadbala === 'object')
            ? (p.shadbala.total || p.shadbala.rupas || p.shadbala.status)
            : (p.shadbala || p.shadbal);
          const avVal = (p.ashtakavarga && typeof p.ashtakavarga === 'object')
            ? (p.ashtakavarga.bav || p.ashtakavarga.bindus || p.ashtakavarga.status)
            : (p.ashtakavarga || p.bav);
          return {
            planet: p.planet || p.code,
            dignity: formatUnavailable(p.dignity_hi || DIGNITY_LABELS_HI[p.dignity] || p.dignity),
            shadbala: formatUnavailable(sbVal),
            ashtakavarga: formatUnavailable(avVal),
            stateFlags: p.flags || (flags.length ? flags.join(', ') : 'सामान्य')
          };
        });
      }
    }

    const ev = getActiveEvaluation(state);
    const chartBasis = ev.explanation_8_points && ev.explanation_8_points.p2_chart_basis;
    const chartPlanets = (state.chart && state.chart.planets) || {};
    const codes = [];
    if (chartBasis && chartBasis.primary_bhavesh && chartBasis.primary_bhavesh.lord) {
      codes.push(chartBasis.primary_bhavesh.lord);
    }
    for (const k of topicMeta.karakas) {
      if (!codes.includes(k)) codes.push(k);
    }
    if (!codes.length) return [];

    return codes.map((code) => {
      const pInfo = chartPlanets[code] ||
        (chartBasis && Array.isArray(chartBasis.karakas)
          ? ((chartBasis.karakas.find((x) => x.planet === code) || {}).placement || null)
          : null);
      if (!pInfo) {
        return {
          planet: code,
          dignity: 'Unavailable',
          shadbala: 'Unavailable',
          ashtakavarga: 'Unavailable',
          stateFlags: 'Unavailable'
        };
      }
      const flags = [];
      if (pInfo.retrograde) flags.push('वक्री');
      if (pInfo.combust) flags.push('अस्त');
      const digKey = pInfo.dignity || 'unknown';
      return {
        planet: code,
        dignity: DIGNITY_LABELS_HI[digKey] || formatUnavailable(pInfo.dignity),
        shadbala: formatUnavailable(pInfo.shadbala || pInfo.shadbal),
        ashtakavarga: formatUnavailable(pInfo.ashtakavarga || pInfo.bav),
        stateFlags: flags.length ? flags.join(', ') : 'सामान्य'
      };
    });
  }

  function buildN10VargaInfo(state, topicMeta) {
    if (state.vargaConfirmation && typeof state.vargaConfirmation === 'object') {
      const vc = state.vargaConfirmation;
      let d1Sum = vc.d1_summary || '';
      if (!d1Sum && vc.d1_promise && typeof vc.d1_promise === 'object') {
        const pb = vc.d1_promise.primary_bhavesh;
        if (pb && pb.lord) {
          d1Sum = `भाव ${vc.d1_promise.primary_house || topicMeta.primaryHouse} स्वामी ${planetHi(pb.lord)} · भाव ${formatUnavailable(pb.house)} (${pb.dignity_hi || DIGNITY_LABELS_HI[pb.dignity] || formatUnavailable(pb.dignity)})`;
        } else if (vc.d1_promise.status) {
          d1Sum = String(vc.d1_promise.status);
        }
      }
      let vargaSum = vc.varga_summary || vc.summary_hi || '';
      if (!vargaSum && vc.varga_support && typeof vc.varga_support === 'object') {
        vargaSum = vc.varga_support.summary_hi || vc.varga_support.status || '';
      }
      return {
        vargaCode: vc.varga || vc.target_varga || topicMeta.varga,
        status: formatUnavailable(vc.status || vc.confirmation_status || vc.varga_status),
        d1Summary: formatUnavailable(d1Sum),
        vargaSummary: formatUnavailable(vargaSum),
        note: vc.note || vc.divergence_note_hi || ''
      };
    }

    const vargaChart = state.chart && state.chart.vargas && state.chart.vargas[topicMeta.varga];
    const ev = getActiveEvaluation(state);
    const basis = ev.explanation_8_points && ev.explanation_8_points.p2_chart_basis;
    const bhavesh = basis && basis.primary_bhavesh;
    const d1Summary = bhavesh && bhavesh.lord
      ? `भाव ${topicMeta.primaryHouse} स्वामी ${planetHi(bhavesh.lord)} · भाव ${formatUnavailable(bhavesh.placed_in_house)} (${DIGNITY_LABELS_HI[bhavesh.dignity] || formatUnavailable(bhavesh.dignity)})`
      : 'Unavailable';

    if (!vargaChart) {
      return {
        vargaCode: topicMeta.varga,
        status: 'Unavailable',
        d1Summary,
        vargaSummary: 'Unavailable',
        note: `${topicMeta.varga} वर्ग कुंडली डेटा उपलब्ध नहीं है — पुष्टि हेतु वर्ग डेटा लोड करें।`
      };
    }

    const vLagna = vargaChart.lagna && (vargaChart.lagna.signNum || vargaChart.lagna.sign);
    const vPlanet = bhavesh && bhavesh.lord && vargaChart.planets && vargaChart.planets[bhavesh.lord];
    const vSummary = vPlanet
      ? `${planetHi(bhavesh.lord)} · ${signHi(vPlanet.signNum || vPlanet.sign)} (भाव ${formatUnavailable(vPlanet.house)})`
      : (vLagna ? `${topicMeta.varga} लग्न: ${signHi(vLagna)}` : 'Unavailable');

    return {
      vargaCode: topicMeta.varga,
      status: vPlanet ? 'पुष्ट / उपलब्ध' : 'Unavailable',
      d1Summary,
      vargaSummary: vSummary,
      note: vPlanet ? 'D1 और वर्ग कुंडली दोनों में ग्रह स्थिति की तुलना उपलब्ध है।' : 'वर्ग में भावेश स्थिति Unavailable है।'
    };
  }

  function renderTopBarHtml(state) {
    const topicButtons = TOPICS.map((t) => {
      const active = state.activeTopic === t.id && !state.activeUtility;
      return `<button type="button" class="fv3-topic-btn${active ? ' is-active' : ''}" data-fv3-topic="${esc(t.id)}" aria-pressed="${active ? 'true' : 'false'}">${esc(t.label)}</button>`;
    }).join('');

    const utilPills = [
      { id: 'n4', label: '⚡ अभी क्या सक्रिय है? (N4)' },
      { id: 'n14', label: '🗓️ जीवन घटनाएँ (N14)' },
      { id: 'n13', label: '🧹 डुप्लिकेट समीक्षा (N13)' }
    ].map((u) => {
      const active = state.activeUtility === u.id;
      return `<button type="button" class="fv3-util-pill${active ? ' is-active' : ''}" data-fv3-utility="${esc(u.id)}" aria-pressed="${active ? 'true' : 'false'}">${esc(u.label)}</button>`;
    }).join('');

    return `
      <nav class="fv3-top-bar" aria-label="प्रमाणित फलादेश 3.0 विषय पट्टी">
        <div class="fv3-topic-strip" role="tablist">${topicButtons}</div>
        <div class="fv3-util-strip">${utilPills}</div>
      </nav>
    `;
  }

  function renderN16SwitcherHtml(state) {
    const buttons = LEVELS.map((lvl) => {
      const active = state.activeLevel === lvl.id;
      return `<button type="button" class="fv3-level-btn${active ? ' is-active' : ''}" data-fv3-level="${esc(lvl.id)}" aria-pressed="${active ? 'true' : 'false'}">${esc(lvl.label)}</button>`;
    }).join('');
    return `
      <div class="fv3-level-bar" role="tablist" aria-label="N16 त्रि-स्तरीय दृश्य">
        <span class="fv3-level-caption">N16 दृश्य स्तर:</span>
        <div class="fv3-level-group">${buttons}</div>
      </div>
    `;
  }

  function renderN7RelevanceBarHtml(state, allRules) {
    const relCount = allRules.filter((r) => r._relevance === 'Relevant').length;
    const partCount = allRules.filter((r) => r._relevance === 'Partially Relevant').length;
    const otherCount = allRules.filter((r) => r._relevance === 'Not Relevant' || r._relevance === 'Pending').length;

    return `
      <div class="fv3-n7-bar" data-fv3-section="n7">
        <div class="fv3-n7-pills">
          <span class="fv3-n7-title">N7 प्रासंगिकता फ़िल्टर:</span>
          <button type="button" class="fv3-rel-pill${state.relevanceFilter === 'all_active' ? ' is-active' : ''}" data-fv3-rel="all_active">
            सभी सक्रिय (${relCount + partCount})
          </button>
          <button type="button" class="fv3-rel-pill fv3-rel-high${state.relevanceFilter === 'Relevant' ? ' is-active' : ''}" data-fv3-rel="Relevant">
            Relevant (${relCount})
          </button>
          <button type="button" class="fv3-rel-pill fv3-rel-partial${state.relevanceFilter === 'Partially Relevant' ? ' is-active' : ''}" data-fv3-rel="Partially Relevant">
            Partially Relevant (${partCount})
          </button>
        </div>
        <label class="fv3-n7-toggle">
          <input type="checkbox" data-fv3-toggle-hidden="1"${state.showNotRelevantPending ? ' checked' : ''} />
          <span>Not Relevant / Pending देखें (${otherCount})</span>
        </label>
      </div>
    `;
  }

  function renderN8ContradictionHtml(visibleRules) {
    const fav = visibleRules.filter((r) => String(r.polarity || '').toLowerCase() === 'favorable');
    const unfav = visibleRules.filter((r) => String(r.polarity || '').toLowerCase() === 'unfavorable');

    if (!fav.length || !unfav.length) {
      return `
        <section class="fv3-card fv3-n8-box fv3-n8-clear" data-fv3-section="n8">
          <div class="fv3-card-head">
            <h3>⚖️ विरोधाभास परीक्षक (N8 Contradiction Checker)</h3>
            <span class="fv3-chip fv3-chip-shubh">संतुलित / विरोधाभास नहीं</span>
          </div>
          <p class="fv3-muted">वर्तमान चयनित नियमों में कोई प्रत्यक्ष परस्पर-विरोधी नियम युग्म सक्रिय नहीं है।</p>
        </section>
      `;
    }

    const favItems = fav.slice(0, 4).map((r) => `
      <li>
        <strong>${esc(r.title || r.rule_id)}</strong>
        <span class="fv3-mini-src">${esc(r.attributed_teacher_or_text || 'प्रमाणित स्रोत')}</span>
        <div class="fv3-mini-desc">${esc(r.interpretation_hi || '')}</div>
      </li>
    `).join('');

    const unfavItems = unfav.slice(0, 4).map((r) => `
      <li>
        <strong>${esc(r.title || r.rule_id)}</strong>
        <span class="fv3-mini-src">${esc(r.attributed_teacher_or_text || 'प्रमाणित स्रोत')}</span>
        <div class="fv3-mini-desc">${esc(r.interpretation_hi || '')}</div>
      </li>
    `).join('');

    return `
      <section class="fv3-card fv3-n8-box fv3-n8-conflict" data-fv3-section="n8">
        <div class="fv3-card-head">
          <h3>⚖️ विरोधाभास परीक्षक (N8 Contradiction Checker)</h3>
          <span class="fv3-chip fv3-chip-warn">विरोधी नियम सक्रिय: ${fav.length} सहायक बनाम ${unfav.length} प्रतिकूल</span>
        </div>
        <div class="fv3-n8-grid">
          <div class="fv3-n8-col fv3-n8-pro">
            <div class="fv3-n8-col-title">सहायक पक्ष (Favorable · ${fav.length})</div>
            <ul>${favItems}</ul>
          </div>
          <div class="fv3-n8-col fv3-n8-con">
            <div class="fv3-n8-col-title">प्रतिकूल / अपवाद पक्ष (Opposing · ${unfav.length})</div>
            <ul>${unfavItems}</ul>
          </div>
        </div>
        <div class="fv3-n8-foot">समन्वय निर्देश: लग्न-अपवाद (भावार्थ रत्नाकर), ग्रह-बल (N9), वर्ग पुष्टि (N10) और सक्रिय दशा के आधार पर अंतिम संतुलित निष्कर्ष N5 में दर्ज करें।</div>
      </section>
    `;
  }

  function renderN9AndN10CardsHtml(state, topicMeta) {
    const strengthRows = buildN9StrengthRows(state, topicMeta);
    const vargaInfo = buildN10VargaInfo(state, topicMeta);

    const strengthBody = strengthRows.length
      ? `<table class="fv3-compact-table">
          <thead><tr><th>ग्रह</th><th>अवस्था/बल</th><th>षड्बल</th><th>अष्टकवर्ग</th><th>स्थिति</th></tr></thead>
          <tbody>
            ${strengthRows.map((row) => `
              <tr>
                <td><strong>${esc(planetHi(row.planet))}</strong></td>
                <td>${esc(row.dignity)}</td>
                <td>${esc(row.shadbala)}</td>
                <td>${esc(row.ashtakavarga)}</td>
                <td>${esc(row.stateFlags)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>`
      : `<div class="fv3-unavail-box">ग्रह बल डेटा: <strong>Unavailable</strong></div>`;

    return `
      <div class="fv3-dual-grid">
        <section class="fv3-card fv3-n9-card" data-fv3-section="n9">
          <div class="fv3-card-head">
            <h3>🪐 ग्रह बल सार (N9 Planetary Strength)</h3>
            <span class="fv3-chip fv3-chip-neutral">भाव ${topicMeta.primaryHouse} एवं कारक</span>
          </div>
          ${strengthBody}
        </section>

        <section class="fv3-card fv3-n10-card" data-fv3-section="n10">
          <div class="fv3-card-head">
            <h3>📐 D1–वर्ग पुष्टि (N10 Confirmation · ${esc(vargaInfo.vargaCode)})</h3>
            <span class="fv3-chip ${vargaInfo.status === 'Unavailable' ? 'fv3-chip-muted' : 'fv3-chip-shubh'}">${esc(vargaInfo.status)}</span>
          </div>
          <div class="fv3-n10-rows">
            <div><span class="fv3-kv-label">D1 जन्म कुंडली:</span> <span>${esc(vargaInfo.d1Summary)}</span></div>
            <div><span class="fv3-kv-label">${esc(vargaInfo.vargaCode)} वर्ग स्थिति:</span> <span>${esc(vargaInfo.vargaSummary)}</span></div>
          </div>
          ${vargaInfo.note ? `<p class="fv3-muted fv3-n10-note">${esc(vargaInfo.note)}</p>` : ''}
        </section>
      </div>
    `;
  }

  function renderAdditionalReferencesHtml(evalData) {
    const classical = Array.isArray(evalData && evalData.classical_shastra_references) ? evalData.classical_shastra_references : [];
    const modern = Array.isArray(evalData && evalData.modern_vedic_references) ? evalData.modern_vedic_references : [];
    if (!classical.length && !modern.length) return '';
    return `
      <section class="fv3-card" data-fv3-section="extra-references" style="margin-top:16px">
        <div class="fv3-card-head">
          <h3>📚 अतिरिक्त शास्त्रीय एवं आधुनिक वैदिक संदर्भ (19 ग्रंथ संग्रह · Internet Archive)</h3>
          <span class="fv3-chip fv3-chip-gold">${classical.length + modern.length} संदर्भ सूत्र</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;margin-top:10px">
          ${[...classical.slice(0, 6), ...modern.slice(0, 6)].map((r) => `
            <div style="padding:10px 12px;border:1px solid var(--border-sandal,#E2D2B5);border-radius:8px;font-size:12px">
              <div style="font-weight:700;color:var(--kumkum,#7A1E1E)">${esc(r.title_hi || r.sutra_id || '')}</div>
              <div style="font-size:11px;color:var(--kesari,#C48B28);margin:2px 0 4px">${esc(r.book_title_hi || '')}${r.chapter ? ` · ${esc(r.chapter)}` : ''}</div>
              <div style="line-height:1.5">${esc(r.rule_hi || '')}</div>
              ${r.modern_application_hi ? `<div style="font-size:11px;color:var(--ink-muted,#6E5B4B);margin-top:4px"><strong>आधुनिक प्रयोग:</strong> ${esc(r.modern_application_hi)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      </section>`;
  }

  function renderN12OverrideControlsHtml(rule, state) {
    const ov = rule._override || {};
    const activeAction = ov.action || '';
    const buttons = OVERRIDE_ACTIONS.map((act) => {
      const isActive = activeAction === act.id;
      return `<button type="button" class="fv3-ov-btn${isActive ? ' is-active' : ''}" data-fv3-ov-action="${esc(act.id)}" data-fv3-rule-id="${esc(rule.rule_id)}">${esc(act.label)}</button>`;
    }).join('');

    const showEditBox = state.openEditorRuleId === rule.rule_id;
    const showNoteBox = state.openNoteRuleId === rule.rule_id;

    const savedSummary = (ov.action || ov.note || ov.editedText)
      ? `<div class="fv3-ov-status">
          ${ov.action ? `<span class="fv3-chip fv3-chip-gold">स्थिति: ${esc((OVERRIDE_ACTIONS.find((a) => a.id === ov.action) || {}).badge || ov.action)}</span>` : ''}
          ${ov.editedText ? `<div class="fv3-ov-saved-line"><strong>संपादित पाठ:</strong> ${esc(ov.editedText)}</div>` : ''}
          ${ov.note ? `<div class="fv3-ov-saved-line"><strong>ज्योतिषी नोट:</strong> ${esc(ov.note)}</div>` : ''}
        </div>`
      : '';

    const editDrawer = showEditBox
      ? `<div class="fv3-inline-drawer">
          <label class="fv3-field-label">संपादित फलादेश पाठ (N12):</label>
          <textarea class="fv3-textarea" rows="2" data-fv3-edit-input="${esc(rule.rule_id)}">${esc(ov.editedText || rule.interpretation_hi || '')}</textarea>
          <div class="fv3-inline-actions">
            <button type="button" class="fv3-btn-primary" data-fv3-save-edit="${esc(rule.rule_id)}">संपादन सहेजें</button>
            <button type="button" class="fv3-btn-ghost" data-fv3-close-drawer="1">रद्द करें</button>
          </div>
        </div>`
      : '';

    const noteDrawer = showNoteBox
      ? `<div class="fv3-inline-drawer">
          <label class="fv3-field-label">ज्योतिषी व्यक्तिगत नोट (N12):</label>
          <textarea class="fv3-textarea" rows="2" data-fv3-note-input="${esc(rule.rule_id)}" placeholder="इस सूत्र के संदर्भ में अपना अवलोकन लिखें...">${esc(ov.note || '')}</textarea>
          <div class="fv3-inline-actions">
            <button type="button" class="fv3-btn-primary" data-fv3-save-note="${esc(rule.rule_id)}">नोट सहेजें</button>
            <button type="button" class="fv3-btn-ghost" data-fv3-close-drawer="1">रद्द करें</button>
          </div>
        </div>`
      : '';

    return `
      <div class="fv3-n12-wrap" data-fv3-section="n12">
        <div class="fv3-n12-bar">
          <span class="fv3-n12-label">N12 ज्योतिषी नियंत्रण:</span>
          <div class="fv3-n12-btns">${buttons}</div>
        </div>
        ${savedSummary}
        ${editDrawer}
        ${noteDrawer}
      </div>
    `;
  }

  function renderN11EvidenceCardHtml(rule, state, compactMode) {
    const ev = extractRuleEvidence(rule);
    const pol = String(rule.polarity || 'conditional').toLowerCase();
    const polLabel = pol === 'favorable' ? 'सहायक' : pol === 'unfavorable' ? 'प्रतिकूल/अपवाद' : 'परिस्थितिजन्य';
    const polClass = pol === 'favorable' ? 'fv3-chip-shubh' : pol === 'unfavorable' ? 'fv3-chip-varjit' : 'fv3-chip-neutral';
    const relClass = rule._relevance === 'Relevant'
      ? 'fv3-chip-shubh'
      : (rule._relevance === 'Partially Relevant' ? 'fv3-chip-gold' : 'fv3-chip-muted');

    const condHtml = ev.conditions.length
      ? `<ul class="fv3-mini-list">${ev.conditions.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`
      : `<span class="fv3-muted">कोई अतिरिक्त शर्त दर्ज नहीं</span>`;

    const excHtml = ev.exceptions.length
      ? `<ul class="fv3-mini-list">${ev.exceptions.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>`
      : `<span class="fv3-muted">कोई अपवाद दर्ज नहीं</span>`;

    return `
      <article class="fv3-card fv3-rule-card${compactMode ? ' is-compact' : ''}" data-fv3-rule-card="${esc(rule.rule_id)}" data-fv3-section="n11">
        <div class="fv3-card-head">
          <div>
            <h4 class="fv3-rule-title">${esc(rule.title || rule.rule_id)}</h4>
            <div class="fv3-rule-meta">ID: ${esc(ev.traceId)} · स्रोत श्रेणी: ${esc(ev.hierarchy)}</div>
          </div>
          <div class="fv3-chip-row">
            <span class="fv3-chip ${relClass}">${esc(rule._relevance)}</span>
            <span class="fv3-chip ${polClass}">${esc(polLabel)}</span>
          </div>
        </div>

        <div class="fv3-n11-panel">
          <div class="fv3-n11-row">
            <span class="fv3-n11-key">ग्रंथ / अध्याय / श्लोक:</span>
            <span class="fv3-n11-val">${esc(ev.bookAdhyayShloka)}</span>
          </div>
          <div class="fv3-n11-row">
            <span class="fv3-n11-key">संस्कृत संदर्भ (Sanskrit Ref):</span>
            <span class="fv3-n11-val fv3-sanskrit">${esc(ev.sanskritRef)}</span>
          </div>
          <div class="fv3-n11-row">
            <span class="fv3-n11-key">हिंदी अर्थ (Hindi Meaning):</span>
            <span class="fv3-n11-val">${esc(ev.hindiMeaning)}</span>
          </div>
          <div class="fv3-n11-two-col">
            <div class="fv3-n11-subbox">
              <div class="fv3-n11-subhead">शर्तें (Conditions)</div>
              ${condHtml}
            </div>
            <div class="fv3-n11-subbox">
              <div class="fv3-n11-subhead">अपवाद (Exceptions)</div>
              ${excHtml}
            </div>
          </div>
          <div class="fv3-guruji-sep-box" data-fv3-guruji-separated="true">
            <div class="fv3-guruji-sep-head">गुरुजी टिप्पणी (शास्त्रीय श्लोक से पूर्णतः पृथक / Strictly Separated)</div>
            <div class="fv3-guruji-sep-body">${esc(ev.gurujiCommentary)}</div>
          </div>
        </div>

        ${renderN12OverrideControlsHtml(rule, state)}
      </article>
    `;
  }

  function renderN5FinalConclusionHtml(state, topicMeta) {
    const fc = state.finalConclusion;
    const isApproved = Boolean(fc.approved);

    return `
      <section class="fv3-card fv3-n5-card" data-fv3-section="n5">
        <div class="fv3-card-head">
          <h3>✍️ ज्योतिषी का अंतिम निष्कर्ष एवं स्वीकृति (N5 Astrologer Final Conclusion)</h3>
          <span class="fv3-chip ${isApproved ? 'fv3-chip-shubh' : 'fv3-chip-warn'}" data-fv3-approval-badge="1">
            ${isApproved ? 'स्वीकृत (Approved)' : 'अस्वीकृत / ड्राफ्ट (Approval Pending)'}
          </span>
        </div>

        <div class="fv3-n5-form">
          <label class="fv3-field-label" for="fv3-n5-conclusion-input">
            विषय: ${esc(topicMeta.label)} — अंतिम ग्राहक-उपयोगी निष्कर्ष
          </label>
          <textarea id="fv3-n5-conclusion-input" class="fv3-textarea" rows="3" data-fv3-n5-text="1" placeholder="शास्त्र, वर्ग-कुंडली एवं दशा के समन्वय के बाद अपना अंतिम निष्कर्ष यहाँ संपादित करें...">${esc(fc.text)}</textarea>

          <label class="fv3-field-label" for="fv3-n5-guidance-input">संयमित मार्गदर्शन / व्यावहारिक सावधानी (वैकल्पिक)</label>
          <input id="fv3-n5-guidance-input" type="text" class="fv3-input" data-fv3-n5-guidance="1" value="${esc(fc.guidance)}" placeholder="उदा. धैर्यपूर्वक निर्णय लें और दशा-संधि में बड़े निवेश से बचें..." />

          <div class="fv3-n5-actions">
            <button type="button" class="fv3-btn-approve" data-fv3-approve="1">
              अंतिम स्वीकृति दें (Approve)
            </button>
            <button type="button" class="fv3-btn-pdf" data-fv3-print-pdf="1"${isApproved ? '' : ' disabled="disabled" aria-disabled="true"'}>
              3-पेज क्लाइंट PDF प्रिंट करें
            </button>
            <span class="fv3-n5-hint">
              ${isApproved
                ? `स्वीकृत · ${esc(fc.approvedAt || 'अभी')} — अब 3-पेज क्लाइंट PDF प्रिंट किया जा सकता है।`
                : 'जब तक ज्योतिषी अंतिम स्वीकृति (Approve) न दें, PDF प्रिंट बटन निष्क्रिय रहेगा।'}
            </span>
          </div>
        </div>
      </section>
    `;
  }

  function renderUtilityPanelHtml(state, allRules) {
    if (state.activeUtility === 'n4') {
      const an = (state.activeNow && typeof state.activeNow === 'object') ? state.activeNow : null;
      const d = state.activeDasha || (an && (an.active_dasha || an.dasha)) || null;
      const g = state.gochar || (an && (an.gochar || an.gochar_positions)) || null;
      const dashaStr = d && (d.md || d.mahadasha)
        ? `${planetHi(d.md || d.mahadasha)} / ${planetHi(d.ad || d.antardasha)}${(d.pd || d.pratyantardasha) ? ` / ${planetHi(d.pd || d.pratyantardasha)}` : ''}`
        : ((an && (an.dasha_summary_hi || an.summary_hi)) || 'Unavailable');
      const activeNowRules = allRules.filter((r) => {
        if (!d) return false;
        const md = d.md || d.mahadasha;
        const ad = d.ad || d.antardasha;
        const pd = d.pd || d.pratyantardasha;
        const p = r.matched_factor && r.matched_factor.planet;
        return p && (p === md || p === ad || p === pd);
      });
      return `
        <section class="fv3-card fv3-util-panel" data-fv3-section="n4">
          <div class="fv3-card-head">
            <h3>⚡ अभी क्या सक्रिय है? (N4 Active Dasha &amp; Gochar Window)</h3>
            <button type="button" class="fv3-btn-ghost" data-fv3-close-utility="1">विषय पर लौटें</button>
          </div>
          <div class="fv3-dual-grid">
            <div class="fv3-sub-panel">
              <div class="fv3-n11-subhead">सक्रिय विंशोत्तरी दशा</div>
              <p><strong>${esc(dashaStr)}</strong></p>
              <p class="fv3-muted">अवधि: ${esc((d && d.period) || 'Unavailable')}</p>
            </div>
            <div class="fv3-sub-panel">
              <div class="fv3-n11-subhead">प्रमुख गोचर (शनि / गुरु / राहु-केतु)</div>
              <p>शनि: <strong>${esc((g && g.Sa) || 'Unavailable')}</strong> · गुरु: <strong>${esc((g && g.Ju) || 'Unavailable')}</strong></p>
              <p class="fv3-muted">राहु/केतु: ${esc((g && g.RaKe) || 'Unavailable')}</p>
            </div>
          </div>
          <div class="fv3-n4-rules">
            <div class="fv3-n11-subhead">दशा से प्रत्यक्ष सक्रिय प्रमाणित सूत्र (${activeNowRules.length})</div>
            ${activeNowRules.length
              ? `<ul class="fv3-mini-list">${activeNowRules.map((r) => `<li><strong>${esc(r.title || r.rule_id)}</strong> — ${esc(r.interpretation_hi || '')}</li>`).join('')}</ul>`
              : `<p class="fv3-muted">सक्रिय दशा ग्रह से प्रत्यक्ष मेल खाने वाले अतिरिक्त सूत्र इस विषय में उपलब्ध नहीं हैं।</p>`}
          </div>
        </section>
      `;
    }

    if (state.activeUtility === 'n14') {
      const events = state.lifeEvents || [];
      return `
        <section class="fv3-card fv3-util-panel" data-fv3-section="n14">
          <div class="fv3-card-head">
            <h3>🗓️ जीवन घटनाएँ एवं कुंडली सत्यापन (N14 Life Events)</h3>
            <button type="button" class="fv3-btn-ghost" data-fv3-close-utility="1">विषय पर लौटें</button>
          </div>
          ${events.length
            ? `<table class="fv3-compact-table">
                <thead><tr><th>तिथि / वर्ष</th><th>घटना</th><th>दशा संदर्भ</th><th>सत्यापन</th></tr></thead>
                <tbody>
                  ${events.map((ev) => `
                    <tr>
                      <td>${esc(ev.date || ev.eventDate || 'Unavailable')}</td>
                      <td><strong>${esc(ev.title || ev.event || ev.description || '')}</strong></td>
                      <td>${esc(ev.dashaGocharNote || ev.dasha || ev.category || 'Unavailable')}</td>
                      <td>${esc(ev.verifiedByAstrologer ? 'सत्यापित' : (ev.status || ev.verificationStatus || 'दर्ज'))}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>`
            : `<p class="fv3-muted">अभी कोई जीवन घटना दर्ज नहीं है। जन्म-समय शुद्धि एवं दशा सत्यापन हेतु नीचे घटना जोड़ें।</p>`}
          <div class="fv3-n14-form">
            <select class="fv3-input" data-fv3-event-category="1" aria-label="घटना श्रेणी">
              <option value="marriage"${state.activeTopic === 'marriage' ? ' selected' : ''}>विवाह (Marriage)</option>
              <option value="career"${state.activeTopic === 'career' ? ' selected' : ''}>करियर (Career)</option>
              <option value="education">शिक्षा (Education)</option>
              <option value="children"${state.activeTopic === 'children' ? ' selected' : ''}>संतान (Children)</option>
              <option value="relocation">स्थान परिवर्तन (Relocation)</option>
              <option value="achievement">उपलब्धि (Achievement)</option>
              <option value="other"${!['marriage', 'career', 'children'].includes(state.activeTopic) ? ' selected' : ''}>अन्य (Other)</option>
            </select>
            <input type="text" class="fv3-input" data-fv3-event-date="1" placeholder="तिथि / वर्ष (उदा. 2021-05)" />
            <input type="text" class="fv3-input" data-fv3-event-title="1" placeholder="जीवन घटना (उदा. विवाह / पदोन्नति / गृह प्रवेश)" />
            <button type="button" class="fv3-btn-primary" data-fv3-add-event="1">घटना जोड़ें</button>
          </div>
        </section>
      `;
    }

    if (state.activeUtility === 'n13') {
      const groups = state.duplicateGroups || [];
      return `
        <section class="fv3-card fv3-util-panel" data-fv3-section="n13">
          <div class="fv3-card-head">
            <h3>🧹 डुप्लिकेट नियम समीक्षा (N13 Duplicate Review)</h3>
            <button type="button" class="fv3-btn-ghost" data-fv3-close-utility="1">विषय पर लौटें</button>
          </div>
          ${groups.length
            ? groups.map((grp, idx) => `
              <div class="fv3-dup-group">
                <div class="fv3-dup-head">
                  <strong>समूह #${idx + 1}: ${esc(grp.reason || 'समान शास्त्रीय अर्थ / नियम दोहराव')}</strong>
                  <span class="fv3-chip fv3-chip-gold">${esc(grp.status || 'समीक्षाधीन')}</span>
                </div>
                <ul class="fv3-mini-list">
                  ${(grp.rules || []).map((r) => `<li><strong>${esc(r.rule_id || '')}</strong> (${esc(r.source || 'स्रोत')}) — ${esc(r.title || r.text || '')}</li>`).join('')}
                </ul>
                <div class="fv3-inline-actions">
                  <button type="button" class="fv3-ov-btn" data-fv3-dup-action="merge" data-fv3-dup-id="${esc(grp.id || `DUP_${idx + 1}`)}">प्राथमिक रखें व मर्ज करें</button>
                  <button type="button" class="fv3-ov-btn" data-fv3-dup-action="keep_separate" data-fv3-dup-id="${esc(grp.id || `DUP_${idx + 1}`)}">अलग बनाए रखें</button>
                </div>
              </div>
            `).join('')
            : `<p class="fv3-muted">इस समय कोई लंबित डुप्लिकेट नियम समूह नहीं है।</p>`}
        </section>
      `;
    }

    return '';
  }

  function renderMainTopicContentHtml(state, topicMeta, allRules) {
    const visibleRules = allRules.filter((r) => {
      const isHiddenClass = r._relevance === 'Not Relevant' || r._relevance === 'Pending';
      if (isHiddenClass) return state.showNotRelevantPending;
      if (state.relevanceFilter === 'Relevant') return r._relevance === 'Relevant';
      if (state.relevanceFilter === 'Partially Relevant') return r._relevance === 'Partially Relevant';
      return true;
    });

    const ev = getActiveEvaluation(state);
    const p8 = ev.explanation_8_points || {};
    const verdict = p8.p1_conclusion_hi || 'इस विषय हेतु प्रमाणित नियमों का मूल्यांकन उपलब्ध है।';
    const limitations = p8.p7_limitations_and_uncertainty ||
      'जन्म-समय शुद्धि, वर्ग-कुंडली एवं सक्रिय दशा के समन्वय के बिना एकांगी निर्णय न करें।';

    if (state.activeLevel === 'level1') {
      const clientBullets = visibleRules.slice(0, 4).map((r) => {
        const text = (r._override && r._override.editedText) || r.interpretation_hi || r.title;
        return `<li>${esc(text)}</li>`;
      }).join('');

      return `
        <section class="fv3-card fv3-client-summary" data-fv3-level-view="level1">
          <div class="fv3-card-head">
            <h3>🌿 ग्राहक सार — ${esc(topicMeta.label)}</h3>
            <span class="fv3-chip fv3-chip-shubh">सरल एवं संतुलित भाषा</span>
          </div>
          <p class="fv3-verdict-lead">${esc(verdict)}</p>
          ${clientBullets
            ? `<ul class="fv3-client-list">${clientBullets}</ul>`
            : `<p class="fv3-muted">इस विषय में अभी कोई सक्रिय प्रमाणित नियम चयनित नहीं है।</p>`}
          <div class="fv3-gentle-note">${esc(limitations)}</div>
        </section>
        ${renderN5FinalConclusionHtml(state, topicMeta)}
      `;
    }

    if (state.activeLevel === 'level3') {
      return `
        ${renderN7RelevanceBarHtml(state, allRules)}
        <section class="fv3-evidence-stack" data-fv3-level-view="level3">
          <div class="fv3-section-heading">📜 शास्त्रीय प्रमाण एवं पृथक गुरुजी टिप्पणी (N11 Sutra Evidence Panel · ${visibleRules.length} सूत्र)</div>
          ${visibleRules.length
            ? visibleRules.map((r) => renderN11EvidenceCardHtml(r, state, false)).join('')
            : `<div class="fv3-card"><p class="fv3-muted">वर्तमान फ़िल्टर में कोई शास्त्रीय प्रमाण सूत्र नहीं मिला।</p></div>`}
        </section>
        ${renderAdditionalReferencesHtml(ev)}
        ${renderN5FinalConclusionHtml(state, topicMeta)}
      `;
    }

    // Default: level2 (स्तर 2: ज्योतिषी विश्लेषण)
    return `
      ${renderN7RelevanceBarHtml(state, allRules)}
      <section class="fv3-card fv3-verdict-banner">
        <div class="fv3-card-head">
          <h3>🧭 ${esc(topicMeta.label)} — ज्योतिषी विश्लेषण सार</h3>
          <span class="fv3-chip fv3-chip-gold">सक्रिय नियम: ${visibleRules.length} / ${allRules.length}</span>
        </div>
        <p class="fv3-verdict-lead">${esc(verdict)}</p>
      </section>
      ${renderN8ContradictionHtml(visibleRules)}
      ${renderN9AndN10CardsHtml(state, topicMeta)}
      <section class="fv3-evidence-stack" data-fv3-level-view="level2">
        <div class="fv3-section-heading">📜 प्रमाणित सूत्र साक्ष्य एवं ज्योतिषी नियंत्रण (N11 + N12 · ${visibleRules.length})</div>
        ${visibleRules.length
          ? visibleRules.map((r) => renderN11EvidenceCardHtml(r, state, true)).join('')
          : `<div class="fv3-card"><p class="fv3-muted">वर्तमान फ़िल्टर में कोई नियम सक्रिय नहीं है। Not Relevant / Pending टॉगल से अन्य नियम देख सकते हैं।</p></div>`}
      </section>
      ${renderAdditionalReferencesHtml(ev)}
      ${renderN5FinalConclusionHtml(state, topicMeta)}
    `;
  }

  function renderVerifiedFaladeshHtml(ctxOrState) {
    const state = (ctxOrState && ctxOrState._isFv3State)
      ? ctxOrState
      : createInitialState(ctxOrState);
    const topicMeta = getTopicMeta(state.activeTopic);
    const allRules = getTopicRules(state);
    const clientName = (state.client && (state.client.name || state.client.display_name || state.client.fullName)) ||
      (state.chart && state.chart.name) || 'सक्रिय कुंडली';
    const lagnaSign = state.chart && state.chart.lagna && (state.chart.lagna.signNum || state.chart.lagna.sign);
    const dashaBadge = state.activeDasha
      ? `${planetHi(state.activeDasha.md)} / ${planetHi(state.activeDasha.ad)}`
      : 'दशा: Unavailable';

    return `
      <div class="fv3-workspace" data-fv3-root="1" data-active-topic="${esc(state.activeTopic)}" data-active-level="${esc(state.activeLevel)}">
        <header class="fv3-header">
          <div class="fv3-header-main">
            <div>
              <h2 class="fv3-title">प्रमाणित फलादेश 3.0 <span class="fv3-title-sub">(Verified Faladesh 3.0)</span></h2>
              <div class="fv3-client-meta">
                <span>जातक: <strong>${esc(clientName)}</strong></span>
                <span>·</span>
                <span>लग्न: <strong>${esc(signHi(lagnaSign))}</strong></span>
                <span>·</span>
                <span>${esc(dashaBadge)}</span>
              </div>
            </div>
            <div class="fv3-source-badge" data-fv3-source-badge="1">${esc(ACTIVE_SOURCES_BADGE)}</div>
          </div>
          ${state.statusNotice ? `<div class="fv3-toast" role="status">${esc(state.statusNotice)}</div>` : ''}
        </header>

        ${renderTopBarHtml(state)}

        ${state.activeUtility
          ? renderUtilityPanelHtml(state, allRules)
          : `${renderN16SwitcherHtml(state)}
             <main class="fv3-main-body">
               ${renderMainTopicContentHtml(state, topicMeta, allRules)}
             </main>`}
      </div>
    `;
  }

  function getScopedCss() {
    return `
      .fv3-workspace {
        background: var(--bg-parchment, #FAF6EE);
        color: var(--ink-primary, #2B211C);
        font-family: "Noto Sans Devanagari", "Segoe UI", system-ui, sans-serif;
        padding: 18px 20px 28px;
        border-radius: 14px;
        max-width: 1180px;
        margin: 0 auto;
        line-height: 1.55;
      }
      .fv3-header {
        background: var(--bg-card, #FFFDF9);
        border: 1px solid var(--border-sandal, #E4D7C1);
        border-radius: 12px;
        padding: 14px 18px;
        margin-bottom: 14px;
        box-shadow: 0 2px 8px rgba(43, 33, 28, 0.04);
      }
      .fv3-header-main {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }
      .fv3-title {
        margin: 0;
        font-size: 20px;
        color: var(--kumkum, #7A1E1E);
        font-weight: 700;
      }
      .fv3-title-sub {
        font-size: 13px;
        font-weight: 500;
        color: var(--ink-muted, #6E5D53);
      }
      .fv3-client-meta {
        margin-top: 4px;
        font-size: 13px;
        color: var(--ink-muted, #6E5D53);
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .fv3-source-badge {
        background: #FBF4E4;
        border: 1px solid #DFC48C;
        color: #6B4710;
        font-size: 12.5px;
        font-weight: 600;
        padding: 6px 12px;
        border-radius: 999px;
      }
      .fv3-toast {
        margin-top: 10px;
        background: var(--shubh-bg, #EAF6EE);
        color: var(--shubh-fg, #1E6B3A);
        border: 1px solid #BFE0CA;
        border-radius: 8px;
        padding: 7px 12px;
        font-size: 13px;
      }
      .fv3-top-bar {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 14px;
      }
      .fv3-topic-strip, .fv3-util-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .fv3-topic-btn {
        background: var(--bg-card, #FFFDF9);
        border: 1px solid var(--border-sandal, #E4D7C1);
        color: var(--ink-primary, #2B211C);
        padding: 8px 15px;
        border-radius: 10px;
        font-weight: 600;
        font-size: 14px;
        transition: all 0.15s ease;
      }
      .fv3-topic-btn:hover { border-color: var(--kesari, #D96B16); }
      .fv3-topic-btn.is-active {
        background: var(--kumkum, #7A1E1E);
        border-color: var(--kumkum, #7A1E1E);
        color: #FFFDF9;
      }
      .fv3-util-pill {
        background: var(--bg-subtle, #F3ECE0);
        border: 1px solid var(--border-sandal, #E4D7C1);
        color: var(--ink-primary, #2B211C);
        padding: 7px 12px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 600;
      }
      .fv3-util-pill.is-active {
        background: var(--kesari, #D96B16);
        border-color: var(--kesari, #D96B16);
        color: #FFFDF9;
      }
      .fv3-level-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-bottom: 14px;
        padding: 10px 14px;
        background: var(--bg-card, #FFFDF9);
        border: 1px solid var(--border-sandal, #E4D7C1);
        border-radius: 10px;
      }
      .fv3-level-caption {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--ink-muted, #6E5D53);
      }
      .fv3-level-group { display: flex; flex-wrap: wrap; gap: 6px; }
      .fv3-level-btn {
        background: var(--bg-subtle, #F3ECE0);
        border: 1px solid transparent;
        padding: 6px 13px;
        border-radius: 8px;
        font-size: 13px;
        font-weight: 600;
      }
      .fv3-level-btn.is-active {
        background: #FFF6E5;
        border-color: var(--gold, #C48B28);
        color: var(--kumkum, #7A1E1E);
      }
      .fv3-n7-bar {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
        margin-bottom: 14px;
        padding: 10px 14px;
        background: var(--bg-subtle, #F3ECE0);
        border-radius: 10px;
      }
      .fv3-n7-pills { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .fv3-n7-title { font-size: 12.5px; font-weight: 700; color: var(--ink-muted, #6E5D53); }
      .fv3-rel-pill {
        background: var(--bg-card, #FFFDF9);
        border: 1px solid var(--border-sandal, #E4D7C1);
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 12.5px;
        font-weight: 600;
      }
      .fv3-rel-pill.is-active {
        background: var(--kumkum, #7A1E1E);
        border-color: var(--kumkum, #7A1E1E);
        color: #FFFDF9;
      }
      .fv3-n7-toggle {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12.5px;
        color: var(--ink-muted, #6E5D53);
        cursor: pointer;
      }
      .fv3-card {
        background: var(--bg-card, #FFFDF9);
        border: 1px solid var(--border-sandal, #E4D7C1);
        border-radius: 12px;
        padding: 15px 17px;
        margin-bottom: 14px;
        box-shadow: 0 2px 8px rgba(43, 33, 28, 0.04);
      }
      .fv3-card-head {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
      }
      .fv3-card-head h3, .fv3-rule-title {
        margin: 0;
        font-size: 15.5px;
        color: var(--kumkum, #7A1E1E);
      }
      .fv3-rule-meta { font-size: 12px; color: var(--ink-muted, #6E5D53); margin-top: 2px; }
      .fv3-chip-row { display: flex; flex-wrap: wrap; gap: 6px; }
      .fv3-chip {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
      }
      .fv3-chip-shubh { background: var(--shubh-bg, #EAF6EE); color: var(--shubh-fg, #1E6B3A); }
      .fv3-chip-varjit { background: var(--varjit-bg, #FDECEC); color: var(--varjit-fg, #9E1C1C); }
      .fv3-chip-warn { background: #FFF4E5; color: #9A4A0B; border: 1px solid #F0C999; }
      .fv3-chip-gold { background: #FBF4E4; color: #7C5111; border: 1px solid #E5CC9A; }
      .fv3-chip-neutral { background: var(--bg-subtle, #F3ECE0); color: var(--ink-primary, #2B211C); }
      .fv3-chip-muted { background: #EFECE7; color: #6E5D53; }
      .fv3-verdict-lead { margin: 0; font-size: 14.5px; font-weight: 500; }
      .fv3-muted { color: var(--ink-muted, #6E5D53); font-size: 13px; margin: 4px 0; }
      .fv3-n8-conflict { border-left: 4px solid var(--kesari, #D96B16); }
      .fv3-n8-grid, .fv3-dual-grid, .fv3-n11-two-col {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 12px;
      }
      .fv3-n8-col {
        border-radius: 10px;
        padding: 10px 12px;
        border: 1px solid var(--border-sandal, #E4D7C1);
      }
      .fv3-n8-pro { background: #F4FBF6; border-color: #C7E5D0; }
      .fv3-n8-con { background: #FEF6F6; border-color: #F0C8C8; }
      .fv3-n8-col-title { font-weight: 700; font-size: 13px; margin-bottom: 6px; }
      .fv3-n8-col ul { margin: 0; padding-left: 18px; }
      .fv3-n8-col li { margin-bottom: 6px; font-size: 13px; }
      .fv3-mini-src { display: inline-block; margin-left: 6px; font-size: 11.5px; color: var(--ink-muted, #6E5D53); }
      .fv3-mini-desc { font-size: 12.5px; color: var(--ink-primary, #2B211C); }
      .fv3-n8-foot { margin-top: 10px; font-size: 12.5px; color: #7C5111; background: #FBF4E4; padding: 7px 10px; border-radius: 8px; }
      .fv3-compact-table { width: 100%; border-collapse: collapse; font-size: 13px; }
      .fv3-compact-table th, .fv3-compact-table td {
        text-align: left;
        padding: 6px 8px;
        border-bottom: 1px solid var(--border-sandal, #E4D7C1);
      }
      .fv3-compact-table th { background: var(--bg-subtle, #F3ECE0); font-weight: 700; font-size: 12px; }
      .fv3-n10-rows { display: flex; flex-direction: column; gap: 6px; font-size: 13.5px; }
      .fv3-kv-label { font-weight: 700; color: var(--ink-muted, #6E5D53); }
      .fv3-section-heading { font-size: 14px; font-weight: 700; color: var(--kumkum, #7A1E1E); margin: 8px 0 10px; }
      .fv3-n11-panel { display: flex; flex-direction: column; gap: 8px; font-size: 13.5px; }
      .fv3-n11-row { display: flex; flex-wrap: wrap; gap: 6px; }
      .fv3-n11-key { font-weight: 700; color: var(--ink-muted, #6E5D53); min-width: 175px; }
      .fv3-sanskrit { font-style: italic; color: #5B1414; }
      .fv3-n11-subbox { background: var(--bg-parchment, #FAF6EE); border: 1px solid var(--border-sandal, #E4D7C1); border-radius: 8px; padding: 8px 10px; }
      .fv3-n11-subhead { font-weight: 700; font-size: 12.5px; color: var(--ink-muted, #6E5D53); margin-bottom: 4px; }
      .fv3-mini-list { margin: 0; padding-left: 18px; font-size: 13px; }
      .fv3-guruji-sep-box {
        background: #FFF8EB;
        border: 1px dashed var(--gold, #C48B28);
        border-radius: 8px;
        padding: 9px 12px;
      }
      .fv3-guruji-sep-head { font-size: 12px; font-weight: 700; color: #8A540E; margin-bottom: 3px; }
      .fv3-guruji-sep-body { font-size: 13px; color: var(--ink-primary, #2B211C); }
      .fv3-n12-wrap {
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid var(--border-sandal, #E4D7C1);
      }
      .fv3-n12-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
      .fv3-n12-label { font-size: 12px; font-weight: 700; color: var(--ink-muted, #6E5D53); }
      .fv3-n12-btns { display: flex; flex-wrap: wrap; gap: 6px; }
      .fv3-ov-btn {
        background: var(--bg-subtle, #F3ECE0);
        border: 1px solid var(--border-sandal, #E4D7C1);
        padding: 5px 10px;
        border-radius: 7px;
        font-size: 12.5px;
        font-weight: 600;
      }
      .fv3-ov-btn.is-active {
        background: var(--kumkum, #7A1E1E);
        border-color: var(--kumkum, #7A1E1E);
        color: #FFFDF9;
      }
      .fv3-ov-status { margin-top: 8px; font-size: 12.5px; }
      .fv3-ov-saved-line { margin-top: 4px; }
      .fv3-inline-drawer { margin-top: 10px; padding: 10px; background: var(--bg-parchment, #FAF6EE); border-radius: 8px; border: 1px solid var(--border-sandal, #E4D7C1); }
      .fv3-inline-actions { display: flex; gap: 8px; margin-top: 8px; }
      .fv3-n5-card { border: 1.5px solid var(--gold, #C48B28); background: #FFFDF7; }
      .fv3-field-label { display: block; font-size: 13px; font-weight: 700; margin: 8px 0 4px; color: var(--ink-primary, #2B211C); }
      .fv3-textarea, .fv3-input {
        width: 100%;
        padding: 8px 10px;
        border: 1px solid var(--border-sandal, #E4D7C1);
        border-radius: 8px;
        background: #FFFFFF;
        font-size: 13.5px;
      }
      .fv3-n5-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 12px; }
      .fv3-btn-approve, .fv3-btn-primary {
        background: var(--kumkum, #7A1E1E);
        color: #FFFDF9;
        border: none;
        padding: 8px 16px;
        border-radius: 9px;
        font-weight: 700;
        font-size: 13.5px;
      }
      .fv3-btn-pdf {
        background: var(--shubh-fg, #1E6B3A);
        color: #FFFDF9;
        border: none;
        padding: 8px 16px;
        border-radius: 9px;
        font-weight: 700;
        font-size: 13.5px;
      }
      .fv3-btn-pdf:disabled {
        background: #CFC7BC;
        color: #6E5D53;
        cursor: not-allowed;
        opacity: 0.78;
      }
      .fv3-btn-ghost {
        background: transparent;
        border: 1px solid var(--border-sandal, #E4D7C1);
        padding: 6px 12px;
        border-radius: 8px;
        font-size: 12.5px;
        font-weight: 600;
      }
      .fv3-n5-hint { font-size: 12.5px; color: var(--ink-muted, #6E5D53); }
      .fv3-client-list { margin: 10px 0; padding-left: 20px; font-size: 14px; }
      .fv3-gentle-note { margin-top: 10px; padding: 8px 12px; background: var(--bg-subtle, #F3ECE0); border-radius: 8px; font-size: 13px; color: var(--ink-muted, #6E5D53); }
      .fv3-n14-form { display: grid; grid-template-columns: 1fr 1fr 2fr auto; gap: 8px; margin-top: 12px; }
      .fv3-dup-group { padding: 10px 12px; border: 1px solid var(--border-sandal, #E4D7C1); border-radius: 8px; margin-bottom: 10px; background: var(--bg-parchment, #FAF6EE); }
      .fv3-dup-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
      .fv3-sub-panel { padding: 10px 12px; border: 1px solid var(--border-sandal, #E4D7C1); border-radius: 8px; background: var(--bg-parchment, #FAF6EE); }
    `;
  }

  function ensureStylesInjected(doc) {
    if (!doc || !doc.head) return;
    if (doc.getElementById(STYLE_ELEMENT_ID)) return;
    const styleEl = doc.createElement('style');
    styleEl.id = STYLE_ELEMENT_ID;
    styleEl.textContent = getScopedCss();
    doc.head.appendChild(styleEl);
  }

  function resolveWorkspaceIds(state) {
    const chartId = String(
      (state && state.client && state.client.id) ||
      (state && state.chart && state.chart.id) ||
      'default_chart'
    );
    const clientId = String(
      (state && state.client && (state.client.client_id || state.client.id)) ||
      (state && state.chart && state.chart.id) ||
      'default_client'
    );
    return { clientId, chartId };
  }

  function getWorkspaceApi(state) {
    return (state && state.api) || (globalObj && (globalObj.astroAPI || globalObj.astroApi)) || null;
  }

  function sanitizePdfFileSegment(raw, fallback) {
    const cleaned = String(raw || '')
      .trim()
      .replace(/[\s/\\:*?"<>|]+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
    return cleaned || fallback;
  }

  function buildFallback3PageHtml(state, topicMeta) {
    const clientName = (state.client && (state.client.name || state.client.display_name || state.client.fullName)) ||
      (state.chart && state.chart.name) || 'जातक';
    const fc = state.finalConclusion || {};
    const approvedBy = fc.approvedBy || 'Pt. Ankit Sharma';
    const approvedAt = fc.approvedAt || new Date().toLocaleString('hi-IN');
    return `<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="UTF-8" />
  <title>Tekri Sarkar Jyotish — ${esc(clientName)} (${esc(topicMeta.label)})</title>
  <style>
    body { font-family: "Noto Sans Devanagari", "Segoe UI", sans-serif; color: #2B211C; margin: 28px; line-height: 1.6; }
    h1 { color: #7A1E1E; margin: 0 0 6px; font-size: 20px; }
    .meta { color: #6E5D53; font-size: 13px; margin-bottom: 16px; }
    .box { border: 1px solid #E4D7C1; background: #FFFDF9; border-radius: 10px; padding: 14px 16px; margin-bottom: 14px; }
    .stamp { border: 1px solid #1E6B3A; background: #EAF6EE; color: #1E6B3A; border-radius: 8px; padding: 10px 14px; font-size: 13px; }
  </style>
</head>
<body>
  <h1>श्री जी ज्योतिष केंद्र — प्रमाणित फलादेश रिपोर्ट (TSJ 9.0)</h1>
  <div class="meta">जातक: <strong>${esc(clientName)}</strong> · विषय: <strong>${esc(topicMeta.label)}</strong></div>
  <div class="box">
    <h3>अंतिम स्वीकृत निष्कर्ष</h3>
    <p>${esc(fc.text || '')}</p>
    ${fc.guidance ? `<p><strong>व्यावहारिक मार्गदर्शन:</strong> ${esc(fc.guidance)}</p>` : ''}
  </div>
  <div class="stamp">✓ अंतिम स्वीकृत · स्वीकृतिकर्ता: ${esc(approvedBy)} · समय: ${esc(approvedAt)}</div>
</body>
</html>`;
  }

  async function persistOverride(payload, state) {
    const ids = resolveWorkspaceIds(state);
    const rawNote = (payload && (payload.personalNote || payload.note)) ? String(payload.personalNote || payload.note).trim() : '';
    const storeAction = toStoreOverrideAction(payload && payload.action);
    const safePayload = Object.assign({}, payload, {
      chartId: (payload && payload.chartId) || ids.chartId,
      clientId: (payload && payload.clientId) || ids.clientId,
      action: storeAction,
      uiAction: (payload && payload.action) || '',
      note: rawNote || undefined,
      personalNote: rawNote || undefined
    });
    if (safePayload.action === 'Add Personal Note' && !rawNote) {
      safePayload.action = 'Hold for Review';
    }
    const api = getWorkspaceApi(state);
    if (api && typeof api.saveFaladeshOverride === 'function') {
      try {
        const res = await api.saveFaladeshOverride(safePayload);
        if (res && res.ok === false) {
          state.statusNotice = `ओवरराइड स्थानीय रूप से सहेजा गया (API त्रुटि: ${res.error || 'अमान्य अनुरोध'})`;
          return;
        }
      } catch (err) {
        state.statusNotice = `ओवरराइड स्थानीय रूप से सहेजा गया (API त्रुटि: ${err && err.message ? err.message : 'अज्ञात'})`;
        return;
      }
    }
    if (state.callbacks && typeof state.callbacks.onOverrideSave === 'function') {
      state.callbacks.onOverrideSave(safePayload);
    }
  }

  function renderVerifiedFaladeshPage(container, ctx, opts) {
    if (!container) {
      throw new Error('renderVerifiedFaladeshPage requires a valid DOM container.');
    }
    const doc = container.ownerDocument || (typeof document !== 'undefined' ? document : null);
    ensureStylesInjected(doc);

    const mergedCtx = Object.assign({}, ctx || {}, opts || {});
    const state = createInitialState(mergedCtx);
    state._isFv3State = true;

    let destroyed = false;

    function paint() {
      if (destroyed) return;
      container.innerHTML = renderVerifiedFaladeshHtml(state);
    }

    async function handleTopicSelect(topicId) {
      if (state.conclusionsByTopic && state.activeTopic) {
        state.conclusionsByTopic[state.activeTopic] = Object.assign({}, state.finalConclusion);
      }
      state.activeTopic = getTopicMeta(topicId).id;
      state.activeUtility = null;
      state.statusNotice = '';
      if (!state.evaluationsByTopic[state.activeTopic]) {
        const api = getWorkspaceApi(state);
        const evalFn = api && (typeof api.evaluateVerifiedFaladesh3 === 'function'
          ? api.evaluateVerifiedFaladesh3
          : (typeof api.evaluateFaladeshV3 === 'function' ? api.evaluateFaladeshV3 : null));
        if (evalFn && state.chart) {
          const { clientId, chartId } = resolveWorkspaceIds(state);
          state.loadingTopic = true;
          paint();
          try {
            const res = await evalFn({
              chart: state.chart,
              topic: state.activeTopic,
              clientId,
              chartId,
              activeDasha: state.activeDasha,
              gocharData: state.gochar
            });
            if (res && res.ok === false) {
              state.statusNotice = `इस विषय का डेटा लोड करने में त्रुटि: ${res.error || 'अज्ञात'}`;
            } else if (res) {
              const unpacked = unwrapVf3Envelope({ data: res, topic: state.activeTopic });
              state.evaluationsByTopic[state.activeTopic] = unpacked.evaluation;
              state.evaluation = unpacked.evaluation;
              if (unpacked.planetaryStrength) state.planetaryStrength = unpacked.planetaryStrength;
              if (unpacked.vargaConfirmation) state.vargaConfirmation = unpacked.vargaConfirmation;
              if (unpacked.activeNow) state.activeNow = unpacked.activeNow;
              if (Object.keys(unpacked.overrides).length) state.overrides = Object.assign({}, state.overrides, unpacked.overrides);
              if (unpacked.lifeEvents.length) state.lifeEvents = unpacked.lifeEvents;
              const c = unpacked.conclusion || {};
              const nextConclusion = {
                text: c.text || c.astrologerConclusion || (unpacked.evaluation && unpacked.evaluation.explanation_8_points && unpacked.evaluation.explanation_8_points.p1_conclusion_hi) || '',
                guidance: c.guidance || c.clientAdvice || '',
                approved: Boolean(c.approved),
                approvedAt: c.approvedAt || null,
                approvedBy: c.approvedBy || 'Pt. Ankit Sharma'
              };
              state.finalConclusion = nextConclusion;
              if (state.conclusionsByTopic) state.conclusionsByTopic[state.activeTopic] = Object.assign({}, nextConclusion);
            }
          } catch (_err) {
            state.statusNotice = 'इस विषय का डेटा लोड करने में समस्या आई।';
          } finally {
            state.loadingTopic = false;
          }
        }
      } else {
        state.evaluation = state.evaluationsByTopic[state.activeTopic];
        if (state.conclusionsByTopic && state.conclusionsByTopic[state.activeTopic]) {
          state.finalConclusion = Object.assign({}, state.conclusionsByTopic[state.activeTopic]);
        }
      }
      if (state.callbacks && typeof state.callbacks.onTopicChange === 'function') {
        state.callbacks.onTopicChange(state.activeTopic, state);
      }
      paint();
    }

    async function handleOverrideAction(ruleId, action, extra) {
      const { clientId, chartId } = resolveWorkspaceIds(state);
      const prev = state.overrides[ruleId] || {};
      const next = Object.assign({}, prev, {
        ruleId,
        topic: state.activeTopic,
        chartId,
        clientId,
        action,
        updatedAt: new Date().toISOString()
      }, extra || {});
      state.overrides[ruleId] = next;
      state.statusNotice = `नियम ${ruleId} पर "${(OVERRIDE_ACTIONS.find((a) => a.id === action) || {}).label || action}" सहेजा गया।`;
      await persistOverride(next, state);
      paint();
    }

    async function handleApproveConclusion() {
      const textEl = container.querySelector('[data-fv3-n5-text="1"]');
      const guidEl = container.querySelector('[data-fv3-n5-guidance="1"]');
      if (textEl) state.finalConclusion.text = textEl.value.trim();
      if (guidEl) state.finalConclusion.guidance = guidEl.value.trim();
      if (!state.finalConclusion.text) {
        state.statusNotice = 'कृपया अंतिम स्वीकृति से पहले ज्योतिषी का अंतिम निष्कर्ष लिखें।';
        paint();
        return;
      }
      const { clientId, chartId } = resolveWorkspaceIds(state);
      const approvedBy = state.finalConclusion.approvedBy || 'Pt. Ankit Sharma';
      const evData = getActiveEvaluation(state);
      const p8 = (evData && evData.explanation_8_points) || {};
      const api = getWorkspaceApi(state);

      const savePayload = {
        clientId,
        chartId,
        topic: state.activeTopic,
        aiDraftSummary: p8.p1_conclusion_hi || '',
        astrologerConclusion: state.finalConclusion.text,
        clientAdvice: state.finalConclusion.guidance || '',
        text: state.finalConclusion.text,
        guidance: state.finalConclusion.guidance || ''
      };
      const approveApiPayload = {
        clientId,
        chartId,
        topic: state.activeTopic,
        approvedBy
      };

      let apiErrMsg = '';
      if (api && typeof api.saveFaladeshConclusion === 'function') {
        try {
          const saveRes = await api.saveFaladeshConclusion(savePayload);
          if (saveRes && saveRes.ok === false) {
            apiErrMsg = saveRes.error || 'saveConclusion error';
          }
        } catch (err) {
          apiErrMsg = err && err.message ? err.message : 'saveConclusion error';
        }
      }
      if (api && typeof api.approveFaladeshConclusion === 'function') {
        try {
          const appRes = await api.approveFaladeshConclusion(approveApiPayload);
          if (appRes && appRes.ok === false) {
            apiErrMsg = appRes.error || 'approveConclusion error';
          }
        } catch (err) {
          apiErrMsg = err && err.message ? err.message : 'approveConclusion error';
        }
      }

      state.finalConclusion.approved = true;
      state.finalConclusion.approvedBy = approvedBy;
      state.finalConclusion.approvedAt = new Date().toLocaleString('hi-IN');
      if (state.conclusionsByTopic && state.activeTopic) {
        state.conclusionsByTopic[state.activeTopic] = Object.assign({}, state.finalConclusion);
      }
      state.statusNotice = apiErrMsg
        ? `अंतिम निष्कर्ष स्थानीय रूप से स्वीकृत हुआ (API सूचना: ${apiErrMsg})`
        : 'अंतिम निष्कर्ष स्वीकृत (Approved) हुआ — अब 3-पेज क्लाइंट PDF प्रिंट किया जा सकता है।';

      const callbackPayload = {
        type: 'final_conclusion_approval',
        clientId,
        chartId,
        topic: state.activeTopic,
        approvedBy,
        conclusion: Object.assign({}, state.finalConclusion)
      };
      if (state.callbacks && typeof state.callbacks.onApprove === 'function') {
        state.callbacks.onApprove(callbackPayload);
      }
      paint();
    }

    async function handlePrintPdf() {
      if (!state.finalConclusion.approved) return;
      const { clientId, chartId } = resolveWorkspaceIds(state);
      const topicMeta = getTopicMeta(state.activeTopic);
      const editedSingleFaladesh = (
        globalObj &&
        globalObj.TsjSingleFaladeshUi &&
        typeof globalObj.TsjSingleFaladeshUi.getEditedFaladeshForChart === 'function'
      )
        ? globalObj.TsjSingleFaladeshUi.getEditedFaladeshForChart(chartId)
        : null;

      const activeEval = getActiveEvaluation(state);
      const pdfPayload = {
        clientId,
        chartId,
        topic: state.activeTopic,
        client: state.client,
        chart: state.chart,
        activeDasha: state.activeDasha,
        gochar: state.gochar,
        faladesh: activeEval,
        evaluation: activeEval,
        vargaConfirmation: state.vargaConfirmation,
        planetaryStrength: state.planetaryStrength,
        conclusion: state.finalConclusion,
        practicalAdvice: state.finalConclusion && state.finalConclusion.guidance ? [state.finalConclusion.guidance] : undefined,
        overrides: state.overrides,
        editedFaladesh: editedSingleFaladesh,
        settings: state.settings || (globalObj && globalObj.__tsjSettings) || null,
        pages: 3
      };

      if (state.callbacks && typeof state.callbacks.onPrintPdf === 'function') {
        state.callbacks.onPrintPdf(pdfPayload);
        state.statusNotice = '3-पेज क्लाइंट PDF प्रिंट अनुरोध भेजा गया।';
        paint();
        return;
      }

      const api = getWorkspaceApi(state);
      const pdfBuilder = state.pdfBuilder || (globalObj && globalObj.Faladesh3PagePdf) || null;
      const buildFn = pdfBuilder && (
        typeof pdfBuilder.build3PageClientPdfHtml === 'function'
          ? pdfBuilder.build3PageClientPdfHtml
          : (typeof pdfBuilder.buildApproved3PageClientPdfHtml === 'function'
              ? pdfBuilder.buildApproved3PageClientPdfHtml
              : null)
      );

      let html = '';
      let defaultFileName = '';
      if (buildFn) {
        try {
          const built = buildFn(pdfPayload);
          if (typeof built === 'string') {
            html = built;
          } else if (built && typeof built === 'object') {
            html = built.html || '';
            defaultFileName = built.defaultFileName || built.filename || '';
          }
        } catch (_err) {
          html = '';
        }
      }
      if (!html) {
        html = buildFallback3PageHtml(state, topicMeta);
      }
      if (!defaultFileName) {
        const clientLabel = (state.client && (state.client.name || state.client.display_name || state.client.fullName)) ||
          (state.chart && state.chart.name) || 'Client';
        const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        defaultFileName = `TSJ90_Faladesh_${sanitizePdfFileSegment(clientLabel, 'Client')}_${topicMeta.id}_${stamp}.pdf`;
      }

      if (api && typeof api.generateReportPdf === 'function') {
        try {
          await api.generateReportPdf({ html, defaultFileName });
          state.statusNotice = `3-पेज क्लाइंट PDF तैयार किया गया (${defaultFileName})।`;
        } catch (err) {
          state.statusNotice = `PDF बनाने में त्रुटि: ${err && err.message ? err.message : 'अज्ञात'}`;
        }
      } else if (globalObj && typeof globalObj.print === 'function') {
        globalObj.print();
        state.statusNotice = '3-पेज क्लाइंट PDF प्रिंट अनुरोध भेजा गया।';
      } else {
        state.statusNotice = '3-पेज क्लाइंट PDF HTML तैयार है।';
      }
      paint();
    }

    function onContainerClick(ev) {
      const target = ev.target && ev.target.closest ? ev.target.closest('[data-fv3-topic], [data-fv3-utility], [data-fv3-close-utility], [data-fv3-level], [data-fv3-rel], [data-fv3-ov-action], [data-fv3-save-edit], [data-fv3-save-note], [data-fv3-close-drawer], [data-fv3-approve], [data-fv3-print-pdf], [data-fv3-add-event], [data-fv3-dup-action]') : null;
      if (!target) return;

      if (target.hasAttribute('data-fv3-topic')) {
        handleTopicSelect(target.getAttribute('data-fv3-topic'));
        return;
      }
      if (target.hasAttribute('data-fv3-utility')) {
        const u = target.getAttribute('data-fv3-utility');
        state.activeUtility = state.activeUtility === u ? null : u;
        paint();
        return;
      }
      if (target.hasAttribute('data-fv3-close-utility')) {
        state.activeUtility = null;
        paint();
        return;
      }
      if (target.hasAttribute('data-fv3-level')) {
        state.activeLevel = target.getAttribute('data-fv3-level');
        paint();
        return;
      }
      if (target.hasAttribute('data-fv3-rel')) {
        state.relevanceFilter = target.getAttribute('data-fv3-rel');
        paint();
        return;
      }
      if (target.hasAttribute('data-fv3-ov-action')) {
        const action = target.getAttribute('data-fv3-ov-action');
        const ruleId = target.getAttribute('data-fv3-rule-id');
        if (action === 'edit') {
          state.openEditorRuleId = state.openEditorRuleId === ruleId ? null : ruleId;
          state.openNoteRuleId = null;
          paint();
          return;
        }
        if (action === 'note') {
          state.openNoteRuleId = state.openNoteRuleId === ruleId ? null : ruleId;
          state.openEditorRuleId = null;
          paint();
          return;
        }
        handleOverrideAction(ruleId, action);
        return;
      }
      const findByAttrValue = (attr, val) => {
        const nodes = container.querySelectorAll(`[${attr}]`);
        for (let i = 0; i < nodes.length; i += 1) {
          if (nodes[i].getAttribute(attr) === val) return nodes[i];
        }
        return null;
      };
      if (target.hasAttribute('data-fv3-save-edit')) {
        const ruleId = target.getAttribute('data-fv3-save-edit');
        const inputEl = findByAttrValue('data-fv3-edit-input', ruleId);
        const editedText = inputEl ? inputEl.value.trim() : '';
        if (!editedText) {
          state.statusNotice = 'कृपया संपादित पाठ लिखकर सहेजें।';
          paint();
          return;
        }
        state.openEditorRuleId = null;
        handleOverrideAction(ruleId, 'edit', { editedText });
        return;
      }
      if (target.hasAttribute('data-fv3-save-note')) {
        const ruleId = target.getAttribute('data-fv3-save-note');
        const inputEl = findByAttrValue('data-fv3-note-input', ruleId);
        const note = inputEl ? inputEl.value.trim() : '';
        if (!note) {
          state.statusNotice = 'कृपया ज्योतिषी नोट लिखकर सहेजें।';
          paint();
          return;
        }
        state.openNoteRuleId = null;
        handleOverrideAction(ruleId, 'note', { note, personalNote: note });
        return;
      }
      if (target.hasAttribute('data-fv3-close-drawer')) {
        state.openEditorRuleId = null;
        state.openNoteRuleId = null;
        paint();
        return;
      }
      if (target.hasAttribute('data-fv3-approve')) {
        handleApproveConclusion();
        return;
      }
      if (target.hasAttribute('data-fv3-print-pdf')) {
        handlePrintPdf();
        return;
      }
      if (target.hasAttribute('data-fv3-add-event')) {
        const catEl = container.querySelector('[data-fv3-event-category="1"]');
        const dateEl = container.querySelector('[data-fv3-event-date="1"]');
        const titleEl = container.querySelector('[data-fv3-event-title="1"]');
        const evTitle = titleEl ? titleEl.value.trim() : '';
        if (!evTitle) {
          state.statusNotice = 'कृपया जीवन घटना का विवरण लिखें।';
          paint();
          return;
        }
        const evDate = (dateEl && dateEl.value.trim()) || new Date().toISOString().slice(0, 10);
        const evCategory = (catEl && catEl.value) || 'other';
        const dashaNote = state.activeDasha
          ? [state.activeDasha.md || state.activeDasha.mahadasha, state.activeDasha.ad || state.activeDasha.antardasha].filter(Boolean).join('/')
          : '';
        const { clientId: evClientId, chartId: evChartId } = resolveWorkspaceIds(state);
        const newEvent = {
          clientId: evClientId,
          chartId: evChartId,
          category: evCategory,
          date: evDate,
          title: evTitle,
          description: evTitle,
          dasha: dashaNote || 'Unavailable',
          dashaGocharNote: dashaNote,
          status: 'दर्ज'
        };
        const api = getWorkspaceApi(state);
        if (api && typeof api.addFaladeshLifeEvent === 'function') {
          Promise.resolve(api.addFaladeshLifeEvent({
            clientId: evClientId,
            chartId: evChartId,
            category: evCategory,
            date: evDate,
            description: evTitle,
            dashaGocharNote: dashaNote
          })).then((saved) => {
            if (saved && saved.ok === false) {
              state.statusNotice = `जीवन घटना स्थानीय रूप से जोड़ी गई (API त्रुटि: ${saved.error || 'अज्ञात'})`;
            } else {
              if (saved && saved.eventId) newEvent.eventId = saved.eventId;
              state.statusNotice = `जीवन घटना "${evTitle}" सहेजी गई।`;
            }
            paint();
          }).catch((err) => {
            state.statusNotice = `जीवन घटना स्थानीय रूप से जोड़ी गई (API त्रुटि: ${err && err.message ? err.message : 'अज्ञात'})`;
            paint();
          });
        } else {
          state.statusNotice = `जीवन घटना "${evTitle}" जोड़ी गई।`;
        }
        state.lifeEvents.push(newEvent);
        if (state.callbacks && typeof state.callbacks.onAddLifeEvent === 'function') {
          state.callbacks.onAddLifeEvent(newEvent);
        }
        paint();
        return;
      }
      if (target.hasAttribute('data-fv3-dup-action')) {
        const dupId = target.getAttribute('data-fv3-dup-id');
        const dupAction = target.getAttribute('data-fv3-dup-action');
        const grp = state.duplicateGroups.find((g, idx) => (g.id || `DUP_${idx + 1}`) === dupId);
        if (grp) grp.status = dupAction === 'merge' ? 'मर्ज किया गया' : 'अलग रखा गया';
        const { clientId: dupClientId, chartId: dupChartId } = resolveWorkspaceIds(state);
        persistOverride({
          type: 'duplicate_review',
          clientId: dupClientId,
          chartId: dupChartId,
          ruleId: dupId,
          duplicateGroupId: dupId,
          action: dupAction === 'merge' ? 'accept' : 'hold',
          note: `duplicate_review:${dupAction}`
        }, state);
        state.statusNotice = `डुप्लिकेट समूह ${dupId} की समीक्षा सहेजी गई।`;
        paint();
      }
    }

    function onContainerChange(ev) {
      const target = ev.target;
      if (!target) return;
      if (target.hasAttribute('data-fv3-toggle-hidden')) {
        state.showNotRelevantPending = Boolean(target.checked);
        paint();
      }
    }

    function onContainerInput(ev) {
      const target = ev.target;
      if (!target) return;
      if (target.hasAttribute('data-fv3-n5-text')) {
        state.finalConclusion.text = target.value;
        if (state.finalConclusion.approved) {
          state.finalConclusion.approved = false;
          if (state.conclusionsByTopic && state.activeTopic) {
            state.conclusionsByTopic[state.activeTopic] = Object.assign({}, state.finalConclusion);
          }
          const pdfBtn = container.querySelector('[data-fv3-print-pdf="1"]');
          if (pdfBtn) {
            pdfBtn.disabled = true;
            pdfBtn.setAttribute('aria-disabled', 'true');
          }
          const badge = container.querySelector('[data-fv3-approval-badge="1"]');
          if (badge) {
            badge.textContent = 'अस्वीकृत / ड्राफ्ट (Approval Pending)';
            badge.className = 'fv3-chip fv3-chip-warn';
          }
        }
      } else if (target.hasAttribute('data-fv3-n5-guidance')) {
        state.finalConclusion.guidance = target.value;
      }
    }

    if (container._fv3Cleanup) {
      container._fv3Cleanup();
    }
    container.addEventListener('click', onContainerClick);
    container.addEventListener('change', onContainerChange);
    container.addEventListener('input', onContainerInput);
    function cleanupFv3() {
      destroyed = true;
      container.removeEventListener('click', onContainerClick);
      container.removeEventListener('change', onContainerChange);
      container.removeEventListener('input', onContainerInput);
      if (container._fv3Cleanup === cleanupFv3) {
        container._fv3Cleanup = null;
      }
    }
    container._fv3Cleanup = cleanupFv3;

    paint();

    return {
      getState: () => state,
      rerender: paint,
      setTopic: handleTopicSelect,
      destroy: container._fv3Cleanup
    };
  }

  return {
    ACTIVE_SOURCES_BADGE,
    TOPICS,
    LEVELS,
    OVERRIDE_ACTIONS,
    createInitialState,
    renderVerifiedFaladeshHtml,
    renderVerifiedFaladeshPage
  };
});
