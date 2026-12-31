import { AFTER_SALE_FLAG, AFTER_SALE_NOTICE } from "@/lib/after-sale-email";
import Stripe from "stripe";
import { bookFileExists } from "@/lib/book-file";
import {
  getProductById,
  PRICE_ASTRO_VOLLPROFIL,
  PRODUCT_ID_ASTRO_VOLLPROFIL,
  PRODUCT_ID_COACHING_EINFLUSS,
  PRODUCT_ID_COMPAT_PAARANALYSE,
  PRODUCT_ID_BOOK_BALANCE,
  PRODUCT_ID_BOOK_BALANCE_CALL,
} from "@/lib/cms";
import { discontinuedOfferMessage } from "@/lib/discontinued-offers";
import {
  encodeAstroSuccessPack,
  type ProfileTokenBirthPayload,
} from "@/lib/profile-access-token";
import { productNeedsDigitalWithdrawalConsent } from "@/lib/digital-withdrawal-consent";
import { signBookById } from "@/lib/sign-books";
import { BOOK_LANDING_PATH, getSiteUrl } from "@/lib/site";

/** Geburtsdaten für Stripe metadata + später signiertes Profil-Token (mobiler Link ohne localStorage). */
export type CheckoutAstroPayload = {
  birthdate: string;
  birthtime: string;
  place: {
    id: string;
    label: string;
    city: string;
    country: string;
    countryCode: string;
    lat: number;
    lon: number;
  };
};

function checkoutAstroToBirthPayload(
  a: CheckoutAstroPayload,
): ProfileTokenBirthPayload {
  return {
    d: a.birthdate,
    t: a.birthtime,
    lat: a.place.lat,
    lon: a.place.lon,
    cc: a.place.countryCode,
    lb: a.place.label,
    id: a.place.id,
    ci: a.place.city,
    co: a.place.country,
  };
}

/** Stripe erlaubt max. 500 Zeichen pro Metadaten-Wert – niemals JSON mit slice kürzen (ungültiges JSON). */
export function stripeMetadataAstroJson(
  a: CheckoutAstroPayload,
  maxLen = 490,
): string {
  const d = a.birthdate;
  const t = a.birthtime;
  const lat = a.place.lat;
  const lon = a.place.lon;
  const cc = a.place.countryCode;

  let lbMax = 160;
  let idMax = 80;
  let ciMax = 80;
  let coMax = 60;

  for (let round = 0; round < 16; round++) {
    const o = {
      d,
      t,
      lat,
      lon,
      cc,
      lb: a.place.label.slice(0, lbMax),
      id: a.place.id.slice(0, idMax),
      ci: a.place.city.slice(0, ciMax),
      co: a.place.country.slice(0, coMax),
    };
    const s = JSON.stringify(o);
    if (s.length <= maxLen) return s;
    if (lbMax > 24) {
      lbMax = Math.max(24, Math.floor(lbMax * 0.55));
      continue;
    }
    if (idMax > 12) {
      idMax = Math.max(12, Math.floor(idMax * 0.5));
      continue;
    }
    if (ciMax > 12) {
      ciMax = Math.max(12, Math.floor(ciMax * 0.5));
      continue;
    }
    if (coMax > 8) {
      coMax = Math.max(8, Math.floor(coMax * 0.5));
      continue;
    }
    break;
  }

  return JSON.stringify({
    d,
    t,
    lat,
    lon,
    cc,
    lb: a.place.label.slice(0, 20),
  });
}

const VOLLPROFIL_CHECKOUT_NAME = "Astrologisches Vollprofil";

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key);
}

function requiresRealStripeCheckout(): boolean {
  return (
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production"
  );
}

type ResolvedCheckoutProduct = {
  id: string;
  name: string;
  price: number;
};

function resolveProduct(productId: string): ResolvedCheckoutProduct | null {
  const fromCatalog = getProductById(productId);
  if (fromCatalog) {
    return {
      id: fromCatalog.id,
      name: fromCatalog.name,
      price: fromCatalog.price,
    };
  }
  if (productId === PRODUCT_ID_ASTRO_VOLLPROFIL) {
    return {
      id: PRODUCT_ID_ASTRO_VOLLPROFIL,
      name: VOLLPROFIL_CHECKOUT_NAME,
      price: PRICE_ASTRO_VOLLPROFIL,
    };
  }
  return null;
}

/**
 * Erstellt eine Stripe Checkout Session und gibt die Hosted-Checkout-URL zurück.
 * Ohne `STRIPE_SECRET_KEY`: MVP – Weiterleitung zur lokalen Success-Seite (kein Stripe).
 */
