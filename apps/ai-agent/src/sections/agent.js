import { agent } from '../content.js';
import { each } from '../components/html.js';

// Same 24px outline style as the shared icons.
const glyph = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const glyphs = {
  input: glyph('M4 4.5h16v11.500h-9l-4 4v-4H4zM8 8.500h8M8 12h5'),
  understand: glyph('M12 5a3 3 0 1 0-6 .125 4 4 0 0 0-2.526 5.770 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18zM12 5a3 3 0 1 1 6 .125 4 4 0 0 1 2.526 5.770 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18z'),
  plan: glyph('M11 6h9M11 12h9M11 18h9M3.500 6l1.500 1.500 2.500-3M3.500 12l1.500 1.500 2.500-3M3.500 18l1.500 1.500 2.500-3'),
  tools: glyph('M14.700 6.300a1 1 0 0 0 0 1.400l1.600 1.600a1 1 0 0 0 1.400 0l3.770-3.770a6 6 0 0 1-7.940 7.940l-6.910 6.910a2.120 2.120 0 0 1-3-3l6.910-6.910a6 6 0 0 1 7.940-7.940l-3.760 3.760z'),
  act: glyph('M13 2.500L4.500 13.500H12l-1 8 8.500-11H12z'),
  result: glyph('M21 11v1a9 9 0 1 1-5.300-8.200M8.500 11.500l3 3L21 5'),
  hub: glyph('M6 6h12v12H6zM18 6l4-4M18.500 2H22v3.500M6 18l-4 4M2 18.500V22h3.500M12 8.700l.9 2.400 2.400.9-2.400.9-.9 2.400-.9-2.400-2.400-.9 2.400-.9z'),
};

// The connectors, in the order the work moves. at: when the light sets off
// along it (seconds into each round); back: when it returns.
const links = [
  { id: 'input-understand', at: 0.4 },
  { id: 'understand-hub', at: 1.8 },
  { id: 'hub-plan', at: 3.2, back: 4.6, both: true },
  { id: 'input-plan', both: true },
  { id: 'hub-tools', at: 6 },
  { id: 'tools-act', at: 7.4 },
  { id: 'act-result', at: 8.8 },
];
const lit = { input: 0, understand: 1.4, plan: 4.2, tools: 7, act: 8.4, result: 9.8 };

const head = '<path class="flow-head" d="M-8 -7L0 0L-8 7"/>';

const SIM_PRESETS = [
  {
    id: 'whatsapp',
    label: 'WhatsApp Lead Reply',
    prompt: 'A new lead asked about pricing and batch timings on WhatsApp. Draft a polite reply.',
    intent: 'Sales Enquiry • Pricing & Schedule',
    tools: 'CRM Lookup + WhatsApp Draft',
    output: 'Hi! Thanks for reaching out to Tech Tycoon. Our 3-Hour LIVE AI Agents Masterclass is ₹99 (Online). Next batch dates are shared inside the WhatsApp group right after registration. Shall I send you the registration link?',
  },
  {
    id: 'email',
    label: 'Follow-Up Email',
    prompt: 'Send a follow-up email to a client who attended yesterday’s demo and ask for a call.',
    intent: 'Client Follow-Up • Schedule Call',
    tools: 'Calendar Check + Email Composer',
    output: 'Subject: Quick follow-up from yesterday’s AI demo\nHi [Name], great speaking with you yesterday! I’ve attached the workflow summary we discussed. Would Thursday at 4:00 PM IST work for a 15-minute call?',
  },
  {
    id: 'summary',
    label: 'Daily Sales Summary',
    prompt: 'Summarize today’s 18 new registrations and highlight pending payments for my team.',
    intent: 'Operations Digest • Daily Report',
    tools: 'Google Sheet Reader + Slack Summary',
    output: 'Daily Digest: 18 total leads • 14 Verified Paid (₹1,386) • 4 Pending Checkout. Top source: Meta Lead Campaign (72%). Action: Follow up with the 4 pending leads before 6 PM.',
  },
];

