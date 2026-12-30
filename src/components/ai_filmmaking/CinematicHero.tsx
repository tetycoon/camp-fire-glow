import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Calendar, Clock, Users, MessagesSquare, Sparkles } from 'lucide-react';
import './cinematicHero.css';

// Real-time 3D dragon scene (Three.js). Split out and loaded after first paint.
const loadDragonScene = () => import('./DragonScene');
const DragonScene = lazy(loadDragonScene);

// Still frame rendered from the 3D scene: shown at first paint (the static HTML
// preloads it with fetchpriority=high), while the 3D scene loads, and instead of it
// for reduced motion or when WebGL is unavailable. Fixed public URL so the preload
// in the pre-rendered page and this <img> share one request.
export const POSTER_URL = '/ai_filmmaking/dragon-poster.jpg';

// Set by the pre-rendered page's inline script when a Reserve button is clicked
// before React has loaded: the click is replayed once the hero mounts.
declare global {
  interface Window {
    __ffReserve?: boolean;
  }
}

function canUseWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    // release the probe context right away: browsers cap live WebGL contexts
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

function detectTier() {
  // dev-only: ?dragonTier=high forces the full effect stack for review
  if (import.meta.env.DEV && new URLSearchParams(location.search).get('dragonTier') === 'high') return { mobile: false, low: false };
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
  const low = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return { mobile, low };
}

export const DISPLAY_FONT_HREF = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&display=swap';

type CinematicHeroProps = {
  formattedDate: string;
  timeRange: string;
  targetDate: Date;
  onReserve: () => void;
};

// ---------------------------------------------------------------------------
// Floating island silhouette: jagged top, rock tapering to a point below.
// ---------------------------------------------------------------------------
function islandPaths(cx: number, cy: number, w: number, h: number, peak: number, seed: number) {
  // small deterministic PRNG so the silhouettes are identical on every render
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const top: [number, number][] = [];
  const N = 18;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const main = Math.exp(-(((u - 0.42) / 0.2) ** 2));
    const second = 0.55 * Math.exp(-(((u - 0.72) / 0.12) ** 2));
    const edge = Math.sin(Math.PI * u) ** 0.6;
    const ht = peak * (Math.max(main, second) * 0.85 + 0.12 * edge) * (0.75 + 0.25 * rnd());
    top.push([cx - w / 2 + u * w, cy - ht]);
  }
  const bottom: [number, number][] = [];
  const M = 16;
  for (let i = 1; i < M; i++) {
    const u = 1 - i / M;
    const taper = Math.sin(Math.PI * u) ** 1.6;
    const spike = i % 3 === 0 ? 0.25 : 0;
    const d = h * taper * (0.55 + 0.35 * rnd() + spike);
    bottom.push([cx - w / 2 + u * w + (rnd() - 0.5) * w * 0.03, cy + d]);
  }
  const pt = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const rim = `M${top.map(pt).join(' L')}`;
  const body = `${rim} L${bottom.map(pt).join(' L')} Z`;
  return { body, rim };
}

const ISLANDS = [
  { cls: 'ch-island ch-island--1', ...islandPaths(1330, 500, 380, 300, 170, 7), haze: 0 },
  { cls: 'ch-island ch-island--2', ...islandPaths(250, 300, 220, 170, 90, 13), haze: 0.4 },
  { cls: 'ch-island ch-island--3', ...islandPaths(900, 200, 130, 100, 50, 29), haze: 0.55 },
  { cls: 'ch-island ch-island--4', ...islandPaths(1560, 190, 150, 110, 60, 41), haze: 0.45 },
];

