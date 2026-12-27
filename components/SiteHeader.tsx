import Image from "next/image";
import Link from "next/link";
import MobileNav from "@/components/SiteHeaderMobileNav";
import { BOOK_LANDING_PATH } from "@/lib/site";
import { btnPrimary } from "@/lib/ui";
import { YEAR_2027_PATH } from "@/lib/year-2027";

const nav = [
  { href: YEAR_2027_PATH, label: "Dein 2027 (kostenlos)" },
  { href: BOOK_LANDING_PATH, label: "Dein Buch" },
  { href: "/tools", label: "Rechner" },
  { href: "/blog", label: "Blog" },
];

const mobileNav = [
  { href: "/", label: "Startseite" },
  ...nav,
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-gold/25 bg-night text-white">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:gap-6 sm:px-6 sm:py-4 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-3">
          <Image
            src="/images/logo-eye-inline.png"
            alt=""
            width={64}
            height={64}
            sizes="64px"
            quality={65}
            className="h-16 w-16 object-contain"
            aria-hidden
          />
          <span className="font-semibold tracking-tight">Zeichen des Universums</span>
        </Link>

        <nav
          aria-label="Hauptnavigation"
          className="hidden items-center gap-5 text-sm md:flex"
        >
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-lilac hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Wrapper statt `hidden` am Button: btnPrimary bringt `inline-flex`
              mit, beide Display-Utilities würden sich sonst überschreiben. */}
          <div className="hidden md:block">
            <Link href={BOOK_LANDING_PATH} className={btnPrimary}>
              Mein Buch finden
            </Link>
          </div>
          <MobileNav nav={mobileNav} />
        </div>
      </div>
    </header>
  );
}

