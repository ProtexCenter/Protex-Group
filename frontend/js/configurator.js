/**
 * ============================================================================
 * PROTEX Group — UNIFIED BENTO CONFIGURATOR STUDIO (`frontend/js/configurator.js`)
 * - Part 1: 1-Row Horizontal Compact Plant Model Selector Bar
 * - Part 2 (Left): Multi-Layer Structure Color Visualizer + Integrated Single-Row Color Dock
 * - Part 2 (Right): Unified Optional Equipment Checklist Rows + Single Live Price Engine Deck
 * - Zero-Drift Integer Calculation + 60fps Rolling Number Counter + Floating Delta Pop-up
 * - 100% Synced with Admin Dashboard Module 2 (`plants.json`) & Module 6 (`accessories.json`)
 * ============================================================================
 */
(function () {
  'use strict';

  const THB = new Intl.NumberFormat('th-TH');
  const parseCleanInt = (val) => {
    if (typeof val === 'number' && Number.isFinite(val)) return Math.round(val);
    const cleaned = String(val ?? '').replace(/[^0-9.-]/g, '');
    const num = Number(cleaned);
    return Number.isFinite(num) ? Math.round(num) : 0;
  };
  const fmt = (n) => `฿${THB.format(parseCleanInt(n))}`;
  const fmtCompactMillion = (n) => {
    const val = parseCleanInt(n);
    if (val >= 1000000) {
      const m = (val / 1000000).toFixed(val % 1000000 === 0 ? 0 : 2).replace(/\.?0+$/, '');
      return `฿${m}M`;
    }
    return fmt(val);
  };

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const FALLBACK_ICONS = {
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6.2 7.4v5.8l-3.6 1.8v-7.6L4 5Z"/></svg>',
    tank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="5"/><path d="M7 7v10m10-10v10M6 17v3m12-3v3"/></svg>',
    cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/></svg>',
    recycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 19H4.8a2 2 0 0 1-1.7-3l2.6-4.5m11.3 7.5h2.2a2 2 0 0 0 1.7-3L17 9.5M14 4.5l-2-3-3.7 6.4"/><path d="m14 4.5-3 1.7m6 3.3-1 3.4m-9 6.1 2-2.6"/></svg>',
    silo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5a5 2 0 0 1 10 0v11l-3 4h-4l-3-4V5Z"/><path d="M7 9h10M7 13h10M9 20v2m6-2v2"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1 4.5 6 6.5 6 12a6 6 0 1 1-12 0c0-3 2-5.5 3.5-7 0 2.2 1.5 3 2.5 3 0-3-.5-5.5 0-8Z"/></svg>',
    bin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v6l-5 6h-6L4 11V5Z"/><path d="M9 17v4m6-4v4M12 5v6"/></svg>',
    scale: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M5 7h14M5 7 2 14h6L5 7Zm14 0-3 7h6l-3-7ZM8 21h8"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2Z"/></svg>',
    cabin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 13h18M9 6v7m6-7v7"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
  };

  const DEFAULT_MODELS = [
    {
      id: 'ptx-160',
      category: 'fully-hot',
      series: 'INDUSTRIAL BATCH MIX SERIES',
      badge: 'PT-1510RAP',
      name: 'MODEL PT-1510RAP',
      capacity: '110-130',
      capacityUnit: 'T/H',
      basePrice: 36900000,
      tagline: 'RAP 10-80% · Mixer 1,600 kg',
      description: 'แพล้นท์ผสมยางมะตอยแบบ Batch Mix ประสิทธิภาพสูง รองรับการผสม RAP สูงสุดถึง 80% พร้อมมิกเซอร์ Twin-shaft 1,600 กก. และระบบควบคุมอัตโนมัติแม่นยำสูง',
      image: 'assets/images/image_plant1.jpg',
      specs: [
        { icon: 'virgin', label: 'Virgin Capacity (Max)', value: '110–120 T/H' },
        { icon: 'rap', label: 'RAP Capacity', value: '50–60 T/H' },
        { icon: 'mixer', label: 'Mixer Capacity', value: '1,600 kg' },
        { icon: 'ratio', label: 'RAP Ratio', value: '10–80%' },
        { icon: 'power', label: 'Total Power', value: '490 kW' },
      ],
      configurator: {
        base: 'assets/images/image_plant1.jpg',
        mask: 'assets/images/configurator/fully-hot-mask.svg',
      },
    },
    {
      id: 'ptx-2010rap',
      category: 'fully-hot',
      series: 'ADVANCED HIGH-OUTPUT SERIES',
      badge: 'PT-2010RAP',
      name: 'MODEL PT-2010RAP',
      capacity: '180-200',
      capacityUnit: 'T/H',
      basePrice: 48500000,
      tagline: 'RAP 10-80% · Mixer 2,500 kg',
      description: 'แพล้นท์ผสมยางมะตอย Batch Mix กำลังผลิตสูง 180-200 ตัน/ชม. มิกเซอร์ 2,500 กก. ควบคุมความแม่นยำด้วยระบบ SCADA Real-time พร้อมชุดรีไซเคิล RAP ประสิทธิภาพสูง',
      image: 'assets/images/image_79d043.jpg',
      specs: [
        { icon: 'virgin', label: 'Virgin Capacity (Max)', value: '140–160 T/H' },
        { icon: 'rap', label: 'RAP Capacity', value: '70–80 T/H' },
        { icon: 'mixer', label: 'Mixer Capacity', value: '2,500 kg' },
        { icon: 'ratio', label: 'RAP Ratio', value: '10–80%' },
        { icon: 'power', label: 'Total Power', value: '780 kW' },
      ],
      configurator: {
        base: 'assets/images/image_79d043.jpg',
        mask: 'assets/images/configurator/fully-hot-mask.svg',
      },
    },
    {
      id: 'ptx-3015rap',
      category: 'fully-hot',
      series: 'FLAGSHIP HEAVY-DUTY SERIES',
      badge: 'PT-3015RAP',
      name: 'MODEL PT-3015RAP',
      capacity: '300-320',
      capacityUnit: 'T/H',
      basePrice: 58900000,
      tagline: 'RAP 10-80% · Mixer 4,000 kg',
      description: 'เรือธงแห่งวงการผสมแอสฟัลต์คอนกรีต มิกเซอร์ยักษ์ 4,000 กก. รองรับงานทางหลวงพิเศษ มอเตอร์เวย์ และรันเวย์สนามบิน สต็อกไซโลร้อนสูงสุด 200 ตัน',
      image: 'assets/images/โรงงาน PROTEX ยามอาทิตย์อัสดง.png',
      specs: [
        { icon: 'virgin', label: 'Virgin Capacity (Max)', value: '230–240 T/H' },
        { icon: 'rap', label: 'RAP Capacity', value: '100–120 T/H' },
        { icon: 'mixer', label: 'Mixer Capacity', value: '4,000 kg' },
        { icon: 'ratio', label: 'RAP Ratio', value: '10–80%' },
        { icon: 'power', label: 'Total Power', value: '980 kW' },
      ],
      configurator: {
        base: 'assets/images/โรงงาน PROTEX ยามอาทิตย์อัสดง.png',
        mask: 'assets/images/configurator/fully-hot-mask.svg',
      },
    },
    {
      id: 'model-rap50',
      category: 'hot-re',
      series: 'RAP RECYCLE SERIES',
      badge: 'RAP50',
      name: 'MODEL RAP50',
      capacity: '50-60',
      capacityUnit: 't/h',
      basePrice: 44500000,
      tagline: 'Recycle Asphalt 50-60 t/h · A-TECH Korea',
      description: 'แพล้นท์รีไซเคิลแอสฟัลต์ประสิทธิภาพสูง Parallel Drum อุ่น RAP แยกอิสระ รักษาคุณภาพยางมะตอยเก่า พร้อมหัวเผา A-TECH South Korea ควบคุมอุณหภูมิ RAP แบบ Closed-loop',
      image: 'assets/images/image_877e29.jpg',
      specs: [
        { icon: 'capacity', label: 'Recycle Asphalt Output', value: '50-60 t/h' },
        { icon: 'fuel', label: 'Fuel Type', value: 'Diesel / Heavy oil' },
        { icon: 'power', label: 'Total Power', value: '185 kW' },
        { icon: 'hopper', label: 'Cold Aggregates', value: '8 m³' },
        { icon: 'drum', label: 'Drying Drum', value: 'Φ1.5x8.0 m.' },
        { icon: 'burner', label: 'Burner RAP', value: 'A-TECH South Korea' },
        { icon: 'silo', label: 'Storage Silo', value: '6 m³' },
      ],
      configurator: {
        base: 'assets/images/image_877e29.jpg',
        mask: 'assets/images/configurator/hot-re-mask.svg',
      },
    },
    {
      id: 'model-rap80',
      category: 'hot-re',
      series: 'RAP RECYCLE SERIES',
      badge: 'RAP80',
      name: 'MODEL RAP80',
      capacity: '70-80',
      capacityUnit: 't/h',
      basePrice: 52500000,
      tagline: 'Recycle Asphalt 70-80 t/h · A-TECH Korea',
      description: 'แพล้นท์รีไซเคิลแอสฟัลต์ประสิทธิภาพสูง Parallel Drum อุ่น RAP แยกอิสระ รักษาคุณภาพยางมะตอยเก่า พร้อมหัวเผา A-TECH South Korea ควบคุมอุณหภูมิ RAP แบบ Closed-loop',
      image: 'assets/images/image_893d02.jpg',
      specs: [
        { icon: 'capacity', label: 'Recycle Asphalt Output', value: '70-80 t/h' },
        { icon: 'fuel', label: 'Fuel Type', value: 'Diesel / Heavy oil' },
        { icon: 'power', label: 'Total Power', value: '215 kW' },
        { icon: 'hopper', label: 'Cold Aggregates', value: '8 m³' },
        { icon: 'drum', label: 'Drying Drum', value: 'Φ1.8x8.5 m.' },
        { icon: 'burner', label: 'Burner RAP', value: 'A-TECH South Korea' },
        { icon: 'silo', label: 'Storage Silo', value: '10 m³' },
      ],
      configurator: {
        base: 'assets/images/image_893d02.jpg',
        mask: 'assets/images/configurator/hot-re-mask.svg',
      },
    },
  ];

  const DEFAULT_ACC = {
    currency: 'THB',
    vatNote: 'ราคายังไม่รวม VAT 7% ค่าขนส่ง และงานฐานราก',
    structureColors: [
      { id: 'crimson', name: 'Crimson Red', nameTh: 'แดงคริมสัน', hex: '#C8102E', code: 'RAL 3020', surcharge: 0 },
      { id: 'signal-blue', name: 'Signal Blue', nameTh: 'น้ำเงินสัญญาณ', hex: '#1F4FA0', code: 'RAL 5005', surcharge: 0 },
      { id: 'traffic-yellow', name: 'Traffic Yellow', nameTh: 'เหลืองจราจร', hex: '#F2B705', code: 'RAL 1023', surcharge: 0 },
      { id: 'pearl-white', name: 'Pearl White', nameTh: 'ขาวมุก', hex: '#F4F3EF', code: 'RAL 1013', surcharge: 0 },
      { id: 'jet-black', name: 'Jet Black', nameTh: 'ดำเจ็ท', hex: '#2A2B30', code: 'RAL 9005', surcharge: 0 },
      { id: 'metallic-silver', name: 'Metallic Silver', nameTh: 'เงินเมทัลลิก', hex: '#AEB4BC', code: 'RAL 9006', surcharge: 185000, metallic: true },
      { id: 'industrial-orange', name: 'Industrial Orange', nameTh: 'ส้มอุตสาหกรรม', hex: '#E8641B', code: 'RAL 2009', surcharge: 0 },
      { id: 'racing-green', name: 'Racing Green', nameTh: 'เขียวเรซซิ่ง', hex: '#1F6B4A', code: 'RAL 6005', surcharge: 0 },
    ],
    items: [
      { id: 'fuel-tank', name: 'ถังน้ำมันเตา ทรงตั้ง ทรงนอน', nameEn: 'Fuel Oil Tank Vertical & Horizontal', category: 'จัดเก็บ', icon: 'tank', price: 0, unit: 'ถัง', maxQty: 4, image: 'assets/images/accessories/acc-01-fuel-tank.jpg', description: 'ขนาด 15,000 ถึง 60,000 ลิตร' },
      { id: 'baghouse-filter', name: 'ถังกรองฝุ่นสำหรับแพล้นท์', nameEn: 'Pulse-Jet Baghouse Filter', category: 'สิ่งแวดล้อม', icon: 'filter', price: 0, unit: 'ชุด', maxQty: 4, image: 'assets/images/accessories/acc-02-baghouse-filter.jpg', description: 'แกร่ง ทนความร้อน สะอาดหมดจด ระบบกรองอากาศอุตสาหกรรมโครงสร้างเหล็กกล้ามาพร้อมถุงกรองทนอุณหภูมิสูง และเทคโนโลยี "Pulse Jet ใหม่ล่าสุด" ที่ทำความสะอาดฝุ่นสะสมด้วยแรงดันลมทรงพลัง ช่วยให้ระบบทำงานได้ต่อเนื่องโดยไม่อุดตัน ประสิทธิภาพสูงสุดในทุกสภาวะงานหนัก' },
      { id: 'bitumen-tank', name: 'BITUMENTANK VERTICAL & HORIZONTAL', nameEn: 'Bitumen Tank Vertical & Horizontal', category: 'จัดเก็บ', icon: 'tank', price: 0, unit: 'ถัง', maxQty: 4, image: 'assets/images/accessories/acc-03-bitumen-tank.jpg', description: 'โครงสร้างรีดลอนเสริมความแข็งแกร่ง ผสานระบบ ฮีตเตอร์กำลังสูงที่ให้ความร้อนรวดเร็ว แม่นยำ และเสริมประสิทธิภาพด้วยฉนวนหุ้มช่วยควบคุมอุณหภูมิให้คงที่และประหยัดพลังงานสูงสุด ทรงตั้ง 35 , 40 , 50 ตัน ทรงนอน 60 , 70 ตัน' },
      { id: 'burner-oil-gas', name: 'BURNER OIL&GAS', nameEn: 'Burner Oil & Gas System', category: 'พลังงาน', icon: 'flame', price: 0, unit: 'ชุด', maxQty: 4, image: 'assets/images/accessories/acc-04-burner.jpg', description: 'เทคโนโลยีล้ำสมัย แม่นยำ และประหยัดพลังงานสูงสุด ออกแบบมาทนทานในดีไซน์ที่กะทัดรัด ช่วยลดการใช้เชื้อเพลิงและค่าบำรุงรักษา หัวเผาอัจฉริยะที่ปรับแต่งได้ตามความต้องการของหน้างาน ใช้งานง่าย ตอบโจทย์การผลิตอย่างมืออาชีพ' },
      { id: 'control-system', name: 'Control System : 5000x2750x2500mm.', nameEn: 'Control System Room', category: 'ควบคุม', icon: 'cabin', price: 0, unit: 'ห้อง', maxQty: 4, image: 'assets/images/accessories/acc-05-control-system.jpg', description: 'การทำงานระหว่างระบบ Automatic ที่แม่นยำสูงสุด และระบบ Manual ที่ยืดหยุ่นต่อการใช้งานจริง ออกแบบมาเพื่อความเสถียร (High Stability) รองรับการทำงานหนักตลอด พร้อมระบบแจ้งเตือนที่ช่วยระวังทุกความผิดปกติก่อนบานปลาย' },
      { id: 'dryer-drum', name: 'DRYER DRUM เครื่องอบวัตถุดิบ', nameEn: 'Dryer Drum Raw Material Heating', category: 'พลังงาน', icon: 'gear', price: 0, unit: 'ชุด', maxQty: 4, image: 'assets/images/accessories/acc-06-dryer-drum.jpg', description: 'วัสดุเกรดพิเศษทนความร้อนสูง เข้ากับการออกแบบที่แข็งแรงทนทานช่วยให้การไหลของวัสดุเยี่ยมสม่ำเสมอ พร้อมระบบฉนวนหุ้มอัจฉริยะที่ควบคุมอุณหภูมิให้คงที่ตลอดการทำงาน เพื่อประสิทธิภาพสูงสุดในทุกวินาที' },
      { id: 'smoke-treatment', name: 'SMOKE TREATMENT SYSTEM', nameEn: 'Smoke Treatment System', category: 'สิ่งแวดล้อม', icon: 'filter', price: 0, unit: 'ชุด', maxQty: 4, image: 'assets/images/accessories/acc-07-smoke-treatment.jpg', description: 'ระบบกำจัดควันและกลิ่นครบวงจร ผสานเทคโนโลยี Wet Cyclone Spray, UV Plasma และ Activated Carbon เพื่อดักฝุ่น ลดกลิ่น และดูดซับก๊าซพิษอย่างมีประสิทธิภาพ' },
      { id: 'vibration-screen', name: 'Vibration Screen ชั้นเขย่า', nameEn: 'Vibration Screen Classifier', category: 'ป้อนวัตถุดิบ', icon: 'grid', price: 0, unit: 'ชุด', maxQty: 4, image: 'assets/images/accessories/acc-08-vibration-screen.jpg', description: 'ยกระดับการคัดแยกที่แม่นยำ ไร้ฝุ่น และคุ้มค่าสูงสุดตะแกรงคัดแยกประสิทธิภาพสูง ออกแบบเพื่อการใช้พื้นที่หน้าตะแกรงอย่างเต็มพิกัด มาพร้อมระบบจัดการฝุ่นละอองใช้งานง่าย การบำรุงรักษาต่ำ และมีตัวเลือกที่ตอบโจทย์ทุกความต้องการของโรงงานคุณ' },
    ],
  };

  const stage = document.getElementById('configStage');
  if (!stage) return;

  const state = {
    models: [],
    colors: [],
    items: [],
    modelId: 'ptx-160',
    colorId: 'crimson',
    selected: {}, // { [itemId]: qty }
    expandedSpecs: {}, // { [itemId]: boolean }
    category: 'ทั้งหมด',
    lastTotal: 0,
    popoverOpen: false,
  };

  function getIconSvg(name) {
    const icons = (window.PTX && window.PTX.ICONS) || FALLBACK_ICONS;
    return icons[name] || FALLBACK_ICONS[name] || FALLBACK_ICONS.gear;
  }

  function notifyToast(msg) {
    if (window.PTX && typeof window.PTX.showToast === 'function') {
      window.PTX.showToast(msg);
    }
  }

  /* ------------------------------ Smooth 60fps Rolling Number Counter ------------------------------ */
  const counters = new WeakMap();
  function animateCurrency(el, targetValue, highlightChange) {
    if (!el) return;
    const to = parseCleanInt(targetValue);
    const prev = counters.get(el);
    if (prev && prev.raf) cancelAnimationFrame(prev.raf);
    const from = prev && typeof prev.val === 'number' ? prev.val : to;

    if (from === to) {
      el.textContent = fmt(to);
      counters.set(el, { val: to, raf: 0, t: 0 });
      return;
    }

    if (highlightChange) {
      el.classList.remove('is-up', 'is-down');
      el.classList.add(to > from ? 'is-up' : 'is-down');
      if (prev && prev.t) clearTimeout(prev.t);
    }

    const start = performance.now();
    const duration = 440;
    const record = { val: from, raf: 0, t: 0 };
    counters.set(el, record);

    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      const curr = Math.round(from + (to - from) * eased);
      record.val = curr;
      el.textContent = fmt(curr);
      if (p < 1) {
        record.raf = requestAnimationFrame(step);
      } else {
        record.val = to;
        el.textContent = fmt(to);
        record.t = setTimeout(() => {
          el.classList.remove('is-up', 'is-down');
        }, 320);
      }
    };
    record.raf = requestAnimationFrame(step);
  }

  /* ------------------------------ Floating Delta Pop-up (+฿... / -฿...) ------------------------------ */
  function spawnDeltaPopup(deltaAmount) {
    const diff = parseCleanInt(deltaAmount);
    if (!diff) return;
    const anchor = document.getElementById('calcDeltaAnchor');
    const totalBox = document.getElementById('calcTotalBox');
    if (!anchor) return;

    anchor.innerHTML = '';
    const tag = document.createElement('span');
    const isPlus = diff > 0;
    tag.className = `studio-delta-pop ${isPlus ? 'is-plus' : 'is-minus'}`;
    tag.textContent = `${isPlus ? '+' : '−'}${fmt(Math.abs(diff))}`;
    anchor.appendChild(tag);

    if (totalBox) {
      totalBox.classList.remove('is-pulsing');
      void totalBox.offsetWidth;
      totalBox.classList.add('is-pulsing');
    }

    setTimeout(() => {
      tag.remove();
    }, 880);
  }

  /* ------------------------------ Zero-Drift Calculation Engine ------------------------------ */
  const getModel = () => state.models.find((m) => m.id === state.modelId) || state.models[0];
  const getColor = () => state.colors.find((c) => c.id === state.colorId) || state.colors[0];

  function isLightHex(hex) {
    const h = String(hex || '').replace('#', '');
    if (h.length !== 6) return false;
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 > 185;
  }

  function computeTotals() {
    const model = getModel();
    const color = getColor();
    const base = model ? parseCleanInt(model.basePrice) : 0;
    const colorExtra = color ? parseCleanInt(color.surcharge) : 0;
    let addon = 0;
    let count = 0;
    const chosen = [];
    for (const item of state.items) {
      const q = parseCleanInt(state.selected[item.id] || 0);
      if (q > 0) {
        const unitPrice = parseCleanInt(item.price);
        const line = unitPrice * q;
        addon += line;
        count += q;
        chosen.push({ item, qty: q, unitPrice, line });
      }
    }
    const total = base + colorExtra + addon;
    return { model, color, base, colorExtra, addon, total, count, chosen };
  }

  /* ------------------------------ Engineering Specs Icons (Matching Homepage) ------------------------------ */
  const SPEC_ICONS = {
    capacity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14 16 10"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/><circle cx="12" cy="14" r="1.5"/></svg>',
    virgin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
    rap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>',
    mixer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14v9a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V5Z"/><path d="M9 5v10m6-10v10"/><path d="M7 10h10"/></svg>',
    ratio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
    power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
    fuel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h12M4 9h10M4 22V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v18M14 13h2a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-2"/></svg>',
    hopper: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v6l-5 6h-6L4 11V5Z"/><path d="M9 17v4m6-4v4M12 5v6"/></svg>',
    drum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="10" rx="4"/><path d="M7 7v10m10-10v10"/></svg>',
    burner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1 4.5 6 6.5 6 12a6 6 0 1 1-12 0c0-3 2-5.5 3.5-7 0 2.2 1.5 3 2.5 3 0-3-.5-5.5 0-8Z"/></svg>',
    silo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 5a5 5 0 0 1 10 0v11l-3 4h-4l-3-4V5Z"/><path d="M7 9h10M7 13h10M9 20v2m6-2v2"/></svg>',
  };

  function getSpecIcon(iconKey, idx = 0) {
    if (iconKey && SPEC_ICONS[iconKey]) return SPEC_ICONS[iconKey];
    const keys = Object.keys(SPEC_ICONS);
    return SPEC_ICONS[keys[idx % keys.length]];
  }

  /* ------------------------------ Visual Stage & Color Dock Update ------------------------------ */
  let currentBaseSrc = '';
  function updateStageVisual() {
    const model = getModel();
    const color = getColor();
    if (!model || !color) return;

    stage.style.setProperty('--structure', color.hex);
    stage.classList.toggle('is-metallic', Boolean(color.metallic));

    const stageModelChip = document.getElementById('stageModelChip');
    const stageCapChip = document.getElementById('stageCapChip');
    const colorDot = document.getElementById('colorDot');
    const colorName = document.getElementById('colorName');
    const colorCode = document.getElementById('colorCode');

    if (stageModelChip) stageModelChip.textContent = model.name;
    if (stageCapChip) stageCapChip.textContent = `${model.capacity} ${model.capacityUnit || 'T/H'}`;
    if (colorDot) colorDot.style.background = color.hex;
    if (colorName) colorName.textContent = `สีโครงสร้างหลัก: ${color.nameTh}`;
    if (colorCode) {
      colorCode.textContent = `${color.code} · สีโครงสร้างหลัก`;
    }

    // 1. Render 5 Core Engineering Specs cleanly in a locked 5-column dock (no duplicate Total Capacity, no sideways cutoff)
    const specsContainer = document.getElementById('studioPlantSpecs');
    if (specsContainer && Array.isArray(model.specs) && model.specs.length) {
      const cleanSpecs = model.specs.filter((s) => !/^total\s*capacity$/i.test(String(s.label || '').trim()));
      const displaySpecs = (cleanSpecs.length ? cleanSpecs : model.specs).slice(0, 5);
      specsContainer.innerHTML = displaySpecs
        .map((s, idx) => `
          <div class="studio-spec-pill">
            <span class="studio-spec-pill__icon" aria-hidden="true">${getSpecIcon(s.icon, idx)}</span>
            <div class="studio-spec-pill__meta">
              <span class="studio-spec-pill__label">${esc(s.label)}</span>
              <strong class="studio-spec-pill__val">${esc(s.value)}</strong>
            </div>
          </div>`)
        .join('');
    }

    // 2. Load Plant Real Image from Homepage (locked dead-center, smooth opacity crossfade only)
    const plantImgSrc = model.image || 'assets/images/image_plant1.jpg';
    if (plantImgSrc !== currentBaseSrc) {
      currentBaseSrc = plantImgSrc;
      const layers = document.getElementById('stageLayers');
      const baseImg = document.getElementById('baseLayer');
      if (layers && baseImg) {
        layers.classList.add('is-swapping');
        setTimeout(() => {
          baseImg.src = plantImgSrc;
          baseImg.alt = model.imageAlt || model.name;
          layers.classList.remove('is-swapping');
        }, 140);
      }
    }
  }

  /* ------------------------------ Selection Summary Update (No Pricing) ------------------------------ */
  function updatePrices(showDelta = false) {
    const { model, color, chosen, count } = computeTotals();
    if (!model || !color) return;

    // 1. Header Pill Badge & Clear Button
    const calcAddonBadge = document.getElementById('calcAddonBadge');
    if (calcAddonBadge) {
      calcAddonBadge.textContent = chosen.length > 0 ? `เลือกแล้ว ${chosen.length} (${count} ชิ้น)` : 'เลือกแล้ว 0';
      calcAddonBadge.classList.toggle('is-active', chosen.length > 0);
    }

    const clearBtn = document.getElementById('clearAddonsBtn');
    if (clearBtn) {
      clearBtn.disabled = chosen.length === 0;
    }

    // 2. 1-Line Selection Summary
    const summaryLine = document.getElementById('calcSummaryLine');
    if (summaryLine) {
      const shortName = String(model.name || '').replace(/^MODEL\s+/i, '');
      const addonText = chosen.length > 0 ? ` · ของแต่ง ${chosen.length} รายการ (${count} ชิ้น)` : ' · ยังไม่เลือกของแต่ง';
      summaryLine.textContent = `แพล้นท์: ${shortName} (สี${color.nameTh})${addonText}`;
    }

    const drawerBtnText = document.getElementById('drawerBtnText');
    if (drawerBtnText) {
      drawerBtnText.textContent = `ดูรายการที่เลือก (${chosen.length})`;
    }

    // 3. Popover Drawer Receipt List
    const receiptList = document.getElementById('calcReceiptList');
    if (receiptList) {
      const baseRow = `
        <li class="studio-receipt-item is-base">
          <div class="studio-receipt-item__main">
            <strong>${esc(model.name)} (${esc(model.capacity)} ${esc(model.capacityUnit || 'T/H')})</strong>
            <span>สี${esc(color.nameTh)} (${esc(color.code)})</span>
          </div>
          <span class="studio-receipt-item__tag">สเปกหลัก</span>
        </li>
      `;
      const addonRows = chosen.length
        ? chosen
            .map(
              ({ item, qty }) => `
              <li class="studio-receipt-item">
                <div class="studio-receipt-item__main">
                  <strong>${esc(item.name)}</strong>
                  <span>× ${qty} ${esc(item.unit || 'ชุด')}</span>
                </div>
                <div class="studio-receipt-item__right">
                  <button type="button" class="studio-receipt-item__rm" data-remove-addon="${esc(item.id)}" aria-label="ลบ ${esc(item.name)}" title="นำออก">✕</button>
                </div>
              </li>`
            )
            .join('')
        : `<li class="studio-receipt-empty">ยังไม่ได้เลือกอุปกรณ์เสริมเพิ่มเติม</li>`;

      receiptList.innerHTML = baseRow + addonRows;
    }
  }

  /* ------------------------------ Part 1: Render 1-Row Horizontal Model Bar ------------------------------ */
  function renderModels() {
    const wrap = document.getElementById('modelOptions');
    if (!wrap) return;
    wrap.innerHTML = state.models
      .map((m) => {
        const checked = m.id === state.modelId;
        const catLabel = m.category === 'hot-re' ? 'HOT RE' : 'FULLY HOT';
        const shortName = String(m.name || '').replace(/^MODEL\s+/i, '');
        return `
        <button type="button" class="studio-model-pill glass" role="radio" data-model="${esc(m.id)}" aria-checked="${checked}">
          <div class="studio-model-pill__top">
            <span class="studio-model-pill__dot" aria-hidden="true"></span>
            <strong class="studio-model-pill__name">${esc(shortName)}</strong>
            <span class="studio-model-pill__tag">${catLabel}</span>
          </div>
          <div class="studio-model-pill__bottom">
            <span class="studio-model-pill__cap">${esc(m.capacity)} ${esc(m.capacityUnit || 'T/H')}</span>
          </div>
        </button>`;
      })
      .join('');
  }

  /* ------------------------------ Part 2 (Left): Render Single-Row Color Dock Swatches ------------------------------ */
  function renderColors() {
    const wrap = document.getElementById('colorSwatches');
    if (!wrap) return;
    wrap.innerHTML = state.colors
      .map((c) => {
        const checked = c.id === state.colorId;
        const light = isLightHex(c.hex);
        return `
        <button
          type="button"
          class="studio-swatch"
          role="radio"
          data-color="${esc(c.id)}"
          aria-checked="${checked}"
          aria-label="${esc(c.nameTh)} (${esc(c.code)})"
          title="${esc(c.nameTh)} · ${esc(c.code)}"
        >
          <span class="studio-swatch__orb ${c.metallic ? 'is-metallic' : ''} ${light ? 'is-light' : ''}" style="--c:${esc(c.hex)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </span>
        </button>`;
      })
      .join('');
  }

  /* ------------------------------ Part 2 (Right): Render Single-Line Category Filters ------------------------------ */
  function renderCategoryFilters() {
    const bar = document.getElementById('accFilters');
    if (!bar) return;
    const cats = ['ทั้งหมด', ...new Set(state.items.map((i) => i.category).filter(Boolean))];
    bar.innerHTML = cats
      .map((c) => {
        const countInCat =
          c === 'ทั้งหมด'
            ? state.items.filter((i) => state.selected[i.id] > 0).length
            : state.items.filter((i) => i.category === c && state.selected[i.id] > 0).length;
        return `
          <button type="button" class="studio-filter-pill" data-cat="${esc(c)}" aria-pressed="${c === state.category}">
            <span>${esc(c)}</span>
            ${countInCat > 0 ? `<span class="studio-filter-pill__num">${countInCat}</span>` : ''}
          </button>`;
      })
      .join('');
  }

  const getEffectiveMaxQty = (item) => Math.max(4, parseCleanInt(item?.maxQty || 4));

  /* ------------------------------ Part 2 (Right): Sleek Liquid Glass Equipment Cards + Quick-View Modal ------------------------------ */
  let previewingAccId = null;

  function renderQuickViewBody(modal, item) {
    if (!modal || !item) return;
    const qty = parseCleanInt(state.selected[item.id] || 0);
    const isSel = qty > 0;
    const maxQty = getEffectiveMaxQty(item);
    const unitLabel = esc(item.unit || 'ชุด');
    const bodyEl = modal.querySelector('#accPreviewBody');
    if (!bodyEl) return;

    bodyEl.innerHTML = `
      <div class="acc-preview-media">
        ${
          item.image
            ? `<img src="${esc(item.image)}" alt="${esc(item.name)}" class="acc-preview-img">`
            : `<div class="acc-preview-fallback">${getIconSvg(item.icon)}</div>`
        }
      </div>
      <div class="acc-preview-info">
        <div class="acc-preview-badges">
          <span class="studio-acc-row__unit-pill ${isSel ? 'is-active' : ''}">${
            isSel ? `เลือกแล้ว ${qty} ${unitLabel}` : `หน่วย: ${unitLabel} · เลือกได้สูงสุด ${maxQty} ${unitLabel}`
          }</span>
        </div>
        <h3 class="acc-preview-title">${esc(item.name)}</h3>
        ${item.nameEn ? `<p class="acc-preview-en">${esc(item.nameEn)}</p>` : ''}
        <p class="acc-preview-desc">${esc(item.description || '')}</p>
        <div class="acc-preview-actions">
          ${
            isSel
              ? `<div class="acc-preview-selected-bar">
                  <div class="studio-stepper" role="group" aria-label="ปรับจำนวน ${esc(item.name)}">
                    <button type="button" data-acc-modal-step="-1" data-id="${esc(item.id)}" aria-label="ลดจำนวน">−</button>
                    <output class="tnum">${qty}</output>
                    <button type="button" data-acc-modal-step="1" data-id="${esc(item.id)}" aria-label="เพิ่มจำนวน" ${qty >= maxQty ? 'disabled' : ''}>+</button>
                  </div>
                  <button type="button" class="btn btn--glass acc-preview-done-btn" data-acc-modal-close>
                    <span>เสร็จสิ้น</span>
                  </button>
                </div>`
              : `<button type="button" class="btn btn--red" data-acc-modal-toggle="${esc(item.id)}">
                  <span>+ เลือกอุปกรณ์เสริมชิ้นนี้</span>
                </button>`
          }
        </div>
      </div>
    `;
  }

  function closeAccessoryPreviewModal() {
    const modal = document.getElementById('accPreviewModal');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.hidden = true;
    previewingAccId = null;
  }

  function openAccessoryPreviewModal(item) {
    if (!item) return;
    previewingAccId = item.id;
    let modal = document.getElementById('accPreviewModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'modal';
      modal.id = 'accPreviewModal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.hidden = true;
      modal.innerHTML = `
        <div class="modal__backdrop" data-acc-modal-close></div>
        <div class="modal__dialog glass glass--strong acc-preview-dialog">
          <button type="button" class="icon-btn modal__close" data-acc-modal-close aria-label="ปิดหน้าต่าง">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
          <div class="acc-preview-body" id="accPreviewBody"></div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.addEventListener('click', (e) => {
        if (e.target.closest('[data-acc-modal-close]')) {
          closeAccessoryPreviewModal();
          return;
        }
        const stepBtn = e.target.closest('[data-acc-modal-step]');
        if (stepBtn) {
          const id = stepBtn.getAttribute('data-id');
          const delta = Number(stepBtn.getAttribute('data-acc-modal-step'));
          const cur = parseCleanInt(state.selected[id] || 0);
          setItemQty(id, cur + delta);
          const targetItem = state.items.find((x) => x.id === id);
          if (targetItem) renderQuickViewBody(modal, targetItem);
          return;
        }
        const toggleBtn = e.target.closest('[data-acc-modal-toggle]');
        if (toggleBtn) {
          const id = toggleBtn.getAttribute('data-acc-modal-toggle');
          const cur = parseCleanInt(state.selected[id] || 0);
          setItemQty(id, cur > 0 ? 0 : 1);
          const targetItem = state.items.find((x) => x.id === id);
          if (targetItem) renderQuickViewBody(modal, targetItem);
        }
      });
    }

    renderQuickViewBody(modal, item);
    modal.hidden = false;
    modal.classList.add('is-open');
  }

  function syncAccessoryRow(row, item) {
    if (!row || !item) return;
    const qty = parseCleanInt(state.selected[item.id] || 0);
    const selected = qty > 0;
    const maxQty = getEffectiveMaxQty(item);
    const unitLabel = item.unit || 'ชุด';

    row.classList.toggle('is-selected', selected);
    row.setAttribute('aria-checked', String(selected));

    const head = row.querySelector('.studio-acc-row__head');
    if (head) {
      let pill = head.querySelector('.studio-acc-row__sel-pill');
      if (selected) {
        if (!pill) {
          pill = document.createElement('span');
          pill.className = 'studio-acc-row__sel-pill';
          head.appendChild(pill);
        }
        pill.textContent = `เลือก ${qty} ${unitLabel}`;
      } else if (pill) {
        pill.remove();
      }
    }

    const foot = row.querySelector('.studio-acc-row__foot');
    if (foot) {
      let hint = foot.querySelector('.studio-acc-row__unit-hint');
      if (!selected) {
        if (!hint) {
          hint = document.createElement('span');
          hint.className = 'studio-acc-row__unit-hint';
          foot.appendChild(hint);
        }
        hint.textContent = `หน่วย: ${unitLabel}`;
      } else if (hint) {
        hint.remove();
      }
    }

    const controls = row.querySelector('.studio-acc-row__controls');
    if (controls) {
      const checkEl = controls.querySelector('.studio-acc-row__check');
      if (checkEl) checkEl.classList.toggle('is-checked', selected);

      let stepper = controls.querySelector('.studio-stepper');
      if (selected) {
        if (!stepper) {
          stepper = document.createElement('div');
          stepper.className = 'studio-stepper';
          stepper.setAttribute('role', 'group');
          stepper.setAttribute('aria-label', `ปรับจำนวน ${item.name}`);
          stepper.innerHTML = `<button type="button" data-step="-1" data-id="${esc(item.id)}" aria-label="ลดจำนวน">−</button><output class="tnum">${qty}</output><button type="button" data-step="1" data-id="${esc(item.id)}" aria-label="เพิ่มจำนวน">+</button>`;
          if (checkEl) controls.insertBefore(stepper, checkEl);
          else controls.prepend(stepper);
        }
        const out = stepper.querySelector('output');
        if (out) out.textContent = String(qty);
        const plusBtn = stepper.querySelector('[data-step="1"]');
        if (plusBtn) plusBtn.disabled = qty >= maxQty;
      } else if (stepper) {
        stepper.remove();
      }
    }
  }

  function syncAllAccessoryRows() {
    const grid = document.getElementById('accGrid');
    if (!grid) return false;
    const rows = grid.querySelectorAll('[data-acc]');
    if (!rows.length) return false;
    rows.forEach((row) => {
      const id = row.dataset.acc;
      const item = state.items.find((x) => x.id === id);
      if (item) syncAccessoryRow(row, item);
    });
    return true;
  }

  function renderAccessories(forceRebuild = false) {
    const grid = document.getElementById('accGrid');
    if (!grid) return;

    const visible =
      state.category === 'ทั้งหมด' ? state.items : state.items.filter((i) => i.category === state.category);

    if (!visible.length) {
      grid.dataset.renderedIds = '';
      grid.innerHTML = `<div class="empty-state glass" style="padding:28px 16px;"><p>ไม่มีอุปกรณ์เสริมในหมวดหมู่นี้</p></div>`;
      return;
    }

    const nextIdsKey = visible.map((i) => i.id).join('|');
    if (!forceRebuild && grid.dataset.renderedIds === nextIdsKey && grid.querySelector('[data-acc]')) {
      syncAllAccessoryRows();
      return;
    }
    grid.dataset.renderedIds = nextIdsKey;

    grid.innerHTML = visible
      .map((item) => {
        const qty = parseCleanInt(state.selected[item.id] || 0);
        const selected = qty > 0;
        const maxQty = getEffectiveMaxQty(item);
        const descText = String(item.description || item.nameEn || '').trim();
        const iconSvg = getIconSvg(item.icon);
        const mediaHtml = item.image
          ? `<img src="${esc(item.image)}" alt="${esc(item.name)}" class="studio-acc-row__thumb" loading="eager" decoding="async">`
          : iconSvg;
        const unitLabel = esc(item.unit || 'ชุด');

        return `
        <article
          class="studio-acc-row ${selected ? 'is-selected' : ''}"
          id="acc-${esc(item.id)}"
          data-acc="${esc(item.id)}"
          role="checkbox"
          aria-checked="${selected}"
          tabindex="0"
        >
          <!-- Part 1 (Left): Crisp 66x66 Equipment Thumbnail + Bottom-Right Quick-View Trigger -->
          <div class="studio-acc-row__media-wrap">
            <span class="studio-acc-row__icon ${item.image ? 'has-image' : ''}">
              ${mediaHtml}
            </span>
            <button type="button" class="studio-acc-row__zoom" data-preview-acc="${esc(item.id)}" title="ดูสเปกและภาพขยาย" aria-label="ดูสเปกและภาพขยาย ${esc(item.name)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/></svg>
            </button>
          </div>

          <!-- Part 2 (Center): Sleek 3-Line Balanced Info (Never Overflows Card) -->
          <div class="studio-acc-row__mid">
            <div class="studio-acc-row__head">
              <h3 class="studio-acc-row__name" title="${esc(item.name)}">${esc(item.name)}</h3>
              ${
                selected
                  ? `<span class="studio-acc-row__sel-pill">เลือก ${qty} ${unitLabel}</span>`
                  : ''
              }
            </div>

            <p class="studio-acc-row__desc">${esc(descText)}</p>

            <div class="studio-acc-row__foot">
              <button type="button" class="studio-acc-row__more" data-preview-acc="${esc(item.id)}">
                <span>ดูสเปกและภาพขยาย</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
              </button>
              ${!selected ? `<span class="studio-acc-row__unit-hint">หน่วย: ${unitLabel}</span>` : ''}
            </div>
          </div>

          <!-- Part 3 (Right): Symmetrical Selection & Quantity Controls (- 1 + & ✓) -->
          <div class="studio-acc-row__controls">
            ${
              selected
                ? `<div class="studio-stepper" role="group" aria-label="ปรับจำนวน ${esc(item.name)}">
                    <button type="button" data-step="-1" data-id="${esc(item.id)}" aria-label="ลดจำนวน">−</button>
                    <output class="tnum">${qty}</output>
                    <button type="button" data-step="1" data-id="${esc(item.id)}" aria-label="เพิ่มจำนวน" ${qty >= maxQty ? 'disabled' : ''}>+</button>
                  </div>`
                : ''
            }
            <span class="acc-check studio-acc-row__check ${selected ? 'is-checked' : ''}" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 6 9 17l-5-5"/>
              </svg>
            </span>
          </div>
        </article>`;
      })
      .join('');
  }

  function setItemQty(id, nextQty) {
    const item = state.items.find((x) => x.id === id);
    if (!item) return;
    const maxQty = getEffectiveMaxQty(item);
    const clamped = Math.max(0, Math.min(maxQty, parseCleanInt(nextQty)));
    if (clamped === 0) delete state.selected[id];
    else state.selected[id] = clamped;
    renderCategoryFilters();
    const existingRow = document.getElementById(`acc-${id}`);
    if (existingRow) {
      syncAccessoryRow(existingRow, item);
    } else {
      renderAccessories();
    }
    updatePrices(true);
  }

  /* ------------------------------ Event Wiring ------------------------------ */
  document.getElementById('modelOptions')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-model]');
    if (!btn) return;
    state.modelId = btn.dataset.model;
    renderModels();
    updateStageVisual();
    updatePrices(true);
  });

  document.getElementById('colorSwatches')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-color]');
    if (!btn) return;
    state.colorId = btn.dataset.color;
    renderColors();
    updateStageVisual();
    updatePrices(true);
  });

  document.getElementById('accFilters')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.category = btn.dataset.cat;
    renderCategoryFilters();
    renderAccessories();
  });

  const accGridEl = document.getElementById('accGrid');
  if (accGridEl) {
    accGridEl.addEventListener('click', (e) => {
      const previewBtn = e.target.closest('[data-preview-acc]');
      if (previewBtn) {
        e.stopPropagation();
        const id = previewBtn.getAttribute('data-preview-acc');
        const item = state.items.find((x) => x.id === id);
        if (item) openAccessoryPreviewModal(item);
        return;
      }

      const stepBtn = e.target.closest('[data-step]');
      if (stepBtn) {
        e.stopPropagation();
        const id = stepBtn.dataset.id;
        const delta = Number(stepBtn.dataset.step);
        const current = parseCleanInt(state.selected[id] || 0);
        setItemQty(id, current === 0 && delta > 0 ? 1 : current + delta);
        return;
      }
      if (e.target.closest('.studio-stepper')) {
        e.stopPropagation();
        return;
      }
      const row = e.target.closest('[data-acc]');
      if (row) {
        const id = row.dataset.acc;
        setItemQty(id, state.selected[id] ? 0 : 1);
      }
    });

    accGridEl.addEventListener('keydown', (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      if (
        e.target.closest('.studio-stepper') ||
        e.target.closest('[data-toggle-spec]') ||
        e.target.closest('[data-preview-acc]')
      ) {
        return;
      }
      const row = e.target.closest('[data-acc]');
      if (!row) return;
      e.preventDefault();
      const id = row.dataset.acc;
      setItemQty(id, state.selected[id] ? 0 : 1);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const accModal = document.getElementById('accPreviewModal');
      if (accModal && !accModal.hidden) {
        closeAccessoryPreviewModal();
      }
    }
  });

  // Popover Drawer Toggle for Selected Items
  const popoverEl = document.getElementById('studioReceiptPopover');
  const togglePopoverBtn = document.getElementById('toggleReceiptPopoverBtn');
  const closePopoverBtn = document.getElementById('closeReceiptPopoverBtn');

  function setPopoverState(open) {
    state.popoverOpen = Boolean(open);
    if (popoverEl) popoverEl.hidden = !state.popoverOpen;
    if (togglePopoverBtn) togglePopoverBtn.setAttribute('aria-expanded', String(state.popoverOpen));
  }

  togglePopoverBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPopoverState(!state.popoverOpen);
  });

  closePopoverBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPopoverState(false);
  });

  document.addEventListener('click', (e) => {
    if (!state.popoverOpen) return;
    if (popoverEl && !popoverEl.contains(e.target) && togglePopoverBtn && !togglePopoverBtn.contains(e.target)) {
      setPopoverState(false);
    }
  });

  // Remove individual item from Popover Receipt
  document.getElementById('calcReceiptList')?.addEventListener('click', (e) => {
    const rmBtn = e.target.closest('[data-remove-addon]');
    if (!rmBtn) return;
    e.stopPropagation();
    const id = rmBtn.getAttribute('data-remove-addon');
    setItemQty(id, 0);
  });

  document.getElementById('clearAddonsBtn')?.addEventListener('click', () => {
    if (Object.keys(state.selected).length === 0) return;
    state.selected = {};
    renderCategoryFilters();
    renderAccessories();
    updatePrices(true);
    notifyToast('ล้างรายการอุปกรณ์เสริมทั้งหมดแล้ว');
  });

  document.getElementById('resetConfigBtn')?.addEventListener('click', () => {
    state.modelId = state.models[0]?.id || 'ptx-160';
    state.colorId = state.colors[0]?.id || 'crimson';
    state.selected = {};
    renderModels();
    renderColors();
    renderCategoryFilters();
    renderAccessories();
    updateStageVisual();
    updatePrices(true);
    notifyToast('รีเซ็ตสเปกเป็นค่าเริ่มต้นเรียบร้อยแล้ว');
  });

  /* Hold-to-compare raw neutral base structure */
  const compareBtn = document.getElementById('compareBtn');
  if (compareBtn) {
    const startCompare = () => stage.classList.add('is-comparing');
    const endCompare = () => stage.classList.remove('is-comparing');
    compareBtn.addEventListener('pointerdown', startCompare);
    window.addEventListener('pointerup', endCompare);
    compareBtn.addEventListener('pointerleave', endCompare);
    compareBtn.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key !== 'Enter') startCompare();
    });
    compareBtn.addEventListener('keyup', endCompare);
  }

  /* ------------------------------ Ultra-Clear iOS 27 Liquid Glass Purchase Modal & Flow ------------------------------ */
  const purchaseModal = document.getElementById('purchaseModal');
  const purchaseForm = document.getElementById('purchaseForm');
  const purchaseFormWrap = document.getElementById('purchaseFormWrap');
  const purchaseSuccessBox = document.getElementById('purchaseSuccessBox');

  let currentOrderDraftRef = '';

  function generateOrderDraftRef() {
    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = String(Math.floor(100 + Math.random() * 900));
    currentOrderDraftRef = `ORD-${ymd}-${rand}`;
    const badge = document.getElementById('purchaseRefBadge');
    if (badge) badge.textContent = currentOrderDraftRef;
  }

  function updatePurchaseReviewDetails() {
    const model = getModel();
    const color = getColor();
    const { chosen, count } = computeTotals();

    const revModel = document.getElementById('purchaseReviewModel');
    if (revModel && model) {
      revModel.textContent = `${model.name} (${model.capacity} ${model.capacityUnit || 'T/H'})`;
    }

    const dot = document.getElementById('purchaseReviewColorDot');
    const colorTxt = document.getElementById('purchaseReviewColorText');
    if (dot && color) dot.style.background = color.hex;
    if (colorTxt && color) {
      colorTxt.textContent = `สีโครงสร้างหลัก: ${color.nameTh} (${color.code})`;
    }

    const addonsBox = document.getElementById('purchaseReviewAddons');
    if (addonsBox) {
      if (!chosen.length) {
        addonsBox.innerHTML = '<span class="purchase-addon-pill purchase-addon-pill--none">ยังไม่เลือกของแต่งเพิ่มเติม</span>';
      } else {
        addonsBox.innerHTML = chosen
          .map(({ item, qty }) => `<span class="purchase-addon-pill">${esc(item.name)} <strong>× ${qty} ${esc(item.unit || 'ชุด')}</strong></span>`)
          .join('');
      }
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-purchase], #confirmPurchaseBtn');
    if (!btn || !purchaseModal) return;
    setPopoverState(false);
    generateOrderDraftRef();
    updatePurchaseReviewDetails();

    if (purchaseFormWrap) purchaseFormWrap.hidden = false;
    if (purchaseSuccessBox) purchaseSuccessBox.hidden = true;

    if (window.PTX && typeof window.PTX.openModal === 'function') {
      window.PTX.openModal(purchaseModal, btn);
    } else {
      purchaseModal.hidden = false;
      purchaseModal.classList.add('is-open');
    }
  });

  if (purchaseForm) {
    purchaseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      purchaseForm.querySelectorAll('[data-perr]').forEach((el) => (el.textContent = ''));
      purchaseForm.querySelectorAll('.has-error').forEach((el) => el.classList.remove('has-error'));

      const customer = {
        name: purchaseForm.elements.name?.value?.trim() || '',
        phone: purchaseForm.elements.phone?.value?.trim() || '',
        company: purchaseForm.elements.company?.value?.trim() || '',
        email: purchaseForm.elements.email?.value?.trim() || '',
        address: purchaseForm.elements.address?.value?.trim() || '',
        note: purchaseForm.elements.note?.value?.trim() || '',
      };

      const flag = (f, msg) => {
        const el = purchaseForm.querySelector(`[data-perr="${f}"]`);
        if (el) {
          el.textContent = msg;
          el.closest('.purchase-field')?.classList.add('has-error');
        }
      };

      if (customer.name.length < 2) return flag('name', 'กรุณากรอกชื่อผู้สั่งซื้อ');
      if (!/^[0-9+\-\s]{9,15}$/.test(customer.phone)) return flag('phone', 'กรุณากรอกเบอร์โทร 9–15 หลัก');
      if (customer.address.length < 5) return flag('address', 'กรุณากรอกที่อยู่จัดส่ง / สถานที่ติดตั้ง');

      const submitBtn = document.getElementById('purchaseSubmitBtn');
      const prevHtml = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>กำลังส่งคำสั่งซื้อเข้าสู่หลังบ้าน…</span>';

      const model = getModel();
      const color = getColor();
      const { chosen } = computeTotals();

      const orderPayload = {
        ref: currentOrderDraftRef,
        source: 'plant-configurator',
        customer,
        plant: {
          id: model?.id || '',
          name: model?.name || '',
          modelName: model?.name || '',
          capacity: model?.capacity || '',
          capacityUnit: model?.capacityUnit || 'T/H',
          category: model?.category || '',
          color: {
            id: color?.id || '',
            nameTh: color?.nameTh || '',
            name: color?.name || '',
            code: color?.code || '',
            hex: color?.hex || '',
          },
        },
        items: chosen.map(({ item, qty }) => ({
          id: item.id,
          sku: item.category || 'ACC',
          name: item.name,
          unit: item.unit || 'ชุด',
          qty,
          unitPrice: 0,
        })),
      };

      const getApiCandidates = (endpointPath) => {
        const loc = window.location;
        const candidates = [];
        if (window.PTX_API_BASE) {
          candidates.push(`${String(window.PTX_API_BASE).replace(/\/+$/, '')}${endpointPath}`);
        }
        if (loc.port && loc.port !== '3000' && loc.protocol === 'http:') {
          candidates.push(`http://${loc.hostname}:3000${endpointPath}`);
        }
        candidates.push(endpointPath);
        return [...new Set(candidates)];
      };

      const triggerAdminSyncPing = () => {
        try {
          localStorage.setItem('ptx_cms_ping', String(Date.now()));
        } catch (e) {}
      };

      try {
        let savedData = null;
        let validationData = null;
        for (const url of getApiCandidates('/api/orders')) {
          try {
            const res = await fetch(url, {
              method: 'POST',
              cache: 'no-store',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(orderPayload),
            });
            const data = await res.json().catch(() => ({}));
            if (res.status === 422 || res.status === 400) {
              validationData = data;
              break;
            }
            if (res.ok && data.ok) {
              savedData = data;
              break;
            }
          } catch (netErr) {}
        }

        if (validationData) {
          if (validationData.errors) Object.entries(validationData.errors).forEach(([k, v]) => flag(k, v));
          else notifyToast(validationData.message || 'กรุณาตรวจสอบข้อมูลอีกครั้ง');
          return;
        }

        if (!savedData) {
          // Offline queue: will automatically sync to central server when connection resumes
          try {
            const qRaw = localStorage.getItem('ptx_pending_server_orders');
            const queue = qRaw ? JSON.parse(qRaw) : [];
            queue.push(orderPayload);
            localStorage.setItem('ptx_pending_server_orders', JSON.stringify(queue));
          } catch (e) {}
        } else {
          currentOrderDraftRef = savedData.ref || currentOrderDraftRef;
        }

        triggerAdminSyncPing();

        const refEl = document.getElementById('purchaseSuccessRef');
        if (refEl) refEl.textContent = currentOrderDraftRef;
        purchaseFormWrap.hidden = true;
        purchaseSuccessBox.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = prevHtml;
      }
    });
  }

  /* ------------------------------ Split-View Official Quotation Studio & Live A4 Preview ------------------------------ */
  const quoteModal = document.getElementById('quoteModal');
  const quoteForm = document.getElementById('quoteForm');
  const quoteFormWrap = document.getElementById('quoteFormWrap');
  const quoteSuccessBox = document.getElementById('quoteSuccessBox');
  const qtLiveA4Doc = document.getElementById('qtLiveA4Doc');
  const qtStudioDialog = quoteModal?.querySelector('.qt-studio-dialog');
  const qtFullPreviewBtn = document.getElementById('qtFullPreviewBtn');
  const qtFullPreviewBtnText = document.getElementById('qtFullPreviewBtnText');

  let currentDraftRef = '';
  let currentDraftCreatedISO = '';
  let isFullPreviewOpen = false;

  function setFullPreviewMode(active) {
    isFullPreviewOpen = Boolean(active);
    if (qtStudioDialog) {
      qtStudioDialog.classList.toggle('is-full-preview', isFullPreviewOpen);
    }
    if (qtFullPreviewBtnText) {
      qtFullPreviewBtnText.textContent = isFullPreviewOpen
        ? 'กลับมุมมอง 2 ฝั่ง (Split View)'
        : 'ขยายดูเต็มหน้าจอ (Full A4)';
    }
    if (qtLiveA4Doc && window.ProtexQuotationTemplate?.syncA4PreviewScale) {
      requestAnimationFrame(() => window.ProtexQuotationTemplate.syncA4PreviewScale(qtLiveA4Doc));
    }
  }

  function generateDraftMeta() {
    const now = new Date();
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rand = String(Math.floor(100 + Math.random() * 900));
    currentDraftRef = `QT-${ymd}-${rand}`;
    currentDraftCreatedISO = now.toISOString();
    const badge = document.getElementById('qtDraftRefBadge');
    if (badge) badge.textContent = currentDraftRef;
  }

  function buildCurrentDraftQuotationObject() {
    const { model, color, base, colorExtra, chosen, total } = computeTotals();
    if (!model || !color) return null;

    const subtotal = total;
    const vatAmount = Math.round(subtotal * 0.07 * 100) / 100;
    const grandTotal = Math.round((subtotal + vatAmount) * 100) / 100;

    const cName = quoteForm?.elements?.name?.value?.trim() || '';
    const cPhone = quoteForm?.elements?.phone?.value?.trim() || '';
    const cComp = quoteForm?.elements?.company?.value?.trim() || '';
    const cAttn = quoteForm?.elements?.attn?.value?.trim() || '';
    const cFax = quoteForm?.elements?.fax?.value?.trim() || '';
    const cEmail = quoteForm?.elements?.email?.value?.trim() || '';
    const cNote = quoteForm?.elements?.note?.value?.trim() || '';

    return {
      ref: currentDraftRef || 'QT-DRAFT',
      docType: 'preliminary',
      status: 'pending_review',
      revision: state.siteSettings?.defaultRevision || 'RE.1',
      attn: cAttn || state.siteSettings?.defaultAttn || 'กรรมการผู้จัดการ',
      fax: cFax,
      proposerName: '',
      proposerTitle: '',
      proposerTel: '',
      approverName: '',
      approverTitle: '',
      createdAt: currentDraftCreatedISO || new Date().toISOString(),
      contact: {
        name: cName || 'ระบุชื่อผู้ติดต่อ...',
        phone: cPhone || '-',
        company: cComp,
        fax: cFax,
        email: cEmail || '-',
        note: cNote,
      },
      model: {
        id: model.id,
        name: model.name,
        capacity: model.capacity,
        capacityUnit: model.capacityUnit || 'T/H',
        basePrice: base,
      },
      color: {
        id: color.id,
        name: color.name,
        nameTh: color.nameTh,
        code: color.code,
        hex: color.hex,
        surcharge: colorExtra,
      },
      lines: chosen.map(({ item, qty, unitPrice, line }) => ({
        id: item.id,
        name: item.name,
        subtitle: item.nameEn || item.category || '',
        qty,
        unit: item.unit || 'ชุด',
        unitPrice,
        discount: 0,
        total: line,
      })),
      specialDiscount: 0,
      subtotal,
      vatRate: 7,
      vatAmount,
      grandTotal,
    };
  }

  function renderLiveA4QuotationPreview() {
    if (!qtLiveA4Doc || !window.ProtexQuotationTemplate) return;
    const draftObj = buildCurrentDraftQuotationObject();
    if (!draftObj) return;
    if (typeof window.ProtexQuotationTemplate.mountOfficialQuotationPreview === 'function') {
      window.ProtexQuotationTemplate.mountOfficialQuotationPreview(
        qtLiveA4Doc,
        draftObj,
        state.siteSettings || {}
      );
    } else {
      qtLiveA4Doc.innerHTML = window.ProtexQuotationTemplate.renderOfficialQuotationHTML(
        draftObj,
        state.siteSettings || {}
      );
    }
  }

  function printCurrentQuotationA4() {
    if (!window.ProtexQuotationTemplate) return;
    const draftObj = buildCurrentDraftQuotationObject();
    if (!draftObj) return;
    window.ProtexQuotationTemplate.printOfficialQuotation(draftObj, state.siteSettings || {});
  }

  document.getElementById('qtPrintPreviewBtn')?.addEventListener('click', printCurrentQuotationA4);
  document.getElementById('qtToolbarPrintBtn')?.addEventListener('click', printCurrentQuotationA4);
  document.getElementById('qtSuccessPrintBtn')?.addEventListener('click', printCurrentQuotationA4);
  qtFullPreviewBtn?.addEventListener('click', () => setFullPreviewMode(!isFullPreviewOpen));

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-quote]');
    if (!btn || !quoteModal) return;
    setPopoverState(false);
    setFullPreviewMode(false);
    generateDraftMeta();
    if (quoteFormWrap) quoteFormWrap.hidden = false;
    if (quoteSuccessBox) quoteSuccessBox.hidden = true;
    if (window.PTX && typeof window.PTX.openModal === 'function') {
      window.PTX.openModal(quoteModal, btn);
    } else {
      quoteModal.hidden = false;
      quoteModal.classList.add('is-open');
    }
    renderLiveA4QuotationPreview();
    if (qtLiveA4Doc) {
      qtLiveA4Doc.scrollTop = 0;
      if (window.ProtexQuotationTemplate?.syncA4PreviewScale) {
        requestAnimationFrame(() => window.ProtexQuotationTemplate.syncA4PreviewScale(qtLiveA4Doc));
        setTimeout(() => window.ProtexQuotationTemplate.syncA4PreviewScale(qtLiveA4Doc), 160);
      }
    }
  });

  if (quoteForm) {
    // Real-time live binding from form inputs to A4 preview on the right
    quoteForm.querySelectorAll('input, textarea').forEach((inp) => {
      inp.addEventListener('input', () => {
        renderLiveA4QuotationPreview();
      });
    });

    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      quoteForm.querySelectorAll('[data-qerr]').forEach((el) => (el.textContent = ''));
      quoteForm.querySelectorAll('.has-error').forEach((el) => el.classList.remove('has-error'));

      const contact = {
        name: quoteForm.elements.name.value.trim(),
        phone: quoteForm.elements.phone.value.trim(),
        company: quoteForm.elements.company.value.trim(),
        attn: quoteForm.elements.attn?.value?.trim() || 'กรรมการผู้จัดการ',
        fax: quoteForm.elements.fax?.value?.trim() || '',
        email: quoteForm.elements.email.value.trim(),
        note: quoteForm.elements.note.value.trim(),
      };

      const flag = (f, msg) => {
        const el = quoteForm.querySelector(`[data-qerr="${f}"]`);
        if (el) {
          el.textContent = msg;
          el.closest('.qt-clean-field, .field')?.classList.add('has-error');
        }
      };

      if (contact.name.length < 2) return flag('name', 'กรุณากรอกชื่อผู้ติดต่อ');
      if (!/^[0-9+\-\s]{9,15}$/.test(contact.phone)) return flag('phone', 'กรุณากรอกเบอร์โทร 9–15 หลัก');
      if (!contact.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
        return flag('email', 'กรุณากรอกอีเมลสำหรับรับใบเสนอราคา');
      }

      const submitBtn = document.getElementById('quoteSubmitBtn');
      const prevLabel = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>กำลังส่งคำขอให้บริษัทตรวจสอบใบเสนอราคา…</span>';

      const getApiCandidates = (endpointPath) => {
        const loc = window.location;
        const candidates = [];
        if (window.PTX_API_BASE) {
          candidates.push(`${String(window.PTX_API_BASE).replace(/\/+$/, '')}${endpointPath}`);
        }
        if (loc.port && loc.port !== '3000' && loc.protocol === 'http:') {
          candidates.push(`http://${loc.hostname}:3000${endpointPath}`);
        }
        candidates.push(endpointPath);
        return [...new Set(candidates)];
      };

      const triggerAdminSyncPing = () => {
        try {
          localStorage.setItem('ptx_cms_ping', String(Date.now()));
        } catch (err) {}
      };

      const quotePayload = {
        customRef: currentDraftRef,
        config: { modelId: state.modelId, colorId: state.colorId, items: state.selected },
        contact,
      };

      try {
        let savedQuote = null;
        let validationData = null;

        for (const url of getApiCandidates('/api/quotations')) {
          try {
            const res = await fetch(url, {
              method: 'POST',
              cache: 'no-store',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(quotePayload),
            });
            const data = await res.json().catch(() => ({}));
            if (res.status === 422 || res.status === 400) {
              validationData = data;
              break;
            }
            if (res.ok && data.ok) {
              savedQuote = data;
              break;
            }
          } catch (netErr) {}
        }

        if (validationData) {
          if (validationData.errors) Object.entries(validationData.errors).forEach(([k, v]) => flag(k, v));
          else notifyToast(validationData.message || 'กรุณาตรวจสอบข้อมูลอีกครั้ง');
          return;
        }

        const { total } = computeTotals();
        const fallbackGrandTotal = Math.round(total * 1.07);

        if (savedQuote) {
          currentDraftRef = savedQuote.ref || currentDraftRef;
        } else {
          // Offline queue: will automatically sync to central server when connection resumes
          try {
            const qRaw = localStorage.getItem('ptx_pending_server_quotations');
            const queue = qRaw ? JSON.parse(qRaw) : [];
            queue.push(quotePayload);
            localStorage.setItem('ptx_pending_server_quotations', JSON.stringify(queue));
          } catch (e) {}
        }

        const badge = document.getElementById('qtDraftRefBadge');
        if (badge) badge.textContent = currentDraftRef;
        renderLiveA4QuotationPreview();

        triggerAdminSyncPing();

        document.getElementById('quoteRefCode').textContent = currentDraftRef;
        const mailMsgEl = document.getElementById('quoteEmailStatusMsg');
        if (mailMsgEl) {
          mailMsgEl.textContent = `ส่งคำขอเรียบร้อยแล้ว อยู่ระหว่างรอทีมงานตรวจสอบและจะส่งใบเสนอราคาฉบับทางการกลับไปยังอีเมล (${contact.email}) ที่ท่านแจ้งไว้ หากต้องการติดต่อด่วน โทร. 085-392-4448 หรือ LINE: @protex000`;
        }
        const finalGrand = savedQuote ? (savedQuote.grandTotal || Math.round((savedQuote.total || total) * 1.07)) : fallbackGrandTotal;
        document.getElementById('quoteConfirmTotal').textContent = `ยอดประเมินเบื้องต้นสุทธิ (รวม VAT 7%): ${fmt(finalGrand)} (THB)`;
        quoteFormWrap.hidden = true;
        quoteSuccessBox.hidden = false;
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = prevLabel;
      }
    });
  }

  /* ------------------------------ Multi-Source Data Loader (100% Resilient + Admin Sync) ------------------------------ */
  const STORAGE_KEY_PREFIX = 'ptx_cms_collection_';

  async function loadCollectionWithFallback(apiPath, jsonPath, defaultData) {
    const colName = apiPath.replace('/api/', '').trim();
    let data = null;

    // 1. Network-First: Always fetch authoritative data from server/API first
    try {
      const res = await fetch(`${apiPath}?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) data = await res.json();
    } catch (e) {}

    if (!data) {
      try {
        const localRes = await fetch(`${jsonPath}?_t=${Date.now()}`, { cache: 'no-store' });
        if (localRes.ok) data = await localRes.json();
      } catch (e2) {}
      if (!data) {
        try {
          const staticRes = await fetch(`data/${colName}.json?_t=${Date.now()}`, { cache: 'no-store' });
          if (staticRes.ok) data = await staticRes.json();
        } catch (e3) {}
      }
    }

    // Sync to localStorage if fetched
    if (data) {
      try {
        localStorage.setItem(STORAGE_KEY_PREFIX + colName, JSON.stringify(data));
      } catch (e) {}
      return data;
    }

    // 2. Offline fallback: check client localStorage only if network/server is completely offline
    try {
      const storedRaw = localStorage.getItem(STORAGE_KEY_PREFIX + colName);
      if (storedRaw) {
        const parsed = JSON.parse(storedRaw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}

    return defaultData;
  }

  async function init() {
    const [plantsData, accData, siteSettingsData] = await Promise.all([
      loadCollectionWithFallback('/api/plants', '../backend/data/plants.json', { models: DEFAULT_MODELS }),
      loadCollectionWithFallback('/api/accessories', '../backend/data/accessories.json', DEFAULT_ACC),
      loadCollectionWithFallback('/api/site-settings', '../backend/data/site-settings.json', {}),
    ]);

    state.siteSettings = siteSettingsData && typeof siteSettingsData === 'object' ? siteSettingsData : {};

    const rawModels = Array.isArray(plantsData) ? plantsData : plantsData?.models;
    state.models = Array.isArray(rawModels) && rawModels.length ? rawModels : DEFAULT_MODELS;

    const rawColors = accData?.structureColors;
    state.colors = Array.isArray(rawColors) && rawColors.length ? rawColors : DEFAULT_ACC.structureColors;

    const rawItems = Array.isArray(accData) ? accData : accData?.items;
    state.items = Array.isArray(rawItems) && rawItems.length ? rawItems : DEFAULT_ACC.items;

    if (accData?.vatNote) {
      const calcVatEl = document.getElementById('calcVatNote');
      if (calcVatEl) calcVatEl.textContent = accData.vatNote;
    }

    if (!state.models.some((m) => m.id === state.modelId)) {
      state.modelId = state.models[0].id;
    }
    if (!state.colors.some((c) => c.id === state.colorId)) {
      state.colorId = state.colors[0].id;
    }

    const params = new URLSearchParams(window.location.search);
    const qModel = params.get('model');
    if (qModel && state.models.some((m) => m.id === qModel)) {
      state.modelId = qModel;
    }

    const initialTotals = computeTotals();
    state.lastTotal = initialTotals.total;

    renderModels();
    renderColors();
    renderCategoryFilters();
    renderAccessories();
    updateStageVisual();
    updatePrices(false);

    if (window.location.hash.startsWith('#acc-')) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          target.classList.add('is-flash');
        }, 300);
      }
    }
  }

  init();
})();
