import Seo from '@/components/Seo';
import { Button } from '@/components/blueprint';
import Quote from '@/components/Quote';
import { External } from '@/components/ui/Icons';
import { quotes } from '@/lib/testimonials';
import GetInTouch from '@/components/sections/GetInTouch';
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
    title: 'Healthcare and clinical AI.',
    body: 'Clinical notes, patient reports, patient apps and EMR integration, including EMRs that have no API.',
  },
  {
    title: 'AI agents for your team.',
    body: 'Agents that work inside the tools your team already uses, with permissions in code and a person approving what ships.',
  },
  {
    title: 'AI products on web, desktop and mobile.',
    body: 'New builds, or AI added to the product you already have, taken to production and kept running on the cloud.',
  },
];

export default function About() {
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

      <section className="mx-auto grid w-full max-w-wrap items-end gap-8 px-5 pt-4 sm:px-6 sm:pt-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
        <header className="pb-2 lg:pb-12">
          <h1 className="t-title m-0">I build clinical AI and AI agents, and run them in production.</h1>
          <p className="m-0 mt-6 max-w-[40rem] text-[19px] leading-[1.55] text-ink-2 sm:text-[21px]">
            I&apos;m Zeeshan Hameed, an AI engineer with a B.S. in Artificial Intelligence. I was lead
            engineer on clinical AI platforms for doctors in Korea, including the Windows desktop
            agent that writes their notes into EMRs with no API. For the same client I built the
            DietTalk app and doctor portal, and two AI agents the team used from Slack.
          </p>
        </header>
        <figure className="m-0 flex justify-center overflow-hidden rounded-t-[28px] bg-sunk pt-7">
          <img src="/profile-cutout.webp" alt="Zeeshan Hameed" width={877} height={804} className="block h-auto w-full max-w-[480px]" />
        </figure>
      </section>
      <div aria-hidden="true" className="h-1.5 bg-band" />

      <div className="mx-auto flex w-full max-w-wrap flex-col gap-[72px] px-5 pb-10 pt-[72px] sm:px-6">
        <section aria-labelledby="hired-heading">
          <h2 id="hired-heading" className="h-sec">What I get hired for</h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {hired.map((h) => (
              <article key={h.title} className="flex flex-col gap-2 rounded-card bg-surface px-[26px] py-6 shadow-card">
                <h3 className="text-[19px] font-bold leading-[1.3] tracking-[-0.01em]">{h.title}</h3>
                <p className="m-0 text-[16px] leading-[1.6] text-ink-2">{h.body}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <section aria-labelledby="production-heading">
            <h2 id="production-heading" className="h-sec">Demo and production</h2>
            <div className="mt-4 flex flex-col gap-3.5 leading-[1.65] text-ink-2">
              <p className="m-0">
                A prototype shows that an idea can work. A product has to keep working when real
                users arrive, the data is messy, and a provider is down at an inconvenient moment.
              </p>
              <p className="m-0">
                That second part is where most of my time goes: auth, payments, security, edge cases,
                and what the system does when something fails. It is the difference between
                something that demos well and something a team can rely on.
              </p>
            </div>
          </section>
          <section aria-labelledby="accountable-heading">
            <h2 id="accountable-heading" className="h-sec">Who is accountable</h2>
            <p className="m-0 mt-4 leading-[1.65] text-ink-2">
              When you work with me there is a named person accountable for what ships, not a
              rotating cast and not a black box. I tell you what is hard, what is risky, and what I
              would not do. If something needs a specialist I am not, I say so.
            </p>
          </section>
        </div>

        <section aria-labelledby="stack-heading">
          <h2 id="stack-heading" className="h-sec">What I work with</h2>
          <dl className="m-0 mt-6 max-w-[52rem] rounded-card bg-surface py-2 shadow-card">
            {stack.map((s, i) => (
              <div key={s.layer} className={`grid gap-x-6 gap-y-1 px-6 py-4 sm:grid-cols-[15rem_minmax(0,1fr)] ${i > 0 ? 'border-t border-line' : ''}`}>
                <dt className="text-[15px] font-semibold text-ink-2">{s.layer}</dt>
                <dd className="m-0 font-medium">{s.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="flex flex-wrap items-start gap-x-16 gap-y-10">
          <section aria-labelledby="background-heading" className="flex min-w-0 flex-[5_1_340px] flex-col gap-4">
            <h2 id="background-heading" className="h-sec">Background</h2>
            <p className="m-0 leading-[1.65] text-ink-2">
              B.S. in Artificial Intelligence. Top Rated Plus on Upwork with a 100% Job Success
              score. Founder of Auxon AI. I am based in Pakistan and work remotely.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button to="/work">See the work</Button>
              <a href={RESUME_HREF} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1 font-semibold">
                {RESUME_LABEL}
                <External />
              </a>
            </div>
          </section>
          {danny && <Quote q={danny} className="flex-[7_1_460px]" />}
        </div>
      </div>

      <GetInTouch />
    </>
  );
}
