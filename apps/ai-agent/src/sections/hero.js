import { hero } from '../content.js';
import { bigWord } from '../components/bigWord.js';
import { flatRobot } from '../components/flatRobot.js';
import * as register from '../components/register.js';
import * as popup from '../components/registerPopup.js';
import * as travel from '../components/robotTravel.js';
import * as laptop from '../components/laptop.js';
import { clamp, onProgress, ramp, still } from '../lib/motion.js';

import { each } from '../components/html.js';

export const view = () => `
<section class="hero" id="top" aria-label="Introduction">
  <div class="hero-pin" data-pin>
    <div class="word hero-word" data-word aria-hidden="true"></div>
    <div class="hero-stage" data-stage>${flatRobot}</div>
    <div class="robot-hi-bubble" data-hi aria-live="polite">👋 Hi there!</div>

    <div class="hero-copy" data-fade>
      <p class="hero-badge">${hero.badge}</p>
      <h1>${hero.title}</h1>
      <p class="hero-lead">${hero.lead}</p>
      <p class="hero-sub">${hero.subtitle}</p>
      <ul class="hero-highlights" role="list">
        ${each(hero.highlights, (h) => `<li>${h}</li>`)}
      </ul>
      <p class="hero-date-note">${hero.dateNote}</p>
      <div class="hero-actions">
        <a class="btn btn-solid hero-cta-primary" href="#register" data-hero-register>${hero.primaryCta}</a>
        <a class="btn btn-outline hero-cta-secondary" href="#learn">${hero.secondaryCta}</a>
      </div>
    </div>

    ${popup.button()}
    ${popup.wrap(register.view())}

    <div class="hero-dark" data-dark aria-hidden="true"></div>
  </div>
  <figure class="hero-picture" data-picture>${laptop.view()}</figure>
</section>`;

const wait = (ms) => new Promise((done) => setTimeout(done, still ? 0 : ms));

// What the robot acts out for each sample enquiry: word, pose, how long.
const start = ['READING', 'read', 2300];
const reply = [start, ['DRAFTING', 'draft', 2600], ['APPROVE?', 'wait', 2400], ['LOGGED', 'done', 2600]];
const acts = { clear: reply, missing: reply, optout: [start, ['STOPPED', 'calm', 2600]] };

export function mount(root, robots) {
  const q = (s) => root.querySelector(`[data-${s}]`);
  const dark = q('dark'), stageEl = q('stage');
  const say = bigWord(q('word'), { width: 0.9, height: 0.27 });
  // Wide screens pin the hero and the robot stands between the two columns.
  // Elsewhere the hero scrolls normally and the stage is its own block.
  const pin = q('pin'), wide = matchMedia('(min-width: 1100px)');
  const shot = (w, h) => (wide.matches
    ? { x: 0.5, y: 0.6, h: Math.min(0.64, (w * 0.4) / h) }
    : { x: 0.5, y: 0.54, h: Math.min(0.86, w / h) });
  const actor = robots.addHost(stageEl, { pose: 'idle', shot });
  register.mount(q('register'));
  popup.mount(root);
  const heroRegBtn = q('hero-register');
  if (heroRegBtn) {
    heroRegBtn.addEventListener('click', (e) => {
      e.preventDefault();
      q('open')?.click();
    });
  }
  const photo = laptop.mount(q('picture'));
  // Where the hero is not pinned, the photo makes its entrance as it scrolls into view.
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !wide.matches) photo.enter(); }, { threshold: 0.35 }).observe(q('picture'));
  say('HELLO');

  let run = 0;
  async function play(act) {
    const id = ++run;
    for (const [word, pose, ms] of still ? act.slice(-1) : act) {
      say(word); actor.pose(pose);
      await wait(ms);
      if (id !== run) return;
    }
    if (!still) { say('HELLO'); actor.pose('idle'); }
  }
  // Once the page scrolls the act ends: the robot goes to the Register Now
  // button and points at it.
  const poses = { home: 'idle', travel: 'glide', land: 'point' };
  const refresh = travel.mount({
    root, stage: stageEl, button: document.querySelector('[data-open]'), shot, actor,
    onPhase(phase) { run++; say('HELLO'); actor.pose(poses[phase]); },
  });
  robots.onTap = () => popup.tapped(root);
  robots.ready.then(() => refresh?.()); // 3D or flat robot: they stand differently
  // "Try it on the robot" buttons further down the page
  document.addEventListener('agent:try', (e) => {
    root.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    setTimeout(() => play(acts[e.detail]), still ? 0 : 900);
  });
  root.querySelector('[data-hero-register]')?.addEventListener('click', (e) => {
    e.preventDefault();
    // Phones have no inline form, so the button opens the registration popup instead.
    if (matchMedia('(max-width: 719px)').matches) { document.querySelector('[data-open]')?.click(); return; }
    const regEl = document.getElementById('register');
    if (regEl) regEl.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => document.getElementById('reg-name')?.focus({ preventScroll: true }), 250);
  });

  let hiTimer = 0;
  const hiBubble = q('hi');
  const hitRobot = (e) => {
    const s = actor.shot;
    if (!s || e.target.closest('.register, button, a')) return false;
    const b = stageEl.getBoundingClientRect();
    return Math.hypot(e.clientX - b.left - b.width * s.x, e.clientY - b.top - b.height * s.y) < (b.height * s.h) / 2;
  };
  const showBotReply = (bubbleText, wordText, duration = 1700) => {
    actor.poke();
    say(wordText);
    if (hiBubble) {
      hiBubble.textContent = bubbleText;
      hiBubble.classList.add('is-hi');
    }
    clearTimeout(hiTimer);
    hiTimer = setTimeout(() => {
      if (hiBubble) hiBubble.classList.remove('is-hi');
      if (!run) say('HELLO');
    }, duration);
  };
  root.addEventListener('click', (e) => {
    if (hitRobot(e)) showBotReply('👋 Hi there!', 'HI 👋', 1700);
  });
  root.addEventListener('dblclick', (e) => {
    if (hitRobot(e)) showBotReply('See you in live session!', 'SEE YOU!', 2400);
  });

  // Opening: one run plays by itself.
  robots.ready.then(() => wait(2300)).then(() => { if (!run && !still && scrollY < innerHeight * 0.5) play(acts.clear); });

  const fades = root.querySelectorAll('[data-fade]'), word = q('word');
  // On short screens the hero scrolls to its end first, then pins.
  const pinned = (r, vh) => {
    if (!wide.matches) return 0;
    const lead = Math.max(0, pin.offsetHeight - vh);
    return clamp((-r.top - lead) / (vh * 1.3)); // the rest of the pin holds the photo still
  };
  onProgress(root, pinned, (p) => {
    if (still) return;
    const out = ramp(p, 0.04, 0.34);
    fades.forEach((el) => { el.style.opacity = 1 - out; el.style.translate = `0 ${out * -50}px`; el.style.visibility = out === 1 ? 'hidden' : ''; });
    word.style.scale = 1 + ramp(p, 0, 0.6) * 0.5; word.style.opacity = 1 - ramp(p, 0.25, 0.55);
    dark.style.opacity = ramp(p, 0.2, 0.42);
    if (wide.matches) { if (p >= 0.42) photo.enter(); else if (p < 0.36) photo.leave(); }
  });
}
