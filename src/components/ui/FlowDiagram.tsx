import type { DiagramNode, WorkDiagram } from '@/lib/work';
import { cn } from '@/lib/utils';
import { Plus } from '@/components/ui/Icons';

// A case study's system diagram, drawn from the `diagram` data in work.ts. Rounded boxes joined by
// arrows, left to right on wide screens and top to bottom below 820px. The one AI step is tinted.
// The "after" note and the "+ ..." extras keep their text; their leading arrow and plus become icons.

const strip = (s: string, re: RegExp) => s.replace(re, '');

function Connector({ join }: { join: DiagramNode['join'] }) {
  const label = join === 'both' ? 'connects both ways with' : join === 'plus' ? 'plus' : 'then';
  return (
    <span className="flow-cn" role="img" aria-label={label}>
      {join === 'plus' ? (
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ) : join === 'both' ? (
        <svg width="28" height="16" viewBox="0 0 28 16" aria-hidden="true">
          <path d="M3 8h22M20 3l5 5-5 5M8 3L3 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="28" height="16" viewBox="0 0 28 16" aria-hidden="true">
          <path d="M2 8h22M18 3l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

/** The large diagram on a case study page. */
export default function FlowDiagram({ diagram, id }: { diagram: WorkDiagram; id: string }) {
  return (
    <figure aria-labelledby={id} className="m-0 rounded-card bg-surface p-5 shadow-card sm:p-7 lg:p-9">
      <figcaption id={id} className="mb-6 text-[17px] font-semibold text-ink-2 sm:mb-7">
        {diagram.caption}
      </figcaption>
      <ol className="flow m-0 list-none p-0">
        {diagram.nodes.map((n, i) => (
          <li key={n.label} className="flow-dn">
            {i > 0 && <Connector join={n.join} />}
            <div className="flex min-w-0 flex-auto flex-col gap-2.5">
              <div
                className={cn(
                  'flow-box',
                  n.ai
                    ? 'border-[1.5px] border-accent-text bg-accent-soft'
                    : n.alert
                      ? cn('border-2 border-accent-text', diagram.stop ? 'bg-accent-soft' : 'bg-surface')
                      : 'border-[1.5px] border-rule-dash bg-paper',
                )}
              >
                {n.ai && (
                  <span className="self-start rounded-full bg-surface px-2.5 py-px text-[12px] font-bold text-accent-text">
                    AI step
                  </span>
                )}
                <b className="text-[19px] leading-[1.22] tracking-[-0.015em] sm:text-[21px]">{n.label}</b>
                {n.sub && <span className="text-[15px] leading-[1.35] text-ink-2">{n.sub}</span>}
              </div>
              {n.after && (
                <p className="m-0 flex gap-1.5 text-[14px] leading-[1.45] text-ink-2">
                  <svg width="12" height="16" viewBox="0 0 12 16" aria-hidden="true" className="mt-0.5 flex-none">
                    <path d="M6 1v13M2 10l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {strip(n.after, /^↓\s*/)}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      {diagram.stop && (
        <p className="m-0 mt-7 border-t border-line pt-5 text-[17px] leading-[1.5] text-ink-2">
          <b className="font-semibold text-accent-text">{diagram.stop.when}</b> {diagram.stop.then}
        </p>
      )}
      {diagram.asides && diagram.asides.length > 0 && (
        <ul className="m-0 mt-7 flex list-none flex-wrap gap-2 border-t border-line p-0 pt-5">
          {diagram.asides.map((a) => (
            <li key={a} className="inline-flex items-center gap-1.5 rounded-xl bg-sunk px-3 py-1 text-[14px] font-medium leading-[1.4]">
              <Plus className="flex-none text-ink-2" />
              {strip(a, /^\+\s*/)}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

/** The small version for cards without a screenshot: the boxes as chips, joined by arrows. */
export function MiniDiagram({ diagram }: { diagram: WorkDiagram }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex flex-wrap content-center items-center gap-x-1.5 gap-y-2 p-5">
      {diagram.nodes.map((n, i) => (
        <span key={n.label} className="inline-flex items-center gap-1.5">
          {i > 0 && <span className="text-[15px] text-ink-2">{n.join === 'both' ? '↔' : n.join === 'plus' ? '+' : '→'}</span>}
          <span
            className={cn(
              'rounded-xl border-[1.5px] px-3 py-1.5 text-[14px] font-semibold leading-[1.3]',
              n.ai || n.alert ? 'border-accent-text' : 'border-rule-dash',
              n.ai ? 'bg-accent-soft' : 'bg-surface',
            )}
          >
            {n.label}
          </span>
        </span>
      ))}
    </div>
  );
}
