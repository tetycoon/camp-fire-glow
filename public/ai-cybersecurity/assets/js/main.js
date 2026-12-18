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

  /* ---------- Small demos ---------- */
  const words = 'mango lantern bicycle rain copper window monsoon pencil river saffron kettle orbit cricket velvet garden marble ticket harbour pepper cloud tailor violin coconut bridge'.split(' ');
  $('#shuffle').addEventListener('click', () => {
    const pool = [...words], pick = [];
    while (pick.length < 4) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    $('#phrase').textContent = [...pick, 10 + Math.floor(Math.random() * 90)].join('-') + '!@#%&*'[Math.floor(Math.random() * 6)];
  });
  $('#perms').addEventListener('change', () => {
    const boxes = $$('#perms input'), need = boxes.find(b => b.hasAttribute('data-need'));
    const extra = boxes.filter(b => b !== need && b.checked).length;
    $('#perm-t').textContent = !need.checked ? 'The light won’t work without the camera flash. That one is a fair request.'
      : extra ? `Still sharing ${extra === 1 ? 'one thing' : 'two things'} a torch doesn’t need.`
      : 'Just right. It has only what it needs to work.';
  });

  /* ---------- Registration form ---------- */
  const form = $('#form'), fail = $('#fail'), send = $('#send');
  const F = { name: $('#name'), phone: $('#phone'), email: $('#email') };
  const code = $('#code'), kit = $('#toolkit');
  const label = () => `Register Now — ${kit.checked ? ses.toolkit || '₹499' : ses.fee || '₹99'} (Incl. 18% GST)`;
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

  async function save(record) {
    if (!S.formEndpoint) {
      const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
      if (!local) throw new Error('not_connected');
      await new Promise(r => setTimeout(r, 600));
      return 'preview';
    }
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 20000);
    try {
      // Plain text body: Google Apps Script can't answer the browser's CORS check for JSON.
      const res = await fetch(S.formEndpoint, { method: 'POST', body: JSON.stringify(record), signal: ctl.signal });
      const out = await res.json();
      if (!res.ok || !out.ok) throw new Error('rejected');
      return 'saved';
    } finally { clearTimeout(timer); }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    fail.textContent = '';
    const bad = Object.keys(F).filter(k => !test(k));
    if (bad.length) { track('form_error', { type: 'validation', fields: bad.join(',') }); F[bad[0]].focus(); return; }

    const name = F.name.value.trim().replace(/\s+/g, ' '), phone = fullPhone(F.phone.value);
    busy = true;
    send.setAttribute('aria-disabled', 'true');
    send.textContent = 'Registering…';
    try {
      // The Sheet has no columns for the two tick boxes, so both choices are kept in its page_url column.
      const choices = `?toolkit=${kit.checked ? 'yes' : 'no'}&whatsapp_updates=${$('#updates').checked ? 'yes' : 'no'}`;
      const how = await save({ name, phone, email: F.email.value.trim(), company: $('#company').value, page_url: location.origin + location.pathname + choices, ...utm });
      if (how === 'saved') track('form_submit_success');
      $('#done-h').textContent = `You’re registered, ${name.split(' ')[0]}`;
      $('#done-p').textContent = `We’ll contact you on ${phone} with the next steps.`;
      $('#preview').hidden = how !== 'preview';
      form.hidden = $('#card-head').hidden = true;
      $('#done').hidden = false;
      $('#done-h').focus({ preventScroll: true });
      $('.card').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
    } catch (err) {
      track('form_error', { type: err.message === 'not_connected' ? 'not_connected' : 'submit' });
      const a = document.createElement('a');
      a.href = wa(`Hi, I’d like to register for the AI Cyber Security masterclass. My name is ${name}.`);
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'register on WhatsApp';
      fail.append('We couldn’t confirm your registration. Your details are still here, so you can try again, or ', a, '.');
    } finally {
      busy = false;
      send.removeAttribute('aria-disabled');
      send.textContent = label();
    }
  });

  $('#invite').href = `https://wa.me/?text=${encodeURIComponent('I’ve registered for a beginner-friendly AI Cyber Security masterclass. You can join too: ' + location.origin + location.pathname)}`;
})();
