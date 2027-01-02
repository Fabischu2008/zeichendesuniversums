import { NextResponse } from "next/server";
import { readNewsletterToken } from "@/lib/newsletter-token";
import { saveLead } from "@/lib/save-lead";
import { absoluteUrl } from "@/lib/site";
import { scheduleWelcomeMail } from "@/lib/welcome-email";

export const runtime = "nodejs";

/** Zweiter Schritt der Anmeldung: Klick auf den Link in der E-Mail. */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const email = readNewsletterToken(token);
  if (!email) {
    return NextResponse.redirect(absoluteUrl("/newsletter/bestaetigt?status=abgelaufen"));
  }
  const saved = await saveLead({ source: "newsletter_bestaetigt", email, page: "/api/email/confirm" });
  if (saved) await scheduleWelcomeMail(email);
  return NextResponse.redirect(
    absoluteUrl(saved ? "/newsletter/bestaetigt" : "/newsletter/bestaetigt?status=fehler"),
  );
}
