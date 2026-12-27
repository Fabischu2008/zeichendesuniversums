import Link from "next/link";
import { btnOnNight, btnPrimary } from "@/lib/ui";

/**
 * Einheitlicher Abschluss unter jedem Tool: ein Weg zurück in den Funnel,
 * egal ob jemand gerechnet hat oder nicht.
 */
export function ToolFooterCta({
  title = "Und was bringt dir 2027?",
  description = "Lies kostenlos dein Wort für das neue Jahr.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-8">
      <p className="font-heading text-xl font-semibold">
        {title}
      </p>
      <p className="mt-2 max-w-xl text-base text-white/85">
        {description}
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/2027" className={btnPrimary}>
          Mein Sternzeichen wählen
        </Link>
        <Link href="/tools" className={btnOnNight}>
          Anderer Rechner
        </Link>
      </div>
    </section>
  );
}
