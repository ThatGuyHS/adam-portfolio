import React from "react";
import Link from "next/link";
import userData from "@constants/profile";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./Icons";

const PAGES = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/contact", label: "Contact" },
  { href: "/3d", label: "3D Village" },
];

const SERVICES = [
  { href: "/services", label: "All services" },
  { href: "/webbkonsult", label: "Webbkonsult", lang: "sv" },
  { href: "/testkonsult", label: "Testkonsult", lang: "sv" },
  { href: "/discord-bots", label: "Discord bots" },
];

const SOCIAL = [
  { href: userData.socialLinks.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  { href: userData.socialLinks.github, label: "GitHub", Icon: GitHubIcon },
  { href: userData.socialLinks.instagram, label: "Instagram", Icon: InstagramIcon },
];

const linkClass =
  "inline-flex min-h-[2.75rem] items-center text-white/75 hover:text-white hover:underline underline-offset-4";

export default function Footer() {
  return (
    <footer className="on-dark bg-[#14181d] text-white dark:border-t dark:border-line dark:bg-sunk">
      <div className="wrap py-14 md:py-20">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <p className="font-display text-4xl font-bold tracking-tight">
              {userData.name}
            </p>
            <p className="mt-3 max-w-sm text-white/75">
              Web developer and QA engineer in Stockholm, Sweden.
            </p>
            <a
              href={`mailto:${userData.email}`}
              className="mt-3 inline-flex min-h-[2.75rem] items-center font-semibold underline decoration-marker-web decoration-[3px] underline-offset-4 hover:decoration-4"
            >
              {userData.email}
            </a>
            <ul className="-ml-3 mt-3 flex gap-1">
              {SOCIAL.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={`Adam Peleback on ${label}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-white/75 hover:bg-white/10 hover:text-white"
                  >
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Pages">
            <h2 className="font-display text-lg font-bold">
              Pages
            </h2>
            <ul className="mt-2">
              {PAGES.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Services">
            <h2 className="font-display text-lg font-bold">
              Services
            </h2>
            <ul className="mt-2">
              {SERVICES.map(({ href, label, lang }) => (
                <li key={href}>
                  <Link href={href} lang={lang} className={linkClass}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        {/* The page keeps the year it was built in; without this the browser's
            own year would break hydration after New Year. */}
        <p suppressHydrationWarning className="mt-14 text-sm text-white/60">
          &copy; {new Date().getFullYear()} Adam Peleback
        </p>
      </div>
    </footer>
  );
}
