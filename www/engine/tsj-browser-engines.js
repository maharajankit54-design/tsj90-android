/* Tekri Sarkar Jyotish (TSJ 9.0) — Browser/Android Bundled Vedic Engines (100% Offline, Pure JS) */
(function (root) {
  'use strict';

  /* 100% Offline Pure-JS Astronomical Ephemeris (Meeus / Keplerian + ELP2000 Moon + Lahiri/Citra/KP/Raman Ayanamsa) */
  function __createOfflineSwissEphShim() {
    var D2R = Math.PI / 180;
    var R2D = 180 / Math.PI;
    function n360(x) { return ((x % 360) + 360) % 360; }
    function sinD(x) { return Math.sin(x * D2R); }
    function cosD(x) { return Math.cos(x * D2R); }
    function tanD(x) { return Math.tan(x * D2R); }
    function atan2D(y, x) { return Math.atan2(y, x) * R2D; }

    var activeSidMode = 27;

    function julday(y, m, d, hour) {
      var hr = Number(hour) || 0;
      if (m <= 2) { y -= 1; m += 12; }
      var A = Math.floor(y / 100);
      var B = 2 - A + Math.floor(A / 4);
      return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + (hr / 24) + B - 1524.5;
    }

    function getAyanamsa(jd) {
      var T = (jd - 2451545.0) / 36525.0;
      // Lahiri (Chitrapaksha) baseline at J2000.0 = 23.854722 deg + 50.290966"/yr precession
      var lahiri = 23.854722 + (50.290966 / 3600) * (T * 100) + (0.000111 / 3600) * (T * 100) * (T * 100);
      if (activeSidMode === 27) return lahiri + 0.0012; // True Citra
      if (activeSidMode === 1) return lahiri;           // Lahiri
      if (activeSidMode === 3) return lahiri - 1.446;   // Raman
      if (activeSidMode === 5) return lahiri - 0.102;   // KP
      if (activeSidMode === 7) return lahiri - 1.40;    // Yukteshwar
      if (activeSidMode === 0) return lahiri + 0.883;   // Fagan-Bradley
      return lahiri;
    }

    function sunGeo(jd) {
      var d = jd - 2451545.0;
      var T = d / 36525.0;
      var L0 = n360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
      var M = n360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
      var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sinD(M)
            + (0.019993 - 0.000101 * T) * sinD(2 * M)
            + 0.000289 * sinD(3 * M);
      var trueLon = n360(L0 + C);
      var omega = 125.04 - 1934.136 * T;
      var appLon = n360(trueLon - 0.00569 - 0.00478 * sinD(omega));
      var R = 1.00014 - 0.01671 * cosD(M) - 0.00014 * cosD(2 * M);
      return { lon: appLon, lat: 0, dist: R };
    }

    function moonGeo(jd) {
      var T = (jd - 2451545.0) / 36525.0;
      var Lp = n360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
      var D = n360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T);
      var M = n360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T);
      var Mp = n360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T);
      var F = n360(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T);
      var dL = 6.288774 * sinD(Mp)
             + 1.274027 * sinD(2 * D - Mp)
             + 0.658314 * sinD(2 * D)
             + 0.213618 * sinD(2 * Mp)
             - 0.185116 * sinD(M)
             - 0.114332 * sinD(2 * F)
             + 0.058793 * sinD(2 * D - 2 * Mp)
             + 0.057066 * sinD(2 * D - M - Mp)
             + 0.053322 * sinD(2 * D + Mp)
             + 0.045758 * sinD(2 * D - M)
             - 0.040923 * sinD(M - Mp)
             - 0.034720 * sinD(D)
             - 0.030383 * sinD(M + Mp)
             + 0.015327 * sinD(2 * D - 2 * F)
             - 0.012528 * sinD(Mp + 2 * F)
             + 0.010980 * sinD(Mp - 2 * F);
      var lat = 5.128122 * sinD(F) + 0.280602 * sinD(Mp + F) + 0.277693 * sinD(Mp - F) + 0.173237 * sinD(2 * D - F);
      return { lon: n360(Lp + dL), lat: lat, dist: 0.00257 };
    }

    // J2000 mean Keplerian orbital elements for Mercury, Venus, Earth, Mars, Jupiter, Saturn
    var ORBITS = {
      earth:   { a: 1.00000261, e: 0.01671123, I: 0.00005,   L0: 100.46457166, dL: 35999.37244981, wbar: 102.93768193, dw: 0.32327364, O: 0.0, dO: 0.0 },
      mercury: { a: 0.38709927, e: 0.20563593, I: 7.004979,  L0: 252.25032350, dL: 149472.67411175, wbar: 77.45779628, dw: 0.16047689, O: 48.33076593, dO: -0.12534081 },
      venus:   { a: 0.72333566, e: 0.00677672, I: 3.394676,  L0: 181.97909950, dL: 58517.81538729, wbar: 131.60246718, dw: 0.00268329, O: 76.67984255, dO: -0.27769418 },
      mars:    { a: 1.52371034, e: 0.09339410, I: 1.849691,  L0: -4.55343205,  dL: 19140.30268499, wbar: -23.94362959, dw: 0.44441088, O: 49.55953891, dO: -0.29257343 },
      jupiter: { a: 5.20288700, e: 0.04838624, I: 1.304397,  L0: 34.39644051,  dL: 3034.74612775, wbar: 14.72847983, dw: 0.21252668, O: 100.47390909, dO: 0.20469106 },
      saturn:  { a: 9.53667594, e: 0.05386179, I: 2.485992,  L0: 49.95424423,  dL: 1222.49362201, wbar: 92.59887831, dw: -0.41897216, O: 113.66242448, dO: -0.28867794 }
    };

    function helioXYZ(key, T) {
      var o = ORBITS[key];
      var L = n360(o.L0 + o.dL * T);
      var wbar = n360(o.wbar + o.dw * T);
      var O = n360(o.O + o.dO * T);
      var w = n360(wbar - O);
      var M = n360(L - wbar);
      var Mr = M * D2R;
      var E = Mr + o.e * Math.sin(Mr);
      for (var k = 0; k < 5; k++) {
        E = E - (E - o.e * Math.sin(E) - Mr) / (1 - o.e * Math.cos(E));
      }
      var xp = o.a * (Math.cos(E) - o.e);
      var yp = o.a * Math.sqrt(1 - o.e * o.e) * Math.sin(E);
      var cw = cosD(w), sw = sinD(w), cO = cosD(O), sO = sinD(O), cI = cosD(o.I), sI = sinD(o.I);
      var x = (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp;
      var y = (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp;
      var z = (sw * sI) * xp + (cw * sI) * yp;
      return { x: x, y: y, z: z };
    }

    function planetGeo(key, jd) {
      var T = (jd - 2451545.0) / 36525.0;
      var p = helioXYZ(key, T);
      var e = helioXYZ('earth', T);
      var gx = p.x - e.x, gy = p.y - e.y, gz = p.z - e.z;
      var dist = Math.sqrt(gx * gx + gy * gy + gz * gz);
      var lon = n360(atan2D(gy, gx));
      var lat = atan2D(gz, Math.sqrt(gx * gx + gy * gy));
      return { lon: lon, lat: lat, dist: dist };
    }

    function nodeGeo(jd, isTrue) {
      var T = (jd - 2451545.0) / 36525.0;
      var meanNode = n360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
      if (!isTrue) return { lon: meanNode, lat: 0, dist: 0.00257 };
      var D = n360(297.8501921 + 445267.1114034 * T);
      var M = n360(357.5291092 + 35999.0502909 * T);
      var Mp = n360(134.9633964 + 477198.8675055 * T);
      var corr = -1.4979 * sinD(2 * (D - meanNode)) - 0.1500 * sinD(M) - 0.1226 * sinD(2 * D) + 0.1176 * sinD(2 * (meanNode - Mp));
      return { lon: n360(meanNode + corr), lat: 0, dist: 0.00257 };
    }

    function calcRaw(jd, id) {
      if (id === 0) return sunGeo(jd);
      if (id === 1) return moonGeo(jd);
      if (id === 2) return planetGeo('mercury', jd);
      if (id === 3) return planetGeo('venus', jd);
      if (id === 4) return planetGeo('mars', jd);
      if (id === 5) return planetGeo('jupiter', jd);
      if (id === 6) return planetGeo('saturn', jd);
      if (id === 10) return nodeGeo(jd, false);
      if (id === 11) return nodeGeo(jd, true);
      return sunGeo(jd);
    }

    function calcUt(jd, id, flags) {
      var p1 = calcRaw(jd, id);
      var dt = 1 / 24;
      var p2 = calcRaw(jd + dt, id);
      var dLon = p2.lon - p1.lon;
      if (dLon > 180) dLon -= 360;
      if (dLon < -180) dLon += 360;
      var speed = dLon / dt;
      var isSidereal = Boolean(flags & 65536);
      var ayan = isSidereal ? getAyanamsa(jd) : 0;
      return [n360(p1.lon - ayan), p1.lat, p1.dist, speed, 0, 0];
    }

    function houses(jd, lat, lon) {
      var T = (jd - 2451545.0) / 36525.0;
      var gmst = n360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T);
      var ramc = n360(gmst + lon);
      var eps = 23.4392911 - 0.013004167 * T;
      var asc = n360(atan2D(cosD(ramc), -(sinD(ramc) * cosD(eps) + tanD(lat) * sinD(eps))));
      var mc = n360(atan2D(sinD(ramc), cosD(ramc) * cosD(eps)));
      var cusps = [0];
      for (var h = 1; h <= 12; h++) cusps.push(n360(asc + (h - 1) * 30));
      return { cusps: cusps, ascmc: [asc, mc, asc, mc, 0, 0, 0, 0], ascendant: asc };
    }

    return {
      SE_SUN: 0, SE_MOON: 1, SE_MERCURY: 2, SE_VENUS: 3, SE_MARS: 4, SE_JUPITER: 5, SE_SATURN: 6,
      SE_MEAN_NODE: 10, SE_TRUE_NODE: 11,
      SEFLG_SWIEPH: 2, SEFLG_SPEED: 256, SEFLG_SIDEREAL: 65536,
      SE_SIDM_FAGAN_BRADLEY: 0, SE_SIDM_LAHIRI: 1, SE_SIDM_RAMAN: 3, SE_SIDM_KRISHNAMURTI: 5, SE_SIDM_YUKTESHWAR: 7, SE_SIDM_TRUE_CITRA: 27,
      initSwissEph: async function () { return true; },
      close: function () {},
      julday: julday,
      set_sid_mode: function (mode) { activeSidMode = mode; },
      get_ayanamsa_ut: getAyanamsa,
      calc_ut: calcUt,
      houses: houses
    };
  }

  var _factories = {};
  var _cache = {};
  _cache['./vivah-muhurat-2083-2084.json'] = { exports: {
  "dataset_title": "विवाह मुहूर्त एवं त्रिबल गोचर डेटाबेस — विक्रम संवत् 2083 (2026-27) एवं आगामी संवत् 2084 (2027)",
  "source_panchang": "निर्णय सागर पंचांग कार्यालय, नीमच (म.प्र.) — पृष्ठ 18 से 22",
  "vikram_samvat_range": "2083-2084",
  "gregorian_range": "2026-04-20 to 2027-07-12",
  "total_muhurats": 104,
  "category_counts": {
    "sarvadeshiya_2083": 45,
    "katyayanokta_4_nakshatra_2083": 12,
    "vishesh_sampradaya_sambhagiya_2083": 20,
    "sanketik_sarvadeshiya_2084": 27
  },
  "total_amany_doshyukt_dates_2083": 76,
  "app_usage_note": "प्रत्येक मुहूर्त में date_iso, नक्षत्र, रेखा, और चंद्र/सूर्य/गुरु गोचर (rashi_num 1-12 सहित) संरचित है ताकि ऐप वर-वधू की जन्मराशि से चंद्रबल, सूर्यबल और गुरुबल तुरंत गणना कर सके।",
  "rashi_lookup": [
    {
      "num": 1,
      "hi": "मेष",
      "en": "Aries"
    },
    {
      "num": 2,
      "hi": "वृषभ",
      "en": "Taurus"
    },
    {
      "num": 3,
      "hi": "मिथुन",
      "en": "Gemini"
    },
    {
      "num": 4,
      "hi": "कर्क",
      "en": "Cancer"
    },
    {
      "num": 5,
      "hi": "सिंह",
      "en": "Leo"
    },
    {
      "num": 6,
      "hi": "कन्या",
      "en": "Virgo"
    },
    {
      "num": 7,
      "hi": "तुला",
      "en": "Libra"
    },
    {
      "num": 8,
      "hi": "वृश्चिक",
      "en": "Scorpio"
    },
    {
      "num": 9,
      "hi": "धनु",
      "en": "Sagittarius"
    },
    {
      "num": 10,
      "hi": "मकर",
      "en": "Capricorn"
    },
    {
      "num": 11,
      "hi": "कुम्भ",
      "en": "Aquarius"
    },
    {
      "num": 12,
      "hi": "मीन",
      "en": "Pisces"
    }
  ],
  "varjit_kalansh_2083": [
    {
      "id": "VK_01",
      "name_hi": "मीन संक्रांति मल मास",
      "start_iso": "2026-03-14",
      "end_iso": "2026-04-14",
      "detail_hi": "सं. 2082 चैत्र कृष्ण पक्ष 10 शनिवार से सं. 2083 वैशाख कृष्ण पक्ष 12 मंगलवार पर्यंत।"
    },
    {
      "id": "VK_02",
      "name_hi": "अधिक मास (पुरुषोत्तम मास)",
      "start_iso": "2026-05-17",
      "end_iso": "2026-06-15",
      "detail_hi": "सं. 2083 प्रथम ज्येष्ठ शुक्ल पक्ष 1 रविवार से द्वितीय ज्येष्ठ कृष्ण पक्ष 30 सोमवार पर्यंत।"
    },
    {
      "id": "VK_03",
      "name_hi": "गुरु अस्त-उदय",
      "start_iso": "2026-07-16",
      "end_iso": "2026-08-08",
      "detail_hi": "आषाढ शुक्ल पक्ष 2 गुरुवार (16.07.2026) से श्रावण कृष्ण पक्ष 10 शनिवार (08.08.2026) को गुरु तारा उदित।"
    },
    {
      "id": "VK_04",
      "name_hi": "श्री हरि देवशयन कालांश",
      "start_iso": "2026-07-25",
      "end_iso": "2026-11-20",
      "detail_hi": "आषाढ शुक्ल पक्ष 11 शनिवार से कार्तिक शुक्ल पक्ष 10 शुक्रवार पर्यंत देवशयन।"
    },
    {
      "id": "VK_05",
      "name_hi": "महालया श्राद्ध पक्ष",
      "start_iso": "2026-09-26",
      "end_iso": "2026-10-10",
      "detail_hi": "भाद्रपद शुक्ल पक्ष 15 शनिवार से आश्विन कृष्ण पक्ष 30 शनिवार पर्यंत पितृ पक्ष।"
    },
    {
      "id": "VK_06",
      "name_hi": "शुक्र अस्त-उदय",
      "start_iso": "2026-10-14",
      "end_iso": "2026-10-31",
      "detail_hi": "आश्विन शुक्ल पक्ष 4 बुधवार (14.10.2026) से अस्त, कार्तिक कृष्ण पक्ष 6 शनिवार (31.10.2026) को शुक्रतारा उदित।"
    },
    {
      "id": "VK_07",
      "name_hi": "धनु संक्रांति मल मास",
      "start_iso": "2026-12-16",
      "end_iso": "2027-01-14",
      "detail_hi": "मार्गशीर्ष शुक्ल पक्ष 7 बुधवार से पौष शुक्ल पक्ष 6 गुरुवार पर्यंत कुमुहूर्त सूचक मलमास।"
    },
    {
      "id": "VK_08",
      "name_hi": "होलाष्टक",
      "start_iso": "2027-03-16",
      "end_iso": "2027-03-21",
      "detail_hi": "फाल्गुन शुक्ल पक्ष 8 मंगलवार से फाल्गुन शुक्ल पक्ष 14 रविवार पर्यंत विवाह आदि शुभ मांगलिक कार्य वर्जित।"
    },
    {
      "id": "VK_09",
      "name_hi": "आगामी मीन संक्रांति मल मास",
      "start_iso": "2027-03-15",
      "end_iso": "2027-04-14",
      "detail_hi": "फाल्गुन शुक्ल पक्ष 7 सोमवार से संवत् 2084 चैत्र शुक्ल पक्ष 8 बुधवार पर्यंत।"
    }
  ],
  "special_rules": {
    "godhuli_lagna_rule_hi": "गोरज गोधूलिक वेला के विवाह लग्न सर्वदा सूर्यास्त समय से 12 मिनट पूर्व तथा 12 मिनट उपरांत तक मान्य हैं (गुरुवार को सूर्यास्त पर व शनिवार को सूर्यसाक्षी मध्य पाणिग्रहण शुभ)। विवाह विषयक अन्य पूजा कर्म 1 घंटे पूर्व पूर्ण कर लेने चाहिए।",
    "singhastha_guru_niyam_hi": "संवत् 2083 में 31.10.2026 से 24.01.2027 तक सिंह राशि गत गुरु अतिचार है। गोदावरी से दक्षिण तथा गंगा से उत्तर क्षेत्रों में केवल सिंह गुरु-सिंह नवांश त्यागकर विवाह मान्य; गुजरात, उड़ीसा, बंगाल आदि में संपूर्ण सिंहस्थ गुरु वर्ज्य; राजस्थान-मध्यप्रदेश आदि में अंश/देशभेद परिहार व अत्यावश्यकता में गुरु जप-हवन-दान व गणेश-नवग्रह शांति से परिहार वचन मान्य।",
    "sanketik_2084_note_hi": "संवत् 2084 के मुहूर्तों में 19.04.2027 से 09.05.2027 तक सूर्य मेष में, 18.05.2027 से 12.06.2027 तक सूर्य वृषभ में, 18.06.2027 से 12.07.2027 तक सूर्य मिथुन में तथा 19.04.2027 से 19.06.2027 तक गुरु कर्क में और 27.06.2027 से 12.07.2027 तक गुरु सिंह राशि में हैं। 6 रेखा वाले मुहूर्त संवत् 2084 के पंचांग में अलग से आएँगे।"
  },
  "muhurats": [
    {
      "id": "VM_2083_001",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-04-20",
      "date_display": "20.04.2026",
      "year": 2026,
      "month": 4,
      "day": 20,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल 3",
      "nakshatra_hi": "रोहिणी",
      "nakshatra_en": "Rohini",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ प्रातः 7।35 से 9।31 च. 1 परिहार: लग्न 3 मिथुन दिवा 9।31 से 11।45 मं. 10 पू. लग्न 4 कर्क दिवा 11।45 से 12।44 दिवा 12।44 या. तिथि क्षये चांवल अनुदानतः परिहारे।",
      "source_page": 18
    },
    {
      "id": "VM_2083_002",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-04-20",
      "date_display": "20.04.2026",
      "year": 2026,
      "month": 4,
      "day": 20,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल 3",
      "nakshatra_hi": "रोहिणी",
      "nakshatra_en": "Rohini",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||ऽचौ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क दिवा 12।44 से 14।03 दिवा 12।44 उ. तिथि क्षये चांवल अनुदानतः परिहारे।",
      "source_page": 18
    },
    {
      "id": "VM_2083_003",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-04-21",
      "date_display": "21.04.2026",
      "year": 2026,
      "month": 4,
      "day": 21,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल 5",
      "nakshatra_hi": "मृगशिरा",
      "nakshatra_en": "Mrigashira",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽरा||||ऽचौ।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ प्रातः 7।31 से 9।27 च. 1 परिहार: लग्न 3 मिथुन दिवा 9।27 से 11।41 मं. 10 पू. लग्न 4 कर्क दिवा 11।41 से 12।32 दिवा 12।32 या.",
      "source_page": 18
    },
    {
      "id": "VM_2083_004",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-04-21",
      "date_display": "21.04.2026",
      "year": 2026,
      "month": 4,
      "day": 21,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल 5",
      "nakshatra_hi": "मृगशिरा",
      "nakshatra_en": "Mrigashira",
      "rekha": 6,
      "latta_dosh_rekha_raw": "ऽरा||||ऽचौऽऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृ/मि.",
          "rashi_hi": [
            "वृषभ",
            "मिथुन"
          ],
          "rashi_en": [
            "Taurus",
            "Gemini"
          ],
          "rashi_num": [
            2,
            3
          ],
          "is_transition": true
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क दिवा 12।32 से 1।18 दिन 12।32 उ. 1।18 या.",
      "source_page": 18
    },
    {
      "id": "VM_2083_005",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-04-21",
      "date_display": "21.04.2026",
      "year": 2026,
      "month": 4,
      "day": 21,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल 5",
      "nakshatra_hi": "मृगशिरा",
      "nakshatra_en": "Mrigashira",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽरा||||||ऽऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क दिवा 1।18 से 1।58 दिवा 1।18 उ.",
      "source_page": 18
    },
    {
      "id": "VM_2083_006",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-04-26",
      "date_display": "26.04.2026",
      "year": 2026,
      "month": 4,
      "day": 26,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल 10",
      "nakshatra_hi": "मघा",
      "nakshatra_en": "Magha",
      "rekha": 7,
      "latta_dosh_rekha_raw": "|ऽऽके।।ऽअ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ प्रातः 7।10 से 9।07 लग्न 3 मिथुन दिवा 9।07 से 11।20 मं. 10 पू. लग्न 4 कर्क दिवा 11।20 से 1।38 केतु युति परिहारः गणितेन क्रान्तिसाम्याऽभावः",
      "source_page": 18
    },
    {
      "id": "VM_2083_007",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-05-05",
      "date_display": "05.05.2026",
      "year": 2026,
      "month": 5,
      "day": 5,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "प्र. ज्येष्ठ कृष्ण 4",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||ऽगु|||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 10 मकर रात्रि 12।10 से 1।54 गुरु पाद वेधाऽभावः",
      "source_page": 19
    },
    {
      "id": "VM_2083_008",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-05-06",
      "date_display": "06.05.2026",
      "year": 2026,
      "month": 5,
      "day": 6,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "प्र. ज्येष्ठ कृष्ण 4",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||ऽगु|||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन दिवा 8।26 से 10।40 चं. 7. पू. गुरु पाद वेधाऽभावः",
      "source_page": 19
    },
    {
      "id": "VM_2083_009",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-05-07",
      "date_display": "07.05.2026",
      "year": 2026,
      "month": 5,
      "day": 7,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "प्र. ज्येष्ठ कृष्ण 5",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 6,
      "latta_dosh_rekha_raw": "ऽचंऽ||ऽ|||ऽ",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 10 मकर रात्रि 12।02 से 1।26. रात्रि 1।26 या. दग्धा परिहारः",
      "source_page": 19
    },
    {
      "id": "VM_2083_010",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-05-08",
      "date_display": "08.05.2026",
      "year": 2026,
      "month": 5,
      "day": 8,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "प्र. ज्येष्ठ कृष्ण 6",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 6,
      "latta_dosh_rekha_raw": "ऽचंऽ||ऽ|||ऽ",
      "gochar": {
        "chandra": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ प्रातः 6।22 से 8।19 लग्न 4 कर्क दिवा 10।32 से 12।22 चं. 7 पू. दिवा 12।22 या.",
      "source_page": 19
    },
    {
      "id": "VM_2083_011",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-06-19",
      "date_display": "19.06.2026",
      "year": 2026,
      "month": 6,
      "day": 19,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "द्वि. ज्येष्ठ शुक्ल 5",
      "nakshatra_hi": "मघा",
      "nakshatra_en": "Magha",
      "rekha": 7,
      "latta_dosh_rekha_raw": "|ऽऽके।।ऽरा||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ रात्रि 3।35 से 5।31 शु. 3 पू. केतु युति परिहारः",
      "source_page": 19
    },
    {
      "id": "VM_2083_012",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-06-20",
      "date_display": "20.06.2026",
      "year": 2026,
      "month": 6,
      "day": 20,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "द्वि. ज्येष्ठ शुक्ल 6",
      "nakshatra_hi": "मघा",
      "nakshatra_en": "Magha",
      "rekha": 7,
      "latta_dosh_rekha_raw": "|ऽऽके।।ऽरा||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क दिवा 7।45 से 9।26 दिवा 9।26 या. केतु युति परिहारः भान्तमपि",
      "source_page": 19
    },
    {
      "id": "VM_2083_013",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-06-23",
      "date_display": "23.06.2026",
      "year": 2026,
      "month": 6,
      "day": 23,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "द्वि. ज्येष्ठ शुक्ल 9",
      "nakshatra_hi": "हस्त",
      "nakshatra_en": "Hasta",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽगु||||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क प्रातः 7।33 से 9।51",
      "source_page": 19
    },
    {
      "id": "VM_2083_014",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-06-26",
      "date_display": "26.06.2026",
      "year": 2026,
      "month": 6,
      "day": 26,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "द्वि. ज्येष्ठ शुक्ल 12",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": 6,
      "latta_dosh_rekha_raw": "ऽसूऽ||ऽऽ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष रात्रि 1।29 से 3।07 चन्द्र 8 परिहारः श. 12 पू. रात्रि 1।28 उ.",
      "source_page": 19
    },
    {
      "id": "VM_2083_015",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-06-27",
      "date_display": "27.06.2026",
      "year": 2026,
      "month": 6,
      "day": 27,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "द्वि. ज्येष्ठ शुक्ल 13",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": 6,
      "latta_dosh_rekha_raw": "ऽसूऽ||ऽऽ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क प्रातः 7।17 से 9।35",
      "source_page": 19
    },
    {
      "id": "VM_2083_016",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-06-28",
      "date_display": "28.06.2026",
      "year": 2026,
      "month": 6,
      "day": 28,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "द्वि. ज्येष्ठ शुक्ल 14",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 7,
      "latta_dosh_rekha_raw": "|||ऽबु।ऽरा।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष रात्रि 1।21 से 2।59 श. 12 पू. बुध पाद वेधाऽभावः गणितेन क्रान्तिसाम्याऽभावः",
      "source_page": 19
    },
    {
      "id": "VM_2083_017",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-07-06",
      "date_display": "06.07.2026",
      "year": 2026,
      "month": 7,
      "day": 6,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "आषाढ कृष्ण 6",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽचं।||ऽअ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष रात्रि 1।42 से 2।27 श. 12 पू. रात्रि 1।42 उ.",
      "source_page": 19
    },
    {
      "id": "VM_2083_018",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-07-07",
      "date_display": "07.07.2026",
      "year": 2026,
      "month": 7,
      "day": 7,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "आषाढ कृष्ण 7",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽचं।||ऽअ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क प्रातः 6।37 से 8।55",
      "source_page": 19
    },
    {
      "id": "VM_2083_019",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-11-21",
      "date_display": "21.11.2026",
      "year": 2026,
      "month": 11,
      "day": 21,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "कार्तिक शुक्ल 12",
      "nakshatra_hi": "रेवती",
      "nakshatra_en": "Revati",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||ऽरा||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 9 धनु दिवा 9।01 से 11।04",
      "source_page": 19
    },
    {
      "id": "VM_2083_020",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-11-21",
      "date_display": "21.11.2026",
      "year": 2026,
      "month": 11,
      "day": 21,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "कार्तिक शुक्ल 12",
      "nakshatra_hi": "रेवती",
      "nakshatra_en": "Revati",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि, लग्न 3 मिथुन रात्रि 7।21 से 9।34 लग्न 4 कर्क रात्रि 9।34 से 11।52",
      "source_page": 19
    },
    {
      "id": "VM_2083_021",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-11-24",
      "date_display": "24.11.2026",
      "year": 2026,
      "month": 11,
      "day": 24,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "कार्तिक शुक्ल 15",
      "nakshatra_hi": "रोहिणी",
      "nakshatra_en": "Rohini",
      "rekha": 6,
      "latta_dosh_rekha_raw": "ऽरा।।।ऽऽरो।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क रात्रि 11।25 से 11।40",
      "source_page": 19
    },
    {
      "id": "VM_2083_022",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-11-25",
      "date_display": "25.11.2026",
      "year": 2026,
      "month": 11,
      "day": 25,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष कृष्ण 1",
      "nakshatra_hi": "रोहिणी",
      "nakshatra_en": "Rohini",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽरा।।|ऽ||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन रात्रि 7।05 से 8।36 भान्तमपि रात्रि 8।36 या.",
      "source_page": 19
    },
    {
      "id": "VM_2083_023",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-11-25",
      "date_display": "25.11.2026",
      "year": 2026,
      "month": 11,
      "day": 25,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष कृष्ण 1",
      "nakshatra_hi": "मृगशिरा",
      "nakshatra_en": "Mrigashira",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन रात्रि 8।36 से 9।18 भान्तमपि रात्रि 8।36 उ. लग्न 4 कर्क रात्रि 9।18 से 11।36",
      "source_page": 19
    },
    {
      "id": "VM_2083_024",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-11-26",
      "date_display": "26.11.2026",
      "year": 2026,
      "month": 11,
      "day": 26,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष कृष्ण 2",
      "nakshatra_hi": "मृगशिरा",
      "nakshatra_en": "Mrigashira",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 9 धनु दिवा 8।41 से 10।45 चं. 7 पू.",
      "source_page": 19
    },
    {
      "id": "VM_2083_025",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-12-02",
      "date_display": "02.12.2026",
      "year": 2026,
      "month": 12,
      "day": 2,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष कृष्ण 9",
      "nakshatra_hi": "उत्तराफाल्गुनी",
      "nakshatra_en": "Uttara Phalguni",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽमं।||ऽचौ।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 9 धनु दिवा 8।55 से 10।22 दिवा 8।55 उ.",
      "source_page": 19
    },
    {
      "id": "VM_2083_026",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-12-02",
      "date_display": "02.12.2026",
      "year": 2026,
      "month": 12,
      "day": 2,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष कृष्ण 9",
      "nakshatra_hi": "उत्तराफाल्गुनी",
      "nakshatra_en": "Uttara Phalguni",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽमं||||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन रात्रि 6।38 से 8।51 लग्न 4 कर्क रात्रि 8।51 से 11।09 तिथ्यंतमपि रात्रि 10।53 उ. दग्धा परिहारः",
      "source_page": 19
    },
    {
      "id": "VM_2083_027",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-12-03",
      "date_display": "03.12.2026",
      "year": 2026,
      "month": 12,
      "day": 3,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष कृष्ण 10",
      "nakshatra_hi": "उत्तराफाल्गुनी",
      "nakshatra_en": "Uttara Phalguni",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽमं||||||ऽ|ऽ",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 9 धनु दिवा 8।14 से 9।24 दिवा 9।24 या. भान्तमपि दग्धा परिहारः",
      "source_page": 19
    },
    {
      "id": "VM_2083_028",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-12-11",
      "date_display": "11.12.2026",
      "year": 2026,
      "month": 12,
      "day": 11,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष शुक्ल 2",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला रात्रि 3।05 से 5।22 रा. 4 पू. रात्रि 3।04 उ.",
      "source_page": 19
    },
    {
      "id": "VM_2083_029",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2026-12-12",
      "date_display": "12.12.2026",
      "year": 2026,
      "month": 12,
      "day": 12,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष शुक्ल 3",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||ऽरो||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला रात्रि 3।01 से 3।28 रा. 4 पू. रात्रि 3।28 या.",
      "source_page": 19
    },
    {
      "id": "VM_2083_030",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-01-25",
      "date_display": "25.01.2027",
      "year": 2027,
      "month": 1,
      "day": 25,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "माघ कृष्ण 3",
      "nakshatra_hi": "उत्तराफाल्गुनी",
      "nakshatra_en": "Uttara Phalguni",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||||ऽअ|ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला रात्रि 1।03 से 2।26 रा. 4 पू. रात्रि 1।03 उ. लग्न 8 वृश्चिक रात्रि 2।26 से 4।42 मं. 10 पू. तिथि क्षये चांवल अनुदानतः परिहारः",
      "source_page": 20
    },
    {
      "id": "VM_2083_031",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-01-31",
      "date_display": "31.01.2027",
      "year": 2027,
      "month": 1,
      "day": 31,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "माघ कृष्ण 10",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽबु||||ऽरो।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला रात्रि 11।45 से 2।03 रा. 4 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_032",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-02-02",
      "date_display": "02.02.2027",
      "year": 2027,
      "month": 2,
      "day": 2,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "माघ कृष्ण 11",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 7,
      "latta_dosh_rekha_raw": "||ऽशु||||ऽ|ऽ",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष दिवा 11।01 से 12।39 श. 12 पू. दग्धा परिहारः तिथ्यंतमपि",
      "source_page": 20
    },
    {
      "id": "VM_2083_033",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-02-10",
      "date_display": "10.02.2027",
      "year": 2027,
      "month": 2,
      "day": 10,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "माघ शुक्ल 4",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||ऽरो||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष दिवा 10।30 से 12।07 दिवा 11।09 या. रोगपंचकः, श. 12 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_034",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-02-15",
      "date_display": "15.02.2027",
      "year": 2027,
      "month": 2,
      "day": 15,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "माघ शुक्ल 9",
      "nakshatra_hi": "रोहिणी",
      "nakshatra_en": "Rohini",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽरा||||ऽअ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष दिवा 10।09 से 11।47 श. 12 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_035",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-02-16",
      "date_display": "16.02.2027",
      "year": 2027,
      "month": 2,
      "day": 16,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "माघ शुक्ल 10",
      "nakshatra_hi": "मृगशिरा",
      "nakshatra_en": "Mrigashira",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|ऽ|||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृ/मि.",
          "rashi_hi": [
            "वृषभ",
            "मिथुन"
          ],
          "rashi_en": [
            "Taurus",
            "Gemini"
          ],
          "rashi_num": [
            2,
            3
          ],
          "is_transition": true
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष दिवा 10।05 से 11।43 श. 12 पू. लग्न गोधूलि लग्न 7 तुला रात्रि 10।42 से 12।59 रा. 4 शु. 3 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_036",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-02-20",
      "date_display": "20.02.2027",
      "year": 2027,
      "month": 2,
      "day": 20,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "माघ शुक्ल 14",
      "nakshatra_hi": "मघा",
      "nakshatra_en": "Magha",
      "rekha": 7,
      "latta_dosh_rekha_raw": "||ऽमं।|ऽ|ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि सायं 6।25 उ. लग्न 7 तुला रात्रि 10।25 से 12।43 शु. 3 रा. 4 पू. मं. युति परिहारः",
      "source_page": 20
    },
    {
      "id": "VM_2083_037",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-02-21",
      "date_display": "21.02.2027",
      "year": 2027,
      "month": 2,
      "day": 21,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "फाल्गुन कृष्ण 1",
      "nakshatra_hi": "मघा",
      "nakshatra_en": "Magha",
      "rekha": 6,
      "latta_dosh_rekha_raw": "||ऽमं।ऽऽरो।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष दिवा 9।45 से 11।23 मं. युति परिहारः श. 12 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_038",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-02-27",
      "date_display": "27.02.2027",
      "year": 2027,
      "month": 2,
      "day": 27,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "फाल्गुन कृष्ण 7",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽबु|||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ 11।40 से 12।56 दिवा 11।40 उ. लग्न गोधूलि लग्न 7 तुला रात्रि 9।58 से 12।16 रा. 4 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_039",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-02-28",
      "date_display": "28.02.2027",
      "year": 2027,
      "month": 2,
      "day": 28,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "फाल्गुन कृष्ण 8",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽबु||||ऽचौ।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष दिवा 9।18 से 10।56 चं. 8 परिहारः श. 12 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_040",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-03-01",
      "date_display": "01.03.2027",
      "year": 2027,
      "month": 3,
      "day": 1,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "फाल्गुन कृष्ण 9",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 8,
      "latta_dosh_rekha_raw": "||||||ऽऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि लग्न 7 तुला रात्रि 9।50 से 12।08 रा. 4 पू. रात्रि 11।11 या. एकार्गल बाद रेखा 9",
      "source_page": 20
    },
    {
      "id": "VM_2083_041",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-03-01",
      "date_display": "01.03.2027",
      "year": 2027,
      "month": 3,
      "day": 1,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "फाल्गुन कृष्ण 9",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 9,
      "latta_dosh_rekha_raw": "||||||ऽ|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 8 वृश्चिक रात्रि 12।08 से 2।25 मं. 10 शु 3 पू",
      "source_page": 20
    },
    {
      "id": "VM_2083_042",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-03-02",
      "date_display": "02.03.2027",
      "year": 2027,
      "month": 3,
      "day": 2,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "फाल्गुन कृष्ण 10",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||||ऽरो।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष दिवा 9।10 से 10।48 श. 12 पू. लग्न गोधूलि भान्तमपि",
      "source_page": 20
    },
    {
      "id": "VM_2083_043",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-03-03",
      "date_display": "03.03.2027",
      "year": 2027,
      "month": 3,
      "day": 3,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "फाल्गुन कृष्ण 11",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 7,
      "latta_dosh_rekha_raw": "|ऽऽशु||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 8 वृश्चिक रात्रि 1।06 से 2।17 रा. 4 पू. रात्रि 1।06 या. व्यतीपातः",
      "source_page": 20
    },
    {
      "id": "VM_2083_044",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-03-09",
      "date_display": "09.03.2027",
      "year": 2027,
      "month": 3,
      "day": 9,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "फाल्गुन शुक्ल 1",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||ऽचौ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि लग्न 8 वृश्चिक रात्रि 11।37 से 1।53 शु 3 पू. रात्रि 12।13 या. मं. 10 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_045",
      "category": "sarvadeshiya_2083",
      "samvat": 2083,
      "date_iso": "2027-03-10",
      "date_display": "10.03.2027",
      "year": 2027,
      "month": 3,
      "day": 10,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "फाल्गुन शुक्ल 2",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष दिवा 8।39 से 10।17 श. 12 पू. लग्न 2 वृषभ दिवा 10।17 से 10।53 भान्तमपि",
      "source_page": 20
    },
    {
      "id": "VM_2083_046",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-04-29",
      "date_display": "29.04.2026",
      "year": 2026,
      "month": 4,
      "day": 29,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल 13",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 7,
      "latta_dosh_rekha_raw": "|||||ऽऽचौऽ|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 10 मकर रात्रि 12।34 से 2।18",
      "source_page": 20
    },
    {
      "id": "VM_2083_047",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-04-30",
      "date_display": "30.04.2026",
      "year": 2026,
      "month": 4,
      "day": 30,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल 14",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 7,
      "latta_dosh_rekha_raw": "|||||ऽऽचौऽ|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ प्रातः 6।54 से 8।50 लग्न 3 मिथुन दिवा 8।50 से 11।04 मं. 10 पू. लग्न 4 कर्क दिवा 11।04 से 1।21",
      "source_page": 20
    },
    {
      "id": "VM_2083_048",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-05-10",
      "date_display": "10.05.2026",
      "year": 2026,
      "month": 5,
      "day": 10,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "प्र. ज्येष्ठ कृष्ण 8",
      "nakshatra_hi": "धनिष्ठा",
      "nakshatra_en": "Dhanishta",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽबु ||||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मकर/कुंभ",
          "rashi_hi": [
            "मकर",
            "कुम्भ"
          ],
          "rashi_en": [
            "Capricorn",
            "Aquarius"
          ],
          "rashi_num": [
            10,
            11
          ],
          "is_transition": true
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ प्रातः 6।14 से 8।11 लग्न 4 कर्क दिवा 10।24 से 12।13 दिवा 12।13 या. लग्न 10 मकर रात्रि 11।50 से 12।50 रात्रि 12।50 या. भान्तमपि",
      "source_page": 20
    },
    {
      "id": "VM_2083_049",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-06-23",
      "date_display": "23.06.2026",
      "year": 2026,
      "month": 6,
      "day": 23,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "द्वि. ज्येष्ठ शुक्ल 9",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||||ऽरोऽ|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष रात्रि 1।42 से 3।19 चं. 7 श. 12 पू.",
      "source_page": 20
    },
    {
      "id": "VM_2083_050",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-06-24",
      "date_display": "24.06.2026",
      "year": 2026,
      "month": 6,
      "day": 24,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "द्वि. ज्येष्ठ शुक्ल 10",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||||ऽरोऽ|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क प्रातः 7।29 से 9।47",
      "source_page": 20
    },
    {
      "id": "VM_2083_051",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-07-09",
      "date_display": "09.07.2026",
      "year": 2026,
      "month": 7,
      "day": 9,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "आषाढ कृष्ण पक्ष 1",
      "nakshatra_hi": "अश्विनी",
      "nakshatra_en": "Ashwini",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽबु ||||ऽरा |ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क प्रातः 6।29 से 8।47",
      "source_page": 20
    },
    {
      "id": "VM_2083_052",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-11-22",
      "date_display": "22.11.2026",
      "year": 2026,
      "month": 11,
      "day": 22,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "कार्तिक शुक्ल 13",
      "nakshatra_hi": "अश्विनी",
      "nakshatra_en": "Ashwini",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽसूऽ |||ऽचौ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क रात्रि 11।29 से 11।48 रात्रि 22।29 या. व्यतीपातः",
      "source_page": 20
    },
    {
      "id": "VM_2083_053",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-12-04",
      "date_display": "04.12.2026",
      "year": 2026,
      "month": 12,
      "day": 4,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष कृष्ण 11",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन रात्रि 6।30 से 8।44",
      "source_page": 20
    },
    {
      "id": "VM_2083_054",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2026-12-05",
      "date_display": "05.12.2026",
      "year": 2026,
      "month": 12,
      "day": 5,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "मार्गशीर्ष कृष्ण 12",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 9 धनु दिवा 8।06 से 10।10",
      "source_page": 20
    },
    {
      "id": "VM_2083_055",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2027-01-27",
      "date_display": "27.01.2027",
      "year": 2027,
      "month": 1,
      "day": 27,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "माघ कृष्ण 6",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽचंगु ||||ऽरा ||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला रात्रि 12।01 से 2।18 रात्रि 11।56 उ. रा. 4 पू. लग्न 8 वृश्चिक रात्रि 2।18 से 3।54",
      "source_page": 20
    },
    {
      "id": "VM_2083_056",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2027-03-11",
      "date_display": "11.03.2027",
      "year": 2027,
      "month": 3,
      "day": 11,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "फाल्गुन शुक्ल 3",
      "nakshatra_hi": "अश्विनी",
      "nakshatra_en": "Ashwini",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||||ऽरो |ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ दिवा 11।20 से 12।09",
      "source_page": 20
    },
    {
      "id": "VM_2083_057",
      "category": "katyayanokta_4_nakshatra_2083",
      "samvat": 2083,
      "date_iso": "2027-03-11",
      "date_display": "11.03.2027",
      "year": 2027,
      "month": 3,
      "day": 11,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "फाल्गुन शुक्ल 3",
      "nakshatra_hi": "अश्विनी",
      "nakshatra_en": "Ashwini",
      "rekha": 7,
      "latta_dosh_rekha_raw": "|||||ऽरो |ऽ|ऽ",
      "gochar": {
        "chandra": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कुम्भ",
          "rashi_hi": [
            "कुम्भ"
          ],
          "rashi_en": [
            "Aquarius"
          ],
          "rashi_num": [
            11
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला रात्रि 9।11 से 11।29 रा. 4 पू. दग्धा परिहारः",
      "source_page": 20
    },
    {
      "id": "VM_2083_058",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-13",
      "date_display": "13.08.2026",
      "year": 2026,
      "month": 8,
      "day": 13,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 1",
      "nakshatra_hi": "मघा",
      "nakshatra_en": "Magha",
      "rekha": 9,
      "latta_dosh_rekha_raw": "||||||ऽरो||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष रात्रि 10।52 से 11।59 गु. 6 परिहारः श. 12 पू. रात्रि 10।52 उ. लग्न 2 वृषभ रात्रि 11।55 से 1।56",
      "source_page": 21
    },
    {
      "id": "VM_2083_059",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-20",
      "date_display": "20.08.2026",
      "year": 2026,
      "month": 8,
      "day": 20,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 8",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||||ऽअ|ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला दिवा 10।34 से 10।49 दिवा 10।49 या. अग्नि पंचकः",
      "source_page": 21
    },
    {
      "id": "VM_2083_060",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-20",
      "date_display": "20.08.2026",
      "year": 2026,
      "month": 8,
      "day": 20,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 8",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||||ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला दिवा 10।49 से 12।51 दिवा 10।49 या. अग्नि पंचकः गोधूलि शु. 8 परिहारः लग्न 1 मेष रात्रि 9।54 से 11।31 शु. 6 परिहारः श. 12 पू. लग्न 2 वृषभ रात्रि 11।31 से 1।28 लग्न 4 कर्क रात्रि 3।41 से 4।25 शु. 3 पू. रात्रि 4।25 उ. वैधृतिः",
      "source_page": 21
    },
    {
      "id": "VM_2083_061",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-22",
      "date_display": "22.08.2026",
      "year": 2026,
      "month": 8,
      "day": 22,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 10",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 7,
      "latta_dosh_rekha_raw": "||ऽबु||||ऽ|ऽ",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "(विवाह लग्न गोधूलि रेखा 8) विवाह लग्न 1 मेष रात्रि 9।46 से 11।23 श. 12 पू. शु. 6 परिहारः दग्धा परिहारः",
      "source_page": 21
    },
    {
      "id": "VM_2083_062",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-23",
      "date_display": "23.08.2026",
      "year": 2026,
      "month": 8,
      "day": 23,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 11",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 7,
      "latta_dosh_rekha_raw": "||ऽबु||ऽचौ।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला दिवा 10।22 से 12।39",
      "source_page": 21
    },
    {
      "id": "VM_2083_063",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-24",
      "date_display": "24.08.2026",
      "year": 2026,
      "month": 8,
      "day": 24,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 12",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 9,
      "latta_dosh_rekha_raw": "ऽसू।|||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष रात्रि 9।38 से 11।16 शु. 6 परिहारः श. 12 पू.",
      "source_page": 21
    },
    {
      "id": "VM_2083_064",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-24",
      "date_display": "24.08.2026",
      "year": 2026,
      "month": 8,
      "day": 24,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 12",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 9,
      "latta_dosh_rekha_raw": "ऽसू।|||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क रात्रि 3।35 से 5।47 चं. 7 शु. 3 पू.",
      "source_page": 21
    },
    {
      "id": "VM_2083_065",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-25",
      "date_display": "25.08.2026",
      "year": 2026,
      "month": 8,
      "day": 25,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 12",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 9,
      "latta_dosh_rekha_raw": "ऽसू।|||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला दिवा 10।14 से 12।32",
      "source_page": 21
    },
    {
      "id": "VM_2083_066",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-25",
      "date_display": "25.08.2026",
      "year": 2026,
      "month": 8,
      "day": 25,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "श्रावण शुक्ल 12",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 8,
      "latta_dosh_rekha_raw": "ऽसू।|||ऽरो||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि शु. 8 परिहारः लग्न 1 मेष रात्रि 9।34 से 10।59 शु. 6 परिहारः भान्तमपि रात्रि 10।59 या.",
      "source_page": 21
    },
    {
      "id": "VM_2083_067",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-29",
      "date_display": "29.08.2026",
      "year": 2026,
      "month": 8,
      "day": 29,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "भाद्रपद कृष्ण 1",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क रात्रि 3।42 से 5।24 शु. 3 पू. रात्रि 3।42 उ.",
      "source_page": 21
    },
    {
      "id": "VM_2083_068",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-08-30",
      "date_display": "30.08.2026",
      "year": 2026,
      "month": 8,
      "day": 30,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "भाद्रपद कृष्ण 2",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि शु. 8 परिहारः",
      "source_page": 21
    },
    {
      "id": "VM_2083_069",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-09-12",
      "date_display": "12.09.2026",
      "year": 2026,
      "month": 9,
      "day": 12,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "भाद्रपद शुक्ल 1",
      "nakshatra_hi": "हस्त",
      "nakshatra_en": "Hasta",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||||ऽ|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 10 मकर दिवा 3।41 से 5।25 गु 7 पू. लग्न 4 कर्क रात्रि 2।11 से 4।28",
      "source_page": 21
    },
    {
      "id": "VM_2083_070",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-09-13",
      "date_display": "13.09.2026",
      "year": 2026,
      "month": 9,
      "day": 13,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "भाद्रपद शुक्ल 2",
      "nakshatra_hi": "हस्त",
      "nakshatra_en": "Hasta",
      "rekha": 8,
      "latta_dosh_rekha_raw": "|||||ऽरोऽ|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला दिवा 8।59 से 11।17",
      "source_page": 21
    },
    {
      "id": "VM_2083_071",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-09-13",
      "date_display": "13.09.2026",
      "year": 2026,
      "month": 9,
      "day": 13,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "भाद्रपद शुक्ल 2",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽगु।।।ऽऽरो।|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 10 मकर दिवा 3।37 से 5।21 गु 7 पू.",
      "source_page": 21
    },
    {
      "id": "VM_2083_072",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-09-13",
      "date_display": "13.09.2026",
      "year": 2026,
      "month": 9,
      "day": 13,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "भाद्रपद शुक्ल 2",
      "nakshatra_hi": "चित्रा",
      "nakshatra_en": "Chitra",
      "rekha": 7,
      "latta_dosh_rekha_raw": "ऽगु।।।ऽऽरो।|||",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 4 कर्क रात्रि 2।07 से 4।24",
      "source_page": 21
    },
    {
      "id": "VM_2083_073",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-09-14",
      "date_display": "14.09.2026",
      "year": 2026,
      "month": 9,
      "day": 14,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "भाद्रपद शुक्ल 3",
      "nakshatra_hi": "स्वाति",
      "nakshatra_en": "Swati",
      "rekha": 9,
      "latta_dosh_rekha_raw": "||ऽशु||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 10 मकर दिवा 3।33 से 5।17 गु 7 पू.",
      "source_page": 21
    },
    {
      "id": "VM_2083_074",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-09-21",
      "date_display": "21.09.2026",
      "year": 2026,
      "month": 9,
      "day": 21,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "भाद्रपद शुक्ल 10",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": 7,
      "latta_dosh_rekha_raw": "||||ऽऽरा।ऽ||",
      "gochar": {
        "chandra": {
          "rashi_raw": "ध/म.",
          "rashi_hi": [
            "धनु",
            "मकर"
          ],
          "rashi_en": [
            "Sagittarius",
            "Capricorn"
          ],
          "rashi_num": [
            9,
            10
          ],
          "is_transition": true
        },
        "surya": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला दिवा 8।27 से 10।45 मं. 10 पू. दिवा 10।12 या. पंचक नहीं रेखा 8 लग्न 8 वृश्चिक दिवा 10।45 से 1।01 रा. 4 पू.",
      "source_page": 21
    },
    {
      "id": "VM_2083_075",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-09-23",
      "date_display": "23.09.2026",
      "year": 2026,
      "month": 9,
      "day": 23,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "भाद्रपद शुक्ल 12",
      "nakshatra_hi": "श्रवण",
      "nakshatra_en": "Shravana",
      "rekha": 9,
      "latta_dosh_rekha_raw": "|||||ऽ|||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 7 तुला दिवा 8।19 से 9।09 मं. 10 पू. दिवा 9।09 या. भान्तमपि",
      "source_page": 21
    },
    {
      "id": "VM_2083_076",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-11-10",
      "date_display": "10.11.2026",
      "year": 2026,
      "month": 11,
      "day": 10,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "कार्तिक शुक्ल 1",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि चं. 8 परिहारः लग्न 2 वृषभ रात्रि 6।07 से 8।04 चं. 7 पू. लग्न 3 मिथुन रात्रि 8।04 से 8।39 (रात्रि 8।39 उ. चोर पंचकः चं. 6 परिहारः विवाह लग्न 3 मिथुन रात्रि 8।39 से 10।17 चं. 6 परिहारः रेखा 9)",
      "source_page": 21
    },
    {
      "id": "VM_2083_077",
      "category": "vishesh_sampradaya_sambhagiya_2083",
      "samvat": 2083,
      "date_iso": "2026-11-12",
      "date_display": "12.11.2026",
      "year": 2026,
      "month": 11,
      "day": 12,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "कार्तिक शुक्ल 3",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": 10,
      "latta_dosh_rekha_raw": "||||||||||",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि लग्न 3 मिथुन रात्रि 7।56 से 10।09 चं. 7 परिहारः रात्रि 8।22 उ. रोग पंचकः रेखा 9",
      "source_page": 21
    },
    {
      "id": "VM_2084_078",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-04-19",
      "date_display": "19.04.2027",
      "year": 2027,
      "month": 4,
      "day": 19,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "चैत्र शुक्ल पक्ष 13",
      "nakshatra_hi": "हस्त",
      "nakshatra_en": "Hasta",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 8 वृश्चिक गु पाद वेधाऽभावः",
      "source_page": 22
    },
    {
      "id": "VM_2084_079",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-04-21",
      "date_display": "21.04.2027",
      "year": 2027,
      "month": 4,
      "day": 21,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "वैशाख कृष्ण पक्ष 1",
      "nakshatra_hi": "स्वाति",
      "nakshatra_en": "Swati",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 8 वृश्चिक लग्न 11 कुम्भ",
      "source_page": 22
    },
    {
      "id": "VM_2084_080",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-04-25",
      "date_display": "25.04.2027",
      "year": 2027,
      "month": 4,
      "day": 25,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "वैशाख कृष्ण पक्ष 5",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 8 धनु रात्रि 9।49 उ. लग्न 11 कुम्भ",
      "source_page": 22
    },
    {
      "id": "VM_2084_081",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-04-26",
      "date_display": "26.04.2027",
      "year": 2027,
      "month": 4,
      "day": 26,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "वैशाख कृष्ण पक्ष 5",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन दिवा 11।31 या. चं. 7 प.",
      "source_page": 22
    },
    {
      "id": "VM_2084_082",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-04-28",
      "date_display": "28.04.2027",
      "year": 2027,
      "month": 4,
      "day": 28,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "वैशाख कृष्ण पक्ष 7",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "मकर",
          "rashi_hi": [
            "मकर"
          ],
          "rashi_en": [
            "Capricorn"
          ],
          "rashi_num": [
            10
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ",
      "source_page": 22
    },
    {
      "id": "VM_2084_083",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-08",
      "date_display": "08.05.2027",
      "year": 2027,
      "month": 5,
      "day": 8,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल पक्ष 2",
      "nakshatra_hi": "रोहिणी",
      "nakshatra_en": "Rohini",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ चं. 1 परिहारः लग्न 3 मिथुन",
      "source_page": 22
    },
    {
      "id": "VM_2084_084",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-09",
      "date_display": "09.05.2027",
      "year": 2027,
      "month": 5,
      "day": 9,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल पक्ष 3",
      "nakshatra_hi": "मृगशिरा",
      "nakshatra_en": "Mrigashira",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मेष",
          "rashi_hi": [
            "मेष"
          ],
          "rashi_en": [
            "Aries"
          ],
          "rashi_num": [
            1
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ दिवा 7।15 उ. लग्न 3 मिथुन दिवा 8।56 या.",
      "source_page": 22
    },
    {
      "id": "VM_2084_085",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-18",
      "date_display": "18.05.2027",
      "year": 2027,
      "month": 5,
      "day": 18,
      "vaar_hi": "मंगल",
      "vaar_en": "Tuesday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल पक्ष 13",
      "nakshatra_hi": "स्वाति",
      "nakshatra_en": "Swati",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष चं. 7 श. 12 पू.",
      "source_page": 22
    },
    {
      "id": "VM_2084_086",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-19",
      "date_display": "19.05.2027",
      "year": 2027,
      "month": 5,
      "day": 19,
      "vaar_hi": "बुध",
      "vaar_en": "Wednesday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल पक्ष 14",
      "nakshatra_hi": "स्वाति",
      "nakshatra_en": "Swati",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन",
      "source_page": 22
    },
    {
      "id": "VM_2084_087",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-20",
      "date_display": "20.05.2027",
      "year": 2027,
      "month": 5,
      "day": 20,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "वैशाख शुक्ल पक्ष 15",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष चं. 8 परिहारः श. 12 पू.",
      "source_page": 22
    },
    {
      "id": "VM_2084_088",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-21",
      "date_display": "21.05.2027",
      "year": 2027,
      "month": 5,
      "day": 21,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "ज्येष्ठ कृष्ण पक्ष 1",
      "nakshatra_hi": "अनुराधा",
      "nakshatra_en": "Anuradha",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "वृश्चिक",
          "rashi_hi": [
            "वृश्चिक"
          ],
          "rashi_en": [
            "Scorpio"
          ],
          "rashi_num": [
            8
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन चं. 6 परिहारः",
      "source_page": 22
    },
    {
      "id": "VM_2084_089",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-22",
      "date_display": "22.05.2027",
      "year": 2027,
      "month": 5,
      "day": 22,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "ज्येष्ठ कृष्ण पक्ष 2",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष श. 12 पू.",
      "source_page": 22
    },
    {
      "id": "VM_2084_090",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-23",
      "date_display": "23.05.2027",
      "year": 2027,
      "month": 5,
      "day": 23,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "ज्येष्ठ कृष्ण पक्ष 3",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन चं. 7 पू. दिवा 7।42 उ.",
      "source_page": 22
    },
    {
      "id": "VM_2084_091",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-24",
      "date_display": "24.05.2027",
      "year": 2027,
      "month": 5,
      "day": 24,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "ज्येष्ठ कृष्ण पक्ष 4",
      "nakshatra_hi": "उत्तराषाढ",
      "nakshatra_en": "Uttara Ashadha",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "ध./म.",
          "rashi_hi": [
            "धनु",
            "मकर"
          ],
          "rashi_en": [
            "Sagittarius",
            "Capricorn"
          ],
          "rashi_num": [
            9,
            10
          ],
          "is_transition": true
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 1 मेष श. 12 पू. गणितेन क्रान्ति साम्याऽभावः",
      "source_page": 22
    },
    {
      "id": "VM_2084_092",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-05-30",
      "date_display": "30.05.2027",
      "year": 2027,
      "month": 5,
      "day": 30,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "ज्येष्ठ कृष्ण पक्ष 9",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न गोधूलि आवश्यके बु. 8",
      "source_page": 22
    },
    {
      "id": "VM_2084_093",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-06-05",
      "date_display": "05.06.2027",
      "year": 2027,
      "month": 6,
      "day": 5,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "ज्येष्ठ शुक्ल पक्ष 1",
      "nakshatra_hi": "मृगशिरा",
      "nakshatra_en": "Mrigashira",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 12 मीन शु. 3 पू.",
      "source_page": 22
    },
    {
      "id": "VM_2084_094",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-06-11",
      "date_display": "11.06.2027",
      "year": 2027,
      "month": 6,
      "day": 11,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "ज्येष्ठ शुक्ल पक्ष 8",
      "nakshatra_hi": "उत्तराफाल्गुनी",
      "nakshatra_en": "Uttara Phalguni",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 12 मीन चं. 7 शु. 3 पू.",
      "source_page": 22
    },
    {
      "id": "VM_2084_095",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-06-12",
      "date_display": "12.06.2027",
      "year": 2027,
      "month": 6,
      "day": 12,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "ज्येष्ठ शुक्ल पक्ष 9",
      "nakshatra_hi": "उत्तराफाल्गुनी",
      "nakshatra_en": "Uttara Phalguni",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "वृषभ",
          "rashi_hi": [
            "वृषभ"
          ],
          "rashi_en": [
            "Taurus"
          ],
          "rashi_num": [
            2
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 3 मिथुन",
      "source_page": 22
    },
    {
      "id": "VM_2084_096",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-06-18",
      "date_display": "18.06.2027",
      "year": 2027,
      "month": 6,
      "day": 18,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "ज्येष्ठ शुक्ल पक्ष 15",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 12 मीन शु. 3 पू.",
      "source_page": 22
    },
    {
      "id": "VM_2084_097",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-06-19",
      "date_display": "19.06.2027",
      "year": 2027,
      "month": 6,
      "day": 19,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "ज्येष्ठ शुक्ल पक्ष 15",
      "nakshatra_hi": "मूल",
      "nakshatra_en": "Mula",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "धनु",
          "rashi_hi": [
            "धनु"
          ],
          "rashi_en": [
            "Sagittarius"
          ],
          "rashi_num": [
            9
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "कर्क",
          "rashi_hi": [
            "कर्क"
          ],
          "rashi_en": [
            "Cancer"
          ],
          "rashi_num": [
            4
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 6 कन्या",
      "source_page": 22
    },
    {
      "id": "VM_2084_098",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-06-27",
      "date_display": "27.06.2027",
      "year": 2027,
      "month": 6,
      "day": 27,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "आषाढ कृष्ण पक्ष 8",
      "nakshatra_hi": "उत्तराभाद्रपद",
      "nakshatra_en": "Uttara Bhadrapada",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 6 कन्या चं. 7 पू. लग्न गोधूलि दग्धा परिहारः",
      "source_page": 22
    },
    {
      "id": "VM_2084_099",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-06-27",
      "date_display": "27.06.2027",
      "year": 2027,
      "month": 6,
      "day": 27,
      "vaar_hi": "रवि",
      "vaar_en": "Sunday",
      "masa_paksha_tithi_hi": "आषाढ कृष्ण पक्ष 8",
      "nakshatra_hi": "रेवती",
      "nakshatra_en": "Revati",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ श. 12 प.",
      "source_page": 22
    },
    {
      "id": "VM_2084_100",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-06-28",
      "date_display": "28.06.2027",
      "year": 2027,
      "month": 6,
      "day": 28,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "आषाढ कृष्ण पक्ष 9",
      "nakshatra_hi": "रेवती",
      "nakshatra_en": "Revati",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "मीन",
          "rashi_hi": [
            "मीन"
          ],
          "rashi_en": [
            "Pisces"
          ],
          "rashi_num": [
            12
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 6 कन्या चं. 7 पू.",
      "source_page": 22
    },
    {
      "id": "VM_2084_101",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-07-08",
      "date_display": "08.07.2027",
      "year": 2027,
      "month": 7,
      "day": 8,
      "vaar_hi": "गुरु",
      "vaar_en": "Thursday",
      "masa_paksha_tithi_hi": "आषाढ शुक्ल पक्ष 5",
      "nakshatra_hi": "उत्तराफाल्गुनी",
      "nakshatra_en": "Uttara Phalguni",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 2 वृषभ मं. युति परिहारः",
      "source_page": 22
    },
    {
      "id": "VM_2084_102",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-07-09",
      "date_display": "09.07.2027",
      "year": 2027,
      "month": 7,
      "day": 9,
      "vaar_hi": "शुक्र",
      "vaar_en": "Friday",
      "masa_paksha_tithi_hi": "आषाढ शुक्ल पक्ष 6",
      "nakshatra_hi": "उत्तराफाल्गुनी",
      "nakshatra_en": "Uttara Phalguni",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 5 सिंह",
      "source_page": 22
    },
    {
      "id": "VM_2084_103",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-07-10",
      "date_display": "10.07.2027",
      "year": 2027,
      "month": 7,
      "day": 10,
      "vaar_hi": "शनि",
      "vaar_en": "Saturday",
      "masa_paksha_tithi_hi": "आषाढ शुक्ल पक्ष 7",
      "nakshatra_hi": "हस्त",
      "nakshatra_en": "Hasta",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "कन्या",
          "rashi_hi": [
            "कन्या"
          ],
          "rashi_en": [
            "Virgo"
          ],
          "rashi_num": [
            6
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 5 सिंह",
      "source_page": 22
    },
    {
      "id": "VM_2084_104",
      "category": "sanketik_sarvadeshiya_2084",
      "samvat": 2084,
      "date_iso": "2027-07-12",
      "date_display": "12.07.2027",
      "year": 2027,
      "month": 7,
      "day": 12,
      "vaar_hi": "सोम",
      "vaar_en": "Monday",
      "masa_paksha_tithi_hi": "आषाढ शुक्ल पक्ष 9",
      "nakshatra_hi": "स्वाति",
      "nakshatra_en": "Swati",
      "rekha": null,
      "latta_dosh_rekha_raw": "",
      "gochar": {
        "chandra": {
          "rashi_raw": "तुला",
          "rashi_hi": [
            "तुला"
          ],
          "rashi_en": [
            "Libra"
          ],
          "rashi_num": [
            7
          ],
          "is_transition": false
        },
        "surya": {
          "rashi_raw": "मिथुन",
          "rashi_hi": [
            "मिथुन"
          ],
          "rashi_en": [
            "Gemini"
          ],
          "rashi_num": [
            3
          ],
          "is_transition": false
        },
        "guru": {
          "rashi_raw": "सिंह",
          "rashi_hi": [
            "सिंह"
          ],
          "rashi_en": [
            "Leo"
          ],
          "rashi_num": [
            5
          ],
          "is_transition": false
        }
      },
      "lagna_time_and_remedy_hi": "विवाह लग्न 5 सिंह गोधूलि लग्न 11 कुम्भ मं. 8 परिहारः गु. 7 पू.",
      "source_page": 22
    }
  ],
  "amany_doshyukt_muhurats_2083": [
    {
      "date_iso": "2026-04-15",
      "paksha_hi": "वैशाख कृष्ण पक्ष",
      "tithi_nakshatra_hi": "13 बुधे उभायां",
      "reason_hi": "क्षीण चन्द्रः, तदग्रे क्षीण चन्द्रः"
    },
    {
      "date_iso": "2026-04-19",
      "paksha_hi": "वैशाख शुक्ल पक्ष",
      "tithi_nakshatra_hi": "2 सूर्ये रोहिण्यां",
      "reason_hi": "लग्नाऽभावः"
    },
    {
      "date_iso": "2026-04-20",
      "paksha_hi": "वैशाख शुक्ल पक्ष",
      "tithi_nakshatra_hi": "3 चन्द्रे मृगशिरायां",
      "reason_hi": "लग्नाऽभावः"
    },
    {
      "date_iso": "2026-04-25",
      "paksha_hi": "वैशाख शुक्ल पक्ष",
      "tithi_nakshatra_hi": "9 शनौ मघायां",
      "reason_hi": "लग्नाऽभावः"
    },
    {
      "date_iso": "2026-04-27",
      "paksha_hi": "वैशाख शुक्ल पक्ष",
      "tithi_nakshatra_hi": "11 चन्द्रे उफायां",
      "reason_hi": "बुध एवं पाप ग्रह मंगल वेधः"
    },
    {
      "date_iso": "2026-04-28",
      "paksha_hi": "वैशाख शुक्ल पक्ष",
      "tithi_nakshatra_hi": "12 भौमे उफायां / हस्ते",
      "reason_hi": "बुध एवं पाप ग्रह मंगल वेध / पाप ग्रह शनि वेध"
    },
    {
      "date_iso": "2026-04-29",
      "paksha_hi": "वैशाख शुक्ल पक्ष",
      "tithi_nakshatra_hi": "13 बुधे हस्ते",
      "reason_hi": "पाप ग्रह शनि वेधः"
    },
    {
      "date_iso": "2026-04-30",
      "paksha_hi": "वैशाख शुक्ल पक्ष",
      "tithi_nakshatra_hi": "14 गुरौ स्वात्यां",
      "reason_hi": "पाप ग्रह राहु वेधः, भद्रा"
    },
    {
      "date_iso": "2026-05-01",
      "paksha_hi": "वैशाख शुक्ल पक्ष",
      "tithi_nakshatra_hi": "15 शुक्रे स्वात्यां",
      "reason_hi": "पाप ग्रह राहु वेधः"
    },
    {
      "date_iso": "2026-05-03",
      "paksha_hi": "प्रथम ज्येष्ठ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "2 सूर्ये अनुराधायां",
      "reason_hi": "पाप ग्रह सूर्य वेधः"
    },
    {
      "date_iso": "2026-05-04",
      "paksha_hi": "प्रथम ज्येष्ठ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "3 चन्द्रे अनुराधायां",
      "reason_hi": "पाप ग्रह सूर्य वेधः"
    },
    {
      "date_iso": "2026-05-08",
      "paksha_hi": "प्रथम ज्येष्ठ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "6 शुक्रे श्रवणे",
      "reason_hi": "पाप ग्रह केतु वेधः"
    },
    {
      "date_iso": "2026-05-09",
      "paksha_hi": "प्रथम ज्येष्ठ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "7 शनौ श्रवणे / धनिष्ठायां",
      "reason_hi": "पाप ग्रह केतु वेधः / लग्नाऽभावः"
    },
    {
      "date_iso": "2026-05-12",
      "paksha_hi": "प्रथम ज्येष्ठ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "10 भौमे उभायां",
      "reason_hi": "पाप ग्रह शनि युतिः"
    },
    {
      "date_iso": "2026-05-13",
      "paksha_hi": "प्रथम ज्येष्ठ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "11 बुधे उभायां / रेवत्यां",
      "reason_hi": "पाप ग्रह शनि युतिः / मृत्यु पंचकः"
    },
    {
      "date_iso": "2026-05-14",
      "paksha_hi": "प्रथम ज्येष्ठ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "12 गुरौ रेवती/अश्विन्यां",
      "reason_hi": "मासान्तः"
    },
    {
      "date_iso": "2026-05-15",
      "paksha_hi": "प्रथम ज्येष्ठ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "13 शुक्रे अश्विन्यां",
      "reason_hi": "संक्रांतिः, क्षीण चन्द्रः (अग्रे पुरुषोत्तम मासः)"
    },
    {
      "date_iso": "2026-06-21",
      "paksha_hi": "द्वितीय ज्येष्ठ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "7 सूर्ये उफायां",
      "reason_hi": "पाप ग्रह शनि वेधः"
    },
    {
      "date_iso": "2026-06-22",
      "paksha_hi": "द्वितीय ज्येष्ठ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "8 चन्द्रे उफायां / हस्ते",
      "reason_hi": "पाप ग्रह शनि वेधः / लग्नाऽभावः"
    },
    {
      "date_iso": "2026-06-24",
      "paksha_hi": "द्वितीय ज्येष्ठ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "10 बुधे स्वात्यां",
      "reason_hi": "पाप ग्रह राहु वेधः"
    },
    {
      "date_iso": "2026-06-25",
      "paksha_hi": "द्वितीय ज्येष्ठ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "11 गुरौ स्वात्यां",
      "reason_hi": "पाप ग्रह राहु वेधः"
    },
    {
      "date_iso": "2026-06-28",
      "paksha_hi": "द्वितीय ज्येष्ठ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "14 सूर्ये मूले",
      "reason_hi": "बुध पादवेधः, भद्रा"
    },
    {
      "date_iso": "2026-07-01",
      "paksha_hi": "आषाढ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "1 बुधे उषायां",
      "reason_hi": "लग्नाऽभावः, वैधृतिः"
    },
    {
      "date_iso": "2026-07-02",
      "paksha_hi": "आषाढ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "2 गुरौ उषायां / श्रवणे",
      "reason_hi": "वैधृतिः, भद्रा, पाप ग्रह केतु वेधः"
    },
    {
      "date_iso": "2026-07-03",
      "paksha_hi": "आषाढ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "3 शुक्रे श्रवणे",
      "reason_hi": "पाप ग्रह केतु वेधः"
    },
    {
      "date_iso": "2026-07-07",
      "paksha_hi": "आषाढ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "7 भौमे रेवत्यां",
      "reason_hi": "पाप ग्रह शनि युतिः"
    },
    {
      "date_iso": "2026-07-08",
      "paksha_hi": "आषाढ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "8 बुधे रेवत्यां / अश्विन्यां",
      "reason_hi": "पाप ग्रह शनि युतिः / लग्नाऽभावः"
    },
    {
      "date_iso": "2026-07-11",
      "paksha_hi": "आषाढ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "12 शनौ रोहिण्यां",
      "reason_hi": "पाप ग्रह भौम युतिः"
    },
    {
      "date_iso": "2026-07-12",
      "paksha_hi": "आषाढ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "13 सूर्ये रोहिणी/मृगशिरायां",
      "reason_hi": "क्षीण चन्द्रः (तदग्रे क्षीण चन्द्रः अग्रे गुरु अस्त एवं देवशयनः)"
    },
    {
      "date_iso": "2026-11-20",
      "paksha_hi": "कार्तिक शुक्ल पक्ष",
      "tithi_nakshatra_hi": "10 शुक्रे उभायां / रेवत्यां",
      "reason_hi": "पाप ग्रह शनि वेधः, भद्रा / लग्नाऽभावः"
    },
    {
      "date_iso": "2026-11-21",
      "paksha_hi": "कार्तिक शुक्ल पक्ष",
      "tithi_nakshatra_hi": "12 शनौ अश्विन्यां",
      "reason_hi": "व्यतीपातः"
    },
    {
      "date_iso": "2026-11-30",
      "paksha_hi": "मार्गशीर्ष कृष्ण पक्ष",
      "tithi_nakshatra_hi": "7 चन्द्रे मघायां",
      "reason_hi": "भद्रा, वैधृतिः"
    },
    {
      "date_iso": "2026-12-01",
      "paksha_hi": "मार्गशीर्ष कृष्ण पक्ष",
      "tithi_nakshatra_hi": "8 भौमे मघायां",
      "reason_hi": "वैधृतिः"
    },
    {
      "date_iso": "2026-12-03",
      "paksha_hi": "मार्गशीर्ष कृष्ण पक्ष",
      "tithi_nakshatra_hi": "10 गुरौ हस्ते",
      "reason_hi": "भद्रा, पाप ग्रह शनि वेधः"
    },
    {
      "date_iso": "2026-12-04",
      "paksha_hi": "मार्गशीर्ष कृष्ण पक्ष",
      "tithi_nakshatra_hi": "11 शुक्रे हस्ते",
      "reason_hi": "पाप ग्रह शनि वेधः"
    },
    {
      "date_iso": "2026-12-05",
      "paksha_hi": "मार्गशीर्ष कृष्ण पक्ष",
      "tithi_nakshatra_hi": "12 शनौ स्वात्यां",
      "reason_hi": "मृत्यु पंचकः"
    },
    {
      "date_iso": "2026-12-06",
      "paksha_hi": "मार्गशीर्ष कृष्ण पक्ष",
      "tithi_nakshatra_hi": "13 सूर्ये स्वात्यां",
      "reason_hi": "मृत्यु पंचकः, क्षीण चन्द्रः"
    },
    {
      "date_iso": "2026-12-10",
      "paksha_hi": "मार्गशीर्ष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "1 गुरौ मूले",
      "reason_hi": "भुजंग पातः"
    },
    {
      "date_iso": "2026-12-12",
      "paksha_hi": "मार्गशीर्ष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "3 शनौ श्रवणे",
      "reason_hi": "भद्रा, पाप ग्रह भौम वेधः"
    },
    {
      "date_iso": "2026-12-13",
      "paksha_hi": "मार्गशीर्ष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "4 सूर्ये श्रवणे",
      "reason_hi": "भद्रा, पाप ग्रह भौम वेधः"
    },
    {
      "date_iso": "2026-12-14",
      "paksha_hi": "मार्गशीर्ष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "5 चन्द्रे श्रवणे / धनिष्ठायां",
      "reason_hi": "पाप ग्रह भौम वेधः / पाप ग्रह राहु युतिः"
    },
    {
      "date_iso": "2026-12-15",
      "paksha_hi": "मार्गशीर्ष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "6 भौमे धनिष्ठायां",
      "reason_hi": "मासान्तः, पाप ग्रह राहु युतिः (अग्रे मलमासः)"
    },
    {
      "date_iso": "2027-01-14",
      "paksha_hi": "पौष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "6 गुरौ उभा/रेवत्यां",
      "reason_hi": "संक्रांतिः"
    },
    {
      "date_iso": "2027-01-15",
      "paksha_hi": "पौष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "7 शुक्रे रेवत्यां / अश्विन्यां",
      "reason_hi": "लग्नाऽभावः, भद्रा / मृत्यु पंचकः"
    },
    {
      "date_iso": "2027-01-16",
      "paksha_hi": "पौष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "8 शनौ अश्विन्यां",
      "reason_hi": "मृत्यु पंचकः"
    },
    {
      "date_iso": "2027-01-18",
      "paksha_hi": "पौष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "10 चन्द्रे रोहिण्यां",
      "reason_hi": "भद्रा"
    },
    {
      "date_iso": "2027-01-19",
      "paksha_hi": "पौष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "11 भौमे मृगशिरायां",
      "reason_hi": "पाप ग्रह सूर्य वेधः"
    },
    {
      "date_iso": "2027-01-20",
      "paksha_hi": "पौष शुक्ल पक्ष",
      "tithi_nakshatra_hi": "13 बुधे मृगशिरायां",
      "reason_hi": "पाप ग्रह सूर्य वेधः"
    },
    {
      "date_iso": "2027-01-23",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "1 शनौ मघायां",
      "reason_hi": "लग्नाऽभावः"
    },
    {
      "date_iso": "2027-01-24",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "2 सूर्ये मघायां",
      "reason_hi": "लग्नाऽभावः, पाप ग्रह सूर्य वेधः"
    },
    {
      "date_iso": "2027-01-26",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "5 भौमे उफायां / हस्ते",
      "reason_hi": "लग्नाऽभावः / पाप ग्रह शनि वेधः"
    },
    {
      "date_iso": "2027-01-27",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "6 बुधे हस्ते",
      "reason_hi": "पाप ग्रह शनि वेधः"
    },
    {
      "date_iso": "2027-01-28",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "7 गुरौ चित्रायां / स्वात्यां",
      "reason_hi": "लग्नाऽभावः / भुजंग पातः"
    },
    {
      "date_iso": "2027-01-29",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "8 शुक्रे स्वात्यां",
      "reason_hi": "भुजंग पातः"
    },
    {
      "date_iso": "2027-01-30",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "9 शनौ अनुराधायां",
      "reason_hi": "लग्नाऽभावः"
    },
    {
      "date_iso": "2027-02-03",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "12 बुधे मूले",
      "reason_hi": "मृत्यु पंचकः"
    },
    {
      "date_iso": "2027-02-04",
      "paksha_hi": "माघ कृष्ण पक्ष",
      "tithi_nakshatra_hi": "13 गुरौ उषायां",
      "reason_hi": "क्षीण चन्द्रः"
    },
    {
      "date_iso": "2027-02-09",
      "paksha_hi": "माघ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "3 भौमे उभायां",
      "reason_hi": "लग्नाऽभावः"
    },
    {
      "date_iso": "2027-02-10",
      "paksha_hi": "माघ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "4 बुधे रेवत्यां",
      "reason_hi": "पाप ग्रह शनि युतिः"
    },
    {
      "date_iso": "2027-02-11",
      "paksha_hi": "माघ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "5 गुरौ रेवत्यां / अश्विन्यां",
      "reason_hi": "पाप ग्रह शनि युतिः / मृत्यु पंचकः"
    },
    {
      "date_iso": "2027-02-12",
      "paksha_hi": "माघ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "6 शुक्रे अश्विन्यां",
      "reason_hi": "मासान्तः"
    },
    {
      "date_iso": "2027-02-14",
      "paksha_hi": "माघ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "8 सूर्ये रोहिण्यां",
      "reason_hi": "लग्नाऽभावः"
    },
    {
      "date_iso": "2027-02-15",
      "paksha_hi": "माघ शुक्ल पक्ष",
      "tithi_nakshatra_hi": "9 चन्द्रे मृगशिरायां",
      "reason_hi": "वैधृतिः"
    },
    {
      "date_iso": "2027-02-22",
      "paksha_hi": "फाल्गुन कृष्ण पक्ष",
      "tithi_nakshatra_hi": "2 चन्द्रे उफायां",
      "reason_hi": "पाप ग्रह शनि वेधः"
    },
    {
      "date_iso": "2027-02-23",
      "paksha_hi": "फाल्गुन कृष्ण पक्ष",
      "tithi_nakshatra_hi": "3 भौमे उफायां / हस्ते",
      "reason_hi": "पाप ग्रह शनि वेधः, मृत्यु पंचकः, भुजंग पातः"
    },
    {
      "date_iso": "2027-02-24",
      "paksha_hi": "फाल्गुन कृष्ण पक्ष",
      "tithi_nakshatra_hi": "4 बुधे हस्ते",
      "reason_hi": "भुजंग पातः"
    },
    {
      "date_iso": "2027-02-25",
      "paksha_hi": "फाल्गुन कृष्ण पक्ष",
      "tithi_nakshatra_hi": "5 गुरौ स्वात्यां",
      "reason_hi": "पाप ग्रह सूर्य वेधः"
    },
    {
      "date_iso": "2027-02-26",
      "paksha_hi": "फाल्गुन कृष्ण पक्ष",
      "tithi_nakshatra_hi": "6 शुक्रे स्वात्यां",
      "reason_hi": "पाप ग्रह सूर्य वेधः"
    },
    {
      "date_iso": "2027-03-04",
      "paksha_hi": "फाल्गुन कृष्ण पक्ष",
      "tithi_nakshatra_hi": "11 गुरौ उषा/श्रवणे",
      "reason_hi": "मृत्यु पंचकः"
    },
    {
      "date_iso": "2027-03-05",
      "paksha_hi": "फाल्गुन कृष्ण पक्ष",
      "tithi_nakshatra_hi": "12 शुक्रे श्रवण धनिष्ठायां",
      "reason_hi": "पाप ग्रह मंगल वेधः"
    },
    {
      "date_iso": "2027-03-06",
      "paksha_hi": "फाल्गुन कृष्ण पक्ष",
      "tithi_nakshatra_hi": "13 शनौ धनिष्ठायां",
      "reason_hi": "क्षीण चन्द्रः"
    },
    {
      "date_iso": "2027-03-10",
      "paksha_hi": "फाल्गुन शुक्ल पक्ष",
      "tithi_nakshatra_hi": "2 बुधे रेवत्यां",
      "reason_hi": "पाप ग्रह शनि युतिः"
    },
    {
      "date_iso": "2027-03-11",
      "paksha_hi": "फाल्गुन शुक्ल पक्ष",
      "tithi_nakshatra_hi": "3 गुरौ रेवत्यां",
      "reason_hi": "पाप ग्रह शनि युतिः"
    },
    {
      "date_iso": "2027-03-12",
      "paksha_hi": "फाल्गुन शुक्ल पक्ष",
      "tithi_nakshatra_hi": "4 शुक्रे अश्विन्यां",
      "reason_hi": "भद्रा"
    },
    {
      "date_iso": "2027-03-14",
      "paksha_hi": "फाल्गुन शुक्ल पक्ष",
      "tithi_nakshatra_hi": "6 सूर्ये रोहिण्यां",
      "reason_hi": "मासान्तः"
    },
    {
      "date_iso": "2027-03-15",
      "paksha_hi": "फाल्गुन शुक्ल पक्ष",
      "tithi_nakshatra_hi": "7 चन्द्रे रोहिण्यां",
      "reason_hi": "संक्रांतिः (अग्रे मीन संक्रांतिः)"
    }
  ]
} };
  function _require(id) {
    var key = id.replace(/\.js$/, '');
    if (_cache[id]) return _cache[id].exports;
    if (_cache[key]) return _cache[key].exports;
    var fn = _factories[id] || _factories[key];
    if (!fn) throw new Error('TSJ Browser Engine missing module: ' + id);
    var mod = { exports: {} };
    _cache[key] = mod;
    fn(_require, mod, mod.exports);
    return mod.exports;
  }
  _factories["./shastra-calc"] = function (require, module, exports) {
'use strict';

/**
 * Classical Brihat Parashara Hora Shastra (BPHS) & KP Computational Module
 * Pure mathematical derivations from verified sidereal longitudes:
 *  - Avakahada Chakra (14 fields)
 *  - Birth Panchang (Tithi, Paksha, Vara, Nakshatra, Yoga, Karana, Samvat, Ayana, Ritu)
 *  - KP Sub Lord & Sub-Sub Lord
 *  - Panchadha Maitri & Planetary Dignity (Exalted, Mooltrikona, Own, Great Friend..Great Enemy)
 *  - Baladi Avastha & 7 Jaimini Chara Karakas
 *  - Sripati Bhava Chalit (Arambha / Madhya / Anta)
 *  - Shodashvarga Dignity & Vimshopak Bala (Shadvarga, Saptavarga, Dashavarga, Shodashvarga)
 *  - Classical Shadbala (Sthana, Dig, Kala, Cheshta, Naisargika, Drik -> Ratio)
 */

const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
const VIMSHOTTARI_YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };

const PLANET_SHORT_HI = {
  Asc: 'ल', Su: 'सू', Mo: 'चं', Ma: 'मं', Me: 'बु', Ju: 'गु', Ve: 'शु', Sa: 'श', Ra: 'रा', Ke: 'के'
};
const PLANET_NAME_HI = {
  Asc: 'लग्न', Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
};

// Sign Lords (1..12)
const SIGN_LORDS = [null, 'Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];

// Exaltation (sign, deep degree), Debilitation (sign, deep degree), Mooltrikona (sign, start, end), Own signs
const DIGNITY_RULES = {
  Su: { ex: 1, exDeg: 10, deb: 7, debDeg: 10, mt: [5, 0, 20], own: [5] },
  Mo: { ex: 2, exDeg: 3,  deb: 8, debDeg: 3,  mt: [2, 3, 30], own: [4] },
  Ma: { ex: 10, exDeg: 28, deb: 4, debDeg: 28, mt: [1, 0, 12], own: [1, 8] },
  Me: { ex: 6, exDeg: 15, deb: 12, debDeg: 15, mt: [6, 15, 20], own: [3, 6] },
  Ju: { ex: 4, exDeg: 5,  deb: 10, debDeg: 5, mt: [9, 0, 10], own: [9, 12] },
  Ve: { ex: 12, exDeg: 27, deb: 6, debDeg: 27, mt: [7, 0, 15], own: [2, 7] },
  Sa: { ex: 7, exDeg: 20, deb: 1, debDeg: 20, mt: [11, 0, 20], own: [10, 11] },
  Ra: { ex: 2, exDeg: 20, deb: 8, debDeg: 20, mt: [6, 0, 30], own: [11] },
  Ke: { ex: 8, exDeg: 20, deb: 2, debDeg: 20, mt: [12, 0, 30], own: [8] }
};

// Natural friendships (Naisargika Maitri)
const NAT_FRIENDS = {
  Su: { F: ['Mo', 'Ma', 'Ju'], E: ['Ve', 'Sa'], N: ['Me'] },
  Mo: { F: ['Su', 'Me'], E: [], N: ['Ma', 'Ju', 'Ve', 'Sa'] },
  Ma: { F: ['Su', 'Mo', 'Ju'], E: ['Me'], N: ['Ve', 'Sa'] },
  Me: { F: ['Su', 'Ve'], E: ['Mo'], N: ['Ma', 'Ju', 'Sa'] },
  Ju: { F: ['Su', 'Mo', 'Ma'], E: ['Me', 'Ve'], N: ['Sa'] },
  Ve: { F: ['Me', 'Sa'], E: ['Su', 'Mo'], N: ['Ma', 'Ju'] },
  Sa: { F: ['Me', 'Ve'], E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
  Ra: { F: ['Ve', 'Sa', 'Me'], E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
  Ke: { F: ['Ma', 'Ve', 'Sa'], E: ['Su', 'Mo'], N: ['Me', 'Ju'] }
};

const TITHI_NAMES_HI = [
  'प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','पूर्णिमा',
  'प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी','अमावस्या'
];

const YOGA_NAMES_HI = [
  'विष्कुम्भ','प्रीति','आयुष्मान','सौभाग्य','शोभन','अतिगण्ड','सुकर्मा','धृति','शूल','गण्ड',
  'वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान','परिघ','शिव',
  'सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','इन्द्र','वैधृति'
];

const KARANA_MOVABLE = ['बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि'];
const VARA_NAMES_HI = ['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'];

const NAK_YONI = [
  'अश्व','गज','मेष','सर्प','सर्प','श्वान','मार्जार','मेष','मार्जार',
  'मूषक','मूषक','गौ','महिष','व्याघ्र','महिष','व्याघ्र','मृग','मृग',
  'श्वान','वानर','नकुल','वानर','सिंह','अश्व','सिंह','गौ','गज'
];
const NAK_GANA = [
  'देव','मनुष्य','राक्षस','मनुष्य','देव','मनुष्य','देव','देव','राक्षस',
  'राक्षस','मनुष्य','मनुष्य','देव','राक्षस','देव','राक्षस','देव','राक्षस',
  'राक्षस','मनुष्य','मनुष्य','देव','राक्षस','राक्षस','मनुष्य','मनुष्य','देव'
];
const NAK_NADI = [
  'आदि','मध्य','अन्त्य','अन्त्य','मध्य','आदि','आदि','मध्य','अन्त्य',
  'अन्त्य','मध्य','आदि','आदि','मध्य','अन्त्य','अन्त्य','मध्य','आदि',
  'आदि','मध्य','अन्त्य','अन्त्य','मध्य','आदि','आदि','मध्य','अन्त्य'
];
const NAK_PAYA = [
  'स्वर्ण','चाँदी','ताँबा','ताँबा','ताँबा','ताँबा','ताँबा','ताँबा','ताँबा',
  'चाँदी','चाँदी','चाँदी','चाँदी','चाँदी','ताँबा','ताँबा','ताँबा','लोहा',
  'लोहा','लोहा','लोहा','लोहा','चाँदी','चाँदी','चाँदी','चाँदी','स्वर्ण'
];
const NAK_SYLLABLES = [
  ['चू','चे','चो','ला'], ['ली','लू','ले','लो'], ['अ','ई','उ','ए'], ['ओ','वा','वी','वू'],
  ['वे','वो','का','की'], ['कू','घ','ङ','छ'], ['के','को','हा','ही'], ['हू','हे','हो','डा'],
  ['डी','डू','डे','डो'], ['मा','मी','मू','मे'], ['मो','टा','टी','टू'], ['टे','टो','पा','पी'],
  ['पू','ष','ण','ठ'], ['पे','पो','रा','री'], ['रू','रे','रो','ता'], ['ती','तू','ते','तो'],
  ['ना','नी','नू','ने'], ['नो','या','यी','यू'], ['ये','यो','भा','भी'], ['भू','धा','फा','ढा'],
  ['भे','भो','जा','जी'], ['खी','खू','खे','खो'], ['गा','गी','गू','गे'], ['गो','सा','सी','सू'],
  ['से','सो','दा','दी'], ['दू','थ','झ','ञ'], ['दे','दो','चा','ची']
];

const VASHYA_BY_SIGN = [
  null, 'चतुष्पद','चतुष्पद','मानव','जलचर','वनचर','मानव','मानव','कीट','मानव/चतुष्पद','जलचर/चतुष्पद','मानव','जलचर'
];
const VARNA_BY_SIGN = [
  null, 'क्षत्रिय','वैश्य','शूद्र','ब्राह्मण','क्षत्रिय','वैश्य','शूद्र','ब्राह्मण','क्षत्रिय','वैश्य','शूद्र','ब्राह्मण'
];
const TATVA_BY_SIGN = [
  null, 'अग्नि','पृथ्वी','वायु','जल','अग्नि','पृथ्वी','वायु','जल','अग्नि','पृथ्वी','वायु','जल'
];
const YUNJA_BY_NAK = (nakIdx) => {
  const m = nakIdx % 3;
  return m === 0 ? 'पूर्व' : (m === 1 ? 'मध्य' : 'अन्त्य');
};

function norm360(d) { return ((d % 360) + 360) % 360; }

function formatSpeedDMS(speedDegPerDay) {
  const sign = speedDegPerDay < 0 ? '-' : '';
  const abs = Math.abs(speedDegPerDay || 0);
  const d = Math.floor(abs);
  const rem = (abs - d) * 60;
  const m = Math.floor(rem);
  const s = Math.round((rem - m) * 60);
  return `${sign}${String(d).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * KP Sub Lord & Sub-Sub Lord from sidereal longitude
 */
function calcKpLords(longitudeDeg) {
  const lon = norm360(longitudeDeg);
  const nakSpan = 360 / 27;
  const nakIdx = Math.min(26, Math.floor(lon / nakSpan));
  const starLord = VIMSHOTTARI_ORDER[nakIdx % 9];
  const offsetInNak = lon - nakIdx * nakSpan;

  // Sub Lord
  const starIdx = VIMSHOTTARI_ORDER.indexOf(starLord);
  let cursor = 0;
  let subLord = starLord;
  let subStart = 0;
  let subSpan = nakSpan;
  for (let i = 0; i < 9; i++) {
    const cand = VIMSHOTTARI_ORDER[(starIdx + i) % 9];
    const span = (nakSpan * VIMSHOTTARI_YEARS[cand]) / 120;
    if (offsetInNak < cursor + span || i === 8) {
      subLord = cand;
      subStart = cursor;
      subSpan = span;
      break;
    }
    cursor += span;
  }

  // Sub-Sub Lord
  const offsetInSub = offsetInNak - subStart;
  const subIdx = VIMSHOTTARI_ORDER.indexOf(subLord);
  let subSubCursor = 0;
  let subSubLord = subLord;
  for (let j = 0; j < 9; j++) {
    const cand = VIMSHOTTARI_ORDER[(subIdx + j) % 9];
    const span = (subSpan * VIMSHOTTARI_YEARS[cand]) / 120;
    if (offsetInSub < subSubCursor + span || j === 8) {
      subSubLord = cand;
      break;
    }
    subSubCursor += span;
  }

  return {
    starLord,
    subLord,
    subSubLord,
    starLordHi: PLANET_SHORT_HI[starLord],
    subLordHi: PLANET_SHORT_HI[subLord],
    subSubLordHi: PLANET_SHORT_HI[subSubLord]
  };
}

/**
 * Temporary friendship (Tatkalika Maitri) in D1: 2,3,4,10,11,12 from planet = friend; else enemy
 */
function getTempRelation(p1Sign, p2Sign) {
  const diff = ((p2Sign - p1Sign + 12) % 12) + 1;
  return [2, 3, 4, 10, 11, 12].includes(diff) ? 1 : -1;
}

function getNatRelation(pCode, otherCode) {
  if (pCode === otherCode) return 1;
  const cfg = NAT_FRIENDS[pCode];
  if (!cfg) return 0;
  if (cfg.F.includes(otherCode)) return 1;
  if (cfg.E.includes(otherCode)) return -1;
  return 0;
}

/**
 * Evaluate dignity of planetCode in a given signNum (and optional signDeg for D1 Mooltrikona)
 * using D1 temporary friendship (or natural friendship when D1 signs unavailable).
 */
function evaluateDignity(planetCode, signNum, signDeg, d1Signs) {
  const rule = DIGNITY_RULES[planetCode];
  if (!rule) return { code: 'neutral', hi: 'सम', vScore: 10 };

  if (signNum === rule.ex) {
    // Moon is Exalted 0-3 Taurus, Mooltrikona 3-30 Taurus in D1
    if (planetCode === 'Mo' && signDeg !== null && signDeg >= 3) {
      return { code: 'mooltrikona', hi: 'मूलत्रिक.', vScore: 18 };
    }
    return { code: 'exalted', hi: 'उच्च', vScore: 20 };
  }
  if (signNum === rule.deb) {
    return { code: 'debilitated', hi: 'नीच', vScore: 5 };
  }
  if (signDeg !== null && rule.mt && signNum === rule.mt[0] && signDeg >= rule.mt[1] && signDeg < rule.mt[2]) {
    return { code: 'mooltrikona', hi: 'मूलत्रिक.', vScore: 18 };
  }
  if (rule.own.includes(signNum)) {
    return { code: 'own', hi: 'स्वराशि', vScore: 20 };
  }

  const dispositor = SIGN_LORDS[signNum];
  const nat = getNatRelation(planetCode, dispositor);
  const temp = (d1Signs && d1Signs[planetCode] && d1Signs[dispositor])
    ? getTempRelation(d1Signs[planetCode], d1Signs[dispositor])
    : 0;
  const total = nat + temp;

  if (total >= 2)  return { code: 'great_friend', hi: 'अतिमित्र', vScore: 18 };
  if (total === 1) return { code: 'friend', hi: 'मित्र', vScore: 15 };
  if (total === 0) return { code: 'neutral', hi: 'सम', vScore: 10 };
  if (total === -1) return { code: 'enemy', hi: 'शत्रु', vScore: 7 };
  return { code: 'great_enemy', hi: 'अतिशत्रु', vScore: 5 };
}

/**
 * Baladi Avastha (Infant / Youth / Adult / Old / Dead)
 */
function getBaladiAvastha(signNum, signDeg) {
  const isOdd = signNum % 2 === 1;
  const slab = Math.min(4, Math.floor(signDeg / 6)); // 0..4
  const namesOdd = ['बाल', 'कुमार', 'युवा', 'वृद्ध', 'मृत'];
  return isOdd ? namesOdd[slab] : namesOdd[4 - slab];
}

/**
 * 7 Jaimini Chara Karakas (Su..Sa sorted descending by degree in sign)
 */
function calcCharaKarakas(planets) {
  const labels = [
    { code: 'AK', hi: 'आत्मकारक' },
    { code: 'AmK', hi: 'अमात्यकारक' },
    { code: 'BK', hi: 'भ्रातृकारक' },
    { code: 'MK', hi: 'मातृकारक' },
    { code: 'PK', hi: 'पुत्रकारक' },
    { code: 'GK', hi: 'ज्ञातिकारक' },
    { code: 'DK', hi: 'दारकारक' }
  ];
  const sorted = PLANET_CODES_7
    .map(c => ({ code: c, deg: planets[c].signDegree }))
    .sort((a, b) => b.deg - a.deg);
  const map = {};
  sorted.forEach((item, idx) => { map[item.code] = labels[idx]; });
  return map;
}

/**
 * Avakahada Chakra (Page 2 of PL9 PDF)
 */
function calcAvakahada(lagna, moon) {
  const signNum = moon.signNum;
  const nakIdx = moon.nakshatraNum - 1;
  const padaIdx = moon.pada - 1;
  const moonHouse = ((moon.signNum - lagna.signNum + 12) % 12) + 1;
  const rashiPaya = [1, 6, 11].includes(moonHouse) ? 'स्वर्ण'
    : ([2, 5, 9].includes(moonHouse) ? 'चाँदी'
    : ([3, 7, 10].includes(moonHouse) ? 'ताँबा' : 'लोहा'));

  const namakshar = NAK_SYLLABLES[nakIdx]?.[padaIdx] || '—';
  const signLord = SIGN_LORDS[signNum];

  return {
    varna: VARNA_BY_SIGN[signNum],
    vashya: VASHYA_BY_SIGN[signNum],
    nakshatraPada: `${moon.nakshatraHi} - ${moon.pada}`,
    yoni: NAK_YONI[nakIdx],
    rashiLord: PLANET_NAME_HI[signLord],
    gana: NAK_GANA[nakIdx],
    rashi: moon.signHi,
    nadi: NAK_NADI[nakIdx],
    yunja: YUNJA_BY_NAK(nakIdx),
    tatva: TATVA_BY_SIGN[signNum],
    namakshar,
    rashiPaya,
    nakshatraPaya: NAK_PAYA[nakIdx]
  };
}

/**
 * Birth Panchang (Tithi, Paksha, Vara, Nakshatra, Yoga, Karana, Samvat, Ayana, Ritu)
 */
function calcPanchang(meta, sun, moon, vimshottari) {
  const [y, m, d] = meta.birthDate.split('-').map(Number);
  const dtLocal = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const varaHi = VARA_NAMES_HI[dtLocal.getUTCDay()];

  const diff = norm360(moon.longitudeDeg - sun.longitudeDeg);
  const tithiIdx = Math.min(29, Math.floor(diff / 12));
  const pakshaHi = tithiIdx < 15 ? 'शुक्ल' : 'कृष्ण';
  const tithiHi = `${pakshaHi} ${TITHI_NAMES_HI[tithiIdx]}`;

  const yogaVal = norm360(sun.longitudeDeg + moon.longitudeDeg);
  const yogaIdx = Math.min(26, Math.floor(yogaVal / (360 / 27)));
  const yogaHi = YOGA_NAMES_HI[yogaIdx];

  const halfTithi = Math.min(59, Math.floor(diff / 6)) + 1; // 1..60
  let karanaHi;
  if (halfTithi === 1) karanaHi = 'किंस्तुघ्न';
  else if (halfTithi === 58) karanaHi = 'शकुनि';
  else if (halfTithi === 59) karanaHi = 'चतुष्पद';
  else if (halfTithi === 60) karanaHi = 'नाग';
  else karanaHi = KARANA_MOVABLE[(halfTithi - 2) % 7];

  // Tropical Sun longitude for Ayana, Ritu, Sun Sign
  const tropSun = norm360(sun.longitudeDeg + (meta.ayanamsaValue || 0));
  const tropSignIdx = Math.floor(tropSun / 30);
  const rashiNames = ['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'];
  const sunSignTropicalHi = rashiNames[tropSignIdx];
  const ayanaHi = (tropSun >= 270 || tropSun < 90) ? 'उत्तरायण' : 'दक्षिणायण';
  const rituMap = ['वसंत','वसंत','ग्रीष्म','ग्रीष्म','वर्षा','वर्षा','शरद','शरद','हेमन्त','हेमन्त','शिशिर','शिशिर'];
  const rituHi = rituMap[tropSignIdx];

  // Approximate Vikram Samvat (Chaitradi) & Shaka Samvat
  const isBeforeApril = (m < 3) || (m === 3 && d < 22);
  const vikramSamvat = y + (isBeforeApril ? 56 : 57);
  const shakaSamvat = y - (isBeforeApril ? 79 : 78);

  // Balance of Dasha at birth in Y-M-D
  const balY = vimshottari.balanceAtBirthYears || 0;
  const yrs = Math.floor(balY);
  const remM = (balY - yrs) * 12;
  const mos = Math.floor(remM);
  const days = Math.round((remM - mos) * 30);
  const birthMd = vimshottari.mahadashas[0];

  return {
    varaHi,
    pakshaHi,
    tithiHi,
    nakshatraHi: `${moon.nakshatraHi} (चरण ${moon.pada})`,
    yogaHi,
    karanaHi,
    vikramSamvat,
    shakaSamvat,
    ayanaHi,
    rituHi,
    sunSignTropicalHi,
    dashaBalanceHi: `${birthMd?.lordHi || ''} ${yrs}व. ${mos}मा. ${days}दि.`
  };
}

/**
 * Sripati Bhava Chalit (Page 4 of PL9 PDF):
 * Uses Ascendant (H1 Madhya) and MC (H10 Madhya) from Swiss Ephemeris.
 */
function calcSripatiBhava(ascLon, mcLon, planets, getSignInfo) {
  const h1 = norm360(ascLon);
  const h10 = norm360(mcLon);
  const h7 = norm360(h1 + 180);
  const h4 = norm360(h10 + 180);

  const arc = (from, to) => ((to - from + 360) % 360);
  const d10to1 = arc(h10, h1) / 3;
  const d1to4 = arc(h1, h4) / 3;
  const d4to7 = arc(h4, h7) / 3;
  const d7to10 = arc(h7, h10) / 3;

  const madhya = [
    null,
    h1,
    norm360(h1 + d1to4),
    norm360(h1 + 2 * d1to4),
    h4,
    norm360(h4 + d4to7),
    norm360(h4 + 2 * d4to7),
    h7,
    norm360(h7 + d7to10),
    norm360(h7 + 2 * d7to10),
    h10,
    norm360(h10 + d10to1),
    norm360(h10 + 2 * d10to1)
  ];

  const midAngle = (a, b) => norm360(a + arc(a, b) / 2);
  const bhavas = [];
  for (let h = 1; h <= 12; h++) {
    const prev = h === 1 ? 12 : h - 1;
    const next = h === 12 ? 1 : h + 1;
    const arambha = midAngle(madhya[prev], madhya[h]);
    const anta = midAngle(madhya[h], madhya[next]);
    bhavas.push({
      houseNumber: h,
      arambhaLon: arambha,
      madhyaLon: madhya[h],
      antaLon: anta,
      arambha: getSignInfo(arambha),
      madhya: getSignInfo(madhya[h]),
      anta: getSignInfo(anta)
    });
  }

  // Assign each planet to its Sripati Bhava (1..12)
  const planetHouses = {};
  for (const code of PLANET_CODES_9) {
    const pLon = planets[code].longitudeDeg;
    let foundHouse = planets[code].houseNumber;
    for (const b of bhavas) {
      const span = arc(b.arambhaLon, b.antaLon);
      const dist = arc(b.arambhaLon, pLon);
      if (dist >= 0 && dist < span) {
        foundHouse = b.houseNumber;
        break;
      }
    }
    planetHouses[code] = foundHouse;
  }

  return { bhavas, planetHouses };
}

/**
 * Shodashvarga Dignity Table + Vimshopak Bala (Page 6 of PL9 PDF)
 */
const VIMSHOPAK_WEIGHTS = {
  shadvarga:    { D1: 6, D2: 2, D3: 4, D9: 5, D12: 2, D30: 1 },
  saptavarga:   { D1: 5, D2: 2, D3: 3, D7: 2.5, D9: 4.5, D12: 2, D30: 1 },
  dashavarga:   { D1: 3, D2: 1.5, D3: 1.5, D7: 1.5, D9: 1.5, D10: 1.5, D12: 1.5, D16: 1.5, D30: 1.5, D60: 5 },
  shodashvarga: { D1: 3.5, D2: 1, D3: 1, D4: 0.5, D7: 0.5, D9: 3, D10: 0.5, D12: 0.5, D16: 2, D20: 0.5, D24: 0.5, D27: 0.5, D30: 1, D40: 0.5, D45: 0.5, D60: 4 }
};

function calcShodashvargaAnalysis(planets, vargas) {
  const d1Signs = {};
  for (const c of PLANET_CODES_9) d1Signs[c] = planets[c].signNum;

  const vargaDignity = {};
  for (const [vCode, vObj] of Object.entries(vargas)) {
    vargaDignity[vCode] = {};
    for (const c of PLANET_CODES_9) {
      const signNum = vObj.planets[c].signNum;
      const deg = vCode === 'D1' ? planets[c].signDegree : null;
      vargaDignity[vCode][c] = evaluateDignity(c, signNum, deg, d1Signs);
    }
  }

  const vimshopak = {};
  for (const [scheme, weights] of Object.entries(VIMSHOPAK_WEIGHTS)) {
    vimshopak[scheme] = {};
    for (const c of PLANET_CODES_9) {
      let score = 0;
      for (const [vCode, w] of Object.entries(weights)) {
        const dig = vargaDignity[vCode]?.[c];
        score += ((dig ? dig.vScore : 10) / 20) * w;
      }
      vimshopak[scheme][c] = Math.round(score * 10) / 10;
    }
  }

  return { vargaDignity, vimshopak };
}

/**
 * Exact Astronomical & Brihat Parashara Hora Shastra (BPHS Ch. 26-27) Shadbala
 * Zero hardcoded 6AM/6PM assumptions or rough proxies:
 *  - True astronomical Sunrise/Sunset for (lat, lon, date) via solar declination & equation of time
 *  - Exact Nathonnata from true local midnight/noon
 *  - Exact Tribhaga (3 equal parts of true daytime / true nighttime) + Jupiter 60
 *  - Exact Vedic Vara (changes at true sunrise), Hora (true unequal/sunrise-based hours),
 *    and BPHS Ahargana Abda/Masa lords (Kaliyuga epoch = Friday, JD 588465.5)
 *  - Exact Ayana Bala using spherical astronomy declination with ecliptic latitude beta
 *  - Exact BPHS Cheshta Bala via Cheshta Kendra = Sighrocca - (MeanLon + TrueLon)/2
 *    using J2000 orbital mean longitudes (Su, Ma, Me, Ju, Ve, Sa)
 *  - Exact Saptavargaja (D1 MT + strict Panchadha Maitri across D1,D2,D3,D7,D9,D12,D30)
 *  - Exact Ojayugma (D1 + D9), Kendradi, Drekkana (BPHS 27.14), Sripati Dig Bala, BPHS Drik Bala
 */
const SHADBALA_REQUIRED_RUPAS = { Su: 6.5, Mo: 6.0, Ma: 5.0, Me: 7.0, Ju: 6.5, Ve: 5.5, Sa: 5.0 };
const NAISARGIKA_BALA = { Su: 60, Mo: 51.43, Ma: 17.14, Me: 25.71, Ju: 34.29, Ve: 42.86, Sa: 8.57 };
const VARA_LORDS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const HORA_SEQ = ['Su', 'Ve', 'Me', 'Mo', 'Sa', 'Ju', 'Ma'];

// J2000.0 Mean Tropical Longitudes (L0 deg at JD 2451545.0, n deg/day) — NASA JPL / Meeus
const J2000_MEAN = {
  Su: { L0: 280.46646, n: 0.98564736 },
  Ma: { L0: 355.43300, n: 0.52403295 },
  Me: { L0: 252.25091, n: 4.09233445 }, // Heliocentric mean longitude (Sighrocca)
  Ju: { L0: 34.35152,  n: 0.08309121 },
  Ve: { L0: 181.97980, n: 1.60213034 }, // Heliocentric mean longitude (Sighrocca)
  Sa: { L0: 50.07744,  n: 0.03345965 }
};

function calcAstronomicalSunriseSunset(jdUt, latDeg, lonDeg, tzOffsetHours) {
  const rad = Math.PI / 180;
  // Approximate local noon JD
  const nDay = Math.floor(jdUt - 2451545.0 + 0.5);
  const T = nDay / 36525.0;
  const L0 = norm360(280.46646 + 36000.76983 * T);
  const M = norm360(357.52911 + 35999.05029 * T);
  const C = (1.914602 - 0.004817 * T) * Math.sin(M * rad)
          + 0.019993 * Math.sin(2 * M * rad)
          + 0.000289 * Math.sin(3 * M * rad);
  const sunLon = norm360(L0 + C);
  const eps = 23.4392911 - 0.0130042 * T;
  const sinDecl = Math.sin(eps * rad) * Math.sin(sunLon * rad);
  const decl = Math.asin(Math.max(-1, Math.min(1, sinDecl)));

  // Equation of time (minutes)
  const y = Math.pow(Math.tan((eps * rad) / 2), 2);
  const eotMin = (4 / rad) * (
    y * Math.sin(2 * L0 * rad)
    - 2 * 0.016708634 * Math.sin(M * rad)
    + 4 * 0.016708634 * y * Math.sin(M * rad) * Math.cos(2 * L0 * rad)
    - 0.5 * y * y * Math.sin(4 * L0 * rad)
    - 1.25 * 0.016708634 * 0.016708634 * Math.sin(2 * M * rad)
  );

  // Hour angle for standard refraction (-0.833 deg)
  const cosH = (Math.sin(-0.8333 * rad) - Math.sin(latDeg * rad) * Math.sin(decl))
             / (Math.cos(latDeg * rad) * Math.cos(decl));
  const clampedCosH = Math.max(-0.999, Math.min(0.999, cosH));
  const halfDayHours = (Math.acos(clampedCosH) / rad) / 15.0;

  const solarNoonLocal = 12.0 + tzOffsetHours - (lonDeg / 15.0) - (eotMin / 60.0);
  const sunriseLocal = solarNoonLocal - halfDayHours;
  const sunsetLocal = solarNoonLocal + halfDayHours;
  return { sunriseLocal, sunsetLocal, solarNoonLocal, halfDayHours };
}

function saptavargajaScore(planetCode, signNum, isD1, signDeg, d1Signs) {
  const rule = DIGNITY_RULES[planetCode];
  if (isD1 && rule.mt && signNum === rule.mt[0] && signDeg >= rule.mt[1] && signDeg < rule.mt[2]) {
    return 45;
  }
  if (rule.own.includes(signNum)) {
    return 30;
  }
  const dispositor = SIGN_LORDS[signNum];
  const nat = getNatRelation(planetCode, dispositor);
  const temp = (d1Signs && d1Signs[planetCode] && d1Signs[dispositor])
    ? getTempRelation(d1Signs[planetCode], d1Signs[dispositor])
    : 0;
  const total = nat + temp;
  if (total >= 2) return 22.5;
  if (total === 1) return 15;
  if (total === 0) return 7.5;
  if (total === -1) return 3.75;
  return 1.875;
}

function bphsDrishtiVirupas(aspectingPlanet, aspectAngle) {
  const a = norm360(aspectAngle);
  // Exact BPHS Ch. 26 / Sripati Paddhati piecewise-linear planetary drishti (0..60 Virupas)
  // Special house-cusp full aspects (60 Virupas):
  //   Saturn: 3rd (60 deg) & 10th (270 deg)
  //   Mars:   4th (90 deg) & 8th (210 deg)
  //   Jupiter:5th (120 deg) & 9th (240 deg)
  if (aspectingPlanet === 'Sa') {
    if (a >= 30 && a < 60) return (a - 30) * 2.0;
    if (a >= 60 && a < 90) return 60 - (a - 60) * 0.5;
    if (a >= 240 && a < 270) return 30 + (a - 240) * 1.0;
    if (a >= 270 && a < 300) return 60 - (a - 270) * 2.0;
  } else if (aspectingPlanet === 'Ma') {
    if (a >= 60 && a < 90) return 15 + (a - 60) * 1.5;
    if (a >= 90 && a < 120) return 60 - (a - 90) * 1.0;
    if (a >= 180 && a < 210) return 60;
    if (a >= 210 && a < 240) return 60 - (a - 210) * 1.0;
  } else if (aspectingPlanet === 'Ju') {
    if (a >= 90 && a < 120) return 45 + (a - 90) * 0.5;
    if (a >= 120 && a < 150) return 60 - (a - 120) * 2.0;
    if (a >= 210 && a < 240) return 45 + (a - 210) * 0.5;
    if (a >= 240 && a < 270) return 60 - (a - 240) * 1.5;
  }
  if (a >= 30 && a < 60) return (a - 30) * 0.5;
  if (a >= 60 && a < 90) return 15 + (a - 60);
  if (a >= 90 && a < 120) return 45 - (a - 90) * 0.5;
  if (a >= 120 && a < 150) return 30 - (a - 120);
  if (a >= 150 && a < 180) return (a - 150) * 2.0;
  if (a >= 180 && a < 300) return (300 - a) * 0.5;
  return 0;
}

function calcShadbala(lagna, planets, vargas, sripati, meta) {
  const result = {};
  const d1Signs = {};
  for (const c of PLANET_CODES_9) d1Signs[c] = planets[c].signNum;

  const jd = meta?.julianDayUt || 2451545.0;
  const lat = Number.isFinite(meta?.latitude) ? meta.latitude : 24.6467;
  const lon = Number.isFinite(meta?.longitude) ? meta.longitude : 77.3114;

  // Exact local time & TZ offset (derived from birthTime vs utcIso)
  const [bh, bm, bs] = String(meta?.birthTime || '12:00:00').split(':').map(Number);
  const localHour = (bh || 0) + (bm || 0) / 60 + (bs || 0) / 3600;
  let tzOffsetHours = 5.5;
  if (meta?.utcIso && meta?.birthDate) {
    const [yy, mm, dd] = meta.birthDate.split('-').map(Number);
    const localAsUtcMs = Date.UTC(yy, mm - 1, dd, bh || 0, bm || 0, bs || 0);
    const actualUtcMs = Date.parse(meta.utcIso);
    if (Number.isFinite(actualUtcMs)) tzOffsetHours = (localAsUtcMs - actualUtcMs) / 3600000;
  }

  const { sunriseLocal, sunsetLocal, solarNoonLocal } = calcAstronomicalSunriseSunset(jd, lat, lon, tzOffsetHours);
  const dayLen = sunsetLocal - sunriseLocal;
  const nightLen = 24.0 - dayLen;
  const isDay = localHour >= sunriseLocal && localHour < sunsetLocal;
  const localMidnight = (solarNoonLocal + 12.0) % 24;

  // True solar distance from local midnight (0 at local midnight, 12 at local noon)
  let distMid = Math.abs(localHour - localMidnight);
  if (distMid > 12) distMid = 24 - distMid;

  // Vedic Weekday (Vara) changes at TRUE local sunrise
  const [yy, mm, dd] = String(meta?.birthDate || '2000-01-01').split('-').map(Number);
  let dow = new Date(Date.UTC(yy, mm - 1, dd, 12, 0, 0)).getUTCDay();
  if (localHour < sunriseLocal) dow = (dow + 6) % 7;
  const varaLord = VARA_LORDS[dow];

  // Classical BPHS Hora Lord: 24 equal 60-minute hours counted from true local sunrise
  const hoursFromSunrise = ((localHour - sunriseLocal) + 24) % 24;
  const horaIndexFromSunrise = Math.min(23, Math.floor(hoursFromSunrise));
  const horaLord = HORA_SEQ[(HORA_SEQ.indexOf(varaLord) + horaIndexFromSunrise) % 7];

  // Classical BPHS / Surya Siddhanta Srishti Ahargana (Epoch of Creation = Sunday):
  // 1,955,880,000 solar years before Kaliyuga (JD 588465.5, Friday) = 714,402,296,627 civil days
  // Abda (360-day Savana year) & Masa (30-day Savana month) lords
  const ayanVal = meta?.ayanamsaValue || 24.0;
  let kaliAhargana = Math.floor(jd + tzOffsetHours / 24.0 - 588465.5);
  if (localHour < sunriseLocal) kaliAhargana -= 1;
  const srishtiAhargana = 714402296627 + kaliAhargana;
  const abdaLord = VARA_LORDS[(Math.floor(srishtiAhargana / 360) * 3) % 7];
  const masaLord = VARA_LORDS[(Math.floor(srishtiAhargana / 30) * 2) % 7];

  // Exact Tribhaga Lord (true daytime / 3 or true nighttime / 3)
  let tribhagaLord;
  if (isDay) {
    const part = Math.min(2, Math.floor((localHour - sunriseLocal) / (dayLen / 3)));
    tribhagaLord = ['Me', 'Su', 'Sa'][part];
  } else {
    const elapsedNight = localHour >= sunsetLocal ? (localHour - sunsetLocal) : (localHour + 24 - sunsetLocal);
    const part = Math.min(2, Math.floor(elapsedNight / (nightLen / 3)));
    tribhagaLord = ['Mo', 'Ve', 'Ma'][part];
  }

  const sunLon = planets.Su.longitudeDeg;
  const moonLon = planets.Mo.longitudeDeg;
  let sunMoonDiff = norm360(moonLon - sunLon);
  if (sunMoonDiff > 180) sunMoonDiff = 360 - sunMoonDiff; // 0..180

  // Determine Mercury natural beneficence (conjunct malefics without benefics -> malefic)
  const meSign = planets.Me.signNum;
  const meConjMalefic = ['Su', 'Ma', 'Sa', 'Ra', 'Ke'].some(m => planets[m].signNum === meSign);
  const meConjBenefic = ['Ju', 'Ve'].some(b => planets[b].signNum === meSign);
  const isNaturalBenefic = (code) => {
    if (code === 'Ju' || code === 'Ve') return true;
    if (code === 'Mo') return sunMoonDiff >= 90;
    if (code === 'Me') return !meConjMalefic || meConjBenefic;
    return false;
  };

  // Exact Sripati cusps for Dig Bala zero-strength points
  const cuspLon = {
    1: sripati?.bhavas?.[0]?.madhyaLon ?? lagna.longitudeDeg,
    4: sripati?.bhavas?.[3]?.madhyaLon ?? norm360(lagna.longitudeDeg + 90),
    7: sripati?.bhavas?.[6]?.madhyaLon ?? norm360(lagna.longitudeDeg + 180),
    10: sripati?.bhavas?.[9]?.madhyaLon ?? norm360(lagna.longitudeDeg + 270)
  };
  const digZeroCusp = { Su: 4, Ma: 4, Ju: 7, Me: 7, Mo: 10, Ve: 10, Sa: 1 };

  // Exact spherical-astronomy declination (using ecliptic latitude beta from Swiss Ephemeris)
  const rad = Math.PI / 180;
  const dJ2000 = jd - 2451545.0;
  const epsRad = (23.4392911 - 0.0130042 * (dJ2000 / 36525.0)) * rad;
  const ayanaMap = {};
  for (const c of PLANET_CODES_7) {
    const tropLonRad = norm360(planets[c].longitudeDeg + ayanVal) * rad;
    const betaRad = (planets[c].latitudeDeg || 0) * rad;
    const sinDecl = Math.sin(betaRad) * Math.cos(epsRad)
                  + Math.cos(betaRad) * Math.sin(epsRad) * Math.sin(tropLonRad);
    const declDeg = Math.asin(Math.max(-1, Math.min(1, sinDecl))) / rad;
    let ab;
    if (c === 'Me') ab = ((24 + Math.abs(declDeg)) * 60) / 48;
    else if (['Su', 'Ma', 'Ju', 'Ve'].includes(c)) ab = ((24 + declDeg) * 60) / 48;
    else ab = ((24 - declDeg) * 60) / 48;
    ayanaMap[c] = Math.max(0, Math.min(60, ab));
  }

  // Exact J2000 Sidereal Mean Longitudes for BPHS Cheshta Kendra
  const meanSidLon = {};
  for (const [k, el] of Object.entries(J2000_MEAN)) {
    meanSidLon[k] = norm360(el.L0 + el.n * dJ2000 - ayanVal);
  }

  for (const c of PLANET_CODES_7) {
    const p = planets[c];
    const rule = DIGNITY_RULES[c];

    // 1. Sthana Bala
    const debLon = (rule.deb - 1) * 30 + rule.debDeg;
    let distDeb = Math.abs(norm360(p.longitudeDeg) - debLon);
    if (distDeb > 180) distDeb = 360 - distDeb;
    const uchcha = distDeb / 3;

    const svCodes = ['D1', 'D2', 'D3', 'D7', 'D9', 'D12', 'D30'];
    let saptavargaja = 0;
    for (const vc of svCodes) {
      const sn = vargas?.[vc]?.planets?.[c]?.signNum || p.signNum;
      saptavargaja += saptavargajaScore(c, sn, vc === 'D1', p.signDegree, d1Signs);
    }

    const isFemale = (c === 'Mo' || c === 'Ve');
    const d1Even = p.signNum % 2 === 0;
    const d9Sign = vargas?.D9?.planets?.[c]?.signNum || p.signNum;
    const d9Even = d9Sign % 2 === 0;
    const ojayugma = (isFemale ? (d1Even ? 15 : 0) : (!d1Even ? 15 : 0))
                   + (isFemale ? (d9Even ? 15 : 0) : (!d9Even ? 15 : 0));

    const h = p.houseNumber;
    const kendradi = [1, 4, 7, 10].includes(h) ? 60 : ([2, 5, 8, 11].includes(h) ? 30 : 15);

    const drek = Math.floor(p.signDegree / 10);
    const drekkana = ((['Su', 'Ma', 'Ju'].includes(c) && drek === 0)
                   || (['Me', 'Sa'].includes(c) && drek === 1)
                   || (['Mo', 'Ve'].includes(c) && drek === 2)) ? 15 : 0;

    const sthana = uchcha + saptavargaja + ojayugma + kendradi + drekkana;

    // 2. Dig Bala
    const zeroLon = cuspLon[digZeroCusp[c]];
    let digDist = Math.abs(norm360(p.longitudeDeg) - zeroLon);
    if (digDist > 180) digDist = 360 - digDist;
    const dig = digDist / 3;

    // 3. Kala Bala
    const dayRatio = distMid / 12.0;
    const nathonnata = c === 'Me' ? 60 : (['Su', 'Ju', 'Ve'].includes(c) ? 60 * dayRatio : 60 * (1 - dayRatio));
    // BPHS: Moon Paksha Bala is ALWAYS sunMoonDiff / 3 (full at Purnima, 0 at Amavasya).
    // Moon Paksha is counted 1x in Kala + 1x as Cheshta (total 2x, never 3x).
    // Sun Ayana is counted 1x in Kala + 1x as Cheshta (total 2x, never 3x).
    const paksha = (c === 'Mo' || isNaturalBenefic(c)) ? (sunMoonDiff / 3) : ((180 - sunMoonDiff) / 3);
    const tribhaga = (c === 'Ju' || c === tribhagaLord) ? 60 : 0;
    const vmah = (c === abdaLord ? 15 : 0) + (c === masaLord ? 30 : 0) + (c === varaLord ? 45 : 0) + (c === horaLord ? 60 : 0);
    const ayana = ayanaMap[c]; // Sun Ayana is 1x in Kala + 1x in Cheshta (total 2x per BPHS)
    const kala = nathonnata + paksha + tribhaga + vmah + ayana;

    // 4. Exact BPHS Cheshta Bala via Cheshta Kendra (Sun = Ayana, Moon = Paksha)
    let cheshta = 0;
    if (c === 'Su') {
      cheshta = ayanaMap.Su;
    } else if (c === 'Mo') {
      cheshta = sunMoonDiff / 3;
    } else {
      // Superior planets (Ma, Ju, Sa): Sighrocca = Mean Sun, Mean = planet mean
      // Inferior planets (Me, Ve): Sighrocca = planet heliocentric mean, Mean = Mean Sun
      const sighrocca = (c === 'Me' || c === 'Ve') ? meanSidLon[c] : meanSidLon.Su;
      const meanLon = (c === 'Me' || c === 'Ve') ? meanSidLon.Su : meanSidLon[c];
      // Circular midpoint of MeanLon and TrueLon
      let diffMT = norm360(p.longitudeDeg - meanLon);
      if (diffMT > 180) diffMT -= 360;
      const midLon = norm360(meanLon + diffMT / 2);
      let ck = norm360(sighrocca - midLon);
      if (ck > 180) ck = 360 - ck;
      cheshta = ck / 3;
    }

    // 5. Naisargika Bala
    const naisargika = NAISARGIKA_BALA[c];

    // 6. Exact BPHS Ch. 27 / Sripati Drik Bala:
    // Natural benefics add (+), malefics subtract (-); all 7 planets contribute 1/4 (0.25x) in planetary Drik Bala
    let drik = 0;
    for (const oc of PLANET_CODES_7) {
      if (oc === c) continue;
      const aspDeg = norm360(p.longitudeDeg - planets[oc].longitudeDeg);
      const vir = bphsDrishtiVirupas(oc, aspDeg);
      const mult = 0.25;
      drik += (isNaturalBenefic(oc) ? 1 : -1) * vir * mult;
    }

    const totalVirupas = Math.max(60, sthana + dig + kala + cheshta + naisargika + drik);
    const totalRupas = totalVirupas / 60;
    const reqRupas = SHADBALA_REQUIRED_RUPAS[c];
    const ratio = totalRupas / reqRupas;

    result[c] = {
      sthana: Math.round(sthana * 10) / 10,
      dig: Math.round(dig * 10) / 10,
      kala: Math.round(kala * 10) / 10,
      cheshta: Math.round(cheshta * 10) / 10,
      naisargika: Math.round(naisargika * 10) / 10,
      drik: Math.round(drik * 10) / 10,
      totalVirupas: Math.round(totalVirupas * 10) / 10,
      totalRupas: Math.round(totalRupas * 100) / 100,
      requiredRupas: reqRupas,
      ratio: Math.round(ratio * 100) / 100
    };
  }
  return result;
}


/**
 * Classical BPHS Ch. 27 Bhavabala (for all 12 houses):
 *  - Bhavadhipati Bala: Shadbala totalVirupas of the house cusp's sign lord
 *  - Bhava Dig Bala: Directional strength based on sign nature (Nara/Jalachara/Chatushpada/Keeta)
 *  - Bhava Drishti Bala: Aspectual strength on Bhava Madhya (Ju & Me +1.0x; Ve & waxing Mo +0.25x; malefics -0.25x)
 */
function calcBhavbala(chart, shadbala) {
  if (!chart || !chart.lagna || !chart.planets) {
    throw new Error('calcBhavbala: valid chart with lagna and planets is required.');
  }
  const { lagna, planets, vargas, sripati, meta } = chart;
  const sb = shadbala || chart.shadbala || calcShadbala(lagna, planets, vargas, sripati, meta);

  const sunLon = planets.Su?.longitudeDeg ?? 0;
  const moonLon = planets.Mo?.longitudeDeg ?? 0;
  let sunMoonDiff = norm360(moonLon - sunLon);
  if (sunMoonDiff > 180) sunMoonDiff = 360 - sunMoonDiff;

  const isNaturalBenefic = (code) => {
    if (code === 'Ju' || code === 'Ve') return true;
    if (code === 'Mo') return sunMoonDiff >= 90;
    return false;
  };

  // Cardinal cusps (1, 4, 7, 10) for Bhava Dig Bala zero-strength reference points
  const getCuspLon = (h) => {
    const sLon = sripati?.bhavas?.[h - 1]?.madhyaLon;
    return Number.isFinite(sLon) ? norm360(sLon) : norm360(lagna.longitudeDeg + (h - 1) * 30);
  };
  const cardinalCuspLon = {
    1: getCuspLon(1),
    4: getCuspLon(4),
    7: getCuspLon(7),
    10: getCuspLon(10)
  };

  // BPHS Ch. 27.26-28: Zero-strength house cusp by sign category
  // Nara (3, 6, 7, 11, Sag 0-15) -> peak H1, zero H7
  // Jalachara (4, 12, Cap 15-30) -> peak H4, zero H10
  // Chatushpada (1, 2, 5, Sag 15-30, Cap 0-15) -> peak H10, zero H4
  // Keeta (8) -> peak H7, zero H1
  const getDigZeroHouse = (signNum, degInSign) => {
    if ([3, 6, 7, 11].includes(signNum) || (signNum === 9 && degInSign < 15)) return 7;
    if ([4, 12].includes(signNum) || (signNum === 10 && degInSign >= 15)) return 10;
    if (signNum === 8) return 1;
    return 4;
  };

  const houses = [];
  for (let h = 1; h <= 12; h++) {
    const cuspLon = getCuspLon(h);
    const signNum = Math.floor(cuspLon / 30) + 1;
    const degInSign = cuspLon % 30;
    const lordCode = SIGN_LORDS[signNum];

    // 1. Bhavadhipati Bala (in Virupas)
    const bhavadhipatiBala = sb?.[lordCode]?.totalVirupas ?? 0;

    // 2. Bhava Dig Bala (0..60 Virupas)
    const zeroHouse = getDigZeroHouse(signNum, degInSign);
    let digDist = Math.abs(cuspLon - cardinalCuspLon[zeroHouse]);
    if (digDist > 180) digDist = 360 - digDist;
    const bhavaDigBala = digDist / 3;

    // 3. Bhava Drishti Bala (Virupas)
    let bhavaDrishtiBala = 0;
    for (const oc of PLANET_CODES_7) {
      if (!planets[oc] || !Number.isFinite(planets[oc].longitudeDeg)) continue;
      const aspDeg = norm360(cuspLon - planets[oc].longitudeDeg);
      const vir = bphsDrishtiVirupas(oc, aspDeg);
      if (oc === 'Ju' || oc === 'Me') {
        bhavaDrishtiBala += vir;
      } else {
        bhavaDrishtiBala += (isNaturalBenefic(oc) ? 0.25 : -0.25) * vir;
      }
    }

    const totalVirupas = bhavadhipatiBala + bhavaDigBala + bhavaDrishtiBala;
    const totalRupas = totalVirupas / 60;

    let strengthLabel, strengthLabelHi;
    if (totalRupas >= 8.0) {
      strengthLabel = 'Very Strong';
      strengthLabelHi = 'अति बली';
    } else if (totalRupas >= 7.0) {
      strengthLabel = 'Strong';
      strengthLabelHi = 'बली';
    } else if (totalRupas >= 6.0) {
      strengthLabel = 'Moderate';
      strengthLabelHi = 'मध्यम';
    } else {
      strengthLabel = 'Weak';
      strengthLabelHi = 'दुर्बल';
    }

    houses.push({
      house: h,
      houseNumber: h,
      signNum,
      lordCode,
      lordHi: PLANET_NAME_HI[lordCode],
      cuspLon: Math.round(cuspLon * 100) / 100,
      bhavadhipatiBala: Math.round(bhavadhipatiBala * 10) / 10,
      bhavaDigBala: Math.round(bhavaDigBala * 10) / 10,
      bhavaDrishtiBala: Math.round(bhavaDrishtiBala * 10) / 10,
      virupas: Math.round(totalVirupas * 10) / 10,
      rupas: Math.round(totalRupas * 100) / 100,
      strengthLabel,
      strengthLabelHi,
      rank: 0
    });
  }

  // Assign rank (1 = strongest, 12 = weakest)
  const ranked = [...houses].sort((a, b) => b.virupas - a.virupas);
  ranked.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  const byHouse = {};
  for (const h of houses) byHouse[h.houseNumber] = h;

  return {
    houses,
    byHouse,
    strongestHouse: ranked[0],
    weakestHouse: ranked[ranked.length - 1]
  };
}

/**
 * Compute Pratyantardashas for any given Antardasha period on demand
 */
function calcPratyantardashas(adLord, adRawStartUtc, adEndUtc, birthUtcIso) {
  const startMs = Date.parse(adRawStartUtc);
  const endMs = Date.parse(adEndUtc);
  const birthMs = Date.parse(birthUtcIso);
  const totalMs = endMs - startMs;
  const startIdx = VIMSHOTTARI_ORDER.indexOf(adLord);
  const list = [];
  let cursor = startMs;
  for (let i = 0; i < 9; i++) {
    const pLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const dur = (totalMs * VIMSHOTTARI_YEARS[pLord]) / 120;
    const pEnd = cursor + dur;
    if (pEnd > birthMs) {
      list.push({
        lordCode: pLord,
        lordHi: PLANET_NAME_HI[pLord],
        lordShortHi: PLANET_SHORT_HI[pLord],
        startUtc: new Date(Math.max(cursor, birthMs)).toISOString(),
        endUtc: new Date(pEnd).toISOString()
      });
    }
    cursor = pEnd;
  }
  return list;
}

/**
 * Enrich a calculated chart object with all classical shastra tables (Pages 2-9 of PL9 PDF).
 */
function enrichChartWithShastra(chart, mcLon, getSignInfo) {
  const d1Signs = {};
  for (const c of PLANET_CODES_9) d1Signs[c] = chart.planets[c].signNum;

  // Enrich Lagna & 9 planets with KP lords, speedDMS, dignity, Baladi Avastha, Chara Karaka
  const charaKarakas = calcCharaKarakas(chart.planets);
  chart.lagna.kp = calcKpLords(chart.lagna.longitudeDeg);
  chart.lagna.signLordHi = PLANET_SHORT_HI[SIGN_LORDS[chart.lagna.signNum]];
  chart.lagna.nakLordHi = PLANET_SHORT_HI[chart.lagna.nakshatraLord];

  for (const c of PLANET_CODES_9) {
    const p = chart.planets[c];
    p.speedDms = formatSpeedDMS(p.speedDegPerDay);
    p.kp = calcKpLords(p.longitudeDeg);
    p.signLordHi = PLANET_SHORT_HI[SIGN_LORDS[p.signNum]];
    p.nakLordHi = PLANET_SHORT_HI[p.nakshatraLord];
    p.dignity = evaluateDignity(c, p.signNum, p.signDegree, d1Signs);
    p.baladiAvastha = getBaladiAvastha(p.signNum, p.signDegree);
    p.charaKaraka = charaKarakas[c] || null;
  }

  const avakahada = calcAvakahada(chart.lagna, chart.planets.Mo);
  const panchang = calcPanchang(chart.meta, chart.planets.Su, chart.planets.Mo, chart.vimshottari);
  const sripati = calcSripatiBhava(chart.lagna.longitudeDeg, mcLon, chart.planets, getSignInfo);
  const { vargaDignity, vimshopak } = calcShodashvargaAnalysis(chart.planets, chart.vargas);
  const shadbala = calcShadbala(chart.lagna, chart.planets, chart.vargas, sripati, chart.meta);

  // Attach Pratyantardasha to every Antardasha in Vimshottari
  for (const md of chart.vimshottari.mahadashas) {
    for (const ad of md.antardashas) {
      ad.pratyantardashas = calcPratyantardashas(ad.lordCode, ad.rawStartUtc, ad.endUtc, chart.meta.utcIso);
    }
  }

  chart.avakahada = avakahada;
  chart.panchang = panchang;
  chart.sripati = sripati;
  chart.vargaDignity = vargaDignity;
  chart.vimshopak = vimshopak;
  chart.shadbala = shadbala;
  chart.bhavbala = calcBhavbala(chart, shadbala);
  chart.charaKarakas = charaKarakas;

  return chart;
}

module.exports = {
  enrichChartWithShastra,
  calcKpLords,
  calcAvakahada,
  calcPanchang,
  calcSripatiBhava,
  calcShodashvargaAnalysis,
  calcShadbala,
  calcBhavbala,
  calcPratyantardashas
};

  };
  _factories["./phase4-calc"] = function (require, module, exports) {
'use strict';

/**
 * Astro Ankit Jyotish — Phase 4 Classical BPHS Computational Module
 *  1. Ashtakavarga (Bhinnashtakavarga BAV 7x12 + Sarvashtakavarga SAV = 337 bindus)
 *  2. Classical Yoga & Dosha Detector (Panchamahapurusha, Gajakesari, Rajayoga, Vipareeta,
 *     Neechabhanga, Budhaditya, Chandra-Mangal, Amala, Adhi, Kaalsarpa, Kemadruma, Manglik)
 *  3. 36-Guna Ashtakoota Kundli Milan + Manglik Compatibility
 *  4. Live Gochar (Transit) Analysis vs Natal Lagna & Natal Moon + Sade Sati / Dhaiya
 */

const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
const SIGN_LORDS = [null, 'Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];
const SIGN_NAMES_HI = [
  '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
];
const PLANET_NAME_HI = {
  Asc: 'लग्न', Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध', Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
};

/**
 * 1. BPHS Bhinnashtakavarga Benefic Place Tables (1-indexed relative houses from each contributor)
 * Total bindus: Su=48, Mo=49, Ma=39, Me=54, Ju=56, Ve=52, Sa=39 => Grand Total = 337
 */
const BAV_TABLES = {
  Su: {
    Su:  [1, 2, 4, 7, 8, 9, 10, 11],
    Mo:  [3, 6, 10, 11],
    Ma:  [1, 2, 4, 7, 8, 9, 10, 11],
    Me:  [3, 5, 6, 9, 10, 11, 12],
    Ju:  [5, 6, 9, 11],
    Ve:  [6, 7, 12],
    Sa:  [1, 2, 4, 7, 8, 9, 10, 11],
    Asc: [3, 4, 6, 10, 11, 12]
  },
  Mo: {
    Su:  [3, 6, 7, 8, 10, 11],
    Mo:  [1, 3, 6, 7, 10, 11],
    Ma:  [2, 3, 5, 6, 9, 10, 11],
    Me:  [1, 3, 4, 5, 7, 8, 10, 11],
    Ju:  [1, 4, 7, 8, 10, 11, 12],
    Ve:  [3, 4, 5, 7, 9, 10, 11],
    Sa:  [3, 5, 6, 11],
    Asc: [3, 6, 10, 11]
  },
  Ma: {
    Su:  [3, 5, 6, 10, 11],
    Mo:  [3, 6, 11],
    Ma:  [1, 2, 4, 7, 8, 10, 11],
    Me:  [3, 5, 6, 11],
    Ju:  [6, 10, 11, 12],
    Ve:  [6, 8, 11, 12],
    Sa:  [1, 4, 7, 8, 9, 10, 11],
    Asc: [1, 3, 6, 10, 11]
  },
  Me: {
    Su:  [5, 6, 9, 11, 12],
    Mo:  [2, 4, 6, 8, 10, 11],
    Ma:  [1, 2, 4, 7, 8, 9, 10, 11],
    Me:  [1, 3, 5, 6, 9, 10, 11, 12],
    Ju:  [6, 8, 11, 12],
    Ve:  [1, 2, 3, 4, 5, 8, 9, 11],
    Sa:  [1, 2, 4, 7, 8, 9, 10, 11],
    Asc: [1, 2, 4, 6, 8, 10, 11]
  },
  Ju: {
    Su:  [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Mo:  [2, 5, 7, 9, 11],
    Ma:  [1, 2, 4, 7, 8, 10, 11],
    Me:  [1, 2, 4, 5, 6, 9, 10, 11],
    Ju:  [1, 2, 3, 4, 7, 8, 10, 11],
    Ve:  [2, 5, 6, 9, 10, 11],
    Sa:  [3, 5, 6, 12],
    Asc: [1, 2, 4, 5, 6, 7, 9, 10, 11]
  },
  Ve: {
    Su:  [8, 11, 12],
    Mo:  [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Ma:  [3, 5, 6, 9, 11, 12],
    Me:  [3, 5, 6, 9, 11],
    Ju:  [5, 8, 9, 10, 11],
    Ve:  [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Sa:  [3, 4, 5, 8, 9, 10, 11],
    Asc: [1, 2, 3, 4, 5, 8, 9, 11]
  },
  Sa: {
    Su:  [1, 2, 4, 7, 8, 10, 11],
    Mo:  [3, 6, 11],
    Ma:  [3, 5, 6, 10, 11, 12],
    Me:  [6, 8, 9, 10, 11, 12],
    Ju:  [5, 6, 11, 12],
    Ve:  [6, 11, 12],
    Sa:  [3, 5, 6, 11],
    Asc: [1, 3, 4, 6, 10, 11]
  }
};

function calcAshtakavarga(lagna, planets) {
  const refSign = { Asc: lagna.signNum };
  for (const c of PLANET_CODES_7) refSign[c] = planets[c].signNum;

  const bavBySign = {}; // planet -> array[12] (index 0 = Aries .. 11 = Pisces)
  const bavByHouse = {}; // planet -> array[12] (index 0 = House 1 .. 11 = House 12)
  const savBySign = new Array(12).fill(0);
  const planetTotals = {};

  for (const pCode of PLANET_CODES_7) {
    const arr = new Array(12).fill(0);
    const rules = BAV_TABLES[pCode];
    for (const [contrib, relHouses] of Object.entries(rules)) {
      const baseSign = refSign[contrib];
      for (const h of relHouses) {
        const targetSignIdx = (baseSign - 1 + (h - 1)) % 12;
        arr[targetSignIdx] += 1;
      }
    }
    bavBySign[pCode] = arr;
    planetTotals[pCode] = arr.reduce((a, b) => a + b, 0);
    for (let i = 0; i < 12; i++) savBySign[i] += arr[i];

    // Rotate to House 1..12 order relative to Lagna
    const hArr = [];
    for (let h = 0; h < 12; h++) {
      const sIdx = (lagna.signNum - 1 + h) % 12;
      hArr.push(arr[sIdx]);
    }
    bavByHouse[pCode] = hArr;
  }

  const savByHouse = [];
  for (let h = 0; h < 12; h++) {
    const sIdx = (lagna.signNum - 1 + h) % 12;
    savByHouse.push({
      house: h + 1,
      signNum: sIdx + 1,
      signHi: SIGN_NAMES_HI[sIdx + 1],
      bindus: savBySign[sIdx]
    });
  }

  const grandTotal = savBySign.reduce((a, b) => a + b, 0);
  return { bavBySign, bavByHouse, savBySign, savByHouse, planetTotals, grandTotal };
}

/**
 * 2. Classical BPHS Yoga & Dosha Detector
 */
const EXALT_SIGN = { Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7 };
const DEBIL_SIGN = { Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1 };
const OWN_SIGNS = { Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11] };

function relHouse(fromSign, toSign) {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function getHouseLord(lagnaSign, houseNum) {
  const s = ((lagnaSign - 1 + (houseNum - 1)) % 12) + 1;
  return SIGN_LORDS[s];
}

function detectManglik(chart) {
  const maFromLagna = chart.planets.Ma.houseNumber;
  const maFromMoon = relHouse(chart.planets.Mo.signNum, chart.planets.Ma.signNum);
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const fromLagna = manglikHouses.includes(maFromLagna);
  const fromMoon = manglikHouses.includes(maFromMoon);

  // Common classical cancellations (Bhanga)
  const cancellations = [];
  const maSign = chart.planets.Ma.signNum;
  if ([1, 8, 10].includes(maSign)) cancellations.push('मंगल स्वराशि या उच्च राशि में');
  const juToMa = relHouse(chart.planets.Ju.signNum, maSign);
  if ([1, 5, 7, 9].includes(juToMa)) cancellations.push('गुरु की शुभ युति या दृष्टि');
  const saHouse = chart.planets.Sa.houseNumber;
  if (manglikHouses.includes(saHouse)) cancellations.push('शनि भी मांगलिक भाव में स्थित');

  const isManglik = fromLagna || fromMoon;
  const level = !isManglik ? 'अमांगलिक' : (cancellations.length ? 'आंशिक / दोष-भंग मांगलिक' : (fromLagna && fromMoon ? 'पूर्ण मांगलिक' : 'मांगलिक'));

  return {
    isManglik,
    fromLagna,
    fromMoon,
    maFromLagna,
    maFromMoon,
    cancellations,
    level
  };
}

function detectYogas(chart) {
  const yogas = [];
  const ascSign = chart.lagna.signNum;
  const p = chart.planets;

  // 1. Panchamahapurusha Yogas (Ma, Me, Ju, Ve, Sa in Kendra in Own/Exaltation)
  const pmpDefs = [
    ['Ma', 'रुचक महापुरुष योग', 'साहस, नेतृत्व, पराक्रम, भूमि-भवन और प्रशासनिक सफलता।'],
    ['Me', 'भद्र महापुरुष योग', 'तीव्र बुद्धि, वाक्पटुता, व्यापार, लेखन और विश्लेषणात्मक दक्षता।'],
    ['Ju', 'हंस महापुरुष योग', 'ज्ञान, धर्म, सम्मान, सलाहकार भूमिका और सात्त्विक समृद्धि।'],
    ['Ve', 'मालव्य महापुरुष योग', 'सौन्दर्य, कला, वाहन, भौतिक सुख और मधुर सम्बन्ध।'],
    ['Sa', 'शश महापुरुष योग', 'अनुशासन, दीर्घकालीन अधिकार, जनसमर्थन और श्रम से उच्च पद।']
  ];
  for (const [code, nameHi, desc] of pmpDefs) {
    const h = p[code].houseNumber;
    const sn = p[code].signNum;
    const isStrong = OWN_SIGNS[code].includes(sn) || EXALT_SIGN[code] === sn;
    if ([1, 4, 7, 10].includes(h) && isStrong) {
      yogas.push({
        nameHi,
        category: 'महापुरुष योग',
        type: 'shubh',
        planets: [PLANET_NAME_HI[code]],
        descriptionHi: `${PLANET_NAME_HI[code]} केन्द्र (भाव ${h}) में स्वराशि/उच्च होकर स्थित हैं। ${desc}`
      });
    }
  }

  // 2. Gajakesari Yoga (Jupiter in Kendra from Moon)
  const juFromMo = relHouse(p.Mo.signNum, p.Ju.signNum);
  if ([1, 4, 7, 10].includes(juFromMo)) {
    yogas.push({
      nameHi: 'गजकेसरी योग',
      category: 'शुभ योग',
      type: 'shubh',
      planets: ['चन्द्र', 'गुरु'],
      descriptionHi: `गुरु चन्द्रमा से केन्द्र (${juFromMo}वें भाव) में स्थित हैं। यश, विवेक, सम्मान और स्थायी उन्नति का कारक।`
    });
  }

  // 3. Budhaditya Yoga (Sun & Mercury in same sign)
  if (p.Su.signNum === p.Me.signNum) {
    yogas.push({
      nameHi: 'बुधादित्य योग',
      category: 'शुभ योग',
      type: 'shubh',
      planets: ['सूर्य', 'बुध'],
      descriptionHi: `सूर्य और बुध भाव ${p.Su.houseNumber} (${p.Su.signHi}) में युत हैं। बुद्धि, शिक्षा, प्रतिष्ठा और कार्यकुशलता में वृद्धि।`
    });
  }

  // 4. Chandra-Mangal Yoga (Moon & Mars conjunct or 1/7)
  const maFromMo = relHouse(p.Mo.signNum, p.Ma.signNum);
  if (maFromMo === 1 || maFromMo === 7) {
    yogas.push({
      nameHi: 'चन्द्र-मंगल योग',
      category: 'धन योग',
      type: 'shubh',
      planets: ['चन्द्र', 'मंगल'],
      descriptionHi: `चन्द्र और मंगल का ${maFromMo === 1 ? 'युति' : 'समसप्तक'} सम्बन्ध है। उद्यमशीलता और स्व-अर्जित धन का योग।`
    });
  }

  // 5. Amala Yoga (Natural benefic in 10th from Lagna or Moon)
  const benefics = ['Ju', 'Ve', 'Me'];
  const amalaPlanets = benefics.filter(c => p[c].houseNumber === 10 || relHouse(p.Mo.signNum, p[c].signNum) === 10);
  if (amalaPlanets.length) {
    yogas.push({
      nameHi: 'अमला योग',
      category: 'शुभ योग',
      type: 'shubh',
      planets: amalaPlanets.map(c => PLANET_NAME_HI[c]),
      descriptionHi: `दशम भाव में शुभ ग्रह (${amalaPlanets.map(c => PLANET_NAME_HI[c]).join(', ')}) की स्थिति से स्वच्छ कीर्ति और कर्मक्षेत्र में सम्मान।`
    });
  }

  // 6. Kendra-Trikona Rajayoga (conjunction of a Kendra lord 1,4,7,10 and Trikona lord 1,5,9)
  const kendraLords = [...new Set([1, 4, 7, 10].map(h => getHouseLord(ascSign, h)))];
  const trikonaLords = [...new Set([1, 5, 9].map(h => getHouseLord(ascSign, h)))];
  const seenPairs = new Set();
  for (const kl of kendraLords) {
    for (const tl of trikonaLords) {
      if (kl === tl) continue;
      const pairKey = [kl, tl].sort().join('-');
      if (seenPairs.has(pairKey)) continue;
      if (p[kl].signNum === p[tl].signNum) {
        seenPairs.add(pairKey);
        yogas.push({
          nameHi: 'केन्द्र-त्रिकोण राजयोग',
          category: 'राजयोग',
          type: 'rajayoga',
          planets: [PLANET_NAME_HI[kl], PLANET_NAME_HI[tl]],
          descriptionHi: `केन्द्रेश ${PLANET_NAME_HI[kl]} और त्रिकोणेश ${PLANET_NAME_HI[tl]} की भाव ${p[kl].houseNumber} (${p[kl].signHi}) में युति—पद, प्रतिष्ठा और भाग्यवृद्धि।`
        });
      }
    }
  }

  // 7. Vipareeta Rajayoga (6th/8th/12th lord in 6th/8th/12th)
  const vryMap = [
    [6, 'हर्ष विपरीत राजयोग', 'शत्रुओं पर विजय, स्वास्थ्य और साहस से सफलता।'],
    [8, 'सरल विपरीत राजयोग', 'संकटों से उबरने की शक्ति, गूढ़ ज्ञान और दीर्घायु।'],
    [12, 'विमल विपरीत राजयोग', 'मितव्ययिता, स्वतंत्र जीवन और आध्यात्मिक/विदेश लाभ।']
  ];
  for (const [hNum, nameHi, desc] of vryMap) {
    const lord = getHouseLord(ascSign, hNum);
    if ([6, 8, 12].includes(p[lord].houseNumber)) {
      yogas.push({
        nameHi,
        category: 'विपरीत राजयोग',
        type: 'rajayoga',
        planets: [PLANET_NAME_HI[lord]],
        descriptionHi: `${hNum}वें भाव का स्वामी ${PLANET_NAME_HI[lord]} त्रिक भाव (${p[lord].houseNumber}) में स्थित है। ${desc}`
      });
    }
  }

  // 8. Neechabhanga Rajayoga (Debilitated planet whose dispositor or exaltation lord is in Kendra from Lagna/Moon)
  for (const c of PLANET_CODES_7) {
    if (p[c].signNum === DEBIL_SIGN[c]) {
      const disp = SIGN_LORDS[p[c].signNum];
      const dispKendra = [1, 4, 7, 10].includes(p[disp].houseNumber) || [1, 4, 7, 10].includes(relHouse(p.Mo.signNum, p[disp].signNum));
      if (dispKendra) {
        yogas.push({
          nameHi: `नीचभंग राजयोग (${PLANET_NAME_HI[c]})`,
          category: 'राजयोग',
          type: 'rajayoga',
          planets: [PLANET_NAME_HI[c], PLANET_NAME_HI[disp]],
          descriptionHi: `नीचस्थ ${PLANET_NAME_HI[c]} का राशि स्वामी ${PLANET_NAME_HI[disp]} केन्द्र में स्थित है—प्रारंभिक संघर्ष के बाद उच्च सफलता।`
        });
      }
    }
  }

  // 9. Kemadruma Yoga check (No planet except Sun/Ra/Ke in 2nd or 12th from Moon, and not cancelled by Kendra from Lagna)
  const moSign = p.Mo.signNum;
  const nearMoon = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].some(c => {
    const r = relHouse(moSign, p[c].signNum);
    return r === 2 || r === 12 || r === 1;
  });
  if (!nearMoon) {
    const inKendra = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].some(c => [1, 4, 7, 10].includes(p[c].houseNumber));
    yogas.push({
      nameHi: inKendra ? 'केमद्रुम योग (भंग)' : 'केमद्रुम योग',
      category: 'दोष / सावधानी',
      type: inKendra ? 'neutral' : 'dosha',
      planets: ['चन्द्र'],
      descriptionHi: inKendra
        ? 'चन्द्रमा के द्वितीय व द्वादश भाव में कोई ग्रह नहीं है, किन्तु केन्द्र में ग्रह होने से केमद्रुम भंग हो रहा है।'
        : 'चन्द्रमा के 2nd/12th भाव में कोई ग्रह नहीं है—मानसिक अस्थिरता से बचने हेतु ध्यान व नियमित दिनचर्या उपयोगी।'
    });
  }

  // 10. Kaalsarpa Yoga (All 7 planets strictly between Rahu & Ketu longitudes)
  const raLon = p.Ra.longitudeDeg;
  const keLon = p.Ke.longitudeDeg;
  const arc = (a, b) => ((b - a + 360) % 360);
  const allRaToKe = PLANET_CODES_7.every(c => arc(raLon, p[c].longitudeDeg) < arc(raLon, keLon));
  const allKeToRa = PLANET_CODES_7.every(c => arc(keLon, p[c].longitudeDeg) < arc(keLon, raLon));
  if (allRaToKe || allKeToRa) {
    const ksNames = ['', 'अनन्त', 'कुलिक', 'वासुकि', 'शंखपाल', 'पद्म', 'महापद्म', 'तक्षक', 'कर्कोटक', 'शंखचूड़', 'घातक', 'विषधर', 'शेषनाग'];
    const ksType = ksNames[p.Ra.houseNumber] || '';
    yogas.push({
      nameHi: `${ksType} कालसर्प योग`,
      category: 'दोष / सावधानी',
      type: 'dosha',
      planets: ['राहु', 'केतु'],
      descriptionHi: `सभी सात ग्रह राहु (भाव ${p.Ra.houseNumber}) और केतु (भाव ${p.Ke.houseNumber}) के मध्य स्थित हैं।`
    });
  }

  // 11. Manglik Dosha
  const manglik = detectManglik(chart);
  yogas.push({
    nameHi: `मांगलिक स्थिति: ${manglik.level}`,
    category: 'विवाह / दोष',
    type: manglik.isManglik ? (manglik.cancellations.length ? 'neutral' : 'dosha') : 'shubh',
    planets: ['मंगल'],
    descriptionHi: manglik.isManglik
      ? `मंगल लग्न से ${manglik.maFromLagna}वें और चन्द्र से ${manglik.maFromMoon}वें भाव में है।${manglik.cancellations.length ? ` दोष-भंग कारण: ${manglik.cancellations.join(', ')}।` : ''}`
      : `मंगल लग्न से ${manglik.maFromLagna}वें और चन्द्र से ${manglik.maFromMoon}वें भाव में होने से कुंडली अमांगलिक है।`
  });

  return { yogas, manglik };
}

/**
 * 3. Classical 36-Guna Ashtakoota Kundli Milan
 */
const VARNA_RANK = [null, 3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4]; // 4=Brahmin, 3=Kshatriya, 2=Vaishya, 1=Shudra
const VARNA_HI = { 4: 'ब्राह्मण', 3: 'क्षत्रिय', 2: 'वैश्य', 1: 'शूद्र' };

const VASHYA_GROUP = [null, 'chatushpad', 'chatushpad', 'manav', 'jalchar', 'vanchar', 'manav', 'manav', 'keet', 'manav', 'jalchar', 'manav', 'jalchar'];
const VASHYA_HI = { chatushpad: 'चतुष्पद', manav: 'मानव', jalchar: 'जलचर', vanchar: 'वनचर', keet: 'कीट' };
const VASHYA_MATRIX = {
  manav:      { manav: 2, chatushpad: 1, jalchar: 0.5, vanchar: 0, keet: 1 },
  chatushpad: { manav: 1, chatushpad: 2, jalchar: 1, vanchar: 0.5, keet: 1 },
  jalchar:    { manav: 0.5, chatushpad: 1, jalchar: 2, vanchar: 1, keet: 1 },
  vanchar:    { manav: 0, chatushpad: 0.5, jalchar: 1, vanchar: 2, keet: 0 },
  keet:       { manav: 1, chatushpad: 1, jalchar: 1, vanchar: 0, keet: 2 }
};

// Yoni index per Nakshatra (0..26) -> 14 animals
const NAK_YONI_ID = [
  0, 1, 2, 3, 3, 4, 5, 2, 5,
  6, 6, 7, 8, 9, 8, 9, 10, 10,
  4, 11, 12, 11, 13, 0, 13, 7, 1
];
const YONI_NAME_HI = ['अश्व','गज','मेष','सर्प','श्वान','मार्जार','मूषक','गौ','महिष','व्याघ्र','मृग','वानर','नकुल','सिंह'];
const YONI_ENEMIES = [[0,8],[1,13],[2,11],[3,12],[4,10],[5,6],[7,9]];

const NAK_GANA_ID = [
  0,1,2,1,0,1,0,0,2, 2,1,1,0,2,0,2,0,2, 2,1,1,0,2,2,1,1,0
]; // 0=Dev, 1=Manushya, 2=Rakshasa
const GANA_HI = ['देव', 'मनुष्य', 'राक्षस'];

const NAK_NADI_ID = [
  0,1,2,2,1,0,0,1,2, 2,1,0,0,1,2,2,1,0, 0,1,2,2,1,0,0,1,2
]; // 0=Adi, 1=Madhya, 2=Antya
const NADI_HI = ['आदि', 'मध्य', 'अन्त्य'];

const NAT_REL = {
  Su: { F: ['Mo','Ma','Ju'], E: ['Ve','Sa'] },
  Mo: { F: ['Su','Me'], E: [] },
  Ma: { F: ['Su','Mo','Ju'], E: ['Me'] },
  Me: { F: ['Su','Ve'], E: ['Mo'] },
  Ju: { F: ['Su','Mo','Ma'], E: ['Me','Ve'] },
  Ve: { F: ['Me','Sa'], E: ['Su','Mo'] },
  Sa: { F: ['Me','Ve'], E: ['Su','Mo','Ma'] }
};
function natRel(a, b) {
  if (a === b) return 2;
  if (NAT_REL[a]?.F.includes(b)) return 1;
  if (NAT_REL[a]?.E.includes(b)) return -1;
  return 0;
}


const RASHI_NAMES_HI_MILAN = [
  null, 'मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुम्भ','मीन'
];
const NAK_NAMES_HI_MILAN = [
  'अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','अश्लेषा',
  'मघा','पूर्वाफाल्गुनी','उत्तराफाल्गुनी','हस्त','चित्रा','स्वाती','विशाखा','अनुराधा','ज्येष्ठा',
  'मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्वाभाद्रपद','उत्तराभाद्रपद','रेवती'
];
const NAK_SYLLABLES_108 = [
  ['चू','चे','चो','ला'], ['ली','लू','ले','लो'], ['अ','ई','उ','ए'], ['ओ','वा','वी','वू'],
  ['वे','वो','का','की'], ['कू','घ','ङ','छ'], ['के','को','हा','ही'], ['हू','हे','हो','डा'],
  ['डी','डू','डे','डो'], ['मा','मी','मू','मे'], ['मो','टा','टी','टू'], ['टे','टो','पा','पी'],
  ['पू','ष','ण','ठ'], ['पे','पो','रा','री'], ['रू','रे','रो','ता'], ['ती','तू','ते','तो'],
  ['ना','नी','नू','ने'], ['नो','या','यी','यू'], ['ये','यो','भा','भी'], ['भू','धा','फा','ढा'],
  ['भे','भो','जा','जी'], ['खी','खू','खे','खो'], ['गा','गी','गू','गे'], ['गो','सा','सी','सू'],
  ['से','सो','दा','दी'], ['दू','थ','झ','ञ'], ['दे','दो','चा','ची']
];

const NAMAKSHAR_EN_MAP = [
  ['chu','चू'],['che','चे'],['cho','चो'],['cha','चा'],['chi','ची'],
  ['la','ला'],['li','ली'],['lee','ली'],['lu','लू'],['loo','लू'],['le','ले'],['lo','लो'],
  ['khee','खी'],['khi','खी'],['khu','खू'],['khoo','खू'],['khe','खे'],['kho','खो'],
  ['chh','छ'],['gh','घ'],['bh','भा'],['bha','भा'],['bhi','भी'],['bhu','भू'],['bhe','भे'],['bho','भो'],
  ['dha','धा'],['dhaa','धा'],['th','थ'],['jh','झ'],['ph','फा'],['fa','फा'],['sh','ष'],
  ['va','वा'],['wa','वा'],['vi','वी'],['wi','वी'],['vu','वू'],['ve','वे'],['vo','वो'],
  ['ka','का'],['ki','की'],['ku','कू'],['ke','के'],['ko','को'],
  ['ha','हा'],['hi','ही'],['hu','हू'],['he','हे'],['ho','हो'],
  ['da','दा'],['di','दी'],['du','दू'],['de','दे'],['do','दो'],
  ['ma','मा'],['mi','मी'],['mu','मू'],['me','मे'],['mo','मो'],
  ['ta','ता'],['ti','ती'],['tu','तू'],['te','ते'],['to','तो'],
  ['pa','पा'],['pi','पी'],['pu','पू'],['pe','पे'],['po','पो'],
  ['ra','रा'],['ri','री'],['ru','रू'],['re','रे'],['ro','रो'],
  ['na','ना'],['ni','नी'],['nu','नू'],['ne','ने'],['no','नो'],
  ['ya','या'],['yi','यी'],['yu','यू'],['ye','ये'],['yo','यो'],
  ['ja','जा'],['ji','जी'],['ga','गा'],['gi','गी'],['gu','गू'],['ge','गे'],['go','गो'],
  ['sa','सा'],['si','सी'],['su','सू'],['se','से'],['so','सो'],
  ['pr','पी'],['kr','की'],['shri','सी'],['shr','सी'],
  ['aa','अ'],['ee','ई'],['oo','उ'],['ai','ए'],['au','ओ'],
  ['a','अ'],['i','ई'],['u','उ'],['e','ए'],['o','ओ'],
  ['c','चा'],['k','का'],['g','गा'],['j','जा'],['t','ता'],['d','दा'],
  ['n','ना'],['p','पा'],['b','भा'],['m','मा'],['y','या'],['r','रा'],
  ['l','ला'],['v','वा'],['w','वा'],['s','सा'],['h','हा']
];

const HI_CONSONANT_FALLBACK = {
  'क':'का', 'ख':'खी', 'ग':'गा', 'घ':'घ', 'च':'चा', 'छ':'छ',
  'ज':'जा', 'झ':'झ', 'ट':'टा', 'ठ':'ठ', 'ड':'डा', 'ढ':'ढा',
  'ण':'ण', 'त':'ता', 'थ':'थ', 'द':'दा', 'ध':'धा', 'न':'ना',
  'प':'पा', 'फ':'फा', 'ब':'भा', 'भ':'भा', 'म':'मा', 'य':'या',
  'र':'रा', 'ल':'ला', 'व':'वा', 'श':'सा', 'ष':'ष', 'स':'सा',
  'ह':'हा', 'आ':'अ', 'इ':'ई', 'ऊ':'उ', 'ऐ':'ए', 'औ':'ओ', 'ऋ':'री'
};

function resolveMoonFromNakPada(nakshatraNum, pada) {
  const n = Math.max(1, Math.min(27, Number(nakshatraNum) || 1));
  const p = Math.max(1, Math.min(4, Number(pada) || 1));
  const padaIdx0 = (n - 1) * 4 + (p - 1); // 0..107
  const signNum = Math.floor(padaIdx0 / 9) + 1; // 1..12
  const namakshar = NAK_SYLLABLES_108[n - 1][p - 1];
  return {
    signNum,
    signHi: RASHI_NAMES_HI_MILAN[signNum],
    nakshatraNum: n,
    nakshatraHi: NAK_NAMES_HI_MILAN[n - 1],
    pada: p,
    namakshar
  };
}

function resolveMoonFromNamaksharOrName(namaksharInput, fullNameInput) {
  const rawSyl = String(namaksharInput || '').trim();
  const rawName = String(fullNameInput || '').trim();
  const tryMatchSyllable = (txt) => {
    if (!txt) return null;
    // Direct exact or prefix match against 108 Hindi syllables (longest first)
    const pairs = [];
    for (let n = 0; n < 27; n++) {
      for (let p = 0; p < 4; p++) {
        pairs.push({ syl: NAK_SYLLABLES_108[n][p], n: n + 1, p: p + 1 });
      }
    }
    pairs.sort((a, b) => b.syl.length - a.syl.length);
    for (const item of pairs) {
      if (txt === item.syl || txt.startsWith(item.syl)) {
        return resolveMoonFromNakPada(item.n, item.p);
      }
    }
    // Check Devanagari first char + matra normalization (e.g. प्र -> पा, कि -> की, अ -> अ)
    const normHi = txt.replace(/[ंँः]/g, ''); // strip anusvara/chandrabindu
    for (const item of pairs) {
      if (normHi.startsWith(item.syl)) return resolveMoonFromNakPada(item.n, item.p);
    }
    // Short vowel -> long vowel mapping for common Hindi names (e.g. नि->नी, वि->वी, सु->सू, कु->कू, प्र->पी)
    const matraMap = { 'ि': 'ी', 'ु': 'ू', 'ै': 'े', 'ौ': 'ो' };
    if (normHi.length >= 2 && matraMap[normHi[1]]) {
      const alt = normHi[0] + matraMap[normHi[1]];
      for (const item of pairs) {
        if (alt === item.syl) return resolveMoonFromNakPada(item.n, item.p);
      }
    }
    const firstCh = normHi[0];
    if (HI_CONSONANT_FALLBACK[firstCh]) {
      const fb = HI_CONSONANT_FALLBACK[firstCh];
      for (const item of pairs) {
        if (fb === item.syl) return resolveMoonFromNakPada(item.n, item.p);
      }
    }
    // English / Hinglish phonetic matching (longest prefix first)
    const low = txt.toLowerCase().replace(/[^a-z]/g, '');
    if (low) {
      const sortedEn = [...NAMAKSHAR_EN_MAP].sort((a, b) => b[0].length - a[0].length);
      for (const [prefix, hiSyl] of sortedEn) {
        if (low.startsWith(prefix)) {
          for (const item of pairs) {
            if (item.syl === hiSyl) return resolveMoonFromNakPada(item.n, item.p);
          }
        }
      }
    }
    return null;
  };
  return tryMatchSyllable(rawSyl) || tryMatchSyllable(rawName) || resolveMoonFromNakPada(1, 1);
}

function calcAshtakootaMilan(boyChart, girlChart) {
  const bRoot = (boyChart && (boyChart.planets ? boyChart : (boyChart.chart || boyChart.chart_json))) || {};
  const gRoot = (girlChart && (girlChart.planets ? girlChart : (girlChart.chart || girlChart.chart_json))) || {};
  const bMo = bRoot.planets && bRoot.planets.Mo;
  const gMo = gRoot.planets && gRoot.planets.Mo;
  if (!bMo || !gMo) {
    throw new Error("calcAshtakootaMilan: valid boyChart and girlChart with planets.Mo are required");
  }
  const bSign = bMo.signNum, gSign = gMo.signNum;
  const bNak = bMo.nakshatraNum - 1, gNak = gMo.nakshatraNum - 1;

  // 1. Varna (Max 1)
  const bVarna = VARNA_RANK[bSign], gVarna = VARNA_RANK[gSign];
  const varnaPts = bVarna >= gVarna ? 1 : 0;

  // 2. Vashya (Max 2)
  const bVash = VASHYA_GROUP[bSign], gVash = VASHYA_GROUP[gSign];
  const vashyaPts = VASHYA_MATRIX[bVash]?.[gVash] ?? 1;

  // 3. Tara (Max 3)
  const t1 = ((gNak - bNak + 27) % 27) % 9; // 0-based -> 1..9
  const t2 = ((bNak - gNak + 27) % 27) % 9;
  const badTara = [2, 4, 6]; // 3rd Vipat, 5th Pratyak, 7th Naidhana (0-indexed: 2,4,6)
  const ok1 = !badTara.includes(t1);
  const ok2 = !badTara.includes(t2);
  const taraPts = (ok1 && ok2) ? 3 : ((ok1 || ok2) ? 1.5 : 0);

  // 4. Yoni (Max 4)
  const bYoni = NAK_YONI_ID[bNak], gYoni = NAK_YONI_ID[gNak];
  let yoniPts = 2;
  if (bYoni === gYoni) yoniPts = 4;
  else if (YONI_ENEMIES.some(([a, b]) => (a === bYoni && b === gYoni) || (b === bYoni && a === gYoni))) yoniPts = 0;
  else yoniPts = (Math.abs(bYoni - gYoni) % 3 === 0) ? 3 : 2;

  // 5. Graha Maitri (Max 5)
  const bLord = SIGN_LORDS[bSign], gLord = SIGN_LORDS[gSign];
  let maitriPts = 3;
  if (bLord === gLord) maitriPts = 5;
  else {
    const r1 = natRel(bLord, gLord), r2 = natRel(gLord, bLord);
    if (r1 === 1 && r2 === 1) maitriPts = 5;
    else if ((r1 === 1 && r2 === 0) || (r1 === 0 && r2 === 1)) maitriPts = 4;
    else if (r1 === 0 && r2 === 0) maitriPts = 3;
    else if ((r1 === 1 && r2 === -1) || (r1 === -1 && r2 === 1)) maitriPts = 1;
    else if ((r1 === 0 && r2 === -1) || (r1 === -1 && r2 === 0)) maitriPts = 0.5;
    else maitriPts = 0;
  }

  // 6. Gana (Max 6)
  const bGana = NAK_GANA_ID[bNak], gGana = NAK_GANA_ID[gNak];
  let ganaPts = 0;
  if (bGana === gGana) ganaPts = 6;
  else if ((bGana === 0 && gGana === 1) || (bGana === 1 && gGana === 0)) ganaPts = 5;
  else if (bGana === 2 && gGana === 0) ganaPts = 1;
  else ganaPts = 0;

  // 7. Bhakoot (Max 7)
  const bToG = relHouse(bSign, gSign);
  const badBhakoot = [2, 12, 5, 9, 6, 8].includes(bToG);
  const bhakootPts = badBhakoot ? 0 : 7;

  // 8. Nadi (Max 8)
  const bNadi = NAK_NADI_ID[bNak], gNadi = NAK_NADI_ID[gNak];
  const nadiPts = bNadi !== gNadi ? 8 : 0;

  const kootas = [
    { nameHi: 'वर्ण', max: 1, obtained: varnaPts, boy: VARNA_HI[bVarna], girl: VARNA_HI[gVarna] },
    { nameHi: 'वश्य', max: 2, obtained: vashyaPts, boy: VASHYA_HI[bVash], girl: VASHYA_HI[gVash] },
    { nameHi: 'तारा', max: 3, obtained: taraPts, boy: bMo.nakshatraHi, girl: gMo.nakshatraHi },
    { nameHi: 'योनि', max: 4, obtained: yoniPts, boy: YONI_NAME_HI[bYoni], girl: YONI_NAME_HI[gYoni] },
    { nameHi: 'ग्रह मैत्री', max: 5, obtained: maitriPts, boy: PLANET_NAME_HI[bLord], girl: PLANET_NAME_HI[gLord] },
    { nameHi: 'गण', max: 6, obtained: ganaPts, boy: GANA_HI[bGana], girl: GANA_HI[gGana] },
    { nameHi: 'भकूट', max: 7, obtained: bhakootPts, boy: bMo.signHi, girl: gMo.signHi },
    { nameHi: 'नाड़ी', max: 8, obtained: nadiPts, boy: NADI_HI[bNadi], girl: NADI_HI[gNadi] }
  ];

  const totalObtained = Math.round(kootas.reduce((s, k) => s + k.obtained, 0) * 10) / 10;
  const hasBoyFull = Boolean(boyChart?.planets?.Ma && boyChart?.lagna);
  const hasGirlFull = Boolean(girlChart?.planets?.Ma && girlChart?.lagna);
  const boyManglik = hasBoyFull ? detectManglik(boyChart) : { isManglik: false, level: 'मांगलिक हेतु पूर्ण कुंडली आवश्यक', cancellations: [], notApplicable: true };
  const girlManglik = hasGirlFull ? detectManglik(girlChart) : { isManglik: false, level: 'मांगलिक हेतु पूर्ण कुंडली आवश्यक', cancellations: [], notApplicable: true };
  const manglikApplicable = hasBoyFull && hasGirlFull;
  const manglikMatchOk = !manglikApplicable ? true : (
    (boyManglik.isManglik === girlManglik.isManglik) ||
    (boyManglik.isManglik && boyManglik.cancellations.length > 0) ||
    (girlManglik.isManglik && girlManglik.cancellations.length > 0)
  );

  let verdictHi = 'विचारणीय (18 गुण से कम)';
  let verdictClass = 'weak';
  if (totalObtained >= 28) { verdictHi = 'अति उत्तम मिलान (श्रेष्ठ)'; verdictClass = 'strong'; }
  else if (totalObtained >= 24) { verdictHi = 'उत्तम मिलान'; verdictClass = 'strong'; }
  else if (totalObtained >= 18) { verdictHi = 'मध्यम / ग्राह्य मिलान'; verdictClass = 'good'; }

  return {
    kootas,
    totalObtained,
    totalMax: 36,
    verdictHi,
    verdictClass,
    nadiDosha: nadiPts === 0,
    bhakootDosha: bhakootPts === 0,
    boyManglik,
    girlManglik,
    manglikApplicable,
    manglikMatchOk
  };
}

/**
 * 4. Gochar (Transit) Analysis vs Natal Lagna & Natal Moon
 */
function analyzeGochar(natalChart, transitChart) {
  const natalAscSign = natalChart.lagna.signNum;
  const natalMoonSign = natalChart.planets.Mo.signNum;
  const rows = PLANET_CODES_9.map(code => {
    const tp = transitChart.planets[code];
    const fromLagna = relHouse(natalAscSign, tp.signNum);
    const fromMoon = relHouse(natalMoonSign, tp.signNum);
    return {
      planetCode: code,
      nameHi: tp.nameHi,
      shortHi: tp.shortHi,
      signNum: tp.signNum,
      signHi: tp.signHi,
      dms: tp.dms,
      nakshatraHi: tp.nakshatraHi,
      pada: tp.pada,
      retrograde: tp.retrograde,
      fromLagna,
      fromMoon
    };
  });

  // Saturn Sade Sati / Dhaiya from Natal Moon
  const saFromMoon = relHouse(natalMoonSign, transitChart.planets.Sa.signNum);
  let sadeSatiHi = 'साढ़ेसाती या ढैय्या नहीं है';
  let sadeSatiActive = false;
  if (saFromMoon === 12) { sadeSatiHi = 'शनि साढ़ेसाती — प्रथम चरण (उदय चरण · द्वादश भाव)'; sadeSatiActive = true; }
  else if (saFromMoon === 1) { sadeSatiHi = 'शनि साढ़ेसाती — द्वितीय चरण (शिखर चरण · चन्द्र राशि पर)'; sadeSatiActive = true; }
  else if (saFromMoon === 2) { sadeSatiHi = 'शनि साढ़ेसाती — तृतीय चरण (अस्त चरण · द्वितीय भाव)'; sadeSatiActive = true; }
  else if (saFromMoon === 4) { sadeSatiHi = 'शनि ढैय्या — चतुर्थ भाव (कंटक शनि)'; sadeSatiActive = true; }
  else if (saFromMoon === 8) { sadeSatiHi = 'शनि ढैय्या — अष्टम भाव (अष्टम शनि)'; sadeSatiActive = true; }

  const juFromMoon = relHouse(natalMoonSign, transitChart.planets.Ju.signNum);
  const guruFavorable = [2, 5, 7, 9, 11].includes(juFromMoon);
  const guruNoteHi = `गोचर गुरु चन्द्र राशि से ${juFromMoon}वें भाव (${transitChart.planets.Ju.signHi}) में — ${guruFavorable ? 'शुभ गोचर' : 'सामान्य गोचर'}`;

  return {
    rows,
    sadeSatiHi,
    sadeSatiActive,
    guruNoteHi,
    guruFavorable
  };
}

module.exports = {
  calcAshtakavarga,
  detectYogas,
  detectManglik,
  calcAshtakootaMilan,
  resolveMoonFromNakPada,
  resolveMoonFromNamaksharOrName,
  analyzeGochar
};

  };
  _factories["./vedic-engine"] = function (require, module, exports) {
'use strict';

/**
 * Astro Ankit Jyotish — Offline Vedic Astrology Calculation Engine (Phase 2)
 * Independent implementation powered by Swiss Ephemeris (swisseph-wasm).
 * Defaults aligned to Parashara's Light 9.0 reference profile:
 *   - Ayanamsa: true_citra (शुद्ध चित्रपक्षीय / SE_SIDM_TRUE_CITRA)
 *   - Nodes: true (स्पष्ट राहु-केतु / SE_TRUE_NODE)
 *   - Zodiac: sidereal (निरयन)
 *   - House System: whole_sign (पूर्ण राशि)
 */

const ENGINE_NAME = 'astro-ankit-swisseph-wasm';
const ENGINE_VERSION = '4.0.0';
const { enrichChartWithShastra } = require('./shastra-calc');
const { calcAshtakavarga, detectYogas } = require('./phase4-calc');

const RASHIS = [
  { num: 1, code: 'ARIES', en: 'Aries', hi: 'मेष', lord: 'Ma' },
  { num: 2, code: 'TAURUS', en: 'Taurus', hi: 'वृषभ', lord: 'Ve' },
  { num: 3, code: 'GEMINI', en: 'Gemini', hi: 'मिथुन', lord: 'Me' },
  { num: 4, code: 'CANCER', en: 'Cancer', hi: 'कर्क', lord: 'Mo' },
  { num: 5, code: 'LEO', en: 'Leo', hi: 'सिंह', lord: 'Su' },
  { num: 6, code: 'VIRGO', en: 'Virgo', hi: 'कन्या', lord: 'Me' },
  { num: 7, code: 'LIBRA', en: 'Libra', hi: 'तुला', lord: 'Ve' },
  { num: 8, code: 'SCORPIO', en: 'Scorpio', hi: 'वृश्चिक', lord: 'Ma' },
  { num: 9, code: 'SAGITTARIUS', en: 'Sagittarius', hi: 'धनु', lord: 'Ju' },
  { num: 10, code: 'CAPRICORN', en: 'Capricorn', hi: 'मकर', lord: 'Sa' },
  { num: 11, code: 'AQUARIUS', en: 'Aquarius', hi: 'कुम्भ', lord: 'Sa' },
  { num: 12, code: 'PISCES', en: 'Pisces', hi: 'मीन', lord: 'Ju' }
];

const NAKSHATRAS = [
  { num: 1, code: 'ASHWINI', en: 'Ashwini', hi: 'अश्विनी', lord: 'Ke' },
  { num: 2, code: 'BHARANI', en: 'Bharani', hi: 'भरणी', lord: 'Ve' },
  { num: 3, code: 'KRITTIKA', en: 'Krittika', hi: 'कृत्तिका', lord: 'Su' },
  { num: 4, code: 'ROHINI', en: 'Rohini', hi: 'रोहिणी', lord: 'Mo' },
  { num: 5, code: 'MRIGASHIRA', en: 'Mrigashira', hi: 'मृगशिरा', lord: 'Ma' },
  { num: 6, code: 'ARDRA', en: 'Ardra', hi: 'आर्द्रा', lord: 'Ra' },
  { num: 7, code: 'PUNARVASU', en: 'Punarvasu', hi: 'पुनर्वसु', lord: 'Ju' },
  { num: 8, code: 'PUSHYA', en: 'Pushya', hi: 'पुष्य', lord: 'Sa' },
  { num: 9, code: 'ASHLESHA', en: 'Ashlesha', hi: 'आश्लेषा', lord: 'Me' },
  { num: 10, code: 'MAGHA', en: 'Magha', hi: 'मघा', lord: 'Ke' },
  { num: 11, code: 'PURVA_PHALGUNI', en: 'Purva Phalguni', hi: 'पूर्वाफाल्गुनी', lord: 'Ve' },
  { num: 12, code: 'UTTARA_PHALGUNI', en: 'Uttara Phalguni', hi: 'उत्तराफाल्गुनी', lord: 'Su' },
  { num: 13, code: 'HASTA', en: 'Hasta', hi: 'हस्त', lord: 'Mo' },
  { num: 14, code: 'CHITRA', en: 'Chitra', hi: 'चित्रा', lord: 'Ma' },
  { num: 15, code: 'SWATI', en: 'Swati', hi: 'स्वाती', lord: 'Ra' },
  { num: 16, code: 'VISHAKHA', en: 'Vishakha', hi: 'विशाखा', lord: 'Ju' },
  { num: 17, code: 'ANURADHA', en: 'Anuradha', hi: 'अनुराधा', lord: 'Sa' },
  { num: 18, code: 'JYESHTHA', en: 'Jyeshtha', hi: 'ज्येष्ठा', lord: 'Me' },
  { num: 19, code: 'MULA', en: 'Mula', hi: 'मूल', lord: 'Ke' },
  { num: 20, code: 'PURVA_ASHADHA', en: 'Purva Ashadha', hi: 'पूर्वाषाढा', lord: 'Ve' },
  { num: 21, code: 'UTTARA_ASHADHA', en: 'Uttara Ashadha', hi: 'उत्तराषाढा', lord: 'Su' },
  { num: 22, code: 'SHRAVANA', en: 'Shravana', hi: 'श्रवण', lord: 'Mo' },
  { num: 23, code: 'DHANISHTA', en: 'Dhanishta', hi: 'धनिष्ठा', lord: 'Ma' },
  { num: 24, code: 'SHATABHISHA', en: 'Shatabhisha', hi: 'शतभिषा', lord: 'Ra' },
  { num: 25, code: 'PURVA_BHADRAPADA', en: 'Purva Bhadrapada', hi: 'पूर्वभाद्रपद', lord: 'Ju' },
  { num: 26, code: 'UTTARA_BHADRAPADA', en: 'Uttara Bhadrapada', hi: 'उत्तरभाद्रपद', lord: 'Sa' },
  { num: 27, code: 'REVATI', en: 'Revati', hi: 'रेवती', lord: 'Me' }
];

const PLANET_META = {
  Asc: { code: 'Asc', en: 'Ascendant', hi: 'लग्न', shortHi: 'ल' },
  Su:  { code: 'Su',  en: 'Sun',       hi: 'सूर्य', shortHi: 'सू' },
  Mo:  { code: 'Mo',  en: 'Moon',      hi: 'चन्द्र', shortHi: 'चं' },
  Ma:  { code: 'Ma',  en: 'Mars',      hi: 'मंगल', shortHi: 'मं' },
  Me:  { code: 'Me',  en: 'Mercury',   hi: 'बुध',  shortHi: 'बु' },
  Ju:  { code: 'Ju',  en: 'Jupiter',   hi: 'गुरु', shortHi: 'गु' },
  Ve:  { code: 'Ve',  en: 'Venus',     hi: 'शुक्र', shortHi: 'शु' },
  Sa:  { code: 'Sa',  en: 'Saturn',    hi: 'शनि',  shortHi: 'श' },
  Ra:  { code: 'Ra',  en: 'Rahu',      hi: 'राहु', shortHi: 'रा' },
  Ke:  { code: 'Ke',  en: 'Ketu',      hi: 'केतु', shortHi: 'के' }
};

// Classical Surya Siddhanta combustion orbs (degrees from Sun)
const COMBUST_ORBS = {
  Mo: { direct: 12, retro: 12 },
  Ma: { direct: 17, retro: 17 },
  Me: { direct: 14, retro: 12 },
  Ju: { direct: 11, retro: 11 },
  Ve: { direct: 10, retro: 8 },
  Sa: { direct: 15, retro: 15 }
};

// Vimshottari Dasha sequence and durations (total = 120 years)
const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
const VIMSHOTTARI_YEARS = {
  Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17
};
const SOLAR_YEAR_DAYS = 365.2425;
const MS_PER_DAY = 86400000;

const AYANAMSA_MAP = {
  true_citra:    (swe) => swe.SE_SIDM_TRUE_CITRA ?? 27,
  lahiri:        (swe) => swe.SE_SIDM_LAHIRI ?? 1,
  raman:         (swe) => swe.SE_SIDM_RAMAN ?? 3,
  kp:            (swe) => swe.SE_SIDM_KRISHNAMURTI ?? 5,
  yukteshwar:    (swe) => swe.SE_SIDM_YUKTESHWAR ?? 7,
  fagan_bradley: (swe) => swe.SE_SIDM_FAGAN_BRADLEY ?? 0
};

const HOUSE_SYSTEM_MAP = {
  whole_sign: 'W',
  equal: 'E',
  placidus: 'P',
  koch: 'K',
  sripati: 'O'
};

let sweInstance = null;
let sweInitPromise = null;

async function getSwissEph() {
  if (sweInstance) return sweInstance;
  if (!sweInitPromise) {
    sweInitPromise = (async () => {
      const swe = __createOfflineSwissEphShim();
      await swe.initSwissEph();
      sweInstance = swe;
      return swe;
    })();
  }
  return sweInitPromise;
}

function closeSwissEph() {
  if (sweInstance) {
    try { sweInstance.close(); } catch (_) { /* ignore */ }
    sweInstance = null;
    sweInitPromise = null;
  }
}

function norm360(deg) {
  return ((deg % 360) + 360) % 360;
}

function angularDiff(a, b) {
  let d = Math.abs(norm360(a) - norm360(b));
  if (d > 180) d = 360 - d;
  return d;
}

function formatDMS(degInSign) {
  const d = Math.max(0, degInSign);
  let D = Math.floor(d);
  let rem = (d - D) * 60;
  let M = Math.floor(rem);
  let S = Math.round((rem - M) * 60);
  if (S === 60) { S = 0; M += 1; }
  if (M === 60) { M = 0; D += 1; }
  return `${String(D).padStart(2, '0')}°${String(M).padStart(2, '0')}'${String(S).padStart(2, '0')}"`;
}

/**
 * Convert local wall-clock date/time in an IANA timezone (e.g. 'Asia/Kolkata')
 * or fixed offset (e.g. '+05:30') to a UTC Date object accurately.
 */
function localDateTimeToUtc(birthDate, birthTime, timezone = 'Asia/Kolkata') {
  const [year, month, day] = String(birthDate).split('-').map(Number);
  const timeParts = String(birthTime).split(':').map(Number);
  const hour = timeParts[0] || 0;
  const minute = timeParts[1] || 0;
  const second = timeParts[2] || 0;

  // Handle fixed offset strings like "+05:30" or "-04:00"
  const fixedMatch = /^([+-])(\d{2}):?(\d{2})$/.exec(String(timezone).trim());
  if (fixedMatch) {
    const sign = fixedMatch[1] === '+' ? 1 : -1;
    const offsetMin = sign * (Number(fixedMatch[2]) * 60 + Number(fixedMatch[3]));
    const utcMs = Date.UTC(year, month - 1, day, hour, minute, second) - offsetMin * 60000;
    return new Date(utcMs);
  }

  // IANA timezone resolution using Intl.DateTimeFormat (handles historical/DST rules)
  const targetUtcGuess = Date.UTC(year, month - 1, day, hour, minute, second);
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  const partsToMs = (ms) => {
    const parts = Object.fromEntries(dtf.formatToParts(new Date(ms)).map(p => [p.type, p.value]));
    const h = Number(parts.hour) === 24 ? 0 : Number(parts.hour);
    return Date.UTC(
      Number(parts.year), Number(parts.month) - 1, Number(parts.day),
      h, Number(parts.minute), Number(parts.second)
    );
  };

  // Two-pass fixed-point iteration for exact DST boundary accuracy
  let utcMs = targetUtcGuess;
  for (let i = 0; i < 2; i++) {
    const representedLocal = partsToMs(utcMs);
    const diff = targetUtcGuess - representedLocal;
    utcMs += diff;
  }
  return new Date(utcMs);
}

function getSignInfo(longitudeDeg) {
  const lon = norm360(longitudeDeg);
  const signIdx = Math.floor(lon / 30); // 0..11
  const signDegree = lon - signIdx * 30;
  const rashi = RASHIS[signIdx];
  return {
    signNum: rashi.num,
    signCode: rashi.code,
    signEn: rashi.en,
    signHi: rashi.hi,
    signLord: rashi.lord,
    signDegree,
    dms: formatDMS(signDegree)
  };
}

function getNakshatraInfo(longitudeDeg) {
  const lon = norm360(longitudeDeg);
  const nakSpan = 360 / 27; // 13.333333...
  const nakIdx = Math.min(26, Math.floor(lon / nakSpan));
  const degInNak = lon - nakIdx * nakSpan;
  const pada = Math.min(4, Math.floor(degInNak / (nakSpan / 4)) + 1);
  const nak = NAKSHATRAS[nakIdx];
  return {
    nakshatraNum: nak.num,
    nakshatraCode: nak.code,
    nakshatraEn: nak.en,
    nakshatraHi: nak.hi,
    nakshatraLord: nak.lord,
    pada,
    elapsedFraction: degInNak / nakSpan
  };
}

/**
 * Parashari Shodashvarga (16 Vargas) + standard divisional sign calculator.
 * signNum: 1..12, degInSign: 0..30
 * Returns signNum 1..12
 */
function calcVargaSign(signNum, degInSign, vargaCode) {
  const s0 = signNum - 1; // 0..11
  const isOdd = (signNum % 2 === 1);
  const d = Math.max(0, Math.min(29.999999999, degInSign));

  switch (vargaCode) {
    case 'D1': return signNum;
    case 'D2': {
      // Parashari Hora: Odd -> 0-15 Leo(5), 15-30 Cancer(4); Even -> 0-15 Cancer(4), 15-30 Leo(5)
      const firstHalf = d < 15;
      return isOdd ? (firstHalf ? 5 : 4) : (firstHalf ? 4 : 5);
    }
    case 'D3': {
      // Drekkana: 1st -> same, 2nd -> 5th, 3rd -> 9th
      const part = Math.floor(d / 10);
      return ((s0 + part * 4) % 12) + 1;
    }
    case 'D4': {
      // Chaturthamsha: 1st -> same, 2nd -> 4th, 3rd -> 7th, 4th -> 10th
      const part = Math.floor(d / 7.5);
      return ((s0 + part * 3) % 12) + 1;
    }
    case 'D7': {
      // Saptamsha: Odd from same, Even from 7th
      const part = Math.floor(d / (30 / 7));
      const start = isOdd ? s0 : (s0 + 6) % 12;
      return ((start + part) % 12) + 1;
    }
    case 'D9': {
      // Navamsha: Movable/Fire(0,4,8)->Aries(0); Earth(1,5,9)->Cap(9); Air(2,6,10)->Lib(6); Water(3,7,11)->Can(3)
      const part = Math.floor(d / (30 / 9));
      const start = [0, 9, 6, 3][s0 % 4];
      return ((start + part) % 12) + 1;
    }
    case 'D10': {
      // Dashamsha: Odd from same, Even from 9th
      const part = Math.floor(d / 3);
      const start = isOdd ? s0 : (s0 + 8) % 12;
      return ((start + part) % 12) + 1;
    }
    case 'D12': {
      // Dwadashamsha: from same sign
      const part = Math.floor(d / 2.5);
      return ((s0 + part) % 12) + 1;
    }
    case 'D16': {
      // Shodashamsha: Movable->Aries(0), Fixed->Leo(4), Dual->Sag(8)
      const part = Math.floor(d / (30 / 16));
      const start = [0, 4, 8][s0 % 3];
      return ((start + part) % 12) + 1;
    }
    case 'D20': {
      // Vimshamsha: Movable->Aries(0), Fixed->Sag(8), Dual->Leo(4)
      const part = Math.floor(d / 1.5);
      const start = [0, 8, 4][s0 % 3];
      return ((start + part) % 12) + 1;
    }
    case 'D24': {
      // Chaturvimshamsha: Odd->Leo(4), Even->Cancer(3)
      const part = Math.floor(d / 1.25);
      const start = isOdd ? 4 : 3;
      return ((start + part) % 12) + 1;
    }
    case 'D27': {
      // Saptavimshamsha: Fire->Aries(0), Earth->Cancer(3), Air->Libra(6), Water->Capricorn(9)
      const part = Math.floor(d / (30 / 27));
      const start = [0, 3, 6, 9][s0 % 4];
      return ((start + part) % 12) + 1;
    }
    case 'D30': {
      // Trimshamsha (Parashari unequal slabs)
      if (isOdd) {
        if (d < 5) return 1;      // Aries (Mars)
        if (d < 10) return 11;    // Aquarius (Saturn)
        if (d < 18) return 9;     // Sagittarius (Jupiter)
        if (d < 25) return 3;     // Gemini (Mercury)
        return 7;                 // Libra (Venus)
      } else {
        if (d < 5) return 2;      // Taurus (Venus)
        if (d < 12) return 6;     // Virgo (Mercury)
        if (d < 20) return 12;    // Pisces (Jupiter)
        if (d < 25) return 10;    // Capricorn (Saturn)
        return 8;                 // Scorpio (Mars)
      }
    }
    case 'D40': {
      // Khavedamsha: Odd->Aries(0), Even->Libra(6)
      const part = Math.floor(d / 0.75);
      const start = isOdd ? 0 : 6;
      return ((start + part) % 12) + 1;
    }
    case 'D45': {
      // Akshavedamsha: Movable->Aries(0), Fixed->Leo(4), Dual->Sag(8)
      const part = Math.floor(d / (30 / 45));
      const start = [0, 4, 8][s0 % 3];
      return ((start + part) % 12) + 1;
    }
    case 'D60': {
      // Shashtiamsha: from same sign
      const part = Math.floor(d / 0.5);
      return ((s0 + part) % 12) + 1;
    }
    default:
      return signNum;
  }
}

const SHODASHVARGA_LIST = [
  'D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12',
  'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'
];

/**
 * Compute Vimshottari Mahadasha and Antardasha periods from Moon's sidereal longitude and birth UTC time.
 */
function calculateVimshottari(moonLongitudeDeg, birthUtcDate) {
  const nak = getNakshatraInfo(moonLongitudeDeg);
  const startLord = nak.nakshatraLord;
  const startIdx = VIMSHOTTARI_ORDER.indexOf(startLord);
  const totalYearsFirst = VIMSHOTTARI_YEARS[startLord];
  const elapsedYearsFirst = totalYearsFirst * nak.elapsedFraction;

  // Theoretical start of the birth Mahadasha (before birth)
  const birthMs = birthUtcDate.getTime();
  const firstMdStartMs = birthMs - elapsedYearsFirst * SOLAR_YEAR_DAYS * MS_PER_DAY;

  const mahadashas = [];
  let cursorMs = firstMdStartMs;

  for (let i = 0; i < 9; i++) {
    const mdLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const mdYears = VIMSHOTTARI_YEARS[mdLord];
    const mdDurationMs = mdYears * SOLAR_YEAR_DAYS * MS_PER_DAY;
    const mdStartMs = cursorMs;
    const mdEndMs = mdStartMs + mdDurationMs;

    const antardashas = [];
    let adCursorMs = mdStartMs;
    const adStartIdx = VIMSHOTTARI_ORDER.indexOf(mdLord);

    for (let j = 0; j < 9; j++) {
      const adLord = VIMSHOTTARI_ORDER[(adStartIdx + j) % 9];
      const adYears = (mdYears * VIMSHOTTARI_YEARS[adLord]) / 120;
      const adDurationMs = adYears * SOLAR_YEAR_DAYS * MS_PER_DAY;
      const adStartMs = adCursorMs;
      const adEndMs = adStartMs + adDurationMs;

      if (adEndMs > birthMs) {
        antardashas.push({
          lordCode: adLord,
          lordHi: PLANET_META[adLord].hi,
          lordShortHi: PLANET_META[adLord].shortHi,
          startUtc: new Date(Math.max(adStartMs, birthMs)).toISOString(),
          rawStartUtc: new Date(adStartMs).toISOString(),
          endUtc: new Date(adEndMs).toISOString(),
          durationYears: adYears
        });
      }
      adCursorMs = adEndMs;
    }

    mahadashas.push({
      sequenceNo: i + 1,
      lordCode: mdLord,
      lordHi: PLANET_META[mdLord].hi,
      lordShortHi: PLANET_META[mdLord].shortHi,
      startUtc: new Date(Math.max(mdStartMs, birthMs)).toISOString(),
      rawStartUtc: new Date(mdStartMs).toISOString(),
      endUtc: new Date(mdEndMs).toISOString(),
      durationYears: mdYears,
      antardashas
    });

    cursorMs = mdEndMs;
  }

  return {
    system: 'vimshottari',
    birthNakshatra: nak,
    balanceAtBirthYears: totalYearsFirst - elapsedYearsFirst,
    mahadashas
  };
}

/**
 * Main chart calculation function.
 * @param {object} input
 *   - birthDate: 'YYYY-MM-DD'
 *   - birthTime: 'HH:MM:SS' or 'HH:MM'
 *   - timezone: IANA timezone (default 'Asia/Kolkata')
 *   - latitude: number (-90..90)
 *   - longitude: number (-180..180)
 *   - ayanamsaCode: 'true_citra' | 'lahiri' | 'raman' | 'kp' | 'yukteshwar' | 'fagan_bradley'
 *   - nodeMode: 'true' | 'mean' (default 'true')
 *   - zodiacMode: 'sidereal' | 'tropical' (default 'sidereal')
 *   - houseSystem: 'whole_sign' | 'equal' | 'placidus' | 'koch' | 'sripati' (default 'whole_sign')
 */
async function calculateChart(input) {
  const {
    birthDate,
    birthTime,
    timezone = 'Asia/Kolkata',
    latitude,
    longitude,
    ayanamsaCode = 'true_citra',
    nodeMode = 'true',
    zodiacMode = 'sidereal',
    houseSystem = 'whole_sign'
  } = input || {};

  if (!birthDate || !birthTime) {
    throw new Error('जन्म तारीख और समय आवश्यक हैं।');
  }
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
    throw new Error('मान्य अक्षांश (Latitude) आवश्यक है।');
  }
  if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
    throw new Error('मान्य देशांतर (Longitude) आवश्यक है।');
  }

  const swe = await getSwissEph();
  const utcDate = localDateTimeToUtc(birthDate, birthTime, timezone);
  const utcHour =
    utcDate.getUTCHours() +
    utcDate.getUTCMinutes() / 60 +
    utcDate.getUTCSeconds() / 3600 +
    utcDate.getUTCMilliseconds() / 3600000;

  const jdUt = swe.julday(
    utcDate.getUTCFullYear(),
    utcDate.getUTCMonth() + 1,
    utcDate.getUTCDate(),
    utcHour
  );

  const isSidereal = zodiacMode !== 'tropical';
  const sidModeResolver = AYANAMSA_MAP[ayanamsaCode] || AYANAMSA_MAP.true_citra;
  const sidModeId = sidModeResolver(swe);
  swe.set_sid_mode(sidModeId, 0, 0);
  const ayanamsaValue = isSidereal ? swe.get_ayanamsa_ut(jdUt) : 0;

  const baseFlags = swe.SEFLG_SWIEPH | swe.SEFLG_SPEED | (isSidereal ? swe.SEFLG_SIDEREAL : 0);

  // Houses & Ascendant
  const houseCode = HOUSE_SYSTEM_MAP[houseSystem] || 'W';
  const hRes = swe.houses(jdUt, lat, lon, houseCode);
  const tropAsc = hRes?.ascmc ? hRes.ascmc[0] : (hRes?.ascendant ?? 0);
  const ascLon = norm360(tropAsc - ayanamsaValue);
  const ascSign = getSignInfo(ascLon);
  const ascNak = getNakshatraInfo(ascLon);

  const houses = [];
  for (let h = 1; h <= 12; h++) {
    let cuspLon;
    if (houseSystem === 'whole_sign') {
      cuspLon = ((ascSign.signNum - 1 + (h - 1)) % 12) * 30;
    } else if (hRes?.cusps && Number.isFinite(hRes.cusps[h])) {
      cuspLon = norm360(hRes.cusps[h] - ayanamsaValue);
    } else {
      cuspLon = norm360(ascLon + (h - 1) * 30);
    }
    const hSign = getSignInfo(cuspLon);
    houses.push({
      houseNumber: h,
      signNum: hSign.signNum,
      signCode: hSign.signCode,
      signEn: hSign.signEn,
      signHi: hSign.signHi,
      cuspLongitude: cuspLon,
      houseLord: hSign.signLord
    });
  }

  const rahuBody = nodeMode === 'mean' ? swe.SE_MEAN_NODE : swe.SE_TRUE_NODE;
  const bodyDefs = [
    ['Su', swe.SE_SUN],
    ['Mo', swe.SE_MOON],
    ['Ma', swe.SE_MARS],
    ['Me', swe.SE_MERCURY],
    ['Ju', swe.SE_JUPITER],
    ['Ve', swe.SE_VENUS],
    ['Sa', swe.SE_SATURN],
    ['Ra', rahuBody]
  ];

  const planets = {};
  for (const [code, sweId] of bodyDefs) {
    const res = swe.calc_ut(jdUt, sweId, baseFlags);
    const lonDeg = norm360(res[0]);
    const latDeg = res[1];
    const speed = res[3];
    const sInfo = getSignInfo(lonDeg);
    const nInfo = getNakshatraInfo(lonDeg);
    const wholeSignHouse = ((sInfo.signNum - ascSign.signNum + 12) % 12) + 1;
    const isRetro = (code === 'Ra') ? true : (speed < 0);

    planets[code] = {
      planetCode: code,
      nameEn: PLANET_META[code].en,
      nameHi: PLANET_META[code].hi,
      shortHi: PLANET_META[code].shortHi,
      longitudeDeg: lonDeg,
      latitudeDeg: latDeg,
      speedDegPerDay: speed,
      ...sInfo,
      ...nInfo,
      houseNumber: wholeSignHouse,
      retrograde: isRetro,
      combust: false
    };
  }

  // Ketu is exactly 180 degrees opposite Rahu
  const ketuLon = norm360(planets.Ra.longitudeDeg + 180);
  const ketuSign = getSignInfo(ketuLon);
  const ketuNak = getNakshatraInfo(ketuLon);
  planets.Ke = {
    planetCode: 'Ke',
    nameEn: PLANET_META.Ke.en,
    nameHi: PLANET_META.Ke.hi,
    shortHi: PLANET_META.Ke.shortHi,
    longitudeDeg: ketuLon,
    latitudeDeg: -planets.Ra.latitudeDeg,
    speedDegPerDay: planets.Ra.speedDegPerDay,
    ...ketuSign,
    ...ketuNak,
    houseNumber: ((ketuSign.signNum - ascSign.signNum + 12) % 12) + 1,
    retrograde: true,
    combust: false
  };

  // Mark combustion relative to Sun
  const sunLon = planets.Su.longitudeDeg;
  for (const [code, orbCfg] of Object.entries(COMBUST_ORBS)) {
    const p = planets[code];
    const orb = p.retrograde ? orbCfg.retro : orbCfg.direct;
    p.combust = angularDiff(p.longitudeDeg, sunLon) <= orb;
  }

  const lagna = {
    planetCode: 'Asc',
    nameEn: PLANET_META.Asc.en,
    nameHi: PLANET_META.Asc.hi,
    shortHi: PLANET_META.Asc.shortHi,
    longitudeDeg: ascLon,
    ...ascSign,
    ...ascNak,
    houseNumber: 1,
    retrograde: false,
    combust: false
  };

  // Compute all 16 Shodashvargas
  const vargas = {};
  for (const vCode of SHODASHVARGA_LIST) {
    const vLagnaSign = calcVargaSign(lagna.signNum, lagna.signDegree, vCode);
    const vPlanets = {};
    for (const [pCode, pData] of Object.entries(planets)) {
      const vSignNum = calcVargaSign(pData.signNum, pData.signDegree, vCode);
      const rashi = RASHIS[vSignNum - 1];
      vPlanets[pCode] = {
        signNum: vSignNum,
        signCode: rashi.code,
        signHi: rashi.hi,
        houseNumber: ((vSignNum - vLagnaSign + 12) % 12) + 1
      };
    }
    vargas[vCode] = {
      vargaCode: vCode,
      lagnaSignNum: vLagnaSign,
      lagnaSignCode: RASHIS[vLagnaSign - 1].code,
      lagnaSignHi: RASHIS[vLagnaSign - 1].hi,
      planets: vPlanets
    };
  }

  const vimshottari = calculateVimshottari(planets.Mo.longitudeDeg, utcDate);
  const tropMc = (hRes?.ascmc && Number.isFinite(hRes.ascmc[1])) ? hRes.ascmc[1] : norm360(tropAsc + 270);
  const mcLon = norm360(tropMc - ayanamsaValue);

  const fullChart = {
    meta: {
      engineName: ENGINE_NAME,
      engineVersion: ENGINE_VERSION,
      birthDate,
      birthTime,
      timezone,
      latitude: lat,
      longitude: lon,
      utcIso: utcDate.toISOString(),
      julianDayUt: jdUt,
      zodiacMode,
      ayanamsaCode,
      ayanamsaValue,
      ayanamsaDms: formatDMS(ayanamsaValue),
      nodeMode,
      houseSystem
    },
    lagna,
    planets,
    houses,
    vargas,
    vimshottari
  };
  const enriched = enrichChartWithShastra(fullChart, mcLon, getSignInfo);
  enriched.ashtakavarga = calcAshtakavarga(enriched.lagna, enriched.planets);
  enriched.yogas = detectYogas(enriched);
  return enriched;
}

module.exports = {
  ENGINE_NAME,
  ENGINE_VERSION,
  RASHIS,
  NAKSHATRAS,
  PLANET_META,
  SHODASHVARGA_LIST,
  calculateChart,
  calcVargaSign,
  calculateVimshottari,
  localDateTimeToUtc,
  formatDMS,
  closeSwissEph
};

  };
  _factories["./cities-in"] = function (require, module, exports) {
'use strict';

/**
 * Offline All-India (500+ cities across all 28 States & 8 UTs) & major world cities directory.
 * Coordinates in decimal degrees (North positive, East positive).
 */
const CITIES = [
  {"name": "Guna, Madhya Pradesh", "hi": "गुना, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.6467, "lon": 77.3114, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhopal, Madhya Pradesh", "hi": "भोपाल, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.2599, "lon": 77.4126, "tz": "+05:30", "cc": "IN"},
  {"name": "Indore, Madhya Pradesh", "hi": "इंदौर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.7196, "lon": 75.8577, "tz": "+05:30", "cc": "IN"},
  {"name": "Ujjain, Madhya Pradesh", "hi": "उज्जैन, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.1765, "lon": 75.7885, "tz": "+05:30", "cc": "IN"},
  {"name": "Gwalior, Madhya Pradesh", "hi": "ग्वालियर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.2183, "lon": 78.1828, "tz": "+05:30", "cc": "IN"},
  {"name": "Jabalpur, Madhya Pradesh", "hi": "जबलपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.1815, "lon": 79.9864, "tz": "+05:30", "cc": "IN"},
  {"name": "New Delhi, Delhi", "hi": "नई दिल्ली, दिल्ली", "state": "Delhi", "lat": 28.6139, "lon": 77.209, "tz": "+05:30", "cc": "IN"},
  {"name": "Mumbai, Maharashtra", "hi": "मुंबई, महाराष्ट्र", "state": "Maharashtra", "lat": 19.076, "lon": 72.8777, "tz": "+05:30", "cc": "IN"},
  {"name": "Jaipur, Rajasthan", "hi": "जयपुर, राजस्थान", "state": "Rajasthan", "lat": 26.9124, "lon": 75.7873, "tz": "+05:30", "cc": "IN"},
  {"name": "Varanasi, Uttar Pradesh", "hi": "वाराणसी, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.3176, "lon": 82.9739, "tz": "+05:30", "cc": "IN"},
  {"name": "Lucknow, Uttar Pradesh", "hi": "लखनऊ, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.8467, "lon": 80.9462, "tz": "+05:30", "cc": "IN"},
  {"name": "Prayagraj, Uttar Pradesh", "hi": "प्रयागराज, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.4358, "lon": 81.8463, "tz": "+05:30", "cc": "IN"},
  {"name": "Ayodhya, Uttar Pradesh", "hi": "अयोध्या, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.7922, "lon": 82.1998, "tz": "+05:30", "cc": "IN"},
  {"name": "Pune, Maharashtra", "hi": "पुणे, महाराष्ट्र", "state": "Maharashtra", "lat": 18.5204, "lon": 73.8567, "tz": "+05:30", "cc": "IN"},
  {"name": "Ahmedabad, Gujarat", "hi": "अहमदाबाद, गुजरात", "state": "Gujarat", "lat": 23.0225, "lon": 72.5714, "tz": "+05:30", "cc": "IN"},
  {"name": "Surat, Gujarat", "hi": "सूरत, गुजरात", "state": "Gujarat", "lat": 21.1702, "lon": 72.8311, "tz": "+05:30", "cc": "IN"},
  {"name": "Bengaluru, Karnataka", "hi": "बेंगलुरु, कर्नाटक", "state": "Karnataka", "lat": 12.9716, "lon": 77.5946, "tz": "+05:30", "cc": "IN"},
  {"name": "Hyderabad, Telangana", "hi": "हैदराबाद, तेलंगाना", "state": "Telangana", "lat": 17.385, "lon": 78.4867, "tz": "+05:30", "cc": "IN"},
  {"name": "Chennai, Tamil Nadu", "hi": "चेन्नई, तमिलनाडु", "state": "Tamil Nadu", "lat": 13.0827, "lon": 80.2707, "tz": "+05:30", "cc": "IN"},
  {"name": "Kolkata, West Bengal", "hi": "कोलकाता, पश्चिम बंगाल", "state": "West Bengal", "lat": 22.5726, "lon": 88.3639, "tz": "+05:30", "cc": "IN"},
  {"name": "Patna, Bihar", "hi": "पटना, बिहार", "state": "Bihar", "lat": 25.5941, "lon": 85.1376, "tz": "+05:30", "cc": "IN"},
  {"name": "Raipur, Chhattisgarh", "hi": "रायपुर, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 21.2514, "lon": 81.6296, "tz": "+05:30", "cc": "IN"},
  {"name": "Haridwar, Uttarakhand", "hi": "हरिद्वार, उत्तराखंड", "state": "Uttarakhand", "lat": 29.9457, "lon": 78.1642, "tz": "+05:30", "cc": "IN"},
  {"name": "Ashoknagar, Madhya Pradesh", "hi": "अशोकनगर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.5775, "lon": 77.7279, "tz": "+05:30", "cc": "IN"},
  {"name": "Shivpuri, Madhya Pradesh", "hi": "शिवपुरी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.4232, "lon": 77.6611, "tz": "+05:30", "cc": "IN"},
  {"name": "Vidisha, Madhya Pradesh", "hi": "विदिशा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.5251, "lon": 77.8081, "tz": "+05:30", "cc": "IN"},
  {"name": "Sagar, Madhya Pradesh", "hi": "सागर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.8388, "lon": 78.7378, "tz": "+05:30", "cc": "IN"},
  {"name": "Rajgarh, Madhya Pradesh", "hi": "राजगढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0062, "lon": 76.727, "tz": "+05:30", "cc": "IN"},
  {"name": "Dewas, Madhya Pradesh", "hi": "देवास, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.9676, "lon": 76.0534, "tz": "+05:30", "cc": "IN"},
  {"name": "Ratlam, Madhya Pradesh", "hi": "रतलाम, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.3315, "lon": 75.0367, "tz": "+05:30", "cc": "IN"},
  {"name": "Rewa, Madhya Pradesh", "hi": "रीवा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.5362, "lon": 81.3037, "tz": "+05:30", "cc": "IN"},
  {"name": "Satna, Madhya Pradesh", "hi": "सतना, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.6005, "lon": 80.8322, "tz": "+05:30", "cc": "IN"},
  {"name": "Katni, Madhya Pradesh", "hi": "कटनी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.8343, "lon": 80.3894, "tz": "+05:30", "cc": "IN"},
  {"name": "Chhindwara, Madhya Pradesh", "hi": "छिंदवाड़ा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.0574, "lon": 78.9382, "tz": "+05:30", "cc": "IN"},
  {"name": "Morena, Madhya Pradesh", "hi": "मुरैना, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.4947, "lon": 77.994, "tz": "+05:30", "cc": "IN"},
  {"name": "Neemuch, Madhya Pradesh", "hi": "नीमच, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.4764, "lon": 74.8624, "tz": "+05:30", "cc": "IN"},
  {"name": "Mandsaur, Madhya Pradesh", "hi": "मंदसौर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0734, "lon": 75.0679, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhind, Madhya Pradesh", "hi": "भिंड, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.5649, "lon": 78.7873, "tz": "+05:30", "cc": "IN"},
  {"name": "Datia, Madhya Pradesh", "hi": "दतिया, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.6653, "lon": 78.4609, "tz": "+05:30", "cc": "IN"},
  {"name": "Sheopur, Madhya Pradesh", "hi": "श्योपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.6683, "lon": 76.6975, "tz": "+05:30", "cc": "IN"},
  {"name": "Damoh, Madhya Pradesh", "hi": "दमोह, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.8323, "lon": 79.4422, "tz": "+05:30", "cc": "IN"},
  {"name": "Panna, Madhya Pradesh", "hi": "पन्ना, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.7215, "lon": 80.1881, "tz": "+05:30", "cc": "IN"},
  {"name": "Chhatarpur, Madhya Pradesh", "hi": "छतरपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.9164, "lon": 79.5812, "tz": "+05:30", "cc": "IN"},
  {"name": "Tikamgarh, Madhya Pradesh", "hi": "टीकमगढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.7453, "lon": 78.8325, "tz": "+05:30", "cc": "IN"},
  {"name": "Niwari, Madhya Pradesh", "hi": "निवाड़ी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.3676, "lon": 78.803, "tz": "+05:30", "cc": "IN"},
  {"name": "Sehore, Madhya Pradesh", "hi": "सीहोर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.2032, "lon": 77.0844, "tz": "+05:30", "cc": "IN"},
  {"name": "Raisen, Madhya Pradesh", "hi": "रायसेन, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.3316, "lon": 77.7897, "tz": "+05:30", "cc": "IN"},
  {"name": "Betul, Madhya Pradesh", "hi": "बैतूल, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.9008, "lon": 77.9012, "tz": "+05:30", "cc": "IN"},
  {"name": "Narmadapuram, Madhya Pradesh", "hi": "नर्मदापुरम (होशंगाबाद), मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.7519, "lon": 77.7289, "tz": "+05:30", "cc": "IN"},
  {"name": "Harda, Madhya Pradesh", "hi": "हरदा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.3469, "lon": 77.089, "tz": "+05:30", "cc": "IN"},
  {"name": "Narsinghpur, Madhya Pradesh", "hi": "नरसिंहपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.9467, "lon": 79.1932, "tz": "+05:30", "cc": "IN"},
  {"name": "Seoni, Madhya Pradesh", "hi": "सिवनी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.0869, "lon": 79.5435, "tz": "+05:30", "cc": "IN"},
  {"name": "Balaghat, Madhya Pradesh", "hi": "बालाघाट, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.8129, "lon": 80.1838, "tz": "+05:30", "cc": "IN"},
  {"name": "Mandla, Madhya Pradesh", "hi": "मंडला, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.5982, "lon": 80.3714, "tz": "+05:30", "cc": "IN"},
  {"name": "Dindori, Madhya Pradesh", "hi": "डिंडोरी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.9437, "lon": 81.0772, "tz": "+05:30", "cc": "IN"},
  {"name": "Shahdol, Madhya Pradesh", "hi": "शहडोल, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.2981, "lon": 81.3616, "tz": "+05:30", "cc": "IN"},
  {"name": "Umaria, Madhya Pradesh", "hi": "उमरिया, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.5245, "lon": 80.8364, "tz": "+05:30", "cc": "IN"},
  {"name": "Anuppur, Madhya Pradesh", "hi": "अनूपपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.1018, "lon": 81.6897, "tz": "+05:30", "cc": "IN"},
  {"name": "Sidhi, Madhya Pradesh", "hi": "सीधी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.4017, "lon": 81.8794, "tz": "+05:30", "cc": "IN"},
  {"name": "Singrauli, Madhya Pradesh", "hi": "सिंगरौली, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.1992, "lon": 82.6645, "tz": "+05:30", "cc": "IN"},
  {"name": "Maihar, Madhya Pradesh", "hi": "मैहर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.2623, "lon": 80.7574, "tz": "+05:30", "cc": "IN"},
  {"name": "Mauganj, Madhya Pradesh", "hi": "मऊगंज, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.6774, "lon": 81.878, "tz": "+05:30", "cc": "IN"},
  {"name": "Pandhurna, Madhya Pradesh", "hi": "पांढुर्णा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.5947, "lon": 78.5256, "tz": "+05:30", "cc": "IN"},
  {"name": "Dhar, Madhya Pradesh", "hi": "धार, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.5975, "lon": 75.3003, "tz": "+05:30", "cc": "IN"},
  {"name": "Khargone, Madhya Pradesh", "hi": "खरगोन, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.8235, "lon": 75.6102, "tz": "+05:30", "cc": "IN"},
  {"name": "Khandwa, Madhya Pradesh", "hi": "खंडवा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.8314, "lon": 76.3498, "tz": "+05:30", "cc": "IN"},
  {"name": "Burhanpur, Madhya Pradesh", "hi": "बुरहानपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.3104, "lon": 76.2301, "tz": "+05:30", "cc": "IN"},
  {"name": "Barwani, Madhya Pradesh", "hi": "बड़वानी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.0365, "lon": 74.9004, "tz": "+05:30", "cc": "IN"},
  {"name": "Alirajpur, Madhya Pradesh", "hi": "अलीराजपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.3033, "lon": 74.3578, "tz": "+05:30", "cc": "IN"},
  {"name": "Jhabua, Madhya Pradesh", "hi": "झाबुआ, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.7676, "lon": 74.5909, "tz": "+05:30", "cc": "IN"},
  {"name": "Shajapur, Madhya Pradesh", "hi": "शाजापुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.4273, "lon": 76.273, "tz": "+05:30", "cc": "IN"},
  {"name": "Agar Malwa, Madhya Pradesh", "hi": "आगर मालवा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.7119, "lon": 76.015, "tz": "+05:30", "cc": "IN"},
  {"name": "Omkareshwar, Madhya Pradesh", "hi": "ओंकारेश्वर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.2456, "lon": 76.1506, "tz": "+05:30", "cc": "IN"},
  {"name": "Chitrakoot, Madhya Pradesh", "hi": "चित्रकूट, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.1788, "lon": 80.8655, "tz": "+05:30", "cc": "IN"},
  {"name": "Itarsi, Madhya Pradesh", "hi": "इटारसी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.6147, "lon": 77.7623, "tz": "+05:30", "cc": "IN"},
  {"name": "Bina, Madhya Pradesh", "hi": "बीना, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.1795, "lon": 78.2036, "tz": "+05:30", "cc": "IN"},
  {"name": "Raghogarh, Madhya Pradesh", "hi": "राघौगढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.4472, "lon": 77.2044, "tz": "+05:30", "cc": "IN"},
  {"name": "Aron, Madhya Pradesh", "hi": "आरोन, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.3833, "lon": 77.4167, "tz": "+05:30", "cc": "IN"},
  {"name": "Chachoda, Madhya Pradesh", "hi": "चाचौड़ा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.1422, "lon": 77.0156, "tz": "+05:30", "cc": "IN"},
  {"name": "Nagda, Madhya Pradesh", "hi": "नागदा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.4581, "lon": 75.4176, "tz": "+05:30", "cc": "IN"},
  {"name": "Pithampur, Madhya Pradesh", "hi": "पीथमपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.613, "lon": 75.696, "tz": "+05:30", "cc": "IN"},
  {"name": "Mhow, Madhya Pradesh", "hi": "महू, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.5524, "lon": 75.7565, "tz": "+05:30", "cc": "IN"},
  {"name": "Orchha, Madhya Pradesh", "hi": "ओरछा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.3519, "lon": 78.6419, "tz": "+05:30", "cc": "IN"},
  {"name": "Khajuraho, Madhya Pradesh", "hi": "खजुराहो, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.8318, "lon": 79.9199, "tz": "+05:30", "cc": "IN"},
  {"name": "Amarkantak, Madhya Pradesh", "hi": "अमरकंटक, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.6757, "lon": 81.7532, "tz": "+05:30", "cc": "IN"},
  {"name": "Maheshwar, Madhya Pradesh", "hi": "महेश्वर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.1773, "lon": 75.588, "tz": "+05:30", "cc": "IN"},
  {"name": "Sanchi, Madhya Pradesh", "hi": "सांची, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.4873, "lon": 77.7418, "tz": "+05:30", "cc": "IN"},
  {"name": "Kanpur, Uttar Pradesh", "hi": "कानपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.4499, "lon": 80.3319, "tz": "+05:30", "cc": "IN"},
  {"name": "Agra, Uttar Pradesh", "hi": "आगरा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.1767, "lon": 78.0081, "tz": "+05:30", "cc": "IN"},
  {"name": "Mathura, Uttar Pradesh", "hi": "मथुरा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.4924, "lon": 77.6737, "tz": "+05:30", "cc": "IN"},
  {"name": "Vrindavan, Uttar Pradesh", "hi": "वृंदावन, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.5806, "lon": 77.7006, "tz": "+05:30", "cc": "IN"},
  {"name": "Jhansi, Uttar Pradesh", "hi": "झाँसी, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.4484, "lon": 78.5685, "tz": "+05:30", "cc": "IN"},
  {"name": "Gorakhpur, Uttar Pradesh", "hi": "गोरखपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.7606, "lon": 83.3732, "tz": "+05:30", "cc": "IN"},
  {"name": "Meerut, Uttar Pradesh", "hi": "मेरठ, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.9845, "lon": 77.7064, "tz": "+05:30", "cc": "IN"},
  {"name": "Noida, Uttar Pradesh", "hi": "नोएडा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.5355, "lon": 77.391, "tz": "+05:30", "cc": "IN"},
  {"name": "Ghaziabad, Uttar Pradesh", "hi": "गाज़ियाबाद, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.6692, "lon": 77.4538, "tz": "+05:30", "cc": "IN"},
  {"name": "Greater Noida, Uttar Pradesh", "hi": "ग्रेटर नोएडा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.4744, "lon": 77.504, "tz": "+05:30", "cc": "IN"},
  {"name": "Bareilly, Uttar Pradesh", "hi": "बरेली, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.367, "lon": 79.4304, "tz": "+05:30", "cc": "IN"},
  {"name": "Aligarh, Uttar Pradesh", "hi": "अलीगढ़, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.8974, "lon": 78.088, "tz": "+05:30", "cc": "IN"},
  {"name": "Moradabad, Uttar Pradesh", "hi": "मुरादाबाद, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.8386, "lon": 78.7733, "tz": "+05:30", "cc": "IN"},
  {"name": "Saharanpur, Uttar Pradesh", "hi": "सहारनपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 29.968, "lon": 77.5552, "tz": "+05:30", "cc": "IN"},
  {"name": "Muzaffarnagar, Uttar Pradesh", "hi": "मुज़फ़्फ़रनगर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 29.4727, "lon": 77.7085, "tz": "+05:30", "cc": "IN"},
  {"name": "Firozabad, Uttar Pradesh", "hi": "फ़िरोज़ाबाद, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.1591, "lon": 78.3957, "tz": "+05:30", "cc": "IN"},
  {"name": "Etawah, Uttar Pradesh", "hi": "इटावा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.7855, "lon": 79.0215, "tz": "+05:30", "cc": "IN"},
  {"name": "Mainpuri, Uttar Pradesh", "hi": "मैनपुरी, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.2286, "lon": 79.0289, "tz": "+05:30", "cc": "IN"},
  {"name": "Farrukhabad, Uttar Pradesh", "hi": "फर्रुखाबाद, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.3826, "lon": 79.584, "tz": "+05:30", "cc": "IN"},
  {"name": "Shahjahanpur, Uttar Pradesh", "hi": "शाहजहाँपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.8815, "lon": 79.912, "tz": "+05:30", "cc": "IN"},
  {"name": "Lakhimpur Kheri, Uttar Pradesh", "hi": "लखीमपुर खीरी, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.9462, "lon": 80.7787, "tz": "+05:30", "cc": "IN"},
  {"name": "Sitapur, Uttar Pradesh", "hi": "सीतापुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.5619, "lon": 80.6827, "tz": "+05:30", "cc": "IN"},
  {"name": "Hardoi, Uttar Pradesh", "hi": "हरदोई, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.3949, "lon": 80.1311, "tz": "+05:30", "cc": "IN"},
  {"name": "Unnao, Uttar Pradesh", "hi": "उन्नाव, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.5393, "lon": 80.4878, "tz": "+05:30", "cc": "IN"},
  {"name": "Raebareli, Uttar Pradesh", "hi": "रायबरेली, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.2345, "lon": 81.2409, "tz": "+05:30", "cc": "IN"},
  {"name": "Amethi, Uttar Pradesh", "hi": "अमेठी, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.1542, "lon": 81.8142, "tz": "+05:30", "cc": "IN"},
  {"name": "Sultanpur, Uttar Pradesh", "hi": "सुल्तानपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.2648, "lon": 82.0727, "tz": "+05:30", "cc": "IN"},
  {"name": "Barabanki, Uttar Pradesh", "hi": "बाराबंकी, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.9255, "lon": 81.1904, "tz": "+05:30", "cc": "IN"},
  {"name": "Gonda, Uttar Pradesh", "hi": "गोंडा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.1333, "lon": 81.9619, "tz": "+05:30", "cc": "IN"},
  {"name": "Bahraich, Uttar Pradesh", "hi": "बहराइच, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.5743, "lon": 81.5959, "tz": "+05:30", "cc": "IN"},
  {"name": "Basti, Uttar Pradesh", "hi": "बस्ती, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.814, "lon": 82.763, "tz": "+05:30", "cc": "IN"},
  {"name": "Deoria, Uttar Pradesh", "hi": "देवरिया, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.5024, "lon": 83.7791, "tz": "+05:30", "cc": "IN"},
  {"name": "Azamgarh, Uttar Pradesh", "hi": "आज़मगढ़, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.0739, "lon": 83.1859, "tz": "+05:30", "cc": "IN"},
  {"name": "Mau, Uttar Pradesh", "hi": "मऊ, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.9417, "lon": 83.5611, "tz": "+05:30", "cc": "IN"},
  {"name": "Ballia, Uttar Pradesh", "hi": "बलिया, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.7604, "lon": 84.1471, "tz": "+05:30", "cc": "IN"},
  {"name": "Ghazipur, Uttar Pradesh", "hi": "ग़ाज़ीपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.5878, "lon": 83.5783, "tz": "+05:30", "cc": "IN"},
  {"name": "Jaunpur, Uttar Pradesh", "hi": "जौनपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.7464, "lon": 82.6837, "tz": "+05:30", "cc": "IN"},
  {"name": "Mirzapur, Uttar Pradesh", "hi": "मिर्ज़ापुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.1337, "lon": 82.5644, "tz": "+05:30", "cc": "IN"},
  {"name": "Sonbhadra, Uttar Pradesh", "hi": "सोनभद्र, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 24.685, "lon": 83.0684, "tz": "+05:30", "cc": "IN"},
  {"name": "Pratapgarh, Uttar Pradesh", "hi": "प्रतापगढ़, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.8954, "lon": 81.9438, "tz": "+05:30", "cc": "IN"},
  {"name": "Fatehpur, Uttar Pradesh", "hi": "फतेहपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.92, "lon": 80.8139, "tz": "+05:30", "cc": "IN"},
  {"name": "Banda, Uttar Pradesh", "hi": "बाँदा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.4751, "lon": 80.338, "tz": "+05:30", "cc": "IN"},
  {"name": "Lalitpur, Uttar Pradesh", "hi": "ललितपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 24.6879, "lon": 78.4193, "tz": "+05:30", "cc": "IN"},
  {"name": "Orai, Uttar Pradesh", "hi": "उरई, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.9898, "lon": 79.45, "tz": "+05:30", "cc": "IN"},
  {"name": "Bulandshahr, Uttar Pradesh", "hi": "बुलंदशहर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.407, "lon": 77.8498, "tz": "+05:30", "cc": "IN"},
  {"name": "Hapur, Uttar Pradesh", "hi": "हापुड़, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.7306, "lon": 77.7759, "tz": "+05:30", "cc": "IN"},
  {"name": "Bijnor, Uttar Pradesh", "hi": "बिजनौर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 29.3724, "lon": 78.1358, "tz": "+05:30", "cc": "IN"},
  {"name": "Rampur, Uttar Pradesh", "hi": "रामपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.7983, "lon": 79.022, "tz": "+05:30", "cc": "IN"},
  {"name": "Pilibhit, Uttar Pradesh", "hi": "पीलीभीत, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.6312, "lon": 79.8044, "tz": "+05:30", "cc": "IN"},
  {"name": "Budaun, Uttar Pradesh", "hi": "बदायूँ, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.0339, "lon": 79.1205, "tz": "+05:30", "cc": "IN"},
  {"name": "Kushinagar, Uttar Pradesh", "hi": "कुशीनगर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.7403, "lon": 83.8889, "tz": "+05:30", "cc": "IN"},
  {"name": "Naimisharanya, Uttar Pradesh", "hi": "नैमिषारण्य, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.35, "lon": 80.4833, "tz": "+05:30", "cc": "IN"},
  {"name": "Kota, Rajasthan", "hi": "कोटा, राजस्थान", "state": "Rajasthan", "lat": 25.2138, "lon": 75.8648, "tz": "+05:30", "cc": "IN"},
  {"name": "Udaipur, Rajasthan", "hi": "उदयपुर, राजस्थान", "state": "Rajasthan", "lat": 24.5854, "lon": 73.7125, "tz": "+05:30", "cc": "IN"},
  {"name": "Jodhpur, Rajasthan", "hi": "जोधपुर, राजस्थान", "state": "Rajasthan", "lat": 26.2389, "lon": 73.0243, "tz": "+05:30", "cc": "IN"},
  {"name": "Ajmer, Rajasthan", "hi": "अजमेर, राजस्थान", "state": "Rajasthan", "lat": 26.4499, "lon": 74.6399, "tz": "+05:30", "cc": "IN"},
  {"name": "Bikaner, Rajasthan", "hi": "बीकानेर, राजस्थान", "state": "Rajasthan", "lat": 28.0229, "lon": 73.3119, "tz": "+05:30", "cc": "IN"},
  {"name": "Alwar, Rajasthan", "hi": "अलवर, राजस्थान", "state": "Rajasthan", "lat": 27.553, "lon": 76.6346, "tz": "+05:30", "cc": "IN"},
  {"name": "Bharatpur, Rajasthan", "hi": "भरतपुर, राजस्थान", "state": "Rajasthan", "lat": 27.2152, "lon": 77.503, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhilwara, Rajasthan", "hi": "भीलवाड़ा, राजस्थान", "state": "Rajasthan", "lat": 25.3407, "lon": 74.6313, "tz": "+05:30", "cc": "IN"},
  {"name": "Sikar, Rajasthan", "hi": "सीकर, राजस्थान", "state": "Rajasthan", "lat": 27.6094, "lon": 75.1398, "tz": "+05:30", "cc": "IN"},
  {"name": "Jhunjhunu, Rajasthan", "hi": "झुंझुनू, राजस्थान", "state": "Rajasthan", "lat": 28.1289, "lon": 75.3995, "tz": "+05:30", "cc": "IN"},
  {"name": "Churu, Rajasthan", "hi": "चूरू, राजस्थान", "state": "Rajasthan", "lat": 28.292, "lon": 74.9675, "tz": "+05:30", "cc": "IN"},
  {"name": "Sri Ganganagar, Rajasthan", "hi": "श्री गंगानगर, राजस्थान", "state": "Rajasthan", "lat": 29.9038, "lon": 73.8772, "tz": "+05:30", "cc": "IN"},
  {"name": "Hanumangarh, Rajasthan", "hi": "हनुमानगढ़, राजस्थान", "state": "Rajasthan", "lat": 29.5815, "lon": 74.3294, "tz": "+05:30", "cc": "IN"},
  {"name": "Nagaur, Rajasthan", "hi": "नागौर, राजस्थान", "state": "Rajasthan", "lat": 27.202, "lon": 73.7336, "tz": "+05:30", "cc": "IN"},
  {"name": "Pali, Rajasthan", "hi": "पाली, राजस्थान", "state": "Rajasthan", "lat": 25.7711, "lon": 73.3234, "tz": "+05:30", "cc": "IN"},
  {"name": "Barmer, Rajasthan", "hi": "बाड़मेर, राजस्थान", "state": "Rajasthan", "lat": 25.7521, "lon": 71.3967, "tz": "+05:30", "cc": "IN"},
  {"name": "Jaisalmer, Rajasthan", "hi": "जैसलमेर, राजस्थान", "state": "Rajasthan", "lat": 26.9157, "lon": 70.9083, "tz": "+05:30", "cc": "IN"},
  {"name": "Jalore, Rajasthan", "hi": "जालोर, राजस्थान", "state": "Rajasthan", "lat": 25.3449, "lon": 72.6156, "tz": "+05:30", "cc": "IN"},
  {"name": "Sirohi, Rajasthan", "hi": "सिरोही, राजस्थान", "state": "Rajasthan", "lat": 24.8826, "lon": 72.8589, "tz": "+05:30", "cc": "IN"},
  {"name": "Rajsamand, Rajasthan", "hi": "राजसमंद, राजस्थान", "state": "Rajasthan", "lat": 25.0667, "lon": 73.8833, "tz": "+05:30", "cc": "IN"},
  {"name": "Chittorgarh, Rajasthan", "hi": "चित्तौड़गढ़, राजस्थान", "state": "Rajasthan", "lat": 24.8887, "lon": 74.6269, "tz": "+05:30", "cc": "IN"},
  {"name": "Banswara, Rajasthan", "hi": "बांसवाड़ा, राजस्थान", "state": "Rajasthan", "lat": 23.5461, "lon": 74.435, "tz": "+05:30", "cc": "IN"},
  {"name": "Dungarpur, Rajasthan", "hi": "डूंगरपुर, राजस्थान", "state": "Rajasthan", "lat": 23.8431, "lon": 73.7147, "tz": "+05:30", "cc": "IN"},
  {"name": "Pratapgarh, Rajasthan", "hi": "प्रतापगढ़, राजस्थान", "state": "Rajasthan", "lat": 24.0322, "lon": 74.781, "tz": "+05:30", "cc": "IN"},
  {"name": "Bundi, Rajasthan", "hi": "बूंदी, राजस्थान", "state": "Rajasthan", "lat": 25.4305, "lon": 75.6499, "tz": "+05:30", "cc": "IN"},
  {"name": "Baran, Rajasthan", "hi": "बारां, राजस्थान", "state": "Rajasthan", "lat": 25.1011, "lon": 76.5132, "tz": "+05:30", "cc": "IN"},
  {"name": "Jhalawar, Rajasthan", "hi": "झालावाड़, राजस्थान", "state": "Rajasthan", "lat": 24.5965, "lon": 76.161, "tz": "+05:30", "cc": "IN"},
  {"name": "Tonk, Rajasthan", "hi": "टोंक, राजस्थान", "state": "Rajasthan", "lat": 26.1664, "lon": 75.7885, "tz": "+05:30", "cc": "IN"},
  {"name": "Sawai Madhopur, Rajasthan", "hi": "सवाई माधोपुर, राजस्थान", "state": "Rajasthan", "lat": 25.9928, "lon": 76.3526, "tz": "+05:30", "cc": "IN"},
  {"name": "Dausa, Rajasthan", "hi": "दौसा, राजस्थान", "state": "Rajasthan", "lat": 26.8919, "lon": 76.334, "tz": "+05:30", "cc": "IN"},
  {"name": "Karauli, Rajasthan", "hi": "करौली, राजस्थान", "state": "Rajasthan", "lat": 26.4981, "lon": 77.0265, "tz": "+05:30", "cc": "IN"},
  {"name": "Dholpur, Rajasthan", "hi": "धौलपुर, राजस्थान", "state": "Rajasthan", "lat": 26.7025, "lon": 77.8934, "tz": "+05:30", "cc": "IN"},
  {"name": "Pushkar, Rajasthan", "hi": "पुष्कर, राजस्थान", "state": "Rajasthan", "lat": 26.4897, "lon": 74.5511, "tz": "+05:30", "cc": "IN"},
  {"name": "Nathdwara, Rajasthan", "hi": "नाथद्वारा, राजस्थान", "state": "Rajasthan", "lat": 24.9339, "lon": 73.8225, "tz": "+05:30", "cc": "IN"},
  {"name": "Khatu Shyam Ji, Rajasthan", "hi": "खाटू श्याम जी, राजस्थान", "state": "Rajasthan", "lat": 27.3675, "lon": 75.405, "tz": "+05:30", "cc": "IN"},
  {"name": "Bilaspur, Chhattisgarh", "hi": "बिलासपुर, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 22.0797, "lon": 82.1391, "tz": "+05:30", "cc": "IN"},
  {"name": "Durg, Chhattisgarh", "hi": "दुर्ग, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 21.1904, "lon": 81.2849, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhilai, Chhattisgarh", "hi": "भिलाई, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 21.1938, "lon": 81.3509, "tz": "+05:30", "cc": "IN"},
  {"name": "Korba, Chhattisgarh", "hi": "कोरबा, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 22.3595, "lon": 82.7501, "tz": "+05:30", "cc": "IN"},
  {"name": "Rajnandgaon, Chhattisgarh", "hi": "राजनांदगांव, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 21.0972, "lon": 81.0289, "tz": "+05:30", "cc": "IN"},
  {"name": "Raigarh, Chhattisgarh", "hi": "रायगढ़, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 21.8974, "lon": 83.395, "tz": "+05:30", "cc": "IN"},
  {"name": "Jagdalpur, Chhattisgarh", "hi": "जगदलपुर, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 19.0785, "lon": 82.0214, "tz": "+05:30", "cc": "IN"},
  {"name": "Ambikapur, Chhattisgarh", "hi": "अंबिकापुर, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 23.1186, "lon": 83.195, "tz": "+05:30", "cc": "IN"},
  {"name": "Dhamtari, Chhattisgarh", "hi": "धमतरी, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 20.7072, "lon": 81.5498, "tz": "+05:30", "cc": "IN"},
  {"name": "Mahasamund, Chhattisgarh", "hi": "महासमुंद, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 21.1086, "lon": 82.0968, "tz": "+05:30", "cc": "IN"},
  {"name": "Janjgir, Chhattisgarh", "hi": "जांजगीर, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 22.0124, "lon": 82.575, "tz": "+05:30", "cc": "IN"},
  {"name": "Kanker, Chhattisgarh", "hi": "कांकेर, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 20.2719, "lon": 81.4932, "tz": "+05:30", "cc": "IN"},
  {"name": "Kawardha, Chhattisgarh", "hi": "कवर्धा, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 22.011, "lon": 81.236, "tz": "+05:30", "cc": "IN"},
  {"name": "Dongargarh, Chhattisgarh", "hi": "डोंगरगढ़, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 21.1879, "lon": 80.758, "tz": "+05:30", "cc": "IN"},
  {"name": "Nagpur, Maharashtra", "hi": "नागपुर, महाराष्ट्र", "state": "Maharashtra", "lat": 21.1458, "lon": 79.0882, "tz": "+05:30", "cc": "IN"},
  {"name": "Nashik, Maharashtra", "hi": "नासिक, महाराष्ट्र", "state": "Maharashtra", "lat": 19.9975, "lon": 73.7898, "tz": "+05:30", "cc": "IN"},
  {"name": "Thane, Maharashtra", "hi": "ठाणे, महाराष्ट्र", "state": "Maharashtra", "lat": 19.2183, "lon": 72.9781, "tz": "+05:30", "cc": "IN"},
  {"name": "Navi Mumbai, Maharashtra", "hi": "नवी मुंबई, महाराष्ट्र", "state": "Maharashtra", "lat": 19.033, "lon": 73.0297, "tz": "+05:30", "cc": "IN"},
  {"name": "Chhatrapati Sambhajinagar, Maharashtra", "hi": "छत्रपति संभाजीनगर (औरंगाबाद), महाराष्ट्र", "state": "Maharashtra", "lat": 19.8762, "lon": 75.3433, "tz": "+05:30", "cc": "IN"},
  {"name": "Solapur, Maharashtra", "hi": "सोलापुर, महाराष्ट्र", "state": "Maharashtra", "lat": 17.6599, "lon": 75.9064, "tz": "+05:30", "cc": "IN"},
  {"name": "Kolhapur, Maharashtra", "hi": "कोल्हापुर, महाराष्ट्र", "state": "Maharashtra", "lat": 16.705, "lon": 74.2433, "tz": "+05:30", "cc": "IN"},
  {"name": "Amravati, Maharashtra", "hi": "अमरावती, महाराष्ट्र", "state": "Maharashtra", "lat": 20.932, "lon": 77.7523, "tz": "+05:30", "cc": "IN"},
  {"name": "Akola, Maharashtra", "hi": "अकोला, महाराष्ट्र", "state": "Maharashtra", "lat": 20.7002, "lon": 77.0082, "tz": "+05:30", "cc": "IN"},
  {"name": "Jalgaon, Maharashtra", "hi": "जलगांव, महाराष्ट्र", "state": "Maharashtra", "lat": 21.0077, "lon": 75.5626, "tz": "+05:30", "cc": "IN"},
  {"name": "Dhule, Maharashtra", "hi": "धुले, महाराष्ट्र", "state": "Maharashtra", "lat": 20.9042, "lon": 74.7749, "tz": "+05:30", "cc": "IN"},
  {"name": "Nanded, Maharashtra", "hi": "नांदेड़, महाराष्ट्र", "state": "Maharashtra", "lat": 19.1383, "lon": 77.321, "tz": "+05:30", "cc": "IN"},
  {"name": "Latur, Maharashtra", "hi": "लातूर, महाराष्ट्र", "state": "Maharashtra", "lat": 18.4088, "lon": 76.5604, "tz": "+05:30", "cc": "IN"},
  {"name": "Sangli, Maharashtra", "hi": "सांगली, महाराष्ट्र", "state": "Maharashtra", "lat": 16.8524, "lon": 74.5815, "tz": "+05:30", "cc": "IN"},
  {"name": "Satara, Maharashtra", "hi": "सातारा, महाराष्ट्र", "state": "Maharashtra", "lat": 17.6805, "lon": 74.0183, "tz": "+05:30", "cc": "IN"},
  {"name": "Ahilyanagar, Maharashtra", "hi": "अहिल्यानगर (अहमदनगर), महाराष्ट्र", "state": "Maharashtra", "lat": 19.0948, "lon": 74.748, "tz": "+05:30", "cc": "IN"},
  {"name": "Chandrapur, Maharashtra", "hi": "चंद्रपुर, महाराष्ट्र", "state": "Maharashtra", "lat": 19.9615, "lon": 79.2961, "tz": "+05:30", "cc": "IN"},
  {"name": "Wardha, Maharashtra", "hi": "वर्धा, महाराष्ट्र", "state": "Maharashtra", "lat": 20.7453, "lon": 78.6022, "tz": "+05:30", "cc": "IN"},
  {"name": "Yavatmal, Maharashtra", "hi": "यवतमाल, महाराष्ट्र", "state": "Maharashtra", "lat": 20.3888, "lon": 78.1204, "tz": "+05:30", "cc": "IN"},
  {"name": "Gondia, Maharashtra", "hi": "गोंदिया, महाराष्ट्र", "state": "Maharashtra", "lat": 21.4624, "lon": 80.221, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhandara, Maharashtra", "hi": "भंडारा, महाराष्ट्र", "state": "Maharashtra", "lat": 21.1667, "lon": 79.65, "tz": "+05:30", "cc": "IN"},
  {"name": "Ratnagiri, Maharashtra", "hi": "रत्नागिरी, महाराष्ट्र", "state": "Maharashtra", "lat": 16.9902, "lon": 73.312, "tz": "+05:30", "cc": "IN"},
  {"name": "Sindhudurg, Maharashtra", "hi": "सिंधुदुर्ग, महाराष्ट्र", "state": "Maharashtra", "lat": 16.1667, "lon": 73.7, "tz": "+05:30", "cc": "IN"},
  {"name": "Raigad, Maharashtra", "hi": "रायगढ़ (अलीबाग), महाराष्ट्र", "state": "Maharashtra", "lat": 18.6411, "lon": 72.8722, "tz": "+05:30", "cc": "IN"},
  {"name": "Palghar, Maharashtra", "hi": "पालघर, महाराष्ट्र", "state": "Maharashtra", "lat": 19.6967, "lon": 72.7699, "tz": "+05:30", "cc": "IN"},
  {"name": "Beed, Maharashtra", "hi": "बीड, महाराष्ट्र", "state": "Maharashtra", "lat": 18.9891, "lon": 75.7601, "tz": "+05:30", "cc": "IN"},
  {"name": "Parbhani, Maharashtra", "hi": "परभणी, महाराष्ट्र", "state": "Maharashtra", "lat": 19.261, "lon": 76.7767, "tz": "+05:30", "cc": "IN"},
  {"name": "Jalna, Maharashtra", "hi": "जालना, महाराष्ट्र", "state": "Maharashtra", "lat": 19.841, "lon": 75.8864, "tz": "+05:30", "cc": "IN"},
  {"name": "Buldhana, Maharashtra", "hi": "बुलढाणा, महाराष्ट्र", "state": "Maharashtra", "lat": 20.5293, "lon": 76.1842, "tz": "+05:30", "cc": "IN"},
  {"name": "Washim, Maharashtra", "hi": "वाशिम, महाराष्ट्र", "state": "Maharashtra", "lat": 20.1119, "lon": 77.1319, "tz": "+05:30", "cc": "IN"},
  {"name": "Shirdi, Maharashtra", "hi": "शिरडी, महाराष्ट्र", "state": "Maharashtra", "lat": 19.7645, "lon": 74.4762, "tz": "+05:30", "cc": "IN"},
  {"name": "Trimbakeshwar, Maharashtra", "hi": "त्र्यंबकेश्वर, महाराष्ट्र", "state": "Maharashtra", "lat": 19.9322, "lon": 73.5306, "tz": "+05:30", "cc": "IN"},
  {"name": "Pandharpur, Maharashtra", "hi": "पंढरपुर, महाराष्ट्र", "state": "Maharashtra", "lat": 17.6746, "lon": 75.3237, "tz": "+05:30", "cc": "IN"},
  {"name": "Vadodara, Gujarat", "hi": "वडोदरा, गुजरात", "state": "Gujarat", "lat": 22.3072, "lon": 73.1812, "tz": "+05:30", "cc": "IN"},
  {"name": "Rajkot, Gujarat", "hi": "राजकोट, गुजरात", "state": "Gujarat", "lat": 22.3039, "lon": 70.8022, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhavnagar, Gujarat", "hi": "भावनगर, गुजरात", "state": "Gujarat", "lat": 21.7645, "lon": 72.1519, "tz": "+05:30", "cc": "IN"},
  {"name": "Jamnagar, Gujarat", "hi": "जामनगर, गुजरात", "state": "Gujarat", "lat": 22.4707, "lon": 70.0577, "tz": "+05:30", "cc": "IN"},
  {"name": "Junagadh, Gujarat", "hi": "जूनागढ़, गुजरात", "state": "Gujarat", "lat": 21.5222, "lon": 70.4579, "tz": "+05:30", "cc": "IN"},
  {"name": "Gandhinagar, Gujarat", "hi": "गांधीनगर, गुजरात", "state": "Gujarat", "lat": 23.2156, "lon": 72.6369, "tz": "+05:30", "cc": "IN"},
  {"name": "Anand, Gujarat", "hi": "आणंद, गुजरात", "state": "Gujarat", "lat": 22.5645, "lon": 72.9289, "tz": "+05:30", "cc": "IN"},
  {"name": "Nadiad, Gujarat", "hi": "नडियाद, गुजरात", "state": "Gujarat", "lat": 22.6916, "lon": 72.8634, "tz": "+05:30", "cc": "IN"},
  {"name": "Bharuch, Gujarat", "hi": "भरूच, गुजरात", "state": "Gujarat", "lat": 21.7051, "lon": 72.9959, "tz": "+05:30", "cc": "IN"},
  {"name": "Navsari, Gujarat", "hi": "नवसारी, गुजरात", "state": "Gujarat", "lat": 20.9467, "lon": 72.952, "tz": "+05:30", "cc": "IN"},
  {"name": "Valsad, Gujarat", "hi": "वलसाड, गुजरात", "state": "Gujarat", "lat": 20.5992, "lon": 72.9342, "tz": "+05:30", "cc": "IN"},
  {"name": "Vapi, Gujarat", "hi": "वापी, गुजरात", "state": "Gujarat", "lat": 20.3718, "lon": 72.9047, "tz": "+05:30", "cc": "IN"},
  {"name": "Mehsana, Gujarat", "hi": "मेहसाणा, गुजरात", "state": "Gujarat", "lat": 23.588, "lon": 72.3693, "tz": "+05:30", "cc": "IN"},
  {"name": "Patan, Gujarat", "hi": "पाटण, गुजरात", "state": "Gujarat", "lat": 23.8493, "lon": 72.1266, "tz": "+05:30", "cc": "IN"},
  {"name": "Palanpur, Gujarat", "hi": "पालनपुर, गुजरात", "state": "Gujarat", "lat": 24.1724, "lon": 72.4346, "tz": "+05:30", "cc": "IN"},
  {"name": "Himmatnagar, Gujarat", "hi": "हिम्मतनगर, गुजरात", "state": "Gujarat", "lat": 23.5969, "lon": 72.963, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhuj, Gujarat", "hi": "भुज, गुजरात", "state": "Gujarat", "lat": 23.242, "lon": 69.6669, "tz": "+05:30", "cc": "IN"},
  {"name": "Gandhidham, Gujarat", "hi": "गांधीधाम, गुजरात", "state": "Gujarat", "lat": 23.0753, "lon": 70.1337, "tz": "+05:30", "cc": "IN"},
  {"name": "Morbi, Gujarat", "hi": "मोरबी, गुजरात", "state": "Gujarat", "lat": 22.8173, "lon": 70.8377, "tz": "+05:30", "cc": "IN"},
  {"name": "Surendranagar, Gujarat", "hi": "सुरेंद्रनगर, गुजरात", "state": "Gujarat", "lat": 22.7284, "lon": 71.637, "tz": "+05:30", "cc": "IN"},
  {"name": "Porbandar, Gujarat", "hi": "पोरबंदर, गुजरात", "state": "Gujarat", "lat": 21.6417, "lon": 69.6293, "tz": "+05:30", "cc": "IN"},
  {"name": "Somnath, Gujarat", "hi": "सोमनाथ, गुजरात", "state": "Gujarat", "lat": 20.888, "lon": 70.4012, "tz": "+05:30", "cc": "IN"},
  {"name": "Dwarka, Gujarat", "hi": "द्वारका, गुजरात", "state": "Gujarat", "lat": 22.2442, "lon": 68.9685, "tz": "+05:30", "cc": "IN"},
  {"name": "Godhra, Gujarat", "hi": "गोधरा, गुजरात", "state": "Gujarat", "lat": 22.7788, "lon": 73.6143, "tz": "+05:30", "cc": "IN"},
  {"name": "Dahod, Gujarat", "hi": "दाहोद, गुजरात", "state": "Gujarat", "lat": 22.8374, "lon": 74.2535, "tz": "+05:30", "cc": "IN"},
  {"name": "Gaya, Bihar", "hi": "गया, बिहार", "state": "Bihar", "lat": 24.7914, "lon": 85.0002, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhagalpur, Bihar", "hi": "भागलपुर, बिहार", "state": "Bihar", "lat": 25.2425, "lon": 86.9842, "tz": "+05:30", "cc": "IN"},
  {"name": "Muzaffarpur, Bihar", "hi": "मुज़फ़्फ़रपुर, बिहार", "state": "Bihar", "lat": 26.1197, "lon": 85.391, "tz": "+05:30", "cc": "IN"},
  {"name": "Darbhanga, Bihar", "hi": "दरभंगा, बिहार", "state": "Bihar", "lat": 26.1542, "lon": 85.8918, "tz": "+05:30", "cc": "IN"},
  {"name": "Purnia, Bihar", "hi": "पूर्णिया, बिहार", "state": "Bihar", "lat": 25.7771, "lon": 87.4753, "tz": "+05:30", "cc": "IN"},
  {"name": "Arrah, Bihar", "hi": "आरा, बिहार", "state": "Bihar", "lat": 25.5562, "lon": 84.6634, "tz": "+05:30", "cc": "IN"},
  {"name": "Begusarai, Bihar", "hi": "बेगूसराय, बिहार", "state": "Bihar", "lat": 25.4182, "lon": 86.1272, "tz": "+05:30", "cc": "IN"},
  {"name": "Katihar, Bihar", "hi": "कटिहार, बिहार", "state": "Bihar", "lat": 25.5394, "lon": 87.5719, "tz": "+05:30", "cc": "IN"},
  {"name": "Munger, Bihar", "hi": "मुंगेर, बिहार", "state": "Bihar", "lat": 25.3708, "lon": 86.4734, "tz": "+05:30", "cc": "IN"},
  {"name": "Chhapra, Bihar", "hi": "छपरा, बिहार", "state": "Bihar", "lat": 25.7796, "lon": 84.7499, "tz": "+05:30", "cc": "IN"},
  {"name": "Sasaram, Bihar", "hi": "सासाराम, बिहार", "state": "Bihar", "lat": 24.9489, "lon": 84.0312, "tz": "+05:30", "cc": "IN"},
  {"name": "Hajipur, Bihar", "hi": "हाजीपुर, बिहार", "state": "Bihar", "lat": 25.6892, "lon": 85.2089, "tz": "+05:30", "cc": "IN"},
  {"name": "Siwan, Bihar", "hi": "सिवान, बिहार", "state": "Bihar", "lat": 26.2243, "lon": 84.36, "tz": "+05:30", "cc": "IN"},
  {"name": "Motihari, Bihar", "hi": "मोतिहारी, बिहार", "state": "Bihar", "lat": 26.649, "lon": 84.9165, "tz": "+05:30", "cc": "IN"},
  {"name": "Bettiah, Bihar", "hi": "बेतिया, बिहार", "state": "Bihar", "lat": 26.8027, "lon": 84.5169, "tz": "+05:30", "cc": "IN"},
  {"name": "Samastipur, Bihar", "hi": "समस्तीपुर, बिहार", "state": "Bihar", "lat": 25.8629, "lon": 85.781, "tz": "+05:30", "cc": "IN"},
  {"name": "Madhubani, Bihar", "hi": "मधुबनी, बिहार", "state": "Bihar", "lat": 26.3537, "lon": 86.0717, "tz": "+05:30", "cc": "IN"},
  {"name": "Sitamarhi, Bihar", "hi": "सीतामढ़ी, बिहार", "state": "Bihar", "lat": 26.5887, "lon": 85.4906, "tz": "+05:30", "cc": "IN"},
  {"name": "Saharsa, Bihar", "hi": "सहरसा, बिहार", "state": "Bihar", "lat": 25.8806, "lon": 86.6006, "tz": "+05:30", "cc": "IN"},
  {"name": "Nawada, Bihar", "hi": "नवादा, बिहार", "state": "Bihar", "lat": 24.8868, "lon": 85.5435, "tz": "+05:30", "cc": "IN"},
  {"name": "Buxar, Bihar", "hi": "बक्सर, बिहार", "state": "Bihar", "lat": 25.5647, "lon": 83.9777, "tz": "+05:30", "cc": "IN"},
  {"name": "Aurangabad, Bihar", "hi": "औरंगाबाद, बिहार", "state": "Bihar", "lat": 24.752, "lon": 84.3742, "tz": "+05:30", "cc": "IN"},
  {"name": "Kishanganj, Bihar", "hi": "किशनगंज, बिहार", "state": "Bihar", "lat": 26.0917, "lon": 87.945, "tz": "+05:30", "cc": "IN"},
  {"name": "Nalanda, Bihar", "hi": "नालंदा, बिहार", "state": "Bihar", "lat": 25.1357, "lon": 85.4439, "tz": "+05:30", "cc": "IN"},
  {"name": "Ranchi, Jharkhand", "hi": "रांची, झारखंड", "state": "Jharkhand", "lat": 23.3441, "lon": 85.3096, "tz": "+05:30", "cc": "IN"},
  {"name": "Jamshedpur, Jharkhand", "hi": "जमशेदपुर, झारखंड", "state": "Jharkhand", "lat": 22.8046, "lon": 86.2029, "tz": "+05:30", "cc": "IN"},
  {"name": "Dhanbad, Jharkhand", "hi": "धनबाद, झारखंड", "state": "Jharkhand", "lat": 23.7957, "lon": 86.4304, "tz": "+05:30", "cc": "IN"},
  {"name": "Bokaro, Jharkhand", "hi": "बोकारो, झारखंड", "state": "Jharkhand", "lat": 23.6693, "lon": 86.1511, "tz": "+05:30", "cc": "IN"},
  {"name": "Deoghar, Jharkhand", "hi": "देवघर, झारखंड", "state": "Jharkhand", "lat": 24.482, "lon": 86.6954, "tz": "+05:30", "cc": "IN"},
  {"name": "Hazaribagh, Jharkhand", "hi": "हजारीबाग, झारखंड", "state": "Jharkhand", "lat": 23.9925, "lon": 85.3637, "tz": "+05:30", "cc": "IN"},
  {"name": "Giridih, Jharkhand", "hi": "गिरिडीह, झारखंड", "state": "Jharkhand", "lat": 24.1904, "lon": 86.3005, "tz": "+05:30", "cc": "IN"},
  {"name": "Dumka, Jharkhand", "hi": "दुमका, झारखंड", "state": "Jharkhand", "lat": 24.2685, "lon": 87.2485, "tz": "+05:30", "cc": "IN"},
  {"name": "Daltonganj, Jharkhand", "hi": "डाल्टनगंज (मेदिनीनगर), झारखंड", "state": "Jharkhand", "lat": 24.0369, "lon": 84.0715, "tz": "+05:30", "cc": "IN"},
  {"name": "Chaibasa, Jharkhand", "hi": "चाईबासा, झारखंड", "state": "Jharkhand", "lat": 22.5513, "lon": 85.8027, "tz": "+05:30", "cc": "IN"},
  {"name": "Ramgarh, Jharkhand", "hi": "रामगढ़, झारखंड", "state": "Jharkhand", "lat": 23.6332, "lon": 85.5149, "tz": "+05:30", "cc": "IN"},
  {"name": "Koderma, Jharkhand", "hi": "कोडरमा, झारखंड", "state": "Jharkhand", "lat": 24.4682, "lon": 85.5936, "tz": "+05:30", "cc": "IN"},
  {"name": "Gurugram, Haryana", "hi": "गुरुग्राम, हरियाणा", "state": "Haryana", "lat": 28.4595, "lon": 77.0266, "tz": "+05:30", "cc": "IN"},
  {"name": "Faridabad, Haryana", "hi": "फरीदाबाद, हरियाणा", "state": "Haryana", "lat": 28.4089, "lon": 77.3178, "tz": "+05:30", "cc": "IN"},
  {"name": "Panipat, Haryana", "hi": "पानीपत, हरियाणा", "state": "Haryana", "lat": 29.3909, "lon": 76.9635, "tz": "+05:30", "cc": "IN"},
  {"name": "Ambala, Haryana", "hi": "अंबाला, हरियाणा", "state": "Haryana", "lat": 30.3782, "lon": 76.7767, "tz": "+05:30", "cc": "IN"},
  {"name": "Karnal, Haryana", "hi": "करनाल, हरियाणा", "state": "Haryana", "lat": 29.6857, "lon": 76.9905, "tz": "+05:30", "cc": "IN"},
  {"name": "Hisar, Haryana", "hi": "हिसार, हरियाणा", "state": "Haryana", "lat": 29.1492, "lon": 75.7217, "tz": "+05:30", "cc": "IN"},
  {"name": "Rohtak, Haryana", "hi": "रोहतक, हरियाणा", "state": "Haryana", "lat": 28.8955, "lon": 76.6066, "tz": "+05:30", "cc": "IN"},
  {"name": "Sonipat, Haryana", "hi": "सोनीपत, हरियाणा", "state": "Haryana", "lat": 28.9931, "lon": 77.0151, "tz": "+05:30", "cc": "IN"},
  {"name": "Panchkula, Haryana", "hi": "पंचकूला, हरियाणा", "state": "Haryana", "lat": 30.6942, "lon": 76.8606, "tz": "+05:30", "cc": "IN"},
  {"name": "Yamunanagar, Haryana", "hi": "यमुनानगर, हरियाणा", "state": "Haryana", "lat": 30.129, "lon": 77.2674, "tz": "+05:30", "cc": "IN"},
  {"name": "Kurukshetra, Haryana", "hi": "कुरुक्षेत्र, हरियाणा", "state": "Haryana", "lat": 29.9695, "lon": 76.8783, "tz": "+05:30", "cc": "IN"},
  {"name": "Sirsa, Haryana", "hi": "सिरसा, हरियाणा", "state": "Haryana", "lat": 29.5321, "lon": 75.0318, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhiwani, Haryana", "hi": "भिवानी, हरियाणा", "state": "Haryana", "lat": 28.7975, "lon": 76.1322, "tz": "+05:30", "cc": "IN"},
  {"name": "Rewari, Haryana", "hi": "रेवाड़ी, हरियाणा", "state": "Haryana", "lat": 28.199, "lon": 76.6191, "tz": "+05:30", "cc": "IN"},
  {"name": "Jind, Haryana", "hi": "जींद, हरियाणा", "state": "Haryana", "lat": 29.3159, "lon": 76.314, "tz": "+05:30", "cc": "IN"},
  {"name": "Kaithal, Haryana", "hi": "कैथल, हरियाणा", "state": "Haryana", "lat": 29.8044, "lon": 76.4039, "tz": "+05:30", "cc": "IN"},
  {"name": "Palwal, Haryana", "hi": "पलवल, हरियाणा", "state": "Haryana", "lat": 28.1447, "lon": 77.326, "tz": "+05:30", "cc": "IN"},
  {"name": "Jhajjar, Haryana", "hi": "झज्जर, हरियाणा", "state": "Haryana", "lat": 28.6063, "lon": 76.6565, "tz": "+05:30", "cc": "IN"},
  {"name": "Fatehabad, Haryana", "hi": "फतेहाबाद, हरियाणा", "state": "Haryana", "lat": 29.5153, "lon": 75.4557, "tz": "+05:30", "cc": "IN"},
  {"name": "Narnaul, Haryana", "hi": "नारनौल, हरियाणा", "state": "Haryana", "lat": 28.0444, "lon": 76.1083, "tz": "+05:30", "cc": "IN"},
  {"name": "Amritsar, Punjab", "hi": "अमृतसर, पंजाब", "state": "Punjab", "lat": 31.634, "lon": 74.8723, "tz": "+05:30", "cc": "IN"},
  {"name": "Ludhiana, Punjab", "hi": "लुधियाना, पंजाब", "state": "Punjab", "lat": 30.901, "lon": 75.8573, "tz": "+05:30", "cc": "IN"},
  {"name": "Jalandhar, Punjab", "hi": "जालंधर, पंजाब", "state": "Punjab", "lat": 31.326, "lon": 75.5762, "tz": "+05:30", "cc": "IN"},
  {"name": "Patiala, Punjab", "hi": "पटियाला, पंजाब", "state": "Punjab", "lat": 30.3398, "lon": 76.3869, "tz": "+05:30", "cc": "IN"},
  {"name": "Bathinda, Punjab", "hi": "बठिंडा, पंजाब", "state": "Punjab", "lat": 30.211, "lon": 74.9455, "tz": "+05:30", "cc": "IN"},
  {"name": "Mohali, Punjab", "hi": "मोहाली, पंजाब", "state": "Punjab", "lat": 30.7046, "lon": 76.7179, "tz": "+05:30", "cc": "IN"},
  {"name": "Pathankot, Punjab", "hi": "पठानकोट, पंजाब", "state": "Punjab", "lat": 32.2643, "lon": 75.6421, "tz": "+05:30", "cc": "IN"},
  {"name": "Hoshiarpur, Punjab", "hi": "होशियारपुर, पंजाब", "state": "Punjab", "lat": 31.5143, "lon": 75.9115, "tz": "+05:30", "cc": "IN"},
  {"name": "Moga, Punjab", "hi": "मोगा, पंजाब", "state": "Punjab", "lat": 30.8165, "lon": 75.1717, "tz": "+05:30", "cc": "IN"},
  {"name": "Firozpur, Punjab", "hi": "फिरोजपुर, पंजाब", "state": "Punjab", "lat": 30.9257, "lon": 74.6131, "tz": "+05:30", "cc": "IN"},
  {"name": "Sangrur, Punjab", "hi": "संगरूर, पंजाब", "state": "Punjab", "lat": 30.2458, "lon": 75.8421, "tz": "+05:30", "cc": "IN"},
  {"name": "Gurdaspur, Punjab", "hi": "गुरदासपुर, पंजाब", "state": "Punjab", "lat": 32.0419, "lon": 75.4053, "tz": "+05:30", "cc": "IN"},
  {"name": "Kapurthala, Punjab", "hi": "कपूरथला, पंजाब", "state": "Punjab", "lat": 31.3801, "lon": 75.3811, "tz": "+05:30", "cc": "IN"},
  {"name": "Barnala, Punjab", "hi": "बरनाला, पंजाब", "state": "Punjab", "lat": 30.3752, "lon": 75.5468, "tz": "+05:30", "cc": "IN"},
  {"name": "Faridkot, Punjab", "hi": "फरीदकोट, पंजाब", "state": "Punjab", "lat": 30.6768, "lon": 74.7555, "tz": "+05:30", "cc": "IN"},
  {"name": "Phagwara, Punjab", "hi": "फगवाड़ा, पंजाब", "state": "Punjab", "lat": 31.224, "lon": 75.7708, "tz": "+05:30", "cc": "IN"},
  {"name": "Dehradun, Uttarakhand", "hi": "देहरादून, उत्तराखंड", "state": "Uttarakhand", "lat": 30.3165, "lon": 78.0322, "tz": "+05:30", "cc": "IN"},
  {"name": "Rishikesh, Uttarakhand", "hi": "ऋषिकेश, उत्तराखंड", "state": "Uttarakhand", "lat": 30.0869, "lon": 78.2676, "tz": "+05:30", "cc": "IN"},
  {"name": "Roorkee, Uttarakhand", "hi": "रुड़की, उत्तराखंड", "state": "Uttarakhand", "lat": 29.8543, "lon": 77.888, "tz": "+05:30", "cc": "IN"},
  {"name": "Haldwani, Uttarakhand", "hi": "हल्द्वानी, उत्तराखंड", "state": "Uttarakhand", "lat": 29.2183, "lon": 79.513, "tz": "+05:30", "cc": "IN"},
  {"name": "Nainital, Uttarakhand", "hi": "नैनीताल, उत्तराखंड", "state": "Uttarakhand", "lat": 29.3919, "lon": 79.4542, "tz": "+05:30", "cc": "IN"},
  {"name": "Rudrapur, Uttarakhand", "hi": "रुद्रपुर, उत्तराखंड", "state": "Uttarakhand", "lat": 28.9845, "lon": 79.4141, "tz": "+05:30", "cc": "IN"},
  {"name": "Kashipur, Uttarakhand", "hi": "काशीपुर, उत्तराखंड", "state": "Uttarakhand", "lat": 29.2104, "lon": 78.9619, "tz": "+05:30", "cc": "IN"},
  {"name": "Almora, Uttarakhand", "hi": "अल्मोड़ा, उत्तराखंड", "state": "Uttarakhand", "lat": 29.5892, "lon": 79.6467, "tz": "+05:30", "cc": "IN"},
  {"name": "Pithoragarh, Uttarakhand", "hi": "पिथौरागढ़, उत्तराखंड", "state": "Uttarakhand", "lat": 29.5829, "lon": 80.2182, "tz": "+05:30", "cc": "IN"},
  {"name": "Badrinath, Uttarakhand", "hi": "बद्रीनाथ, उत्तराखंड", "state": "Uttarakhand", "lat": 30.7433, "lon": 79.4938, "tz": "+05:30", "cc": "IN"},
  {"name": "Kedarnath, Uttarakhand", "hi": "केदारनाथ, उत्तराखंड", "state": "Uttarakhand", "lat": 30.7346, "lon": 79.0669, "tz": "+05:30", "cc": "IN"},
  {"name": "Tehri, Uttarakhand", "hi": "टिहरी, उत्तराखंड", "state": "Uttarakhand", "lat": 30.3753, "lon": 78.4357, "tz": "+05:30", "cc": "IN"},
  {"name": "Pauri, Uttarakhand", "hi": "पौड़ी, उत्तराखंड", "state": "Uttarakhand", "lat": 30.1489, "lon": 78.7747, "tz": "+05:30", "cc": "IN"},
  {"name": "Chamoli, Uttarakhand", "hi": "चमोली, उत्तराखंड", "state": "Uttarakhand", "lat": 30.4085, "lon": 79.321, "tz": "+05:30", "cc": "IN"},
  {"name": "Uttarkashi, Uttarakhand", "hi": "उत्तरकाशी, उत्तराखंड", "state": "Uttarakhand", "lat": 30.7268, "lon": 78.4354, "tz": "+05:30", "cc": "IN"},
  {"name": "Shimla, Himachal Pradesh", "hi": "शिमला, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.1048, "lon": 77.1734, "tz": "+05:30", "cc": "IN"},
  {"name": "Dharamshala, Himachal Pradesh", "hi": "धर्मशाला, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 32.219, "lon": 76.3234, "tz": "+05:30", "cc": "IN"},
  {"name": "Mandi, Himachal Pradesh", "hi": "मंडी, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.7088, "lon": 76.9318, "tz": "+05:30", "cc": "IN"},
  {"name": "Solan, Himachal Pradesh", "hi": "सोलन, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 30.9045, "lon": 77.0967, "tz": "+05:30", "cc": "IN"},
  {"name": "Kullu, Himachal Pradesh", "hi": "कुल्लू, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.9579, "lon": 77.1095, "tz": "+05:30", "cc": "IN"},
  {"name": "Manali, Himachal Pradesh", "hi": "मनाली, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 32.2432, "lon": 77.1892, "tz": "+05:30", "cc": "IN"},
  {"name": "Kangra, Himachal Pradesh", "hi": "कांगड़ा, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 32.0998, "lon": 76.2691, "tz": "+05:30", "cc": "IN"},
  {"name": "Hamirpur, Himachal Pradesh", "hi": "हमीरपुर, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.6862, "lon": 76.5213, "tz": "+05:30", "cc": "IN"},
  {"name": "Una, Himachal Pradesh", "hi": "ऊना, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.4685, "lon": 76.2708, "tz": "+05:30", "cc": "IN"},
  {"name": "Bilaspur, Himachal Pradesh", "hi": "बिलासपुर, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.3267, "lon": 76.76, "tz": "+05:30", "cc": "IN"},
  {"name": "Chamba, Himachal Pradesh", "hi": "चंबा, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 32.5534, "lon": 76.1258, "tz": "+05:30", "cc": "IN"},
  {"name": "Nahan, Himachal Pradesh", "hi": "नाहन, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 30.5596, "lon": 77.2955, "tz": "+05:30", "cc": "IN"},
  {"name": "Baddi, Himachal Pradesh", "hi": "बद्दी, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 30.9578, "lon": 76.7914, "tz": "+05:30", "cc": "IN"},
  {"name": "Jammu, Jammu & Kashmir", "hi": "जम्मू, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 32.7266, "lon": 74.857, "tz": "+05:30", "cc": "IN"},
  {"name": "Srinagar, Jammu & Kashmir", "hi": "श्रीनगर, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 34.0837, "lon": 74.7973, "tz": "+05:30", "cc": "IN"},
  {"name": "Anantnag, Jammu & Kashmir", "hi": "अनंतनाग, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 33.7311, "lon": 75.1487, "tz": "+05:30", "cc": "IN"},
  {"name": "Udhampur, Jammu & Kashmir", "hi": "उधमपुर, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 32.916, "lon": 75.1416, "tz": "+05:30", "cc": "IN"},
  {"name": "Kathua, Jammu & Kashmir", "hi": "कठुआ, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 32.3865, "lon": 75.5174, "tz": "+05:30", "cc": "IN"},
  {"name": "Baramulla, Jammu & Kashmir", "hi": "बारामूला, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 34.209, "lon": 74.3436, "tz": "+05:30", "cc": "IN"},
  {"name": "Katra, Jammu & Kashmir", "hi": "कटरा, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 32.9915, "lon": 74.9318, "tz": "+05:30", "cc": "IN"},
  {"name": "Leh, Ladakh", "hi": "लेह, लद्दाख", "state": "Ladakh", "lat": 34.1526, "lon": 77.5771, "tz": "+05:30", "cc": "IN"},
  {"name": "Kargil, Ladakh", "hi": "कारगिल, लद्दाख", "state": "Ladakh", "lat": 34.5539, "lon": 76.1349, "tz": "+05:30", "cc": "IN"},
  {"name": "Mysuru, Karnataka", "hi": "मैसूरु, कर्नाटक", "state": "Karnataka", "lat": 12.2958, "lon": 76.6394, "tz": "+05:30", "cc": "IN"},
  {"name": "Hubballi, Karnataka", "hi": "हुब्बल्ली, कर्नाटक", "state": "Karnataka", "lat": 15.3647, "lon": 75.124, "tz": "+05:30", "cc": "IN"},
  {"name": "Dharwad, Karnataka", "hi": "धारवाड़, कर्नाटक", "state": "Karnataka", "lat": 15.4589, "lon": 75.0078, "tz": "+05:30", "cc": "IN"},
  {"name": "Mangaluru, Karnataka", "hi": "मंगलुरु, कर्नाटक", "state": "Karnataka", "lat": 12.9141, "lon": 74.856, "tz": "+05:30", "cc": "IN"},
  {"name": "Belagavi, Karnataka", "hi": "बेलगावी, कर्नाटक", "state": "Karnataka", "lat": 15.8497, "lon": 74.4977, "tz": "+05:30", "cc": "IN"},
  {"name": "Kalaburagi, Karnataka", "hi": "कलबुर्गी, कर्नाटक", "state": "Karnataka", "lat": 17.3297, "lon": 76.8343, "tz": "+05:30", "cc": "IN"},
  {"name": "Ballari, Karnataka", "hi": "बल्लारी, कर्नाटक", "state": "Karnataka", "lat": 15.1394, "lon": 76.9214, "tz": "+05:30", "cc": "IN"},
  {"name": "Davanagere, Karnataka", "hi": "दावणगेरे, कर्नाटक", "state": "Karnataka", "lat": 14.4644, "lon": 75.9218, "tz": "+05:30", "cc": "IN"},
  {"name": "Shivamogga, Karnataka", "hi": "शिवमोग्गा, कर्नाटक", "state": "Karnataka", "lat": 13.9299, "lon": 75.5681, "tz": "+05:30", "cc": "IN"},
  {"name": "Tumakuru, Karnataka", "hi": "तुमकुरु, कर्नाटक", "state": "Karnataka", "lat": 13.3379, "lon": 77.1173, "tz": "+05:30", "cc": "IN"},
  {"name": "Vijayapura, Karnataka", "hi": "विजयपुरा, कर्नाटक", "state": "Karnataka", "lat": 16.8302, "lon": 75.71, "tz": "+05:30", "cc": "IN"},
  {"name": "Udupi, Karnataka", "hi": "उडुपी, कर्नाटक", "state": "Karnataka", "lat": 13.3409, "lon": 74.7421, "tz": "+05:30", "cc": "IN"},
  {"name": "Raichur, Karnataka", "hi": "रायचूर, कर्नाटक", "state": "Karnataka", "lat": 16.212, "lon": 77.3439, "tz": "+05:30", "cc": "IN"},
  {"name": "Bidar, Karnataka", "hi": "बीदर, कर्नाटक", "state": "Karnataka", "lat": 17.9104, "lon": 77.5199, "tz": "+05:30", "cc": "IN"},
  {"name": "Hassan, Karnataka", "hi": "हासन, कर्नाटक", "state": "Karnataka", "lat": 13.0033, "lon": 76.1004, "tz": "+05:30", "cc": "IN"},
  {"name": "Mandya, Karnataka", "hi": "मांड्या, कर्नाटक", "state": "Karnataka", "lat": 12.5218, "lon": 76.8951, "tz": "+05:30", "cc": "IN"},
  {"name": "Chikkamagaluru, Karnataka", "hi": "चिक्कमगलुरु, कर्नाटक", "state": "Karnataka", "lat": 13.3161, "lon": 75.772, "tz": "+05:30", "cc": "IN"},
  {"name": "Kolar, Karnataka", "hi": "कोलार, कर्नाटक", "state": "Karnataka", "lat": 13.1362, "lon": 78.1292, "tz": "+05:30", "cc": "IN"},
  {"name": "Chitradurga, Karnataka", "hi": "चित्रदुर्ग, कर्नाटक", "state": "Karnataka", "lat": 14.2251, "lon": 76.398, "tz": "+05:30", "cc": "IN"},
  {"name": "Bagalkot, Karnataka", "hi": "बागलकोट, कर्नाटक", "state": "Karnataka", "lat": 16.1691, "lon": 75.6615, "tz": "+05:30", "cc": "IN"},
  {"name": "Hospet, Karnataka", "hi": "होसपेट, कर्नाटक", "state": "Karnataka", "lat": 15.2689, "lon": 76.3909, "tz": "+05:30", "cc": "IN"},
  {"name": "Gadag, Karnataka", "hi": "गदग, कर्नाटक", "state": "Karnataka", "lat": 15.4315, "lon": 75.6355, "tz": "+05:30", "cc": "IN"},
  {"name": "Karwar, Karnataka", "hi": "कारवार, कर्नाटक", "state": "Karnataka", "lat": 14.8185, "lon": 74.1416, "tz": "+05:30", "cc": "IN"},
  {"name": "Madikeri, Karnataka", "hi": "मडिकेरी, कर्नाटक", "state": "Karnataka", "lat": 12.4244, "lon": 75.7382, "tz": "+05:30", "cc": "IN"},
  {"name": "Coimbatore, Tamil Nadu", "hi": "कोयंबटूर, तमिलनाडु", "state": "Tamil Nadu", "lat": 11.0168, "lon": 76.9558, "tz": "+05:30", "cc": "IN"},
  {"name": "Madurai, Tamil Nadu", "hi": "मदुरै, तमिलनाडु", "state": "Tamil Nadu", "lat": 9.9252, "lon": 78.1198, "tz": "+05:30", "cc": "IN"},
  {"name": "Tiruchirappalli, Tamil Nadu", "hi": "तिरुचिरापल्ली, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.7905, "lon": 78.7047, "tz": "+05:30", "cc": "IN"},
  {"name": "Salem, Tamil Nadu", "hi": "सेलम, तमिलनाडु", "state": "Tamil Nadu", "lat": 11.6643, "lon": 78.146, "tz": "+05:30", "cc": "IN"},
  {"name": "Tirunelveli, Tamil Nadu", "hi": "तिरुनेलवेली, तमिलनाडु", "state": "Tamil Nadu", "lat": 8.7139, "lon": 77.7567, "tz": "+05:30", "cc": "IN"},
  {"name": "Tiruppur, Tamil Nadu", "hi": "तिरुपुर, तमिलनाडु", "state": "Tamil Nadu", "lat": 11.1085, "lon": 77.3411, "tz": "+05:30", "cc": "IN"},
  {"name": "Erode, Tamil Nadu", "hi": "इरोड, तमिलनाडु", "state": "Tamil Nadu", "lat": 11.341, "lon": 77.7172, "tz": "+05:30", "cc": "IN"},
  {"name": "Vellore, Tamil Nadu", "hi": "वेल्लोर, तमिलनाडु", "state": "Tamil Nadu", "lat": 12.9165, "lon": 79.1325, "tz": "+05:30", "cc": "IN"},
  {"name": "Thoothukudi, Tamil Nadu", "hi": "तूतुकुडी, तमिलनाडु", "state": "Tamil Nadu", "lat": 8.7642, "lon": 78.1348, "tz": "+05:30", "cc": "IN"},
  {"name": "Thanjavur, Tamil Nadu", "hi": "तंजावुर, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.787, "lon": 79.1378, "tz": "+05:30", "cc": "IN"},
  {"name": "Dindigul, Tamil Nadu", "hi": "डिंडीगुल, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.3624, "lon": 77.9695, "tz": "+05:30", "cc": "IN"},
  {"name": "Kanchipuram, Tamil Nadu", "hi": "कांचीपुरम, तमिलनाडु", "state": "Tamil Nadu", "lat": 12.8342, "lon": 79.7036, "tz": "+05:30", "cc": "IN"},
  {"name": "Nagercoil, Tamil Nadu", "hi": "नागरकोइल, तमिलनाडु", "state": "Tamil Nadu", "lat": 8.1833, "lon": 77.4119, "tz": "+05:30", "cc": "IN"},
  {"name": "Kumbakonam, Tamil Nadu", "hi": "कुंभकोणम, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.9602, "lon": 79.3845, "tz": "+05:30", "cc": "IN"},
  {"name": "Hosur, Tamil Nadu", "hi": "होसूर, तमिलनाडु", "state": "Tamil Nadu", "lat": 12.7409, "lon": 77.8253, "tz": "+05:30", "cc": "IN"},
  {"name": "Cuddalore, Tamil Nadu", "hi": "कुड्डालोर, तमिलनाडु", "state": "Tamil Nadu", "lat": 11.748, "lon": 79.7714, "tz": "+05:30", "cc": "IN"},
  {"name": "Rameswaram, Tamil Nadu", "hi": "रामेश्वरम, तमिलनाडु", "state": "Tamil Nadu", "lat": 9.2876, "lon": 79.3129, "tz": "+05:30", "cc": "IN"},
  {"name": "Kanyakumari, Tamil Nadu", "hi": "कन्याकुमारी, तमिलनाडु", "state": "Tamil Nadu", "lat": 8.0883, "lon": 77.5385, "tz": "+05:30", "cc": "IN"},
  {"name": "Ooty, Tamil Nadu", "hi": "ऊटी, तमिलनाडु", "state": "Tamil Nadu", "lat": 11.4102, "lon": 76.695, "tz": "+05:30", "cc": "IN"},
  {"name": "Karur, Tamil Nadu", "hi": "करूर, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.9601, "lon": 78.0766, "tz": "+05:30", "cc": "IN"},
  {"name": "Sivakasi, Tamil Nadu", "hi": "शिवकाशी, तमिलनाडु", "state": "Tamil Nadu", "lat": 9.4533, "lon": 77.8024, "tz": "+05:30", "cc": "IN"},
  {"name": "Namakkal, Tamil Nadu", "hi": "नामक्कल, तमिलनाडु", "state": "Tamil Nadu", "lat": 11.2194, "lon": 78.1678, "tz": "+05:30", "cc": "IN"},
  {"name": "Visakhapatnam, Andhra Pradesh", "hi": "विशाखापत्तनम, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 17.6868, "lon": 83.2185, "tz": "+05:30", "cc": "IN"},
  {"name": "Tirupati, Andhra Pradesh", "hi": "तिरुपति, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 13.6288, "lon": 79.4192, "tz": "+05:30", "cc": "IN"},
  {"name": "Vijayawada, Andhra Pradesh", "hi": "विजयवाड़ा, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.5062, "lon": 80.648, "tz": "+05:30", "cc": "IN"},
  {"name": "Guntur, Andhra Pradesh", "hi": "गुंटूर, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.3067, "lon": 80.4365, "tz": "+05:30", "cc": "IN"},
  {"name": "Nellore, Andhra Pradesh", "hi": "नेल्लोर, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 14.4426, "lon": 79.9865, "tz": "+05:30", "cc": "IN"},
  {"name": "Kurnool, Andhra Pradesh", "hi": "कुरनूल, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 15.8281, "lon": 78.0373, "tz": "+05:30", "cc": "IN"},
  {"name": "Rajahmundry, Andhra Pradesh", "hi": "राजमुंदरी, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 17.0005, "lon": 81.804, "tz": "+05:30", "cc": "IN"},
  {"name": "Kakinada, Andhra Pradesh", "hi": "काकीनाडा, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.9891, "lon": 82.2475, "tz": "+05:30", "cc": "IN"},
  {"name": "Kadapa, Andhra Pradesh", "hi": "कडपा, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 14.4673, "lon": 78.8242, "tz": "+05:30", "cc": "IN"},
  {"name": "Anantapur, Andhra Pradesh", "hi": "अनंतपुर, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 14.6819, "lon": 77.6006, "tz": "+05:30", "cc": "IN"},
  {"name": "Eluru, Andhra Pradesh", "hi": "एलुरु, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.7107, "lon": 81.0952, "tz": "+05:30", "cc": "IN"},
  {"name": "Ongole, Andhra Pradesh", "hi": "ओंगोल, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 15.5057, "lon": 80.0499, "tz": "+05:30", "cc": "IN"},
  {"name": "Vizianagaram, Andhra Pradesh", "hi": "विजयनगरम, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 18.1067, "lon": 83.3956, "tz": "+05:30", "cc": "IN"},
  {"name": "Srikakulam, Andhra Pradesh", "hi": "श्रीकाकुलम, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 18.2949, "lon": 83.8938, "tz": "+05:30", "cc": "IN"},
  {"name": "Amaravati, Andhra Pradesh", "hi": "अमरावती, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.5131, "lon": 80.5165, "tz": "+05:30", "cc": "IN"},
  {"name": "Chittoor, Andhra Pradesh", "hi": "चित्तूर, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 13.2172, "lon": 79.1003, "tz": "+05:30", "cc": "IN"},
  {"name": "Machilipatnam, Andhra Pradesh", "hi": "मछलीपट्टनम, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.1809, "lon": 81.1303, "tz": "+05:30", "cc": "IN"},
  {"name": "Warangal, Telangana", "hi": "वारंगल, तेलंगाना", "state": "Telangana", "lat": 17.9689, "lon": 79.5941, "tz": "+05:30", "cc": "IN"},
  {"name": "Nizamabad, Telangana", "hi": "निज़ामाबाद, तेलंगाना", "state": "Telangana", "lat": 18.6725, "lon": 78.0941, "tz": "+05:30", "cc": "IN"},
  {"name": "Karimnagar, Telangana", "hi": "करीमनगर, तेलंगाना", "state": "Telangana", "lat": 18.4386, "lon": 79.1288, "tz": "+05:30", "cc": "IN"},
  {"name": "Khammam, Telangana", "hi": "खम्मम, तेलंगाना", "state": "Telangana", "lat": 17.2473, "lon": 80.1514, "tz": "+05:30", "cc": "IN"},
  {"name": "Ramagundam, Telangana", "hi": "रामागुंडम, तेलंगाना", "state": "Telangana", "lat": 18.755, "lon": 79.474, "tz": "+05:30", "cc": "IN"},
  {"name": "Mahabubnagar, Telangana", "hi": "महबूबनगर, तेलंगाना", "state": "Telangana", "lat": 16.7488, "lon": 78.0035, "tz": "+05:30", "cc": "IN"},
  {"name": "Nalgonda, Telangana", "hi": "नलगोंडा, तेलंगाना", "state": "Telangana", "lat": 17.0575, "lon": 79.2684, "tz": "+05:30", "cc": "IN"},
  {"name": "Adilabad, Telangana", "hi": "आदिलाबाद, तेलंगाना", "state": "Telangana", "lat": 19.6641, "lon": 78.532, "tz": "+05:30", "cc": "IN"},
  {"name": "Suryapet, Telangana", "hi": "सूर्यापेट, तेलंगाना", "state": "Telangana", "lat": 17.1415, "lon": 79.6236, "tz": "+05:30", "cc": "IN"},
  {"name": "Siddipet, Telangana", "hi": "सिद्दीपेट, तेलंगाना", "state": "Telangana", "lat": 18.1019, "lon": 78.8521, "tz": "+05:30", "cc": "IN"},
  {"name": "Mancherial, Telangana", "hi": "मंचेरियल, तेलंगाना", "state": "Telangana", "lat": 18.8714, "lon": 79.4443, "tz": "+05:30", "cc": "IN"},
  {"name": "Secunderabad, Telangana", "hi": "सिकंदराबाद, तेलंगाना", "state": "Telangana", "lat": 17.4399, "lon": 78.4983, "tz": "+05:30", "cc": "IN"},
  {"name": "Kochi, Kerala", "hi": "कोच्चि, केरल", "state": "Kerala", "lat": 9.9312, "lon": 76.2673, "tz": "+05:30", "cc": "IN"},
  {"name": "Thiruvananthapuram, Kerala", "hi": "तिरुवनंतपुरम, केरल", "state": "Kerala", "lat": 8.5241, "lon": 76.9366, "tz": "+05:30", "cc": "IN"},
  {"name": "Kozhikode, Kerala", "hi": "कोझिकोड, केरल", "state": "Kerala", "lat": 11.2588, "lon": 75.7804, "tz": "+05:30", "cc": "IN"},
  {"name": "Thrissur, Kerala", "hi": "त्रिशूर, केरल", "state": "Kerala", "lat": 10.5276, "lon": 76.2144, "tz": "+05:30", "cc": "IN"},
  {"name": "Kollam, Kerala", "hi": "कोल्लम, केरल", "state": "Kerala", "lat": 8.8932, "lon": 76.6141, "tz": "+05:30", "cc": "IN"},
  {"name": "Palakkad, Kerala", "hi": "पलक्कड़, केरल", "state": "Kerala", "lat": 10.7867, "lon": 76.6548, "tz": "+05:30", "cc": "IN"},
  {"name": "Alappuzha, Kerala", "hi": "अलप्पुझा, केरल", "state": "Kerala", "lat": 9.4981, "lon": 76.3388, "tz": "+05:30", "cc": "IN"},
  {"name": "Kannur, Kerala", "hi": "कन्नूर, केरल", "state": "Kerala", "lat": 11.8745, "lon": 75.3704, "tz": "+05:30", "cc": "IN"},
  {"name": "Kottayam, Kerala", "hi": "कोट्टायम, केरल", "state": "Kerala", "lat": 9.5916, "lon": 76.5222, "tz": "+05:30", "cc": "IN"},
  {"name": "Malappuram, Kerala", "hi": "मलप्पुरम, केरल", "state": "Kerala", "lat": 11.051, "lon": 76.0711, "tz": "+05:30", "cc": "IN"},
  {"name": "Kasaragod, Kerala", "hi": "कासरगोड, केरल", "state": "Kerala", "lat": 12.4996, "lon": 74.9869, "tz": "+05:30", "cc": "IN"},
  {"name": "Pathanamthitta, Kerala", "hi": "पतनमथिट्टा, केरल", "state": "Kerala", "lat": 9.2648, "lon": 76.787, "tz": "+05:30", "cc": "IN"},
  {"name": "Idukki, Kerala", "hi": "इडुक्की, केरल", "state": "Kerala", "lat": 9.9189, "lon": 77.1025, "tz": "+05:30", "cc": "IN"},
  {"name": "Wayanad, Kerala", "hi": "वायनाड (कलपेट्टा), केरल", "state": "Kerala", "lat": 11.6085, "lon": 76.0827, "tz": "+05:30", "cc": "IN"},
  {"name": "Guruvayur, Kerala", "hi": "गुरुवायुर, केरल", "state": "Kerala", "lat": 10.5944, "lon": 76.0414, "tz": "+05:30", "cc": "IN"},
  {"name": "Howrah, West Bengal", "hi": "हावड़ा, पश्चिम बंगाल", "state": "West Bengal", "lat": 22.5958, "lon": 88.2636, "tz": "+05:30", "cc": "IN"},
  {"name": "Siliguri, West Bengal", "hi": "सिलीगुड़ी, पश्चिम बंगाल", "state": "West Bengal", "lat": 26.7271, "lon": 88.3953, "tz": "+05:30", "cc": "IN"},
  {"name": "Durgapur, West Bengal", "hi": "दुर्गापुर, पश्चिम बंगाल", "state": "West Bengal", "lat": 23.5204, "lon": 87.3119, "tz": "+05:30", "cc": "IN"},
  {"name": "Asansol, West Bengal", "hi": "आसनसोल, पश्चिम बंगाल", "state": "West Bengal", "lat": 23.6739, "lon": 86.9524, "tz": "+05:30", "cc": "IN"},
  {"name": "Bardhaman, West Bengal", "hi": "बर्धमान, पश्चिम बंगाल", "state": "West Bengal", "lat": 23.2324, "lon": 87.8615, "tz": "+05:30", "cc": "IN"},
  {"name": "Malda, West Bengal", "hi": "मालदा, पश्चिम बंगाल", "state": "West Bengal", "lat": 25.0108, "lon": 88.1411, "tz": "+05:30", "cc": "IN"},
  {"name": "Kharagpur, West Bengal", "hi": "खड़गपुर, पश्चिम बंगाल", "state": "West Bengal", "lat": 22.346, "lon": 87.232, "tz": "+05:30", "cc": "IN"},
  {"name": "Baharampur, West Bengal", "hi": "बहरामपुर, पश्चिम बंगाल", "state": "West Bengal", "lat": 24.0983, "lon": 88.2683, "tz": "+05:30", "cc": "IN"},
  {"name": "Jalpaiguri, West Bengal", "hi": "जलपाईगुड़ी, पश्चिम बंगाल", "state": "West Bengal", "lat": 26.5435, "lon": 88.7205, "tz": "+05:30", "cc": "IN"},
  {"name": "Darjeeling, West Bengal", "hi": "दार्जिलिंग, पश्चिम बंगाल", "state": "West Bengal", "lat": 27.041, "lon": 88.2663, "tz": "+05:30", "cc": "IN"},
  {"name": "Cooch Behar, West Bengal", "hi": "कूचबिहार, पश्चिम बंगाल", "state": "West Bengal", "lat": 26.3452, "lon": 89.4482, "tz": "+05:30", "cc": "IN"},
  {"name": "Bankura, West Bengal", "hi": "बांकुड़ा, पश्चिम बंगाल", "state": "West Bengal", "lat": 23.2313, "lon": 87.0784, "tz": "+05:30", "cc": "IN"},
  {"name": "Purulia, West Bengal", "hi": "पुरुलिया, पश्चिम बंगाल", "state": "West Bengal", "lat": 23.3322, "lon": 86.3616, "tz": "+05:30", "cc": "IN"},
  {"name": "Haldia, West Bengal", "hi": "हल्दिया, पश्चिम बंगाल", "state": "West Bengal", "lat": 22.0667, "lon": 88.0698, "tz": "+05:30", "cc": "IN"},
  {"name": "Krishnanagar, West Bengal", "hi": "कृष्णनगर, पश्चिम बंगाल", "state": "West Bengal", "lat": 23.4013, "lon": 88.5019, "tz": "+05:30", "cc": "IN"},
  {"name": "Raiganj, West Bengal", "hi": "रायगंज, पश्चिम बंगाल", "state": "West Bengal", "lat": 25.6167, "lon": 88.1167, "tz": "+05:30", "cc": "IN"},
  {"name": "Medinipur, West Bengal", "hi": "मेदिनीपुर, पश्चिम बंगाल", "state": "West Bengal", "lat": 22.4257, "lon": 87.3199, "tz": "+05:30", "cc": "IN"},
  {"name": "Tarapith, West Bengal", "hi": "तारापीठ, पश्चिम बंगाल", "state": "West Bengal", "lat": 24.1112, "lon": 87.7988, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhubaneswar, Odisha", "hi": "भुवनेश्वर, ओडिशा", "state": "Odisha", "lat": 20.2961, "lon": 85.8245, "tz": "+05:30", "cc": "IN"},
  {"name": "Puri, Odisha", "hi": "पुरी, ओडिशा", "state": "Odisha", "lat": 19.8135, "lon": 85.8312, "tz": "+05:30", "cc": "IN"},
  {"name": "Cuttack, Odisha", "hi": "कटक, ओडिशा", "state": "Odisha", "lat": 20.4625, "lon": 85.883, "tz": "+05:30", "cc": "IN"},
  {"name": "Rourkela, Odisha", "hi": "राउरकेला, ओडिशा", "state": "Odisha", "lat": 22.2604, "lon": 84.8536, "tz": "+05:30", "cc": "IN"},
  {"name": "Sambalpur, Odisha", "hi": "संबलपुर, ओडिशा", "state": "Odisha", "lat": 21.4669, "lon": 83.9812, "tz": "+05:30", "cc": "IN"},
  {"name": "Berhampur, Odisha", "hi": "बरहमपुर, ओडिशा", "state": "Odisha", "lat": 19.315, "lon": 84.7941, "tz": "+05:30", "cc": "IN"},
  {"name": "Balasore, Odisha", "hi": "बालासोर, ओडिशा", "state": "Odisha", "lat": 21.4934, "lon": 86.9135, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhadrak, Odisha", "hi": "भद्रक, ओडिशा", "state": "Odisha", "lat": 21.0574, "lon": 86.4963, "tz": "+05:30", "cc": "IN"},
  {"name": "Baripada, Odisha", "hi": "बारीपदा, ओडिशा", "state": "Odisha", "lat": 21.931, "lon": 86.7466, "tz": "+05:30", "cc": "IN"},
  {"name": "Jharsuguda, Odisha", "hi": "झारसुगुड़ा, ओडिशा", "state": "Odisha", "lat": 21.8554, "lon": 84.0062, "tz": "+05:30", "cc": "IN"},
  {"name": "Koraput, Odisha", "hi": "कोरापुट, ओडिशा", "state": "Odisha", "lat": 18.8135, "lon": 82.7123, "tz": "+05:30", "cc": "IN"},
  {"name": "Angul, Odisha", "hi": "अनुगुल, ओडिशा", "state": "Odisha", "lat": 20.8444, "lon": 85.1511, "tz": "+05:30", "cc": "IN"},
  {"name": "Balangir, Odisha", "hi": "बलांगीर, ओडिशा", "state": "Odisha", "lat": 20.7011, "lon": 83.4846, "tz": "+05:30", "cc": "IN"},
  {"name": "Jeypore, Odisha", "hi": "जेयपोर, ओडिशा", "state": "Odisha", "lat": 18.8565, "lon": 82.5716, "tz": "+05:30", "cc": "IN"},
  {"name": "Guwahati, Assam", "hi": "गुवाहाटी, असम", "state": "Assam", "lat": 26.1445, "lon": 91.7362, "tz": "+05:30", "cc": "IN"},
  {"name": "Silchar, Assam", "hi": "सिलचर, असम", "state": "Assam", "lat": 24.8333, "lon": 92.7789, "tz": "+05:30", "cc": "IN"},
  {"name": "Dibrugarh, Assam", "hi": "डिब्रूगढ़, असम", "state": "Assam", "lat": 27.4728, "lon": 94.912, "tz": "+05:30", "cc": "IN"},
  {"name": "Jorhat, Assam", "hi": "जोरहाट, असम", "state": "Assam", "lat": 26.7509, "lon": 94.2037, "tz": "+05:30", "cc": "IN"},
  {"name": "Nagaon, Assam", "hi": "नगांव, असम", "state": "Assam", "lat": 26.3464, "lon": 92.684, "tz": "+05:30", "cc": "IN"},
  {"name": "Tinsukia, Assam", "hi": "तिनसुकिया, असम", "state": "Assam", "lat": 27.4922, "lon": 95.3468, "tz": "+05:30", "cc": "IN"},
  {"name": "Tezpur, Assam", "hi": "तेजपुर, असम", "state": "Assam", "lat": 26.6528, "lon": 92.7926, "tz": "+05:30", "cc": "IN"},
  {"name": "Bongaigaon, Assam", "hi": "बोंगाईगांव, असम", "state": "Assam", "lat": 26.4767, "lon": 90.5582, "tz": "+05:30", "cc": "IN"},
  {"name": "Sivasagar, Assam", "hi": "शिवसागर, असम", "state": "Assam", "lat": 26.9826, "lon": 94.6425, "tz": "+05:30", "cc": "IN"},
  {"name": "Karimganj, Assam", "hi": "करीमगंज, असम", "state": "Assam", "lat": 24.8649, "lon": 92.3592, "tz": "+05:30", "cc": "IN"},
  {"name": "Dhubri, Assam", "hi": "धुबरी, असम", "state": "Assam", "lat": 26.0207, "lon": 89.9743, "tz": "+05:30", "cc": "IN"},
  {"name": "Goalpara, Assam", "hi": "गोलपाड़ा, असम", "state": "Assam", "lat": 26.1641, "lon": 90.6252, "tz": "+05:30", "cc": "IN"},
  {"name": "Itanagar, Arunachal Pradesh", "hi": "ईटानगर, अरुणाचल प्रदेश", "state": "Arunachal Pradesh", "lat": 27.0844, "lon": 93.6053, "tz": "+05:30", "cc": "IN"},
  {"name": "Naharlagun, Arunachal Pradesh", "hi": "नाहरलगुन, अरुणाचल प्रदेश", "state": "Arunachal Pradesh", "lat": 27.1046, "lon": 93.6952, "tz": "+05:30", "cc": "IN"},
  {"name": "Tawang, Arunachal Pradesh", "hi": "तवांग, अरुणाचल प्रदेश", "state": "Arunachal Pradesh", "lat": 27.5861, "lon": 91.8594, "tz": "+05:30", "cc": "IN"},
  {"name": "Pasighat, Arunachal Pradesh", "hi": "पासीघाट, अरुणाचल प्रदेश", "state": "Arunachal Pradesh", "lat": 28.0619, "lon": 95.326, "tz": "+05:30", "cc": "IN"},
  {"name": "Imphal, Manipur", "hi": "इम्फाल, मणिपुर", "state": "Manipur", "lat": 24.817, "lon": 93.9368, "tz": "+05:30", "cc": "IN"},
  {"name": "Thoubal, Manipur", "hi": "थौबल, मणिपुर", "state": "Manipur", "lat": 24.6333, "lon": 93.9833, "tz": "+05:30", "cc": "IN"},
  {"name": "Churachandpur, Manipur", "hi": "चूड़ाचांदपुर, मणिपुर", "state": "Manipur", "lat": 24.3333, "lon": 93.6833, "tz": "+05:30", "cc": "IN"},
  {"name": "Shillong, Meghalaya", "hi": "शिलॉन्ग, मेघालय", "state": "Meghalaya", "lat": 25.5788, "lon": 91.8933, "tz": "+05:30", "cc": "IN"},
  {"name": "Tura, Meghalaya", "hi": "तुरा, मेघालय", "state": "Meghalaya", "lat": 25.5141, "lon": 90.2032, "tz": "+05:30", "cc": "IN"},
  {"name": "Jowai, Meghalaya", "hi": "जोवाई, मेघालय", "state": "Meghalaya", "lat": 25.4509, "lon": 92.2089, "tz": "+05:30", "cc": "IN"},
  {"name": "Aizawl, Mizoram", "hi": "आइजोल, मिजोरम", "state": "Mizoram", "lat": 23.7271, "lon": 92.7176, "tz": "+05:30", "cc": "IN"},
  {"name": "Lunglei, Mizoram", "hi": "लुंगलेई, मिजोरम", "state": "Mizoram", "lat": 22.8833, "lon": 92.7333, "tz": "+05:30", "cc": "IN"},
  {"name": "Kohima, Nagaland", "hi": "कोहिमा, नागालैंड", "state": "Nagaland", "lat": 25.6751, "lon": 94.1086, "tz": "+05:30", "cc": "IN"},
  {"name": "Dimapur, Nagaland", "hi": "दीमापुर, नागालैंड", "state": "Nagaland", "lat": 25.9091, "lon": 93.7266, "tz": "+05:30", "cc": "IN"},
  {"name": "Mokokchung, Nagaland", "hi": "मोकोकचुंग, नागालैंड", "state": "Nagaland", "lat": 26.3225, "lon": 94.5135, "tz": "+05:30", "cc": "IN"},
  {"name": "Gangtok, Sikkim", "hi": "गंगटोक, सिक्किम", "state": "Sikkim", "lat": 27.3389, "lon": 88.6065, "tz": "+05:30", "cc": "IN"},
  {"name": "Namchi, Sikkim", "hi": "नामची, सिक्किम", "state": "Sikkim", "lat": 27.167, "lon": 88.3639, "tz": "+05:30", "cc": "IN"},
  {"name": "Gyalshing, Sikkim", "hi": "ग्यालशिंग, सिक्किम", "state": "Sikkim", "lat": 27.2912, "lon": 88.2535, "tz": "+05:30", "cc": "IN"},
  {"name": "Agartala, Tripura", "hi": "अगरतला, त्रिपुरा", "state": "Tripura", "lat": 23.8315, "lon": 91.2868, "tz": "+05:30", "cc": "IN"},
  {"name": "Udaipur, Tripura", "hi": "उदयपुर, त्रिपुरा", "state": "Tripura", "lat": 23.5333, "lon": 91.4833, "tz": "+05:30", "cc": "IN"},
  {"name": "Dharmanagar, Tripura", "hi": "धर्मनगर, त्रिपुरा", "state": "Tripura", "lat": 24.3772, "lon": 92.1678, "tz": "+05:30", "cc": "IN"},
  {"name": "Panaji, Goa", "hi": "पणजी, गोवा", "state": "Goa", "lat": 15.4909, "lon": 73.8278, "tz": "+05:30", "cc": "IN"},
  {"name": "Margao, Goa", "hi": "मडगांव, गोवा", "state": "Goa", "lat": 15.2832, "lon": 73.9862, "tz": "+05:30", "cc": "IN"},
  {"name": "Vasco da Gama, Goa", "hi": "वास्को द गामा, गोवा", "state": "Goa", "lat": 15.3982, "lon": 73.8113, "tz": "+05:30", "cc": "IN"},
  {"name": "Mapusa, Goa", "hi": "मापुसा, गोवा", "state": "Goa", "lat": 15.5937, "lon": 73.8142, "tz": "+05:30", "cc": "IN"},
  {"name": "Ponda, Goa", "hi": "पोंडा, गोवा", "state": "Goa", "lat": 15.4027, "lon": 74.0078, "tz": "+05:30", "cc": "IN"},
  {"name": "Delhi, Delhi", "hi": "दिल्ली, दिल्ली", "state": "Delhi", "lat": 28.7041, "lon": 77.1025, "tz": "+05:30", "cc": "IN"},
  {"name": "Dwarka, Delhi", "hi": "द्वारका, दिल्ली", "state": "Delhi", "lat": 28.5921, "lon": 77.046, "tz": "+05:30", "cc": "IN"},
  {"name": "Rohini, Delhi", "hi": "रोहिणी, दिल्ली", "state": "Delhi", "lat": 28.7495, "lon": 77.0565, "tz": "+05:30", "cc": "IN"},
  {"name": "Shahdara, Delhi", "hi": "शाहदरा, दिल्ली", "state": "Delhi", "lat": 28.6733, "lon": 77.289, "tz": "+05:30", "cc": "IN"},
  {"name": "Chandigarh, Chandigarh", "hi": "चंडीगढ़, चंडीगढ़", "state": "Chandigarh", "lat": 30.7333, "lon": 76.7794, "tz": "+05:30", "cc": "IN"},
  {"name": "Puducherry, Puducherry", "hi": "पुदुचेरी, पुदुचेरी", "state": "Puducherry", "lat": 11.9416, "lon": 79.8083, "tz": "+05:30", "cc": "IN"},
  {"name": "Karaikal, Puducherry", "hi": "कराइकल, पुदुचेरी", "state": "Puducherry", "lat": 10.9254, "lon": 79.838, "tz": "+05:30", "cc": "IN"},
  {"name": "Mahe, Puducherry", "hi": "माहे, पुदुचेरी", "state": "Puducherry", "lat": 11.7011, "lon": 75.5367, "tz": "+05:30", "cc": "IN"},
  {"name": "Yanam, Puducherry", "hi": "यानम, पुदुचेरी", "state": "Puducherry", "lat": 16.7333, "lon": 82.2167, "tz": "+05:30", "cc": "IN"},
  {"name": "Sri Vijaya Puram (Port Blair), Andaman & Nicobar Islands", "hi": "श्री विजय पुरम (पोर्ट ब्लेयर), अंडमान और निकोबार", "state": "Andaman & Nicobar Islands", "lat": 11.6234, "lon": 92.7265, "tz": "+05:30", "cc": "IN"},
  {"name": "Silvassa, Dadra & Nagar Haveli and Daman & Diu", "hi": "सिलवासा, दादरा और नगर हवेली", "state": "Dadra & Nagar Haveli and Daman & Diu", "lat": 20.2763, "lon": 73.0083, "tz": "+05:30", "cc": "IN"},
  {"name": "Daman, Dadra & Nagar Haveli and Daman & Diu", "hi": "दमन, दमन और दीव", "state": "Dadra & Nagar Haveli and Daman & Diu", "lat": 20.3974, "lon": 72.8328, "tz": "+05:30", "cc": "IN"},
  {"name": "Diu, Dadra & Nagar Haveli and Daman & Diu", "hi": "दीव, दमन और दीव", "state": "Dadra & Nagar Haveli and Daman & Diu", "lat": 20.7144, "lon": 70.9874, "tz": "+05:30", "cc": "IN"},
  {"name": "Kavaratti, Lakshadweep", "hi": "कवरत्ती, लक्षद्वीप", "state": "Lakshadweep", "lat": 10.5593, "lon": 72.6358, "tz": "+05:30", "cc": "IN"},
  {"name": "Raisen Bareli, Madhya Pradesh", "hi": "बाड़ी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.04, "lon": 78.06, "tz": "+05:30", "cc": "IN"},
  {"name": "Ganj Basoda, Madhya Pradesh", "hi": "गंज बासौदा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.8529, "lon": 77.9347, "tz": "+05:30", "cc": "IN"},
  {"name": "Sironj, Madhya Pradesh", "hi": "सिरोंज, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.1025, "lon": 77.6908, "tz": "+05:30", "cc": "IN"},
  {"name": "Biaora, Madhya Pradesh", "hi": "ब्यावरा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.9082, "lon": 76.9154, "tz": "+05:30", "cc": "IN"},
  {"name": "Narsinghgarh, Madhya Pradesh", "hi": "नरसिंहगढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.7044, "lon": 77.0908, "tz": "+05:30", "cc": "IN"},
  {"name": "Sarangpur, Madhya Pradesh", "hi": "सारंगपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.5681, "lon": 76.4728, "tz": "+05:30", "cc": "IN"},
  {"name": "Shujalpur, Madhya Pradesh", "hi": "शुजालपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.4, "lon": 76.7167, "tz": "+05:30", "cc": "IN"},
  {"name": "Ashta, Madhya Pradesh", "hi": "आष्टा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.0167, "lon": 76.7167, "tz": "+05:30", "cc": "IN"},
  {"name": "Sendhwa, Madhya Pradesh", "hi": "सेंधवा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.6833, "lon": 75.1, "tz": "+05:30", "cc": "IN"},
  {"name": "Sanawad, Madhya Pradesh", "hi": "सनावद, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.1764, "lon": 76.0711, "tz": "+05:30", "cc": "IN"},
  {"name": "Jaora, Madhya Pradesh", "hi": "जावरा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.6333, "lon": 75.1333, "tz": "+05:30", "cc": "IN"},
  {"name": "Khurai, Madhya Pradesh", "hi": "खुरई, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0414, "lon": 78.3239, "tz": "+05:30", "cc": "IN"},
  {"name": "Gadarwara, Madhya Pradesh", "hi": "गाडरवारा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.9197, "lon": 78.7867, "tz": "+05:30", "cc": "IN"},
  {"name": "Pipariya, Madhya Pradesh", "hi": "पिपरिया, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.7629, "lon": 78.3526, "tz": "+05:30", "cc": "IN"},
  {"name": "Sarni, Madhya Pradesh", "hi": "सारनी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.1264, "lon": 78.1742, "tz": "+05:30", "cc": "IN"},
  {"name": "Multai, Madhya Pradesh", "hi": "मुलताई, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.7731, "lon": 78.2572, "tz": "+05:30", "cc": "IN"},
  {"name": "Dabra, Madhya Pradesh", "hi": "डबरा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.9, "lon": 78.3333, "tz": "+05:30", "cc": "IN"},
  {"name": "Ambah, Madhya Pradesh", "hi": "अंबाह, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.7069, "lon": 78.2275, "tz": "+05:30", "cc": "IN"},
  {"name": "Sabalgarh, Madhya Pradesh", "hi": "सबलगढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.25, "lon": 77.4, "tz": "+05:30", "cc": "IN"},
  {"name": "Karera, Madhya Pradesh", "hi": "करैरा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.4586, "lon": 78.1447, "tz": "+05:30", "cc": "IN"},
  {"name": "Pichhore, Madhya Pradesh", "hi": "पिछोर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.1744, "lon": 78.1869, "tz": "+05:30", "cc": "IN"},
  {"name": "Kolaras, Madhya Pradesh", "hi": "कोलारस, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.2333, "lon": 77.6, "tz": "+05:30", "cc": "IN"},
  {"name": "Mungaoli, Madhya Pradesh", "hi": "मुंगावली, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.4167, "lon": 78.1, "tz": "+05:30", "cc": "IN"},
  {"name": "Chanderi, Madhya Pradesh", "hi": "चंदेरी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.7167, "lon": 78.1333, "tz": "+05:30", "cc": "IN"},
  {"name": "Isagarh, Madhya Pradesh", "hi": "ईसागढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.8333, "lon": 77.8833, "tz": "+05:30", "cc": "IN"},
  {"name": "Kumbhraj, Madhya Pradesh", "hi": "कुंभराज, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.3667, "lon": 77.05, "tz": "+05:30", "cc": "IN"},
  {"name": "Maksoodangarh, Madhya Pradesh", "hi": "मकसूदनगढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.08, "lon": 77.27, "tz": "+05:30", "cc": "IN"},
  {"name": "Bamori, Madhya Pradesh", "hi": "बमोरी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.75, "lon": 77.1167, "tz": "+05:30", "cc": "IN"},
  {"name": "Hathras, Uttar Pradesh", "hi": "हाथरस, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.595, "lon": 78.0522, "tz": "+05:30", "cc": "IN"},
  {"name": "Etah, Uttar Pradesh", "hi": "एटा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.5588, "lon": 78.6657, "tz": "+05:30", "cc": "IN"},
  {"name": "Kasganj, Uttar Pradesh", "hi": "कासगंज, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.808, "lon": 78.6456, "tz": "+05:30", "cc": "IN"},
  {"name": "Kannauj, Uttar Pradesh", "hi": "कन्नौज, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.0514, "lon": 79.9137, "tz": "+05:30", "cc": "IN"},
  {"name": "Auraiya, Uttar Pradesh", "hi": "औरैया, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.4653, "lon": 79.5089, "tz": "+05:30", "cc": "IN"},
  {"name": "Mahoba, Uttar Pradesh", "hi": "महोबा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.2921, "lon": 79.8726, "tz": "+05:30", "cc": "IN"},
  {"name": "Hamirpur, Uttar Pradesh", "hi": "हमीरपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.9565, "lon": 80.1489, "tz": "+05:30", "cc": "IN"},
  {"name": "Kaushambi, Uttar Pradesh", "hi": "कौशांबी, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.5318, "lon": 81.3772, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhadohi, Uttar Pradesh", "hi": "भदोही, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.3945, "lon": 82.57, "tz": "+05:30", "cc": "IN"},
  {"name": "Chandauli, Uttar Pradesh", "hi": "चंदौली, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.2602, "lon": 83.2683, "tz": "+05:30", "cc": "IN"},
  {"name": "Maharajganj, Uttar Pradesh", "hi": "महराजगंज, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.1442, "lon": 83.5622, "tz": "+05:30", "cc": "IN"},
  {"name": "Siddharthnagar, Uttar Pradesh", "hi": "सिद्धार्थनगर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.2784, "lon": 83.0956, "tz": "+05:30", "cc": "IN"},
  {"name": "Balrampur, Uttar Pradesh", "hi": "बलरामपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.4307, "lon": 82.1811, "tz": "+05:30", "cc": "IN"},
  {"name": "Shravasti, Uttar Pradesh", "hi": "श्रावस्ती, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.5167, "lon": 82.05, "tz": "+05:30", "cc": "IN"},
  {"name": "Ambedkar Nagar, Uttar Pradesh", "hi": "अंबेडकर नगर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.405, "lon": 82.528, "tz": "+05:30", "cc": "IN"},
  {"name": "Sant Kabir Nagar, Uttar Pradesh", "hi": "संत कबीर नगर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 26.7747, "lon": 83.063, "tz": "+05:30", "cc": "IN"},
  {"name": "Shamli, Uttar Pradesh", "hi": "शामली, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 29.4496, "lon": 77.3127, "tz": "+05:30", "cc": "IN"},
  {"name": "Baghpat, Uttar Pradesh", "hi": "बागपत, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.943, "lon": 77.2189, "tz": "+05:30", "cc": "IN"},
  {"name": "Amroha, Uttar Pradesh", "hi": "अमरोहा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.9034, "lon": 78.4698, "tz": "+05:30", "cc": "IN"},
  {"name": "Sambhal, Uttar Pradesh", "hi": "संभल, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.5904, "lon": 78.5718, "tz": "+05:30", "cc": "IN"},
  {"name": "Beawar, Rajasthan", "hi": "ब्यावर, राजस्थान", "state": "Rajasthan", "lat": 26.1011, "lon": 74.319, "tz": "+05:30", "cc": "IN"},
  {"name": "Kishangarh, Rajasthan", "hi": "किशनगढ़, राजस्थान", "state": "Rajasthan", "lat": 26.5872, "lon": 74.8539, "tz": "+05:30", "cc": "IN"},
  {"name": "Gangapur City, Rajasthan", "hi": "गंगापुर सिटी, राजस्थान", "state": "Rajasthan", "lat": 26.473, "lon": 76.7276, "tz": "+05:30", "cc": "IN"},
  {"name": "Hindaun, Rajasthan", "hi": "हिंडौन, राजस्थान", "state": "Rajasthan", "lat": 26.7322, "lon": 77.0378, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhiwadi, Rajasthan", "hi": "भिवाड़ी, राजस्थान", "state": "Rajasthan", "lat": 28.209, "lon": 76.8606, "tz": "+05:30", "cc": "IN"},
  {"name": "Makrana, Rajasthan", "hi": "मकराना, राजस्थान", "state": "Rajasthan", "lat": 27.0436, "lon": 74.725, "tz": "+05:30", "cc": "IN"},
  {"name": "Sujangarh, Rajasthan", "hi": "सुजानगढ़, राजस्थान", "state": "Rajasthan", "lat": 27.7, "lon": 74.4667, "tz": "+05:30", "cc": "IN"},
  {"name": "Balotra, Rajasthan", "hi": "बालोतरा, राजस्थान", "state": "Rajasthan", "lat": 25.8312, "lon": 72.2414, "tz": "+05:30", "cc": "IN"},
  {"name": "Phalodi, Rajasthan", "hi": "फलौदी, राजस्थान", "state": "Rajasthan", "lat": 27.131, "lon": 72.368, "tz": "+05:30", "cc": "IN"},
  {"name": "Mount Abu, Rajasthan", "hi": "माउंट आबू, राजस्थान", "state": "Rajasthan", "lat": 24.5926, "lon": 72.7156, "tz": "+05:30", "cc": "IN"},
  {"name": "Kalyan, Maharashtra", "hi": "कल्याण, महाराष्ट्र", "state": "Maharashtra", "lat": 19.2403, "lon": 73.1305, "tz": "+05:30", "cc": "IN"},
  {"name": "Vasai-Virar, Maharashtra", "hi": "वसई-विरार, महाराष्ट्र", "state": "Maharashtra", "lat": 19.3919, "lon": 72.8397, "tz": "+05:30", "cc": "IN"},
  {"name": "Malegaon, Maharashtra", "hi": "मालेगांव, महाराष्ट्र", "state": "Maharashtra", "lat": 20.5579, "lon": 74.5089, "tz": "+05:30", "cc": "IN"},
  {"name": "Ichalkaranji, Maharashtra", "hi": "इचलकरंजी, महाराष्ट्र", "state": "Maharashtra", "lat": 16.6912, "lon": 74.4605, "tz": "+05:30", "cc": "IN"},
  {"name": "Miraj, Maharashtra", "hi": "मिरज, महाराष्ट्र", "state": "Maharashtra", "lat": 16.8222, "lon": 74.6509, "tz": "+05:30", "cc": "IN"},
  {"name": "Panvel, Maharashtra", "hi": "पनवेल, महाराष्ट्र", "state": "Maharashtra", "lat": 18.9894, "lon": 73.1175, "tz": "+05:30", "cc": "IN"},
  {"name": "Baramati, Maharashtra", "hi": "बारामती, महाराष्ट्र", "state": "Maharashtra", "lat": 18.1517, "lon": 74.5777, "tz": "+05:30", "cc": "IN"},
  {"name": "Gondal, Gujarat", "hi": "गोंडल, गुजरात", "state": "Gujarat", "lat": 21.9612, "lon": 70.7939, "tz": "+05:30", "cc": "IN"},
  {"name": "Veraval, Gujarat", "hi": "वेरावल, गुजरात", "state": "Gujarat", "lat": 20.9159, "lon": 70.3629, "tz": "+05:30", "cc": "IN"},
  {"name": "Amreli, Gujarat", "hi": "अमरेली, गुजरात", "state": "Gujarat", "lat": 21.6015, "lon": 71.2204, "tz": "+05:30", "cc": "IN"},
  {"name": "Botad, Gujarat", "hi": "बोटाद, गुजरात", "state": "Gujarat", "lat": 22.1725, "lon": 71.6636, "tz": "+05:30", "cc": "IN"},
  {"name": "Ankleshwar, Gujarat", "hi": "अंकलेश्वर, गुजरात", "state": "Gujarat", "lat": 21.6264, "lon": 73.0152, "tz": "+05:30", "cc": "IN"},
  {"name": "Modasa, Gujarat", "hi": "मोडासा, गुजरात", "state": "Gujarat", "lat": 23.4622, "lon": 73.2989, "tz": "+05:30", "cc": "IN"},
  {"name": "Deesa, Gujarat", "hi": "डीसा, गुजरात", "state": "Gujarat", "lat": 24.2586, "lon": 72.1907, "tz": "+05:30", "cc": "IN"},
  {"name": "Jamui, Bihar", "hi": "जमुई, बिहार", "state": "Bihar", "lat": 24.9277, "lon": 86.2249, "tz": "+05:30", "cc": "IN"},
  {"name": "Lakhisarai, Bihar", "hi": "लखीसराय, बिहार", "state": "Bihar", "lat": 25.1744, "lon": 86.0942, "tz": "+05:30", "cc": "IN"},
  {"name": "Jehanabad, Bihar", "hi": "जहानाबाद, बिहार", "state": "Bihar", "lat": 25.213, "lon": 84.9873, "tz": "+05:30", "cc": "IN"},
  {"name": "Gopalganj, Bihar", "hi": "गोपालगंज, बिहार", "state": "Bihar", "lat": 26.4673, "lon": 84.4404, "tz": "+05:30", "cc": "IN"},
  {"name": "Supaul, Bihar", "hi": "सुपौल, बिहार", "state": "Bihar", "lat": 26.1223, "lon": 86.605, "tz": "+05:30", "cc": "IN"},
  {"name": "Madhepura, Bihar", "hi": "मधेपुरा, बिहार", "state": "Bihar", "lat": 25.9212, "lon": 86.7946, "tz": "+05:30", "cc": "IN"},
  {"name": "Araria, Bihar", "hi": "अररिया, बिहार", "state": "Bihar", "lat": 26.1489, "lon": 87.5122, "tz": "+05:30", "cc": "IN"},
  {"name": "Khagaria, Bihar", "hi": "खगड़िया, बिहार", "state": "Bihar", "lat": 25.5027, "lon": 86.4718, "tz": "+05:30", "cc": "IN"},
  {"name": "Banka, Bihar", "hi": "बांका, बिहार", "state": "Bihar", "lat": 24.8886, "lon": 86.9245, "tz": "+05:30", "cc": "IN"},
  {"name": "Kaimur, Bihar", "hi": "कैमूर (भभुआ), बिहार", "state": "Bihar", "lat": 25.0419, "lon": 83.6085, "tz": "+05:30", "cc": "IN"},
  {"name": "Gumla, Jharkhand", "hi": "गुमला, झारखंड", "state": "Jharkhand", "lat": 23.0439, "lon": 84.5416, "tz": "+05:30", "cc": "IN"},
  {"name": "Lohardaga, Jharkhand", "hi": "लोहरदगा, झारखंड", "state": "Jharkhand", "lat": 23.4337, "lon": 84.6806, "tz": "+05:30", "cc": "IN"},
  {"name": "Godda, Jharkhand", "hi": "गोड्डा, झारखंड", "state": "Jharkhand", "lat": 24.8286, "lon": 87.2135, "tz": "+05:30", "cc": "IN"},
  {"name": "Sahibganj, Jharkhand", "hi": "साहिबगंज, झारखंड", "state": "Jharkhand", "lat": 25.2439, "lon": 87.641, "tz": "+05:30", "cc": "IN"},
  {"name": "Pakur, Jharkhand", "hi": "पाकुड़, झारखंड", "state": "Jharkhand", "lat": 24.6336, "lon": 87.8492, "tz": "+05:30", "cc": "IN"},
  {"name": "Jamtara, Jharkhand", "hi": "जामताड़ा, झारखंड", "state": "Jharkhand", "lat": 23.9628, "lon": 86.8012, "tz": "+05:30", "cc": "IN"},
  {"name": "Chhatra, Jharkhand", "hi": "चतरा, झारखंड", "state": "Jharkhand", "lat": 24.2054, "lon": 84.8724, "tz": "+05:30", "cc": "IN"},
  {"name": "Bahadurgarh, Haryana", "hi": "बहादुरगढ़, हरियाणा", "state": "Haryana", "lat": 28.6924, "lon": 76.9239, "tz": "+05:30", "cc": "IN"},
  {"name": "Thanesar, Haryana", "hi": "थानेसर, हरियाणा", "state": "Haryana", "lat": 29.9746, "lon": 76.8371, "tz": "+05:30", "cc": "IN"},
  {"name": "Nuh, Haryana", "hi": "नूंह, हरियाणा", "state": "Haryana", "lat": 28.1021, "lon": 77.0016, "tz": "+05:30", "cc": "IN"},
  {"name": "Charkhi Dadri, Haryana", "hi": "चरखी दादरी, हरियाणा", "state": "Haryana", "lat": 28.5921, "lon": 76.2653, "tz": "+05:30", "cc": "IN"},
  {"name": "Abohar, Punjab", "hi": "अबोहर, पंजाब", "state": "Punjab", "lat": 30.1453, "lon": 74.1955, "tz": "+05:30", "cc": "IN"},
  {"name": "Batala, Punjab", "hi": "बटाला, पंजाब", "state": "Punjab", "lat": 31.8186, "lon": 75.2028, "tz": "+05:30", "cc": "IN"},
  {"name": "Khanna, Punjab", "hi": "खन्ना, पंजाब", "state": "Punjab", "lat": 30.7056, "lon": 76.2222, "tz": "+05:30", "cc": "IN"},
  {"name": "Malerkotla, Punjab", "hi": "मलेरकोटला, पंजाब", "state": "Punjab", "lat": 30.5305, "lon": 75.8794, "tz": "+05:30", "cc": "IN"},
  {"name": "Muktsar, Punjab", "hi": "मुक्तसर, पंजाब", "state": "Punjab", "lat": 30.4743, "lon": 74.5166, "tz": "+05:30", "cc": "IN"},
  {"name": "Mansa, Punjab", "hi": "मानसा, पंजाब", "state": "Punjab", "lat": 29.9884, "lon": 75.4017, "tz": "+05:30", "cc": "IN"},
  {"name": "Rupnagar, Punjab", "hi": "रूपनगर, पंजाब", "state": "Punjab", "lat": 30.9664, "lon": 76.5331, "tz": "+05:30", "cc": "IN"},
  {"name": "Tarn Taran, Punjab", "hi": "तरनतारन, पंजाब", "state": "Punjab", "lat": 31.4519, "lon": 74.9278, "tz": "+05:30", "cc": "IN"},
  {"name": "Rudraprayag, Uttarakhand", "hi": "रुद्रप्रयाग, उत्तराखंड", "state": "Uttarakhand", "lat": 30.2844, "lon": 78.9811, "tz": "+05:30", "cc": "IN"},
  {"name": "Bageshwar, Uttarakhand", "hi": "बागेश्वर, उत्तराखंड", "state": "Uttarakhand", "lat": 29.8362, "lon": 79.7713, "tz": "+05:30", "cc": "IN"},
  {"name": "Champawat, Uttarakhand", "hi": "चंपावत, उत्तराखंड", "state": "Uttarakhand", "lat": 29.3358, "lon": 80.091, "tz": "+05:30", "cc": "IN"},
  {"name": "Kotdwar, Uttarakhand", "hi": "कोटद्वार, उत्तराखंड", "state": "Uttarakhand", "lat": 29.7463, "lon": 78.5236, "tz": "+05:30", "cc": "IN"},
  {"name": "Palampur, Himachal Pradesh", "hi": "पालमपुर, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 32.1109, "lon": 76.5363, "tz": "+05:30", "cc": "IN"},
  {"name": "Paonta Sahib, Himachal Pradesh", "hi": "पांवटा साहिब, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 30.4379, "lon": 77.624, "tz": "+05:30", "cc": "IN"},
  {"name": "Sundarnagar, Himachal Pradesh", "hi": "सुंदरनगर, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.5318, "lon": 76.8903, "tz": "+05:30", "cc": "IN"},
  {"name": "Sopore, Jammu & Kashmir", "hi": "सोपोर, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 34.2987, "lon": 74.4701, "tz": "+05:30", "cc": "IN"},
  {"name": "Poonch, Jammu & Kashmir", "hi": "पुंछ, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 33.7679, "lon": 74.0924, "tz": "+05:30", "cc": "IN"},
  {"name": "Rajouri, Jammu & Kashmir", "hi": "राजौरी, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 33.3792, "lon": 74.3121, "tz": "+05:30", "cc": "IN"},
  {"name": "Doda, Jammu & Kashmir", "hi": "डोडा, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 33.1494, "lon": 75.5477, "tz": "+05:30", "cc": "IN"},
  {"name": "Kishtwar, Jammu & Kashmir", "hi": "किश्तवाड़, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 33.3116, "lon": 75.7662, "tz": "+05:30", "cc": "IN"},
  {"name": "Koppal, Karnataka", "hi": "कोप्पल, कर्नाटक", "state": "Karnataka", "lat": 15.3505, "lon": 76.1548, "tz": "+05:30", "cc": "IN"},
  {"name": "Haveri, Karnataka", "hi": "हावेरी, कर्नाटक", "state": "Karnataka", "lat": 14.7951, "lon": 75.3991, "tz": "+05:30", "cc": "IN"},
  {"name": "Yadgir, Karnataka", "hi": "यादगीर, कर्नाटक", "state": "Karnataka", "lat": 16.7626, "lon": 77.1442, "tz": "+05:30", "cc": "IN"},
  {"name": "Chamarajanagar, Karnataka", "hi": "चामराजनगर, कर्नाटक", "state": "Karnataka", "lat": 11.9261, "lon": 76.9437, "tz": "+05:30", "cc": "IN"},
  {"name": "Ramanagara, Karnataka", "hi": "रामनगर, कर्नाटक", "state": "Karnataka", "lat": 12.7209, "lon": 77.2799, "tz": "+05:30", "cc": "IN"},
  {"name": "Chikkaballapur, Karnataka", "hi": "चिक्कबल्लापुर, कर्नाटक", "state": "Karnataka", "lat": 13.4355, "lon": 77.7315, "tz": "+05:30", "cc": "IN"},
  {"name": "Vellakovil, Tamil Nadu", "hi": "वेल्लाकोविल, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.9469, "lon": 77.7172, "tz": "+05:30", "cc": "IN"},
  {"name": "Pollachi, Tamil Nadu", "hi": "पोल्लाची, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.6609, "lon": 77.0048, "tz": "+05:30", "cc": "IN"},
  {"name": "Karaikudi, Tamil Nadu", "hi": "कराईकुडी, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.0735, "lon": 78.7732, "tz": "+05:30", "cc": "IN"},
  {"name": "Nagapattinam, Tamil Nadu", "hi": "नागपट्टिनम, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.7672, "lon": 79.8449, "tz": "+05:30", "cc": "IN"},
  {"name": "Villupuram, Tamil Nadu", "hi": "विल्लुपुरम, तमिलनाडु", "state": "Tamil Nadu", "lat": 11.9401, "lon": 79.4861, "tz": "+05:30", "cc": "IN"},
  {"name": "Tiruvannamalai, Tamil Nadu", "hi": "तिरुवन्नामलाई, तमिलनाडु", "state": "Tamil Nadu", "lat": 12.2253, "lon": 79.0747, "tz": "+05:30", "cc": "IN"},
  {"name": "Krishnagiri, Tamil Nadu", "hi": "कृष्णगिरि, तमिलनाडु", "state": "Tamil Nadu", "lat": 12.5186, "lon": 78.2137, "tz": "+05:30", "cc": "IN"},
  {"name": "Dharmapuri, Tamil Nadu", "hi": "धर्मपुरी, तमिलनाडु", "state": "Tamil Nadu", "lat": 12.1211, "lon": 78.1582, "tz": "+05:30", "cc": "IN"},
  {"name": "Pudukkottai, Tamil Nadu", "hi": "पुदुक्कोट्टई, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.3797, "lon": 78.8208, "tz": "+05:30", "cc": "IN"},
  {"name": "Virudhunagar, Tamil Nadu", "hi": "विरुधुनगर, तमिलनाडु", "state": "Tamil Nadu", "lat": 9.568, "lon": 77.9624, "tz": "+05:30", "cc": "IN"},
  {"name": "Theni, Tamil Nadu", "hi": "थेनी, तमिलनाडु", "state": "Tamil Nadu", "lat": 10.0104, "lon": 77.4768, "tz": "+05:30", "cc": "IN"},
  {"name": "Tenali, Andhra Pradesh", "hi": "तेनाली, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.2428, "lon": 80.64, "tz": "+05:30", "cc": "IN"},
  {"name": "Proddatur, Andhra Pradesh", "hi": "प्रोड्डटूर, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 14.7502, "lon": 78.5481, "tz": "+05:30", "cc": "IN"},
  {"name": "Nandyal, Andhra Pradesh", "hi": "नंद्याल, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 15.4777, "lon": 78.4873, "tz": "+05:30", "cc": "IN"},
  {"name": "Adoni, Andhra Pradesh", "hi": "अदोनी, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 15.6279, "lon": 77.2728, "tz": "+05:30", "cc": "IN"},
  {"name": "Hindupur, Andhra Pradesh", "hi": "हिंदूपुर, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 13.8281, "lon": 77.4914, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhimavaram, Andhra Pradesh", "hi": "भीमावरम, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.5449, "lon": 81.5212, "tz": "+05:30", "cc": "IN"},
  {"name": "Tadepalligudem, Andhra Pradesh", "hi": "ताडेपल्लीगुडेम, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 16.8145, "lon": 81.5271, "tz": "+05:30", "cc": "IN"},
  {"name": "Madanapalle, Andhra Pradesh", "hi": "मदनपल्ले, आंध्र प्रदेश", "state": "Andhra Pradesh", "lat": 13.5503, "lon": 78.5029, "tz": "+05:30", "cc": "IN"},
  {"name": "Miryalaguda, Telangana", "hi": "मिर्यालगुडा, तेलंगाना", "state": "Telangana", "lat": 16.8744, "lon": 79.5625, "tz": "+05:30", "cc": "IN"},
  {"name": "Jagtial, Telangana", "hi": "जगत्याल, तेलंगाना", "state": "Telangana", "lat": 18.7895, "lon": 78.912, "tz": "+05:30", "cc": "IN"},
  {"name": "Kamareddy, Telangana", "hi": "कामारेड्डी, तेलंगाना", "state": "Telangana", "lat": 18.3204, "lon": 78.3414, "tz": "+05:30", "cc": "IN"},
  {"name": "Sangareddy, Telangana", "hi": "संगारेड्डी, तेलंगाना", "state": "Telangana", "lat": 17.6194, "lon": 78.0823, "tz": "+05:30", "cc": "IN"},
  {"name": "Medak, Telangana", "hi": "मेडक, तेलंगाना", "state": "Telangana", "lat": 18.0489, "lon": 78.2606, "tz": "+05:30", "cc": "IN"},
  {"name": "Vikarabad, Telangana", "hi": "विकाराबाद, तेलंगाना", "state": "Telangana", "lat": 17.3364, "lon": 77.9048, "tz": "+05:30", "cc": "IN"},
  {"name": "Thalassery, Kerala", "hi": "थालास्सेरी, केरल", "state": "Kerala", "lat": 11.7491, "lon": 75.489, "tz": "+05:30", "cc": "IN"},
  {"name": "Tirur, Kerala", "hi": "तिरूर, केरल", "state": "Kerala", "lat": 10.9167, "lon": 75.9244, "tz": "+05:30", "cc": "IN"},
  {"name": "Neyyattinkara, Kerala", "hi": "नेय्याट्टिनकारा, केरल", "state": "Kerala", "lat": 8.4027, "lon": 77.0861, "tz": "+05:30", "cc": "IN"},
  {"name": "Kayamkulam, Kerala", "hi": "कायमकुलम, केरल", "state": "Kerala", "lat": 9.1744, "lon": 76.5015, "tz": "+05:30", "cc": "IN"},
  {"name": "Kalyani, West Bengal", "hi": "कल्याणी, पश्चिम बंगाल", "state": "West Bengal", "lat": 22.9751, "lon": 88.4345, "tz": "+05:30", "cc": "IN"},
  {"name": "Serampore, West Bengal", "hi": "श्रीरामपुर, पश्चिम बंगाल", "state": "West Bengal", "lat": 22.752, "lon": 88.3426, "tz": "+05:30", "cc": "IN"},
  {"name": "Chandannagar, West Bengal", "hi": "चंदननगर, पश्चिम बंगाल", "state": "West Bengal", "lat": 22.8671, "lon": 88.3674, "tz": "+05:30", "cc": "IN"},
  {"name": "Balurghat, West Bengal", "hi": "बालुरघाट, पश्चिम बंगाल", "state": "West Bengal", "lat": 25.2216, "lon": 88.7764, "tz": "+05:30", "cc": "IN"},
  {"name": "Alipurduar, West Bengal", "hi": "अलीपुरद्वार, पश्चिम बंगाल", "state": "West Bengal", "lat": 26.489, "lon": 89.5271, "tz": "+05:30", "cc": "IN"},
  {"name": "Kalimpong, West Bengal", "hi": "कालिम्पोंग, पश्चिम बंगाल", "state": "West Bengal", "lat": 27.0594, "lon": 88.4695, "tz": "+05:30", "cc": "IN"},
  {"name": "Bargarh, Odisha", "hi": "बरगढ़, ओडिशा", "state": "Odisha", "lat": 21.335, "lon": 83.6194, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhawanipatna, Odisha", "hi": "भवानीपटना, ओडिशा", "state": "Odisha", "lat": 19.9062, "lon": 83.1642, "tz": "+05:30", "cc": "IN"},
  {"name": "Rayagada, Odisha", "hi": "रायगड़ा, ओडिशा", "state": "Odisha", "lat": 19.1712, "lon": 83.4163, "tz": "+05:30", "cc": "IN"},
  {"name": "Jajpur, Odisha", "hi": "जाजपुर, ओडिशा", "state": "Odisha", "lat": 20.8482, "lon": 86.3377, "tz": "+05:30", "cc": "IN"},
  {"name": "Kendrapara, Odisha", "hi": "केंद्रपाड़ा, ओडिशा", "state": "Odisha", "lat": 20.5012, "lon": 86.422, "tz": "+05:30", "cc": "IN"},
  {"name": "Dhenkanal, Odisha", "hi": "ढेंकनाल, ओडिशा", "state": "Odisha", "lat": 20.6606, "lon": 85.598, "tz": "+05:30", "cc": "IN"},
  {"name": "Paradeep, Odisha", "hi": "पारादीप, ओडिशा", "state": "Odisha", "lat": 20.3166, "lon": 86.6114, "tz": "+05:30", "cc": "IN"},
  {"name": "Diphu, Assam", "hi": "दीफू, असम", "state": "Assam", "lat": 25.84, "lon": 93.43, "tz": "+05:30", "cc": "IN"},
  {"name": "North Lakhimpur, Assam", "hi": "उत्तर लखीमपुर, असम", "state": "Assam", "lat": 27.236, "lon": 94.1036, "tz": "+05:30", "cc": "IN"},
  {"name": "Barpeta, Assam", "hi": "बरपेटा, असम", "state": "Assam", "lat": 26.3229, "lon": 91.0063, "tz": "+05:30", "cc": "IN"},
  {"name": "Mangaldoi, Assam", "hi": "मंगलदोई, असम", "state": "Assam", "lat": 26.4408, "lon": 92.032, "tz": "+05:30", "cc": "IN"},
  {"name": "Hailakandi, Assam", "hi": "हैलाकांडी, असम", "state": "Assam", "lat": 24.6815, "lon": 92.5646, "tz": "+05:30", "cc": "IN"},
  {"name": "Bilasipara, Assam", "hi": "बिलासीपाड़ा, असम", "state": "Assam", "lat": 26.23, "lon": 90.23, "tz": "+05:30", "cc": "IN"},
  {"name": "Chirmiri, Chhattisgarh", "hi": "चिरमिरी, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 23.1973, "lon": 82.3563, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhatapara, Chhattisgarh", "hi": "भाटापारा, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 21.7333, "lon": 81.9333, "tz": "+05:30", "cc": "IN"},
  {"name": "Dalli Rajhara, Chhattisgarh", "hi": "दल्ली राजहरा, छत्तीसगढ़", "state": "Chhattisgarh", "lat": 20.5764, "lon": 81.0778, "tz": "+05:30", "cc": "IN"},
  {"name": "Sheohar, Bihar", "hi": "शिवहर, बिहार", "state": "Bihar", "lat": 26.5133, "lon": 85.2917, "tz": "+05:30", "cc": "IN"},
  {"name": "Sheikhpura, Bihar", "hi": "शेखपुरा, बिहार", "state": "Bihar", "lat": 25.1404, "lon": 85.8473, "tz": "+05:30", "cc": "IN"},
  {"name": "Arwal, Bihar", "hi": "अरवल, बिहार", "state": "Bihar", "lat": 25.2496, "lon": 84.6819, "tz": "+05:30", "cc": "IN"},
  {"name": "Rohtas, Bihar", "hi": "रोहतास, बिहार", "state": "Bihar", "lat": 24.9489, "lon": 84.0312, "tz": "+05:30", "cc": "IN"},
  {"name": "Vaishali, Bihar", "hi": "वैशाली, बिहार", "state": "Bihar", "lat": 25.9873, "lon": 85.1286, "tz": "+05:30", "cc": "IN"},
  {"name": "Rajgir, Bihar", "hi": "राजगीर, बिहार", "state": "Bihar", "lat": 25.0279, "lon": 85.417, "tz": "+05:30", "cc": "IN"},
  {"name": "Bodh Gaya, Bihar", "hi": "बोधगया, बिहार", "state": "Bihar", "lat": 24.6961, "lon": 84.9869, "tz": "+05:30", "cc": "IN"},
  {"name": "Deoband, Uttar Pradesh", "hi": "देवबंद, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 29.6961, "lon": 77.6808, "tz": "+05:30", "cc": "IN"},
  {"name": "Modinagar, Uttar Pradesh", "hi": "मोदीनगर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.8333, "lon": 77.5833, "tz": "+05:30", "cc": "IN"},
  {"name": "Khurja, Uttar Pradesh", "hi": "खुर्जा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 28.2528, "lon": 77.8542, "tz": "+05:30", "cc": "IN"},
  {"name": "Tundla, Uttar Pradesh", "hi": "टूंडला, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.2111, "lon": 78.2389, "tz": "+05:30", "cc": "IN"},
  {"name": "Shikohabad, Uttar Pradesh", "hi": "शिकोहाबाद, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.1069, "lon": 78.5964, "tz": "+05:30", "cc": "IN"},
  {"name": "Mughalsarai, Uttar Pradesh", "hi": "मुगलसराय (पंडित दीनदयाल उपाध्याय नगर), उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.2842, "lon": 83.1189, "tz": "+05:30", "cc": "IN"},
  {"name": "Renukoot, Uttar Pradesh", "hi": "रेणुकूट, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 24.2122, "lon": 83.0358, "tz": "+05:30", "cc": "IN"},
  {"name": "Katra, Uttar Pradesh", "hi": "कटरा, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 27.5167, "lon": 81.8333, "tz": "+05:30", "cc": "IN"},
  {"name": "Chitrakoot Dham, Uttar Pradesh", "hi": "चित्रकूट धाम (कर्वी), उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.2067, "lon": 80.9056, "tz": "+05:30", "cc": "IN"},
  {"name": "Rath, Uttar Pradesh", "hi": "राठ, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.5944, "lon": 79.5667, "tz": "+05:30", "cc": "IN"},
  {"name": "Konch, Uttar Pradesh", "hi": "कोंच, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.9936, "lon": 79.1525, "tz": "+05:30", "cc": "IN"},
  {"name": "Mauranipur, Uttar Pradesh", "hi": "मऊरानीपुर, उत्तर प्रदेश", "state": "Uttar Pradesh", "lat": 25.2422, "lon": 79.1369, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhiwadi, Haryana", "hi": "धारूहेड़ा, हरियाणा", "state": "Haryana", "lat": 28.209, "lon": 76.794, "tz": "+05:30", "cc": "IN"},
  {"name": "Tohana, Haryana", "hi": "टोहाना, हरियाणा", "state": "Haryana", "lat": 29.7119, "lon": 75.9022, "tz": "+05:30", "cc": "IN"},
  {"name": "Hansi, Haryana", "hi": "हांसी, हरियाणा", "state": "Haryana", "lat": 29.1, "lon": 75.9667, "tz": "+05:30", "cc": "IN"},
  {"name": "Gohana, Haryana", "hi": "गोहाना, हरियाणा", "state": "Haryana", "lat": 29.1367, "lon": 76.6978, "tz": "+05:30", "cc": "IN"},
  {"name": "Zirakpur, Punjab", "hi": "जीरकपुर, पंजाब", "state": "Punjab", "lat": 30.6425, "lon": 76.8173, "tz": "+05:30", "cc": "IN"},
  {"name": "Kharar, Punjab", "hi": "खरड़, पंजाब", "state": "Punjab", "lat": 30.7462, "lon": 76.6467, "tz": "+05:30", "cc": "IN"},
  {"name": "Rajpura, Punjab", "hi": "राजपुरा, पंजाब", "state": "Punjab", "lat": 30.4833, "lon": 76.5944, "tz": "+05:30", "cc": "IN"},
  {"name": "Gobindgarh, Punjab", "hi": "मंडी गोबिंदगढ़, पंजाब", "state": "Punjab", "lat": 30.6644, "lon": 76.2889, "tz": "+05:30", "cc": "IN"},
  {"name": "Kichha, Uttarakhand", "hi": "किच्छा, उत्तराखंड", "state": "Uttarakhand", "lat": 28.9122, "lon": 79.5239, "tz": "+05:30", "cc": "IN"},
  {"name": "Ramnagar, Uttarakhand", "hi": "रामनगर, उत्तराखंड", "state": "Uttarakhand", "lat": 29.3948, "lon": 79.1265, "tz": "+05:30", "cc": "IN"},
  {"name": "Mussoorie, Uttarakhand", "hi": "मसूरी, उत्तराखंड", "state": "Uttarakhand", "lat": 30.4598, "lon": 78.0644, "tz": "+05:30", "cc": "IN"},
  {"name": "Devprayag, Uttarakhand", "hi": "देवप्रयाग, उत्तराखंड", "state": "Uttarakhand", "lat": 30.1459, "lon": 78.598, "tz": "+05:30", "cc": "IN"},
  {"name": "Kullu Manali, Himachal Pradesh", "hi": "भुंतर, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.8767, "lon": 77.1544, "tz": "+05:30", "cc": "IN"},
  {"name": "Keylong, Himachal Pradesh", "hi": "केलांग, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 32.5712, "lon": 77.032, "tz": "+05:30", "cc": "IN"},
  {"name": "Reckong Peo, Himachal Pradesh", "hi": "रिकांग पिओ, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 31.5416, "lon": 78.2738, "tz": "+05:30", "cc": "IN"},
  {"name": "Dalhousie, Himachal Pradesh", "hi": "डलहौजी, हिमाचल प्रदेश", "state": "Himachal Pradesh", "lat": 32.5387, "lon": 75.971, "tz": "+05:30", "cc": "IN"},
  {"name": "Pulwama, Jammu & Kashmir", "hi": "पुलवामा, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 33.8716, "lon": 74.8946, "tz": "+05:30", "cc": "IN"},
  {"name": "Kupwara, Jammu & Kashmir", "hi": "कुपवाड़ा, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 34.5262, "lon": 74.2546, "tz": "+05:30", "cc": "IN"},
  {"name": "Samba, Jammu & Kashmir", "hi": "सांबा, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 32.5535, "lon": 75.1103, "tz": "+05:30", "cc": "IN"},
  {"name": "Reasi, Jammu & Kashmir", "hi": "रियासी, जम्मू और कश्मीर", "state": "Jammu & Kashmir", "lat": 33.0819, "lon": 74.835, "tz": "+05:30", "cc": "IN"},
  {"name": "Nubra, Ladakh", "hi": "नुब्रा, लद्दाख", "state": "Ladakh", "lat": 34.686, "lon": 77.5673, "tz": "+05:30", "cc": "IN"},
  {"name": "Zanskar, Ladakh", "hi": "ज़ांस्कर, लद्दाख", "state": "Ladakh", "lat": 33.4892, "lon": 76.8548, "tz": "+05:30", "cc": "IN"},
  {"name": "Mormugao, Goa", "hi": "मोरमुगाओ, गोवा", "state": "Goa", "lat": 15.4089, "lon": 73.7926, "tz": "+05:30", "cc": "IN"},
  {"name": "Bicholim, Goa", "hi": "बिचोलिम, गोवा", "state": "Goa", "lat": 15.5964, "lon": 73.9472, "tz": "+05:30", "cc": "IN"},
  {"name": "Nongpoh, Meghalaya", "hi": "नोंगपोह, मेघालय", "state": "Meghalaya", "lat": 25.9023, "lon": 91.8777, "tz": "+05:30", "cc": "IN"},
  {"name": "Champhai, Mizoram", "hi": "चम्फाई, मिजोरम", "state": "Mizoram", "lat": 23.4566, "lon": 93.3282, "tz": "+05:30", "cc": "IN"},
  {"name": "Ziro, Arunachal Pradesh", "hi": "जीरो, अरुणाचल प्रदेश", "state": "Arunachal Pradesh", "lat": 27.5949, "lon": 93.8385, "tz": "+05:30", "cc": "IN"},
  {"name": "Bomdila, Arunachal Pradesh", "hi": "बोमडिला, अरुणाचल प्रदेश", "state": "Arunachal Pradesh", "lat": 27.2645, "lon": 92.4159, "tz": "+05:30", "cc": "IN"},
  {"name": "Bishnupur, Manipur", "hi": "बिष्णुपुर, मणिपुर", "state": "Manipur", "lat": 24.6079, "lon": 93.776, "tz": "+05:30", "cc": "IN"},
  {"name": "Pelling, Sikkim", "hi": "पेलिंग, सिक्किम", "state": "Sikkim", "lat": 27.3198, "lon": 88.24, "tz": "+05:30", "cc": "IN"},
  {"name": "Ambassa, Tripura", "hi": "अम्बासा, त्रिपुरा", "state": "Tripura", "lat": 23.9225, "lon": 91.8528, "tz": "+05:30", "cc": "IN"},
  {"name": "Kailashahar, Tripura", "hi": "कैलाशहर, त्रिपुरा", "state": "Tripura", "lat": 24.3318, "lon": 92.004, "tz": "+05:30", "cc": "IN"},
  {"name": "Pali Marwar, Rajasthan", "hi": "सोजत, राजस्थान", "state": "Rajasthan", "lat": 25.925, "lon": 73.6667, "tz": "+05:30", "cc": "IN"},
  {"name": "Didwana, Rajasthan", "hi": "डीडवाना, राजस्थान", "state": "Rajasthan", "lat": 27.4, "lon": 74.5667, "tz": "+05:30", "cc": "IN"},
  {"name": "Kuchaman City, Rajasthan", "hi": "कुचामन सिटी, राजस्थान", "state": "Rajasthan", "lat": 27.15, "lon": 74.85, "tz": "+05:30", "cc": "IN"},
  {"name": "Fatehpur Shekhawati, Rajasthan", "hi": "फतेहपुर शेखावाटी, राजस्थान", "state": "Rajasthan", "lat": 27.9942, "lon": 74.9553, "tz": "+05:30", "cc": "IN"},
  {"name": "Ratangarh, Rajasthan", "hi": "रतनगढ़, राजस्थान", "state": "Rajasthan", "lat": 28.0819, "lon": 74.6186, "tz": "+05:30", "cc": "IN"},
  {"name": "Nokha, Rajasthan", "hi": "नोखा, राजस्थान", "state": "Rajasthan", "lat": 27.5586, "lon": 73.4708, "tz": "+05:30", "cc": "IN"},
  {"name": "Suratgarh, Rajasthan", "hi": "सूरतगढ़, राजस्थान", "state": "Rajasthan", "lat": 29.3226, "lon": 73.8991, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhinmal, Rajasthan", "hi": "भीनमाल, राजस्थान", "state": "Rajasthan", "lat": 25.0042, "lon": 72.2647, "tz": "+05:30", "cc": "IN"},
  {"name": "Abu Road, Rajasthan", "hi": "आबू रोड, राजस्थान", "state": "Rajasthan", "lat": 24.482, "lon": 72.7824, "tz": "+05:30", "cc": "IN"},
  {"name": "Nimbahera, Rajasthan", "hi": "निम्बाहेड़ा, राजस्थान", "state": "Rajasthan", "lat": 24.6231, "lon": 74.6872, "tz": "+05:30", "cc": "IN"},
  {"name": "Rawatbhata, Rajasthan", "hi": "रावतभाटा, राजस्थान", "state": "Rajasthan", "lat": 24.94, "lon": 75.58, "tz": "+05:30", "cc": "IN"},
  {"name": "Ramganj Mandi, Rajasthan", "hi": "रामगंज मंडी, राजस्थान", "state": "Rajasthan", "lat": 24.65, "lon": 75.95, "tz": "+05:30", "cc": "IN"},
  {"name": "Chhabra, Rajasthan", "hi": "छबड़ा, राजस्थान", "state": "Rajasthan", "lat": 24.6667, "lon": 76.85, "tz": "+05:30", "cc": "IN"},
  {"name": "Atru, Rajasthan", "hi": "अटरू, राजस्थान", "state": "Rajasthan", "lat": 24.87, "lon": 76.67, "tz": "+05:30", "cc": "IN"},
  {"name": "Kumbhalgarh, Rajasthan", "hi": "कुंभलगढ़, राजस्थान", "state": "Rajasthan", "lat": 25.1489, "lon": 73.5869, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhiwandi, Maharashtra", "hi": "भिवंडी, महाराष्ट्र", "state": "Maharashtra", "lat": 19.2967, "lon": 73.0631, "tz": "+05:30", "cc": "IN"},
  {"name": "Ulhasnagar, Maharashtra", "hi": "उल्हासनगर, महाराष्ट्र", "state": "Maharashtra", "lat": 19.2183, "lon": 73.1631, "tz": "+05:30", "cc": "IN"},
  {"name": "Ambernath, Maharashtra", "hi": "अंबरनाथ, महाराष्ट्र", "state": "Maharashtra", "lat": 19.2012, "lon": 73.1859, "tz": "+05:30", "cc": "IN"},
  {"name": "Badlapur, Maharashtra", "hi": "बदलापुर, महाराष्ट्र", "state": "Maharashtra", "lat": 19.1668, "lon": 73.2355, "tz": "+05:30", "cc": "IN"},
  {"name": "Lonavala, Maharashtra", "hi": "लोनावाला, महाराष्ट्र", "state": "Maharashtra", "lat": 18.7557, "lon": 73.4091, "tz": "+05:30", "cc": "IN"},
  {"name": "Mahabaleshwar, Maharashtra", "hi": "महाबलेश्वर, महाराष्ट्र", "state": "Maharashtra", "lat": 17.9237, "lon": 73.6586, "tz": "+05:30", "cc": "IN"},
  {"name": "Karad, Maharashtra", "hi": "कराड, महाराष्ट्र", "state": "Maharashtra", "lat": 17.2893, "lon": 74.1817, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhusawal, Maharashtra", "hi": "भुसावल, महाराष्ट्र", "state": "Maharashtra", "lat": 21.0417, "lon": 75.7878, "tz": "+05:30", "cc": "IN"},
  {"name": "Nandurbar, Maharashtra", "hi": "नंदुरबार, महाराष्ट्र", "state": "Maharashtra", "lat": 21.37, "lon": 74.24, "tz": "+05:30", "cc": "IN"},
  {"name": "Osmanabad, Maharashtra", "hi": "धाराशिव (उस्मानाबाद), महाराष्ट्र", "state": "Maharashtra", "lat": 18.1861, "lon": 76.0419, "tz": "+05:30", "cc": "IN"},
  {"name": "Hingoli, Maharashtra", "hi": "हिंगोली, महाराष्ट्र", "state": "Maharashtra", "lat": 19.7174, "lon": 77.1494, "tz": "+05:30", "cc": "IN"},
  {"name": "Gadchiroli, Maharashtra", "hi": "गढ़चिरौली, महाराष्ट्र", "state": "Maharashtra", "lat": 20.1849, "lon": 80.0033, "tz": "+05:30", "cc": "IN"},
  {"name": "Kalol, Gujarat", "hi": "कलोल, गुजरात", "state": "Gujarat", "lat": 23.2469, "lon": 72.4956, "tz": "+05:30", "cc": "IN"},
  {"name": "Jetpur, Gujarat", "hi": "जेतपुर, गुजरात", "state": "Gujarat", "lat": 21.7554, "lon": 70.6253, "tz": "+05:30", "cc": "IN"},
  {"name": "Mahuva, Gujarat", "hi": "महुवा, गुजरात", "state": "Gujarat", "lat": 21.0922, "lon": 71.7703, "tz": "+05:30", "cc": "IN"},
  {"name": "Dhoraji, Gujarat", "hi": "धोराजी, गुजरात", "state": "Gujarat", "lat": 21.735, "lon": 70.448, "tz": "+05:30", "cc": "IN"},
  {"name": "Visnagar, Gujarat", "hi": "विसनगर, गुजरात", "state": "Gujarat", "lat": 23.6992, "lon": 72.5522, "tz": "+05:30", "cc": "IN"},
  {"name": "Unjha, Gujarat", "hi": "ऊंझा, गुजरात", "state": "Gujarat", "lat": 23.8037, "lon": 72.3917, "tz": "+05:30", "cc": "IN"},
  {"name": "Sidhpur, Gujarat", "hi": "सिद्धपुर, गुजरात", "state": "Gujarat", "lat": 23.9189, "lon": 72.3711, "tz": "+05:30", "cc": "IN"},
  {"name": "Kutch Mandvi, Gujarat", "hi": "मांडवी, गुजरात", "state": "Gujarat", "lat": 22.8328, "lon": 69.3524, "tz": "+05:30", "cc": "IN"},
  {"name": "Mundra, Gujarat", "hi": "मुंद्रा, गुजरात", "state": "Gujarat", "lat": 22.8395, "lon": 69.7213, "tz": "+05:30", "cc": "IN"},
  {"name": "Kevadia, Gujarat", "hi": "केवड़िया (एकता नगर), गुजरात", "state": "Gujarat", "lat": 21.869, "lon": 73.713, "tz": "+05:30", "cc": "IN"},
  {"name": "Sanwer, Madhya Pradesh", "hi": "सांवेर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.9711, "lon": 75.8292, "tz": "+05:30", "cc": "IN"},
  {"name": "Depalpur, Madhya Pradesh", "hi": "देपालपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.85, "lon": 75.55, "tz": "+05:30", "cc": "IN"},
  {"name": "Barnagar, Madhya Pradesh", "hi": "बड़नगर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.05, "lon": 75.3833, "tz": "+05:30", "cc": "IN"},
  {"name": "Khachrod, Madhya Pradesh", "hi": "खाचरौद, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.4167, "lon": 75.2833, "tz": "+05:30", "cc": "IN"},
  {"name": "Mahidpur, Madhya Pradesh", "hi": "महिदपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.4833, "lon": 75.65, "tz": "+05:30", "cc": "IN"},
  {"name": "Tarana, Madhya Pradesh", "hi": "तराना, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.3333, "lon": 76.0333, "tz": "+05:30", "cc": "IN"},
  {"name": "Sonkatch, Madhya Pradesh", "hi": "सोनकच्छ, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.9667, "lon": 76.35, "tz": "+05:30", "cc": "IN"},
  {"name": "Kannod, Madhya Pradesh", "hi": "कन्नौद, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.6667, "lon": 76.7333, "tz": "+05:30", "cc": "IN"},
  {"name": "Khategaon, Madhya Pradesh", "hi": "खातेगांव, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.6, "lon": 76.9167, "tz": "+05:30", "cc": "IN"},
  {"name": "Barwaha, Madhya Pradesh", "hi": "बड़वाह, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.2564, "lon": 76.0369, "tz": "+05:30", "cc": "IN"},
  {"name": "Kasrawad, Madhya Pradesh", "hi": "कसरावद, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.1333, "lon": 75.6, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhikangaon, Madhya Pradesh", "hi": "भीकनगांव, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.8667, "lon": 75.95, "tz": "+05:30", "cc": "IN"},
  {"name": "Anjad, Madhya Pradesh", "hi": "अंजड़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.0333, "lon": 75.05, "tz": "+05:30", "cc": "IN"},
  {"name": "Manawar, Madhya Pradesh", "hi": "मनावर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.2333, "lon": 75.0833, "tz": "+05:30", "cc": "IN"},
  {"name": "Kukshi, Madhya Pradesh", "hi": "कुक्षी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.2, "lon": 74.75, "tz": "+05:30", "cc": "IN"},
  {"name": "Badnawar, Madhya Pradesh", "hi": "बदनावर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.0167, "lon": 75.2167, "tz": "+05:30", "cc": "IN"},
  {"name": "Sardarpur, Madhya Pradesh", "hi": "सरदारपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.65, "lon": 74.9833, "tz": "+05:30", "cc": "IN"},
  {"name": "Alot, Madhya Pradesh", "hi": "आलोट, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.7667, "lon": 75.55, "tz": "+05:30", "cc": "IN"},
  {"name": "Sailana, Madhya Pradesh", "hi": "सैलाना, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.4667, "lon": 74.9167, "tz": "+05:30", "cc": "IN"},
  {"name": "Garoth, Madhya Pradesh", "hi": "गरोठ, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.3333, "lon": 75.65, "tz": "+05:30", "cc": "IN"},
  {"name": "Shamgarh, Madhya Pradesh", "hi": "शामगढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.1833, "lon": 75.6333, "tz": "+05:30", "cc": "IN"},
  {"name": "Manasa, Madhya Pradesh", "hi": "मनासा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.4833, "lon": 75.15, "tz": "+05:30", "cc": "IN"},
  {"name": "Jawad, Madhya Pradesh", "hi": "जावद, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.6, "lon": 74.85, "tz": "+05:30", "cc": "IN"},
  {"name": "Begamganj, Madhya Pradesh", "hi": "बेगमगंज, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.6, "lon": 78.3333, "tz": "+05:30", "cc": "IN"},
  {"name": "Bareli, Madhya Pradesh", "hi": "बरेली, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.0, "lon": 78.2333, "tz": "+05:30", "cc": "IN"},
  {"name": "Obaidullaganj, Madhya Pradesh", "hi": "ओबैदुल्लागंज, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.9833, "lon": 77.5667, "tz": "+05:30", "cc": "IN"},
  {"name": "Mandideep, Madhya Pradesh", "hi": "मंडीदीप, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.0956, "lon": 77.515, "tz": "+05:30", "cc": "IN"},
  {"name": "Berasia, Madhya Pradesh", "hi": "बैरसिया, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.6333, "lon": 77.4333, "tz": "+05:30", "cc": "IN"},
  {"name": "Ichhawar, Madhya Pradesh", "hi": "इछावर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.0167, "lon": 77.0167, "tz": "+05:30", "cc": "IN"},
  {"name": "Budhni, Madhya Pradesh", "hi": "बुधनी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.7667, "lon": 77.6833, "tz": "+05:30", "cc": "IN"},
  {"name": "Sohagpur, Madhya Pradesh", "hi": "सोहागपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.7, "lon": 78.2, "tz": "+05:30", "cc": "IN"},
  {"name": "Seoni Malwa, Madhya Pradesh", "hi": "सिवनी मालवा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.45, "lon": 77.4667, "tz": "+05:30", "cc": "IN"},
  {"name": "Timarni, Madhya Pradesh", "hi": "टिमरनी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.3711, "lon": 77.2244, "tz": "+05:30", "cc": "IN"},
  {"name": "Khirkiya, Madhya Pradesh", "hi": "खिरकिया, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.1667, "lon": 76.85, "tz": "+05:30", "cc": "IN"},
  {"name": "Nepanagar, Madhya Pradesh", "hi": "नेपानगर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.4667, "lon": 76.4, "tz": "+05:30", "cc": "IN"},
  {"name": "Harsud, Madhya Pradesh", "hi": "हरसूद, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.1, "lon": 76.7333, "tz": "+05:30", "cc": "IN"},
  {"name": "Amla, Madhya Pradesh", "hi": "आमला, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.9333, "lon": 78.1167, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhainsdehi, Madhya Pradesh", "hi": "भैंसदेही, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.65, "lon": 77.6333, "tz": "+05:30", "cc": "IN"},
  {"name": "Parasia, Madhya Pradesh", "hi": "परासिया, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.2, "lon": 78.7667, "tz": "+05:30", "cc": "IN"},
  {"name": "Sausar, Madhya Pradesh", "hi": "सौंसर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.65, "lon": 78.7833, "tz": "+05:30", "cc": "IN"},
  {"name": "Amarwara, Madhya Pradesh", "hi": "अमरवाड़ा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.3, "lon": 79.1667, "tz": "+05:30", "cc": "IN"},
  {"name": "Lakhnadon, Madhya Pradesh", "hi": "लखनादौन, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.6, "lon": 79.6167, "tz": "+05:30", "cc": "IN"},
  {"name": "Waraseoni, Madhya Pradesh", "hi": "वारासिवनी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 21.75, "lon": 80.05, "tz": "+05:30", "cc": "IN"},
  {"name": "Baihar, Madhya Pradesh", "hi": "बैहर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.1, "lon": 80.55, "tz": "+05:30", "cc": "IN"},
  {"name": "Nainpur, Madhya Pradesh", "hi": "नैनपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 22.4333, "lon": 80.1167, "tz": "+05:30", "cc": "IN"},
  {"name": "Shahpura, Madhya Pradesh", "hi": "शाहपुरा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.1333, "lon": 79.6667, "tz": "+05:30", "cc": "IN"},
  {"name": "Sihora, Madhya Pradesh", "hi": "सिहोरा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.4833, "lon": 80.1167, "tz": "+05:30", "cc": "IN"},
  {"name": "Patan, Madhya Pradesh", "hi": "पाटन, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.2833, "lon": 79.6833, "tz": "+05:30", "cc": "IN"},
  {"name": "Vijayraghavgarh, Madhya Pradesh", "hi": "विजयराघवगढ़, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0, "lon": 80.6333, "tz": "+05:30", "cc": "IN"},
  {"name": "Nagod, Madhya Pradesh", "hi": "नागौद, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.5667, "lon": 80.6, "tz": "+05:30", "cc": "IN"},
  {"name": "Amarpatan, Madhya Pradesh", "hi": "अमरपाटन, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.3167, "lon": 80.9833, "tz": "+05:30", "cc": "IN"},
  {"name": "Teonthar, Madhya Pradesh", "hi": "त्योंथर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.9833, "lon": 81.65, "tz": "+05:30", "cc": "IN"},
  {"name": "Hanumana, Madhya Pradesh", "hi": "हनुमना, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.7667, "lon": 82.1, "tz": "+05:30", "cc": "IN"},
  {"name": "Beohari, Madhya Pradesh", "hi": "ब्यौहारी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0167, "lon": 81.3833, "tz": "+05:30", "cc": "IN"},
  {"name": "Kotma, Madhya Pradesh", "hi": "कोतमा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.2, "lon": 81.9667, "tz": "+05:30", "cc": "IN"},
  {"name": "Pali, Madhya Pradesh", "hi": "पाली (बिरसिंहपुर), मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.3667, "lon": 81.05, "tz": "+05:30", "cc": "IN"},
  {"name": "Waidhan, Madhya Pradesh", "hi": "बैढ़न, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0667, "lon": 82.6333, "tz": "+05:30", "cc": "IN"},
  {"name": "Churhat, Madhya Pradesh", "hi": "चुरहट, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.4267, "lon": 81.6714, "tz": "+05:30", "cc": "IN"},
  {"name": "Nowgong, Madhya Pradesh", "hi": "नौगांव, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.06, "lon": 79.44, "tz": "+05:30", "cc": "IN"},
  {"name": "Laundi, Madhya Pradesh", "hi": "लवकुशनगर (लौंडी), मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.25, "lon": 80.1333, "tz": "+05:30", "cc": "IN"},
  {"name": "Hatta, Madhya Pradesh", "hi": "हटा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.1167, "lon": 79.5833, "tz": "+05:30", "cc": "IN"},
  {"name": "Rehli, Madhya Pradesh", "hi": "रहली, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.6333, "lon": 79.0833, "tz": "+05:30", "cc": "IN"},
  {"name": "Deori, Madhya Pradesh", "hi": "देवरी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.3833, "lon": 79.0167, "tz": "+05:30", "cc": "IN"},
  {"name": "Garhakota, Madhya Pradesh", "hi": "गढ़ाकोटा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.77, "lon": 79.15, "tz": "+05:30", "cc": "IN"},
  {"name": "Banda, Madhya Pradesh", "hi": "बंडा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.05, "lon": 78.9667, "tz": "+05:30", "cc": "IN"},
  {"name": "Jatara, Madhya Pradesh", "hi": "जतारा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.0167, "lon": 79.05, "tz": "+05:30", "cc": "IN"},
  {"name": "Prithvipur, Madhya Pradesh", "hi": "पृथ्वीपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.2167, "lon": 78.75, "tz": "+05:30", "cc": "IN"},
  {"name": "Pawai, Madhya Pradesh", "hi": "पवई, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.45, "lon": 80.1667, "tz": "+05:30", "cc": "IN"},
  {"name": "Lahar, Madhya Pradesh", "hi": "लहार, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.2, "lon": 78.95, "tz": "+05:30", "cc": "IN"},
  {"name": "Gohad, Madhya Pradesh", "hi": "गोहद, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.4333, "lon": 78.45, "tz": "+05:30", "cc": "IN"},
  {"name": "Mehgaon, Madhya Pradesh", "hi": "मेहगांव, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.5667, "lon": 78.65, "tz": "+05:30", "cc": "IN"},
  {"name": "Porsa, Madhya Pradesh", "hi": "पोरसा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.67, "lon": 78.37, "tz": "+05:30", "cc": "IN"},
  {"name": "Joura, Madhya Pradesh", "hi": "जौरा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.35, "lon": 77.7833, "tz": "+05:30", "cc": "IN"},
  {"name": "Vijaypur, Madhya Pradesh", "hi": "विजयपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.0333, "lon": 77.3667, "tz": "+05:30", "cc": "IN"},
  {"name": "Seondha, Madhya Pradesh", "hi": "सेंवढ़ा, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 26.1667, "lon": 78.7833, "tz": "+05:30", "cc": "IN"},
  {"name": "Bhander, Madhya Pradesh", "hi": "भांडेर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 25.7333, "lon": 78.75, "tz": "+05:30", "cc": "IN"},
  {"name": "Lateri, Madhya Pradesh", "hi": "लटेरी, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0333, "lon": 77.3667, "tz": "+05:30", "cc": "IN"},
  {"name": "Kurwai, Madhya Pradesh", "hi": "कुरवाई, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.1333, "lon": 78.0333, "tz": "+05:30", "cc": "IN"},
  {"name": "Khilchipur, Madhya Pradesh", "hi": "खिलचीपुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0333, "lon": 76.5667, "tz": "+05:30", "cc": "IN"},
  {"name": "Zirapur, Madhya Pradesh", "hi": "जीरापुर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 24.0167, "lon": 76.3833, "tz": "+05:30", "cc": "IN"},
  {"name": "Pachore, Madhya Pradesh", "hi": "पचोर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.7167, "lon": 76.7333, "tz": "+05:30", "cc": "IN"},
  {"name": "Susner, Madhya Pradesh", "hi": "सुसनेर, मध्य प्रदेश", "state": "Madhya Pradesh", "lat": 23.95, "lon": 76.0833, "tz": "+05:30", "cc": "IN"},
  {"name": "Kathmandu, Nepal", "hi": "काठमांडू, नेपाल", "state": "Bagmati", "lat": 27.7172, "lon": 85.324, "tz": "+05:45", "cc": "NP"},
  {"name": "Pokhara, Nepal", "hi": "पोखरा, नेपाल", "state": "Gandaki", "lat": 28.2096, "lon": 83.9856, "tz": "+05:45", "cc": "NP"},
  {"name": "Janakpur, Nepal", "hi": "जनकपुर, नेपाल", "state": "Madhesh", "lat": 26.7288, "lon": 85.926, "tz": "+05:45", "cc": "NP"},
  {"name": "Colombo, Sri Lanka", "hi": "कोलंबो, श्रीलंका", "state": "Western", "lat": 6.9271, "lon": 79.8612, "tz": "+05:30", "cc": "LK"},
  {"name": "Dhaka, Bangladesh", "hi": "ढाका, बांग्लादेश", "state": "Dhaka", "lat": 23.8103, "lon": 90.4125, "tz": "+06:00", "cc": "BD"},
  {"name": "Dubai, UAE", "hi": "दुबई, यूएई", "state": "Dubai", "lat": 25.2048, "lon": 55.2708, "tz": "+04:00", "cc": "AE"},
  {"name": "Abu Dhabi, UAE", "hi": "अबू धाबी, यूएई", "state": "Abu Dhabi", "lat": 24.4539, "lon": 54.3773, "tz": "+04:00", "cc": "AE"},
  {"name": "Doha, Qatar", "hi": "दोहा, कतर", "state": "Doha", "lat": 25.2854, "lon": 51.531, "tz": "+03:00", "cc": "QA"},
  {"name": "Riyadh, Saudi Arabia", "hi": "रियाद, सऊदी अरब", "state": "Riyadh", "lat": 24.7136, "lon": 46.6753, "tz": "+03:00", "cc": "SA"},
  {"name": "Singapore, Singapore", "hi": "सिंगापुर", "state": "Singapore", "lat": 1.3521, "lon": 103.8198, "tz": "+08:00", "cc": "SG"},
  {"name": "Kuala Lumpur, Malaysia", "hi": "कुआलालंपुर, मलेशिया", "state": "Kuala Lumpur", "lat": 3.139, "lon": 101.6869, "tz": "+08:00", "cc": "MY"},
  {"name": "Bangkok, Thailand", "hi": "बैंकॉक, थाईलैंड", "state": "Bangkok", "lat": 13.7563, "lon": 100.5018, "tz": "+07:00", "cc": "TH"},
  {"name": "Tokyo, Japan", "hi": "टोक्यो, जापान", "state": "Tokyo", "lat": 35.6762, "lon": 139.6503, "tz": "+09:00", "cc": "JP"},
  {"name": "London, UK", "hi": "लंदन, यूके", "state": "England", "lat": 51.5074, "lon": -0.1278, "tz": "+00:00", "cc": "GB"},
  {"name": "Paris, France", "hi": "पेरिस, फ्रांस", "state": "Île-de-France", "lat": 48.8566, "lon": 2.3522, "tz": "+01:00", "cc": "FR"},
  {"name": "Berlin, Germany", "hi": "बर्लिन, जर्मनी", "state": "Berlin", "lat": 52.52, "lon": 13.405, "tz": "+01:00", "cc": "DE"},
  {"name": "New York, USA", "hi": "न्यूयॉर्क, यूएसए", "state": "New York", "lat": 40.7128, "lon": -74.006, "tz": "-05:00", "cc": "US"},
  {"name": "San Francisco, USA", "hi": "सैन फ्रांसिस्को, यूएसए", "state": "California", "lat": 37.7749, "lon": -122.4194, "tz": "-08:00", "cc": "US"},
  {"name": "Chicago, USA", "hi": "शिकागो, यूएसए", "state": "Illinois", "lat": 41.8781, "lon": -87.6298, "tz": "-06:00", "cc": "US"},
  {"name": "Toronto, Canada", "hi": "टोरंटो, कनाडा", "state": "Ontario", "lat": 43.6532, "lon": -79.3832, "tz": "-05:00", "cc": "CA"},
  {"name": "Sydney, Australia", "hi": "सिडनी, ऑस्ट्रेलिया", "state": "New South Wales", "lat": -33.8688, "lon": 151.2093, "tz": "+10:00", "cc": "AU"},
  {"name": "Melbourne, Australia", "hi": "मेलबर्न, ऑस्ट्रेलिया", "state": "Victoria", "lat": -37.8136, "lon": 144.9631, "tz": "+10:00", "cc": "AU"}
];

function searchCities(query = '') {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return CITIES.slice(0, 25);
  const runMatch = (needle) => {
    const cityStarts = [];
    const stateStarts = [];
    const contains = [];
    for (let i = 0; i < CITIES.length; i++) {
      const c = CITIES[i];
      const en = c.name.toLowerCase();
      const hi = c.hi.toLowerCase();
      const st = (c.state || '').toLowerCase();
      if (en.startsWith(needle) || hi.startsWith(needle)) cityStarts.push(c);
      else if (st.startsWith(needle)) stateStarts.push(c);
      else if (en.includes(needle) || hi.includes(needle) || st.includes(needle)) contains.push(c);
    }
    return cityStarts.concat(stateStarts, contains).slice(0, 25);
  };
  let hits = runMatch(q);
  if (!hits.length && q.includes(',')) {
    const cityPart = q.split(',')[0].trim();
    if (cityPart) hits = runMatch(cityPart);
  }
  return hits;
}

module.exports = { CITIES, searchCities };

  };
  _factories["./timing-radar"] = function (require, module, exports) {
'use strict';

/**
 * Astro Ankit Jyotish — 3-Year Timing Radar, Tajika Varshaphal & Prashna Engine
 * 100% Offline (Approximate Lahiri Sidereal Transits for 2026–2029 + Vimshottari MD-AD)
 */

const SIGN_NAMES_HI = [
  '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'
];

const SIGN_LORDS = {
  1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
  7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
};

const PLANET_HI = {
  Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध',
  Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
};

const WEEKDAY_LORDS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const WEEKDAY_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

// Planet friendships for Prashna & Varshaphal
const PLANET_FRIENDS = {
  Su: ['Mo', 'Ma', 'Ju'],
  Mo: ['Su', 'Me'],
  Ma: ['Su', 'Mo', 'Ju'],
  Me: ['Su', 'Ve'],
  Ju: ['Su', 'Mo', 'Ma'],
  Ve: ['Me', 'Sa'],
  Sa: ['Me', 'Ve'],
  Ra: ['Ve', 'Sa', 'Me'],
  Ke: ['Ma', 'Ju', 'Su']
};

/**
 * Approximate Sidereal Lahiri Jupiter & Saturn Transit Segments (2025–2030)
 * Dates are UTC ISO strings (YYYY-MM-DD).
 */
const JUPITER_TRANSITS_LAHIRI = [
  { start: '2025-05-14', end: '2026-06-02', signNum: 3, status: 'मार्गी/अतिचारी' },
  { start: '2026-06-02', end: '2026-10-31', signNum: 4, status: 'उच्च (कर्क)' },
  { start: '2026-10-31', end: '2027-01-25', signNum: 5, status: 'अतिचारी (सिंह)' },
  { start: '2027-01-25', end: '2027-06-26', signNum: 4, status: 'वक्री/मार्गी उच्च (कर्क)' },
  { start: '2027-06-26', end: '2028-07-26', signNum: 5, status: 'मार्गी (सिंह)' },
  { start: '2028-07-26', end: '2029-08-25', signNum: 6, status: 'मार्गी (कन्या)' },
  { start: '2029-08-25', end: '2030-09-20', signNum: 7, status: 'मार्गी (तुला)' }
];

const SATURN_TRANSITS_LAHIRI = [
  { start: '2025-03-29', end: '2027-06-03', signNum: 12, status: 'मार्गी/वक्री (मीन)' },
  { start: '2027-06-03', end: '2027-10-20', signNum: 1, status: 'नीच (मेष)' },
  { start: '2027-10-20', end: '2028-02-23', signNum: 12, status: 'वक्री (मीन)' },
  { start: '2028-02-23', end: '2029-08-08', signNum: 1, status: 'नीच (मेष)' },
  { start: '2029-08-08', end: '2030-12-31', signNum: 2, status: 'मार्गी (वृषभ)' }
];

function relHouse(fromSign, toSign) {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function getSignFromDateTable(dateStr, table, fallbackBaseDate, fallbackBaseSign, yearsPerSign) {
  const iso = String(dateStr).slice(0, 10);
  for (const seg of table) {
    if (iso >= seg.start && iso < seg.end) {
      return { signNum: seg.signNum, signHi: SIGN_NAMES_HI[seg.signNum], status: seg.status };
    }
  }
  // Fallback linear mean motion if outside 2025–2030
  const diffDays = (Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${fallbackBaseDate}T12:00:00Z`)) / 86400000;
  const signsMoved = Math.floor(diffDays / (yearsPerSign * 365.25));
  const signNum = ((fallbackBaseSign - 1 + signsMoved) % 12 + 12) % 12 + 1;
  return { signNum, signHi: SIGN_NAMES_HI[signNum], status: 'अनुमानित गोचर' };
}

function getJupiterTransit(dateStr) {
  return getSignFromDateTable(dateStr, JUPITER_TRANSITS_LAHIRI, '2026-06-02', 4, 1.0);
}

function getSaturnTransit(dateStr) {
  return getSignFromDateTable(dateStr, SATURN_TRANSITS_LAHIRI, '2025-03-29', 12, 2.5);
}

/**
 * Houses influenced by a planet in transit relative to Lagna:
 * Jupiter: 1 (occupation), 5, 7, 9
 * Saturn: 1 (occupation), 3, 7, 10
 */
function getInfluencedHouses(transitSign, lagnaSign, aspectOffsets) {
  const occupiedHouse = relHouse(lagnaSign, transitSign);
  const houses = new Set([occupiedHouse]);
  for (const off of aspectOffsets) {
    const h = ((occupiedHouse - 1 + (off - 1)) % 12) + 1;
    houses.add(h);
  }
  return Array.from(houses).sort((a, b) => a - b);
}

function getDashaOnDate(chart, dateStr) {
  const mds = chart?.dashas?.mahadashas || chart?.vimshottari?.mahadashas;
  if (!Array.isArray(mds) || !dateStr) return null;

  const targetMs = Date.parse(`${String(dateStr).slice(0, 10)}T12:00:00Z`);
  if (!Number.isFinite(targetMs)) return null;

  const parseTime = (val) => {
    if (!val) return NaN;
    if (typeof val === 'number') return val;
    const s = String(val);
    return Date.parse(s.length === 10 ? `${s}T12:00:00Z` : s);
  };

  const md = mds.find(m => {
    const st = parseTime(m.startUtc || m.startDate || m.start);
    const en = parseTime(m.endUtc || m.endDate || m.end);
    return st <= targetMs && targetMs < en;
  });
  if (!md) return null;

  const ad = (md.antardashas || []).find(a => {
    const st = parseTime(a.startUtc || a.startDate || a.start);
    const en = parseTime(a.endUtc || a.endDate || a.end);
    return st <= targetMs && targetMs < en;
  }) || null;

  const mdCode = md.lordCode || md.lord || null;
  const adCode = ad ? (ad.lordCode || ad.lord || null) : null;

  return {
    mdCode,
    mdHi: md.lordHi || PLANET_HI[mdCode] || mdCode,
    adCode,
    adHi: ad ? (ad.lordHi || PLANET_HI[adCode] || adCode) : null,
    labelHi: [
      md.lordHi || PLANET_HI[mdCode] || mdCode,
      ad ? (ad.lordHi || PLANET_HI[adCode] || adCode) : null
    ].filter(Boolean).join(' – ')
  };
}

const DOMAIN_DEFS = [
  {
    key: 'career',
    labelHi: 'करियर एवं पदोन्नति',
    primaryHouses: [10, 1, 9, 11],
    karakas: ['Su', 'Sa', 'Me', 'Ju']
  },
  {
    key: 'marriage',
    labelHi: 'विवाह एवं दांपत्य',
    primaryHouses: [7, 2, 11, 1],
    karakas: ['Ve', 'Ju', 'Mo']
  },
  {
    key: 'wealth',
    labelHi: 'धन एवं आय',
    primaryHouses: [2, 11, 5, 9],
    karakas: ['Ju', 'Ve', 'Me']
  },
  {
    key: 'property',
    labelHi: 'भूमि, भवन एवं वाहन',
    primaryHouses: [11, 2, 9, 1], // plus 4th house checked as supporting property house
    supportingHouses: [4],
    karakas: ['Ma', 'Ve', 'Mo']
  },
  {
    key: 'children',
    labelHi: 'संतान एवं विद्या',
    primaryHouses: [5, 9, 11, 2],
    karakas: ['Ju', 'Mo']
  }
];

const TARGET_DOUBLE_TRANSIT_HOUSES = [1, 2, 5, 7, 9, 10, 11];

function addMonthsIso(startDateStr, monthsToAdd) {
  const base = new Date(`${String(startDateStr).slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(base.getTime())) {
    throw new Error(`Invalid startDateStr: ${startDateStr}`);
  }
  const y = base.getUTCFullYear();
  const m = base.getUTCMonth() + monthsToAdd;
  const target = new Date(Date.UTC(y, m, 15, 12, 0, 0));
  return target.toISOString().slice(0, 10);
}

function getHouseLordsMap(lagnaSign) {
  const map = {};
  for (let h = 1; h <= 12; h++) {
    const sign = ((lagnaSign - 1 + (h - 1)) % 12) + 1;
    map[h] = SIGN_LORDS[sign];
  }
  return map;
}

function getPlanetConnectedHouses(chart, planetCode) {
  const connected = new Set();
  if (!planetCode || !chart?.lagna?.signNum) return connected;
  const lagnaSign = chart.lagna.signNum;
  const p = chart.planets?.[planetCode];
  if (p?.houseNumber) connected.add(p.houseNumber);
  else if (p?.signNum) connected.add(relHouse(lagnaSign, p.signNum));

  const lords = getHouseLordsMap(lagnaSign);
  for (let h = 1; h <= 12; h++) {
    if (lords[h] === planetCode) connected.add(h);
  }
  return connected;
}

/**
 * 1. Computes a 36-month & 12-quarter Timing Radar combining Vimshottari MD-AD
 *    with Jupiter + Saturn Double Transit (गोचर द्वि-ग्रह प्रभाव).
 */
function compute3YearTimingRadar(chart, startDateStr = '2026-11-23') {
  if (!chart?.lagna?.signNum) {
    throw new Error('Invalid chart: chart.lagna.signNum is required.');
  }
  const lagnaSign = chart.lagna.signNum;
  const moonSign = chart.planets?.Mo?.signNum || null;

  const monthlyTimeline = [];
  for (let i = 0; i < 36; i++) {
    const sampleDate = addMonthsIso(startDateStr, i);
    const monthLabel = sampleDate.slice(0, 7);
    const ju = getJupiterTransit(sampleDate);
    const sa = getSaturnTransit(sampleDate);

    const juHouses = getInfluencedHouses(ju.signNum, lagnaSign, [5, 7, 9]);
    const saHouses = getInfluencedHouses(sa.signNum, lagnaSign, [3, 7, 10]);

    const allDoubleHouses = juHouses.filter(h => saHouses.includes(h));
    const keyDoubleHouses = allDoubleHouses.filter(h => TARGET_DOUBLE_TRANSIT_HOUSES.includes(h));

    const dasha = getDashaOnDate(chart, sampleDate);
    const mdConn = dasha ? getPlanetConnectedHouses(chart, dasha.mdCode) : new Set();
    const adConn = dasha ? getPlanetConnectedHouses(chart, dasha.adCode) : new Set();

    const activatedDomains = [];
    for (const dom of DOMAIN_DEFS) {
      const checkHouses = dom.supportingHouses
        ? [...dom.primaryHouses, ...dom.supportingHouses]
        : dom.primaryHouses;
      const hitHouses = allDoubleHouses.filter(h => checkHouses.includes(h));
      if (hitHouses.length === 0) continue;

      const dashaSupportsHouse = hitHouses.some(h => mdConn.has(h) || adConn.has(h));
      const dashaIsKaraka = dasha && (dom.karakas.includes(dasha.mdCode) || dom.karakas.includes(dasha.adCode));
      let strength = 'मध्यम';
      if (dashaSupportsHouse && dashaIsKaraka) strength = 'अत्यंत प्रबल (दशा + द्वि-गोचर)';
      else if (dashaSupportsHouse || dashaIsKaraka) strength = 'प्रबल (सक्रिय योग)';

      activatedDomains.push({
        domain: dom.key,
        labelHi: dom.labelHi,
        houses: hitHouses,
        dashaAligned: dashaSupportsHouse || dashaIsKaraka,
        strength
      });
    }

    const juFromMoon = moonSign ? relHouse(moonSign, ju.signNum) : null;
    const saFromMoon = moonSign ? relHouse(moonSign, sa.signNum) : null;

    monthlyTimeline.push({
      monthIndex: i + 1,
      month: monthLabel,
      sampleDate,
      dasha: dasha || { labelHi: 'दशा डेटा अनुपलब्ध' },
      transits: {
        jupiter: { ...ju, houseFromLagna: relHouse(lagnaSign, ju.signNum), houseFromMoon: juFromMoon, influencesHouses: juHouses },
        saturn: { ...sa, houseFromLagna: relHouse(lagnaSign, sa.signNum), houseFromMoon: saFromMoon, influencesHouses: saHouses }
      },
      doubleTransitAllHouses: allDoubleHouses,
      doubleTransitKeyHouses: keyDoubleHouses,
      activatedDomains
    });
  }

  // Group into 12 Quarters
  const quarters = [];
  for (let q = 0; q < 12; q++) {
    const slice = monthlyTimeline.slice(q * 3, q * 3 + 3);
    const keyHouseSet = new Set();
    const domainMap = new Map();
    const dashaLabels = new Set();

    for (const m of slice) {
      m.doubleTransitKeyHouses.forEach(h => keyHouseSet.add(h));
      if (m.dasha?.labelHi) dashaLabels.add(m.dasha.labelHi);
      for (const d of m.activatedDomains) {
        if (!domainMap.has(d.domain)) domainMap.set(d.domain, { ...d });
      }
    }

    const keyHouses = Array.from(keyHouseSet).sort((a, b) => a - b);
    const domains = Array.from(domainMap.values());
    const startMonth = slice[0].month;
    const endMonth = slice[2].month;

    const summaryHi = domains.length
      ? `${startMonth} से ${endMonth}: गुरु-शनि द्वि-गोचर से भाव [${keyHouses.join(', ') || slice[0].doubleTransitAllHouses.join(', ')}] सक्रिय — ${domains.map(d => d.labelHi).join(', ')} के लिए महत्वपूर्ण समय।`
      : `${startMonth} से ${endMonth}: सामान्य गोचर काल; दशा (${Array.from(dashaLabels).join(' / ')}) के अनुसार नियमित प्रयास जारी रखें।`;

    quarters.push({
      quarter: `Q${q + 1}`,
      period: `${startMonth} .. ${endMonth}`,
      dashas: Array.from(dashaLabels),
      doubleTransitKeyHouses: keyHouses,
      activatedDomains: domains,
      summaryHi
    });
  }

  return {
    startDate: String(startDateStr).slice(0, 10),
    lagnaSignNum: lagnaSign,
    lagnaSignHi: SIGN_NAMES_HI[lagnaSign],
    moonSignNum: moonSign,
    moonSignHi: moonSign ? SIGN_NAMES_HI[moonSign] : null,
    monthsCount: monthlyTimeline.length,
    quartersCount: quarters.length,
    quarters,
    monthlyTimeline
  };
}

/**
 * 2A. Prashna Lagna Evaluator
 */
function evaluatePrashna(lagnaSignNum, moonSignNum, queryCategory = 'general') {
  if (!lagnaSignNum || lagnaSignNum < 1 || lagnaSignNum > 12) {
    throw new Error('lagnaSignNum must be between 1 and 12.');
  }
  if (!moonSignNum || moonSignNum < 1 || moonSignNum > 12) {
    throw new Error('moonSignNum must be between 1 and 12.');
  }

  const catMap = {
    career: { house: 10, labelHi: 'करियर / नौकरी / व्यवसाय' },
    marriage: { house: 7, labelHi: 'विवाह / संबंध' },
    wealth: { house: 11, labelHi: 'धन / आय / लाभ' },
    property: { house: 4, labelHi: 'भूमि / भवन / वाहन' },
    children: { house: 5, labelHi: 'संतान / शिक्षा' },
    health: { house: 6, labelHi: 'स्वास्थ्य / रोग निवारण' },
    travel: { house: 9, labelHi: 'यात्रा / विदेश' },
    general: { house: 1, labelHi: 'सामान्य प्रश्न' }
  };

  const cat = catMap[queryCategory] || catMap.general;
  const moonHouse = relHouse(lagnaSignNum, moonSignNum);
  const lagnaLord = SIGN_LORDS[lagnaSignNum];
  const karyaSign = ((lagnaSignNum - 1 + (cat.house - 1)) % 12) + 1;
  const karyaLord = SIGN_LORDS[karyaSign];

  // Rashi modality (Chara, Sthira, Dwiswabhava)
  const mod = lagnaSignNum % 3;
  const modalityHi = mod === 1
    ? 'चर लग्न (शीघ्र परिवर्तन/गति)'
    : mod === 2
      ? 'स्थिर लग्न (स्थायित्व/धीमी प्रगति)'
      : 'द्विस्वभाव लग्न (मिश्रित/दो चरणों में फल)';

  let score = 50;
  const notesHi = [];

  // Moon house evaluation
  if ([1, 4, 5, 7, 9, 10, 11].includes(moonHouse)) {
    score += 25;
    notesHi.push(`प्रश्न चन्द्रमा ${moonHouse}वें (शुभ केन्द्र/त्रिकोण/लाभ) भाव में स्थित है, जो कार्य सिद्धि का संकेत देता है।`);
  } else if ([3, 2].includes(moonHouse)) {
    score += 10;
    notesHi.push(`प्रश्न चन्द्रमा ${moonHouse}वें भाव में है — निरंतर प्रयास और संवाद से सफलता मिलेगी।`);
  } else {
    score -= 20;
    notesHi.push(`प्रश्न चन्द्रमा ${moonHouse}वें (दुःस्थान) भाव में होने से कार्य में विलंब या अवरोध संभव है।`);
  }

  // Moon sign dignity
  if (moonSignNum === 2) {
    score += 15;
    notesHi.push('चन्द्रमा अपनी उच्च राशि (वृषभ) में पूर्ण बली है।');
  } else if (moonSignNum === 4) {
    score += 12;
    notesHi.push('चन्द्रमा स्वराशि (कर्क) में शुभ फलदायी है।');
  } else if (moonSignNum === 8) {
    score -= 15;
    notesHi.push('चन्द्रमा नीच राशि (वृश्चिक) में होने से मानसिक चिंता या बाधा रहेगी।');
  }

  // Lagnesh & Karyesh relation
  const sameLord = lagnaLord === karyaLord;
  const mutualFriends =
    sameLord ||
    (PLANET_FRIENDS[lagnaLord]?.includes(karyaLord) && PLANET_FRIENDS[karyaLord]?.includes(lagnaLord));
  const oneWayFriend =
    PLANET_FRIENDS[lagnaLord]?.includes(karyaLord) || PLANET_FRIENDS[karyaLord]?.includes(lagnaLord);

  if (sameLord) {
    score += 15;
    notesHi.push(`लग्नेश और कार्येश दोनों ${PLANET_HI[lagnaLord]} हैं — प्रबल कार्यसिद्धि योग।`);
  } else if (mutualFriends) {
    score += 12;
    notesHi.push(`लग्नेश (${PLANET_HI[lagnaLord]}) और कार्येश (${PLANET_HI[karyaLord]}) परस्पर मित्र हैं।`);
  } else if (oneWayFriend) {
    score += 5;
    notesHi.push(`लग्नेश (${PLANET_HI[lagnaLord]}) और कार्येश (${PLANET_HI[karyaLord]}) में सामान्य मित्रता है।`);
  } else {
    score -= 5;
    notesHi.push(`लग्नेश (${PLANET_HI[lagnaLord]}) और कार्येश (${PLANET_HI[karyaLord]}) में तात्कालिक तालमेल की कमी है।`);
  }

  let verdictHi = 'मिश्रित / प्रयास से सफलता';
  if (score >= 70) verdictHi = 'शुभ / कार्य सिद्धि योग';
  else if (score < 45) verdictHi = 'विलंब / बाधा युक्त (सावधानी आवश्यक)';

  return {
    queryCategory,
    categoryLabelHi: cat.labelHi,
    prashnaLagna: { signNum: lagnaSignNum, signHi: SIGN_NAMES_HI[lagnaSignNum], lord: lagnaLord, lordHi: PLANET_HI[lagnaLord], modalityHi },
    prashnaMoon: { signNum: moonSignNum, signHi: SIGN_NAMES_HI[moonSignNum], houseFromLagna: moonHouse },
    karyaHouse: cat.house,
    karyaSignHi: SIGN_NAMES_HI[karyaSign],
    karyaLordHi: PLANET_HI[karyaLord],
    score: Math.max(0, Math.min(100, score)),
    verdictHi,
    notesHi
  };
}

/**
 * 2B. Tajika Varshaphal (Muntha, Varsha-Lagna, Varshesha) + Prashna Summary
 */
function computeVarshaphalAndPrashna(chart, targetYear, prashnaOptions = null) {
  if (!chart?.lagna?.signNum) {
    throw new Error('Invalid chart: chart.lagna.signNum is required.');
  }

  const birthDateStr = chart.meta?.birthDate || chart.birthData?.birthDate || null;
  let birthYear = chart.birthYear || null;
  if (!birthYear && birthDateStr) {
    birthYear = parseInt(String(birthDateStr).slice(0, 4), 10);
  }
  if (!Number.isFinite(birthYear)) {
    throw new Error('Cannot determine birthYear from chart.meta.birthDate or chart.birthYear.');
  }

  const birthYearOffset = targetYear - birthYear;
  const lagnaSignNum = chart.lagna.signNum;
  const lagnaLon = Number.isFinite(chart.lagna.longitudeDeg)
    ? chart.lagna.longitudeDeg
    : (lagnaSignNum - 1) * 30 + 15;

  // Tajika Muntha: advances 1 sign per completed year
  const munthaOffset = ((birthYearOffset % 12) + 12) % 12;
  const munthaSignNum = ((lagnaSignNum - 1 + munthaOffset) % 12) + 1;
  const munthaLord = SIGN_LORDS[munthaSignNum];

  // Approximate Solar Return Varsha-Lagna (Dhruvanka ~93.83 deg/year)
  const varshaLagnaLon = ((lagnaLon + birthYearOffset * 93.8304) % 360 + 360) % 360;
  const varshaLagnaSignNum = Math.floor(varshaLagnaLon / 30) + 1;
  const varshaLagnaLord = SIGN_LORDS[varshaLagnaSignNum];

  // Muntha house in Varsha Kundli
  const munthaHouseInVarsha = relHouse(varshaLagnaSignNum, munthaSignNum);
  const munthaHouseInNatal = munthaOffset + 1;

  // Dina-Pati (Weekday lord of approximate solar return date in targetYear)
  let dinaPati = 'Su';
  let returnWeekdayHi = 'रविवार';
  if (birthDateStr) {
    const mmdd = String(birthDateStr).slice(5, 10);
    const retDate = new Date(`${targetYear}-${mmdd}T12:00:00Z`);
    if (!Number.isNaN(retDate.getTime())) {
      const wd = retDate.getUTCDay();
      dinaPati = WEEKDAY_LORDS[wd];
      returnWeekdayHi = WEEKDAY_HI[wd];
    }
  }

  // Varshesha selection from Pancha-Vargiya candidates (Varsha Lagnesh, Munthesh, Janma Lagnesh, Dinapati)
  const janmaLagnesh = SIGN_LORDS[lagnaSignNum];
  const candidates = [varshaLagnaLord, munthaLord, janmaLagnesh, dinaPati];
  const freq = {};
  for (const c of candidates) freq[c] = (freq[c] || 0) + 1;
  let varshesha = varshaLagnaLord;
  let maxScore = -1;
  for (const c of candidates) {
    const bonus = (c === varshaLagnaLord ? 1.5 : 0) + (c === munthaLord ? 1.2 : 0) + (c === dinaPati ? 1.0 : 0);
    const sc = freq[c] + bonus;
    if (sc > maxScore) {
      maxScore = sc;
      varshesha = c;
    }
  }

  const auspiciousMunthaHouses = [1, 2, 3, 5, 9, 10, 11];
  const munthaShubh = auspiciousMunthaHouses.includes(munthaHouseInVarsha);
  const munthaVerdictHi = munthaShubh
    ? `मुंथा वर्ष कुंडली के शुभ भाव (${munthaHouseInVarsha}वें) में है — उन्नति, सम्मान और नए अवसरों का वर्ष।`
    : `मुंथा वर्ष कुंडली के ${munthaHouseInVarsha}वें भाव में है — धैर्य, स्वास्थ्य और खर्चों पर नियंत्रण आवश्यक।`;

  const prashnaInput = prashnaOptions || {
    lagnaSignNum: varshaLagnaSignNum,
    moonSignNum: chart.planets?.Mo?.signNum || varshaLagnaSignNum,
    queryCategory: 'general'
  };
  const prashnaSummary = evaluatePrashna(
    prashnaInput.lagnaSignNum,
    prashnaInput.moonSignNum,
    prashnaInput.queryCategory
  );

  return {
    targetYear,
    birthYear,
    birthYearOffset,
    varshaphal: {
      munthaSignNum,
      munthaSignHi: SIGN_NAMES_HI[munthaSignNum],
      munthaLord,
      munthaLordHi: PLANET_HI[munthaLord],
      munthaHouseInNatal,
      munthaHouseInVarsha,
      varshaLagnaSignNum,
      varshaLagnaSignHi: SIGN_NAMES_HI[varshaLagnaSignNum],
      varshaLagnaLord,
      varshaLagnaLordHi: PLANET_HI[varshaLagnaLord],
      returnWeekdayHi,
      dinaPati,
      dinaPatiHi: PLANET_HI[dinaPati],
      varshesha,
      varsheshaHi: PLANET_HI[varshesha],
      munthaShubh,
      munthaVerdictHi,
      summaryHi: `वर्ष ${targetYear} (आयु ${birthYearOffset} वर्ष): मुंथा ${SIGN_NAMES_HI[munthaSignNum]} (भाव ${munthaHouseInVarsha}), वर्ष-लग्न ${SIGN_NAMES_HI[varshaLagnaSignNum]}, वर्षेश ${PLANET_HI[varshesha]}। ${munthaVerdictHi}`
    },
    prashna: prashnaSummary
  };
}

module.exports = {
  compute3YearTimingRadar,
  computeVarshaphalAndPrashna,
  evaluatePrashna,
  getJupiterTransit,
  getSaturnTransit
};

  };
  _factories["./birthdata-xml"] = function (require, module, exports) {
'use strict';

/**
 * BirthData XML (.xml) Import & Export Module
 * Supports standard Vedic BirthData XML files (Parashara's Light compatible):
 *   - BirthDate: Julian Day (UT)
 *   - Longitude: East-negative decimal degrees (e.g. -80.75 = 80.75° E)
 *   - Latitude : North-positive decimal degrees (e.g.  25.80 = 25.80° N)
 *   - TimeZone : East-negative hours from UTC (e.g. -5.5 = UTC+05:30 IST)
 *   - DST      : Daylight saving hours (usually 0.0)
 *   - Gender   : 0 = male, 1 = female
 */

function decodeXml(str) {
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, '&')
    .trim();
}

function encodeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getTag(xml, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = re.exec(xml);
  return m ? decodeXml(m[1]) : '';
}

function jdToGregorianParts(jd) {
  const Z = Math.floor(jd + 0.5);
  const F = (jd + 0.5) - Z;
  let A = Z;
  if (Z >= 2299161) {
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    A = Z + 1 + alpha - Math.floor(alpha / 4);
  }
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);
  const dayFull = B - D - Math.floor(30.6001 * E) + F;
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;
  let day = Math.floor(dayFull);
  let totalSec = Math.round((dayFull - day) * 86400);
  if (totalSec >= 86400) {
    totalSec -= 86400;
    const dObj = new Date(Date.UTC(year, month - 1, day + 1));
    return {
      year: dObj.getUTCFullYear(),
      month: dObj.getUTCMonth() + 1,
      day: dObj.getUTCDate(),
      hh: Math.floor(totalSec / 3600),
      mm: Math.floor((totalSec % 3600) / 60),
      ss: totalSec % 60
    };
  }
  return {
    year,
    month,
    day,
    hh: Math.floor(totalSec / 3600),
    mm: Math.floor((totalSec % 3600) / 60),
    ss: totalSec % 60
  };
}

function gregorianUtcToJd(year, month, day, hourDecimal) {
  let y = year;
  let m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + (hourDecimal / 24.0) + B - 1524.5;
}

function offsetHoursToTimezone(offsetHours, country) {
  const rounded = Math.round(offsetHours * 60);
  if (rounded === 330 && (!country || /india/i.test(country))) return 'Asia/Kolkata';
  if (rounded === 345) return 'Asia/Kathmandu';
  if (rounded === 360 && /bangladesh/i.test(country || '')) return 'Asia/Dhaka';
  if (rounded === 300 && /pakistan/i.test(country || '')) return 'Asia/Karachi';
  if (rounded === 0) return 'UTC';
  const sign = rounded >= 0 ? '+' : '-';
  const abs = Math.abs(rounded);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${sign}${hh}:${mm}`;
}

function pad2(n) { return String(n).padStart(2, '0'); }

/**
 * Parse a BirthData XML file string into Astro Ankit Jyotish client + birth payload.
 */
function parseBirthDataXml(xmlText, fallbackFileName = '') {
  const raw = String(xmlText || '');
  if (!/<BirthData[\s>]/i.test(raw) || !/<BirthInfo[\s>]/i.test(raw)) {
    throw new Error('यह मान्य BirthData XML कुंडली फ़ाइल नहीं है।');
  }

  const birthInfoMatch = /<BirthInfo[\s>][\s\S]*?<\/BirthInfo>/i.exec(raw);
  const bi = birthInfoMatch ? birthInfoMatch[0] : raw;
  const familyMatch = /<FamilyInfo[\s>][\s\S]*?<\/FamilyInfo>/i.exec(raw);
  const fi = familyMatch ? familyMatch[0] : '';

  const firstName = getTag(bi, 'FirstName');
  const lastName = getTag(bi, 'LastName');
  const fallbackName = String(fallbackFileName || '').replace(/\.xml$/i, '').trim();
  const displayName = [firstName, lastName].filter(Boolean).join(' ').trim() || fallbackName || 'अनाम जातक';

  const genderRaw = getTag(bi, 'Gender');
  let gender = null;
  if (genderRaw === '0' || /^m/i.test(genderRaw)) gender = 'male';
  else if (genderRaw === '1' || /^f/i.test(genderRaw)) gender = 'female';

  const jdUt = parseFloat(getTag(bi, 'BirthDate'));
  if (!Number.isFinite(jdUt) || jdUt < 1000000) {
    throw new Error('XML फ़ाइल में मान्य BirthDate (Julian Day) नहीं मिला।');
  }

  // PL XML stores TimeZone and Longitude as East-negative (e.g., IST = -5.5, India lon = -80.75)
  const xmlTz = parseFloat(getTag(bi, 'TimeZone'));
  const xmlDst = parseFloat(getTag(bi, 'DST')) || 0;
  const tzOffsetHours = Number.isFinite(xmlTz) ? (-xmlTz + xmlDst) : 5.5;

  // Parashara's Light XML stores BirthDate directly as Local Time Julian Day
  const dt = jdToGregorianParts(jdUt);
  const birthDate = `${dt.year}-${pad2(dt.month)}-${pad2(dt.day)}`;
  const birthTime = `${pad2(dt.hh)}:${pad2(dt.mm)}:${pad2(dt.ss)}`;

  const xmlLat = parseFloat(getTag(bi, 'Latitude'));
  const xmlLon = parseFloat(getTag(bi, 'Longitude'));
  const latitude = Number.isFinite(xmlLat) ? xmlLat : null;
  const longitude = Number.isFinite(xmlLon) ? -xmlLon : null; // flip East-negative -> East-positive

  const city = getTag(bi, 'City');
  const state = getTag(bi, 'State');
  const country = getTag(bi, 'Country');
  const placeName = [city, state, country].filter(Boolean).join(', ') || 'India';
  const countryCode = /india/i.test(country) || !country ? 'IN' : country.slice(0, 2).toUpperCase();
  const timezone = offsetHoursToTimezone(tzOffsetHours, country);

  const detailedNotes = getTag(raw, 'DetailedNotes');
  const phone = getTag(fi, 'Phone');
  const email = getTag(fi, 'Email');
  const tagsRaw = getTag(fi, 'Tags');
  const tags = tagsRaw ? tagsRaw.split(',').map(x => x.trim()).filter(Boolean) : ['XML Import'];

  const extraLines = [];
  if (detailedNotes) extraLines.push(detailedNotes);
  const father = getTag(fi, 'Father');
  const mother = getTag(fi, 'Mother');
  const grandFather = getTag(fi, 'GrandFather');
  const gotra = getTag(fi, 'Gotra');
  const caste = getTag(fi, 'Caste');
  const addr = [getTag(fi, 'Address1'), getTag(fi, 'Address2'), getTag(fi, 'Address3')].filter(Boolean).join(', ');
  if (father) extraLines.push(`पिता: ${father}`);
  if (mother) extraLines.push(`माता: ${mother}`);
  if (grandFather) extraLines.push(`दादा: ${grandFather}`);
  if (gotra) extraLines.push(`गोत्र: ${gotra}`);
  if (caste) extraLines.push(`जाति: ${caste}`);
  if (addr) extraLines.push(`पता: ${addr}`);

  return {
    displayName,
    gender,
    phone,
    email,
    tags,
    notes: extraLines.join('\n'),
    birthDate,
    birthTime,
    placeName,
    countryCode,
    latitude,
    longitude,
    timezone,
    timeAccuracy: 'exact',
    sourceNote: fallbackFileName ? `XML Import: ${fallbackFileName}` : 'XML Import'
  };
}

/**
 * Build a Parashara's Light compatible BirthData XML (.xml) string from a chart record.
 */
function buildBirthDataXml(record, chart, localDateTimeToUtcFn) {
  const fullName = String(record.display_name || 'Kundli').trim();
  const nameParts = fullName.split(/\s+/);
  let firstName = fullName;
  let lastName = '';
  if (nameParts.length >= 2) {
    lastName = nameParts[nameParts.length - 1];
    firstName = nameParts.slice(0, -1).join(' ');
  }

  const genderCode = record.gender === 'female' ? 1 : 0;

  // Compute Local Time Julian Day (Parashara's Light XML standard) & timezone offset
  let tzOffsetHours = 5.5;
  const bDate = String(record.birth_date || '2000-01-01');
  const bTime = String(record.birth_time || '12:00:00');
  const tzStr = String(record.timezone || chart?.meta?.timezone || 'Asia/Kolkata');
  const [yy, mm, dd] = bDate.split('-').map(Number);
  const [hh, mi, ss] = bTime.split(':').map(Number);
  const localHourDec = (hh || 0) + (mi || 0) / 60 + (ss || 0) / 3600;
  const jdUt = gregorianUtcToJd(yy, mm, dd, localHourDec);

  if (localDateTimeToUtcFn) {
    const utcDt = localDateTimeToUtcFn(bDate, bTime, tzStr);
    const localAsUtcMs = Date.UTC(yy, mm - 1, dd, hh || 0, mi || 0, ss || 0);
    tzOffsetHours = (localAsUtcMs - utcDt.getTime()) / 3600000;
  }

  const lat = Number.isFinite(Number(record.latitude)) ? Number(record.latitude) : 24.6467;
  const lon = Number.isFinite(Number(record.longitude)) ? Number(record.longitude) : 77.3114;

  // East-negative convention for Longitude & TimeZone
  const xmlLon = (-lon).toFixed(7);
  const xmlLat = lat.toFixed(7);
  const xmlTz = (-tzOffsetHours).toFixed(7);

  // Split place_name ("City, State, Country")
  const placeParts = String(record.place_name || '').split(',').map(s => s.trim()).filter(Boolean);
  const city = placeParts[0] || '';
  const state = placeParts.length >= 3 ? placeParts[1] : (placeParts.length === 2 && !/india/i.test(placeParts[1]) ? placeParts[1] : '');
  const country = placeParts.length >= 3 ? placeParts[2] : (placeParts.length === 2 && /india/i.test(placeParts[1]) ? placeParts[1] : (record.country_code === 'IN' || !record.country_code ? 'India' : record.country_code));

  const now = new Date();
  const nowJd = gregorianUtcToJd(
    now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
    now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600
  );

  let tagsStr = '';
  try {
    const arr = Array.isArray(record.tags) ? record.tags : JSON.parse(record.tags_json || '[]');
    tagsStr = arr.join(', ');
  } catch (_) {}

  return [
    '<!DOCTYPE BirthData>',
    '<BirthData>',
    '  <BirthInfo>',
    `    <FirstName>${encodeXml(firstName)}</FirstName>`,
    `    <LastName>${encodeXml(lastName)}</LastName>`,
    '    <Sounds></Sounds>',
    `    <Gender>${genderCode}</Gender>`,
    `    <BirthDate>${jdUt.toFixed(7)}</BirthDate>`,
    `    <Longitude>${xmlLon}</Longitude>`,
    `    <Latitude>${xmlLat}</Latitude>`,
    `    <TimeZone>${xmlTz}</TimeZone>`,
    '    <DST>0.0000000</DST>',
    `    <City>${encodeXml(city)}</City>`,
    `    <State>${encodeXml(state)}</State>`,
    `    <Country>${encodeXml(country)}</Country>`,
    '    <BDLookupMode>S</BDLookupMode>',
    '    <RoddenRating>0</RoddenRating>',
    '  </BirthInfo>',
    '  <Events>',
    '    <Event Id="1"><Name>Today</Name>',
    '      <Description></Description>',
    `      <Date>${nowJd.toFixed(7)}</Date>`,
    `      <Longitude>${xmlLon}</Longitude>`,
    `      <Latitude>${xmlLat}</Latitude>`,
    `      <TimeZone>${xmlTz}</TimeZone>`,
    '      <DST>0.0000000</DST>',
    `      <City>${encodeXml(city)}</City>`,
    `      <State>${encodeXml(state)}</State>`,
    `      <Country>${encodeXml(country)}</Country>`,
    '      <EventLookupMode>D</EventLookupMode>',
    '      <EventClassification></EventClassification>',
    '      <EventNotes></EventNotes>',
    '      <EventRodden>0</EventRodden>',
    '      <IsUsed>0</IsUsed>',
    '    </Event>',
    '  </Events>',
    `  <DetailedNotes>${encodeXml(record.notes || '')}</DetailedNotes>`,
    '  <BirthdataPicklist/>',
    '  <AnimatedPicklist/>',
    '  <MuhurtaPicklist/>',
    '  <FamilyInfo>',
    '    <GrandFather></GrandFather>',
    '    <Father></Father>',
    '    <Mother></Mother>',
    '    <Caste></Caste>',
    '    <Gotra></Gotra>',
    '    <Address1></Address1>',
    '    <Address2></Address2>',
    '    <Address3></Address3>',
    `    <Email>${encodeXml(record.email || '')}</Email>`,
    `    <Phone>${encodeXml(record.phone || '')}</Phone>`,
    `    <Tags>${encodeXml(tagsStr)}</Tags>`,
    '    <Unused1></Unused1>',
    '    <Unused2></Unused2>',
    '    <Unused3></Unused3>',
    '  </FamilyInfo>',
    '  <MuhurtaSessions/>',
    '</BirthData>',
    ''
  ].join('\r\n');
}

module.exports = {
  parseBirthDataXml,
  buildBirthDataXml
};

  };
  _factories["./shabd-kosh-data"] = function (require, module, exports) {
'use strict';

/**
 * Astro Ankit Jyotish — वैदिक ज्योतिष शब्दकोश (Offline Shabd Kosh Data Module)
 * 36 आधारभूत वैदिक ज्योतिष पारिभाषिक शब्द — 5-स्तरीय व्याख्या एवं 12 अनिवार्य क्षेत्रों सहित।
 *
 * ग्रंथ अनुशासन: केवल प्रामाणिक शास्त्रीय ग्रंथों के वास्तविक नाम व विषय-प्रकरण।
 * किसी भी काल्पनिक या अप्रमाणित श्लोक का समावेश नहीं।
 */

(function attachShabdKoshData(global) {
  const REQUIRED_TERM_FIELDS = [
    'id',
    'sanskrit_term',
    'pronunciation',
    'simple_hi',
    'detailed_hi',
    'advanced_hi',
    'classical_refs',
    'guruji_explanation_hi',
    'illustrative_example',
    'real_chart_hook',
    'related_terms',
    'related_sutra_keywords'
  ];

  const EXPLANATION_LEVELS = [
    { id: 'simple', label_hi: 'सरल (आरंभिक)', short_hi: 'सरल' },
    { id: 'student', label_hi: 'विद्यार्थी स्तर', short_hi: 'विद्यार्थी' },
    { id: 'advanced', label_hi: 'गहन फलादेश', short_hi: 'गहन' },
    { id: 'classical', label_hi: 'शास्त्रीय संदर्भ', short_hi: 'शास्त्रीय' },
    { id: 'example', label_hi: 'उदाहरण व कुंडली जांच', short_hi: 'उदाहरण' }
  ];

  const SHABD_KOSH_TERMS = [
    {
      id: 'bhavesh',
      sanskrit_term: 'भावेश',
      pronunciation: 'Bhāveśa (भावेश)',
      simple_hi: 'कुंडली के किसी भी भाव (घर) में जो राशि पड़ती है, उस राशि के स्वामी ग्रह को उस भाव का भावेश कहते हैं।',
      detailed_hi: 'जन्म कुंडली में 12 भाव होते हैं और प्रत्येक भाव में एक राशि स्थित होती है। उस राशि का अधिपति ग्रह ही उस भाव के फलों का मुख्य संवाहक होता है। भावेश जिस भाव में बैठता है, अपने मूल भाव के विषयों को उसी नए भाव से जोड़ देता है। भावेश का बल, अवस्था, युति और दृष्टि यह तय करते हैं कि उस भाव का फल सहज मिलेगा या संघर्ष के बाद।',
      advanced_hi: 'भावेश का मूल्यांकन केवल लग्न कुंडली से अधूरा रहता है; उसकी स्थिति नवमांश (D9) और संबंधित वर्ग कुंडली (जैसे दशमेश के लिए D10, पंचमेश के लिए D7) में भी देखनी चाहिए। यदि भावेश केंद्र या त्रिकोण में स्वराशि/उच्च हो और शुभ ग्रहों से दृष्ट हो तो भाव की वृद्धि होती है। इसके विपरीत, भावेश यदि त्रिक भाव (6, 8, 12) में निर्बल, अस्त या पापकर्तरी में हो तो भावफल में विलंब या क्षति होती है। भाव-चलित में भावेश का संधि पर होना फल की स्थिरता कम करता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — भावाध्याय एवं भावेश फलाध्याय',
        'फलदीपिका (मंत्रेश्वर) — भावफलाध्याय',
        'सारावली (कल्याणवर्मा) — भावफल प्रकरण'
      ],
      guruji_explanation_hi: 'परामर्श की मेज़ पर सबसे पहला नियम यही है: भाव को उसका मालिक (भावेश) चलाता है। घर कितना भी सुंदर हो, यदि घर का स्वामी कमज़ोर या गलत संगत में है तो सुख पूरा नहीं मिलता। इसलिए प्रश्न सुनते ही पहले संबंधित भावेश की स्थिति, नवांश बल और दशा देखें।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि मेष लग्न की कुंडली में दशम भाव में मकर राशि है, तो मकर के स्वामी शनि दशमेश (दशम भावेश) होंगे। यदि यही शनि एकादश भाव (कुंभ) में स्वराशि होकर बैठें, तो कर्म (10वाँ) सीधे लाभ (11वाँ) से जुड़कर स्थिर आय देता है।',
      real_chart_hook: 'सक्रिय कुंडली में लग्न, द्वितीय, पंचम, सप्तम, नवम और दशम भावों की राशि संख्या देखें और उनके स्वामी ग्रह किस भाव, राशि व नवांश में स्थित हैं, इसका मिलान करें।',
      related_terms: ['karaka', 'kendra', 'trikona', 'bhavabala'],
      related_sutra_keywords: ['भावेश', 'लग्नेश', 'दशमेश', 'सप्तमेश', 'bhava lord', 'house lord']
    },
    {
      id: 'karaka',
      sanskrit_term: 'कारक',
      pronunciation: 'Kāraka (कारक)',
      simple_hi: 'किसी विशेष जीवन-विषय या रिश्ते का प्राकृतिक प्रतिनिधित्व करने वाले ग्रह को कारक कहते हैं, जैसे गुरु धन व संतान के कारक हैं।',
      detailed_hi: 'वैदिक ज्योतिष में कारक तीन प्रमुख रूपों में प्रयुक्त होते हैं: नैसर्गिक कारक (सूर्य-पिता/आत्मा, चंद्र-माता/मन, मंगल-भाई/पराक्रम, बुध-बुद्धि/व्यापार, गुरु-ज्ञान/संतान/धन, शुक्र-विवाह/भोग, शनि-आयु/कर्म), स्थिर कारक (जैमिनी पद्धति) और चर कारक (अंशों के आधार पर आत्मकारक आदि)। किसी भाव का फल केवल भावेश से नहीं, बल्कि भाव, भावेश और कारक—इन तीनों के समन्वय से देखा जाता है।',
      advanced_hi: '‘कारको भाव नाशाय’ का सिद्धांत तभी लागू होता है जब कारक ग्रह अपने ही भाव में बिना शुभ दृष्टि या स्वराशि बल के अकेला स्थित हो और भाव की जीव-विषयक (living) संज्ञा प्रभावित हो। यदि कारक स्वराशि, उच्च या शुभ दृष्ट हो तो यह दोष शांत हो जाता है। फलादेश में भावेश घटना की परिस्थिति बनाता है और कारक उस घटना से मिलने वाला आंतरिक संतोष व गुणवत्ता तय करता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — कारकाध्याय एवं ग्रहगुणस्वरूप अध्याय',
        'फलदीपिका (मंत्रेश्वर) — ग्रहकारकत्व प्रकरण',
        'उत्तर कालामृत (कालिदास) — ग्रहकारकत्व खंड'
      ],
      guruji_explanation_hi: 'भावेश मकान का मालिक है और कारक उस विषय की आत्मा। मान लीजिए सप्तमेश बहुत अच्छा है पर शुक्र (विवाह कारक) पीड़ित है, तो विवाह तो हो जाएगा लेकिन दांपत्य में वह मिठास या सहजता कम रह सकती है। हमेशा भाव + भावेश + कारक की त्रिवेणी एक साथ पढ़ें।',
      illustrative_example: 'उदाहरण (Illustrative Example): संतान विचार के लिए पंचम भाव, पंचमेश और संतान के नैसर्गिक कारक गुरु—तीनों की जांच की जाती है। यदि पंचमेश बली हो और गुरु भी केंद्र में शुभ हो, तो संतान सुख और संतान की उन्नति स्पष्ट रहती है।',
      real_chart_hook: 'सक्रिय कुंडली में सूर्य (पिता/तेज), चंद्र (मन/माता), मंगल (ऊर्जा/भूमि), बुध (व्यापार/वाणी), गुरु (ज्ञान/धन/संतान), शुक्र (विवाह/सुख) और शनि (आयु/कर्म) के भाव व बल की जांच करें।',
      related_terms: ['bhavesh', 'atmakaraka', 'karakamsha', 'bhavabala'],
      related_sutra_keywords: ['कारक', 'नैसर्गिक कारक', 'भाव कारक', 'karaka', 'significator']
    },
    {
      id: 'drishti',
      sanskrit_term: 'दृष्टि',
      pronunciation: 'Dṛṣṭi (दृष्टि)',
      simple_hi: 'ग्रह जिस भाव में बैठता है, वहाँ से अन्य निश्चित भावों और ग्रहों पर अपना प्रभाव डालता है; इसी प्रभाव-किरण को दृष्टि कहते हैं।',
      detailed_hi: 'पाराशरी पद्धति में सभी सात मुख्य ग्रह (सूर्य से शनि) अपने स्थान से सातवें भाव पर पूर्ण दृष्टि रखते हैं। इसके अतिरिक्त तीन ग्रहों को विशेष पूर्ण दृष्टियाँ प्राप्त हैं: मंगल (4थे व 8वें भाव पर), गुरु (5वें व 9वें भाव पर) और शनि (3रे व 10वें भाव पर)। राहु-केतु पर परंपरागत रूप से 5वीं, 7वीं और 9वीं दृष्टि का प्रयोग अनेक ज्योतिषी करते हैं। जैमिनी पद्धति में राशि दृष्टि का स्वतंत्र नियम चलता है।',
      advanced_hi: 'पाराशर ने केवल राशि-आधारित दृष्टि नहीं, बल्कि स्पष्ट दृष्टि बल (स्फुट दृष्टि — 0 से 60 विरूप) भी बताया है, जिसका उपयोग षड्बल के दृग्बल में होता है। नैसर्गिक शुभ ग्रह (विशेषकर गुरु) की दृष्टि भाव की रक्षा और विस्तार करती है, जबकि नैसर्गिक पाप ग्रह की दृष्टि उस भाव में दबाव, विलंब या संघर्ष बढ़ाती है—परंतु यदि पाप ग्रह स्वयं योगकारक हो तो उसकी दृष्टि भी कर्मफल देती है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — ग्रहदृष्टि कथनाध्याय एवं राशिदृष्टि अध्याय',
        'फलदीपिका (मंत्रेश्वर) — ग्रहबल व दृष्टि प्रकरण',
        'जैमिनी सूत्र — प्रथम अध्याय (राशि दृष्टि)'
      ],
      guruji_explanation_hi: 'ग्रह जहाँ बैठता है वहाँ तो असर करता ही है, पर जहाँ देखता है वहाँ उसकी इच्छा और ऊर्जा पहुँचती है। गुरु की दृष्टि को अमृत समान माना गया है—जहाँ गुरु देखते हैं वहाँ संकट के बीच भी रास्ता निकल आता है। शनि की दृष्टि धैर्य और परीक्षा माँगती है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि गुरु लग्न (प्रथम भाव) में स्थित हैं, तो वे अपनी 5वीं दृष्टि से पंचम भाव (विद्या/संतान), 7वीं दृष्टि से सप्तम भाव (विवाह/साझेदारी) और 9वीं दृष्टि से नवम भाव (भाग्य/धर्म) को शुभ प्रभाव देंगे।',
      real_chart_hook: 'सक्रिय कुंडली में गुरु (5,7,9), शनि (3,7,10) और मंगल (4,7,8) की विशेष दृष्टियाँ किन भावों व ग्रहों पर पड़ रही हैं, इसे ग्रह तालिका से देखें।',
      related_terms: ['yuti', 'rajayoga', 'shadbala', 'bhavesh'],
      related_sutra_keywords: ['दृष्टि', 'विशेष दृष्टि', 'गुरु दृष्टि', 'शनि दृष्टि', 'drishti', 'aspect']
    },
    {
      id: 'yuti',
      sanskrit_term: 'युति',
      pronunciation: 'Yuti (युति)',
      simple_hi: 'जब दो या दो से अधिक ग्रह कुंडली की एक ही राशि और एक ही भाव में साथ बैठते हैं, तो उनके मेल को युति कहते हैं।',
      detailed_hi: 'युति में दोनों ग्रहों के नैसर्गिक गुण, तात्कालिक मित्रता और भावेशत्व आपस में घुल-मिल जाते हैं। यदि दोनों ग्रहों के बीच अंशों (डिग्री) का अंतर कम हो (जैसे 0° से 8° के भीतर), तो युति का प्रभाव अत्यंत प्रबल और स्पष्ट होता है। अधिक दूरी (जैसे 20° से ऊपर) होने पर युति का वेग अपेक्षाकृत हल्का पड़ जाता है।',
      advanced_hi: 'ग्रह-युति के सूक्ष्म फलादेश में यह देखना अनिवार्य है कि दोनों ग्रहों में से कौन अंशों में अधिक बली है, क्या दोनों एक ही नक्षत्र चरण में हैं, और क्या इनमें ग्रह-युद्ध (1° से कम अंतर, सूर्य-चंद्र-राहु-केतु को छोड़कर) या अस्त स्थिति तो नहीं बन रही। केंद्रेश और त्रिकोणेश की युति राजयोग बनाती है, जबकि पाप ग्रहों के साथ चंद्र या लग्नेश की युति मानसिक व स्वास्थ्य स्तर पर संवेदनशीलता बढ़ाती है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — द्विग्रह एवं बहुग्रह योग प्रकरण',
        'सारावली (कल्याणवर्मा) — द्विग्रह योग अध्याय',
        'फलदीपिका (मंत्रेश्वर) — ग्रहयोग प्रकरण'
      ],
      guruji_explanation_hi: 'युति का अर्थ है एक ही कमरे में दो लोगों का साथ रहना। यदि दोनों मित्र हैं तो घर खिल उठेगा; यदि शत्रु हैं या स्वभाव विपरीत है तो आपस में खींचतान चलेगी। युति देखते समय हमेशा दोनों ग्रहों की डिग्री का अंतर ज़रूर जांचें।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली के दशम भाव में सूर्य (12°) और बुध (15°) साथ हों, तो केवल 3° के अंतर से स्पष्ट बुधादित्य युति बनती है, जो प्रशासनिक बुद्धि और अभिव्यक्ति कौशल बढ़ाती है।',
      real_chart_hook: 'सक्रिय कुंडली में जिन भावों में 2 या अधिक ग्रह एक साथ हैं, उनकी सूची और उनके अंशों (डिग्री) के अंतर की जांच करें।',
      related_terms: ['drishti', 'asta', 'rajayoga', 'grahan_yoga'],
      related_sutra_keywords: ['युति', 'संयोग', 'द्विग्रह योग', 'yuti', 'conjunction']
    },
    {
      id: 'uchcha',
      sanskrit_term: 'उच्च',
      pronunciation: 'Ucca (उच्च)',
      simple_hi: 'प्रत्येक ग्रह की एक विशिष्ट राशि होती है जहाँ वह सर्वाधिक प्रसन्न, समर्थ और श्रेष्ठ फल देने की स्थिति में होता है; इसे उच्च राशि कहते हैं।',
      detailed_hi: 'सप्तग्रहों की उच्च राशियाँ और परमोच्च अंश निश्चित हैं: सूर्य मेष (10°), चंद्र वृषभ (3°), मंगल मकर (28°), बुध कन्या (15°), गुरु कर्क (5°), शुक्र मीन (27°) और शनि तुला (20°)। उच्च का ग्रह अपने नैसर्गिक गुणों और अपने भावेशत्व के फलों को विस्तार व गौरव के साथ प्रदान करता है।',
      advanced_hi: 'केवल राशि में उच्च होना पर्याप्त नहीं है; यदि उच्च का ग्रह नवमांश (D9) में अपनी नीच राशि में चला जाए तो उसके शुभ फल में बड़ी कमी आती है (उच्च-नीच नवांश)। इसके विपरीत उच्च ग्रह यदि वक्री न हो, अस्त न हो और शुभ भाव (केंद्र/त्रिकोण) में हो तो प्रबल राजयोग व पंचमहापुरुष योग तक निर्मित करता है। त्रिक भाव में उच्च ग्रह कभी-कभी विपरीत या संघर्षपूर्ण परिणाम भी दे सकता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — ग्रहगुणस्वरूप अध्याय',
        'बृहज्जातक (वराहमिहिर) — राशिशील एवं ग्रहबल अध्याय',
        'फलदीपिका (मंत्रेश्वर) — ग्रहबल प्रकरण'
      ],
      guruji_explanation_hi: 'उच्च का ग्रह उस अतिथि जैसा है जो अपने सबसे प्रिय स्थान पर बैठा हो—उसका आत्मविश्वास और देने की क्षमता दोनों चरम पर होती हैं। फिर भी केवल उच्च देखकर आँख मूंदकर शुभ मत कहें; नवांश और भाव का शुभ-अशुभत्व ज़रूर मिलाएँ।',
      illustrative_example: 'उदाहरण (Illustrative Example): कर्क राशि में स्थित गुरु उच्च के होते हैं। यदि वे लग्न या पंचम भाव में कर्क राशि में हों और अस्त न हों, तो जातक को उत्तम ज्ञान, नैतिकता और सम्मान दिलाते हैं।',
      real_chart_hook: 'सक्रिय कुंडली की ग्रह तालिका में देखें कि कोई ग्रह अपनी उच्च राशि (सूर्य-मेष, चंद्र-वृषभ, मंगल-मकर, बुध-कन्या, गुरु-कर्क, शुक्र-मीन, शनि-तुला) में स्थित है या नहीं।',
      related_terms: ['neecha', 'neechabhanga', 'shadbala', 'vargottama'],
      related_sutra_keywords: ['उच्च', 'परमोच्च', 'उच्चस्थ', 'exalted', 'uchcha']
    },
    {
      id: 'neecha',
      sanskrit_term: 'नीच',
      pronunciation: 'Nīca (नीच)',
      simple_hi: 'उच्च राशि से ठीक सातवीं राशि ग्रह की नीच राशि कहलाती है, जहाँ ग्रह स्वयं को असहज व बलहीन अनुभव करता है।',
      detailed_hi: 'सप्तग्रहों की नीच राशियाँ और परमनीच अंश हैं: सूर्य तुला (10°), चंद्र वृश्चिक (3°), मंगल कर्क (28°), बुध मीन (15°), गुरु मकर (5°), शुक्र कन्या (27°) और शनि मेष (20°)। नीच ग्रह अपने कारकत्व और भाव-संबंधी विषयों में पहले बाधा, असंतोष या अतिरिक्त परिश्रम कराता है।',
      advanced_hi: 'नीच ग्रह को सीधा ‘खराब’ मान लेना सबसे सामान्य भूल है। पहले नीचभंग के नियम जांचें; फिर नवमांश में उसकी स्थिति देखें (नीच का ग्रह यदि D9 में उच्च का हो तो जीवन के उत्तरार्ध में अद्भुत उत्थान देता है)। इसके अतिरिक्त, त्रिक भाव (3, 6, 8, 12) में नीच पाप ग्रह कभी-कभी शत्रुहंता या विपरीत राजयोग जैसी रक्षा भी देता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — ग्रहगुणस्वरूप एवं नीचभंग प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — नीचभंग राजयोग अध्याय',
        'बृहज्जातक (वराहमिहिर) — ग्रहबल प्रकरण'
      ],
      guruji_explanation_hi: 'नीच ग्रह का मतलब सर्वनाश नहीं होता, बल्कि यह संकेत है कि उस विषय में आपको शुरुआत में संघर्ष और सीख से गुज़रना पड़ेगा। कई सफल व्यक्तियों की कुंडली में नीच ग्रह नीचभंग या उच्च नवांश के सहारे बड़ी ऊँचाई देते हैं।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली में सूर्य तुला राशि में 10° के आसपास हों, तो वे नीच कहलाएँगे। बिना नीचभंग के यह आत्मविश्वास या पिता/अधिकारियों से तालमेल में शुरुआती अड़चन दे सकता है।',
      real_chart_hook: 'सक्रिय कुंडली में जांचें कि कौन-सा ग्रह अपनी नीच राशि में है, फिर तुरंत उसके नवांश (D9) और नीचभंग की शर्तों की पुष्टि करें।',
      related_terms: ['uchcha', 'neechabhanga', 'vargottama', 'shadbala'],
      related_sutra_keywords: ['नीच', 'नीचस्थ', 'परमनीच', 'debilitated', 'neecha']
    },
    {
      id: 'vakri',
      sanskrit_term: 'वक्री',
      pronunciation: 'Vakrī (वक्री)',
      simple_hi: 'पृथ्वी से देखने पर जब कोई ग्रह अपनी सामान्य चाल के विपरीत पीछे की ओर चलता हुआ प्रतीत होता है, तो उसे वक्री ग्रह कहते हैं।',
      detailed_hi: 'सूर्य और चंद्र कभी वक्री नहीं होते, जबकि राहु-केतु सदा वक्री (प्रायः प्रतिगामी) गति में रहते हैं। मंगल, बुध, गुरु, शुक्र और शनि समय-समय पर वक्री होते हैं। वक्री ग्रह का चेष्टा बल (षड्बल का अंग) उच्च हो जाता है, जिससे उसमें फल देने की तीव्रता और आग्रह बढ़ जाता है।',
      advanced_hi: 'शास्त्रीय परंपरा में वक्री ग्रह के विषय में दो महत्वपूर्ण दृष्टिकोण हैं: पहला, वक्री होने से ग्रह का चेष्टा बल बढ़ता है और वह अनपेक्षित, विलंबित या दोहराव वाले परिणाम देता है (जैसे किसी काम का दूसरे प्रयास में सिद्ध होना)। दूसरा, उत्तर कालामृत के मत के अनुसार नीच राशि में वक्री ग्रह उच्चवत् और उच्च राशि में वक्री ग्रह नीचवत् प्रवृत्ति दिखा सकता है—परंतु इसे कुंडली के समग्र बल और दशा परिणाम से प्रमाणित करना चाहिए।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — चेष्टाबल एवं ग्रहगति प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — ग्रहचेष्टा व बल प्रकरण',
        'उत्तर कालामृत (कालिदास) — ग्रहबल एवं वक्री विचार'
      ],
      guruji_explanation_hi: 'वक्री ग्रह ज़िद्दी और अंतर्मुखी होता है—वह काम को सीधे रास्ते से नहीं, बल्कि घुमाकर या दो बार कोशिश करवाकर पूरा करता है। वक्री गुरु या शनि की दशा में व्यक्ति अपने पुराने निर्णयों की समीक्षा करके नई दिशा चुनता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि सप्तमेश वक्री होकर सप्तम भाव को प्रभावित करे, तो विवाह या साझेदारी के प्रस्तावों में पहले अटकाव या पुनर्विचार होता है, और सावधानी के बाद स्थिर संबंध बनता है।',
      real_chart_hook: 'सक्रिय कुंडली की ग्रह तालिका में ‘वक्री (R)’ चिह्नित ग्रहों को देखें और उनके भावेशत्व व चेष्टाबल का अवलोकन करें।',
      related_terms: ['asta', 'shadbala', 'uchcha', 'neecha'],
      related_sutra_keywords: ['वक्री', 'चेष्टाबल', 'प्रतिगामी', 'retrograde', 'vakri']
    },
    {
      id: 'asta',
      sanskrit_term: 'अस्त',
      pronunciation: 'Asta (अस्त / मौढ्य)',
      simple_hi: 'जब कोई ग्रह सूर्य के बहुत निकट आ जाता है और सूर्य के तेज के कारण आकाश में दिखाई देना बंद हो जाता है, तो उसे अस्त ग्रह कहते हैं।',
      detailed_hi: 'सूर्य के साथ एक निश्चित अंशात्मक दूरी के भीतर आने पर ग्रह अस्त (कम्बस्ट) माना जाता है। परंपरागत सूर्य-सिद्धांत/शास्त्रीय सीमाएँ लगभग इस प्रकार हैं: चंद्र 12°, मंगल 17°, बुध 14° (वक्री में 12°), गुरु 11°, शुक्र 10° (वक्री में 8°) और शनि 15°। राहु-केतु अस्त नहीं होते। अस्त होने से ग्रह के बाहरी, भौतिक व प्रत्यक्ष सुखों की अभिव्यक्ति दब जाती है।',
      advanced_hi: 'अस्त ग्रह पूरी तरह मृत नहीं होता, बल्कि उसका बाहरी प्रकटीकरण सूर्य के अधीन चला जाता है। बुध प्रायः सूर्य के निकट रहता है, अतः बुध के अस्त होने का दोष अन्य ग्रहों की तुलना में कम कठोर माना जाता है (विशेषकर जब सूर्य-बुध शुभ भाव में हों)। शुक्र और गुरु के गहन अस्त होने पर विवाह, संतान या भौतिक सुखों के कारकत्व में स्पष्ट कमी या विलंब देखा जाता है; यदि अंश अंतर 1°-2° के भीतर हो तो प्रभाव अधिक संवेदनशील होता है।',
      classical_refs: [
        'सूर्य सिद्धांत — उदयास्त अधिकार',
        'बृहत्पाराशर होराशास्त्र (BPHS) — ग्रह अवस्था प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — ग्रह अवस्था व मौढ्य विचार'
      ],
      guruji_explanation_hi: 'अस्त ग्रह ठीक वैसा है जैसे तेज़ धूप में दीपक जल रहा हो—दीपक बुझा नहीं है, उसकी लौ है, पर उसका प्रकाश अलग से दिखाई नहीं देता। अस्त ग्रह के बाहरी परिणाम दबते हैं, इसलिए उसका रत्न या उपाय सोच-समझकर और भावेशत्व देखकर ही तय करें।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि सूर्य 18° मेष में और शुक्र 21° मेष में हों, तो केवल 3° के अंतर से शुक्र गहन अस्त होंगे; ऐसे में जातक में कला/सौंदर्य की भावना तो होगी, पर दांपत्य या भोग-सुख के प्रकटीकरण में संकोच या बाधा आ सकती है।',
      real_chart_hook: 'सक्रिय कुंडली में सूर्य के साथ स्थित या समीपस्थ ग्रहों का सूर्य से अंशात्मक अंतर जांचें और अस्त स्थिति की पुष्टि करें।',
      related_terms: ['yuti', 'vakri', 'shadbala', 'karaka'],
      related_sutra_keywords: ['अस्त', 'मौढ्य', 'सूर्य सान्निध्य', 'combust', 'asta']
    },
    {
      id: 'vargottama',
      sanskrit_term: 'वर्गोत्तम',
      pronunciation: 'Vargottama (वर्गोत्तम)',
      simple_hi: 'जब कोई ग्रह या लग्न जन्म कुंडली (D1) और नवमांश कुंडली (D9) दोनों में एक ही राशि में स्थित हो, तो उसे वर्गोत्तम कहते हैं।',
      detailed_hi: 'प्रत्येक राशि में एक विशिष्ट 3°20′ का नवांश खंड वर्गोत्तम होता है: चर राशियों (मेष, कर्क, तुला, मकर) का पहला नवांश (0°–3°20′), स्थिर राशियों (वृषभ, सिंह, वृश्चिक, कुंभ) का पाँचवाँ नवांश (13°20′–16°40′) और द्विस्वभाव राशियों (मिथुन, कन्या, धनु, मीन) का नौवाँ नवांश (26°40′–30°)। वर्गोत्तम ग्रह को स्वराशि के समकक्ष स्थिरता और शक्ति प्राप्त होती है।',
      advanced_hi: 'वर्गोत्तम स्थिति ग्रह के परिणाम को अत्यंत स्पष्ट और स्थायी बनाती है। यदि शुभ ग्रह वर्गोत्तम हो तो उसकी दशा में दीर्घकालिक उन्नति मिलती है। ध्यान रहे—यदि कोई ग्रह नीच राशि में वर्गोत्तम हो (जैसे मकर में 0°–3°20′ पर गुरु), तो वह नीचता में भी स्थिर हो जाता है; तब उसके फल में नीचभंग और भाव-स्थिति की विशेष सूक्ष्म जांच करनी चाहिए। वर्गोत्तम लग्न व्यक्ति को मजबूत जीवन-आधार और स्पष्ट व्यक्तित्व देता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — षोडशवर्ग एवं वर्गोत्तम प्रकरण',
        'बृहज्जातक (वराहमिहिर) — राशिभेद एवं वर्गोत्तम विचार',
        'फलदीपिका (मंत्रेश्वर) — वर्गबल प्रकरण'
      ],
      guruji_explanation_hi: 'वर्गोत्तम का अर्थ है—बाहर (D1) और भीतर (D9) दोनों जगह एक जैसा। जैसे किसी व्यक्ति की कथनी और करनी एक हो, वैसे ही वर्गोत्तम ग्रह अपने फल में दुविधा नहीं रखता; जो वादा कुंडली करती है, उसे पूरा करने का सामर्थ्य रखता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली में चंद्र वृषभ राशि में 15° पर है, तो वह D1 में भी वृषभ और D9 में भी वृषभ में आएगा। यह वर्गोत्तम चंद्र जातक को स्थिर मन, धैर्य और भावनात्मक संतुलन देता है।',
      real_chart_hook: 'सक्रिय कुंडली में D1 और D9 (नवमांश) की ग्रह राशियों का मिलान करें—जो ग्रह या लग्न दोनों में समान राशि में हों, वे वर्गोत्तम हैं।',
      related_terms: ['navamsha', 'pushkara_navamsha', 'uchcha', 'shadbala'],
      related_sutra_keywords: ['वर्गोत्तम', 'नवांश बल', 'vargottama', 'D1 D9']
    },
    {
      id: 'neechabhanga',
      sanskrit_term: 'नीचभंग',
      pronunciation: 'Nīcabhaṅga (नीचभंग / नीचभंग राजयोग)',
      simple_hi: 'जब कोई नीच का ग्रह कुछ विशेष शास्त्रीय शर्तों के कारण अपनी दुर्बलता से मुक्त होकर बलवान बन जाता है, तो इसे नीचभंग कहते हैं।',
      detailed_hi: 'नीचभंग की प्रमुख शास्त्रीय शर्तें हैं: (1) नीच ग्रह जिस राशि में बैठा है उसका स्वामी लग्न या चंद्र से केंद्र (1, 4, 7, 10) में हो; (2) नीच ग्रह जिस राशि में उच्च का होता है उसका स्वामी लग्न या चंद्र से केंद्र में हो; (3) नीच राशि का स्वामी स्वयं उस नीच ग्रह पर दृष्टि डाले; या (4) नीच ग्रह के साथ उस राशि का उच्च होने वाला ग्रह स्थित हो। जब नीचभंग के साथ ग्रह केंद्र/त्रिकोण या शुभ संबंध में हो, तो यह नीचभंग राजयोग बनता है।',
      advanced_hi: 'नीचभंग का वास्तविक अनुभव जीवन में ‘गिरकर उठने’ जैसा होता है। प्रारंभिक अवस्था में नीच ग्रह की कमी या संघर्ष अवश्य महसूस होता है, परंतु दशा-अंतर्दशा और परिपक्वता के साथ वही कमजोर कड़ी व्यक्ति की सबसे बड़ी शक्ति बन जाती है। केवल एक कमजोर शर्त से पूर्ण राजयोग नहीं मान लेना चाहिए; नीचभंग करने वाले ग्रह का स्वयं बली होना और नवांश में सुधार होना अत्यंत आवश्यक है।',
      classical_refs: [
        'फलदीपिका (मंत्रेश्वर) — नीचभंग राजयोग अध्याय',
        'बृहत्पाराशर होराशास्त्र (BPHS) — राजयोगाध्याय',
        'उत्तर कालामृत (कालिदास) — राजयोग प्रकरण'
      ],
      guruji_explanation_hi: 'नीचभंग राजयोग वाले जातक को सफलता थाली में परोसकर नहीं मिलती, बल्कि पहले परीक्षा होती है और फिर वही संघर्ष उसे असाधारण ऊँचाई पर ले जाता है। इसलिए नीच ग्रह देखते ही पहले नीचभंग की चारों कसौटियाँ लगाएँ।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि गुरु मकर राशि (नीच) में बैठे हों और मकर के स्वामी शनि लग्न या चंद्र से केंद्र में (जैसे तुला या मकर में) स्थित हों, तो गुरु का नीचभंग होता है और प्रारंभिक बाधा के बाद ज्ञान व प्रतिष्ठा में बड़ा उत्थान मिलता है।',
      real_chart_hook: 'सक्रिय कुंडली में यदि कोई नीच ग्रह है, तो उसके राशि स्वामी और उसकी उच्च राशि के स्वामी की स्थिति लग्न व चंद्र से केंद्र में है या नहीं, यह जांचें।',
      related_terms: ['neecha', 'uchcha', 'rajayoga', 'kendra'],
      related_sutra_keywords: ['नीचभंग', 'नीचभंग राजयोग', 'neechabhanga', 'cancellation of debilitation']
    },
    {
      id: 'rajayoga',
      sanskrit_term: 'राजयोग',
      pronunciation: 'Rājayoga (राजयोग)',
      simple_hi: 'कुंडली में केंद्र (1, 4, 7, 10) और त्रिकोण (1, 5, 9) के स्वामियों के शुभ संबंध से बनने वाला पद, प्रतिष्ठा और सफलता का योग राजयोग कहलाता है।',
      detailed_hi: 'पाराशरी ज्योतिष में केंद्र भावों को ‘विष्णु स्थान’ (कर्म व आधार) और त्रिकोण भावों को ‘लक्ष्मी स्थान’ (भाग्य व पुण्य) कहा गया है। जब केंद्रेश और त्रिकोणेश आपस में युति करें, परस्पर दृष्टि रखें या राशि परिवर्तन (परिवर्तन योग) करें, तो राजयोग का निर्माण होता है। यह योग जातक को समाज में मान-सम्मान, नेतृत्व, अधिकार और उच्च उपलब्धि देता है।',
      advanced_hi: 'राजयोग का वास्तविक फल तीन कसौटियों पर टिका होता है: (1) योग बनाने वाले ग्रहों का षड्बल व नवांश बल, (2) योग पर अशुभ ग्रहों या त्रिक स्वामियों (विशेषकर अष्टमेश/द्वादशेश) का दूषण न होना, और (3) जीवन के उपयुक्त समय पर उन योगकारक ग्रहों की महादशा-अंतर्दशा का आना। धर्म-कर्माधिपति योग (नवमेश + दशमेश) राजयोगों में अत्यंत श्रेष्ठ माना जाता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — राजयोगाध्याय एवं योगकारकाध्याय',
        'फलदीपिका (मंत्रेश्वर) — राजयोगाध्याय',
        'बृहज्जातक (वराहमिहिर) — राजयोगाध्याय'
      ],
      guruji_explanation_hi: 'आज के समय में राजयोग का मतलब केवल राजा बनना नहीं, बल्कि अपने क्षेत्र में शीर्ष सम्मान, प्रभाव और सुगम उन्नति पाना है। कुंडली में राजयोग होना बीज है, और उसकी दशा आना वह मौसम है जब बीज वृक्ष बनता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि सिंह लग्न की कुंडली में नवमेश मंगल (त्रिकोणेश) और दशमेश शुक्र (केंद्रेश) दशम या नवम भाव में एक साथ शुभ स्थिति में हों, तो श्रेष्ठ धर्म-कर्माधिपति राजयोग बनता है।',
      real_chart_hook: 'सक्रिय कुंडली में केंद्र स्वामियों (1,4,7,10) और त्रिकोण स्वामियों (1,5,9) के बीच युति, दृष्टि या राशि परिवर्तन की जांच करें तथा वर्तमान दशा से मिलान करें।',
      related_terms: ['kendra', 'trikona', 'yogakaraka', 'dhanayoga', 'vipareeta_rajayoga'],
      related_sutra_keywords: ['राजयोग', 'धर्म कर्माधिपति', 'केंद्र त्रिकोण', 'rajayoga', 'raja yoga']
    },
    {
      id: 'dhanayoga',
      sanskrit_term: 'धनयोग',
      pronunciation: 'Dhanayoga (धनयोग)',
      simple_hi: 'कुंडली के धन व लाभ से जुड़े भावों (2, 11) तथा लग्न व त्रिकोण (1, 5, 9) के स्वामियों के शुभ संयोग से बनने वाला आर्थिक समृद्धि का योग धनयोग है।',
      detailed_hi: 'द्वितीय भाव संचित धन व कुटुंब का है, एकादश भाव नियमित आय व लाभ का, पंचम भाव पूर्वपुण्य व निवेश बुद्धि का और नवम भाव भाग्य का। जब द्वितीयेश, एकादशेश, लग्नेश, पंचमेश और नवमेश आपस में युति, दृष्टि या परिवर्तन संबंध बनाते हैं और धन-कारक गुरु बली होते हैं, तो प्रबल धनयोग बनता है।',
      advanced_hi: 'धनयोग की गहराई देखने के लिए केवल D1 पर्याप्त नहीं है; होरा (D2), नवमांश (D9), दशमांश (D10) और अष्टकवर्ग में एकादश बनाम द्वादश भाव के सर्वाष्टकवर्ग बिंदुओं का अनुपात (11वें में अधिक और 12वें में कम बिंदु) देखना चाहिए। यदि धनयोग में 6ठे, 8वें या 12वें स्वामी की अशुभ दखल हो तो धन आता तो है पर रुकता नहीं या ऋण/व्यय में निकल जाता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — धनयोगाध्याय',
        'फलदीपिका (मंत्रेश्वर) — धनयोग प्रकरण',
        'सारावली (कल्याणवर्मा) — धनयोग विचार'
      ],
      guruji_explanation_hi: 'धनयोग देखते समय दो बातें अलग-अलग देखें: पैसा आना (11वाँ भाव) और पैसा टिकना (2रा भाव)। कई कुंडलियों में आमदनी बहुत अच्छी होती है पर 12वें भाव के प्रभाव से बचत नहीं टिकती। दोनों का संतुलन ही सच्चा धनयोग है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि द्वितीयेश और एकादशेश एक साथ द्वितीय या एकादश भाव में बैठें और गुरु की शुभ दृष्टि उन पर हो, तो जातक को निरंतर आय के साथ मजबूत संचित संपत्ति प्राप्त होती है।',
      real_chart_hook: 'सक्रिय कुंडली में 2रे, 5वें, 9वें और 11वें भावेशों के संबंध, गुरु की स्थिति और अष्टकवर्ग में 11वें बनाम 12वें भाव के बिंदु देखें।',
      related_terms: ['rajayoga', 'bhavesh', 'ashtakavarga', 'trikona'],
      related_sutra_keywords: ['धनयोग', 'धनेश', 'लाभेश', 'लक्ष्मी योग', 'dhanayoga', 'wealth yoga']
    },
    {
      id: 'vipareeta_rajayoga',
      sanskrit_term: 'विपरीत राजयोग',
      pronunciation: 'Viparīta Rājayoga (विपरीत राजयोग)',
      simple_hi: 'जब त्रिक भावों (6, 8, 12) के स्वामी इन्हीं त्रिक भावों में से किसी में स्थित हों, तो संकट या विपरीत परिस्थिति के बाद अचानक बड़ी सफलता देने वाला विपरीत राजयोग बनता है।',
      detailed_hi: 'उत्तर कालामृत और पाराशरी परंपरा में तीन प्रमुख विपरीत राजयोग बताए गए हैं: हर्ष योग (षष्ठेश 6, 8 या 12 में), सरल योग (अष्टमेश 6, 8 या 12 में) और विमल योग (द्वादशेश 6, 8 या 12 में)। इसका मूल सिद्धांत ‘ऋण × ऋण = धन’ जैसा है—अशुभ भाव का स्वामी अशुभ भाव में जाकर अपनी हानिकारक प्रवृत्ति को स्वयं ही सीमित कर देता है।',
      advanced_hi: 'विपरीत राजयोग के फलित होने के लिए दो अनिवार्य शर्तें हैं: पहली, लग्न और लग्नेश स्वयं बली हों (वरना जातक प्रारंभिक झटका सह नहीं पाता); दूसरी, इन त्रिक स्वामियों के साथ किसी शुद्ध केंद्रेश या त्रिकोणेश की दूषित युति न हो। यह योग प्रायः दूसरों की असफलता, अचानक बदलाव, संकट-प्रबंधन, मुकदमे, बीमा या विदेश से अप्रत्याशित लाभ दिलाता है।',
      classical_refs: [
        'उत्तर कालामृत (कालिदास) — विपरीत राजयोग प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — हर्ष, सरल एवं विमल योग प्रकरण',
        'बृहत्पाराशर होराशास्त्र (BPHS) — दुस्थान भावेश फल'
      ],
      guruji_explanation_hi: 'विपरीत राजयोग सीधा रास्ता नहीं देता; पहले कोई बड़ी उलझन, प्रतिस्पर्धा या अचानक परिवर्तन आता है और फिर उसी के बीच से जातक विजयी होकर उभरता है। इसलिए लग्नेश की मजबूती देखना कभी न भूलें।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि अष्टमेश द्वादश भाव में स्वराशि या शुभ स्थिति में हो और लग्नेश केंद्र में बली हो, तो सरल विपरीत राजयोग बनता है, जो कठिन परिस्थितियों में भी अद्भुत साहस व अचानक लाभ देता है।',
      real_chart_hook: 'सक्रिय कुंडली में 6ठे, 8वें और 12वें भाव के स्वामियों की स्थिति जांचें—क्या वे आपस में ही 6, 8 या 12वें भाव में स्थित हैं, और लग्नेश कितना बली है।',
      related_terms: ['rajayoga', 'bhavesh', 'neechabhanga', 'kendra'],
      related_sutra_keywords: ['विपरीत राजयोग', 'हर्ष योग', 'सरल योग', 'विमल योग', 'vipareeta rajayoga']
    },
    {
      id: 'kendra',
      sanskrit_term: 'केंद्र',
      pronunciation: 'Kendra (केंद्र स्थान)',
      simple_hi: 'कुंडली के 1, 4, 7 और 10वें भाव को केंद्र भाव कहते हैं; ये कुंडली के चार मुख्य स्तंभ हैं जो जीवन को आधार और दिशा देते हैं।',
      detailed_hi: 'केंद्र भाव (लग्न-शरीर/व्यक्तित्व, चतुर्थ-सुख/घर/माता, सप्तम-विवाह/साझेदारी, दशम-कर्म/प्रतिष्ठा) को विष्णु स्थान कहा गया है। इनमें स्थित ग्रह अत्यंत सक्रिय और प्रत्यक्ष फल देने वाले होते हैं। केंद्र में बली शुभ ग्रह जीवन को स्थिरता व सुरक्षा देते हैं, जबकि केंद्र में बलवान पाप ग्रह संघर्ष क्षमता और कर्मठता बढ़ाते हैं।',
      advanced_hi: 'केंद्राधिपति दोष का सूक्ष्म सिद्धांत भी यहीं से जुड़ा है: नैसर्गिक शुभ ग्रह (गुरु, शुक्र, बुध, पूर्ण चंद्र) जब केवल केंद्रों के स्वामी होते हैं (त्रिकोण के नहीं), तो अपनी स्वाभाविक शुभता में कुछ तटस्थता या विलंब दिखा सकते हैं—विशेषकर यदि वे स्वयं केंद्र में ही बैठें। वहीं नैसर्गिक पाप ग्रह केंद्र के स्वामी होने पर अपनी क्रूरता कम करके बेहतर कर्मफल देने लगते हैं।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — भावसंज्ञा एवं योगकारकाध्याय',
        'बृहज्जातक (वराहमिहिर) — राशिशील एवं केंद्र संज्ञा',
        'फलदीपिका (मंत्रेश्वर) — भावसंज्ञा प्रकरण'
      ],
      guruji_explanation_hi: 'केंद्र कुंडली के चार खंभे हैं। यदि चारों केंद्र खाली हों या उनमें केवल पीड़ित ग्रह हों, तो जीवन में स्थिरता बनाने के लिए अधिक प्रयास करना पड़ता है। केंद्र में एक भी मजबूत शुभ ग्रह पूरी कुंडली को संभाल लेता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली में गुरु लग्न में, शुक्र चतुर्थ में और मंगल दशम में हों, तो केंद्र अत्यंत सशक्त होकर जातक को व्यक्तित्व, गृहसुख और कार्यक्षेत्र—तीनों में मजबूत आधार देता है।',
      real_chart_hook: 'सक्रिय कुंडली के भाव 1, 4, 7 और 10 में कौन-से ग्रह स्थित हैं और केंद्राधिपति ग्रहों की स्थिति कैसी है, इसे देखें।',
      related_terms: ['trikona', 'rajayoga', 'yogakaraka', 'panchamahapurusha_yoga'],
      related_sutra_keywords: ['केंद्र', 'विष्णु स्थान', 'केंद्राधिपति', 'kendra', 'angular houses']
    },
    {
      id: 'trikona',
      sanskrit_term: 'त्रिकोण',
      pronunciation: 'Trikoṇa (त्रिकोण स्थान)',
      simple_hi: 'कुंडली के 1, 5 और 9वें भाव को त्रिकोण भाव कहते हैं; ये परम शुभ ‘लक्ष्मी स्थान’ हैं जो भाग्य, बुद्धि और पूर्वपुण्य दर्शाते हैं।',
      detailed_hi: 'लग्न (प्रथम भाव) केंद्र और त्रिकोण दोनों की संज्ञा रखता है, इसलिए लग्नेश सदैव शुभ होता है। पंचम भाव (विद्या, बुद्धि, संतान, मंत्र, पूर्वपुण्य) और नवम भाव (भाग्य, धर्म, गुरु, पिता) मुख्य त्रिकोण हैं। त्रिकोण के स्वामी चाहे नैसर्गिक पाप ग्रह ही क्यों न हों, अपनी कुंडली के लिए सदैव शुभ और कल्याणकारी फल देने वाले माने जाते हैं।',
      advanced_hi: 'त्रिकोण भावों को धर्म त्रिकोण भी कहा जाता है। जब त्रिकोणेश बली होकर केंद्र में बैठते हैं या केंद्रेश से जुड़ते हैं तो जीवन में अवसर स्वाभाविक रूप से बनते हैं। नवमेश की दुर्बलता भाग्य के साथ में कमी लाती है, जबकि पंचमेश की दुर्बलता निर्णय क्षमता व निवेश-विवेक को प्रभावित करती है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — भावसंज्ञा एवं योगकारकाध्याय',
        'फलदीपिका (मंत्रेश्वर) — भावसंज्ञा प्रकरण',
        'लघु पाराशरी — संज्ञाध्याय'
      ],
      guruji_explanation_hi: 'केंद्र मेहनत का आधार है और त्रिकोण ईश्वर की कृपा व भाग्य का सहारा। जब त्रिकोण मजबूत होता है तो सही समय पर सही व्यक्ति, सही सलाह और सही अवसर अपने आप मिल जाते हैं।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि नवमेश नवम भाव में स्वराशि हो और पंचमेश से दृष्ट हो, तो जातक को शिक्षा, धर्म-कर्म और भाग्य का सहज सहयोग जीवन भर मिलता है।',
      real_chart_hook: 'सक्रिय कुंडली के भाव 1, 5 और 9 में स्थित ग्रहों तथा लग्नेश, पंचमेश व नवमेश के बल की जांच करें।',
      related_terms: ['kendra', 'rajayoga', 'yogakaraka', 'dhanayoga'],
      related_sutra_keywords: ['त्रिकोण', 'लक्ष्मी स्थान', 'पंचमेश', 'नवमेश', 'trikona', 'trine']
    },
    {
      id: 'maraka',
      sanskrit_term: 'मारक',
      pronunciation: 'Māraka (मारक स्थान एवं ग्रह)',
      simple_hi: 'कुंडली के दूसरे और सातवें भाव तथा उनके स्वामियों को पारंपरिक रूप से मारक कहा जाता है, जो स्वास्थ्य-संकट या आयु-विचार से जुड़े हैं।',
      detailed_hi: 'आयु के दो मुख्य स्थान अष्टम (आयु) और तृतीय (अष्टम से अष्टम) हैं। इन दोनों से बारहवें (व्यय) भाव क्रमशः सप्तम (8वें से 12वाँ) और द्वितीय (3रे से 12वाँ) पड़ते हैं। इसी शास्त्रीय तर्क से द्वितीय व सप्तम भाव को मारक स्थान और उनके स्वामियों को मारकेश कहा जाता है।',
      advanced_hi: 'मारक दशा का अर्थ हर बार मृत्यु नहीं होता—यह आयुर्दाय के पूर्ण होने पर ही मारकत्व देता है। सामान्य जीवन में मारकेश की दशा-अंतर्दशा में स्वास्थ्य में गिरावट, शारीरिक थकान, ऑपरेशन, मानसिक तनाव या जीवनशैली में बड़ा बदलाव आता है। आधुनिक व नैतिक ज्योतिष परामर्श में कभी भी आयु या मृत्यु की भयकारी भविष्यवाणी नहीं की जाती; मारक दशा को स्वास्थ्य-सजगता व सावधानी के संकेत के रूप में पढ़ा जाता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — मारकाध्याय एवं आयुर्दायाध्याय',
        'लघु पाराशरी — मारकाध्याय',
        'फलदीपिका (मंत्रेश्वर) — आयुर्दाय प्रकरण'
      ],
      guruji_explanation_hi: 'मारक शब्द सुनकर कभी घबराना नहीं चाहिए और न ही जातक को डराना चाहिए। व्यवहार में मारकेश की दशा ज्यादातर समय स्वास्थ्य की देखभाल, दिनचर्या सुधारने और आर्थिक-पारिवारिक जिम्मेदारियों को संभालने का समय होती है।',
      illustrative_example: 'उदाहरण (Illustrative Example): मेष लग्न में द्वितीयेश और सप्तमेश दोनों शुक्र होते हैं। यदि शुक्र अष्टम या षष्ठ में पीड़ित हों, तो शुक्र की अंतर्दशा में जातक को खान-पान, शुगर/हार्मोन या थकान के प्रति अतिरिक्त सावधानी रखनी चाहिए।',
      real_chart_hook: 'सक्रिय कुंडली में 2रे और 7वें भाव के स्वामियों (मारकेश) तथा उनमें बैठे ग्रहों की जांच करें और देखें कि वर्तमान दशा में उनकी भूमिका क्या है।',
      related_terms: ['badhaka', 'bhavesh', 'vimshottari_dasha'],
      related_sutra_keywords: ['मारक', 'मारकेश', 'द्वितीयेश', 'सप्तमेश', 'maraka']
    },
    {
      id: 'badhaka',
      sanskrit_term: 'बाधक',
      pronunciation: 'Bādhaka (बाधक स्थान एवं बाधकेश)',
      simple_hi: 'लग्न के स्वभाव (चर, स्थिर, द्विस्वभाव) के अनुसार एक विशेष भाव को बाधक स्थान कहते हैं, जिसका स्वामी कार्यों में अकारण अड़चन या विलंब दे सकता है।',
      detailed_hi: 'बृहत्पाराशर और प्रश्नमार्ग के अनुसार: चर लग्न (मेष, कर्क, तुला, मकर) के लिए 11वाँ भाव बाधक; स्थिर लग्न (वृषभ, सिंह, वृश्चिक, कुंभ) के लिए 9वाँ भाव बाधक; और द्विस्वभाव लग्न (मिथुन, कन्या, धनु, मीन) के लिए 7वाँ भाव बाधक स्थान कहलाता है। इस भाव के स्वामी को बाधकेश कहते हैं।',
      advanced_hi: 'बाधकेश हमेशा ही अशुभ नहीं होता—उदाहरण के लिए सिंह लग्न में नवमेश मंगल योगकारक भी है और बाधकेश भी। बाधकत्व तभी तीव्र रूप से सक्रिय होता है जब बाधकेश पीड़ित हो, राहु-केतु या मंदी/गुलिक के संपर्क में हो, या प्रश्न कुंडली में लग्न/कार्येश को बाधित करे। जन्म कुंडली की अपेक्षा प्रश्न ज्योतिष में बाधक का प्रयोग अधिक सूक्ष्म व निर्णायक होता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — बाधक स्थान विचार',
        'प्रश्नमार्ग (हरिहर) — बाधक एवं बाधा विचार अध्याय',
        'फलदीपिका (मंत्रेश्वर) — भाव व बाधा प्रकरण'
      ],
      guruji_explanation_hi: 'बाधकेश का असर ‘अदृश्य रुकावट’ जैसा होता है—सब कुछ तैयार है पर आखिरी पल में काम अटक जाता है। इसे कभी अकेले देखकर दोष न घोषित करें; जब बाधकेश पीड़ित हो और दशा चले तभी बाधा का वास्तविक अनुभव होता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): कर्क लग्न (चर लग्न) के लिए 11वाँ भाव (वृषभ) बाधक स्थान है और उसके स्वामी शुक्र बाधकेश होंगे। यदि शुक्र 6ठे या 8वें में पीड़ित हों तो लाभ के अवसरों में अंतिम क्षण की देरी देखने को मिल सकती है।',
      real_chart_hook: 'सक्रिय कुंडली के लग्न (चर→11वाँ, स्थिर→9वाँ, द्विस्वभाव→7वाँ) से बाधक स्थान व बाधकेश की पहचान करें और उसकी पीड़ा या शुभता जांचें।',
      related_terms: ['maraka', 'yogakaraka', 'bhavesh'],
      related_sutra_keywords: ['बाधक', 'बाधकेश', 'बाधा स्थान', 'badhaka', 'badhakesh']
    },
    {
      id: 'yogakaraka',
      sanskrit_term: 'योगकारक',
      pronunciation: 'Yogakāraka (योगकारक ग्रह)',
      simple_hi: 'जब कोई एक ही ग्रह कुंडली में एक केंद्र और एक त्रिकोण—दोनों भावों का स्वामी बन जाए, तो वह अकेले ही राजयोग देने वाला परम शुभ ‘योगकारक’ ग्रह कहलाता है।',
      detailed_hi: 'लग्न के अनुसार निश्चित योगकारक ग्रह होते हैं: वृषभ व तुला लग्न के लिए शनि (9-10 व 4-5 स्वामी), कर्क व सिंह लग्न के लिए मंगल (5-10 व 4-9 स्वामी), और मकर व कुंभ लग्न के लिए शुक्र (5-10 व 4-9 स्वामी)। ये ग्रह अपनी दशा-अंतर्दशा में उन्नति, संपत्ति, पद और सौभाग्य प्रदान करते हैं।',
      advanced_hi: 'शेष छह लग्नों (मेष, मिथुन, कन्या, वृश्चिक, धनु, मीन) में कोई एकल ग्रह केंद्र+त्रिकोण का स्वामी नहीं होता, अतः वहाँ केंद्रेश और त्रिकोणेश की युति/दृष्टि से राजयोग बनता है। यदि योगकारक ग्रह स्वयं नीच, अस्त या त्रिक भाव (6, 8, 12) में चला जाए तो उसकी फल देने की क्षमता घटती है; वहीं केंद्र/त्रिकोण में स्वराशि या उच्च होने पर वह जातक का पूरा जीवन स्तर बदल देता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — योगकारकाध्याय (लग्न अनुसार शुभाशुभ ग्रह)',
        'लघु पाराशरी — योगकारक प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — राजयोग प्रकरण'
      ],
      guruji_explanation_hi: 'योगकारक ग्रह कुंडली का सबसे भरोसेमंद मित्र होता है। यदि किसी जातक की कुंडली में योगकारक ग्रह बली है और उसकी महादशा सही उम्र में आ रही है, तो समझिए जीवन का स्वर्णिम अध्याय खुलने वाला है।',
      illustrative_example: 'उदाहरण (Illustrative Example): वृषभ लग्न में शनि नवम (मकर) और दशम (कुंभ)—दोनों के स्वामी होकर परम योगकारक बनते हैं। ऐसे में शनि की महादशा जातक को करियर और भाग्य दोनों में स्थायी उछाल देती है।',
      real_chart_hook: 'सक्रिय कुंडली के लग्न के अनुसार जांचें कि क्या कोई एकल योगकारक ग्रह (वृषभ/तुला→शनि, कर्क/सिंह→मंगल, मकर/कुंभ→शुक्र) है और वह किस भाव व बल में बैठा है।',
      related_terms: ['rajayoga', 'kendra', 'trikona', 'bhavesh'],
      related_sutra_keywords: ['योगकारक', 'परम शुभ ग्रह', 'yogakaraka', 'kendra trikona lord']
    },
    {
      id: 'ashtakavarga',
      sanskrit_term: 'अष्टकवर्ग',
      pronunciation: 'Aṣṭakavarga (अष्टकवर्ग)',
      simple_hi: 'लग्न और सात मुख्य ग्रहों के सापेक्ष प्रत्येक भाव को मिलने वाले शुभ बिंदुओं (रेखाओं) की गणना प्रणाली को अष्टकवर्ग कहते हैं।',
      detailed_hi: 'अष्टकवर्ग में प्रत्येक ग्रह (सूर्य से शनि) की अपनी 8-स्रोतों (लग्न + 7 ग्रह) पर आधारित भिन्नाष्टकवर्ग (BAV — अधिकतम 8 बिंदु प्रति राशि) तालिका होती है। सभी सात ग्रहों के बिंदुओं का योग सर्वाष्टकवर्ग (SAV — कुल 337 बिंदु) कहलाता है। किसी भाव में 28 या अधिक SAV बिंदु हों तो वह भाव समृद्ध व शुभ माना जाता है; 25 से कम बिंदु अपेक्षाकृत दुर्बल फल दर्शाते हैं।',
      advanced_hi: 'अष्टकवर्ग गोचर फलादेश की सबसे सटीक कसौटी है: जब कोई ग्रह गोचर में ऐसी राशि से गुज़रता है जहाँ उसके अपने भिन्नाष्टकवर्ग में 4 या अधिक (विशेषकर 5+) बिंदु हों, तो वह गोचर अनुकूल फल देता है; 0–3 बिंदु होने पर कष्ट या बाधा मिलती है। इसके अतिरिक्त, कक्ष्या विचार, त्रिकोण शोधन और एकाधिपत्य शोधन से सूक्ष्म समय-निर्धारण किया जाता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — अष्टकवर्ग अध्याय',
        'फलदीपिका (मंत्रेश्वर) — अष्टकवर्ग अध्याय',
        'बृहज्जातक (वराहमिहिर) — अष्टकवर्ग प्रकरण'
      ],
      guruji_explanation_hi: 'अष्टकवर्ग कुंडली का ‘स्कोरकार्ड’ है। गोचर में शनि या गुरु अच्छे हैं या कठिन—यह केवल राशि देखकर नहीं, बल्कि उस राशि में उस ग्रह के भिन्नाष्टकवर्ग बिंदु देखकर सटीक पता चलता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली के दशम भाव में सर्वाष्टकवर्ग के 34 बिंदु हों और शनि के भिन्नाष्टकवर्ग में वहाँ 5 बिंदु हों, तो दशम भाव में शनि का गोचर कार्यक्षेत्र में पदोन्नति और बड़ी जिम्मेदारी दिलाएगा।',
      real_chart_hook: 'सक्रिय कुंडली के अष्टकवर्ग टैब में सर्वाष्टकवर्ग (SAV) के सर्वाधिक व न्यूनतम बिंदु वाले भाव तथा गोचर ग्रहों के BAV बिंदु जांचें।',
      related_terms: ['gochar', 'bhavabala', 'shadbala', 'dhanayoga'],
      related_sutra_keywords: ['अष्टकवर्ग', 'सर्वाष्टकवर्ग', 'भिन्नाष्टकवर्ग', 'बिंदु', 'ashtakavarga', 'SAV', 'BAV']
    },
    {
      id: 'shadbala',
      sanskrit_term: 'षड्बल',
      pronunciation: 'Ṣaḍbala (षड्बल)',
      simple_hi: 'किसी ग्रह की वास्तविक शक्ति को छह अलग-अलग गणितीय पैमानों पर मापने की शास्त्रीय प्रणाली को षड्बल कहते हैं।',
      detailed_hi: 'षड्बल के छह अंग हैं: (1) स्थानबल (उच्च, सप्तवर्ग, ओजयुग्म, केंद्रादि, द्रेष्काण), (2) दिग्बल (दिशा बल), (3) कालबाल (दिन-रात्रि, पक्ष, अयन, वर्ष-मास-वार-होरा), (4) चेष्टाबल (ग्रह की गति/वक्री बल), (5) नैसर्गिक बल (सूर्य से शनि का प्राकृतिक क्रम), और (6) दृग्बल (शुभ-अशुभ दृष्टियों का बल)। कुल बल को ‘रूप’ या ‘विरूप’ (1 रूप = 60 विरूप) में मापा जाता है।',
      advanced_hi: 'प्रत्येक ग्रह के लिए न्यूनतम आवश्यक षड्बल (इष्ट मान) निश्चित है—जैसे सूर्य 6.5 रूप, चंद्र 6.0, मंगल 5.0, बुध 7.0, गुरु 6.5, शुक्र 5.5 और शनि 5.0 रूप। यदि किसी ग्रह का षड्बल अनुपात 1.0 से अधिक है तो वह अपने फल देने में समर्थ है। ध्यान रहे: उच्च षड्बल ग्रह को ‘ताकतवर’ बनाता है, ‘शुभ’ नहीं—यदि कोई अशुभ भावेश अत्यधिक बली है तो वह कष्ट देने में भी उतना ही प्रबल होगा।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — षड्बल साधनाध्याय',
        'श्रीपति पद्धति (श्रीपति) — ग्रहबल एवं भावबल प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — ग्रहबल अध्याय'
      ],
      guruji_explanation_hi: 'राशि चक्र में ग्रह की तस्वीर दिखती है, लेकिन उसकी असली ‘बैटरी कितनी चार्ज है’ यह षड्बल बताता है। जब कोई राजयोग दशा में उम्मीद से कम फल दे, तो उसका षड्बल और इष्ट-कष्ट फल ज़रूर देख लें।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि दशमेश गुरु का षड्बल 8.2 रूप (अनुपात 1.26) है और वे दिग्बली होकर लग्न में हैं, तो वे जातक को ज्ञान व पद दोनों देने में पूर्ण समर्थ होंगे।',
      real_chart_hook: 'सक्रिय कुंडली के ‘ग्रह व षड्बल’ खंड में प्रत्येक ग्रह का कुल रूप, अनुपात (ratio) तथा सबसे बली व सबसे दुर्बल ग्रह देखें।',
      related_terms: ['bhavabala', 'ashtakavarga', 'uchcha', 'vakri'],
      related_sutra_keywords: ['षड्बल', 'स्थानबल', 'दिग्बल', 'चेष्टाबल', 'shadbala', 'planetary strength']
    },
    {
      id: 'bhavabala',
      sanskrit_term: 'भावबल',
      pronunciation: 'Bhāvabala (भावबल)',
      simple_hi: 'कुंडली के बारहों भावों में से कौन-सा भाव कितना मजबूत या कमजोर है, इसकी गणितीय माप को भावबल कहते हैं।',
      detailed_hi: 'भावबल तीन मुख्य घटकों के योग से बनता है: (1) भावाधिपति बल (उस भाव के स्वामी का षड्बल), (2) भाव दिग्बल (भाव में पड़ने वाली राशि के स्वभाव के अनुसार दिशा बल), और (3) भाव दृग्बल (उस भाव पर पड़ने वाली शुभ व अशुभ दृष्टियों का शुद्ध बल)। उच्च भावबल वाला भाव अपने जीवन-क्षेत्र में स्थायी और स्पष्ट परिणाम देता है।',
      advanced_hi: 'भावबल की तुलना सर्वाष्टकवर्ग (SAV) के साथ करने से फलादेश में अद्भुत सटीकता आती है। यदि किसी भाव का भावबल और SAV दोनों उच्च हों (जैसे दशम भाव), तो जातक का उस क्षेत्र में उत्कर्ष निश्चित होता है। वहीं यदि 6ठे या 8वें भाव का भावबल लग्न से बहुत अधिक हो, तो जीवन में प्रतिस्पर्धा या अप्रत्याशित चुनौतियाँ अधिक रहती हैं—परंतु सेवा, चिकित्सा या शोध में सफलता भी मिलती है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — भावबल साधनाध्याय',
        'श्रीपति पद्धति (श्रीपति) — भावबल प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — भावबल विचार'
      ],
      guruji_explanation_hi: 'भावबल यह बताता है कि जीवन के किस कमरे की नींव सबसे पक्की है। करियर, विवाह या धन—जहाँ प्रश्न अटका हो, वहाँ उस भाव का भावबल देख लेने से तुरंत स्पष्ट हो जाता है कि प्रयास कितना लगेगा।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी जातक की कुंडली में नवम भाव का भावबल सर्वाधिक (जैसे 9.5 रूप) है और चतुर्थ भाव का सबसे कम (5.2 रूप), तो उसे भाग्य व दूरस्थ यात्राओं से अधिक सफलता मिलेगी जबकि पैतृक संपत्ति में अपेक्षाकृत अधिक प्रयास लगेगा।',
      real_chart_hook: 'सक्रिय कुंडली में 12 भावों के भावबल (या SAV तुलना) देखकर सबसे सशक्त और सबसे संवेदनशील भाव की पहचान करें।',
      related_terms: ['shadbala', 'bhavesh', 'ashtakavarga', 'karaka'],
      related_sutra_keywords: ['भावबल', 'भावाधिपति बल', 'भाव दिग्बल', 'bhavabala', 'house strength']
    },
    {
      id: 'vimshottari_dasha',
      sanskrit_term: 'विंशोत्तरी दशा',
      pronunciation: 'Viṁśottarī Daśā (विंशोत्तरी दशा)',
      simple_hi: 'जन्म के समय चंद्रमा जिस नक्षत्र में होता है, उसके आधार पर 120 वर्षों के जीवनकाल को 9 ग्रहों के समय-खंडों में बाँटने वाली मुख्य दशा प्रणाली विंशोत्तरी दशा है।',
      detailed_hi: 'विंशोत्तरी दशा कलियुग की सर्वाधिक प्रामाणिक व प्रचलित नक्षत्र दशा है। इसमें नौ ग्रहों की क्रमबद्ध महादशा अवधियाँ होती हैं: केतु (7 वर्ष), शुक्र (20), सूर्य (6), चंद्र (10), मंगल (7), राहु (18), गुरु (16), शनि (19) और बुध (17) — कुल 120 वर्ष। महादशा के भीतर अंतर्दशा, प्रत्यंतर, सूक्ष्म और प्राण दशा से घटना का सटीक समय निकाला जाता है।',
      advanced_hi: 'दशा फलादेश का मूल सूत्र है कि महादशानाथ घटना का ‘मूल मंच’ (थीम) तय करता है और अंतर्दशानाथ उस मंच पर विशेष घटना को घटित कराता है। दशानाथ के अपने भावेशत्व, स्थिति, नक्षत्र स्वामी और महादशानाथ से अंतर्दशानाथ की सापेक्ष स्थिति (विशेषकर 6/8 या 2/12 संबंध बनाम केंद्र/त्रिकोण संबंध) का सूक्ष्म विश्लेषण आवश्यक है। दशा का पक्का फल तभी मिलता है जब गोचर भी उस घटना की पुष्टि करे।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — दशाध्यायाः एवं अंतर्दशा फल अध्याय',
        'लघु पाराशरी — दशाफल प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — दशाफलाध्याय'
      ],
      guruji_explanation_hi: 'कुंडली नक्शा है और विंशोत्तरी दशा घड़ी। कुंडली में कितना भी बड़ा योग हो, वह अपनी दशा आए बिना नहीं खुलता। सही दशा में छोटा प्रयास भी बड़ा फल देता है, और कठिन दशा में धैर्य व संयम सबसे बड़ा उपाय होता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि जन्म के समय चंद्रमा रोहिणी नक्षत्र के मध्य में हों, तो जातक का जन्म चंद्र महादशा (शेष लगभग 5 वर्ष) में होगा, उसके बाद मंगल (7 वर्ष) और फिर राहु (18 वर्ष) की महादशा चलेगी।',
      real_chart_hook: 'सक्रिय कुंडली के ‘दशा’ खंड में वर्तमान महादशा, अंतर्दशा व प्रत्यंतर दशा देखें और उनके स्वामियों के भाव व योगों का मिलान करें।',
      related_terms: ['gochar', 'rajayoga', 'maraka', 'bhavesh'],
      related_sutra_keywords: ['विंशोत्तरी', 'महादशा', 'अंतर्दशा', 'प्रत्यंतर दशा', 'vimshottari', 'dasha']
    },
    {
      id: 'gochar',
      sanskrit_term: 'गोचर',
      pronunciation: 'Gocara (गोचर / ग्रह संचरण)',
      simple_hi: 'आकाश में वर्तमान समय में निरंतर घूमते हुए ग्रहों का जन्म कुंडली (विशेषकर जन्म चंद्र व लग्न) के भावों से होकर गुज़रना गोचर कहलाता है।',
      detailed_hi: 'जन्म कुंडली स्थिर है, जबकि गोचर गतिशील है। परंपरागत रूप से गोचर जन्म चंद्र राशि से देखा जाता है (जैसे गुरु का 2, 5, 7, 9, 11 भाव में और शनि का 3, 6, 11 भाव में शुभ फल)। धीमी गति के चार ग्रह—शनि (लगभग 2.5 वर्ष), राहु-केतु (1.5 वर्ष) और गुरु (1 वर्ष)—बड़े जीवन परिवर्तनों का मुख्य संकेत देते हैं, जबकि सूर्य, मंगल, बुध, शुक्र और चंद्र घटना की सटीक तिथि को सक्रिय करते हैं।',
      advanced_hi: 'सटीक गोचर विश्लेषण के लिए तीन नियम एक साथ लगाने चाहिए: (1) ‘दशा प्रमुख है, गोचर सहायक’—गोचर वही घटना देता है जिसकी अनुमति जन्म कुंडली और वर्तमान दशा देती हो; (2) गोचर में ‘वेध’ (अवरोध) की जांच करें, क्योंकि शुभ गोचर भी वेध होने पर फल रोक सकता है; (3) उस राशि में गोचर ग्रह के भिन्नाष्टकवर्ग (BAV) बिंदु और मूर्ति निर्णय अवश्य देखें।',
      classical_refs: [
        'फलदीपिका (मंत्रेश्वर) — गोचराध्याय (वेध सहित)',
        'बृहत्संहिता (वराहमिहिर) — गोचर प्रकरण',
        'सारावली (कल्याणवर्मा) — गोचर फल विचार'
      ],
      guruji_explanation_hi: 'गोचर को कभी जन्म कुंडली और दशा से अलग करके मत पढ़िए। जैसे बादल तभी बरसते हैं जब मौसम (दशा) तैयार हो, वैसे ही गोचर उसी बीज को पानी देता है जो आपकी जन्म कुंडली में पहले से बोया गया है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी जातक की विवाह-दशा चल रही हो और गोचर में गुरु जन्म चंद्र से सप्तम या एकादश भाव में आएँ (और वहाँ BAV बिंदु 4+ हों), तो उस वर्ष विवाह होने की प्रबल संभावना बनती है।',
      real_chart_hook: 'सक्रिय कुंडली के ‘गोचर’ खंड में जन्म चंद्र व लग्न से वर्तमान शनि, गुरु और राहु-केतु के भाव तथा उनके BAV बिंदु जांचें।',
      related_terms: ['vimshottari_dasha', 'ashtakavarga', 'sade_sati'],
      related_sutra_keywords: ['गोचर', 'वेध', 'शनि गोचर', 'गुरु गोचर', 'gochar', 'transit']
    },
    {
      id: 'kaalsarpa_yoga',
      sanskrit_term: 'कालसर्प योग',
      pronunciation: 'Kālasarpa Yoga (कालसर्प योग / दोष)',
      simple_hi: 'जब जन्म कुंडली में सूर्य से लेकर शनि तक सभी सात मुख्य ग्रह राहु और केतु के एक ही ओर आ जाते हैं, तो इस स्थिति को कालसर्प योग कहा जाता है।',
      detailed_hi: 'राहु-केतु के 12 भावों के अक्ष के आधार पर आधुनिक ज्योतिष ग्रंथों में इसके 12 भेद (अनंत, कुलिक, वासुकि, शंखपाल, पद्म, महापद्म, तक्षक, कर्कोटक, शंखचूड़, घातक, विषधर, शेषनाग) वर्णित हैं। यदि कोई एक भी मुख्य ग्रह राहु-केतु अक्ष के बाहर हो या अंशों में राहु-केतु की सीमा पार कर जाए, तो पूर्ण कालसर्प नहीं बनता।',
      advanced_hi: 'शास्त्रीय सत्य यह है कि प्राचीन मूल ग्रंथों (जैसे BPHS, बृहज्जातक या फलदीपिका) में ‘कालसर्प दोष’ नाम से कोई भयकारी अध्याय नहीं है; वहाँ सर्पयोग (नाभस योगों में) का भिन्न संदर्भ मिलता है। व्यवहार में जब सभी ग्रह राहु-केतु के भीतर सिमटते हैं, तो जीवन में एकांगी फोकस, उतार-चढ़ाव या संघर्ष के बाद असाधारण उत्थान देखा जाता है। राजयोग, बली लग्नेश या केंद्र में गुरु होने पर इसका नकारात्मक प्रभाव भंग हो जाता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — नाभस योग प्रकरण (सर्पयोग संदर्भ)',
        'सारावली (कल्याणवर्मा) — नाभस योग विचार',
        'आधुनिक फलित ज्योतिष परंपरा — राहु-केतु अक्ष विश्लेषण'
      ],
      guruji_explanation_hi: 'कालसर्प के नाम पर डर फैलाना पूरी तरह अनुचित है। अनेक महान नेताओं, उद्योगपतियों और सफल साधकों की कुंडली में यह ग्रह-विन्यास होता है। पहले डिग्री से जांचें कि योग पूरा बन भी रहा है या नहीं, फिर पूरे राजयोग व दशा को देखकर संतुलित सलाह दें।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि राहु लग्न (12°) में और केतु सप्तम (12°) में हों तथा सूर्य, चंद्र, मंगल, बुध, गुरु, शुक्र व शनि सभी भाव 1 से 7 के बीच ही स्थित हों, तो इसे अनंत कालसर्प विन्यास कहा जाता है।',
      real_chart_hook: 'सक्रिय कुंडली में राहु और केतु के स्पष्ट अंश (longitude) देखें—क्या सभी 7 ग्रह (सूर्य से शनि) ठीक एक ही अर्धवृत्त में सिमटे हैं या कोई ग्रह बाहर है।',
      related_terms: ['grahan_yoga', 'rajayoga', 'yuti'],
      related_sutra_keywords: ['कालसर्प', 'राहु केतु अक्ष', 'सर्पयोग', 'kaalsarpa', 'kaal sarp']
    },
    {
      id: 'mangal_dosha',
      sanskrit_term: 'मंगल दोष',
      pronunciation: 'Maṅgala Doṣa (मंगल दोष / कुज दोष)',
      simple_hi: 'जन्म कुंडली में मंगल यदि 1, 4, 7, 8 या 12वें भाव में स्थित हो (कुछ परंपराओं में 2रा भाव भी), तो विवाह विचार में इसे मंगल दोष कहा जाता है।',
      detailed_hi: 'मंगल ऊर्जा, साहस और उग्रता का ग्रह है। विवाह-संबंधी भावों (लग्न-स्वभाव, चतुर्थ-गृहसुख, सप्तम-जीवनसाथी, अष्टम-मांगल्य/आयु, द्वादश-शय्यासुख) में मंगल होने पर दांपत्य में क्रोध, अहं-टकराव या असंतुलन की आशंका से इसका मिलान किया जाता है। उत्तर भारतीय परंपरा में लग्न के साथ चंद्र और शुक्र से भी मंगल की स्थिति देखी जाती है।',
      advanced_hi: 'मंगल दोष के अनेक प्रामाणिक परिहार (भंग) शास्त्रों में स्पष्ट हैं: यदि मंगल स्वराशि (मेष/वृश्चिक) या उच्च (मकर) में हो, गुरु की शुभ दृष्टि या युति हो, मंगल का बल कम हो, या दूसरे जीवनसाथी की कुंडली में भी समकक्ष मंगल/पाप प्रभाव (शनि, राहु, सूर्य आदि) उन्हीं भावों में हो तो दोष शांत हो जाता है। केवल मंगल देखकर अच्छा रिश्ता अस्वीकार करना शास्त्रीय भूल है।',
      classical_refs: [
        'मुहूर्त चिंतामणि (राम दैवज्ञ) — विवाह प्रकरण (कुज दोष व परिहार)',
        'बृहत्पाराशर होराशास्त्र (BPHS) — स्त्रीजातक एवं सप्तम भाव विचार',
        'मानसागरी — विवाह व भौम दोष प्रकरण'
      ],
      guruji_explanation_hi: 'मंगल दोष का मतलब अशुभ व्यक्ति नहीं, बल्कि उच्च ऊर्जा वाला स्वभाव है। परामर्श में हमेशा पहले मंगल दोष के परिहार नियम और सप्तमेश + शुक्र + नवमांश की मजबूती देखें; 60–70% कुंडलियों में मंगल दोष स्वतः परिहार से शांत मिल जाता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली के सप्तम भाव में मंगल स्थित है, परंतु वह अपनी स्वराशि मेष में है और उस पर गुरु की दृष्टि है, तो यह मंगल दोष प्रभावी रूप से भंग माना जाता है।',
      real_chart_hook: 'सक्रिय कुंडली में लग्न, चंद्र और शुक्र से मंगल का भाव (1, 2, 4, 7, 8, 12) देखें तथा उसकी राशि, उच्च/स्वराशि स्थिति व गुरु दृष्टि से परिहार जांचें।',
      related_terms: ['navamsha', 'drishti', 'bhavesh'],
      related_sutra_keywords: ['मंगल दोष', 'कुज दोष', 'मांगलिक', 'भौम दोष', 'mangal dosha', 'manglik']
    },
    {
      id: 'navamsha',
      sanskrit_term: 'नवमांश',
      pronunciation: 'Navāṁśa (नवमांश / D9)',
      simple_hi: 'प्रत्येक राशि (30°) को 9 बराबर भागों (3°20′ प्रत्येक) में बाँटकर बनने वाली सबसे महत्वपूर्ण वर्ग कुंडली को नवमांश (D9) कहते हैं।',
      detailed_hi: 'षोडशवर्ग में लग्न कुंडली (D1) के बाद नवमांश (D9) का स्थान सर्वोपरि है। यह दो प्रमुख भूमिकाएँ निभाता है: पहला, विवाह, जीवनसाथी का स्वभाव और दांपत्य सुख की सूक्ष्म जांच; दूसरा, लग्न कुंडली के प्रत्येक ग्रह की आंतरिक शक्ति (फल देने की असली क्षमता) का सत्यापन।',
      advanced_hi: 'पाराशरी व जैमिनी दोनों पद्धतियों में नवमांश अनिवार्य है। यदि कोई ग्रह D1 में उच्च का हो लेकिन D9 में नीच का हो जाए, तो उसके शुभ फल में बड़ी कमी आ जाती है; वहीं D1 में सामान्य या नीच ग्रह यदि D9 में स्वराशि या उच्च हो जाए तो समय के साथ उत्कृष्ट फल देता है। नवमांश का 64वाँ नवांश और पुष्कर नवांश विशेष सूक्ष्म परीक्षण में प्रयुक्त होते हैं।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — षोडशवर्ग विवेचनाध्याय',
        'फलदीपिका (मंत्रेश्वर) — वर्गबल एवं नवमांश प्रकरण',
        'संज्ञा विचार (कृष्ण कुमार) — नवमांश विचार'
      ],
      guruji_explanation_hi: 'मैं हमेशा कहता हूँ: लग्न कुंडली ‘वृक्ष’ है और नवमांश उसका ‘फल’। बिना नवमांश देखे किसी ग्रह के बारे में अंतिम फलादेश देना अधूरा है। विवाह के साथ-साथ जातक के 35 वर्ष के बाद के जीवन में नवमांश का प्रभाव और स्पष्ट हो जाता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि D1 में सप्तमेश सामान्य स्थिति में हो, लेकिन D9 में वही सप्तमेश उच्च होकर केंद्र में बैठे और D9 लग्न पर गुरु की दृष्टि हो, तो विवाह के बाद जातक का भाग्योदय और दांपत्य स्थिरता उत्तम रहती है।',
      real_chart_hook: 'सक्रिय कुंडली के D1+D9 वर्कशीट में लग्न, सप्तमेश, शुक्र/गुरु और वर्तमान दशानाथ की D9 राशि व स्थिति की तुलना करें।',
      related_terms: ['vargottama', 'pushkara_navamsha', 'karakamsha', 'dashamsha'],
      related_sutra_keywords: ['नवमांश', 'नवांश', 'D9', 'विवाह वर्ग', 'navamsha', 'navamsa']
    },
    {
      id: 'dashamsha',
      sanskrit_term: 'दशमांश',
      pronunciation: 'Daśāṁśa (दशमांश / D10)',
      simple_hi: 'प्रत्येक राशि को 10 बराबर भागों (3° प्रत्येक) में बाँटकर बनाई जाने वाली वर्ग कुंडली को दशमांश (D10) कहते हैं, जिससे करियर और कर्मक्षेत्र देखा जाता है।',
      detailed_hi: 'बृहत्पाराशर होराशास्त्र के अनुसार दशमांश से जातक के ‘महत्फल’ अर्थात आजीविका, व्यवसाय, नौकरी, पदोन्नति, सामाजिक प्रतिष्ठा और कार्यस्थल के वातावरण का सूक्ष्म अध्ययन किया जाता है। विषम राशियों में गणना उसी राशि से और सम राशियों में उस राशि से नवम राशि से आरंभ होती है।',
      advanced_hi: 'D10 के अध्ययन में D1 के दशमेश की स्थिति D10 में देखना प्रथम कदम है। इसके साथ D10 का लग्न, दशम भाव (अधिकार/पद), छठा भाव (नौकरी/सेवा), सप्तम भाव (स्वतंत्र व्यापार/साझेदारी) और एकादश भाव (लाभ) की तुलना की जाती है। दशमांश के प्रत्येक अंश के अधिपति (दश दिग्पाल — इंद्र, अग्नि, यम आदि) कार्य की प्रकृति का सूक्ष्म संकेत देते हैं।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — षोडशवर्ग विवेचनाध्याय (दशमांश)',
        'फलदीपिका (मंत्रेश्वर) — वर्ग विचार',
        'संज्ञा विचार (कृष्ण कुमार) — दशमांश देवता प्रकरण'
      ],
      guruji_explanation_hi: 'नौकरी करनी चाहिए या व्यापार, प्रमोशन कब होगा, या काम में बदलाव कब आएगा—इन सवालों का सटीक जवाब D10 खोले बिना नहीं मिलता। D10 में छठा भाव बली हो तो सेवा/नौकरी और सप्तम बली हो तो स्वतंत्र व्यवसाय अधिक फलता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि D1 के दशमेश शनि D10 के दशम भाव में स्वराशि होकर बैठें और D10 लग्नेश भी केंद्र में हों, तो जातक अपने कार्यक्षेत्र में दीर्घकालिक नेतृत्व व उच्च प्रशासनिक पद पाता है।',
      real_chart_hook: 'सक्रिय कुंडली के 16-वर्ग खंड में D10 (दशमांश) खोलें और D10 लग्न, दशम भाव, 6ठे बनाम 7वें भाव तथा D1 के दशमेश की स्थिति देखें।',
      related_terms: ['navamsha', 'saptamsha', 'bhavesh', 'rajayoga'],
      related_sutra_keywords: ['दशमांश', 'D10', 'करियर', 'आजीविका', 'dashamsha', 'dasamsa']
    },
    {
      id: 'saptamsha',
      sanskrit_term: 'सप्तांश',
      pronunciation: 'Saptāṁśa (सप्तांश / D7)',
      simple_hi: 'प्रत्येक राशि को 7 बराबर भागों (4°17′08″ प्रत्येक) में बाँटकर बनने वाली वर्ग कुंडली को सप्तांश (D7) कहते हैं, जिससे संतान सुख का सूक्ष्म विचार होता है।',
      detailed_hi: 'पाराशरी षोडशवर्ग में सप्तांश का मुख्य विषय संतान, वंश-वृद्धि, संतान का स्वास्थ्य, शिक्षा व संतान से मिलने वाला सुख है। विषम राशियों में सप्तांश की गणना उसी राशि से और सम राशियों में उससे सातवीं राशि से प्रारंभ होती है। D1 के पंचमेश और संतान कारक गुरु की स्थिति D7 में देखना आवश्यक है।',
      advanced_hi: 'D7 में सप्तांश लग्न, पंचम भाव (प्रथम संतान), सप्तम भाव (द्वितीय संतान) और नवम भाव (तृतीय संतान) का क्रमबद्ध अध्ययन किया जाता है (सम लग्न में उल्टा क्रम लेने की परंपरा भी है)। यदि D1 में पंचम भाव पीड़ित दिखता हो किंतु D7 लग्न व पंचमेश शुभ व बली हों, तो चिकित्सकीय सहयोग या उचित समय पर संतान सुख की प्राप्ति हो जाती है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — षोडशवर्ग विवेचनाध्याय (सप्तांश)',
        'संज्ञा विचार (कृष्ण कुमार) — सप्तांश (क्षार, क्षीर आदि रस संज्ञा)',
        'फलदीपिका (मंत्रेश्वर) — संतान विचार प्रकरण'
      ],
      guruji_explanation_hi: 'संतान से जुड़ा कोई भी प्रश्न अत्यंत संवेदनशील होता है। केवल लग्न कुंडली देखकर कभी निराशाजनक बात न कहें—हमेशा पति-पत्नी दोनों की D1 के साथ सप्तांश (D7) और गुरु की स्थिति मिलाकर ही संतुलित मार्गदर्शन दें।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि D1 के पंचमेश और गुरु दोनों D7 के केंद्र या त्रिकोण में शुभ राशि में हों, तो जातक को गुणी व आज्ञाकारी संतान का सुख प्राप्त होता है।',
      real_chart_hook: 'सक्रिय कुंडली के 16-वर्ग खंड में D7 (सप्तांश) देखें—D7 लग्न, पंचम भाव, D1 के पंचमेश और गुरु की स्थिति जांचें।',
      related_terms: ['navamsha', 'dashamsha', 'karaka', 'bhavesh'],
      related_sutra_keywords: ['सप्तांश', 'D7', 'संतान सुख', 'पुत्र विचार', 'saptamsha', 'saptamsa']
    },
    {
      id: 'karakamsha',
      sanskrit_term: 'कारकांश',
      pronunciation: 'Kārakāṁśa (कारकांश)',
      simple_hi: 'जन्म कुंडली का आत्मकारक ग्रह नवमांश (D9) कुंडली में जिस राशि में स्थित होता है, उस राशि को कारकांश कहते हैं।',
      detailed_hi: 'कारकांश जैमिनी ज्योतिष और पाराशरी कारकांश अध्याय की केंद्रीय धुरी है। जब हम नवमांश कुंडली (या कुछ विद्वानों के अनुसार लग्न कुंडली में उसी राशि) को लग्न मानकर वहाँ से 12 भावों की गणना करते हैं, तो इसे कारकांश लग्न कहा जाता है। यह व्यक्ति की आत्मा की गहरी इच्छा, स्वाभाविक प्रतिभा, आध्यात्मिक झुकाव और आजीविका के सूक्ष्म झुकाव को प्रकट करता है।',
      advanced_hi: 'कारकांश से बारहवें भाव में स्थित ग्रह इष्ट देवता और मोक्ष मार्ग का संकेत देते हैं, जबकि कारकांश से दशम भाव कार्यक्षेत्र की दिशा और पंचम भाव विद्या-प्रतिभा बताता है। कारकांश पर पड़ने वाली जैमिनी राशि दृष्टियाँ और उसमें स्थित ग्रहों के योग जातक के गहरे जीवन-उद्देश्य को उजागर करते हैं।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — कारकांश फलाध्याय',
        'जैमिनी सूत्र — प्रथम अध्याय (कारकांश फल)',
        'फलदीपिका (मंत्रेश्वर) — आत्मकारक संदर्भ'
      ],
      guruji_explanation_hi: 'जन्म लग्न बताता है कि दुनिया आपको कैसे देखती है, और कारकांश बताता है कि आपकी आत्मा वास्तव में क्या चाहती है। जब व्यक्ति का करियर और जीवनशैली उसके कारकांश के अनुकूल होती है, तभी उसे सच्चा संतोष मिलता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली में बुध सर्वाधिक अंशों के साथ आत्मकारक हों और नवमांश (D9) में वे कन्या राशि में स्थित हों, तो कन्या राशि कारकांश कहलाएगी—जो लेखन, गणना, विश्लेषण और व्यापारिक कुशलता की प्रवृत्ति दर्शाती है।',
      real_chart_hook: 'सक्रिय कुंडली में पहले आत्मकारक ग्रह पहचानें, फिर D9 (नवमांश) में वह ग्रह जिस राशि में है उसे कारकांश मानकर उसके भावों का अवलोकन करें।',
      related_terms: ['atmakaraka', 'navamsha', 'karaka', 'vargottama'],
      related_sutra_keywords: ['कारकांश', 'स्वांश', 'इष्ट देवता', 'जैमिनी', 'karakamsha', 'swamsha']
    },
    {
      id: 'atmakaraka',
      sanskrit_term: 'आत्मकारक',
      pronunciation: 'Ātmakāraka (आत्मकारक / AK)',
      simple_hi: 'कुंडली में (सूर्य से शनि तक के 7 ग्रहों में से) जो ग्रह अपनी राशि में सर्वाधिक अंश (डिग्री) पर स्थित होता है, उसे आत्मकारक कहते हैं।',
      detailed_hi: 'जैमिनी और पाराशर की चर कारक पद्धति में ग्रहों को उनके राशिगत अंशों (0° से 30°) के अवरोही क्रम में सात (या राहु सहित आठ) चर कारक पद दिए जाते हैं। सबसे अधिक अंश वाला ग्रह ‘आत्मकारक’ (आत्मा का राजा) कहलाता है। इसके बाद अमात्यकारक (AmK), भ्रातृकारक, मातृकारक, पुत्रकारक, ज्ञातिकारक और दाराकारक आते हैं।',
      advanced_hi: 'आत्मकारक को कुंडली का राजा माना गया है—जिस प्रकार राजा की अनुमति के बिना मंत्री कुछ नहीं कर सकते, उसी प्रकार आत्मकारक की स्थिति और बल पूरे जीवन के उतार-चढ़ाव को नियंत्रित करता है। आत्मकारक और अमात्यकारक का शुभ संबंध जैमिनी राजयोग बनाता है। यदि आत्मकारक पीड़ित या नीच हो तो व्यक्ति को जीवन में गहरे आत्मिक पाठ व विनम्रता सीखनी पड़ती है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — चरकारक अध्याय',
        'जैमिनी सूत्र — प्रथम अध्याय (आत्मकारक विचार)'
      ],
      guruji_explanation_hi: 'आत्मकारक ग्रह आपकी कुंडली का ‘मुख्य शिक्षक’ है। वह जिस ग्रह के रूप में आता है, जीवन भर आपको उसी ग्रह के गुणों को साधने की परीक्षा और अवसर देता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली में सात ग्रहों में सर्वाधिक अंश शनि के हैं (मान लीजिए 28°42′), तो शनि आत्मकारक होंगे—जो जातक को अनुशासन, सेवा, न्याय और दीर्घकालिक कर्म-साधना की ओर प्रेरित करेंगे।',
      real_chart_hook: 'सक्रिय कुंडली में सूर्य से शनि तक के सातों ग्रहों के राशिगत अंश (0°–30°) की तुलना करें—जिस ग्रह के अंश सर्वाधिक हों, वही आत्मकारक है।',
      related_terms: ['karakamsha', 'karaka', 'navamsha'],
      related_sutra_keywords: ['आत्मकारक', 'चर कारक', 'अमात्यकारक', 'atmakaraka', 'chara karaka']
    },
    {
      id: 'pushkara_navamsha',
      sanskrit_term: 'पुष्कर नवमांश',
      pronunciation: 'Puṣkara Navāṁśa (पुष्कर नवमांश)',
      simple_hi: 'प्रत्येक राशि में दो विशेष अत्यंत शुभ नवांश खंड (3°20′ के) होते हैं, जिनमें स्थित ग्रह को पोषण, सौभाग्य और दोष-शमन की विशेष शक्ति मिलती है; इन्हें पुष्कर नवमांश कहते हैं।',
      detailed_hi: 'पुष्कर नवमांश सदैव शुभ ग्रहों (गुरु, शुक्र, चंद्र, बुध) के नवांशों में पड़ते हैं। प्रत्येक तत्व की राशियों के लिए ये निश्चित हैं: अग्नि राशियाँ (मेष, सिंह, धनु) में 7वाँ व 9वाँ नवांश (20°–23°20′ व 26°40′–30°); पृथ्वी राशियाँ (वृषभ, कन्या, मकर) में 3रा व 5वाँ नवांश (6°40′–10° व 13°20′–16°40′); वायु राशियाँ (मिथुन, तुला, कुंभ) में 6ठा व 8वाँ नवांश (16°40′–20° व 23°20′–26°40′); जल राशियाँ (कर्क, वृश्चिक, मीन) में 1ला व 3रा नवांश (0°–3°20′ व 6°40′–10°)।',
      advanced_hi: '‘पुष्कर’ का अर्थ है पोषण करने वाला। यदि कोई कमजोर, शत्रुराशि या यहाँ तक कि नीच का ग्रह भी पुष्कर नवमांश में आ जाए (जैसे तुला में 20°–23°20′ या कर्क में 0°–3°20′), तो उसके नकारात्मक प्रभाव में अद्भुत कोमलता आती है और वह समय आने पर शुभ व पोषक परिणाम देता है। मुहूर्त शास्त्र और जन्म कुंडली दोनों में पुष्कर नवमांश व पुष्कर भाग को अत्यंत श्रेष्ठ माना गया है।',
      classical_refs: [
        'संज्ञा विचार (कृष्ण कुमार) — पुष्कर नवांश एवं पुष्कर अंश प्रकरण',
        'मुहूर्त चिंतामणि एवं ज्योतिष रत्नाकर परंपरा — पुष्कर विचार',
        'फलदीपिका एवं दक्षिण भारतीय पारंपरिक नवांश पद्धति'
      ],
      guruji_explanation_hi: 'पुष्कर नवमांश कुंडली का ‘संजीवनी बिंदु’ है। कई बार कुंडली साधारण दिखती है, फिर भी जातक बड़ी आसानी से संकटों से निकल आता है—अक्सर उसके पीछे लग्न या दशानाथ का पुष्कर नवमांश में होना काम कर रहा होता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि मेष राशि में कोई ग्रह 21°30′ (7वाँ नवांश — तुला नवांश) पर स्थित है, तो वह पुष्कर नवमांश में कहलाएगा और अपने भाव व दशा में विशेष सौभाग्य व संरक्षण देगा।',
      real_chart_hook: 'सक्रिय कुंडली में लग्न व सभी ग्रहों के राशिगत अंश देखकर तत्व-आधारित पुष्कर नवमांश तालिका से मिलान करें।',
      related_terms: ['navamsha', 'vargottama', 'uchcha', 'neecha'],
      related_sutra_keywords: ['पुष्कर नवमांश', 'पुष्कर भाग', 'पुष्कर अंश', 'pushkara navamsha', 'pushkar']
    },
    {
      id: 'gajakesari_yoga',
      sanskrit_term: 'गजकेसरी योग',
      pronunciation: 'Gajakesarī Yoga (गजकेसरी योग)',
      simple_hi: 'जब जन्म कुंडली में गुरु, चंद्रमा से केंद्र (1, 4, 7 या 10वें भाव) में स्थित हों, तो ज्ञान, यश और विवेक देने वाला गजकेसरी योग बनता है।',
      detailed_hi: 'गज (हाथी — विशालता व ऐश्वर्य) और केसरी (सिंह — पराक्रम व नेतृत्व) के समान प्रभाव देने वाला यह योग चंद्रमा से गुरु के केंद्र संबंध पर आधारित है। शुद्ध गजकेसरी योग में गुरु पर किसी क्रूर ग्रह का गहन दूषण न हो, वे अस्त या नीच न हों और शुभ भावों (त्रिक भावों से मुक्त) में स्थित हों।',
      advanced_hi: 'लगभग एक-तिहाई कुंडलियों में चंद्र से केंद्र में गुरु दिख जाते हैं, परंतु सभी को समान फल नहीं मिलता। फल की ऊँचाई इस बात पर निर्भर करती है कि गुरु और चंद्र किस भाव के स्वामी हैं, दोनों का षड्बल व पक्षबल (शुक्ल पक्ष का चंद्र अधिक बली) कैसा है, और वे किस राशि में हैं (जैसे कर्क, धनु, मीन या वृषभ में बना योग अत्यंत श्रेष्ठ होता है)। इसका प्रमुख फल गुरु या चंद्र की दशा-अंतर्दशा में उभरता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — चंद्रयोगाध्याय',
        'फलदीपिका (मंत्रेश्वर) — चंद्रयोग व गजकेसरी योग प्रकरण',
        'सारावली (कल्याणवर्मा) — चंद्रयोग अध्याय'
      ],
      guruji_explanation_hi: 'गजकेसरी योग देखकर तुरंत बड़ी भविष्यवाणी करने से पहले तीन चीज़ें जांचें: चंद्रमा कितना बली (शुक्ल/कृष्ण पक्ष) है, गुरु अस्त या नीच तो नहीं हैं, और यह योग 6-8-12 में तो नहीं बन रहा। शुद्ध गजकेसरी व्यक्ति को स्थायी प्रतिष्ठा और सद्बुद्धि देता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि चंद्रमा लग्न (कर्क राशि) में स्वराशि हों और गुरु भी कर्क (उच्च) में साथ हों या दशम भाव (मेष) में स्थित हों, तो अत्यंत प्रबल गजकेसरी योग बनता है जो जातक को नेतृत्व व सम्मान दिलाता है।',
      real_chart_hook: 'सक्रिय कुंडली में चंद्रमा की राशि से गुरु की राशि गिनें—यदि अंतर 1, 4, 7 या 10 हो तो गजकेसरी योग की शुद्धता, पक्षबल और अस्त स्थिति जांचें।',
      related_terms: ['kendra', 'rajayoga', 'kemadruma_yoga', 'drishti'],
      related_sutra_keywords: ['गजकेसरी', 'चंद्र योग', 'गुरु चंद्र', 'gajakesari', 'gaja kesari']
    },
    {
      id: 'panchamahapurusha_yoga',
      sanskrit_term: 'पंचमहापुरुष योग',
      pronunciation: 'Pañcamahāpuruṣa Yoga (पंचमहापुरुष योग)',
      simple_hi: 'जब मंगल, बुध, गुरु, शुक्र या शनि में से कोई ग्रह अपनी स्वराशि या उच्च राशि में होकर लग्न से केंद्र (1, 4, 7, 10) में बैठता है, तो पंचमहापुरुष योग बनता है।',
      detailed_hi: 'पाँच ताराग्रहों से बनने वाले पाँच महापुरुष योग हैं: मंगल से ‘रुचक’ (साहस, नेतृत्व, भूमि), बुध से ‘भद्र’ (प्रखर बुद्धि, वाणी, व्यापार), गुरु से ‘हंस’ (ज्ञान, धर्म, यश), शुक्र से ‘मालव्य’ (सौंदर्य, कला, ऐश्वर्य, वाहन), और शनि से ‘शश’ (प्रशासन, जनसमर्थन, दीर्घ कर्मशक्ति)। सूर्य, चंद्र और राहु-केतु से यह योग नहीं बनता।',
      advanced_hi: 'इस योग के पूर्ण फलित होने के लिए संबंधित ग्रह का सूर्य से अस्त न होना, सूर्य/चंद्र के साथ अत्यधिक पीड़ित न होना और नवमांश (D9) में अपनी शक्ति बनाए रखना आवश्यक है। यदि एक ही कुंडली में दो या अधिक पंचमहापुरुष योग शुद्ध रूप से बनें, तो जातक अपने क्षेत्र में विशिष्ट कीर्ति स्थापित करता है। कुछ विद्वान चंद्र-केंद्र से भी इसका आंशिक प्रभाव देखते हैं, पर मुख्य आधार लग्न-केंद्र ही है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — पंचमहापुरुष योगाध्याय',
        'बृहज्जातक (वराहमिहिर) — महापुरुष योग प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — महापुरुष योगाध्याय'
      ],
      guruji_explanation_hi: 'पंचमहापुरुष योग व्यक्ति के व्यक्तित्व में उस ग्रह की ‘रॉयल क्वालिटी’ भर देता है—जैसे हंस योग में सात्विक तेज और मालव्य योग में स्वाभाविक आकर्षण व सुख। बस इतना जांच लें कि वह ग्रह अस्त न हो और नवांश में नीच न हुआ हो।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि कर्क लग्न की कुंडली में गुरु लग्न (कर्क राशि — उच्च) में हों तो ‘हंस महापुरुष योग’ और शनि चतुर्थ भाव (तुला राशि — उच्च) में हों तो ‘शश महापुरुष योग’ का निर्माण होता है।',
      real_chart_hook: 'सक्रिय कुंडली के केंद्र भावों (1, 4, 7, 10) में देखें कि क्या मंगल, बुध, गुरु, शुक्र या शनि अपनी स्वराशि या उच्च राशि में बिना अस्त हुए स्थित हैं।',
      related_terms: ['kendra', 'uchcha', 'rajayoga', 'navamsha'],
      related_sutra_keywords: ['पंचमहापुरुष', 'रुचक', 'भद्र', 'हंस', 'मालव्य', 'शश', 'panchamahapurusha']
    },
    {
      id: 'grahan_yoga',
      sanskrit_term: 'ग्रहण योग',
      pronunciation: 'Grahaṇa Yoga (ग्रहण योग)',
      simple_hi: 'जब जन्म कुंडली में सूर्य या चंद्रमा की युति राहु अथवा केतु के साथ एक ही भाव में होती है, तो इसे ग्रहण योग कहते हैं।',
      detailed_hi: 'सूर्य आत्मा, पिता व आत्मविश्वास के कारक हैं और चंद्रमा मन व माता के। जब राहु या केतु इनके निकट (विशेषकर 10°–12° के भीतर) बैठते हैं, तो सूर्य-ग्रहण योग में आत्मविश्वास में उतार-चढ़ाव, पिता/अधिकारियों से वैचारिक दूरी या यश में देरी, तथा चंद्र-ग्रहण योग में मानसिक चंचलता, अज्ञात चिंता या भावनात्मक संवेदनशीलता देखने को मिलती है।',
      advanced_hi: 'ग्रहण योग का नकारात्मक प्रभाव तभी तीव्र होता है जब अंशों की निकटता बहुत कम हो और उस युति पर गुरु या किसी बली शुभ ग्रह की दृष्टि न हो। इसका एक अत्यंत सकारात्मक पक्ष भी है: चंद्र-राहु या सूर्य-राहु युति व्यक्ति को असाधारण कल्पनाशक्ति, शोध-दृष्टि, मीडिया/तकनीक/विदेश से जुड़ाव और लीक से हटकर सोचने की क्षमता देती है—बशर्ते जातक मन को अनुशासित रखे।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — राहु-केतु युति व अरिष्ट प्रकरण',
        'फलदीपिका (मंत्रेश्वर) — राहु-केतु फल विचार',
        'सारावली (कल्याणवर्मा) — ग्रहयोग प्रकरण'
      ],
      guruji_explanation_hi: 'ग्रहण योग का अर्थ ‘अभिशाप’ नहीं, बल्कि मन या अहं पर धुंध छाने जैसा है। यदि गुरु की दृष्टि हो या जातक नियमित ध्यान, सूर्य अर्घ्य व स्पष्ट दिनचर्या अपनाए, तो यही राहु-केतु उसे गहन अंतर्दृष्टि और बड़ा मंच दे देते हैं।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी कुंडली के चतुर्थ भाव में चंद्रमा (14°) और राहु (17°) साथ हों और गुरु की दृष्टि न हो, तो जातक को अनावश्यक ओवरथिंकिंग व नींद में बेचैनी का अनुभव हो सकता है, जिसे मानसिक अनुशासन से सँभाला जाता है।',
      real_chart_hook: 'सक्रिय कुंडली में देखें कि क्या सूर्य या चंद्र के साथ राहु या केतु एक ही भाव में हैं, उनके अंशों का अंतर कितना है और क्या गुरु की दृष्टि प्राप्त है।',
      related_terms: ['yuti', 'kaalsarpa_yoga', 'drishti', 'kemadruma_yoga'],
      related_sutra_keywords: ['ग्रहण योग', 'सूर्य राहु', 'चंद्र राहु', 'सूर्य केतु', 'चंद्र केतु', 'grahan yoga']
    },
    {
      id: 'kemadruma_yoga',
      sanskrit_term: 'केमद्रुम योग',
      pronunciation: 'Kemadruma Yoga (केमद्रुम योग)',
      simple_hi: 'जब जन्म कुंडली में चंद्रमा से दूसरे और बारहवें—दोनों भावों में कोई ग्रह (सूर्य, राहु व केतु को छोड़कर) न हो और चंद्र के साथ भी कोई ग्रह न हो, तो केमद्रुम योग बनता है।',
      detailed_hi: 'चंद्रमा मन और भावनात्मक सहारे का कारक है। जब चंद्रमा के दोनों ओर (2रा व 12वाँ भाव) खाली होते हैं, तो व्यक्ति भीतर से अकेलापन, अनिश्चितता या भावनात्मक सहयोग की कमी महसूस कर सकता है—भले ही बाहरी रूप से उसके पास साधन हों। इसे शास्त्रीय चंद्रयोगों में एक अशुभ योग माना गया है।',
      advanced_hi: 'केमद्रुम योग का भंग अत्यंत महत्वपूर्ण है और अधिकांश कुंडलियों में भंग मिल जाता है: यदि लग्न से केंद्र (1, 4, 7, 10) में कोई ग्रह स्थित हो, या चंद्रमा से केंद्र में कोई ग्रह हो, या चंद्रमा पर गुरु की शुभ दृष्टि हो, या चंद्रमा स्वयं उच्च/स्वराशि/शुक्ल पक्ष का बली हो, तो केमद्रुम का कठोर दोष भंग होकर ‘कल्पद्रुम’ जैसा संबल मिल जाता है। फिर भी हल्की अंतर्मुखता या आत्मनिर्भर स्वभाव बना रह सकता है।',
      classical_refs: [
        'बृहत्पाराशर होराशास्त्र (BPHS) — चंद्रयोगाध्याय (केमद्रुम व भंग)',
        'बृहज्जातक (वराहमिहिर) — चंद्रयोगाध्याय',
        'फलदीपिका (मंत्रेश्वर) — चंद्रयोग व केमद्रुम भंग प्रकरण'
      ],
      guruji_explanation_hi: 'केमद्रुम देखकर कभी यह मत कहें कि व्यक्ति दरिद्र हो जाएगा—शास्त्रों में इसके स्पष्ट भंग नियम हैं। व्यावहारिक रूप से इसका अर्थ इतना है कि ऐसा व्यक्ति अपने निर्णय स्वयं लेता है और भीड़ में भी भीतर से थोड़ा एकाकी महसूस कर सकता है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि चंद्रमा वृश्चिक (पंचम भाव) में अकेला हो और चौथे व छठे भाव में मंगल से शनि तक कोई ग्रह न हो, तो केमद्रुम बनता है; किंतु यदि लग्न या दशम भाव में गुरु या बुध स्थित हों, तो इसका कठोर दोष भंग हो जाता है।',
      real_chart_hook: 'सक्रिय कुंडली में चंद्रमा के भाव, उससे 2रे और 12वें भाव में ग्रहों की उपस्थिति जांचें, फिर लग्न व चंद्र से केंद्र में ग्रहों से भंग की पुष्टि करें।',
      related_terms: ['gajakesari_yoga', 'grahan_yoga', 'kendra'],
      related_sutra_keywords: ['केमद्रुम', 'केमद्रुम भंग', 'चंद्र योग', 'kemadruma']
    },
    {
      id: 'sade_sati',
      sanskrit_term: 'साढ़े साती',
      pronunciation: 'Sāḍhe Sātī (शनि की साढ़े साती)',
      simple_hi: 'जब गोचर में शनि जन्म चंद्रमा से 12वीं, 1ली (जन्म राशि) और 2री राशि से होकर लगभग 7.5 वर्ष तक संचरण करते हैं, तो इस अवधि को साढ़े साती कहते हैं।',
      detailed_hi: 'शनि एक राशि में लगभग ढाई वर्ष रहते हैं, अतः तीन राशियों (चंद्र से 12वाँ, 1ला, 2रा) को पार करने में लगभग साढ़े सात वर्ष लगते हैं। इसके तीन चरण होते हैं: प्रथम चरण (उदय — व्यय व नई जिम्मेदारियाँ), द्वितीय चरण (शिखर — मानसिक दबाव, कड़ी परीक्षा व रूपांतरण), और तृतीय चरण (अस्त — स्थिरता व मेहनत का प्रतिफल)।',
      advanced_hi: 'साढ़े साती सभी के लिए कष्टकारी नहीं होती—यह सबसे बड़ी भ्रांति है। इसका वास्तविक फल चार बातों से तय होता है: (1) जन्म कुंडली में शनि योगकारक/शुभ है या अकारक, (2) वर्तमान महादशा-अंतर्दशा कैसी चल रही है, (3) चंद्र से 12वें, 1ले व 2रे भाव में शनि के भिन्नाष्टकवर्ग (BAV) बिंदु कितने हैं (4+ बिंदु होने पर साढ़े साती पद व संपत्ति भी देती है), और (4) शनि का पाया (स्वर्ण, रजत, ताम्र, लौह मूर्ति)।',
      classical_refs: [
        'फलदीपिका (मंत्रेश्वर) — गोचराध्याय (शनि गोचर विचार)',
        'बृहत्संहिता एवं पारंपरिक गोचर शास्त्र — शनि संचरण व मूर्ति निर्णय',
        'अष्टकवर्ग परंपरा — शनि भिन्नाष्टकवर्ग गोचर परीक्षण'
      ],
      guruji_explanation_hi: 'साढ़े साती सजा नहीं, बल्कि शनिदेव का ‘अनुशासन विद्यालय’ है। जो व्यक्ति इस समय ईमानदारी, नियमित परिश्रम और विनम्रता से चलता है, साढ़े साती उसे तपाकर सोना बना देती है और जाते-जाते स्थायी उपलब्धि देकर जाती है।',
      illustrative_example: 'उदाहरण (Illustrative Example): यदि किसी जातक की जन्म चंद्र राशि मेष है, तो जब गोचर के शनि मीन (12वाँ), मेष (1ला) और वृषभ (2रा) राशियों में रहेंगे, तब उसकी साढ़े साती के क्रमशः प्रथम, द्वितीय व तृतीय चरण चलेंगे।',
      real_chart_hook: 'सक्रिय कुंडली में जन्म चंद्र राशि देखें और वर्तमान गोचर शनि की राशि से अंतर (12, 1 या 2) तथा उन राशियों में शनि के BAV बिंदु जांचें।',
      related_terms: ['gochar', 'ashtakavarga', 'vimshottari_dasha', 'yogakaraka'],
      related_sutra_keywords: ['साढ़े साती', 'शनि गोचर', 'ढैय्या', 'शनि साढ़े साती', 'sade sati', 'shani transit']
    }
  ];

  function normalizeLevel(level) {
    const l = String(level || 'simple').trim().toLowerCase();
    if (l === 'simple' || l === 'student' || l === 'advanced' || l === 'classical' || l === 'example') {
      return l;
    }
    return 'simple';
  }

  /**
   * Returns a level-specific explanation payload for any Shabd Kosh term.
   * Supports all 5 levels: 'simple' | 'student' | 'advanced' | 'classical' | 'example'
   */
  function getTermExplanationByLevel(term, level) {
    if (!term || typeof term !== 'object') {
      return {
        level: normalizeLevel(level),
        label_hi: 'सरल (आरंभिक)',
        heading_hi: '',
        body_hi: '',
        secondary_hi: '',
        bullets: []
      };
    }

    const lv = normalizeLevel(level);
    switch (lv) {
      case 'simple':
        return {
          level: 'simple',
          label_hi: 'सरल (आरंभिक)',
          heading_hi: `${term.sanskrit_term} — सरल परिचय`,
          body_hi: term.simple_hi,
          secondary_hi: term.guruji_explanation_hi,
          bullets: []
        };
      case 'student':
        return {
          level: 'student',
          label_hi: 'विद्यार्थी स्तर',
          heading_hi: `${term.sanskrit_term} — विस्तृत शास्त्रीय विधि`,
          body_hi: term.detailed_hi,
          secondary_hi: term.guruji_explanation_hi,
          bullets: Array.isArray(term.related_terms) ? term.related_terms : []
        };
      case 'advanced':
        return {
          level: 'advanced',
          label_hi: 'गहन फलादेश',
          heading_hi: `${term.sanskrit_term} — सूक्ष्म अपवाद व गहन विश्लेषण`,
          body_hi: term.advanced_hi,
          secondary_hi: term.guruji_explanation_hi,
          bullets: [term.real_chart_hook].filter(Boolean)
        };
      case 'classical':
        return {
          level: 'classical',
          label_hi: 'शास्त्रीय संदर्भ',
          heading_hi: `${term.sanskrit_term} — प्रामाणिक ग्रंथ आधार`,
          body_hi: term.detailed_hi,
          secondary_hi: `संबंधित सूत्र खोज शब्द: ${(term.related_sutra_keywords || []).join(', ')}`,
          bullets: Array.isArray(term.classical_refs) ? term.classical_refs : []
        };
      case 'example':
        return {
          level: 'example',
          label_hi: 'उदाहरण व कुंडली जांच',
          heading_hi: `${term.sanskrit_term} — व्यावहारिक उदाहरण व जांच विधि`,
          body_hi: term.illustrative_example,
          secondary_hi: term.real_chart_hook,
          bullets: [term.guruji_explanation_hi].filter(Boolean)
        };
      default:
        return {
          level: 'simple',
          label_hi: 'सरल (आरंभिक)',
          heading_hi: `${term.sanskrit_term} — सरल परिचय`,
          body_hi: term.simple_hi,
          secondary_hi: term.guruji_explanation_hi,
          bullets: []
        };
    }
  }

  function searchShabdKoshTerms(terms, query) {
    const list = Array.isArray(terms) ? terms : SHABD_KOSH_TERMS;
    const q = String(query || '').trim().toLowerCase();
    if (!q) return list;
    return list.filter(t => {
      const hay = [
        t.id,
        t.sanskrit_term,
        t.pronunciation,
        t.simple_hi,
        t.detailed_hi,
        ...(Array.isArray(t.related_sutra_keywords) ? t.related_sutra_keywords : []),
        ...(Array.isArray(t.classical_refs) ? t.classical_refs : [])
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  function getShabdKoshTermById(id, terms) {
    const list = Array.isArray(terms) ? terms : SHABD_KOSH_TERMS;
    if (!id) return list[0] || null;
    return list.find(t => t.id === id) || list[0] || null;
  }

  const api = {
    REQUIRED_TERM_FIELDS,
    EXPLANATION_LEVELS,
    SHABD_KOSH_TERMS,
    getTermExplanationByLevel,
    searchShabdKoshTerms,
    getShabdKoshTermById
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (global && typeof global === 'object') {
    global.ShabdKoshData = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));

  };
  _factories["./classic-report-calc"] = function (require, module, exports) {
'use strict';

/**
 * Classical Hindi Kundli Report Calculations
 * Pure derivations from a Vedic chart object (compatible with vedic-engine.js & shastra-calc.js):
 *  1. computeAvakahadaChakra(chart)
 *  2. computeLuckyAndGhatak(chart)
 *  3. computeMangalAndKaalSarp(chart)
 *  4. computeSadeSatiTimeline(chart, startYear = 2008, years = 90)
 *  5. computePlanetaryConsiderationsHi(chart)
 */

const RASHI_NAMES_HI = [
  null,
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
];

const SIGN_LORDS = [
  null,
  'Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me',
  'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'
];

const PLANET_NAME_HI = {
  Asc: 'लग्न',
  Su: 'सूर्य',
  Mo: 'चन्द्र',
  Ma: 'मंगल',
  Me: 'बुध',
  Ju: 'गुरु',
  Ve: 'शुक्र',
  Sa: 'शनि',
  Ra: 'राहु',
  Ke: 'केतु'
};

const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

const NAKSHATRA_NAMES_HI = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा',
  'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वभाद्रपद', 'उत्तरभाद्रपद', 'रेवती'
];

const NAK_LORDS = [
  'Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me',
  'Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me',
  'Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'
];

const NAK_YONI = [
  'अश्व', 'गज', 'मेष', 'सर्प', 'सर्प', 'श्वान', 'मार्जार', 'मेष', 'मार्जार',
  'मूषक', 'मूषक', 'गौ', 'महिष', 'व्याघ्र', 'महिष', 'व्याघ्र', 'मृग', 'मृग',
  'श्वान', 'वानर', 'नकुल', 'वानर', 'सिंह', 'अश्व', 'सिंह', 'गौ', 'गज'
];

const NAK_GANA = [
  'देव', 'मनुष्य', 'राक्षस', 'मनुष्य', 'देव', 'मनुष्य', 'देव', 'देव', 'राक्षस',
  'राक्षस', 'मनुष्य', 'मनुष्य', 'देव', 'राक्षस', 'देव', 'राक्षस', 'देव', 'राक्षस',
  'राक्षस', 'मनुष्य', 'मनुष्य', 'देव', 'राक्षस', 'राक्षस', 'मनुष्य', 'मनुष्य', 'देव'
];

const NAK_NADI = [
  'आदि', 'मध्य', 'अन्त्य', 'अन्त्य', 'मध्य', 'आदि', 'आदि', 'मध्य', 'अन्त्य',
  'अन्त्य', 'मध्य', 'आदि', 'आदि', 'मध्य', 'अन्त्य', 'अन्त्य', 'मध्य', 'आदि',
  'आदि', 'मध्य', 'अन्त्य', 'अन्त्य', 'मध्य', 'आदि', 'आदि', 'मध्य', 'अन्त्य'
];

const NAK_PAYA = [
  'स्वर्ण', 'चाँदी', 'ताँबा', 'ताँबा', 'ताँबा', 'ताँबा', 'ताँबा', 'ताँबा', 'ताँबा',
  'चाँदी', 'चाँदी', 'चाँदी', 'चाँदी', 'चाँदी', 'ताँबा', 'ताँबा', 'ताँबा', 'लोहा',
  'लोहा', 'लोहा', 'लोहा', 'लोहा', 'चाँदी', 'चाँदी', 'चाँदी', 'चाँदी', 'स्वर्ण'
];

const VARNA_BY_SIGN = [
  null,
  'क्षत्रिय', 'वैश्य', 'शूद्र', 'ब्राह्मण',
  'क्षत्रिय', 'वैश्य', 'शूद्र', 'ब्राह्मण',
  'क्षत्रिय', 'वैश्य', 'शूद्र', 'ब्राह्मण'
];

const VASHYA_BY_SIGN = [
  null,
  'चतुष्पद', 'चतुष्पद', 'मानव', 'जलचर',
  'वनचर', 'मानव', 'मानव', 'कीट',
  'मानव/चतुष्पद', 'जलचर/चतुष्पद', 'मानव', 'जलचर'
];

const DIGNITY_RULES = {
  Su: { ex: 1, deb: 7, mt: [5, 0, 20], own: [5] },
  Mo: { ex: 2, deb: 8, mt: [2, 3, 30], own: [4] },
  Ma: { ex: 10, deb: 4, mt: [1, 0, 12], own: [1, 8] },
  Me: { ex: 6, deb: 12, mt: [6, 15, 20], own: [3, 6] },
  Ju: { ex: 4, deb: 10, mt: [9, 0, 10], own: [9, 12] },
  Ve: { ex: 12, deb: 6, mt: [7, 0, 15], own: [2, 7] },
  Sa: { ex: 7, deb: 1, mt: [11, 0, 20], own: [10, 11] },
  Ra: { ex: 2, deb: 8, mt: [6, 0, 30], own: [11] },
  Ke: { ex: 8, deb: 2, mt: [12, 0, 30], own: [8] }
};

const NAT_FRIENDS = {
  Su: { F: ['Mo', 'Ma', 'Ju'], E: ['Ve', 'Sa'], N: ['Me'] },
  Mo: { F: ['Su', 'Me'], E: [], N: ['Ma', 'Ju', 'Ve', 'Sa'] },
  Ma: { F: ['Su', 'Mo', 'Ju'], E: ['Me'], N: ['Ve', 'Sa'] },
  Me: { F: ['Su', 'Ve'], E: ['Mo'], N: ['Ma', 'Ju', 'Sa'] },
  Ju: { F: ['Su', 'Mo', 'Ma'], E: ['Me', 'Ve'], N: ['Sa'] },
  Ve: { F: ['Me', 'Sa'], E: ['Su', 'Mo'], N: ['Ma', 'Ju'] },
  Sa: { F: ['Me', 'Ve'], E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
  Ra: { F: ['Ve', 'Sa', 'Me'], E: ['Su', 'Mo', 'Ma'], N: ['Ju'] },
  Ke: { F: ['Ma', 'Ve', 'Sa'], E: ['Su', 'Mo'], N: ['Me', 'Ju'] }
};

function norm360(deg) {
  return ((deg % 360) + 360) % 360;
}

function formatDMS(deg) {
  const d = Math.max(0, Number(deg) || 0);
  let D = Math.floor(d);
  const rem = (d - D) * 60;
  let M = Math.floor(rem);
  let S = Math.round((rem - M) * 60);
  if (S === 60) { S = 0; M += 1; }
  if (M === 60) { M = 0; D += 1; }
  return `${String(D).padStart(2, '0')}°${String(M).padStart(2, '0')}'${String(S).padStart(2, '0')}"`;
}

function getSignNum(obj) {
  if (!obj) return 1;
  if (obj.signNum >= 1 && obj.signNum <= 12) return obj.signNum;
  if (Number.isFinite(obj.longitudeDeg)) return Math.floor(norm360(obj.longitudeDeg) / 30) + 1;
  return 1;
}

function getHouseFrom(baseSign, targetSign) {
  return ((targetSign - baseSign + 12) % 12) + 1;
}

function getPlanetDignityCode(chart, code) {
  const p = chart.planets?.[code];
  if (!p) return 'neutral';
  if (p.dignity?.code) return p.dignity.code;

  const signNum = getSignNum(p);
  const deg = Number.isFinite(p.signDegree) ? p.signDegree : (norm360(p.longitudeDeg || 0) % 30);
  const rule = DIGNITY_RULES[code];
  if (!rule) return 'neutral';
  if (signNum === rule.ex) {
    if (code === 'Mo' && deg >= 3) return 'mooltrikona';
    return 'exalted';
  }
  if (signNum === rule.deb) return 'debilitated';
  if (rule.mt && signNum === rule.mt[0] && deg >= rule.mt[1] && deg < rule.mt[2]) return 'mooltrikona';
  if (rule.own.includes(signNum)) return 'own';

  const lord = SIGN_LORDS[signNum];
  const natCfg = NAT_FRIENDS[code];
  if (natCfg.F.includes(lord)) return 'friend';
  if (natCfg.E.includes(lord)) return 'enemy';
  return 'neutral';
}

function getOwnedHouses(lagnaSignNum, planetCode) {
  const houses = [];
  for (let h = 1; h <= 12; h++) {
    const signNum = ((lagnaSignNum - 1 + h - 1) % 12) + 1;
    if (SIGN_LORDS[signNum] === planetCode) houses.push(h);
  }
  return houses;
}

function getVedicAspectsFromHouse(planetCode, houseNum) {
  const addH = (offset) => ((houseNum - 1 + offset - 1) % 12) + 1;
  const targets = [addH(7)];
  if (planetCode === 'Ma') targets.push(addH(4), addH(8));
  else if (planetCode === 'Ju') targets.push(addH(5), addH(9));
  else if (planetCode === 'Sa') targets.push(addH(3), addH(10));
  else if (planetCode === 'Ra' || planetCode === 'Ke') targets.push(addH(5), addH(9));
  return [...new Set(targets)].sort((a, b) => a - b);
}

// ---------------------------------------------------------------------------
// 1. computeAvakahadaChakra(chart)
// ---------------------------------------------------------------------------
function computeAvakahadaChakra(chart) {
  if (!chart || !chart.lagna || !chart.planets?.Mo) {
    throw new Error('Valid chart with lagna and Moon is required.');
  }

  const lagna = chart.lagna;
  const moon = chart.planets.Mo;
  const sun = chart.planets.Su;
  const av = chart.avakahada || {};

  const lagnaSignNum = getSignNum(lagna);
  const moonSignNum = getSignNum(moon);
  const sunSignNum = sun ? getSignNum(sun) : 1;

  const nakNum = moon.nakshatraNum || (Math.min(26, Math.floor(norm360(moon.longitudeDeg || 0) / (360 / 27))) + 1);
  const nakIdx = nakNum - 1;
  const pada = moon.pada || (Math.min(4, Math.floor((norm360(moon.longitudeDeg || 0) % (360 / 27)) / (360 / 108)) + 1));
  const nakNameHi = moon.nakshatraHi || NAKSHATRA_NAMES_HI[nakIdx];
  const nakLordCode = moon.nakshatraLord || NAK_LORDS[nakIdx];

  // Dasha Bhogya (Balance of Vimshottari at birth)
  let dashaBhogya = '';
  if (chart.vimshottari && Number.isFinite(chart.vimshottari.balanceAtBirthYears)) {
    const bal = Math.max(0, chart.vimshottari.balanceAtBirthYears);
    const y = Math.floor(bal);
    const remM = (bal - y) * 12;
    const m = Math.floor(remM);
    const d = Math.round((remM - m) * 30);
    const birthMdCode = chart.vimshottari.mahadashas?.[0]?.lordCode || nakLordCode;
    const birthMdHi = PLANET_NAME_HI[birthMdCode] || birthMdCode;
    dashaBhogya = `${birthMdHi} ${y} वर्ष ${m} माह ${d} दिन`;
  } else if (chart.panchang?.dashaBalanceHi) {
    dashaBhogya = chart.panchang.dashaBalanceHi;
  }

  const lagnaLordCode = SIGN_LORDS[lagnaSignNum];
  const rashiLordCode = SIGN_LORDS[moonSignNum];

  const ayanamsa = chart.meta?.ayanamsaDms
    || (Number.isFinite(chart.meta?.ayanamsaValue) ? formatDMS(chart.meta.ayanamsaValue) : '—');

  return {
    paya: av.nakshatraPaya || NAK_PAYA[nakIdx],
    varna: av.varna || VARNA_BY_SIGN[moonSignNum],
    yoni: av.yoni || NAK_YONI[nakIdx],
    gana: av.gana || NAK_GANA[nakIdx],
    vashya: av.vashya || VASHYA_BY_SIGN[moonSignNum],
    nadi: av.nadi || NAK_NADI[nakIdx],
    dashaBhogya,
    lagna: lagna.signHi || RASHI_NAMES_HI[lagnaSignNum],
    lagnaLord: PLANET_NAME_HI[lagnaLordCode],
    rashi: av.rashi || moon.signHi || RASHI_NAMES_HI[moonSignNum],
    rashiLord: av.rashiLord || PLANET_NAME_HI[rashiLordCode],
    nakshatraPada: `${nakNameHi}-${pada}`,
    nakshatraLord: PLANET_NAME_HI[nakLordCode],
    suryaRashiHindu: sun ? (sun.signHi || RASHI_NAMES_HI[sunSignNum]) : '—',
    ayanamsa
  };
}

// ---------------------------------------------------------------------------
// 2. computeLuckyAndGhatak(chart)
// ---------------------------------------------------------------------------
const GHATAK_CHAKRA_BY_RASHI = {
  1:  { din: 'रविवार',   karan: 'बव',    lagna: 'मेष',    maas: 'कार्तिक',  nakshatra: 'मघा',       prahar: 1, rashi: 'मेष',    tithi: '1, 6, 11', yoga: 'विष्कुम्भ', graha: 'सूर्य' },
  2:  { din: 'शनिवार',  karan: 'कौलव',  lagna: 'वृषभ',   maas: 'मार्गशीर्ष', nakshatra: 'हस्त',      prahar: 4, rashi: 'कन्या',  tithi: '5, 10, 15', yoga: 'व्याघात',   graha: 'बृहस्पति' },
  3:  { din: 'सोमवार',  karan: 'गरिज',  lagna: 'मिथुन',  maas: 'आषाढ़',   nakshatra: 'स्वाती',    prahar: 3, rashi: 'कुम्भ',  tithi: '2, 7, 12', yoga: 'परिघ',     graha: 'चन्द्र' },
  4:  { din: 'बुधवार',  karan: 'विष्टि', lagna: 'कर्क',    maas: 'पौष',     nakshatra: 'अनुराधा',   prahar: 2, rashi: 'सिंह',   tithi: '2, 7, 12', yoga: 'वैधृति',   graha: 'बुध' },
  5:  { din: 'शनिवार',  karan: 'तैतिल', lagna: 'सिंह',    maas: 'माघ',     nakshatra: 'मूल',       prahar: 1, rashi: 'मकर',    tithi: '3, 8, 13', yoga: 'शूल',      graha: 'शनि' },
  6:  { din: 'शनिवार',  karan: 'वणिज',  lagna: 'कन्या',   maas: 'भाद्रपद',  nakshatra: 'श्रवण',     prahar: 4, rashi: 'वृषभ',   tithi: '5, 10, 15', yoga: 'इन्द्र',    graha: 'मंगल' },
  7:  { din: 'गुरुवार',  karan: 'बालव',  lagna: 'तुला',    maas: 'माघ',     nakshatra: 'शतभिषा',   prahar: 3, rashi: 'धनु',    tithi: '4, 9, 14', yoga: 'गण्ड',     graha: 'शनि' },
  8:  { din: 'शुक्रवार', karan: 'गरिज',  lagna: 'वृश्चिक', maas: 'आश्विन',   nakshatra: 'रेवती',     prahar: 1, rashi: 'वृषभ',   tithi: '1, 6, 11', yoga: 'ब्रह्म',    graha: 'बुध' },
  9:  { din: 'शुक्रवार', karan: 'तैतिल', lagna: 'धनु',     maas: 'चैत्र',    nakshatra: 'अश्विनी',   prahar: 2, rashi: 'मीन',    tithi: '3, 8, 13', yoga: 'वज्र',     graha: 'शुक्र' },
  10: { din: 'मंगलवार', karan: 'कौलव',  lagna: 'मकर',    maas: 'वैशाख',   nakshatra: 'रोहिणी',    prahar: 4, rashi: 'सिंह',   tithi: '4, 9, 14', yoga: 'अतिगण्ड',  graha: 'मंगल' },
  11: { din: 'गुरुवार',  karan: 'बव',    lagna: 'कुम्भ',   maas: 'ज्येष्ठ',   nakshatra: 'आर्द्रा',   prahar: 3, rashi: 'धनु',    tithi: '4, 9, 14', yoga: 'व्यतीपात', graha: 'गुरु' },
  12: { din: 'शुक्रवार', karan: 'बालव',  lagna: 'मीन',    maas: 'फाल्गुन',  nakshatra: 'आश्लेषा',   prahar: 2, rashi: 'धनु',    tithi: '5, 10, 15', yoga: 'हर्षण',    graha: 'शुक्र' }
};

const LUCKY_BY_LAGNA = {
  1:  { shubhAnk: [1, 3, 9], ashubhAnk: [5, 7, 8], bhagyashaliDin: ['मंगलवार', 'रविवार', 'गुरुवार'], shubhGraha: ['मंगल', 'सूर्य', 'गुरु'], mitraRashi: ['सिंह', 'धनु', 'कर्क'], shubhLagna: ['मेष', 'सिंह', 'धनु', 'कर्क'], dhatu: 'ताँबा / सुवर्ण', ratna: 'मूंगा, माणिक्य' },
  2:  { shubhAnk: [2, 6, 7], ashubhAnk: [1, 3, 9], bhagyashaliDin: ['शुक्रवार', 'शनिवार', 'बुधवार'], shubhGraha: ['शुक्र', 'शनि', 'बुध'], mitraRashi: ['कन्या', 'मकर', 'तुला'], shubhLagna: ['वृषभ', 'कन्या', 'मकर', 'तुला'], dhatu: 'चाँदी / प्लेटिनम', ratna: 'हीरा, नीलम' },
  3:  { shubhAnk: [3, 5, 6], ashubhAnk: [2, 8, 9], bhagyashaliDin: ['बुधवार', 'शुक्रवार', 'शनिवार'], shubhGraha: ['बुध', 'शुक्र', 'शनि'], mitraRashi: ['तुला', 'कुम्भ', 'कन्या'], shubhLagna: ['मिथुन', 'तुला', 'कुम्भ', 'कन्या'], dhatu: 'काँसा / चाँदी', ratna: 'पन्ना, हीरा' },
  4:  { shubhAnk: [2, 7, 9], ashubhAnk: [4, 6, 8], bhagyashaliDin: ['सोमवार', 'मंगलवार', 'गुरुवार'], shubhGraha: ['चन्द्र', 'मंगल', 'गुरु'], mitraRashi: ['वृश्चिक', 'मीन', 'धनु'], shubhLagna: ['कर्क', 'वृश्चिक', 'मीन', 'मेष'], dhatu: 'चाँदी', ratna: 'मोती, मूंगा' },
  5:  { shubhAnk: [1, 3, 9], ashubhAnk: [4, 6, 8], bhagyashaliDin: ['रविवार', 'मंगलवार', 'गुरुवार'], shubhGraha: ['सूर्य', 'मंगल', 'गुरु'], mitraRashi: ['मेष', 'धनु', 'वृश्चिक'], shubhLagna: ['सिंह', 'मेष', 'धनु', 'वृश्चिक'], dhatu: 'सुवर्ण', ratna: 'माणिक्य, पुखराज' },
  6:  { shubhAnk: [5, 6, 8], ashubhAnk: [1, 2, 9], bhagyashaliDin: ['बुधवार', 'शुक्रवार', 'शनिवार'], shubhGraha: ['बुध', 'शुक्र', 'शनि'], mitraRashi: ['वृषभ', 'मकर', 'मिथुन'], shubhLagna: ['कन्या', 'वृषभ', 'मकर', 'मिथुन'], dhatu: 'काँसा / स्वर्ण', ratna: 'पन्ना, हीरा' },
  7:  { shubhAnk: [5, 6, 8], ashubhAnk: [1, 3, 9], bhagyashaliDin: ['शुक्रवार', 'शनिवार', 'बुधवार'], shubhGraha: ['शुक्र', 'शनि', 'बुध'], mitraRashi: ['मिथुन', 'कुम्भ', 'वृषभ'], shubhLagna: ['तुला', 'मिथुन', 'कुम्भ', 'मकर'], dhatu: 'चाँदी', ratna: 'हीरा, नीलम' },
  8:  { shubhAnk: [2, 4, 5, 8], ashubhAnk: [1, 7, 9], bhagyashaliDin: ['गुरुवार', 'मंगलवार', 'सोमवार'], shubhGraha: ['गुरु', 'मंगल', 'चन्द्र'], mitraRashi: ['मेष', 'सिंह', 'धनु'], shubhLagna: ['धनु', 'मीन', 'वृषभ', 'मकर'], dhatu: 'सुवर्ण', ratna: 'मूंगा, पुखराज' },
  9:  { shubhAnk: [1, 3, 9], ashubhAnk: [6, 7, 8], bhagyashaliDin: ['गुरुवार', 'रविवार', 'मंगलवार'], shubhGraha: ['गुरु', 'सूर्य', 'मंगल'], mitraRashi: ['मेष', 'सिंह', 'मीन'], shubhLagna: ['धनु', 'मेष', 'सिंह', 'मीन'], dhatu: 'सुवर्ण', ratna: 'पुखराज, माणिक्य' },
  10: { shubhAnk: [4, 6, 8], ashubhAnk: [1, 2, 9], bhagyashaliDin: ['शनिवार', 'शुक्रवार', 'बुधवार'], shubhGraha: ['शनि', 'शुक्र', 'बुध'], mitraRashi: ['वृषभ', 'कन्या', 'कुम्भ'], shubhLagna: ['मकर', 'वृषभ', 'कन्या', 'तुला'], dhatu: 'लोहा / चाँदी', ratna: 'नीलम, हीरा' },
  11: { shubhAnk: [4, 5, 8], ashubhAnk: [1, 2, 9], bhagyashaliDin: ['शनिवार', 'शुक्रवार', 'बुधवार'], shubhGraha: ['शनि', 'शुक्र', 'बुध'], mitraRashi: ['मिथुन', 'तुला', 'मकर'], shubhLagna: ['कुम्भ', 'मिथुन', 'तुला', 'वृषभ'], dhatu: 'लोहा / अष्टधातु', ratna: 'नीलम, पन्ना' },
  12: { shubhAnk: [2, 3, 9], ashubhAnk: [5, 6, 8], bhagyashaliDin: ['गुरुवार', 'मंगलवार', 'सोमवार'], shubhGraha: ['गुरु', 'मंगल', 'चन्द्र'], mitraRashi: ['कर्क', 'वृश्चिक', 'धनु'], shubhLagna: ['मीन', 'कर्क', 'वृश्चिक', 'धनु'], dhatu: 'सुवर्ण', ratna: 'पुखराज, मोती' }
};

function reduceToSingleDigit(n) {
  let num = Math.abs(Math.trunc(n));
  if (num === 0) return 9;
  while (num > 9) {
    num = String(num).split('').reduce((acc, ch) => acc + Number(ch), 0);
  }
  return num;
}

function computeLuckyAndGhatak(chart) {
  if (!chart || !chart.lagna || !chart.planets?.Mo) {
    throw new Error('Valid chart with lagna and Moon is required.');
  }

  const lagnaSign = getSignNum(chart.lagna);
  const moonSign = getSignNum(chart.planets.Mo);

  let bhagyank;
  if (chart.meta?.birthDate) {
    const digits = String(chart.meta.birthDate).replace(/\D/g, '');
    const total = digits.split('').reduce((s, c) => s + Number(c), 0);
    bhagyank = reduceToSingleDigit(total);
  } else {
    const lordNumber = { Su: 1, Mo: 2, Ju: 3, Ra: 4, Me: 5, Ve: 6, Ke: 7, Sa: 8, Ma: 9 };
    bhagyank = lordNumber[SIGN_LORDS[lagnaSign]] || 1;
  }

  const shubhVarsh = [
    bhagyank + 9,
    bhagyank + 18,
    bhagyank + 27,
    bhagyank + 36,
    bhagyank + 45
  ];

  const luckyCfg = LUCKY_BY_LAGNA[lagnaSign] || LUCKY_BY_LAGNA[1];
  const ghatakCfg = GHATAK_CHAKRA_BY_RASHI[moonSign] || GHATAK_CHAKRA_BY_RASHI[1];

  return {
    lucky: {
      bhagyank,
      shubhAnk: [...luckyCfg.shubhAnk],
      ashubhAnk: [...luckyCfg.ashubhAnk],
      shubhVarsh,
      bhagyashaliDin: [...luckyCfg.bhagyashaliDin],
      shubhGraha: [...luckyCfg.shubhGraha],
      mitraRashi: [...luckyCfg.mitraRashi],
      shubhLagna: [...luckyCfg.shubhLagna],
      dhatu: luckyCfg.dhatu,
      ratna: luckyCfg.ratna
    },
    ghatak: { ...ghatakCfg }
  };
}

// ---------------------------------------------------------------------------
// 3. computeMangalAndKaalSarp(chart)
// ---------------------------------------------------------------------------
const KAAL_SARP_TYPES = {
  1:  { nameHi: 'अनन्त कालसर्प दोष',    nameEn: 'Anant Kaal Sarp Dosh',       axis: 'प्रथम से सप्तम भाव',    desc: 'व्यक्तित्व, स्वास्थ्य और वैवाहिक/साझेदारी जीवन में संघर्ष के बाद सफलता मिलती है; आत्मविश्वास और धैर्य आवश्यक है।' },
  2:  { nameHi: 'कुलिक कालसर्प दोष',    nameEn: 'Kulik Kaal Sarp Dosh',       axis: 'द्वितीय से अष्टम भाव',   desc: 'धन संचय, वाणी और पारिवारिक मामलों में उतार-चढ़ाव रह सकते हैं; स्वास्थ्य और निवेश में सावधानी अपेक्षित है।' },
  3:  { nameHi: 'वासुकि कालसर्प दोष',   nameEn: 'Vasuki Kaal Sarp Dosh',      axis: 'तृतीय से नवम भाव',     desc: 'पराक्रम, भाई-बहनों से संबंध और भाग्योदय में विलम्ब हो सकता है, किन्तु निरंतर परिश्रम से उन्नति होती है।' },
  4:  { nameHi: 'शंखपाल कालसर्प दोष',  nameEn: 'Shankhpal Kaal Sarp Dosh',   axis: 'चतुर्थ से दशम भाव',     desc: 'गृह-सुख, माता, वाहन व कार्यक्षेत्र में अतिरिक्त प्रयास की आवश्यकता रहती है; मानसिक शांति बनाए रखना लाभदायक है।' },
  5:  { nameHi: 'पद्म कालसर्प दोष',     nameEn: 'Padma Kaal Sarp Dosh',       axis: 'पंचम से एकादश भाव',     desc: 'शिक्षा, संतान और आकस्मिक लाभ के विषयों में धैर्य की परीक्षा होती है; आध्यात्मिक साधना से शुभ फल प्राप्त होते हैं।' },
  6:  { nameHi: 'महापद्म कालसर्प दोष',  nameEn: 'Mahapadma Kaal Sarp Dosh',   axis: 'षष्ठ से द्वादश भाव',     desc: 'शत्रु, रोग, ऋण तथा व्यय के क्षेत्रों में सतर्कता आवश्यक है; विदेश यात्रा या सेवा कार्यों में सफलता संभव है।' },
  7:  { nameHi: 'तक्षक कालसर्प दोष',    nameEn: 'Takshak Kaal Sarp Dosh',     axis: 'सप्तम से प्रथम भाव',     desc: 'वैवाहिक जीवन, व्यापारिक साझेदारी और सामाजिक छवि में संतुलन बनाए रखना महत्वपूर्ण रहता है।' },
  8:  { nameHi: 'कर्कोटक कालसर्प दोष',  nameEn: 'Karkotak Kaal Sarp Dosh',    axis: 'अष्टम से द्वितीय भाव',   desc: 'अप्रत्याशित घटनाओं, पैतृक संपत्ति और वाणी-संयम पर विशेष ध्यान देने से सकारात्मक परिणाम मिलते हैं।' },
  9:  { nameHi: 'शंखचूड़ कालसर्प दोष', nameEn: 'Shankhachood Kaal Sarp Dosh', axis: 'नवम से तृतीय भाव',     desc: 'भाग्य, धर्म, पिता से संबंध और लंबी यात्राओं में कुछ विलम्ब के बाद स्थायी प्रगति प्राप्त होती है।' },
  10: { nameHi: 'घातक कालसर्प दोष',    nameEn: 'Ghatak Kaal Sarp Dosh',      axis: 'दशम से चतुर्थ भाव',     desc: 'करियर, पद-प्रतिष्ठा और पारिवारिक जिम्मेदारियों के बीच संतुलन साधने से श्रेष्ठ सफलता मिलती है।' },
  11: { nameHi: 'विषधर कालसर्प दोष',   nameEn: 'Vishdhar Kaal Sarp Dosh',    axis: 'एकादश से पंचम भाव',     desc: 'आय के स्रोतों, मित्र-मंडली और संतान पक्ष में उतार-चढ़ाव के पश्चात दीर्घकालिक लाभ मिलता है।' },
  12: { nameHi: 'शेषनाग कालसर्प दोष',  nameEn: 'Sheshnag Kaal Sarp Dosh',    axis: 'द्वादश से षष्ठ भाव',     desc: 'व्यय, गुप्त शत्रुओं और दूरस्थ कार्यों में सजगता रखने तथा आध्यात्मिक अभ्यास से दोष शांत होता है।' }
};

function computeMangalAndKaalSarp(chart) {
  if (!chart || !chart.lagna || !chart.planets?.Ma || !chart.planets?.Mo) {
    throw new Error('Valid chart with lagna, Moon, Mars, Rahu, Ketu is required.');
  }

  const lagnaSign = getSignNum(chart.lagna);
  const moonSign = getSignNum(chart.planets.Mo);
  const marsSign = getSignNum(chart.planets.Ma);
  const venusSign = chart.planets.Ve ? getSignNum(chart.planets.Ve) : null;

  const marsHouseLagna = getHouseFrom(lagnaSign, marsSign);
  const marsHouseMoon = getHouseFrom(moonSign, marsSign);
  const marsHouseVenus = venusSign ? getHouseFrom(venusSign, marsSign) : null;

  const MANGLIK_HOUSES = [1, 4, 7, 8, 12]; // Standard North Indian Parashari houses
  const fromLagna = MANGLIK_HOUSES.includes(marsHouseLagna);
  const fromMoon = MANGLIK_HOUSES.includes(marsHouseMoon);
  const isManglik = fromLagna || fromMoon;

  // Check classical cancellation (Mangal Dosha Bhanga) rules
  const cancellations = [];
  if (isManglik) {
    if ([1, 8].includes(marsSign)) {
      cancellations.push('मंगल अपनी स्वराशि (मेष या वृश्चिक) में स्थित है।');
    }
    if (marsSign === 10) {
      cancellations.push('मंगल अपनी उच्च राशि (मकर) में स्थित है।');
    }
    if (marsSign === 5) {
      cancellations.push('मंगल मित्र सूर्य की सिंह राशि में स्थित होने से दोष में कमी आती है।');
    }
    if (fromLagna) {
      if (marsHouseLagna === 12 && [2, 7].includes(marsSign)) {
        cancellations.push('द्वादश भाव में शुक्र की राशि (वृषभ/तुला) में मंगल होने से दोष भंग होता है।');
      }
      if (marsHouseLagna === 4 && [1, 8].includes(marsSign)) {
        cancellations.push('चतुर्थ भाव में स्वराशि (मेष/वृश्चिक) में मंगल होने से दोष भंग होता है।');
      }
      if (marsHouseLagna === 7 && [4, 10].includes(marsSign)) {
        cancellations.push('सप्तम भाव में कर्क या मकर राशि में मंगल होने से दोष भंग होता है।');
      }
      if (marsHouseLagna === 8 && [9, 12].includes(marsSign)) {
        cancellations.push('अष्टम भाव में गुरु की राशि (धनु/मीन) में मंगल होने से दोष भंग होता है।');
      }
    }
    // Check Jupiter's conjunction or aspect on Mars or 7th house
    if (chart.planets.Ju) {
      const juHouse = getHouseFrom(lagnaSign, getSignNum(chart.planets.Ju));
      const juAspects = getVedicAspectsFromHouse('Ju', juHouse);
      if (juHouse === marsHouseLagna || juAspects.includes(marsHouseLagna)) {
        cancellations.push('शुभ ग्रह गुरु की मंगल पर युति या पूर्ण दृष्टि होने से मंगल दोष का परिहार होता है।');
      }
    }
  }

  const isCancelled = isManglik && cancellations.length > 0;

  let severityHi = 'दोष अनुपस्थित';
  if (isCancelled) severityHi = 'मांगलिक (दोष भंग / परिहार सक्रिय)';
  else if (fromLagna && fromMoon) severityHi = 'पूर्ण मांगलिक (लग्न व चन्द्र दोनों से)';
  else if (fromLagna || fromMoon) severityHi = 'आंशिक मांगलिक (एक कुण्डली से)';

  let mangalSummaryHi;
  if (!isManglik) {
    mangalSummaryHi = `आपकी कुण्डली में मंगल लग्न से ${marsHouseLagna}वें भाव में तथा चन्द्र से ${marsHouseMoon}वें भाव में स्थित है। अतः आपकी कुण्डली मंगल दोष से मुक्त है।`;
  } else if (isCancelled) {
    const parts = [];
    if (fromLagna) parts.push(`लग्न से ${marsHouseLagna}वें भाव में`);
    if (fromMoon) parts.push(`चन्द्र से ${marsHouseMoon}वें भाव में`);
    mangalSummaryHi = `आपकी कुण्डली में मंगल ${parts.join(' और ')} स्थित है, जिससे मांगलिक योग बनता है; तथापि शास्त्रीय परिहार नियमों के कारण यह मांगलिक (दोष भंग / परिहार सक्रिय) की श्रेणी में आता है और मंगल दोष का अशुभ प्रभाव स्वतः शांत/निरस्त हो जाता है।`;
  } else {
    const parts = [];
    if (fromLagna) parts.push(`लग्न से ${marsHouseLagna}वें भाव में`);
    if (fromMoon) parts.push(`चन्द्र से ${marsHouseMoon}वें भाव में`);
    mangalSummaryHi = `आपकी कुण्डली में मंगल ${parts.join(' और ')} स्थित है। अतः मंगल दोष ${fromLagna && fromMoon ? 'लग्न कुण्डली और चन्द्र कुण्डली दोनों में' : (fromLagna ? 'लग्न कुण्डली में' : 'चन्द्र कुण्डली में')} उपस्थित है। यदि एक मांगलिक व्यक्ति दूसरे मांगलिक व्यक्ति से विवाह करता है, तो मंगल दोष रद्द हो जाता है।`;
  }

  const mangalRemedies = {
    beforeMarriageHi: [
      'कुंभ विवाह, विष्णु विवाह अथवा अश्वत्थ विवाह (पीपल या बरगद के वृक्ष से विवाह) कराना सबसे मान्य वैदिक उपाय है।',
      'मंगलवार का व्रत रखें और भात पूजा / मंगल शांति अनुष्ठान कराएँ।'
    ],
    afterMarriageHi: [
      'केसरिया गणपति अपने पूजा गृह में रखें एवं प्रतिदिन उनकी पूजा करें।',
      'हनुमान जी की उपासना करें तथा प्रतिदिन हनुमान चालीसा का पाठ करें।',
      'महामृत्युंजय मंत्र का नियमित जाप करें।'
    ],
    lalKitabHi: [
      'चिड़ियों को कुछ मीठा (मीठे दाने या बूंदी) खिलाएँ।',
      'घर में हाथी-दाँत या चाँदी की ठोस गोली रखें।',
      'बरगद के पेड़ की जड़ में मीठा दूध अर्पित करें।',
      'तंदूर की बनी मीठी रोटी कुत्तों को खिलाएँ।'
    ]
  };

  // --- Kaal Sarp Dosh ---
  const ra = chart.planets.Ra;
  const ke = chart.planets.Ke;
  let kaalSarp = {
    present: false,
    isPartial: false,
    typeHi: null,
    typeEn: null,
    rahuHouse: ra ? getHouseFrom(lagnaSign, getSignNum(ra)) : null,
    ketuHouse: ke ? getHouseFrom(lagnaSign, getSignNum(ke)) : null,
    directionHi: null,
    outsidePlanets: [],
    explanationHi: 'आपकी कुण्डली कालसर्प दोष-योग से मुक्त है।',
    remediesHi: []
  };

  if (ra && ke && Number.isFinite(ra.longitudeDeg) && Number.isFinite(ke.longitudeDeg)) {
    const raLon = norm360(ra.longitudeDeg);
    let forwardCount = 0; // Ra -> Ke (0..180)
    let backwardCount = 0; // Ke -> Ra (180..360)
    const outsideForward = [];
    const outsideBackward = [];

    for (const code of PLANET_CODES_7) {
      const p = chart.planets[code];
      if (!p || !Number.isFinite(p.longitudeDeg)) continue;
      const diff = (norm360(p.longitudeDeg) - raLon + 360) % 360;
      if (diff >= 0 && diff <= 180) {
        forwardCount += 1;
        outsideBackward.push(PLANET_NAME_HI[code]);
      } else {
        backwardCount += 1;
        outsideForward.push(PLANET_NAME_HI[code]);
      }
    }

    const allBetween = forwardCount === 7 || backwardCount === 7;
    const partialBetween = !allBetween && (forwardCount === 6 || backwardCount === 6);

    if (allBetween || partialBetween) {
      const rahuHouse = getHouseFrom(lagnaSign, getSignNum(ra));
      const ketuHouse = getHouseFrom(lagnaSign, getSignNum(ke));
      const info = KAAL_SARP_TYPES[rahuHouse] || KAAL_SARP_TYPES[1];
      const isUdit = forwardCount >= backwardCount;
      const directionHi = isUdit
        ? 'राहु से केतु के मध्य (उदित / मुख की ओर)'
        : 'केतु से राहु के मध्य (अनुदित / पुच्छ की ओर)';

      kaalSarp = {
        present: allBetween,
        isPartial: partialBetween,
        typeHi: info.nameHi,
        typeEn: info.nameEn,
        rahuHouse,
        ketuHouse,
        directionHi,
        outsidePlanets: allBetween ? [] : (forwardCount === 6 ? outsideForward : outsideBackward),
        explanationHi: allBetween
          ? `आपकी कुण्डली में सभी सात प्रमुख ग्रह (सूर्य से शनि) ${directionHi} राहु (भाव ${rahuHouse}) और केतु (भाव ${ketuHouse}) के बीच स्थित हैं। अतः कुण्डली में "${info.nameHi}" (${info.axis}) बन रहा है। ${info.desc} अन्य शुभ ग्रहों के बली होने पर यह योग उन्नति में भी सहायक सिद्ध होता है।`
          : `आपकी कुण्डली में छह ग्रह राहु-केतु अक्ष के एक ओर हैं तथा केवल ${forwardCount === 6 ? outsideForward.join(', ') : outsideBackward.join(', ')} अक्ष से बाहर है। इसे आंशिक कालसर्प स्थिति माना जाता है, जिसका प्रभाव पूर्ण कालसर्प की तुलना में न्यून होता है।`,
        remediesHi: [
          'भगवान शिव का नियमित अभिषेक एवं महामृत्युंजय मंत्र या "ॐ नमः शिवाय" का जाप करें।',
          'नागपंचमी के दिन नागदेवता की पूजा एवं चाँदी के नाग-नागिन का जोड़ा प्रवाहित करें।',
          'राहु-केतु शांति हेतु पक्षियों को सप्तधान्य डालें और जरूरतमंदों की सहायता करें।'
        ]
      };
    }
  }

  return {
    mangalDosha: {
      present: isManglik,
      fromLagna,
      fromMoon,
      marsHouseLagna,
      marsHouseMoon,
      marsHouseVenus,
      marsSignNum: marsSign,
      marsSignHi: RASHI_NAMES_HI[marsSign],
      severityHi,
      isCancelled,
      cancellationReasonsHi: cancellations,
      summaryHi: mangalSummaryHi,
      remedies: mangalRemedies
    },
    kaalSarpDosha: kaalSarp
  };
}

// ---------------------------------------------------------------------------
// 4. computeSadeSatiTimeline(chart, startYear = 2008, years = 90)
// ---------------------------------------------------------------------------
const YEARS_PER_SIGN_SATURN = 2.45475; // ~2.46 yr/sign sidereal Saturn period (29.457 / 12)
const DEG_PER_YEAR_SATURN = 30 / YEARS_PER_SIGN_SATURN;

function decimalYearToIso(decYear) {
  const year = Math.floor(decYear);
  const frac = decYear - year;
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  const daysInYear = isLeap ? 366 : 365;
  const dayOfYear = Math.floor(frac * daysInYear);
  const d = new Date(Date.UTC(year, 0, 1 + dayOfYear));
  return d.toISOString().slice(0, 10);
}

function parseBirthDecimalYear(meta) {
  if (!meta?.birthDate) return null;
  const [y, m, d] = String(meta.birthDate).split('-').map(Number);
  if (!y || !m || !d) return null;
  const start = Date.UTC(y, 0, 1);
  const cur = Date.UTC(y, m - 1, d);
  const isLeap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  return y + (cur - start) / ((isLeap ? 366 : 365) * 86400000);
}

function computeSadeSatiTimeline(chart, startYear = 2008, years = 90) {
  if (!chart || !chart.planets?.Mo) {
    throw new Error('Valid chart with Moon is required.');
  }

  const moonSign = getSignNum(chart.planets.Mo);
  const endYearLimit = startYear + years;

  // Anchor Saturn's sidereal longitude using chart's birth Saturn if available, else J2000 sidereal Saturn (~26.5° Aries)
  const birthDec = parseBirthDecimalYear(chart.meta);
  let anchorYear = 2008.088;
  let anchorLon = 132.88; // Sidereal Saturn on 2008-02-02 (Leo ~12°53')
  if (chart.planets.Sa && Number.isFinite(chart.planets.Sa.longitudeDeg) && birthDec !== null) {
    anchorYear = birthDec;
    anchorLon = norm360(chart.planets.Sa.longitudeDeg);
  }

  // Compute total continuous degrees Saturn travels from anchorYear to startYear
  const startLonContinuous = anchorLon + (startYear - anchorYear) * DEG_PER_YEAR_SATURN;
  let currentBoundaryDeg = Math.floor(startLonContinuous / 30) * 30;

  const sadeSati12 = ((moonSign - 2 + 12) % 12) + 1;
  const sadeSati1 = moonSign;
  const sadeSati2 = (moonSign % 12) + 1;
  const dhaiya4 = ((moonSign + 2) % 12) + 1;
  const dhaiya8 = ((moonSign + 6) % 12) + 1;

  const periods = [];
  let seq = 1;

  while (true) {
    const segStartYear = anchorYear + (currentBoundaryDeg - anchorLon) / DEG_PER_YEAR_SATURN;
    const segEndYear = anchorYear + (currentBoundaryDeg + 30 - anchorLon) / DEG_PER_YEAR_SATURN;

    if (segStartYear >= endYearLimit) break;

    if (segEndYear > startYear) {
      const clampedStart = Math.max(startYear, segStartYear);
      const clampedEnd = Math.min(endYearLimit, segEndYear);
      const signNum = ((((Math.floor(currentBoundaryDeg / 30)) % 12) + 12) % 12) + 1;

      let type = null;
      let typeHi = null;
      let phase = null;
      const houseFromMoon = getHouseFrom(moonSign, signNum);

      if (signNum === sadeSati12) {
        type = 'sade_sati';
        typeHi = 'साढ़े साती';
        phase = 'उदय';
      } else if (signNum === sadeSati1) {
        type = 'sade_sati';
        typeHi = 'साढ़े साती';
        phase = 'शिखर';
      } else if (signNum === sadeSati2) {
        type = 'sade_sati';
        typeHi = 'साढ़े साती';
        phase = 'अस्त';
      } else if (signNum === dhaiya4 || signNum === dhaiya8) {
        type = 'dhaiya';
        typeHi = 'छोटी पनौती';
        phase = houseFromMoon === 4 ? 'चतुर्थ ढैया' : 'अष्टम ढैया';
      }

      if (type) {
        periods.push({
          index: seq++,
          type,
          typeHi,
          phase,
          saturnSignNum: signNum,
          saturnSignHi: RASHI_NAMES_HI[signNum],
          houseFromMoon,
          startDate: decimalYearToIso(clampedStart),
          endDate: decimalYearToIso(clampedEnd),
          startYear: Number(clampedStart.toFixed(2)),
          endYear: Number(clampedEnd.toFixed(2)),
          durationYears: Number((clampedEnd - clampedStart).toFixed(2))
        });
      }
    }

    currentBoundaryDeg += 30;
  }

  return {
    moonSignNum: moonSign,
    moonSignHi: RASHI_NAMES_HI[moonSign],
    startYear,
    endYear: endYearLimit,
    cycleYearsPerSign: Number(YEARS_PER_SIGN_SATURN.toFixed(2)),
    periods,
    phaseDescriptionsHi: {
      उदय: 'शनि का चन्द्र से बारहवें भाव में गोचर साढ़े साती का आरम्भिक (उदय) चरण है। इस समय अनावश्यक व्यय, यात्रा और कार्यक्षेत्र में अतिरिक्त परिश्रम की आवश्यकता रहती है।',
      शिखर: 'शनि का जन्म चन्द्र के ऊपर से गोचर साढ़े साती का मध्य (शिखर) चरण है। स्वास्थ्य, मानसिक संतुलन और पारिवारिक संबंधों में धैर्य व संयम बनाए रखना आवश्यक होता है।',
      अस्त: 'शनि का चन्द्र से द्वितीय भाव में गोचर साढ़े साती का अन्तिम (अस्त) चरण है। यह राहत का दौर होता है, जिसमें आर्थिक व पारिवारिक मामलों में धीरे-धीरे स्थिरता आती है।',
      'छोटी पनौती': 'शनि का चन्द्र से चतुर्थ या अष्टम भाव में गोचर छोटी पनौती (ढैया) कहलाता है। इस अवधि में कर्मनिष्ठा, अनुशासन और सावधानी से कार्य करने पर शुभ परिणाम प्राप्त होते हैं।'
    }
  };
}

// ---------------------------------------------------------------------------
// 5. computePlanetaryConsiderationsHi(chart)
// ---------------------------------------------------------------------------
const DIGNITY_LABEL_HI = {
  exalted: 'उच्च राशि',
  mooltrikona: 'मूलत्रिकोण राशि',
  own: 'स्वराशि',
  great_friend: 'अतिमित्र राशि',
  friend: 'मित्र राशि',
  neutral: 'सम राशि',
  enemy: 'शत्रु राशि',
  great_enemy: 'अतिशत्रु राशि',
  debilitated: 'नीच राशि'
};

const ORDINAL_HOUSE_HI = [
  null,
  'पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे',
  'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'
];

const PLANET_HOUSE_INTERPRETATIONS_HI = {
  Su: {
    1: 'प्रथम भाव में सूर्य आपको तेजस्वी, स्वाभिमानी और नेतृत्व क्षमता से युक्त बनाता है। आपके व्यक्तित्व में आत्मविश्वास झलकता है, यद्यपि क्रोध और अहंकार पर नियंत्रण रखना लाभदायक रहेगा।',
    2: 'द्वितीय भाव का सूर्य वाणी में प्रभावशीलता और प्रशासनिक या पैतृक स्रोतों से धन प्राप्ति का संकेत देता है। पारिवारिक मामलों में विनम्रता रखने से संबंध मधुर बने रहेंगे।',
    3: 'तीसरे भाव में स्थित सूर्य आपके भीतर विशेष आकर्षण, पराक्रम और आत्मबल देता है। आपकी रुचि गणित, ज्योतिष, लेखन या शिक्षण में हो सकती है और आप अपने प्रयासों से प्रतिष्ठा अर्जित करते हैं।',
    4: 'चतुर्थ भाव में सूर्य भूमि, भवन और राजकीय कार्यों से जुड़ाव देता है। माता के स्वास्थ्य और घरेलू शांति पर ध्यान देने से जीवन में स्थिरता बनी रहती है।',
    5: 'पंचम भाव का सूर्य तीक्ष्ण बुद्धि, रचनात्मकता और उच्च शिक्षा में सफलता प्रदान करता है। संतान और प्रेम संबंधों में संयम व धैर्य से सुख प्राप्त होता है।',
    6: 'षष्ठ भाव में सूर्य शत्रुओं पर विजय, प्रतियोगी परीक्षाओं में सफलता और प्रशासनिक सेवा में उन्नति दिलाता है। स्वास्थ्य के प्रति नियमित दिनचर्या अपनाना श्रेष्ठ रहेगा।',
    7: 'सप्तम भाव का सूर्य साझेदारी और दांपत्य जीवन में स्पष्टवादिता लाता है। जीवनसाथी के विचारों का सम्मान करने से वैवाहिक सामंजस्य सुदृढ़ होता है।',
    8: 'अष्टम भाव में सूर्य गूढ़ विद्या, शोध और आध्यात्मिक जिज्ञासा को बढ़ाता है। स्वास्थ्य व पिता के सुख के प्रति सजग रहना तथा जोखिम भरे निवेश से बचना उचित होगा।',
    9: 'नवम भाव में सूर्य धर्म, उच्च आदर्शों, भाग्य और लंबी यात्राओं से सम्मान दिलाता है। पिता और गुरुजनों के आशीर्वाद से करियर में उल्लेखनीय प्रगति होती है।',
    10: 'दशम भाव में सूर्य दिग्वली होकर अत्यंत श्रेष्ठ फल देता है। यह उच्च पद, सरकारी सम्मान, नेतृत्व और व्यवसाय में असाधारण सफलता का कारक बनता है।',
    11: 'एकादश भाव का सूर्य आय के विविध स्रोतों, उच्च वर्ग के मित्रों और महत्वाकांक्षाओं की पूर्ति का संकेत देता है। समाज में आपका प्रभाव और मान-सम्मान बढ़ता है।',
    12: 'द्वादश भाव में सूर्य विदेश संबंधों, आध्यात्मिक चिंतन और व्यय पर नियंत्रण की सीख देता है। सेवा कार्यों व दान से शुभ फलों में वृद्धि होती है।'
  },
  Mo: {
    1: 'प्रथम भाव में स्थित चन्द्रमा आपको भावुक, संवेदनशील, कल्पनाशील और आकर्षक व्यक्तित्व प्रदान करता है। आप रचनात्मक कार्यों और यात्राओं के शौकीन होते हैं तथा जनसंपर्क में लोकप्रिय रहते हैं।',
    2: 'द्वितीय भाव का चन्द्रमा मधुर वाणी, कलात्मक अभिरुचि और पारिवारिक स्नेह देता है। धन संचय में निरंतरता बनाए रखने से आर्थिक स्थिति सुदृढ़ रहती है।',
    3: 'तृतीय भाव में चन्द्रमा लेखन, संवाद, यात्रा और कला के क्षेत्र में विशेष प्रतिभा देता है। भाई-बहनों से स्नेह और नवीन विचारों से कार्यसिद्धि होती है।',
    4: 'चतुर्थ भाव में चन्द्रमा मातृ-सुख, गृह-वाहन की समृद्धि और मन की प्रसन्नता प्रदान करता है। जनसेवा या रियल एस्टेट से जुड़े कार्यों में लाभ मिलता है।',
    5: 'पंचम भाव का चन्द्रमा प्रबल स्मरण शक्ति, काव्य-संगीत में रुचि और संवेदनशील बुद्धि देता है। शिक्षा तथा संतान पक्ष से आनंद प्राप्त होता है।',
    6: 'षष्ठ भाव में चन्द्रमा सेवा भावना और व्यावहारिक सूझबूझ देता है। जल, कफ या मौसमी स्वास्थ्य समस्याओं से बचाव के लिए नियमित योग-व्यायाम लाभकारी रहेगा।',
    7: 'सप्तम भाव का चन्द्रमा आकर्षक जीवनसाथी, व्यापारिक यात्राओं और जनसंपर्क से सफलता दिलाता है। भावनात्मक संतुलन से दांपत्य जीवन सुखमय रहता है।',
    8: 'अष्टम भाव में चन्द्रमा गहरी अंतर्दृष्टि, ज्योतिष या मनोविज्ञान में रुचि देता है। अनावश्यक मानसिक चिंता से दूर रहकर सकारात्मक दृष्टिकोण अपनाना शुभ रहेगा।',
    9: 'नवम भाव का चन्द्रमा धार्मिक आस्था, तीर्थ यात्रा, उच्च शिक्षा और भाग्य वृद्धि का कारक होता है। परोपकार से जीवन में विशेष उन्नति होती है।',
    10: 'दशम भाव में चन्द्रमा कार्यक्षेत्र में लोकप्रियता, जनता से जुड़े व्यवसाय और कला-प्रबंधन में सफलता देता है। आपकी कार्यशैली दूसरों को प्रेरित करती है।',
    11: 'एकादश भाव का चन्द्रमा मित्रों के सहयोग, स्त्री वर्ग से लाभ और व्यापारिक आय में वृद्धि का सूचक है। सामाजिक दायरा विस्तृत रहता है।',
    12: 'द्वादश भाव में चन्द्रमा कल्पनाशक्ति, विदेश प्रवास और एकांत चिंतन में रुचि बढ़ाता है। ध्यान और प्राणायाम से मानसिक शांति प्राप्त होती है।'
  },
  Ma: {
    1: 'प्रथम भाव में मंगल आपको ऊर्जावान, साहसी, निर्भीक और कर्मठ बनाता है। जल्दबाजी और क्रोध पर संयम रखने से आप किसी भी लक्ष्य को सहज ही प्राप्त कर सकते हैं।',
    2: 'द्वितीय भाव का मंगल स्पष्टवादिता और तकनीकी या भूमि-संबंधी कार्यों से धनागम देता है। वाणी में मधुरता रखने से पारिवारिक सुख बना रहता है।',
    3: 'तृतीय भाव में मंगल अदम्य पराक्रम, खेल, सुरक्षा या तकनीकी क्षेत्र में सफलता देता है। विरोधियों पर आपकी विजय निश्चित रहती है।',
    4: 'चतुर्थ भाव का मंगल अचल संपत्ति, भूमि-भवन और वाहन सुख की ओर प्रवृत्त करता है। घरेलू वातावरण में धैर्य और सौहार्द बनाए रखना उपयोगी रहेगा।',
    5: 'पंचम भाव में मंगल तीव्र तर्कशक्ति, गणित, इंजीनियरिंग या प्रबंधन में दक्षता देता है। संतान और निवेश के निर्णयों में धैर्य आवश्यक है।',
    6: 'षष्ठ भाव में मंगल शत्रुओं पर पूर्ण विजय, रोग-प्रतिरोधक क्षमता और प्रतियोगी क्षेत्रों में श्रेष्ठ सफलता प्रदान करता है।',
    7: 'सप्तम भाव का मंगल कर्मठ जीवनसाथी और स्वतंत्र व्यवसाय में सफलता देता है। दांपत्य व साझेदारी में परस्पर सम्मान और धैर्य से सुख बढ़ता है।',
    8: 'अष्टम भाव में मंगल शोध, गूढ़ विज्ञान और जोखिम प्रबंधन की क्षमता देता है, किन्तु क्रोध, वाहन चलाने और आर्थिक जोखिम में विशेष सावधानी रखनी चाहिए।',
    9: 'नवम भाव का मंगल अपने पराक्रम से भाग्य निर्माण, प्रशासनिक क्षेत्र और लंबी यात्राओं में सफलता दिलाता है।',
    10: 'दशम भाव में मंगल कुलदीपक योग के समान कार्यक्षेत्र में उच्च पद, नेतृत्व, पुलिस/सेना या तकनीकी उद्योग में असाधारण उन्नति देता है।',
    11: 'एकादश भाव का मंगल भूमि, उद्योग और नेतृत्व से प्रचुर धन लाभ तथा प्रभावशाली मित्रों का सहयोग प्रदान करता है।',
    12: 'द्वादश भाव में मंगल विदेश या दूरस्थ स्थानों में कार्य की संभावना बनाता है। व्यय और ऊर्जा का सही दिशा में उपयोग लाभदायक रहता है।'
  },
  Me: {
    1: 'प्रथम भाव में बुध आपको कुशाग्र बुद्धि, वाक्पटु, हास्य-विनोद प्रिय और व्यापार-कुशल बनाता है। संवाद कौशल आपकी सबसे बड़ी शक्ति है।',
    2: 'द्वितीय भाव का बुध मधुर व तर्कपूर्ण वाणी, लेखन, लेखा-जोखा और वाणिज्य के माध्यम से उत्तम धनार्जन कराता है।',
    3: 'तृतीय भाव में बुध लेखन, प्रकाशन, मीडिया, शिक्षण और संचार के क्षेत्रों में विशेष यश दिलाता है। आप विनम्र और मिलनसार स्वभाव के होते हैं।',
    4: 'चतुर्थ भाव का बुध उत्तम शिक्षा, बौद्धिक वातावरण, माता का स्नेह और वाहन-गृह सुख प्रदान करता है।',
    5: 'पंचम भाव में बुध गणित, सांख्यिकी, ज्योतिष, मंत्र-शास्त्र और रचनात्मक लेखन में अद्वितीय प्रतिभा देता है।',
    6: 'षष्ठ भाव का बुध तर्कशक्ति, वकालत, चिकित्सा या विश्लेषणात्मक सेवा में सफलता दिलाता है। वाणी व खान-पान में संतुलन लाभप्रद रहेगा।',
    7: 'सप्तम भाव में बुध व्यापारिक सूझबूझ, समझदार जीवनसाथी और साझेदारी से लाभ का संकेत देता है।',
    8: 'अष्टम भाव का बुध अनुसंधान, गूढ़ ज्ञान, बीमा-कर या तकनीकी विश्लेषण में दक्षता प्रदान करता है।',
    9: 'नवम भाव में बुध उच्च शिक्षा, भाषाओं का ज्ञान, प्रकाशन और धर्म-दर्शन के क्षेत्र में मान-सम्मान दिलाता है।',
    10: 'दशम भाव का बुध प्रबंधन, व्यापार, बैंकिंग, आईटी और शिक्षण में उच्च सफलता व प्रतिष्ठा देता है।',
    11: 'एकादश भाव में बुध बहुमुखी आय, विद्वान मित्रों की संगति और व्यवसाय में निरंतर विस्तार का कारक बनता है।',
    12: 'द्वादश भाव का बुध विदेश संबंधी व्यापार, शोध और आध्यात्मिक अध्ययन में रुचि बढ़ाता है।'
  },
  Ju: {
    1: 'प्रथम भाव में गुरु दिग्वली होकर आपको ज्ञानवान, सदाचारी, सौम्य और सर्वजन प्रिय बनाता है। समाज में आपका सम्मान और मार्गदर्शन सदैव सराहा जाता है।',
    2: 'द्वितीय भाव में स्थित गुरु प्रभावशाली व मधुर वाणी, धन संग्रह, परिवार वृद्धि और उत्तम शिक्षा प्रदान करता है। बैंक, शिक्षण, कानून या धर्म से जुड़े कार्यों से यश मिलता है।',
    3: 'तृतीय भाव का गुरु धैर्यवान, धार्मिक और साहित्य-लेखन में रुचि रखने वाला बनाता है। भाई-बहनों और पड़ोसियों से सम्मान प्राप्त होता है।',
    4: 'चतुर्थ भाव में गुरु विशाल हृदय, माता का आशीर्वाद, उत्तम वाहन-गृह सुख और उच्च पारिवारिक संस्कार देता है।',
    5: 'पंचम भाव का गुरु प्रखर प्रज्ञा, संतान सुख, नीति-ज्ञान और शिक्षण या सलाहकार क्षेत्र में विशेष सिद्धि देता है।',
    6: 'षष्ठ भाव में गुरु विरोधियों पर नैतिक विजय, सेवा भाव और न्यायिक कार्यों में सफलता दिलाता है।',
    7: 'सप्तम भाव का गुरु सुसंस्कृत जीवनसाथी, शुभ वैवाहिक जीवन और व्यापारिक साझेदारी में विश्वसनीयता प्रदान करता है।',
    8: 'अष्टम भाव में गुरु दीर्घायु, आध्यात्मिक गहराई, पैतृक लाभ और संकटों से रक्षा का कारक बनता है।',
    9: 'नवम भाव का गुरु अत्यंत भाग्यशाली, धर्मपरायण, तीर्थयात्री और गुरुजनों का कृपापात्र बनाता है। जीवन में उच्च पद व सम्मान सहज प्राप्त होते हैं।',
    10: 'दशम भाव में गुरु राजयोग के समान न्याय, प्रशासन, शिक्षा या प्रबंधन में सर्वोच्च प्रतिष्ठा प्रदान करता है।',
    11: 'एकादश भाव का गुरु प्रचुर आय, सज्जन मित्रों का सहयोग और जीवन की प्रमुख इच्छाओं की पूर्ति कराता है।',
    12: 'द्वादश भाव में गुरु दान-पुण्य, आध्यात्मिक उन्नति, विदेश यात्रा और मोक्ष-चिंतन की ओर अग्रसर करता है।'
  },
  Ve: {
    1: 'प्रथम भाव में शुक्र आकर्षक व्यक्तित्व, कला-सौंदर्य प्रेम, मधुर व्यवहार और भौतिक सुख-सुविधाओं का वरदान देता है।',
    2: 'द्वितीय भाव का शुक्र सुंदर मुखमंडल, सुमधुर वाणी, स्वादिष्ट भोजन, उत्तम वस्त्र-आभूषण और धन-संपदा में वृद्धि का कारक होता है।',
    3: 'तृतीय भाव में शुक्र संगीत, अभिनय, डिजाइन, कला और जनसंपर्क के कार्यों में विशेष सफलता दिलाता है।',
    4: 'चतुर्थ भाव में शुक्र दिग्वली होकर भव्य गृह, उत्तम वाहन, माता का सुख और जीवन में सभी प्रकार की विलासिता प्रदान करता है।',
    5: 'पंचम भाव का शुक्र रचनात्मक कला, प्रेम संबंधों में मधुरता, संतान सुख और सौंदर्यबोध को निखारता है।',
    6: 'षष्ठ भाव में शुक्र सेवा क्षेत्र, कला प्रबंधन या चिकित्सा से लाभ देता है; संयमित जीवनशैली स्वास्थ्य के लिए उत्तम रहेगी।',
    7: 'सप्तम भाव का शुक्र आकर्षक व स्नेही जीवनसाथी, सफल साझेदारी और वैवाहिक आनंद प्रदान करता है।',
    8: 'अष्टम भाव में शुक्र गुप्त धन, ससुराल पक्ष से लाभ और रहस्यमय कलाओं में रुचि देता है।',
    9: 'नवम भाव का शुक्र सौभाग्य, कला-संस्कृति से जुड़ी यात्राएँ, धर्म और उच्च जीवन स्तर प्रदान करता है।',
    10: 'दशम भाव में शुक्र फैशन, मीडिया, होटल, आभूषण, कला या प्रबंधन व्यवसाय में उच्च सफलता दिलाता है।',
    11: 'एकादश भाव का शुक्र मित्रों से लाभ, ऐश्वर्य, वाहन-सुख और आर्थिक समृद्धि का प्रबल कारक है।',
    12: 'द्वादश भाव में शुक्र शयन-सुख, विदेश यात्रा, दानशीलता और कलात्मक व्यय की ओर प्रवृत्त करता है।'
  },
  Sa: {
    1: 'प्रथम भाव में शनि आपको गंभीर, अनुशासित, परिश्रमी और दूरदर्शी बनाता है। आयु के साथ-साथ अनुभव और प्रतिष्ठा में निरंतर वृद्धि होती है।',
    2: 'द्वितीय भाव का शनि मितव्ययी, यथार्थवादी वाणी और परिश्रम से स्थायी संपत्ति निर्माण की क्षमता देता है।',
    3: 'तृतीय भाव में शनि अदम्य धैर्य, साहस, तकनीकी कौशल और दीर्घकालिक प्रयासों से बड़ी सफलता दिलाता है।',
    4: 'चतुर्थ भाव का शनि भूमि, कृषि, खनिज या निर्माण कार्यों से लाभ देता है, यद्यपि पारिवारिक दायित्वों का निर्वाह धैर्यपूर्वक करना होता है।',
    5: 'पंचम भाव में शनि गहन चिंतन, विज्ञान, विधि या शोध में दक्षता देता है। निर्णय लेने में जल्दबाजी से बचना हितकर रहता है।',
    6: 'षष्ठ भाव का शनि शत्रुओं व रोगों पर विजय, न्यायिक कार्य, प्रशासन और सेवा क्षेत्र में उत्कृष्ट सफलता प्रदान करता है।',
    7: 'सप्तम भाव में शनि दिग्वली होकर स्थायी साझेदारी, परिपक्व जीवनसाथी और व्यापार में दीर्घकालिक स्थिरता देता है।',
    8: 'अष्टम भाव का शनि दीर्घायु, शोध, गूढ़ विज्ञान और धीमे किन्तु सुनिश्चित परिणामों का कारक बनता है।',
    9: 'नवम भाव में शनि कर्मयोग, न्यायप्रियता, आध्यात्मिक अनुशासन और जीवन के उत्तरार्ध में विशेष भाग्योदय कराता है।',
    10: 'दशम भाव में शनि आपको अत्यंत कर्मठ, नीतिज्ञ, महत्वाकांक्षी और जनसमूह का नेतृत्व करने वाला बनाता है। आपकी सफलता का मुख्य आधार आपकी कर्तव्यनिष्ठा और धैर्य होता है।',
    11: 'एकादश भाव का शनि स्थायी आय, भूमि-उद्योग से लाभ और वरिष्ठ व्यक्तियों के सहयोग से समृद्धि देता है।',
    12: 'द्वादश भाव में शनि विदेश सेवा, एकांत साधना, दान और अनावश्यक खर्चों पर नियंत्रण की प्रेरणा देता है।'
  },
  Ra: {
    1: 'प्रथम भाव में राहु तीव्र महत्वाकांक्षा, विलक्षण सूझबूझ, कूटनीति और लीक से हटकर कार्य करने की अद्भुत क्षमता देता है।',
    2: 'द्वितीय भाव का राहु वाणी में चातुर्य, विदेशी या तकनीकी स्रोतों से धनागम और पारिवारिक मामलों में सतर्कता की अपेक्षा रखता है।',
    3: 'तृतीय भाव में राहु अत्यंत शुभ फलदायी होकर असीम साहस, मीडिया/संचार में सफलता और विरोधियों पर विजय दिलाता है।',
    4: 'चतुर्थ भाव में राहु जन्मस्थान से दूर या विदेश में उन्नति, वाहन-भवन की लालसा और नौकरी-साझेदारी में लाभ दिलाता है; मानसिक शांति बनाए रखना आवश्यक है।',
    5: 'पंचम भाव का राहु तीक्ष्ण व मौलिक बुद्धि, शेयर/तकनीकी क्षेत्र में रुचि और संतान संबंधी विषयों में धैर्य की सलाह देता है।',
    6: 'षष्ठ भाव में राहु शत्रुहंता योग बनाता है तथा प्रतियोगी परीक्षाओं, राजनीति और चिकित्सा-तकनीकी क्षेत्र में बड़ी सफलता दिलाता है।',
    7: 'सप्तम भाव का राहु स्वतंत्र विचार, अंतर्जातीय या दूरस्थ संबंध और व्यापारिक विस्तार में साहसिक निर्णय की प्रवृत्ति देता है।',
    8: 'अष्टम भाव में राहु आकस्मिक घटनाओं, गूढ़ विज्ञान और शोध में रुचि देता है; स्वास्थ्य व वाहन में सावधानी अपेक्षित है।',
    9: 'नवम भाव का राहु विदेश यात्रा, परंपरा से हटकर मौलिक चिंतन और मध्य आयु के बाद विशेष भाग्योदय का संकेत देता है।',
    10: 'दशम भाव में राहु राजनीति, प्रशासन, आईटी, मीडिया और उच्च प्रबंधन में तीव्र उन्नति व प्रसिद्धि दिलाता है।',
    11: 'एकादश भाव का राहु अत्यंत श्रेष्ठ होकर प्रचुर धन लाभ, उच्च संपर्कों और समस्त भौतिक इच्छाओं की पूर्ति कराता है।',
    12: 'द्वादश भाव में राहु विदेश निवास, बहुराष्ट्रीय कार्यों और आध्यात्मिक खोज की ओर प्रवृत्त करता है।'
  },
  Ke: {
    1: 'प्रथम भाव में केतु आध्यात्मिक प्रवृत्ति, अंतर्ज्ञान, सूक्ष्म दृष्टि और आत्मचिंतन की प्रबल भावना प्रदान करता है।',
    2: 'द्वितीय भाव का केतु गूढ़ वाणी, मंत्र-शास्त्र में रुचि और पारिवारिक व आर्थिक मामलों में सजगता का संकेत देता है।',
    3: 'तृतीय भाव में केतु साहस, शोधपरक लेखन, आध्यात्मिक यात्रा और कठिन परिस्थितियों में विजय दिलाता है।',
    4: 'चतुर्थ भाव का केतु घर से दूर उन्नति, आध्यात्मिक वातावरण और माता के स्वास्थ्य पर ध्यान देने की प्रेरणा देता है।',
    5: 'पंचम भाव में केतु ज्योतिष, गणित, दर्शन और गुप्त विद्याओं में असाधारण अंतर्दृष्टि प्रदान करता है।',
    6: 'षष्ठ भाव का केतु शत्रुओं पर विजय, रोग निवारण की क्षमता और सेवा कार्यों में सफलता दिलाता है।',
    7: 'सप्तम भाव में केतु जीवनसाथी के प्रति आध्यात्मिक व निष्ठावान दृष्टिकोण तथा साझेदारी में स्पष्टता की आवश्यकता दर्शाता है।',
    8: 'अष्टम भाव का केतु मोक्ष-चिंतन, योग-साधना, रहस्यमय विद्याओं में सिद्धि और आकस्मिक अनुभव प्रदान करता है।',
    9: 'नवम भाव में केतु धर्म, तीर्थयात्रा, उच्च दर्शन और गुरु-कृपा से जीवन में विशेष मार्गदर्शन दिलाता है।',
    10: 'दशम भाव में स्थित केतु आपको तेजस्वी, बुद्धिमान, शास्त्रज्ञ और कार्यक्षेत्र में प्रभावशाली बनाता है। आप व्यर्थ के विवादों से बचकर अपने लक्ष्य पर केंद्रित रहें तो निरंतर विजयी रहेंगे।',
    11: 'एकादश भाव का केतु विभिन्न माध्यमों से आय, आध्यात्मिक मित्रों का सहयोग और दीर्घकालिक लाभ देता है।',
    12: 'द्वादश भाव में केतु मोक्षकारक होकर गहन ध्यान, आध्यात्मिक जागरण और विदेश या एकांतवास में शांति प्रदान करता है।'
  }
};

function buildDignityAdviceHi(code, dignityCode, houseNum) {
  const nameHi = PLANET_NAME_HI[code];
  if (['exalted', 'mooltrikona', 'own'].includes(dignityCode)) {
    return `${nameHi} का ${DIGNITY_LABEL_HI[dignityCode]} में होना इस ग्रह के शुभ फलों को अत्यंत बलवान बनाता है, जिससे ${ORDINAL_HOUSE_HI[houseNum]} भाव से संबंधित क्षेत्रों में स्थायी समृद्धि और सफलता प्राप्त होती है।`;
  }
  if (['great_friend', 'friend'].includes(dignityCode)) {
    return `${nameHi} अपने मित्र की राशि में होने के कारण अनुकूल एवं सहयोगी परिणाम प्रदान करता है।`;
  }
  if (dignityCode === 'neutral') {
    return `${nameHi} सम राशि में स्थित होने से सामान्य और संतुलित फल देता है; कर्म और पुरुषार्थ के अनुसार परिणाम उत्तम होते हैं।`;
  }
  return `${nameHi} का ${DIGNITY_LABEL_HI[dignityCode]} में होना कुछ संघर्ष या विलम्ब का संकेत दे सकता है, परन्तु धैर्य, सकारात्मक आचरण और नियमित उपासना से इसके अशुभ प्रभाव शांत होकर शुभता में बदल जाते हैं।`;
}

function computePlanetaryConsiderationsHi(chart) {
  if (!chart || !chart.lagna || !chart.planets) {
    throw new Error('Valid chart with lagna and planets is required.');
  }

  const lagnaSign = getSignNum(chart.lagna);
  const results = {};

  // Precompute each planet's house from Lagna and aspects cast
  const houseMap = {};
  const aspectsCastMap = {};
  for (const code of PLANET_CODES_9) {
    const p = chart.planets[code];
    if (!p) continue;
    const signNum = getSignNum(p);
    const houseNum = p.houseNumber || getHouseFrom(lagnaSign, signNum);
    houseMap[code] = houseNum;
    aspectsCastMap[code] = getVedicAspectsFromHouse(code, houseNum);
  }

  for (const code of PLANET_CODES_9) {
    const p = chart.planets[code];
    if (!p) continue;

    const nameHi = PLANET_NAME_HI[code];
    const signNum = getSignNum(p);
    const signHi = p.signHi || RASHI_NAMES_HI[signNum];
    const houseNum = houseMap[code];
    const dignityCode = getPlanetDignityCode(chart, code);
    const dignityHi = DIGNITY_LABEL_HI[dignityCode] || 'सम राशि';

    const ownedHouses = (code === 'Ra' || code === 'Ke') ? [] : getOwnedHouses(lagnaSign, code);
    const ownedText = ownedHouses.length
      ? `${nameHi} ${ownedHouses.map((h) => ORDINAL_HOUSE_HI[h]).join(', ')} घर का स्वामी होकर `
      : `${nameHi} `;

    const aspectsCast = aspectsCastMap[code] || [];
    const aspectsCastText = `${nameHi}-दृष्टि ${aspectsCast.map((h) => ORDINAL_HOUSE_HI[h]).join(', ')} घर पर है।`;

    const aspectingPlanets = [];
    for (const other of PLANET_CODES_9) {
      if (other === code) continue;
      if ((aspectsCastMap[other] || []).includes(houseNum)) {
        aspectingPlanets.push(PLANET_NAME_HI[other]);
      }
    }
    const aspectedByText = aspectingPlanets.length
      ? `${aspectingPlanets.join(', ')} की पूर्ण दृष्टि ${nameHi} पर है।`
      : `किसी अन्य ग्रह की पूर्ण दृष्टि ${nameHi} पर नहीं है।`;

    const isNode = code === 'Ra' || code === 'Ke';
    const headerLine = isNode
      ? `आपकी कुण्डली में ${nameHi} ${signHi} राशि में स्थित है। ${nameHi} ${ORDINAL_HOUSE_HI[houseNum]} घर में स्थित है। ${aspectsCastText} ${aspectedByText}`
      : `आपकी कुण्डली में ${nameHi} ${signHi} राशि में स्थित है, जो कि ${nameHi} की ${dignityHi} है। ${ownedText}आपकी कुण्डली में ${ORDINAL_HOUSE_HI[houseNum]} घर में स्थित है। ${aspectsCastText} ${aspectedByText}`;

    const housePara = PLANET_HOUSE_INTERPRETATIONS_HI[code]?.[houseNum] || '';
    const dignityPara = isNode ? '' : buildDignityAdviceHi(code, dignityCode, houseNum);

    let lordshipPara = '';
    if (ownedHouses.length > 0) {
      const hasTrikona = ownedHouses.some((h) => [1, 5, 9].includes(h));
      const hasKendra = ownedHouses.some((h) => [4, 7, 10].includes(h));
      const hasDusthana = ownedHouses.every((h) => [6, 8, 12].includes(h));
      if (hasTrikona) {
        lordshipPara = `त्रिकोण भाव (${ownedHouses.map((h) => ORDINAL_HOUSE_HI[h]).join(', ')}) का स्वामित्व होने से ${nameHi} आपकी कुण्डली में शुभ योगकारक प्रभाव रखता है।`;
      } else if (hasKendra) {
        lordshipPara = `केन्द्र भाव (${ownedHouses.map((h) => ORDINAL_HOUSE_HI[h]).join(', ')}) के स्वामी के रूप में ${nameHi} कार्य, परिवार और समाज में सक्रिय भूमिका निभाता है।`;
      } else if (hasDusthana) {
        lordshipPara = `दुःस्थान भाव (${ownedHouses.map((h) => ORDINAL_HOUSE_HI[h]).join(', ')}) का स्वामी होने के कारण जीवन में चुनौतियों पर विजय और धैर्यपूर्ण प्रबंधन से ही स्थायी लाभ मिलता है।`;
      } else {
        lordshipPara = `${ownedHouses.map((h) => ORDINAL_HOUSE_HI[h]).join(', ')} भाव के स्वामी के रूप में ${nameHi} कर्म और प्रयास के अनुरूप परिणाम प्रदान करता है।`;
      }
    }

    const fullParagraphs = [headerLine, housePara, [dignityPara, lordshipPara].filter(Boolean).join(' ')].filter(Boolean);

    results[code] = {
      planetCode: code,
      planetNameHi: nameHi,
      signNum,
      signHi,
      houseNumber: houseNum,
      dignityCode,
      dignityHi,
      ownedHouses,
      aspectsCastHouses: aspectsCast,
      aspectedByPlanets: aspectingPlanets,
      headerHi: headerLine,
      interpretationHi: fullParagraphs.join('\n\n'),
      paragraphsHi: fullParagraphs
    };
  }

  return results;
}

module.exports = {
  computeAvakahadaChakra,
  computeLuckyAndGhatak,
  computeMangalAndKaalSarp,
  computeSadeSatiTimeline,
  computePlanetaryConsiderationsHi
};

  };
  _factories["./classic-dasha-jaimini"] = function (require, module, exports) {
'use strict';

/**
 * Classical Dasha, Jaimini System, Planetary Avasthas & Maitri Chakra
 * Exports:
 *  1. computeYoginiDasha(chart)
 *  2. computeJaiminiSystem(chart)
 *  3. computePlanetaryAvasthas(chart)
 *  4. computeMaitriChakra(chart)
 */

const SOLAR_YEAR_DAYS = 365.2425;
const MS_PER_DAY = 86400000;

const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

const PLANET_NAME_HI = {
  Su: 'सूर्य',
  Mo: 'चन्द्र',
  Ma: 'मंगल',
  Me: 'बुध',
  Ju: 'गुरु',
  Ve: 'शुक्र',
  Sa: 'शनि',
  Ra: 'राहु',
  Ke: 'केतु'
};

const PLANET_SHORT_HI = {
  Su: 'सू',
  Mo: 'चं',
  Ma: 'मं',
  Me: 'बु',
  Ju: 'गु',
  Ve: 'शु',
  Sa: 'श',
  Ra: 'रा',
  Ke: 'के'
};

const RASHIS = [
  null,
  { num: 1,  code: 'ARIES',       en: 'Aries',       hi: 'मेष',     lord: 'Ma' },
  { num: 2,  code: 'TAURUS',      en: 'Taurus',      hi: 'वृषभ',    lord: 'Ve' },
  { num: 3,  code: 'GEMINI',      en: 'Gemini',      hi: 'मिथुन',   lord: 'Me' },
  { num: 4,  code: 'CANCER',      en: 'Cancer',      hi: 'कर्क',     lord: 'Mo' },
  { num: 5,  code: 'LEO',         en: 'Leo',         hi: 'सिंह',     lord: 'Su' },
  { num: 6,  code: 'VIRGO',       en: 'Virgo',       hi: 'कन्या',    lord: 'Me' },
  { num: 7,  code: 'LIBRA',       en: 'Libra',       hi: 'तुला',     lord: 'Ve' },
  { num: 8,  code: 'SCORPIO',     en: 'Scorpio',     hi: 'वृश्चिक',  lord: 'Ma' },
  { num: 9,  code: 'SAGITTARIUS', en: 'Sagittarius', hi: 'धनु',     lord: 'Ju' },
  { num: 10, code: 'CAPRICORN',   en: 'Capricorn',   hi: 'मकर',     lord: 'Sa' },
  { num: 11, code: 'AQUARIUS',    en: 'Aquarius',    hi: 'कुम्भ',    lord: 'Sa' },
  { num: 12, code: 'PISCES',      en: 'Pisces',      hi: 'मीन',     lord: 'Ju' }
];

// Yogini Dasha sequence (36-year cycle)
const YOGINI_SEQ = [
  { num: 1, code: 'MANGALA',  en: 'Mangala',  hi: 'मंगला',  lord: 'Mo', years: 1 },
  { num: 2, code: 'PINGALA',  en: 'Pingala',  hi: 'पिंगला',  lord: 'Su', years: 2 },
  { num: 3, code: 'DHANYA',   en: 'Dhanya',   hi: 'धान्या',   lord: 'Ju', years: 3 },
  { num: 4, code: 'BHRAMARI', en: 'Bhramari', hi: 'भ्रामरी', lord: 'Ma', years: 4 },
  { num: 5, code: 'BHADRIKA', en: 'Bhadrika', hi: 'भद्रिका', lord: 'Me', years: 5 },
  { num: 6, code: 'ULKA',     en: 'Ulka',     hi: 'उल्का',    lord: 'Sa', years: 6 },
  { num: 7, code: 'SIDDHA',   en: 'Siddha',   hi: 'सिद्धा',   lord: 'Ve', years: 7 },
  { num: 8, code: 'SANKATA',  en: 'Sankata',  hi: 'संकटा',  lord: 'Ra', years: 8 }
];

// Natural friendships (Naisargika Maitri)
const NAT_FRIENDS = {
  Su: { F: ['Mo', 'Ma', 'Ju'], E: ['Ve', 'Sa'],       N: ['Me'] },
  Mo: { F: ['Su', 'Me'],       E: [],                 N: ['Ma', 'Ju', 'Ve', 'Sa'] },
  Ma: { F: ['Su', 'Mo', 'Ju'], E: ['Me'],             N: ['Ve', 'Sa'] },
  Me: { F: ['Su', 'Ve'],       E: ['Mo'],             N: ['Ma', 'Ju', 'Sa'] },
  Ju: { F: ['Su', 'Mo', 'Ma'], E: ['Me', 'Ve'],       N: ['Sa'] },
  Ve: { F: ['Me', 'Sa'],       E: ['Su', 'Mo'],       N: ['Ma', 'Ju'] },
  Sa: { F: ['Me', 'Ve'],       E: ['Su', 'Mo', 'Ma'], N: ['Ju'] }
};

const DIGNITY_RULES = {
  Su: { ex: 1,  deb: 7,  mt: [5, 0, 20],  own: [5] },
  Mo: { ex: 2,  deb: 8,  mt: [2, 3, 30],  own: [4] },
  Ma: { ex: 10, deb: 4,  mt: [1, 0, 12],  own: [1, 8] },
  Me: { ex: 6,  deb: 12, mt: [6, 15, 20], own: [3, 6] },
  Ju: { ex: 4,  deb: 10, mt: [9, 0, 10],  own: [9, 12] },
  Ve: { ex: 12, deb: 6,  mt: [7, 0, 15],  own: [2, 7] },
  Sa: { ex: 7,  deb: 1,  mt: [11, 0, 20], own: [10, 11] }
};

function getNatScore(p1, p2) {
  if (p1 === p2) return 0;
  const cfg = NAT_FRIENDS[p1];
  if (!cfg) return 0;
  if (cfg.F.includes(p2)) return 1;
  if (cfg.E.includes(p2)) return -1;
  return 0;
}

function getTempScore(sign1, sign2) {
  const diff = ((sign2 - sign1 + 12) % 12) + 1;
  return [2, 3, 4, 10, 11, 12].includes(diff) ? 1 : -1;
}

function resolveBirthUtcMs(chart) {
  if (chart?.meta?.utcIso) {
    const parsed = Date.parse(chart.meta.utcIso);
    if (Number.isFinite(parsed)) return parsed;
  }
  if (chart?.vimshottari?.mahadashas?.[0]?.startUtc) {
    const parsed = Date.parse(chart.vimshottari.mahadashas[0].startUtc);
    if (Number.isFinite(parsed)) return parsed;
  }
  if (chart?.meta?.birthDate) {
    const [y, m, d] = String(chart.meta.birthDate).split('-').map(Number);
    return Date.UTC(y, (m || 1) - 1, d || 1, 0, 0, 0);
  }
  return Date.now();
}

/**
 * 1. Yogini Dasha (36-year cycle x 3 = 108 years)
 * Formula: (Moon Nakshatra Num + 3) % 8 (0 -> 8 Sankata)
 */
function computeYoginiDasha(chart) {
  const moon = chart?.planets?.Mo;
  if (!moon) throw new Error('Moon position is required for Yogini Dasha.');

  const nakSpan = 360 / 27;
  const rawLon = Number.isFinite(moon.longitudeDeg) ? moon.longitudeDeg : (Number.isFinite(moon.siderealLon) ? moon.siderealLon : (Number.isFinite(moon.lon) ? moon.lon : ((Number(moon.signNum || 1) - 1) * 30 + Number(moon.degInSign || 0))));
  const lon = ((rawLon % 360) + 360) % 360;
  const nakNum = moon.nakshatraNum || (Math.min(26, Math.floor(lon / nakSpan)) + 1);
  const elapsedFraction = Number.isFinite(moon.elapsedFraction)
    ? moon.elapsedFraction
    : ((lon - (nakNum - 1) * nakSpan) / nakSpan);

  const startIdx = (nakNum + 3 - 1) % 8; // 0..7
  const firstYogini = YOGINI_SEQ[startIdx];
  const elapsedYearsFirst = firstYogini.years * elapsedFraction;
  const balanceAtBirthYears = firstYogini.years - elapsedYearsFirst;

  const birthMs = resolveBirthUtcMs(chart);
  const firstMdStartMs = birthMs - elapsedYearsFirst * SOLAR_YEAR_DAYS * MS_PER_DAY;

  const mahadashas = [];
  let cursorMs = firstMdStartMs;

  // 3 full cycles = 24 Mahadashas = 108 years
  for (let i = 0; i < 24; i++) {
    const cycleNumber = Math.floor(i / 8) + 1;
    const mdIdx = (startIdx + i) % 8;
    const mdY = YOGINI_SEQ[mdIdx];
    const mdDurationMs = mdY.years * SOLAR_YEAR_DAYS * MS_PER_DAY;
    const mdStartMs = cursorMs;
    const mdEndMs = mdStartMs + mdDurationMs;

    const antardashas = [];
    let adCursorMs = mdStartMs;

    for (let j = 0; j < 8; j++) {
      const adY = YOGINI_SEQ[(mdIdx + j) % 8];
      const adYears = (mdY.years * adY.years) / 36;
      const adDurationMs = adYears * SOLAR_YEAR_DAYS * MS_PER_DAY;
      const adStartMs = adCursorMs;
      const adEndMs = adStartMs + adDurationMs;

      if (adEndMs > birthMs) {
        antardashas.push({
          yoginiCode: adY.code,
          yoginiEn: adY.en,
          yoginiHi: adY.hi,
          lordCode: adY.lord,
          lordHi: PLANET_NAME_HI[adY.lord],
          lordShortHi: PLANET_SHORT_HI[adY.lord],
          startUtc: new Date(Math.max(adStartMs, birthMs)).toISOString(),
          rawStartUtc: new Date(adStartMs).toISOString(),
          endUtc: new Date(adEndMs).toISOString(),
          durationYears: adYears
        });
      }
      adCursorMs = adEndMs;
    }

    mahadashas.push({
      sequenceNo: i + 1,
      cycleNumber,
      yoginiCode: mdY.code,
      yoginiEn: mdY.en,
      yoginiHi: mdY.hi,
      lordCode: mdY.lord,
      lordHi: PLANET_NAME_HI[mdY.lord],
      lordShortHi: PLANET_SHORT_HI[mdY.lord],
      years: mdY.years,
      startUtc: new Date(Math.max(mdStartMs, birthMs)).toISOString(),
      rawStartUtc: new Date(mdStartMs).toISOString(),
      endUtc: new Date(mdEndMs).toISOString(),
      antardashas
    });

    cursorMs = mdEndMs;
  }

  return {
    system: 'yogini',
    cycleYears: 36,
    totalCycles: 3,
    totalYears: 108,
    birthNakshatraNum: nakNum,
    birthNakshatraHi: moon.nakshatraHi || '',
    balanceAtBirthYears,
    mahadashas
  };
}

/**
 * 2. Jaimini System:
 *  - 7 Chara Karakas (Atma, Amatya, Bhratri, Matri, Pitri, Gnati, Dara) + Sthira Karakas
 *  - Karakamsha Sign & Swamsha Chart
 *  - Chara Dasha (12 Rashi Mahadashas + Antardashas)
 */
function pickStrongerDualLord(signNum, c1, c2, planets) {
  const p1 = planets[c1];
  const p2 = planets[c2];
  if (!p1) return c2;
  if (!p2) return c1;

  // Rule 1: If one is in own sign and the other is not, pick the one NOT in own sign
  const inOwn1 = p1.signNum === signNum;
  const inOwn2 = p2.signNum === signNum;
  if (inOwn1 && !inOwn2) return c2;
  if (inOwn2 && !inOwn1) return c1;

  // Rule 2: Planet conjunct more planets is stronger
  const countInSign = (s) => Object.values(planets).filter(p => p && p.signNum === s).length;
  const cnt1 = countInSign(p1.signNum);
  const cnt2 = countInSign(p2.signNum);
  if (cnt1 !== cnt2) return cnt1 > cnt2 ? c1 : c2;

  // Rule 3: Higher degree in sign
  return p1.signDegree >= p2.signDegree ? c1 : c2;
}

function getJaiminiSignLord(signNum, planets) {
  if (signNum === 8) return pickStrongerDualLord(8, 'Ma', 'Ke', planets);
  if (signNum === 11) return pickStrongerDualLord(11, 'Sa', 'Ra', planets);
  return RASHIS[signNum].lord;
}

function calcCharaDashaYears(signNum, planets) {
  const lordCode = getJaiminiSignLord(signNum, planets);
  const lordSign = planets[lordCode].signNum;
  if (lordSign === signNum) return 12;

  // Direct counting (Savya / Odd-footed signs): Ar(1), Ta(2), Ge(3), Li(7), Sc(8), Sg(9)
  // Reverse counting (Apasavya / Even-footed signs): Cn(4), Le(5), Vi(6), Cp(10), Aq(11), Pi(12)
  const isDirect = [1, 2, 3, 7, 8, 9].includes(signNum);
  const diff = isDirect
    ? (lordSign - signNum + 12) % 12
    : (signNum - lordSign + 12) % 12;
  return diff === 0 ? 12 : diff;
}

function computeJaiminiSystem(chart) {
  const planets = chart?.planets;
  const lagna = chart?.lagna;
  if (!planets || !lagna) throw new Error('Chart planets and lagna are required for Jaimini System.');

  // 7 Chara Karakas (Su..Sa sorted descending by degree in sign)
  const charaDefs = [
    { key: 'Atma',    code: 'AK',  en: 'Atmakaraka',   hi: 'आत्मकारक',   sthira: 'Su' },
    { key: 'Amatya',  code: 'AmK', en: 'Amatyakaraka', hi: 'अमात्यकारक', sthira: 'Me' },
    { key: 'Bhratri', code: 'BK',  en: 'Bhratrikaraka',hi: 'भ्रातृकारक', sthira: 'Ma' },
    { key: 'Matri',   code: 'MK',  en: 'Matrikaraka',  hi: 'मातृकारक',   sthira: 'Mo' },
    { key: 'Pitri',   code: 'PK',  en: 'Pitrikaraka',  hi: 'पितृकारक',   sthira: 'Ju' },
    { key: 'Gnati',   code: 'GK',  en: 'Gnatikaraka',  hi: 'ज्ञातिकारक', sthira: 'Sa' },
    { key: 'Dara',    code: 'DK',  en: 'Darakaraka',   hi: 'दारकारक',    sthira: 'Ve' }
  ];

  const sorted7 = PLANET_CODES_7
    .map(c => ({ code: c, deg: (planets[c].signDegree ?? planets[c].degInSign ?? 0) }))
    .sort((a, b) => b.deg - a.deg);

  const charaKarakas = charaDefs.map((def, idx) => {
    const pCode = sorted7[idx].code;
    return {
      karaka: def.key,
      code: def.code,
      nameEn: def.en,
      nameHi: def.hi,
      planetCode: pCode,
      planetHi: PLANET_NAME_HI[pCode],
      signNum: planets[pCode].signNum,
      signDegree: sorted7[idx].deg
    };
  });

  const sthiraKarakas = charaDefs.map(def => ({
    karaka: def.key,
    code: def.code,
    nameEn: def.en,
    nameHi: def.hi,
    planetCode: def.sthira,
    planetHi: PLANET_NAME_HI[def.sthira]
  }));

  // Mathematical D9 (Navamsha) sign helper when chart.vargas.D9 is absent
  function computeD9SignNum(pData) {
    const s0 = (pData.signNum || 1) - 1;
    const rawDeg = pData.signDegree ?? pData.degInSign ?? (Number.isFinite(pData.longitudeDeg) ? ((pData.longitudeDeg % 30) + 30) % 30 : 0);
    const part = Math.floor(Math.max(0, Math.min(29.999999, rawDeg)) / (30 / 9));
    return (([0, 9, 6, 3][s0 % 4] + part) % 12) + 1;
  }

  // Karakamsha: Atmakaraka's Navamsha (D9) sign
  const akCode = charaKarakas[0].planetCode;
  const d9Planets = chart?.vargas?.D9?.planets;
  const karakamshaSignNum = d9Planets?.[akCode]?.signNum || computeD9SignNum(planets[akCode]);

  const karakamshaRashi = RASHIS[karakamshaSignNum];

  // Swamsha: Karakamsha Lagna with D9 (Navamsha) planet placements & Karakamsha D1 placements
  const swamshaPlanets = {};
  const karakamshaD1Planets = {};
  for (const [pCode, pData] of Object.entries(planets)) {
    const d1Sign = pData.signNum;
    const d9Sign = d9Planets?.[pCode]?.signNum || computeD9SignNum(pData);
    karakamshaD1Planets[pCode] = {
      signNum: d1Sign,
      signHi: RASHIS[d1Sign].hi,
      houseNumber: ((d1Sign - karakamshaSignNum + 12) % 12) + 1
    };
    swamshaPlanets[pCode] = {
      signNum: d9Sign,
      signHi: RASHIS[d9Sign].hi,
      houseNumber: ((d9Sign - karakamshaSignNum + 12) % 12) + 1
    };
  }

  const swamsha = {
    lagnaSignNum: karakamshaSignNum,
    lagnaSignCode: karakamshaRashi.code,
    lagnaSignEn: karakamshaRashi.en,
    lagnaSignHi: karakamshaRashi.hi,
    atmakaraka: akCode,
    atmakarakaHi: PLANET_NAME_HI[akCode],
    planets: swamshaPlanets,
    karakamshaPlanets: karakamshaD1Planets
  };

  // Chara Dasha: 12 Rashi Mahadashas + Antardashas
  // Mahadasha direction: Odd Lagna -> Direct (+1), Even Lagna -> Reverse (-1)
  const lagnaSign = lagna.signNum;
  const mdDir = (lagnaSign % 2 === 1) ? 1 : -1;
  const birthMs = resolveBirthUtcMs(chart);

  const charaDasha = [];
  let cursorMs = birthMs;

  for (let i = 0; i < 12; i++) {
    const mdSign = ((lagnaSign - 1 + mdDir * i + 120) % 12) + 1;
    const years = calcCharaDashaYears(mdSign, planets);
    const mdDurationMs = years * SOLAR_YEAR_DAYS * MS_PER_DAY;
    const mdStartMs = cursorMs;
    const mdEndMs = mdStartMs + mdDurationMs;

    // Antardasha direction: Direct for [1, 5, 6, 7, 11, 12], Reverse for [2, 3, 4, 8, 9, 10]
    const adDir = [1, 5, 6, 7, 11, 12].includes(mdSign) ? 1 : -1;
    const adDurationYears = years / 12;
    const adDurationMs = mdDurationMs / 12;

    const antardashas = [];
    let adCursorMs = mdStartMs;
    for (let j = 1; j <= 12; j++) {
      const adSign = ((mdSign - 1 + adDir * j + 120) % 12) + 1;
      const adStartMs = adCursorMs;
      const adEndMs = adStartMs + adDurationMs;
      const adRashi = RASHIS[adSign];
      antardashas.push({
        signNum: adSign,
        signCode: adRashi.code,
        signEn: adRashi.en,
        signHi: adRashi.hi,
        startUtc: new Date(adStartMs).toISOString(),
        endUtc: new Date(adEndMs).toISOString(),
        durationYears: adDurationYears
      });
      adCursorMs = adEndMs;
    }

    const mdRashi = RASHIS[mdSign];
    charaDasha.push({
      sequenceNo: i + 1,
      signNum: mdSign,
      signCode: mdRashi.code,
      signEn: mdRashi.en,
      signHi: mdRashi.hi,
      lordCode: getJaiminiSignLord(mdSign, planets),
      years,
      startUtc: new Date(mdStartMs).toISOString(),
      endUtc: new Date(mdEndMs).toISOString(),
      antardashas
    });

    cursorMs = mdEndMs;
  }

  return {
    charaKarakas,
    sthiraKarakas,
    karakamshaSignNum,
    karakamshaSignHi: karakamshaRashi.hi,
    swamsha,
    charaDasha
  };
}

/**
 * 3. Planetary Avasthas (Sun-Saturn) in Hindi:
 *  - Jagrat / Swapna / Sushupti
 *  - Baladi (बाल / कुमार / युवा / वृद्ध / मृत)
 *  - Deeptadi (दीप्त / स्वस्थ / मुदित / शान्त / दीन / दुःखित / विकल / खल / भीत)
 */
function computePlanetaryAvasthas(chart) {
  const planets = chart?.planets;
  if (!planets) throw new Error('Chart planets are required for Planetary Avasthas.');

  const d1Signs = {};
  for (const c of PLANET_CODES_7) d1Signs[c] = planets[c].signNum;

  const result = {};

  for (const c of PLANET_CODES_7) {
    const p = planets[c];
    const signNum = p.signNum;
    const deg = (p.signDegree ?? p.degInSign ?? 0);
    const isOdd = signNum % 2 === 1;

    // Baladi Avastha
    const slab = Math.min(4, Math.floor(deg / 6));
    const baladiNames = ['बाल', 'कुमार', 'युवा', 'वृद्ध', 'मृत'];
    const baladi = isOdd ? baladiNames[slab] : baladiNames[4 - slab];

    // Planetary dignity & Panchadha Maitri with dispositor
    const rule = DIGNITY_RULES[c];
    const isExalted = signNum === rule.ex && !(c === 'Mo' && deg >= 3);
    const isMooltrikona = Boolean(rule.mt && signNum === rule.mt[0] && deg >= rule.mt[1] && deg < rule.mt[2]);
    const isOwn = rule.own.includes(signNum);
    const isDebilitated = signNum === rule.deb;
    const dispositor = RASHIS[signNum].lord;
    const maitriTotal = getNatScore(c, dispositor) + getTempScore(d1Signs[c], d1Signs[dispositor]);

    // Jagrat / Swapna / Sushupti (BPHS Ch. 45 — based on planetary dignity)
    // Exalted / Mooltrikona / Own -> जाग्रत, Friend / Neutral -> स्वप्न, Enemy / Debilitated -> सुषुप्ति
    let jagrat;
    if (isExalted || isMooltrikona || isOwn) {
      jagrat = 'जाग्रत';
    } else if (isDebilitated || maitriTotal < 0) {
      jagrat = 'सुषुप्ति';
    } else {
      jagrat = 'स्वप्न';
    }

    // Deeptadi Avastha
    let deeptadi;
    if (p.combust) {
      deeptadi = 'विकल';
    } else if (isExalted) {
      deeptadi = 'दीप्त';
    } else if (isDebilitated) {
      deeptadi = 'भीत';
    } else if (isMooltrikona || isOwn) {
      deeptadi = 'स्वस्थ';
    } else {
      if (maitriTotal >= 2) deeptadi = 'मुदित';
      else if (maitriTotal === 1) deeptadi = 'शान्त';
      else if (maitriTotal === 0) deeptadi = 'दीन';
      else if (maitriTotal === -1) deeptadi = 'दुःखित';
      else deeptadi = 'खल';
    }

    result[c] = {
      planetCode: c,
      planetHi: PLANET_NAME_HI[c],
      jagrat,
      baladi,
      deeptadi
    };
  }

  return result;
}

/**
 * 4. Maitri Chakra:
 *  - Returns { naisargika, tatkalika, panchadha } 7x7 matrices in Hindi
 *  - Labels: अतिमित्र, मित्र, सम, शत्रु, अतिशत्रु
 */
function computeMaitriChakra(chart) {
  const planets = chart?.planets;
  if (!planets) throw new Error('Chart planets are required for Maitri Chakra.');

  const naisargika = {};
  const tatkalika = {};
  const panchadha = {};

  for (const p1 of PLANET_CODES_7) {
    naisargika[p1] = {};
    tatkalika[p1] = {};
    panchadha[p1] = {};

    for (const p2 of PLANET_CODES_7) {
      if (p1 === p2) {
        naisargika[p1][p2] = null;
        tatkalika[p1][p2] = null;
        panchadha[p1][p2] = null;
        continue;
      }

      const nat = getNatScore(p1, p2);
      const temp = getTempScore(planets[p1].signNum, planets[p2].signNum);
      const total = nat + temp;

      naisargika[p1][p2] = nat === 1 ? 'मित्र' : (nat === -1 ? 'शत्रु' : 'सम');
      tatkalika[p1][p2] = temp === 1 ? 'मित्र' : 'शत्रु';

      if (total >= 2) panchadha[p1][p2] = 'अतिमित्र';
      else if (total === 1) panchadha[p1][p2] = 'मित्र';
      else if (total === 0) panchadha[p1][p2] = 'सम';
      else if (total === -1) panchadha[p1][p2] = 'शत्रु';
      else panchadha[p1][p2] = 'अतिशत्रु';
    }
  }

  return {
    planets: PLANET_CODES_7,
    naisargika,
    tatkalika,
    panchadha
  };
}

module.exports = {
  computeYoginiDasha,
  computeJaiminiSystem,
  computePlanetaryAvasthas,
  computeMaitriChakra
};

  };
  _factories["./classic-kp-lalkitab"] = function (require, module, exports) {
'use strict';

/**
 * Astro Ankit Jyotish — Classic KP System, Lal Kitab & Prastarashtakavarga Engine
 * Pure mathematical derivations from verified sidereal chart data:
 *  1. computeKpSystem(chart)         — KP New Ayanamsa, Ruling Planets, 12 Placidus Cusps,
 *                                      9+ Planets (Sign/Star/Sub/Sub-Sub), House & Planet Significators (A–D)
 *  2. computeLalKitabSystem(chart)   — Lal Kitab Planet Table (Pakka Ghar, Soya/Jaga, Kismat Jaganewala, Nek/Manda),
 *                                      35-Year Dasha & Varshaphal Cycle, House-wise Hindi Phalkathan & Remedies
 *  3. computePrastarashtakavarga(chart) — 7 Planets x 8 Contributors x 12 Rashis (0/1) + totals matching BAV
 */

const PLANET_CODES_7 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
const ALL_CONTRIB_8 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Asc'];

const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
const VIMSHOTTARI_YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };

const SIGN_LORDS = [null, 'Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];

const RASHIS = [
  { num: 1,  code: 'ARIES',       en: 'Aries',       hi: 'मेष',     lord: 'Ma' },
  { num: 2,  code: 'TAURUS',      en: 'Taurus',      hi: 'वृषभ',    lord: 'Ve' },
  { num: 3,  code: 'GEMINI',      en: 'Gemini',      hi: 'मिथुन',   lord: 'Me' },
  { num: 4,  code: 'CANCER',      en: 'Cancer',      hi: 'कर्क',     lord: 'Mo' },
  { num: 5,  code: 'LEO',         en: 'Leo',         hi: 'सिंह',     lord: 'Su' },
  { num: 6,  code: 'VIRGO',       en: 'Virgo',       hi: 'कन्या',    lord: 'Me' },
  { num: 7,  code: 'LIBRA',       en: 'Libra',       hi: 'तुला',     lord: 'Ve' },
  { num: 8,  code: 'SCORPIO',     en: 'Scorpio',     hi: 'वृश्चिक',  lord: 'Ma' },
  { num: 9,  code: 'SAGITTARIUS', en: 'Sagittarius', hi: 'धनु',      lord: 'Ju' },
  { num: 10, code: 'CAPRICORN',   en: 'Capricorn',   hi: 'मकर',     lord: 'Sa' },
  { num: 11, code: 'AQUARIUS',    en: 'Aquarius',    hi: 'कुम्भ',    lord: 'Sa' },
  { num: 12, code: 'PISCES',      en: 'Pisces',      hi: 'मीन',     lord: 'Ju' }
];

const NAKSHATRAS = [
  { num: 1,  en: 'Ashwini',           hi: 'अश्विनी',       lord: 'Ke' },
  { num: 2,  en: 'Bharani',           hi: 'भरणी',         lord: 'Ve' },
  { num: 3,  en: 'Krittika',          hi: 'कृत्तिका',      lord: 'Su' },
  { num: 4,  en: 'Rohini',            hi: 'रोहिणी',        lord: 'Mo' },
  { num: 5,  en: 'Mrigashira',        hi: 'मृगशिरा',      lord: 'Ma' },
  { num: 6,  en: 'Ardra',             hi: 'आर्द्रा',       lord: 'Ra' },
  { num: 7,  en: 'Punarvasu',         hi: 'पुनर्वसु',      lord: 'Ju' },
  { num: 8,  en: 'Pushya',            hi: 'पुष्य',         lord: 'Sa' },
  { num: 9,  en: 'Ashlesha',          hi: 'आश्लेषा',       lord: 'Me' },
  { num: 10, en: 'Magha',             hi: 'मघा',          lord: 'Ke' },
  { num: 11, en: 'Purva Phalguni',    hi: 'पूर्वाफाल्गुनी', lord: 'Ve' },
  { num: 12, en: 'Uttara Phalguni',   hi: 'उत्तराफाल्गुनी', lord: 'Su' },
  { num: 13, en: 'Hasta',             hi: 'हस्त',         lord: 'Mo' },
  { num: 14, en: 'Chitra',            hi: 'चित्रा',        lord: 'Ma' },
  { num: 15, en: 'Swati',             hi: 'स्वाती',        lord: 'Ra' },
  { num: 16, en: 'Vishakha',          hi: 'विशाखा',       lord: 'Ju' },
  { num: 17, en: 'Anuradha',          hi: 'अनुराधा',       lord: 'Sa' },
  { num: 18, en: 'Jyeshtha',          hi: 'ज्येष्ठा',      lord: 'Me' },
  { num: 19, en: 'Mula',              hi: 'मूल',          lord: 'Ke' },
  { num: 20, en: 'Purva Ashadha',     hi: 'पूर्वाषाढा',    lord: 'Ve' },
  { num: 21, en: 'Uttara Ashadha',    hi: 'उत्तराषाढा',   lord: 'Su' },
  { num: 22, en: 'Shravana',          hi: 'श्रवण',        lord: 'Mo' },
  { num: 23, en: 'Dhanishta',         hi: 'धनिष्ठा',       lord: 'Ma' },
  { num: 24, en: 'Shatabhisha',       hi: 'शतभिषा',       lord: 'Ra' },
  { num: 25, en: 'Purva Bhadrapada',  hi: 'पूर्वभाद्रपद', lord: 'Ju' },
  { num: 26, en: 'Uttara Bhadrapada', hi: 'उत्तरभाद्रपद', lord: 'Sa' },
  { num: 27, en: 'Revati',            hi: 'रेवती',        lord: 'Me' }
];

const PLANET_META = {
  Asc: { code: 'Asc', en: 'Ascendant', hi: 'लग्न',  shortHi: 'ल' },
  Su:  { code: 'Su',  en: 'Sun',       hi: 'सूर्य', shortHi: 'सू' },
  Mo:  { code: 'Mo',  en: 'Moon',      hi: 'चन्द्र', shortHi: 'चं' },
  Ma:  { code: 'Ma',  en: 'Mars',      hi: 'मंगल', shortHi: 'मं' },
  Me:  { code: 'Me',  en: 'Mercury',   hi: 'बुध',  shortHi: 'बु' },
  Ju:  { code: 'Ju',  en: 'Jupiter',   hi: 'गुरु', shortHi: 'गु' },
  Ve:  { code: 'Ve',  en: 'Venus',     hi: 'शुक्र', shortHi: 'शु' },
  Sa:  { code: 'Sa',  en: 'Saturn',    hi: 'शनि',  shortHi: 'श' },
  Ra:  { code: 'Ra',  en: 'Rahu',      hi: 'राहु', shortHi: 'रा' },
  Ke:  { code: 'Ke',  en: 'Ketu',      hi: 'केतु', shortHi: 'के' }
};

const VARA_LORDS = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const VARA_NAMES_HI = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

// KP New Ayanamsa offset from Lahiri (~0°05'24" = 324 arcsec = 0.09 deg)
const KP_NEW_OFFSET_DEG = 324 / 3600; // 0.09°

function norm360(d) {
  return ((d % 360) + 360) % 360;
}

function arcForward(fromDeg, toDeg) {
  return ((toDeg - fromDeg) % 360 + 360) % 360;
}

function formatDMS(degInSign) {
  const d = Math.max(0, degInSign);
  let D = Math.floor(d);
  let rem = (d - D) * 60;
  let M = Math.floor(rem);
  let S = Math.round((rem - M) * 60);
  if (S === 60) { S = 0; M += 1; }
  if (M === 60) { M = 0; D += 1; }
  return `${String(D).padStart(2, '0')}°${String(M).padStart(2, '0')}'${String(S).padStart(2, '0')}"`;
}

function formatFullDMS(lonDeg) {
  const lon = norm360(lonDeg);
  let D = Math.floor(lon);
  let rem = (lon - D) * 60;
  let M = Math.floor(rem);
  let S = Math.round((rem - M) * 60);
  if (S === 60) { S = 0; M += 1; }
  if (M === 60) { M = 0; D += 1; }
  D = D % 360;
  return `${String(D).padStart(3, '0')}°${String(M).padStart(2, '0')}'${String(S).padStart(2, '0')}"`;
}

function getSignInfo(longitudeDeg) {
  const lon = norm360(longitudeDeg);
  const idx = Math.floor(lon / 30);
  const r = RASHIS[idx];
  const signDegree = lon - idx * 30;
  return {
    signNum: r.num,
    signCode: r.code,
    signEn: r.en,
    signHi: r.hi,
    signLord: r.lord,
    signLordHi: PLANET_META[r.lord].hi,
    signDegree,
    dms: formatDMS(signDegree)
  };
}

function getKpNakshatraSub(longitudeDeg) {
  const lon = norm360(longitudeDeg);
  const nakSpan = 360 / 27; // 13°20'
  const nakIdx = Math.min(26, Math.floor(lon / nakSpan));
  const nak = NAKSHATRAS[nakIdx];
  const starLord = nak.lord;
  const offsetInNak = lon - nakIdx * nakSpan;
  const pada = Math.min(4, Math.floor(offsetInNak / (nakSpan / 4)) + 1);

  // Sub Lord
  const starIdx = VIMSHOTTARI_ORDER.indexOf(starLord);
  let cursor = 0;
  let subLord = starLord;
  let subStart = 0;
  let subSpan = nakSpan;
  for (let i = 0; i < 9; i++) {
    const cand = VIMSHOTTARI_ORDER[(starIdx + i) % 9];
    const span = (nakSpan * VIMSHOTTARI_YEARS[cand]) / 120;
    if (offsetInNak < cursor + span || i === 8) {
      subLord = cand;
      subStart = cursor;
      subSpan = span;
      break;
    }
    cursor += span;
  }

  // Sub-Sub Lord
  const offsetInSub = offsetInNak - subStart;
  const subIdx = VIMSHOTTARI_ORDER.indexOf(subLord);
  let subSubCursor = 0;
  let subSubLord = subLord;
  for (let j = 0; j < 9; j++) {
    const cand = VIMSHOTTARI_ORDER[(subIdx + j) % 9];
    const span = (subSpan * VIMSHOTTARI_YEARS[cand]) / 120;
    if (offsetInSub < subSubCursor + span || j === 8) {
      subSubLord = cand;
      break;
    }
    subSubCursor += span;
  }

  return {
    nakshatraNum: nak.num,
    nakshatraEn: nak.en,
    nakshatraHi: nak.hi,
    pada,
    starLord,
    starLordHi: PLANET_META[starLord].hi,
    starLordShortHi: PLANET_META[starLord].shortHi,
    subLord,
    subLordHi: PLANET_META[subLord].hi,
    subLordShortHi: PLANET_META[subLord].shortHi,
    subSubLord,
    subSubLordHi: PLANET_META[subSubLord].hi,
    subSubLordShortHi: PLANET_META[subSubLord].shortHi
  };
}

/**
 * Pure-JS Placidus Tropical House Cusps from Julian Day (UT), Latitude, Longitude (East +).
 * Returns array of 12 tropical longitudes [cusp1..cusp12].
 */
function calcPlacidusTropicalCusps(jdUt, latDeg, lonDeg) {
  const rad = Math.PI / 180;
  const d = jdUt - 2451545.0;
  const T = d / 36525.0;

  // Greenwich Mean Sidereal Time (deg)
  const gmst = norm360(
    280.46061837 +
    360.98564736629 * d +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0
  );
  const ramc = norm360(gmst + lonDeg);
  const ramcRad = ramc * rad;
  const epsRad = (23.4392911 - 0.0130042 * T) * rad;
  const latRad = Math.max(-66.0, Math.min(66.0, latDeg)) * rad;

  // MC (House 10)
  const mcRad = Math.atan2(Math.sin(ramcRad), Math.cos(ramcRad) * Math.cos(epsRad));
  const mc = norm360(mcRad / rad);

  // Ascendant (House 1)
  const ascRad = Math.atan2(
    Math.cos(ramcRad),
    -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))
  );
  const asc = norm360(ascRad / rad);

  // Iterative Placidus cusp solver for Houses 11, 12, 2, 3
  function solvePlacidusCusp(isDiurnal, frac) {
    // Initial guess for RA
    let raDeg = isDiurnal
      ? norm360(ramc + frac * 90)
      : norm360(ramc + 180 - frac * 90);

    for (let iter = 0; iter < 12; iter++) {
      const raR = raDeg * rad;
      const lonR = Math.atan2(Math.sin(raR), Math.cos(raR) * Math.cos(epsRad));
      const sinDecl = Math.sin(epsRad) * Math.sin(lonR);
      const decl = Math.asin(Math.max(-1, Math.min(1, sinDecl)));
      const tanArg = Math.max(-0.9999, Math.min(0.9999, Math.tan(latRad) * Math.tan(decl)));
      const adDeg = Math.asin(tanArg) / rad;
      const semiArc = isDiurnal ? (90 + adDeg) : (90 - adDeg);
      const nextRa = isDiurnal
        ? norm360(ramc + frac * semiArc)
        : norm360(ramc + 180 - frac * semiArc);
      if (Math.abs(((nextRa - raDeg + 540) % 360) - 180) < 1e-6) {
        raDeg = nextRa;
        break;
      }
      raDeg = nextRa;
    }
    const finalRaR = raDeg * rad;
    const finalLonR = Math.atan2(Math.sin(finalRaR), Math.cos(finalRaR) * Math.cos(epsRad));
    return norm360(finalLonR / rad);
  }

  const c11 = solvePlacidusCusp(true, 1 / 3);
  const c12 = solvePlacidusCusp(true, 2 / 3);
  const c2  = solvePlacidusCusp(false, 2 / 3);
  const c3  = solvePlacidusCusp(false, 1 / 3);

  return [
    asc,               // 1
    c2,                // 2
    c3,                // 3
    norm360(mc + 180), // 4 (IC)
    norm360(c11 + 180),// 5
    norm360(c12 + 180),// 6
    norm360(asc + 180),// 7 (Desc)
    norm360(c2 + 180), // 8
    norm360(c3 + 180), // 9
    mc,                // 10
    c11,               // 11
    c12                // 12
  ];
}

/**
 * Determine KP Day Lord (Vedic weekday changes at sunrise; approx 6 AM fallback if sunrise missing)
 */
function resolveKpDayLord(chart) {
  const varaToCode = {
    'रविवार': 'Su', 'सोमवार': 'Mo', 'मंगलवार': 'Ma', 'बुधवार': 'Me',
    'गुरुवार': 'Ju', 'शुक्रवार': 'Ve', 'शनिवार': 'Sa'
  };
  const meta = chart.meta || {};
  if (meta.birthDate) {
    const [yy, mm, dd] = String(meta.birthDate).split('-').map(Number);
    const [hh, mi] = String(meta.birthTime || '12:00').split(':').map(Number);
    const localHr = (hh || 0) + (mi || 0) / 60;
    let dow = new Date(Date.UTC(yy, mm - 1, dd, 12, 0, 0)).getUTCDay();
    // Standard sunrise ~6:00-7:05; if chart.panchang or astronomical check isn't given, use ~6.0h or sunrise
    let sunriseHr = 6.0;
    if (Number.isFinite(meta.latitude) && Number.isFinite(meta.julianDayUt)) {
      const rad = Math.PI / 180;
      const nDay = Math.floor(meta.julianDayUt - 2451545.0 + 0.5);
      const T = nDay / 36525.0;
      const L0 = norm360(280.46646 + 36000.76983 * T);
      const M = norm360(357.52911 + 35999.05029 * T);
      const C = (1.914602 - 0.004817 * T) * Math.sin(M * rad) + 0.019993 * Math.sin(2 * M * rad);
      const sunLon = norm360(L0 + C);
      const eps = 23.4392911 - 0.0130042 * T;
      const decl = Math.asin(Math.sin(eps * rad) * Math.sin(sunLon * rad));
      const y = Math.pow(Math.tan((eps * rad) / 2), 2);
      const eotMin = (4 / rad) * (y * Math.sin(2 * L0 * rad) - 2 * 0.016708634 * Math.sin(M * rad));
      const cosH = Math.max(-0.999, Math.min(0.999,
        (Math.sin(-0.8333 * rad) - Math.sin(meta.latitude * rad) * Math.sin(decl)) /
        (Math.cos(meta.latitude * rad) * Math.cos(decl))
      ));
      const halfDay = (Math.acos(cosH) / rad) / 15.0;
      let tzH = 5.5;
      if (meta.utcIso) {
        const localMs = Date.UTC(yy, mm - 1, dd, hh || 0, mi || 0, 0);
        const utcMs = Date.parse(meta.utcIso);
        if (Number.isFinite(utcMs)) tzH = (localMs - utcMs) / 3600000;
      }
      const noon = 12.0 + tzH - ((meta.longitude || 0) / 15.0) - (eotMin / 60.0);
      sunriseHr = noon - halfDay;
    }
    if (localHr < sunriseHr) dow = (dow + 6) % 7;
    const code = VARA_LORDS[dow];
    return { code, nameHi: PLANET_META[code].hi, varaHi: VARA_NAMES_HI[dow] };
  }
  const fallback = varaToCode[chart.panchang?.varaHi] || 'Su';
  return { code: fallback, nameHi: PLANET_META[fallback].hi, varaHi: chart.panchang?.varaHi || '' };
}

/**
 * 1. Krishnamurti Paddhati (KP) System
 */
function computeKpSystem(chart) {
  if (!chart || !chart.planets || !chart.lagna) {
    throw new Error('computeKpSystem: valid chart with lagna and planets is required.');
  }

  const meta = chart.meta || {};
  const isAlreadyKp = meta.ayanamsaCode === 'kp';
  const kpOffset = isAlreadyKp ? 0 : KP_NEW_OFFSET_DEG;
  const lahiriAyan = Number.isFinite(meta.ayanamsaValue) ? meta.ayanamsaValue : 23.97;
  const kpAyanamsaDeg = isAlreadyKp ? lahiriAyan : Math.max(0, lahiriAyan - KP_NEW_OFFSET_DEG);

  // 12 Bhava Cusps (KP Placidus)
  let cuspLongitudes = null;
  if (Array.isArray(chart.cusps) && chart.cusps.length === 12) {
    cuspLongitudes = chart.cusps.map(c => norm360((typeof c === 'number' ? c : c.longitudeDeg) + kpOffset));
  } else if (Number.isFinite(meta.julianDayUt) && Number.isFinite(meta.latitude) && Number.isFinite(meta.longitude)) {
    const tropCusps = calcPlacidusTropicalCusps(meta.julianDayUt, meta.latitude, meta.longitude);
    cuspLongitudes = tropCusps.map(tc => norm360(tc - kpAyanamsaDeg));
  } else if (Array.isArray(chart.houses) && chart.houses.length === 12) {
    cuspLongitudes = chart.houses.map(h => norm360(h.cuspLongitude + kpOffset));
  } else {
    cuspLongitudes = Array.from({ length: 12 }, (_, i) => norm360(chart.lagna.longitudeDeg + kpOffset + i * 30));
  }

  const cusps = cuspLongitudes.map((lon, idx) => {
    const signInfo = getSignInfo(lon);
    const kpInfo = getKpNakshatraSub(lon);
    return {
      houseNumber: idx + 1,
      longitudeDeg: lon,
      fullDms: formatFullDMS(lon),
      ...signInfo,
      ...kpInfo
    };
  });

  // Helper: find KP house (1..12) for any sidereal longitude
  function findKpHouse(lon) {
    for (let h = 0; h < 12; h++) {
      const start = cuspLongitudes[h];
      const end = cuspLongitudes[(h + 1) % 12];
      const span = arcForward(start, end);
      const dist = arcForward(start, lon);
      if (dist >= 0 && dist < span) return h + 1;
    }
    return 1;
  }

  // Planets (9 classical + any extra like Uranus/Neptune/Pluto if present)
  const extraCodes = Object.keys(chart.planets).filter(k => !PLANET_CODES_9.includes(k));
  const planetOrder = [...PLANET_CODES_9, ...extraCodes];
  const planets = {};

  for (const code of planetOrder) {
    const p = chart.planets[code];
    if (!p) continue;
    const kpLon = norm360(p.longitudeDeg + kpOffset);
    const signInfo = getSignInfo(kpLon);
    const kpInfo = getKpNakshatraSub(kpLon);
    const kpHouse = findKpHouse(kpLon);
    planets[code] = {
      planetCode: code,
      nameEn: p.nameEn || PLANET_META[code]?.en || code,
      nameHi: p.nameHi || PLANET_META[code]?.hi || code,
      shortHi: p.shortHi || PLANET_META[code]?.shortHi || code,
      longitudeDeg: kpLon,
      fullDms: formatFullDMS(kpLon),
      kpHouse,
      retrograde: Boolean(p.retrograde),
      ...signInfo,
      ...kpInfo
    };
  }

  // Ruling Planets (Lagna Lord/Star/Sub, Moon Lord/Star/Sub, Day Lord)
  const lagnaCusp = cusps[0];
  const moonKp = planets.Mo;
  const dayLord = resolveKpDayLord(chart);

  const rulingPlanets = {
    lagna: {
      signLord: lagnaCusp.signLord,
      signLordHi: lagnaCusp.signLordHi,
      starLord: lagnaCusp.starLord,
      starLordHi: lagnaCusp.starLordHi,
      subLord: lagnaCusp.subLord,
      subLordHi: lagnaCusp.subLordHi
    },
    moon: moonKp ? {
      signLord: moonKp.signLord,
      signLordHi: moonKp.signLordHi,
      starLord: moonKp.starLord,
      starLordHi: moonKp.starLordHi,
      subLord: moonKp.subLord,
      subLordHi: moonKp.subLordHi
    } : null,
    dayLord: dayLord.code,
    dayLordHi: dayLord.nameHi,
    varaHi: dayLord.varaHi,
    uniqueList: [...new Set([
      lagnaCusp.subLord, lagnaCusp.starLord, lagnaCusp.signLord,
      moonKp?.subLord, moonKp?.starLord, moonKp?.signLord,
      dayLord.code
    ].filter(Boolean))]
  };

  // House Significators (A–D levels) for Houses 1..12
  const occupantsByHouse = {};
  const ownedByPlanet = {};
  for (let h = 1; h <= 12; h++) occupantsByHouse[h] = [];
  for (const c of PLANET_CODES_9) ownedByPlanet[c] = [];

  for (const c of PLANET_CODES_9) {
    if (planets[c]) occupantsByHouse[planets[c].kpHouse].push(c);
  }
  for (const cusp of cusps) {
    if (ownedByPlanet[cusp.signLord]) {
      ownedByPlanet[cusp.signLord].push(cusp.houseNumber);
    }
  }

  const houseSignificators = [];
  for (let h = 1; h <= 12; h++) {
    const cuspOwner = cusps[h - 1].signLord;
    const occupants = occupantsByHouse[h];

    // Level A: Planets in the star of occupants of house h
    const levelA = PLANET_CODES_9.filter(p => planets[p] && occupants.includes(planets[p].starLord));
    // Level B: Occupants of house h
    const levelB = [...occupants];
    // Level C: Planets in the star of the owner of house h
    const levelC = PLANET_CODES_9.filter(p => planets[p] && planets[p].starLord === cuspOwner);
    // Level D: Owner of house h
    const levelD = [cuspOwner];

    const all = [...new Set([...levelA, ...levelB, ...levelC, ...levelD])];
    houseSignificators.push({
      houseNumber: h,
      cuspOwner,
      levels: { A: levelA, B: levelB, C: levelC, D: levelD },
      significators: all,
      significatorsHi: all.map(c => PLANET_META[c].shortHi)
    });
  }

  // Planet Significators (for each of 9 planets: which houses it signifies via starLord & self)
  const planetSignificators = {};
  for (const c of PLANET_CODES_9) {
    const p = planets[c];
    if (!p) continue;
    const starLord = p.starLord;
    const starLordOcc = planets[starLord]?.kpHouse ?? null;
    const starLordOwned = ownedByPlanet[starLord] || [];
    const selfOcc = p.kpHouse;
    const selfOwned = ownedByPlanet[c] || [];

    const strong = [...new Set([...(starLordOcc ? [starLordOcc] : []), ...starLordOwned])].sort((a, b) => a - b);
    const all = [...new Set([...strong, selfOcc, ...selfOwned])].sort((a, b) => a - b);

    planetSignificators[c] = {
      planetCode: c,
      nameHi: p.nameHi,
      occupiedHouse: selfOcc,
      ownedHouses: selfOwned,
      starLord,
      starLordOccupied: starLordOcc,
      starLordOwned,
      strongHouses: strong,
      allHouses: all
    };
  }

  return {
    ayanamsaName: 'KP New',
    ayanamsaDeg: kpAyanamsaDeg,
    ayanamsaDms: formatDMS(kpAyanamsaDeg),
    offsetFromLahiriDeg: kpOffset,
    rulingPlanets,
    cusps,
    planets,
    houseSignificators,
    planetSignificators
  };
}

/**
 * 2. Lal Kitab System
 */
const LK_PAKKA_GHAR = {
  Su: [1], Mo: [4], Ma: [3, 8], Me: [7], Ju: [2, 5, 9, 12], Ve: [7], Sa: [8, 10], Ra: [12], Ke: [6]
};

// Lal Kitab Nek/Good houses (1-indexed) vs Manda/Malefic houses for each planet
const LK_GOOD_HOUSES = {
  Su: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Mo: [1, 2, 3, 4, 5, 7, 9, 12],
  Ma: [1, 2, 3, 5, 6, 9, 10, 11],
  Me: [1, 2, 4, 5, 6, 7, 11],
  Ju: [1, 2, 4, 5, 8, 9, 11, 12],
  Ve: [1, 2, 3, 4, 5, 7, 8, 11, 12],
  Sa: [2, 3, 7, 8, 10, 11, 12],
  Ra: [1, 3, 4, 6, 10, 11],
  Ke: [1, 3, 6, 9, 10, 12]
};

// Lal Kitab 35-Year Dasha Cycle (exact classical order & durations)
const LK_DASHA_CYCLE = [
  { lord: 'Sa', years: 6, subs: [{ lord: 'Ra', years: 2 }, { lord: 'Me', years: 2 }, { lord: 'Sa', years: 2 }] },
  { lord: 'Ra', years: 6, subs: [{ lord: 'Ma', years: 2 }, { lord: 'Ke', years: 2 }, { lord: 'Ra', years: 2 }] },
  { lord: 'Ke', years: 3, subs: [{ lord: 'Sa', years: 1 }, { lord: 'Ra', years: 1 }, { lord: 'Ke', years: 1 }] },
  { lord: 'Ju', years: 6, subs: [{ lord: 'Ke', years: 2 }, { lord: 'Ju', years: 2 }, { lord: 'Su', years: 2 }] },
  { lord: 'Su', years: 2, subs: [{ lord: 'Su', years: 2 / 3 }, { lord: 'Mo', years: 2 / 3 }, { lord: 'Ma', years: 2 / 3 }] },
  { lord: 'Mo', years: 1, subs: [{ lord: 'Ju', years: 1 / 3 }, { lord: 'Su', years: 1 / 3 }, { lord: 'Mo', years: 1 / 3 }] },
  { lord: 'Ve', years: 3, subs: [{ lord: 'Ma', years: 1 }, { lord: 'Su', years: 1 }, { lord: 'Mo', years: 1 }] },
  { lord: 'Ma', years: 6, subs: [{ lord: 'Ma', years: 2 }, { lord: 'Sa', years: 2 }, { lord: 'Ve', years: 2 }] },
  { lord: 'Me', years: 2, subs: [{ lord: 'Mo', years: 2 / 3 }, { lord: 'Ma', years: 2 / 3 }, { lord: 'Ju', years: 2 / 3 }] }
];

// Lal Kitab Varshaphal Annual House Progression (12-year repeating matrix for birth house -> age%12)
// Standard Lal Kitab Varshaphal table: row = natal house (1..12), col = (age - 1) % 12 (year 1..12)
const LK_VARSHAPHAL_TABLE = {
  1:  [1, 10, 9, 4, 8, 5, 7, 11, 12, 3, 2, 6],
  2:  [2, 11, 10, 5, 9, 6, 8, 12, 1, 4, 3, 7],
  3:  [3, 12, 11, 6, 10, 7, 9, 1, 2, 5, 4, 8],
  4:  [4, 1, 12, 7, 11, 8, 10, 2, 3, 6, 5, 9],
  5:  [5, 2, 1, 8, 12, 9, 11, 3, 4, 7, 6, 10],
  6:  [6, 3, 2, 9, 1, 10, 12, 4, 5, 8, 7, 11],
  7:  [7, 4, 3, 10, 2, 11, 1, 5, 6, 9, 8, 12],
  8:  [8, 5, 4, 11, 3, 12, 2, 6, 7, 10, 9, 1],
  9:  [9, 6, 5, 12, 4, 1, 3, 7, 8, 11, 10, 2],
  10: [10, 7, 6, 1, 5, 2, 4, 8, 9, 12, 11, 3],
  11: [11, 8, 7, 2, 6, 3, 5, 9, 10, 1, 12, 4],
  12: [12, 9, 8, 3, 7, 4, 6, 10, 11, 2, 1, 5]
};

// House-wise Lal Kitab Phalkathan & Remedies in Hindi (all 9 planets x 12 houses)
const LK_PHALKATHAN = {
  Su: {
    1:  { phal: 'पहले भाव में सूर्य जातक को धर्मात्मा, आत्मनिर्भर और राजसी गुणों से युक्त बनाता है। पिता से सहयोग और सम्मान मिलता है।', upay: ['पैतृक मकान में हैंडपंप लगवाएँ या पानी की व्यवस्था करें।', '24 वर्ष से पहले विवाह न करें तथा गुड़ खाकर पानी पिएँ।'] },
    2:  { phal: 'दूसरे भाव में सूर्य धन और कुटुम्ब का कारक बनता है। जातक कलात्मक और परिश्रमी होता है, पर ससुराल से विवाद से बचें।', upay: ['मंदिर में नारियल, सरसों का तेल और बादाम दान करें।', 'मुफ्त की वस्तुएँ न लें।'] },
    3:  { phal: 'तीसरे भाव में शुभ सूर्य जातक को अमीर, आत्मनिर्भर और छोटे भाइयों से युक्त बनाता है। बौद्धिक व्यवसाय, गणित व ज्योतिष में रुचि देता है।', upay: ['माँ को खुश रखते हुए उनका आशीर्वाद लें।', 'दूसरों को चावल या दूध परोसें।', 'सदाचारी रहें और बुरे कामों से बचें।'] },
    4:  { phal: 'चौथे भाव में सूर्य माता के सुख और पैतृक संपत्ति में वृद्धि करता है, पर संतान या नेत्र संबंधी सावधानी आवश्यक है।', upay: ['अंधे लोगों को भोजन कराएँ।', 'तांबे का सिक्का बहते जल में प्रवाहित करें।'] },
    5:  { phal: 'पाँचवें भाव में सूर्य संतान सुख, तेज बुद्धि और राजकीय मान-सम्मान प्रदान करता है।', upay: ['रसोई घर की पूर्व दिशा में सूर्य की रोशनी आने दें।', 'लाल बंदरों को गुड़ व चना खिलाएँ।'] },
    6:  { phal: 'छठे भाव में सूर्य शत्रुओं पर विजय दिलाता है और सरकारी कार्य में सफलता देता है, पर मामा पक्ष से संबंध मधुर रखें।', upay: ['भूमि में दबाया गया ताँबा या गेहूँ मंदिर में दें।', 'कुत्ते को रोटी खिलाएँ।'] },
    7:  { phal: 'सातवें भाव में सूर्य दांपत्य जीवन में अहं से बचने की सलाह देता है। साझेदारी में पारदर्शिता रखें।', upay: ['भोजन से पहले अग्नि में थोड़ा गुड़ अर्पित करें।', 'काली गाय की सेवा करें।'] },
    8:  { phal: 'आठवें भाव में सूर्य दीर्घायु और गूढ़ ज्ञान देता है, किंतु अशुभ होने पर सरकारी या स्वास्थ्य बाधा दे सकता है।', upay: ['800 ग्राम गुड़ या गेहूँ मंदिर में दान करें।', 'सफेद गाय की सेवा करें और क्रोध से बचें।'] },
    9:  { phal: 'नवम भाव में सूर्य भाग्योदय, तीर्थयात्रा और उच्च प्रशासनिक सफलता का कारक बनता है।', upay: ['पीतल के बर्तन में जल भरकर घर के पूर्व में रखें।', 'चाँदी के गिलास में पानी न पिएँ।'] },
    10: { phal: 'दशम भाव में सूर्य उच्च पद, नेतृत्व और पिता से लाभ देता है। निर्णय क्षमता प्रबल होती है।', upay: ['काले और नीले वस्त्रों का प्रयोग कम करें।', 'तांबे का चौकोर टुकड़ा जेब में रखें।'] },
    11: { phal: 'ग्यारहवें भाव में सूर्य आय के स्थायी स्रोत और मित्रों से लाभ दिलाता है।', upay: ['मांसाहार और मदिरा से पूर्णतः दूर रहें।', 'सोते समय सिरहाने बादाम रखकर सुबह मंदिर में दें।'] },
    12: { phal: 'बारहवें भाव में सूर्य विदेश संबंध और आध्यात्मिक उन्नति देता है, पर अनावश्यक खर्च पर नियंत्रण रखें।', upay: ['घर में आँगन खुला रखें और धूप आने दें।', 'धर्मस्थान में लगातार 43 दिन गुड़ व गेहूँ अर्पित करें।'] }
  },
  Mo: {
    1:  { phal: 'पहले भाव में चन्द्रमा जातक को रहमदिल, संवेदनशील और माता के गुणों से युक्त बनाता है। माता का आशीर्वाद और दूध-जल का दान दीर्घायु व समृद्धि देता है।', upay: ['24 से 27 वर्ष के मध्य शादी और अपनी कमाई से घर का निर्माण न करें।', 'यथासम्भव बरगद की जड़ में पानी डालें।', 'घर में चाँदी की थाली रखें और चाँदी के बर्तन में पानी या दूध पिएँ।'] },
    2:  { phal: 'दूसरे भाव में चन्द्रमा स्थिर संपत्ति, माता का सुख और उच्च शिक्षा दिलाता है।', upay: ['घर में चाँदी का चौकोर टुकड़ा रखें।', 'मंदिर में दूध और चावल का दान करें।'] },
    3:  { phal: 'तीसरे भाव में चन्द्रमा पराक्रम और यात्राओं से लाभ देता है। भाई-बहनों का सहयोग मिलता है।', upay: ['बेटी के जन्म पर चाँदी का दान करें।', 'दूध व चावल का निःशुल्क वितरण करें।'] },
    4:  { phal: 'चौथे भाव में चन्द्रमा पक्का घर बनाता है—माता, वाहन, भवन और मन की शांति का उत्तम सुख मिलता है।', upay: ['दूध बेचने का व्यापार न करें।', 'माता के चरण स्पर्श कर आशीर्वाद लें।'] },
    5:  { phal: 'पाँचवें भाव में चन्द्रमा रचनात्मक बुद्धि, संतान सुख और जनप्रियता प्रदान करता है।', upay: ['अपनी वाणी पर संयम रखें और लालची प्रवृत्ति से बचें।', 'चाँदी के गिलास में जल पिएँ।'] },
    6:  { phal: 'छठे भाव में चन्द्रमा संवेदनशील स्वास्थ्य या माता के लिए चिंता दे सकता है; सेवा भाव से लाभ होता है।', upay: ['अस्पताल या श्मशान के पास लगे नल से पानी न पिएँ।', 'दूध या पानी पिलाने की प्याऊ लगवाएँ।'] },
    7:  { phal: 'सातवें भाव में चन्द्रमा सौम्य जीवनसाथी और व्यापार में लाभ देता है।', upay: ['विवाह के समय ससुराल से चाँदी लें या माता को प्रसन्न रखें।', 'दूध से भरा बर्तन घर में रखें।'] },
    8:  { phal: 'आठवें भाव में चन्द्रमा को मंदा माना जाता है; मानसिक अशांति और जल से भय से सावधानी रखें।', upay: ['श्मशान के कुएँ या नल से जल लाकर घर में रखें।', 'माता का अपमान कभी न करें।'] },
    9:  { phal: 'नवम भाव में चन्द्रमा धार्मिक यात्रा, उच्च विद्या और भाग्योदय कराता है।', upay: ['चाँदी की अंगूठी या कड़ा धारण करें।', 'चावल बहते जल में प्रवाहित करें।'] },
    10: { phal: 'दशम भाव में चन्द्रमा कार्यक्षेत्र में बदलाव और जनता से जुड़े कार्यों में सफलता दिलाता है।', upay: ['रात में दूध न पिएँ और वर्षा का जल काँच की बोतल में भरकर रखें।', 'धार्मिक स्थल पर दूध दान करें।'] },
    11: { phal: 'ग्यारहवें भाव में चन्द्रमा आर्थिक लाभ और मित्रों से सहायता दिलाता है।', upay: ['भैरव मंदिर में दूध चढ़ाएँ।', 'माता से चाँदी का सिक्का लेकर अपने पास रखें।'] },
    12: { phal: 'बारहवें भाव में चन्द्रमा आध्यात्मिक चिंतन और विदेश यात्रा देता है, पर मन की चंचलता पर काबू रखें।', upay: ['साधु-संतों को दूध पिलाएँ।', 'कान में सोना पहनें और रात में सिरहाने जल रखें।'] }
  },
  Ma: {
    1:  { phal: 'पहले भाव में मंगल जातक को साहसी, नेतृत्वशील और स्पष्टवादी बनाता है। भूमि व प्रशासन से लाभ होता है।', upay: ['हाथी दाँत या सफेद सुरमा प्रयोग में न लाएँ।', 'सदा सत्य बोलें और किसी से मुफ्त उपहार न लें।'] },
    2:  { phal: 'दूसरे भाव में मंगल पारिवारिक जिम्मेदारी और धन संचय में परिश्रम कराता है।', upay: ['सुबह मीठा खाकर पानी पिएँ।', 'मंगलवार को मीठी रोटी कुत्तों को खिलाएँ।'] },
    3:  { phal: 'तीसरे भाव में मंगल भाई-बहनों का सुख, पराक्रम और शत्रुओं पर विजय दिलाता है।', upay: ['क्रोध पर नियंत्रण रखें और भाइयों से प्रेमपूर्वक व्यवहार करें।', 'तांबे या चाँदी का छल्ला पहनें।'] },
    4:  { phal: 'चौथे भाव में मंगल मांगलिक प्रभाव व माता के स्वास्थ्य में उतार-चढ़ाव दे सकता है; भूमि से लाभ संभव है।', upay: ['बरगद के पेड़ की जड़ में मीठा दूध चढ़ाएँ।', 'चिड़ियों को मीठा दाना डालें।'] },
    5:  { phal: 'पाँचवें भाव में मंगल संतान व शिक्षा में ऊर्जा और प्रतिस्पर्धा में सफलता देता है।', upay: ['रात को सिरहाने पानी रखकर सुबह पेड़ में डालें।', 'मंगलवार को हनुमान चालीसा का पाठ करें।'] },
    6:  { phal: 'छठे भाव में मंगल शत्रुहंता योग बनाता है और प्रतियोगी परीक्षाओं में सफलता देता है।', upay: ['छोटे बच्चों को मीठी वस्तुएँ बाँटें।', 'कुत्ते की सेवा करें और लाल वस्त्र दान करें।'] },
    7:  { phal: 'सातवें भाव में मंगल जीवनसाथी के प्रति उत्साह और व्यवसाय में तेज़ी देता है, पर वाणी में मधुरता रखें।', upay: ['घर में ठोस चाँदी रखें।', 'भाइयों व मित्रों को मिठाई खिलाएँ।'] },
    8:  { phal: 'आठवें भाव में मंगल (मंगल व शनि के संयुक्त प्रभाव वाला घर) छोटे भाई पर प्रतिकूल असर डाल सकता है; जातक अपनी प्रतिबद्धताओं पर अडिग रहता है।', upay: ['तंदूर की बनी मीठी रोटी कुत्तों को दें और भोजन रसोई घर में ही करें।', 'धार्मिक स्थानों में चावल, गुड़ और चने की दाल भेंट करें।', 'गले में चाँदी की चेन पहनें और विधवाओं का आशीर्वाद लें।'] },
    9:  { phal: 'नवम भाव में मंगल भाग्य, धर्म और उच्च पद से लाभ दिलाता है।', upay: ['बड़े भाई की सेवा करें।', 'मंदिर में चावल, दूध और गुड़ अर्पित करें।'] },
    10: { phal: 'दशम भाव में मंगल कार्यक्षेत्र में उच्च अधिकार, पुलिस/सेना/तकनीकी क्षेत्र में सफलता देता है।', upay: ['दूध उबलते समय आग पर न गिरने दें।', 'काना या निस्संतान व्यक्तियों की सहायता करें।'] },
    11: { phal: 'ग्यारहवें भाव में मंगल आय में वृद्धि और बड़े भाइयों से सहयोग प्रदान करता है।', upay: ['मिट्टी के बर्तन में शहद भरकर सुनसान स्थान में दबाएँ।', 'कुत्ता पालें या उसकी सेवा करें।'] },
    12: { phal: 'बारहवें भाव में मंगल व्यय बढ़ा सकता है, पर विदेश या गुप्त शत्रुओं से रक्षा करता है।', upay: ['हर मंगलवार को हनुमान जी को मीठा भोग लगाएँ।', 'सुबह उठकर सबसे पहले शहद का सेवन करें।'] }
  },
  Me: {
    1:  { phal: 'पहले भाव में बुध तीव्र बुद्धि, वाक्पटुता और व्यापारिक समझ देता है।', upay: ['हरे रंग के वस्त्रों व मांस-मदिरा से परहेज करें।', 'तांबे का छेद वाला पैसा गले में पहनें या जल में बहाएँ।'] },
    2:  { phal: 'दूसरे भाव में बुध वाणी से धन और लेखन-व्यापार में सफलता दिलाता है।', upay: ['मिट्टी के खाली घड़े को बहते जल में प्रवाहित करें।', 'बहन, बुआ व बेटी का सम्मान करें।'] },
    3:  { phal: 'तीसरे भाव में बुध को लाल किताब में अच्छा नहीं माना जाता; नवम व ग्यारहवें भाव पर दृष्टि से आय और पिता की स्थिति पर असर पड़ सकता है।', upay: ['हर रोज फिटकिरी से अपने दाँत साफ करें।', 'पक्षियों की सेवा करें और दक्षिणमुखी घर में न रहें।', 'अस्थमा या श्वास संबंधी दवाएँ जरूरतमंदों को वितरित करें।'] },
    4:  { phal: 'चौथे भाव में बुध राजयोग कारक होता है; बुद्धि, माता और भूमि का उत्तम सुख मिलता है।', upay: ['गले में चाँदी की चेन पहनें।', 'मंगलवार को गुड़ व लाल कपड़े का दान करें।'] },
    5:  { phal: 'पाँचवें भाव में बुध उत्तम शिक्षा, तर्कशक्ति और संतान से सुख दिलाता है।', upay: ['गाय को हरा चारा खिलाएँ।', 'गले में तांबे का सिक्का धारण करें।'] },
    6:  { phal: 'छठे भाव में बुध उच्च का फल देता है; व्यापार, लेखन और कानून में विजय मिलती है।', upay: ['छोटी कन्याओं का आशीर्वाद लें।', 'तांबे के बर्तन में जल भरकर घर के उत्तर में रखें।'] },
    7:  { phal: 'सातवें भाव में बुध पक्का घर होने से साझेदारी, वाणी और व्यापार में विशेष उन्नति देता है।', upay: ['काली गाय की सेवा करें।', 'साझेदारी में ईमानदारी रखें और ससुराल से अच्छे संबंध बनाएँ।'] },
    8:  { phal: 'आठवें भाव में बुध स्वास्थ्य और नसों से संबंधित सावधानी माँगता है।', upay: ['मिट्टी के बर्तन में शहद भरकर श्मशान के पास दबाएँ।', 'नाक छिदवाकर चाँदी की तार पहनें।'] },
    9:  { phal: 'नवम भाव में बुध धर्म, ज्योतिष और उच्च शिक्षा में सफलता देता है, पर वचन का पालन करें।', upay: ['हरे रंग का प्रयोग कम करें।', 'मशरूम या साबुत मूँग मंदिर में दान करें।'] },
    10: { phal: 'दशम भाव में बुध नौकरी व व्यापार दोनों में सफलता और प्रशासनिक सम्मान दिलाता है।', upay: ['मांसाहार व मदिरा से दूर रहें।', 'मंदिर में चावल और दूध चढ़ाएँ।'] },
    11: { phal: 'ग्यारहवें भाव में बुध मित्रों से लाभ, आय में निरंतरता और संतान सुख देता है।', upay: ['तांबे का सिक्का गले में धारण करें।', 'साधु-संतों से ताबीज न लें।'] },
    12: { phal: 'बारहवें भाव में बुध नींद या मानसिक तनाव दे सकता है; खर्च पर नियंत्रण आवश्यक है।', upay: ['स्टील का बिना जोड़ का छल्ला पहनें।', 'मिट्टी का नया घड़ा बहते जल में बहाएँ।'] }
  },
  Ju: {
    1:  { phal: 'पहले भाव में गुरु राजसी सम्मान, ज्ञान, दीर्घायु और उत्तम चरित्र देता है।', upay: ['गले में सोना धारण करें।', 'गाय की सेवा करें और माथे पर केसर का तिलक लगाएँ।'] },
    2:  { phal: 'दूसरे भाव में गुरु पक्का घर बनाता है; जातक मधुरभाषी, धनवान, कुटुम्ब से सुखी और पैतृक संपत्ति प्राप्त करने वाला होता है।', upay: ['दान-दक्षिणा देने से समृद्धि बढ़ेगी।', 'यदि घर के सामने सड़क में गड्ढा हो तो उसे भर दें।', 'दशम भाव में स्थित शनि के दुष्प्रभाव से बचने हेतु साँपों को दूध पिलाएँ या सेवा करें।'] },
    3:  { phal: 'तीसरे भाव में गुरु परिश्रम से सफलता और भाइयों से सहयोग दिलाता है।', upay: ['दुर्गा पूजा करें और कन्याओं को भोजन कराएँ।', 'धार्मिक कार्यों में योगदान दें।'] },
    4:  { phal: 'चौथे भाव में गुरु उच्च का होकर वाहन, भवन, माता और विद्या का पूर्ण सुख देता है।', upay: ['मंदिर में बड़ों का आशीर्वाद लें।', 'शरीर पर सोना धारण करें और घर में मंदिर स्वच्छ रखें।'] },
    5:  { phal: 'पाँचवें भाव में गुरु संतान सुख, विवेक और शिक्षा में सर्वोच्च सफलता प्रदान करता है।', upay: ['मस्तक पर केसर या हल्दी का तिलक लगाएँ।', 'पुजारियों व शिक्षकों को पीले वस्त्र दान करें।'] },
    6:  { phal: 'छठे भाव में गुरु बिना अधिक प्रयास के शत्रुओं पर विजय दिलाता है, पर स्वास्थ्य का ध्यान रखें।', upay: ['मुर्गों को दाना डालें या पुजारी को पीले वस्त्र दान करें।', 'पीपल के वृक्ष की सेवा करें।'] },
    7:  { phal: 'सातवें भाव में गुरु दांपत्य जीवन में सुख व साझेदारी में लाभ देता है, पर घर में मूर्तियाँ अधिक न रखें।', upay: ['चने की दाल व हल्दी मंदिर में दान करें।', 'कपड़ों में पीला रुमाल रखें।'] },
    8:  { phal: 'आठवें भाव में गुरु संकटों से रक्षा करता है और आध्यात्मिक उन्नति देता है।', upay: ['राहु से संबंधित वस्तुएँ जैसे जौ या नारियल बहते जल में प्रवाहित करें।', 'सोना धारण करें।'] },
    9:  { phal: 'नवम भाव में गुरु भाग्योदय, धर्मनिष्ठा और दीर्घायु प्रदान करता है।', upay: ['प्रतिदिन मंदिर जाएँ और मदिरा-मांस से दूर रहें।', 'बहते जल में चावल प्रवाहित करें।'] },
    10: { phal: 'दशम भाव में गुरु चालाकी से बचकर ईमानदारी से काम करने पर उच्च पद दिलाता है।', upay: ['माथे पर केसर का तिलक लगाएँ।', 'मंदिर में बादाम चढ़ाएँ और बहते पानी में तांबे के सिक्के डालें।'] },
    11: { phal: 'ग्यारहवें भाव में गुरु आय, सम्मान और बड़े भाइयों का सहयोग दिलाता है।', upay: ['पिता के साथ रहें और कफन/दवाइयों का दान करें।', 'तांबे का कड़ा पहनें।'] },
    12: { phal: 'बारहवें भाव में गुरु मोक्ष, विदेश यात्रा और धार्मिक कार्यों में व्यय कराता है।', upay: ['साधु-संतों की सेवा करें।', 'पीपल के पेड़ पर जल चढ़ाएँ।'] }
  },
  Ve: {
    1:  { phal: 'पहले भाव में शुक्र आकर्षक व्यक्तित्व, कला, सौन्दर्य और वैवाहिक सुख देता है।', upay: ['25 वर्ष की उम्र से पहले विवाह न करें।', 'काली गाय की सेवा करें और दही से स्नान करें।'] },
    2:  { phal: 'दूसरे भाव में शुक्र 60 वर्ष तक धन, संपत्ति और कृषि-पशु कार्यों से लाभ देता है; सोने के व्यापार से बचें।', upay: ['गायों को हल्दी से रंगे आलू खिलाएँ।', 'मंदिर में दो किलोग्राम गाय का घी भेंट करें।', 'व्यभिचार से बचें और शहद या सौंफ का प्रयोग करें।'] },
    3:  { phal: 'तीसरे भाव में शुक्र जीवनसाथी के सहयोग से उन्नति और मधुर वाणी देता है।', upay: ['पत्नी/जीवनसाथी का सम्मान करें।', 'परस्त्री/परपुरुष गमन से दूर रहें।'] },
    4:  { phal: 'चौथे भाव में शुक्र वाहन, सुंदर घर और विलासिता के साधन प्रदान करता है।', upay: ['पत्नी से दोबारा विवाह (प्रतीकात्मक फेरे) या कुएँ में दूध डालें।', 'सफेद वस्त्रों का दान करें।'] },
    5:  { phal: 'पाँचवें भाव में शुक्र प्रेम, कला और संतान से सुख दिलाता है।', upay: ['चरित्र को उज्ज्वल रखें।', 'माता-पिता की सहमति से ही विवाह करें।'] },
    6:  { phal: 'छठे भाव में शुक्र स्वास्थ्य व संतान सुख के लिए संयमित जीवन की सलाह देता है।', upay: ['पत्नी को नंगे पाँव न चलने दें।', 'चाँदी की ठोस गोली पास रखें।'] },
    7:  { phal: 'सातवें भाव में शुक्र पक्का घर होने से वैवाहिक सुख, व्यापार और ऐश्वर्य देता है।', upay: ['सफेद गाय न पालें; लाल या काली गाय की सेवा करें।', 'काँसे के बर्तन में दही दान करें।'] },
    8:  { phal: 'आठवें भाव में शुक्र गुप्त धन और दीर्घायु देता है, पर वाणी व क्रोध पर संयम रखें।', upay: ['मंदिर में ज्वार या काँसा दान करें।', 'किसी की जमानत न लें।'] },
    9:  { phal: 'नवम भाव में शुक्र परिश्रम के बाद भाग्योदय और कला के क्षेत्र में यश दिलाता है।', upay: ['नीम के पेड़ के नीचे चाँदी का टुकड़ा दबाएँ।', 'गाय की सेवा करें।'] },
    10: { phal: 'दशम भाव में शुक्र कर्मक्षेत्र में उन्नति और स्त्रियों के सहयोग से लाभ दिलाता है।', upay: ['शनि से संबंधित उपाय करें और साफ-सफाई रखें।', 'दही से स्नान करें।'] },
    11: { phal: 'ग्यारहवें भाव में शुक्र आय, मित्रों से लाभ और भौतिक सुखों की पूर्ति करता है।', upay: ['शनिवार को सरसों का तेल दान करें।', 'चाँदी की कटोरी में शहद भरकर घर में रखें।'] },
    12: { phal: 'बारहवें भाव में शुक्र उच्च का होकर वैवाहिक सुख, विदेश लाभ और ऐश्वर्य देता है।', upay: ['गाय को हरा चारा खिलाएँ।', 'पत्नी द्वारा नीला फूल जमीन में दबाना शुभ होता है।'] }
  },
  Sa: {
    1:  { phal: 'पहले भाव में शनि जातक को गंभीर, परिश्रमी और दीर्घायु बनाता है; 36 वर्ष के बाद विशेष उन्नति होती है।', upay: ['बंदरों की सेवा करें।', 'बरगद की जड़ में मीठा दूध चढ़ाकर गीली मिट्टी से तिलक करें।'] },
    2:  { phal: 'दूसरे भाव में शनि धन संचय और ससुराल से लाभ दिलाता है; ईमानदारी से काम करने पर उन्नति होती है।', upay: ['प्रतिदिन मंदिर जाएँ।', 'दूध व चावल का दान करें और साँपों को दूध पिलाएँ।'] },
    3:  { phal: 'तीसरे भाव में शनि जातक को पराक्रमी, चतुर और दीर्घायु बनाता है।', upay: ['तीन कुत्तों को पालें या भोजन कराएँ।', 'घर के अंतिम हिस्से में एक अँधेरा कमरा रखें।'] },
    4:  { phal: 'चौथे भाव में शनि माता और घरेलू सुख में सावधानी माँगता है; रात में दूध न पिएँ।', upay: ['पानी या दूध में अपना चेहरा देखकर उसे दान करें।', 'मजदूरों को भोजन कराएँ और मदिरा से बचें।'] },
    5:  { phal: 'पाँचवें भाव में शनि संतान और शिक्षा में धैर्य की परीक्षा लेता है, पर 48 वर्ष के बाद सुख देता है।', upay: ['48 वर्ष से पहले अपना मकान न बनवाएँ।', 'मांस-मदिरा से परहेज करें और बादाम मंदिर में चढ़ाएँ।'] },
    6:  { phal: 'छठे भाव में शनि शत्रुओं का नाश करता है और न्याय व प्रशासन में सफलता देता है।', upay: ['काला कुत्ता पालें या उसकी सेवा करें।', 'सरसों का तेल मिट्टी के बर्तन में भरकर जल में दबाएँ।'] },
    7:  { phal: 'सातवें भाव में शनि उच्च का होकर व्यापार, मशीनरी और दीर्घकालिक संबंधों में मजबूती देता है।', upay: ['पत्नी से मधुर संबंध रखें।', 'शहद से भरा मिट्टी का बर्तन सुनसान जगह में दबाएँ।'] },
    8:  { phal: 'आठवें भाव में शनि पक्का घर होने से दीर्घायु और गुप्त विद्या देता है, पर गलत आदतों से बचें।', upay: ['चाँदी का चौकोर टुकड़ा हमेशा अपने पास रखें।', 'नहाते समय लकड़ी के पाटे पर बैठें।'] },
    9:  { phal: 'नवम भाव में शनि कर्म के अनुसार भाग्य निर्माण करता है और 36 वर्ष के बाद धनवान बनाता है।', upay: ['चाँदी का चौकोर टुकड़ा पास रखें।', 'चावल या बादाम बहते जल में प्रवाहित करें।'] },
    10: { phal: 'दशम भाव में शनि अपना घर होने से महत्वाकांक्षा, सरकारी लाभ और स्थिर कार्यक्षमता देता है; एक जगह बैठकर कार्य करने से विशेष लाभ मिलता है।', upay: ['प्रतिदिन मंदिर जाएँ।', 'शराब, मांस और अंडे से पूर्णतः परहेज करें।', 'दस अंधे लोगों को भोजन कराएँ।'] },
    11: { phal: 'ग्यारहवें भाव में शनि 48 वर्ष की आयु के बाद स्थायी धन और प्रतिष्ठा दिलाता है।', upay: ['घर में शराब न रखें और सुबह सूर्य को जल चढ़ाएँ।', 'सरसों का तेल मिट्टी के बर्तन में भरकर दान करें।'] },
    12: { phal: 'बारहवें भाव में शनि जातक को शांत, न्यायप्रिय और विदेश से लाभ दिलाने वाला बनाता है।', upay: ['सदा सच बोलें और झूठी गवाही न दें।', 'काले कपड़े में 12 बादाम बाँधकर लोहे के बर्तन में अँधेरे कमरे में रखें।'] }
  },
  Ra: {
    1:  { phal: 'पहले भाव में राहु जातक को चतुर, महत्वाकांक्षी और राजनीति या कूटनीति में कुशल बनाता है।', upay: ['गले में चाँदी की चेन पहनें।', '400 ग्राम सिक्का/नारियल बहते जल में प्रवाहित करें।'] },
    2:  { phal: 'दूसरे भाव में राहु अचानक धन लाभ और ससुराल से सहयोग दिलाता है।', upay: ['जेब में ठोस चाँदी की गोली रखें।', 'माता और ससुराल से संबंध मधुर रखें।'] },
    3:  { phal: 'तीसरे भाव में राहु अत्यंत शुभ होकर पराक्रम, विदेश यात्रा और लेखन में सफलता देता है।', upay: ['हाथी दाँत की वस्तु घर में न रखें।', 'भाइयों से अच्छा व्यवहार रखें।'] },
    4:  { phal: 'चौथे भाव में राहु चंद्रमा के घर में होता है; शुभ होने पर तीर्थयात्रा, बुद्धिमत्ता व ससुराल से लाभ देता है।', upay: ['चाँदी पहनें।', '400 ग्राम धनिया या बादाम दान करें अथवा दोनों को पानी में बहाएँ।', 'घर की छत व शौचालय में अनावश्यक फेरबदल न करें।'] },
    5:  { phal: 'पाँचवें भाव में राहु संतान और शिक्षा में धैर्य की अपेक्षा रखता है; तकनीक में रुचि देता है।', upay: ['चाँदी का हाथी घर में रखें।', 'दूसरी शादी या अनैतिक संबंधों से बचें।'] },
    6:  { phal: 'छठे भाव में राहु उच्च का होकर शत्रुओं पर विजय और अचानक उन्नति दिलाता है।', upay: ['काला कुत्ता पालें।', 'जेब में चाँदी की गोली या भाई-बहनों का सहयोग बनाए रखें।'] },
    7:  { phal: 'सातवें भाव में राहु व्यापारिक सूझबूझ देता है, पर वैवाहिक जीवन में पारदर्शिता रखें।', upay: ['21 वर्ष से पहले शादी न करें।', 'लोटा या नारियल बहते जल में प्रवाहित करें।'] },
    8:  { phal: 'आठवें भाव में राहु शोध, गूढ़ ज्ञान और अचानक घटनाओं से सावधानी माँगता है।', upay: ['चाँदी का चौकोर टुकड़ा पास रखें।', 'सोते समय सिरहाने सौंफ रखकर सुबह खाएँ।'] },
    9:  { phal: 'नवम भाव में राहु तीर्थयात्रा और बड़े बुजुर्गों के सम्मान से भाग्योदय कराता है।', upay: ['प्रतिदिन माथे पर केसर का तिलक लगाएँ।', 'सोना धारण करें और कुत्ता पालें।'] },
    10: { phal: 'दशम भाव में राहु कार्यक्षेत्र में महत्वाकांक्षा और प्रशासनिक चतुराई देता है।', upay: ['सिर पर हमेशा टोपी या पगड़ी से ढकने की आदत डालें।', 'मंदिर में चने की दाल या जौ दान करें।'] },
    11: { phal: 'ग्यारहवें भाव में राहु आय, तकनीकी लाभ और प्रभावशाली मित्रों से सहयोग दिलाता है।', upay: ['लोहा धारण करें और चाँदी के गिलास में पानी पिएँ।', 'माता-पिता का सम्मान करें।'] },
    12: { phal: 'बारहवें भाव में राहु पक्का घर बनाता है; विदेश यात्रा और आध्यात्मिक शांति देता है।', upay: ['सिरहाने सौंफ व खाँड की थैली रखकर सोएँ।', 'रसोई घर में ही भोजन करें।'] }
  },
  Ke: {
    1:  { phal: 'पहले भाव में केतु जातक को आध्यात्मिक, दूरदर्शी और संतान के प्रति चिंतित बनाता है।', upay: ['बंदरों को गुड़ खिलाएँ।', 'माथे पर केसर का तिलक लगाएँ।'] },
    2:  { phal: 'दूसरे भाव में केतु यात्राओं और कुटुम्ब के प्रति जिम्मेदारी बढ़ाता है।', upay: ['माथे पर केसर या हल्दी का तिलक लगाएँ।', 'चरित्र शुद्ध रखें और मंदिर में दर्शन करें।'] },
    3:  { phal: 'तीसरे भाव में केतु जातक को साहसी, यात्राप्रिय और भाइयों के प्रति संवेदनशील बनाता है।', upay: ['माथे पर केसर का तिलक लगाएँ।', 'सोना धारण करें और बहते जल में गुड़ व चावल बहाएँ।'] },
    4:  { phal: 'चौथे भाव में केतु माता के स्वास्थ्य और मन की शांति के लिए उपाय माँगता है।', upay: ['कुत्ता पालें।', 'चाँदी धारण करें और बहते जल में पीले नींबू प्रवाहित करें।'] },
    5:  { phal: 'पाँचवें भाव में केतु बुद्धि को सूक्ष्म बनाता है, पर संतान संबंधी चिंता दे सकता है।', upay: ['दूध व चीनी का दान करें।', 'कान में सोना पहनें।'] },
    6:  { phal: 'छठे भाव में केतु पक्का घर होने से शत्रुओं पर विजय और तीर्थयात्रा कराता है।', upay: ['बाएँ हाथ की अनामिका में सोने की अंगूठी पहनें।', 'कुत्ते को भोजन कराएँ।'] },
    7:  { phal: 'सातवें भाव में केतु जातक को वचन का पक्का बनाता है; दांपत्य में संयम रखें।', upay: ['माथे पर केसर का तिलक लगाएँ।', 'मुश्किल समय में झूठे वादे न करें।'] },
    8:  { phal: 'आठवें भाव में केतु स्वास्थ्य और वाहन चलाने में सावधानी की सलाह देता है।', upay: ['कुत्ता पालें और कान में सोना पहनें।', 'मंदिर में काला-सफेद कंबल दान करें।'] },
    9:  { phal: 'नवम भाव में केतु उच्च का होकर धर्म, संतान और भाग्योदय में सहायक होता है।', upay: ['घर में सोना रखें।', 'कान में सोना धारण करें और बुजुर्गों का सम्मान करें।'] },
    10: { phal: 'दशम भाव में केतु शनि की प्रकृति के अनुसार फल देता है; अच्छा चरित्र और परिश्रम उच्च धन लाभ कराता है।', upay: ['घर में शहद से भरा बर्तन रखें।', 'घर में एक कुत्ता रखें (विशेषकर 48 वर्ष की आयु के बाद)।', 'व्यभिचार से बचें और चन्द्रमा व बृहस्पति का उपचार करें।'] },
    11: { phal: 'ग्यारहवें भाव में केतु अचानक लाभ देता है, पर धन संचय के लिए सतर्क रहें।', upay: ['काला कुत्ता पालें।', 'गोमेद या काला पत्थर बहते जल में प्रवाहित करें।'] },
    12: { phal: 'बारहवें भाव में केतु मोक्ष और आध्यात्मिक उन्नति का सबसे श्रेष्ठ कारक माना जाता है।', upay: ['घर में कुत्ता पालें।', 'परिवार में शांति बनाए रखें और रात्रि में सिरहाने जल रखें।'] }
  }
};

function addYearsToDateStr(birthDateStr, yearsFloat) {
  const [y, m, d] = String(birthDateStr || '2000-01-01').split('-').map(Number);
  const wholeYears = Math.floor(yearsFloat);
  const remMonths = Math.round((yearsFloat - wholeYears) * 12);
  const dt = new Date(Date.UTC(y + wholeYears, (m - 1) + remMonths, d));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function computeLalKitabSystem(chart, refDate = new Date()) {
  if (!chart || !chart.planets) {
    throw new Error('computeLalKitabSystem: valid chart with planets is required.');
  }

  const lagnaSignNum = Number(chart.lagna?.signNum) || 1;
  const resolveHouse = (p) => {
    if (!p) return 1;
    if (Number.isFinite(p.houseNumber) && p.houseNumber >= 1 && p.houseNumber <= 12) return p.houseNumber;
    if (Number.isFinite(p.house) && p.house >= 1 && p.house <= 12) return p.house;
    if (Number.isFinite(p.signNum)) return ((p.signNum - lagnaSignNum + 12) % 12) + 1;
    return 1;
  };
  const presentCodes = PLANET_CODES_9.filter(code => Boolean(chart.planets[code]));

  // Group planets by natal house (1..12)
  const houseOccupants = {};
  for (let h = 1; h <= 12; h++) houseOccupants[h] = [];
  for (const code of presentCodes) {
    const h = resolveHouse(chart.planets[code]);
    houseOccupants[h].push(code);
  }

  // 1. Lal Kitab Planet Table
  const planetTable = presentCodes.map(code => {
    const p = chart.planets[code];
    const h = resolveHouse(p);
    const lkRashi = RASHIS[h - 1]; // In Lal Kitab, House 1 = Aries .. House 12 = Pisces
    const oppHouse = ((h - 1 + 6) % 12) + 1;
    const oppHasPlanet = houseOccupants[oppHouse].length > 0;
    const pakkaGhar = LK_PAKKA_GHAR[code] || [];
    const inPakkaGhar = pakkaGhar.includes(h);

    // Soya (Sleeping) if 7th house from it is empty (and not self-activated by Pakka Ghar / special aspect)
    // Matches AstroSage Lal Kitab Ganana: planet is Jaga (not Soya) when opposite house has a planet
    const isSoya = !oppHasPlanet;

    // Kismat Jaganewala: planet in its own Lal Kitab sign/house or Pakka Ghar or special activation
    // (In LK: own house H1/H8 for Ma, H10/H11 for Sa, or H3/H6/H7 for Me, H4 for Mo, H5 for Su, etc.)
    const lkOwnHouses = { Su: [5], Mo: [4], Ma: [1, 8], Me: [3, 6], Ju: [9, 12], Ve: [2, 7], Sa: [10, 11], Ra: [11], Ke: [8] };
    const isKismatJaganewala = inPakkaGhar || (lkOwnHouses[code] || []).includes(h);

    // Nek vs Manda
    const isNek = (LK_GOOD_HOUSES[code] || []).includes(h);

    return {
      planetCode: code,
      nameHi: p.nameHi || PLANET_META[code].hi,
      nameEn: p.nameEn || PLANET_META[code].en,
      houseNumber: h,
      lalKitabRashiNum: lkRashi.num,
      lalKitabRashiHi: lkRashi.hi,
      lalKitabRashiEn: lkRashi.en,
      pakkaGhar,
      inPakkaGhar,
      isSoya,
      soyaLabelHi: isSoya ? 'हाँ' : 'नहीं',
      isKismatJaganewala,
      kismatLabelHi: isKismatJaganewala ? 'हाँ' : 'नहीं',
      isNek,
      nekMandaHi: isNek ? 'नेक / शुभ' : 'मंदा / अशुभ'
    };
  });

  // 2. Lal Kitab 35-Year Dasha Cycles (3 cycles = 105 years from birth)
  const birthDate = chart.meta?.birthDate || '2000-01-01';
  const refIso = refDate.toISOString().slice(0, 10);
  const dashaCycles = [];
  let yearOffset = 0;
  let currentMaha = null;
  let currentAntar = null;

  for (let cycle = 1; cycle <= 3; cycle++) {
    const periods = [];
    for (const item of LK_DASHA_CYCLE) {
      const mStart = addYearsToDateStr(birthDate, yearOffset);
      const mEnd = addYearsToDateStr(birthDate, yearOffset + item.years);
      let subOffset = yearOffset;
      const subPeriods = item.subs.map(sub => {
        const sStart = addYearsToDateStr(birthDate, subOffset);
        const sEnd = addYearsToDateStr(birthDate, subOffset + sub.years);
        subOffset += sub.years;
        const isCurrentSub = refIso >= sStart && refIso < sEnd;
        const subObj = {
          lordCode: sub.lord,
          lordHi: PLANET_META[sub.lord].hi,
          durationYears: Math.round(sub.years * 100) / 100,
          startDate: sStart,
          endDate: sEnd,
          isCurrent: isCurrentSub
        };
        if (isCurrentSub) currentAntar = subObj;
        return subObj;
      });

      const isCurrentMaha = refIso >= mStart && refIso < mEnd;
      const mahaObj = {
        cycle,
        lordCode: item.lord,
        lordHi: PLANET_META[item.lord].hi,
        durationYears: item.years,
        startDate: mStart,
        endDate: mEnd,
        isCurrent: isCurrentMaha,
        subPeriods
      };
      if (isCurrentMaha) currentMaha = mahaObj;
      periods.push(mahaObj);
      yearOffset += item.years;
    }
    dashaCycles.push({ cycle, startYear: (cycle - 1) * 35, endYear: cycle * 35, periods });
  }

  // Varshaphal for current running age
  const [by, bm, bd] = birthDate.split('-').map(Number);
  const ry = refDate.getUTCFullYear();
  const rm = refDate.getUTCMonth() + 1;
  const rd = refDate.getUTCDate();
  let completedYears = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) completedYears -= 1;
  const runningYear = Math.max(1, completedYears + 1); // 1st year at birth..
  const ageMod = (runningYear - 1) % 12;

  const varshaphalPlanets = presentCodes.map(code => {
    const pl = chart.planets[code] || {};
    const natalH = resolveHouse(pl);
    const annualH = LK_VARSHAPHAL_TABLE[natalH]?.[ageMod] || natalH;
    return {
      planetCode: code,
      nameHi: PLANET_META[code].hi,
      natalHouse: natalH,
      varshaphalHouse: annualH,
      varshaphalRashiHi: (RASHIS[annualH - 1] || RASHIS[0]).hi
    };
  });

  // 3. House-wise Hindi Phalkathan & Remedies for all 9 planets
  const predictions = presentCodes.map(code => {
    const h = resolveHouse(chart.planets[code]);
    const entry = LK_PHALKATHAN[code]?.[h] || { phal: '', upay: [] };
    return {
      planetCode: code,
      nameHi: PLANET_META[code].hi,
      nameEn: PLANET_META[code].en,
      houseNumber: h,
      lalKitabRashiHi: RASHIS[h - 1].hi,
      isNek: (LK_GOOD_HOUSES[code] || []).includes(h),
      phalkathanHi: entry.phal,
      remediesHi: entry.upay
    };
  });

  return {
    planetTable,
    dashaCycles,
    currentDasha: { maha: currentMaha, antar: currentAntar },
    varshaphal: {
      runningYear,
      completedYears: Math.max(0, completedYears),
      planets: varshaphalPlanets
    },
    predictions
  };
}

/**
 * 3. Prastarashtakavarga (BPHS 7 Planets x 8 Contributors x 12 Rashis)
 */
const BAV_TABLES = {
  Su: {
    Su:  [1, 2, 4, 7, 8, 9, 10, 11],
    Mo:  [3, 6, 10, 11],
    Ma:  [1, 2, 4, 7, 8, 9, 10, 11],
    Me:  [3, 5, 6, 9, 10, 11, 12],
    Ju:  [5, 6, 9, 11],
    Ve:  [6, 7, 12],
    Sa:  [1, 2, 4, 7, 8, 9, 10, 11],
    Asc: [3, 4, 6, 10, 11, 12]
  },
  Mo: {
    Su:  [3, 6, 7, 8, 10, 11],
    Mo:  [1, 3, 6, 7, 10, 11],
    Ma:  [2, 3, 5, 6, 9, 10, 11],
    Me:  [1, 3, 4, 5, 7, 8, 10, 11],
    Ju:  [1, 4, 7, 8, 10, 11, 12],
    Ve:  [3, 4, 5, 7, 9, 10, 11],
    Sa:  [3, 5, 6, 11],
    Asc: [3, 6, 10, 11]
  },
  Ma: {
    Su:  [3, 5, 6, 10, 11],
    Mo:  [3, 6, 11],
    Ma:  [1, 2, 4, 7, 8, 10, 11],
    Me:  [3, 5, 6, 11],
    Ju:  [6, 10, 11, 12],
    Ve:  [6, 8, 11, 12],
    Sa:  [1, 4, 7, 8, 9, 10, 11],
    Asc: [1, 3, 6, 10, 11]
  },
  Me: {
    Su:  [5, 6, 9, 11, 12],
    Mo:  [2, 4, 6, 8, 10, 11],
    Ma:  [1, 2, 4, 7, 8, 9, 10, 11],
    Me:  [1, 3, 5, 6, 9, 10, 11, 12],
    Ju:  [6, 8, 11, 12],
    Ve:  [1, 2, 3, 4, 5, 8, 9, 11],
    Sa:  [1, 2, 4, 7, 8, 9, 10, 11],
    Asc: [1, 2, 4, 6, 8, 10, 11]
  },
  Ju: {
    Su:  [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Mo:  [2, 5, 7, 9, 11],
    Ma:  [1, 2, 4, 7, 8, 10, 11],
    Me:  [1, 2, 4, 5, 6, 9, 10, 11],
    Ju:  [1, 2, 3, 4, 7, 8, 10, 11],
    Ve:  [2, 5, 6, 9, 10, 11],
    Sa:  [3, 5, 6, 12],
    Asc: [1, 2, 4, 5, 6, 7, 9, 10, 11]
  },
  Ve: {
    Su:  [8, 11, 12],
    Mo:  [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Ma:  [3, 5, 6, 9, 11, 12],
    Me:  [3, 5, 6, 9, 11],
    Ju:  [5, 8, 9, 10, 11],
    Ve:  [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Sa:  [3, 4, 5, 8, 9, 10, 11],
    Asc: [1, 2, 3, 4, 5, 8, 9, 11]
  },
  Sa: {
    Su:  [1, 2, 4, 7, 8, 10, 11],
    Mo:  [3, 6, 11],
    Ma:  [3, 5, 6, 10, 11, 12],
    Me:  [6, 8, 9, 10, 11, 12],
    Ju:  [5, 6, 11, 12],
    Ve:  [6, 11, 12],
    Sa:  [3, 5, 6, 11],
    Asc: [1, 3, 4, 6, 10, 11]
  }
};

function computePrastarashtakavarga(chart) {
  if (!chart || !chart.lagna || !chart.planets) {
    throw new Error('computePrastarashtakavarga: valid chart with lagna and planets is required.');
  }

  const refSign = { Asc: chart.lagna.signNum };
  for (const c of PLANET_CODES_7) {
    if (chart.planets[c] && Number.isFinite(chart.planets[c].signNum)) {
      refSign[c] = chart.planets[c].signNum;
    }
  }

  const tables = {};
  const savBySign = new Array(12).fill(0);
  let grandTotal = 0;

  for (const pCode of PLANET_CODES_7) {
    const rules = BAV_TABLES[pCode];
    const rashiTotals = new Array(12).fill(0);
    const contributors = ALL_CONTRIB_8.map(contrib => {
      const baseSign = refSign[contrib];
      const rashis = new Array(12).fill(0);
      if (Number.isFinite(baseSign)) {
        for (const relH of rules[contrib]) {
          const targetIdx = (baseSign - 1 + (relH - 1)) % 12;
          rashis[targetIdx] = 1;
          rashiTotals[targetIdx] += 1;
          savBySign[targetIdx] += 1;
        }
      }
      const total = rashis.reduce((a, b) => a + b, 0);
      return {
        contributorCode: contrib,
        contributorHi: PLANET_META[contrib].hi,
        contributorEn: PLANET_META[contrib].en,
        rashis,
        total
      };
    });

    const planetTotal = rashiTotals.reduce((a, b) => a + b, 0);
    grandTotal += planetTotal;

    tables[pCode] = {
      planetCode: pCode,
      nameHi: PLANET_META[pCode].hi,
      nameEn: PLANET_META[pCode].en,
      contributors,
      rashiTotals,
      grandTotal: planetTotal
    };
  }

  return {
    rashiHeaders: RASHIS.map(r => ({ num: r.num, en: r.en, hi: r.hi })),
    tables,
    savBySign,
    grandTotal
  };
}

module.exports = {
  computeKpSystem,
  computeLalKitabSystem,
  computePrastarashtakavarga
};

  };
  _factories["./sangya-vichar"] = function (require, module, exports) {
'use strict';

/**
 * Astro Ankit Jyotish — संज्ञा विचार (षोडशवर्ग देवता फल इंजन)
 * ग्रंथ आधार: "संज्ञा विचार — पौराणिक पद्धति से वर्ग विचार" (लेखक: कृष्ण कुमार)
 *
 * सभी 15 विभागीय वर्गों (D2 से D60) के सटीक अंश, देवता/संज्ञा, शुभ/क्रूर भेद,
 * पुष्कर नवांश एवं पुष्कर अंश की गणना तथा टिक-आधारित परामर्श फल।
 */

const SIGN_LORDS = {
  1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
  7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
};

const PLANET_HI = {
  Lg: 'लग्न', Su: 'सूर्य', Mo: 'चन्द्र', Ma: 'मंगल', Me: 'बुध',
  Ju: 'गुरु', Ve: 'शुक्र', Sa: 'शनि', Ra: 'राहु', Ke: 'केतु'
};

const PLANET_CODES_9 = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

function isOddSign(signNum) {
  return signNum % 2 === 1;
}

function clampDeg(deg) {
  let d = Number(deg);
  if (!Number.isFinite(d)) return 0;
  d = ((d % 30) + 30) % 30;
  return d >= 29.999999 ? 29.999999 : d;
}

function partIndex(deg, totalParts) {
  const idx = Math.floor((clampDeg(deg) * totalParts) / 30);
  return Math.max(0, Math.min(totalParts - 1, idx)); // 0-based
}

// =========================================================================
// 1. D2 होरा (Ch. 2, p.10-11)
// =========================================================================
function getD2Hora(signNum, deg, planetCode) {
  const firstHalf = clampDeg(deg) < 15;
  const isSurya = isOddSign(signNum) ? firstHalf : !firstHalf;
  const name = isSurya ? 'सूर्य होरा (देवगण)' : 'चन्द्र होरा (पितरगण)';
  let quality = 'मध्यम';
  let note = isSurya
    ? 'स्वदेश में मान-सम्मान, पराक्रम, नेतृत्व व स्वतंत्र निर्णय से धनार्जन।'
    : 'विदेश या दूरस्थ स्थान से लाभ, सहानुभूति, जनसंपर्क व शांत स्वभाव से समृद्धि।';

  if (planetCode && planetCode !== 'Lg') {
    if (['Su', 'Ma', 'Ju'].includes(planetCode)) {
      quality = isSurya ? 'शुभ' : 'मध्यम';
      note = isSurya
        ? 'पुरुष ग्रह सूर्य होरा में अत्यंत बली — धन व प्रतिष्ठा में स्पष्ट वृद्धि।'
        : 'पुरुष ग्रह चन्द्र होरा में — धन हेतु अधिक श्रम व संयम आवश्यक।';
    } else if (['Mo', 'Ve', 'Sa'].includes(planetCode)) {
      quality = !isSurya ? 'शुभ' : 'मध्यम';
      note = !isSurya
        ? 'स्त्री/सौम्य ग्रह चन्द्र होरा में बली — संचित धन व सुख-सुविधा में वृद्धि।'
        : 'यह ग्रह सूर्य होरा में सामान्य फल देता है।';
    } else if (planetCode === 'Me') {
      quality = 'शुभ';
      note = 'बुध दोनों होराओं में शुभ व व्यावहारिक आर्थिक लाभ देता है।';
    }
  }
  return { code: 'D2', part: firstHalf ? 1 : 2, name, quality, note };
}

// =========================================================================
// 2. D3 द्रेष्काण (Ch. 3, p.12-13)
// =========================================================================
const D3_LIST = [
  { name: 'नारद', quality: 'शुभ', note: 'वाक्पटुता, भ्रमणशीलता, सूचना/संचार कौशल, धर्म-प्रचार व तीक्ष्ण बुद्धि।' },
  { name: 'अगस्त्य', quality: 'शुभ', note: 'स्थिरता, गंभीर ज्ञान, संयम, कठिन कार्य सिद्ध करने की क्षमता व धैर्य।' },
  { name: 'दुर्वासा', quality: 'क्रूर', note: 'तेज़ स्वाभिमान, क्रोध का आवेग, स्पष्टवादिता व स्वतंत्र स्वभाव (संयम आवश्यक)।' }
];
function getD3Drekkana(deg) {
  const i = partIndex(deg, 3);
  return { code: 'D3', part: i + 1, ...D3_LIST[i] };
}

// =========================================================================
// 3. D4 चतुर्थांश (Ch. 4, p.14-15)
// =========================================================================
const D4_LIST = [
  { name: 'सनक', quality: 'शुभ', note: 'उत्तम अचल संपत्ति, भाग्य वृद्धि, बुद्धिमान व स्वाभिमानी जीवन।' },
  { name: 'सनन्दन', quality: 'शुभ', note: 'पारिवारिक सुख, सुंदर निवास, शांत मन व समाज में आदर।' },
  { name: 'सनत् कुमार', quality: 'शुभ', note: 'दीर्घायु, स्थायी यश, आत्मबल व स्वअर्जित भवन/भूमि सुख।' },
  { name: 'सनातन', quality: 'शुभ', note: 'धार्मिक प्रवृत्ति, परंपरागत संपत्ति व जीवन के उत्तरार्ध में स्थिर समृद्धि।' }
];
function getD4Chaturthamsha(deg) {
  const i = partIndex(deg, 4);
  return { code: 'D4', part: i + 1, ...D4_LIST[i] };
}

// =========================================================================
// 4. D7 सप्तांश (Ch. 5, p.16-17)
// =========================================================================
const D7_LIST = [
  { name: 'क्षार', quality: 'क्रूर', note: 'संतान सुख में बाधा, देरी या संतान पक्ष से चिंता/संघर्ष (उपाय व धैर्य आवश्यक)।' },
  { name: 'क्षीर', quality: 'शुभ', note: 'उत्तम संतान सुख, पोषण, कोमल स्वभाव व कुल की वृद्धि।' },
  { name: 'दधि', quality: 'शुभ', note: 'संतान से सुख-समृद्धि, स्थिरता व परिवार में शुभ मांगलिक कार्य।' },
  { name: 'आज्य', quality: 'शुभ', note: 'तेजस्वी, योग्य व नाम रोशन करने वाली संतान का योग।' },
  { name: 'इक्षुरस', quality: 'शुभ', note: 'मधुर पारिवारिक संबंध, आनंद व संतान पक्ष से संतोष।' },
  { name: 'मद्य', quality: 'मध्यम', note: 'संतान के स्वभाव या संगति को लेकर सतर्कता आवश्यक; मिश्रित फल।' },
  { name: 'शुद्ध जल', quality: 'शुभ', note: 'पवित्र आचरण, शांत पारिवारिक जीवन व शुभ संतान सहयोग।' }
];
function getD7Saptamsha(deg) {
  const i = partIndex(deg, 7);
  return { code: 'D7', part: i + 1, ...D7_LIST[i] };
}

// =========================================================================
// 5. D9 नवांश + पुष्कर नवांश व पुष्कर अंश (Ch. 6, p.18-19)
// =========================================================================
const D9_GANA = [
  { name: 'देव नवांश', quality: 'शुभ', note: 'उदार, धर्मपरायण, सात्त्विक व शांत दांपत्य व भाग्य प्रवृत्ति।' },
  { name: 'नर नवांश', quality: 'मध्यम', note: 'व्यावहारिक, कर्मशील, महत्वाकांक्षी व समाज-केंद्रित दृष्टिकोण।' },
  { name: 'राक्षस नवांश', quality: 'क्रूर', note: 'प्रबल इच्छाशक्ति, हठी स्वभाव या दांपत्य में टकराव (सावधानी व संवाद आवश्यक)।' }
];
// Element groups: Fire(1,5,9), Earth(2,6,10), Air(3,7,11), Water(4,8,12)
const PUSHKARA_NAVAMSHA = {
  1: [7, 9], 5: [7, 9], 9: [7, 9],
  2: [3, 5], 6: [3, 5], 10: [3, 5],
  3: [6, 8], 7: [6, 8], 11: [6, 8],
  4: [1, 3], 8: [1, 3], 12: [1, 3]
};
const PUSHKARA_BHAGA = {
  1: 21, 5: 21, 9: 21,
  2: 14, 6: 14, 10: 14,
  3: 24, 7: 24, 11: 24,
  4: 7, 8: 7, 12: 7
};
function getD9Navamsha(signNum, deg) {
  const d = clampDeg(deg);
  const part = partIndex(d, 9) + 1; // 1..9
  const gana = D9_GANA[(part - 1) % 3];
  const isPushkaraNavamsha = (PUSHKARA_NAVAMSHA[signNum] || []).includes(part);
  const pbDeg = PUSHKARA_BHAGA[signNum];
  const isPushkaraBhaga = Math.abs(d - pbDeg) <= 1.0; // within ±1° of exact Pushkara Bhaga
  let name = gana.name;
  let quality = gana.quality;
  let note = gana.note;
  if (isPushkaraBhaga) {
    name += ' ★पुष्कर अंश';
    quality = 'उत्तम';
    note = `अत्यंत दुर्लभ पुष्कर अंश (${pbDeg}°) — ग्रह का बल व शुभता कई गुना बढ़ जाती है; कष्टों का स्वतः शमन।`;
  } else if (isPushkaraNavamsha) {
    name += ' ★पुष्कर नवांश';
    quality = 'उत्तम';
    note = 'शुभ पुष्कर नवांश — पोषण, समृद्धि, भाग्य-संरक्षण व दांपत्य/कार्य में स्थायी उन्नति।';
  }
  return { code: 'D9', part, name, quality, note, isPushkaraNavamsha, isPushkaraBhaga };
}

// =========================================================================
// 6. D10 दशांश — दिग्पाल देवता (Ch. 7, p.20-23)
// =========================================================================
const D10_DEITIES = [
  { name: 'इन्द्र', quality: 'उत्तम', note: 'उच्च प्रशासनिक पद, नेतृत्व, राजकीय सम्मान व अधिकार-संपन्न करियर।' },
  { name: 'अग्नि', quality: 'शुभ', note: 'ऊर्जा, तकनीक, इंजीनियरिंग, अग्नि/धातु, सेना या तेज़ निर्णायक कार्यक्षेत्र।' },
  { name: 'यम', quality: 'मध्यम', note: 'अनुशासन, कानून, न्याय, लेखा-परीक्षण या कठोर परिश्रम से धीमी किंतु पक्की सफलता।' },
  { name: 'राक्षस', quality: 'क्रूर', note: 'कार्यक्षेत्र में राजनीति, अचानक उतार-चढ़ाव या अनैतिक दबाव से सावधान रहने का संकेत।' },
  { name: 'वरुण', quality: 'शुभ', note: 'विदेश व्यापार, जल/रसायन, अनुसंधान, वित्त व जनसंपर्क से स्थिर उन्नति।' },
  { name: 'वायु', quality: 'शुभ', note: 'यात्रा, संचार, विमानन, मीडिया, विज्ञान व निरंतर गतिशील कार्यक्षेत्र में ख्याति।' },
  { name: 'कुबेर', quality: 'उत्तम', note: 'बैंकिंग, वित्त, व्यापार, प्रबंधन व बड़े आर्थिक लाभ वाला कार्यक्षेत्र।' },
  { name: 'ईशान', quality: 'उत्तम', note: 'उच्च ज्ञान, परामर्श, शिक्षा, आध्यात्मिक/नैतिक नेतृत्व व सम्मानजनक पद।' },
  { name: 'पद्मज (ब्रह्मा)', quality: 'उत्तम', note: 'रचनात्मकता, निर्माण, लेखन, शिक्षण व शून्य से नया साम्राज्य खड़ा करने की क्षमता।' },
  { name: 'अनन्त', quality: 'शुभ', note: 'असीम धैर्य, दीर्घकालिक स्थायी प्रतिष्ठा, गूढ़ विद्या व व्यापक प्रभाव।' }
];
function getD10Dashamsha(signNum, deg) {
  const rawIdx = partIndex(deg, 10); // 0..9
  const deityIdx = isOddSign(signNum) ? rawIdx : (9 - rawIdx);
  return { code: 'D10', part: rawIdx + 1, ...D10_DEITIES[deityIdx] };
}

// =========================================================================
// 7. D12 द्वादशांश — 4-देवता चक्र + पाराशर 12-संज्ञा (Ch. 8, p.24-27)
// =========================================================================
const D12_FOUR = ['गणेश', 'अश्विनी कुमार', 'यम', 'सर्प'];
const D12_TWELVE = [
  { name: 'कुबेर', quality: 'उत्तम', note: 'माता-पिता से उत्तम सुख, पैतृक समृद्धि व वंश-प्रतिष्ठा।' },
  { name: 'पतंग', quality: 'मध्यम', note: 'माता-पिता से सामान्य सहयोग व स्थान-परिवर्तन।' },
  { name: 'हाला', quality: 'क्रूर', note: 'पारिवारिक तनाव या माता-पिता के स्वास्थ्य/सुख में चिंता।' },
  { name: 'किरीट', quality: 'उत्तम', note: 'कुल में उच्च सम्मान, पिता का गौरव व शुभ पैतृक संस्कार।' },
  { name: 'विह्वल', quality: 'क्रूर', note: 'पैतृक पक्ष में मानसिक बेचैनी या वैचारिक मतभेद।' },
  { name: 'मायावी', quality: 'मध्यम', note: 'कुटुंब में कूटनीति या छिपे हुए मामलों से सावधानी।' },
  { name: 'मोहन', quality: 'उत्तम', note: 'मधुर पारिवारिक प्रेम, आकर्षण व बुजुर्गों का आशीर्वाद।' },
  { name: 'किन्नर', quality: 'मध्यम', note: 'कलात्मक संस्कार व सामान्य पारिवारिक सुख।' },
  { name: 'सर्प', quality: 'मध्यम', note: 'पैतृक संपत्ति या स्वास्थ्य में गुप्त बाधा — पितृ तर्पण लाभकारी।' },
  { name: 'इन्द्र', quality: 'उत्तम', note: 'कुल-दीपक, माता-पिता को गौरव व उच्च सामाजिक स्थान।' },
  { name: 'लीला', quality: 'मध्यम', note: 'सहज, सामान्य व बदलता हुआ पारिवारिक वातावरण।' },
  { name: 'कोकिल', quality: 'क्रूर', note: 'वाणी-संयम व माता-पिता की सेवा पर विशेष ध्यान आवश्यक।' }
];
function getD12Dwadashamsha(deg) {
  const i = partIndex(deg, 12);
  const fourDeity = D12_FOUR[i % 4];
  const p12 = D12_TWELVE[i];
  return {
    code: 'D12',
    part: i + 1,
    name: `${fourDeity} / ${p12.name}`,
    fourDeity,
    parasharaName: p12.name,
    quality: p12.quality,
    note: p12.note
  };
}

// =========================================================================
// 8. D16 षोडशांश (Ch. 9, p.28-31)
// =========================================================================
const D16_ODD = [
  { name: 'ब्रह्मा', quality: 'शुभ', note: 'वाहन, भवन व भौतिक सुख का सहज निर्माण व सृजन।' },
  { name: 'विष्णु', quality: 'उत्तम', note: 'स्थायी वाहन-सुख, वैभव, सुरक्षित यात्रा व मानसिक संतोष।' },
  { name: 'शिव', quality: 'शुभ', note: 'आंतरिक सुख, संयम व कठिन परिस्थितियों में रक्षा।' },
  { name: 'सूर्य', quality: 'मध्यम', note: 'उच्च स्तर का वाहन/सुख, पर अहंकार या वाहन-दुर्घटना से सावधानी।' }
];
const D16_EVEN = [D16_ODD[3], D16_ODD[2], D16_ODD[1], D16_ODD[0]];
function getD16Shodashamsha(signNum, deg) {
  const i = partIndex(deg, 16);
  const item = (isOddSign(signNum) ? D16_ODD : D16_EVEN)[i % 4];
  return { code: 'D16', part: i + 1, ...item };
}

// =========================================================================
// 9. D20 विंशांश — 20 देवियाँ (Ch. 10, p.32-41)
// =========================================================================
const D20_ODD = [
  'काली', 'गौरी', 'जया', 'लक्ष्मी', 'विजया', 'विमला', 'सती', 'तारा', 'ज्वालामुखी', 'श्वेता',
  'ललिता', 'बगलामुखी', 'प्रत्यंगिरा', 'शची', 'रौद्री', 'भवानी', 'वरदा', 'जया', 'त्रिपुरा', 'सुमुखी'
];
const D20_EVEN = [
  'दया', 'मेधा', 'छिन्नशीर्षा', 'पिशाची', 'धूमावती', 'मातंगी', 'बाला', 'भद्रा', 'अरुणा', 'अनला',
  'पिंगला', 'छुच्छुका', 'घोरा', 'वाराही', 'वैष्णवी', 'सिता', 'भुवनेशी', 'भैरवी', 'मंगला', 'अपराजिता'
];
const D20_UGRA = new Set(['काली', 'ज्वालामुखी', 'बगलामुखी', 'प्रत्यंगिरा', 'रौद्री', 'छिन्नशीर्षा', 'पिशाची', 'धूमावती', 'घोरा', 'भैरवी']);
function getD20Vimshamsha(signNum, deg) {
  const i = partIndex(deg, 20);
  const name = isOddSign(signNum) ? D20_ODD[i] : D20_EVEN[i];
  const isUgra = D20_UGRA.has(name);
  return {
    code: 'D20',
    part: i + 1,
    name,
    quality: isUgra ? 'मध्यम' : 'शुभ',
    note: isUgra
      ? `${name} देवी विंशांश — तीव्र साधना, शत्रु-शमन व तंत्र/शक्ति उपासना में प्रबल रुचि।`
      : `${name} देवी विंशांश — सात्त्विक भक्ति, आध्यात्मिक शांति, ईष्ट-कृपा व सौम्य उपासना।`
  };
}

// =========================================================================
// 10. D24 चतुर्विंशांश / सिद्धांश (Ch. 11, p.42-45)
// =========================================================================
const D24_DEITIES = [
  { name: 'स्कंद', quality: 'शुभ', note: 'तीक्ष्ण तर्कशक्ति, तकनीकी/रणनीतिक शिक्षा व प्रतियोगी सफलता।' },
  { name: 'पशुधर', quality: 'शुभ', note: 'व्यावहारिक ज्ञान, चिकित्सा, जीवविज्ञान व सेवा-क्षेत्र की शिक्षा।' },
  { name: 'अनल', quality: 'शुभ', note: 'तेज़ स्मरण शक्ति, इंजीनियरिंग, रसायन या शोध में निपुणता।' },
  { name: 'विश्वकर्मा', quality: 'उत्तम', note: 'वास्तु, शिल्प, डिज़ाइन, सॉफ्टवेयर व निर्माण विद्या में दक्षता।' },
  { name: 'भग', quality: 'शुभ', note: 'सुखद शिक्षा, कला, प्रबंधन व भाग्य से उच्च डिग्री प्राप्ति।' },
  { name: 'मित्र', quality: 'शुभ', note: 'गुरु-शिष्य संबंध उत्तम, शिक्षण, परामर्श व सामाजिक विज्ञान में सफलता।' },
  { name: 'मय', quality: 'शुभ', note: 'ज्योतिष, वास्तु, गणित, खगोल व गूढ़ तकनीकी विद्या में प्रवीणता।' },
  { name: 'अंतक', quality: 'क्रूर', note: 'शिक्षा में एकाग्रता बाधा या विषय-बदलाव; नियमित अभ्यास से सफलता।' },
  { name: 'वृषध्वज', quality: 'उत्तम', note: 'गंभीर शास्त्रज्ञान, दर्शन, कानून व उच्च अनुसंधान में प्रतिष्ठा।' },
  { name: 'गोविंद', quality: 'उत्तम', note: 'मेधावी बुद्धि, वेदांत/वित्त/प्रबंधन में उत्कृष्ट उपलब्धि।' },
  { name: 'मदन', quality: 'मध्यम', note: 'कला व सृजन में रुचि, पर पढ़ाई के दौरान मन भटकने से बचाव आवश्यक।' },
  { name: 'भीम', quality: 'मध्यम', note: 'कठिन परिश्रम व अनुशासन से उच्च प्रतिस्पर्धा में विजय।' }
];
function getD24Chaturvimshamsha(signNum, deg) {
  const rawIdx = partIndex(deg, 24); // 0..23
  const sub = rawIdx % 12;
  const deityIdx = isOddSign(signNum) ? sub : (11 - sub);
  return { code: 'D24', part: rawIdx + 1, ...D24_DEITIES[deityIdx] };
}

// =========================================================================
// 11. D27 सप्तविंशांश / भांश (Ch. 12, p.46-52)
// =========================================================================
const D27_DEITIES = [
  'अश्विनी कुमार', 'यम', 'वह्नि', 'ब्रह्मा', 'चन्द्रमा', 'ईश', 'अदिति', 'जीव', 'अहि',
  'पितर', 'भग', 'अर्यमा', 'सूर्य', 'त्वष्टा', 'मरुत्', 'शक्राग्नि', 'मित्र', 'वासव',
  'राक्षस', 'वरुण', 'विश्वदेव', 'गोविन्द', 'वसु', 'वरुण', 'अजपात', 'अहिर्बुध्न्य', 'पूषा'
];
const D27_KRURA = new Set(['यम', 'अहि', 'राक्षस', 'अजपात']);
function getD27Saptavimshamsha(deg) {
  const i = partIndex(deg, 27);
  const name = D27_DEITIES[i];
  const krura = D27_KRURA.has(name);
  return {
    code: 'D27',
    part: i + 1,
    name,
    quality: krura ? 'क्रूर' : 'शुभ',
    note: krura
      ? `${name} भांश — शारीरिक/मानसिक थकान या गुप्त कमजोरी के प्रति सावधानी।`
      : `${name} भांश — अच्छा शारीरिक बल, रोग-प्रतिरोधक क्षमता व सहनशक्ति।`
  };
}

// =========================================================================
// 12. D30 त्रिशांश (Ch. 13, p.52-56)
// =========================================================================
function getD30Trimshamsha(signNum, deg) {
  const d = clampDeg(deg);
  if (isOddSign(signNum)) {
    if (d < 5)  return { code: 'D30', part: 1, name: 'वह्नि (मंगल)', quality: 'क्रूर', note: 'तेज़ ऊर्जा, क्रोध, रक्त/चोट या जल्दबाज़ी से अरिष्ट की आशंका।' };
    if (d < 10) return { code: 'D30', part: 2, name: 'वायु (शनि)', quality: 'क्रूर', note: 'वात रोग, दीर्घ संघर्ष, आलस्य या मानसिक दबाव से बचाव आवश्यक।' };
    if (d < 18) return { code: 'D30', part: 3, name: 'इन्द्र (गुरु)', quality: 'उत्तम', note: 'शुभ रक्षा-कवच, नैतिक बल, सम्मान व अरिष्टों का शमन।' };
    if (d < 25) return { code: 'D30', part: 4, name: 'धनद/कुबेर (बुध)', quality: 'शुभ', note: 'बुद्धिबल, व्यावहारिक चतुराई व वाणी से संकट-निवारण।' };
    return { code: 'D30', part: 5, name: 'जलद/वरुण (शुक्र)', quality: 'शुभ', note: 'सौंदर्य, सुख-संयम व स्नेहपूर्ण व्यवहार से सुरक्षा।' };
  } else {
    if (d < 5)  return { code: 'D30', part: 1, name: 'जलद/वरुण (शुक्र)', quality: 'शुभ', note: 'सौम्य स्वभाव, सुख व अनुकूल पारिवारिक वातावरण।' };
    if (d < 12) return { code: 'D30', part: 2, name: 'धनद/कुबेर (बुध)', quality: 'शुभ', note: 'विवेक, चतुर निर्णय व कूटनीति से अरिष्टों पर विजय।' };
    if (d < 20) return { code: 'D30', part: 3, name: 'इन्द्र (गुरु)', quality: 'उत्तम', note: 'ईश्वरीय संरक्षण, उच्च चरित्र व स्वास्थ्य-रक्षा।' };
    if (d < 25) return { code: 'D30', part: 4, name: 'वायु (शनि)', quality: 'क्रूर', note: 'थकान, निराशा या पुरानी बीमारी के प्रति नियमित देखभाल आवश्यक।' };
    return { code: 'D30', part: 5, name: 'वह्नि (मंगल)', quality: 'क्रूर', note: 'आवेश, दुर्घटना या तीखे विवाद से सावधानी।' };
  }
}

// =========================================================================
// 13. D40 खवेदांश (Ch. 14, p.57-60)
// =========================================================================
const D40_DEITIES = [
  'विष्णु', 'चन्द्र', 'मरीचि', 'त्वष्टा', 'धाता', 'शिव',
  'रवि', 'यम', 'यक्षेश', 'गन्धर्व', 'काल', 'वरुण'
];
const D40_KRURA = new Set(['यम', 'काल']);
function getD40Khavedamsha(deg) {
  const i = partIndex(deg, 40);
  const name = D40_DEITIES[i % 12];
  const krura = D40_KRURA.has(name);
  return {
    code: 'D40',
    part: i + 1,
    name,
    quality: krura ? 'क्रूर' : 'शुभ',
    note: krura
      ? `${name} खवेदांश — मातृकुल/अप्रत्याशित बाधाओं में धैर्य व धर्म-आचरण आवश्यक।`
      : `${name} खवेदांश — मातृपक्ष से शुभ संस्कार, सौभाग्य व सूक्ष्म शुभ फल।`
  };
}

// =========================================================================
// 14. D45 अक्षवेदांश (Ch. 15, p.61-64)
// =========================================================================
function getD45Akshavedamsha(signNum, deg) {
  const i = partIndex(deg, 45);
  const mod3 = signNum % 3; // 1=Movable(1,4,7,10), 2=Fixed(2,5,8,11), 0=Dual(3,6,9,12)
  const seq = mod3 === 1
    ? ['ब्रह्मा', 'शिव', 'विष्णु']
    : mod3 === 2
      ? ['शिव', 'विष्णु', 'ब्रह्मा']
      : ['विष्णु', 'ब्रह्मा', 'शिव'];
  const name = seq[i % 3];
  const noteMap = {
    'ब्रह्मा': 'सृजनशील चरित्र, नया प्रारंभ व पितृकुल का शुभ प्रभाव।',
    'विष्णु': 'स्थायी उन्नति, धर्मनिष्ठा व सर्वत्र सम्मान।',
    'शिव': 'गंभीर तपस्या, आत्मसंयम व संकटों में अडिग साहस।'
  };
  return { code: 'D45', part: i + 1, name, quality: 'शुभ', note: noteMap[name] };
}

// =========================================================================
// 15. D60 षष्ट्यंश — 60 संज्ञाएँ (शुभ * एवं क्रूर) (Ch. 16, p.65-76)
// =========================================================================
// [name, isShubh] for Odd signs 1..60; Even signs run in reverse 60..1
const D60_LIST = [
  ['घोर', false],        // 1
  ['राक्षस', false],     // 2
  ['देव', true],         // 3 *
  ['कुबेर', true],       // 4 *
  ['यक्ष', true],        // 5 *
  ['किन्नर', true],      // 6 *
  ['भ्रष्ट', false],     // 7
  ['कुलघ्न', false],     // 8
  ['गरल', false],        // 9
  ['अग्नि', false],      // 10
  ['माया', false],       // 11
  ['पुरीष', false],      // 12
  ['अंपति', true],       // 13 *
  ['मरुत्वान्', true],   // 14 *
  ['काल', false],        // 15
  ['अहि', false],        // 16
  ['अमृत', true],        // 17 *
  ['चन्द्र', true],      // 18 *
  ['मृदु', true],        // 19 *
  ['कोमल', true],        // 20 *
  ['हेरम्ब', true],      // 21 *
  ['ब्रह्मा', true],     // 22 *
  ['विष्णु', true],      // 23 *
  ['महेश्वर', true],     // 24 *
  ['देव', true],         // 25 *
  ['आर्द्र', true],      // 26 *
  ['कलिनाश', true],      // 27 *
  ['क्षितीश्वर', true],  // 28 *
  ['कमलाकर', true],      // 29 *
  ['गुलिक', false],      // 30
  ['मृत्यु', false],     // 31
  ['काल', false],        // 32
  ['दावाग्नि', false],   // 33
  ['घोर', false],        // 34
  ['यम', false],         // 35
  ['कण्टक', false],      // 36
  ['सुधा', true],        // 37 *
  ['अमृत', true],        // 38 *
  ['पूर्ण चन्द्र', true], // 39 *
  ['विषदग्ध', false],    // 40
  ['कुलनाश', false],     // 41
  ['वंशक्षय', false],    // 42
  ['उत्पात', false],     // 43
  ['काल', false],        // 44
  ['सौम्य', true],       // 45 *
  ['कोमल', true],        // 46 *
  ['शीतल', true],        // 47 *
  ['दंष्ट्राकराल', false], // 48
  ['इन्दुमुख', true],    // 49 *
  ['प्रवीण', true],      // 50 *
  ['कालाग्नि', false],   // 51
  ['दण्डायुध', false],   // 52
  ['निर्मल', true],      // 53 *
  ['सौम्य', true],       // 54 *
  ['क्रूर', false],      // 55
  ['अतिशीतल', true],     // 56 *
  ['सुधा', true],        // 57 *
  ['पयोधीश', true],      // 58 *
  ['भ्रमण', false],      // 59
  ['इन्दुरेखा', true]    // 60 *
];

function getD60Shashtyamsha(signNum, deg) {
  const rawIdx = partIndex(deg, 60); // 0..59
  const deityIdx = isOddSign(signNum) ? rawIdx : (59 - rawIdx);
  const [name, isShubh] = D60_LIST[deityIdx];
  return {
    code: 'D60',
    part: rawIdx + 1,
    sangyaNum: deityIdx + 1,
    name: isShubh ? `${name} (शुभ ★)` : `${name} (क्रूर)`,
    plainName: name,
    isShubh,
    quality: isShubh ? 'शुभ' : 'क्रूर',
    note: isShubh
      ? `शुभ षष्ट्यंश (${deityIdx + 1}. ${name}) — इस ग्रह के कारकत्व व भावफल में स्थायी शुभता, रक्षा व उन्नति रहती है।`
      : `क्रूर षष्ट्यंश (${deityIdx + 1}. ${name}) — ग्रह बलवान दिखने पर भी दशा काल में अचानक संघर्ष, अड़चन या परीक्षा देता है।`
  };
}

/**
 * Compute all 15 divisional Sangyas for any chart point (Lagna or planet).
 */
function getPointSangyas(signNum, signDegree, planetCode = 'Lg') {
  const sn = Number(signNum) || 1;
  const deg = clampDeg(signDegree);
  return {
    D2: getD2Hora(sn, deg, planetCode),
    D3: getD3Drekkana(deg),
    D4: getD4Chaturthamsha(deg),
    D7: getD7Saptamsha(deg),
    D9: getD9Navamsha(sn, deg),
    D10: getD10Dashamsha(sn, deg),
    D12: getD12Dwadashamsha(deg),
    D16: getD16Shodashamsha(sn, deg),
    D20: getD20Vimshamsha(sn, deg),
    D24: getD24Chaturvimshamsha(sn, deg),
    D27: getD27Saptavimshamsha(deg),
    D30: getD30Trimshamsha(sn, deg),
    D40: getD40Khavedamsha(deg),
    D45: getD45Akshavedamsha(sn, deg),
    D60: getD60Shashtyamsha(sn, deg)
  };
}

/**
 * Analyze the full chart using "संज्ञा विचार" (कृष्ण कुमार)
 * Respects Strict Tick Mode ("जिसमें टिक नहीं लगाया, उसमें सोचना नहीं").
 */
function analyzeChartSangyaVichar(chart, tickedCategories = [], strictTickMode = false) {
  const lagnaSign = chart?.lagna?.signNum || 1;
  const lagnaDeg = chart?.lagna?.signDegree ?? (chart?.lagna?.longitudeDeg % 30) ?? 0;

  const houseLord = {};
  for (let h = 1; h <= 12; h++) {
    const sn = ((lagnaSign + h - 2) % 12) + 1;
    houseLord[h] = SIGN_LORDS[sn];
  }

  // Build full 15-varga matrix for Lagna + 9 planets
  const matrix = {};
  matrix.Lg = {
    code: 'Lg',
    nameHi: 'लग्न',
    signNum: lagnaSign,
    signDegree: Number(clampDeg(lagnaDeg).toFixed(2)),
    sangyas: getPointSangyas(lagnaSign, lagnaDeg, 'Lg')
  };

  for (const pCode of PLANET_CODES_9) {
    const p = chart?.planets?.[pCode];
    if (!p || !p.signNum) continue;
    const pDeg = p.signDegree ?? (p.longitudeDeg % 30) ?? 0;
    matrix[pCode] = {
      code: pCode,
      nameHi: PLANET_HI[pCode] || pCode,
      signNum: p.signNum,
      signDegree: Number(clampDeg(pDeg).toFixed(2)),
      sangyas: getPointSangyas(p.signNum, pDeg, pCode)
    };
  }

  // Extract Pushkara planets & D60 Shubh/Krura summary
  const pushkaraPoints = [];
  let d60ShubhCount = 0;
  let d60KruraCount = 0;
  for (const key of ['Lg', ...PLANET_CODES_9]) {
    const row = matrix[key];
    if (!row) continue;
    const d9 = row.sangyas.D9;
    if (d9.isPushkaraBhaga || d9.isPushkaraNavamsha) {
      pushkaraPoints.push({
        code: key,
        nameHi: row.nameHi,
        type: d9.isPushkaraBhaga ? 'पुष्कर अंश' : 'पुष्कर नवांश',
        note: d9.note
      });
    }
    if (key !== 'Lg') {
      if (row.sangyas.D60.isShubh) d60ShubhCount++;
      else d60KruraCount++;
    }
  }

  // Helper to push a structured Sangya insight
  const insights = [];
  const shouldInclude = (cat) => !strictTickMode || tickedCategories.includes(cat);

  const addInsight = (category, categoryHi, vargaCode, vargaTitleHi, subjectCode, subjectRoleHi) => {
    const row = matrix[subjectCode];
    if (!row) return;
    const s = row.sangyas[vargaCode];
    if (!s) return;
    insights.push({
      category,
      categoryHi,
      vargaCode,
      vargaTitleHi,
      subjectCode,
      subjectLabel: `${subjectRoleHi} (${row.nameHi})`,
      sangyaName: s.name,
      quality: s.quality,
      note: s.note,
      source: 'संज्ञा विचार (कृष्ण कुमार)'
    });
  };

  // 1. Marriage -> D9 (Lagna, L7, Ve) + D30 (L7)
  if (shouldInclude('marriage')) {
    addInsight('marriage', 'विवाह व दांपत्य', 'D9', 'D9 नवांश संज्ञा', 'Lg', 'लग्न');
    addInsight('marriage', 'विवाह व दांपत्य', 'D9', 'D9 नवांश संज्ञा', houseLord[7], 'सप्तमेश');
    if (houseLord[7] !== 'Ve') addInsight('marriage', 'विवाह व दांपत्य', 'D9', 'D9 नवांश संज्ञा', 'Ve', 'विवाह कारक');
  }

  // 2. Wealth -> D2 (Lagna, L2), D4 (Lagna, L4), D16 (Ve)
  if (shouldInclude('wealth')) {
    addInsight('wealth', 'धन व संपत्ति', 'D2', 'D2 होरा संज्ञा', houseLord[2], 'धनेश');
    addInsight('wealth', 'धन व संपत्ति', 'D4', 'D4 चतुर्थांश (संपत्ति)', 'Lg', 'लग्न');
    addInsight('wealth', 'धन व संपत्ति', 'D4', 'D4 चतुर्थांश (संपत्ति)', houseLord[4], 'चतुर्थेश');
    addInsight('wealth', 'धन व संपत्ति', 'D16', 'D16 षोडशांश (वाहन/सुख)', 'Ve', 'वाहन कारक');
  }

  // 3. Career -> D10 (Lagna, L10, Su) + D60 (L10)
  if (shouldInclude('career')) {
    addInsight('career', 'करियर व आजीविका', 'D10', 'D10 दशांश दिग्पाल', 'Lg', 'लग्न');
    addInsight('career', 'करियर व आजीविका', 'D10', 'D10 दशांश दिग्पाल', houseLord[10], 'दशमेश');
    if (houseLord[10] !== 'Su') addInsight('career', 'करियर व आजीविका', 'D10', 'D10 दशांश दिग्पाल', 'Su', 'कर्म कारक');
    addInsight('career', 'करियर व आजीविका', 'D60', 'D60 षष्ट्यंश (गूढ़ बल)', houseLord[10], 'दशमेश');
  }

  // 4. Children & Family -> D7 (Lagna, L5, Ju) + D12 (Su, Mo)
  if (shouldInclude('children')) {
    addInsight('children', 'परिवार व संतान', 'D7', 'D7 सप्तांश (संतान)', 'Lg', 'लग्न');
    addInsight('children', 'परिवार व संतान', 'D7', 'D7 सप्तांश (संतान)', houseLord[5], 'पंचमेश');
    if (houseLord[5] !== 'Ju') addInsight('children', 'परिवार व संतान', 'D7', 'D7 सप्तांश (संतान)', 'Ju', 'संतान कारक');
    addInsight('children', 'परिवार व संतान', 'D12', 'D12 द्वादशांश (माता-पिता)', 'Mo', 'मातृ कारक');
  }

  // 5. Health & Mindset -> D30 (Lg, Mo) + D27 (L1) + D60 (Lg, Mo)
  if (shouldInclude('health')) {
    addInsight('health', 'स्वास्थ्य व मन', 'D30', 'D30 त्रिशांश (अरिष्ट)', 'Lg', 'लग्न');
    addInsight('health', 'स्वास्थ्य व मन', 'D30', 'D30 त्रिशांश (अरिष्ट)', 'Mo', 'मन कारक');
    addInsight('health', 'स्वास्थ्य व मन', 'D27', 'D27 सप्तविंशांश (बल)', houseLord[1], 'लग्नेश');
    addInsight('health', 'स्वास्थ्य व मन', 'D60', 'D60 षष्ट्यंश (गूढ़ बल)', 'Lg', 'लग्न');
  }

  // 6. Education & Spirituality -> D24 (Lg, L5, Me) + D20 (L9)
  if (shouldInclude('education')) {
    addInsight('education', 'शिक्षा व विदेश', 'D24', 'D24 चतुर्विंशांश (विद्या)', 'Lg', 'लग्न');
    addInsight('education', 'शिक्षा व विदेश', 'D24', 'D24 चतुर्विंशांश (विद्या)', 'Me', 'विद्या कारक');
    addInsight('education', 'शिक्षा व विदेश', 'D20', 'D20 विंशांश (ईष्ट/उपासना)', houseLord[9], 'नवमेश');
  }

  // 7. Legal, Enemies & Deep Karma -> D3 (L3/Ma) + D40/D45 (Lg) + D60 (L1, L6)
  if (shouldInclude('legal')) {
    addInsight('legal', 'कानूनी व गुप्त बाधाएँ', 'D3', 'D3 द्रेष्काण (पराक्रम)', 'Lg', 'लग्न');
    addInsight('legal', 'कानूनी व गुप्त बाधाएँ', 'D40', 'D40 खवेदांश', 'Lg', 'लग्न');
    addInsight('legal', 'कानूनी व गुप्त बाधाएँ', 'D45', 'D45 अक्षवेदांश', 'Lg', 'लग्न');
    addInsight('legal', 'कानूनी व गुप्त बाधाएँ', 'D60', 'D60 षष्ट्यंश (गूढ़ कर्म)', houseLord[1], 'लग्नेश');
  }

  // Deduplicate identical (vargaCode + subjectCode) insights
  const seen = new Set();
  const dedupedInsights = [];
  for (const it of insights) {
    const k = `${it.vargaCode}:${it.subjectCode}`;
    if (seen.has(k)) continue;
    seen.add(k);
    dedupedInsights.push(it);
  }

  return {
    sourceBook: 'संज्ञा विचार — पौराणिक पद्धति से वर्ग विचार (कृष्ण कुमार)',
    pushkaraPoints,
    d60Summary: { shubh: d60ShubhCount, krura: d60KruraCount },
    insights: dedupedInsights,
    matrix
  };
}

module.exports = {
  getPointSangyas,
  analyzeChartSangyaVichar,
  getD2Hora,
  getD3Drekkana,
  getD4Chaturthamsha,
  getD7Saptamsha,
  getD9Navamsha,
  getD10Dashamsha,
  getD12Dwadashamsha,
  getD16Shodashamsha,
  getD20Vimshamsha,
  getD24Chaturvimshamsha,
  getD27Saptavimshamsha,
  getD30Trimshamsha,
  getD40Khavedamsha,
  getD45Akshavedamsha,
  getD60Shashtyamsha
};

  };
  _factories["./bhava-siddhi-engine"] = function (require, module, exports) {
'use strict';

/**
 * Astro Ankit Jyotish — भाव सिद्धि काल (Bhava Siddhi Kaal / Nitya Phal Nirnaya) Engine
 * Based on Guruji's teachings (transcripts 9efXfAfQz2Y, d14LldpPlxc, loWyvVbA1H8,
 * IOzPD0Gh76c, 1_jd8tHuxIU, q-SXrDXDN8I, ZJa1ERaD73o) & Phaladeepika Chapter 16 (Shlokas 31–35)
 *
 * Core Principles:
 * 1. Gochar (Transit) is MANDATORY ("डाक दशा से निकलता है, गोचर डाकिया है जो फल पहुंचाता है").
 *    Dasha alone NEVER activates Bhava Siddhi Kaal without active Gochar triggers.
 * 2. Dasha (MD/AD/PD) + Gochar (Guru, Lagnesh, Bhavesh, Karaka) Synthesis.
 * 3. Exact Degree (अंश ±5°) & Navamsha (नवांश) + Chandra Lagna (चन्द्रलग्नादपि) verification.
 */

const { calculateChart, RASHIS, PLANET_META } = require('./vedic-engine');

const SIGN_LORDS = {
  1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
  7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
};

const HOUSE_DEFAULT_KARAKAS = {
  1: ['Su'],
  2: ['Ju'],
  3: ['Ma'],
  4: ['Mo', 'Ve'],
  5: ['Ju'],
  6: ['Ma', 'Sa'],
  7: ['Ve', 'Ju'],
  8: ['Sa'],
  9: ['Ju', 'Su'],
  10: ['Su', 'Sa', 'Me', 'Ju'],
  11: ['Ju'],
  12: ['Sa', 'Ra']
};

const BHAVA_NAMES_HI = {
  1: 'लग्न (तन/स्वयं)',
  2: 'द्वितीय भाव (धन/कुटुम्ब)',
  3: 'तृतीय भाव (पराक्रम/सहज)',
  4: 'चतुर्थ भाव (सुख/गृह/वाहन)',
  5: 'पंचम भाव (संतान/विद्या)',
  6: 'षष्ठ भाव (रोग/ऋण/शत्रु/नौकरी)',
  7: 'सप्तम भाव (विवाह/व्यापार)',
  8: 'अष्टम भाव (आयु/गूढ़/अड़चन)',
  9: 'नवम भाव (भाग्य/धर्म/विदेश)',
  10: 'दशम भाव (कर्म/करियर/पद)',
  11: 'एकादश भाव (लाभ/आय/सिद्धि)',
  12: 'द्वादश भाव (व्यय/विदेश/मोक्ष)'
};

const CORE_GOCHAR_RULE_IDS = new Set([
  'rule_1_l1_to_lb',
  'rule_2_lb_to_l1',
  'rule_3_l1_lb_yoga',
  'rule_4_guru_trine',
  'rule_5_karaka_transit'
]);

const TOPIC_RULES = [
  {
    key: 'marriage',
    bhavas: [7],
    primaryBhava: 7,
    karakas: ['Ve', 'Ju'],
    topicHi: 'विवाह / दांपत्य',
    topicEn: 'Marriage / Partnership',
    keywords: ['विवाह', 'शादी', 'दांपत्य', 'जीवनसाथी', 'रिश्ता', 'marriage', 'vivah', 'shaadi', 'spouse', 'wedding', 'wife', 'husband']
  },
  {
    key: 'child',
    bhavas: [5],
    primaryBhava: 5,
    karakas: ['Ju'],
    topicHi: 'संतान / सन्तति',
    topicEn: 'Children / Progeny',
    keywords: ['संतान', 'बच्चे', 'बच्चा', 'पुत्र', 'पुत्री', 'गर्भ', 'child', 'children', 'baby', 'progeny', 'santan', 'son', 'daughter']
  },
  {
    key: 'career',
    bhavas: [10, 6],
    primaryBhava: 10,
    karakas: ['Sa', 'Su'],
    topicHi: 'नौकरी / करियर / पदोन्नति',
    topicEn: 'Job / Career',
    keywords: ['नौकरी', 'जॉब', 'करियर', 'रोजगार', 'प्रमोशन', 'पदोन्नति', 'सरकारी', 'job', 'career', 'naukri', 'promotion', 'service', 'employment']
  },
  {
    key: 'business',
    bhavas: [7, 10],
    primaryBhava: 7,
    karakas: ['Me', 'Ju'],
    topicHi: 'व्यापार / बिजनेस / साझेदारी',
    topicEn: 'Business / Trade',
    keywords: ['व्यापार', 'बिजनेस', 'कारोबार', 'साझेदारी', 'दुकान', 'उद्योग', 'business', 'vyapar', 'trade', 'startup', 'partnership']
  },
  {
    key: 'wealth',
    bhavas: [11, 2],
    primaryBhava: 11,
    karakas: ['Ju'],
    topicHi: 'धन / आय / लाभ',
    topicEn: 'Wealth / Income / Gains',
    keywords: ['धन', 'पैसा', 'लाभ', 'आय', 'संपत्ति वृद्धि', 'आर्थिक', 'wealth', 'money', 'dhan', 'income', 'profit', 'gains', 'finance']
  },
  {
    key: 'property',
    bhavas: [4],
    primaryBhava: 4,
    karakas: ['Mo', 'Ma', 'Ve'],
    topicHi: 'घर / भूमि / वाहन / सुख',
    topicEn: 'Home / Property / Vehicle',
    keywords: ['घर', 'संपत्ति', 'मकान', 'भूमि', 'जमीन', 'वाहन', 'गाड़ी', 'फ्लैट', 'property', 'house', 'home', 'vehicle', 'car', 'land', 'real estate']
  },
  {
    key: 'education',
    bhavas: [5, 4],
    primaryBhava: 5,
    karakas: ['Me', 'Ju'],
    topicHi: 'शिक्षा / पढ़ाई / परीक्षा',
    topicEn: 'Education / Studies',
    keywords: ['शिक्षा', 'पढ़ाई', 'परीक्षा', 'डिग्री', 'कॉलेज', 'एडमिशन', 'विद्या', 'education', 'study', 'studies', 'exam', 'degree', 'college']
  },
  {
    key: 'foreign',
    bhavas: [12, 9],
    primaryBhava: 12,
    karakas: ['Ra', 'Mo'],
    topicHi: 'विदेश / यात्रा / प्रवास',
    topicEn: 'Foreign Travel / Settlement',
    keywords: ['विदेश', 'यात्रा', 'वीजा', 'पासपोर्ट', 'प्रवास', 'foreign', 'travel', 'visa', 'abroad', 'overseas', 'immigration']
  },
  {
    key: 'health_legal',
    bhavas: [6, 8],
    primaryBhava: 6,
    karakas: ['Su', 'Ma', 'Sa'],
    topicHi: 'स्वास्थ्य / रोग / कोर्ट केस',
    topicEn: 'Health / Disease / Legal',
    keywords: ['स्वास्थ्य', 'रोग', 'बीमारी', 'इलाज', 'कोर्ट', 'केस', 'मुकदमा', 'विवाद', 'शत्रु', 'health', 'disease', 'illness', 'legal', 'court', 'case', 'litigation']
  }
];

function planetHi(code) {
  return PLANET_META[code]?.hi || code;
}

function rashiHi(signNum) {
  return RASHIS[signNum - 1]?.hi || `राशि ${signNum}`;
}

function getPlanetLon(p) {
  if (!p) return null;
  if (Number.isFinite(Number(p.longitudeDeg))) return Number(p.longitudeDeg);
  if (Number.isFinite(Number(p.longitude))) return Number(p.longitude);
  if (Number.isFinite(Number(p.signNum)) && Number.isFinite(Number(p.signDegree))) {
    return ((Number(p.signNum) - 1) * 30) + Number(p.signDegree);
  }
  return null;
}

function getDegInSign(p) {
  if (!p) return null;
  if (Number.isFinite(Number(p.signDegree))) return Number(p.signDegree);
  const lon = getPlanetLon(p);
  return lon !== null ? (((lon % 30) + 30) % 30) : null;
}

function formatDeg(p) {
  const deg = getDegInSign(p);
  return deg !== null ? `${deg.toFixed(1)}°` : '—';
}

/**
 * Resolve target Bhava (1..12) and Karakas from a direct house number or Hindi/English question/topic.
 * @param {number|string|object} input
 */
function resolveBhavaFromTopicOrQuestion(input) {
  if (input && typeof input === 'object') {
    if (Number.isInteger(Number(input.bhavaNum)) && Number(input.bhavaNum) >= 1 && Number(input.bhavaNum) <= 12) {
      return resolveBhavaFromTopicOrQuestion(Number(input.bhavaNum));
    }
    return resolveBhavaFromTopicOrQuestion(input.question || input.topic || 1);
  }

  // Direct house number 1..12
  if (typeof input === 'number' || (typeof input === 'string' && /^\s*(?:h|house|bhava)?\s*(\d{1,2})\s*$/i.test(input))) {
    const num = typeof input === 'number'
      ? input
      : Number(String(input).match(/(\d{1,2})/)[1]);
    if (num >= 1 && num <= 12) {
      const karakas = HOUSE_DEFAULT_KARAKAS[num] || ['Ju'];
      return {
        bhavaNum: num,
        bhavas: [num],
        primaryBhava: num,
        topicKey: `house_${num}`,
        topicHi: BHAVA_NAMES_HI[num],
        topicEn: `House ${num}`,
        karakas,
        primaryKaraka: karakas[0]
      };
    }
  }

  const text = String(input || '').toLowerCase().trim();
  for (const rule of TOPIC_RULES) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return {
        bhavaNum: rule.primaryBhava,
        bhavas: [...rule.bhavas],
        primaryBhava: rule.primaryBhava,
        topicKey: rule.key,
        topicHi: rule.topicHi,
        topicEn: rule.topicEn,
        karakas: [...rule.karakas],
        primaryKaraka: rule.karakas[0]
      };
    }
  }

  // Fallback to Lagna / general (H1)
  return {
    bhavaNum: 1,
    bhavas: [1],
    primaryBhava: 1,
    topicKey: 'general',
    topicHi: BHAVA_NAMES_HI[1],
    topicEn: 'General / Lagna',
    karakas: HOUSE_DEFAULT_KARAKAS[1],
    primaryKaraka: HOUSE_DEFAULT_KARAKAS[1][0]
  };
}

/**
 * Returns true if signA and signB are in 1st, 5th, or 9th (trine) from each other.
 */
function isTrine(signA, signB) {
  const diff = ((signA - signB + 12) % 12);
  return diff === 0 || diff === 4 || diff === 8;
}

/**
 * Guruji's Exact Degree (अंश) Orb Check (transcript 9efXfAfQz2Y):
 * Checks 1/5/9 sign trine AND Math.abs((transitLon % 30) - (natalLon % 30)) <= orb.
 * @param {number} transitLon
 * @param {number} natalLon
 * @param {number} orb
 * @returns {boolean}
 */
function isTrineWithDegreeOrb(transitLon, natalLon, orb = 5) {
  if (!Number.isFinite(Number(transitLon)) || !Number.isFinite(Number(natalLon))) {
    return false;
  }
  const tNorm = ((Number(transitLon) % 360) + 360) % 360;
  const nNorm = ((Number(natalLon) % 360) + 360) % 360;
  const tSign = Math.floor(tNorm / 30) + 1;
  const nSign = Math.floor(nNorm / 30) + 1;
  if (!isTrine(tSign, nSign)) return false;
  return Math.abs((tNorm % 30) - (nNorm % 30)) <= orb;
}

/**
 * Checks if planetA casts a Vedic aspect (or conjunction) on planetB, or vice versa.
 * @param {{ planetCode: string, signNum: number }} planetA
 * @param {{ planetCode: string, signNum: number }} planetB
 */
function hasMutualAspectOrConj(planetA, planetB) {
  if (!planetA || !planetB) return false;
  const diffAB = (planetB.signNum - planetA.signNum + 12) % 12;
  const diffBA = (planetA.signNum - planetB.signNum + 12) % 12;

  // Conjunction (0) or 7th aspect (6)
  if (diffAB === 0 || diffAB === 6) return true;

  // Special aspects: Ma (4th=3, 8th=7), Ju (5th=4, 9th=8), Sa (3rd=2, 10th=9)
  const specialOffsets = {
    Ma: [3, 7],
    Ju: [4, 8],
    Sa: [2, 9]
  };

  if (specialOffsets[planetA.planetCode]?.includes(diffAB)) return true;
  if (specialOffsets[planetB.planetCode]?.includes(diffBA)) return true;

  return false;
}

/**
 * Checks if a natal/transit planet casts a Vedic aspect onto targetSign (7th, plus Ma 4/8, Ju 5/9, Sa 3/10).
 */
function castsAspectOnSign(planet, targetSign) {
  if (!planet || !planet.signNum || !targetSign) return false;
  const diff = (targetSign - planet.signNum + 12) % 12;
  if (diff === 6) return true;
  const specialOffsets = {
    Ma: [3, 7],
    Ju: [4, 8],
    Sa: [2, 9]
  };
  return Boolean(specialOffsets[planet.planetCode]?.includes(diff));
}

function getDashaAtDate(natalChart, dateStr) {
  const mds = natalChart?.vimshottari?.mahadashas;
  if (!Array.isArray(mds) || mds.length === 0) return null;

  const iso = String(dateStr || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const targetMs = Date.parse(`${iso}T12:00:00Z`);
  if (!Number.isFinite(targetMs)) return null;

  const md = mds.find((m) => {
    const s = Date.parse(m.rawStartUtc || m.startUtc);
    const e = Date.parse(m.endUtc);
    return s <= targetMs && targetMs < e;
  });
  if (!md) return null;

  const ad = Array.isArray(md.antardashas)
    ? md.antardashas.find((a) => {
        const s = Date.parse(a.rawStartUtc || a.startUtc);
        const e = Date.parse(a.endUtc);
        return s <= targetMs && targetMs < e;
      })
    : null;

  const pd = ad && Array.isArray(ad.pratyantardashas)
    ? ad.pratyantardashas.find((p) => {
        const s = Date.parse(p.rawStartUtc || p.startUtc);
        const e = Date.parse(p.endUtc);
        return s <= targetMs && targetMs < e;
      })
    : null;

  return { md, ad, pd };
}

function evaluateDashaSupport(natalChart, bhavaNum, bhavaSign, L1, Lb, karakas, dateStr) {
  const dasha = getDashaAtDate(natalChart, dateStr);
  if (!dasha || !dasha.md) {
    return {
      active: false,
      mdActive: false,
      adActive: false,
      pdActive: false,
      mdHi: 'उपलब्ध नहीं',
      adHi: 'उपलब्ध नहीं',
      pdHi: 'उपलब्ध नहीं',
      dashaLabel: 'उपलब्ध नहीं',
      reasonHi: 'दशा डेटा उपलब्ध नहीं है।'
    };
  }

  const mdCode = dasha.md.lordCode;
  const adCode = dasha.ad?.lordCode || null;
  const pdCode = dasha.pd?.lordCode || null;
  const mdHi = dasha.md.lordHi || planetHi(mdCode);
  const adHi = dasha.ad?.lordHi || (adCode ? planetHi(adCode) : '—');
  const pdHi = dasha.pd?.lordHi || (pdCode ? planetHi(pdCode) : '—');

  const keyPlanets = new Set([L1, Lb, ...(karakas || [])]);

  // Phaladeepika Ch. 16 & Guruji (d14LldpPlxc): special marriage Dasha candidates for H7
  let marriageSpecialSet = new Set();
  if (bhavaNum === 7) {
    const natalL7 = natalChart.planets?.[Lb];
    const d9L7Sign = natalChart.vargas?.D9?.planets?.[Lb]?.signNum || natalL7?.signNum;
    const marriageCandidates = [
      natalL7 ? SIGN_LORDS[natalL7.signNum] : null,
      d9L7Sign ? SIGN_LORDS[d9L7Sign] : null,
      'Ve',
      'Mo'
    ].filter(Boolean);
    marriageSpecialSet = new Set(marriageCandidates);
    for (const c of marriageCandidates) keyPlanets.add(c);
  }

  const reasons = [];

  const checkLord = (code, label) => {
    if (!code) return false;
    let matched = false;
    if (code === Lb) {
      reasons.push(`${label} स्वामी ${planetHi(code)} स्वयं ${bhavaNum}वें भाव का अधिपति है`);
      matched = true;
    } else if (code === L1) {
      reasons.push(`${label} स्वामी ${planetHi(code)} लग्नेश है`);
      matched = true;
    } else if (karakas?.includes(code)) {
      reasons.push(`${label} स्वामी ${planetHi(code)} भाव का कारक है`);
      matched = true;
    } else if (bhavaNum === 7 && marriageSpecialSet.has(code)) {
      reasons.push(`${label} स्वामी ${planetHi(code)} विवाह विशेष दशा कारक (फलदीपिका 16 — सप्तमेश राशि/नवांश अधिपति/शुक्र/चन्द्र) है`);
      matched = true;
    } else {
      const pNatal = natalChart.planets?.[code];
      if (pNatal && pNatal.houseNumber === bhavaNum) {
        reasons.push(`${label} स्वामी ${planetHi(code)} जन्म कुंडली में ${bhavaNum}वें भाव में स्थित है`);
        matched = true;
      } else if (pNatal && castsAspectOnSign(pNatal, bhavaSign)) {
        reasons.push(`${label} स्वामी ${planetHi(code)} जन्म कुंडली में ${bhavaNum}वें भाव को देख रहा है`);
        matched = true;
      }
    }
    return matched;
  };

  const mdActive = checkLord(mdCode, 'महादशा');
  const adActive = checkLord(adCode, 'अंतर्दशा');
  const pdActive = checkLord(pdCode, 'प्रत्यंतर्दशा');

  const active =
    reasons.length > 0 ||
    keyPlanets.has(mdCode) ||
    (adCode ? keyPlanets.has(adCode) : false) ||
    (pdCode ? keyPlanets.has(pdCode) : false);

  const dashaLabel = pdHi !== '—' ? `${mdHi}-${adHi}-${pdHi}` : `${mdHi}-${adHi}`;

  return {
    active,
    mdActive,
    adActive,
    pdActive,
    mdCode,
    adCode,
    pdCode,
    mdHi,
    adHi,
    pdHi,
    dashaLabel,
    reasonHi: active
      ? reasons.join('; ')
      : `${dashaLabel} दशा का सीधा संबंध ${bhavaNum}वें भाव के स्वामी, स्थित/दृष्ट ग्रह, लग्नेश या कारक से नहीं है।`
  };
}

/**
 * Evaluate the Classical Bhava Siddhi Rules (Phaladeepika 16.31–35 & Guruji's system)
 * for a given natalChart, transitChart, and target bhavaNum (1..12).
 *
 * MANDATORY: Gochar (Transit) is required for activation.
 * If activeCount === 0, statusHi & gradeHi MUST be 'निष्क्रिय (गोचर प्रतीक्षित)' and score === 0.
 */
function evaluateBhavaSiddhiAtDate(natalChart, transitChart, bhavaNum = 1, opts = {}) {
  if (!natalChart?.lagna?.signNum || !natalChart?.planets || !transitChart?.planets) {
    throw new Error('भाव सिद्धि गणना के लिए पूर्ण जन्म कुंडली और गोचर कुंडली आवश्यक हैं।');
  }

  const bhava = Math.max(1, Math.min(12, Number(bhavaNum) || 1));
  const lagnaSign = natalChart.lagna.signNum;
  const bhavaSign = ((lagnaSign - 1 + bhava - 1) % 12) + 1;

  const L1 = SIGN_LORDS[lagnaSign];
  const Lb = SIGN_LORDS[bhavaSign];
  const karakas = Array.isArray(opts.karakas) && opts.karakas.length
    ? opts.karakas
    : (HOUSE_DEFAULT_KARAKAS[bhava] || ['Ju']);
  const K = karakas[0];
  const moSign = natalChart.planets.Mo?.signNum || lagnaSign;
  const MoLord = SIGN_LORDS[moSign];
  const moBhavaSign = ((moSign - 1 + bhava - 1) % 12) + 1;
  const MoLb = SIGN_LORDS[moBhavaSign];

  const natalL1 = natalChart.planets[L1];
  const natalLb = natalChart.planets[Lb];
  const natalMoLord = natalChart.planets[MoLord];
  const natalMoLb = natalChart.planets[MoLb];
  const d9Planets = natalChart.vargas?.D9?.planets || {};
  const d9L1Sign = d9Planets[L1]?.signNum || natalL1?.signNum;
  const d9LbSign = d9Planets[Lb]?.signNum || natalLb?.signNum;
  const d9MoLbSign = d9Planets[MoLb]?.signNum || natalMoLb?.signNum;

  const trL1 = transitChart.planets[L1];
  const trLb = transitChart.planets[Lb];
  const trJu = transitChart.planets.Ju;
  const trK = transitChart.planets[K];
  const trMoLord = transitChart.planets[MoLord];
  const trMoLb = transitChart.planets[MoLb];

  const natalL1Lon = getPlanetLon(natalL1);
  const natalLbLon = getPlanetLon(natalLb);
  const natalMoLbLon = getPlanetLon(natalMoLb);
  const trL1Lon = getPlanetLon(trL1);
  const trLbLon = getPlanetLon(trLb);
  const trJuLon = getPlanetLon(trJu);
  const trMoLordLon = getPlanetLon(trMoLord);

  const activeRules = [];
  let exactDegreeHit = false;
  let chandraLagnaActive = false;

  // Rule 1: Transit L1 in trine (1/5/9) to natal Lb Rashi OR natal Lb D9 Rashi, OR transit L1 in target bhavaNum
  if (trL1 && natalLb) {
    const rashiTrine = isTrine(trL1.signNum, natalLb.signNum);
    const d9Trine = d9LbSign ? isTrine(trL1.signNum, d9LbSign) : false;
    const inTargetBhava = trL1.signNum === bhavaSign;
    if (rashiTrine || d9Trine || inTargetBhava) {
      const reasons = [];
      if (rashiTrine) reasons.push(`जन्म ${bhava}वें भावेश (${planetHi(Lb)}) की राशि ${rashiHi(natalLb.signNum)} से त्रिकोण में`);
      if (d9Trine) reasons.push(`नवांश ${bhava}वें भावेश (${planetHi(Lb)}) की राशि ${rashiHi(d9LbSign)} से त्रिकोण में`);
      if (inTargetBhava) reasons.push(`सीधे लक्ष्य भाव ${bhava} (${rashiHi(bhavaSign)}) में गोचर`);

      const degHit = isTrineWithDegreeOrb(trL1Lon, natalLbLon, 5);
      if (degHit) exactDegreeHit = true;
      const degNote = degHit
        ? ` (लग्नेश ${formatDeg(trL1)} ↔ भावेश ${formatDeg(natalLb)} — अंश सिद्धि ±5° सक्रिय!)`
        : '';

      activeRules.push({
        id: 'rule_1_l1_to_lb',
        titleHi: `लग्नेश (${planetHi(L1)}) का ${bhava}वें भावेश/भाव से त्रिकोण योग`,
        detailHi: `गोचर लग्नेश ${planetHi(L1)} (${rashiHi(trL1.signNum)} ${formatDeg(trL1)}) ${reasons.join(' तथा ')} स्थित है${degNote}।`,
        exactDegreeHit: degHit
      });
    }
  }

  // Rule 2: Transit Lb in trine (1/5/9) to natal L1 Rashi OR natal L1 D9 Rashi, OR transit Lb in H1 (Lagna)
  if (trLb && natalL1) {
    const rashiTrine = isTrine(trLb.signNum, natalL1.signNum);
    const d9Trine = d9L1Sign ? isTrine(trLb.signNum, d9L1Sign) : false;
    const inLagna = trLb.signNum === lagnaSign;
    if (rashiTrine || d9Trine || inLagna) {
      const reasons = [];
      if (rashiTrine) reasons.push(`जन्म लग्नेश (${planetHi(L1)}) की राशि ${rashiHi(natalL1.signNum)} से त्रिकोण में`);
      if (d9Trine) reasons.push(`नवांश लग्नेश (${planetHi(L1)}) की राशि ${rashiHi(d9L1Sign)} से त्रिकोण में`);
      if (inLagna) reasons.push(`सीधे लग्न (${rashiHi(lagnaSign)}) में गोचर`);

      const degHit = isTrineWithDegreeOrb(trLbLon, natalL1Lon, 5);
      if (degHit) exactDegreeHit = true;
      const degNote = degHit
        ? ` (भावेश ${formatDeg(trLb)} ↔ लग्नेश ${formatDeg(natalL1)} — अंश सिद्धि ±5° सक्रिय!)`
        : '';

      activeRules.push({
        id: 'rule_2_lb_to_l1',
        titleHi: `${bhava}वें भावेश (${planetHi(Lb)}) का लग्नेश/लग्न से त्रिकोण योग`,
        detailHi: `गोचर भावेश ${planetHi(Lb)} (${rashiHi(trLb.signNum)} ${formatDeg(trLb)}) ${reasons.join(' तथा ')} स्थित है${degNote}।`,
        exactDegreeHit: degHit
      });
    }
  }

  // Rule 3: Transit L1 conjunct or in mutual aspect with transit Lb (Phaladeepika 16.35)
  // Note: Requires two distinct planets (L1 !== Lb) forming a live transit conjunction/aspect.
  if (trL1 && trLb && L1 !== Lb && hasMutualAspectOrConj(trL1, trLb)) {
    const sameSign = trL1.signNum === trLb.signNum;
    const detailHi = `गोचर लग्नेश ${planetHi(L1)} (${rashiHi(trL1.signNum)} ${formatDeg(trL1)}) और भावेश ${planetHi(Lb)} (${rashiHi(trLb.signNum)} ${formatDeg(trLb)}) के बीच ${sameSign ? 'युति' : 'दृष्टि संबंध'} बन रहा है (फलदीपिका 16.35)।`;
    activeRules.push({
      id: 'rule_3_l1_lb_yoga',
      titleHi: 'गोचर लग्नेश–भावेश युति/दृष्टि योग (फलदीपिका 16.35)',
      detailHi
    });
  }

  // Rule 4: Transit Ju in trine (1/5/9) to natal Lb Rashi OR natal Lb D9 Rashi, OR Guru in target Bhava / Lagna
  if (trJu && natalLb) {
    const rashiTrine = isTrine(trJu.signNum, natalLb.signNum);
    const d9Trine = d9LbSign ? isTrine(trJu.signNum, d9LbSign) : false;
    const inTargetBhava = trJu.signNum === bhavaSign;
    const inLagna = trJu.signNum === lagnaSign;
    if (rashiTrine || d9Trine || inTargetBhava || inLagna) {
      const reasons = [];
      if (rashiTrine) reasons.push(`जन्म भावेश ${planetHi(Lb)} (${rashiHi(natalLb.signNum)}) से त्रिकोण में`);
      if (d9Trine) reasons.push(`नवांश भावेश ${planetHi(Lb)} (${rashiHi(d9LbSign)}) से त्रिकोण में`);
      if (inTargetBhava) reasons.push(`सीधे ${bhava}वें भाव (${rashiHi(bhavaSign)}) में गोचर`);
      if (inLagna) reasons.push(`सीधे लग्न (${rashiHi(lagnaSign)}) में गोचर`);

      const degHit = isTrineWithDegreeOrb(trJuLon, natalLbLon, 5);
      if (degHit) exactDegreeHit = true;
      const degNote = degHit
        ? ` (गुरु ${formatDeg(trJu)} ↔ भावेश ${formatDeg(natalLb)} — अंश सिद्धि ±5° सक्रिय!)`
        : '';

      activeRules.push({
        id: 'rule_4_guru_trine',
        titleHi: 'गुरु का भावेश/भाव/लग्न गोचर (गुरुजी मुख्य नियम / फलदीपिका 16.32)',
        detailHi: `गोचर गुरु (${rashiHi(trJu.signNum)} ${formatDeg(trJu)}) ${reasons.join(' एवं ')} होकर भाव सिद्धि को बल दे रहा है${degNote}।`,
        exactDegreeHit: degHit
      });
    }
  }

  // Rule 5: Transit K conjunct or trine to natal L1, Lb, or MoLord
  if (trK && (natalL1 || natalLb || natalMoLord)) {
    const toL1 = natalL1 ? isTrine(trK.signNum, natalL1.signNum) : false;
    const toLb = natalLb ? isTrine(trK.signNum, natalLb.signNum) : false;
    const toMoLord = natalMoLord ? isTrine(trK.signNum, natalMoLord.signNum) : false;
    if (toL1 || toLb || toMoLord) {
      const reasons = [];
      if (toL1) reasons.push(`जन्म लग्नेश ${planetHi(L1)} (${rashiHi(natalL1.signNum)}) से युति/त्रिकोण में`);
      if (toLb) reasons.push(`जन्म भावेश ${planetHi(Lb)} (${rashiHi(natalLb.signNum)}) से युति/त्रिकोण में`);
      if (toMoLord) reasons.push(`चन्द्र राशीश ${planetHi(MoLord)} (${rashiHi(natalMoLord.signNum)}) से युति/त्रिकोण में`);
      activeRules.push({
        id: 'rule_5_karaka_transit',
        titleHi: `भाव कारक (${planetHi(K)}) का लग्नेश/भावेश/राशीश से त्रिकोण गोचर`,
        detailHi: `गोचर कारक ${planetHi(K)} (${rashiHi(trK.signNum)} ${formatDeg(trK)}) ${reasons.join(' तथा ')} स्थित है।`
      });
    }
  }

  // Rule 6 (Dual Lagna + Chandra Lagna — चन्द्रलग्नादपि, Phaladeepika 16.35):
  // Compute same Bhava H from Moon Sign and check if Transit MoLord or Transit Ju forms trine/yoga with MoLb
  if (natalMoLb && (trMoLord || trJu)) {
    const chandraReasons = [];

    if (trMoLord) {
      const moLordRashiTrine = isTrine(trMoLord.signNum, natalMoLb.signNum);
      const moLordD9Trine = d9MoLbSign ? isTrine(trMoLord.signNum, d9MoLbSign) : false;
      const moLordYoga = trMoLb && MoLord !== MoLb ? hasMutualAspectOrConj(trMoLord, trMoLb) : false;
      if (moLordRashiTrine || moLordD9Trine || moLordYoga) {
        const sub = [];
        if (moLordRashiTrine) sub.push(`जन्म चन्द्र-भावेश (${rashiHi(natalMoLb.signNum)}) से त्रिकोण में`);
        if (moLordD9Trine) sub.push(`नवांश चन्द्र-भावेश (${rashiHi(d9MoLbSign)}) से त्रिकोण में`);
        if (moLordYoga) sub.push(`गोचर चन्द्र-भावेश ${planetHi(MoLb)} से युति/दृष्टि योग में`);
        const degHit = isTrineWithDegreeOrb(trMoLordLon, natalMoLbLon, 5);
        if (degHit) exactDegreeHit = true;
        chandraReasons.push(`गोचर चन्द्र राशीश ${planetHi(MoLord)} (${rashiHi(trMoLord.signNum)} ${formatDeg(trMoLord)}) ${sub.join(' व ')}${degHit ? ' (अंश सिद्धि ±5°)' : ''}`);
      }
    }

    if (trJu) {
      const juRashiTrine = isTrine(trJu.signNum, natalMoLb.signNum);
      const juD9Trine = d9MoLbSign ? isTrine(trJu.signNum, d9MoLbSign) : false;
      const juYoga = trMoLb ? hasMutualAspectOrConj(trJu, trMoLb) : false;
      if (juRashiTrine || juD9Trine || juYoga) {
        const sub = [];
        if (juRashiTrine) sub.push(`जन्म चन्द्र-भावेश (${rashiHi(natalMoLb.signNum)}) से त्रिकोण में`);
        if (juD9Trine) sub.push(`नवांश चन्द्र-भावेश (${rashiHi(d9MoLbSign)}) से त्रिकोण में`);
        if (juYoga) sub.push(`गोचर चन्द्र-भावेश ${planetHi(MoLb)} से युति/दृष्टि योग में`);
        const degHit = isTrineWithDegreeOrb(trJuLon, natalMoLbLon, 5);
        if (degHit) exactDegreeHit = true;
        chandraReasons.push(`गोचर गुरु (${rashiHi(trJu.signNum)} ${formatDeg(trJu)}) ${sub.join(' व ')}${degHit ? ' (अंश सिद्धि ±5°)' : ''}`);
      }
    }

    if (chandraReasons.length > 0) {
      chandraLagnaActive = true;
      activeRules.push({
        id: 'rule_chandra_lagna',
        titleHi: `चन्द्र लग्न से ${bhava}वें भाव सिद्धि (चन्द्रलग्नादपि — फलदीपिका 16.35)`,
        detailHi: `चन्द्र राशि (${rashiHi(moSign)}) से ${bhava}वें भाव (${rashiHi(moBhavaSign)}) के स्वामी ${planetHi(MoLb)} के साथ ${chandraReasons.join(' तथा ')} स्थित है।`,
        chandraLagnaActive: true
      });
    }
  }

  const activeCount = activeRules.length;
  const transitActive = activeCount > 0;
  const coreGocharActive = activeRules.some((r) => CORE_GOCHAR_RULE_IDS.has(r.id));
  const dateStr = opts.date || transitChart.meta?.birthDate || new Date().toISOString().slice(0, 10);
  const dashaSupport = evaluateDashaSupport(natalChart, bhava, bhavaSign, L1, Lb, karakas, dateStr);

  // MANDATORY Gochar rule: Without active Transit (activeCount === 0), Siddhi NEVER activates from Dasha alone.
  const score = transitActive
    ? Math.min(
        100,
        activeCount * 14 +
          (dashaSupport.active ? 25 : 0) +
          (exactDegreeHit ? 10 : 0) +
          (chandraLagnaActive ? 5 : 0)
      )
    : 0;

  let statusHi = 'निष्क्रिय (गोचर प्रतीक्षित)';
  if (transitActive) {
    if (score >= 80 || (activeCount >= 4 && dashaSupport.active)) {
      statusHi = 'उत्तम सिद्धि';
    } else if (score >= 60 || activeCount >= 3) {
      statusHi = 'मध्यम सिद्धि';
    } else if (score >= 40 || activeCount >= 2 || (activeCount >= 1 && dashaSupport.active)) {
      statusHi = 'सामान्य सिद्धि';
    } else {
      statusHi = 'प्रारंभिक गोचर संकेत';
    }
  }
  const gradeHi = statusHi;
  const siddhiActive = transitActive;

  // Rich Proof Metadata (proofSummaryHi & detailHi) separating (क) दशा and (ख) गोचर
  const natalL1Str = natalL1
    ? `${planetHi(L1)} (${rashiHi(natalL1.signNum)} ${formatDeg(natalL1)}, नवांश ${rashiHi(d9L1Sign)})`
    : planetHi(L1);
  const natalLbStr = natalLb
    ? `${planetHi(Lb)} (${rashiHi(natalLb.signNum)} ${formatDeg(natalLb)}, नवांश ${rashiHi(d9LbSign)})`
    : planetHi(Lb);

  const transitParts = [];
  if (trL1) transitParts.push(`लग्नेश ${planetHi(L1)}: ${rashiHi(trL1.signNum)} ${formatDeg(trL1)}`);
  if (trLb && Lb !== L1) transitParts.push(`भावेश ${planetHi(Lb)}: ${rashiHi(trLb.signNum)} ${formatDeg(trLb)}`);
  if (trJu && L1 !== 'Ju' && Lb !== 'Ju') transitParts.push(`गुरु: ${rashiHi(trJu.signNum)} ${formatDeg(trJu)}`);
  if (trK && ![L1, Lb, 'Ju'].includes(K)) transitParts.push(`कारक ${planetHi(K)}: ${rashiHi(trK.signNum)} ${formatDeg(trK)}`);
  if (chandraLagnaActive && trMoLord && ![L1, Lb, 'Ju', K].includes(MoLord)) {
    transitParts.push(`चन्द्रेश ${planetHi(MoLord)}: ${rashiHi(trMoLord.signNum)} ${formatDeg(trMoLord)}`);
  }

  const dashaLabel = dashaSupport.dashaLabel || (
    dashaSupport.pdHi && dashaSupport.pdHi !== '—' && dashaSupport.pdHi !== 'उपलब्ध नहीं'
      ? `${dashaSupport.mdHi}-${dashaSupport.adHi}-${dashaSupport.pdHi}`
      : `${dashaSupport.mdHi}-${dashaSupport.adHi}`
  );

  const dashaSummaryPart = `(क) दशा क्या कह रही है (MD/AD/PD — ${dateStr}): ${dashaLabel} [${dashaSupport.active ? 'सहायक' : 'असहायक'}] — ${dashaSupport.reasonHi}`;
  const gocharSummaryPart = transitActive
    ? `(ख) गोचर (गुरु, लग्नेश, भावेश, कारक) सटीक समय: ${transitParts.join(', ')} (${activeCount} नियम सक्रिय${exactDegreeHit ? ', अंश सिद्धि ±5° सक्रिय' : ''}${chandraLagnaActive ? ', चन्द्र लग्न सक्रिय' : ''})`
    : `(ख) गोचर (गुरु, लग्नेश, भावेश, कारक) सटीक समय: ${transitParts.join(', ')} — कोई गोचर नियम सक्रिय नहीं; केवल दशा से सिद्धि सक्रिय नहीं होती (निष्क्रिय — गोचर प्रतीक्षित)`;

  const proofSummaryHi =
    `जन्म प्रमाण: लग्नेश ${natalL1Str} | ${bhava}वें भावेश ${natalLbStr}। ` +
    `${dashaSummaryPart} | ${gocharSummaryPart}।`;

  const gocharDetailLines = transitActive
    ? activeRules.map((r) => `• ${r.detailHi}`).join('\n')
    : '• वर्तमान में गुरु, लग्नेश, भावेश या कारक का कोई भी कोर गोचर नियम सक्रिय नहीं है। गुरुजी के सिद्धांत के अनुसार केवल दशा से भाव सिद्धि काल सक्रिय नहीं होता (निष्क्रिय — गोचर प्रतीक्षित)।';

  const detailHi =
    `स्थिति: ${statusHi} (${score}/100)\n` +
    `(क) दशा क्या कह रही है (MD/AD/PD): ${dashaLabel} (${dashaSupport.active ? 'सहायक' : 'असहायक'}) — ${dashaSupport.reasonHi}\n` +
    `(ख) गोचर (गुरु, लग्नेश, भावेश, कारक) कब सटीक समय दे रहा है:\n${gocharDetailLines}`;

  return {
    score,
    activeCount,
    transitActive,
    coreGocharActive,
    siddhiActive,
    statusHi,
    gradeHi,
    exactDegreeHit,
    chandraLagnaActive,
    activeRules,
    dashaSupport,
    proofSummaryHi,
    detailHi,
    meta: {
      bhavaNum: bhava,
      bhavaSign,
      lagnaLord: L1,
      bhavaLord: Lb,
      primaryKaraka: K,
      moonLord: MoLord,
      moonBhavaSign: moBhavaSign,
      moonBhavaLord: MoLb
    }
  };
}

function addDaysIso(isoDate, days) {
  const ms = Date.parse(`${String(isoDate).slice(0, 10)}T12:00:00Z`) + days * 86400000;
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Helper to compute transit planets for a specific date using Swiss Ephemeris.
 */
async function calculateTransitPlanets(dateStr, natalChart, opts = {}) {
  const meta = natalChart?.meta || {};
  return calculateChart({
    birthDate: String(dateStr).slice(0, 10),
    birthTime: opts.time || '12:00:00',
    timezone: opts.timezone || meta.timezone || 'Asia/Kolkata',
    latitude: Number.isFinite(Number(opts.latitude)) ? Number(opts.latitude) : (meta.latitude ?? 24.6467),
    longitude: Number.isFinite(Number(opts.longitude)) ? Number(opts.longitude) : (meta.longitude ?? 77.3114),
    ayanamsaCode: opts.ayanamsaCode || meta.ayanamsaCode || 'true_citra',
    nodeMode: opts.nodeMode || meta.nodeMode || 'true',
    zodiacMode: opts.zodiacMode || meta.zodiacMode || 'sidereal',
    houseSystem: opts.houseSystem || meta.houseSystem || 'whole_sign'
  });
}

/**
 * Scan forward `monthsAhead` (default 36) in 15-day steps using Swiss Ephemeris,
 * evaluate all rules + Vimshottari MD/AD/PD, and merge consecutive qualifying dates
 * (MANDATORY: activeCount >= 1 AND at least 1 core Gochar rule active, plus either activeCount >= 2 or score >= 45 or dashaSupport.active)
 * into top 5 strongest upcoming windows sorted by combined Gochar + Dasha strength:
 * (transitActive && dashaActive) highest, then transitActive with strong score.
 */
async function findUpcomingBhavaSiddhiWindows(natalChart, opts = {}) {
  if (!natalChart?.lagna?.signNum || !natalChart?.planets) {
    throw new Error('आगामी भाव सिद्धि काल खोजने के लिए पूर्ण जन्म कुंडली आवश्यक है।');
  }

  const target = opts.bhavaNum
    ? resolveBhavaFromTopicOrQuestion(opts.bhavaNum)
    : resolveBhavaFromTopicOrQuestion(opts.question || opts.topic || 1);

  const bhavaNum = target.bhavaNum;
  const karakas = Array.isArray(opts.karakas) && opts.karakas.length ? opts.karakas : target.karakas;
  const monthsAhead = Math.max(1, Math.min(120, Number(opts.monthsAhead) || 36));
  const stepDays = Math.max(5, Math.min(30, Number(opts.stepDays) || 15));
  const startDate = String(opts.startDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const totalDays = Math.round(monthsAhead * 30.4375);

  const samples = [];
  for (let offset = 0; offset <= totalDays; offset += stepDays) {
    const dateIso = addDaysIso(startDate, offset);
    const transitChart = await calculateTransitPlanets(dateIso, natalChart, opts);
    const ev = evaluateBhavaSiddhiAtDate(natalChart, transitChart, bhavaNum, {
      karakas,
      date: dateIso
    });
    samples.push({ dateIso, ev });
  }

  // Merge consecutive qualifying dates where MANDATORY Gochar is active
  const windows = [];
  let current = null;

  const formatDashaHi = (ds) => (
    ds.pdHi && ds.pdHi !== '—' && ds.pdHi !== 'उपलब्ध नहीं'
      ? `${ds.mdHi}-${ds.adHi}-${ds.pdHi}`
      : `${ds.mdHi}-${ds.adHi}`
  );

  for (const sample of samples) {
    const { dateIso, ev } = sample;
    // MANDATORY: At least 1 core Gochar rule must be active (Dasha alone NEVER qualifies)
    const qualifies = ev.activeCount >= 1 &&
      ev.coreGocharActive &&
      (ev.activeCount >= 2 || ev.score >= 45 || ev.dashaSupport.active);

    if (qualifies) {
      if (!current) {
        current = {
          startIso: dateIso,
          endIso: dateIso,
          peakIso: dateIso,
          maxScore: ev.score,
          maxActiveCount: ev.activeCount,
          statusHi: ev.statusHi,
          gradeHi: ev.gradeHi,
          ruleTitlesSet: new Set(ev.activeRules.map((r) => r.titleHi)),
          dashaHi: formatDashaHi(ev.dashaSupport),
          transitActive: ev.transitActive,
          dashaActive: ev.dashaSupport.active,
          exactDegreeHit: ev.exactDegreeHit,
          chandraLagnaActive: ev.chandraLagnaActive,
          proofSummaryHi: ev.proofSummaryHi,
          detailHi: ev.detailHi
        };
      } else {
        current.endIso = dateIso;
        for (const r of ev.activeRules) current.ruleTitlesSet.add(r.titleHi);
        if (ev.exactDegreeHit) current.exactDegreeHit = true;
        if (ev.chandraLagnaActive) current.chandraLagnaActive = true;
        if (ev.dashaSupport.active) current.dashaActive = true;
        if (ev.score > current.maxScore || (ev.score === current.maxScore && ev.activeCount > current.maxActiveCount)) {
          current.peakIso = dateIso;
          current.maxScore = ev.score;
          current.maxActiveCount = ev.activeCount;
          current.statusHi = ev.statusHi;
          current.gradeHi = ev.gradeHi;
          current.dashaHi = formatDashaHi(ev.dashaSupport);
          current.proofSummaryHi = ev.proofSummaryHi;
          current.detailHi = ev.detailHi;
        }
      }
    } else if (current) {
      windows.push(current);
      current = null;
    }
  }
  if (current) windows.push(current);

  const formatted = windows.map((w) => {
    const activeRulesHi = Array.from(w.ruleTitlesSet);
    const dashaNote = w.dashaActive ? `${w.dashaHi} (सहायक दशा)` : `${w.dashaHi} (केवल गोचर सक्रिय)`;
    const combinedActive = Boolean(w.transitActive && w.dashaActive);
    return {
      startIso: w.startIso,
      endIso: w.endIso,
      peakIso: w.peakIso,
      maxScore: w.maxScore,
      maxActiveCount: w.maxActiveCount,
      statusHi: w.statusHi,
      gradeHi: w.gradeHi,
      activeRulesHi,
      dashaHi: w.dashaHi,
      transitActive: w.transitActive,
      dashaActive: w.dashaActive,
      combinedActive,
      exactDegreeHit: w.exactDegreeHit,
      chandraLagnaActive: w.chandraLagnaActive,
      proofSummaryHi: w.proofSummaryHi,
      detailHi: w.detailHi,
      summaryHi: `${w.startIso} से ${w.endIso} (चरम: ${w.peakIso}) — ${w.gradeHi} (${w.maxScore}/100), दशा: ${dashaNote}, सक्रिय गोचर नियम: ${activeRulesHi.length}`
    };
  });

  // Sort by combined Gochar + Dasha strength: (transitActive && dashaActive) highest, then transitActive with strong score
  formatted.sort((a, b) =>
    (Number(b.transitActive && b.dashaActive) - Number(a.transitActive && a.dashaActive)) ||
    (Number(b.transitActive) - Number(a.transitActive)) ||
    (b.maxScore - a.maxScore) ||
    (b.maxActiveCount - a.maxActiveCount) ||
    a.startIso.localeCompare(b.startIso)
  );
  return formatted.slice(0, 5);
}

module.exports = {
  resolveBhavaFromTopicOrQuestion,
  isTrine,
  isTrineWithDegreeOrb,
  hasMutualAspectOrConj,
  castsAspectOnSign,
  evaluateDashaSupport,
  evaluateBhavaSiddhiAtDate,
  calculateTransitPlanets,
  findUpcomingBhavaSiddhiWindows
};

  };
  _factories["./faladesh-strength-varga-active"] = function (require, module, exports) {
'use strict';

/**
 * SHREEJI JYOTISH KENDRA — Faladesh Strength, Varga Confirmation & Active-Now Engine (N9 / N10 / N4)
 * CommonJS module, zero external dependencies.
 *
 * Exports:
 *   - evaluatePlanetaryStrength(chart)                              [N9]
 *   - evaluateD1VargaConfirmation(chart, topic)                     [N10]
 *   - evaluateWhatIsActiveNow(chart, activeDasha, gocharData, verifiedRules) [N4]
 *   - Constants & helper utilities
 *
 * Strict Integrity Guardrails:
 *   1. Real Shadbala is read from chart.shadbala when present; otherwise explicitly 'Unavailable' (never fabricated).
 *   2. Varga charts are read from chart.vargas / chart.d9 / chart.d10 / etc.; otherwise explicitly 'Unavailable'.
 *   3. D1-Varga divergence is surfaced transparently; Varga confirms/refines D1 and NEVER overrides D1.
 *   4. N4 returns AT MOST 5-7 strongly supported signals (fewer if fewer qualify), never forces weak rules,
 *      and NEVER outputs fabricated confidence percentages.
 */

const PLANET_ORDER = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

const PLANET_NAMES = {
  Su: { en: 'Sun', hi: 'सूर्य' },
  Mo: { en: 'Moon', hi: 'चन्द्र' },
  Ma: { en: 'Mars', hi: 'मंगल' },
  Me: { en: 'Mercury', hi: 'बुध' },
  Ju: { en: 'Jupiter', hi: 'गुरु' },
  Ve: { en: 'Venus', hi: 'शुक्र' },
  Sa: { en: 'Saturn', hi: 'शनि' },
  Ra: { en: 'Rahu', hi: 'राहु' },
  Ke: { en: 'Ketu', hi: 'केतु' }
};

const RASHI_NAMES = {
  1: { code: 'Ar', en: 'Aries', hi: 'मेष' },
  2: { code: 'Ta', en: 'Taurus', hi: 'वृषभ' },
  3: { code: 'Ge', en: 'Gemini', hi: 'मिथुन' },
  4: { code: 'Ca', en: 'Cancer', hi: 'कर्क' },
  5: { code: 'Le', en: 'Leo', hi: 'सिंह' },
  6: { code: 'Vi', en: 'Virgo', hi: 'कन्या' },
  7: { code: 'Li', en: 'Libra', hi: 'तुला' },
  8: { code: 'Sc', en: 'Scorpio', hi: 'वृश्चिक' },
  9: { code: 'Sg', en: 'Sagittarius', hi: 'धनु' },
  10: { code: 'Cp', en: 'Capricorn', hi: 'मकर' },
  11: { code: 'Aq', en: 'Aquarius', hi: 'कुंभ' },
  12: { code: 'Pi', en: 'Pisces', hi: 'मीन' }
};

const SIGN_LORDS = {
  1: 'Ma', 2: 'Ve', 3: 'Me', 4: 'Mo', 5: 'Su', 6: 'Me',
  7: 'Ve', 8: 'Ma', 9: 'Ju', 10: 'Sa', 11: 'Sa', 12: 'Ju'
};

const EXALTATION_SIGN = {
  Su: 1, Mo: 2, Ma: 10, Me: 6, Ju: 4, Ve: 12, Sa: 7, Ra: 2, Ke: 8
};

const DEBILITATION_SIGN = {
  Su: 7, Mo: 8, Ma: 4, Me: 12, Ju: 10, Ve: 6, Sa: 1, Ra: 8, Ke: 2
};

const OWN_SIGNS = {
  Su: [5],
  Mo: [4],
  Ma: [1, 8],
  Me: [3, 6],
  Ju: [9, 12],
  Ve: [2, 7],
  Sa: [10, 11],
  Ra: [11],
  Ke: [8]
};

const MOOLTRIKONA_SIGN = {
  Su: { sign: 5, minDeg: 0, maxDeg: 20 },
  Mo: { sign: 2, minDeg: 3, maxDeg: 30 },
  Ma: { sign: 1, minDeg: 0, maxDeg: 12 },
  Me: { sign: 6, minDeg: 15, maxDeg: 20 },
  Ju: { sign: 9, minDeg: 0, maxDeg: 10 },
  Ve: { sign: 7, minDeg: 0, maxDeg: 15 },
  Sa: { sign: 11, minDeg: 0, maxDeg: 20 }
};

// Classical BPHS Naisargika Maitri (Natural Friendship)
const NATURAL_FRIENDS = {
  Su: ['Mo', 'Ma', 'Ju'],
  Mo: ['Su', 'Me'],
  Ma: ['Su', 'Mo', 'Ju'],
  Me: ['Su', 'Ve'],
  Ju: ['Su', 'Mo', 'Ma'],
  Ve: ['Me', 'Sa'],
  Sa: ['Me', 'Ve'],
  Ra: ['Ve', 'Sa', 'Me'],
  Ke: ['Ma', 'Ju', 'Ve']
};

const NATURAL_ENEMIES = {
  Su: ['Ve', 'Sa'],
  Mo: [],
  Ma: ['Me'],
  Me: ['Mo'],
  Ju: ['Me', 'Ve'],
  Ve: ['Su', 'Mo'],
  Sa: ['Su', 'Mo', 'Ma'],
  Ra: ['Su', 'Mo', 'Ma'],
  Ke: ['Su', 'Mo']
};

// Classical Digbala (Directional Strength) house per planet
const DIGBALA_HOUSE = {
  Su: 10,
  Ma: 10,
  Mo: 4,
  Ve: 4,
  Me: 1,
  Ju: 1,
  Sa: 7
};

// Surya Siddhanta / BPHS Combustion orbs (degrees from Sun)
const COMBUSTION_ORB = {
  Mo: { direct: 12, retro: 12 },
  Ma: { direct: 17, retro: 17 },
  Me: { direct: 14, retro: 12 },
  Ju: { direct: 11, retro: 11 },
  Ve: { direct: 10, retro: 8 },
  Sa: { direct: 15, retro: 15 }
};

// Parashari Graha Drishti offsets (house distance inclusive, 1-indexed)
const PLANET_ASPECT_OFFSETS = {
  Su: [7],
  Mo: [7],
  Ma: [4, 7, 8],
  Me: [7],
  Ju: [5, 7, 9],
  Ve: [7],
  Sa: [3, 7, 10],
  Ra: [5, 7, 9],
  Ke: [5, 7, 9]
};

const NATURAL_BENEFICS = new Set(['Ju', 'Ve', 'Mo', 'Me']);
const NATURAL_MALEFICS = new Set(['Sa', 'Ma', 'Su', 'Ra', 'Ke']);

const KENDRA_HOUSES = new Set([1, 4, 7, 10]);
const TRIKONA_HOUSES = new Set([1, 5, 9]);
const UPACHAYA_HOUSES = new Set([3, 6, 10, 11]);
const DUSTHANA_HOUSES = new Set([6, 8, 12]);
const MARAKA_HOUSES = new Set([2, 7]);

// Classical favorable Gochar houses counted from Natal Moon (Chandra Lagna)
const FAVORABLE_GOCHAR_FROM_MOON = {
  Su: new Set([3, 6, 10, 11]),
  Mo: new Set([1, 3, 6, 7, 10, 11]),
  Ma: new Set([3, 6, 11]),
  Me: new Set([2, 4, 6, 8, 10, 11]),
  Ju: new Set([2, 5, 7, 9, 11]),
  Ve: new Set([1, 2, 3, 4, 5, 8, 9, 11, 12]),
  Sa: new Set([3, 6, 11]),
  Ra: new Set([3, 6, 10, 11]),
  Ke: new Set([3, 6, 10, 11])
};

const TOPIC_CONFIG = {
  marriage: {
    key: 'marriage',
    hi: 'विवाह एवं दांपत्य',
    varga: 'D9',
    primaryHouse: 7,
    houses: [7, 2, 11],
    karakas: ['Ve', 'Ju'],
    aliases: ['marriage', 'vivah', 'shaadi', 'spouse', 'kalatra', 'stree_jataka', 'relationship', 'partnership']
  },
  career: {
    key: 'career',
    hi: 'कर्म एवं आजीविका',
    varga: 'D10',
    primaryHouse: 10,
    houses: [10, 6, 2, 11],
    karakas: ['Su', 'Sa', 'Me', 'Ju'],
    aliases: ['career', 'job', 'profession', 'business', 'karmajeeva', 'rajayoga', 'work', 'promotion']
  },
  children: {
    key: 'children',
    hi: 'संतान एवं संतति',
    varga: 'D7',
    primaryHouse: 5,
    houses: [5, 9, 11],
    karakas: ['Ju'],
    aliases: ['children', 'child', 'progeny', 'santan', 'santana', 'baby']
  },
  wealth: {
    key: 'wealth',
    hi: 'धन एवं आर्थिक स्थिति',
    varga: 'D2',
    primaryHouse: 2,
    houses: [2, 11, 5, 9],
    karakas: ['Ju', 'Ve'],
    aliases: ['wealth', 'finance', 'money', 'dhana', 'income', 'savings']
  },
  health: {
    key: 'health',
    hi: 'स्वास्थ्य एवं आयु',
    varga: 'D1',
    primaryHouse: 1,
    houses: [1, 6, 8, 12],
    karakas: ['Su', 'Mo', 'Sa'],
    aliases: ['health', 'roga', 'longevity', 'ayurdaya', 'medical', 'arista_and_dosha']
  },
  dasha: {
    key: 'dasha',
    hi: 'दशा एवं गोचर प्रभाव',
    varga: 'D1',
    primaryHouse: 1,
    houses: [1, 5, 9, 10],
    karakas: ['Mo', 'Ju', 'Sa'],
    aliases: ['dasha', 'dasha_phala', 'gochar', 'transit', 'timing']
  },
  education: {
    key: 'education',
    hi: 'शिक्षा एवं ज्ञान',
    varga: 'D24',
    primaryHouse: 5,
    houses: [4, 5, 9, 2],
    karakas: ['Me', 'Ju'],
    aliases: ['education', 'study', 'vidya', 'academic', 'learning']
  },
  property: {
    key: 'property',
    hi: 'गृह, वाहन एवं संपत्ति',
    varga: 'D4',
    primaryHouse: 4,
    houses: [4, 11, 2],
    karakas: ['Ma', 'Mo', 'Ve'],
    aliases: ['property', 'home', 'vehicle', 'real_estate', 'sukh']
  },
  spirituality: {
    key: 'spirituality',
    hi: 'धर्म, भाग्य एवं आध्यात्म',
    varga: 'D9',
    primaryHouse: 9,
    houses: [9, 12, 5],
    karakas: ['Ju', 'Ke'],
    aliases: ['spirituality', 'dharma', 'luck', 'fortune', 'philosophy', 'moksha']
  }
};

// ---------------------------------------------------------------------------
// Internal Normalization Helpers
// ---------------------------------------------------------------------------

function normalizePlanetCode(raw) {
  if (!raw) return null;
  const s = String(raw).trim();
  if (!s) return null;
  const map = {
    su: 'Su', sun: 'Su', surya: 'Su', 'सूर्य': 'Su',
    mo: 'Mo', moon: 'Mo', chandra: 'Mo', 'चन्द्र': 'Mo', 'चंद्र': 'Mo',
    ma: 'Ma', mars: 'Ma', mangal: 'Ma', kuja: 'Ma', 'मंगल': 'Ma',
    me: 'Me', mercury: 'Me', budh: 'Me', budha: 'Me', 'बुध': 'Me',
    ju: 'Ju', jupiter: 'Ju', guru: 'Ju', brihaspati: 'Ju', 'गुरु': 'Ju',
    ve: 'Ve', venus: 'Ve', shukra: 'Ve', 'शुक्र': 'Ve',
    sa: 'Sa', saturn: 'Sa', shani: 'Sa', 'शनि': 'Sa',
    ra: 'Ra', rahu: 'Ra', 'राहु': 'Ra',
    ke: 'Ke', ketu: 'Ke', 'केतु': 'Ke'
  };
  return map[s.toLowerCase()] || (PLANET_ORDER.includes(s) ? s : null);
}

function normalizeSignNum(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 1 || n > 12) return null;
  return Math.trunc(n);
}

function getHouseFromSign(baseSign, targetSign) {
  const b = normalizeSignNum(baseSign);
  const t = normalizeSignNum(targetSign);
  if (!b || !t) return null;
  return ((t - b + 12) % 12) + 1;
}

function getSignAtHouse(lagnaSign, houseNum) {
  const l = normalizeSignNum(lagnaSign);
  const h = Number(houseNum);
  if (!l || !Number.isFinite(h) || h < 1 || h > 12) return null;
  return ((l + Math.trunc(h) - 2) % 12) + 1;
}

function getHouseNumberOfPlanet(pObj, lagnaSign) {
  if (!pObj) return null;
  const explicit = Number(pObj.houseNumber || pObj.house);
  if (Number.isFinite(explicit) && explicit >= 1 && explicit <= 12) {
    return Math.trunc(explicit);
  }
  const signNum = normalizeSignNum(pObj.signNum || pObj.sign);
  return getHouseFromSign(lagnaSign, signNum);
}

function getPlanetLongitude(pObj) {
  if (!pObj) return null;
  if (Number.isFinite(Number(pObj.longitudeDeg))) return ((Number(pObj.longitudeDeg) % 360) + 360) % 360;
  if (Number.isFinite(Number(pObj.longitude))) return ((Number(pObj.longitude) % 360) + 360) % 360;
  const signNum = normalizeSignNum(pObj.signNum || pObj.sign);
  const deg = Number(pObj.degInSign ?? pObj.degree);
  if (signNum && Number.isFinite(deg)) {
    return ((signNum - 1) * 30 + deg + 360) % 360;
  }
  return null;
}

function angularDistance(lon1, lon2) {
  if (!Number.isFinite(lon1) || !Number.isFinite(lon2)) return null;
  let diff = Math.abs(lon1 - lon2) % 360;
  if (diff > 180) diff = 360 - diff;
  return Math.round(diff * 100) / 100;
}

function normalizeTopicKey(topic) {
  const raw = String(topic || '').trim().toLowerCase();
  if (!raw) return 'dasha';
  if (TOPIC_CONFIG[raw]) return raw;
  for (const cfg of Object.values(TOPIC_CONFIG)) {
    if (cfg.aliases.includes(raw)) return cfg.key;
  }
  for (const cfg of Object.values(TOPIC_CONFIG)) {
    if (cfg.aliases.some(a => raw.includes(a))) return cfg.key;
  }
  return 'dasha';
}

function getSignRelation(planetCode, signNum, degInSign, lordHouseDiff) {
  const s = normalizeSignNum(signNum);
  if (!s || !PLANET_ORDER.includes(planetCode)) {
    return {
      dignity: 'Unavailable',
      dignity_hi: 'उपलब्ध नहीं',
      is_mooltrikona: false,
      natural_relation: 'Unavailable',
      compound_relation: 'Unavailable'
    };
  }

  let isMooltrikona = false;
  const mt = MOOLTRIKONA_SIGN[planetCode];
  if (mt && mt.sign === s) {
    if (Number.isFinite(degInSign)) {
      isMooltrikona = degInSign >= mt.minDeg && degInSign <= mt.maxDeg;
    } else {
      isMooltrikona = true;
    }
  }

  const signLord = SIGN_LORDS[s];
  let naturalRel = 'neutral';
  if (signLord === planetCode) {
    naturalRel = 'own';
  } else if ((NATURAL_FRIENDS[planetCode] || []).includes(signLord)) {
    naturalRel = 'friendly';
  } else if ((NATURAL_ENEMIES[planetCode] || []).includes(signLord)) {
    naturalRel = 'enemy';
  }

  // Tatkalika Maitri: 2, 3, 4, 10, 11, 12 houses away = temporary friend; else temporary enemy
  let compoundRel = naturalRel;
  if (signLord !== planetCode && Number.isFinite(lordHouseDiff)) {
    const isTempFriend = [2, 3, 4, 10, 11, 12].includes(lordHouseDiff);
    if (naturalRel === 'friendly') compoundRel = isTempFriend ? 'great_friend' : 'neutral';
    else if (naturalRel === 'neutral') compoundRel = isTempFriend ? 'friendly' : 'enemy';
    else if (naturalRel === 'enemy') compoundRel = isTempFriend ? 'neutral' : 'great_enemy';
  }

  let dignity = naturalRel;
  let dignityHi = 'सम राशि';

  if (EXALTATION_SIGN[planetCode] === s) {
    dignity = 'exalted';
    dignityHi = 'उच्च राशि';
  } else if (DEBILITATION_SIGN[planetCode] === s) {
    dignity = 'debilitated';
    dignityHi = 'नीच राशि';
  } else if ((OWN_SIGNS[planetCode] || []).includes(s)) {
    dignity = 'own';
    dignityHi = isMooltrikona ? 'मूलत्रिकोण / स्वराशि' : 'स्वराशि';
  } else if (naturalRel === 'friendly') {
    dignity = 'friendly';
    dignityHi = 'मित्र राशि';
  } else if (naturalRel === 'enemy') {
    dignity = 'enemy';
    dignityHi = 'शत्रु राशि';
  } else {
    dignity = 'neutral';
    dignityHi = 'सम राशि';
  }

  return {
    dignity,
    dignity_hi: dignityHi,
    is_mooltrikona: isMooltrikona,
    natural_relation: naturalRel,
    compound_relation: compoundRel
  };
}

function classifyHouseTags(houseNum) {
  if (!Number.isFinite(houseNum) || houseNum < 1 || houseNum > 12) return [];
  const tags = [];
  if (KENDRA_HOUSES.has(houseNum)) tags.push('kendra');
  if (TRIKONA_HOUSES.has(houseNum)) tags.push('trikona');
  if (UPACHAYA_HOUSES.has(houseNum)) tags.push('upachaya');
  if (DUSTHANA_HOUSES.has(houseNum)) tags.push('dusthana');
  if (MARAKA_HOUSES.has(houseNum)) tags.push('maraka');
  return tags;
}

function readRealShadbala(chart, planetCode) {
  if (!chart || typeof chart !== 'object' || !chart.shadbala || typeof chart.shadbala !== 'object') {
    return { status: 'Unavailable', value: 'Unavailable' };
  }
  const entry = chart.shadbala[planetCode];
  if (entry === null || entry === undefined) {
    return { status: 'Unavailable', value: 'Unavailable' };
  }
  if (typeof entry === 'number' && Number.isFinite(entry)) {
    return {
      status: 'Available',
      total_rupas: Math.round(entry * 100) / 100,
      required_rupas: null,
      ratio: null,
      meets_requirement: null
    };
  }
  if (typeof entry === 'object') {
    const totalRupas = Number(entry.totalRupas ?? entry.total_rupas ?? entry.rupas);
    const totalVirupas = Number(entry.totalVirupas ?? entry.total_virupas ?? entry.virupas);
    const requiredRupas = Number(entry.requiredRupas ?? entry.required_rupas);
    const ratio = Number(entry.ratio);

    const hasNumeric = Number.isFinite(totalRupas) || Number.isFinite(totalVirupas) || Number.isFinite(ratio);
    if (!hasNumeric) {
      return { status: 'Unavailable', value: 'Unavailable' };
    }

    const computedRupas = Number.isFinite(totalRupas)
      ? Math.round(totalRupas * 100) / 100
      : (Number.isFinite(totalVirupas) ? Math.round((totalVirupas / 60) * 100) / 100 : null);
    const computedRatio = Number.isFinite(ratio)
      ? Math.round(ratio * 100) / 100
      : (Number.isFinite(computedRupas) && Number.isFinite(requiredRupas) && requiredRupas > 0
        ? Math.round((computedRupas / requiredRupas) * 100) / 100
        : null);

    return {
      status: 'Available',
      total_rupas: computedRupas,
      total_virupas: Number.isFinite(totalVirupas) ? Math.round(totalVirupas * 10) / 10 : null,
      required_rupas: Number.isFinite(requiredRupas) ? requiredRupas : null,
      ratio: computedRatio,
      meets_requirement: Number.isFinite(computedRatio) ? computedRatio >= 1.0 : null,
      components: {
        sthana: Number.isFinite(Number(entry.sthana)) ? Number(entry.sthana) : null,
        dig: Number.isFinite(Number(entry.dig)) ? Number(entry.dig) : null,
        kala: Number.isFinite(Number(entry.kala)) ? Number(entry.kala) : null,
        cheshta: Number.isFinite(Number(entry.cheshta)) ? Number(entry.cheshta) : null,
        naisargika: Number.isFinite(Number(entry.naisargika)) ? Number(entry.naisargika) : null,
        drik: Number.isFinite(Number(entry.drik)) ? Number(entry.drik) : null
      }
    };
  }
  return { status: 'Unavailable', value: 'Unavailable' };
}

function evaluateCombustion(planetCode, pObj, sunLon, isRetro) {
  if (planetCode === 'Su' || planetCode === 'Ra' || planetCode === 'Ke') {
    return { is_combust: false, orb_deg: null, threshold_deg: null, status: 'Not Applicable' };
  }
  const threshold = COMBUSTION_ORB[planetCode]
    ? (isRetro ? COMBUSTION_ORB[planetCode].retro : COMBUSTION_ORB[planetCode].direct)
    : null;
  const pLon = getPlanetLongitude(pObj);
  const orb = (Number.isFinite(sunLon) && Number.isFinite(pLon)) ? angularDistance(pLon, sunLon) : null;

  if (typeof pObj?.combust === 'boolean') {
    return {
      is_combust: pObj.combust,
      orb_deg: orb,
      threshold_deg: threshold,
      status: pObj.combust ? 'Combust (अस्त)' : 'Not Combust'
    };
  }
  if (Number.isFinite(orb) && Number.isFinite(threshold)) {
    const isCombust = orb <= threshold;
    return {
      is_combust: isCombust,
      orb_deg: orb,
      threshold_deg: threshold,
      status: isCombust ? 'Combust (अस्त)' : 'Not Combust'
    };
  }
  return { is_combust: false, orb_deg: null, threshold_deg: threshold, status: 'Unavailable' };
}

function deriveQualitativeStrength(info) {
  let score = 0;
  const strengthFactors = [];
  const weaknessFactors = [];

  if (info.dignity === 'exalted') {
    score += 3;
    strengthFactors.push('उच्च राशि में स्थित');
  } else if (info.dignity === 'own') {
    score += 2.5;
    strengthFactors.push(info.is_mooltrikona ? 'मूलत्रिकोण/स्वराशि में स्थित' : 'स्वराशि में स्थित');
  } else if (info.dignity === 'friendly') {
    score += 1;
    strengthFactors.push('मित्र राशि में स्थित');
  } else if (info.dignity === 'enemy') {
    score -= 1;
    weaknessFactors.push('शत्रु राशि में स्थित');
  } else if (info.dignity === 'debilitated') {
    score -= 3;
    weaknessFactors.push('नीच राशि में स्थित');
  }

  if (KENDRA_HOUSES.has(info.house) || TRIKONA_HOUSES.has(info.house)) {
    score += 1;
    strengthFactors.push(TRIKONA_HOUSES.has(info.house) ? `त्रिकोण भाव (${info.house}) में स्थित` : `केन्द्र भाव (${info.house}) में स्थित`);
  } else if (DUSTHANA_HOUSES.has(info.house)) {
    score -= 1.5;
    weaknessFactors.push(`दुस्थान भाव (${info.house}) में स्थित`);
  }

  if (info.digbala) {
    score += 1;
    strengthFactors.push(`दिग्बल प्राप्त (${info.house}वाँ भाव)`);
  }

  if (info.retrograde && info.planet !== 'Ra' && info.planet !== 'Ke') {
    score += 0.5;
    strengthFactors.push('वक्री (चेष्टा बल में वृद्धि, किंतु फल विलंब/पुनरावृत्ति संभव)');
  }

  if (info.combustion && info.combustion.is_combust) {
    score -= 2;
    weaknessFactors.push('सूर्य से अस्त (Combust)');
  }

  if (info.shadbala && info.shadbala !== 'Unavailable' && info.shadbala.status === 'Available') {
    if (info.shadbala.meets_requirement === true) {
      score += 1.5;
      strengthFactors.push(`षड्बल पर्याप्त (${info.shadbala.total_rupas} रूप, अनुपात ${info.shadbala.ratio})`);
    } else if (info.shadbala.meets_requirement === false) {
      score -= 1.5;
      weaknessFactors.push(`षड्बल न्यूनतम से कम (${info.shadbala.total_rupas} रूप, अनुपात ${info.shadbala.ratio})`);
    }
  }

  const beneficAspects = (info.aspects_received || []).filter(a => NATURAL_BENEFICS.has(a.from)).length;
  const maleficAspects = (info.aspects_received || []).filter(a => NATURAL_MALEFICS.has(a.from)).length;
  if (beneficAspects > 0) {
    score += Math.min(1, beneficAspects * 0.5);
    strengthFactors.push(`शुभ ग्रह दृष्टि (${info.aspects_received.filter(a => NATURAL_BENEFICS.has(a.from)).map(a => PLANET_NAMES[a.from].hi).join(', ')})`);
  }
  if (maleficAspects >= 2) {
    score -= 1;
    weaknessFactors.push(`अधिक पाप-दृष्टि (${info.aspects_received.filter(a => NATURAL_MALEFICS.has(a.from)).map(a => PLANET_NAMES[a.from].hi).join(', ')})`);
  }

  let tier = 'Moderate';
  let tierHi = 'मध्यम बल';
  if (score >= 2.5) {
    tier = 'Strong';
    tierHi = 'प्रबल (Strong)';
  } else if (score <= -2.5) {
    tier = 'Afflicted';
    tierHi = 'पीड़ित / निर्बल (Afflicted)';
  } else if (score <= -1) {
    tier = 'Weak';
    tierHi = 'निर्बल (Weak)';
  }

  return {
    tier,
    tier_hi: tierHi,
    strength_factors: strengthFactors,
    weakness_factors: weaknessFactors
  };
}

// ---------------------------------------------------------------------------
// N9: Planetary Strength Check — evaluatePlanetaryStrength(chart)
// ---------------------------------------------------------------------------

function evaluatePlanetaryStrength(chart) {
  if (!chart || typeof chart !== 'object' || !chart.planets || typeof chart.planets !== 'object') {
    return {
      status: 'Unavailable',
      error: 'Valid chart object with planets is required.',
      lagna_sign: null,
      shadbala_available: false,
      planets: {},
      bhavesh: {}
    };
  }

  const lagnaSign = normalizeSignNum(
    chart.lagna?.signNum ?? chart.lagna?.sign ?? chart.lagnaSign ?? 1
  ) || 1;

  const rawPlanets = chart.planets;
  const sunObj = rawPlanets.Su || rawPlanets.Sun || null;
  const sunLon = getPlanetLongitude(sunObj);

  // First pass: resolve sign, house, degree, retrograde, longitude for all 9 planets
  const baseMap = {};
  const planetsByHouse = {};
  for (let h = 1; h <= 12; h++) planetsByHouse[h] = [];

  for (const code of PLANET_ORDER) {
    const p = rawPlanets[code] || null;
    if (!p) {
      baseMap[code] = null;
      continue;
    }
    const signNum = normalizeSignNum(p.signNum ?? p.sign);
    const house = getHouseNumberOfPlanet(p, lagnaSign);
    const degInSign = Number.isFinite(Number(p.degInSign))
      ? Number(p.degInSign)
      : (Number.isFinite(Number(p.degree)) ? Number(p.degree) : null);
    const longitudeDeg = getPlanetLongitude(p);
    const isRetro = (code === 'Ra' || code === 'Ke')
      ? true
      : (typeof p.retrograde === 'boolean'
        ? p.retrograde
        : (typeof p.isRetrograde === 'boolean'
          ? p.isRetrograde
          : (Number.isFinite(Number(p.speedDegPerDay)) ? Number(p.speedDegPerDay) < 0 : false)));

    baseMap[code] = {
      code,
      raw: p,
      signNum,
      house,
      degInSign,
      longitudeDeg,
      retrograde: isRetro
    };
    if (house >= 1 && house <= 12) {
      planetsByHouse[house].push(code);
    }
  }

  // Precompute Parashari aspects cast & received
  const aspectsCast = {};
  const aspectsReceived = {};
  for (const code of PLANET_ORDER) {
    aspectsCast[code] = { houses: [], planets: [] };
    aspectsReceived[code] = [];
  }

  for (const code of PLANET_ORDER) {
    const bp = baseMap[code];
    if (!bp || !bp.house) continue;
    const offsets = PLANET_ASPECT_OFFSETS[code] || [7];
    for (const off of offsets) {
      const targetHouse = ((bp.house + off - 2) % 12) + 1;
      aspectsCast[code].houses.push(targetHouse);
      for (const targetPlanet of (planetsByHouse[targetHouse] || [])) {
        if (targetPlanet === code) continue;
        aspectsCast[code].planets.push({ to: targetPlanet, house: targetHouse, aspect_type: `${off}th` });
        aspectsReceived[targetPlanet].push({ from: code, from_house: bp.house, aspect_type: `${off}th` });
      }
    }
  }

  // Second pass: full N9 evaluation for each planet
  const planetsResult = {};
  let anyShadbalaAvailable = false;

  for (const code of PLANET_ORDER) {
    const bp = baseMap[code];
    if (!bp || !bp.signNum) {
      planetsResult[code] = {
        planet: code,
        name_en: PLANET_NAMES[code].en,
        name_hi: PLANET_NAMES[code].hi,
        status: 'Unavailable',
        dignity: 'Unavailable',
        shadbala: 'Unavailable',
        strength_tier: 'Unavailable'
      };
      continue;
    }

    const signLord = SIGN_LORDS[bp.signNum];
    const signLordBase = baseMap[signLord];
    const lordHouseDiff = (signLordBase && signLordBase.house && bp.house)
      ? ((signLordBase.house - bp.house + 12) % 12) + 1
      : null;

    const signRel = getSignRelation(code, bp.signNum, bp.degInSign, lordHouseDiff);
    const combustion = evaluateCombustion(code, bp.raw, sunLon, bp.retrograde);
    const shadbalaParsed = readRealShadbala(chart, code);
    const shadbalaOut = shadbalaParsed.status === 'Available' ? shadbalaParsed : 'Unavailable';
    if (shadbalaParsed.status === 'Available') anyShadbalaAvailable = true;

    const conjunctions = (planetsByHouse[bp.house] || [])
      .filter(other => other !== code)
      .map(other => {
        const otherLon = baseMap[other]?.longitudeDeg;
        return {
          planet: other,
          name_hi: PLANET_NAMES[other].hi,
          orb_deg: (Number.isFinite(bp.longitudeDeg) && Number.isFinite(otherLon))
            ? angularDistance(bp.longitudeDeg, otherLon)
            : null
        };
      });

    const houseTags = classifyHouseTags(bp.house);
    const hasDigbala = DIGBALA_HOUSE[code] === bp.house;

    const qual = deriveQualitativeStrength({
      planet: code,
      dignity: signRel.dignity,
      is_mooltrikona: signRel.is_mooltrikona,
      house: bp.house,
      digbala: hasDigbala,
      retrograde: bp.retrograde,
      combustion,
      shadbala: shadbalaOut,
      aspects_received: aspectsReceived[code]
    });

    planetsResult[code] = {
      planet: code,
      name_en: PLANET_NAMES[code].en,
      name_hi: PLANET_NAMES[code].hi,
      sign_num: bp.signNum,
      sign_name_en: RASHI_NAMES[bp.signNum].en,
      sign_name_hi: RASHI_NAMES[bp.signNum].hi,
      sign_lord: signLord,
      degree_in_sign: bp.degInSign,
      house: bp.house,
      house_tags: houseTags,
      dignity: signRel.dignity,
      dignity_hi: signRel.dignity_hi,
      is_mooltrikona: signRel.is_mooltrikona,
      natural_relation: signRel.natural_relation,
      compound_relation: signRel.compound_relation,
      digbala: hasDigbala,
      retrograde: bp.retrograde,
      combustion,
      conjunctions,
      aspects_cast: aspectsCast[code],
      aspects_received: aspectsReceived[code],
      shadbala: shadbalaOut,
      strength_tier: qual.tier,
      strength_tier_hi: qual.tier_hi,
      strength_factors: qual.strength_factors,
      weakness_factors: qual.weakness_factors,
      summary_hi: `${PLANET_NAMES[code].hi} ${RASHI_NAMES[bp.signNum].hi} राशि (${signRel.dignity_hi}) में ${bp.house}वें भाव में स्थित — ${qual.tier_hi}`
    };
  }

  // Bhavesh placements (1L..12L)
  const bhavesh = {};
  for (let h = 1; h <= 12; h++) {
    const hSign = getSignAtHouse(lagnaSign, h);
    const lordCode = SIGN_LORDS[hSign];
    const lordEval = planetsResult[lordCode] || null;
    const key = `${h}L`;

    bhavesh[key] = {
      label: key,
      house: h,
      house_sign_num: hSign,
      house_sign_hi: RASHI_NAMES[hSign].hi,
      lord: lordCode,
      lord_name_hi: PLANET_NAMES[lordCode].hi,
      placed_in_house: lordEval?.house ?? null,
      placed_in_sign: lordEval?.sign_num ?? null,
      placed_in_sign_hi: lordEval?.sign_name_hi ?? null,
      dignity: lordEval?.dignity ?? 'Unavailable',
      dignity_hi: lordEval?.dignity_hi ?? 'उपलब्ध नहीं',
      retrograde: lordEval?.retrograde ?? false,
      combust: Boolean(lordEval?.combustion?.is_combust),
      shadbala: lordEval?.shadbala ?? 'Unavailable',
      strength_tier: lordEval?.strength_tier ?? 'Unavailable',
      placement_note_hi: lordEval && lordEval.house
        ? `${h}वें भाव का स्वामी ${PLANET_NAMES[lordCode].hi} (${key}) ${lordEval.house}वें भाव में ${lordEval.sign_name_hi} (${lordEval.dignity_hi}) में स्थित — ${lordEval.strength_tier_hi}`
        : `${h}वें भाव के स्वामी ${PLANET_NAMES[lordCode].hi} की स्थिति उपलब्ध नहीं है।`
    };
  }

  return {
    module: 'N9_PLANETARY_STRENGTH',
    lagna_sign: lagnaSign,
    lagna_sign_en: RASHI_NAMES[lagnaSign].en,
    lagna_sign_hi: RASHI_NAMES[lagnaSign].hi,
    shadbala_available: anyShadbalaAvailable,
    shadbala_note: anyShadbalaAvailable
      ? 'Real Shadbala values loaded from chart.shadbala (Rahu/Ketu remain Unavailable per Parashari Shadbala).'
      : 'Unavailable — chart.shadbala not present; no Shadbala figures were estimated or fabricated.',
    planets: planetsResult,
    bhavesh
  };
}

// ---------------------------------------------------------------------------
// N10: D1–Varga Confirmation — evaluateD1VargaConfirmation(chart, topic)
// ---------------------------------------------------------------------------

function extractVargaChart(chart, vargaCode) {
  if (!chart || typeof chart !== 'object') return null;
  const codeUp = String(vargaCode || 'D1').toUpperCase();
  const codeLow = codeUp.toLowerCase();

  if (codeUp === 'D1') {
    const lagnaSign = normalizeSignNum(chart.lagna?.signNum ?? chart.lagna?.sign ?? chart.lagnaSign);
    if (!lagnaSign || !chart.planets) return null;
    return {
      vargaCode: 'D1',
      lagnaSignNum: lagnaSign,
      planets: chart.planets
    };
  }

  const candidate =
    (chart.vargas && (chart.vargas[codeUp] || chart.vargas[codeLow])) ||
    chart[codeLow] ||
    chart[codeUp] ||
    null;

  if (!candidate || typeof candidate !== 'object') return null;

  const planetsObj = candidate.planets || (candidate.Su || candidate.Mo || candidate.Ju ? candidate : null);
  const lagnaSignNum = normalizeSignNum(
    candidate.lagnaSignNum ?? candidate.lagna?.signNum ?? candidate.lagna?.sign ?? candidate.lagnaSign
  );

  if (!planetsObj || typeof planetsObj !== 'object') return null;

  return {
    vargaCode: codeUp,
    lagnaSignNum: lagnaSignNum || null,
    planets: planetsObj
  };
}

function scoreQualitativeSet(items) {
  let pos = 0;
  let neg = 0;
  for (const it of items) {
    if (!it) continue;
    if (it.dignity === 'exalted' || it.dignity === 'own') pos += 2;
    else if (it.dignity === 'friendly') pos += 1;
    else if (it.dignity === 'debilitated') neg += 2;
    else if (it.dignity === 'enemy') neg += 1;

    if (Number.isFinite(it.house)) {
      if (KENDRA_HOUSES.has(it.house) || TRIKONA_HOUSES.has(it.house)) pos += 1;
      else if (DUSTHANA_HOUSES.has(it.house)) neg += 1.5;
    }
    if (it.combust) neg += 1;
  }

  if (pos >= 3 && neg <= 1) return 'Strong';
  if (neg >= 3 && pos <= 1) return 'Weak';
  if (pos >= 2 && neg >= 2) return 'Mixed';
  if (pos > neg) return 'Moderate';
  if (neg > pos) return 'Weak';
  return 'Moderate';
}

function evaluateD1VargaConfirmation(chart, topic) {
  const topicKey = normalizeTopicKey(topic);
  const cfg = TOPIC_CONFIG[topicKey] || TOPIC_CONFIG.dasha;
  const targetVarga = cfg.varga;

  const strengthN9 = evaluatePlanetaryStrength(chart);
  if (strengthN9.status === 'Unavailable') {
    return {
      module: 'N10_D1_VARGA_CONFIRMATION',
      topic: topicKey,
      topic_hi: cfg.hi,
      target_varga: targetVarga,
      varga_status: 'Unavailable',
      d1_promise: { status: 'Unavailable' },
      varga_support: { status: 'Unavailable' },
      divergence_detected: false,
      confirmation_status: 'Unavailable',
      summary_hi: 'वैध जन्म-कुंडली डेटा उपलब्ध नहीं है।'
    };
  }

  // Evaluate D1 Promise
  const primaryBhaveshKey = `${cfg.primaryHouse}L`;
  const d1PrimaryLord = strengthN9.bhavesh[primaryBhaveshKey];
  const d1LordPlanet = strengthN9.planets[d1PrimaryLord.lord];

  const d1KarakaEvals = cfg.karakas.map(k => {
    const p = strengthN9.planets[k];
    return p && p.status !== 'Unavailable' ? {
      planet: k,
      name_hi: p.name_hi,
      sign_num: p.sign_num,
      sign_hi: p.sign_name_hi,
      house: p.house,
      dignity: p.dignity,
      dignity_hi: p.dignity_hi,
      combust: Boolean(p.combustion?.is_combust),
      strength_tier: p.strength_tier
    } : null;
  }).filter(Boolean);

  const d1Occupants = PLANET_ORDER
    .map(c => strengthN9.planets[c])
    .filter(p => p && p.house === cfg.primaryHouse)
    .map(p => ({ planet: p.planet, name_hi: p.name_hi, dignity: p.dignity, strength_tier: p.strength_tier }));

  const d1Seen = new Set();
  const d1EvalItems = [];
  if (d1LordPlanet && d1LordPlanet.status !== 'Unavailable') {
    d1Seen.add(d1LordPlanet.planet);
    d1EvalItems.push({
      dignity: d1LordPlanet.dignity,
      house: d1LordPlanet.house,
      combust: Boolean(d1LordPlanet.combustion?.is_combust)
    });
  }
  for (const ke of d1KarakaEvals) {
    if (!d1Seen.has(ke.planet)) {
      d1Seen.add(ke.planet);
      d1EvalItems.push(ke);
    }
  }

  const d1Status = scoreQualitativeSet(d1EvalItems);
  const d1Promise = {
    status: d1Status,
    primary_house: cfg.primaryHouse,
    primary_bhavesh: {
      label: primaryBhaveshKey,
      lord: d1PrimaryLord.lord,
      lord_name_hi: d1PrimaryLord.lord_name_hi,
      house: d1PrimaryLord.placed_in_house,
      sign_num: d1PrimaryLord.placed_in_sign,
      sign_hi: d1PrimaryLord.placed_in_sign_hi,
      dignity: d1PrimaryLord.dignity,
      dignity_hi: d1PrimaryLord.dignity_hi,
      strength_tier: d1PrimaryLord.strength_tier
    },
    karakas: d1KarakaEvals,
    planets_in_primary_house: d1Occupants,
    summary_hi: `लग्न कुंडली (D1) में ${cfg.primaryHouse}वें भाव के स्वामी ${d1PrimaryLord.lord_name_hi} (${primaryBhaveshKey}) ${d1PrimaryLord.placed_in_house}वें भाव में ${d1PrimaryLord.dignity_hi} में हैं — D1 संकेत: ${d1Status}।`
  };

  // If topic uses D1 directly (e.g. health, dasha)
  if (targetVarga === 'D1') {
    return {
      module: 'N10_D1_VARGA_CONFIRMATION',
      topic: topicKey,
      topic_hi: cfg.hi,
      target_varga: 'D1',
      varga_status: 'D1_Primary',
      d1_promise: d1Promise,
      varga_support: {
        status: d1Status,
        varga_code: 'D1',
        note_hi: `इस विषय (${cfg.hi}) का मुख्य परीक्षण लग्न कुंडली (D1) से ही किया जाता है।`
      },
      vargottama_planets: [],
      divergence_detected: false,
      divergence_note_hi: null,
      confirmation_status: 'D1 Primary (No Separate Varga Required)',
      d1_overrides_rule: 'लग्न कुंडली (D1) ही इस विषय का मुख्य आधार है।',
      summary_hi: `${cfg.hi} हेतु लग्न कुंडली (D1) का संकेत ${d1Status} है।`
    };
  }

  // Extract requested divisional chart (D9, D10, D7, D2, etc.)
  const vargaObj = extractVargaChart(chart, targetVarga);
  if (!vargaObj) {
    return {
      module: 'N10_D1_VARGA_CONFIRMATION',
      topic: topicKey,
      topic_hi: cfg.hi,
      target_varga: targetVarga,
      varga_status: 'Unavailable',
      d1_promise: d1Promise,
      varga_support: {
        status: 'Unavailable',
        varga_code: targetVarga,
        note_hi: `${targetVarga} वर्ग कुंडली डेटा उपलब्ध नहीं है — कोई अनुमान नहीं लगाया गया।`
      },
      vargottama_planets: [],
      divergence_detected: false,
      divergence_note_hi: null,
      confirmation_status: 'Varga Unavailable — D1 Only',
      d1_overrides_rule: 'वर्ग कुंडली अनुपलब्ध होने पर केवल D1 का सत्यापित आधार ही मान्य है।',
      summary_hi: `${cfg.hi} हेतु D1 संकेत ${d1Status} है, किंतु ${targetVarga} वर्ग कुंडली उपलब्ध नहीं है (Unavailable)।`
    };
  }

  const vLagnaSign = vargaObj.lagnaSignNum;
  const vPlanets = vargaObj.planets;

  function inspectVargaPlanet(pCode) {
    const vp = vPlanets[pCode];
    if (!vp) return null;
    const vSign = normalizeSignNum(vp.signNum ?? vp.sign);
    if (!vSign) return null;
    const vHouse = vLagnaSign ? (normalizeSignNum(vp.houseNumber ?? vp.house) || getHouseFromSign(vLagnaSign, vSign)) : null;
    const rel = getSignRelation(pCode, vSign, null, null);
    const d1Sign = strengthN9.planets[pCode]?.sign_num || null;
    const isVargottama = (targetVarga === 'D9' && d1Sign !== null && d1Sign === vSign);
    return {
      planet: pCode,
      name_hi: PLANET_NAMES[pCode].hi,
      sign_num: vSign,
      sign_hi: RASHI_NAMES[vSign].hi,
      house: vHouse,
      dignity: rel.dignity,
      dignity_hi: rel.dignity_hi,
      vargottama: isVargottama
    };
  }

  const d1LordInVarga = inspectVargaPlanet(d1PrimaryLord.lord);
  const vargaKarakas = cfg.karakas.map(inspectVargaPlanet).filter(Boolean);
  const vargaLagnaLordCode = vLagnaSign ? SIGN_LORDS[vLagnaSign] : null;
  const vargaLagnaLordEval = vargaLagnaLordCode ? inspectVargaPlanet(vargaLagnaLordCode) : null;

  const vSeen = new Set();
  const vargaItems = [];
  for (const item of [d1LordInVarga, vargaLagnaLordEval, ...vargaKarakas]) {
    if (item && !vSeen.has(item.planet)) {
      vSeen.add(item.planet);
      vargaItems.push(item);
    }
  }
  const vargaStatus = vargaItems.length ? scoreQualitativeSet(vargaItems) : 'Unavailable';

  const vargottamaPlanets = [];
  if (targetVarga === 'D9') {
    for (const code of PLANET_ORDER) {
      const d1s = strengthN9.planets[code]?.sign_num;
      const d9s = normalizeSignNum(vPlanets[code]?.signNum ?? vPlanets[code]?.sign);
      if (d1s && d9s && d1s === d9s) vargottamaPlanets.push(code);
    }
  }

  // Compare D1 promise vs Varga support transparently without overriding D1
  const isD1Positive = (d1Status === 'Strong' || d1Status === 'Moderate');
  const isVargaPositive = (vargaStatus === 'Strong' || vargaStatus === 'Moderate');

  // Also check direct primary Bhavesh dignity flip (e.g., exalted/own in D1 vs debilitated/enemy in Varga, or vice versa)
  const d1LordStrongDignity = d1PrimaryLord.dignity === 'exalted' || d1PrimaryLord.dignity === 'own';
  const d1LordWeakDignity = d1PrimaryLord.dignity === 'debilitated' || d1PrimaryLord.dignity === 'enemy';
  const vLordStrongDignity = Boolean(d1LordInVarga && (d1LordInVarga.dignity === 'exalted' || d1LordInVarga.dignity === 'own'));
  const vLordWeakDignity = Boolean(d1LordInVarga && (d1LordInVarga.dignity === 'debilitated' || d1LordInVarga.dignity === 'enemy'));
  const bhaveshDignityDivergence = (d1LordStrongDignity && vLordWeakDignity) || (d1LordWeakDignity && vLordStrongDignity);

  let divergenceDetected = false;
  let confirmationStatus = 'Partially Supported';
  let divergenceNoteHi = null;

  if (isD1Positive && isVargaPositive && !bhaveshDignityDivergence) {
    confirmationStatus = (d1Status === 'Strong' && vargaStatus === 'Strong')
      ? 'Confirmed (D1 + Varga Strongly Aligned)'
      : 'Confirmed (D1 + Varga Aligned)';
  } else if (d1Status === 'Weak' && vargaStatus === 'Weak' && !bhaveshDignityDivergence) {
    confirmationStatus = 'Both Weak / Challenging (D1 + Varga Aligned)';
  } else if ((isD1Positive && vargaStatus === 'Weak') || (d1LordStrongDignity && vLordWeakDignity)) {
    divergenceDetected = true;
    confirmationStatus = 'Divergent — D1 Supportive, Varga Weak';
    divergenceNoteHi = `D1 में ${cfg.hi} का मूल योग (${d1Status}, ${primaryBhaveshKey} ${d1PrimaryLord.dignity_hi}) है, किंतु ${targetVarga} वर्ग कुंडली में बल कमजोर (${vargaStatus}${d1LordInVarga ? `, ${d1LordInVarga.name_hi} ${d1LordInVarga.dignity_hi}` : ''}) है। शास्त्रीय नियम के अनुसार ${targetVarga} D1 को निरस्त नहीं करता, किंतु परिणामों में विलंब, अतिरिक्त प्रयास या स्थिरता में कमी का संकेत देता है।`;
  } else if ((d1Status === 'Weak' && isVargaPositive) || (d1LordWeakDignity && vLordStrongDignity)) {
    divergenceDetected = true;
    confirmationStatus = 'Divergent — D1 Weak, Varga Supportive';
    divergenceNoteHi = `D1 में ${cfg.hi} का मूल आधार कमजोर (${d1Status}, ${primaryBhaveshKey} ${d1PrimaryLord.dignity_hi}) है, जबकि ${targetVarga} में समर्थन (${vargaStatus}${d1LordInVarga ? `, ${d1LordInVarga.name_hi} ${d1LordInVarga.dignity_hi}` : ''}) दिखता है। वर्ग कुंडली D1 को निरस्त नहीं करती — इसलिए बड़े परिणाम बिना संघर्ष के नहीं मिलते, किंतु समय के साथ सुधार व आंशिक सहयोग संभव है।`;
  } else {
    divergenceDetected = (d1Status !== vargaStatus);
    confirmationStatus = 'Mixed — Partial D1/Varga Alignment';
    if (divergenceDetected) {
      divergenceNoteHi = `D1 (${d1Status}) और ${targetVarga} (${vargaStatus}) में मिश्रित संकेत हैं; D1 को प्रमुख आधार मानकर ही निष्कर्ष लें।`;
    }
  }

  const vargaSupport = {
    status: vargaStatus,
    varga_code: targetVarga,
    varga_lagna_sign_num: vLagnaSign,
    varga_lagna_sign_hi: vLagnaSign ? RASHI_NAMES[vLagnaSign].hi : 'Unavailable',
    varga_lagna_lord: vargaLagnaLordEval,
    d1_primary_bhavesh_in_varga: d1LordInVarga,
    karakas_in_varga: vargaKarakas,
    summary_hi: d1LordInVarga
      ? `${targetVarga} में D1 ${primaryBhaveshKey} (${d1LordInVarga.name_hi}) ${d1LordInVarga.sign_hi} (${d1LordInVarga.dignity_hi})${d1LordInVarga.house ? `, ${d1LordInVarga.house}वें भाव` : ''} में हैं — ${targetVarga} समर्थन: ${vargaStatus}।`
      : `${targetVarga} वर्ग कुंडली में मुख्य भावेश का डेटा आंशिक है।`
  };

  return {
    module: 'N10_D1_VARGA_CONFIRMATION',
    topic: topicKey,
    topic_hi: cfg.hi,
    target_varga: targetVarga,
    varga_status: 'Available',
    d1_promise: d1Promise,
    varga_support: vargaSupport,
    vargottama_planets: vargottamaPlanets,
    divergence_detected: divergenceDetected,
    divergence_note_hi: divergenceNoteHi,
    confirmation_status: confirmationStatus,
    d1_overrides_rule: 'वर्ग कुंडली (Varga) लग्न कुंडली (D1) के मूल फल की पुष्टि या सूक्ष्म संशोधन करती है, D1 को निरस्त नहीं करती।',
    summary_hi: divergenceDetected
      ? divergenceNoteHi
      : `${cfg.hi}: D1 (${d1Status}) और ${targetVarga} (${vargaStatus}) — ${confirmationStatus}।`
  };
}

// ---------------------------------------------------------------------------
// N4: What Is Active Now? — evaluateWhatIsActiveNow(chart, activeDasha, gocharData, verifiedRules)
// ---------------------------------------------------------------------------

function parseDashaInput(activeDasha, chart) {
  const src = activeDasha || (chart && chart.activeDasha) || null;
  if (!src || typeof src !== 'object') {
    return { available: false, md: null, ad: null, pd: null, timeframe: 'दशा अवधि उपलब्ध नहीं' };
  }

  function extractLevel(val) {
    if (!val) return { lord: null, start: null, end: null };
    if (typeof val === 'string') return { lord: normalizePlanetCode(val), start: null, end: null };
    if (typeof val === 'object') {
      return {
        lord: normalizePlanetCode(val.lordCode || val.lord || val.planet || val.code),
        start: val.startDate || val.startUtc || val.start || null,
        end: val.endDate || val.endUtc || val.end || null
      };
    }
    return { lord: null, start: null, end: null };
  }

  const md = extractLevel(src.md || src.mahadasha || src.MD);
  const ad = extractLevel(src.ad || src.antardasha || src.AD);
  const pd = extractLevel(src.pd || src.pratyantardasha || src.PD);

  const available = Boolean(md.lord || ad.lord || pd.lord);
  let timeframe = 'वर्तमान सक्रिय दशा अवधि';
  if (pd.start && pd.end) {
    timeframe = `प्रत्यन्तर दशा अवधि: ${String(pd.start).slice(0, 10)} से ${String(pd.end).slice(0, 10)}`;
  } else if (ad.start && ad.end) {
    timeframe = `अन्तर्दशा अवधि: ${String(ad.start).slice(0, 10)} से ${String(ad.end).slice(0, 10)}`;
  } else if (md.start && md.end) {
    timeframe = `महादशा अवधि: ${String(md.start).slice(0, 10)} से ${String(md.end).slice(0, 10)}`;
  } else if (src.timeframe) {
    timeframe = String(src.timeframe);
  }

  return { available, md, ad, pd, timeframe };
}

function parseGocharInput(gocharData, lagnaSign, natalMoonSign) {
  if (!gocharData || typeof gocharData !== 'object') {
    return { available: false, date: null, planets: {} };
  }
  const rawPlanets = gocharData.planets || gocharData.transits || gocharData;
  const parsed = {};
  let count = 0;

  for (const code of PLANET_ORDER) {
    const entry = rawPlanets[code];
    if (!entry) continue;
    const signNum = typeof entry === 'number'
      ? normalizeSignNum(entry)
      : normalizeSignNum(entry.signNum ?? entry.sign);
    if (!signNum) continue;

    const houseFromLagna = getHouseFromSign(lagnaSign, signNum);
    const houseFromMoon = natalMoonSign ? getHouseFromSign(natalMoonSign, signNum) : null;
    const aspectsFromLagna = (PLANET_ASPECT_OFFSETS[code] || [7]).map(off => ((houseFromLagna + off - 2) % 12) + 1);
    const favorableFromMoon = houseFromMoon ? FAVORABLE_GOCHAR_FROM_MOON[code].has(houseFromMoon) : null;

    parsed[code] = {
      planet: code,
      name_hi: PLANET_NAMES[code].hi,
      sign_num: signNum,
      sign_hi: RASHI_NAMES[signNum].hi,
      house_from_lagna: houseFromLagna,
      house_from_moon: houseFromMoon,
      aspects_houses_from_lagna: aspectsFromLagna,
      favorable_from_moon: favorableFromMoon
    };
    count++;
  }

  return {
    available: count > 0,
    date: gocharData.date || gocharData.asOf || null,
    planets: parsed
  };
}

function getHousesRuledByPlanet(lagnaSign, planetCode) {
  const ruled = [];
  for (let h = 1; h <= 12; h++) {
    if (SIGN_LORDS[getSignAtHouse(lagnaSign, h)] === planetCode) ruled.push(h);
  }
  return ruled;
}

function matchVerifiedRulesForTopic(verifiedRules, topicKey, activeDashaLords, topicHouses, strengthN9) {
  if (!Array.isArray(verifiedRules) || verifiedRules.length === 0) return { supporting: [], opposing: [] };

  const activeSet = new Set(activeDashaLords.filter(Boolean));
  const houseSet = new Set(topicHouses);
  const cfg = TOPIC_CONFIG[topicKey];
  const topicAliases = new Set([topicKey, ...(cfg ? cfg.aliases : [])]);

  const supporting = [];
  const opposing = [];
  const seenIds = new Set();

  for (const rule of verifiedRules) {
    if (!rule || typeof rule !== 'object') continue;
    const rId = rule.rule_id || rule.id || rule.knowledge_id;
    if (rId && seenIds.has(rId)) continue;

    const rTopic = String(rule.topic || rule.category || '').toLowerCase();
    const topicMatch = topicAliases.has(rTopic) || (rTopic === 'dasha' && rule.has_dasha_trigger);
    if (!topicMatch) continue;

    const reqPlanets = Array.isArray(rule.required_planets) ? rule.required_planets.map(normalizePlanetCode).filter(Boolean) : [];
    const reqHouses = Array.isArray(rule.required_houses) ? rule.required_houses.map(Number).filter(n => n >= 1 && n <= 12) : [];
    const reqLagnas = Array.isArray(rule.required_lagnas) ? rule.required_lagnas.map(Number).filter(n => n >= 1 && n <= 12) : [];
    const reqBhavesh = Array.isArray(rule.required_bhavesh) ? rule.required_bhavesh : [];

    // Lagna constraint must match if specified
    if (reqLagnas.length > 0 && !reqLagnas.includes(strengthN9.lagna_sign)) continue;

    // Require genuine chart & active-dasha overlap (never match overly broad catch-all rules like 9-planet remedy rules)
    if (reqPlanets.length >= 6 && reqHouses.length === 0 && reqBhavesh.length === 0) continue;

    let chartEvidence = 0;
    let dashaOverlap = false;

    if (reqPlanets.length > 0) {
      const presentActive = reqPlanets.filter(p => activeSet.has(p));
      if (presentActive.length > 0) {
        dashaOverlap = true;
        chartEvidence += 1;
      }
      // Check if required planets sit in required houses (when both specified)
      if (reqHouses.length > 0) {
        const hitHouse = reqPlanets.some(p => {
          const pe = strengthN9.planets[p];
          return pe && reqHouses.includes(pe.house);
        });
        if (!hitHouse) continue;
        chartEvidence += 2;
      } else {
        const inTopicHouse = reqPlanets.some(p => {
          const pe = strengthN9.planets[p];
          return pe && houseSet.has(pe.house);
        });
        if (inTopicHouse) chartEvidence += 1;
      }
    } else if (reqHouses.length > 0) {
      const overlapsTopicHouse = reqHouses.some(h => houseSet.has(h));
      if (!overlapsTopicHouse) continue;
      chartEvidence += 1;
    }

    if (reqBhavesh.length > 0) {
      const bhaveshHit = reqBhavesh.some(b => {
        const bKey = String(b).toUpperCase().endsWith('L') ? String(b).toUpperCase() : `${b}L`;
        const bInfo = strengthN9.bhavesh[bKey];
        return bInfo && (activeSet.has(bInfo.lord) || houseSet.has(bInfo.placed_in_house));
      });
      if (!bhaveshHit) continue;
      chartEvidence += 2;
      dashaOverlap = true;
    }

    // Must have meaningful overlap with active dasha or strong chart house/bhavesh alignment
    if (!dashaOverlap || chartEvidence < 2) continue;

    if (rId) seenIds.add(rId);
    const formatted = {
      rule_id: rId || 'UNSPECIFIED',
      rule_title: rule.rule_title || rule.title || 'Verified Shastra Rule',
      authority: rule.attributed_teacher_or_text || rule.authority || 'Verified Source',
      classical_ref: rule.classical_source
        ? `${rule.classical_source.text || ''}${rule.classical_source.chapter ? ` Ch.${rule.classical_source.chapter}` : ''}${rule.classical_source.verse ? `:${rule.classical_source.verse}` : ''}`.trim()
        : null,
      polarity: rule.polarity || 'mixed',
      interpretation_hi: rule.interpretation_hi || rule.context_notes || null
    };

    const pol = String(rule.polarity || '').toLowerCase();
    if (pol === 'unfavorable' || pol === 'challenging' || pol === 'negative') {
      opposing.push(formatted);
    } else {
      supporting.push(formatted);
    }
  }

  return {
    supporting: supporting.slice(0, 5),
    opposing: opposing.slice(0, 4)
  };
}

function evaluateWhatIsActiveNow(chart, activeDasha, gocharData, verifiedRules) {
  const MAX_SIGNALS = 7;

  const strengthN9 = evaluatePlanetaryStrength(chart);
  if (strengthN9.status === 'Unavailable') {
    return {
      module: 'N4_WHAT_IS_ACTIVE_NOW',
      status: 'Unavailable',
      signals_count: 0,
      max_signals_cap: MAX_SIGNALS,
      signals: [],
      note_hi: 'वैध कुंडली डेटा उपलब्ध न होने के कारण सक्रिय फल का निर्धारण नहीं किया जा सका।'
    };
  }

  const dasha = parseDashaInput(activeDasha, chart);
  const natalMoonSign = strengthN9.planets.Mo?.sign_num || null;
  const gochar = parseGocharInput(gocharData, strengthN9.lagna_sign, natalMoonSign);

  const activeDashaLords = [dasha.md?.lord, dasha.ad?.lord, dasha.pd?.lord].filter(Boolean);
  const uniqueDashaLords = Array.from(new Set(activeDashaLords));

  // Build map of which houses are activated by MD / AD / PD (lordship + placement)
  const houseActivation = {};
  for (let h = 1; h <= 12; h++) {
    houseActivation[h] = { dasha_roles: [], gochar_planets: [], double_transit: false };
  }

  const dashaLevels = [
    { key: 'MD', weight: 3, lord: dasha.md?.lord },
    { key: 'AD', weight: 2.5, lord: dasha.ad?.lord },
    { key: 'PD', weight: 1.5, lord: dasha.pd?.lord }
  ];

  for (const lvl of dashaLevels) {
    if (!lvl.lord) continue;
    const pEval = strengthN9.planets[lvl.lord];
    const ruledHouses = getHousesRuledByPlanet(strengthN9.lagna_sign, lvl.lord);
    for (const rh of ruledHouses) {
      houseActivation[rh].dasha_roles.push({ level: lvl.key, planet: lvl.lord, role: `${rh}L (स्वामी)`, weight: lvl.weight });
    }
    if (pEval && pEval.house) {
      houseActivation[pEval.house].dasha_roles.push({ level: lvl.key, planet: lvl.lord, role: 'स्थित ग्रह', weight: lvl.weight * 0.8 });
    }
  }

  // Gochar activation on houses (occupation + Parashari aspect)
  const juGochar = gochar.planets.Ju || null;
  const saGochar = gochar.planets.Sa || null;

  if (gochar.available) {
    for (const [gCode, gInfo] of Object.entries(gochar.planets)) {
      const touched = new Set([gInfo.house_from_lagna, ...gInfo.aspects_houses_from_lagna]);
      for (const h of touched) {
        if (houseActivation[h]) {
          houseActivation[h].gochar_planets.push({
            planet: gCode,
            name_hi: gInfo.name_hi,
            mode: h === gInfo.house_from_lagna ? 'गोचर स्थिति' : 'गोचर दृष्टि',
            house_from_moon: gInfo.house_from_moon,
            favorable_from_moon: gInfo.favorable_from_moon
          });
        }
      }
    }

    // Classical Jupiter + Saturn Double Transit (द्विगोचर) check per house
    if (juGochar && saGochar) {
      const juSet = new Set([juGochar.house_from_lagna, ...juGochar.aspects_houses_from_lagna]);
      const saSet = new Set([saGochar.house_from_lagna, ...saGochar.aspects_houses_from_lagna]);
      for (let h = 1; h <= 12; h++) {
        if (juSet.has(h) && saSet.has(h)) {
          houseActivation[h].double_transit = true;
        }
      }
    }
  }

  // Evaluate candidate topics (strict threshold — never pad weak signals)
  const candidateTopics = ['career', 'marriage', 'wealth', 'children', 'health', 'education', 'property', 'spirituality'];
  const scoredCandidates = [];

  for (const tKey of candidateTopics) {
    const cfg = TOPIC_CONFIG[tKey];
    const primaryH = cfg.primaryHouse;
    const primaryLordInfo = strengthN9.bhavesh[`${primaryH}L`];

    // Collect Dasha activation across topic houses & karakas
    const dashaLinks = [];
    let dashaScore = 0;
    const activatedHouses = new Set();

    for (const h of cfg.houses) {
      const isPrimary = (h === primaryH);
      for (const dr of houseActivation[h].dasha_roles) {
        dashaLinks.push({ ...dr, house: h, is_primary: isPrimary });
        dashaScore += isPrimary ? dr.weight : (dr.weight * 0.55);
        activatedHouses.add(h);
      }
    }
    for (const k of cfg.karakas) {
      if (uniqueDashaLords.includes(k)) {
        dashaLinks.push({ level: 'KARAKA', planet: k, role: 'विषय कारक दशा में सक्रिय', house: strengthN9.planets[k]?.house || null, is_primary: false });
        dashaScore += 1.2;
      }
    }

    // Collect Gochar activation for this topic
    const gocharTriggers = [];
    let gocharScore = 0;
    let doubleTransitActive = false;

    if (gochar.available) {
      if (houseActivation[primaryH].double_transit) {
        doubleTransitActive = true;
        gocharScore += 3.0;
        gocharTriggers.push(`गुरु-शनि द्विगोचर ${primaryH}वें भाव पर सक्रिय`);
      }
      for (const gp of houseActivation[primaryH].gochar_planets) {
        if (gp.planet === 'Ju' || gp.planet === 'Sa' || gp.planet === 'Ra' || gp.planet === 'Ke' || gp.planet === primaryLordInfo.lord) {
          gocharTriggers.push(`${gp.name_hi} (${gp.mode}, चन्द्र से ${gp.house_from_moon || '—'}वाँ भाव)`);
          gocharScore += (gp.planet === 'Ju' || gp.planet === 'Sa') ? 1.2 : 0.7;
        }
      }
      // Check if Guru or Shani transits over the primary Bhavesh's natal house
      if (primaryLordInfo.placed_in_house) {
        const bhH = primaryLordInfo.placed_in_house;
        if (juGochar && (juGochar.house_from_lagna === bhH || juGochar.aspects_houses_from_lagna.includes(bhH))) {
          gocharTriggers.push(`गोचर गुरु का ${primaryH}L (${primaryLordInfo.lord_name_hi}) पर प्रभाव`);
          gocharScore += 1.0;
        }
        if (saGochar && (saGochar.house_from_lagna === bhH || saGochar.aspects_houses_from_lagna.includes(bhH))) {
          gocharTriggers.push(`गोचर शनि का ${primaryH}L (${primaryLordInfo.lord_name_hi}) पर प्रभाव`);
          gocharScore += 0.8;
        }
      }
    }

    // Match Verified Rules
    const ruleMatches = matchVerifiedRulesForTopic(verifiedRules, tKey, uniqueDashaLords, cfg.houses, strengthN9);

    // Check D1–Varga confirmation for this topic
    const vargaCheck = evaluateD1VargaConfirmation(chart, tKey);

    // Strict inclusion gate:
    // Must have genuine Dasha activation (dashaScore >= 2.2) OR (Double Transit + Verified Rules)
    // Weakly touched topics are strictly excluded.
    const hasStrongDasha = dashaScore >= 2.2;
    const hasStrongGochar = gocharScore >= 1.5;
    const hasVerifiedRuleSupport = ruleMatches.supporting.length > 0;
    const totalStrength = dashaScore + gocharScore + (hasVerifiedRuleSupport ? 2.0 : 0) + (primaryLordInfo.strength_tier === 'Strong' ? 1.0 : 0);

    if (!hasStrongDasha && !(doubleTransitActive && hasVerifiedRuleSupport)) {
      continue;
    }
    if (totalStrength < 3.5) {
      continue;
    }

    // Build opposing signals transparently
    const opposingSignals = [];
    if (primaryLordInfo.strength_tier === 'Weak' || primaryLordInfo.strength_tier === 'Afflicted') {
      opposingSignals.push(`${primaryH}वें भाव का स्वामी ${primaryLordInfo.lord_name_hi} (${primaryH}L) कुंडली में ${primaryLordInfo.strength_tier} है (${primaryLordInfo.dignity_hi})।`);
    }
    if (primaryLordInfo.combust) {
      opposingSignals.push(`${primaryLordInfo.lord_name_hi} सूर्य से अस्त (Combust) है।`);
    }
    for (const dLord of uniqueDashaLords) {
      const dp = strengthN9.planets[dLord];
      if (dp && (dp.strength_tier === 'Weak' || dp.strength_tier === 'Afflicted')) {
        opposingSignals.push(`सक्रिय दशा स्वामी ${dp.name_hi} स्वयं ${dp.strength_tier} (${dp.dignity_hi}, ${dp.house}वाँ भाव) है।`);
      }
    }
    if (vargaCheck.divergence_detected && vargaCheck.divergence_note_hi) {
      opposingSignals.push(vargaCheck.divergence_note_hi);
    }
    if (gochar.available && saGochar && saGochar.favorable_from_moon === false && (saGochar.house_from_lagna === primaryH || saGochar.aspects_houses_from_lagna.includes(primaryH))) {
      opposingSignals.push(`गोचर शनि चन्द्र से ${saGochar.house_from_moon}वें भाव में होने से गति में विलंब या परीक्षण संभव है।`);
    }
    for (const oppRule of ruleMatches.opposing) {
      opposingSignals.push(`[${oppRule.rule_id}] ${oppRule.rule_title} (${oppRule.authority})`);
    }

    // Determine grounded qualitative evidence_status (NEVER fabricated percentages)
    let evidenceStatus = 'Partial — Dasha Active, Limited Verification';
    if (hasStrongDasha && hasStrongGochar && hasVerifiedRuleSupport) {
      evidenceStatus = opposingSignals.length > 0
        ? 'Verified — Dasha + Gochar + Shastra Aligned (With Opposing Factors)'
        : 'Verified — Dasha + Gochar + Shastra Aligned';
    } else if (hasStrongDasha && !gochar.available && hasVerifiedRuleSupport) {
      evidenceStatus = 'Verified — Dasha + Shastra Supported (Gochar Unavailable)';
    } else if (hasStrongDasha && hasStrongGochar) {
      evidenceStatus = 'Supported — Dasha + Gochar Aligned (Chart & Bhavesh Based)';
    } else if (hasStrongDasha && hasVerifiedRuleSupport) {
      evidenceStatus = 'Supported — Dasha + Shastra Aligned (Gochar Neutral/Weak)';
    }

    const activePlanetsList = Array.from(new Set([
      ...dashaLinks.map(d => d.planet),
      primaryLordInfo.lord
    ]));

    const dashaText = [
      dasha.md?.lord ? `महादशा: ${PLANET_NAMES[dasha.md.lord].hi}` : null,
      dasha.ad?.lord ? `अन्तर्दशा: ${PLANET_NAMES[dasha.ad.lord].hi}` : null,
      dasha.pd?.lord ? `प्रत्यन्तर: ${PLANET_NAMES[dasha.pd.lord].hi}` : null
    ].filter(Boolean).join(' / ') || 'दशा अनुपलब्ध';

    const reasonHi = [
      `${cfg.hi} से जुड़े ${Array.from(activatedHouses).sort((a, b) => a - b).join(', ')}वें भाव (${primaryH}L: ${primaryLordInfo.lord_name_hi}, ${primaryLordInfo.dignity_hi}) वर्तमान दशा (${dashaText}) में सक्रिय हैं।`,
      doubleTransitActive ? `गुरु-शनि का द्विगोचर ${primaryH}वें भाव को सीधे जागृत कर रहा है।` : (gocharTriggers.length > 0 ? `गोचर प्रभाव: ${gocharTriggers.slice(0, 2).join('; ')}।` : 'गोचर डेटा उपलब्ध नहीं या तटस्थ है।')
    ].join(' ');

    const isPositiveOverall = (primaryLordInfo.strength_tier === 'Strong' || primaryLordInfo.strength_tier === 'Moderate') && opposingSignals.length <= 1;
    const possibleOutcomeHi = isPositiveOverall
      ? `${cfg.hi} के क्षेत्र में प्रगति, नए अवसर या सकारात्मक निर्णय के स्पष्ट संकेत हैं; सटीक परिणाम हेतु सक्रिय दशा अवधि में सुनियोजित प्रयास लाभकारी रहेंगे।`
      : `${cfg.hi} से जुड़े विषय सक्रिय हैं, किंतु प्रतिकूल कारकों/ग्रह-बल के कारण परिणाम धीरे-धीरे, अधिक परिश्रम या सावधानीपूर्ण निर्णय के बाद ही मिलेंगे।`;

    scoredCandidates.push({
      _sortKey: totalStrength,
      signal: {
        topic: tKey,
        topic_hi: cfg.hi,
        reason_hi: reasonHi,
        planets_houses: {
          active_planets: activePlanetsList,
          activated_houses: Array.from(activatedHouses).sort((a, b) => a - b),
          bhavesh_involved: {
            label: `${primaryH}L`,
            lord: primaryLordInfo.lord,
            placed_in_house: primaryLordInfo.placed_in_house,
            dignity: primaryLordInfo.dignity,
            strength_tier: primaryLordInfo.strength_tier
          },
          planet_strengths: activePlanetsList.reduce((acc, p) => {
            acc[p] = {
              house: strengthN9.planets[p]?.house ?? null,
              dignity: strengthN9.planets[p]?.dignity ?? 'Unavailable',
              strength_tier: strengthN9.planets[p]?.strength_tier ?? 'Unavailable',
              shadbala: strengthN9.planets[p]?.shadbala ?? 'Unavailable'
            };
            return acc;
          }, {})
        },
        dasha_gochar: {
          mahadasha: dasha.md?.lord || 'Unavailable',
          antardasha: dasha.ad?.lord || 'Unavailable',
          pratyantardasha: dasha.pd?.lord || 'Unavailable',
          gochar_available: gochar.available,
          gochar_date: gochar.date,
          double_transit_active: doubleTransitActive,
          gochar_triggers: gochar.available ? gocharTriggers : ['Unavailable']
        },
        supporting_rules: ruleMatches.supporting,
        opposing_signals: opposingSignals,
        possible_outcome_hi: possibleOutcomeHi,
        timeframe: dasha.timeframe,
        evidence_status: evidenceStatus
      }
    });
  }

  // Sort by genuine structural alignment strength and strictly cap at MAX_SIGNALS (7)
  scoredCandidates.sort((a, b) => b._sortKey - a._sortKey);
  const finalSignals = scoredCandidates.slice(0, MAX_SIGNALS).map(x => x.signal);

  return {
    module: 'N4_WHAT_IS_ACTIVE_NOW',
    status: 'OK',
    dasha_active: {
      mahadasha: dasha.md?.lord || 'Unavailable',
      antardasha: dasha.ad?.lord || 'Unavailable',
      pratyantardasha: dasha.pd?.lord || 'Unavailable',
      timeframe: dasha.timeframe
    },
    gochar_available: gochar.available,
    shadbala_available: strengthN9.shadbala_available,
    signals_count: finalSignals.length,
    max_signals_cap: MAX_SIGNALS,
    signals: finalSignals,
    note_hi: finalSignals.length === 0
      ? 'वर्तमान दशा/गोचर में कोई अत्यंत प्रबल सत्यापित संकेत नहीं मिला — कमजोर नियमों को जबरदस्ती नहीं जोड़ा गया है।'
      : `वर्तमान दशा, गोचर एवं सत्यापित सूत्रों के आधार पर ${finalSignals.length} प्रबल सक्रिय संकेत चिह्नित किए गए हैं।`
  };
}

module.exports = {
  PLANET_ORDER,
  PLANET_NAMES,
  RASHI_NAMES,
  SIGN_LORDS,
  TOPIC_CONFIG,
  evaluatePlanetaryStrength,
  evaluateD1VargaConfirmation,
  evaluateWhatIsActiveNow
};

  };
  _factories["./muhurta-vivah"] = function (require, module, exports) {
'use strict';

/**
 * Astro Ankit Jyotish — Vivah Muhurta & Tri-Bala Shuddhi Engine
 * 1. Samvat 2083-2084 Complete Panchang Dataset (104 Muhurats, 76 Amany/Doshyukt, 9 Varjit Kalansh)
 * 2. Tri-Bala Shuddhi: Surya Bala (Groom), Guru Bala (Bride), Chandra Bala (Both) + Tara Bala + Rekha
 * 3. Backward-compatible helpers: computeTribalShuddhi, findUpcomingVivahWindows
 */

const VIVAH_DATA = require('./vivah-muhurat-2083-2084.json');

const SIGN_NAMES_HI = [
  '', 'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'
];

const SIGN_NAMES_EN = [
  '', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const NAKSHATRA_NAMES_HI = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'अश्लेषा',
  'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'
];

const NAKSHATRA_NAMES_EN = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

const TARA_INFO = {
  1: { num: 1, nameHi: 'जन्म', nameEn: 'Janma', auspicious: true, noteHi: 'जन्म तारा (मध्यम/शुभ)' },
  2: { num: 2, nameHi: 'संपत्', nameEn: 'Sampat', auspicious: true, noteHi: 'संपत् तारा (अति शुभ)' },
  3: { num: 3, nameHi: 'विपत्', nameEn: 'Vipat', auspicious: false, noteHi: 'विपत् तारा (अशुभ — परिहार आवश्यक)' },
  4: { num: 4, nameHi: 'क्षेम', nameEn: 'Kshema', auspicious: true, noteHi: 'क्षेम तारा (शुभ)' },
  5: { num: 5, nameHi: 'प्रत्यरि', nameEn: 'Pratyari', auspicious: false, noteHi: 'प्रत्यरि तारा (अशुभ — परिहार आवश्यक)' },
  6: { num: 6, nameHi: 'साधक', nameEn: 'Sadhaka', auspicious: true, noteHi: 'साधक तारा (अति शुभ)' },
  7: { num: 7, nameHi: 'वध', nameEn: 'Vadha', auspicious: false, noteHi: 'वध तारा (अशुभ — वर्जित/परिहार)' },
  8: { num: 8, nameHi: 'मित्र', nameEn: 'Mitra', auspicious: true, noteHi: 'मित्र तारा (शुभ)' },
  9: { num: 9, nameHi: 'अति-मित्र', nameEn: 'Ati-Mitra', auspicious: true, noteHi: 'अति-मित्र तारा (अति शुभ)' }
};

const CATEGORY_LABELS_HI = {
  sarvadeshiya_2083: 'सर्वदेशीय (संवत् 2083)',
  katyayanokta_4_nakshatra_2083: 'कात्यायनोक्त 4 नक्षत्र (संवत् 2083)',
  vishesh_sampradaya_sambhagiya_2083: 'विशेष सम्प्रदाय/संभागीय (संवत् 2083)',
  sanketik_sarvadeshiya_2084: 'सांकेतिक सर्वदेशीय (संवत् 2084)'
};

function normText(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '');
}

const RASHI_ALIAS_MAP = (() => {
  const m = new Map();
  for (let i = 1; i <= 12; i++) {
    m.set(normText(SIGN_NAMES_HI[i]), i);
    m.set(normText(SIGN_NAMES_EN[i]), i);
  }
  m.set(normText('कुंभ'), 11);
  m.set(normText('वृष'), 2);
  m.set(normText('धनुष'), 9);
  return m;
})();

const NAKSHATRA_ALIAS_MAP = (() => {
  const m = new Map();
  for (let i = 0; i < 27; i++) {
    m.set(normText(NAKSHATRA_NAMES_HI[i]), i + 1);
    m.set(normText(NAKSHATRA_NAMES_EN[i]), i + 1);
  }
  const extra = [
    ['अश्वनी', 1], ['मृगशीर्ष', 5], ['आद्रा', 6], ['आश्लेषा', 9],
    ['पूर्वफाल्गुनी', 11], ['पूर्वा फाल्गुनी', 11],
    ['उत्तरफाल्गुनी', 12], ['उत्तरा फाल्गुनी', 12],
    ['स्वाती', 15], ['मूल', 19], ['मूला', 19],
    ['पूर्वाषाढ', 20], ['पूर्वाषाढ़ा', 20], ['पूर्व आषाढ़ा', 20],
    ['उत्तराषाढ', 21], ['उत्तराषाढ़ा', 21], ['उत्तर आषाढ़ा', 21],
    ['श्रवणा', 22], ['धनिष्ठा', 23], ['शततारका', 24],
    ['पूर्वाभाद्रपद', 25], ['पूर्व भाद्रपद', 25],
    ['उत्तराभाद्रपद', 26], ['उत्तर भाद्रपद', 26]
  ];
  for (const [k, v] of extra) m.set(normText(k), v);
  return m;
})();

function relHouse(fromSign, toSign) {
  return ((toSign - fromSign + 12) % 12) + 1;
}

function findMoonPlanet(chart) {
  if (!chart || typeof chart !== 'object') return null;
  const pl = chart.planets;
  if (Array.isArray(pl)) {
    return pl.find(p => {
      if (!p || typeof p !== 'object') return false;
      const id = normText(p.id || p.code || '');
      const name = normText(p.name || p.nameEn || p.nameHi || '');
      return id === 'moon' || id === 'mo' || name === 'moon' || name === 'चन्द्र' || name === 'चंद्र';
    }) || null;
  }
  if (pl && typeof pl === 'object') {
    return pl.Mo || pl.moon || pl.Moon || pl.MO || null;
  }
  return null;
}

function resolveRashiNumFromValue(val) {
  if (typeof val === 'number' && Number.isFinite(val)) {
    const n = Math.trunc(val);
    if (n >= 1 && n <= 12) return n;
  }
  if (typeof val === 'string' && val.trim()) {
    const asNum = Number(val);
    if (Number.isInteger(asNum) && asNum >= 1 && asNum <= 12) return asNum;
    const mapped = RASHI_ALIAS_MAP.get(normText(val));
    if (mapped) return mapped;
  }
  return null;
}

function resolveNakshatraNumFromValue(val) {
  if (typeof val === 'number' && Number.isFinite(val)) {
    const n = Math.trunc(val);
    if (n >= 1 && n <= 27) return n;
  }
  if (typeof val === 'string' && val.trim()) {
    const asNum = Number(val);
    if (Number.isInteger(asNum) && asNum >= 1 && asNum <= 27) return asNum;
    const mapped = NAKSHATRA_ALIAS_MAP.get(normText(val));
    if (mapped) return mapped;
  }
  return null;
}

function extractMoonDetails(chartOrInput, label) {
  if (typeof chartOrInput === 'number' && chartOrInput >= 1 && chartOrInput <= 12) {
    return { rashiNum: Math.trunc(chartOrInput), rashiHi: SIGN_NAMES_HI[Math.trunc(chartOrInput)], nakshatraNum: null, nakshatraHi: null };
  }
  if (!chartOrInput || typeof chartOrInput !== 'object') {
    throw new Error(`Invalid ${label}: expected chart object or sign number 1..12.`);
  }

  const mo = findMoonPlanet(chartOrInput) || chartOrInput;
  let rashiNum =
    resolveRashiNumFromValue(mo.signNum) ||
    resolveRashiNumFromValue(mo.rashiNum) ||
    resolveRashiNumFromValue(mo.rashi_num) ||
    resolveRashiNumFromValue(mo.sign) ||
    resolveRashiNumFromValue(mo.signHi) ||
    resolveRashiNumFromValue(mo.rashiHi) ||
    resolveRashiNumFromValue(mo.signEn) ||
    resolveRashiNumFromValue(chartOrInput.rashiNum) ||
    resolveRashiNumFromValue(chartOrInput.signNum) ||
    resolveRashiNumFromValue(chartOrInput.rashiHi);

  const lon = typeof mo.lon === 'number' ? mo.lon : (typeof mo.longitude === 'number' ? mo.longitude : null);
  if (!rashiNum && lon !== null && Number.isFinite(lon)) {
    const normLon = ((lon % 360) + 360) % 360;
    rashiNum = Math.floor(normLon / 30) + 1;
  }

  if (!rashiNum || rashiNum < 1 || rashiNum > 12) {
    throw new Error(`Invalid ${label}: unable to extract Moon rashi_num (1..12).`);
  }

  let nakshatraNum =
    resolveNakshatraNumFromValue(mo.nakshatraNum) ||
    resolveNakshatraNumFromValue(mo.nakshatra_num) ||
    resolveNakshatraNumFromValue(mo.nakshatraHi) ||
    resolveNakshatraNumFromValue(mo.nakshatra) ||
    resolveNakshatraNumFromValue(mo.nakshatraEn) ||
    resolveNakshatraNumFromValue(chartOrInput.nakshatraNum) ||
    resolveNakshatraNumFromValue(chartOrInput.nakshatraHi) ||
    resolveNakshatraNumFromValue(chartOrInput.nakshatra);

  if (!nakshatraNum && lon !== null && Number.isFinite(lon)) {
    const normLon = ((lon % 360) + 360) % 360;
    nakshatraNum = Math.floor(normLon / (360 / 27)) + 1;
  }

  return {
    rashiNum,
    rashiHi: SIGN_NAMES_HI[rashiNum],
    nakshatraNum: nakshatraNum || null,
    nakshatraHi: nakshatraNum ? NAKSHATRA_NAMES_HI[nakshatraNum - 1] : null
  };
}

function extractMoonSign(chartOrSignNum, label) {
  return extractMoonDetails(chartOrSignNum, label).rashiNum;
}

function validateSign(signNum, name) {
  if (!Number.isInteger(signNum) || signNum < 1 || signNum > 12) {
    throw new Error(`Invalid ${name}: must be an integer 1..12.`);
  }
}

/**
 * Classical Tri-Bala Shuddhi + Resha Check for Vivah Muhurta (Backward-Compatible)
 */
function computeTribalShuddhi(boyChart, girlChart, transitSunSign, transitJupiterSign, transitMoonSign) {
  const boyMoonSign = extractMoonSign(boyChart, 'boyChart');
  const girlMoonSign = extractMoonSign(girlChart, 'girlChart');
  validateSign(transitSunSign, 'transitSunSign');
  validateSign(transitJupiterSign, 'transitJupiterSign');
  validateSign(transitMoonSign, 'transitMoonSign');

  const suryaHouse = relHouse(boyMoonSign, transitSunSign);
  let suryaVerdict = 'पूजा आवश्यक';
  let suryaNoteHi = `वर की राशि (${SIGN_NAMES_HI[boyMoonSign]}) से गोचर सूर्य ${suryaHouse}वें भाव में है — सूर्य शांति पूजा के बाद विवाह शुभ।`;
  if ([3, 6, 10, 11].includes(suryaHouse)) {
    suryaVerdict = 'शुद्ध';
    suryaNoteHi = `वर की राशि (${SIGN_NAMES_HI[boyMoonSign]}) से गोचर सूर्य ${suryaHouse}वें भाव में है — पूर्ण सूर्य बल शुद्ध।`;
  } else if ([4, 8, 12].includes(suryaHouse)) {
    suryaVerdict = 'अशुद्ध';
    suryaNoteHi = `वर की राशि (${SIGN_NAMES_HI[boyMoonSign]}) से गोचर सूर्य ${suryaHouse}वें (त्रि-दुःस्थान) भाव में है — सूर्य बल अशुद्ध।`;
  }

  const guruHouse = relHouse(girlMoonSign, transitJupiterSign);
  let guruVerdict = 'पूजा आवश्यक';
  let guruNoteHi = `कन्या की राशि (${SIGN_NAMES_HI[girlMoonSign]}) से गोचर गुरु ${guruHouse}वें भाव में है — पीली पूजा / गुरु शांति आवश्यक।`;
  if ([2, 5, 7, 9, 11].includes(guruHouse)) {
    guruVerdict = 'शुद्ध';
    guruNoteHi = `कन्या की राशि (${SIGN_NAMES_HI[girlMoonSign]}) से गोचर गुरु ${guruHouse}वें भाव में है — पूर्ण गुरु बल शुद्ध।`;
  } else if ([4, 8, 12].includes(guruHouse)) {
    guruVerdict = 'अशुद्ध';
    guruNoteHi = `कन्या की राशि (${SIGN_NAMES_HI[girlMoonSign]}) से गोचर गुरु ${guruHouse}वें (4/8/12) भाव में है — गुरु बल अशुद्ध।`;
  }

  const evalChandra = (natalSign, whoHi) => {
    const h = relHouse(natalSign, transitMoonSign);
    if ([1, 3, 6, 7, 10, 11].includes(h)) {
      return { house: h, verdict: 'शुद्ध', noteHi: `${whoHi} की राशि से गोचर चन्द्र ${h}वें भाव में — चन्द्र बल शुद्ध।` };
    }
    if ([4, 8, 12].includes(h)) {
      return { house: h, verdict: 'अशुद्ध', noteHi: `${whoHi} की राशि से गोचर चन्द्र ${h}वें (चतुर्थ/अष्टम/द्वादश) भाव में — चन्द्र बल अशुद्ध।` };
    }
    return { house: h, verdict: 'पूजा आवश्यक', noteHi: `${whoHi} की राशि से गोचर चन्द्र ${h}वें भाव में — चन्द्र शांति पूजा उपरांत ग्राह्य।` };
  };

  const boyChandra = evalChandra(boyMoonSign, 'वर');
  const girlChandra = evalChandra(girlMoonSign, 'कन्या');

  let chandraVerdict = 'शुद्ध';
  if (boyChandra.verdict === 'अशुद्ध' || girlChandra.verdict === 'अशुद्ध') {
    chandraVerdict = 'अशुद्ध';
  } else if (boyChandra.verdict === 'पूजा आवश्यक' || girlChandra.verdict === 'पूजा आवश्यक') {
    chandraVerdict = 'पूजा आवश्यक';
  }

  const reshaReasons = [];
  if (boyChandra.house === 8 || girlChandra.house === 8) reshaReasons.push('अष्टम चन्द्र (मृत्यु/घातक रेषा)');
  if (boyChandra.house === 4 || boyChandra.house === 12 || girlChandra.house === 4 || girlChandra.house === 12) reshaReasons.push('चतुर्थ/द्वादश चन्द्र रेषा');
  if (suryaVerdict === 'अशुद्ध' && guruVerdict === 'अशुद्ध') reshaReasons.push('सूर्य-गुरु दोनों अशुद्ध (त्रिबल रेषा दोष)');
  const mutualRel = relHouse(boyMoonSign, girlMoonSign);
  if ([6, 8].includes(mutualRel)) reshaReasons.push('वर-कन्या राशि षडाष्टक (6-8) स्थिति');

  let reshaVerdict = 'शुद्ध';
  if (reshaReasons.some(r => r.includes('अष्टम') || r.includes('त्रिबल') || r.includes('चतुर्थ/द्वादश'))) {
    reshaVerdict = 'अशुद्ध';
  } else if (reshaReasons.length > 0) {
    reshaVerdict = 'पूजा आवश्यक';
  }

  const allVerdicts = [suryaVerdict, guruVerdict, chandraVerdict, reshaVerdict];
  let overallVerdict = 'शुद्ध';
  if (allVerdicts.includes('अशुद्ध')) overallVerdict = 'अशुद्ध';
  else if (allVerdicts.includes('पूजा आवश्यक')) overallVerdict = 'पूजा आवश्यक';

  return {
    overallVerdict,
    transits: {
      sunSign: transitSunSign,
      sunSignHi: SIGN_NAMES_HI[transitSunSign],
      jupiterSign: transitJupiterSign,
      jupiterSignHi: SIGN_NAMES_HI[transitJupiterSign],
      moonSign: transitMoonSign,
      moonSignHi: SIGN_NAMES_HI[transitMoonSign]
    },
    suryaBala: {
      for: 'वर (Groom)',
      natalMoonSignHi: SIGN_NAMES_HI[boyMoonSign],
      houseFromMoon: suryaHouse,
      verdict: suryaVerdict,
      noteHi: suryaNoteHi
    },
    guruBala: {
      for: 'कन्या (Bride)',
      natalMoonSignHi: SIGN_NAMES_HI[girlMoonSign],
      houseFromMoon: guruHouse,
      verdict: guruVerdict,
      noteHi: guruNoteHi
    },
    chandraBala: {
      for: 'वर एवं कन्या दोनों',
      verdict: chandraVerdict,
      boy: boyChandra,
      girl: girlChandra
    },
    reshaCheck: {
      hasResha: reshaReasons.length > 0,
      verdict: reshaVerdict,
      reasonsHi: reshaReasons.length ? reshaReasons : ['कोई रेषा दोष नहीं']
    }
  };
}

function evalChandraBalArray(natalRashiNum, transitRashiNums) {
  const nums = Array.isArray(transitRashiNums) && transitRashiNums.length ? transitRashiNums : [1];
  const entries = nums.map(tr => {
    const house = relHouse(natalRashiNum, tr);
    let status = 'मध्यम';
    if ([1, 3, 6, 7, 10, 11].includes(house)) status = 'शुभ';
    else if ([4, 8, 12].includes(house)) status = 'अशुभ';
    return { transitRashi: tr, transitRashiHi: SIGN_NAMES_HI[tr], house, status };
  });

  const hasShubh = entries.some(e => e.status === 'शुभ');
  const hasMadhyam = entries.some(e => e.status === 'मध्यम');
  const hasAshubh = entries.some(e => e.status === 'अशुभ');
  const allAshubh = entries.every(e => e.status === 'अशुभ');

  let status = 'शुभ';
  if (allAshubh) status = 'वर्जित';
  else if (hasAshubh) status = 'संधि-परिहार';
  else if (!hasShubh && hasMadhyam) status = 'मध्यम';
  else if (hasShubh && hasMadhyam) status = 'शुभ';

  return {
    houses: entries.map(e => e.house),
    entries,
    status,
    has4812: hasAshubh,
    all4812: allAshubh,
    isTransition: nums.length > 1
  };
}

function evalSuryaBal(boyRashiNum, transitSuryaNums) {
  const nums = Array.isArray(transitSuryaNums) && transitSuryaNums.length ? transitSuryaNums : [1];
  const tr = nums[0];
  const house = relHouse(boyRashiNum, tr);
  let status = 'मध्यम';
  if ([3, 6, 10, 11].includes(house)) status = 'शुभ';
  else if ([4, 8, 12].includes(house)) status = 'वर्जित';
  return { house, transitRashi: tr, transitRashiHi: SIGN_NAMES_HI[tr], status, is4812: [4, 8, 12].includes(house) };
}

function evalGuruBal(girlRashiNum, transitGuruNums) {
  const nums = Array.isArray(transitGuruNums) && transitGuruNums.length ? transitGuruNums : [1];
  const tr = nums[0];
  const house = relHouse(girlRashiNum, tr);
  let status = 'मध्यम';
  if ([2, 5, 7, 9, 11].includes(house)) status = 'शुभ';
  else if ([4, 8, 12].includes(house)) status = 'वर्जित';
  return { house, transitRashi: tr, transitRashiHi: SIGN_NAMES_HI[tr], status, is4812: [4, 8, 12].includes(house) };
}

function evalTaraBal(janmaNakNum, muhuratNakHi, muhuratNakEn) {
  if (!janmaNakNum) {
    return { available: false, taraNum: null, nameHi: 'अज्ञात', auspicious: true, noteHi: 'जन्म नक्षत्र अनुपलब्ध' };
  }
  const mNak = resolveNakshatraNumFromValue(muhuratNakHi) || resolveNakshatraNumFromValue(muhuratNakEn);
  if (!mNak) {
    return { available: false, taraNum: null, nameHi: 'अज्ञात', auspicious: true, noteHi: 'मुहूर्त नक्षत्र अनुपलब्ध' };
  }
  const diff = ((mNak - janmaNakNum + 27) % 27) + 1;
  const taraNum = ((diff - 1) % 9) + 1;
  const info = TARA_INFO[taraNum];
  return {
    available: true,
    taraNum,
    nameHi: info.nameHi,
    nameEn: info.nameEn,
    auspicious: info.auspicious,
    isBad: !info.auspicious,
    noteHi: info.noteHi
  };
}

/**
 * Evaluate all 104 Vivah Muhurats (Samvat 2083-2084) against both Var & Vadhu charts
 */
function evaluateCoupleVivahMuhurats(boyChart, girlChart, options = {}) {
  const boy = extractMoonDetails(boyChart, 'boyChart');
  const girl = extractMoonDetails(girlChart, 'girlChart');

  const amanyByDate = new Map();
  for (const item of (VIVAH_DATA.amany_doshyukt_muhurats_2083 || [])) {
    if (!amanyByDate.has(item.date_iso)) amanyByDate.set(item.date_iso, []);
    amanyByDate.get(item.date_iso).push(item);
  }

  let uttamCount = 0;
  let grahyCount = 0;
  let varjitCount = 0;
  let amanyCrossCheckedCount = 0;

  const evaluated = (VIVAH_DATA.muhurats || []).map(m => {
    const chandraNums = m.gochar?.chandra?.rashi_num || [];
    const suryaNums = m.gochar?.surya?.rashi_num || [];
    const guruNums = m.gochar?.guru?.rashi_num || [];

    const varChandra = evalChandraBalArray(boy.rashiNum, chandraNums);
    const vadhuChandra = evalChandraBalArray(girl.rashiNum, chandraNums);
    const varSurya = evalSuryaBal(boy.rashiNum, suryaNums);
    const vadhuGuru = evalGuruBal(girl.rashiNum, guruNums);
    const varTara = evalTaraBal(boy.nakshatraNum, m.nakshatra_hi, m.nakshatra_en);
    const vadhuTara = evalTaraBal(girl.nakshatraNum, m.nakshatra_hi, m.nakshatra_en);

    const amanyMatches = amanyByDate.get(m.date_iso) || [];
    if (amanyMatches.length) amanyCrossCheckedCount++;

    const pariharNotes = [];
    if (varChandra.status === 'मध्यम') pariharNotes.push(`वर चन्द्र ${varChandra.houses.join('/')} (चन्द्र शांति)`);
    if (vadhuChandra.status === 'मध्यम') pariharNotes.push(`वधू चन्द्र ${vadhuChandra.houses.join('/')} (चन्द्र शांति)`);
    if (varChandra.status === 'संधि-परिहार') pariharNotes.push(`वर चन्द्र संधि (${varChandra.houses.join('/')}) — शुद्ध अंश काल चुनें`);
    if (vadhuChandra.status === 'संधि-परिहार') pariharNotes.push(`वधू चन्द्र संधि (${vadhuChandra.houses.join('/')}) — शुद्ध अंश काल चुनें`);
    if (varSurya.status === 'मध्यम') pariharNotes.push(`वर सूर्य ${varSurya.house} (सूर्य पूजा)`);
    if (varSurya.is4812) pariharNotes.push(`वर सूर्य ${varSurya.house} (4/8/12 — सूर्य शांति परिहार)`);
    if (vadhuGuru.status === 'मध्यम') pariharNotes.push(`वधू गुरु ${vadhuGuru.house} (पीली पूजा)`);
    if (vadhuGuru.is4812) pariharNotes.push(`वधू गुरु ${vadhuGuru.house} (4/8/12 — गुरु शांति/दान)`);
    if (varTara.isBad) pariharNotes.push(`वर ${varTara.nameHi} तारा (${varTara.taraNum})`);
    if (vadhuTara.isBad) pariharNotes.push(`वधू ${vadhuTara.nameHi} तारा (${vadhuTara.taraNum})`);
    if (amanyMatches.length) {
      pariharNotes.push(`तिथि-नक्षत्र सावधानी: ${amanyMatches.map(a => `${a.tithi_nakshatra_hi} (${a.reason_hi})`).join('; ')}`);
    }

    let verdict = 'उत्तम';
    let verdictKey = 'uttam';

    if (
      varChandra.all4812 ||
      vadhuChandra.all4812 ||
      (varSurya.is4812 && vadhuGuru.is4812) ||
      (varTara.taraNum === 7 && vadhuTara.taraNum === 7)
    ) {
      verdict = 'वर्जित';
      verdictKey = 'varjit';
      varjitCount++;
    } else if (
      varChandra.has4812 ||
      vadhuChandra.has4812 ||
      varSurya.is4812 ||
      vadhuGuru.is4812 ||
      varTara.isBad ||
      vadhuTara.isBad
    ) {
      verdict = 'ग्राह्य (परिहार सहित)';
      verdictKey = 'grahy';
      grahyCount++;
    } else {
      verdict = 'उत्तम';
      verdictKey = 'uttam';
      uttamCount++;
    }

    return {
      ...m,
      categoryLabelHi: CATEGORY_LABELS_HI[m.category] || m.category,
      varBal: {
        chandra: varChandra,
        surya: varSurya,
        tara: varTara
      },
      vadhuBal: {
        chandra: vadhuChandra,
        guru: vadhuGuru,
        tara: vadhuTara
      },
      amanyMatches,
      hasAmanyWarning: amanyMatches.length > 0,
      pariharNotes,
      verdict,
      verdictKey
    };
  });

  let filtered = evaluated;
  if (options.category) {
    filtered = filtered.filter(m => m.category === options.category);
  }
  if (options.verdictKey) {
    filtered = filtered.filter(m => m.verdictKey === options.verdictKey);
  }

  return {
    datasetTitle: VIVAH_DATA.dataset_title,
    sourcePanchang: VIVAH_DATA.source_panchang,
    vikramSamvatRange: VIVAH_DATA.vikram_samvat_range,
    summary: {
      totalMuhurats: evaluated.length,
      uttamCount,
      grahyCount,
      varjitCount,
      amanyCrossCheckedCount,
      varjitKalanshCount: (VIVAH_DATA.varjit_kalansh_2083 || []).length,
      amanyTotalCount: (VIVAH_DATA.amany_doshyukt_muhurats_2083 || []).length,
      boy,
      girl
    },
    muhurats: filtered,
    varjitKalansh: VIVAH_DATA.varjit_kalansh_2083 || [],
    specialRules: VIVAH_DATA.special_rules || {},
    amanyDates: VIVAH_DATA.amany_doshyukt_muhurats_2083 || []
  };
}

const AUSPICIOUS_VIVAH_NAKSHATRAS = [
  'रोहिणी', 'मृगशिरा', 'मघा', 'उत्तरा फाल्गुनी', 'हस्त',
  'स्वाति', 'अनुराधा', 'मूल', 'उत्तराषाढ़ा', 'उत्तरा भाद्रपद', 'रेवती'
];

const AUSPICIOUS_VIVAH_TITHIS = [
  'द्वितीया (2)', 'तृतीया (3)', 'पंचमी (5)', 'सप्तमी (7)',
  'दशमी (10)', 'एकादशी (11)', 'त्रयोदशी (13)'
];

const VIVAH_WINDOWS_2026_2027 = {
  2026: {
    blockedPeriods: (VIVAH_DATA.varjit_kalansh_2083 || [])
      .filter(v => v.start_iso.startsWith('2026'))
      .map(v => ({ nameHi: v.name_hi, start: v.start_iso, end: v.end_iso, reasonHi: v.detail_hi })),
    windows: [
      {
        monthHi: 'अप्रैल – जुलाई 2026 (देवशयन पूर्व)',
        start: '2026-04-20',
        end: '2026-07-09',
        nakshatras: ['रोहिणी', 'मृगशिरा', 'मघा', 'उत्तरा फाल्गुनी', 'हस्त', 'उत्तराषाढ़ा', 'रेवती'],
        tithis: ['द्वितीया (2)', 'तृतीया (3)', 'पंचमी (5)', 'सप्तमी (7)', 'दशमी (10)', 'त्रयोदशी (13)'],
        noteHi: 'निर्णय सागर पंचांग संवत् 2083 के ग्रीष्मकालीन शुद्ध विवाह मुहूर्त।'
      },
      {
        monthHi: 'नवंबर – दिसंबर 2026 (देवउठनी के बाद)',
        start: '2026-11-21',
        end: '2026-12-12',
        nakshatras: ['रोहिणी', 'मृगशिरा', 'उत्तरा फाल्गुनी', 'हस्त', 'स्वाति', 'अनुराधा', 'रेवती'],
        tithis: ['द्वितीया (2)', 'तृतीया (3)', 'पंचमी (5)', 'दशमी (10)', 'एकादशी (11)', 'त्रयोदशी (13)'],
        noteHi: 'देवउठनी एकादशी के बाद धनु खरमास से पूर्व के विवाह मुहूर्त।'
      }
    ]
  },
  2027: {
    blockedPeriods: (VIVAH_DATA.varjit_kalansh_2083 || [])
      .filter(v => v.end_iso.startsWith('2027'))
      .map(v => ({ nameHi: v.name_hi, start: v.start_iso, end: v.end_iso, reasonHi: v.detail_hi })),
    windows: [
      {
        monthHi: 'जनवरी – मार्च 2027 (संवत् 2083)',
        start: '2027-01-25',
        end: '2027-03-11',
        nakshatras: ['रोहिणी', 'मृगशिरा', 'उत्तरा फाल्गुनी', 'हस्त', 'स्वाति', 'अनुराधा', 'रेवती'],
        tithis: ['द्वितीया (2)', 'तृतीया (3)', 'पंचमी (5)', 'सप्तमी (7)', 'दशमी (10)', 'एकादशी (11)'],
        noteHi: 'मकर संक्रांति के पश्चात माघ-फाल्गुन के शुद्ध मुहूर्त।'
      },
      {
        monthHi: 'अप्रैल – जुलाई 2027 (सांकेतिक संवत् 2084)',
        start: '2027-04-19',
        end: '2027-07-12',
        nakshatras: ['रोहिणी', 'मृगशिरा', 'मघा', 'उत्तरा फाल्गुनी', 'हस्त', 'उत्तराषाढ़ा', 'उत्तरा भाद्रपद'],
        tithis: ['द्वितीया (2)', 'तृतीया (3)', 'पंचमी (5)', 'सप्तमी (7)', 'दशमी (10)', 'त्रयोदशी (13)'],
        noteHi: 'संवत् 2084 के सांकेतिक वैशाख-आषाढ़ विवाह लग्न।'
      }
    ]
  }
};

function findUpcomingVivahWindows(year) {
  if (year && VIVAH_WINDOWS_2026_2027[year]) {
    return {
      year,
      auspiciousNakshatras: AUSPICIOUS_VIVAH_NAKSHATRAS,
      auspiciousTithis: AUSPICIOUS_VIVAH_TITHIS,
      avoidRulesHi: 'रिक्त तिथि (4, 9, 14), अमावस्या, पूर्णिमा, गुरु/शुक्र अस्त, खरमास तथा चातुर्मास वर्जित।',
      ...VIVAH_WINDOWS_2026_2027[year]
    };
  }
  return {
    yearsSupported: [2026, 2027],
    auspiciousNakshatras: AUSPICIOUS_VIVAH_NAKSHATRAS,
    auspiciousTithis: AUSPICIOUS_VIVAH_TITHIS,
    avoidRulesHi: 'रिक्त तिथि (4, 9, 14), अमावस्या, पूर्णिमा, गुरु/शुक्र अस्त, खरमास तथा चातुर्मास वर्जित।',
    byYear: VIVAH_WINDOWS_2026_2027
  };
}

module.exports = {
  computeTribalShuddhi,
  findUpcomingVivahWindows,
  evaluateCoupleVivahMuhurats,
  extractMoonDetails,
  AUSPICIOUS_VIVAH_NAKSHATRAS,
  AUSPICIOUS_VIVAH_TITHIS
};

  };
  root.TSJ_ENGINES = {
    require: _require,
    vedic: _require('./vedic-engine'),
    shastra: _require('./shastra-calc'),
    phase4: _require('./phase4-calc'),
    cities: _require('./cities-in'),
    timing: _require('./timing-radar'),
    xml: _require('./birthdata-xml'),
    shabdKosh: _require('./shabd-kosh-data'),
    classicReport: _require('./classic-report-calc'),
    dashaJaimini: _require('./classic-dasha-jaimini'),
    kpLalKitab: _require('./classic-kp-lalkitab'),
    sangyaVichar: _require('./sangya-vichar'),
    bhavaSiddhi: _require('./bhava-siddhi-engine'),
    strengthVarga: _require('./faladesh-strength-varga-active'),
    muhurtaVivah: _require('./muhurta-vivah')
  };
})(typeof window !== 'undefined' ? window : globalThis);