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
  Section,
  Steps,
  WorkList,
} from "../components/landing";
import { Mark, SectionHeading } from "../components/ui";
import { SITE_URL as siteUrl } from "@constants/site";
import userData from "@constants/data";

// Landing page in Swedish targeting "frilansande webbkonsult" — the copy is
// aimed at Swedish businesses looking for help with their website, so
// everything below is intentionally in Swedish while the rest of the site
// stays in English.

const offers = [
  {
    title: "Webbutveckling",
    blurb:
      "Nya webbplatser och webbappar i React och Next.js, eller i WordPress när det passar bättre. Sajterna fungerar i mobilen, laddar snabbt och har den tekniska SEO:n på plats från start.",
    points: ["Nya webbplatser", "Webbappar & integrationer", "React/Next.js/WordPress"],
  },
  {
    title: "Prestanda & teknisk hälsa",
    blurb:
      "Core Web Vitals, tillgänglighet och teknisk SEO. Jag mäter, hittar det som gör sajten långsam och rättar det själv i koden.",
    points: ["Core Web Vitals", "Tillgänglighet", "Teknisk genomlysning"],
  },
  {
    title: "SEO & synlighet",
    blurb:
      "Sökordsstrategi, innehållsstruktur och strukturerad data för Google och AI-sök (AI Overviews, ChatGPT, Perplexity). Jag driver egna sajter och följer i Search Console vad som fungerar och inte.",
    points: ["Sökordsstrategi", "AI-sök (GEO)", "Strukturerad data"],
  },
  {
    title: "Förvaltning & vidareutveckling",
    blurb:
      "Löpande support, nya funktioner och kvalitetssäkring av befintliga sajter. Jag har jobbat som testare sedan 2018, så det jag bygger testas innan det går live.",
    points: ["Löpande support", "Nya funktioner", "Testning & QA"],
  },
];

const steps = [
  {
    title: "Behov & genomlysning",
    description:
      "Vi börjar med ett kort samtal om vad ni vill uppnå. Har ni redan en sajt går jag igenom den tekniskt: hastighet, struktur och synlighet i sök.",
  },
  {
    title: "Prioriterad plan med fast offert",
    description:
      "Ni får en kort plan där det som ger mest effekt står först. Varje punkt har en motivering och antingen ett fast pris eller en timuppskattning.",
  },
  {
    title: "Leverans & uppföljning",
    description:
      "Jag gör jobbet själv och stämmer av med er under tiden. Efter lanseringen mäter jag resultatet, så att ni ser vad ändringarna gav.",
  },
];

const faqs = [
  {
    q: "Vad kostar en frilansande webbkonsult?",
    a: "Frilansande webbkonsulter i Sverige tar normalt 900–1 500 kr/h beroende på erfarenhet och inriktning. Mitt timpris är 900 kr/h exkl. moms. Avgränsade projekt får ett fast pris; en teknisk genomlysning med prioriterad åtgärdslista kostar till exempel 9 500 kr exkl. moms. Löpande samarbeten prissätts per månad efter omfattning.",
  },
  {
    q: "Vilka tekniker arbetar du med?",
    a: "Främst React, Next.js, TypeScript och Tailwind CSS, med Supabase eller ett headless CMS som Strapi och Contentful i botten när sajten behöver data eller redaktörsflöden. Jag arbetar även med WordPress när det är rätt verktyg för uppgiften.",
  },
  {
    q: "Tar du både nya byggen och befintliga sajter?",
    a: "Ja. Jag bygger nya webbplatser från grunden, men minst lika ofta handlar uppdragen om befintliga sajter: vidareutveckling, prestandaoptimering, tillgänglighet eller bättre synlighet i sök.",
  },
  {
    q: "Hjälper du till med SEO också?",
    a: "Ja. Jag driver flera egna innehålls- och jämförelsesajter och jobbar med både vanlig Google-SEO och AI-sök, alltså att synas i AI Overviews och i svaren från ChatGPT och Perplexity. När jag bygger en sajt ingår den tekniska SEO:n, eftersom det är jag som skriver koden.",
  },
  {
    q: "Arbetar du på distans?",
    a: "Ja. Jag utgår från Stockholm och arbetar på distans med kunder i hela Sverige. Fysiska möten går bra i Stockholmsområdet när det behövs.",
  },
  {
    q: "Vad skiljer dig från en webbyrå?",
    a: "Hos en byrå betalar du ofta för projektledning, säljare och juniora utvecklare. Hos mig pratar du direkt med den som gör jobbet: en utvecklare med bakgrund inom QA och SEO som också driver egna sajter.",
  },
];

const formText = {
  name: "Namn",
  namePlaceholder: "Ditt namn",
  email: "E-post",
  emailPlaceholder: "du@foretaget.se",
  message: "Meddelande",
  messagePlaceholder: "Berätta kort om er sajt eller idé och vad ni vill uppnå",
  send: "Skicka",
  sending: "Skickar…",
  error: `Meddelandet gick inte fram. Försök igen, eller mejla mig direkt på ${userData.email}.`,
};

