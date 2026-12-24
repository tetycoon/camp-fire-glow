(() => {
  'use strict';
  const S = window.SITE || {};
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const wa = text => `https://wa.me/${S.whatsapp || '917558133039'}?text=${encodeURIComponent(text)}`;

  /* ---------- Analytics: form_view, form_start, form_submit_success, form_error, cta_click ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (S.measurementId) {
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(S.measurementId);
    document.head.append(s);
    gtag('js', new Date());
    gtag('config', S.measurementId);
  }
  // Never pass names, phone numbers or emails to track().
  const track = (name, data = {}) => S.measurementId ? gtag('event', name, data) : window.dataLayer.push({ event: name, ...data });

  /* ---------- Fill in values from config.js ---------- */
  const ses = S.session || {};
  $$('[data-session]').forEach(el => { const v = ses[el.dataset.session]; if (v) el.textContent = v; });
  $$('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); });
  if (S.phoneDisplay) $$('[data-phone]').forEach(el => { el.textContent = S.phoneDisplay; });
  if (S.email) $$('[data-mail]').forEach(a => { a.href = 'mailto:' + S.email; a.textContent = S.email; });
  if (S.privacyUrl) { $('#privacy').href = S.privacyUrl; $('#privacy').hidden = false; }
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Registration popup: opened by every Register button, never by itself ---------- */
  const modal = $('#modal');
  $$('a[href="#register"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    document.documentElement.style.setProperty('--bar', innerWidth - document.documentElement.clientWidth + 'px'); // no sideways shift when the scrollbar goes
    modal.showModal();
    modal.scrollTop = 0;
  }));
  $('#modal-x').addEventListener('click', () => modal.close());
  // Close on a click outside the card, but not when a text selection merely ends there.
  let outside = false;
  const out = e => e.target === modal || e.target.id === 'modal-in';
  modal.addEventListener('pointerdown', e => { outside = out(e); });
  modal.addEventListener('click', e => { if (outside && out(e)) modal.close(); });

  /* ---------- CTA clicks ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-cta]');
    if (a) track('cta_click', { location: a.dataset.cta });
  });

  /* ---------- Floating register bar: always on screen, except while the form is open ---------- */
  const dock = $('#dock'), seen = new Map();
  const sync = () => {
    const show = !form.hidden && !['form', 'done'].some(id => seen.get(id));
    dock.classList.toggle('on', show);
    dock.inert = !show;
  };
  // Anywhere on the bar opens the form.
  dock.addEventListener('click', e => { if (!e.target.closest('.cta')) dock.querySelector('.cta').click(); });
  if ('IntersectionObserver' in window) {
    let viewed = false;
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        seen.set(e.target.id, e.isIntersecting);
        if (e.target.id === 'form' && e.isIntersecting && !viewed) { viewed = true; track('form_view'); }
      });
      sync();
    });
    ['#form', '#done'].forEach(q => io.observe($(q)));
  } else sync();

  /* ---------- Pause button for the looping background motion ---------- */
  const root = document.documentElement, motionBtn = $('#motion');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let paused = false;
  try { paused = localStorage.getItem('motion') === 'off'; } catch {}
  const roll = () => {
    root.classList.toggle('still', paused);
    motionBtn.hidden = calm.matches;
    motionBtn.textContent = paused ? 'Play motion' : 'Pause motion';
  };
  motionBtn.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('motion', paused ? 'off' : 'on'); } catch {}
    roll();
  });
  calm.addEventListener('change', roll);
  roll();

  /* ---------- Message check (runs only if that demo is on the page) ---------- */
  if ($('#try')) {
  const notes = [
    ['An unknown number', 'Anyone can claim to be an office. Open the official website yourself.'],
    ['Fear and hurry', 'Scammers want you to rush. Stop and put the phone down.'],
    ['An .apk file', 'This kind of app can read your OTPs. Never install one from a message.'],
    ['A request for your OTP', 'No real bank or office needs your OTP. Never share it.']
  ];
  const flags = $$('.flag'), note = $('#note'), noteT = $('#note-t'), found = new Set();
  const say = (title, text, win) => {
    const b = document.createElement('b');
    b.textContent = title;
    noteT.replaceChildren(b, text);
    note.classList.toggle('win', !!win);
  };
  const tally = () => {
    $$('.dots i').forEach((d, i) => d.classList.toggle('on', i < found.size));
    $('#score').textContent = `${found.size} of 4 found`;
    if (found.size === 4) { $('#reveal').hidden = true; $('#try-cta').hidden = false; }
  };
  const mark = (f, i) => { f.classList.add('hit'); f.setAttribute('aria-pressed', 'true'); found.add(i); };
  flags.forEach((f, i) => {
    f.setAttribute('aria-pressed', 'false');
    f.addEventListener('click', () => {
      const fresh = !found.has(i);
      mark(f, i);
      say(...notes[i]);
      tally();
      if (fresh && found.size === 4) { noteT.append(' That’s all four. That pause is the skill.'); track('message_check_complete'); }
    });
  });
  $('#reveal').addEventListener('click', () => {
    flags.forEach(mark);
    say('Unknown number, hurry, .apk file, OTP request', 'Tap any highlighted part to see why it matters.', true);
    tally();
    flags[0].focus({ preventScroll: true });
  });
  }

  /* ---------- Registration form ---------- */
  const form = $('#form'), fail = $('#fail'), send = $('#send');
  const F = { name: $('#name'), phone: $('#phone'), email: $('#email') };
  const code = $('#code'), kit = $('#toolkit');
  const label = () => `Proceed to Payment — ${kit.checked ? ses.toolkit || '₹499' : ses.fee || '₹99'} (Incl. 18% GST)`;
  const fullPhone = v => {
    let d = v.replace(/[\s().-]/g, '');
    if (code.value !== '91' && !d.startsWith('+')) d = '+' + code.value + d.replace(/^0+/, '');
    const local = d.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
    if (local) return '+91' + local[1];
    return /^\+(?!91)[1-9]\d{7,14}$/.test(d) ? d : '';
  };
  const check = {
    name: v => !v ? 'Enter your name.' : !/\p{L}/u.test(v) ? 'Enter your name using letters.' : '',
    phone: v => !v ? 'Enter your WhatsApp number so we can contact you.'
      : fullPhone(v) ? '' : 'Check this number and the country code.',
    email: v => !v && kit.checked ? 'Enter your email so we can send the toolkit.' : !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Check this email. It should look like name@example.com.'
  };
  const test = k => {
    const msg = check[k](F[k].value.trim());
    $(`#${k}-e`).textContent = msg;
    if (msg) F[k].setAttribute('aria-invalid', 'true'); else F[k].removeAttribute('aria-invalid');
    return !msg;
  };
  // While the button is being pressed, skip the on-leave check: a new error line would move the button
  // away from the finger and the tap would miss. Submitting runs every check anyway.
  let pressing = false;
  send.addEventListener('pointerdown', () => { pressing = true; });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { pressing = false; }));
  Object.keys(F).forEach(k => {
    F[k].addEventListener('blur', () => { if (!pressing && F[k].value.trim()) test(k); });
    F[k].addEventListener('input', () => { if (F[k].hasAttribute('aria-invalid')) test(k); });
  });
  code.addEventListener('change', () => { if (F.phone.value.trim()) test('phone'); });
  const price = () => {
    if (!busy) send.textContent = label();
    $('#email-opt').hidden = kit.checked;
    F.email.required = kit.checked;
    if (F.email.hasAttribute('aria-invalid')) test('email');
  };
  let started = false, busy = false;
  kit.addEventListener('change', price);
  price();
  form.addEventListener('input', () => { if (!started) { started = true; track('form_start'); } });

  const utm = {};
  new URLSearchParams(location.search).forEach((v, k) => { if (/^utm_(source|medium|campaign|term|content)$/.test(k)) utm[k] = v.slice(0, 120); });

  let razorpayPromise = null;
  function loadRazorpay() {
    if (window.Razorpay) return Promise.resolve();
    if (!razorpayPromise) {
      razorpayPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://checkout.razorpay.com/v1/checkout.js';
        s.onload = () => resolve();
        s.onerror = () => {
          razorpayPromise = null;
          reject(new Error('Could not load Razorpay checkout. Please check your connection.'));
        };
        document.head.append(s);
      });
    }
    return razorpayPromise;
  }

  async function postJson(record, timeoutMs = 25000) {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      // text/plain avoids a CORS preflight, which Google Apps Script web apps do not answer.
      const res = await fetch(S.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(record),
        signal: ctl.signal
      });
      const out = await res.json();
      if (!res.ok || (!out.success && !out.ok)) {
        throw new Error(out.error || out.message || 'rejected');
      }
      return out;
    } finally { clearTimeout(timer); }
  }

  function openRazorpayCheckout({ keyId, orderId, amountInr, name, email, phone, kitChecked }) {
    return new Promise((resolve, reject) => {
      if (!window.Razorpay) {
        reject(new Error('Razorpay checkout failed to initialize.'));
        return;
      }
      let settled = false;
      const rzp = new window.Razorpay({
        key: keyId,
        amount: Math.round(amountInr * 100),
        currency: 'INR',
        name: 'Tech Tycoon Academy',
        description: kitChecked
          ? 'AI Cyber Security Masterclass + Resource Toolkit'
          : 'AI Cyber Security Live Masterclass',
        order_id: orderId,
        prefill: {
          name: name,
          email: email || '',
          contact: phone
        },
        theme: { color: '#1769e0' },
        modal: {
          backdropclose: false,
          ondismiss: () => {
            if (!settled) {
              settled = true;
              reject(new Error('cancelled'));
            }
          }
        },
        handler: response => {
          if (!settled) {
            settled = true;
            resolve(response);
          }
        }
      });
      rzp.on('payment.failed', resp => {
        if (!settled) {
          settled = true;
          const desc = resp && resp.error && resp.error.description;
          reject(new Error(desc || 'Payment failed. Please try again.'));
        }
      });
      // Close the native <dialog> so Razorpay isn't trapped behind the browser top-layer.
      if (modal && modal.open) modal.close();
      rzp.open();
    });
  }

  async function saveAndPay(payload) {
    if (!S.formEndpoint) {
      const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
      if (!local) throw new Error('not_connected');
      await new Promise(r => setTimeout(r, 600));
      return { mode: 'preview', orderId: '' };
    }

    const [orderRes] = await Promise.all([
      postJson({ action: 'register', ...payload }),
      loadRazorpay()
    ]);

    if (!orderRes.orderId || !orderRes.keyId) {
      throw new Error('Could not initialize payment order.');
    }

    send.textContent = 'Opening payment…';
    const paid = await openRazorpayCheckout({
      keyId: orderRes.keyId,
      orderId: orderRes.orderId,
      amountInr: payload.amount,
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      kitChecked: payload.toolkit
    });

    send.textContent = 'Confirming registration…';
    try {
      await postJson({
        ...payload,
        action: 'payment_success',
        paymentSuccess: true,
        orderId: paid.razorpay_order_id || orderRes.orderId,
        paymentId: paid.razorpay_payment_id,
        signature: paid.razorpay_signature || '',
        razorpay_order_id: paid.razorpay_order_id || orderRes.orderId,
        razorpay_payment_id: paid.razorpay_payment_id,
        razorpay_signature: paid.razorpay_signature || ''
      });
      return { mode: 'saved', orderId: paid.razorpay_order_id || orderRes.orderId, paymentId: paid.razorpay_payment_id };
    } catch (verifyErr) {
      return {
        mode: 'unconfirmed',
        orderId: paid.razorpay_order_id || orderRes.orderId,
        paymentId: paid.razorpay_payment_id
      };
    }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    if ($('#company').value) return; // spam trap
    fail.textContent = '';
    const bad = Object.keys(F).filter(k => !test(k));
    if (bad.length) { track('form_error', { type: 'validation', fields: bad.join(',') }); F[bad[0]].focus(); return; }

    const name = F.name.value.trim().replace(/\s+/g, ' '), phone = fullPhone(F.phone.value);
    const email = F.email.value.trim().toLowerCase();
    const amount = kit.checked ? 499 : 99;
    const countryCode = '+' + code.value;
    const choices = `?toolkit=${kit.checked ? 'yes' : 'no'}&whatsapp_updates=${$('#updates').checked ? 'yes' : 'no'}`;

    busy = true;
    send.setAttribute('aria-disabled', 'true');
    send.textContent = 'Preparing payment…';
    try {
      const result = await saveAndPay({
        name,
        phone,
        email,
        countryCode,
        amount,
        hasPdfMaterial: kit.checked ? 'YES' : 'NO',
        toolkit: kit.checked,
        whatsappConsent: $('#updates').checked,
        trackId: 'ai_cybersecurity',
        course: 'AI Cyber Security',
        userType: 'AI Cyber Security',
        batch: 'AI Cyber Security (Live Online)',
        pageUrl: location.origin + location.pathname + choices,
        ...utm
      });

      if (result.mode === 'saved') track('form_submit_success', { value: amount, currency: 'INR' });
      const communityHref = (result.mode !== 'preview' && S.formEndpoint && result.orderId)
        ? `${S.formEndpoint}?action=whatsapp&track=ai_cybersecurity&orderId=${encodeURIComponent(result.orderId)}`
        : (S.whatsappCommunityUrl || 'https://chat.whatsapp.com/F24zl5bKzSnJklHj8KDdAr');
      const joinBtn = $('#join-community');
      if (joinBtn) joinBtn.href = communityHref;

      if (result.mode === 'unconfirmed') {
        $('#done-h').textContent = 'Payment received';
        $('#done-p').textContent = `We’re confirming your registration, so please don’t pay again. Payment ID: ${result.paymentId}`;
      } else {
        $('#done-h').textContent = `You’re registered, ${name.split(' ')[0]}`;
        $('#done-p').textContent = `We’ll send the live session updates to ${phone}. Join the WhatsApp community below!`;
      }
      $('#preview').hidden = result.mode !== 'preview';
      form.hidden = $('#card-head').hidden = true;
      $('#done').hidden = false;
      if (modal && !modal.open) modal.showModal();
      $('#done-h').focus({ preventScroll: true });
      $('.card').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    } catch (err) {
      if (modal && !modal.open) modal.showModal();
      if (err && err.message === 'cancelled') {
        fail.textContent = 'Payment was cancelled. Your details are still here — click Proceed to Payment whenever you are ready.';
      } else {
        track('form_error', { type: err.message === 'not_connected' ? 'not_connected' : 'submit' });
        const a = document.createElement('a');
        a.href = wa(`Hi, I’d like to register for the AI Cyber Security masterclass. My name is ${name}.`);
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'register on WhatsApp';
        fail.append('We couldn’t complete your registration. Your details are still here, so you can try again, or ', a, '.');
      }
    } finally {
      busy = false;
      send.removeAttribute('aria-disabled');
      send.textContent = label();
    }
  });

  $('#invite').href = `https://wa.me/?text=${encodeURIComponent('I’ve registered for a beginner-friendly AI Cyber Security masterclass. You can join too: ' + location.origin + location.pathname)}`;
})();
