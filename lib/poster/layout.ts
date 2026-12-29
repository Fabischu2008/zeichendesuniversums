import type { AstroProfileResult } from "@/lib/astro/profile";
import { SIGN_PATHS } from "@/lib/astro/sign-paths";
import { signFromEclipticLongitude, ZODIAC_SIGNS, type ZodiacSign } from "@/lib/astro/signs";
import { PLANET_PATHS } from "@/lib/poster/planet-paths";

/** Zeichenfläche im Format 3:4 (30 x 40 cm). Vorschau und Druckdatei nutzen dieselben Formen. */
export const POSTER_W = 1200;
export const POSTER_H = 1600;

const GOLD = "#f2c14e";
const NIGHT = "#140b26";
const DEEP = "#0d0719";
const LILAC = "#c9bedf";
const WHITE = "#ffffff";

export type PosterShape =
  | { kind: "line"; x1: number; y1: number; x2: number; y2: number; color: string; width: number; opacity?: number }
  | { kind: "circle"; x: number; y: number; r: number; fill?: string; fillOpacity?: number; stroke?: string; width?: number; opacity?: number }
  | { kind: "rect"; x: number; y: number; w: number; h: number; stroke: string; width: number; opacity?: number }
  | { kind: "path"; d: string; x: number; y: number; scale: number; color: string }
  | { kind: "text"; text: string; x: number; y: number; size: number; bold?: boolean; color: string };

const CX = 600;
const CY = 672;
const OUTER = 424;
const INNER = 338;
const CORE = 146;

/** Winkel zwischen Planeten, die als Linie erscheinen, mit erlaubter Abweichung. */
const ASPECTS: ReadonlyArray<readonly [number, number]> = [[60, 4], [90, 5], [120, 6], [180, 6]];

/** Weicht aus, wenn Planeten eng zusammenstehen: erst nach innen, dann leicht zur Seite. */
function placePlanets(longitudes: number[], at: (lon: number, r: number) => { x: number; y: number }) {
  const placed: Array<{ x: number; y: number }> = [];
  for (const lon of longitudes) {
    let best = at(lon, INNER - 44);
    search: for (const shift of [0, 4, -4, 8, -8, 12, -12, 16, -16]) {
      for (const ring of [0, 1, 2]) {
        const spot = at(lon + shift, INNER - 44 - ring * 54);
        if (placed.every((p) => Math.hypot(p.x - spot.x, p.y - spot.y) >= 54)) {
          best = spot;
          break search;
        }
      }
    }
    placed.push(best);
  }
  return placed;
}

