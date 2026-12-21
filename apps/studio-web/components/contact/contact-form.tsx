"use client";

import { FormEvent, useMemo, useState } from "react";
import { budgetRanges, projectTypes } from "@/data/site";
import { validateContact, type ContactErrors, type ContactPayload } from "@/lib/validation";

const empty: ContactPayload = {
  name: "",
  email: "",
  business: "",
  projectType: "",
  budget: "",
  details: "",
  companyWebsite: "",
};

export function ContactForm({ defaultType = "" }: { defaultType?: string }) {
  const initial = useMemo(
    () => ({
      ...empty,
      projectType: projectTypes.includes(defaultType as (typeof projectTypes)[number]) ? defaultType : "",
    }),
    [defaultType],
  );
  const [values, setValues] = useState<ContactPayload>(initial);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  function update<K extends keyof ContactPayload>(key: K, value: ContactPayload[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  // Validate a single field on blur (skill: validate on blur, not submit-only).
  function validateField(key: keyof ContactErrors) {
    const all = validateContact(values);
    setErrors((current) => {
      const next = { ...current };
      if (all[key]) {
        next[key] = all[key];
      } else {
        delete next[key];
      }
      return next;
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateContact(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      setMessage("Please correct the highlighted fields.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json()) as { message?: string; errors?: ContactErrors };

      if (!response.ok) {
        setErrors(data.errors ?? {});
        setStatus("error");
        setMessage(data.message ?? "The enquiry could not be sent.");
        return;
      }

      setStatus("success");
      setMessage(data.message ?? "Thank you. Your enquiry has been sent.");
      setValues(empty);
    } catch {
      setStatus("error");
      setMessage("The enquiry could not be sent. Please try again.");
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <div className="hp" hidden>
        <label htmlFor="companyWebsite">Company website</label>
        <input
          id="companyWebsite"
          name="companyWebsite"
          tabIndex={-1}
          autoComplete="off"
          value={values.companyWebsite}
          onChange={(event) => update("companyWebsite", event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          required
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          value={values.name}
          onChange={(event) => update("name", event.target.value)}
          onBlur={() => validateField("name")}
        />
        {errors.name ? (
          <span className="error" id="name-error">
            {errors.name}
          </span>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          value={values.email}
          onChange={(event) => update("email", event.target.value)}
          onBlur={() => validateField("email")}
        />
        {errors.email ? (
          <span className="error" id="email-error">
            {errors.email}
          </span>
        ) : null}
      </div>
      <div className="field field-wide">
        <label htmlFor="business">Business name</label>
        <input id="business" name="business" autoComplete="organization" value={values.business} onChange={(event) => update("business", event.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="projectType">Project type</label>
        <select id="projectType" name="projectType" value={values.projectType} onChange={(event) => update("projectType", event.target.value)}>
          <option value="">Select a project type</option>
          {projectTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {errors.projectType ? <span className="error">{errors.projectType}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="budget">Budget range</label>
        <select id="budget" name="budget" value={values.budget} onChange={(event) => update("budget", event.target.value)}>
          <option value="">Select a budget range</option>
          {budgetRanges.map((range) => (
            <option key={range} value={range}>
              {range}
            </option>
          ))}
        </select>
        {errors.budget ? <span className="error">{errors.budget}</span> : null}
      </div>
      <div className="field field-wide">
        <label htmlFor="details">Project description</label>
        <textarea
          id="details"
          name="details"
          required
          aria-invalid={Boolean(errors.details)}
          aria-describedby={errors.details ? "details-error" : undefined}
          value={values.details}
          onChange={(event) => update("details", event.target.value)}
          onBlur={() => validateField("details")}
        />
        {errors.details ? (
          <span className="error" id="details-error">
            {errors.details}
          </span>
        ) : null}
      </div>
      <button className="btn btn-primary" type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Sending…" : "Start a Project"}
      </button>
      {message ? (
        <p className={`form-status ${status === "success" ? "ok" : "bad"}`} role="status">
          {message}
        </p>
      ) : null}
    </form>
  );
}
