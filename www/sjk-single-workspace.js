'use strict';
/**
 * श्री जी ज्योतिष केंद्र (Shreeji Jyotish Kendra) — Phase 2B.1 Mega Power Workstation
 * ---------------------------------------------------------------------------------
 * Unified Single-Workspace integrating all 8 Subagent expansions:
 *  - Horizontal + Vertical pointer-drag panel resizing (persisted widthPct & heightPct)
 *  - Drag-to-Swap panels, Minimize, Maximize, Hide/Show Bottom Dock, Undo, Inline Save/Delete Custom Layouts
 *  - Global Search Modal (Ctrl+Shift+K) across Clients/Charts, 4,684 Sutras & 566 Guruji Lessons
 *  - Recent Charts 1-click strip + Starred filter (strictly R-01/R-02 compliant)
 *  - Full 16-Varga Matrix (D1..D60), Intelligent Chart Interpretation (Positive/Challenging/Cancellations),
 *    2-Chart Side-by-Side Comparison, Date-Stamped Dasha/Gochar Timeline Notes
 *  - Structured Question Research (Confidence %, Why Applies/Why Not, Missing Evidence, Classical Comparison, Save Finding)
 *  - Guruji Book Library (566 Lessons, Bookmarks, Personal Study Notes, Advanced Filters, Cross-Ref Chips)
 *  - Knowledge Graph Deep Navigation (House, Planet, Yoga, Sutra + Breadcrumb Trail Back/Forward)
 *  - PKM Research Folders/Tags Drawer + Custom Report Builder (Custom Heading & Astrologer Conclusion)
 */
