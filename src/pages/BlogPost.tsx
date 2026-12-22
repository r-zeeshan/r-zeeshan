import { useParams } from 'react-router-dom';
import { Button, Container } from '@/components/blueprint';
import Seo from '@/components/Seo';
import GetInTouch from '@/components/sections/GetInTouch';
import NotFound from '@/pages/NotFound';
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
    <figure className="m-0 my-8 overflow-hidden rounded-card bg-surface shadow-card">
      <figcaption className="px-3 pb-4 pt-5 text-[17px] font-semibold text-ink-2 sm:px-7 sm:pt-6">{table.caption}</figcaption>
      <table className="w-full border-collapse text-left text-[15px] leading-[1.35] sm:text-[17px]">
        <thead>
          <tr className="bg-sunk text-ink-2">
            {table.head.map((h) => (
              <th key={h} scope="col" className="px-3 py-2.5 text-[14px] font-semibold sm:px-7 sm:text-[15px]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => {
            const flagged = table.flagged?.includes(r);
            return (
              <tr key={row[0]} className={cn('border-t border-line', flagged && 'bg-accent-soft')}>
                {row.map((cell, c) => (
                  <td
                    key={c}
                    className={cn(
                      'whitespace-nowrap px-3 py-3 sm:px-7',
                      c === 0 && 'font-semibold',
                      flagged && c === row.length - 1 && 'font-semibold text-accent-text',
                    )}
                  >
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
      <h2 id={headingId(block.h2)} className="t-h3-lg">
        {block.h2}
      </h2>
    );
  if ('diagram' in block)
    return (
      <div className="my-8">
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
    { name: 'Notes', path: '/blog' },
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

      <article>
        <Container className="pb-16 pt-6 md:pt-10">
          <Button to="/blog" variant="link">
            ← All notes
          </Button>

          <h1 className="t-display mt-6 max-w-[1080px]">{post.title}</h1>
          <p className="mt-4 text-[15px] text-ink-2">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.updated && post.updated !== post.date && (
              <>
                , updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </>
            )}
            , {post.readingMinutes} min read
          </p>

          {post.diagram && (
            <div className="mt-10 lg:mt-12">
              <FlowDiagram diagram={post.diagram} id="note-diagram" />
            </div>
          )}

          <div className="mt-10 grid gap-12 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_368px] xl:gap-24">
            <div className="note-body">
              {post.body.map((block, i) => (
                <Block key={i} block={block} lead={i === 0} id={`note-diagram-${i}`} />
              ))}
            </div>

            <aside className="flex flex-col gap-6">
              {post.facts && (
                <section aria-labelledby="note-work" className="rounded-sunk bg-sunk px-6 py-6 sm:px-7">
                  <h2 id="note-work" className="m-0 text-[17px] font-bold">
                    The work behind this note
                  </h2>
                  <dl className="m-0 mt-4 space-y-3 text-[16px] leading-[1.45]">
                    <div>
                      <dt className="text-ink-2">Client</dt>
                      <dd className="m-0 font-medium">{post.facts.client}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-2">My role</dt>
                      <dd className="m-0 font-medium">{post.facts.role}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-2">Built with</dt>
                      <dd className="m-0 font-medium">{post.facts.stack}</dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex flex-col items-start">
                    {work.map((cs) => (
                      <Button key={cs.slug} to={`/work/${cs.slug}`} variant="link">
                        {cs.name} case study
                      </Button>
                    ))}
                  </div>
                </section>
              )}
              {headings.length > 2 && (
                <nav aria-labelledby="note-toc" className="note-toc hidden rounded-sunk bg-surface px-7 py-6 lg:sticky lg:top-6 lg:block">
                  <h2 id="note-toc" className="m-0 mb-2 text-[17px] font-bold">
                    On this page
                  </h2>
                  <ul className="m-0 list-none p-0">
                    {headings.map((h) => (
                      <li key={h}>
                        <a href={`#${headingId(h)}`} className="hov:underline hov:underline-offset-4">{h}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </aside>
          </div>
        </Container>
      </article>

      <GetInTouch />
    </>
  );
}
