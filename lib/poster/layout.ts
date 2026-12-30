import type { AstroProfileResult } from "@/lib/astro/profile";
import { SIGN_PATHS } from "@/lib/astro/sign-paths";
import { signFromEclipticLongitude, ZODIAC_SIGNS, type ZodiacSign } from "@/lib/astro/signs";
import { textWidth, wrapBalanced } from "@/lib/poster/advances";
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
  | { kind: "photo"; x: number; y: number; r: number }
  | { kind: "text"; text: string; x: number; y: number; size: number; bold?: boolean; color: string };

const CX = 600;
const BRAND = "Zeichen des Universums";

/** Mit Text rückt der Himmel nach oben und wird etwas kleiner. */
const PLAIN = { cy: 672, outer: 424, inner: 338, core: 146, dot: 24.5, inset: 44, step: 54, icon: 48, signs: [1218, 1292, 1333] };
const WITH_TEXT = { cy: 590, outer: 356, inner: 284, core: 122, dot: 21, inset: 36, step: 46, icon: 40, signs: [1020, 1086, 1124] };

/** Winkel zwischen Planeten, die als Linie erscheinen, mit erlaubter Abweichung. */
const ASPECTS: ReadonlyArray<readonly [number, number]> = [[60, 4], [90, 5], [120, 6], [180, 6]];

/** Weicht aus, wenn Planeten eng zusammenstehen: erst zum nächsten Ring, dann leicht zur Seite. */
function placePlanets(
  longitudes: number[],
  at: (lon: number, r: number) => { x: number; y: number },
  { radius, step, gap, rings }: { radius: number; step: number; gap: number; rings: number },
) {
  const placed: Array<{ x: number; y: number }> = [];
  for (const lon of longitudes) {
    let best = at(lon, radius);
    search: for (const shift of [0, 4, -4, 8, -8, 12, -12, 16, -16]) {
      for (let ring = 0; ring < rings; ring += 1) {
        const spot = at(lon + shift, radius + ring * step);
        if (placed.every((p) => Math.hypot(p.x - spot.x, p.y - spot.y) >= gap)) {
          best = spot;
          break search;
        }
      }
    }
    placed.push(best);
  }
  return placed;
}

/** Name oben; lange Namen werden kleiner, damit sie im Rahmen bleiben. */
function titleShape(title: string, y: number, max: number): PosterShape {
  const size = Math.min(max, Math.floor((max * 980) / Math.max(textWidth(title, max, true), 1)));
  return { kind: "text", text: title, x: CX, y, size, bold: true, color: WHITE };
}

