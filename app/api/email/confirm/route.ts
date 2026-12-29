import { NextResponse } from "next/server";
import { sendLeadToSheet } from "@/lib/leads-sheet";
import { readNewsletterToken } from "@/lib/newsletter-token";
import { absoluteUrl } from "@/lib/site";

export const runtime = "nodejs";

/** Zweiter Schritt der Anmeldung: Klick auf den Link in der E-Mail. */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const email = readNewsletterToken(token);
  if (!email) {
    return NextResponse.redirect(absoluteUrl("/newsletter/bestaetigt?status=abgelaufen"));
  }
  const saved = await sendLeadToSheet({
    source: "newsletter_bestaetigt",
    first_name: "",
    last_name: "",
    email,
    page: "/api/email/confirm",
  });
  return NextResponse.redirect(
    absoluteUrl(saved ? "/newsletter/bestaetigt" : "/newsletter/bestaetigt?status=fehler"),
  );
}
