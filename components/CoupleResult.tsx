import type { ReactNode } from "react";
import { StarBackdrop } from "@/components/BirthDataForm";
import { buildCoupleRows, rankDimensions } from "@/lib/astro/couple-reading";
import type { AstroProfileResult } from "@/lib/astro/profile";
import { SIGN_PATHS } from "@/lib/astro/sign-paths";
import type { ZodiacSign } from "@/lib/astro/signs";
import type { DeepCompatibilityReport, SynastryReport } from "@/lib/astro/synastry";

export type CoupleReport = {
  synastry: SynastryReport;
  deepComparison: DeepCompatibilityReport;
  /** `unknown`: was ohne Uhrzeit oder Ort nicht sicher ist. */
  a: { profile: AstroProfileResult; unknown?: string[] };
  b: { profile: AstroProfileResult; unknown?: string[] };
};

const COUNT: Record<number, string> = { 1: "Eine", 2: "Zwei", 3: "Drei", 4: "Vier", 5: "Fünf" };

/** Vergleichszeilen, deren Zeichen am Geburtstag wechseln kann. */
const CHANGEABLE = [
  ["sun", "Sonne"],
  ["moon", "Mond"],
  ["venus", "Venus"],
  ["mars", "Mars"],
] as const;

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

/** Stärken oder Lernfelder als Liste auf dem Sternenhimmel. */
function PointPanel({
  title,
  intro,
  points,
  icon,
  tone,
}: {
  title: string;
  intro: string;
  points: { key: string; label: string; text: string }[];
  icon: ReactNode;
  tone: "gold" | "lilac";
}) {
  const ring = tone === "gold" ? "border-gold/60 bg-gold/15 text-gold" : "border-lilac/60 bg-lilac/15 text-lilac";
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-10">
      <StarBackdrop />
      <h2 className="text-balance text-3xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-base leading-7 text-white/85">{intro}</p>
      <ul className="mt-4 divide-y divide-white/15">
        {points.map((point) => (
          <li key={point.key} className="flex gap-4 py-5 last:pb-0">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${ring}`}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden>
                {icon}
              </svg>
            </span>
            <div className="min-w-0">
              <h3 className="text-xl font-bold">{point.label}</h3>
              <p className="mt-1 text-base leading-7 text-white/85">{point.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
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
  const missing = [...new Set([...(report.a.unknown ?? []), ...(report.b.unknown ?? [])])];
  const rows = buildCoupleRows(report.a.profile, report.b.profile, missing);
  const changed = CHANGEABLE.filter(([key]) => missing.includes(key)).map(([, name]) => name);
  const ranked = rankDimensions(report.deepComparison.dimensions);
  const total = Math.round(ranked.reduce((sum, d) => sum + d.score, 0) / Math.max(1, ranked.length));
  const strong = ranked.slice(0, 3);
  const grow = ranked.slice(-2).reverse();

  return (
    <div className="space-y-12">
      <section>
        <h2 className="text-balance text-3xl font-semibold tracking-tight">Das seid ihr</h2>
        <p className="mt-2 text-base leading-7 text-black/75">
          {COUNT[rows.length] ?? "Einige"} Seiten von euch, nebeneinander gelegt.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {rows.map((row) => (
            <article
              key={row.key}
              className={`rounded-3xl border border-gold/40 bg-night p-6 text-white ${rows.length % 2 ? "md:last:col-span-2" : ""}`}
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
        {missing.length ? (
          <p className="mt-5 text-base leading-7 text-black/75">
            Der Aszendent fehlt, weil er Uhrzeit und Ort von euch beiden braucht.
            {changed.length
              ? ` ${changed.join(" und ")}: An einem eurer Geburtstage wechselte das Zeichen. Ohne genaue Angaben lassen wir das weg, statt zu raten.`
              : ""}{" "}
            Wenn ihr die Angaben findet, könnt ihr sie jederzeit ergänzen.
          </p>
        ) : null}
      </section>

      <section className="relative isolate overflow-hidden rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-10">
        <StarBackdrop />
        <h2 className="text-balance text-3xl font-semibold tracking-tight">So passt ihr zusammen</h2>
        <p className="mt-6 text-center font-heading text-7xl font-bold leading-none text-gold sm:text-8xl">{total} %</p>
        <p className="mx-auto mt-4 max-w-md text-balance text-center text-base leading-7 text-white/85">
          Der Durchschnitt aus euren acht Bereichen. Je höher die Zahl, desto leichter habt ihr es miteinander.
        </p>
        <ul className="mt-7 space-y-5">
          {ranked.map((d) => (
            <li key={d.key}>
              <p className="flex items-baseline justify-between gap-4 text-base font-medium">
                <span>{d.label}</span>
                <span className="font-bold tabular-nums text-gold">{d.score} %</span>
              </p>
              <div className="mt-2 h-3 rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gold" style={{ width: `${d.score}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <PointPanel
        title="Das macht euch stark"
        intro="Darauf könnt ihr euch verlassen, auch an schweren Tagen."
        points={strong.map((d) => ({ key: d.key, label: d.label, text: d.strong }))}
        icon={<path d="M12 2.5 14.3 9.7 21.5 12l-7.2 2.3L12 21.5l-2.3-7.2L2.5 12l7.2-2.3Z" fill="currentColor" />}
        tone="gold"
      />

      <PointPanel
        title="Hier dürft ihr wachsen"
        intro="Keine Schwächen, sondern Einladungen."
        points={grow.map((d) => ({ key: d.key, label: d.label, text: d.grow }))}
        icon={
          <path
            d="M12 21v-9m0 0c0-4-2.5-6.5-7.5-6.5C4.5 10 7 12 12 12Zm0 2.5c0-3.5 2.5-5.5 7.5-5.5 0 4-2.5 5.5-7.5 5.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        }
        tone="lilac"
      />

      <p className="text-balance text-center text-base leading-7 text-black/75">
        Astrologie ist ein Spiegel, kein Urteil. Ob ihr zusammenpasst, entscheidet ihr.
      </p>
    </div>
  );
}
