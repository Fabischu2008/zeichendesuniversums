import { computeProfileFromBirth } from "@/lib/astro/birth-to-profile";
import type { ProfileTokenBirthPayload } from "@/lib/profile-access-token";
import { createBookAccessToken } from "@/lib/book-access-token";
import { posterBirthLine } from "@/lib/poster/layout";
import { buildPosterPdf } from "@/lib/poster/pdf";
import { cleanPosterName, PRODUCT_ID_POSTER } from "@/lib/poster/product";
import { getSiteUrl } from "@/lib/site";
import {
  checkoutSessionPaymentOk,
  parseBirthFromStripeMetadata,
  retrieveCheckoutSession,
} from "@/lib/stripe-checkout-session";

export type PosterOrder = {
  name: string;
  birth: ProfileTokenBirthPayload;
  customerEmail: string | null;
};

/** Bezahlte Poster-Bestellung; alle Angaben kommen aus Stripe, nie aus der Adresszeile. */
export async function getPaidPosterOrder(sessionId: string): Promise<PosterOrder | null> {
  const session = await retrieveCheckoutSession(sessionId);
  if (!session || !checkoutSessionPaymentOk(session)) return null;
  const meta = session.metadata ?? {};
  if (meta.cms_product_id !== PRODUCT_ID_POSTER) return null;
  const birth = parseBirthFromStripeMetadata(meta);
  if (!birth) return null;
  const email = session.customer_details?.email?.trim() || session.customer_email?.trim() || null;
  return { name: cleanPosterName(meta.poster_name), birth, customerEmail: email };
}

export async function renderPosterForOrder(order: PosterOrder): Promise<Uint8Array> {
  const { birth } = order;
  const { profile } = computeProfileFromBirth({
    date: birth.d,
    time: birth.t,
    location: { name: birth.lb, lat: birth.lat, lon: birth.lon },
  });
  return buildPosterPdf({
    profile,
    name: order.name,
    birthLine: posterBirthLine(birth.d, birth.t, birth.ci || birth.lb),
  });
}

/** Signierter Link; beim Öffnen wird die Zahlung noch einmal bei Stripe geprüft. */
export function posterDownloadUrl(sessionId: string): string | null {
  const token = createBookAccessToken(sessionId);
  return token ? `${getSiteUrl().replace(/\/+$/, "")}/api/poster/download?t=${encodeURIComponent(token)}` : null;
}
