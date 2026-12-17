import { trainer } from '../content.js';
import { each, icon } from '../components/html.js';

export const view = () => `
<section class="trainer" id="trainer" aria-labelledby="trainer-title">
  <div class="wrap">
    <div class="section-head" data-reveal>
      <p class="section-badge">${trainer.badge}</p>
      <h2 id="trainer-title">${trainer.title}</h2>
    </div>
    <div class="trainer-card" data-reveal>
      <div class="trainer-media">
        <img src="${trainer.photo}" alt="${trainer.photoAlt}" width="400" height="400" loading="lazy" />
      </div>
      <div class="trainer-body">
        <h3>${trainer.name}</h3>
        <p class="trainer-role">${trainer.designation}, ${trainer.organization}</p>
        <p class="trainer-intro">${trainer.intro}</p>
        <div class="trainer-expect">
          <h4>${trainer.expectTitle}</h4>
          <ul role="list">
            ${each(trainer.expect, (item) => `<li>${icon.check}<span>${item}</span></li>`)}
          </ul>
        </div>
      </div>
    </div>
  </div>
</section>`;
