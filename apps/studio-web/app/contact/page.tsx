import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a project with HARI CREATIVES. Share what you are building.",
  alternates: { canonical: "/contact" },
};

type PageProps = {
  searchParams: Promise<{ type?: string }>;
};

export default async function ContactPage({ searchParams }: PageProps) {
  const { type } = await searchParams;

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">Contact</p>
          <h1>Have a project in mind?</h1>
          <p>Tell me what you're building. Let's create an experience your customers remember.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap contact-card" style={{ maxWidth: "42rem" }}>
          <ContactForm defaultType={type ?? ""} />
        </div>
      </section>
    </>
  );
}
