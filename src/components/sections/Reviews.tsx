import Quote from '@/components/Quote';
import { useSwipe } from '@/components/ui/useSwipe';
import { quotes } from '@/lib/testimonials';

const by = (author: string) => quotes.find((q) => q.author === author)!;

/** Three reviews, each in full: the longest on the left, the two short ones beside it (a swipe away on phones). */
export default function Reviews() {
  const row = useSwipe<HTMLDivElement>();
  return (
    <section aria-labelledby="reviews-heading" className="bg-white py-[clamp(44px,7vw,116px)]">
      <div className="wrap">
        <h2 id="reviews-heading" className="t2">
          What clients say
        </h2>
        <div ref={row} className="swipe mt-[clamp(24px,3vw,52px)] gap-x-4 md:gap-x-[clamp(32px,5vw,96px)] md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Quote q={by('Tess Bartoli')} />
          <div className="flex flex-col gap-10">
            <Quote q={by('Danny L')} />
            <Quote q={by('Aaron Phillips')} />
          </div>
        </div>
      </div>
    </section>
  );
}
