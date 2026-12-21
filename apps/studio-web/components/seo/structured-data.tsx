import { founder } from "@/data/founder";
import { capabilities, site } from "@/data/site";

/**
 * Site-wide JSON-LD structured data.
 *
 * Helps Google understand HARICREATIVES as a real organization tied to a real
 * person, which is what makes a brand search ("haricreatives") surface the site
 * with rich results and makes the brand eligible for a knowledge panel.
 *
 * Only real, verifiable facts go in here — real name, real profiles, real
 * services. No invented ratings, review counts, or awards.
 */
export function StructuredData() {
  const logoUrl = `${site.url}/images/brand/hc-primary.png`;

  const graph = [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": `${site.url}/#organization`,
      name: site.name,
      alternateName: "Hari Creatives",
      url: site.url,
      logo: {
        "@type": "ImageObject",
        url: logoUrl,
      },
      image: `${site.url}/images/hero/hero-tree-glow.webp`,
      description: site.description,
      slogan: site.tagline,
      email: founder.email,
      areaServed: "Worldwide",
      knowsAbout: capabilities.map((capability) => capability.title),
      founder: {
        "@type": "Person",
        "@id": `${site.url}/#founder`,
      },
      sameAs: [founder.linkedin, founder.github],
    },
    {
      "@type": "Person",
      "@id": `${site.url}/#founder`,
      name: founder.name,
      alternateName: founder.alias,
      jobTitle: founder.role,
      email: founder.email,
      url: `${site.url}/about`,
      worksFor: { "@id": `${site.url}/#organization` },
      sameAs: [founder.linkedin, founder.github],
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      inLanguage: "en",
      publisher: { "@id": `${site.url}/#organization` },
    },
  ];

  const json = {
    "@context": "https://schema.org",
    "@graph": graph,
  };

  return (
    <script
      type="application/ld+json"
      // Static, server-rendered data only — no user input is interpolated here.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
