import { hero } from '../content.js';
import { each, icon } from '../components/html.js';
import * as register from '../components/register.js';
import * as popup from '../components/registerPopup.js';
import * as dock from '../components/robotDock.js';
import * as laptop from '../components/laptop.js';
import { onProgress, still } from '../lib/motion.js';

// Bubbles rising behind the hero. Fixed values, so the page renders the same every time.
// x: % from the left, s: size in px, t: seconds to rise, d: delay (negative: already on the way), w: sideways sway in px.
const random = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const rnd = random(7);
const bubbles = Array.from({ length: 24 }, (_, i) => ({
  x: ((i * 41.3 + rnd() * 9) % 100).toFixed(1),
  s: Math.round(8 + rnd() ** 2 * 46),
  t: (11 + rnd() * 13).toFixed(1),
  d: (-rnd() * 24).toFixed(1),
  w: Math.round(12 + rnd() * 26) * (i % 2 ? 1 : -1),
  soft: i % 5 === 0, // a few slightly blurred, as if further away
}));

// Small outline glyphs for the floating chips and sparkles.
const glyph = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const glyphs = {
  bot: glyph('M12 4v3M7 7h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3zM9.500 12.500v1M14.500 12.500v1M2 12v3M22 12v3'),
  bolt: glyph('M13 2.500L4.500 13.500H12l-1 8 8.500-11H12z'),
  check: glyph('M21 11v1a9 9 0 1 1-5.300-8.200M8.500 11.500l3 3L21 5'),
  live: glyph('M4 6h16v10H4zM9 20h6M12 16v4'),
};
const sparkle = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500c.6 5.400 3.100 8 9 9-5.900 1-8.400 3.600-9 9-.6-5.400-3.100-8-9-9 5.900-1 8.400-3.600 9-9z"/></svg>';

export const view = () => `
<section class="hero" id="top" aria-labelledby="hero-title">
  <div class="hero-main">
    <div class="hero-bg" aria-hidden="true"><i class="hero-blob b1"></i><i class="hero-blob b2"></i><i class="hero-blob b3"></i><i class="hero-grid"></i>
      <span class="hero-bubbles">${each(bubbles, (b) => `<i${b.soft ? ' class="soft"' : ''} style="--x:${b.x}%;--s:${b.s}px;--t:${b.t}s;--d:${b.d}s;--w:${b.w}px"></i>`)}</span>
    </div>
    <div class="hero-inner">
      <div class="hero-copy">
        <p class="hero-tag hero-in" style="--d:0"><span class="hero-dot" aria-hidden="true"></span>${hero.tag}</p>
        <h1 id="hero-title" class="hero-in" style="--d:1">${hero.title[0]} <span class="hero-accent">${hero.title[1]}</span></h1>
        <p class="hero-sub hero-in" style="--d:2">${hero.subtitle}</p>
        <div class="hero-ctas hero-in" style="--d:3">
          <a class="btn btn-solid hero-cta" href="${hero.cta.href}"><span>${hero.cta.label}</span>${icon.arrow}</a>
          <button class="btn hero-cta-alt" type="button" aria-haspopup="dialog" aria-controls="register-popup" data-open>${hero.register}</button>
        </div>
        <div class="hero-models hero-in" style="--d:4">
          <ul class="hero-logos" role="list">${each(hero.models, (m) => `<li><img src="./logos/${m.logo}.svg" width="20" height="20" alt="${m.name}" loading="lazy" /></li>`)}</ul>
          <span>${hero.modelsNote}</span>
        </div>
      </div>

      <div class="hero-visual">
        <div class="hero-float">
          <div class="hero-frame">
            <img src="${hero.image.src}" width="${hero.image.width}" height="${hero.image.height}" alt="${hero.image.alt}" fetchpriority="high" decoding="async" />
          </div>
        </div>
        ${each(hero.chips, (c, i) => `<p class="hero-chip chip-${i + 1}" aria-hidden="true"><span>${glyphs[c.icon]}</span>${c.text}</p>`)}
        <span class="hero-spark s1">${sparkle}</span><span class="hero-spark s2">${sparkle}</span><span class="hero-spark s3">${sparkle}</span>
        <i class="hero-node n1" aria-hidden="true"></i><i class="hero-node n2" aria-hidden="true"></i><i class="hero-node n3" aria-hidden="true"></i>
      </div>
    </div>

    ${popup.button()}
    ${popup.wrap(register.view())}
  </div>
  <figure class="hero-picture" data-picture>${laptop.view()}</figure>
</section>`;

export function mount(root, robots) {
  const q = (s) => root.querySelector(`[data-${s}]`);
  register.mount(q('register'));
  popup.mount(root);

  // The laptop photo makes its entrance as it scrolls into view.
  const photo = laptop.mount(q('picture'));
  new IntersectionObserver(([e]) => { if (e.isIntersecting) photo.enter(); }, { threshold: 0.35 }).observe(q('picture'));

  // The robot stands on the floating Register Now button and taps it.
  dock.mount({ button: root.querySelector('.register-open'), robots });

  // A light parallax: the picture drifts up a little slower than the page as the hero scrolls away.
  const visual = root.querySelector('.hero-visual'), main = root.querySelector('.hero-main');
  if (!still) onProgress(main, (r) => Math.max(0, -r.top), (y) => { visual.style.translate = `0 ${(y * 0.12).toFixed(1)}px`; });
  robots.onTap = () => popup.tapped(root);
}
