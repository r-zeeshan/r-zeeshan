import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { Stars } from '@/components/ui/Icons';
import HouseView from '@/house/HouseView';
import type { Shot } from '@/house/House';
import type { RoomId } from '@/house/world';
import { ROOMS, type Room } from '@/lib/story';
import { BOOKING_CALL_LABEL, BOOKING_LINK, LINKS, POSITIONING, UPWORK_PROOF } from '@/lib/site';
import { getCaseStudy } from '@/lib/work';

/** What a click on the house does, room by room. */
const HOTSPOTS: { id: RoomId; to: string; tag: string; always?: boolean }[] = [
  ...ROOMS.map((r) => ({ id: r.slug, to: '#rooms', tag: r.need })),
  { id: 'attic', to: '#attic', tag: 'Me', always: true },
  { id: 'empty', to: '#contact', tag: 'Yours', always: true },
];

/** How long a room stays dark after it is picked, so the problem is seen before the answer. */
const DARK = 1300;

/** The width where a room opens on a screen of its own instead of beside the list (see index.css). */
const PHONE = '(max-width: 980px)';

// useLayoutEffect warns while the pages are pre-rendered
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** What was wrong in a room, and what I built. */
function Story({ r }: { r: Room }) {
  return (
    <div className="tale-in">
      <div>
        <h3 className="t4">The problem</h3>
        <p className="soft mb-0 mt-2">{r.before}</p>
      </div>
      <div>
        <h3 className="t4">{r.result}</h3>
        <p className="soft mb-0 mt-2">{r.after}</p>
      </div>
    </div>
  );
}

function CaseLink({ r }: { r: Room }) {
  return (
    <Link to={`/work/${r.slug}`} viewTransition className="link">
      {r.slug === 'production-rescue' ? 'How I rescued it' : r.slug === 'slack-agents' ? 'How the agents were built' : `How ${getCaseStudy(r.slug)?.name} was built`}
    </Link>
  );
}

/**
 * One house over three screens: the whole of it, one room at a time, and the attic. On wide screens the
 * visitor picks the sentence that sounds like them, the camera goes into that room and the story sits under it.
 * On phones nothing is picked at first: a tap on a sentence, or on a room of the house, opens that room on
 * a full screen of its own (`sheet`), with the address /#room, so the phone's back button closes it.
 */
