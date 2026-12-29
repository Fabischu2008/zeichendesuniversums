import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { coupleGiftLabel } from "@/lib/poster/gift";
import { PRICE_COUPLE_POSTER, PRICE_POSTER } from "@/lib/poster/product";
import type { ReactNode } from "react";
import { PRICE_SIGN_BOOK, signBookBySign } from "@/lib/sign-books";
import { BOOK_LANDING_PATH } from "@/lib/site";
import { btnPrimary } from "@/lib/ui";
import { YEAR_2027_PATH } from "@/lib/year-2027";

export const metadata: Metadata = {
  title: "Links",
  robots: {
    index: false,
    follow: true,
    googleBot: { index: false, follow: true, noimageindex: true },
  },
};

const price = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  PRICE_SIGN_BOOK,
);

const SOCIALS: Array<{ label: string; href: string; icon: ReactNode }> = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/zeichen.des.universums",
    icon: (
      <svg
    viewBox="0 0 24 24"
    className="h-6 w-6 text-gold"
  >
    <rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="5"
      className="fill-none stroke-current"
      strokeWidth="1.8"
    />
    <circle
      cx="12"
      cy="12"
      r="4"
      className="fill-none stroke-current"
      strokeWidth="1.8"
    />
    <circle cx="17.2" cy="6.8" r="0.9" className="fill-current" />
  </svg>
    ),
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@zeichen.des.universums",
    icon: (
      <svg
    viewBox="0 0 24 24"
    className="h-6 w-6 text-gold"
  >
    <path
      className="fill-current"
      d="M15 5.2c.5 1.4 1.6 2.4 3 2.8v2.2c-1.1-.1-2.1-.4-3-0.9v4.7c0 3-2.1 4.8-4.5 4.8-2.1 0-4.5-1.5-4.5-4.4 0-2.7 2-4.3 4.2-4.3.4 0 .8 0 .8.1v2.3c-.1 0-.4-.1-.7-.1-1.1 0-2.1.7-2.1 2 0 1.3 1.1 2 2.1 2 1.2 0 2.1-.8 2.1-2.2V4h2.6V5.2Z"
    />
  </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61577542791928",
    icon: (
      <svg
    viewBox="0 0 24 24"
    className="h-6 w-6 text-gold"
  >
    <path
      className="fill-current"
      d="M13.4 20v-7h2.3l.4-2.8h-2.7V8.4c0-.8.2-1.4 1.4-1.4h1.5V4.5c-.3 0-1.1-.1-2.1-.1-2.1 0-3.5 1.3-3.5 3.7v2.1H8.5V13h2.2v7h2.7Z"
    />
  </svg>
    ),
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@Zeichen.des.Universums",
    icon: (
      <svg
    viewBox="0 0 24 24"
    className="h-6 w-6 text-gold"
  >
    <rect
      x="3.2"
      y="6"
      width="17.6"
      height="12"
      rx="3"
      className="fill-none stroke-current"
      strokeWidth="1.8"
    />
    <path
      d="M11 10.2 15 12l-4 1.8v-3.6Z"
      className="fill-current"
    />
  </svg>
    ),
  },
];

/** Täglich neu, damit der Valentinstag-Hinweis von selbst wieder verschwindet. */
export const revalidate = 86400;

const couplePosterPrice = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(PRICE_COUPLE_POSTER);
const posterPrice = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(PRICE_POSTER);

function LinkCard({
  href,
  title,
  text,
  children,
}: {
  href: string;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-2xl border border-gold/40 bg-night-soft/90 p-4 outline-none transition hover:border-gold focus-visible:ring-2 focus-visible:ring-gold/70"
    >
      <span className="flex h-16 w-14 shrink-0 items-center justify-center text-gold">{children}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-xl font-bold leading-tight">{title}</span>
        <span className="mt-1 block text-base leading-6 text-white/80">{text}</span>
      </span>
      <span aria-hidden className="text-xl text-gold">→</span>
    </Link>
  );
}

