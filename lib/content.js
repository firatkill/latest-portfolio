// All site copy lives here so it can be edited without touching layout code.
//
// Client work from Vizio AI is described by what the product does, not by its
// name: no product names, client names, links or real screens, because that
// work may be covered by a confidentiality agreement. The pictures next to
// each project are small mock-ups built in code with invented sample data.
// Freelance and personal work can be named and linked.

export const profile = {
  name: "Fırat Kıl",
  role: "Full-stack and AI engineer",
  location: "Ankara, Türkiye",
  email: "firatkill.is@gmail.com",
  github: "https://github.com/firatkill",
  linkedin: "https://linkedin.com/in/firatkill",
  // Path or URL of a CV, for example "/firat-kil-cv.pdf" once that file is in
  // public/. While this is empty the "Download CV" buttons are not shown.
  cv: "",
};

// Projects shown large, each with a mock-up (see components/mocks.jsx).
export const featured = [
  {
    mock: "legal",
    title: "Legal research assistant",
    summary:
      "Lawyers ask a question in plain Turkish and get an answer that cites the court decisions and statutes behind it.",
    role: "Lead web developer",
    year: "2025–26",
    stack: "Next.js, Supabase, pgvector, FastAPI, Stripe, Azure",
    points: [
      "Rebuilt the app from scratch: team workspaces with roles, streaming chat with cited sources, petition drafts and credit billing that tops itself up.",
      "Collected all of about 10 million court decisions by running a crawler across 20 servers, and connected the team's hybrid search (vectors, full text, AI re-ranking) to the app.",
    ],
  },
  {
    mock: "hiring",
    wide: true,
    title: "Recruiting platform",
    summary:
      "Companies post jobs, move candidates through their own pipeline and interview them by video, with AI scoring each application.",
    role: "Owned every stage",
    year: "2026",
    stack: "Next.js, Supabase, Vercel AI SDK, Daily.co, Resend",
    points: [
      "I took this product on alone, from data model to release: multi-tenant hiring pipelines with custom stages, AI evaluations and a careers site for every company.",
      "Video interviews, candidate email with reply routing, job feeds to Indeed and LinkedIn, and tiered billing.",
    ],
  },
  {
    mock: "auction",
    title: "Auction marketplace",
    summary:
      "A mobile marketplace that sells surplus stock in timed auctions. Payment and pickup happen in the app.",
    role: "Backend and admin console",
    year: "2026",
    stack: "NestJS, PostgreSQL, Supabase Realtime, Paystack",
    points: [
      "Bidding rules live in Postgres functions, so they hold when many people bid in the same second.",
      "A late bid extends the clock. An unpaid win goes to the runner-up and freezes the winner's account.",
      "Built the web interface and backend of the console the staff run auctions, orders and returns from.",
    ],
  },
  {
    mock: "import",
    title: "Support knowledge base",
    summary:
      "Support teams upload old inboxes and meeting notes, and the product turns them into answers and drafted replies.",
    role: "Full-stack lead",
    year: "2026",
    stack: "Next.js, Node.js, Supabase, Azure Container Apps, Azure OpenAI",
    points: [
      "A queue worker streams very large mailbox exports (PST, mbox, Gmail) in chunks, so nothing has to fit in memory.",
      "Built the help centres, ticket portals, large-file uploads and the API gateway. The Python search and chatbot services were built with a colleague.",
    ],
  },
];

