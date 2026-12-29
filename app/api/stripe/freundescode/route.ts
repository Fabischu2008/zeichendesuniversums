import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import Stripe from "stripe";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MARK = "freundescode";
const MAX_USES = 30;
/** Ohne leicht verwechselbare Zeichen wie 0 und O. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Legt genau einmal einen Gratis-Code in Stripe an und schickt ihn ans eigene
 * Postfach. Der Code steht nie in der Antwort oder im Quelltext; weitere
 * Aufrufe ändern nichts.
 */
export async function GET() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  const mailKey = getResendApiKeyForProfileMail();
  if (!key || !mailKey) return NextResponse.json({ status: "nicht-eingerichtet" }, { status: 503 });
  const stripe = new Stripe(key);
  try {
    const existing = await stripe.promotionCodes.list({ limit: 100 });
    if (existing.data.some((c) => c.metadata?.zd === MARK)) return NextResponse.json({ status: "schon-da" });

    const code = `STERNE-${Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
    const coupon = await stripe.coupons.create({
      percent_off: 100,
      duration: "once",
      name: "Freunde und Familie",
      max_redemptions: MAX_USES,
      metadata: { zd: MARK },
    });
    await stripe.promotionCodes.create({
      promotion: { type: "coupon", coupon: coupon.id },
      code,
      max_redemptions: MAX_USES,
      metadata: { zd: MARK },
    });

    const mail = await new Resend(mailKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [process.env.LEAD_TO_EMAIL?.trim() || "zeichendesuniversums.info@gmail.com"],
      subject: "Dein Gratis-Code für Freunde und Familie",
      text: [
        `Dein Code: ${code}`,
        "",
        "So geht es: Auf der Bezahlseite auf „Aktionscode hinzufügen“ tippen und den Code eingeben. Der Preis wird dann 0 €.",
        "",
        `Der Code gilt für ${MAX_USES} Bestellungen, für beide Poster und für die Bücher. Gib ihn deshalb nur an Menschen weiter, die du kennst.`,
        "Abschalten kannst du ihn jederzeit in Stripe unter Produktkatalog, Gutscheine.",
      ].join("\n"),
    });
    return NextResponse.json({ status: mail.error ? "angelegt-ohne-mail" : "angelegt" });
  } catch (e) {
    console.error("[freundescode]", e);
    return NextResponse.json({ status: "fehler", art: e instanceof Stripe.errors.StripeError ? e.type : "unbekannt" }, { status: 500 });
  }
}
