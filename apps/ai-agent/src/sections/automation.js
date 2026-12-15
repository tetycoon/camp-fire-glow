import { automation as a } from '../content.js';
import { each, icon } from '../components/html.js';

const table = `
<table class="flow-table">
  <thead><tr>${each(a.email.columns, (c) => `<th scope="col">${c}</th>`)}</tr></thead>
  <tbody>${each(a.email.rows, (r) => `<tr>${each(r, (c, i) => `<td data-label="${a.email.columns[i]}">${c}</td>`)}</tr>`)}</tbody>
</table>`;
const steps = `<ol class="flow-steps">${each(a.whatsapp.steps, (s) => `<li>${s}</li>`)}</ol>`;

const tabs = [{ id: 'email', label: a.email.label, body: table }, { id: 'whatsapp', label: a.whatsapp.label, body: steps }];

export const view = () => `
<section class="automation" id="automation">
  <div class="wrap">
    <header class="heading" data-reveal><h2>${a.title}</h2></header>
    <dl class="roles">${each(a.roles, (r) => `<div data-reveal><dt>${r.who}</dt><dd>${r.does}</dd></div>`)}</dl>

    <div class="flow" data-reveal>
      <div class="tabs" role="tablist" aria-label="Workflows">
        ${each(tabs, (t, i) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="flow-${t.id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${t.label}</button>`)}
      </div>
      ${each(tabs, (t, i) => `<div role="tabpanel" id="flow-${t.id}" aria-labelledby="tab-${t.id}" ${i ? 'hidden' : ''}>${t.body}</div>`)}
    </div>

    <div class="kit">
      <div data-reveal><h3>${a.toolsTitle}</h3><dl class="tools">${each(a.tools, ([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`)}</dl></div>
      <div class="dont" data-reveal><h3>${a.dontTitle}</h3><ul>${each(a.dont, (d) => `<li>${icon.cross}${d}</li>`)}</ul></div>
    </div>
  </div>
</section>`;

export function mount(root) {
  const buttons = [...root.querySelectorAll('[role=tab]')];
  const select = (b) => {
    for (const x of buttons) {
      const on = x === b;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    }
  };
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => select(b));
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = buttons[(i + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
      select(next); next.focus();
    });
  });
}