export function buildPosterShapes(params: {
  profile: AstroProfileResult;
  name: string;
  birthLine: string;
  /** Absätze unter dem Himmel; leer für das Poster ohne Text. */
  text?: string[];
  signature?: string;
}): PosterShape[] {
  const { profile, name, birthLine, text = [], signature = BRAND } = params;
  const hasText = text.length > 0;
  const g = hasText ? WITH_TEXT : PLAIN;
  const { cy: CY, outer: OUTER, inner: INNER, core: CORE } = g;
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
    shapes.push(titleShape(name, hasText ? 164 : 176, hasText ? 86 : 92));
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
    sign(s, p.x, p.y, g.icon);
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
  const spots = placePlanets(planets.map((p) => p.longitude), at, {
    radius: INNER - g.inset,
    step: -g.step,
    gap: g.dot * 2.2,
    rings: 3,
  });
  planets.forEach((p, i) => {
    const spot = spots[i]!;
    ray(p.longitude, INNER - g.inset / 3, INNER, GOLD, 3);
    shapes.push(
      { kind: "circle", x: spot.x, y: spot.y, r: g.dot, fill: GOLD },
      { kind: "path", d: PLANET_PATHS[p.key], x: spot.x, y: spot.y, scale: g.dot * 0.0118, color: NIGHT },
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
    sign(s, x, g.signs[0]!, hasText ? 52 : 62);
    shapes.push(
      { kind: "text", text: label, x, y: g.signs[1]!, size: hasText ? 23 : 25, color: LILAC },
      { kind: "text", text: s, x, y: g.signs[2]!, size: hasText ? 32 : 36, bold: true, color: WHITE },
    );
  });
  if (hasText) {
    shapes.push(...ornament(1170), ...textBlock(text, 1300, 220, WHITE));
    shapes.push(
      { kind: "text", text: birthLine, x: CX, y: 1466, size: 25, color: LILAC },
      signatureShape(signature, 1524, 20),
    );
  } else {
    shapes.push(
      { kind: "text", text: "So stand der Himmel, als du geboren wurdest.", x: CX, y: 1424, size: 33, color: GOLD },
      { kind: "text", text: birthLine, x: CX, y: 1472, size: 25, color: LILAC },
      signatureShape(signature, 1526, 20),
    );
  }
  return shapes;
}

/** Paarposter: Foto oder Verbindungslinien in der Mitte, ein Himmel innen in Gold, einer außen in Flieder. */
export function buildCoupleShapes(params: {
  a: { profile: AstroProfileResult; name: string };
  b: { profile: AstroProfileResult; name: string };
  withPhoto: boolean;
  text: string[];
  /** z. B. „Zusammen seit dem 14. Februar 2001“, sonst leer. */
  sinceLine: string;
  signature?: string;
}): PosterShape[] {
  const { a, b, withPhoto, text, sinceLine, signature = BRAND } = params;
  const cy = 652;
  const outer = 380;
  const inner = 318;
  const core = 208;
  const dot = 17.5;
  const asc = a.profile.chart.ascendantLongitude;
  const at = (lon: number, r: number) => {
    const angle = ((180 + lon - asc) * Math.PI) / 180;
    return { x: CX + r * Math.cos(angle), y: cy - r * Math.sin(angle) };
  };
  const shapes: PosterShape[] = [
    { kind: "rect", x: 38, y: 38, w: POSTER_W - 76, h: POSTER_H - 76, stroke: GOLD, width: 2 },
    { kind: "rect", x: 50, y: 50, w: POSTER_W - 100, h: POSTER_H - 100, stroke: GOLD, width: 0.8, opacity: 0.6 },
    titleShape([a.name, b.name].filter(Boolean).join(" & ") || "Euer Himmel", 152, 74),
    { kind: "circle", x: CX, y: cy, r: outer, fill: NIGHT, fillOpacity: 0.72, stroke: GOLD, width: 3 },
    { kind: "circle", x: CX, y: cy, r: inner, fill: DEEP, fillOpacity: 0.6, stroke: GOLD, width: 1.6 },
  ];
  const sign = (s: ZodiacSign, x: number, y: number, size: number, color = GOLD) => {
    const { size: box, d } = SIGN_PATHS[s];
    shapes.push({ kind: "path", d, x: x - size / 2, y: y - size / 2, scale: size / box, color });
  };
  ZODIAC_SIGNS.forEach((s, i) => {
    const p = at(i * 30, inner);
    const q = at(i * 30, outer);
    shapes.push({ kind: "line", x1: p.x, y1: p.y, x2: q.x, y2: q.y, color: GOLD, width: 1.6 });
    const c = at(i * 30 + 15, (inner + outer) / 2);
    sign(s, c.x, c.y, 35);
  });

  if (withPhoto) {
    shapes.push({ kind: "photo", x: CX, y: cy, r: core });
  } else {
    for (const p of a.profile.planets) {
      for (const q of b.profile.planets) {
        const raw = Math.abs(p.longitude - q.longitude);
        const gap = Math.min(raw, 360 - raw);
        if (!ASPECTS.some(([angle, orb]) => Math.abs(gap - angle) <= orb - 1)) continue;
        const from = at(p.longitude, core);
        const to = at(q.longitude, core);
        shapes.push({ kind: "line", x1: from.x, y1: from.y, x2: to.x, y2: to.y, color: GOLD, width: 1.2, opacity: 0.6 });
      }
    }
  }
  shapes.push({ kind: "circle", x: CX, y: cy, r: core, stroke: GOLD, width: withPhoto ? 4 : 1.6 });

  const planets = (profile: AstroProfileResult, radius: number, step: number, color: string) => {
    const sorted = [...profile.planets].sort((x, y) => x.longitude - y.longitude);
    const spots = placePlanets(sorted.map((p) => p.longitude), at, { radius, step, gap: dot * 2.15, rings: 2 });
    sorted.forEach((p, i) => {
      const { x, y } = spots[i]!;
      shapes.push(
        { kind: "circle", x, y, r: dot, fill: color },
        { kind: "path", d: PLANET_PATHS[p.key], x, y, scale: dot * 0.0118, color: NIGHT },
      );
    });
  };
  planets(a.profile, inner - 30, -37, GOLD);
  planets(b.profile, outer + 32, 37, LILAC);

  const person = (x: number, name: string, profile: AstroProfileResult, color: string) => {
    const size = Math.min(32, Math.floor((32 * 330) / Math.max(textWidth(name, 32, true), 1)));
    const width = textWidth(name, size, true);
    shapes.push(
      { kind: "circle", x: x - width / 2 - 20, y: 1163, r: 7, fill: color },
      { kind: "text", text: name, x, y: 1173, size, bold: true, color: WHITE },
    );
    const signs: Array<[string, ZodiacSign]> = [
      ["Sonne", profile.planets.find((p) => p.key === "sun")!.sign],
      ["Mond", profile.planets.find((p) => p.key === "moon")!.sign],
      ["Aszendent", signFromEclipticLongitude(profile.chart.ascendantLongitude)],
    ];
    signs.forEach(([label, s], i) => {
      const sx = x + (i - 1) * 146;
      sign(s, sx, 1220, 34, color);
      shapes.push(
        { kind: "text", text: label, x: sx, y: 1268, size: 20, color: LILAC },
        { kind: "text", text: s, x: sx, y: 1295, size: 23, bold: true, color: WHITE },
      );
    });
  };
  person(325, a.name, a.profile, GOLD);
  person(875, b.name, b.profile, LILAC);

  const lines = text.length > 0 ? text : ["So stand der Himmel für euch beide."];
  shapes.push(...textBlock(lines, sinceLine ? 1392 : 1410, 124, GOLD));
  if (sinceLine) shapes.push({ kind: "text", text: sinceLine, x: CX, y: 1484, size: 24, color: LILAC });
  shapes.push(signatureShape(signature, 1528, 19));
  return shapes;
}

/** Letzte Zeile: nur der Name bleibt klein, ein ganzer Satz wird gut lesbar. */
function signatureShape(text: string, y: number, size: number): PosterShape {
  return { kind: "text", text, x: CX, y, size: text === BRAND ? size : 27, color: GOLD };
}

/** Feine Linie mit Stern als Trenner. */
function ornament(y: number): PosterShape[] {
  return [
    { kind: "line", x1: CX - 130, y1: y, x2: CX - 22, y2: y, color: GOLD, width: 1, opacity: 0.6 },
    { kind: "line", x1: CX + 22, y1: y, x2: CX + 130, y2: y, color: GOLD, width: 1, opacity: 0.6 },
    { kind: "path", d: "M0 -12l3.5 8.5 8.5 3.5 -8.5 3.5 -3.5 8.5 -3.5 -8.5 -8.5 -3.5 8.5 -3.5z", x: CX, y, scale: 1, color: GOLD },
  ];
}

/** Zentrierter Text; wird kleiner, bis er in die Höhe passt. */
function textBlock(paragraphs: string[], centerY: number, maxHeight: number, color: string): PosterShape[] {
  for (let size = 33; ; size -= 1) {
    const lines = paragraphs.flatMap((p) => wrapBalanced(p, size, 940));
    const leading = size * 1.42;
    if (lines.length * leading > maxHeight && size > 16) continue;
    const top = centerY - ((lines.length - 1) * leading) / 2 + size * 0.33;
    return lines.map((text, i) => ({ kind: "text", text, x: CX, y: top + i * leading, size, color }));
  }
}

const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export function posterSinceLine(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const [y, m, d] = date.split("-").map(Number);
  return `Zusammen seit dem ${d}. ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

export function posterBirthLine(date: string, time: string, city: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return [`${d}. ${MONTHS[(m ?? 1) - 1]} ${y}`, `${time} Uhr`, city.split(",")[0]!.trim()].filter(Boolean).join(" · ");
}
