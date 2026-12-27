import Link from "next/link";
import { btnPrimary, btnSecondary } from "@/lib/ui";

/**
 * Einheitlicher Abschluss unter jedem Tool: ein Weg zurück in den Funnel,
 * egal ob jemand gerechnet hat oder nicht.
 */
export function ToolFooterCta({
  title = "Nächster Schritt",
  description = "Egal ob du gerechnet hast oder nur geschaut – hier geht es weiter.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-8">
      <p className="text-sm font-semibold text-white/85">
        {title}
      </p>
      <p className="mx-auto mt-2 max-w-xl text-sm text-white/85">
        {description}
      </p>
      <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
        <Link href="/freebie-auswahl" className={`${btnSecondary} h-11 px-4`}>
          Kostenloser Guide
        </Link>
        <Link href="/buch" className={`${btnSecondary} h-11 px-4`}>
          Das Buch für 2027
        </Link>
        <Link href="/tools" className={`${btnPrimary} h-11 px-4`}>
          Weitere Tools
        </Link>
      </div>
    </section>
  );
}
