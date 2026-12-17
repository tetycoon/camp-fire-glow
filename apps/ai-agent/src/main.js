import * as header from './components/header.js';
import * as hero from './sections/hero.js';
import * as agent from './sections/agent.js';
import * as finalCta from './sections/finalCta.js';
import { initMetaPixel, trackPageView, trackViewContent } from './lib/metaPixel.js';
import { reveal } from './lib/motion.js';
import { robot } from './robot/index.js';

const $ = (id) => document.getElementById(id);

initMetaPixel();
trackPageView();
trackViewContent();

header.mount();
hero.mount($('top'), robot);
agent.mount($('agent'));
finalCta.mount($('register-final'));
reveal();
robot.start();
