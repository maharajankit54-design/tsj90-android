'use strict';
(function initPl9DualBridge(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(globalThis);
  } else {
    root.Pl9DualBridge = factory(root);
  }
})(typeof window !== 'undefined' ? window : globalThis, function createPl9DualBridge(global) {
  const VERSION = '2.0.0-tsj90-complete';
  let activeStore = null;
  let boundHost = null;
  let boundClickHandler = null;
  let currentHost = null;
  let currentAppCtx = null;
  let activeModalHtml = '';
  let activeToastMsg = '';
  let explorerBoundHost = null;
  let classicViewHandle = null;
  let gocharFetchKey = '';
  let gocharReqSeq = 0;
  let rectifyReqSeq = 0;

  function getLang() {
    return global.TsjI18n?.getLang?.() || 'en';
  }

  function t(key, fallback) {
    if (global.TsjI18n?.t) {
      const val = global.TsjI18n.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function getWorksheetStore() {
    if (!activeStore && global.Pl9WorksheetEngine?.createStore) {
      activeStore = global.Pl9WorksheetEngine.createStore();
    }
    return activeStore;
  }

  function parseSlotNumber(wsId) {
    if (typeof wsId === 'number' && Number.isFinite(wsId)) return wsId;
    const m = String(wsId || '').match(/(\d+)/);
    return m ? Math.max(1, Math.min(300, Number(m[1]))) : 1;
  }

  function getActiveSlot() {
    const prefs = global.Pl9CoreState?.getPrefs?.() || {};
    return Number(prefs.activeWorksheetSlot || prefs.homeWorksheetSlot || 1);
  }

  function getChartId(ctx) {
    const rec = ctx?.rec || {};
    return String(rec.id || rec.chartId || ctx?.chart?.id || 'active_chart');
  }

  function parseStrictBool(val) {
    if (typeof val === 'boolean') return val;
    if (typeof val === 'number') return val === 1 ? true : (val === 0 ? false : null);
    if (typeof val === 'string') {
      const low = val.trim().toLowerCase();
      if (low === 'true' || low === '1' || low === 'yes' || low === 'on') return true;
      if (low === 'false' || low === '0' || low === 'no' || low === 'off') return false;
    }
    return null;
  }

  function finiteCoord(primary, secondary, fallback) {
    for (const v of [primary, secondary, fallback]) {
      if (v === null || v === undefined || typeof v === 'boolean') continue;
      if (typeof v === 'string' && !v.trim()) continue;
      const n = Number(v);
      if (Number.isFinite(n)) return n;
    }
    return fallback;
  }

  function normalizeBridgeChartStyle(val) {
    if (typeof val !== 'string') return null;
    const low = val.trim().toLowerCase();
    if (low === 'south' || low === 'south_indian' || low === 'south-indian') return 'south';
    if (low === 'north' || low === 'north_indian' || low === 'north-indian') return 'north';
    if (low === 'western' || low === 'western_wheel') return 'western';
    return null;
  }

  function readChartDisplaySettings(ctx) {
    const merged = {};
    try {
      const ls = global.localStorage || (typeof localStorage !== 'undefined' ? localStorage : null);
      if (ls && typeof ls.getItem === 'function') {
        for (const k of ['tsj_settings', 'tsj_chart_settings', 'tsj9_settings_v1']) {
          const raw = ls.getItem(k);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') Object.assign(merged, parsed);
          }
        }
      }
    } catch (_) {}

    if (global.__tsjSettings && typeof global.__tsjSettings === 'object') {
      Object.assign(merged, global.__tsjSettings);
    }
    if (ctx && ctx.settings && typeof ctx.settings === 'object') {
      Object.assign(merged, ctx.settings);
    }

    const out = {};
    let degBool = parseStrictBool(merged.showPlanetDegreesInChart);
    if (degBool === null) degBool = parseStrictBool(merged.chart_show_degrees);
    if (degBool === null) degBool = parseStrictBool(merged.show_degrees);
    if (degBool !== null) out.showPlanetDegreesInChart = degBool;

    let rcBool = parseStrictBool(merged.showRetroCombustBadges);
    if (rcBool === null) rcBool = parseStrictBool(merged.chart_show_retro_combust);
    if (rcBool !== null) out.showRetroCombustBadges = rcBool;

    const st = normalizeBridgeChartStyle(merged.defaultChartStyle || merged.chart_style);
    if (st) out.defaultChartStyle = st;
    return out;
  }

  function getEffectiveChartForPane(panel, ctx, slot) {
    const baseChart = ctx?.chart || null;
    if (!baseChart) return { chart: null, hasOverrides: false, overrideCount: 0 };
    const editor = global.TsjChartEditor;
    if (!editor?.ChartDataOverrideStore?.applyOverridesToView) {
      return { chart: baseChart, hasOverrides: false, overrideCount: 0 };
    }
    const chartId = getChartId(ctx);
    const panelId = panel?.panelId || panel?.id || 'pane_1';
    const overrides = editor.ChartDataOverrideStore.getOverridesMap?.(chartId) || {};
    const count = Object.keys(overrides).length;
    if (!count) return { chart: baseChart, hasOverrides: false, overrideCount: 0 };
    const merged = editor.ChartDataOverrideStore.applyOverridesToView(baseChart, chartId);
    return { chart: merged || baseChart, hasOverrides: true, overrideCount: count };
  }

  function renderComponentByType(panel, ctx) {
    const type = String(panel?.componentType || panel?.type || 'd1_chart');
    const slot = getActiveSlot();
    const panelId = panel?.panelId || panel?.id || type;
    const lang = getLang();
    const eff = getEffectiveChartForPane(panel, ctx, slot);
    const chart = eff.chart;
    const rec = ctx?.rec || null;
    const prefs = global.Pl9CoreState?.getPrefs?.() || { chartStyle: 'north', pastelBg: false, doubleBorders: false, useGlyphs: false };
    const sync = global.Pl9CoreState?.getSyncContext?.() || {};
    const cv = global.Pl9ChartsVargas;
    const dtk = global.Pl9DashaTransitKp;
    const sv = global.Pl9SpecializedVedic;
    const vr = global.TsjVedicRenderers;
    const exp = global.Pl9ExplorersResearch;
    const editor = global.TsjChartEditor;

    if (!chart) {
      return `<div class="pl9-empty-pane">${t('empty.noChart', 'कृपया पहले कोई कुंडली चुनें या नई कुंडली बनाएँ (Select a chart in Shreeji Mode or File → Open Chart).')}</div>`;
    }

    const chartDisplaySettings = readChartDisplaySettings(ctx);
    const effectiveDefaultStyle = chartDisplaySettings.defaultChartStyle || prefs.chartStyle || 'north';
    const vCfg = editor?.ChartVisualStore?.getPaneConfig?.(String(slot), panelId, {
      chartStyle: effectiveDefaultStyle,
      pastelBg: parseStrictBool(prefs.pastelBg) === true,
      doubleBorders: parseStrictBool(prefs.doubleBorders) === true,
      useGlyphs: parseStrictBool(prefs.useGlyphs) === true,
    }) || {};

    // 1. Varga & D1/D9/D150 Charts (with full TSJ 9.0 ChartVisualStore options)
    const vargaMatch = type.match(/^(d\d+)(?:_chart)?$/i) || type.match(/^varga_(d\d+)$/i);
    if (vargaMatch && cv) {
      const code = (vCfg.chartType && /^D\d+$/i.test(vCfg.chartType)) ? vCfg.chartType.toUpperCase() : vargaMatch[1].toUpperCase();
      const vData = cv.buildVargaChartData(chart, code);
      if (!vData || vData.available === false) {
        return `<div class="pl9-empty-pane">${code} डेटा उपलब्ध नहीं (Unavailable — D1 fallback disabled).</div>`;
      }
      const overrideBanner = eff.hasOverrides
        ? `<div class="tsj-override-badge" data-tsj-override-badge="true">✎ ${lang === 'hi' ? 'मैनुअल ओवरराइड सक्रिय' : 'Manual Override Active'} (${eff.overrideCount})</div>`
        : '';
      const resolvedShowDegrees = typeof chartDisplaySettings.showPlanetDegreesInChart === 'boolean'
        ? chartDisplaySettings.showPlanetDegreesInChart
        : (vCfg.showDegrees !== false);
      const resolvedShowRetroCombust = typeof chartDisplaySettings.showRetroCombustBadges === 'boolean'
        ? chartDisplaySettings.showRetroCombustBadges
        : null;
      const svgHtml = cv.renderChartSvg(vData, {
        style: vCfg.chartStyle || effectiveDefaultStyle,
        title: vCfg.title || `${code} Chart`,
        rotateHouse: sync.rotatedHouse || 0,
        rotateSign: sync.rotatedSign || 0,
        useGlyphs: vCfg.useGlyphs != null ? vCfg.useGlyphs : prefs.useGlyphs,
        pastelBg: vCfg.pastelBg != null ? vCfg.pastelBg : prefs.pastelBg,
        doubleBorders: vCfg.doubleBorders != null ? vCfg.doubleBorders : prefs.doubleBorders,
        showDegrees: resolvedShowDegrees,
        showHouseNumbers: vCfg.showHouseNumbers !== false,
        showSignNumbers: vCfg.showSignNumbers !== false,
        showNakshatra: Boolean(vCfg.showNakshatra),
        showRetrograde: resolvedShowRetroCombust !== null ? resolvedShowRetroCombust : (vCfg.showRetrograde !== false),
        showCombustion: resolvedShowRetroCombust !== null ? resolvedShowRetroCombust : (vCfg.showCombustion !== false),
        borderColor: vCfg.borderColor || undefined,
        bgColor: vCfg.bgColor || undefined,
        fontFamily: vCfg.fontFamily || undefined,
        fontSize: vCfg.fontSize || undefined,
        zoom: vCfg.zoom || 1,
        lang,
      });
      return overrideBanner + svgHtml;
    }

    // 2. Default Birth Chart I Panes (Panes 3, 4, 5, 6)
    if (type === 'vimshottari_dasha' || type === 'dasha_table' || type === 'dasha_timeline' || type.includes('dasha')) {
      if (dtk?.computeDashaSystem && dtk?.renderDashaPaneHtml) {
        const sys = panel?.config?.systemId || panel?.settings?.systemId || (type.includes('yogini') ? 'yogini' : (type.includes('ashtottari') ? 'ashtottari' : (type.includes('chara') ? 'chara' : 'vimshottari')));
        const dData = dtk.computeDashaSystem(chart, sys, { targetDate: sync.selectedDate || new Date().toISOString().slice(0, 10), maxLevel: 4 });
        return dtk.renderDashaPaneHtml(dData, { activeSystem: sys, lang });
      }
    }
    if (type === 'planetary_degrees' && cv?.renderPlanetaryDegreesTable) {
      return cv.renderPlanetaryDegreesTable(chart, { useGlyphs: vCfg.useGlyphs != null ? vCfg.useGlyphs : prefs.useGlyphs, lang });
    }
    if ((type === 'planetary_status_strength' || type === 'planetary_strength') && cv?.renderPlanetaryStatusStrengthTable) {
      return cv.renderPlanetaryStatusStrengthTable(chart, { lang });
    }
    if ((type === 'shadbala_bar_chart' || type === 'shadbala_chart' || type === 'shadbala_table') && cv?.renderShadbalaBarChartSvg) {
      return cv.renderShadbalaBarChartSvg(chart, { lang });
    }

    // 3. Alternate Lagnas
    if (type.includes('alternate_lagna') || type === 'arudha_lagna' || type === 'surya_lagna' || type === 'chandra_lagna') {
      if (cv?.computeAlternateLagnas) {
        const al = cv.computeAlternateLagnas(chart);
        const rows = Object.entries(al.lagnas || al).map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${v?.signHi || v?.signName || v?.signNum || '—'}</td><td>${v?.noteHi || v?.method || ''}</td></tr>`).join('');
        return `<table class="pl9-table"><thead><tr><th>Lagna</th><th>Sign</th><th>Basis</th></tr></thead><tbody>${rows}</tbody></table>`;
      }
    }

    // 4. Transits
    if (type.includes('transit') && dtk?.createTransitController && dtk?.renderTransitPanelHtml) {
      const ctrl = dtk.createTransitController(chart, ctx.gocharData || null);
      return dtk.renderTransitPanelHtml(ctrl.getState ? ctrl.getState() : ctrl, { lang });
    }

    // 5. KP Astrology
    if (type.startsWith('kp_') && dtk?.computeKpAnalysis && dtk?.renderKpPanelHtml) {
      const kp = dtk.computeKpAnalysis(chart, { prashnaNumber: sync.kpPrashnaNumber || null });
      return dtk.renderKpPanelHtml(kp, { lang });
    }

    // 6. Varshaphala & Tajika (via TsjVedicRenderers)
    if (type.includes('varshaphala') || type.includes('tajika') || type.includes('muntha')) {
      if (vr?.renderVarshaphalaPane) {
        return vr.renderVarshaphalaPane({ chart, rec, year: new Date().getFullYear() }, lang);
      }
      if (sv?.computeVarshaphala) {
        const yr = new Date().getFullYear();
        const vp = sv.computeVarshaphala(chart, yr);
        return `<div class="pl9-card"><h4>Varshaphala (${yr})</h4><p><strong>Muntha:</strong> ${vp.muntha?.signHi || vp.muntha?.signNum || '—'} · <strong>Varshesh:</strong> ${vp.yearLord?.planet || '—'}</p></div>`;
      }
    }

    // 7. Ashtakavarga & Chakras (via TsjVedicRenderers)
    if (type.includes('ashtakavarga') || type.includes('chakra')) {
      if (vr?.renderAshtakavargaAndChakrasPane) {
        return vr.renderAshtakavargaAndChakrasPane({ chart, rec }, lang);
      }
    }

    // 8. Compatibility (via TsjVedicRenderers)
    if (type.includes('compat') || type.includes('ashtakoota') || type.includes('dual_person')) {
      const charts = ctx.savedCharts || [];
      const otherRec = charts.find(c => c.id !== rec?.id && c.chart) || { display_name: 'Person B', chart };
      if (vr?.renderCompatibilityPane) {
        return vr.renderCompatibilityPane({ chart, chartB: otherRec.chart || chart, recA: rec, recB: otherRec }, lang);
      }
    }

    // 9. Panchang, Prashna & Muhurta (via TsjVedicRenderers)
    if (type.includes('panchang') || type.includes('muhurta') || type.includes('prashna')) {
      if (vr?.renderPrashnaAndMuhurtaPane) {
        return vr.renderPrashnaAndMuhurtaPane({ chart, rec, date: sync.selectedDate || new Date().toISOString().slice(0, 10), gocharData: ctx.gocharData || { planets: chart.planets } }, lang);
      }
    }

    // 10. Yogas, Doshas & Avasthas (via TsjVedicRenderers)
    if (type.includes('yoga') || type.includes('dosha') || type.includes('avastha')) {
      if (vr?.renderYogasDoshasAvasthasPane) {
        return vr.renderYogasDoshasAvasthasPane({ chart, rec }, lang);
      }
    }

    // 11. BTR & Relocation (via TsjVedicRenderers)
    if (type.includes('btr') || type.includes('rectif') || type.includes('relocat')) {
      if (vr?.renderBtrAndRelocationPane) {
        return vr.renderBtrAndRelocationPane({ chart, rec }, lang);
      }
    }

    // 12. Shreeji Deep Integration (Faladesh / Research / Guruji / Explorers)
    if (type.includes('faladesh') && global.SjkPhase3Panels?.renderConsultationFaladeshPanel) {
      return global.SjkPhase3Panels.renderConsultationFaladeshPanel({ rec, chart, gocharData: ctx.gocharData, sutras: ctx.allSutras || [], lessons: ctx.allLessons || [], topicId: 'marriage' });
    }
    if (type.includes('tutor') && exp?.buildPersonalizedChartTutor) {
      const tut = exp.buildPersonalizedChartTutor(chart);
      return `<div class="pl9-card"><h4>Chart Tutor (${(tut.themes || []).length} Themes)</h4><p>${tut.introHi || ''}</p></div>`;
    }

    // Fallback: D1 Chart SVG
    if (cv?.renderChartSvg) {
      return cv.renderChartSvg(cv.buildVargaChartData(chart, 'D1'), {
        style: vCfg.chartStyle || effectiveDefaultStyle,
        title: panel?.title || type,
        showDegrees: typeof chartDisplaySettings.showPlanetDegreesInChart === 'boolean' ? chartDisplaySettings.showPlanetDegreesInChart : (vCfg.showDegrees !== false),
        showRetrograde: typeof chartDisplaySettings.showRetroCombustBadges === 'boolean' ? chartDisplaySettings.showRetroCombustBadges : (vCfg.showRetrograde !== false),
        showCombustion: typeof chartDisplaySettings.showRetroCombustBadges === 'boolean' ? chartDisplaySettings.showRetroCombustBadges : (vCfg.showCombustion !== false),
        lang,
      });
    }
    return `<div class="pl9-empty-pane">Component ready: ${type}</div>`;
  }

  function renderDualToggleBar(hostEl, onModeChange) {
    if (!hostEl || !global.Pl9ShellUi?.renderDualModeToggle) return;
    global.Pl9ShellUi.injectPl9ShellStyles?.();
    global.TsjBranding?.applyDocumentBranding?.();
    const activeMode = global.Pl9CoreState?.getWorkspaceMode?.() || 'shreeji';
    hostEl.innerHTML = global.Pl9ShellUi.renderDualModeToggle(activeMode);
    if (typeof hostEl.__tsjDualToggleCleanup === 'function') {
      hostEl.__tsjDualToggleCleanup();
    }
    const onToggleClick = (e) => {
      const btn = e.target?.closest?.('[data-mode-switch], [data-pl9-workspace-mode], [data-dual-mode]');
      if (!btn) return;
      const next = btn.getAttribute('data-mode-switch') || btn.getAttribute('data-pl9-workspace-mode') || btn.getAttribute('data-dual-mode');
      if (next === 'shreeji' || next === 'pl9') {
        global.Pl9CoreState?.setWorkspaceMode?.(next);
        renderDualToggleBar(hostEl, onModeChange);
        if (typeof onModeChange === 'function') onModeChange(next);
      }
    };
    hostEl.addEventListener?.('click', onToggleClick);
    hostEl.__tsjDualToggleCleanup = () => {
      hostEl.removeEventListener?.('click', onToggleClick);
      delete hostEl.__tsjDualToggleCleanup;
    };
  }

  function openPrintPreview(printOpts) {
    if (!global.Pl9ShellUi?.buildPl9PrintHtml || !currentHost) return '';
    const html = global.Pl9ShellUi.buildPl9PrintHtml({
      rec: currentAppCtx?.rec || {},
      chart: currentAppCtx?.chart || null,
      worksheetHtml: currentHost.querySelector?.('.pl9-worksheet-grid-host')?.innerHTML || currentHost.innerHTML || '',
      worksheetGridHtml: currentHost.querySelector?.('.pl9-worksheet-grid-host')?.innerHTML || currentHost.innerHTML || '',
    }, printOpts || {});
    if (typeof global.open === 'function') {
      const w = global.open('', '_blank', 'width=980,height=740');
      if (w && w.document) { w.document.open(); w.document.write(html); w.document.close(); }
    }
    return html;
  }

  function showModal(modalHtml) {
    activeModalHtml = String(modalHtml || '');
    if (!currentHost) return;
    let modalHost = currentHost.querySelector?.('#tsjModalHost');
    if (!modalHost && global.document?.createElement) {
      modalHost = global.document.createElement('div');
      modalHost.id = 'tsjModalHost';
      modalHost.className = 'tsj-modal-host';
      currentHost.appendChild(modalHost);
    }
    if (modalHost) {
      modalHost.innerHTML = activeModalHtml
        ? `<div class="tsj-modal-backdrop" data-tsj-modal-close="true"><div class="tsj-modal-dialog" role="dialog" aria-modal="true"><button type="button" class="tsj-modal-close-x" data-tsj-modal-close="true" aria-label="Close">✕</button>${activeModalHtml}</div></div>`
        : '';
    }
  }

  function closeModal() {
    activeModalHtml = '';
    showModal('');
  }

  function showToast(msg) {
    activeToastMsg = String(msg || '');
    if (!currentHost) return;
    const sb = currentHost.querySelector?.('[data-pl9-status-text]');
    if (sb && activeToastMsg) sb.textContent = activeToastMsg;
  }

  function handleMenuOrToolbarAction(action, payload) {
    const rawAct = String(action || '').trim();
    const act = rawAct.toLowerCase();
    const store = getWorksheetStore();
    const prefs = global.Pl9CoreState?.getPrefs?.() || {};
    const slot = getActiveSlot();
    const rerender = () => { if (currentHost && currentAppCtx) mountPl9Workspace(currentHost, currentAppCtx); };

    if (act === 'options:toggle_language' || act === 'toggle_language') {
      global.TsjI18n?.toggleLang?.();
      rerender();
      return { ok: true, action: rawAct, lang: getLang() };
    }

    if (act.includes('exit') || act === 'exit-pl-mode' || act === 'file:exit_pl_mode') {
      global.Pl9CoreState?.setWorkspaceMode?.('shreeji');
      currentAppCtx?.onModeChange?.('shreeji');
      return { ok: true, action: rawAct, mode: 'shreeji' };
    }

    // Delegate to TsjActionsController for 100% functional menu & toolbar coverage
    if (global.TsjActionsController?.dispatchAction) {
      const res = global.TsjActionsController.dispatchAction(rawAct, Object.assign({ lang: getLang(), slot }, payload || {}), {
        rec: currentAppCtx?.rec || null,
        chart: currentAppCtx?.chart || null,
        savedCharts: currentAppCtx?.savedCharts || [],
        allSutras: currentAppCtx?.allSutras || [],
        allLessons: currentAppCtx?.allLessons || [],
        gocharData: currentAppCtx?.gocharData || null,
        store,
        prefs,
        slot,
        openPrintPreview,
        rerender,
      });
      if (res) {
        if (res.targetSlot) {
          global.Pl9CoreState?.updatePrefs?.({ activeWorksheetSlot: res.targetSlot });
          rerender();
        } else if (res.prefsPatch) {
          global.Pl9CoreState?.updatePrefs?.(res.prefsPatch);
          rerender();
        } else if (res.needsRerender) {
          rerender();
        }
        if (res.modalHtml) {
          showModal(res.modalHtml);
        }
        if (res.message) {
          showToast(res.message);
        }
        if (res.ok !== false && (res.handled !== false)) {
          return res;
        }
      }
    }

    // Direct fallbacks for legacy aliases
    if (act === 'style-north' || act === 'north-indian') { global.Pl9CoreState?.updatePrefs?.({ chartStyle: 'north' }); rerender(); return { ok: true }; }
    if (act === 'style-south' || act === 'south-indian') { global.Pl9CoreState?.updatePrefs?.({ chartStyle: 'south' }); rerender(); return { ok: true }; }
    if (act === 'style-western' || act === 'western-wheel') { global.Pl9CoreState?.updatePrefs?.({ chartStyle: 'western' }); rerender(); return { ok: true }; }
    if (act === 'toggle-pastel' || act === 'pastel-bg') { global.Pl9CoreState?.updatePrefs?.({ pastelBg: !prefs.pastelBg }); rerender(); return { ok: true }; }
    if (act === 'toggle-double-borders' || act === 'double-borders') { global.Pl9CoreState?.updatePrefs?.({ doubleBorders: !prefs.doubleBorders }); rerender(); return { ok: true }; }
    if (act === 'undo') { store?.undo?.(slot); rerender(); return { ok: true }; }
    if (act === 'redo') { store?.redo?.(slot); rerender(); return { ok: true }; }
    if (act === 'reset-layout' || act === 'restore-defaults') { store?.restoreDefaults?.(); global.Pl9CoreState?.updatePrefs?.({ activeWorksheetSlot: 1 }); rerender(); return { ok: true }; }
    if (act === 'set-home') { global.Pl9CoreState?.updatePrefs?.({ homeWorksheetSlot: slot }); return { ok: true }; }
    if (act === 'refresh') { rerender(); return { ok: true }; }
    if (act.includes('print') || act === 'pdf-export') { openPrintPreview({ preset: act.includes('pocket') ? 'pocket' : 'book' }); return { ok: true }; }

    const slotMap = {
      'birth-chart': 1, 'd1': 1, 'd9': 2, 'dashas': 25, 'transits': 45, 'kp': 75,
      'varshaphala': 60, 'compatibility': 70, 'prashna': 80, 'panchang': 85, 'muhurta': 86,
    };
    for (const [k, targetSlot] of Object.entries(slotMap)) {
      if (act.includes(k)) {
        global.Pl9CoreState?.updatePrefs?.({ activeWorksheetSlot: targetSlot });
        rerender();
        return { ok: true, targetSlot };
      }
    }
    return { ok: false, action: rawAct };
  }

  function handlePaneEditInteraction(target, hostEl) {
    const editor = global.TsjChartEditor;
    if (!editor || !target) return false;
    const btn = target.closest?.('[data-tsj-action], [data-tsj-edit-action], [data-tsj-modal-close], [data-tsj-lang-toggle], [data-tsj-editor-save], [data-tsj-restore-original]');
    if (!btn) return false;

    if (btn.hasAttribute('data-tsj-modal-close')) {
      if (target === btn || btn.classList?.contains('tsj-modal-close-x')) {
        closeModal();
        return true;
      }
      return false;
    }

    if (btn.hasAttribute('data-tsj-lang-toggle')) {
      handleMenuOrToolbarAction('options:toggle_language');
      return true;
    }

    const slot = String(getActiveSlot());
    const paneEl = btn.closest?.('[data-pl9-panel-id]');
    const panelId = btn.getAttribute('data-panel-id') || paneEl?.getAttribute('data-pl9-panel-id') || 'pane_1';
    const act = btn.getAttribute('data-tsj-action') || btn.getAttribute('data-tsj-edit-action') || '';
    const rerender = () => { if (currentHost && currentAppCtx) mountPl9Workspace(currentHost, currentAppCtx); };

    if (act === 'open_editor' || act === 'edit') {
      const html = editor.renderChartEditorModal(slot, { id: panelId, slot }, currentAppCtx?.chart || {}, getLang());
      showModal(html);
      return true;
    }
    if (act === 'zoom_in' || act === 'zoom-in') {
      const cfg = editor.ChartVisualStore.getPaneConfig(slot, panelId);
      editor.ChartVisualStore.updatePaneConfig(slot, panelId, { zoom: Math.min(2.0, Number(((cfg.zoom || 1) + 0.15).toFixed(2))) });
      rerender();
      return true;
    }
    if (act === 'zoom_out' || act === 'zoom-out') {
      const cfg = editor.ChartVisualStore.getPaneConfig(slot, panelId);
      editor.ChartVisualStore.updatePaneConfig(slot, panelId, { zoom: Math.max(0.6, Number(((cfg.zoom || 1) - 0.15).toFixed(2))) });
      rerender();
      return true;
    }
    if (act === 'zoom_fit' || act === 'fit' || act === 'reset_zoom') {
      editor.ChartVisualStore.updatePaneConfig(slot, panelId, { zoom: 1.0 });
      rerender();
      return true;
    }
    if (act === 'fullscreen') {
      const cfg = editor.ChartVisualStore.getPaneConfig(slot, panelId);
      editor.ChartVisualStore.updatePaneConfig(slot, panelId, { fullScreen: !cfg.fullScreen });
      rerender();
      return true;
    }
    if (act === 'undo') {
      editor.ChartVisualStore.undo?.(slot, panelId);
      rerender();
      return true;
    }
    if (act === 'redo') {
      editor.ChartVisualStore.redo?.(slot, panelId);
      rerender();
      return true;
    }
    if (act === 'restore_original' || btn.hasAttribute('data-tsj-restore-original')) {
      editor.ChartDataOverrideStore?.restoreOriginalCalculation?.(getChartId(currentAppCtx));
      closeModal();
      rerender();
      return true;
    }
    if (btn.hasAttribute('data-tsj-editor-save')) {
      const dialog = hostEl.querySelector?.('.tsj-modal-dialog');
      if (dialog) {
        const patch = {};
        const titleIn = dialog.querySelector?.('[name="title"]');
        const styleIn = dialog.querySelector?.('[name="chartStyle"]');
        const typeIn = dialog.querySelector?.('[name="chartType"]');
        if (titleIn) patch.title = titleIn.value;
        if (styleIn) patch.chartStyle = styleIn.value;
        if (typeIn) patch.chartType = typeIn.value;
        editor.ChartVisualStore.updatePaneConfig(slot, panelId, patch);
      }
      closeModal();
      rerender();
      return true;
    }
    return false;
  }

  function pad2(n) {
    return String(Math.floor(Math.abs(Number(n) || 0))).padStart(2, '0');
  }

  function shiftIsoDateByDays(isoDate, dayDelta) {
    if (!dayDelta || !isoDate) return isoDate;
    const m = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return isoDate;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + Number(dayDelta));
    if (isNaN(d.getTime())) return isoDate;
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function computeAdjustedTimeInfo(baseTimeStr, deltaSeconds, explicitTimeStr) {
    const base = String(baseTimeStr || '12:00:00').trim();
    const m = base.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    const baseSec = m
      ? (Math.max(0, Math.min(23, Number(m[1]) || 0)) * 3600 +
         Math.max(0, Math.min(59, Number(m[2]) || 0)) * 60 +
         Math.max(0, Math.min(59, Number(m[3]) || 0)))
      : 43200;
    const off = Number(deltaSeconds);
    const rawTotal = baseSec + (Number.isFinite(off) ? Math.round(off) : 0);
    const dayDelta = Math.floor(rawTotal / 86400);

    const exp = String(explicitTimeStr || '').trim();
    const expMatch = exp.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (expMatch) {
      const hh = Math.max(0, Math.min(23, Number(expMatch[1]) || 0));
      const mm = Math.max(0, Math.min(59, Number(expMatch[2]) || 0));
      const ss = Math.max(0, Math.min(59, Number(expMatch[3]) || 0));
      return { timeStr: `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`, dayDelta };
    }
    const mod = ((rawTotal % 86400) + 86400) % 86400;
    const hh = Math.floor(mod / 3600);
    const mm = Math.floor((mod % 3600) / 60);
    const ss = mod % 60;
    return { timeStr: `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`, dayDelta };
  }

  async function handleRectifyTime(deltaSeconds, newTimeStr, saveFlag) {
    const ctx = currentAppCtx || {};
    const rec = ctx.rec || {};
    const chart = ctx.chart || {};
    const meta = chart.meta || {};
    const baseTime = ctx.rectifyBaseTime || rec.birth_time || rec.tob || rec.birthTime || meta.birthTime || '12:00:00';
    const adjInfo = computeAdjustedTimeInfo(baseTime, deltaSeconds, newTimeStr);
    const adjustedTime = adjInfo.timeStr;
    const origBirthDate = rec.birth_date || rec.dob || rec.birthDate || meta.birthDate || '';
    const adjustedBirthDate = shiftIsoDateByDays(origBirthDate, adjInfo.dayDelta);
    const api = global.astroAPI || global.astroApi || null;
    const seq = ++rectifyReqSeq;
    const numDelta = Number.isFinite(Number(deltaSeconds)) ? Number(deltaSeconds) : 0;

    if (typeof ctx.onRectifyTime === 'function' && ctx.onRectifyTime !== handleRectifyTime) {
      try { await ctx.onRectifyTime(numDelta, adjustedTime, Boolean(saveFlag)); } catch (_) {}
    }

    if (!api?.calculateChart || !adjustedBirthDate) {
      if (saveFlag) {
        const nextRecOffline = Object.assign({}, rec, {
          birth_time: adjustedTime,
          birthTime: adjustedTime,
          birth_date: adjustedBirthDate || rec.birth_date,
          birthDate: adjustedBirthDate || rec.birthDate,
        });
        currentAppCtx = Object.assign({}, currentAppCtx, {
          rec: nextRecOffline,
          rectifyBaseTime: adjustedTime,
          rectifySyncedOffset: 0,
        });
        classicViewHandle?.updateCtx?.(currentAppCtx);
      }
      showToast(`BTR समय: ${adjustedTime}`);
      return { ok: true, birthTime: adjustedTime, birthDate: adjustedBirthDate, saved: Boolean(saveFlag), offlinePreview: true };
    }

    try {
      const latNum = finiteCoord(rec.latitude, meta.latitude, 24.6467);
      const lonNum = finiteCoord(rec.longitude, meta.longitude, 77.3114);
      const recalc = await api.calculateChart({
        birthDate: adjustedBirthDate,
        birthTime: adjustedTime,
        timezone: rec.timezone || meta.timezone || 'Asia/Kolkata',
        latitude: latNum,
        longitude: lonNum,
        ayanamsaCode: rec.ayanamsa_code || meta.ayanamsaCode || undefined,
      });
      if (seq !== rectifyReqSeq) return { ok: false, stale: true };
      if (!recalc || recalc.error) {
        const calcErr = recalc?.error || 'Calculation failed';
        showToast(`BTR गणना त्रुटि: ${calcErr}`);
        return { ok: false, error: calcErr };
      }

      let finalChart = recalc;
      const nextRec = saveFlag
        ? Object.assign({}, rec, {
            birth_time: adjustedTime,
            birthTime: adjustedTime,
            birth_date: adjustedBirthDate,
            birthDate: adjustedBirthDate,
          })
        : rec;

      const targetClientId = rec.client_id || (!rec.chart && !rec.raw_chart_json && !rec.ayanamsa_code ? rec.id : null);
      const targetChartId = rec.client_id ? rec.id : (rec.latest_chart_id || null);
      let preservedTags = [];
      if (Array.isArray(rec.tags)) {
        preservedTags = rec.tags;
      } else if (typeof rec.tags_json === 'string' && rec.tags_json.trim()) {
        try {
          const parsedTags = JSON.parse(rec.tags_json);
          if (Array.isArray(parsedTags)) preservedTags = parsedTags;
        } catch (_) {}
      }

      if (saveFlag && api.saveClient && targetClientId && (rec.display_name || rec.name)) {
        try {
          const saveRes = await api.saveClient({
            id: targetClientId,
            displayName: rec.display_name || rec.name,
            phone: rec.phone || '',
            email: rec.email || '',
            gender: rec.gender || null,
            notes: rec.notes || '',
            tags: preservedTags,
            birthDate: adjustedBirthDate,
            birthTime: adjustedTime,
            placeName: rec.place_name || rec.place || rec.birth_place || 'Unknown',
            countryCode: rec.country_code || 'IN',
            latitude: latNum,
            longitude: lonNum,
            timezone: rec.timezone || meta.timezone || 'Asia/Kolkata',
            timeAccuracy: 'exact',
            sourceNote: rec.source_note || 'BTR Rectified',
          });
          if (saveRes && saveRes.error) {
            throw new Error(saveRes.error);
          }
          if (api.recalculateChart && (targetChartId || targetClientId)) {
            const persisted = await api.recalculateChart({ chartId: targetChartId || undefined, clientId: targetClientId });
            if (seq !== rectifyReqSeq) return { ok: false, stale: true };
            if (persisted && persisted.error) {
              throw new Error(persisted.error);
            }
            if (persisted && persisted.chart) {
              finalChart = persisted.chart;
            }
          }
        } catch (saveErr) {
          const errMsg = saveErr?.message || String(saveErr || 'SQLite save failed');
          showToast(`BTR सेव त्रुटि: ${errMsg}`);
          return { ok: false, error: errMsg, birthTime: adjustedTime, saved: false };
        }
      }

      currentAppCtx = Object.assign({}, currentAppCtx, {
        chart: finalChart,
        rec: nextRec,
        rectifyBaseTime: saveFlag ? adjustedTime : baseTime,
        rectifySyncedOffset: saveFlag ? 0 : numDelta,
      });

      if (classicViewHandle && typeof classicViewHandle.updateCtx === 'function') {
        classicViewHandle.updateCtx(currentAppCtx, saveFlag ? {
          rectifyOffsetSeconds: 0,
          rectifyErrorToast: false,
          rectifySavedToast: `✓ ${adjustedTime} सेव किया गया`,
        } : undefined);
      } else if (currentHost) {
        mountPl9Workspace(currentHost, currentAppCtx);
      }

      showToast(saveFlag ? `✓ BTR समय ${adjustedTime} सेव व पुनर्गणित हुआ` : `BTR पूर्वावलोकन: ${adjustedTime}`);
      return { ok: true, birthTime: adjustedTime, birthDate: adjustedBirthDate, chart: finalChart, saved: Boolean(saveFlag) };
    } catch (err) {
      const errMsg = err?.message || String(err);
      showToast(`BTR त्रुटि: ${errMsg}`);
      return { ok: false, error: errMsg };
    }
  }

  async function fetchAndApplyGochar(isoDate, opts) {
    const rec = currentAppCtx?.rec || null;
    const chartId = rec?.id || rec?.chartId || null;
    const targetDate = (isoDate && /^\d{4}-\d{2}-\d{2}$/.test(String(isoDate)))
      ? String(isoDate)
      : new Date().toISOString().slice(0, 10);
    if (!opts?.initial) {
      global.Pl9CoreState?.updateSyncContext?.({ selectedDate: targetDate });
    }
    const seq = ++gocharReqSeq;
    const api = global.astroAPI || global.astroApi || null;
    let gocharRes = null;

    if (typeof currentAppCtx?.onGocharDateChange === 'function' && currentAppCtx.onGocharDateChange !== handleGocharDateChange && !opts?.initial) {
      try { await currentAppCtx.onGocharDateChange(targetDate); } catch (_) {}
    }

    try {
      if (api?.getGochar && chartId) {
        gocharRes = await api.getGochar({ chartId, date: targetDate });
      } else if (api?.calculateChart) {
        const meta = currentAppCtx?.chart?.meta || {};
        const transitChart = await api.calculateChart({
          birthDate: targetDate,
          birthTime: '12:00:00',
          timezone: rec?.timezone || meta.timezone || 'Asia/Kolkata',
          latitude: rec?.latitude ?? meta.latitude ?? 24.6467,
          longitude: rec?.longitude ?? meta.longitude ?? 77.3114,
        });
        if (transitChart && !transitChart.error) {
          gocharRes = { chartId, date: targetDate, time: '12:00:00', transitChart };
        }
      }
    } catch (err) {
      if (!opts?.silent) {
        showToast(`गोचर लोड त्रुटि: ${err?.message || err}`);
      }
      return null;
    }

    if (seq !== gocharReqSeq) return null;
    if (!gocharRes || gocharRes.error) return null;

    const transitObj = gocharRes.transitChart || gocharRes.transit || gocharRes;
    currentAppCtx = Object.assign({}, currentAppCtx, {
      gocharData: gocharRes,
      transit: transitObj,
    });
    gocharFetchKey = `${chartId || 'none'}::${targetDate}`;

    if (classicViewHandle && typeof classicViewHandle.updateCtx === 'function') {
      classicViewHandle.updateCtx(currentAppCtx, !opts?.initial ? { gocharDate: targetDate } : undefined);
    } else if (currentHost && !opts?.skipFullRerender) {
      mountPl9Workspace(currentHost, currentAppCtx);
    }

    if (!opts?.silent) {
      showToast(`गोचर अपडेट: ${targetDate}`);
    }
    return gocharRes;
  }

  function handleGocharDateChange(isoDate) {
    return fetchAndApplyGochar(isoDate, { silent: false });
  }

  function mountPl9Workspace(hostEl, appCtx) {
    if (!hostEl || !global.Pl9ShellUi?.renderPl9WorkspaceShell) return;
    currentHost = hostEl;
    currentAppCtx = Object.assign({}, appCtx || {});
    if (currentAppCtx.gocharData && !currentAppCtx.transit) {
      currentAppCtx.transit = currentAppCtx.gocharData.transitChart || currentAppCtx.gocharData.transit || currentAppCtx.gocharData;
    }
    global.Pl9ShellUi.injectPl9ShellStyles?.();
    global.TsjVedicRenderers?.injectStyles?.();
    global.TsjExplorersBridge?.injectExplorerStyles?.();
    global.TsjBranding?.applyDocumentBranding?.();

    const store = getWorksheetStore();
    const prefs = global.Pl9CoreState?.getPrefs?.() || {};
    const slot = getActiveSlot();
    const activeWs = store?.getWorksheet?.(slot) || store?.getWorksheet?.(1) || null;
    const lang = getLang();
    const gridOut = (store && activeWs && global.Pl9WorksheetEngine?.renderWorksheetGrid)
      ? global.Pl9WorksheetEngine.renderWorksheetGrid(store, activeWs.slot || slot, currentAppCtx, (panel) => renderComponentByType(panel, currentAppCtx))
      : null;

    let gridHtml = '';
    if (typeof gridOut === 'string') {
      gridHtml = gridOut;
    } else if (gridOut && Array.isArray(gridOut.renderedPanels)) {
      const cols = Math.min(3, Math.max(1, Number(gridOut.grid?.cols || activeWs?.grid?.cols || 3)));
      const cards = gridOut.renderedPanels.map(p => {
        const pId = p.panelId || p.id || p.type || 'pane_1';
        const vCfg = global.TsjChartEditor?.ChartVisualStore?.getPaneConfig?.(String(slot), pId) || {};
        const body = typeof p.output === 'string' ? p.output : (typeof p.html === 'string' ? p.html : (typeof p.content === 'string' ? p.content : renderComponentByType(p, currentAppCtx)));
        const editBar = global.TsjChartEditor?.renderPaneEditToolbar
          ? global.TsjChartEditor.renderPaneEditToolbar({ id: pId, slot, title: p.title }, vCfg, lang)
          : '';
        const fsClass = vCfg.fullScreen ? ' is-fullscreen' : '';
        const paneTitle = vCfg.title || p.title || p.type || 'Pane';
        return `<section class="pl9-pane" data-tsj-pane="true"${vCfg.fullScreen ? ' data-tsj-fullscreen="true"' : ''} data-pl9-panel-id="${pId}" data-pl9-type="${p.type || ''}"><header class="pl9-pane-head"><span class="tsj-pane-title">${paneTitle}</span>${editBar}</header><div class="pl9-pane-body">${body}</div></section>`;
      }).join('');
      gridHtml = `<div class="pl9-grid tsj-grid-cols-${cols}" data-tsj-cols="${cols}">${cards}</div>`;
    }

    const staleStatus = global.TsjExplorersBridge?.checkStaleChartStatus?.(currentAppCtx.rec, currentAppCtx.chart);
    const staleHtml = (staleStatus && staleStatus.isStale)
      ? `<div class="tsj-stale-banner" role="alert">${staleStatus.message || 'Birth data changed — click Refresh to recalculate.'}</div>`
      : '';

    const wsList = (store?.listWorksheets?.({}) || []).map(w => ({
      id: `ws-${w.slot}`,
      slot: w.slot,
      title: w.title,
      category: w.category || 'horoscope',
      favorite: Boolean(w.favorite),
    }));

    const useParasharaClassic = Boolean(slot === 1 && global.TsjParasharaClassicView?.mountParasharaClassicView && !prefs.useGeneric6PaneGrid);
    if (useParasharaClassic) {
      gridHtml = `<div style="display:flex;justify-content:flex-end;gap:8px;padding:4px 10px 0;background:transparent">
        <button type="button" class="button small" data-tsj-classic-layout="parashara" style="font-size:11px;padding:3px 10px">📜 पराशर क्लासिक लेआउट (सक्रिय)</button>
        <button type="button" class="button small button-quiet" data-tsj-classic-layout="grid6" style="font-size:11px;padding:3px 10px">▦ 6-पैनल एडिटेबल ग्रिड</button>
      </div><div id="tsjParasharaClassicMount"></div>`;
    } else if (slot === 1 && global.TsjParasharaClassicView?.mountParasharaClassicView) {
      gridHtml = `<div style="display:flex;justify-content:flex-end;gap:8px;padding:4px 10px 4px;background:transparent">
        <button type="button" class="button small button-quiet" data-tsj-classic-layout="parashara" style="font-size:11px;padding:3px 10px">📜 पराशर क्लासिक लेआउट पर वापस जाएं</button>
      </div>` + gridHtml;
    }

    const shellCtx = {
      activeMode: 'pl9',
      includeModeToggle: false,
      rec: currentAppCtx.rec || null,
      chart: currentAppCtx.chart || null,
      nativeName: currentAppCtx.rec?.display_name || currentAppCtx.rec?.name || 'No Chart Selected',
      dob: currentAppCtx.rec?.birth_date || currentAppCtx.rec?.dob || '',
      tob: currentAppCtx.rec?.birth_time || currentAppCtx.rec?.tob || '',
      place: currentAppCtx.rec?.place_name || currentAppCtx.rec?.place || currentAppCtx.rec?.birth_place || '',
      savedCharts: currentAppCtx.savedCharts || [],
      allSutras: currentAppCtx.allSutras || [],
      allLessons: currentAppCtx.allLessons || [],
      gocharData: currentAppCtx.gocharData || null,
      activeWorksheetId: `ws-${activeWs?.slot || slot}`,
      activeWorksheetSlot: activeWs?.slot || slot,
      activeWorksheetTitle: activeWs?.title || `Slot ${slot}`,
      activeWorksheet: activeWs,
      worksheetGridHtml: staleHtml + gridHtml,
      statusText: activeToastMsg || undefined,
      prefs,
      recentCharts: global.Pl9CoreState?.getRecentPl9Charts?.() || [],
      worksheets: wsList,
    };

    // Destroy prior Parashara Classic handle before replacing innerHTML to prevent window listener leaks
    if (classicViewHandle && typeof classicViewHandle.destroy === 'function') {
      classicViewHandle.destroy();
    }
    classicViewHandle = null;

    hostEl.innerHTML = global.Pl9ShellUi.renderPl9WorkspaceShell(shellCtx) + '<div id="tsjModalHost" class="tsj-modal-host"></div>';
    if (useParasharaClassic) {
      const pcMount = typeof hostEl.querySelector === 'function' ? hostEl.querySelector('#tsjParasharaClassicMount') : null;
      if (pcMount) {
        const resolvedDisplaySettings = readChartDisplaySettings(currentAppCtx);
        if (Object.keys(resolvedDisplaySettings).length) {
          currentAppCtx = Object.assign({}, currentAppCtx, {
            settings: Object.assign({}, resolvedDisplaySettings, currentAppCtx.settings || {}),
          });
        }
        classicViewHandle = global.TsjParasharaClassicView.mountParasharaClassicView(pcMount, currentAppCtx, {
          onPrint: () => openPrintPreview(currentAppCtx),
          onRectifyTime: handleRectifyTime,
          onGocharDateChange: handleGocharDateChange,
        });
      }
    }

    const activeChartId = currentAppCtx.rec?.id || currentAppCtx.rec?.chartId || null;
    if (activeChartId && !currentAppCtx.gocharData) {
      const initDate = global.Pl9CoreState?.getSyncContext?.()?.selectedDate || new Date().toISOString().slice(0, 10);
      const initKey = `${activeChartId}::${initDate}`;
      if (gocharFetchKey !== initKey) {
        gocharFetchKey = initKey;
        fetchAndApplyGochar(initDate, { silent: true, initial: true });
      }
    }
    if (activeModalHtml) showModal(activeModalHtml);

    if (explorerBoundHost !== hostEl && global.TsjExplorersBridge?.bindExplorerRightClick) {
      explorerBoundHost = hostEl;
      global.TsjExplorersBridge.bindExplorerRightClick(hostEl, {
        getContext: () => ({ chart: currentAppCtx?.chart, rec: currentAppCtx?.rec, lang: getLang() }),
        onExplorerResult: (res) => { if (res && res.modalHtml) showModal(res.modalHtml); },
      });
    }

    if (boundHost !== hostEl) {
      if (boundHost && boundClickHandler) {
        boundHost.removeEventListener?.('click', boundClickHandler);
      }
      boundHost = hostEl;
      boundClickHandler = (e) => {
        const layoutBtn = e.target?.closest?.('[data-tsj-classic-layout]');
        if (layoutBtn) {
          const want = layoutBtn.getAttribute('data-tsj-classic-layout');
          global.Pl9CoreState?.updatePrefs?.({ useGeneric6PaneGrid: want === 'grid6' });
          mountPl9Workspace(hostEl, currentAppCtx);
          return;
        }
        handlePaneEditInteraction(e.target, hostEl);
      };
      hostEl.addEventListener?.('click', boundClickHandler);
      global.Pl9ShellUi.bindPl9ShellEvents?.(hostEl, {
        onModeSwitch: (nextMode) => {
          global.Pl9CoreState?.setWorkspaceMode?.(nextMode);
          currentAppCtx?.onModeChange?.(nextMode);
        },
        onExitPlMode: () => {
          global.Pl9CoreState?.setWorkspaceMode?.('shreeji');
          currentAppCtx?.onModeChange?.('shreeji');
        },
        onSelectWorksheet: (wsId) => {
          const nextSlot = parseSlotNumber(wsId);
          global.Pl9CoreState?.updatePrefs?.({ activeWorksheetSlot: nextSlot });
          mountPl9Workspace(hostEl, currentAppCtx);
        },
        onRenameWorksheet: (nextTitle, wsId) => {
          const s = getWorksheetStore();
          s?.renameWorksheet?.(parseSlotNumber(wsId || global.Pl9CoreState?.getPrefs?.().activeWorksheetSlot), nextTitle);
          mountPl9Workspace(hostEl, currentAppCtx);
        },
        onToggleFavorite: (wsId) => {
          const s = getWorksheetStore();
          s?.toggleFavorite?.(parseSlotNumber(wsId));
          mountPl9Workspace(hostEl, currentAppCtx);
        },
        onMenuAction: (action) => handleMenuOrToolbarAction(action),
        onToolbarAction: (action) => handleMenuOrToolbarAction(action),
        onPanelAction: (pAct, pId) => {
          const s = getWorksheetStore();
          const curSlot = getActiveSlot();
          if (pAct === 'minimize') s?.toggleMinimize?.(curSlot, pId);
          else if (pAct === 'hide' || pAct === 'close') s?.toggleHide?.(curSlot, pId);
          mountPl9Workspace(hostEl, currentAppCtx);
        },
        onPanelDrop: (fromId, toId) => {
          const s = getWorksheetStore();
          const curSlot = getActiveSlot();
          if (fromId && toId && fromId !== toId) s?.swapComponents?.(curSlot, fromId, toId);
          mountPl9Workspace(hostEl, currentAppCtx);
        },
        onPanelReorder: () => {},
        onPanelResize: () => {},
        onPickComponent: (compId, targetPanelId) => {
          const s = getWorksheetStore();
          const curSlot = getActiveSlot();
          if (targetPanelId && compId) s?.replaceComponent?.(curSlot, targetPanelId, compId);
          mountPl9Workspace(hostEl, currentAppCtx);
        },
        onContextMenuAction: (cAct) => handleMenuOrToolbarAction(cAct),
        onPrint: (opts) => openPrintPreview(opts),
      });
    }
  }

  return {
    VERSION,
    getWorksheetStore,
    parseSlotNumber,
    renderComponentByType,
    renderDualToggleBar,
    openPrintPreview,
    handleMenuOrToolbarAction,
    mountPl9Workspace,
    showModal,
    closeModal,
    handleRectifyTime,
    handleGocharDateChange,
    readChartDisplaySettings,
  };
});
