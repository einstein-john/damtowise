import React from 'react';
import { usePostHog } from '@posthog/react';
import { Github, Linkedin } from './BrandIcons';
import { PERSON } from '@/app/data/site';

/**
 * Site header. Every destination is a real anchor so crawlers can follow the
 * internal link graph from any page, with or without JavaScript.
 */
const NAV_ITEMS = [
  { label: 'Case studies', href: '/#work' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Writing', href: '/fyi/' },
  { label: 'Contact', href: '/#contact' },
];

export function SiteHeader() {
  const posthog = usePostHog();

  return (
    <header className="sticky top-0 z-40 border-b border-[#222226] bg-[#0B0B0C]/90 backdrop-blur-sm">
      <div className="max-w-[1120px] mx-auto px-6 min-h-16 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <a
          href="/"
          className="font-mono font-semibold text-base text-[#ECECEE] hover:text-[#FF8A3D] transition-colors"
          aria-label={`${PERSON.name}, home`}
          onClick={() => posthog?.capture('header_brand_clicked')}
        >
          einstein<span className="text-[#FF8A3D]">.</span>john
        </a>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1 list-none text-[15px]">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-[#B4B4BB] hover:text-[#FF8A3D] transition-colors"
                  onClick={() =>
                    posthog?.capture('header_nav_clicked', { label: item.label, href: item.href })
                  }
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="hidden sm:flex items-center gap-2">
            <a
              href={PERSON.profiles.github}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 inline-flex items-center justify-center border border-[#3A3A40] rounded-lg text-[#B4B4BB] hover:border-[#FF8A3D] hover:text-[#FF8A3D] transition-colors"
              aria-label="GitHub profile"
              onClick={() => posthog?.capture('header_social_clicked', { platform: 'GitHub' })}
            >
              <Github className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href={PERSON.profiles.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 inline-flex items-center justify-center border border-[#3A3A40] rounded-lg text-[#B4B4BB] hover:border-[#FF8A3D] hover:text-[#FF8A3D] transition-colors"
              aria-label="LinkedIn profile"
              onClick={() => posthog?.capture('header_social_clicked', { platform: 'LinkedIn' })}
            >
              <Linkedin className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
