import { Link } from 'react-router-dom';
import { QUESTIONS } from '@/lib/story';

export default function Questions() {
  return (
    <section aria-labelledby="questions-heading" className="on-day py-[clamp(44px,7vw,116px)]">
      <div className="wrap grid gap-x-[clamp(32px,5vw,96px)] gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <h2 id="questions-heading" className="t2">
          Common questions
        </h2>
        <div className="asks">
          {QUESTIONS.map((x) => (
            <details key={x.q} name="questions">
              <summary className="t4">{x.q}</summary>
              <div className="max-w-[40em] pb-4">
                <p className="m-0 text-ink-2">{x.a}</p>
                <Link to={x.to} viewTransition={!x.to.startsWith('#')} className="link">
                  {x.link}
                </Link>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
