import type { Quote as QuoteData } from '@/lib/testimonials';
import { cn } from '@/lib/utils';

/** A real client review, always in full and as written. A blank line in the text starts a paragraph. */
export default function Quote({ q, className, big }: { q: QuoteData; className?: string; big?: boolean }) {
  const paragraphs = q.text.split(/\n\n+/);
  return (
    <figure className={cn('review m-0 min-w-0', className)}>
      <blockquote className={cn('m-0 flex flex-col gap-[0.8em]', big ? 'text-[clamp(20px,1.75vw,28px)] leading-[1.45]' : 'text-[17px] leading-[1.5]')}>
        {paragraphs.map((para, i) => (
          <p key={i} className="m-0">
            {para}
          </p>
        ))}
      </blockquote>
      <figcaption className={cn('leading-[1.4]', big ? 'mt-6' : 'small mt-3')}>
        <b className="font-bold">{q.author}</b>, {q.role}, reviewed on Upwork
      </figcaption>
    </figure>
  );
}
