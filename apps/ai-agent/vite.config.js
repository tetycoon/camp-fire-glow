import { defineConfig } from 'vite';
import { site } from './src/site.config.js';
import { renderPage } from './src/page.js';

// Renders the sections to plain HTML at build time, so the content is
// readable before (and without) any JavaScript.
const prerender = () => {
  let server;
  return {
    name: 'prerender-page',
    configureServer(s) { server = s; },
    handleHotUpdate({ file, server: s }) {
      if (/src\/(sections|components)\/|src\/(content|page|site\.config)\.js/.test(file) && file.endsWith('.js')) {
        s.ws.send({ type: 'full-reload' });
      }
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const render = server ? (await server.ssrLoadModule('/src/page.js')).renderPage : renderPage;
        return html
          .replaceAll('%TITLE%', site.title)
          .replaceAll('%DESCRIPTION%', site.description)
          .replace('<!--page-->', () => render());
      },
    },
  };
};

export default defineConfig({
  base: './', // works from any folder or domain
  plugins: [prerender()],
  // This app has its own plain CSS. An inline config stops Vite from picking up
  // the parent repo's postcss.config.js (Tailwind), which this app doesn't use.
  css: { postcss: {} },
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
});
