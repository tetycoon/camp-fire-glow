/* Page motion: scroll reveals, headline word reveals, header state, light parallax and the hero cards.
   The form, popup and tracking live in main.js and do not depend on this file. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const still = () => calm.matches || root.classList.contains('still'); // .still = the Pause motion button
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- Header: frosted once the page scrolls ---------- */
  const top = $('.top');
  const par = $$('[data-par]');
  let ticking = false;
  const onScroll = () => {
    top.classList.toggle('scrolled', scrollY > 8);
    // Parallax: the hero's side cards drift a little slower than the page. Wide screens only.
    const on = !still() && innerWidth > 960 && scrollY < innerHeight * 1.4;
    par.forEach(el => { el.style.translate = on ? `0 ${(scrollY * +el.dataset.par).toFixed(1)}px` : ''; });
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- Headlines: wrap each word so it can rise out of its own mask ---------- */
  const split = el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(c => {
      if (c.nodeType === 1) return walk(c);
      if (c.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) return frag.append(part);
        const outer = document.createElement('span'), inner = document.createElement('span');
        outer.className = 'wd';
        inner.textContent = part;
        inner.style.setProperty('--i', i++);
        outer.append(inner);
        frag.append(outer);
      });
      c.replaceWith(frag);
    });
    walk(el);
  };

  /* ---------- Scroll reveal: hidden only while this script runs, so content is never lost ---------- */
  if ('IntersectionObserver' in window && !calm.matches) {
    $$('[data-split]').forEach(split);
    root.classList.add('js');
    const items = $$('.rv');
    items.forEach(el => { el.style.transitionDelay = ([...el.parentNode.children].indexOf(el) % 5) * 80 + 'ms'; });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = proxy.get(e.target) || e.target;
      el.classList.add('vis');
      io.unobserve(e.target);
      // Once in place, hand the element back to its normal hover transitions.
      setTimeout(() => { el.style.transitionDelay = ''; if (!el.matches('[data-split],.ph,.fin-shield')) el.classList.remove('rv'); }, 1600);
    }), { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    // A fully clipped element never counts as on screen, so the masked photo is watched through its container.
    const proxy = new Map();
    items.forEach(el => {
      const t = el.matches('.ph') ? el.parentElement : el;
      proxy.set(t, el);
      io.observe(t);
    });
  }

  /* ---------- Hero: is it on screen? The card loops rest when it is not. ---------- */
  let heroOn = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { heroOn = e.isIntersecting; }).observe($('#hero'));
  const idle = () => !heroOn || document.hidden;

  /* ---------- Hero card: the AI check types a message, scans it, then shows the alert.
     It works through four alerts in turn: threat, link, UPI, shield. ---------- */
  const scan = $('#scan');
  if (scan) {
    const alerts = [
      ['THREAT DETECTED', 'Your KYC expires today. Update now or your account will be blocked: bit.ly/kyc-upd8', 'Phishing link | blocked'],
      ['UPI PAYMENT PROTECTED', 'I am sending you ₹2,000. Scan this QR and enter your UPI PIN', 'Fraud detected | blocked'],
      ['SUSPICIOUS LINK BLOCKED', 'Congratulations! Claim your ₹5,000 cashback now: free-gift-offer.xyz', 'Fake offer | blocked'],
      ['SECURITY SHIELD ACTIVATED', 'New sign-in to your account from an unknown device. Was this you?', 'Unknown device | stopped']
    ];
    const tw = $('.tw', scan), sk = $('.sk', scan), okt = $('.okt', scan);
    const show = a => { sk.textContent = a[0]; tw.textContent = a[1]; okt.textContent = a[2]; };
    (async () => {
      let n = 1;
      // The first alert is already in the page; start typing the next one after a pause.
      await wait(4200);
      for (;;) {
        const a = alerts[n++ % alerts.length];
        if (still() || idle()) { show(a); scan.classList.remove('scanning'); scan.classList.add('is-done'); await wait(4000); continue; }
        scan.classList.remove('is-done', 'scanning');
        sk.textContent = a[0];
        tw.textContent = '';
        for (const ch of a[1]) { tw.textContent += ch; await wait(24); }
        await wait(300);
        scan.classList.add('scanning');
        await wait(1350);
        show(a);
        scan.classList.remove('scanning');
        scan.classList.add('is-done');
        await wait(3200);
      }
    })();
  }

  /* ---------- Buttons: a soft ripple from where they were pressed ---------- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.cta,.bigcta,.pill-btn');
    if (!b || still()) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'press';
    s.style.left = e.clientX - r.left + 'px';
    s.style.top = e.clientY - r.top + 'px';
    b.append(s);
    setTimeout(() => s.remove(), 650);
  });

  /* ---------- Copy the example AI prompt ---------- */
  const copy = $('#copy');
  if (copy) copy.addEventListener('click', async () => {
    const text = $('#prompt-t').textContent.trim(), label = $('span', copy);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const sel = getSelection(), range = document.createRange();
      range.selectNodeContents($('#prompt-t'));
      sel.removeAllRanges();
      sel.addRange(range);
      try { document.execCommand('copy'); } catch {}
      sel.removeAllRanges();
    }
    label.textContent = 'Copied';
    copy.classList.add('ok');
    setTimeout(() => { label.textContent = 'Copy prompt'; copy.classList.remove('ok'); }, 2200);
  });
})();
