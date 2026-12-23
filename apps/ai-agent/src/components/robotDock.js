// The Register Bot: the robot stands on the right end of the floating Register
// Now button, in front of a blue halo, pointing at the button and tapping it.
// It is always on screen. Tapping the robot or its speech bubble opens the
// registration form, the same as the button (registerPopup.js listens for data-open).
import { flatRobot } from './flatRobot.js';
import { register } from '../content.js';

const BELOW = 30; // px of the drawing area that overlaps the button, so the hands reach it
const size = () => (matchMedia('(min-width: 720px)').matches ? 128 : 104); // px tall as it stands on the button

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
  const box = () => ({ w: S * 1.6, h: S * 1.4 + BELOW });
  const shot = () => { const b = box(); return { x: 0.5, y: (b.h - BELOW - S / 2) / b.h, h: S / b.h }; };
  const actor = robots.addHost(el, { pose: 'point', shot, shadow: 0 });
  actor.shadow(0);

  const place = () => {
    S = size();
    const b = button.getBoundingClientRect(), { w, h } = box();
    if (!b.width) return;
    const spot = Math.round(S * 0.62); // from the button's right edge to the robot's middle
    button.style.setProperty('--spot', `${spot}px`);
    button.style.setProperty('--reach', `${Math.round(S * 0.4)}px`); // where its hands touch, either side of its middle
    Object.assign(el.style, {
      width: `${w}px`, height: `${h}px`,
      left: `${Math.round(b.right - spot - w / 2)}px`, top: `${Math.round(b.top - h + BELOW)}px`,
    });
    el.style.setProperty('--size', `${S}px`); el.style.setProperty('--below', `${BELOW}px`);
    document.documentElement.style.setProperty('--bot', `${S}px`);
  };

  addEventListener('resize', place);
  new ResizeObserver(place).observe(button);
  place();
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-on'))); // its entrance
}
