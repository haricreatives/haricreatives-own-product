import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "What this fictional Aurevia Estates concept does and does not claim.",
};

export default function DisclaimerPage() {
  return (
    <article className="page-light">
      <header className="page-intro wrap">
        <p className="eyebrow">Legal</p>
        <h1 className="display">Disclaimer</h1>
        <div className="prose">
          <p>
            Aurevia Estates is fictional. The developments, settings, and notes on this site are illustrative. They are
            not listings, offers, or a promise of yield.
          </p>
          <p>There is no registered office and no claim of awards.</p>
        </div>
      </header>
    </article>
  );
}
