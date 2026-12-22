// Tiny view helpers shared by the sections.
export const each = (items, fn) => items.map(fn).join('');

export const icon = {
  arrow: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.6 4.6L19.5 7"/></svg>',
  cross: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>',
};

export const heading = (title, intro = '') =>
  `<header class="heading" data-reveal><h2>${title}</h2>${intro ? `<p>${intro}</p>` : ''}</header>`;
