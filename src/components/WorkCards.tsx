import { Link } from 'react-router-dom';
import type { CaseStudy } from '@/lib/work';
import { MiniDiagram } from '@/components/ui/FlowDiagram';
import { ArrowRight, Check } from '@/components/ui/Icons';
import { cn } from '@/lib/utils';

/** A project card on the work index: the first screenshot, or the small diagram when there is none. */
export function WorkCard({ cs, big }: { cs: CaseStudy; big?: boolean }) {
  const shot = cs.screenshots?.find((s) => s.src);
  const meta = cs.timeline ? `${cs.tag} · ${cs.timeline}` : cs.tag;
  return (
    <Link to={`/work/${cs.slug}`} className="group flex w-full flex-col overflow-hidden rounded-card bg-surface text-ink no-underline shadow-card">
      <div className="relative aspect-[16/10] bg-sunk">
        {shot ? (
          <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" className="absolute inset-0 block h-full w-full object-cover object-top" />
        ) : (
          <MiniDiagram diagram={cs.diagram} />
        )}
      </div>
      <div className={cn('flex flex-1 flex-col gap-2', big ? 'px-[26px] pb-7 pt-6' : 'px-[22px] pb-6 pt-5')}>
        <span className="text-[14px] font-semibold text-ink-2">{meta}</span>
        <h2 className={cn('font-bold leading-[1.2] tracking-[-0.015em] group-hov:underline', big ? 'text-[26px]' : 'text-[21px]')}>{cs.name}</h2>
        <p className={cn('m-0 leading-[1.5] text-ink-2', big ? 'text-[17px]' : 'text-[16px]')}>{cs.shortLine}</p>
        {big && cs.cardParts && cs.cardParts.length > 0 && (
          <ul className="m-0 mt-1.5 grid list-none gap-2 p-0 [grid-template-columns:repeat(auto-fill,minmax(min(220px,100%),1fr))]">
            {cs.cardParts.map((p) => (
              <li key={p.text} className="flex items-start gap-2 rounded-xl bg-sunk px-3 py-2 text-[14px] font-semibold leading-[1.35]">
                <Check className="mt-0.5 flex-none" />
                {p.text}
              </li>
            ))}
          </ul>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-2 font-semibold">
          Read the case study <ArrowRight />
        </span>
      </div>
    </Link>
  );
}
