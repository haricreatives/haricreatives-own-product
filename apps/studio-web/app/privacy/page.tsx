import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How HARI CREATIVES handles enquiry details submitted through this website.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">Privacy</p>
          <h1>Enquiry details stay with the project conversation.</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap about-panel">
          <p>
            The contact form collects a name, email address, optional business name, project type, budget range and
            project description. Those details are used only to respond to the enquiry.
          </p>
          <p>
            Delivery happens only when enquiry email settings are configured for this site. If delivery is not
            configured, the form reports that the message was not sent.
          </p>
          <p>This page does not list a public email address or phone number.</p>
        </div>
      </section>
    </>
  );
}
