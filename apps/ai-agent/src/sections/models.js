import { models } from '../content.js';
import { each, heading } from '../components/html.js';

// Where each logo floats around the heading on wide screens (% of the stage),
// its hover glow (brand colour, or light blue for black logos), and the length of one float.
const spots = {
  chatgpt: [22, 17, '#64b5f6', 7.2],
  claude: [50, 11, '#d97757', 8.1],
  deepseek: [78, 17, '#4d6bfe', 7.6],
  gemini: [92, 50, '#3186ff', 8.6],
  kimi: [8, 50, '#1783ff', 7.9],
  grok: [22, 85, '#64b5f6', 8.4],
  perplexity: [50, 91, '#22b8cd', 7.4],
  qwen: [78, 85, '#082dff', 8.8],
};

// Logo files in public/logos are the brands' own marks, unaltered.
const logo = (m, i) => {
  const [x, y, glow, time] = spots[m.logo];
  return `
      <li data-reveal style="--i:${i};--x:${x}%;--y:${y}%;--glow:${glow};--time:${time}s">
        <div class="logo-float"><img src="./logos/${m.logo}.svg" width="96" height="96" alt="" /></div>
        <span class="logo-shadow"></span>
        <span>${m.name}</span>
      </li>`;
};

export const view = () => `
<section class="models" id="models">
  <div class="wrap">
    <div class="model-stage">
      ${heading(models.title, models.intro)}
      <ul class="model-logos" role="list">${each(models.items, logo)}
      </ul>
    </div>
  </div>
</section>`;
