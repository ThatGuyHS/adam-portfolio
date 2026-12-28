import React from "react";
import userData from "@constants/data";
import { toProjectSlug } from "@lib/projectSlug";
import ProjectCard from "./ProjectCard";
import { PageHeader, SectionHeading } from "./ui";

const GROUPS = [
  {
    id: "client",
    title: "Client work",
    intro: "Websites I've built for organizations and companies.",
  },
  {
    id: "product",
    title: "Products and web apps",
    intro: "Platforms and tools I've designed and built myself.",
  },
  {
    id: "own-site",
    title: "My own comparison and content sites",
    intro: "Sites I run with my own money, mostly in Swedish. They're where most of my SEO experience comes from.",
  },
  {
    id: "work",
    title: "Employers and community",
    intro: "Platforms I worked on as an employee, and the esports community I'm part of.",
  },
];

// Featured projects lead their group, the rest keep their order in data.js.
const byFeatured = (a, b) => (a.featured || 99) - (b.featured || 99);

// Columns are picked from how many cards a group has, so no row ends in a hole.
// A group with a featured project opens with it across the full width and puts
// the rest below, three in a row when that comes out even, otherwise two.
// Tablets always get two columns, where an odd first card takes both.
function layoutFor(projects) {
  const hasLead = Boolean(projects[0].featured);
  const rest = projects.length - (hasLead ? 1 : 0);
  const three = rest % 3 === 0;
  const oddOnTablet = projects.length % 2 === 1;
  return {
    hasLead,
    cols: (i) => [i === 0 && oddOnTablet ? 1 : 2, three ? 3 : 2],
    grid: `grid gap-x-8 gap-y-14 md:grid-cols-2 lg:gap-y-20 ${
      three ? "lg:grid-cols-3" : ""
    }`,
    first: [
      // Side by side with the others on a tablet, a lead keeps their title size.
      oddOnTablet ? "md:col-span-2" : "md:max-lg:[&_h3]:text-heading",
      hasLead ? "lg:col-span-full" : oddOnTablet && "lg:col-span-1",
    ]
      .filter(Boolean)
      .join(" "),
  };
}

const PROJECT_GROUPS = GROUPS.map((group) => ({
  ...group,
  projects: userData.projects.filter((p) => p.group === group.id).sort(byFeatured),
})).filter((group) => group.projects.length > 0);

export default function Projects({ caseStudySlugs = [] }) {
  return (
    <>
      <PageHeader title="Projects">
        <p className="[text-wrap:balance]">
          {userData.projects.length} things I&apos;ve built or worked on, from
          client websites to my own comparison sites. The ones marked case
          study have a longer write-up.
        </p>
      </PageHeader>
      <nav aria-label="Project groups" className="wrap">
        <ul className="flex flex-wrap gap-x-8 border-t border-line py-3 md:py-4">
          {PROJECT_GROUPS.map((group) => (
            <li key={group.id}>
              <a
                href={`#${group.id}`}
                className="inline-flex min-h-[2.75rem] items-center font-medium text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink"
              >
                {group.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {PROJECT_GROUPS.map((group, groupIndex) => {
        const layout = layoutFor(group.projects);
        return (
          <section
            key={group.id}
            id={group.id}
            // Cancels the page's scroll padding, so a jump lands on the edge
            // of the section and not on a strip of the one before.
            className={`scroll-mt-[-1.5rem] py-16 md:py-24 ${
              groupIndex % 2 === 0 ? "bg-sunk" : "bg-page"
            }`}
          >
            <div className="wrap">
              <SectionHeading title={group.title} intro={group.intro} />
              <div className={`mt-10 md:mt-14 ${layout.grid}`}>
                {group.projects.map((project, i) => (
                  <div key={project.title} className={i === 0 ? layout.first : ""}>
                    <ProjectCard
                      project={project}
                      hasCaseStudy={caseStudySlugs.includes(toProjectSlug(project.title))}
                      wide={i === 0 && layout.hasLead}
                      cols={layout.cols(i)}
                      // Only the first screenshot on the page is above the fold.
                      priority={groupIndex === 0 && i === 0}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
