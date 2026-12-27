import type { ZodiacSign } from "@/lib/astro/signs";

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

export const SALES_FAQS = [
  {
    question: "Welches Buch ist das richtige für mich?",
    answer:
      "Das für dein Sternzeichen. Du brauchst nur deinen Geburtstag, keine Geburtszeit und kein Vorwissen.",
  },
  {
    question: "Wie bekomme ich das Buch?",
    answer:
      "Direkt nach der Zahlung lädst du es als PDF herunter. Zusätzlich schicken wir es dir per E-Mail. Du liest es am Handy, am Tablet oder am Computer, oder du druckst es aus. Ein gedrucktes Buch verschicken wir nicht. Bei manchen Zahlarten, etwa SEPA, kommt das Buch erst, wenn die Zahlung bestätigt ist.",
  },
  {
    question: "Kommt noch etwas zum Preis dazu?",
    answer:
      "Nein. Du zahlst einmal, es gibt kein Abo. Als Kleinunternehmer im Sinne von § 19 UStG wird keine Umsatzsteuer ausgewiesen.",
  },
  {
    question: "Kann ich widerrufen?",
    answer:
      "Verbraucher haben ein 14-tägiges Widerrufsrecht. Vor der Zahlung stimmst du zu, dass du das Buch sofort bekommst, und nimmst zur Kenntnis, dass das Widerrufsrecht damit erlischt. Einzelheiten stehen in der Widerrufsbelehrung und in § 6 der AGB.",
  },
  {
    question: "Ersetzt das eine Therapie oder Beratung?",
    answer:
      "Nein. Das Buch dient der Selbstreflexion und ersetzt keine medizinische oder psychotherapeutische Begleitung. In einer akuten Krise wende dich an eine Ärztin, einen Arzt oder eine Beratungsstelle.",
  },
] as const;
