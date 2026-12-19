import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Invest",
  description: "Aurevia Estates does not offer investments, returns, or financial advice in this concept.",
};

export default function InvestPage() {
  return (
    <article className="page-light">
      <header className="page-intro wrap prose">
        <p className="eyebrow">Invest</p>
        <h1 className="display">No offering lives here</h1>
        <p>
          This page exists because a developer’s site is often asked to speak to capital. Aurevia Estates will not
          invent yields, appreciation, certifications, or a fund. There is no subscription, no reservation, and no
          advice.
        </p>
        <p className="muted">
          If you are a prospective HARI CREATIVES client looking at how such a page can stay honest, the point is the
          refusal: a premium site can invite a conversation without pretending to sell a return.
        </p>
        <Link className="btn btn-dark" href="/enquire">
          Start a demonstration enquiry
        </Link>
      </header>
    </article>
  );
}
