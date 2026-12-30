import type { AstroMapAngle, AstroMapLine, AstroMapPoint } from "@/lib/astro/astro-map";

/** Die vier Kartenachsen in Alltagssprache. */
export const MAP_THEMES: { angle: AstroMapAngle; label: string; title: string; intro: string }[] = [
  { angle: "DC", label: "Liebe", title: "Orte für die Liebe", intro: "Hier kommen Menschen leichter auf dich zu." },
  { angle: "IC", label: "Zuhause", title: "Orte zum Ankommen", intro: "Hier findest du leichter Ruhe und Wurzeln." },
  { angle: "MC", label: "Beruf", title: "Orte für deinen Beruf", intro: "Hier wird leichter gesehen, was du kannst." },
  { angle: "AC", label: "Ich selbst", title: "Orte, an denen du aufblühst", intro: "Hier zeigst du dich leichter, wie du bist." },
];

/** Planeten, die in der Astrologie als wohltuend für einen Ort gelten. */
export const KIND_PLANETS = ["venus", "jupiter", "sun", "moon"];

/** Was ein Planet an einem Ort bewirkt, je Lebensbereich ein eigener Satz. */
const EFFECTS: Record<string, Record<AstroMapAngle, string>> = {
  sun: {
    DC: "Du ziehst warmherzige, starke Menschen an.",
    IC: "Du fühlst dich hier schnell wie zu Hause.",
    MC: "Deine Arbeit fällt auf, im besten Sinn.",
    AC: "Du bekommst neue Kraft und trittst sicherer auf.",
  },
  moon: {
    DC: "Begegnungen gehen hier schnell unter die Haut.",
    IC: "Hier kommst du zur Ruhe und fühlst dich geborgen.",
    MC: "Man vertraut dir, weil du Menschen verstehst.",
    AC: "Du hörst hier besser auf dein Gefühl.",
  },
  mercury: {
    DC: "Hier findest du Menschen, mit denen du stundenlang reden kannst.",
    IC: "Zu Hause wird hier viel erzählt, gelesen und gelacht.",
    MC: "Gut für alles, was mit Worten, Lernen und Handel zu tun hat.",
    AC: "Du bist hier wacher und neugieriger.",
  },
  venus: {
    DC: "Hier verliebt man sich leichter, auch noch einmal neu.",
    IC: "Hier machst du es dir schön und genießt es.",
    MC: "Mit Charme und Geschmack kommst du hier weit.",
    AC: "Du fühlst dich hier schöner und wirst auch so gesehen.",
  },
  mars: {
    DC: "Hier knistert es, es kann aber auch schneller krachen.",
    IC: "Zu Hause ist hier viel los. Gönn dir bewusst Pausen.",
    MC: "Du packst an und setzt dich durch.",
    AC: "Du hast hier viel Energie und weniger Geduld.",
  },
  jupiter: {
    DC: "Du triffst Menschen, die dir Türen öffnen.",
    IC: "Hier fühlt sich das Leben großzügiger an.",
    MC: "Neue Chancen kommen hier leichter zu dir.",
    AC: "Du siehst hier wieder mehr Möglichkeiten.",
  },
  saturn: {
    DC: "Beziehungen werden hier ernster, dafür halten sie.",
    IC: "Hier baust du etwas auf, das bleibt. Leicht ist es nicht immer.",
    MC: "Viel Verantwortung, aber auch Anerkennung, die Bestand hat.",
    AC: "Der Ort fordert dich und macht dich stärker.",
  },
  uranus: {
    DC: "Hier lernst du Menschen kennen, mit denen du nie gerechnet hättest.",
    IC: "Hier hält es dich selten lange am selben Fleck.",
    MC: "Gut für einen Neustart, weniger für Routine.",
    AC: "Du traust dich hier, anders zu sein.",
  },
  neptune: {
    DC: "Sehr romantisch. Schau trotzdem genau hin.",
    IC: "Ein Ort zum Träumen und Loslassen.",
    MC: "Gut für Kunst, Heilen und Helfen.",
    AC: "Du wirst hier weicher und feinfühliger.",
  },
  pluto: {
    DC: "Begegnungen verändern dich hier tief.",
    IC: "Hier kommen alte Familienthemen hoch und dürfen heilen.",
    MC: "Hier kannst du viel bewegen. Achte auf Machtspiele.",
    AC: "Hier lässt du ein altes Ich hinter dir.",
  },
};

