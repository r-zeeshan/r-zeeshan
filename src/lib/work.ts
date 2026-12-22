// Case study content model. One entry per project, authored in this file (no CMS).
// Guardrails: Medisoom may be named (Zeeshan, Nov 2026); never name the rescue client; no client
// numbers; architecture is framed as Zeeshan's engineering approach; EMR integration
// is shipped (Dr. AIgent: the clinic's EMR, not named; Jema AIgent: four Korean medicine EMRs). Never mention the
// field-setup tool. The Medisoom engagement ran June 2025 to November 2026. Anything that is not known is left out of the page rather than padded.

export interface HardPart {
  title: string;
  /** Optional sub-heading. Consecutive parts with the same group render under one label. */
  group?: string;
  body: string[];
}

/** One box in a case study's system diagram. */
export interface DiagramNode {
  label: string;
  /** Mono sub-label, e.g. the models behind a router. */
  sub?: string;
  /** The AI part of the system (dashed). At most one per diagram. */
  ai?: boolean;
  /** Something that went wrong (solid, in the note colour). */
  alert?: boolean;
  /** How this node joins the one before it. Defaults to an arrow. */
  join?: 'to' | 'both' | 'plus';
  /** A short handwritten note that ends the row here; the next node starts a new row. */
  after?: string;
}

/**
 * How the product actually works, as an ordered list of nodes. Drawn small on cards and
 * large on the case study. Every node must be backed by the case study text below.
 */
export interface WorkDiagram {
  /** Handwritten caption for the large diagram. */
  caption: string;
  nodes: DiagramNode[];
  /** Extra capabilities, shown as handwritten "+ ..." lines under the large diagram. */
  asides?: string[];
  /** What happens when the flow stops, shown as one line under the boxes. */
  stop?: { when: string; then: string };
}

/** A product screenshot on a case study. Without `src` it renders a marked placeholder. */
export interface Screenshot {
  /** Path under /public, e.g. /screens/jema-1.webp. PLACEHOLDER while unset. */
  src?: string;
  /** Pixel size of the file at `src`, so the page can reserve its space. */
  width?: number;
  height?: number;
  /** What the screenshot shows (alt text, and the caption when `caption` is not set). */
  alt: string;
  /** Short visible caption. */
  caption?: string;
  /** Where the file goes, shown on the placeholder only. */
  slot: string;
}

export interface CaseStudy {
  slug: string;
  /** Product name. */
  name: string;
  /** Short category label, sentence case. */
  tag: string;
  /** Branded 1200x630 OG/Twitter share image in /public/og. */
  ogImage: string;
  /** The product's system diagram. */
  diagram: WorkDiagram;
  /** One-line summary for the index and the title block. */
  oneLiner: string;
  /** Slightly longer blurb for the wide card. */
  cardBlurb: string;
  /** Short line for the small cards on the home page and the work index. */
  shortLine: string;
  /** Wide-card callouts shown beside the blurb (Jema AIgent only). */
  cardParts?: { text: string; inProgress?: boolean }[];
  /** "At a glance": Zeeshan's role. */
  role: string;
  /** "At a glance": timeline. Omitted from the page when unknown. */
  timeline?: string;
  /** "At a glance": live links, if any. */
  live?: { label: string; href: string }[];
  /** Product screenshots. Slots without a file show a placeholder. */
  screenshots?: Screenshot[];
  /** Tech used. */
  stack: string[];
  /** Author of a real review in testimonials.ts to show under this study. */
  testimonial?: string;
  /** Per-page SEO. */
  metaTitle: string;
  metaDescription: string;
  /** The problem. */
  problem: string[];
  /** What I built. */
  built: string[];
  /** The hard parts, each with a short title. Omit when there is nothing specific to say. */
  hardParts?: HardPart[];
  /** Where it is now. Omitted when the current state is not known. */
  now?: string[];
}

/** Every case study was checked against the client code and rewritten on this date. Bump it when a study changes. */
export const WORK_UPDATED = '2026-12-17';

