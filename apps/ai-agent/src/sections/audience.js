import { audience } from '../content.js';
import { each } from '../components/html.js';

const glyph = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icons = {
  grad: glyph('<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12.5V17c0 1.66 2.69 3 6 3s6-1.34 6-3v-4.5"/>'),
  briefcase: glyph('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  building: glyph('<path d="M4 21h16M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>'),
  sparkles: glyph('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'),
};

export const view = () => `
<section class="audience tint" id="audience" aria-labelledby="audience-title">
  <div class="wrap">
    <div class="section-head" data-reveal>
      <p class="section-badge">${audience.badge}</p>
      <h2 id="audience-title">${audience.title}</h2>
      <p>${audience.intro}</p>
    </div>
    <ul class="audience-grid" role="list">
      ${each(audience.items, (item, i) => `
      <li class="info-card" data-reveal style="--i:${i}">
        <span class="card-icon">${icons[item.icon] || icons.sparkles}</span>
        <h3>${item.title}</h3>
        <p>${item.text}</p>
      </li>`)}
    </ul>
  </div>
</section>`;
