import React from 'react';
import { DocumentHead } from '@/app/components/DocumentHead';
import { SiteHeader } from '@/app/components/SiteHeader';
import { Footer } from '@/app/components/Footer';
import { HomePage } from '@/app/pages/HomePage';
import { ProjectPage } from '@/app/pages/ProjectPage';
import { FyiPage } from '@/app/pages/FyiPage';
import { NotFoundPage } from '@/app/pages/NotFoundPage';
import { OldSite } from '@/app/legacy/OldSite';
import { OLD_HOME_PATH } from '@/app/data/routes';
import { projectByPath } from '@/app/data/projects';
import { useRoute } from '@/app/lib/router';

/**
 * Chrome shared by every route lives here so pages only supply their own
 * content. The pre-redesign site at /old/ brings its own chrome.
 */
export default function App() {
  const { meta, isNotFound } = useRoute();

  if (meta?.path === OLD_HOME_PATH) {
    return (
      <>
        <DocumentHead meta={meta} />
        <OldSite />
      </>
    );
  }

  const project = meta ? projectByPath(meta.path) : undefined;

  let page: React.ReactNode;
  if (isNotFound || !meta) page = <NotFoundPage />;
  else if (project) page = <ProjectPage project={project} route={meta} />;
  else if (meta.path === '/fyi/') page = <FyiPage />;
  else page = <HomePage />;

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#ECECEE] font-sans">
      <DocumentHead meta={meta} />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:bg-[#FF7A1F] focus:text-black focus:rounded-lg"
      >
        Skip to content
      </a>

      <SiteHeader />
      <main id="main">{page}</main>
      <Footer />
    </div>
  );
}
