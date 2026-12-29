import { NextResponse } from "next/server";
import { Resend } from "resend";
import { computeProfileFromBirth } from "@/lib/astro/birth-to-profile";
import { buildReading } from "@/lib/astro/simple-reading";
import { CANONICAL_SITE_ORIGIN } from "@/lib/brand";
import { isValidProfileEmail } from "@/lib/email-profile-access";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { cleanFirstName } from "@/lib/first-name";
import { buildHoroscopeEmail } from "@/lib/horoscope-email";
import { buildHoroscopePdf } from "@/lib/horoscope-pdf";
import { createNewsletterToken } from "@/lib/newsletter-token";
import { createProfileAccessToken } from "@/lib/profile-access-token";
import { buildProfileAccessWithUnlockUrl } from "@/lib/profile-unlock-url";
import { saveLead } from "@/lib/save-lead";
import { getSiteUrl } from "@/lib/site";

export const runtime = "nodejs";

/** Einfache Bremse je Serverinstanz, damit niemand fremde Postfächer flutet. */
const WINDOW_MS = 60 * 60 * 1000;
const hits = new Map<string, number[]>();

function tooMany(key: string, limit: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.size > 5000) hits.clear();
  hits.set(key, [...recent, now]);
  return recent.length >= limit;
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function bad(message: string, status = 400) {
  return NextResponse.json({ ok: false, message }, { status });
}

/** Schickt das ganze Horoskop per E-Mail. Geburtsdaten werden nicht gespeichert. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const email = str(body?.email, 200).toLowerCase();
  const firstName = cleanFirstName(body?.firstName);
  const date = str(body?.birthdate, 10);
  const time = str(body?.birthtime, 5);
  const newsletter = body?.newsletter === true;
  const place = (body?.place ?? null) as Record<string, unknown> | null;

  // Unsichtbares Feld: Menschen lassen es leer.
  if (str(body?.website, 50)) return NextResponse.json({ ok: true, sent: true });
  if (!isValidProfileEmail(email)) return bad("Bitte gib eine gültige E-Mail-Adresse ein.");

  const label = str(place?.label, 160);
  const lat = place?.lat;
  const lon = place?.lon;
  if (!label || typeof lat !== "number" || typeof lon !== "number" || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return bad("Bitte berechne dein Horoskop noch einmal.");
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unbekannt";
  if (tooMany(`ip:${ip}`, 10) || tooMany(`mail:${email}`, 4)) {
    return bad("Das waren gerade viele Versuche. Bitte warte eine Stunde.", 429);
  }

  let profile;
  try {
    ({ profile } = computeProfileFromBirth({ date, time, location: { name: label, lat, lon } }));
  } catch {
    return bad("Bitte berechne dein Horoskop noch einmal.");
  }

  const city = str(place?.city, 80);
  const token = createProfileAccessToken(null, {
    d: date,
    t: time,
    lat,
    lon,
    cc: str(place?.countryCode, 4) || "XX",
    lb: label,
    ci: city || undefined,
    co: str(place?.country, 80) || undefined,
  });
  if (!token) return bad("Gerade klappt der Versand nicht. Bitte versuch es später.", 500);

  const saved = await saveLead({
    source: newsletter ? "horoskop_newsletter_offen" : "horoskop",
    email,
    firstName,
    page: "/tools/birth-chart",
    notify: true,
  });
  if (!saved) console.error("[email/horoscope] Adresse konnte nicht gesichert werden.");

  const apiKey = getResendApiKeyForProfileMail();
  if (!apiKey) {
    console.warn("[email/horoscope] RESEND_API_KEY fehlt, Horoskop wird direkt freigegeben.");
    return NextResponse.json({ ok: true, sent: false });
  }

  const site = getSiteUrl();
  const reading = buildReading(profile);
  const [y, m, d] = date.split("-");
  let pdf: Uint8Array | null = null;
  try {
    pdf = await buildHoroscopePdf({
      profile,
      reading,
      birthLine: `${d}.${m}.${y} · ${time} Uhr`,
      site: CANONICAL_SITE_ORIGIN.replace(/^https?:\/\//, ""),
    });
  } catch (e) {
    console.error("[email/horoscope] Dokument fehlgeschlagen:", e);
  }

  const mail = buildHoroscopeEmail({
    firstName,
    reading,
    profileUrl: buildProfileAccessWithUnlockUrl(site, token),
    assetBase: site,
    hasAttachment: Boolean(pdf),
    confirmUrl: newsletter
      ? `${site}/api/email/confirm?token=${encodeURIComponent(createNewsletterToken(email))}`
      : null,
  });

  try {
    const result = await new Resend(apiKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [email],
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      ...(pdf
        ? { attachments: [{ filename: "Dein-Horoskop.pdf", content: Buffer.from(pdf).toString("base64") }] }
        : {}),
    });
    if (result.error) {
      console.error("[email/horoscope] Resend:", result.error.message);
      return NextResponse.json({ ok: true, sent: false });
    }
    return NextResponse.json({ ok: true, sent: true });
  } catch (e) {
    console.error("[email/horoscope]", e);
    return NextResponse.json({ ok: true, sent: false });
  }
}
