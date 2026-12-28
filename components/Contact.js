import { track } from "@vercel/analytics";
import React, { useState } from "react";
import Link from "next/link";
import userData from "@constants/profile";
import { CONTACT_FORM_ENDPOINT } from "@constants/site";
import { GitHubIcon, InstagramIcon, LinkedInIcon } from "./Icons";
import { PageHeader } from "./ui";

const SOCIAL = [
  { href: userData.socialLinks.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  { href: userData.socialLinks.github, label: "GitHub", Icon: GitHubIcon },
  { href: userData.socialLinks.instagram, label: "Instagram", Icon: InstagramIcon },
];

const SERVICES = [
  { href: "/webbkonsult#kontakt", label: "Webbkonsult (på svenska)", lang: "sv", mark: "mark-web" },
  { href: "/testkonsult#kontakt", label: "Testkonsult (på svenska)", lang: "sv", mark: "mark-test" },
  { href: "/discord-bots#contact", label: "Custom Discord bots", mark: "mark-discord" },
];

const inputClass =
  "mt-2 block min-h-[3rem] w-full rounded-lg border border-ink/50 bg-page px-4 py-2.5 text-ink placeholder:text-muted hover:border-ink focus:border-ink focus-visible:outline-offset-0";

const labelClass = "block font-semibold text-ink";

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | submitting | error

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");

    try {
      const res = await fetch(CONTACT_FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        track("contact_submit", { form: "contact" });
        window.location.href = "/thanks";
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <>
      <PageHeader title="Contact" />
      <section className="wrap grid gap-12 pb-16 md:pb-24 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <h2 className="font-display text-title font-bold text-ink">
            Get in touch, let&apos;s talk.
          </h2>
          <p className="mt-4 max-w-md text-lead">
            Fill in the form or email me directly. I usually reply within a
            day.
          </p>
          <p className="mt-6">
            <a
              href={`mailto:${userData.email}`}
              className="link inline-block py-2 font-display text-[1.375rem] font-bold sm:text-heading"
            >
              {userData.email}
            </a>
          </p>
          <p className="mt-2">{userData.address}</p>
          <ul className="-ml-3 mt-3 flex">
            {SOCIAL.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  aria-label={`Adam Peleback on ${label}`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-body hover:bg-ink/5 hover:text-ink"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-10 max-w-md border-t border-line pt-6">
            <p className="font-semibold text-ink">
              Writing about a specific service?
            </p>
            <ul className="mt-2">
              {SERVICES.map(({ href, label, lang, mark }) => (
                <li key={href}>
                  <Link
                    href={href}
                    lang={lang}
                    className="inline-flex min-h-[2.75rem] items-center gap-3 underline-offset-4 hover:text-ink hover:underline"
                  >
                    <span aria-hidden="true" className={`mark ${mark} ml-0.5 h-3 w-5 shrink-0`} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <form
          onSubmit={handleSubmit}
          className="space-y-6 self-start rounded-xl bg-sunk p-5 sm:p-8 lg:p-10"
        >
          <div>
            <label htmlFor="name" className={labelClass}>
              Name
            </label>
            <input
              type="text"
              className={inputClass}
              name="name"
              id="name"
              autoComplete="name"
              required
              value={formData.name}
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>
              Email
            </label>
            <input
              type="email"
              className={inputClass}
              name="email"
              id="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="message" className={labelClass}>
              Message
            </label>
            <textarea
              rows="6"
              className={inputClass}
              name="message"
              id="message"
              required
              placeholder="What are you building, and what do you need help with?"
              value={formData.message}
              onChange={handleChange}
            ></textarea>
          </div>
          {status === "error" && (
            <p role="alert" className="font-semibold text-red-700 dark:text-red-400">
              Something went wrong. Please try again, or email me at{" "}
              {userData.email}.
            </p>
          )}
          <button
            type="submit"
            disabled={status === "submitting"}
            className="btn btn-primary w-full sm:w-auto"
          >
            {status === "submitting" ? "Sending…" : "Send message"}
          </button>
        </form>
      </section>
    </>
  );
}
