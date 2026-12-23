// All copy comes from the "AI Agent Live Hands-On Session Guide" PDF.
// Edit text here; the section views only handle markup.

export const nav = {
  left: [
    { href: '#agent', label: 'What it is' },
  ],
  right: [
    { href: '#register', label: 'Register' },
  ],
};

export const hero = {
  tag: 'Live hands-on workshop · Beginner friendly',
  title: ['Build Your Own', 'AI Agent'], // the second part is shown in the blue gradient
  subtitle: 'Learn, step by step, how to create AI agents with ChatGPT, Claude, DeepSeek and Gemini, and let them take care of your everyday tasks: replying to messages, planning work and following up for you.',
  cta: { label: 'Explore AI Agents', href: '#agent' },
  register: 'Register Now',
  // The main hero picture. Put the file in public/ and set its real size here (only its proportions matter).
  image: { src: './hero-ai-agent.jpg', width: 1024, height: 1280, alt: 'Create your AI agent: a man relaxes, eyes closed, held up by six small robots marked with the logos of ChatGPT, Claude, Gemini, DeepSeek, Meta AI and Copilot' },
  models: [
    { name: 'ChatGPT', logo: 'chatgpt' }, { name: 'Claude', logo: 'claude' },
    { name: 'Gemini', logo: 'gemini' }, { name: 'DeepSeek', logo: 'deepseek' },
  ],
  modelsNote: 'Hands-on with the AI tools you already know',
  // Small cards floating around the picture. icon: a glyph in sections/hero.js
  chips: [
    { icon: 'bot', text: 'Agent is running' },
    { icon: 'check', text: 'Task automated' },
    { icon: 'live', text: '3-hour live session' },
  ],
  picture: { src: './chat-ai.jpg', width: 626, height: 418, alt: 'Hands typing on a laptop while an AI assistant creates pictures and designs on its screen' },
  // What the assistant does on the laptop in the photo. art: a drawing in laptopArt.js, or none for the website.
  studio: {
    name: 'AI Agent',
    title: 'What should I create?',
    button: 'Generate',
    status: { ready: 'Ready', typing: 'Writing prompt', working: 'Creating' },
    prompts: [
      { text: 'A quiet mountain lake at sunrise, with soft mist', making: 'Creating your image', kind: 'AI image', art: 'lake' },
      { text: 'A landing page for a cosy coffee shop', making: 'Designing your website', kind: 'Website design' },
      { text: 'Flowing ribbons of light, abstract digital art', making: 'Painting your artwork', kind: 'Digital artwork', art: 'ribbons' },
    ],
  },
  // The three test cases from "Step 4. Test three cases".
  cases: [
    { id: 'clear', enquiry: 'I want to know what I will learn in your AI workshop. Please share the details.' },
    { id: 'missing', enquiry: 'How much is the workshop, and when is it?' },
    { id: 'optout', enquiry: 'I am not interested. Please stop messaging me.' },
  ],
};

// Registration card in the hero. Plans and prices are in registration.js.
export const register = {
  open: 'Register Now', // the floating button the Register Bot stands on
  botSay: 'Hi! Tap me to register', // the Register Bot's speech bubble
  close: 'Close registration form',
  title: 'Register for the workshop',
  planLegend: 'Choose your plan',
  fieldsLegend: 'Your details',
  fields: [
    { name: 'name', label: 'Full Name', type: 'text', autocomplete: 'name', maxlength: 80 },
    { name: 'mobile', label: 'Mobile Number', type: 'tel', inputmode: 'tel', autocomplete: 'tel', maxlength: 18 },
    { name: 'email', label: 'Email Address', type: 'email', inputmode: 'email', autocomplete: 'email', maxlength: 120 },
  ],
  submit: 'Proceed to Payment',
  note: 'You will pay securely through Razorpay.',
  opening: 'Opening payment…',
  verifying: 'Confirming payment…',
  dismissed: 'Payment was not completed. Your details are still here, so you can try again.',
  unavailable: 'We could not open the payment window. You have not been charged. Please try again in a moment.',
  unconfirmed: 'We could not confirm your payment yet. Please do not pay again.',
  retryVerify: 'Check payment again',
  doneTitle: 'You are registered.',
};

export const learn = {
  tag: '3-Hour Live Curriculum',
  title: 'WHAT WILL YOU LEARN?',
  intro: 'A beginner-friendly, practical introduction to how AI Agents work and how you can apply them in real workflows.',
  // icon: a drawing in sections/learn.js
  items: [
    { icon: 'bot', name: 'Understand AI Agents', text: 'Learn what makes an AI Agent different from a normal AI chatbot.' },
    { icon: 'wrench', name: 'Build Your Own AI Agent', text: 'Explore how to create AI Agents using modern AI tools.' },
    { icon: 'prompt', name: 'Prompt-Based Workflows', text: 'Understand how prompts can guide AI Agent tasks.' },
    { icon: 'bolt', name: 'AI Automation', text: 'Discover how AI Agents can help automate repetitive workflows.' },
    { icon: 'briefcase', name: 'Business Applications', text: 'Explore AI Agent use cases for business operations.' },
    { icon: 'rocket', name: 'Career and Productivity', text: 'Discover how AI Agents can support professionals, freelancers and students.' },
  ],
};

