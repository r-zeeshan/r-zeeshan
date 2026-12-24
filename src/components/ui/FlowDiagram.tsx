import type { WorkDiagram } from '@/lib/work';

// A case study's system diagram, drawn from the `diagram` data in work.ts: a row of windows along
// one floor, left to right, top to bottom on a phone. The AI step is the lit one, a failure is red.

const strip = (s: string, re: RegExp) => s.replace(re, '');

export default function FlowDiagram({ diagram, id, ground = 'var(--day)' }: { diagram: WorkDiagram; id: string; ground?: string }) {
  return (
    <figure aria-labelledby={id} className="m-0" style={{ ['--flow-ground' as string]: ground }}>
      <figcaption id={id} className="t4 mb-6 md:mb-9">
        {diagram.caption}
      </figcaption>
      <ol className="flow">
        {diagram.nodes.map((n) => (
          <li key={n.label} data-ai={n.ai ? '' : undefined} data-alert={n.alert ? '' : undefined} data-plus={n.join === 'plus' ? '' : undefined}>
            <span className="win" aria-hidden="true" />
            {n.join === 'both' && <span className="sr-only">Connects both ways with the step before. </span>}
            {n.join === 'plus' && <span className="sr-only">Plus: </span>}
            <b className="block text-[clamp(18px,1.45vw,23px)] font-bold leading-[1.18] tracking-[-0.01em]">{n.label}</b>
            {n.sub && <span className="small mt-1.5 block text-ink-2">{n.sub.replace(/ · /g, ', ')}</span>}
            {n.ai && <span className="small mt-1.5 block font-semibold text-brick">The AI step</span>}
            {n.after && <span className="small mt-3 block max-w-[17em] text-ink-2">{strip(n.after, /^↓\s*/).replace(/^./, (c) => c.toUpperCase())}.</span>}
          </li>
        ))}
      </ol>
      {diagram.stop && (
        <p className="mb-0 mt-8 text-[clamp(18px,1.45vw,22px)]">
          <b className="font-bold text-brick">{diagram.stop.when}</b> {diagram.stop.then}
        </p>
      )}
      {diagram.asides && diagram.asides.length > 0 && (
        <p className="mb-0 mt-5 text-ink-2 md:mt-8">
          <b className="font-semibold text-ink">Around it:</b> {diagram.asides.map((a) => strip(a, /^\+\s*/)).join('; ')}.
        </p>
      )}
    </figure>
  );
}
