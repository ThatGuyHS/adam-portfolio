import React from "react";
import ContainerBlock from "../components/ContainerBlock";
import AboutMe from "../components/AboutMe";
import { SITE_URL as siteUrl } from "@constants/site";

export default function about() {
  return (
    <ContainerBlock
      title="About Adam Peleback | Web Developer and QA Engineer in Stockholm"
      description="Adam Peleback is a web developer and QA engineer in Stockholm with a background in React, Next.js, test automation and esports."
      keywords="Adam Peleback, web developer, QA engineer, Next.js developer, React developer, Stockholm"
      structuredData={{
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "About Adam Peleback",
        url: `${siteUrl}/about`,
      }}
    >
      <AboutMe />
    </ContainerBlock>
  );
}
