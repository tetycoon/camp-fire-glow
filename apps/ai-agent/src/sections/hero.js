import { hero } from '../content.js';
import { each } from '../components/html.js';
import { bigWord } from '../components/bigWord.js';
import { flatRobot } from '../components/flatRobot.js';
import * as register from '../components/register.js';
import * as popup from '../components/registerPopup.js';
import * as travel from '../components/robotTravel.js';
import * as laptop from '../components/laptop.js';
import { clamp, onProgress, ramp, still } from '../lib/motion.js';

// Same 24px outline style as the shared icons.
const glyph = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const glyphs = {
  mail: glyph('M3.5 6h17v12.5h-17zM4 6.5l8 6.5 8-6.5'),
  chat: glyph('M4 20l1.3-4.2A8 8 0 1 1 8.4 19zM9 10.5h6M9 13.5h4'),
  spark: glyph('M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z'),
};

export const view = () => `
<section class="hero" id="top" aria-label="Introduction">
  <div class="hero-pin" data-pin>
    <div class="word hero-word" data-word aria-hidden="true"></div>
    <div class="hero-stage" data-stage>${flatRobot}</div>

    <div class="hero-copy" data-fade>
      <h1>${hero.title}</h1>
      <p class="hero-sub">${hero.subtitle}</p>
      <ul class="highlights">${each(hero.highlights, (x) => `<li>${glyphs[x.icon]}${x.label}</li>`)}</ul>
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
  travel.mount({ stage: stageEl, button: q('open'), away: document.getElementById('parts'), shot, actor });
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
  // "Try it on the robot" buttons further down the page
  document.addEventListener('agent:try', (e) => {
    root.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    setTimeout(() => play(acts[e.detail]), still ? 0 : 900);
  });
  stageEl.addEventListener('click', (e) => {
    const s = actor.shot; if (!s) return;
    const b = stageEl.getBoundingClientRect();
    if (Math.hypot(e.clientX - b.left - b.width * s.x, e.clientY - b.top - b.height * s.y) < (b.height * s.h) / 2) actor.poke();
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
    actor.zoom(clamp(p / 0.92));
    dark.style.opacity = ramp(p, 0.3, 0.62);
    actor.cover(p >= 0.62);
    if (wide.matches) { if (p >= 0.66) photo.enter(); else if (p < 0.6) photo.leave(); }
  });
}
