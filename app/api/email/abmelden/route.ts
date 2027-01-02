import { NextResponse } from "next/server";
import { readUnsubscribeToken } from "@/lib/newsletter-token";
import { saveLead } from "@/lib/save-lead";
import { absoluteUrl } from "@/lib/site";

export const runtime = "nodejs";

/** Abmeldung vom Newsletter: Knopf auf der Seite oder Ein-Klick-Abmeldung im Mailprogramm. */
export async function POST(req: Request) {
  const email = readUnsubscribeToken(new URL(req.url).searchParams.get("token") ?? "");
  const saved = email
    ? await saveLead({ source: "newsletter_abgemeldet", email, page: "/api/email/abmelden", notify: true })
    : false;
  return NextResponse.redirect(
    absoluteUrl(`/newsletter/abmelden?status=${saved ? "ok" : "fehler"}`),
    303,
  );
}
