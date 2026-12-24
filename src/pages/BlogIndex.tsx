import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import Ask from '@/components/sections/Ask';
import { posts } from '@/lib/blog';
import { formatDate } from '@/lib/utils';
import { absUrl, DEFAULT_OG_ALT } from '@/lib/seo';

const blogGraph = {
  '@context': 'https://schema.org',
  '@type': 'Blog',
  '@id': `${absUrl('/blog')}#blog`,
  name: 'Notes by Zeeshan Hameed',
  description: 'Engineering notes on building AI products that ship and keep working, by Zeeshan Hameed.',
  url: absUrl('/blog'),
  author: { '@id': `${absUrl('/')}#person` },
  blogPost: posts.map((p) => ({
    '@type': 'BlogPosting',
    headline: p.title,
    url: absUrl(`/blog/${p.slug}`),
    datePublished: p.date,
  })),
};

export default function BlogIndex() {
  return (
    <>
      <Seo
        title="Notes | Zeeshan Hameed, AI Engineer"
        description="Engineering notes by Zeeshan Hameed on clinical AI and AI agents in production: EMR integration with no API, multi-model fallback, and the parts most demos skip."
        path="/blog"
        ogImageAlt={DEFAULT_OG_ALT}
        jsonLd={blogGraph}
      />

      <div className="wrap min-h-[60vh] pb-[clamp(72px,9vw,150px)] pt-[clamp(120px,17vh,190px)]">
        <h1 className="t1">Notes</h1>
        <p className="lead mt-6 max-w-[30em] text-ink-2">
          How I solved the hard parts of products I have built, written for people who build software.
        </p>
        <ul className="m-0 mt-[clamp(48px,6vw,100px)] flex list-none flex-col gap-[clamp(44px,5vw,84px)] p-0">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link
                to={`/blog/${p.slug}`}
                viewTransition
                className="note-row grid gap-x-[clamp(32px,5vw,96px)] gap-y-4 text-ink no-underline lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
              >
                <h2 className="t3">{p.title}</h2>
                <div>
                  <p className="m-0 text-ink-2">{p.description}</p>
                  <p className="small mb-0 mt-4 font-semibold">
                    <time dateTime={p.date}>{formatDate(p.date)}</time>, {p.readingMinutes} min read
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Ask />
    </>
  );
}
