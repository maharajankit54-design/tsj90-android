(function (global) {
  'use strict';

  /**
   * Astro Ankit Jyotish — Advanced Question-Based Consultation Cockpit UI
   * Attached to window.QuestionCockpitView
   *
   * Panels (Sattvic Gurukul styling):
   *  1. Question Entry box + 20-Category quick-pick chips + Sutra Search & A/B/C/D filter
   *  2. 5-State Sutra Results tabs (FULL_MATCH, PARTIAL_MATCH, CONFLICTING_INDICATIONS, INSUFFICIENT_DATA, NO_MATCH)
   *     with real Chart Proof chips & A/B/C/D executable status badges on every sutra
   *  3. Side-by-Side Conflicting Indications comparison card (Supporting vs Opposing)
   *  4. Hybrid AI Analysis Draft box (Offline Retrieval + Online AI with Redaction Preview modal/panel)
   *  5. Astrologer Final Findings & Interactive Remedy Selector + Approval Checkbox
   *     ("मैं स्वयं इस अंतिम फलादेश को स्वीकृत करता हूँ") + Save to Casebook + Generate Approved PDF
   */

  const CATEGORIES_20 = [
    { id: 'marriage_delay',     hi: 'विवाह व विलंब',         icon: '💍', domain: 'marriage' },
    { id: 'love_relationship',  hi: 'प्रेम व संबंध',          icon: '♡',  domain: 'marriage' },
    { id: 'marital_harmony',    hi: 'दांपत्य व तनाव',         icon: '⚖',  domain: 'marriage' },
    { id: 'progeny',            hi: 'संतान सुख',             icon: '👶', domain: 'family' },
    { id: 'career_growth',      hi: 'करियर व पदोन्नति',       icon: '💼', domain: 'career' },
    { id: 'govt_job',           hi: 'सरकारी नौकरी',           icon: '🏛', domain: 'career' },
    { id: 'business',           hi: 'व्यापार व साझेदारी',     icon: '📈', domain: 'career' },
    { id: 'wealth_savings',     hi: 'धन व बचत',              icon: '🪙', domain: 'wealth' },
    { id: 'debt_finance',       hi: 'कर्ज व आर्थिक संकट',     icon: '📉', domain: 'wealth' },
    { id: 'property_vehicle',   hi: 'संपत्ति व वाहन',         icon: '🏠', domain: 'wealth' },
    { id: 'education',          hi: 'शिक्षा व प्रतियोगिता',   icon: '📚', domain: 'education' },
    { id: 'foreign_settlement', hi: 'विदेश यात्रा व बसना',    icon: '✈',  domain: 'education' },
    { id: 'health_disease',     hi: 'स्वास्थ्य व रोग',       icon: '🩺', domain: 'health' },
    { id: 'mental_peace',       hi: 'मानसिक तनाव व निद्रा',   icon: '🧘', domain: 'health' },
    { id: 'family_parents',     hi: 'माता-पिता व परिवार',     icon: '👪', domain: 'family' },
    { id: 'legal_enemies',      hi: 'न्यायालय व शत्रु',       icon: '⚔',  domain: 'legal' },
    { id: 'speculation_invest', hi: 'शेयर बाजार व निवेश',     icon: '📊', domain: 'wealth' },
    { id: 'spirituality',       hi: 'आध्यात्म व साधना',       icon: 'ॐ',  domain: 'remedy' },
    { id: 'dosha_shanti',       hi: 'दोष व शांति',            icon: '🪔', domain: 'remedy' },
    { id: 'timing_dasha',       hi: 'वार्षिक गोचर व दशा',     icon: '◷',  domain: 'general' }
  ];

  const FIVE_STATES = [
    { id: 'FULL_MATCH',              hi: 'पूर्ण मेल',        en: 'FULL_MATCH',              tone: 'shubh' },
    { id: 'PARTIAL_MATCH',           hi: 'आंशिक मेल',        en: 'PARTIAL_MATCH',           tone: 'gold' },
    { id: 'CONFLICTING_INDICATIONS', hi: 'विरोधाभासी संकेत', en: 'CONFLICTING_INDICATIONS', tone: 'kesari' },
    { id: 'INSUFFICIENT_DATA',       hi: 'अपर्याप्त डेटा',    en: 'INSUFFICIENT_DATA',       tone: 'blue' },
    { id: 'NO_MATCH',                hi: 'लागू नहीं',        en: 'NO_MATCH',                tone: 'muted' }
  ];

  const EXEC_STATUS_META = {
    A: { code: 'A', label: 'A · पूर्ण सत्यापित',   desc: '100% गणना-सत्यापित सूत्र',        bg: '#EAF6EE', fg: '#1E6B3A', bd: '#B7DEC5' },
    B: { code: 'B', label: 'B · आंशिक गणना',       desc: 'अंशतः स्वचालित सत्यापित',        bg: '#FEF6E4', fg: '#9C6A14', bd: '#E8CF96' },
    C: { code: 'C', label: 'C · संदर्भ-आधारित',    desc: 'जातक-संदर्भ व प्रश्न पर निर्भर',  bg: '#EBF3FB', fg: '#2C5282', bd: '#BDD4EC' },
    D: { code: 'D', label: 'D · शास्त्रीय संदर्भ',  desc: 'ज्योतिषी विवेक हेतु शास्त्रीय मत', bg: '#F3ECE0', fg: '#6E5D53', bd: '#E4D7C1' }
  };

  const DEFAULT_SATTVIC_REMEDIES = [
    { id: 'rem_gayatri',  group: 'मंत्र जप',     text: 'प्रातः सूर्योदय के समय 27 या 108 बार गायत्री मंत्र का शांत चित्त से जप करें।' },
    { id: 'rem_surya',    group: 'दैनिक आचार',   text: 'तांबे के पात्र से उगते सूर्य को जल अर्पित करें एवं पिता/वरिष्ठों का सम्मान रखें।' },
    { id: 'rem_shani',    group: 'दान-पुण्य',    text: 'शनिवार को पीपल के नीचे सरसों के तेल का दीपक जलाएं व श्रमजीवी वर्ग की सहायता करें।' },
    { id: 'rem_guru',     group: 'व्रत व संकल्प', text: 'गुरुवार को चने की दाल व पीले फल का दान करें तथा गुरु/शिक्षक का आशीर्वाद लें।' },
    { id: 'rem_shukra',   group: 'दांपत्य शांति', text: 'शुक्रवार को घर में स्वच्छता, सुगंध एवं परिवार के साथ सौम्य संवाद का नियम बनाएं।' },
    { id: 'rem_chandra',  group: 'मानसिक शांति', text: 'सोमवार को शिवलिंग पर जल अभिषेक करें और रात्रि में 10 मिनट प्राणायाम का अभ्यास करें।' },
    { id: 'rem_mangal',   group: 'संकल्प व ऊर्जा', text: 'मंगलवार को हनुमान चालीसा पाठ करें एवं क्रोध व जल्दबाज़ी के निर्णयों से बचें।' },
    { id: 'rem_budh',     group: 'वाणी व व्यापार', text: 'बुधवार को गौ-सेवा (हरा चारा) करें तथा लेन-देन व अनुबंध लिखित रूप में रखें।' }
  ];

  const APPROVAL_LABEL_HI = 'मैं स्वयं इस अंतिम फलादेश को स्वीकृत करता हूँ';

  const cockpitBoundMap = new WeakMap();

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeExecStatus(sutra) {
    const raw = String(
      sutra?.executableStatus || sutra?.executable_status || sutra?.execStatus || sutra?.statusCode || ''
    ).trim().toUpperCase();
    if (['A', 'B', 'C', 'D'].includes(raw)) return raw;
    if (sutra?.autoVerified || sutra?.matchState === 'FULL_MATCH') return 'A';
    if (sutra?.matchState === 'PARTIAL_MATCH' || sutra?.matchState === 'CONFLICTING_INDICATIONS') return 'B';
    if (sutra?.matchState === 'INSUFFICIENT_DATA') return 'C';
    return 'D';
  }

  function normalizeMatchState(sutra) {
    const raw = String(sutra?.matchState || sutra?.match_state || sutra?.state || '').trim().toUpperCase();
    if (FIVE_STATES.some((s) => s.id === raw)) return raw;
    if (sutra?.conflicting || sutra?.isConflict) return 'CONFLICTING_INDICATIONS';
    if (sutra?.insufficientData || sutra?.missingData) return 'INSUFFICIENT_DATA';
    if (sutra?.matched === true || (typeof sutra?.score === 'number' && sutra.score >= 0.75)) return 'FULL_MATCH';
    if (typeof sutra?.score === 'number' && sutra.score >= 0.35) return 'PARTIAL_MATCH';
    if (sutra?.matched === false) return 'NO_MATCH';
    return 'PARTIAL_MATCH';
  }

  /**
   * Build real Chart Proof chips for a sutra using explicit proof arrays or live natal chart data.
   */
  function extractChartProofChips(sutra, chart) {
    if (Array.isArray(sutra?.chartProof) && sutra.chartProof.length) {
      return sutra.chartProof.map((p) => (typeof p === 'string' ? p : (p.label || p.text || ''))).filter(Boolean);
    }
    if (Array.isArray(sutra?.proofChips) && sutra.proofChips.length) {
      return sutra.proofChips.filter(Boolean);
    }
    if (Array.isArray(sutra?.matchedFacts) && sutra.matchedFacts.length) {
      return sutra.matchedFacts.slice(0, 5);
    }

    const chips = [];
    if (chart?.lagna?.signHi) {
      chips.push(`लग्न: ${chart.lagna.signHi}`);
    }
    if (sutra?.planet && chart?.planets?.[sutra.planet]) {
      const p = chart.planets[sutra.planet];
      chips.push(`${p.nameHi || sutra.planet}: ${p.signHi || ''} (भाव ${p.house || '—'})`);
    }
    if (sutra?.house) {
      chips.push(`भाव ${sutra.house}`);
    }
    if (chart?.planets?.Mo?.signHi) {
      chips.push(`चन्द्र: ${chart.planets.Mo.signHi}${chart.planets.Mo.nakshatraHi ? ` (${chart.planets.Mo.nakshatraHi})` : ''}`);
    }
    if (sutra?.varga) {
      chips.push(`वर्ग: ${sutra.varga}`);
    }
    return chips.slice(0, 4);
  }

  /**
   * Normalize incoming brainData / sutras into the 5-State structure.
   */
  function classifySutrasIntoFiveStates(data, chart) {
    const rawList = [];
    if (Array.isArray(data)) {
      rawList.push(...data);
    } else if (data && typeof data === 'object') {
      if (Array.isArray(data.sutras)) rawList.push(...data.sutras);
      if (Array.isArray(data.matchedRules)) {
        data.matchedRules.forEach((r) => rawList.push({ ...r, matchState: r.matchState || 'FULL_MATCH' }));
      }
      if (Array.isArray(data.partialRules)) {
        data.partialRules.forEach((r) => rawList.push({ ...r, matchState: r.matchState || 'PARTIAL_MATCH' }));
      }
      if (Array.isArray(data.conflictingRules)) {
        data.conflictingRules.forEach((r) => rawList.push({ ...r, matchState: 'CONFLICTING_INDICATIONS' }));
      }
      if (Array.isArray(data.insufficientRules)) {
        data.insufficientRules.forEach((r) => rawList.push({ ...r, matchState: 'INSUFFICIENT_DATA' }));
      }
      if (Array.isArray(data.unmatchedRules)) {
        data.unmatchedRules.forEach((r) => rawList.push({ ...r, matchState: 'NO_MATCH' }));
      }
      if (Array.isArray(data.bphsMatches)) {
        data.bphsMatches.forEach((r) => rawList.push({ ...r, matchState: r.matchState || 'FULL_MATCH' }));
      }
    }

    const buckets = {
      FULL_MATCH: [],
      PARTIAL_MATCH: [],
      CONFLICTING_INDICATIONS: [],
      INSUFFICIENT_DATA: [],
      NO_MATCH: []
    };

    rawList.forEach((item, idx) => {
      const state = normalizeMatchState(item);
      const execStatus = normalizeExecStatus(item);
      const normalized = {
        id: item.id || `sutra_${idx + 1}`,
        titleHi: item.titleHi || item.title_hi || item.title || `सूत्र #${idx + 1}`,
        bookNameHi: item.bookNameHi || item.source || item.book || 'बृहत् पाराशर होरा शास्त्र',
        sanskritRef: item.sanskritRef || item.shlokaRef || item.reference || '',
        predictionHi: item.predictionHi || item.prediction_hi || item.resultHi || item.description || '',
        remedyHi: item.remedyHi || item.remedy_hi || '',
        category: item.category || 'general',
        polarity: item.polarity || (item.isPositive ? 'supporting' : (item.isNegative ? 'opposing' : 'neutral')),
        matchState: state,
        execStatus,
        chartProof: extractChartProofChips(item, chart),
        missingReason: item.missingReason || item.insufficientReason || ''
      };
      buckets[state].push(normalized);
    });

    return buckets;
  }

  /**
   * Build privacy-redacted payload preview for Online AI mode (strips PII).
   */
  function buildRedactedAiPayload(rec, chart, uiState, buckets) {
    const rawName = rec?.display_name || rec?.name || '';
    const rawPhone = rec?.phone || '';
    const rawEmail = rec?.email || '';
    const rawPlace = rec?.place_name || '';

    const redactedItems = [];
    if (rawName) redactedItems.push({ field: 'जातक का नाम', original: rawName, masked: '[जातक_A]' });
    if (rawPhone) redactedItems.push({ field: 'मोबाइल नंबर', original: rawPhone, masked: '[REDACTED_PHONE]' });
    if (rawEmail) redactedItems.push({ field: 'ईमेल', original: rawEmail, masked: '[REDACTED_EMAIL]' });
    if (rawPlace) redactedItems.push({ field: 'जन्म स्थान', original: rawPlace, masked: '[REDACTED_CITY · अक्षांश/देशांतर केवल गणना हेतु]' });

    let safeQuestion = String(uiState?.question || '').trim();
    if (rawName && safeQuestion) {
      safeQuestion = safeQuestion.split(rawName).join('[जातक]');
    }
    safeQuestion = safeQuestion
      .replace(/\b\d{10}\b/g, '[REDACTED_PHONE]')
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]');

    const planetSummary = chart?.planets
      ? Object.entries(chart.planets).map(([code, p]) => `${code}:${p.signHi || p.signNum}(H${p.house || '?'})`).join(', ')
      : 'उपलब्ध नहीं';

    const topFull = (buckets?.FULL_MATCH || []).slice(0, 6).map((s) => `- [${s.execStatus}] ${s.titleHi}: ${s.predictionHi}`);
    const topConflict = (buckets?.CONFLICTING_INDICATIONS || []).slice(0, 4).map((s) => `- [विरोधाभास] ${s.titleHi}: ${s.predictionHi}`);

    const payloadText = [
      '=== गोपनीयता-संरक्षित ज्योतिष सारांश (PII Redacted) ===',
      `जातक संदर्भ: [जातक_A] | लग्न: ${chart?.lagna?.signHi || '—'} | चन्द्र राशि: ${chart?.planets?.Mo?.signHi || '—'}`,
      `ग्रह स्थिति (D1): ${planetSummary}`,
      `चयनित विषय: ${(uiState?.selectedCategories || []).join(', ') || 'सामान्य'}`,
      `जातक का प्रश्न: ${safeQuestion || '(प्रश्न दर्ज नहीं)'}`,
      'सत्यापित सूत्र (FULL_MATCH):',
      topFull.length ? topFull.join('\n') : '- कोई पूर्ण मेल सूत्र चयनित नहीं',
      ...(topConflict.length ? ['विरोधाभासी संकेत (CONFLICTING):', topConflict.join('\n')] : [])
    ].join('\n');

    return { redactedItems, payloadText };
  }

  /**
   * Generate structured offline consultation draft strictly from local matched sutras.
   */
  function generateOfflineSynthesis(rec, chart, uiState, buckets) {
    const q = String(uiState?.question || '').trim();
    const full = buckets?.FULL_MATCH || [];
    const partial = buckets?.PARTIAL_MATCH || [];
    const conflict = buckets?.CONFLICTING_INDICATIONS || [];

    const lines = [];
    lines.push(`ॐ श्री गणेशाय नमः — ऑफलाइन शास्त्रीय सूत्र सार`);
    if (q) lines.push(`प्रश्न: ${q}`);
    lines.push(`कुंडली आधार: लग्न ${chart?.lagna?.signHi || '—'}, चन्द्र राशि ${chart?.planets?.Mo?.signHi || '—'} (${chart?.planets?.Mo?.nakshatraHi || '—'})।`);
    lines.push('');

    if (full.length) {
      lines.push('1. प्रमुख सत्यापित संकेत (पूर्ण मेल):');
      full.slice(0, 5).forEach((s, i) => {
        lines.push(`   ${i + 1}) ${s.titleHi} [${s.bookNameHi}]: ${s.predictionHi}`);
      });
    } else {
      lines.push('1. प्रमुख सत्यापित संकेत: वर्तमान फ़िल्टर में कोई पूर्ण मेल सूत्र नहीं मिला।');
    }

    if (partial.length) {
      lines.push('');
      lines.push('2. सहायक / आंशिक संकेत:');
      partial.slice(0, 3).forEach((s, i) => {
        lines.push(`   ${i + 1}) ${s.titleHi}: ${s.predictionHi}`);
      });
    }

    if (conflict.length) {
      lines.push('');
      lines.push('3. विरोधाभासी योग (ज्योतिषी समन्वय आवश्यक):');
      conflict.slice(0, 3).forEach((s, i) => {
        lines.push(`   ${i + 1}) ${s.titleHi}: ${s.predictionHi}`);
      });
    }

    lines.push('');
    lines.push('नोट: यह ऑफलाइन सूत्र-आधारित प्रारंभिक ड्राफ्ट है। कृपया दशा व गोचर के साथ समन्वय कर अंतिम फलादेश स्वीकृत करें।');
    return lines.join('\n');
  }

  function renderCockpitScopedStyles() {
    return `
      <style data-qc-styles="1">
        .qc-shell { display: flex; flex-direction: column; gap: 16px; }
        .qc-card {
          background: var(--bg-card, #FFFDF9);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 14px; padding: 16px;
          box-shadow: 0 4px 16px rgba(43, 33, 28, 0.05);
        }
        .qc-head {
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 10px; flex-wrap: wrap; padding-bottom: 10px;
          border-bottom: 1px solid var(--border-sandal, #E4D7C1); margin-bottom: 12px;
        }
        .qc-head h2 { margin: 0; font-size: 16px; color: var(--kumkum, #7A1E1E); font-weight: 700; }
        .qc-head p { margin: 2px 0 0; font-size: 12px; color: var(--ink-muted, #6E5D53); }
        .qc-textarea {
          width: 100%; min-height: 76px; resize: vertical;
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1); border-radius: 10px;
          padding: 10px 12px; font-size: 13.5px; color: var(--ink-primary, #2B211C);
        }
        .qc-textarea:focus { outline: none; border-color: var(--kumkum, #7A1E1E); background: #FFFDF9; }
        .qc-cat-grid {
          display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 12px;
        }
        .qc-cat-chip {
          border: 1px solid var(--border-sandal, #E4D7C1);
          background: var(--bg-parchment, #FAF6EE); color: var(--ink-primary, #2B211C);
          border-radius: 999px; padding: 5px 11px; font-size: 12px; font-weight: 600;
          display: inline-flex; align-items: center; gap: 5px;
          transition: all 0.14s ease;
        }
        .qc-cat-chip:hover { border-color: var(--gold, #C48B28); background: var(--bg-subtle, #F3ECE0); }
        .qc-cat-chip.active {
          background: var(--kumkum, #7A1E1E); color: #FFFDF9; border-color: var(--kumkum-dark, #5B1414);
        }
        .qc-toolbar {
          display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: space-between;
        }
        .qc-search-input {
          flex: 1; min-width: 220px;
          background: var(--bg-parchment, #FAF6EE); border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 9px; padding: 7px 12px; font-size: 13px;
        }
        .qc-btn {
          border: 1px solid var(--border-sandal, #E4D7C1);
          background: var(--bg-card, #FFFDF9); color: var(--ink-primary, #2B211C);
          border-radius: 9px; padding: 7px 13px; font-size: 12.5px; font-weight: 600;
          display: inline-flex; align-items: center; gap: 6px;
        }
        .qc-btn:hover:not(:disabled) { background: var(--bg-subtle, #F3ECE0); border-color: var(--gold, #C48B28); }
        .qc-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .qc-btn-primary { background: var(--kumkum, #7A1E1E); color: #FFFDF9; border-color: var(--kumkum-dark, #5B1414); }
        .qc-btn-primary:hover:not(:disabled) { background: var(--kumkum-dark, #5B1414); color: #FFFDF9; }
        .qc-btn-kesari { background: var(--kesari, #D96B16); color: #FFFDF9; border-color: #B45309; }
        .qc-btn-kesari:hover:not(:disabled) { background: #B45309; color: #FFFDF9; }
        .qc-btn-shubh { background: var(--shubh-fg, #1E6B3A); color: #FFFDF9; border-color: #14532D; }
        .qc-btn-shubh:hover:not(:disabled) { background: #14532D; color: #FFFDF9; }
        .qc-tabs {
          display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px;
        }
        .qc-tab-btn {
          border: 1px solid var(--border-sandal, #E4D7C1);
          background: var(--bg-parchment, #FAF6EE); color: var(--ink-primary, #2B211C);
          border-radius: 10px; padding: 7px 12px; font-size: 12px; font-weight: 700;
          display: inline-flex; align-items: center; gap: 6px;
        }
        .qc-tab-btn.active {
          background: var(--kumkum, #7A1E1E); color: #FFFDF9; border-color: var(--kumkum-dark, #5B1414);
        }
        .qc-count-pill {
          background: rgba(0, 0, 0, 0.08); border-radius: 999px;
          padding: 1px 7px; font-size: 11px; font-weight: 700;
        }
        .qc-tab-btn.active .qc-count-pill { background: rgba(255, 255, 255, 0.22); color: #FFFDF9; }
        .qc-sutra-list { display: flex; flex-direction: column; gap: 10px; }
        .qc-sutra-item {
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 11px; padding: 12px 14px;
        }
        .qc-sutra-top {
          display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        }
        .qc-sutra-title { font-size: 13.5px; font-weight: 700; color: var(--ink-primary, #2B211C); }
        .qc-sutra-meta { font-size: 11.5px; color: var(--ink-muted, #6E5D53); margin-top: 2px; }
        .qc-exec-badge {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700;
          border: 1px solid transparent; white-space: nowrap;
        }
        .qc-proof-row { display: flex; flex-wrap: wrap; gap: 5px; margin: 8px 0 6px; }
        .qc-proof-chip {
          background: var(--bg-card, #FFFDF9); border: 1px solid var(--gold, #C48B28);
          color: var(--kumkum-dark, #5B1414); border-radius: 6px;
          padding: 2px 8px; font-size: 11px; font-weight: 600;
        }
        .qc-conflict-grid {
          display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;
        }
        @media (max-width: 860px) { .qc-conflict-grid { grid-template-columns: 1fr; } }
        .qc-conflict-col {
          border-radius: 11px; padding: 12px; border: 1px solid var(--border-sandal, #E4D7C1);
        }
        .qc-conflict-col.support { background: #F3FAF5; border-color: #B7DEC5; }
        .qc-conflict-col.oppose { background: #FDF3F3; border-color: #F2C0C0; }
        .qc-conflict-col h3 { margin: 0 0 8px; font-size: 13.5px; }
        .qc-redaction-panel {
          margin-top: 12px; background: #FFF9EE;
          border: 1.5px solid var(--kesari, #D96B16); border-radius: 12px; padding: 14px;
        }
        .qc-redaction-pre {
          background: var(--bg-card, #FFFDF9); border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 8px; padding: 10px; font-size: 12px;
          white-space: pre-wrap; max-height: 220px; overflow-y: auto;
          font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        }
        .qc-remedy-grid {
          display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-bottom: 12px;
        }
        @media (max-width: 820px) { .qc-remedy-grid { grid-template-columns: 1fr; } }
        .qc-remedy-option {
          display: flex; align-items: flex-start; gap: 8px;
          background: var(--bg-parchment, #FAF6EE); border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 9px; padding: 8px 10px; font-size: 12.5px; cursor: pointer;
        }
        .qc-remedy-option input { margin-top: 3px; accent-color: var(--kumkum, #7A1E1E); }
        .qc-approval-box {
          display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;
          background: var(--bg-subtle, #F3ECE0); border: 1.5px solid var(--gold, #C48B28);
          border-radius: 10px; padding: 11px 14px; margin: 12px 0;
        }
        .qc-approval-label {
          display: inline-flex; align-items: center; gap: 9px;
          font-size: 13.5px; font-weight: 700; color: var(--kumkum-dark, #5B1414); cursor: pointer;
        }
        .qc-approval-label input { width: 17px; height: 17px; accent-color: var(--kumkum, #7A1E1E); }
        .qc-offline-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: #EAF6EE; border: 1px solid #B7DEC5; color: #1E6B3A;
          border-radius: 999px; padding: 4px 11px; font-size: 11.5px; font-weight: 700;
          margin-top: 6px;
        }
        .qc-ai-controls {
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 10px;
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 10px; padding: 10px 12px; margin-bottom: 10px;
        }
        .qc-ai-optin {
          display: inline-flex; align-items: center; gap: 7px;
          font-size: 12.5px; font-weight: 600; color: var(--ink-primary, #2B211C); cursor: pointer;
        }
        .qc-ai-optin input { width: 15px; height: 15px; accent-color: var(--kumkum, #7A1E1E); }
      </style>
    `;
  }

  function renderSutraCard(sutra) {
    const execMeta = EXEC_STATUS_META[sutra.execStatus] || EXEC_STATUS_META.D;
    const proofHtml = (sutra.chartProof || []).map((chip) =>
      `<span class="qc-proof-chip">✓ ${esc(chip)}</span>`
    ).join('');

    return `
      <article class="qc-sutra-item" data-sutra-id="${esc(sutra.id)}" data-exec-status="${esc(sutra.execStatus)}">
        <div class="qc-sutra-top">
          <div>
            <div class="qc-sutra-title">${esc(sutra.titleHi)}</div>
            <div class="qc-sutra-meta">${esc(sutra.bookNameHi)}${sutra.sanskritRef ? ` · ${esc(sutra.sanskritRef)}` : ''}</div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span class="qc-exec-badge" title="${esc(execMeta.desc)}" style="background:${execMeta.bg};color:${execMeta.fg};border-color:${execMeta.bd}">
              ${esc(execMeta.label)}
            </span>
            <button type="button" class="qc-btn" style="padding:4px 9px;font-size:11.5px" data-qc-add-finding="${esc(sutra.id)}">+ फलादेश में जोड़ें</button>
          </div>
        </div>
        ${proofHtml ? `<div class="qc-proof-row">${proofHtml}</div>` : ''}
        ${sutra.predictionHi ? `<p style="margin:6px 0 0;font-size:13px;line-height:1.55">${esc(sutra.predictionHi)}</p>` : ''}
        ${sutra.missingReason ? `<p style="margin:5px 0 0;font-size:12px;color:#2C5282"><strong>अपर्याप्त डेटा कारण:</strong> ${esc(sutra.missingReason)}</p>` : ''}
        ${sutra.remedyHi ? `<p style="margin:5px 0 0;font-size:12px;color:var(--shubh-fg,#1E6B3A)"><strong>शास्त्रीय उपाय:</strong> ${esc(sutra.remedyHi)}</p>` : ''}
      </article>
    `;
  }

  
  
  function renderFalitSummaryCard(draft) {
    if (!draft || (!draft.falitSummaryHi && !(draft.keyHousePillars || []).length)) return '';
    const pillars = (draft.keyHousePillars || []).slice(0, 3).map(p =>
      `<div style="padding:5px 8px;background:#fff;border:1px solid #E2D5C0;border-radius:4px;font-size:11.5px;color:#3E2723;">
        <strong style="color:#5C1A1B">${esc(p.nameHi || '')}:</strong> ${esc(p.summaryHi || '')}
      </div>`
    ).join('');
    return `
      <section class="qc-card" style="background:linear-gradient(135deg,#FFFDF9,#FBF5E8);border:1px solid #C8A24A;border-left:4px solid #1E6B3A;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <strong style="color:#1E6B3A;font-size:13.5px;">🔮 मुख्य फलित निष्कर्ष (${esc(draft.primaryCategoryHi || 'ज्योतिष विश्लेषण')})</strong>
          <span style="font-size:11px;color:#6B4E3D;">${esc(draft.chartHeaderHi || '')}</span>
        </div>
        ${draft.falitSummaryHi ? `<p style="margin:0 0 8px;font-size:12.5px;line-height:1.55;color:#2C1810;font-weight:500;">${esc(draft.falitSummaryHi)}</p>` : ''}
        ${pillars ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;">${pillars}</div>` : ''}
      </section>
    `;
  }

  function renderBhavaSiddhiBanner(bhavaSiddhi) {
    if (!bhavaSiddhi || (!bhavaSiddhi.current && !Array.isArray(bhavaSiddhi.windows))) return '';
    const cur = bhavaSiddhi.current || {};
    const wins = Array.isArray(bhavaSiddhi.windows) ? bhavaSiddhi.windows : [];
    const rules = Array.isArray(cur.activeRules) ? cur.activeRules : [];
    const bhavaTitle = cur.bhavaNameHi || cur.topicHi || (cur.bhava ? `${cur.bhava}वां भाव` : 'भाव सिद्धि काल');
    const badges = [
      cur.exactDegreeHit ? '<span class="qc-badge" style="background:#FFF8E1;color:#8B6508;border:1px solid #B8860B">अंश सिद्धि (±5°)</span>' : '',
      cur.chandraLagnaActive ? '<span class="qc-badge" style="background:#EEF5F9;color:#1F4E78;border:1px solid #90B8D8">चन्द्र लग्न सक्रिय</span>' : '',
      cur.dashaSupport?.active ? '<span class="qc-badge" style="background:#EDF7EE;color:#1E6B2B;border:1px solid #8CD19B">दशा सक्रिय</span>' : ''
    ].filter(Boolean).join(' ');
    const winRows = wins.slice(0, 4).map(w =>
      `<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 6px;background:#fff;border:1px solid #E2D5C0;border-radius:4px;font-size:11.5px;">
        <span><strong>${esc(w.startIso || w.startDate || '')}</strong> → <strong>${esc(w.endIso || w.endDate || '')}</strong></span>
        <span style="color:${w.dashaActive ? '#1E6B2B' : '#5C1A1B'};font-weight:700">${esc(w.tierHi || '')} (${w.maxScore ?? w.score ?? 0}/100)</span>
      </div>`
    ).join('');
    const ruleLines = rules.slice(0, 4).map(r =>
      `<li style="margin:2px 0;font-size:11.5px;color:#3E2723;"><strong>${esc(r.ruleNameHi || r.id || '')}:</strong> ${esc(r.detailHi || '')}</li>`
    ).join('');
    return `
      <div class="qc-bhava-siddhi-card" style="margin:8px 0 10px;padding:10px 12px;background:linear-gradient(135deg,#FFFDF7,#FAF0DA);border:1px solid #C8A24A;border-left:4px solid #5C1A1B;border-radius:6px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <strong style="color:#5C1A1B;font-size:13px;">⚡ भाव सिद्धि काल (नित्य फल निर्णय — गुरुजी व फलदीपिका अ.16): ${esc(bhavaTitle)}</strong>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${badges}
            <span style="font-weight:700;color:#5C1A1B;font-size:12px;">${cur.score ?? 0}/100 · ${esc(cur.statusHi || '')}</span>
          </div>
        </div>
        ${cur.proofSummaryHi ? `<div style="font-size:11.5px;color:#4E342E;margin-bottom:6px;">${esc(cur.proofSummaryHi)}</div>` : ''}
        ${ruleLines ? `<ul style="margin:0 0 6px 16px;padding:0;">${ruleLines}</ul>` : ''}
        ${winRows ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:5px;">${winRows}</div>` : '<div style="font-size:11.5px;color:#6B4E3D;">अगले 36 महीनों में कोई प्रबल सिद्धि विंडो नहीं मिली।</div>'}
      </div>
    `;
  }

  function renderQuestionCockpit(rec, chart, data, uiState) {
    const st = uiState || {};
    const selectedCats = Array.isArray(st.selectedCategories) ? st.selectedCategories : [];
    const activeTab = FIVE_STATES.some((s) => s.id === st.activeStateTab) ? st.activeStateTab : 'FULL_MATCH';
    const searchQuery = String(st.searchQuery || '').trim();
    const execFilter = String(st.execFilter || 'ALL').toUpperCase();
    const questionText = String(st.question || '');
    const aiDraftText = String(st.aiDraft || '');
    const showRedaction = Boolean(st.showRedactionPreview);
    const aiProvider = ['gemini', 'openai', 'anthropic'].includes(String(st.aiProvider || '').toLowerCase())
      ? String(st.aiProvider).toLowerCase()
      : 'gemini';
    const allowPremiumOutbound = Boolean(st.allowPremiumOutbound === true);
    const liveRedactionPreview = String(st.liveRedactionPreview || '');
    const liveRedactionItems = Array.isArray(st.liveRedactionItems) ? st.liveRedactionItems : null;
    const finalFindings = String(st.finalFindings || '');
    const approved = Boolean(st.approved);
    const selectedRemedies = Array.isArray(st.selectedRemedies) ? st.selectedRemedies : [];

    const buckets = classifySutrasIntoFiveStates(data, chart);

    // Filter sutras in active tab by searchQuery, execFilter, and selected categories
    const selectedDomains = new Set(
      selectedCats.map((cid) => CATEGORIES_20.find((c) => c.id === cid)?.domain).filter(Boolean)
    );

    function filterSutraList(list) {
      return list.filter((s) => {
        if (execFilter !== 'ALL' && s.execStatus !== execFilter) return false;
        if (selectedCats.length > 0 && !selectedCats.includes(s.category) && !selectedDomains.has(s.category)) {
          // Keep general/unassigned sutras if user searched explicitly, otherwise filter
          if (!searchQuery) return false;
        }
        if (searchQuery) {
          const hay = `${s.titleHi} ${s.bookNameHi} ${s.sanskritRef} ${s.predictionHi} ${s.remedyHi} ${(s.chartProof || []).join(' ')}`.toLowerCase();
          if (!hay.includes(searchQuery.toLowerCase())) return false;
        }
        return true;
      });
    }

    const filteredBuckets = {};
    FIVE_STATES.forEach((fs) => {
      filteredBuckets[fs.id] = filterSutraList(buckets[fs.id] || []);
    });

    const activeList = filteredBuckets[activeTab] || [];

    // Build Supporting vs Opposing pairs for Conflicting Indications comparison card
    const conflictingAll = filteredBuckets.CONFLICTING_INDICATIONS || [];
    const supportingSide = conflictingAll.filter((s) => s.polarity === 'supporting');
    const opposingSide = conflictingAll.filter((s) => s.polarity === 'opposing');
    const fallbackSupport = supportingSide.length ? supportingSide : (filteredBuckets.FULL_MATCH || []).slice(0, 3);
    const fallbackOppose = opposingSide.length ? opposingSide : conflictingAll.slice(0, 3);

    // Build combined remedy pool (from matched sutras + default Sattvic remedies)
    const dynamicRemedies = [];
    const seenRemText = new Set();
    [...(buckets.FULL_MATCH || []), ...(buckets.PARTIAL_MATCH || [])].forEach((s, idx) => {
      if (s.remedyHi && !seenRemText.has(s.remedyHi)) {
        seenRemText.add(s.remedyHi);
        dynamicRemedies.push({ id: `sutra_rem_${idx}`, group: 'सूत्र-सुझावित', text: s.remedyHi });
      }
    });
    const allRemedies = [...dynamicRemedies, ...DEFAULT_SATTVIC_REMEDIES];
    if (Array.isArray(st.customRemedies)) {
      st.customRemedies.forEach((cr, i) => {
        if (cr && !seenRemText.has(cr)) {
          allRemedies.push({ id: `custom_rem_${i}`, group: 'व्यक्तिगत उपाय', text: cr });
        }
      });
    }

    const redactionInfo = buildRedactedAiPayload(rec, chart, { question: questionText, selectedCategories: selectedCats }, filteredBuckets);

    const catChipsHtml = CATEGORIES_20.map((cat) => {
      const isActive = selectedCats.includes(cat.id);
      return `<button type="button" class="qc-cat-chip ${isActive ? 'active' : ''}" data-qc-cat="${esc(cat.id)}"><span>${cat.icon}</span><span>${esc(cat.hi)}</span></button>`;
    }).join('');

    const tabsHtml = FIVE_STATES.map((fs) => {
      const cnt = (filteredBuckets[fs.id] || []).length;
      return `
        <button type="button" class="qc-tab-btn ${activeTab === fs.id ? 'active' : ''}" data-qc-state-tab="${fs.id}">
          <span>${esc(fs.hi)}</span>
          <span class="qc-count-pill">${cnt}</span>
        </button>`;
    }).join('');

    return `
      ${renderCockpitScopedStyles()}
      <div class="qc-shell" data-qc-root="1" data-chart-id="${esc(rec?.id || '')}" data-client-id="${esc(rec?.client_id || '')}">

        <!-- PANEL 1: QUESTION ENTRY + 20-CATEGORY CHIPS + SUTRA SEARCH -->
        <section class="qc-card">
          <div class="qc-head">
            <div>
              <h2>🪷 प्रश्न-आधारित परामर्श कॉकपिट (Advanced Consultation Cockpit)</h2>
              <p>जातक: <strong>${esc(rec?.display_name || rec?.name || 'चयनित कुंडली')}</strong> · लग्न: ${esc(chart?.lagna?.signHi || '—')} · चन्द्र: ${esc(chart?.planets?.Mo?.signHi || '—')}</p>
            </div>
            <span class="qc-proof-chip">20 जीवन-विषय · 5-अवस्था सूत्र मूल्यांकन</span>
          </div>

          <label style="display:block;font-size:12.5px;font-weight:700;color:var(--kumkum);margin-bottom:6px">
            जातक का मुख्य प्रश्न दर्ज करें:
          </label>
          <textarea class="qc-textarea" data-qc-role="question-input" placeholder="उदाहरण: विवाह में देरी क्यों हो रही है और कब तक शुभ योग बनेगा? सरकारी नौकरी या स्वतंत्र व्यापार में से क्या उचित रहेगा?">${esc(questionText)}</textarea>

          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;gap:8px;flex-wrap:wrap">
            <span style="font-size:12px;font-weight:700;color:var(--ink-muted)">20 त्वरित विषय श्रेणी (Quick-Pick Categories · चयनित: ${selectedCats.length}):</span>
            ${selectedCats.length ? '<button type="button" class="qc-btn" style="padding:3px 9px;font-size:11.5px" data-qc-action="clear-cats">श्रेणियाँ साफ़ करें</button>' : ''}
          </div>
          <div class="qc-cat-grid" data-qc-role="category-chips">${catChipsHtml}</div>

          <div class="qc-toolbar">
            <input type="search" class="qc-search-input" data-qc-role="sutra-search" value="${esc(searchQuery)}" placeholder="🔍 सूत्र, ग्रंथ (BPHS / फलदीपिका / गुरुजी), ग्रह या श्लोक खोजें...">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <select class="qc-btn" data-qc-role="exec-filter" aria-label="Executable Status Filter">
                <option value="ALL" ${execFilter === 'ALL' ? 'selected' : ''}>सभी स्तर (A/B/C/D)</option>
                <option value="A" ${execFilter === 'A' ? 'selected' : ''}>A · पूर्ण सत्यापित</option>
                <option value="B" ${execFilter === 'B' ? 'selected' : ''}>B · आंशिक गणना</option>
                <option value="C" ${execFilter === 'C' ? 'selected' : ''}>C · संदर्भ-आधारित</option>
                <option value="D" ${execFilter === 'D' ? 'selected' : ''}>D · शास्त्रीय संदर्भ</option>
              </select>
              <button type="button" class="qc-btn qc-btn-primary" data-qc-action="run-analysis">☸ सूत्र मूल्यांकन चलाएं</button>
            </div>
          </div>
        </section>

        <!-- PANEL 2: 5-STATE SUTRA RESULTS TABS -->
        <section class="qc-card">
          <div class="qc-head">
            <div>
              <h2>📜 5-अवस्था सूत्र परिणाम (Chart Proof एवं A/B/C/D स्थिति सहित)</h2>
              <p>हर सूत्र पर कुंडली प्रमाण चिप्स और निष्पादन-सत्यापन बैज प्रदर्शित हैं</p>
            </div>
          </div>
          <div class="qc-tabs" role="tablist">${tabsHtml}</div>
          <div class="qc-sutra-list" data-qc-role="sutra-results">
            ${activeList.length
              ? activeList.map(renderSutraCard).join('')
              : `<div class="empty-state" style="padding:26px;text-align:center;color:var(--ink-muted)">इस अवस्था (<strong>${esc(activeTab)}</strong>) में वर्तमान फ़िल्टर से कोई सूत्र नहीं मिला।</div>`}
          </div>
        </section>

        <!-- PANEL 3: SIDE-BY-SIDE CONFLICTING INDICATIONS COMPARISON CARD -->
        <section class="qc-card">
          <div class="qc-head">
            <div>
              <h2>⚖ विरोधाभासी संकेत तुलना (Conflicting Indications Side-by-Side)</h2>
              <p>पक्ष (समर्थक योग) बनाम विपक्ष (बाधक / विरोधाभासी योग) का संतुलित तुलनात्मक दृश्य</p>
            </div>
            <span class="qc-proof-chip">विरोधाभास संख्या: ${conflictingAll.length}</span>
          </div>
          <div class="qc-conflict-grid">
            <div class="qc-conflict-col support">
              <h3 style="color:var(--shubh-fg,#1E6B3A)">✓ समर्थक / शुभ संकेत (${fallbackSupport.length})</h3>
              ${fallbackSupport.length
                ? fallbackSupport.map((s) => `
                    <div style="padding:7px 0;border-bottom:1px dashed #B7DEC5">
                      <strong style="font-size:12.5px">${esc(s.titleHi)}</strong>
                      <div class="qc-proof-row">${(s.chartProof || []).map((c) => `<span class="qc-proof-chip">${esc(c)}</span>`).join('')}</div>
                      <div style="font-size:12px;color:var(--ink-primary)">${esc(s.predictionHi)}</div>
                    </div>`).join('')
                : '<p style="font-size:12px;color:var(--ink-muted);margin:0">कोई समर्थक संकेत दर्ज नहीं।</p>'}
            </div>
            <div class="qc-conflict-col oppose">
              <h3 style="color:var(--varjit-fg,#9E1C1C)">⚠ बाधक / विरोधाभासी संकेत (${fallbackOppose.length})</h3>
              ${fallbackOppose.length
                ? fallbackOppose.map((s) => `
                    <div style="padding:7px 0;border-bottom:1px dashed #F2C0C0">
                      <strong style="font-size:12.5px">${esc(s.titleHi)}</strong>
                      <div class="qc-proof-row">${(s.chartProof || []).map((c) => `<span class="qc-proof-chip">${esc(c)}</span>`).join('')}</div>
                      <div style="font-size:12px;color:var(--ink-primary)">${esc(s.predictionHi)}</div>
                    </div>`).join('')
                : '<p style="font-size:12px;color:var(--ink-muted);margin:0">इस प्रश्न पर कोई प्रमुख विरोधाभास नहीं मिला।</p>'}
            </div>
          </div>
        </section>

        <!-- PANEL 4: HYBRID AI ANALYSIS DRAFT BOX -->
        <section class="qc-card">
          <div class="qc-head">
            <div>
              <h2>🧠 हाइब्रिड AI विश्लेषण ड्राफ्ट (Offline Retrieval + Online AI)</h2>
              <p>ऑफलाइन ग्रंथ-सार तुरंत बनाएं या गोपनीयता-संरक्षित Redaction Preview के बाद ऑनलाइन AI सहायता लें</p>
              <div class="qc-offline-badge" data-qc-role="offline-mode-badge">
                🔒 ऑफ़लाइन ज्ञानकोश व नियम-आधारित विश्लेषण (Local Retrieval — No Local LLM)
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="qc-btn qc-btn-primary" data-qc-action="offline-draft">📚 ऑफलाइन सूत्र सार (Offline)</button>
              <button type="button" class="qc-btn" data-qc-action="toggle-redaction">🛡 गोपनीयता प्रिव्यू (Redaction Preview)</button>
            </div>
          </div>

          <div class="qc-ai-controls">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:var(--kumkum)">
                <span>ऑनलाइन AI प्रदाता:</span>
                <select class="qc-btn" data-qc-ai-provider aria-label="Online AI Provider">
                  <option value="gemini" ${aiProvider === 'gemini' ? 'selected' : ''}>Gemini</option>
                  <option value="openai" ${aiProvider === 'openai' ? 'selected' : ''}>OpenAI</option>
                  <option value="anthropic" ${aiProvider === 'anthropic' ? 'selected' : ''}>Anthropic</option>
                </select>
              </label>
              <label class="qc-ai-optin">
                <input type="checkbox" data-qc-allow-premium ${allowPremiumOutbound ? 'checked' : ''}>
                <span>प्रीमियम सूत्र बाहर भेजने की अनुमति दें (डिफ़ॉल्ट: बंद)</span>
              </label>
            </div>
            <button type="button" class="qc-btn qc-btn-kesari" data-qc-action="send-online-ai">📤 ऑनलाइन AI ड्राफ्ट बनाएँ (गोपनीयता प्रिव्यू के बाद)</button>
          </div>

          ${showRedaction ? `
            <div class="qc-redaction-panel" data-qc-role="redaction-panel">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap">
                <strong style="color:var(--kumkum);font-size:13.5px">🛡 गोपनीयता सुरक्षा पूर्वालोकन (Online AI Redaction Preview)</strong>
                <button type="button" class="qc-btn" style="padding:3px 9px;font-size:11.5px" data-qc-action="close-redaction">✕ बंद करें</button>
              </div>
              <p style="margin:0 0 8px;font-size:12px;color:var(--ink-muted)">
                ऑनलाइन AI को भेजने से पहले निम्नलिखित व्यक्तिगत पहचान विवरण (PII) स्वतः छिपा (Redact) दिए जाएंगे:
              </p>
              <div class="qc-proof-row" style="margin-bottom:8px">
                ${(liveRedactionItems || redactionInfo.redactedItems).length
                  ? (liveRedactionItems || redactionInfo.redactedItems).map((it) => `<span class="qc-proof-chip">🔒 ${esc(it.field)} → ${esc(it.masked)}</span>`).join('')
                  : '<span class="qc-proof-chip">🔒 कोई संवेदनशील PII नहीं मिला</span>'}
              </div>
              <pre class="qc-redaction-pre" data-qc-role="redaction-preview-text">${esc(liveRedactionPreview || redactionInfo.payloadText)}</pre>
              <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap">
                <button type="button" class="qc-btn" data-qc-action="close-redaction">रद्द करें</button>
                <button type="button" class="qc-btn qc-btn-kesari" data-qc-action="confirm-online-ai">✓ गोपनीयता सत्यापित — ऑनलाइन AI ड्राफ्ट बनाएं</button>
              </div>
            </div>
          ` : ''}

          <div data-qc-role="ai-status-msg" style="font-size:12.5px;color:var(--shubh-fg,#1E6B3A);min-height:18px;margin-top:6px"></div>

          <div style="margin-top:8px">
            <textarea class="qc-textarea" style="min-height:125px" data-qc-role="ai-draft" placeholder="यहाँ ऑफलाइन सूत्र सार या ऑनलाइन AI विश्लेषण ड्राफ्ट दिखाई देगा...">${esc(aiDraftText)}</textarea>
            <div style="display:flex;justify-content:flex-end;margin-top:8px">
              <button type="button" class="qc-btn" data-qc-action="copy-draft-to-findings">↓ अंतिम फलादेश में कॉपी करें</button>
            </div>
          </div>
        </section>

        <!-- PANEL 5: ASTROLOGER FINAL FINDINGS & INTERACTIVE REMEDY SELECTOR -->
        <section class="qc-card">
          <div class="qc-head">
            <div>
              <h2>✍ ज्योतिषी अंतिम फलादेश एवं सात्विक उपाय चयन (Astrologer Sign-Off)</h2>
              <p>अंतिम फलादेश संपादित करें, उपयुक्त सात्विक उपाय चुनें और स्व-स्वीकृति के साथ सेव या PDF निर्यात करें</p>
            </div>
            <span class="qc-proof-chip" style="${approved ? 'background:#EAF6EE;border-color:#1E6B3A;color:#1E6B3A' : ''}">
              ${approved ? '✓ ज्योतिषी द्वारा स्वीकृत' : 'स्वीकृति लंबित'}
            </span>
          </div>

          <label style="display:block;font-size:12.5px;font-weight:700;color:var(--kumkum);margin-bottom:6px">
            अंतिम फलादेश (Editable Final Findings):
          </label>
          <textarea class="qc-textarea" style="min-height:140px;margin-bottom:14px" data-qc-role="final-findings" placeholder="ज्योतिषी का अंतिम, संतुलित एवं स्पष्ट फलादेश यहाँ लिखें...">${esc(finalFindings)}</textarea>

          <div style="font-size:12.5px;font-weight:700;color:var(--kumkum);margin-bottom:8px">
            सात्विक उपाय चयन (Interactive Remedy Selector · चयनित: ${selectedRemedies.length}):
          </div>
          <div class="qc-remedy-grid" data-qc-role="remedy-list">
            ${allRemedies.map((rem) => {
              const checked = selectedRemedies.includes(rem.text);
              return `
                <label class="qc-remedy-option">
                  <input type="checkbox" data-qc-remedy-text="${esc(rem.text)}" ${checked ? 'checked' : ''}>
                  <span><strong style="color:var(--kumkum);font-size:11.5px">[${esc(rem.group)}]</strong> ${esc(rem.text)}</span>
                </label>`;
            }).join('')}
          </div>

          <div style="display:flex;gap:8px;margin-bottom:12px">
            <input type="text" class="qc-search-input" data-qc-role="custom-remedy-input" placeholder="+ अपना विशेष सात्विक उपाय जोड़ें...">
            <button type="button" class="qc-btn" data-qc-action="add-custom-remedy">उपाय जोड़ें</button>
          </div>

          <!-- MANDATORY ASTROLOGER APPROVAL CHECKBOX -->
          <div class="qc-approval-box">
            <label class="qc-approval-label">
              <input type="checkbox" data-qc-role="approve-checkbox" ${approved ? 'checked' : ''}>
              <span>${APPROVAL_LABEL_HI}</span>
            </label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="qc-btn qc-btn-primary" data-qc-action="save-casebook">💾 केस-बुक में सेव करें (Save to Casebook)</button>
              <button type="button" class="qc-btn qc-btn-shubh" data-qc-action="generate-pdf" ${approved ? '' : 'disabled'} title="${approved ? 'स्वीकृत PDF बनाएं' : 'PDF बनाने के लिए पहले स्वीकृति चेकबॉक्स चुनें'}">
                🖨️ स्वीकृत PDF बनाएं (Generate Approved PDF)
              </button>
            </div>
          </div>
          <div data-qc-role="status-msg" style="font-size:12.5px;color:var(--shubh-fg,#1E6B3A);min-height:18px"></div>
        </section>
      </div>
    `;
  }

  /**
   * Bind all Consultation Cockpit interactive events (CSP-safe, no inline handlers).
   */
  function bindQuestionCockpitEvents(container, opts) {
    if (!container) return null;
    const options = opts || {};

    const prev = cockpitBoundMap.get(container);
    if (prev && typeof prev.destroy === 'function') {
      prev.destroy();
    }

    const state = {
      question: String(options.initialState?.question || ''),
      selectedCategories: Array.isArray(options.initialState?.selectedCategories) ? [...options.initialState.selectedCategories] : [],
      activeStateTab: options.initialState?.activeStateTab || 'FULL_MATCH',
      searchQuery: String(options.initialState?.searchQuery || ''),
      execFilter: String(options.initialState?.execFilter || 'ALL'),
      aiDraft: String(options.initialState?.aiDraft || ''),
      aiProvider: ['gemini', 'openai', 'anthropic'].includes(String(options.initialState?.aiProvider || '').toLowerCase())
        ? String(options.initialState.aiProvider).toLowerCase()
        : 'gemini',
      allowPremiumOutbound: Boolean(options.initialState?.allowPremiumOutbound === true),
      showRedactionPreview: Boolean(options.initialState?.showRedactionPreview),
      liveRedactionPreview: String(options.initialState?.liveRedactionPreview || ''),
      liveRedactionItems: Array.isArray(options.initialState?.liveRedactionItems) ? [...options.initialState.liveRedactionItems] : null,
      finalFindings: String(options.initialState?.finalFindings || ''),
      selectedRemedies: Array.isArray(options.initialState?.selectedRemedies) ? [...options.initialState.selectedRemedies] : [],
      customRemedies: Array.isArray(options.initialState?.customRemedies) ? [...options.initialState.customRemedies] : [],
      approved: Boolean(options.initialState?.approved)
    };

    const rec = options.rec || null;
    const chart = options.chart || null;
    let currentData = options.data || {};

    function setStatus(msg, isError) {
      const el = container.querySelector('[data-qc-role="status-msg"]');
      if (!el) return;
      el.style.color = isError ? 'var(--varjit-fg, #9E1C1C)' : 'var(--shubh-fg, #1E6B3A)';
      el.textContent = msg || '';
    }

    function setAiStatus(msg, isError) {
      const el = container.querySelector('[data-qc-role="ai-status-msg"]');
      if (el) {
        el.style.color = isError ? 'var(--varjit-fg, #9E1C1C)' : 'var(--shubh-fg, #1E6B3A)';
        el.textContent = msg || '';
      }
      setStatus(msg, isError);
    }

    function readHybridAiControls() {
      const provEl = container.querySelector('[data-qc-ai-provider]');
      const premEl = container.querySelector('[data-qc-allow-premium]');
      const rawProv = String(provEl ? provEl.value : state.aiProvider || 'gemini').toLowerCase();
      state.aiProvider = ['gemini', 'openai', 'anthropic'].includes(rawProv) ? rawProv : 'gemini';
      if (premEl) {
        state.allowPremiumOutbound = Boolean(premEl.checked);
      }
      return {
        provider: state.aiProvider,
        allowPremiumOutbound: state.allowPremiumOutbound
      };
    }

    async function refreshLiveRedactionPreview() {
      const { provider, allowPremiumOutbound } = readHybridAiControls();
      if (typeof options.onPreviewOutbound !== 'function') return null;
      const previewRes = await options.onPreviewOutbound({
        provider,
        allowPremiumOutbound,
        question: state.question,
        state: { ...state }
      });
      if (typeof previewRes === 'string') {
        state.liveRedactionPreview = previewRes;
        state.liveRedactionItems = null;
      } else if (previewRes && typeof previewRes === 'object') {
        const txt = previewRes.payloadText || previewRes.previewText || previewRes.redactedPayload || previewRes.text || previewRes.prompt || (typeof previewRes.payload === 'string' ? previewRes.payload : (previewRes.payload ? JSON.stringify(previewRes.payload, null, 2) : ''));
        state.liveRedactionPreview = String(txt || '');
        state.liveRedactionItems = Array.isArray(previewRes.redactedItems) ? previewRes.redactedItems : null;
      }
      return state.liveRedactionPreview;
    }

    async function executeOnlineAiDraft() {
      const { provider, allowPremiumOutbound } = readHybridAiControls();
      const buckets = classifySutrasIntoFiveStates(currentData, chart);
      const { payloadText } = buildRedactedAiPayload(rec, chart, state, buckets);

      if (typeof options.onOnlineDraft === 'function') {
        setAiStatus(`ऑनलाइन AI (${provider}) से ड्राफ्ट बन रहा है…`);
        try {
          const resp = await options.onOnlineDraft({
            provider,
            allowPremiumOutbound,
            question: state.question
          });
          const draft = typeof resp === 'string'
            ? resp
            : (resp && (resp.draftText || resp.draft || resp.text || ''));
          if (!String(draft || '').trim()) {
            setAiStatus(`ऑनलाइन AI (${provider}) से कोई ड्राफ्ट प्राप्त नहीं हुआ।`, true);
            return;
          }
          state.aiDraft = String(draft);
          state.showRedactionPreview = false;
          rerender();
          setAiStatus(`✓ ऑनलाइन AI (${provider}) ड्राफ्ट प्राप्त हुआ।`);
        } catch (err) {
          setAiStatus(`ऑनलाइन AI त्रुटि: ${err?.message || err}`, true);
        }
      } else if (typeof options.onOnlineAiRequest === 'function') {
        setAiStatus(`ऑनलाइन AI (${provider}) ड्राफ्ट बन रहा है…`);
        try {
          const resp = await options.onOnlineAiRequest({
            provider,
            allowPremiumOutbound,
            question: state.question,
            redactedPayload: state.liveRedactionPreview || payloadText,
            state: { ...state }
          });
          if (typeof resp === 'string') state.aiDraft = resp;
          else if (resp && (resp.draftText || resp.draft || resp.text)) state.aiDraft = resp.draftText || resp.draft || resp.text;
          state.showRedactionPreview = false;
          rerender();
          setAiStatus(`✓ ऑनलाइन AI (${provider}) ड्राफ्ट प्राप्त हुआ।`);
        } catch (err) {
          setAiStatus(`ऑनलाइन AI त्रुटि: ${err?.message || err}`, true);
        }
      } else {
        state.aiDraft = `${generateOfflineSynthesis(rec, chart, state, buckets)}\n\n[ऑनलाइन AI कनेक्टर सेटिंग्स में सक्रिय नहीं है — ऑफलाइन ड्राफ्ट प्रस्तुत है।]`;
        state.showRedactionPreview = false;
        rerender();
        setAiStatus('ऑनलाइन AI हैंडलर उपलब्ध न होने पर ऑफलाइन सार तैयार किया गया।', true);
      }
    }

    function rerender() {
      if (typeof options.onStateChange === 'function') {
        options.onStateChange({ ...state });
      }
      if (options.selfRender !== false) {
        container.innerHTML = renderQuestionCockpit(rec, chart, currentData, state);
      }
    }

    function getCasebookPayload() {
      const catNames = state.selectedCategories
        .map((id) => CATEGORIES_20.find((c) => c.id === id)?.hi)
        .filter(Boolean);
      const composedNotes = [
        state.question ? `प्रश्न: ${state.question}` : '',
        catNames.length ? `विषय: ${catNames.join(', ')}` : '',
        state.finalFindings ? `\nअंतिम फलादेश:\n${state.finalFindings}` : '',
        state.selectedRemedies.length ? `\nचयनित उपाय:\n- ${state.selectedRemedies.join('\n- ')}` : '',
        state.approved ? `\n[स्वीकृति: ${APPROVAL_LABEL_HI}]` : ''
      ].filter(Boolean).join('\n');

      return {
        clientId: rec?.client_id || rec?.clientId || '',
        chartId: rec?.id || '',
        topic: (state.question || catNames.join(', ') || 'ज्योतिष परामर्श').slice(0, 160),
        question: state.question,
        categories: [...state.selectedCategories],
        finalFindings: state.finalFindings,
        remedies: [...state.selectedRemedies],
        approved: state.approved,
        approvalStatement: state.approved ? APPROVAL_LABEL_HI : '',
        notes: composedNotes
      };
    }

    async function handleClick(ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn || !container.contains(btn)) return;

      const catId = btn.getAttribute('data-qc-cat');
      if (catId) {
        const idx = state.selectedCategories.indexOf(catId);
        if (idx >= 0) state.selectedCategories.splice(idx, 1);
        else state.selectedCategories.push(catId);
        rerender();
        return;
      }

      const tabId = btn.getAttribute('data-qc-state-tab');
      if (tabId) {
        state.activeStateTab = tabId;
        rerender();
        return;
      }

      const addFindingId = btn.getAttribute('data-qc-add-finding');
      if (addFindingId) {
        const buckets = classifySutrasIntoFiveStates(currentData, chart);
        const all = Object.values(buckets).flat();
        const found = all.find((s) => s.id === addFindingId);
        if (found) {
          const line = `• ${found.titleHi} (${found.bookNameHi}): ${found.predictionHi}`;
          state.finalFindings = state.finalFindings ? `${state.finalFindings}\n${line}` : line;
          rerender();
          setStatus('सूत्र अंतिम फलादेश में जोड़ा गया।');
        }
        return;
      }

      const action = btn.getAttribute('data-qc-action');
      if (!action) return;

      if (action === 'clear-cats') {
        state.selectedCategories = [];
        rerender();
      } else if (action === 'run-analysis') {
        if (typeof options.onRunAnalysis === 'function') {
          const nextData = await options.onRunAnalysis({
            question: state.question,
            categories: [...state.selectedCategories],
            searchQuery: state.searchQuery
          });
          if (nextData) currentData = nextData;
        }
        rerender();
        setStatus('सूत्र मूल्यांकन अपडेट हो गया।');
      } else if (action === 'offline-draft') {
        const buckets = classifySutrasIntoFiveStates(currentData, chart);
        let draftStr = '';
        let errMsg = '';
        if (typeof options.onOfflineDraft === 'function') {
          setAiStatus('ऑफ़लाइन ज्ञानकोश विश्लेषण तैयार हो रहा है…');
          try {
            const resp = await options.onOfflineDraft({
              question: state.question,
              categories: [...state.selectedCategories],
              state: { ...state }
            });
            if (typeof resp === 'string') draftStr = resp.trim();
            else if (resp && typeof resp.draftText === 'string') draftStr = resp.draftText.trim();
            else if (resp && typeof resp.draft === 'string') draftStr = resp.draft.trim();
            else if (resp && typeof resp.text === 'string') draftStr = resp.text.trim();
          } catch (err) {
            errMsg = err?.message || String(err);
          }
        }
        state.aiDraft = draftStr || generateOfflineSynthesis(rec, chart, state, buckets);
        state.showRedactionPreview = false;
        rerender();
        if (errMsg) {
          setAiStatus(`ऑफ़लाइन कॉलबैक त्रुटि (${errMsg}) — स्थानीय सूत्र-सार फ़ॉलबैक तैयार है।`, true);
        } else {
          setAiStatus('ऑफ़लाइन ज्ञानकोश व नियम-आधारित ड्राफ्ट तैयार है।');
        }
      } else if (action === 'toggle-redaction') {
        const willOpen = !state.showRedactionPreview;
        let previewErr = '';
        if (willOpen && typeof options.onPreviewOutbound === 'function') {
          setAiStatus('गोपनीयता प्रिव्यू लोड हो रहा है…');
          try {
            await refreshLiveRedactionPreview();
          } catch (err) {
            previewErr = err?.message || String(err);
          }
        }
        state.showRedactionPreview = willOpen;
        rerender();
        if (previewErr) {
          setAiStatus(`लाइव प्रिव्यू त्रुटि (${previewErr}) — स्थानीय Redaction Preview दिखाया जा रहा है।`, true);
        } else if (willOpen) {
          setAiStatus('गोपनीयता प्रिव्यू तैयार है। जांच के बाद ऑनलाइन AI ड्राफ्ट भेज सकते हैं।');
        }
      } else if (action === 'close-redaction') {
        state.showRedactionPreview = false;
        rerender();
      } else if (action === 'send-online-ai') {
        if (!state.showRedactionPreview) {
          let previewErr = '';
          if (typeof options.onPreviewOutbound === 'function') {
            setAiStatus('गोपनीयता प्रिव्यू लोड हो रहा है…');
            try {
              await refreshLiveRedactionPreview();
            } catch (err) {
              previewErr = err?.message || String(err);
            }
          }
          state.showRedactionPreview = true;
          rerender();
          if (previewErr) {
            setAiStatus(`लाइव प्रिव्यू त्रुटि (${previewErr}) — कृपया नीचे स्थानीय गोपनीयता प्रिव्यू जांचकर पुनः क्लिक करें।`, true);
          } else {
            setAiStatus('कृपया पहले नीचे गोपनीयता प्रिव्यू (Redaction Preview) जांचें, फिर पुनः "📤 ऑनलाइन AI ड्राफ्ट बनाएँ" या "✓ गोपनीयता सत्यापित" पर क्लिक करें।');
          }
          return;
        }
        await executeOnlineAiDraft();
      } else if (action === 'confirm-online-ai') {
        await executeOnlineAiDraft();
      } else if (action === 'copy-draft-to-findings') {
        if (state.aiDraft.trim()) {
          state.finalFindings = state.finalFindings.trim()
            ? `${state.finalFindings.trim()}\n\n${state.aiDraft.trim()}`
            : state.aiDraft.trim();
          rerender();
          setStatus('ड्राफ्ट अंतिम फलादेश में कॉपी किया गया।');
        }
      } else if (action === 'add-custom-remedy') {
        const inp = container.querySelector('[data-qc-role="custom-remedy-input"]');
        const txt = String(inp?.value || '').trim();
        if (txt) {
          state.customRemedies.push(txt);
          if (!state.selectedRemedies.includes(txt)) state.selectedRemedies.push(txt);
          rerender();
          setStatus('व्यक्तिगत सात्विक उपाय जोड़ा गया।');
        }
      } else if (action === 'save-casebook') {
        const payload = getCasebookPayload();
        if (!payload.notes.trim()) {
          setStatus('कृपया सेव करने से पहले प्रश्न या अंतिम फलादेश दर्ज करें।', true);
          return;
        }
        try {
          if (typeof options.onSaveCasebook === 'function') {
            await options.onSaveCasebook(payload);
          } else if (global.astroAPI && typeof global.astroAPI.saveConsultation === 'function') {
            await global.astroAPI.saveConsultation(payload);
          }
          setStatus('✓ परामर्श केस-बुक में सफलतापूर्वक सेव हो गया।');
        } catch (err) {
          setStatus(`सेव करने में त्रुटि: ${err?.message || err}`, true);
        }
      } else if (action === 'generate-pdf') {
        if (!state.approved) {
          setStatus(`कृपया पहले "${APPROVAL_LABEL_HI}" पर टिक करें।`, true);
          return;
        }
        const payload = getCasebookPayload();
        try {
          if (typeof options.onGeneratePdf === 'function') {
            await options.onGeneratePdf(payload);
          } else if (global.astroAPI && typeof global.astroAPI.generateReportPdf === 'function') {
            await global.astroAPI.generateReportPdf(payload);
          }
          setStatus('✓ स्वीकृत PDF रिपोर्ट निर्माण प्रारंभ हो गया।');
        } catch (err) {
          setStatus(`PDF त्रुटि: ${err?.message || err}`, true);
        }
      }
    }

    function handleInput(ev) {
      const el = ev.target;
      if (!el || !el.getAttribute) return;
      const role = el.getAttribute('data-qc-role');
      if (role === 'question-input') {
        state.question = el.value;
      } else if (role === 'ai-draft') {
        state.aiDraft = el.value;
      } else if (role === 'final-findings') {
        state.finalFindings = el.value;
      } else if (role === 'sutra-search') {
        state.searchQuery = el.value;
        rerender();
        const nextInp = container.querySelector('[data-qc-role="sutra-search"]');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length);
        }
      }
    }

    function handleChange(ev) {
      const el = ev.target;
      if (!el || !el.getAttribute) return;

      if (el.hasAttribute('data-qc-ai-provider')) {
        const rawProv = String(el.value || 'gemini').toLowerCase();
        state.aiProvider = ['gemini', 'openai', 'anthropic'].includes(rawProv) ? rawProv : 'gemini';
        rerender();
        return;
      }
      if (el.hasAttribute('data-qc-allow-premium')) {
        state.allowPremiumOutbound = Boolean(el.checked);
        rerender();
        return;
      }

      const role = el.getAttribute('data-qc-role');
      if (role === 'exec-filter') {
        state.execFilter = el.value;
        rerender();
        return;
      }
      if (role === 'approve-checkbox') {
        state.approved = Boolean(el.checked);
        rerender();
        return;
      }

      const remText = el.getAttribute('data-qc-remedy-text');
      if (remText != null) {
        if (el.checked) {
          if (!state.selectedRemedies.includes(remText)) state.selectedRemedies.push(remText);
        } else {
          state.selectedRemedies = state.selectedRemedies.filter((r) => r !== remText);
        }
        rerender();
      }
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('input', handleInput);
    container.addEventListener('change', handleChange);

    const controller = {
      getState: () => ({ ...state }),
      getCasebookPayload,
      updateData: (nextData) => {
        currentData = nextData || {};
        rerender();
      },
      destroy: () => {
        container.removeEventListener('click', handleClick);
        container.removeEventListener('input', handleInput);
        container.removeEventListener('change', handleChange);
      }
    };

    cockpitBoundMap.set(container, controller);
    return controller;
  }

  const api = {
    CATEGORIES_20,
    FIVE_STATES,
    EXEC_STATUS_META,
    DEFAULT_SATTVIC_REMEDIES,
    APPROVAL_LABEL_HI,
    classifySutrasIntoFiveStates,
    buildRedactedAiPayload,
    generateOfflineSynthesis,
    renderQuestionCockpit,
    bindQuestionCockpitEvents
  };

  global.QuestionCockpitView = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
