import React from "react";
import Image from "next/image";
import Link from "next/link";
import { normalizeImageSrc } from "@lib/projects";
import { toProjectSlug } from "@lib/projectSlug";
import { ArrowRightIcon, ExternalIcon } from "./Icons";
import { TagList } from "./ui";

const VIEWPORT_SHARE = { 1: "94vw", 2: "46vw", 3: "30vw", wide: "58vw" };
const FULL_WIDTH = { 1: "1152px", 2: "560px", 3: "364px", wide: "700px" };

const imageSizes = ([tablet, desktop]) =>
  [
    `(min-width: 1216px) ${FULL_WIDTH[desktop]}`,
    `(min-width: 1024px) ${VIEWPORT_SHARE[desktop]}`,
    `(min-width: 768px) ${VIEWPORT_SHARE[tablet]}`,
    "92vw",
  ].join(", ");

// One project. With a case study, the screenshot and text link to
// /project/[slug] and the live site gets its own link below so the two never
// nest. `hasCaseStudy` comes from getStaticProps so the case-study texts stay
// out of the client bundle.
//
// `wide` puts the text beside a larger screenshot, for the one project that
// leads a section. `cols` is how many cards share the row on tablets and on
// desktops, so the browser downloads an image of the right size.
export default function ProjectCard({
  project,
  hasCaseStudy = false,
  priority = false,
  showStack = true,
  wide = false,
  cols = [2, 2],
}) {
  const slug = toProjectSlug(project.title);
  // Projects with a case study open their write-up. The rest have nothing more
  // to read here, so the whole card goes straight to the live site.
  const external = !hasCaseStudy && Boolean(project.link);
  const Main = external ? "a" : Link;
  const mainProps = external
    ? { href: project.link, target: "_blank", rel: "noopener noreferrer" }
    : { href: `/project/${slug}` };

  return (
    <article className="relative">
      <Main
        {...mainProps}
        className={`group block ${
          wide ? "lg:grid lg:grid-cols-[1.7fr_1fr] lg:items-end lg:gap-10" : ""
        }`}
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-sunk">
          <Image
            src={normalizeImageSrc(project.imgUrl)}
            alt={`${project.title} project screenshot`}
            fill
            priority={priority}
            sizes={imageSizes(wide ? [cols[0], "wide"] : cols)}
            className="object-cover object-top"
          />
        </div>
        {/* A wide card leaves room at the bottom for the live link, which is
            pulled up beside the screenshot. */}
        <div
          className={
            wide ? `mt-5 lg:mt-0 ${project.link && hasCaseStudy ? "lg:pb-10" : ""}` : "mt-5"
          }
        >
          <h3
            className={`font-display font-bold text-ink ${
              wide ? "text-heading md:text-4xl" : "text-heading"
            }`}
          >
            <span className="swipe">{project.title}</span>
          </h3>
          {project.kind && (
            <p className="mt-1 text-sm text-muted">{project.kind}</p>
          )}
          {project.blurb && (
            <p className="mt-3 max-w-prose leading-relaxed text-body">
              {project.blurb}
            </p>
          )}
          {showStack && project.stack && project.stack.length > 0 && (
            <TagList items={project.stack} label="Tech stack" className="mt-4" />
          )}
          <p className="mt-4 inline-flex min-h-[1.5rem] items-center gap-1.5 text-sm font-semibold text-ink">
            {hasCaseStudy ? (
              <>
                Case study <ArrowRightIcon className="h-4 w-4" />
              </>
            ) : (
              external && (
                <>
                  Visit live site <ExternalIcon className="h-4 w-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </>
              )
            )}
          </p>
        </div>
      </Main>
      {project.link && hasCaseStudy && (
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex min-h-[2.75rem] items-center gap-1.5 text-sm text-body underline decoration-line decoration-2 underline-offset-4 hover:text-ink hover:decoration-ink ${
            wide ? "relative lg:-mt-10 lg:ml-[calc((100%-2.5rem)*0.6296+2.5rem)] lg:align-top" : ""
          }`}
        >
          Visit live site <ExternalIcon className="h-4 w-4" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
    </article>
  );
}
