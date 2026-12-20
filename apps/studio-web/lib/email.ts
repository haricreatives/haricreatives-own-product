import type { ContactPayload } from "@/lib/validation";

type DeliveryResult =
  | { ok: true }
  | { ok: false; status: number; message: string };

export async function deliverEnquiry(payload: ContactPayload): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !to || !from) {
    return {
      ok: false,
      status: 503,
      message:
        "Enquiry delivery is not configured in this environment. Your details were not sent.",
    };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: payload.email,
      subject: `Project enquiry from ${payload.name}`,
      text: [
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Business: ${payload.business || "Not provided"}`,
        `Project type: ${payload.projectType || "Not provided"}`,
        `Budget: ${payload.budget || "Not provided"}`,
        "",
        payload.details,
      ].join("\n"),
    }),
  });

  if (!response.ok) {
    return {
      ok: false,
      status: 502,
      message: "The enquiry could not be delivered. Please try again shortly.",
    };
  }

  return { ok: true };
}
