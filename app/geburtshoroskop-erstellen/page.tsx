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
    "Gib Geburtsdatum, Uhrzeit und Ort ein und öffne dein vollständiges astrologisches Profil kostenlos.",
  alternates: { canonical: path },
  openGraph: {
    title: `Kostenloses Geburtshoroskop · ${SITE_NAME}`,
    description:
      "Kostenlos berechnen und direkt das vollständige Profil mit Planeten, Häusern und Aspekten öffnen.",
    url: absoluteUrl(path),
    images: socialOpenGraphImages(),
  },
  twitter: {
    card: "summary_large_image",
    title: `Kostenloses Geburtshoroskop · ${SITE_NAME}`,
    description:
      "Geburtsdatum, Uhrzeit, Ort – vollständiges Profil kostenlos öffnen.",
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
      "Du wirst direkt zum vollständigen astrologischen Profil geführt: mit Big 3, Planeten, Häusern, Aspekten und ausformulierten Deutungen.",
  },
  {
    question: "Muss ich zahlen oder mich anmelden?",
    answer:
      "Nein. Die Berechnung und das vollständige Profil sind kostenlos und ohne Anmeldung nutzbar.",
  },
  {
    question: "Was, wenn ich meine Geburtszeit nicht kenne?",
    answer:
      "Sonne und Mond werden auch ohne exakte Uhrzeit ungefähr richtig. Der Aszendent braucht die Geburtszeit – ohne sie kannst du das Vollprofil ohne Aszendent erhalten oder zuerst die Geburtszeit aus deiner Geburtsurkunde nachreichen.",
  },
  {
    question: "Was kostet das Geburtshoroskop?",
    answer:
      "Die Berechnung im Tool ist kostenlos. Nur der ausführliche Vollreport ist kostenpflichtig.",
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
          Gib Datum, Uhrzeit und Geburtsort ein und starte direkt dein
          vollständiges Geburtshoroskop. Ohne E-Mail, ohne Anmeldung, ohne
          Zahlung.
        </p>
        <LandingHeroCtas />
      </PageIntro>

      <GeburtshoroskopLandingFunnel />
      <FaqSection id="geburtshoroskop" items={faqs} />

    </div>
  );
}
