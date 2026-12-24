import { useRef, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '@/components/Seo';
import Quote from '@/components/Quote';
import Ask from '@/components/sections/Ask';
import FlowDiagram from '@/components/ui/FlowDiagram';
import { useSwipe } from '@/components/ui/useSwipe';
import NotFound from '@/pages/NotFound';
import { caseStudies, getCaseStudy, WORK_UPDATED } from '@/lib/work';
import { cn } from '@/lib/utils';
import { postsFor } from '@/lib/blog';
import { roomFor } from '@/lib/story';
import type { CaseStudy as Study, HardPart } from '@/lib/work';
import { quotes } from '@/lib/testimonials';
import { caseStudyGraph, breadcrumbGraph } from '@/lib/seo';

/** A heading that stays beside its text on wide screens. */
function Part({ id, title, children, className }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <section aria-labelledby={id} className={cn('wrap grid gap-x-[clamp(32px,5vw,96px)] gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]', className)}>
      <div>
        <h2 id={id} className="t3 lg:sticky lg:top-24">
          {title}
        </h2>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const Paras = ({ paras }: { paras: string[] }) => (
  <div className="mt-5 flex max-w-[42rem] flex-col gap-4 leading-[1.55] text-ink-2">
    {paras.map((p) => (
      <p key={p} className="m-0">
        {p}
      </p>
    ))}
  </div>
);

/** How many hard parts a phone shows before "Show all". */
const FIRST = 4;

/** Hard parts as a list to open one at a time, under their group heading when the study groups them. */
function HardParts({ parts }: { parts: HardPart[] }) {
  const groups: { label?: string; items: HardPart[] }[] = [];
  parts.forEach((p) => {
    const last = groups[groups.length - 1];
    if (last && last.label === p.group) last.items.push(p);
    else groups.push({ label: p.group, items: [p] });
  });
  const [all, setAll] = useState(parts.length <= FIRST + 1);
  const box = useRef<HTMLDivElement>(null);
  const extra = (h: HardPart) => (parts.indexOf(h) >= FIRST ? '' : undefined);
  return (
    <div ref={box} className="hard flex flex-col gap-8 md:gap-10" data-short={all ? undefined : ''}>
      {groups.map((g, i) => (
        <div key={g.label ?? i} data-extra={extra(g.items[0])}>
          {g.label && <h3 className="t4 mb-4">{g.label}</h3>}
          <div className="asks">
            {g.items.map((h) => (
              <details key={h.title} name="hard-parts" data-extra={extra(h)}>
                <summary className="text-[clamp(18px,1.4vw,21px)] font-semibold leading-[1.3]">{h.title}</summary>
                <div className="flex max-w-[42em] flex-col gap-3 pb-5 text-ink-2">
                  {h.body.map((p) => (
                    <p key={p} className="m-0">
                      {p}
                    </p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      ))}
      {!all && (
        <button
          type="button"
          className="btn btn-line btn-sm hard-more"
          onClick={(e) => {
            setAll(true);
            if (e.detail > 0) return; // a tap or a mouse click
            // the button goes away, so the keyboard moves on to the first one it revealed
            requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('details[data-extra] summary')?.focus({ preventScroll: true }));
          }}
        >
          Show all {parts.length}
        </button>
      )}
    </div>
  );
}

/** Real captures on the product's own colour. Tall phone captures sit beside the wide ones. */
function Screens({ cs }: { cs: Study }) {
  const row = useSwipe<HTMLDivElement>();
  const shots = (cs.screenshots ?? []).filter((s) => s.src);
  if (!shots.length) return null;
  const tall = shots.filter((s) => (s.height ?? 0) > (s.width ?? 0));
  const wide = shots.filter((s) => !tall.includes(s));
  const fig = (s: (typeof shots)[number], first: boolean) => (
    <figure key={s.src} className="m-0">
      <img src={s.src} alt={s.alt} width={s.width} height={s.height} loading={first ? undefined : 'lazy'} className="block h-auto w-full rounded-[6px]" />
      <figcaption className="small mt-3 text-white">{s.caption ?? s.alt}</figcaption>
    </figure>
  );
  return (
    <section aria-label={`${cs.name} screenshots`} className="on-night !bg-night-2">
      <div ref={row} className={cn('swipe wrap items-start gap-[clamp(20px,4vw,72px)] py-[clamp(36px,5vw,84px)] md:grid', tall.length > 0 && 'md:grid-cols-[minmax(0,1fr)_minmax(0,26%)]', !tall.length && wide.length > 1 && 'lg:grid-cols-2')}>
        {tall.length > 0 ? <div className="flex flex-col gap-[clamp(28px,4vw,64px)]">{wide.map((s, i) => fig(s, i === 0))}</div> : wide.map((s, i) => fig(s, i === 0))}
        {tall.map((s) => (
          <div key={s.src} className="max-w-[236px] md:max-w-none">
            {fig(s, false)}
          </div>
        ))}
      </div>
    </section>
  );
}

/** The project's room, with a light switch between how it was and how it is. */
function RoomPicture({ cs }: { cs: Study }) {
  const [on, setOn] = useState(true);
  const room = roomFor(cs.slug);
  if (!room) return null;
  return (
    <div>
      <div className="room-pic" data-off={on ? undefined : ''}>
        <img src={`/house/${cs.slug}-before.webp`} alt="" width={1320} height={870} />
        <img src={`/house/${cs.slug}-after.webp`} alt="" width={1320} height={870} />
      </div>
      <div className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-[auto_minmax(0,1fr)]">
        <button type="button" role="switch" aria-checked={on} aria-label="Room after the work" className="switch self-start" onClick={() => setOn(!on)}>
          <i aria-hidden="true" />
          {on ? 'After' : 'Before'}
        </button>
        <p className="m-0 min-h-[4.6em] text-ink-2 sm:pt-3" aria-live="polite">
          {on ? room.result : room.before}
        </p>
      </div>
    </div>
  );
}

function Study({ cs }: { cs: Study }) {
  const path = `/work/${cs.slug}`;
  const next = caseStudies[(caseStudies.indexOf(cs) + 1) % caseStudies.length];
  const review = cs.testimonial ? quotes.find((q) => q.author === cs.testimonial) : undefined;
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
        <header className="on-day">
          <div className="wrap grid items-center gap-x-[clamp(32px,4.5vw,88px)] gap-y-10 pb-[clamp(40px,5vw,80px)] pt-[clamp(108px,14vh,150px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div>
              <Link to="/work" viewTransition className="link">
                All work
              </Link>
              <h1 className="t1 mt-3">{cs.name}</h1>
              <p className="lead soft mt-5">{cs.oneLiner}</p>
              {cs.live && (
                <p className="mb-0 mt-4 flex flex-wrap gap-x-6">
                  {cs.live.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link">
                      {l.label}
                    </a>
                  ))}
                </p>
              )}
            </div>
            <RoomPicture cs={cs} />
          </div>
        </header>

        <div className="bg-white">
          <dl className="wrap m-0 grid gap-x-[clamp(28px,4vw,72px)] grid-cols-2 gap-y-5 py-[clamp(24px,3vw,48px)] lg:grid-cols-[1.2fr_1fr_2.2fr]">
            {[
              ['My role', cs.role],
              ...(cs.timeline ? [['When', cs.timeline]] : []),
              ['Built with', cs.stack.join(', ')],
            ].map(([k, v]) => (
              <div key={k} className={cn('last:max-lg:col-span-2', k === 'Built with' && cs.madeOf && 'max-sm:hidden')}>
                <dt className="small text-ink-2">{k}</dt>
                <dd className="m-0 mt-1 font-semibold leading-[1.35]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="wrap grid gap-x-[clamp(32px,5vw,96px)] gap-y-12 pt-[clamp(42px,6vw,100px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <section aria-labelledby="problem-heading">
            <h2 id="problem-heading" className="t3">
              The problem
            </h2>
            <Paras paras={cs.problem} />
          </section>
          <section aria-labelledby="built-heading">
            <h2 id="built-heading" className="t3">
              What I built
            </h2>
            <Paras paras={[...cs.built, ...(cs.now ?? [])]} />
          </section>
        </div>

        <div className="wrap py-[clamp(42px,6vw,100px)]">
          <FlowDiagram diagram={cs.diagram} id="diagram-caption" />
        </div>

        <Screens cs={cs} />

        <div className="flex flex-col gap-[clamp(36px,5vw,88px)] py-[clamp(42px,6vw,100px)]">
          {cs.hardParts && cs.hardParts.length > 0 && (
            <Part id="hard-heading" title="The hard parts">
              <HardParts parts={cs.madeOf ? [...cs.hardParts, { title: 'What it is made of', group: cs.hardParts[cs.hardParts.length - 1].group && 'For technical readers', body: [cs.madeOf] }] : cs.hardParts} />
            </Part>
          )}
          {review && (
            <Part id="review-heading" title="What the client says">
              <Quote q={review} />
            </Part>
          )}
          {notes.length > 0 && (
            <Part id="notes-heading" title="Notes on this work">
              <ul className="m-0 list-none p-0">
                {notes.map((n) => (
                  <li key={n.slug}>
                    <Link to={`/blog/${n.slug}`} viewTransition className="link text-[clamp(18px,1.4vw,22px)]">
                      {n.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </Part>
          )}
        </div>

        <nav aria-label="Next project" className="on-day">
          <Link to={`/work/${next.slug}`} viewTransition className="group wrap grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-center gap-x-[clamp(18px,4.5vw,88px)] py-[clamp(40px,4vw,68px)] text-inherit no-underline md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
            <span className="block">
              <span className="soft block">Next project</span>
              <span className="t2 mt-2 block group-hov:underline group-hov:decoration-cut group-hov:decoration-4 group-hov:underline-offset-8">{next.name}</span>
              <span className="lead soft mt-4 hidden max-w-[24em] md:block">{next.shortLine}</span>
            </span>
            <span className="room-pic block">
              <img src={`/house/${next.slug}-after.webp`} alt="" width={1320} height={870} loading="lazy" />
            </span>
          </Link>
        </nav>
      </article>

      <Ask />
    </>
  );
}

export default function CaseStudy() {
  const { slug } = useParams();
  const cs = getCaseStudy(slug);
  // Keyed, so the next project opens with its light on.
  return cs ? <Study key={cs.slug} cs={cs} /> : <NotFound />;
}
