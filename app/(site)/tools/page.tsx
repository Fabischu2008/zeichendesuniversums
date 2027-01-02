import { PageIntro } from "@/components/PageIntro";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/brand";
import {
  socialOpenGraphImages,
  socialTwitterImages,
} from "@/lib/social-metadata";
import { SignPicker2027 } from "@/components/SignPicker2027";
import { PRICE_SIGN_BOOK } from "@/lib/sign-books";
import { absoluteUrl } from "@/lib/site";
import { btnPrimary, sectionCard } from "@/lib/ui";

const PRICE = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  PRICE_SIGN_BOOK,
);

const path = "/tools";
const url = absoluteUrl(path);

export const metadata: Metadata = {
  title: "Astrologie-Tools & Horoskop-Rechner",
  description:
    "Kostenlose Astro-Tools von Zeichen des Universums: Geburtshoroskop & Big Three, Paaranalyse und Beziehungs-Kompatibilität (Synastrie), Astro-Karte, Human Design und Bewusstseins-Stufen – Astrologie und Bewusstsein praktisch erklärt.",
  keywords: [
    "Astrologie Tools",
    "Horoskop Rechner",
    "Paaranalyse",
    "Geburtshoroskop",
    "Kompatibilität Beziehung",
    "Human Design",
    "Zeichen des Universums",
  ],
  alternates: { canonical: path },
  openGraph: {
    title: `Astrologie-Tools & Horoskop · ${SITE_NAME}`,
    description:
      "Geburtshoroskop, Paaranalyse, Astro-Karte, Human Design, Bewusstsein – alle Tools auf einen Blick.",
    url,
    locale: "de_DE",
    images: socialOpenGraphImages(),
  },
  twitter: {
    card: "summary_large_image",
    title: `Astrologie-Tools · ${SITE_NAME}`,
    description:
      "Horoskop-Tools: Kompatibilität, Big Three, Human Design und mehr.",
    images: socialTwitterImages(),
  },
};

type ToolEntry = {
  href: string;
  icon: string;
  title: string;
  subtitle: string;
  badge?: string;
  points: readonly string[];
  cta: string;
  related: readonly { href: string; label: string }[];
};

const tools: readonly ToolEntry[] = [
  {
    href: "/tools/birth-chart",
    icon: "✶",
    title: "Mehr über dich",
    subtitle: "Persönlichkeit & vollständiges Horoskop",
    points: [
      "Exakte Berechnung auf Basis deiner Geburtsdaten",
      "Vollprofil mit Big 3, Planeten, Häusern & Archetyp",
      "Ideal, wenn du Klarheit über dich selbst suchst",
    ],
    cta: "Zum Geburtshoroskop",
    related: [
      { href: "/geburtshoroskop-erstellen", label: "Einstieg lesen" },
      { href: "/big-3-bedeutung", label: "Big 3 erklärt" },
    ],
  },
  {
    href: "/tools/compatibility",
    icon: "♥",
    title: "Mehr über Beziehungen",
    subtitle: "Vollständige Paaranalyse (Synastrie)",
    points: [
      "Zwei Geburtsprofile mit Datum, Uhrzeit & Ort",
      "Direkt vollständige Synastrie ohne Vorschau",
      "Ideal für Partnerschaft, Dating oder Freundschaft",
    ],
    cta: "Zur Kompatibilität",
    related: [
      { href: "/beziehungsanalyse-astrologie", label: "Worauf es ankommt" },
      { href: "/synastrie-einfach-erklaert", label: "Synastrie erklärt" },
    ],
  },
  {
    href: "/tools/human-design",
    icon: "⬡",
    title: "Human Design",
    subtitle: "Typ, Autorität & Bodygraph",
    points: [
      "Typ, Strategie, Autorität und Profil berechnet",
      "Bodygraph mit Zentren, Kanälen und Toren",
      "Zweite Perspektive neben dem Geburtshoroskop",
    ],
    cta: "Zum Human Design",
    related: [{ href: "/tools/birth-chart", label: "Geburtshoroskop" }],
  },
  {
    href: "/tools/astro-map",
    icon: "◎",
    title: "Astro-Karte",
    subtitle: "Orte & ihre Wirkung",
    points: [
      "Zeigt, welche Planetenlinien welche Orte prägen",
      "Hilfreich für Reisen, Umzug oder Neuanfang",
      "Basiert auf denselben Geburtsdaten",
    ],
    cta: "Zur Astro-Karte",
    related: [{ href: "/tools/birth-chart", label: "Geburtshoroskop" }],
  },
  {
    href: "/tools/bewusstsein",
    icon: "◉",
    title: "Bewusstsein & Entwicklung",
    subtitle: "Stufen der Bewusstheit",
    points: [
      "Zwölf Lebensbühnen mit je acht Stufen",
      "Selbsteinschätzung und nächste Schritte",
      "Ohne Geburtsort – nur Sternzeichen wählen",
    ],
    cta: "Zum Bewusstseins-Test",
    related: [
      { href: "/tools/bewusstsein/stufen", label: "Alle Stufen" },
      { href: "/blog", label: "Passende Artikel" },
    ],
  },
] as const;

