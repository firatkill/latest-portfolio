# latest-portfolio

Source code for [firatkil.com](https://www.firatkil.com), the personal site of Fırat Kıl, a full-stack developer in Ankara who builds AI-powered SaaS products with Next.js, TypeScript and PostgreSQL. It has two versions of the same content, built with Next.js 15, three.js and plain CSS: a short 3D tour at `/` and a plain single page at `/plain`. A small API route handles the contact form.

## Two versions

- **3D tour (`/`)**: the default. A web request, drawn as a small yellow cube, drives through six stops on a night-time model: a start, the four client products and a summary for recruiters. Each stop shows my role, one sentence in plain words, three skills and a sample of the product. At the auction stop the visitor can place a bid and see a late bid push the clock back.
- **Plain version (`/plain`)**: everything on one page, no 3D, for anyone short on time.

A switch in the header of both versions moves between them, and the first screen of the tour has a "No time? Read the plain version" button. The choice is remembered in the browser (`localStorage`, key `fk-view`), so someone who chose the plain version gets it again next time. A link to a particular stop, such as `/#auctions`, always opens the tour. A browser that cannot draw WebGL is sent to the plain version.

The tour moves one stop at a time, by the buttons, the mouse wheel, arrow keys, a swipe over the scene or the row of stops at the bottom. The text of every stop is ordinary HTML over the canvas, so it works with a screen reader and is readable before the scene loads. With "reduce motion" switched on, the scene jumps to each stop and stands still.

## What is on the plain version

- **Intro**: a short summary of what I do, with links to email, GitHub and LinkedIn.
- **Selected work**: four client products (a legal research assistant, a recruiting platform, an auction marketplace and a support knowledge base), each with its role, year, stack, key points and a mock-up of the product.
- **Approach**: a short statement on building with AI agents, database-enforced rules and testing.
- **More projects**: smaller client products, freelance sites and personal tools.
- **Experience**: work history, education and the tools I use.
- **Contact**: a form that sends a message straight to my inbox.

The old multi-page URLs (`/about`, `/projects`, `/stack`, `/contact`) permanently redirect to the matching section of `/plain` (see `next.config.mjs`).

## How it is built

- **The 3D scene.** Plain three.js, loaded only on `/` and only after the text is on screen. The camera is orthographic and nothing is lit: every face gets its colour when the model is built, and all the still parts are merged into a few meshes, so a frame is a few dozen draw calls. Outlines are drawn as wide lines. `lib/tour/` holds the parts with no drawing in them (the stops, the road, the auction rules) so they can be tested on their own.
- **Next.js 15 App Router.** The pages and layout are server components. On the plain version only two components run in the browser:
  - `AuctionMock` plays a short loop showing the auction's anti-sniping rule (a late bid extends the clock). It only runs while visible and shows the end state at once when the visitor prefers reduced motion.
  - `ContactForm` posts to the API route and shows sending, sent and error states.
- **Plain CSS.** The plain version's styles are in `app/globals.css` and the tour's in `app/tour.css`, built on CSS custom properties for colour, type, spacing and easing. Dark mode redefines those tokens under `prefers-color-scheme: dark`. There is no CSS framework.
- **Fonts.** Schibsted Grotesk and JetBrains Mono are loaded with `next/font/google` and exposed as CSS variables.
- **Mock-ups instead of screenshots.** Most of the work shown is client work, so the product pictures are small mock-ups written in markup with invented sample data. No product names, client names, links, designs or data from client work appear on the site.
- **Contact form route.** `app/api/send-mail/route.js` accepts a JSON POST and:
  - trims and length-limits each field and checks the email format;
  - escapes HTML in the message before building the email body;
  - drops submissions that fill a hidden honeypot field;
  - sets the visitor's address as `reply-to`, so replying goes straight to them;
  - sends through Gmail SMTP with Nodemailer (`lib/nodemailer/index.js`).

## Project structure

```
app/
  layout.js             fonts, metadata, theme colour
  page.js               the 3D tour
  tour.css              styles of the tour
  plain/page.js         the plain version
  globals.css           design tokens, dark mode, styles of the plain version
  api/send-mail/
    route.js            contact form endpoint
components/
  ViewLink.jsx          the switch between the two versions (client)
  tour/
    Tour.jsx            text, buttons and navigation of the tour (client)
    BidCard.jsx         the auction card a visitor can bid on (client)
    scene.js            camera, animation and drawing loop
    world.js            the six islands and the moving parts
    builder.js          colours and the helper that builds the model
  mocks.jsx             product mock-ups (server)
  AuctionMock.jsx       animated auction mock-up (client)
  ContactForm.jsx       contact form (client)
lib/
  content.js            all site copy
  tour/
    stops.mjs           the six stops and their links
    layout.mjs          where the islands are and the road between them
    path.mjs            distance along the road
    auction.mjs         rules of the auction card
  nodemailer/index.js   SMTP transporter
public/
  profile.jpeg          portrait
tests/
  unit/                 node:test tests for lib/tour
  e2e/                  Playwright tests for both versions
playwright.config.mjs   test settings
next.config.mjs         redirects from the old page URLs
```

## Run locally

Requires Node.js 18.18 or later.

```bash
npm install
npm run dev
```

The site runs at http://localhost:3000.

The contact form needs two environment variables. Put them in `.env.local` (it is ignored by git):

```bash
SENDER_EMAIL=you@gmail.com
SENDER_EMAIL_PASSWORD=your-app-password
```

`SENDER_EMAIL` is the Gmail account that sends the message, and `SENDER_EMAIL_PASSWORD` is a Google [app password](https://support.google.com/accounts/answer/185833) for that account, not its normal password. The recipient address is set in `app/api/send-mail/route.js`. The rest of the site works without these variables.

Other scripts:

```bash
npm run build   # production build
npm start       # serve the production build
npm run lint    # run Next.js lint
```

## Tests

```bash
npm run test:unit   # stops, road and auction rules
npm run test:e2e    # both versions in a real browser
npm test            # both
```

The browser tests need Chromium once: `npx playwright install chromium`. They build the site and serve it on port 3210. They never send email: the form tests replace the mail endpoint, and the endpoint tests only send requests it turns away.

The tests are in two groups. `parallel` runs most of them side by side. `isolated` runs afterwards, one at a time, for tests tagged `@isolated` that call the real contact endpoint.

## Editing content

All copy lives in `lib/content.js`: profile links, featured projects, the other projects (grouped by their `group` field), experience, the tools list and the extra text of the tour (`tour`). To show a "Download CV" button in both versions, put a PDF in `public/` and set its path in `profile.cv`, for example `"/firat-kil-cv.pdf"`. Change text there without touching layout code. Each featured project names its mock-up with a `mock` key, which `components/mocks.jsx` maps to a component.

## Deployment

The site is hosted on Vercel. Every push to `main` deploys to production. Set `SENDER_EMAIL` and `SENDER_EMAIL_PASSWORD` in the Vercel project's environment variables.
