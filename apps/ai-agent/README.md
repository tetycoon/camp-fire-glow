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
  `robotTravel.js` flies the robot to the fixed Register Now button on phones and keeps it there (GSAP, loaded on phones only).
- `functions/api/`: creates and verifies Razorpay payments on the server.
- `src/robot/`: the 3D robot. `Robot.js` is the model and poses, `face.js` the visor screen, `Stage.js` the camera and lights.

The robot acts out a short scripted sequence. It calls no AI model and sends no messages.

## Payments

The registration card opens Razorpay Checkout. `functions/api/` is written for Cloudflare Pages (build command `npm run build`, output `dist`) and needs two environment variables there:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET` (set it as encrypted)
- `ALLOWED_ORIGIN`: only if the page is on a different domain from the functions. Then also set `paymentApi` in `src/site.config.js`.

Without the keys, "Proceed to Payment" says the payment window could not open. `npm run dev` does not run the functions. To try them locally, put test keys in a `.dev.vars` file, then:

    npm run build
    npx wrangler pages dev dist

Each registration (name, mobile, email, plan) is saved in the notes of its Razorpay order. Turn on automatic capture in the Razorpay dashboard, and pay once with test keys for each plan before going live.
