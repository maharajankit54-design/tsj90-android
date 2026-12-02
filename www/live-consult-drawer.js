(function (global) {
  'use strict';

  /**
   * Astro Ankit Jyotish — Live 10-Minute Consultation Action Bar / Floating Popover
   * Attached to window.LiveConsultDrawer (and module.exports if defined)
   *
   * Ultra-slim 1-row bar (36px) for zero-scroll 100vh Master Worksheet:
   *  - Quick chips + question input + "⚡ भाव सिद्धि व 5 बिंदु" + 1-click WA/2P/56P/₹
   *  - Floating .lc-result-popover overlay with Bhava Siddhi Kal, Top 5 Points, Top 3 Remedies,
   *    WhatsApp copy, Dakshina/Follow-up save, and "× बंद करें" close button.
   *  - 100% CSP-safe delegated event handlers (no inline onclick/onchange)
   */

  const BRAND_INFO = {
    centerName: 'श्री जी ज्योतिष केंद्र',
    astrologer: 'पं. अंकित शर्मा',
    phone: '7415176883',
    tagline: 'वैदिक ज्योतिष एवं अनुष्ठान केंद्र · गुना (म.प्र.)'
  };

  const QUICK_CHIPS = [
    {
      id: 'vivah',
      label: 'विवाह',
      icon: '💍',
      categoryId: 'marriage_delay',
      prompt: 'विवाह कब और कैसा होगा? वैवाहिक सुख व देरी के योग'
    },
    {
      id: 'naukri_career',
      label: 'नौकरी',
      icon: '💼',
      categoryId: 'career_growth',
      prompt: 'नौकरी, पदोन्नति और करियर में सफलता के योग'
    },
    {
      id: 'vyapar_dhan',
      label: 'धन/व्यापार',
      icon: '🪙',
      categoryId: 'business',
      prompt: 'व्यापार, धन लाभ, बचत और आर्थिक स्थिति'
    },
    {
      id: 'santan',
      label: 'संतान',
      icon: '👶',
      categoryId: 'progeny',
      prompt: 'संतान सुख, शिक्षा और संतान से जुड़े योग'
    },
    {
      id: 'swasthya',
      label: 'स्वास्थ्य',
      icon: '🩺',
      categoryId: 'health_disease',
      prompt: 'स्वास्थ्य, रोग प्रतिरोधक क्षमता और मानसिक शांति'
    },
    {
      id: 'dasha_upay',
      label: 'दशा-उपाय',
      icon: '🪔',
      categoryId: 'timing_dasha',
      prompt: 'वर्तमान महादशा-अंतरदशा का फल और मुख्य वैदिक उपाय'
    }
  ];

  const FALLBACK_REMEDIES_BY_LORD = {
    Su: 'रविवार को तांबे के पात्र से उगते सूर्य को जल अर्पित करें और आदित्य हृदय स्तोत्र का पाठ करें।',
    Mo: 'सोमवार को शिवलिंग पर जल/कच्चा दूध अर्पित करें और रात्रि में 10 मिनट शांत प्राणायाम करें।',
    Ma: 'मंगलवार को हनुमान चालीसा का पाठ करें तथा क्रोध व जल्दबाज़ी के निर्णयों से बचें।',
    Me: 'बुधवार को गौ-सेवा (हरा चारा) करें तथा आर्थिक लेन-देन व अनुबंध लिखित रूप में रखें।',
    Ju: 'गुरुवार को चने की दाल व पीले फल का दान करें तथा गुरु/वरिष्ठों का आशीर्वाद लें।',
    Ve: 'शुक्रवार को घर में स्वच्छता, सुगंध एवं परिवार के साथ सौम्य संवाद का नियम बनाएं।',
    Sa: 'शनिवार को पीपल के नीचे सरसों के तेल का दीपक जलाएं व श्रमजीवी वर्ग की सहायता करें।',
    Ra: 'राहु शांति हेतु पक्षियों को सतनाजा डालें और भ्रम या अनैतिक शॉर्टकट से दूर रहें।',
    Ke: 'केतु शांति हेतु गणेश अथर्वशीर्ष का पाठ करें और आध्यात्मिक एकाग्रता बनाए रखें।'
  };

  const DEFAULT_REMEDIES_LIST = [
    'प्रातः सूर्योदय के समय 27 या 108 बार गायत्री मंत्र का शांत चित्त से जप करें।',
    'प्रत्येक गुरुवार को पीले फल या चने की दाल का दान करें और गुरुजनों का सम्मान रखें।',
    'शनिवार संध्या को पीपल के समीप सरसों के तेल का दीपक जलाकर गरीब/श्रमजीवी की सहायता करें।'
  ];

  const STATE_BADGE_MAP = {
    FULL_MATCH: { label: 'पूर्ण मेल', bg: '#EAF6EE', fg: '#1E6B3A', bd: '#B7DEC5' },
    PARTIAL_MATCH: { label: 'आंशिक मेल', bg: '#FEF6E4', fg: '#9C6A14', bd: '#E8CF96' },
    CONFLICTING_INDICATIONS: { label: 'विरोधाभासी', bg: '#FFF1E6', fg: '#B84A0E', bd: '#F2C09B' },
    INSUFFICIENT_DATA: { label: 'आंशिक डेटा', bg: '#EBF3FB', fg: '#2C5282', bd: '#BDD4EC' },
    NO_MATCH: { label: 'सामान्य', bg: '#F3ECE0', fg: '#6E5D53', bd: '#E4D7C1' }
  };

  const boundControllers = new WeakMap();

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatShortDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
    const months = ['जन', 'फर', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function getActiveDashaInfo(chart) {
    const mds = chart?.vimshottari?.mahadashas || chart?.dasha?.mahadashas || [];
    if (!Array.isArray(mds) || mds.length === 0) {
      return { md: null, ad: null, label: '—' };
    }
    const nowMs = Date.now();
    const curMd = mds.find((m) => Date.parse(m.startUtc) <= nowMs && nowMs < Date.parse(m.endUtc)) || mds[0];
    const ads = curMd?.antardashas || [];
    const curAd = ads.find((a) => Date.parse(a.startUtc) <= nowMs && nowMs < Date.parse(a.endUtc)) || ads[0] || null;
    const mdLord = curMd?.lordHi || curMd?.lord || '—';
    const adLord = curAd?.lordHi || curAd?.lord || '—';
    const periodStr = curAd && curAd.startUtc && curAd.endUtc
      ? ` (${formatShortDate(curAd.startUtc)} – ${formatShortDate(curAd.endUtc)})`
      : '';
    return {
      md: curMd,
      ad: curAd,
      label: `${mdLord} महादशा / ${adLord} अंतरदशा${periodStr}`
    };
  }

  function normalizeState(consultState) {
    const s = consultState && typeof consultState === 'object' ? consultState : {};
    return {
      collapsed: Boolean(s.collapsed),
      activeChipId: s.activeChipId || '',
      question: s.question != null ? String(s.question) : '',
      loading: Boolean(s.loading),
      error: s.error ? String(s.error) : '',
      result: s.result || null,
      bhavaSiddhi: s.bhavaSiddhi || s.result?.bhavaSiddhi || null,
      showResult: s.showResult !== false,
      feePopoverOpen: Boolean(s.feePopoverOpen),
      feeAmount: s.feeAmount != null ? String(s.feeAmount) : '',
      paymentStatus: s.paymentStatus || 'paid',
      followUpDate: s.followUpDate || '',
      consultNote: s.consultNote != null ? String(s.consultNote) : '',
      savingFee: Boolean(s.savingFee),
      statusMsg: s.statusMsg ? String(s.statusMsg) : '',
      waCopied: Boolean(s.waCopied)
    };
  }

  function pickProofTag(sutra) {
    if (!sutra || typeof sutra !== 'object') return 'कुंडली गणना';
    if (sutra.chartProof?.summaryHi) return String(sutra.chartProof.summaryHi);
    if (Array.isArray(sutra.chartProof?.chips) && sutra.chartProof.chips.length > 0) {
      return String(sutra.chartProof.chips[0]);
    }
    if (sutra.chart_proof) return String(sutra.chart_proof);
    if (Array.isArray(sutra.matchedConditions) && sutra.matchedConditions.length > 0) {
      return String(sutra.matchedConditions[0]);
    }
    if (sutra.granth || sutra.source_book) {
      return String(sutra.granth || sutra.source_book);
    }
    const badge = STATE_BADGE_MAP[sutra.state] || STATE_BADGE_MAP.NO_MATCH;
    return badge.label;
  }

  function pickCrispText(sutra) {
    if (!sutra || typeof sutra !== 'object') return '';
    const raw = sutra.simple_hi || sutra.titleHi || sutra.summaryHi || sutra.meaning_hi || sutra.phala_hi || sutra.title || sutra.sutra_id || '';
    const clean = String(raw).replace(/\s+/g, ' ').trim();
    return clean.length > 160 ? `${clean.slice(0, 157)}…` : clean;
  }

  function extractTop5AndRemedies(result, chart) {
    if (!result) {
      return { points: [], remedies: [], categoryHi: '' };
    }

    let pool = [];
    if (Array.isArray(result.buckets?.FULL_MATCH) && result.buckets.FULL_MATCH.length > 0) {
      pool = pool.concat(result.buckets.FULL_MATCH);
    }
    if (Array.isArray(result.buckets?.PARTIAL_MATCH) && pool.length < 5) {
      pool = pool.concat(result.buckets.PARTIAL_MATCH);
    }
    if (pool.length === 0 && Array.isArray(result.evaluatedSutras)) {
      const nonNoMatch = result.evaluatedSutras.filter((s) => s && s.state !== 'NO_MATCH');
      pool = nonNoMatch.length > 0 ? nonNoMatch : result.evaluatedSutras;
    }

    const seenTexts = new Set();
    const points = [];
    for (let i = 0; i < pool.length && points.length < 5; i++) {
      const s = pool[i];
      const text = pickCrispText(s);
      if (!text || seenTexts.has(text)) continue;
      seenTexts.add(text);
      const st = STATE_BADGE_MAP[s.state] || STATE_BADGE_MAP.PARTIAL_MATCH;
      points.push({
        id: s.sutra_id || `pt_${i + 1}`,
        text,
        proof: pickProofTag(s),
        stateLabel: st.label,
        stateTone: st
      });
    }

    const remedySet = new Set();
    const remedies = [];
    const remedySource = pool.length > 0 ? pool : (result.evaluatedSutras || []);
    for (let i = 0; i < remedySource.length && remedies.length < 3; i++) {
      const s = remedySource[i];
      const rem = s?.remedy_hi || s?.upay_hi || (typeof s?.remedies === 'string' ? s.remedies : '');
      if (rem) {
        const cleanRem = String(rem).replace(/\s+/g, ' ').trim();
        if (cleanRem && !remedySet.has(cleanRem)) {
          remedySet.add(cleanRem);
          remedies.push(cleanRem);
        }
      } else if (Array.isArray(s?.remedies)) {
        for (const rItem of s.remedies) {
          const cleanRem = String(rItem || '').replace(/\s+/g, ' ').trim();
          if (cleanRem && !remedySet.has(cleanRem) && remedies.length < 3) {
            remedySet.add(cleanRem);
            remedies.push(cleanRem);
          }
        }
      }
    }

    if (remedies.length < 3 && chart) {
      const dasha = getActiveDashaInfo(chart);
      const mdCode = dasha.md?.lordCode || dasha.md?.lord;
      const adCode = dasha.ad?.lordCode || dasha.ad?.lord;
      if (mdCode && FALLBACK_REMEDIES_BY_LORD[mdCode] && !remedySet.has(FALLBACK_REMEDIES_BY_LORD[mdCode])) {
        remedySet.add(FALLBACK_REMEDIES_BY_LORD[mdCode]);
        remedies.push(FALLBACK_REMEDIES_BY_LORD[mdCode]);
      }
      if (remedies.length < 3 && adCode && FALLBACK_REMEDIES_BY_LORD[adCode] && !remedySet.has(FALLBACK_REMEDIES_BY_LORD[adCode])) {
        remedySet.add(FALLBACK_REMEDIES_BY_LORD[adCode]);
        remedies.push(FALLBACK_REMEDIES_BY_LORD[adCode]);
      }
    }

    for (const defRem of DEFAULT_REMEDIES_LIST) {
      if (remedies.length >= 3) break;
      if (!remedySet.has(defRem)) {
        remedySet.add(defRem);
        remedies.push(defRem);
      }
    }

    const categoryHi = result.classification?.primaryCategory?.titleHi || 'सामान्य परामर्श';
    return { points, remedies: remedies.slice(0, 3), categoryHi };
  }

  function extractBhavaSiddhiWindows(bhavaSiddhi) {
    if (!bhavaSiddhi) return [];
    const rawList = Array.isArray(bhavaSiddhi)
      ? bhavaSiddhi
      : (bhavaSiddhi.windows || bhavaSiddhi.upcomingWindows || bhavaSiddhi.periods || bhavaSiddhi.items || []);
    if (!Array.isArray(rawList)) return [];

    return rawList.slice(0, 6).map((w) => {
      const startIso = w.startIso || w.startDate || w.start || w.from || '';
      const endIso = w.endIso || w.endDate || w.end || w.to || '';
      const scoreVal = w.scorePct ?? w.score ?? w.strengthPct ?? w.probability ?? null;
      const scoreNum = scoreVal != null && Number.isFinite(Number(scoreVal)) ? Math.round(Number(scoreVal)) : null;
      const rulesRaw = w.activeRules || w.rules || w.yogas || w.reasons || [];
      const rulesList = Array.isArray(rulesRaw)
        ? rulesRaw.map((r) => (typeof r === 'string' ? r : (r.titleHi || r.nameHi || r.label || r.rule || ''))).filter(Boolean)
        : (typeof rulesRaw === 'string' ? [rulesRaw] : []);
      const dashaSupport = w.dashaSupport || w.dasha || w.dashaLabel || w.dashaHi || '';
      return {
        startIso,
        endIso,
        rangeText: `${startIso ? formatShortDate(startIso) : '—'} – ${endIso ? formatShortDate(endIso) : '—'}`,
        scoreNum,
        rulesList: rulesList.slice(0, 3),
        dashaSupport: typeof dashaSupport === 'string' ? dashaSupport : (dashaSupport?.label || dashaSupport?.summaryHi || '')
      };
    });
  }

  function buildWhatsAppSummary(rec, chart, consultState) {
    const st = normalizeState(consultState);
    const clientName = rec?.display_name ? `${rec.display_name} जी` : 'जातक जी';
    const lagnaHi = chart?.lagna?.signHi || '—';
    const mo = chart?.planets?.Mo || {};
    const rashiHi = mo.signHi || '—';
    const nakHi = mo.nakshatraHi ? `${mo.nakshatraHi}${mo.pada ? `-${mo.pada}` : ''}` : '—';
    const dasha = getActiveDashaInfo(chart);
    const extracted = extractTop5AndRemedies(st.result, chart);
    const windows = extractBhavaSiddhiWindows(st.bhavaSiddhi);

    const lines = [
      `🙏 नमस्कार ${clientName},`,
      '',
      `*${BRAND_INFO.centerName}*`,
      `${BRAND_INFO.astrologer} · 📞 ${BRAND_INFO.phone}`,
      `_${BRAND_INFO.tagline}_`,
      '',
      `*कुंडली मुख्य विवरण:*`,
      `• लग्न: ${lagnaHi} | राशि: ${rashiHi} | नक्षत्र: ${nakHi}`,
      `• वर्तमान दशा: ${dasha.label}`
    ];

    if (st.question) {
      lines.push('', `*आपका प्रश्न:* ${st.question}`);
    }

    if (windows.length > 0) {
      lines.push('', '*भाव सिद्धि काल (प्रमुख समय):*');
      windows.slice(0, 3).forEach((w) => {
        const sc = w.scoreNum != null ? ` (${w.scoreNum}%)` : '';
        lines.push(`• ${w.rangeText}${sc}${w.dashaSupport ? ` — ${w.dashaSupport}` : ''}`);
      });
    }

    if (extracted.points.length > 0) {
      lines.push('', `*मुख्य ${extracted.points.length} फलादेश बिंदु:*`);
      extracted.points.forEach((pt, idx) => {
        lines.push(`${idx + 1}. ${pt.text} _(${pt.proof})_`);
      });
    }

    if (extracted.remedies.length > 0) {
      lines.push('', '*प्रमुख सात्विक उपाय:*');
      extracted.remedies.forEach((rem) => {
        lines.push(`• ${rem}`);
      });
    }

    if (st.followUpDate) {
      lines.push('', `📅 *अगला फॉलो-अप:* ${formatShortDate(st.followUpDate)}`);
    }

    lines.push('', `किसी भी शंका या विस्तृत अनुष्ठान हेतु संपर्क करें: ${BRAND_INFO.phone}`);
    return lines.join('\n');
  }

  /**
   * Render the ultra-slim 1-row Consultation Action Bar + floating result/fee popover.
   * @param {Object} rec
   * @param {Object} chart
   * @param {Object} consultState
   * @returns {string} HTML string
   */
  function renderLiveConsultStrip(rec, chart, consultState) {
    const st = normalizeState(consultState);
    const clientName = rec?.display_name || 'जातक';
    const extracted = extractTop5AndRemedies(st.result, chart);
    const windows = extractBhavaSiddhiWindows(st.bhavaSiddhi);
    const hasResultData = Boolean(st.result || windows.length > 0);
    const shouldShowPopover = st.loading || Boolean(st.error) || (hasResultData && st.showResult !== false);

    const chipsHtml = QUICK_CHIPS.map((chip) => {
      const isActive = st.activeChipId === chip.id;
      return `
        <button
          type="button"
          class="lc-compact-chip ${isActive ? 'active' : ''}"
          data-lc-chip="${esc(chip.id)}"
          data-lc-prompt="${esc(chip.prompt)}"
          title="${esc(chip.prompt)}"
        ><span>${chip.icon}</span><span>${esc(chip.label)}</span></button>`;
    }).join('');

    const bhavaSiddhiHtml = windows.length > 0
      ? `
        <div class="lc-bhava-siddhi-box">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <strong style="font-size:12.5px;color:#7C2D12">⏳ भाव सिद्धि काल (कब-कब समय आ रहा है)</strong>
            <span style="font-size:11px;color:#78350F;font-weight:600">${windows.length} प्रमुख योग काल</span>
          </div>
          <div class="lc-bhava-siddhi-grid">
            ${windows.map((w) => `
              <div class="lc-bhava-window-card">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:3px">
                  <strong style="color:#7A1E1E">${esc(w.rangeText)}</strong>
                  ${w.scoreNum != null ? `<span style="padding:1px 6px;border-radius:999px;background:#EAF6EE;color:#1E6B3A;font-weight:700;font-size:10.5px">${w.scoreNum}%</span>` : ''}
                </div>
                ${w.dashaSupport ? `<div style="font-size:11px;color:#1E3A8A;font-weight:600">दशा: ${esc(w.dashaSupport)}</div>` : ''}
                ${w.rulesList.length ? `<div style="font-size:10.5px;color:#57534E;margin-top:2px">• ${w.rulesList.map((r) => esc(r)).join(' · ')}</div>` : ''}
              </div>
            `).join('')}
          </div>
        </div>`
      : '';

    const resultBodyHtml = st.loading
      ? `<div style="padding:14px;border-radius:8px;background:var(--bg-subtle, #F3ECE0);color:var(--kumkum, #7A1E1E);font-size:13px;font-weight:600">⏳ कुंडली के 3,659+ सूत्रों व गोचर से भाव सिद्धि काल एवं मुख्य 5 बिंदु निकाले जा रहे हैं…</div>`
      : st.error
        ? `<div style="padding:10px 12px;border-radius:8px;background:var(--varjit-bg, #FDECEC);color:var(--varjit-fg, #9E1C1C);border:1px solid #F3BDBD;font-size:12.5px">⚠️ ${esc(st.error)}</div>`
        : `
          ${bhavaSiddhiHtml}
          ${st.result ? `
            <div style="display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:10px">
              <div style="background:var(--bg-parchment, #FAF6EE);border:1px solid var(--border-sandal, #E4D7C1);border-radius:9px;padding:9px 11px">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">
                  <strong style="font-size:12.5px;color:var(--kumkum, #7A1E1E)">⚡ शीर्ष ${extracted.points.length || 0} सटीक बिंदु</strong>
                  <span style="font-size:11px;padding:1px 7px;border-radius:999px;background:var(--bg-subtle, #F3ECE0);color:var(--ink-muted, #6E5D53);font-weight:600">${esc(extracted.categoryHi)}</span>
                </div>
                ${extracted.points.length > 0
                  ? `<ol style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px">
                      ${extracted.points.map((pt) => `
                        <li style="font-size:12.5px;line-height:1.4;color:var(--ink-primary, #2B211C)">
                          <span style="font-weight:600">${esc(pt.text)}</span>
                          <span style="display:inline-flex;align-items:center;gap:3px;margin-left:5px;padding:1px 6px;border-radius:999px;font-size:10.5px;font-weight:600;background:${pt.stateTone.bg};color:${pt.stateTone.fg};border:1px solid ${pt.stateTone.bd};vertical-align:middle">✓ ${esc(pt.proof)}</span>
                        </li>`).join('')}
                    </ol>`
                  : `<div style="font-size:12px;color:var(--ink-muted, #6E5D53)">इस प्रश्न पर स्पष्ट सूत्र नहीं मिला — कृपया शब्द बदलकर पुनः जांचें।</div>`}
              </div>

              <div style="background:#FFFBF2;border:1px solid #E8CF96;border-radius:9px;padding:9px 11px">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
                  <strong style="font-size:12.5px;color:#8A5A10">🪔 शीर्ष 3 सात्विक उपाय</strong>
                  <span style="font-size:10.5px;color:var(--ink-muted, #6E5D53)">तुरंत करने योग्य</span>
                </div>
                <ul style="margin:0;padding-left:16px;display:flex;flex-direction:column;gap:5px">
                  ${extracted.remedies.map((rem) => `
                    <li style="font-size:12px;line-height:1.4;color:var(--ink-primary, #2B211C)">${esc(rem)}</li>`).join('')}
                </ul>
              </div>
            </div>` : ''}`;

    const resultPopoverHtml = shouldShowPopover
      ? `
        <div class="lc-result-popover" data-lc-role="result-popover" role="dialog" aria-label="परामर्श विश्लेषण">
          <div class="lc-result-popover-head">
            <div style="display:flex;align-items:center;gap:8px;min-width:0">
              <strong style="font-size:13.5px;color:var(--kumkum, #7A1E1E)">⚡ ${esc(clientName)} — लाइव परामर्श निष्कर्ष</strong>
              ${st.question ? `<span style="font-size:11.5px;color:var(--ink-muted, #6E5D53);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(st.question)}</span>` : ''}
            </div>
            <button type="button" class="lc-result-close-btn" data-lc-action="close-result">× बंद करें</button>
          </div>
          ${resultBodyHtml}
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:8px;border-top:1px dashed var(--border-sandal, #E4D7C1)">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <button type="button" class="lc-compact-btn ${st.waCopied ? 'primary' : ''}" data-lc-action="copy-wa">${st.waCopied ? '✓ WhatsApp कॉपी हो गया' : '📲 WhatsApp सारांश कॉपी'}</button>
              <button type="button" class="lc-compact-btn gold" data-lc-action="toggle-fee">💰 दक्षिणा व फॉलो-अप सेव</button>
            </div>
            <span style="font-size:11px;color:var(--ink-muted, #6E5D53)">${esc(BRAND_INFO.centerName)} · ${esc(BRAND_INFO.astrologer)} · ${esc(BRAND_INFO.phone)}</span>
          </div>
        </div>`
      : '';

    const feePopoverHtml = st.feePopoverOpen
      ? `
        <div class="lc-fee-popover" data-lc-role="fee-popover">
          <span style="font-size:12px;font-weight:700;color:var(--kumkum, #7A1E1E)">💰 दक्षिणा व फॉलो-अप:</span>
          <input
            type="number"
            min="0"
            data-lc-role="fee-amount"
            value="${esc(st.feeAmount)}"
            placeholder="दक्षिणा (₹)"
            style="width:100px;padding:5px 8px;border-radius:6px;border:1px solid var(--border-sandal, #E4D7C1);background:#FFFDF9;font-size:12.5px"
          >
          <select
            data-lc-role="pay-status"
            style="padding:5px 8px;border-radius:6px;border:1px solid var(--border-sandal, #E4D7C1);background:#FFFDF9;font-size:12.5px"
          >
            <option value="paid" ${st.paymentStatus === 'paid' ? 'selected' : ''}>प्राप्त (Paid)</option>
            <option value="pending" ${st.paymentStatus === 'pending' ? 'selected' : ''}>बकाया (Pending)</option>
            <option value="waived" ${st.paymentStatus === 'waived' ? 'selected' : ''}>निःशुल्क</option>
          </select>
          <input
            type="date"
            data-lc-role="followup-date"
            value="${esc(st.followUpDate)}"
            title="अगली फॉलो-अप तारीख"
            style="padding:5px 8px;border-radius:6px;border:1px solid var(--border-sandal, #E4D7C1);background:#FFFDF9;font-size:12.5px"
          >
          <input
            type="text"
            data-lc-role="consult-note"
            value="${esc(st.consultNote)}"
            placeholder="संक्षिप्त नोट / दिया गया उपाय…"
            style="flex:1;min-width:160px;padding:5px 8px;border-radius:6px;border:1px solid var(--border-sandal, #E4D7C1);background:#FFFDF9;font-size:12.5px"
          >
          <button
            type="button"
            class="button button-primary small"
            data-lc-action="save-consult"
            ${st.savingFee ? 'disabled' : ''}
          >${st.savingFee ? 'सेव…' : '💾 सेव'}</button>
          <button
            type="button"
            class="button button-quiet small"
            data-lc-action="toggle-fee"
          >×</button>
        </div>`
      : '';

    return `
      <div class="lc-drawer-strip" data-lc-root="true">
        <div class="lc-compact-bar">
          <div class="lc-compact-chips">${chipsHtml}</div>
          <input
            type="text"
            class="lc-compact-input"
            data-lc-role="question-input"
            data-lc-input="1"
            value="${esc(st.question)}"
            placeholder="प्रश्न लिखें (उदा. विवाह कब होगा? नौकरी/धन योग?)…"
          >
          <div class="lc-compact-actions">
            <button
              type="button"
              class="lc-compact-btn primary"
              data-lc-action="analyze"
              ${st.loading ? 'disabled' : ''}
            >${st.loading ? '⏳…' : '⚡ भाव सिद्धि व 5 बिंदु'}</button>
            ${hasResultData && st.showResult === false
              ? `<button type="button" class="lc-compact-btn" data-lc-action="open-result" title="निष्कर्ष पुनः खोलें">📊 उत्तर</button>`
              : ''}
            <button type="button" class="lc-compact-btn ${st.waCopied ? 'primary' : ''}" data-lc-action="copy-wa" title="WhatsApp सारांश कॉपी">${st.waCopied ? '✓ WA' : '📲 WA'}</button>
            <button type="button" class="lc-compact-btn" data-lc-action="pdf-2page" title="2-पेज WhatsApp PDF">📄 2P</button>
            <button type="button" class="lc-compact-btn" data-lc-action="pdf-56page" title="56-पेज बृहत् PDF">🖨️ 56P</button>
            <button type="button" class="lc-compact-btn gold" data-lc-action="toggle-fee" title="दक्षिणा व फॉलो-अप सेव">💰 ₹</button>
            ${st.statusMsg ? `<span class="lc-compact-status">${esc(st.statusMsg)}</span>` : ''}
          </div>
        </div>
        ${resultPopoverHtml}
        ${feePopoverHtml}
      </div>
    `;
  }

  /**
   * Bind CSP-safe delegated event handlers on a container hosting renderLiveConsultStrip.
   * @param {HTMLElement} container
   * @param {Object} opts
   * @returns {Object} controller
   */
  function bindLiveConsultEvents(container, opts) {
    if (!container) return null;

    const prevController = boundControllers.get(container);
    if (prevController && typeof prevController.destroy === 'function') {
      prevController.destroy();
    }

    const options = opts && typeof opts === 'object' ? opts : {};
    let currentRec = options.rec || {};
    let currentChart = options.chart || {};
    let state = normalizeState(options.consultState || (typeof options.getState === 'function' ? options.getState() : {}));

    function notifyToast(msg, isError) {
      if (typeof options.onToast === 'function') {
        options.onToast(msg, Boolean(isError));
      }
    }

    function syncAndRender(patch) {
      state = normalizeState({ ...state, ...(patch || {}) });
      if (typeof options.onStateChange === 'function') {
        options.onStateChange({ ...state });
      }
      if (typeof options.rerender === 'function') {
        options.rerender({ ...state });
      } else {
        container.innerHTML = renderLiveConsultStrip(currentRec, currentChart, state);
      }
    }

    async function runAnalyze() {
      const q = (state.question || '').trim() || 'समग्र जीवन, करियर व विवाह';
      syncAndRender({ question: q, loading: true, showResult: true, error: '', statusMsg: '', waCopied: false });
      try {
        let res = null;
        if (typeof options.onAnalyze === 'function') {
          res = await options.onAnalyze(q, { ...state }, currentRec, currentChart);
        } else if (global.astroAPI && typeof global.astroAPI.evaluateQuestion === 'function') {
          res = await global.astroAPI.evaluateQuestion({ chartId: currentRec?.id, question: q });
        } else {
          throw new Error('प्रश्न विश्लेषण इंजन उपलब्ध नहीं है।');
        }
        if (res && res.error) {
          throw new Error(res.error);
        }
        syncAndRender({
          loading: false,
          result: res,
          bhavaSiddhi: res?.bhavaSiddhi || state.bhavaSiddhi || null,
          showResult: true,
          error: ''
        });
      } catch (err) {
        const msg = err?.message || String(err || 'विश्लेषण में त्रुटि हुई');
        syncAndRender({ loading: false, showResult: true, error: msg });
        notifyToast(msg, true);
      }
    }

    async function runCopyWhatsApp() {
      const summaryText = buildWhatsAppSummary(currentRec, currentChart, state);
      try {
        if (typeof options.onCopyWhatsApp === 'function') {
          await options.onCopyWhatsApp(summaryText, { ...state });
        } else if (global.navigator?.clipboard?.writeText) {
          await global.navigator.clipboard.writeText(summaryText);
        } else {
          throw new Error('क्लिपबोर्ड उपलब्ध नहीं है।');
        }
        syncAndRender({ waCopied: true, statusMsg: 'WA कॉपी!' });
        notifyToast('WhatsApp सारांश कॉपी हो गया — अब सीधे पेस्ट करके भेजें!');
      } catch (err) {
        const msg = err?.message || 'WhatsApp संदेश कॉपी नहीं हो सका।';
        syncAndRender({ error: msg, showResult: true });
        notifyToast(msg, true);
      }
    }

    async function runPdf2Page() {
      const summaryText = buildWhatsAppSummary(currentRec, currentChart, state);
      const export2pFn = options.onExport2PagePdf || options.onExportWhatsAppPdf;
      try {
        if (typeof export2pFn === 'function') {
          await export2pFn(summaryText, { ...state }, currentRec, currentChart);
          syncAndRender({ statusMsg: '2P PDF तैयार!' });
          return;
        }
        if (global.ReportTemplates && typeof global.ReportTemplates.buildCustomPdfHtml === 'function' && global.astroAPI?.exportChartPdf) {
          const html = global.ReportTemplates.buildCustomPdfHtml(
            currentRec,
            currentChart,
            {
              presetId: 'whatsapp_2page',
              secPanchang: true,
              secPlanets: true,
              secDasha: true,
              secNichod: true,
              astrologerApproved: true,
              approvedFindings: summaryText
            },
            options.pdfHelpers || {}
          );
          const safeName = `${String(currentRec?.display_name || 'Kundli').replace(/[^a-zA-Z0-9_\u0900-\u097F-]+/g, '_')}_WhatsApp_2Page.pdf`;
          const r = await global.astroAPI.exportChartPdf({ html, defaultFileName: safeName });
          if (r?.error) throw new Error(r.error);
          if (!r?.canceled) {
            syncAndRender({ statusMsg: '2P PDF सेव!' });
            notifyToast('2-पेज WhatsApp PDF सेव हो गई!');
          }
          return;
        }
        throw new Error('2-पेज PDF टेम्पलेट उपलब्ध नहीं है।');
      } catch (err) {
        const msg = err?.message || '2-पेज PDF बनाने में त्रुटि हुई।';
        syncAndRender({ error: msg, showResult: true });
        notifyToast(msg, true);
      }
    }

    async function runPdf56Page() {
      const export56pFn = options.onExport56PagePdf || options.onExportClassicPdf;
      try {
        if (typeof export56pFn === 'function') {
          await export56pFn({ ...state }, currentRec, currentChart);
          syncAndRender({ statusMsg: '56P PDF शुरू!' });
          return;
        }
        const classicBtn = global.document?.getElementById('plRibbonPdfBtn');
        if (classicBtn) {
          classicBtn.click();
          return;
        }
        throw new Error('56-पेज PDF एक्सपोर्ट उपलब्ध नहीं है।');
      } catch (err) {
        const msg = err?.message || '56-पेज PDF बनाने में त्रुटि हुई।';
        syncAndRender({ error: msg, showResult: true });
        notifyToast(msg, true);
      }
    }

    async function runSaveConsult() {
      const payload = {
        clientId: currentRec?.client_id,
        topic: (state.question || 'लाइव परामर्श').slice(0, 160),
        notes: (state.consultNote || '').trim() || (state.question || '').trim() || 'लाइव परामर्श सत्र',
        feeAmount: state.feeAmount,
        paymentStatus: state.paymentStatus || 'paid',
        followUpAt: state.followUpDate || ''
      };
      const saveFn = options.onSaveConsultation || options.onSaveConsult;
      syncAndRender({ savingFee: true, error: '' });
      try {
        if (typeof saveFn === 'function') {
          await saveFn(payload, { ...state });
        } else if (global.astroAPI && typeof global.astroAPI.saveConsultation === 'function') {
          const r = await global.astroAPI.saveConsultation(payload);
          if (r?.error) throw new Error(r.error);
        } else {
          throw new Error('परामर्श सेव API उपलब्ध नहीं है।');
        }
        syncAndRender({
          savingFee: false,
          feePopoverOpen: false,
          statusMsg: 'दक्षिणा सेव!'
        });
        notifyToast('दक्षिणा, नोट्स और फॉलो-अप तारीख सेव हो गई!');
      } catch (err) {
        const msg = err?.message || 'दक्षिणा सेव करने में त्रुटि हुई।';
        syncAndRender({ savingFee: false, error: msg, showResult: true });
        notifyToast(msg, true);
      }
    }

    function handleClick(e) {
      const target = e.target && typeof e.target.closest === 'function' ? e.target : null;
      if (!target) return;

      const chipEl = target.closest('[data-lc-chip]');
      if (chipEl && container.contains(chipEl)) {
        const chipId = chipEl.getAttribute('data-lc-chip') || '';
        const prompt = chipEl.getAttribute('data-lc-prompt') || '';
        syncAndRender({ activeChipId: chipId, question: prompt, statusMsg: '', waCopied: false });
        return;
      }

      const actionEl = target.closest('[data-lc-action]');
      if (!actionEl || !container.contains(actionEl)) return;

      const action = actionEl.getAttribute('data-lc-action');
      if (action === 'toggle-collapse') {
        syncAndRender({ collapsed: !state.collapsed });
      } else if (action === 'analyze') {
        runAnalyze();
      } else if (action === 'close-result') {
        syncAndRender({ showResult: false, error: '' });
      } else if (action === 'open-result') {
        syncAndRender({ showResult: true });
      } else if (action === 'copy-wa') {
        runCopyWhatsApp();
      } else if (action === 'pdf-2page') {
        runPdf2Page();
      } else if (action === 'pdf-56page') {
        runPdf56Page();
      } else if (action === 'toggle-fee') {
        syncAndRender({ feePopoverOpen: !state.feePopoverOpen, statusMsg: '' });
      } else if (action === 'save-consult') {
        runSaveConsult();
      }
    }

    function handleInput(e) {
      const el = e.target;
      if (!el || !el.getAttribute) return;
      const role = el.getAttribute('data-lc-role');
      if (!role) return;

      if (role === 'question-input') {
        state.question = el.value;
        state.waCopied = false;
      } else if (role === 'fee-amount') {
        state.feeAmount = el.value;
      } else if (role === 'consult-note') {
        state.consultNote = el.value;
      } else if (role === 'followup-date') {
        state.followUpDate = el.value;
      }
      if (typeof options.onStateChange === 'function') {
        options.onStateChange({ ...state });
      }
    }

    function handleChange(e) {
      const el = e.target;
      if (!el || !el.getAttribute) return;
      const role = el.getAttribute('data-lc-role');
      if (!role) return;

      if (role === 'pay-status') {
        state.paymentStatus = el.value;
      } else if (role === 'followup-date') {
        state.followUpDate = el.value;
      }
      if (typeof options.onStateChange === 'function') {
        options.onStateChange({ ...state });
      }
    }

    function handleKeydown(e) {
      if (e.key === 'Escape' && state.showResult !== false && (state.result || state.bhavaSiddhi || state.error)) {
        syncAndRender({ showResult: false, error: '' });
        return;
      }
      if (e.key !== 'Enter') return;
      const el = e.target;
      if (!el || !el.getAttribute) return;
      const role = el.getAttribute('data-lc-role');
      if (role === 'question-input') {
        e.preventDefault();
        runAnalyze();
      }
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('input', handleInput);
    container.addEventListener('change', handleChange);
    container.addEventListener('keydown', handleKeydown);

    const controller = {
      getState: () => ({ ...state }),
      setState: (patch) => syncAndRender(patch),
      updateContext: ({ rec, chart, consultState } = {}) => {
        if (rec) currentRec = rec;
        if (chart) currentChart = chart;
        if (consultState) state = normalizeState(consultState);
        syncAndRender();
      },
      buildWhatsAppSummary: () => buildWhatsAppSummary(currentRec, currentChart, state),
      destroy: () => {
        container.removeEventListener('click', handleClick);
        container.removeEventListener('input', handleInput);
        container.removeEventListener('change', handleChange);
        container.removeEventListener('keydown', handleKeydown);
        boundControllers.delete(container);
      }
    };

    boundControllers.set(container, controller);
    return controller;
  }

  const api = {
    BRAND_INFO,
    QUICK_CHIPS,
    renderLiveConsultStrip,
    bindLiveConsultEvents,
    extractTop5AndRemedies,
    buildWhatsAppSummary
  };

  global.LiveConsultDrawer = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
