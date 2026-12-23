/**
 * YPIA × Crumbo + Codecuy Motion & Scroll Engine (v5 — High-Impact & Mobile-Aware)
 * Letakkan di: ./js/motion-ypia.js
 *
 * Pembaruan v5 (supaya motion & scroll beneran kerasa di Desktop & HP):
 *  1. Hero Bento Entrance Choreography langsung jalan saat halaman dibuka (desktop & mobile).
 *  2. Hero Image Parallax berjalan saat scroll di desktop MAUPUN mobile.
 *  3. Universal GSAP ScrollTrigger.batch untuk SEMUA .reveal-on-scroll, .reveal-text, dan
 *     baris tabel .reveal-row (mengatasi dead-zone kartu diam di versi sebelumnya).
 *  4. Scrubbed Stack-Section Arrival (tiap section menumpuk dengan efek scale 0.96 -> 1).
 *  5. Desktop Hero Bento Scroll-Expand + Fan-Out Kartu Unit/Profil + Scrubbed Timeline PPDB.
 *  6. Codecuy Interactive 5-Jenjang Panel Transition + Smooth FAQ Accordion + Auto-Pause Marquee.
 */
(() => {
  const root = document.documentElement;
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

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
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (window.SplitText) {
    gsap.registerPlugin(window.SplitText);
  }

  // -------------------------------------------------------------------------
  // 1. Lenis Smooth Scroll + Anchor Navigation (Header offset 76px)
  // -------------------------------------------------------------------------
  let lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.095,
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
  // 2. Utility Helpers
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

  const onSeen = (els, fn, rootMargin = '0px 0px -6% 0px') => {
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

  const stages = $$('[data-ypia-stick]');
  const updateStick = () => {
    stages.forEach((st) => {
      if (window.innerWidth < 1024) {
        st.style.removeProperty('--stick');
        return;
      }
      const topVal = Math.min(HEADER_H, window.innerHeight - st.offsetHeight);
      st.style.setProperty('--stick', `${topVal}px`);
    });
  };
  updateStick();
  window.addEventListener('resize', updateStick);

  // -------------------------------------------------------------------------
  // 3. Hero Bento Entrance Choreography (Langsung kerasa di Desktop & Mobile!)
  // -------------------------------------------------------------------------
  const heroTiles = $$('.ypia-bento > .ypia-tile');
  if (heroTiles.length) {
    const mmHero = gsap.matchMedia();
    // Desktop: semua 5 tile Bento langsung entrance berurutan
    mmHero.add('(min-width: 1024px)', () => {
      gsap.fromTo(
        heroTiles,
        { y: 42, scale: 0.95, autoAlpha: 0 },
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.085,
          clearProps: 'transform'
        }
      );
    });
    // Mobile/HP: tile utama langsung tampil, tile Bento berikutnya muncul tegas saat di-scroll
    mmHero.add('(max-width: 1023px)', () => {
      const [firstTile, ...restTiles] = heroTiles;
      if (firstTile) {
        gsap.fromTo(
          firstTile,
          { y: 34, scale: 0.96, autoAlpha: 0 },
          { y: 0, scale: 1, autoAlpha: 1, duration: 0.78, ease: 'power3.out', clearProps: 'transform' }
        );
      }
      restTiles.forEach((tile) => {
        gsap.fromTo(
          tile,
          { y: 44, scale: 0.94, autoAlpha: 0 },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: tile,
              start: 'top 92%',
              once: true
            }
          }
        );
      });
    });
  }

  // Parallax vertikal lembut pada foto latar Hero (aktif di Desktop & Mobile)
  const heroBgImg = $('.ypia-tile-main-bg img');
  const heroMainTile = $('.ypia-tile-main');
  if (heroBgImg && heroMainTile) {
    gsap.fromTo(
      heroBgImg,
      { yPercent: -7 },
      {
        yPercent: 9,
        ease: 'none',
        scrollTrigger: {
          trigger: heroMainTile,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      }
    );
  }

  // -------------------------------------------------------------------------
  // 4. Hero Bento Scroll-Driven Expand (Khusus Desktop >= 1024px)
  // -------------------------------------------------------------------------
  const heroSec = $('.ypia-hero');
  if (heroSec) {
    const stage = $('.ypia-hero-stage', heroSec);
    const mainTile = $('.ypia-tile-main', heroSec);
    const flood = $('.ypia-flood', heroSec);
    const otherTiles = $$('.ypia-bento > .ypia-tile', heroSec).filter((t) => t !== mainTile);
    const titleLines = $$('.ypia-hero-title .ypia-fit', mainTile || heroSec);

    if (stage && mainTile && flood) {
      gsap.matchMedia().add('(min-width: 1024px)', () => {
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
          const far = Math.max(geom.sw, geom.vh) * 0.48;

          geom.others = otherTiles.map((tile) => {
            const o = offTo(tile, stage);
            const dx = o.x + o.w / 2 - cx;
            const dy = o.y + o.h / 2 - cy;
            const dist = Math.hypot(dx, dy) || 1;
            return {
              x: (dx / dist) * far,
              y: (dy / dist) * far,
              r: dx >= 0 ? 7 : -7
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

        titleLines.forEach((line, i) => {
          tl.to(
            line,
            {
              x: i % 2 === 0 ? -24 : 24,
              ease: 'power2.inOut',
              duration: 0.9
            },
            0.05
          );
        });

        return () => {
          ScrollTrigger.removeEventListener('refreshInit', measureHero);
        };
      });
    }
  }

  // -------------------------------------------------------------------------
  // 5. Universal GSAP ScrollTrigger.batch untuk SEMUA .reveal-on-scroll & .reveal-row
  //    (Membuat setiap kartu, tabel, beasiswa, checklist & FAQ beneran hidup!)
  // -------------------------------------------------------------------------
  const batchRevealSelector =
    '.reveal-on-scroll:not([data-ypia-grow]):not([data-ypia-fan] > *), .reveal-text:not([data-ypia-split])';

  const revealTargets = $$(batchRevealSelector).filter(isBelowFold);
  if (revealTargets.length) {
    gsap.set(revealTargets, { y: 44, scale: 0.965, autoAlpha: 0 });
    ScrollTrigger.batch(revealTargets, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.82,
          ease: 'power3.out',
          stagger: 0.08,
          clearProps: 'transform'
        })
    });
  }

  // Pantau tabel biaya dinamis (#fee-master-tbody) untuk staggered row reveal
  const feeBody = $('#fee-master-tbody');
  if (feeBody) {
    const animateRows = () => {
      const rows = $$('tr', feeBody);
      if (!rows.length || feeBody.dataset.ypiaAnimated) return;
      feeBody.dataset.ypiaAnimated = '1';
      gsap.set(rows, { x: -24, autoAlpha: 0 });
      ScrollTrigger.create({
        trigger: feeBody,
        start: 'top 88%',
        once: true,
        onEnter: () =>
          gsap.to(rows, {
            x: 0,
            autoAlpha: 1,
            duration: 0.62,
            ease: 'power3.out',
            stagger: 0.07,
            clearProps: 'transform'
          })
      });
    };
    animateRows();
    const moFee = new MutationObserver(() => {
      animateRows();
      if (feeBody.dataset.ypiaAnimated) {
        moFee.disconnect();
        ScrollTrigger.refresh();
      }
    });
    moFee.observe(feeBody, { childList: true });
  }

  // -------------------------------------------------------------------------
  // 6. Scrubbed Stack-Section Arrival (Berasa "naik & membuka" saat scroll)
  // -------------------------------------------------------------------------
  $$('.stack-section').forEach((sec) => {
    gsap.fromTo(
      sec,
      { scale: 0.975, transformOrigin: '50% 0%' },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: sec,
          start: 'top 96%',
          end: 'top 52%',
          scrub: true
        }
      }
    );
  });

  // -------------------------------------------------------------------------
  // 7. Editorial SplitText Masked Line Reveal
  // -------------------------------------------------------------------------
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
                yPercent: 110,
                duration: 0.78,
                ease: 'power3.out',
                stagger: 0.07
              })
          });
        });
      },
      '0px 0px -4% 0px'
    );
  }

  // -------------------------------------------------------------------------
  // 8. Codecuy-Style Interactive 5-Jenjang Showcase Panel Transition
  // -------------------------------------------------------------------------
  const unitPanel = $('#hero-unit-panel');
  if (unitPanel) {
    let firstLoad = true;
    const panelObserver = new MutationObserver(() => {
      if (firstLoad) {
        firstLoad = false;
        return;
      }
      gsap.fromTo(
        unitPanel,
        { y: 16, scale: 0.985, autoAlpha: 0.2 },
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'transform'
        }
      );
    });
    panelObserver.observe(unitPanel, { childList: true });
  }

  // -------------------------------------------------------------------------
  // 9. Codecuy-Style Smooth FAQ Accordion & Auto-Pause Marquee
  // -------------------------------------------------------------------------
  document.addEventListener(
    'toggle',
    (e) => {
      const detail = e.target;
      if (!detail || !detail.matches || !detail.matches('details.faq-detail') || !detail.open) return;
      const content = Array.from(detail.children).filter((el) => el.tagName !== 'SUMMARY');
      if (!content.length) return;
      gsap.fromTo(
        content,
        { y: -10, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.34, ease: 'power2.out', stagger: 0.04, clearProps: 'transform' }
      );
    },
    true
  );

  $$('.ypia-marquee-wrap').forEach((wrap) => {
    const track = $('.ypia-marquee-track', wrap);
    if (!track) return;
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        track.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
      });
    }).observe(wrap);
  });

  // -------------------------------------------------------------------------
  // 10. Scrubbed PPDB Timeline Line (Adaptasi Crumbo .steps)
  // -------------------------------------------------------------------------
  $$('[data-ypia-steps]').forEach((track) => {
    const line = $('.ypia-steps-line', track);
    const steps = $$('.ypia-step', track);
    if (!line || !steps.length) return;

    onNear(track, () => {
      const positions = steps.map((st) =>
        Math.min(0.86, Math.max(0, st.offsetTop / (track.offsetHeight || 1)))
      );

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top 82%',
          end: 'bottom 66%',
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
          { y: 36, scale: 0.95, autoAlpha: 0 },
          { y: 0, scale: 1, autoAlpha: 1, ease: 'power3.out', duration: 0.2 },
          positions[idx]
        );
      });
    });
  });

  // -------------------------------------------------------------------------
  // 11. Desktop Fan-Out Scrub + Mobile Stagger untuk Grid Dinamis (#unit & #profil)
  // -------------------------------------------------------------------------
  const wiredFans = new WeakSet();
  const wireFanGrid = (wrap) => {
    if (!wrap || wiredFans.has(wrap)) return;
    const cards = Array.from(wrap.children).filter((el) => el.matches('article, .nextra-card'));
    if (cards.length < 2) return;
    wiredFans.add(wrap);

    onNear(wrap, () => {
      const mm = gsap.matchMedia();
      // Desktop: Fan-out scrub tegas
      mm.add('(min-width: 900px)', () => {
        const computeOffsets = () => {
          const mid = wrap.offsetWidth / 2;
          return cards.map((card) => {
            const center = card.offsetLeft + card.offsetWidth / 2;
            return {
              x: (mid - center) * 0.55,
              r: ((center - mid) / (wrap.offsetWidth || 1)) * 8
            };
          });
        };

        let vals = computeOffsets();
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: 'top 94%',
            end: 'top 35%',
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
            { x: () => vals[i].x, rotation: () => vals[i].r, y: 64, autoAlpha: 0.5 },
            { x: 0, rotation: 0, y: 0, autoAlpha: 1, ease: 'power2.inOut', duration: 1, clearProps: 'transform' },
            0
          );
        });
      });

      // Mobile/Tablet: Staggered pop-up tegas saat masuk viewport
      mm.add('(max-width: 899px)', () => {
        gsap.set(cards, { y: 40, scale: 0.96, autoAlpha: 0 });
        ScrollTrigger.batch(cards, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              scale: 1,
              autoAlpha: 1,
              duration: 0.72,
              ease: 'power3.out',
              stagger: 0.08,
              clearProps: 'transform'
            })
        });
      });
    });
  };

  $$('[data-ypia-fan]').forEach((wrap) => {
    wireFanGrid(wrap);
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
  // 12. Clip-Path Grow Card (Adaptasi Crumbo [data-grow])
  // -------------------------------------------------------------------------
  $$('[data-ypia-grow]').forEach((card) => {
    if (!isBelowFold(card)) return;
    onNear(card, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: card,
          start: 'top 95%',
          end: 'top 46%',
          scrub: true
        }
      });
      tl.fromTo(
        card,
        { clipPath: 'inset(10% 12% 10% 12% round 34px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 20px)', ease: 'power2.out', duration: 1 },
        0
      );
      tl.set(card, { clearProps: 'clipPath' });
    });
  });

  // -------------------------------------------------------------------------
  // 13. Refresh setelah Web Fonts selesai dimuat
  // -------------------------------------------------------------------------
  if (document.fonts && document.fonts.status !== 'loaded') {
    document.fonts.ready.then(() => {
      updateStick();
      ScrollTrigger.refresh();
    });
  }
})();