export const agent = {
  title: 'How an AI Agent works',
  intro: 'An agent can take part in a larger workflow.',
  hub: 'AI Agent',
  stages: [
    { icon: 'input', name: 'User Input', text: 'Asks or sets a goal' },
    { icon: 'understand', name: 'AI Understands', text: 'Finds what is needed' },
    { icon: 'plan', name: 'Planning', text: 'Breaks it into steps' },
    { icon: 'tools', name: 'Tool Selection', text: 'Picks the right app' },
    { icon: 'act', name: 'Action &amp; Execution', text: 'Does it, you approve' },
    { icon: 'result', name: 'Final Result', text: 'Ready to use' },
  ],
};

export const build = {
  title: 'Build a Marketing Assistant Agent',
  intro:
    'It receives a campaign brief and creates a small marketing pack. Start inside one AI model. Use a test campaign, not a real customer list.',
  steps: [
    { id: 'job', name: 'Pick one job', text: 'Do not ask the agent to do every marketing task at once.', example: 'Help our training team respond to people who ask about an AI workshop.' },
    {
      id: 'facts', name: 'Prepare trusted facts', text: 'Add what is confirmed. Mark unknown details as “not confirmed”.',
      facts: ['Workshop name', 'Audience', 'Confirmed date', 'Time', 'Fee', 'Learning outcomes', 'Registration link', 'Support contact'],
    },
    { id: 'write', name: 'Write the agent instructions', text: 'Give it a role, task, rules, input fields and output format.', fields: ['Role', 'Task', 'Rules', 'Input fields', 'Output format'] },
    { id: 'test', name: 'Test three cases', text: 'Use sample enquiries, not real customer data.', cases: ['A clear enquiry', 'An enquiry with missing details', 'A person who says they are not interested'] },
    { id: 'improve', name: 'Review and improve', text: 'Check the drafts, then adjust the instructions.', checks: ['Facts', 'Tone', 'Privacy', 'Relevance', 'Follows the rules'] },
  ],
};

export const models = {
  title: 'Choose your AI model',
  intro: 'These models are alternatives. Pick one for the live build, then compare the same task in the others.',
  items: [
    { name: 'ChatGPT', logo: 'chatgpt', text: 'Use it to plan the workflow, create structured outputs and test instructions.' },
    { name: 'Claude', logo: 'claude', text: 'Use it to review long briefs, improve tone and check whether instructions are followed.' },
    { name: 'DeepSeek', logo: 'deepseek', text: 'Use it to compare reasoning and produce alternative workflow logic.' },
    { name: 'Gemini', logo: 'gemini', text: 'Use it to work across supported Google tools and explore multimodal inputs.' },
    { name: 'Kimi', logo: 'kimi', text: 'Use it to read long documents and pull out the key points.' },
    { name: 'Grok', logo: 'grok', text: 'Use it to try a different tone and compare drafts.' },
    { name: 'Perplexity', logo: 'perplexity', text: 'Use it to research a topic and check the sources behind an answer.' },
    { name: 'Qwen', logo: 'qwen', text: 'Use it to draft in more than one language and compare results.' },
  ],
  note: 'Model features and integrations can change. Check the current plan, tool access and regional availability before the session.',
};

export const automation = {
  title: 'Email and WhatsApp automation',
  roles: [
    { who: 'The AI', does: 'should prepare and classify.' },
    { who: 'The automation platform', does: 'should move the information.' },
    { who: 'A person', does: 'should approve important messages, especially during the first tests.' },
  ],
  email: {
    label: 'Email follow-up',
    columns: ['Trigger', 'Automation action', 'Human check'],
    rows: [
      ['A person submits an enquiry form.', 'Save the enquiry in a CRM or approved sheet. Pass only needed fields to the AI.', 'Check consent and required fields.'],
      ['AI receives the enquiry.', 'Create a reply draft using verified course facts. Add a suggested subject line.', 'Review facts, tone and recipient.'],
      ['Draft is approved.', 'Send through an authorised email service. Record the sent status and date.', 'Monitor errors and replies.'],
    ],
  },
  whatsapp: {
    label: 'WhatsApp enquiry',
    steps: [
      'A person messages the business through an official WhatsApp Business setup or an approved provider.',
      'The workflow captures the enquiry and checks whether the person has agreed to receive follow-up messages.',
      'The AI classifies the request, such as course details, fee question, schedule question or support request.',
      'The agent drafts a reply from approved information. A team member reviews it during the pilot.',
      'Send only through the approved WhatsApp Business route and follow the platform’s current messaging rules.',
    ],
  },
  toolsTitle: 'Tools you may use',
  tools: [
    ['Automation builder', 'Make, Zapier, n8n or a similar workflow tool.'],
    ['Email', 'Gmail / Google Workspace or another authorised email provider.'],
    ['WhatsApp', 'WhatsApp Business Platform through an approved provider.'],
    ['Lead records', 'CRM or a restricted-access spreadsheet.'],
  ],
  dontTitle: 'Do not',
  dont: [
    'Send bulk unsolicited messages',
    'Scrape phone numbers',
    'Bypass platform limits',
    'Upload private customer data into an AI tool without permission and a suitable data-handling setup',
  ],
};

export const footer = {
  footnote: 'Tool interfaces and policies may change. Use test data and get consent before sending messages.',
};
