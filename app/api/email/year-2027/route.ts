import { NextResponse } from "next/server";
import { Resend } from "resend";
import { isValidProfileEmail } from "@/lib/email-profile-access";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { createNewsletterToken } from "@/lib/newsletter-token";
import { saveLead } from "@/lib/save-lead";
import { getSiteUrl } from "@/lib/site";
import { createThrottle } from "@/lib/throttle";
import { signFromSlug, year2027Href } from "@/lib/year-2027";
import { buildYear2027Email } from "@/lib/year-2027-email";

export const runtime = "nodejs";

const tooMany = createThrottle();

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function bad(message: string, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

/** Schickt das Wort für 2027 mit den wichtigsten Tagen zum Aufheben. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const email = str(body?.email, 200).toLowerCase();
  const sign = signFromSlug(str(body?.sign, 20));
  const newsletter = body?.newsletter === true;

  // Unsichtbares Feld: Menschen lassen es leer.
  if (str(body?.website, 50)) return NextResponse.json({ ok: true });
  if (!isValidProfileEmail(email)) return bad("Bitte gib eine gültige E-Mail-Adresse ein.");
  if (!sign) return bad("Bitte wähle dein Sternzeichen noch einmal.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unbekannt";
  if (tooMany(`ip:${ip}`, 10) || tooMany(`mail:${email}`, 4)) {
    return bad("Das waren gerade viele Versuche. Bitte warte eine Stunde.", 429);
  }

  const failed = "Der Versand klappt gerade nicht. Bitte versuch es später noch einmal.";
  const apiKey = getResendApiKeyForProfileMail();
  if (!apiKey) {
    console.error("[email/year-2027] RESEND_API_KEY fehlt.");
    return bad(failed, 503);
  }

  const site = getSiteUrl();
  const mail = buildYear2027Email({
    sign,
    assetBase: site,
    confirmUrl: newsletter
      ? `${site}/api/email/confirm?token=${encodeURIComponent(createNewsletterToken(email))}`
      : null,
  });

  try {
    const result = await new Resend(apiKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [email],
      ...mail,
    });
    if (result.error) {
      console.error("[email/year-2027] Resend:", result.error.message);
      return bad(failed, 502);
    }
  } catch (e) {
    console.error("[email/year-2027]", e);
    return bad(failed, 502);
  }

  const saved = await saveLead({
    source: newsletter ? "wort_2027_newsletter_offen" : "wort_2027",
    email,
    page: year2027Href(sign),
    notify: true,
  });
  if (!saved) console.error("[email/year-2027] Adresse konnte nicht gesichert werden.");
  return NextResponse.json({ ok: true });
}
