import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import YourRoom from '@/components/sections/YourRoom';
import { ROOMS } from '@/lib/story';
import { getCaseStudy } from '@/lib/work';
import { absUrl, breadcrumbGraph, DEFAULT_OG_ALT } from '@/lib/seo';

const collectionGraph = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': `${absUrl('/work')}#collection`,
  name: 'Work by Zeeshan Hameed',
  description:
    'Work built and shipped by Zeeshan Hameed, with a case study on the engineering behind each one.',
  url: absUrl('/work'),
};

export default function WorkIndex() {
  return (
    <>
      <Seo
        title="Work and case studies | Zeeshan Hameed, AI Engineer"
        description="Case studies on work I've built and shipped: two clinical AI platforms that write notes into EMRs with no API, AI agents a team used from Slack, a mobile app with a doctor portal, an AI SaaS, a certification platform, invoice document AI, and a production rescue."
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
      <div className="on-day pb-[clamp(42px,6vw,100px)] pt-[clamp(110px,14vh,150px)]">
        <div className="wrap">
          <h1 className="t1 max-w-[13em]">Eight rooms, eight real projects</h1>
          <p className="lead soft mt-6 max-w-[34em]">
            Each one started with somebody who needed something built. Find the one that sounds like you.
          </p>
        </div>
        <div className="mx-auto mt-[clamp(28px,3vw,48px)] w-full max-w-[1640px] px-[max(8px,calc(var(--gut)-22px))]">
          <svg viewBox="0 0 1000 118" preserveAspectRatio="none" aria-hidden="true" className="facade-roof">
            <path d="M735 78V14h52v88z" fill="var(--cut)" />
            <path d="M500 0 1000 118H0z" fill="var(--cut)" />
          </svg>
          <div className="facade mx-[clamp(8px,1.6vw,26px)]">
            <ul>
              {ROOMS.map((room, i) => (
                <li key={room.slug}>
                  <Link to={`/work/${room.slug}`} viewTransition className="unit">
                    <span className="unit-pic">
                      <img src={`/house/${room.slug}-before.webp`} alt="" width={1320} height={870} loading="lazy" />
                      <img src={`/house/${room.slug}-after.webp`} alt="" width={1320} height={870} loading={i < 3 ? undefined : 'lazy'} />
                    </span>
                    <span className="unit-text">
                      <span className="unit-need text-ink-2">{room.need}</span>
                      <span className="t3 unit-name">{getCaseStudy(room.slug)?.name}</span>
                      <span className="unit-result">{room.result}</span>
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                <Link to="#contact" className="unit on-night !bg-night-2">
                  <span className="unit-pic">
                    <img src="/house/empty-before.webp" alt="" width={1320} height={870} loading="lazy" />
                  </span>
                  <span className="unit-text">
                    <span className="t3 unit-name">Yours?</span>
                    <span className="soft">Tell me what you need and I’ll tell you how I would build it.</span>
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <YourRoom />
    </>
  );
}
