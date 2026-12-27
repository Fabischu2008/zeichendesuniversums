import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PageIntro } from "@/components/PageIntro";
import { SignBookShelf } from "@/components/SignBookShelf";
import { SITE_NAME } from "@/lib/brand";
import { SALES_FAQS } from "@/lib/sales-book";
import { PRICE_SIGN_BOOK, SIGN_BOOK_PAGES, signBookBySign } from "@/lib/sign-books";
import { absoluteUrl, BOOK_LANDING_PATH } from "@/lib/site";
import { card, inlineLink } from "@/lib/ui";

const price = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(PRICE_SIGN_BOOK);
const title = "Das Buch für dein Sternzeichen 2027";
const description = `Für jedes Sternzeichen ein eigenes Buch: ${SIGN_BOOK_PAGES} Seiten über dich, Liebe, Geld und dein Jahr 2027. ${price}, sofort lesbar.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: BOOK_LANDING_PATH },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: absoluteUrl(BOOK_LANDING_PATH),
    images: [{ url: absoluteUrl(signBookBySign("Krebs").cover), alt: title, type: "image/jpeg" }],
  },
};

const steps = [
  ["1", "Tippe auf dein Zeichen"],
  ["2", `Bezahle ${price}`],
  ["3", "Lies sofort los"],
] as const;

export default function BookPickerPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 sm:space-y-10">
      <JsonLd
        id="jsonld-book-faq"
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: SALES_FAQS.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }}
      />
      <PageIntro align="center" eyebrow={`Jedes Buch ${price}`} title="Welches Sternzeichen bist du?">
        <p>
          Tippe auf dein Zeichen. Dahinter wartet dein Buch für 2027.
        </p>
      </PageIntro>

      <section aria-label="Bücher nach Sternzeichen">
        <SignBookShelf />
      </section>

      <section className="rounded-3xl border border-gold-ink/20 bg-gold/10 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight">So einfach geht es</h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {steps.map(([n, text]) => (
            <li key={n} className="flex items-center gap-3 text-lg">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-night font-semibold text-gold">
                {n}
              </span>
              {text}
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">Häufige Fragen</h2>
        {SALES_FAQS.map((f) => (
          <details key={f.question} className={card}>
            <summary className="cursor-pointer text-base font-medium">{f.question}</summary>
            <p className="mt-3 text-base leading-7 text-black/75">{f.answer}</p>
          </details>
        ))}
        <p className="pt-2 text-sm leading-6 text-black/65">
          Es gelten die <Link href="/agb" className={inlineLink}>AGB</Link>.
          Einzelheiten zum Widerruf stehen in der{" "}
          <Link href="/widerruf" className={inlineLink}>Widerrufsbelehrung</Link>.
        </p>
      </section>
    </div>
  );
}
