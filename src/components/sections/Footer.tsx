import { Link } from 'react-router-dom';
import { posts } from '@/lib/blog';
import { AUXON_URL, LINKS, RESUME_HREF, RESUME_LABEL } from '@/lib/site';

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

export default function Footer() {
  return (
    <footer className="on-night !bg-night-2">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-2 py-6">
        <span className="soft">&copy; {new Date().getFullYear()} Zeeshan Hameed</span>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          <Link to="/work" className="nav-link">Work</Link>
          {posts.length > 0 && <Link to="/blog" className="nav-link">Notes</Link>}
          <Link to="/about" className="nav-link">About</Link>
          <a href={RESUME_HREF} {...ext} className="nav-link">{RESUME_LABEL}</a>
          <a href={LINKS.github} {...ext} className="nav-link">GitHub</a>
          <a href={LINKS.linkedin} {...ext} className="nav-link">LinkedIn</a>
          <a href={LINKS.upwork} {...ext} className="nav-link">Upwork</a>
          <a href={AUXON_URL} {...ext} className="nav-link">Auxon AI</a>
        </nav>
      </div>
    </footer>
  );
}
