import { agent } from '../content.js';
import { each, icon } from '../components/html.js';

const lane = (l, kind) => `
<div class="lane lane-${kind}" data-reveal>
  <p class="lane-text"><strong>${l.name}</strong> ${l.text}</p>
  <ol class="lane-steps">${each(l.steps, (s, i) => `<li style="--i:${i}"${s.startsWith('Human') ? ' class="is-human"' : ''}><span>${s}</span>${i < l.steps.length - 1 ? icon.arrow : ''}</li>`)}</ol>
</div>`;

export const view = () => `
<section class="agent tint" id="agent" aria-label="What an agent does">
  <div class="wrap">
    <div class="lanes">${lane(agent.agent, 'agent')}</div>
  </div>
</section>`;
