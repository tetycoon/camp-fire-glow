import { workflow } from '../content.js';

// "How Does an AI Agent Work?": five steps joined by arrows.
// Steps 2 and 3 (Understand, Plan) sit inside a dashed "AI Agent" group with a
// robot badge: that is the agent thinking. Pure HTML and CSS (workflow.css):
// a row on wide screens, a column on phones, with a soft light passing along.

const glyph = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const icons = {
  input: glyph('<circle cx="9" cy="8" r="3.2"/><path d="M3 19a6 6 0 0 1 12 0"/><path d="M15.5 4.5h5a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5H18l-2 2v-2h-.5"/>'),
  understand: glyph('<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>'),
  plan: glyph('<path d="M10 6h11M10 12h11M10 18h11"/><path d="M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17"/>'),
  action: glyph('<path d="M13 2L4.5 13.5H12l-1 8.5 8.5-11.5H12z"/>'),
  result: glyph('<circle cx="12" cy="12" r="9.5"/><path d="M8 12.5l2.7 2.7L16 9.8"/>'),
};

const robot = `
  <svg class="how-robot" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 15v-6" stroke="#94a3b8" stroke-width="2.6" stroke-linecap="round"/>
    <circle class="how-beacon" cx="32" cy="7.5" r="3.2"/>
    <rect x="9" y="26" width="5" height="11" rx="2.5" fill="#cbd5e1"/>
    <rect x="50" y="26" width="5" height="11" rx="2.5" fill="#cbd5e1"/>
    <rect x="13" y="15" width="38" height="31" rx="12" fill="#fff" stroke="#e2e8f0" stroke-width="1.5"/>
    <rect x="18.5" y="22" width="27" height="14" rx="7" fill="#1e293b"/>
    <g class="how-eyes"><circle cx="26.5" cy="29" r="3"/><circle cx="37.5" cy="29" r="3"/></g>
    <rect x="22" y="48" width="20" height="12" rx="6" fill="#fff" stroke="#e2e8f0" stroke-width="1.5"/>
    <circle cx="32" cy="54" r="2.6" fill="#42a5f5"/>
  </svg>`;

const step = (i) => {
  const s = workflow.steps[i];
  return `
        <li class="how-step how-${s.id}" style="--i:${i}" data-reveal>
          <span class="how-icon">${icons[s.id]}</span>
          <span class="how-num" aria-hidden="true">Step ${i + 1}</span>
          <h3><span class="sr">Step ${i + 1}: </span>${s.label}</h3>
          <p>${s.text}</p>
        </li>`;
};
const link = (i) => `
        <li class="how-link" style="--i:${i}" aria-hidden="true"><span></span></li>`;

export const view = () => `
<section class="how" id="workflow" aria-labelledby="how-title">
  <div class="wrap">
    <div class="section-head" data-reveal>
      <p class="section-badge">${workflow.badge}</p>
      <h2 id="how-title">${workflow.title}</h2>
      <p>${workflow.intro}</p>
    </div>
    <ol class="how-flow" role="list" aria-label="${workflow.title}">
      ${step(0)}${link(0)}
      <li class="how-group" data-reveal>
        <div class="how-hub" aria-hidden="true"><span class="how-diamond"></span>${robot}</div>
        <p class="how-group-label">AI Agent</p>
        <ol class="how-inner" role="list" aria-label="Inside the AI Agent">
          ${step(1)}${link(1)}${step(2)}
        </ol>
      </li>
      ${link(2)}${step(3)}${link(3)}${step(4)}
    </ol>
  </div>
</section>`;