function ToolCard({ tool }: { tool: ToolEntry }) {
  return (
    <div className="flex min-h-full flex-col gap-3">
      <Link
        href={tool.href}
        className="group flex flex-1 flex-col rounded-3xl border border-gold/35 bg-night p-6 text-white outline-none transition hover:-translate-y-1 hover:border-gold hover:shadow-lg focus-visible:ring-2 focus-visible:ring-gold sm:p-8"
      >
        <span className="flex items-start gap-4">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gold/50 bg-night-soft text-xl text-gold"
            aria-hidden
          >
            {tool.icon}
            {"\uFE0E"}
          </span>
          <span className="block pt-1 text-sm font-semibold uppercase leading-5 tracking-wider text-gold">
            {tool.badge ? `${tool.badge} · ` : ""}
            {tool.subtitle}
          </span>
        </span>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight sm:text-[1.65rem]">
          {tool.title}
        </h2>
        <ul className="mt-5 flex flex-1 flex-col gap-3 text-base leading-relaxed text-white/85">
          {tool.points.map((line) => (
            <li key={line} className="flex gap-2.5">
              <span aria-hidden className="text-gold">
                ✓
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
        <span className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-gold px-5 text-base font-semibold text-night transition group-hover:bg-gold-bright">
          {tool.cta}
        </span>
      </Link>
      <p className="text-center text-base leading-relaxed text-black/65">
        {tool.related.map((item, i) => (
          <span key={item.href}>
            {i > 0 ? " · " : ""}
            <Link
              href={item.href}
              className="underline decoration-black/25 underline-offset-4 hover:text-black"
            >
              {item.label}
            </Link>
          </span>
        ))}
      </p>
    </div>
  );
}

const landingPages = [
  {
    href: "/aszendent-berechnen",
    title: "Aszendent berechnen (gratis) + Bedeutung",
    imageDesktop: "/images/landing/lp-aszendent-berechnen-v2.jpg",
    imageMobile: "/images/landing/lp-aszendent-berechnen-v2.jpg",
  },
  {
    href: "/mondzeichen-beziehung",
    title: "Mondzeichen in Beziehungen: Nähe & Trigger",
    imageDesktop: "/images/landing/lp-mondzeichen-beziehung-v2.jpg",
    imageMobile: "/images/landing/lp-mondzeichen-beziehung-v2.jpg",
  },
  {
    href: "/synastrie-einfach-erklaert",
    title: "Synastrie einfach erklärt: Paaranalyse verstehen",
    imageDesktop: "/images/landing/lp-synastrie-einfach-erklaert-v2.jpg",
    imageMobile: "/images/landing/lp-synastrie-einfach-erklaert-v2.jpg",
  },
  {
    href: "/beziehungsanalyse-astrologie",
    title: "Beziehungsanalyse: klar und alltagstauglich",
    imageDesktop: "/images/landing/lp-beziehungsanalyse-astrologie-v2.jpg",
    imageMobile: "/images/landing/lp-beziehungsanalyse-astrologie-v2.jpg",
  },
  {
    href: "/big-3-bedeutung",
    title: "Big 3 verstehen: Sonne, Mond, Aszendent",
    imageDesktop: "/images/landing/lp-big3-bedeutung-v2.jpg",
    imageMobile: "/images/landing/lp-big3-bedeutung-v2.jpg",
  },
  {
    href: "/sternzeichen-kompatibilitaet",
    title: "Sternzeichen-Kompatibilität: Schnellcheck",
    imageDesktop: "/images/landing/lp-sternzeichen-kompatibilitaet-v2.jpg",
    imageMobile: "/images/landing/lp-sternzeichen-kompatibilitaet-v2.jpg",
  },
  {
    href: "/venus-mars-kompatibilitaet",
    title: "Venus & Mars: Anziehung besser verstehen",
    imageDesktop: "/images/landing/lp-venus-mars-kompatibilitaet-v2.jpg",
    imageMobile: "/images/landing/lp-venus-mars-kompatibilitaet-v2.jpg",
  },
  {
    href: "/astrologie-beziehungstipps",
    title: "7 Beziehungstipps für den Alltag",
    imageDesktop: "/images/landing/lp-astrologie-beziehungstipps-v2.jpg",
    imageMobile: "/images/landing/lp-astrologie-beziehungstipps-v2.jpg",
  },
] as const;

export default function ToolsPage() {
  return (
    <div className="space-y-12 sm:space-y-16">
      <PageIntro
        align="center"
        eyebrow="Kostenlos, ohne Anmeldung"
        title="Was willst du gerade klären?"
      >
        <p>
          Fünf Rechner für dich, deine Beziehung und dein Bewusstsein. Lieber
          erst lesen? Dann starte mit dem{" "}
          <Link href="/geburtshoroskop-erstellen">Geburtshoroskop</Link> oder
          der <Link href="/tools/compatibility">Paaranalyse</Link>.
        </p>
      </PageIntro>

      <section className={sectionCard}>
        <h2 className="text-2xl font-semibold tracking-tight">
          Dein Wort für 2027
        </h2>
        <p className="mb-5 mt-2 text-base leading-7 text-black/75">
          Tippe auf dein Sternzeichen und lies sofort, was das Jahr für dich
          bereithält.
        </p>
        <SignPicker2027 />
        <Link href="/buch" className={`${btnPrimary} mt-6 w-full sm:w-auto`}>
          Dein Sternzeichen-Buch · {PRICE}
        </Link>
      </section>

      <div className="grid gap-6 md:grid-cols-2 lg:gap-8 xl:grid-cols-6 xl:[&>*:nth-child(n+4)]:col-span-3 xl:[&>*]:col-span-2">
        {tools.map((tool) => (
          <ToolCard key={tool.href} tool={tool} />
        ))}
      </div>

      <section className="rounded-3xl border border-black/5 bg-white/60 p-6 dark:border-white/10 dark:bg-white/5 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-ink">
              Orientierung
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              Du bist unsicher, welcher Rechner zu dir passt?
            </h2>
            <p className="mt-2 text-base text-black/70 dark:text-white/70">
              Dann starte mit einer kurzen Erklärseite. So verstehst du schnell, worum es
              geht, und kannst danach den passenden Rechner für deinen nächsten Schritt wählen.
            </p>
          </div>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {landingPages.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative isolate overflow-hidden rounded-2xl border border-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 dark:border-white/15"
            >
              <div className="relative min-h-[170px]">
                <Image
                  src={item.imageMobile}
                  alt={`${item.title} Hintergrund mobil`}
                  fill
                  quality={55}
                  sizes="(min-width: 640px) 0px, calc(100vw - 2rem)"
                  className="object-cover object-center sm:hidden"
                />
                <Image
                  src={item.imageDesktop}
                  alt={`${item.title} Hintergrund`}
                  fill
                  quality={55}
                  sizes="(max-width: 639px) 0px, (max-width: 1024px) 50vw, 25vw"
                  className="hidden object-cover object-center sm:block"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[#43306b] mix-blend-color"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-night via-night/50 to-night/10"
                />
                <div className="relative z-10 flex min-h-[170px] flex-col justify-end p-4">
                  <p className="text-base font-semibold leading-snug text-white">
                    {item.title}
                  </p>
                  <span className="mt-2 inline-flex items-center text-base font-medium text-white/90">
                    Jetzt öffnen <span className="ml-1" aria-hidden>→</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">
            Weiter geht&rsquo;s
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Was möchtest du als Nächstes machen?
          </h2>
          <p className="mt-2 text-base leading-7 text-white/85">
            Wenn du noch Orientierung willst, starte mit einem kostenlosen Guide.
            Wenn du dir erst einen Überblick über alles holen möchtest, geh zurück
            zur Startseite.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href="/freebie"
              className="group inline-flex h-12 items-center justify-center rounded-full bg-gold px-5 text-base font-semibold text-night transition hover:-translate-y-0.5 hover:bg-gold-bright"
            >
              Kostenlosen Guide holen
              <span aria-hidden className="ml-2 transition group-hover:translate-x-0.5">
                →
              </span>
            </Link>
            <Link
              href="/"
              className="group inline-flex h-12 items-center justify-center rounded-full border border-white/35 px-5 text-base font-medium text-white transition hover:-translate-y-0.5 hover:bg-white/10"
            >
              Zur Startseite
              <span aria-hidden className="ml-2 transition group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
