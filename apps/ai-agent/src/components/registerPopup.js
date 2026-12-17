// Phones only: the registration form waits behind a button fixed
// to the bottom of the screen and opens as a popup. It is the very same form, not a copy; on wider
// screens this wrapper has no effect (see the end of hero.css): there the button
// shows once the page scrolls and leads back up to the form.
import { register } from '../content.js';
import { icon } from './html.js';

const taps = ['left', 'right'].map((side) => `<svg class="tap tap-${side}" viewBox="-16 0 32 16" aria-hidden="true" data-tap><path d="M-7.500 4.500L-12 7.500M0 6.500V12M7.500 4.500L12 7.500"/></svg>`).join('');

export const button = () => `
<div class="sticky-cta-bar" data-sticky-bar>
  <div class="sticky-cta-info">
    <strong>AI Agents LIVE Masterclass</strong>
    <span>3-Hour Online Live Session • Date To Be Announced</span>
  </div>
  <button class="btn btn-solid register-open" type="button" aria-haspopup="dialog" aria-controls="register-popup" data-open>${register.open}${icon.arrow}${taps}</button>
</div>`;

// A quick flash of lines on the button where the robot's hands touch it.
export function tapped(root) {
  for (const mark of root.querySelectorAll('[data-tap]')) {
    mark.animate([
      { opacity: 0, transform: 'scale(0.45)' }, { opacity: 1, transform: 'scale(0.9)', offset: 0.3 }, { opacity: 0, transform: 'scale(1.2)' },
    ], { duration: 420, easing: 'ease-out' });
  }
}

export const wrap = (form) => `
<div class="register-popup" id="register-popup" tabindex="-1" data-popup>
  <button class="register-close" type="button" aria-label="${register.close}" data-close>${icon.cross}</button>
  ${form}
</div>`;

export function mount(root) {
  const bar = root.querySelector('[data-sticky-bar]');
  if (bar && bar.parentElement !== document.body) {
    document.body.append(bar);
  }
  const q = (s) => document.querySelector(`[data-${s}]`);
  const popup = q('popup'), opener = q('open'), phone = matchMedia('(max-width: 719px)');
  const isOpen = () => popup.classList.contains('is-open');

  // Everything but the popup. Only these are blocked, so Razorpay's own window,
  // which it adds to the page later, stays usable above the popup.
  const rest = () => {
    const list = [];
    for (let n = popup; n !== document.body; n = n.parentElement) list.push(...[...n.parentElement.children].filter((el) => el !== n && el.tagName !== 'SCRIPT'));
    return list;
  };
  let blocked = [];

  const open = () => {
    if (isOpen() || !phone.matches) return;
    blocked = rest().filter((el) => !el.inert);
    popup.classList.add('is-open');
    popup.setAttribute('role', 'dialog'); popup.setAttribute('aria-modal', 'true'); popup.setAttribute('aria-labelledby', 'register-title');
    document.documentElement.classList.add('register-is-open');
    blocked.forEach((el) => { el.inert = true; });
    popup.focus({ preventScroll: true }); // not a field: that would raise the keyboard at once
  };
  const close = () => {
    if (!isOpen()) return;
    blocked.forEach((el) => { el.inert = false; }); blocked = [];
    popup.classList.remove('is-open');
    for (const a of ['role', 'aria-modal', 'aria-labelledby']) popup.removeAttribute(a);
    document.documentElement.classList.remove('register-is-open');
    if (phone.matches) opener.focus({ preventScroll: true });
  };

  opener.addEventListener('click', () => {
    if (phone.matches) { open(); return; }
    const regEl = q('register');
    if (regEl && window.innerWidth < 1100) {
      regEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      scrollTo({ top: 0, behavior: 'smooth' });
    }
    const field = popup.querySelector('#reg-name');
    // Focus once the form is visible again: it is hidden while the hero is scrolled past.
    const until = Date.now() + 3000;
    const ready = () => {
      if (Date.now() > until) return;
      if (window.innerWidth >= 1100 && scrollY > 4) {
        requestAnimationFrame(ready);
      } else {
        setTimeout(() => field?.focus({ preventScroll: true }), 120);
      }
    };
    ready();
  });
  q('close').addEventListener('click', close);
  // A tap beside the card closes it too, if it also started there.
  let pressed = null;
  popup.addEventListener('pointerdown', (e) => { pressed = e.target; });
  popup.addEventListener('click', (e) => { if (e.target === popup && pressed === popup) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  phone.addEventListener('change', close);

  // If it was closed while a payment was being confirmed, the outcome must still be seen.
  new MutationObserver(() => {
    if (!q('registered').hidden || q('note').classList.contains('is-bad')) open();
  }).observe(q('register'), { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
}
