// Pre-renders the AI Filmmaking first screen into its route pages (runs after
// prepare-deploy.cjs, see "build" in package.json). Source: src/prerender/filmmakingShell.tsx,
// compiled by `vite build --ssr` into node_modules/.ff-ssr/
// (kept under node_modules so the dev server's file watcher ignores it).
//
// For each filmmaking page this:
//   - preloads the hero poster with fetchpriority=high, first in <head>, and starts the
//     headline font without blocking the first paint
//   - loads Razorpay's checkout.js async (the page loads it on demand anyway), so it
//     no longer blocks the first paint
//   - puts the static top bar + hero inside #root (React replaces it on mount), with a
//     small <head> script that keeps its date and countdown live until then
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ssrEntry = path.resolve('node_modules', '.ff-ssr', 'filmmakingShell.js');
const { renderFilmmakingShell } = await import(pathToFileURL(ssrEntry).href);
const { body, headScript, posterUrl, fontHref } = renderFilmmakingShell();

const ROUTES = ['ai_filmmaking', 'ai-filmmaking', 'ai_video_generation', 'ai-video-generation'];
const MARK = '<!-- ff-prerender -->';

const headTags = [
  MARK,
  `<link rel="preload" as="image" href="${posterUrl}" fetchpriority="high" />`,
  // display font for the headline, non-blocking like the site fonts in index.html
  `<link rel="stylesheet" href="${fontHref.replace(/&/g, '&amp;')}" media="print" onload="this.media='all'" />`,
  // fills the live date/countdown into the static hero as it is parsed; before any
  // stylesheet so it is not held back by them
  headScript,
].join('\n  ');

for (const route of ROUTES) {
  const file = path.join('dist', route, 'index.html');
  if (!fs.existsSync(file)) {
    console.warn(`! ${file} missing: skipped filmmaking pre-render`);
    continue;
  }
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes(MARK)) {
    console.log(`✓ ${file} already pre-rendered`);
    continue;
  }
  const viewport = /<meta name="viewport"[^>]*>/;
  const root = '<div id="root"></div>';
  const razorpay = '<script src="https://checkout.razorpay.com/v1/checkout.js"></script>';
  if (!viewport.test(html) || !html.includes(root)) {
    throw new Error(`Filmmaking pre-render: unexpected HTML structure in ${file}`);
  }
  html = html.replace(viewport, (m) => `${m}\n  ${headTags}`);
  html = html.replace(razorpay, '<script async src="https://checkout.razorpay.com/v1/checkout.js"></script>');
  // function replacers: the markup must not be read as $-replacement patterns
  html = html.replace(root, () => `<div id="root">${body}</div>`);
  fs.writeFileSync(file, html);
  console.log(`✓ Pre-rendered filmmaking hero into ${file}`);
}
