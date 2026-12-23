/**
 * YPIA × Codecuy Organic Shapes + Sticky Stacking Deck Engine (v18)
 * Fitur inti (jalan mulus di HP & Desktop):
 *  1. Lenis Smooth Scroll + ignoreMobileResize (bebas loncat di HP)
 *  2. Organic Blob Hero Entrance + Scroll-Linked Blob Morph & Image Parallax
 *  3. Sticky Stacking Card Deck berlevel pada #unit-cards-grid (5 Jenjang: 01/05..05/05)
 *     dengan GSAP ScrollTrigger depth scale-down (1 -> 0.94) saat kartu berikutnya menumpuk
 *  4. Sticky Stacking Mini-Deck + Scrubbed Timeline Line pada #ppdb (4 Gelombang)
 *  5. Universal ScrollTrigger.batch untuk semua kartu, tabel biaya, tab 5 jenjang & FAQ
 */
(() => {
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !root.classList.contains('motion') ||
    !window.gsap ||
    !window.ScrollTrigger
  ) {
    root.classList.remove('motion');
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // 1. Lenis Smooth Scroll + Anchor Offset (76px fixed header)
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || !lenis) return;
      const hash = a.getAttribute('href');
      const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!target) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      $('#mobile-menu')?.classList.add('hidden');
      lenis.scrollTo(target, { offset: hash === '#beranda' ? 0 : -76, duration: 0.95 });
    },
    true
  );

  // 2. Opening Awal + Seamless Blob-Photo Scroll-Opening langsung ke tampilan selanjutnya
  const heroPortal = $('.ypia-hero-portal');
  const heroBg = $('.ypia-hero-bg');
  const heroAmbient = $('.ypia-hero-ambient');
  const heroText = $$('.ypia-hero-copy-col > *');
  const blobFrame = $('.ypia-blob-frame');
  const blobImg = $('.ypia-blob-frame img');
  const blobRing = $('.ypia-blob-ring');
  const nextBand = $('#beranda .nextra-hero-band');

  // Entrance awal yang cepat & bersih (tidak menahan pengguna)
  const openTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  if (heroText.length) {
    openTl.fromTo(
      heroText,
      { y: 24, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.65, stagger: 0.07, clearProps: 'transform' },
      0
    );
  }
  if (blobFrame) {
    openTl.fromTo(
      blobFrame,
      { scale: 0.86, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 0.78, clearProps: 'transform' },
      0.08
    );
  }

  // Scroll-Opening: bulatan foto awal membesar ke tengah, melebar tanpa batas, lalu membuka tampilan berikutnya
  if (heroPortal && blobFrame) {
    const isDesktop = () => window.innerWidth >= 960;
    const portalTl = gsap.timeline({
      scrollTrigger: {
        trigger: heroPortal,
        start: 'top top+=72',
        end: 'bottom bottom',
        scrub: 0.35,
        invalidateOnRefresh: true
      }
    });

    // Teks & kotak gelap Hero memudar halus agar tidak ada batas kaku
    if (heroText.length) {
      portalTl.to(heroText, { y: -36, autoAlpha: 0, duration: 0.32, ease: 'power1.in' }, 0);
    }
    if (heroBg) {
      portalTl.to(heroBg, { autoAlpha: 0, scale: 1.04, duration: 0.4, ease: 'power1.inOut' }, 0);
    }
    if (heroAmbient) {
      portalTl.to(heroAmbient, { autoAlpha: 0, scale: 1.05, duration: 0.36, ease: 'power1.inOut' }, 0);
    }
    if (blobRing) {
      portalTl.to(blobRing, { scale: 1.65, rotation: -24, autoAlpha: 0, duration: 0.38, ease: 'power1.out' }, 0);
    }

    // Bulatan foto bergerak ke pusat layar sambil membesar & membuka bentuknya (blob -> full portal)
    portalTl.to(
      blobFrame,
      {
        x: () => {
          if (!isDesktop()) return 0;
          const r = blobFrame.getBoundingClientRect();
          return (window.innerWidth / 2) - (r.left + r.width / 2);
        },
        y: () => {
          const r = blobFrame.getBoundingClientRect();
          return ((window.innerHeight + 72) / 2) - (r.top + r.height / 2);
        },
        scale: () => (isDesktop() ? 4.0 : 3.5),
        borderRadius: '0% 0% 0% 0% / 0% 0% 0% 0%',
        borderColor: 'rgba(255,255,255,0)',
        duration: 0.62,
        ease: 'power2.inOut'
      },
      0.04
    );

    if (blobImg) {
      portalTl.to(blobImg, { scale: 1.14, yPercent: 0, duration: 0.62, ease: 'none' }, 0.04);
    }

    // Di akhir scroll, foto yang sudah terbuka penuh meleleh transparan langsung mengungkap konten berikutnya
    portalTl.to(blobFrame, { autoAlpha: 0, duration: 0.34, ease: 'power1.out' }, 0.58);

    if (nextBand) {
      gsap.fromTo(
        nextBand,
        { y: 24, autoAlpha: 0.85 },
        {
          y: 0,
          autoAlpha: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: heroPortal,
            start: '62% bottom',
            end: 'bottom bottom',
            scrub: 0.35
          }
        }
      );
    }
  }

  // Foto real bebas lisensi dari Pexels (verifikasi HTTP 200) untuk 5 jenjang di Sticky Deck
  const UNIT_PHOTOS = [
    {
      url: 'https://images.pexels.com/photos/8535193/pexels-photo-8535193.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Aktivitas belajar bermain balok kayu jenjang Playgroup'
    },
    {
      url: 'https://images.pexels.com/photos/16339267/pexels-photo-16339267.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Pembiasaan membaca Al-Quran jenjang TK Islam Terpadu'
    },
    {
      url: 'https://images.pexels.com/photos/8471952/pexels-photo-8471952.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Siswa melaksanakan praktik sains di kelas jenjang SDIT'
    },
    {
      url: 'https://images.pexels.com/photos/5427869/pexels-photo-5427869.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Eksplorasi laboratorium mikroskop jenjang SMPIT'
    },
    {
      url: 'https://images.pexels.com/photos/8199759/pexels-photo-8199759.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Diskusi riset dan literasi perpustakaan jenjang SMAIT'
    }
  ];

  // 3. STICKY STACKING CARD DECK BERLEVEL (#unit-cards-grid: 5 Jenjang 01/05..05/05)
  const wireUnitDeck = () => {
    const grid = $('#unit-cards-grid');
    if (!grid || grid.dataset.ypiaDeckWired) return;
    const cards = $$('article, .nextra-card', grid);
    if (cards.length < 2) return;
    grid.dataset.ypiaDeckWired = '1';
    grid.classList.add('ypia-deck');

    const total = String(cards.length).padStart(2, '0');
    cards.forEach((card, i) => {
      card.style.setProperty('--stack-idx', String(i));
      card.setAttribute('data-level', `${String(i + 1).padStart(2, '0')} / ${total}`);

      if (!card.querySelector('.ypia-deck-media') && UNIT_PHOTOS[i]) {
        const fig = document.createElement('figure');
        fig.className = 'ypia-deck-media';
        const img = document.createElement('img');
        img.src = UNIT_PHOTOS[i].url;
        img.alt = UNIT_PHOTOS[i].alt;
        img.loading = 'lazy';
        img.decoding = 'async';
        fig.appendChild(img);
        card.prepend(fig);
        card.classList.add('has-deck-media');
      }

      // Saat kartu berikutnya naik menumpuk, kartu di bawahnya mengecil & meredup halus (efek level 3D)
      const nextCard = cards[i + 1];
      if (nextCard) {
        gsap.to(card, {
          scale: 0.94 - (cards.length - 1 - i) * 0.008,
          filter: 'brightness(0.93)',
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top 82%',
            end: 'top 22%',
            scrub: true
          }
        });
      }
    });
    ScrollTrigger.refresh();
  };

  const unitGrid = $('#unit-cards-grid');
  if (unitGrid) {
    wireUnitDeck();
    const moUnit = new MutationObserver(() => {
      wireUnitDeck();
      if (unitGrid.dataset.ypiaDeckWired) moUnit.disconnect();
    });
    moUnit.observe(unitGrid, { childList: true });
  }

  // 4. Sticky Stacking Mini-Deck + Scrubbed Timeline Line pada #ppdb (4 Gelombang)
  $$('[data-ypia-steps]').forEach((track) => {
    const line = $('.ypia-steps-line', track);
    const steps = $$('.ypia-step', track);
    if (!steps.length) return;

    steps.forEach((step, i) => {
      step.style.setProperty('--step-idx', String(i));
      const nextStep = steps[i + 1];
      if (nextStep) {
        gsap.to(step, {
          scale: 0.96,
          filter: 'brightness(0.95)',
          ease: 'none',
          scrollTrigger: {
            trigger: nextStep,
            start: 'top 78%',
            end: 'top 28%',
            scrub: true
          }
        });
      }
    });

    if (line) {
      gsap.fromTo(
        line,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: { trigger: track, start: 'top 82%', end: 'bottom 64%', scrub: true }
        }
      );
    }
  });

  // 5. Bulletproof Reveal Engine (mustahil stuck opacity: 0 walau di-flick/lompat cepat)
  const pendingReveals = new Set();
  const sweepReveals = () => {
    const vh = window.innerHeight || 800;
    let delayIdx = 0;
    pendingReveals.forEach((el) => {
      if (el.getBoundingClientRect().top <= vh + 40) {
        pendingReveals.delete(el);
        gsap.to(el, {
          y: 0,
          opacity: 1,
          duration: 0.5,
          delay: Math.min(delayIdx * 0.04, 0.24),
          ease: 'power3.out',
          overwrite: 'auto',
          clearProps: 'transform,opacity'
        });
        delayIdx++;
      }
    });
  };
  window.addEventListener('scroll', sweepReveals, { passive: true });

  const revealBatch = (targets, yOffset = 22) => {
    targets.forEach((el) => {
      if (el.dataset.ypiaRevWired) return;
      el.dataset.ypiaRevWired = '1';
      if (el.getBoundingClientRect().top > (window.innerHeight || 800) * 0.96) {
        gsap.set(el, { y: yOffset, opacity: 0.01 });
        pendingReveals.add(el);
      }
    });
    sweepReveals();
  };

  const revealTargets = $$('.reveal-on-scroll, .reveal-text')
    .filter((el) => !el.closest('#unit-cards-grid') && !el.closest('[data-ypia-steps]') && !el.closest('#profil-struktur-grid'));
  revealBatch(revealTargets, 22);

  const wireDynamicBatch = (id, childSel) => {
    const wrap = document.getElementById(id);
    if (!wrap) return;
    const run = () => {
      const items = $$(childSel, wrap);
      if (items.length < 2 || wrap.dataset.ypiaWired) return;
      wrap.dataset.ypiaWired = '1';
      revealBatch(items, 18);
      ScrollTrigger.refresh();
    };
    run();
    const mo = new MutationObserver(() => {
      run();
      if (wrap.dataset.ypiaWired) mo.disconnect();
    });
    mo.observe(wrap, { childList: true });
  };

  wireDynamicBatch('profil-struktur-grid', 'article, .nextra-card');
  wireDynamicBatch('fee-master-tbody', 'tr');

  // 6. Transisi Tab 5 Jenjang & Smooth FAQ Accordion
  const panel = $('#hero-unit-panel');
  if (panel) {
    let initDone = false;
    new MutationObserver(() => {
      if (!initDone) {
        initDone = true;
        return;
      }
      gsap.fromTo(panel, { y: 12, autoAlpha: 0.25 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform' });
    }).observe(panel, { childList: true });
  }

  document.addEventListener(
    'toggle',
    (e) => {
      const d = e.target;
      if (!d?.matches?.('details.faq-detail') || !d.open) return;
      const body = Array.from(d.children).filter((el) => el.tagName !== 'SUMMARY');
      if (body.length) {
        gsap.fromTo(body, { y: -6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.24, ease: 'power2.out', clearProps: 'transform' });
      }
    },
    true
  );


  // 7. Animasi Pop-up & Sheet yang senada (#drive-modal & #mobile-menu)
  const wirePopupMotion = () => {
    const modal = $('#drive-modal');
    if (modal) {
      let wasHidden = modal.classList.contains('hidden');
      new MutationObserver(() => {
        const isHidden = modal.classList.contains('hidden');
        if (wasHidden && !isHidden) {
          const panel = $('.modal-panel', modal);
          const items = $$('.modal-doc-item', modal);
          gsap.fromTo(modal, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22, ease: 'power2.out' });
          if (panel) {
            gsap.fromTo(
              panel,
              { y: 28, scale: 0.96, autoAlpha: 0 },
              { y: 0, scale: 1, autoAlpha: 1, duration: 0.36, ease: 'power3.out', clearProps: 'transform' }
            );
          }
          if (items.length) {
            gsap.fromTo(
              items,
              { y: 12, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.3, stagger: 0.045, delay: 0.08, ease: 'power2.out', clearProps: 'transform' }
            );
          }
        }
        wasHidden = isHidden;
      }).observe(modal, { attributes: true, attributeFilter: ['class'] });
    }

    const mobMenu = $('#mobile-menu');
    if (mobMenu) {
      let wasHidden = mobMenu.classList.contains('hidden');
      new MutationObserver(() => {
        const isHidden = mobMenu.classList.contains('hidden');
        if (wasHidden && !isHidden) {
          const links = $$('a', mobMenu);
          gsap.fromTo(
            mobMenu,
            { y: -12, scale: 0.97, autoAlpha: 0 },
            { y: 0, scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform' }
          );
          if (links.length) {
            gsap.fromTo(
              links,
              { x: -8, autoAlpha: 0 },
              { x: 0, autoAlpha: 1, duration: 0.24, stagger: 0.035, delay: 0.05, ease: 'power2.out', clearProps: 'transform' }
            );
          }
        }
        wasHidden = isHidden;
      }).observe(mobMenu, { attributes: true, attributeFilter: ['class'] });
    }
  };
  wirePopupMotion();


  // 8. Gantikan Pop-up Native Browser (Dropdown <select> & Peringatan Form Kosong)
  const wireCustomControls = () => {
    // 8a. Custom Organic Toast untuk validasi form (#chat-form & #ppdb-form)
    let toastEl = null;
    let toastTimer = null;
    const showToast = (msg) => {
      if (toastTimer) clearTimeout(toastTimer);
      if (toastEl) toastEl.remove();
      toastEl = document.createElement('div');
      toastEl.className = 'ypia-toast';
      toastEl.setAttribute('role', 'alert');
      toastEl.innerHTML = `<span class="ypia-toast-dot" aria-hidden="true">!</span><span></span>`;
      toastEl.querySelector('span:last-child').textContent = msg;
      toastEl.addEventListener('click', () => toastEl?.remove());
      document.body.appendChild(toastEl);
      gsap.fromTo(
        toastEl,
        { y: 20, autoAlpha: 0, scale: 0.96 },
        { y: 0, autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power3.out' }
      );
      toastTimer = setTimeout(() => {
        if (!toastEl) return;
        const el = toastEl;
        gsap.to(el, { y: 14, autoAlpha: 0, duration: 0.22, onComplete: () => el.remove() });
      }, 3200);
    };

    const markInvalid = (field, customMsg) => {
      if (!field) return;
      field.classList.add('ypia-field-invalid');
      field.focus({ preventScroll: false });
      const clear = () => field.classList.remove('ypia-field-invalid');
      field.addEventListener('input', clear, { once: true });
      field.addEventListener('change', clear, { once: true });
      const labelEl = field.id ? document.querySelector(`label[for="${field.id}"]`) : null;
      const labelText = labelEl ? labelEl.textContent.replace('*', '').trim() : 'kolom ini';
      showToast(customMsg || `Lengkapi ${labelText} terlebih dahulu ya.`);
    };

    // Tangkap event invalid native (supaya tooltip sistem tidak pernah muncul)
    document.addEventListener(
      'invalid',
      (e) => {
        e.preventDefault();
        const form = e.target.form;
        const firstBad = form ? form.querySelector(':invalid') : e.target;
        if (firstBad !== e.target) return;
        const msg =
          firstBad.id === 'chat-input'
            ? 'Tulis pertanyaan dulu sebelum mengirim pesan ya.'
            : null;
        markInvalid(firstBad, msg);
      },
      true
    );

    // Tangkap submit pesan kosong/spasi saja pada Q&A (#chat-form) sebelum app.js
    const chatForm = $('#chat-form');
    if (chatForm) {
      chatForm.setAttribute('novalidate', '');
      chatForm.addEventListener(
        'submit',
        (e) => {
          const inp = $('#chat-input');
          if (!inp || !inp.value.trim()) {
            e.preventDefault();
            e.stopImmediatePropagation();
            markInvalid(inp, 'Tulis pertanyaan dulu sebelum mengirim pesan ya.');
          }
        },
        true
      );
    }

    // 8b. Custom Organic Select Sheet untuk semua <select> (PPDB Diskon & Tahfidz)
    $$('select.form-control-modern').forEach((sel) => {
      if (sel.dataset.ypiaSelectWired) return;
      sel.dataset.ypiaSelectWired = '1';

      const wrap = document.createElement('div');
      wrap.className = 'ypia-select-wrap';
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      sel.classList.add('ypia-select-native');
      sel.tabIndex = -1;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ypia-select-btn';
      btn.setAttribute('aria-haspopup', 'listbox');
      btn.setAttribute('aria-expanded', 'false');
      const labelSpan = document.createElement('span');
      const chev = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      chev.setAttribute('width', '16');
      chev.setAttribute('height', '16');
      chev.setAttribute('viewBox', '0 0 24 24');
      chev.setAttribute('fill', 'none');
      chev.setAttribute('stroke', 'currentColor');
      chev.setAttribute('stroke-width', '2.2');
      chev.setAttribute('stroke-linecap', 'round');
      chev.setAttribute('stroke-linejoin', 'round');
      chev.setAttribute('class', 'ypia-select-chevron');
      chev.innerHTML = '<polyline points="6 9 12 15 18 9"></polyline>';
      btn.append(labelSpan, chev);
      wrap.appendChild(btn);

      const syncLabel = () => {
        const opt = sel.options[sel.selectedIndex];
        labelSpan.textContent = opt ? opt.textContent.trim() : 'Pilih opsi';
      };
      syncLabel();

      const fieldLabel = sel.id
        ? (document.querySelector(`label[for="${sel.id}"]`)?.textContent || 'Pilih Opsi').trim()
        : 'Pilih Opsi';

      const openSheet = () => {
        btn.setAttribute('aria-expanded', 'true');
        const backdrop = document.createElement('div');
        backdrop.className = 'ypia-select-backdrop';
        const sheet = document.createElement('div');
        sheet.className = 'ypia-select-sheet';
        sheet.setAttribute('role', 'listbox');
        sheet.innerHTML = `<div class="ypia-select-sheet-head"><span></span><button type="button" class="text-xs font-semibold opacity-70 px-2 py-1">Tutup</button></div>`;
        sheet.querySelector('.ypia-select-sheet-head span').textContent = fieldLabel;

        const close = () => {
          btn.setAttribute('aria-expanded', 'false');
          gsap.to(sheet, { y: 18, autoAlpha: 0, duration: 0.18 });
          gsap.to(backdrop, { autoAlpha: 0, duration: 0.18, onComplete: () => backdrop.remove() });
          document.removeEventListener('keydown', onKey);
        };
        const onKey = (ev) => {
          if (ev.key === 'Escape') close();
        };
        document.addEventListener('keydown', onKey);
        backdrop.addEventListener('click', (ev) => {
          if (ev.target === backdrop) close();
        });
        sheet.querySelector('.ypia-select-sheet-head button').addEventListener('click', close);

        Array.from(sel.options).forEach((opt, idx) => {
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'ypia-select-opt' + (idx === sel.selectedIndex ? ' is-selected' : '');
          item.setAttribute('role', 'option');
          item.setAttribute('aria-selected', idx === sel.selectedIndex ? 'true' : 'false');
          item.innerHTML = `<span></span>${idx === sel.selectedIndex ? '<span aria-hidden="true">✓</span>' : ''}`;
          item.querySelector('span').textContent = opt.textContent.trim();
          item.addEventListener('click', () => {
            sel.selectedIndex = idx;
            syncLabel();
            sel.dispatchEvent(new Event('change', { bubbles: true }));
            close();
          });
          sheet.appendChild(item);
        });

        backdrop.appendChild(sheet);
        document.body.appendChild(backdrop);
        gsap.fromTo(backdrop, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
        gsap.fromTo(
          sheet,
          { y: 28, scale: 0.96, autoAlpha: 0 },
          { y: 0, scale: 1, autoAlpha: 1, duration: 0.32, ease: 'power3.out', clearProps: 'transform' }
        );
      };

      btn.addEventListener('click', openSheet);
      sel.addEventListener('change', syncLabel);
      sel.form?.addEventListener('reset', () => setTimeout(syncLabel, 0));
    });
  };
  wireCustomControls();


  // 8c. Sejajarkan panah bubble-chat pop-up tepat di bawah tombol pemicunya
  const alignBubblePointer = (triggerSel, targetSel, panelSel) => {
    const trig = $(triggerSel);
    const target = $(targetSel);
    if (!trig || !target) return;
    const sync = () => {
      if (target.classList.contains('hidden')) return;
      const panel = panelSel ? $(panelSel, target) : target;
      if (!panel) return;
      const tr = trig.getBoundingClientRect();
      const pr = panel.getBoundingClientRect();
      const arrowX = Math.max(24, Math.min(pr.width - 24, tr.left + tr.width / 2 - pr.left));
      panel.style.setProperty('--bubble-arrow-x', `${Math.round(arrowX)}px`);
    };
    new MutationObserver(() => requestAnimationFrame(sync)).observe(target, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', sync, { passive: true });
  };
  alignBubblePointer('#btn-mobile-menu', '#mobile-menu', null);
  alignBubblePointer('#btn-drive-status', '#drive-modal', '.modal-panel');


  // 9. Smooth Circular Ripple Theme Transition (gaya Codecuy, expand dari tombol mode)
  const wireSmoothThemeToggle = () => {
    const btn = $('#btn-theme-toggle');
    if (!btn || btn.dataset.ypiaThemeWired) return;
    btn.dataset.ypiaThemeWired = '1';

    const spinIcon = () => {
      const icon = $('#theme-toggle-icon');
      if (icon) {
        gsap.fromTo(icon, { rotation: -90, scale: 0.72 }, { rotation: 0, scale: 1, duration: 0.45, ease: 'back.out(1.7)' });
      }
    };

    btn.addEventListener(
      'click',
      (e) => {
        if (e._ypiaThemePass) return;
        const rect = btn.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

        if (typeof document.startViewTransition === 'function') {
          e.preventDefault();
          e.stopImmediatePropagation();
          const vt = document.startViewTransition(() => {
            const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
            ev._ypiaThemePass = true;
            btn.dispatchEvent(ev);
          });
          vt.ready.then(() => {
            document.documentElement.animate(
              { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
              { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
            );
            spinIcon();
          }).catch(() => spinIcon());
        } else {
          root.classList.add('ypia-theme-fading');
          spinIcon();
          setTimeout(() => root.classList.remove('ypia-theme-fading'), 480);
        }
      },
      true
    );
  };
  wireSmoothThemeToggle();


  // 10. Logo Scroll-Morph: saat mulai scroll, nama hilang & latar pill meluncur dari tombol mode ke logo
  const wireLogoScrollMorph = () => {
    const brandLink = $('.site-header a[href="#beranda"]');
    const logoFrame = brandLink ? $('.header-logo-frame', brandLink) : null;
    const logoText = brandLink ? brandLink.querySelector(':scope > div:last-child') : null;
    const sourceBtn = $('#btn-theme-toggle');
    if (!logoFrame || !logoText || !sourceBtn || logoFrame.dataset.ypiaLogoWired) return;
    logoFrame.dataset.ypiaLogoWired = '1';
    logoText.classList.add('ypia-logo-text-wrap');

    const pill = document.createElement('span');
    pill.className = 'ypia-logo-pill';
    pill.setAttribute('aria-hidden', 'true');
    logoFrame.prepend(pill);

    const logoImg = $('.header-logo-img', logoFrame);
    let isCompact = false;

    const setCompact = (compact) => {
      if (compact === isCompact) return;
      isCompact = compact;
      gsap.killTweensOf([pill, logoText, logoImg]);

      const sr = sourceBtn.getBoundingClientRect();
      const lr = logoFrame.getBoundingClientRect();
      const dx = Math.round(sr.left - lr.left);

      if (compact) {
        gsap.to(logoText, { x: -10, autoAlpha: 0, maxWidth: 0, duration: 0.28, ease: 'power2.out' });
        gsap.fromTo(
          pill,
          { x: dx, scale: 0.86, autoAlpha: 0.9 },
          { x: 0, scale: 1, autoAlpha: 1, duration: 0.48, ease: 'power3.out' }
        );
        if (logoImg) {
          gsap.fromTo(logoImg, { scale: 0.9 }, { scale: 1, duration: 0.36, delay: 0.14, ease: 'back.out(1.6)' });
        }
      } else {
        gsap.to(pill, { x: dx, scale: 0.82, autoAlpha: 0, duration: 0.34, ease: 'power2.inOut' });
        gsap.to(logoText, { x: 0, autoAlpha: 1, maxWidth: 240, duration: 0.32, delay: 0.08, ease: 'power2.out' });
      }
    };

    const onScroll = () => setCompact(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  };
  wireLogoScrollMorph();

  if (document.fonts && document.fonts.status !== 'loaded') {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
})();
