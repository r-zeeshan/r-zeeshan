import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '@/components/Seo';
import Quote from '@/components/Quote';
import GetInTouch from '@/components/sections/GetInTouch';
import FlowDiagram from '@/components/ui/FlowDiagram';
import { ArrowLeft, ArrowRight, External } from '@/components/ui/Icons';
import NotFound from '@/pages/NotFound';
import { caseStudies, getCaseStudy, WORK_UPDATED } from '@/lib/work';
import { formatDate } from '@/lib/utils';
import { postsFor } from '@/lib/blog';
import type { HardPart } from '@/lib/work';
import { quotes } from '@/lib/testimonials';
import { caseStudyGraph, breadcrumbGraph } from '@/lib/seo';

const wrap = 'mx-auto w-full max-w-wrap px-5 sm:px-6';

/** Hard parts as cards, under their group heading when the study groups them. Two columns for
 *  groups of one, two or four cards, three otherwise, one column on phones. */
function HardParts({ parts }: { parts: HardPart[] }) {
  const grouped = parts.some((p) => p.group);
  const groups: { label?: string; items: HardPart[] }[] = [];
  parts.forEach((p) => {
    const last = groups[groups.length - 1];
    if (last && last.label === p.group) last.items.push(p);
    else groups.push({ label: p.group, items: [p] });
  });
  return (
    <div className="mt-6 flex flex-col gap-9">
      {groups.map((g, gi) => {
        const n = g.items.length;
        const three = !(n === 1 || n === 2 || n === 4);
        return (
          <div key={g.label ?? gi} className="flex flex-col gap-4">
            {g.label && <h3 className="text-[21px] font-bold tracking-[-0.01em]">{g.label}</h3>}
            <div className={`grid gap-5 md:grid-cols-2 ${three ? 'min-[1101px]:grid-cols-3' : ''}`}>
              {g.items.map((h) => {
                const Title = grouped ? 'h4' : 'h3';
                return (
                  <article key={h.title} className="flex flex-col gap-2.5 rounded-card bg-surface px-6 py-[22px] shadow-card">
                    <Title className="text-[18px] font-bold leading-[1.3] tracking-[-0.01em]">{h.title}</Title>
                    {h.body.map((p, j) => (
                      <p key={j} className="m-0 text-[16px] leading-[1.6] text-ink-2">
                        {p}
                      </p>
                    ))}
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Prose({ id, title, paras, children }: { id: string; title: string; paras: string[]; children?: ReactNode }) {
  return (
    <section aria-labelledby={id} className="min-w-0">
      <h2 id={id} className="h-sec">
        {title}
      </h2>
      <div className="mt-4 flex flex-col gap-3.5">
        {paras.map((p, i) => (
          <p key={i} className="m-0 leading-[1.65] text-ink-2">
            {p}
          </p>
        ))}
      </div>
      {children}
    </section>
  );
}

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-[14px] font-semibold text-ink-2">{label}</dt>
    <dd className="m-0 mt-1 font-medium">{children}</dd>
  </div>
);

export default function CaseStudy() {
  const { slug } = useParams();
  const cs = getCaseStudy(slug);
  if (!cs) return <NotFound />;

  const path = `/work/${cs.slug}`;
  const index = caseStudies.findIndex((c) => c.slug === cs.slug);
  const next = caseStudies[(index + 1) % caseStudies.length];
  const review = cs.testimonial ? quotes.find((q) => q.author === cs.testimonial) : undefined;
  const shots = (cs.screenshots ?? []).filter((s) => s.src);
  const notes = postsFor(cs.slug);

  return (
    <>
      <Seo
        title={cs.metaTitle}
        description={cs.metaDescription}
        path={path}
        ogType="article"
        ogImage={cs.ogImage}
        ogImageAlt={`${cs.name}, ${cs.tag} case study by Zeeshan Hameed`}
        jsonLd={[
          caseStudyGraph({ path, name: cs.name, description: cs.metaDescription, image: cs.ogImage, dateModified: WORK_UPDATED, keywords: cs.stack }),
          breadcrumbGraph([
            { name: 'Home', path: '/' },
            { name: 'Work', path: '/work' },
            { name: cs.name, path },
          ]),
        ]}
      />

      <article>
        <header className={`${wrap} pt-4 sm:pt-6`}>
          <Link to="/work" className="inline-flex min-h-[44px] items-center gap-2 font-semibold no-underline hov:underline">
            <ArrowLeft />
            All work
          </Link>
          <p className="m-0 mt-5 text-[15px] font-semibold text-ink-2">{cs.tag}</p>
          <h1 className="t-name m-0 mt-1">{cs.name}</h1>
          <p className="m-0 mt-5 max-w-[44rem] text-[19px] leading-[1.5] text-ink-2 sm:text-[22px]">{cs.oneLiner}</p>

          <div className="mt-9 rounded-card bg-surface px-6 py-6 shadow-card sm:px-7">
            <dl className="m-0 grid gap-x-10 gap-y-5 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
              <Fact label="Role">{cs.role}</Fact>
              {cs.timeline && <Fact label="Timeline">{cs.timeline}</Fact>}
              <Fact label="Updated">
                <time dateTime={WORK_UPDATED}>{formatDate(WORK_UPDATED)}</time>
              </Fact>
              {cs.live && cs.live.length > 0 && (
                <Fact label="Live">
                  <span className="flex flex-wrap gap-x-[18px]">
                    {cs.live.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1 font-semibold">
                        {l.label}
                        <External />
                      </a>
                    ))}
                  </span>
                </Fact>
              )}
            </dl>
            <div className="mt-5 border-t border-line pt-[18px]">
              <p className="m-0 mb-2.5 text-[14px] font-semibold text-ink-2">Stack</p>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {cs.stack.map((k) => (
                  <li key={k} className="rounded-full bg-sunk px-3 py-1 text-[14px] font-medium">
                    {k}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </header>

        <div className={`${wrap} pt-7`}>
          <FlowDiagram diagram={cs.diagram} id="diagram-caption" />
        </div>

        {shots.length > 0 && (
          <section aria-label={`${cs.name} screenshots`} className={`${wrap} pt-14`}>
            <p className="m-0 mb-4 text-[15px] font-semibold text-ink-2">In the product</p>
            <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
              {shots.map((s) => (
                <figure key={s.src} className="m-0 rounded-[22px] bg-surface p-3 shadow-card">
                  <img
                    src={s.src}
                    alt={s.alt}
                    width={s.width}
                    height={s.height}
                    loading="lazy"
                    className="block aspect-[16/10] w-full rounded-xl bg-sunk object-contain object-top"
                  />
                  <figcaption className="px-1.5 pb-1 pt-3 text-[15px] leading-[1.45] text-ink-2">{s.caption ?? s.alt}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <div className={`${wrap} grid gap-10 pt-[72px] md:grid-cols-2 md:gap-14`}>
          <Prose id="problem-heading" title="The problem" paras={cs.problem} />
          <Prose id="built-heading" title="What I built" paras={cs.built} />
        </div>

        {cs.hardParts && cs.hardParts.length > 0 && (
          <section aria-labelledby="hard-heading" className={`${wrap} pt-[72px]`}>
            <h2 id="hard-heading" className="h-sec">
              The hard parts
            </h2>
            <HardParts parts={cs.hardParts} />
          </section>
        )}

        {(cs.now || review) && (
          <div className={`${wrap} flex flex-wrap items-start gap-x-16 gap-y-10 pt-[72px]`}>
            {cs.now && (
              <div className="min-w-0 flex-[5_1_340px]">
                <Prose id="now-heading" title="Where it is now" paras={cs.now} />
              </div>
            )}
            {review && <Quote q={review} className="flex-[7_1_460px]" />}
          </div>
        )}

        {notes.length > 0 && (
          <section aria-labelledby="notes-heading" className={`${wrap} pt-[72px]`}>
            <h2 id="notes-heading" className="h-sec">
              Notes on this work
            </h2>
            <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
              {notes.map((n) => (
                <li key={n.slug}>
                  <Link to={`/blog/${n.slug}`} className="inline-flex min-h-[44px] items-center gap-2 text-[18px] font-semibold">
                    {n.title}
                    <ArrowRight />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav aria-label="More work" className={`${wrap} flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-16`}>
          <Link to="/work" className="inline-flex min-h-[44px] items-center gap-2 font-semibold no-underline hov:underline">
            <ArrowLeft />
            All work
          </Link>
          {next && next.slug !== cs.slug && (
            <Link
              to={`/work/${next.slug}`}
              className="group flex min-w-0 max-w-[460px] flex-[0_1_460px] items-center justify-between gap-4 rounded-[20px] bg-surface px-[22px] py-[18px] text-ink no-underline shadow-card"
            >
              <span className="flex min-w-0 flex-col">
                <span className="text-[14px] font-semibold text-ink-2">Next: {next.name}</span>
                <span className="text-[16px] font-semibold leading-[1.4] group-hov:underline">{next.shortLine}</span>
              </span>
              <ArrowRight className="flex-none" />
            </Link>
          )}
        </nav>
      </article>

      <GetInTouch />
    </>
  );
}
