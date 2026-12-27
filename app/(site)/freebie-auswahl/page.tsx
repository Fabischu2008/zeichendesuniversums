import { PageIntro } from "@/components/PageIntro";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE_NAME } from "@/lib/brand";
import {
  socialOpenGraphImages,
  socialTwitterImages,
} from "@/lib/social-metadata";
import { absoluteUrl } from "@/lib/site";

const path = "/freebie-auswahl";
export const metadata: Metadata = {
  title: "Kostenlose Guides auswählen",
  description:
    "Wähle zwischen Sternzeichen-Guide und Beziehungs-PDF. Beide Freebies sind kostenlos und sofort verfügbar.",
  keywords: [
    "kostenlose Guides",
    "Sternzeichen Guide kostenlos",
    "Beziehungs PDF kostenlos",
    "Astrologie Einstieg",
    "Zeichen des Universums",
  ],
  alternates: { canonical: path },
  openGraph: {
    title: `Kostenlose Guides auswählen · ${SITE_NAME}`,
    description:
      "Starte kostenlos mit dem Sternzeichen-Guide oder dem Beziehungs-PDF - danach direkt in die passenden Tools.",
    url: absoluteUrl(path),
    locale: "de_DE",
    images: socialOpenGraphImages(),
  },
  twitter: {
    card: "summary_large_image",
    title: `Kostenlose Guides auswählen · ${SITE_NAME}`,
    description:
      "Sternzeichen-Guide oder Beziehungs-PDF: kostenlos starten und direkt vertiefen.",
    images: socialTwitterImages(),
  },
};

const freebies = [
  {
    title: "Sternzeichen-Freebie",
    body: "Dein kompakter Guide zu Persönlichkeit, Stärken und Mustern im Alltag.",
    href: "/sternzeichen",
    cta: "Sternzeichen-Landingpage öffnen",
    imageDesktop: "/images/freebie_hintergrund.jpg",
    imageMobile: "/images/freebie_handy.jpg",
  },
  {
    title: "Beziehungs-Freebie",
    body: "Impulse zu Nähe, Kommunikation und Dynamik für Dating und Partnerschaft.",
    href: "/beziehung",
    cta: "Beziehungs-Freebie öffnen",
    imageDesktop: "/images/beziehung_hintergrund.jpg",
    imageMobile: "/images/beziehung_handy.jpg",
  },
] as const;

export default function FreebieAuswahlPage() {
  return (
    <div className="space-y-8 sm:space-y-10">
      <PageIntro eyebrow="Kostenlos starten" title="Welcher Guide passt zu dir?">
        <p>
          Beide Guides sind kostenlos und sofort verfügbar. Wähle deinen Fokus
          und starte direkt.
        </p>
      </PageIntro>

      <div className="grid gap-4 md:grid-cols-2">
        {freebies.map((freebie) => (
          <Link
            key={freebie.href}
            href={freebie.href}
            className="group relative isolate overflow-hidden rounded-3xl border border-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 dark:border-white/15"
          >
            <div className="relative min-h-[340px]">
              <Image
                src={freebie.imageMobile}
                alt={`${freebie.title} Hintergrund mobil`}
                fill
                quality={55}
                sizes="(min-width: 640px) 0px, calc(100vw - 2rem)"
                className="object-cover object-center sm:hidden"
              />
              <Image
                src={freebie.imageDesktop}
                alt={`${freebie.title} Hintergrund`}
                fill
                quality={55}
                sizes="(max-width: 639px) 0px, (max-width: 1024px) calc(100vw - 2rem), 50vw"
                className="hidden object-cover object-center sm:block"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[#43306b] opacity-80 mix-blend-color"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-night via-night/45 to-night/10"
              />
              <div className="relative z-10 flex min-h-[340px] flex-col justify-end p-5 sm:p-6">
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  {freebie.title}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-white/90">
                  {freebie.body}
                </p>
                <span className="mt-4 inline-flex items-center text-sm font-medium text-white underline underline-offset-4">
                  {freebie.cta} →
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="rounded-3xl border border-gold-ink/20 bg-gold/10 p-6 text-center dark:border-violet-400/25 sm:p-8">
        <p className="text-sm text-black/70 dark:text-white/70">
          Du willst gleich rechnen statt lesen?
        </p>
        <p className="mt-1 text-sm text-black/70 dark:text-white/70">
          Über die Tools bekommst du sofort tieferen Kontext zu Profil, Beziehung
          und Bewusstsein.
        </p>
        <div className="mt-5 flex justify-center">
          <Link
            href="/tools"
            className="inline-flex h-11 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-night hover:bg-gold-bright"
          >
            Direkt Tools benutzen
          </Link>
        </div>
      </div>
    </div>
  );
}
