import React from "react";
import Link from "next/link";
import userData from "@constants/profile";

// Closing call to action at the bottom of the home and project pages.
export default function ContactBand() {
  return (
    <section className="on-marker bg-marker-web text-marker-ink">
      <div className="wrap flex flex-col gap-8 py-16 md:flex-row md:items-end md:justify-between md:py-24">
        <div>
          <h2 className="font-display text-title font-bold">
            Got a project in mind?
          </h2>
          <p className="mt-4 max-w-xl text-lead">
            Tell me what you&apos;re building and I&apos;ll get back to you
            within a day. You can also email me at{" "}
            <a
              href={`mailto:${userData.email}`}
              className="font-semibold underline decoration-2 underline-offset-4 hover:decoration-4"
            >
              {userData.email}
            </a>
            .
          </p>
        </div>
        <Link
          href="/contact"
          className="btn shrink-0 self-start bg-marker-ink text-white hover:bg-marker-ink/80 md:self-auto"
        >
          Send a message
        </Link>
      </div>
    </section>
  );
}
