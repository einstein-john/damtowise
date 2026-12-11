import React from 'react';
import { usePostHog } from '@posthog/react';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/app/components/Breadcrumbs';
import { RichText } from '@/app/components/RichText';
import { PERSON } from '@/app/data/site';
import { nextProject, type CaseStudySection, type Project } from '@/app/data/projects';
import type { RouteMeta } from '@/app/data/routes';

function Section({ section, index }: { section: CaseStudySection; index: number }) {
  const number = String(index + 1).padStart(2, '0');
  return (
    <section
      id={section.id}
      data-case-study-section={section.id}
      aria-labelledby={`${section.id}-title`}
      className={`mb-16 scroll-mt-24 ${
        section.highlight ? 'bg-[#131316] border border-[#3A2A1F] rounded-2xl p-6 sm:p-8' : ''
      }`}
    >
      <h2 id={`${section.id}-title`} className="font-sans font-bold text-[28px] leading-tight mb-4">
        <span className="font-mono text-[#FF8A3D] text-lg mr-3">{number}</span>
        {section.heading}
      </h2>

      {section.paragraphs?.map((paragraph) => (
        <p key={paragraph} className="text-[#C8C8CE] mb-4">
          <RichText text={paragraph} />
        </p>
      ))}

      {section.flow && (
        <ol
          aria-label="Flow"
          className="list-none flex flex-wrap items-center gap-2 font-mono text-sm my-5"
        >
          {section.flow.map((step, stepIndex) => (
            <li key={step} className="flex items-center gap-2">
              {stepIndex > 0 && (
                <span className="text-[#6B6B73]" aria-hidden="true">
                  →
                </span>
              )}
              <span className="border border-[#33333A] rounded-lg px-3.5 py-2.5">{step}</span>
            </li>
          ))}
        </ol>
      )}

      {section.cards && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-4 my-6">
          {section.cards.map((item) => (
            <div key={item.title} className="bg-[#131316] border border-[#26262B] rounded-xl p-5">
              <h3 className="font-sans font-semibold text-[17px] mb-2">{item.title}</h3>
              <p className="text-[#B4B4BB] text-[15px]">
                <RichText text={item.body} />
              </p>
            </div>
          ))}
        </div>
      )}

      {section.code && (
        <figure className="my-6">
          <pre className="font-mono text-sm leading-relaxed bg-[#131316] border border-[#26262B] rounded-xl p-5 overflow-x-auto text-[#D8D8DD]">
            <code>{section.code.source}</code>
          </pre>
          <figcaption className="font-mono text-[13px] text-[#8C8C94] mt-2">
            {section.code.caption}
          </figcaption>
        </figure>
      )}

      {section.bullets && (
        <ul className="list-disc pl-6 text-[#C8C8CE] flex flex-col gap-3 marker:text-[#6B6B73]">
          {section.bullets.map((bullet) => (
            <li key={bullet}>
              <RichText text={bullet} />
            </li>
          ))}
        </ul>
      )}

      {section.after?.map((paragraph) => (
        <p key={paragraph} className="text-[#C8C8CE] mt-4">
          <RichText text={paragraph} />
        </p>
      ))}
    </section>
  );
}

/**
 * Reports which sections a reader actually reaches, so time-on-page can be
 * judged by depth rather than guessed from session length.
 */
function useSectionTracking(project: Project) {
  const posthog = usePostHog();

  React.useEffect(() => {
    posthog?.capture('case_study_opened', { project_slug: project.slug });
  }, [posthog, project.slug]);

  React.useEffect(() => {
    if (!posthog || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<string>();
    const sections = project.caseStudy.sections;
    const last = sections[sections.length - 1]?.id;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).dataset.caseStudySection;
          if (!id || seen.has(id)) continue;
          seen.add(id);
          posthog.capture('case_study_section_viewed', { project_slug: project.slug, section: id });
          if (id === last) posthog.capture('case_study_completed', { project_slug: project.slug });
        }
      },
      { threshold: 0.4 },
    );

    document
      .querySelectorAll<HTMLElement>('[data-case-study-section]')
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [posthog, project]);
}

export function ProjectPage({ project, route }: { project: Project; route: RouteMeta }) {
  const posthog = usePostHog();
  const { caseStudy } = project;
  const next = nextProject(project.slug);
  useSectionTracking(project);

  return (
    <>
      {route.breadcrumb && <Breadcrumbs crumbs={route.breadcrumb} />}

      <div className="max-w-[1120px] mx-auto px-6 flex flex-wrap gap-14">
        <aside aria-label="On this page" className="flex-[1_1_200px] pt-16">
          <div className="lg:sticky lg:top-24">
            <p className="font-mono text-[13px] text-[#8C8C94] mb-3">On this page</p>
            <ol className="list-none flex flex-col gap-2 font-mono text-sm">
              {caseStudy.sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="text-[#B4B4BB] hover:text-[#FF8A3D]">
                    {String(index + 1).padStart(2, '0')} {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <article className="flex-[999_1_640px] min-w-0 pt-14 pb-20 text-[17px] sm:text-lg leading-[1.7]">
          <p className="font-mono text-sm text-[#FF8A3D] mb-4">
            Case study · {caseStudy.readingMinutes} min read
          </p>
          <h1 className="font-sans font-bold text-4xl sm:text-[46px] leading-[1.12] tracking-[-0.02em] mb-5">
            {caseStudy.headline}
          </h1>
          <p className="text-lg sm:text-xl text-[#B4B4BB] mb-8">{caseStudy.intro}</p>

          <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,180px),1fr))] gap-px bg-[#222226] border border-[#222226] rounded-xl overflow-hidden mb-16 text-[15px]">
            {caseStudy.facts.map((fact) => (
              <div key={fact.label} className="bg-[#0F0F11] px-4 py-3.5">
                <dt className="text-[#8C8C94]">{fact.label}</dt>
                <dd>
                  {fact.label === 'Code' ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FF8A3D] hover:text-[#FFB07A]"
                      onClick={() =>
                        posthog?.capture('project_link_clicked', {
                          project_slug: project.slug,
                          destination: 'github',
                          href: project.githubUrl,
                        })
                      }
                    >
                      {fact.value}
                    </a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          {caseStudy.sections.map((section, index) => (
            <Section key={section.id} section={section} index={index} />
          ))}

          <nav
            aria-label="Next"
            className="flex flex-wrap gap-6 justify-between items-center border-t border-[#222226] pt-8"
          >
            <div>
              <p className="font-mono text-[13px] text-[#8C8C94]">Next case study</p>
              <a
                href={next.path}
                className="font-semibold text-xl text-[#FF8A3D] hover:text-[#FFB07A]"
                onClick={() =>
                  posthog?.capture('next_case_study_clicked', {
                    from: project.slug,
                    to: next.slug,
                  })
                }
              >
                {next.title} →
              </a>
            </div>
            <a
              href={`mailto:${PERSON.email}`}
              className="inline-flex items-center gap-2 bg-[#FF7A1F] text-[#0B0B0C] font-semibold px-5 py-3.5 rounded-lg hover:bg-[#FF8A3D] transition-colors"
              onClick={() =>
                posthog?.capture('contact_method_clicked', {
                  method: 'Email',
                  from: project.slug,
                })
              }
            >
              Talk to me about a backend role
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </nav>
        </article>
      </div>
    </>
  );
}
