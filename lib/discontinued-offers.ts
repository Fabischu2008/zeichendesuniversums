/**
 * Frühere Angebote, die nicht mehr verkauft werden.
 * Checkout lehnt die IDs ab, statt abzustürzen oder sie als unbekannt zu behandeln.
 */
const DISCONTINUED_PRODUCT_IDS = new Set([
  "p_reading_tarot_60",
  "p_reading_relationship",
  "p_book_balance",
  "p_book_balance_call",
  "p_reading_profile_30",
]);

export const DISCONTINUED_OFFER_MESSAGE =
  "Dieses Angebot wird nicht mehr verkauft.";

export function discontinuedOfferMessage(productId: string): string | null {
  return DISCONTINUED_PRODUCT_IDS.has(productId)
    ? DISCONTINUED_OFFER_MESSAGE
    : null;
}
