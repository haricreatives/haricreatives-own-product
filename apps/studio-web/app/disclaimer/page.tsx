import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "How to read the concept demos and claims on the HARICREATIVES website.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">Disclaimer</p>
          <h1>How to read what&apos;s on this site.</h1>
        </div>
      </section>
      <section className="section">
        <div className="wrap about-panel">
          <p>
            <strong>Concept demos are fictional studies.</strong> The industry experiences on this
            site were created to show how a business in that field could present itself online. They
            are self-initiated studies, not finished client projects.
          </p>
          <p>
            <strong>Illustrative names and imagery.</strong> Any business names, logos or photographs
            used inside a demo are for illustration only and do not imply a real client, endorsement
            or partnership.
          </p>
          <p>
            <strong>Professional background.</strong> The experience described on the{" "}
            <a href="/about">About page</a> reflects Hari&apos;s own work history as a full-stack
            developer. Client and company references there describe roles held at those employers.
          </p>
          <p>
            <strong>No guarantees.</strong> Information here is provided in good faith for general
            understanding. Outcomes for any future project depend on its specific scope and are agreed
            in writing beforehand.
          </p>
        </div>
      </section>
    </>
  );
}