export function buildPosterShapes(params: {
  profile: AstroProfileResult;
  name: string;
  birthLine: string;
}): PosterShape[] {
  const { profile, name, birthLine } = params;
  const asc = profile.chart.ascendantLongitude;
  const at = (lon: number, r: number) => {
    const a = ((180 + lon - asc) * Math.PI) / 180;
    return { x: CX + r * Math.cos(a), y: CY - r * Math.sin(a) };
  };
  const shapes: PosterShape[] = [];
  const ray = (lon: number, from: number, to: number, color: string, width: number, opacity = 1) => {
    const a = at(lon, from);
    const b = at(lon, to);
    shapes.push({ kind: "line", x1: a.x, y1: a.y, x2: b.x, y2: b.y, color, width, opacity });
  };
  const sign = (s: ZodiacSign, x: number, y: number, size: number) => {
    const { size: box, d } = SIGN_PATHS[s];
    shapes.push({ kind: "path", d, x: x - size / 2, y: y - size / 2, scale: size / box, color: GOLD });
  };

  shapes.push(
    { kind: "rect", x: 38, y: 38, w: POSTER_W - 76, h: POSTER_H - 76, stroke: GOLD, width: 2 },
    { kind: "rect", x: 50, y: 50, w: POSTER_W - 100, h: POSTER_H - 100, stroke: GOLD, width: 0.8, opacity: 0.6 },
  );
  if (name) {
    // Lange Namen werden kleiner, damit sie im Rahmen bleiben.
    const size = Math.min(92, Math.round(1640 / Math.max(name.length, 1)));
    shapes.push({ kind: "text", text: name, x: CX, y: 176, size, bold: true, color: WHITE });
  }

  shapes.push(
    { kind: "circle", x: CX, y: CY, r: OUTER + 22, stroke: GOLD, width: 1, opacity: 0.5 },
    { kind: "circle", x: CX, y: CY, r: OUTER, fill: NIGHT, fillOpacity: 0.72, stroke: GOLD, width: 3 },
    { kind: "circle", x: CX, y: CY, r: INNER, fill: DEEP, fillOpacity: 0.6, stroke: GOLD, width: 1.6 },
    { kind: "circle", x: CX, y: CY, r: CORE, stroke: LILAC, width: 1, opacity: 0.5 },
  );
  for (let i = 0; i < 72; i += 1) {
    const p = at(i * 5, OUTER + 22);
    shapes.push({ kind: "circle", x: p.x, y: p.y, r: i % 6 === 0 ? 3 : 1.4, fill: GOLD });
  }
  ZODIAC_SIGNS.forEach((s, i) => {
    ray(i * 30, INNER, OUTER, GOLD, 1.6);
    ray(i * 30, CORE, INNER, LILAC, 0.8, 0.35);
    const p = at(i * 30 + 15, (OUTER + INNER) / 2);
    sign(s, p.x, p.y, 48);
  });

  const planets = [...profile.planets].sort((a, b) => a.longitude - b.longitude);
  planets.forEach((a, i) => {
    for (const b of planets.slice(i + 1)) {
      const raw = Math.abs(a.longitude - b.longitude);
      const gap = Math.min(raw, 360 - raw);
      if (ASPECTS.some(([angle, orb]) => Math.abs(gap - angle) <= orb)) {
        const p = at(a.longitude, CORE);
        const q = at(b.longitude, CORE);
        shapes.push({ kind: "line", x1: p.x, y1: p.y, x2: q.x, y2: q.y, color: GOLD, width: 1.3, opacity: 0.75 });
      }
    }
  });
  const spots = placePlanets(planets.map((p) => p.longitude), at);
  planets.forEach((p, i) => {
    const spot = spots[i]!;
    ray(p.longitude, INNER - 14, INNER, GOLD, 3);
    shapes.push(
      { kind: "circle", x: spot.x, y: spot.y, r: 24.5, fill: GOLD },
      { kind: "path", d: PLANET_PATHS[p.key], x: spot.x, y: spot.y, scale: 0.29, color: NIGHT },
    );
  });

  const signOf = (key: "sun" | "moon") => profile.planets.find((p) => p.key === key)!.sign;
  const big3: Array<[string, ZodiacSign]> = [
    ["Sonne", signOf("sun")],
    ["Mond", signOf("moon")],
    ["Aszendent", signFromEclipticLongitude(asc)],
  ];
  big3.forEach(([label, s], i) => {
    const x = CX + (i - 1) * 320;
    sign(s, x, 1218, 62);
    shapes.push(
      { kind: "text", text: label, x, y: 1292, size: 25, color: LILAC },
      { kind: "text", text: s, x, y: 1333, size: 36, bold: true, color: WHITE },
    );
  });
  shapes.push(
    { kind: "text", text: "So stand der Himmel, als du geboren wurdest.", x: CX, y: 1424, size: 33, color: GOLD },
    { kind: "text", text: birthLine, x: CX, y: 1472, size: 25, color: LILAC },
    { kind: "text", text: "Zeichen des Universums", x: CX, y: 1526, size: 20, color: GOLD },
  );
  return shapes;
}

const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export function posterBirthLine(date: string, time: string, city: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return [`${d}. ${MONTHS[(m ?? 1) - 1]} ${y}`, `${time} Uhr`, city.split(",")[0]!.trim()].filter(Boolean).join(" · ");
}
