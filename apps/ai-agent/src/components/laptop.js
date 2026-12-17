// A live screen fitted onto the laptop in the photo: the assistant types a
// prompt, presses Generate and shows what it made, then starts on the next one.
// Every frame is drawn from a single clock, so it pauses and loops cleanly.
import { hero } from '../content.js';
import { still } from '../lib/motion.js';
import { each } from './html.js';

const { picture, studio } = hero;
const W = 480, H = 300; // the screen's own coordinates
const ART_W = 912, ART_H = 496; // as in laptopArt.js

// Corners of the display in the photo (top left, clockwise), in photo pixels.
const CORNERS = [[324.4, 49.6], [556.6, 97.2], [489.8, 279.6], [273.2, 194.8]];
const onPhoto = (() => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = CORNERS;
  const ax = x1 - x2, bx = x3 - x2, sx = x0 - x1 + x2 - x3, ay = y1 - y2, by = y3 - y2, sy = y0 - y1 + y2 - y3;
  const det = ax * by - bx * ay, g = (sx * by - sy * bx) / det, h = (ax * sy - ay * sx) / det;
  return `matrix3d(${[
    (x1 - x0 + g * x1) / W, (y1 - y0 + g * y1) / W, 0, g / W,
    (x3 - x0 + h * x3) / H, (y3 - y0 + h * y3) / H, 0, h / H,
    0, 0, 1, 0, x0, y0, 0, 1].map((n) => +n.toFixed(8)).join()})`;
})();

// The site's own robot, as the assistant's face
const face = `
<svg class="ai-face" viewBox="18 8 264 220" data-face><rect x="22" y="88" width="34" height="70" rx="17" fill="#b7c9db"/><rect x="244" y="88" width="34" height="70" rx="17" fill="#d3e0ec"/>
  <ellipse cx="150" cy="118" rx="114" ry="106" fill="#dfe9f3"/><rect x="64" y="42" width="172" height="152" rx="72" fill="#0b1830"/>
  <g data-eyes fill="#eaf6ff"><ellipse cx="118" cy="122" rx="15" ry="21"/><ellipse cx="182" cy="122" rx="15" ry="21"/></g></svg>`;

const DASHBOARDS = {
  'Sales Agent': {
    nav: 'AI Sales Agent',
    heading: '45 Leads<br>Qualified.',
    sub: '18 hot buyers tagged &amp; WhatsApp follow-ups drafted.',
    cta: 'Approve &amp; Send',
    cards: ['CRM Sync', 'WhatsApp', 'GST Sheet'],
  },
  'Proposal Agent': {
    nav: 'AI Proposal Agent',
    heading: '₹2.5L Proposal<br>Ready.',
    sub: 'Scope, pricing &amp; 3-step email follow-up drafted.',
    cta: 'Send Proposal',
    cards: ['PDF Deck', 'Email', 'Reminder'],
  },
  'Ops Agent': {
    nav: 'AI Ops Agent',
    heading: 'Orders &amp; GST<br>Synced.',
    sub: 'Razorpay payouts matched • 3 pending dues flagged.',
    cta: 'Export Sheet',
    cards: ['Razorpay', 'GST Sheet', 'Alerts'],
  },
};

const site = `
<div class="ai-site" data-site>
  <div class="cs-nav" data-block><b data-dash-nav>AI Sales Agent</b><i></i><i></i><i></i></div>
  <h4 data-block data-dash-heading>45 Leads<br>Qualified.</h4>
  <p data-block data-dash-sub>18 hot buyers tagged &amp; WhatsApp follow-ups drafted.</p>
  <span class="cs-btn" data-block data-dash-cta>Approve &amp; Send</span>
  <svg class="cs-cup" viewBox="0 0 200 200" data-block><circle cx="100" cy="104" r="92" fill="#dbeafe"/><circle cx="100" cy="104" r="78" fill="#ffffff"/><circle cx="100" cy="104" r="62" fill="#1976d2"/><path d="M72 106l18 18 38-42" fill="none" stroke="#ffffff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>
  ${each(['CRM Sync', 'WhatsApp', 'GST Sheet'], (t, i) => `<div class="cs-card" style="left:${18 + i * 143}px" data-block><i></i><b data-dash-card="${i}">${t}</b></div>`)}
</div>`;

