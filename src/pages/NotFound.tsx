import Seo from '@/components/Seo';
import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <section className="on-day">
      <Seo title="Page not found | Zeeshan Hameed" description="This page does not exist." path="/404" noindex />
      <div className="wrap grid min-h-[90svh] items-center gap-x-[clamp(32px,4.5vw,88px)] gap-y-10 pb-16 pt-[120px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h1 className="t1">There is nothing in this room</h1>
          <p className="lead soft mt-5">No page lives at this address. Here is the way back.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button tone="ink" to="/">
              Go to the home page
            </Button>
            <Button tone="line" to="/work">
              See the work
            </Button>
          </div>
        </div>
        <div className="room-pic">
          <img src="/house/empty-before.webp" alt="" width={1320} height={870} />
        </div>
      </div>
    </section>
  );
}
