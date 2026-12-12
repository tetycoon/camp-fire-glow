/* =========================================================
   Shared Interactive Script for Dedicated AI Track Landing Pages
   (AI for Business & AI for Students)
   Bridges Register / Package CTAs to parent React AIMasterclassRegisterModal.
   ========================================================= */
(function () {
  'use strict';

  window.__ttReady = true;
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return window.matchMedia('(max-width: 767px)').matches; };
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var animate = hasGsap && !reduced;
  var lenis = null;

  if (animate) {
    gsap.registerPlugin(ScrollTrigger);
    root.classList.add('anim');
  } else {
    root.classList.remove('anim');
  }

  function safe(name, fn, critical) {
    try { fn(); }
    catch (err) {
      console.error('[landing] ' + name + ' failed:', err);
      if (critical) root.classList.remove('anim');
    }
  }

  var headerH = function () { var h = $('.site-header'); return h ? h.offsetHeight : 0; };
  var pad2 = function (n) { return n < 10 ? '0' + n : String(n); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  function initSmoothScroll() {
    if (animate && window.Lenis) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id === '#' || a.hasAttribute('data-todo')) {
        e.preventDefault();
        return;
      }
      var target = id === '#top' ? document.body : $(id);
      if (!target) return;
      e.preventDefault();

      if (lenis) {
        lenis.scrollTo(id === '#top' ? 0 : target, { offset: id === '#top' ? 0 : -headerH() - 8, duration: 1.2 });
      } else {
        var y = id === '#top' ? 0 : target.getBoundingClientRect().top + window.pageYOffset - headerH() - 8;
        window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      }
      if (id !== '#top') {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
      if (history.replaceState) history.replaceState(null, '', id === '#top' ? ' ' : id);
    });
  }

  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }

  var heroStarted = false;
  function heroIntro() {
    if (!animate || heroStarted) return;
    heroStarted = true;
    var tl = gsap.timeline();
    setTimeout(function () { if (tl.progress() < 1) tl.progress(1); }, 2500);
    tl.to('.hero .line-inner', { y: 0, duration: 0.9, ease: 'power4.out', stagger: 0.08 })
      .to('.hero-anim', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.15);
  }

  function initGallery() {
    var photos = $$('.gallery .ph');
    if (!photos.length) return;
    function show(el) { el.classList.add('is-in'); }
    if (!('IntersectionObserver' in window)) { photos.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    photos.forEach(function (el) { io.observe(el); });
  }

  function initTitles() {
    $$('[data-title]').forEach(function (el) {
      el.innerHTML = '<span class="line"><span class="line-inner">' + el.innerHTML + '</span></span>';
    });
    if (!animate) return;
    $$('[data-title]').forEach(function (el) {
      gsap.to(el.querySelector('.line-inner'), {
        y: 0, duration: 0.9, ease: 'power4.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
  }

  function initReveals() {
    if (!animate) return;
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true });
      }
    });
  }

  function initPain() {
    if (!animate || !$('.pain-answer')) return;
    gsap.fromTo('.pain-answer', { scale: 0.82, opacity: 0.25 }, {
      scale: 1, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: '.pain-answer', start: 'top 92%', end: 'top 50%', scrub: true }
    });
  }

  function initProblems() {
    var section = $('#problems');
    var track = $('#ptrack');
    var wrap = $('.ptrack-wrap');
    if (!section || !track) return;

    var cards = $$('.pcard', track);
    var tabs = $$('.tab', section);
    var seen = {};
    var seenCount = 0;
    var countEl = $('#seen-count');
    var barEl = $('#seen-bar');
    var status = $('#copy-status');
    var active = tabs[0] ? tabs[0].getAttribute('data-tab') : '';
    var totalCards = cards.length || 12;
    var pinST = null;
    var pinTween = null;

    function markSeen(card) {
      var n = card.getAttribute('data-num');
      if (seen[n]) return;
      seen[n] = true;
      seenCount++;
      if (countEl) countEl.textContent = pad2(seenCount);
      if (barEl) barEl.style.transform = 'scaleX(' + (seenCount / totalCards) + ')';
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) markSeen(en.target); });
      }, { threshold: 0.6 });
      cards.forEach(function (c) { io.observe(c); });
    }

    function setFlipped(card, on, moveFocus) {
      var front = $('.pcard-front', card);
      var back = $('.pcard-back', card);
      card.classList.toggle('is-flipped', on);
      if (front) { front.inert = on; front.setAttribute('aria-hidden', on ? 'true' : 'false'); }
      if (back) { back.inert = !on; back.setAttribute('aria-hidden', on ? 'false' : 'true'); }
      if (on) markSeen(card);
      if (moveFocus) {
        setTimeout(function () {
          var t = on ? $('.btn-copy', card) : $('.pcard-flip', card);
          if (t) t.focus({ preventScroll: true });
        }, 50);
      }
    }
    cards.forEach(function (card) {
      setFlipped(card, false, false);
      card.addEventListener('click', function (e) {
        if (e.target.closest('.btn-copy, .pcard-prompt')) return;
        var viaButton = !!e.target.closest('button');
        setFlipped(card, !card.classList.contains('is-flipped'), viaButton);
      });
    });

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function (resolve, reject) {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy') ? resolve() : reject(); } catch (err) { reject(err); }
        document.body.removeChild(ta);
      });
    }
    $$('.btn-copy', track).forEach(function (btn) {
      var label = $('span', btn);
      var use = $('use', btn);
      var timer;
      btn.addEventListener('click', function () {
        var text = $('.pcard-prompt', btn.closest('.pcard')).textContent.trim();
        copyText(text).then(function () {
          clearTimeout(timer);
          btn.classList.add('is-copied');
          if (label) label.textContent = 'Copied';
          if (use) use.setAttribute('href', '#i-check');
          if (status) status.textContent = 'Prompt copied';
          timer = setTimeout(function () {
            btn.classList.remove('is-copied');
            if (label) label.textContent = 'Copy prompt';
            if (use) use.setAttribute('href', '#i-copy');
            if (status) status.textContent = '';
          }, 1500);
        }).catch(function () {
          if (label) label.textContent = 'Select and copy';
        });
      });
    });

    var pinMQ = window.matchMedia('(min-width: 1024px) and (min-height: 680px)');
    function canPin() { return animate && pinMQ.matches; }

    function buildPin() {
      if (pinST) { pinST.kill(true); pinST = null; }
      if (pinTween) { pinTween.kill(); pinTween = null; }
      if (hasGsap) gsap.set(track, { x: 0 });

      section.classList.toggle('is-horizontal', canPin());
      if (!canPin()) return;

      var dist = function () { return Math.max(0, track.scrollWidth - wrap.clientWidth); };
      if (dist() < 40) return;

      pinTween = gsap.to(track, { x: function () { return -dist(); }, ease: 'none' });
      pinST = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: function () { return '+=' + dist(); },
        pin: true,
        scrub: 1,
        animation: pinTween,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        refreshPriority: 1
      });
      ScrollTrigger.sort();
    }

    function applyTab(name) {
      cards.forEach(function (c) {
        c.classList.toggle('is-hidden', c.getAttribute('data-tab') !== name);
        if (c.classList.contains('is-flipped')) setFlipped(c, false, false);
      });
      track.setAttribute('aria-labelledby', 'tab-' + name);
    }

    function selectTab(tab, focus) {
      var name = tab.getAttribute('data-tab');
      if (name === active) return;

      var y = window.pageYOffset;
      var wasInPin = pinST && y >= pinST.start - 2 && y <= pinST.end + 2;

      active = name;
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      applyTab(name);

      if (hasGsap) {
        buildPin();
        ScrollTrigger.refresh();
        if (wasInPin) scrollToY(pinST ? pinST.start : section.getBoundingClientRect().top + window.pageYOffset - headerH());
      }

      if (animate) {
        var visible = cards.filter(function (c) { return !c.classList.contains('is-hidden'); });
        gsap.fromTo(visible, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06, clearProps: 'opacity,transform' });
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); selectTab(next, true); }
      });
    });

    if (active) applyTab(active);
    if (hasGsap) {
      buildPin();
      var onChange = function () { buildPin(); ScrollTrigger.refresh(); };
      if (pinMQ.addEventListener) pinMQ.addEventListener('change', onChange);
      else if (pinMQ.addListener) pinMQ.addListener(onChange);
    }
  }

  function initDemo() {
    var typed = $('#demo-typed');
    var result = $('#demo-result');
    var replay = $('#demo-replay');
    if (!typed || !result) return;

    var full = typed.textContent;
    var parts = [$('.dw-label', result)].concat($$('.dw-block', result));
    var runId = 0;

    if (reduced) return;

    function reset() {
      typed.textContent = '';
      result.classList.add('is-building');
      parts.forEach(function (p) { if (p) p.classList.remove('is-in'); });
    }

    function play() {
      var id = ++runId;
      reset();
      var i = 0;
      (function typeNext() {
        if (id !== runId) return;
        if (i <= full.length) {
          typed.textContent = full.slice(0, i++);
          setTimeout(typeNext, 35);
        } else {
          parts.forEach(function (p, k) {
            if (p) setTimeout(function () { if (id === runId) p.classList.add('is-in'); }, 280 + k * 280);
          });
        }
      })();
    }

    reset();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { play(); io.disconnect(); }
      }, { threshold: 0.35 });
      io.observe($('.demo-window'));
    } else {
      play();
    }
    if (replay) replay.addEventListener('click', play);
  }

  function initSlider() {
    var ba = $('#ba');
    var handle = $('#ba-handle');
    if (!ba || !handle) return;

    var pos = 50;
    var dragging = false;

    function set(p) {
      pos = clamp(p, 0, 100);
      ba.style.setProperty('--pos', pos + '%');
      handle.setAttribute('aria-valuenow', Math.round(pos));
    }
    function fromEvent(e) {
      var r = ba.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    }

    ba.addEventListener('pointerdown', function (e) {
      dragging = true;
      try { ba.setPointerCapture(e.pointerId); } catch (err) {}
      fromEvent(e);
    });
    ba.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) {
      ba.addEventListener(ev, function () { dragging = false; });
    });

    handle.addEventListener('keydown', function (e) {
      var map = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -10, PageUp: 10 };
      if (e.key in map) { e.preventDefault(); set(pos + map[e.key]); }
      else if (e.key === 'Home') { e.preventDefault(); set(0); }
      else if (e.key === 'End') { e.preventDefault(); set(100); }
    });

    set(50);

    if (animate && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        var o = { p: 50 };
        gsap.timeline({ delay: 0.4, onUpdate: function () { if (!dragging) set(o.p); } })
          .to(o, { p: 34, duration: 0.7, ease: 'power2.inOut' })
          .to(o, { p: 64, duration: 0.9, ease: 'power2.inOut' })
          .to(o, { p: 50, duration: 0.6, ease: 'power2.inOut' });
      }, { threshold: 0.5 });
      io.observe(ba);
    }
  }

  function initTimeline() {
    if (!animate) return;
    gsap.to('.tl-fill', {
      scaleY: 1, ease: 'none',
      scrollTrigger: { trigger: '#timeline', start: 'top 65%', end: 'bottom 65%', scrub: true }
    });
    $$('.tl-step').forEach(function (step) {
      ScrollTrigger.create({
        trigger: step, start: 'top 65%',
        onEnter: function () { step.classList.add('is-active'); },
        onLeaveBack: function () { step.classList.remove('is-active'); }
      });
    });
  }

  function initFaq() {
    $$('.faq-q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.faq-item');
        var open = !item.classList.contains('open');
        item.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (hasGsap) setTimeout(function () { ScrollTrigger.refresh(); }, 480);
      });
    });
  }

  function initRegisterBridge() {
    if (document.body.getAttribute('data-no-bridge') === 'true') return;
    var embedEvent = document.body.getAttribute('data-embed-event') || 'OPEN_AI_MASTERCLASS_REGISTER';
    var trackId = document.body.getAttribute('data-track-id') || 'business';

    window.addEventListener('message', function (ev) {
      if (ev.origin !== window.location.origin) return;
      if (ev.data && ev.data.type === 'AI_TRACK_MODAL_STATE') {
        if (ev.data.open) { if (lenis) lenis.stop(); }
        else { if (lenis) lenis.start(); }
      }
    });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-register], #pricing [data-package]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      var pkg = btn.getAttribute('data-package') || '';
      var payload = {
        type: embedEvent,
        trackId: trackId,
        package: pkg,
        includePdfMaterial: pkg === 'class_doc'
      };
      if (window.parent !== window) {
        try { window.parent.postMessage(payload, window.location.origin); }
        catch (err) { window.parent.postMessage(payload, '*'); }
      } else {
        window.location.href = '/ai_masterclass/?register=true&track=' + encodeURIComponent(trackId);
      }
    }, true);
  }

  function initHeader() {
    var header = $('.site-header');
    if (!header) return;
    var onScroll = function () { header.classList.toggle('is-scrolled', window.pageYOffset > 10); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initStickyCta() {
    var bar = $('#sticky-cta');
    if (!bar || !('IntersectionObserver' in window) || !$('#hero') || !$('#pricing')) return;
    var link = $('a', bar);
    var heroIn = true, pricingIn = false;
    function update() {
      var show = !heroIn && !pricingIn;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      if (link) link.tabIndex = show ? 0 : -1;
    }
    new IntersectionObserver(function (en) { heroIn = en[0].isIntersecting; update(); }, { threshold: 0.05 }).observe($('#hero'));
    new IntersectionObserver(function (en) { pricingIn = en[0].isIntersecting; update(); }, { threshold: 0.2 }).observe($('#pricing'));
  }

  function initParallax() {
    if (!animate || isMobile()) return;
    $$('[data-speed]').forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-speed')) || 0.2;
      gsap.to(el, {
        '--py': (-400 * speed) + 'px', ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    });
  }

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  safe('smooth scroll', initSmoothScroll);
  safe('titles', initTitles, true);
  safe('problems', initProblems, true);
  safe('pain', initPain, true);
  safe('reveals', initReveals, true);
  safe('demo', initDemo);
  safe('slider', initSlider);
  safe('timeline', initTimeline, true);
  safe('faq', initFaq);
  safe('gallery', initGallery);
  safe('register bridge', initRegisterBridge);
  safe('header', initHeader);
  safe('sticky cta', initStickyCta);
  safe('parallax', initParallax);
  safe('hero intro', heroIntro, true);

  if (hasGsap) {
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
})();
