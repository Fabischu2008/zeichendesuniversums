import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmailForm } from "@/components/EmailForm";
import { GiftBadge } from "@/components/GiftBadge";
import { Hero } from "@/components/Hero";
import { JsonLd } from "@/components/JsonLd";
import { SignPicker2027 } from "@/components/SignPicker2027";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SEO_KEYWORDS,
  SOCIAL_PREVIEW_IMAGE,
  SOCIAL_PREVIEW_IMAGE_SIZE,
} from "@/lib/brand";
import { coupleGiftLabel } from "@/lib/poster/gift";
import { PRICE_SIGN_BOOK, SIGN_BOOK_PAGES, signBookBySign } from "@/lib/sign-books";
import { absoluteUrl, BOOK_LANDING_PATH } from "@/lib/site";
import { btnOnNight, btnPrimary, nightCard, sectionCard } from "@/lib/ui";

function eur(amount: number) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Täglich neu bauen, damit der Valentinstags-Hinweis von selbst verschwindet. */
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Was bringt 2027 deinem Sternzeichen?",
  description: SITE_DESCRIPTION,
  keywords: [...SITE_SEO_KEYWORDS],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: { canonical: "/" },
  openGraph: {
    title: `${SITE_NAME} · praktische Astrologie & Bewusstsein`,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    locale: "de_DE",
    type: "website",
    images: [
      {
        url: absoluteUrl(SOCIAL_PREVIEW_IMAGE),
        ...SOCIAL_PREVIEW_IMAGE_SIZE,
        alt: SITE_NAME,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} · praktische Astrologie & Bewusstsein`,
    description: SITE_DESCRIPTION,
    images: [absoluteUrl(SOCIAL_PREVIEW_IMAGE)],
  },
};

const freebies = [
  {
    title: "Dein persönliches Horoskop",
    body: "Sonne, Mond und Aszendent sofort sehen, den Rest per E-Mail.",
    href: "/tools/birth-chart",
  },
  {
    title: "Passt ihr zusammen?",
    body: "Zwei Geburtstage eingeben und eure Paaranalyse lesen.",
    href: "/tools/compatibility",
  },
  {
    title: "Der Liebes-Test",
    body: "Warum gerätst du immer an dieselben? Finde dein Muster.",
    href: "/liebes-test",
  },
  {
    title: "Kostenloser Guide",
    body: "Ein kurzer Guide zu dir und deinem Horoskop.",
    href: "/freebie",
  },
] as const;

const homeFaqs = [
  {
    question: "Welches Buch ist das richtige für mich?",
    answer:
      "Das für dein Sternzeichen. Es gibt genau eins pro Zeichen. Du tippst auf dein Zeichen und siehst sofort dein Buch.",
  },
  {
    question: "Wie bekomme ich das Buch?",
    answer:
      "Direkt nach der Zahlung lädst du es herunter. Zusätzlich schicken wir es dir per E-Mail. Du liest es am Handy, am Tablet oder am Computer, oder du druckst es aus. Ein gedrucktes Buch verschicken wir nicht.",
  },
  {
    question: "Was ist hier kostenlos?",
    answer:
      "Dein Wort für 2027, alle Rechner und der Guide. Nur das Buch kostet etwas.",
  },
] as const;

const homeFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homeFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const sampleBooks = [
  { book: signBookBySign("Stier"), className: "-rotate-6 translate-x-5 translate-y-3" },
  { book: signBookBySign("Krebs"), className: "z-10 scale-110" },
  { book: signBookBySign("Skorpion"), className: "rotate-6 -translate-x-5 translate-y-3" },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6 sm:gap-14">
      <JsonLd id="jsonld-home-faq" data={homeFaqJsonLd} />
      <Hero
        eyebrow="Kostenlos, ohne Anmeldung"
        headline="Was bringt 2027 deinem Sternzeichen?"
        subline="Tippe auf dein Zeichen und lies sofort dein Wort für das neue Jahr."
        primaryCta={{ label: "Mein Sternzeichen wählen", href: "#dein-2027" }}
        imageSrc="/images/hero-cosmic-eye.png"
        imageAlt="Das blaue Auge von Zeichen des Universums vor violettem Sternenhimmel"
      />

      <section id="dein-2027" className={`${sectionCard} scroll-mt-28`}>
        <h2 className="mb-5 text-2xl font-semibold tracking-tight sm:text-3xl">
          Was ist dein Sternzeichen?
        </h2>
        <SignPicker2027 />
      </section>

      <section className={nightCard}>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div aria-hidden className="mx-auto flex max-w-sm items-center justify-center py-5">
            {sampleBooks.map(({ book, className }) => (
              <Image
                key={book.id}
                src={book.cover}
                alt=""
                width={638}
                height={906}
                quality={65}
                sizes="140px"
                className={`relative w-1/3 rounded-lg shadow-xl shadow-black/60 ${className}`}
              />
            ))}
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Für jedes Sternzeichen gibt es ein eigenes Buch
            </h2>
            <ul className="mt-4 space-y-2 text-base leading-7 text-white/85">
              <li><span aria-hidden className="mr-2 text-gold">✓</span>Warum du so bist, wie du bist</li>
              <li><span aria-hidden className="mr-2 text-gold">✓</span>Was dir in Liebe und Geld hilft</li>
              <li><span aria-hidden className="mr-2 text-gold">✓</span>Dein Jahr 2027, Monat für Monat</li>
            </ul>
            <p className="mt-4 text-base text-lilac">
              {SIGN_BOOK_PAGES} Seiten, sofort lesbar.
            </p>
            <Link href={BOOK_LANDING_PATH} className={`${btnPrimary} mt-5 w-full sm:w-auto`}>
              Mein Buch finden · {eur(PRICE_SIGN_BOOK)}
            </Link>
          </div>
        </div>
      </section>

      <section className={nightCard}>
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <Image
            src="/images/paarposter-wand.jpg"
            alt="Paarposter mit Foto und zwei Geburtshimmeln an einer Wohnzimmerwand"
            width={900}
            height={1000}
            sizes="(max-width: 768px) 90vw, 400px"
            className="mx-auto w-full max-w-sm rounded-2xl"
          />
          <div>
            <GiftBadge>{coupleGiftLabel()}</GiftBadge>
            <h2 className="mt-4 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
              Ihr zwei, mitten im Sternenhimmel
            </h2>
            <p className="mt-3 text-base leading-7 text-white/85">
              Euer Foto und die beiden Himmel, unter denen ihr geboren wurdet, auf einem Poster. Oder nur dein
              eigener Himmel, mit deinem Namen.
            </p>
            <p className="mt-3 text-base font-semibold leading-7 text-gold">
              Zum Herunterladen und Selbstausdrucken (kein Versand per Post)
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/poster/paar" className={btnPrimary}>
                Paarposter gestalten
              </Link>
              <Link href="/poster" className={btnOnNight}>
                Nur mein Himmel
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Kostenlos ausprobieren
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
          {freebies.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex h-full items-center justify-between gap-4 rounded-2xl border border-gold-ink/20 bg-white p-5 outline-none transition hover:border-gold-ink focus-visible:ring-2 focus-visible:ring-violet-500/60"
              >
                <span>
                  <span className="block font-heading text-lg font-semibold">{item.title}</span>
                  <span className="mt-1 block text-base leading-6 text-black/70">{item.body}</span>
                </span>
                <span aria-hidden className="text-xl text-gold-ink">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Kurz erklärt
        </h2>
        <div className="mt-5 space-y-3">
          {homeFaqs.map((faq) => (
            <details key={faq.question} className="rounded-2xl border border-black/5 bg-white p-5">
              <summary className="cursor-pointer text-base font-medium">{faq.question}</summary>
              <p className="mt-3 text-base leading-7 text-black/75">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section
        id="newsletter"
        className="rounded-3xl border border-gold-ink/20 bg-gold/10 p-6 sm:p-8"
      >
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Nichts verpassen
            </h2>
            <p className="mt-3 text-base leading-7 text-black/75">
              Wir schreiben dir, wenn es etwas Neues zu deinem Sternzeichen
              gibt. Kostenlos und jederzeit abbestellbar.
            </p>
          </div>
          <div className="rounded-2xl border border-black/5 bg-white p-5">
            <EmailForm
              source="homepage_newsletter"
              redirectTo={null}
              submitLabel="Kostenlos eintragen"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
