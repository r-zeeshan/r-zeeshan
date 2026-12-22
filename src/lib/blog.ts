// Blog content model. Posts are Zeeshan's own expertise-driven writing and are
// added here by hand. Never auto-generate posts.

import type { WorkDiagram } from './work';

/** A small table inside a note. Rows in `flagged` (0-based) are tinted. */
export interface BlogTable {
  caption: string;
  head: string[];
  rows: string[][];
  flagged?: number[];
}

/** A body block: a paragraph (plain string), a section heading, a bullet list, a diagram or a table. */
export type BlogBlock = string | { h2: string } | { ul: string[] } | { diagram: WorkDiagram } | { table: BlogTable };

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  /** ISO date first published, e.g. "2026-12-19". */
  date: string;
  /** ISO date of the last real edit. Defaults to date. */
  updated?: string;
  /** Estimated reading time in minutes. */
  readingMinutes: number;
  /** Case study slugs this post is about; the case study pages link back to it. */
  related?: string[];
  /** Search terms the post answers, for the BlogPosting JSON-LD. */
  keywords?: string[];
  /** Full-width diagram under the title. Only when the whole note is about one flow. */
  diagram?: WorkDiagram;
  /** The "work behind this note" card. */
  facts?: { client: string; role: string; stack: string };
  body: BlogBlock[];
}

