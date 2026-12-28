import React from "react";
import Link from "next/link";
import { Mark, SectionHeading } from "./ui";
import { ArrowRightIcon } from "./Icons";

// Hover colours, written out in full so Tailwind finds them.
const SWIPE = {
  web: "[--swipe:var(--wash-web)]",
  test: "[--swipe:var(--wash-test)]",
  discord: "[--swipe:var(--wash-discord)]",
};

// The three things people hire me for, each pointing at its own landing page
// and marked with the colour that kind of work has across the site. The web
// and testing pages are in Swedish because those clients are.
const OFFERS = [
  {
    title: "Websites and web apps",
    pen: "web",
    text: "New sites, performance work and technical SEO in React and Next.js, for companies in Sweden.",
    href: "/webbkonsult",
    cta: "Webbkonsult",
    note: "på svenska",
    lang: "sv",
  },
  {
    title: "Testing and QA",
    pen: "test",
    text: "Test automation, tests in your CI pipeline and manual testing, from someone who has worked in QA since 2018.",
    href: "/testkonsult",
    cta: "Testkonsult",
    note: "på svenska",
    lang: "sv",
  },
  {
    title: "Discord bots",
    pen: "discord",
    text: "Moderation, onboarding and league bots built with discord.js. I've made Discord bots since 2019.",
    href: "/discord-bots",
    cta: "Custom Discord bots",
  },
];

export default function HomeServices() {
  return (
    <section className="bg-page">
      <div className="wrap py-16 md:py-24">
        <SectionHeading
          title="What I can help with"
          action={
            <Link
              href="/services"
              className="group inline-flex min-h-[2.75rem] items-center gap-2 font-semibold text-ink"
            >
              <span className="swipe">All services</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          }
        />
        <ul className="mt-10 border-b border-line md:mt-12">
          {OFFERS.map((offer) => (
            <li key={offer.href} className="border-t border-line">
              <Link
                href={offer.href}
                className="group grid gap-x-10 gap-y-4 py-8 md:grid-cols-[1fr_1.1fr] md:py-10 lg:grid-cols-[19rem_1fr_14rem] lg:items-baseline xl:grid-cols-[26rem_1fr_15rem]"
              >
                <h3 className="font-display text-[1.75rem] font-bold leading-[1.15] tracking-[-0.02em] text-ink xl:text-[2.25rem]">
                  <Mark pen={offer.pen}>{offer.title}</Mark>
                </h3>
                <p className="max-w-prose leading-relaxed text-body">
                  {offer.text}
                </p>
                <p className="inline-flex flex-wrap items-center gap-x-2 font-semibold text-ink md:col-start-2 lg:col-start-3 lg:justify-end">
                  <span lang={offer.lang} className={`swipe ${SWIPE[offer.pen]}`}>
                    {offer.cta}
                  </span>
                  {offer.note && (
                    <span lang="sv" className="text-sm font-normal text-muted">
                      ({offer.note})
                    </span>
                  )}
                  <ArrowRightIcon className="h-4 w-4" />
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
