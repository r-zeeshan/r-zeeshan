import { posts } from '@/lib/blog';
import { Link } from 'react-router-dom';
import { AUXON_URL, LINKS, RESUME_HREF, RESUME_LABEL } from '@/lib/site';

const linkClass = 'inline-flex min-h-[44px] items-center text-ink-2 underline underline-offset-4 hov:text-ink';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mx-auto w-full max-w-wrap px-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line pb-4 pt-3 text-[15px] text-ink-2">
        <span>&copy; {year} Zeeshan Hameed</span>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-4">
          <Link to="/work" className={linkClass}>Work</Link>
          {posts.length > 0 && <Link to="/blog" className={linkClass}>Notes</Link>}
          <Link to="/about" className={linkClass}>About</Link>
          <a href={RESUME_HREF} {...ext} className={linkClass}>{RESUME_LABEL}</a>
          <a href={LINKS.github} {...ext} className={linkClass}>GitHub</a>
          <a href={LINKS.linkedin} {...ext} className={linkClass}>LinkedIn</a>
          <a href={LINKS.upwork} {...ext} className={linkClass}>Upwork</a>
          <a href={AUXON_URL} {...ext} className={linkClass}>Auxon AI</a>
        </nav>
      </div>
    </footer>
  );
}
