import { useMemo, useState } from 'react';
import Button from '@/components/ui/Button';
import { useLocalTime } from '@/components/ui/useLocalTime';
import HouseView from '@/house/HouseView';
import type { Shot } from '@/house/House';
import { BOOKING_CALL_LABEL, BOOKING_LINK, CONTACT_HREF, LINKS } from '@/lib/site';

const MAX = 70;
const IDEAS = ['An app for my idea', 'AI in the software we use', 'Paperwork that does itself', 'An app that stops breaking'];
const ONLY = ['empty' as const];

// The closing section of Home and Work (other pages end with Ask): the one empty room in the house. What the visitor types goes
// up on its wall and into the email. Nothing is sent or stored from here.
export default function YourRoom() {
  const time = useLocalTime();
  const [idea, setIdea] = useState('');
  const [near, setNear] = useState(false);
  const text = idea.trim();
  const lit = near || !!text;
  const shot = useMemo<Shot>(() => ({ room: 'empty', done: lit ? 1 : 0, turn: 0.07, tilt: 0.03 }), [lit]);
  const mail = text
    ? `${CONTACT_HREF}?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(`Hi Zeeshan,\n\nThis is what I need: ${text}\n\nWhere it stands today: `)}`
    : CONTACT_HREF;

  return (
    <section id="contact" aria-labelledby="contact-heading" className="your-room on-night">
      <HouseView shot={shot} of="yours" sky="night" still={lit ? '/house/empty-after.webp' : '/house/empty-before.webp'} only={ONLY} words={text} />
      <div className="wrap relative">
        <div className="your-copy">
          <h2 id="contact-heading" className="t2">
            This room is empty. What should I build in it?
          </h2>
          <label htmlFor="idea" className="mb-3 mt-8 block font-semibold">
            Type it and see it on the wall
          </label>
          <input
            id="idea"
            className="field"
            value={idea}
            maxLength={MAX}
            autoComplete="off"
            enterKeyHint="done"
            placeholder="A booking app for my clinic"
            onChange={(e) => setIdea(e.target.value)}
            onFocus={() => setNear(true)}
            onBlur={() => setNear(false)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          <p className="soft mb-0 mt-3 flex flex-wrap items-center gap-x-5">
            <span>Or start with:</span>
            {IDEAS.map((s, i) => (
              <button key={s} type="button" className={`link text-left !font-medium ${i > 1 ? 'max-sm:!hidden' : ''}`} onClick={() => setIdea(s)}>
                {s}
              </button>
            ))}
          </p>
          <div className="mt-8 reach flex flex-wrap items-center gap-2.5 sm:gap-4">
            <Button href={BOOKING_LINK} external>
              {BOOKING_CALL_LABEL}
            </Button>
            <Button tone="line" href={mail}>
              {text ? 'Email me these words' : 'Email me'}
            </Button>
          </div>
          <p className="mb-0 mt-5">
            <a href={CONTACT_HREF} className="link mr-6">
              {LINKS.email}
            </a>
            <span className="soft">{time ? `It’s ${time} in Pakistan.` : 'I work from Pakistan.'}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
