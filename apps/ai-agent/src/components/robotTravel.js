// The robot stands in the hero until the page scrolls. Then it goes down and
// across to the right end of the Register Now button in one short move, small
// by the time it gets there, and stays on it, pointing at it with both hands. Back at the top of
// the page it returns. It is upright throughout: only its height on the screen
// and its size ever change. There is never a second robot.
import { clamp, ramp, still } from '../lib/motion.js';

const ease = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const mix = (a, b, k) => a + (b - a) * k;
const SMALL = 84; // px tall once it stands on the button
const SPOT = 56; // px from the button's right edge to the robot's middle; the same as --spot in hero.css
const TIME = 0.95; // seconds for the move
const LEAVE = 24, RETURN = 8; // px scrolled; apart, so it never dithers between the two

// stage: the robot's box in the hero. shot(width, height): how the robot is
// framed inside it, as in hero.js. onPhase('home' | 'travel' | 'land').
export function mount({ root, stage, button, shot, actor, onPhase }) {
  if (still) return;
  const page = document.documentElement;

  // An empty copy keeps the robot's place in the hero, so nothing shifts. The
  // stage itself moves out to the body, above every section of the page.
  const place = stage.cloneNode(false);
  place.removeAttribute('data-stage');
  stage.before(place);
  stage.className = 'robot-free';
  document.body.append(stage);
  page.classList.add('robot-travels'); // see hero.css

  let g = null, away = scrollY > LEAVE, k = away ? 1 : 0; // k: 0 in the hero, 1 on the button
  let frame = 0, last = 0, phase = 'home';

  function measure() {
    const w = place.offsetWidth, h = place.offsetHeight, top = root.offsetTop + place.offsetTop;
    const s = page.classList.contains('robot-flat') ? { x: 0.5, y: 0.5, h: 0.62 } : shot(w, h);
    const tall = h * s.h, left = place.getBoundingClientRect().left;
    const isWide = window.innerWidth >= 720;
    const btnRect = button.getBoundingClientRect();
    const bar = button.closest('.sticky-cta-bar');
    const barHeight = bar ? bar.offsetHeight : 64;
    const barTop = window.innerHeight - barHeight;
    const btnCenterX = btnRect.width ? (btnRect.right - SPOT) : (isWide ? (window.innerWidth - 24 - SPOT) : (left + w * s.x));
    const shiftX = btnCenterX - (left + w * s.x);
    g = { small: SMALL / tall, drop: barTop - SMALL / 2 - 4 - (top + h * s.y), shiftX };
    page.style.setProperty('--robot-x', `${btnCenterX}px`);
    Object.assign(stage.style, {
      left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px`,
      transformOrigin: `${s.x * 100}% ${s.y * 100}%`,
    });
  }

  function draw() {
    const e = ease(k), scale = mix(1, g.small, e);
    stage.style.transform = `translate3d(${(g.shiftX * e).toFixed(2)}px, ${(g.drop * e).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    actor.shadow(1 - ramp(k, 0, 0.3)); // no floor beneath it once it has left the hero
    actor.detail(scale > 0.6 ? 1 : scale > 0.32 ? 0.6 : 0.32); // never draws more pixels than it shows
    const next = k === 0 ? 'home' : k > 0.6 ? 'land' : 'travel';
    if (next !== phase) {
      phase = next;
      page.classList.toggle('robot-away', phase !== 'home');
      onPhase(phase);
    }
  }

  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000), to = away ? 1 : 0;
    last = now;
    k = clamp(k + (away ? dt : -dt) / TIME);
    draw();
    frame = k === to ? 0 : requestAnimationFrame(step);
  }
  const check = () => {
    away = scrollY > (away ? RETURN : LEAVE);
    if (!frame && k !== (away ? 1 : 0)) { last = performance.now(); frame = requestAnimationFrame(step); }
  };
  const refresh = () => { measure(); draw(); };

  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', refresh);
  new ResizeObserver(refresh).observe(place); // the hero's own layout changed
  refresh();
  return refresh;
}
