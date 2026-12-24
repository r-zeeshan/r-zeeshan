import Button from '@/components/ui/Button';
import { useLocalTime } from '@/components/ui/useLocalTime';
import { BOOKING_CALL_LABEL, BOOKING_LINK, CONTACT_HREF, LINKS } from '@/lib/site';

/** The short way to get in touch, at the end of inner pages. The empty room itself is on Home and Work. */
export default function Ask() {
  const time = useLocalTime();
  return (
    <section id="contact" aria-labelledby="contact-heading" className="on-night py-[clamp(44px,6vw,100px)]">
      <div className="wrap grid items-center gap-x-[clamp(32px,5vw,96px)] gap-y-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2 id="contact-heading" className="t2">
            What should I build for you?
          </h2>
          <p className="soft mb-0 mt-3 max-w-[34em]">Tell me the problem in your own words. I’ll tell you how I would solve it, and what I would not do.</p>
        </div>
        <div>
          <div className="reach flex flex-wrap items-center gap-2.5 sm:gap-4">
            <Button href={BOOKING_LINK} external>
              {BOOKING_CALL_LABEL}
            </Button>
            <Button tone="line" href={CONTACT_HREF}>
              Email me
            </Button>
          </div>
          <p className="mb-0 mt-3 flex flex-wrap items-center gap-x-6">
            <a href={CONTACT_HREF} className="link">
              {LINKS.email}
            </a>
            <span className="soft">{time ? `It’s ${time} in Pakistan.` : 'I work from Pakistan.'}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
