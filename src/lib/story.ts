// The home page story, in the words of someone who might need software built. Every fact restates
// work.ts, testimonials.ts, site.ts or the About page. Read docs/design/v5/STORY.md before editing.
import type { RoomId } from '@/house/world';

export interface Room {
  slug: RoomId;
  /** What a client in this position would say. The visitor picks the one that sounds like them. */
  need: string;
  /** How things stood before. */
  before: string;
  /** What changed. */
  result: string;
  /** What was built to change it. */
  after: string;
}

/** The eight rooms, strongest first (Zeeshan's proof order). Keep each text under about 210 characters. */
export const ROOMS: Room[] = [
  {
    slug: 'dr-aigent',
    need: 'We need AI inside the software we already use.',
    before:
      'Doctors saw the patient, then wrote the whole note themselves and typed it into the clinic’s records program. Most of those programs in Korea have no way for other software to connect.',
    result: 'The note goes into the chart at the press of a button.',
    after:
      'Dr. AIgent listens to the visit and writes the note. The doctor checks it, presses one button, and it is in their own program. If a different patient is open, it stops instead of writing.',
  },
  {
    slug: 'jema',
    need: 'We have the vision, but no engineering team.',
    before:
      'Doctors of Korean medicine wrote up every visit by hand and typed it into their records program. Medisoom knew what they needed, and had nobody to build it.',
    result: 'A real product, used by doctors in Korea.',
    after:
      'I led the build. It listens to the visit in Korean and writes the note. The doctor checks it, and one press puts it in their own program. Patients get their own report by message.',
  },
  {
    slug: 'slack-agents',
    need: 'We want AI agents, but not ones that run loose.',
    before:
      'Medisoom’s team worked across two time zones, so small fixes waited for whoever was asleep. An agent could help, if it could be trusted near the code.',
    result: 'Two agents the team used from Slack, with a person saying yes.',
    after:
      'One drafted product work, the other wrote code. Each task ran in its own sealed space, with no keys to the live system, and a person approved every code change before it went live.',
  },
  {
    slug: 'diettalk',
    need: 'Our customers and our staff need different apps.',
    before:
      'Patients on a doctor-supervised diet program track their meals on a phone. Their doctors need to see it at a desk.',
    result: 'A phone app and a doctor portal that shared one record.',
    after:
      'Patients photographed a meal and AI worked out what was on the plate. Lab reports filled in the doctor’s form. Published on the App Store and Google Play, 2025 to 2026.',
  },
  {
    slug: 'cuepilates',
    need: 'I have an idea, but no developer.',
    before:
      'The founder of CuePilates had a clear idea for an app that plans Pilates classes, no coding background, and no product yet.',
    result: 'Live, with paying subscribers, in under a month.',
    after:
      'I built the app, the accounts, the payments and the AI. It plans each class by the founder’s own safety rules, using only the equipment in the room.',
  },
  {
    slug: 'production-rescue',
    need: 'Our app keeps breaking.',
    before:
      'One founder had built their own app. Logins kept resetting, the bug list kept growing, and then the live database was deleted by accident.',
    result: 'Back online, and much harder to break.',
    after:
      'I fixed the logins, stayed on it with the hosting company until the data was restored, and brought the app back. The team’s own commands can no longer wipe it.',
  },
  {
    slug: 'truecert',
    need: 'My team does it all by hand.',
    before:
      'Green Earth takes businesses through zero waste certification. Staff sat with each client, filled in more than 250 questions, and checked every document themselves.',
    result: 'Clients fill it in themselves, and AI checks every answer.',
    after:
      'AI reads each written answer and each uploaded PDF and says what is missing, before anyone at Green Earth has to look. It replaced the spreadsheets and the site visits.',
  },
  {
    slug: 'invoice-ai',
    need: 'We retype what is on paper.',
    before: 'Green Earth gets invoices from many vendors. Every one is laid out differently, and some are written by hand.',
    result: 'Invoices read by AI, with duplicates caught.',
    after:
      'A scan goes in. The vendor, the dates, every line and the total come out. There is no template to set up for each vendor, and the same invoice is not saved twice.',
  },
];

export const roomFor = (slug: string) => ROOMS.find((r) => r.slug === slug);

/** What the software refuses to do. Each one is built into the project it links to. */
export const LIMITS: { wont: string; how: string; to: string; from: string }[] = [
  {
    wont: 'Write in the wrong chart',
    how: 'Before a note goes in, the software checks again which patient is open. If that has changed, it stops.',
    to: '/work/dr-aigent',
    from: 'Dr. AIgent',
  },
  {
    wont: 'Make things up',
    how: 'AI drafted weekly patient reports. If a number in one had never been logged, that part was written again.',
    to: '/work/diettalk',
    from: 'DietTalk',
  },
  {
    wont: 'Change your product by itself',
    how: 'My agents could propose a change to the code. A person had to approve it before it went live.',
    to: '/work/slack-agents',
    from: 'Slack agents',
  },
  {
    wont: 'Let one command wipe your data',
    how: 'After one database was deleted by accident, I made the team’s everyday commands refuse to touch the live one.',
    to: '/work/production-rescue',
    from: 'Production rescue',
  },
];

/** What happens after someone gets in touch. A real sequence, so it is numbered. */
export const STEPS = [
  { title: 'We talk for 30 minutes', body: 'Tell me what you need in your own words. I tell you what is hard, what is risky, and what I would not do.' },
  { title: 'We start small', body: 'We agree on a list of features you can test one by one. The first piece is small, so you see working software early.' },
  { title: 'I build the rest', body: 'The AI, everything behind it, and the web, desktop or phone app people use. You try each piece as it is finished.' },
  { title: 'It goes live, and I stay', body: 'Accounts, payments, security and hosting, ready for real customers. Then I fix what breaks and build what comes next.' },
];

/** Doubts, answered with things that happened. */
export const QUESTIONS = [
  {
    q: 'I am not technical. Will I keep up?',
    a: 'Yes. The founder of CuePilates had no coding background. I turned their ideas into features, one milestone at a time, and made the calls a founder should not have to make.',
    to: '/work/cuepilates',
    link: 'How CuePilates was built',
  },
  {
    q: 'Someone already built part of it. Can you take over?',
    a: 'Yes, and it does not always mean starting again. One publisher’s AI tool was damaging the artwork on every book cover. More than ten fixes had already been tried. Mine took under two days.',
    to: '/blog/fixing-a-vibe-coded-nextjs-app-without-rewriting-it',
    link: 'Fixing an app without rewriting it',
  },
  {
    q: 'Is my job too small?',
    a: 'No. A small fix is a good way to find out if we work well together. My longest client started with one small web tool.',
    to: '#contact',
    link: 'Tell me what you need',
  },
  {
    q: 'Is our data safe with you?',
    a: 'I have built for clinics, so this comes first: patient data encrypted, access limited by role, and an AI agent server that never held the keys to the live database.',
    to: '/work/slack-agents',
    link: 'How the agents were locked down',
  },
  {
    q: 'How long does it take?',
    a: 'It depends on what you need. CuePilates went from idea to paying subscribers in under a month. Dr. AIgent was more than a year of work. On the call I will tell you which one yours looks like.',
    to: '/work',
    link: 'All eight projects',
  },
  {
    q: 'Who will I actually be working with?',
    a: 'Me. You talk to the person who writes the code, and I answer for all of it.',
    to: '/about',
    link: 'More about me',
  },
];
