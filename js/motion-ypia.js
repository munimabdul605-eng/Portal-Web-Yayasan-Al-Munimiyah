/**
 * YPIA × Crumbo Motion & Scroll Engine
 * Letakkan di: ./js/motion-ypia.js (dimuat dengan defer setelah GSAP, ScrollTrigger, SplitText, Lenis, dan app.js)
 *
 * Fitur yang diadaptasi dari Crumbo (dikalibrasi ke ritme institusional):
 *  1. Lenis 1.3.4 smooth scroll tersinkron dengan GSAP Ticker & ScrollTrigger
 *  2. Hero Bento Grid scroll-driven expand (clipPath inset + disperse halus)
 *  3. Editorial SplitText masked line reveal pada judul section
 *  4. Calibrated scroll reveals ([data-ypia-reveal], [data-ypia-pop])
 *  5. Desktop card fan-out scrub pada grid dinamis (#unit-cards-grid & #profil-struktur-grid)
 *  6. Scrubbed vertical timeline line pada jadwal 3 gelombang PPDB ([data-ypia-steps])
 *  7. Clip-path grow card ([data-ypia-grow]) pada Pusat Rujukan & Konsultasi
 */
(() => {
  const root = document.documentElement;
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  // Hormati prefers-reduced-motion & pastikan GSAP + ScrollTrigger tersedia
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !root.classList.contains('motion') ||
    !window.gsap ||
    !window.ScrollTrigger
  ) {
    root.classList.remove('motion');
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) {
    gsap.registerPlugin(window.SplitText);
  }

  // -------------------------------------------------------------------------
  // 1. Lenis Smooth Scroll + Anchor Navigation (Header offset 76px)
  // -------------------------------------------------------------------------
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.1,
      smoothWheel: true
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest && e.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;

      if (lenis) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const mobileMenu = document.getElementById('mobile-menu');
        if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
          mobileMenu.classList.add('hidden');
        }
        lenis.scrollTo(target, {
          offset: hash === '#beranda' ? 0 : -76,
          duration: 1.05
        });
      }
    },
    true
  );

  // -------------------------------------------------------------------------
  // 2. Utility Observers (pola Crumbo: lazy-init dekat viewport)
  // -------------------------------------------------------------------------
  const HEADER_H = 72;
  const isBelowFold = (el) => el.getBoundingClientRect().top > window.innerHeight * 0.96;

  const offTo = (el, ancestor) => {
    let x = 0;
    let y = 0;
    for (let node = el; node && node !== ancestor; node = node.offsetParent) {
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };

  const onSeen = (els, fn, rootMargin = '0px 0px -10% 0px') => {
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).map((e) => e.target);
        if (!hit.length) return;
        hit.forEach((el) => io.unobserve(el));
        fn(hit);
      },
      { rootMargin }
    );
    els.forEach((el) => io.observe(el));
  };

  const onNear = (el, fn) =>
    onSeen(
      [el],
      () => {
        try {
          fn();
        } catch (err) {
          console.error('[motion-ypia]', err);
        }
      },
      '120% 0px 120% 0px'
    );

  const hold = (els) => {
    els.forEach((el) => el.classList.add('pre'));
    return els;
  };
  const show = (els) => els.forEach((el) => el.classList.remove('pre'));

  // Sticky offset helper untuk stage yang lebih tinggi dari viewport
  const stages = $$('[data-ypia-stick]');
  const updateStick = () => {
    stages.forEach((st) => {
      const topVal = Math.min(HEADER_H, window.innerHeight - st.offsetHeight);
      st.style.setProperty('--stick', `${topVal}px`);
    });
  };
  updateStick();
  window.addEventListener('resize', updateStick);

  // -------------------------------------------------------------------------
  // 3. Hero Bento Grid + Scroll-Driven Expand (Adaptasi Crumbo .hero)
  // -------------------------------------------------------------------------
  const heroSec = $('.ypia-hero');
  if (heroSec) {
    const stage = $('.ypia-hero-stage', heroSec);
    const mainTile = $('.ypia-tile-main', heroSec);
    const flood = $('.ypia-flood', heroSec);
    const otherTiles = $$('.ypia-bento > .ypia-tile', heroSec).filter((t) => t !== mainTile);
    const titleLines = $$('.ypia-hero-title .ypia-fit', mainTile || heroSec);
    const bgImg = $('.ypia-tile-main-bg img', mainTile || heroSec);

    if (stage && mainTile && flood) {
      const geom = { others: [] };

      const measureHero = () => {
        geom.vh = window.innerHeight;
        geom.sw = stage.offsetWidth;
        geom.sh = stage.offsetHeight;
        geom.top = Math.max(0, geom.sh - geom.vh);
        geom.m = offTo(mainTile, stage);
        geom.r = parseFloat(getComputedStyle(mainTile).borderTopLeftRadius) || 24;

        const cx = geom.m.x + geom.m.w / 2;
        const cy = geom.m.y + geom.m.h / 2;
        const far = Math.max(geom.sw, geom.vh) * 0.42;

        geom.others = otherTiles.map((tile) => {
          const o = offTo(tile, stage);
          const dx = o.x + o.w / 2 - cx;
          const dy = o.y + o.h / 2 - cy;
          const dist = Math.hypot(dx, dy) || 1;
          return {
            x: (dx / dist) * far,
            y: (dy / dist) * far,
            r: dx >= 0 ? 5 : -5
          };
        });
      };

      measureHero();
      ScrollTrigger.addEventListener('refreshInit', measureHero);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: heroSec,
          start: () => `top+=${geom.top} top`,
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true
        }
      });

      // Lapisan latar utama melebar halus menutupi stage
      tl.fromTo(
        flood,
        {
          clipPath: () =>
            `inset(${geom.m.y}px ${geom.sw - geom.m.x - geom.m.w}px ${geom.sh - geom.m.y - geom.m.h}px ${geom.m.x}px round ${geom.r}px)`
        },
        {
          clipPath: () => `inset(${geom.top}px 0px 0px 0px round 0px)`,
          ease: 'power2.inOut',
          duration: 1
        },
        0
      );

      // Tile samping & bawah bergeser keluar dengan rotasi terkendali
      otherTiles.forEach((tile, i) => {
        tl.to(
          tile,
          {
            x: () => geom.others[i].x,
            y: () => geom.others[i].y,
            rotation: () => geom.others[i].r,
            autoAlpha: 0,
            ease: 'power2.in',
            duration: 0.78
          },
          0
        );
      });

      // Zoom lembut pada foto latar kampus
      if (bgImg) {
        tl.to(bgImg, { scale: 1.14, opacity: 0.46, ease: 'power2.inOut', duration: 1 }, 0);
      }

      // Split ringan pada baris judul utama
      titleLines.forEach((line, i) => {
        tl.to(
          line,
          {
            x: i % 2 === 0 ? -18 : 18,
            ease: 'power2.inOut',
            duration: 0.9
          },
          0.05
        );
      });
    }
  }

  // -------------------------------------------------------------------------
  // 4. Calibrated Scroll Reveals & Editorial SplitText
  // -------------------------------------------------------------------------
  onSeen(hold($$('[data-ypia-reveal]').filter(isBelowFold)), (els) => {
    show(els);
    gsap.fromTo(
      els,
      { y: 36, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.8, ease: 'power3.out', stagger: 0.07, clearProps: 'transform' }
    );
  });

  onSeen(hold($$('[data-ypia-pop]').filter(isBelowFold)), (els) => {
    show(els);
    gsap.fromTo(
      els,
      { y: 34, scale: 0.95, autoAlpha: 0 },
      { y: 0, scale: 1, autoAlpha: 1, duration: 0.75, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }
    );
  });

  if (window.SplitText) {
    onSeen(
      hold($$('[data-ypia-split]').filter(isBelowFold)),
      (els) => {
        els.forEach((el) => {
          show([el]);
          window.SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 108,
                duration: 0.92,
                ease: 'power3.out',
                stagger: 0.08
              })
          });
        });
      },
      '0px 0px -12% 0px'
    );
  }

  // -------------------------------------------------------------------------
  // 5. Scrubbed PPDB Timeline Line (Adaptasi Crumbo .steps)
  // -------------------------------------------------------------------------
  $$('[data-ypia-steps]').forEach((track) => {
    const line = $('.ypia-steps-line', track);
    const steps = $$('.ypia-step', track);
    if (!line || !steps.length) return;

    onNear(track, () => {
      const positions = steps.map((st) =>
        Math.min(0.88, Math.max(0, st.offsetTop / (track.offsetHeight || 1)))
      );

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top 80%',
          end: 'bottom 65%',
          scrub: true,
          invalidateOnRefresh: true
        }
      });

      tl.fromTo(
        line,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 },
        0
      );

      steps.forEach((step, idx) => {
        tl.fromTo(
          step,
          { y: 32, scale: 0.96, autoAlpha: 0 },
          { y: 0, scale: 1, autoAlpha: 1, ease: 'power3.out', duration: 0.18 },
          positions[idx]
        );
      });
    });
  });

  // -------------------------------------------------------------------------
  // 6. Desktop Fan-Out Scrub untuk Grid Dinamis (#unit-cards-grid & #profil-struktur-grid)
  // -------------------------------------------------------------------------
  const wiredFans = new WeakSet();
  const wireFanGrid = (wrap) => {
    if (!wrap || wiredFans.has(wrap)) return;
    const cards = Array.from(wrap.children).filter((el) => el.matches('article, .nextra-card'));
    if (cards.length < 2) return;
    wiredFans.add(wrap);

    onNear(wrap, () => {
      gsap.matchMedia().add('(min-width: 900px)', () => {
        const computeOffsets = () => {
          const mid = wrap.offsetWidth / 2;
          return cards.map((card) => {
            const center = card.offsetLeft + card.offsetWidth / 2;
            return {
              x: (mid - center) * 0.45,
              r: ((center - mid) / (wrap.offsetWidth || 1)) * 6
            };
          });
        };

        let vals = computeOffsets();
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: 'top 92%',
            end: 'top 38%',
            scrub: true,
            invalidateOnRefresh: true,
            onRefreshInit: () => {
              vals = computeOffsets();
            }
          }
        });

        cards.forEach((card, i) => {
          tl.fromTo(
            card,
            { x: () => vals[i].x, rotation: () => vals[i].r, y: 48 },
            { x: 0, rotation: 0, y: 0, ease: 'power2.inOut', duration: 1, clearProps: 'transform' },
            0
          );
        });
      });
    });
  };

  $$('[data-ypia-fan]').forEach((wrap) => {
    wireFanGrid(wrap);
    // Pantau jika js/app.js merender kartu secara asinkron dari kb.json
    const mo = new MutationObserver(() => {
      wireFanGrid(wrap);
      if (wiredFans.has(wrap)) {
        mo.disconnect();
        ScrollTrigger.refresh();
      }
    });
    mo.observe(wrap, { childList: true });
  });

  // -------------------------------------------------------------------------
  // 7. Clip-Path Grow Card (Adaptasi Crumbo [data-grow])
  // -------------------------------------------------------------------------
  $$('[data-ypia-grow]').forEach((card) => {
    if (!isBelowFold(card)) return;
    onNear(card, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: 'top 95%',
          end: 'top 48%',
          scrub: true
        }
      });
      tl.fromTo(
        card,
        { clipPath: 'inset(8% 10% 8% 10% round 32px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'power2.out', duration: 1 },
        0
      );
      tl.set(card, { clearProps: 'clipPath' });
    });
  });

  // -------------------------------------------------------------------------
  // 8. Refresh setelah Web Fonts selesai dimuat
  // -------------------------------------------------------------------------
  if (document.fonts && document.fonts.status !== 'loaded') {
    document.fonts.ready.then(() => {
      updateStick();
      ScrollTrigger.refresh();
    });
  }
})();
