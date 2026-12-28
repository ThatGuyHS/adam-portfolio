import React from "react";
import Image from "next/image";
import Link from "next/link";
import userData from "@constants/data";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./Icons";
import { Mark } from "./ui";

const STACK = [
  { name: "JavaScript", logo: "/logos/javascript.png" },
  { name: "TypeScript", logo: "/logos/typescript.png" },
  { name: "React", logo: "/logos/react.png", scale: "scale-90" },
  { name: "Next.js", logo: "/logos/nextjs.png", scale: "scale-125" },
  { name: "Tailwind CSS", logo: "/logos/tailwind.png" },
];

const TESTING = ["Playwright", "Cypress", "Selenium", "Postman"];

// Tools that show up across the projects on this site.
const ALSO_USED = [
  "Supabase",
  "Strapi",
  "Sanity",
  "Contentful",
  "Stripe",
  "Express",
  "discord.js",
  "Python",
  "Three.js",
  "Angular",
  "Nest.js",
];

const SOCIAL = [
  { href: userData.socialLinks.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  { href: userData.socialLinks.github, label: "GitHub", Icon: GitHubIcon },
  { href: userData.socialLinks.instagram, label: "Instagram", Icon: InstagramIcon },
];

// The three kinds of work in the statement, each in its own marker colour. The
// full stop goes inside the last stroke instead of colliding with its end.
const PENS = { "web developer": "web", "QA engineer": "test", "esports.": "esports" };

const statement = `${userData.about.title}.`
  .split(/(web developer|QA engineer|esports\.)/)
  .filter(Boolean);

const asideHeading = "font-display text-xl font-bold text-ink";

export default function AboutMe() {
  return (
    <>
      {/* PageHeader's spacing and h1, with the portrait beside them. */}
      <header className="wrap grid grid-cols-[1fr_auto] gap-x-8 gap-y-8 pb-12 pt-10 md:gap-x-16 md:gap-y-12 md:pb-16 md:pt-16">
        <h1 className="font-display text-display font-bold text-ink">
          About Me.
        </h1>
        <Image
          src="/adam.png"
          alt="Portrait of Adam Peleback"
          width={330}
          height={330}
          priority
          sizes="(min-width: 768px) 220px, 96px"
          className="h-24 w-24 rounded-xl object-cover md:row-span-2 md:h-[13.75rem] md:w-[13.75rem] md:self-end"
        />
        <p className="col-span-2 max-w-[21em] [text-wrap:balance] font-display text-title font-bold text-ink md:col-span-1">
          {statement.map((part, i) =>
            PENS[part] ? (
              <Mark key={i} pen={PENS[part]} className="mx-[0.06em]">
                {part}
              </Mark>
            ) : (
              part
            )
          )}
        </p>
      </header>
      <section className="wrap pb-16 md:pb-24">
        <div className="grid gap-14 md:grid-cols-[1fr_13.75rem] md:gap-16">
          <div className="max-w-[42rem] space-y-6 text-lead">
            {userData.about.description?.map((desc, idx) => (
              <p key={idx}>{desc}</p>
            ))}
          </div>
          <aside className="grid content-start gap-8 sm:grid-cols-2 md:grid-cols-1">
            <div className="border-t border-line pt-5">
              <h2 className={asideHeading}>Contact</h2>
              <p className="mt-2 leading-relaxed">
                <a href={`mailto:${userData.email}`} className="link">
                  Email me
                </a>{" "}
                about a project or a question. I usually reply within a day.
              </p>
            </div>
            <div className="border-t border-line pt-5">
              <h2 className={asideHeading}>Freelance work</h2>
              <p className="mt-2 leading-relaxed">
                Alongside my job I take freelance web development, testing and
                SEO work. See the{" "}
                <Link href="/services" className="link">
                  services
                </Link>{" "}
                or download my{" "}
                <a href="/Adam_Peleback_CV.pdf" download className="link">
                  resume (PDF)
                </a>
                .
              </p>
            </div>
            <div className="border-t border-line pt-5">
              <h2 className={asideHeading}>Elsewhere</h2>
              <ul className="mt-1">
                {SOCIAL.map(({ href, label, Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="inline-flex min-h-[2.75rem] items-center gap-3 underline-offset-4 hover:text-ink hover:underline"
                    >
                      <Icon className="h-5 w-5" />
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-sunk py-16 md:py-24">
        <div className="wrap">
          <h2 className="font-display text-title font-bold text-ink">
            Tech stack
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 md:mt-12 lg:flex lg:justify-between">
            {STACK.map(({ name, logo, scale = "" }) => (
              <li
                key={name}
                className="flex items-center gap-3 whitespace-nowrap font-display text-xl font-bold text-ink sm:text-2xl xl:text-[1.75rem]"
              >
                {/* Two of the logos have a white background baked in, so all
                    five sit on the same white tile in both themes. */}
                <span className="h-9 w-9 shrink-0 overflow-hidden rounded-md bg-white ring-1 ring-ink/10">
                  <Image src={logo} alt="" width={36} height={36} className={scale} />
                </span>
                {name}
              </li>
            ))}
          </ul>
          <div className="mt-10 md:mt-14">
            <StackRow label={<Mark pen="test">Testing</Mark>} items={TESTING} />
            <StackRow label="Also in my projects" items={ALSO_USED} />
          </div>
        </div>
      </section>
    </>
  );
}

function StackRow({ label, items }) {
  return (
    <div className="grid gap-3 border-t border-line py-6 md:grid-cols-[10rem_1fr] lg:grid-cols-[13rem_1fr]">
      <p className="font-semibold text-ink md:pt-1">{label}</p>
      <ul className="flex max-w-2xl flex-wrap gap-x-6 gap-y-1.5 font-display text-xl text-ink">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
