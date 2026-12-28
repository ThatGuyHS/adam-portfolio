import React from "react";
import Link from "next/link";
import ContainerBlock from "../components/ContainerBlock";
import { Mark } from "../components/ui";

const ThanksPage = () => {
  return (
    <ContainerBlock
      title="Thanks for reaching out | Adam Peleback"
      description="Thank you for your message. Adam will get back to you shortly."
      robots="noindex, nofollow"
    >
      <section className="wrap pb-20 pt-10 md:pb-32 md:pt-16">
        <p className="font-display text-title font-bold">
          <Mark>Message sent</Mark>
        </p>
        <h1 className="mt-6 font-display text-display font-bold text-ink">
          Thank you!
        </h1>
        <p className="mt-6 max-w-xl text-lead">
          Your message has been sent and I&apos;ll get back to you within a
          day. <span lang="sv">Tack, jag hör av mig inom en dag.</span>
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/projects" className="btn btn-primary">
            Browse my projects
          </Link>
          <Link href="/" className="btn btn-secondary">
            Back to the start page
          </Link>
        </div>
      </section>
    </ContainerBlock>
  );
};

export default ThanksPage;
