// Scrolling carries the hero's robot straight down the page: it stays upright,
// only its height on the screen and its size ever change. At the end of the
// page it shrinks onto the Register Now button and points at it with both
// hands. It is the robot of the hero itself: there is never a second one.
import { clamp, ramp, still } from '../lib/motion.js';

const ease = (k) => k * k * (3 - 2 * k);
const mix = (a, b, k) => a + (b - a) * k;
const SMALL = 84; // px tall once it stands on the button

// stage: the robot's box in the hero. shot(width, height): how the robot is
// framed inside it, as in hero.js. onPhase('home' | 'travel' | 'land').
export function mount({ root, stage, button, shot, actor, onPhase }) {
  if (still) return;
  const page = document.documentElement, footer = document.querySelector('.footer');

  // An empty copy keeps the robot's place in the hero, so nothing shifts. The
  // stage itself moves out to the body, above every section of the page.
  const place = stage.cloneNode(false);
  place.removeAttribute('data-stage');
  stage.before(place);
  stage.className = 'robot-free';
  document.body.append(stage);
  page.classList.add('robot-travels'); // see hero.css

  let g = null, at = scrollY, frame = 0, last = 0, phase = 'home';

  function measure() {
    const w = place.offsetWidth, h = place.offsetHeight, top = root.offsetTop + place.offsetTop, vh = innerHeight;
    const s = page.classList.contains('robot-flat') ? { x: 0.5, y: 0.5, h: 0.62 } : shot(w, h);
    const wide = h >= vh; // the robot fills the hero and the hero is pinned
    const tall = h * s.h, home = top + h * s.y, floor = button.offsetTop;
    const travel = Math.min(tall, wide ? Math.min(vh * 0.2, 180) : Math.max(100, Math.min(vh * 0.14, 130)));
    const end = Math.max(1, page.scrollHeight - vh - 4);
    g = {
      tall, home, end,
      travel: travel / tall, small: Math.min(travel, SMALL) / tall,
      low: floor - travel * 0.5 - vh * 0.06, // lowest point of the trip, just above the button
      rest: floor - Math.min(travel, SMALL) / 2, // standing on it
      shrink: Math.min(end * 0.5, vh * (wide ? 0.55 : 0.45) + Math.max(0, wide ? h - vh : 0)),
      landing: Math.min(end * 0.4, Math.max(260, footer.offsetHeight)),
    };
    const left = place.getBoundingClientRect().left;
    page.style.setProperty('--robot-x', `${left + w * s.x}px`); // wider screens: the button waits right below it
    Object.assign(stage.style, {
      left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px`,
      transformOrigin: `${s.x * 100}% ${s.y * 100}%`,
    });
  }

  function draw() {
    const down = clamp(at / g.end), land = ease(ramp(at, g.end - g.landing, g.end));
    const scale = mix(mix(1, g.travel, ease(ramp(at, 0, g.shrink))), g.small, land);
    const centre = mix(mix(g.home, g.low, down), g.rest, land);
    stage.style.transform = `translate3d(0, ${(centre - g.home).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    actor.shadow(1 - ramp(at, 4, innerHeight * 0.14)); // no floor beneath it once it has left the hero
    actor.detail(scale > 0.6 ? 1 : scale > 0.32 ? 0.6 : 0.32); // never draws more pixels than it shows
    const next = at < 2 ? 'home' : land > 0.3 ? 'land' : 'travel';
    if (next !== phase) {
      phase = next;
      page.classList.toggle('robot-lands', phase === 'land');
      onPhase(phase);
    }
  }

  // Follows the scroll position with a little lag, which evens out wheel steps.
  function step(now) {
    const dt = Math.min(0.05, (now - last) / 1000), to = clamp(scrollY, 0, g.end);
    last = now;
    at += (to - at) * (1 - Math.exp(-8 * dt));
    if (Math.abs(to - at) < 0.3) at = to;
    draw();
    frame = at === to ? 0 : requestAnimationFrame(step);
  }
  const follow = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };
  const refresh = () => { measure(); at = clamp(at, 0, g.end); draw(); follow(); };

  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', refresh);
  new ResizeObserver(refresh).observe(document.body); // late fonts, content that changes height
  refresh();
  return refresh;
}
