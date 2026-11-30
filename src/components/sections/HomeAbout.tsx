import { Link } from 'react-router-dom';
import Quote from '@/components/Quote';
import { quotes } from '@/lib/testimonials';
import { HOME_STACK } from '@/lib/home';
import { ArrowRight } from '@/components/ui/Icons';

// Danny L's review beside a short note on how I work and the stack.
export default function HomeAbout() {
  const danny = quotes.find((q) => q.author === 'Danny L')!;
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-4 bg-surface">
      <div className="mx-auto flex w-full max-w-wrap flex-wrap items-start gap-x-16 gap-y-10 px-6 py-11 sm:py-20">
        <Quote q={danny} size="lg" plain className="flex-[7_1_520px]" />
        <div className="flex min-w-0 flex-[5_1_340px] flex-col gap-4">
          <h2 id="about-heading" className="text-[24px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[28px]">
            One person accountable, from first commit to running product
          </h2>
          <p className="m-0 text-ink-2">
            A product has to keep working with paying customers, messy data and model providers that go down. I build the AI
            layer, backend, web and mobile, and I stay to run it. B.S. in Artificial Intelligence.
          </p>
          <ul aria-label="Stack" className="m-0 flex list-none flex-wrap gap-2 p-0">
            {HOME_STACK.map((k) => (
              <li key={k} className="rounded-full bg-sunk px-3 py-1 text-[14px] font-medium">
                {k}
              </li>
            ))}
          </ul>
          <Link to="/about" className="inline-flex min-h-[44px] items-center gap-1.5 self-start font-semibold">
            More about how I work <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
