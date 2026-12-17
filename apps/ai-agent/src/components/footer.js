import { nav, footer } from '../content.js';
import { site } from '../site.config.js';
import { each } from './html.js';

export const view = () => `
<footer class="footer">
  <div class="wrap">
    <span class="footer-mark"><img class="footer-logo" src="./techtycoon-logo.png" alt="${site.legalName}" loading="lazy" /></span>
    <nav aria-label="Footer">${each([...nav.left, ...nav.right], (l) => `<a href="${l.href}">${l.label}</a>`)}</nav>
    <p>${footer.footnote}</p>
  </div>
</footer>`;