export function placeEffect(line: AstroMapLine): string {
  return EFFECTS[line.planetKey]?.[line.angle] ?? line.theme;
}

type City = AstroMapPoint & { name: string };

/** Bekannte Reiseziele, grob über die Welt verteilt, mit Schwerpunkt Europa. */
const CITIES: City[] = (
  [
    ["Hamburg", 53.55, 9.99], ["Berlin", 52.52, 13.4], ["München", 48.14, 11.58], ["Köln", 50.94, 6.96],
    ["Dresden", 51.05, 13.74], ["Freiburg", 48.0, 7.85], ["Sylt", 54.91, 8.32], ["Rügen", 54.42, 13.43],
    ["Wien", 48.21, 16.37], ["Salzburg", 47.81, 13.04], ["Innsbruck", 47.27, 11.4], ["Zürich", 47.37, 8.54],
    ["Amsterdam", 52.37, 4.9], ["Paris", 48.86, 2.35], ["Nizza", 43.7, 7.27], ["Bordeaux", 44.84, -0.58],
    ["London", 51.51, -0.13], ["Edinburgh", 55.95, -3.19], ["Dublin", 53.35, -6.26], ["Reykjavík", 64.15, -21.94],
    ["Kopenhagen", 55.68, 12.57], ["Oslo", 59.91, 10.75], ["Bergen", 60.39, 5.32], ["Stockholm", 59.33, 18.07],
    ["Helsinki", 60.17, 24.94], ["Danzig", 54.35, 18.65], ["Prag", 50.08, 14.44], ["Budapest", 47.5, 19.04],
    ["Venedig", 45.44, 12.32], ["Florenz", 43.77, 11.26], ["Rom", 41.9, 12.5], ["Neapel", 40.85, 14.27],
    ["Sizilien", 37.6, 14.02], ["Sardinien", 40.12, 9.01], ["Barcelona", 41.39, 2.17], ["Madrid", 40.42, -3.7],
    ["Sevilla", 37.39, -5.99], ["Mallorca", 39.57, 2.65], ["Lissabon", 38.72, -9.14], ["Porto", 41.15, -8.61],
    ["Madeira", 32.65, -16.91], ["Teneriffa", 28.29, -16.63], ["Azoren", 37.74, -25.67], ["Dubrovnik", 42.65, 18.09],
    ["Korfu", 39.62, 19.92], ["Athen", 37.98, 23.73], ["Kreta", 35.24, 24.81], ["Rhodos", 36.43, 28.22],
    ["Istanbul", 41.01, 28.98], ["Antalya", 36.9, 30.7], ["Zypern", 34.92, 33.63], ["Marrakesch", 31.63, -7.99],
    ["Kairo", 30.04, 31.24], ["Dubai", 25.2, 55.27], ["Kapstadt", -33.92, 18.42], ["Sansibar", -6.16, 39.2],
    ["Nairobi", -1.29, 36.82], ["Dakar", 14.72, -17.47], ["Mauritius", -20.2, 57.5], ["Seychellen", -4.68, 55.49],
    ["Malediven", 3.2, 73.22], ["Goa", 15.3, 74.12], ["Delhi", 28.61, 77.21], ["Sri Lanka", 7.29, 80.63],
    ["Kathmandu", 27.72, 85.32], ["Bangkok", 13.76, 100.5], ["Singapur", 1.35, 103.82], ["Bali", -8.41, 115.19],
    ["Hongkong", 22.32, 114.17], ["Seoul", 37.57, 126.98], ["Kyoto", 35.01, 135.77], ["Tokio", 35.68, 139.69],
    ["Perth", -31.95, 115.86], ["Sydney", -33.87, 151.21], ["Auckland", -36.85, 174.76], ["Fidschi", -17.71, 178.07],
    ["Hawaii", 20.8, -156.33], ["Tahiti", -17.65, -149.43], ["Vancouver", 49.28, -123.12],
    ["San Francisco", 37.77, -122.42], ["Los Angeles", 34.05, -118.24], ["Denver", 39.74, -104.99],
    ["Mexiko-Stadt", 19.43, -99.13], ["Cancún", 21.16, -86.85], ["New Orleans", 29.95, -90.07],
    ["Chicago", 41.88, -87.63], ["Toronto", 43.65, -79.38], ["New York", 40.71, -74.01], ["Miami", 25.76, -80.19],
    ["Kuba", 21.52, -77.78], ["Martinique", 14.64, -61.02], ["Costa Rica", 9.75, -83.75],
    ["Lima", -12.05, -77.04], ["Cusco", -13.53, -71.97], ["Buenos Aires", -34.6, -58.38],
    ["Rio de Janeiro", -22.91, -43.17], ["Salvador da Bahia", -12.97, -38.5],
  ] as [string, number, number][]
).map(([name, lat, lon]) => ({ name, lat, lon }));

