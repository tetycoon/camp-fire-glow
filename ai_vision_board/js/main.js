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
  var CONFIG = {
    endpoint: "https://script.google.com/macros/s/AKfycby0fX7tjbOciJbg0Mw1SRMhlazBe4FG1Ko-f5mIFCW6Y7zGKHGZjdUZQKXclfye1FzegA/exec",
    whatsappCommunityUrl: "https://chat.whatsapp.com/ByGACRSPvpX03pjh1JPApt"
  };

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
    rgKit.addEventListener('change', function () { renderPrice(); });
    rgForm.elements.phone.addEventListener('input', function () { this.value = this.value.replace(/[^0-9]/g, '').slice(0, 15); });
    rgForm.addEventListener('input', function (e) { if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); });
    var rgPayBtn = document.getElementById('rg-pay');
    var rgDone = document.getElementById('rg-done');
    var rgDoneH = document.getElementById('rg-done-h');
    var rgDoneP = document.getElementById('rg-done-p');
    var rgJoinWa = document.getElementById('rg-join-wa');
    var rgBusy = false;
    var rzpPromise = null;

    function loadRazorpay() {
      if (window.Razorpay) return Promise.resolve();
      if (!rzpPromise) {
        rzpPromise = new Promise(function (resolve, reject) {
          var s = document.createElement('script');
          s.src = 'https://checkout.razorpay.com/v1/checkout.js';
          s.onload = resolve;
          s.onerror = function () {
            rzpPromise = null;
            reject(new Error('Could not load Razorpay checkout. Please check your connection.'));
          };
          document.head.appendChild(s);
        });
      }
      return rzpPromise;
    }

    function postJson(payload, timeoutMs) {
      var ctl = new AbortController();
      var timer = setTimeout(function () { ctl.abort(); }, timeoutMs || 25000);
      return fetch(CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: ctl.signal
      }).then(function (res) {
        return res.json().then(function (out) {
          if (!res.ok || !out || out.success !== true) {
            throw new Error((out && (out.error || out.message)) || 'Registration request failed.');
          }
          return out;
        });
      }).finally(function () { clearTimeout(timer); });
    }

    /* ---------- coupon (validated again on the server at registration) ---------- */
    var rgCoupon = document.getElementById('rg-coupon');
    var rgCpBtn = document.getElementById('rg-cp-apply');
    var rgCpMsg = document.getElementById('rg-cp-msg');
    var rgSubPrice = document.getElementById('rg-sub-price');
    var rgKitOpt = document.getElementById('rg-kit-opt');
    var rgSecure = document.getElementById('rg-secure');
    var rgTitle = document.getElementById('rg-title');
    var rgTitleHtml = rgTitle ? rgTitle.innerHTML : '';
    var couponCode = '';      // set only after the server confirms the code
    var cpChecking = false;

    function payLabel() {
      if (couponCode) return 'Register Now - ₹0';
      return 'Proceed to Payment — ' + (rgKit.checked ? '₹499' : '₹99') + ' (Incl. 18% GST)';
    }
    function renderPrice() {
      if (couponCode) {
        if (rgTitle) rgTitle.innerHTML = 'FREE <span>ACCESS</span>';
        if (rgSubPrice) rgSubPrice.textContent = '₹0';
        if (!rgBusy) rgPayBtn.textContent = payLabel();
        if (rgKitOpt) rgKitOpt.hidden = true;
        if (rgSecure) rgSecure.hidden = true;
      } else {
        if (rgTitle) rgTitle.innerHTML = rgTitleHtml;
        if (rgSubPrice) rgSubPrice.textContent = 'Just ₹99 (Incl. 18% GST)';
        if (!rgBusy) rgPayBtn.innerHTML = 'Proceed to Payment — <span id="rg-amt">' + (rgKit.checked ? '₹499' : '₹99') + '</span> (Incl. 18% GST)';
        if (rgKitOpt) rgKitOpt.hidden = false;
        if (rgSecure) rgSecure.hidden = false;
      }
    }
    function showCpMsg(text, kind) {
      rgCpMsg.textContent = text;
      rgCpMsg.className = 'rg-cp-msg' + (kind ? ' is-' + kind : '');
      rgCpMsg.hidden = !text;
    }
    function clearCoupon(keepText) {
      couponCode = '';
      rgCpBtn.textContent = 'Apply';
      rgCoupon.readOnly = false;
      if (!keepText) rgCoupon.value = '';
      showCpMsg('', '');
      renderPrice();
    }
    function applyCoupon() {
      if (cpChecking) return;
      if (couponCode) { clearCoupon(false); rgCoupon.focus(); return; }
      var code = rgCoupon.value.trim();
      if (!code) { showCpMsg('Please enter a coupon code.', 'error'); rgCoupon.focus(); return; }
      cpChecking = true;
      rgCpBtn.disabled = true;
      rgCpBtn.textContent = 'Checking…';
      showCpMsg('', '');
      postJson({ action: 'validateCoupon', trackId: 'ai_vision_board', coupon: code }, 15000).then(function (out) {
        if (out.valid) {
          couponCode = out.code || code.toUpperCase();
          rgCoupon.value = couponCode;
          rgCoupon.readOnly = true;
          rgKit.checked = false;
          rgCpBtn.textContent = 'Remove';
          showCpMsg('Coupon Applied Successfully! You are eligible to attend this webinar for FREE.', 'success');
          rgErr.hidden = true;
          renderPrice();
        } else {
          rgCpBtn.textContent = 'Apply';
          showCpMsg(out.message || 'Invalid Coupon Code. Please try again.', 'error');
        }
      }).catch(function () {
        rgCpBtn.textContent = 'Apply';
        showCpMsg('Could not check the coupon right now. Please try again.', 'error');
      }).finally(function () {
        cpChecking = false;
        rgCpBtn.disabled = false;
      });
    }
    rgCpBtn.addEventListener('click', applyCoupon);
    rgCoupon.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); }
    });
    rgCoupon.addEventListener('input', function () {
      if (!couponCode && !rgCpMsg.hidden) showCpMsg('', '');
    });

    function setRgBusy(on, label) {
      rgBusy = on;
      if (rgPayBtn) {
        rgPayBtn.disabled = on;
        if (on) rgPayBtn.textContent = label; else renderPrice();
      }
    }

    function showRgDone(titleHtml, text, orderId) {
      rgForm.style.display = 'none';
      rgForm.hidden = true;
      rgDone.style.display = '';
      rgDone.hidden = false;
      rgDoneH.innerHTML = titleHtml || 'You’re <span>Registered!</span>';
      rgDoneP.textContent = text;
      rgJoinWa.href = CONFIG.endpoint + '?action=whatsapp&track=ai_vision_board&orderId=' + encodeURIComponent(orderId);
      if (!rg.open) { doc.classList.add('rg-open'); rg.showModal(); }
      rgDoneH.focus();
    }

    rgForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (rgBusy) return;
      rgErr.hidden = true;
      var f = rgForm.elements, bad = null, msg = '';
      var name = f.name.value.trim(), email = f.email.value.trim().toLowerCase(), phone = f.phone.value.trim();
      [f.name, f.email, f.phone].forEach(function (i) { i.removeAttribute('aria-invalid'); });
      if (name.length < 2) { bad = f.name; msg = 'Please enter your full name.'; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { bad = f.email; msg = 'Please enter a valid email address.'; }
      else if (phone.length < 6 || (f.cc.value === '+91' && phone.length !== 10)) { bad = f.phone; msg = 'Please enter a valid WhatsApp number.'; }
      else if (!f.agree.checked) { msg = 'Please agree to receive the workshop link and reminders on WhatsApp.'; bad = f.agree; }
      if (bad) {
        if (bad !== f.agree) bad.setAttribute('aria-invalid', 'true');
        rgErr.textContent = msg; rgErr.hidden = false; bad.focus(); return;
      }

      var fullPhone = f.cc.value + phone;
      var amount = rgKit.checked ? 499 : 99;
      var utm = {};
      new URLSearchParams(location.search).forEach(function (v, k) {
        if (/^(utm_source|utm_medium|utm_campaign|gclid|fbclid)$/.test(k)) utm[k] = v;
      });
      var payload = Object.assign({
        name: name,
        email: email,
        phone: fullPhone,
        countryCode: f.cc.value,
        amount: amount,
        hasPdfMaterial: rgKit.checked ? 'YES' : 'NO',
        toolkit: rgKit.checked,
        whatsappConsent: f.agree.checked,
        trackId: 'ai_vision_board',
        course: 'AI Vision Board 2027',
        userType: 'AI Vision Board 2027',
        batch: 'AI Vision Board 2027 (Live Online)',
        pageUrl: location.origin + location.pathname
      }, utm);

      // Typed but never applied: don't silently charge or ignore it.
      if (!couponCode && rgCoupon.value.trim()) {
        showCpMsg('Please click Apply to use this coupon, or clear the field.', 'error');
        rgCoupon.focus();
        return;
      }

      if (couponCode) {
        // Free path: the server re-validates the coupon and records ₹0. No payment gateway.
        payload.coupon = couponCode;
        payload.amount = 0;
        payload.hasPdfMaterial = 'NO';
        payload.toolkit = false;
        setRgBusy(true, 'Registering…');
        postJson(Object.assign({ action: 'register' }, payload)).then(function (out) {
          if (!out.free || Number(out.amount) !== 0) {
            throw new Error('Could not confirm the free registration. Please try again.');
          }
          if (out.alreadyRegistered) {
            showRgDone('Already <span>Registered!</span>', 'Your FREE webinar access is already confirmed for these details. You are eligible to attend the session.', out.orderId);
          } else {
            showRgDone('Registration <span>Successful!</span>', 'Your FREE webinar access is confirmed. You are eligible to attend the session.', out.orderId);
          }
        }).catch(function (err) {
          var m = (err && err.message) || '';
          if (/invalid coupon/i.test(m)) {
            clearCoupon(true);
            showCpMsg('Invalid Coupon Code. Please try again.', 'error');
          } else {
            rgErr.textContent = m || 'Could not complete registration. Please try again.';
            rgErr.hidden = false;
          }
        }).finally(function () {
          setRgBusy(false);
        });
        return;
      }

      setRgBusy(true, 'Opening payment…');
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Lead', {
          content_ids: ['ai_vision_board'],
          content_name: 'AI Vision Board 2027',
          value: amount,
          currency: 'INR'
        });
      }
      Promise.all([
        postJson(Object.assign({ action: 'register' }, payload)),
        loadRazorpay()
      ]).then(function (results) {
        var orderRes = results[0];
        if (!orderRes.orderId || !orderRes.keyId) {
          throw new Error('Could not initialize payment order.');
        }
        return new Promise(function (resolve, reject) {
          var settled = false;
          var rzp = new window.Razorpay({
            key: orderRes.keyId,
            amount: amount * 100,
            currency: 'INR',
            name: 'Tech Tycoon Academy',
            description: rgKit.checked ? 'AI Vision Board 2027 Masterclass + Resource Toolkit' : 'AI Vision Board 2027 Live Masterclass',
            order_id: orderRes.orderId,
            prefill: { name: name, email: email, contact: fullPhone },
            theme: { color: '#2563EB' },
            modal: {
              backdropclose: false,
              ondismiss: function () {
                if (!settled) { settled = true; reject(new Error('cancelled')); }
              }
            },
            handler: function (resp) {
              if (!settled) { settled = true; resolve({ orderRes: orderRes, paid: resp }); }
            }
          });
          rzp.on('payment.failed', function (resp) {
            if (!settled) {
              settled = true;
              var desc = resp && resp.error && resp.error.description;
              reject(new Error(desc || 'Payment failed. Please try again.'));
            }
          });
          // Close the native <dialog> so Razorpay isn't trapped behind the browser top-layer
          if (rg.open) rg.close();
          rzp.open();
        });
      }).then(function (res) {
        setRgBusy(true, 'Confirming registration…');
        var orderId = res.paid.razorpay_order_id || res.orderRes.orderId;
        return postJson(Object.assign({}, payload, {
          action: 'payment_success',
          paymentSuccess: true,
          orderId: orderId,
          paymentId: res.paid.razorpay_payment_id,
          signature: res.paid.razorpay_signature || '',
          razorpay_order_id: orderId,
          razorpay_payment_id: res.paid.razorpay_payment_id,
          razorpay_signature: res.paid.razorpay_signature || ''
        })).then(function () {
          if (typeof window.fbq === 'function') {
            window.fbq('track', 'Purchase', {
              content_ids: ['ai_vision_board'],
              content_name: 'AI Vision Board 2027',
              value: amount,
              currency: 'INR'
            }, { eventID: res.paid.razorpay_payment_id });
          }
          return { state: 'paid', orderId: orderId, paymentId: res.paid.razorpay_payment_id };
        }).catch(function () {
          return { state: 'unconfirmed', orderId: orderId, paymentId: res.paid.razorpay_payment_id };
        });
      }).then(function (doneInfo) {
        rgForm.style.display = 'none';
        rgForm.hidden = true;
        rgDone.style.display = '';
        rgDone.hidden = false;
        if (doneInfo.state === 'unconfirmed') {
          rgDoneH.textContent = 'Payment Received';
          rgDoneP.textContent = 'We are confirming your registration, please do not pay again. Payment ID: ' + doneInfo.paymentId;
        } else {
          rgDoneH.innerHTML = 'You’re <span>Registered!</span>';
          rgDoneP.textContent = 'Join our exclusive AI Vision Board 2027 WhatsApp Community below for the live session link & updates.';
        }
        rgJoinWa.href = CONFIG.endpoint + '?action=whatsapp&track=ai_vision_board&orderId=' + encodeURIComponent(doneInfo.orderId);
        if (!rg.open) { doc.classList.add('rg-open'); rg.showModal(); }
        rgDoneH.focus();
        if (doneInfo.state === 'paid' && doneInfo.paymentId) {
          setTimeout(function () {
            window.location.href = '/thank-you?paymentId=' + encodeURIComponent(doneInfo.paymentId) + '&orderId=' + encodeURIComponent(doneInfo.orderId) + '&track=ai_vision_board&course=' + encodeURIComponent('AI Vision Board 2027') + '&amount=' + encodeURIComponent(String(amount));
          }, 500);
        }
      }).catch(function (err) {
        if (!rg.open) { doc.classList.add('rg-open'); rg.showModal(); }
        if (err && err.message === 'cancelled') {
          rgErr.textContent = 'Payment was cancelled. Your details are still here — click Proceed to Payment whenever you are ready.';
        } else {
          rgErr.textContent = (err && err.message) || 'Could not start payment. Please try again.';
        }
        rgErr.hidden = false;
      }).finally(function () {
        setRgBusy(false);
      });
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

  var stepsBoxEl = document.getElementById('steps');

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
    if (el.id === 'board' && (!stepsBoxEl || !desktop.matches)) {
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

  /* ---------- hero intro ----------
     poster rises in, then ₹99 + REGISTER NOW flash; the headline lines rise
     out of a mask with a blur→sharp fade when they come into view. */
  var poster = document.getElementById('vb-poster');
  var posterImg = poster && poster.querySelector('.vb-img');
  function setPosterSrc() {
    if (posterImg && posterImg.currentSrc) poster.style.setProperty('--poster', 'url("' + posterImg.currentSrc + '")');
  }
  if (posterImg) {
    if (posterImg.complete) setPosterSrc();
    posterImg.addEventListener('load', setPosterSrc);
  }

  function heroIntro() {
    if (!window.gsap || reduce) { if (poster) poster.classList.add('is-in'); return; }
    doc.classList.add('anim');
    if (poster) {
      gsap.to(poster, { opacity: 1, y: 0, scale: 1, duration: 1, ease: 'power3.out', delay: 0.05,
        onComplete: function () { poster.classList.add('is-in'); } });
    }
    var tl = gsap.timeline({ paused: true });
    tl.to('.hero .line-inner', { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power4.out', stagger: 0.1 })
      .to('.hero-anim', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.2);
    var copy = document.querySelector('.hero-copy');
    if (copy && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { tl.play(); io.disconnect(); }
      }, { threshold: 0.15 });
      io.observe(copy);
    } else { tl.play(); }
  }
  heroIntro();

  /* ---------- hero: glowing particles + pause everything off-screen ---------- */
  var heroEl = document.querySelector('.hero');
  var heroBg = heroEl && heroEl.querySelector('.hero-bg');
  var particlesOn = false, particlesStep = null;
  if (heroBg && !reduce) {
    var cv = document.createElement('canvas');
    cv.className = 'hero-particles';
    cv.setAttribute('aria-hidden', 'true');
    heroBg.appendChild(cv);
    var ctx = cv.getContext('2d');
    var sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    var sx = sprite.getContext('2d');
    var g = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(165,243,252,.95)');
    g.addColorStop(0.45, 'rgba(139,92,246,.35)');
    g.addColorStop(1, 'rgba(139,92,246,0)');
    sx.fillStyle = g; sx.fillRect(0, 0, 64, 64);
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), pts = [];
    function sizeCv() {
      W = heroEl.clientWidth; H = heroEl.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(46, Math.max(18, W * H / 32000)));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({
        x: Math.random() * W, y: Math.random() * H, r: 6 + Math.random() * 16,
        vy: 0.12 + Math.random() * 0.35, vx: (Math.random() - 0.5) * 0.18,
        t: Math.random() * 6.28, ts: 0.008 + Math.random() * 0.02
      });
    }
    sizeCv();
    var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(sizeCv, 150); });
    particlesStep = function () {
      if (!particlesOn) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.y -= p.vy; p.x += p.vx; p.t += p.ts;
        if (p.y < -p.r) { p.y = H + p.r; p.x = Math.random() * W; }
        ctx.globalAlpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(p.t));
        ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      requestAnimationFrame(particlesStep);
    };
  }
  if (heroEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      heroEl.classList.toggle('is-off', !vis);
      if (particlesStep) {
        var was = particlesOn; particlesOn = vis && !document.hidden;
        if (particlesOn && !was) requestAnimationFrame(particlesStep);
      }
    }, { threshold: 0 }).observe(heroEl);
    document.addEventListener('visibilitychange', function () {
      if (!particlesStep) return;
      var was = particlesOn;
      particlesOn = !document.hidden && !heroEl.classList.contains('is-off');
      if (particlesOn && !was) requestAnimationFrame(particlesStep);
    });
  }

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
    if (!reduce && stepsBox) {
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
    if (stepsBox) stepsBox.style.setProperty('--sp2', 1);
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
