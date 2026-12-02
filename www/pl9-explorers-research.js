'use strict';
/**
 * Shreeji Jyotish Kendra — Parashara's Light 9.0 Mode Integration
 * Agent 7: Interactive Right-Click Explorers, Chart DB Research & Classical Library
 *
 * Production-ready Browser + Node UMD module exposing:
 *   - window.Pl9ExplorersResearch (browser)
 *   - module.exports (Node / CommonJS)
 *
 * STRICTLY READ-ONLY over unified-sutras.json (4,684 sutras) and guruji-lessons.json (566 lessons).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (typeof root !== 'undefined' && root) {
    root.Pl9ExplorersResearch = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {

  // ============================================================================
  // 1. CORE VEDIC REFERENCE CONSTANTS (GRAHAS, RASHIS, BHAVAS, NAKSHATRAS, VARGAS, D60)
  // ============================================================================

  const PLANET_ORDER = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const VIMSHOTTARI_ORDER = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
  const VIMSHOTTARI_YEARS = { Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17 };

  const GRAHA_DATA = {
    Su: {
      code: 'Su', en: 'Sun', hi: 'सूर्य', shortHi: 'सू', glyph: '☉',
      nature: 'Krura (Natural Malefic)', natureHi: 'क्रूर ग्रह',
      element: 'Agni (Fire)', guna: 'Sattva', varna: 'Kshatriya', direction: 'East',
      gender: 'Male', deity: 'Agni / Lord Shiva / Surya Narayana',
      gemstone: 'Ruby (Manikya)', metal: 'Copper / Gold',
      karakaFor: ['Soul (Atma)', 'Father', 'Authority & Government', 'Vitality', 'Leadership', 'Bones & Right Eye'],
      karakaForHi: ['आत्मा', 'पिता', 'शासन एवं प्रतिष्ठा', 'तेज व प्राणशक्ति', 'नेतृत्व', 'हड्डियाँ व दाहिनी आँख'],
      ownSigns: [5], moolatrikona: { sign: 5, start: 0, end: 20 },
      exaltation: { sign: 1, degree: 10 }, debilitation: { sign: 7, degree: 10 },
      friends: ['Mo', 'Ma', 'Ju'], neutrals: ['Me'], enemies: ['Ve', 'Sa'],
      specialAspects: [], avgDailyMotion: 0.9856,
      classicalRef: 'BPHS Ch. 3 (Graha Swarupa), Phaladeepika Ch. 2'
    },
    Mo: {
      code: 'Mo', en: 'Moon', hi: 'चन्द्रमा', shortHi: 'चं', glyph: '☽',
      nature: 'Saumya (Natural Benefic when Waxing)', natureHi: 'सौम्य (शुक्ल पक्ष में शुभ)',
      element: 'Jala (Water)', guna: 'Sattva', varna: 'Vaishya', direction: 'North-West',
      gender: 'Female', deity: 'Varuna / Goddess Parvati',
      gemstone: 'Pearl (Moti)', metal: 'Silver',
      karakaFor: ['Mind (Manas)', 'Mother', 'Emotions', 'Public & Liquids', 'Nourishment', 'Blood & Left Eye'],
      karakaForHi: ['मन', 'माता', 'भावनाएँ', 'जनसंपर्क व जल तत्व', 'पोषण', 'रक्त व बाईं आँख'],
      ownSigns: [4], moolatrikona: { sign: 2, start: 3, end: 30 },
      exaltation: { sign: 2, degree: 3 }, debilitation: { sign: 8, degree: 3 },
      friends: ['Su', 'Me'], neutrals: ['Ma', 'Ju', 'Ve', 'Sa'], enemies: [],
      specialAspects: [], avgDailyMotion: 13.1764,
      classicalRef: 'BPHS Ch. 3, Phaladeepika Ch. 2, Saravali Ch. 4'
    },
    Ma: {
      code: 'Ma', en: 'Mars', hi: 'मंगल', shortHi: 'मं', glyph: '♂',
      nature: 'Krura (Natural Malefic)', natureHi: 'क्रूर / पाप ग्रह',
      element: 'Agni (Fire)', guna: 'Tamas', varna: 'Kshatriya', direction: 'South',
      gender: 'Male', deity: 'Kartikeya / Hanuman',
      gemstone: 'Red Coral (Moonga)', metal: 'Copper',
      karakaFor: ['Courage & Valor', 'Younger Siblings', 'Land & Property', 'Engineering & Surgery', 'Marrow & Blood'],
      karakaForHi: ['पराक्रम व साहस', 'छोटे भाई-बहन', 'भूमि व अचल संपत्ति', 'तकनीक व शल्यचिकित्सा', 'मज्जा व रक्त'],
      ownSigns: [1, 8], moolatrikona: { sign: 1, start: 0, end: 12 },
      exaltation: { sign: 10, degree: 28 }, debilitation: { sign: 4, degree: 28 },
      friends: ['Su', 'Mo', 'Ju'], neutrals: ['Ve', 'Sa'], enemies: ['Me'],
      specialAspects: [4, 8], avgDailyMotion: 0.524,
      classicalRef: 'BPHS Ch. 3 & Ch. 26 (Graha Drishti), Phaladeepika Ch. 2'
    },
    Me: {
      code: 'Me', en: 'Mercury', hi: 'बुध', shortHi: 'बु', glyph: '☿',
      nature: 'Saumya (Benefic unless associated with Malefics)', natureHi: 'सौम्य (संगति अनुसार फलदायी)',
      element: 'Prithvi (Earth)', guna: 'Rajas', varna: 'Vaishya', direction: 'North',
      gender: 'Neutral', deity: 'Lord Vishnu',
      gemstone: 'Emerald (Panna)', metal: 'Brass / Bronze',
      karakaFor: ['Intellect (Buddhi)', 'Speech & Communication', 'Trade & Commerce', 'Mathematics & Writing', 'Skin & Nerves'],
      karakaForHi: ['बुद्धि', 'वाणी व संवाद', 'व्यापार व वाणिज्य', 'गणित व लेखन', 'त्वचा व स्नायुतंत्र'],
      ownSigns: [3, 6], moolatrikona: { sign: 6, start: 15, end: 20 },
      exaltation: { sign: 6, degree: 15 }, debilitation: { sign: 12, degree: 15 },
      friends: ['Su', 'Ve'], neutrals: ['Ma', 'Ju', 'Sa'], enemies: ['Mo'],
      specialAspects: [], avgDailyMotion: 1.383,
      classicalRef: 'BPHS Ch. 3, Phaladeepika Ch. 2'
    },
    Ju: {
      code: 'Ju', en: 'Jupiter', hi: 'बृहस्पति', shortHi: 'गु', glyph: '♃',
      nature: 'Param Saumya (Greatest Natural Benefic)', natureHi: 'परम शुभ ग्रह (देवगुरु)',
      element: 'Akasha (Ether)', guna: 'Sattva', varna: 'Brahmin', direction: 'North-East',
      gender: 'Male', deity: 'Indra / Lord Dakshinamurti / Brihaspati',
      gemstone: 'Yellow Sapphire (Pukhraj)', metal: 'Gold',
      karakaFor: ['Wisdom & Dharma', 'Children (Putra)', 'Wealth & Fortune', 'Guru & Higher Education', 'Husband (female chart)', 'Liver & Fat'],
      karakaForHi: ['ज्ञान व धर्म', 'संतान', 'धन व सौभाग्य', 'गुरु व उच्च शिक्षा', 'पति सुख', 'यकृत व मेद'],
      ownSigns: [9, 12], moolatrikona: { sign: 9, start: 0, end: 10 },
      exaltation: { sign: 4, degree: 5 }, debilitation: { sign: 10, degree: 5 },
      friends: ['Su', 'Mo', 'Ma'], neutrals: ['Sa'], enemies: ['Me', 'Ve'],
      specialAspects: [5, 9], avgDailyMotion: 0.0831,
      classicalRef: 'BPHS Ch. 3 & Ch. 26, Phaladeepika Ch. 2'
    },
    Ve: {
      code: 'Ve', en: 'Venus', hi: 'शुक्र', shortHi: 'शु', glyph: '♀',
      nature: 'Saumya (Natural Benefic)', natureHi: 'शुभ ग्रह (दैत्यगुरु)',
      element: 'Jala (Water)', guna: 'Rajas', varna: 'Brahmin', direction: 'South-East',
      gender: 'Female', deity: 'Goddess Lakshmi / Shachi',
      gemstone: 'Diamond (Heera) / Opal', metal: 'Silver / Platinum',
      karakaFor: ['Spouse & Marriage', 'Luxury & Vehicles', 'Arts & Aesthetics', 'Sensual Pleasure', 'Reproductive Vitality'],
      karakaForHi: ['विवाह व जीवनसाथी', 'वाहन व ऐश्वर्य', 'कला व सौंदर्य', 'भौतिक सुख', 'शुक्र धातु'],
      ownSigns: [2, 7], moolatrikona: { sign: 7, start: 0, end: 15 },
      exaltation: { sign: 12, degree: 27 }, debilitation: { sign: 6, degree: 27 },
      friends: ['Me', 'Sa'], neutrals: ['Ma', 'Ju'], enemies: ['Su', 'Mo'],
      specialAspects: [], avgDailyMotion: 1.2,
      classicalRef: 'BPHS Ch. 3, Phaladeepika Ch. 2'
    },
    Sa: {
      code: 'Sa', en: 'Saturn', hi: 'शनि', shortHi: 'श', glyph: '♄',
      nature: 'Krura (Natural Malefic)', natureHi: 'क्रूर / न्याय कारक ग्रह',
      element: 'Vayu (Air)', guna: 'Tamas', varna: 'Shudra', direction: 'West',
      gender: 'Neutral', deity: 'Brahma / Yama / Lord Shani',
      gemstone: 'Blue Sapphire (Neelam)', metal: 'Iron',
      karakaFor: ['Longevity (Ayush)', 'Karma & Discipline', 'Service & Labor', 'Sorrow & Delays', 'Detachment', 'Joints & Sinews'],
      karakaForHi: ['आयुष्य', 'कर्म व अनुशासन', 'सेवा व श्रम', 'संघर्ष व विलंब', 'वैराग्य', 'स्नायु व संधियाँ'],
      ownSigns: [10, 11], moolatrikona: { sign: 11, start: 0, end: 20 },
      exaltation: { sign: 7, degree: 20 }, debilitation: { sign: 1, degree: 20 },
      friends: ['Me', 'Ve'], neutrals: ['Ju'], enemies: ['Su', 'Mo', 'Ma'],
      specialAspects: [3, 10], avgDailyMotion: 0.0335,
      classicalRef: 'BPHS Ch. 3 & Ch. 26, Phaladeepika Ch. 2'
    },
    Ra: {
      code: 'Ra', en: 'Rahu', hi: 'राहु', shortHi: 'रा', glyph: '☊',
      nature: 'Chhaya Krura (Shadow Malefic)', natureHi: 'छाया क्रूर ग्रह',
      element: 'Vayu (Air)', guna: 'Tamas', varna: 'Mleccha / Outcaste', direction: 'South-West',
      gender: 'Neutral', deity: 'Goddess Durga / Sarpa',
      gemstone: 'Hessonite (Gomed)', metal: 'Lead / Ashtadhatu',
      karakaFor: ['Worldly Ambition & Innovation', 'Foreign Lands', 'Unconventional Paths', 'Paternal Grandfather', 'Illusion & Research'],
      karakaForHi: ['महत्वाकांक्षा व नवाचार', 'विदेश यात्रा', 'अपरंपरागत मार्ग', 'दादा (पितामह)', 'माया व गहन शोध'],
      ownSigns: [11], moolatrikona: { sign: 6, start: 0, end: 30 },
      exaltation: { sign: 2, degree: 20 }, debilitation: { sign: 8, degree: 20 },
      friends: ['Ve', 'Sa', 'Me'], neutrals: ['Ju'], enemies: ['Su', 'Mo', 'Ma'],
      specialAspects: [5, 9], avgDailyMotion: -0.05295,
      classicalRef: 'BPHS Ch. 3 & Ch. 47 (Rahu-Ketu Phala), Uttara Kalamrita'
    },
    Ke: {
      code: 'Ke', en: 'Ketu', hi: 'केतु', shortHi: 'के', glyph: '☋',
      nature: 'Chhaya Krura (Moksha Karaka)', natureHi: 'छाया ग्रह (मोक्ष कारक)',
      element: 'Agni (Fire)', guna: 'Tamas', varna: 'Mleccha / Ascetic', direction: 'North-West',
      gender: 'Neutral', deity: 'Lord Ganesha / Chitragupta',
      gemstone: "Cat's Eye (Lehsunia)", metal: 'Iron / Mixed',
      karakaFor: ['Moksha & Spirituality', 'Detachment & Intuition', 'Occult & Jyotish', 'Maternal Grandfather', 'Past-Life Karma'],
      karakaForHi: ['मोक्ष व आध्यात्मिकता', 'वैराग्य व अंतर्ज्ञान', 'गूढ़ विद्या व ज्योतिष', 'नाना (मातामह)', 'पूर्वजन्म कर्म'],
      ownSigns: [8], moolatrikona: { sign: 12, start: 0, end: 30 },
      exaltation: { sign: 8, degree: 20 }, debilitation: { sign: 2, degree: 20 },
      friends: ['Ma', 'Ju', 'Ve'], neutrals: ['Me', 'Sa'], enemies: ['Su', 'Mo'],
      specialAspects: [5, 9], avgDailyMotion: -0.05295,
      classicalRef: 'BPHS Ch. 3 & Ch. 47, Uttara Kalamrita'
    }
  };

  const RASHI_DATA = [
    { num: 1, code: 'ARIES', en: 'Aries', hi: 'मेष', glyph: '♈', lord: 'Ma', element: 'Agni (Fire)', modality: 'Chara (Movable)', gender: 'Male', direction: 'East', rising: 'Prishthodaya', bodyPart: 'Head', guna: 'Rajas' },
    { num: 2, code: 'TAURUS', en: 'Taurus', hi: 'वृषभ', glyph: '♉', lord: 'Ve', element: 'Prithvi (Earth)', modality: 'Sthira (Fixed)', gender: 'Female', direction: 'South', rising: 'Prishthodaya', bodyPart: 'Face & Neck', guna: 'Rajas' },
    { num: 3, code: 'GEMINI', en: 'Gemini', hi: 'मिथुन', glyph: '♊', lord: 'Me', element: 'Vayu (Air)', modality: 'Dwiswabhava (Dual)', gender: 'Male', direction: 'West', rising: 'Shirshodaya', bodyPart: 'Shoulders & Arms', guna: 'Rajas' },
    { num: 4, code: 'CANCER', en: 'Cancer', hi: 'कर्क', glyph: '♋', lord: 'Mo', element: 'Jala (Water)', modality: 'Chara (Movable)', gender: 'Female', direction: 'North', rising: 'Prishthodaya', bodyPart: 'Chest & Heart', guna: 'Sattva' },
    { num: 5, code: 'LEO', en: 'Leo', hi: 'सिंह', glyph: '♌', lord: 'Su', element: 'Agni (Fire)', modality: 'Sthira (Fixed)', gender: 'Male', direction: 'East', rising: 'Shirshodaya', bodyPart: 'Upper Abdomen & Spine', guna: 'Sattva' },
    { num: 6, code: 'VIRGO', en: 'Virgo', hi: 'कन्या', glyph: '♍', lord: 'Me', element: 'Prithvi (Earth)', modality: 'Dwiswabhava (Dual)', gender: 'Female', direction: 'South', rising: 'Shirshodaya', bodyPart: 'Waist & Intestines', guna: 'Tamas' },
    { num: 7, code: 'LIBRA', en: 'Libra', hi: 'तुला', glyph: '♎', lord: 'Ve', element: 'Vayu (Air)', modality: 'Chara (Movable)', gender: 'Male', direction: 'West', rising: 'Shirshodaya', bodyPart: 'Lower Abdomen & Kidneys', guna: 'Rajas' },
    { num: 8, code: 'SCORPIO', en: 'Scorpio', hi: 'वृश्चिक', glyph: '♏', lord: 'Ma', element: 'Jala (Water)', modality: 'Sthira (Fixed)', gender: 'Female', direction: 'North', rising: 'Shirshodaya', bodyPart: 'Pelvis & Generative Organs', guna: 'Tamas' },
    { num: 9, code: 'SAGITTARIUS', en: 'Sagittarius', hi: 'धनु', glyph: '♐', lord: 'Ju', element: 'Agni (Fire)', modality: 'Dwiswabhava (Dual)', gender: 'Male', direction: 'East', rising: 'Prishthodaya', bodyPart: 'Thighs & Hips', guna: 'Sattva' },
    { num: 10, code: 'CAPRICORN', en: 'Capricorn', hi: 'मकर', glyph: '♑', lord: 'Sa', element: 'Prithvi (Earth)', modality: 'Chara (Movable)', gender: 'Female', direction: 'South', rising: 'Prishthodaya', bodyPart: 'Knees', guna: 'Tamas' },
    { num: 11, code: 'AQUARIUS', en: 'Aquarius', hi: 'कुंभ', glyph: '♒', lord: 'Sa', element: 'Vayu (Air)', modality: 'Sthira (Fixed)', gender: 'Male', direction: 'West', rising: 'Shirshodaya', bodyPart: 'Calves & Ankles', guna: 'Tamas' },
    { num: 12, code: 'PISCES', en: 'Pisces', hi: 'मीन', glyph: '♓', lord: 'Ju', element: 'Jala (Water)', modality: 'Dwiswabhava (Dual)', gender: 'Female', direction: 'North', rising: 'Ubhayodaya', bodyPart: 'Feet', guna: 'Sattva' }
  ];

  const BHAVA_DATA = [
    { num: 1, sanskrit: 'Tanu', hi: 'प्रथम (तनु भाव)', categories: ['Kendra', 'Trikona'], karakas: ['Su'], significationsEn: ['Self & Physical Body', 'Vitality & Appearance', 'Temperament', 'Overall Life Direction'], significationsHi: ['शरीर व स्वास्थ्य', 'व्यक्तित्व व स्वभाव', 'आत्मबल', 'जीवन की मुख्य दिशा'] },
    { num: 2, sanskrit: 'Dhana', hi: 'द्वितीय (धन भाव)', categories: ['Panaphara', 'Maraka'], karakas: ['Ju'], significationsEn: ['Accumulated Wealth', 'Family (Kutumba)', 'Speech & Food', 'Right Eye & Early Education'], significationsHi: ['संचित धन', 'कुटुंब व परिवार', 'वाणी व खानपान', 'प्रारंभिक शिक्षा'] },
    { num: 3, sanskrit: 'Sahaja', hi: 'तृतीय (सहज/पराक्रम भाव)', categories: ['Apoklima', 'Upachaya'], karakas: ['Ma'], significationsEn: ['Courage & Initiative', 'Younger Siblings', 'Short Journeys', 'Communication & Skills'], significationsHi: ['पराक्रम व साहस', 'छोटे भाई-बहन', 'छोटी यात्राएँ', 'कौशल व लेखन'] },
    { num: 4, sanskrit: 'Sukha', hi: 'चतुर्थ (सुख भाव)', categories: ['Kendra'], karakas: ['Mo', 'Me'], significationsEn: ['Mother & Domestic Peace', 'Home, Land & Vehicles', 'Emotional Happiness', 'Formal Education'], significationsHi: ['माता व गृहसुख', 'भवन, भूमि व वाहन', 'मानसिक शांति', 'शैक्षणिक आधार'] },
    { num: 5, sanskrit: 'Putra', hi: 'पंचम (पुत्र/विद्या भाव)', categories: ['Trikona', 'Panaphara'], karakas: ['Ju'], significationsEn: ['Children & Progeny', 'Intelligence & Creativity', 'Purva Punya (Past Merit)', 'Mantra & Speculation'], significationsHi: ['संतान सुख', 'बुद्धि व सृजनशीलता', 'पूर्व पुण्य', 'मंत्र सिद्धि व उच्च विद्या'] },
    { num: 6, sanskrit: 'Ari', hi: 'षष्ठ (रिपु/रोग भाव)', categories: ['Dusthana', 'Upachaya', 'Apoklima'], karakas: ['Ma', 'Sa'], significationsEn: ['Debts, Diseases & Enemies', 'Daily Service & Competition', 'Litigation', 'Maternal Uncle'], significationsHi: ['रोग, ऋण व शत्रु', 'नौकरी व सेवा', 'प्रतियोगिता में विजय', 'मामा पक्ष'] },
    { num: 7, sanskrit: 'Kalatra', hi: 'सप्तम (कलत्र/विवाह भाव)', categories: ['Kendra', 'Maraka'], karakas: ['Ve', 'Ju'], significationsEn: ['Marriage & Spouse', 'Business Partnerships', 'Public Dealings & Trade', 'Foreign Travel'], significationsHi: ['विवाह व जीवनसाथी', 'व्यापार व साझेदारी', 'जनसंपर्क', 'विदेश प्रवास'] },
    { num: 8, sanskrit: 'Randhra', hi: 'अष्टम (आयु/रंध्र भाव)', categories: ['Dusthana', 'Panaphara'], karakas: ['Sa'], significationsEn: ['Longevity & Transformation', 'Inheritance & Unearned Wealth', 'Occult & Research', 'Sudden Events'], significationsHi: ['आयुष्य व रूपांतरण', 'पैतृक संपत्ति व शोध', 'गूढ़ विद्या व ज्योतिष', 'आकस्मिक घटनाएँ'] },
    { num: 9, sanskrit: 'Dharma', hi: 'नवम (धर्म/भाग्य भाव)', categories: ['Trikona', 'Apoklima'], karakas: ['Ju', 'Su'], significationsEn: ['Fortune (Bhagya) & Dharma', 'Father & Guru', 'Higher Learning & Pilgrimage', 'Long Journeys'], significationsHi: ['भाग्य व धर्म', 'पिता एवं गुरु कृपा', 'उच्च शिक्षा व तीर्थयात्रा', 'लंबी यात्राएँ'] },
    { num: 10, sanskrit: 'Karma', hi: 'दशम (कर्म भाव)', categories: ['Kendra', 'Upachaya'], karakas: ['Su', 'Me', 'Ju', 'Sa'], significationsEn: ['Career & Profession', 'Status, Authority & Fame', 'Karmic Action', 'Government Recognition'], significationsHi: ['आजीविका व कर्मक्षेत्र', 'पद, प्रतिष्ठा व यश', 'राजकीय सम्मान', 'सामाजिक योगदान'] },
    { num: 11, sanskrit: 'Labha', hi: 'एकादश (लाभ भाव)', categories: ['Upachaya', 'Panaphara'], karakas: ['Ju'], significationsEn: ['Gains & Income', 'Fulfillment of Desires', 'Elder Siblings', 'Social Networks & Allies'], significationsHi: ['आय व आर्थिक लाभ', 'इच्छा पूर्ति', 'बड़े भाई-बहन', 'मित्र व सामाजिक नेटवर्क'] },
    { num: 12, sanskrit: 'Vyaya', hi: 'द्वादश (व्यय/मोक्ष भाव)', categories: ['Dusthana', 'Apoklima'], karakas: ['Sa', 'Ke'], significationsEn: ['Expenses & Charity', 'Foreign Settlement', 'Sleep & Bed Pleasures', 'Spiritual Liberation (Moksha)'], significationsHi: ['व्यय व दान', 'विदेश निवास', 'शयन सुख', 'आध्यात्मिक मोक्ष'] }
  ];

  const NAKSHATRA_DATA = [
    { num: 1, en: 'Ashwini', hi: 'अश्विनी', lord: 'Ke', deity: 'Ashwini Kumaras', symbol: 'Horse Head', gana: 'Deva', yoni: 'Ashwa (Horse)', nadi: 'Adi', shakti: 'Shighra Vyapani Shakti (Power of quick healing & reach)', ref: 'Taittiriya Brahmana 3.1.4; BPHS Ch. 3' },
    { num: 2, en: 'Bharani', hi: 'भरणी', lord: 'Ve', deity: 'Yama', symbol: 'Yoni (Womb)', gana: 'Manushya', yoni: 'Gaja (Elephant)', nadi: 'Madhya', shakti: 'Apabharani Shakti (Power to carry away & transform)', ref: 'Taittiriya Brahmana 3.1.4; Brihat Samhita' },
    { num: 3, en: 'Krittika', hi: 'कृत्तिका', lord: 'Su', deity: 'Agni', symbol: 'Razor / Flame', gana: 'Rakshasa', yoni: 'Mesha (Sheep)', nadi: 'Antya', shakti: 'Dahana Shakti (Power to burn & purify)', ref: 'Taittiriya Brahmana 3.1.4; BPHS' },
    { num: 4, en: 'Rohini', hi: 'रोहिणी', lord: 'Mo', deity: 'Brahma / Prajapati', symbol: 'Ox Cart / Chariot', gana: 'Manushya', yoni: 'Sarpa (Serpent)', nadi: 'Antya', shakti: 'Rohana Shakti (Power of growth & creation)', ref: 'Taittiriya Brahmana 3.1.4; Phaladeepika' },
    { num: 5, en: 'Mrigashira', hi: 'मृगशिरा', lord: 'Ma', deity: 'Soma (Chandra)', symbol: 'Deer Head', gana: 'Deva', yoni: 'Sarpa (Serpent)', nadi: 'Madhya', shakti: 'Prinana Shakti (Power of fulfillment & seeking)', ref: 'Taittiriya Brahmana 3.1.4; Brihat Samhita' },
    { num: 6, en: 'Ardra', hi: 'आर्द्रा', lord: 'Ra', deity: 'Rudra', symbol: 'Teardrop / Diamond', gana: 'Manushya', yoni: 'Shwana (Dog)', nadi: 'Adi', shakti: 'Yatna Shakti (Power of effort & renewal through storm)', ref: 'Taittiriya Brahmana 3.1.4; BPHS' },
    { num: 7, en: 'Punarvasu', hi: 'पुनर्वसु', lord: 'Ju', deity: 'Aditi', symbol: 'Bow & Quiver', gana: 'Deva', yoni: 'Marjara (Cat)', nadi: 'Adi', shakti: 'Vasutva Prapana Shakti (Power to regain wealth & grace)', ref: 'Taittiriya Brahmana 3.1.4; Muhurta Chintamani' },
    { num: 8, en: 'Pushya', hi: 'पुष्य', lord: 'Sa', deity: 'Brihaspati', symbol: 'Cow Udder / Lotus', gana: 'Deva', yoni: 'Mesha (Sheep)', nadi: 'Madhya', shakti: 'Brahmavarchasa Shakti (Power to create spiritual energy)', ref: 'Taittiriya Brahmana 3.1.4; Muhurta Chintamani' },
    { num: 9, en: 'Ashlesha', hi: 'अश्लेषा', lord: 'Me', deity: 'Nagas (Sarpa)', symbol: 'Coiled Serpent', gana: 'Rakshasa', yoni: 'Marjara (Cat)', nadi: 'Antya', shakti: 'Visashleshana Shakti (Power to inflict & penetrate deeply)', ref: 'Taittiriya Brahmana 3.1.4; BPHS' },
    { num: 10, en: 'Magha', hi: 'मघा', lord: 'Ke', deity: 'Pitris (Ancestors)', symbol: 'Royal Throne / Palanquin', gana: 'Rakshasa', yoni: 'Mushaka (Rat)', nadi: 'Antya', shakti: 'Tyage Kshepani Shakti (Power to leave the body / ancestral authority)', ref: 'Taittiriya Brahmana 3.1.4; Brihat Samhita' },
    { num: 11, en: 'Purva Phalguni', hi: 'पूर्वा फाल्गुनी', lord: 'Ve', deity: 'Bhaga', symbol: 'Front Legs of Cot / Hammock', gana: 'Manushya', yoni: 'Mushaka (Rat)', nadi: 'Madhya', shakti: 'Prajanana Shakti (Power of procreation & delight)', ref: 'Taittiriya Brahmana 3.1.4; Phaladeepika' },
    { num: 12, en: 'Uttara Phalguni', hi: 'उत्तरा फाल्गुनी', lord: 'Su', deity: 'Aryaman', symbol: 'Back Legs of Cot / Bed', gana: 'Manushya', yoni: 'Go (Cow)', nadi: 'Adi', shakti: 'Chayani Shakti (Power of accumulation & patronage)', ref: 'Taittiriya Brahmana 3.1.4; Muhurta Chintamani' },
    { num: 13, en: 'Hasta', hi: 'हस्त', lord: 'Mo', deity: 'Savitar', symbol: 'Open Hand / Palm', gana: 'Deva', yoni: 'Mahisha (Buffalo)', nadi: 'Adi', shakti: 'Hasta Sthapaniya Agama Shakti (Power to manifest in hand)', ref: 'Taittiriya Brahmana 3.1.4; Brihat Samhita' },
    { num: 14, en: 'Chitra', hi: 'चित्रा', lord: 'Ma', deity: 'Tvashtar (Vishwakarma)', symbol: 'Bright Jewel / Pearl', gana: 'Rakshasa', yoni: 'Vyaghra (Tiger)', nadi: 'Madhya', shakti: 'Punya Chayani Shakti (Power to accumulate merit & craft)', ref: 'Taittiriya Brahmana 3.1.4; BPHS' },
    { num: 15, en: 'Swati', hi: 'स्वाती', lord: 'Ra', deity: 'Vayu', symbol: 'Young Shoot / Coral', gana: 'Deva', yoni: 'Mahisha (Buffalo)', nadi: 'Antya', shakti: 'Pradhvamsa Shakti (Power to scatter like wind & stay independent)', ref: 'Taittiriya Brahmana 3.1.4; Phaladeepika' },
    { num: 16, en: 'Vishakha', hi: 'विशाखा', lord: 'Ju', deity: 'Indra-Agni', symbol: 'Triumphal Arch / Potter Wheel', gana: 'Rakshasa', yoni: 'Vyaghra (Tiger)', nadi: 'Antya', shakti: 'Vyapana Shakti (Power to achieve many fruits of focus)', ref: 'Taittiriya Brahmana 3.1.4; Brihat Samhita' },
    { num: 17, en: 'Anuradha', hi: 'अनुराधा', lord: 'Sa', deity: 'Mitra', symbol: 'Lotus / Triumphal Archway', gana: 'Deva', yoni: 'Mriga (Deer)', nadi: 'Madhya', shakti: 'Radhana Shakti (Power of devotion & friendship)', ref: 'Taittiriya Brahmana 3.1.4; Muhurta Chintamani' },
    { num: 18, en: 'Jyeshtha', hi: 'ज्येष्ठा', lord: 'Me', deity: 'Indra', symbol: 'Circular Amulet / Umbrella', gana: 'Rakshasa', yoni: 'Mriga (Deer)', nadi: 'Adi', shakti: 'Arohana Shakti (Power to rise, conquer & protect)', ref: 'Taittiriya Brahmana 3.1.4; BPHS' },
    { num: 19, en: 'Mula', hi: 'मूल', lord: 'Ke', deity: 'Nirriti', symbol: 'Tied Bunch of Roots', gana: 'Rakshasa', yoni: 'Shwana (Dog)', nadi: 'Adi', shakti: 'Barhana Shakti (Power to uproot & reach foundation)', ref: 'Taittiriya Brahmana 3.1.4; BPHS' },
    { num: 20, en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', lord: 'Ve', deity: 'Apas (Water Deity)', symbol: 'Elephant Tusk / Winnowing Fan', gana: 'Manushya', yoni: 'Vanara (Monkey)', nadi: 'Madhya', shakti: 'Varchograhana Shakti (Power of invigoration & invincibility)', ref: 'Taittiriya Brahmana 3.1.4; Brihat Samhita' },
    { num: 21, en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', lord: 'Su', deity: 'Vishwadevas', symbol: 'Elephant Tusk / Small Cot', gana: 'Manushya', yoni: 'Nakula (Mongoose)', nadi: 'Antya', shakti: 'Apradhrishya Shakti (Power of unchallengeable victory)', ref: 'Taittiriya Brahmana 3.1.4; Muhurta Chintamani' },
    { num: 22, en: 'Shravana', hi: 'श्रवण', lord: 'Mo', deity: 'Lord Vishnu', symbol: 'Ear / Three Footprints', gana: 'Deva', yoni: 'Vanara (Monkey)', nadi: 'Antya', shakti: 'Samhanana Shakti (Power of listening & connecting knowledge)', ref: 'Taittiriya Brahmana 3.1.4; Phaladeepika' },
    { num: 23, en: 'Dhanishta', hi: 'धनिष्ठा', lord: 'Ma', deity: 'Ashta Vasus', symbol: 'Drum (Mridanga) / Flute', gana: 'Rakshasa', yoni: 'Simha (Lion)', nadi: 'Madhya', shakti: 'Khyapayitri Shakti (Power of abundance & fame)', ref: 'Taittiriya Brahmana 3.1.4; Brihat Samhita' },
    { num: 24, en: 'Shatabhisha', hi: 'शतभिषा', lord: 'Ra', deity: 'Varuna', symbol: 'Empty Circle / 1000 Flowers', gana: 'Rakshasa', yoni: 'Ashwa (Horse)', nadi: 'Adi', shakti: 'Bheshaja Shakti (Power of hundredfold healing & secrecy)', ref: 'Taittiriya Brahmana 3.1.4; BPHS' },
    { num: 25, en: 'Purva Bhadrapada', hi: 'पूर्वभाद्रपदा', lord: 'Ju', deity: 'Aja Ekapada', symbol: 'Sword / Front Legs of Cot', gana: 'Manushya', yoni: 'Simha (Lion)', nadi: 'Adi', shakti: 'Yajamana Udyamana Shakti (Power to elevate spiritual fire)', ref: 'Taittiriya Brahmana 3.1.4; Brihat Samhita' },
    { num: 26, en: 'Uttara Bhadrapada', hi: 'उत्तरभाद्रपदा', lord: 'Sa', deity: 'Ahir Budhnya', symbol: 'Twins / Back Legs of Cot', gana: 'Manushya', yoni: 'Go (Cow)', nadi: 'Madhya', shakti: 'Varshodyamana Shakti (Power of bringing cosmic rain & stability)', ref: 'Taittiriya Brahmana 3.1.4; Muhurta Chintamani' },
    { num: 27, en: 'Revati', hi: 'रेवती', lord: 'Me', deity: 'Pushan', symbol: 'Fish / Drum', gana: 'Deva', yoni: 'Gaja (Elephant)', nadi: 'Antya', shakti: 'Kshiradyapani Shakti (Power of nourishment & safe journey)', ref: 'Taittiriya Brahmana 3.1.4; Phaladeepika' }
  ];

  const SIXTEEN_VARGAS = [
    { code: 'D1', sanskrit: 'Rashi', hi: 'राशि (जन्म कुंडली)', division: 1, domain: 'Physical body, overall destiny & root promise', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D2', sanskrit: 'Hora', hi: 'होरा (D2)', division: 2, domain: 'Wealth, financial sustenance & resources', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D3', sanskrit: 'Drekkana', hi: 'द्रेष्काण (D3)', division: 3, domain: 'Siblings, courage, initiative & mode of exit', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D4', sanskrit: 'Chaturthamsha', hi: 'चतुर्थांश (D4)', division: 4, domain: 'Fortune, fixed assets, residence & happiness', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D7', sanskrit: 'Saptamsha', hi: 'सप्तमांश (D7)', division: 7, domain: 'Children, grandchildren & creative lineage', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D9', sanskrit: 'Navamsha', hi: 'नवमांश (D9)', division: 9, domain: 'Spouse, dharma, inner strength & fruit of destiny', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D10', sanskrit: 'Dashamsha', hi: 'दशमांश (D10)', division: 10, domain: 'Profession, authority, achievements & karma', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D12', sanskrit: 'Dwadashamsha', hi: 'द्वादशांश (D12)', division: 12, domain: 'Parents, ancestry & hereditary blessings', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D16', sanskrit: 'Shodashamsha', hi: 'षोडशांश (D16)', division: 16, domain: 'Vehicles, luxuries & inner emotional contentment', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D20', sanskrit: 'Vimshamsha', hi: 'विंशांश (D20)', division: 20, domain: 'Spiritual evolution, upasana & religious devotion', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D24', sanskrit: 'Chaturvimshamsha', hi: 'चतुर्विंशांश (D24)', division: 24, domain: 'Higher learning, academic mastery & siddhi', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D27', sanskrit: 'Saptavimshamsha (Bhamsha)', hi: 'सप्तविंशांश (D27)', division: 27, domain: 'Physical stamina, inherent strengths & vulnerabilities', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D30', sanskrit: 'Trimshamsha', hi: 'त्रिंशांश (D30)', division: 30, domain: 'Arishta, afflictions, character tests & protection', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D40', sanskrit: 'Khavedamsha', hi: 'खवेदांश (D40)', division: 40, domain: 'Auspicious & inauspicious maternal lineage karma', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D45', sanskrit: 'Akshavedamsha', hi: 'अक्षवेदांश (D45)', division: 45, domain: 'Paternal lineage karma & overall moral fiber', ref: 'BPHS Ch. 6 & 7' },
    { code: 'D60', sanskrit: 'Shashtiamsha', hi: 'षष्ट्यांश (D60)', division: 60, domain: 'Past-life karmic root, fine differentiation & highest varga weight', ref: 'BPHS Ch. 6 & 7' }
  ];

  // All 60 classical BPHS Shashtiamsha (D60) Deities (BPHS Ch. 6, Shlokas 35-41)
  const SHASHTIAMSHA_DEITIES = [
    [1, 'Ghora', 'घोर', 'Krura', 'Fierce trials, karmic intensity'],
    [2, 'Rakshasa', 'राक्षस', 'Krura', 'Combative drive, turbulent tendencies'],
    [3, 'Deva', 'देव', 'Shubha', 'Divine grace, virtuous conduct'],
    [4, 'Kubera', 'कुबेर', 'Shubha', 'Material prosperity, stewardship of wealth'],
    [5, 'Yaksha', 'यक्ष', 'Shubha', 'Hidden treasures, protective guardianship'],
    [6, 'Kinnara', 'किन्नर', 'Shubha', 'Music, artistic refinement, grace'],
    [7, 'Bhrashta', 'भ्रष्ट', 'Krura', 'Fall from discipline, instability'],
    [8, 'Kulaghna', 'कुलघ्न', 'Krura', 'Strains in family traditions'],
    [9, 'Garala', 'गरल', 'Krura', 'Bitterness, toxicity, severe tests'],
    [10, 'Vahni', 'वह्नि', 'Krura', 'Fiery temperament, purifying heat'],
    [11, 'Maya', 'माया', 'Krura', 'Illusion, subtle deception, fascination'],
    [12, 'Purishaka', 'पुरीषक', 'Krura', 'Coarseness, unrefined impulses'],
    [13, 'Apampati', 'अपांपति', 'Shubha', 'Lord of waters, emotional richness'],
    [14, 'Marutwan', 'मरुत्वान्', 'Shubha', 'Swiftness, vitality, leadership'],
    [15, 'Kala', 'काल', 'Krura', 'Time-bound austerity, stern karma'],
    [16, 'Sarpa', 'सर्प', 'Krura', 'Subtle danger, kundalini intensity'],
    [17, 'Amrita', 'अमृत', 'Shubha', 'Nectar of immortality, healing blessing'],
    [18, 'Indu', 'इन्दु', 'Shubha', 'Lunar serenity, charm, popularity'],
    [19, 'Mridu', 'मृदु', 'Shubha', 'Gentleness, refinement, compassion'],
    [20, 'Komala', 'कोमल', 'Shubha', 'Tenderness, diplomacy, comfort'],
    [21, 'Heramba', 'हेरम्ब', 'Shubha', 'Ganesha blessing, obstacle removal'],
    [22, 'Brahma', 'ब्रह्मा', 'Shubha', 'Creative wisdom, scholarship'],
    [23, 'Vishnu', 'विष्णु', 'Shubha', 'Preservation, dharmic stability'],
    [24, 'Maheshwara', 'महेश्वर', 'Shubha', 'Spiritual authority, deep transformation'],
    [25, 'Deva (25)', 'देव (25)', 'Shubha', 'Celestial support, noble fortune'],
    [26, 'Ardra', 'आर्द्रा', 'Shubha', 'Moist, compassionate, rejuvenating'],
    [27, 'Kalinasha', 'कलिनाश', 'Shubha', 'Destroyer of strife and discord'],
    [28, 'Kshitishwara', 'क्षितीश्वर', 'Shubha', 'Lord of earth, sovereign command'],
    [29, 'Kamalakara', 'कमलाकर', 'Shubha', 'Lotus-pond of Lakshmi, abundance'],
    [30, 'Gulika', 'गुलिक', 'Krura', 'Hidden karmic burden, Saturnine test'],
    [31, 'Mrityu', 'मृत्यु', 'Krura', 'Abrupt endings, vulnerability'],
    [32, 'Kala (32)', 'काल (32)', 'Krura', 'Severe karmic reckoning'],
    [33, 'Davagni', 'दावाग्नि', 'Krura', 'Forest-fire intensity, restless ambition'],
    [34, 'Ghora (34)', 'घोर (34)', 'Krura', 'Harsh obstacles requiring fortitude'],
    [35, 'Yama', 'यम', 'Krura', 'Strict justice, karmic accountability'],
    [36, 'Kantaka', 'कण्टक', 'Krura', 'Thorny setbacks, friction'],
    [37, 'Suddha', 'शुद्ध', 'Shubha', 'Purity of intent, clean reputation'],
    [38, 'Amrita (38)', 'अमृत (38)', 'Shubha', 'Sustaining grace, longevity support'],
    [39, 'Purna Chandra', 'पूर्णचन्द्र', 'Shubha', 'Full Moon radiance, auspicious fullness'],
    [40, 'Vishadagdha', 'विषदग्ध', 'Krura', 'Scorched by poison, acute stress'],
    [41, 'Kulanasha', 'कुलनाश', 'Krura', 'Lineage friction, detachment from roots'],
    [42, 'Vamshakshaya', 'वंशक्षय', 'Krura', 'Testing of progeny/family continuity'],
    [43, 'Utpata', 'उत्पात', 'Krura', 'Sudden upheaval, disruption'],
    [44, 'Kalarupa', 'कालरूप', 'Krura', 'Form of time, stern discipline'],
    [45, 'Saumya', 'सौम्य', 'Shubha', 'Benefic grace, harmony, intellect'],
    [46, 'Komala (46)', 'कोमल (46)', 'Shubha', 'Softness, cultural elegance'],
    [47, 'Shitala', 'शीतल', 'Shubha', 'Cooling peace, emotional poise'],
    [48, 'Karaladamshtra', 'करालदंष्ट्र', 'Krura', 'Fierce fangs, intense opposition'],
    [49, 'Chandramukhi', 'चन्द्रमुखी', 'Shubha', 'Moon-faced grace, pleasant speech'],
    [50, 'Praveena', 'प्रवीण', 'Shubha', 'Skillfulness, mastery in craft'],
    [51, 'Kalapavaka', 'कालपावक', 'Krura', 'Fire of time, intense karmic heat'],
    [52, 'Dandayudha', 'दण्डायुध', 'Krura', 'Staff of punishment, stern justice'],
    [53, 'Nirmala', 'निर्मल', 'Shubha', 'Spotless character, spiritual clarity'],
    [54, 'Saumya (54)', 'सौम्य (54)', 'Shubha', 'Gentle fortune, diplomatic success'],
    [55, 'Krura', 'क्रूर', 'Krura', 'Harsh action, combative streak'],
    [56, 'Atishitala', 'अतिशीतल', 'Shubha', 'Deep serenity, soothing presence'],
    [57, 'Amrita (57)', 'अमृत (57)', 'Shubha', 'Divine nectar, enduring protection'],
    [58, 'Payodhi', 'पयोधि', 'Shubha', 'Oceanic wealth and depth'],
    [59, 'Bhramana', 'भ्रमण', 'Krura', 'Wandering, restless movement'],
    [60, 'Chandrarekha', 'चन्द्ररेखा', 'Shubha', 'Crescent radiance, auspicious culmination']
  ].map(([num, en, hi, nature, meaning]) => ({ num, en, hi, nature, meaning, ref: 'BPHS Ch. 6 (Shashtiamsha Devata)' }));

  const DASHA_SYSTEMS = [
    { id: 'vimshottari', nameEn: 'Vimshottari Dasha', nameHi: 'विंशोत्तरी दशा', cycleYears: 120, basis: 'Moon Nakshatra (Universal)' },
    { id: 'yogini', nameEn: 'Yogini Dasha', nameHi: 'योगिनी दशा', cycleYears: 36, basis: 'Moon Nakshatra (8 Yoginis)' },
    { id: 'ashtottari', nameEn: 'Ashtottari Dasha', nameHi: 'अष्टोत्तरी दशा', cycleYears: 108, basis: 'Conditional (Rahu in Kendra/Trikona from Lagna Lord)' },
    { id: 'chara', nameEn: 'Jaimini Chara Dasha', nameHi: 'जैमिनी चर दशा', cycleYears: null, basis: 'Rashi-based (Sign & Karaka)' },
    { id: 'narayana', nameEn: 'Narayana Dasha', nameHi: 'नारायण दशा', cycleYears: null, basis: 'Rashi-based (Progression of Lagna)' },
    { id: 'kalachakra', nameEn: 'Kalachakra Dasha', nameHi: 'कालचक्र दशा', cycleYears: null, basis: 'Moon Nakshatra Pada' },
    { id: 'shodashottari', nameEn: 'Shodashottari Dasha', nameHi: 'षोडशोत्तरी दशा', cycleYears: 116, basis: 'Conditional (Moon/Sun Hora Lagna)' },
    { id: 'dwadashottari', nameEn: 'Dwadashottari Dasha', nameHi: 'द्वादशोत्तरी दशा', cycleYears: 112, basis: 'Conditional (Venus Navamsha Lagna)' }
  ];

  // ============================================================================
  // 2. UTILITY & NORMALIZATION HELPERS
  // ============================================================================

  function norm360(deg) {
    const v = Number(deg);
    if (!Number.isFinite(v)) return 0;
    return ((v % 360) + 360) % 360;
  }

  function formatDMS(deg) {
    const d = norm360(deg);
    const whole = Math.floor(d);
    const remMin = (d - whole) * 60;
    const mins = Math.floor(remMin);
    const secs = Math.round((remMin - mins) * 60);
    const adjMins = secs === 60 ? mins + 1 : mins;
    const adjSecs = secs === 60 ? 0 : secs;
    const adjDeg = adjMins === 60 ? whole + 1 : whole;
    const finalMins = adjMins === 60 ? 0 : adjMins;
    return `${adjDeg}°${String(finalMins).padStart(2, '0')}'${String(adjSecs).padStart(2, '0')}"`;
  }

  function angularDiff(a, b) {
    const diff = Math.abs(norm360(a) - norm360(b));
    return diff > 180 ? 360 - diff : diff;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeXml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function normalizePlanetCode(input) {
    if (!input) return null;
    const s = String(input).trim().toLowerCase();
    const map = {
      su: 'Su', sun: 'Su', surya: 'Su', 'सूर्य': 'Su', 'सू': 'Su',
      mo: 'Mo', moon: 'Mo', chandra: 'Mo', 'चन्द्रमा': 'Mo', 'चंद्रमा': 'Mo', 'चन्द्र': 'Mo', 'चंद्र': 'Mo', 'चं': 'Mo',
      ma: 'Ma', mars: 'Ma', mangal: 'Ma', kuja: 'Ma', 'मंगल': 'Ma', 'मं': 'Ma',
      me: 'Me', mercury: 'Me', budha: 'Me', budh: 'Me', 'बुध': 'Me', 'बु': 'Me',
      ju: 'Ju', jupiter: 'Ju', guru: 'Ju', brihaspati: 'Ju', 'गुरु': 'Ju', 'बृहस्पति': 'Ju', 'गु': 'Ju',
      ve: 'Ve', venus: 'Ve', shukra: 'Ve', 'शुक्र': 'Ve', 'शु': 'Ve',
      sa: 'Sa', saturn: 'Sa', shani: 'Sa', 'शनि': 'Sa', 'श': 'Sa',
      ra: 'Ra', rahu: 'Ra', 'राहु': 'Ra', 'रा': 'Ra',
      ke: 'Ke', ketu: 'Ke', 'केतु': 'Ke', 'के': 'Ke',
      asc: 'Asc', lagna: 'Asc', lg: 'Asc', ascendant: 'Asc', 'लग्न': 'Asc'
    };
    return map[s] || null;
  }

  function normalizeSignNum(input) {
    if (typeof input === 'number' && Number.isFinite(input)) {
      const n = Math.trunc(input);
      if (n >= 1 && n <= 12) return n;
      return ((n - 1) % 12 + 12) % 12 + 1;
    }
    if (typeof input === 'string') {
      const trimmed = input.trim();
      if (/^\d+$/.test(trimmed)) return normalizeSignNum(Number(trimmed));
      const low = trimmed.toLowerCase();
      const found = RASHI_DATA.find(r =>
        r.en.toLowerCase() === low || r.code.toLowerCase() === low || r.hi === trimmed
      );
      if (found) return found.num;
    }
    return 1;
  }

  function extractSutrasArray(allSutras) {
    if (!allSutras) return [];
    if (Array.isArray(allSutras)) return allSutras;
    if (Array.isArray(allSutras.sutras)) return allSutras.sutras;
    if (Array.isArray(allSutras.items)) return allSutras.items;
    return [];
  }

  function extractLessonsArray(allLessons) {
    if (!allLessons) return [];
    if (Array.isArray(allLessons)) return allLessons;
    if (Array.isArray(allLessons.lessons)) return allLessons.lessons;
    if (Array.isArray(allLessons.items)) return allLessons.items;
    return [];
  }

  function getLagnaSignNum(chart) {
    if (!chart) return 1;
    if (chart.lagna && Number.isFinite(chart.lagna.signNum)) return normalizeSignNum(chart.lagna.signNum);
    if (chart.lagna && Number.isFinite(chart.lagna.longitudeDeg)) return Math.floor(norm360(chart.lagna.longitudeDeg) / 30) + 1;
    if (Array.isArray(chart.houses) && chart.houses[0] && chart.houses[0].signNum) return normalizeSignNum(chart.houses[0].signNum);
    return 1;
  }

  function getPlanetEntry(chart, planetCode) {
    const code = normalizePlanetCode(planetCode);
    if (!code || !chart) return null;
    if (code === 'Asc') return chart.lagna || null;
    const planets = chart.planets || {};
    let p = null;
    if (Array.isArray(planets)) {
      p = planets.find(x => normalizePlanetCode(x.planetCode || x.code || x.nameEn) === code) || null;
    } else {
      p = planets[code] || planets[code.toLowerCase()] || null;
    }
    if (!p) return null;
    const lon = Number.isFinite(p.longitudeDeg) ? norm360(p.longitudeDeg)
      : (Number.isFinite(p.longitude) ? norm360(p.longitude)
        : ((normalizeSignNum(p.signNum || 1) - 1) * 30 + (Number(p.signDegree) || 15)));
    const signNum = Number.isFinite(p.signNum) ? normalizeSignNum(p.signNum) : (Math.floor(lon / 30) + 1);
    const signDegree = Number.isFinite(p.signDegree) ? p.signDegree : (lon % 30);
    const lagnaSign = getLagnaSignNum(chart);
    const houseNumber = Number.isFinite(p.houseNumber) ? p.houseNumber
      : (Number.isFinite(p.house) ? p.house : (((signNum - lagnaSign + 12) % 12) + 1));
    const nakIdx = Number.isFinite(p.nakshatraNum) ? (p.nakshatraNum - 1) : Math.floor(lon / (360 / 27));
    const clampedNakIdx = Math.max(0, Math.min(26, nakIdx));
    const pada = Number.isFinite(p.pada) ? p.pada : (Math.floor((lon % (360 / 27)) / (360 / 108)) + 1);
    const meta = GRAHA_DATA[code];
    const rashi = RASHI_DATA[signNum - 1];
    const nak = NAKSHATRA_DATA[clampedNakIdx];

    return {
      ...p,
      planetCode: code,
      nameEn: p.nameEn || meta.en,
      nameHi: p.nameHi || meta.hi,
      shortHi: p.shortHi || meta.shortHi,
      glyph: meta.glyph,
      longitudeDeg: lon,
      signNum,
      signDegree,
      signCode: rashi.code,
      signEn: rashi.en,
      signHi: rashi.hi,
      houseNumber,
      nakshatraNum: clampedNakIdx + 1,
      nakshatraIndex: clampedNakIdx,
      nakshatraEn: nak.en,
      nakshatraHi: nak.hi,
      nakshatraLord: nak.lord,
      pada,
      retrograde: Boolean(p.retrograde || p.isRetrograde),
      combust: Boolean(p.combust || p.isCombust),
      speedDegPerDay: Number.isFinite(p.speedDegPerDay) ? p.speedDegPerDay : meta.avgDailyMotion
    };
  }

  function getAllPlanetsNormalized(chart) {
    const out = {};
    for (const code of PLANET_ORDER) {
      const entry = getPlanetEntry(chart, code);
      if (entry) out[code] = entry;
    }
    return out;
  }

  function getHousesRuledByPlanet(chart, planetCode) {
    const code = normalizePlanetCode(planetCode);
    const lagnaSign = getLagnaSignNum(chart);
    const ruled = [];
    for (let h = 1; h <= 12; h++) {
      const signNum = ((lagnaSign - 1 + (h - 1)) % 12) + 1;
      const rashi = RASHI_DATA[signNum - 1];
      if (rashi.lord === code) {
        ruled.push({
          houseNumber: h,
          signNum,
          signEn: rashi.en,
          signHi: rashi.hi,
          categories: BHAVA_DATA[h - 1].categories
        });
      }
    }
    return ruled;
  }

  function evaluatePlanetDignity(chart, pEntry) {
    if (!pEntry) return { status: 'Unknown', statusHi: 'अज्ञात', score: 0 };
    const code = pEntry.planetCode;
    const meta = GRAHA_DATA[code];
    if (!meta) return { status: 'Unknown', statusHi: 'अज्ञात', score: 0 };

    // Prefer pre-computed dignity if present and structured
    let status = null;
    let statusHi = null;
    if (pEntry.dignity && typeof pEntry.dignity === 'object' && pEntry.dignity.en) {
      status = pEntry.dignity.en;
      statusHi = pEntry.dignity.hi || status;
    } else if (typeof pEntry.dignity === 'string' && pEntry.dignity.trim()) {
      status = pEntry.dignity.trim();
      statusHi = status;
    }

    const signNum = pEntry.signNum;
    const deg = pEntry.signDegree;
    const signLord = RASHI_DATA[signNum - 1].lord;

    if (!status) {
      if (meta.exaltation.sign === signNum) {
        status = 'Exalted'; statusHi = 'उच्च (Uchcha)';
      } else if (meta.debilitation.sign === signNum) {
        status = 'Debilitated'; statusHi = 'नीच (Neecha)';
      } else if (meta.moolatrikona.sign === signNum && deg >= meta.moolatrikona.start && deg <= meta.moolatrikona.end) {
        status = 'Moolatrikona'; statusHi = 'मूलत्रिकोण';
      } else if (meta.ownSigns.includes(signNum)) {
        status = 'Own Sign'; statusHi = 'स्वगृही (Swakshetra)';
      } else if (meta.friends.includes(signLord)) {
        status = 'Friend Sign'; statusHi = 'मित्र राशि';
      } else if (meta.enemies.includes(signLord)) {
        status = 'Enemy Sign'; statusHi = 'शत्रु राशि';
      } else {
        status = 'Neutral Sign'; statusHi = 'सम राशि';
      }
    }

    const vargottama = Boolean(
      chart && chart.vargas && chart.vargas.D9 && chart.vargas.D9.planets &&
      chart.vargas.D9.planets[code] && chart.vargas.D9.planets[code].signNum === signNum
    );

    const isExalted = /exalt|उच्च/i.test(status) || meta.exaltation.sign === signNum;
    const isDebilitated = /debilit|नीच/i.test(status) || meta.debilitation.sign === signNum;
    const isOwn = /own|स्व/i.test(status) || meta.ownSigns.includes(signNum);

    // Neecha Bhanga check
    let neechaBhanga = false;
    let neechaBhangaReason = null;
    if (isDebilitated && chart) {
      const disp = getPlanetEntry(chart, signLord);
      const exLordSign = meta.exaltation.sign;
      const exLord = getPlanetEntry(chart, RASHI_DATA[exLordSign - 1].lord);
      const kendras = [1, 4, 7, 10];
      if (disp && kendras.includes(disp.houseNumber)) {
        neechaBhanga = true;
        neechaBhangaReason = `Dispositor ${disp.nameEn} placed in Kendra (House ${disp.houseNumber})`;
      } else if (exLord && kendras.includes(exLord.houseNumber)) {
        neechaBhanga = true;
        neechaBhangaReason = `Exaltation lord ${exLord.nameEn} placed in Kendra (House ${exLord.houseNumber})`;
      }
    }

    return {
      status,
      statusHi,
      signLord,
      signLordEn: GRAHA_DATA[signLord] ? GRAHA_DATA[signLord].en : signLord,
      isExalted,
      isDebilitated,
      isOwn,
      isMoolatrikona: meta.moolatrikona.sign === signNum && deg >= meta.moolatrikona.start && deg <= meta.moolatrikona.end,
      retrograde: pEntry.retrograde,
      combust: pEntry.combust,
      vargottama,
      neechaBhanga,
      neechaBhangaReason
    };
  }

  function getParashariAspectHouses(fromHouse, planetCode) {
    const code = normalizePlanetCode(planetCode);
    const meta = GRAHA_DATA[code];
    const offsets = [7].concat(meta ? meta.specialAspects : []);
    return offsets.map(off => ({
      offset: off,
      targetHouse: ((fromHouse - 1 + (off - 1)) % 12) + 1,
      type: off === 7 ? 'Full 7th Aspect' : `Special ${off}th Aspect`
    }));
  }

  function detectBuiltInYogas(chart) {
    const existing = Array.isArray(chart && chart.yogas) ? chart.yogas.slice() : [];
    const seen = new Set(existing.map(y => String(y.name || y.nameEn || y.title || '').toLowerCase()));
    const planets = getAllPlanetsNormalized(chart);
    const addYoga = (name, nameHi, planetsInvolved, housesInvolved, category, description) => {
      if (seen.has(name.toLowerCase())) return;
      seen.add(name.toLowerCase());
      existing.push({ name, nameEn: name, nameHi, planets: planetsInvolved, houses: housesInvolved, category, description, detectedBy: 'Pl9ExplorersResearch' });
    };

    const { Su, Mo, Ma, Me, Ju, Ve, Sa, Ra } = planets;
    const kendras = [1, 4, 7, 10];

    // Gajakesari Yoga: Jupiter in Kendra from Moon
    if (Mo && Ju) {
      const diff = ((Ju.signNum - Mo.signNum + 12) % 12) + 1;
      if (kendras.includes(diff)) {
        addYoga('Gajakesari Yoga', 'गजकेसरी योग', ['Mo', 'Ju'], [Mo.houseNumber, Ju.houseNumber], 'Raja/Dhana Yoga',
          `Jupiter in ${diff}th sign from Moon — bestows wisdom, reputation, and lasting prosperity (BPHS).`);
      }
    }

    // Budhaditya Yoga: Sun + Mercury in same sign
    if (Su && Me && Su.signNum === Me.signNum) {
      addYoga('Budhaditya Yoga', 'बुधादित्य योग', ['Su', 'Me'], [Su.houseNumber], 'Intellect Yoga',
        `Sun and Mercury conjunct in ${Su.signEn} (House ${Su.houseNumber}) — sharp intellect and articulate leadership.`);
    }

    // Chandra-Mangala Yoga
    if (Mo && Ma && (Mo.signNum === Ma.signNum || ((Ma.signNum - Mo.signNum + 12) % 12) === 6)) {
      addYoga('Chandra-Mangala Yoga', 'चन्द्र-मंगल योग', ['Mo', 'Ma'], [Mo.houseNumber, Ma.houseNumber], 'Dhana Yoga',
        'Moon and Mars in conjunction/opposition — financial enterprise and dynamic willpower.');
    }

    // Guru-Chandal Yoga
    if (Ju && Ra && Ju.signNum === Ra.signNum) {
      addYoga('Guru-Chandal Yoga', 'गुरु-चाण्डाल योग', ['Ju', 'Ra'], [Ju.houseNumber], 'Challenging/Unconventional Yoga',
        `Jupiter conjunct Rahu in ${Ju.signEn} (House ${Ju.houseNumber}) — unconventional wisdom, needs dharmic grounding.`);
    }

    // Pancha Mahapurusha Yogas
    const pmSpecs = [
      { p: Ma, name: 'Ruchaka Yoga', hi: 'रुचक योग', signs: [1, 8, 10] },
      { p: Me, name: 'Bhadra Yoga', hi: 'भद्र योग', signs: [3, 6] },
      { p: Ju, name: 'Hamsa Yoga', hi: 'हंस योग', signs: [4, 9, 12] },
      { p: Ve, name: 'Malavya Yoga', hi: 'मालव्य योग', signs: [2, 7, 12] },
      { p: Sa, name: 'Shasha Yoga', hi: 'शश योग', signs: [7, 10, 11] }
    ];
    for (const s of pmSpecs) {
      if (s.p && kendras.includes(s.p.houseNumber) && s.signs.includes(s.p.signNum)) {
        addYoga(s.name, s.hi, [s.p.planetCode], [s.p.houseNumber], 'Pancha Mahapurusha Yoga',
          `${s.p.nameEn} in own/exalted sign ${s.p.signEn} in Kendra (House ${s.p.houseNumber}).`);
      }
    }

    return existing;
  }

  function extractDashasForPlanet(chart, planetCode) {
    const code = normalizePlanetCode(planetCode);
    const periods = [];
    const vim = chart && chart.vimshottari;
    if (vim && Array.isArray(vim.mahadashas)) {
      for (const md of vim.mahadashas) {
        const mdLord = normalizePlanetCode(md.lordCode || md.lord || md.planet);
        if (mdLord === code) {
          periods.push({
            level: 'MD',
            lordCode: mdLord,
            label: `${GRAHA_DATA[mdLord].en} Mahadasha`,
            startDate: md.startUtc || md.startDate || md.start || null,
            endDate: md.endUtc || md.endDate || md.end || null
          });
        }
        if (Array.isArray(md.antardashas)) {
          for (const ad of md.antardashas) {
            const adLord = normalizePlanetCode(ad.lordCode || ad.lord || ad.planet);
            if (adLord === code) {
              periods.push({
                level: 'AD',
                mdLord,
                lordCode: adLord,
                label: `${GRAHA_DATA[mdLord] ? GRAHA_DATA[mdLord].en : mdLord} MD / ${GRAHA_DATA[adLord].en} AD`,
                startDate: ad.startUtc || ad.startDate || ad.start || null,
                endDate: ad.endUtc || ad.endDate || ad.end || null
              });
            }
          }
        }
      }
    } else {
      // Lightweight fallback from Moon longitude
      const mo = getPlanetEntry(chart, 'Mo');
      const birthIso = (chart && chart.meta && (chart.meta.utcIso || chart.meta.birthDate)) || '2000-01-01T00:00:00Z';
      const baseMs = Date.parse(birthIso) || Date.parse('2000-01-01T00:00:00Z');
      const startLord = mo ? mo.nakshatraLord : 'Ke';
      const startIdx = VIMSHOTTARI_ORDER.indexOf(startLord);
      const nakSpan = 360 / 27;
      const fracRem = mo ? (1 - ((mo.longitudeDeg % nakSpan) / nakSpan)) : 0.5;
      let cursorMs = baseMs;
      for (let i = 0; i < 9; i++) {
        const lord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
        const yrs = i === 0 ? VIMSHOTTARI_YEARS[lord] * fracRem : VIMSHOTTARI_YEARS[lord];
        const endMs = cursorMs + yrs * 365.2425 * 86400000;
        if (lord === code) {
          periods.push({
            level: 'MD',
            lordCode: lord,
            label: `${GRAHA_DATA[lord].en} Mahadasha`,
            startDate: new Date(cursorMs).toISOString().slice(0, 10),
            endDate: new Date(endMs).toISOString().slice(0, 10)
          });
        }
        cursorMs = endMs;
      }
    }
    return periods;
  }

  function searchSutrasReadOnly(allSutras, criteria, limit = 15) {
    const arr = extractSutrasArray(allSutras);
    if (!arr.length) return { totalScanned: 0, totalMatched: 0, items: [] };

    const planetCode = criteria.planetCode ? normalizePlanetCode(criteria.planetCode) : null;
    const planetMeta = planetCode ? GRAHA_DATA[planetCode] : null;
    const houseNum = Number.isFinite(criteria.houseNum) ? criteria.houseNum : null;
    const keywords = (criteria.keywords || []).map(k => String(k).toLowerCase()).filter(Boolean);

    const scored = [];
    for (let i = 0; i < arr.length; i++) {
      const s = arr[i];
      let score = 0;

      if (planetCode) {
        const reqP = Array.isArray(s.required_planets) ? s.required_planets : [];
        const matchedReqP = reqP.some(rp => {
          const norm = normalizePlanetCode(rp);
          if (norm === planetCode) return true;
          const low = String(rp).toLowerCase();
          return low.includes(planetMeta.en.toLowerCase()) || low.includes(planetMeta.hi);
        });
        if (matchedReqP) score += 5;
      }

      if (houseNum) {
        const reqH = Array.isArray(s.required_houses) ? s.required_houses : [];
        if (reqH.some(h => Number(h) === houseNum || String(h) === String(houseNum))) {
          score += 5;
        }
      }

      if (keywords.length || score === 0) {
        const hay = `${s.original_sutra || ''} ${s.simple_hi || ''} ${s.detailed_meaning_hi || ''} ${s.category || ''} ${s.subtopic || ''} ${s.source_book || ''}`.toLowerCase();
        if (planetMeta && (hay.includes(planetMeta.hi) || hay.includes(planetMeta.en.toLowerCase()))) score += 2;
        if (houseNum && (hay.includes(`${houseNum}th`) || hay.includes(`भाव ${houseNum}`) || hay.includes(`${houseNum}वें`))) score += 2;
        for (const kw of keywords) {
          if (hay.includes(kw)) score += 3;
        }
      }

      if (score > 0) {
        scored.push({
          sutra_id: s.sutra_id,
          source_book: s.source_book || 'Classical',
          adhyay_shloka: s.adhyay_shloka || '',
          category: s.category || 'general',
          subtopic: s.subtopic || '',
          original_sutra: s.original_sutra || '',
          simple_hi: s.simple_hi || '',
          detailed_meaning_hi: (s.detailed_meaning_hi || '').slice(0, 320),
          is_premium: Boolean(s.is_premium),
          relevanceScore: score
        });
      }
    }

    scored.sort((a, b) => b.relevanceScore - a.relevanceScore);
    return {
      totalScanned: arr.length,
      totalMatched: scored.length,
      items: scored.slice(0, limit)
    };
  }

  function searchLessonsReadOnly(allLessons, criteria, limit = 8) {
    const arr = extractLessonsArray(allLessons);
    if (!arr.length) return { totalScanned: 0, totalMatched: 0, items: [] };

    const planetCode = criteria.planetCode ? normalizePlanetCode(criteria.planetCode) : null;
    const planetMeta = planetCode ? GRAHA_DATA[planetCode] : null;
    const houseNum = Number.isFinite(criteria.houseNum) ? criteria.houseNum : null;
    const keywords = (criteria.keywords || []).map(k => String(k).toLowerCase()).filter(Boolean);

    const scored = [];
    for (let i = 0; i < arr.length; i++) {
      const l = arr[i];
      let score = 0;
      const hay = `${l.title_hi || ''} ${l.planet || ''} ${l.house || ''} ${l.summary_hi || ''} ${l.category || ''} ${l.lagna || ''}`.toLowerCase();

      if (planetMeta && (hay.includes(planetMeta.hi) || hay.includes(planetMeta.en.toLowerCase()))) score += 4;
      if (houseNum && String(l.house || '').split(/[,\s]+/).includes(String(houseNum))) score += 4;
      for (const kw of keywords) {
        if (hay.includes(kw)) score += 3;
      }

      if (score > 0) {
        scored.push({
          id: l.id,
          path_number: l.path_number,
          title_hi: l.title_hi || '',
          planet: l.planet || '',
          house: l.house || '',
          category: l.category || '',
          summary_hi: (l.summary_hi || l.clean_text || '').slice(0, 320),
          relevanceScore: score
        });
      }
    }

    scored.sort((a, b) => b.relevanceScore - a.relevanceScore);
    return {
      totalScanned: arr.length,
      totalMatched: scored.length,
      items: scored.slice(0, limit)
    };
  }

  function rotateChartToSign(chart, referenceSignNum) {
    const refSign = normalizeSignNum(referenceSignNum);
    const planets = getAllPlanetsNormalized(chart);
    const rotatedHouses = [];
    for (let h = 1; h <= 12; h++) {
      const signNum = ((refSign - 1 + (h - 1)) % 12) + 1;
      const rashi = RASHI_DATA[signNum - 1];
      const occupants = Object.values(planets)
        .filter(p => p.signNum === signNum)
        .map(p => ({ planetCode: p.planetCode, nameEn: p.nameEn, nameHi: p.nameHi, glyph: p.glyph, degreeDms: formatDMS(p.signDegree), retrograde: p.retrograde }));
      rotatedHouses.push({
        rotatedHouseNumber: h,
        signNum,
        signEn: rashi.en,
        signHi: rashi.hi,
        lord: rashi.lord,
        occupants
      });
    }
    const rotatedPlanets = {};
    for (const [code, p] of Object.entries(planets)) {
      rotatedPlanets[code] = {
        planetCode: code,
        signNum: p.signNum,
        rotatedHouseNumber: ((p.signNum - refSign + 12) % 12) + 1,
        natalHouseNumber: p.houseNumber
      };
    }
    return {
      referenceSignNum: refSign,
      referenceSignEn: RASHI_DATA[refSign - 1].en,
      referenceSignHi: RASHI_DATA[refSign - 1].hi,
      houses: rotatedHouses,
      planets: rotatedPlanets
    };
  }

  // ============================================================================
  // 3. GRAHA EXPLORER (ALL 20 RIGHT-CLICK ITEMS)
  // ============================================================================

  function inspectGrahaExplorer(chart, planetCode, ctx = {}) {
    const code = normalizePlanetCode(planetCode);
    if (!code || !GRAHA_DATA[code]) {
      throw new Error(`Invalid planetCode for Graha Explorer: ${planetCode}`);
    }
    const p = getPlanetEntry(chart, code);
    if (!p) {
      throw new Error(`Planet ${code} not found in chart`);
    }

    const meta = GRAHA_DATA[code];
    const allPlanets = getAllPlanetsNormalized(chart);
    const housesRuled = getHousesRuledByPlanet(chart, code);
    const dignity = evaluatePlanetDignity(chart, p);

    // 4. Yogakaraka check
    const rulesKendra = housesRuled.some(h => [1, 4, 7, 10].includes(h.houseNumber));
    const rulesTrikona = housesRuled.some(h => [1, 5, 9].includes(h.houseNumber));
    const isYogakaraka = rulesKendra && rulesTrikona && housesRuled.length >= 2;
    const houseLordship = {
      housesRuled,
      isYogakaraka,
      dispositor: {
        planetCode: dignity.signLord,
        nameEn: dignity.signLordEn,
        placedInHouse: allPlanets[dignity.signLord] ? allPlanets[dignity.signLord].houseNumber : null,
        placedInSign: allPlanets[dignity.signLord] ? allPlanets[dignity.signLord].signEn : null
      }
    };

    // 6. Shadbala
    let shadbala = null;
    if (chart && chart.shadbala) {
      const sbSrc = chart.shadbala[code] || (chart.shadbala.planets && chart.shadbala.planets[code]) || null;
      if (sbSrc) {
        shadbala = { ...sbSrc, estimated: false };
      }
    }
    if (!shadbala) {
      const baseVirupa = dignity.isExalted ? 420 : (dignity.isOwn ? 380 : (dignity.isDebilitated ? 240 : 320));
      const requiredMap = { Su: 390, Mo: 360, Ma: 300, Me: 420, Ju: 390, Ve: 330, Sa: 300, Ra: 300, Ke: 300 };
      const req = requiredMap[code] || 330;
      shadbala = {
        totalVirupas: baseVirupa,
        totalRupas: Number((baseVirupa / 60).toFixed(2)),
        requiredVirupas: req,
        ratio: Number((baseVirupa / req).toFixed(2)),
        meetsMinimum: baseVirupa >= req,
        estimated: true
      };
    }

    // 7. Ashtakavarga
    let ashtakavarga = null;
    if (chart && chart.ashtakavarga) {
      const bavArr = chart.ashtakavarga.bav && chart.ashtakavarga.bav[code];
      const savArr = chart.ashtakavarga.sav;
      const signIdx = p.signNum - 1;
      ashtakavarga = {
        bavInCurrentSign: Array.isArray(bavArr) ? bavArr[signIdx] : null,
        savInCurrentSign: Array.isArray(savArr) ? savArr[signIdx] : null,
        bavBySign: Array.isArray(bavArr) ? bavArr : null,
        savBySign: Array.isArray(savArr) ? savArr : null,
        estimated: false
      };
    } else {
      ashtakavarga = {
        bavInCurrentSign: dignity.isExalted ? 6 : (dignity.isOwn ? 5 : (dignity.isDebilitated ? 2 : 4)),
        savInCurrentSign: 28,
        bavBySign: null,
        savBySign: null,
        estimated: true
      };
    }

    // 8. Aspects ON planet (Parashari Drishti + Conjunctions)
    const aspectsOnPlanet = [];
    for (const [otherCode, otherP] of Object.entries(allPlanets)) {
      if (otherCode === code) continue;
      if (otherP.houseNumber === p.houseNumber) {
        aspectsOnPlanet.push({
          fromPlanet: otherCode,
          fromNameEn: otherP.nameEn,
          fromNameHi: otherP.nameHi,
          relation: 'Conjunction (Yuti)',
          orbDeg: Number(angularDiff(otherP.longitudeDeg, p.longitudeDeg).toFixed(2))
        });
      }
      const aspHouses = getParashariAspectHouses(otherP.houseNumber, otherCode);
      const hit = aspHouses.find(a => a.targetHouse === p.houseNumber);
      if (hit) {
        aspectsOnPlanet.push({
          fromPlanet: otherCode,
          fromNameEn: otherP.nameEn,
          fromNameHi: otherP.nameHi,
          relation: hit.type,
          aspectOffset: hit.offset
        });
      }
    }

    // 9. Aspects FROM planet
    const aspectsFromPlanet = getParashariAspectHouses(p.houseNumber, code).map(a => {
      const targetPlanets = Object.values(allPlanets)
        .filter(op => op.planetCode !== code && op.houseNumber === a.targetHouse)
        .map(op => op.planetCode);
      return {
        ...a,
        targetSignNum: ((getLagnaSignNum(chart) - 1 + (a.targetHouse - 1)) % 12) + 1,
        aspectedPlanets: targetPlanets
      };
    });

    // 10. Degree-Aspect Orbs (Tajika / Longitudinal)
    const MAJOR_ANGLES = [
      { angle: 0, name: 'Conjunction (0°)', maxOrb: 12 },
      { angle: 60, name: 'Sextile / Ithasala-60 (60°)', maxOrb: 8 },
      { angle: 90, name: 'Square / Kendra-90 (90°)', maxOrb: 10 },
      { angle: 120, name: 'Trine / Trikona-120 (120°)', maxOrb: 10 },
      { angle: 180, name: 'Opposition / Samasaptaka (180°)', maxOrb: 12 }
    ];
    const degreeAspectOrbs = [];
    for (const [otherCode, otherP] of Object.entries(allPlanets)) {
      if (otherCode === code) continue;
      const sep = angularDiff(p.longitudeDeg, otherP.longitudeDeg);
      for (const spec of MAJOR_ANGLES) {
        const orb = Math.abs(sep - spec.angle);
        if (orb <= spec.maxOrb) {
          degreeAspectOrbs.push({
            otherPlanet: otherCode,
            otherNameEn: otherP.nameEn,
            aspectName: spec.name,
            exactAngle: spec.angle,
            separationDeg: Number(sep.toFixed(2)),
            orbDeg: Number(orb.toFixed(2)),
            orbDms: formatDMS(orb),
            strength: orb <= 3 ? 'Exact / Tight' : (orb <= 7 ? 'Moderate' : 'Wide')
          });
        }
      }
    }
    degreeAspectOrbs.sort((a, b) => a.orbDeg - b.orbDeg);

    // 11. Yoga search
    const allYogas = detectBuiltInYogas(chart);
    const matchingYogas = allYogas.filter(y => {
      const plist = Array.isArray(y.planets) ? y.planets.map(normalizePlanetCode) : [];
      const text = `${y.name || ''} ${y.nameEn || ''} ${y.description || ''}`.toLowerCase();
      return plist.includes(code) || text.includes(meta.en.toLowerCase()) || text.includes(meta.hi);
    });

    // 12. Similar chart placements across DB
    const dbCharts = Array.isArray(ctx.charts) ? ctx.charts : (Array.isArray(ctx.chartDb) ? ctx.chartDb : []);
    const similarPlacements = dbCharts.length
      ? findSimilarPlacements(dbCharts, code, { signNum: p.signNum, houseNumber: p.houseNumber, nakshatraNum: p.nakshatraNum })
      : { totalSearched: 0, matchCount: 0, matches: [] };

    // 13. Upcoming transits (mean sidereal estimate from referenceDate)
    const refDateStr = ctx.referenceDate || new Date().toISOString().slice(0, 10);
    const refMs = Date.parse(refDateStr) || Date.now();
    const degToNextSign = meta.avgDailyMotion >= 0 ? (30 - p.signDegree) : p.signDegree;
    const daysToSignChange = Math.max(1, Math.round(Math.abs(degToNextSign / (meta.avgDailyMotion || 0.5))));
    const nextSignNum = meta.avgDailyMotion >= 0
      ? ((p.signNum % 12) + 1)
      : (((p.signNum - 2 + 12) % 12) + 1);
    const upcomingTransits = {
      referenceDate: refDateStr,
      natalSign: p.signEn,
      natalHouse: p.houseNumber,
      avgDailyMotionDeg: meta.avgDailyMotion,
      estimatedNextSignIngress: {
        nextSignNum,
        nextSignEn: RASHI_DATA[nextSignNum - 1].en,
        nextSignHi: RASHI_DATA[nextSignNum - 1].hi,
        estimatedDaysFromNatalCycle: daysToSignChange,
        note: 'Use live Gochar Wheel ephemeris for exact daily sidereal ingress.'
      }
    };

    // 14. Transit calendar link
    const transitCalendarLink = {
      action: 'OPEN_TRANSIT_CALENDAR',
      planetCode: code,
      natalSignNum: p.signNum,
      natalHouse: p.houseNumber,
      referenceDate: refDateStr,
      route: `#gochar-calendar?planet=${code}&date=${encodeURIComponent(refDateStr)}`
    };

    // 15. Glyph / Text toggle
    const glyphTextToggle = {
      preferredMode: ctx.displayMode === 'glyph' ? 'glyph' : 'text',
      glyph: meta.glyph,
      code,
      shortHi: meta.shortHi,
      nameEn: meta.en,
      nameHi: meta.hi,
      toggleAction: 'TOGGLE_GRAHA_DISPLAY_MODE'
    };

    // 16. Related Dasha periods
    const relatedDashaPeriods = extractDashasForPlanet(chart, code);

    // 17. Related classical sutras (read-only from 4,684 unified sutras)
    const relatedSutras = searchSutrasReadOnly(ctx.allSutras, {
      planetCode: code,
      houseNum: p.houseNumber,
      keywords: [meta.en, meta.hi, p.signHi, p.signEn]
    }, ctx.sutraLimit || 12);

    // 18. Saved research
    const allSaved = Array.isArray(ctx.savedResearch) ? ctx.savedResearch : [];
    const savedResearch = allSaved.filter(item =>
      normalizePlanetCode(item.planetCode || item.entityKey) === code ||
      String(item.tags || '').toLowerCase().includes(meta.en.toLowerCase())
    );

    // 19. Faladesh refs (Guruji lessons + classical book refs)
    const gurujiLessons = searchLessonsReadOnly(ctx.allLessons, {
      planetCode: code,
      houseNum: p.houseNumber,
      keywords: [meta.hi, meta.en]
    }, ctx.lessonLimit || 6);
    const faladeshRefs = {
      classicalBooks: [
        `${meta.classicalRef}`,
        `BPHS Bhava Phala — ${meta.en} in House ${p.houseNumber} (${BHAVA_DATA[p.houseNumber - 1].sanskrit})`,
        `Phaladeepika Ch. 8 — ${meta.en} in ${p.signEn} (${p.signHi})`
      ],
      gurujiLessons
    };

    // 20. Add to consultation notes payload
    const summaryEn = `${meta.en} (${meta.glyph}) in ${p.signEn} at ${formatDMS(p.signDegree)} (House ${p.houseNumber}, ${p.nakshatraEn} Pada ${p.pada}) — ${dignity.status}${p.retrograde ? ', Retrograde' : ''}${p.combust ? ', Combust' : ''}.`;
    const summaryHi = `${meta.hi} (${meta.glyph}) ${p.signHi} राशि में ${formatDMS(p.signDegree)} पर (${p.houseNumber}वें भाव, ${p.nakshatraHi} चरण ${p.pada}) — ${dignity.statusHi}${p.retrograde ? ', वक्री' : ''}${p.combust ? ', अस्त' : ''}।`;
    const addToConsultationNotes = {
      action: 'ADD_CONSULTATION_NOTE',
      entityType: 'graha',
      entityKey: code,
      titleEn: `Graha Explorer: ${meta.en} in House ${p.houseNumber} (${p.signEn})`,
      titleHi: `ग्रह अन्वेषक: ${meta.hi} (${p.houseNumber}वां भाव, ${p.signHi})`,
      summaryEn,
      summaryHi,
      citations: faladeshRefs.classicalBooks.concat(relatedSutras.items.slice(0, 3).map(s => `${s.source_book} (${s.sutra_id})`)),
      createdAt: new Date(refMs).toISOString()
    };

    const items = [
      { index: 1, id: 'classical_significations', labelEn: 'Classical Significations', labelHi: 'शास्त्रीय कारकत्व', summary: meta.karakaFor.join(', '), data: { karakaFor: meta.karakaFor, karakaForHi: meta.karakaForHi, element: meta.element, guna: meta.guna, deity: meta.deity, gemstone: meta.gemstone, nature: meta.nature, ref: meta.classicalRef } },
      { index: 2, id: 'summary', labelEn: 'Placement Summary', labelHi: 'स्थिति सारांश', summary: summaryEn, data: { summaryEn, summaryHi } },
      { index: 3, id: 'exact_dms_degree', labelEn: 'Exact DMS Degree', labelHi: 'सटीक अंश-कला-विकला', summary: `${formatDMS(p.signDegree)} ${p.signEn} (Abs ${formatDMS(p.longitudeDeg)})`, data: { longitudeDeg: p.longitudeDeg, longitudeDms: formatDMS(p.longitudeDeg), signDegree: p.signDegree, signDegreeDms: formatDMS(p.signDegree), nakshatra: p.nakshatraEn, nakshatraHi: p.nakshatraHi, pada: p.pada, speedDegPerDay: p.speedDegPerDay } },
      { index: 4, id: 'house_lordship', labelEn: 'House Lordship', labelHi: 'भाव स्वामित्व', summary: housesRuled.length ? `Lord of House ${housesRuled.map(h => h.houseNumber).join(', ')}${isYogakaraka ? ' (Yogakaraka)' : ''}` : 'Chhaya Graha (co-lordship by sign)', data: houseLordship },
      { index: 5, id: 'dignity', labelEn: 'Dignity & State', labelHi: 'अवस्था व बल स्थिति', summary: `${dignity.status} (${dignity.statusHi})`, data: dignity },
      { index: 6, id: 'shadbala', labelEn: 'Shadbala Strength', labelHi: 'षड्बल', summary: `${shadbala.totalRupas || (shadbala.totalVirupas / 60).toFixed(2)} Rupas`, data: shadbala },
      { index: 7, id: 'ashtakavarga', labelEn: 'Ashtakavarga Bindus', labelHi: 'अष्टकवर्ग बिंदु', summary: `BAV: ${ashtakavarga.bavInCurrentSign ?? '-'} / SAV: ${ashtakavarga.savInCurrentSign ?? '-'}`, data: ashtakavarga },
      { index: 8, id: 'aspects_on_planet', labelEn: 'Aspects ON Planet', labelHi: 'ग्रह पर दृष्टि एवं युति', summary: `${aspectsOnPlanet.length} aspect/conjunction influence(s)`, data: aspectsOnPlanet },
      { index: 9, id: 'aspects_from_planet', labelEn: 'Aspects FROM Planet', labelHi: 'ग्रह की दृष्टियाँ', summary: `Aspects House(s) ${aspectsFromPlanet.map(a => a.targetHouse).join(', ')}`, data: aspectsFromPlanet },
      { index: 10, id: 'degree_aspect_orbs', labelEn: 'Degree-Aspect Orbs', labelHi: 'अंशात्मक दृष्टि ओरब', summary: `${degreeAspectOrbs.length} longitudinal aspect(s)`, data: degreeAspectOrbs },
      { index: 11, id: 'yoga_search', labelEn: 'Yoga Search', labelHi: 'योग खोज', summary: `${matchingYogas.length} yoga(s) involving ${meta.en}`, data: matchingYogas },
      { index: 12, id: 'similar_chart_placements', labelEn: 'Similar Chart Placements', labelHi: 'डेटाबेस में समान स्थितियाँ', summary: `${similarPlacements.matchCount} similar chart(s)`, data: similarPlacements },
      { index: 13, id: 'upcoming_transits', labelEn: 'Upcoming Transits', labelHi: 'आगामी गोचर', summary: `Next sign: ${upcomingTransits.estimatedNextSignIngress.nextSignEn}`, data: upcomingTransits },
      { index: 14, id: 'transit_calendar_link', labelEn: 'Transit Calendar Link', labelHi: 'गोचर पंचांग लिंक', summary: transitCalendarLink.route, data: transitCalendarLink },
      { index: 15, id: 'glyph_text_toggle', labelEn: 'Glyph / Text Toggle', labelHi: 'चिह्न / नाम टॉगल', summary: `${meta.glyph} / ${meta.en} (${meta.hi})`, data: glyphTextToggle },
      { index: 16, id: 'related_dasha_periods', labelEn: 'Related Dasha Periods', labelHi: 'संबंधित दशा अवधियाँ', summary: `${relatedDashaPeriods.length} Vimshottari period(s)`, data: relatedDashaPeriods },
      { index: 17, id: 'related_classical_sutras', labelEn: 'Related Classical Sutras', labelHi: 'संबंधित शास्त्रीय सूत्र', summary: `${relatedSutras.totalMatched} matched out of ${relatedSutras.totalScanned}`, data: relatedSutras },
      { index: 18, id: 'saved_research', labelEn: 'Saved Research', labelHi: 'सहेजा गया शोध', summary: `${savedResearch.length} saved note(s)`, data: savedResearch },
      { index: 19, id: 'faladesh_refs', labelEn: 'Faladesh References', labelHi: 'फलादेश एवं गुरुजी संदर्भ', summary: `${faladeshRefs.classicalBooks.length} classical refs, ${gurujiLessons.totalMatched} Guruji lessons`, data: faladeshRefs },
      { index: 20, id: 'add_to_consultation_notes', labelEn: 'Add to Consultation Notes', labelHi: 'परामर्श नोट्स में जोड़ें', summary: addToConsultationNotes.titleEn, data: addToConsultationNotes }
    ];

    return {
      explorerType: 'graha',
      planetCode: code,
      planet: p,
      meta,
      itemCount: items.length,
      items,
      // Direct accessors for convenience
      summary: { summaryEn, summaryHi },
      houseLordship,
      dignity,
      shadbala,
      ashtakavarga,
      aspectsOnPlanet,
      aspectsFromPlanet,
      degreeAspectOrbs,
      yogas: matchingYogas,
      similarPlacements,
      upcomingTransits,
      transitCalendarLink,
      glyphTextToggle,
      relatedDashaPeriods,
      relatedSutras,
      savedResearch,
      faladeshRefs,
      addToConsultationNotes
    };
  }

  // ============================================================================
  // 4. BHAVA EXPLORER
  // ============================================================================

  function inspectBhavaExplorer(chart, houseNum, ctx = {}) {
    const hNum = Math.trunc(Number(houseNum));
    if (!Number.isFinite(hNum) || hNum < 1 || hNum > 12) {
      throw new Error(`Invalid houseNum for Bhava Explorer: ${houseNum}`);
    }
    const bhava = BHAVA_DATA[hNum - 1];
    const lagnaSign = getLagnaSignNum(chart);
    const signNum = ((lagnaSign - 1 + (hNum - 1)) % 12) + 1;
    const rashi = RASHI_DATA[signNum - 1];
    const allPlanets = getAllPlanetsNormalized(chart);

    // 1. Rotate chart to house as reference Lagna
    const rotatedChart = rotateChartToSign(chart, signNum);

    // 2. House lord & placement
    const lordCode = rashi.lord;
    const lordEntry = allPlanets[lordCode] || null;
    const lordDignity = lordEntry ? evaluatePlanetDignity(chart, lordEntry) : null;
    const bhavatBhavamOffset = lordEntry ? (((lordEntry.houseNumber - hNum + 12) % 12) + 1) : null;
    const houseLord = {
      lordCode,
      nameEn: GRAHA_DATA[lordCode].en,
      nameHi: GRAHA_DATA[lordCode].hi,
      placedInHouse: lordEntry ? lordEntry.houseNumber : null,
      placedInSign: lordEntry ? lordEntry.signEn : null,
      placedInSignHi: lordEntry ? lordEntry.signHi : null,
      dignity: lordDignity,
      housesAwayFromOwnBhava: bhavatBhavamOffset
    };

    // 3. Occupants
    const occupants = Object.values(allPlanets)
      .filter(p => p.houseNumber === hNum)
      .map(p => ({
        planetCode: p.planetCode,
        nameEn: p.nameEn,
        nameHi: p.nameHi,
        glyph: p.glyph,
        degreeDms: formatDMS(p.signDegree),
        dignity: evaluatePlanetDignity(chart, p).status,
        retrograde: p.retrograde,
        combust: p.combust
      }));

    // 4. Aspects on house
    const aspects = [];
    for (const [pCode, p] of Object.entries(allPlanets)) {
      const asp = getParashariAspectHouses(p.houseNumber, pCode).find(a => a.targetHouse === hNum);
      if (asp) {
        aspects.push({
          fromPlanet: pCode,
          fromNameEn: p.nameEn,
          fromNameHi: p.nameHi,
          aspectType: asp.type,
          isNaturalBenefic: ['Ju', 'Ve', 'Mo', 'Me'].includes(pCode)
        });
      }
    }

    // 5. Bhava Bala
    let bhavaBala = null;
    const bbSrc = chart && (chart.bhavbala || chart.bhavaBala);
    if (Array.isArray(bbSrc)) {
      const found = bbSrc.find(x => Number(x.houseNumber || x.house) === hNum) || bbSrc[hNum - 1];
      if (found) bhavaBala = { ...found, estimated: false };
    } else if (bbSrc && typeof bbSrc === 'object' && bbSrc[hNum]) {
      bhavaBala = { ...bbSrc[hNum], estimated: false };
    }
    if (!bhavaBala) {
      const beneficBoost = aspects.filter(a => a.isNaturalBenefic).length * 25 + occupants.filter(o => ['Ju', 'Ve', 'Mo', 'Me'].includes(o.planetCode)).length * 20;
      const totalVirupas = 360 + beneficBoost + (lordDignity && lordDignity.isExalted ? 60 : (lordDignity && lordDignity.isDebilitated ? -45 : 0));
      bhavaBala = {
        houseNumber: hNum,
        totalVirupas,
        totalRupas: Number((totalVirupas / 60).toFixed(2)),
        strengthBand: totalVirupas >= 420 ? 'Strong' : (totalVirupas >= 350 ? 'Moderate' : 'Needs Support'),
        estimated: true
      };
    }

    // 6. Involved yogas
    const allYogas = detectBuiltInYogas(chart);
    const involvedYogas = allYogas.filter(y => {
      const hList = Array.isArray(y.houses) ? y.houses.map(Number) : [];
      const pList = Array.isArray(y.planets) ? y.planets.map(normalizePlanetCode) : [];
      return hList.includes(hNum) || pList.includes(lordCode) || occupants.some(o => pList.includes(o.planetCode));
    });

    // 7. Relevant Dasha (lord + occupants + karakas)
    const dashaPlanets = Array.from(new Set([lordCode, ...occupants.map(o => o.planetCode), ...bhava.karakas]));
    const relevantDasha = [];
    for (const dp of dashaPlanets) {
      const periods = extractDashasForPlanet(chart, dp).slice(0, 3);
      relevantDasha.push({
        planetCode: dp,
        role: dp === lordCode ? 'Bhava Lord' : (occupants.some(o => o.planetCode === dp) ? 'Occupant' : 'Natural Karaka'),
        periods
      });
    }

    // 8. Transit influence
    const transitInfluence = {
      houseNumber: hNum,
      signNum,
      signEn: rashi.en,
      keyTransitTriggers: [
        `Jupiter transit over ${rashi.en} (House ${hNum}) or trines activates expansion of ${bhava.sanskrit} Bhava.`,
        `Saturn transit over ${rashi.en} (House ${hNum}) brings karmic consolidation & structural tests.`
      ],
      transitCalendarRoute: `#gochar-calendar?house=${hNum}&sign=${signNum}`
    };

    // 9. Classical Sutras (read-only)
    const classicalSutras = searchSutrasReadOnly(ctx.allSutras, {
      houseNum: hNum,
      planetCode: lordCode,
      keywords: [bhava.sanskrit, bhava.hi, rashi.hi]
    }, ctx.sutraLimit || 12);

    // 10. Saved interpretations + Guruji lessons
    const gurujiLessons = searchLessonsReadOnly(ctx.allLessons, {
      houseNum: hNum,
      planetCode: lordCode,
      keywords: [bhava.sanskrit, bhava.hi]
    }, ctx.lessonLimit || 6);

    const savedInterpretations = (Array.isArray(ctx.savedInterpretations) ? ctx.savedInterpretations : [])
      .filter(x => Number(x.houseNumber || x.entityKey) === hNum);

    return {
      explorerType: 'bhava',
      houseNumber: hNum,
      bhava,
      sign: rashi,
      rotatedChart,
      naturalSignifications: {
        en: bhava.significationsEn,
        hi: bhava.significationsHi,
        categories: bhava.categories,
        karakas: bhava.karakas.map(k => ({ code: k, en: GRAHA_DATA[k].en, hi: GRAHA_DATA[k].hi }))
      },
      houseLord,
      occupants,
      aspects,
      bhavaBala,
      involvedYogas,
      relevantDasha,
      transitInfluence,
      classicalSutras,
      savedInterpretations,
      gurujiLessons,
      addToConsultationNotes: {
        action: 'ADD_CONSULTATION_NOTE',
        entityType: 'bhava',
        entityKey: String(hNum),
        titleEn: `Bhava Explorer: House ${hNum} (${bhava.sanskrit}) — ${rashi.en}`,
        titleHi: `भाव अन्वेषक: ${bhava.hi} (${rashi.hi})`,
        summaryEn: `House ${hNum} (${rashi.en}) lord ${houseLord.nameEn} is in House ${houseLord.placedInHouse ?? '-'}, with ${occupants.length} occupant(s) and ${aspects.length} aspect(s).`
      }
    };
  }

  // ============================================================================
  // 5. RASHI & NAKSHATRA EXPLORERS
  // ============================================================================

  function inspectRashiExplorer(chart, signNum, ctx = {}) {
    const sNum = normalizeSignNum(signNum);
    const rashi = RASHI_DATA[sNum - 1];
    const lagnaSign = getLagnaSignNum(chart);
    const natalHouseNumber = ((sNum - lagnaSign + 12) % 12) + 1;
    const rotatedChart = rotateChartToSign(chart, sNum);
    const allPlanets = getAllPlanetsNormalized(chart);

    const planetsInRashi = Object.values(allPlanets)
      .filter(p => p.signNum === sNum)
      .map(p => ({
        planetCode: p.planetCode,
        nameEn: p.nameEn,
        nameHi: p.nameHi,
        glyph: p.glyph,
        degreeDms: formatDMS(p.signDegree),
        dignity: evaluatePlanetDignity(chart, p).status
      }));

    const lordEntry = allPlanets[rashi.lord] || null;
    const savBindus = (chart && chart.ashtakavarga && Array.isArray(chart.ashtakavarga.sav))
      ? chart.ashtakavarga.sav[sNum - 1]
      : null;

    const relatedSutras = searchSutrasReadOnly(ctx.allSutras, {
      planetCode: rashi.lord,
      keywords: [rashi.en, rashi.hi]
    }, ctx.sutraLimit || 8);

    return {
      explorerType: 'rashi',
      signNum: sNum,
      rashi,
      natalHouseNumber,
      rotatedChart,
      attributes: {
        element: rashi.element,
        modality: rashi.modality,
        lord: rashi.lord,
        lordEn: GRAHA_DATA[rashi.lord].en,
        lordHi: GRAHA_DATA[rashi.lord].hi,
        lordPlacementHouse: lordEntry ? lordEntry.houseNumber : null,
        gender: rashi.gender,
        direction: rashi.direction,
        rising: rashi.rising,
        bodyPart: rashi.bodyPart,
        guna: rashi.guna
      },
      planetsInRashi,
      savBindus,
      relatedSutras
    };
  }

  function inspectNakshatraExplorer(chart, nakIndex, ctx = {}) {
    let idx = Math.trunc(Number(nakIndex));
    if (!Number.isFinite(idx)) {
      // Allow lookup by name
      const low = String(nakIndex || '').trim().toLowerCase();
      idx = NAKSHATRA_DATA.findIndex(n => n.en.toLowerCase() === low || n.hi === String(nakIndex || '').trim());
      if (idx < 0) throw new Error(`Invalid nakIndex for Nakshatra Explorer: ${nakIndex}`);
    } else {
      if (ctx.oneBased || idx === 27) idx = idx - 1;
      if (idx < 0 || idx > 26) throw new Error(`nakIndex out of range (0-26): ${nakIndex}`);
    }

    const nak = NAKSHATRA_DATA[idx];
    const span = 360 / 27;
    const startDeg = idx * span;
    const endDeg = (idx + 1) * span;

    // 4 Padas with Navamsha signs (Ashwini Pada 1 starts at Aries #1)
    const padas = [];
    for (let p = 1; p <= 4; p++) {
      const pStart = startDeg + (p - 1) * (span / 4);
      const pEnd = startDeg + p * (span / 4);
      const navSignNum = ((idx * 4 + (p - 1)) % 12) + 1;
      const rashiSignNum = Math.floor(pStart / 30) + 1;
      padas.push({
        pada: p,
        startDms: formatDMS(pStart),
        endDms: formatDMS(pEnd),
        rashiSignNum,
        rashiEn: RASHI_DATA[rashiSignNum - 1].en,
        navamshaSignNum: navSignNum,
        navamshaEn: RASHI_DATA[navSignNum - 1].en,
        navamshaHi: RASHI_DATA[navSignNum - 1].hi
      });
    }

    const allPlanets = getAllPlanetsNormalized(chart);
    const planetsInNakshatra = Object.values(allPlanets)
      .filter(p => p.nakshatraNum === nak.num)
      .map(p => ({
        planetCode: p.planetCode,
        nameEn: p.nameEn,
        nameHi: p.nameHi,
        glyph: p.glyph,
        pada: p.pada,
        degreeDms: formatDMS(p.signDegree)
      }));

    if (chart && chart.lagna) {
      const lagnaNakNum = Number.isFinite(chart.lagna.nakshatraNum)
        ? chart.lagna.nakshatraNum
        : (Math.floor(norm360(chart.lagna.longitudeDeg || 0) / span) + 1);
      if (lagnaNakNum === nak.num) {
        planetsInNakshatra.unshift({
          planetCode: 'Asc',
          nameEn: 'Ascendant',
          nameHi: 'लग्न',
          glyph: 'Asc',
          pada: chart.lagna.pada || 1,
          degreeDms: formatDMS((chart.lagna.longitudeDeg || 0) % 30)
        });
      }
    }

    const relatedSutras = searchSutrasReadOnly(ctx.allSutras, {
      planetCode: nak.lord,
      keywords: [nak.en, nak.hi, nak.deity]
    }, ctx.sutraLimit || 8);

    return {
      explorerType: 'nakshatra',
      nakIndex: idx,
      nakshatraNum: nak.num,
      nakshatra: {
        ...nak,
        lordEn: GRAHA_DATA[nak.lord].en,
        lordHi: GRAHA_DATA[nak.lord].hi,
        startDeg: Number(startDeg.toFixed(4)),
        endDeg: Number(endDeg.toFixed(4)),
        startDms: formatDMS(startDeg),
        endDms: formatDMS(endDeg)
      },
      padas,
      planetsInNakshatra,
      classicalRefs: [nak.ref, `Vimshottari Lord: ${GRAHA_DATA[nak.lord].en} (${VIMSHOTTARI_YEARS[nak.lord]} yrs)`],
      relatedSutras
    };
  }

  // ============================================================================
  // 6. DASHA CELL EXPLORER (5-LEVEL MD/AD/PD/SD/PAD DRILLDOWN)
  // ============================================================================

  function computeVimshottariSubPeriods(parentLordCode, startIso, endIso, childLevel) {
    const pCode = normalizePlanetCode(parentLordCode) || 'Ke';
    const startMs = Date.parse(startIso) || Date.now();
    const endMs = Date.parse(endIso) || (startMs + 365.2425 * 86400000);
    const totalMs = Math.max(1, endMs - startMs);
    const startIdx = VIMSHOTTARI_ORDER.indexOf(pCode);
    const children = [];
    let cursor = startMs;

    for (let i = 0; i < 9; i++) {
      const lord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
      const frac = VIMSHOTTARI_YEARS[lord] / 120;
      const durMs = totalMs * frac;
      const next = (i === 8) ? endMs : (cursor + durMs);
      children.push({
        level: childLevel,
        lordCode: lord,
        lordEn: GRAHA_DATA[lord].en,
        lordHi: GRAHA_DATA[lord].hi,
        glyph: GRAHA_DATA[lord].glyph,
        startDate: new Date(cursor).toISOString().slice(0, 10),
        endDate: new Date(next).toISOString().slice(0, 10),
        startUtc: new Date(cursor).toISOString(),
        endUtc: new Date(next).toISOString(),
        durationDays: Number(((next - cursor) / 86400000).toFixed(2))
      });
      cursor = next;
    }
    return children;
  }

  function inspectDashaCellExplorer(chart, dashaPeriod = {}, ctx = {}) {
    const levelOrder = ['MD', 'AD', 'PD', 'SD', 'PAD'];
    const level = levelOrder.includes(String(dashaPeriod.level || 'MD').toUpperCase())
      ? String(dashaPeriod.level || 'MD').toUpperCase()
      : 'MD';
    const lordCode = normalizePlanetCode(dashaPeriod.lordCode || dashaPeriod.lord || dashaPeriod.planet || 'Ju') || 'Ju';
    const system = dashaPeriod.system || ctx.dashaSystem || 'vimshottari';

    const startIso = dashaPeriod.startUtc || dashaPeriod.startDate || new Date().toISOString().slice(0, 10);
    const startMs = Date.parse(startIso) || Date.now();
    const defaultDurDays = (VIMSHOTTARI_YEARS[lordCode] || 10) * 365.2425;
    const endIso = dashaPeriod.endUtc || dashaPeriod.endDate || new Date(startMs + defaultDurDays * 86400000).toISOString().slice(0, 10);
    const endMs = Date.parse(endIso) || (startMs + defaultDurDays * 86400000);
    const durationDays = Math.max(0.01, Number(((endMs - startMs) / 86400000).toFixed(2)));
    const midpointIso = new Date((startMs + endMs) / 2).toISOString().slice(0, 10);

    const pEntry = getPlanetEntry(chart, lordCode);
    const dignity = pEntry ? evaluatePlanetDignity(chart, pEntry) : null;
    const ruledHouses = getHousesRuledByPlanet(chart, lordCode);

    // 5-level drilldown chain (MD -> AD -> PD -> SD -> PAD)
    const levelIdx = levelOrder.indexOf(level);
    const drilldown = {};
    let curLord = lordCode;
    let curStart = new Date(startMs).toISOString();
    let curEnd = new Date(endMs).toISOString();

    for (let nextIdx = levelIdx + 1; nextIdx < levelOrder.length; nextIdx++) {
      const nextLvl = levelOrder[nextIdx];
      const subs = computeVimshottariSubPeriods(curLord, curStart, curEnd, nextLvl);
      drilldown[nextLvl] = subs;
      // Follow first child to demonstrate full 5-level chain down to PAD
      if (subs.length) {
        curLord = subs[0].lordCode;
        curStart = subs[0].startUtc;
        curEnd = subs[0].endUtc;
      }
    }

    const relatedSutras = searchSutrasReadOnly(ctx.allSutras, {
      planetCode: lordCode,
      houseNum: pEntry ? pEntry.houseNumber : null,
      keywords: ['दशा', 'dasha', GRAHA_DATA[lordCode].hi, GRAHA_DATA[lordCode].en]
    }, ctx.sutraLimit || 8);

    const gurujiLessons = searchLessonsReadOnly(ctx.allLessons, {
      planetCode: lordCode,
      houseNum: pEntry ? pEntry.houseNumber : null,
      keywords: ['दशा', 'dasha']
    }, ctx.lessonLimit || 4);

    const interpretationEn = pEntry
      ? `${GRAHA_DATA[lordCode].en} ${level} activates House ${pEntry.houseNumber} (${pEntry.signEn}) and its ruled house(s) ${ruledHouses.map(h => h.houseNumber).join(', ') || 'by dispositor'}. Dignity: ${dignity.status}.`
      : `${GRAHA_DATA[lordCode].en} ${level} period active from ${startIso.slice(0, 10)} to ${endIso.slice(0, 10)}.`;

    const interpretationHi = pEntry
      ? `${GRAHA_DATA[lordCode].hi} की ${level} दशा ${pEntry.houseNumber}वें भाव (${pEntry.signHi}) तथा स्वामित्व भाव (${ruledHouses.map(h => h.houseNumber).join(', ') || 'राशि स्वामी अनुसार'}) को सक्रिय करती है। अवस्था: ${dignity.statusHi}।`
      : `${GRAHA_DATA[lordCode].hi} की ${level} अवधि (${startIso.slice(0, 10)} से ${endIso.slice(0, 10)})।`;

    return {
      explorerType: 'dasha',
      system,
      periodDetails: {
        level,
        lordCode,
        lordEn: GRAHA_DATA[lordCode].en,
        lordHi: GRAHA_DATA[lordCode].hi,
        glyph: GRAHA_DATA[lordCode].glyph,
        startDate: new Date(startMs).toISOString().slice(0, 10),
        endDate: new Date(endMs).toISOString().slice(0, 10),
        durationDays,
        durationYears: Number((durationDays / 365.2425).toFixed(3)),
        natalHouse: pEntry ? pEntry.houseNumber : null,
        natalSign: pEntry ? pEntry.signEn : null,
        dignity: dignity ? dignity.status : null,
        housesRuled: ruledHouses.map(h => h.houseNumber)
      },
      interpretation: {
        en: interpretationEn,
        hi: interpretationHi,
        relatedSutras,
        gurujiLessons
      },
      updateAnimatedTransitDatePayload: {
        action: 'UPDATE_ANIMATED_TRANSIT_DATE',
        targetDate: new Date(startMs).toISOString().slice(0, 10),
        midpointDate: midpointIso,
        endDate: new Date(endMs).toISOString().slice(0, 10),
        dashaLevel: level,
        dashaLord: lordCode
      },
      drilldownLevels: levelOrder,
      drilldown,
      switchDashaSystem: {
        currentSystem: system,
        availableSystems: DASHA_SYSTEMS,
        buildSwitchPayload: (targetSystemId) => ({
          action: 'SWITCH_DASHA_SYSTEM',
          fromSystem: system,
          toSystem: targetSystemId
        })
      },
      saveToConsultationPayload: {
        action: 'ADD_CONSULTATION_NOTE',
        entityType: 'dasha',
        entityKey: `${level}:${lordCode}:${new Date(startMs).toISOString().slice(0, 10)}`,
        titleEn: `Dasha Explorer: ${GRAHA_DATA[lordCode].en} ${level} (${new Date(startMs).toISOString().slice(0, 10)} – ${new Date(endMs).toISOString().slice(0, 10)})`,
        titleHi: `दशा अन्वेषक: ${GRAHA_DATA[lordCode].hi} ${level}`,
        summaryEn: interpretationEn,
        summaryHi: interpretationHi
      }
    };
  }

  // ============================================================================
  // 7. CHART DATABASE & AND/OR RESEARCH QUERY ENGINE
  // ============================================================================

  function evaluateQueryRule(chart, rule) {
    if (!rule || !chart) return false;
    // Nested group support
    if (Array.isArray(rule.rules) || Array.isArray(rule.conditions)) {
      const children = rule.rules || rule.conditions;
      const logic = String(rule.logic || rule.operator || 'AND').toUpperCase();
      const raw = logic === 'OR'
        ? children.some(c => evaluateQueryRule(chart, c))
        : children.every(c => evaluateQueryRule(chart, c));
      return (rule.negate || rule.not) ? !raw : raw;
    }

    const type = String(rule.type || '').toLowerCase();
    let matched = false;

    if (type === 'planet_in_sign') {
      const p = getPlanetEntry(chart, rule.planet);
      const targets = Array.isArray(rule.signs) ? rule.signs.map(normalizeSignNum) : [normalizeSignNum(rule.sign ?? rule.signNum)];
      matched = Boolean(p && targets.includes(p.signNum));
    } else if (type === 'planet_in_house') {
      const p = getPlanetEntry(chart, rule.planet);
      const targets = Array.isArray(rule.houses) ? rule.houses.map(Number) : [Number(rule.house ?? rule.houseNumber)];
      matched = Boolean(p && targets.includes(p.houseNumber));
    } else if (type === 'planet_in_nakshatra') {
      const p = getPlanetEntry(chart, rule.planet);
      if (p) {
        const target = rule.nakshatra ?? rule.nakshatraNum;
        if (typeof target === 'number' || /^\d+$/.test(String(target))) {
          matched = p.nakshatraNum === Number(target);
        } else {
          const low = String(target || '').toLowerCase();
          matched = p.nakshatraEn.toLowerCase() === low || p.nakshatraHi === String(target || '');
        }
      }
    } else if (type === 'lagna_sign') {
      const lSign = getLagnaSignNum(chart);
      const targets = Array.isArray(rule.signs) ? rule.signs.map(normalizeSignNum) : [normalizeSignNum(rule.sign ?? rule.signNum)];
      matched = targets.includes(lSign);
    } else if (type === 'yoga') {
      const targetName = String(rule.yogaName || rule.name || rule.value || '').toLowerCase();
      const yogas = detectBuiltInYogas(chart);
      matched = yogas.some(y =>
        String(y.name || y.nameEn || '').toLowerCase().includes(targetName) ||
        String(y.nameHi || '').toLowerCase().includes(targetName)
      );
    } else if (type === 'retrograde') {
      const p = getPlanetEntry(chart, rule.planet);
      const expected = rule.value === undefined ? true : Boolean(rule.value);
      matched = Boolean(p && p.retrograde === expected);
    } else if (type === 'combust') {
      const p = getPlanetEntry(chart, rule.planet);
      const expected = rule.value === undefined ? true : Boolean(rule.value);
      matched = Boolean(p && p.combust === expected);
    } else if (type === 'exalted') {
      const p = getPlanetEntry(chart, rule.planet);
      matched = Boolean(p && evaluatePlanetDignity(chart, p).isExalted);
    } else if (type === 'debilitated') {
      const p = getPlanetEntry(chart, rule.planet);
      matched = Boolean(p && evaluatePlanetDignity(chart, p).isDebilitated);
    } else if (type === 'dignity') {
      const p = getPlanetEntry(chart, rule.planet);
      const target = String(rule.status || rule.value || '').toLowerCase();
      if (p) {
        const dig = evaluatePlanetDignity(chart, p);
        matched = dig.status.toLowerCase().includes(target) || dig.statusHi.toLowerCase().includes(target);
      }
    } else if (type === 'conjunction') {
      const list = (rule.planets || []).map(normalizePlanetCode).filter(Boolean);
      if (list.length >= 2) {
        const entries = list.map(c => getPlanetEntry(chart, c)).filter(Boolean);
        matched = entries.length === list.length && entries.every(e => e.signNum === entries[0].signNum);
      }
    } else if (type === 'aspect') {
      const fromP = getPlanetEntry(chart, rule.from || rule.planet);
      if (fromP) {
        const asp = getParashariAspectHouses(fromP.houseNumber, fromP.planetCode);
        if (rule.toHouse) {
          matched = asp.some(a => a.targetHouse === Number(rule.toHouse));
        } else if (rule.toPlanet) {
          const toP = getPlanetEntry(chart, rule.toPlanet);
          matched = Boolean(toP && asp.some(a => a.targetHouse === toP.houseNumber));
        }
      }
    } else if (type === 'meta_filter') {
      const val = (chart.meta && chart.meta[rule.field] !== undefined) ? chart.meta[rule.field] : chart[rule.field];
      matched = String(val ?? '').toLowerCase() === String(rule.value ?? '').toLowerCase();
    }

    return (rule.negate || rule.not) ? !matched : matched;
  }

  function queryChartDatabase(charts, querySpec = {}) {
    const list = Array.isArray(charts) ? charts : [];
    const matches = [];
    const matchedIndices = [];

    const hasRules = (Array.isArray(querySpec.rules) && querySpec.rules.length > 0) ||
      (Array.isArray(querySpec.conditions) && querySpec.conditions.length > 0) ||
      Boolean(querySpec.type);

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const ok = hasRules ? evaluateQueryRule(c, querySpec) : true;
      if (ok) {
        matches.push(c);
        matchedIndices.push(i);
      }
    }

    return {
      totalCharts: list.length,
      matchCount: matches.length,
      matchPct: list.length ? Number(((matches.length / list.length) * 100).toFixed(2)) : 0,
      matches,
      matchedIndices,
      querySpec,
      evaluatedAt: new Date().toISOString()
    };
  }

  function computeGroupStatistics(charts) {
    const list = Array.isArray(charts) ? charts : [];
    const total = list.length;

    const makeSignDist = () => RASHI_DATA.map(r => ({ signNum: r.num, signEn: r.en, signHi: r.hi, count: 0, pct: 0 }));
    const lagnaDist = makeSignDist();
    const moonSignDist = makeSignDist();
    const sunSignDist = makeSignDist();
    const nakshatraDist = NAKSHATRA_DATA.map(n => ({ nakshatraNum: n.num, en: n.en, hi: n.hi, lord: n.lord, count: 0, pct: 0 }));

    const planetSignMatrix = {};
    const planetHouseMatrix = {};
    const retrogradeCounts = {};
    const dignityCounts = {};
    for (const code of PLANET_ORDER) {
      planetSignMatrix[code] = new Array(12).fill(0);
      planetHouseMatrix[code] = new Array(12).fill(0);
      retrogradeCounts[code] = { count: 0, pct: 0 };
      dignityCounts[code] = { exalted: 0, debilitated: 0, own: 0, moolatrikona: 0 };
    }
    const yogaFreq = {};

    for (const chart of list) {
      const lSign = getLagnaSignNum(chart);
      lagnaDist[lSign - 1].count++;

      const allP = getAllPlanetsNormalized(chart);
      if (allP.Mo) {
        moonSignDist[allP.Mo.signNum - 1].count++;
        nakshatraDist[allP.Mo.nakshatraNum - 1].count++;
      }
      if (allP.Su) {
        sunSignDist[allP.Su.signNum - 1].count++;
      }

      for (const [code, p] of Object.entries(allP)) {
        planetSignMatrix[code][p.signNum - 1]++;
        planetHouseMatrix[code][p.houseNumber - 1]++;
        if (p.retrograde) retrogradeCounts[code].count++;
        const dig = evaluatePlanetDignity(chart, p);
        if (dig.isExalted) dignityCounts[code].exalted++;
        if (dig.isDebilitated) dignityCounts[code].debilitated++;
        if (dig.isOwn) dignityCounts[code].own++;
        if (dig.isMoolatrikona) dignityCounts[code].moolatrikona++;
      }

      const yogas = detectBuiltInYogas(chart);
      for (const y of yogas) {
        const k = y.name || y.nameEn || 'Unknown Yoga';
        yogaFreq[k] = (yogaFreq[k] || 0) + 1;
      }
    }

    const finalizePct = (arr) => arr.forEach(item => {
      item.pct = total ? Number(((item.count / total) * 100).toFixed(2)) : 0;
    });
    finalizePct(lagnaDist);
    finalizePct(moonSignDist);
    finalizePct(sunSignDist);
    finalizePct(nakshatraDist);
    for (const code of PLANET_ORDER) {
      retrogradeCounts[code].pct = total ? Number(((retrogradeCounts[code].count / total) * 100).toFixed(2)) : 0;
    }

    const topYogas = Object.entries(yogaFreq)
      .map(([name, count]) => ({ name, count, pct: total ? Number(((count / total) * 100).toFixed(2)) : 0 }))
      .sort((a, b) => b.count - a.count);

    return {
      totalCharts: total,
      lagnaDistribution: lagnaDist,
      moonSignDistribution: moonSignDist,
      sunSignDistribution: sunSignDist,
      nakshatraDistribution: nakshatraDist,
      planetSignMatrix,
      planetHouseMatrix,
      retrogradeCounts,
      dignityCounts,
      topYogas
    };
  }

  function findSimilarPlacements(charts, targetPlanet, criteria = {}) {
    const list = Array.isArray(charts) ? charts : [];
    const code = normalizePlanetCode(targetPlanet);
    if (!code) throw new Error(`Invalid targetPlanet: ${targetPlanet}`);

    let signNum = criteria.signNum ? normalizeSignNum(criteria.signNum) : null;
    let houseNumber = Number.isFinite(criteria.houseNumber) ? Number(criteria.houseNumber) : null;
    let nakshatraNum = Number.isFinite(criteria.nakshatraNum) ? Number(criteria.nakshatraNum) : null;
    let retrograde = criteria.retrograde !== undefined ? Boolean(criteria.retrograde) : null;

    if (criteria.referenceChart) {
      const refP = getPlanetEntry(criteria.referenceChart, code);
      if (refP) {
        if (signNum === null) signNum = refP.signNum;
        if (houseNumber === null) houseNumber = refP.houseNumber;
        if (nakshatraNum === null) nakshatraNum = refP.nakshatraNum;
      }
    }

    const activeWeights = [];
    if (signNum !== null) activeWeights.push(['sign', 40]);
    if (houseNumber !== null) activeWeights.push(['house', 30]);
    if (nakshatraNum !== null) activeWeights.push(['nakshatra', 20]);
    if (retrograde !== null) activeWeights.push(['retrograde', 10]);
    const totalWeight = activeWeights.reduce((s, x) => s + x[1], 0) || 100;

    const matches = [];
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const p = getPlanetEntry(c, code);
      if (!p) continue;
      let score = 0;
      const matchedFields = [];
      if (signNum !== null && p.signNum === signNum) { score += 40; matchedFields.push('sign'); }
      if (houseNumber !== null && p.houseNumber === houseNumber) { score += 30; matchedFields.push('house'); }
      if (nakshatraNum !== null && p.nakshatraNum === nakshatraNum) { score += 20; matchedFields.push('nakshatra'); }
      if (retrograde !== null && p.retrograde === retrograde) { score += 10; matchedFields.push('retrograde'); }

      if (score > 0) {
        const similarityPct = Math.round((score / totalWeight) * 100);
        matches.push({
          chartIndex: i,
          chartId: c.id || (c.meta && c.meta.id) || `chart_${i}`,
          name: c.name || (c.meta && c.meta.name) || `Chart #${i + 1}`,
          similarityPct,
          matchedFields,
          placement: { signNum: p.signNum, signEn: p.signEn, houseNumber: p.houseNumber, nakshatraEn: p.nakshatraEn, retrograde: p.retrograde }
        });
      }
    }

    matches.sort((a, b) => b.similarityPct - a.similarityPct);
    return {
      targetPlanet: code,
      criteria: { signNum, houseNumber, nakshatraNum, retrograde },
      totalSearched: list.length,
      matchCount: matches.length,
      matches
    };
  }

  function detectDuplicateCharts(charts) {
    const list = Array.isArray(charts) ? charts : [];
    const buckets = new Map();

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const meta = c.meta || {};
      const bDate = String(meta.birthDate || c.birthDate || '').trim();
      const bTime = String(meta.birthTime || c.birthTime || '').trim().slice(0, 5);
      const lat = Number.isFinite(Number(meta.latitude ?? c.latitude)) ? Number(meta.latitude ?? c.latitude).toFixed(2) : '';
      const lon = Number.isFinite(Number(meta.longitude ?? c.longitude)) ? Number(meta.longitude ?? c.longitude).toFixed(2) : '';

      let key;
      let matchType;
      if (bDate && bTime && lat && lon) {
        key = `exact:${bDate}|${bTime}|${lat}|${lon}`;
        matchType = 'Exact Birth Data (Date+Time+Coords)';
      } else {
        const lSign = getLagnaSignNum(c);
        const mo = getPlanetEntry(c, 'Mo');
        const su = getPlanetEntry(c, 'Su');
        const nameKey = String(c.name || meta.name || '').trim().toLowerCase();
        key = `astro:${nameKey}|${bDate}|L${lSign}|M${mo ? Math.round(mo.longitudeDeg * 10) : ''}|S${su ? Math.round(su.longitudeDeg * 10) : ''}`;
        matchType = 'Astrological Fingerprint + Identity';
      }

      if (!buckets.has(key)) buckets.set(key, { key, matchType, entries: [] });
      buckets.get(key).entries.push({
        chartIndex: i,
        chartId: c.id || meta.id || `chart_${i}`,
        name: c.name || meta.name || `Chart #${i + 1}`,
        birthDate: bDate,
        birthTime: bTime
      });
    }

    const duplicateGroups = [];
    let duplicateExtras = 0;
    for (const grp of buckets.values()) {
      if (grp.entries.length > 1) {
        duplicateGroups.push(grp);
        duplicateExtras += grp.entries.length - 1;
      }
    }

    return {
      totalCharts: list.length,
      duplicateGroupCount: duplicateGroups.length,
      duplicateGroups,
      uniqueCount: list.length - duplicateExtras
    };
  }

  function exportChartsPortability(charts, format = 'json') {
    const list = Array.isArray(charts) ? charts : [];
    const fmt = String(format || 'json').toLowerCase();

    if (fmt === 'json') {
      const payload = {
        schema: 'ShreejiJyotishKendra.PL9.ChartBundle.v1',
        exportedAt: new Date().toISOString(),
        count: list.length,
        charts: list.map((c, idx) => {
          const meta = c.meta || {};
          return {
            id: c.id || meta.id || `chart_${idx + 1}`,
            name: c.name || meta.name || `Native ${idx + 1}`,
            gender: c.gender || meta.gender || 'unknown',
            birthDate: meta.birthDate || c.birthDate || '',
            birthTime: meta.birthTime || c.birthTime || '',
            timezone: meta.timezone || c.timezone || 'Asia/Kolkata',
            place: meta.place || c.place || '',
            latitude: meta.latitude ?? c.latitude ?? null,
            longitude: meta.longitude ?? c.longitude ?? null,
            lagnaSignNum: getLagnaSignNum(c),
            planets: getAllPlanetsNormalized(c)
          };
        })
      };
      return {
        format: 'json',
        mimeType: 'application/json',
        extension: '.json',
        count: list.length,
        content: JSON.stringify(payload, null, 2)
      };
    }

    if (fmt === 'xml') {
      const rows = list.map((c, idx) => {
        const meta = c.meta || {};
        const name = c.name || meta.name || `Native ${idx + 1}`;
        const genderNum = String(c.gender || meta.gender || '').toLowerCase().startsWith('f') ? '1' : '0';
        const lat = Number(meta.latitude ?? c.latitude ?? 0);
        const lonEast = Number(meta.longitude ?? c.longitude ?? 0);
        const plLon = (-lonEast).toFixed(4); // PL9 BirthData XML convention: East is negative
        return [
          '  <BirthData>',
          `    <Name>${escapeXml(name)}</Name>`,
          `    <Gender>${genderNum}</Gender>`,
          `    <BirthDateISO>${escapeXml(meta.birthDate || c.birthDate || '')}</BirthDateISO>`,
          `    <BirthTimeISO>${escapeXml(meta.birthTime || c.birthTime || '')}</BirthTimeISO>`,
          `    <BirthDate>${escapeXml(meta.julianDayUt || '')}</BirthDate>`,
          `    <Place>${escapeXml(meta.place || c.place || '')}</Place>`,
          `    <Latitude>${lat.toFixed(4)}</Latitude>`,
          `    <Longitude>${plLon}</Longitude>`,
          `    <TimeZone>-5.5</TimeZone>`,
          `    <DST>0.0</DST>`,
          '  </BirthData>'
        ].join('\n');
      }).join('\n');

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<BirthDataCollection schema="PL9-Compatible" count="${list.length}">\n${rows}\n</BirthDataCollection>`;
      return {
        format: 'xml',
        mimeType: 'application/xml',
        extension: '.xml',
        count: list.length,
        content: xml
      };
    }

    if (fmt === 'csv') {
      const header = 'id,name,birthDate,birthTime,latitude,longitude,lagnaSign,moonSign,sunSign';
      const lines = list.map((c, idx) => {
        const meta = c.meta || {};
        const lSign = RASHI_DATA[getLagnaSignNum(c) - 1].en;
        const mo = getPlanetEntry(c, 'Mo');
        const su = getPlanetEntry(c, 'Su');
        const vals = [
          c.id || meta.id || `chart_${idx + 1}`,
          `"${String(c.name || meta.name || `Native ${idx + 1}`).replace(/"/g, '""')}"`,
          meta.birthDate || c.birthDate || '',
          meta.birthTime || c.birthTime || '',
          meta.latitude ?? c.latitude ?? '',
          meta.longitude ?? c.longitude ?? '',
          lSign,
          mo ? mo.signEn : '',
          su ? su.signEn : ''
        ];
        return vals.join(',');
      });
      return {
        format: 'csv',
        mimeType: 'text/csv',
        extension: '.csv',
        count: list.length,
        content: [header, ...lines].join('\n')
      };
    }

    throw new Error(`Unsupported export format: ${format}. Supported: json, xml, csv`);
  }

  // ============================================================================
  // 8. CLASSICAL LIBRARY & PERSONALIZED CHART TUTOR
  // ============================================================================

  function getClassicalReferenceBook(topic, allSutras, allLessons) {
    const rawTopic = String(topic || 'overview').trim();
    const low = rawTopic.toLowerCase();
    const sutrasArr = extractSutrasArray(allSutras);
    const lessonsArr = extractLessonsArray(allLessons);

    const isShashtiamsha = /shashtiamsha|shashty|d60|60\s*deit/i.test(low);
    const isNineGrahas = /graha|planet|nine\s*graha|navagraha/i.test(low);
    const isSixteenVargas = /varga|shodash|sixteen|divisional/i.test(low);

    let structuredChapter = null;
    if (isShashtiamsha) {
      structuredChapter = {
        chapterId: 'shashtiamsha_60_deities',
        titleEn: '60 Shashtiamsha (D60) Deities — BPHS Reference',
        titleHi: '60 षष्ट्यांश (D60) देवता संदर्भ',
        itemCount: SHASHTIAMSHA_DEITIES.length,
        entries: SHASHTIAMSHA_DEITIES
      };
    } else if (isNineGrahas) {
      structuredChapter = {
        chapterId: 'nine_grahas',
        titleEn: 'Nine Grahas (Navagraha) — Classical Compendium',
        titleHi: 'नवग्रह शास्त्रीय परिचय',
        itemCount: PLANET_ORDER.length,
        entries: PLANET_ORDER.map(c => GRAHA_DATA[c])
      };
    } else if (isSixteenVargas) {
      structuredChapter = {
        chapterId: 'sixteen_vargas',
        titleEn: 'Sixteen Vargas (Shodashvarga) — BPHS Reference',
        titleHi: 'षोडशवर्ग (16 वर्ग कुंडलियाँ)',
        itemCount: SIXTEEN_VARGAS.length,
        entries: SIXTEEN_VARGAS
      };
    }

    const topicKeywords = rawTopic.split(/[\s,/_-]+/).filter(w => w.length >= 2);
    const matchedSutras = searchSutrasReadOnly(sutrasArr, { keywords: topicKeywords }, 20);
    const matchedLessons = searchLessonsReadOnly(lessonsArr, { keywords: topicKeywords }, 10);

    // Strictly separate provenance layers
    const gurujiSutras = matchedSutras.items.filter(s => /guruji|premium|कक्षा|video/i.test(`${s.source_book} ${s.adhyay_shloka}`));
    const classicalSutras = matchedSutras.items.filter(s => !/guruji|premium|कक्षा|video/i.test(`${s.source_book} ${s.adhyay_shloka}`));

    return {
      explorerType: 'reference_book',
      topic: rawTopic,
      corpusStats: {
        totalSutrasAvailable: sutrasArr.length,
        totalLessonsAvailable: lessonsArr.length,
        readOnly: true
      },
      structuredChapter,
      builtInChapters: {
        shashtiamshaDeitiesCount: SHASHTIAMSHA_DEITIES.length,
        nineGrahasCount: PLANET_ORDER.length,
        sixteenVargasCount: SIXTEEN_VARGAS.length
      },
      provenance: {
        originalGuruji: {
          label: 'Original Guruji',
          lessons: matchedLessons.items,
          gurujiSutras
        },
        classicalSource: {
          label: 'Classical Source',
          structuredReference: structuredChapter ? structuredChapter.titleEn : null,
          sutras: classicalSutras
        },
        softwareExplanation: {
          label: 'Software Explanation',
          summaryEn: `Topic "${rawTopic}" scanned read-only across ${sutrasArr.length} unified sutras and ${lessonsArr.length} Guruji lessons.`
        }
      }
    };
  }

  function buildPersonalizedChartTutor(chart, ctx = {}) {
    const lagnaSign = getLagnaSignNum(chart);
    const lagnaRashi = RASHI_DATA[lagnaSign - 1];
    const allPlanets = getAllPlanetsNormalized(chart);
    const yogas = detectBuiltInYogas(chart);
    const sutrasArr = extractSutrasArray(ctx.allSutras);
    const lessonsArr = extractLessonsArray(ctx.allLessons);

    const lagnaLord = allPlanets[lagnaRashi.lord];
    const moon = allPlanets.Mo;
    const sun = allPlanets.Su;
    const tenthSign = ((lagnaSign - 1 + 9) % 12) + 1;
    const tenthLord = allPlanets[RASHI_DATA[tenthSign - 1].lord];
    const seventhSign = ((lagnaSign - 1 + 6) % 12) + 1;
    const seventhLord = allPlanets[RASHI_DATA[seventhSign - 1].lord];

    const strongPlanets = Object.values(allPlanets).filter(p => {
      const d = evaluatePlanetDignity(chart, p);
      return d.isExalted || d.isOwn || d.isMoolatrikona;
    });
    const weakPlanets = Object.values(allPlanets).filter(p => evaluatePlanetDignity(chart, p).isDebilitated);

    const d60LagnaSign = (chart && chart.vargas && chart.vargas.D60) ? chart.vargas.D60.lagnaSignNum : null;
    const lagnaLon = (chart && chart.lagna && Number.isFinite(chart.lagna.longitudeDeg)) ? chart.lagna.longitudeDeg : ((lagnaSign - 1) * 30 + 10);
    const d60PartIdx = Math.min(59, Math.floor(((lagnaLon % 30) / 30) * 60));
    const d60Deity = SHASHTIAMSHA_DEITIES[d60PartIdx];

    const makeTheme = (idx, id, titleEn, titleHi, searchCrit, classicalCitations, softwareEn, softwareHi, chartEvidence, promptHi, promptEn) => {
      const sRes = searchSutrasReadOnly(sutrasArr, searchCrit, 4);
      const lRes = searchLessonsReadOnly(lessonsArr, searchCrit, 3);
      return {
        themeNumber: idx,
        id,
        titleEn,
        titleHi,
        // STRICT 4-LAYER PROVENANCE SEPARATION
        originalGuruji: {
          label: 'Original Guruji',
          lessons: lRes.items,
          note: lRes.items.length ? `${lRes.items.length} Guruji lesson(s) matched read-only` : 'No Guruji lessons loaded or matched for this theme'
        },
        classicalSource: {
          label: 'Classical Source',
          citations: classicalCitations,
          sutras: sRes.items
        },
        softwareExplanation: {
          label: 'Software Explanation',
          summaryEn: softwareEn,
          summaryHi: softwareHi,
          chartEvidence
        },
        personalInterpretation: {
          label: 'Personal Interpretation',
          promptHi,
          promptEn,
          userNotes: ''
        }
      };
    };

    const themes = [
      makeTheme(
        1, 'lagna_and_personality',
        '1. Lagna & Core Personality Blueprint', '1. लग्न एवं व्यक्तित्व आधार',
        { houseNum: 1, planetCode: lagnaRashi.lord, keywords: ['लग्न', lagnaRashi.hi] },
        ['BPHS Ch. 12 (Tanu Bhava Phala)', 'Phaladeepika Ch. 15'],
        `Your Ascendant is ${lagnaRashi.en} (${lagnaRashi.hi}), ruled by ${GRAHA_DATA[lagnaRashi.lord].en}${lagnaLord ? ` placed in House ${lagnaLord.houseNumber} (${lagnaLord.signEn})` : ''}.`,
        `आपका लग्न ${lagnaRashi.hi} है, जिसके स्वामी ${GRAHA_DATA[lagnaRashi.lord].hi}${lagnaLord ? ` ${lagnaLord.houseNumber}वें भाव (${lagnaLord.signHi}) में स्थित हैं` : ''}।`,
        [{ lagna: lagnaRashi.en, lagnaLord: lagnaRashi.lord, lagnaLordHouse: lagnaLord ? lagnaLord.houseNumber : null }],
        'जातक के प्रत्यक्ष स्वभाव, शारीरिक गठन और जीवन दृष्टिकोण पर अपना अनुभव लिखें।',
        'Record your personal consultation observations on temperament and vitality.'
      ),
      makeTheme(
        2, 'moon_and_mind',
        '2. Moon Sign, Nakshatra & Emotional Mind', '2. चन्द्र राशि, नक्षत्र एवं मनःस्थिति',
        { planetCode: 'Mo', houseNum: moon ? moon.houseNumber : 4, keywords: ['चन्द्र', moon ? moon.nakshatraHi : 'मन'] },
        ['BPHS Ch. 3 (Chandra Swarupa)', 'Taittiriya Brahmana Nakshatra Devata'],
        moon ? `Moon sits in ${moon.signEn} (House ${moon.houseNumber}) in ${moon.nakshatraEn} Nakshatra Pada ${moon.pada}, ruled by ${GRAHA_DATA[moon.nakshatraLord].en}.` : 'Moon placement unavailable.',
        moon ? `चन्द्रमा ${moon.signHi} राशि (${moon.houseNumber}वें भाव) में ${moon.nakshatraHi} नक्षत्र (चरण ${moon.pada}) में स्थित हैं।` : 'चन्द्र स्थिति उपलब्ध नहीं।',
        moon ? [{ sign: moon.signEn, house: moon.houseNumber, nakshatra: moon.nakshatraEn, pada: moon.pada }] : [],
        'जातक की भावनात्मक प्रतिक्रिया और मानसिक शांति के व्यावहारिक बिंदुओं को लिखें।',
        'Note how the native experiences emotional rhythms and Moon-based habits.'
      ),
      makeTheme(
        3, 'sun_and_soul',
        '3. Sun Placement, Soul Purpose & Authority', '3. सूर्य, आत्मा एवं प्रतिष्ठा',
        { planetCode: 'Su', houseNum: sun ? sun.houseNumber : 1, keywords: ['सूर्य', 'पिता', 'आत्मा'] },
        ['BPHS Ch. 3 & Ch. 24', 'Saravali Ch. 30'],
        sun ? `Sun is placed in ${sun.signEn} (House ${sun.houseNumber}) at ${formatDMS(sun.signDegree)} (${evaluatePlanetDignity(chart, sun).status}).` : 'Sun placement unavailable.',
        sun ? `सूर्य ${sun.signHi} राशि में ${sun.houseNumber}वें भाव पर ${formatDMS(sun.signDegree)} अंश में स्थित हैं।` : 'सूर्य स्थिति उपलब्ध नहीं।',
        sun ? [{ sign: sun.signEn, house: sun.houseNumber, dignity: evaluatePlanetDignity(chart, sun).status }] : [],
        'पिता, नेतृत्व क्षमता और आत्मविश्वास से जुड़े वास्तविक अनुभव जोड़ें।',
        'Add personal notes regarding authority, father, and self-expression.'
      ),
      makeTheme(
        4, 'house_lords_and_kendra_trikona',
        '4. House Lords, Kendras & Trikonas', '4. भावेश, केन्द्र-त्रिकोण एवं योगकारक',
        { keywords: ['केन्द्र', 'त्रिकोण', 'राजयोग'] },
        ['BPHS Ch. 34 (Yogakaraka Grahas)', 'Bhavartha Ratnakara'],
        `For ${lagnaRashi.en} Lagna, Kendra houses (1,4,7,10) and Trikona houses (1,5,9) govern core Raja Yoga dynamics.`,
        `${lagnaRashi.hi} लग्न के लिए केन्द्र (1,4,7,10) एवं त्रिकोण (1,5,9) के स्वामियों का संबंध राजयोग का आधार बनता है।`,
        [1, 4, 5, 7, 9, 10].map(h => {
          const s = ((lagnaSign - 1 + (h - 1)) % 12) + 1;
          const lc = RASHI_DATA[s - 1].lord;
          return { house: h, lord: lc, placedInHouse: allPlanets[lc] ? allPlanets[lc].houseNumber : null };
        }),
        'कुंडली में कौन से भावेश परस्पर संबंध बना रहे हैं, अपनी टिप्पणी लिखें।',
        'Document functional benefics and Kendra-Trikona connections observed.'
      ),
      makeTheme(
        5, 'planetary_dignities_and_strength',
        '5. Planetary Dignities & Bala Assessment', '5. ग्रह बल, उच्च-नीच एवं षड्बल',
        { keywords: ['उच्च', 'नीच', 'षड्बल', 'बल'] },
        ['BPHS Ch. 27 (Shadbala Adhyaya)', 'Phaladeepika Ch. 4'],
        `Strong (Exalted/Own/MT) planets: ${strongPlanets.map(p => p.nameEn).join(', ') || 'None'}; Debilitated: ${weakPlanets.map(p => p.nameEn).join(', ') || 'None'}.`,
        `बली (उच्च/स्वगृही) ग्रह: ${strongPlanets.map(p => p.nameHi).join(', ') || 'कोई नहीं'}; नीचस्थ ग्रह: ${weakPlanets.map(p => p.nameHi).join(', ') || 'कोई नहीं'}।`,
        { strong: strongPlanets.map(p => p.planetCode), debilitated: weakPlanets.map(p => p.planetCode) },
        'नीचभंग या वक्री ग्रहों के व्यावहारिक फल पर अपना निर्णय लिखें।',
        'Record practical strength nuances including retrogression and combustion.'
      ),
      makeTheme(
        6, 'yogas_in_your_chart',
        '6. Key Classical Yogas in This Chart', '6. कुंडली के प्रमुख शास्त्रीय योग',
        { keywords: ['योग', 'गजकेसरी', 'राजयोग', 'धनयोग'] },
        ['BPHS Ch. 35-41 (Yoga Adhyayas)', 'Phaladeepika Ch. 6'],
        `${yogas.length} yoga(s) detected: ${yogas.slice(0, 5).map(y => y.name || y.nameEn).join(', ') || 'Evaluate subtle Bhava combinations'}.`,
        `कुंडली में ${yogas.length} प्रमुख योग पहचाने गए: ${yogas.slice(0, 5).map(y => y.nameHi || y.name).join(', ') || 'सूक्ष्म भाव योग देखें'}।`,
        yogas.slice(0, 6),
        'इन योगों के फलीभूत होने की दशा व आयु पर अपनी टिप्पणी लिखें।',
        'Note which yogas have already manifested and which await activation.'
      ),
      makeTheme(
        7, 'career_and_wealth_axis',
        '7. Career (10th) & Wealth (2nd/11th) Axis', '7. कर्म (10वां) एवं धन (2-11वां) अक्ष',
        { houseNum: 10, planetCode: tenthLord ? tenthLord.planetCode : 'Sa', keywords: ['कर्म', 'आजीविका', 'धन', 'व्यापार'] },
        ['BPHS Ch. 21 (Karma Bhava) & Ch. 13 (Dhana Bhava)', 'Dashamsha (D10) Principles'],
        `10th House is ${RASHI_DATA[tenthSign - 1].en}${tenthLord ? ` with lord ${tenthLord.nameEn} in House ${tenthLord.houseNumber}` : ''}.`,
        `दशम भाव में ${RASHI_DATA[tenthSign - 1].hi} राशि है${tenthLord ? ` और दशमेश ${tenthLord.nameHi} ${tenthLord.houseNumber}वें भाव में स्थित हैं` : ''}।`,
        { tenthSign: RASHI_DATA[tenthSign - 1].en, tenthLordHouse: tenthLord ? tenthLord.houseNumber : null },
        'नौकरी बनाम व्यापार और आय के स्रोतों पर अपना परामर्श लिखें।',
        'Add career direction notes (service vs. business) and D10 confirmation.'
      ),
      makeTheme(
        8, 'relationships_and_navamsha',
        '8. Relationships (7th House) & Navamsha (D9)', '8. दांपत्य (सप्तम भाव) एवं नवमांश (D9)',
        { houseNum: 7, planetCode: seventhLord ? seventhLord.planetCode : 'Ve', keywords: ['विवाह', 'सप्तम', 'नवमांश'] },
        ['BPHS Ch. 18 (Kalatra Bhava)', 'Phaladeepika Ch. 11'],
        `7th House is ${RASHI_DATA[seventhSign - 1].en}${seventhLord ? ` with lord ${seventhLord.nameEn} in House ${seventhLord.houseNumber}` : ''}. Venus is in House ${allPlanets.Ve ? allPlanets.Ve.houseNumber : '-'}.`,
        `सप्तम भाव में ${RASHI_DATA[seventhSign - 1].hi} राशि है${seventhLord ? ` तथा सप्तमेश ${seventhLord.nameHi} ${seventhLord.houseNumber}वें भाव में हैं` : ''}।`,
        { seventhSign: RASHI_DATA[seventhSign - 1].en, seventhLordHouse: seventhLord ? seventhLord.houseNumber : null, venusHouse: allPlanets.Ve ? allPlanets.Ve.houseNumber : null },
        'वैवाहिक सामंजस्य और नवमांश बल पर अपनी टिप्पणियाँ दर्ज करें।',
        'Record relationship dynamics, spouse indicators, and D9 dignity.'
      ),
      makeTheme(
        9, 'dasha_timing_roadmap',
        '9. Vimshottari Dasha Timing Roadmap', '9. विंशोत्तरी दशा एवं समय चक्र',
        { keywords: ['दशा', 'अन्तर्दशा', 'गोचर'] },
        ['BPHS Ch. 46 (Vimshottari Dasha Phala)', 'Phaladeepika Ch. 19'],
        `Vimshottari sequence starts from Moon's Nakshatra lord (${moon ? GRAHA_DATA[moon.nakshatraLord].en : 'N/A'}), activating natal promises sequentially.`,
        `विंशोत्तरी दशा क्रम चन्द्र नक्षत्र स्वामी (${moon ? GRAHA_DATA[moon.nakshatraLord].hi : '-'}) से आरंभ होकर जन्म वादों को क्रमशः फलित करता है।`,
        { moonNakshatraLord: moon ? moon.nakshatraLord : null },
        'वर्तमान महादशा-अन्तर्दशा के जीवंत अनुभव और आगामी गोचर मिलान लिखें।',
        'Document current MD/AD events and double-transit confirmations.'
      ),
      makeTheme(
        10, 'vargas_and_d60_karma',
        '10. Shodashvarga & D60 Shashtiamsha Karma', '10. षोडशवर्ग एवं षष्ट्यांश (D60) कर्म संकेत',
        { keywords: ['षष्ट्यांश', 'नवमांश', 'वर्ग', 'कर्म'] },
        ['BPHS Ch. 6 & 7 (Shodashvarga & Shashtiamsha Devata)'],
        `Ascendant falls in Shashtiamsha #${d60Deity.num} (${d60Deity.en} / ${d60Deity.hi} — ${d60Deity.nature}: ${d60Deity.meaning}).`,
        `लग्न का षष्ट्यांश अंश #${d60Deity.num} (${d60Deity.hi} — ${d60Deity.nature}) में आता है।`,
        { d60Deity, d60LagnaSign },
        'गहन कर्म-संकेत और सूक्ष्म वर्ग पुष्टि (D9/D10/D60) पर निष्कर्ष लिखें।',
        'Capture deep karmic synthesis from D9, D10, and D60 Shashtiamsha.'
      )
    ];

    return {
      explorerType: 'tutor',
      themeCount: themes.length,
      provenancePolicy: ['Original Guruji', 'Classical Source', 'Software Explanation', 'Personal Interpretation'],
      chartSummary: {
        lagna: lagnaRashi.en,
        lagnaHi: lagnaRashi.hi,
        moonSign: moon ? moon.signEn : null,
        sunSign: sun ? sun.signEn : null
      },
      themes
    };
  }

  // ============================================================================
  // 9. CLEAN HTML RENDERERS (CONTEXT MENUS & EXPLORER DRAWER/MODAL)
  // ============================================================================

  function renderContextMenuHtml(entityType, entityKey, options = {}) {
    const type = String(entityType || 'graha').toLowerCase();
    const key = String(entityKey || '');
    let title = '';
    let menuItems = [];

    if (type === 'graha') {
      const code = normalizePlanetCode(key) || key;
      const meta = GRAHA_DATA[code] || { en: code, hi: code, glyph: '★' };
      title = `${meta.glyph} ${meta.en} (${meta.hi}) — Graha Explorer`;
      menuItems = [
        ['classical_significations', 'Classical Significations', 'शास्त्रीय कारकत्व'],
        ['summary', 'Placement Summary', 'स्थिति सारांश'],
        ['exact_dms_degree', 'Exact DMS Degree', 'सटीक अंश-कला'],
        ['house_lordship', 'House Lordship', 'भाव स्वामित्व'],
        ['dignity', 'Dignity & Avastha', 'उच्च-नीच अवस्था'],
        ['shadbala', 'Shadbala Strength', 'षड्बल'],
        ['ashtakavarga', 'Ashtakavarga Bindus', 'अष्टकवर्ग'],
        ['aspects_on_planet', 'Aspects ON Planet', 'ग्रह पर दृष्टि'],
        ['aspects_from_planet', 'Aspects FROM Planet', 'ग्रह की दृष्टि'],
        ['degree_aspect_orbs', 'Degree-Aspect Orbs', 'अंशात्मक दृष्टि ओरब'],
        ['yoga_search', 'Yoga Search', 'योग खोज'],
        ['similar_chart_placements', 'Similar Chart Placements (DB)', 'डेटाबेस में समान स्थिति'],
        ['upcoming_transits', 'Upcoming Transits', 'आगामी गोचर'],
        ['transit_calendar_link', 'Open Transit Calendar', 'गोचर पंचांग खोलें'],
        ['glyph_text_toggle', 'Toggle Glyph / Text', 'चिह्न / नाम बदलें'],
        ['related_dasha_periods', 'Related Dasha Periods', 'संबंधित दशाएँ'],
        ['related_classical_sutras', 'Related Classical Sutras', 'शास्त्रीय सूत्र (4,684)'],
        ['saved_research', 'Saved Research', 'सहेजा गया शोध'],
        ['faladesh_refs', 'Faladesh & Guruji Refs', 'फलादेश व गुरुजी संदर्भ'],
        ['add_to_consultation_notes', 'Add to Consultation Notes', 'परामर्श नोट्स में जोड़ें']
      ];
    } else if (type === 'bhava') {
      const hNum = Math.max(1, Math.min(12, Math.trunc(Number(key) || 1)));
      title = `House ${hNum} (${BHAVA_DATA[hNum - 1].hi}) — Bhava Explorer`;
      menuItems = [
        ['rotate_lagna', 'Rotate Chart to House as Lagna', 'इस भाव को लग्न मानकर घुमाएँ'],
        ['natural_significations', 'Natural Significations', 'नैसर्गिक कारकत्व'],
        ['house_lord', 'House Lord & Placement', 'भावेश स्थिति'],
        ['occupants_aspects', 'Occupants & Aspects', 'स्थित ग्रह व दृष्टियाँ'],
        ['bhava_bala', 'Bhava Bala', 'भाव बल'],
        ['involved_yogas', 'Involved Yogas', 'संबंधित योग'],
        ['relevant_dasha', 'Relevant Dasha', 'संबंधित दशा'],
        ['transit_influence', 'Transit Influence', 'गोचर प्रभाव'],
        ['classical_sutras', 'Classical Sutras', 'शास्त्रीय सूत्र'],
        ['saved_interpretations', 'Saved Interpretations', 'सहेजे गए फलकथन']
      ];
    } else if (type === 'rashi') {
      const sNum = normalizeSignNum(key);
      const r = RASHI_DATA[sNum - 1];
      title = `${r.glyph} ${r.en} (${r.hi}) — Rashi Explorer`;
      menuItems = [
        ['rotate_rashi', 'Rotate Chart to Rashi', 'इस राशि को लग्न मानकर घुमाएँ'],
        ['rashi_attributes', 'Element, Modality & Attributes', 'तत्व, स्वभाव व गुण'],
        ['planets_in_rashi', 'Planets in This Rashi', 'राशि में स्थित ग्रह'],
        ['classical_sutras', 'Classical Sutras', 'शास्त्रीय सूत्र']
      ];
    } else if (type === 'nakshatra') {
      const idx = Math.max(0, Math.min(26, Math.trunc(Number(key) || 0)));
      const n = NAKSHATRA_DATA[idx];
      title = `✦ ${n.en} (${n.hi}) — Nakshatra Explorer`;
      menuItems = [
        ['nak_deity_symbol', 'Deity, Symbol & Shakti', 'देवता, प्रतीक व शक्ति'],
        ['nak_padas', '4 Padas & Navamsha Map', 'चारों चरण व नवमांश'],
        ['nak_planets', 'Planets in This Nakshatra', 'इस नक्षत्र में स्थित ग्रह'],
        ['nak_refs', 'Classical References', 'शास्त्रीय संदर्भ']
      ];
    } else if (type === 'dasha') {
      title = `⏳ Dasha Cell (${escapeHtml(key)}) — Dasha Explorer`;
      menuItems = [
        ['period_details', 'Period Details & Interpretation', 'अवधि विवरण व फलकथन'],
        ['animate_transit', 'Sync Animated Transit Date', 'गोचर चक्र इस तिथि पर ले जाएँ'],
        ['drilldown_5level', 'MD / AD / PD / SD / PAD Drilldown', '5-स्तरीय सूक्ष्म दशा'],
        ['switch_system', 'Switch Dasha System', 'दशा पद्धति बदलें'],
        ['save_consultation', 'Save to Consultation Notes', 'परामर्श नोट्स में सहेजें']
      ];
    }

    const posStyle = (Number.isFinite(options.x) && Number.isFinite(options.y))
      ? ` style="left:${Math.round(options.x)}px;top:${Math.round(options.y)}px;"`
      : '';

    const itemsHtml = menuItems.map(([action, en, hi], idx) => (
      `<button type="button" class="pl9-ctx-item" role="menuitem" data-pl9-action="${escapeHtml(action)}" data-entity-type="${escapeHtml(type)}" data-entity-key="${escapeHtml(key)}" data-item-index="${idx + 1}">` +
        `<span class="pl9-ctx-en">${escapeHtml(en)}</span>` +
        `<span class="pl9-ctx-hi">${escapeHtml(hi)}</span>` +
      `</button>`
    )).join('\n');

    return `<div class="pl9-context-menu" role="menu" data-entity-type="${escapeHtml(type)}" data-entity-key="${escapeHtml(key)}"${posStyle}>\n` +
      `  <div class="pl9-ctx-header">${escapeHtml(title)}</div>\n` +
      `  <div class="pl9-ctx-list">\n${itemsHtml}\n  </div>\n` +
      `</div>`;
  }

  function renderExplorerModalHtml(explorerData, options = {}) {
    if (!explorerData || typeof explorerData !== 'object') {
      return '<div class="pl9-explorer-drawer pl9-empty"><p>No explorer data available.</p></div>';
    }
    const type = explorerData.explorerType || 'generic';
    const drawerId = escapeHtml(options.id || `pl9-explorer-${type}`);
    let heading = 'Parashara Explorer';
    let bodyHtml = '';

    if (type === 'graha') {
      const m = explorerData.meta || {};
      heading = `${m.glyph || ''} ${m.en || explorerData.planetCode} (${m.hi || ''}) — Graha Explorer`;
      const rows = (explorerData.items || []).map(it => (
        `<section class="pl9-exp-card" data-item-id="${escapeHtml(it.id)}">` +
          `<header class="pl9-exp-card-hd"><span class="pl9-exp-idx">#${it.index}</span> <strong>${escapeHtml(it.labelEn)}</strong> <span class="pl9-hi">${escapeHtml(it.labelHi)}</span></header>` +
          `<div class="pl9-exp-card-body">${escapeHtml(it.summary)}</div>` +
        `</section>`
      )).join('\n');
      bodyHtml = `<div class="pl9-exp-summary-banner">${escapeHtml(explorerData.summary.summaryEn)}<br/><span class="pl9-hi">${escapeHtml(explorerData.summary.summaryHi)}</span></div>\n<div class="pl9-exp-grid">${rows}</div>`;
    } else if (type === 'bhava') {
      heading = `House ${explorerData.houseNumber} · ${explorerData.bhava.hi} (${explorerData.sign.en})`;
      bodyHtml = [
        `<div class="pl9-exp-section"><h4>House Lord &amp; Placement</h4><p>${escapeHtml(explorerData.houseLord.nameEn)} (${escapeHtml(explorerData.houseLord.nameHi)}) → House ${escapeHtml(explorerData.houseLord.placedInHouse ?? '-')} (${escapeHtml(explorerData.houseLord.placedInSign || '-')})</p></div>`,
        `<div class="pl9-exp-section"><h4>Natural Significations</h4><p>${escapeHtml(explorerData.naturalSignifications.en.join(' · '))}</p></div>`,
        `<div class="pl9-exp-section"><h4>Occupants (${explorerData.occupants.length}) &amp; Aspects (${explorerData.aspects.length})</h4><p>Occupants: ${escapeHtml(explorerData.occupants.map(o => `${o.glyph} ${o.nameEn}`).join(', ') || 'None')} | Aspects: ${escapeHtml(explorerData.aspects.map(a => a.fromNameEn).join(', ') || 'None')}</p></div>`,
        `<div class="pl9-exp-section"><h4>Bhava Bala</h4><p>${escapeHtml(explorerData.bhavaBala.totalRupas)} Rupas (${escapeHtml(explorerData.bhavaBala.strengthBand || '')})</p></div>`,
        `<div class="pl9-exp-section"><h4>Rotated Chart Reference</h4><p>Rotated Lagna: ${escapeHtml(explorerData.rotatedChart.referenceSignEn)} (${escapeHtml(explorerData.rotatedChart.referenceSignHi)})</p></div>`,
        `<div class="pl9-exp-section"><h4>Classical Sutras Matched</h4><p>${explorerData.classicalSutras.totalMatched} matched (read-only from ${explorerData.classicalSutras.totalScanned})</p></div>`
      ].join('\n');
    } else if (type === 'rashi') {
      heading = `${explorerData.rashi.glyph} ${explorerData.rashi.en} (${explorerData.rashi.hi}) — Rashi Explorer`;
      bodyHtml = `<div class="pl9-exp-section"><p>Element: ${escapeHtml(explorerData.attributes.element)} | Modality: ${escapeHtml(explorerData.attributes.modality)} | Lord: ${escapeHtml(explorerData.attributes.lordEn)} | Natal House: ${explorerData.natalHouseNumber}</p></div>` +
        `<div class="pl9-exp-section"><h4>Planets in Rashi</h4><p>${escapeHtml(explorerData.planetsInRashi.map(p => `${p.glyph} ${p.nameEn} (${p.degreeDms})`).join(', ') || 'None')}</p></div>`;
    } else if (type === 'nakshatra') {
      const n = explorerData.nakshatra;
      heading = `✦ ${n.en} (${n.hi}) — Nakshatra Explorer`;
      const padaList = (explorerData.padas || []).map(p => `<li>Pada ${p.pada}: ${escapeHtml(p.startDms)}–${escapeHtml(p.endDms)} (Navamsha: ${escapeHtml(p.navamshaEn)})</li>`).join('');
      bodyHtml = `<div class="pl9-exp-section"><p>Deity: ${escapeHtml(n.deity)} | Symbol: ${escapeHtml(n.symbol)} | Lord: ${escapeHtml(n.lordEn)} | Gana: ${escapeHtml(n.gana)} | Nadi: ${escapeHtml(n.nadi)}</p><p>Shakti: ${escapeHtml(n.shakti)}</p></div>` +
        `<div class="pl9-exp-section"><h4>4 Padas</h4><ul>${padaList}</ul></div>`;
    } else if (type === 'dasha') {
      const pd = explorerData.periodDetails;
      heading = `⏳ ${pd.glyph} ${pd.lordEn} ${pd.level} (${pd.startDate} – ${pd.endDate})`;
      bodyHtml = `<div class="pl9-exp-section"><p>${escapeHtml(explorerData.interpretation.en)}</p><p class="pl9-hi">${escapeHtml(explorerData.interpretation.hi)}</p></div>` +
        `<div class="pl9-exp-section"><h4>5-Level Drilldown Available</h4><p>Levels: ${escapeHtml(Object.keys(explorerData.drilldown || {}).join(' → ') || 'Leaf Level (PAD)')}</p></div>` +
        `<div class="pl9-exp-actions"><button type="button" data-pl9-action="UPDATE_ANIMATED_TRANSIT_DATE" data-target-date="${escapeHtml(explorerData.updateAnimatedTransitDatePayload.targetDate)}">Sync Animated Transit</button></div>`;
    } else if (type === 'tutor') {
      heading = `Personalized Chart Tutor (${explorerData.themeCount} Themes)`;
      bodyHtml = (explorerData.themes || []).map(t => (
        `<article class="pl9-tutor-theme" data-theme-id="${escapeHtml(t.id)}">` +
          `<h4>${escapeHtml(t.titleEn)} <span class="pl9-hi">${escapeHtml(t.titleHi)}</span></h4>` +
          `<div class="pl9-prov pl9-prov-guruji"><span class="pl9-badge">Original Guruji</span> ${escapeHtml(t.originalGuruji.note)}</div>` +
          `<div class="pl9-prov pl9-prov-classical"><span class="pl9-badge">Classical Source</span> ${escapeHtml(t.classicalSource.citations.join('; '))}</div>` +
          `<div class="pl9-prov pl9-prov-software"><span class="pl9-badge">Software Explanation</span> ${escapeHtml(t.softwareExplanation.summaryEn)}</div>` +
          `<div class="pl9-prov pl9-prov-personal"><span class="pl9-badge">Personal Interpretation</span> <em>${escapeHtml(t.personalInterpretation.promptEn)}</em></div>` +
        `</article>`
      )).join('\n');
    } else {
      heading = `PL9 Explorer (${escapeHtml(type)})`;
      bodyHtml = `<pre class="pl9-exp-json">${escapeHtml(JSON.stringify(explorerData, null, 2).slice(0, 2000))}</pre>`;
    }

    return `<aside id="${drawerId}" class="pl9-explorer-drawer" data-explorer-type="${escapeHtml(type)}" role="dialog" aria-label="${escapeHtml(heading)}">\n` +
      `  <header class="pl9-drawer-header">\n` +
      `    <h3>${escapeHtml(heading)}</h3>\n` +
      `    <button type="button" class="pl9-drawer-close" data-pl9-action="CLOSE_EXPLORER" aria-label="Close">×</button>\n` +
      `  </header>\n` +
      `  <div class="pl9-drawer-body">\n${bodyHtml}\n  </div>\n` +
      `</aside>`;
  }

  // ============================================================================
  // 10. PUBLIC MODULE EXPORTS
  // ============================================================================

  return {
    VERSION: '1.0.0',
    // Reference Constants
    GRAHA_DATA,
    RASHI_DATA,
    BHAVA_DATA,
    NAKSHATRA_DATA,
    SIXTEEN_VARGAS,
    SHASHTIAMSHA_DEITIES,
    DASHA_SYSTEMS,
    // 1-4. Interactive Explorers
    inspectGrahaExplorer,
    inspectBhavaExplorer,
    inspectRashiExplorer,
    inspectNakshatraExplorer,
    inspectDashaCellExplorer,
    // 5. Chart Database & AND/OR Research Query Engine
    queryChartDatabase,
    computeGroupStatistics,
    findSimilarPlacements,
    detectDuplicateCharts,
    exportChartsPortability,
    // 6. Classical Library & Personalized Chart Tutor
    getClassicalReferenceBook,
    buildPersonalizedChartTutor,
    // 7. HTML Renderers
    renderContextMenuHtml,
    renderExplorerModalHtml,
    // Helpers exposed for integration
    normalizePlanetCode,
    rotateChartToSign,
    computeVimshottariSubPeriods
  };
});
