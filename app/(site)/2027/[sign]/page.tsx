import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailForm } from "@/components/EmailForm";
import { SignPicker2027 } from "@/components/SignPicker2027";
import { ZODIAC_SIGNS, ZODIAC_SYMBOLS } from "@/lib/astro/signs";
import { SITE_NAME, SOCIAL_PREVIEW_IMAGE, SOCIAL_PREVIEW_IMAGE_SIZE } from "@/lib/brand";
import { checkoutHrefForProduct } from "@/lib/cms";
import { PRICE_SIGN_BOOK, SIGN_BOOK_PAGES, signBookBySign } from "@/lib/sign-books";
import { absoluteUrl } from "@/lib/site";
import { btnOnNight, btnPrimary, card, inlineLink, nightCard, sectionCard } from "@/lib/ui";
import { signFromSlug, SIGN_SLUG, YEAR_2027, year2027Href } from "@/lib/year-2027";

type Props = { params: Promise<{ sign: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ sign: SIGN_SLUG[s] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sign = signFromSlug((await params).sign);
  if (!sign) return {};
  const y = YEAR_2027[sign];
  const title = `${sign} 2027: Dein Wort ist ${y.word}`;
  const description = `${y.lead} Lies kostenlos, was 2027 für ${sign} bereithält, mit deinen wichtigsten Terminen.`;
  return {
    title,
    description,
    alternates: { canonical: year2027Href(sign) },
    openGraph: {
      title: `${title} · ${SITE_NAME}`,
      description,
      url: absoluteUrl(year2027Href(sign)),
      images: [
        {
          url: absoluteUrl(SOCIAL_PREVIEW_IMAGE),
          ...SOCIAL_PREVIEW_IMAGE_SIZE,
          alt: SITE_NAME,
          type: "image/jpeg",
        },
      ],
    },
  };
}

const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

export default async function SignYearPage({ params }: Props) {
  const sign = signFromSlug((await params).sign);
  if (!sign) notFound();
  const y = YEAR_2027[sign];
  const book = signBookBySign(sign);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8 sm:gap-10">
      <section className="relative isolate overflow-hidden rounded-3xl border border-gold/30 px-6 py-14 text-center text-white sm:py-20">
        <Image
          src="/images/freebie_handy.jpg"
          alt=""
          fill
          priority
          quality={60}
          sizes="(max-width: 768px) calc(100vw - 2rem), 768px"
          className="-z-20 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[#43306b] mix-blend-color" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-night/60" />
        <p className="text-base font-medium text-white/90">
          <span aria-hidden>{ZODIAC_SYMBOLS[sign]}{"\uFE0E"} </span>
          {sign} · 2027
        </p>
        <h1 className="mt-4">
          <span className="block text-base text-white/85">Dein Wort für das Jahr</span>
          <span className="mt-2 block break-words text-4xl font-semibold tracking-tight text-gold sm:text-6xl">
            {y.word}
          </span>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg leading-8">{y.lead}</p>
      </section>

      <section className={sectionCard}>
        <h2 className="text-2xl font-semibold tracking-tight">Was dahintersteckt</h2>
        <p className="mt-3 text-base leading-8 text-black/80">{y.body}</p>
        <p className="mt-4 border-t border-black/10 pt-4 text-sm leading-7 text-black/70">{y.sky}</p>
      </section>

      <section className={sectionCard}>
        <h2 className="text-2xl font-semibold tracking-tight">Merk dir diese Tage</h2>
        <ul className="mt-4 divide-y divide-black/10">
          {y.dates.map((d) => (
            <li key={d.date} className="py-3">
              <p className="font-semibold text-violet-800">{d.date}</p>
              <p className="mt-1 text-base text-black/75">{d.label}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className={card}>
            <h3 className="font-semibold">Das darf gehen</h3>
            <p className="mt-2 text-base leading-7 text-black/75">{y.letGo}</p>
          </div>
          <div className={card}>
            <h3 className="font-semibold">Deine Frage für 2027</h3>
            <p className="mt-2 text-base leading-7 text-black/75">{y.question}</p>
          </div>
        </div>
      </section>

      <section className={nightCard}>
        <div className="grid items-center gap-6 sm:grid-cols-[180px_1fr] sm:gap-8">
          <Image
            src={book.cover}
            alt={`Buch ${sign} 2027: ${book.title}`}
            width={638}
            height={906}
            sizes="180px"
            className="mx-auto w-44 rounded-xl shadow-2xl shadow-black/60 sm:w-full"
          />
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Willst du mehr? Dein{" "}
              <span className="whitespace-nowrap">{sign}-Buch</span> für 2027
            </h2>
            <ul className="mt-4 space-y-2 text-base leading-7 text-white/85">
              <li><span aria-hidden className="mr-2 text-gold">✓</span>Warum du so bist, wie du bist</li>
              <li><span aria-hidden className="mr-2 text-gold">✓</span>Was dir in Liebe und Geld hilft</li>
              <li><span aria-hidden className="mr-2 text-gold">✓</span>Dein Jahr 2027, Monat für Monat</li>
            </ul>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href={checkoutHrefForProduct(book.id)} className={btnPrimary}>
                Buch kaufen · {eur.format(PRICE_SIGN_BOOK)}
              </Link>
              <Link href={book.href} className={btnOnNight}>
                Erst reinschauen
              </Link>
            </div>
            <p className="mt-3 text-sm leading-6 text-lilac">
              {SIGN_BOOK_PAGES} Seiten, sofort lesbar. Einmal zahlen, kein Abo,
              kein gedrucktes Buch.
            </p>
          </div>
        </div>
      </section>

      <section className={sectionCard}>
        <h2 className="text-2xl font-semibold tracking-tight">Bleib durch das Jahr begleitet</h2>
        <p className="mb-5 mt-3 text-base leading-7 text-black/75">
          Trag dich ein und bekomm Impulse zu Sternzeichen und Beziehungen per
          E-Mail. Hinweise dazu stehen in der{" "}
          <Link href="/datenschutz" className={inlineLink}>Datenschutzerklärung</Link>.
        </p>
        <EmailForm
          source={`2027_${SIGN_SLUG[sign]}`}
          redirectTo={null}
          submitLabel="Kostenlos eintragen"
        />
      </section>

      <section className={sectionCard}>
        <h2 className="mb-5 text-2xl font-semibold tracking-tight">
          Und die Menschen, an die du gerade denkst?
        </h2>
        <SignPicker2027 current={sign} />
      </section>

      <p className="text-sm leading-6 text-black/60">
        Astrologie ist hier ein Spiegel zur Selbstreflexion, keine gesicherte
        Vorhersage. Die Termine sind astronomisch berechnet und gelten in
        deutscher Zeit.
      </p>
    </div>
  );
}
