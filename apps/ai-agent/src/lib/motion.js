// Imported by section files that also render in Node at build time, so
// nothing here may touch the DOM until it is called in the browser.
const browser = typeof window !== 'undefined';
export const still = browser && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (v, a, b) => clamp((v - a) / (b - a));

// Calls fn with how far `el` has scrolled, only while it is near the viewport.
const tracked = new Set();
let near = null, queued = false;

function flush() {
  queued = false;
  for (const t of tracked) if (t.near) t.fn(t.measure(t.el.getBoundingClientRect(), innerHeight));
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(flush); } };

export function onProgress(el, how, fn) {
  if (!near) {
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    near = new IntersectionObserver((entries) => {
      for (const e of entries) for (const t of tracked) if (t.el === e.target) t.near = e.isIntersecting;
      queue();
    }, { rootMargin: '20% 0px' });
  }
  tracked.add({ el, fn, measure: how, near: false });
  near.observe(el);
}

export function reveal() {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
}
