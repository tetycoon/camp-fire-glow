# AI Agent workshop website

Standalone site for the "Build Your First AI Agent" live session.

    npm install
    npm run dev       # local development
    npm run build     # static files in dist/
    npm run preview   # serve the built site

- `src/site.config.js`: page title, description and the payment API address.
- `src/registration.js`: the two plans, their prices and the form rules. The page and the server both read this file.
- `src/content.js`: all page copy, taken from the session guide PDF.
- `src/page.js`: section order.
- `src/sections/`: each file has `view()` (HTML, rendered at build time) and, if interactive, `mount()` (browser behaviour).
- `src/components/`: header, footer, buttons, the sliding word, the registration card.
  `laptop.js` is the live screen on the laptop photo and `laptopArt.js` draws its pictures; the prompts are in `src/content.js`.
  `robotDock.js` is the Register Bot: the robot always stands on the floating Register Now button, points at it and taps it; tapping the robot opens the form too.
- Hero picture: put it in `public/hero-ai-agent.jpg` and set its width and height under `hero.image` in `src/content.js`.
- `functions/api/`: creates and verifies Razorpay payments on the server.
- `src/robot/`: the 3D robot. `Robot.js` is the model and poses, `face.js` the visor screen, `Stage.js` the camera and lights.

The robot acts out a short scripted sequence. It calls no AI model and sends no messages.

## Hosting

- The page is published at https://course.techtycoon.in/ai_agent/ by the `camp-fire-glow` repo (GitHub Pages). Its source sits in `apps/ai-agent/` and the built files in `public/ai_agent/`. After a change, run `npm run build` here and copy `dist/` into `public/ai_agent/`.
- The payment functions run on Vercel (project `ai-agent-workshop-api`): https://ai-agent-workshop-api.vercel.app/api. `api/` holds the Vercel entry points; they reuse the handlers in `functions/api/`. Deploy with `npx vercel deploy --prod` from this folder.

## Payments

The registration card opens Razorpay Checkout. Set these environment variables in the Vercel project (Production), then redeploy:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET` (mark it Sensitive)
- `ALLOWED_ORIGIN`: `https://course.techtycoon.in` (already set)

Without the keys, "Proceed to Payment" says the payment window could not open. `npm run dev` does not run the functions.

Each registration (name, mobile, email, plan) is saved in the notes of its Razorpay order. Turn on automatic capture in the Razorpay dashboard, and pay once with test keys for each plan before going live.
