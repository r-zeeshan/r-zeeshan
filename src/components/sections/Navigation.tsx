import { NavLink, Link, useLocation } from 'react-router-dom';
import { LogoMark } from '@/components/blueprint';
import { cn } from '@/lib/utils';
import { BOOKING_LABEL, BOOKING_LINK } from '@/lib/site';
import { posts } from '@/lib/blog';

// Notes shows only once blog.ts has a post.
const navItems = [
  { label: 'Work', to: '/work' },
  ...(posts.length > 0 ? [{ label: 'Notes', to: '/blog' }] : []),
  { label: 'About', to: '/about' },
];

// The mark, the links and the booking button. The name beside the mark shows on inner pages only:
// on the home page the hero already sets the name large. Below 640px it is the mark alone.
export default function Navigation() {
  const { pathname } = useLocation();
  const home = pathname === '/';
  return (
    <header className="mx-auto flex min-h-[72px] w-full max-w-wrap items-center justify-between gap-x-3 px-5 py-2 sm:min-h-[80px] sm:px-6">
      <Link to="/" aria-label="Zeeshan Hameed, home" className="flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-3 no-underline">
        <LogoMark size={34} />
        {!home && <span className="hidden text-[18px] font-bold leading-tight tracking-[-0.01em] sm:block">Zeeshan Hameed</span>}
      </Link>
      <nav aria-label="Primary" className="flex items-center gap-x-4 text-base font-medium sm:gap-x-7">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'inline-flex min-h-[44px] items-center text-ink-2 no-underline underline-offset-[6px] hov:text-ink hov:underline',
                isActive && 'font-semibold text-ink underline decoration-2',
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
        <a
          href={BOOKING_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="press inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full bg-ink px-4 font-semibold text-paper no-underline hov:bg-ink-2 sm:px-5"
        >
          {BOOKING_LABEL}
        </a>
      </nav>
    </header>
  );
}
