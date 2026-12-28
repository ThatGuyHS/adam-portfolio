import React from "react";
import ContainerBlock from "../components/ContainerBlock";
import {
  ContactSection,
  Faq,
  LandingContactForm,
  LandingHero,
  MoreLink,
  Offers,
  PriceBand,
  Row,
  Rows,
  Section,
  Steps,
  WorkList,
} from "../components/landing";
import { Mark, SectionHeading } from "../components/ui";
import { SITE_URL as siteUrl } from "@constants/site";
import userData from "@constants/data";

// Landing page for custom Discord bot development. Unlike /webbkonsult
// (which targets Swedish businesses, in Swedish) this page is in English —
// Discord communities and the Create Discord Bot service are international.

const offers = [
  {
    title: "Moderation & community",
    blurb:
      "Auto-moderation, role management, welcome flows and custom commands, so a growing server doesn't need moderators online around the clock.",
    points: ["Auto-moderation", "Role & onboarding automation", "Custom commands"],
  },
  {
    title: "Esports & tournament bots",
    blurb:
      "Map vetoes, team registration, league server setup and announcements. I've run tournaments professionally, co-built Clutch Group's map-veto bot and Svenska Onlineligan's registration bot, and wrote the Discord tooling behind Rivals League.",
    points: ["Map veto & match flows", "Registration & roles", "League server setup"],
  },
  {
    title: "Integrations & automation",
    blurb:
      "Connect Discord to your website, database, CMS, payment flow or third-party APIs. Events from those systems show up in your server, and slash commands can act on them.",
    points: ["Website & API integrations", "Webhooks & notifications", "Slash commands"],
  },
  {
    title: "Hosting, upkeep & support",
    blurb:
      "Deployment, monitoring and updates, so the bot keeps working when Discord changes things. I've worked in QA since 2018, and bots get tested before they go live.",
    points: ["Deployment & hosting setup", "Monitoring & updates", "Ongoing support"],
  },
];

const steps = [
  {
    title: "Scope call",
    description:
      "A short call about your server or product: what the bot should do and who will use it. Afterwards you get a feature list.",
  },
  {
    title: "Fixed quote & build",
    description:
      "You get a fixed price or a clear hourly estimate before anything is built. Then I build in short iterations, and you test the bot on a staging server as features land.",
  },
  {
    title: "Launch & support",
    description:
      "The bot goes live on your server with hosting sorted. I stay available for tweaks, new features and the occasional Discord API surprise.",
  },
];

// Client bots. Facts come from the bots' own repositories; co-built work is
// credited as such.
const clientBots = [
  {
    client: "Clutch Group",
    title: "CS2 and VALORANT map-veto bot",
    text: "Team captains ban and pick maps with buttons. The bot works out the ban and pick order for best-of-one up to best-of-five, handles side picks, picks the decider automatically and posts a summary with the map images. Another developer built the base; I rewrote the veto flow on top of it.",
    stack: "NestJS · discord.js · MySQL",
    credit: "Co-built",
  },
  {
    client: "Clutch Group",
    title: "Support ticket bot",
    text: "Admins post a control panel with buttons for support, match and custom tickets. Each ticket becomes a private channel that can be closed, reopened or deleted, and deleting it saves an HTML transcript of the conversation.",
    stack: "discord.js · SQLite",
  },
  {
    client: "Svenska Onlineligan",
    title: "League registration and setup bot",
    text: "Teams register through a card with buttons for adding players and requesting subs, seeding syncs with Google Sheets, and the bot creates every team's channels and roles. In July 2025 it set up 138 channels and 123 roles for 131 League of Legends teams.",
    stack: "discord.js · SQLite · Google Sheets",
    credit: "Co-built",
  },
];

const faqs = [
  {
    q: "What does a custom Discord bot cost?",
    a: "Small utility bots (a few commands, a welcome flow, some automation) usually get a fixed quote after a short call. Larger bots with integrations, databases or tournament logic are priced per project or at my hourly rate of 900 SEK/hour (about €80, excl. VAT). You know the price before I start building.",
  },
  {
    q: "What can a Discord bot actually do?",
    a: "Almost anything you can describe as a rule or a flow: moderate content, assign roles, welcome members, run giveaways, post match results, sync data with your website or database, respond to slash commands, send scheduled announcements, or connect to external APIs. If your community does it manually today, a bot can probably do it automatically.",
  },
  {
    q: "What do you build bots with?",
    a: "Node.js and TypeScript with discord.js, which I've used for bots since 2019, including the Discord tooling for Rivals League. For bots that store data I usually use Supabase or PostgreSQL, and Stripe when payments are involved.",
  },
  {
    q: "Do you host the bot too?",
    a: "Yes. I set up hosting, monitoring and automatic restarts so the bot stays online, and I can either run it for you as part of an ongoing arrangement or hand everything over with documentation so your team owns it fully.",
  },
  {
    q: "Can you take over or extend an existing bot?",
    a: "Usually, yes. I start with a code review to see what shape it's in, then give you an honest recommendation: extend it, refactor it, or rebuild it. You get that assessment before committing to anything.",
  },
  {
    q: "How long does a bot take to build?",
    a: "A focused utility bot is typically live within one to two weeks. Multi-feature bots with integrations and admin flows usually take a few weeks, depending on scope. The scope call gives you a concrete timeline for your case.",
  },
];

