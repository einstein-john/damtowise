import React from 'react';
import { SiteHeader } from './SiteHeader';
import { Footer } from './Footer';
import { ContactModal } from './ContactModal';
import { OldHomePage } from './OldHomePage';

/**
 * The portfolio exactly as it was before the 2026 redesign, served at /old/.
 * It keeps its own header, footer and contact modal so nothing in the new
 * design can change it. Its data is frozen in this folder (projects.ts,
 * person.ts, tech.ts).
 */
export function OldSite() {
  const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-black text-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:bg-[#ff6600] focus:text-black focus:rounded-lg"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main">
        <OldHomePage onContact={() => setIsContactModalOpen(true)} />
      </main>
      <Footer />
      <ContactModal isOpen={isContactModalOpen} onClose={() => setIsContactModalOpen(false)} />
    </div>
  );
}
