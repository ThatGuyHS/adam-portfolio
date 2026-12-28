import ContainerBlock from "../components/ContainerBlock";
import Modal from "../components/Modal";
import { ArrowRightIcon } from "../components/Icons";
import { Steps } from "../components/landing";
import { Mark, TagList } from "../components/ui";
import { useState } from "react";
import Link from "next/link";
import { SITE_URL as siteUrl } from "@constants/site";
import services from "@constants/services";

// Each service has its own marker colour, the same one its landing page uses.
const PENS = {
  "Web Development": "web",
  "Test Automation": "test",
  "Discord Bot Development": "discord",
  "Esports Tournament Administration": "esports",
};

// The service title with a marker stroke on its first word.
function MarkedTitle({ title }) {
  const [first, ...rest] = title.split(" ");
  return (
    <>
      <Mark pen={PENS[title]} className="mr-[0.08em]">
        {first}
      </Mark> {rest.join(" ")}
    </>
  );
}

export default function Services() {
  const [selectedService, setSelectedService] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const processSteps = [
    {
      title: "Discover",
      description:
        "We agree on what you need, what is out of scope and what it will cost.",
    },
    {
      title: "Build",
      description:
        "I build in short iterations and show you working versions along the way.",
    },
    {
      title: "Launch",
      description:
        "I test everything before launch and hand over the code with documentation, so you aren't tied to me.",
    },
  ];

  const handleReadMore = (service) => {
    setSelectedService(service);
    setIsModalOpen(true);
  };

  return (
    <ContainerBlock
      title="Services | Adam Peleback"
      description="Freelance web development, test automation, Discord bots and esports tournament administration by Adam Peleback in Stockholm."
      keywords="frontend development services, test automation services, esports tournament administration"
      structuredData={{
        "@context": "https://schema.org",
        "@type": "Service",
        serviceType: "Frontend Development and QA Services",
        provider: {
          "@type": "Person",
          name: "Adam Peleback",
          url: siteUrl,
        },
      }}
    >
      <section className="bg-page">
        <header className="wrap pt-10 pb-12 md:pt-16 md:pb-20">
          <h1 className="font-display text-display font-bold text-ink">
            Services
          </h1>
          <div className="mt-8 grid gap-x-10 gap-y-4 lg:grid-cols-[5fr_7fr] lg:items-baseline">
            <h2 className="max-w-md font-display text-heading font-bold text-ink md:text-4xl">
              Web, testing, Discord bots and esports.
            </h2>
            <p className="max-w-2xl text-lead text-body">
              I take freelance work alongside my job as a system tester at
              Decerno. You get a scope and a price before I start, and you deal
              with me directly the whole way.
            </p>
          </div>
        </header>

        <div className="wrap pb-16 md:pb-24">
          {services.map((service) => (
            <article
              key={service.title}
              className="grid gap-x-10 gap-y-6 border-t border-line py-10 md:py-14 lg:grid-cols-[5fr_7fr] lg:items-baseline"
            >
              <div>
                <h2 className="font-display text-title font-bold text-ink">
                  <MarkedTitle title={service.title} />
                </h2>
                <p className="mt-3 text-muted">{service.highlight}</p>
              </div>
              <div>
                <p className="max-w-prose text-lead text-body">
                  {service.shortDescription}
                </p>
                <TagList items={service.deliverables} className="mt-5" />
                <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                  <Link href="/contact" className="btn btn-secondary">
                    Start a project
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleReadMore(service)}
                    className="min-h-[2.75rem] font-semibold text-ink underline decoration-ink/30 decoration-2 underline-offset-4 hover:decoration-ink"
                  >
                    Read details
                  </button>
                  {service.page && (
                    <Link
                      href={service.page}
                      className="inline-flex min-h-[2.75rem] items-center gap-1.5 font-semibold text-ink underline decoration-ink/30 decoration-2 underline-offset-4 hover:decoration-ink"
                    >
                      {service.pageLabel}
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Steps
        title="How we work together"
        steps={processSteps}
        action={
          <Link href="/contact" className="btn btn-secondary">
            Send a message
          </Link>
        }
      />

      <section className="on-marker bg-marker-web text-marker-ink">
        <div className="wrap flex flex-col gap-8 py-16 md:flex-row md:items-end md:justify-between md:py-24">
          <div>
            <h2 className="font-display text-title font-bold">
              Something else in mind?
            </h2>
            <p className="mt-4 max-w-xl text-lead">
              If your project doesn&apos;t fit one of these, send me a short
              description and we&apos;ll work out a scope that fits your team,
              stack and timeline.
            </p>
          </div>
          <Link
            href="/contact"
            className="btn shrink-0 self-start bg-marker-ink text-white hover:bg-marker-ink/80 md:self-auto"
          >
            Contact me
          </Link>
        </div>
      </section>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedService && <MarkedTitle title={selectedService.title} />}
        content={selectedService?.fullDescription}
      />
    </ContainerBlock>
  );
}
