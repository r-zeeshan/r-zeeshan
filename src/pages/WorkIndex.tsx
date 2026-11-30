import Seo from '@/components/Seo';
import { WorkCard } from '@/components/WorkCards';
import GetInTouch from '@/components/sections/GetInTouch';
import { caseStudies } from '@/lib/work';
import { absUrl, breadcrumbGraph, DEFAULT_OG_ALT } from '@/lib/seo';

const collectionGraph = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': `${absUrl('/work')}#collection`,
  name: 'Work by Zeeshan Hameed',
  description:
    'AI products built and shipped by Zeeshan Hameed, with a case study on the engineering behind each one.',
  url: absUrl('/work'),
};

export default function WorkIndex() {
  return (
    <>
      <Seo
        title="Work and case studies | Zeeshan Hameed, Full-Stack AI Engineer"
        description="Case studies on AI products I've built and shipped: two clinical AI platforms that write notes into EMRs with no API, an AI SaaS taken from idea to launch, a certification platform, a mobile app with a doctor portal, invoice document AI, and a production rescue."
        path="/work"
        ogImageAlt={DEFAULT_OG_ALT}
        jsonLd={[
          collectionGraph,
          breadcrumbGraph([
            { name: 'Home', path: '/' },
            { name: 'Work', path: '/work' },
          ]),
        ]}
      />

      <div className="mx-auto w-full max-w-wrap px-5 pb-8 pt-6 sm:px-6 sm:pt-8">
        <header className="max-w-3xl">
          <h1 className="t-title m-0">Products I&apos;ve built and shipped</h1>
          <p className="m-0 mt-5 text-[19px] leading-[1.5] text-ink-2 sm:text-[21px]">
            Each one has a case study: the problem, what I built, the parts that were hard, and
            where it is now.
          </p>
        </header>

        {/* Dr. AIgent and Jema AIgent lead, larger; the rest follow in work.ts order. */}
        <ul className="m-0 mt-12 grid list-none gap-6 p-0 md:grid-cols-2">
          {caseStudies.slice(0, 2).map((cs) => (
            <li key={cs.slug} className="flex">
              <WorkCard cs={cs} big />
            </li>
          ))}
        </ul>
        <ul className="m-0 mt-6 grid list-none gap-6 p-0 sm:grid-cols-2 min-[1001px]:grid-cols-3">
          {caseStudies.slice(2).map((cs) => (
            <li key={cs.slug} className="flex">
              <WorkCard cs={cs} />
            </li>
          ))}
        </ul>
      </div>

      <GetInTouch />
    </>
  );
}
