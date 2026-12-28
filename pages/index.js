import ContainerBlock from "../components/ContainerBlock";
import Hero from "../components/Hero";
import HomeServices from "../components/HomeServices";
import SelectedWork from "../components/SelectedWork";
import VillageTeaser from "../components/VillageTeaser";
import ContactBand from "../components/ContactBand";
import { SITE_URL as siteUrl } from "@constants/site";
import caseStudies from "@constants/caseStudies";

export default function Home({ caseStudySlugs }) {
  return (
    <ContainerBlock
      title="Adam Peleback | Web Developer and QA Engineer"
      description="Web developer and QA engineer in Stockholm. I build websites, web apps and esports platforms in React and Next.js, and I have tested software since 2018."
      keywords="Adam Peleback, web developer, QA engineer, React developer, Next.js developer, esports"
      structuredData={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Adam Peleback",
        url: siteUrl,
        inLanguage: "en",
      }}
    >
      <Hero />
      <SelectedWork caseStudySlugs={caseStudySlugs} />
      <VillageTeaser />
      <HomeServices />
      <ContactBand />
    </ContainerBlock>
  );
}

export const getStaticProps = async () => ({
  props: { caseStudySlugs: Object.keys(caseStudies) },
});
