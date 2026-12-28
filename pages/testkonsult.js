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
} from "../components/landing";
import { Mark, SectionHeading } from "../components/ui";
import { SITE_URL as siteUrl } from "@constants/site";
import userData from "@constants/profile";

// Landing page in Swedish targeting "testkonsult" / "testautomatisering" —
// aimed at Swedish teams that need QA help, so the copy is in Swedish while
// the rest of the site stays in English. Its marker colour is the testing lime.

const offers = [
  {
    title: "Testautomatisering",
    blurb:
      "Automatiserade tester som fångar regressioner innan kunderna gör det: enhetstester, integrationstester och end-to-end-flöden, byggda med verktyg som passar er stack.",
    points: ["End-to-end-tester", "Enhets- & integrationstester", "Testtäckning där det gör nytta"],
  },
  {
    title: "CI/CD & kvalitetsgrindar",
    blurb:
      "Testerna gör mest nytta när de körs vid varje ändring. Jag lägger in dem i er CI-pipeline med kvalitetsgrindar, så att ett rött bygge stoppar felet innan det hamnar i en release.",
    points: ["Tester i CI-pipelinen", "Kvalitetsgrindar före release", "Snabb återkoppling till utvecklare"],
  },
  {
    title: "Manuell & utforskande testning",
    blurb:
      "Allt går inte att automatisera. Jag testar era viktigaste flöden för hand, som betalning och registrering, och skriver buggrapporter som utvecklarna kan agera på direkt.",
    points: ["Kritiska användarflöden", "Utforskande testning", "Tydliga buggrapporter"],
  },
  {
    title: "Teststrategi & rådgivning",
    blurb:
      "Vad ska automatiseras först, och vad är inte värt att testa alls? På G-Loot gav jag utvecklingsteamen råd i testfrågor, och jag hjälper er ta fram en strategi som passar hur ni jobbar.",
    points: ["Teststrategi", "Rådgivning till utvecklingsteam", "Prioritering efter risk"],
  },
];

const roles = [
  {
    role: "Systemtestare, Decerno",
    period: "2025–",
    text: "Systemtestning och mjukvarutestning av verksamhetssystem, som anställd testare i pågående utvecklingsprojekt.",
  },
  {
    role: "QA Developer, G-Loot",
    period: "2021–2022",
    text: "Testautomatisering och manuell testning av kritiska användarflöden på en esportplattform med riktiga pengar i omlopp, plus rådgivning till utvecklingsteamen i testfrågor.",
  },
  {
    role: "QA Tester, G-Loot Esports",
    period: "2018–2021",
    text: "Kvalitetssäkring av Global Loot League-plattformen genom turneringar och releaser, i tätt samarbete med tech-teamet.",
  },
];

const steps = [
  {
    title: "Nulägesgenomgång",
    description:
      "Vi går igenom hur ni testar i dag: vad som är automatiserat, var buggarna brukar slinka igenom och var en timmes testarbete gör mest nytta.",
  },
  {
    title: "Prioriterad testplan",
    description:
      "Ni får en plan sorterad efter risk: vilka flöden som automatiseras först, vad som testas manuellt och hur testerna kopplas in i er pipeline. Planen har ett fast pris eller en timuppskattning.",
  },
  {
    title: "Genomförande & överlämning",
    description:
      "Jag skriver testerna, sätter upp körningarna i CI och dokumenterar allt, så att ert team kan ta över och bygga vidare utan mig.",
  },
];

const faqs = [
  {
    q: "Vad kostar en testkonsult?",
    a: "Mitt timpris är 900 kr/h exkl. moms. Avgränsade insatser får ett fast pris efter ett kort samtal, till exempel en genomgång av ert nuvarande testarbete med en prioriterad plan, eller ett första automatiserat testpaket för era viktigaste flöden.",
  },
  {
    q: "Behöver vi verkligen testautomatisering?",
    a: "Om ni släpper ofta och testar för hand inför varje release: förmodligen. Automatisering lönar sig snabbast för flöden som testas om och om igen, som inloggning, betalning och registrering. Allt är inte värt att automatisera, och en del av mitt jobb är att säga var gränsen går.",
  },
  {
    q: "Vilka verktyg och ramverk använder du?",
    a: "Jag väljer verktyg efter er stack. För webben blir det oftast Playwright eller Cypress för end-to-end-tester, enhetstester i det ramverk ni redan använder och testkörningar i er befintliga CI-miljö, till exempel GitHub Actions eller GitLab CI.",
  },
  {
    q: "Kan du förstärka vårt befintliga team?",
    a: "Ja. Uppdragen kan se ut på två sätt: en avgränsad insats där jag bygger upp testningen och lämnar över, eller löpande förstärkning där jag arbetar i ert team som testare. Jag är utvecklare också, så jag läser er kod och pratar med era utvecklare på deras villkor.",
  },
  {
    q: "Arbetar du på distans?",
    a: "Ja. Jag utgår från Stockholm och arbetar på distans med team i hela Sverige. Fysiska möten går bra i Stockholmsområdet när det behövs.",
  },
];

