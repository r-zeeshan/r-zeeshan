import type { Quote as QuoteData } from '@/lib/testimonials';
import { cn } from '@/lib/utils';

/**
 * A real client review, shown in full as written (a blank line in the text starts a new
 * paragraph). The review sits inside typographic quotes: the opening mark hangs just outside the
 * text edge so the lines stay aligned, and the closing mark ends the last paragraph.
 * `plain` drops the card, for the home page where the quote sits on a white band.
 */
export default function Quote({ q, size = 'md', plain, className }: { q: QuoteData; size?: 'md' | 'lg'; plain?: boolean; className?: string }) {
  const paragraphs = q.text.split(/\n\n+/);
  const last = paragraphs.length - 1;
  return (
    <figure className={cn('m-0 min-w-0', !plain && 'rounded-card bg-surface p-6 shadow-card sm:p-9', className)}>
      <blockquote className="m-0 flex flex-col gap-3.5">
        {paragraphs.map((para, i) => (
          <p
            key={i}
            className={cn(
              'm-0 font-medium',
              size === 'lg' ? 'text-[20px] leading-[1.45] tracking-[-0.015em] sm:text-[27px] sm:leading-[1.38]' : 'text-[18px] leading-[1.5] sm:text-[19px]',
            )}
          >
            {i === 0 && (
              <span aria-hidden="true" className="-ml-[0.42em] inline-block w-[0.42em]">
                “
              </span>
            )}
            {para}
            {i === last && <span aria-hidden="true">”</span>}
          </p>
        ))}
      </blockquote>
      <figcaption className="mt-5 text-[16px]">
        <b className="font-semibold">{q.author}</b> <span className="text-ink-2">· {q.role}</span>
      </figcaption>
    </figure>
  );
}
