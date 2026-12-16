// Loads the 3D stage after first paint and hands it to whichever host is on
// screen. Sections talk to this, never to Three.js directly.
import { still } from '../lib/motion.js';

const hosts = []; // { el, options, pose, eyes, ratio }
let stage = null, current = null, settle;
const ready = new Promise((done) => { settle = done; });

function activate() {
  const best = hosts.reduce((a, b) => (b.ratio > (a?.ratio ?? 0) ? b : a), null);
  if (!stage) return;
  if (best && best !== current) {
    current = best;
    stage.mount(best.el, { ...best.options, pose: best.pose, eyes: best.eyes });
    stage.setDetail(best.detail); stage.setShadow(best.shadow);
  }
  stage.setVisible(Boolean(best));
}

export const robot = {
  ready, // resolves once the robot (or its flat stand-in) is on the page
  addHost(el, options) {
    const host = { el, options, pose: options.pose, eyes: options.eyes, ratio: 0, detail: 1, shadow: 1 };
    hosts.push(host);
    new IntersectionObserver(([e]) => { host.ratio = e.isIntersecting ? e.intersectionRect.height : 0; activate(); },
      { threshold: [0, 0.05, 0.25, 0.5, 0.75, 1] }).observe(el);
    const live = () => stage && current === host;
    return {
      pose(name, eyes) { host.pose = name; host.eyes = eyes; if (live()) stage.pose(name, eyes); },
      detail(k) { host.detail = k; if (live()) stage.setDetail(k); },
      shadow(k) { host.shadow = k; if (live()) stage.setShadow(k); },
      poke() { if (live()) stage.poke(); },
      get shot() { return live() ? stage.host.shot : null; },
    };
  },
  onTap: null, // called each time the robot's hands tap the button
  async start() {
    try {
      const { Stage } = await import('./Stage.js');
      stage = new Stage({ still });
      stage.robot.onTap = () => robot.onTap?.();
      document.documentElement.classList.add('robot-ready');
      activate();
    } catch (error) {
      // No WebGL: the page still works, a flat robot takes its place.
      console.warn('3D robot unavailable, using the flat version.', error);
      document.documentElement.classList.add('robot-flat');
    }
    settle();
  },
};
