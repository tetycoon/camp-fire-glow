import { build, hero } from '../content.js';
import { each, heading, icon } from '../components/html.js';

const unconfirmed = new Set(['Confirmed date', 'Fee']);
const tries = ['clear', 'missing', 'optout'];

// One small working picture per step.
const visuals = {
  job: (s) => `<figure class="v-job"><blockquote>“${s.example}”</blockquote></figure>`,
  facts: (s) => `<ul class="v-facts">${each(s.facts, (f) => `<li><span>${f}</span><button type="button" data-fact aria-pressed="${!unconfirmed.has(f)}" aria-label="${f}: ${unconfirmed.has(f) ? 'not confirmed' : 'confirmed'}" data-name="${f}">${unconfirmed.has(f) ? 'Not confirmed' : 'Confirmed'}</button></li>`)}</ul>`,
  write: (s) => `<ol class="v-write">${each(s.fields, (f, i) => `<li style="--i:${i}">${f}</li>`)}</ol>`,
  test: (s) => `<ul class="v-test">${each(s.cases, (c, i) => `<li><button type="button" data-try="${tries[i]}"><span>${c}<small>“${hero.cases[i].enquiry}”</small></span><em>Run on robot</em></button></li>`)}</ul>`,
  improve: (s) => `<ul class="v-improve">${each(s.checks, (c, i) => `<li style="--i:${i}">${icon.check}${c}</li>`)}</ul>`,
};

export const view = () => `
<section class="build" id="build">
  <div class="wrap">
    ${heading(build.title, build.intro)}
    <ol class="steps">${each(build.steps, (s, i) => `
      <li class="step step-${s.id}" style="--n:${i}" data-reveal>
        <div class="step-copy"><span class="step-n" aria-hidden="true">${i + 1}</span><div><h3>${s.name}</h3><p>${s.text}</p></div></div>
        <div class="step-visual">${visuals[s.id](s)}</div>
      </li>`)}
    </ol>
  </div>
</section>`;

export function mount(root) {
  root.addEventListener('click', (e) => {
    const fact = e.target.closest('[data-fact]');
    if (fact) {
      const on = fact.getAttribute('aria-pressed') !== 'true';
      fact.setAttribute('aria-pressed', on);
      fact.textContent = on ? 'Confirmed' : 'Not confirmed';
      fact.setAttribute('aria-label', `${fact.dataset.name}: ${on ? 'confirmed' : 'not confirmed'}`);
    }
    const tryIt = e.target.closest('[data-try]');
    if (tryIt) document.dispatchEvent(new CustomEvent('agent:try', { detail: tryIt.dataset.try }));
  });
}
