import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SignBookShelf } from "@/components/SignBookShelf";
import { ZODIAC_SYMBOLS } from "@/lib/astro/signs";
import { SITE_NAME } from "@/lib/brand";
import { checkoutHrefForProduct } from "@/lib/cms";
import { BOOK_PRICE, SALES_FAQS, SIGN_WINDOW } from "@/lib/sales-book";
import {
  PRICE_SIGN_BOOK,
  SIGN_BOOK_PAGES,
  SIGN_BOOKS,
  signBookBySign,
} from "@/lib/sign-books";
import { absoluteUrl, BOOK_LANDING_PATH } from "@/lib/site";
import {
  btnOnNight,
  btnPrimary,
  card,
  eyebrow,
  eyebrowOnNight,
  inlineLink,
  nightCard,
  sectionCard,
} from "@/lib/ui";
import { signFromSlug, YEAR_2027, year2027Href } from "@/lib/year-2027";

type Props = { params: Promise<{ sign: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SIGN_BOOKS.map((b) => ({ sign: b.slug }));
}

const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sign = signFromSlug((await params).sign);
  if (!sign) return {};
  const book = signBookBySign(sign);
  const title = `${sign} 2027: ${book.title}`;
  const description = `${book.subtitle}. ${SIGN_BOOK_PAGES} Seiten nur für ${sign}, mit allen Neu- und Vollmonden 2027. Digital für ${eur.format(PRICE_SIGN_BOOK)}.`;
  const image = { url: absoluteUrl(book.cover), alt: `Buch ${title}`, type: "image/jpeg" };
  return {
    title,
    description,
    alternates: { canonical: book.href },
    openGraph: {
      title: `${title} · ${SITE_NAME}`,
      description,
      url: absoluteUrl(book.href),
      images: [image],
    },
  };
}

const PARTS = [
  ["Warum du so bist", "Dein typisches Muster, was es auslöst, was es dich kostet, und drei Schritte heraus."],
  ["Liebe, Geld und Kraft", "Was dein Zeichen in diesen drei Bereichen braucht, mit Fragen zum Ausfüllen."],
  ["Du und die anderen", "Sätze für schwierige Momente und wie du mit allen elf anderen Zeichen besser klarkommst."],
  ["Dein Jahr 2027", "Deine wichtigsten Tage und zwölf Monatsseiten mit allen Neu- und Vollmonden."],
  ["Jetzt bist du dran", "Eine Woche für den Anfang und dein Rückblick im Dezember."],
] as const;

const FAQ_QUESTIONS = new Set<string>([
  "Brauche ich meine Geburtszeit?",
  "Wie erhalte ich das Buch?",
  "Ist der Preis ein Endpreis?",
  "Kann ich widerrufen?",
  "Ersetzt das eine Therapie oder Beratung?",
]);

