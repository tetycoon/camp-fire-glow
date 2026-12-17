import { nav } from '../content.js';
import { site } from '../site.config.js';
import { each } from './html.js';

const links = (items) => each(items, (l) => `<a href="${l.href}">${l.label}</a>`);

export const view = () => `
<a class="skip" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <nav class="nav-side" aria-label="Sections">${links(nav.left)}</nav>
  <a class="brand" href="#top" aria-label="${site.legalName}, back to top"><img class="brand-logo" src="./techtycoon-logo.png" alt="${site.legalName}" /></a>
  <nav class="nav-side nav-end" aria-label="Actions">${links(nav.right)}</nav>
  <button class="menu-button" type="button" aria-expanded="false" aria-controls="menu" data-menu-button>Menu</button>
</header>
<div class="menu" id="menu" data-menu hidden><nav aria-label="Menu">${links([...nav.left, ...nav.right])}</nav></div>`;

export function mount() {
  const bar = document.querySelector('[data-header]');
  const menu = document.querySelector('[data-menu]');
  const toggle = document.querySelector('[data-menu-button]');

  const setMenu = (open) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
    document.documentElement.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  matchMedia('(min-width: 860px)').addEventListener('change', () => setMenu(false));

  // Hide on the way down, return on the way up.
  // The hero is pinned on tall screens; where it scrolls, the bar reacts at once.
  const hero = document.querySelector('[data-pin]');
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - last) < 6) return;
    const away = y > innerHeight * 0.5 || hero.getBoundingClientRect().top < -6;
    bar.classList.toggle('is-hidden', y > last && away);
    bar.classList.toggle('is-floating', away);
    last = y;
  }, { passive: true });
}
