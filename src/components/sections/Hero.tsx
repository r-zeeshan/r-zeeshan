import type { CSSProperties } from 'react';
import { getCaseStudy } from '@/lib/work';
import { FEATURED } from '@/lib/home';
import { LINKS, UPWORK_PROOF } from '@/lib/site';
import { ArrowDown, Stars } from '@/components/ui/Icons';

const step = (i: number): CSSProperties => ({ ['--i' as string]: i });

// The name as a masthead, the photo standing on the navy band below it, the pitch on the left and
// the shipped products on the right. Layout rules live in index.css (.hero): sizes follow the
// viewport so the side blocks never touch the photo between 1000 and 1440px.
export default function Hero({ onPick }: { onPick: (index: number) => void }) {
  return (
    <section id="top" aria-labelledby="hero-name" className="hero mx-auto w-full max-w-[1328px]">
      <h1 id="hero-name" className="hero-mast t-hero enter m-0 tracking-[-0.045em]" style={step(0)}>
        <span>Zeeshan</span> <span>Hameed</span>
      </h1>
      <img
        src="/profile-cutout.webp"
        alt="Zeeshan Hameed"
        width={877}
        height={804}
        {...{ fetchpriority: 'high' }}
        className="hero-photo enter block select-none"
        style={step(1)}
      />

      <div className="hero-side hero-left flex flex-col gap-[18px] max-[999px]:bg-surface max-[999px]:px-6 max-[999px]:pb-10 max-[999px]:pt-7">
        <p className="enter m-0 text-[15px] font-semibold text-ink-2" style={step(1)}>
          AI engineer
        </p>
        <p className="enter m-0 font-serif text-[36px] font-semibold leading-[1.03] tracking-[-0.02em] [font-variation-settings:'opsz'_144] min-[1000px]:text-[42px]" style={step(2)}>
          The demo is the easy part.
        </p>
        <p className="enter m-0 text-[17px] leading-[1.6] text-ink-2" style={step(3)}>
          I build clinical AI and AI agents, and run them in production on web, desktop, mobile and cloud.
        </p>
        <a
          href="#work"
          onClick={() => onPick(0)}
          className="press enter inline-flex min-h-[56px] items-center self-start rounded-full bg-ink px-7 text-[18px] font-semibold text-paper no-underline hov:bg-ink-2"
          style={step(4)}
        >
          See the work
        </a>
        <a
          href={LINKS.upwork}
          target="_blank"
          rel="noopener noreferrer"
          className="enter flex min-h-[44px] flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-ink-2 underline decoration-line underline-offset-4 hov:text-ink"
          style={step(5)}
        >
          <Stars className="text-ink" />
          <span>{UPWORK_PROOF}</span>
        </a>
      </div>

      <nav aria-label="Shipped products" className="hero-side hero-right enter" style={step(3)}>
        <p className="m-0 mb-2 text-[15px] font-semibold">Shipped</p>
        <ul className="m-0 list-none rounded-[20px] bg-surface px-5 py-1 shadow-card-lg">
          {FEATURED.map((f, i) => {
            const cs = getCaseStudy(f.slug)!;
            return (
              <li key={f.slug} className={i < FEATURED.length - 1 ? 'border-b border-line' : ''}>
                <a
                  href="#work"
                  onClick={() => onPick(i)}
                  className="ship-row group flex items-center justify-between gap-3 text-ink no-underline"
                >
                  <span className="flex min-w-0 flex-col">
                    <b className="text-[18px] leading-[1.3] group-hov:underline">{cs.name}</b>
                    <span className="text-[14px] leading-[1.4] text-ink-2">{f.heroLine}</span>
                  </span>
                  <ArrowDown className="flex-none text-ink-2" />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </section>
  );
}