// Smaller entries, listed without a picture. `group` sets the heading they
// appear under on the plain version.
export const more = [
  {
    group: "Client products",
    title: "Ductwork takeoff and quoting",
    summary:
      "Contractors upload PDF plans, AI finds the ductwork and the app prices the job. I built the pricing engine, the PDF and Excel quotes and onboarding, and made the GPU pipeline more reliable.",
    meta: "Small team · Next.js, Supabase, Python, Gemini",
  },
  {
    group: "Client products",
    title: "Vendor risk and compliance",
    summary:
      "Vendor risk and compliance for enterprises. I built the frontend and backend, connected a colleague's AI services and deployed it on AWS. Roles are enforced in the database, admins sign in with MFA, and login is routed to a US or EU region.",
    meta: "Team of 5 · Next.js, Supabase, Docker, AWS",
  },
  {
    group: "Client products",
    title: "Training credential platform",
    summary:
      "Hospitality staff carry a verified training record between jobs. Course-platform sync, Stripe payments confirmed by webhook, and pgTAP and Playwright tests.",
    meta: "Took it on alone · Next.js, Supabase, Stripe",
  },
  {
    group: "Client products",
    title: "Relocation guide",
    summary:
      "A relocation guide with data on 600+ cities, an interactive map and a chat assistant that remembers the user across conversations.",
    meta: "Next.js, Supabase, MapLibre GL, OpenAI, Stripe",
  },
  {
    group: "Client products",
    title: "AI pet-memorial storytelling app",
    summary:
      "Customers tell their pet's story and keep it as an illustrated book. I rewrote an existing app from scratch as a Next.js frontend and a Python AI backend with a Postgres job queue, Gemini images and Stripe checkout.",
    meta: "Rebuilt from scratch · Next.js, FastAPI, Supabase, Azure",
  },
  {
    group: "Client products",
    title: "Document translation and narration",
    summary:
      "Documents come back in several languages with narrated audio. Queue workers split the text into chunks and retry each one on its own.",
    meta: "BullMQ, Redis, OpenAI, Gemini, Azure",
  },
  {
    group: "Client products",
    title: "AI product configurator",
    summary:
      "Customers colour a product zone by zone and generate a logo that stays within the brand's palette. Includes an admin catalogue tool and credit billing.",
    meta: "Took it on alone · Next.js, Supabase, Gemini",
  },
  {
    group: "Client products",
    title: "Clinical decision-support app",
    summary:
      "Reads text from medical records, adds AI insights and produces PDF reports. The Python and TypeScript sides share one contract that CI checks.",
    meta: "Took it on alone · Next.js, Supabase, FastAPI",
  },
  {
    group: "Client products",
    title: "CS2 skin marketplace",
    summary: "I contributed the cart, checkout, search and favourites.",
    meta: "Contributor",
  },
  {
    group: "Freelance and open source",
    title: "Automation panel for two financial advisory firms",
    summary:
      "A panel that automates most of the firm's work, with secure AI analysis and workflows built around what the client asked for. Runs on a VPS with S3 backups. I also built both firms' websites.",
    meta: "Freelance · 2024–26",
    links: [
      { label: "verdeymm.com", href: "https://verdeymm.com" },
      { label: "bagciymm.com", href: "https://bagciymm.com" },
    ],
  },
  {
    group: "Freelance and open source",
    title: "Open source, in progress",
    summary:
      "Sourced, a search-and-answer app where the server checks every citation. outbox, a transactional outbox for PostgreSQL. Bidlock, a live auction engine.",
    meta: "TypeScript, PostgreSQL",
    links: [{ label: "GitHub", href: "https://github.com/firatkill" }],
  },
  {
    group: "Freelance and open source",
    title: "FX difference calculator",
    summary: "Reads Turkish e-invoices in the browser and works out exchange-rate differences for accountants.",
    meta: "Side project",
    links: [{ label: "GitHub", href: "https://github.com/firatkill/fx-difference-calculator" }],
  },
  {
    group: "Freelance and open source",
    title: "Bulk e-invoice processor",
    summary: "Upload a ZIP of invoices and watch BullMQ workers parse them one by one.",
    meta: "Side project",
    links: [{ label: "GitHub", href: "https://github.com/firatkill/ymm-invoice-app" }],
  },
];

export const experience = [
  {
    company: "Vizio AI",
    title: "Full-stack developer",
    period: "Sep 2025 – Nov 2026",
    note: "AI product studio. I built 10+ products for international clients, often taking the work on alone and handling every stage from data model to release.",
  },
  {
    company: "RNX Teknoloji",
    title: "Full-stack developer",
    period: "Jul – Sep 2025",
    note: "Task and staff management in three languages for a Germany-based firm with several international offices.",
  },
  {
    company: "Medyanes360",
    title: "Software project lead",
    period: "Oct 2024 – Jun 2025",
    note: "Planned and coordinated work for several teams, reviewed code, and built finance and quoting features of an operations system for a furniture maker.",
  },
  {
    company: "Medyanes360",
    title: "Full-stack intern",
    period: "Aug – Oct 2024",
    note: "Promoted to team lead and then project lead within three months.",
  },
  {
    company: "Paramount Students",
    title: "Frontend intern",
    period: "Feb – Jun 2023",
    note: "Interface features with Vue.js in an international team working across time zones.",
  },
];