// The project blurbs in data.js are in English, so this page carries its own
// Swedish ones. Titles must match data.js for the slug and live link lookup.
const PROOF = [
  {
    title: "Svenska Esportförbundet",
    blurb:
      "Förbundets officiella webbplats, byggd som frilansuppdrag i Next.js med ett headless Strapi-CMS. Förbundet publicerar nyheter och uppdaterar sidor själva.",
  },
  {
    title: "Adluelno",
    blurb:
      "Webbplats för en svensk konsultfirma inom affärsrådgivning, byggd i Next.js och TypeScript.",
  },
  {
    title: "PXB Media",
    blurb:
      "Webbplats för produktionsbolaget PXB Media, som gör esportsändningar. Innehållet redigeras i Contentful.",
  },
  {
    title: "Vinterplatsen",
    blurb:
      "Min egen katalog över vinterförvaring för båt, husvagn, husbil, MC och bil i hela Sverige, med anläggningarnas egna priser och guider. Anläggningarna hämtas med skript och kompletteras för hand.",
  },
];

export default function Webbkonsult() {
  const proofSites = PROOF.map(({ title, blurb }) => {
    const project = userData.projects.find((p) => p.title === title);
    return project && { ...project, blurb };
  }).filter(Boolean);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      "@id": `${siteUrl}/webbkonsult#service`,
      name: "Adam Peleback, frilansande webbkonsult",
      url: `${siteUrl}/webbkonsult`,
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
        "Webbutveckling",
        "React",
        "Next.js",
        "WordPress",
        "Core Web Vitals",
        "Teknisk SEO",
        "AI-sök (GEO)",
        "Testautomatisering",
      ],
      inLanguage: "sv-SE",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${siteUrl}/webbkonsult#faq`,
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
      title="Frilansande webbkonsult i Stockholm — webbutveckling, prestanda & SEO | Adam Peleback"
      description="Frilansande webbkonsult i Stockholm. Jag bygger webbplatser i React och Next.js och förbättrar prestanda och synlighet i Google och AI-sök. 900 kr/h, på distans i hela Sverige."
      ogLocale="sv_SE"
      structuredData={structuredData}
    >
      <div lang="sv">
        <LandingHero
          eyebrow="Stockholm & distans i hela Sverige"
          title={
            <>
              Frilansande{" "}
              <span className="whitespace-nowrap">
                <Mark pen="web" draw>webbkonsult</Mark> —
              </span>{" "}
              från idé till snabb, synlig webbplats
            </>
          }
          primary={{ href: "#kontakt", label: "Boka kostnadsfritt samtal" }}
          secondary={{ href: "#bevis", label: "Se ett urval av projekt" }}
        >
          Jag heter Adam Peleback och bygger webbplatser åt svenska företag.
          Jag tar också hand om befintliga sajter: vidareutveckling, prestanda
          och synlighet i Google och AI-sök. Du har kontakt med mig hela vägen,
          och det är jag som designar, bygger och testar. Vid sidan av
          kunduppdragen driver jag egna sajter, med egna pengar på spel.
        </LandingHero>

        <Section id="bevis" sunk>
          <SectionHeading
            title="Sajter jag har byggt åt kunder och åt mig själv"
            intro="Tre kunduppdrag och en av mina egna sajter. Alla fyra är byggda i Next.js."
          />
          <WorkList
            pen="web"
            lead
            projects={proofSites}
            liveLabel="Besök live-sajten"
            newTabLabel="öppnas i en ny flik"
            imageAlt={(title) => `Skärmbild av ${title}`}
          />
        </Section>

        <Offers title="Från analys till färdig kod" offers={offers} />

        <Steps title="Från första samtal till lansering" steps={steps} />

        <PriceBand
          pen="web"
          prices={[
            { price: "900 kr/h", note: "exkl. moms" },
            {
              price: "Fast pris per projekt",
              note: (
                <>
                  offert efter ett kort samtal, t.ex. teknisk genomlysning för{" "}
                  <span className="whitespace-nowrap">9 500 kr</span>
                </>
              ),
            },
          ]}
        />

        <Faq pen="web" title="Frågor och svar" faqs={faqs} />

        <ContactSection
          id="kontakt"
          pen="web"
          title="Har du ett webbprojekt, stort eller litet?"
          intro="Berätta kort om er sajt eller idé, så återkommer jag inom en dag med en första bedömning. Det kostar ingenting och ni binder er inte till något."
          form={
            <LandingContactForm
              source="Webbkonsult"
              formId="webbkonsult"
              text={formText}
            />
          }
        >
          <p>Stockholm · distans i hela Sverige</p>
          <p>Jag fakturerar genom Adluelno.</p>
          <MoreLink href="/projects">Se hela portfolion</MoreLink>
        </ContactSection>
      </div>
    </ContainerBlock>
  );
}
