import React from "react";
import Link from "next/link";
import userData from "@constants/data";
import { getFeaturedProjects } from "@lib/projects";
import { toProjectSlug } from "@lib/projectSlug";
import ProjectCard from "./ProjectCard";
import { SectionHeading } from "./ui";
import { ArrowRightIcon } from "./Icons";

export default function SelectedWork({ caseStudySlugs = [] }) {
  // Featured projects come in rank order, and the layout follows the ranking:
  // the first gets the full width, the next two share a row, the last three
  // share another.
  const [lead, ...rest] = getFeaturedProjects(userData.projects);
  const pair = rest.slice(0, 2);
  const others = rest.slice(2);

  const card = (project, props) => (
    <ProjectCard
      key={project.title}
      project={project}
      hasCaseStudy={caseStudySlugs.includes(toProjectSlug(project.title))}
      showStack={false}
      {...props}
    />
  );

  return (
    <section className="bg-sunk">
      <div className="wrap py-16 md:py-24">
        <SectionHeading
          title="Favourite projects"
          action={
            <Link
              href="/projects"
              className="group inline-flex min-h-[2.75rem] items-center gap-2 font-semibold text-ink"
            >
              <span className="swipe">
                All {userData.projects.length} projects
              </span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          }
        />
        <div className="mt-10 space-y-14 md:mt-12 md:space-y-20">
          {card(lead, { wide: true, cols: [1, 1] })}
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-x-12">
            {pair.map((project) => card(project))}
          </div>
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">
            {others.map((project) => card(project, { cols: [3, 3] }))}
          </div>
        </div>
      </div>
    </section>
  );
}
