import { NextResponse } from "next/server";
import { deliverEnquiry } from "@/lib/email";
import { parseContactPayload, validateContact } from "@/lib/validation";

const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (hits.get(ip) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= 5) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ message: "Please wait a few minutes before sending another enquiry." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "The enquiry could not be read." }, { status: 400 });
  }

  const payload = parseContactPayload(body);

  if (payload.companyWebsite) {
    return NextResponse.json({ message: "Thank you. Your enquiry has been sent." });
  }

  const errors = validateContact(payload);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ message: "Please correct the highlighted fields.", errors }, { status: 400 });
  }

  const delivery = await deliverEnquiry(payload);
  if (!delivery.ok) {
    return NextResponse.json({ message: delivery.message }, { status: delivery.status });
  }

  return NextResponse.json({ message: "Thank you. Your enquiry has been sent." });
}
