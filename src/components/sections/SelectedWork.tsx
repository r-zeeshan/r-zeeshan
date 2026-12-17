import { useRef, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { getCaseStudy } from '@/lib/work';
import { ALSO, FEATURED } from '@/lib/home';
import { ArrowRight } from '@/components/ui/Icons';
import { MiniDiagram } from '@/components/ui/FlowDiagram';
import { cn } from '@/lib/utils';

function featured(i: number) {
  const f = FEATURED[i];
  const cs = getCaseStudy(f.slug)!;
  const shot = cs.screenshots?.[0];
  const body = f.body ?? (f.useOneLiner ? cs.oneLiner : cs.cardBlurb);
  // The opening sentence of the case study's problem, word for word.
  const problem = (cs.problem[0].match(/^.*?[.!?](?=\s|$)/) ?? [cs.problem[0]])[0];
  return { f, cs, shot, body, problem };
}

// Desktop (1000px and up): one panel. Four equal tabs across the top (coral bar under the active
// one); below them the story on the left (hard part, the problem, what I built, the case study link)
// and the screenshot on the right, both columns sharing top and bottom edges.
// Below 1000px: swipeable cards. Each product appears once on the page.
export default function SelectedWork({ active, setActive }: { active: number; setActive: (i: number) => void }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cur = featured(active);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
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
        <div>
          <h2 id="work-heading" className="text-[30px] font-bold leading-[1.1] tracking-[-0.025em] min-[1000px]:text-[46px] min-[1000px]:leading-[1.08] min-[1000px]:tracking-[-0.028em]">
            The hard part of each build
          </h2>
          <p className="m-0 mt-2.5 hidden text-[19px] text-ink-2 min-[1000px]:block">
            Four builds, the problem that made each one hard, and how I solved it.
          </p>
        </div>
        <Link to="/work" className="hidden min-h-[44px] items-center gap-1.5 font-semibold min-[1000px]:inline-flex">
          All work <ArrowRight />
        </Link>
      </div>

      {/* One panel, 1000px and up */}
      <div className="hidden overflow-hidden rounded-[28px] bg-surface shadow-card-lg min-[1000px]:block">
        <div role="tablist" aria-labelledby="work-heading" onKeyDown={onKey} className="grid grid-cols-4 border-b border-line">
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
                  'relative flex min-h-[96px] cursor-pointer flex-col gap-1 px-6 pb-5 pt-[22px] text-left transition-colors duration-200 ease-ui focus-visible:outline-offset-[-4px]',
                  i < FEATURED.length - 1 && 'border-r border-line',
                  on ? 'bg-surface' : 'bg-[#F9FAFC] hov:bg-sunk',
                )}
              >
                <b className="text-[18px] leading-[1.25]">{getCaseStudy(f.slug)!.name}</b>
                <span className="text-[14px] leading-[1.4] text-ink-2">{f.heroLine}</span>
                <span aria-hidden="true" className={cn('absolute inset-x-0 -bottom-px h-1', on ? 'bg-accent' : 'bg-transparent')} />
              </button>
            );
          })}
        </div>
        <div
          role="tabpanel"
          id="work-panel"
          aria-labelledby={`work-tab-${active}`}
          className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-stretch gap-12 py-10 pl-11 pr-10"
        >
          <div className="flex min-w-0 flex-col gap-[22px]">
            <p className="m-0 text-[15px] font-semibold text-ink-2">{cur.f.meta}</p>
            <h3 className="-mt-2 text-[34px] font-bold leading-[1.12] tracking-[-0.022em]">{cur.f.title}</h3>
            <ol className="m-0 flex list-none flex-col gap-[18px] p-0 pt-1">
              {[
                { n: 1, label: 'The problem', text: cur.problem, dark: false },
                { n: 2, label: 'What I built', text: cur.body, dark: true },
              ].map((st) => (
                <li key={st.n} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold',
                      st.dark ? 'bg-ink text-paper' : 'bg-sunk text-ink',
                    )}
                  >
                    {st.n}
                  </span>
                  <div>
                    <b className="text-[15px] font-semibold">{st.label}</b>
                    <p className="m-0 mt-0.5 text-[16px] leading-[1.55] text-ink-2">{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              to={`/work/${cur.cs.slug}`}
              className="press mt-auto inline-flex min-h-[52px] items-center gap-2 self-start rounded-full bg-ink px-6 text-[17px] font-semibold text-paper no-underline hov:bg-ink-2"
            >
              Read the case study <ArrowRight />
            </Link>
          </div>
          <div className="flex rounded-[18px] bg-sunk p-3.5">
            {!cur.shot?.src && (
              <div className="relative min-h-[380px] w-full">
                <MiniDiagram diagram={cur.cs.diagram} />
              </div>
            )}
            {cur.shot?.src && (
              <img
                key={cur.shot.src}
                src={cur.shot.src}
                alt={cur.shot.alt}
                width={cur.shot.width}
                height={cur.shot.height}
                className="block h-full min-h-[380px] w-full rounded-[10px] object-cover object-left-top shadow-card"
              />
            )}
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
                {shot?.src ? (
                  <img src={shot.src} alt={shot.alt} loading="lazy" className="block aspect-[16/10] w-full bg-sunk object-cover object-top" />
                ) : (
                  <span className="relative block aspect-[16/10] w-full bg-sunk">
                    <MiniDiagram diagram={cs.diagram} />
                  </span>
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

      {/* Also shipped: four equal cards, two columns */}
      <div className="mx-6 mt-2 border-t border-line pt-4 sm:mx-0 min-[1000px]:mt-10 min-[1000px]:border-t-0 min-[1000px]:pt-0">
        <p className="m-0 mb-3 text-[15px] font-semibold text-ink min-[1000px]:mb-4 min-[1000px]:text-ink-2">Also shipped</p>
        <ul className="m-0 grid list-none gap-3 p-0 min-[1000px]:grid-cols-2 min-[1000px]:gap-5">
          {ALSO.map((a) => {
            const cs = getCaseStudy(a.slug)!;
            return (
              <li key={a.slug} className="flex">
                <Link
                  to={`/work/${cs.slug}`}
                  className="group flex w-full items-start justify-between gap-4 rounded-[20px] bg-surface px-[22px] py-5 text-ink no-underline shadow-card"
                >
                  <span className="flex min-w-0 flex-col gap-1">
                    <b className="text-[17px] group-hov:underline">{cs.name}</b>
                    <span className="text-[15px] leading-[1.45] text-ink-2">{a.line ?? cs.shortLine}</span>
                  </span>
                  <ArrowRight className="mt-1 flex-none" />
                </Link>
              </li>
            );
          })}
        </ul>
        <Link to="/work" className="mt-2 inline-flex min-h-[44px] items-center font-semibold min-[1000px]:hidden">
          All work
        </Link>
      </div>
    </section>
  );
}
