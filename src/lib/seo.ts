// Central SEO config. One source of truth for URLs, defaults, and shared JSON-LD.
import { AUXON_PROFILES, AUXON_URL, LINKS } from '@/lib/site';

export const SITE_URL = 'https://r-zeeshan.dev';
export const SITE_NAME = 'Zeeshan Hameed';
export const DEFAULT_OG_IMAGE = '/og-image.png';
export const DEFAULT_OG_ALT =
  'Zeeshan Hameed, AI engineer. I build clinical AI and AI agents, and run them in production on web, desktop, mobile and cloud.';

export const SITE_DESCRIPTION =
  'AI engineer. I build clinical AI and AI agents, and run them in production on web, desktop, mobile and cloud.';

/** Absolute URL for a site-relative path. */
export function absUrl(path = '/'): string {
  if (path.startsWith('http')) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** The Person + Organization + WebSite graph. Reused on home and about. */
export function personGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: 'Zeeshan Hameed',
        url: SITE_URL,
        alternateName: 'r-zeeshan',
        jobTitle: 'AI Engineer',
        description: SITE_DESCRIPTION,
        image: absUrl('/profile-photo.jpg'),
        email: `mailto:${LINKS.email}`,
        homeLocation: {
          '@type': 'Place',
          address: { '@type': 'PostalAddress', addressCountry: 'PK' },
        },
        worksFor: { '@id': `${AUXON_URL}/#organization` },
        knowsAbout: [
          'Artificial Intelligence',
          'Clinical AI',
          'Healthcare AI',
          'Large Language Models',
          'AI Agents',
          'Retrieval-Augmented Generation',
          'Multi-Model LLM Fallback',
          'EMR Integration',
          'Clinical Documentation AI',
          'Windows UI Automation',
          'Python',
          'FastAPI',
          'React',
          'Next.js',
          'Flutter',
          'PostgreSQL',
          'Electron',
          'C#/.NET',
          'Desktop Applications',
          'Mobile App Development',
          'AWS',
        ],
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'National University of Modern Languages (NUML), Islamabad',
        },
        hasCredential: {
          '@type': 'EducationalOccupationalCredential',
          credentialCategory: 'degree',
          name: 'B.S. in Artificial Intelligence',
        },
        // Profiles of this same person. Auxon AI is his company, linked by worksFor, not sameAs.
        sameAs: [LINKS.linkedin, LINKS.github, LINKS.upwork],
      },
      {
        '@type': 'Organization',
        '@id': `${AUXON_URL}/#organization`,
        name: 'Auxon AI',
        url: AUXON_URL,
        founder: { '@id': `${SITE_URL}/#person` },
        description:
          'Auxon AI is the AI product studio founded by Zeeshan Hameed. It builds AI products, AI agents and clinical AI.',
        sameAs: AUXON_PROFILES,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { '@id': `${SITE_URL}/#person` },
      },
    ],
  };
}

/** A CreativeWork node for a case study. */
export function caseStudyGraph(opts: {
  path: string;
  name: string;
  description: string;
  image?: string;
  /** ISO date the page was last checked and updated. */
  dateModified?: string;
  keywords?: string[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${absUrl(opts.path)}#work`,
    name: opts.name,
    headline: opts.name,
    description: opts.description,
    url: absUrl(opts.path),
    image: absUrl(opts.image ?? DEFAULT_OG_IMAGE),
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    ...(opts.keywords ? { keywords: opts.keywords.join(', ') } : {}),
    author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Zeeshan Hameed' },
    creator: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Zeeshan Hameed' },
  };
}

/** A BreadcrumbList node. items: [{name, path}] in order. */
export function breadcrumbGraph(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absUrl(it.path),
    })),
  };
}