export function isValidAstroPayload(x: CheckoutAstroPayload | undefined): boolean {
  return Boolean(
    x &&
      /^\d{4}-\d{2}-\d{2}$/.test(x.birthdate) &&
      /^\d{2}:\d{2}$/.test(x.birthtime) &&
      x.place &&
      typeof x.place.lat === "number" &&
      typeof x.place.lon === "number",
  );
}

function isValidCompatPayload(
  c: { a: CheckoutAstroPayload; b: CheckoutAstroPayload },
): boolean {
  return isValidAstroPayload(c.a) && isValidAstroPayload(c.b);
}

/**
 * Fehler, die der Aufrufer verursacht hat (falsche/fehlende Eingaben) – im
 * Gegensatz zu Konfigurations- oder Stripe-Fehlern. Steuert den HTTP-Status.
 */
export type CheckoutError = { error: string; kind: "input" | "server" };

export async function createCheckoutSessionForProduct(
  productId: string,
  options?: {
    astro?: CheckoutAstroPayload;
    compat?: { a: CheckoutAstroPayload; b: CheckoutAstroPayload };
    digitalWithdrawalConsent?: { at: string };
  },
): Promise<{ url: string } | CheckoutError> {
  const withdrawn = discontinuedOfferMessage(productId);
  if (withdrawn) {
    return { error: withdrawn, kind: "input" };
  }

  const product = resolveProduct(productId);
  if (!product) {
    return { error: "Unbekanntes Produkt.", kind: "input" };
  }

  // Niemand soll für ein Buch bezahlen, das gerade nicht ausgeliefert werden kann.
  if (productNeedsDigitalWithdrawalConsent(product.id) && !(await bookFileExists(product.id))) {
    console.error("[checkout] Buchdatei fehlt, Verkauf pausiert.");
    return { error: "Das Buch ist gerade nicht bestellbar.", kind: "server" };
  }

  if (product.id === PRODUCT_ID_COACHING_EINFLUSS) {
    return {
      error: "Dieses Angebot wird nicht mehr verkauft.",
      kind: "input",
    };
  }

  const consentAt = options?.digitalWithdrawalConsent?.at;
  if (productNeedsDigitalWithdrawalConsent(product.id) && !consentAt) {
    return {
      error:
        "Für den digitalen Inhalt fehlt die Zustimmung, vor Ablauf der Widerrufsfrist mit der Bereitstellung zu beginnen.",
      kind: "input",
    };
  }

  // Ohne Geburtsdaten in den Metadaten kann die Success-Seite nach der Zahlung
  // kein Ergebnis ausliefern. Lieber hier abbrechen als Geld für ein Produkt
  // nehmen, das danach nicht erzeugt werden kann.
  if (
    product.id === PRODUCT_ID_ASTRO_VOLLPROFIL &&
    !isValidAstroPayload(options?.astro)
  ) {
    return {
      error:
        "Für das Geburtshoroskop werden Geburtsdatum, Uhrzeit und Geburtsort benötigt. Bitte starte im Geburtshoroskop-Tool.",
      kind: "input",
    };
  }

  if (product.id === PRODUCT_ID_COMPAT_PAARANALYSE) {
    const c = options?.compat;
    if (!c || !isValidCompatPayload(c)) {
      return {
        error:
          "Für die Paaranalyse werden vollständige Geburtsdaten für Person A und B benötigt.",
        kind: "input",
      };
    }
  }

  const stripe = getStripe();
  if (!stripe) {
    if (requiresRealStripeCheckout()) {
      return {
        error:
          "Checkout ist aktuell nicht konfiguriert. Bitte STRIPE_SECRET_KEY in Production setzen.",
        kind: "server",
      };
    }

    let url = `/success?productId=${encodeURIComponent(product.id)}`;
    const astro = options?.astro;
    if (
      product.id === PRODUCT_ID_ASTRO_VOLLPROFIL &&
      astro &&
      /^\d{4}-\d{2}-\d{2}$/.test(astro.birthdate) &&
      /^\d{2}:\d{2}$/.test(astro.birthtime) &&
      astro.place &&
      typeof astro.place.lat === "number" &&
      typeof astro.place.lon === "number"
    ) {
      const ap = encodeAstroSuccessPack(checkoutAstroToBirthPayload(astro));
      if (ap) {
        url += `&ap=${encodeURIComponent(ap)}`;
      }
    }
    const compat = options?.compat;
    if (
      product.id === PRODUCT_ID_COMPAT_PAARANALYSE &&
      compat?.a &&
      compat?.b &&
      /^\d{4}-\d{2}-\d{2}$/.test(compat.a.birthdate) &&
      /^\d{2}:\d{2}$/.test(compat.a.birthtime) &&
      /^\d{4}-\d{2}-\d{2}$/.test(compat.b.birthdate) &&
      /^\d{2}:\d{2}$/.test(compat.b.birthtime) &&
      compat.a.place &&
      compat.b.place
    ) {
      const apa = encodeAstroSuccessPack(
        checkoutAstroToBirthPayload(compat.a),
      );
      const apb = encodeAstroSuccessPack(
        checkoutAstroToBirthPayload(compat.b),
      );
      if (apa && apb) {
        url += `&apa=${encodeURIComponent(apa)}&apb=${encodeURIComponent(apb)}`;
      }
    }
    if (options?.digitalWithdrawalConsent?.at) {
      url += "&wd=1";
    }
    return { url };
  }

  const site = getSiteUrl();
  const unitAmount = Math.round(product.price * 100);

  const metadata: Record<string, string> = {
    cms_product_id: product.id,
    productId: product.id,
  };
  if (consentAt && productNeedsDigitalWithdrawalConsent(product.id)) {
    metadata.withdrawal_consent = "yes";
    metadata.withdrawal_consent_basis = "356-5-bgb-digital";
    metadata.withdrawal_consent_at = consentAt;
    metadata.withdrawal_consent_scope =
      product.id === PRODUCT_ID_BOOK_BALANCE_CALL
        ? "digital-book-not-call"
        : "digital-book";
  }
  const astro = options?.astro;
  if (
    product.id === PRODUCT_ID_ASTRO_VOLLPROFIL &&
    astro &&
    /^\d{4}-\d{2}-\d{2}$/.test(astro.birthdate) &&
    /^\d{2}:\d{2}$/.test(astro.birthtime) &&
    astro.place &&
    typeof astro.place.lat === "number" &&
    typeof astro.place.lon === "number"
  ) {
    metadata.zd_astro = stripeMetadataAstroJson(astro);
  }

  const compat = options?.compat;
  if (
    product.id === PRODUCT_ID_COMPAT_PAARANALYSE &&
    compat?.a &&
    compat?.b &&
    /^\d{4}-\d{2}-\d{2}$/.test(compat.a.birthdate) &&
    /^\d{2}:\d{2}$/.test(compat.a.birthtime) &&
    /^\d{4}-\d{2}-\d{2}$/.test(compat.b.birthdate) &&
    /^\d{2}:\d{2}$/.test(compat.b.birthtime) &&
    compat.a.place &&
    compat.b.place &&
    typeof compat.a.place.lat === "number" &&
    typeof compat.a.place.lon === "number" &&
    typeof compat.b.place.lat === "number" &&
    typeof compat.b.place.lon === "number"
  ) {
    metadata.zd_astro_a = stripeMetadataAstroJson(compat.a, 480);
    metadata.zd_astro_b = stripeMetadataAstroJson(compat.b, 480);
  }

  const signBook = signBookById(product.id);
  if (signBook) metadata[AFTER_SALE_FLAG] = "yes";
  const cancelUrl = signBook
    ? `${site}${signBook.href}`
    : product.id === PRODUCT_ID_BOOK_BALANCE ||
    product.id === PRODUCT_ID_BOOK_BALANCE_CALL
      ? `${site}${BOOK_LANDING_PATH}#angebot`
      : product.id === PRODUCT_ID_COMPAT_PAARANALYSE
        ? `${site}/tools/compatibility`
        : `${site}${BOOK_LANDING_PATH}`;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      // Kein `payment_method_types`: Ohne feste Liste nutzt Checkout die
      // dynamischen Zahlungsarten aus dem Stripe-Dashboard. Eine Liste hier
      // würde PayPal, SEPA & Co. dauerhaft ausschließen.
      allow_promotion_codes: true,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: unitAmount,
            product_data: {
              name: product.name,
            },
          },
        },
      ],
      success_url: `${site}/success?session_id={CHECKOUT_SESSION_ID}&productId=${encodeURIComponent(product.id)}`,
      cancel_url: cancelUrl,
      metadata,
      // Damit in der Zahlungsliste bei Stripe steht, was gekauft wurde.
      payment_intent_data: { description: product.name },
      ...(signBook ? { custom_text: { submit: { message: AFTER_SALE_NOTICE } } } : {}),
    });

    if (!session.url) {
      return {
        error: "Stripe hat keine Checkout-URL zurückgegeben.",
        kind: "server",
      };
    }
    return { url: session.url };
  } catch (e) {
    console.error("[stripe] checkout.sessions.create", e);
    const msg =
      e instanceof Error ? e.message : "Checkout konnte nicht gestartet werden.";
    return { error: msg, kind: "server" };
  }
}
