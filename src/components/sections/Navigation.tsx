import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Mark from '@/components/ui/Mark';
import { BOOKING_LABEL, BOOKING_LINK, RESUME_HREF } from '@/lib/site';
import { posts } from '@/lib/blog';

// The blog shows only once blog.ts has a post.
const navItems = [
  { label: 'Work', to: '/work' },
  ...(posts.length > 0 ? [{ label: 'Blog', to: '/blog' }] : []),
  { label: 'About', to: '/about' },
];

/** True once the reader has scrolled well into the page and turns back up. */
function useReturning() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const go = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setOn(y < last && y > 500);
      last = y;
    };
    window.addEventListener('scroll', go, { passive: true });
    return () => window.removeEventListener('scroll', go);
  }, []);
  return on;
}

// Sits on top of the page's first section and comes back as a dark bar when the reader scrolls up.
// The home page and About open at night; every other page opens by day.
// On phones the links are behind a Menu button; the booking button always shows.
export default function Navigation() {
  const { pathname } = useLocation();
  const night = pathname === '/' || pathname.startsWith('/about');
  const float = useReturning();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    // a tap or the Tab key that lands anywhere else closes it
    const away = (e: Event) => !menu.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', away);
    document.addEventListener('focusin', away);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('focusin', away);
    };
  }, [open]);

  const shut = () => setOpen(false);
  return (
    <header
      className="site-head"
      data-night={night || float ? '' : undefined}
      data-float={float ? '' : undefined}
    >
      <div className="wrap row">
        <Link to="/" viewTransition aria-label="Zeeshan Hameed, home" className="nav-link min-w-[44px] gap-3 !no-underline">
          <Mark size={40} />
          <span className="hidden text-[19px] font-bold sm:block">Zeeshan Hameed</span>
        </Link>
        <nav aria-label="Primary">
          <div ref={menu} className="menu">
            <button ref={button} type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-links" onClick={() => setOpen(!open)}>
              Menu
              <i aria-hidden="true" />
            </button>
            <div id="menu-links" className="menu-links" data-open={open ? '' : undefined}>
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} viewTransition className="nav-link" onClick={shut}>
                  {item.label}
                </NavLink>
              ))}
              <a href={RESUME_HREF} target="_blank" rel="noopener noreferrer" className="nav-link" onClick={shut}>
                Resume
              </a>
            </div>
          </div>
          <Button size="sm" tone={night || float ? 'lamp' : 'ink'} href={BOOKING_LINK} external>
            {BOOKING_LABEL}
          </Button>
        </nav>
      </div>
    </header>
  );
}
