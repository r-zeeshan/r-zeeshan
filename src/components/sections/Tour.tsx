import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { Stars } from '@/components/ui/Icons';
import HouseView from '@/house/HouseView';
import type { Shot } from '@/house/House';
import type { RoomId } from '@/house/world';
import { ROOMS } from '@/lib/story';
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

/** The width where the story opens under its sentence instead of under the room (see index.css). */
const phone = () => window.matchMedia('(max-width: 980px)').matches;

// useLayoutEffect warns while the pages are pre-rendered
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * One house over three screens: the whole of it, one room at a time, and the attic. The visitor picks
 * the sentence that sounds like them, and the camera goes into that room. On wide screens the story sits
 * under the room; on phones it opens under the sentence. Both are the same <details> list.
 */
export default function Tour() {
  const stepsRef = useRef<HTMLDivElement>(null);
  const spots = useRef<Partial<Record<RoomId, HTMLAnchorElement | null>>>({});
  const [on, setOn] = useState(0);
  const [hover, setHover] = useState<RoomId | null>(null);
  const [room, setRoom] = useState<RoomId>(ROOMS[0].slug);
  const [lit, setLit] = useState(false);
  // on phones the list starts closed under the whole house, so all eight sentences fit on one screen
  const [closed, setClosed] = useState(false);
  // the pre-rendered page has the first one open; until React takes over, CSS keeps it shut on phones so nothing jumps
  const [fresh, setFresh] = useState(true);
  const { hash } = useLocation();

  /* ---------- picking a room ---------- */
  const keep = useRef<{ el: HTMLElement; top: number } | null>(null);
  const pick = (id: RoomId, el?: HTMLElement) => {
    if (id === room && !closed) {
      if (el && phone()) setClosed(true);
      return;
    }
    if (el && !closed) keep.current = { el, top: el.getBoundingClientRect().top };
    setClosed(false);
    setLit(false);
    setRoom(id);
  };
  useBeforePaint(() => {
    setFresh(false);
    if (phone() && !ROOMS.some((r) => `#${r.slug}` === window.location.hash)) setClosed(true);
  }, []);
  // on a phone the story above closes, so hold the tapped sentence where the finger is
  useBeforePaint(() => {
    const k = keep.current;
    keep.current = null;
    if (!k) return;
    const by = k.el.getBoundingClientRect().top - k.top;
    if (Math.abs(by) > 1) window.scrollBy(0, by);
  }, [room]);
  // the light comes on by itself, once the visitor is looking
  const inRooms = on === 1 && !closed;
  const whole = on === 0 || (on === 1 && closed);
  useEffect(() => {
    if (!inRooms) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = window.setTimeout(() => setLit(true), reduced ? 0 : DARK);
    return () => window.clearTimeout(t);
  }, [inRooms, room]);
  // /#dr-aigent opens that room
  useEffect(() => {
    const id = ROOMS.find((r) => `#${r.slug}` === hash)?.slug;
    if (!id) return;
    setClosed(false);
    setRoom(id);
    document.getElementById('rooms')?.scrollIntoView();
  }, [hash]);

  const shot = useMemo<Shot>(
    () =>
      whole
        ? { room: 'all', turn: -0.1, tilt: 0.03 }
        : on === 1
          ? { room, done: lit ? 1 : 0, turn: lit ? 0.07 : -0.07, tilt: 0.04 }
          : { room: 'attic', done: 0.35, turn: -0.08, tilt: 0.05 },
    [whole, on, room, lit],
  );
  const sky = inRooms && lit ? 'day' : 'night';
  const still = whole ? '/house/still-night.webp' : on === 1 ? `/house/${room}-${lit ? 'after' : 'before'}.webp` : '/house/attic-still.webp';

  /* ---------- which screen we are on ---------- */
  useEffect(() => {
    const els = [...stepsRef.current!.children] as HTMLElement[];
    let raf = 0;
    const read = () => {
      raf = 0;
      const h = window.innerHeight;
      const line = window.innerWidth <= 980 ? h * 0.72 : h * 0.55;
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
    <section aria-label="What I do" className={`tour ${inRooms ? 'on-day' : 'on-night'}`}>
      <div className="stage">
        <HouseView first shot={shot} of={whole ? 'all' : on === 1 ? 'pick' : 'room'} sky={sky} still={still} hover={hover} onFrame={onFrame} />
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
              onClick={() => s.to === '#rooms' && pick(s.id)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(s.id)}
              onPointerLeave={() => setHover(null)}
            >
              <span>{s.tag}</span>
            </Link>
          ))}
        </div>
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
            <div className="picks" data-fresh={fresh ? '' : undefined}>
              {ROOMS.map((r) => {
                const open = r.slug === room && !closed;
                const name = getCaseStudy(r.slug)?.name;
                return (
                  <details key={r.slug} name="rooms" open={open}>
                    <summary
                      aria-current={open || undefined}
                      onClick={(e: MouseEvent<HTMLElement>) => {
                        // React keeps one open; the browser would close the open one
                        e.preventDefault();
                        pick(r.slug, e.currentTarget);
                      }}
                    >
                      {r.need}
                    </summary>
                    <div className="tale">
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
                      <div className="tale-foot">
                        <Button size="sm" href={BOOKING_LINK} external>
                          {BOOKING_CALL_LABEL}
                        </Button>
                        <Link to={`/work/${r.slug}`} viewTransition className="link">
                          {r.slug === 'production-rescue' ? 'How I rescued it' : r.slug === 'slack-agents' ? 'How the agents were built' : `How ${name} was built`}
                        </Link>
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
