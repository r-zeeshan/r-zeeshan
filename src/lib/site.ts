// Central site config. Keep every link and label pointing here so they stay consistent.

// Job title, used in the header, hero, SEO and JSON-LD.
export const TITLE = 'AI Engineer';

// One-line positioning, shared by the hero, footer and meta descriptions.
export const POSITIONING = 'I build clinical AI and AI agents, and run them in production on web, desktop, mobile and cloud.';

// The booking path (Calendly): the header button, the hero and the closing block.
export const BOOKING_LINK = 'https://calendly.com/rzeeshan/discovery-call';
export const BOOKING_LABEL = 'Book a call';
// The contact block's button. The Calendly event is the 30-minute discovery call.
export const BOOKING_CALL_LABEL = 'Book a 30-minute call';

// Zeeshan's time zone, for the live local time in the contact block.
export const TIME_ZONE = 'Asia/Karachi';

// Studio site. Linked from the footer, and the closing card links to its /launch page.
export const AUXON_URL = 'https://auxonai.com';
// Auxon AI's profiles on other sites, for the Organization JSON-LD (same list as auxonai.com).
export const AUXON_PROFILES = [
  'https://www.upwork.com/agencies/auxonai/',
  'https://clutch.co/profile/auxon-ai',
  'https://www.designrush.com/agency/profile/auxon-ai',
  'https://www.goodfirms.co/company/auxon-ai',
];


// Resume lives in /public.
export const RESUME_HREF = '/zeeshan-hameed-resume.pdf';
export const RESUME_LABEL = 'Resume (PDF)';

// Social / proof links.
export const LINKS = {
  upwork: 'https://www.upwork.com/freelancers/~01e1f21ebe6cbf41ea',
  linkedin: 'https://linkedin.com/in/r-zeeshan',
  github: 'https://github.com/r-zeeshan',
  email: 'zeeshan@auxonai.com',
} as const;

export const CONTACT_HREF = `mailto:${LINKS.email}`;

// Upwork proof shown in the hero, linking to the profile. Source: personal-ai
// upwork/profiles/zeeshan.md, connector read 2026-12-24. Update the numbers only from the live profile.
export const UPWORK_PROOF = 'Top Rated Plus, 22 jobs, 17 reviews';

// Credibility line shown under the hero. Only claims that can be backed up.
export const CREDENTIALS = [
  'B.S. in Artificial Intelligence',
  'Founder of Auxon AI',
] as const;
