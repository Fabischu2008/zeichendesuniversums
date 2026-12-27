import {
  PRODUCT_ID_BOOK_BALANCE,
  PRODUCT_ID_BOOK_BALANCE_CALL,
} from "@/lib/cms";
import { signBookById } from "@/lib/sign-books";

/**
 * Wortlaut der Pflicht-Checkbox, angelehnt an die Widerrufsbelehrung
 * (vorzeitiges Erlöschen bei digitalen Inhalten). Gilt nur für den
 * digitalen Inhalt, nicht für den Call.
 */
export const DIGITAL_WITHDRAWAL_CONSENT_TEXT =
  "Ich stimme ausdrücklich zu, dass vor Ablauf der Widerrufsfrist mit der Bereitstellung des digitalen Inhalts (PDF) begonnen wird. Mir ist bekannt, dass ich durch diese Zustimmung mein Widerrufsrecht für diesen digitalen Inhalt verliere.";

export function productNeedsDigitalWithdrawalConsent(productId: string): boolean {
  return (
    productId === PRODUCT_ID_BOOK_BALANCE ||
    productId === PRODUCT_ID_BOOK_BALANCE_CALL ||
    signBookById(productId) !== null
  );
}