/** Ziel des Links in den Social-Media-Profilen. */
export default function LinksPage() {
  return (
    <main className="min-h-screen bg-night text-white">
      <div className="mx-auto w-full max-w-lg pb-12">
        <Image
          src="/images/email/kopf.jpg"
          alt="Das blaue Auge von Zeichen des Universums vor violettem Sternenhimmel"
          width={1200}
          height={696}
          priority
          sizes="(max-width: 512px) 100vw, 512px"
          className="h-auto w-full"
        />
        <div className="px-5">
          <p className="text-center text-base font-medium text-gold">Zeichen des Universums</p>
          <h1 className="mt-2 text-balance text-center text-3xl font-semibold tracking-tight">
            Was sagt dein Himmel über dich?
          </h1>

          <section className="mt-6 rounded-3xl border border-gold bg-night-soft p-6 text-center">
            <h2 className="text-2xl font-semibold tracking-tight">Dein persönliches Horoskop</h2>
            <p className="mt-2 text-base leading-7 text-white/85">
              Sonne, Mond und Aszendent siehst du sofort. Dein ganzes Horoskop bekommst du per
              E-Mail.
            </p>
            <Link href="/tools/birth-chart" className={`${btnPrimary} mt-5 w-full text-base!`}>
              Aszendent kostenlos berechnen
            </Link>
          </section>

          <div className="mt-4 space-y-3">
            <LinkCard
              href="/poster"
              title="Dein Himmel als Poster"
              text={`Mit deinem Namen, zum Herunterladen und Selbstausdrucken. ${posterPrice}`}
            >
              <svg viewBox="0 0 24 24" className="h-11 w-11 fill-none stroke-current" strokeWidth="1.3" aria-hidden>
                <rect x="4.5" y="2.5" width="15" height="19" rx="1" />
                <circle cx="12" cy="10.5" r="4.8" />
                <circle cx="12" cy="10.5" r="1.8" />
                <path d="M12 5.7v3M12 12.3v3M7.2 10.5h3M13.8 10.5h3M8.5 18.6h7" strokeLinecap="round" />
              </svg>
            </LinkCard>
            <LinkCard
              href="/poster/paar"
              title="Euer Paarposter"
              text={`${coupleGiftLabel()}: euer Foto im Sternenhimmel, zum Selbstausdrucken. ${couplePosterPrice}`}
            >
              <svg viewBox="0 0 24 24" className="h-11 w-11 fill-none stroke-current" strokeWidth="1.3" aria-hidden>
                <rect x="4.5" y="2.5" width="15" height="19" rx="1" />
                <path d="M12 14.6s-4-2.4-4-5.3a2.3 2.3 0 0 1 4-1.5 2.3 2.3 0 0 1 4 1.5c0 2.9-4 5.3-4 5.3Z" strokeLinejoin="round" />
                <path d="M8.5 18.6h7" strokeLinecap="round" />
              </svg>
            </LinkCard>
            <LinkCard
              href="/liebes-test"
              title="Der Liebes-Test"
              text="Warum gerätst du immer an dieselben? Kostenlos."
            >
              <svg viewBox="0 0 24 24" className="h-10 w-10 fill-none stroke-current" strokeWidth="1.5" aria-hidden>
                <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" strokeLinejoin="round" />
              </svg>
            </LinkCard>
            <LinkCard
              href={YEAR_2027_PATH}
              title="Dein Wort für 2027"
              text="Tippe auf dein Zeichen und lies es sofort. Kostenlos."
            >
              <svg viewBox="0 0 24 24" className="h-10 w-10 fill-current" aria-hidden>
                <path d="M12 2c.7 5.6 2.4 8.6 10 10-7.6 1.4-9.3 4.4-10 10-.7-5.6-2.4-8.6-10-10 7.6-1.4 9.3-4.4 10-10Z" />
              </svg>
            </LinkCard>
            <LinkCard
              href={BOOK_LANDING_PATH}
              title="Dein Sternzeichen-Buch"
              text={`Dein Jahr 2027, Monat für Monat. ${price}`}
            >
              <Image
                src={signBookBySign("Krebs").cover}
                alt=""
                width={638}
                height={906}
                sizes="48px"
                className="h-16 w-auto rounded"
              />
            </LinkCard>
          </div>

          <h2 className="mt-9 text-center text-lg font-semibold">Folge Zeichen des Universums</h2>
          <ul className="mt-4 flex justify-center gap-4">
            {SOCIALS.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-13 w-13 items-center justify-center rounded-full border border-gold/45 bg-night-soft outline-none transition hover:border-gold focus-visible:ring-2 focus-visible:ring-gold/70"
                >
                  {s.icon}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-base">
            <Link href="/" className="text-gold underline underline-offset-4">
              Zur Homepage
            </Link>
          </p>
          <p className="mt-6 flex justify-center gap-5 text-sm text-lilac">
            <Link href="/impressum">Impressum</Link>
            <Link href="/datenschutz">Datenschutz</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