export const stack = [
  ["Frontend", "Next.js, React, TypeScript, Tailwind CSS, TanStack Query, Zustand, MapLibre GL"],
  ["Backend", "Node.js, NestJS, Express, REST, WebSockets, SSE, BullMQ, FastAPI (basics)"],
  ["Data", "PostgreSQL, Supabase (row-level security, SQL functions), pgvector, Redis, Prisma, MongoDB"],
  ["AI", "OpenAI, Azure OpenAI, Gemini, Vercel AI SDK, RAG, tool calling, agents, MCP, streaming chat, LLM memory"],
  ["Delivery", "Vercel, Azure Container Apps, AWS, Docker, GitHub Actions, Stripe, Coding Agents (Claude, Codex)"],
  ["Testing", "Playwright, Vitest, Jest, pgTAP, Sentry"],
];

// Copy for the 3D tour on the home page. The four middle stops are the
// `featured` projects above, in the same order; what is written here is the
// extra, plainer wording the tour adds for readers who are not developers.
export const tour = {
  start: {
    kicker: "Hi, I’m Fırat · Full-stack and AI engineer · Ankara",
    title: "I build SaaS products with AI in them, from the database to the deploy.",
    facts: [
      "10+ client products shipped in 6 years of hands-on work",
      "Next.js, TypeScript, PostgreSQL and LLM applications",
      "Available now, remote or in Türkiye",
    ],
    hint: "Scroll, or press the down arrow, and the little request drives on.",
  },
  stations: [
    {
      plain:
        "I rebuilt a paid product for lawyers from scratch and collected the 10 million court decisions its answers cite.",
      skills: ["Led the build", "AI search", "Billing"],
      motion: "The cited decisions light up, leave the shelf and land under the answer.",
      next: "Next: Recruiting",
    },
    {
      plain:
        "I built a complete hiring product on my own: pipelines, video interviews, candidate email and AI scoring.",
      skills: ["End to end", "Multi-tenant SaaS", "AI scoring"],
      motion: "A candidate card gets its score and slides to the next stage.",
      next: "Next: Auctions",
    },
    {
      plain:
        "I wrote the rules that keep bidding fair when many people bid in the same second, and the console the team runs it from.",
      skills: ["Backend", "Payments", "Real-time"],
      motion: "You can bid yourself. A bid in the last 5 seconds pushes the clock back.",
      next: "Next: Support",
    },
    {
      plain:
        "I led a product that reads years of support email, even files of several gigabytes, and turns it into answers and drafted replies.",
      skills: ["Led the build", "Very large files", "AI drafts"],
      motion: "The export is cut into chunks on the belt. One times out, turns orange and goes round again.",
      next: "Finish: the summary",
    },
  ],
  summary: {
    kicker: "Deployed · end of the tour",
    title: "Those were four of 10+ products. Want to talk?",
    text: "I write most code with Coding Agents (Claude, Codex) now. I still decide the data model, the security rules and the tests, and I read every change before it ships.",
    cardTitle: "Fırat Kıl in 20 seconds",
    rows: [
      ["Role", "Full-stack and AI engineer"],
      ["Experience", "6 years of hands-on work"],
      ["Shipped", "10+ client products, several taken on alone from data model to release"],
      ["Recent", "Vizio AI, an AI product studio, Sep 2025 to Nov 2026"],
      ["Stack", "Next.js, TypeScript, Node.js, PostgreSQL, LLM applications"],
      ["Studied", "Computer Engineering, Ahmet Yesevi University. Economics, Ankara University"],
      ["Available", "Now. Based in Ankara, remote or in Türkiye. English B2"],
    ],
  },
};
