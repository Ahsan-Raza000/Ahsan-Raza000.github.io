/* Interactions. Everything is progressive: content stays visible if a CDN library fails to load. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  $('#year').textContent = new Date().getFullYear();

  /* theme */
  $('#theme').addEventListener('click', () => {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : !matchMedia('(prefers-color-scheme: light)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    dispatchEvent(new Event('themechange'));
  });

  /* mobile menu */
  const menu = $('#menu'), burger = $('#burger');
  const setMenu = (open) => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* copy email */
  const copy = $('#copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.dataset.email); copy.textContent = 'Copied ✓'; }
    catch (e) { copy.textContent = 'Press Ctrl+C'; getSelection().selectAllChildren(copy.previousElementSibling); }
    setTimeout(() => (copy.textContent = 'Copy'), 2000);
  });

  /* scroll progress + active nav link */
  const bar = $('.progress');
  const links = $$('a', menu);
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max ? scrollY / max : 0})`;
    let current = '';
    $$('main section[id]').forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) current = s.id; });
    links.forEach((a) => a.classList.toggle('active', a.hash === `#${current}`));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* card spotlight */
  $$('.tile, .panel, .skill').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  if (reduced) return;

  /* smooth scrolling */
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: -20 } });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    lenis?.on('scroll', ScrollTrigger.update);

    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('.line > span', { yPercent: 110, duration: 1.2, stagger: 0.12 })
      .from('[data-hero]', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.08, clearProps: 'all' }, '-=0.8');

    $$('.split').forEach((h) => gsap.from(h, {
      clipPath: 'inset(0 0 100% 0)', y: 50, duration: 1.1, ease: 'power4.out',
      scrollTrigger: { trigger: h, start: 'top 88%', once: true },
    }));

    $$('.reveal, .tile').forEach((el) => gsap.from(el, {
      y: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out', clearProps: 'all',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    }));

    $$('.case').forEach((c) => {
      gsap.from($('.stage', c), {
        clipPath: 'inset(12% 12% 12% 12% round 22px)', autoAlpha: 0, duration: 1.2, ease: 'power3.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: c, start: 'top 82%', once: true },
      });
      gsap.from($('.info', c).children, {
        y: 30, autoAlpha: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out', clearProps: 'all',
        scrollTrigger: { trigger: c, start: 'top 72%', once: true },
      });
      // a CSS variable, so GSAP never touches the images' own rotate and hover transforms
      gsap.fromTo($('.stage', c), { '--py': '16px' }, {
        '--py': '-16px', ease: 'none',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    gsap.fromTo('.timeline', { '--line-p': 0 }, {
      '--line-p': 1, ease: 'none',
      scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: true },
    });

    $$('[data-count]').forEach((el) => {
      const end = +el.dataset.count, o = { v: end > 100 ? end - 24 : 0 };
      gsap.to(o, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)),
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });

    gsap.from('.footer .big', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    $$('details').forEach((d) => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
    addEventListener('load', () => ScrollTrigger.refresh());
  }

  if (!fine) return;

  /* custom cursor */
  const cursor = $('.cursor');
  addEventListener('pointermove', (e) => {
    cursor.classList.add('on');
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    cursor.classList.toggle('big', !!e.target.closest('a, button, summary'));
  }, { passive: true });
  document.addEventListener('mouseleave', () => cursor.classList.remove('on'));

  /* magnetic buttons */
  $$('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    el.addEventListener('pointerleave', () => (el.style.translate = ''));
  });

  /* 3D tilt on project stages */
  $$('.stage').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1100px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
    });
    el.addEventListener('pointerleave', () => (el.style.transform = ''));
  });
})();
