import type { AstroProfileResult, PlanetKey } from "@/lib/astro/profile";
import { createHouseTexts, placementText } from "@/lib/astro/sign-texts";
import { signFromEclipticLongitude, type ZodiacSign } from "@/lib/astro/signs";

const THEME: Record<PlanetKey | "ascendant", string> = {
  sun: "Wer du im Kern bist",
  moon: "Was du fühlst",
  ascendant: "Wie du auf andere wirkst",
  mercury: "Wie du denkst",
  venus: "Wie du liebst",
  mars: "Wofür du kämpfst",
  jupiter: "Wo du Glück findest",
  saturn: "Was du lernst",
  uranus: "Was dich aufrüttelt",
  neptune: "Wovon du träumst",
  pluto: "Was dich verwandelt",
};

export type ReadingRow = {
  key: PlanetKey | "ascendant";
  name: string;
  sign: ZodiacSign;
  house: number;
  theme: string;
  text: string;
};

export function ascendantSign(profile: AstroProfileResult): ZodiacSign {
  return signFromEclipticLongitude(profile.chart.ascendantLongitude);
}

/** Leicht verständliche Texte für E-Mail, Download und Ergebnisseite. */
export function buildReading(profile: AstroProfileResult): ReadingRow[] {
  const houseText = createHouseTexts();
  const rows = profile.planets.map((p): ReadingRow => ({
    key: p.key,
    name: p.name,
    sign: p.sign,
    house: p.house,
    theme: THEME[p.key],
    text: `${placementText(p.key, p.sign, p.longitude)} ${houseText(p.house, p.longitude)}`.trim(),
  }));
  const asc = ascendantSign(profile);
  rows.splice(2, 0, {
    key: "ascendant",
    name: "Aszendent",
    sign: asc,
    house: 1,
    theme: THEME.ascendant,
    text: placementText("ascendant", asc, profile.chart.ascendantLongitude),
  });
  return rows;
}

export type Big3Key = "sun" | "moon" | "ascendant";
/** Drittel des Zeichens (0, 1, 2) für Sonne, Mond und Aszendent. */
export type Big3Decans = Partial<Record<Big3Key, number>>;

/** Kurztext für die Ergebnis-Karten; ohne eindeutiges Zeichen mit Hinweis auf die Uhrzeit. */
export function big3Text(key: Big3Key, sign: ZodiacSign | null, decan = 0): { theme: string; text: string } {
  return {
    theme: THEME[key],
    text: sign ? placementText(key, sign, decan * 10) : "Das verrät erst deine genaue Geburtszeit.",
  };
}
