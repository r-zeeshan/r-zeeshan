import { useEffect, useRef, useState } from 'react';
import type { House, Shot } from './House';
import type { RoomId } from './world';
import { DAY, NIGHT } from './sky';
import { cn } from '@/lib/utils';

interface Props {
  shot: Shot;
  /** The box to frame the subject in, as laid out by the `.view` rules in index.css. */
  of: 'all' | 'pick' | 'room' | 'yours';
  sky: 'night' | 'day';
  /** Shown until the live house is ready, and instead of it when WebGL is not available. */
  still: string;
  /** The still is the largest thing on the first screen. */
  first?: boolean;
  only?: RoomId[];
  words?: string;
  hover?: RoomId | null;
  onFrame?: (at: (id: RoomId) => { x: number; y: number; w: number; h: number }) => void;
}

/**
 * The live house, filling its positioned parent. Decorative: whatever it shows is also in the text
 * beside it. three.js is loaded only when this comes near the screen.
 */
export default function HouseView({ shot, of, sky, still, first, only, words, hover, onFrame }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const house = useRef<House | null>(null);
  const [ready, setReady] = useState(false);
  const now = useRef({ shot, sky, onFrame, words, hover });
  now.current = { shot, sky, onFrame, words, hover };

  const place = () => {
    const c = canvas.current;
    const v = view.current;
    if (!c || !v) return;
    const a = c.getBoundingClientRect();
    const b = v.getBoundingClientRect();
    const box = { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
    house.current?.setSky(now.current.sky === 'day' ? 1 : 0);
    house.current?.aim(now.current.shot, box);
  };

  useEffect(() => {
    const el = canvas.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gone = false;
    let h: House | null = null;
    let near = false;
    let started = false;

    const start = async () => {
      try {
        const [{ House: Engine }] = await Promise.all([import('./House'), document.fonts?.load("40px 'Young Serif'")]);
        if (gone) return;
        h = new Engine(el, {
          night: NIGHT,
          day: DAY,
          reduced,
          only,
          onReady: () => {
            if (gone) return;
            h!.resize();
            place();
            h!.say(now.current.words ?? '');
            h!.jump();
            setReady(true);
          },
          onFrame: (at) => now.current.onFrame?.(at),
        });
        house.current = h;
        h.show(near);
      } catch {
        // no WebGL: the still stays
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near && !started) {
          started = true;
          // the page first, then the house
          const go = () => (window.requestIdleCallback ?? window.setTimeout)(() => void (gone || start()));
          if (document.readyState === 'complete') go();
          else window.addEventListener('load', go, { once: true });
        }
        house.current?.show(near);
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(el);
    const ro = new ResizeObserver(() => {
      h?.resize();
      place();
    });
    ro.observe(el);
    if (view.current) ro.observe(view.current);
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') h?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', move, { passive: true });
    const lost = () => setReady(false);
    el.addEventListener('webglcontextlost', lost);
    place();
    return () => {
      gone = true;
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', move);
      el.removeEventListener('webglcontextlost', lost);
      h?.destroy();
      house.current = null;
    };
    // the engine is made once; everything that changes goes through the effects below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

   
  useEffect(place, [shot, sky, of]);
  useEffect(() => house.current?.say(words ?? ''), [words]);
  useEffect(() => house.current?.highlight(hover ?? null), [hover]);

  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div ref={view} className="view" data-of={of}>
        <img src={still} alt="" loading={first ? 'eager' : 'lazy'} {...(first ? { fetchpriority: 'high' } : {})} className={cn('house-still', ready && 'opacity-0')} />
      </div>
      <canvas ref={canvas} className="house-canvas" data-ready={ready ? '' : undefined} />
    </div>
  );
}
