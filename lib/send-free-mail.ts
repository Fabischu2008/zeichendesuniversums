import { NextResponse } from "next/server";
import { Resend } from "resend";
import { isValidProfileEmail } from "@/lib/email-profile-access";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { cleanFirstName } from "@/lib/first-name";
import { createNewsletterToken } from "@/lib/newsletter-token";
import { saveLead } from "@/lib/save-lead";
import { getSiteUrl } from "@/lib/site";
import { createThrottle } from "@/lib/throttle";

const tooMany = createThrottle();
const FAILED = "Der Versand klappt gerade nicht. Bitte versuch es später noch einmal.";

export function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function bad(message: string, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

/**
 * Prüft die Adresse, verschickt eine kostenlose Mail und sichert den Kontakt.
 * Gespeichert werden nur Adresse und Herkunft, nie der Inhalt der Mail.
 */
export async function sendFreeMail(params: {
  req: Request;
  body: Record<string, unknown> | null;
  source: string;
  page: string;
  /** Reine Newsletter-Anmeldung: Der Bestätigungslink ist immer dabei. */
  optInOnly?: boolean;
  build: (ctx: { assetBase: string; confirmUrl: string | null }) => {
    subject: string;
    text: string;
    html: string;
  };
}) {
  const { req, body, source, page, optInOnly = false, build } = params;
  const email = str(body?.email, 200).toLowerCase();
  const newsletter = optInOnly || body?.newsletter === true;

  // Unsichtbares Feld: Menschen lassen es leer.
  if (str(body?.website, 50)) return NextResponse.json({ ok: true });
  if (!isValidProfileEmail(email)) return bad("Bitte gib eine gültige E-Mail-Adresse ein.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unbekannt";
  if (tooMany(`ip:${ip}`, 10) || tooMany(`mail:${email}`, 4)) {
    return bad("Das waren gerade viele Versuche. Bitte warte eine Stunde.", 429);
  }

  const apiKey = getResendApiKeyForProfileMail();
  if (!apiKey) {
    console.error(`[email/${source}] RESEND_API_KEY fehlt.`);
    return bad(FAILED, 503);
  }

  const assetBase = getSiteUrl();
  const mail = build({
    assetBase,
    confirmUrl: newsletter
      ? `${assetBase}/api/email/confirm?token=${encodeURIComponent(createNewsletterToken(email))}`
      : null,
  });

  try {
    const result = await new Resend(apiKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [email],
      ...mail,
    });
    if (result.error) {
      console.error(`[email/${source}] Resend:`, result.error.message);
      return bad(FAILED, 502);
    }
  } catch (e) {
    console.error(`[email/${source}]`, e);
    return bad(FAILED, 502);
  }

  const saved = await saveLead({
    firstName: cleanFirstName(body?.firstName),
    source: newsletter && !optInOnly ? `${source}_newsletter_offen` : source,
    email,
    page,
    notify: true,
  });
  if (!saved) console.error(`[email/${source}] Adresse konnte nicht gesichert werden.`);
  return NextResponse.json({ ok: true });
}
