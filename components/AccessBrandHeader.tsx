import Image from "next/image";
import Link from "next/link";
import { BackButton, backPill } from "@/components/BackButton";

/** Fokus-Header ohne Menü. Statt „Zurück“ (dort läge die Bezahlseite) führt er zur Startseite. */
export function AccessBrandHeader({ back = false }: { back?: boolean }) {
  return (
    <header className="border-b border-gold/25 bg-night text-white">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-center gap-2.5 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        {back ? (
          <BackButton />
        ) : (
          <Link href="/" className={backPill}>
            <span aria-hidden>←</span>
            Startseite
          </Link>
        )}
        <Image
          src="/images/logo-eye-inline.png"
          alt=""
          width={56}
          height={56}
          sizes="56px"
          quality={65}
          className="h-12 w-12 object-contain sm:h-14 sm:w-14"
          aria-hidden
        />
        <span className="max-w-24 text-sm font-semibold leading-tight tracking-tight sm:max-w-none sm:text-base">Zeichen des Universums</span>
      </div>
    </header>
  );
}
