import React from 'react';
import { usePostHog } from '@posthog/react';
import { ArrowRight } from 'lucide-react';
import { PERSON } from '@/app/data/site';
import { PROJECTS, type Project } from '@/app/data/projects';
import { EXPERIENCE, PLANNED_POSTS, PRINCIPLES, PROOF_POINTS } from '@/app/data/profile';
import { RichText } from '@/app/components/RichText';

const eyebrow = 'font-mono text-sm text-[#FF8A3D] mb-2';
const h2 = 'font-sans font-bold text-3xl sm:text-4xl leading-tight tracking-[-0.01em] mb-10';
const card = 'bg-[#131316] border border-[#26262B] rounded-xl';
const primaryButton =
  'inline-flex items-center gap-2 bg-[#FF7A1F] text-[#0B0B0C] font-semibold px-5 py-3.5 rounded-lg hover:bg-[#FF8A3D] transition-colors';
const secondaryButton =
  'inline-flex items-center gap-2 border border-[#3A3A40] text-[#ECECEE] px-5 py-3.5 rounded-lg hover:border-[#FF8A3D] transition-colors';

function Hero() {
  const posthog = usePostHog();
  const featured = PROJECTS[0];

  return (
    <section className="flex flex-wrap gap-14 items-center pt-20 pb-16 sm:pt-24">
      <div className="flex-[1_1_520px] min-w-0">
        <p className="font-mono text-sm text-[#FF8A3D] mb-5">
          Backend developer · TypeScript &amp; Node.js · open to remote roles
        </p>
        <h1 className="font-sans font-bold text-4xl sm:text-5xl leading-[1.1] tracking-[-0.02em] mb-6">
          I build backend APIs that keep data consistent and failures visible.
        </h1>
        <p className="text-lg sm:text-[19px] text-[#B4B4BB] max-w-[600px] mb-8">
          I&apos;m {PERSON.name}, a backend developer at HIBARR Trading since December 2024. On my
          own projects I model data in Postgres, wrap multi-step writes in transactions and
          instrument services with OpenTelemetry, in TypeScript and Node.js.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href={featured.path}
            className={primaryButton}
            onClick={() =>
              posthog?.capture('hero_cta_clicked', { cta: 'case_study', href: featured.path })
            }
          >
            Read the {featured.title.split(' ')[0]} case study · {featured.caseStudy.readingMinutes}{' '}
            min
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="#contact"
            className={secondaryButton}
            onClick={() =>
              posthog?.capture('hero_cta_clicked', { cta: 'contact', href: '#contact' })
            }
          >
            Get in touch
          </a>
        </div>
      </div>

      <figure className={`${card} flex-[1_1_380px] min-w-0 p-6`}>
        <figcaption className="font-mono text-[13px] text-[#8C8C94] mb-4">
          fitloka-backend / migrations · order model
        </figcaption>
        <div className="flex flex-col gap-2.5 font-mono text-[13px] leading-[1.7]">
          <div className="border border-[#33333A] rounded-lg px-3.5 py-3">
            <b className="text-[#ECECEE]">orders</b>
            <br />
            <span className="text-[#B4B4BB]">
              userId → users <span className="text-[#FF8A3D]">RESTRICT</span>
              <br />
              status ENUM · totalAmount DECIMAL(12,2)
            </span>
          </div>
          <div className="text-center text-[#6B6B73]" aria-hidden="true">
            1 ─── n
          </div>
          <div className="border border-[#33333A] rounded-lg px-3.5 py-3">
            <b className="text-[#ECECEE]">order_items</b>
            <br />
            <span className="text-[#B4B4BB]">
              orderId → orders <span className="text-[#FF8A3D]">CASCADE</span>
              <br />
              productName, unitPrice <span className="text-[#7FD1A8]">snapshotted at checkout</span>
            </span>
          </div>
          <div className="text-center text-[#6B6B73]" aria-hidden="true">
            1 ─── n
          </div>
          <div className="border border-[#33333A] rounded-lg px-3.5 py-3">
            <b className="text-[#ECECEE]">payments</b>
            <br />
            <span className="text-[#B4B4BB]">
              status PENDING → COMPLETED | FAILED
              <br />
              transactionReference
            </span>
          </div>
        </div>
      </figure>
    </section>
  );
}

