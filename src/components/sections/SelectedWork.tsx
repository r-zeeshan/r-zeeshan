import { useRef, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { getCaseStudy } from '@/lib/work';
import { ALSO_LINKS, FEATURED, RESCUE_LINE } from '@/lib/home';
import { ArrowRight } from '@/components/ui/Icons';
import { cn } from '@/lib/utils';

function featured(i: number) {
  const f = FEATURED[i];
  const cs = getCaseStudy(f.slug)!;
  const shot = cs.screenshots?.[0];
  const body = f.body ?? (f.useOneLiner ? cs.oneLiner : cs.cardBlurb);
  return { f, cs, shot, body };
}

// Desktop (1000px and up): a tab switcher, four products on the left, one large screenshot on the
// right. Below 1000px: swipeable cards. Each product appears once on the page.
export default function SelectedWork({ active, setActive }: { active: number; setActive: (i: number) => void }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cur = featured(active);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next: number | undefined;
    if (e.key in keys) next = (active + keys[e.key] + FEATURED.length) % FEATURED.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = FEATURED.length - 1;
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="work" aria-labelledby="work-heading" className="mx-auto w-full max-w-wrap scroll-mt-4 py-12 sm:px-6 min-[1000px]:pb-[72px] min-[1000px]:pt-[88px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4 px-6 sm:px-0 min-[1000px]:mb-9">
        <h2 id="work-heading" className="text-[30px] font-bold leading-[1.1] tracking-[-0.025em] min-[1000px]:text-[46px] min-[1000px]:leading-[1.08] min-[1000px]:tracking-[-0.028em]">
          The hard part of each build
        </h2>
        <Link to="/work" className="hidden min-h-[44px] items-center gap-1.5 font-semibold min-[1000px]:inline-flex">
          All work <ArrowRight />
        </Link>
      </div>

      {/* Switcher, 1000px and up */}
      <div className="hidden gap-10 min-[1000px]:grid min-[1000px]:grid-cols-[minmax(0,320px)_minmax(0,1fr)] min-[1241px]:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div role="tablist" aria-labelledby="work-heading" aria-orientation="vertical" onKeyDown={onKey} className="flex flex-col gap-2">
          {FEATURED.map((f, i) => {
            const on = i === active;
            return (
              <button
                key={f.slug}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`work-tab-${i}`}
                aria-controls="work-panel"
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className={cn(
                  'flex w-full cursor-pointer flex-col gap-1 rounded-[18px] px-5 py-[18px] text-left transition-[background-color,box-shadow] duration-200 ease-ui',
                  on ? 'bg-surface shadow-card' : 'bg-transparent hov:bg-sunk',
                )}
              >
                <span className="text-[14px] font-semibold text-ink-2">{getCaseStudy(f.slug)!.name}</span>
                <span className="text-[19px] font-bold leading-[1.25] tracking-[-0.01em]">{f.title}</span>
              </button>
            );
          })}
        </div>
        <div role="tabpanel" id="work-panel" aria-labelledby={`work-tab-${active}`} className="flex min-w-0 flex-col gap-5">
          <div className="rounded-card bg-surface p-3 shadow-card-lg">
            {cur.shot?.src && (
              <img
                key={cur.shot.src}
                src={cur.shot.src}
                alt={cur.shot.alt}
                width={cur.shot.width}
                height={cur.shot.height}
                className="block aspect-[16/10] w-full rounded-[14px] bg-sunk object-cover object-top"
              />
            )}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <p className="m-0 min-w-0 flex-[1_1_420px] text-ink-2">
              <b className="font-semibold text-ink">{cur.f.meta}.</b> {cur.body}
            </p>
            <Link to={`/work/${cur.cs.slug}`} className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap font-semibold">
              Read the case study <ArrowRight />
            </Link>
          </div>
        </div>
      </div>

      {/* Swipe cards, below 1000px */}
      <p className="m-0 mb-4 px-6 text-[15px] text-ink-2 sm:px-0 min-[1000px]:hidden">Swipe for more</p>
      <ul className="rail m-0 flex list-none gap-3 overflow-x-auto px-6 pb-5 pt-1 sm:-mx-6 min-[1000px]:hidden">
        {FEATURED.map((f, i) => {
          const { cs, shot } = featured(i);
          return (
            <li key={f.slug} className="flex w-[300px] flex-none">
              <Link to={`/work/${cs.slug}`} className="flex w-full flex-col overflow-hidden rounded-[22px] bg-surface text-ink no-underline shadow-card">
                {shot?.src && (
                  <img src={shot.src} alt={shot.alt} loading="lazy" className="block aspect-[16/10] w-full bg-sunk object-cover object-top" />
                )}
                <span className="flex flex-col gap-1.5 px-[18px] pb-5 pt-4">
                  <span className="text-[14px] font-semibold text-ink-2">{cs.name}</span>
                  <span className="text-[18px] font-bold leading-[1.25]">{f.title}</span>
                  <span className="text-[15px] leading-[1.45] text-ink-2">{f.phoneLine ?? cs.shortLine}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mx-6 mt-2 flex flex-col gap-3 border-t border-line pt-4 sm:mx-0 min-[1000px]:mt-12 min-[1000px]:flex-row min-[1000px]:flex-wrap min-[1000px]:items-center min-[1000px]:gap-x-10 min-[1000px]:gap-y-5 min-[1000px]:pt-6">
        <b className="text-[15px] min-[1000px]:text-[16px]">Also shipped</b>
        <Link
          to="/work/production-rescue"
          className="flex max-w-[560px] flex-[1_1_420px] flex-col gap-0.5 rounded-[18px] bg-surface px-4 py-3.5 text-ink no-underline shadow-card min-[1000px]:px-5 min-[1000px]:py-4"
        >
          <b className="text-[16px] min-[1000px]:text-[17px]">{getCaseStudy('production-rescue')!.name}</b>
          <span className="text-[14px] leading-[1.45] text-ink-2 min-[1000px]:text-[15px]">{RESCUE_LINE}</span>
        </Link>
        <span className="flex flex-wrap gap-x-6 gap-y-1 text-[15px] min-[1000px]:text-[16px]">
          {ALSO_LINKS.map((l) => (
            <Link key={l.slug} to={`/work/${l.slug}`} className="inline-flex min-h-[44px] items-center">
              {l.label}
            </Link>
          ))}
          <Link to="/work" className="inline-flex min-h-[44px] items-center font-semibold min-[1000px]:hidden">
            All work
          </Link>
        </span>
      </div>
    </section>
  );
}
