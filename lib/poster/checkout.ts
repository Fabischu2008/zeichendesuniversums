import Stripe from "stripe";
import { computeProfileFromBirth } from "@/lib/astro/birth-to-profile";
import {
  FRAME_LABEL,
  posterPrice,
  posterProductName,
  SHIPPING_COUNTRIES,
  type PosterFrame,
  type PosterKind,
  type PosterVersion,
} from "@/lib/poster/versions";
import { getSiteUrl } from "@/lib/site";
import { isValidAstroPayload, type CheckoutAstroPayload } from "@/lib/stripe/create-checkout-session";

/** Bereinigte Geburtsdaten; `null`, wenn sich daraus kein Himmel berechnen lässt. */
export function readAstro(value: unknown): CheckoutAstroPayload | null {
  const raw = value as CheckoutAstroPayload | undefined;
  if (!isValidAstroPayload(raw) || !raw) return null;
  const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const astro: CheckoutAstroPayload = {
    birthdate: raw.birthdate,
    birthtime: raw.birthtime,
    place: {
      id: text(raw.place.id, 80),
      label: text(raw.place.label, 160),
      city: text(raw.place.city, 80),
      country: text(raw.place.country, 60),
      countryCode: text(raw.place.countryCode, 4) || "XX",
      lat: raw.place.lat,
      lon: raw.place.lon,
    },
  };
  if (!astro.place.label) return null;
  try {
    // Niemand soll für ein Poster zahlen, das sich nicht berechnen lässt.
    computeProfileFromBirth({
      date: astro.birthdate,
      time: astro.birthtime,
      location: { name: astro.place.label, lat: astro.place.lat, lon: astro.place.lon },
    });
    return astro;
  } catch {
    return null;
  }
}

export async function startPosterCheckout(params: {
  productId: string;
  kind: PosterKind;
  version: PosterVersion;
  frame: PosterFrame;
  cancelPath: string;
  metadata: Record<string, string>;
}): Promise<string | null> {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  const { kind, version, frame } = params;
  const printed = version !== "datei";
  const site = getSiteUrl().replace(/\/+$/, "");
  try {
    const session = await new Stripe(key).checkout.sessions.create({
      mode: "payment",
      // Gratis-Codes gelten nur für Dateien: Bei gedruckten Postern zahlen wir Druck und Versand.
      allow_promotion_codes: !printed,
      ...(printed ? { shipping_address_collection: { allowed_countries: [...SHIPPING_COUNTRIES] } } : {}),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: Math.round(posterPrice(kind, version) * 100),
            product_data: {
              name: posterProductName(kind, version, frame),
              description: printed
                ? `30 x 40 cm${version === "rahmen" ? `, Holzrahmen in ${FRAME_LABEL[frame]}` : ""}. Eigens für dich gedruckt, Versand inklusive.`
                : "30 x 40 cm, zum Herunterladen und per E-Mail. Kein Versand per Post.",
            },
          },
        },
      ],
      success_url: `${site}/poster/fertig?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${site}${params.cancelPath}`,
      metadata: {
        cms_product_id: params.productId,
        productId: params.productId,
        poster_version: version,
        poster_frame: version === "rahmen" ? frame : "",
        ...(printed
          ? { data_checked_at: new Date().toISOString() }
          : {
              withdrawal_consent: "yes",
              withdrawal_consent_basis: "356-5-bgb-digital",
              withdrawal_consent_at: new Date().toISOString(),
              withdrawal_consent_scope: "digital-poster",
            }),
        ...params.metadata,
      },
    });
    return session.url;
  } catch (e) {
    console.error("[poster/checkout]", e);
    return null;
  }
}
