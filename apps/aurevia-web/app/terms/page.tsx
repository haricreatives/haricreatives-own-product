import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms for this fictional Aurevia Estates concept.",
};

export default function TermsPage() {
  return (
    <article className="page-light">
      <header className="page-intro wrap">
        <p className="eyebrow">Legal</p>
        <h1 className="display">Terms & Conditions</h1>
        <div className="prose">
          <p>
            This website is a design concept by HARI CREATIVES. Nothing here is an offer of land, a residence, or an
            investment.
          </p>
          <p>Names, settings, and rooms are illustrative. They are not listings and not verified client work.</p>
        </div>
      </header>
    </article>
  );
}
