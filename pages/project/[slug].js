import React from "react";
import Image from "next/image";
import Link from "next/link";
import ContainerBlock from "../../components/ContainerBlock";
import ContactBand from "../../components/ContactBand";
import ProjectCard from "../../components/ProjectCard";
import { ArrowRightIcon, ExternalIcon } from "../../components/Icons";
import { Mark, SectionHeading, TagList } from "../../components/ui";
import userData from "@constants/data";
import { toProjectSlug, findProjectBySlug } from "@lib/projectSlug";
import { normalizeImageSrc } from "@lib/projects";
import caseStudies from "@constants/caseStudies";
import { SITE_URL as siteUrl } from "@constants/site";

// Highlighter colour: blue for esports projects, green for Discord bots, and
// amber, the pen for websites and web apps, for everything else.
const penFor = ({ title, kind = "" }) => {
  if (kind.startsWith("Esports")) return "esports";
  if (/\bDiscord\b/.test(title)) return "discord";
  return "web";
};

// text-display, but never so large that the longest word is wider than a phone
// screen. Swedish compounds ("Robotklipparguiden") have no good place to break.
// 0.49em is a little more than the average letter in Familjen Grotesk bold
// takes up, and 2.5rem is the side padding of .wrap.
const titleSize = (title) => {
  const longest = Math.max(...title.split(/\s+/).map((word) => word.length));
  return `min(clamp(2.75rem, 7vw, 5.25rem), calc((100vw - 2.5rem) / ${(longest * 0.49).toFixed(2)}))`;
};

const ProjectPage = ({ project, caseStudy, related }) => {
  const slug = toProjectSlug(project.title);
  const description =
    caseStudy?.intro || project.blurb || `Learn more about ${project.title}.`;

  return (
    <ContainerBlock
      title={`${project.title} | Adam Peleback`}
      description={description}
      image={normalizeImageSrc(project.imgUrl)}
      type="article"
      // Pages with a real case-study write-up are indexed; the rest stay
      // thin and out of the index until they get one.
      robots={caseStudy ? "index, follow" : "noindex, follow"}
      structuredData={[
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Projects", item: `${siteUrl}/projects` },
            { "@type": "ListItem", position: 2, name: project.title, item: `${siteUrl}/project/${slug}` },
          ],
        },
        caseStudy && {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          url: project.link,
          description,
          image: `${siteUrl}${normalizeImageSrc(project.imgUrl)}`,
          creator: { "@type": "Person", name: "Adam Peleback", url: siteUrl },
        },
      ].filter(Boolean)}
    >
      <article className="wrap pb-16 pt-2 md:pb-24 md:pt-4">
        <header>
          <Link
            href="/projects"
            className="group -ml-1 inline-flex min-h-[2.75rem] items-center gap-2 px-1 text-body hover:text-ink"
          >
            <ArrowRightIcon className="h-4 w-4 rotate-180" />
            <span className="swipe">All projects</span>
          </Link>
          <h1
            className="mt-4 font-display text-display font-bold text-ink [overflow-wrap:anywhere] md:mt-6"
            style={{ fontSize: titleSize(project.title) }}
          >
            {project.title}
          </h1>
          {project.kind && (
            <p className="mt-3 text-lg text-muted">{project.kind}</p>
          )}
          <p className="mt-6 max-w-2xl text-lead text-body [text-wrap:pretty]">{description}</p>
        </header>

        <Image
          src={normalizeImageSrc(project.imgUrl)}
          alt={`${project.title} project screenshot`}
          width={1440}
          height={900}
          priority
          sizes="(max-width: 1216px) 100vw, 1152px"
          className="mt-8 h-auto w-full rounded-xl border border-line bg-sunk md:mt-12"
        />

        <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-[19rem_minmax(0,38rem)] lg:gap-14">
          <aside className="grid content-start gap-8 sm:grid-cols-2 lg:sticky lg:top-8 lg:grid-cols-1 lg:self-start lg:pt-1.5">
            {caseStudy?.role && (
              <div>
                <h2 className="text-sm text-muted">My role</h2>
                <p className="mt-1.5 font-medium text-ink">{caseStudy.role}</p>
              </div>
            )}
            {project.stack && project.stack.length > 0 && (
              <div>
                <h2 className="text-sm text-muted">Tech stack</h2>
                <TagList items={project.stack} className="mt-2.5" />
              </div>
            )}
            {project.link && (
              <div className="sm:col-span-full">
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary px-5"
                >
                  Visit {project.title}{" "}
                  <ExternalIcon className="h-4 w-4 shrink-0" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            )}
          </aside>

          <div className="max-w-[38rem] text-lg leading-[1.7] text-body [text-wrap:pretty]">
            {caseStudy ? (
              <>
                {caseStudy.sections.map((section) => (
                  <section key={section.heading} className="mt-12 first:mt-0">
                    <h2 className="font-display text-heading font-bold text-ink">
                      {section.heading}
                    </h2>
                    <p className="mt-3">{section.body}</p>
                  </section>
                ))}
                <section className="mt-16">
                  <h2 className="font-display text-3xl font-bold text-ink">
                    <Mark pen={penFor(project)}>Highlights</Mark>
                  </h2>
                  <ul className="mt-5 divide-y divide-line border-b border-line">
                    {caseStudy.highlights.map((item) => (
                      <li key={item} className="py-4 leading-snug text-ink">
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <p>
                There&apos;s no longer write-up for this project yet. The
                screenshot and the live site show what it is.
              </p>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-sunk py-16 md:py-24">
          <div className="wrap">
            <SectionHeading title="More projects" />
            <div className="mt-10 grid gap-x-8 gap-y-14 md:mt-14 md:grid-cols-2">
              {related.map((p) => (
                <ProjectCard
                  key={p.title}
                  project={p}
                  hasCaseStudy={p.hasCaseStudy}
                  showStack={false}
                />
              ))}
            </div>
          </div>
        </section>
      )}
      <ContactBand />
    </ContainerBlock>
  );
};

export const getStaticPaths = async () => {
  return {
    paths: userData.projects.map((project) => ({
      params: { slug: toProjectSlug(project.title) },
    })),
    fallback: false,
  };
};

// Two other projects to read next: same group first, then ones with a case
// study. Ties go to whatever follows this project in data.js, so neighbouring
// pages don't all suggest the same two.
function pickRelated(project) {
  const all = userData.projects;
  const self = all.indexOf(project);
  const score = (p) =>
    (p.group === project.group ? 2 : 0) + (caseStudies[toProjectSlug(p.title)] ? 1 : 0);
  return all
    .map((p, i) => ({ p, s: score(p), d: (i - self + all.length) % all.length }))
    .filter(({ d }) => d !== 0)
    .sort((a, b) => b.s - a.s || a.d - b.d)
    .slice(0, 2)
    .map(({ p }) => ({ ...p, hasCaseStudy: Boolean(caseStudies[toProjectSlug(p.title)]) }));
}

export const getStaticProps = async ({ params }) => {
  const project = findProjectBySlug(userData.projects, params.slug);
  if (!project) {
    return { notFound: true };
  }
  return {
    props: {
      project,
      caseStudy: caseStudies[params.slug] || null,
      related: pickRelated(project),
    },
  };
};

export default ProjectPage;
