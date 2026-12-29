import { NextResponse } from "next/server";
import Stripe from "stripe";
import { computeProfileFromBirth } from "@/lib/astro/birth-to-profile";
import { cleanPosterName, cleanPosterText, parsePosterTextMode, POSTER_NAME, posterSaleOpen, PRICE_POSTER, PRODUCT_ID_POSTER } from "@/lib/poster/product";
import { getSiteUrl } from "@/lib/site";
import {
  isValidAstroPayload,
  stripeMetadataAstroJson,
  type CheckoutAstroPayload,
} from "@/lib/stripe/create-checkout-session";

export const runtime = "nodejs";

function bad(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function POST(req: Request) {
  if (!posterSaleOpen()) return bad("Das Poster gibt es bald.", 403);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (body?.consent !== true) return bad("Bitte setze zuerst das Häkchen.");

  const raw = body.astro as CheckoutAstroPayload | undefined;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  if (!isValidAstroPayload(raw)) return bad("Bitte gib zuerst die Geburtsdaten ein.");
  const astro: CheckoutAstroPayload = {
    birthdate: raw!.birthdate,
    birthtime: raw!.birthtime,
    place: {
      id: text(raw!.place.id, 80),
      label: text(raw!.place.label, 160),
      city: text(raw!.place.city, 80),
      country: text(raw!.place.country, 60),
      countryCode: text(raw!.place.countryCode, 4) || "XX",
      lat: raw!.place.lat,
      lon: raw!.place.lon,
    },
  };
  try {
    // Niemand soll für ein Poster zahlen, das sich nicht berechnen lässt.
    if (!astro.place.label) throw new Error("Ort fehlt");
    computeProfileFromBirth({
      date: astro.birthdate,
      time: astro.birthtime,
      location: { name: astro.place.label, lat: astro.place.lat, lon: astro.place.lon },
    });
  } catch {
    return bad("Bitte prüf noch einmal die Geburtsdaten.");
  }

  const textMode = parsePosterTextMode(body.textMode);
  const customText = cleanPosterText(body.customText);
  if (textMode === "eigen" && !customText) return bad("Bitte schreib noch deinen Text oder wähle einen anderen.");

  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return bad("Die Bezahlung ist gerade nicht erreichbar.", 503);
  const site = getSiteUrl().replace(/\/+$/, "");
  const metadata = {
    cms_product_id: PRODUCT_ID_POSTER,
    productId: PRODUCT_ID_POSTER,
    zd_astro: stripeMetadataAstroJson(astro),
    poster_name: cleanPosterName(body.name),
    poster_text_mode: textMode,
    poster_text: textMode === "eigen" ? customText : "",
    withdrawal_consent: "yes",
    withdrawal_consent_basis: "356-5-bgb-digital",
    withdrawal_consent_at: new Date().toISOString(),
    withdrawal_consent_scope: "digital-poster",
  };
  try {
    const session = await new Stripe(key).checkout.sessions.create({
      mode: "payment",
      allow_promotion_codes: true,
      line_items: [
        { quantity: 1, price_data: { currency: "eur", unit_amount: Math.round(PRICE_POSTER * 100), product_data: { name: POSTER_NAME, description: "30 x 40 cm, zum Herunterladen und per E-Mail. Kein Versand per Post." } } },
      ],
      success_url: `${site}/poster/fertig?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}/poster`,
      metadata,
    });
    if (!session.url) throw new Error("Keine Checkout-Adresse");
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("[poster/checkout]", e);
    return bad("Die Bezahlung konnte nicht gestartet werden. Bitte versuch es noch einmal.", 503);
  }
}