export const posts: BlogPost[] = [
  {
    slug: 'fixing-a-vibe-coded-nextjs-app-without-rewriting-it',
    title: 'Fixing a vibe-coded Next.js app without rewriting it',
    description:
      'An AI-built app does not always need a rewrite. What I fixed in one built with Claude Code, Next.js and Prisma: a guard on the production database, screens showing old data, and an export that skipped rows.',
    date: '2026-12-22',
    readingMinutes: 2,
    related: ['production-rescue'],
    keywords: [
      'fix vibe-coded app',
      'AI-built app',
      'Claude Code',
      'Next.js',
      'Prisma',
      'app takeover without a rewrite',
    ],
    facts: {
      client: 'A company in appraisal tech',
      role: 'Took over the app and fixed it',
      stack: 'Next.js, Prisma, PostgreSQL',
    },
    body: [
      'An AI-built app doesn\'t always need a rewrite. The one I took over in 2026 needed a guard on its database, fixes for two screens showing old data, and tests for an export nobody had tested.',
      'It was a conference portal for a client in appraisal tech, built with Claude Code on Next.js, Prisma and PostgreSQL. Speakers, sponsors, a drag-and-drop schedule, Excel exports. It already had more than 150 test files, and the team still had a list of bugs.',
      { h2: 'The database had no guard' },
      'The command for changing the database ran against whatever database your settings pointed to. Point it at production by mistake and nothing stopped you.',
      'I put a check in front of it in my first commit. If the settings point at a hosted database, the commands that could wipe it refuse to run.',
      {
        diagram: {
          caption: 'What happens now when someone runs a database command',
          nodes: [
            { label: 'Someone runs the command' },
            { label: 'Hosted or local?', alert: true },
            { label: 'Local: it runs' },
          ],
          stop: { when: 'Hosted:', then: 'a command that could wipe the database refuses to run.' },
        },
      },
      'It only covers the project\'s own commands, so someone typing the raw one can still get around it. Keeping production passwords off developer laptops is safer. But this was one small file, and it covered what people ran every day.',
      { h2: 'Two bugs that looked like lost data' },
      'Admins changed the schedule and the public page still showed the old one. Speakers signed their forms and the admin screen still said unsigned. Both looked like the app wasn\'t saving.',
      'It was saving fine. The public page was cached for five minutes, and the forms screen didn\'t refresh on its own. Now a schedule change updates the public page right away, and the forms screen checks for new data every 15 seconds.',
      { h2: 'The export that skipped lunch' },
      'The schedule export was missing every break and lunch. There was no error. The file opened and all the speakers were there.',
      'It wrote one row per speaker, and lunch has no speaker. None of those 150 test files covered this export.',
      {
        table: {
          caption: 'An example day, before the fix',
          head: ['Schedule', 'Speaker', 'In the Excel file'],
          rows: [
            ['Opening talk', 'Speaker A', 'Yes'],
            ['Coffee break', 'None', 'Missing'],
            ['Second talk', 'Speaker B', 'Yes'],
            ['Lunch', 'None', 'Missing'],
            ['Third talk', 'Speaker C', 'Yes'],
          ],
          flagged: [1, 3],
        },
      },
      'I could have squeezed the breaks into the speaker sheet, but the team used that sheet as their speaker list. So the breaks got their own sheet, and I wrote 11 tests for the export.',
      { h2: 'Before you pay for a rewrite' },
      'Ask whoever is looking at your app:',
      {
        ul: [
          'What can wipe the production database today?',
          'Which screens does the team not trust, and why?',
          'Which exports, emails and payments have no tests?',
        ],
      },
      'I take on apps like this. If yours keeps breaking, tell me what it\'s doing.',
    ],
  },
  {
    slug: 'writing-ai-notes-into-an-emr-with-no-api',
    title: 'Writing AI notes into an EMR that has no API',
    description:
      'How a Windows desktop agent writes AI-generated SOAP notes into clinic EMRs that have no API: read the open patient with UI Automation, check it again right before writing, append instead of overwrite, and read the field back.',
    date: '2026-12-19',
    updated: '2026-12-22',
    readingMinutes: 5,
    related: ['dr-aigent', 'jema'],
    keywords: [
      'EMR integration without an API',
      'EMR write-back',
      'Windows UI Automation',
      'desktop agent',
      'clinical AI',
      'SOAP notes',
      'Electron',
      'C#/.NET',
    ],
    diagram: {
      caption: 'What happens before a note reaches the chart',
      nodes: [
        { label: 'Doctor approves the note' },
        { label: 'Read who is open in the EMR' },
        { label: 'Same patient?', alert: true },
        { label: 'Add it below the doctor\'s text' },
        { label: 'Read it back' },
      ],
      stop: { when: 'Not the same, or not clear:', then: 'the agent writes nothing and tells the doctor.' },
    },
    facts: {
      client: 'Medisoom, Korea',
      role: 'Lead engineer',
      stack: 'Electron, C#/.NET, Windows UI Automation',
    },
    body: [
      'Dr. AIgent and Jema AIgent are two clinical AI products I built for Medisoom in Korea as lead engineer: Dr. AIgent for medical doctors and Jema AIgent for Korean medicine clinics. The doctor records the visit, the transcript turns into a SOAP note, and the note goes into the clinic\'s EMR.',
      'The short version of how that last step works: a Windows desktop agent reads which patient is open in the EMR through Windows UI Automation, checks it again right before writing, appends the note instead of replacing what is there, and reads the field back to confirm the text landed. When the screen is unclear, it refuses.',
      'Writing into the EMR was the hard part. The EMRs our clinics use have no API, no import, and no database we were allowed to touch. They are Windows desktop programs, some built on old Windows controls. So we built a desktop agent that writes into them the way a person would, and made sure it never writes into the wrong patient\'s chart. This is how it works and the decisions behind it.',
      { h2: 'The shape of it' },
      'The doctor\'s app is a web app. On clinic PCs it runs inside a small Electron shell. The EMR work happens in a separate C#/.NET agent. It is its own process, supervised and restarted if it crashes, so a bad EMR window can never take down the doctor\'s app.',
      'The web page can only call a short allow-listed set of functions. Everything that touches the EMR goes through the main process, which checks every call before it reaches the agent.',
      { h2: 'Step 1: know which patient is open' },
      'Before anything is written, the agent reads who is open in the EMR: chart number, name, resident number, phone. It reads this from Windows UI Automation, the same accessibility layer screen readers use. That is free and instant, compared with sending a screenshot to a vision model.',
      'Two details mattered:',
      {
        ul: [
          'Find the banner by its content, not its position. EMR layouts differ between versions and clinics. The agent finds the patient details by what they look like, instead of trusting a hardcoded spot on the screen.',
          'Refuse when the screen is ambiguous. A check-in list or an always-on-top window can show a different person. If two windows disagree about who the patient is, the agent stops and says so.',
        ],
      },
      { h2: 'Step 2: read what the EMR only draws' },
      'Some EMRs don\'t expose everything to UI Automation. In one of them the chart number is drawn straight onto the screen as pixels.',
      'General OCR got those digits wrong often enough on test renders that we couldn\'t trust it for a patient identifier. So the agent reads that one spot with a reader built for that EMR\'s screen, not a general OCR model. If a digit is unclear, it refuses instead of guessing.',
      'Older EMRs that expose almost nothing are read on the clinic PC itself, so it works even when the window is partly covered and nothing leaves the PC.',
      { h2: 'Step 3: check again right before writing' },
      'Reading the patient once is not enough. The doctor approves the note, then maybe takes a call, opens another patient, comes back. Between the approval and the write, the screen can change.',
      'So the write path re-reads the patient banner immediately before writing and refuses unless the name and resident number the doctor approved are still on screen.',
      { h2: 'Step 4: append, never replace, and read it back' },
      'The agent only writes into a field it knows. It never guesses which box is the note box. No known target means no write.',
      'When it writes, it appends the new note below whatever the doctor already has in that field. It never overwrites. Then it reads the field back. If the text didn\'t land (some controls silently ignore input), the app tells the doctor the write is unverified instead of pretending it worked.',
      'Some EMRs have one note box. Others have separate S, O, A and P boxes. The agent fills them in one batch.',
      { h2: 'The awkward ones' },
      {
        ul: [
          'EMRs running as administrator. Windows won\'t let a normal program send input into an elevated one. The fix is a one-time install the doctor approves, limited to a short list of known EMR programs.',
          'Grid cells that only accept real typing. For those, the agent sends real keyboard input, and only while the EMR is still the window in front.',
          'Updates in the middle of a visit. The desktop app updates itself, but never during a recording or an EMR write.',
        ],
      },
      { h2: 'How I test it' },
      'Checking each function on its own isn\'t enough for software like this. Doctors keep several consultations open and move between them all day, so I test the whole journey: open three patients, switch between them, save each one, and confirm every note is with the right person.',
      'The failures to look for in clinical software are the quiet ones, where nothing crashes and the data is still wrong. The patient check right before the write is there for the same reason.',
      { h2: 'What I\'d tell someone building this' },
      {
        ul: [
          'Read the patient from the EMR itself, not from your own app\'s state.',
          'Check again at the last possible moment.',
          'Never overwrite what the doctor wrote.',
          'Verify every write, and say so when you can\'t.',
          'When the screen is unclear, refuse. A doctor can paste a note by hand. Nobody can undo a note in the wrong chart.',
        ],
      },
      'If you\'re building something that has to work inside desktop software with no API, in healthcare or anywhere else, I\'m glad to compare notes.',
    ],
  },
];

export const blogSlugs = posts.map((p) => p.slug);
export const blogPaths = blogSlugs.map((s) => `/blog/${s}`);

export function getPost(slug?: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

/** Posts about a case study, newest first. */
export function postsFor(caseStudySlug: string): BlogPost[] {
  return posts
    .filter((p) => p.related?.includes(caseStudySlug))
    .sort((a, b) => b.date.localeCompare(a.date));
}
