import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

type PageIntroProps = {
  /** Kleine goldene Zeile über der Überschrift. */
  eyebrow?: ReactNode;
  title: ReactNode;
  /** Einleitungstext, optional mit Links oder Buttons. */
  children?: ReactNode;
  back?: { href: string; label: string };
  /** Eigenes Motiv. Ohne Angabe: Sternenhimmel der Startseite. */
  image?: { src: string; alt: string };
  align?: "left" | "center";
};

/**
 * Gemeinsamer Einstieg aller Unterseiten: Nachtviolett mit Sternenhimmel, am
 * Handy randlos direkt unter der Kopfzeile. Der Text liegt im normalen Fluss
 * und bestimmt die Höhe, lange Überschriften werden also nie abgeschnitten.
 */
export function PageIntro({
  eyebrow,
  title,
  children,
  back,
  image,
  align = "left",
}: PageIntroProps) {
  const center = align === "center";
  return (
    <header className="relative isolate -mx-4 -mt-8 overflow-hidden rounded-b-3xl bg-night text-white sm:mx-0 sm:mt-0 sm:rounded-3xl sm:border sm:border-gold/30">
      <Image
        src={image?.src ?? "/images/hero-cosmic-eye.png"}
        alt={image?.alt ?? ""}
        fill
        priority
        quality={60}
        sizes="(max-width: 1280px) 100vw, 1216px"
        className={`-z-30 object-cover ${image ? "object-center" : "object-[12%_50%] sm:object-[0%_20%]"}`}
      />
      {/* Fotos bekommen den violetten Grundton der Marke. */}
      {image ? (
        <div aria-hidden className="absolute inset-0 -z-20 bg-[#43306b] mix-blend-color" />
      ) : null}
      <div
        aria-hidden
        className={`absolute inset-0 -z-10 bg-gradient-to-t ${image ? "from-night via-night/80 to-night/50" : "from-night via-night/70 to-night/45"}`}
      />
      <div
        className={`px-6 pb-9 sm:px-10 sm:pb-12 ${back ? "pt-6 sm:pt-8" : "pt-10 sm:pt-14"} ${center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}`}
      >
        {back ? (
          <Link
            href={back.href}
            className="mb-7 inline-block rounded-full text-sm text-lilac outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-gold/70"
          >
            ← {back.label}
          </Link>
        ) : null}
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-3 text-balance break-words text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {children ? (
          <div className="mt-4 space-y-4 text-base leading-7 text-white/85 [&_a:not([class])]:font-medium [&_a:not([class])]:text-gold [&_a:not([class])]:underline [&_a:not([class])]:underline-offset-4">
            {children}
          </div>
        ) : null}
      </div>
    </header>
  );
}
