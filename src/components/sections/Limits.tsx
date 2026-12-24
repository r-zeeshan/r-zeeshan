import { Link } from 'react-router-dom';
import { useSwipe } from '@/components/ui/useSwipe';
import { LIMITS } from '@/lib/story';

/** What the software refuses to do: the question behind most doubts about AI, answered from real projects. */
export default function Limits() {
  const row = useSwipe<HTMLUListElement>();
  return (
    <section aria-labelledby="limits-heading" className="on-night !bg-night-2 py-[clamp(44px,7vw,116px)]">
      <div className="wrap">
        <h2 id="limits-heading" className="t2">
          Four things my software will not do
        </h2>
        <ul ref={row} className="limits swipe">
          {LIMITS.map((l) => (
            <li key={l.wont}>
              <h3 className="t3">{l.wont}</h3>
              <p className="soft mb-0 mt-3">{l.how}</p>
              <Link to={l.to} viewTransition className="link mt-1">
                {l.from}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