function ProofStrip() {
  return (
    <section
      aria-label="Proof points"
      className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-px bg-[#222226] border border-[#222226] rounded-xl overflow-hidden mb-24"
    >
      {PROOF_POINTS.map((point) => (
        <div key={point.label} className="bg-[#0F0F11] p-5">
          <div className="font-mono text-[28px] font-semibold text-[#ECECEE]">{point.value}</div>
          <div className="text-sm text-[#9A9AA2]">{point.label}</div>
        </div>
      ))}
    </section>
  );
}

function Principles() {
  return (
    <section aria-labelledby="how-title" className="mb-28">
      <p className={eyebrow}>How I work</p>
      <h2 id="how-title" className={h2}>
        Three things I check before I call an endpoint done
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
        {PRINCIPLES.map((principle) => (
          <article key={principle.title} className={`${card} p-7 flex flex-col gap-3.5`}>
            <h3 className="font-sans font-semibold text-[21px]">{principle.title}</h3>
            <p className="text-[#B4B4BB] text-base">
              <RichText text={principle.body} />
            </p>
            <a
              href={principle.href}
              className="text-[15px] text-[#FF8A3D] hover:text-[#FFB07A] mt-auto"
            >
              {principle.linkLabel} →
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

function CaseStudyCard({ project, featured }: { project: Project; featured?: boolean }) {
  const posthog = usePostHog();
  const track = () =>
    posthog?.capture('case_study_card_clicked', { project_slug: project.slug, featured });

  if (featured) {
    return (
      <a
        href={project.path}
        onClick={track}
        className={`${card} border-[#3A2A1F] hover:border-[#FF7A1F] transition-colors p-8 flex flex-wrap gap-6 justify-between text-[#ECECEE]`}
      >
        <div className="flex-[1_1_520px] min-w-0">
          <p className="font-mono text-[13px] text-[#9A9AA2] mb-2.5">{project.stack.join(' · ')}</p>
          <h3 className="font-sans font-semibold text-[26px] mb-2.5">{project.title}</h3>
          <p className="text-[#B4B4BB] text-base">{project.summary}</p>
        </div>
        <span className="self-center text-[#FF8A3D] font-semibold">
          Read case study · {project.caseStudy.readingMinutes} min →
        </span>
      </a>
    );
  }

  return (
    <article className={`${card} p-7 flex flex-col`}>
      <p className="font-mono text-[13px] text-[#9A9AA2] mb-2.5">{project.stack.join(' · ')}</p>
      <h3 className="font-sans font-semibold text-[22px] mb-2.5">
        <a href={project.path} onClick={track} className="hover:text-[#FF8A3D]">
          {project.title}
        </a>
      </h3>
      <p className="text-[#B4B4BB] text-base mb-4">{project.summary}</p>
      <div className="flex flex-wrap gap-5 text-[15px] mt-auto">
        <a href={project.path} onClick={track} className="text-[#FF8A3D] hover:text-[#FFB07A]">
          Case study · {project.caseStudy.readingMinutes} min →
        </a>
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#9A9AA2] hover:text-[#FF8A3D]"
          onClick={() =>
            posthog?.capture('project_link_clicked', {
              project_slug: project.slug,
              destination: 'github',
              href: project.githubUrl,
            })
          }
        >
          Code
        </a>
      </div>
    </article>
  );
}

function CaseStudies() {
  const [featured, ...rest] = PROJECTS;
  return (
    <section id="work" aria-labelledby="work-title" className="mb-28 scroll-mt-24">
      <p className={eyebrow}>Case studies</p>
      <h2 id="work-title" className={`${h2} !mb-3`}>
        What I built, why, and what I&apos;d change
      </h2>
      <p className="text-[#9A9AA2] mb-10 max-w-[760px]">
        Self-directed projects where I put what I was learning at work into a whole system of my
        own, then reviewed it as if someone else had written it.
      </p>
      <div className="flex flex-col gap-5">
        <CaseStudyCard project={featured} featured />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-5">
          {rest.map((project) => (
            <CaseStudyCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-title" className="mb-28 scroll-mt-24">
      <p className={eyebrow}>Experience</p>
      <h2 id="exp-title" className={h2}>
        Where I&apos;ve worked
      </h2>
      <ol className="list-none border-l border-[#2E2E34] flex flex-col gap-9">
        {EXPERIENCE.map((item) => (
          <li key={item.title} className="pl-7">
            <p className="font-mono text-[13px] text-[#9A9AA2] mb-1">{item.when}</p>
            <h3 className="font-sans font-semibold text-xl mb-1.5">{item.title}</h3>
            <p className="text-[#B4B4BB] text-base max-w-[760px]">{item.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Writing() {
  return (
    <section id="writing" aria-labelledby="writing-title" className="mb-28 scroll-mt-24">
      <p className={eyebrow}>Writing · FYI</p>
      <h2 id="writing-title" className={`${h2} !mb-3`}>
        Notes from my own code reviews
      </h2>
      <p className="text-[#9A9AA2] mb-8">
        First posts in progress.{' '}
        <a href="/fyi/" className="text-[#FF8A3D]">
          See FYI →
        </a>
      </p>
      <ul className="list-none grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
        {PLANNED_POSTS.map((post, index) => (
          <li
            key={post.title}
            className={`border-t-2 pt-4 ${index === 0 ? 'border-[#FF7A1F]' : 'border-[#33333A]'}`}
          >
            <h3 className="font-sans font-semibold text-lg mb-1.5">{post.title}</h3>
            <p className="text-[#9A9AA2] text-[15px]">{post.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contact() {
  const posthog = usePostHog();
  const links = [
    { label: PERSON.email, href: `mailto:${PERSON.email}`, primary: true },
    { label: 'GitHub', href: PERSON.profiles.github },
    { label: 'LinkedIn', href: PERSON.profiles.linkedin },
  ];

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className={`${card} rounded-2xl p-8 sm:p-12 mb-16 flex flex-wrap gap-8 items-center justify-between scroll-mt-24`}
    >
      <div className="flex-[1_1_460px] min-w-0">
        <h2 id="contact-title" className="font-sans font-bold text-3xl leading-tight mb-2.5">
          Hiring for a backend role?
        </h2>
        <p className="text-[#B4B4BB]">
          I&apos;m open to remote junior and mid-level backend roles, contract or permanent. Email
          is fastest.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            {...(link.primary ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
            className={link.primary ? primaryButton : secondaryButton}
            onClick={() =>
              posthog?.capture('contact_method_clicked', { method: link.label, href: link.href })
            }
          >
            {link.label}
          </a>
        ))}
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <div className="max-w-[1120px] mx-auto px-6">
      <Hero />
      <ProofStrip />
      <Principles />
      <CaseStudies />
      <Experience />
      <Writing />
      <Contact />
    </div>
  );
}
