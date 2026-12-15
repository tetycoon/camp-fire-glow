import { parts } from '../content.js';
import { each } from '../components/html.js';
import { bigWord } from '../components/bigWord.js';
import { flatRobot } from '../components/flatRobot.js';

const POSE = { goal: 'show', instructions: 'calm', knowledge: 'show', tools: 'draft', review: 'wait' };
// INSTRUCTIONS is too long to read behind a robot
const WORD = { goal: 'GOAL', instructions: 'RULES', knowledge: 'FACTS', tools: 'TOOLS', review: 'CHECK' };

export const view = () => `
<section class="parts" id="parts">
  <div class="parts-stage" aria-hidden="true">
    <div class="word" data-word></div>
    <div class="parts-robot" data-stage>${flatRobot}</div>
  </div>
  <div class="parts-copy">
    <h2 data-reveal>${parts.title}</h2>
    <ol>${each(parts.items, (p) => `
      <li data-part="${p.id}">
        <h3>${p.name}</h3>
        <p class="parts-does">${p.does}</p>
        <p class="parts-example"><span>In this session</span>${p.example}</p>
      </li>`)}
    </ol>
  </div>
</section>`;

export function mount(root, robots) {
  const say = bigWord(root.querySelector('[data-word]'), { width: 0.94, height: 0.24 });
  const actor = robots.addHost(root.querySelector('[data-stage]'), {
    pose: 'show', eyes: 'goal',
    shot: (w, h) => ({ x: 0.5, y: 0.6, h: Math.min(0.64, (w * 0.8) / h) }),
  });
  const items = [...root.querySelectorAll('[data-part]')];
  const select = (li) => {
    items.forEach((x) => x.classList.toggle('is-active', x === li));
    const id = li.dataset.part;
    say(WORD[id]); actor.pose(POSE[id], id);
  };
  select(items[0]);
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) select(e.target);
  }, { rootMargin: matchMedia('(min-width: 860px)').matches ? '-50% 0px -50% 0px' : '-72% 0px -28% 0px' });
  items.forEach((x) => io.observe(x));
}
