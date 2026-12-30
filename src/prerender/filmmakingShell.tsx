// Build-time pre-render of the AI Filmmaking first screen (top bar + hero).
//
// Built with `vite build --ssr` (to node_modules/.ff-ssr) and run by scripts/prerender-filmmaking.mjs, which
// puts the result inside #root of the filmmaking route pages. On a cold cache the
// visitor then sees the full hero (poster, headline, date, Reserve button,
// countdown) as soon as the HTML and CSS arrive, instead of waiting for the app
// bundle. React's createRoot replaces it with the identical live markup, and the
// 3D dragon fades in over the poster once it is ready.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import CinematicHero, { DISPLAY_FONT_HREF, POSTER_URL } from '../components/ai_filmmaking/CinematicHero';
import FilmmakingTopBar from '../components/ai_filmmaking/FilmmakingTopBar';
import { getAiFilmmakingSessionInfo } from '../lib/aiFilmmakingBatches';


const noop = () => {};

// Upcoming sessions from the real schedule logic (weekly rollover, skipped Sundays),
// so the static page shows the right date and countdown between deploys without
// duplicating that logic in the inline script.
function upcomingSessions(fromMs: number, count: number) {
  const out: { t: number; until: number; date: string; compact: string; batch: string }[] = [];
  let probe = fromMs;
  for (let i = 0; i < count; i++) {
    const info = getAiFilmmakingSessionInfo(probe);
    const t = info.targetDate.getTime();
    // the page rolls over to the next session at 9:00 AM IST on session day
    const until = t - 60 * 60 * 1000;
    out.push({ t, until, date: info.formattedDate, compact: info.compactDate, batch: info.batchName });
    probe = until + 1;
  }
  return out;
}

// Runs inline in <head>, before any stylesheet (an inline script after a stylesheet
// waits for it, and the browser may paint the stale build-time values meanwhile).
// Picks the current session and fills the date and countdown into each data-ff
// element as the parser creates it, so the first paint is already correct; then
// ticks the countdown until React takes over, and remembers a Reserve click made
// before React loads so the hero can replay it once mounted.
function shellRuntime(sessions: ReturnType<typeof upcomingSessions>) {
  const now = Date.now();
  let s = sessions[sessions.length - 1];
  for (let i = 0; i < sessions.length; i++) {
    if (now < sessions[i].until) {
      s = sessions[i];
      break;
    }
  }
  const pad = (n: number) => (n < 10 ? '0' : '') + n;
  const value = (k: string | null) => {
    const diff = Math.max(0, s.t - Date.now());
    switch (k) {
      case 'date': return s.date;
      case 'compact-date': return s.compact;
      case 'batch-name': return s.batch;
      case 'cd-d': return pad(Math.floor(diff / 86400000));
      case 'cd-h': return pad(Math.floor(diff / 3600000) % 24);
      case 'cd-m': return pad(Math.floor(diff / 60000) % 60);
      case 'cd-s': return pad(Math.floor(diff / 1000) % 60);
      case 'cd-label': return diff === 0 ? 'The live session is starting now' : 'Live session starts in';
      default: return null;
    }
  };
  const fill = (el: Element) => {
    const v = value(el.getAttribute('data-ff'));
    if (v !== null && el.textContent !== v) el.textContent = v;
  };
  const fillAll = () => document.querySelectorAll('#ff-shell [data-ff]').forEach(fill);
  // fill each element as the parser inserts it (callbacks run before the next paint)
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      r.addedNodes.forEach((n) => {
        if (n.nodeType !== 1) return;
        const el = n as Element;
        if (el.hasAttribute('data-ff')) fill(el);
        el.querySelectorAll('[data-ff]').forEach(fill);
      });
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => {
    mo.disconnect();
    fillAll();
  });
  const id = window.setInterval(() => {
    if (document.readyState !== 'loading' && !document.getElementById('ff-shell')) return window.clearInterval(id);
    fillAll();
  }, 1000);
  document.addEventListener(
    'click',
    (e) => {
      const b = (e.target as Element | null)?.closest?.('#ff-shell [data-ff="reserve"]') as HTMLElement | null;
      if (!b) return;
      (window as Window & { __ffReserve?: boolean }).__ffReserve = true;
      b.style.opacity = '0.7';
      b.style.cursor = 'progress';
    },
    true,
  );
}

export function renderFilmmakingShell(nowMs: number = Date.now()) {
  const info = getAiFilmmakingSessionInfo(nowMs);
  const markup = renderToStaticMarkup(
    <>
      <FilmmakingTopBar batchName={info.batchName} compactDate={info.compactDate} onRegister={noop} />
      <CinematicHero
        formattedDate={info.formattedDate}
        timeRange={info.timeRange}
        targetDate={info.targetDate}
        onReserve={noop}
      />
    </>,
  );
  const sessions = JSON.stringify(upcomingSessions(nowMs, 26)).replace(/</g, '\\u003c');
  // Same page wrapper classes as AiFilmmakingPage, minus min-h-screen: the
  // filmmaking fx layer binds to "#root > div.min-h-screen" and must wait for React.
  const body =
    `<div id="ff-shell" class="bg-[#040711] text-white overflow-x-hidden font-sans" style="min-height:100vh">` +
    markup +
    `</div>`;
  const headScript = `<script>(${shellRuntime.toString()})(${sessions});</script>`;
  return { body, headScript, posterUrl: POSTER_URL, fontHref: DISPLAY_FONT_HREF };
}
