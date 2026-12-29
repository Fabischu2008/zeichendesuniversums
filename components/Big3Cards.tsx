import { big3Text, type Big3Decans, type Big3Key } from "@/lib/astro/simple-reading";
import { SIGN_PATHS } from "@/lib/astro/sign-paths";
import { isZodiacSign } from "@/lib/astro/signs";

/** Sonne, Mond und Aszendent als dunkle Karten, wie in der Horoskop-E-Mail. */
export function Big3Cards({
  sun,
  moon,
  ascendant,
  decans,
}: {
  sun: string;
  moon: string;
  ascendant: string | null;
  decans?: Big3Decans;
}) {
  const rows: Array<[Big3Key, string, string | null]> = [
    ["sun", "Sonne", sun],
    ["moon", "Mond", moon],
    ["ascendant", "Aszendent", ascendant],
  ];
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {rows.map(([key, name, value]) => {
        const sign = value && isZodiacSign(value) ? value : null;
        const { theme, text } = big3Text(key, sign, decans?.[key]);
        const path = sign ? SIGN_PATHS[sign] : null;
        return (
          <div
            key={key}
            className="flex items-center gap-5 rounded-2xl border border-gold/40 bg-night p-5 text-white lg:flex-col lg:items-start lg:gap-4"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center">
              {path ? (
                <svg viewBox={`0 0 ${path.size} ${path.size}`} className="h-12 w-12 fill-gold" aria-hidden>
                  <path d={path.d} />
                </svg>
              ) : (
                <span className="font-heading text-4xl text-gold" aria-hidden>?</span>
              )}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gold">{theme}</p>
              <p className="mt-1 font-heading text-xl font-bold">
                {value ? `${name} in ${value}` : name}
              </p>
              <p className="mt-1.5 text-base leading-6 text-white/80">{text}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
