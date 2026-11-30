import { BOOKING_CALL_LABEL, BOOKING_LINK, CONTACT_HREF, LINKS } from '@/lib/site';
import { useLocalTime } from '@/components/ui/useLocalTime';

// The dark closing block on every page: one question, the booking link, the email, and the live
// time in Pakistan (the only place the time appears).
export default function GetInTouch() {
  const time = useLocalTime();
  return (
    <section id="contact" aria-labelledby="contact-heading" className="mx-auto w-full max-w-wrap scroll-mt-6 px-5 py-10 sm:px-6 sm:py-12">
      <div className="on-band flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-band px-6 py-8 text-band-text sm:px-12 sm:py-12 lg:px-14">
        <div className="min-w-0 flex-[1_1_420px]">
          <h2 id="contact-heading" className="text-[clamp(26px,3vw,38px)] font-bold leading-[1.12] tracking-[-0.025em]">
            Building something with AI, or stuck on one that keeps breaking?
          </h2>
          <p className="mt-2.5 text-[17px] text-band-muted">
            {time ? `It's ${time} here in Pakistan.` : 'I work from Pakistan.'}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2.5">
          <a
            href={BOOKING_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="press inline-flex min-h-[56px] items-center rounded-full bg-accent px-7 text-[18px] font-semibold text-ink no-underline shadow-btn hov:brightness-95"
          >
            {BOOKING_CALL_LABEL}
          </a>
          <a href={CONTACT_HREF} className="inline-flex min-h-[44px] items-center font-semibold text-band-text underline underline-offset-[5px]">
            {LINKS.email}
          </a>
        </div>
      </div>
    </section>
  );
}
