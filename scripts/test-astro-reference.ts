/**
 * Vergleicht den echten Rechencode der Seite mit unabhängigen Referenzwerten:
 * - scripts/astro-reference.json: Positionen aus der Swiss Ephemeris
 * - zwei veröffentlichte Human-Design-Auswertungen
 * Start: npm run test:astro-reference
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DateTime } from "luxon";
import {
  ascendantLongitudeDegrees,
  midheavenLongitudeDegrees,
} from "@/lib/astro/ascendant";
import { calculateAstroProfile } from "@/lib/astro/profile";
import { buildHumanDesignResult } from "@/lib/tools/human-design";

const MAX_ERROR_DEG = 0.02;
let failed = 0;

function check(label: string, ok: boolean, detail = "") {
  if (ok) return;
  failed += 1;
  console.error(`FEHLER ${label} ${detail}`);
}

type Case = { utc: string; lat: number; lon: number; expected: Record<string, number> };
const cases = JSON.parse(
  readFileSync(join(__dirname, "astro-reference.json"), "utf8"),
) as Case[];

for (const c of cases) {
  const dateUtc = new Date(c.utc);
  const asc = ascendantLongitudeDegrees({
    dateUtc,
    latitudeDegrees: c.lat,
    longitudeDegrees: c.lon,
  });
  const mc = midheavenLongitudeDegrees({ dateUtc, longitudeDegrees: c.lon });
  const profile = calculateAstroProfile({
    dateUtc,
    ascendantLongitude: asc,
    midheavenLongitude: mc,
  });
  const actual: Record<string, number> = { asc, mc };
  for (const p of profile.chart.points) actual[p.key] = p.longitude;
  for (const [key, want] of Object.entries(c.expected)) {
    const got = actual[key] ?? Number.NaN;
    const diff = Math.abs(((got - want + 540) % 360) - 180);
    check(`${c.utc} ${key}`, diff <= MAX_ERROR_DEG, `ist ${got}, soll ${want}`);
  }
}

const HUMAN_DESIGN = [
  {
    local: "1977-03-06T20:30",
    zone: "Europe/Bucharest",
    want: ["Projector", "Splenic", "Single Definition", "6/2", "63/64 | 26/45"],
  },
  {
    local: "1973-03-17T02:58",
    zone: "America/Chicago",
    want: [
      "Manifesting Generator",
      "Emotional",
      "Triple Split Definition",
      "5/1",
      "36/6",
      "Heiß",
      "Äußeres Sehen",
      "Hoffnung",
      "Persönlich",
      "Täler",
    ],
  },
];
for (const h of HUMAN_DESIGN) {
  const r = buildHumanDesignResult({
    dateUtc: DateTime.fromISO(h.local, { zone: h.zone }).toJSDate(),
  });
  const text = JSON.stringify([
    r.type,
    r.authority,
    r.definition,
    r.profile,
    r.incarnationCross,
    r.digestion,
    r.cognition,
    r.motivation,
    r.perspective,
    r.environment,
  ]);
  for (const w of h.want) check(`Human Design ${h.local}`, text.includes(w), `${w} fehlt in ${text}`);
}

if (failed) process.exit(1);
console.log(`Alle ${cases.length} Horoskope und ${HUMAN_DESIGN.length} Human-Design-Auswertungen stimmen.`);
