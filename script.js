(function () {
  'use strict';

  var hasIO = 'IntersectionObserver' in window;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Mobile nav =====
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  function setMenu(open) {
    if (!navLinks || !navToggle) return;
    navLinks.classList.toggle('is-open', open);
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
  }
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('is-open'));
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) setMenu(false);
    });
  }

  // ===== Navbar background on scroll =====
  var nav = document.querySelector('.nav');
  function onNavScroll() {
    if (!nav) return;
    if ((window.pageYOffset || document.documentElement.scrollTop) > 40) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  }

  // ===== Carousels (services + case studies) =====
  document.querySelectorAll('.carousel__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var track = document.getElementById(btn.getAttribute('data-target'));
      if (!track) return;
      var card = track.firstElementChild;
      var step = card ? card.getBoundingClientRect().width + 22 : 320;
      var dx = step * Number(btn.getAttribute('data-dir'));
      if ('scrollBehavior' in document.documentElement.style) {
        track.scrollBy({ left: dx, behavior: 'smooth' });
      } else {
        track.scrollLeft += dx;
      }
    });
  });

  // ===== Accordions (Why Choose Us + FAQ) =====
  function initAccordion(id) {
    var root = document.getElementById(id);
    if (!root) return;
    root.querySelectorAll('.acc__head').forEach(function (head) {
      head.setAttribute('aria-expanded', head.parentElement.classList.contains('is-open') ? 'true' : 'false');
      head.addEventListener('click', function () {
        var item = head.parentElement;
        var open = item.classList.contains('is-open');
        root.querySelectorAll('.acc__item').forEach(function (i) {
          i.classList.remove('is-open');
          i.querySelector('.acc__head').setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          item.classList.add('is-open');
          head.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }
  initAccordion('faqAccordion');

  // ===== Carousel edge fades + arrow state =====
  document.querySelectorAll('.carousel').forEach(function (wrap) {
    var track = wrap.querySelector('.carousel__track');
    if (!track) return;
    var btns = document.querySelectorAll('.carousel__btn[data-target="' + track.id + '"]');
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var x = track.scrollLeft;
      var atStart = x <= 2, atEnd = x >= max - 2;
      wrap.classList.toggle('can-left', !atStart);
      wrap.classList.toggle('can-right', !atEnd);
      btns.forEach(function (b) {
        var dir = Number(b.getAttribute('data-dir'));
        b.setAttribute('aria-disabled', (dir < 0 ? atStart : atEnd) ? 'true' : 'false');
      });
    }
    track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  });

  // ===== Why Choose Us: auto-rotating features =====
  // Timing lives in CSS (--why-dur on .feats); the progress bar finishing advances the slide,
  // so pausing the bar (hover / focus / off-screen / hidden tab) pauses the rotation too.
  (function () {
    var list = document.getElementById('whyFeatures');
    if (!list) return;
    var feats = list.querySelectorAll('.feat');
    var slides = document.querySelectorAll('#whySlides .why__slide');
    var counter = document.getElementById('whyCurrent');
    var current = 0;

    function show(i) {
      current = (i + feats.length) % feats.length;
      for (var k = 0; k < feats.length; k++) {
        var on = k === current;
        feats[k].classList.remove('is-active');
        feats[k].setAttribute('aria-selected', on ? 'true' : 'false');
        if (slides[k]) slides[k].classList.toggle('is-active', on);
      }
      void feats[current].offsetWidth; // restart the progress animation
      feats[current].classList.add('is-active');
      if (counter) counter.textContent = '0' + (current + 1);
    }

    feats.forEach(function (f, i) {
      f.addEventListener('click', function () { show(i); });
      var bar = f.querySelector('.feat__progress i');
      if (bar) {
        var next = function () { if (f.classList.contains('is-active')) show(current + 1); };
        bar.addEventListener('animationend', next);
        bar.addEventListener('webkitAnimationEnd', next);
      }
    });

    var hover = false, focus = false, visible = !hasIO;
    function sync() {
      list.classList.toggle('is-paused', hover || focus || !visible || document.hidden || reduceMotion);
    }
    var media = document.querySelector('.why__media');
    [list, media].forEach(function (el) {
      if (!el) return;
      el.addEventListener('mouseenter', function () { hover = true; sync(); });
      el.addEventListener('mouseleave', function () { hover = false; sync(); });
    });
    list.addEventListener('focusin', function () { focus = true; sync(); });
    list.addEventListener('focusout', function () { focus = false; sync(); });
    document.addEventListener('visibilitychange', sync);
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting; sync();
      }, { threshold: 0.35 }).observe(list);
    }
    sync();
  })();

  // ===== Newsletter =====
  var newsForm = document.getElementById('newsForm');
  if (newsForm) {
    newsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = newsForm.querySelector('input');
      alert('Thanks for subscribing! (This is a demo — no email was sent.)');
      input.value = '';
    });
  }

  // ===== Fade-up reveal on scroll (with stagger inside groups) =====
  document.querySelectorAll('[data-reveal-group]').forEach(function (group) {
    group.querySelectorAll('[data-reveal]').forEach(function (el, i) {
      if (!el.getAttribute('data-reveal-delay')) el.setAttribute('data-reveal-delay', String(i * 90));
    });
  });

  var revealEls = document.querySelectorAll('[data-reveal]');
  if (!hasIO || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var d = Number(en.target.getAttribute('data-reveal-delay') || 0);
          var t = en.target;
          setTimeout(function () { t.classList.add('is-in'); }, d);
          revealIO.unobserve(t);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  }

  // ===== Count-up numbers =====
  function formatCount(el, val) {
    var decimals = Number(el.getAttribute('data-decimals') || 0);
    var suffix = el.getAttribute('data-suffix') || '';
    return (decimals ? val.toFixed(decimals) : String(Math.round(val))) + suffix;
  }
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var dur = 1600;
    var start = null;
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatCount(el, target * eased);
      if (p < 1) window.requestAnimationFrame(tick);
      else el.textContent = formatCount(el, target);
    }
    window.requestAnimationFrame(tick);
  }
  var countEls = document.querySelectorAll('[data-count]');
  if (!hasIO || reduceMotion) {
    countEls.forEach(function (el) { el.textContent = formatCount(el, parseFloat(el.getAttribute('data-count'))); });
  } else {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); countIO.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    countEls.forEach(function (el) { countIO.observe(el); });
  }

  // ===== Scroll-linked word highlight reveal (about text + CTA title) =====
  var scrollRevealEls = [];
  document.querySelectorAll('[data-scroll-reveal]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="sr-word">' + w + '</span>'; }).join(' ');
    scrollRevealEls.push({ el: el, words: el.querySelectorAll('.sr-word') });
  });

  function updateScrollReveal() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    scrollRevealEls.forEach(function (item) {
      var r = item.el.getBoundingClientRect();
      // 0 when element top is at 85% of viewport, 1 when its bottom passes 35%
      var startPx = vh * 0.85;
      var endPx = vh * 0.35;
      var progress = (startPx - r.top) / (startPx - endPx + r.height);
      var lit = Math.max(0, Math.min(1, progress)) * item.words.length;
      for (var i = 0; i < item.words.length; i++) {
        var local = Math.max(0, Math.min(1, lit - i));
        item.words[i].style.opacity = (0.18 + 0.82 * local).toFixed(3);
      }
    });
  }
  if (reduceMotion) {
    scrollRevealEls.forEach(function (item) {
      for (var i = 0; i < item.words.length; i++) item.words[i].style.opacity = '1';
    });
  }

  // ===== One rAF-throttled scroll handler (smoother on phones) =====
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onNavScroll();
      if (!reduceMotion && scrollRevealEls.length) updateScrollReveal();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('orientationchange', onScroll);
  onNavScroll();
  if (!reduceMotion) updateScrollReveal();

  window.addEventListener('load', function () { document.body.classList.add('loaded'); });
})();