const formText = {
  name: "Name",
  namePlaceholder: "Your name",
  email: "Email",
  emailPlaceholder: "you@yourcommunity.gg",
  message: "Message",
  messagePlaceholder:
    "Tell me about your server or product and what the bot should do",
  send: "Send",
  sending: "Sending…",
  error: `The message didn't go through. Try again, or email me directly at ${userData.email}.`,
};

const PROOF_TITLES = ["Rivals League", "Create Discord Bot"];

export default function DiscordBots() {
  const proofProjects = PROOF_TITLES.map((title) =>
    userData.projects.find((p) => p.title === title)
  ).filter(Boolean);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${siteUrl}/discord-bots#service`,
      serviceType: "Custom Discord bot development",
      name: "Adam Peleback, custom Discord bot development",
      url: `${siteUrl}/discord-bots`,
      provider: {
        "@type": "Person",
        name: userData.name,
        url: siteUrl,
        email: userData.email,
      },
      areaServed: "Worldwide",
      description:
        "Custom Discord bots for communities, esports organizations and products: moderation, tournament operations, integrations and hosting.",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${siteUrl}/discord-bots#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <ContainerBlock
      title="Custom Discord Bot Development | Adam Peleback"
      description="Custom Discord bots for communities, esports organizations and products: moderation, tournament operations, integrations and hosting. Built with discord.js by a developer who has made Discord bots since 2019."
      structuredData={structuredData}
    >
      <LandingHero
        eyebrow="Communities · Esports · Products"
        title={
          <>
            Custom <Mark pen="discord" draw>Discord bots</Mark> that run your
            server for you
          </>
        }
        primary={{ href: "#contact", label: "Get a free scope call" }}
        secondary={{ href: "#proof", label: "See bots in production" }}
      >
        I&apos;m Adam Peleback, a developer and former esports tournament
        admin. I build Discord bots that moderate communities, run tournaments
        and connect Discord to your other systems, and I&apos;ve been doing it
        since 2019. Clients include Clutch Group and Svenska Onlineligan.
      </LandingHero>

      <Section id="proof" sunk>
        <SectionHeading
          title="Discord work in production"
          intro="Rivals League's Discord server is set up by tooling I wrote, from team channels and roles to go-live alerts, and Create Discord Bot is my productized service for custom bot builds. Below them are bots I've built for clients."
        />
        <WorkList
          pen="discord"
          projects={proofProjects}
          liveLabel="Visit the live site"
          newTabLabel="opens in a new tab"
          imageAlt={(title) => `${title} project screenshot`}
        />
        <h3 className="mt-16 font-display text-heading font-bold text-ink md:mt-24 md:text-4xl">
          Bots built for clients
        </h3>
        <Rows className="mt-8">
          {clientBots.map((bot) => (
            <Row
              key={bot.title}
              aside={
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold text-ink">
                  {bot.client}
                  {bot.credit && (
                    <span className="rounded-md bg-ink/[0.06] px-2 py-1 text-sm font-normal text-body dark:bg-ink/10">
                      {bot.credit}
                    </span>
                  )}
                </p>
              }
            >
              <h4 className="font-display text-heading font-bold text-ink">
                {bot.title}
              </h4>
              <p className="mt-3 max-w-prose leading-relaxed text-body">
                {bot.text}
              </p>
              <p className="mt-4 text-sm text-muted">{bot.stack}</p>
            </Row>
          ))}
        </Rows>
      </Section>

      <Offers
        title="From one command to a whole league's server"
        offers={offers}
      />

      <Steps title="Three steps from idea to bot online" steps={steps} />

      <PriceBand
        pen="discord"
        prices={[
          {
            price: "Fixed quote per bot",
            note: "agreed before the build starts",
          },
          {
            price: "900 SEK/h",
            note: "approx. €80 · excl. VAT · for ongoing work",
          },
        ]}
      />

      <Faq pen="discord" title="Questions & answers" faqs={faqs} />

      <ContactSection
        id="contact"
        pen="discord"
        title="Got a server that deserves a better bot?"
        intro="Tell me what your community or product needs and I'll get back within a day with a first assessment. It's free and you aren't committing to anything."
        form={
          <LandingContactForm
            source="Discord bots"
            formId="discord-bots"
            text={formText}
          />
        }
      >
        <p>Stockholm, Sweden · working remotely worldwide</p>
        <MoreLink href="/projects">See the full portfolio</MoreLink>
      </ContactSection>
    </ContainerBlock>
  );
}
