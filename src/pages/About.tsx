import Seo from '@/components/Seo';
import Quote from '@/components/Quote';
import Button from '@/components/ui/Button';
import { useSwipe } from '@/components/ui/useSwipe';
import Ask from '@/components/sections/Ask';
import { quotes } from '@/lib/testimonials';
import { personGraph, DEFAULT_OG_ALT } from '@/lib/seo';
import { RESUME_HREF, RESUME_LABEL } from '@/lib/site';

// Grouped by layer, from the stack Zeeshan works across.
const stack = [
  { layer: 'AI layer', items: 'OpenAI, Claude, Gemini, LangChain' },
  { layer: 'Backend', items: 'Python, FastAPI, PostgreSQL, Supabase, Firebase' },
  { layer: 'Web', items: 'React, Next.js' },
  { layer: 'Mobile', items: 'Flutter' },
  { layer: 'Desktop', items: 'Electron, C#/.NET, Windows UI Automation' },
  { layer: 'Payments and infrastructure', items: 'Stripe, AWS, Docker' },
];

// "What I get hired for": the three lanes of the Dec 17 2026 positioning.
const hired = [
  {
    title: 'Healthcare and clinical AI',
    body: 'Clinical notes, patient reports, patient apps and EMR integration, including EMRs that have no API.',
  },
  {
    title: 'AI agents for your team',
    body: 'Agents that work inside the tools your team already uses, with permissions in code and a person approving what ships.',
  },
  {
    title: 'AI products on web, desktop and mobile',
    body: 'New builds, or AI added to the product you already have, taken to production and kept running on the cloud.',
  },
];

// What went wrong in real products and what changed. Never say which client or product it was.
const broke = [
  {
    title: 'It greeted people who had said nothing',
    body: 'An AI speech engine wrote the same greeting every time the room went quiet. I remove it from the transcript and never cut the recording, so nothing a person says is lost.',
  },
  {
    title: 'The newest tab won',
    body: 'Someone had several records open in different tabs, and the last one opened wrote over the others. I fixed how each tab knows its own record, and now I test the whole journey, not one screen at a time.',
  },
  {
    title: 'I made people write like a form',
    body: 'I asked a team to write requests to an AI agent in a strict order, and the first real ones got no answer. Now it reads them the way people write, and asks when something is missing.',
  },
];

export default function About() {
  const row = useSwipe<HTMLUListElement>();
  // One review on this page: Danny L (Medisoom), shown in full.
  const danny = quotes.find((q) => q.author === 'Danny L');
  return (
    <>
      <Seo
        title="About Zeeshan Hameed | AI Engineer"
        description="I'm Zeeshan Hameed, an AI engineer with a B.S. in Artificial Intelligence. I build clinical AI and AI agents, and run them in production on web, desktop, mobile and cloud."
        path="/about"
        ogType="profile"
        ogImageAlt={DEFAULT_OG_ALT}
        jsonLd={personGraph()}
      />

      <div className="on-night overflow-hidden">
        <div className="wrap grid items-end gap-x-[clamp(24px,4vw,80px)] pt-[clamp(110px,15vh,170px)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <header className="pb-[clamp(36px,6vw,96px)]">
            <h1 className="t1">I build clinical AI and AI agents, and run them in production.</h1>
            <p className="lead soft mt-8 max-w-[34em]">
              I&apos;m Zeeshan Hameed, an AI engineer. I was lead engineer on
              clinical AI platforms for doctors in Korea, including the Windows desktop agent that writes their notes
              into EMRs with no API. For the same client I led the DietTalk app and doctor portal, and built two
              AI agents the team used from Slack.
            </p>
          </header>
          <div className="lit-window">
            <img src="/profile-cutout.webp" alt="Zeeshan Hameed" width={877} height={804} />
          </div>
        </div>
      </div>

      <section aria-labelledby="hired-heading" className="wrap py-[clamp(44px,7vw,116px)]">
        <h2 id="hired-heading" className="t2">
          What I get hired for
        </h2>
        <div className="mt-[clamp(28px,3vw,52px)] flex flex-col gap-[clamp(26px,2.6vw,42px)]">
          {hired.map((h) => (
            <article key={h.title} className="grid gap-x-[clamp(32px,5vw,96px)] gap-y-3 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
              <h3 className="t3">{h.title}</h3>
              <p className="m-0 max-w-[32em] text-[clamp(18px,1.4vw,22px)] leading-[1.5] text-ink-2">{h.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="broke-heading" className="on-night !bg-night-2 py-[clamp(44px,7vw,116px)]">
        <div className="wrap">
          <h2 id="broke-heading" className="t2">
            Things that broke, and what I changed
          </h2>
          <ul ref={row} className="limits swipe" data-cols="3">
            {broke.map((b) => (
              <li key={b.title}>
                <h3 className="t4">{b.title}</h3>
                <p className="soft mb-0 mt-3">{b.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="wrap grid gap-x-[clamp(32px,6vw,120px)] gap-y-16 py-[clamp(44px,7vw,116px)] lg:grid-cols-2">
        <section aria-labelledby="stack-heading">
          <h2 id="stack-heading" className="t3">
            What I work with
          </h2>
          <dl className="m-0 mt-8 flex flex-col gap-5">
            {stack.map((s) => (
              <div key={s.layer}>
                <dt className="small text-ink-2">{s.layer}</dt>
                <dd className="m-0 text-[clamp(19px,1.5vw,23px)] font-semibold leading-[1.3]">{s.items}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="background-heading">
          <h2 id="background-heading" className="t3">
            Background
          </h2>
          <p className="mb-0 mt-8 max-w-[34em] text-ink-2">
            B.S. in Artificial Intelligence. Top Rated Plus on Upwork with a 100% Job Success score. Founder of Auxon AI. I
            am based in Pakistan and work remotely.
          </p>
          <p className="mb-0 mt-4 max-w-[34em] text-ink-2">
            When you work with me, I am the person who answers for what ships. If something needs a specialist I am not, I say so.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Button tone="ink" to="/work">
              See the work
            </Button>
            <a href={RESUME_HREF} target="_blank" rel="noopener noreferrer" className="link">
              {RESUME_LABEL}
            </a>
          </div>
        </section>
      </div>

      {danny && (
        <div className="bg-white">
          <div className="wrap py-[clamp(42px,6vw,100px)]">
            <Quote q={danny} className="max-w-[52rem]" />
          </div>
        </div>
      )}

      <Ask />
    </>
  );
}
