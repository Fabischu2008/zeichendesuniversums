import { DateTime } from "luxon";
import tzLookup from "tz-lookup";
import { computeProfileFromBirth, type BirthLocationInput } from "@/lib/astro/birth-to-profile";
import type { PlanetKey } from "@/lib/astro/profile";

/** Ersatzort, wenn der Geburtsort fehlt: bestimmt dann nur die Zeitzone. */
const FALLBACK: BirthLocationInput = { name: "Berlin", lat: 52.52, lon: 13.4, countryCode: "DE" };

/**
 * Berechnung auch ohne Uhrzeit oder Ort. `unknown` nennt, was sich dann nicht
 * sicher sagen lässt: der Aszendent und jedes Gestirn, das in der möglichen
 * Zeitspanne das Zeichen wechselt. So wird nichts geraten.
 */
export function computePartialProfile(input: { date: string; time?: string; location?: BirthLocationInput }) {
  const { date, time } = input;
  const location = input.location ?? FALLBACK;
  if (time !== undefined && input.location) {
    return { ...computeProfileFromBirth({ date, time, location }), unknown: [] as string[] };
  }

  const result = computeProfileFromBirth({ date, time: time ?? "12:00", location });
  const zone = tzLookup(location.lat, location.lon);
  const base = DateTime.fromISO(`${date}T${time ?? "12:00"}`, { zone });
  const [from, to] =
    time === undefined ? [base.startOf("day"), base.endOf("day")] : [base.minus({ hours: 8 }), base.plus({ hours: 8 })];
  const [early, late] = [from, to].map((t) =>
    computeProfileFromBirth({ date: t.toFormat("yyyy-MM-dd"), time: t.toFormat("HH:mm"), location }),
  );
  const signAt = (r: typeof early, key: PlanetKey) => r!.profile.planets.find((p) => p.key === key)?.sign;
  const moving = result.profile.planets.map((p) => p.key).filter((key) => signAt(early, key) !== signAt(late, key));
  return { ...result, unknown: ["ascendant", ...moving] };
}
