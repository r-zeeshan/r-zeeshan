import type { CSSProperties } from 'react';
import { useSwipe } from '@/components/ui/useSwipe';
import { STEPS } from '@/lib/story';

/** What happens after someone gets in touch: four steps up to the front door. */
export default function HowItGoes() {
  const row = useSwipe<HTMLOListElement>();
  return (
    <section aria-labelledby="how-heading" className="on-day overflow-hidden pt-[clamp(44px,7vw,116px)]">
      <div className="wrap">
        <h2 id="how-heading" className="t2 max-w-[13em]">
          What happens after you get in touch
        </h2>
        <ol ref={row} className="stairs swipe mt-7 md:mt-12 lg:-mt-20">
          {STEPS.map((s, i) => (
            <li key={s.title} style={{ '--i': i } as CSSProperties}>
              <h3 className="t4 stair-title">
                <span aria-hidden="true" className="t3 text-brick">
                  {i + 1}
                </span>
                {s.title}
              </h3>
              <p className="soft mb-0 mt-2 text-[17px]">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
