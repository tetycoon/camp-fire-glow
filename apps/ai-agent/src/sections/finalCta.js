import { finalCta } from '../content.js';
import { each, icon } from '../components/html.js';

export const view = () => `
<section class="final-cta" id="register-final" aria-labelledby="final-cta-title">
  <div class="wrap">
    <div class="final-cta-box" data-reveal>
      <h2 id="final-cta-title">${finalCta.headline}</h2>
      <p class="final-cta-sub">${finalCta.subheadline}</p>
      <ul class="final-cta-badges" role="list">
        ${each(finalCta.badges, (b) => `<li>${b}</li>`)}
      </ul>
      <div class="final-cta-action">
        <a class="btn btn-solid final-cta-btn" href="#register" data-final-register>
          <span>${finalCta.cta}</span>${icon.arrow}
        </a>
      </div>
      <p class="final-cta-note">${finalCta.note}</p>
    </div>
  </div>
</section>`;

export function mount(root) {
  const btn = root?.querySelector('[data-final-register]');
  if (!btn) return;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('[data-open]')?.click();
  });
}
