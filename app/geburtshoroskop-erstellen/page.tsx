import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { GeburtshoroskopLandingFunnel } from "@/components/GeburtshoroskopLandingFunnel";
import { LandingHeroCtas } from "@/components/LandingHeroCtas";
import { SITE_NAME } from "@/lib/brand";
import {
  socialOpenGraphImages,
  socialTwitterImages,
} from "@/lib/social-metadata";
import { absoluteUrl } from "@/lib/site";

const path = "/geburtshoroskop-erstellen";

export const metadata: Metadata = {
  title: "Kostenloses Geburtshoroskop berechnen – vollständiges Profil",
  description:
    "Gib Geburtsdatum, Uhrzeit und Ort ein. Sonne, Mond und Aszendent siehst du sofort, dein ganzes Horoskop kommt kostenlos per E-Mail.",
  alternates: { canonical: path },
  openGraph: {
    title: `Kostenloses Geburtshoroskop · ${SITE_NAME}`,
    description:
      "Sonne, Mond und Aszendent sofort sehen, das ganze Horoskop kostenlos per E-Mail bekommen.",
    url: absoluteUrl(path),
    images: socialOpenGraphImages(),
  },
  twitter: {
    card: "summary_large_image",
    title: `Kostenloses Geburtshoroskop · ${SITE_NAME}`,
    description:
      "Geburtsdatum, Uhrzeit, Ort: dein ganzes Horoskop kostenlos per E-Mail.",
    images: socialTwitterImages(),
  },
};

const faqs: FaqItem[] = [
  {
    question: "Ist die Berechnung von Sonne, Mond und Aszendent wirklich kostenlos?",
    answer:
      "Ja. Du gibst Datum, Uhrzeit und Geburtsort ein und siehst sofort deine Big 3 – ohne E-Mail, ohne Anmeldung, ohne Zahlung.",
  },
  {
    question: "Was bekomme ich nach der Berechnung?",
    answer:
      "Sonne, Mond und Aszendent siehst du sofort. Dein ganzes Horoskop mit allen Planeten, Häusern und Deutungen schicken wir dir auf Wunsch kostenlos per E-Mail, auch zum Herunterladen.",
  },
  {
    question: "Muss ich zahlen oder mich anmelden?",
    answer:
      "Nein. Du zahlst nichts und brauchst kein Konto. Nur für das ganze Horoskop gibst du deine E-Mail-Adresse an, damit es bei dir ankommt.",
  },
  {
    question: "Was, wenn ich meine Geburtszeit nicht kenne?",
    answer:
      "Setz im Formular den Haken bei „Ich kenne meine Geburtszeit nicht“. Dann siehst du Sonne und Mond. Für Aszendent und Häuser brauchst du die Uhrzeit. Sie steht oft in der Geburtsurkunde oder beim Standesamt.",
  },
  {
    question: "Was kostet das Geburtshoroskop?",
    answer:
      "Nichts. Die Berechnung und das ganze Horoskop per E-Mail sind kostenlos. Geld kostet auf dieser Website nur das Buch zu deinem Sternzeichen.",
  },
];

export default function GeburtshoroskopLandingPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">

      <PageIntro
        eyebrow="Persönliches Geburtshoroskop"
        title="Sonne, Mond & Aszendent kostenlos berechnen"
      >
        <p>
          Gib deine Geburtsdaten ein und lies sofort dein Horoskop. Ohne
          E-Mail, ohne Anmeldung, ohne Zahlung.
        </p>
        <LandingHeroCtas />
      </PageIntro>

      <GeburtshoroskopLandingFunnel />
      <FaqSection id="geburtshoroskop" items={faqs} />

    </div>
  );
}
