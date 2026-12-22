import * as header from './components/header.js';
import * as hero from './sections/hero.js';
import * as agent from './sections/agent.js';
import { reveal } from './lib/motion.js';
import { robot } from './robot/index.js';

const $ = (id) => document.getElementById(id);

header.mount();
hero.mount($('top'), robot);
agent.mount($('agent'));
reveal();
robot.start();