export const view = () => `
<div class="laptop" data-laptop><div class="laptop-photo">
  <img src="${picture.src}" width="${picture.width}" height="${picture.height}" alt="${picture.alt}" />
  <div class="ai-fit" data-fit aria-hidden="true" hidden>
    <div class="ai-screen" style="width:${W}px;height:${H}px;transform:${onPhoto}">
      <div class="ai-aura" data-aura></div>
      <div class="ai-bar">${face}<b>${studio.name}</b><span data-status></span></div>
      <div class="ai-ask" data-ask>
        <p class="ai-title">${studio.title}</p>
        <div class="ai-box" data-box><p><span data-typed></span><span class="ai-caret" data-caret></span><span class="ai-rest" data-rest></span></p></div>
        <div class="ai-go" data-go><svg viewBox="0 0 24 24"><path d="M12 2.5l2.3 7.2 7.2 2.3-7.2 2.3L12 21.5l-2.3-7.2L2.5 12l7.2-2.300z"/></svg>${studio.button}<i data-ripple></i></div>
      </div>
      <div class="ai-load" data-load>
        <div class="ai-orb"><i></i><canvas width="232" height="232" data-ring></canvas><canvas width="232" height="232" data-ring></canvas><svg viewBox="0 0 24 24" data-star><path d="M12 2.500l2.3 7.2 7.2 2.3-7.2 2.300L12 21.500l-2.3-7.200L2.5 12l7.2-2.300z"/></svg></div>
        <p data-making></p><div class="ai-track"><i data-progress></i></div>
      </div>
      <div class="ai-out" data-out><canvas width="${ART_W}" height="${ART_H}" data-canvas></canvas>${site}<div class="ai-sweep" data-sweep></div></div>
      <svg class="ai-cursor" viewBox="0 0 24 24" data-cursor><path d="M4 2.500l15.5 9.3-7 1.5-3.7 6.200z" fill="#fff" stroke="#0b1830" stroke-width="1.6" stroke-linejoin="round"/></svg>
      <div class="ai-glass"></div>
    </div>
  </div>
</div></div>`;

const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (k) => k * k * (3 - 2 * k);
const out = (k) => 1 - (1 - k) ** 3;
const span = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;

// Uneven keystrokes, with short rests after words and commas.
function keystrokes(text, at) {
  let seed = text.length;
  return [...text].map((ch, i) => {
    seed = (seed * 16807 + i) % 2147483647;
    const beat = at;
    at += 0.052 + (seed % 100) * 0.00055 + (ch === ' ' ? 0.05 : 0) + (ch === ',' ? 0.28 : 0);
    return beat;
  });
}

// When everything happens, in seconds from the start of each creation.
const plan = studio.prompts.map((p) => {
  const focus = 1.5, keys = keystrokes(p.text, focus + 0.45), typed = keys.at(-1) + 0.1;
  const press = typed + 1.5, load = press + 0.4, reveal = load + 3, done = reveal + 1.9, leave = done + 3.8;
  return { ...p, focus, keys, typed, press, load, reveal, done, leave, end: leave + 0.8 };
});
const total = plan.reduce((sum, p) => sum + p.end, 0);

const REST = [392, 262], BOX = [214, 150], GO = [404, 237]; // where the cursor goes

const ENTRANCE = 1700; // ms, as in laptop.css

