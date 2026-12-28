import React from "react";
import ContainerBlock from "../components/ContainerBlock";
import Experience from "../components/Experience";
import { SITE_URL as siteUrl } from "@constants/site";

export default function experience({ now }) {
  return (
    <ContainerBlock
      title="Experience | Adam Peleback"
      description="Professional experience in web development, QA engineering and esports operations."
      keywords="Adam Peleback experience, frontend engineer, QA developer, esports"
      structuredData={{
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        name: "Adam Peleback Experience",
        url: `${siteUrl}/experience`,
      }}
    >
      <Experience now={now} />
    </ContainerBlock>
  );
}

// The career chart ends at the month the page is built in. Passing it as a prop
// keeps the server and the browser on the same month.
export const getStaticProps = async () => ({
  props: { now: new Date().toISOString().slice(0, 7) },
});
