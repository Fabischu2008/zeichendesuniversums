/**
 * Geozentrische ekliptikale Länge von (2060) Chiron, Äquinoktium des Datums.
 *
 * Chirons Bahn wird von Saturn und Uranus stark gestört. Feste Bahnelemente
 * liegen deshalb nach einigen Jahrzehnten um mehrere Grad daneben. Darum wird
 * hier eine Positionstabelle interpoliert.
 */
import * as Astronomy from "astronomy-engine";
import { CHIRON_JD0, CHIRON_STEP_DAYS, CHIRON_XYZ } from "@/lib/astro/chiron-table";
import { normalizeDegrees } from "@/lib/astro/signs";

const J2000_JD = 2451545.0;
const NODES = 6;

/** Heliozentrischer Ort (AE, Ekliptik J2000), Lagrange-Interpolation. */
function chironHelioEcliptic(jdTt: number): [number, number, number] {
  const x = (jdTt - CHIRON_JD0) / CHIRON_STEP_DAYS;
  const rows = CHIRON_XYZ.length / 3;
  const start = Math.floor(x) - NODES / 2 + 1;
  if (start < 0 || start + NODES > rows) {
    throw new Error("Chiron: Datum außerhalb der Tabelle.");
  }
  const out: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < NODES; i += 1) {
    let weight = 1;
    for (let j = 0; j < NODES; j += 1) {
      if (j !== i) weight *= (x - start - j) / (i - j);
    }
    for (let k = 0; k < 3; k += 1) {
      out[k] += (weight * CHIRON_XYZ[(start + i) * 3 + k]!) / 1e5;
    }
  }
  return out;
}

export function chironGeocentricLongitudeDegrees(dateUtc: Date): number {
  const time = Astronomy.MakeTime(dateUtc);
  const toEquatorial = Astronomy.Rotation_ECL_EQJ();

  // Lichtlaufzeit: gezeigt wird, wo Chiron stand, als das Licht losging.
  let emitted = time;
  let geo = new Astronomy.Vector(0, 0, 0, time);
  for (let i = 0; i < 3; i += 1) {
    const [x, y, z] = chironHelioEcliptic(emitted.tt + J2000_JD);
    const helio = Astronomy.RotateVector(
      toEquatorial,
      new Astronomy.Vector(x, y, z, time),
    );
    const earth = Astronomy.HelioVector(Astronomy.Body.Earth, emitted);
    geo = new Astronomy.Vector(
      helio.x - earth.x,
      helio.y - earth.y,
      helio.z - earth.z,
      time,
    );
    emitted = time.AddDays(-geo.Length() / Astronomy.C_AUDAY);
  }
  return normalizeDegrees(Astronomy.Ecliptic(geo).elon);
}
