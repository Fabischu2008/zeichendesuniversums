import { computeProfileFromBirth } from "@/lib/astro/birth-to-profile";
import type { ProfileTokenBirthPayload } from "@/lib/profile-access-token";
import { createBookAccessToken } from "@/lib/book-access-token";
import { buildCoupleShapes, buildPosterShapes, posterBirthLine, posterSinceLine } from "@/lib/poster/layout";
import { buildPosterPdf } from "@/lib/poster/pdf";
import { readPosterPhoto } from "@/lib/poster/photo";
import {
  cleanPosterName,
  cleanPosterText,
  parsePosterTextMode,
  PRODUCT_ID_COUPLE_POSTER,
  PRODUCT_ID_POSTER,
  type PosterTextMode,
} from "@/lib/poster/product";
import { coupleTextLines, posterSignature, posterTextLines } from "@/lib/poster/texts";
import { parsePosterFrame, parsePosterVersion, type PosterFrame, type PosterVersion } from "@/lib/poster/versions";
import { getSiteUrl } from "@/lib/site";
import {
  checkoutSessionPaymentOk,
  parseBirthFromStripeMetadata,
  parseBirthFromStripeMetadataKey,
  retrieveCheckoutSession,
} from "@/lib/stripe-checkout-session";

export type PosterShipping = { name: string; line1: string; line2: string; postalCode: string; city: string; country: string };

type OrderBase = {
  textMode: PosterTextMode;
  customText: string;
  customerEmail: string | null;
  version: PosterVersion;
  frame: PosterFrame;
  /** Lieferadresse aus der Bezahlung, nur bei gedruckten Postern. */
  shipping: PosterShipping | null;
};

export type PosterOrder = OrderBase &
  (
    | { kind: "einzel"; name: string; birth: ProfileTokenBirthPayload }
    | {
        kind: "paar";
        nameA: string;
        nameB: string;
        birthA: ProfileTokenBirthPayload;
        birthB: ProfileTokenBirthPayload;
        since: string;
        /** Ablageort des Fotos, leer ohne Foto. */
        photo: string;
      }
  );

export class PosterPhotoGoneError extends Error {}

/** Bezahlte Poster-Bestellung; alle Angaben kommen aus Stripe, nie aus der Adresszeile. */
export async function getPaidPosterOrder(sessionId: string): Promise<PosterOrder | null> {
  const session = await retrieveCheckoutSession(sessionId);
  if (!session || !checkoutSessionPaymentOk(session)) return null;
  const meta = session.metadata ?? {};
  const to = session.collected_information?.shipping_details;
  const base: OrderBase = {
    // Bestellungen vor dieser Auswahl hatten keinen Text.
    textMode: parsePosterTextMode(meta.poster_text_mode),
    customText: cleanPosterText(meta.poster_text),
    version: parsePosterVersion(meta.poster_version),
    frame: parsePosterFrame(meta.poster_frame),
    shipping: to?.address?.line1
      ? {
          name: to.name ?? "",
          line1: to.address.line1,
          line2: to.address.line2 ?? "",
          postalCode: to.address.postal_code ?? "",
          city: to.address.city ?? "",
          country: to.address.country ?? "",
        }
      : null,
    customerEmail: session.customer_details?.email?.trim() || session.customer_email?.trim() || null,
  };
  if (meta.cms_product_id === PRODUCT_ID_POSTER) {
    const birth = parseBirthFromStripeMetadata(meta);
    return birth ? { ...base, kind: "einzel", name: cleanPosterName(meta.poster_name), birth } : null;
  }
  if (meta.cms_product_id === PRODUCT_ID_COUPLE_POSTER) {
    const birthA = parseBirthFromStripeMetadataKey(meta, "zd_astro_a");
    const birthB = parseBirthFromStripeMetadataKey(meta, "zd_astro_b");
    if (!birthA || !birthB) return null;
    return {
      ...base,
      kind: "paar",
      nameA: cleanPosterName(meta.poster_name_a),
      nameB: cleanPosterName(meta.poster_name_b),
      birthA,
      birthB,
      since: meta.poster_since ?? "",
      photo: meta.poster_photo ?? "",
    };
  }
  return null;
}

export function posterTitle(order: PosterOrder): string {
  if (order.kind === "paar") return `Der Himmel von ${order.nameA} & ${order.nameB}`;
  return order.name ? `Der Himmel von ${order.name}` : "Dein Himmel";
}

function profileOf(birth: ProfileTokenBirthPayload) {
  return computeProfileFromBirth({
    date: birth.d,
    time: birth.t,
    location: { name: birth.lb, lat: birth.lat, lon: birth.lon },
  }).profile;
}

export async function renderPosterForOrder(order: PosterOrder, bleed = false): Promise<Uint8Array> {
  const title = posterTitle(order);
  if (order.kind === "einzel") {
    const { birth } = order;
    const profile = profileOf(birth);
    return buildPosterPdf({
      title,
      bleed,
      shapes: buildPosterShapes({
        profile,
        name: order.name,
        birthLine: posterBirthLine(birth.d, birth.t, birth.ci || birth.lb),
        text: posterTextLines(order.textMode, order.customText, profile),
        signature: posterSignature(order.textMode),
      }),
    });
  }
  const photo = order.photo ? await readPosterPhoto(order.photo) : null;
  if (order.photo && !photo) throw new PosterPhotoGoneError("Foto nicht mehr vorhanden");
  const a = profileOf(order.birthA);
  const b = profileOf(order.birthB);
  return buildPosterPdf({
    title,
    bleed,
    photo: photo ?? undefined,
    shapes: buildCoupleShapes({
      a: { profile: a, name: order.nameA },
      b: { profile: b, name: order.nameB },
      withPhoto: photo !== null,
      text: coupleTextLines(order.textMode, order.customText, a, b),
      signature: posterSignature(order.textMode, true),
      sinceLine: posterSinceLine(order.since),
    }),
  });
}

/** Signierter Link; beim Öffnen wird die Zahlung noch einmal bei Stripe geprüft. */
export function posterDownloadUrl(sessionId: string, forPrint = false): string | null {
  const token = createBookAccessToken(sessionId);
  return token ? `${getSiteUrl().replace(/\/+$/, "")}/api/poster/download?t=${encodeURIComponent(token)}${forPrint ? "&druck=1" : ""}` : null;
}
