import { STAGES } from '@/lib/home';
import { cn } from '@/lib/utils';

// The navy band the hero photo stands on: four stages on one coral progress line.
export default function Stages() {
  return (
    <section aria-labelledby="stages-heading" className="on-band bg-band text-band-text">
      <div className="mx-auto flex w-full max-w-wrap flex-col gap-7 px-6 pb-11 pt-10 sm:gap-9 sm:pb-[60px] sm:pt-14">
        <h2 id="stages-heading" className="text-[26px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[34px] sm:leading-[1.1] sm:tracking-[-0.025em]">
          Most builds stop at launch. I stay for what comes after.
        </h2>
        <ol className="m-0 flex list-none flex-col gap-[18px] border-l-[3px] border-accent p-0 pl-[22px] md:grid md:grid-cols-4 md:gap-0 md:border-l-0 md:pl-0">
          {STAGES.map((s) => (
            <li key={s.title} className="relative flex flex-col gap-0.5 md:border-t-4 md:border-accent md:pr-6 md:pt-[26px]">
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-[-34px] top-[5px] h-[18px] w-[18px] rounded-full border-[3px] border-band md:left-0 md:top-[-12px] md:h-5 md:w-5',
                  s.here ? 'bg-surface' : 'bg-accent',
                )}
              />
              <b className="text-[19px] md:text-[21px]">
                {s.title}
                {s.note && <span className="ml-2 text-[14px] font-semibold text-note-band md:hidden">{s.note}</span>}
              </b>
              <span className="text-[15px] text-band-muted">{s.body}</span>
              {s.note && <span className="hidden text-[14px] font-semibold text-note-band md:block">{s.note}</span>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