(function attachSjkSingleWorkspace(global) {
  const LAYOUT_STORAGE_KEY = 'sjk.workspace.phase2b1.v1';
  const WORKFLOW_NOTES_PREFIX = 'sjk.workflow.notes.v1:';
  const MAX_UNDO = 25;

  const SIGN_NAMES_HI = ['', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];
  const PLANET_META = {
    Asc: { shortHi: 'ल', nameHi: 'लग्न' }, Su: { shortHi: 'सू', nameHi: 'सूर्य' }, Mo: { shortHi: 'चं', nameHi: 'चन्द्र' },
    Ma: { shortHi: 'मं', nameHi: 'मंगल' }, Me: { shortHi: 'बु', nameHi: 'बुध' }, Ju: { shortHi: 'गु', nameHi: 'गुरु' },
    Ve: { shortHi: 'शु', nameHi: 'शुक्र' }, Sa: { shortHi: 'श', nameHi: 'शनि' }, Ra: { shortHi: 'रा', nameHi: 'राहु' },
    Ke: { shortHi: 'के', nameHi: 'केतु' }
  };
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

  const VARGA_LIST = [
    { code: 'D9', label: 'D9 नवमांश (विवाह/धर्म)' }, { code: 'D10', label: 'D10 दशमांश (करियर)' },
    { code: 'D7', label: 'D7 सप्तांश (संतान)' }, { code: 'D12', label: 'D12 द्वादशांश (माता-पिता)' },
    { code: 'D2', label: 'D2 होरा (धन)' }, { code: 'D3', label: 'D3 द्रेष्काण (पराक्रम)' },
    { code: 'D4', label: 'D4 चतुर्थांश (संपत्ति)' }, { code: 'D16', label: 'D16 षोडशांश (वाहन/सुख)' },
    { code: 'D20', label: 'D20 विंशांश (उपासना)' }, { code: 'D24', label: 'D24 चतुर्विंशांश (विद्या)' },
    { code: 'D27', label: 'D27 सप्तविंशांश (बल)' }, { code: 'D30', label: 'D30 त्रिशांश (अरिष्ट)' },
    { code: 'D40', label: 'D40 खवेदांश' }, { code: 'D45', label: 'D45 अक्षवेदांश' },
    { code: 'D60', label: 'D60 षष्ट्यंश (सूक्ष्म फल)' }
  ];

  const BHAVA_TOPICS = [
    { bhava: 7, label: 'H7 विवाह / जीवनसाथी' }, { bhava: 10, label: 'H10 करियर / व्यवसाय' },
    { bhava: 2, label: 'H2 धन / कुटुम्ब' }, { bhava: 5, label: 'H5 संतान / शिक्षा' },
    { bhava: 4, label: 'H4 गृह / वाहन / सुख' }, { bhava: 6, label: 'H6 स्वास्थ्य / शत्रु' },
    { bhava: 9, label: 'H9 भाग्य / धर्म' }, { bhava: 11, label: 'H11 लाभ / आय' }
  ];

  const QUESTION_TEMPLATES = [
    { id: 'PUTRA_SANTAN', label: 'संतान / पुत्र सुख', q: 'इस कुंडली में संतान और पुत्र सुख कैसा है?' },
    { id: 'VIVAH_MARRIAGE', label: 'विवाह / दांपत्य', q: 'इस कुंडली में विवाह और दांपत्य सुख कैसा रहेगा?' },
    { id: 'CAREER_JOB', label: 'करियर / नौकरी', q: 'करियर और सरकारी नौकरी के योग कैसे हैं?' },
    { id: 'BUSINESS', label: 'व्यापार / बिजनेस', q: 'व्यापार और व्यवसाय में सफलता कैसी रहेगी?' },
    { id: 'WEALTH_DHAN', label: 'धन / आय', q: 'धन, आय और आर्थिक समृद्धि की स्थिति क्या है?' },
    { id: 'PROPERTY_VEHICLE', label: 'मकान / वाहन', q: 'भूमि, मकान और वाहन सुख के योग कैसे हैं?' },
    { id: 'HEALTH', label: 'स्वास्थ्य / रोग', q: 'स्वास्थ्य और रोग की स्थिति कैसी रहेगी?' },
    { id: 'FOREIGN_TRAVEL', label: 'विदेश यात्रा', q: 'विदेश यात्रा और विदेश बसने के योग हैं?' },
    { id: 'EDUCATION', label: 'शिक्षा / विद्या', q: 'शिक्षा और उच्च विद्या के योग कैसे हैं?' },
    { id: 'SPIRITUALITY', label: 'अध्यात्म / मोक्ष', q: 'अध्यात्म, भक्ति और साधना की स्थिति क्या है?' },
    { id: 'LONGEVITY', label: 'आयु विचार', q: 'आयु और मारक ग्रहों की स्थिति क्या है?' },
    { id: 'LEGAL_LITIGATION', label: 'मुकदमा / शत्रु', q: 'मुकदमा, कोर्ट विवाद और शत्रु स्थिति कैसी है?' }
  ];

  const PANEL_REGISTRY = [
    { id: 'd1',          shortcut: '1', titleHi: '1. लग्न कुंडली (D1)' },
    { id: 'd9',          shortcut: '2', titleHi: '2. नवमांश व 16-वर्ग' },
    { id: 'planets',     shortcut: '3', titleHi: '3. संपूर्ण ग्रह तालिका' },
    { id: 'dasha',       shortcut: '4', titleHi: '4. विंशोत्तरी दशा व समयरेखा' },
    { id: 'bala',        shortcut: '5', titleHi: '5. षड्बल, भावबल व अष्टकवर्ग' },
    { id: 'gochar',      shortcut: '6', titleHi: '6. गोचर व भाव सिद्धि काल' },
    { id: 'yogas',       shortcut: '7', titleHi: '7. व्याख्या, योग व 2-कुंडली तुलना' },
    { id: 'inspector',   shortcut: '8', titleHi: '8. नॉलेज ग्राफ़ निरीक्षक' },
    { id: 'research',    shortcut: '9', titleHi: '9. प्रश्न-सूत्र शोध इंजन' },
    { id: 'guruji-book', shortcut: '0', titleHi: '10. गुरुजी पुस्तक ग्रंथालय (566)' },
    { id: 'p3-consultation', shortcut: 'C', titleHi: '11. परामर्श फलादेश (14-चरण व संपादक)' },
    { id: 'p3-rules',        shortcut: 'R', titleHi: '12. संपादनीय सूत्र संपादक (Rule Editor)' },
    { id: 'p3-varga-bala',   shortcut: 'V', titleHi: '13. षोडशवर्ग (16-वर्ग), अवस्था व बल' },
    { id: 'p3-dasha-timing', shortcut: 'T', titleHi: '14. दशा-गोचर समयरेखा व द्वि-गोचर' },
    { id: 'p3-audit-btr',    shortcut: 'B', titleHi: '15. गणना ऑडिट, BTR व PL 9.0 तुलना' },
    { id: 'p3-templates',    shortcut: 'E', titleHi: '16. संपादनीय रिपोर्ट टेम्पलेट (11 विषय)' },
    { id: 'p3-reusable-hub', shortcut: 'H', titleHi: '17. एकीकृत फलादेश हब, वर्कफ़्लो व सिंक (F100)' }
  ];

  const BUILTIN_PRESETS = {
    'consultation-mode': {
      name: '⚡ परामर्श मोड (Phase 3 Consultation)',
      columns: [
        { id: 'c1', widthPct: 30, panels: [{ id: 'd1', heightPct: 50, minimized: false }, { id: 'd9', heightPct: 50, minimized: false }] },
        { id: 'c2', widthPct: 40, panels: [{ id: 'p3-consultation', heightPct: 60, minimized: false }, { id: 'p3-dasha-timing', heightPct: 40, minimized: false }] },
        { id: 'c3', widthPct: 30, panels: [{ id: 'p3-varga-bala', heightPct: 50, minimized: false }, { id: 'p3-rules', heightPct: 50, minimized: false }] }
      ],
      hiddenPanels: ['planets', 'dasha', 'bala', 'gochar', 'yogas', 'inspector', 'research', 'guruji-book', 'p3-audit-btr', 'p3-templates', 'p3-reusable-hub']
    },
    'ultimate-parashari': {
      name: '🏛️ पराशरी महा-विश्लेषण (Varga+BTR+PL9)',
      columns: [
        { id: 'c1', widthPct: 30, panels: [{ id: 'd1', heightPct: 36, minimized: false }, { id: 'p3-varga-bala', heightPct: 64, minimized: false }] },
        { id: 'c2', widthPct: 38, panels: [{ id: 'p3-consultation', heightPct: 55, minimized: false }, { id: 'research', heightPct: 45, minimized: false }] },
        { id: 'c3', widthPct: 32, panels: [{ id: 'p3-audit-btr', heightPct: 55, minimized: false }, { id: 'p3-templates', heightPct: 45, minimized: false }] }
      ],
      hiddenPanels: ['d9', 'planets', 'dasha', 'bala', 'gochar', 'yogas', 'inspector', 'guruji-book', 'p3-rules', 'p3-dasha-timing', 'p3-reusable-hub']
    },
    '100f-master': {
      name: '🚀 100-Feature फलादेश हब व वर्कफ़्लो',
      columns: [
        { id: 'c1', widthPct: 30, panels: [{ id: 'd1', heightPct: 50, minimized: false }, { id: 'd9', heightPct: 50, minimized: false }] },
        { id: 'c2', widthPct: 38, panels: [{ id: 'p3-reusable-hub', heightPct: 55, minimized: false }, { id: 'p3-consultation', heightPct: 45, minimized: false }] },
        { id: 'c3', widthPct: 32, panels: [{ id: 'p3-audit-btr', heightPct: 50, minimized: false }, { id: 'p3-rules', heightPct: 50, minimized: false }] }
      ],
      hiddenPanels: ['planets', 'dasha', 'bala', 'gochar', 'yogas', 'inspector', 'research', 'guruji-book', 'p3-varga-bala', 'p3-dasha-timing', 'p3-templates']
    },
    'live-consultation': {
      name: 'लाइव परामर्श (Default)',
      columns: [
        { id: 'c1', widthPct: 31, panels: [{ id: 'd1', heightPct: 38, minimized: false }, { id: 'd9', heightPct: 34, minimized: false }, { id: 'yogas', heightPct: 28, minimized: false }] },
        { id: 'c2', widthPct: 36, panels: [{ id: 'planets', heightPct: 36, minimized: false }, { id: 'dasha', heightPct: 34, minimized: false }, { id: 'gochar', heightPct: 30, minimized: false }] },
        { id: 'c3', widthPct: 33, panels: [{ id: 'research', heightPct: 42, minimized: false }, { id: 'inspector', heightPct: 33, minimized: false }, { id: 'bala', heightPct: 25, minimized: false }] }
      ],
      hiddenPanels: ['guruji-book']
    },
    'deep-research': {
      name: 'गहन शोध (सभी 10 पैनल्स)',
      columns: [
        { id: 'c1', widthPct: 28, panels: [{ id: 'd1', heightPct: 36, minimized: false }, { id: 'd9', heightPct: 34, minimized: false }, { id: 'bala', heightPct: 30, minimized: false }] },
        { id: 'c2', widthPct: 36, panels: [{ id: 'planets', heightPct: 28, minimized: false }, { id: 'dasha', heightPct: 26, minimized: false }, { id: 'yogas', heightPct: 24, minimized: false }, { id: 'gochar', heightPct: 22, minimized: false }] },
        { id: 'c3', widthPct: 36, panels: [{ id: 'research', heightPct: 36, minimized: false }, { id: 'inspector', heightPct: 30, minimized: false }, { id: 'guruji-book', heightPct: 34, minimized: false }] }
      ],
      hiddenPanels: []
    },
    'marriage-children': {
      name: 'विवाह एवं संतान शोध',
      columns: [
        { id: 'c1', widthPct: 33, panels: [{ id: 'd1', heightPct: 50, minimized: false }, { id: 'd9', heightPct: 50, minimized: false }] },
        { id: 'c2', widthPct: 34, panels: [{ id: 'dasha', heightPct: 36, minimized: false }, { id: 'gochar', heightPct: 32, minimized: false }, { id: 'yogas', heightPct: 32, minimized: false }] },
        { id: 'c3', widthPct: 33, panels: [{ id: 'research', heightPct: 55, minimized: false }, { id: 'inspector', heightPct: 45, minimized: false }] }
      ],
      hiddenPanels: ['planets', 'bala', 'guruji-book']
    },
    'guruji-study': {
      name: 'गुरुजी पुस्तक व सूत्र अध्ययन',
      columns: [
        { id: 'c1', widthPct: 30, panels: [{ id: 'd1', heightPct: 50, minimized: false }, { id: 'planets', heightPct: 50, minimized: false }] },
        { id: 'c2', widthPct: 35, panels: [{ id: 'research', heightPct: 55, minimized: false }, { id: 'inspector', heightPct: 45, minimized: false }] },
        { id: 'c3', widthPct: 35, panels: [{ id: 'guruji-book', heightPct: 100, minimized: false }] }
      ],
      hiddenPanels: ['d9', 'dasha', 'bala', 'gochar', 'yogas']
    }
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function esc(v) { return String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shortDeg(dms) { return dms ? String(dms).replace(/°\s*/g, '°').slice(0, 6) : ''; }
  function fmtDateShort(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return String(isoStr).slice(0, 10);
    const months = ['जन', 'फर', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'];
    return `${String(d.getDate()).padStart(2, '0')} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }
  function safeGet(key, fallback) {
    try { if (typeof localStorage === 'undefined') return fallback; const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch (_) { return fallback; }
  }
  function safeSet(key, val) {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  // Persistent Layout State Manager (Horizontal widthPct + Vertical heightPct + Inline Custom Save/Delete + Undo)
  const layoutMgr = {
    activePresetKey: 'live-consultation',
    layout: clone(BUILTIN_PRESETS['live-consultation']),
    customLayouts: {},
    maximizedPanelId: null,
    focusedPanelId: 'd1',
    undoStack: [],

    hydrate() {
      const saved = safeGet(LAYOUT_STORAGE_KEY, null);
      if (saved && saved.layout && Array.isArray(saved.layout.columns)) {
        this.activePresetKey = saved.activePresetKey || 'live-consultation';
        this.layout = saved.layout;
        this.customLayouts = saved.customLayouts || {};
      }
      this.normalize();
    },
    persist() {
      safeSet(LAYOUT_STORAGE_KEY, { activePresetKey: this.activePresetKey, layout: this.layout, customLayouts: this.customLayouts });
    },
    pushUndo() {
      this.undoStack.push(clone(this.layout));
      if (this.undoStack.length > MAX_UNDO) this.undoStack.shift();
    },
    undo() {
      if (!this.undoStack.length) return false;
      this.layout = this.undoStack.pop();
      this.maximizedPanelId = null;
      this.normalize();
      this.persist();
      return true;
    },
    normalize() {
      const seen = new Set();
      this.layout.columns = (this.layout.columns || []).filter(c => Array.isArray(c.panels) && c.panels.length > 0);
      if (!this.layout.columns.length) this.layout = clone(BUILTIN_PRESETS['live-consultation']);
      for (const col of this.layout.columns) {
        col.panels = col.panels.filter(p => { if (!p?.id || seen.has(p.id)) return false; seen.add(p.id); return true; });
        const flexPanels = col.panels.filter(p => !p.minimized);
        const totalH = flexPanels.reduce((s, p) => s + (Number(p.heightPct) || 33), 0) || 100;
        flexPanels.forEach(p => { p.heightPct = Number((((Number(p.heightPct) || 33) / totalH) * 100).toFixed(2)); });
      }
      this.layout.columns = this.layout.columns.filter(c => c.panels.length > 0);
      const totalW = this.layout.columns.reduce((s, c) => s + (Number(c.widthPct) || 33), 0) || 100;
      this.layout.columns.forEach(c => { c.widthPct = Number((((Number(c.widthPct) || 33) / totalW) * 100).toFixed(2)); });
      this.layout.hiddenPanels = PANEL_REGISTRY.map(p => p.id).filter(id => !seen.has(id));
    },
    loadPreset(key) {
      this.pushUndo();
      if (BUILTIN_PRESETS[key]) { this.activePresetKey = key; this.layout = clone(BUILTIN_PRESETS[key]); }
      else if (this.customLayouts[key]) { this.activePresetKey = key; this.layout = clone(this.customLayouts[key]); }
      this.maximizedPanelId = null;
      this.normalize();
      this.persist();
    },
    saveCustomLayout(name) {
      const clean = String(name || '').trim().slice(0, 40);
      if (!clean) return null;
      const slug = 'custom:' + clean.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]+/g, '-');
      this.customLayouts[slug] = { name: clean, columns: clone(this.layout.columns), hiddenPanels: [...this.layout.hiddenPanels] };
      this.activePresetKey = slug;
      this.persist();
      return slug;
    },
    deleteCustomLayout(key) {
      if (!this.customLayouts[key]) return false;
      this.pushUndo();
      delete this.customLayouts[key];
      if (this.activePresetKey === key) {
        this.activePresetKey = 'live-consultation';
        this.layout = clone(BUILTIN_PRESETS['live-consultation']);
      }
      this.normalize();
      this.persist();
      return true;
    },
    toggleHide(panelId) {
      const isHidden = this.layout.hiddenPanels.includes(panelId);
      if (!isHidden && (PANEL_REGISTRY.length - this.layout.hiddenPanels.length) <= 1) return;
      this.pushUndo();
      if (isHidden) {
        let shortest = this.layout.columns[0];
        for (const c of this.layout.columns) if (c.panels.length < shortest.panels.length) shortest = c;
        shortest.panels.push({ id: panelId, heightPct: 33, minimized: false });
      } else {
        for (const c of this.layout.columns) c.panels = c.panels.filter(p => p.id !== panelId);
        if (this.maximizedPanelId === panelId) this.maximizedPanelId = null;
      }
      this.normalize();
      this.persist();
    },
    toggleMinimize(panelId) {
      for (const c of this.layout.columns) {
        const p = c.panels.find(x => x.id === panelId);
        if (p) { p.minimized = !p.minimized; break; }
      }
      if (this.maximizedPanelId === panelId) this.maximizedPanelId = null;
      this.normalize();
      this.persist();
    },
    toggleMaximize(panelId) { this.maximizedPanelId = this.maximizedPanelId === panelId ? null : panelId; },
    movePanelNextColumn(panelId) {
      if (this.layout.columns.length < 2) return;
      this.pushUndo();
      for (let ci = 0; ci < this.layout.columns.length; ci++) {
        const idx = this.layout.columns[ci].panels.findIndex(p => p.id === panelId);
        if (idx >= 0) {
          const [moved] = this.layout.columns[ci].panels.splice(idx, 1);
          const nextCi = (ci + 1) % this.layout.columns.length;
          this.layout.columns[nextCi].panels.push(moved);
          break;
        }
      }
      this.normalize();
      this.persist();
    },
    swapPanels(srcId, dstId) {
      if (!srcId || !dstId || srcId === dstId) return;
      this.pushUndo();
      let a = null, b = null;
      this.layout.columns.forEach((c, ci) => c.panels.forEach((p, pi) => {
        if (p.id === srcId) a = { ci, pi, p };
        if (p.id === dstId) b = { ci, pi, p };
      }));
      if (a && b) {
        this.layout.columns[a.ci].panels[a.pi] = b.p;
        this.layout.columns[b.ci].panels[b.pi] = a.p;
        this.normalize();
        this.persist();
      }
    },
    revealAndFocus(panelId) {
      if (this.layout.hiddenPanels.includes(panelId)) this.toggleHide(panelId);
      for (const c of this.layout.columns) {
        const p = c.panels.find(x => x.id === panelId);
        if (p && p.minimized) p.minimized = false;
      }
      this.focusedPanelId = panelId;
    }
  };
  layoutMgr.hydrate();

  function buildVargaHouseDataStrict(chart, vargaCode) {
    if (!chart || !vargaCode) return null;
    if (vargaCode === 'D1') {
      if (!chart.lagna || !chart.planets) return null;
      const ascSign = Number(chart.lagna.signNum);
      if (!Number.isFinite(ascSign) || ascSign < 1 || ascSign > 12) return null;
      const houses = [];
      for (let h = 1; h <= 12; h++) houses.push({ house: h, signNum: ((ascSign - 1 + (h - 1)) % 12) + 1, items: [] });
      houses[0].items.push({ code: 'Asc', label: PLANET_META.Asc.shortHi, deg: shortDeg(chart.lagna.dms), retro: false, combust: false });
      for (const code of PLANET_CODES_9) {
        const p = chart.planets[code];
        if (!p || !Number.isFinite(Number(p.signNum))) continue;
        houses[(Number(p.signNum) - ascSign + 12) % 12].items.push({ code, label: p.shortHi || PLANET_META[code].shortHi, deg: shortDeg(p.dms), retro: !!p.retrograde, combust: !!p.combust });
      }
      return houses;
    }
    const v = chart.vargas && chart.vargas[vargaCode];
    if (!v || !v.planets || !Number.isFinite(Number(v.lagnaSignNum))) return null;
    const lagnaSign = Number(v.lagnaSignNum);
    if (lagnaSign < 1 || lagnaSign > 12) return null;
    const houses = [];
    for (let h = 1; h <= 12; h++) houses.push({ house: h, signNum: ((lagnaSign - 1 + (h - 1)) % 12) + 1, items: [] });
    houses[0].items.push({ code: 'Asc', label: PLANET_META.Asc.shortHi, deg: '', retro: false, combust: false });
    let placed = 0;
    for (const code of PLANET_CODES_9) {
      const vp = v.planets[code];
      const p = chart.planets && chart.planets[code];
      if (!vp || !Number.isFinite(Number(vp.signNum))) continue;
      houses[(Number(vp.signNum) - lagnaSign + 12) % 12].items.push({ code, label: (p && p.shortHi) || PLANET_META[code].shortHi, deg: '', retro: !!(p && p.retrograde), combust: !!(p && p.combust) });
      placed++;
    }
    return placed > 0 ? houses : null;
  }

  function buildUnavailableChartHtml(vargaCode) {
    const label = vargaCode === 'D9' ? 'नवमांश (D9)' : `${vargaCode} वर्ग`;
    return `<div class="sjk-ws-varga-missing" data-varga-missing="${esc(vargaCode)}" role="status"><div class="sjk-ws-missing-icon">⚠</div><strong>${esc(label)} डेटा उपलब्ध नहीं है</strong><p>D1 कुंडली को ${esc(vargaCode)} के रूप में नहीं दिखाया गया है। कृपया <strong>↻ पुनर्गणना</strong> करें।</p></div>`;
  }

  function renderStyledChart(houseData, chartStyle, showDeg, centerTitle, helpers = {}) {
    if (!Array.isArray(houseData) || houseData.length !== 12) return buildUnavailableChartHtml(centerTitle || 'Varga');
    if (global.Pl9ChartsVargas && typeof global.Pl9ChartsVargas.renderNorthIndianDiamondSvg === 'function') {
      try {
        var pl9Houses = {};
        for (var i = 0; i < houseData.length; i++) {
          var h = houseData[i];
          pl9Houses[i + 1] = {
            signNum: Number(h.signNum || h.rashiNum || ((i % 12) + 1)),
            planets: (h.planets || []).map(function (p) {
              return {
                key: p.code || p.key || p.nameEn || p.planetCode,
                signDegree: p.signDegree != null ? p.signDegree : p.degreeInSign,
                retrograde: Boolean(p.retrograde || p.isRetro),
                combust: Boolean(p.combust || p.isCombust)
              };
            })
          };
        }
        var pl9Input = { houses: pl9Houses, lagnaSign: Number(houseData[0].signNum || houseData[0].rashiNum || 1) };
        if (chartStyle === 'south' && typeof global.Pl9ChartsVargas.renderSouthIndianSquareSvg === 'function') {
          return global.Pl9ChartsVargas.renderSouthIndianSquareSvg(pl9Input, { theme: 'parashara', showDegrees: true, centerLabel: centerTitle || 'कुंडली' });
        }
        return global.Pl9ChartsVargas.renderNorthIndianDiamondSvg(pl9Input, { theme: 'parashara', showDegrees: true, centerLabel: centerTitle || 'कुंडली' });
      } catch (_pl9Err) {}
    }
    if (chartStyle === 'south') {
      if (global.CockpitViews?.renderSouthIndianSvg) return global.CockpitViews.renderSouthIndianSvg(houseData, showDeg, helpers.planetColor, centerTitle || 'दक्षिण भारतीय');
      if (global.CockpitViews?.renderChartSvg) return global.CockpitViews.renderChartSvg(houseData, 'south', showDeg, helpers, centerTitle);
    }
    if (typeof helpers.renderNorthIndianSvg === 'function') return helpers.renderNorthIndianSvg(houseData, showDeg);
    if (global.CockpitViews?.fallbackNorthIndianSvg) return global.CockpitViews.fallbackNorthIndianSvg(houseData, showDeg, helpers.planetColor);
    return '<div class="sjk-ws-varga-missing">चार्ट रेंडरर उपलब्ध नहीं।</div>';
  }

  function resolveDashaSafe(chart, nowMs) {
    if (global.ParasharaWorkstation?.resolveCurrentDasha) return global.ParasharaWorkstation.resolveCurrentDasha(chart, nowMs);
    const mds = chart?.vimshottari?.mahadashas || [];
    const curMdIdx = Math.max(0, mds.findIndex(m => nowMs >= Date.parse(m.startUtc) && nowMs <= Date.parse(m.endUtc)));
    const md = mds[curMdIdx] || null;
    const ads = md?.antardashas || [];
    const curAdIdx = Math.max(0, ads.findIndex(a => nowMs >= Date.parse(a.startUtc) && nowMs <= Date.parse(a.endUtc)));
    return { mds, curMdIdx, md, curAdIdx, ad: ads[curAdIdx] || null, pd: null, birthUtc: chart?.meta?.utcIso || mds[0]?.startUtc };
  }

  function calcPdSafe(adLord, startUtc, endUtc, birthUtc) {
    return global.ParasharaWorkstation?.calcPratyantardashasLocal ? global.ParasharaWorkstation.calcPratyantardashasLocal(adLord, startUtc, endUtc, birthUtc) : [];
  }

  function renderPanelBody(panelId, ctx) {
    const { rec, chart, wsState, helpers, nowMs } = ctx;
    const chartStyle = wsState.chartStyle === 'south' ? 'south' : 'north';

    if (panelId === 'd1') {
      const d1Houses = buildVargaHouseDataStrict(chart, 'D1');
      const houseBtns = Array.from({ length: 12 }, (_, i) =>
        `<button type="button" class="sjk-ws-chip ${wsState.inspectTarget?.type === 'house' && wsState.inspectTarget.val === i + 1 ? 'active' : ''}" data-sjk-inspect-house="${i + 1}">H${i + 1}</button>`
      ).join('');
      return `<div class="sjk-ws-chart-stage">${renderStyledChart(d1Houses, chartStyle, true, 'लग्न (D1)', helpers)}</div>
              <div class="sjk-ws-quick-houses"><span>भाव जाँच:</span>${houseBtns}</div>`;
    }

    if (panelId === 'd9') {
      const subTab = wsState.d9SubTab === 'matrix' ? 'matrix' : 'chart';
      const vCode = wsState.vargaCode || 'D9';
      const tabs = `<div class="sjk-ws-mini-tabs">
        <button type="button" class="${subTab === 'chart' ? 'active' : ''}" data-sjk-subtab="d9:chart">वर्ग कुंडली</button>
        <button type="button" class="${subTab === 'matrix' ? 'active' : ''}" data-sjk-subtab="d9:matrix">16-वर्ग मैट्रिक्स (D1–D60)</button>
      </div>`;
      if (subTab === 'matrix') {
        const mv = global.SjkAstroAnalysis?.buildMultiVargaMatrix?.(chart) || { vargas: [], rows: [], available: [], missing: [] };
        return `${tabs}<div class="sjk-ws-muted">उपलब्ध: ${mv.available.length}/16 वर्ग${mv.missing.length ? ` · अनुपलब्ध: ${mv.missing.join(', ')}` : ''}</div>
          <div class="sjk-ws-table-wrap"><table class="sjk-ws-table sjk-ws-compact-tbl"><thead><tr><th>ग्रह</th>${mv.vargas.map(v => `<th>${v}</th>`).join('')}</tr></thead><tbody>
            ${mv.rows.map(r => `<tr><td><strong>${esc(r.nameHi)}</strong></td>${mv.vargas.map(v => `<td>${r.cells[v] != null ? r.cells[v] : '—'}</td>`).join('')}</tr>`).join('')}
          </tbody></table></div>`;
      }
      const vHouses = buildVargaHouseDataStrict(chart, vCode);
      const vSignNum = chart?.vargas?.[vCode]?.lagnaSignNum;
      const vSignHi = Number.isFinite(Number(vSignNum)) ? (SIGN_NAMES_HI[Number(vSignNum)] || '') : '';
      const vOpts = VARGA_LIST.map(v => `<option value="${esc(v.code)}" ${v.code === vCode ? 'selected' : ''}>${esc(v.label)}</option>`).join('');
      return `${tabs}<div class="sjk-ws-subbar"><select class="sjk-ws-select" data-sjk-varga-select>${vOpts}</select><span class="sjk-ws-head-tag">${esc(vCode)}${vSignHi ? ` · ${esc(vSignHi)}` : ''}</span></div>
        <div class="sjk-ws-chart-stage">${vHouses ? renderStyledChart(vHouses, chartStyle, false, vCode, helpers) : buildUnavailableChartHtml(vCode)}</div>`;
    }

    if (panelId === 'planets') {
      const rows = global.SjkAstroAnalysis?.buildPlanetaryTable?.(chart) || [];
      if (!rows.length) return '<div class="sjk-ws-empty">ग्रह तालिका उपलब्ध नहीं।</div>';
      return `<div class="sjk-ws-table-wrap"><table class="sjk-ws-table">
        <thead><tr><th>ग्रह</th><th>राशि / अंश</th><th>नक्षत्र</th><th>भाव</th><th>स्वामित्व</th><th>बल</th><th>दृष्टि / युति</th></tr></thead>
        <tbody>${rows.map(r => `
          <tr class="sjk-ws-click-row ${wsState.inspectTarget?.type === 'planet' && wsState.inspectTarget.val === r.code ? 'is-selected' : ''}" ${r.code !== 'Asc' ? `data-sjk-inspect-planet="${esc(r.code)}"` : ''}>
            <td><strong>${esc(r.nameHi)}</strong>${r.retrograde ? ' <span class="sjk-tag-r">व</span>' : ''}${r.combust ? ' <span class="sjk-tag-c">अ</span>' : ''}${r.vargottama ? ' <span class="sjk-tag-v" title="वर्गोत्तम">V</span>' : ''}</td>
            <td>${esc(r.signHi)} ${esc(shortDeg(r.dms))}</td><td>${esc(r.nakshatraHi)}</td><td>H${esc(r.house)}</td>
            <td>${r.lordship.length ? r.lordship.map(h => 'H' + h).join(',') : '—'}</td>
            <td><span class="sjk-ws-pill ${r.dignity?.code === 'exalted' || r.dignity?.code === 'own' ? 'ok' : (r.dignity?.code === 'debilitated' ? 'warn' : 'info')}">${esc(r.dignity?.labelHi || 'सम')}</span></td>
            <td>${r.aspects.length ? 'दृष्टि:' + r.aspects.map(h => 'H' + h).join(',') : '—'}${r.conjuncts.length ? ` · युति:${r.conjuncts.join(',')}` : ''}</td>
          </tr>`).join('')}</tbody></table></div>`;
    }

    if (panelId === 'dasha') {
      const { md, ad, pd } = resolveDashaSafe(chart, nowMs);
      const tNotes = global.SjkPkmWorkflow?.getTimelineNotes?.(rec.id) || [];
      const curLbl = [md?.lordHi, ad?.lordHi, pd?.lordHi].filter(Boolean).join(' → ');
      const pcv = global.TsjParasharaClassicView;
      let dashaHtml = '';
      if (pcv && typeof pcv.normalizeChart === 'function' && typeof pcv.getDashaViewRows === 'function') {
        if (!wsState.plDasha) {
          wsState.plDasha = { dashaSystem: 'vimshottari', dashaLevel: 'MD', dashaMdIdx: 0, dashaAdIdx: 0, dashaPdIdx: 0, dashaSdIdx: 0, dashaFilterByMd: false, dashaOffset: 0, selectedDashaRowIdx: 0 };
        }
        const norm = pcv.normalizeChart(chart);
        const ds = wsState.plDasha;
        const dashaView = pcv.getDashaViewRows(norm, ds);
        const dashaSysOptionsHtml = [
          { id: 'vimshottari', label: 'विंशोत्तरी (5-स्तरीय)' },
          { id: 'yogini',      label: 'योगिनी' },
          { id: 'chara',       label: 'चर दशा' }
        ].map(d => `<option value="${d.id}"${ds.dashaSystem === d.id ? ' selected' : ''}>${esc(d.label)}</option>`).join('');
        const dashaRowsHtml = (dashaView.visibleRows || []).map(row => {
          let cls = 'tsj-pl-dasha-row';
          if (row.idx === ds.selectedDashaRowIdx) cls += ' is-selected';
          if (row.isCurrent) cls += ' is-current';
          return `<tr class="${cls}" data-sjk-pl-dasha="row" data-row-idx="${row.idx}" data-md-idx="${row.mdIdx !== undefined ? row.mdIdx : row.idx}" data-ad-idx="${row.adIdx !== undefined ? row.adIdx : 0}" data-pd-idx="${row.pdIdx !== undefined ? row.pdIdx : 0}" data-sd-idx="${row.sdIdx !== undefined ? row.sdIdx : 0}">` +
            `<td class="tsj-pl-dasha-code">${row.codeHtml}</td>` +
            `<td class="tsj-pl-dasha-day">${esc(pcv.getWeekdayHi(row.date))}</td>` +
            `<td class="tsj-pl-dasha-date">${esc(pcv.formatDateDDMMYYYY(row.date))}</td>` +
          `</tr>`;
        }).join('');
        const canZoomIn = ds.dashaSystem === 'vimshottari' ? (dashaView.level !== 'PrD') : (dashaView.level === 'MD');
        dashaHtml = `
          <div class="tsj-pl-pane" style="border:1px solid var(--tsj-pl-border-soft,#C4B89E);border-radius:8px;overflow:hidden;margin-bottom:8px;background:var(--tsj-pl-parchment,#FAF5E8);">
            <div class="tsj-pl-dasha-subbar" style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 8px;background:var(--tsj-pl-parchment-alt,#F4ECDA);border-bottom:1px solid var(--tsj-pl-border-soft,#C4B89E);">
              <span class="tsj-pl-dasha-crumb" style="font-weight:700;font-size:12px;">${esc(dashaView.breadcrumb)}</span>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <div class="tsj-pl-blue-pills">
                  <button type="button" class="tsj-pl-pill-btn" data-sjk-pl-dasha="zoom-out" title="ऊपर के स्तर पर जाएँ"${dashaView.level === 'MD' ? ' disabled' : ''}>−</button>
                  <button type="button" class="tsj-pl-pill-btn" data-sjk-pl-dasha="zoom-in" title="अंदर के स्तर पर जाएँ"${!canZoomIn ? ' disabled' : ''}>+</button>
                  <button type="button" class="tsj-pl-pill-btn" data-sjk-pl-dasha="up" title="पिछली दशाएँ"${dashaView.offset <= 0 ? ' disabled' : ''}>▲</button>
                  <button type="button" class="tsj-pl-pill-btn" data-sjk-pl-dasha="down" title="अगली दशाएँ"${dashaView.offset >= dashaView.maxOffset ? ' disabled' : ''}>▼</button>
                </div>
                <select class="tsj-pl-select" data-sjk-pl-dasha-sys aria-label="दशा प्रणाली">${dashaSysOptionsHtml}</select>
              </div>
            </div>
            <div class="tsj-pl-dasha-list" style="max-height:290px;overflow-y:auto;">
              <table class="tsj-pl-dasha-table" style="width:100%;"><tbody>${dashaRowsHtml}</tbody></table>
            </div>
            <div style="font-size:11px;color:#5C5044;padding:4px 8px;border-top:1px dashed #d4bfa0;">💡 किसी दशा पंक्ति पर 2 बार टैप करें या <strong>+</strong> दबाएँ (MD → AD → PD → SD → PrD)</div>
          </div>`;
      } else {
        dashaHtml = '<div class="sjk-ws-empty">दशा डेटा उपलब्ध नहीं।</div>';
      }

      return `<div class="sjk-ws-subbar"><strong>सक्रिय:</strong> <span class="sjk-ws-pill ok">${esc(curLbl || '—')}</span></div>${dashaHtml}
        <div class="sjk-ws-timeline-box">
          <div class="sjk-ws-subhead">दशा / गोचर समयरेखा टिप्पणियाँ (${tNotes.length}):</div>
          <div class="sjk-ws-inline-controls">
            <input type="date" class="sjk-ws-date-input" data-sjk-tl-date value="${esc(wsState.gocharDate || new Date().toISOString().slice(0, 10))}">
            <input type="text" class="sjk-ws-input" data-sjk-tl-note placeholder="इस दशा/तिथि पर टिप्पणी लिखें…">
            <button type="button" class="button small" data-sjk-action="add-timeline-note" data-period="${esc(curLbl || 'दशा')}">+ जोड़ें</button>
          </div>
          ${tNotes.slice(0, 4).map(n => `<div class="sjk-ws-tl-row"><span><strong>${esc(n.date)}</strong> [${esc(n.periodLabel)}]: ${esc(n.note)}</span><button type="button" class="sjk-ws-x" data-sjk-del-tl="${esc(n.id)}">×</button></div>`).join('')}
        </div>`;
    }

    if (panelId === 'bala') {
      const sb = chart?.shadbala?.planets || chart?.shadbala || null;
      const bhavas = global.SjkAstroAnalysis?.analyze12Bhavas?.(chart) || [];
      const pcv = global.TsjParasharaClassicView;
      let svgHtml = '';
      if (pcv && typeof pcv.normalizeChart === 'function' && typeof pcv.getShadbalaRatios === 'function' && typeof pcv.renderShadbalaChartSvg === 'function') {
        const norm = pcv.normalizeChart(chart);
        const ratios = pcv.getShadbalaRatios(norm);
        svgHtml = `<div class="tsj-pl-pane" style="border:1px solid var(--tsj-pl-border-soft,#C4B89E);border-radius:8px;overflow:hidden;margin-bottom:8px;padding:6px;background:var(--tsj-pl-parchment,#FAF5E8);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-size:12px;font-weight:700;color:#2F6E1E;">
            <span>📊 षड्बल तुलना ग्राफ़ (TSJ 9.0 दृश्य)</span>
            <span style="font-size:11px;color:#5C5044;">हरा ≥ 1.00 रूपा · लाल &lt; 1.00</span>
          </div>
          ${pcv.renderShadbalaChartSvg(ratios)}
        </div>`;
      }
      const sbRows = sb ? PLANET_CODES_7.map(code => {
        const it = sb[code]; if (!it) return '';
        const rupas = Number.isFinite(Number(it.totalRupas)) ? Number(it.totalRupas).toFixed(2) : (Number.isFinite(Number(it.rupas)) ? Number(it.rupas).toFixed(2) : '—');
        const pct = Number.isFinite(Number(it.percentOfRequired)) ? `${Math.round(Number(it.percentOfRequired))}%` : (Number.isFinite(Number(it.ratio)) ? `${Math.round(Number(it.ratio) * 100)}%` : '—');
        const strong = Number(it.percentOfRequired) >= 100 || Number(it.ratio) >= 1;
        return `<tr><td><strong>${esc(PLANET_META[code].nameHi)}</strong></td><td>${esc(rupas)}</td><td><span class="sjk-ws-pill ${strong ? 'ok' : 'warn'}">${esc(pct)}</span></td><td>${it.rank ? '#' + it.rank : '—'}</td></tr>`;
      }).filter(Boolean).join('') : '';
      const savChips = bhavas.map(b => `<span class="sjk-ws-sav-chip ${(b.savBindus || 0) >= 28 ? 'ok' : ''}" data-sjk-inspect-house="${b.house}">H${b.house}: <strong>${b.savBindus != null ? b.savBindus : '—'}</strong></span>`).join('');
      return `${svgHtml}<div class="sjk-ws-table-wrap"><table class="sjk-ws-table"><thead><tr><th>ग्रह (षड्बल)</th><th>रूपा</th><th>बल %</th><th>रैंक</th></tr></thead><tbody>${sbRows || '<tr><td colspan="4">षड्बल अनुपलब्ध</td></tr>'}</tbody></table></div>
        <div class="sjk-ws-sav-wrap"><div class="sjk-ws-subhead">सर्वाष्टकवर्ग (SAV बिंदु):</div><div class="sjk-ws-sav-grid">${savChips}</div></div>`;
    }

    if (panelId === 'gochar') {
      const matchedGochar = (wsState.gocharData && wsState.gocharChartId === rec.id) ? wsState.gocharData : null;
      const tpMap = matchedGochar?.transitChart?.planets || null;
      const lagnaSign = chart?.lagna?.signNum || null;
      const moonSign = chart?.planets?.Mo?.signNum || null;
      const selectedBhava = Number(wsState.bhavaNum || 7);
      const matchedBs = (wsState.bhavaSiddhi && wsState.bhavaSiddhiChartId === rec.id) ? wsState.bhavaSiddhi : null;
      const bsOpts = BHAVA_TOPICS.map(t => `<option value="${t.bhava}" ${t.bhava === selectedBhava ? 'selected' : ''}>${esc(t.label)}</option>`).join('');
      const gocharBody = wsState.gocharLoading ? '<div class="sjk-ws-empty">गोचर लोड हो रहा है…</div>'
        : (!tpMap ? '<div class="sjk-ws-empty">गोचर देखने हेतु ↻ गोचर दबाएँ।</div>'
          : `<div class="sjk-ws-table-wrap"><table class="sjk-ws-table"><thead><tr><th>गोचर ग्रह</th><th>राशि</th><th>लग्न से</th><th>चन्द्र से</th></tr></thead><tbody>
              ${['Sa', 'Ju', 'Ra', 'Ke', 'Ma', 'Mo'].map(c => {
                const tp = tpMap[c]; if (!tp) return '';
                return `<tr><td><strong>${esc(PLANET_META[c].nameHi)}</strong></td><td>${esc(SIGN_NAMES_HI[tp.signNum] || '—')} ${esc(shortDeg(tp.dms))}</td><td>H${lagnaSign ? (((tp.signNum - lagnaSign + 12) % 12) + 1) : '—'}</td><td>H${moonSign ? (((tp.signNum - moonSign + 12) % 12) + 1) : '—'}</td></tr>`;
              }).join('')}</tbody></table></div>`);
      const bsBody = wsState.bhavaSiddhiLoading ? '<div class="sjk-ws-empty">भाव सिद्धि स्कैन चल रहा है…</div>'
        : (!matchedBs ? '<div class="sjk-ws-muted">भाव चुनकर ⚡ भाव सिद्धि दबाएँ।</div>'
          : `<div class="sjk-ws-bs-verdict"><span class="sjk-ws-pill ${matchedBs.currentEval?.isSiddhiActive ? 'ok' : 'info'}">${esc(matchedBs.currentEval?.statusHi || matchedBs.currentEval?.verdictHi || 'पूर्ण')}</span></div>
             ${(matchedBs.upcomingWindows || []).slice(0, 3).map(w => `<div class="sjk-ws-win-item">• <strong>${esc(w.startDate || w.date || '')}</strong> ${w.endDate ? '– ' + esc(w.endDate) : ''} · ${esc(w.summaryHi || w.labelHi || '')}</div>`).join('')}`);
      return `<div class="sjk-ws-subbar">
          <input type="date" class="sjk-ws-date-input" data-sjk-gochar-date value="${esc(wsState.gocharDate || '')}">
          <button type="button" class="button small" data-sjk-action="refresh-gochar">↻ गोचर</button>
          <select class="sjk-ws-select" data-sjk-bs-bhava>${bsOpts}</select>
          <button type="button" class="button small button-primary" data-sjk-action="run-bhava-siddhi">⚡ भाव सिद्धि</button>
        </div>${gocharBody}<div class="sjk-ws-bs-box"><strong>भाव सिद्धि काल:</strong> ${bsBody}</div>`;
    }

    if (panelId === 'yogas') {
      const subTab = wsState.yogasSubTab || 'interp';
      const matchedGochar = (wsState.gocharData && wsState.gocharChartId === rec.id) ? wsState.gocharData : null;
      const tabs = `<div class="sjk-ws-mini-tabs">
        <button type="button" class="${subTab === 'interp' ? 'active' : ''}" data-sjk-subtab="yogas:interp">बुद्धिमत्तापूर्ण व्याख्या</button>
        <button type="button" class="${subTab === 'yogas' ? 'active' : ''}" data-sjk-subtab="yogas:yogas">योग / 12-भाव</button>
        <button type="button" class="${subTab === 'compare' ? 'active' : ''}" data-sjk-subtab="yogas:compare">2-कुंडली तुलना</button>
      </div>`;

      if (subTab === 'interp') {
        const interp = global.SjkAstroAnalysis?.generateChartInterpretation?.(chart, matchedGochar) || { positive: [], challenging: [], cancellations: [], activeTriggers: [] };
        return `${tabs}
          <div class="sjk-ws-subhead">✦ शुभ योग व बल (${interp.positive.length}):</div>
          ${interp.positive.map(x => `<div class="sjk-ws-interp-card is-pos"><button type="button" class="sjk-ws-link-title" data-sjk-inspect-yoga="${esc(x.titleHi)}"><strong>${esc(x.titleHi)}</strong></button> — ${esc(x.evidenceHi)}</div>`).join('') || '<div class="sjk-ws-muted">कोई प्रमुख शुभ योग चिह्नित नहीं।</div>'}
          <div class="sjk-ws-subhead">⚠ चुनौतियाँ व दोष (${interp.challenging.length}):</div>
          ${interp.challenging.map(x => `<div class="sjk-ws-interp-card is-neg"><strong>${esc(x.titleHi)}</strong> — ${esc(x.evidenceHi)}</div>`).join('') || '<div class="sjk-ws-muted">कोई प्रमुख दोष चिह्नित नहीं।</div>'}
          ${interp.cancellations.length ? `<div class="sjk-ws-subhead">✓ दोष-भंग / परिहार (${interp.cancellations.length}):</div>${interp.cancellations.map(x => `<div class="sjk-ws-interp-card is-can"><strong>${esc(x.titleHi)}</strong> — ${esc(x.evidenceHi)}</div>`).join('')}` : ''}
          ${interp.activeTriggers.length ? `<div class="sjk-ws-subhead">⏳ सक्रिय दशा व गोचर संकेत:</div>${interp.activeTriggers.map(x => `<div class="sjk-ws-interp-card"><strong>${esc(x.titleHi)}</strong> — ${esc(x.evidenceHi)}</div>`).join('')}` : ''}`;
      }

      if (subTab === 'compare') {
        const others = (wsState.allCharts || []).filter(c => c.id !== rec.id);
        const cmpOpts = `<option value="">-- तुलना हेतु दूसरी कुंडली चुनें --</option>` + others.map(c => `<option value="${esc(c.id)}" ${wsState.compareChartId === c.id ? 'selected' : ''}>${esc(c.display_name)} (${esc(c.birth_date || '')})</option>`).join('');
        const cmp = wsState.compareResult || null;
        return `${tabs}<div class="sjk-ws-subbar"><select class="sjk-ws-select" data-sjk-compare-select>${cmpOpts}</select></div>
          ${cmp ? `<div class="sjk-ws-verdict-bar"><strong>लग्न:</strong> ${esc(cmp.lagnaA)} बनाम ${esc(cmp.lagnaB)} (${esc(cmp.lagnaRelationHi)}) · <strong>चन्द्र:</strong> ${esc(cmp.moonA)} बनाम ${esc(cmp.moonB)} (${esc(cmp.moonRelationHi)}) · <strong>D9:</strong> ${esc(cmp.d9LagnaA)} / ${esc(cmp.d9LagnaB)}</div>
            <div class="sjk-ws-table-wrap"><table class="sjk-ws-table"><thead><tr><th>ग्रह</th><th>${esc(cmp.nameA)}</th><th>${esc(cmp.nameB)}</th><th>संबंध</th></tr></thead><tbody>
              ${cmp.planetRows.map(r => `<tr><td><strong>${esc(r.nameHi)}</strong></td><td>${esc(r.signA)}</td><td>${esc(r.signB)}</td><td>${esc(r.relationHi)}</td></tr>`).join('')}
            </tbody></table></div>` : '<div class="sjk-ws-empty">तुलना देखने के लिए ऊपर दूसरी कुंडली चुनें।</div>'}`;
      }

      const yd = global.SjkAstroAnalysis?.summarizeYogasAndDoshas?.(chart, matchedGochar) || { yogas: [], doshas: [] };
      const bhavas = global.SjkAstroAnalysis?.analyze12Bhavas?.(chart) || [];
      return `${tabs}<div class="sjk-ws-badges" style="margin-bottom:6px;">${yd.doshas.map(d => `<span class="sjk-ws-pill ${d.active ? 'warn' : 'ok'}">${esc(d.nameHi)}: ${esc(d.statusHi)}</span>`).join('')}</div>
        <div class="sjk-ws-yoga-list">${yd.yogas.slice(0, 6).map(y => `<div class="sjk-ws-yoga-item"><button type="button" class="sjk-ws-link-title" data-sjk-inspect-yoga="${esc(y.nameHi)}">✦ ${esc(y.nameHi)}</button>${y.descHi ? ` — ${esc(y.descHi.slice(0, 100))}` : ''}</div>`).join('')}</div>
        <div class="sjk-ws-subhead">12-भाव स्वामित्व (क्लिक कर जांचें):</div>
        <div class="sjk-ws-bhava-grid">${bhavas.map(b => `<button type="button" class="sjk-ws-bhava-tile" data-sjk-inspect-house="${b.house}"><strong>H${b.house}</strong> ${esc(b.signHi)}<br><small>${esc(b.lordHi)} (H${b.lordHouse || '—'})</small></button>`).join('')}</div>`;
    }

    if (panelId === 'inspector') {
      const target = wsState.inspectTarget || { type: 'house', val: 5 };
      const kg = global.SjkKnowledgeGraph;
      const trail = wsState.graphTrailSnap || { items: [], canBack: false, canForward: false };
      let data = null;
      if (kg && wsState.kgIndex) {
        if (target.type === 'planet') data = kg.inspectPlanet(chart, target.val, wsState.kgIndex);
        else if (target.type === 'yoga') data = kg.inspectYoga(chart, target.val, wsState.kgIndex);
        else if (target.type === 'sutra') data = kg.inspectSutra(target.val, wsState.kgIndex);
        else data = kg.inspectHouse(chart, target.val, wsState.kgIndex);
      }
      const trailHtml = trail.items.length ? `<div class="sjk-ws-trail">
        <button type="button" class="sjk-ws-chip" data-sjk-action="trail-back" ${trail.canBack ? '' : 'disabled'}>◀</button>
        <button type="button" class="sjk-ws-chip" data-sjk-action="trail-fwd" ${trail.canForward ? '' : 'disabled'}>▶</button>
        ${trail.items.map(it => `<button type="button" class="sjk-ws-chip ${it.isCurrent ? 'active' : ''}" data-sjk-trail-idx="${it.index}">${esc(it.labelHi)}</button>`).join('')}
      </div>` : '';

      const headText = target.type === 'planet' ? `ग्रह: ${PLANET_META[target.val]?.nameHi || target.val}`
        : (target.type === 'yoga' ? `योग: ${target.val}`
          : (target.type === 'sutra' ? `सूत्र विवरण: ${data?.sutra?.ref || target.val}`
            : `भाव H${target.val} (${data?.bhava?.signHi || '—'} · भावेश ${data?.bhava?.lordHi || '—'} · ${data?.vargaCode || 'D9'})`));

      const sutraDetailHtml = (target.type === 'sutra' && data?.sutra) ? `<div class="sjk-ws-derived-box">
        <div><strong>स्रोत:</strong> ${esc(data.sutra.book)} · ${esc(data.sutra.ref)}</div>
        ${data.sutra.original ? `<div><strong>मूल सूत्र:</strong> ${esc(data.sutra.original)}</div>` : ''}
        <div><strong>अर्थ:</strong> ${esc(data.sutra.simpleHi || data.sutra.detailedHi)}</div>
        ${data.sutra.exceptions ? `<div><strong>अपवाद:</strong> ${esc(data.sutra.exceptions)}</div>` : ''}
      </div>` : '';

      const sutraHtml = data ? ['bphs', 'phaladeepika', 'guruji', 'premium'].map(bk => {
        const list = data.sutras?.[bk] || [];
        if (!list.length) return '';
        const lbl = bk === 'bphs' ? 'BPHS' : (bk === 'phaladeepika' ? 'फलदीपिका' : (bk === 'premium' ? 'प्रीमियम' : 'गुरुजी सूत्र'));
        return `<div class="sjk-ws-kg-group"><div class="sjk-ws-subhead">${lbl} (${list.length})</div>${list.slice(0, 4).map(it => `<div class="sjk-ws-sutra-card"><div class="sjk-ws-sutra-top"><button type="button" class="sjk-ws-link-title" data-sjk-inspect-sutra="${esc(it.rawId)}"><span class="sjk-ws-ref">${esc(it.ref)}</span></button><span class="sjk-ws-reason-tag">${esc(it.connectionReasonHi || '')}</span></div>${esc(it.snippet.slice(0, 155))}</div>`).join('')}</div>`;
      }).join('') : '<div class="sjk-ws-empty">नॉलेज ग्राफ़ लोड हो रहा है…</div>';

      const lessonHtml = data?.lessons?.length ? `<div class="sjk-ws-kg-group"><div class="sjk-ws-subhead">संबंधित गुरुजी पाठ (${data.lessons.length})</div>${data.lessons.slice(0, 4).map(l => `<button type="button" class="sjk-ws-lesson-link" data-sjk-open-lesson="${esc(l.rawId)}">📖 ${esc(l.ref)}: ${esc(l.title.slice(0, 85))} <small>(${esc(l.connectionReasonHi || '')})</small></button>`).join('')}</div>` : '';
      return `${trailHtml}<div class="sjk-ws-subbar"><strong>${esc(headText)}</strong></div>${sutraDetailHtml}<div class="sjk-ws-scroll-pane">${sutraHtml}${lessonHtml}</div>`;
    }

    if (panelId === 'research') {
      const qVal = wsState.researchQuery || '';
      const res = wsState.researchResult || null;
      const tplBtns = QUESTION_TEMPLATES.map(t => `<button type="button" class="sjk-ws-tpl-btn" data-sjk-question-tpl="${esc(t.q)}">${esc(t.label)}</button>`).join('');
      let outHtml = '<div class="sjk-ws-muted">प्रश्न लिखें या 1-क्लिक विषय चुनें — विश्वास %, लागू होने का कारण, अनुपलब्ध साक्ष्य और BPHS/फलदीपिका/गुरुजी तुलना तुरंत दिखेगी।</div>';
      if (res && res.query) {
        const missingHtml = res.missingEvidenceHi?.length ? `<div class="sjk-ws-conflict-box"><strong>⚠ सीमित साक्ष्य:</strong> ${res.missingEvidenceHi.map(m => esc(m)).join(' | ')}</div>` : '';
        const cmpHtml = res.classicalComparison?.summaryHi ? `<div class="sjk-ws-derived-box"><strong>शास्त्रीय तुलना:</strong> ${esc(res.classicalComparison.summaryHi)}</div>` : '';
        const bucketsHtml = Object.entries(res.buckets || {}).map(([, b]) => {
          if (!b.applicable?.length && !b.nonApplicable?.length) return '';
          return `<div class="sjk-ws-res-bucket">
            <div class="sjk-ws-subhead">${esc(b.label)} — लागू: ${b.applicable.length}${b.nonApplicable.length ? ` · गैर-लागू: ${b.nonApplicable.length}` : ''}</div>
            ${b.applicable.slice(0, 5).map(it => `<div class="sjk-ws-sutra-card">
              <div class="sjk-ws-sutra-top"><button type="button" class="sjk-ws-link-title" data-sjk-inspect-sutra="${esc(it.id)}"><span class="sjk-ws-ref">${esc(it.ref || it.sourceBook)}</span></button><span class="sjk-ws-pill ${it.match.status === 'FULL_MATCH' ? 'ok' : 'info'}">${esc(it.confidencePct)}% · ${esc(it.match.status)}</span></div>
              <div>${esc(it.meaningHi)}</div>
              ${it.whyAppliesHi ? `<div class="sjk-ws-why">${esc(it.whyAppliesHi)}</div>` : ''}
            </div>`).join('')}
          </div>`;
        }).join('');
        const lessonsHtml = res.lessons?.length ? `<div class="sjk-ws-res-bucket"><div class="sjk-ws-subhead">संबंधित गुरुजी पाठ (${res.lessons.length})</div>${res.lessons.slice(0, 4).map(l => `<button type="button" class="sjk-ws-lesson-link" data-sjk-open-lesson="${esc(l.id)}">📖 पाठ ${esc(l.pathNumber)}: ${esc(l.titleHi.slice(0, 90))}</button>`).join('')}</div>` : '';
        outHtml = `<div class="sjk-ws-verdict-bar"><span><strong>निष्कर्ष:</strong> ${esc(res.summary?.verdictHi || '')}</span> <button type="button" class="button small" data-sjk-action="save-research-finding">💾 PKM में सेव</button></div>${missingHtml}${cmpHtml}${bucketsHtml}${lessonsHtml}`;
      }
      return `<div class="sjk-ws-research-bar"><input type="text" class="sjk-ws-input" data-sjk-research-input placeholder="प्रश्न लिखें (जैसे: संतान सुख कैसा है?)" value="${esc(qVal)}"><button type="button" class="button small button-primary" data-sjk-action="run-research">🔍 शोध</button></div>
        <div class="sjk-ws-tpl-strip">${tplBtns}</div><div class="sjk-ws-scroll-pane">${outHtml}</div>`;
    }

    if (panelId === 'guruji-book') {
      const book = wsState.gurujiBook || null;
      if (!book) return '<div class="sjk-ws-empty">566 गुरुजी पाठ लोड हो रहे हैं…</div>';
      const activeCh = wsState.bookChapterId || 'all';
      const q = wsState.bookQuery || '';
      const cat = wsState.bookCategory || 'all';
      const bmOnly = Boolean(wsState.bookBookmarkedOnly);
      const exOnly = Boolean(wsState.bookExceptionsOnly);
      const hits = global.SjkGurujiBook.searchBook(book, { query: q, chapterId: activeCh, category: cat, bookmarkedOnly: bmOnly, hasExceptionsOnly: exOnly });
      const activeEntry = (wsState.bookLessonId && book.byId.get(wsState.bookLessonId)) || hits[0] || null;
      const chOpts = `<option value="all">सभी 9 अध्याय (${book.totalLessons})</option>` + book.chapters.map(c => `<option value="${esc(c.id)}" ${c.id === activeCh ? 'selected' : ''}>${c.order}. ${esc(c.titleHi)} (${c.entries.length})</option>`).join('');
      const listHtml = hits.slice(0, 30).map(e => {
        const bm = global.SjkGurujiBook.isBookmarked(e.lessonId) ? '🔖 ' : '';
        return `<button type="button" class="sjk-ws-book-item ${activeEntry && activeEntry.lessonId === e.lessonId ? 'active' : ''}" data-sjk-open-lesson="${esc(e.lessonId)}">${bm}पाठ ${esc(e.pathNumber || e.lessonId)} · ${esc(e.parts[1].title.slice(0, 50))}</button>`;
      }).join('');
      const p = activeEntry?.parts;
      const isBm = activeEntry ? global.SjkGurujiBook.isBookmarked(activeEntry.lessonId) : false;
      const studyNote = activeEntry ? global.SjkGurujiBook.getLessonNote(activeEntry.lessonId) : '';
      const xrefChips = activeEntry ? (p[12].ruleIds || []).slice(0, 4).map(rid => `<button type="button" class="sjk-ws-chip" data-sjk-inspect-sutra="${esc(rid)}">🔗 ${esc(rid)}</button>`).join('') : '';
      const readerHtml = p ? `<div class="sjk-ws-book-reader">
        <div class="sjk-ws-book-head"><h4>${esc(p[1].title)}</h4>
          <div class="sjk-ws-inline-controls">
            <button type="button" class="button small ${isBm ? 'button-primary' : ''}" data-sjk-action="toggle-book-bm" data-lid="${esc(activeEntry.lessonId)}">${isBm ? '🔖 बुकमार्क' : '☆ बुकमार्क'}</button>
            <button type="button" class="button small" data-sjk-action="toggle-book-transcript">${wsState.bookShowTranscript ? 'Transcript छिपाएँ' : '📜 मूल Transcript'}</button>
            <button type="button" class="button small" data-sjk-action="print-book-chapter">🖨️ प्रिंट</button>
          </div>
        </div>
        ${xrefChips ? `<div class="sjk-ws-quick-houses" style="margin-bottom:6px;"><span>संबद्ध सूत्र:</span>${xrefChips}</div>` : ''}
        <div class="sjk-ws-derived-box"><strong>[व्युत्पन्न परिचय]</strong> ${esc(p[2].text)}</div>
        <p><strong>मुख्य सिद्धांत:</strong> ${esc(p[3].text)}</p>
        <p><strong>गुरुजी की व्याख्या:</strong> ${esc(p[5].text)}</p>
        ${p[6].length ? `<div><strong>प्रमुख नियम (${p[6].length}):</strong><ul class="sjk-ws-win-list">${p[6].map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>` : ''}
        ${p[7].length ? `<div><strong>अपवाद / विशेष शर्तें:</strong><ul class="sjk-ws-win-list">${p[7].map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>` : ''}
        ${p[9].text ? `<p><strong>मूल उदाहरण:</strong> ${esc(p[9].text)}</p>` : ''}
        <div class="sjk-ws-derived-box"><strong>[व्युत्पन्न प्रयोग — गुरुजी के मूल शब्द नहीं]</strong> ${esc(p[10].text)}</div>
        <div class="sjk-ws-study-note-box"><label><strong>मेरा अध्ययन नोट (स्थानीय सेव):</strong></label><textarea class="sjk-ws-notes-area" rows="2" data-sjk-book-note="${esc(activeEntry.lessonId)}" placeholder="इस पाठ पर अपना नोट लिखें…">${esc(studyNote)}</textarea></div>
        ${wsState.bookShowTranscript ? `<div class="sjk-ws-transcript-box"><strong>मूल Transcript (अपरिवर्तित — ${esc(activeEntry.lessonId)}, ${p[13].wordCount} शब्द):</strong><pre>${esc(p[13].rawText)}</pre></div>` : ''}
      </div>` : '<div class="sjk-ws-empty">कोई पाठ नहीं मिला।</div>';
      return `<div class="sjk-ws-subbar">
          <select class="sjk-ws-select" data-sjk-book-chapter>${chOpts}</select>
          <select class="sjk-ws-select" data-sjk-book-cat><option value="all" ${cat === 'all' ? 'selected' : ''}>सभी स्रोत</option><option value="class" ${cat === 'class' ? 'selected' : ''}>Class</option><option value="remedy" ${cat === 'remedy' ? 'selected' : ''}>Remedy</option><option value="youtube" ${cat === 'youtube' ? 'selected' : ''}>YouTube</option></select>
          <button type="button" class="sjk-ws-chip ${bmOnly ? 'active' : ''}" data-sjk-action="toggle-book-bm-filter">🔖 बुकमार्क</button>
          <button type="button" class="sjk-ws-chip ${exOnly ? 'active' : ''}" data-sjk-action="toggle-book-ex-filter">⚠ अपवाद</button>
          <input type="text" class="sjk-ws-input" data-sjk-book-search placeholder="566 पाठों में खोजें…" value="${esc(q)}">
        </div><div class="sjk-ws-book-split"><div class="sjk-ws-book-toc">${listHtml}</div>${readerHtml}</div>`;
    }
    if (panelId.startsWith('p3-') && global.SjkPhase3Panels) {
      const p3 = global.SjkPhase3Panels;
      const p3Ctx = {
        rec, chart, gocharData: wsState.gocharData || null,
        bhavaSiddhi: wsState.bhavaSiddhi || null,
        sutras: wsState.allSutras || [],
        lessons: wsState.allLessons || [],
        topicId: wsState.p3TopicId || 'marriage',
        questionText: wsState.researchQuery || '',
        btrStepMinutes: wsState.p3BtrStep || 2,
        btrRangeMinutes: wsState.p3BtrRange || 12,
        pl9RawText: wsState.p3Pl9Text || '',
        selectedTemplateId: wsState.p3TemplateId || 'complete'
      };
      if (panelId === 'p3-consultation' && p3.renderConsultationFaladeshPanel) return p3.renderConsultationFaladeshPanel(p3Ctx);
      if (panelId === 'p3-rules' && p3.renderRuleEditorPanel) return p3.renderRuleEditorPanel(p3Ctx);
      if (panelId === 'p3-varga-bala' && p3.renderShodashvargaStrengthPanel) return p3.renderShodashvargaStrengthPanel(p3Ctx);
      if (panelId === 'p3-dasha-timing' && p3.renderDashaTimingPanel) return p3.renderDashaTimingPanel(p3Ctx);
      if (panelId === 'p3-audit-btr' && p3.renderCalcAuditAndBtrPanel) return p3.renderCalcAuditAndBtrPanel(p3Ctx);
      if (panelId === 'p3-templates' && p3.renderReportTemplateEditor) return p3.renderReportTemplateEditor(p3Ctx);
      if (panelId === 'p3-reusable-hub' && global.SjkReusableHub?.renderReusableHubPanel) return global.SjkReusableHub.renderReusableHubPanel(p3Ctx);
    }
    return '';
  }

  function renderSingleWorkspace(rec, chart, wsState = {}, helpers = {}) {
    if (!rec || !chart || !chart.lagna) return '<div class="sjk-ws-empty">सिंगल वर्कस्पेस के लिए पहले एक वैध कुंडली चुनें।</div>';

    global.SjkPkmWorkflow?.recordRecentChart?.({ chartId: rec.id, name: rec.display_name, lagna: chart.lagna.signHi || '', dob: rec.birth_date || '' });
    const isStarred = global.SjkPkmWorkflow?.isStarred?.(rec.id) || false;
    const chartStrip = global.SjkPkmWorkflow?.getChartStrip?.({ starredOnly: Boolean(wsState.starredOnly), activeChartId: rec.id, limit: 7 }) || [];
    const savedNote = safeGet(WORKFLOW_NOTES_PREFIX + rec.id, '');
    const nowMs = Date.now();
    const dashaNow = resolveDashaSafe(chart, nowMs);
    const dashaBadge = [dashaNow.md?.lordShortHi, dashaNow.ad?.lordShortHi, dashaNow.pd?.lordShortHi].filter(Boolean).join('-');
    const chartStyle = wsState.chartStyle === 'south' ? 'south' : 'north';

    const presetOpts = [
      ...Object.entries(BUILTIN_PRESETS).map(([k, v]) => `<option value="${esc(k)}" ${layoutMgr.activePresetKey === k ? 'selected' : ''}>${esc(v.name || v.nameHi || k)}</option>`),
      ...Object.entries(layoutMgr.customLayouts).map(([k, v]) => `<option value="${esc(k)}" ${layoutMgr.activePresetKey === k ? 'selected' : ''}>★ ${esc(v.name || v.nameHi || k)}</option>`)
    ].join('');
    const isCustomActive = layoutMgr.activePresetKey.startsWith('custom:');

    const ctx = { rec, chart, wsState, helpers, nowMs };
    const colsHtml = layoutMgr.layout.columns.map((col, ci) => {
      const panelsHtml = col.panels.map((p, pi) => {
        const meta = PANEL_REGISTRY.find(m => m.id === p.id) || { id: p.id, titleHi: p.id, shortcut: '' };
        const isMax = layoutMgr.maximizedPanelId === p.id;
        const isFoc = layoutMgr.focusedPanelId === p.id;
        const vSplit = (pi < col.panels.length - 1 && !p.minimized)
          ? `<div class="sjk-ws-splitter-v" data-sjk-split-row="${ci}:${pi}" title="ऊपर-नीचे खींचकर पैनल की ऊँचाई बदलें"></div>` : '';
        return `<section class="sjk-ws-panel ${p.minimized ? 'is-minimized' : ''} ${isMax ? 'is-maximized' : ''} ${isFoc ? 'is-focused' : ''}" data-sjk-panel-id="${esc(p.id)}" data-sjk-col-idx="${ci}" data-sjk-row-idx="${pi}" style="${p.minimized ? '' : `flex:${p.heightPct || 33} 1 0%;`}" draggable="true">
            <header class="sjk-ws-panel-head" title="पैनल स्वैप करने के लिए ड्रैग करें (Ctrl+${meta.shortcut})">
              <span class="sjk-ws-panel-title">${esc(meta.titleHi)}</span>
              <div class="sjk-ws-panel-btns">
                <button type="button" data-sjk-pbtn="move" data-pid="${esc(p.id)}" title="अगले कॉलम में ले जाएँ">→</button>
                <button type="button" data-sjk-pbtn="min" data-pid="${esc(p.id)}" title="छोटा करें">—</button>
                <button type="button" data-sjk-pbtn="max" data-pid="${esc(p.id)}" title="बड़ा करें (Esc)">${isMax ? '❐' : '⛶'}</button>
                <button type="button" data-sjk-pbtn="hide" data-pid="${esc(p.id)}" title="छिपाएँ">✕</button>
              </div>
            </header>
            <div class="sjk-ws-panel-body">${p.minimized ? '' : renderPanelBody(p.id, ctx)}</div>
          </section>${vSplit}`;
      }).join('');
      const hSplit = ci < layoutMgr.layout.columns.length - 1 ? `<div class="sjk-ws-splitter-h" data-sjk-split-col="${ci}" title="खींचकर कॉलम की चौड़ाई बदलें"></div>` : '';
      return `<div class="sjk-ws-col" data-sjk-col="${ci}" style="flex:${col.widthPct} 1 0%;">${panelsHtml}</div>${hSplit}`;
    }).join('');

    const dockHtml = PANEL_REGISTRY.map(m => `<button type="button" class="sjk-ws-dock-pill ${!layoutMgr.layout.hiddenPanels.includes(m.id) ? 'is-active' : ''}" data-sjk-dock="${esc(m.id)}" title="Ctrl+${m.shortcut}">${esc(m.titleHi)}</button>`).join('');

    const pkmHtml = wsState.pkmOpen ? (() => {
      const folders = global.SjkPkmWorkflow?.getFolders?.() || [];
      const activeFolder = wsState.pkmFolder || 'all';
      const findings = global.SjkPkmWorkflow?.getFindings?.(rec.id, { folder: activeFolder }) || [];
      const recents = global.SjkPkmWorkflow?.getRecentlyViewed?.(8) || [];
      return `<div class="sjk-ws-inline-drawer">
        <div class="sjk-ws-subbar"><strong>📁 PKM शोध फ़ोल्डर व व्यक्तिगत नोट्स (${esc(rec.display_name)})</strong>
          <div class="sjk-ws-inline-controls">
            <select class="sjk-ws-select" data-sjk-pkm-folder><option value="all">सभी फ़ोल्डर</option>${folders.map(f => `<option value="${esc(f)}" ${f === activeFolder ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select>
            <button type="button" class="button small button-primary" data-sjk-action="pkm-to-report">🖨️ रिपोर्ट में भेजें</button>
            <button type="button" class="button small" data-sjk-action="save-notes-db">💾 परामर्श DB सेव</button>
            <button type="button" class="button small" data-sjk-action="toggle-pkm">बंद करें ✕</button>
          </div>
        </div>
        <div class="sjk-ws-pkm-grid">
          <div>
            <div class="sjk-ws-subhead">सहेजे गए शोध निष्कर्ष (${findings.length}):</div>
            ${findings.map(f => `<div class="sjk-ws-sutra-card"><div class="sjk-ws-sutra-top"><strong>[${esc(f.folder)}] ${esc(f.title)}</strong><button type="button" class="sjk-ws-x" data-sjk-del-finding="${esc(f.id)}">×</button></div><div>${esc(f.summary.slice(0, 180))}</div>${f.tags?.length ? `<div class="sjk-ws-muted">${f.tags.map(t => '#' + esc(t)).join(' ')}</div>` : ''}</div>`).join('') || '<div class="sjk-ws-muted">अभी कोई शोध निष्कर्ष सेव नहीं। प्रश्न शोध पैनल में "💾 PKM में सेव" दबाएँ।</div>'}
          </div>
          <div>
            <div class="sjk-ws-subhead">व्यक्तिगत अवलोकन नोट्स:</div>
            <textarea class="sjk-ws-notes-area" data-sjk-notes-input rows="4" placeholder="इस कुंडली पर अपने निजी नोट्स लिखें…">${esc(savedNote)}</textarea>
            <div class="sjk-ws-subhead">हाल ही में देखे गए (${recents.length}):</div>
            <div class="sjk-ws-badges">${recents.map(r => `<span class="sjk-ws-pill info">${esc(r.type)}: ${esc(r.title.slice(0, 28))}</span>`).join('')}</div>
          </div>
        </div>
      </div>`;
    })() : '';

    const reportModalHtml = wsState.reportModalOpen ? `<div class="sjk-ws-inline-drawer">
      <div class="sjk-ws-subbar"><strong>🖨️ कस्टम रिपोर्ट बिल्डर (PDF / HTML / TXT)</strong><button type="button" class="button small" data-sjk-action="toggle-report-modal">बंद करें ✕</button></div>
      <div class="sjk-ws-subbar"><input type="text" class="sjk-ws-input" data-sjk-rep-heading placeholder="कस्टम रिपोर्ट शीर्षक (वैकल्पिक)" value="${esc(wsState.reportCustomHeading || '')}"></div>
      <div class="sjk-ws-report-checks">${(global.SjkReportBuilder?.REPORT_SECTIONS || []).map(s => `<label><input type="checkbox" data-sjk-rep-sec="${esc(s.id)}" ${s.defaultOn ? 'checked' : ''}> ${esc(s.labelHi)}</label>`).join('')}</div>
      <textarea class="sjk-ws-notes-area" style="margin-top:6px;" rows="2" data-sjk-rep-conclusion placeholder="ज्योतिषी निष्कर्ष (Astrologer Conclusion — वैकल्पिक)…">${esc(wsState.reportConclusion || '')}</textarea>
      <div class="sjk-ws-inline-controls" style="margin-top:8px;">
        <button type="button" class="button small button-primary" data-sjk-action="export-custom-pdf">📄 PDF सेव करें</button>
        <button type="button" class="button small" data-sjk-action="export-custom-html">🌐 HTML डाउनलोड</button>
        <button type="button" class="button small" data-sjk-action="export-custom-txt">📝 TXT नोट्स</button>
      </div>
    </div>` : '';

    const globalSearchHtml = wsState.globalSearchOpen ? (() => {
      const q = String(wsState.globalSearchQuery || '').toLowerCase().trim();
      const hitsCharts = q ? (wsState.allCharts || []).filter(c => `${c.display_name || ''} ${c.birth_date || ''} ${c.place_name || ''}`.toLowerCase().includes(q)).slice(0, 5) : (wsState.allCharts || []).slice(0, 4);
      const hitsSutras = q ? (wsState.allSutras || []).filter(s => `${s.original_sutra || ''} ${s.simple_hi || ''} ${s.sutra_id || ''}`.toLowerCase().includes(q)).slice(0, 6) : [];
      const hitsLessons = q ? (wsState.allLessons || []).filter(l => `${l.title_hi || ''} ${l.summary_hi || ''}`.toLowerCase().includes(q)).slice(0, 6) : [];
      return `<div class="sjk-ws-gsearch-box">
        <div class="sjk-ws-subbar"><strong>🔍 ग्लोबल खोज (Ctrl+Shift+K) — जातक, 4,684 सूत्र व 566 पाठ</strong><button type="button" class="button small" data-sjk-action="close-global-search">बंद करें (Esc)</button></div>
        <input type="text" class="sjk-ws-input" data-sjk-gsearch-input placeholder="जातक नाम, सूत्र या गुरुजी पाठ खोजें…" value="${esc(wsState.globalSearchQuery || '')}">
        <div class="sjk-ws-gsearch-cols">
          <div><div class="sjk-ws-subhead">कुंडलियां (${hitsCharts.length})</div>${hitsCharts.map(c => `<button type="button" class="sjk-ws-lesson-link" data-sjk-pick-chart="${esc(c.id)}">☸ ${esc(c.display_name)} · ${esc(c.birth_date || '')}</button>`).join('') || '<div class="sjk-ws-muted">कोई मिलान नहीं</div>'}</div>
          <div><div class="sjk-ws-subhead">सूत्र (${hitsSutras.length})</div>${hitsSutras.map(s => `<button type="button" class="sjk-ws-lesson-link" data-sjk-inspect-sutra="${esc(s.sutra_id || s.id)}">📜 ${esc(s.source_book || '')}: ${esc((s.simple_hi || s.original_sutra || '').slice(0, 75))}</button>`).join('') || '<div class="sjk-ws-muted">खोजने हेतु शब्द लिखें</div>'}</div>
          <div><div class="sjk-ws-subhead">गुरुजी पाठ (${hitsLessons.length})</div>${hitsLessons.map(l => `<button type="button" class="sjk-ws-lesson-link" data-sjk-open-lesson="${esc(l.id)}">📖 पाठ ${esc(l.path_number || l.id)}: ${esc((l.title_hi || '').slice(0, 70))}</button>`).join('') || '<div class="sjk-ws-muted">खोजने हेतु शब्द लिखें</div>'}</div>
        </div>
      </div>`;
    })() : '';

    return `<div class="sjk-ws-root sjk-ws-power" data-sjk-single-workspace="1" data-chart-id="${esc(rec.id || '')}">
      <section class="sjk-ws-syncbar">
        <div class="sjk-ws-identity">
          <strong>☸ ${esc(rec.display_name || 'जातक')} <button type="button" class="sjk-ws-star ${isStarred ? 'is-starred' : ''}" data-sjk-action="toggle-star" title="पसंदीदा कुंडली">${isStarred ? '★' : '☆'}</button></strong>
          <span>${esc(rec.birth_date || '')} · ${esc(rec.birth_time || '')} · ${esc(rec.place_name || '')} · लग्न: ${esc(chart.lagna.signHi || '')} · दशा: ${esc(dashaBadge || '—')}</span>
        </div>
        <div class="sjk-ws-controls">
          <button type="button" class="button small" data-sjk-action="open-global-search" title="Ctrl+Shift+K">🔍 ग्लोबल खोज</button>
          <div class="sjk-ws-style-toggle" role="group">
            <button type="button" class="${chartStyle === 'north' ? 'active' : ''}" data-sjk-style="north">उत्तर</button>
            <button type="button" class="${chartStyle === 'south' ? 'active' : ''}" data-sjk-style="south">दक्षिण</button>
          </div>
          <select class="sjk-ws-select" data-sjk-layout-select>${presetOpts}</select>
          <input type="text" class="sjk-ws-input sjk-ws-layout-name" data-sjk-layout-name placeholder="नया लेआउट नाम…">
          <button type="button" class="button small" data-sjk-action="save-layout-inline">💾 सेव</button>
          ${isCustomActive ? '<button type="button" class="button small" data-sjk-action="delete-layout-inline" title="चयनित कस्टम लेआउट हटाएँ">🗑</button>' : ''}
          <button type="button" class="button small" data-sjk-action="undo-layout">↶ Undo</button>
          <button type="button" class="button small" data-sjk-action="reset-layout">↺</button>
          <button type="button" class="button small" data-sjk-action="toggle-pkm">📁 PKM/नोट्स</button>
          <button type="button" class="button small button-primary" data-sjk-action="toggle-report-modal">🖨️ रिपोर्ट</button>
        </div>
      </section>

      <div class="sjk-ws-recent-strip">
        <button type="button" class="sjk-ws-chip ${wsState.starredOnly ? 'active' : ''}" data-sjk-action="toggle-starred-filter">★ पसंदीदा</button>
        <span class="sjk-ws-muted">हालिया:</span>
        ${chartStrip.map(c => `<button type="button" class="sjk-ws-chip ${c.isActive ? 'active' : ''}" data-sjk-pick-chart="${esc(c.chartId)}">${c.isStarred ? '★ ' : ''}${esc(c.name)}</button>`).join('') || '<span class="sjk-ws-muted">कोई हालिया कुंडली नहीं</span>'}
      </div>

      ${globalSearchHtml}${pkmHtml}${reportModalHtml}

      <div class="sjk-ws-stage" data-sjk-stage="1">${colsHtml}</div>

      <footer class="sjk-ws-dock" aria-label="Workspace Panel Dock">
        <span class="sjk-ws-dock-label">पैनल्स (दिखाएँ/छिपाएँ):</span>${dockHtml}
      </footer>
    </div>`;
  }

  function bindSingleWorkspaceEvents(container, opts = {}) {
    if (!container) return;
    container._sjkOpts = opts;
    if (global.SjkPhase3Panels?.bindPhase3PanelEvents) { try { global.SjkPhase3Panels.bindPhase3PanelEvents(container, opts); } catch (_) {} }
    if (container.dataset.sjkBound === '1') return;
    container.dataset.sjkBound = '1';

    let dragSrcPanelId = null;
    container.addEventListener('dragstart', (e) => {
      const p = e.target.closest('[data-sjk-panel-id]');
      if (!p) return;
      dragSrcPanelId = p.getAttribute('data-sjk-panel-id');
    });
    container.addEventListener('dragover', (e) => {
      const p = e.target.closest('[data-sjk-panel-id]');
      if (p && dragSrcPanelId && p.getAttribute('data-sjk-panel-id') !== dragSrcPanelId) { e.preventDefault(); p.classList.add('is-drop-swap'); }
    });
    container.addEventListener('dragleave', (e) => { const p = e.target.closest('[data-sjk-panel-id]'); if (p) p.classList.remove('is-drop-swap'); });
    container.addEventListener('drop', (e) => {
      const p = e.target.closest('[data-sjk-panel-id]');
      if (p && dragSrcPanelId) {
        e.preventDefault(); p.classList.remove('is-drop-swap');
        const dstId = p.getAttribute('data-sjk-panel-id');
        if (dstId && dstId !== dragSrcPanelId) { layoutMgr.swapPanels(dragSrcPanelId, dstId); container._sjkOpts?.onRerender?.(); }
      }
      dragSrcPanelId = null;
    });

    // Horizontal AND Vertical Pointer-Drag Splitters
    container.addEventListener('pointerdown', (e) => {
      const hSplit = e.target.closest('[data-sjk-split-col]');
      if (hSplit) {
        const ci = Number(hSplit.getAttribute('data-sjk-split-col'));
        const stage = container.querySelector('[data-sjk-stage]');
        const L = layoutMgr.layout.columns[ci], R = layoutMgr.layout.columns[ci + 1];
        if (!stage || !L || !R) return;
        e.preventDefault(); layoutMgr.pushUndo();
        const startX = e.clientX, stageW = stage.getBoundingClientRect().width || 1000, sL = L.widthPct, sR = R.widthPct;
        const onMove = (ev) => {
          const d = ((ev.clientX - startX) / stageW) * 100;
          const nL = Math.max(16, Math.min(sL + sR - 16, sL + d));
          L.widthPct = Number(nL.toFixed(2)); R.widthPct = Number((sL + sR - nL).toFixed(2));
          const elL = stage.querySelector(`[data-sjk-col="${ci}"]`), elR = stage.querySelector(`[data-sjk-col="${ci + 1}"]`);
          if (elL) elL.style.flex = `${L.widthPct} 1 0%`;
          if (elR) elR.style.flex = `${R.widthPct} 1 0%`;
        };
        const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); layoutMgr.persist(); };
        window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
        return;
      }

      const vSplit = e.target.closest('[data-sjk-split-row]');
      if (vSplit) {
        const [ci, pi] = vSplit.getAttribute('data-sjk-split-row').split(':').map(Number);
        const col = layoutMgr.layout.columns[ci];
        const colEl = container.querySelector(`[data-sjk-col="${ci}"]`);
        const T = col?.panels?.[pi], B = col?.panels?.[pi + 1];
        if (!colEl || !T || !B) return;
        e.preventDefault(); layoutMgr.pushUndo();
        const startY = e.clientY, colH = colEl.getBoundingClientRect().height || 600, sT = T.heightPct || 33, sB = B.heightPct || 33;
        const onMove = (ev) => {
          const d = ((ev.clientY - startY) / colH) * 100;
          const nT = Math.max(12, Math.min(sT + sB - 12, sT + d));
          T.heightPct = Number(nT.toFixed(2)); B.heightPct = Number((sT + sB - nT).toFixed(2));
          const elT = colEl.querySelector(`[data-sjk-panel-id="${T.id}"]`), elB = colEl.querySelector(`[data-sjk-panel-id="${B.id}"]`);
          if (elT) elT.style.flex = `${T.heightPct} 1 0%`;
          if (elB) elB.style.flex = `${B.heightPct} 1 0%`;
        };
        const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); layoutMgr.persist(); };
        window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
      }
    });

    container.addEventListener('input', (e) => {
      const cur = container._sjkOpts || {};
      if (e.target.matches('[data-sjk-gsearch-input]')) { cur.onGlobalSearchQuery?.(e.target.value); return; }
      if (e.target.matches('[data-sjk-book-search]')) { cur.onBookSearch?.(e.target.value); return; }
      if (e.target.matches('[data-sjk-notes-input]') && cur.chartId) { safeSet(WORKFLOW_NOTES_PREFIX + cur.chartId, e.target.value); return; }
      if (e.target.matches('[data-sjk-book-note]')) { global.SjkGurujiBook?.saveLessonNote?.(e.target.getAttribute('data-sjk-book-note'), e.target.value); return; }
      if (e.target.matches('[data-sjk-rep-heading]')) { cur.onReportMetaChange?.({ customHeading: e.target.value }); return; }
      if (e.target.matches('[data-sjk-rep-conclusion]')) { cur.onReportMetaChange?.({ conclusion: e.target.value }); }
    });

    container.addEventListener('change', (e) => {
      const curChg = container._sjkOpts || {};
      const sysSel = e.target.closest('[data-sjk-pl-dasha-sys]');
      if (sysSel && curChg.wsState?.plDasha) {
        curChg.wsState.plDasha.dashaSystem = sysSel.value || 'vimshottari';
        curChg.wsState.plDasha.dashaLevel = 'MD';
        curChg.wsState.plDasha.dashaFilterByMd = false;
        curChg.wsState.plDasha.dashaOffset = 0;
        curChg.wsState.plDasha.selectedDashaRowIdx = 0;
        curChg.onRerender?.();
        return;
      }
      const cur = container._sjkOpts || {};
      if (e.target.matches('[data-sjk-varga-select]')) { cur.onVargaChange?.(e.target.value || 'D9'); return; }
      if (e.target.matches('[data-sjk-bs-bhava]')) { cur.onBhavaChange?.(Number(e.target.value || 7)); return; }
      if (e.target.matches('[data-sjk-gochar-date]')) { cur.onGocharDateChange?.(e.target.value); return; }
      if (e.target.matches('[data-sjk-layout-select]')) { layoutMgr.loadPreset(e.target.value); cur.onRerender?.(); return; }
      if (e.target.matches('[data-sjk-book-chapter]')) { cur.onBookChapterChange?.(e.target.value); return; }
      if (e.target.matches('[data-sjk-book-cat]')) { cur.onBookCategoryChange?.(e.target.value); return; }
      if (e.target.matches('[data-sjk-compare-select]')) { cur.onSelectCompareChart?.(e.target.value); return; }
      if (e.target.matches('[data-sjk-pkm-folder]')) { cur.onPkmFolderChange?.(e.target.value); }
    });

    container.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('[data-sjk-research-input]')) { e.preventDefault(); container._sjkOpts?.onRunResearch?.(e.target.value); }
    });

    container.addEventListener('click', (e) => {
      const cur = container._sjkOpts || {};
      const pbtn = e.target.closest('[data-sjk-pbtn]');
      if (pbtn) {
        const act = pbtn.getAttribute('data-sjk-pbtn'), pid = pbtn.getAttribute('data-pid');
        if (act === 'min') layoutMgr.toggleMinimize(pid);
        else if (act === 'max') layoutMgr.toggleMaximize(pid);
        else if (act === 'hide') layoutMgr.toggleHide(pid);
        else if (act === 'move') layoutMgr.movePanelNextColumn(pid);
        cur.onRerender?.(); return;
      }
      const dock = e.target.closest('[data-sjk-dock]');
      if (dock) { layoutMgr.toggleHide(dock.getAttribute('data-sjk-dock')); cur.onRerender?.(); return; }
      const st = e.target.closest('[data-sjk-subtab]');
      if (st) { const [p, t] = st.getAttribute('data-sjk-subtab').split(':'); cur.onSubTabChange?.(p, t); return; }
      const styleBtn = e.target.closest('[data-sjk-style]');
      if (styleBtn) { cur.onStyleChange?.(styleBtn.getAttribute('data-sjk-style')); return; }
      const pickChart = e.target.closest('[data-sjk-pick-chart]');
      if (pickChart) { cur.onSelectChart?.(pickChart.getAttribute('data-sjk-pick-chart')); return; }
      const hBtn = e.target.closest('[data-sjk-inspect-house]');
      if (hBtn) { layoutMgr.revealAndFocus('inspector'); cur.onInspect?.({ type: 'house', val: Number(hBtn.getAttribute('data-sjk-inspect-house')) }); return; }
      const pRow = e.target.closest('[data-sjk-inspect-planet]');
      if (pRow) { layoutMgr.revealAndFocus('inspector'); cur.onInspect?.({ type: 'planet', val: pRow.getAttribute('data-sjk-inspect-planet') }); return; }
      const yBtn = e.target.closest('[data-sjk-inspect-yoga]');
      if (yBtn) { layoutMgr.revealAndFocus('inspector'); cur.onInspect?.({ type: 'yoga', val: yBtn.getAttribute('data-sjk-inspect-yoga') }); return; }
      const sBtn = e.target.closest('[data-sjk-inspect-sutra]');
      if (sBtn) { layoutMgr.revealAndFocus('inspector'); cur.onInspect?.({ type: 'sutra', val: sBtn.getAttribute('data-sjk-inspect-sutra') }); return; }
      const trIdx = e.target.closest('[data-sjk-trail-idx]');
      if (trIdx) { cur.onTrailJump?.(Number(trIdx.getAttribute('data-sjk-trail-idx'))); return; }
      const tpl = e.target.closest('[data-sjk-question-tpl]');
      if (tpl) { cur.onRunResearch?.(tpl.getAttribute('data-sjk-question-tpl')); return; }
      const openLesson = e.target.closest('[data-sjk-open-lesson]');
      if (openLesson) { layoutMgr.revealAndFocus('guruji-book'); cur.onOpenLesson?.(openLesson.getAttribute('data-sjk-open-lesson')); return; }
      const plDashaEl = e.target.closest('[data-sjk-pl-dasha]');
      if (plDashaEl) {
        const dAct = plDashaEl.getAttribute('data-sjk-pl-dasha');
        const ds = cur.wsState?.plDasha;
        if (ds) {
          if (dAct === 'row') {
            const rowIdx = Number(plDashaEl.getAttribute('data-row-idx')) || 0;
            const mdIdx = Number(plDashaEl.getAttribute('data-md-idx')) || 0;
            const adIdx = Number(plDashaEl.getAttribute('data-ad-idx')) || 0;
            const pdIdx = Number(plDashaEl.getAttribute('data-pd-idx')) || 0;
            const sdIdx = Number(plDashaEl.getAttribute('data-sd-idx')) || 0;
            if (ds.selectedDashaRowIdx === rowIdx) {
              if (ds.dashaLevel === 'MD') { ds.dashaLevel = 'AD'; ds.dashaMdIdx = mdIdx; ds.dashaFilterByMd = true; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
              else if (ds.dashaLevel === 'AD' && ds.dashaSystem === 'vimshottari') { ds.dashaLevel = 'PD'; ds.dashaMdIdx = mdIdx; ds.dashaAdIdx = adIdx; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
              else if (ds.dashaLevel === 'PD' && ds.dashaSystem === 'vimshottari') { ds.dashaLevel = 'SD'; ds.dashaMdIdx = mdIdx; ds.dashaAdIdx = adIdx; ds.dashaPdIdx = pdIdx; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
              else if (ds.dashaLevel === 'SD' && ds.dashaSystem === 'vimshottari') { ds.dashaLevel = 'PrD'; ds.dashaMdIdx = mdIdx; ds.dashaAdIdx = adIdx; ds.dashaPdIdx = pdIdx; ds.dashaSdIdx = sdIdx; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
            } else {
              ds.selectedDashaRowIdx = rowIdx;
              if (ds.dashaLevel === 'MD') ds.dashaMdIdx = mdIdx;
              else if (ds.dashaLevel === 'AD') { ds.dashaMdIdx = mdIdx; ds.dashaAdIdx = adIdx; }
              else if (ds.dashaLevel === 'PD') { ds.dashaMdIdx = mdIdx; ds.dashaAdIdx = adIdx; ds.dashaPdIdx = pdIdx; }
              else if (ds.dashaLevel === 'SD') { ds.dashaMdIdx = mdIdx; ds.dashaAdIdx = adIdx; ds.dashaPdIdx = pdIdx; ds.dashaSdIdx = sdIdx; }
            }
          } else if (dAct === 'zoom-in') {
            if (ds.dashaLevel === 'MD') { ds.dashaLevel = 'AD'; ds.dashaFilterByMd = true; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
            else if (ds.dashaLevel === 'AD' && ds.dashaSystem === 'vimshottari') { ds.dashaLevel = 'PD'; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
            else if (ds.dashaLevel === 'PD' && ds.dashaSystem === 'vimshottari') { ds.dashaLevel = 'SD'; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
            else if (ds.dashaLevel === 'SD' && ds.dashaSystem === 'vimshottari') { ds.dashaLevel = 'PrD'; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
          } else if (dAct === 'zoom-out') {
            if (ds.dashaLevel === 'PrD') { ds.dashaLevel = 'SD'; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
            else if (ds.dashaLevel === 'SD') { ds.dashaLevel = 'PD'; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
            else if (ds.dashaLevel === 'PD') { ds.dashaLevel = 'AD'; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
            else if (ds.dashaLevel === 'AD') { ds.dashaLevel = 'MD'; ds.dashaFilterByMd = false; ds.dashaOffset = 0; ds.selectedDashaRowIdx = 0; }
          } else if (dAct === 'up') {
            ds.dashaOffset = Math.max(0, (ds.dashaOffset || 0) - 5);
          } else if (dAct === 'down') {
            ds.dashaOffset = (ds.dashaOffset || 0) + 5;
          }
          cur.onRerender?.();
        }
        return;
      }
      const mdBtn = e.target.closest('[data-sjk-md]');
      if (mdBtn) { cur.onToggleMd?.(Number(mdBtn.getAttribute('data-sjk-md'))); return; }
      const adBtn = e.target.closest('[data-sjk-ad]');
      if (adBtn) { cur.onToggleAd?.(adBtn.getAttribute('data-sjk-ad')); return; }
      const delTl = e.target.closest('[data-sjk-del-tl]');
      if (delTl && cur.chartId) { global.SjkPkmWorkflow?.deleteTimelineNote?.(cur.chartId, delTl.getAttribute('data-sjk-del-tl')); cur.onRerender?.(); return; }
      const delFnd = e.target.closest('[data-sjk-del-finding]');
      if (delFnd && cur.chartId) { global.SjkPkmWorkflow?.deleteFinding?.(cur.chartId, delFnd.getAttribute('data-sjk-del-finding')); cur.onRerender?.(); return; }

      const actBtn = e.target.closest('[data-sjk-action]');
      if (actBtn) {
        const act = actBtn.getAttribute('data-sjk-action');
        if (act === 'refresh-gochar') cur.onRefreshGochar?.(container.querySelector('[data-sjk-gochar-date]')?.value || '');
        else if (act === 'run-bhava-siddhi') cur.onRunBhavaSiddhi?.(Number(container.querySelector('[data-sjk-bs-bhava]')?.value || 7));
        else if (act === 'run-research') cur.onRunResearch?.(container.querySelector('[data-sjk-research-input]')?.value || '');
        else if (act === 'save-research-finding') cur.onSaveResearchFinding?.();
        else if (act === 'toggle-star' && cur.chartId) { global.SjkPkmWorkflow?.toggleStarChart?.(cur.chartId); cur.onRerender?.(); }
        else if (act === 'toggle-starred-filter') cur.onToggleStarredFilter?.();
        else if (act === 'save-layout-inline') {
          const nm = container.querySelector('[data-sjk-layout-name]')?.value?.trim();
          if (nm) { layoutMgr.saveCustomLayout(nm); cur.onRerender?.(); }
        } else if (act === 'delete-layout-inline') {
          if (layoutMgr.deleteCustomLayout(layoutMgr.activePresetKey)) cur.onRerender?.();
        } else if (act === 'undo-layout') { if (layoutMgr.undo()) cur.onRerender?.(); }
        else if (act === 'reset-layout') { layoutMgr.loadPreset('live-consultation'); cur.onRerender?.(); }
        else if (act === 'toggle-pkm') cur.onTogglePkm?.();
        else if (act === 'pkm-to-report') cur.onSendPkmToReport?.();
        else if (act === 'save-notes-db') cur.onSaveNotesToDb?.(container.querySelector('[data-sjk-notes-input]')?.value || safeGet(WORKFLOW_NOTES_PREFIX + cur.chartId, ''));
        else if (act === 'toggle-report-modal') cur.onToggleReportModal?.();
        else if (act === 'open-global-search') cur.onToggleGlobalSearch?.(true);
        else if (act === 'close-global-search') cur.onToggleGlobalSearch?.(false);
        else if (act === 'trail-back') cur.onTrailNav?.('back');
        else if (act === 'trail-fwd') cur.onTrailNav?.('forward');
        else if (act === 'add-timeline-note' && cur.chartId) {
          const dt = container.querySelector('[data-sjk-tl-date]')?.value;
          const nt = container.querySelector('[data-sjk-tl-note]')?.value;
          if (nt?.trim()) { global.SjkPkmWorkflow?.addTimelineNote?.(cur.chartId, { periodLabel: actBtn.getAttribute('data-period'), date: dt, note: nt }); cur.onRerender?.(); }
        } else if (act === 'toggle-book-bm') { global.SjkGurujiBook?.toggleBookmark?.(actBtn.getAttribute('data-lid')); cur.onRerender?.(); }
        else if (act === 'toggle-book-bm-filter') cur.onToggleBookFilter?.('bm');
        else if (act === 'toggle-book-ex-filter') cur.onToggleBookFilter?.('ex');
        else if (act === 'toggle-book-transcript') cur.onToggleBookTranscript?.();
        else if (act === 'print-book-chapter') cur.onPrintBookChapter?.();
        else if (act === 'export-custom-pdf' || act === 'export-custom-html' || act === 'export-custom-txt') {
          const secs = {};
          container.querySelectorAll('[data-sjk-rep-sec]').forEach(cb => { secs[cb.getAttribute('data-sjk-rep-sec')] = cb.checked; });
          cur.onExportCustomReport?.(act.replace('export-custom-', ''), secs, safeGet(WORKFLOW_NOTES_PREFIX + cur.chartId, ''));
        }
      }
    });

    if (!global.__sjkShortcutsBound) {
      global.__sjkShortcutsBound = true;
      global.addEventListener?.('keydown', (e) => {
        const host = typeof document !== 'undefined' ? document.querySelector('#sjkSingleWorkspaceHost') : null;
        if (!host || !host._sjkOpts) return;
        const tag = (e.target?.tagName || '').toUpperCase();
        const editable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
          e.preventDefault(); host._sjkOpts.onToggleGlobalSearch?.(); return;
        }
        if (e.key === 'Escape') {
          if (layoutMgr.maximizedPanelId) { layoutMgr.maximizedPanelId = null; host._sjkOpts.onRerender?.(); return; }
          host._sjkOpts.onToggleGlobalSearch?.(false); return;
        }
        if (editable) return;
        if ((e.ctrlKey || e.metaKey) && e.key >= '0' && e.key <= '9') {
          const found = PANEL_REGISTRY.find(m => m.shortcut === e.key);
          if (found) { e.preventDefault(); layoutMgr.revealAndFocus(found.id); host._sjkOpts.onRerender?.(); }
        } else if (e.altKey && (e.key.toLowerCase() === 'n' || e.key.toLowerCase() === 's')) {
          e.preventDefault(); host._sjkOpts.onStyleChange?.(e.key.toLowerCase() === 'n' ? 'north' : 'south');
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
          e.preventDefault(); host._sjkOpts.onToggleReportModal?.();
        }
      });
    }
  }

  global.SjkSingleWorkspace = {
    PANEL_REGISTRY, BUILTIN_PRESETS, QUESTION_TEMPLATES, layoutMgr,
    renderSingleWorkspace, bindSingleWorkspaceEvents, buildVargaHouseDataStrict, buildUnavailableChartHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
