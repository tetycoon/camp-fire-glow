/* AI Vision Board 2027 — interactions & scroll choreography */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     CONFIG — paste your Razorpay payment links here before going live.
       payUrl        : link for the ₹99 masterclass seat
       payUrlToolkit : link for the ₹499 masterclass + resource toolkit
     While a link is empty, "Proceed to Payment" shows a notice instead
     of leaving the page.
  ------------------------------------------------------------------ */
  var CONFIG = { payUrl: "", payUrlToolkit: "" };

  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var desktop = window.matchMedia('(min-width: 901px)');
  doc.classList.add('js');

  /* ---------- registration pop-up ---------- */
  var rg = document.getElementById('register-modal');
  if (rg && typeof rg.showModal === 'function') {
    var rgForm = document.getElementById('rg-form');
    var rgErr = document.getElementById('rg-err');
    var rgAmt = document.getElementById('rg-amt');
    var rgKit = document.getElementById('rg-toolkit');
    var rgLast = null;
    var openRg = function (e) {
      if (e) e.preventDefault();
      rgLast = document.activeElement;
      rgErr.hidden = true;
      doc.classList.add('rg-open');
      rg.showModal();
    };
    var closeRg = function () { rg.close(); };
    rg.addEventListener('close', function () {
      doc.classList.remove('rg-open');
      if (rgLast && rgLast.focus) rgLast.focus({ preventScroll: true });
    });
    document.querySelectorAll('[data-register]').forEach(function (a) {
      a.addEventListener('click', openRg);
      a.setAttribute('aria-haspopup', 'dialog');
    });
    rg.querySelectorAll('[data-rg-close]').forEach(function (b) { b.addEventListener('click', closeRg); });
    // click on the dimmed backdrop closes
    rg.addEventListener('click', function (e) { if (e.target === rg) closeRg(); });
    rgKit.addEventListener('change', function () { rgAmt.textContent = rgKit.checked ? '₹499' : '₹99'; });
    rgForm.elements.phone.addEventListener('input', function () { this.value = this.value.replace(/[^0-9]/g, '').slice(0, 15); });
    rgForm.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); });
    rgForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = rgForm.elements, bad = null, msg = '';
      var name = f.name.value.trim(), email = f.email.value.trim(), phone = f.phone.value.trim();
      [f.name, f.email, f.phone].forEach(function (i) { i.removeAttribute('aria-invalid'); });
      if (name.length < 2) { bad = f.name; msg = 'Please enter your full name.'; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { bad = f.email; msg = 'Please enter a valid email address.'; }
      else if (phone.length < 6 || (f.cc.value === '+91' && phone.length !== 10)) { bad = f.phone; msg = 'Please enter a valid WhatsApp number.'; }
      else if (!f.agree.checked) { msg = 'Please agree to receive the workshop link and reminders on WhatsApp.'; bad = f.agree; }
      if (bad) {
        if (bad !== f.agree) bad.setAttribute('aria-invalid', 'true');
        rgErr.textContent = msg; rgErr.hidden = false; bad.focus(); return;
      }
      var url = rgKit.checked ? CONFIG.payUrlToolkit : CONFIG.payUrl;
      if (!url) {
        rgErr.textContent = 'Payment is not connected yet. Please check back soon.';
        rgErr.hidden = false; return;
      }
      window.location.href = url;
    });
  }

  /* ---------- split headings into masked words ---------- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var wi = 0, frag = document.createDocumentFragment();
    function wrap(node) {
      var w = document.createElement('span'); w.className = 'w';
      var inner = document.createElement('span'); inner.style.setProperty('--wi', wi++);
      inner.appendChild(node); w.appendChild(inner); return w;
    }
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
          else frag.appendChild(wrap(document.createTextNode(part)));
        });
      } else if (n.nodeType === 1) {
        frag.appendChild(wrap(n));
      }
    });
    el.textContent = ''; el.appendChild(frag);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  });

  /* ---------- stagger index for reveals (like the reference) ---------- */
  document.querySelectorAll('.rv').forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('rv'); });
    el.style.setProperty('--i', sibs.indexOf(el) % 5); // reference: (index % 5) * 80ms
  });
  document.querySelectorAll('.tile').forEach(function (t) {
    t.style.setProperty('--n', t.getAttribute('data-n'));
  });

  /* ---------- rising particles ---------- */
  document.querySelectorAll('[data-dots]').forEach(function (box) {
    var n = reduce ? 0 : +box.getAttribute('data-dots');
    for (var i = 0; i < n; i++) {
      var d = document.createElement('i');
      d.style.left = (Math.random() * 100).toFixed(1) + '%';
      d.style.setProperty('--sz', (3 + Math.random() * 5).toFixed(1) + 'px');
      d.style.setProperty('--d', (9 + Math.random() * 9).toFixed(1) + 's');
      d.style.setProperty('--dl', (-Math.random() * 15).toFixed(1) + 's');
      box.appendChild(d);
    }
  });

  /* ---------- reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll('.rv, [data-split]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); onReveal(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('vis'); onReveal(el); });
  }

  function onReveal(el) {
    // Mobile / non-pinned: tick the 2027 list in sequence & flip the year
    if (el.classList.contains('y27') && !pinned()) {
      el.querySelectorAll('.ok li').forEach(function (li, i) {
        setTimeout(function () { li.classList.add('on'); }, 350 + i * 260);
      });
      var shift = document.getElementById('shift');
      animateVar(shift, '--p', 0, 1, 1800);
      animateVar(shift, '--flip', 0, 1, 700, 600);
    }
    if (el.id === 'board' && !desktop.matches) {
      el.querySelectorAll('.tile').forEach(function (t) { t.classList.add('lit'); });
    }
  }

  function animateVar(el, prop, from, to, dur, delay) {
    setTimeout(function () {
      var t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.style.setProperty(prop, (from + (to - from) * e).toFixed(4));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, delay || 0);
  }

  /* ---------- hero intro — the reference's GSAP timeline, same values ----------
     lines rise from a mask (0.9s power4.out, 0.08s stagger), then sub/points/CTAs
     fade up from 40px (0.8s power3.out, 0.08s stagger) starting at 0.15s. */
  function heroIntro() {
    if (!window.gsap || reduce) return;
    doc.classList.add('anim');
    var tl = gsap.timeline();
    setTimeout(function () { if (tl.progress() < 1) tl.progress(1); }, 2500);
    tl.to('.hero .line-inner', { y: 0, duration: 0.9, ease: 'power4.out', stagger: 0.08 })
      .to('.hero-anim', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.15);
  }
  heroIntro();

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- floating register bar: the whole bar opens registration ---------- */
  var rbDock = document.getElementById('rb-dock');
  if (rbDock) {
    var rbLink = rbDock.querySelector('.rb-cta');
    rbDock.addEventListener('click', function (e) { if (!e.target.closest('.rb-cta')) rbLink.click(); });
  }

  /* ---------- pinned 2026 → 2027 stage (desktop only) ---------- */
  function pinned() { return desktop.matches && !reduce; }
  function setPinMode() { doc.classList.toggle('pin', pinned()); }
  setPinMode();
  desktop.addEventListener ? desktop.addEventListener('change', setPinMode) : desktop.addListener(setPinMode);

  var shift = document.getElementById('shift');
  var okItems = shift.querySelectorAll('.ok li');
  var steps = document.querySelectorAll('.step');
  var stepsBox = document.getElementById('steps');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.tile')).sort(function (a, b) {
    return a.getAttribute('data-n') - b.getAttribute('data-n');
  });
  var nav = document.getElementById('nav');
  var drifters = Array.prototype.slice.call(document.querySelectorAll('[data-drift]'));

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }

  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = doc.scrollHeight - vh;
    doc.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
    nav.classList.toggle('scrolled', y > 20);

    // section heads drift upward slightly faster than the page (scroll-linked)
    if (!reduce) {
      drifters.forEach(function (d) {
        var b = d.getBoundingClientRect();
        if (b.bottom < -100 || b.top > vh + 100) return;
        // 0 while entering (no added gap), then lifts faster than the page once past centre
        var off = Math.min(0, b.top + b.height / 2 - vh * 0.55) * 0.12;
        d.style.translate = '0 ' + Math.max(-56, off).toFixed(1) + 'px';
      });
    }

    // stage 3a: pinned comparison scrub
    if (pinned()) {
      var r = shift.getBoundingClientRect();
      var p = clamp(-r.top / (shift.offsetHeight - vh));
      shift.style.setProperty('--p', p.toFixed(4));
      shift.style.setProperty('--flip', smooth(0.3, 0.55, p).toFixed(4));
      okItems.forEach(function (li) { li.classList.toggle('on', p >= +li.getAttribute('data-at')); });
    }

    // stage 3b: steps progress drives board assembly
    if (!reduce) {
      var sr = stepsBox.getBoundingClientRect();
      var sp2 = clamp((vh * 0.62 - sr.top) / sr.height);
      stepsBox.style.setProperty('--sp2', sp2.toFixed(4));
      steps.forEach(function (s) {
        var b = s.getBoundingClientRect();
        s.classList.toggle('on', b.top + b.height / 2 < vh * 0.62);
      });
      if (desktop.matches) {
        var lit = Math.ceil(smooth(0, 0.92, sp2) * tiles.length);
        if (sr.top < vh * 0.9) lit = Math.max(lit, 1);
        tiles.forEach(function (t, i) { t.classList.toggle('lit', i < lit); });
      }
    }
  }

  if (reduce) {
    okItems.forEach(function (li) { li.classList.add('on'); });
    steps.forEach(function (s) { s.classList.add('on'); });
    tiles.forEach(function (t) { t.classList.add('lit'); });
    shift.style.setProperty('--p', 1); shift.style.setProperty('--flip', 1);
    stepsBox.style.setProperty('--sp2', 1);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  /* ---------- principle cards: 3D tilt + spotlight, tap to open ---------- */
  document.querySelectorAll('[data-tilt]').forEach(function (card) {
    if (canHover && !reduce) {
      card.addEventListener('pointermove', function (e) {
        var b = card.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width, yv = (e.clientY - b.top) / b.height;
        card.classList.add('tilting');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (yv * 100).toFixed(1) + '%');
        card.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - yv) * 10).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('tilting');
        card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg');
      });
    }
    function toggle() {
      var open = !card.classList.contains('open');
      document.querySelectorAll('.pc.open').forEach(function (c) { c.classList.remove('open'); });
      card.classList.toggle('open', open);
    }
    if (!canHover) card.addEventListener('click', toggle);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
})();