export default async function SignBookPage({ params }: Props) {
  const sign = signFromSlug((await params).sign);
  if (!sign) notFound();
  const book = signBookBySign(sign);
  const price = eur.format(PRICE_SIGN_BOOK);
  const checkoutHref = checkoutHrefForProduct(book.id);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 sm:gap-10">
      <JsonLd
        id={`jsonld-sign-book-${book.slug}`}
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: `${sign} 2027: ${book.title}`,
          description: book.subtitle,
          image: absoluteUrl(book.cover),
          brand: { "@type": "Brand", name: SITE_NAME },
          offers: {
            "@type": "Offer",
            price: PRICE_SIGN_BOOK,
            priceCurrency: "EUR",
            availability: "https://schema.org/InStock",
            url: absoluteUrl(book.href),
          },
        }}
      />

      <section className="-mx-4 -mt-8 rounded-b-3xl bg-night px-6 pb-10 pt-8 text-white sm:mx-0 sm:mt-0 sm:rounded-3xl sm:border sm:border-gold/30 sm:p-10">
        <div className="grid items-center gap-7 sm:grid-cols-[250px_1fr] sm:gap-10">
          <Image
            src={book.cover}
            alt={`Buch ${sign} 2027: ${book.title}`}
            width={638}
            height={906}
            priority
            quality={75}
            sizes="(max-width: 640px) 208px, 250px"
            className="mx-auto w-52 rounded-xl shadow-2xl shadow-black/60 sm:w-full"
          />
          <div>
            <p className={eyebrowOnNight}>
              <span aria-hidden>{ZODIAC_SYMBOLS[sign]}{"\uFE0E"} </span>
              {sign} · {SIGN_WINDOW[sign]}
            </p>
            <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {book.title}
            </h1>
            <p className="mt-4 text-lg leading-8 text-white/85">{book.subtitle}.</p>
            <p className="mt-4 font-medium text-gold">
              {price} · einmal zahlen, kein Abo
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href={checkoutHref} className={btnPrimary}>
                Mein Buch sichern
              </Link>
              <a href="#blick" className={btnOnNight}>
                Einen Blick hineinwerfen
              </a>
            </div>
            <p className="mt-4 text-sm leading-6 text-lilac">
              {SIGN_BOOK_PAGES} Seiten, digital direkt nach der Zahlung. Kein
              gedrucktes Buch.
            </p>
          </div>
        </div>
      </section>

      <section className={sectionCard}>
        <p className={eyebrow}>Für dich, {sign}</p>
        <p className="mt-3 font-heading text-xl leading-9 text-violet-950 sm:text-2xl sm:leading-10">
          {book.intro}
        </p>
        <h2 className="mt-8 text-2xl font-semibold tracking-tight">Erkennst du dich?</h2>
        <ul className="mt-4 divide-y divide-gold-ink/15">
          {book.known.map((line) => (
            <li key={line} className="flex gap-3 py-3 text-base leading-7 text-black/80">
              <span aria-hidden className="text-gold-ink">✓</span>
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section id="blick" className={`${sectionCard} scroll-mt-28`}>
        <p className={eyebrow}>Ein Blick hinein</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          So sieht dein Buch aus
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {book.previews.map((page) => (
            <figure key={page.src}>
              <Image
                src={page.src}
                alt={page.alt}
                width={638}
                height={906}
                quality={75}
                sizes="(max-width: 640px) calc(100vw - 5rem), 260px"
                className="w-full rounded-xl border border-gold-ink/20 shadow-md"
              />
              <figcaption className="mt-2 text-center text-sm text-black/70">
                {page.label}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className={sectionCard}>
        <p className={eyebrow}>Was dich erwartet</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Fünf Teile, ein Jahr
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2">
          {PARTS.map(([title, body], i) => (
            <li key={title} className={card}>
              <h3 className="text-lg font-semibold">
                <span className="mr-2 text-gold-ink">{i + 1}</span>
                {title}
              </h3>
              <p className="mt-2 text-base leading-7 text-black/75">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={nightCard}>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Dein Wort für 2027 ist {YEAR_2027[sign].word}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-white/85">
          {YEAR_2027[sign].lead} Im Buch erfährst du Monat für Monat, was das
          für dich heißt.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href={checkoutHref} className={btnPrimary}>
            Mein Buch sichern · {price}
          </Link>
          <Link href={year2027Href(sign)} className={btnOnNight}>
            Erst kostenlos lesen
          </Link>
        </div>
        <p className="mt-5 text-sm leading-6 text-lilac">
          Du willst alle zwölf Zeichen in einem Buch?{" "}
          <Link href={BOOK_LANDING_PATH} className="text-gold underline underline-offset-4">
            Dein Sternzeichen in Balance
          </Link>{" "}
          gibt es für {eur.format(BOOK_PRICE)}.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold tracking-tight">Häufige Fragen</h2>
        {SALES_FAQS.filter((f) => FAQ_QUESTIONS.has(f.question)).map((f) => (
          <details key={f.question} className={card}>
            <summary className="cursor-pointer font-medium">{f.question}</summary>
            <p className="mt-3 text-base leading-7 text-black/75">
              {f.question === "Brauche ich meine Geburtszeit?"
                ? "Nein. Dein Sternzeichen genügt."
                : f.answer}
            </p>
          </details>
        ))}
        <p className="pt-2 text-sm leading-6 text-black/65">
          Es gelten die <Link href="/agb" className={inlineLink}>AGB</Link>.
          Einzelheiten zum Widerruf stehen in der{" "}
          <Link href="/widerruf" className={inlineLink}>Widerrufsbelehrung</Link>.
          Astrologie ist hier ein Spiegel zur Selbstreflexion, keine gesicherte
          Vorhersage.
        </p>
      </section>

      <section className={sectionCard}>
        <h2 className="mb-5 text-2xl font-semibold tracking-tight">
          Die Bücher der anderen elf Zeichen
        </h2>
        <SignBookShelf exclude={sign} />
      </section>
    </div>
  );
}