export const caseStudies: CaseStudy[] = [
  {
    slug: 'dr-aigent',
    name: 'Dr. AIgent',
    tag: 'Clinical AI',
    ogImage: '/og/work-dr-aigent.png',
    oneLiner: "Clinical AI that turns a consultation into a SOAP note and writes it into the clinic's EMR, which has no API.",
    cardBlurb:
      "A clinical AI platform that transcribes the consultation live, builds a structured SOAP note with multi-model fallback, and writes it straight into the clinic's existing EMR through a Windows desktop agent. No EMR API and no database access.",
    shortLine: 'Clinical AI that writes SOAP notes straight into an EMR with no API.',
    diagram: {
      caption: 'Dr. AIgent: from the consultation to the EMR',
      nodes: [
        { label: 'Consultation' },
        { label: 'Live transcript' },
        { label: 'Two-step SOAP note', sub: 'primary + backup model', ai: true, after: '↓ the doctor reviews and edits it in the web app' },
        { label: 'Desktop agent', sub: 'Electron + C#/.NET' },
        { label: 'EMR note field' },
      ],
      asides: ['+ checks the open patient before writing', '+ appends below the chart, never overwrites', '+ a detailed version with 28 structured fields'],
    },
    screenshots: [
      { src: '/screens/dr-aigent-1.webp', width: 2160, height: 1620, caption: 'A consultation transcript and its SOAP report', alt: 'The Dr. AIgent report workspace: a consultation transcript and the SOAP report, with a sample demo patient', slot: 'public/screens/dr-aigent-1.webp' },
      { src: '/screens/dr-aigent-2.webp', width: 2160, height: 1620, caption: 'The SOAP report: assessment, plan, subjective and objective findings', alt: 'The Dr. AIgent SOAP report with assessment, plan, subjective and objective sections filled in, for a sample demo patient', slot: 'public/screens/dr-aigent-2.webp' },
    ],
    role: 'Backend, AI and the Windows EMR agent',
    timeline: 'June 2025 to November 2026',
    testimonial: 'Danny L',
    stack: ['Python', 'FastAPI', 'Firestore', 'Next.js', 'TypeScript', 'Electron', 'C#/.NET', 'Windows UI Automation', 'CLOVA Speech', 'OpenAI, Gemini, OpenRouter', 'AWS ECS', 'AWS Amplify'],
    metaTitle: 'Dr. AIgent: clinical AI that writes into an EMR with no API | Zeeshan Hameed',
    metaDescription:
      'How I built Dr. AIgent: live consultation transcription, a two-step SOAP note with multi-model fallback, and a Windows desktop agent that writes the note into an EMR with no API, through Windows UI Automation.',
    problem: [
      'Doctors document every consultation in their EMR, and most clinic EMRs in Korea are Windows desktop programs with no API. An AI scribe that leaves the note on a separate web page still means copying and pasting into the EMR for every patient.',
      'The goal was a note good enough to trust in a working day, and a way to get it into the EMR without the doctor retyping anything.',
    ],
    built: [
      'Dr. AIgent has three parts in one codebase: a Python and FastAPI backend on Firestore, running on AWS ECS in Seoul; a doctor web app and an admin portal in Next.js and TypeScript on AWS Amplify; and a Windows desktop app that does the EMR work.',
      'The consultation is transcribed in real time. The backend builds the SOAP note in two steps, the doctor reviews and edits it in the web app, and one button sends it to the EMR. Around that sit patient records, practitioner verification, role-based access, patient reports sent on KakaoTalk now or at a scheduled time, and follow-on documents such as referral letters and certificates.',
    ],
    hardParts: [
      {
        group: 'Getting the note into the EMR',
        title: 'Writing into an EMR with no API',
        body: [
          'The desktop app is an Electron shell that loads the web app, with a small C#/.NET agent beside it that does the EMR work. It uses no EMR API and no database access. It works on the EMR window itself, mainly through Windows UI Automation.',
        ],
      },
      {
        group: 'Getting the note into the EMR',
        title: 'The right patient, every time',
        body: [
          'The agent reads which patient is open in the EMR, so the doctor never types a name or a chart number. Before it writes, it checks that the same patient is still open.',
        ],
      },
      {
        group: 'Getting the note into the EMR',
        title: 'Adding, never overwriting',
        body: [
          'The note goes into the EMR note field below whatever is already there, instead of replacing it. It never replaces what a doctor wrote earlier.',
        ],
      },
      {
        group: 'Getting the note into the EMR',
        title: 'One integration per EMR',
        body: [
          'Every EMR is built differently, so each one needs its own integration work. I did that work on real doctors\' PCs over remote sessions. Dr. AIgent writes into the EMR its clinics already use, and the same agent runs in Jema AIgent with four Korean medicine EMRs.',
        ],
      },
      {
        group: 'The note itself',
        title: 'A two-step SOAP note',
        body: [
          'The consultation is transcribed in real time (CLOVA Speech by default). The backend first pulls the clinical facts out of the transcript, then writes S, O, A and P from those facts. A detailed version fills 28 structured fields.',
        ],
      },
      {
        group: 'The note itself',
        title: 'A backup model when one fails',
        body: [
          'Each main task has a primary and a backup model set in configuration, through OpenRouter, with OpenAI and Gemini models in production. If the primary model fails, the backup picks it up, so notes keep generating.',
        ],
      },
    ],
    now: ['I built Dr. AIgent for Medisoom between June 2025 and November 2026. It is in production, with the desktop agent installed on clinic PCs, and it is one of three platforms I built for them.'],
  },
  {
    slug: 'jema',
    name: 'Jema AIgent',
    tag: 'Clinical AI',
    ogImage: '/og/work-jema.png',
    oneLiner: 'A clinical AI platform for Korean medicine, used by doctors in Korea.',
    cardBlurb:
      'An end-to-end clinical AI platform for Korean medicine: AI SOAP notes written straight into four Korean medicine EMRs, patient records, herbal prescription reports, and reports sent to patients on KakaoTalk at a time the doctor picks. In production and used by doctors in Korea.',
    shortLine: 'A clinical AI platform for Korean medicine, used by doctors in Korea.',
    cardParts: [
      { text: 'Reports that survive a model failure' },
      { text: 'One record per patient, across visits' },
      { text: 'Single sign-on with DietTalk' },
      { text: 'Writes into four EMRs with no API' },
    ],
    diagram: {
      caption: 'Jema AIgent: from the visit to the EMR',
      nodes: [
        { label: 'Visit' },
        { label: 'Transcript' },
        { label: 'LLM router', sub: 'primary + backup model', ai: true, after: '↓ falls back to the backup model if a model fails' },
        { label: 'Doctor review' },
        { label: 'Desktop agent', sub: 'Electron + C#/.NET' },
        { label: 'EMR note field' },
      ],
      asides: ['+ patient records', '+ herbal prescription reports', '+ scheduled report delivery'],
    },
    role: 'Lead AI engineer, end to end, including the Windows EMR agent',
    timeline: 'November 2025 to November 2026',
    screenshots: [
      { src: '/screens/jema-1.webp', width: 2160, height: 1620, caption: 'A visit transcript and the SOAP report generated from it', alt: 'The Jema AIgent report workspace: a visit transcript, the SOAP report generated from it and the patient panel, with fictional test data', slot: 'public/screens/jema-1.webp' },
      { src: '/screens/jema-2.webp', width: 2160, height: 1620, caption: 'The patient-facing explanation report, generated from the SOAP', alt: 'The Jema AIgent patient explanation report generated from a SOAP report, with fictional test data', slot: 'public/screens/jema-2.webp' },
    ],
    testimonial: 'Danny L',
    stack: ['React', 'Next.js', 'Python', 'FastAPI', 'Firestore', 'Multi-model LLM fallback', 'Electron', 'C#/.NET', 'Windows UI Automation', 'AWS ECS', 'AWS Amplify', 'Docker'],
    metaTitle: 'Jema AIgent clinical AI case study | Zeeshan Hameed',
    metaDescription:
      'How I built Jema AIgent, a production clinical AI platform for Korean medicine: multi-model AI reports with fallback, SOAP notes written into four Korean medicine EMRs by a Windows desktop agent, patient history across visits, single sign-on with DietTalk, and encrypted patient-data handling with access controls.',
    problem: [
      'The founders of Medisoom had a clear vision for a clinical AI platform for Korean medicine, the traditional and herbal side of care, but no engineering team to build it. They needed a real product doctors could use in a live clinic, not a demo that falls over the first time a report has to generate under pressure.',
      'That meant building the whole thing end to end: the web app doctors work in, the backend and data model behind it, and the AI itself. And it had to work in Korean, for real clinical workflows, from day one.',
    ],
    built: [
      'Jema AIgent is a clinical AI platform used by doctors in Korea. It generates clinical reports with AI, including herbal prescription reports, keeps patient records, and sends reports to patients on KakaoTalk at a time the doctor picks. It supports doctor verification and multi-clinic use, in a Korean-first product that can translate patient reports into other languages.',
      'I built it end to end: the React and Next.js front end, a Python and FastAPI backend, the Firestore data layer, the multi-model AI, the Windows EMR agent and the infrastructure it runs on. It is the largest product I have built, and it is in production.',
    ],
    hardParts: [
      {
        title: 'Reports that survive a model failure',
        body: [
          'Report generation runs across multiple models behind an automatic backup-model fallback layer I built. Each step has a primary model and a configured backup, so if the primary model fails, the report is retried on the backup model. A doctor mid-consult never sees the plumbing; they just get their report.',
        ],
      },
      {
        title: 'One record per patient, across visits',
        body: [
          'Each patient has one record per clinic, matched by the clinic\'s own chart number, with their past visits in one place.',
        ],
      },
      {
        title: 'Single sign-on with DietTalk',
        body: [
          'SSO let a verified doctor move between Jema and DietTalk without verifying again, while access stayed controlled.',
        ],
      },
      {
        title: 'Patient data',
        body: [
          'Encrypted patient-data handling with access controls was built in from the start rather than bolted on later.',
        ],
      },
      {
        title: 'Four Korean medicine EMRs, no API',
        body: [
          'A Windows desktop agent (Electron + C#/.NET, Windows UI Automation and Win32) writes the SOAP note into the EMR the clinic already runs: 한의사랑, OK차트, 닥터스EMR and 한의맥 so far. Each EMR needed its own integration, done on real doctors\' PCs. The agent reads the open patient, checks it again before writing, and adds the note below the existing chart instead of replacing it.',
        ],
      },
    ],
    now: [
      'I built and ran Jema AIgent for Medisoom from November 2025 to November 2026. It is in production and used by doctors in Korea. It is the kind of product where reliability is not a nice-to-have: if the AI or the data layer is flaky, real clinical work stops. That is the bar I build to.',
    ],
  },
  {
    slug: 'slack-agents',
    name: 'Slack agents',
    tag: 'AI agents',
    ogImage: '/og/work-slack-agents.png',
    oneLiner: 'Two AI agents that a team at Medisoom used from Slack: one drafted product work, the other turned confirmed requirements into code changes for a person to approve.',
    cardBlurb:
      'A product-owner agent and a senior developer agent, used from Slack. A bot written in plain code checked who was asking and what they were allowed to do, queued the task and ran it in a fresh container. No code change reached main, staging or a live app until a person approved it.',
    shortLine: 'Two AI agents a team used from Slack, with permissions checked in code.',
    diagram: {
      caption: 'Slack agents: from a message to an approved change',
      nodes: [
        { label: 'Request in Slack' },
        { label: 'Slack bot', sub: 'plain code, checks permissions' },
        { label: 'Task queue' },
        { label: 'AI agent', sub: 'in a fresh container', ai: true },
        { label: 'Human approval' },
      ],
      asides: ['+ no production database or cloud keys on the server', '+ no public URL', '+ guardrails in code have tests'],
    },
    role: 'Agents, Slack bot and infrastructure',
    stack: ['Python', 'Slack Bolt', 'SQLite', 'Docker', 'AWS Lightsail'],
    metaTitle: 'Slack AI agents case study | Zeeshan Hameed',
    metaDescription:
      'How I built two AI agents a team used from Slack: a product-owner agent and a senior developer agent, with permissions checked in plain code, a fresh container per task and human approval before any code shipped.',
    problem: [
      'An agent that can read the product code and write changes to it is useful to a team only if it cannot do the wrong thing with that access. Who may ask for what, what the agent can reach and what it can ship all had to be decided outside the model.',
    ],
    built: [
      "I built two AI agents for Medisoom, and the team used them from Slack. The product-owner agent researched, structured and drafted product work from the company's own knowledge and the product code. It proposed any work it found itself before starting it and never made final decisions.",
      'The senior developer agent turned confirmed requirements into code changes for a person to approve. When something was unclear, it asked in the task thread.',
    ],
    hardParts: [
      {
        title: 'Permissions that are not up to the model',
        body: ['The Slack bot was plain code, not an LLM. It checked who was asking and what they were allowed to do, then queued the task.'],
      },
      {
        title: 'A clean room for every task',
        body: ['Each task ran in a fresh container.'],
      },
      {
        title: 'Nothing to reach from outside',
        body: ['Everything ran on one AWS Lightsail server that connected out to Slack. It had no public URL.'],
      },
      {
        title: 'Nothing ships alone',
        body: ['No production database or cloud credentials were kept on the server. Small fixes reached staging and then main only when the product owner or I approved them. Anything bigger was a pull request that I reviewed and merged.'],
      },
      {
        title: 'Guardrails that had to prove themselves',
        body: ['Every guardrail in the bot and its hooks shipped with a test that proved the block happens.'],
      },
    ],
    now: ['I built the agents for Medisoom, and the team used them from Slack for product and development work.'],
  },
  {
    slug: 'diettalk',
    name: 'DietTalk',
    tag: 'Mobile and web',
    ogImage: '/og/work-diettalk.png',
    oneLiner: 'Built the DietTalk app and doctor web portal for a doctor-supervised diet and weight program. Published on the App Store and Google Play.',
    cardBlurb:
      'Built the DietTalk app and doctor web portal for a doctor-supervised diet and weight program. Published on the App Store and Google Play. Its OCR read lab results to auto-fill the clinical workflow.',
    shortLine: 'Built the DietTalk app and doctor web portal. Published on the App Store and Google Play.',
    diagram: {
      caption: 'DietTalk: one record, two screens',
      nodes: [
        { label: 'Flutter app', sub: 'iOS + Android' },
        { label: 'Backend', sub: 'FastAPI · Supabase', join: 'both' },
        { label: 'Doctor portal', join: 'both' },
        { label: 'OCR + LLM extraction', sub: 'lab reports fill the portal form', ai: true, join: 'plus' },
      ],
    },
    screenshots: [
      { src: '/screens/diettalk-1.webp', width: 1280, height: 800, caption: "The doctor portal: a patient's weight and body composition over time", alt: "DietTalk doctor portal showing a patient's weight and body composition over time, demo data", slot: 'public/screens/diettalk-1.webp' },
    ],
    role: 'Mobile and full-stack engineer',
    timeline: '2025 to 2026',
    stack: ['Flutter', 'iOS + Android', 'Web portal', 'FastAPI', 'PostgreSQL', 'Supabase', 'OCR + LLM extraction'],
    metaTitle: 'DietTalk mobile app and doctor portal case study | Zeeshan Hameed',
    metaDescription:
      'Built the DietTalk app and doctor web portal for a doctor-supervised diet and weight program: one Flutter codebase for iOS and Android, and OCR that read lab results to auto-fill the workflow. Published on the App Store and Google Play.',
    problem: [
      'DietTalk needed to work for two very different users at once: patients tracking their diet and weight from their phone, and doctors supervising them and sending guidance. That meant a mobile app and a clinical web tool, tied to the same patient data, and it had to ship to both app stores.',
    ],
    built: [
      'Built the DietTalk app and doctor web portal for a doctor-supervised diet and weight program. Published on the App Store and Google Play. Patients used a Flutter mobile app to track diet and weight; doctors used a web portal to supervise and send guidance, with AI insights on top.',
      'I built the mobile app in Flutter for both iOS and Android, the doctor-facing web portal, and the FastAPI backend on PostgreSQL and Supabase that connects them.',
    ],
    hardParts: [
      {
        title: 'One codebase, two stores',
        body: [
          'One Flutter codebase had to ship cleanly to both iOS and Android and pass both stores, while the doctor portal stayed tied to the same patient records the app writes to.',
        ],
      },
      {
        title: 'Reading documents instead of re-typing them',
        body: [
          'Instead of making people re-type everything, the product read lab results and body composition reports, then used them to pre-fill the doctor\'s forms. It cut down on manual data entry, and the doctor could check and edit the values.',
        ],
      },
    ],
    now: [
      'DietTalk was published on the App Store and Google Play and was used by patients and the doctors supervising them.',
    ],
  },
  {
    slug: 'cuepilates',
    name: 'CuePilates',
    tag: 'AI SaaS',
    ogImage: '/og/work-cuepilates.png',
    oneLiner: 'An AI Pilates class-planning SaaS, taken from idea to launch in under a month.',
    cardBlurb:
      'An AI-powered Pilates class-planning SaaS with accounts and subscriptions, taken from idea to a live, paying product in under a month.',
    shortLine: 'Idea to paid launch in under a month.',
    diagram: {
      caption: 'CuePilates: how a class gets planned',
      nodes: [
        { label: 'Class setup' },
        { label: 'AI class planner', sub: 'Claude API', ai: true },
        { label: 'Plan validation', sub: 'equipment + timing' },
        { label: 'Plan and spoken cues' },
      ],
      asides: ['+ drag-and-drop builder', '+ PDF export', '+ Stripe subscriptions'],
    },
    role: 'Full-stack engineer, idea to launch',
    timeline: 'Under a month, idea to launch',
    live: [
      { label: 'app.cuepilates.fit', href: 'https://app.cuepilates.fit' },
      { label: 'www.cuepilates.fit', href: 'https://www.cuepilates.fit' },
    ],
    screenshots: [
      { src: '/screens/cuepilates-home.webp', width: 1280, height: 800, caption: 'The CuePilates landing page, with the class timer on a phone', alt: 'CuePilates landing page with the class timer on a phone', slot: 'public/screens/cuepilates-home.webp' },
      { src: '/screens/cuepilates-1.webp', width: 780, height: 2020, caption: 'Class player on a phone: the cues for one exercise, also read aloud', alt: 'The CuePilates class player on a phone, showing the setup, movement, breathing and correction cues for one exercise', slot: 'public/screens/cuepilates-1.webp' },
      { src: '/screens/cuepilates-2.webp', width: 2160, height: 1350, caption: 'Class player on desktop, from the sample class', alt: 'The CuePilates class player on desktop, exercise 3 of 5 with its setup, movement, breathing and correction cues, from the sample class', slot: 'public/screens/cuepilates-2.webp' },
    ],
    stack: ['Next.js', 'Supabase', 'Stripe', 'Claude API', 'Vercel'],
    testimonial: 'Tess Bartoli',
    metaTitle: 'CuePilates AI SaaS case study, idea to launch | Zeeshan Hameed',
    metaDescription:
      'How I took CuePilates, an AI Pilates class-planning SaaS, from idea to a live product with paying subscribers in under a month: auth, Stripe subscriptions, Supabase, and the AI planning engine.',
    problem: [
      'The founder had a strong vision for CuePilates, an AI tool that plans Pilates classes, but no coding background and no product yet. They did not need a prototype to show around. They needed a real SaaS, live, with accounts and subscriptions, and they needed it fast.',
    ],
    built: [
      'CuePilates is an AI-powered Pilates class-planning platform. An instructor picks the class style, level, length and the equipment in the room, and gets a complete class plan with setup, movement, breathing and correction cues for every exercise. Around that sit a live teaching mode with a timer that speaks every cue, a manual class builder, a plan library and branded PDF export, inside a full product with accounts and paid subscriptions. It is live at www.cuepilates.fit.',
      'I built it on Next.js and Supabase (auth and PostgreSQL), with Stripe for subscriptions, Vercel for hosting, and Claude through the Anthropic API powering the planning engine. A separate admin app shows users and usage.',
    ],
    hardParts: [
      {
        title: 'A complete paying product in weeks',
        body: [
          'The challenge was shipping a complete, paying product in weeks rather than months without cutting the corners that matter. That meant real auth, Stripe subscriptions and payment handling done properly, a Supabase backend that holds up, and an AI planning engine that produces useful class plans, all production-ready.',
        ],
      },
      {
        title: 'Plans that only use the equipment in the room',
        body: [
          'A class plan is useless if it calls for a chair or a jump board the studio does not have. After every generation, code checks the plan against the equipment the instructor selected and against the class length they asked for. Small timing gaps are corrected, and a plan with the wrong equipment or a badly wrong length is generated again before it is saved.',
        ],
      },
      {
        title: 'Safety rules the model has to follow',
        body: [
          'The founder is the Pilates expert, so her method went into the system as explicit rules: 56 safety and quality rules, separate logic for classical and contemporary styles, and an exercise library the model has to pick from. The output is checked against a fixed structure, so a malformed plan is never saved.',
        ],
      },
      {
        title: 'Fast enough to feel instant',
        body: [
          'The plan streams onto the screen as it is written, so the instructor sees it build instead of waiting on a spinner. The long rule set is cached between requests, which keeps each generation quick and cheap.',
        ],
      },
      {
        title: 'Billing and limits that hold',
        body: [
          'Free accounts get a set number of plans. Pro unlocks unlimited plans, saving, PDF export and the manual builder. Stripe webhooks keep each account in step with its subscription, including failed payments, and a per-user rate limit protects the AI budget.',
        ],
      },
      {
        title: 'Built for teaching, not just planning',
        body: [
          'Teaching mode walks through the class one exercise at a time with a countdown timer, every cue read aloud, a chime at each change, spring-change alerts, and a screen that stays awake while the instructor is on the floor.',
        ],
      },
      {
        title: 'A non-technical founder',
        body: [
          'The founder came in with zero coding background, so part of the job was translating their ideas into real features, milestone after milestone, and making the calls a non-technical founder should not have to.',
        ],
      },
    ],
    now: [
      'CuePilates went from idea to a live product with paying subscribers in under a month, and it is running today.',
    ],
  },
  {
    slug: 'production-rescue',
    name: 'Production rescue',
    tag: 'Stabilization',
    ogImage: '/og/work-production-rescue.png',
    oneLiner:
      'Two existing apps for one client in appraisal tech: a FastAPI and React pipeline made stable, and a Next.js portal brought back online and secured after its production database was deleted.',
    cardBlurb:
      'Two existing apps for one client in appraisal tech: a FastAPI and React pipeline made stable, and a Next.js portal brought back online and secured after its production database was deleted.',
    shortLine: 'Two live apps for one client in appraisal tech, made stable.',
    diagram: {
      caption: 'Production rescue: after the database was deleted',
      nodes: [
        { label: 'Deleted prod DB', alert: true },
        { label: 'Restored by the host' },
        { label: 'Guard + cleanup' },
        { label: 'Hardened', after: 'a guard now refuses destructive commands against production' },
      ],
    },
    role: 'Engineer, hired to stabilize two existing apps',
    timeline: 'March to September 2026',
    stack: ['FastAPI', 'React', 'TypeScript', 'Next.js', 'Prisma', 'PostgreSQL'],
    metaTitle: 'Production rescue case study: stabilizing two live apps | Zeeshan Hameed',
    metaDescription:
      'How I stabilized two existing apps for one client: startup, lost session state, repeated pipeline phases and silent errors in a FastAPI and React pipeline, and a production-database guard, data cleanup and reliability fixes in a Next.js app after its database was deleted and restored.',
    problem: [
      'One client in appraisal tech had two existing apps, and neither was stable. I was brought in to make them dependable rather than to build something new.',
      'The second app was a conference speaker portal. Admin logins kept resetting and the team had a running list of bugs. A few weeks into my work on it, the production database was deleted by accident, and nothing stood between a stray command and the production database.',
    ],
    built: [
      'The first app was a FastAPI and React (Vite, TypeScript) appraisal pipeline the client had built. I was hired to fix its stability. The problems the engagement addressed are listed below.',
      'The second was a Next.js, TypeScript, Prisma and PostgreSQL app on Vercel, built by the founder. I fixed the admin logins and worked through the team\'s bug list. When its production database was deleted by accident, I traced what had happened and stayed on it with the database host\'s support until it was restored, then brought the portal back online. After that came a guard in front of the production database, cleanup of the restored data, and fixes for reliability bugs.',
    ],
    hardParts: [
      {
        group: 'The FastAPI and React pipeline',
        title: 'A clean start for a two-process setup',
        body: ['The pipeline runs as two processes, and getting it to start cleanly was part of the work.'],
      },
      {
        group: 'The FastAPI and React pipeline',
        title: 'Restarts that created blank sessions',
        body: [
          'When the server restarted it created a blank session instead of loading the saved state. Making a restart pick up where the work left off was part of the engagement.',
        ],
      },
      {
        group: 'The FastAPI and React pipeline',
        title: 'Finished phases that ran again',
        body: [
          'Pipeline phases that had already finished re-ran instead of loading their cached results. Fixing that was part of the engagement.',
        ],
      },
      {
        group: 'The FastAPI and React pipeline',
        title: 'Errors that went unseen',
        body: [
          'Errors were silent and there were no error boundaries, so the app could not recover without a full restart. Making it able to recover was part of the engagement.',
        ],
      },
      {
        group: 'The Next.js app',
        title: 'Making the dangerous path hard to take',
        body: [
          'With the database back, I wired a guard into the database commands people actually type: it refuses to run them against a production host and points them at a local database instead.',
        ],
      },
      {
        group: 'The Next.js app',
        title: 'Cleaning up data without a second incident',
        body: [
          'The restored data carried free-text values that no longer matched the controlled set the app expected. I fixed it in two parts: a one-time migration for what was already there, and normalization at import so new data could not reintroduce the problem.',
        ],
      },
      {
        group: 'The Next.js app',
        title: 'Bugs that looked like bad data',
        body: [
          'Two problems that looked like wrong data were caching. A public page only refreshed on a short cache window, and an admin view served a stale response. Admin schedule changes now trigger revalidation on demand, and the admin view reads uncached.',
        ],
      },
      {
        group: 'The Next.js app',
        title: 'Rows that vanished from an export',
        body: [
          'A spreadsheet export built one row per person, so any entry without a person attached silently disappeared from the file. It had no test coverage, which is why nobody noticed. I moved those entries to their own worksheet and wrote regression tests around it.',
        ],
      },
      {
        group: 'The Next.js app',
        title: 'A scheduler that blocked its own drops',
        body: [
          'In the drag-and-drop planner, the card being moved still counted as occupying its target slot, so valid drops were refused. The fix was to exclude the dragged card from the occupancy check.',
        ],
      },
    ],
    now: ['The engagement ended in September 2026.'],
  },
  {
    slug: 'truecert',
    name: 'TrueCert',
    tag: 'Workflow automation',
    ogImage: '/og/work-truecert.png',
    oneLiner: 'A certification platform that replaced spreadsheets and site visits for a recycling company.',
    cardBlurb:
      'A certification platform for a recycling company that ran its process on spreadsheets and site visits: 250+ questions across 16 categories, AI validation of answers and documents, an assistant that answers questions about each requirement, and role-based access.',
    shortLine: 'A certification platform that replaced spreadsheets and site visits.',
    diagram: {
      caption: 'TrueCert: how a certification gets filled in',
      nodes: [
        { label: 'Questionnaire', sub: '250+ questions · 16 categories' },
        { label: 'AI validation', sub: 'answers + documents', ai: true },
        { label: 'Credit calculation' },
        { label: 'Certification progress' },
      ],
      asides: ['+ AI assistant for each requirement', '+ admin and client sides', '+ documents read with OCR'],
    },
    role: 'Full-stack AI engineer',
    timeline: 'March to June 2025',
    stack: ['Next.js', 'React', 'TypeScript', 'Chakra UI', 'Firebase', 'OpenAI', 'Mistral OCR'],
    testimonial: 'Aaron Phillips',
    metaTitle: 'TrueCert certification platform case study | Zeeshan Hameed',
    metaDescription:
      'How I built TrueCert, a certification platform that replaced spreadsheets and site visits for a recycling company: 250+ questions across 16 categories, AI validation of answers and documents, an assistant that answers questions about each requirement, and role-based access.',
    problem: [
      'Green Earth, a recycling company, takes businesses through TRUE Zero Waste certification. The process ran on spreadsheets and site visits: staff sat with each client and filled in 250+ questions across 16 categories by hand, then checked the supporting documents themselves.',
      'It was slow, easy to get wrong, and it did not scale past the number of visits the team could make. They needed the client to do most of the work alone, with something checking the answers before a person had to.',
    ],
    built: [
      'TrueCert is a certification portal. A client starts with a short discovery phase, then works through the minimum program requirements and 16 credit categories, 250+ questions in all. Each answer and each uploaded document is checked by AI, credits are calculated as they go, and a dashboard shows progress toward a certification level.',
      'Green Earth staff have an admin side: they create projects, follow each client\'s progress and open a report per project. It is built with Next.js, React and TypeScript on Firebase for authentication, data and document storage, with OpenAI for validation and the assistant and Mistral OCR for reading documents.',
    ],
    hardParts: [
      {
        title: 'Answers checked before a person reads them',
        body: [
          'Every written answer is sent to the model together with its question. It comes back as valid or not, with a score and specific feedback on what is missing, so the client can fix it on the spot. Answers that are obviously too thin are turned back before any model call.',
        ],
      },
      {
        title: 'Documents checked against the requirement',
        body: [
          'An uploaded PDF is read with OCR, then checked for relevance to the exact question it was uploaded for. A document that does not support the answer is flagged with the reason. Admins can switch document checking off when a case needs a manual review.',
        ],
      },
      {
        title: 'An assistant that stays on the page',
        body: [
          'The assistant receives the requirement the client is looking at and is told to answer only from it. If the answer is not in that context, it says so instead of guessing. That matters in a certification, where a confident wrong answer costs credits.',
        ],
      },
      {
        title: 'Credits and levels worked out automatically',
        body: [
          'Each of the 16 categories has its own credit rules. The platform applies them as answers come in and maps the running total to a certification level, from Certified through Silver and Gold to Platinum, so a client always knows where they stand.',
        ],
      },
      {
        title: 'Two sides, one process',
        body: [
          'Clients see their own project and nothing else. Admins sign in by email link, manage projects and other admins, and see every client\'s answers and progress in one place.',
        ],
      },
    ],
    now: [
      'TrueCert replaced the spreadsheets and site visits the company used before. The client\'s review of the work is on this page.',
    ],
  },
  {
    slug: 'invoice-ai',
    name: 'Invoice AI',
    tag: 'Document AI',
    ogImage: '/og/work-invoice-ai.png',
    oneLiner: 'Document AI that reads invoice PDFs into structured data, with duplicate detection and a dashboard.',
    cardBlurb:
      'A document AI system that reads invoice PDFs with a vision model and returns structured data without per-vendor templates. Duplicates are caught when an invoice is saved, and a dashboard shows the data by vendor.',
    shortLine: 'Invoice PDFs read into structured data, with duplicate detection and a dashboard.',
    diagram: {
      caption: 'Invoice AI: no per-vendor templates',
      nodes: [
        { label: 'Invoice PDF' },
        { label: 'Page images' },
        { label: 'AI extraction', sub: 'vision model', ai: true },
        { label: 'Duplicate check' },
        { label: 'Dashboard' },
      ],
    },
    role: 'Full-stack AI engineer',
    timeline: '2025',
    stack: ['Python', 'FastAPI', 'Next.js', 'Firebase', 'OpenAI'],
    metaTitle: 'Invoice AI document extraction case study | Zeeshan Hameed',
    metaDescription:
      'How I built Invoice AI: a vision model reads each page of an invoice PDF into structured data without per-vendor templates, with duplicate detection on save and a vendor dashboard.',
    problem: [
      'Green Earth, a recycling company, receives invoices from many vendors, and every one is laid out differently. Reading them reliably usually means building a template for each vendor, or typing the numbers in by hand.',
      'This system had to read scanned and handwritten invoices without per-vendor templates, handle a stack of them at once, and keep the same invoice from being saved twice.',
    ],
    built: [
      'Invoice AI takes an invoice PDF, converts each page to an image, and has a vision model read it. The model returns the vendor, dates, line items, quantities, prices, subtotal, tax and total as structured data.',
      'I built it as a Python and FastAPI backend with a Next.js dashboard on Firebase. Invoices can be uploaded one at a time or in a batch, with progress shown as each small group finishes. Saved invoices go through a duplicate check, and the dashboard shows the data with vendor charts, filters by item, and standardised vendor names.',
    ],
    hardParts: [
      {
        title: 'No templates to maintain',
        body: [
          'Every page goes to one vision model with a structured output format, so a new vendor layout needs no new code or template.',
        ],
      },
      {
        title: 'One model call per invoice',
        body: [
          'The first version made a model call for every page. I changed it to send all the pages of an invoice in one call, with smaller page images, which cut both the time and the cost of each invoice.',
        ],
      },
      {
        title: 'A stack of invoices at once',
        body: [
          'Batches are processed in parallel, with a time limit on each step so one bad scan cannot hold up the rest. The dashboard sends them in small groups and shows the results as each group finishes.',
        ],
      },
      {
        title: 'More than totals',
        body: [
          'The model returns the whole document as structured data: invoice and PO numbers, dates and terms, vendor and customer details, delivery and shipping information, and every line item. Missing fields come back empty instead of guessed.',
        ],
      },
      {
        title: 'The same invoice twice',
        body: [
          'When an invoice is saved it is checked against the ones already stored, matching on invoice number first and then on filename, so duplicates are caught instead of silently doubling up.',
        ],
      },
    ],
    now: ['I built Invoice AI for Green Earth, the same client as TrueCert.'],
  },
];

export const workSlugs = caseStudies.map((c) => c.slug);
export const workPaths = workSlugs.map((s) => `/work/${s}`);

export function getCaseStudy(slug?: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}
