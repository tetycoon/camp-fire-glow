import * as header from './components/header.js';
import * as footer from './components/footer.js';
import * as hero from './sections/hero.js';
import * as learn from './sections/learn.js';
import * as audience from './sections/audience.js';
import * as agent from './sections/agent.js';
import * as models from './sections/models.js';
import * as trainer from './sections/trainer.js';
import * as faq from './sections/faq.js';
import * as finalCta from './sections/finalCta.js';

// Page order lives here.
const sections = [hero, learn, audience, agent, models, trainer, faq, finalCta];

export const renderPage = () =>
  `${header.view()}<main id="main">${sections.map((s) => s.view()).join('\n')}</main>${footer.view()}`;
