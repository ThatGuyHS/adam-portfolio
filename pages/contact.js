import React from "react";
import ContainerBlock from "../components/ContainerBlock";
import Contact from "../components/Contact";
import { SITE_URL as siteUrl } from "@constants/site";

export default function contact() {
  return (
    <ContainerBlock
      title="Contact Adam Peleback | Web Developer and QA Engineer"
      description="Get in touch with Adam Peleback for frontend development, test automation, and esports project collaborations."
      keywords="contact Adam Peleback, web developer contact, web development services"
      structuredData={{
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: "Contact Adam Peleback",
        url: `${siteUrl}/contact`,
      }}
    >
      <Contact />
    </ContainerBlock>
  );
}
