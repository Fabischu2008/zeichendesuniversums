import Image from "next/image";
import Link from "next/link";
import { SITE_TAGLINE } from "@/lib/brand";
import { btnOnNight, btnPrimary } from "@/lib/ui";

type HeroProps = {
  /** Kleine Zeile über der Überschrift. */
  eyebrow?: string;
  headline: string;
  subline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  note?: string;
  imageSrc?: string;
  /** Optional portrait-optimized asset; shown below `sm`, `imageSrc` from `sm` up. */
  imageSrcMobile?: string;
  /** Legt den violetten Grundton der Marke über das Bild. */
  tint?: boolean;
  imageAlt?: string;
};

export function Hero({
  eyebrow = SITE_TAGLINE,
  headline,
  subline,
  primaryCta,
  secondaryCta,
  note,
  imageSrc,
  imageSrcMobile,
  tint = false,
  imageAlt = "",
}: HeroProps) {
  if (imageSrc) {
    return (
      <section className="relative isolate -mx-4 -mt-8 overflow-hidden rounded-b-3xl bg-night sm:mx-0 sm:mt-0 sm:min-h-[min(520px,72vh)] sm:rounded-3xl sm:border sm:border-gold/30">
        {/* Handy: Bild oben, Text darunter auf ruhigem Grund. So bleibt das Motiv
            sichtbar. Ab `sm` liegt der Text auf dem Bild. */}
        <div className="relative h-44 sm:absolute sm:inset-0 sm:h-auto">
          {imageSrcMobile ? (
            <>
              <Image
                src={imageSrcMobile}
                alt={imageAlt}
                fill
                priority
                quality={65}
                sizes="(min-width: 640px) 0px, 100vw"
                className="object-cover object-center sm:hidden"
              />
              <Image
                src={imageSrc}
                alt=""
                fill
                quality={65}
                sizes="(max-width: 639px) 0px, (max-width: 1280px) calc(100vw - 2rem), 1216px"
                className="hidden object-cover object-[25%_50%] sm:block"
              />
            </>
          ) : (
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              priority
              quality={65}
              sizes="(max-width: 639px) 520px, (max-width: 1280px) calc(100vw - 2rem), 1216px"
              className="object-cover object-[92%_50%] sm:object-[25%_50%]"
            />
          )}
          {tint ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#43306b] opacity-80 mix-blend-color"
            />
          ) : null}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-60% to-night sm:bg-gradient-to-r sm:from-night/80 sm:via-night/40 sm:via-50% sm:to-transparent"
          />
        </div>
        <div className="relative z-10 max-w-2xl px-6 pb-7 pt-1 sm:p-10 lg:p-12">
          <p className="text-base font-medium text-gold sm:text-lg">
            {eyebrow}
          </p>
          <h1 className="mt-3 break-words text-3xl font-semibold tracking-tight text-white sm:mt-5 sm:text-4xl lg:text-5xl">
            {headline}
          </h1>
          <p className="mt-4 max-w-xl break-words text-base leading-[1.75] text-white/90 sm:mt-7 sm:text-lg sm:leading-[1.85]">
            {subline}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row">
            <Link
              href={primaryCta.href}
              className={`${btnPrimary} w-full sm:w-auto sm:min-w-60`}
            >
              {primaryCta.label}
            </Link>
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                className={`${btnOnNight} w-full sm:w-auto`}
              >
                {secondaryCta.label}
              </Link>
            ) : null}
          </div>
          {note ? (
            <p className="mt-4 text-sm leading-relaxed text-white/75">{note}</p>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-black/5 bg-gradient-to-b from-violet-500/10 via-amber-500/10 to-transparent p-6 sm:p-10 lg:p-12 dark:border-white/10">
      <div className="max-w-2xl">
        <p className="text-base font-medium text-black/70 dark:text-white/70 sm:text-lg">
          {eyebrow}
        </p>
        <h1 className="mt-4 break-words text-3xl font-semibold tracking-tight sm:mt-5 sm:text-4xl lg:text-5xl">
          {headline}
        </h1>
        <p className="mt-6 break-words max-w-xl py-5 text-base leading-[1.75] text-black/75 dark:text-white/80 sm:mt-7 sm:text-lg sm:leading-[1.85] sm:py-6">
          {subline}
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:mt-4 sm:flex-row">
          <Link
            href={primaryCta.href}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-night shadow-sm hover:bg-gold-bright sm:w-auto sm:min-w-60"
          >
            {primaryCta.label}
          </Link>
          {secondaryCta ? (
            <Link
              href={secondaryCta.href}
              className="inline-flex h-12 w-full items-center justify-center rounded-full border border-black/10 bg-white px-6 text-sm font-medium text-black hover:bg-black/5 sm:w-auto dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
            >
              {secondaryCta.label}
            </Link>
          ) : null}
        </div>
        {note ? (
          <p className="mt-4 text-sm leading-relaxed text-black/60 dark:text-white/65">
            {note}
          </p>
        ) : null}
      </div>
    </section>
  );
}
