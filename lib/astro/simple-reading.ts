import type { AstroProfileResult, PlanetKey } from "@/lib/astro/profile";
import { signFromEclipticLongitude, type ZodiacSign } from "@/lib/astro/signs";

/** Kurze, leicht verständliche Sätze für E-Mail und Download. */
const SIGN_TONE: Record<ZodiacSign, string> = {
  Widder: "mutig, direkt und entschlossen",
  Stier: "ruhig, sinnlich und beständig",
  Zwillinge: "neugierig, schnell und vielseitig",
  Krebs: "gefühlvoll, fürsorglich und beschützend",
  Löwe: "herzlich, stolz und großzügig",
  Jungfrau: "aufmerksam, genau und hilfsbereit",
  Waage: "ausgleichend, charmant und fair",
  Skorpion: "tief, leidenschaftlich und kompromisslos",
  Schütze: "frei, ehrlich und begeistert",
  Steinbock: "verlässlich, ausdauernd und zielstrebig",
  Wassermann: "eigenwillig, offen und unabhängig",
  Fische: "feinfühlig, verträumt und mitfühlend",
};

const HOUSE_FIELD: Record<number, string> = {
  1: "in deinem Auftreten",
  2: "bei Geld und Selbstwert",
  3: "im Gespräch und beim Lernen",
  4: "zu Hause und in der Familie",
  5: "in der Liebe und beim Kreativsein",
  6: "im Alltag und bei der Arbeit",
  7: "in Partnerschaften",
  8: "dann, wenn es um Vertrauen und Loslassen geht",
  9: "auf Reisen und bei der Suche nach Sinn",
  10: "im Beruf und bei deinen Zielen",
  11: "unter Freunden und bei deinen Wünschen",
  12: "dann, wenn du allein bist und zur Ruhe kommst",
};

const PLANET_TEXT: Record<PlanetKey, { theme: string; sentence: (tone: string) => string }> = {
  sun: { theme: "Wer du im Kern bist", sentence: (t) => `Im Kern bist du ${t}.` },
  moon: { theme: "Was du fühlst", sentence: (t) => `In deinem Inneren bist du ${t}.` },
  mercury: { theme: "Wie du denkst", sentence: (t) => `Du denkst und sprichst ${t}.` },
  venus: { theme: "Wie du liebst", sentence: (t) => `Du liebst ${t}.` },
  mars: { theme: "Wofür du kämpfst", sentence: (t) => `Wenn du etwas willst, handelst du ${t}.` },
  jupiter: { theme: "Wo du Glück findest", sentence: (t) => `Türen öffnen sich oft, wenn du ${t} bist.` },
  saturn: { theme: "Was dich prüft", sentence: (t) => `Deine Aufgabe ist, ${t} zu sein, ohne dich zu verbiegen.` },
  uranus: { theme: "Was dich aufrüttelt", sentence: (t) => `Mit deinem Jahrgang teilst du den Drang, Neues ${t} anzugehen.` },
  neptune: { theme: "Wovon du träumst", sentence: (t) => `Mit deinem Jahrgang teilst du Träume, die ${t} sind.` },
  pluto: { theme: "Was dich verwandelt", sentence: (t) => `Mit deinem Jahrgang teilst du eine Kraft zur Veränderung, die ${t} ist.` },
};

export type ReadingRow = {
  name: string;
  sign: ZodiacSign;
  house: number;
  theme: string;
  text: string;
};

export function ascendantSign(profile: AstroProfileResult): ZodiacSign {
  return signFromEclipticLongitude(profile.chart.ascendantLongitude);
}

export function buildReading(profile: AstroProfileResult): ReadingRow[] {
  const asc = ascendantSign(profile);
  const rows = profile.planets.map((p): ReadingRow => {
    const { theme, sentence } = PLANET_TEXT[p.key];
    return {
      name: p.name,
      sign: p.sign,
      house: p.house,
      theme,
      text: `${sentence(SIGN_TONE[p.sign])} Das zeigt sich besonders ${HOUSE_FIELD[p.house]}.`,
    };
  });
  rows.splice(2, 0, {
    name: "Aszendent",
    sign: asc,
    house: 1,
    theme: "Wie du auf andere wirkst",
    text: `Auf andere wirkst du ${SIGN_TONE[asc]}, noch bevor du ein Wort sagst.`,
  });
  return rows;
}

export type Big3Key = "sun" | "moon" | "ascendant";

/** Kurztext für die Ergebnis-Karten; ohne eindeutiges Zeichen mit Hinweis auf die Uhrzeit. */
export function big3Text(key: Big3Key, sign: ZodiacSign | null): { theme: string; text: string } {
  const theme = key === "ascendant" ? "Wie du auf andere wirkst" : PLANET_TEXT[key].theme;
  if (!sign) return { theme, text: "Das verrät erst deine genaue Geburtszeit." };
  const tone = SIGN_TONE[sign];
  return {
    theme,
    text:
      key === "ascendant"
        ? `Auf andere wirkst du ${tone}, noch bevor du ein Wort sagst.`
        : PLANET_TEXT[key].sentence(tone),
  };
}
