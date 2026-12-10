import Image from "next/image";
import Link from "next/link";
import { SITE_TAGLINE } from "@/lib/brand";

type HeroProps = {
  headline: string;
  subline: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  note?: string;
  imageSrc?: string;
  /** Optional portrait-optimized asset; shown below `sm`, `imageSrc` from `sm` up. */
  imageSrcMobile?: string;
  imageAlt?: string;
};

export function Hero({
  headline,
  subline,
  primaryCta,
  secondaryCta,
  note,
  imageSrc,
  imageSrcMobile,
  imageAlt = "",
}: HeroProps) {
  if (imageSrc) {
    return (
      <section className="relative isolate min-h-[min(520px,72vh)] overflow-hidden rounded-3xl border border-white/15 p-6 sm:p-10 lg:p-12">
        {imageSrcMobile ? (
          <>
            <Image
              src={imageSrcMobile}
              alt={imageAlt}
              fill
              priority
              quality={65}
              sizes="(min-width: 640px) 0px, calc(100vw - 2rem)"
              className="object-cover object-center sm:hidden"
            />
            <Image
              src={imageSrc}
              alt=""
              fill
              quality={65}
              sizes="(max-width: 639px) 0px, (max-width: 1280px) calc(100vw - 2rem), 1216px"
              className="hidden object-cover object-[15%_50%] sm:block sm:object-[25%_50%]"
            />
          </>
        ) : (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            quality={65}
            sizes="(max-width: 1280px) calc(100vw - 2rem), 1216px"
            className="object-cover object-[15%_50%] sm:object-[25%_50%]"
          />
        )}
        {/* Leichte Abdunkelung nur hinter dem Text, damit das Auge sichtbar
            bleibt und die weiße Schrift trotzdem lesbar ist. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/40 sm:bg-gradient-to-r sm:from-black/50 sm:via-black/20 sm:to-transparent"
        />
        <div className="relative z-10 max-w-2xl">
          <p className="text-base font-medium text-white/90 sm:text-lg">
            {SITE_TAGLINE}
          </p>
          <h1 className="mt-4 break-words text-3xl font-semibold tracking-tight text-white sm:mt-5 sm:text-4xl lg:text-5xl">
            {headline}
          </h1>
          <p className="mt-6 break-words max-w-xl py-5 text-base leading-[1.75] text-white/90 sm:mt-7 sm:text-lg sm:leading-[1.85] sm:py-6">
            {subline}
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:mt-4 sm:flex-row">
            <Link
              href={primaryCta.href}
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-black shadow-sm hover:bg-white/90 sm:w-auto sm:min-w-60"
            >
              {primaryCta.label}
            </Link>
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/15 sm:w-auto"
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
    <section className="rounded-3xl border border-black/5 bg-gradient-to-b from-violet-500/10 via-sky-500/10 to-transparent p-6 sm:p-10 lg:p-12 dark:border-white/10">
      <div className="max-w-2xl">
        <p className="text-base font-medium text-black/70 dark:text-white/70 sm:text-lg">
          {SITE_TAGLINE}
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
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-black px-6 text-sm font-semibold text-white shadow-sm hover:bg-black/90 sm:w-auto sm:min-w-60 dark:bg-white dark:text-black dark:hover:bg-white/90"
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