export const view = () => `
<section class="agent tint" id="agent" aria-labelledby="agent-title">
  <div class="wrap">
    <div class="agent-head" data-reveal>
      <h2 id="agent-title">${agent.title}</h2>
      <p>${agent.intro}</p>
    </div>

    <div class="agent-sim" data-sim data-reveal>
      <div class="agent-sim-top">
        <span class="agent-sim-badge">Interactive Demo</span>
        <div class="agent-sim-chips" role="group" aria-label="Sample AI Agent tasks">
          ${each(SIM_PRESETS, (p, i) => `<button type="button" class="sim-chip${i === 0 ? ' is-active' : ''}" data-sim-preset="${p.id}">${p.label}</button>`)}
        </div>
      </div>
      <form class="agent-sim-bar" data-sim-form>
        <label class="sr" for="agent-sim-input">Enter a task for the AI Agent</label>
        <input id="agent-sim-input" type="text" maxlength="160" value="${SIM_PRESETS[0].prompt}" placeholder="Type any business or work task..." data-sim-input />
        <button type="submit" class="btn btn-solid sim-run-btn" data-sim-run>Run Agent ${glyph('M13 2.500L4.500 13.500H12l-1 8 8.500-11H12z')}</button>
      </form>
      <div class="agent-sim-out" data-sim-out aria-live="polite">
        <div class="sim-meta">
          <span class="sim-pill"><strong>Understood:</strong> <span data-sim-intent>${SIM_PRESETS[0].intent}</span></span>
          <span class="sim-pill"><strong>Tools:</strong> <span data-sim-tools>${SIM_PRESETS[0].tools}</span></span>
          <span class="sim-pill sim-pill-safe">Human Approval Ready</span>
        </div>
        <pre class="sim-draft" data-sim-draft>${SIM_PRESETS[0].output}</pre>
      </div>
    </div>

    <div class="flow-map" data-flow data-reveal>
      <svg class="flow-lines" aria-hidden="true">${each(links, (l, i) => `<g data-link="${l.id}" style="--i:${i}"><path class="flow-line" pathLength="1"/>${head}${l.both ? head : ''}${l.at === undefined ? '' : `<circle class="flow-light" r="5.500" style="--at:${l.at}s"/>`}${l.back ? `<circle class="flow-light is-back" r="5.500" style="--at:${l.back}s"/>` : ''}</g>`)}</svg>
      <div class="flow-hub" data-node="hub"><span class="hub-neck" data-neck></span><span class="hub-disc" data-disc>${glyphs.hub}<b>${agent.hub}</b></span></div>
      <ol role="list">${each(agent.stages, (s, i) => `
        <li class="flow-node flow-${s.icon}" data-node="${s.icon}" style="--i:${i};--at:${lit[s.icon]}s">
          <span class="flow-icon" data-icon>${glyphs[s.icon]}</span>
          <h3 data-pill>${s.name}</h3>
          <p>${s.text}</p>
        </li>`)}
      </ol>
    </div>
  </div>
</section>`;

