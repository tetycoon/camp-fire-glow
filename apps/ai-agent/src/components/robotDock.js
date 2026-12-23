// The Register Bot: the robot stands on the right end of the floating Register
// Now button, in front of a blue halo, pointing at the button and tapping it.
// It is always on screen. Tapping the robot or its speech bubble opens the
// registration form, the same as the button (registerPopup.js listens for data-open).
import { flatRobot } from './flatRobot.js';
import { register } from '../content.js';

const below = (S) => Math.round(S * 0.28); // px of the drawing area that overlaps the button, so the hands reach it
const size = () => (matchMedia('(min-width: 720px)').matches ? 76 : 60); // px tall as it stands on the button: compact

export function mount({ button, robots }) {
  const el = document.createElement('div');
  el.className = 'robot-dock';
  el.innerHTML = `${flatRobot}
    <span class="dock-halo" aria-hidden="true"></span>
    <button class="dock-hit" type="button" tabindex="-1" aria-hidden="true" data-open></button>
    <button class="dock-say" type="button" tabindex="-1" aria-hidden="true" data-open>${register.botSay}</button>`;
  document.body.append(el);

  let S = size();
  // Robot's centre and height as fractions of the box: its feet rest on the button's top edge.
  const box = () => ({ w: Math.round(S * 1.3), h: Math.round(S * 1.3) + below(S) });
  const shot = () => { const b = box(), B = below(S); return { x: 0.5, y: (b.h - B - S / 2) / b.h, h: S / b.h }; };
  const actor = robots.addHost(el, { pose: 'point', shot, shadow: 0 });
  actor.shadow(0);

  const place = () => {
    S = size();
    const b = button.getBoundingClientRect(), { w, h } = box(), B = below(S);
    if (!b.width) return;
    // Its middle: near the button's right end, but never so far right that any of it leaves the screen.
    const mid = Math.min(b.right - Math.round(S * 0.62), innerWidth - 6 - w / 2);
    button.style.setProperty('--spot', `${Math.round(b.right - mid)}px`);
    button.style.setProperty('--reach', `${Math.round(S * 0.4)}px`); // where its hands touch, either side of its middle
    Object.assign(el.style, { width: `${w}px`, height: `${h}px`, left: `${Math.round(mid - w / 2)}px`, top: `${Math.round(b.top - h + B)}px` });
    el.style.setProperty('--size', `${S}px`); el.style.setProperty('--below', `${B}px`);
    document.documentElement.style.setProperty('--bot', `${S}px`);
  };

  addEventListener('resize', place);
  new ResizeObserver(place).observe(button);
  place();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-on'))); // its entrance
}
