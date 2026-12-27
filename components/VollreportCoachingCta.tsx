import Link from "next/link";

export const VOLLREPORT_CTA_BOOK_HREF = "/buch";

export function VollreportCoachingCta({
  context = "astro",
}: {
  context?: "astro" | "relationship";
}) {
  const eyebrow =
    context === "relationship" ? "Nach der Paaranalyse" : "Nach dem Horoskop";
  const body =
    context === "relationship"
      ? "Im Buch für dein Sternzeichen liest du, was dir in der Liebe hilft und was 2027 auf dich zukommt."
      : "Im Buch für dein Sternzeichen liest du, warum du so bist, was dir hilft und was 2027 auf dich zukommt.";

  return (
    <section
      className="rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-8"
      aria-labelledby="vollreport-coaching-cta-heading"
    >
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-36 w-36 rounded-full bg-violet-400/15 blur-3xl" />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          {eyebrow}
        </p>
        <h2
          id="vollreport-coaching-cta-heading"
          className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl"
        >
          Es gibt ein Buch nur für dein Zeichen
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
          {body}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href={VOLLREPORT_CTA_BOOK_HREF}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-night transition hover:bg-gold-bright sm:w-auto"
          >
            Mein Buch finden
          </Link>
        </div>
      </div>
    </section>
  );
}
