// Home page copy that is written for the home page itself (the case-study text lives in work.ts).
// Every line restates what that project's case study says. Order: the EMR work leads.

export interface FeaturedProject {
  slug: string;
  /** One line under the name in the hero "Shipped" card. */
  heroLine: string;
  /** The hard-part headline on the work switcher tab and the phone card. */
  title: string;
  /** Category and timeline shown before the body in the switcher. */
  meta: string;
  /** Switcher body. Leave out to use the case study's cardBlurb; `useOneLiner` uses its oneLiner. */
  body?: string;
  useOneLiner?: boolean;
  /** One short line on the phone card. Leave out to use the case study's shortLine. */
  phoneLine?: string;
}

export const FEATURED: FeaturedProject[] = [
  {
    slug: 'dr-aigent',
    heroLine: 'Writes SOAP notes into an EMR with no API',
    title: 'SOAP notes written straight into an EMR with no API',
    meta: 'Clinical AI · June 2025 to November 2026',
    body: "Transcribes the consultation live, builds a two-step SOAP note with a backup model, and a Windows desktop agent writes it into the clinic's EMR. No EMR API and no database access.",
    phoneLine: "A Windows desktop agent writes the note into the clinic's EMR.",
  },
  {
    slug: 'jema',
    heroLine: 'Clinical AI platform for Korean medicine',
    title: 'Clinical reports written into four Korean medicine EMRs',
    meta: 'Clinical AI · June 2025 to November 2026',
    phoneLine: 'AI clinical reports, patient records, scheduling and herbal-formulation tracking.',
  },
  {
    slug: 'slack-agents',
    heroLine: 'Two AI agents a team used from Slack',
    title: 'AI agents a team could use, with the limits in code',
    meta: 'AI agents · Built for Medisoom',
    phoneLine: 'A product-owner agent and a senior developer agent, run from Slack.',
  },
  {
    slug: 'diettalk',
    heroLine: 'Patient app and doctor portal',
    title: 'A patient app and a doctor portal, built together',
    meta: 'Mobile and web · 2025 to 2026',
    useOneLiner: true,
  },
];

/** The other projects, shown under "Also shipped" as four equal cards. `line` overrides the
 *  case study's shortLine. */
export const ALSO: { slug: string; line?: string }[] = [
  { slug: 'cuepilates' },
  { slug: 'production-rescue', line: 'Stabilized two live apps for one client, and brought one back online after its production database was deleted.' },
  { slug: 'truecert' },
  { slug: 'invoice-ai' },
];

/** The four stages in the navy band. */
export const STAGES = [
  { title: 'Idea', body: 'Scoped into testable features' },
  { title: 'Build', body: 'AI, backend, web and mobile' },
  { title: 'Launch', body: 'Auth, payments, deployment', note: 'Most handovers end here' },
  { title: 'Run', body: 'Fixes and the next features', note: 'I stay here', here: true },
];

/** Stack chips beside the review. */
export const HOME_STACK = ['React', 'Next.js', 'Python', 'FastAPI', 'Flutter', 'Electron', 'C#/.NET', 'Windows UI Automation', 'PostgreSQL', 'Supabase', 'OpenAI', 'Claude', 'Gemini', 'AWS'];
