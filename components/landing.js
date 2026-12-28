import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { track } from "@vercel/analytics";
import userData from "@constants/profile";
import { CONTACT_FORM_ENDPOINT } from "@constants/site";
import { normalizeImageSrc } from "@lib/projects";
import { toProjectSlug } from "@lib/projectSlug";
import { ArrowRightIcon, ExternalIcon } from "./Icons";
import { SectionHeading } from "./ui";

// Sections shared by the three pages that sell freelance work: /webbkonsult,
// /testkonsult and /discord-bots. The pages own every word; this file owns the
// layout and the contact form. `pen` is the page's marker colour, the same
// names as in ui.js: "web" | "test" | "esports" | "discord".

// Written out in full because Tailwind only finds complete class names.
const PENS = {
  web: {
    band: "bg-marker-web",
    link: "decoration-marker-web",
    swipe: "[--swipe:var(--wash-web)]",
  },
  test: {
    band: "bg-marker-test",
    link: "decoration-marker-test",
    swipe: "[--swipe:var(--wash-test)]",
  },
  esports: {
    band: "bg-marker-esports",
    link: "decoration-marker-esports",
    swipe: "[--swipe:var(--wash-esports)]",
  },
  discord: {
    band: "bg-marker-discord",
    link: "decoration-marker-discord",
    swipe: "[--swipe:var(--wash-discord)]",
  },
};

// Marker-underlined link with a full-height tap target.
const linkClass =
  "inline-flex min-h-[2.75rem] items-center gap-1.5 font-semibold text-ink underline decoration-[3px] underline-offset-4 transition-colors duration-150 hover:decoration-ink";

export function Section({ id, sunk = false, children }) {
  return (
    <section id={id} className={sunk ? "bg-sunk" : "bg-page"}>
      <div className="wrap py-16 md:py-24">{children}</div>
    </section>
  );
}

