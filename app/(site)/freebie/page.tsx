import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { BookAfterMail } from "@/components/BookAfterMail";
import { ResultMailCard } from "@/components/ResultMailCard";
import { JsonLd } from "@/components/JsonLd";
import {
  SITE_NAME,
  SOCIAL_PREVIEW_IMAGE,
  SOCIAL_PREVIEW_IMAGE_SIZE,
} from "@/lib/brand";
import { absoluteUrl } from "@/lib/site";

const path = "/freebie";
const ogImage = absoluteUrl(SOCIAL_PREVIEW_IMAGE);
export const metadata: Metadata = {
  title: "Kostenloser Sternzeichen-Guide als PDF",
  description:
    "Hol dir den kostenlosen Sternzeichen-Guide als PDF: So erkennst du deine Muster. Einfach erklärt.",
  alternates: { canonical: path },
  openGraph: {
    title: `Kostenloser Sternzeichen-Guide · ${SITE_NAME}`,
    description:
      "Starte kostenlos mit dem Sternzeichen-Guide und vertiefe danach mit passenden Astrologie-Tools.",
    url: absoluteUrl(path),
    images: [
      {
        url: ogImage,
        ...SOCIAL_PREVIEW_IMAGE_SIZE,
        alt: SITE_NAME,
        type: "image/jpeg",
      },
    ],
    locale: "de_DE",
  },
};

const freebieFaqs = [
  {
    question: "Ist der Sternzeichen-Guide wirklich kostenlos?",
    answer:
      "Ja. Du brauchst nur deine E-Mail-Adresse.",
  },
  {
    question: "Wie bekomme ich den Guide?",
    answer:
      "Per E-Mail, meistens nach wenigen Sekunden. Ist nichts da, schau bitte auch im Spam-Ordner nach.",
  },
  {
    question: "Für wen ist der Guide geeignet?",
    answer:
      "Für alle, die sich selbst besser verstehen wollen. Du musst nichts über Astrologie wissen.",
  },
  {
    question: "Was kann ich danach machen?",
    answer:
      "Mach den kostenlosen Liebes-Test oder hol dir dein ganzes Horoskop. Beides findest du hier auf der Website.",
  },
] as const;

const freebieFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: freebieFaqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function FreebiePage() {
  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      <JsonLd id="jsonld-freebie-faq" data={freebieFaqJsonLd} />

      <PageIntro
        eyebrow="Kostenlos"
        title="Kostenloser Sternzeichen-Guide"
      >
        <p>
            Warum passiert dir manches immer wieder? Der Guide zeigt dir, wie du deine Muster
            erkennst. Einfach erklärt.
          </p>
      </PageIntro>

      <div className="grid gap-8 md:grid-cols-2 md:items-start">
        <div className="space-y-4">
          <div className="rounded-3xl border border-black/5 bg-white/60 p-5 text-base sm:p-6 dark:border-white/10 dark:bg-white/5">
            <p className="text-base font-semibold tracking-tight">Was du bekommst</p>
            <p className="mt-1 text-base text-black/60 dark:text-white/60">
              Zwölf Seiten, in unter zehn Minuten gelesen.
            </p>
            <ul className="mt-4 space-y-2 text-base text-black/80 dark:text-white/80">
              <li>• Warum sich manche Themen in deinem Leben wiederholen</li>
              <li>• Was Sonne, Mond und Aszendent über dich erzählen</li>
              <li>• Drei Beispiele aus dem Alltag</li>
              <li>• Fünf Fragen, mit denen du dein Muster findest</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-black/5 bg-white p-5 text-base sm:p-6 dark:border-white/10 dark:bg-white/5">
            <p className="text-base font-semibold tracking-tight">
              So liest sich der Guide
            </p>
            <p className="mt-2 text-base text-black/70 dark:text-white/70">
              Drei Sätze aus dem Guide:
            </p>
            <div className="mt-4 space-y-3 rounded-2xl bg-gold/10 p-4 text-base text-black/80">
              <p>„Was sich wiederholt, ist oft kein Zufall.“</p>
              <p>„Wenn du Muster erkennst, entsteht Wahlfreiheit.“</p>
              <p>„Du bist nicht dein Muster.“</p>
            </div>
          </div>
        </div>

        {/* Auf dem Handy steht das Feld ganz oben. */}
        <div className="order-first md:order-none">
          <ResultMailCard
            endpoint="/api/email/guide"
            title="Hol dir den Guide"
            buttonLabel="Guide kostenlos zuschicken"
            after={<BookAfterMail />}
          >
            Trag einfach deine E-Mail-Adresse ein. Der Guide kommt sofort in dein Postfach.
          </ResultMailCard>
        </div>
      </div>

      <section className="rounded-3xl border border-black/5 bg-white/60 p-6 sm:p-8 dark:border-white/10 dark:bg-white/5">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold-ink">
            FAQ
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Häufige Fragen zum Sternzeichen-Guide
          </h2>
        </div>
        <div className="mt-6 space-y-3">
          {freebieFaqs.map((faq) => (
            <details
              key={faq.question}
              className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-white/5"
            >
              <summary className="cursor-pointer list-none font-medium text-black dark:text-white">
                {faq.question}
              </summary>
              <p className="mt-2 text-base leading-7 text-black/70 dark:text-white/70">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-gold-ink/20 bg-gold/10 p-5 sm:p-6 dark:border-white/10">
        <div className="mx-auto flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base text-black/70 dark:text-white/70">
            Du willst mehr über dich wissen? Starte direkt mit dem nächsten Schritt.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/tools"
              className="inline-flex h-11 items-center justify-center rounded-full bg-gold px-5 text-base font-semibold text-night hover:bg-gold-bright"
            >
              Zu den Rechnern
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full border border-black/10 bg-white px-5 text-base font-medium text-black hover:bg-black/5 dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
            >
              Zur Hauptseite
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
