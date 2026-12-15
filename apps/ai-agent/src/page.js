import * as header from './components/header.js';
import * as footer from './components/footer.js';
import * as hero from './sections/hero.js';
import * as agent from './sections/agent.js';
import * as parts from './sections/parts.js';
import * as models from './sections/models.js';

// Page order lives here.
const sections = [hero, agent, parts, models];

export const renderPage = () =>
  `${header.view()}<main id="main">${sections.map((s) => s.view()).join('\n')}</main>${footer.view()}`;
