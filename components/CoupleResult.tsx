import { StarBackdrop } from "@/components/BirthDataForm";
import { buildCoupleRows, rankDimensions } from "@/lib/astro/couple-reading";
import type { AstroProfileResult } from "@/lib/astro/profile";
import { SIGN_PATHS } from "@/lib/astro/sign-paths";
import type { ZodiacSign } from "@/lib/astro/signs";
import type { DeepCompatibilityReport, SynastryReport } from "@/lib/astro/synastry";

export type CoupleReport = {
  synastry: SynastryReport;
  deepComparison: DeepCompatibilityReport;
  a: { profile: AstroProfileResult };
  b: { profile: AstroProfileResult };
};

function Sign({ who, sign }: { who: string; sign: ZodiacSign }) {
  const path = SIGN_PATHS[sign];
  return (
    <div className="min-w-0 text-center">
      <p className="break-words text-sm text-lilac">{who}</p>
      <svg viewBox={`0 0 ${path.size} ${path.size}`} className="mx-auto mt-2 h-11 w-11 fill-gold" aria-hidden>
        <path d={path.d} />
      </svg>
      <p className="mt-2 font-heading text-lg font-bold">{sign}</p>
    </div>
  );
}

/** Ergebnis der Paaranalyse: erst der Vergleich, dann Stärken und Lernfelder. */
export function CoupleResult({
  report,
  nameA,
  nameB,
}: {
  report: CoupleReport;
  nameA: string;
  nameB: string;
}) {
  const rows = buildCoupleRows(report.a.profile, report.b.profile);
  const ranked = rankDimensions(report.deepComparison.dimensions);
  const strong = ranked.slice(0, 3);
  const grow = ranked.slice(-2).reverse();

  return (
    <div className="space-y-12">
      <section>
        <h2 className="text-balance text-3xl font-semibold tracking-tight">Das seid ihr</h2>
        <p className="mt-2 text-base leading-7 text-black/75">
          Fünf Seiten von euch, nebeneinander gelegt.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {rows.map((row) => (
            <article
              key={row.key}
              className="rounded-3xl border border-gold/40 bg-night p-6 text-white md:last:col-span-2"
            >
              <p className="text-sm font-medium text-gold">{row.name}</p>
              <h3 className="mt-1 text-xl font-bold">{row.theme}</h3>
              <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                <Sign who={nameA} sign={row.signA} />
                <span aria-hidden className="mb-10 text-2xl text-gold/70">✦</span>
                <Sign who={nameB} sign={row.signB} />
              </div>
              <p className="mt-5 text-base leading-7 text-white/85">{row.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="relative isolate overflow-hidden rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-10">
        <StarBackdrop />
        <h2 className="text-balance text-3xl font-semibold tracking-tight">So klingt ihr zusammen</h2>
        <p className="mt-2 text-base leading-7 text-white/85">
          Je länger der goldene Balken, desto leichter fällt euch dieser Bereich.
        </p>
        <ul className="mt-7 space-y-5">
          {ranked.map((d) => (
            <li key={d.key}>
              <p className="text-base font-medium">{d.label}</p>
              <div className="mt-2 h-3 rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gold" style={{ width: `${d.score}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-balance text-3xl font-semibold tracking-tight">Das macht euch stark</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {strong.map((d) => (
            <article key={d.key} className="rounded-3xl border border-gold-ink/25 bg-white p-6">
              <h3 className="text-xl font-bold">{d.label}</h3>
              <p className="mt-2 text-base leading-7 text-black/80">{d.strong}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-balance text-3xl font-semibold tracking-tight">Hier dürft ihr wachsen</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {grow.map((d) => (
            <article key={d.key} className="rounded-3xl border border-gold-ink/25 bg-gold/10 p-6">
              <h3 className="text-xl font-bold">{d.label}</h3>
              <p className="mt-2 text-base leading-7 text-black/80">{d.grow}</p>
            </article>
          ))}
        </div>
        <p className="mt-6 text-base leading-7 text-black/70">
          Astrologie ist ein Spiegel, kein Urteil. Ob ihr zusammenpasst, entscheidet ihr.
        </p>
      </section>
    </div>
  );
}
