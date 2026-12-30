import Link from "next/link";
import { SITE_NAME } from "@/lib/brand";
import { LEGAL_PROVIDER } from "@/lib/legal";

const LEGAL_LINKS = [
  { label: "Impressum", href: "/impressum" },
  { label: "Datenschutz", href: "/datenschutz" },
  { label: "AGB", href: "/agb" },
  { label: "Widerruf", href: "/widerruf" },
] as const;

export function LandingNoExitFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-gold/25 bg-night text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-lilac">
              Bereit?
            </p>
            <p className="mt-1 text-sm text-lilac">
              Gib deine Daten ein und berechne deine Big 3 direkt im Funnel.
            </p>
          </div>

          <Link
            href="#daten-eingeben"
            className="inline-flex h-11 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-night transition hover:bg-gold-bright"
          >
            Big 3 jetzt berechnen
          </Link>
        </div>

        <div className="mt-8 grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
          <div className="space-y-1 text-sm text-lilac">
            <p className="font-medium text-lilac">
              {SITE_NAME}
            </p>
            <p>{LEGAL_PROVIDER.name}</p>
            <p>
              {LEGAL_PROVIDER.street} · {LEGAL_PROVIDER.zipCity} ·{" "}
              {LEGAL_PROVIDER.country}
            </p>
            <p>
              <a
                href={`mailto:${LEGAL_PROVIDER.email}`}
                className="underline-offset-2 hover:underline"
              >
                {LEGAL_PROVIDER.email}
              </a>
            </p>
          </div>

          <nav
            aria-label="Rechtliches"
            className="flex flex-wrap items-start gap-x-4 gap-y-2 text-sm text-lilac sm:justify-end"
          >
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="underline-offset-2 hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <p className="mt-6 text-sm text-lilac">
          © {year} {SITE_NAME}. Alle Rechte vorbehalten.
        </p>
      </div>
    </footer>
  );
}
