import React from "react";
import Image from "next/image";
import Link from "next/link";
import userData from "@constants/profile";
import { Mark } from "./ui";

// Hand-drawn arrow from the caption to the portrait. It is drawn pointing up,
// for the desktop layout where the caption sits under the photo; on phones the
// caption stands to the right of it and the arrow is turned to match.
function CaptionArrow({ className = "" }) {
  return (
    <svg
      viewBox="0 0 40 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M36.5 43.5C24 44.5 14.5 37.5 12.8 25.5 12 19.6 12.6 12.6 14.2 5.2" />
      <path d="M5.4 14.6C9 12.1 12 9 14.3 4.8c1.6 4 4 7.4 7.6 10.4" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="bg-page">
      {/* The two roles and the portrait make one block. The wrapper carries the
          headline size, so the photo can be measured in the same em and stays
          as tall as the two marked lines at every width. */}
      <div className="wrap grid gap-y-6 pb-14 pt-4 text-hero md:grid-cols-[auto_1fr] md:gap-x-12 md:gap-y-0 md:pb-24 md:pt-10 lg:gap-x-16">
        <h1 className="font-display text-[length:min(3rem,13.2vw)] font-bold text-ink md:text-hero">
          <span className="block">
            <Mark pen="web" draw>
              Web Developer.
            </Mark>
          </span>
          <span className="mt-[0.1em] block">
            <Mark pen="test" draw delay={520}>
              QA Engineer.
            </Mark>
          </span>
        </h1>
        <figure className="flex items-center gap-3 md:block lg:row-span-2">
          <Image
            src={userData.avatarUrl}
            alt="Portrait of Adam Peleback"
            width={330}
            height={330}
            priority
            sizes="(max-width: 767px) 80px, 220px"
            className="h-20 w-20 rounded-xl object-cover md:mt-[0.09em] md:h-[2.04em] md:w-[2.04em]"
          />
          <figcaption className="flex items-center gap-2 text-sm tracking-normal text-body md:mt-2 md:pl-3">
            <CaptionArrow className="h-7 w-6 shrink-0 -rotate-90 md:h-10 md:w-9 md:rotate-0" />
            <span className="md:pt-5">That&apos;s me</span>
          </figcaption>
        </figure>

        {/* w-0 + min-w-full: as wide as the headline above it, never wider. */}
        <div className="tracking-normal md:col-span-2 md:mt-6 lg:col-span-1 lg:mt-10 lg:w-0 lg:min-w-full">
          <p className="max-w-[42rem] text-lead text-body">
            I&apos;m Adam Peleback. I build websites and web apps in React and
            Next.js, test software for a living as a system tester at Decerno,
            and have organized esports tournaments since 2017.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-5 text-base">
            <Link href="/contact" className="btn btn-primary">
              Get in touch
            </Link>
            <Link href="/projects" className="btn btn-secondary">
              See my work
            </Link>
            <p className="basis-full text-sm text-muted sm:ml-3 sm:basis-auto">
              Stockholm, open to freelance work
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
