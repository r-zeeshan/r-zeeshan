import { useParams } from 'react-router-dom';
import { Button, Container } from '@/components/blueprint';
import Seo from '@/components/Seo';
import GetInTouch from '@/components/sections/GetInTouch';
import NotFound from '@/pages/NotFound';
import { getPost, type BlogBlock } from '@/lib/blog';
import { formatDate } from '@/lib/utils';
import { absUrl, breadcrumbGraph, SITE_URL } from '@/lib/seo';

function Block({ block }: { block: BlogBlock }) {
  if (typeof block === 'string') return <p className="prose-body">{block}</p>;
  if ('h2' in block) return <h2 className="t-h3 mt-10 mb-3 max-w-[44rem]">{block.h2}</h2>;
  return (
    <ul className="prose-body my-4 list-disc space-y-2 pl-6">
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

          <h1 className="t-display mt-6 max-w-3xl">{post.title}</h1>
          <p className="mt-4 text-[15px] text-ink-2">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.updated && post.updated !== post.date && (
              <>
                , updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>
              </>
            )}
            , {post.readingMinutes} min read
          </p>

          <div className="mt-10">
            {post.body.map((block, i) => (
              <Block key={i} block={block} />
            ))}
          </div>
        </Container>
      </article>

      <GetInTouch />
    </>
  );
}
