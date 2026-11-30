import { Link } from 'react-router-dom';
import Seo from '@/components/Seo';
import { ArrowRight } from '@/components/ui/Icons';

const NotFound = () => (
  <div className="mx-auto min-h-[60vh] w-full max-w-wrap px-5 pb-24 pt-14 sm:px-6 sm:pt-[72px]">
    <Seo title="Page not found | Zeeshan Hameed" description="This page does not exist." path="/404" noindex />
    <p className="m-0 text-[15px] font-semibold text-ink-2">404</p>
    <h1 className="t-title m-0 mt-2">Page not found</h1>
    <p className="m-0 mt-4 text-[20px] leading-[1.5] text-ink-2">That address does not lead anywhere on this site.</p>
    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
      <Link
        to="/work"
        className="press inline-flex min-h-[56px] items-center gap-2 rounded-full bg-ink px-7 text-[18px] font-semibold text-paper no-underline hov:bg-ink-2"
      >
        See the work
        <ArrowRight />
      </Link>
      <Link to="/" className="inline-flex min-h-[44px] items-center font-semibold">
        Home
      </Link>
    </div>
  </div>
);

export default NotFound;
