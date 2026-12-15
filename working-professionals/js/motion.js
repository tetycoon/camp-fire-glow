/* =========================================================
   Motion layer for the Working Professionals page. No libraries.
   Cards, tabs, demo, slider and FAQ behaviour live in the shared
   /ai-landing-shared/main.js; registration and Razorpay in js/main.js.
   Nothing here reads or changes form data.
   ========================================================= */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var motion = 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Reveal helpers ---- */
  function play(el, i) {
    var d = Math.min(i, 7) * 75;
    el.style.setProperty('--d', d + 'ms');
    el.classList.add('rv', 'in');
    // Drop the helper classes once every inner pop has finished, so hover states take over.
    setTimeout(function () {
      el.classList.remove('rv', 'in', 'rv-left', 'rv-zoom', 'rv-title');
      el.style.removeProperty('--d');
    }, d + 1300);
  }

  /* ---- Scroll reveal ---- */
  var track = $('#ptrack');
  var shownCards = function () { return all('.pcard:not(.is-hidden)'); };

  if (motion) {
    var GROUPS = [
      ['.eyebrow, [data-reveal]:not(.ticks):not(.demo-window):not(.ba), .problems-hint, .seen, .tabs, .pcard:not(.is-hidden), .tl-step', ''],
      ['[data-title]', 'rv-title'],
      ['.ticks li', 'rv-left'],
      ['.pain-answer, .demo-window, .ba', 'rv-zoom']
    ];
    var revealer = new IntersectionObserver(function (entries) {
      // Only what arrives together is staggered, so single items on phones never wait.
      entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
        revealer.unobserve(e.target);
        play(e.target, i);
      });
      // The huge top margin counts anything already scrolled past as reached (End key, fast flings).
    }, { rootMargin: '99999px 0px -8% 0px' });

    // Read every position first, then write. Anything already on screen is left alone.
    var below = function (el) { return el.getBoundingClientRect().top > window.innerHeight * 0.92; };
    var queue = [];
    GROUPS.forEach(function (g) { all(g[0]).forEach(function (el) { if (below(el)) queue.push([el, g[1]]); }); });
    queue.forEach(function (q) {
      q[0].classList.add('rv');
      if (q[1]) q[0].classList.add(q[1]);
      revealer.observe(q[0]);
    });

    // Switching tab (click or arrow keys) replays the card entrance.
    if (track) new MutationObserver(function () { shownCards().forEach(play); })
      .observe(track, { attributes: true, attributeFilter: ['aria-labelledby'] });

    /* ---- Before/after slider: one small nudge to show that it moves ---- */
    var ba = $('#ba');
    if (ba) {
      var touched = false;
      ['pointerdown', 'keydown'].forEach(function (ev) { ba.addEventListener(ev, function () { touched = true; }, true); });
      var nudge = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        nudge.disconnect();
        var start = null;
        setTimeout(function () {
          requestAnimationFrame(function step(now) {
            if (touched) return;
            if (start === null) start = now;
            var t = clamp((now - start) / 2000);
            ba.style.setProperty('--pos', 50 - Math.sin(t * Math.PI * 2) * 13 * (1 - t * 0.35) + '%');
            if (t < 1) requestAnimationFrame(step); else ba.style.setProperty('--pos', '50%');
          });
        }, 900);
      }, { threshold: 0.5 });
      nudge.observe(ba);
    }
  }

  /* ---- Demo: keep the prompt box at its full height so typing never moves the page ---- */
  var box = $('.dw-typed');
  function reserveDemo() {
    if (!box) return;
    var copy = box.cloneNode(true);
    copy.querySelector('#demo-typed').textContent = box.querySelector('.sr-only').textContent;
    copy.style.cssText = 'position:absolute;visibility:hidden;min-height:0;width:' + box.offsetWidth + 'px';
    box.parentNode.appendChild(copy);
    var h = copy.offsetHeight;
    copy.remove();
    box.style.minHeight = h + 'px';
  }
  reserveDemo();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserveDemo);

  /* ---- Scroll: progress bar, active section, agenda timeline ---- */
  var header = $('.site-header');
  var bar = document.createElement('div');
  bar.className = 'scroll-bar';
  bar.setAttribute('aria-hidden', 'true');
  header.appendChild(bar);

  var links = all('.main-nav a').map(function (a) { return { a: a, section: $(a.getAttribute('href')) }; });
  var line = $('.tl-line'), fill = $('.tl-fill');
  var steps = all('.tl-step').map(function (el) { return { el: el, dot: el.querySelector('.tl-dot') }; });
  var ticking = false;

  function onScroll() {
    ticking = false;
    var vh = window.innerHeight, mark = vh * 0.4, reach = vh * 0.7;
    var max = root.scrollHeight - vh, y = window.pageYOffset;
    var current = null;
    links.forEach(function (l) {
      var r = l.section.getBoundingClientRect();
      if (r.top <= mark && r.bottom > mark) current = l;
    });
    var tl = line.getBoundingClientRect();
    var reached = steps.map(function (s) { return s.dot.getBoundingClientRect().top <= reach; });

    bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0) + ')';
    links.forEach(function (l) {
      l.a.classList.toggle('active', l === current);
      if (l === current) l.a.setAttribute('aria-current', 'true'); else l.a.removeAttribute('aria-current');
    });
    if (motion) {
      fill.style.transform = 'scaleY(' + clamp((reach - tl.top) / tl.height) + ')';
      steps.forEach(function (s, i) { s.el.classList.toggle('wait', !reached[i]); });
    }
  }
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }

  function measureScrollbar() {
    if (!document.body.classList.contains('modal-open')) root.style.setProperty('--sbw', window.innerWidth - root.clientWidth + 'px');
  }
  var lastWidth = window.innerWidth;
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', function () {
    measureScrollbar();
    requestTick();
    if (window.innerWidth !== lastWidth) { lastWidth = window.innerWidth; reserveDemo(); }
  });
  measureScrollbar();
  onScroll();

  /* ---- Mobile menu: js/main.js opens and closes it; also close on an outside tap ---- */
  var toggle = $('.menu-toggle'), nav = $('#nav');
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) toggle.click();
  });

  /* ---- "Join" links open the popup (js/main.js). Tell the shared script not to also scroll
          the page to Pricing behind it. If the popup is unavailable, the normal link still works. ---- */
  document.body.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-cta]');
    if (a && e.defaultPrevented) a.setAttribute('data-todo', '');
  });
})();
