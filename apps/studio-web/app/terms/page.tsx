import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms that apply to using the HARICREATIVES website.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">Terms of Service</p>
          <h1>Using this website.</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap about-panel">
          <p>
            This website presents the work and services of HARICREATIVES, an independent creative
            technology studio run by Hari. By browsing the site you agree to the terms below.
          </p>
          <p>
            <strong>Content.</strong> The design, code, copy, logo and visuals on this site belong to
            HARICREATIVES unless stated otherwise. You are welcome to view and share the pages, but
            please do not copy or reuse the work without permission.
          </p>
          <p>
            <strong>Concept demos.</strong> The industry experiences shown here are self-initiated
            concept studies made to demonstrate approach and craft. They are not completed client
            projects, and any business names used in them are illustrative.
          </p>
          <p>
            <strong>Enquiries.</strong> Submitting the contact form starts a conversation about a
            possible project. It does not create a contract. Scope, timeline and pricing are agreed
            separately, in writing, before any work begins.
          </p>
          <p>
            <strong>No warranty.</strong> The site is provided as-is, for information. Details may
            change as the studio&apos;s work evolves.
          </p>
          <p>
            Questions about these terms can be raised through the{" "}
            <a href="/contact">contact page</a>.
          </p>
        </div>
      </section>
    </>
  );
}
