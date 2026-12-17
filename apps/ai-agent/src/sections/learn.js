import { learn } from '../content.js';
import { each } from '../components/html.js';

const glyph = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icons = {
  bot: glyph('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13v2M15 13v2M2 14h2M20 14h2"/>'),
  wrench: glyph('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
  terminal: glyph('<path d="M4 17l6-5-6-5M12 19h8"/>'),
  zap: glyph('<path d="M13 2L4.5 13.5H12l-1 8.5 8.5-11.5H12z"/>'),
  briefcase: glyph('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  rocket: glyph('<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>'),
};

export const view = () => `
<section class="learn" id="learn" aria-labelledby="learn-title">
  <div class="wrap">
    <div class="section-head" data-reveal>
      <p class="section-badge">${learn.badge}</p>
      <h2 id="learn-title">${learn.title}</h2>
      <p>${learn.intro}</p>
    </div>
    <ul class="learn-grid" role="list">
      ${each(learn.items, (item, i) => `
      <li class="info-card" data-reveal style="--i:${i}">
        <span class="card-icon">${icons[item.icon] || icons.bot}</span>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
      </li>`)}
    </ul>
  </div>
</section>`;
