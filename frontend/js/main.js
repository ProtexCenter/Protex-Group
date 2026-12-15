(function () {
  'use strict';

  const root = document.documentElement;
  const page = root.dataset.page || 'home';
  const THB = new Intl.NumberFormat('th-TH');
  const formatTHB = (n) => `฿${THB.format(Math.round(Number(n) || 0))}`;

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  /* ------------------------------ SVG Icon Set ------------------------------ */
  const ICONS = {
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
    bearing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="5.5" r="1" fill="currentColor"/><circle cx="12" cy="18.5" r="1" fill="currentColor"/><circle cx="5.5" cy="12" r="1" fill="currentColor"/><circle cx="18.5" cy="12" r="1" fill="currentColor"/></svg>',
    belt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="2" y="8" width="20" height="8" rx="4"/><circle cx="6.5" cy="12" r="1.8"/><circle cx="17.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.4"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
    pump: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="13" r="6"/><circle cx="11" cy="13" r="2.2"/><path d="M11 7h9v4h-3M5 13H2m9 6v3"/></svg>',
  };

  /* ------------------------------ Toast ------------------------------ */
  let activeToast = null;
  function showToast(message) {
    if (activeToast) activeToast.remove();
    const el = document.createElement('div');
    el.className = 'toast glass glass--strong';
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="toast__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span><span>${esc(message)}</span>`;
    document.body.appendChild(el);
    activeToast = el;
    setTimeout(() => {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 420);
    }, 3600);
  }

  /* =========================================================================
     1. INTRO PRELOADER & SEAMLESS FLIP LOGO-TO-HEADER MORPH (ZERO FLICKER)
     ========================================================================= */
  function runIntro(forceReplay) {
    const intro = document.getElementById('intro');
    const brand = document.getElementById('headerBrand');
    if (!intro || !brand) return;

    if (forceReplay) {
      try { sessionStorage.removeItem('ptx_intro_seen'); } catch (e) { }
      root.classList.remove('intro-leaving');
      root.classList.add('intro-active');
    }
    if (!root.classList.contains('intro-active')) return;

    const img = brand.querySelector('img');
    if (img && !img.complete) {
      img.addEventListener('load', () => runIntro(forceReplay), { once: true });
      return;
    }

    const oldClone = intro.querySelector('.brand--intro');
    if (oldClone) oldClone.remove();
    intro.classList.remove('is-ready');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      try { sessionStorage.setItem('ptx_intro_seen', '1'); } catch (e) { }
      root.classList.remove('intro-active', 'intro-leaving');
      return;
    }

    const clone = brand.cloneNode(true);
    clone.removeAttribute('id');
    clone.removeAttribute('href');
    clone.classList.add('brand--intro');
    clone.style.visibility = 'visible';
    intro.appendChild(clone);

    const getCenterMetrics = (scaleFactor) => {
      const vw = window.innerWidth;
      const vh = intro.clientHeight || window.innerHeight;
      const startW = clone.offsetWidth || Math.min(440, Math.max(160, vw * 0.45));
      const startH = clone.offsetHeight || startW * (177 / 497);
      const s = scaleFactor || 1;
      const cx = (vw - startW * s) / 2;
      const cy = (vh - startH * s) / 2;
      return { startW, startH, cx, cy, s };
    };

    // Phase 1 (0.0s -> 0.8s): Gentle entrance zoom (opacity 0 -> 1, scale 0.92 -> 1)
    const m0 = getCenterMetrics(0.92);
    const m1 = getCenterMetrics(1);
    clone.style.opacity = '0';
    clone.style.transform = `translate3d(${m0.cx.toFixed(2)}px, ${m0.cy.toFixed(2)}px, 0) scale(0.92)`;

    const enterAnim = clone.animate(
      [
        {
          opacity: 0,
          transform: `translate3d(${m0.cx.toFixed(2)}px, ${m0.cy.toFixed(2)}px, 0) scale(0.92)`,
        },
        {
          opacity: 1,
          transform: `translate3d(${m1.cx.toFixed(2)}px, ${m1.cy.toFixed(2)}px, 0) scale(1)`,
        },
      ],
      {
        duration: 800,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );

    enterAnim.onfinish = () => {
      clone.style.opacity = '1';
      clone.style.transform = `translate3d(${m1.cx.toFixed(2)}px, ${m1.cy.toFixed(2)}px, 0) scale(1)`;
    };

    setTimeout(() => {
      const hold = getCenterMetrics(1);
      const dest = brand.getBoundingClientRect();
      const endScale = dest.width > 0 ? dest.width / hold.startW : 96 / hold.startW;

      root.classList.add('intro-leaving');

      const morphAnim = clone.animate(
        [
          {
            opacity: 1,
            transform: `translate3d(${hold.cx.toFixed(2)}px, ${hold.cy.toFixed(2)}px, 0) scale(1)`,
          },
          {
            opacity: 1,
            transform: `translate3d(${dest.left.toFixed(2)}px, ${dest.top.toFixed(2)}px, 0) scale(${endScale.toFixed(5)})`,
          },
        ],
        {
          duration: 600,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        }
      );

      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        // Atomic hand-off in a single compositor frame => zero flicker
        requestAnimationFrame(() => {
          try { sessionStorage.setItem('ptx_intro_seen', '1'); } catch (e) { }
          root.classList.remove('intro-active', 'intro-leaving');
          intro.classList.remove('is-ready');
          document.body.style.overflow = '';
          clone.remove();
        });
      };

      morphAnim.onfinish = finish;
      morphAnim.oncancel = finish;
    }, 1800);
  }

  runIntro(false);

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-replay-intro]');
    if (!btn) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => runIntro(true), 220);
  });

  /* =========================================================================
     2. FLOATING HEADER — SLIDING ACTIVE PILL & MOBILE SHEET
     ========================================================================= */
  function initHeaderNav() {
    const nav = document.getElementById('mainNav');
    const indicator =
      document.getElementById('navIndicator') ||
      document.getElementById('nav-notch') ||
      (nav && nav.querySelector('.nav-indicator, .nav-notch'));
    if (nav && indicator) {
      if (!indicator.querySelector('.nav-notch__bar')) {
        const bar = document.createElement('span');
        bar.className = 'nav-notch__bar';
        indicator.appendChild(bar);
      }
      const links = Array.from(nav.querySelectorAll('a[data-nav]'));
      const activeLink = nav.querySelector('a[aria-current="page"]') || links[0];
      let currentTarget = activeLink;

      const measure = (target) => {
        const navRect = nav.getBoundingClientRect();
        const r = target.getBoundingClientRect();
        return {
          x: r.left - navRect.left,
          w: r.width,
        };
      };

      const setCoords = (x, w) => {
        const xStr = `${x.toFixed(2)}px`;
        const wStr = `${w.toFixed(2)}px`;
        indicator.style.setProperty('--x', xStr);
        indicator.style.setProperty('--w', wStr);
        indicator.style.transform = `translate3d(${xStr}, 0, 0)`;
        indicator.style.width = wStr;
      };

      const setLit = (target) => {
        links.forEach((a) => a.classList.toggle('is-lit', a === target));
      };

      const snapTo = (target) => {
        if (!target) return;
        currentTarget = target;
        const { x, w } = measure(target);
        if (w === 0) return;
        indicator.classList.remove('is-ready');
        setCoords(x, w);
        setLit(target);
        indicator.classList.add('is-visible');
        void indicator.offsetWidth;
        indicator.classList.add('is-ready');
      };

      const slideTo = (target) => {
        if (!target) return;
        currentTarget = target;
        const { x, w } = measure(target);
        if (w === 0) return;
        indicator.classList.add('is-visible', 'is-ready');
        setCoords(x, w);
        setLit(target);
      };

      let prevNavKey = null;
      try {
        const raw = sessionStorage.getItem('ptx_nav_prev');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Date.now() - parsed.ts < 3000) {
            prevNavKey = parsed.nav;
          }
        }
      } catch (e) { }

      const prevLink = prevNavKey
        ? links.find((a) => a.dataset.nav === prevNavKey)
        : null;

      if (prevLink && prevLink !== activeLink) {
        snapTo(prevLink);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            slideTo(activeLink);
          });
        });
      } else {
        snapTo(activeLink);
      }

      links.forEach((link) => {
        link.addEventListener('mouseenter', () => slideTo(link));
        link.addEventListener('focus', () => slideTo(link));
        link.addEventListener('click', () => {
          try {
            sessionStorage.setItem(
              'ptx_nav_prev',
              JSON.stringify({
                nav: activeLink ? activeLink.dataset.nav : '',
                ts: Date.now(),
              })
            );
          } catch (e) { }
        });
      });

      nav.addEventListener('mouseleave', () => slideTo(activeLink));

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          slideTo(currentTarget);
        });
      }

      window.addEventListener('resize', () => {
        const { x, w } = measure(currentTarget);
        if (w > 0) setCoords(x, w);
      });
    }

    const menuBtn = document.getElementById('menuBtn');
    const sheet = document.getElementById('mobileSheet');
    if (menuBtn && sheet) {
      if (!sheet.querySelector('.mobile-sheet__search')) {
        const searchWrap = document.createElement('div');
        searchWrap.className = 'mobile-sheet__search';
        searchWrap.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input type="search" class="mobile-sheet__search-input" placeholder="ค้นหาแพล้นท์, อะไหล่, โปรโมชั่น…" autocomplete="off" aria-label="ค้นหาในเมนูมือถือ">
        `;
        sheet.insertBefore(searchWrap, sheet.firstChild);
        const mInput = searchWrap.querySelector('input');
        const mainInput = document.getElementById('searchInput');
        if (mInput && mainInput) {
          mInput.addEventListener('input', () => {
            mainInput.value = mInput.value;
            mainInput.dispatchEvent(new Event('input', { bubbles: true }));
          });
          mInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              mainInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            }
          });
        }
      }
      const setSheet = (open) => {
        sheet.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
      };
      menuBtn.addEventListener('click', () => setSheet(!sheet.classList.contains('is-open')));
      document.addEventListener('click', (e) => {
        if (!sheet.classList.contains('is-open')) return;
        if (!sheet.contains(e.target) && !menuBtn.contains(e.target)) setSheet(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && sheet.classList.contains('is-open')) setSheet(false);
      });
    }
  }

  /* =========================================================================
     3. INTERACTIVE EXPANDING SEARCH BAR
     ========================================================================= */
  function initSearch() {
    const box = document.getElementById('searchBox');
    const btn = document.getElementById('searchBtn');
    const input = document.getElementById('searchInput');
    const clear = document.getElementById('searchClear');
    const panel = document.getElementById('searchPanel');
    if (!box || !btn || !input || !panel) return;

    const FALLBACK_INDEX = [
      { type: 'หน้า', title: 'หน้าหลัก', subtitle: 'ภาพรวมแพล้นท์และบริการ Protex Group', url: 'index.html' },
      { type: 'หน้า', title: 'ออกแบบแพล้นท์', subtitle: 'เปลี่ยนสีโครงหลัก เลือกอุปกรณ์เสริม คำนวณราคา', url: 'design-plant.html' },
      { type: 'หน้า', title: 'อะไหล่แท้และรีวิว', subtitle: 'ถุงกรอง Nomex หัวเผา ลูกปืน และรีวิวลูกค้า', url: 'spare-parts.html' },
      { type: 'หน้า', title: 'โปรโมชั่นและโซเชียล', subtitle: 'แคมเปญ วิดีโอ และช่องทางติดต่อ', url: 'promotions.html' },
      { type: 'หน้า', title: 'ติดต่อสอบถาม', subtitle: 'สำนักงานใหญ่ สายด่วนวิศวกร 19/7 และแผนที่นำทาง', url: 'contact.html' },
      { type: 'หน้า', title: 'ผลงานติดตั้ง', subtitle: 'แผนที่จุดปักหมุดผลงานติดตั้งแพล้นท์ทั่วประเทศ', url: 'service-plants.html' },
      { type: 'หน้า', title: 'บริการหลังการขาย', subtitle: 'ทีมวิศวกร 19/7, PM, ซ่อมฉุกเฉิน และศูนย์บริการทั่วประเทศ', url: 'after-sales.html' },
      { type: 'แพล้นท์', title: 'MODEL PT-1510RAP', subtitle: '110-130 T/H · Industrial Batch Mix Series', url: 'index.html#fully-hot' },
      { type: 'แพล้นท์', title: 'PTX-120 Classic', subtitle: '120 ตัน/ชม. · Fully Hot In Plant', url: 'index.html#fully-hot' },
      { type: 'แพล้นท์', title: 'PTX-240 Titan', subtitle: '240 ตัน/ชม. · Fully Hot In Plant', url: 'index.html#fully-hot' },
      { type: 'แพล้นท์', title: 'MODEL RAP50 / MODEL RAP80', subtitle: 'RAP Recycle 50-80 t/h · Hot Re In Plant', url: 'index.html#hot-re' },
      { type: 'อุปกรณ์เสริม', title: 'ระบบดักฝุ่น Baghouse Filter', subtitle: 'Pulse-jet Baghouse · Nomex', url: 'design-plant.html#acc-baghouse' },
      { type: 'อุปกรณ์เสริม', title: 'ระบบควบคุมอัตโนมัติ PLC + SCADA', subtitle: 'Siemens PLC · SCADA', url: 'design-plant.html#acc-plc' },
    ];

    let activeIdx = -1;
    let timer = null;

    const openSearch = (focusInput) => {
      box.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      if (focusInput) input.focus();
    };

    const closeSearch = () => {
      panel.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      if (!input.value.trim()) box.classList.remove('is-open');
    };

    const renderResults = (query, results) => {
      activeIdx = -1;
      if (!query) {
        panel.classList.remove('is-open');
        panel.innerHTML = '';
        return;
      }
      if (!results.length) {
        panel.innerHTML = `<div class="search-empty">ไม่พบผลลัพธ์สำหรับ <strong>“${esc(query)}”</strong></div>`;
        panel.classList.add('is-open');
        return;
      }
      panel.innerHTML = results
        .map(
          (r, i) => `
          <a class="search-result" role="option" href="${esc(r.url)}" data-idx="${i}">
            <span class="search-result__type">${esc(r.type)}</span>
            <div>
              <div class="search-result__title">${esc(r.title)}</div>
              <div class="search-result__sub">${esc(r.subtitle)}</div>
            </div>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
          </a>`
        )
        .join('');
      panel.classList.add('is-open');
    };

    const isSecretAdminCode = (val) => String(val || '').trim().toLowerCase() === 'adminprotex';

    const triggerSecretAdminGateway = () => {
      input.value = '';
      box.classList.remove('has-value', 'is-open');
      closeSearch();
      input.blur();
      openSecretAdminModal();
    };

    const runQuery = async (q) => {
      const clean = q.trim();
      if (!clean) {
        renderResults('', []);
        return;
      }
      if (isSecretAdminCode(clean)) {
        panel.innerHTML = `<div class="search-empty" style="color:var(--brand-red);font-weight:700;">กดปุ่ม Enter เพื่อเข้าสู่เกตเวย์ผู้ดูแลระบบ PROTEX CMS</div>`;
        panel.classList.add('is-open');
        return;
      }
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(clean)}&_t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error('search api');
        const data = await res.json();
        renderResults(clean, data.results || []);
      } catch (e) {
        const low = clean.toLowerCase();
        const local = FALLBACK_INDEX.filter((item) =>
          `${item.title} ${item.subtitle} ${item.type}`.toLowerCase().includes(low)
        );
        renderResults(clean, local);
      }
    };

    btn.addEventListener('click', () => {
      if (!box.classList.contains('is-open')) openSearch(true);
      else if (isSecretAdminCode(input.value)) triggerSecretAdminGateway();
      else if (input.value.trim()) runQuery(input.value);
      else input.focus();
    });

    input.addEventListener('focus', () => openSearch(false));

    input.addEventListener('input', () => {
      const v = input.value;
      box.classList.toggle('has-value', v.length > 0);
      clearTimeout(timer);
      timer = setTimeout(() => runQuery(v), 120);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && isSecretAdminCode(input.value)) {
        e.preventDefault();
        triggerSecretAdminGateway();
        return;
      }
      const items = Array.from(panel.querySelectorAll('.search-result'));
      if (e.key === 'Escape') {
        input.value = '';
        box.classList.remove('has-value', 'is-open');
        closeSearch();
        input.blur();
      } else if (e.key === 'ArrowDown' && items.length) {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle('is-active', i === activeIdx));
      } else if (e.key === 'ArrowUp' && items.length) {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle('is-active', i === activeIdx));
      } else if (e.key === 'Enter' && items.length) {
        e.preventDefault();
        const pick = items[Math.max(0, activeIdx)] || items[0];
        if (pick) window.location.href = pick.getAttribute('href');
      }
    });

    if (clear) {
      clear.addEventListener('click', () => {
        input.value = '';
        box.classList.remove('has-value');
        renderResults('', []);
        input.focus();
      });
    }

    document.addEventListener('click', (e) => {
      if (!box.contains(e.target) && !panel.contains(e.target)) closeSearch();
    });
  }

  /* =========================================================================
     4. MODAL MANAGER & AUTH CONTROLS
     ========================================================================= */
  let openModalEl = null;
  let lastTrigger = null;

  function openModal(modal, trigger) {
    if (!modal) return;
    if (openModalEl && openModalEl !== modal) closeModal(openModalEl);
    lastTrigger = trigger || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      modal.classList.add('is-open');
      const focusable = modal.querySelector('input:not([type="hidden"]), button:not(.modal__close), [href], textarea');
      if (focusable) focusable.focus();
    });
    openModalEl = modal;
  }

  function closeModal(modal) {
    const m = modal || openModalEl;
    if (!m) return;
    m.classList.remove('is-open');
    document.body.style.overflow = '';
    const vFrame = m.querySelector('#videoFrame');
    if (vFrame) vFrame.innerHTML = '';
    setTimeout(() => {
      m.hidden = true;
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    }, 380);
    if (openModalEl === m) openModalEl = null;
  }

  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('[data-modal-close]');
    if (closeBtn) closeModal(closeBtn.closest('.modal'));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openModalEl) closeModal(openModalEl);
  });

  function openSecretAdminModal() {
    let modal = document.getElementById('ptxSecretAdminModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.className = 'modal';
      modal.id = 'ptxSecretAdminModal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'ptxSecretAdminTitle');
      modal.hidden = true;
      modal.innerHTML = `
        <div class="modal__backdrop" data-modal-close></div>
        <div class="modal__dialog glass" style="max-width:430px;width:calc(100vw - 28px);padding:28px 26px 24px;border-radius:28px;background:linear-gradient(160deg,rgba(255,255,255,0.95),rgba(255,255,255,0.82));backdrop-filter:blur(28px) saturate(180%);-webkit-backdrop-filter:blur(28px) saturate(180%);border:1px solid rgba(255,255,255,0.95);box-shadow:0 28px 64px -12px rgba(15,23,42,0.24),inset 0 1px 0 #FFFFFF;position:relative;">
          <button type="button" class="icon-btn" data-modal-close aria-label="ปิดหน้าต่าง" style="position:absolute;top:16px;right:16px;">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
          <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;margin-bottom:20px;">
            <img src="assets/logo/protex-logo.png" alt="PROTEX GROUP" width="112" height="38" style="object-fit:contain;">
            <span class="chip chip--red" style="font-size:0.7rem;letter-spacing:0.06em;">PROTEX ADMIN SECURITY GATEWAY</span>
            <h2 id="ptxSecretAdminTitle" style="margin:4px 0 0;font-size:1.28rem;font-weight:800;color:#0F172A;">ยืนยันสิทธิ์ผู้ดูแลระบบ</h2>
            <p style="margin:0;font-size:0.84rem;color:#475569;">กรุณากรอกรหัสผ่านแอดมินเพื่อเข้าสู่ระบบจัดการเว็บไซต์ (Full CMS)</p>
          </div>
          <form id="ptxSecretAdminForm" novalidate style="display:grid;gap:14px;">
            <div style="position:relative;">
              <input
                type="password"
                id="ptxSecretAdminPass"
                class="input"
                placeholder="กรอกรหัสผ่านผู้ดูแลระบบ…"
                autocomplete="current-password"
                required
                style="width:100%;padding:12px 44px 12px 16px;border-radius:16px;border:1px solid rgba(15,23,42,0.14);background:#FFFFFF;font-size:0.94rem;font-weight:600;"
              >
              <button
                type="button"
                id="ptxSecretPassToggle"
                aria-label="แสดงหรือซ่อนรหัสผ่าน"
                style="position:absolute;right:10px;top:50%;transform:translateY(-50%);width:32px;height:32px;border:none;background:transparent;color:#64748B;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;"
              >
                <svg id="ptxPassEyeOpen" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>
                </svg>
                <svg id="ptxPassEyeClosed" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" hidden>
                  <path d="M3 3l18 18M10.5 10.7a2.5 2.5 0 0 0 3.4 3.4M2 12s3.5-6.5 10-6.5c2 0 3.8.5 5.3 1.4M22 12s-3.5 6.5-10 6.5c-2.2 0-4.2-.6-5.8-1.6"/>
                </svg>
              </button>
            </div>
            <div id="ptxSecretAdminErr" style="color:#DC2626;font-size:0.8rem;font-weight:700;min-height:18px;text-align:center;"></div>
            <button type="submit" class="btn btn--red" id="ptxSecretAdminSubmit" style="width:100%;justify-content:center;padding:12px 18px;border-radius:999px;font-weight:800;font-size:0.94rem;">
              <span>เข้าสู่ระบบผู้ดูแล</span>
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
            </button>
          </form>
        </div>
      `;
      document.body.appendChild(modal);

      const passInput = modal.querySelector('#ptxSecretAdminPass');
      const toggleBtn = modal.querySelector('#ptxSecretPassToggle');
      const eyeOpen = modal.querySelector('#ptxPassEyeOpen');
      const eyeClosed = modal.querySelector('#ptxPassEyeClosed');
      const form = modal.querySelector('#ptxSecretAdminForm');
      const errEl = modal.querySelector('#ptxSecretAdminErr');

      toggleBtn.addEventListener('click', () => {
        const isPass = passInput.type === 'password';
        passInput.type = isPass ? 'text' : 'password';
        if (isPass) {
          eyeOpen.setAttribute('hidden', '');
          eyeClosed.removeAttribute('hidden');
        } else {
          eyeOpen.removeAttribute('hidden');
          eyeClosed.setAttribute('hidden', '');
        }
        passInput.focus();
      });

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        errEl.textContent = '';
        const pwd = passInput.value.trim();
        if (!pwd) {
          errEl.textContent = 'กรุณากรอกรหัสผ่านผู้ดูแลระบบ';
          return;
        }
        try {
          const loc = window.location;
          const loginBase =
            window.PTX_API_BASE
              ? String(window.PTX_API_BASE).replace(/\/+$/, '')
              : loc.port && loc.port !== '3000' && loc.protocol === 'http:'
                ? `http://${loc.hostname}:3000`
                : '';
          const res = await fetch(`${loginBase}/api/admin/login`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: pwd }),
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            errEl.textContent = data.message || 'รหัสผ่านผู้ดูแลระบบไม่ถูกต้อง';
            return;
          }
          const sessionDurationMs = 5 * 60 * 60 * 1000;
          const expiresAt = Number(data.expiresAt) || (Date.now() + sessionDurationMs);
          try {
            sessionStorage.setItem('ptx_admin_token', data.token);
            sessionStorage.setItem('ptx_admin_expires_at', String(expiresAt));
            sessionStorage.setItem('ptx_admin_auth', '1');
          } catch (err) { }
          closeModal(modal);
          showToast('ยืนยันสิทธิ์สำเร็จ กำลังเข้าสู่ PROTEX Admin Dashboard… (เซสชัน 5 ชั่วโมง)');
          setTimeout(() => {
            window.location.href = 'admin.html';
          }, 320);
        } catch (netErr) {
          errEl.textContent = 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ยืนยันตัวตนได้ กรุณาลองใหม่อีกครั้ง';
        }
      });
    }

    const passEl = modal.querySelector('#ptxSecretAdminPass');
    const errEl = modal.querySelector('#ptxSecretAdminErr');
    if (passEl) passEl.value = '';
    if (errEl) errEl.textContent = '';
    openModal(modal);
  }

  function initAuth() {
    // Public customer Sign In / Sign Up removed; replaced by secret 'adminprotex' search trigger
  }

  /* =========================================================================
     5. SCROLL REVEAL, STAT COUNTERS, SPECULAR TRACKING & 3D TILT
     ========================================================================= */
  function observeReveals(scope) {
    const els = (scope || document).querySelectorAll('.reveal:not(.is-in), .reveal-mask:not(.is-in)');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => io.observe(el));
  }

  function initStatCounters() {
    const nums = document.querySelectorAll('[data-count]');
    if (!nums.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target;
          io.unobserve(el);
          const target = parseFloat(el.dataset.count || '0');
          const decimals = parseInt(el.dataset.decimals || '0', 10);
          const start = performance.now();
          const dur = 1200;
          const tick = (now) => {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 4);
            el.textContent = (target * eased).toFixed(decimals);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.5 }
    );
    nums.forEach((el) => io.observe(el));
  }

  /* =========================================================================
     5.1 SEQUENTIAL TIMELINE ANIMATION (มาตรฐานการดูแลตลอดอายุแพล้นท์)
     - Progressive flow: Point 1 -> Line 1->2 -> Point 2 -> Line 2->3 -> Point 3 -> Line 3->4 -> Point 4
     - Point 4 has ZERO line continuing!
     ========================================================================= */
  function initPlantCareTimeline() {
    const timeline = document.getElementById('plantCareTimeline') || document.querySelector('.timeline');
    if (!timeline) return;

    const items = timeline.querySelectorAll('.timeline__item, .timeline li');
    if (!items.length) return;

    let hasTriggered = false;
    const STEP_DURATION = 380; // duration for each segment to fill in ms

    function triggerSequence() {
      if (hasTriggered) return;
      hasTriggered = true;
      timeline.classList.add('is-animated');

      // Step 1 (0ms): Point 1 active
      items[0]?.classList.add('is-active', 'is-visible');

      // Step 2 (+380ms): Point 2 active
      setTimeout(() => {
        items[1]?.classList.add('is-active', 'is-visible');
      }, STEP_DURATION);

      // Step 3 (+760ms): Point 3 active
      setTimeout(() => {
        items[2]?.classList.add('is-active', 'is-visible');
      }, STEP_DURATION * 2);

      // Step 4 (+1140ms): Point 4 active (Terminal — no connector line)
      setTimeout(() => {
        items[3]?.classList.add('is-active', 'is-visible');
      }, STEP_DURATION * 3);
    }

    // Touch & mobile interaction: highlight tapped step
    items.forEach((item) => {
      item.addEventListener('touchstart', () => {
        items.forEach((el) => el.classList.remove('is-hovered'));
        item.classList.add('is-hovered');
      }, { passive: true });
    });

    document.addEventListener('touchstart', (e) => {
      if (!timeline.contains(e.target)) {
        items.forEach((el) => el.classList.remove('is-hovered'));
      }
    }, { passive: true });

    if (!('IntersectionObserver' in window)) {
      triggerSequence();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            triggerSequence();
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(timeline);

    // Fallback if already in viewport on load
    setTimeout(() => {
      if (!hasTriggered) {
        const rect = timeline.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          triggerSequence();
        }
      }
    }, 1200);
  }

  function initSurfacePhysics() {
    if (!window.matchMedia('(hover: hover)').matches) return;
    document.addEventListener(
      'pointermove',
      (e) => {
        if (e.target.closest('#fhSliderTrack, .showcase-track, .is-sliding, .is-dragging')) return;
        const card = e.target.closest('.glass-interactive');
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
          card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
        }
        const tilt = e.target.closest('[data-tilt]');
        if (tilt) {
          if (tilt.closest('#fhSliderTrack, .showcase-track, .is-sliding, .is-dragging')) return;
          const r = tilt.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          tilt.style.setProperty('--rx', `${(nx * 6).toFixed(2)}deg`);
          tilt.style.setProperty('--ry', `${(-ny * 4.5).toFixed(2)}deg`);
        }
      },
      { passive: true }
    );
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* =========================================================================
     6. HOME PAGE (Hero Video HUD + Plant Showcases + Promotions Grid)
     ========================================================================= */
  function initHeroVideo() {
    const frame = document.getElementById('heroFrame');
    const viewport = document.getElementById('heroViewport');
    const track = document.getElementById('heroVideoTrack');
    const prevBtn = document.getElementById('heroPrevBtn');
    const nextBtn = document.getElementById('heroNextBtn');
    const dotsWrap = document.getElementById('heroDots');
    if (!frame || !viewport || !track) return;

    let currentIndex = 0;
    let slides = [];
    let videos = [];
    let dots = [];
    let heroInView = true;

    const setupVideoEl = (video, startTime) => {
      video.muted = true;
      video.defaultMuted = true;
      video.autoplay = true;
      video.loop = true;
      video.playsInline = true;
      const seekStart = Number(startTime || video.dataset.startTime || 0);
      if (seekStart > 0) {
        const applyStart = () => {
          try {
            if (Number.isFinite(video.duration) && video.duration > seekStart + 0.5) {
              video.currentTime = seekStart;
            }
          } catch (e) { }
        };
        if (video.readyState >= 1) applyStart();
        else video.addEventListener('loadedmetadata', applyStart, { once: true });
      }
    };

    const safePlay = (video) => {
      if (!video) return;
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => { });
    };

    const syncCarouselDOM = () => {
      slides = Array.from(track.querySelectorAll('.hero-video-slide'));
      videos = slides.map((s) => s.querySelector('video')).filter(Boolean);
      dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.hero-dot')) : [];
      videos.forEach((v) => setupVideoEl(v));
      const multi = slides.length > 1;
      if (prevBtn) prevBtn.hidden = !multi;
      if (nextBtn) nextBtn.hidden = !multi;
      if (dotsWrap) dotsWrap.hidden = !multi;
    };

    const goTo = (index, instant) => {
      const total = slides.length;
      if (!total) return;
      currentIndex = ((index % total) + total) % total;

      if (instant) track.classList.add('is-dragging');
      track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;
      if (instant) {
        void track.offsetWidth;
        track.classList.remove('is-dragging');
      }

      slides.forEach((slide, i) => {
        const active = i === currentIndex;
        slide.classList.toggle('is-active', active);
        const vid = slide.querySelector('video');
        if (!vid) return;
        if (active && heroInView) {
          safePlay(vid);
        } else {
          try { vid.pause(); } catch (e) { }
        }
      });

      dots.forEach((dot, i) => {
        const active = i === currentIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    };

    frame.classList.add('has-video');
    syncCarouselDOM();
    goTo(0, true);

    if (videos[0]) {
      videos[0].addEventListener('loadeddata', () => {
        if (currentIndex === 0) safePlay(videos[0]);
      }, { once: true });
      videos[0].addEventListener('canplay', () => {
        if (currentIndex === 0) safePlay(videos[0]);
      }, { once: true });
    }

    // Pause decoding while the hero is scrolled out of view or the tab is hidden.
    const syncPlayback = () => {
      const active = videos[currentIndex];
      if (!active) return;
      if (heroInView && !document.hidden) safePlay(active);
      else { try { active.pause(); } catch (e) { } }
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        heroInView = entries[0] ? entries[0].isIntersecting : true;
        syncPlayback();
      }, { threshold: 0.05 }).observe(frame);
    }
    document.addEventListener('visibilitychange', syncPlayback);

    if (prevBtn) {
      prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => goTo(currentIndex + 1));
    }
    if (dotsWrap) {
      dotsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-hero-slide]');
        if (!btn) return;
        const idx = Number(btn.getAttribute('data-hero-slide'));
        if (Number.isInteger(idx)) goTo(idx);
      });
    }

    frame.addEventListener('keydown', (e) => {
      if (slides.length <= 1) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(currentIndex + 1);
      }
    });

    // Touch Swipe support (mobile / tablet)
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDeltaX = 0;
    let isSwiping = false;
    let swipeLocked = false;

    viewport.addEventListener('touchstart', (e) => {
      if (slides.length <= 1 || e.touches.length !== 1) return;
      if (e.target.closest('a, button')) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchDeltaX = 0;
      isSwiping = false;
      swipeLocked = false;
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      if (slides.length <= 1 || e.touches.length !== 1 || !touchStartX) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;

      if (!swipeLocked) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        swipeLocked = true;
        isSwiping = Math.abs(dx) > Math.abs(dy);
        if (isSwiping) track.classList.add('is-dragging');
      }

      if (!isSwiping) return;
      touchDeltaX = dx;
      const width = viewport.clientWidth || 1;
      const offsetPct = (dx / width) * 100;
      track.style.transform = `translate3d(${-(currentIndex * 100) + offsetPct}%, 0, 0)`;
    }, { passive: true });

    const finishSwipe = () => {
      if (!touchStartX) return;
      track.classList.remove('is-dragging');
      if (isSwiping) {
        if (touchDeltaX <= -42) goTo(currentIndex + 1);
        else if (touchDeltaX >= 42) goTo(currentIndex - 1);
        else goTo(currentIndex);
      }
      touchStartX = 0;
      touchStartY = 0;
      touchDeltaX = 0;
      isSwiping = false;
      swipeLocked = false;
    };

    viewport.addEventListener('touchend', finishSwipe, { passive: true });
    viewport.addEventListener('touchcancel', finishSwipe, { passive: true });

    // Optional central config hydration (allows adding new hero videos from site-settings.json)
    fetch('data/site-settings.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((settings) => {
        const list = settings && Array.isArray(settings.heroVideos)
          ? settings.heroVideos.filter((v) => v && typeof v.src === 'string' && v.src.trim())
          : [];
        if (!list.length) return;

        const currentSrcs = videos.map((v) => v.getAttribute('src') || '');
        const incomingSrcs = list.map((v) => v.src.trim());
        const sameConfig =
          currentSrcs.length === incomingSrcs.length &&
          currentSrcs.every((src, idx) => src === incomingSrcs[idx]);
        if (sameConfig) return;

        track.innerHTML = list.map((item, idx) => {
          const styleParts = [];
          if (item.objectPosition) styleParts.push(`object-position:${esc(item.objectPosition)}`);
          if (item.scale && Number(item.scale) !== 1) styleParts.push(`transform:scale(${Number(item.scale)})`);
          const styleAttr = styleParts.length ? ` style="${styleParts.join(';')}"` : '';
          const startAttr = Number(item.startTime) > 0 ? ` data-start-time="${Number(item.startTime)}"` : '';
          const posterAttr = item.poster ? ` poster="${esc(item.poster)}"` : '';
          return `
            <div class="hero-video-slide${idx === 0 ? ' is-active' : ''}" data-slide-index="${idx}">
              <video class="hero-video" src="${esc(item.src.trim())}" autoplay muted loop playsinline
                preload="${idx === 0 ? 'auto' : 'metadata'}"${posterAttr}${startAttr}${styleAttr}></video>
            </div>`;
        }).join('');

        if (dotsWrap) {
          dotsWrap.innerHTML = list.map((item, idx) => `
            <button type="button" class="hero-dot${idx === 0 ? ' is-active' : ''}" data-hero-slide="${idx}"
              aria-label="วิดีโอที่ ${idx + 1}" aria-pressed="${idx === 0 ? 'true' : 'false'}"></button>`).join('');
        }

        syncCarouselDOM();
        goTo(0, true);
      })
      .catch(() => { });
  }

  const BENTO_SLOT_ORDER = [
    'featured_top_left',
    'compact_top_right',
    'compact_mid_right',
    'wide_bottom_left',
    'wide_bottom_right',
  ];

  const BENTO_SLOT_DEFAULTS = {
    featured_top_left: {
      id: 'year-end',
      slot: 'featured_top_left',
      badge: 'แคมเปญพิเศษ',
      title: 'แคมเปญพิเศษ ส่วนลดสุดคุ้ม สำหรับลูกค้าที่สนใจซื้อ โรงงานผสมแอสฟัลต์',
      adminTitle: 'แคมเปญพิเศษ ส่วนลดสุดคุ้ม สำหรับลูกค้าที่สนใจซื้อ โรงงานผสมแอสฟัลต์',
      subtitle: 'แคมเปญพิเศษ ส่วนลดสุดคุ้ม สำหรับลูกค้าที่สนใจซื้อ โรงงานผสมแอสฟัลต์ PROTEX GROUP',
      highlight: 'SPECIAL',
      offer: 'SPECIAL',
      validUntil: '2027-12-31',
      image: 'assets/images/promotions/promo-asphalt-discount.jpg',
      displayMode: 'image_only',
      tone: 'crimson',
      link: 'design-plant.html',
    },
    compact_top_right: {
      id: 'rap-upgrade',
      slot: 'compact_top_right',
      badge: 'รับสมัครงาน',
      title: 'รับสมัครงาน ติดต่อสอบถามได้เลย',
      adminTitle: 'รับสมัครงาน ติดต่อสอบถามได้เลย',
      subtitle: 'ร่วมงานกับทีมวิศวกรรมและสายงานผลิต PROTEX GROUP ติดต่อสอบถามได้เลย',
      highlight: 'CAREERS',
      offer: 'CAREERS',
      validUntil: '2027-12-31',
      image: 'assets/images/promotions/promo-careers-hiring.jpg',
      displayMode: 'image_only',
      tone: 'pearl',
      link: 'contact.html',
    },
    compact_mid_right: {
      id: 'pm-package',
      slot: 'compact_mid_right',
      badge: 'ติดต่อสอบถาม',
      title: 'ติดต่อสอบถาม',
      adminTitle: 'ติดต่อสอบถาม (ภาพปกอะไหล่และแพล้นท์)',
      subtitle: 'ติดต่อสอบถามอะไหล่แท้และบริการแพล้นท์ PROTEX GROUP',
      highlight: 'PARTS',
      offer: 'PARTS',
      validUntil: '2027-12-31',
      image: 'assets/images/promotions/promo-cover-contact-parts.jpg?v=2',
      displayMode: 'image_only',
      tone: 'silver',
      link: 'contact.html',
    },
    wide_bottom_left: {
      id: 'baghouse',
      slot: 'wide_bottom_left',
      badge: 'โปรโมชั่นพิเศษ',
      title: 'ติดต่อสอบถาม โปรโมชั่นพิเศษ สำหรับลูกค้าที่สนใจซื้อแพล้นท์',
      adminTitle: 'ติดต่อสอบถาม โปรโมชั่นพิเศษ สำหรับลูกค้าที่สนใจซื้อแพล้นท์',
      subtitle: 'แพล้นท์ยางมะตอย • ระบบถังจัดเก็บ • งานติดตั้งครบวงจร',
      highlight: 'SPECIAL',
      offer: 'SPECIAL',
      validUntil: '2027-12-31',
      image: 'assets/images/promotions/promo-slot4-contact-offer.jpg',
      displayMode: 'image_only',
      tone: 'crimson',
      link: 'contact.html',
    },
    wide_bottom_right: {
      id: 'trade-in',
      slot: 'wide_bottom_right',
      badge: 'ติดต่อสอบถาม',
      title: 'ติดต่อสอบถาม',
      adminTitle: 'ติดต่อสอบถาม',
      subtitle: 'ติดต่อสอบถามข้อมูลแพล้นท์และบริการ PROTEX GROUP',
      highlight: 'CONTACT',
      offer: 'CONTACT',
      validUntil: '2027-12-31',
      image: 'assets/images/promotions/promo-contact-inquiry.jpg?v=2',
      displayMode: 'image_only',
      tone: 'silver',
      link: 'contact.html',
    },
  };

  function normalizePromoBanners(rawBanners) {
    const list = Array.isArray(rawBanners) ? [...rawBanners] : [];
    return BENTO_SLOT_ORDER.map((slotKey, idx) => {
      const found = list.find((b) => b && b.slot === slotKey);
      if (found) {
        return { ...BENTO_SLOT_DEFAULTS[slotKey], ...found, slot: slotKey };
      }
      if (list[idx] && (!list[idx].slot || !BENTO_SLOT_ORDER.includes(list[idx].slot))) {
        return { ...BENTO_SLOT_DEFAULTS[slotKey], ...list[idx], slot: slotKey };
      }
      return { ...BENTO_SLOT_DEFAULTS[slotKey] };
    });
  }

  function renderPromotionsGrid(container, rawBanners) {
    if (!container) return;
    const list = Array.isArray(rawBanners) ? rawBanners.filter((b) => b && b.image) : [];
    const spanFor = (slot) => {
      if (slot === 'featured_top_left') return 4;
      if (slot === 'compact_top_right' || slot === 'compact_mid_right') return 2;
      if (slot === 'wide_bottom_left' || slot === 'wide_bottom_right') return 3;
      return 2;
    };
    const defaultRatioForSlot = (slot) => {
      if (slot === 'featured_top_left') return '3 / 2';
      if (slot === 'wide_bottom_left' || slot === 'wide_bottom_right') return '12 / 5';
      return '16 / 10';
    };

    if (!list.length) {
      container.innerHTML = BENTO_SLOT_ORDER.map((slotKey) => {
        const span = spanFor(slotKey);
        const hero = slotKey === 'featured_top_left';
        const slotRatio = defaultRatioForSlot(slotKey);
        return `
        <article class="promo-card ${hero ? 'promo-card--hero' : ''} glass" style="--span:${span}" data-promo-slot="${esc(slotKey)}">
          <div class="promo-art is-image-only" style="--promo-mobile-ratio:${slotRatio}">
            <div class="tpl-img-slot"><span>รอให้ข้อมูล</span></div>
          </div>
        </article>`;
      }).join('');
      return;
    }

    const banners = normalizePromoBanners(rawBanners);

    container.innerHTML = banners
      .map((b, idx) => {
        const span = spanFor(b.slot);
        const hero = b.slot === 'featured_top_left';
        const tone = b.tone ? `ph--${esc(b.tone)}` : '';
        const hasImg = Boolean(b.image && String(b.image).trim());
        const imgSrc = hasImg ? (b.image.startsWith('data:') ? b.image : `${esc(b.image)}${b.image.includes('?') ? '&' : '?'}v=${b._updatedAt || Date.now()}`) : '';
        const slotRatio = defaultRatioForSlot(b.slot);

        return `
        <article class="promo-card ${hero ? 'promo-card--hero' : ''} ${span === 6 ? 'is-full' : ''} glass" style="--span:${span}" data-promo-slot="${esc(b.slot || '')}">
          <a class="promo-art ph ${tone} ${hasImg ? 'has-bg-image' : ''} is-image-only" style="--promo-mobile-ratio:${slotRatio}" href="${esc(b.link || 'promotions.html')}" aria-label="${esc(b.title || 'รอให้ข้อมูล')}">
            ${hasImg
            ? `<img class="promo-art__img" src="${imgSrc}" alt="${esc(b.title || 'รอให้ข้อมูล')}" loading="lazy" decoding="async">`
            : `<div class="tpl-img-slot"><span>รอให้ข้อมูล</span></div>`
          }
            <div class="promo-art__foot">
              <span class="promo-art__go" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
              </span>
            </div>
          </a>
        </article>`;
      })
      .join('');

    // Sync exact natural image aspect-ratio on mobile/tablet so custom uploaded banners never get side-cropped
    container.querySelectorAll('.promo-art.has-bg-image > img.promo-art__img').forEach((imgEl) => {
      const syncNaturalRatio = () => {
        if (imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
          const artEl = imgEl.closest('.promo-art');
          if (artEl) {
            artEl.style.setProperty('--promo-mobile-ratio', `${imgEl.naturalWidth} / ${imgEl.naturalHeight}`);
          }
        }
      };
      if (imgEl.complete) {
        syncNaturalRatio();
      } else {
        imgEl.addEventListener('load', syncNaturalRatio, { once: true });
      }
    });
  }

  /* ---------------------- Home Page Data Loader (Single Source of Truth) ---------------------- */
  const STORAGE_KEY_PREFIX = 'ptx_cms_collection_';

  function getStoredCollection(name) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PREFIX + name);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) { }
    return null;
  }

  function getApiBase() {
    if (window.PTX_API_BASE) {
      return String(window.PTX_API_BASE).replace(/\/+$/, '');
    }
    const loc = window.location;
    if (loc.port && loc.port !== '3000' && loc.protocol === 'http:') {
      return `http://${loc.hostname}:3000`;
    }
    return '';
  }

  async function loadHomePageData() {
    const apiBase = getApiBase();
    let plants = null;
    let promos = null;

    // 1. Network-First: Always fetch authoritative plants data from server/API first
    try {
      const pRes = await fetch(`${apiBase}/api/plants?_t=${Date.now()}`, { cache: 'no-store' });
      if (pRes.ok) {
        const pData = await pRes.json();
        if (pData && typeof pData === 'object' && Array.isArray(pData.models) && pData.models.length) {
          plants = pData;
        }
      }
    } catch (e) { }

    if (!plants) {
      try {
        const localRes = await fetch(`../backend/data/plants.json?_t=${Date.now()}`, { cache: 'no-store' });
        if (localRes.ok) plants = await localRes.json();
      } catch (e2) { }
      if (!plants) {
        try {
          const staticRes = await fetch(`data/plants.json?_t=${Date.now()}`, { cache: 'no-store' });
          if (staticRes.ok) plants = await staticRes.json();
        } catch (e3) { }
      }
    }

    // 2. Network-First: Always fetch authoritative promotions data from server/API first
    try {
      const prRes = await fetch(`${apiBase}/api/promotions?_t=${Date.now()}`, { cache: 'no-store' });
      if (prRes.ok) {
        const prData = await prRes.json();
        if (prData && typeof prData === 'object' && Array.isArray(prData.banners) && prData.banners.length) {
          promos = prData;
        }
      }
    } catch (e) { }

    if (!promos) {
      try {
        const localPr = await fetch(`../backend/data/promotions.json?_t=${Date.now()}`, { cache: 'no-store' });
        if (localPr.ok) promos = await localPr.json();
      } catch (e2) { }
      if (!promos) {
        try {
          const staticPr = await fetch(`data/promotions.json?_t=${Date.now()}`, { cache: 'no-store' });
          if (staticPr.ok) promos = await staticPr.json();
        } catch (e3) { }
      }
    }

    if (plants && Array.isArray(plants.models) && plants.models.length) {
      try { localStorage.setItem(STORAGE_KEY_PREFIX + 'plants', JSON.stringify(plants)); } catch (e) { }
    } else {
      plants = getStoredCollection('plants') || { categories: {}, models: [] };
    }

    if (promos && Array.isArray(promos.banners) && promos.banners.length) {
      try { localStorage.setItem(STORAGE_KEY_PREFIX + 'promotions', JSON.stringify(promos)); } catch (e) { }
    } else {
      promos = getStoredCollection('promotions') || { banners: [], campaigns: [], videos: [], partsMarquee: [], social: [] };
    }

    return { plants, promos };
  }

  /* Clear any stale PROTEX CMS cache from localStorage */
  try {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith('ptx_cms_collection_') || k === 'ptx_sp_cart_v1') localStorage.removeItem(k);
    });
  } catch (e) { }

  async function initHomePage() {
    initHeroVideo();
    renderPromotionsGrid(document.getElementById('homePromoGrid'), []);
    return;

    try {
      const { plants, promos } = await loadHomePageData();

      const modal = document.getElementById('plantModal');
      const openPlantLightbox = (model, zoomOpts) => {
        if (!modal || !model) return;
        const img = document.getElementById('plantModalImg');
        img.src = (zoomOpts && zoomOpts.image) || model.image;
        img.alt = model.imageAlt || model.name;
        img.style.transform = zoomOpts && zoomOpts.zoom > 1 ? `scale(${zoomOpts.zoom})` : '';
        img.style.transformOrigin = zoomOpts ? `${zoomOpts.focusX || 50}% ${zoomOpts.focusY || 50}%` : '50% 50%';
        document.getElementById('plantModalSeries').textContent = (zoomOpts && zoomOpts.caption) || model.series;
        document.getElementById('plantModalTitle').textContent = model.name;
        document.getElementById('plantModalDesc').textContent = model.description;
        document.getElementById('plantModalSpecs').innerHTML = (model.specs || [])
          .map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`)
          .join('');
        document.getElementById('plantModalConfig').href = `design-plant.html?model=${encodeURIComponent(model.id)}`;
        openModal(modal);
      };

      const SPEC_ICONS = {
        capacity:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14 16 10"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/><circle cx="12" cy="14" r="1.5"/></svg>',
        virgin:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>',
        rap:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/></svg>',
        mixer:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14v9a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V5Z"/><path d="M9 5v10m6-10v10"/><path d="M7 10h10"/></svg>',
        ratio:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
        power:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>',
      };
      const iconForSpec = (s, idx) => {
        if (s.icon && SPEC_ICONS[s.icon]) return SPEC_ICONS[s.icon];
        const lbl = String(s.label || '').toLowerCase();
        if (lbl.includes('virgin')) return SPEC_ICONS.virgin;
        if (lbl.includes('ratio') || lbl.includes('แม่นยำ')) return SPEC_ICONS.ratio;
        if (lbl.includes('rap')) return SPEC_ICONS.rap;
        if (lbl.includes('mixer') || lbl.includes('มิกเซอร์') || lbl.includes('ไซโล')) return SPEC_ICONS.mixer;
        if (lbl.includes('power') || lbl.includes('ไฟ')) return SPEC_ICONS.power;
        const keys = Object.keys(SPEC_ICONS);
        return SPEC_ICONS[keys[idx % keys.length]];
      };

      /* Unified Spec Sheet helpers (single glass sheet, right-aligned tabular values) */
      const dashRange = (v) => String(v ?? '').replace(/(\d)\s*-\s*(\d)/g, '$1–$2');
      const isTotalCapacitySpec = (s) =>
        /^total\s*capacity$/i.test(String(s?.label || '').trim()) || /^recycle\s*asphalt\s*output$/i.test(String(s?.label || '').trim());
      const specValueHTML = (value) => {
        const v = dashRange(value).trim();
        const m = v.match(/^(.*\d[^\s]*)\s+([^\d\s][^\s]*)$/);
        if (m && /\d/.test(m[1])) {
          return `${esc(m[1])} <span class="spec-sheet__val-unit">${esc(m[2])}</span>`;
        }
        return esc(v);
      };
      const specRowsHTML = (specs, iconFn) =>
        (specs || [])
          .map(
            (sp, i) => `
            <div class="spec-sheet__row">
              <dt class="spec-sheet__term">
                <span class="spec-sheet__icon" aria-hidden="true">${iconFn(sp, i)}</span>
                <span class="spec-sheet__label">${esc(sp.label)}</span>
              </dt>
              <dd class="spec-sheet__val">${specValueHTML(sp.value)}</dd>
            </div>`
          )
          .join('');

      const fhModels = (plants.models || []).filter((m) => m.category === 'fully-hot');
      let currentFh = fhModels[0] || {};
      let fhCurrentIndex = 0;

      const fhSliderViewport = document.getElementById('fhSliderViewport');
      const fhSliderTrack = document.getElementById('fhSliderTrack');
      const fhPrevBtn = document.getElementById('fhPrevBtn');
      const fhNextBtn = document.getElementById('fhNextBtn');
      const fhSliderDots = document.getElementById('fhSliderDots');
      const fhRail = document.getElementById('fhModelRail');
      const fhProcess = document.getElementById('fhProcess');
      const fhProcessPulseLine = document.getElementById('fhProcessPulseLine');

      // Dynamically render Fully Hot slides & dots from fhModels so Admin CMS changes appear immediately
      if (fhSliderTrack && fhModels.length) {
        const GEARS_SVG = `
          <div class="plant-panel__gears" aria-hidden="true">
            <svg class="gear gear--lg" viewBox="0 0 200 200">
              <path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M90 12 H110 L117 44.6 A58 58 0 0 1 133.4 51.4 L161.2 33.2 L175.3 47.3 L157.1 75.1 A58 58 0 0 1 163.9 91.5 L196.5 98.5 V118.5 L163.9 125.5 A58 58 0 0 1 157.1 141.9 L175.3 169.7 L161.2 183.8 L133.4 165.6 A58 58 0 0 1 117 172.4 L110 205 H90 L83 172.4 A58 58 0 0 1 66.6 165.6 L38.8 183.8 L24.7 169.7 L42.9 141.9 A58 58 0 0 1 36.1 125.5 L3.5 118.5 V98.5 L36.1 91.5 A58 58 0 0 1 42.9 75.1 L24.7 47.3 L38.8 33.2 L66.6 51.4 A58 58 0 0 1 83 44.6 Z M100 135 A26.5 26.5 0 1 0 100 82 A26.5 26.5 0 1 0 100 135 Z" transform="translate(0 -8.5)"/>
            </svg>
            <svg class="gear gear--sm" viewBox="0 0 200 200">
              <g transform="rotate(22.5 100 100)">
                <path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M90 12 H110 L117 44.6 A58 58 0 0 1 133.4 51.4 L161.2 33.2 L175.3 47.3 L157.1 75.1 A58 58 0 0 1 163.9 91.5 L196.5 98.5 V118.5 L163.9 125.5 A58 58 0 0 1 157.1 141.9 L175.3 169.7 L161.2 183.8 L133.4 165.6 A58 58 0 0 1 117 172.4 L110 205 H90 L83 172.4 A58 58 0 0 1 66.6 165.6 L38.8 183.8 L24.7 169.7 L42.9 141.9 A58 58 0 0 1 36.1 125.5 L3.5 118.5 V98.5 L36.1 91.5 A58 58 0 0 1 42.9 75.1 L24.7 47.3 L38.8 33.2 L66.6 51.4 A58 58 0 0 1 83 44.6 Z M100 135 A26.5 26.5 0 1 0 100 82 A26.5 26.5 0 1 0 100 135 Z" transform="translate(0 -8.5)"/>
              </g>
            </svg>
          </div>`;

        fhSliderTrack.innerHTML = fhModels
          .map(
            (m, sIdx) => `
            <div class="showcase showcase-slide" id="fhSlide-${sIdx}" data-index="${sIdx}" data-model="${esc(m.id)}">
              <div class="stage-card glass">
                <div class="stage-view stage-view--photo" data-tilt>
                  <img src="assets/logo/protex-logo.png" alt="PROTEX GROUP" class="plant-corner-logo" width="130" height="34" loading="lazy" decoding="async">
                  <img ${sIdx === 0 ? 'id="fhImage"' : ''} src="${esc(m.image)}" alt="${esc(m.imageAlt || m.name)}" width="2048" height="1536" loading="${sIdx === 0 ? 'eager' : 'lazy'}" decoding="async">
                </div>
              </div>
              <article class="plant-panel plant-panel--industrial glass" aria-live="polite">
                ${GEARS_SVG}
                <div class="plant-panel__head">
                  <div class="plant-panel__brand-bar">
                    <img src="assets/logo/protex-logo.png" alt="PROTEX GROUP" class="plant-panel__logo" width="92" height="33" loading="lazy" decoding="async">
                    <span class="plant-panel__series">${esc(m.series || 'INDUSTRIAL BATCH MIX SERIES')}</span>
                  </div>
                  <h3>${esc(m.name)}</h3>
                  <p class="plant-panel__desc">${esc(m.description || '')}</p>
                </div>
                <div class="spec-sheet" aria-label="ข้อมูลสเปกทางวิศวกรรม">
                  <div class="spec-sheet__hero">
                    <span class="spec-sheet__eyebrow">TOTAL CAPACITY</span>
                    <div class="spec-sheet__primary">
                      <span class="spec-sheet__num">${esc(dashRange(m.capacity))}</span>
                      <span class="spec-sheet__unit">${esc(m.capacityUnit || 'T/H')}</span>
                    </div>
                  </div>
                  <dl class="spec-sheet__list">
                    ${specRowsHTML((m.specs || []).filter((sp) => !isTotalCapacitySpec(sp)), iconForSpec)}
                  </dl>
                </div>
                <div class="plant-panel__actions">
                  <a href="design-plant.html?model=${encodeURIComponent(m.id)}" class="btn btn--red">
                    <span>ออกแบบรุ่นนี้</span>
                    <svg class="btn__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
                  </a>
                </div>
              </article>
            </div>`
          )
          .join('');

        if (fhSliderDots) {
          fhSliderDots.innerHTML = fhModels
            .map(
              (m, dIdx) =>
                `<button type="button" class="slider-dot${dIdx === 0 ? ' is-active' : ''}" data-index="${dIdx}" aria-label="${esc(m.name)}"></button>`
            )
            .join('');
        }
      }

      const updateFhProcess = (m) => {
        if (!m || !m.process || !fhProcess) return;

        // Radiant red light pulse across connecting line (Zero Reflow rAF restart)
        if (fhProcessPulseLine) {
          fhProcessPulseLine.classList.remove('is-pulsing');
          requestAnimationFrame(() => {
            fhProcessPulseLine.classList.add('is-pulsing');
          });
        }

        const items = fhProcess.querySelectorAll('li');
        items.forEach((li) => {
          const content = li.querySelector('.step-content');
          if (content) content.classList.add('is-fading-out');
        });

        setTimeout(() => {
          items.forEach((li, idx) => {
            const stepData = m.process[idx];
            if (!stepData) return;
            const content = li.querySelector('.step-content');
            if (!content) return;
            const strong = content.querySelector('strong');
            const span = content.querySelector('span');
            if (strong) strong.textContent = stepData.step;
            if (span) span.textContent = stepData.th;

            content.classList.remove('is-fading-out');
            content.classList.add('is-fading-in');
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                content.classList.remove('is-fading-in');
              });
            });
          });
        }, 360);
      };

      let slidingTimer = null;
      const markSliding = () => {
        const sliderWrap = document.getElementById('fhSliderWrap');
        if (fhSliderTrack) fhSliderTrack.classList.add('is-sliding');
        if (sliderWrap) sliderWrap.classList.add('is-sliding');
        clearTimeout(slidingTimer);
        slidingTimer = setTimeout(() => {
          if (fhSliderTrack) fhSliderTrack.classList.remove('is-sliding');
          if (sliderWrap) sliderWrap.classList.remove('is-sliding');
        }, 520);
      };

      const goToFhSlide = (index, animated = true) => {
        if (index < 0) index = fhModels.length - 1;
        if (index >= fhModels.length) index = 0;

        const previousIndex = fhCurrentIndex;
        fhCurrentIndex = index;
        currentFh = fhModels[index] || currentFh;

        if (fhSliderTrack) {
          if (animated) {
            markSliding();
            fhSliderTrack.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
          } else {
            fhSliderTrack.style.transition = 'none';
          }
          fhSliderTrack.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
        }

        if (fhPrevBtn) {
          fhPrevBtn.disabled = false;
          fhPrevBtn.classList.remove('is-disabled');
        }
        if (fhNextBtn) {
          fhNextBtn.disabled = false;
          fhNextBtn.classList.remove('is-disabled');
        }

        // Update dots
        if (fhSliderDots) {
          fhSliderDots.querySelectorAll('.slider-dot').forEach((dot, dotIdx) => {
            const isActive = dotIdx === index;
            dot.classList.toggle('is-active', isActive);
            dot.setAttribute('aria-selected', String(isActive));
          });
        }

        // Update rail tabs
        if (fhRail) {
          fhRail.querySelectorAll('.model-tab').forEach((btn) => {
            btn.setAttribute('aria-selected', String(btn.dataset.id === currentFh.id));
          });
        }

        // Only morph timeline if slide actually changed or upon initial call
        if (previousIndex !== index || animated === false) {
          updateFhProcess(currentFh);
        }
      };

      // Prev & Next buttons (Click & Keyboard)
      fhPrevBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToFhSlide(fhCurrentIndex - 1);
      });
      fhNextBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        goToFhSlide(fhCurrentIndex + 1);
      });

      // Dots clicks
      fhSliderDots?.addEventListener('click', (e) => {
        const dot = e.target.closest('.slider-dot');
        if (!dot) return;
        const idx = parseInt(dot.dataset.index, 10);
        if (!isNaN(idx)) goToFhSlide(idx);
      });

      // Model Rail tabs initialization & clicks
      if (fhRail && fhModels.length) {
        fhRail.innerHTML = fhModels
          .map(
            (m) => `
            <button type="button" class="model-tab glass glass-interactive" role="tab" data-id="${esc(m.id)}" aria-selected="${m.id === currentFh.id}">
              <span class="model-tab__thumb"><img src="${esc(m.image)}" alt="${esc(m.name)}" loading="lazy"></span>
              <span class="model-tab__body">
                <span class="model-tab__top">
                  <span class="model-tab__name">${esc(m.name)}</span>
                  <img src="assets/logo/protex-logo.png" alt="PROTEX GROUP" class="model-tab__brand-logo" width="70" height="18" loading="lazy" decoding="async">
                </span>
                <span class="model-tab__meta">${esc(m.capacity)} ${esc(m.capacityUnit || 'T/H')} · ${esc(m.tagline || '')}</span>
              </span>
            </button>`
          )
          .join('');
        fhRail.addEventListener('click', (e) => {
          const btn = e.target.closest('.model-tab');
          if (!btn) return;
          const foundIdx = fhModels.findIndex((x) => x.id === btn.dataset.id);
          if (foundIdx !== -1) goToFhSlide(foundIdx);
        });
      }

      // Touch & Mouse Drag Physics (Apple-like feel, 60fps/120fps GPU rAF)
      if (fhSliderViewport && fhSliderTrack) {
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        let startTranslate = 0;
        let cachedSlideWidth = fhSliderViewport.offsetWidth || 1200;
        let dragRafId = null;

        const updateCachedWidth = () => {
          if (fhSliderViewport) {
            cachedSlideWidth = fhSliderViewport.offsetWidth || cachedSlideWidth;
          }
        };
        window.addEventListener('resize', updateCachedWidth, { passive: true });
        if (window.ResizeObserver) {
          new ResizeObserver(updateCachedWidth).observe(fhSliderViewport);
        }

        const getTouchX = (e) => (e.touches && e.touches.length ? e.touches[0].clientX : e.clientX);

        const onDragStart = (e) => {
          if (e.target.closest('button, a, input, select, .slider-btn')) return;
          isDragging = true;
          startX = getTouchX(e);
          currentX = startX;
          startTranslate = -fhCurrentIndex * cachedSlideWidth;
          fhSliderTrack.classList.add('is-dragging');
        };

        const onDragMove = (e) => {
          if (!isDragging) return;
          currentX = getTouchX(e);
          if (!dragRafId) {
            dragRafId = requestAnimationFrame(() => {
              dragRafId = null;
              if (!isDragging) return;
              const deltaX = currentX - startX;
              let effectiveDelta = deltaX;
              if ((fhCurrentIndex === 0 && deltaX > 0) || (fhCurrentIndex === fhModels.length - 1 && deltaX < 0)) {
                effectiveDelta = deltaX * 0.32;
              }
              fhSliderTrack.style.transform = `translate3d(${startTranslate + effectiveDelta}px, 0, 0)`;
            });
          }
        };

        const onDragEnd = () => {
          if (!isDragging) return;
          isDragging = false;
          if (dragRafId) {
            cancelAnimationFrame(dragRafId);
            dragRafId = null;
          }
          fhSliderTrack.classList.remove('is-dragging');
          const deltaX = currentX - startX;
          const threshold = Math.min(cachedSlideWidth * 0.16, 120);
          if (deltaX < -threshold) {
            goToFhSlide(fhCurrentIndex + 1);
          } else if (deltaX > threshold) {
            goToFhSlide(fhCurrentIndex - 1);
          } else {
            goToFhSlide(fhCurrentIndex);
          }
        };

        fhSliderViewport.addEventListener('mousedown', onDragStart, { passive: true });
        window.addEventListener('mousemove', onDragMove, { passive: true });
        window.addEventListener('mouseup', onDragEnd, { passive: true });

        fhSliderViewport.addEventListener('touchstart', onDragStart, { passive: true });
        fhSliderViewport.addEventListener('touchmove', onDragMove, { passive: true });
        fhSliderViewport.addEventListener('touchend', onDragEnd, { passive: true });
        fhSliderViewport.addEventListener('touchcancel', onDragEnd, { passive: true });
      }

      document.getElementById('fhZoomBtn')?.addEventListener('click', () => openPlantLightbox(currentFh));

      // Initial slide position
      goToFhSlide(0, false);

      /* Section 2 — Hot Re In Plant */
      const reModels = (plants.models || []).filter((m) => m.category === 'hot-re');
      let currentRe = reModels[0];
      const reList = document.getElementById('reModelList');

      const RE_SPEC_ICONS = {
        capacity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14 16 10"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/><circle cx="12" cy="14" r="1.5"/></svg>`,
        fuel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c-4 4-6 7.5-6 11a6 6 0 0 0 12 0c0-3.5-2-7-6-11Z"/><path d="M12 18a3 3 0 0 0 3-3c0-1.5-1-3-3-4.5-2 1.5-3 3-3 4.5a3 3 0 0 0 3 3Z"/></svg>`,
        power: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>`,
        hopper: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m2 5 4 14h12l4-14Z"/><path d="M6 10h12"/><path d="M9 19v3h6v-3"/></svg>`,
        drum: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="9" ry="3"/><path d="M3 6v12c0 1.66 4 3 9 3s9-1.34 9-3V6"/></svg>`,
        burner: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3Z"/></svg>`,
        silo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V7a6 6 0 0 1 12 0v15"/><path d="M4 22h16"/><line x1="6" y1="12" x2="18" y2="12"/></svg>`,
        default: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
      };

      const setReModel = (m) => {
        if (!m) return;
        currentRe = m;
        const img = document.getElementById('reImage');
        if (img) {
          img.src = m.image;
          img.alt = m.imageAlt || m.name;
        }
        const stageEl = document.getElementById('reStage');
        if (stageEl) {
          const isPhoto = m.image && !m.image.endsWith('.svg');
          stageEl.classList.toggle('stage-view--photo', isPhoto);
        }
        const reBadge = document.getElementById('reBadge');
        if (reBadge) reBadge.textContent = m.name;
        const reName = document.getElementById('reName');
        if (reName) reName.textContent = m.name;
        const reDesc = document.getElementById('reDesc');
        if (reDesc) reDesc.textContent = m.description;
        const reSpecs = document.getElementById('reSpecs');
        if (reSpecs) {
          const reCapNum = document.getElementById('reCapNum');
          const reCapUnit = document.getElementById('reCapUnit');
          if (reCapNum) reCapNum.textContent = dashRange(m.capacity || '');
          if (reCapUnit) reCapUnit.textContent = m.capacityUnit || 't/h';
          reSpecs.className = 'spec-sheet__list';
          reSpecs.innerHTML = specRowsHTML(
            (m.specs || []).filter((s) => !isTotalCapacitySpec(s)),
            (s) => RE_SPEC_ICONS[s.icon] || RE_SPEC_ICONS.default
          );
        }
        const reConfigLink = document.getElementById('reConfigLink');
        if (reConfigLink) reConfigLink.href = `design-plant.html?model=${encodeURIComponent(m.id)}`;
        if (reList) {
          reList.querySelectorAll('.re-model').forEach((btn) => {
            btn.setAttribute('aria-selected', String(btn.dataset.id === m.id));
          });
        }
      };

      if (reList && reModels.length) {
        reList.innerHTML = reModels
          .map((m) => {
            const capText = m.capacityUnit ? `${m.capacity} ${m.capacityUnit}` : `${m.capacity} ตัน/ชม.`;
            return `
            <button type="button" class="re-model" role="tab" data-id="${esc(m.id)}" aria-selected="${m.id === currentRe.id}">
              <div>
                <strong>${esc(m.name)} (${esc(capText)})</strong>
                <span>${esc(m.tagline)} · เริ่มต้น ${formatTHB(m.basePrice)}</span>
              </div>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
            </button>`;
          })
          .join('');
        reList.addEventListener('click', (e) => {
          const btn = e.target.closest('.re-model');
          if (!btn) return;
          const found = reModels.find((x) => x.id === btn.dataset.id);
          if (found) setReModel(found);
        });
      }
      setReModel(currentRe);

      document.getElementById('reZoomBtn')?.addEventListener('click', () => openPlantLightbox(currentRe));

      const reGallery = document.getElementById('reGallery');
      const galleryItems = plants.categories?.['hot-re']?.gallery || [];
      if (reGallery && galleryItems.length) {
        reGallery.innerHTML = galleryItems
          .map(
            (g, i) => `
            <button type="button" class="gallery-tile glass glass-interactive" data-gidx="${i}">
              <div class="gallery-tile__crop">
                <!-- REPLACE WITH YOUR 4K HOT RE DETAIL IMAGE IN plants.json -->
                <img src="${esc(g.image)}" alt="${esc(g.caption)}" style="--z:${g.zoom || 1};transform:scale(${g.zoom || 1});transform-origin:${g.focusX || 50}% ${g.focusY || 50}%" loading="lazy">
                <span class="chip glass gallery-tile__cap">${esc(g.caption)}</span>
              </div>
            </button>`
          )
          .join('');
        reGallery.addEventListener('click', (e) => {
          const tile = e.target.closest('.gallery-tile');
          if (!tile) return;
          const g = galleryItems[Number(tile.dataset.gidx)];
          if (g) openPlantLightbox(currentRe, g);
        });
      }

      /* Section 3 — Promotions Showcase */
      renderPromotionsGrid(document.getElementById('homePromoGrid'), promos.banners || []);
    } catch (err) {
      console.error('Home data load error:', err);
    }
  }

  /* =========================================================================
     7. PROMOTIONS PAGE (Editorial Campaigns + Video Modal + Social Hub)
     ========================================================================= */
  async function initPromotionsPage() {
    const campaignGrid = document.getElementById('campaignGrid');
    const videoGrid = document.getElementById('videoGrid');
    if (campaignGrid) {
      campaignGrid.innerHTML = `<article class="feature-card glass" style="padding:36px;text-align:center;"><h3>รอให้ข้อมูล</h3><p class="muted">รอให้ข้อมูล</p></article>`;
    }
    if (videoGrid) {
      videoGrid.innerHTML = `<article class="glass" style="padding:36px;text-align:center;border-radius:24px;"><h3>รอให้ข้อมูล</h3><p class="muted">รอให้ข้อมูล</p></article>`;
    }
    return;
    try {
      const apiBase = typeof getApiBase === 'function' ? getApiBase() : '';
      let data = null;

      // 1. Network-First: Always fetch authoritative promotions data from server/API first
      try {
        const res = await fetch(`${apiBase}/api/promotions?_t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const fetched = await res.json();
          if (fetched && typeof fetched === 'object' && Array.isArray(fetched.banners) && fetched.banners.length) {
            data = fetched;
          }
        }
      } catch (e) { }

      if (!data) {
        try {
          const localRes = await fetch(`../backend/data/promotions.json?_t=${Date.now()}`, { cache: 'no-store' });
          if (localRes.ok) data = await localRes.json();
        } catch (e2) { }
        if (!data || !data.banners || !data.banners.length) {
          try {
            const staticRes = await fetch(`data/promotions.json?_t=${Date.now()}`, { cache: 'no-store' });
            if (staticRes.ok) data = await staticRes.json();
          } catch (e3) { }
        }
      }

      // Sync fresh server data to localStorage so every machine stays 100% identical
      if (data && Array.isArray(data.banners) && data.banners.length) {
        try { localStorage.setItem(STORAGE_KEY_PREFIX + 'promotions', JSON.stringify(data)); } catch (e) { }
      } else {
        data = getStoredCollection('promotions') || { banners: [], campaigns: [] };
      }

      /* Render 5-Card Bento Promotions Grid on promotions.html if mount exists */
      const pagePromoBento = document.getElementById('pagePromoBentoGrid');
      if (pagePromoBento && Array.isArray(data.banners)) {
        renderPromotionsGrid(pagePromoBento, data.banners);
      }

      /* Section 1 — Campaigns, Content & Marketing */
      const editorial = document.getElementById('editorialGrid');
      if (editorial && data.campaigns) {
        const featured = data.campaigns.find((c) => c.featured) || data.campaigns[0];
        const articles = data.campaigns.filter((c) => c !== featured && c.type !== 'deal');
        const deals = data.campaigns.filter((c) => c.type === 'deal');

        let html = '';
        if (featured) {
          const heroImg = featured.image || 'assets/images/protex-engineer-team-hero.jpg';
          html += `
          <article class="feature-card glass">
            <div class="feature-card__art">
              <div class="feature-card__media">
                <img class="feature-card__img" src="${esc(heroImg)}" alt="${esc(featured.title)}" width="1024" height="691" decoding="async">
              </div>
              <div class="feature-card__content glass glass--strong">
                <div class="feature-card__meta">
                  <span class="chip chip--red">${esc(featured.tag || 'แคมเปญหลัก')}</span>
                  <span>${esc(featured.date || '')}</span>
                  <span>อ่าน ${esc(featured.readTime || '4 นาที')}</span>
                </div>
                <h3>${esc(featured.title)}</h3>
                <p>${esc(featured.excerpt)}</p>
                <div>
                  <a href="${esc(featured.link || 'design-plant.html')}" class="btn btn--red">
                    <span>ดูรายละเอียดและจำลองสเปก</span>
                    <svg class="btn__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
                  </a>
                </div>
              </div>
            </div>
          </article>`;
        }

        editorial.innerHTML = html;
      }

      /* Section 2 — Video Grid & Lightbox Player */
      const videoGrid = document.getElementById('videoGrid');
      const videoModal = document.getElementById('videoModal');
      const videoFrame = document.getElementById('videoFrame');
      const videoTitle = document.getElementById('videoModalTitle');
      const videos = data.videos || [];

      const PLATFORM_LABELS = { youtube: 'YouTube', tiktok: 'TikTok', reels: 'Reels', mp4: '4K MP4' };

      if (videoGrid) {
        videoGrid.innerHTML = videos
          .map((v, i) => {
            const art = i % 2 === 0 ? 'assets/images/renders/plant-fully-hot.svg' : 'assets/images/renders/plant-hot-re.svg';
            return `
            <button type="button" class="video-card glass glass-interactive" data-vid="${esc(v.id)}" data-platform="${esc(v.platform)}">
              <div class="video-card__thumb ph ph--${esc(v.tone || 'crimson')}">
                ${v.thumbnail ? `<img class="cover" src="${esc(v.thumbnail)}" alt="${esc(v.title)}" loading="lazy">` : `<img class="tile__plant" src="${art}" alt="" loading="lazy">`}
                <span class="chip glass video-card__platform">${esc(PLATFORM_LABELS[v.platform] || v.platform)}</span>
                <span class="play-btn" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5.5v13l11-6.5-11-6.5Z"/></svg>
                </span>
                <span class="chip glass video-card__duration">${esc(v.duration || '1:00')}</span>
              </div>
              <div class="video-card__body">
                <h3>${esc(v.title)}</h3>
              </div>
            </button>`;
          })
          .join('');

        videoGrid.addEventListener('click', (e) => {
          const card = e.target.closest('.video-card');
          if (!card || !videoModal || !videoFrame) return;
          const v = videos.find((x) => x.id === card.dataset.vid);
          if (!v) return;

          const vertical = v.platform === 'tiktok' || v.platform === 'reels';
          videoFrame.classList.toggle('video-frame--vertical', vertical);
          videoTitle.textContent = v.title;

          if (v.platform === 'youtube' && v.embedId) {
            videoFrame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.embedId)}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${esc(v.title)}"></iframe>`;
          } else if (v.platform === 'tiktok' && v.embedId) {
            videoFrame.innerHTML = `<iframe src="https://www.tiktok.com/embed/v2/${encodeURIComponent(v.embedId)}" allowfullscreen title="${esc(v.title)}"></iframe>`;
          } else if (v.platform === 'mp4' && v.url) {
            videoFrame.innerHTML = `
              <video controls autoplay playsinline poster="assets/images/renders/plant-hot-re.svg">
                <source src="${esc(v.url)}" type="video/mp4">
              </video>`;
            const vidEl = videoFrame.querySelector('video');
            vidEl.addEventListener(
              'error',
              () => {
                videoFrame.innerHTML = `
                  <div class="video-missing ph ph--deep">
                    <div>
                      <span class="chip chip--red">${esc(PLATFORM_LABELS[v.platform] || v.platform)}</span>
                      <h3>${esc(v.title)}</h3>
                      <p>ขออภัย วิดีโอนี้อยู่ในระหว่างการปรับปรุงระบบ กรุณาติดต่อฝ่ายบริการเพื่อรับชมข้อมูลเพิ่มเติม</p>
                    </div>
                  </div>`;
              },
              { once: true }
            );
          } else {
            videoFrame.innerHTML = `
              <div class="video-missing ph ph--deep">
                <div>
                  <span class="chip chip--red">${esc(PLATFORM_LABELS[v.platform] || v.platform)} · ${esc(v.duration || '')}</span>
                  <h3>${esc(v.title)}</h3>
                  <p>ขออภัย วิดีโอนี้อยู่ในระหว่างการปรับปรุงระบบ กรุณาติดต่อฝ่ายบริการเพื่อรับชมข้อมูลเพิ่มเติม</p>
                </div>
              </div>`;
          }

          openModal(videoModal, card);
        });

        const filterBar = document.getElementById('videoFilters');
        if (filterBar) {
          filterBar.addEventListener('click', (e) => {
            const chip = e.target.closest('[data-vfilter]');
            if (!chip) return;
            const f = chip.dataset.vfilter;
            filterBar.querySelectorAll('[data-vfilter]').forEach((b) => {
              b.setAttribute('aria-pressed', String(b === chip));
            });
            videoGrid.querySelectorAll('.video-card').forEach((card) => {
              card.classList.toggle('is-hidden', f !== 'all' && card.dataset.platform !== f);
            });
          });
        }
      }

      /* Section 3 — Social Media Hub */
      const socialGrid = document.getElementById('socialGrid');
      if (socialGrid && data.social && data.social.length) {
        const BADGE_TEXTS = {
          facebook: 'OFFICIAL',
          line: 'VERIFIED',
          tiktok: 'CREATOR',
          instagram: 'GALLERY'
        };
        socialGrid.innerHTML = data.social.map((s) => `
          <a class="social-btn social-btn--${esc(s.platform)} glass" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)} ${esc(s.handle)}">
            <span class="social-btn__glow" aria-hidden="true"></span>
            <img src="${esc(s.icon)}" alt="" class="social-btn__watermark" aria-hidden="true" loading="lazy">
            <div class="social-btn__top">
              <div class="social-btn__icon-box">
                <img src="${esc(s.icon)}" alt="${esc(s.label)}" class="social-btn__icon-img" width="56" height="56" loading="eager">
              </div>
              <div class="social-btn__badge">
                <span class="social-btn__status-dot" aria-hidden="true"></span>
                <span>${esc(BADGE_TEXTS[s.platform] || 'OFFICIAL')}</span>
              </div>
            </div>
            <div class="social-btn__meta">
              <h3 class="social-btn__label">${esc(s.label)}</h3>
              <div class="social-btn__handle">${esc(s.handle)}</div>
            </div>
            <div class="social-btn__pill">
              <span class="social-btn__pill-text">${esc(s.action || 'เชื่อมต่อ')}</span>
              <span class="social-btn__pill-arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12h14m-6-6 6 6-6 6"/>
                </svg>
              </span>
            </div>
          </a>
        `).join('');
      }
    } catch (err) {
      console.error('Promotions load error:', err);
    }
  }

  /* =========================================================================
     8. CONTACT, AFTER-SALES & SERVICE PLANTS (Interactive Maps & Directory)
     ========================================================================= */
  async function loadLocationsData() {
    const apiBase = typeof getApiBase === 'function' ? getApiBase() : '';
    let locs = null;

    try {
      const res = await fetch(`${apiBase}/api/locations?_t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) locs = await res.json();
    } catch (e) { }

    if (!locs) {
      try {
        const localRes = await fetch(`../backend/data/locations.json?_t=${Date.now()}`, { cache: 'no-store' });
        if (localRes.ok) locs = await localRes.json();
      } catch (err) { }
      if (!locs) {
        try {
          const staticRes = await fetch(`data/locations.json?_t=${Date.now()}`, { cache: 'no-store' });
          if (staticRes.ok) locs = await staticRes.json();
        } catch (err2) { }
      }
    }

    if (locs && locs.installations) {
      try { localStorage.setItem(STORAGE_KEY_PREFIX + 'locations', JSON.stringify(locs)); } catch (e) { }
      return locs;
    }

    // 2. Offline fallback
    const stored = getStoredCollection('locations');
    if (stored && stored.installations) return stored;

    return { headquarters: {}, regions: [], serviceCenters: [], servicePlants: [], installations: [] };
  }

  function createInteractiveMap(containerId, items, opts = {}) {
    const container = document.getElementById(containerId);
    if (!container || !items || !items.length) return null;

    const onSelect = opts.onSelect || (() => { });
    const initialZoom = opts.initialZoom || 6;
    const center = opts.center || [13.75, 100.85];

    if (window.L) {
      const map = window.L.map(container, {
        center,
        zoom: initialZoom,
        scrollWheelZoom: false,
      });

      window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      }).addTo(map);

      const markers = new Map();

      const buildPinIcon = (active) =>
        window.L.divIcon({
          className: 'ptx-pin-icon',
          html: `<div class="ptx-pin ${active ? 'is-active' : ''}"><span class="ptx-pin__pulse"></span><span class="ptx-pin__core"></span></div>`,
          iconSize: [38, 38],
          iconAnchor: [19, 34],
          popupAnchor: [0, -32],
        });

      const buildPopupHtml = (item) => {
        const sub = item.model
          ? `<div class="ptx-popup__meta"><span>${esc(item.model)}</span><span>·</span><span>${esc(item.capacity || item.province)}</span></div>`
          : item.responseTime
            ? `<div class="ptx-popup__meta"><span>ตอบสนอง ${esc(item.responseTime)}</span><span>·</span><span>ฉุกเฉิน ${esc(item.emergencyPhone || item.phone)}</span></div>`
            : '';
        const telClean = item.phone ? String(item.phone).replace(/[^0-9+]/g, '') : '';
        const phoneBtn = item.phone ? `<a class="ptx-popup__btn-ghost" href="tel:${esc(telClean)}">โทร ${esc(item.phone)}</a>` : '';
        const tag = item.isInstallation ? 'ผลงานติดตั้งจริง' : (item.code || item.province || 'PROTEX GROUP');
        return `
          <div class="ptx-popup">
            <span class="ptx-popup__tag">${esc(tag)}</span>
            <h4>${esc(item.company || item.name)}</h4>
            ${sub}
            <p>${esc(item.address || item.province)}</p>
            <div class="ptx-popup__actions">
              <a class="ptx-popup__btn-red" href="${esc(item.googleMapsUrl)}" target="_blank" rel="noopener noreferrer">เปิดใน Google Maps ↗</a>
              ${phoneBtn}
            </div>
          </div>`;
      };

      items.forEach((item, idx) => {
        const marker = window.L.marker([item.lat, item.lng], {
          icon: buildPinIcon(idx === 0),
        }).addTo(map);
        marker.bindPopup(buildPopupHtml(item), { maxWidth: 300 });
        marker.on('click', () => {
          focusItem(item.id, false);
          onSelect(item);
        });
        markers.set(item.id, { marker, item });
      });

      const focusItem = (id, fly = true) => {
        const entry = markers.get(id);
        if (!entry) return;
        markers.forEach((v, k) => {
          v.marker.setIcon(buildPinIcon(k === id));
        });
        if (fly) {
          map.flyTo([entry.item.lat, entry.item.lng], opts.focusZoom || 11, {
            duration: 0.85,
          });
        }
        entry.marker.openPopup();
      };

      const fitAll = () => {
        const bounds = window.L.latLngBounds(items.map((x) => [x.lat, x.lng]));
        if (bounds.isValid()) map.fitBounds(bounds.pad(0.22));
      };

      setTimeout(() => map.invalidateSize(), 180);
      return { focusItem, fitAll };
    }

    // Fallback interactive vector map if Leaflet CDN is offline
    container.innerHTML = `
      <div class="ptx-vector-map">
        <div class="ptx-vector-map__grid"></div>
        ${items
        .map((item, idx) => {
          const x = Math.min(88, Math.max(12, ((item.lng - 97.5) / 8.0) * 76 + 12));
          const y = Math.min(88, Math.max(14, ((20.5 - item.lat) / 14.5) * 74 + 14));
          return `
              <button type="button" class="ptx-vector-map__pin" data-pin-id="${esc(item.id)}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">
                <span class="ptx-vector-map__label">${esc(item.province || item.name)}</span>
                <span class="ptx-pin ${idx === 0 ? 'is-active' : ''}"><span class="ptx-pin__pulse"></span><span class="ptx-pin__core"></span></span>
              </button>`;
        })
        .join('')}
      </div>`;

    const focusItem = (id) => {
      container.querySelectorAll('.ptx-vector-map__pin').forEach((btn) => {
        const pin = btn.querySelector('.ptx-pin');
        if (pin) pin.classList.toggle('is-active', btn.dataset.pinId === id);
      });
    };

    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.ptx-vector-map__pin');
      if (!btn) return;
      const found = items.find((x) => x.id === btn.dataset.pinId);
      if (found) {
        focusItem(found.id);
        onSelect(found);
      }
    });

    return { focusItem, fitAll: () => { } };
  }

  function initCopyButtons() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const text = btn.getAttribute('data-copy') || '';
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(`คัดลอก “${text}” เรียบร้อยแล้ว`);
        });
      } else {
        showToast(`ข้อมูล: ${text}`);
      }
    });
  }

  async function initContactPage() {
    initCopyButtons();
    const data = await loadLocationsData();
    const hq = data.headquarters || {};
    const allPoints = [hq, ...(data.serviceCenters || []).filter((c) => c.id !== 'sc-samutprakan')];

    const updateCard = (loc) => {
      const tagEl = document.getElementById('contactMapCardTag');
      const titleEl = document.getElementById('contactMapCardTitle');
      const addrEl = document.getElementById('contactMapCardAddress');
      const navEl = document.getElementById('contactMapCardNav');
      const telEl = document.getElementById('contactMapCardTel');
      if (tagEl) tagEl.textContent = loc.code || loc.province || 'HEADQUARTERS';
      if (titleEl) titleEl.textContent = loc.name;
      if (addrEl) addrEl.textContent = loc.address;
      if (navEl) navEl.href = loc.googleMapsUrl;
      if (telEl) {
        const clean = String(loc.phone || '085-392-4448').replace(/[^0-9+]/g, '');
        telEl.href = `tel:${clean}`;
        telEl.textContent = `โทร ${loc.phone || '085-392-4448'}`;
      }
    };

    const mapCtrl = createInteractiveMap('contactMapCanvas', allPoints, {
      center: [hq.lat, hq.lng],
      initialZoom: 13,
      focusZoom: 15,
      onSelect: updateCard,
    });

    const form = document.getElementById('inquiryForm');
    initLiquidGlassDropdown();

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        form.querySelectorAll('.field__error').forEach((el) => {
          el.textContent = '';
        });
        const fd = new FormData(form);
        const payload = Object.fromEntries(fd.entries());
        try {
          const res = await fetch('/api/inquiry', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const out = await res.json();
          if (!res.ok) {
            if (out.errors) {
              Object.entries(out.errors).forEach(([k, msg]) => {
                const errEl = form.querySelector(`[data-err="${k}"]`);
                if (errEl) errEl.textContent = msg;
              });
            }
            return;
          }
          form.reset();
          showToast(`ส่งข้อความสำเร็จ (${out.ref}) · ทีมวิศวกรจะติดต่อกลับโดยเร็วที่สุด`);
        } catch (err) {
          form.reset();
          showToast('ส่งข้อความสอบถามเรียบร้อยแล้ว · ทีมวิศวกรจะติดต่อกลับโดยเร็วที่สุด');
        }
      });
    }

    initCareersSection();
  }

  async function initCareersSection() {
    const container = document.getElementById('careersContainer');
    if (!container) return;

    let activeJobs = [];
    let selectedJobId = '';
    let portfolioDataUrl = '';
    let portfolioFilename = '';

    const loadActiveJobs = async () => {
      try {
        const res = await fetch(`/api/jobs?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data?.items) ? data.items : [];
          return list.filter((j) => (j.status || 'active') === 'active');
        }
      } catch (e) { }
      try {
        const res = await fetch(`data/jobs.json?t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data?.items) ? data.items : [];
          return list.filter((j) => (j.status || 'active') === 'active');
        }
      } catch (e) { }
      return [];
    };

    const compressImageToDataUrl = (file) =>
      new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
          reject(new Error('กรุณาเลือกไฟล์รูปภาพเท่านั้น (.png, .jpg, .webp)'));
          return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
        reader.onload = () => {
          const rawUrl = String(reader.result || '');
          // If small enough (< 1.5MB), keep original crisp quality
          if (file.size <= 1.5 * 1024 * 1024) {
            resolve(rawUrl);
            return;
          }
          const img = new Image();
          img.onload = () => {
            const maxDim = 1600;
            let w = img.naturalWidth || img.width;
            let h = img.naturalHeight || img.height;
            if (w > maxDim || h > maxDim) {
              const scale = Math.min(maxDim / w, maxDim / h);
              w = Math.round(w * scale);
              h = Math.round(h * scale);
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(rawUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', 0.86));
          };
          img.onerror = () => resolve(rawUrl);
          img.src = rawUrl;
        };
        reader.readAsDataURL(file);
      });

    const renderEmptyState = () => {
      container.innerHTML = `
        <div class="careers-empty glass">
          <h3 class="careers-empty__title">ตอนนี้ทางบริษัทยังไม่มีการรับสมัคร หากมีเราจะทำการแจ้งเตือนไปยังไลน์ @protex00</h3>
          <p class="careers-empty__sub">ติดตามประกาศรับสมัครงานและข่าวสารล่าสุดจาก PROTEX Group ได้ทาง LINE Official Account</p>
          <div class="careers-empty__actions">
            <a href="https://line.me/R/ti/p/@protex00" target="_blank" rel="noopener noreferrer" class="btn btn--red">
              <span>เพิ่มเพื่อน LINE @protex00</span>
              <svg class="btn__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </a>
            <button type="button" class="btn btn--glass" data-copy="@protex00">คัดลอกไอดี @protex00</button>
          </div>
        </div>`;
    };

    const renderActiveCareers = () => {
      if (!activeJobs.length) {
        renderEmptyState();
        return;
      }
      if (!selectedJobId || !activeJobs.some((j) => j.id === selectedJobId)) {
        selectedJobId = activeJobs[0].id;
      }
      const currentJob = activeJobs.find((j) => j.id === selectedJobId) || activeJobs[0];

      container.innerHTML = `
        ${activeJobs.length > 1
          ? `<div class="careers-tabs" role="tablist" aria-label="เลือกตำแหน่งงานที่เปิดรับสมัคร">
                 ${activeJobs
            .map(
              (j) => `
                   <button type="button" class="careers-tab ${j.id === currentJob.id ? 'is-active' : ''}" role="tab" aria-selected="${j.id === currentJob.id}" data-select-job="${esc(j.id)}">
                     <span>${esc(j.title)}</span>
                   </button>`
            )
            .join('')}
               </div>`
          : ''
        }

        <div class="careers-layout">
          <!-- Left Column: Job Poster & Details -->
          <article class="career-job-card glass">
            ${currentJob.image
          ? `<div class="career-job-card__media">
                     <img src="${esc(currentJob.image)}" alt="${esc(currentJob.title)}" loading="lazy" decoding="async">
                   </div>`
          : ''
        }
            <div class="career-job-card__body">
              <div class="career-job-card__meta">
                <span class="chip chip--red">เปิดรับสมัคร</span>
                ${currentJob.department ? `<span class="chip">${esc(currentJob.department)}</span>` : ''}
              </div>
              <h3 class="career-job-card__title">${esc(currentJob.title)}</h3>
              ${currentJob.description ? `<p class="career-job-card__desc">${esc(currentJob.description)}</p>` : ''}
            </div>
          </article>

          <!-- Right Column: Liquid Glass Application Form -->
          <article class="career-form-card glass">
            <div class="career-form-card__head">
              <h3 class="h2">กรอกใบสมัครงานออนไลน์</h3>
              <p class="muted">สมัครตำแหน่ง: <strong id="careerSelectedJobLabel">${esc(currentJob.title)}</strong></p>
            </div>

            <form class="career-form" id="careerApplyForm" novalidate>
              <input type="hidden" name="jobId" value="${esc(currentJob.id)}">
              <input type="hidden" name="jobTitle" value="${esc(currentJob.title)}">

              <div class="career-form__grid">
                <div class="field">
                  <label for="careerFullName">ชื่อ – นามสกุล *</label>
                  <input class="input" id="careerFullName" name="fullName" type="text" placeholder="เช่น นายสมชาย ใจดี" autocomplete="name" required>
                  <span class="field__error" data-career-err="fullName"></span>
                </div>
                <div class="field">
                  <label for="careerEmail">อีเมล (Gmail) *</label>
                  <input class="input" id="careerEmail" name="email" type="email" placeholder="yourname@gmail.com" autocomplete="email" required>
                  <span class="field__error" data-career-err="email"></span>
                </div>
                <div class="field">
                  <label for="careerPhone">เบอร์โทรศัพท์ *</label>
                  <input class="input" id="careerPhone" name="phone" type="tel" placeholder="08X-XXX-XXXX" autocomplete="tel" required>
                  <span class="field__error" data-career-err="phone"></span>
                </div>
                <div class="field">
                  <label for="careerAge">อายุ (ปี) *</label>
                  <input class="input" id="careerAge" name="age" type="number" min="15" max="80" inputmode="numeric" placeholder="เช่น 28" required>
                  <span class="field__error" data-career-err="age"></span>
                </div>
              </div>

              <div class="field">
                <label for="careerSalary">เงินเดือนที่ต้องการ (บาท) *</label>
                <input class="input" id="careerSalary" name="expectedSalary" type="text" placeholder="เช่น 25,000 บาท หรือ ตามตกลง" required>
                <span class="field__error" data-career-err="expectedSalary"></span>
              </div>

              <div class="field">
                <label for="careerPortfolioFile">แนบผลงานรูปภาพ / เรซูเม่ (PNG, JPG, WEBP)</label>
                <div class="career-upload-box" id="careerUploadBox">
                  <input type="file" id="careerPortfolioFile" accept="image/*" hidden>
                  <div class="career-upload-preview" id="careerPortfolioPreview" hidden>
                    <img id="careerPortfolioImg" src="" alt="ตัวอย่างภาพผลงานที่แนบ">
                    <button type="button" class="btn btn--sm btn--glass" id="careerClearPortfolioBtn">เปลี่ยน / ลบรูปภาพ</button>
                  </div>
                  <button type="button" class="career-upload-trigger" id="careerPickPortfolioBtn">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="3" width="18" height="18" rx="3" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <path d="m21 15-5-5L5 21" />
                    </svg>
                    <span id="careerPickLabel">แตะเพื่อเลือกรูปภาพผลงาน / เรซูเม่</span>
                  </button>
                </div>
                <span class="field__error" data-career-err="portfolioImage"></span>
              </div>

              <div class="career-form__foot">
                <button type="submit" class="btn btn--red" id="careerSubmitBtn" style="width:100%;justify-content:center;">
                  <span>ส่งใบสมัครงาน</span>
                  <svg class="btn__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
                </button>
              </div>
            </form>

            <div class="career-success" id="careerSuccessBox" hidden>
              <div class="career-success__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              </div>
              <h4>ส่งใบสมัครงานเรียบร้อยแล้ว!</h4>
              <p id="careerSuccessMsg">ฝ่ายบุคคล PROTEX GROUP ได้รับข้อมูลและไฟล์ผลงานของคุณแล้ว จะติดต่อกลับโดยเร็วที่สุด</p>
              <button type="button" class="btn btn--glass btn--sm" id="careerApplyAgainBtn">ส่งใบสมัครเพิ่มเติม</button>
            </div>
          </article>
        </div>`;

      // Tab selection
      container.querySelectorAll('[data-select-job]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedJobId = btn.getAttribute('data-select-job') || '';
          portfolioDataUrl = '';
          portfolioFilename = '';
          renderActiveCareers();
        });
      });

      // Portfolio image upload + preview
      const fileInput = container.querySelector('#careerPortfolioFile');
      const pickBtn = container.querySelector('#careerPickPortfolioBtn');
      const clearBtn = container.querySelector('#careerClearPortfolioBtn');
      const previewWrap = container.querySelector('#careerPortfolioPreview');
      const previewImg = container.querySelector('#careerPortfolioImg');
      const pickLabel = container.querySelector('#careerPickLabel');

      pickBtn?.addEventListener('click', () => fileInput?.click());
      clearBtn?.addEventListener('click', () => {
        portfolioDataUrl = '';
        portfolioFilename = '';
        if (fileInput) fileInput.value = '';
        if (previewWrap) previewWrap.hidden = true;
        if (previewImg) previewImg.src = '';
        if (pickLabel) pickLabel.textContent = 'แตะเพื่อเลือกรูปภาพผลงาน / เรซูเม่';
      });

      fileInput?.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        const errEl = container.querySelector('[data-career-err="portfolioImage"]');
        if (errEl) errEl.textContent = '';
        if (!file) return;
        try {
          portfolioDataUrl = await compressImageToDataUrl(file);
          portfolioFilename = file.name || 'portfolio.jpg';
          if (previewImg) previewImg.src = portfolioDataUrl;
          if (previewWrap) previewWrap.hidden = false;
          if (pickLabel) pickLabel.textContent = `เลือกแล้ว: ${portfolioFilename}`;
        } catch (err) {
          if (errEl) errEl.textContent = err.message || 'ไม่สามารถอ่านไฟล์รูปภาพได้';
        }
      });

      // Application Form Submission
      const applyForm = container.querySelector('#careerApplyForm');
      const successBox = container.querySelector('#careerSuccessBox');
      const successMsg = container.querySelector('#careerSuccessMsg');
      const submitBtn = container.querySelector('#careerSubmitBtn');

      applyForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        applyForm.querySelectorAll('[data-career-err]').forEach((el) => {
          el.textContent = '';
        });

        const fd = new FormData(applyForm);
        const payload = {
          jobId: String(fd.get('jobId') || currentJob.id),
          jobTitle: String(fd.get('jobTitle') || currentJob.title),
          fullName: String(fd.get('fullName') || '').trim(),
          email: String(fd.get('email') || '').trim(),
          phone: String(fd.get('phone') || '').trim(),
          age: String(fd.get('age') || '').trim(),
          expectedSalary: String(fd.get('expectedSalary') || '').trim(),
          portfolioImage: portfolioDataUrl,
          portfolioFilename: portfolioFilename || 'portfolio.jpg',
        };

        // Client-side validation
        const errs = {};
        if (payload.fullName.length < 2) errs.fullName = 'กรุณากรอกชื่อ-นามสกุล';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) errs.email = 'กรุณากรอกอีเมล (Gmail) ให้ถูกต้อง';
        if (!/^[0-9+\-\s]{9,15}$/.test(payload.phone)) errs.phone = 'กรุณากรอกเบอร์โทรศัพท์ 9–15 หลัก';
        const ageN = Number(payload.age);
        if (!Number.isFinite(ageN) || ageN < 15 || ageN > 80) errs.age = 'กรุณากรอกอายุให้ถูกต้อง (15–80 ปี)';
        if (!payload.expectedSalary) errs.expectedSalary = 'กรุณาระบุเงินเดือนที่ต้องการ';

        if (Object.keys(errs).length) {
          Object.entries(errs).forEach(([k, msg]) => {
            const errEl = applyForm.querySelector(`[data-career-err="${k}"]`);
            if (errEl) errEl.textContent = msg;
          });
          return;
        }

        if (submitBtn) submitBtn.disabled = true;
        try {
          const res = await fetch('/api/job-applications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          const out = await res.json();
          if (!res.ok || !out.ok) {
            if (out.errors) {
              Object.entries(out.errors).forEach(([k, msg]) => {
                const errEl = applyForm.querySelector(`[data-career-err="${k}"]`);
                if (errEl) errEl.textContent = msg;
              });
            } else {
              showToast(out.message || 'ส่งใบสมัครไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
            }
            if (submitBtn) submitBtn.disabled = false;
            return;
          }

          try { localStorage.setItem('ptx_cms_ping', String(Date.now())); } catch (err) { }
          applyForm.reset();
          portfolioDataUrl = '';
          portfolioFilename = '';
          if (previewWrap) previewWrap.hidden = true;
          if (previewImg) previewImg.src = '';
          if (pickLabel) pickLabel.textContent = 'แตะเพื่อเลือกรูปภาพผลงาน / เรซูเม่';
          applyForm.hidden = true;
          if (successMsg) {
            successMsg.textContent = `เลขที่ใบสมัคร ${out.id} · ฝ่ายบุคคล PROTEX GROUP ได้รับข้อมูลและผลงานของคุณเรียบร้อยแล้ว จะติดต่อกลับโดยเร็วที่สุด`;
          }
          if (successBox) successBox.hidden = false;
          showToast(`ส่งใบสมัครงานสำเร็จ (${out.id})`);
        } catch (err) {
          showToast('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง');
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });

      container.querySelector('#careerApplyAgainBtn')?.addEventListener('click', () => {
        if (successBox) successBox.hidden = true;
        if (applyForm) applyForm.hidden = false;
      });
    };

    const refresh = async () => {
      activeJobs = await loadActiveJobs();
      renderActiveCareers();
    };

    await refresh();

    // Instant cross-tab sync when Admin posts/edits/deletes jobs
    window.addEventListener('storage', (e) => {
      if (e.key === 'ptx_cms_ping') {
        refresh();
      }
    });
  }

  function initLiquidGlassDropdown() {
    const wrap = document.getElementById('inqTopicWrap');
    if (!wrap) return;

    const trigger = wrap.querySelector('.glass-select-trigger');
    const popover = wrap.querySelector('.glass-select-popover');
    const nativeSelect = wrap.querySelector('.glass-select-native');
    const valueDisplay = wrap.querySelector('.glass-select-value');
    const options = Array.from(wrap.querySelectorAll('.glass-select-option'));

    if (!trigger || !popover || !nativeSelect || !valueDisplay || options.length === 0) return;

    function setSelection(val, emitChange = true) {
      let matchedOpt = null;
      options.forEach((opt) => {
        const isMatch = opt.dataset.value === val;
        opt.classList.toggle('is-selected', isMatch);
        opt.setAttribute('aria-checked', isMatch ? 'true' : 'false');
        if (isMatch) matchedOpt = opt;
      });

      if (!matchedOpt && options.length > 0) {
        matchedOpt = options[0];
        matchedOpt.classList.add('is-selected');
        matchedOpt.setAttribute('aria-checked', 'true');
      }

      if (matchedOpt) {
        const label = matchedOpt.querySelector('.glass-select-option-text')?.textContent.trim() || matchedOpt.textContent.trim();
        valueDisplay.textContent = label;
        nativeSelect.value = matchedOpt.dataset.value;
        if (emitChange) {
          nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    }

    function openDropdown() {
      wrap.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      const selected = wrap.querySelector('.glass-select-option.is-selected');
      if (selected) {
        options.forEach(o => o.classList.remove('is-highlighted'));
        selected.classList.add('is-highlighted');
        selected.scrollIntoView({ block: 'nearest' });
      }
    }

    function closeDropdown() {
      wrap.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
      options.forEach(o => o.classList.remove('is-highlighted'));
    }

    function toggleDropdown() {
      if (wrap.classList.contains('is-open')) {
        closeDropdown();
      } else {
        openDropdown();
      }
    }

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      toggleDropdown();
    });

    options.forEach((opt) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        setSelection(opt.dataset.value, true);
        closeDropdown();
        trigger.focus();
      });
    });

    document.addEventListener('click', (e) => {
      if (!wrap.contains(e.target)) {
        closeDropdown();
      }
    });

    trigger.addEventListener('keydown', (e) => {
      const isOpen = wrap.classList.contains('is-open');

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!isOpen) {
          openDropdown();
          return;
        }
      }

      if (isOpen) {
        const highlighted = wrap.querySelector('.glass-select-option.is-highlighted') || wrap.querySelector('.glass-select-option.is-selected');
        let idx = options.indexOf(highlighted);

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          idx = (idx + 1) % options.length;
          options.forEach(o => o.classList.remove('is-highlighted'));
          options[idx].classList.add('is-highlighted');
          options[idx].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          idx = (idx - 1 + options.length) % options.length;
          options.forEach(o => o.classList.remove('is-highlighted'));
          options[idx].classList.add('is-highlighted');
          options[idx].scrollIntoView({ block: 'nearest' });
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (idx >= 0 && options[idx]) {
            setSelection(options[idx].dataset.value, true);
          }
          closeDropdown();
          trigger.focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeDropdown();
          trigger.focus();
        } else if (e.key === 'Tab') {
          closeDropdown();
        }
      }
    });

    const form = wrap.closest('form');
    if (form) {
      form.addEventListener('reset', () => {
        setTimeout(() => {
          setSelection(options[0]?.dataset.value || 'new-plant', false);
        }, 10);
      });
    }

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const paramTopic = urlParams.get('topic');
      if (paramTopic) {
        const match = options.find(o => o.dataset.value === paramTopic);
        if (match) {
          setSelection(paramTopic, false);
        }
      }
    } catch (err) { }
  }

  async function initAfterSalesPage() {
    // Service centers map section removed from after-sales.html
    const listEl = document.getElementById('serviceCentersList');
    if (!listEl) return;
  }

  async function initServicePlantsPage() {
    const installGrid = document.getElementById('installationsGrid');
    if (!installGrid) return;

    installGrid.innerHTML = [1, 2, 3, 4].map(() => `
      <article class="install-card">
        <div class="install-card__media">
          <div class="tpl-img-slot"><span>รอให้ข้อมูล</span></div>
        </div>
        <div class="install-card__body">
          <h3 class="install-card__title">รอให้ข้อมูล</h3>
          <div class="install-card__location">
            <span>รอให้ข้อมูล</span>
          </div>
        </div>
      </article>
    `).join('');
    return;

    const data = await loadLocationsData();
    const installations = data.installations || [];

    if (!installations.length) {
      installGrid.innerHTML = `<div class="empty-state glass" style="grid-column: 1 / -1;"><p>รอให้ข้อมูล</p></div>`;
      return;
    }

    installGrid.innerHTML = installations.map((inst) => `
      <article class="install-card" data-inst-id="${esc(inst.id)}">
        <div class="install-card__media">
          <span class="install-card__badge">
            <span class="install-card__badge-dot" aria-hidden="true"></span>
            <span>${esc(inst.model)}</span>
          </span>
          <div class="install-card__scrim" aria-hidden="true"></div>
          <img src="${esc(inst.image)}" alt="${esc(inst.company)} ${esc(inst.model)}" class="install-card__img" loading="lazy" width="800" height="500">
        </div>
        <div class="install-card__body">
          <h3 class="install-card__title" title="${esc(inst.company)}">${esc(inst.company)}</h3>
          <div class="install-card__location">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <span>${esc(inst.province)} · ติดตั้งแล้วเสร็จ</span>
          </div>
          <div class="install-card__actions">
            <a href="${esc(inst.googleMapsUrl)}" target="_blank" rel="noopener noreferrer" class="install-card__btn-maps">
              <span>เปิดใน Google Maps ↗</span>
            </a>
          </div>
        </div>
      </article>
    `).join('');
  }

  /* ------------------------------ Luxury 60fps Scroll Polish ------------------------------ */
  function initLuxuryScrollPolish() {
    const header = document.querySelector('.site-header');
    let bar = document.querySelector('.ptx-scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'ptx-scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.prepend(bar);
    }

    let rafPending = false;
    const syncScroll = () => {
      rafPending = false;
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle('is-scrolled', y > 20);
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / maxScroll));
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      bar.classList.toggle('is-active', y > 24);
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(syncScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    syncScroll();
  }

  /* ------------------------------ Boot ------------------------------ */
  initHeaderNav();
  initLuxuryScrollPolish();
  initSearch();
  initAuth();
  observeReveals();
  initStatCounters();
  initSurfacePhysics();
  initPlantCareTimeline();

  if (page === 'home') initHomePage();
  if (page === 'promotions') initPromotionsPage();
  if (page === 'contact') initContactPage();
  if (page === 'after-sales') initAfterSalesPage();
  if (page === 'service-plants') initServicePlantsPage();

  // Instant Cross-Tab Live Sync (Without Backend Server)
  window.addEventListener('storage', (e) => {
    if (e.key === 'ptx_cms_ping' || (e.key && e.key.startsWith('ptx_cms_collection_'))) {
      if (page === 'home') initHomePage();
      if (page === 'promotions') initPromotionsPage();
      if (page === 'service-plants') initServicePlantsPage();
    }
  });

  window.PTX = { ICONS, esc, formatTHB, showToast, openModal, closeModal, observeReveals };
})();
