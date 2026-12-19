// Blog content model. Posts are Zeeshan's own expertise-driven writing and are
// added here by hand. Never auto-generate posts.

/** A body block: a paragraph (plain string), a section heading or a bullet list. */
export type BlogBlock = string | { h2: string } | { ul: string[] };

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
  body: BlogBlock[];
}

export const posts: BlogPost[] = [
  {
    slug: 'writing-ai-notes-into-an-emr-with-no-api',
    title: 'Writing AI notes into an EMR that has no API',
    description:
      'How a Windows desktop agent writes AI-generated SOAP notes into clinic EMRs that have no API: read the open patient with UI Automation, check it again right before writing, append instead of overwrite, and read the field back.',
    date: '2026-12-19',
    readingMinutes: 6,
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
    body: [
      'Dr. AIgent and Jema AIgent are two clinical AI products I built for Medisoom in Korea as lead engineer: Dr. AIgent for medical doctors and Jema AIgent for Korean medicine clinics. The doctor records the visit, the transcript turns into a SOAP note, and the note goes into the clinic\'s EMR.',
      'The short version of how that last step works: a Windows desktop agent reads which patient is open in the EMR through Windows UI Automation, checks it again right before writing, appends the note instead of replacing what is there, and reads the field back to confirm the text landed. When the screen is unclear, it refuses.',
      'Writing into the EMR was the hard part. The EMRs our clinics use have no API, no import, and no database we were allowed to touch. They are Windows desktop programs, some built on old Windows controls. So we built a desktop agent that writes into them the way a person would, and made sure it never writes into the wrong patient\'s chart. This is how it works and what broke along the way.',
      { h2: 'The shape of it' },
      'The doctor\'s app is a web app. On clinic PCs it runs inside a small Electron shell. The shell talks to a separate C#/.NET agent over a simple line-based JSON channel on stdio. The agent is its own process, supervised and restarted if it crashes, so a bad EMR window can never take down the doctor\'s app.',
      'The web page can only call a short allow-listed set of functions. Everything that touches the EMR goes through the main process, which checks every call before it reaches the agent.',
      { h2: 'Step 1: know which patient is open' },
      'Before anything is written, the agent reads who is open in the EMR: chart number, name, resident number, phone. It reads this from Windows UI Automation, the same accessibility layer screen readers use. That is free and instant, compared with sending a screenshot to a vision model.',
      'Two details mattered:',
      {
        ul: [
          'Find the banner by its content, not its position. EMR layouts differ between versions and clinics. The agent looks for the text that has the shape of a Korean resident number and works outward from there, instead of trusting a hardcoded spot on the screen.',
          'Refuse when the screen is ambiguous. A check-in list or an always-on-top window can show a different person. If two windows disagree about who the patient is, the agent stops and says so.',
        ],
      },
      { h2: 'Step 2: read what the EMR only draws' },
      'Some EMRs don\'t expose everything to UI Automation. In one of them the chart number is drawn straight onto the screen as pixels.',
      'General OCR got those digits wrong often enough on test renders that we couldn\'t trust it for a patient identifier. So the agent crops that exact rectangle and matches it against the EMR\'s own digit shapes, the same font every time. If a digit is unclear, it refuses instead of guessing.',
      'For an older EMR built on a VB6 control, the agent renders the window into a bitmap in memory and reads it with on-device OCR, so it works even when the window is covered and nothing leaves the PC. It uses the English OCR engine for digits, so a "2" is never read as a Korean character.',
      { h2: 'Step 3: check again right before writing' },
      'Reading the patient once is not enough. The doctor approves the note, then maybe takes a call, opens another patient, comes back. Between the approval and the write, the screen can change.',
      'So the write path re-reads the patient banner immediately before writing and refuses unless the name and resident number the doctor approved are still on screen. Resident numbers are compared by their digits, so masking or an OCR difference doesn\'t block the right patient, but a different person always blocks.',
      { h2: 'Step 4: append, never replace, and read it back' },
      'The agent only writes into a field it knows. An earlier version tried to find the note box by guessing and once wrote into the wrong one. After that, no known target meant no write.',
      'When it writes, it appends the new note below whatever the doctor already has in that field. It never overwrites. Then it reads the field back. If the text didn\'t land (some controls silently ignore input), the app tells the doctor the write is unverified instead of pretending it worked.',
      'Some EMRs have one note box. Others have separate S, O, A and P boxes. The agent fills them in one batch.',
      { h2: 'The awkward ones' },
      {
        ul: [
          'EMRs running as administrator. Windows won\'t let a normal program send input into an elevated one. The fix is a one-time install the doctor approves: a copy of the agent registered to run elevated, which the normal agent talks to over a per-user named pipe, with a version check and an allow-list of EMR program names.',
          'Grid cells that only accept real typing. For those, the agent sends real keyboard input, and only while the EMR is still the window in front.',
          'Updates in the middle of a visit. The desktop app updates itself, but never during a recording or an EMR write.',
        ],
      },
      { h2: 'The bug I remember most' },
      'It wasn\'t in the EMR agent. Doctors kept several consultations open in browser tabs. Under certain conditions the tab ids got cleared, and the newest patient\'s data overwrote the others.',
      'Nothing crashed. The data was simply wrong. I traced it, fixed how the ids were held, and since then I test whole user journeys, like "open three patients, switch between them, save each one", not just individual functions. It\'s the same reason the EMR write has a guard right before it: the dangerous bugs in clinical software are the quiet ones, where the right note lands on the wrong person.',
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
