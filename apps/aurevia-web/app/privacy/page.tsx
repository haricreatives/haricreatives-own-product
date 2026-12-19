import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How this fictional Aurevia Estates concept handles what you type.",
};

export default function PrivacyPage() {
  return (
    <article className="page-light">
      <header className="page-intro wrap">
        <p className="eyebrow">Legal</p>
        <h1 className="display">Privacy Policy</h1>
        <div className="prose">
          <p>
            Aurevia Estates is a fictional portfolio concept. This page is not a policy for a trading company, and the
            site does not run a mailing list.
          </p>
          <p>
            The enquire form stays in the browser as a demonstration. It is not sent by email and is not passed to a
            developer.
          </p>
        </div>
      </header>
    </article>
  );
}