// ---------------------------------------------------------------------------
// Countdown
// ---------------------------------------------------------------------------
function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  return {
    done: diff === 0,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

const HeroCountdown: React.FC<{ targetDate: Date }> = ({ targetDate }) => {
  const countdown = useCountdown(targetDate);
  return (
    <div className="mt-7">
      <p className="text-[11px] uppercase font-bold text-cyan-200/90 mb-2.5" style={{ letterSpacing: '0.22em' }} data-ff="cd-label">
        {countdown.done ? 'The live session is starting now' : 'Live session starts in'}
      </p>
      <div className="flex justify-center lg:justify-start gap-2 sm:gap-3" role="timer" aria-live="off">
        {[
          { v: countdown.days, l: 'Days', k: 'd' },
          { v: countdown.hours, l: 'Hours', k: 'h' },
          { v: countdown.minutes, l: 'Mins', k: 'm' },
          { v: countdown.seconds, l: 'Secs', k: 's' },
        ].map((c) => (
          <div key={c.l} className="ch-count-cell w-16 sm:w-[4.5rem] rounded-xl py-2 text-center">
            <div className="ch-display text-2xl sm:text-3xl font-black text-white tabular-nums leading-none" data-ff={`cd-${c.k}`}>{pad(c.v)}</div>
            <div className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-400 mt-1 font-bold">{c.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Error boundary so a failed dragon chunk leaves the static scene in place
// ---------------------------------------------------------------------------
class LayerBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const HEADLINE: { text: string; tone?: 'gold' | 'cyan'; br?: boolean }[] = [
  { text: 'Master' },
  { text: 'AI', tone: 'gold' },
  { text: 'Filmmaking', tone: 'gold' },
];

const CinematicHero: React.FC<CinematicHeroProps> = ({ formattedDate, timeRange, targetDate, onReserve }) => {
  const heroRef = useRef<HTMLElement>(null);
  const [showScene, setShowScene] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [tier] = useState(() => (typeof window === 'undefined' ? { mobile: false, low: false } : detectTier()));

  // Replay a Reserve click made on the static pre-rendered hero
  useEffect(() => {
    if (!window.__ffReserve) return;
    window.__ffReserve = false;
    onReserve();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Display font, loaded once
  useEffect(() => {
    if (document.querySelector(`link[href="${DISPLAY_FONT_HREF}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = DISPLAY_FONT_HREF;
    document.head.appendChild(link);
  }, []);

  // The hero content is pre-rendered and visible at first paint (no intro to wait for),
  // so the 3D dragon mounts in the first idle period and fades in over the poster.
  // Never for reduced motion or without WebGL: the poster stays.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!canUseWebGL()) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const mount = () => {
      void loadDragonScene().catch(() => {}); // a failure resurfaces in the boundary
      setShowScene(true);
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(mount, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(mount, 400);
    return () => window.clearTimeout(id);
  }, []);

  const onSceneReady = useCallback(() => setSceneReady(true), []);

  // Pause rendering when the hero is off screen or the tab is hidden
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    let visible = true;
    let onScreen = true;
    const update = () => setInView(visible && onScreen);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      update();
    });
    io.observe(hero);
    const onVis = () => {
      visible = document.visibilityState === 'visible';
      update();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Mouse parallax: eased CSS variables, fine pointers only
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.07;
      cy += (ty - cy) * 0.07;
      hero.style.setProperty('--mx', cx.toFixed(4));
      hero.style.setProperty('--my', cy.toFixed(4));
      raf = Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      data-cfx-keep="true"
      data-cfx-own-bg="true"
      className={`ch-hero ch-letterbox flex items-center ch-hero--live${sceneReady ? ' ch-hero--3d' : ''}`}
    >
      {/* ---------- BACKGROUND (Ken Burns + parallax) ---------- */}
      <div className="ch-layer ch-px-far" aria-hidden="true">
        <div className="ch-kenburns">
          <div className="ch-sky" />
          <div className="ch-moon" />
          <div className="ch-cloud ch-cloud--a" />
          <div className="ch-lightning" />
          <div className="ch-cloud ch-cloud--b" />
          <svg className="ch-islands" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="ch-rock" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#22314f" />
                <stop offset="0.5" stopColor="#0a1020" />
                <stop offset="1" stopColor="#05070f" />
              </linearGradient>
              <linearGradient id="ch-range" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0d1830" />
                <stop offset="1" stopColor="#060a16" />
              </linearGradient>
            </defs>
            {/* distant mountain range */}
            <path
              d="M0 720 L90 650 L170 690 L260 600 L340 660 L430 590 L520 670 L610 620 L700 680 L800 610 L900 660 L1000 590 L1090 650 L1180 600 L1280 670 L1380 620 L1480 680 L1600 630 L1600 900 L0 900 Z"
              fill="url(#ch-range)"
              opacity="0.9"
            />
            {ISLANDS.map((isl) => (
              <g key={isl.cls} className={isl.cls}>
                <path d={isl.body} fill="url(#ch-rock)" />
                <path d={isl.rim} fill="none" stroke="rgba(125,211,252,0.32)" strokeWidth="1.5" strokeLinejoin="round" />
                {isl.haze > 0 && <path d={isl.body} fill="#3b4a6b" opacity={isl.haze} />}
              </g>
            ))}
          </svg>
        </div>
      </div>
      <div className="ch-layer ch-rays" aria-hidden="true" />

      {/* ---------- POSTER: still of the 3D scene (loading / reduced motion / no WebGL) ---------- */}
      <div className="ch-layer ch-poster" aria-hidden="true">
        {/* lowercase attribute: React 18 has no fetchPriority prop */}
        <img src={POSTER_URL} alt="" width={1600} height={760} loading="eager" {...{ fetchpriority: 'high' }} />
      </div>

      {/* ---------- REAL-TIME 3D DRAGON (lazy) ---------- */}
      {showScene && (
        <div className="ch-layer ch-scene" aria-hidden="true">
          <LayerBoundary>
            <Suspense fallback={null}>
              <DragonScene tier={tier} active={inView} onReady={onSceneReady} />
            </Suspense>
          </LayerBoundary>
        </div>
      )}

      {/* readability shade: sits over the 3D scene, under the copy */}
      <div className="ch-layer ch-shade" aria-hidden="true" />

      {/* ---------- FOG ---------- */}
      <div className="ch-layer" aria-hidden="true">
        <div className="ch-fog ch-fog--a" />
        <div className="ch-fog ch-fog--b" />
      </div>

      {/* ---------- CONTENT ---------- */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-44 pb-8 sm:pt-48 sm:pb-10 lg:pt-20 lg:pb-10">
        <div className="ch-px-text ch-scrim max-w-2xl mx-auto lg:mx-0 text-center lg:text-left">
          {/* Brand line */}
          <div className="flex items-center justify-center lg:justify-start gap-3 mb-4">
            <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-amber-300/80" />
            <span className="ch-display text-[10px] sm:text-xs font-bold text-amber-200" style={{ letterSpacing: '0.32em' }}>
              TECH TYCOON — AI FILMMAKING LIVE STUDIO
            </span>
            <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-amber-300/80 lg:hidden" />
          </div>

          {/* Sub-badge */}
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-300/40 text-cyan-100 text-[11px] sm:text-xs font-bold mb-5 shadow-[0_0_24px_rgba(34,211,238,0.25)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>3-Hours Basic &amp; Foundation Live Webinar</span>
          </div>

          {/* Headline */}
          <h1
            className="ch-display ch-h1 font-black text-[2.15rem] leading-[1.08] sm:text-6xl lg:text-[4.1rem] mb-6"
            style={{ letterSpacing: '0.01em' }}
          >
            {HEADLINE.map((w, i) => (
              <React.Fragment key={i}>
                <span className="ch-word" style={{ ['--i' as string]: i }}>
                  <span
                    className={`ch-sweep ${w.tone === 'gold' ? 'ch-gold-text' : w.tone === 'cyan' ? 'ch-cyan-text' : ''}`}
                    style={{ animationDelay: `${2.4 + i * 0.06}s` }}
                  >
                    {w.text}
                  </span>
                </span>
                {i < HEADLINE.length - 1 && ' '}
              </React.Fragment>
            ))}
          </h1>

          {/* Glass date / time card */}
          <div
            className="ch-glass inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-4 px-5 py-3 rounded-2xl mb-6 text-sm sm:text-base font-bold"
          >
            <span className="inline-flex items-center gap-2 text-white">
              <Calendar className="w-4 h-4 text-cyan-300 shrink-0" />
              <span data-ff="date">{formattedDate}</span>
            </span>
            <span className="hidden sm:block h-5 w-px bg-white/25" />
            <span className="inline-flex items-center gap-2 text-amber-200">
              <Clock className="w-4 h-4 text-amber-300 shrink-0" />
              Morning {timeRange}
            </span>
          </div>

          {/* CTAs */}
          <div
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-center lg:justify-start"
          >
            <div className="ch-cta-wrap w-full sm:w-auto">
              <button
                type="button"
                onClick={onReserve}
                data-ff="reserve"
                className="ch-cta w-full sm:w-auto min-h-[56px] inline-flex items-center justify-center gap-2.5 px-7 rounded-2xl font-black text-base cursor-pointer"
              >
                <span>Reserve Your Seat for ₹99</span>
                <span className="line-through text-xs font-semibold opacity-60">₹1,999</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Countdown (own component: its 1 s tick re-renders only these cells) */}
          <HeroCountdown targetDate={targetDate} />

          {/* Social proof strip */}
          <div
            className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-2 text-xs sm:text-sm font-semibold text-slate-200"
          >
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-300" /> Limited Seats
            </span>
            <span className="text-amber-300/70">•</span>
            <span className="inline-flex items-center gap-1.5">
              <MessagesSquare className="w-4 h-4 text-cyan-300" /> Live Q&amp;A
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CinematicHero;
