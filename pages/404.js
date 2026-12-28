import React from "react";
import Link from "next/link";
import ContainerBlock from "../components/ContainerBlock";
import { ArrowRightIcon } from "../components/Icons";
import { Mark } from "../components/ui";

const LINKS = [
  { href: "/projects", label: "Projects" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function NotFound() {
  return (
    <ContainerBlock
      title="Page not found | Adam Peleback"
      description="This page doesn't exist on adampeleback.com."
      robots="noindex, follow"
    >
      <section className="wrap grid gap-12 pb-20 pt-10 md:pb-32 md:pt-16 lg:grid-cols-[1fr_22rem] lg:items-end lg:gap-20">
        <div>
          <p className="font-display text-title font-bold">
            <Mark>404</Mark>
          </p>
          <h1 className="mt-6 max-w-[12em] font-display text-display font-bold text-ink">
            This page doesn&apos;t exist.
          </h1>
          <p className="mt-6 max-w-xl text-lead">
            The link may be old, or the project it pointed to has been taken
            down. One of these should get you back on track.
          </p>
        </div>
        <ul className="border-t border-line">
          {LINKS.map(({ href, label }) => (
            <li key={href} className="border-b border-line">
              <Link
                href={href}
                className="group flex items-center justify-between gap-4 py-4 font-display text-heading font-bold text-ink"
              >
                <span className="swipe">{label}</span>
                <ArrowRightIcon className="h-5 w-5 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </ContainerBlock>
  );
}
