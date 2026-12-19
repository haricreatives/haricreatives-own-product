import type { Metadata } from "next";
import { EnquireForm } from "@/components/enquire-form";

export const metadata: Metadata = {
  title: "Enquire",
  description: "A demonstration enquiry form. Messages are validated in the browser and are not sent.",
};

export default function EnquirePage() {
  return (
    <article className="page-light">
      <div className="wrap form-layout" style={{ padding: "calc(var(--header) + 3rem) 0 4rem" }}>
        <header>
          <p className="eyebrow">Enquire</p>
          <h1 className="display" style={{ fontSize: "clamp(2.8rem, 6vw, 5rem)" }}>
            Begin a conversation that stays on this page
          </h1>
          <p>
            Use the form to see validation and a clear confirmation. Aurevia will not email you, store the message, or
            treat it as a reservation.
          </p>
        </header>
        <EnquireForm />
      </div>
    </article>
  );
}
