import { learn } from '../content.js';
import { each } from '../components/html.js';

// Line drawings for the cards, on a 24px grid like the other icons.
const drawings = {
  bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4.5M9.500 13v1M14.500 13v1M3 13h2M19 13h2"/>',
  wrench: '<path d="M14.700 6.300a4 4 0 0 0 5 5L13 18a2.120 2.120 0 0 1-3-3l6.700-6.700a4 4 0 0 1-5-5l2.600 2.600 2.300-.6.6-2.300z"/>',
  prompt: '<path d="M5 7l5 5-5 5M12 18h7"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  briefcase: '<rect x="3.500" y="7.500" width="17" height="12" rx="2"/><path d="M9 7.500V6a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 6v1.500"/>',
  rocket: '<path d="M5 19c0-3 1-5 3-6l3 3c-1 2-3 3-6 3z"/><path d="M8 13c2-5 6-8 11-8 0 5-3 9-8 11z"/><circle cx="14.500" cy="9.500" r="1.500"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${drawings[name]}</svg>`;

const card = (item, i) => `
      <li class="learn-card" data-reveal style="--i:${i}">
        <span class="learn-icon">${icon(item.icon)}</span>
        <h3>${item.name}</h3>
        <p>${item.text}</p>
      </li>`;

export const view = () => `
<section class="learn" id="learn" aria-labelledby="learn-title">  <div class="wrap">
    <header class="learn-head" data-reveal>
      <p class="learn-tag">${learn.tag}</p>
      <h2 id="learn-title">${learn.title}</h2>
      <p class="learn-intro">${learn.intro}</p>
    </header>
    <ul class="learn-grid" role="list">${each(learn.items, card)}
    </ul>
  </div>
</section>`;
