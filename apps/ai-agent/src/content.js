// All copy comes from the "AI Agent Live Hands-On Session Guide" PDF.
// Edit text here; the section views only handle markup.

export const nav = {
  left: [
    { href: '#workflow', label: 'How it works' },
  ],
  right: [
    { href: '#top', label: 'Try the agent' },
  ],
};

export const hero = {
  badge: 'LIVE 3-HOUR MASTERCLASS',
  title: 'BUILD YOUR OWN AI AGENTS',
  lead: 'Go Beyond ChatGPT. Discover the Power of AI Automation.',
  primaryCta: 'REGISTER NOW - ₹99',
  picture: { src: './chat-ai.jpg', width: 626, height: 418, alt: 'Hands typing on a laptop while an AI assistant creates pictures and designs on its screen' },
  // What the assistant does on the laptop in the photo. art: a drawing in laptopArt.js, or none for the website.
  studio: {
    name: 'Business AI Agent',
    title: 'What should your AI Agent execute?',
    button: 'Run Agent',
    status: { ready: 'Agent Ready', typing: 'Assigning goal', working: 'Executing' },
    prompts: [
      { text: 'Qualify 45 Meta ad leads & send WhatsApp follow-ups', making: 'Qualifying leads & drafting replies', kind: 'Sales Agent' },
      { text: 'Draft a ₹2.5L client proposal & automated follow-up', making: 'Building proposal & pricing flow', kind: 'Proposal Agent' },
      { text: 'Reconcile Razorpay orders, GST sheet & alert dues', making: 'Syncing orders & revenue sheet', kind: 'Ops Agent' },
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
  open: 'REGISTER NOW - ₹99', // phones: the button that opens the form
  close: 'Close registration form',
  title: 'Register for the Masterclass',
  planLegend: 'Masterclass registration',
  fieldsLegend: 'Your details',
  fields: [
    { name: 'name', label: 'Full Name', type: 'text', autocomplete: 'name', maxlength: 80, placeholder: 'Enter your full name' },
    { name: 'mobile', label: 'WhatsApp / Mobile Number', type: 'tel', inputmode: 'tel', autocomplete: 'tel', maxlength: 18, placeholder: '10-digit mobile number' },
    { name: 'email', label: 'Email Address', type: 'email', inputmode: 'email', autocomplete: 'email', maxlength: 120, placeholder: 'you@example.com' },
    { name: 'occupation', label: 'Profession', type: 'select', placeholder: 'Select your profession' },
  ],
  submit: 'REGISTER NOW - ₹99',
  note: 'Pay ₹99 securely via Razorpay. Confirmed session date will be sent via WhatsApp & email.',
  opening: 'Opening payment…',
  verifying: 'Confirming payment…',
  dismissed: 'Payment was not completed. Your details are still here, so you can try again.',
  unavailable: 'We could not open the payment window. You have not been charged. Please try again in a moment.',
  unconfirmed: 'We could not confirm your payment yet. Please do not pay again.',
  retryVerify: 'Check payment again',
  doneTitle: 'You are registered.',
  doneNote: 'Your ₹99 registration is confirmed. We will announce the session date and share the joining link with you via WhatsApp and email.',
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
  title: 'AI Tools Ecosystem',
  intro: 'Explore how modern AI tools fit into agent workflows — with core focus on practical tools like ChatGPT and Claude during the session.',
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

export const learn = {
  badge: '3-HOUR LIVE CURRICULUM',
  title: 'WHAT WILL YOU LEARN?',
  intro: 'A beginner-friendly, practical introduction to how AI Agents work and how you can apply them in real workflows.',
  items: [
    {
      icon: 'bot',
      title: 'Understand AI Agents',
      text: 'Learn what makes an AI Agent different from a normal AI chatbot.',
    },
    {
      icon: 'wrench',
      title: 'Build Your Own AI Agent',
      text: 'Explore how to create AI Agents using modern AI tools.',
    },
    {
      icon: 'terminal',
      title: 'Prompt-Based Workflows',
      text: 'Understand how prompts can guide AI Agent tasks.',
    },
    {
      icon: 'zap',
      title: 'AI Automation',
      text: 'Discover how AI Agents can help automate repetitive workflows.',
    },
    {
      icon: 'briefcase',
      title: 'Business Applications',
      text: 'Explore AI Agent use cases for business operations.',
    },
    {
      icon: 'rocket',
      title: 'Career and Productivity',
      text: 'Discover how AI Agents can support professionals, freelancers and students.',
    },
  ],
};

// "How Does an AI Agent Work?": five steps, in order. One short line each.
export const workflow = {
  badge: 'HOW IT WORKS',
  title: 'How Does an AI Agent Work?',
  intro: 'From your instruction to the final result, in five simple steps.',
  steps: [
    { id: 'input', label: 'User Input', text: 'User gives a task or instruction.' },
    { id: 'understand', label: 'Understand', text: 'AI Agent understands what the user wants.' },
    { id: 'plan', label: 'Plan', text: 'AI Agent decides what steps are needed.' },
    { id: 'action', label: 'Take Action', text: 'AI Agent uses the right tools and completes the task.' },
    { id: 'result', label: 'Result', text: 'AI Agent delivers the final output.' },
  ],
};

export const audience = {
  badge: 'WHO IS THIS FOR',
  title: 'WHO SHOULD ATTEND',
  intro: 'Designed for beginners and practitioners who want to move beyond basic prompting into practical AI Agent workflows.',
  items: [
    {
      icon: 'grad',
      title: 'STUDENTS',
      text: 'Explore AI technology and develop practical future-ready skills.',
    },
    {
      icon: 'briefcase',
      title: 'WORKING PROFESSIONALS',
      text: 'Discover how AI Agents can support your daily work and productivity.',
    },
    {
      icon: 'building',
      title: 'BUSINESS OWNERS',
      text: 'Explore opportunities to automate repetitive business workflows.',
    },
    {
      icon: 'sparkles',
      title: 'FREELANCERS AND ENTREPRENEURS',
      text: 'Discover how AI Agents can support your services and business ideas.',
    },
  ],
};

export const trainer = {
  badge: 'SESSION HOST',
  title: 'MEET YOUR TRAINER',
  name: 'Antony Praveen',
  designation: 'Founder & Managing Director',
  organization: 'Tech Tycoon Digital Solution LLP',
  photo: './trainer-photo.png',
  photoAlt: 'Antony Praveen, Founder & Managing Director at Tech Tycoon Digital Solution LLP',
  intro: 'Antony Praveen leads the AI Agents LIVE Masterclass at Tech Tycoon Digital Solution LLP, guiding participants through practical AI Agent fundamentals, prompt-based workflows, and everyday automation use cases.',
  expectTitle: 'What to expect in this 3-hour LIVE session',
  expect: [
    'Clear, beginner-friendly walkthrough of AI Agent fundamentals',
    'Step-by-step demonstration of building an AI Agent workflow',
    'Practical business, career, and productivity use cases',
    'Live Q&A and guidance on getting started with modern AI tools',
  ],
};

export const faq = {
  badge: 'FREQUENTLY ASKED QUESTIONS',
  title: 'GOT QUESTIONS?',
  intro: 'Everything you need to know about the 3-Hour AI Agents LIVE Masterclass.',
  items: [
    {
      q: 'What is an AI Agent?',
      a: 'An AI Agent is a system that goes beyond simple question-and-answer chat. It understands a goal, plans steps, selects appropriate tools or instructions, and executes tasks with human oversight to produce a useful result.',
    },
    {
      q: 'Is this masterclass suitable for beginners?',
      a: 'Yes. The session is structured to be beginner-friendly, starting from AI Agent fundamentals before moving into prompt-based workflows and practical use cases.',
    },
    {
      q: 'Do I need coding knowledge?',
      a: 'No prior coding knowledge is required. You will learn how to create and guide AI Agents using modern AI tools and structured prompts.',
    },
    {
      q: 'What is the registration fee?',
      a: 'The registration fee for the 3-Hour AI Agents LIVE Masterclass is ₹99.',
    },
    {
      q: 'Is this an online session?',
      a: 'Yes, this is a 100% Online LIVE 3-hour masterclass that you can attend from anywhere.',
    },
    {
      q: 'When will the session date be announced?',
      a: 'The session date is currently To Be Announced (TBA) and will be finalized once sufficient registrations are received. All registered participants will receive the confirmed date and schedule directly via WhatsApp and email.',
    },
    {
      q: 'How will I receive the joining link?',
      a: 'After completing your ₹99 registration, your joining link and confirmed session schedule will be sent to your registered WhatsApp number and email address.',
    },
    {
      q: 'Will I receive a recording?',
      a: 'Session recordings are not included or guaranteed with the ₹99 live registration. We recommend attending the online session live.',
    },
    {
      q: 'What happens if I cannot attend the announced date? (Refund & Rescheduling Policy)',
      a: '[Temporary Policy Placeholder — Pending Final Confirmation] If Tech Tycoon cancels the masterclass, or changes the announced session date and the new schedule does not work for you, or if you are unable to attend the announced date, please contact support@techtycoon.in with your registration details to request available rescheduling to an upcoming batch or refund options once the final policy is confirmed.',
    },
    {
      q: 'How can I contact Tech Tycoon?',
      a: 'You can reach the Tech Tycoon support team by email at support@techtycoon.in or by phone/WhatsApp at +91 75581 33039.',
    },
  ],
};

export const finalCta = {
  headline: 'READY TO EXPLORE THE FUTURE OF AI AGENTS?',
  subheadline: 'Start learning how to build AI Agents and discover practical AI automation possibilities.',
  badges: [
    '3-HOUR LIVE MASTERCLASS',
    'ONLINE SESSION',
    'REGISTRATION FEE: ₹99',
    'SESSION DATE: TO BE ANNOUNCED',
  ],
  cta: 'REGISTER NOW - ₹99',
  note: 'Registered participants will receive the confirmed session date and joining link via WhatsApp and email.',
};

export const footer = {
  footnote: 'Tool interfaces and policies may change. Session date will be announced to registered participants via WhatsApp and email.',
};
