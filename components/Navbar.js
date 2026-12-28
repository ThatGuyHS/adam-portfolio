import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useRouter } from "next/router";
import userData from "@constants/profile";
import {
  CloseIcon,
  GitHubIcon,
  LinkedInIcon,
  MenuIcon,
  MoonIcon,
  SunIcon,
} from "./Icons";

const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/experience", label: "Experience" },
  { href: "/contact", label: "Contact" },
  { href: "/3d", label: "3D Village" },
];

// Pages that aren't in the menu themselves light up the section they belong to.
const SECTION_OF = {
  "/project/[slug]": "/projects",
  "/webbkonsult": "/services",
  "/testkonsult": "/services",
  "/discord-bots": "/services",
};
const isCurrent = (pathname, href) => pathname === href;
const isActive = (pathname, href) =>
  isCurrent(pathname, href) || SECTION_OF[pathname] === href;

export default function Navbar() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close the mobile menu after navigating or on Escape. Escape hands focus
  // back to the button, since the link that had it is gone.
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      close();
      menuButton.current?.focus();
    };
    router.events.on("routeChangeStart", close);
    window.addEventListener("keydown", onKey);
    return () => {
      router.events.off("routeChangeStart", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, router.events]);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <header className="wrap py-5 md:py-7">
      <div className="flex items-center justify-between gap-3 sm:gap-6">
        <Link href="/" className="min-w-0 sm:shrink-0">
          <span className="block font-display text-2xl font-bold leading-tight tracking-tight text-ink">
            {userData.name}
          </span>
          <span className="block text-sm text-muted">
            {userData.designation}
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map(({ href, label }) => {
              const active = isActive(router.pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isCurrent(router.pathname, href) ? "page" : active ? "true" : undefined}
                    className={`py-2 text-base font-medium ${
                      active
                        ? "text-ink underline decoration-[3px] underline-offset-8"
                        : "text-body hover:text-ink"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="-mr-2.5 flex items-center gap-1">
          <a
            href={userData.socialLinks.linkedin}
            aria-label="Adam Peleback on LinkedIn"
            className="hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-lg text-body hover:bg-ink/5 hover:text-ink"
          >
            <LinkedInIcon />
          </a>
          <a
            href={userData.socialLinks.github}
            aria-label="Adam Peleback on GitHub"
            className="hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-lg text-body hover:bg-ink/5 hover:text-ink"
          >
            <GitHubIcon />
          </a>
          <button
            type="button"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-body hover:bg-ink/5 hover:text-ink"
          >
            {/* Render nothing until mounted: the server can't know the theme. */}
            {mounted && (isDark ? <SunIcon /> : <MoonIcon />)}
          </button>
          <button
            ref={menuButton}
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg text-ink hover:bg-ink/5"
          >
            {menuOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Main" className="lg:hidden mt-4">
          <ul className="grid border-t border-line">
            {NAV_LINKS.map(({ href, label }) => {
              const active = isActive(router.pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isCurrent(router.pathname, href) ? "page" : active ? "true" : undefined}
                    className="block border-b border-line py-3.5 font-display text-2xl font-bold text-ink"
                  >
                    <span
                      className={active ? "underline decoration-[3px] underline-offset-8" : ""}
                    >
                      {label}
                    </span>
                  </Link>
                </li>
              );
            })}
            <li className="flex gap-6 py-3 sm:hidden">
              <a
                href={userData.socialLinks.linkedin}
                className="inline-flex min-h-[2.75rem] items-center gap-2 text-body"
              >
                <LinkedInIcon className="h-4 w-4" /> LinkedIn
              </a>
              <a
                href={userData.socialLinks.github}
                className="inline-flex min-h-[2.75rem] items-center gap-2 text-body"
              >
                <GitHubIcon className="h-4 w-4" /> GitHub
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
