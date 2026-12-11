import React from 'react';
import { PERSON } from '@/app/data/site';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#222226]">
      <div className="max-w-[1120px] mx-auto px-6 py-8 flex flex-wrap gap-x-8 gap-y-3 justify-between font-mono text-[13px] text-[#8C8C94]">
        <p>
          © {year} {PERSON.name} · damtowise.xyz
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 list-none">
          <li>
            <a href="/#work" className="hover:text-[#FF8A3D]">
              Case studies
            </a>
          </li>
          <li>
            <a href="/fyi/" className="hover:text-[#FF8A3D]">
              FYI
            </a>
          </li>
          <li>
            <a href="/old/" className="hover:text-[#FF8A3D]">
              Previous site
            </a>
          </li>
          <li>
            <a href={`mailto:${PERSON.email}`} className="hover:text-[#FF8A3D]">
              {PERSON.email}
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
