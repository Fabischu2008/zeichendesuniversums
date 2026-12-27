import type { AstroChartData } from "@/lib/astro/profile";
import { publicZodiacSvgPath, signFromEclipticLongitude } from "@/lib/astro/signs";

const SIZE = 560;
const CENTER = SIZE / 2;
const R_OUTER = 235;
const R_SIGNS_INNER = 194;
/** Zwei Ringe, damit enge Gruppen nah an ihrer echten Position bleiben. */
const R_POINTS = [175, 145] as const;
const R_HOUSES_OUTER = 124;
const R_HOUSES_INNER = 92;
/** Mindestabstand benachbarter Symbole in Grad, auf demselben Ring das Doppelte. */
const MIN_GAP = 4.7;

/** Variantenselektor U+FE0E: Textzeichen statt buntem Emoji. */
const POINT_GLYPHS: Record<string, string> = {
  sun: "☉",
  moon: "☽",
  mercury: "☿",
  venus: "♀",
  mars: "♂",
  jupiter: "♃",
  saturn: "♄",
  uranus: "♅",
  neptune: "♆",
  pluto: "♇",
  north_node: "☊",
  south_node: "☋",
  chiron: "⚷",
  lilith: "⚸",
  part_of_fortune: "⊗",
};

/**
 * Übliche Radix-Ausrichtung: Aszendent links (9 Uhr), der Tierkreis läuft
 * gegen den Uhrzeigersinn, das MC liegt oben, der Deszendent rechts.
 */
function positionOnWheel(longitude: number, asc: number, radius: number) {
  const a = ((180 + longitude - asc) * Math.PI) / 180;
  return { x: CENTER + radius * Math.cos(a), y: CENTER - radius * Math.sin(a) };
}

/** Schiebt eng stehende Symbole auseinander, die Reihenfolge bleibt erhalten. */
function layoutPoints(longitudes: number[]): Array<{ lon: number; radius: number }> {
  const n = longitudes.length;
  const order = longitudes.map((lon, i) => ({ i, lon })).sort((a, b) => a.lon - b.lon);
  const shown = order.map((o) => o.lon);
  for (let round = 0; round < 200; round += 1) {
    let moved = false;
    for (let k = 0; k < n; k += 1) {
      const next = (k + 1) % n;
      const gap = shown[next]! + (next === 0 ? 360 : 0) - shown[k]!;
      if (n > 1 && gap < MIN_GAP - 0.01) {
        const push = (MIN_GAP - gap) / 2;
        shown[k]! -= push;
        shown[next]! += push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  const out = new Array<{ lon: number; radius: number }>(n);
  let lane = 0;
  order.forEach((o, k) => {
    const crowded = k > 0 && shown[k]! - shown[k - 1]! < MIN_GAP * 2;
    lane = crowded ? 1 - lane : 0;
    out[o.i] = { lon: shown[k]!, radius: R_POINTS[lane]! };
  });
  return out;
}

export function AstroRadixChart({ chart }: { chart: AstroChartData }) {
  const asc = chart.angles.asc;
  const shown = layoutPoints(chart.points.map((p) => p.longitude));
  const at = (lon: number, radius: number) => positionOnWheel(lon, asc, radius);

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="h-auto w-full max-w-[560px]"
      role="img"
      aria-label="Geburtshoroskop als Rad, Aszendent links"
    >
      {[R_OUTER, R_SIGNS_INNER, R_HOUSES_OUTER, R_HOUSES_INNER].map((r) => (
        <circle
          key={r}
          cx={CENTER}
          cy={CENTER}
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-black/25 dark:text-white/30"
        />
      ))}

      {chart.houseCusps.map((cusp, idx) => {
        const p0 = at(cusp, R_OUTER);
        const p1 = at(cusp, R_HOUSES_INNER);
        const house = at(cusp + 15, (R_HOUSES_OUTER + R_HOUSES_INNER) / 2);
        const icon = at(cusp + 15, (R_OUTER + R_SIGNS_INNER) / 2);
        return (
          <g key={`house-${idx + 1}`}>
            <line
              x1={p0.x}
              y1={p0.y}
              x2={p1.x}
              y2={p1.y}
              stroke="currentColor"
              className="text-black/20 dark:text-white/25"
              strokeWidth="1"
            />
            <image
              href={publicZodiacSvgPath(signFromEclipticLongitude(cusp + 15))}
              x={icon.x - 13}
              y={icon.y - 13}
              width={26}
              height={26}
            />
            <text
              x={house.x}
              y={house.y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-black/60 text-[13px] dark:fill-white/65"
            >
              {idx + 1}
            </text>
          </g>
        );
      })}

      {(
        [
          ["AC", chart.angles.asc],
          ["DC", chart.angles.dsc],
          ["MC", chart.angles.mc],
          ["IC", chart.angles.ic],
        ] as const
      ).map(([label, lon]) => {
        const p0 = at(lon, R_OUTER + 4);
        const p1 = at(lon, R_HOUSES_INNER);
        const text = at(lon, R_OUTER + 20);
        return (
          <g key={`angle-${label}`}>
            <line
              x1={p0.x}
              y1={p0.y}
              x2={p1.x}
              y2={p1.y}
              stroke="currentColor"
              className="text-black/65 dark:text-white/60"
              strokeWidth="1.8"
            />
            <text
              x={text.x}
              y={text.y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-black text-[13px] font-semibold dark:fill-white"
            >
              {label}
            </text>
          </g>
        );
      })}

      {chart.points.map((pt, i) => {
        const p = at(shown[i]!.lon, shown[i]!.radius);
        const tick = at(pt.longitude, R_SIGNS_INNER);
        const tickEnd = at(pt.longitude, R_SIGNS_INNER - 6);
        const near = at(shown[i]!.lon, shown[i]!.radius + 11);
        return (
          <g
            key={`pt-${pt.key}`}
            className={
              pt.isSpecial
                ? "text-violet-400 dark:text-violet-400"
                : "text-violet-700 dark:text-violet-300"
            }
          >
            <title>{`${pt.name}: ${pt.sign}, Haus ${pt.house}`}</title>
            <polyline
              points={`${tick.x},${tick.y} ${tickEnd.x},${tickEnd.y} ${near.x},${near.y}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx={p.x} cy={p.y} r={11} fill="currentColor" />
            <text
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-white text-[15px] dark:fill-black"
            >
              {`${POINT_GLYPHS[pt.key] ?? "•"}\uFE0E`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
