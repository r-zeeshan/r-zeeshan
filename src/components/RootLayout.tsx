import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Navigation from '@/components/sections/Navigation';
import Footer from '@/components/sections/Footer';

export default function RootLayout() {
  return (
    <div className="relative">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {/* New pages open at the top, Back returns to where the reader was. Needs instant scrolling:
          do not add scroll-behavior: smooth to the html element. */}
      <ScrollRestoration />
      <Navigation />
      <main id="main" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
      <Analytics />
    </div>
  );
}
