/* =====================================================
   animation.js  |  Scroll animations - The Aryan School
   Load AFTER main.js:  <script src="js/animation.js"></script>
   HTML me kuch change nahi karna, sab kuch niche REVEALS table se chalta hai.
   ===================================================== */
(() => {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 992px)');

  /* ---------------------------------------------------
     1. REVEAL TABLE
     [ selector, effect, { delay, stagger, dur } ]
     effects : fade-up | fade-down | fade-in | from-right | from-left
               zoom | zoom-in | wipe-right | wipe-left | wipe-up
     delay   : ms, text blocks ko ek ke baad ek lane ke liye
     stagger : ms, ek saath dikhne wale cards ke beech gap
     dur     : ms, animation ki duration
  --------------------------------------------------- */
  const REVEALS = [
    // Hero (page load par chalta hai)
    ['.hero .logo', 'fade-down', { delay: 0 }],
    ['.hero .apply-btn', 'fade-down', { delay: 150 }],
    ['.hero .badge-pill', 'fade-up', { delay: 200 }],
    ['.hero .word-top', 'fade-up', { delay: 320 }],
    ['.hero .word-box', 'wipe-right', { delay: 600, dur: 900 }],
    ['.hero .slider', 'wipe-left', { delay: 300, dur: 1400 }],
    ['.hero .dots', 'fade-in', { delay: 1000 }],
    ['.hero .about-line', 'wipe-right', { delay: 400 }],
    ['.hero .about p', 'fade-up', { delay: 500 }],

    // Stats
    ['.stats li', 'fade-up', { stagger: 120 }],

    // About boarding life
    ['.boarding .kicker', 'fade-up'],
    ['.boarding h2', 'fade-up', { delay: 100 }],
    ['.boarding .intro', 'fade-up', { delay: 200 }],
    ['.b-card', 'zoom', { stagger: 130 }],

    // Boarding options
    ['.opt-sticky .eyebrow', 'fade-up'],
    ['.opt-sticky h2', 'fade-up', { delay: 100 }],
    ['.opt-sticky p', 'fade-up', { delay: 200 }],
    ['.opt-sticky .opt-btn', 'fade-up', { delay: 300 }],
    ['.opt-card', 'from-right', { dur: 1100 }],

    // Wellbeing
    ['.care .eyebrow', 'fade-up'],
    ['.care h2', 'fade-up', { delay: 100 }],
    ['.care-head p', 'fade-up', { delay: 200 }],
    ['.care-card', 'zoom', { stagger: 150 }],

    // Academic support
    ['.ac-text .eyebrow', 'fade-up'],
    ['.ac-text h2', 'fade-up', { delay: 100 }],
    ['.ac-text p', 'fade-up', { delay: 200 }],
    ['.ac-text .opt-btn', 'fade-up', { delay: 300 }],
    ['.ac-top figure', 'wipe-up', { stagger: 180, dur: 1000 }],
    ['.ac-card', 'fade-up', { stagger: 100 }],

    // Discover (marquee)
    ['.discover header h2', 'fade-up'],
    ['.discover header h3', 'fade-up', { delay: 100 }],
    ['.discover header p', 'fade-up', { delay: 200 }],
    ['.discover .marquee', 'fade-up', { stagger: 180 }],

    // Life skills
    ['.life-img', 'wipe-right', { dur: 1400 }],
    ['.life .eyebrow', 'fade-up', { delay: 150 }],
    ['.life h2', 'fade-up', { delay: 250 }],
    ['.life-inner > p', 'fade-up', { delay: 350, stagger: 120 }],
    ['.ls-card', 'fade-up', { stagger: 110 }],

    // Testimonials
    ['.voices .eyebrow', 'fade-up'],
    ['.voices h2', 'fade-up', { delay: 100 }],
    ['.v-intro', 'fade-up', { delay: 200 }],
    ['.vcard', 'zoom', { stagger: 150 }],
    ['.v-cta', 'fade-up'],

    // Admissions
    ['.admit-kicker', 'fade-up'],
    ['.admit h2', 'fade-up', { delay: 100 }],
    ['.admit-intro', 'fade-up', { delay: 200 }],
    ['.admit h3', 'fade-up', { delay: 300 }],
    ['.steps li', 'fade-up', { delay: 350, stagger: 110 }],
    ['.admit-btns .a-btn', 'fade-up', { delay: 200, stagger: 120 }],

    // FAQ
    ['.faq .eyebrow', 'fade-up'],
    ['.faq h2', 'fade-up', { delay: 100 }],
    ['.faq-left p', 'fade-up', { delay: 200 }],
    ['.faq-left .opt-btn', 'fade-up', { delay: 300 }],
    ['.faq-item', 'fade-up', { stagger: 90 }],

    // CTA + Footer
    ['.cta-kicker', 'fade-up'],
    ['.cta h2', 'fade-up', { delay: 100 }],
    ['.cta p', 'fade-up', { delay: 200 }],
    ['.cta-btn', 'zoom-in', { delay: 300 }],
    ['.foot-logo', 'zoom'],
    ['.foot-brand p', 'fade-up', { delay: 150 }],
    ['.foot-contact', 'fade-up', { delay: 100 }],
    ['.foot-bottom', 'fade-in'],
  ];

  /* ---------------------------------------------------
     2. Reveal engine
  --------------------------------------------------- */
  const SUPPORTED = 'IntersectionObserver' in window;
  const ordered = (a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);

  if (SUPPORTED && !reduceMotion) {
    const proxies = new Map(); // observed element -> reveal hone wale elements

    function reveal(els) {
      const count = {}; // ek saath dikhne wale group me position
      els.filter(el => el.hasAttribute('data-anim') && !el.classList.contains('is-in')).sort(ordered).forEach(el => {
        const group = el.dataset.group;
        const idx = (count[group] = (count[group] ?? -1) + 1);
        const delay = Number(el.dataset.d) + idx * Number(el.dataset.stagger);
        const dur = parseFloat(el.style.getPropertyValue('--dur')) || 900;

        el.style.transitionDelay = delay + 'ms';
        void el.offsetWidth; // initial state paint ho chuka ho
        el.classList.add('is-in');

        // animation ke baad attributes hata do: hover effects wapas normal
        setTimeout(() => {
          el.removeAttribute('data-anim');
          el.removeAttribute('data-d');
          el.removeAttribute('data-stagger');
          el.removeAttribute('data-group');
          el.classList.remove('is-in');
          el.style.removeProperty('transition-delay');
          el.style.removeProperty('--dur');
          if (!el.getAttribute('style')) el.removeAttribute('style');
        }, dur + delay + 1300);
      });
    }

    const io = new IntersectionObserver(entries => {
      const els = [];
      entries.filter(e => e.isIntersecting).forEach(e => {
        els.push(...(proxies.get(e.target) || []));
        io.unobserve(e.target);
      });
      reveal(els);
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    REVEALS.forEach(([selector, effect, opt = {}]) => {
      document.querySelectorAll(selector).forEach(el => {
        if (el.hasAttribute('data-anim')) return;
        el.dataset.anim = effect;
        el.dataset.d = opt.delay || 0;
        el.dataset.stagger = opt.stagger || 0;
        el.dataset.group = selector;
        if (opt.dur) el.style.setProperty('--dur', opt.dur + 'ms');

        // wipe (clip-path) wale element ko browser "invisible" maanta hai,
        // isliye uska parent observe karte hain
        const target = effect.startsWith('wipe') ? el.parentElement : el;
        if (!proxies.has(target)) proxies.set(target, []);
        proxies.get(target).push(el);
        io.observe(target);
      });
    });

    // safety net: koi element reveal hone se reh jaye to 3s baad dikha do
    setTimeout(() => {
      const left = [];
      proxies.forEach((els, target) => {
        const r = target.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) { left.push(...els); io.unobserve(target); }
      });
      reveal(left);
    }, 3000);
  }

  /* ---------------------------------------------------
     3. Stats counter (25+, 12, 9:1, 24/7)
  --------------------------------------------------- */
  const stats = document.querySelector('.stats');
  if (stats && SUPPORTED && !reduceMotion) {
    const items = [...stats.querySelectorAll('strong')].filter(el => !el.hasAttribute('data-no-counter')).map(el => {
      const final = el.textContent.trim();
      el.setAttribute('aria-label', final);
      el.textContent = final.replace(/\d+/g, '0'); // 0 se shuru
      return { el, final, nums: final.match(/\d+/g).map(Number) };
    });

    const run = ({ el, final, nums }) => {
      const start = performance.now(), D = 1800;
      const step = now => {
        const p = Math.min((now - start) / D, 1);
        const e = 1 - Math.pow(1 - p, 3);
        let i = 0;
        el.textContent = final.replace(/\d+/g, () => Math.round(nums[i++] * e));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const counterIO = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      items.forEach(run);
      counterIO.disconnect();
    }, { threshold: 0.35 });
    counterIO.observe(stats);
  }

  /* ---------------------------------------------------
     4. Scroll loop: progress bar + image parallax
  --------------------------------------------------- */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  const parallaxImgs = [...document.querySelectorAll('.life-img img, .ac-top figure img')];
  let ticking = false;

  function update() {
    ticking = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;

    const on = desktop.matches && !reduceMotion;
    parallaxImgs.forEach(img => {
      if (!on) {
        if (img.hasAttribute('data-parallax')) {
          img.removeAttribute('data-parallax');
          img.style.removeProperty('translate');
        }
        return;
      }
      img.setAttribute('data-parallax', '');
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      img.style.translate = `0 ${(-p * r.height * 0.06).toFixed(1)}px`;
    });
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  /* ---------------------------------------------------
     5. Enquiry drawer: page scroll karte hi band
  --------------------------------------------------- */
  const drawer = document.getElementById('enquiry');
  if (drawer) {
    let openY = 0;
    new MutationObserver(() => {
      if (drawer.classList.contains('open')) openY = scrollY;
    }).observe(drawer, { attributes: true, attributeFilter: ['class'] });

    addEventListener('scroll', () => {
      if (drawer.classList.contains('open') && Math.abs(scrollY - openY) > 40) {
        drawer.classList.remove('open');
      }
    }, { passive: true });
  }
})();