// Draws the connectors between wherever the stages stand at this screen size.
export function mount(root) {
  const flow = root.querySelector('[data-flow]');
  const GAP = 8, round = (n) => Math.round(n * 10) / 10;

  function draw() {
    const o = flow.getBoundingClientRect();
    const box = (el) => {
      const b = el.getBoundingClientRect(), x = b.left - o.left, y = b.top - o.top;
      return { l: x, r: x + b.width, t: y, b: y + b.height, x: x + b.width / 2, y: y + b.height / 2 };
    };
    const part = (node, name) => box(flow.querySelector(`[data-node="${node}"]${name ? ` [data-${name}]` : ''}`));
    const R = o.width < 600 ? 14 : 24;

    // Out sideways, then one rounded corner, then down. Or straight across.
    const over = (x1, y1, x2, y2) => ({ d: `M${x1} ${y1}H${x2 - Math.sign(x2 - x1) * R}Q${x2} ${y1} ${x2} ${y1 + R}V${y2}`, start: [x1, y1, x2 > x1 ? 180 : 0], end: [x2, y2, 90] });
    const across = (x1, x2, y) => ({ d: `M${x1} ${y}H${x2}`, start: [x1, y, 180], end: [x2, y, 0] });

    const input = part('input', 'pill'), understand = part('understand', 'pill'), plan = part('plan', 'pill');
    const neck = part('hub', 'neck'), disc = part('hub', 'disc'), ring = (disc.r - disc.l) * 0.1;
    const tools = part('tools', 'icon'), act = part('act', 'icon'), result = part('result', 'icon');
    const shapes = {
      'input-understand': over(input.l - GAP, input.y, understand.x, part('understand', 'icon').t - GAP),
      'input-plan': over(input.r + GAP, input.y, plan.x, part('plan', 'icon').t - GAP),
      'understand-hub': across(understand.r + GAP, neck.l - GAP, understand.y),
      'hub-plan': across(neck.r + GAP, plan.l - GAP, plan.y),
      'hub-tools': over(disc.l - ring - GAP, disc.y, tools.x, tools.t - GAP),
      'tools-act': across(tools.r + GAP, act.l - GAP, tools.y),
      'act-result': across(act.r + GAP, result.l - GAP, act.y),
    };
    for (const g of flow.querySelectorAll('[data-link]')) {
      const { d, start, end } = shapes[g.dataset.link], path = d.replace(/-?\d+\.\d+/g, (n) => round(+n));
      g.querySelector('.flow-line').setAttribute('d', path);
      g.querySelectorAll('.flow-head').forEach((h, i) => { const [x, y, turn] = i ? start : end; h.setAttribute('transform', `translate(${round(x)} ${round(y)}) rotate(${turn})`); });
      g.querySelectorAll('.flow-light').forEach((c) => { c.style.offsetPath = `path("${path}")`; });
    }
  }
  new ResizeObserver(draw).observe(flow);
  document.fonts?.ready.then(draw);
  draw();

  // Interactive AI Agent simulator: highlights each stage in the 6-step flow and previews the drafted output.
  const simForm = root.querySelector('[data-sim-form]');
  const simInput = root.querySelector('[data-sim-input]');
  const simIntent = root.querySelector('[data-sim-intent]');
  const simTools = root.querySelector('[data-sim-tools]');
  const simDraft = root.querySelector('[data-sim-draft]');
  const simOut = root.querySelector('[data-sim-out]');
  const presetBtns = [...root.querySelectorAll('[data-sim-preset]')];
  const stageOrder = ['input', 'understand', 'plan', 'tools', 'act', 'result'];
  let simRunId = 0;

  async function runSimulation(promptText, preset) {
    const id = ++simRunId;
    const text = String(promptText || '').trim() || SIM_PRESETS[0].prompt;
    const matched = preset || SIM_PRESETS.find((p) => p.prompt === text);
    simOut?.classList.add('is-running');
    if (simIntent) simIntent.textContent = 'Analyzing request...';
    if (simTools) simTools.textContent = 'Selecting workflow...';
    if (simDraft) simDraft.textContent = 'Agent is planning steps...';

    for (const stage of stageOrder) {
      if (id !== simRunId) return;
      flow.querySelectorAll('.flow-node').forEach((n) => n.classList.remove('is-sim-lit'));
      flow.querySelector(`.flow-${stage}`)?.classList.add('is-sim-lit');
      await new Promise((r) => setTimeout(r, 240));
    }
    if (id !== simRunId) return;
    flow.querySelectorAll('.flow-node').forEach((n) => n.classList.remove('is-sim-lit'));

    if (matched) {
      simIntent.textContent = matched.intent;
      simTools.textContent = matched.tools;
      simDraft.textContent = matched.output;
    } else {
      simIntent.textContent = 'Custom Task • Workflow Automation';
      simTools.textContent = 'Prompt Router + Draft Composer';
      simDraft.textContent = `Goal received: "${text}"\n\nStep 1: Parsed key entities & deadline.\nStep 2: Prepared structured draft for your review.\nStatus: Ready for 1-click human approval.`;
    }
    simOut?.classList.remove('is-running');
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = SIM_PRESETS.find((p) => p.id === btn.dataset.simPreset);
      if (!preset) return;
      presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (simInput) simInput.value = preset.prompt;
      runSimulation(preset.prompt, preset);
    });
  });

  if (simForm) {
    simForm.addEventListener('submit', (e) => {
      e.preventDefault();
      presetBtns.forEach((b) => b.classList.remove('is-active'));
      runSimulation(simInput?.value);
    });
  }
}
