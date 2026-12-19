"use client";

import { FormEvent, useState } from "react";
import { projects } from "@/data/projects";

type Errors = Partial<Record<"name" | "email" | "message" | "consent", string>>;

export function EnquireForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const consent = data.get("consent") === "yes";
    const nextErrors: Errors = {};

    if (name.length < 2) nextErrors.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (message.length < 12) nextErrors.message = "Tell us a little more, at least a short sentence.";
    if (!consent) nextErrors.consent = "Confirm you understand this form is a demonstration.";

    setErrors(nextErrors);
    setSent(Object.keys(nextErrors).length === 0);
  }

  if (sent) {
    return (
      <div className="form-success" role="status">
        <p className="eyebrow">Demonstration only</p>
        <h2 className="display" style={{ fontSize: "2.4rem", margin: "0.4rem 0 0.6rem" }}>
          Nothing was sent.
        </h2>
        <p>
          Aurevia Estates is a fictional portfolio concept. This form checked your details in the browser and did not
          email anyone or store an enquiry.
        </p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <label className="field">
        <span>Name</span>
        <input name="name" autoComplete="name" aria-invalid={Boolean(errors.name)} />
        {errors.name ? <span className="field-error">{errors.name}</span> : null}
      </label>
      <label className="field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} />
        {errors.email ? <span className="field-error">{errors.email}</span> : null}
      </label>
      <label className="field">
        <span>Phone, optional</span>
        <input name="phone" type="tel" autoComplete="tel" />
      </label>
      <label className="field">
        <span>Interest</span>
        <select name="interest" defaultValue="general">
          <option value="general">A general conversation</option>
          {projects.map((project) => (
            <option key={project.slug} value={project.slug}>
              {project.name} concept
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Message</span>
        <textarea name="message" aria-invalid={Boolean(errors.message)} />
        {errors.message ? <span className="field-error">{errors.message}</span> : null}
      </label>
      <label className="check">
        <input type="checkbox" name="consent" value="yes" />
        <span>I understand this is a portfolio demonstration and that no enquiry will be delivered.</span>
      </label>
      {errors.consent ? <span className="field-error">{errors.consent}</span> : null}
      <button className="btn btn-dark" type="submit">
        Review demonstration
      </button>
    </form>
  );
}