export default function Tour() {
  const stepsRef = useRef<HTMLDivElement>(null);
  const spots = useRef<Partial<Record<RoomId, HTMLAnchorElement | null>>>({});
  const [on, setOn] = useState(0);
  const [hover, setHover] = useState<RoomId | null>(null);
  const [room, setRoom] = useState<RoomId>(ROOMS[0].slug);
  const [lit, setLit] = useState(false);
  const [phone, setPhone] = useState(false);
  const { hash, state } = useLocation();
  const go = useNavigate();
  const asked = ROOMS.find((r) => `#${r.slug}` === hash);
  const sheet = phone ? asked : undefined;

  /* ---------- picking a room ---------- */
  useBeforePaint(() => {
    const q = window.matchMedia(PHONE);
    const read = () => setPhone(q.matches);
    read();
    q.addEventListener('change', read);
    return () => q.removeEventListener('change', read);
  }, []);
  const pick = (id: RoomId) => {
    if (id === room && !phone) return;
    setLit(false);
    setRoom(id);
    if (phone) go(`#${id}`, { state: { sheet: true }, preventScrollReset: true });
  };
  // /#dr-aigent opens that room
  const first = useRef(true);
  useEffect(() => {
    if (!asked) return;
    setRoom(asked.slug);
    if (first.current || !window.matchMedia(PHONE).matches) document.getElementById('rooms')?.scrollIntoView();
  }, [asked]);
  useEffect(() => {
    first.current = false;
  }, []);

  /* ---------- a room on a phone ---------- */
  const stage = useRef<HTMLDivElement>(null);
  const shut = () => (state?.sheet ? go(-1) : go('#rooms', { replace: true, preventScrollReset: true }));
  const sheetSlug = sheet?.slug;
  useEffect(() => {
    if (!sheetSlug) return;
    const el = stage.current!;
    const from = document.activeElement as HTMLElement | null;
    el.scrollTop = 0;
    el.focus({ preventScroll: true });
    document.documentElement.classList.add('held');
    return () => {
      document.documentElement.classList.remove('held');
      el.scrollTop = 0;
      if (from?.isConnected) from.focus({ preventScroll: true });
    };
  }, [sheetSlug]);
  const keys = (e: KeyboardEvent<HTMLElement>) => {
    if (!sheet) return;
    if (e.key === 'Escape') shut();
    if (e.key !== 'Tab') return;
    // Tab stays inside the open room
    const all = [...stage.current!.querySelectorAll<HTMLElement>('.sheet-bar button, .sheet a, .sheet button')];
    const end = e.shiftKey ? all[0] : all[all.length - 1];
    if (document.activeElement === end || (e.shiftKey && document.activeElement === stage.current)) {
      e.preventDefault();
      all[e.shiftKey ? all.length - 1 : 0].focus();
    }
  };

  // the light comes on by itself, once the visitor is looking
  const inRooms = phone ? !!sheet : on === 1;
  const whole = phone ? !sheet : on === 0;
  useEffect(() => {
    if (!inRooms) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => setLit(true), reduced ? 0 : DARK);
    return () => window.clearTimeout(t);
  }, [inRooms, room]);
  const shot = useMemo<Shot>(
    () =>
      whole
        ? { room: 'all', turn: -0.1, tilt: 0.03 }
        : inRooms
          ? { room, exact: phone, done: lit ? 1 : 0, turn: lit ? 0.07 : -0.07, tilt: 0.04 }
          : { room: 'attic', done: 0.35, turn: -0.08, tilt: 0.05 },
    [whole, inRooms, phone, room, lit],
  );
  const sky = inRooms && lit ? 'day' : 'night';
  const still = whole ? '/house/still-night.webp' : inRooms ? `/house/${room}-${lit ? 'after' : 'before'}.webp` : '/house/attic-still.webp';

  /* ---------- which screen we are on ---------- */
  useEffect(() => {
    const els = [...stepsRef.current!.children] as HTMLElement[];
    let raf = 0;
    const read = () => {
      raf = 0;
      const h = window.innerHeight;
      const line = h * 0.55;
      let k = 0;
      els.forEach((e, i) => {
        if (e.getBoundingClientRect().top < line) k = i;
      });
      setOn(k);
    };
    const go = () => (raf ||= requestAnimationFrame(read));
    read();
    window.addEventListener('scroll', go, { passive: true });
    window.addEventListener('resize', go);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', go);
      window.removeEventListener('resize', go);
    };
  }, []);

  // links over the rooms follow the camera
  const onFrame = useCallback((at: (id: RoomId) => { x: number; y: number; w: number; h: number }) => {
    for (const s of HOTSPOTS) {
      const el = spots.current[s.id];
      if (!el) continue;
      const r = at(s.id);
      el.style.visibility = 'visible';
      el.style.transform = `translate(${r.x.toFixed(1)}px, ${r.y.toFixed(1)}px)`;
      el.style.width = `${r.w.toFixed(1)}px`;
      el.style.height = `${r.h.toFixed(1)}px`;
    }
  }, []);

  return (
    <section aria-label="What I do" className={`tour ${inRooms && !phone ? 'on-day' : 'on-night'}`}>
      <div
        ref={stage}
        className="stage"
        data-sheet={sheet ? '' : undefined}
        tabIndex={sheet ? -1 : undefined}
        onKeyDown={keys}
        {...(sheet ? { role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'sheet-title' } : {})}
      >
        {sheet && (
          <div className="sheet-bar on-night">
            <button type="button" className="sheet-back" onClick={shut}>
              <i aria-hidden="true" />
              All rooms
            </button>
            <div role="group" aria-label="Show the room" className="sheet-when">
              {[false, true].map((v) => (
                <button key={String(v)} type="button" aria-pressed={lit === v} onClick={() => setLit(v)}>
                  {v ? 'After' : 'Before'}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="stage-view">
          <HouseView first shot={shot} of={whole ? 'all' : inRooms ? 'pick' : 'room'} sky={sky} still={still} hover={hover} onFrame={onFrame} />
        </div>
        <div className="panel" data-away={on === 0 ? '' : undefined} />
        {/* The same links are in the text, so these are for the mouse only. */}
        <div aria-hidden="true" className={whole ? undefined : 'hidden'}>
          {HOTSPOTS.map((s) => (
            <Link
              key={s.id}
              ref={(el) => {
                spots.current[s.id] = el;
              }}
              to={s.to}
              tabIndex={-1}
              className="hot"
              data-tag={s.always ? '' : undefined}
              onClick={(e) => {
                if (s.to !== '#rooms') return;
                if (phone) e.preventDefault();
                pick(s.id);
              }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(s.id)}
              onPointerLeave={() => setHover(null)}
            >
              <span>{s.tag}</span>
            </Link>
          ))}
        </div>
        {sheet && (
          <div className="sheet">
            <h2 id="sheet-title" className="t3">
              {sheet.need}
            </h2>
            <Story r={sheet} />
            <CaseLink r={sheet} />
            <div className="sheet-foot">
              <Button href={BOOKING_LINK} external>
                {BOOKING_CALL_LABEL}
              </Button>
            </div>
          </div>
        )}
      </div>

      <div ref={stepsRef} className="steps">
        <div className="step wrap" data-kind="hero">
          <div className="step-in">
            <h1 className="t1">
              <span className="block">Bring me the problem.</span> <span className="block">I’ll build the software.</span>
            </h1>
            <p className="lead soft mt-6">I’m Zeeshan, an AI engineer. {POSITIONING}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button href={BOOKING_LINK} external>
                {BOOKING_CALL_LABEL}
              </Button>
              <Link to="#rooms" className="btn btn-line">
                See what I’ve built
              </Link>
            </div>
            <a href={LINKS.upwork} target="_blank" rel="noopener noreferrer" className="group mt-6 inline-flex min-h-[44px] flex-wrap items-center gap-x-3 text-[15.5px] leading-[1.35] sm:text-[17px] text-inherit no-underline">
              <Stars className="text-lamp" />
              <span className="soft group-hov:underline">{UPWORK_PROOF} on Upwork</span>
            </a>
          </div>
        </div>

        <div id="rooms" className="step wrap" data-kind="rooms">
          <div className="step-in">
            <h2 className="t2">Which one sounds like you?</h2>
            <p className="soft mb-0 mt-3">Every room is a real project. Pick one to see what was wrong and what I built.</p>
            <div className="picks">
              {ROOMS.map((r) => {
                const open = r.slug === room && !phone;
                return (
                  <details key={r.slug} name="rooms" open={open}>
                    <summary
                      aria-current={open || undefined}
                      onClick={(e: MouseEvent<HTMLElement>) => {
                        // React keeps one open; the browser would close the open one
                        e.preventDefault();
                        pick(r.slug);
                      }}
                    >
                      <img src={`/house/${r.slug}-small.webp`} alt="" width={216} height={142} loading="lazy" />
                      {r.need}
                    </summary>
                    <div className="tale">
                      <Story r={r} />
                      <div className="tale-foot">
                        <Button size="sm" href={BOOKING_LINK} external>
                          {BOOKING_CALL_LABEL}
                        </Button>
                        <CaseLink r={r} />
                        <button type="button" role="switch" aria-checked={lit} aria-label="Show the room after the work" className="switch" onClick={() => setLit(!lit)}>
                          {lit ? 'After' : 'Before'}
                          <i aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
        </div>

        <div id="attic" className="step wrap" data-kind="attic">
          <div className="step-in">
            <img src="/house/attic-still.webp" alt="" width={1440} height={896} loading="lazy" className="attic-pic" />
            <h2 className="t2">Most builders hand over the keys and leave. I stay in the building.</h2>
            <p className="lead soft mt-6">
              My longest client first hired me for one small web tool. I stayed for 17 months and led the engineering on their
              clinical software: building it, launching it and keeping it running.
            </p>
            <p className="mb-0 mt-7 flex items-center gap-4">
              <img src="/profile-face.webp" alt="Zeeshan Hameed" width={224} height={224} loading="lazy" className="h-[84px] w-[84px] flex-none rounded-[8px] bg-lamp object-cover" />
              <span className="leading-[1.45]">B.S. in Artificial Intelligence. 100% Job Success score on Upwork.</span>
            </p>
            <Link to="/about" viewTransition className="link mt-3">
              More about me
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
