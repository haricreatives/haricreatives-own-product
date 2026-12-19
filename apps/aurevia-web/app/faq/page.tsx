import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQs",
  description: "Questions about this fictional Aurevia Estates concept.",
};

const questions = [
  {
    q: "Is Aurevia a real developer?",
    a: "No. Aurevia Estates is a portfolio concept. The company, the land, and the homes are fictional.",
  },
  {
    q: "Are the photographs finished estates?",
    a: "They are concept studies. Locations are illustrative, and the misted valley is not a lake.",
  },
  {
    q: "Does the enquire form send an email?",
    a: "It does not. The form is a demonstration on this site and is not delivered to a developer.",
  },
];

export default function FaqPage() {
  return (
    <article className="page-light">
      <header className="page-intro wrap">
        <p className="eyebrow">Support</p>
        <h1 className="display">FAQs</h1>
        <div className="prose">
          {questions.map((item) => (
            <section key={item.q}>
              <h2>{item.q}</h2>
              <p>{item.a}</p>
            </section>
          ))}
        </div>
      </header>
    </article>
  );
}
