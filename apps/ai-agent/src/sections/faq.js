import { faq } from '../content.js';
import { each } from '../components/html.js';

export const view = () => `
<section class="faq tint" id="faq" aria-labelledby="faq-title">
  <div class="wrap">
    <div class="section-head" data-reveal>
      <p class="section-badge">${faq.badge}</p>
      <h2 id="faq-title">${faq.title}</h2>
      <p>${faq.intro}</p>
    </div>
    <div class="faq-list" data-faq-list>
      ${each(faq.items, (item, i) => `
      <details class="faq-item" ${i === 0 ? 'open' : ''}>
        <summary>
          <span>${item.q}</span>
          <svg class="icon faq-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
        </summary>
        <div class="faq-answer">
          <p>${item.a}</p>
        </div>
      </details>`)}
    </div>
  </div>
</section>`;
