import {
  checkoutHrefForProduct,
  PRICE_BOOK_BALANCE,
  PRICE_BOOK_BALANCE_CALL,
  PRODUCT_ID_BOOK_BALANCE,
  PRODUCT_ID_BOOK_BALANCE_CALL,
} from "@/lib/cms";
import {
  ZODIAC_SIGNS,
  ZODIAC_SYMBOLS,
  type ZodiacSign,
} from "@/lib/astro/signs";

export { BOOK_LANDING_PATH } from "@/lib/site";

export const BOOK_CHECKOUT_HREF = checkoutHrefForProduct(PRODUCT_ID_BOOK_BALANCE);
export const CALL_CHECKOUT_HREF = checkoutHrefForProduct(
  PRODUCT_ID_BOOK_BALANCE_CALL,
);

export const BOOK_PRICE = PRICE_BOOK_BALANCE;
export const CALL_PRICE = PRICE_BOOK_BALANCE_CALL;

export const SIGN_WINDOW: Record<ZodiacSign, string> = {
  Widder: "21.3. – 20.4.",
  Stier: "21.4. – 20.5.",
  Zwillinge: "21.5. – 21.6.",
  Krebs: "22.6. – 22.7.",
  Löwe: "23.7. – 23.8.",
  Jungfrau: "24.8. – 23.9.",
  Waage: "24.9. – 23.10.",
  Skorpion: "24.10. – 22.11.",
  Schütze: "23.11. – 21.12.",
  Steinbock: "22.12. – 20.1.",
  Wassermann: "21.1. – 19.2.",
  Fische: "20.2. – 20.3.",
};

export const SIGN_OPPOSITE: Record<ZodiacSign, ZodiacSign> = {
  Widder: "Waage",
  Stier: "Skorpion",
  Zwillinge: "Schütze",
  Krebs: "Steinbock",
  Löwe: "Wassermann",
  Jungfrau: "Fische",
  Waage: "Widder",
  Skorpion: "Stier",
  Schütze: "Zwillinge",
  Steinbock: "Krebs",
  Wassermann: "Löwe",
  Fische: "Jungfrau",
};

export const SALES_SIGNS = ZODIAC_SIGNS.map((sign) => ({
  sign,
  symbol: ZODIAC_SYMBOLS[sign],
  window: SIGN_WINDOW[sign],
  opposite: SIGN_OPPOSITE[sign],
}));

export const BOOK_PREVIEWS = [
  {
    src: "/images/book-preview/cover.jpg",
    alt: "Cover: Dein Sternzeichen in Balance",
    label: "Das Cover",
  },
  {
    src: "/images/book-preview/achsen.jpg",
    alt: "Seite zu den sechs Zeichen-Achsen",
    label: "Die sechs Achsen",
  },
  {
    src: "/images/book-preview/widder.jpg",
    alt: "Beispielseite Widder mit Gegenpol Waage",
    label: "Ein Zeichen, zwei Seiten",
  },
] as const;

export const SALES_FAQS = [
  {
    question: "Brauche ich meine Geburtszeit?",
    answer:
      "Nein. Dein Geburtsdatum genügt. Wenn du die Uhrzeit kennst, kannst du zusätzlich mit Mondzeichen und Aszendent arbeiten.",
  },
  {
    question: "Ich kenne mich mit Astrologie kaum aus. Ist das für mich?",
    answer:
      "Ja. Alles wird von Grund auf erklärt. Die Sternzeichen sind ein symbolischer Spiegel – Vorwissen brauchst du nicht.",
  },
  {
    question: "Wie erhalte ich das Buch?",
    answer:
      "Nach vollständiger Zahlung als PDF auf der Bestätigungsseite. Dort speicherst du die Datei; an die Checkout-E-Mail geht sie nur, wenn du den Button dafür nutzt. Ein gedrucktes Exemplar versenden wir nicht. Bei manchen Zahlarten, etwa SEPA, steht der Download erst, wenn die Zahlung bestätigt ist. Die Datei ist für deinen eigenen Gebrauch.",
  },
  {
    question: "Sind 22,22 € und 77,77 € Endpreise?",
    answer:
      "Ja. Die auf der Website angegebenen Preise sind Endpreise. Als Kleinunternehmer im Sinne von § 19 UStG wird keine Umsatzsteuer ausgewiesen.",
  },
  {
    question: "Wie läuft der Perspektivenwechsel ab?",
    answer:
      "Nach vollständiger Zahlung wählst du auf der Bestätigungsseite einen Termin. 20 bis 30 Minuten, eine konkrete Situation, die dich gerade beschäftigt. Das digitale Buch ist im Preis von 77,77 € enthalten und muss vorher nicht gelesen sein. Der Call ist eine Reflexion, kein zugesichertes Ergebnis.",
  },
  {
    question: "Kann ich widerrufen?",
    answer:
      "Verbraucher haben ein 14-tägiges Widerrufsrecht. Im Checkout stimmst du zu, dass der digitale Inhalt sofort bereitgestellt wird, und nimmst zur Kenntnis, dass das Widerrufsrecht für diesen Inhalt damit erlischt. Für den Call behauptet diese Zustimmung kein Erlöschen. Einzelheiten stehen in der Widerrufsbelehrung und in § 6 der AGB.",
  },
  {
    question: "Wann fange ich am besten an?",
    answer:
      "Jederzeit. Wer früh startet, beginnt mit dem Übergang ab dem Neumond am 9. Dezember 2026 und setzt am 7. Januar 2027 die Jahresabsicht.",
  },
  {
    question: "Ersetzt das eine Therapie oder Beratung?",
    answer:
      "Nein. Buch und Call sind Reflexion und ersetzen keine medizinische oder psychotherapeutische Begleitung. In einer akuten Krise wende dich an eine Ärztin, einen Arzt oder eine Beratungsstelle.",
  },
] as const;
