import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/app/components/Breadcrumbs';
import { ROUTES } from '@/app/data/routes';
import { PLANNED_POSTS } from '@/app/data/profile';

/**
 * FYI placeholder.
 *
 * The blog has no published posts yet, so this page does one job honestly:
 * it says what is being written and sends the visitor to the case studies the
 * posts come from. It ships `noindex` (see FYI_HAS_POSTS in data/routes.ts)
 * until there is article content to rank for.
 */
export function FyiPage() {
  // Same array the BreadcrumbList JSON-LD is generated from.
  const route = ROUTES.find((entry) => entry.path === '/fyi/');

  return (
    <>
      {route?.breadcrumb && <Breadcrumbs crumbs={route.breadcrumb} />}

      <div className="max-w-[1120px] mx-auto px-6 pt-14 pb-24">
        <section aria-labelledby="fyi-title" className="max-w-[760px] mb-16">
          <p className="font-mono text-sm text-[#FF8A3D] mb-4">Currently being written</p>
          <h1
            id="fyi-title"
            className="font-sans font-bold text-4xl sm:text-5xl tracking-[-0.02em] mb-5"
          >
            FYI
          </h1>
          <p className="text-lg text-[#B4B4BB] mb-3">
            Notes from reviewing my own backend code: the decisions, the bugs I found, and how I
            fixed them.
          </p>
          <p className="text-[#9A9AA2] mb-8">
            Nothing is published yet. Each post below grows out of one of the case studies.
          </p>
          <a
            href="/#work"
            className="inline-flex items-center gap-2 bg-[#FF7A1F] text-[#0B0B0C] font-semibold px-5 py-3.5 rounded-lg hover:bg-[#FF8A3D] transition-colors"
          >
            Read the case studies
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </section>

        <section aria-labelledby="fyi-topics-title">
          <h2 id="fyi-topics-title" className="font-sans font-bold text-2xl mb-8">
            First posts
          </h2>
          <ul className="list-none grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
            {PLANNED_POSTS.map((post) => (
              <li key={post.title} className="border-t-2 border-[#33333A] pt-4">
                <h3 className="font-sans font-semibold text-lg mb-1.5">{post.title}</h3>
                <p className="text-[#9A9AA2] text-[15px]">{post.body}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