const formText = {
  name: "Namn",
  namePlaceholder: "Ditt namn",
  email: "E-post",
  emailPlaceholder: "du@foretaget.se",
  message: "Meddelande",
  messagePlaceholder: "Berätta kort om er produkt och hur ni testar i dag",
  send: "Skicka",
  sending: "Skickar…",
  error: `Meddelandet gick inte fram. Försök igen, eller mejla mig direkt på ${userData.email}.`,
};

export default function Testkonsult() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/testkonsult#service`,
      name: "Adam Peleback, testkonsult och testautomatisering",
      url: `${siteUrl}/testkonsult`,
      image: `${siteUrl}/adam.png`,
      email: userData.email,
      priceRange: "900 SEK/h",
      areaServed: "SE",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Stockholm",
        addressCountry: "SE",
      },
      knowsAbout: [
        "Testautomatisering",
        "Systemtestning",
        "Manuell testning",
        "Teststrategi",
        "CI/CD",
        "Kvalitetssäkring",
      ],
      inLanguage: "sv-SE",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${siteUrl}/testkonsult#faq`,
      inLanguage: "sv-SE",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <ContainerBlock
      title="Testkonsult & testautomatisering i Stockholm | Adam Peleback"
      description="Testkonsult i Stockholm med bakgrund som QA-utvecklare och systemtestare. Testautomatisering, CI/CD-integration, manuell testning och teststrategi på distans i hela Sverige."
      ogLocale="sv_SE"
      structuredData={structuredData}
    >
      <div lang="sv">
        <LandingHero
          eyebrow="Stockholm & distans i hela Sverige"
          title={
            <>
              <span className="whitespace-nowrap">
                <Mark pen="test" draw>Testkonsult</Mark> —
              </span>{" "}
              automatisera testningen, släpp med gott samvete
            </>
          }
          primary={{ href: "#kontakt", label: "Boka kostnadsfritt samtal" }}
          secondary={{ href: "#bakgrund", label: "Se min QA-bakgrund" }}
        >
          Jag heter Adam Peleback och har testat mjukvara professionellt sedan
          2018, först som QA-testare och QA-utvecklare på G-Loot och i dag som
          systemtestare på Decerno. Jag är också utvecklare, så jag skriver
          testautomatiseringen själv och kopplar in den i er pipeline.
        </LandingHero>

        <Section id="bakgrund" sunk>
          <SectionHeading
            title="Testare sedan 2018, som anställd i utvecklingsteam"
            intro="Erfarenheten kommer från två arbetsplatser: en esportplattform där användarnas pengar fanns i systemet, och verksamhetssystem där fel blir dyra."
          />
          <Rows>
            {roles.map((r) => (
              <Row
                key={r.role}
                aside={
                  <p className="font-display text-heading font-bold tabular-nums text-ink md:text-4xl">
                    {r.period}
                  </p>
                }
              >
                <h3 className="font-display text-heading font-bold text-ink">
                  {r.role}
                </h3>
                <p className="mt-3 max-w-prose leading-relaxed text-body">
                  {r.text}
                </p>
              </Row>
            ))}
          </Rows>
        </Section>

        <Offers title="Från teststrategi till tester som körs" offers={offers} />

        <Steps title="Från nulägesgenomgång till överlämning" steps={steps} />

        <PriceBand
          pen="test"
          prices={[
            { price: "900 kr/h", note: "exkl. moms" },
            {
              price: "Fast pris på avgränsade insatser",
              note: "offert efter ett kort samtal",
            },
          ]}
        />

        <Faq pen="test" title="Frågor och svar" faqs={faqs} />

        <ContactSection
          id="kontakt"
          pen="test"
          title="Testar ni varje release för hand?"
          intro="Berätta kort om er produkt och hur ni testar i dag, så återkommer jag inom en dag med en första bedömning. Det kostar ingenting och ni binder er inte till något."
          form={
            <LandingContactForm
              source="Testkonsult"
              formId="testkonsult"
              text={formText}
            />
          }
        >
          <p>Stockholm · distans i hela Sverige</p>
          <p>Jag fakturerar genom Adluelno.</p>
          <MoreLink href="/webbkonsult">Behöver ni även webbutveckling?</MoreLink>
        </ContactSection>
      </div>
    </ContainerBlock>
  );
}
