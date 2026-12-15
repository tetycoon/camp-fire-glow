// Phones only: scrolling carries the hero's robot down to the Register Now
// button fixed at the bottom of the screen. It lands on top, stays there, and
// flies home when the page is scrolled back up. "The five parts" section has
// the robot on its own stage, so meanwhile it ducks behind the button. It
// moves the stage the robot already stands on: there is never a second robot.
import { ramp, still } from '../lib/motion.js';

const phone = '(max-width: 719px)';

// shot(width, height): how the robot is framed inside its stage, as in hero.js.
// away: the section that borrows the robot.
export async function mount({ stage, button, away, shot, actor }) {
  if (still) return;
  const query = matchMedia(phone);
  // Wider screens never download the animation library.
  if (!query.matches) await new Promise((done) => query.addEventListener('change', done, { once: true }));
  const [{ gsap }, { ScrollTrigger }, { MotionPathPlugin }] = await Promise.all([
    import('gsap'), import('gsap/ScrollTrigger'), import('gsap/MotionPathPlugin'),
  ]);
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

  // Stage and button are both fixed, so offsetTop is their place on the screen,
  // and it ignores transforms: it holds wherever the robot is right now.
  const route = () => {
    const { offsetWidth: w, offsetHeight: h } = stage, s = shot(w, h), feet = h * (s.y + s.h / 2);
    return {
      down: button.offsetTop - stage.offsetTop - feet,
      side: Math.max(0, (w - h * s.h) / 2 - 6), // as far right as the whole robot fits
      duck: ((innerHeight - button.offsetTop + feet + 8) / h) * 100, // from the button to below the screen
    };
  };

  // Leaving the phone layout undoes everything, inline styles included.
  gsap.matchMedia().add(phone, () => {
    const page = document.documentElement;
    page.classList.add('robot-travels'); // fixes the stage to the screen, see hero.css

    const trip = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate() {
        const p = this.progress();
        actor.shadow(1 - ramp(p, 0.04, 0.22)); // no floor beneath it once it has left the hero
        stage.style.pointerEvents = p ? 'none' : ''; // never in the way of a tap on the page
      },
      scrollTrigger: { start: 0, end: () => Math.max(280, innerHeight * 0.42), scrub: 0.5, invalidateOnRefresh: true },
    })
      .to(stage, {
        duration: 1, ease: 'sine.inOut',
        motionPath: {
          curviness: 1.2,
          path: () => {
            const { down, side } = route();
            return [{ x: 0, y: 0 }, { x: side, y: down * 0.45 }, { x: 0, y: down }];
          },
        },
      }, 0)
      // Leans into the curve, then straightens up for the landing.
      .to(stage, { keyframes: { rotation: [0, 9, 0, -6, 0] }, duration: 1 }, 0);

    // yPercent adds to the trip's own y, so the two never fight.
    const duck = ScrollTrigger.create({
      trigger: away, start: 'top bottom', end: 'bottom top',
      onToggle: ({ isActive }) => gsap.to(stage, {
        yPercent: isActive ? route().duck : 0, duration: isActive ? 0.4 : 0.6, ease: isActive ? 'power2.in' : 'back.out(1.3)', overwrite: 'auto',
      }),
    });

    // Measure now, and again if late fonts change the page or the browser's
    // address bar slides away and moves the button. The library's own refresh
    // waits for scrolling to stop, which would leave the robot behind.
    const measure = () => { trip.scrollTrigger.refresh(); duck.refresh(); };
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    addEventListener('resize', measure);
    return () => {
      watch.disconnect(); removeEventListener('resize', measure);
      gsap.killTweensOf(stage); gsap.set(stage, { clearProps: 'all' });
      page.classList.remove('robot-travels'); actor.shadow(1);
    };
  });
}
