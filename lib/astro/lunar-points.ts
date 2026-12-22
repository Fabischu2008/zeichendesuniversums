import * as Astronomy from "astronomy-engine";
import { normalizeDegrees } from "@/lib/astro/signs";

const DEG2RAD = Math.PI / 180;
/** Mittlere Neigung der Mondbahn gegen die Ekliptik. */
const MOON_INCLINATION_DEG = 5.145396;

function julianCenturies(dateUtc: Date): number {
  return Astronomy.MakeTime(dateUtc).tt / 36525;
}

/** Mittlerer aufsteigender Mondknoten (Meeus). */
export function meanNorthNodeLongitude(dateUtc: Date): number {
  const T = julianCenturies(dateUtc);
  return normalizeDegrees(
    125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441,
  );
}

/**
 * Mittlere Lilith (Schwarzer Mond) = Apogäum der Mondbahn.
 * Die Formel von Meeus liefert das Perigäum, das Apogäum liegt genau
 * gegenüber (+180°). Danach Projektion von der Mondbahn auf die Ekliptik.
 */
export function meanLilithLongitude(dateUtc: Date): number {
  const T = julianCenturies(dateUtc);
  const perigee =
    83.3532465 +
    4069.0137287 * T -
    0.01032 * T * T -
    (T * T * T) / 80053 +
    (T * T * T * T) / 18999000;
  const node = meanNorthNodeLongitude(dateUtc);
  const inOrbit = (perigee + 180 - node) * DEG2RAD;
  const projected = Math.atan2(
    Math.sin(inOrbit) * Math.cos(MOON_INCLINATION_DEG * DEG2RAD),
    Math.cos(inOrbit),
  );
  return normalizeDegrees(node + projected / DEG2RAD);
}

/** Wahrer (oskulierender) aufsteigender Mondknoten, Standard im Human Design. */
export function trueNorthNodeLongitude(dateUtc: Date): number {
  const time = Astronomy.MakeTime(dateUtc);
  const state = Astronomy.RotateState(
    Astronomy.Rotation_EQJ_ECT(time),
    Astronomy.GeoMoonState(time),
  );
  const hx = state.y * state.vz - state.z * state.vy;
  const hy = state.z * state.vx - state.x * state.vz;
  return normalizeDegrees(Math.atan2(hx, -hy) / DEG2RAD);
}
