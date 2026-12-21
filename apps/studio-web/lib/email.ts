import type { ContactPayload } from "@/lib/validation";

type DeliveryResult =
  | { ok: true }
  | { ok: false; status: number; message: string };

export async function deliverEnquiry(payload: ContactPayload): Promise<DeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();

  if (!apiKey || !to || !from) {
    return {
      ok: false,
      status: 503,
      message:
        "Enquiry delivery is not configured in this environment. Your details were not sent.",
    };
  }

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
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
  } catch (error) {
    // Network / DNS failure reaching Resend.
    console.error("[contact] Resend request failed:", error);
    return {
      ok: false,
      status: 502,
      message: "The enquiry could not be delivered. Please try again shortly.",
    };
  }

  if (!response.ok) {
    // Surface the provider's reason in the server logs (e.g. unverified
    // sender domain, invalid key) without leaking it to the client.
    const detail = await response.text().catch(() => "");
    console.error(`[contact] Resend responded ${response.status}: ${detail}`);
    return {
      ok: false,
      status: 502,
      message: "The enquiry could not be delivered. Please try again shortly.",
    };
  }

  return { ok: true };
}