function lonDiff(a: number, b: number) {
  return ((((a - b + 180) % 360) + 360) % 360) - 180;
}

/** Abstand eines Ortes zur nächsten Stelle der Linie, für die Karte genau genug. */
export function lineDistanceKm(place: AstroMapPoint, line: AstroMapLine): number {
  const kx = 111.32 * Math.cos((place.lat * Math.PI) / 180);
  const ky = 110.57;
  let best = Number.POSITIVE_INFINITY;
  for (let i = 1; i < line.points.length; i += 1) {
    const a = line.points[i - 1];
    const b = line.points[i];
    if (Math.abs(lonDiff(b.lon, a.lon)) > 40) continue;
    const ax = lonDiff(a.lon, place.lon) * kx;
    const ay = (a.lat - place.lat) * ky;
    const dx = lonDiff(b.lon, a.lon) * kx;
    const dy = (b.lat - a.lat) * ky;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 1e-9 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

/** Ab hier gilt eine Linie als nicht mehr spürbar. */
export const REACH_KM = 700;

export type GoodPlaces = { line: AstroMapLine; places: (AstroMapPoint & { name: string })[] };

/** Bekannte Orte nahe der wohltuenden Linien, je Planet höchstens zwei, nächste zuerst. */
export function goodPlaces(lines: AstroMapLine[], angle: AstroMapAngle): GoodPlaces[] {
  const ranked = lines
    .filter((line) => line.angle === angle && KIND_PLANETS.includes(line.planetKey))
    .map((line) => ({
      line,
      near: CITIES.map((city) => ({ city, km: lineDistanceKm(city, line) }))
        .filter((x) => x.km <= REACH_KM)
        .sort((x, y) => x.km - y.km),
    }))
    .sort((x, y) => (x.near[0]?.km ?? Infinity) - (y.near[0]?.km ?? Infinity));

  const used = new Set<string>();
  return ranked.flatMap(({ line, near }) => {
    const places = near.map((x) => x.city).filter((city) => !used.has(city.name)).slice(0, 2);
    places.forEach((city) => used.add(city.name));
    return places.length ? [{ line, places }] : [];
  });
}

/** Die stärksten Linien an einem Wunschort. */
export function influencesAt(place: AstroMapPoint, lines: AstroMapLine[], max = 3): { line: AstroMapLine; distanceKm: number }[] {
  return lines
    .map((line) => ({ line, distanceKm: lineDistanceKm(place, line) }))
    .filter((x) => x.distanceKm <= REACH_KM)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, max);
}
