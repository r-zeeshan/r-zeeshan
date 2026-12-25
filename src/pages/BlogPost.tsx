import { Link, useParams } from 'react-router-dom';
import Seo from '@/components/Seo';
import Ask from '@/components/sections/Ask';
import NotFound from '@/pages/NotFound';
import NoteRoom from '@/components/ui/NoteRoom';
import FlowDiagram from '@/components/ui/FlowDiagram';
import { getPost, type BlogBlock, type BlogTable } from '@/lib/blog';
import { getCaseStudy } from '@/lib/work';
import { cn, formatDate } from '@/lib/utils';
import { absUrl, breadcrumbGraph, SITE_URL } from '@/lib/seo';

const headingId = (h: string) =>
  h
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function NoteTable({ table }: { table: BlogTable }) {
  return (
    <figure className="m-0 my-9 bg-white px-4 pb-3 pt-6 text-ink sm:px-8 sm:pb-5 sm:pt-8">
      <figcaption className="t4 mb-5 px-2">{table.caption}</figcaption>
      <table className="w-full border-collapse text-left text-[15px] leading-[1.35] sm:text-[18px]">
        <thead>
          <tr>
            {table.head.map((h) => (
              <th key={h} scope="col" className="px-2 py-2 font-normal text-ink-2">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => {
            const flagged = table.flagged?.includes(r);
            return (
              <tr key={row[0]} className="border-t-2 border-day">
                {row.map((cell, c) => (
                  <td key={c} className={cn('px-2 py-3', c === 0 && 'font-semibold', flagged && c === row.length - 1 && 'font-bold text-brick')}>
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </figure>
  );
}

function Block({ block, lead, id }: { block: BlogBlock; lead: boolean; id: string }) {
  if (typeof block === 'string') return <p className={lead ? 'note-lead' : undefined}>{block}</p>;
  if ('h2' in block)
    return (
      <h2 id={headingId(block.h2)} className="t3 !text-[clamp(24px,2.1vw,34px)]">
        {block.h2}
      </h2>
    );
  if ('diagram' in block)
    return (
      <div className="!my-12 text-ink">
        <FlowDiagram diagram={block.diagram} id={id} />
      </div>
    );
  if ('table' in block) return <NoteTable table={block.table} />;
  return (
    <ul>
      {block.ul.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = getPost(slug);
  if (!post) return <NotFound />;

  const path = `/blog/${post.slug}`;
  const ogImage = `/og/blog-${post.slug}.png`;
  const articleGraph = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${absUrl(path)}#post`,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    url: absUrl(path),
    image: absUrl(ogImage),
    inLanguage: 'en',
    ...(post.keywords ? { keywords: post.keywords.join(', ') } : {}),
    author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: 'Zeeshan Hameed', url: SITE_URL },
    publisher: { '@id': `${SITE_URL}/#person` },
    isPartOf: { '@id': `${absUrl('/blog')}#blog` },
    ...(post.related ? { about: post.related.map((slug) => ({ '@id': `${absUrl(`/work/${slug}`)}#work` })) } : {}),
    mainEntityOfPage: absUrl(path),
  };
  const headings = post.body.flatMap((b) => (typeof b !== 'string' && 'h2' in b ? [b.h2] : []));
  const work = (post.related ?? []).flatMap((slug) => getCaseStudy(slug) ?? []);
  const crumbs = breadcrumbGraph([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path },
  ]);

  return (
    <>
      <Seo
        title={`${post.title} | Zeeshan Hameed`}
        description={post.description}
        path={path}
        ogType="article"
        ogImage={ogImage}
        ogImageAlt={`${post.title}, a note by Zeeshan Hameed`}
        jsonLd={[articleGraph, crumbs]}
      />

      <article className="wrap pb-[clamp(72px,9vw,150px)] pt-[clamp(110px,15vh,160px)]">
        <header className="grid items-center gap-x-[clamp(32px,4.5vw,84px)] gap-y-10 lg:grid-cols-2">
          <div>
            <Link to="/blog" viewTransition className="link">
              All posts
            </Link>
            <h1 className="t2 mt-5 max-w-[17em]">{post.title}</h1>
            <p className="mb-0 mt-6 text-ink-2">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              {post.updated && post.updated !== post.date && (
                <>
                  , updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
                </>
              )}
              , {post.readingMinutes} min read
            </p>
          </div>
          {post.related?.[0] && <NoteRoom room={post.related[0]} eager />}
        </header>

        {post.diagram && (
          <div className="mt-14 bg-white p-[clamp(22px,3.4vw,56px)]">
            <FlowDiagram diagram={post.diagram} id="note-diagram" ground="var(--white)" />
          </div>
        )}

        <div className="mt-14 grid gap-x-[clamp(40px,7vw,130px)] gap-y-14 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="note-body">
            {post.body.map((block, i) => (
              <Block key={i} block={block} lead={i === 0} id={`note-diagram-${i}`} />
            ))}
          </div>

          <aside className="flex flex-col gap-10">
            {post.facts && (
              <section aria-labelledby="note-work">
                <h2 id="note-work" className="t4">
                  The work behind this note
                </h2>
                <dl className="m-0 mt-5 flex flex-col gap-4 leading-[1.4]">
                  {[
                    ['Client', post.facts.client],
                    ['My role', post.facts.role],
                    ['Built with', post.facts.stack],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="small text-ink-2">{k}</dt>
                      <dd className="m-0 font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-4 flex flex-col items-start">
                  {work.map((cs) => (
                    <Link key={cs.slug} to={`/work/${cs.slug}`} viewTransition className="link">
                      {cs.name} case study
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {headings.length > 2 && (
              <nav aria-labelledby="note-toc" className="hidden lg:sticky lg:top-24 lg:block">
                <h2 id="note-toc" className="t4">
                  On this page
                </h2>
                <ul className="m-0 mt-3 list-none p-0">
                  {headings.map((h) => (
                    <li key={h}>
                      <Link to={`#${headingId(h)}`} className="block py-2.5 leading-[1.35] text-ink-2 no-underline hov:text-ink hov:underline">
                        {h}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>
        </div>
      </article>

      <Ask />
    </>
  );
}
