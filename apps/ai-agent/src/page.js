import * as header from './components/header.js';
import * as footer from './components/footer.js';
import * as hero from './sections/hero.js';
import * as learn from './sections/learn.js';
import * as workflow from './sections/workflow.js';
import * as models from './sections/models.js';

// Page order lives here.
const sections = [hero, workflow, learn, models]; // finalCta.js ("Ready to explore…") is off the page; add it back here to show it

export const renderPage = () =>
  `${header.view()}<main id="main">${sections.map((s) => s.view()).join('\n')}</main>${footer.view()}`;