// `title` is a node so the page can put one marker stroke on it. `primary` and
// `secondary` are { href, label } and point at sections on the same page.
export function LandingHero({ title, eyebrow, primary, secondary, children }) {
  return (
    <section className="bg-page">
      <div className="wrap pt-10 pb-16 md:pt-16 md:pb-24">
        <h1 className="max-w-5xl font-display text-display font-bold text-ink md:[word-spacing:0.08em]">
          {title}
        </h1>
        <div className="mt-8 grid gap-x-10 gap-y-3 md:mt-12 lg:grid-cols-[1fr_2fr] lg:items-baseline">
          <p className="text-muted">{eyebrow}</p>
          <div>
            <p className="max-w-2xl text-lead text-body">{children}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={primary.href} className="btn btn-primary">
                {primary.label}
              </a>
              <a href={secondary.href} className="btn btn-secondary">
                {secondary.label}
                <ArrowRightIcon className="h-4 w-4 rotate-90" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Projects with their screenshots. The picture and text open the case study,
// the link under them opens the live site. With `lead` the first project gets
// a large screenshot on desktop and the rest line up below it.
export function WorkList({ pen, projects, liveLabel, newTabLabel, imageAlt, lead = false }) {
  const isWide = (index) => lead && index === 0;
  return (
    <ul
      className={`mt-10 grid gap-x-8 gap-y-12 md:mt-14 md:grid-cols-2 md:gap-y-16 ${
        lead ? "lg:grid-cols-3" : ""
      }`}
    >
      {projects.map((project, index) => (
        <li
          key={project.title}
          className={
            isWide(index)
              ? "lg:col-span-3 lg:grid lg:grid-cols-[1.7fr_1fr] lg:gap-x-10"
              : ""
          }
        >
          <Link
            href={`/project/${toProjectSlug(project.title)}`}
            className={`group block ${
              isWide(index)
                ? "lg:col-span-2 lg:grid lg:grid-cols-[1.7fr_1fr] lg:items-end lg:gap-x-10"
                : ""
            }`}
          >
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-line bg-page">
              <Image
                src={normalizeImageSrc(project.imgUrl)}
                alt={imageAlt(project.title)}
                fill
                sizes={
                  isWide(index)
                    ? "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 720px"
                    : `(max-width: 768px) 100vw, (max-width: 1024px) 50vw, ${
                        lead ? 380 : 560
                      }px`
                }
                className="object-cover object-top"
              />
            </div>
            {/* Room at the bottom for the live link, which is pulled up here. */}
            <div className={isWide(index) ? "mt-5 lg:mt-0 lg:pb-12" : "mt-5"}>
              <h3
                className={`font-display text-heading font-bold text-ink ${
                  isWide(index) ? "lg:text-4xl" : ""
                }`}
              >
                <span className={`swipe ${PENS[pen].swipe}`}>{project.title}</span>
              </h3>
              <p className="mt-3 max-w-prose leading-relaxed text-body">
                {project.blurb}
              </p>
            </div>
          </Link>
          <p
            className={
              isWide(index) ? "relative mt-2 lg:col-start-2 lg:-mt-11" : "mt-2"
            }
          >
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className={`${linkClass} ${PENS[pen].link}`}
            >
              {liveLabel}
              <ExternalIcon className="h-4 w-4" />
              <span className="sr-only">({newTabLabel})</span>
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}

// Hairline-separated rows on a one-third / two-thirds grid: `aside` is what
// you scan down the left edge, the children explain it.
export function Rows({ children, className = "mt-10 md:mt-14" }) {
  return <ul className={`border-b border-line ${className}`}>{children}</ul>;
}

export function Row({ aside, children }) {
  return (
    <li className="grid gap-x-10 gap-y-3 border-t border-line py-7 md:py-9 lg:grid-cols-[1fr_2fr] lg:items-baseline">
      <div>{aside}</div>
      <div>{children}</div>
    </li>
  );
}

// What the page offers: title, explanation, and the short list of what's in it.
export function Offers({ title, offers }) {
  return (
    <Section>
      <SectionHeading title={title} />
      <Rows>
        {offers.map((offer) => (
          <Row
            key={offer.title}
            aside={
              <h3 className="font-display text-heading font-bold text-ink">
                {offer.title}
              </h3>
            }
          >
            <div className="grid gap-x-10 gap-y-5 md:grid-cols-[1.75fr_1fr]">
              <p className="max-w-prose leading-relaxed text-body">{offer.blurb}</p>
              <ul className="list-disc space-y-1.5 pl-5 text-ink marker:text-muted">
                {offer.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </Row>
        ))}
      </Rows>
    </Section>
  );
}

// A real sequence, so the numbers stay and carry the layout.
export function Steps({ title, steps, action }) {
  return (
    <Section sunk>
      <SectionHeading title={title} action={action} />
      <ol className="mt-10 grid gap-x-10 gap-y-10 md:mt-14 lg:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.title}
            className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-t border-ink pt-5 md:grid-cols-[7rem_1fr] lg:block"
          >
            <p
              aria-hidden="true"
              className="font-display text-5xl font-bold leading-none tracking-tight text-ink md:text-7xl"
            >
              0{index + 1}
            </p>
            <div className="min-w-0 lg:mt-8">
              <h3 className="[hyphens:auto] [overflow-wrap:anywhere] font-display text-heading font-bold text-ink">
                {step.title}
              </h3>
              <p className="mt-3 max-w-prose leading-relaxed text-body">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

// What it costs, in the page's marker colour. `prices` is [{ price, note }].
export function PriceBand({ pen, prices }) {
  return (
    <section className={`on-marker text-marker-ink ${PENS[pen].band}`}>
      <div className="wrap grid gap-y-8 py-14 md:grid-cols-[auto_1fr] md:py-20">
        {prices.map(({ price, note }) => (
          <p
            key={price}
            className="border-marker-ink font-display text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.03em] [text-wrap:balance] last:border-t last:pt-8 md:last:border-t-0 md:last:border-l md:last:pt-0 md:first:pr-10 md:last:pl-10 lg:first:pr-16 lg:last:pl-16"
          >
            {price}
            <span className="mt-4 block max-w-md font-sans text-lead font-normal tracking-normal [text-wrap:wrap]">
              {note}
            </span>
          </p>
        ))}
      </div>
    </section>
  );
}

const PlusMinus = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    aria-hidden="true"
    className="mt-0.5 h-6 w-6 shrink-0 text-ink"
  >
    <path d="M5 12h14" />
    <path
      d="M12 5v14"
      className="origin-center transition-transform duration-200 ease-out group-open/faq:rotate-90 motion-reduce:transition-none"
    />
  </svg>
);

export function Faq({ pen, title, faqs }) {
  return (
    <Section>
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-[1fr_2fr]">
        <div>
          <SectionHeading title={title} />
        </div>
        <div className="border-b border-line">
          {faqs.map((faq) => (
            <details key={faq.q} className="group/faq border-t border-line">
              <summary className="group flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg font-semibold text-ink md:py-6 md:text-xl [&::-webkit-details-marker]:hidden">
                <span>
                  <span className={`swipe ${PENS[pen].swipe}`}>{faq.q}</span>
                </span>
                <PlusMinus />
              </summary>
              <p className="max-w-[68ch] pt-2 pb-8 leading-relaxed text-body md:pr-12">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

const labelClass = "block font-semibold text-ink";
const inputClass =
  "mt-2 min-h-[3rem] w-full rounded-lg border border-ink/50 bg-page px-4 py-3 text-ink placeholder:text-muted hover:border-ink focus:border-ink focus-visible:outline-offset-0";

// One form for all three pages. `source` goes in front of the message in the
// mail, `formId` names the form in the analytics event, `text` is the copy.
export function LandingContactForm({ source, formId, text }) {
  const [status, setStatus] = useState("idle"); // idle | submitting | error

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("submitting");
    const form = e.currentTarget;
    try {
      const res = await fetch(CONTACT_FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: form.name.value,
          email: form.email.value,
          message: `[${source}] ${form.message.value}`,
        }),
      });
      if (res.ok) {
        track("contact_submit", { form: formId });
        window.location.href = "/thanks";
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-line bg-card p-5 sm:p-8"
    >
      <div>
        <label htmlFor="name" className={labelClass}>
          {text.name}
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          autoComplete="name"
          placeholder={text.namePlaceholder}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="email" className={labelClass}>
          {text.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={text.emailPlaceholder}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="message" className={labelClass}>
          {text.message}
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder={text.messagePlaceholder}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={status === "submitting"}
        className="btn btn-primary w-full sm:w-auto"
      >
        {status === "submitting" ? text.sending : text.send}
      </button>
      {status === "error" && (
        <p role="alert" className="text-red-700 dark:text-red-400">
          {text.error}
        </p>
      )}
    </form>
  );
}

// The children are the lines under the email address: place, invoicing and a
// link onwards. The form comes in as `form`.
export function ContactSection({ id, pen, title, intro, form, children }) {
  return (
    <Section id={id} sunk>
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-2">
        <div>
          <SectionHeading title={title} intro={intro} />
          <p className="mt-6">
            <a
              href={`mailto:${userData.email}`}
              className={`${linkClass} text-lead ${PENS[pen].link}`}
            >
              {userData.email}
            </a>
          </p>
          <div className="mt-3 space-y-1 text-muted">{children}</div>
        </div>
        {form}
      </div>
    </Section>
  );
}

// Quiet link at the end of the contact text.
export function MoreLink({ href, children }) {
  return (
    <p className="pt-3">
      <Link
        href={href}
        className="inline-flex min-h-[2.75rem] items-center gap-1.5 font-semibold text-ink underline decoration-ink/30 decoration-2 underline-offset-4 hover:decoration-ink"
      >
        {children}
        <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </p>
  );
}