// Returns enter() and leave(). The screen comes to life once the photo has settled.
export function mount(figure) {
  const root = figure.querySelector('[data-laptop]');
  const q = (s) => root.querySelector(`[data-${s}]`);
  const el = Object.fromEntries(['fit', 'aura', 'status', 'ask', 'box', 'typed', 'caret', 'rest', 'go', 'ripple', 'load', 'star', 'making', 'progress', 'out', 'canvas', 'site', 'sweep', 'cursor', 'eyes'].map((n) => [n, q(n)]));
  const blocks = [...el.site.querySelectorAll('[data-block]')], pen = el.canvas.getContext('2d');
  const dashNav = el.site.querySelector('[data-dash-nav]');
  const dashHeading = el.site.querySelector('[data-dash-heading]');
  const dashSub = el.site.querySelector('[data-dash-sub]');
  const dashCta = el.site.querySelector('[data-dash-cta]');
  const dashCards = [...el.site.querySelectorAll('[data-dash-card]')];
  let activeDashKind = '';
  const set = (node, opacity, transform = '') => { node.style.opacity = opacity; node.style.transform = transform; node.style.visibility = opacity <= 0.001 ? 'hidden' : ''; };
  const text = (node, value) => { if (node.textContent !== value) node.textContent = value; };
  let drawn = '';

  // The pictures are made in the background, from rough to finished.
  const art = {};
  let worker = null;
  const prepare = (then) => {
    if (worker) return;
    worker = new Worker(new URL('./laptopArt.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data: { name, set } }) => { 
      if (name === 'ring') root.querySelectorAll('[data-ring]').forEach((c) => c.getContext('2d').drawImage(set[0], 0, 0));
      else { art[name] = set; then?.(); }
    };
    worker.postMessage('ring');
    plan.forEach((p) => p.art && worker.postMessage(p.art));
  };

  function paint(p, k) { // k: 0 rough, 1 finished
    const level = k * 5, i = Math.min(5, Math.floor(level)), key = `${p.art}${level.toFixed(2)}`;
    if (key === drawn) return;
    const pictures = art[p.art];
    if (!pictures) return;
    drawn = key;
    const layer = (n, alpha) => {
      pen.globalAlpha = alpha; pen.imageSmoothingEnabled = n > 2;
      pen.drawImage(pictures[n], 0, 0, ART_W, ART_H);
    };
    layer(i, 1);
    if (i < 5) layer(i + 1, ease(level - i));
  }

  const locate = (time) => {
    let t = time % total;
    for (const p of plan) { if (t < p.end) return { p, t }; t -= p.end; }
    return { p: plan[0], t: 0 };
  };

  function render(time) {
    const { p, t } = locate(time);
    const loading = span(t, p.load, p.load + 0.5) * (1 - span(t, p.reveal - 0.1, p.reveal + 0.4));
    const showing = span(t, p.reveal, p.reveal + 0.5), leaving = ease(span(t, p.leave, p.end));

    // Prompt
    const asking = out(span(t, 0, 0.7)) * (1 - ease(span(t, p.load - 0.05, p.load + 0.45)));
    set(el.ask, asking, t < p.load - 0.05 ? `translateY(${(1 - asking) * 12}px)` : `scale(${mix(0.94, 1, asking)})`);
    let n = 0; while (n < p.keys.length && t >= p.keys[n]) n++;
    text(el.typed, p.text.slice(0, n)); text(el.rest, p.text.slice(n));
    const typing = t > p.keys[0] && t < p.typed;
    el.caret.style.opacity = t > p.focus && t < p.press && (typing || (t * 1.7) % 1 < 0.55) ? 1 : 0;
    const lit = span(t, p.focus, p.focus + 0.3);
    el.box.style.setProperty('--lit', lit);

    // Generate
    const ready = span(t, p.typed, p.typed + 0.4), hit = t - p.press;
    const dip = hit > -0.09 && hit < 0.22 ? Math.sin(((hit + 0.09) / 0.31) * Math.PI) : 0;
    el.go.style.opacity = mix(0.45, 1, ready);
    el.go.style.transform = `scale(${1 - dip * 0.07})`;
    el.go.style.setProperty('--lit', ready * (0.75 + 0.25 * Math.sin(t * 4)));
    const ring = span(hit, 0, 0.55); set(el.ripple, ring > 0 && ring < 1 ? 0.55 * (1 - ring) : 0, `scale(${mix(0.2, 2.6, out(ring))})`);

    // Working
    set(el.load, loading, `scale(${mix(0.9, 1, out(loading))})`);
    if (loading) {
      const k = span(t, p.load + 0.2, p.reveal);
      el.progress.style.transform = `scaleX(${(ease(clamp(k * 1.35)) * 0.62 + ease(span(k, 0.5, 1)) * 0.38).toFixed(4)})`;
      el.star.style.transform = `rotate(${t * 70}deg) scale(${1 + Math.sin(t * 5) * 0.1})`;
      text(el.making, p.making);
    }
    set(el.aura, 0.25 + lit * 0.15 * asking + loading * 0.6, `translate(${Math.sin(time * 0.5) * 26}px, ${Math.cos(time * 0.4) * 16}px)`);

    // Result
    set(el.out, showing * (1 - leaving), `scale(${mix(0.95, 1, out(showing)) + leaving * 0.04})`);
    if (showing) {
      const made = span(t, p.reveal + 0.1, p.done), web = !p.art;
      el.canvas.style.visibility = web ? 'hidden' : ''; el.site.style.visibility = web ? '' : 'hidden';
      if (web) {
        if (activeDashKind !== p.kind && DASHBOARDS[p.kind]) {
          activeDashKind = p.kind;
          const d = DASHBOARDS[p.kind];
          if (dashNav) dashNav.textContent = d.nav;
          if (dashHeading) dashHeading.innerHTML = d.heading;
          if (dashSub) dashSub.innerHTML = d.sub;
          if (dashCta) dashCta.innerHTML = d.cta;
          dashCards.forEach((c, idx) => { if (d.cards[idx]) c.textContent = d.cards[idx]; });
        }
        blocks.forEach((b, i) => { const k = out(span(made, i * 0.095, i * 0.095 + 0.26)); b.style.opacity = k; b.style.transform = `translateY(${(1 - k) * 14}px)`; });
      }
      else { paint(p, made); el.canvas.style.transform = `scale(${1 + span(t, p.reveal, p.end) * 0.05})`; }
      set(el.sweep, Math.sin(made * Math.PI) * 0.9, `translateX(${mix(-60, 105, ease(made))}%)`);
    }

    // Cursor: slightly curved moves, a dip when it clicks, out of the way while the result shows
    const a = ease(span(t, 0.5, p.focus - 0.12)), b = ease(span(t, p.typed + 0.35, p.press - 0.15));
    const c = ease(span(t, p.load + 0.2, p.load + 1.3));
    const x = mix(mix(mix(REST[0], BOX[0], a), GO[0], b), REST[0], c) + Math.sin(a * Math.PI) * 10;
    const y = mix(mix(mix(REST[1], BOX[1], a), GO[1], b), REST[1], c) - Math.sin(a * Math.PI) * 16 + Math.sin(b * Math.PI) * 14;
    const tap = Math.max(dip, Math.abs(t - p.focus) < 0.13 ? Math.cos(((t - p.focus) / 0.13) * (Math.PI / 2)) : 0);
    set(el.cursor, 1 - 0.999 * span(t, p.reveal - 0.6, p.reveal) * (1 - span(t, p.end - 0.3, p.end)), `translate(${x}px, ${y}px) scale(${1 - tap * 0.18})`);

    // The robot reads along as it types, looks up at the result, and blinks
    const look = typing ? [Math.sin(t * 2.4) * 9, 14] : showing ? [4, 5] : loading ? [Math.sin(t * 3) * 10, -4] : [0, 4];
    const blink = (time + 0.4) % 3.1 < 0.14 ? 0.1 : 1;
    el.eyes.style.transform = `translate(${look[0]}px, ${look[1]}px) scaleY(${blink * (typing ? 0.72 : 1)})`;
    text(el.status, t < p.focus ? studio.status.ready : t < p.press ? studio.status.typing : t < p.done ? studio.status.working : p.kind);
  }

  const fit = () => { el.fit.style.transform = `scale(${root.clientWidth / picture.width})`; };
  new ResizeObserver(fit).observe(root); fit();
  el.fit.hidden = false;
  if (still) { // reduced motion: one finished picture
    const show = () => render(plan[0].done + 1);
    show(); prepare(show);
    figure.classList.add('is-in');
    return { enter() {}, leave() {} };
  }

  let time = 0, last = 0, frame = 0, seen = false, settled = false, timer = 0;
  const loop = (now) => {
    const step = Math.min(0.05, (now - last) / 1000), { p, t } = locate(time);
    last = now;
    // Keep "creating" until the picture really is ready.
    if (!p.art || art[p.art] || t + step < p.reveal - 0.1 || t > p.reveal) time += step;
    render(time); frame = requestAnimationFrame(loop);
  };
  const toggle = () => {
    const run = seen && settled && !document.hidden;
    el.fit.classList.toggle('is-running', run);
    if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
    if (!run && frame) { cancelAnimationFrame(frame); frame = 0; }
  };
  render(0);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; toggle(); }, { threshold: 0.2 }).observe(root);
  document.addEventListener('visibilitychange', toggle);

  return {
    enter() {
      if (figure.classList.contains('is-in')) return;
      figure.classList.add('is-in');
      time = 0; render(0); prepare();
      clearTimeout(timer); timer = setTimeout(() => { settled = true; toggle(); }, ENTRANCE);
    },
    leave() {
      if (!figure.classList.contains('is-in')) return;
      figure.classList.remove('is-in');
      clearTimeout(timer); settled = false; toggle();
    },
  };
}
