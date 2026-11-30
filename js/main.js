/* Dra. Mariana Seerig — interações e animações */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var animate = hasGsap && !reduce;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var header = document.querySelector('[data-header]');
  var lenis = null;

  if (!hasGsap) root.classList.remove('anim');
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis (scroll suave só com mouse) ---------- */
  if (animate && finePointer && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function headerH() { return header ? header.offsetHeight : 0; }

  /* ---------- Âncoras ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      if (lenis) lenis.scrollTo(el, { offset: id === '#topo' ? 0 : -headerH() + 1 });
      else {
        var y = el.getBoundingClientRect().top + window.scrollY - (id === '#topo' ? 0 : headerH() - 1);
        window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
      }
    });
  });

  /* ---------- Header: fundo ao rolar, esconde ao descer ---------- */
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    if (!root.classList.contains('menu-open')) header.classList.toggle('is-hidden', y > lastY && y > 400);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* nav ativa */
  var navLinks = document.querySelectorAll('.nav a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (l) { l.classList.toggle('is-current', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['sobre', 'especialidades', 'como-funciona', 'resultados', 'contato'].forEach(function (id) {
      var s = document.getElementById(id); if (s) secObs.observe(s);
    });
  }

  /* ---------- Menu mobile ---------- */
  var burger = document.querySelector('[data-burger]');
  var menu = document.querySelector('[data-menu]');
  function openMenu() {
    menu.hidden = false;
    root.classList.add('menu-open');
    header.classList.remove('is-hidden');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Fechar menu');
    if (lenis) lenis.stop();
    if (animate) gsap.fromTo('.menu__nav a', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .06, ease: 'power3.out' });
  }
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    root.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menu');
    if (lenis) lenis.start();
  }
  if (burger) burger.addEventListener('click', function () { menu.hidden ? openMenu() : closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  matchMedia('(min-width: 1024px)').addEventListener('change', function (m) { if (m.matches) closeMenu(); });

  /* ---------- WhatsApp flutuante (após o hero) ---------- */
  var wa = document.querySelector('[data-wa]');
  var hero = document.querySelector('.hero');
  if (wa && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { wa.classList.toggle('is-visible', !en[0].isIntersecting); }, { threshold: .15 }).observe(hero);
  } else if (wa) wa.classList.add('is-visible');

  /* ---------- Especialidades: áreas ↔ mosaico ---------- */
  var mosaic = document.querySelector('[data-mosaic]');
  var areas = document.querySelectorAll('[data-area]');
  function setArea(i, focus) {
    if (!mosaic) return;
    mosaic.classList.toggle('is-focus', !!focus);
    mosaic.querySelectorAll('[data-tile]').forEach(function (t) { t.classList.toggle('is-active', t.getAttribute('data-tile') === String(i)); });
    areas.forEach(function (a) { a.classList.toggle('is-active', focus && a.getAttribute('data-area') === String(i)); });
  }
  areas.forEach(function (a) {
    var i = a.getAttribute('data-area');
    a.addEventListener('mouseenter', function () { setArea(i, true); });
    a.addEventListener('mouseleave', function () { setArea(i, false); });
  });

  /* ---------- Lightbox ---------- */
  var lb = document.querySelector('[data-lightbox]');
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-gallery] .gallery__item'));
  var lbImg = lb && lb.querySelector('[data-lb-img]');
  var lbCap = lb && lb.querySelector('[data-lb-cap]');
  var cur = 0;
  function show(i) {
    cur = (i + items.length) % items.length;
    var img = items[cur].querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = (cur + 1) + ' / ' + items.length;
  }
  if (lb && lb.showModal) {
    items.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); lb.showModal(); if (lenis) lenis.stop(); });
    });
    lb.querySelector('[data-lb-close]').addEventListener('click', function () { lb.close(); });
    lb.querySelector('[data-lb-prev]').addEventListener('click', function () { show(cur - 1); });
    lb.querySelector('[data-lb-next]').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    lb.addEventListener('close', function () { if (lenis) lenis.start(); items[cur].focus(); });
  }

  /* ---------- Ano ---------- */
  var yEl = document.querySelector('[data-year]');
  if (yEl) yEl.textContent = new Date().getFullYear();

  /* ======================================================================
     Animações
     ====================================================================== */
  if (!animate) return;

  /* split de títulos em palavras (preserva <em> e <br>) */
  function splitWords(el) {
    var out = [];
    function walk(node, parent) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = p;
            w.appendChild(wi); frag.appendChild(w); out.push(wi);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.classList.contains('shimmer')) {
          var w2 = document.createElement('span'); w2.className = 'w';
          n.parentNode.insertBefore(w2, n); w2.appendChild(n); n.classList.add('wi'); out.push(n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    }
    walk(el);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    return out;
  }

  /* Hero */
  var heroTitle = document.querySelector('.hero__title');
  var heroWords = splitWords(heroTitle);
  var heroImg = document.querySelector('[data-hero-media] img');
  var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero__media .arch', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.6, ease: 'expo.inOut' }, .1)
    .from(heroImg, { yPercent: 14, opacity: 0, duration: 1.8, ease: 'expo.out' }, .55)
    .from('.hero__media .arch__ring', { scale: 0, opacity: 0, duration: 1, ease: 'back.out(1.7)' }, 1.3)
    .from('.orb', { opacity: 0, scale: .6, duration: 2.4, ease: 'power2.out' }, .2)
    .fromTo('.header__inner > *', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .08, clearProps: 'transform,opacity' }, .6)
    .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 1 }, .7)
    .from(heroWords, { yPercent: 115, duration: 1.4, stagger: .07 }, .75)
    .to('[data-hero-fade]:not(.hero__eyebrow)', {
      opacity: 1, y: 0, duration: 1.1, stagger: .1,
      onComplete: function () { document.querySelectorAll('[data-hero-fade]').forEach(function (e) { e.classList.add('is-in'); e.style.cssText = ''; }); }
    }, 1.15);

  /* spotlight dourado seguindo o mouse */
  var spot = document.querySelector('[data-spotlight]');
  if (spot && finePointer) {
    spot.addEventListener('pointermove', function (e) {
      var r = spot.getBoundingClientRect();
      spot.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      spot.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  /* CTA: figura sobe levemente com o scroll */
  if (document.querySelector('.cta__photo')) {
    gsap.fromTo('.cta__photo', { yPercent: 8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'center center', scrub: true } });
    gsap.from('.cta__figure .arch', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.cta', start: 'top 70%', once: true } });
  }

  /* faixas deslizam levemente com o scroll */
  var ribbons = document.querySelector('.ribbons');
  if (ribbons) {
    gsap.fromTo('.ribbon--front', { x: 90 }, { x: -90, ease: 'none', scrollTrigger: { trigger: ribbons, start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* parallax de saída do hero */
  gsap.to(heroImg, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  if (matchMedia('(min-width: 1024px)').matches) gsap.to('.hero__body', { y: -60, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

  /* títulos com split */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    if (el === heroTitle) return;
    var words = splitWords(el);
    gsap.from(words, {
      yPercent: 115, duration: 1.2, stagger: .06, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });

  /* reveal em lote */
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: function (batch) {
      gsap.to(batch, {
        opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: .09, ease: 'power3.out', overwrite: true,
        onComplete: function () { batch.forEach(function (b) { b.classList.add('is-in'); gsap.set(b, { clearProps: 'opacity,transform,filter' }); }); }
      });
    }
  });

  /* imagens com máscara: revela de baixo e zoom 1.14 → 1 */
  document.querySelectorAll('.img-grow').forEach(function (box) {
    var img = box.querySelector('img');
    gsap.fromTo(box, { clipPath: 'inset(18% 8% 0% 8% round 28px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none',
      scrollTrigger: { trigger: box, start: 'top 92%', end: 'top 35%', scrub: .6 }
    });
    gsap.fromTo(img, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* parallax simples */
  document.querySelectorAll('.parallax').forEach(function (el) {
    var s = parseFloat(el.getAttribute('data-speed')) || 6;
    gsap.fromTo(el, { yPercent: -s }, { yPercent: s, ease: 'none', scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* mosaico entra em cascata */
  gsap.from('.mosaic__col', {
    y: 60, opacity: 0, duration: 1.2, stagger: .12, ease: 'power3.out', clearProps: 'opacity,transform',
    scrollTrigger: { trigger: '.chapter--alt', start: 'top 80%', once: true }
  });

  /* citação: palavras acendem com o scroll */
  var quote = document.querySelector('[data-scrub-words] p');
  if (quote) {
    var qWords = splitWords(quote);
    gsap.fromTo(qWords, { opacity: .14 }, {
      opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: { trigger: quote, start: 'top 80%', end: 'bottom 45%', scrub: .5 }
    });
  }

  /* seções escuras abrindo como cortina */
  var desktop = matchMedia('(min-width: 768px)').matches;
  document.querySelectorAll('[data-curtain]').forEach(function (sec) {
    var inner = sec.firstElementChild;
    var endR = 0;
    gsap.fromTo(inner, { clipPath: 'inset(6% 4% 6% 4% round 44px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round ' + endR + 'px)', ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top 25%', scrub: .6 }
    });
  });

  /* linha dos passos */
  var line = document.querySelector('[data-line]');
  if (line) {
    var vertical = matchMedia('(max-width: 1023px)').matches;
    gsap.to(line, {
      scaleX: 1, scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '[data-steps]', start: 'top 75%', end: 'bottom 55%', scrub: .6 }
    });
    gsap.from('.step__n', {
      scale: .6, opacity: 0, duration: .9, stagger: .2, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: '[data-steps]', start: 'top 80%', once: true }
    });
  }

  /* botões magnéticos */
  if (finePointer) {
    document.querySelectorAll('[data-magnetic]').forEach(function (b) {
      var xTo = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3.out' });
      var yTo = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3.out' });
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * .22);
        yTo((e.clientY - r.top - r.height / 2) * .3);
      });
      b.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
