import { budgetRanges, projectTypes } from "@/data/site";

export type ContactPayload = {
  name: string;
  email: string;
  business: string;
  projectType: string;
  budget: string;
  details: string;
  companyWebsite: string;
};

export type ContactErrors = Partial<Record<keyof ContactPayload, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseContactPayload(input: unknown): ContactPayload {
  const source = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};

  return {
    name: typeof source.name === "string" ? source.name.trim() : "",
    email: typeof source.email === "string" ? source.email.trim() : "",
    business: typeof source.business === "string" ? source.business.trim() : "",
    projectType: typeof source.projectType === "string" ? source.projectType.trim() : "",
    budget: typeof source.budget === "string" ? source.budget.trim() : "",
    details: typeof source.details === "string" ? source.details.trim() : "",
    companyWebsite: typeof source.companyWebsite === "string" ? source.companyWebsite.trim() : "",
  };
}

export function validateContact(payload: ContactPayload): ContactErrors {
  const errors: ContactErrors = {};

  if (payload.name.length < 2) {
    errors.name = "Enter your name.";
  }

  if (!emailPattern.test(payload.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (payload.projectType && !projectTypes.includes(payload.projectType as (typeof projectTypes)[number])) {
    errors.projectType = "Choose a project type from the list.";
  }

  if (payload.budget && !budgetRanges.includes(payload.budget as (typeof budgetRanges)[number])) {
    errors.budget = "Choose a budget range from the list.";
  }

  if (payload.details.length < 20) {
    errors.details = "Tell me a little more about the project — at least 20 characters.";
  }

  if (payload.details.length > 4000) {
    errors.details = "Keep the project description under 4,000 characters.";
  }

  return errors;
}
