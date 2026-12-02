(function (global) {
  'use strict';

  /**
   * Astro Ankit Jyotish — Four-Wheel Circular Rotary Gochar Navigator UI (Parashara's Light Style)
   * Attached to window.GocharWheelsView
   *
   * Features:
   *  - Four Linked Circular Rotary Dials (132px × 132px SVG):
   *      1. वर्ष (YEAR 1950–2099)
   *      2. मास (MONTH Jan–Dec / हिंदी मास)
   *      3. दिन (DAY 1–31, auto-clamped incl. leap years)
   *      4. समय (TIME 00:00–23:59)
   *  - Mouse Wheel (hover + scroll up/down) rotation on each dial
   *  - Click left/right arc or circular drag around dial center + subtle ‹ › rim arrows
   *  - Play/Pause Time Animation toolbar with step selector (15m, 1h, 1d, 7d, 1M) + "आज (Now)" button
   *  - Compact Mini Rotary Gochar widget: renderMiniRotaryGochar(natalChart, gocharData, uiState, helpers)
   *  - Fixed Natal D1 Chart side-by-side with Live Transit D1 Chart & Transit-to-Natal hits
   *  - Active Vimshottari Dasha (MD / AD / PD) on the selected Gochar date
   *  - Pure date/time rollover helper stepGocharDateTime(state, deltaObj)
   *  - CSP-safe event binding via bindFourWheelEvents(container, opts)
   */

  const MIN_YEAR = 1950;
  const MAX_YEAR = 2099;

  const MONTHS_META = [
    { num: 1,  en: 'Jan', hi: 'जनवरी',  shortHi: 'जन', samvat: 'पौष–माघ' },
    { num: 2,  en: 'Feb', hi: 'फ़रवरी',  shortHi: 'फ़र', samvat: 'माघ–फाल्गुन' },
    { num: 3,  en: 'Mar', hi: 'मार्च',   shortHi: 'मार्च', samvat: 'फाल्गुन–चैत्र' },
    { num: 4,  en: 'Apr', hi: 'अप्रैल',  shortHi: 'अप्रै', samvat: 'चैत्र–वैशाख' },
    { num: 5,  en: 'May', hi: 'मई',     shortHi: 'मई', samvat: 'वैशाख–ज्येष्ठ' },
    { num: 6,  en: 'Jun', hi: 'जून',    shortHi: 'जून', samvat: 'ज्येष्ठ–आषाढ़' },
    { num: 7,  en: 'Jul', hi: 'जुलाई',   shortHi: 'जुला', samvat: 'आषाढ़–श्रावण' },
    { num: 8,  en: 'Aug', hi: 'अगस्त',   shortHi: 'अग', samvat: 'श्रावण–भाद्रपद' },
    { num: 9,  en: 'Sep', hi: 'सितंबर',  shortHi: 'सित', samvat: 'भाद्रपद–आश्विन' },
    { num: 10, en: 'Oct', hi: 'अक्टूबर', shortHi: 'अक्टू', samvat: 'आश्विन–कार्तिक' },
    { num: 11, en: 'Nov', hi: 'नवंबर',   shortHi: 'नवं', samvat: 'कार्तिक–मार्गशीर्ष' },
    { num: 12, en: 'Dec', hi: 'दिसंबर',  shortHi: 'दिसं', samvat: 'मार्गशीर्ष–पौष' }
  ];

  const WEEKDAYS_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

  const STEP_OPTIONS = [
    { id: '15m', label: '15m', hi: '15 मि.', delta: { minutes: 15 } },
    { id: '1h',  label: '1h',  hi: '1 घंटा', delta: { hours: 1 } },
    { id: '1d',  label: '1d',  hi: '1 दिन',  delta: { days: 1 } },
    { id: '7d',  label: '7d',  hi: '7 दिन',  delta: { days: 7 } },
    { id: '1M',  label: '1M',  hi: '1 माह',  delta: { months: 1 } }
  ];

  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };
  const PLANET_HI = {
    Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध',
    Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
  };
  const PLANET_DEFAULT_COLOR = {
    Su: '#B45309', Mo: '#1D4ED8', Ma: '#B91C1C', Me: '#15803D',
    Ju: '#A16207', Ve: '#9D174D', Sa: '#334155', Ra: '#4C1D95', Ke: '#7C2D12'
  };
  const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

  const containerStateMap = new WeakMap();

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0');
  }

  function isLeapYear(year) {
    const y = Number(year);
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }

  function daysInMonth(year, month) {
    const y = Number(year);
    const m = Number(month);
    if (m === 2) return isLeapYear(y) ? 29 : 28;
    if ([4, 6, 9, 11].includes(m)) return 30;
    return 31;
  }

  function clampYear(y) {
    return Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.floor(Number(y) || 2026)));
  }

  function parseDateTimeState(input) {
    const now = new Date();
    let year = now.getFullYear();
    let month = now.getMonth() + 1;
    let day = now.getDate();
    let hour = now.getHours();
    let minute = now.getMinutes();
    let second = 0;

    if (input && typeof input === 'object') {
      if (typeof input.date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(input.date)) {
        const parts = input.date.slice(0, 10).split('-').map(Number);
        if (!Number.isNaN(parts[0])) year = parts[0];
        if (!Number.isNaN(parts[1])) month = parts[1];
        if (!Number.isNaN(parts[2])) day = parts[2];
      }
      if (typeof input.time === 'string' && /^\d{1,2}:\d{2}/.test(input.time)) {
        const tparts = input.time.split(':').map(Number);
        if (!Number.isNaN(tparts[0])) hour = tparts[0];
        if (!Number.isNaN(tparts[1])) minute = tparts[1];
        if (!Number.isNaN(tparts[2])) second = tparts[2];
      }
      if (input.year != null && !Number.isNaN(Number(input.year))) year = Number(input.year);
      if (input.month != null && !Number.isNaN(Number(input.month))) month = Number(input.month);
      if (input.day != null && !Number.isNaN(Number(input.day))) day = Number(input.day);
      if (input.hour != null && !Number.isNaN(Number(input.hour))) hour = Number(input.hour);
      if (input.minute != null && !Number.isNaN(Number(input.minute))) minute = Number(input.minute);
      if (input.second != null && !Number.isNaN(Number(input.second))) second = Number(input.second);
    }

    year = clampYear(year);
    month = Math.min(12, Math.max(1, Math.floor(month)));
    const maxD = daysInMonth(year, month);
    day = Math.min(maxD, Math.max(1, Math.floor(day)));
    hour = ((Math.floor(hour) % 24) + 24) % 24;
    minute = ((Math.floor(minute) % 60) + 60) % 60;
    second = ((Math.floor(second) % 60) + 60) % 60;

    return formatState(year, month, day, hour, minute, second);
  }

  function formatState(year, month, day, hour, minute, second) {
    const y = clampYear(year);
    const m = Math.min(12, Math.max(1, month));
    const maxD = daysInMonth(y, m);
    const d = Math.min(maxD, Math.max(1, day));
    const hh = ((hour % 24) + 24) % 24;
    const mm = ((minute % 60) + 60) % 60;
    const ss = ((second % 60) + 60) % 60;
    const ampm = hh >= 12 ? 'PM' : 'AM';
    const hour12 = hh % 12 === 0 ? 12 : hh % 12;
    const weekdayIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

    return {
      year: y,
      month: m,
      day: d,
      hour: hh,
      minute: mm,
      second: ss,
      daysInMonth: maxD,
      isLeap: isLeapYear(y),
      weekdayHi: WEEKDAYS_HI[weekdayIdx] || '',
      ampm,
      ampmHi: hh >= 12 ? 'अपराह्न' : 'पूर्वाह्न',
      hour12,
      date: `${y}-${pad2(m)}-${pad2(d)}`,
      time: `${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`,
      timeShort: `${pad2(hour12)}:${pad2(mm)} ${ampm}`
    };
  }

  /**
   * Pure date/time rollover helper.
   * Supports relative deltas ({ years, months, days, hours, minutes, seconds })
   * AND direct wheel picks ({ setYear, setMonth, setDay, setHour, setMinute, setSecond }).
   * Automatically handles month/year rollovers and leap-year day clamping within 1950-2099.
   */
  function stepGocharDateTime(state, deltaObj) {
    const base = parseDateTimeState(state);
    const delta = deltaObj && typeof deltaObj === 'object' ? deltaObj : {};

    let y = delta.setYear != null ? clampYear(delta.setYear) : base.year;
    let m = delta.setMonth != null ? Math.min(12, Math.max(1, Math.floor(Number(delta.setMonth)))) : base.month;
    let d = delta.setDay != null ? Math.floor(Number(delta.setDay)) : base.day;
    let hh = delta.setHour != null ? Math.min(23, Math.max(0, Math.floor(Number(delta.setHour)))) : base.hour;
    let mm = delta.setMinute != null ? Math.min(59, Math.max(0, Math.floor(Number(delta.setMinute)))) : base.minute;
    let ss = delta.setSecond != null ? Math.min(59, Math.max(0, Math.floor(Number(delta.setSecond)))) : base.second;

    d = Math.min(daysInMonth(y, m), Math.max(1, d));

    const addYears = Number(delta.years || 0);
    const addMonths = Number(delta.months || 0);
    if (addYears !== 0 || addMonths !== 0) {
      const totalMonths = (y * 12 + (m - 1)) + addYears * 12 + addMonths;
      let nextY = Math.floor(totalMonths / 12);
      let nextM = ((totalMonths % 12) + 12) % 12 + 1;
      if (nextY < MIN_YEAR) {
        nextY = MIN_YEAR;
        nextM = 1;
      } else if (nextY > MAX_YEAR) {
        nextY = MAX_YEAR;
        nextM = 12;
      }
      y = nextY;
      m = nextM;
      d = Math.min(daysInMonth(y, m), Math.max(1, d));
    }

    const addDays = Number(delta.days || 0);
    const addHours = Number(delta.hours || 0);
    const addMinutes = Number(delta.minutes || 0);
    const addSeconds = Number(delta.seconds || 0);

    if (addDays !== 0 || addHours !== 0 || addMinutes !== 0 || addSeconds !== 0) {
      const baseMs = Date.UTC(y, m - 1, d, hh, mm, ss);
      const offsetMs = (((addDays * 24 + addHours) * 60 + addMinutes) * 60 + addSeconds) * 1000;
      const minMs = Date.UTC(MIN_YEAR, 0, 1, 0, 0, 0);
      const maxMs = Date.UTC(MAX_YEAR, 11, 31, 23, 59, 59);
      const clampedMs = Math.min(maxMs, Math.max(minMs, baseMs + offsetMs));
      const dt = new Date(clampedMs);
      y = dt.getUTCFullYear();
      m = dt.getUTCMonth() + 1;
      d = dt.getUTCDate();
      hh = dt.getUTCHours();
      mm = dt.getUTCMinutes();
      ss = dt.getUTCSeconds();
    }

    return formatState(y, m, d, hh, mm, ss);
  }

  function getNowDateTimeState() {
    const now = new Date();
    return formatState(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      now.getHours(),
      now.getMinutes(),
      0
    );
  }

  function fmtShortDate(iso) {
    if (!iso) return '—';
    const d = String(iso).slice(0, 10);
    const parts = d.split('-');
    if (parts.length !== 3) return d;
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }

  function findActiveDashaOnDate(natalChart, dateStr, timeStr) {
    const mds = natalChart?.vimshottari?.mahadashas || [];
    if (!mds.length) return null;
    const targetIso = `${dateStr}T${(timeStr || '12:00:00').slice(0, 8)}Z`;
    const targetMs = Date.parse(targetIso);
    if (Number.isNaN(targetMs)) return null;

    const md = mds.find((m) => {
      const s = Date.parse(m.startUtc || m.rawStartUtc);
      const e = Date.parse(m.endUtc);
      return targetMs >= s && targetMs < e;
    });
    if (!md) return null;

    const ad = (md.antardashas || []).find((a) => {
      const s = Date.parse(a.startUtc || a.rawStartUtc);
      const e = Date.parse(a.endUtc);
      return targetMs >= s && targetMs < e;
    }) || null;

    let pd = null;
    if (ad) {
      if (Array.isArray(ad.pratyantardashas) && ad.pratyantardashas.length) {
        pd = ad.pratyantardashas.find((p) => {
          const s = Date.parse(p.startUtc);
          const e = Date.parse(p.endUtc);
          return targetMs >= s && targetMs < e;
        }) || null;
      } else {
        const adStartMs = Date.parse(ad.rawStartUtc || ad.startUtc);
        const adEndMs = Date.parse(ad.endUtc);
        const adDur = adEndMs - adStartMs;
        if (adDur > 0 && VIMSHOTTARI_ORDER.includes(ad.lordCode)) {
          let cursor = adStartMs;
          const startIdx = VIMSHOTTARI_ORDER.indexOf(ad.lordCode);
          for (let k = 0; k < 9; k++) {
            const pdLord = VIMSHOTTARI_ORDER[(startIdx + k) % 9];
            const pdDur = (adDur * VIMSHOTTARI_YEARS[pdLord]) / 120;
            const pdStart = cursor;
            const pdEnd = cursor + pdDur;
            if (targetMs >= pdStart && targetMs < pdEnd) {
              pd = {
                lordCode: pdLord,
                lordHi: PLANET_HI[pdLord] || pdLord,
                startUtc: new Date(pdStart).toISOString(),
                endUtc: new Date(pdEnd).toISOString()
              };
              break;
            }
            cursor = pdEnd;
          }
        }
      }
    }

    return { md, ad, pd };
  }

  function relHouse(fromSign, toSign) {
    return ((toSign - fromSign + 12) % 12) + 1;
  }

  function angularDiff(lon1, lon2) {
    if (lon1 == null || lon2 == null) return null;
    let diff = Math.abs((Number(lon1) % 360) - (Number(lon2) % 360));
    if (diff > 180) diff = 360 - diff;
    return diff;
  }

  function getVedicAspectOffsets(planetCode) {
    if (planetCode === 'Ma') return [4, 7, 8];
    if (planetCode === 'Ju' || planetCode === 'Ra' || planetCode === 'Ke') return [5, 7, 9];
    if (planetCode === 'Sa') return [3, 7, 10];
    return [7];
  }

  function computeTransitNatalHits(natalChart, transitChart) {
    const byTransit = {};
    const tightHits = [];
    if (!natalChart?.planets || !transitChart?.planets) {
      return { byTransit, tightHits };
    }

    for (const tCode of PLANET_CODES_9) {
      const tp = transitChart.planets[tCode];
      if (!tp) continue;
      const hits = [];
      const aspectOffsets = getVedicAspectOffsets(tCode);

      for (const nCode of PLANET_CODES_9) {
        const np = natalChart.planets[nCode];
        if (!np) continue;
        const houseOffset = relHouse(tp.signNum, np.signNum);
        const orb = angularDiff(tp.longitude, np.longitude);

        if (houseOffset === 1) {
          const isExact = orb != null && orb <= 5;
          const label = `युति ${PLANET_HI[nCode]}${orb != null ? ` (${orb.toFixed(1)}°)` : ''}`;
          hits.push({ type: 'conj', natalCode: nCode, natalHi: PLANET_HI[nCode], orb, exact: isExact, label });
          if (isExact || (orb != null && orb <= 8)) {
            tightHits.push({
              transitCode: tCode,
              transitHi: PLANET_HI[tCode],
              natalCode: nCode,
              natalHi: PLANET_HI[nCode],
              kind: 'युति',
              orb: orb != null ? Number(orb.toFixed(1)) : null,
              exact: isExact
            });
          }
        } else if (aspectOffsets.includes(houseOffset)) {
          const label = `${houseOffset}वीं दृष्टि ${PLANET_HI[nCode]}`;
          hits.push({ type: 'aspect', aspectNum: houseOffset, natalCode: nCode, natalHi: PLANET_HI[nCode], exact: false, label });
        }
      }

      if (natalChart.lagna && natalChart.lagna.signNum === tp.signNum) {
        const lagnaOrb = angularDiff(tp.longitude, natalChart.lagna.longitude);
        hits.unshift({
          type: 'lagna',
          natalCode: 'Asc',
          natalHi: 'लग्न',
          orb: lagnaOrb,
          exact: lagnaOrb != null && lagnaOrb <= 5,
          label: `लग्न युति${lagnaOrb != null ? ` (${lagnaOrb.toFixed(1)}°)` : ''}`
        });
      }

      byTransit[tCode] = hits;
    }

    tightHits.sort((a, b) => (a.orb == null ? 99 : a.orb) - (b.orb == null ? 99 : b.orb));
    return { byTransit, tightHits };
  }

  /* =========================================================================
   * CIRCULAR ROTARY DIAL GEOMETRY & SVG RENDERER (132px × 132px)
   * ========================================================================= */

  function getDialAngle(wheelType, dt) {
    if (wheelType === 'year') {
      return ((dt.year - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 360;
    }
    if (wheelType === 'month') {
      return ((dt.month - 1) / 12) * 360;
    }
    if (wheelType === 'day') {
      return ((dt.day - 1) / Math.max(28, dt.daysInMonth)) * 360;
    }
    // time (0..1439 minutes -> 0..360°)
    return ((dt.hour * 60 + dt.minute) / 1440) * 360;
  }

  function getDialReadout(wheelType, dt) {
    const monthMeta = MONTHS_META[dt.month - 1];
    if (wheelType === 'year') {
      return {
        main: String(dt.year),
        sub: dt.isLeap ? 'अधिवर्ष' : 'वर्ष'
      };
    }
    if (wheelType === 'month') {
      return {
        main: monthMeta.hi,
        sub: `${monthMeta.en} · ${pad2(dt.month)}`
      };
    }
    if (wheelType === 'day') {
      return {
        main: pad2(dt.day),
        sub: dt.weekdayHi.replace('वार', '')
      };
    }
    return {
      main: `${pad2(dt.hour)}:${pad2(dt.minute)}`,
      sub: dt.timeShort
    };
  }

  function buildDialTicksSvg(wheelType, dt) {
    const cx = 66;
    const cy = 66;
    const ticks = [];

    if (wheelType === 'year') {
      const total = 30; // 1 tick = 5 years across 150-yr span
      for (let i = 0; i < total; i++) {
        const deg = (i / total) * 360;
        const rad = ((deg - 90) * Math.PI) / 180;
        const isMajor = i % 5 === 0;
        const r1 = isMajor ? 51 : 55;
        const r2 = 60;
        const x1 = (cx + r1 * Math.cos(rad)).toFixed(2);
        const y1 = (cy + r1 * Math.sin(rad)).toFixed(2);
        const x2 = (cx + r2 * Math.cos(rad)).toFixed(2);
        const y2 = (cy + r2 * Math.sin(rad)).toFixed(2);
        ticks.push(
          `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? '#7A1E1E' : '#B9A383'}" stroke-width="${isMajor ? '1.8' : '1'}" stroke-linecap="round"/>`
        );
        if (i % 10 === 0) {
          const yrLabel = MIN_YEAR + i * 5;
          const lr = 43.5;
          const lx = (cx + lr * Math.cos(rad)).toFixed(2);
          const ly = (cy + lr * Math.sin(rad)).toFixed(2);
          ticks.push(
            `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" font-size="7" font-weight="700" fill="#6E5D53">${String(yrLabel).slice(2)}</text>`
          );
        }
      }
    } else if (wheelType === 'month') {
      for (let i = 0; i < 24; i++) {
        const deg = (i / 24) * 360;
        const rad = ((deg - 90) * Math.PI) / 180;
        const isMajor = i % 2 === 0;
        const r1 = isMajor ? 51 : 56;
        const r2 = 60;
        const x1 = (cx + r1 * Math.cos(rad)).toFixed(2);
        const y1 = (cy + r1 * Math.sin(rad)).toFixed(2);
        const x2 = (cx + r2 * Math.cos(rad)).toFixed(2);
        const y2 = (cy + r2 * Math.sin(rad)).toFixed(2);
        ticks.push(
          `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? '#7A1E1E' : '#C8B89E'}" stroke-width="${isMajor ? '1.8' : '1'}" stroke-linecap="round"/>`
        );
        if (isMajor) {
          const mNum = i / 2 + 1;
          const isCurrent = mNum === dt.month;
          const lr = 43.5;
          const lx = (cx + lr * Math.cos(rad)).toFixed(2);
          const ly = (cy + lr * Math.sin(rad)).toFixed(2);
          ticks.push(
            `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" font-size="7.2" font-weight="700" fill="${isCurrent ? '#7A1E1E' : '#6E5D53'}">${mNum}</text>`
          );
        }
      }
    } else if (wheelType === 'day') {
      const total = dt.daysInMonth;
      for (let i = 0; i < total; i++) {
        const dNum = i + 1;
        const deg = (i / total) * 360;
        const rad = ((deg - 90) * Math.PI) / 180;
        const isMajor = dNum === 1 || dNum % 5 === 0;
        const r1 = isMajor ? 51 : 55.5;
        const r2 = 60;
        const x1 = (cx + r1 * Math.cos(rad)).toFixed(2);
        const y1 = (cy + r1 * Math.sin(rad)).toFixed(2);
        const x2 = (cx + r2 * Math.cos(rad)).toFixed(2);
        const y2 = (cy + r2 * Math.sin(rad)).toFixed(2);
        ticks.push(
          `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? '#7A1E1E' : '#C8B89E'}" stroke-width="${isMajor ? '1.7' : '1'}" stroke-linecap="round"/>`
        );
        if (dNum === 1 || dNum % 5 === 0) {
          const lr = 43.5;
          const lx = (cx + lr * Math.cos(rad)).toFixed(2);
          const ly = (cy + lr * Math.sin(rad)).toFixed(2);
          ticks.push(
            `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" font-size="6.8" font-weight="700" fill="${dNum === dt.day ? '#7A1E1E' : '#6E5D53'}">${dNum}</text>`
          );
        }
      }
    } else {
      // TIME 24h dial
      for (let i = 0; i < 48; i++) {
        const deg = (i / 48) * 360;
        const rad = ((deg - 90) * Math.PI) / 180;
        const isMajor = i % 6 === 0; // every 3 hours
        const isHour = i % 2 === 0;
        const r1 = isMajor ? 50.5 : (isHour ? 54 : 57);
        const r2 = 60;
        const x1 = (cx + r1 * Math.cos(rad)).toFixed(2);
        const y1 = (cy + r1 * Math.sin(rad)).toFixed(2);
        const x2 = (cx + r2 * Math.cos(rad)).toFixed(2);
        const y2 = (cy + r2 * Math.sin(rad)).toFixed(2);
        ticks.push(
          `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${isMajor ? '#7A1E1E' : (isHour ? '#9C8364' : '#D5C7B2')}" stroke-width="${isMajor ? '1.8' : '1'}" stroke-linecap="round"/>`
        );
        if (isMajor) {
          const hr = i / 2;
          const lr = 43;
          const lx = (cx + lr * Math.cos(rad)).toFixed(2);
          const ly = (cy + lr * Math.sin(rad)).toFixed(2);
          ticks.push(
            `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="central" font-size="6.8" font-weight="700" fill="#6E5D53">${hr}</text>`
          );
        }
      }
    }

    return ticks.join('');
  }

  function renderRotaryDialControl(wheelType, dt, opts) {
    const o = opts || {};
    const size = Number(o.size || (o.compact ? 84 : 116));
    const sizeClass = size === 84 ? 'gw-dial-84 compact' : (size === 94 ? 'gw-dial-94' : (size === 116 ? 'gw-dial-116' : ''));
    const angle = getDialAngle(wheelType, dt);
    const readout = getDialReadout(wheelType, dt);
    const prevDelta = wheelType === 'year' ? 'years:-1'
      : (wheelType === 'month' ? 'months:-1'
        : (wheelType === 'day' ? 'days:-1' : 'minutes:-15'));
    const nextDelta = wheelType === 'year' ? 'years:1'
      : (wheelType === 'month' ? 'months:1'
        : (wheelType === 'day' ? 'days:1' : 'minutes:15'));
    const gradId = `gwDialGrad_${wheelType}_${o.uid || 'main'}`;

    return `
      <div class="gw-dial-wrap ${sizeClass}">
        <button type="button" class="gw-rim-arrow prev" data-gw-delta="${prevDelta}" title="पिछला (Step Back)" aria-label="Previous ${wheelType}">‹</button>
        <div class="gw-dial-stage" data-gw-dial="${wheelType}" tabindex="0" title="माउस व्हील घुमाएं या गोलाकार खींचें (Scroll or drag dial)">
          <svg class="gw-dial-svg" viewBox="0 0 132 132" width="${size}" height="${size}" aria-hidden="true">
            <defs>
              <radialGradient id="${gradId}" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stop-color="#FFFDF9"/>
                <stop offset="78%" stop-color="#F6EFE2"/>
                <stop offset="100%" stop-color="#E7D8BE"/>
              </radialGradient>
            </defs>
            <!-- Outer Brass/Gold Bezel -->
            <circle cx="66" cy="66" r="63" fill="url(#${gradId})" stroke="#C48B28" stroke-width="2.2"/>
            <circle cx="66" cy="66" r="59.5" fill="none" stroke="#E4D7C1" stroke-width="0.9"/>
            <!-- Radial Ticks & Rim Numerals -->
            <g data-gw-ticks="${wheelType}">
              ${buildDialTicksSvg(wheelType, dt)}
            </g>
            <!-- Rotating Pointer / Needle -->
            <g class="gw-dial-needle" data-gw-needle="${wheelType}" transform="rotate(${angle.toFixed(2)} 66 66)">
              <line x1="66" y1="66" x2="66" y2="10.5" stroke="#7A1E1E" stroke-width="2.4" stroke-linecap="round"/>
              <polygon points="66,5.5 61.8,15 70.2,15" fill="#D96B16" stroke="#7A1E1E" stroke-width="0.9"/>
              <circle cx="66" cy="11.5" r="2.2" fill="#FFFDF9"/>
            </g>
            <!-- Center Hub -->
            <circle cx="66" cy="66" r="31.5" fill="#FFFDF9" stroke="#C48B28" stroke-width="1.8"/>
            <circle cx="66" cy="66" r="28.5" fill="none" stroke="#F0E5D2" stroke-width="0.8"/>
          </svg>
          <div class="gw-dial-hub" data-gw-readout="${wheelType}">
            <span class="gw-dial-val">${esc(readout.main)}</span>
            <small class="gw-dial-sub">${esc(readout.sub)}</small>
          </div>
        </div>
        <button type="button" class="gw-rim-arrow next" data-gw-delta="${nextDelta}" title="अगला (Step Forward)" aria-label="Next ${wheelType}">›</button>
      </div>
    `;
  }

  function renderWheelScopedStyles() {
    return `
      <style data-gw-styles="1">
        /* STRICT 100% LOCKED VIEWPORT ZERO-SCROLL DESKTOP SPLIT */
        .gw-zero-scroll-shell {
          box-sizing: border-box;
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 8px;
          padding: 8px;
          height: 100%;
          min-height: 0;
          overflow: hidden;
        }
        .gw-zero-scroll-shell *, .gw-zero-scroll-shell *::before, .gw-zero-scroll-shell *::after {
          box-sizing: border-box;
        }
        @media (max-width: 980px) {
          .gw-zero-scroll-shell {
            grid-template-columns: 1fr;
            height: auto;
            overflow: visible;
          }
        }

        .gw-left-col {
          display: grid;
          grid-template-rows: minmax(0, 1.05fr) minmax(0, 0.95fr);
          gap: 6px;
          min-height: 0;
          overflow: hidden;
        }
        .gw-charts-pair {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          min-height: 0;
          overflow: hidden;
        }
        @media (max-width: 680px) {
          .gw-charts-pair { grid-template-columns: 1fr; }
        }
        .gw-chart-card {
          background: var(--bg-card, #FFFDF9);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 10px;
          padding: 6px 8px;
          display: flex;
          flex-direction: column;
          min-height: 0;
        }
        .gw-chart-card-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 6px;
          padding-bottom: 4px;
          margin-bottom: 4px;
          border-bottom: 1px solid var(--border-sandal, #E4D7C1);
        }
        .gw-chart-card-head h3 {
          margin: 0;
          font-size: 12.5px;
          font-weight: 700;
          color: var(--kumkum, #7A1E1E);
          white-space: nowrap;
        }
        .gw-chart-card-head span {
          font-size: 11px;
          color: var(--ink-muted, #6E5D53);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .pl9-svg-fit {
          flex: 1 1 auto;
          min-height: 0;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .pl9-svg-fit svg {
          max-height: 100%;
          max-width: 100%;
          width: auto !important;
          height: auto !important;
          display: block;
        }
        .gw-chart-svg-box {
          flex: 1 1 auto;
          min-height: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          overflow: hidden;
        }

        .gw-left-bottom-strip {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          flex: 1 1 auto;
          min-height: 0;
          overflow: hidden;
        }
        @media (max-width: 780px) {
          .gw-left-bottom-strip { grid-template-columns: 1fr; }
        }
        .gw-analysis-pane {
          background: var(--bg-card, #FFFDF9);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 10px;
          padding: 8px 10px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-height: 0;
          overflow: hidden;
        }
        .gw-pane-title {
          font-size: 11.5px;
          font-weight: 700;
          color: var(--kumkum, #7A1E1E);
          border-bottom: 1px dashed var(--border-sandal, #E4D7C1);
          padding-bottom: 3px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          flex: 0 0 auto;
        }
        .gw-pane-scroll {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .gw-dasha-inline {
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-left: 3px solid var(--gold, #C48B28);
          border-radius: 7px;
          padding: 4px 8px;
          font-size: 11px;
          color: var(--ink-primary, #2B211C);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          flex-wrap: wrap;
          flex: 0 0 auto;
        }
        .gw-dasha-inline strong {
          color: var(--kumkum, #7A1E1E);
          font-size: 11.5px;
        }

        /* BHAVA SIDDHI LIVE METER */
        .gw-siddhi-list {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .gw-siddhi-row {
          display: grid;
          grid-template-columns: 74px 1fr auto auto auto;
          align-items: center;
          gap: 5px;
          font-size: 11px;
        }
        .gw-siddhi-rules {
          font-size: 9.5px;
          font-weight: 700;
          color: var(--ink-muted, #6E5D53);
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 999px;
          padding: 1px 5px;
          white-space: nowrap;
        }
        .gw-siddhi-label {
          font-weight: 700;
          color: var(--ink-primary, #2B211C);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .gw-siddhi-track {
          height: 7px;
          background: var(--bg-subtle, #F3ECE0);
          border-radius: 999px;
          overflow: hidden;
          border: 1px solid var(--border-sandal, #E4D7C1);
        }
        .gw-siddhi-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.25s ease;
        }
        .gw-siddhi-pct {
          font-weight: 700;
          text-align: right;
          font-size: 10.5px;
          color: var(--ink-muted, #6E5D53);
        }
        .gw-siddhi-badge {
          font-size: 9.5px;
          font-weight: 700;
          text-align: center;
          border-radius: 999px;
          padding: 1px 5px;
        }

        /* RIGHT COLUMN: ROTARY CONTROLS (NEVER SCROLLS OFF-SCREEN) */
        .gw-right-col {
          background: var(--bg-card, #FFFDF9);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 12px;
          padding: 8px 10px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-height: 0;
          overflow: hidden;
          box-shadow: 0 4px 14px rgba(43, 33, 28, 0.05);
        }
        .gw-right-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 6px;
          padding-bottom: 6px;
          border-bottom: 1px solid var(--border-sandal, #E4D7C1);
          flex: 0 0 auto;
        }
        .gw-anim-group { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
        .gw-btn {
          border: 1px solid var(--border-sandal, #E4D7C1);
          background: var(--bg-card, #FFFDF9); color: var(--ink-primary, #2B211C);
          border-radius: 7px; padding: 4px 8px; font-size: 11.5px; font-weight: 600;
          display: inline-flex; align-items: center; gap: 4px; cursor: pointer;
        }
        .gw-btn:hover { background: var(--bg-subtle, #F3ECE0); border-color: var(--gold, #C48B28); }
        .gw-btn-primary {
          background: var(--kumkum, #7A1E1E); color: #FFFDF9; border-color: var(--kumkum-dark, #5B1414);
        }
        .gw-btn-primary:hover { background: var(--kumkum-dark, #5B1414); color: #FFFDF9; }
        .gw-btn-kesari {
          background: var(--kesari, #D96B16); color: #FFFDF9; border-color: #B45309;
        }
        .gw-btn-kesari:hover { background: #B45309; color: #FFFDF9; }
        .gw-step-pill {
          border: 1px solid var(--border-sandal, #E4D7C1);
          background: var(--bg-parchment, #FAF6EE); color: var(--ink-muted, #6E5D53);
          border-radius: 999px; padding: 3px 7px; font-size: 11px; font-weight: 700; cursor: pointer;
        }
        .gw-step-pill.active {
          background: var(--gold, #C48B28); color: #FFFDF9; border-color: #9C6A14;
        }

        /* 2x2 GRID OF 4 CIRCULAR ROTARY DIALS (94px x 94px) */
        .gw-dials-2x2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 6px;
          flex: 1 1 auto;
          align-content: center;
          min-height: 0;
          overflow: hidden;
        }
        .gw-wheel-box {
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 10px;
          padding: 4px 6px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2px;
          min-height: 0;
        }
        .gw-wheel-head {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 4px;
        }
        .gw-wheel-label {
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.4px;
          color: var(--kumkum, #7A1E1E);
        }
        .gw-wheel-sub {
          font-size: 10px;
          color: var(--ink-muted, #6E5D53);
          font-weight: 600;
        }

        /* CIRCULAR ROTARY DIAL SIZES */
        .gw-dial-wrap {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          margin: 1px 0;
          user-select: none;
        }
        .gw-dial-stage {
          position: relative;
          width: 132px;
          height: 132px;
          border-radius: 50%;
          cursor: grab;
          touch-action: none;
          box-shadow: 0 4px 12px rgba(91, 20, 20, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.8);
          transition: box-shadow 0.18s ease, transform 0.12s ease;
        }
        .gw-dial-wrap.gw-dial-116 .gw-dial-stage,
        .gw-dial-wrap.gw-dial-116 .gw-dial-svg {
          width: 116px;
          height: 116px;
        }
        .gw-dial-wrap.gw-dial-94 .gw-dial-stage,
        .gw-dial-wrap.gw-dial-94 .gw-dial-svg {
          width: 94px;
          height: 94px;
        }
        .gw-dial-wrap.gw-dial-84 .gw-dial-stage,
        .gw-dial-wrap.gw-dial-84 .gw-dial-svg {
          width: 84px;
          height: 84px;
        }
        .gw-dial-stage:hover, .gw-dial-stage:focus-visible {
          outline: none;
          box-shadow: 0 0 0 3px rgba(196, 139, 40, 0.28), 0 6px 16px rgba(91, 20, 20, 0.16);
        }
        .gw-dial-stage.dragging {
          cursor: grabbing;
          box-shadow: 0 0 0 3px rgba(217, 107, 22, 0.35), 0 8px 20px rgba(91, 20, 20, 0.22);
        }
        .gw-dial-svg {
          display: block;
          width: 132px;
          height: 132px;
          pointer-events: none;
        }
        .gw-dial-needle {
          transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .gw-dial-stage.dragging .gw-dial-needle {
          transition: none;
        }
        .gw-dial-hub {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 54px;
          height: 54px;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          pointer-events: none;
          line-height: 1.1;
          padding: 2px;
        }
        .gw-dial-wrap.gw-dial-116 .gw-dial-hub {
          width: 48px;
          height: 48px;
        }
        .gw-dial-wrap.gw-dial-94 .gw-dial-hub {
          width: 40px;
          height: 40px;
        }
        .gw-dial-wrap.gw-dial-94 .gw-dial-val {
          font-size: 11px;
          max-width: 38px;
        }
        .gw-dial-wrap.gw-dial-94 .gw-dial-sub {
          font-size: 7.5px;
          max-width: 38px;
        }
        .gw-dial-wrap.gw-dial-94 .gw-rim-arrow {
          width: 18px;
          height: 26px;
          font-size: 12.5px;
        }
        .gw-dial-wrap.gw-dial-84 .gw-dial-hub {
          width: 36px;
          height: 36px;
        }
        .gw-dial-val {
          font-size: 12.5px;
          font-weight: 800;
          color: var(--ink-primary, #2B211C);
          letter-spacing: -0.2px;
          max-width: 48px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .gw-dial-wrap.gw-dial-84 .gw-dial-val { font-size: 10px; max-width: 34px; }
        .gw-dial-sub {
          font-size: 8.2px;
          font-weight: 700;
          color: var(--kumkum, #7A1E1E);
          margin-top: 1px;
          max-width: 48px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .gw-dial-wrap.gw-dial-84 .gw-dial-sub { font-size: 7px; max-width: 34px; }
        .gw-rim-arrow {
          width: 20px;
          height: 32px;
          border-radius: 999px;
          border: 1px solid var(--border-sandal, #E4D7C1);
          background: rgba(255, 253, 249, 0.92);
          color: var(--kumkum, #7A1E1E);
          font-size: 14px;
          font-weight: 800;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          opacity: 0.82;
          transition: opacity 0.15s ease, background 0.15s ease, border-color 0.15s ease;
        }
        .gw-dial-wrap.gw-dial-84 .gw-rim-arrow {
          width: 16px;
          height: 24px;
          font-size: 12px;
        }
        .gw-rim-arrow:hover {
          opacity: 1;
          background: var(--bg-subtle, #F3ECE0);
          border-color: var(--gold, #C48B28);
        }

        .gw-right-footer {
          display: flex;
          flex-direction: column;
          gap: 6px;
          padding-top: 6px;
          border-top: 1px dashed var(--border-sandal, #E4D7C1);
          flex: 0 0 auto;
        }
        .gw-footer-top-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          flex-wrap: wrap;
        }
        .gw-live-stamp {
          display: inline-flex; align-items: center; gap: 6px;
          background: var(--bg-subtle, #F3ECE0); border: 1px solid var(--gold, #C48B28);
          color: var(--kumkum-dark, #5B1414); padding: 4px 10px; border-radius: 999px;
          font-size: 11.5px; font-weight: 700;
        }
        .gw-sadesati-pill {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 8px;
          padding: 5px 8px;
          font-size: 11px;
          color: var(--ink-primary, #2B211C);
        }
        .gw-sadesati-pill.warn {
          background: #FEF3E2;
          border-color: #E6B873;
        }
        .gw-sadesati-pill.ok {
          background: #EAF6EE;
          border-color: #B7DEC5;
        }

        .gw-hits-bar {
          display: flex; flex-wrap: wrap; gap: 4px;
        }
        .gw-hit-chip {
          display: inline-flex; align-items: center; gap: 3px;
          padding: 2px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 600;
          background: var(--bg-subtle, #F3ECE0); color: var(--ink-primary, #2B211C);
          border: 1px solid var(--border-sandal, #E4D7C1);
        }
        .gw-hit-chip.exact {
          background: var(--varjit-bg, #FDECEC); color: var(--varjit-fg, #9E1C1C);
          border-color: #F5B5B5;
        }
        .gw-hit-chip.aspect {
          background: var(--shubh-bg, #EAF6EE); color: var(--shubh-fg, #1E6B3A);
          border-color: #B7DEC5;
        }
        .gw-leap-badge {
          background: var(--shubh-bg, #EAF6EE); color: var(--shubh-fg, #1E6B3A);
          border-radius: 999px; padding: 1px 6px; font-size: 9.5px; font-weight: 700;
        }

        /* ULTRA-COMPACT MINI ROTARY GOCHAR (Panel 6 <= 180px height) */
        .gw-mini-shell {
          background: var(--bg-card, #FFFDF9);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 10px;
          padding: 6px 8px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          height: 180px;
          max-height: 180px;
          overflow: hidden;
          box-sizing: border-box;
        }
        .gw-mini-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding-bottom: 3px;
          border-bottom: 1px solid var(--border-sandal, #E4D7C1);
          flex: 0 0 auto;
        }
        .gw-mini-head h3 {
          margin: 0;
          font-size: 12px;
          font-weight: 700;
          color: var(--kumkum, #7A1E1E);
          white-space: nowrap;
        }
        .gw-mini-main {
          display: grid;
          grid-template-columns: 1.55fr 132px 1fr;
          gap: 8px;
          align-items: center;
          flex: 1 1 auto;
          min-height: 0;
          overflow: hidden;
        }
        @media (max-width: 820px) {
          .gw-mini-shell { height: auto; max-height: none; }
          .gw-mini-main { grid-template-columns: 1fr; }
        }
        .gw-mini-dials-row {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 4px;
        }
        .gw-mini-dial-card {
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 8px;
          padding: 3px 2px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1px;
        }
        .gw-mini-dial-card .gw-wheel-label { font-size: 9px; }
        .gw-mini-chart-box {
          background: var(--bg-parchment, #FAF6EE);
          border: 1px solid var(--border-sandal, #E4D7C1);
          border-radius: 8px;
          padding: 3px;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 132px;
          overflow: hidden;
        }
        .gw-mini-chart-box svg {
          max-height: 124px;
          max-width: 124px;
          width: auto;
          height: auto;
          display: block;
        }
        .gw-mini-hits-box {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-height: 132px;
          overflow-y: auto;
          min-width: 0;
        }
      </style>
    `;
  }

  function computeBhavaSiddhiMeters(natalChart, gocharData) {
    const lagnaSign = natalChart?.lagna?.signNum;
    const moonSign = natalChart?.planets?.Mo?.signNum;
    const transitPlanets = gocharData?.transitChart?.planets || null;

    const specs = [
      { id: 'H7', houses: [7], titleHi: 'H7 विवाह' },
      { id: 'H5', houses: [5], titleHi: 'H5 संतान' },
      { id: 'H10', houses: [10], titleHi: 'H10 करियर' },
      { id: 'H4', houses: [4], titleHi: 'H4 सुख' },
      { id: 'H2_11', houses: [2, 11], titleHi: 'H2/11 धन' }
    ];

    if (!lagnaSign || !transitPlanets) {
      return specs.map((s) => ({
        id: s.id,
        titleHi: s.titleHi,
        pct: 50,
        ruleCount: 0,
        statusHi: 'गणना…',
        color: '#C48B28',
        bg: '#FEF3E2'
      }));
    }

    const BENEFICS = new Set(['Ju', 'Ve', 'Me', 'Mo']);
    const BASE_WEIGHT = {
      Ju: { occ: 24, asp: 16 },
      Ve: { occ: 16, asp: 11 },
      Me: { occ: 12, asp: 8 },
      Mo: { occ: 10, asp: 6 },
      Su: { occ: 6, asp: 4 },
      Ma: { occ: -13, asp: -8 },
      Sa: { occ: -14, asp: -9 },
      Ra: { occ: -12, asp: -7 },
      Ke: { occ: -10, asp: -6 }
    };

    return specs.map((spec) => {
      let score = 54;
      let ruleCount = 0;

      for (const tCode of PLANET_CODES_9) {
        const tp = transitPlanets[tCode];
        if (!tp || !tp.signNum) continue;
        const hLagna = relHouse(lagnaSign, tp.signNum);
        const w = BASE_WEIGHT[tCode] || { occ: 0, asp: 0 };
        const aspects = getVedicAspectOffsets(tCode);

        // Check occupation of target house(s)
        if (spec.houses.includes(hLagna)) {
          let delta = w.occ;
          if (spec.id === 'H10' && (tCode === 'Su' || tCode === 'Ma' || tCode === 'Sa')) delta = tCode === 'Su' ? 14 : (tCode === 'Ma' ? 10 : 6);
          if (spec.id === 'H2_11' && hLagna === 11 && (tCode === 'Sa' || tCode === 'Ra' || tCode === 'Ma')) delta = 9;
          score += delta;
          ruleCount += 1;
        } else {
          // Check aspect onto target house(s)
          for (const targetH of spec.houses) {
            const offset = ((targetH - hLagna + 12) % 12) + 1;
            if (aspects.includes(offset)) {
              let aspDelta = w.asp;
              if (spec.id === 'H10' && tCode === 'Su') aspDelta = 8;
              score += aspDelta;
              ruleCount += 1;
              break;
            }
          }
        }

        // Tight conjunction with natal planet sitting in target house
        if (natalChart?.planets) {
          for (const nCode of PLANET_CODES_9) {
            const np = natalChart.planets[nCode];
            if (!np || !np.signNum) continue;
            const nHouse = relHouse(lagnaSign, np.signNum);
            if (spec.houses.includes(nHouse) && np.signNum === tp.signNum) {
              const orb = angularDiff(tp.longitude, np.longitude);
              if (orb != null && orb <= 6) {
                score += BENEFICS.has(tCode) ? 7 : -6;
                ruleCount += 1;
              }
            }
          }
        }
      }

      // Moon-based Jupiter/Saturn Gochar modifier
      if (moonSign) {
        const juMoon = transitPlanets.Ju ? relHouse(moonSign, transitPlanets.Ju.signNum) : null;
        if (juMoon && [2, 5, 7, 9, 11].includes(juMoon)) { score += 7; ruleCount += 1; }
        const saMoon = transitPlanets.Sa ? relHouse(moonSign, transitPlanets.Sa.signNum) : null;
        if (saMoon && [3, 6, 11].includes(saMoon)) { score += 5; ruleCount += 1; }
        if (saMoon && [12, 1, 2].includes(saMoon)) { score -= 5; ruleCount += 1; }
      }

      const pct = Math.min(98, Math.max(15, Math.round(score)));
      let statusHi = 'मध्यम';
      let color = '#B45309';
      let bg = '#FEF3E2';
      if (pct >= 70) {
        statusHi = 'शुभ';
        color = '#1E6B3A';
        bg = '#EAF6EE';
      } else if (pct < 48) {
        statusHi = 'सावधान';
        color = '#9E1C1C';
        bg = '#FDECEC';
      }
      return { id: spec.id, titleHi: spec.titleHi, pct, ruleCount, statusHi, color, bg };
    });
  }

  function renderBhavaSiddhiHtml(natalChart, gocharData) {
    const meters = computeBhavaSiddhiMeters(natalChart, gocharData);
    return `
      <div class="gw-siddhi-list">
        ${meters.map((m) => `
          <div class="gw-siddhi-row">
            <span class="gw-siddhi-label">${esc(m.titleHi)}</span>
            <div class="gw-siddhi-track" title="${esc(m.titleHi)}: ${m.pct}% (${esc(m.statusHi)})">
              <div class="gw-siddhi-fill" style="width:${m.pct}%;background:${m.color}"></div>
            </div>
            <span class="gw-siddhi-rules" title="सक्रिय नियम संख्या">${m.ruleCount || 0} नियम</span>
            <span class="gw-siddhi-pct">${m.pct}%</span>
            <span class="gw-siddhi-badge" style="color:${m.color};background:${m.bg}">${esc(m.statusHi)}</span>
          </div>
        `).join('')}
      </div>`;
  }

  function renderDashaLineHtml(natalChart, dt) {
    const activeDasha = findActiveDashaOnDate(natalChart, dt.date, dt.time);
    if (!activeDasha) {
      return `
        <div class="gw-dasha-inline">
          <span>दशा: <strong>उपलब्ध नहीं</strong> (${esc(dt.date)})</span>
        </div>`;
    }
    const mdName = activeDasha.md.lordHi || PLANET_HI[activeDasha.md.lordCode] || activeDasha.md.lordCode;
    const adName = activeDasha.ad ? (activeDasha.ad.lordHi || PLANET_HI[activeDasha.ad.lordCode] || activeDasha.ad.lordCode) : '—';
    const pdName = activeDasha.pd ? (activeDasha.pd.lordHi || PLANET_HI[activeDasha.pd.lordCode] || activeDasha.pd.lordCode) : '—';
    const pdRange = activeDasha.pd ? `${fmtShortDate(activeDasha.pd.startUtc)} → ${fmtShortDate(activeDasha.pd.endUtc)}` : '';
    return `
      <div class="gw-dasha-inline">
        <span>दशा (MD/AD/PD): <strong>${esc(mdName)} / ${esc(adName)} / ${esc(pdName)}</strong></span>
        ${pdRange ? `<span style="font-size:10px;color:var(--ink-muted)">${esc(pdRange)}</span>` : ''}
      </div>`;
  }

  function renderTightHitsHtml(hitsInfo) {
    if (!hitsInfo.tightHits.length) {
      return '<div style="font-size:11px;color:var(--ink-muted)">प्रमुख सटीक गोचर युति (≤8°) अभी सक्रिय नहीं।</div>';
    }
    return `
      <div class="gw-hits-bar">
        ${hitsInfo.tightHits.slice(0, 8).map((th) =>
          `<span class="gw-hit-chip ${th.exact ? 'exact' : ''}">गोचर ${esc(th.transitHi)} ↔ ${esc(th.natalHi)} (${th.orb != null ? `${th.orb}°` : th.kind})</span>`
        ).join('')}
      </div>`;
  }

  function renderSadeSatiPillHtml(analysis) {
    if (!analysis) {
      return `<div class="gw-sadesati-pill"><span>साढ़े साती व गुरु स्थिति: लोड हो रही है…</span></div>`;
    }
    const cls = analysis.sadeSatiActive ? 'warn' : (analysis.guruFavorable ? 'ok' : '');
    return `
      <div class="gw-sadesati-pill ${cls}">
        <span><strong>शनि:</strong> ${esc(analysis.sadeSatiHi || '—')}</span>
        <span><strong>गुरु:</strong> ${esc(analysis.guruNoteHi || '—')}</span>
      </div>`;
  }

  function renderFourWheelGocharView(rec, natalChart, gocharData, uiState, helpers) {
    const h = helpers || {};
    const renderNorthIndianSvg = h.renderNorthIndianSvg || global.renderNorthIndianSvg;
    const buildD1HouseData = h.buildD1HouseData || global.buildD1HouseData;

    const dt = parseDateTimeState({
      date: uiState?.date || gocharData?.date,
      time: uiState?.time || gocharData?.time || '12:00:00'
    });
    const activeStep = uiState?.step || '1d';
    const isPlaying = Boolean(uiState?.playing);
    const isLoading = Boolean(uiState?.loading);

    const monthMeta = MONTHS_META[dt.month - 1];
    const stepPillsHtml = STEP_OPTIONS.map((opt) =>
      `<button type="button" class="gw-step-pill ${activeStep === opt.id ? 'active' : ''}" data-gw-step-size="${opt.id}" title="${esc(opt.hi)}">${esc(opt.label)}</button>`
    ).join('');

    const natalHouses = (natalChart && typeof buildD1HouseData === 'function') ? buildD1HouseData(natalChart) : null;
    const transitChart = gocharData?.transitChart || null;
    const analysis = gocharData?.analysis || null;
    const transitHouses = (transitChart && typeof buildD1HouseData === 'function') ? buildD1HouseData(transitChart) : null;
    const hitsInfo = computeTransitNatalHits(natalChart, transitChart);

    const natalSvg = (natalHouses && typeof renderNorthIndianSvg === 'function')
      ? renderNorthIndianSvg(natalHouses, true)
      : '<div class="empty-state" style="padding:20px;font-size:12px">जन्म कुंडली डेटा उपलब्ध नहीं है।</div>';

    const transitSvg = (transitHouses && typeof renderNorthIndianSvg === 'function')
      ? renderNorthIndianSvg(transitHouses, true)
      : `<div class="empty-state" style="padding:20px;font-size:12px">${isLoading ? 'गोचर गणना हो रही है…' : 'गोचर कुंडली लोड हो रही है…'}</div>`;

    const dashaHtml = renderDashaLineHtml(natalChart, dt);
    const tightHitsHtml = renderTightHitsHtml(hitsInfo);
    const bhavaSiddhiHtml = renderBhavaSiddhiHtml(natalChart, gocharData);
    const sadeSatiPillHtml = renderSadeSatiPillHtml(analysis);

    return `
      ${renderWheelScopedStyles()}
      <div class="gw-zero-scroll-shell" data-gw-root="1" data-chart-id="${esc(rec?.id || '')}">
        <!-- LEFT COLUMN: CHARTS & LIVE ANALYSIS (ALWAYS VISIBLE) -->
        <div class="gw-left-col">
          <div class="gw-charts-pair">
            <section class="gw-chart-card">
              <div class="gw-chart-card-head">
                <h3>जन्म लग्न (Natal D1)</h3>
                <span>${esc(rec?.display_name || rec?.name || 'जातक')} · ${esc(natalChart?.lagna?.signHi || '—')} / चन्द्र ${esc(natalChart?.planets?.Mo?.signHi || '—')}</span>
              </div>
              <div class="gw-chart-svg-box pl9-svg-fit">${natalSvg}</div>
            </section>

            <section class="gw-chart-card">
              <div class="gw-chart-card-head">
                <h3>गोचर कुंडली (Transit D1)</h3>
                <span data-gw-role="transit-subtitle">${esc(dt.date)} · ${esc(dt.timeShort)} (${esc(dt.weekdayHi)})</span>
              </div>
              <div class="gw-chart-svg-box pl9-svg-fit" data-gw-role="transit-svg-stage">${transitSvg}</div>
            </section>
          </div>

          <div class="gw-left-bottom-strip">
            <section class="gw-analysis-pane">
              <div class="gw-pane-title">
                <span>सटीक गोचर प्रभाव (Tight Hits)</span>
                <span style="font-size:10px;color:var(--ink-muted)">${hitsInfo.tightHits.length} सक्रिय</span>
              </div>
              <div class="gw-pane-scroll" data-gw-role="tight-hits-container">
                ${tightHitsHtml}
              </div>
            </section>

            <section class="gw-analysis-pane">
              <div class="gw-pane-title">
                <span>भाव सिद्धि काल लाइव मीटर</span>
                <span style="font-size:10px;color:var(--ink-muted)">गोचर + जन्म</span>
              </div>
              <div data-gw-role="dasha-container">${dashaHtml}</div>
              <div class="gw-pane-scroll" data-gw-role="bhava-siddhi-container">
                ${bhavaSiddhiHtml}
              </div>
            </section>
          </div>
        </div>

        <!-- RIGHT COLUMN: ROTARY CONTROLS (NEVER SCROLLS OFF-SCREEN) -->
        <aside class="gw-right-col">
          <div class="gw-right-toolbar">
            <div class="gw-anim-group">${stepPillsHtml}</div>
            <div class="gw-anim-group">
              <button type="button" class="gw-btn" data-gw-action="step-back" title="एक चरण पीछे">⏮</button>
              <button type="button" class="gw-btn ${isPlaying ? 'gw-btn-kesari' : 'gw-btn-primary'}" data-gw-action="toggle-play">
                ${isPlaying ? '⏸ रोकें (Pause)' : '▶ चलाएं (Play)'}
              </button>
              <button type="button" class="gw-btn" data-gw-action="step-forward" title="एक चरण आगे">⏭</button>
              <button type="button" class="gw-btn" data-gw-action="now" title="वर्तमान तिथि व समय पर आएं">◎ आज</button>
            </div>
          </div>

          <div class="gw-dials-2x2">
            <div class="gw-wheel-box" data-wheel="year">
              <div class="gw-wheel-head">
                <span class="gw-wheel-label">वर्ष (YEAR)</span>
                <span class="gw-wheel-sub" data-gw-sub="year">${MIN_YEAR}–${MAX_YEAR}</span>
              </div>
              ${renderRotaryDialControl('year', dt, { size: 94, uid: 'full' })}
            </div>

            <div class="gw-wheel-box" data-wheel="month">
              <div class="gw-wheel-head">
                <span class="gw-wheel-label">मास (MONTH)</span>
                <span class="gw-wheel-sub" data-gw-sub="month">${esc(monthMeta.samvat)}</span>
              </div>
              ${renderRotaryDialControl('month', dt, { size: 94, uid: 'full' })}
            </div>

            <div class="gw-wheel-box" data-wheel="day">
              <div class="gw-wheel-head">
                <span class="gw-wheel-label">दिन (DAY)</span>
                <span class="gw-wheel-sub" data-gw-sub="day">${dt.daysInMonth} दिन ${dt.month === 2 && dt.isLeap ? '<span class="gw-leap-badge">29</span>' : ''}</span>
              </div>
              ${renderRotaryDialControl('day', dt, { size: 94, uid: 'full' })}
            </div>

            <div class="gw-wheel-box" data-wheel="time">
              <div class="gw-wheel-head">
                <span class="gw-wheel-label">समय (TIME)</span>
                <span class="gw-wheel-sub" data-gw-sub="time">${esc(dt.ampmHi)} (${dt.ampm})</span>
              </div>
              ${renderRotaryDialControl('time', dt, { size: 94, uid: 'full' })}
            </div>
          </div>

          <div class="gw-right-footer">
            <div class="gw-footer-top-row">
              <div class="gw-live-stamp" data-gw-role="live-stamp">
                <span>◷ ${esc(dt.date)} (${esc(dt.weekdayHi)})</span>
                <span>·</span>
                <span>${esc(dt.timeShort)}</span>
                ${isLoading ? '<span>· गणना…</span>' : ''}
              </div>
              <div class="gw-anim-group">
                <button type="button" class="gw-btn" data-gw-delta="days:-5" title="5 दिन पीछे">5-दिन पहले</button>
                <button type="button" class="gw-btn" data-gw-delta="days:5" title="5 दिन आगे">5-दिन बाद</button>
              </div>
            </div>
            <div data-gw-role="sadesati-container">
              ${sadeSatiPillHtml}
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  /**
   * Ultra-compact Rotary Gochar embed for Panel 6 of the 6-Panel Master Worksheet.
   * Fits 4 mini rotary dials + compact Transit D1 + hits inside 180px height.
   */
  function renderMiniRotaryGochar(natalChart, gocharData, uiState, helpers) {
    const h = helpers || {};
    const renderNorthIndianSvg = h.renderNorthIndianSvg || global.renderNorthIndianSvg;
    const buildD1HouseData = h.buildD1HouseData || global.buildD1HouseData;

    const dt = parseDateTimeState({
      date: uiState?.date || gocharData?.date,
      time: uiState?.time || gocharData?.time || '12:00:00'
    });
    const activeStep = uiState?.step || '1d';
    const isPlaying = Boolean(uiState?.playing);
    const isLoading = Boolean(uiState?.loading);

    const transitChart = gocharData?.transitChart || null;
    const analysis = gocharData?.analysis || null;
    const transitHouses = (transitChart && typeof buildD1HouseData === 'function') ? buildD1HouseData(transitChart) : null;
    const hitsInfo = computeTransitNatalHits(natalChart, transitChart);

    const transitSvg = (transitHouses && typeof renderNorthIndianSvg === 'function')
      ? renderNorthIndianSvg(transitHouses, true)
      : `<div class="empty-state" style="padding:8px;font-size:10.5px">${isLoading ? 'गोचर गणना…' : 'गोचर D1'}</div>`;

    const stepPillsHtml = STEP_OPTIONS.map((opt) =>
      `<button type="button" class="gw-step-pill ${activeStep === opt.id ? 'active' : ''}" data-gw-step-size="${opt.id}" style="padding:1px 5px;font-size:10px" title="${esc(opt.hi)}">${esc(opt.label)}</button>`
    ).join('');

    const dashaLine = renderDashaLineHtml(natalChart, dt);
    const tightHitsHtml = hitsInfo.tightHits.length
      ? `<div class="gw-hits-bar">
           ${hitsInfo.tightHits.slice(0, 4).map((th) =>
             `<span class="gw-hit-chip ${th.exact ? 'exact' : ''}" style="font-size:9.5px;padding:1px 5px">${esc(th.transitHi)}↔${esc(th.natalHi)} ${th.orb != null ? `${th.orb}°` : ''}</span>`
           ).join('')}
         </div>`
      : '<div style="font-size:10.5px;color:var(--ink-muted)">प्रमुख सटीक युति नहीं।</div>';

    return `
      ${renderWheelScopedStyles()}
      <div class="gw-mini-shell" data-gw-root="1" data-gw-mini="1">
        <div class="gw-mini-head">
          <div style="display:flex;align-items:center;gap:6px;min-width:0">
            <h3>☸ सूक्ष्म गोचर (Panel 6)</h3>
            <span class="gw-live-stamp" data-gw-role="live-stamp" style="padding:2px 7px;font-size:10px">
              ◷ ${esc(dt.date)} · ${esc(dt.timeShort)}
            </span>
          </div>
          <div class="gw-anim-group">
            <button type="button" class="gw-btn" style="padding:2px 6px;font-size:10.5px" data-gw-action="step-back">⏮</button>
            <button type="button" class="gw-btn ${isPlaying ? 'gw-btn-kesari' : 'gw-btn-primary'}" style="padding:2px 6px;font-size:10.5px" data-gw-action="toggle-play">
              ${isPlaying ? '⏸ रोकें (Pause)' : '▶ चलाएं (Play)'}
            </button>
            <button type="button" class="gw-btn" style="padding:2px 6px;font-size:10.5px" data-gw-action="step-forward">⏭</button>
            <button type="button" class="gw-btn" style="padding:2px 6px;font-size:10.5px" data-gw-action="now">◎ आज</button>
            ${stepPillsHtml}
          </div>
        </div>

        <div class="gw-mini-main">
          <div class="gw-mini-dials-row">
            <div class="gw-mini-dial-card" data-wheel="year">
              <span class="gw-wheel-label">वर्ष</span>
              ${renderRotaryDialControl('year', dt, { size: 84, compact: true, uid: 'mini' })}
            </div>
            <div class="gw-mini-dial-card" data-wheel="month">
              <span class="gw-wheel-label">मास</span>
              ${renderRotaryDialControl('month', dt, { size: 84, compact: true, uid: 'mini' })}
            </div>
            <div class="gw-mini-dial-card" data-wheel="day">
              <span class="gw-wheel-label">दिन</span>
              ${renderRotaryDialControl('day', dt, { size: 84, compact: true, uid: 'mini' })}
            </div>
            <div class="gw-mini-dial-card" data-wheel="time">
              <span class="gw-wheel-label">समय</span>
              ${renderRotaryDialControl('time', dt, { size: 84, compact: true, uid: 'mini' })}
            </div>
          </div>

          <div class="gw-mini-chart-box" data-gw-role="transit-svg-stage">
            ${transitSvg}
          </div>

          <div class="gw-mini-hits-box">
            <div data-gw-role="dasha-container">${dashaLine}</div>
            <div data-gw-role="tight-hits-container">${tightHitsHtml}</div>
            <div data-gw-role="sadesati-container">
              ${analysis ? renderSadeSatiPillHtml(analysis) : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
   * LIVE IN-PLACE DOM SYNC (ZERO-FLICKER ROTARY DIALS + CHARTS)
   * ========================================================================= */

  function syncDialsInDom(container, dt, natalChart) {
    const monthMeta = MONTHS_META[dt.month - 1];
    const stampEl = container.querySelector('[data-gw-role="live-stamp"]');
    if (stampEl) {
      const isMini = Boolean(container.querySelector('[data-gw-mini="1"]') || container.matches?.('[data-gw-mini="1"]'));
      stampEl.innerHTML = isMini
        ? `◷ ${esc(dt.date)} · ${esc(dt.timeShort)}`
        : `<span>◷ ${esc(dt.date)} (${esc(dt.weekdayHi)})</span><span>·</span><span>${esc(dt.timeShort)}</span>`;
    }

    const subtitleEl = container.querySelector('[data-gw-role="transit-subtitle"]');
    if (subtitleEl) {
      subtitleEl.textContent = `${dt.date} · ${dt.timeShort} (${dt.weekdayHi})`;
    }

    ['year', 'month', 'day', 'time'].forEach((wType) => {
      const angle = getDialAngle(wType, dt);
      const readout = getDialReadout(wType, dt);
      const needle = container.querySelector(`[data-gw-needle="${wType}"]`);
      if (needle) {
        needle.setAttribute('transform', `rotate(${angle.toFixed(2)} 66 66)`);
      }
      const ticksG = container.querySelector(`[data-gw-ticks="${wType}"]`);
      if (ticksG) {
        ticksG.innerHTML = buildDialTicksSvg(wType, dt);
      }
      const hub = container.querySelector(`[data-gw-readout="${wType}"]`);
      if (hub) {
        const valEl = hub.querySelector('.gw-dial-val');
        const subEl = hub.querySelector('.gw-dial-sub');
        if (valEl) valEl.textContent = readout.main;
        if (subEl) subEl.textContent = readout.sub;
      }
    });

    const subMonth = container.querySelector('[data-gw-sub="month"]');
    if (subMonth) subMonth.textContent = monthMeta.samvat;
    const subDay = container.querySelector('[data-gw-sub="day"]');
    if (subDay) {
      subDay.innerHTML = `${dt.daysInMonth} दिन ${dt.month === 2 && dt.isLeap ? '<span class="gw-leap-badge">29</span>' : ''}`;
    }
    const subTime = container.querySelector('[data-gw-sub="time"]');
    if (subTime) subTime.textContent = `${dt.ampmHi} (${dt.ampm})`;

    // Sync Dasha line immediately (pure local calculation)
    if (natalChart) {
      const dashaContainer = container.querySelector('[data-gw-role="dasha-container"]');
      if (dashaContainer) {
        dashaContainer.innerHTML = renderDashaLineHtml(natalChart, dt);
      }
    }
  }

  function syncGocharDataInDom(container, freshGochar, natalChart, helpers) {
    if (!freshGochar || !freshGochar.transitChart) return;
    const h = helpers || {};
    const renderNorthIndianSvg = h.renderNorthIndianSvg || global.renderNorthIndianSvg;
    const buildD1HouseData = h.buildD1HouseData || global.buildD1HouseData;

    const transitChart = freshGochar.transitChart;
    const analysis = freshGochar.analysis || null;
    const transitHouses = (transitChart && typeof buildD1HouseData === 'function') ? buildD1HouseData(transitChart) : null;
    const hitsInfo = computeTransitNatalHits(natalChart, transitChart);

    const svgStage = container.querySelector('[data-gw-role="transit-svg-stage"]');
    if (svgStage && transitHouses && typeof renderNorthIndianSvg === 'function') {
      svgStage.innerHTML = renderNorthIndianSvg(transitHouses, true);
    }

    const tightHitsContainer = container.querySelector('[data-gw-role="tight-hits-container"]');
    if (tightHitsContainer) {
      tightHitsContainer.innerHTML = renderTightHitsHtml(hitsInfo);
    }

    const bhavaSiddhiContainer = container.querySelector('[data-gw-role="bhava-siddhi-container"]');
    if (bhavaSiddhiContainer) {
      bhavaSiddhiContainer.innerHTML = renderBhavaSiddhiHtml(natalChart, freshGochar);
    }

    const sadeSatiContainer = container.querySelector('[data-gw-role="sadesati-container"]');
    if (sadeSatiContainer) {
      sadeSatiContainer.innerHTML = renderSadeSatiPillHtml(analysis);
    }
  }

  /**
   * Bind all Circular Rotary Dial events, Mouse Wheel, Click/Drag rotation,
   * and Play/Pause animation loop safely (CSP-compliant, no inline handlers).
   */
  function bindFourWheelEvents(container, opts) {
    if (!container) return null;
    const options = opts || {};

    const prev = containerStateMap.get(container);
    if (prev && typeof prev.destroy === 'function') {
      prev.destroy();
    }

    const internal = {
      state: parseDateTimeState({ date: options.initialDate, time: options.initialTime }),
      step: options.initialStep || '1d',
      playing: Boolean(options.initialPlaying),
      timerId: null,
      busy: false,
      destroyed: false,
      requestSeq: 0,
      drag: null
    };

    const intervalMs = Math.max(250, Number(options.intervalMs || 900));

    function getStepDelta(dir) {
      const found = STEP_OPTIONS.find((s) => s.id === internal.step) || STEP_OPTIONS[2];
      const out = {};
      for (const [k, v] of Object.entries(found.delta)) {
        out[k] = v * dir;
      }
      return out;
    }

    async function emitChange(nextState) {
      if (internal.destroyed) return;
      internal.state = nextState;
      syncDialsInDom(container, nextState, options.natalChart);

      const seq = ++internal.requestSeq;
      const payload = {
        date: nextState.date,
        time: nextState.time,
        step: internal.step,
        playing: internal.playing,
        state: nextState
      };

      try {
        internal.busy = true;
        let freshData = null;
        if (typeof options.onDateTimeChange === 'function') {
          freshData = await options.onDateTimeChange(payload);
        } else if (global.astroAPI && typeof global.astroAPI.getGochar === 'function' && options.chartId) {
          freshData = await global.astroAPI.getGochar({
            chartId: options.chartId,
            date: nextState.date,
            time: nextState.time
          });
          if (typeof options.onGocharLoaded === 'function') {
            options.onGocharLoaded(freshData, payload);
          }
        }
        if (!internal.destroyed && seq === internal.requestSeq && freshData && freshData.transitChart) {
          syncGocharDataInDom(container, freshData, options.natalChart, options.helpers);
        }
      } finally {
        if (seq === internal.requestSeq) {
          internal.busy = false;
        }
      }
    }

    function stopTimer() {
      if (internal.timerId != null) {
        clearInterval(internal.timerId);
        internal.timerId = null;
      }
      internal.playing = false;
    }

    function startTimer() {
      stopTimer();
      internal.playing = true;
      internal.timerId = setInterval(() => {
        if (internal.destroyed || !internal.playing || internal.busy) return;
        const next = stepGocharDateTime(internal.state, getStepDelta(1));
        emitChange(next);
      }, intervalMs);
    }

    function stepWheelByUnit(wheelType, dir, shiftKey) {
      if (wheelType === 'year') return stepGocharDateTime(internal.state, { years: dir });
      if (wheelType === 'month') return stepGocharDateTime(internal.state, { months: dir });
      if (wheelType === 'day') return stepGocharDateTime(internal.state, { days: dir });
      if (wheelType === 'time') return stepGocharDateTime(internal.state, { minutes: dir * (shiftKey ? 60 : 15) });
      return internal.state;
    }

    function handleWheel(ev) {
      const stage = ev.target && ev.target.closest ? ev.target.closest('[data-gw-dial]') : null;
      if (!stage || !container.contains(stage)) return;
      ev.preventDefault();
      const wheelType = stage.getAttribute('data-gw-dial');
      const rawDelta = Math.abs(ev.deltaY) >= Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX;
      if (!rawDelta) return;
      // Scroll up (negative deltaY) => +1 forward; Scroll down (positive deltaY) => -1 backward
      const dir = rawDelta < 0 ? 1 : -1;
      const next = stepWheelByUnit(wheelType, dir, ev.shiftKey);
      emitChange(next);
    }

    function pointerAngleDeg(stage, clientX, clientY) {
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let deg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
      if (deg < 0) deg += 360;
      return { deg, cx, cy };
    }

    function degPerStepFor(wheelType) {
      if (wheelType === 'year') return 6;
      if (wheelType === 'month') return 30;
      if (wheelType === 'day') return 360 / Math.max(28, internal.state.daysInMonth);
      return 3.75; // 15 minutes
    }

    function handlePointerDown(ev) {
      if (ev.button != null && ev.button !== 0) return;
      if (ev.target && ev.target.closest && ev.target.closest('.gw-rim-arrow')) return;
      const stage = ev.target && ev.target.closest ? ev.target.closest('[data-gw-dial]') : null;
      if (!stage || !container.contains(stage)) return;

      const wheelType = stage.getAttribute('data-gw-dial');
      const { deg, cx } = pointerAngleDeg(stage, ev.clientX, ev.clientY);

      internal.drag = {
        stage,
        wheelType,
        startX: ev.clientX,
        startY: ev.clientY,
        cx,
        lastDeg: deg,
        accumDeg: 0,
        moved: false,
        pointerId: ev.pointerId
      };

      stage.classList.add('dragging');
      if (typeof stage.setPointerCapture === 'function' && ev.pointerId != null) {
        try { stage.setPointerCapture(ev.pointerId); } catch (_) {}
      }
    }

    function handlePointerMove(ev) {
      const d = internal.drag;
      if (!d) return;
      const dist = Math.hypot(ev.clientX - d.startX, ev.clientY - d.startY);
      if (dist > 4) d.moved = true;
      if (!d.moved) return;

      const { deg } = pointerAngleDeg(d.stage, ev.clientX, ev.clientY);
      let diff = deg - d.lastDeg;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      d.lastDeg = deg;
      d.accumDeg += diff;

      const degPerStep = degPerStepFor(d.wheelType);
      const steps = d.accumDeg >= 0
        ? Math.floor(d.accumDeg / degPerStep)
        : Math.ceil(d.accumDeg / degPerStep);

      if (steps !== 0) {
        d.accumDeg -= steps * degPerStep;
        const next = stepWheelByUnit(d.wheelType, steps, ev.shiftKey);
        emitChange(next);
      }
    }

    function handlePointerUp(ev) {
      const d = internal.drag;
      if (!d) return;
      d.stage.classList.remove('dragging');
      if (typeof d.stage.releasePointerCapture === 'function' && d.pointerId != null) {
        try { d.stage.releasePointerCapture(d.pointerId); } catch (_) {}
      }
      if (!d.moved) {
        // Click on left arc => -1, right arc => +1
        const dir = ev.clientX < d.cx ? -1 : 1;
        const next = stepWheelByUnit(d.wheelType, dir, ev.shiftKey);
        emitChange(next);
      }
      internal.drag = null;
    }

    function handleKeyDown(ev) {
      const stage = ev.target && ev.target.closest ? ev.target.closest('[data-gw-dial]') : null;
      if (!stage || !container.contains(stage)) return;
      const wheelType = stage.getAttribute('data-gw-dial');
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        emitChange(stepWheelByUnit(wheelType, 1, ev.shiftKey));
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        emitChange(stepWheelByUnit(wheelType, -1, ev.shiftKey));
      }
    }

    function handleClick(ev) {
      const target = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!target || !container.contains(target)) return;

      const deltaSpec = target.getAttribute('data-gw-delta');
      if (deltaSpec) {
        const [unit, rawVal] = deltaSpec.split(':');
        const val = Number(rawVal);
        if (unit && !Number.isNaN(val)) {
          const next = stepGocharDateTime(internal.state, { [unit]: val });
          emitChange(next);
        }
        return;
      }

      const setSpec = target.getAttribute('data-gw-set');
      if (setSpec) {
        const idx = setSpec.indexOf(':');
        const key = setSpec.slice(0, idx);
        const val = setSpec.slice(idx + 1);
        let deltaObj = {};
        if (key === 'year') deltaObj = { setYear: Number(val) };
        else if (key === 'month') deltaObj = { setMonth: Number(val) };
        else if (key === 'day') deltaObj = { setDay: Number(val) };
        else if (key === 'time') {
          const [hh, mm] = val.split(':').map(Number);
          deltaObj = { setHour: hh, setMinute: mm || 0, setSecond: 0 };
        }
        const next = stepGocharDateTime(internal.state, deltaObj);
        emitChange(next);
        return;
      }

      const stepSize = target.getAttribute('data-gw-step-size');
      if (stepSize && STEP_OPTIONS.some((s) => s.id === stepSize)) {
        internal.step = stepSize;
        container.querySelectorAll('[data-gw-step-size]').forEach((btn) => {
          btn.classList.toggle('active', btn.getAttribute('data-gw-step-size') === stepSize);
        });
        if (typeof options.onStepChange === 'function') {
          options.onStepChange(stepSize);
        }
        return;
      }

      const action = target.getAttribute('data-gw-action');
      if (action === 'now') {
        stopTimer();
        emitChange(getNowDateTimeState());
      } else if (action === 'step-forward') {
        emitChange(stepGocharDateTime(internal.state, getStepDelta(1)));
      } else if (action === 'step-back') {
        emitChange(stepGocharDateTime(internal.state, getStepDelta(-1)));
      } else if (action === 'toggle-play') {
        if (internal.playing) {
          stopTimer();
          target.classList.remove('gw-btn-kesari');
          target.classList.add('gw-btn-primary');
          target.textContent = '▶ चलाएं (Play)';
        } else {
          startTimer();
          target.classList.remove('gw-btn-primary');
          target.classList.add('gw-btn-kesari');
          target.textContent = '⏸ रोकें (Pause)';
        }
        if (typeof options.onPlayStateChange === 'function') {
          options.onPlayStateChange(internal.playing);
        }
      }
    }

    function handleChange(ev) {
      const el = ev.target;
      if (!el || !el.getAttribute) return;
      const inputType = el.getAttribute('data-gw-input');
      if (!inputType) return;
      const num = Number(el.value);
      if (Number.isNaN(num)) return;

      let deltaObj = {};
      if (inputType === 'year') deltaObj = { setYear: num };
      else if (inputType === 'month') deltaObj = { setMonth: num };
      else if (inputType === 'day') deltaObj = { setDay: num };
      else if (inputType === 'hour') deltaObj = { setHour: num };
      else if (inputType === 'minute') deltaObj = { setMinute: num };

      const next = stepGocharDateTime(internal.state, deltaObj);
      emitChange(next);
    }

    container.addEventListener('click', handleClick);
    container.addEventListener('change', handleChange);
    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('pointerdown', handlePointerDown);
    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerup', handlePointerUp);
    container.addEventListener('pointercancel', handlePointerUp);
    container.addEventListener('keydown', handleKeyDown);

    if (internal.playing) {
      startTimer();
    }

    const controller = {
      getState: () => ({ ...internal.state, step: internal.step, playing: internal.playing }),
      setDateTime: (date, time) => emitChange(parseDateTimeState({ date, time })),
      play: startTimer,
      pause: stopTimer,
      destroy: () => {
        internal.destroyed = true;
        stopTimer();
        container.removeEventListener('click', handleClick);
        container.removeEventListener('change', handleChange);
        container.removeEventListener('wheel', handleWheel);
        container.removeEventListener('pointerdown', handlePointerDown);
        container.removeEventListener('pointermove', handlePointerMove);
        container.removeEventListener('pointerup', handlePointerUp);
        container.removeEventListener('pointercancel', handlePointerUp);
        container.removeEventListener('keydown', handleKeyDown);
      }
    };

    containerStateMap.set(container, controller);
    return controller;
  }

  const api = {
    MIN_YEAR,
    MAX_YEAR,
    MONTHS_META,
    STEP_OPTIONS,
    isLeapYear,
    daysInMonth,
    parseDateTimeState,
    stepGocharDateTime,
    findActiveDashaOnDate,
    computeTransitNatalHits,
    renderFourWheelGocharView,
    renderMiniRotaryGochar,
    bindFourWheelEvents
  };

  global.GocharWheelsView = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
